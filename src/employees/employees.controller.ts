import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpStatus,
  ValidationPipe,
  ParseIntPipe,
  UseGuards
} from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto, UpdateEmployeeDto, EmployeeResponseDto } from './dto';

@Controller('employees')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Post()
  async create(
    @Body(ValidationPipe) createEmployeeDto: CreateEmployeeDto
  ): Promise<{ 
    message: string; 
    statusCode: number; 
    data: EmployeeResponseDto 
  }> {
    const employee = await this.employeesService.create(createEmployeeDto);
    return {
      message: 'Employee created successfully',
      statusCode: HttpStatus.CREATED,
      data: employee
    };
  }

  @Get()
  async findAll(
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 10,
    @Query('includeInactive') includeInactive: string = 'false'
  ): Promise<{
    message: string;
    statusCode: number;
    data: EmployeeResponseDto[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }> {
    const includeInactiveEmployees = includeInactive.toLowerCase() === 'true';
    const result = await this.employeesService.findAll(page, limit, includeInactiveEmployees);
    
    return {
      message: 'Employees retrieved successfully',
      statusCode: HttpStatus.OK,
      data: result.data,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: Math.ceil(result.total / result.limit)
      }
    };
  }

  @Get('search')
  async search(
    @Query('q') query: string,
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 10,
    @Query('includeInactive') includeInactive: string = 'false'
  ): Promise<{
    message: string;
    statusCode: number;
    data: EmployeeResponseDto[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }> {
    if (!query || query.trim() === '') {
      return this.findAll(page, limit, includeInactive);
    }

    const includeInactiveEmployees = includeInactive.toLowerCase() === 'true';
    const result = await this.employeesService.search(query.trim(), page, limit, includeInactiveEmployees);
    
    return {
      message: `Search results for "${query}"`,
      statusCode: HttpStatus.OK,
      data: result.data,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: Math.ceil(result.total / result.limit)
      }
    };
  }

  @Get('national-id/:nationalId')
  async findByNationalId(
    @Param('nationalId') nationalId: string
  ): Promise<{
    message: string;
    statusCode: number;
    data: EmployeeResponseDto;
  }> {
    const employee = await this.employeesService.findByNationalId(nationalId);
    return {
      message: 'Employee found successfully',
      statusCode: HttpStatus.OK,
      data: employee
    };
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe) id: number
  ): Promise<{
    message: string;
    statusCode: number;
    data: EmployeeResponseDto;
  }> {
    const employee = await this.employeesService.findOne(id);
    return {
      message: 'Employee found successfully',
      statusCode: HttpStatus.OK,
      data: employee
    };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) updateEmployeeDto: UpdateEmployeeDto
  ): Promise<{
    message: string;
    statusCode: number;
    data: EmployeeResponseDto;
  }> {
    const employee = await this.employeesService.update(id, updateEmployeeDto);
    return {
      message: 'Employee updated successfully',
      statusCode: HttpStatus.OK,
      data: employee
    };
  }

  @Delete(':id')
  async remove(
    @Param('id', ParseIntPipe) id: number
  ): Promise<{
    message: string;
    statusCode: number;
  }> {
    const result = await this.employeesService.remove(id);
    return {
      message: result.message,
      statusCode: HttpStatus.OK
    };
  }

  @Patch(':id/reactivate')
  async reactivate(
    @Param('id', ParseIntPipe) id: number
  ): Promise<{
    message: string;
    statusCode: number;
  }> {
    const result = await this.employeesService.reactivate(id);
    return {
      message: result.message,
      statusCode: HttpStatus.OK
    };
  }
}