import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, Shirt, X, Plus, Check } from 'lucide-react';
import { formatImageUrl } from '../../utils/image';
import type { PrendaItem } from '../AsesoriaAdminView';

/** Visor a pantalla completa de una prenda, navegable con las flechas. */
export default function VisorPrenda({
  prendas,
  index,
  onChangeIndex,
  onClose,
  selectedIds,
  onToggleSelect,
}: {
  prendas: PrendaItem[];
  index: number;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
}) {
  const prenda = prendas[index];
  const total = prendas.length;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onChangeIndex((index - 1 + total) % total);
      if (e.key === 'ArrowRight') onChangeIndex((index + 1) % total);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [index, total, onChangeIndex, onClose]);

  if (!prenda) return null;

  const selected = selectedIds?.includes(prenda.id);
  const detalles = [prenda.tipoPrenda, prenda.color, prenda.temporada, prenda.estilo].filter(
    Boolean,
  );

  return (
    <div
      role="dialog"
      aria-label={prenda.nombre}
      className="fixed inset-0 z-50 bg-black/85 flex flex-col p-4 gap-3"
      onClick={onClose}
    >
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          aria-label="Cerrar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 min-h-0 flex items-center gap-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onChangeIndex((index - 1 + total) % total);
          }}
          className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          aria-label="Prenda anterior"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex-1 h-full min-w-0 flex items-center justify-center">
          {prenda.fotoUrl ? (
            <img
              src={formatImageUrl(prenda.fotoUrl)}
              alt={prenda.nombre}
              onClick={(e) => e.stopPropagation()}
              className="max-w-full max-h-full object-contain rounded-xl"
            />
          ) : (
            <Shirt className="w-24 h-24 text-white/30" />
          )}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onChangeIndex((index + 1) % total);
          }}
          className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          aria-label="Prenda siguiente"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      <div
        className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-sm font-bold">{prenda.nombre}</p>
        {detalles.length > 0 && (
          <p className="text-xs text-white/70 capitalize">{detalles.join(' · ')}</p>
        )}
        <p className="text-xs text-white/50">
          {index + 1} / {total}
        </p>
        {onToggleSelect && (
          <button
            type="button"
            onClick={() => onToggleSelect(prenda.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              selected ? 'bg-white text-[#1e1b19]' : 'bg-primary text-white'
            }`}
          >
            {selected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {selected ? 'En el conjunto' : 'Añadir al conjunto'}
          </button>
        )}
      </div>
    </div>
  );
}
