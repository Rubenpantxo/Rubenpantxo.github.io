// Descarga de binarios grandes (alturas del terreno, tejados, horizonte) en su versión comprimida.
// Al compilar (vite.config.js, comprimeBinarios) se escribe junto a cada uno un «.shz»: los bytes
// reordenados por posición dentro de cada valor (primero todos los bytes bajos, luego los altos…)
// y comprimidos con gzip. Así se descargan bastante menos MB (el terreno, de 4,0 a 2,3) sin perder
// nada: se descomprime en el navegador y se deshace el reordenado. Si el «.shz» no está (npm run
// dev, compilaciones antiguas) o el navegador no sabe descomprimir, se lee el archivo original.

// Reordena (o deshace el reordenado de) bytes agrupados por valores de «tamano» bytes
export function reordenaBytes(bytes, tamano, deshacer = false) {
  const n = Math.floor(bytes.length / tamano);
  const salida = new Uint8Array(bytes.length);
  for (let b = 0; b < tamano; b++) {
    const bloque = b * n;
    if (deshacer) for (let i = 0; i < n; i++) salida[i * tamano + b] = bytes[bloque + i];
    else for (let i = 0; i < n; i++) salida[bloque + i] = bytes[i * tamano + b];
  }
  salida.set(bytes.subarray(n * tamano), n * tamano);   // cola que no llega a un valor entero
  return salida;
}

async function leeComprimido(ruta, tamano) {
  if (typeof DecompressionStream === 'undefined') return null;
  const respuesta = await fetch(`${ruta}.shz`).catch(() => null);
  if (!respuesta?.ok || !respuesta.body) return null;
  try {
    const flujo = respuesta.body.pipeThrough(new DecompressionStream('gzip'));
    const bytes = new Uint8Array(await new Response(flujo).arrayBuffer());
    return reordenaBytes(bytes, tamano, true).buffer;
  } catch (error) {
    console.warn(`[descarga] ${ruta}.shz no se pudo descomprimir; se lee el original`, error);
    return null;
  }
}

// ArrayBuffer del archivo «ruta»; «tamano» es el de cada valor (2 para Uint16/Int16, 4 para Float32)
export async function leeBinario(ruta, tamano) {
  const comprimido = await leeComprimido(ruta, tamano);
  if (comprimido) return comprimido;
  const respuesta = await fetch(ruta);
  if (!respuesta.ok) throw new Error(`No se pudo leer ${ruta}`);
  return respuesta.arrayBuffer();
}
