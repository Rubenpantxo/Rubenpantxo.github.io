// Edificios generados en el navegador desde buildings.geojson (Catastro + LiDAR):
// - tejado con su forma real del LiDAR (tools/09_tejados.py: faldones, aleros y altura de
//   cada muro siguiendo el borde del tejado) y su trozo real de ortofoto (atlas tejados.jpg)
// - fachadas procedurales individuales (fachadas.glsl.js) según plantas, estilo y calle
// - sobre el tejado, las placas solares, claraboyas y chimeneas que se ven en la ortofoto y las
//   tejas de cumbrera (tools/18_detalles_tejado.py), en la misma malla: ni una llamada más
// Se agrupan en los mismos chunks que el terreno (orto.json) para la carga por distancia.
import * as THREE from 'three';
import { CALIDAD } from '../config/calidad.js';
import { CORRECCIONES } from '../datos/correccionesFachada.js';
import { FACHADAS_REALES } from '../datos/fachadasReales.js';
import { RECETAS } from '../datos/recetas/index.js';
import { GLSL_FACHADA, GLSL_RELIEVE, LUCES_FACHADA, SOL_TEJADOS } from './fachadas.glsl.js';
import { dejaDeVigilar, sueltaVertices, trocea } from './celdas.js';
import { ladosDe, sinCierre } from './ladosEdificio.js';
import { creaRecetas, relieveReceta, tramosRemate } from './recetas.js';

// Colores base por estilo; cada casa además varía un poco tono, saturación y luz
const PALETAS = {
  enfoscado: ['#ece5d4', '#e7d9b9', '#ddc69c', '#f0eadf', '#e9d0b0', '#d8c2a2', '#f2ede3', '#e5caa9', '#e0d6c4',
    '#f4f1ea', '#e8dcc0', '#d9b98d', '#e3c79f', '#cfb79a', '#e6d3c3', '#dcc8b8', '#efe0c4', '#d6cbb7', '#c9b9a1',
    '#e9c9a8', '#dfd5bd', '#f1e4cf', '#cdbfa8', '#e2d1b0'],
  ladrillo: ['#9d5b3d', '#a9674b', '#8f5139', '#b17b59', '#975f46', '#a0705a', '#b5683f', '#7a4532', '#c49a6c',
    '#d1b38a', '#8b6d5c', '#6e4a3a', '#b8846a', '#a35a36', '#c07a50', '#8a5a44'],
  piedra: ['#c0af90', '#cabb9e', '#ae9d81', '#b8a888', '#9d927f', '#c9b48e', '#a89a84', '#d2c3a3', '#b5a07c'],
  nave: ['#cacdcf', '#d9d7d0', '#b9bdc0', '#e3e1db', '#c4c9c2'],
  hormigon: ['#aaa7a1', '#b9b5ad'],
  porche: ['#d8cdb8', '#bfb39c'],
};
const ESTILOS = { enfoscado: 0, ladrillo: 1, piedra: 2, nave: 3, hormigon: 4, porche: 5 };
// aReal = (zócalo r, g, b lineal; alto del zócalo + 10 × marcas): marcas 1 real, 2 balcones, 4 rejas
const SIN_REAL = [0, 0, 0, 0];

function datosReal(r) {
  if (!r) return SIN_REAL;
  const z = new THREE.Color(r.zocalo ?? '#000000');   // Color ya lo pasa a lineal (ColorManagement)
  const marcas = 1 + (r.balcones ? 2 : 0) + (r.rejas ? 4 : 0);
  return [z.r, z.g, z.b, (r.zocalo ? r.altoZocalo ?? 0.9 : 0) + 10 * marcas];
}

// Qué es cada pieza del tejado (aReal.w; 0 = la cubierta). El material del tejado las pinta
const PIEZA = { placa: 1, clara: 2, vidrio: 3, cumbrera: 4 };
const CUMBRERA = { medio: 0.14, sube: 0.07, baja: 0.03 };        // m, sobre la arista
const CHIMENEA = { hundida: 0.4, vuelo: 0.07, sombrerete: 0.09, separa: 0.12 };

const ANCHO_TEJADO = { pos: 3, nor: 3, uv: 2, teja: 4, det: 4 };

// Generador pseudoaleatorio repetible por edificio
function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function areaAnillo(anillo) {
  let s = 0;
  for (let i = 0; i < anillo.length; i++) {
    const [x0, z0] = anillo[i];
    const [x1, z1] = anillo[(i + 1) % anillo.length];
    s += x0 * z1 - x1 * z0;
  }
  return Math.abs(s) / 2;
}

function eligeEstilo(props, area, r) {
  if (props.tipo === 'cobertizo') return 'porche';
  if (['fronton', 'deposito', 'silos'].includes(props.tipo)) return 'hormigon';
  if (props.tipo === 'religioso' || props.tipo === 'ruinas') return 'piedra';
  if (area > 350 && props.plantas <= 1 && props.height >= 5) return 'nave';
  const x = r();
  if (x < 0.55) return 'enfoscado';
  if (x < 0.88) return 'ladrillo';
  return 'piedra';
}

// Acumulador de vértices de un chunk (muros y tejados en la misma geometría, 2 grupos)
export class Chunk {
  constructor() {
    this.muros = { pos: [], nor: [], col: [], uvMuro: [], muro: [], muro2: [], real: [] };
    this.real = SIN_REAL;              // datos de fachada real del edificio que se está añadiendo
    this.tejados = { pos: [], nor: [], uv: [], teja: [], det: [] };   // teja: eje de caída (x, z), pendiente y pieza
  }

