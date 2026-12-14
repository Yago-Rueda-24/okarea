import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { TypeOrmAsesoriaRepository } from '../../infraestructura/persistencia/typeorm-asesoria.repository';
import { TypeOrmAsesoriaMensajeRepository } from '../../infraestructura/persistencia/typeorm-asesoria-mensaje.repository';
import { CreateAsesoriaDto } from '../../controller/dto/create-asesoria.dto';
import { Asesoria } from '../entities/asesoria.entity';
import { AsesoriaMensaje } from '../entities/asesoria-mensaje.entity';
import { EstadoAsesoria } from '../enums/estado-asesoria.enum';
import { PrendasService } from '../../../prendas/dominio/services/prendas.service';
import { Prenda } from '../../../prendas/dominio/entities/prenda.entity';
import { OutfitsService } from '../../../outfits/dominio/services/outfits.service';
import { SseAsesoriaNotificador } from '../../infraestructura/notificaciones/sse-asesoria-notificador';

export type RolAsesoria = 'cliente' | 'asesor';

export interface FranjaDisponibilidad {
  horaInicio: string;
  horaFin: string;
  disponible: boolean;
}

@Injectable()
export class AsesoriaService {
  public static readonly FRANJAS_LABORALES = [
    '09:00',
    '10:00',
    '11:00',
    '12:00',
    '13:00',
    '16:00',
    '17:00',
    '18:00',
    '19:00',
  ];

  private readonly logger = new Logger(AsesoriaService.name);

  constructor(
    private readonly asesoriaRepo: TypeOrmAsesoriaRepository,
    private readonly prendasService: PrendasService,
    private readonly mensajeRepo: TypeOrmAsesoriaMensajeRepository,
    private readonly outfitsService: OutfitsService,
    private readonly notificador: SseAsesoriaNotificador,
  ) {}

  calcularHoraFin(horaInicio: string): string {
    const [h, m] = horaInicio.split(':').map(Number);
    const endH = (h + 1).toString().padStart(2, '0');
    const endM = (m || 0).toString().padStart(2, '0');
    return `${endH}:${endM}`;
  }

  async obtenerDisponibilidad(fecha: string): Promise<FranjaDisponibilidad[]> {
    const reservas = await this.asesoriaRepo.findByFecha(fecha);
    const ocupadas = new Set(
      reservas
        .filter((r) => r.estado !== EstadoAsesoria.CANCELADA)
        .map((r) => r.horaInicio),
    );

    return AsesoriaService.FRANJAS_LABORALES.map((horaInicio) => ({
      horaInicio,
      horaFin: this.calcularHoraFin(horaInicio),
      disponible: !ocupadas.has(horaInicio),
    }));
  }

  async crearAsesoria(
    userId: string,
    dto: CreateAsesoriaDto,
  ): Promise<Asesoria> {
    const activa = await this.asesoriaRepo.findActivaByUser(userId);
    if (activa) {
      throw new ConflictException(
        'Ya tienes una asesoría en curso. Debes cerrarla o cancelarla antes de solicitar otra.',
      );
    }

    const existente = await this.asesoriaRepo.findByFechaYHora(
      dto.fecha,
      dto.horaInicio,
    );

    if (existente && existente.estado !== EstadoAsesoria.CANCELADA) {
      throw new ConflictException(
        `La franja horaria de ${dto.horaInicio} a ${this.calcularHoraFin(
          dto.horaInicio,
        )} para el día ${dto.fecha} ya ha sido reservada. Por favor, seleccione otra hora.`,
      );
    }

    const horaFin = this.calcularHoraFin(dto.horaInicio);
    return this.asesoriaRepo.createAndSave(userId, {
      fecha: dto.fecha,
      horaInicio: dto.horaInicio,
      horaFin,
      motivo: dto.motivo,
    });
  }

  async obtenerMisAsesorias(userId: string): Promise<Asesoria[]> {
    return this.asesoriaRepo.findByUser(userId);
  }

  async cancelarAsesoria(id: string, userId: string): Promise<Asesoria> {
    const asesoria = await this.asesoriaRepo.findById(id);
    if (!asesoria || asesoria.user?.id !== userId) {
      throw new NotFoundException('Asesoría no encontrada');
    }
    asesoria.estado = EstadoAsesoria.CANCELADA;
    return this.asesoriaRepo.save(asesoria);
  }

  async obtenerTodasLasAsesorias(): Promise<Asesoria[]> {
    return this.asesoriaRepo.findAll();
  }

  async obtenerAsesoriaPorId(id: string): Promise<Asesoria> {
    const asesoria = await this.asesoriaRepo.findById(id);
    if (!asesoria) {
      throw new NotFoundException('Asesoría no encontrada');
    }
    return asesoria;
  }

  async obtenerArmarioDeUsuario(userId: string): Promise<Prenda[]> {
    if (!userId) {
      return [];
    }
    return this.prendasService.findAllByUser(userId);
  }

  async actualizarEstadoAdmin(
    id: string,
    estado: EstadoAsesoria,
  ): Promise<Asesoria> {
    const asesoria = await this.obtenerAsesoriaPorId(id);
    asesoria.estado = estado;
    return this.asesoriaRepo.save(asesoria);
  }

  async aceptarAsesoria(id: string): Promise<Asesoria> {
    const asesoria = await this.obtenerAsesoriaPorId(id);
    if (asesoria.estado !== EstadoAsesoria.SOLICITADA) {
      throw new BadRequestException(
        'Solo se puede aceptar una asesoría que esté en estado SOLICITADA.',
      );
    }
    asesoria.estado = EstadoAsesoria.ACEPTADA;
    return this.asesoriaRepo.save(asesoria);
  }

