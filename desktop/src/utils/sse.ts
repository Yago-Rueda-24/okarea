/**
 * Cliente SSE sobre `fetch`. Se usa en lugar de `EventSource` porque este no
 * permite enviar cabeceras y la API key no debe viajar en la URL.
 */
const ESPERA_MIN_MS = 1000;
const ESPERA_MAX_MS = 30000;
// El servidor envía un latido cada 25 s: sin nada en 60 s, la conexión está rota.
const SIN_SENAL_MS = 60000;

function parsearBloque(bloque: string): { tipo: string; datos: unknown } | null {
  let tipo = 'message';
  const datos: string[] = [];
  for (const linea of bloque.split('\n')) {
    if (linea.startsWith('event:')) tipo = linea.slice(6).trim();
    else if (linea.startsWith('data:')) datos.push(linea.slice(5).trim());
  }
  if (datos.length === 0) return null;
  try {
    return { tipo, datos: JSON.parse(datos.join('\n')) };
  } catch {
    return null;
  }
}

/** Abre un stream y lo reconecta solo. Devuelve la función que lo cierra. */
export function abrirSse({
  url,
  headers,
  onEvento,
}: {
  url: string;
  headers: Record<string, string>;
  onEvento: (tipo: string, datos: unknown) => void;
}): () => void {
  let cerrado = false;
  let espera = ESPERA_MIN_MS;
  let controller: AbortController | null = null;
  let reintento: ReturnType<typeof setTimeout> | undefined;

  const conectar = async () => {
    const actual = new AbortController();
    controller = actual;
    let vigia: ReturnType<typeof setTimeout> | undefined;
    const rearmarVigia = () => {
      clearTimeout(vigia);
      vigia = setTimeout(() => actual.abort(), SIN_SENAL_MS);
    };

    try {
      rearmarVigia();
      const res = await fetch(url, {
        headers: { Accept: 'text/event-stream', ...headers },
        cache: 'no-store',
        signal: actual.signal,
      });
      // Credenciales no válidas: reintentar no serviría de nada.
      if (res.status === 401 || res.status === 403) cerrado = true;
      if (!res.ok || !res.body) throw new Error(`SSE ${res.status}`);

      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let pendiente = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        rearmarVigia();
        espera = ESPERA_MIN_MS;
        const bloques = (pendiente + value).replace(/\r/g, '').split('\n\n');
        pendiente = bloques.pop() ?? '';
        for (const bloque of bloques) {
          const evento = parsearBloque(bloque);
          if (evento && !cerrado) onEvento(evento.tipo, evento.datos);
        }
      }
    } catch {
      // Corte de red o servidor caído: se reintenta abajo.
    } finally {
      clearTimeout(vigia);
    }

    if (!cerrado) {
      reintento = setTimeout(conectar, espera);
      espera = Math.min(espera * 2, ESPERA_MAX_MS);
    }
  };

  conectar();

  return () => {
    cerrado = true;
    clearTimeout(reintento);
    controller?.abort();
  };
}
