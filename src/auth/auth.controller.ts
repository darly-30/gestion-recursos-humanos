import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterAdminDto } from '.././auth/dto/register.dto';
import { LoginDto } from '.././auth/dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Registro de administradores
  @Post('register')
  async register(@Body() registerDto: RegisterAdminDto) {
    return this.authService.register(registerDto);
  }

  // Login de administradores
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}
