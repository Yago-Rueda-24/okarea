import { useState, useEffect, useRef } from 'react';
import { API_BASE_URL, ADMIN_API_KEY } from '../config/api';
import { formatImageUrl } from '../utils/image';
import {
  ArrowLeft,
  Shirt,
  Sparkles,
  MessageSquare,
  Send,
  ShieldCheck,
  User,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Trash2,
  Plus,
  X,
} from 'lucide-react';
import type { SolicitudAsesoria, PrendaItem } from './AsesoriaAdminView';

interface OutfitItemData {
  id: string;
  prenda: PrendaItem;
  posicion?: string;
}

interface OutfitDraft {
  id: string;
  nombre: string;
  descripcion?: string;
  ocasion?: string;
  temporada?: string;
  notaEstilista?: string;
  visible: boolean;
  items: OutfitItemData[];
  createdAt: string;
}

interface MensajeAsesoria {
  id: string;
  autorRol: 'CLIENTE' | 'ASESOR';
  contenido: string;
  createdAt: string;
}

function authHeaders(json = false) {
  return {
    ...(json ? { 'Content-Type': 'application/json' } : {}),
    'x-api-key': ADMIN_API_KEY,
  };
}

export default function RealizarAsesoriaView({
  asesoriaId,
  onBack,
  onClosed,
}: {
  asesoriaId: string;
  onBack: () => void;
  onClosed: () => void;
}) {
  const [asesoria, setAsesoria] = useState<SolicitudAsesoria | null>(null);
  const [wardrobe, setWardrobe] = useState<PrendaItem[]>([]);
  const [outfits, setOutfits] = useState<OutfitDraft[]>([]);
  const [mensajes, setMensajes] = useState<MensajeAsesoria[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSavingOutfit, setIsSavingOutfit] = useState(false);
  const [isTogglingCierre, setIsTogglingCierre] = useState(false);

  // Builder de conjuntos
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [nombreOutfit, setNombreOutfit] = useState('');
  const [ocasionOutfit, setOcasionOutfit] = useState('');
  const [notaOutfit, setNotaOutfit] = useState('');
  const [selectedPrendaIds, setSelectedPrendaIds] = useState<string[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchDetalle = async () => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/armario/asesoria/admin/solicitudes/${asesoriaId}`,
        { headers: authHeaders() },
      );
      if (!res.ok) throw new Error('No se pudo cargar la asesoría.');
      const data: SolicitudAsesoria = await res.json();
      setAsesoria(data);

      if (data.estado === 'ACEPTADA') {
        await fetch(
          `${API_BASE_URL}/armario/asesoria/admin/solicitudes/${asesoriaId}/iniciar`,
          { method: 'PATCH', headers: authHeaders() },
        );
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al cargar la asesoría.');
    }
  };

  const fetchWardrobe = async () => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/armario/asesoria/admin/solicitudes/${asesoriaId}/armario`,
        { headers: authHeaders() },
      );
      if (res.ok) setWardrobe(await res.json());
    } catch {
      // ignorar
    }
  };

  const fetchOutfits = async () => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/armario/asesoria/admin/solicitudes/${asesoriaId}/outfits`,
        { headers: authHeaders() },
      );
      if (res.ok) setOutfits(await res.json());
    } catch {
      // ignorar
    }
  };

  const fetchMensajes = async () => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/armario/asesoria/admin/solicitudes/${asesoriaId}/mensajes`,
        { headers: authHeaders() },
      );
      if (res.ok) setMensajes(await res.json());
    } catch {
      // ignorar
    }
  };

  useEffect(() => {
    fetchDetalle();
    fetchWardrobe();
    fetchOutfits();
  }, [asesoriaId]);

  useEffect(() => {
    fetchMensajes();
    const interval = setInterval(fetchMensajes, 3000);
    return () => clearInterval(interval);
  }, [asesoriaId]);

  useEffect(() => {
    const interval = setInterval(fetchDetalle, 5000);
    return () => clearInterval(interval);
  }, [asesoriaId]);

  // Desplaza solo la caja del chat (no la página) y únicamente cuando hay un
  // mensaje nuevo: el polling devuelve un array distinto en cada ciclo.
  const ultimoMensajeId = mensajes[mensajes.length - 1]?.id;
  useEffect(() => {
    const chat = messagesEndRef.current?.parentElement;
    chat?.scrollTo({ top: chat.scrollHeight, behavior: 'smooth' });
  }, [ultimoMensajeId, asesoria?.id]);

  useEffect(() => {
    if (asesoria?.estado === 'CERRADA') {
      onClosed();
    }
  }, [asesoria?.estado]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;
    const text = inputText.trim();
    setIsSending(true);
    setInputText('');
    try {
      await fetch(
        `${API_BASE_URL}/armario/asesoria/admin/solicitudes/${asesoriaId}/mensajes`,
        {
          method: 'POST',
          headers: authHeaders(true),
          body: JSON.stringify({ contenido: text }),
        },
      );
      fetchMensajes();
    } catch {
      setErrorMsg('No se pudo enviar el mensaje.');
    } finally {
      setIsSending(false);
    }
  };

  const togglePrenda = (id: string) => {
    setSelectedPrendaIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  };

  const resetBuilder = () => {
    setNombreOutfit('');
    setOcasionOutfit('');
    setNotaOutfit('');
    setSelectedPrendaIds([]);
    setIsBuilderOpen(false);
  };

  const handleCrearOutfit = async () => {
    if (!nombreOutfit.trim() || selectedPrendaIds.length === 0) {
      setErrorMsg('Indica un nombre y selecciona al menos una prenda.');
      return;
    }
    setIsSavingOutfit(true);
    try {
      const res = await fetch(
        `${API_BASE_URL}/armario/asesoria/admin/solicitudes/${asesoriaId}/outfits`,
        {
          method: 'POST',
          headers: authHeaders(true),
          body: JSON.stringify({
            nombre: nombreOutfit.trim(),
            ocasion: ocasionOutfit.trim() || undefined,
            notaEstilista: notaOutfit.trim() || undefined,
            items: selectedPrendaIds.map((prendaId) => ({ prendaId })),
          }),
        },
      );
      if (!res.ok) throw new Error('No se pudo crear el conjunto.');
      resetBuilder();
      fetchOutfits();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al crear el conjunto.');
    } finally {
      setIsSavingOutfit(false);
    }
  };

  const handleEliminarOutfit = async (outfitId: string) => {
    try {
      await fetch(
        `${API_BASE_URL}/armario/asesoria/admin/solicitudes/${asesoriaId}/outfits/${outfitId}`,
        { method: 'DELETE', headers: authHeaders() },
      );
      fetchOutfits();
    } catch {
      setErrorMsg('No se pudo eliminar el conjunto.');
    }
  };

  const handleToggleListoParaCerrar = async () => {
    if (!asesoria) return;
    setIsTogglingCierre(true);
    try {
      const path = asesoria.asesorListoParaCerrar
        ? 'listo-para-cerrar/cancelar'
        : 'listo-para-cerrar';
      const res = await fetch(
        `${API_BASE_URL}/armario/asesoria/admin/solicitudes/${asesoriaId}/${path}`,
        { method: 'PATCH', headers: authHeaders() },
      );
      if (!res.ok) throw new Error('No se pudo actualizar la confirmación de cierre.');
      const data: SolicitudAsesoria = await res.json();
      setAsesoria(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al confirmar el cierre.');
    } finally {
      setIsTogglingCierre(false);
    }
  };

  if (!asesoria) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12 text-center text-[#88726c]">
        <RefreshCw className="w-6 h-6 animate-spin text-primary mx-auto mb-3" />
        Cargando asesoría...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-semibold text-[#55433e] hover:text-primary cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a solicitudes
        </button>

        <div className="text-right">
          <p className="text-[10px] uppercase tracking-widest text-[#88726c] font-bold">
            Realizando asesoría de
          </p>
          <p className="text-sm font-bold text-[#1e1b19]">
            {asesoria.user?.nombre || 'Cliente'} · {asesoria.fecha} ({asesoria.horaInicio})
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-[#ffdad6] text-[#93000a] flex items-center justify-between text-xs border border-[#ba1a1a]/20">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="font-bold px-1">
            ✕
          </button>
        </div>
      )}

      {/* Barra de cierre por doble confirmación */}
      <div className="bg-white rounded-2xl border border-[#eee7e3] p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-xs">
          <span
            className={`flex items-center gap-1.5 font-semibold ${
              asesoria.clienteListoParaCerrar ? 'text-[#394b36]' : 'text-[#88726c]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Cliente {asesoria.clienteListoParaCerrar ? 'listo para cerrar' : 'aún no ha confirmado'}
          </span>
          <span
            className={`flex items-center gap-1.5 font-semibold ${
              asesoria.asesorListoParaCerrar ? 'text-[#394b36]' : 'text-[#88726c]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Tú {asesoria.asesorListoParaCerrar ? 'has confirmado el cierre' : 'aún no has confirmado'}
          </span>
        </div>
        <button
          onClick={handleToggleListoParaCerrar}
          disabled={isTogglingCierre}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 ${
            asesoria.asesorListoParaCerrar
              ? 'bg-[#faf2ee] text-[#55433e] border border-[#eee7e3] hover:bg-[#eee7e3]'
              : 'bg-primary text-white hover:bg-[#7a3a24]'
          }`}
        >
          {asesoria.asesorListoParaCerrar
            ? 'Deshacer confirmación'
            : 'Marcar como listo para cerrar'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Columna izquierda: armario + conjuntos */}
        <div className="space-y-6">
          {/* Armario del cliente */}
          <div className="bg-white rounded-2xl border border-[#eee7e3] p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <Shirt className="w-4 h-4 text-primary" />
              <h3 className="font-serif text-base font-bold text-[#1e1b19]">
                Armario del cliente
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary text-white font-bold">
                {wardrobe.length}
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-72 overflow-y-auto pr-1">
              {wardrobe.map((p) => (
                <div
                  key={p.id}
                  className="rounded-lg overflow-hidden bg-[#faf2ee] border border-[#eee7e3] aspect-square relative"
                  title={p.nombre}
                >
                  {p.fotoUrl ? (
                    <img
                      src={formatImageUrl(p.fotoUrl)}
                      alt={p.nombre}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#88726c]">
                      <Shirt className="w-5 h-5 opacity-40" />
                    </div>
                  )}
                </div>
              ))}
              {wardrobe.length === 0 && (
                <p className="col-span-full text-center text-xs text-[#88726c] py-6">
                  El cliente no tiene prendas en su armario.
                </p>
              )}
            </div>
          </div>

          {/* Conjuntos de la asesoría */}
          <div className="bg-white rounded-2xl border border-[#eee7e3] p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <h3 className="font-serif text-base font-bold text-[#1e1b19]">
                  Conjuntos propuestos
                </h3>
              </div>
              {!isBuilderOpen && (
                <button
                  onClick={() => setIsBuilderOpen(true)}
                  className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Nuevo conjunto
                </button>
              )}
            </div>

            <p className="text-[11px] text-[#88726c] italic">
              Estos conjuntos no son visibles para el cliente hasta que se cierre la asesoría.
            </p>

            {isBuilderOpen && (
              <div className="p-3 rounded-xl bg-[#faf2ee] border border-[#eee7e3] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1e1b19]">Nuevo conjunto</span>
                  <button onClick={resetBuilder} className="text-[#88726c] hover:text-[#1e1b19] cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="text"
                  value={nombreOutfit}
                  onChange={(e) => setNombreOutfit(e.target.value)}
                  placeholder="Nombre del conjunto"
                  className="w-full px-3 py-1.5 bg-white border border-[#eee7e3] rounded-lg text-xs"
                />
                <input
                  type="text"
                  value={ocasionOutfit}
                  onChange={(e) => setOcasionOutfit(e.target.value)}
                  placeholder="Ocasión (opcional)"
                  className="w-full px-3 py-1.5 bg-white border border-[#eee7e3] rounded-lg text-xs"
                />
                <textarea
                  value={notaOutfit}
                  onChange={(e) => setNotaOutfit(e.target.value)}
                  placeholder="Nota del estilista (opcional)"
                  className="w-full px-3 py-1.5 bg-white border border-[#eee7e3] rounded-lg text-xs resize-none"
                  rows={2}
                />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#88726c] font-bold mb-1">
                    Selecciona prendas ({selectedPrendaIds.length})
                  </p>
                  <div className="grid grid-cols-5 gap-1.5 max-h-40 overflow-y-auto pr-1">
                    {wardrobe.map((p) => {
                      const selected = selectedPrendaIds.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => togglePrenda(p.id)}
                          className={`aspect-square rounded-lg overflow-hidden border-2 relative cursor-pointer ${
                            selected ? 'border-primary' : 'border-transparent'
                          }`}
                          title={p.nombre}
                        >
                          {p.fotoUrl ? (
                            <img
                              src={formatImageUrl(p.fotoUrl)}
                              alt={p.nombre}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-[#eee7e3] text-[#88726c]">
                              <Shirt className="w-4 h-4 opacity-40" />
                            </div>
                          )}
                          {selected && (
                            <div className="absolute inset-0 bg-primary/30 flex items-center justify-center">
                              <CheckCircle2 className="w-4 h-4 text-white" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <button
                  onClick={handleCrearOutfit}
                  disabled={isSavingOutfit}
                  className="w-full py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-[#7a3a24] disabled:opacity-50 cursor-pointer"
                >
                  {isSavingOutfit ? 'Guardando...' : 'Guardar conjunto'}
                </button>
              </div>
            )}

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {outfits.length === 0 && !isBuilderOpen && (
                <p className="text-center text-xs text-[#88726c] py-6">
                  Aún no has creado ningún conjunto para esta asesoría.
                </p>
              )}
              {outfits.map((outfit) => (
                <div
                  key={outfit.id}
                  className="p-3 rounded-xl bg-[#faf2ee]/60 border border-[#eee7e3] flex items-start gap-3"
                >
                  <div className="flex -space-x-2 shrink-0">
                    {outfit.items.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        className="w-8 h-8 rounded-md overflow-hidden border-2 border-white bg-white"
                      >
                        {item.prenda?.fotoUrl ? (
                          <img
                            src={formatImageUrl(item.prenda.fotoUrl)}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Shirt className="w-4 h-4 m-auto text-[#88726c]/40" />
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#1e1b19] truncate">{outfit.nombre}</p>
                    {outfit.ocasion && (
                      <p className="text-[10px] text-[#88726c]">{outfit.ocasion}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleEliminarOutfit(outfit.id)}
                    className="text-[#88726c] hover:text-[#93000a] cursor-pointer shrink-0"
                    title="Eliminar borrador"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Columna derecha: chat */}
        <div className="bg-white rounded-2xl border border-[#eee7e3] shadow-xs flex flex-col h-[calc(100vh-320px)] min-h-[420px]">
          <div className="p-4 border-b border-[#eee7e3] flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" />
            <h3 className="font-serif text-base font-bold text-[#1e1b19]">
              Chat con {asesoria.user?.nombre || 'el cliente'}
            </h3>
          </div>
          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {mensajes.length === 0 ? (
              <div className="h-full flex items-center justify-center text-[#88726c] text-xs">
                Todavía no hay mensajes en esta asesoría.
              </div>
            ) : (
              mensajes.map((msg) => {
                const isAsesor = msg.autorRol === 'ASESOR';
                return (
                  <div key={msg.id} className={`flex flex-col ${isAsesor ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-end gap-2 max-w-[80%]">
                      {isAsesor && (
                        <div className="w-6 h-6 rounded-lg bg-primary text-white flex items-center justify-center order-2 shrink-0">
                          <ShieldCheck className="w-3.5 h-3.5" />
                        </div>
                      )}
                      {!isAsesor && (
                        <div className="w-6 h-6 rounded-lg bg-[#eee7e3] text-[#55433e] flex items-center justify-center shrink-0">
                          <User className="w-3.5 h-3.5" />
                        </div>
                      )}
                      <div
                        className={`px-3 py-2 rounded-xl text-xs ${
                          isAsesor
                            ? 'bg-primary text-white rounded-br-sm'
                            : 'bg-[#faf2ee] text-[#1e1b19] rounded-bl-sm'
                        }`}
                      >
                        {msg.contenido}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={handleSendMessage} className="p-3 border-t border-[#eee7e3] flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Escribe un mensaje..."
              className="flex-1 px-3 py-2 bg-[#faf2ee] border border-[#eee7e3] rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
            />
            <button
              type="submit"
              disabled={isSending || !inputText.trim()}
              className="p-2 rounded-xl bg-primary text-white disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
