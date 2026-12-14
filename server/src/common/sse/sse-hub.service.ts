import { Injectable, MessageEvent, OnModuleDestroy } from '@nestjs/common';
import { Observable, Subject, interval, merge, of } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';

export const SSE_LATIDO_MS = 25_000;

interface EventoSse {
  canal: string;
  tipo: string;
  datos: object;
}

/**
 * Publicación/suscripción en memoria para streams SSE, sin conocimiento del
 * dominio. Vale para una sola instancia del servidor.
 */
@Injectable()
export class SseHubService implements OnModuleDestroy {
  private readonly eventos$ = new Subject<EventoSse>();
  private readonly cierre$ = new Subject<void>();

  publicar(canal: string, tipo: string, datos: object): void {
    this.eventos$.next({ canal, tipo, datos });
  }

  /**
   * Stream de un canal. Empieza con un evento `conectado` y envía un `latido`
   * periódico para que los proxies no corten la conexión por inactividad.
   */
  flujo(canal: string): Observable<MessageEvent> {
    const inicial$ = of<MessageEvent>({ type: 'conectado', data: {} });
    const latido$ = interval(SSE_LATIDO_MS).pipe(
      map((): MessageEvent => ({ type: 'latido', data: {} })),
    );
    const canal$ = this.eventos$.pipe(
      filter((evento) => evento.canal === canal),
      map((evento): MessageEvent => ({
        type: evento.tipo,
        data: evento.datos,
      })),
    );

    return merge(canal$, latido$, inicial$).pipe(takeUntil(this.cierre$));
  }

  onModuleDestroy(): void {
    this.cierre$.next();
  }
}