  muro(a, b, base, alto, color, datos, datos2) {
    const [x0, z0] = a;
    const [x1, z1] = b;
    const largo = Math.hypot(x1 - x0, z1 - z0);
    if (largo < 0.05) return;
    // Anillo exterior CCW en (x, z): la normal exterior es la derecha del lado
    const nx = (z1 - z0) / largo;
    const nz = -(x1 - x0) / largo;
    const techo = base + alto;
    let v = [[x0, base, z0, 0, 0], [x1, base, z1, largo, 0], [x1, techo, z1, largo, alto],
      [x0, base, z0, 0, 0], [x1, techo, z1, largo, alto], [x0, techo, z0, 0, alto]];
    // Orden de los vértices para que la cara mire hacia fuera
    const e1 = [v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]];
    const e2 = [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]];
    const cx = e1[1] * e2[2] - e1[2] * e2[1];
    const cz = e1[0] * e2[1] - e1[1] * e2[0];
    if (cx * nx + cz * nz < 0) v = [v[0], v[2], v[1], v[3], v[5], v[4]];
    const m = this.muros;
    for (const [x, y, z, u, w] of v) {
      m.pos.push(x, y, z);
      m.nor.push(nx, 0, nz);
      m.col.push(color.r, color.g, color.b);
      m.uvMuro.push(u, w);
      m.muro.push(alto, datos[0], largo, datos[1]);
      m.muro2.push(...datos2);
      m.real.push(...this.real);
    }
  }

  // Muro cuyo borde superior sigue el tejado: perfil = [t0, y0, t1, y1, …] (t de 0 a 1 en el
  // lado, y absoluta). Para las ventanas cuenta el alero más bajo del lado.
  muroPerfil(a, b, base, perfil, color, datos, datos2) {
    const [x0, z0] = a;
    const [x1, z1] = b;
    const largo = Math.hypot(x1 - x0, z1 - z0);
    if (largo < 0.05) return;
    let alero = Infinity;
    for (let k = 1; k < perfil.length; k += 2) alero = Math.min(alero, perfil[k] - base);
    const nx = (z1 - z0) / largo;
    const nz = -(x1 - x0) / largo;
    const m = this.muros;
    for (let k = 0; k + 3 < perfil.length; k += 2) {
      const [ta, ya, tb, yb] = [perfil[k], perfil[k + 1], perfil[k + 2], perfil[k + 3]];
      if (tb - ta < 1e-4) continue;
      const pa = [x0 + ta * (x1 - x0), z0 + ta * (z1 - z0)];
      const pb = [x0 + tb * (x1 - x0), z0 + tb * (z1 - z0)];
      const ua = ta * largo; const ub = tb * largo;
      // Mismo sentido que muro(): a abajo, b abajo, b arriba / a abajo, b arriba, a arriba
      let v = [[pa[0], base, pa[1], ua, 0], [pb[0], base, pb[1], ub, 0], [pb[0], yb, pb[1], ub, yb - base],
        [pa[0], base, pa[1], ua, 0], [pb[0], yb, pb[1], ub, yb - base], [pa[0], ya, pa[1], ua, ya - base]];
      const e1 = [v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]];
      const e2 = [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]];
      const cx = e1[1] * e2[2] - e1[2] * e2[1];
      const cz = e1[0] * e2[1] - e1[1] * e2[0];
      if (cx * nx + cz * nz < 0) v = [v[0], v[2], v[1], v[3], v[5], v[4]];
      for (const [x, y, z, u, w] of v) {
        m.pos.push(x, y, z);
        m.nor.push(nx, 0, nz);
        m.col.push(color.r, color.g, color.b);
        m.uvMuro.push(u, w);
        m.muro.push(alero, datos[0], largo, datos[1]);
        m.muro2.push(...datos2);
        m.real.push(...this.real);
      }
    }
  }

  // Peto por encima del alero (escalonado, almenas o recto): cara de delante, de atrás y tapas
  remate(a, b, base, alto, color, datos, datos2, forma) {
    const largo = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [dx, dz] = [(b[0] - a[0]) / largo, (b[1] - a[1]) / largo];
    const G = 0.22;
    const m = this.muros;
    const cara = (pts, n) => {
      const P = pts.map(([u, y, d]) => [a[0] + u * dx + d * dz, base + y, a[1] + u * dz - d * dx]);
      const N = [n[0] * dx + n[2] * dz, n[1], n[0] * dz - n[2] * dx];
      const [p, q] = [P[1], P[2]].map((w) => w.map((v, k) => v - P[0][k]));
      const giro = (p[1] * q[2] - p[2] * q[1]) * N[0] + (p[2] * q[0] - p[0] * q[2]) * N[1] + (p[0] * q[1] - p[1] * q[0]) * N[2];
      for (const k of giro > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) {
        const [u, y, d] = pts[k];
        m.pos.push(...P[k]); m.nor.push(...N); m.col.push(color.r, color.g, color.b);
        m.uvMuro.push(u, y + d * 0.5); m.muro.push(alto, datos[0], largo, datos[1]); m.muro2.push(...datos2); m.real.push(...SIN_REAL);
      }
    };
    let antes = 0;
    const tramos = tramosRemate(forma, largo);
    for (const [x0, x1, sube] of [...tramos, [largo, largo, 0]]) {
      const [y0, y1] = [alto + Math.min(antes, sube), alto + Math.max(antes, sube)];
      if (y1 - y0 > 0.01) cara([[x0, y0, 0], [x0, y1, 0], [x0, y1, -G], [x0, y0, -G]], [sube > antes ? -1 : 1, 0, 0]);
      antes = sube;
      if (x1 - x0 < 0.01) continue;
      cara([[x0, alto, 0], [x1, alto, 0], [x1, alto + sube, 0], [x0, alto + sube, 0]], [0, 0, 1]);
      cara([[x0, alto, -G], [x1, alto, -G], [x1, alto + sube, -G], [x0, alto + sube, -G]], [0, 0, -1]);
      cara([[x0, alto + sube, 0], [x1, alto + sube, 0], [x1, alto + sube, -G], [x0, alto + sube, -G]], [0, 1, 0]);
    }
  }

  // Pared con receta y volumen (recetas.js): huecos hundidos, balcones y cuerpos volados, barandillas
  muroReceta(a, b, base, perfil, alto, color, datos, datos2, pared) {
    const [x0, z0] = a;
    const [x1, z1] = b;
    const largo = Math.hypot(x1 - x0, z1 - z0);
    if (largo < 0.05) return;
    const [dx, dz] = [(x1 - x0) / largo, (z1 - z0) / largo];
    const [nx, nz] = [dz, -dx];
    const m = this.muros;
    const cara = (puntos, normal, uvs, tinte = color, muro = [alto, datos[0], largo, datos[1]], muro2 = datos2) => {
      const P = puntos.map(([u, y, d]) => [x0 + u * dx + d * nx, base + y, z0 + u * dz + d * nz]);
      const n = [normal[0] * dx + normal[2] * nx, normal[1], normal[0] * dz + normal[2] * nz];
      const [e1, e2] = [P[1], P[2]].map((q) => q.map((v, k) => v - P[0][k]));
      const giro = (e1[1] * e2[2] - e1[2] * e2[1]) * n[0] + (e1[2] * e2[0] - e1[0] * e2[2]) * n[1] + (e1[0] * e2[1] - e1[1] * e2[0]) * n[2];
      for (const k of giro > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) {
        m.pos.push(...P[k]);
        m.nor.push(...n);
        m.col.push(tinte.r, tinte.g, tinte.b);
        m.uvMuro.push(...uvs[k]);
        m.muro.push(...muro);
        m.muro2.push(...muro2);
        m.real.push(...SIN_REAL);
      }
    };
    relieveReceta(pared, largo, alto, cara);
    // Lo que el borde del tejado sube por encima del alero
    for (let k = 0; perfil && k + 3 < perfil.length; k += 2) {
      const [ua, ub] = [perfil[k] * largo, perfil[k + 2] * largo];
      const [ya, yb] = [perfil[k + 1] - base, perfil[k + 3] - base].map((y) => Math.max(y, alto));
      if (ub - ua < 1e-3 || Math.max(ya, yb) - alto < 0.01) continue;
      const borde = [[ua, alto], [ub, alto], [ub, yb], [ua, ya]];
      cara(borde.map(([u, y]) => [u, y, 0]), [0, 0, 1], borde);
    }
    if (pared.remate) {
      // El peto escalonado tapa el hastial: sube al menos hasta la cumbre del tejado
      const cumbre = Math.max(0, ...(perfil ?? []).filter((_, k) => k % 2).map((y) => y - base - alto));
      const sube = pared.remate.forma === 'escalonado' ? Math.max(pared.remate.sube, Math.min(cumbre + 0.25, 3)) : pared.remate.sube;
      this.remate(a, b, base, alto, color, datos, datos2, { ...pared.remate, sube });
    }
    for (const r of pared.barandas) {
      const tinte = new THREE.Color(r.color);
      const h = r.y1 - r.y0;
      const tramo = (p, q, n) => {
        const w = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const pts = [[p[0], r.y0, p[1]], [q[0], r.y0, q[1]], [q[0], r.y1, q[1]], [p[0], r.y1, p[1]]];
        for (const s of [1, -1]) {
          cara(pts, n.map((v) => v * s), [[0, 0], [w, 0], [w, h], [0, h]], tinte, [h, 1, w, 0], [0, 0, 7 + r.estilo, 0]);
        }
      };
      tramo([r.x0, r.vuelo], [r.x1, r.vuelo], [0, 0, 1]);
      if (r.vuelo > 0.1) {
        tramo([r.x0, 0], [r.x0, r.vuelo], [-1, 0, 0]);
        tramo([r.x1, 0], [r.x1, r.vuelo], [1, 0, 0]);
      }
    }
  }

  // Tejado del LiDAR: triángulos indexados del binario, con la UV del atlas por la huella
  tejadoMalla(tejados, rango, ref, caja, uvRect) {
    const [desde, , desdeIdx, nIdx] = rango;
    if (!nIdx) return;
    const [u0, v0, u1, v1] = uvRect;
    const [xmin, zmin, xmax, zmax] = caja;
    const t = this.tejados;
    const V = tejados.vertices;
    const ab = new THREE.Vector3();
    const ac = new THREE.Vector3();
    const tris = [];
    // Eje de caída del agua del tejado entero (tensor de las normales horizontales por área,
    // sin signo: los dos faldones de un tejado a dos aguas dan el mismo eje) y pendiente media.
    // Los triángulos del LiDAR son pequeños y con ruido: orientar la teja por cada uno da granizo.
    let sxx = 0; let szz = 0; let sxz = 0; let pend = 0; let area = 0;
    for (let k = 0; k < nIdx; k += 3) {
      const p = [];
      for (let j = 0; j < 3; j++) {
        const i = (desde + tejados.indices[desdeIdx + k + j]) * 3;
        p[j] = [ref[0] + V[i] / 100, ref[1] + V[i + 1] / 100, ref[2] + V[i + 2] / 100];
      }
      ab.set(p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]);
      ac.set(p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]);
      ab.cross(ac);
      const a = ab.length() / 2;
      ab.normalize();
      tris.push([p, ab.clone()]);                 // la normal se guarda tal cual (aleros por debajo)
      if (ab.y < 0) ab.negate();
      sxx += ab.x * ab.x * a; szz += ab.z * ab.z * a; sxz += ab.x * ab.z * a;
      pend += (1 - ab.y) * a; area += a;
    }
    const angulo = 0.5 * Math.atan2(2 * sxz, sxx - szz);   // vector propio principal
    const teja = [Math.cos(angulo), Math.sin(angulo), area > 0 ? pend / area : 0, 0];
    for (const [p, n] of tris) {
      for (const [x, y, z] of p) {
        t.pos.push(x, y, z);
        t.nor.push(n.x, n.y, n.z);
        t.teja.push(...teja);
        t.det.push(0, 0, 0, 0);
        t.uv.push(u0 + ((x - xmin) / (xmax - xmin || 1)) * (u1 - u0),
          v0 + ((z - zmin) / (zmax - zmin || 1)) * (v1 - v0));
      }
    }
  }

  tejado(anillos, y, uvRect) {
    const contorno = anillos[0].map(([x, z]) => new THREE.Vector2(x, z));
    const huecos = anillos.slice(1).map((a) => a.map(([x, z]) => new THREE.Vector2(x, z)));
    const puntos = contorno.concat(...huecos);
    const caras = THREE.ShapeUtils.triangulateShape(contorno, huecos);
    let xmin = Infinity; let xmax = -Infinity; let zmin = Infinity; let zmax = -Infinity;
    for (const p of contorno) {
      xmin = Math.min(xmin, p.x); xmax = Math.max(xmax, p.x);
      zmin = Math.min(zmin, p.y); zmax = Math.max(zmax, p.y);
    }
    const [u0, v0, u1, v1] = uvRect;
    const t = this.tejados;
    for (let [a, b, c] of caras) {
      const pa = puntos[a]; const pb = puntos[b]; const pc = puntos[c];
      // Normal hacia arriba: componente y de (b − a) × (c − a) positiva
      if ((pb.y - pa.y) * (pc.x - pa.x) - (pb.x - pa.x) * (pc.y - pa.y) < 0) [b, c] = [c, b];
      for (const i of [a, b, c]) {
        const p = puntos[i];
        t.pos.push(p.x, y, p.y);
        t.nor.push(0, 1, 0);
        t.teja.push(1, 0, 0, 0);
        t.det.push(0, 0, 0, 0);
        t.uv.push(u0 + ((p.x - xmin) / (xmax - xmin || 1)) * (u1 - u0),
          v0 + ((p.y - zmin) / (zmax - zmin || 1)) * (v1 - v0));
      }
    }
  }

  // Cuadrilátero del grupo de tejados: 4 esquinas [x, y, z], su pieza y sus datos por esquina.
  // «uvDe» da la UV del atlas (las cumbreras toman el color de su tejado)
  piezaTejado(esquinas, pieza, datos, uvDe) {
    const [a, b, c] = esquinas.map((p) => new THREE.Vector3(...p));
    const n = b.sub(a).cross(c.sub(a)).normalize();
    const t = this.tejados;
    for (const i of [0, 1, 2, 0, 2, 3]) {
      const p = esquinas[i];
      t.pos.push(...p);
      t.nor.push(n.x, n.y, n.z);
      t.teja.push(1, 0, 0, pieza);
      t.det.push(...datos[i]);
      t.uv.push(...uvDe(p[0], p[2]));
    }
  }

  // Placa o claraboya: tapa inclinada como el tejado y su canto. [x, y, z, ancho, fondo, giro, dy/dx, dy/dz]
  placa([x, y, z, w, h, giro, gx, gz], pieza, nu, nv, uvDe) {
    const c = Math.cos(giro); const s = Math.sin(giro);
    const e = [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([a, b]) => {
      const dx = (a * w * c - b * h * s) / 2; const dz = (a * w * s + b * h * c) / 2;
      return [x + dx, y + gx * dx + gz * dz, z + dz];
    });
    this.piezaTejado(e, pieza, [[0, 0], [0, nv], [nu, nv], [nu, 0]].map(([u, v]) => [u, v, w / nu, h / nv]), uvDe);
    const canto = [0, 0, w / nu, h / nv];
    for (let i = 0; i < 4; i++) {
      const p = e[i]; const q = e[(i + 1) % 4];
      this.piezaTejado([p, [p[0], p[1] - 0.2, p[2]], [q[0], q[1] - 0.2, q[2]], q], pieza, [canto, canto, canto, canto], uvDe);
    }
  }

  cumbrera([x0, y0, z0, x1, y1, z1], uvDe) {
    const largo = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const plano = Math.hypot(x1 - x0, z1 - z0) || 1;
    const px = (-(z1 - z0) / plano) * CUMBRERA.medio; const pz = ((x1 - x0) / plano) * CUMBRERA.medio;
    const arriba = [[x0, y0 + CUMBRERA.sube, z0], [x1, y1 + CUMBRERA.sube, z1]];
    for (const l of [1, -1]) {
      const pie = [[x0 + px * l, y0 - CUMBRERA.baja, z0 + pz * l], [x1 + px * l, y1 - CUMBRERA.baja, z1 + pz * l]];
      const e = [arriba[0], pie[0], pie[1], arriba[1]];
      const d = [[0, 0, 0, 0], [0, 1, 0, 0], [largo, 1, 0, 0], [largo, 0, 0, 0]];
      if (l > 0) this.piezaTejado(e, PIEZA.cumbrera, d, uvDe);
      else this.piezaTejado([e[0], e[3], e[2], e[1]], PIEZA.cumbrera, [d[0], d[3], d[2], d[1]], uvDe);
    }
  }

  // Caja del grupo de muros (con su luz y su sombra) y su tapa
  cajaMuro(x, z, lado, giro, base, alto, color, semilla) {
    const c = (Math.cos(giro) * lado) / 2; const s = (Math.sin(giro) * lado) / 2;
    const e = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]);
    const datos = [1, semilla]; const datos2 = [0, 1, ESTILOS.hormigon, 0];
    for (let i = 0; i < 4; i++) this.muro(e[i], e[(i + 1) % 4], base, alto, color, datos, datos2);
    const m = this.muros;
    for (const i of [0, 2, 1, 0, 3, 2]) {
      m.pos.push(e[i][0], base + alto, e[i][1]);
      m.nor.push(0, 1, 0);
      m.col.push(color.r, color.g, color.b);
      m.uvMuro.push(0.5, 1);
      m.muro.push(10, 1, lado, semilla);
      m.muro2.push(...datos2);
      m.real.push(...SIN_REAL);
    }
  }

  chimenea([x, y, z, lado, alto, giro, hex], semilla) {
    const color = new THREE.Color(hex);
    this.real = SIN_REAL;
    const h = CHIMENEA.hundida + alto;
    this.cajaMuro(x, z, lado, giro, y - CHIMENEA.hundida, h, color, semilla);
    // Sombrerete: losa que vuela un poco sobre la boca, separada por cuatro patas que no se ven
    this.cajaMuro(x, z, lado * 0.7, giro, y + alto, CHIMENEA.separa, new THREE.Color(0x1c1a18), semilla);
    this.cajaMuro(x, z, lado + CHIMENEA.vuelo * 2, giro, y + alto + CHIMENEA.separa, CHIMENEA.sombrerete,
      color.clone().multiplyScalar(0.8), semilla);
  }

  detallesTejado(d, caja, uvRect, semilla) {
    const [u0, v0, u1, v1] = uvRect;
    const [xmin, zmin, xmax, zmax] = caja;
    const uvDe = (x, z) => [u0 + THREE.MathUtils.clamp((x - xmin) / (xmax - xmin || 1), 0, 1) * (u1 - u0),
      v0 + THREE.MathUtils.clamp((z - zmin) / (zmax - zmin || 1), 0, 1) * (v1 - v0)];
    for (const p of d.placas ?? []) this.placa(p, PIEZA.placa, p[8], p[9], uvDe);
    for (const p of d.claraboyas ?? []) {
      this.placa(p, p[8] === 'clara' ? PIEZA.clara : PIEZA.vidrio, Math.max(1, Math.round(p[3])), Math.max(1, Math.round(p[4] / 2)), uvDe);
    }
    for (const c of d.cumbreras ?? []) this.cumbrera(c, uvDe);
    for (const c of d.chimeneas ?? []) this.chimenea(c, semilla);
  }

  geometria() {
    const m = this.muros;
    const t = this.tejados;
    // Cada cara de muro llega con 6 vértices, dos repetidos: se guardan 4 y un índice
    const unicos = [];
    const indices = [];
    for (let i = 0; i < m.pos.length / 3; i += 6) {
      const base = unicos.length;
      const cara = [];
      for (let k = 0; k < 6; k++) {
        const v = i + k;
        let j = cara.findIndex((w) => m.pos[w * 3] === m.pos[v * 3] && m.pos[w * 3 + 1] === m.pos[v * 3 + 1]
          && m.pos[w * 3 + 2] === m.pos[v * 3 + 2] && m.uvMuro[w * 2] === m.uvMuro[v * 2] && m.uvMuro[w * 2 + 1] === m.uvMuro[v * 2 + 1]);
        if (j < 0) { j = cara.length; cara.push(v); unicos.push(v); }
        indices.push(base + j);
      }
    }
    const nIndices = indices.length;
    const nMuros = unicos.length;
    // Los tejados llegan en triángulos sueltos: cada vértice que coincide en todo con uno reciente se reutiliza
    const unicosT = [];
    const indicesT = [];
    const igualT = (a, b) => ['pos', 'nor', 'uv', 'teja', 'det'].every((c) => {
      const n = ANCHO_TEJADO[c];
      for (let k = 0; k < n; k++) if (t[c][a * n + k] !== t[c][b * n + k]) return false;
      return true;
    });
    for (let v = 0; v < t.pos.length / 3; v++) {
      let j = unicosT.length - 1;
      const tope = Math.max(0, j - 7);
      while (j >= tope && !igualT(unicosT[j], v)) j--;
      if (j < tope) { j = unicosT.length; unicosT.push(v); }
      indicesT.push(j);
    }
    const nTejados = unicosT.length;
    const total = nMuros + nTejados;
    const g = new THREE.BufferGeometry();
    // Muros y tejados comparten atributos (cada material lee los suyos): «uv» es la del atlas en los
    // tejados y los metros a lo largo y sobre la base en los muros; «aReal», en los tejados, la teja, y
    // «aMuro» las medidas de cada pieza (placas, claraboyas, cumbreras)
    const pon = (nombre, Tipo, componentes, muros, tejados, ancho, relleno, escala = 1, medio = false) => {
      const datos = new Tipo(total * componentes);
      if (relleno) datos.fill(relleno);
      const mete = (lista, n, desde, orden) => {
        for (let i = 0; i < n; i++) {
          for (let k = 0; k < ancho; k++) {
            const v = lista[(orden ? orden[i] : i) * ancho + k] * escala;
            datos[(desde + i) * componentes + k] = medio ? THREE.DataUtils.toHalfFloat(v) : escala === 1 ? v : Math.round(v);
          }
        }
      };
      if (muros) mete(muros, nMuros, 0, unicos);
      if (tejados) mete(tejados, nTejados, nMuros, unicosT);
      if (Tipo === Uint16Array && medio) g.setAttribute(nombre, new THREE.Float16BufferAttribute(datos, componentes));
      else g.setAttribute(nombre, new THREE.BufferAttribute(datos, componentes, escala !== 1));
      return datos;
    };
    pon('position', Float32Array, 3, m.pos, t.pos, 3);
    pon('normal', Int16Array, 4, m.nor, t.nor, 3, 0, 32767);
    pon('color', Uint16Array, 4, m.col, null, 3, 65535, 65535);
    pon('uv', Float32Array, 2, m.uvMuro, t.uv, 2);
    // Coma flotante de 16 bits: 1 cm de error como mucho en alturas, y semilla y marcas exactas
    pon('aMuro', Uint16Array, 4, m.muro, t.det, 4, 0, 1, true);
    pon('aMuro2', Uint16Array, 4, m.muro2, null, 4);
    pon('aReal', Uint16Array, 4, m.real, t.teja, 4, 0, 1, true);
    for (const i of indicesT) indices.push(nMuros + i);
    g.setIndex(new THREE.BufferAttribute(total > 65535 ? Uint32Array.from(indices) : Uint16Array.from(indices), 1));
    g.addGroup(0, nIndices, 0);
    g.addGroup(nIndices, indicesT.length, 1);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return { geometria: g, triangulos: indices.length / 3 };
  }
}

