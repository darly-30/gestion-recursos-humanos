import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  // (Opcional) Si quieres limpiar la BD para pruebas
  async cleanDatabase() {
    await this.$transaction([
      this.admin.deleteMany(),
      // agrega más tablas aquí si es necesario
    ]);
  }
}
