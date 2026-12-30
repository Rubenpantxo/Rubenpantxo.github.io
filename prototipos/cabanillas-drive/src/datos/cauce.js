// El Canal de Tauste como hueco en el terreno: dónde hay agua, a qué altura, y dónde pasa un puente por encima.
// El MDT no trae ni lo uno ni lo otro: rellena el cauce con las orillas, y en los puentes unas veces pone el
// tablero como si fuera tierra maciza (Camino del Raso) y otras lo quita (final de San Roque).
// Orillas y agua: src/datos/canalTauste.js (ortofoto y láser). Puentes: src/datos/puentesCanal.js.
import { CANAL_TAUSTE } from './canalTauste.js';
import { PUENTE, PUENTES } from './puentesCanal.js';

const CELDA_M = 8;
const ALCANCE_M = 5;          // hasta esta distancia de la orilla se sabe cuánto falta para el agua
const FONDO_M = 0.35;         // el fondo, por debajo del agua
const TALUD_M = 1.4;          // junto a la orilla el fondo sube, para que se pueda salir andando…
const TALUD_SUBE = 0.6;       // …esto por metro (la pared que se ve es vertical)
const ORILLA_M = 2.5;         // franja de tierra junto al agua que nunca queda más baja que ella
const SOBRE_AGUA_M = 0.12;
const ENTRADA_M = 2.5;        // a la entrada y a la salida del puente, la calle se une a su altura
const MARGEN_REJILLA_M = 1.45;   // las celdas del terreno (1 m) que pisa el tablero, enteras a su altura

const recorta = (v, a, b) => Math.min(b, Math.max(a, v));
const suave = (t) => { const k = recorta(t, 0, 1); return k * k * (3 - 2 * k); };

// --- Agua
// Cada tramo entre dos secciones: centro y media anchura (vector hacia la orilla derecha) en sus extremos
const TRAMOS = CANAL_TAUSTE.slice(1).map((b, i) => {
  const a = CANAL_TAUSTE[i];
  const medio = (s) => ({ x: (s[0] + s[2]) / 2, z: (s[1] + s[3]) / 2, hx: (s[2] - s[0]) / 2, hz: (s[3] - s[1]) / 2, nivel: s[4] });
  return { a: medio(a), b: medio(b) };
});
const celdas = new Map();
const clave = (i, j) => (i + 4096) * 8192 + j + 4096;
TRAMOS.forEach((t) => {
  const xs = [t.a, t.b].flatMap((s) => [s.x - s.hx, s.x + s.hx]);
  const zs = [t.a, t.b].flatMap((s) => [s.z - s.hz, s.z + s.hz]);
  for (let i = Math.floor((Math.min(...xs) - ALCANCE_M) / CELDA_M); i <= Math.floor((Math.max(...xs) + ALCANCE_M) / CELDA_M); i++) {
    for (let j = Math.floor((Math.min(...zs) - ALCANCE_M) / CELDA_M); j <= Math.floor((Math.max(...zs) + ALCANCE_M) / CELDA_M); j++) {
      const k = clave(i, j);
      if (!celdas.has(k)) celdas.set(k, []);
      celdas.get(k).push(t);
    }
  }
});
const cercaDelCanal = (x, z) => celdas.get(clave(Math.floor(x / CELDA_M), Math.floor(z / CELDA_M)));

// Distancia a la orilla (negativa, dentro del agua) y altura del agua a la altura de (x, z). null, lejos
export function situaEnCanal(x, z) {
  let mejor = null;
  for (const { a, b } of cercaDelCanal(x, z) ?? []) {
    // u: a qué altura del tramo queda el punto, siguiendo el abanico entre las dos secciones
    let u = 0.5;
    for (let k = 0; k < 5; k++) {
      const cx = a.x + (b.x - a.x) * u; const cz = a.z + (b.z - a.z) * u;
      const hx = a.hx + (b.hx - a.hx) * u; const hz = a.hz + (b.hz - a.hz) * u;
      const f = (x - cx) * hz - (z - cz) * hx;
      const d = -(b.x - a.x) * hz + (x - cx) * (b.hz - a.hz) + (b.z - a.z) * hx - (z - cz) * (b.hx - a.hx);
      if (Math.abs(d) < 1e-9) break;
      u = recorta(u - f / d, -1, 2);
    }
    if (u < -1e-4 || u > 1 + 1e-4) continue;
    const hx = a.hx + (b.hx - a.hx) * u; const hz = a.hz + (b.hz - a.hz) * u;
    const ancho = Math.hypot(hx, hz);
    const lateral = ((x - a.x - (b.x - a.x) * u) * hx + (z - a.z - (b.z - a.z) * u) * hz) / ancho;
    const orilla = Math.abs(lateral) - ancho;
    if (orilla > ALCANCE_M || (mejor && mejor.orilla <= orilla)) continue;
    mejor = { orilla, nivel: a.nivel + (b.nivel - a.nivel) * u };
  }
  return mejor;
}

