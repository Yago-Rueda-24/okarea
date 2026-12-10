import { useState, useEffect, useRef } from 'react';
import { getMensajesAsesoriaApi } from '../../api/asesoria';

/**
 * Visor de solo lectura del historial de conversación de una asesoría ya
 * cerrada o cancelada. El flujo de una asesoría activa (chat en vivo,
 * conjuntos propuestos y confirmación de cierre) vive en AsesoriaActivaPanel.
 */
export default function AsesoriaDetalleModal({ asesoria, onClose }) {
  const [mensajes, setMensajes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    let ignore = false;
    getMensajesAsesoriaApi(asesoria.id)
      .then((data) => {
        if (!ignore) setMensajes(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!ignore) setMensajes([]);
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [asesoria.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-surface-container-lowest rounded-2xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-xl border border-surface-container-high/60">
        <div className="p-space-md border-b border-surface-container-high/40 flex items-center justify-between">
          <div>
            <h3 className="font-title-lg text-title-lg text-on-surface font-semibold">
              Asesoría del {asesoria.fecha}
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {asesoria.horaInicio} - {asesoria.horaFin}
              {asesoria.estado === 'CERRADA' ? ' · Cerrada' : ' · Cancelada'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-surface-container-high/60"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-space-md space-y-space-sm">
          {isLoading ? (
            <p className="text-center text-body-sm text-on-surface-variant py-space-lg">
              Cargando conversación...
            </p>
          ) : mensajes.length === 0 ? (
            <p className="text-center text-body-sm text-on-surface-variant py-space-lg">
              No hubo mensajes en esta asesoría.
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

        {asesoria.estado === 'CERRADA' && (
          <p className="p-space-sm text-center text-body-xs text-on-surface-variant border-t border-surface-container-high/40">
            Esta asesoría ya se cerró. Revisa tu armario para ver los conjuntos propuestos.
          </p>
        )}
      </div>
    </div>
  );
}
