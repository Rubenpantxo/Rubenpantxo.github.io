// Árboles de calle podados de Cabanillas: «bola» (tronco limpio y copa redonda), «trasmocho»
// (tronco grueso, brazos cortos con nudos y brotes por encima) y «platano» (corteza clara y brazos largos
// y planos, en parasol: el jardín de la Constitución). Formas tomadas de las fotos de calle
// de Rubén (pizarra «Calles»): bola en Las Planas y Caballeros de Jerusalén; las dos ante el colegio.
//
// genera_arboles.mjs los incluye al generar todos los modelos. Este archivo, ejecutado solo, los pone o
// cambia en los .glb ya hechos usando las texturas que llevan dentro: no necesita las texturas de
// partida ni KTX-Software. Se puede repetir.
// Uso: node tools/arboles_podados.mjs
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const VARIANTES_PODADAS = [
  { id: 'bola_a', tipo: 'bola', hojas: 'racimo_oak', corteza: 'oak', tinte: 0xa4b88c,
    podado: { forma: 'bola', semilla: 8101, tronco: 0.56, radio: 0.4, tarjetas: 150, lado: 0.23 } },
  { id: 'bola_b', tipo: 'bola', hojas: 'racimo_oak', corteza: 'oak', tinte: 0xacbc90,
    podado: { forma: 'bola', semilla: 8202, tronco: 0.52, radio: 0.38, tarjetas: 150, lado: 0.23 } },
  { id: 'trasmocho_a', tipo: 'trasmocho', hojas: 'racimo_oak', corteza: 'oak', tinte: 0xb0c494,
    podado: { forma: 'trasmocho', semilla: 9101, tronco: 0.4, radio: 0.42, brazos: 5, porNudo: 13, lado: 0.27 } },
  { id: 'trasmocho_b', tipo: 'trasmocho', hojas: 'racimo_oak', corteza: 'oak', tinte: 0xb8c898,
    podado: { forma: 'trasmocho', semilla: 9202, tronco: 0.44, radio: 0.4, brazos: 6, porNudo: 11, lado: 0.27 } },
  { id: 'platano', tipo: 'platano', hojas: 'racimo_oak', corteza: 'birch', tinte: 0xb0c494,
    podado: { forma: 'trasmocho', semilla: 9303, tronco: 0.6, radio: 0.78, brazos: 6, porNudo: 13, lado: 0.33, grueso: 0.62, plano: 0.45 } },
];

function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const suma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unidad = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const vacia = () => ({ pos: [], nor: [], uv: [], ind: [] });

