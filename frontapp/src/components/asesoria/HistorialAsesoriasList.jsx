const ESTADO_LABELS = {
  CERRADA: 'Cerrada',
  CANCELADA: 'Cancelada',
};

export default function HistorialAsesoriasList({ asesorias, onVerConversacion }) {
  return (
    <div className="space-y-space-sm max-h-96 overflow-y-auto pr-1">
      {asesorias.map((asesoria) => {
        const isCancelada = asesoria.estado === 'CANCELADA';

        return (
          <div
            key={asesoria.id}
            className="p-space-sm rounded-xl border text-body-sm bg-surface-container-low border-surface-container-high opacity-80"
          >
            <div className="flex items-center justify-between font-semibold mb-1">
              <span className="text-on-surface">
                {asesoria.fecha} ({asesoria.horaInicio} - {asesoria.horaFin})
              </span>
              <span
                className={`font-label-sm text-label-sm px-2 py-0.5 rounded-full ${
                  isCancelada
                    ? 'bg-surface-container-highest text-outline'
                    : 'bg-tertiary-container text-on-tertiary-container'
                }`}
              >
                {ESTADO_LABELS[asesoria.estado] || asesoria.estado}
              </span>
            </div>
            <p className="text-on-surface-variant text-body-xs line-clamp-2 mb-2 italic">
              &quot;{asesoria.motivo}&quot;
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onVerConversacion(asesoria)}
                className="text-primary font-label-sm text-label-sm hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">chat</span>
                Ver conversación
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
