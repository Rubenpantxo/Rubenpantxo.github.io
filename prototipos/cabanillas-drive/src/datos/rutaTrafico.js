// Trazada de un coche del tráfico por el grafo de calles: una línea con puntos cada medio metro que va por
// su carril, se aparta de los coches aparcados y redondea las esquinas. El coche lleva por ella el eje
// delantero; el trasero lo sigue (src/juego/trafico.js), como en un coche de verdad.
import { TRAFICO } from '../config/trafico.js';

const R = TRAFICO.ruta;
const LADO = Math.round(R.suavizaM / R.pasoM);       // puntos a cada lado en la media
const ANCHO_COCHE = 1.9;

const base = (a) => (a.sentidoUnico ? TRAFICO.desplazamientoM.unico : TRAFICO.desplazamientoM.doble);

// Lo que un coche parado { x, z, rumbo, largo, ancho } obliga a apartarse en la calle «a»:
// { u0, u1 } a lo largo y el lado por el que se pasa: { max } a su izquierda o { min } a su derecha
export function apartarse(a, c, siempreIzquierda = false) {
  const rx = c.x - a.desde.x;
  const rz = c.z - a.desde.z;
  const u = rx * a.dx + rz * a.dz;
  const v = -rx * a.dz + rz * a.dx;                  // hacia la derecha
  const fx = Math.sin(c.rumbo);
  const fz = Math.cos(c.rumbo);
  const lo = Math.abs(fx * a.dx + fz * a.dz);
  const la = Math.abs(-fx * a.dz + fz * a.dx);
  const ancho = Math.min(c.ancho, ANCHO_COCHE);
  const mu = (c.largo * lo + ancho * la) / 2 + 1;
  const mv = (c.largo * la + ancho * lo) / 2 + ANCHO_COCHE / 2 + R.holguraM;
  if (u < -mu - 6 || u > a.largo + mu + 6 || Math.abs(v - base(a)) >= mv) return null;
  // Por el lado más cercano a su carril, salvo que por ahí no se quepa y por el otro sí
  const faltaIzquierda = Math.max(0, R.limiteM[0] - (v - mv));
  const faltaDerecha = Math.max(0, v + mv - R.limiteM[1]);
  const izquierda = faltaIzquierda || faltaDerecha ? faltaIzquierda < faltaDerecha : v >= base(a);
  return siempreIzquierda || izquierda ? { u0: u - mu, u1: u + mu, max: v - mv } : { u0: u - mu, u1: u + mu, min: v + mv };
}

// Apunta en cada arista los coches aparcados que pisan su carril
export function apuntaAparcados(aristas, aparcados) {
  for (const a of aristas) a.estorbos = aparcados.map((c) => apartarse(a, c)).filter(Boolean);
}

// Distancia del eje de la calle al centro del coche, a la derecha, en el punto s
function desplazamiento(a, s, extra) {
  let max = R.limiteM[1];
  let min = R.limiteM[0];
  for (const lista of [a.estorbos, extra?.get(a)]) {
    for (const e of lista ?? []) {
      const fuera = Math.max(0, e.u0 - s, s - e.u1) * R.rampaM;
      if (e.max !== undefined) max = Math.min(max, e.max + fuera); else min = Math.max(min, e.min - fuera);
    }
  }
  const d = min > max ? (min + max) / 2 : Math.min(max, Math.max(min, base(a)));
  return Math.min(R.limiteM[1], Math.max(R.limiteM[0], d));
}

