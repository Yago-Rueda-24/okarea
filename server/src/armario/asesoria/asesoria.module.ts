import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { Asesoria } from './dominio/entities/asesoria.entity';
import { AsesoriaMensaje } from './dominio/entities/asesoria-mensaje.entity';
import { TypeOrmAsesoriaRepository } from './infraestructura/persistencia/typeorm-asesoria.repository';
import { TypeOrmAsesoriaMensajeRepository } from './infraestructura/persistencia/typeorm-asesoria-mensaje.repository';
import { AsesoriaService } from './dominio/services/asesoria.service';
import { AsesoriaController } from './controller/asesoria.controller';
import { AsesoriaAdminController } from './controller/asesoria-admin.controller';
import { PrendasModule } from '../prendas/prendas.module';
import { UsersModule } from '../users/users.module';
import { AuthModule } from '../auth/auth.module';
import { AdminOrStylistGuard } from '../auth/guards/admin-or-stylist.guard';
import { OutfitsModule } from '../outfits/outfits.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Asesoria, AsesoriaMensaje]),
    ConfigModule,
    PrendasModule,
    UsersModule,
    AuthModule,
    OutfitsModule,
  ],
  controllers: [AsesoriaController, AsesoriaAdminController],
  providers: [
    TypeOrmAsesoriaRepository,
    TypeOrmAsesoriaMensajeRepository,
    AsesoriaService,
    AdminOrStylistGuard,
  ],
  exports: [AsesoriaService, TypeOrmAsesoriaRepository],
})
export class AsesoriaModule {}