// Tubo por los puntos dados, con el radio de cada uno
function tubo(g, puntos, radios, lados) {
  const base = g.pos.length / 3;
  let largo = 0;
  puntos.forEach((p, i) => {
    const dir = unidad(suma(puntos[Math.min(i + 1, puntos.length - 1)], puntos[Math.max(i - 1, 0)], -1));
    const u = unidad(cruz(dir, Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
    const w = cruz(u, dir);
    if (i) largo += Math.hypot(...suma(p, puntos[i - 1], -1));
    for (let j = 0; j <= lados; j++) {
      const a = (j / lados) * Math.PI * 2;
      const n = suma(u.map((v) => v * Math.cos(a)), w, Math.sin(a));
      g.pos.push(...suma(p, n, radios[i]));
      g.nor.push(...n);
      g.uv.push(j / lados, largo / 0.3);
    }
  });
  for (let i = 0; i < puntos.length - 1; i++) {
    for (let j = 0; j < lados; j++) {
      const a = base + i * (lados + 1) + j, b = a + lados + 1;
      g.ind.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
}

// Tarjeta cuadrada suelta (sin compartir vértices: ligero.js quita y agranda tarjetas enteras)
function tarjeta(g, centro, mira, lado, giro, [u0, u1]) {
  const base = g.pos.length / 3;
  const e1 = unidad(cruz(Math.abs(mira[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], mira));
  const e2 = cruz(mira, e1);
  const c = Math.cos(giro), s = Math.sin(giro);
  const a = suma(e1.map((v) => v * c), e2, s), b = suma(e2.map((v) => v * c), e1, -s);
  for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
    g.pos.push(...suma(suma(centro, a, (i - 0.5) * lado), b, (j - 0.5) * lado));
    g.nor.push(...mira);
    g.uv.push(i ? u1 : u0, j ? u1 : u0);
  }
  g.ind.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

const RACIMO = [0, 1];
const MACIZO = [0.4, 0.6];     // centro del racimo, casi sin huecos: relleno del interior de la copa

function esfera(r) {
  const y = 2 * r() - 1, a = r() * Math.PI * 2, h = Math.sqrt(1 - y * y);
  return [Math.cos(a) * h, y, Math.sin(a) * h];
}

function creaBola({ semilla, tronco: alto, radio, tarjetas, lado }) {
  const r = azar(semilla);
  const madera = vacia(), hojas = vacia();
  const cy = 0.76, ry = 0.24;
  const inclina = [(r() - 0.5) * 0.04, 0, (r() - 0.5) * 0.04];
  const eje = (y) => [inclina[0] * y, y, inclina[2] * y];
  tubo(madera, [0, 0.05, alto * 0.6, alto, cy].map(eje), [0.034, 0.024, 0.021, 0.023, 0.01], 7);
  for (let k = 0; k < 4; k++) {
    const a = (k + r() * 0.5) * Math.PI / 2;
    tubo(madera, [eje(alto - 0.02), [Math.cos(a) * radio * 0.5, cy, Math.sin(a) * radio * 0.5]], [0.014, 0.006], 4);
  }
  for (let k = 0; k < 22; k++) {
    const d = esfera(r), f = 0.3 + 0.25 * r();
    tarjeta(hojas, [d[0] * radio * f, cy + d[1] * ry * f, d[2] * radio * f], esfera(r), 0.24, r() * 6.28, MACIZO);
  }
  // Espiral de Fibonacci: reparto parejo de la capa de fuera, como una copa recién recortada
  for (let k = 0; k < tarjetas; k++) {
    const y = 1 - (2 * (k + 0.5)) / tarjetas, a = k * 2.39996 + r() * 0.5, h = Math.sqrt(1 - y * y);
    const d = [Math.cos(a) * h, y, Math.sin(a) * h];
    const f = 0.76 + 0.12 * r();
    const mira = unidad(suma(d, esfera(r), 0.75));
    tarjeta(hojas, [d[0] * radio * f, cy + d[1] * ry * f, d[2] * radio * f], mira, lado * (0.85 + 0.3 * r()), r() * 6.28, RACIMO);
  }
  return { tronco: madera, hojas };
}

function creaTrasmocho({ semilla, tronco: alto, radio, brazos, porNudo, lado, grueso = 1, plano = 1 }) {
  const r = azar(semilla);
  const madera = vacia(), hojas = vacia();
  tubo(madera, [[0, 0, 0], [0.004, 0.05, 0], [0.012, alto * 0.55, 0.006], [0, alto, 0], [0, alto + 0.05, 0]], [0.052, 0.04, 0.035, 0.044, 0.02].map((v) => v * grueso), 8);
  const nudos = [[0, alto + 0.17 * plano, 0]];
  tubo(madera, [[0, alto, 0], nudos[0]], [0.026, 0.02], 5);
  for (let k = 0; k < brazos; k++) {
    const a = ((k + 0.35 * r()) / brazos) * Math.PI * 2;
    const d = [Math.cos(a), 0, Math.sin(a)];
    const codo = suma([0, alto + (0.05 + 0.04 * r()) * plano, 0], d, 0.11);
    const nudo = suma([0, alto + (0.13 + 0.09 * r()) * plano, 0], d, radio * (0.5 + 0.12 * r()));
    // Brazo corto que acaba en un nudo más grueso que el propio brazo
    tubo(madera, [[0, alto - 0.03, 0], codo, suma(nudo, suma(nudo, codo, -1), -0.25), nudo, suma(nudo, d, 0.012)], [0.03, 0.024, 0.017, 0.028, 0.008].map((v) => v * Math.min(1, grueso * 1.2)), 5);
    nudos.push(nudo);
  }
  for (const n of nudos) {
    for (let k = 0; k < 3; k++) {
      tarjeta(hojas, suma(suma(n, esfera(r), 0.05), [0, 1, 0], 0.09), esfera(r), 0.2, r() * 6.28, MACIZO);
    }
    // Brotes: salen del nudo hacia arriba y hacia fuera, cada uno a su aire (copa desigual)
    for (let k = 0; k < porNudo; k++) {
      const d = unidad([n[0] * 1.6 + (r() - 0.5) * 1.3, (0.25 + 0.9 * r()) * plano, n[2] * 1.6 + (r() - 0.5) * 1.3]);
      const largo = 0.05 + 0.24 * r() ** 0.8;
      tarjeta(hojas, suma(n, d, largo), unidad(suma(d, esfera(r), 0.9)), lado * (0.75 + 0.4 * r()), r() * 6.28, RACIMO);
    }
  }
  return { tronco: madera, hojas };
}

// Arrays de tronco y hojas ({pos, nor, uv, ind}), sin normalizar
export const creaPodado = (o) => (o.forma === 'bola' ? creaBola(o) : creaTrasmocho(o));

// Como normaliza() de genera_arboles.mjs: alto 1, base en el origen y normales de copa hacia fuera
function normaliza({ tronco, hojas }) {
  let maximo = 0;
  for (const g of [tronco, hojas]) for (let i = 1; i < g.pos.length; i += 3) maximo = Math.max(maximo, g.pos[i]);
  for (const g of [tronco, hojas]) g.pos = g.pos.map((v) => v / maximo);
  const n = hojas.pos.length / 3;
  const punto = (i) => hojas.pos.slice(i * 3, i * 3 + 3);
  let centro = [0, 0, 0];
  for (let i = 0; i < n; i++) centro = suma(centro, punto(i), 1 / n);
  const radial = [];
  let copaBase = 1;
  for (let i = 0; i < n; i++) {
    const p = punto(i);
    radial.push(Math.hypot(p[0], p[2]));
    copaBase = Math.min(copaBase, p[1]);
    const fuera = unidad(suma(p, centro, -1)).map((v) => v * 0.8);
    unidad(suma(fuera, hojas.nor.slice(i * 3, i * 3 + 3), 0.2)).forEach((v, k) => { hojas.nor[i * 3 + k] = v; });
  }
  radial.sort((a, b) => a - b);
  let radioTronco = 0.01;
  for (let i = 0; i < tronco.pos.length; i += 3) {
    if (tronco.pos[i + 1] < 0.02) radioTronco = Math.max(radioTronco, Math.hypot(tronco.pos[i], tronco.pos[i + 2]));
  }
  return { radio: radial[Math.floor(n * 0.95)], radioTronco, copaBase };
}

async function ponEnGlb(ruta, manifiesto) {
  const { NodeIO } = await import('@gltf-transform/core');
  const { ALL_EXTENSIONS } = await import('@gltf-transform/extensions');
  const { prune } = await import('@gltf-transform/functions');
  const { MeshoptDecoder, MeshoptEncoder } = await import('meshoptimizer');
  const { Color } = await import('three');
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  const antes = statSync(ruta).size;
  const doc = await io.read(ruta);
  const raizDoc = doc.getRoot();
  const nodo = (nombre) => raizDoc.listNodes().find((n) => n.getName() === nombre);
  const material = (nombre) => {
    let m = null;
    nodo(nombre).traverse((n) => { m ??= n.getMesh()?.listPrimitives()[0].getMaterial(); });
    return m;
  };
  // Un modelo de los que ya hay con la misma corteza y el mismo racimo
  const corteza = { oak: material('frondosa_a_tronco'), birch: material('chopo_tronco') };
  const racimo = { racimo_oak: material('frondosa_a_hojas') };
  const buffer = raizDoc.listBuffers()[0];
  const acc = (tipo, array) => doc.createAccessor().setType(tipo).setArray(array).setBuffer(buffer);
  const malla = (nombre, g, m) => doc.createMesh(nombre).addPrimitive(doc.createPrimitive().setMaterial(m)
    .setAttribute('POSITION', acc('VEC3', new Float32Array(g.pos)))
    .setAttribute('NORMAL', acc('VEC3', new Float32Array(g.nor)))
    .setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(g.uv)))
    .setIndices(acc('SCALAR', new Uint16Array(g.ind))));
  for (const v of VARIANTES_PODADAS) {
    const viejo = nodo(v.id);
    if (viejo) { viejo.listChildren().forEach((n) => n.dispose()); viejo.dispose(); }
    const geo = creaPodado(v.podado);
    const medidas = normaliza(geo);
    const c = new Color(v.tinte);
    const hoja = racimo[v.hojas].clone().setName(`hojas_${v.id}`).setBaseColorFactor([c.r, c.g, c.b, 1]);
    raizDoc.listScenes()[0].addChild(doc.createNode(v.id)
      .addChild(doc.createNode(`${v.id}_tronco`).setMesh(malla(`${v.id}_tronco`, geo.tronco, corteza[v.corteza])))
      .addChild(doc.createNode(`${v.id}_hojas`).setMesh(malla(`${v.id}_hojas`, geo.hojas, hoja))));
    const triangulos = (geo.tronco.ind.length + geo.hojas.ind.length) / 3;
    manifiesto.variantes[v.id] = { tipo: v.tipo, ...Object.fromEntries(Object.entries(medidas).map(([k, x]) => [k, +x.toFixed(4)])), triangulos };
    const lista = (manifiesto.porTipo[v.tipo] ??= []);
    if (!lista.includes(v.id)) lista.push(v.id);
  }
  await doc.transform(prune({ keepAttributes: true, keepLeaves: true, keepSolidTextures: true }));
  await io.write(ruta, doc);
  console.log(`${ruta}: ${(antes / 1024).toFixed(0)} KB → ${(statSync(ruta).size / 1024).toFixed(0)} KB`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const raiz = resolve(import.meta.dirname, '..');
  const config = JSON.parse(readFileSync(join(raiz, 'config.json'), 'utf8'));
  const carpeta = join(raiz, config.assets_dir ?? 'public/assets', 'arboles');
  const rutaManifiesto = join(carpeta, 'arboles_modelos.json');
  const manifiesto = JSON.parse(readFileSync(rutaManifiesto, 'utf8'));
  for (const archivo of ['arboles.glb', 'arboles_bajo.glb']) await ponEnGlb(join(carpeta, archivo), manifiesto);
  writeFileSync(rutaManifiesto, JSON.stringify(manifiesto, null, 1));
  for (const { id } of VARIANTES_PODADAS) console.log(id, JSON.stringify(manifiesto.variantes[id]));
}
