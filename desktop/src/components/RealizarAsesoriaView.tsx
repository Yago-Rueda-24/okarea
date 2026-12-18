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
import { useNotificaciones } from '../utils/notificaciones';
import ArmarioPanel from './asesoria/ArmarioPanel';
import VisorPrenda from './asesoria/VisorPrenda';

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
  const [outfitsCliente, setOutfitsCliente] = useState<OutfitDraft[]>([]);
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

  const [pestana, setPestana] = useState<'armario' | 'conjuntos' | 'existentes'>('armario');
  const [visor, setVisor] = useState<{ prendas: PrendaItem[]; index: number } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { registrarChat } = useNotificaciones();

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

  const fetchOutfitsCliente = async () => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/armario/asesoria/admin/solicitudes/${asesoriaId}/outfits-cliente`,
        { headers: authHeaders() },
      );
      if (res.ok) setOutfitsCliente(await res.json());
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
    fetchOutfitsCliente();
  }, [asesoriaId]);

  useEffect(() => {
    fetchMensajes();
    // Los mensajes nuevos llegan por SSE.
    return registrarChat(asesoriaId, fetchMensajes);
  }, [asesoriaId, registrarChat]);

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
      setPestana('conjuntos');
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
      <div className="py-12 text-center text-[#88726c]">
        <RefreshCw className="w-6 h-6 animate-spin text-primary mx-auto mb-3" />
        Cargando asesoría...
      </div>
    );
  }

  const nombreCliente = asesoria.user?.nombre || 'Cliente';
  const seleccionadas = selectedPrendaIds
    .map((id) => wardrobe.find((p) => p.id === id))
    .filter((p): p is PrendaItem => Boolean(p));

  const tab = (activa: boolean) =>
    `flex items-center gap-1.5 px-3 py-2.5 text-sm font-bold border-b-2 cursor-pointer ${
      activa ? 'border-primary text-[#1e1b19]' : 'border-transparent text-[#88726c] hover:text-[#1e1b19]'
    }`;

  const columna = 'h-[calc(100vh-240px)] min-h-[520px]';

  return (
    <div className="space-y-3">
      {/* Barra superior: navegación, cliente y cierre por doble confirmación */}
      <div className="bg-white rounded-2xl border border-[#eee7e3] px-4 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#55433e] hover:text-primary cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver
          </button>
          <p className="text-sm font-bold text-[#1e1b19]">
            {nombreCliente} · {asesoria.fecha} ({asesoria.horaInicio})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span
            className={`flex items-center gap-1.5 font-semibold ${
              asesoria.clienteListoParaCerrar ? 'text-[#394b36]' : 'text-[#88726c]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Cliente {asesoria.clienteListoParaCerrar ? 'listo para cerrar' : 'sin confirmar'}
          </span>
          <span
            className={`flex items-center gap-1.5 font-semibold ${
              asesoria.asesorListoParaCerrar ? 'text-[#394b36]' : 'text-[#88726c]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Tú {asesoria.asesorListoParaCerrar ? 'has confirmado' : 'sin confirmar'}
          </span>
          <button
            onClick={handleToggleListoParaCerrar}
            disabled={isTogglingCierre}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer disabled:opacity-50 ${
              asesoria.asesorListoParaCerrar
                ? 'bg-[#faf2ee] text-[#55433e] border border-[#eee7e3] hover:bg-[#eee7e3]'
                : 'bg-primary text-white hover:bg-[#7a3a24]'
            }`}
          >
            {asesoria.asesorListoParaCerrar ? 'Deshacer confirmación' : 'Marcar como listo para cerrar'}
          </button>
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

      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_380px] gap-3">
        {/* Panel principal: prendas y conjuntos */}
        <section
          className={`bg-white rounded-2xl border border-[#eee7e3] shadow-xs flex flex-col overflow-hidden ${columna}`}
        >
          <div className="px-3 border-b border-[#eee7e3] flex items-center justify-between gap-2">
            <div className="flex">
              <button type="button" onClick={() => setPestana('armario')} className={tab(pestana === 'armario')}>
                <Shirt className="w-4 h-4 text-primary" />
                Armario ({wardrobe.length})
              </button>
              <button type="button" onClick={() => setPestana('existentes')} className={tab(pestana === 'existentes')}>
                <Shirt className="w-4 h-4 text-primary" />
                Outfits del cliente ({outfitsCliente.length})
              </button>
              <button type="button" onClick={() => setPestana('conjuntos')} className={tab(pestana === 'conjuntos')}>
                <Sparkles className="w-4 h-4 text-primary" />
                Conjuntos de la sesión ({outfits.length})
              </button>
            </div>
            {!isBuilderOpen && (
              <button
                onClick={() => {
                  setIsBuilderOpen(true);
                  setPestana('armario');
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-[#7a3a24] cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Nuevo conjunto
              </button>
            )}
          </div>

          {/* Se oculta en vez de desmontarse para conservar los filtros */}
          <div className={pestana === 'armario' ? 'flex-1 min-h-0 flex flex-col' : 'hidden'}>
            <ArmarioPanel
              prendas={wardrobe}
              seleccionando={isBuilderOpen}
              selectedIds={selectedPrendaIds}
              onToggleSelect={togglePrenda}
              onVer={(prendas, index) => setVisor({ prendas, index })}
            />

            {isBuilderOpen && (
              <div className="border-t-2 border-primary/40 bg-[#faf2ee] p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1e1b19]">
                    Nuevo conjunto · pulsa las fotos para añadirlas ({selectedPrendaIds.length})
                  </span>
                  <button
                    onClick={resetBuilder}
                    className="text-[#88726c] hover:text-[#1e1b19] cursor-pointer"
                    aria-label="Descartar conjunto"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {seleccionadas.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {seleccionadas.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => togglePrenda(p.id)}
                        title={`Quitar ${p.nombre}`}
                        className="shrink-0 w-14 h-[4.5rem] rounded-lg overflow-hidden bg-white border border-[#eee7e3] cursor-pointer"
                      >
                        {p.fotoUrl ? (
                          <img src={formatImageUrl(p.fotoUrl)} alt={p.nombre} className="w-full h-full object-contain" />
                        ) : (
                          <Shirt className="w-5 h-5 m-auto text-[#88726c]/40" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={nombreOutfit}
                    onChange={(e) => setNombreOutfit(e.target.value)}
                    placeholder="Nombre del conjunto"
                    className="flex-1 min-w-[140px] px-3 py-1.5 bg-white border border-[#eee7e3] rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    value={ocasionOutfit}
                    onChange={(e) => setOcasionOutfit(e.target.value)}
                    placeholder="Ocasión (opcional)"
                    className="flex-1 min-w-[120px] px-3 py-1.5 bg-white border border-[#eee7e3] rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    value={notaOutfit}
                    onChange={(e) => setNotaOutfit(e.target.value)}
                    placeholder="Nota del estilista (opcional)"
                    className="flex-[2] min-w-[180px] px-3 py-1.5 bg-white border border-[#eee7e3] rounded-lg text-xs"
                  />
                  <button
                    onClick={handleCrearOutfit}
                    disabled={isSavingOutfit}
                    className="px-4 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-[#7a3a24] disabled:opacity-50 cursor-pointer"
                  >
                    {isSavingOutfit ? 'Guardando...' : 'Guardar conjunto'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {pestana === 'conjuntos' && (
            <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3">
              <p className="text-[11px] text-[#88726c] italic">
                Estos conjuntos no son visibles para el cliente hasta que se cierre la asesoría.
              </p>
              {outfits.length === 0 && (
                <p className="text-center text-xs text-[#88726c] py-10">
                  Aún no has creado ningún conjunto para esta asesoría.
                </p>
              )}
              <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-3">
                {outfits.map((outfit) => (
                  <div key={outfit.id} className="p-3 rounded-xl bg-[#faf2ee]/60 border border-[#eee7e3] space-y-2">
                    <div className="flex items-start gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-[#1e1b19] truncate">{outfit.nombre}</p>
                        {outfit.ocasion && <p className="text-xs text-[#88726c]">{outfit.ocasion}</p>}
                      </div>
                      <button
                        onClick={() => handleEliminarOutfit(outfit.id)}
                        className="text-[#88726c] hover:text-[#93000a] cursor-pointer shrink-0"
                        title="Eliminar borrador"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {outfit.items.map((item, index) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            setVisor({ prendas: outfit.items.map((i) => i.prenda), index })
                          }
                          title={item.prenda?.nombre}
                          className="aspect-[3/4] rounded-lg overflow-hidden bg-white border border-[#eee7e3] cursor-pointer"
                        >
                          {item.prenda?.fotoUrl ? (
                            <img
                              src={formatImageUrl(item.prenda.fotoUrl)}
                              alt={item.prenda.nombre}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <Shirt className="w-6 h-6 m-auto text-[#88726c]/40" />
                          )}
                        </button>
                      ))}
                    </div>
                    {outfit.notaEstilista && (
                      <p className="text-xs text-[#55433e] italic">"{outfit.notaEstilista}"</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {pestana === 'existentes' && (
            <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3">
              <p className="text-[11px] text-[#88726c] italic">
                Outfits que el cliente ya tenía creados antes de esta sesión.
              </p>
              {outfitsCliente.length === 0 && (
                <p className="text-center text-xs text-[#88726c] py-10">
                  El cliente no tiene outfits creados.
                </p>
              )}
              <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-3">
                {outfitsCliente.map((outfit) => (
                  <div key={outfit.id} className="p-3 rounded-xl bg-[#faf2ee]/60 border border-[#eee7e3] space-y-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1e1b19] truncate">{outfit.nombre}</p>
                      {outfit.ocasion && <p className="text-xs text-[#88726c]">{outfit.ocasion}</p>}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {outfit.items.map((item, index) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            setVisor({ prendas: outfit.items.map((i) => i.prenda), index })
                          }
                          title={item.prenda?.nombre}
                          className="aspect-[3/4] rounded-lg overflow-hidden bg-white border border-[#eee7e3] cursor-pointer"
                        >
                          {item.prenda?.fotoUrl ? (
                            <img
                              src={formatImageUrl(item.prenda.fotoUrl)}
                              alt={item.prenda.nombre}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <Shirt className="w-6 h-6 m-auto text-[#88726c]/40" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Barra lateral derecha: chat */}
        <aside
          className={`bg-white rounded-2xl border border-[#eee7e3] shadow-xs flex flex-col overflow-hidden ${columna}`}
        >
          <div className="p-3 border-b border-[#eee7e3] flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" />
            <h3 className="font-serif text-base font-bold text-[#1e1b19] truncate">
              Chat con {asesoria.user?.nombre || 'el cliente'}
            </h3>
          </div>
          <div className="flex-1 min-h-0 p-3 overflow-y-auto space-y-3">
            {mensajes.length === 0 ? (
              <div className="h-full flex items-center justify-center text-[#88726c] text-xs">
                Todavía no hay mensajes en esta asesoría.
              </div>
            ) : (
              mensajes.map((msg) => {
                const isAsesor = msg.autorRol === 'ASESOR';
                return (
                  <div key={msg.id} className={`flex flex-col ${isAsesor ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-end gap-2 max-w-[90%]">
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
                        className={`min-w-0 break-words px-3 py-2 rounded-xl text-xs ${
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
              className="flex-1 min-w-0 px-3 py-2 bg-[#faf2ee] border border-[#eee7e3] rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
            />
            <button
              type="submit"
              disabled={isSending || !inputText.trim()}
              className="p-2 rounded-xl bg-primary text-white disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </aside>
      </div>

      {visor && (
        <VisorPrenda
          prendas={visor.prendas}
          index={visor.index}
          onChangeIndex={(index) => setVisor({ ...visor, index })}
          onClose={() => setVisor(null)}
          selectedIds={selectedPrendaIds}
          onToggleSelect={isBuilderOpen ? togglePrenda : undefined}
        />
      )}
    </div>
  );
}
