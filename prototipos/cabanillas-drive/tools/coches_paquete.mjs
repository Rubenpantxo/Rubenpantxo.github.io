// Coches del paquete «Generic passenger car pack» de Comrade1280 (Sketchfab, CC BY 4.0) → un .glb por coche en
// public/assets/coches/, más su ficha en coches.json. Cada uno queda en metros, centrado, mirando a +Z, con
// las ruedas sueltas. Las texturas son comunes, para gastar poca memoria: las carrocerías van sin color (las
// tiñe el juego), así que en cada paquete_cuerpos_N.webp caben tres, una por canal; y las ruedas, los faros
// y las matrículas de todos, en paquete_detalles_N.webp. Las pone src/escena/coches.js (coches.json: «texturas»).
// Lee data/raw/coches/paquete/ (el .zip de Sketchfab en formato glTF, descomprimido).
// Uso: node tools/coches_paquete.mjs   (después de npm run coches, que rehace coches.json)
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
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
  utilitario: { nodo: 'Hatchback Body', gira: true, matriculas: [0.56, 0.62] },
  cupe: { nodo: 'Coupe Body', gira: true, matriculas: [0.44, 0.66] },
  berlina: { nodo: 'Sedan Body', gira: false, matriculas: [0.48, 0.74] },
  familiar: { nodo: 'Wagon Body', gira: true, matriculas: [0.48, 0.74] },
  monovolumen: { nodo: 'minivan body', gira: false, matriculas: [0.5, 0.86] },
  suv: { nodo: 'SUV Body', gira: false, matriculas: [0.64, 0.98] },
  todoterreno: { nodo: 'Offroad Body', gira: true, matriculas: [0.56, 0.56] },
  pickup: { nodo: 'Pickup Body', gira: false, matriculas: [0.64, 0.62] },
};

// Cada textura de detalles: cuatro cuadros (ruedas o faros) y, debajo, dos matrículas
const ALTO_CUADRO = 0.44;
const cuadro = (i) => [(i % 2) * 0.5, Math.floor(i / 2) * ALTO_CUADRO, 0.5, ALTO_CUADRO];
const PLACA_M = [0.52, 0.113];
const PLACAS = ['0000 BBB', '0000 BBC', '0000 BBD', '0000 BBF'];       // inventadas
const trozoPlaca = (i) => [(i % 2) * 0.5, 0.885, 0.496, 0.108];

const suave = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// La pintura del original pasa a un gris claro que conserva las sombras pintadas. Dónde hay pintura lo dice el
// mapa de metal y rugosidad, que la lleva siempre con el mismo valor
async function carroceriaSinColor(imagen, brillo) {
  const { data, info } = await sharp(imagen).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const mapa = await sharp(brillo).removeAlpha().toColourspace('srgb').resize(width, height, { kernel: 'nearest' }).raw().toBuffer();
  const pinta = (i) => mapa[i * 3] > 230 && mapa[i * 3 + 1] < 50 && mapa[i * 3 + 2] < 20;
  const claro = (i) => Math.max(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]);
  const cuenta = new Uint32Array(256);
  let total = 0;
  for (let i = 0; i < width * height; i++) if (pinta(i) && claro(i) > 16) { cuenta[claro(i)]++; total++; }
  let tope = 0;
  for (let suma = 0; suma < total * 0.9; tope++) suma += cuenta[tope];
  const gris = Buffer.alloc(width * height);
  for (let i = 0; i < gris.length; i++) {
    const luz = Math.min(1, claro(i) / tope);
    const pintura = pinta(i) ? suave(luz, 0.08, 0.3) : 0;
    gris[i] = Math.round(claro(i) + (255 * (0.4 + 0.6 * luz) - claro(i)) * pintura);
  }
  return {
    gris: await sharp(gris, { raw: { width, height, channels: 1 } }).resize(LADO, LADO).toColourspace('b-w').raw().toBuffer(),
    esPintura: (u, v) => {
      const x = Math.min(width - 1, Math.max(0, Math.floor(u * width)));
      const y = Math.min(height - 1, Math.max(0, Math.floor(v * height)));
      return pinta(y * width + x);
    },
  };
}

