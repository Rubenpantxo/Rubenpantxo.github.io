// Compresión BC7 (modo 6) en el navegador, para ordenador: 8 bits por píxel en vez de 32, con dos colores
// RGBA de 8 bits y 16 pasos entre ellos por bloque, así que los degradados no se escalonan. Sin three:
// corre en un proceso aparte (compactaAparte.js).
const PESOS = [0, 4, 9, 13, 17, 21, 26, 30, 34, 38, 43, 47, 51, 55, 60, 64];

// Los niveles se promedian con la luz (lineal), como hace la gráfica con las texturas sRGB
const A_LINEAL = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const A_SRGB = new Uint8Array(4096).map((_, i) => { const c = i / 4095; return Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)); });

const IGUAL = new Float32Array(256).map((_, i) => i / 255);     // máscaras: valores, no colores

// Mitad de una imagen RGBA (o casi la mitad, si mide impar). El color pesa según su opacidad
function mitad({ datos, ancho, alto }, lineal) {
  const a2 = Math.max(1, ancho >> 1);
  const h2 = Math.max(1, alto >> 1);
  const sale = new Uint8ClampedArray(a2 * h2 * 4);
  const luz = lineal ? IGUAL : A_LINEAL;
  const dx = ancho > 1 ? 4 : 0;
  const dy = alto > 1 ? ancho * 4 : 0;
  for (let y = 0; y < h2; y++) {
    for (let x = 0; x < a2; x++) {
      const o = (y * a2 + x) * 4;
      const p = ((alto > 1 ? y * 2 : 0) * ancho + (ancho > 1 ? x * 2 : 0)) * 4;
      const q = [p, p + dx, p + dy, p + dx + dy];
      let r = 0; let g = 0; let b = 0; let a = 0;
      for (const i of q) {
        const w = datos[i + 3];
        a += w; r += luz[datos[i]] * w; g += luz[datos[i + 1]] * w; b += luz[datos[i + 2]] * w;
      }
      if (lineal && a > 0) {
        sale[o] = r * 255 / a; sale[o + 1] = g * 255 / a; sale[o + 2] = b * 255 / a;
      } else if (a > 0) {
        const f = 4095 / a;
        sale[o] = A_SRGB[(r * f + 0.5) | 0]; sale[o + 1] = A_SRGB[(g * f + 0.5) | 0]; sale[o + 2] = A_SRGB[(b * f + 0.5) | 0];
      }
      sale[o + 3] = a / 4;
    }
  }
  return { datos: sale, ancho: a2, alto: h2 };
}

const px = new Float32Array(64);                     // el bloque de 4 × 4, RGBA
const media = new Float32Array(4);
const eje = new Float32Array(4);
const e0 = new Float32Array(4);
const e1 = new Float32Array(4);
const q0 = new Int32Array(4);
const q1 = new Int32Array(4);
const pasos = new Int32Array(16);
let bit = 0;

function mete(sale, o, valor, bits) {
  for (let i = 0; i < bits; i++, bit++) if ((valor >> i) & 1) sale[o + (bit >> 3)] |= 1 << (bit & 7);
}

// Extremos a 7 bits + 1 compartido por los cuatro canales (1 si el bloque es opaco: 255 exacto)
function cuantiza(e, q, opaco) {
  let mejor = 0; let error = Infinity;
  for (let p = opaco ? 1 : 0; p < 2; p++) {
    let d = 0;
    for (let k = 0; k < 4; k++) { const v = Math.max(0, Math.min(127, Math.round((e[k] - p) / 2))) * 2 + p; d += (v - e[k]) ** 2; }
    if (d < error) { error = d; mejor = p; }
  }
  for (let k = 0; k < 4; k++) q[k] = Math.max(0, Math.min(127, Math.round((e[k] - mejor) / 2))) * 2 + mejor;
}

// A qué paso entre q0 y q1 cae cada píxel
function reparte() {
  let largo = 0;
  for (let k = 0; k < 4; k++) largo += (q1[k] - q0[k]) ** 2;
  for (let i = 0; i < 16; i++) {
    let t = 0;
    for (let k = 0; k < 4; k++) t += (px[i * 4 + k] - q0[k]) * (q1[k] - q0[k]);
    pasos[i] = largo ? Math.max(0, Math.min(15, Math.round((t / largo) * 15))) : 0;
  }
}