export function materialFachada(recetas) {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uVentanasEncendidas = LUCES_FACHADA.encendidas;
    shader.uniforms.uRecetas = { value: recetas };
    shader.uniforms.uIntensidadVentanas = LUCES_FACHADA.intensidad;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec4 aMuro;
attribute vec4 aMuro2;
attribute vec4 aReal;
varying vec2 vUvMuro;
flat varying vec4 vMuro;
flat varying vec4 vMuro2;
flat varying vec4 vReal;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vUvMuro = uv;
vMuro = aMuro;
vMuro2 = aMuro2;
vReal = aReal;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
${CALIDAD.base === 'bajo' ? '#define FACHADA_SIMPLE' : ''}
${GLSL_FACHADA}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float vidrioFachada = 0.0;
diffuseColor.rgb = fachada(diffuseColor.rgb, vidrioFachada);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = mix(rugosidadF, 0.12, vidrioFachada);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
metalnessFactor = metalF * (1.0 - vidrioFachada);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifndef FACHADA_SIMPLE
normal = relievePBR(-vViewPosition, normal, alturaF, faceDirection);
#endif`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += colorLuzFachada * luzFachada * uIntensidadVentanas;`)
      .replace('#include <common>', `#include <common>
uniform float uIntensidadVentanas;`);
  };
  material.customProgramCacheKey = () => `fachada-v10-${CALIDAD.base}`;
  return material;
}

