// Red por la que andan los peatones: las aceras de cada calle, las esquinas que las unen y los pasos de
// cebra, que son el único sitio por donde se pasa de una acera a otra. Las sendas peatonales van por su eje.
//   - En cada cruce, las calles se ordenan alrededor: la acera de una sigue en la de la calle de al lado, y
//     doblar la esquina no pisa la calzada.
//   - Los pasos de cebra son los de assets/osm/marcas.json: si allí se quita uno, aquí deja de cruzarse.
//   - Donde la línea de la acera choca con una casa, un muro o un coche aparcado, la acera se corta.
import { PEATONES } from '../config/peatones.js';

const MUESTRA_M = 1;
const TROZO_MIN_M = 5;
const JUNTOS_M = 0.3;
const EMPALME_M = 3;                      // dos aceras que casi se tocan se unen siempre
const BUSCA_LOSA_M = 2.6;
const BORDES = [0, 0.35, -0.35, 0.7];     // si no se puede por el centro de la acera, algo a un lado (+: hacia la calzada)
const DOBLA_M = 0.25;                     // la línea sigue a la losa con este error
const clave = (x, z) => `${Math.round(x * 10)},${Math.round(z * 10)}`;

function lineasDe(g) {
  if (!g) return [];
  if (g.type === 'LineString') return [g.coordinates];
  if (g.type === 'MultiLineString') return g.coordinates;
  return [];
}

