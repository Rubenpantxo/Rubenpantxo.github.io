// Compresión en el navegador de las texturas que el juego pinta al cargar: BC1 (ordenador) o ETC2 en su
// modo ETC1 (móvil), 4 bits por píxel en vez de 32. Codificador rápido, pensado para revoques, piedra y
// madera: no busca el mejor bloque posible, solo uno bueno. Sin three: también corre en un proceso aparte.

// Imagen RGBA cuadrada (lado potencia de 2) → sus niveles, cada uno la mitad: [{ datos, lado }]
function niveles(rgba, lado) {
  const lista = [{ datos: rgba, lado }];
  while (lado > 1) {
    const antes = lista.at(-1).datos;
    const mitad = lado / 2;
    const datos = new Uint8Array(mitad * mitad * 4);
    for (let y = 0; y < mitad; y++) {
      for (let x = 0; x < mitad; x++) {
        const o = (y * mitad + x) * 4;
        const a = (y * 2 * lado + x * 2) * 4;
        const b = a + lado * 4;
        for (let k = 0; k < 3; k++) datos[o + k] = (antes[a + k] + antes[a + 4 + k] + antes[b + k] + antes[b + 4 + k] + 2) >> 2;
      }
    }
    lista.push({ datos, lado: mitad });
    lado = mitad;
  }
  return lista;
}

const px = new Int32Array(48);                       // el bloque de 4 × 4, por filas

// --- BC1: extremos en la caja de colores del bloque, por la diagonal que siguen
function bloqueBC1(sale, o) {
  let r0 = 255; let g0 = 255; let b0 = 255; let r1 = 0; let g1 = 0; let b1 = 0;
  let mr = 0; let mg = 0; let mb = 0;
  for (let i = 0; i < 48; i += 3) {
    const r = px[i]; const g = px[i + 1]; const b = px[i + 2];
    mr += r; mg += g; mb += b;
    if (r < r0) r0 = r; if (r > r1) r1 = r;
    if (g < g0) g0 = g; if (g > g1) g1 = g;
    if (b < b0) b0 = b; if (b > b1) b1 = b;
  }
  mr >>= 4; mg >>= 4; mb >>= 4;
  let rg = 0; let bg = 0;
  for (let i = 0; i < 48; i += 3) {
    const g = px[i + 1] - mg;
    rg += (px[i] - mr) * g; bg += (px[i + 2] - mb) * g;
  }
  if (rg < 0) { const t = r0; r0 = r1; r1 = t; }
  if (bg < 0) { const t = b0; b0 = b1; b1 = t; }
  // Un poco hacia dentro: los colores intermedios caen mejor
  const ir = (r1 - r0) / 16; const ig = (g1 - g0) / 16; const ib = (b1 - b0) / 16;
  const a565 = (r, g, b) => (Math.round(r * 31 / 255) << 11) | (Math.round(g * 63 / 255) << 5) | Math.round(b * 31 / 255);
  let c0 = a565(r1 - ir, g1 - ig, b1 - ib);
  let c1 = a565(r0 + ir, g0 + ig, b0 + ib);
  if (c0 < c1) { const t = c0; c0 = c1; c1 = t; }
  let bits = 0;
  if (c0 !== c1) {
    const R = (c) => ((c >> 11) * 255) / 31; const G = (c) => (((c >> 5) & 63) * 255) / 63; const B = (c) => ((c & 31) * 255) / 31;
    const dr = R(c0) - R(c1); const dg = G(c0) - G(c1); const db = B(c0) - B(c1);
    const escala = 3 / (dr * dr + dg * dg + db * db);
    const base = R(c1) * dr + G(c1) * dg + B(c1) * db;
    for (let i = 15; i >= 0; i--) {
      const t = (px[i * 3] * dr + px[i * 3 + 1] * dg + px[i * 3 + 2] * db - base) * escala;
      bits = (bits << 2) | (t > 2.5 ? 0 : t > 1.5 ? 2 : t > 0.5 ? 3 : 1);
    }
  }
  sale[o] = c0; sale[o + 1] = c0 >> 8; sale[o + 2] = c1; sale[o + 3] = c1 >> 8;
  sale[o + 4] = bits; sale[o + 5] = bits >> 8; sale[o + 6] = bits >> 16; sale[o + 7] = bits >>> 24;
}

// --- ETC1: cada mitad del bloque, un color y una tabla de aclarado
const TABLAS = [[2, 8], [5, 17], [9, 29], [13, 42], [18, 60], [24, 80], [33, 106], [47, 183]];
const MITAD = [0, 1].map((vuelta) => [0, 1].map((m) => {
  const lista = [];
  for (let i = 0; i < 16; i++) if ((vuelta ? i >> 3 : (i & 3) >> 1) === m) lista.push(i);
  return lista;
}));
const base = new Int32Array(6);
const elegido = [{ error: 0, tabla: 0, alto: 0, bajo: 0 }, { error: 0, tabla: 0, alto: 0, bajo: 0 }];