  async iniciarAsesoria(id: string): Promise<Asesoria> {
    const asesoria = await this.obtenerAsesoriaPorId(id);
    if (asesoria.estado === EstadoAsesoria.ACEPTADA) {
      asesoria.estado = EstadoAsesoria.EN_CURSO;
      return this.asesoriaRepo.save(asesoria);
    }
    return asesoria;
  }

  private verificarAsesoriaTrabajable(asesoria: Asesoria): void {
    if (
      asesoria.estado !== EstadoAsesoria.ACEPTADA &&
      asesoria.estado !== EstadoAsesoria.EN_CURSO
    ) {
      throw new BadRequestException(
        'La asesoría debe estar aceptada o en curso para realizar esta acción.',
      );
    }
  }

  async marcarListoParaCerrar(
    id: string,
    rol: RolAsesoria,
    userId?: string,
  ): Promise<Asesoria> {
    const asesoria = await this.obtenerAsesoriaPorId(id);
    if (rol === 'cliente' && asesoria.user?.id !== userId) {
      throw new ForbiddenException('No puedes confirmar el cierre de una asesoría que no es tuya.');
    }
    this.verificarAsesoriaTrabajable(asesoria);

    if (rol === 'cliente') {
      asesoria.clienteListoParaCerrar = true;
    } else {
      asesoria.asesorListoParaCerrar = true;
    }

    if (asesoria.estado === EstadoAsesoria.ACEPTADA) {
      asesoria.estado = EstadoAsesoria.EN_CURSO;
    }

    if (asesoria.clienteListoParaCerrar && asesoria.asesorListoParaCerrar) {
      asesoria.estado = EstadoAsesoria.CERRADA;
      asesoria.cerradaEn = new Date();
      const cerrada = await this.asesoriaRepo.save(asesoria);
      await this.outfitsService.publicarPorAsesoria(id);
      return cerrada;
    }

    return this.asesoriaRepo.save(asesoria);
  }

  async desmarcarListoParaCerrar(
    id: string,
    rol: RolAsesoria,
    userId?: string,
  ): Promise<Asesoria> {
    const asesoria = await this.obtenerAsesoriaPorId(id);
    if (rol === 'cliente' && asesoria.user?.id !== userId) {
      throw new ForbiddenException('No puedes modificar el cierre de una asesoría que no es tuya.');
    }
    this.verificarAsesoriaTrabajable(asesoria);

    if (rol === 'cliente') {
      asesoria.clienteListoParaCerrar = false;
    } else {
      asesoria.asesorListoParaCerrar = false;
    }

    return this.asesoriaRepo.save(asesoria);
  }

  async enviarMensaje(
    asesoriaId: string,
    rol: RolAsesoria,
    contenido: string,
    userId?: string,
  ): Promise<AsesoriaMensaje> {
    const asesoria = await this.obtenerAsesoriaPorId(asesoriaId);
    if (rol === 'cliente' && asesoria.user?.id !== userId) {
      throw new ForbiddenException('No puedes escribir en una asesoría que no es tuya.');
    }
    if (
      asesoria.estado === EstadoAsesoria.CANCELADA ||
      asesoria.estado === EstadoAsesoria.SOLICITADA
    ) {
      throw new BadRequestException(
        'El chat solo está disponible mientras la asesoría está aceptada o en curso.',
      );
    }

    const autorRol = rol === 'cliente' ? 'CLIENTE' : 'ASESOR';
    const mensaje = await this.mensajeRepo.createAndSave(
      asesoriaId,
      autorRol,
      contenido,
      rol === 'cliente' ? userId : undefined,
    );

    // El mensaje ya está guardado: un fallo al avisar no debe romper el envío.
    try {
      this.notificador.mensajeEnviado(asesoria, mensaje);
    } catch (err) {
      this.logger.warn(`No se pudo notificar el mensaje ${mensaje.id}: ${err}`);
    }

    return mensaje;
  }

  contarMensajesNoLeidos(rol: RolAsesoria, userId?: string) {
    return rol === 'cliente'
      ? this.mensajeRepo.contarNoLeidosPorCliente(userId as string)
      : this.mensajeRepo.contarNoLeidosPorAsesor();
  }

  async obtenerOutfitsDeAsesoria(asesoriaId: string, userId: string) {
    const asesoria = await this.obtenerAsesoriaPorId(asesoriaId);
    if (asesoria.user?.id !== userId) {
      throw new ForbiddenException('No puedes ver los conjuntos de una asesoría que no es tuya.');
    }
    return this.outfitsService.findAllByAsesoria(asesoriaId);
  }

  async listarMensajes(
    asesoriaId: string,
    rol: RolAsesoria,
    userId?: string,
  ): Promise<AsesoriaMensaje[]> {
    const asesoria = await this.obtenerAsesoriaPorId(asesoriaId);
    if (rol === 'cliente' && asesoria.user?.id !== userId) {
      throw new ForbiddenException('No puedes ver el chat de una asesoría que no es tuya.');
    }

    if (rol === 'cliente') {
      await this.mensajeRepo.marcarLeidosPorCliente(asesoriaId);
    } else {
      await this.mensajeRepo.marcarLeidosPorAsesor(asesoriaId);
    }

    return this.mensajeRepo.findByAsesoria(asesoriaId);
  }
}
