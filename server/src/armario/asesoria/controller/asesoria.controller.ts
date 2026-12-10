import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { User } from '../../users/dominio/entities/user.entity';
import { AsesoriaService } from '../dominio/services/asesoria.service';
import { CreateAsesoriaDto } from './dto/create-asesoria.dto';
import { CreateAsesoriaMensajeDto } from './dto/create-asesoria-mensaje.dto';

@Controller('armario/asesoria')
@UseGuards(JwtAuthGuard)
export class AsesoriaController {
  constructor(private readonly asesoriaService: AsesoriaService) {}

  @Get('disponibilidad')
  obtenerDisponibilidad(@Query('fecha') fecha: string) {
    return this.asesoriaService.obtenerDisponibilidad(fecha);
  }

  @Post()
  crear(@CurrentUser() user: User, @Body() dto: CreateAsesoriaDto) {
    return this.asesoriaService.crearAsesoria(user.id, dto);
  }

  @Get('mis-asesorias')
  obtenerMisAsesorias(@CurrentUser() user: User) {
    return this.asesoriaService.obtenerMisAsesorias(user.id);
  }

  @Patch(':id/cancelar')
  cancelar(@CurrentUser() user: User, @Param('id') id: string) {
    return this.asesoriaService.cancelarAsesoria(id, user.id);
  }

  @Patch(':id/listo-para-cerrar')
  marcarListoParaCerrar(@CurrentUser() user: User, @Param('id') id: string) {
    return this.asesoriaService.marcarListoParaCerrar(id, 'cliente', user.id);
  }

  @Patch(':id/listo-para-cerrar/cancelar')
  desmarcarListoParaCerrar(@CurrentUser() user: User, @Param('id') id: string) {
    return this.asesoriaService.desmarcarListoParaCerrar(id, 'cliente', user.id);
  }

  @Get(':id/outfits')
  obtenerOutfits(@CurrentUser() user: User, @Param('id') id: string) {
    return this.asesoriaService.obtenerOutfitsDeAsesoria(id, user.id);
  }

  @Get(':id/mensajes')
  listarMensajes(@CurrentUser() user: User, @Param('id') id: string) {
    return this.asesoriaService.listarMensajes(id, 'cliente', user.id);
  }

  @Post(':id/mensajes')
  enviarMensaje(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: CreateAsesoriaMensajeDto,
  ) {
    return this.asesoriaService.enviarMensaje(id, 'cliente', dto.contenido, user.id);
  }
}
