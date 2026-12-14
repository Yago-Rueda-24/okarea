import { MessageEvent } from '@nestjs/common';
import { SseHubService } from '../../../../common/sse/sse-hub.service';
import { AsesoriaMensaje } from '../../dominio/entities/asesoria-mensaje.entity';
import { Asesoria } from '../../dominio/entities/asesoria.entity';
import { SseAsesoriaNotificador } from './sse-asesoria-notificador';

describe('SseAsesoriaNotificador', () => {
  let hub: SseHubService;
  let notificador: SseAsesoriaNotificador;

  const asesoria = {
    id: 'ase-1',
    user: { id: 'user-1', nombre: 'Ana' },
  } as Asesoria;

  const mensaje = {
    id: 'msg-1',
    autorRol: 'CLIENTE',
    contenido: 'Hola',
    createdAt: new Date(),
  } as AsesoriaMensaje;

  beforeEach(() => {
    hub = new SseHubService();
    notificador = new SseAsesoriaNotificador(hub);
  });

  afterEach(() => hub.onModuleDestroy());

  it('avisa a la clienta propietaria y a los asesores, a nadie más', () => {
    const propia: MessageEvent[] = [];
    const ajena: MessageEvent[] = [];
    const asesores: MessageEvent[] = [];
    notificador.flujoCliente('user-1').subscribe((e) => propia.push(e));
    notificador.flujoCliente('user-2').subscribe((e) => ajena.push(e));
    notificador.flujoAsesores().subscribe((e) => asesores.push(e));

    notificador.mensajeEnviado(asesoria, mensaje);

    const esperado = expect.objectContaining({
      type: 'mensaje',
      data: expect.objectContaining({
        asesoriaId: 'ase-1',
        mensajeId: 'msg-1',
        autorNombre: 'Ana',
      }),
    });
    expect(propia).toContainEqual(esperado);
    expect(asesores).toContainEqual(esperado);
    expect(ajena.map((e) => e.type)).toEqual(['conectado']);
  });
});
