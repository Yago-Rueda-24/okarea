import { useContext } from 'react';
import { NotificacionesContext } from './notificacionesContextInstance';

export function useNotificaciones() {
  return useContext(NotificacionesContext);
}
