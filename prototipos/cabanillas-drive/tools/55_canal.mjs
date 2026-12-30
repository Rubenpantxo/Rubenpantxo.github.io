// Cauce del Canal de Tauste medido en la ortofoto: por dónde van sus dos orillas y a qué altura está el agua.
// El eje es el de OpenStreetMap; a cada lado se busca dónde acaba el verde del agua en la foto (PNOA, 4 px/m,
// la que lleva dentro cabanillas.glb). Donde la foto no la enseña (puentes y copas de árboles) la orilla se une
// en línea recta entre lo que se ve antes y después.
// Altura del agua: la franja plana que devuelve el láser en el cauce (MDT). Los puentes y los tramos que el MDT
// rellena con las orillas se descartan, y se obliga a que no suba aguas abajo.
// Uso: node tools/55_canal.mjs → src/datos/canalTauste.js
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import { PUENTES } from '../src/datos/puentesCanal.js';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const assets = resolve(raiz, 'public/assets');
const json = (ruta) => JSON.parse(readFileSync(resolve(assets, ruta), 'utf8'));

const PASO_M = 2;             // separación entre secciones
const BUSCA_M = 14;           // a cada lado del eje de OSM
const MUESTRA_M = 0.25;
const HUECO_M = 0.75;         // brillos y matas dentro del agua que no cortan el tramo
const VECINAS = 12;           // secciones a cada lado para saber si una orilla se sale de lo normal
const DESVIO_M = 1.2;
const NIVEL_VECINAS = 60;
const GUARDA_CADA = 2;        // de cada tantas secciones se guarda una

