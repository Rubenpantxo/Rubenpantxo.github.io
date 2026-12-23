// Horizonte (PLAN_SALTO.md, S1): anillo de 8 × 8 km de relieve (MDT05) y ortofoto (PNOA) alrededor
// de la zona del juego, con un hueco donde está el terreno de verdad. Lo prepara tools/40_horizonte.py.
// Sin luz (como el terreno: la ortofoto ya trae la luz del día), sin sombras ni colisiones.
// En calidad baja, la mitad de vértices y la textura de 1024 px.
import * as THREE from 'three';
import { CALIDAD } from '../config/calidad.js';
import { leeBinario } from '../datos/binarioComprimido.js';
import { cargaTextura } from './ktx2.js';
import { trocea } from './celdas.js';
import { compactaLuego } from './compacta.js';

const FALDA_RADIO_M = 15000;

// Calima: del borde de la falda hacia arriba, el color de la niebla se va deshaciendo en el cielo de la
// foto. Sin ella, desde el aire se veía una franja gris entre los dos. Va con la cámara y en el
// suelo se apaga
const CALIMA = { radioM: 9000, bajoGrados: 8, llenaGrados: 0.6, altoGrados: 7, alturaM: [30, 150] };
function creaCalima() {
  const lados = 48;
  const alturas = [[-CALIMA.bajoGrados, 1], [CALIMA.llenaGrados, 1], [CALIMA.altoGrados * 0.35, 0.55], [CALIMA.altoGrados * 0.65, 0.18], [CALIMA.altoGrados, 0]];
  const pos = []; const col = []; const idx = [];
  alturas.forEach(([grados, alfa], j) => {
    for (let i = 0; i <= lados; i++) {
      const a = (i / lados) * Math.PI * 2;
      pos.push(Math.cos(a) * CALIMA.radioM, Math.tan(THREE.MathUtils.degToRad(grados)) * CALIMA.radioM, Math.sin(a) * CALIMA.radioM);
      col.push(1, 1, 1, alfa);
      if (i && j) { const k = j * (lados + 1) + i; const b = k - lados - 1; idx.push(b - 1, b, k, b - 1, k, k - 1); }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  g.setIndex(idx);
  const calima = new THREE.Mesh(g, new THREE.MeshBasicMaterial({
    color: 0xc9d6e3, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true }));
  calima.name = 'horizonte_calima';
  calima.userData.sinSombra = true;
  calima.frustumCulled = false;
  calima.renderOrder = -1;
  calima.onBeforeRender = (r, escena, camara) => {
    const { x, y, z } = camara.position;
    const k = Math.min(1, (camara.far * 0.9) / CALIMA.radioM);     // siempre dentro de lo que se dibuja
    calima.matrixWorld.makeScale(k, k, k).setPosition(x, y, z);
    calima.material.opacity = THREE.MathUtils.smoothstep(y, ...CALIMA.alturaM);
  };
  return calima;
}

export async function cargaHorizonte(ruta, renderer) {
  try {
    const meta = await fetch(`${ruta}horizonte.json`).then((r) => (r.ok ? r.json() : null));
    if (!meta) return null;
    const bajo = CALIDAD.nivel === 'bajo';
    const [alturas, textura] = await Promise.all([
      leeBinario(`${ruta}horizonte.f32`, 4).then((b) => new Float32Array(b)),
      cargaTextura(...(bajo ? ['horizonte_bajo.ktx2'] : []).concat(meta.texturas.alta).map((a) => `${ruta}${a}`)),
    ]);
    textura.colorSpace = THREE.SRGBColorSpace;
    compactaLuego(renderer, textura);
    textura.anisotropy = 4;
    return creaMalla(meta, alturas, textura, bajo ? 2 : 1);
  } catch (error) {
    console.warn('[horizonte] no se ha podido cargar', error?.message ?? error);
    return null;
  }
}

function creaMalla(meta, alturas, textura, salto) {
  const N = meta.vertices;
  const { lado_m: L, paso_m: paso } = meta;
  const { mitad_x: mx, mitad_z: mz } = meta.hueco;
  const filas = [];
  for (let i = 0; i < N; i += salto) filas.push(i);
  if (filas.at(-1) !== N - 1) filas.push(N - 1);
  const n = filas.length;
  const pos = new Float32Array(n * n * 3);
  const uv = new Float32Array(n * n * 2);
  const dentro = new Uint8Array(n * n);
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) {
      const f = filas[a]; const c = filas[b];
      const x = meta.vertice_0.x + c * paso;
      const z = meta.vertice_0.z + f * paso;
      const k = a * n + b;
      pos.set([x, alturas[f * N + c], z], k * 3);
      uv.set([(x - meta.vertice_0.x) / L, 1 - (z - meta.vertice_0.z) / L], k * 2);
      dentro[k] = Math.abs(x) <= mx && Math.abs(z) <= mz ? 1 : 0;
    }
  }
  // Sin triángulos con los tres vértices dentro de la zona o en su borde (ahí está el terreno)
  const indices = [];
  const tri = (p, q, r) => { if (!(dentro[p] && dentro[q] && dentro[r])) indices.push(p, q, r); };
  for (let a = 0; a + 1 < n; a++) {
    for (let b = 0; b + 1 < n; b++) {
      const k = a * n + b;
      tri(k, k + n, k + 1);
      tri(k + 1, k + n, k + n + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  const malla = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: textura, fog: true }));
  malla.name = 'horizonte';
  malla.userData.sinSombra = true;
  malla.userData.triangulos = indices.length / 3;
  // Falda: un suelo liso enorme por debajo, que asoma más allá del anillo. Allí la niebla ya es
  // total, así que se ve del color de la niebla (el del horizonte del cielo) y tapa la mitad de
  // abajo del cielo fotográfico, que si no asoma desde el aire como una franja marrón
  let minimo = Infinity;
  for (let i = 1; i < pos.length; i += 3) minimo = Math.min(minimo, pos[i]);
  const falda = new THREE.Mesh(new THREE.CircleGeometry(FALDA_RADIO_M, 48).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xc9d6e3, fog: true }));
  falda.name = 'horizonte_falda';
  falda.position.y = minimo - 25;
  falda.userData.sinSombra = true;
  malla.add(falda, creaCalima());
  trocea(malla, 'horizonte');
  return malla;
}
