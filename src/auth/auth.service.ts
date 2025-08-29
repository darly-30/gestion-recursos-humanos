import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterAdminDto } from '.././auth/dto/register.dto';
import { LoginDto } from '.././auth/dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  // Registro de administradores
  async register(registerDto: RegisterAdminDto) {
    const { Email, Password, Name, LastName } = registerDto;

    // Verificar si ya existe el correo
    const existingUser = await this.prisma.admin.findFirst({
      where: { Email },
    });

    if (existingUser) {
      throw new ConflictException('El correo ya está registrado.');
    }

    // Hashear la contraseña
    const hashedPassword = await bcrypt.hash(Password, 10);

    const admin = await this.prisma.admin.create({
      data: {
        Name,
        LastName,
        Email,
        PasswordHash: hashedPassword,
      },
    });

    return {
      message: 'Administrador registrado exitosamente',
      admin: {
        id: admin.id,
        Name: admin.Name,
        LastName: admin.LastName,
        Email: admin.Email,
      },
    };
  }

  // Login de administradores
  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const admin = await this.prisma.admin.findFirst({
      where: { Email: email },
    });

    if (!admin || !admin.PasswordHash) {
    throw new UnauthorizedException('Credenciales inválidas');
  }

    const isPasswordValid = await bcrypt.compare(password, admin.PasswordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Generar token JWT
    const payload = { sub: admin.id, email: admin.Email };
    const token = await this.jwtService.signAsync(payload);

    return {
      message: 'Login exitoso',
      access_token: token,
      admin: {
        id: admin.id,
        Name: admin.Name,
        LastName: admin.LastName,
        Email: admin.Email,
      },
    };
  }
}
