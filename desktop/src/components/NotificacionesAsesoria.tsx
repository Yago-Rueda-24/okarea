import { useState, useEffect, useRef, useCallback, useMemo, type ReactNode } from 'react';
import { sileo, Toaster } from 'sileo';
import { API_BASE_URL, ADMIN_API_KEY } from '../config/api';
import { abrirSse } from '../utils/sse';
import { NotificacionesContext } from '../utils/notificaciones';

interface EventoMensaje {
  asesoriaId: string;
  autorRol: 'CLIENTE' | 'ASESOR';
  autorNombre: string;
  contenido: string;
}

const estaALaVista = () => document.visibilityState === 'visible';

/**
 * Mantiene la única conexión SSE de la app: avisa de los mensajes de clientes y
 * refresca los chats que estén en pantalla.
 */
export default function NotificacionesAsesoria({
  onAbrirChat,
  children,
}: {
  onAbrirChat: (asesoriaId: string) => void;
  children: ReactNode;
}) {
  const [noLeidos, setNoLeidos] = useState<Record<string, number>>({});
  // asesoriaId -> funciones que recargan los chats abiertos de esa asesoría
  const chats = useRef(new Map<string, Set<() => Promise<void>>>());
  const abrirChat = useRef(onAbrirChat);
  abrirChat.current = onAbrirChat;

  const marcarLeida = useCallback((asesoriaId: string) => {
    setNoLeidos((previo) =>
      previo[asesoriaId] ? { ...previo, [asesoriaId]: 0 } : previo,
    );
  }, []);

  const recargarChat = useCallback(
    (asesoriaId: string) => {
      const recargas = chats.current.get(asesoriaId);
      if (!recargas?.size) return false;
      marcarLeida(asesoriaId);
      return Promise.all([...recargas].map((recargar) => recargar()));
    },
    [marcarLeida],
  );

  const registrarChat = useCallback(
    (asesoriaId: string, recargar: () => Promise<void>) => {
      const recargas = chats.current.get(asesoriaId) ?? new Set<() => Promise<void>>();
      chats.current.set(asesoriaId, recargas.add(recargar));
      marcarLeida(asesoriaId);
      return () => {
        recargas.delete(recargar);
      };
    },
    [marcarLeida],
  );

  useEffect(() => {
    let activo = true;

    const recargarAbiertos = () =>
      Promise.all(
        estaALaVista() ? [...chats.current.keys()].map(recargarChat) : [],
      );

    // Tras (re)conectar pueden haberse perdido eventos: se vuelve a pedir todo.
    const sincronizar = async () => {
      try {
        await recargarAbiertos();
        const res = await fetch(
          `${API_BASE_URL}/armario/asesoria/admin/mensajes/no-leidos`,
          { headers: { 'x-api-key': ADMIN_API_KEY } },
        );
        if (!res.ok) return;
        const filas: { asesoriaId: string; total: number }[] = await res.json();
        if (!activo) return;
        setNoLeidos(
          Object.fromEntries(
            filas
              .filter(
                (f) => !(estaALaVista() && chats.current.get(f.asesoriaId)?.size),
              )
              .map((f) => [f.asesoriaId, f.total]),
          ),
        );
      } catch {
        // Se reintentará en la próxima reconexión.
      }
    };

    const alRecibirMensaje = (mensaje: EventoMensaje) => {
      const visto = estaALaVista() && recargarChat(mensaje.asesoriaId);
      if (visto || mensaje.autorRol === 'ASESOR') return;

      setNoLeidos((previo) => ({
        ...previo,
        [mensaje.asesoriaId]: (previo[mensaje.asesoriaId] ?? 0) + 1,
      }));
      sileo.info({
        title: `Mensaje de ${mensaje.autorNombre}`,
        description: mensaje.contenido.slice(0, 140),
        button: {
          title: 'Abrir chat',
          onClick: () => abrirChat.current(mensaje.asesoriaId),
        },
      });
    };

    const cerrar = abrirSse({
      url: `${API_BASE_URL}/armario/asesoria/admin/eventos`,
      headers: { 'x-api-key': ADMIN_API_KEY },
      onEvento: (tipo, datos) => {
        if (tipo === 'conectado') sincronizar();
        else if (tipo === 'mensaje') alRecibirMensaje(datos as EventoMensaje);
      },
    });

    document.addEventListener('visibilitychange', recargarAbiertos);
    return () => {
      activo = false;
      cerrar();
      document.removeEventListener('visibilitychange', recargarAbiertos);
    };
  }, [recargarChat]);

  const value = useMemo(
    () => ({
      noLeidos,
      totalNoLeidos: Object.values(noLeidos).reduce((a, b) => a + b, 0),
      registrarChat,
    }),
    [noLeidos, registrarChat],
  );

  return (
    <NotificacionesContext.Provider value={value}>
      <Toaster position="top-right" offset={{ top: 130 }} />
      {children}
    </NotificacionesContext.Provider>
  );
}
