// Lienzos (<canvas>) que el juego pinta al cargar y usa de textura: fachadas, letreros y placas.
// Aquí se decide cuánto ocupan en la gráfica: más pequeños en el móvil, el relieve en un solo
// canal y sin repetir los que salen idénticos (p. ej. el relieve de dos ladrillos que solo
// cambian de color).
import * as THREE from 'three';
import { CALIDAD } from '../config/calidad.js';

// Lado máximo (px) de los que se repiten por la fachada (ladrillo, piedra…) y lado desde el que un
// letrero se guarda a la mitad (menos, para que se siga leyendo). Sin valor, a tamaño completo
const { fachadaMax = Infinity, letreroMitadDesde = Infinity } = CALIDAD.lienzos ?? {};

// Los relieves ya creados, por contenido
const RELIEVES = new Map();

// Copia reducida si el lienzo es grande para la calidad elegida. El original se vacía para
// devolver su memoria
function ajustaLienzo(lienzo, fachada) {
  const lado = Math.max(lienzo.width, lienzo.height);
  let f = 1;
  if (fachada) f = Math.min(1, fachadaMax / lado);
  else if (lado >= letreroMitadDesde) f = 0.5;
  if (f === 1) return lienzo;
  const copia = document.createElement('canvas');
  copia.width = Math.max(1, Math.round(lienzo.width * f));
  copia.height = Math.max(1, Math.round(lienzo.height * f));
  const g = copia.getContext('2d', { willReadFrequently: fachada });
  g.imageSmoothingQuality = 'high';
  g.drawImage(lienzo, 0, 0, copia.width, copia.height);
  lienzo.width = lienzo.height = 0;
  return copia;
}

// Textura de color a partir de un lienzo ya pintado (que no vuelve a cambiar)
export function texturaDeLienzo(lienzo, { anisotropia = 1, repite = false } = {}) {
  const t = new THREE.CanvasTexture(ajustaLienzo(lienzo, repite));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropia;
  if (repite) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Relieve en gris: solo se guarda el canal rojo (la cuarta parte de memoria). Si ya hay uno
// idéntico con la misma escala se devuelve ese
export function texturaRelieve(lienzo, metros, anisotropia) {
  const c = ajustaLienzo(lienzo, true);
  const clave = `${metros}|${anisotropia}|${c.width}x${c.height}|${huella(c)}`;
  if (RELIEVES.has(clave)) return RELIEVES.get(clave);
  const t = new THREE.CanvasTexture(c);
  t.format = THREE.RedFormat;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / metros, 1 / metros);
  t.anisotropy = anisotropia;
  RELIEVES.set(clave, t);
  return t;
}

// Dos sumas independientes del contenido (FNV-1a con semillas distintas): 64 bits
function huella(lienzo) {
  const { data } = lienzo.getContext('2d').getImageData(0, 0, lienzo.width, lienzo.height);
  const d = new Uint32Array(data.buffer);
  let a = 2166136261;
  let b = 84696351;
  for (let i = 0; i < d.length; i++) {
    a = Math.imul(a ^ d[i], 16777619);
    b = Math.imul(b ^ d[i], 435454063);
  }
  return `${a >>> 0}-${b >>> 0}`;
}
