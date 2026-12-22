// Texturas comprimidas para la gráfica (KTX2, tools/texturas_ktx2.mjs). Solo en las calidades con
// CALIDAD.ktx2. Hay que llamar a preparaKtx2(renderer) antes de cargar nada: según la gráfica se
// convierten al formato que entienda (ETC2 o ASTC en móvil, BC7 en ordenador). El conversor lo sirve el
// propio juego (Vite lo copia de three).
import * as THREE from 'three';
import { CALIDAD } from '../config/calidad.js';

let cargador = null;

export async function preparaKtx2(renderer) {
  if (!CALIDAD.ktx2 || cargador) return;
  try {
    const { KTX2Loader } = await import('three/examples/jsm/loaders/KTX2Loader.js');
    const nuevo = new KTX2Loader().setWorkerLimit(2).detectSupport(renderer);
    // Se espera al conversor: si no llega, GLTFLoader daría los modelos por buenos, pero sin texturas
    await nuevo.init();
    cargador = nuevo;
  } catch (error) {
    console.warn('[ktx2] no disponible: se usan las texturas normales', error?.message ?? error);
  }
}

// Al terminar la carga: cierra los procesos del conversor
export function terminaKtx2() {
  cargador?.dispose();
  cargador = null;
}

// GLTFLoader que entiende KTX2
export function conKtx2(gltfLoader) {
  return cargador ? gltfLoader.setKTX2Loader(cargador) : gltfLoader;
}

// Primera textura suelta que se pueda leer, .ktx2 o imagen normal
export async function cargaTextura(...rutas) {
  let fallo = null;
  for (const ruta of rutas) {
    const comprimida = ruta.endsWith('.ktx2');
    if (comprimida && !cargador) continue;
    try {
      return await (comprimida ? cargador : new THREE.TextureLoader()).loadAsync(ruta);
    } catch (error) { fallo = error; }
  }
  throw fallo ?? new Error(`No se pudo leer ${rutas.at(-1)}`);
}

// GLB con su versión para móvil: si no está o no se puede leer, la normal
export async function cargaModelo(gltfLoader, normal, bajo = null) {
  if (bajo && cargador) {
    try { return await gltfLoader.loadAsync(bajo); } catch { /* la normal */ }
  }
  return gltfLoader.loadAsync(normal);
}