// --- Puentes
// s: metros a lo largo de la calle desde el centro del tablero; l: hacia un lado
const enPuente = (p, x, z) => {
  const dx = x - p.centro[0]; const dz = z - p.centro[1];
  return { s: dx * p.eje[0] + dz * p.eje[1], l: dx * -p.eje[1] + dz * p.eje[0] };
};
export const puntoDelPuente = (p, s, l) => [p.centro[0] + p.eje[0] * s - p.eje[1] * l, p.centro[1] + p.eje[1] * s + p.eje[0] * l];

const puentes = PUENTES.map((p) => {
  // Dónde pisa cada orilla: lo más lejos que llega el agua por debajo, de canto a canto
  const hasta = (signo) => {
    let lejos = 0;
    for (const l of [-p.ancho / 2, 0, p.ancho / 2]) {
      let s = 0;
      while (s < 15 && (situaEnCanal(...puntoDelPuente(p, s * signo, l))?.orilla ?? 1) < 0) s += 0.1;
      lejos = Math.max(lejos, s);
    }
    return signo * (lejos + PUENTE.apoyoM);
  };
  return { ...p, medio: p.ancho / 2, desde: hasta(-1), hasta: hasta(1), y0: 0, y1: 0 };
});
export const puentesDelCanal = () => puentes;
export const alturaTablero = (p, s) => p.y0 + ((p.y1 - p.y0) * (s - p.desde)) / (p.hasta - p.desde);

// Puente más cercano a menos de «margen» de los cantos y de las entradas
function puenteEn(x, z, margen) {
  for (const p of puentes) {
    const { s, l } = enPuente(p, x, z);
    if (Math.abs(l) <= p.medio + margen && s >= p.desde - margen && s <= p.hasta + margen) return { p, s, l };
  }
  return null;
}

// ¿Falta aquí el terreno? < 0: agua a cielo abierto; 0: el borde; > 0: tierra o tablero
export function bordeDelHueco(x, z) {
  const sitio = situaEnCanal(x, z);
  if (!sitio) return ALCANCE_M;
  const enc = sitio.orilla < 1 ? puenteEn(x, z, 6) : null;
  return enc ? Math.max(sitio.orilla, enc.p.medio - Math.abs(enc.l)) : sitio.orilla;
}
export const bajoTablero = (x, z, margen = 0) => Boolean(puenteEn(x, z, margen));
// ¿Agua a cielo abierto en (x, z)?
export const hayAgua = (x, z, margen = 0) => bordeDelHueco(x, z) < margen;
// Alrededor de un puente que en la foto no tiene acera
export const sinAceraEnPuente = (x, z) => {
  const enc = puenteEn(x, z, 3);
  return Boolean(enc?.p.sinAcera && enc.s > enc.p.desde - 0.5 && enc.s < enc.p.hasta + 0.5);
};

// Altura corregida de un punto del suelo que estaba a h. rejilla: es un nodo de las alturas (física), que
// necesita el tablero entero en sus celdas y el fondo bajo el agua; si no, un vértice de la malla
export function alturaCorregida(x, z, h, rejilla = false) {
  const sitio = situaEnCanal(x, z);
  const enc = puenteEn(x, z, ENTRADA_M);
  if (enc) {
    const { p, s, l } = enc;
    const fuera = Math.abs(l) - p.medio;
    if (fuera <= 0.02 || (rejilla && sitio?.orilla < 0.5 && fuera < MARGEN_REJILLA_M)) {
      const entrada = Math.max(p.desde - s, s - p.hasta, 0) / ENTRADA_M;
      const y = alturaTablero(p, s);
      return y + (h - y) * suave(entrada);
    }
  }
  if (!sitio) return h;
  if (sitio.orilla < 0) return rejilla ? Math.min(h, sitio.nivel - FONDO_M + Math.max(0, sitio.orilla + TALUD_M) * TALUD_SUBE) : h;
  return sitio.orilla < ORILLA_M ? Math.max(h, sitio.nivel + SOBRE_AGUA_M) : h;
}

// Alturas del terreno (física y todo lo que se apoya en el suelo), antes de que nadie las use
export function corrigeCauce(terreno) {
  for (const p of puentes) {
    const en = (s) => [-0.3, 0, 0.3].reduce((t, k) => t + terreno.alturaEn(...puntoDelPuente(p, s, k * p.ancho)), 0) / 3;
    p.y0 = en(p.desde);
    p.y1 = en(p.hasta);
  }
  const { filas, columnas, paso_m: paso, vertice_0: v0 } = terreno.meta;
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < columnas; c++) {
      const x = v0.x + c * paso; const z = v0.z + f * paso;
      if (!cercaDelCanal(x, z)) continue;
      const i = f * columnas + c;
      terreno.alturas[i] = alturaCorregida(x, z, terreno.alturas[i], true);
    }
  }
}
export const cercaDelCauce = (x, z) => Boolean(cercaDelCanal(x, z));
