import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';

/** Aviso de que hay una versión nueva descargada y lista para instalar. */
export default function UpdateBanner() {
  const [version, setVersion] = useState<string | null>(null);

  useEffect(() => {
    // Fuera de Electron (navegador, tests) no existe window.updater
    if (!window.updater) return;
    // Por si la descarga terminó antes de montar el componente
    window.updater.getPending().then((pendiente) => pendiente && setVersion(pendiente));
    return window.updater.onDownloaded(setVersion);
  }, []);

  if (!version) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 right-4 z-[100] flex w-80 flex-col gap-3 rounded-xl bg-inverse-surface p-4 text-white shadow-lg"
    >
      <div className="flex items-start gap-3">
        <Download className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="text-sm">
          <p className="font-semibold">Versión {version} lista</p>
          <p className="opacity-80">Si no reinicias ahora, se instalará al cerrar la app.</p>
        </div>
      </div>
      <div className="flex justify-end gap-2 text-sm">
        <button
          type="button"
          onClick={() => setVersion(null)}
          className="cursor-pointer rounded-lg px-3 py-1.5 hover:bg-white/10"
        >
          Más tarde
        </button>
        <button
          type="button"
          onClick={() => window.updater?.install()}
          className="cursor-pointer rounded-lg bg-primary px-3 py-1.5 font-medium text-on-primary hover:bg-primary-container"
        >
          Reiniciar y actualizar
        </button>
      </div>
    </div>
  );
}
