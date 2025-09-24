export class EmployeeResponseDto {
  businessEntityID: number;
  name: string;
  departamento: string;
  personPhone: string;
  email: string;
  modifiedDate: Date;
  isActive: boolean;

  // Optional internal system data
  nationalIDNumber?: string;
  loginID?: string;
  jobTitle?: string;

  // Department information (if available)
  departmentDetails?: {
    departmentID: number;
    departmentName: string;
    groupName: string;
    shiftName?: string;
    startDate: Date;
    endDate?: Date;
  };
}