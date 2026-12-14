import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Sse,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { User } from '../../users/dominio/entities/user.entity';
import { AsesoriaService } from '../dominio/services/asesoria.service';
import { SseAsesoriaNotificador } from '../infraestructura/notificaciones/sse-asesoria-notificador';
import { CreateAsesoriaDto } from './dto/create-asesoria.dto';
import { CreateAsesoriaMensajeDto } from './dto/create-asesoria-mensaje.dto';

@Controller('armario/asesoria')
@UseGuards(JwtAuthGuard)
export class AsesoriaController {
  constructor(
    private readonly asesoriaService: AsesoriaService,
    private readonly notificador: SseAsesoriaNotificador,
  ) {}

  @Sse('eventos')
  eventos(@CurrentUser() user: User) {
    return this.notificador.flujoCliente(user.id);
  }

  @Get('mensajes/no-leidos')
  contarNoLeidos(@CurrentUser() user: User) {
    return this.asesoriaService.contarMensajesNoLeidos('cliente', user.id);
  }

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
