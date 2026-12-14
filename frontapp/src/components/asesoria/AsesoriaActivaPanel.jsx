import { useState, useEffect, useRef } from 'react';
import {
  getMensajesAsesoriaApi,
  enviarMensajeAsesoriaApi,
  marcarListoParaCerrarApi,
  desmarcarListoParaCerrarApi,
  getOutfitsAsesoriaApi,
} from '../../api/asesoria';
import { useNotificaciones } from '../../context/useNotificaciones';

const ESTADO_LABELS = {
  SOLICITADA: 'Solicitada',
  ACEPTADA: 'Aceptada, en breve comenzará',
  EN_CURSO: 'En curso',
};

export default function AsesoriaActivaPanel({ asesoria, onUpdated, onCancel }) {
  const [mensajes, setMensajes] = useState([]);
  const [outfits, setOutfits] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const messagesEndRef = useRef(null);
  const { registrarChat } = useNotificaciones();

  const puedeChatear = asesoria.estado === 'ACEPTADA' || asesoria.estado === 'EN_CURSO';
  const puedeCancelar = asesoria.estado === 'SOLICITADA' || asesoria.estado === 'ACEPTADA';

  const fetchMensajes = async (asesoriaId) => {
    try {
      const data = await getMensajesAsesoriaApi(asesoriaId);
      setMensajes(Array.isArray(data) ? data : []);
    } catch {
      // Ignorar fallos de polling
    }
  };

  const fetchOutfits = async (asesoriaId) => {
    try {
      const data = await getOutfitsAsesoriaApi(asesoriaId);
      setOutfits(Array.isArray(data) ? data : []);
    } catch {
      // Ignorar fallos de polling
    }
  };

  useEffect(() => {
    if (!puedeChatear) return undefined;
    const asesoriaId = asesoria.id;
    const cargarInicial = () => {
      fetchMensajes(asesoriaId);
      fetchOutfits(asesoriaId);
    };
    cargarInicial();
    // Los mensajes llegan por SSE; los conjuntos siguen consultándose.
    const interval = setInterval(() => fetchOutfits(asesoriaId), 4000);
    return () => clearInterval(interval);
  }, [asesoria.id, puedeChatear]);

  useEffect(() => {
    if (!puedeChatear) return undefined;
    return registrarChat(asesoria.id, () => fetchMensajes(asesoria.id));
  }, [asesoria.id, puedeChatear, registrarChat]);

  // Desplaza solo la caja del chat (no la página) y únicamente cuando hay un
  // mensaje nuevo: el polling devuelve un array distinto en cada ciclo.
  const ultimoMensajeId = mensajes[mensajes.length - 1]?.id;
  useEffect(() => {
    const chat = messagesEndRef.current?.parentElement;
    chat?.scrollTo({ top: chat.scrollHeight, behavior: 'smooth' });
  }, [ultimoMensajeId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;
    const text = inputText.trim();
    setIsSending(true);
    setInputText('');
    try {
      await enviarMensajeAsesoriaApi(asesoria.id, text);
      fetchMensajes(asesoria.id);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'No se pudo enviar el mensaje.');
    } finally {
      setIsSending(false);
    }
  };

  const handleToggleCierre = async () => {
    setIsToggling(true);
    setErrorMsg(null);
    try {
      const data = asesoria.clienteListoParaCerrar
        ? await desmarcarListoParaCerrarApi(asesoria.id)
        : await marcarListoParaCerrarApi(asesoria.id);
      onUpdated(data);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || 'No se pudo actualizar la confirmación de cierre.',
      );
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <section className="mb-space-xl bg-surface-container-lowest rounded-2xl border border-primary/30 shadow-xs overflow-hidden">
      {/* Cabecera */}
      <div className="p-space-lg bg-surface-container-low border-b border-surface-container-high/40 flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
        <div>
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-semibold">
            Tu asesoría activa
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface font-headline-md mt-0.5">
            {asesoria.fecha} · {asesoria.horaInicio} - {asesoria.horaFin}
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant italic mt-1 max-w-xl">
            &quot;{asesoria.motivo}&quot;
          </p>
        </div>
        <div className="flex items-center gap-space-sm">
          <span className="font-label-sm text-label-sm px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-semibold whitespace-nowrap">
            {ESTADO_LABELS[asesoria.estado] || asesoria.estado}
          </span>
          {puedeCancelar && (
            <button
              type="button"
              onClick={() => onCancel(asesoria.id)}
              className="font-label-sm text-label-sm text-error hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">cancel</span>
              Cancelar
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="px-space-md py-space-xs text-body-sm text-error bg-error-container/60">
          {errorMsg}
        </div>
      )}

      {!puedeChatear ? (
        <div className="p-space-xl text-center text-body-md text-on-surface-variant">
          Tu solicitud está pendiente de que nuestro equipo la acepte. En cuanto se acepte podrás
          chatear con tu asesor y ver los conjuntos que te proponga aquí mismo.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 lg:divide-x divide-surface-container-high/40">
          {/* Columna: Conjuntos propuestos */}
          <div className="p-space-lg space-y-space-sm">
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-primary text-[20px]">styler</span>
              <h3 className="font-title-lg text-title-lg text-on-surface font-semibold">
                Conjuntos propuestos
              </h3>
            </div>
            <p className="font-body-xs text-body-xs text-on-surface-variant">
              Se añadirán a tu armario automáticamente en cuanto cerréis la asesoría.
            </p>

            {outfits.length === 0 ? (
              <p className="text-center text-body-sm text-on-surface-variant py-space-lg">
                Tu asesor todavía no ha propuesto ningún conjunto.
              </p>
            ) : (
              <div className="space-y-space-sm max-h-[30rem] overflow-y-auto pr-1">
                {outfits.map((outfit) => (
                  <div
                    key={outfit.id}
                    className="p-space-sm rounded-xl bg-surface-container-low border border-surface-container-high/60"
                  >
                    <div className="mb-1.5">
                      <p className="font-title-sm text-title-sm text-on-surface font-semibold truncate">
                        {outfit.nombre}
                      </p>
                      {outfit.ocasion && (
                        <p className="font-body-xs text-body-xs text-on-surface-variant">
                          {outfit.ocasion}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 mb-1.5">
                      {(outfit.items || []).map((item) => (
                        <div
                          key={item.id}
                          className="w-24 h-32 rounded-lg overflow-hidden border border-surface-container-high/60 bg-surface-container-lowest"
                        >
                          {item.prenda?.fotoUrl ? (
                            <img
                              src={item.prenda.fotoUrl}
                              alt={item.prenda.nombre || ''}
                              className="w-full h-full object-contain"
                            />
                          ) : null}
                        </div>
                      ))}
                    </div>
                    {outfit.notaEstilista && (
                      <p className="font-body-xs text-body-xs text-on-surface-variant italic">
                        &quot;{outfit.notaEstilista}&quot;
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Columna: Chat */}
          <div className="flex flex-col h-[28rem]">
            <div className="flex-1 overflow-y-auto p-space-md space-y-space-sm">
              {mensajes.length === 0 ? (
                <p className="text-center text-body-sm text-on-surface-variant py-space-lg">
                  Todavía no hay mensajes. Escribe para iniciar la conversación con tu asesor.
                </p>
              ) : (
                mensajes.map((msg) => {
                  const esCliente = msg.autorRol === 'CLIENTE';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${esCliente ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`px-space-sm py-space-xs rounded-xl text-body-sm max-w-[80%] ${
                          esCliente
                            ? 'bg-primary text-on-primary rounded-br-sm'
                            : 'bg-surface-container-low text-on-surface rounded-bl-sm'
                        }`}
                      >
                        {msg.contenido}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={handleSend}
              className="p-space-sm border-t border-surface-container-high/40 flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Escribe un mensaje a tu asesor..."
                className="flex-1 px-space-sm py-space-xs rounded-xl border border-surface-container-high bg-surface-container-lowest text-on-surface font-body-sm focus:outline-hidden focus:ring-2 focus:ring-primary"
              />
              <button
                type="submit"
                disabled={isSending || !inputText.trim()}
                className="p-2 rounded-xl bg-primary text-on-primary disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[20px]">send</span>
              </button>
            </form>

            <div className="p-space-md border-t border-surface-container-high/40 space-y-space-xs bg-surface-container-low">
              <div className="flex items-center justify-between text-body-sm gap-2">
                <span
                  className={
                    asesoria.clienteListoParaCerrar
                      ? 'text-secondary font-semibold'
                      : 'text-on-surface-variant'
                  }
                >
                  {asesoria.clienteListoParaCerrar
                    ? 'Has confirmado el cierre'
                    : 'Aún no has confirmado'}
                </span>
                <span
                  className={
                    asesoria.asesorListoParaCerrar
                      ? 'text-secondary font-semibold'
                      : 'text-on-surface-variant'
                  }
                >
                  {asesoria.asesorListoParaCerrar
                    ? 'Tu asesor ya confirmó'
                    : 'Tu asesor aún no ha confirmado'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleCierre}
                disabled={isToggling}
                className={`w-full py-space-xs rounded-xl font-title-md text-title-md font-semibold transition-all disabled:opacity-50 ${
                  asesoria.clienteListoParaCerrar
                    ? 'bg-surface-container-lowest text-on-surface border border-surface-container-high'
                    : 'bg-primary text-on-primary'
                }`}
              >
                {asesoria.clienteListoParaCerrar
                  ? 'Deshacer mi confirmación'
                  : 'Estoy de acuerdo, cerrar asesoría'}
              </button>
              <p className="text-body-xs text-on-surface-variant text-center">
                Se cerrará en cuanto ambos confirméis y los conjuntos pasarán a tu armario.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
