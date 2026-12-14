import { MessageEvent } from '@nestjs/common';
import { SSE_LATIDO_MS, SseHubService } from './sse-hub.service';

describe('SseHubService', () => {
  let hub: SseHubService;

  beforeEach(() => {
    jest.useFakeTimers();
    hub = new SseHubService();
  });

  afterEach(() => {
    hub.onModuleDestroy();
    jest.useRealTimers();
  });

  const escuchar = (canal: string) => {
    const recibidos: MessageEvent[] = [];
    const suscripcion = hub.flujo(canal).subscribe((e) => recibidos.push(e));
    return { recibidos, suscripcion };
  };

  it('envía un evento de conexión y latidos periódicos', () => {
    const { recibidos } = escuchar('a');
    jest.advanceTimersByTime(SSE_LATIDO_MS * 2);

    expect(recibidos.map((e) => e.type)).toEqual([
      'conectado',
      'latido',
      'latido',
    ]);
  });

  it('entrega cada evento solo a su canal', () => {
    const a = escuchar('a');
    const b = escuchar('b');

    hub.publicar('a', 'mensaje', { n: 1 });

    expect(a.recibidos).toContainEqual({ type: 'mensaje', data: { n: 1 } });
    expect(b.recibidos.map((e) => e.type)).toEqual(['conectado']);
  });

  it('completa los streams al destruir el módulo', () => {
    const { suscripcion } = escuchar('a');
    hub.onModuleDestroy();
    expect(suscripcion.closed).toBe(true);
  });
});
