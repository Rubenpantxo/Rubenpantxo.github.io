// Texturas de archivo que ocupan menos en la gráfica del ordenador (CALIDAD.compacta): se comprimen a BC7
// al cargar, en procesos aparte y sin descargar nada más. Si algo falla, se queda la textura normal.
// En móvil las texturas ya vienen comprimidas (ktx2.js).
import * as THREE from 'three';
import { CALIDAD } from '../config/calidad.js';

const PROCESOS = Math.max(1, Math.min(8, (navigator.hardwareConcurrency ?? 4) - 2));
const LADO_MIN = 256;                    // las pequeñas no compensan

let procesos = null;
let turno = 0;
let siguiente = 0;
const esperan = new Map();

function encarga(mensaje, transfiere) {
  procesos ??= Array.from({ length: PROCESOS }, () => {
    const p = new Worker(new URL('./compactaAparte.js', import.meta.url), { type: 'module' });
    p.onmessage = ({ data }) => { const e = esperan.get(data.id); esperan.delete(data.id); if (data.error) e.mal(new Error(data.error)); else e.bien(data); };
    p.onerror = (ev) => {
      ev.preventDefault();
      for (const [id, e] of esperan) if (e.p === p) { esperan.delete(id); e.mal(new Error(ev.message || 'proceso no disponible')); }
      p.roto = true;
    };
    return p;
  });
  const p = procesos[turno++ % procesos.length];
  if (p.roto) return Promise.reject(new Error('proceso no disponible'));
  return new Promise((bien, mal) => {
    const id = siguiente++;
    esperan.set(id, { bien, mal, p });
    p.postMessage({ id, ...mensaje }, transfiere);
  });
}

const copia = (imagen) => createImageBitmap(imagen, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
const sueltaDatos = (t) => { t.onUpdate = () => { for (const m of t.mipmaps) m.data = null; }; };

// La misma textura comprimida, o la propia si no se puede
async function compacta(renderer, textura) {
  const { image: imagen } = textura;
  if (!CALIDAD.compacta || textura.isCompressedTexture || !imagen?.width || imagen.width % 4 || imagen.height % 4
    || Math.max(imagen.width, imagen.height) < LADO_MIN || !renderer.extensions.has('EXT_texture_compression_bptc')) return textura;
  try {
    const bitmap = await copia(imagen);
    const { mipmaps } = await encarga({ imagen: bitmap, voltea: textura.flipY, lineal: textura.colorSpace !== THREE.SRGBColorSpace }, [bitmap]);
    const t = new THREE.CompressedTexture(mipmaps, imagen.width, imagen.height, THREE.RGBA_BPTC_Format);
    for (const k of ['name', 'colorSpace', 'mapping', 'channel', 'wrapS', 'wrapT', 'magFilter', 'minFilter', 'anisotropy', 'rotation', 'matrixAutoUpdate']) t[k] = textura[k];
    for (const k of ['offset', 'repeat', 'center', 'matrix']) t[k].copy(textura[k]);
    t.needsUpdate = true;
    sueltaDatos(t);
    return t;
  } catch (error) {
    console.warn('[compacta] textura sin comprimir', error?.message ?? error);
    return textura;
  }
}

// Se comprimen mientras sigue la carga: aquí se encargan y terminaCompacta() las cambia, antes de dibujar
const MAPAS = ['map', 'emissiveMap'];
const encargos = new Map();              // textura original → promesa de la comprimida
const suyos = new Set();                 // materiales que las usan

export function compactaLuego(renderer, textura) {
  if (CALIDAD.compacta && textura && !encargos.has(textura)) encargos.set(textura, compacta(renderer, textura));
}

// Las texturas de color de un modelo (o de una lista de materiales)
export function compactaMateriales(renderer, materiales) {
  if (!CALIDAD.compacta) return;
  for (const m of new Set(materiales)) {
    suyos.add(m);
    for (const k of MAPAS) compactaLuego(renderer, m[k]);
  }
}

export function materialesDe(raiz) {
  const lista = [];
  raiz.traverse((o) => { if (o.material) lista.push(...[].concat(o.material)); });
  return lista;
}

// Al final de la carga: pone las comprimidas en los materiales de la escena y suelta las originales
export async function terminaCompacta(escena) {
  const hechas = new Map(await Promise.all([...encargos].map(async ([t, promesa]) => [t, await promesa])));
  for (const m of new Set([...suyos, ...materialesDe(escena)])) {
    for (const k of MAPAS) {
      const nueva = hechas.get(m[k]);
      if (!nueva) continue;
      nueva.anisotropy = m[k].anisotropy;      // se suele ajustar después de encargarla
      m[k] = nueva;
    }
  }
  for (const [t, nueva] of hechas) {
    if (nueva === t) continue;
    t.dispose();
    t.image.close?.();
  }
  encargos.clear();
  suyos.clear();
  for (const p of procesos ?? []) p.terminate();
  procesos = null;
}

// Textura de dos canales con el rojo de «una» y el azul de «otra», del mismo tamaño
export async function empareja(una, otra) {
  const imagenes = await Promise.all([copia(una.image), copia(otra.image)]);
  const { width, height } = una.image;
  if (otra.image.width !== width || otra.image.height !== height) throw new Error('tamaños distintos');
  const { pareja } = await encarga({ imagen: imagenes[0], otra: imagenes[1], voltea: una.flipY }, imagenes);
  const t = new THREE.DataTexture(pareja, width, height, THREE.RGFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  t.onUpdate = () => { t.image.data = null; };
  return t;
}
