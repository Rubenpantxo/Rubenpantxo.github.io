// Subcontratar el trabajo de una parcela propia (Rubén, 2026-12-20): un tractorista (bot) se queda con
// el tractor y el apero que lleva y trabaja él solo toda la parcela; el jugador se baja y sigue a pie.
// Al acabar, el tractor sale de la parcela por su entrada y vuelve a la COPE.
//
// La ruta es la de un agricultor: pasadas rectas a lo largo de la dirección de labor de la parcela
// (labor_grados, de tools/50_parcelas.py), separadas por la anchura de trabajo del apero, en orden
// alterno (la pasada 0, la de la mitad, la 1, la siguiente a la mitad…) para que las vueltas en la
// cabecera sean anchas y el tractor las pueda dar sin maniobrar. Las vueltas son curvas fuera de la
// parcela con el apero levantado. El bot conduce el tractor con la física de verdad (seguimiento de
// la ruta con «pure pursuit»), así que labranza.js labra, abona o siembra por donde pasa igual que
// si condujera el jugador: el apero solo se baja con la línea de trabajo dentro de la parcela.
import { AGRICULTURA } from '../config/agricultura.js';

const S = AGRICULTURA.subcontrata;

// Bezier cúbica muestreada cada «paso» metros (aprox.)
function bezier(p0, p1, p2, p3, paso) {
  const largo = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) + Math.hypot(p3[0] - p2[0], p3[1] - p2[1]);
  const n = Math.max(4, Math.ceil(largo / paso));
  const puntos = [];
  for (let i = 1; i <= n; i++) {
    const t = i / n; const u = 1 - t;
    const a = u * u * u; const b = 3 * u * u * t; const c = 3 * u * t * t; const d = t * t * t;
    puntos.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
  }
  return puntos;
}
function recta(a, b, paso) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.ceil(l / paso));
  const puntos = [];
  for (let i = 1; i <= n; i++) puntos.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
  return puntos;
}

// Pasadas de una parcela: segmentos [desde, hasta] a lo largo de «e», separados «ancho» en «n».
// Devuelve [{ a: [x, z], b: [x, z] }] ordenadas por su posición a lo ancho
export function pasadasDe(info, ancho) {
  const r = ((info.labor_grados ?? 0) * Math.PI) / 180;
  const e = [Math.sin(r), -Math.cos(r)];
  const n = [-e[1], e[0]];
  const anillos = info.partes.flat();
  const [cx, cz] = info.centro;
  let tMin = Infinity; let tMax = -Infinity;
  for (const anillo of anillos) for (const [x, z] of anillo) {
    const t = (x - cx) * n[0] + (z - cz) * n[1];
    tMin = Math.min(tMin, t); tMax = Math.max(tMax, t);
  }
  const pasadas = [];
  for (let t = tMin + ancho / 2; t < tMax - ancho * 0.25; t += ancho) {
    // Cortes de la recta (c + n·t + e·s) con las lindes
    const ox = cx + n[0] * t; const oz = cz + n[1] * t;
    const cortes = [];
    for (const anillo of anillos) {
      for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
        const [x1, z1] = anillo[j]; const [x2, z2] = anillo[i];
        // Lado del borde respecto a la recta: producto con n
        const d1 = (x1 - ox) * n[0] + (z1 - oz) * n[1];
        const d2 = (x2 - ox) * n[0] + (z2 - oz) * n[1];
        if ((d1 > 0) === (d2 > 0)) continue;
        const k = d1 / (d1 - d2);
        const x = x1 + (x2 - x1) * k; const z = z1 + (z2 - z1) * k;
        cortes.push((x - ox) * e[0] + (z - oz) * e[1]);
      }
    }
    if (cortes.length < 2) continue;
    const s0 = Math.min(...cortes); const s1 = Math.max(...cortes);
    if (s1 - s0 < S.pasadaMinM) continue;
    pasadas.push({ a: [ox + e[0] * s0, oz + e[1] * s0], b: [ox + e[0] * s1, oz + e[1] * s1] });
  }
  return { pasadas, e, n };
}

// Orden alterno: 0, h, 1, h+1, … (vueltas de unos h × ancho metros)
function ordenAlterno(n) {
  const h = Math.ceil(n / 2);
  const orden = [];
  for (let i = 0; i < h; i++) { orden.push(i); if (i + h < n) orden.push(i + h); }
  return orden;
}

