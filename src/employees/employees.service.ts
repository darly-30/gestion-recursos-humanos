import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmployeeDto, UpdateEmployeeDto, EmployeeResponseDto } from './dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class EmployeesService {
  constructor(private prisma: PrismaService) {}

  async create(createEmployeeDto: CreateEmployeeDto): Promise<EmployeeResponseDto> {
    try {
      // Parse the name (assuming format: "FirstName LastName" or "FirstName MiddleName LastName")
      const nameParts = createEmployeeDto.name.trim().split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts[nameParts.length - 1];
      const middleName = nameParts.length > 2 ? nameParts.slice(1, -1).join(' ') : nameParts.length === 3 ? nameParts[1] : null;

      // Generate unique identifiers if not provided
      const nationalIDNumber = createEmployeeDto.nationalIDNumber || this.generateNationalId();
      const loginID = createEmployeeDto.loginID || this.generateLoginId(firstName, lastName);
      const jobTitle = createEmployeeDto.jobTitle || createEmployeeDto.departamento;

      // Find or create department
      let department = await this.prisma.department.findFirst({
        where: { Name: { equals: createEmployeeDto.departamento } }
      });

      if (!department) {
        department = await this.prisma.department.create({
          data: {
            Name: createEmployeeDto.departamento,
            GroupName: 'Custom Group'
          }
        });
      }

      // Create BusinessEntity first
      const businessEntity = await this.prisma.businessEntity.create({
        data: {}
      });

      // Create Person
      const person = await this.prisma.person.create({
        data: {
          BusinessEntityID: businessEntity.BusinessEntityID,
          PersonType: 'EM', // Employee
          NameStyle: false,
          FirstName: firstName,
          MiddleName: middleName,
          LastName: lastName,
          EmailPromotion: 1,
        }
      });

      // Create Employee
      const employee = await this.prisma.employee.create({
        data: {
          BusinessEntityID: businessEntity.BusinessEntityID,
          NationalIDNumber: nationalIDNumber,
          LoginID: loginID,
          JobTitle: jobTitle,
          BirthDate: new Date('1990-01-01'), // Default birth date
          MaritalStatus: 'S', // Default Single
          Gender: 'M', // Default Male
          HireDate: new Date(), // Current date as hire date
          SalariedFlag: true,
          VacationHours: 0,
          SickLeaveHours: 0,
          CurrentFlag: true,
        }
      });

      // Create EmailAddress
      await this.prisma.emailAddress.create({
        data: {
          BusinessEntityID: businessEntity.BusinessEntityID,
          EmailAddress: createEmployeeDto.email
        }
      });

      // Create PersonPhone
      await this.prisma.personPhone.create({
        data: {
          BusinessEntityID: businessEntity.BusinessEntityID,
          PhoneNumber: createEmployeeDto.personPhone,
          PhoneNumberTypeID: 1 // Default phone type
        }
      });

      // Create EmployeeDepartmentHistory
      const defaultShift = await this.prisma.shift.findFirst();
      if (defaultShift) {
        await this.prisma.employeeDepartmentHistory.create({
          data: {
            BusinessEntityID: businessEntity.BusinessEntityID,
            DepartmentID: department.DepartmentID,
            ShiftID: defaultShift.ShiftID,
            StartDate: new Date()
          }
        });
      }

      return this.findOne(businessEntity.BusinessEntityID);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Employee with this email or phone already exists');
        }
      }
      throw new BadRequestException('Failed to create employee: ' + error.message);
    }
  }

  async findAll(page: number = 1, limit: number = 10, includeInactive: boolean = false): Promise<{ data: EmployeeResponseDto[], total: number, page: number, limit: number }> {
    const skip = (page - 1) * limit;
    
    const whereClause = includeInactive ? {} : { CurrentFlag: true };

    const [employees, total] = await Promise.all([
      this.prisma.employee.findMany({
        where: whereClause,
        skip,
        take: limit,
        include: {
          Person: {
            include: {
              EmailAddress: true,
              PersonPhone: true
            }
          },
          EmployeeDepartmentHistory: {
            include: {
              Department: true,
              Shift: true
            }
          }
        },
        orderBy: { ModifiedDate: 'desc' }
      }),
      this.prisma.employee.count({ where: whereClause })
    ]);

    return {
      data: employees.map(emp => this.mapToResponseDto(emp)),
      total,
      page,
      limit
    };
  }

  async findOne(businessEntityID: number): Promise<EmployeeResponseDto> {
    const employee = await this.prisma.employee.findUnique({
      where: { BusinessEntityID: businessEntityID },
      include: {
        Person: {
          include: {
            EmailAddress: true,
            PersonPhone: true
          }
        },
        EmployeeDepartmentHistory: {
          include: {
            Department: true,
            Shift: true
          }
        }
      }
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${businessEntityID} not found`);
    }

    return this.mapToResponseDto(employee);
  }

  async findByNationalId(nationalIDNumber: string): Promise<EmployeeResponseDto> {
    const employee = await this.prisma.employee.findUnique({
      where: { NationalIDNumber: nationalIDNumber },
      include: {
        Person: {
          include: {
            EmailAddress: true,
            PersonPhone: true
          }
        },
        EmployeeDepartmentHistory: {
          include: {
            Department: true,
            Shift: true
          }
        }
      }
    });

    if (!employee) {
      throw new NotFoundException(`Employee with National ID ${nationalIDNumber} not found`);
    }

    return this.mapToResponseDto(employee);
  }

  async update(businessEntityID: number, updateEmployeeDto: UpdateEmployeeDto): Promise<EmployeeResponseDto> {
    try {
      // Check if employee exists
      const existingEmployee = await this.prisma.employee.findUnique({
        where: { BusinessEntityID: businessEntityID }
      });

      if (!existingEmployee) {
        throw new NotFoundException(`Employee with ID ${businessEntityID} not found`);
      }

      // Update Employee
      const employeeData: any = {};
      if (updateEmployeeDto.nationalIDNumber) employeeData.NationalIDNumber = updateEmployeeDto.nationalIDNumber;
      if (updateEmployeeDto.loginID) employeeData.LoginID = updateEmployeeDto.loginID;
      if (updateEmployeeDto.jobTitle) employeeData.JobTitle = updateEmployeeDto.jobTitle;

      // Update Person data if provided
      const personData: any = {};
      if (updateEmployeeDto.name) {
        const nameParts = updateEmployeeDto.name.trim().split(' ');
        personData.FirstName = nameParts[0];
        personData.LastName = nameParts[nameParts.length - 1];
        if (nameParts.length > 2) {
          personData.MiddleName = nameParts.slice(1, -1).join(' ');
        } else if (nameParts.length === 3) {
          personData.MiddleName = nameParts[1];
        }
      }

      const updatedEmployee = await this.prisma.$transaction(async (tx) => {
        // Update employee
        const employee = await tx.employee.update({
          where: { BusinessEntityID: businessEntityID },
          data: employeeData
        });

        // Update person if there's person data to update
        if (Object.keys(personData).length > 0) {
          await tx.person.update({
            where: { BusinessEntityID: businessEntityID },
            data: personData
          });
        }

        // Update email if provided
        if (updateEmployeeDto.email) {
          await tx.emailAddress.updateMany({
            where: { BusinessEntityID: businessEntityID },
            data: { EmailAddress: updateEmployeeDto.email }
          });
        }

        // Update phone if provided
        if (updateEmployeeDto.personPhone) {
          await tx.personPhone.updateMany({
            where: { BusinessEntityID: businessEntityID },
            data: { PhoneNumber: updateEmployeeDto.personPhone }
          });
        }

        // Update department if provided
        if (updateEmployeeDto.departamento) {
          let department = await tx.department.findFirst({
            where: { Name: { equals: updateEmployeeDto.departamento } }
          });

          if (!department) {
            department = await tx.department.create({
              data: {
                Name: updateEmployeeDto.departamento,
                GroupName: 'Custom Group'
              }
            });
          }

          // End current department assignment
          await tx.employeeDepartmentHistory.updateMany({
            where: {
              BusinessEntityID: businessEntityID,
              EndDate: null
            },
            data: { EndDate: new Date() }
          });

          // Create new department assignment
          const defaultShift = await tx.shift.findFirst();
          if (defaultShift) {
            await tx.employeeDepartmentHistory.create({
              data: {
                BusinessEntityID: businessEntityID,
                DepartmentID: department.DepartmentID,
                ShiftID: defaultShift.ShiftID,
                StartDate: new Date()
              }
            });
          }
        }

        return employee;
      });

      return this.findOne(businessEntityID);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Employee with this National ID or Login ID already exists');
        }
      }
      throw new BadRequestException('Failed to update employee: ' + error.message);
    }
  }

  async remove(businessEntityID: number): Promise<{ message: string }> {
    try {
      const employee = await this.prisma.employee.findUnique({
        where: { BusinessEntityID: businessEntityID }
      });

      if (!employee) {
        throw new NotFoundException(`Employee with ID ${businessEntityID} not found`);
      }

      // Instead of hard delete, we'll use soft delete by marking employee as inactive
      await this.prisma.employee.update({
        where: { BusinessEntityID: businessEntityID },
        data: {
          CurrentFlag: false, // Mark as inactive instead of deleting
          ModifiedDate: new Date()
        }
      });

      return { message: `Employee with ID ${businessEntityID} has been deactivated successfully` };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to deactivate employee: ' + error.message);
    }
  }

  async search(query: string, page: number = 1, limit: number = 10, includeInactive: boolean = false): Promise<{ data: EmployeeResponseDto[], total: number, page: number, limit: number }> {
    const skip = (page - 1) * limit;

    const baseWhereClause = {
      OR: [
        { NationalIDNumber: { contains: query } },
        { LoginID: { contains: query } },
        { JobTitle: { contains: query } },
        {
          Person: {
            OR: [
              { FirstName: { contains: query } },
              { LastName: { contains: query } },
              { MiddleName: { contains: query } }
            ]
          }
        },
        {
          EmployeeDepartmentHistory: {
            some: {
              Department: {
                Name: { contains: query }
              }
            }
          }
        }
      ]
    };

    const whereClause = includeInactive 
      ? baseWhereClause 
      : { AND: [baseWhereClause, { CurrentFlag: true }] };

    const [employees, total] = await Promise.all([
      this.prisma.employee.findMany({
        where: whereClause,
        skip,
        take: limit,
        include: {
          Person: {
            include: {
              EmailAddress: true,
              PersonPhone: true
            }
          },
          EmployeeDepartmentHistory: {
            include: {
              Department: true,
              Shift: true
            }
          }
        },
        orderBy: { ModifiedDate: 'desc' }
      }),
      this.prisma.employee.count({ where: whereClause })
    ]);

    return {
      data: employees.map(emp => this.mapToResponseDto(emp)),
      total,
      page,
      limit
    };
  }

  private mapToResponseDto(employee: any): EmployeeResponseDto {
    // Get the person's full name
    const firstName = employee.Person?.FirstName || '';
    const middleName = employee.Person?.MiddleName || '';
    const lastName = employee.Person?.LastName || '';
    const fullName = [firstName, middleName, lastName].filter(Boolean).join(' ');

    // Get email and phone
    const email = employee.Person?.EmailAddress?.[0]?.EmailAddress || '';
    const phone = employee.Person?.PersonPhone?.[0]?.PhoneNumber || '';

    // Get department information
    const currentDept = employee.EmployeeDepartmentHistory?.find((dept: any) => !dept.EndDate);
    
    return {
      businessEntityID: employee.BusinessEntityID,
      name: fullName,
      departamento: currentDept?.Department?.Name || employee.JobTitle || '',
      personPhone: phone,
      email: email,
      modifiedDate: employee.ModifiedDate,
      isActive: employee.CurrentFlag,
      nationalIDNumber: employee.NationalIDNumber,
      loginID: employee.LoginID,
      jobTitle: employee.JobTitle,
      departmentDetails: currentDept ? {
        departmentID: currentDept.DepartmentID,
        departmentName: currentDept.Department.Name,
        groupName: currentDept.Department.GroupName,
        shiftName: currentDept.Shift?.Name,
        startDate: currentDept.StartDate,
        endDate: currentDept.EndDate
      } : undefined
    };
  }

  async reactivate(businessEntityID: number): Promise<{ message: string }> {
    try {
      const employee = await this.prisma.employee.findUnique({
        where: { BusinessEntityID: businessEntityID }
      });

      if (!employee) {
        throw new NotFoundException(`Employee with ID ${businessEntityID} not found`);
      }

      if (employee.CurrentFlag) {
        throw new ConflictException(`Employee with ID ${businessEntityID} is already active`);
      }

      await this.prisma.employee.update({
        where: { BusinessEntityID: businessEntityID },
        data: {
          CurrentFlag: true,
          ModifiedDate: new Date()
        }
      });

      return { message: `Employee with ID ${businessEntityID} has been reactivated successfully` };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }
      throw new BadRequestException('Failed to reactivate employee: ' + error.message);
    }
  }

  private generateNationalId(): string {
    return Math.floor(Math.random() * 1000000000).toString().padStart(9, '0');
  }

  private generateLoginId(firstName: string, lastName: string): string {
    const timestamp = Date.now().toString().slice(-4);
    return `adventure-works\\${firstName.toLowerCase()}.${lastName.toLowerCase()}${timestamp}`;
  }
}