import apiClient from './client';

/**
 * Obtiene la disponibilidad de franjas horarias de 1 hora para una fecha (YYYY-MM-DD)
 */
export async function getDisponibilidadApi(fecha) {
  const response = await apiClient.get('/armario/asesoria/disponibilidad', {
    params: { fecha },
  });
  return response.data;
}

/**
 * Reserva una nueva cita de asesoría VIP de 1 hora
 */
export async function createAsesoriaApi({ fecha, horaInicio, motivo }) {
  const response = await apiClient.post('/armario/asesoria', {
    fecha,
    horaInicio,
    motivo,
  });
  return response.data;
}

/**
 * Lista las asesorías concertadas del usuario autenticado
 */
export async function getMisAsesoriasApi() {
  const response = await apiClient.get('/armario/asesoria/mis-asesorias');
  return response.data;
}

/**
 * Cancela una asesoría previamente concertada
 */
export async function cancelarAsesoriaApi(id) {
  const response = await apiClient.patch(`/armario/asesoria/${id}/cancelar`);
  return response.data;
}

/**
 * Confirma que el cliente está de acuerdo en cerrar la asesoría
 */
export async function marcarListoParaCerrarApi(id) {
  const response = await apiClient.patch(`/armario/asesoria/${id}/listo-para-cerrar`);
  return response.data;
}

/**
 * Deshace la confirmación de cierre del cliente
 */
export async function desmarcarListoParaCerrarApi(id) {
  const response = await apiClient.patch(`/armario/asesoria/${id}/listo-para-cerrar/cancelar`);
  return response.data;
}

/**
 * Obtiene los mensajes del chat de una asesoría
 */
export async function getMensajesAsesoriaApi(id) {
  const response = await apiClient.get(`/armario/asesoria/${id}/mensajes`);
  return response.data;
}

/**
 * Mensajes sin leer del cliente, agrupados por asesoría
 */
export async function getNoLeidosAsesoriaApi() {
  const response = await apiClient.get('/armario/asesoria/mensajes/no-leidos');
  return response.data;
}

/**
 * Envía un mensaje en el chat de una asesoría
 */
export async function enviarMensajeAsesoriaApi(id, contenido) {
  const response = await apiClient.post(`/armario/asesoria/${id}/mensajes`, { contenido });
  return response.data;
}

/**
 * Obtiene los conjuntos que el asesor está diseñando para esta asesoría
 * (incluye borradores aún no publicados en el armario)
 */
export async function getOutfitsAsesoriaApi(id) {
  const response = await apiClient.get(`/armario/asesoria/${id}/outfits`);
  return response.data;
}
