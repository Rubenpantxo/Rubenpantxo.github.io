// Versiones con menos triángulos (calidad «bajo»), hechas al cargar con meshoptimizer: comparten los
// vértices con la original y solo cambia el índice, que lleva dos trozos: lo que se ve y, detrás, una
// versión mucho más simple para la pasada de sombra. Sin CALIDAD.ligero nada de esto actúa.
import * as THREE from 'three';
import { CALIDAD } from '../config/calidad.js';

let simplificador = null;

// Antes de cargar modelos (solo se descarga si hace falta)
export async function preparaLigero(siempre = false) {
  if ((!CALIDAD.ligero && !siempre) || simplificador) return;
  const { MeshoptSimplifier } = await import('meshoptimizer/simplifier');
  await MeshoptSimplifier.ready;
  MeshoptSimplifier.useExperimentalFeatures = true;      // «Permissive»: puede juntar vértices de costura
  simplificador = MeshoptSimplifier;
}

function enFlotante(atributo) {
  const { count, itemSize } = atributo;
  const datos = new Float32Array(count * itemSize);
  for (let i = 0; i < count; i++) for (let k = 0; k < itemSize; k++) datos[i * itemSize + k] = atributo.getComponent(i, k);
  return datos;
}

const PESO = { normal: 0.5 };
// Índice con «triangulos» como objetivo, sin pasar de «error» (parte del tamaño de la pieza). Los
// atributos indicados cuentan en el error, para no estropear texturas ni brillos
function simplifica(geometria, indice, posiciones, triangulos, error, atributos) {
  if (triangulos * 3 >= indice.length) return indice;
  const usados = atributos.filter((a) => geometria.attributes[a]).map((a) => [a, geometria.attributes[a]]);
  const n = geometria.attributes.position.count;
  const paso = Math.max(1, usados.reduce((s, [, a]) => s + a.itemSize, 0));
  const valores = new Float32Array(n * paso);
  const pesos = [];
  let o = 0;
  for (const [nombre, a] of usados) {
    for (let k = 0; k < a.itemSize; k++) {
      pesos.push(PESO[nombre] ?? 1);
      for (let i = 0; i < n; i++) valores[i * paso + o] = a.getComponent(i, k);
      o++;
    }
  }
  return simplificador.simplifyWithAttributes(indice, posiciones, 3, valores, paso, pesos.length ? pesos : [0], null,
    Math.max(1, Math.floor(triangulos)) * 3, error, ['Permissive'])[0];
}

// Geometría con el índice «vista» y, detrás, el de «sombra», sobre los mismos vértices
function conIndices(geometria, vista, sombra, posicion = null) {
  const g = new THREE.BufferGeometry();
  for (const [nombre, a] of Object.entries(geometria.attributes)) g.setAttribute(nombre, a);
  if (posicion) g.setAttribute('position', posicion);
  const Tipo = geometria.attributes.position.count > 65535 ? Uint32Array : Uint16Array;
  const indice = new Tipo(vista.length + sombra.length);
  indice.set(vista);
  indice.set(sombra, vista.length);
  g.setIndex(new THREE.BufferAttribute(indice, 1));
  g.setDrawRange(0, vista.length);
  g.userData.sombraLigera = { inicio: vista.length, cuenta: sombra.length };
  if (posicion) g.computeBoundingSphere(); else g.boundingSphere = geometria.boundingSphere?.clone() ?? null;
  return g;
}

// { triangulos, error, atributos }: lo que se ve (sin «triangulos», igual que la original);
// { sombra }: triángulos de la versión de sombra
export function ligera(geometria, { triangulos = Infinity, error = 0.05, atributos = ['normal', 'uv'], sombra }) {
  if (!simplificador || geometria.groups.length > 1) return geometria;
  const posiciones = enFlotante(geometria.attributes.position);
  const indice = geometria.index ? Uint32Array.from(geometria.index.array)
    : Uint32Array.from({ length: posiciones.length / 3 }, (_, i) => i);
  const vista = simplifica(geometria, indice, posiciones, triangulos, error, atributos);
  return conIndices(geometria, vista, simplifica(geometria, indice, posiciones, sombra, 0.3, []));
}

// La misma geometría con menos triángulos y sin versión de sombra (coches a media distancia en escritorio)
export function reducida(geometria, { triangulos, error, atributos }) {
  if (!simplificador || geometria.groups.length > 1) return geometria;
  const indice = geometria.index ? Uint32Array.from(geometria.index.array)
    : Uint32Array.from({ length: geometria.attributes.position.count }, (_, i) => i);
  const g = geometria.clone();
  g.setIndex(new THREE.BufferAttribute(simplifica(geometria, indice, enFlotante(geometria.attributes.position), triangulos, error, atributos), 1));
  return g;
}

// Copa hecha de tarjetas sueltas: se queda una «parte» de ellas, agrandadas para tapar lo mismo
// («agranda» = 1: la misma superficie); en la sombra, una de cada dos
export function copaLigera(geometria, { parte, agranda }) {
  if (!simplificador) return geometria;
  const indice = geometria.index.array;
  const padre = Uint32Array.from({ length: geometria.attributes.position.count }, (_, i) => i);
  const raiz = (i) => { while (padre[i] !== i) { padre[i] = padre[padre[i]]; i = padre[i]; } return i; };
  for (let t = 0; t < indice.length; t += 3) {
    padre[raiz(indice[t + 1])] = raiz(indice[t]);
    padre[raiz(indice[t + 2])] = raiz(indice[t]);
  }
  const tarjetas = new Map();
  for (let t = 0; t < indice.length; t += 3) {
    const r = raiz(indice[t]);
    if (!tarjetas.has(r)) tarjetas.set(r, []);
    tarjetas.get(r).push(indice[t], indice[t + 1], indice[t + 2]);
  }
  const elegidas = [...tarjetas.values()].filter((_, i) => Math.floor(i * parte) !== Math.floor((i - 1) * parte));
  const escala = Math.sqrt(1 / parte) * agranda;
  const posicion = geometria.attributes.position.clone();
  const v = new THREE.Vector3();
  const centro = new THREE.Vector3();
  for (const tarjeta of elegidas) {
    const vertices = [...new Set(tarjeta)];
    centro.set(0, 0, 0);
    for (const i of vertices) centro.add(v.fromBufferAttribute(posicion, i));
    centro.divideScalar(vertices.length);
    for (const i of vertices) {
      v.fromBufferAttribute(posicion, i).sub(centro).multiplyScalar(escala).add(centro);
      posicion.setXYZ(i, v.x, v.y, v.z);
    }
  }
  return conIndices(geometria, elegidas.flat(), elegidas.filter((_, i) => i % 2 === 0).flat(), posicion);
}

// La malla usa en la pasada de sombra el trozo de sombra de su geometría (si lo tiene)
export function sombraLigera(malla) {
  const { sombraLigera: s } = malla.geometry.userData;
  if (!s) return malla;
  malla.onBeforeShadow = () => { malla.geometry.setDrawRange(s.inicio, s.cuenta); };
  malla.onAfterShadow = () => { malla.geometry.setDrawRange(0, s.inicio); };
  return malla;
}

// Triángulos que se ven de una geometría (sin contar los de la sombra)
export const triangulosDe = (g) => (g.userData.sombraLigera?.inicio ?? (g.index ?? g.attributes.position).count) / 3;