// Sombra de los muros: igual que la normal, salvo que las barandillas dejan pasar la luz entre barrotes
export function materialSombra() {
  const material = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec4 aMuro;
attribute vec4 aMuro2;
varying vec3 vBaranda;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vBaranda = vec3(uv, aMuro2.z > 6.5 ? aMuro.x : 0.0);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vBaranda;`)
      .replace('void main() {', `void main() {
if (vBaranda.z > 0.01 && vBaranda.y < vBaranda.z - 0.08 && fract(vBaranda.x / 0.22) > 0.3) discard;`);
  };
  return material;
}

// Teja árabe en relieve (canal y cobija cada 25 cm, filas solapadas cada 38 cm) siguiendo la
// pendiente de cada faldón; en las cubiertas planas, solo grano. El color sigue siendo la
// ortofoto: con tejados sin luz, el relieve no ilumina la foto (ya trae su luz), solo la
// aclara u oscurece según mire cada teja al sol respecto al faldón liso.
const GLSL_TEJADO = /* glsl */ `
varying vec3 vPosT;
varying vec3 vTeja;
flat varying float vPieza;
varying vec4 vDet;
uniform vec3 uSolT;
float azarT(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
${GLSL_RELIEVE}
// Normal del triángulo (las mallas de tejado traen la normal vertical aunque tengan pendiente)
vec3 normalFaldon() {
  vec3 n = normalize(cross(dFdx(vPosT), dFdy(vPosT)));
  return n.y < 0.0 ? -n : n;
}
// vTeja = eje de caída del agua del edificio (x, z) y su pendiente media (1 − n.y), de Chunk
float alturaTejado(vec3 pos) {
  float teja = smoothstep(0.005, 0.02, vTeja.z);             // teja desde ~8°; 0 en cubiertas planas
  vec2 baja = vTeja.xy;
  vec2 lado = vec2(-baja.y, baja.x);
  float u = dot(pos.xz, lado);
  float v = dot(pos.xz, baja) / max(1.0 - vTeja.z, 0.3);    // metros a lo largo del faldón
  float da = max(fwidth(u), fwidth(v));
  vec2 id = floor(vec2(u / 0.25, v / 0.38));
  float onda = 0.5 + 0.5 * cos(6.2831 * u / 0.25);
  float fila = abs(fract(v / 0.38) * 2.0 - 1.0);             // solape de filas (sin signo de caída)
  // La onda es suave: aguanta hasta ~2 px por teja antes de dar moiré
  float h = teja * (0.045 * onda + 0.012 * fila * (1.0 - smoothstep(0.02, 0.06, da)) + 0.006 * (azarT(id) - 0.5))
    * (1.0 - smoothstep(0.05, 0.12, da));
  h += (1.0 - teja) * 0.002 * azarT(floor(pos.xz * 25.0)) * (1.0 - smoothstep(0.01, 0.03, da));
  return h;
}
// Color de cada teja: las canales quedan en sombra bajo las cobijas y no hay dos iguales. Media 1,
// para no cambiar el tono de la ortofoto; se va con la distancia antes que el relieve
float tonoTeja(vec3 pos) {
  float teja = smoothstep(0.005, 0.02, vTeja.z);
  vec2 lado = vec2(-vTeja.y, vTeja.x);
  float u = dot(pos.xz, lado) / 0.25;
  float v = dot(pos.xz, vTeja.xy) / max(1.0 - vTeja.z, 0.3) / 0.38;
  float da = max(fwidth(u), fwidth(v));
  float onda = 0.5 + 0.5 * cos(6.2831 * u);
  float junta = smoothstep(0.30, 0.38, abs(fract(v) - 0.5));      // borde de cada fila solapada
  float t = 0.80 + 0.40 * onda + 0.16 * (azarT(vec2(floor(u + 0.5), floor(v))) - 0.5) - 0.10 * junta * onda;
  return mix(1.0, t, teja * (1.0 - smoothstep(0.18, 0.5, da)));
}
// Placas solares, claraboyas y cumbreras: vDet = (módulo u, módulo v, ancho y fondo del módulo en m)
vec3 pintaPieza(vec3 foto, vec3 pos, vec3 n) {
  float sol = max(dot(n, uSolT), 0.0);
  if (vPieza > 3.5) {                                          // teja de cumbrera
    float f = fract(vDet.x / 0.4);
    float lejosC = smoothstep(0.06, 0.2, fwidth(vDet.x));
    float t = 1.0 + 0.14 * (azarT(vec2(floor(vDet.x / 0.4), 3.0)) - 0.5) - 0.35 * (1.0 - smoothstep(0.0, 0.16, f));
    return foto * clamp((0.45 + sol) / (0.45 + max(uSolT.y, 0.0)), 0.7, 1.2) * mix(t, 0.95, lejosC);
  }
  if (n.y < 0.3) return vec3(0.17, 0.18, 0.19);                // canto y estructura, en sombra
  vec2 m = fract(vDet.xy);
  vec2 borde = min(m, 1.0 - m) * vDet.zw;                      // m hasta el marco del módulo
  vec2 pix = max(fwidth(vDet.xy) * vDet.zw, vec2(0.0005));
  float marcoT = 1.0 - min(smoothstep(0.02, 0.02 + pix.x, borde.x), smoothstep(0.02, 0.02 + pix.y, borde.y));
  vec3 mira = normalize(pos - cameraPosition);
  vec3 r = reflect(mira, n);
  float fresnel = 0.05 + 0.6 * pow(1.0 - max(dot(-mira, n), 0.0), 5.0);
  float destello = pow(max(dot(r, uSolT), 0.0), 180.0);
  vec3 cieloT = vec3(0.45, 0.60, 0.80);
  if (vPieza > 2.5) return mix(mix(vec3(0.05, 0.07, 0.08), cieloT, fresnel + 0.06), vec3(0.45), marcoT) + destello * 0.8;
  if (vPieza > 1.5) {                                          // plancha translúcida
    float onda = cos(6.2831 * m.x * vDet.z / 0.12) * (1.0 - smoothstep(0.02, 0.06, pix.x));
    return mix(vec3(0.66, 0.68, 0.66) * (0.8 + 0.2 * sol) * (1.0 + 0.07 * onda), vec3(0.42), marcoT * 0.6);
  }
  vec2 celda = m * vDet.zw / 0.158;                            // células de 15,8 cm
  vec2 dc = min(fract(celda), 1.0 - fract(celda)) * 0.158;
  float hilo = (1.0 - min(smoothstep(0.001, 0.003 + pix.x, dc.x), smoothstep(0.001, 0.003 + pix.y, dc.y)))
    * (1.0 - smoothstep(0.02, 0.06, max(pix.x, pix.y)));
  vec3 azul = vec3(0.012, 0.022, 0.055) * (0.9 + 0.25 * azarT(floor(vDet.xy)));
  vec3 c = mix(azul + 0.02 * sol, vec3(0.16, 0.18, 0.22), hilo * 0.5);
  c = mix(c, cieloT, fresnel) + destello * 1.2;
  return mix(c, vec3(0.50, 0.52, 0.54), marcoT);
}
`;

function materialTejado(atlas, sinLuz) {
  const material = sinLuz
    ? new THREE.MeshBasicMaterial({ map: atlas })
    : new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.8 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSolT = SOL_TEJADOS;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec4 aReal;
attribute vec4 aMuro;
varying vec3 vPosT;
varying vec3 vTeja;
flat varying float vPieza;
varying vec4 vDet;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vPosT = (modelMatrix * vec4(transformed, 1.0)).xyz;
vTeja = aReal.xyz;
vPieza = aReal.w;
vDet = aMuro;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
${GLSL_TEJADO}`);
    if (sinLuz) {
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{
  vec3 nT = normalFaldon();
  vec3 nP = relievePBR(vPosT, nT, alturaTejado(vPosT), 1.0);
  float liso = 0.45 + max(dot(nT, uSolT), 0.0);
  float tono = tonoTeja(vPosT);
  if (vPieza > 0.5) diffuseColor.rgb = vPieza > 3.5 ? pintaPieza(diffuseColor.rgb, vPosT, nT) : diffuse * pintaPieza(vec3(0.0), vPosT, nT);
  else diffuseColor.rgb *= clamp((0.45 + max(dot(nP, uSolT), 0.0)) / liso, 0.6, 1.35) * tono;
}`);
    } else {
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{
  vec3 nT = normalFaldon();
  float tono = tonoTeja(vPosT);
  diffuseColor.rgb = vPieza > 0.5 ? pintaPieza(diffuseColor.rgb, vPosT, nT) : diffuseColor.rgb * tono;
}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
normal = relievePBR(-vViewPosition, normal, alturaTejado(vPosT), faceDirection);`);
    }
  };
  material.customProgramCacheKey = () => `tejado-v5-${sinLuz ? 'foto' : 'luz'}`;
  return material;
}