// La mejor tabla para una mitad con el color (r, g, b). Deja en «sale» los bits de sus píxeles
function mideMitad(lista, r, g, b, sale) {
  let mayor = 0;
  for (const i of lista) {
    const d = Math.abs(px[i * 3] - r + px[i * 3 + 1] - g + px[i * 3 + 2] - b) / 3;
    if (d > mayor) mayor = d;
  }
  let t0 = 0;
  while (t0 < 7 && TABLAS[t0][1] < mayor) t0++;
  sale.error = Infinity;
  for (let t = Math.max(0, t0 - 2); t <= t0; t++) {
    const [corto, largo] = TABLAS[t];
    let error = 0; let alto = 0; let bajo = 0;
    for (const i of lista) {
      const dr = px[i * 3] - r; const dg = px[i * 3 + 1] - g; const db = px[i * 3 + 2] - b;
      const d = (dr + dg + db) / 3;
      const lejos = Math.abs(d) * 2 > corto + largo;
      const m = d < 0 ? (lejos ? -largo : -corto) : (lejos ? largo : corto);
      const er = dr - m; const eg = dg - m; const eb = db - m;
      error += er * er + eg * eg + eb * eb;
      const bit = 1 << ((i & 3) * 4 + (i >> 2));     // ETC cuenta los píxeles por columnas
      if (d < 0) alto |= bit;
      if (lejos) bajo |= bit;
    }
    if (error < sale.error) { sale.error = error; sale.tabla = t; sale.alto = alto; sale.bajo = bajo; }
  }
}

const prueba = new Uint8Array(8);
function bloqueETC(sale, o) {
  let mejor = Infinity;
  for (let vuelta = 0; vuelta < 2; vuelta++) {
    for (let m = 0; m < 2; m++) {
      let r = 0; let g = 0; let b = 0;
      for (const i of MITAD[vuelta][m]) { r += px[i * 3]; g += px[i * 3 + 1]; b += px[i * 3 + 2]; }
      base[m * 3] = r / 8; base[m * 3 + 1] = g / 8; base[m * 3 + 2] = b / 8;
    }
    // Los dos colores con 5 bits si se parecen; si no, con 4
    let parecidos = true;
    for (let k = 0; k < 3; k++) {
      const d = Math.round((base[3 + k] * 31) / 255) - Math.round((base[k] * 31) / 255);
      if (d < -4 || d > 3) parecidos = false;
    }
    for (let k = 0; k < 3; k++) {
      if (parecidos) {
        const a = Math.round((base[k] * 31) / 255); const c = Math.round((base[3 + k] * 31) / 255);
        prueba[k] = (a << 3) | ((c - a) & 7);
        base[k] = (a << 3) | (a >> 2); base[3 + k] = (c << 3) | (c >> 2);
      } else {
        const a = Math.round(base[k] / 17); const c = Math.round(base[3 + k] / 17);
        prueba[k] = (a << 4) | c;
        base[k] = a * 17; base[3 + k] = c * 17;
      }
    }
    const [e0, e1] = elegido;
    mideMitad(MITAD[vuelta][0], base[0], base[1], base[2], e0);
    mideMitad(MITAD[vuelta][1], base[3], base[4], base[5], e1);
    if (e0.error + e1.error >= mejor) continue;
    mejor = e0.error + e1.error;
    prueba[3] = (e0.tabla << 5) | (e1.tabla << 2) | (parecidos ? 2 : 0) | vuelta;
    const alto = e0.alto | e1.alto; const bajo = e0.bajo | e1.bajo;
    prueba[4] = alto >> 8; prueba[5] = alto; prueba[6] = bajo >> 8; prueba[7] = bajo;
    for (let k = 0; k < 8; k++) sale[o + k] = prueba[k];
  }
}

// Imagen RGBA cuadrada → [{ data, width, height }] comprimidos, de mayor a menor. formato: 'etc' o 'bc1'
export function comprime(rgba, lado, formato) {
  const bloque = formato === 'etc' ? bloqueETC : bloqueBC1;
  return niveles(rgba, lado).map(({ datos, lado: l }) => {
    const n = Math.max(1, l >> 2);
    const data = new Uint8Array(n * n * 8);
    const m = l - 1;
    for (let by = 0; by < n; by++) {
      for (let bx = 0; bx < n; bx++) {
        for (let i = 0; i < 16; i++) {
          const p = (((by * 4 + (i >> 2)) & m) * l + ((bx * 4 + (i & 3)) & m)) * 4;
          px[i * 3] = datos[p]; px[i * 3 + 1] = datos[p + 1]; px[i * 3 + 2] = datos[p + 2];
        }
        bloque(data, (by * n + bx) * 8);
      }
    }
    return { data, width: l, height: l };
  });
}

// Varias imágenes seguidas en «datos» → los niveles de una textura en capas
export function comprimeCapas(datos, lado, formato) {
  const una = lado * lado * 4;
  const total = datos.length / una;
  const mipmaps = [];
  for (let i = 0; i < total; i++) {
    comprime(datos.subarray(i * una, (i + 1) * una), lado, formato).forEach((m, n) => {
      mipmaps[n] ??= { data: new Uint8Array(m.data.length * total), width: m.width, height: m.height };
      mipmaps[n].data.set(m.data, i * m.data.length);
    });
  }
  return mipmaps;
}
