import { Injectable, MessageEvent } from '@nestjs/common';
import { Observable } from 'rxjs';
import { SseHubService } from '../../../../common/sse/sse-hub.service';
import { AsesoriaMensaje } from '../../dominio/entities/asesoria-mensaje.entity';
import { Asesoria } from '../../dominio/entities/asesoria.entity';

const CANAL_ASESORES = 'asesoria:asesores';
const canalCliente = (userId: string) => `asesoria:cliente:${userId}`;

/**
 * Adapta el hub SSE común al chat de asesorías. El cliente solo recibe lo de
 * sus asesorías; asesores y estilistas comparten un canal.
 */
@Injectable()
export class SseAsesoriaNotificador {
  constructor(private readonly hub: SseHubService) {}

  flujoCliente(userId: string): Observable<MessageEvent> {
    return this.hub.flujo(canalCliente(userId));
  }

  flujoAsesores(): Observable<MessageEvent> {
    return this.hub.flujo(CANAL_ASESORES);
  }

  /**
   * Se publica en los dos lados (también en el del autor) para que otras
   * pestañas u otros estilistas vean el chat al día.
   */
  mensajeEnviado(asesoria: Asesoria, mensaje: AsesoriaMensaje): void {
    const datos = {
      asesoriaId: asesoria.id,
      mensajeId: mensaje.id,
      autorRol: mensaje.autorRol,
      contenido: mensaje.contenido,
      autorNombre:
        mensaje.autorRol === 'CLIENTE'
          ? (asesoria.user?.nombre ?? 'Cliente')
          : 'Tu asesor',
      createdAt: mensaje.createdAt,
    };

    this.hub.publicar(CANAL_ASESORES, 'mensaje', datos);
    if (asesoria.user?.id) {
      this.hub.publicar(canalCliente(asesoria.user.id), 'mensaje', datos);
    }
  }
}