// --- Ortofoto
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const documento = await io.read(resolve(assets, 'cabanillas.glb'));
const orto = json('orto/orto.json');
const teselas = new Map();
for (const material of documento.getRoot().listMaterials()) {
  const [, f, c] = material.getName().match(/^orto_(\d+)_(\d+)$/) ?? [];
  if (f === undefined) continue;
  const { data, info } = await sharp(material.getBaseColorTexture().getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  teselas.set(`${f},${c}`, { data, info });
}
const [tx, tz] = orto.tesela_m;
const x0 = Math.min(...orto.teselas.map((t) => t.x_min));
const z0 = Math.min(...orto.teselas.map((t) => t.z_min));
function color(x, z) {
  const c = Math.min(orto.columnas - 1, Math.max(0, Math.floor((x - x0) / tx)));
  const f = Math.min(orto.filas - 1, Math.max(0, Math.floor((z - z0) / tz)));
  const { data, info } = teselas.get(`${f},${c}`);
  const i = Math.min(info.width - 1, Math.max(0, Math.floor(((x - x0) / tx - c) * info.width)));
  const j = Math.min(info.height - 1, Math.max(0, Math.floor(((z - z0) / tz - f) * info.height)));
  const o = (j * info.width + i) * 3;
  return [data[o], data[o + 1], data[o + 2]];
}
const esAgua = ([r, g, b]) => g - r > 8 && g >= b && g > 45 && g < 150;

// --- Terreno
const meta = json('terrain/terrain_u16.json');
const crudo = readFileSync(resolve(assets, `terrain/${meta.archivo}`));
const alturas = new Uint16Array(crudo.buffer, crudo.byteOffset, crudo.length / 2);
const { vertice_0: v0 } = json('terrain/terrain.json');
function altura(x, z) {
  const c = Math.min(Math.max(x - v0.x, 0), meta.columnas - 1.000001); const f = Math.min(Math.max(z - v0.z, 0), meta.filas - 1.000001);
  const i = Math.floor(f) * meta.columnas + Math.floor(c); const u = c % 1; const v = f % 1;
  const h = (k) => meta.minimo + alturas[k] * meta.escala;
  return (h(i) * (1 - u) + h(i + 1) * u) * (1 - v) + (h(i + meta.columnas) * (1 - u) + h(i + meta.columnas + 1) * u) * v;
}

// --- Secciones a lo largo del eje
const eje = json('osm/agua.geojson').features.find((f) => f.properties.tipo === 'canal').geometry.coordinates;
const puntos = [];
for (let i = 0; i + 1 < eje.length; i++) {
  const l = Math.hypot(eje[i + 1][0] - eje[i][0], eje[i + 1][1] - eje[i][1]);
  const n = Math.max(1, Math.round(l / PASO_M));
  for (let k = 0; k < n; k++) puntos.push([0, 1].map((e) => eje[i][e] + ((eje[i + 1][e] - eje[i][e]) * k) / n));
}
puntos.push(eje.at(-1));

const mediana = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
const secciones = puntos.map(([x, z], i) => {
  const a = puntos[Math.max(0, i - 1)]; const b = puntos[Math.min(puntos.length - 1, i + 1)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = -(b[1] - a[1]) / l; const nz = (b[0] - a[0]) / l;
  // El tramo de agua más largo
  let mejor = null; let desde = null; let ultimo = null;
  const cierra = () => { if (desde !== null && (!mejor || ultimo - desde > mejor[1] - mejor[0])) mejor = [desde, ultimo]; desde = null; };
  for (let t = -BUSCA_M; t <= BUSCA_M; t += MUESTRA_M) {
    if (esAgua(color(x + nx * t, z + nz * t))) { desde ??= t; ultimo = t + MUESTRA_M; } else if (desde !== null && t - ultimo > HUECO_M) cierra();
  }
  cierra();
  const enPuente = PUENTES.some((p) => Math.abs((x - p.centro[0]) * p.eje[1] - (z - p.centro[1]) * p.eje[0]) < p.ancho / 2 + 2
    && Math.hypot(x - p.centro[0], z - p.centro[1]) < 12);
  let fondo = Infinity;
  for (let t = -4; t <= 4; t += 0.5) fondo = Math.min(fondo, altura(x + nx * t, z + nz * t));
  return { x, z, nx, nz, orillas: enPuente ? null : mejor, fondo };
});

// Orilla de un lado: fuera lo que se sale de sus vecinas; los huecos, en línea recta; y un suavizado corto
function orilla(lado) {
  const v = secciones.map((s) => s.orillas?.[lado] ?? null);
  const vale = v.map((t, i) => {
    if (t === null) return null;
    const cerca = v.slice(Math.max(0, i - VECINAS), i + VECINAS + 1).filter((q) => q !== null);
    return Math.abs(t - mediana(cerca)) > DESVIO_M ? null : t;
  });
  const llenas = vale.map((t, i) => {
    if (t !== null) return t;
    let a = i; let b = i;
    while (a >= 0 && vale[a] === null) a--;
    while (b < vale.length && vale[b] === null) b++;
    if (a < 0) return vale[b];
    if (b >= vale.length) return vale[a];
    return vale[a] + ((vale[b] - vale[a]) * (i - a)) / (b - a);
  });
  console.log(`orilla ${lado}: ${vale.filter((t) => t === null).length} de ${v.length} secciones unidas por las de al lado`);
  return llenas.map((_, i) => { const w = llenas.slice(Math.max(0, i - 2), i + 3); return w.reduce((s, t) => s + t, 0) / w.length; });
}
const [izq, der] = [orilla(0), orilla(1)];

// Agua: lo más bajo que se repite alrededor (percentil 15), sin subir aguas abajo (regresión isótona)
const bajo = secciones.map((_, i) => {
  const w = secciones.slice(Math.max(0, i - NIVEL_VECINAS), i + NIVEL_VECINAS + 1).map((s) => s.fondo).sort((a, b) => a - b);
  return w[Math.floor(w.length * 0.15)];
});
const bloques = [];
for (const h of bajo) {
  bloques.push({ suma: h, n: 1 });
  while (bloques.length > 1 && bloques.at(-2).suma / bloques.at(-2).n < bloques.at(-1).suma / bloques.at(-1).n) {
    const b = bloques.pop(); bloques.at(-1).suma += b.suma; bloques.at(-1).n += b.n;
  }
}
const nivel = bloques.flatMap((b) => Array(b.n).fill(b.suma / b.n));

const r = (n, d = 2) => Number(n.toFixed(d));
const salida = [];
secciones.forEach((s, i) => {
  if (i % GUARDA_CADA && i !== secciones.length - 1) return;
  salida.push([r(s.x + s.nx * izq[i]), r(s.z + s.nz * izq[i]), r(s.x + s.nx * der[i]), r(s.z + s.nz * der[i]), r(nivel[i], 3)]);
});
const anchos = izq.map((t, i) => der[i] - t).sort((a, b) => a - b);
console.log(`${salida.length} secciones; ancho ${r(anchos[0])}–${r(anchos.at(-1))} m (mediana ${r(mediana(anchos))}); agua de ${r(nivel[0])} a ${r(nivel.at(-1))} m`);
writeFileSync(resolve(raiz, 'src/datos/canalTauste.js'), `// Generado por tools/55_canal.mjs: no editar a mano.
// Canal de Tauste, aguas abajo: [x, z] de la orilla izquierda, [x, z] de la derecha y altura del agua (m)
export const CANAL_TAUSTE = [
${salida.map((s) => `  [${s.join(', ')}],`).join('\n')}
];
`);
