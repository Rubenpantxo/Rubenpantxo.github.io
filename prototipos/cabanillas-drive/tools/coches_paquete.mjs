// Coches del paquete «Generic passenger car pack» de Comrade1280 (Sketchfab, CC BY 4.0) → un .glb por coche en
// public/assets/coches/, más su ficha en coches.json. Cada uno queda en metros, centrado, mirando a +Z, con
// las ruedas sueltas y dos texturas: la carrocería, sin color para poder teñirla en el juego, y otra con las
// ruedas, los faros y la matrícula.
// Lee data/raw/coches/paquete/ (el .zip de Sketchfab en formato glTF, descomprimido).
// Uso: node tools/coches_paquete.mjs   (después de npm run coches, que rehace coches.json)
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTTextureWebP } from '@gltf-transform/extensions';
import { meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';

const raiz = resolve(import.meta.dirname, '..');
const ORIGEN = join(raiz, 'data/raw/coches/paquete/scene.gltf');
const DESTINO = join(raiz, 'public/assets/coches');
const FUENTE = '«Generic passenger car pack» de Comrade1280 (Sketchfab), CC-BY-4.0';
const M = 0.001;                       // el paquete está en milímetros
const LADO = 1024;

// nodo: el de la carrocería en el paquete; gira: si hay que darle media vuelta para que mire a +Z;
// matriculas: altura del centro de la de delante y la de detrás (se apoyan en la chapa que haya ahí)
const COCHES = {
  compacto: { nodo: 'Compact Body', gira: true, matriculas: [0.44, 0.42] },
};

// Trozos de la textura de detalles: [u, v, ancho, alto]
const TROZO = { rueda: [0, 0, 0.5, 0.75], optica: [0.5, 0, 0.5, 0.75], placa: [0, 0.8, 0.875, 0.19] };
const PLACA_M = [0.52, 0.113];

const saturado = (r, g, b) => (Math.max(r, g, b) < 24 ? 0 : (Math.max(r, g, b) - Math.min(r, g, b)) / Math.max(r, g, b));
const suave = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// La pintura del original (lo que tiene color) pasa a un gris claro que conserva las sombras pintadas
async function carroceriaSinColor(imagen) {
  const { data, info } = await sharp(imagen).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const salida = Buffer.from(data);
  let tope = 0;
  const cuenta = new Uint32Array(256);
  for (let i = 0; i < data.length; i += 3) if (saturado(data[i], data[i + 1], data[i + 2]) > 0.4) cuenta[Math.max(data[i], data[i + 1], data[i + 2])]++;
  const total = cuenta.reduce((a, b) => a + b, 0);
  for (let suma = 0; suma < total * 0.9; tope++) suma += cuenta[tope];
  for (let i = 0; i < data.length; i += 3) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const luz = Math.min(1, Math.max(r, g, b) / tope);
    const pintura = suave(saturado(r, g, b), 0.2, 0.5) * suave(luz, 0.08, 0.3);
    const gris = Math.max(r, g, b);
    const v = Math.round(gris + (255 * (0.4 + 0.6 * luz) - gris) * pintura);
    salida[i] = salida[i + 1] = salida[i + 2] = v;
  }
  const crudo = { raw: { width: info.width, height: info.height, channels: 3 } };
  return {
    imagen: await sharp(salida, crudo).resize(LADO, LADO).webp({ quality: 88 }).toBuffer(),
    esPintura: (u, v) => {
      const x = Math.min(info.width - 1, Math.max(0, Math.floor(u * info.width)));
      const y = Math.min(info.height - 1, Math.max(0, Math.floor(v * info.height)));
      const i = (y * info.width + x) * 3;
      return saturado(data[i], data[i + 1], data[i + 2]) > 0.4;
    },
  };
}