// Datos por edificio que no dependen del nivel de detalle (color, estilo, lados a la calle…)
function preparaEdificio(f, aspecto) {
  const props = f.properties;
  const anillos = f.geometry.coordinates.map(sinCierre).filter((a) => a.length >= 3);
  if (!anillos.length) return null;
  const exterior = anillos[0];
  const r = azar(props.id * 2654435761);
  const real = FACHADAS_REALES[props.id];
  const estilo = real?.estilo ?? eligeEstilo(props, areaAnillo(exterior), r);
  const paleta = PALETAS[estilo];
  const color = new THREE.Color(paleta[Math.floor(r() * paleta.length)]);
  // Los hex son sRGB y THREE.Color ya los pasa a lineal: no convertir otra vez (oscurece y satura)
  color.offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.12, (r() - 0.5) * 0.08);
  color.multiplyScalar(0.94 + r() * 0.1);
  if (real?.color) color.set(real.color);
  const info = aspecto.edificios[String(props.id)];
  let cx = 0; let cz = 0;
  let xmin = Infinity; let xmax = -Infinity; let zmin = Infinity; let zmax = -Infinity;
  for (const [x, z] of exterior) {
    cx += x; cz += z;
    xmin = Math.min(xmin, x); xmax = Math.max(xmax, x);
    zmin = Math.min(zmin, z); zmax = Math.max(zmax, z);
  }
  return {
    props, anillos, estilo, color, info, real: datosReal(real ?? (CORRECCIONES[props.id]?.sinCiegos ? {} : null)),
    aCalle: new Set(info?.calle ?? []),
    medianeras: new Set(props.medianeras ?? []),
    corrige: CORRECCIONES[props.id],
    semilla: (props.id % 997) + 0.5,
    centro: [cx / exterior.length, cz / exterior.length],
    caja: [xmin, zmin, xmax, zmax],
  };
}