// Ruta completa: desde la posición del tractor hasta el principio de la primera pasada, las
// pasadas (trabajo) y las vueltas entre ellas. Cada punto: [x, z, trabajo (0/1)]
export function rutaDe(info, ancho, desde, atrasM) {
  const { pasadas } = pasadasDe(info, ancho);
  if (!pasadas.length) return null;
  const orden = ordenAlterno(pasadas.length);
  const P = S.pasoRutaM;
  const R = S.radioVueltaM;
  const ruta = [];
  const empuja = (puntos, trabajo) => { for (const [x, z] of puntos) ruta.push([x, z, trabajo]); };
  // Sentido de cada pasada: la primera, la que empieza más cerca del tractor; luego, alternas
  let sentido = Math.hypot(pasadas[orden[0]].a[0] - desde[0], pasadas[orden[0]].a[1] - desde[1])
    <= Math.hypot(pasadas[orden[0]].b[0] - desde[0], pasadas[orden[0]].b[1] - desde[1]) ? 1 : -1;
  let actual = [desde[0], desde[1]];
  orden.forEach((k, i) => {
    const p = pasadas[k];
    const [ini, fin] = sentido > 0 ? [p.a, p.b] : [p.b, p.a];
    const l = Math.hypot(fin[0] - ini[0], fin[1] - ini[1]);
    const d = [(fin[0] - ini[0]) / l, (fin[1] - ini[1]) / l];
    // Entrada recta unos metros antes de la linde (el apero aún fuera) y salida pasada la linde lo
    // que va la línea de trabajo por detrás del tractor
    const antes = [ini[0] - d[0] * S.entradaM, ini[1] - d[1] * S.entradaM];
    const despues = [fin[0] + d[0] * (atrasM + S.salidaM), fin[1] + d[1] * (atrasM + S.salidaM)];
    if (i === 0) {
      // Llegada: recta hasta un punto a 2R antes de la entrada, y de ahí curva hasta encararla
      const lejos = [antes[0] - d[0] * 2 * R, antes[1] - d[1] * 2 * R];
      const dl = Math.hypot(lejos[0] - actual[0], lejos[1] - actual[1]);
      if (dl > 1) empuja(recta(actual, lejos, P), 0);
      empuja(recta(lejos, antes, P), 0);
    } else {
      // Vuelta en la cabecera: de la salida de la pasada anterior a la entrada de esta. Si están más
      // cerca que el diámetro de giro, la curva se abre hacia fuera (vuelta «en pera»)
      const s = Math.hypot(antes[0] - actual[0], antes[1] - actual[1]);
      const u = s > 0.01 ? [(antes[0] - actual[0]) / s, (antes[1] - actual[1]) / s] : [0, 0];
      const k2 = Math.max(0, 2 * R - s) * 0.9;
      const largo = R * 1.4 + k2 * 0.4;
      const dPrev = [-d[0], -d[1]];          // la pasada anterior iba al revés
      empuja(bezier(actual,
        [actual[0] + dPrev[0] * largo - u[0] * k2, actual[1] + dPrev[1] * largo - u[1] * k2],
        [antes[0] - d[0] * largo + u[0] * k2, antes[1] - d[1] * largo + u[1] * k2],
        antes, P), 0);
    }
    empuja(recta(antes, despues, P), 1);
    actual = despues;
    sentido = -sentido;
  });
  return ruta;
}