const placa = (w, h) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 520 113">
  <rect width="520" height="113" fill="#111"/><rect x="4" y="4" width="512" height="105" rx="8" fill="#ecece8"/>
  <rect x="4" y="4" width="46" height="105" rx="8" fill="#0b3b94"/>
  <circle cx="27" cy="34" r="13" fill="none" stroke="#f5cf1b" stroke-width="4" stroke-dasharray="3 3.8"/>
  <text x="27" y="94" font-family="sans-serif" font-weight="bold" font-size="30" fill="#fff" text-anchor="middle">E</text>
  <text x="283" y="86" font-family="sans-serif" font-weight="bold" font-size="84" fill="#15151a" text-anchor="middle" textLength="430" lengthAdjust="spacingAndGlyphs">0000 BBB</text></svg>`);

async function detalles(rueda, optica) {
  const px = (t) => TROZO[t].map((v) => Math.round(v * LADO));
  const capas = [];
  for (const [t, imagen] of [['rueda', rueda], ['optica', optica]]) {
    const [left, top, w, h] = px(t);
    capas.push({ input: await sharp(imagen).removeAlpha().resize(w, h, { fit: 'fill' }).toBuffer(), left, top });
  }
  const [left, top, w, h] = px('placa');
  capas.push({ input: await sharp(placa(w, h)).png().toBuffer(), left, top });
  return sharp({ create: { width: LADO, height: LADO, channels: 3, background: '#0a0a0b' } }).composite(capas).webp({ quality: 88 }).toBuffer();
}

// Triángulos sueltos de una malla del paquete: { p, n, uv } por vértice, en el sistema del coche
function* triangulos(prim, matriz) {
  const [P, N, T] = ['POSITION', 'NORMAL', 'TEXCOORD_0'].map((a) => prim.getAttribute(a));
  const indice = prim.getIndices();
  const e = [];
  const por = ([x, y, z], w) => [0, 1, 2].map((k) => matriz[k] * x + matriz[4 + k] * y + matriz[8 + k] * z + w * matriz[12 + k]);
  for (let t = 0; t < indice.getCount(); t += 3) {
    yield [0, 1, 2].map((k) => {
      const i = indice.getScalar(t + k);
      const n = por(N.getElement(i, e), 0);
      const largo = Math.hypot(...n) || 1;
      return { p: por(P.getElement(i, e), 1), n: n.map((v) => v / largo), uv: T ? T.getElement(i, []) : [0, 0] };
    });
  }
}

function malla(doc, bufer, nombre, lista, material) {
  const claves = new Map();
  const vertices = [];
  const indice = [];
  for (const v of lista.flat()) {
    const clave = [...v.p, ...v.n, ...v.uv].map((x) => x.toFixed(4)).join();
    if (!claves.has(clave)) { claves.set(clave, vertices.length); vertices.push(v); }
    indice.push(claves.get(clave));
  }
  const dato = (tipo, k) => doc.createAccessor().setType(tipo).setBuffer(bufer).setArray(new Float32Array(vertices.flatMap((v) => v[k])));
  const prim = doc.createPrimitive().setMaterial(material).setAttribute('POSITION', dato('VEC3', 'p')).setAttribute('NORMAL', dato('VEC3', 'n'))
    .setIndices(doc.createAccessor().setType('SCALAR').setBuffer(bufer).setArray(new Uint16Array(indice)));
  if (material.getBaseColorTexture()) prim.setAttribute('TEXCOORD_0', dato('VEC2', 'uv'));
  return doc.createNode(nombre).setMesh(doc.createMesh(nombre).addPrimitive(prim));
}

// Lo más saliente de la carrocería hacia delante (lado 1) o hacia detrás (−1) a la altura y, en |x| ≤ 0,2 m
function saliente(lista, y, lado) {
  let mejor = -Infinity;
  for (const t of lista) {
    for (const x of [-0.2, -0.1, 0, 0.1, 0.2]) {
      const [a, b, c] = t.map((v) => [v.p[0] - x, v.p[1] - y, v.p[2] * lado]);
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
      if (Math.abs(area) < 1e-9) continue;
      const [u, v] = [(b[0] * c[1] - c[0] * b[1]) / area, (c[0] * a[1] - a[0] * c[1]) / area];
      if (u >= 0 && v >= 0 && u + v <= 1) mejor = Math.max(mejor, u * a[2] + v * b[2] + (1 - u - v) * c[2]);
    }
  }
  return mejor * lado;
}

const multiplica = (a, b) => Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].reduce((s, k) => s + a[k * 4 + (i % 4)] * b[Math.floor(i / 4) * 4 + k], 0));
const en = (uv, t) => uv.map((v, k) => TROZO[t][k] + Math.min(1, Math.max(0, v)) * TROZO[t][k + 2]);
const redondea = (v) => Math.round(v * 1e4) / 1e4;

await MeshoptEncoder.ready;
const paquete = await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(ORIGEN);
const raizPaquete = paquete.getRoot().listNodes().find((n) => n.getName() === 'RootNode');
const mallasDe = (nodo) => nodo.listChildren().filter((n) => n.getMesh())
  .flatMap((n) => n.getMesh().listPrimitives().map((prim) => ({ prim, matriz: n.getMatrix() })));
const imagenDe = (prim) => prim.getMaterial().getBaseColorTexture().getImage();
const rutaFicha = join(DESTINO, 'coches.json');
const ficha = JSON.parse(readFileSync(rutaFicha, 'utf8'));

for (const [id, { nodo, gira, matriculas }] of Object.entries(COCHES)) {
  const hijos = raizPaquete.listChildren();
  const cuerpo = hijos.find((n) => n.getName() === nodo);
  const [cx, , cz] = cuerpo.getTranslation();
  const ruedas = hijos.filter((n) => n.getName().startsWith('Wheel'))
    .map((n) => ({ n, t: n.getTranslation(), d: Math.hypot(n.getTranslation()[0] - cx, n.getTranslation()[2] - cz) }))
    .sort((a, b) => a.d - b.d).slice(0, 4);
  // Ejes del coche: del centro de las ruedas; el largo une las dos de un mismo lado
  const centro = [0, 2].map((k) => ruedas.reduce((s, r) => s + r.t[k], 0) / 4);
  const [a, ...otras] = ruedas;
  const lados = otras.map((r) => [r.t[0] - a.t[0], r.t[2] - a.t[2]]).sort((p, q) => Math.hypot(...p) - Math.hypot(...q));
  const angulo = -Math.atan2(lados[1][0], lados[1][1]) + (gira ? Math.PI : 0);
  const [c, s] = [Math.cos(angulo) * M, Math.sin(angulo) * M];
  const alCoche = [c, 0, -s, 0, 0, M, 0, 0, s, 0, c, 0, -(centro[0] * c + centro[1] * s), 0, -(centro[1] * c - centro[0] * s), 1];

  const doc = new Document();
  const bufer = doc.createBuffer();
  const escena = doc.createScene(id);
  const piezas = mallasDe(cuerpo).map(({ prim, matriz }) => ({ prim, lista: [...triangulos(prim, multiplica(alCoche, multiplica(cuerpo.getMatrix(), matriz)))] }));
  const pieza = (nombre) => piezas.find(({ prim }) => prim.getMaterial().getName().startsWith(nombre));
  // Centrado en el largo de la carrocería y apoyado en el suelo
  const todos = piezas.flatMap((p) => p.lista.flat());
  const extremo = (lista, k) => lista.reduce(([x, y], v) => [Math.min(x, v.p[k]), Math.max(y, v.p[k])], [Infinity, -Infinity]);
  const gomas = ruedas.map(({ n }) => mallasDe(n).flatMap(({ prim, matriz }) => [...triangulos(prim, multiplica(alCoche, multiplica(n.getMatrix(), matriz)))]));
  const [z0, z1] = extremo(todos, 2);
  const suelo = extremo(gomas.flat(2), 1)[0];
  for (const v of [...todos, ...gomas.flat(2)]) { v.p[1] -= suelo; v.p[2] -= (z0 + z1) / 2; }

  const primRueda = mallasDe(ruedas[0].n)[0].prim;
  const { imagen, esPintura } = await carroceriaSinColor(imagenDe(pieza('Body').prim));
  doc.createExtension(EXTTextureWebP).setRequired(true);
  const textura = (nombre, bytes) => doc.createTexture(nombre).setMimeType('image/webp').setImage(bytes);
  const tCuerpo = textura('carroceria', imagen);
  const tDetalles = textura('detalles', await detalles(imagenDe(primRueda), imagenDe(pieza('Optics').prim)));
  const material = (nombre, rugosidad, metal, mapa) => doc.createMaterial(nombre).setRoughnessFactor(rugosidad).setMetallicFactor(metal).setBaseColorTexture(mapa);
  const cuerpoPintado = pieza('Body').lista.filter((t) => esPintura(...[0, 1].map((k) => (t[0].uv[k] + t[1].uv[k] + t[2].uv[k]) / 3)));
  const pintado = new Set(cuerpoPintado);
  const matPieza = material('piezas', 0.35, 0, tDetalles);
  const matRueda = material('ruedas', 0.55, 0.15, tDetalles);
  const nodos = [
    malla(doc, bufer, 'carroceria', cuerpoPintado, material('pintura', 0.3, 0.3, tCuerpo)),
    malla(doc, bufer, 'resto', pieza('Body').lista.filter((t) => !pintado.has(t)), material('Interior', 0.55, 0, tCuerpo)),
    malla(doc, bufer, 'lunas', pieza('Glass').lista, doc.createMaterial('cristal').setBaseColorFactor([0.02, 0.03, 0.035, 1]).setRoughnessFactor(0.05).setMetallicFactor(0)),
  ];
  const opticas = pieza('Optics').lista;
  for (const v of opticas.flat()) v.uv = en(v.uv, 'optica');
  const placas = matriculas.flatMap((y, i) => {
    const lado = i ? -1 : 1;
    // Inclinada como la chapa y por fuera de lo que más sobresalga detrás de ella
    const alturas = [-1, -0.5, 0, 0.5, 1];
    const chapa = alturas.map((v) => saliente(pieza('Body').lista, y + v * PLACA_M[1] / 2, lado));
    const recta = alturas.map((v) => chapa[0] + ((chapa[4] - chapa[0]) * (v + 1)) / 2);
    const fuera = Math.max(...chapa.map((z, k) => (z - recta[k]) * lado)) + 0.008;
    const [abajo, arriba] = [chapa[0], chapa[4]].map((z) => z + lado * fuera);
    const n = [0, (abajo - arriba) * lado, PLACA_M[1] * lado].map((v, _, l) => v / Math.hypot(...l));
    const [q, w, e, r] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([h, v]) => ({
      p: [lado * h * PLACA_M[0] / 2, y + v * PLACA_M[1] / 2, v < 0 ? abajo : arriba], n, uv: en([(h + 1) / 2, (1 - v) / 2], 'placa') }));
    return [[q, w, e], [q, e, r]];
  });
  nodos.push(malla(doc, bufer, 'opticas', [...opticas, ...placas], matPieza));
  const datos = gomas.map((lista) => {
    const vertices = lista.flat();
    for (const v of vertices) v.uv = en(v.uv, 'rueda');
    const cajas = [0, 1, 2].map((k) => extremo(vertices, k));
    return { lista, centro: cajas.map(([x, y]) => (x + y) / 2), radio: (cajas[1][1] - cajas[1][0]) / 2, ancho: cajas[0][1] - cajas[0][0] };
  }).sort((p, q) => Math.sign(q.centro[2]) - Math.sign(p.centro[2]) || q.centro[0] - p.centro[0]);
  datos.forEach(({ lista, centro: [x, , z] }) => nodos.push(malla(doc, bufer, `rueda_${z > 0 ? 'd' : 't'}${x > 0 ? 'i' : 'd'}`, lista, matRueda)));
  for (const n of nodos) escena.addChild(n);

  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
  const salida = join(DESTINO, `${id}.glb`);
  await io.write(salida, doc);
  const [x0, x1] = extremo(todos, 0);
  ficha[id] = {
    archivo: `${id}.glb`, archivo_lejos: null, jugador: false, paquete: true,
    largo: redondea(z1 - z0), ancho: redondea(x1 - x0), alto: redondea(extremo(todos, 1)[1]), pintura: true, color_original: null,
    triangulos: piezas.reduce((t, p) => t + p.lista.length, 4) + gomas.flat().length, fuente: FUENTE, ruedas: [],
    ruedas_flota: datos.map((d) => ({ centro: d.centro.map(redondea), radio: redondea(d.radio), ancho: redondea(d.ancho), giro: 0 })),
  };
  console.log(id, ficha[id], `pintura ${cuerpoPintado.length} · ${(statSync(salida).size / 1024).toFixed(0)} KB`);
}
writeFileSync(rutaFicha, `${JSON.stringify(ficha, null, 1)}\n`);
