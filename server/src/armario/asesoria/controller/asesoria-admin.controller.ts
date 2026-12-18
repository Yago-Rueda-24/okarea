import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Sse,
  UseGuards,
} from '@nestjs/common';
import { AdminOrStylistGuard } from '../../auth/guards/admin-or-stylist.guard';
import { AsesoriaService } from '../dominio/services/asesoria.service';
import { EstadoAsesoria } from '../dominio/enums/estado-asesoria.enum';
import { SseAsesoriaNotificador } from '../infraestructura/notificaciones/sse-asesoria-notificador';
import { OutfitsService } from '../../outfits/dominio/services/outfits.service';
import { CreateOutfitDto } from '../../outfits/controller/dto/create-outfit.dto';
import { CreateAsesoriaMensajeDto } from './dto/create-asesoria-mensaje.dto';

@Controller('armario/asesoria/admin')
@UseGuards(AdminOrStylistGuard)
export class AsesoriaAdminController {
  constructor(
    private readonly asesoriaService: AsesoriaService,
    private readonly outfitsService: OutfitsService,
    private readonly notificador: SseAsesoriaNotificador,
  ) {}

  @Sse('eventos')
  eventos() {
    return this.notificador.flujoAsesores();
  }

  @Get('mensajes/no-leidos')
  contarNoLeidos() {
    return this.asesoriaService.contarMensajesNoLeidos('asesor');
  }

  @Get('solicitudes')
  obtenerTodasLasSolicitudes() {
    return this.asesoriaService.obtenerTodasLasAsesorias();
  }

  @Get('solicitudes/:id')
  obtenerDetalleSolicitud(@Param('id') id: string) {
    return this.asesoriaService.obtenerAsesoriaPorId(id);
  }

  @Get('solicitudes/:id/armario')
  async obtenerArmarioSolicitante(@Param('id') id: string) {
    const asesoria = await this.asesoriaService.obtenerAsesoriaPorId(id);
    return this.asesoriaService.obtenerArmarioDeUsuario(asesoria.user?.id);
  }

  @Get('usuarios/:userId/armario')
  obtenerArmarioDeUsuario(@Param('userId') userId: string) {
    return this.asesoriaService.obtenerArmarioDeUsuario(userId);
  }

  @Patch('solicitudes/:id/estado')
  actualizarEstado(
    @Param('id') id: string,
    @Body('estado') estado: EstadoAsesoria,
  ) {
    return this.asesoriaService.actualizarEstadoAdmin(id, estado);
  }

  @Patch('solicitudes/:id/aceptar')
  aceptar(@Param('id') id: string) {
    return this.asesoriaService.aceptarAsesoria(id);
  }

  @Patch('solicitudes/:id/iniciar')
  iniciar(@Param('id') id: string) {
    return this.asesoriaService.iniciarAsesoria(id);
  }

  @Patch('solicitudes/:id/listo-para-cerrar')
  marcarListoParaCerrar(@Param('id') id: string) {
    return this.asesoriaService.marcarListoParaCerrar(id, 'asesor');
  }

  @Patch('solicitudes/:id/listo-para-cerrar/cancelar')
  desmarcarListoParaCerrar(@Param('id') id: string) {
    return this.asesoriaService.desmarcarListoParaCerrar(id, 'asesor');
  }

  @Get('solicitudes/:id/outfits-cliente')
  async obtenerOutfitsExistentesDelCliente(@Param('id') id: string) {
    const asesoria = await this.asesoriaService.obtenerAsesoriaPorId(id);
    if (!asesoria.user?.id) return [];
    return this.outfitsService.findAllByUser(asesoria.user.id);
  }

  @Get('solicitudes/:id/outfits')
  async obtenerOutfitsDeAsesoria(@Param('id') id: string) {
    return this.outfitsService.findAllByAsesoria(id);
  }

  @Post('solicitudes/:id/outfits')
  async crearOutfitDeAsesoria(
    @Param('id') id: string,
    @Body() dto: CreateOutfitDto,
  ) {
    const asesoria = await this.asesoriaService.obtenerAsesoriaPorId(id);
    return this.outfitsService.crearBorradorParaAsesoria(
      asesoria.user?.id,
      id,
      dto,
    );
  }

  @Delete('solicitudes/:id/outfits/:outfitId')
  async eliminarOutfitDeAsesoria(
    @Param('id') id: string,
    @Param('outfitId') outfitId: string,
  ) {
    await this.outfitsService.removeBorradorDeAsesoria(outfitId, id);
    return { success: true };
  }

  @Get('solicitudes/:id/mensajes')
  listarMensajes(@Param('id') id: string) {
    return this.asesoriaService.listarMensajes(id, 'asesor');
  }

  @Post('solicitudes/:id/mensajes')
  enviarMensaje(@Param('id') id: string, @Body() dto: CreateAsesoriaMensajeDto) {
    return this.asesoriaService.enviarMensaje(id, 'asesor', dto.contenido);
  }
}