// estaLibre(x, z): ¿se puede estar ahí de pie? cercaDeCasas(x, z): ¿es casco urbano?
// conLosa(x, z): ¿hay acera dibujada?
export function creaRedPeatonal({ calles, caminos, aceras, pasos = [], estaLibre, cercaDeCasas, conLosa = () => false }) {
  // --- Tramos de calle y senda, con la distancia del eje a cada acera
  const cruces = new Map();
  const tramos = [];
  const cruce = (x, z) => {
    const k = clave(x, z);
    if (!cruces.has(k)) cruces.set(k, { x, z, patas: [] });
    return cruces.get(k);
  };
  const tramo = (pa, pb, izquierda, derecha) => {
    const a = cruce(pa[0], pa[1]);
    const b = cruce(pb[0], pb[1]);
    const largo = Math.hypot(b.x - a.x, b.z - a.z);
    if (largo < 0.5 || !cercaDeCasas((a.x + b.x) / 2, (a.z + b.z) / 2)) return;
    const dx = (b.x - a.x) / largo;
    const dz = (b.z - a.z) / largo;
    // lados[+1]: hacia (−dz, dx); lados[−1]: hacia el otro. Cada uno, de s = desde a s = hasta
    const lado = (l, d) => ({ l, d, desde: 0, hasta: largo, nudos: [null, null] });
    const senda = izquierda === 0 && derecha === 0;
    const t = { a, b, largo, dx, dz, senda, lados: senda ? { 1: lado(1, 0) } : { 1: lado(1, izquierda), '-1': lado(-1, derecha) } };
    if (senda) t.lados[-1] = t.lados[1];
    tramos.push(t);
    a.patas.push({ t, inicio: true, angulo: Math.atan2(dz, dx) });
    b.patas.push({ t, inicio: false, angulo: Math.atan2(-dz, -dx) });
  };
  for (const f of calles?.features ?? []) {
    const media = PEATONES.mediaCalzadaM[f.properties.tipo];
    if (media === undefined) continue;
    const d = media > 0 ? media + PEATONES.mediaAceraM : 0;
    const medida = f.geometry.type === 'LineString' ? aceras?.calles?.[String(f.properties.id).replace(/^w/, '')] : null;
    for (const l of lineasDe(f.geometry)) {
      for (let i = 0; i + 1 < l.length; i++) tramo(l[i], l[i + 1], media > 0 ? medida?.[0][i] ?? d : 0, media > 0 ? medida?.[1][i] ?? d : 0);
    }
  }
  for (const f of caminos?.features ?? []) {
    if (!PEATONES.sendas.includes(f.properties.tipo)) continue;
    for (const l of lineasDe(f.geometry)) for (let i = 0; i + 1 < l.length; i++) tramo(l[i], l[i + 1], 0, 0);
  }

  // Distancia del eje al centro de la losa de acera más cercana a «d» en ese punto de la calle, o null
  const losaEn = (t, l, s, d) => {
    let mejor = null;
    let desde = null;
    const fin = d + BUSCA_LOSA_M + 0.1;
    for (let q = Math.max(1, d - BUSCA_LOSA_M); q <= fin; q += 0.2) {
      const hay = conLosa(t.a.x + t.dx * s - t.dz * l.l * q, t.a.z + t.dz * s + t.dx * l.l * q);
      if (hay) desde ??= q;
      if (desde === null || (hay && q + 0.2 <= fin)) continue;
      const centro = (desde + (hay ? q : q - 0.2)) / 2;
      if (mejor === null || Math.abs(centro - d) < Math.abs(mejor - d)) mejor = centro;
      desde = null;
    }
    return mejor;
  };

  // La acera de verdad es la que se dibuja: cada lado se lleva al centro de su losa, si la tiene cerca
  for (const t of tramos) {
    if (t.senda) continue;
    for (const l of [t.lados[1], t.lados[-1]]) {
      const muestras = [];
      const n = Math.max(1, Math.round(t.largo / 3));
      for (let i = 0; i < n; i++) {
        const s = (t.largo * (i + 0.5)) / n;
        const mejor = losaEn(t, l, s, l.d);
        if (mejor !== null) muestras.push(mejor);
      }
      if (muestras.length >= n * 0.4) l.d = muestras.sort((a, b) => a - b)[muestras.length >> 1];
    }
  }

  // OSM trae muchas aceras dibujadas también como senda: las que van a lo largo de una calle sobran. Y las
  // que la atraviesan se cortan en la calzada
  const callesCerca = new Map();
  const LADO = 20;
  for (const t of tramos) {
    if (t.senda) continue;
    const m = 14;
    for (let i = Math.floor((Math.min(t.a.x, t.b.x) - m) / LADO); i <= Math.floor((Math.max(t.a.x, t.b.x) + m) / LADO); i++) {
      for (let j = Math.floor((Math.min(t.a.z, t.b.z) - m) / LADO); j <= Math.floor((Math.max(t.a.z, t.b.z) + m) / LADO); j++) {
        const k = `${i},${j}`;
        if (!callesCerca.has(k)) callesCerca.set(k, []);
        callesCerca.get(k).push(t);
      }
    }
  }
  // ¿Está en la calle? Hasta «margen» más allá del centro de la acera (negativo: más adentro)
  const enCalle = (x, z, margen, senda = null) => (callesCerca.get(`${Math.floor(x / LADO)},${Math.floor(z / LADO)}`) ?? []).some((t) => {
    if (senda && Math.abs(senda.dx * t.dx + senda.dz * t.dz) < 0.9) return false;
    const s = (x - t.a.x) * t.dx + (z - t.a.z) * t.dz;
    if (s < 0 || s > t.largo) return false;
    const d = -(x - t.a.x) * t.dz + (z - t.a.z) * t.dx;
    return Math.abs(d) < t.lados[d > 0 ? 1 : -1].d + margen;
  });

  // La acera de una calle puede caer en la calzada de otra, donde se juntan en horquilla: por ahí no
  const enCalzada = (x, z) => enCalle(x, z, -0.8) && !conLosa(x, z);

  // --- Nudos y tramos de la red
  const nudos = [];
  const aristas = [];
  const rejilla = new Map();
  const celda = (x, z) => `${Math.floor(x / 2)},${Math.floor(z / 2)}`;
  function nudo(x, z) {
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        for (const n of rejilla.get(celda(x + i * 2, z + j * 2)) ?? []) if (Math.hypot(n.x - x, n.z - z) < JUNTOS_M) return n;
      }
    }
    const n = { x, z, aristas: [] };
    const k = celda(x, z);
    if (!rejilla.has(k)) rejilla.set(k, []);
    rejilla.get(k).push(n);
    nudos.push(n);
    return n;
  }
  function une(a, b, tipo, paso = null) {
    if (a === b) return null;
    const largo = Math.hypot(b.x - a.x, b.z - a.z);
    const e = { a, b, largo, dx: (b.x - a.x) / largo, dz: (b.z - a.z) / largo, tipo, paso };
    aristas.push(e);
    a.aristas.push(e);
    b.aristas.push(e);
    return e;
  }
  const libreEntre = (ax, az, bx, bz) => {
    const l = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.ceil(l / 0.5));
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n;
      const z = az + ((bz - az) * i) / n;
      if (!estaLibre(x, z) || (l > EMPALME_M && enCalzada(x, z))) return false;
    }
    return true;
  };

  function parte(e, s) {
    if (s < JUNTOS_M) return e.a;
    if (s > e.largo - JUNTOS_M) return e.b;
    const n = nudo(e.a.x + e.dx * s, e.a.z + e.dz * s);
    if (n === e.a || n === e.b) return n;
    const { b } = e;
    b.aristas.splice(b.aristas.indexOf(e), 1);
    e.b = n;
    e.largo = Math.hypot(n.x - e.a.x, n.z - e.a.z);
    n.aristas.push(e);
    une(n, b, e.tipo);
    return n;
  }
  // El tramo más cercano a (x, z) que cumpla vale(tramo, xDelPunto, zDelPunto)
  function cercana(x, z, hastaM, vale) {
    let mejor = null;
    for (const e of aristas) {
      const s = Math.max(0, Math.min(e.largo, (x - e.a.x) * e.dx + (z - e.a.z) * e.dz));
      const px = e.a.x + e.dx * s;
      const pz = e.a.z + e.dz * s;
      const d = Math.hypot(px - x, pz - z);
      if (d < (mejor?.d ?? hastaM) && vale(e, px, pz)) mejor = { e, s, d };
    }
    return mejor;
  }

  // --- Esquinas: dónde acaba cada acera en cada cruce. «Sector»: entre una pata y la siguiente
  const esquinas = [];
  for (const c of cruces.values()) {
    const patas = c.patas.sort((x, y) => x.angulo - y.angulo);
    if (patas.length < 2) continue;
    patas.forEach((p, i) => {
      const q = patas[(i + 1) % patas.length];
      let fi = q.angulo - p.angulo;
      if (fi <= 0) fi += Math.PI * 2;
      // La acera de p que da a este sector es la de su lado +1 yendo hacia fuera; la de q, la del −1
      const lp = p.t.lados[p.inicio ? 1 : -1];
      const lq = q.t.lados[q.inicio ? -1 : 1];
      let tp = 0;
      let tq = 0;
      const seno = Math.sin(fi);
      if (Math.abs(seno) > 0.25) {
        tp = (lq.d + lp.d * Math.cos(fi)) / seno;
        tq = (lp.d + lq.d * Math.cos(fi)) / seno;
      }
      const pon = (pata, l, t) => {
        const { largo } = pata.t;
        t = Math.max(-8, Math.min(largo * 0.9, t));
        if (pata.inicio) l.desde = l.puesto0 ? Math.max(l.desde, t) : t; else l.hasta = l.puesto1 ? Math.min(l.hasta, largo - t) : largo - t;
        if (pata.inicio) l.puesto0 = true; else l.puesto1 = true;
      };
      pon(p, lp, tp);
      pon(q, lq, tq);
      esquinas.push([lp, p.inicio ? 0 : 1, lq, q.inicio ? 0 : 1]);
    });
  }

  // Solo los puntos donde la línea { s, d } dobla de verdad
  function simplifica(linea) {
    const [a, b] = [linea[0], linea.at(-1)];
    let peor = 0;
    let en = 0;
    for (let i = 1; i < linea.length - 1; i++) {
      const e = Math.abs(linea[i].d - (a.d + ((b.d - a.d) * (linea[i].s - a.s)) / (b.s - a.s)));
      if (e > peor) { peor = e; en = i; }
    }
    if (peor < DOBLA_M) return [a, b];
    return [...simplifica(linea.slice(0, en + 1)), ...simplifica(linea.slice(en)).slice(1)];
  }

  // --- Aceras: los trozos de cada lado por los que se puede andar
  for (const t of tramos) {
    for (const l of t.senda ? [t.lados[1]] : [t.lados[1], t.lados[-1]]) {
      if (l.hasta - l.desde < JUNTOS_M) { l.corto = true; l.desde = l.hasta = (l.desde + l.hasta) / 2; }
      const en = (s, d) => [t.a.x + t.dx * s - t.dz * l.l * d, t.a.z + t.dz * s + t.dx * l.l * d];
      if (l.corto) {
        const [x, z] = en(l.desde, l.d);
        if (estaLibre(x, z)) l.nudos = [nudo(x, z), nudo(x, z)];
        continue;
      }
      // Cada metro, por el centro de la losa; si ahí no se cabe, algo más a un lado u otro
      const n = Math.max(1, Math.ceil((l.hasta - l.desde) / MUESTRA_M));
      const pasa = (x, z) => estaLibre(x, z) && !(t.senda ? enCalle(x, z, 1.5, t) || enCalle(x, z, -0.4) : enCalzada(x, z));
      const trozos = [[]];
      let previo = null;
      for (let i = 0; i <= n; i++) {
        const s = l.desde + ((l.hasta - l.desde) * i) / n;
        const losa = t.senda ? null : losaEn(t, l, s, l.d);
        let mejor = null;
        for (const quita of t.senda ? [0] : BORDES) {
          const d = (losa ?? l.d) - quita;
          const [x, z] = en(s, d);
          if (!pasa(x, z)) continue;
          // Mejor sobre la losa, sin zigzag y cerca del centro
          const coste = (losa !== null && !conLosa(x, z) ? 5 : 0) + Math.abs(quita) + (previo === null ? 0 : Math.abs(d - previo) * 0.8);
          if (!mejor || coste < mejor.coste) mejor = { s, d, x, z, coste };
        }
        if (mejor && previo !== null && Math.abs(mejor.d - previo) > 1.5) trozos.push([]);
        if (mejor) trozos.at(-1).push(mejor); else if (trozos.at(-1).length) trozos.push([]);
        previo = mejor?.d ?? null;
      }
      for (const trozo of trozos) {
        if (trozo.length < 2 || trozo.at(-1).s - trozo[0].s <= Math.min(TROZO_MIN_M, (l.hasta - l.desde) * 0.9)) continue;
        const linea = simplifica(trozo);
        const puestos = linea.map((q) => nudo(q.x, q.z));
        for (let i = 0; i + 1 < puestos.length; i++) une(puestos[i], puestos[i + 1], t.senda ? 'senda' : 'acera');
        if (trozo[0].s === l.desde) l.nudos[0] = puestos[0];
        if (trozo.at(-1).s >= l.hasta - 1e-6) l.nudos[1] = puestos.at(-1);
      }
    }
  }
  for (const [lp, ip, lq, iq] of esquinas) {
    const a = lp.nudos[ip];
    const b = lq.nudos[iq];
    if (a && b && a !== b && Math.hypot(a.x - b.x, a.z - b.z) < 12 && libreEntre(a.x, a.z, b.x, b.z)) une(a, b, 'esquina');
  }

  // Las sendas que han quedado cortadas al llegar a una calle, unidas a su acera
  for (const n of nudos.filter((x) => x.aristas.length === 1 && x.aristas[0].tipo === 'senda')) {
    const c = cercana(n.x, n.z, 3, (e) => e.tipo === 'acera');
    if (!c) continue;
    const m = parte(c.e, c.s);
    if (m !== n && libreEntre(n.x, n.z, m.x, m.z)) une(n, m, 'esquina');
  }

  // --- Pasos de cebra: de la acera más cercana a cada extremo
  const sinUsar = [];
  // De su lado de la calle, y sin meterse en la calzada
  const aceraEn = (x, z, p, signo) => cercana(x, z, 3, (e, px, pz) => e.tipo !== 'cebra'
    && ((px - p.x) * p.dx + (pz - p.z) * p.dz) * signo > p.largo / 2 - 0.6);
  pasos.forEach((p) => {
    const punta = (signo) => {
      const m = p.largo / 2 + 0.5;
      const x = p.x + p.dx * m * signo;
      const z = p.z + p.dz * m * signo;
      const c = aceraEn(x, z, p, signo);
      if (!c) return null;
      const n = parte(c.e, c.s);
      // El extremo del paso, en el bordillo; si la acera pasa por ahí, es el mismo punto
      const bordillo = nudo(p.x + p.dx * (p.largo / 2 + 0.35) * signo, p.z + p.dz * (p.largo / 2 + 0.35) * signo);
      if (bordillo !== n) une(n, bordillo, 'esquina');
      return bordillo;
    };
    const a = punta(1);
    const b = a && punta(-1);
    if (a && b && a !== b) une(a, b, 'cebra', p); else sinUsar.push(p);
  });

  // --- Trozos de red sueltos: el largo de cada uno (en los pequeños no aparece nadie)
  const visto = new Set();
  for (const n of nudos) {
    if (visto.has(n)) continue;
    const grupo = [n];
    visto.add(n);
    let largo = 0;
    for (let i = 0; i < grupo.length; i++) {
      for (const e of grupo[i].aristas) {
        largo += e.largo / 2;
        for (const o of [e.a, e.b]) if (!visto.has(o)) { visto.add(o); grupo.push(o); }
      }
    }
    for (const g of grupo) for (const e of g.aristas) e.red = largo;
  }
  return { nudos, aristas, pasosSinUsar: sinUsar };
}