function bloque(sale, o) {
  media.fill(0);
  let opaco = true;
  for (let i = 0; i < 64; i++) media[i & 3] += px[i] / 16;
  for (let i = 3; i < 64; i += 4) if (px[i] !== 255) opaco = false;
  // Dirección en la que más varía el color (unas vueltas de potencia sobre la covarianza)
  eje.fill(0);
  let mayor = -1;
  for (let i = 0; i < 16; i++) {
    let d = 0;
    for (let k = 0; k < 4; k++) d += (px[i * 4 + k] - media[k]) ** 2;
    if (d > mayor) { mayor = d; for (let k = 0; k < 4; k++) eje[k] = px[i * 4 + k] - media[k]; }
  }
  for (let vuelta = 0; vuelta < 3 && mayor > 0; vuelta++) {
    let a = 0; let b = 0; let c = 0; let d = 0;
    for (let i = 0; i < 64; i += 4) {
      const r = px[i] - media[0]; const g = px[i + 1] - media[1]; const z = px[i + 2] - media[2]; const w = px[i + 3] - media[3];
      const t = r * eje[0] + g * eje[1] + z * eje[2] + w * eje[3];
      a += t * r; b += t * g; c += t * z; d += t * w;
    }
    const l = Math.hypot(a, b, c, d) || 1;
    eje[0] = a / l; eje[1] = b / l; eje[2] = c / l; eje[3] = d / l;
  }
  let menos = 0; let mas = 0;
  if (mayor > 0) {
    menos = Infinity; mas = -Infinity;
    for (let i = 0; i < 64; i += 4) {
      const t = (px[i] - media[0]) * eje[0] + (px[i + 1] - media[1]) * eje[1] + (px[i + 2] - media[2]) * eje[2] + (px[i + 3] - media[3]) * eje[3];
      if (t < menos) menos = t; if (t > mas) mas = t;
    }
  }
  for (let k = 0; k < 4; k++) { e0[k] = media[k] + eje[k] * menos; e1[k] = media[k] + eje[k] * mas; }
  cuantiza(e0, q0, opaco); cuantiza(e1, q1, opaco);
  reparte();
  // Un ajuste por mínimos cuadrados con el reparto hecho
  let aa = 0; let ab = 0; let bb = 0;
  for (let i = 0; i < 16; i++) { const t = PESOS[pasos[i]] / 64; aa += (1 - t) ** 2; ab += (1 - t) * t; bb += t * t; }
  const det = aa * bb - ab * ab;
  if (det > 1e-3) {
    for (let k = 0; k < 4; k++) {
      let x = 0; let y = 0;
      for (let i = 0; i < 16; i++) { const t = PESOS[pasos[i]] / 64; x += (1 - t) * px[i * 4 + k]; y += t * px[i * 4 + k]; }
      e0[k] = Math.max(0, Math.min(255, (x * bb - y * ab) / det));
      e1[k] = Math.max(0, Math.min(255, (y * aa - x * ab) / det));
    }
    cuantiza(e0, q0, opaco); cuantiza(e1, q1, opaco);
    reparte();
  }
  // El primer píxel guarda un bit menos: su paso tiene que ser menor que 8
  const gira = pasos[0] > 7;
  const [a, b] = gira ? [q1, q0] : [q0, q1];
  bit = 0;
  mete(sale, o, 64, 7);
  for (let k = 0; k < 4; k++) { mete(sale, o, a[k] >> 1, 7); mete(sale, o, b[k] >> 1, 7); }
  mete(sale, o, a[0] & 1, 1); mete(sale, o, b[0] & 1, 1);
  for (let i = 0; i < 16; i++) mete(sale, o, gira ? 15 - pasos[i] : pasos[i], i ? 4 : 3);
}

// Imagen RGBA → [{ data, width, height }], de mayor a menor
export function comprimeBC7(datos, ancho, alto, lineal = false) {
  const niveles = [];
  for (let n = { datos, ancho, alto }; ; n = mitad(n, lineal)) {
    const bx = Math.ceil(n.ancho / 4); const by = Math.ceil(n.alto / 4);
    const data = new Uint8Array(bx * by * 16);
    for (let y = 0; y < by; y++) {
      for (let x = 0; x < bx; x++) {
        let r = 0; let g = 0; let b = 0; let a = 0;
        for (let i = 0; i < 16; i++) {
          const p = (Math.min(n.alto - 1, y * 4 + (i >> 2)) * n.ancho + Math.min(n.ancho - 1, x * 4 + (i & 3))) * 4;
          const w = n.datos[p + 3];
          px[i * 4] = n.datos[p]; px[i * 4 + 1] = n.datos[p + 1]; px[i * 4 + 2] = n.datos[p + 2]; px[i * 4 + 3] = w;
          r += px[i * 4] * w; g += px[i * 4 + 1] * w; b += px[i * 4 + 2] * w; a += w;
        }
        // Lo transparente del todo toma el color de sus vecinos: si no, asoma un borde oscuro
        if (a > 0 && a < 4080) for (let i = 0; i < 64; i += 4) if (px[i + 3] === 0) { px[i] = r / a; px[i + 1] = g / a; px[i + 2] = b / a; }
        bloque(data, (y * bx + x) * 16);
      }
    }
    niveles.push({ data, width: n.ancho, height: n.alto });
    if (n.ancho === 1 && n.alto === 1) return niveles;
  }
}
