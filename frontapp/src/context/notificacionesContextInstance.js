import { createContext } from 'react';

export const NotificacionesContext = createContext({
  totalNoLeidos: 0,
  registrarChat: () => () => {},
});
