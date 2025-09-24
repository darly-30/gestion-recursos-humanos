import { IsString, IsNotEmpty, IsEmail, IsOptional, IsInt } from 'class-validator';

export class CreateEmployeeDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  departamento: string;

  @IsString()
  @IsNotEmpty()
  personPhone: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  // Optional fields for internal system requirements
  @IsOptional()
  @IsString()
  nationalIDNumber?: string;

  @IsOptional()
  @IsString()
  loginID?: string;

  @IsOptional()
  @IsString()
  jobTitle?: string;
}