// Losa de las aceras (tools/aceras_malla.py → assets/osm/aceras_malla.bin): la superficie levantada del
// bordillo a las fachadas, rebajada en los pasos de cebra. Cemento con juntas a lo largo de la calle.
// Se junta con lo demás que no se mueve (fijos.js): no cuesta llamadas de dibujo.
// Con colisión, para que las ruedas suban a ella y no se hundan.
import * as THREE from 'three';
import { leeBinario } from '../datos/binarioComprimido.js';
import { sinAceraEnPuente } from '../datos/cauce.js';
import { ACERA } from '../config/escena.js';
import { texturaDeLienzo } from './lienzos.js';

export async function cargaAceras(ruta) {
  try {
    const meta = await fetch(`${ruta}aceras_malla.json`).then((r) => (r.ok ? r.json() : null));
    if (!meta) return null;
    return { meta, datos: await leeBinario(`${ruta}${meta.archivo}`, 2) };
  } catch (error) {
    console.warn('[aceras] sin losa', error?.message ?? error);
    return null;
  }
}

// Cemento fratasado: una losa de juntaM a lo largo por todo el ancho, con grano, manchas y la junta
function pintaCemento() {
  const lado = 256;
  const c = document.createElement('canvas');
  c.width = c.height = lado;
  const g = c.getContext('2d');
  const imagen = g.createImageData(lado, lado);
  let semilla = 7;
  const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  // Manchas suaves que casan por los bordes
  const ondas = Array.from({ length: 14 }, () => [1 + Math.floor(azar() * 5), Math.floor(azar() * 9) - 4, azar() * 6.28, 0.6 + azar()]);
  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) {
      const u = x / lado; const v = y / lado;
      let m = 0;
      for (const [a, b, f, p] of ondas) m += p * Math.sin(6.2832 * (a * u + b * v) + f);
      const grano = (azar() - 0.5) * 20 + (azar() > 0.985 ? -22 : 0);
      const pelo = Math.sin(v * 6.2832 * 41 + Math.sin(u * 6.2832 * 3) * 2) * 1.6;
      const k = 1 + (m * 0.9 + grano + pelo) / 235;
      const junta = Math.min(x, lado - x) / lado * ACERA.juntaM * ACERA.losasPorTextura;
      const mitad = Math.abs(u - 0.5) * ACERA.juntaM * ACERA.losasPorTextura;
      const j = Math.min(junta, mitad) < 0.011 ? 0.6 : 1;
      const o = (y * lado + x) * 4;
      for (let q = 0; q < 3; q++) imagen.data[o + q] = Math.min(255, 235 * k * j);
      imagen.data[o + 3] = 255;
    }
  }
  g.putImageData(imagen, 0, 0);
  return c;
}

export function creaAceras(carga, terreno, fisica = null) {
  const raiz = new THREE.Group();
  raiz.name = 'aceras';
  if (!carga) return { raiz, altoEn: () => 0 };
  const { meta, datos } = carga;
  const n = meta.vertices;
  const crudo = new Int16Array(datos, 0, n * 5);
  const inicio = Math.ceil((n * 10) / 4) * 4;
  const entero = meta.indice_bytes === 4 ? new Uint32Array(datos, inicio, meta.indices) : new Uint16Array(datos, inicio, meta.indices);
  // Fuera la que colgaba sobre el agua a los lados de un puente que no tiene acera
  const sobra = (i) => sinAceraEnPuente(crudo[i * 5] / meta.escala_xz, crudo[i * 5 + 1] / meta.escala_xz);
  const indice = entero.filter((_, k) => { const t = k - (k % 3); return !(sobra(entero[t]) || sobra(entero[t + 1]) || sobra(entero[t + 2])); });
  const pos = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  const largo = ACERA.juntaM * ACERA.losasPorTextura;
  for (let i = 0; i < n; i++) {
    const x = crudo[i * 5] / meta.escala_xz;
    const z = crudo[i * 5 + 1] / meta.escala_xz;
    pos[i * 3] = x;
    pos[i * 3 + 1] = terreno.alturaEn(x, z) + crudo[i * 5 + 2] / 1000;
    pos[i * 3 + 2] = z;
    uv[i * 2] = crudo[i * 5 + 3] / 100 / largo;
    uv[i * 2 + 1] = crudo[i * 5 + 4] / 100 / largo;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(indice), 1));
  g.computeVertexNormals();
  const mapa = texturaDeLienzo(pintaCemento(), { anisotropia: 8, repite: true });
  const malla = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: ACERA.color, map: mapa, roughness: 0.95 }));
  malla.name = 'aceras';
  malla.receiveShadow = true;
  malla.userData.sinSombra = true;
  raiz.add(malla);

  if (fisica?.mundo) {
    fisica.mundo.createCollider(fisica.RAPIER.ColliderDesc.trimesh(pos.slice(), new Uint32Array(indice)).setFriction(0.9));
  }

  // Alto de la acera sobre el terreno en (x, z); 0 fuera. Rejilla de triángulos de 4 m
  const LADO = 4;
  const rejilla = new Map();
  const clave = (i, j) => (i + 4096) * 8192 + j + 4096;
  for (let t = 0; t < indice.length; t += 3) {
    let x0 = Infinity; let x1 = -Infinity; let z0 = Infinity; let z1 = -Infinity;
    for (let k = 0; k < 3; k++) {
      const o = indice[t + k] * 5;
      x0 = Math.min(x0, crudo[o]); x1 = Math.max(x1, crudo[o]); z0 = Math.min(z0, crudo[o + 1]); z1 = Math.max(z1, crudo[o + 1]);
    }
    const celda = LADO * meta.escala_xz;
    for (let i = Math.floor(x0 / celda); i <= Math.floor(x1 / celda); i++) {
      for (let j = Math.floor(z0 / celda); j <= Math.floor(z1 / celda); j++) {
        const c = clave(i, j);
        if (!rejilla.has(c)) rejilla.set(c, []);
        rejilla.get(c).push(t);
      }
    }
  }
  function altoEn(x, z) {
    const px = x * meta.escala_xz;
    const pz = z * meta.escala_xz;
    for (const t of rejilla.get(clave(Math.floor(x / LADO), Math.floor(z / LADO))) ?? []) {
      const a = indice[t] * 5; const b = indice[t + 1] * 5; const c = indice[t + 2] * 5;
      const d = (crudo[b + 1] - crudo[c + 1]) * (crudo[a] - crudo[c]) + (crudo[c] - crudo[b]) * (crudo[a + 1] - crudo[c + 1]);
      if (!d) continue;
      const u = ((crudo[b + 1] - crudo[c + 1]) * (px - crudo[c]) + (crudo[c] - crudo[b]) * (pz - crudo[c + 1])) / d;
      const v = ((crudo[c + 1] - crudo[a + 1]) * (px - crudo[c]) + (crudo[a] - crudo[c]) * (pz - crudo[c + 1])) / d;
      if (u >= -1e-3 && v >= -1e-3 && u + v <= 1.001) return (u * crudo[a + 2] + v * crudo[b + 2] + (1 - u - v) * crudo[c + 2]) / 1000;
    }
    return 0;
  }
  return { raiz, altoEn, triangulos: indice.length / 3 };
}
