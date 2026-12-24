// Dónde tiene las ruedas cada modelo de coche del tráfico: las busca en la malla y las apunta en
// public/assets/coches/coches.json, para que el juego las haga rodar y girar (src/escena/ruedas.js).
//   ruedas_flota: [{ centro: [x, y, z], radio, ancho, giro }], delanteras primero, +X primero.
//                 «giro» (rad): lo que ya vienen torcidas en el modelo
//   desvio:       giro (rad) de la carrocería respecto a su eje, si el modelo viene torcido
// Uso: node tools/ruedas_coches.mjs   (después de npm run coches o de cambiar un modelo)
import { readFileSync, writeFileSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';

const RUTA = 'public/assets/coches/';
const DESVIO_MINIMO = 0.05;            // menos de esto es ruido de la medida
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });

async function vertices(archivo) {
  const doc = await io.read(archivo);
  const lista = [];
  const e = [];
  for (const nodo of doc.getRoot().listNodes()) {
    const m = nodo.getWorldMatrix();
    for (const p of nodo.getMesh()?.listPrimitives() ?? []) {
      const a = p.getAttribute('POSITION');
      for (let i = 0; i < a.getCount(); i++) {
        a.getElement(i, e);
        lista.push([0, 1, 2].map((k) => m[k] * e[0] + m[4 + k] * e[1] + m[8 + k] * e[2] + m[12 + k]));
      }
    }
  }
  return lista;
}

const gira = ([x, y, z], a) => [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)];
const extremos = (lista, k) => lista.reduce(([a, b], p) => [Math.min(a, p[k]), Math.max(b, p[k])], [Infinity, -Infinity]);

// Alto de la huella que se mira (m), en los modelos con pocos vértices abajo
const HUELLA_M = { coche14: 0.06, bmw: 0.06 };
// Medidas a mano sobre la planta y el costado: el challenger no trae goma (solo llanta) y los dos tienen
// las delanteras giradas en el modelo
const A_MANO = {
  challenger: { desvio: 0, delante: { x: 0.8, y: 0.41, z: 1.55, r: 0.365, ancho: 0.36, giro: -0.195 }, detras: { x: 0.82, y: 0.41, z: -1.39, r: 0.365, ancho: 0.36, giro: 0 } },
  bmw: { desvio: -0.083, delante: { x: 0.83, y: 0.355, z: 1.56, r: 0.36, ancho: 0.32, giro: -0.255 }, detras: { x: 0.835, y: 0.355, z: -1.31, r: 0.36, ancho: 0.32, giro: 0 } },
};
const MARCAS = 36;                     // partes en que se mira si la circunferencia está completa

// La goma que toca el suelo da el eje: el giro con el que la huella es más estrecha
function mideRueda(puntos, sx, sz, conGiro, alto) {
  const cuadrante = puntos.filter((p) => p[0] * sx > 0.6 && p[2] * sz > 0.8 && p[2] * sz < 2.2);
  const suelo = Math.min(...cuadrante.map((p) => p[1]));
  const huella = cuadrante.filter((p) => p[1] < suelo + alto);
  if (huella.length < 4) return null;
  const c = [0, 2].map((k) => { const [a, b] = extremos(huella, k); return (a + b) / 2; });
  const local = (p, g) => gira([p[0] - c[0], p[1], p[2] - c[1]], -g);
  const anchoCon = (g) => { const [a, b] = extremos(huella.map((p) => local(p, g)), 0); return b - a; };
  let giro = 0;
  if (conGiro) {
    for (let g = -0.6; g <= 0.6; g += 0.005) if (anchoCon(g) < anchoCon(giro) - 0.004) giro = g;
    if (anchoCon(0) - anchoCon(giro) < 0.07) giro = 0;      // ruido de la medida
  }
  const ancho = anchoCon(giro);
  // Radio y centro: la mayor circunferencia apoyada en el suelo con vértices todo alrededor
  const banda = cuadrante.map((p) => local(p, giro)).filter((p) => Math.abs(p[0]) < ancho / 2 + 0.03);
  let mejor = { nota: -1 };
  for (let r = 0.28; r <= 0.46; r += 0.0025) {
    for (let z = -0.1; z <= 0.1; z += 0.005) {
      const marcas = new Set();
      for (const p of banda) {
        const y = p[1] - suelo - r;
        const dz = p[2] - z;
        if (Math.abs(Math.hypot(y, dz) - r) < 0.008) marcas.add(Math.floor((Math.atan2(y, dz) / Math.PI + 1) * 0.49999 * MARCAS));
      }
      const nota = marcas.size + r * 8;
      if (nota > mejor.nota) mejor = { nota, r, z, marcas: marcas.size };
    }
  }
  const [dx, , dz] = gira([0, 0, mejor.z], giro);
  return { centro: [c[0] + dx, suelo + mejor.r, c[1] + dz], radio: mejor.r, ancho: ancho + 0.04, giro, marcas: mejor.marcas };
}

const redondea = (v) => Math.round(v * 1e4) / 1e4;
const coches = JSON.parse(readFileSync(`${RUTA}coches.json`, 'utf8'));
for (const [id, info] of Object.entries(coches)) {
  if (info.jugador || info.paquete) continue;      // los del paquete ya traen sus medidas (coches_paquete.mjs)
  if (A_MANO[id]) {
    const { desvio, delante, detras } = A_MANO[id];
    delete info.desvio;
    if (desvio) info.desvio = desvio;
    info.ruedas_flota = [[1, delante], [-1, delante], [1, detras], [-1, detras]]
      .map(([sx, m]) => ({ centro: [sx * m.x, m.y, m.z], radio: m.r, ancho: m.ancho, giro: m.giro }));
    console.log(id.padEnd(11), 'a mano');
    continue;
  }
  let puntos = await vertices(`${RUTA}${info.archivo}`);
  const mide = () => [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz]) => mideRueda(puntos, sx, sz, sz > 0, HUELLA_M[id] ?? 0.03));
  let ruedas = mide();
  delete info.ruedas_flota;
  delete info.desvio;
  if (ruedas.some((r) => !r)) { console.warn(`${id}: no se distinguen las cuatro ruedas; no girarán`); continue; }
  // El eje trasero no se tuerce: si no va de lado a lado, lo que está torcido es el coche entero
  const [ti, td] = [ruedas[2].centro, ruedas[3].centro];
  const desvio = Math.atan2(td[2] - ti[2], ti[0] - td[0]);
  if (Math.abs(desvio) > DESVIO_MINIMO) {
    info.desvio = redondea(desvio);
    puntos = puntos.map((p) => gira(p, -desvio));
    ruedas = mide();
  }
  info.ruedas_flota = ruedas.map((r) => ({ centro: r.centro.map(redondea), radio: redondea(r.radio), ancho: redondea(r.ancho),
    giro: Math.abs(r.giro) > DESVIO_MINIMO ? redondea(r.giro) : 0 }));
  console.log(id.padEnd(11), `desvío ${info.desvio ?? 0}`, ruedas.map((r) => `[${r.centro.map((v) => v.toFixed(2))} r${r.radio.toFixed(3)} a${r.ancho.toFixed(2)} g${r.giro.toFixed(2)} m${r.marcas}]`).join(' '));
}
writeFileSync(`${RUTA}coches.json`, `${JSON.stringify(coches, null, 1)}\n`);
