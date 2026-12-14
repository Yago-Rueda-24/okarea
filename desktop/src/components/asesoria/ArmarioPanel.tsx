import { useState } from 'react';
import { Search, Shirt, Maximize2, CheckCircle2 } from 'lucide-react';
import { formatImageUrl } from '../../utils/image';
import type { PrendaItem } from '../AsesoriaAdminView';

type CampoFiltro = 'color' | 'temporada' | 'estilo';

const CAMPOS: { campo: CampoFiltro; label: string }[] = [
  { campo: 'color', label: 'Color' },
  { campo: 'temporada', label: 'Temporada' },
  { campo: 'estilo', label: 'Estilo' },
];

const SIN_FILTROS = { texto: '', tipoPrenda: '', color: '', temporada: '', estilo: '' };

function valoresUnicos(prendas: PrendaItem[], campo: CampoFiltro | 'tipoPrenda') {
  return Array.from(new Set(prendas.map((p) => p[campo]).filter(Boolean) as string[])).sort();
}

/**
 * Cuadrícula de prendas del cliente con filtros. Con `seleccionando` activo,
 * pulsar una foto la añade al conjunto; si no, la abre en grande.
 */
export default function ArmarioPanel({
  prendas,
  seleccionando,
  selectedIds,
  onToggleSelect,
  onVer,
}: {
  prendas: PrendaItem[];
  seleccionando: boolean;
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onVer: (lista: PrendaItem[], index: number) => void;
}) {
  const [filtros, setFiltros] = useState(SIN_FILTROS);
  const hayFiltros = Object.values(filtros).some(Boolean);

  const texto = filtros.texto.trim().toLowerCase();
  const filtradas = prendas.filter(
    (p) =>
      (!texto || p.nombre.toLowerCase().includes(texto)) &&
      (!filtros.tipoPrenda || p.tipoPrenda === filtros.tipoPrenda) &&
      CAMPOS.every(({ campo }) => !filtros[campo] || p[campo] === filtros[campo]),
  );

  const chip = (activo: boolean) =>
    `px-3 py-1 rounded-full text-xs font-semibold capitalize whitespace-nowrap cursor-pointer border ${
      activo
        ? 'bg-primary text-white border-primary'
        : 'bg-white text-[#55433e] border-[#eee7e3] hover:bg-[#faf2ee]'
    }`;

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="px-3 py-2.5 border-b border-[#eee7e3] space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFiltros({ ...filtros, tipoPrenda: '' })}
            className={chip(!filtros.tipoPrenda)}
          >
            Todas ({prendas.length})
          </button>
          {valoresUnicos(prendas, 'tipoPrenda').map((tipo) => (
            <button
              key={tipo}
              type="button"
              onClick={() => setFiltros({ ...filtros, tipoPrenda: tipo })}
              className={chip(filtros.tipoPrenda === tipo)}
            >
              {tipo} ({prendas.filter((p) => p.tipoPrenda === tipo).length})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[160px]">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#88726c]" />
            <input
              type="text"
              value={filtros.texto}
              onChange={(e) => setFiltros({ ...filtros, texto: e.target.value })}
              placeholder="Buscar prenda..."
              className="w-full pl-8 pr-3 py-1.5 bg-[#faf2ee] border border-[#eee7e3] rounded-lg text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
            />
          </div>
          {CAMPOS.map(({ campo, label }) => {
            const valores = valoresUnicos(prendas, campo);
            if (valores.length === 0) return null;
            return (
              <select
                key={campo}
                aria-label={label}
                value={filtros[campo]}
                onChange={(e) => setFiltros({ ...filtros, [campo]: e.target.value })}
                className="py-1.5 px-2 bg-white border border-[#eee7e3] rounded-lg text-xs text-[#55433e] max-w-[170px] cursor-pointer"
              >
                <option value="">{label}: todos</option>
                {valores.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            );
          })}
          {hayFiltros && (
            <button
              type="button"
              onClick={() => setFiltros(SIN_FILTROS)}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              Limpiar ({filtradas.length})
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-3">
        {filtradas.length === 0 ? (
          <p className="text-center text-xs text-[#88726c] py-10">
            {prendas.length === 0
              ? 'El cliente no tiene prendas en su armario.'
              : 'Ninguna prenda coincide con los filtros.'}
          </p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] xl:grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-3">
            {filtradas.map((p, index) => {
              const selected = seleccionando && selectedIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  className={`group relative rounded-xl overflow-hidden border-2 bg-[#faf2ee] ${
                    selected ? 'border-primary' : 'border-[#eee7e3]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => (seleccionando ? onToggleSelect(p.id) : onVer(filtradas, index))}
                    className="block w-full cursor-pointer"
                    aria-pressed={seleccionando ? selected : undefined}
                  >
                    <div className="aspect-[3/4] w-full">
                      {p.fotoUrl ? (
                        <img
                          src={formatImageUrl(p.fotoUrl)}
                          alt={p.nombre}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#88726c]">
                          <Shirt className="w-10 h-10 opacity-40" />
                        </div>
                      )}
                    </div>
                    <div className="bg-white px-2.5 py-1.5 text-left border-t border-[#eee7e3]">
                      <p className="text-xs font-bold text-[#1e1b19] truncate">{p.nombre}</p>
                      <p className="text-[10px] text-[#88726c] capitalize truncate">
                        {[p.tipoPrenda, p.color, p.temporada].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </button>
                  {selected && (
                    <CheckCircle2 className="absolute top-2 left-2 w-6 h-6 text-white fill-primary pointer-events-none" />
                  )}
                  <button
                    type="button"
                    onClick={() => onVer(filtradas, index)}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 text-[#55433e] shadow-xs opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                    aria-label={`Ampliar ${p.nombre}`}
                    title="Ver en grande"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
