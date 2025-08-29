import { IsEmail, IsNotEmpty, IsOptional, MinLength } from 'class-validator';

export class RegisterAdminDto {
  @IsNotEmpty()
  Name: string;

  @IsNotEmpty()
  LastName: string;

  @IsNotEmpty()
  @MinLength(6)
  Password: string; // Este será transformado a PasswordHash

  @IsOptional()
  @IsEmail()
  Email?: string;
}