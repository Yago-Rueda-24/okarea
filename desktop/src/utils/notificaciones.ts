import { createContext, useContext } from 'react';

export interface Notificaciones {
  noLeidos: Record<string, number>;
  totalNoLeidos: number;
  /** Declara un chat en pantalla. Devuelve la función que lo retira. */
  registrarChat: (asesoriaId: string, recargar: () => Promise<void>) => () => void;
}

export const NotificacionesContext = createContext<Notificaciones>({
  noLeidos: {},
  totalNoLeidos: 0,
  registrarChat: () => () => {},
});

export const useNotificaciones = () => useContext(NotificacionesContext);