const placa = (w, h, texto) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 520 113" preserveAspectRatio="none">
  <rect width="520" height="113" fill="#111"/><rect x="4" y="4" width="512" height="105" rx="8" fill="#ecece8"/>
  <rect x="4" y="4" width="46" height="105" rx="8" fill="#0b3b94"/>
  <circle cx="27" cy="34" r="13" fill="none" stroke="#f5cf1b" stroke-width="4" stroke-dasharray="3 3.8"/>
  <text x="27" y="94" font-family="sans-serif" font-weight="bold" font-size="30" fill="#fff" text-anchor="middle">E</text>
  <text x="283" y="86" font-family="sans-serif" font-weight="bold" font-size="84" fill="#15151a" text-anchor="middle" textLength="430" lengthAdjust="spacingAndGlyphs">${texto}</text></svg>`);

async function hojaDetalles(imagenes, placas) {
  const px = (t) => t.map((v) => Math.round(v * LADO));
  const capas = [];
  for (const [i, imagen] of imagenes.entries()) {
    const [left, top, w, h] = px(cuadro(i));
    capas.push({ input: await sharp(imagen).removeAlpha().resize(w, h, { fit: 'fill' }).toBuffer(), left, top });
  }
  for (const [i, texto] of placas.entries()) {
    const [left, top, w, h] = px(trozoPlaca(i));
    capas.push({ input: await sharp(placa(w, h, texto)).png().toBuffer(), left, top });
  }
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
  if (material.getName() !== 'cristal') prim.setAttribute('TEXCOORD_0', dato('VEC2', 'uv'));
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
const en = (uv, t) => uv.map((v, k) => t[k] + Math.min(1, Math.max(0, v)) * t[k + 2]);
const redondea = (v) => Math.round(v * 1e4) / 1e4;

await MeshoptEncoder.ready;
const paquete = await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(ORIGEN);
const raizPaquete = paquete.getRoot().listNodes().find((n) => n.getName() === 'RootNode');
const mallasDe = (nodo) => nodo.listChildren().filter((n) => n.getMesh())
  .flatMap((n) => n.getMesh().listPrimitives().map((prim) => ({ prim, matriz: n.getMatrix() })));
const imagenDe = (prim) => prim.getMaterial().getBaseColorTexture().getImage();
const primRuedaDe = (n) => mallasDe(n).find(({ prim }) => prim.getMaterial().getName().startsWith('Whee')).prim;

const rutaFicha = join(DESTINO, 'coches.json');
const ficha = JSON.parse(readFileSync(rutaFicha, 'utf8'));

// Hojas de detalles: la primera imagen son los faros y luces, comunes a todos; el resto, las ruedas distintas
const imagenes = [];
const indiceDe = (imagen) => {
  let i = imagenes.findIndex((otra) => Buffer.compare(otra, imagen) === 0);
  if (i < 0) i = imagenes.push(imagen) - 1;
  return i;
};
const enHoja = (i) => ({ hoja: Math.floor(i / 4), trozo: cuadro(i % 4) });
const cuerpos = [];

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

  const faros = enHoja(indiceDe(imagenDe(pieza('Optics').prim)));
  const rueda = enHoja(indiceDe(imagenDe(primRuedaDe(ruedas[0].n))));
  const cuerpoPrim = pieza('Body').prim;
  const { gris, esPintura } = await carroceriaSinColor(imagenDe(cuerpoPrim), cuerpoPrim.getMaterial().getMetallicRoughnessTexture().getImage());
  const numero = cuerpos.push(gris) - 1;
  const material = (nombre, rugosidad, metal) => doc.createMaterial(nombre).setRoughnessFactor(rugosidad).setMetallicFactor(metal);
  const cuerpoPintado = pieza('Body').lista.filter((t) => esPintura(...[0, 1].map((k) => (t[0].uv[k] + t[1].uv[k] + t[2].uv[k]) / 3)));
  const pintado = new Set(cuerpoPintado);
  const matPieza = material(`detalles_${faros.hoja}`, 0.35, 0);
  const matRueda = material(`detalles_${rueda.hoja}_rueda`, 0.55, 0.15);
  const nodos = [
    malla(doc, bufer, 'carroceria', cuerpoPintado, material('pintura', 0.3, 0.3)),
    malla(doc, bufer, 'resto', pieza('Body').lista.filter((t) => !pintado.has(t)), material('Interior', 0.55, 0)),
    malla(doc, bufer, 'lunas', pieza('Glass').lista, doc.createMaterial('cristal').setBaseColorFactor([0.02, 0.03, 0.035, 1]).setRoughnessFactor(0.05).setMetallicFactor(0)),
  ];
  const opticas = pieza('Optics').lista;
  for (const v of opticas.flat()) v.uv = en(v.uv, faros.trozo);
  const placas = matriculas.flatMap((y, i) => {
    const lado = i ? -1 : 1;
    // Inclinada como la chapa y por fuera de lo que más sobresalga detrás de ella
    const alturas = Array.from({ length: 13 }, (_, k) => k / 6 - 1);
    const chapa = alturas.map((v) => saliente(pieza('Body').lista, y + v * PLACA_M[1] / 2, lado));
    const recta = alturas.map((v) => chapa[0] + ((chapa.at(-1) - chapa[0]) * (v + 1)) / 2);
    const fuera = Math.max(...chapa.map((z, k) => (z - recta[k]) * lado)) + 0.008;
    const [abajo, arriba] = [chapa[0], chapa.at(-1)].map((z) => z + lado * fuera);
    const n = [0, (abajo - arriba) * lado, PLACA_M[1] * lado].map((v, _, l) => v / Math.hypot(...l));
    const [q, w, e, r] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([h, v]) => ({
      p: [lado * h * PLACA_M[0] / 2, y + v * PLACA_M[1] / 2, v < 0 ? abajo : arriba], n, uv: en([(h + 1) / 2, (1 - v) / 2], trozoPlaca(numero)) }));
    return [[q, w, e], [q, e, r]];
  });
  nodos.push(malla(doc, bufer, 'opticas', [...opticas, ...placas], matPieza));
  const datos = gomas.map((lista) => {
    const vertices = lista.flat();
    for (const v of vertices) v.uv = en(v.uv, rueda.trozo);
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
    texturas: { cuerpo: `paquete_cuerpos_${Math.floor(numero / 3)}.webp`, canal: (numero % 3) + 1, detalles: [] },
    ruedas_flota: datos.map((d) => ({ centro: d.centro.map(redondea), radio: redondea(d.radio), ancho: redondea(d.ancho), giro: 0 })),
  };
  console.log(id, ficha[id], `pintura ${cuerpoPintado.length} · ${(statSync(salida).size / 1024).toFixed(0)} KB`);
}

const hojas = Math.ceil(imagenes.length / 4);
for (let h = 0; h < hojas; h++) {
  writeFileSync(join(DESTINO, `paquete_detalles_${h}.webp`), await hojaDetalles(imagenes.slice(h * 4, h * 4 + 4), PLACAS.slice(h * 2, h * 2 + 2)));
}
for (const id of Object.keys(COCHES)) ficha[id].texturas.detalles = Array.from({ length: hojas }, (_, h) => `paquete_detalles_${h}.webp`);
for (let h = 0; h * 3 < cuerpos.length; h++) {
  const junto = Buffer.alloc(LADO * LADO * 3);
  cuerpos.slice(h * 3, h * 3 + 3).forEach((gris, canal) => { for (let i = 0; i < gris.length; i++) junto[i * 3 + canal] = gris[i]; });
  // Sin pérdida: la compresión normal mezclaría los canales
  await sharp(junto, { raw: { width: LADO, height: LADO, channels: 3 } }).webp({ nearLossless: true, quality: 60 }).toFile(join(DESTINO, `paquete_cuerpos_${h}.webp`));
}
writeFileSync(rutaFicha, `${JSON.stringify(ficha, null, 1)}\n`);