// Añade un edificio a un chunk: con tejado del LiDAR (detalle) o con techo plano (lejos)
function agregaEdificio(chunk, e, tejados) {
  const { props, anillos } = e;
  const lidar = tejados?.edificios[String(props.id)];
  const perfiles = lidar?.p;
  chunk.real = e.real;
  anillos.forEach((anillo, k) => {
    for (let i = 0; i < anillo.length; i++) {
      const lado = k === 0 ? e.corrige?.lados?.[i] : undefined;
      const datos = [lado?.plantas ?? e.corrige?.plantas ?? props.plantas ?? 1, e.semilla];
      const calle = k === 0 && (lado?.calle || e.aCalle.has(i));
      const ciega = k === 0 && (lado?.ciego || (e.medianeras.has(i) && !lado?.calle));
      const datos2 = [calle ? 1 : 0, ciega ? 1 : 0, ESTILOS[e.estilo], i];
      const perfil = perfiles?.[k]?.[i];
      const receta = k === 0 ? e.recetas?.[i] : null;
      if (receta) {
        const conVolumen = Boolean(tejados) && CALIDAD.base !== 'bajo';
        datos2[0] += 4 * receta.fila + (conVolumen ? 2 : 0);
        if (conVolumen) {
          chunk.muroReceta(anillo[i], anillo[(i + 1) % anillo.length], props.base_y, perfil, receta.alto, e.color, datos, datos2, receta.pared);
          continue;
        }
        if (receta.pared.remate) {
          chunk.remate(anillo[i], anillo[(i + 1) % anillo.length], props.base_y, perfil ? receta.alto : props.height, e.color, datos, datos2, receta.pared.remate);
        }
      }
      if (perfil && perfil.length >= 4) {
        chunk.muroPerfil(anillo[i], anillo[(i + 1) % anillo.length], props.base_y, perfil, e.color, datos, datos2);
      } else {
        chunk.muro(anillo[i], anillo[(i + 1) % anillo.length], props.base_y, props.height, e.color, datos, datos2);
      }
    }
  });
  const uvRect = e.info?.uv ?? [0, 0, 0, 0];
  if (lidar) {
    chunk.tejadoMalla(tejados, lidar.t, lidar.ref, e.caja, uvRect);
    chunk.tejadoMalla(tejados, lidar.a, lidar.ref, e.caja, uvRect);
  } else chunk.tejado(anillos, props.base_y + props.height, uvRect);
  const detalles = tejados?.detalles[String(props.id)];
  if (detalles) chunk.detallesTejado(detalles, e.caja, uvRect, e.semilla);
  return Boolean(lidar);
}