// Conductor: sigue la ruta con el tractor (mandos por cada paso de física) y lleva la cuenta de por
// dónde va. maquina: el tractor (coche.js); fases: 'trabajo' → 'salida' (hasta la entrada de la
// parcela) → 'hecho'
export function creaConductor({ maquina, ruta, velTrabajoKmh, salida }) {
  const ruedas = maquina.info.ruedas;
  const batalla = Math.abs(ruedas[0].centro[2] - ruedas[2].centro[2]) || 2.6;
  const anguloMax = maquina.config.direccion.anguloMax;
  let i = 0;                 // punto de la ruta por el que va
  let fase = 'trabajo';
  let camino = ruta;
  let sinAvanzar = 0;
  let mejor = Infinity;
  const mandos = { acelerador: 0, freno: 0, direccion: 0, frenoMano: false, analogica: true };
  function avanza(pos) {
    // El punto más cercano en una ventana por delante (no se vuelve atrás)
    let j = i;
    let dj = Math.hypot(camino[i][0] - pos.x, camino[i][1] - pos.z);
    for (let k = i + 1; k < Math.min(camino.length, i + 40); k++) {
      const d = Math.hypot(camino[k][0] - pos.x, camino[k][1] - pos.z);
      if (d < dj) { dj = d; j = k; }
    }
    if (j > i) { i = j; sinAvanzar = 0; mejor = Infinity; }
    return dj;
  }
  return {
    get indice() { return i; },
    get fase() { return fase; },
    get total() { return camino.length; },
    get progreso() { return fase === 'trabajo' ? i / Math.max(1, camino.length - 1) : 1; },
    get trabajando() { return fase === 'trabajo' && camino[Math.min(i + 2, camino.length - 1)][2] === 1 && camino[i][2] === 1; },
    get sinAvanzar() { return sinAvanzar; },
    // Termina el trabajo antes de tiempo (tolva vacía…): directo a la salida
    acaba() { if (fase === 'trabajo') { fase = 'salida'; camino = salida(); i = 0; } },
    // Salta unos metros por la ruta (atascado): devuelve el punto y el rumbo donde recolocar
    salta(m = S.saltoAtascoM) {
      const k = Math.min(camino.length - 2, i + Math.ceil(m / S.pasoRutaM));
      i = Math.max(0, k);
      sinAvanzar = 0;
      const a = camino[i]; const b = camino[i + 1];
      return { x: a[0], z: a[1], dx: b[0] - a[0], dz: b[1] - a[1] };
    },
    // Cada fotograma: por dónde va, si se ha atascado y si cambia de fase
    actualiza(dt) {
      if (fase === 'hecho') return;
      const e = maquina.estado();
      const d = avanza(e.posicion);
      if (d < mejor - 0.3) { mejor = d; sinAvanzar = 0; } else sinAvanzar += dt;
      if (i >= camino.length - 3) {
        if (fase === 'trabajo') { fase = 'salida'; camino = salida(); i = 0; } else fase = 'hecho';
      }
    },
    // Cada paso de física: mandos del tractor
    mandos() {
      if (fase === 'hecho') { mandos.acelerador = 0; mandos.freno = 0; mandos.direccion = 0; mandos.frenoMano = true; return mandos; }
      mandos.frenoMano = false;
      const e = maquina.estado();
      const p = e.posicion;
      const f = e.adelante;
      const fl = Math.hypot(f.x, f.z) || 1;
      const fx = f.x / fl; const fz = f.z / fl;
      // Punto a «mirar»: a la distancia de anticipación por la ruta
      const v = e.velocidadKmh;
      const anticipa = S.anticipacionM + Math.max(0, v) * 0.15;
      let k = i;
      while (k < camino.length - 1 && Math.hypot(camino[k][0] - p.x, camino[k][1] - p.z) < anticipa) k++;
      const tx = camino[k][0] - p.x; const tz = camino[k][1] - p.z;
      const delante = tx * fx + tz * fz;
      const lado = tx * -fz + tz * fx;            // + a la derecha
      const alfa = Math.atan2(lado, delante);
      const l = Math.max(1, Math.hypot(tx, tz));
      const delta = Math.atan((2 * batalla * Math.sin(alfa)) / l);
      mandos.direccion = Math.max(-1, Math.min(1, delta / anguloMax));
      // Velocidad: la de trabajo en las pasadas, más despacio en las vueltas y si gira mucho
      const enPasada = camino[i][2] === 1;
      let objetivo = fase === 'salida' ? S.velSalidaKmh : enPasada ? velTrabajoKmh : S.velVueltaKmh;
      if (Math.abs(alfa) > 0.6) objetivo = Math.min(objetivo, S.velVueltaKmh * 0.7);
      if (i >= camino.length - 6) objetivo = Math.min(objetivo, 3);
      mandos.acelerador = Math.max(0, Math.min(1, (objetivo - v) * 0.35 + 0.15));
      mandos.freno = v > objetivo + 2 && v > 1 ? Math.min(1, (v - objetivo) * 0.15) : 0;
      if (mandos.freno > 0) mandos.acelerador = 0;
      return mandos;
    },
  };
}