// pasos: [{ x, z, dx, dz, largo }] (cebras). Se guarda por dónde los cruza la trazada
export function creaRuta(pasos = []) {
  const brutoX = []; const brutoZ = [];              // la línea con esquinas
  const x = []; const z = []; const s = [];          // la redondeada, con su recorrido
  const de = [];                                     // arista de cada punto
  const cruces = [];                                 // { paso, s }
  let resto = null;                                  // último punto recibido, aún sin llegar al paso
  let anterior = null;                               // arista y desplazamiento en su final
  let borde = 0;                                     // cuánto se recorta el principio de la siguiente
  let extra = null;

  function llega(px, pz, arista) {
    if (!resto) { brutoX.push(px); brutoZ.push(pz); de.push(arista); resto = { x: px, z: pz }; return; }
    let largo = Math.hypot(px - resto.x, pz - resto.z);
    while (largo >= R.pasoM) {
      const k = R.pasoM / largo;
      resto = { x: resto.x + (px - resto.x) * k, z: resto.z + (pz - resto.z) * k };
      brutoX.push(resto.x); brutoZ.push(resto.z); de.push(arista);
      largo -= R.pasoM;
    }
  }
  function redondea(final) {
    while (x.length < brutoX.length) {
      const i = x.length;
      const lado = Math.min(LADO, i, brutoX.length - 1 - i);
      if (lado < Math.min(LADO, i) && !final) return;
      let sx = 0; let sz = 0;
      for (let k = i - lado; k <= i + lado; k++) { sx += brutoX[k]; sz += brutoZ[k]; }
      const n = 2 * lado + 1;
      x.push(sx / n); z.push(sz / n);
      s.push(i ? s[i - 1] + Math.hypot(x[i] - x[i - 1], z[i] - z[i - 1]) : 0);
      if (i) buscaPasos(i);
    }
  }
  function buscaPasos(i) {
    for (const p of pasos) {
      const ax = x[i - 1] - p.x; const az = z[i - 1] - p.z;
      if (ax * ax + az * az > 400) continue;
      const bx = x[i] - p.x; const bz = z[i] - p.z;
      const u0 = -ax * p.dz + az * p.dx;             // a lo largo de la calle
      const u1 = -bx * p.dz + bz * p.dx;
      if (u0 * u1 <= 0 && u0 !== u1 && Math.abs(bx * p.dx + bz * p.dz) < p.largo / 2) cruces.push({ paso: p, s: s[i] });
    }
  }

  return {
    x, z, s, de, cruces,
    get fin() { return s.length ? s[s.length - 1] : 0; },
    // Empieza en un punto dado y sigue por la primera arista desde «desdeS». estorbos: Map arista → lista
    empieza(punto, estorbos = null) {
      extra = estorbos;
      if (punto) llega(punto.x, punto.z, punto.arista);
    },
    // Añade una calle; «siguiente» es la que se toma después (null: aquí acaba)
    anade(a, siguiente, desdeS = null) {
      let final = 0;
      let dFinal = null;
      if (siguiente) {
        const cruz = a.dx * siguiente.dz - a.dz * siguiente.dx;      // > 0: a la derecha
        const angulo = Math.atan2(cruz, a.dx * siguiente.dx + a.dz * siguiente.dz);
        const d = desplazamiento(a, a.largo, extra);
        dFinal = (d + desplazamiento(siguiente, 0, extra)) / 2;
        if (angulo > 0.6) dFinal = Math.min(dFinal, R.derechaM);
        final = Math.min(4, a.largo * 0.45, siguiente.largo * 0.45, Math.abs(dFinal * Math.tan(angulo / 2))) * Math.sign(dFinal * angulo);
      }
      const s0 = desdeS ?? borde;
      const s1 = a.largo - final;
      const dInicio = desdeS === null ? anterior : null;
      const prepara = R.preparaGiroM;
      const pon = (t) => {
        let d = desplazamiento(a, Math.min(a.largo, Math.max(0, t)), extra);
        if (dFinal !== null && s1 - t < prepara) d += (dFinal - d) * (1 - Math.max(0, s1 - t) / prepara);
        else if (dInicio !== null && t - s0 < prepara) d += (dInicio - d) * (1 - (t - s0) / prepara);
        llega(a.desde.x + a.dx * t - a.dz * d, a.desde.z + a.dz * t + a.dx * d, a);
      };
      for (let t = s0; t < s1; t += 1) pon(t);
      if (s1 >= s0) pon(s1);
      borde = final;
      anterior = dFinal;
      redondea(!siguiente);
    },
    // Quita los primeros n puntos, ya recorridos
    olvida(n) {
      for (const l of [brutoX, brutoZ, x, z, s, de]) l.splice(0, n);
      while (cruces.length && cruces[0].s < s[0] - 10) cruces.shift();
    },
  };
}
export { base as desplazamientoBase };