// Edificios por celdas de «celdaM» metros con dos niveles de detalle:
// - simple (techo plano y un muro recto por lado): todos, desde el principio
// - detalle (tejados y aleros del LiDAR, muros que siguen el tejado): solo las celdas a menos
//   de «distanciaDetalle» de la cámara; se genera al acercarse (una celda cada vez, a trozos de
//   unos milisegundos por fotograma con «avanza») y se libera al alejarse, que en móvil la
//   memoria es escasa
export function creaEdificios(geojson, aspecto, atlas, rejilla, opciones) {
  const {
    tejadosSinLuz, tejados = null, celdaM = 250, distanciaDetalle = Infinity, proyectaSombras = true,
  } = opciones;
  const { ancho, alto } = rejilla;
  const columnas = Math.ceil(ancho / celdaM);
  const celdas = new Map();
  let sinAspecto = 0;
  for (const f of geojson.features) {
    const e = preparaEdificio(f, aspecto);
    if (!e) continue;
    if (!e.info) sinAspecto++;
    const col = Math.max(0, Math.floor((e.centro[0] + ancho / 2) / celdaM));
    const fila = Math.max(0, Math.floor((e.centro[1] + alto / 2) / celdaM));
    const clave = fila * columnas + col;
    if (!celdas.has(clave)) {
      celdas.set(clave, { clave, edificios: [], caja: [Infinity, Infinity, -Infinity, -Infinity], simple: null, detalle: null });
    }
    const c = celdas.get(clave);
    c.edificios.push(e);
    c.caja = [Math.min(c.caja[0], e.caja[0]), Math.min(c.caja[1], e.caja[1]),
      Math.max(c.caja[2], e.caja[2]), Math.max(c.caja[3], e.caja[3])];
  }

  const conReceta = [...celdas.values()].flatMap((c) => c.edificios).filter((e) => RECETAS[e.props.id]);
  const lados = new Map(conReceta.map((e) => [e, ladosDe({ properties: e.props, geometry: { coordinates: e.anillos } }, tejados)]));
  const { textura, porCasa } = creaRecetas(RECETAS, conReceta.map((e) => ({ id: e.props.id, lados: lados.get(e) })));
  for (const e of conReceta) e.recetas = porCasa.get(e.props.id).map((r, i) => ({ ...r, alto: lados.get(e)[i].alto }));

  const fachada = materialFachada(textura);
  const sombra = conReceta.length && CALIDAD.base !== 'bajo' ? materialSombra() : null;
  const tejado = materialTejado(atlas, tejadosSinLuz);
  const grupo = new THREE.Group();
  grupo.name = 'edificios';
  let conTejadoLidar = 0;

  function construye(celda, conLidar) {
    const chunk = new Chunk();
    let lidar = 0;
    for (const e of celda.edificios) if (agregaEdificio(chunk, e, conLidar ? tejados : null)) lidar++;
    return termina(celda, conLidar, chunk, lidar);
  }

  function termina(celda, conLidar, chunk, lidar) {
    const { geometria, triangulos } = chunk.geometria();
    const malla = new THREE.Mesh(geometria, [fachada, tejado]);
    malla.name = `edificios_${celda.clave}_${conLidar ? 'detalle' : 'simple'}`;
    malla.castShadow = proyectaSombras;
    if (sombra && conLidar) malla.customDepthMaterial = sombra;
    malla.receiveShadow = true;
    malla.userData.sombrasPropias = true;      // render.configuraSombras no las toca
    grupo.add(malla);
    trocea(malla, 'edificios');
    sueltaVertices(geometria);
    return { malla, triangulos, lidar };
  }

  const conLod = Boolean(tejados);
  if (conLod && CALIDAD.celdas?.tipos.edificios) simplesJuntos();
  else for (const celda of celdas.values()) celda.simple = construye(celda, false);

  // Móvil: los simples de todas las celdas en una sola malla (dos llamadas en vez de dos por celda).
  // «visible» quita o pone sus trozos (celdas.js)
  function simplesJuntos() {
    const chunk = new Chunk();
    const porciones = [[], []];                    // muros y tejados, como los grupos de Chunk.geometria
    const cuentas = () => [chunk.muros.pos.length / 3, chunk.tejados.pos.length / 3];
    for (const celda of celdas.values()) {
      const antes = cuentas();
      for (const e of celda.edificios) agregaEdificio(chunk, e, null);
      cuentas().forEach((n, k) => porciones[k].push({ desde: antes[k], hasta: n, de: celda }));
      celda.simple = { triangulos: cuentas().reduce((s, n, k) => s + n - antes[k], 0) / 3, lidar: 0 };
    }
    const [muros] = cuentas();
    for (const p of porciones[1]) { p.desde += muros; p.hasta += muros; }
    const { geometria } = chunk.geometria();
    const malla = new THREE.Mesh(geometria, [fachada, tejado]);
    malla.name = 'edificios_simples';
    malla.receiveShadow = true;
    malla.userData.sombrasPropias = true;
    grupo.add(malla);
    const registro = trocea(malla, 'edificios', { porciones });
    sueltaVertices(geometria);
    for (const celda of celdas.values()) {
      const suyas = malla.userData.lista.filter((c) => c.de === celda);
      let visible = true;
      celda.simple.malla = {
        get visible() { return visible; },
        set visible(si) {
          if (si === visible) return;
          visible = si;
          for (const c of suyas) c.oculta = !si;
          registro.hecho = false;
        },
      };
    }
  }

  const distancia2D = (celda, x, z) => {
    const [x0, z0, x1, z1] = celda.caja;
    return Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
  };

  // Llamar de vez en cuando con la posición de la cámara. «todo»: genera ya todas las
  // celdas cercanas (al cargar, antes de mostrar nada)
  function actualiza(posicion, { todo = false } = {}) {
    if (!conLod) return;
    const pendientes = [];
    for (const celda of celdas.values()) {
      const d = distancia2D(celda, posicion.x, posicion.z);
      const quiere = d < distanciaDetalle;
      if (quiere && !celda.detalle) pendientes.push([d, celda]);
      if (!quiere && celda.detalle && d > distanciaDetalle * 1.5 + 50) {
        grupo.remove(celda.detalle.malla);
        dejaDeVigilar(celda.detalle.malla.userData.celdas);
        celda.detalle.malla.geometry.dispose();
        conTejadoLidar -= celda.detalle.lidar;
        celda.detalle = null;
      }
      if (celda.detalle) celda.detalle.malla.visible = quiere;
      celda.simple.malla.visible = !(quiere && celda.detalle);
    }
    pendientes.sort((a, b) => a[0] - b[0]);
    if (todo) {
      enObra = null;
      for (const [, celda] of pendientes) estrena(celda, construye(celda, true));
    } else if (!enObra && pendientes.length) {
      enObra = { celda: pendientes[0][1], chunk: new Chunk(), i: 0, lidar: 0 };
    }
  }

  function estrena(celda, detalle) {
    celda.detalle = detalle;
    conTejadoLidar += detalle.lidar;
    celda.simple.malla.visible = false;
  }

  // La celda de detalle en obra: edificio a edificio hasta gastar «presupuestoMs» (cada fotograma)
  let enObra = null;
  function avanza(presupuestoMs = 4) {
    if (!enObra) return;
    const t0 = performance.now();
    const o = enObra;
    const lista = o.celda.edificios;
    while (o.i < lista.length && performance.now() - t0 < presupuestoMs) {
      if (agregaEdificio(o.chunk, lista[o.i], tejados)) o.lidar++;
      o.i++;
    }
    if (o.i < lista.length) return;
    enObra = null;
    if (!o.celda.detalle) estrena(o.celda, termina(o.celda, true, o.chunk, o.lidar));
  }

  if (sinAspecto) console.warn(`[edificios] ${sinAspecto} edificios sin entrada en edificios_aspecto.json`);
  return {
    grupo,
    actualiza,
    avanza,
    edificios: geojson.features.length,
    get mallas() { return grupo.children; },
    get triangulos() {
      let n = 0;
      for (const c of celdas.values()) n += (c.detalle?.malla.visible ? c.detalle.triangulos : c.simple.triangulos);
      return n;
    },
    get conTejadoLidar() { return conTejadoLidar; },
    get celdasDetalle() { return [...celdas.values()].filter((c) => c.detalle).length; },
    celdas: celdas.size,
  };
}
