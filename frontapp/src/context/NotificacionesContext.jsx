import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { sileo, Toaster } from 'sileo';
import { abrirSse } from '../api/sse';
import apiClient from '../api/client';
import { getNoLeidosAsesoriaApi } from '../api/asesoria';
import { useAuth } from './useAuth';
import { NotificacionesContext } from './notificacionesContextInstance';

const estaALaVista = () => document.visibilityState === 'visible';

/**
 * Mantiene la única conexión SSE de la app: avisa de los mensajes del asesor y
 * refresca los chats que estén en pantalla.
 */
export default function NotificacionesProvider({ children }) {
  const { isAuthenticated, token } = useAuth();
  const navigate = useNavigate();
  const [noLeidos, setNoLeidos] = useState({});
  // asesoriaId -> funciones que recargan los chats abiertos de esa asesoría
  const chats = useRef(new Map());

  const marcarLeida = useCallback((asesoriaId) => {
    setNoLeidos((previo) =>
      previo[asesoriaId] ? { ...previo, [asesoriaId]: 0 } : previo,
    );
  }, []);

  const recargarChat = useCallback(
    (asesoriaId) => {
      const recargas = chats.current.get(asesoriaId);
      if (!recargas?.size) return false;
      marcarLeida(asesoriaId);
      return Promise.all([...recargas].map((recargar) => recargar()));
    },
    [marcarLeida],
  );

  const registrarChat = useCallback(
    (asesoriaId, recargar) => {
      const recargas = chats.current.get(asesoriaId) ?? new Set();
      chats.current.set(asesoriaId, recargas.add(recargar));
      marcarLeida(asesoriaId);
      return () => recargas.delete(recargar);
    },
    [marcarLeida],
  );

  useEffect(() => {
    if (!isAuthenticated || !token) return undefined;
    let activo = true;

    const recargarAbiertos = () =>
      Promise.all(
        estaALaVista() ? [...chats.current.keys()].map(recargarChat) : [],
      );

    // Tras (re)conectar pueden haberse perdido eventos: se vuelve a pedir todo.
    const sincronizar = async () => {
      try {
        await recargarAbiertos();
        const filas = await getNoLeidosAsesoriaApi();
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

    const alRecibirMensaje = (mensaje) => {
      const visto = estaALaVista() && recargarChat(mensaje.asesoriaId);
      if (visto || mensaje.autorRol === 'CLIENTE') return;

      setNoLeidos((previo) => ({
        ...previo,
        [mensaje.asesoriaId]: (previo[mensaje.asesoriaId] ?? 0) + 1,
      }));
      sileo.info({
        title: `Mensaje de ${mensaje.autorNombre}`,
        description: mensaje.contenido.slice(0, 140),
        button: { title: 'Abrir chat', onClick: () => navigate('/asesoria-vip') },
      });
    };

    const cerrar = abrirSse({
      url: `${apiClient.defaults.baseURL}/armario/asesoria/eventos`,
      headers: { Authorization: `Bearer ${token}` },
      onEvento: (tipo, datos) => {
        if (tipo === 'conectado') sincronizar();
        else if (tipo === 'mensaje') alRecibirMensaje(datos);
      },
    });

    document.addEventListener('visibilitychange', recargarAbiertos);
    return () => {
      activo = false;
      cerrar();
      document.removeEventListener('visibilitychange', recargarAbiertos);
      setNoLeidos({});
    };
  }, [isAuthenticated, token, navigate, recargarChat]);

  const value = useMemo(
    () => ({
      totalNoLeidos: Object.values(noLeidos).reduce((a, b) => a + b, 0),
      registrarChat,
    }),
    [noLeidos, registrarChat],
  );

  return (
    <NotificacionesContext.Provider value={value}>
      <Toaster position="top-right" offset={{ top: 88 }} />
      {children}
    </NotificacionesContext.Provider>
  );
}
