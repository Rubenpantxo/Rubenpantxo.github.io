// Peatones: personas de MakeHuman (tools/build_personas.py) que pasean por las aceras
// (config/peatones.js).
// - Red (src/datos/redPeatonal.js): aceras, esquinas y sendas; de una acera a otra solo se pasa por un paso
//   de cebra, y antes de cruzar esperan a que no venga nadie o a que el coche se pare.
// - Cada peatón va por la derecha de su acera y se aparta de quien tenga delante; dos cuerpos no ocupan el
//   mismo sitio. Si un coche parado le corta el paso, lo rodea; si no hay por dónde, se da la vuelta. Si uno
//   se le acerca rápido, se aparta; nunca se deja atropellar.
// - Dibujo: cada peatón es un clon de una de las personas (malla con esqueleto, un material) con
//   su mezclador: «andar» al ritmo de su velocidad y «quieto» al pararse, y encima su manera de andar
//   (andares.js). Los lejanos actualizan la animación con menos frecuencia. Aparecen y desaparecen donde
//   no se les ve.
import { hayAgua } from '../datos/cauce.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as clonaConEsqueleto } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { CALIDAD } from '../config/calidad.js';
import { PEATONES } from '../config/peatones.js';
import { limitaTexturas } from '../escena/texturas.js';
import { cargaModelo, conKtx2 } from '../escena/ktx2.js';
import { compactaMateriales, materialesDe } from '../escena/compacta.js';
import { ligera, preparaLigero, sombraLigera } from '../escena/ligero.js';
import { creaRedPeatonal } from '../datos/redPeatonal.js';
import { creaAndar, sorteaAndar } from './andares.js';
import { corrigePersona } from './corrigePersonas.js';

const CELDA = 10;
const claveCelda = (cx, cz) => `${cx},${cz}`;

function puntoEnAnillo(x, z, anillo) {
  let dentro = false;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const [xi, zi] = anillo[i];
    const [xj, zj] = anillo[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) dentro = !dentro;
  }
  return dentro;
}

// Índice de huellas de edificios en celdas de 10 m: ¿punto dentro? ¿hay alguno cerca?
function indiceEdificios(geo) {
  const celdas = new Map();
  for (const f of geo?.features ?? []) {
    const g = f.geometry;
    const anillos = g.type === 'Polygon' ? [g.coordinates[0]] : g.type === 'MultiPolygon' ? g.coordinates.map((p) => p[0]) : [];
    for (const a of anillos) {
      let x0 = Infinity; let z0 = Infinity; let x1 = -Infinity; let z1 = -Infinity;
      for (const [x, z] of a) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
      const p = { a, x0, z0, x1, z1 };
      for (let cx = Math.floor(x0 / CELDA); cx <= Math.floor(x1 / CELDA); cx++) {
        for (let cz = Math.floor(z0 / CELDA); cz <= Math.floor(z1 / CELDA); cz++) {
          const k = claveCelda(cx, cz);
          if (!celdas.has(k)) celdas.set(k, []);
          celdas.get(k).push(p);
        }
      }
    }
  }
  const dentro = (x, z) => {
    for (const p of celdas.get(claveCelda(Math.floor(x / CELDA), Math.floor(z / CELDA))) ?? []) {
      if (x < p.x0 || x > p.x1 || z < p.z0 || z > p.z1) continue;
      if (puntoEnAnillo(x, z, p.a)) return true;
    }
    return false;
  };
  const cerca = (x, z, r) => {
    for (let cx = Math.floor((x - r) / CELDA); cx <= Math.floor((x + r) / CELDA); cx++) {
      for (let cz = Math.floor((z - r) / CELDA); cz <= Math.floor((z + r) / CELDA); cz++) {
        for (const p of celdas.get(claveCelda(cx, cz)) ?? []) {
          const dx = Math.max(p.x0 - x, 0, x - p.x1);
          const dz = Math.max(p.z0 - z, 0, z - p.z1);
          if (dx * dx + dz * dz < r * r) return true;
        }
      }
    }
    return false;
  };
  return { dentro, cerca };
}

// Índice de los muros y vallas (tools/13_muros.py): ¿hay alguno a menos de r?
function indiceMuros(datos) {
  const celdas = new Map();
  for (const m of datos?.muros ?? []) {
    for (let i = 1; i < m.p.length; i++) {
      const [x0, z0] = m.p[i - 1];
      const [x1, z1] = m.p[i];
      const s = { x0, z0, x1, z1 };
      for (let cx = Math.floor(Math.min(x0, x1) / CELDA); cx <= Math.floor(Math.max(x0, x1) / CELDA); cx++) {
        for (let cz = Math.floor(Math.min(z0, z1) / CELDA); cz <= Math.floor(Math.max(z0, z1) / CELDA); cz++) {
          const k = claveCelda(cx, cz);
          if (!celdas.has(k)) celdas.set(k, []);
          celdas.get(k).push(s);
        }
      }
    }
  }
  return {
    cerca(x, z, r) {
      for (const s of celdas.get(claveCelda(Math.floor(x / CELDA), Math.floor(z / CELDA))) ?? []) {
        const ex = s.x1 - s.x0;
        const ez = s.z1 - s.z0;
        const l2 = ex * ex + ez * ez || 1;
        const k = Math.max(0, Math.min(1, ((x - s.x0) * ex + (z - s.z0) * ez) / l2));
        if (Math.hypot(s.x0 + ex * k - x, s.z0 + ez * k - z) < r) return true;
      }
      return false;
    },
  };
}

// Personas (public/assets/personas/): manifiesto y modelos. En calidad baja, menos variantes.
export async function cargaPersonas(ruta, renderer) {
  const manifiesto = await fetch(`${ruta}personas.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!manifiesto) return null;
  await preparaLigero();
  const cargador = conKtx2(new GLTFLoader()).setMeshoptDecoder(MeshoptDecoder);
  const lista = manifiesto.personas.slice(0, PEATONES.variantes[CALIDAD.base] ?? manifiesto.personas.length);
  const modelos = await Promise.all(lista.map(async (p) => {
    const gltf = await cargaModelo(cargador, `${ruta}${p.archivo}`, CALIDAD.ktx2 && p.archivo_bajo && `${ruta}${p.archivo_bajo}`);
    limitaTexturas(gltf.scene, CALIDAD.texturaMax);
    compactaMateriales(renderer, materialesDe(gltf.scene));
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      o.material.alphaTest = 0.5;          // pelo, cejas y pestañas recortados
      o.material.transparent = false;
      o.material.depthWrite = true;        // el GLB lo trae como transparente (sin profundidad)
      o.material.roughness = 0.85;
      o.material.metalness = 0;
    });
    // Piernas juntas y manos relajadas (el reposo de MakeHuman las tiene abiertas)
    const correccion = corrigePersona(gltf.scene, gltf.animations);
    const clip = (nombre) => gltf.animations.find((a) => a.name === nombre);
    return { correccion, id: p.id, escena: gltf.scene, andar: clip('andar'), quieto: clip('quieto') };
  }));
  return { metrosPorCiclo: manifiesto.metros_por_ciclo, modelos: modelos.filter((m) => m.andar && m.quieto) };
}

const recorta = (v, a, b) => Math.min(b, Math.max(a, v));

// Rectángulo de un coche visto desde arriba, agrandado «margen»: ¿lo corta el segmento a–b?
function cortaCoche(c, ax, az, bx, bz, margen) {
  const medioL = c.largo / 2 + margen;
  const medioA = c.ancho / 2 + margen;
  const l0 = (ax - c.x) * c.fx + (az - c.z) * c.fz;
  const t0 = (ax - c.x) * c.fz - (az - c.z) * c.fx;
  const dl = (bx - c.x) * c.fx + (bz - c.z) * c.fz - l0;
  const dt = (bx - c.x) * c.fz - (bz - c.z) * c.fx - t0;
  let entra = 0;
  let sale = 1;
  for (const [p, d, m] of [[l0, dl, medioL], [t0, dt, medioA]]) {
    if (Math.abs(d) < 1e-6) { if (Math.abs(p) >= m) return false; continue; }
    const u = (-m - p) / d;
    const v = (m - p) / d;
    entra = Math.max(entra, Math.min(u, v));
    sale = Math.min(sale, Math.max(u, v));
  }
  return entra < sale;
}

export function creaPeatones({ calles, caminos, aceras = null, edificios, muros, terreno, personas, pasos = [], aparcados = [],
  altoAcera = () => 0, azar = Math.random }) {
  const P = PEATONES;
  const casas = indiceEdificios(edificios);
  const tapias = indiceMuros(muros);
  // Coches aparcados del pueblo, por celdas: { x, z, fx, fz, largo, ancho }
  const quietos = aparcados.map((c) => ({ x: c.x, z: c.z, fx: Math.sin(c.rumbo), fz: Math.cos(c.rumbo), largo: c.largo, ancho: Math.min(c.ancho, 1.9) }));
  const celdasQuietos = new Map();
  for (const c of quietos) {
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        const k = claveCelda(Math.floor(c.x / CELDA) + i, Math.floor(c.z / CELDA) + j);
        if (!celdasQuietos.has(k)) celdasQuietos.set(k, []);
        celdasQuietos.get(k).push(c);
      }
    }
  }
  const aparcadosEn = (x, z) => celdasQuietos.get(claveCelda(Math.floor(x / CELDA), Math.floor(z / CELDA))) ?? [];
  // ¿Cabe alguien de pie en (x, z)? (con sitio para los hombros)
  const sinPared = (x, z, r = 0.35) => !(casas.dentro(x, z) || casas.dentro(x + r, z) || casas.dentro(x - r, z)
    || casas.dentro(x, z + r) || casas.dentro(x, z - r) || tapias.cerca(x, z, r + 0.1));
  const estaLibre = (x, z) => !hayAgua(x, z, 0.4) && sinPared(x, z) && !aparcadosEn(x, z).some((c) => cortaCoche(c, x, z, x, z, 0.25));
  const red = creaRedPeatonal({ calles, caminos, aceras, pasos, estaLibre, conLosa: (x, z) => altoAcera(x, z) > 0, cercaDeCasas: (x, z) => casas.cerca(x, z, P.edificioCercaM) });
  const { aristas } = red;
  // Donde pueden aparecer, con más probabilidad en las largas
  const deSalida = aristas.filter((e) => e.red > P.redMinimaM && (e.tipo === 'acera' || e.tipo === 'senda') && e.largo > 2);
  const acumulado = [];
  deSalida.reduce((s, e, i) => (acumulado[i] = s + e.largo), 0);
  const total = P.cantidad[CALIDAD.base] ?? P.cantidad.medio;
  const raiz = new THREE.Group();
  raiz.name = 'peatones';
  const variantes = personas?.modelos ?? [];
  const metrosPorCiclo = personas?.metrosPorCiclo ?? 1.39;
  // En calidad baja, con menos triángulos. Solo los que pasean: el personaje del jugador y el público
  // de las fiestas, que se ven de cerca, usan el modelo completo
  const ligeras = new Map();
  const aligera = (malla) => {
    const g = malla.geometry;
    if (!ligeras.has(g)) ligeras.set(g, ligera(g, CALIDAD.ligero.personas));
    malla.geometry = ligeras.get(g);
    sombraLigera(malla);
  };
  const agentes = Array.from({ length: variantes.length ? total : 0 }, (_, i) => {
    const v = variantes[i % variantes.length];
    const objeto = clonaConEsqueleto(v.escena);
    objeto.visible = false;
    let malla = null;
    objeto.traverse((o) => { if (o.isSkinnedMesh) malla = o; });
    if (CALIDAD.ligero) objeto.traverse((o) => { if (o.isMesh) aligera(o); });
    raiz.add(objeto);
    const mezclador = new THREE.AnimationMixer(objeto);
    const andar = mezclador.clipAction(v.andar);
    const quieto = mezclador.clipAction(v.quieto);
    andar.play();
    quieto.play();
    andar.time = azar() * v.andar.duration;
    quieto.time = azar() * v.quieto.duration;
    const estilo = sorteaAndar(v, azar);
    return {
      id: i, objeto, malla, mezclador, andar, quieto, duracionPaso: v.andar.duration, pendiente: 0, turno: i % 3,
      andares: creaAndar(objeto, v, estilo), zancada: estilo.zancada, v: estilo.velocidad,
      derecha: THREE.MathUtils.lerp(...P.derechaM, azar()),
      activo: false, tramo: null, hacia: null, siguiente: null,
      pos: new THREE.Vector2(), rumbo: 0, rapidez: 0,
      parado: 0, espera: null, atasco: 0, rodeo: null, miraRodeo: 0,
    };
  });

  // --- Por dónde sigue
  const otroExtremo = (e, n) => (e.a === n ? e.b : e.a);
  function eligeSiguiente(ag) {
    const { tramo, hacia } = ag;
    const opciones = hacia.aristas.filter((e) => e !== tramo && !(tramo.tipo === 'cebra' && e.tipo === 'cebra'));
    if (!opciones.length) return tramo;                              // se acaba la acera: media vuelta
    const signo = tramo.b === hacia ? 1 : -1;
    const pesos = opciones.map((e) => {
      const s = e.a === hacia ? 1 : -1;
      const recto = Math.max(0, (e.dx * tramo.dx + e.dz * tramo.dz) * signo * s);
      const acaba = otroExtremo(e, hacia).aristas.length === 1 && e.tipo !== 'cebra' ? 0.25 : 1;
      return (0.3 + recto) * acaba;
    });
    let r = azar() * pesos.reduce((x, y) => x + y, 0);
    for (let i = 0; i < opciones.length; i++) { r -= pesos[i]; if (r <= 0) return opciones[i]; }
    return opciones[opciones.length - 1];
  }
  function entra(ag, tramo, desde) {
    ag.tramo = tramo;
    ag.hacia = otroExtremo(tramo, desde);
    ag.siguiente = eligeSiguiente(ag);
  }
  function mediaVuelta(ag) {
    ag.hacia = otroExtremo(ag.tramo, ag.hacia);
    ag.siguiente = eligeSiguiente(ag);
    ag.rodeo = null;
    ag.espera = null;
    ag.atasco = 0;
  }

  // Punto a «d» metros por delante en su camino (d desde lo ya andado del tramo), algo a su derecha
  const punto = { x: 0, z: 0, tramo: null };
  function porDelante(ag, falta, d) {
    let { tramo: e, hacia } = ag;
    let queda = falta - d;
    if (queda < 0 && ag.siguiente !== e) {
      const desde = hacia;
      e = ag.siguiente;
      hacia = otroExtremo(e, desde);
      queda = Math.max(0, e.largo + queda);
    }
    queda = Math.max(0, queda);
    const s = e.b === hacia ? 1 : -1;
    const dx = e.dx * s;
    const dz = e.dz * s;
    // En las esquinas y al final, por el centro
    const lado = e.tipo === 'esquina' ? 0 : ag.derecha * (e.tipo === 'cebra' ? 2.2 : 1) * Math.min(1, queda / 0.8);
    punto.x = hacia.x - dx * queda - dz * lado;
    punto.z = hacia.z - dz * queda + dx * lado;
    punto.tramo = e;
    return punto;
  }

  // --- Pasos de cebra
  const ocupados = new Set();
  function sePuedeCruzar(paso, coches) {
    for (const c of coches) {
      const v = Math.abs(c.velocidad);
      if (v < 0.7) continue;
      const s = Math.sign(c.velocidad);
      const rx = paso.x - c.x;
      const rz = paso.z - c.z;
      const delante = (rx * c.fx + rz * c.fz) * s;
      if (delante < -c.largo / 2 - 1.5) continue;
      if (Math.abs(rx * c.fz - rz * c.fx) > paso.largo / 2 + 1.5) continue;
      if (delante - c.largo / 2 - 1.5 < v * P.margenCebraS) return false;
    }
    return true;
  }

  // --- Coches parados en medio: camino más corto alrededor, por sus esquinas
  function buscaRodeo(ag, meta, coches) {
    const nudos = [{ x: ag.pos.x, z: ag.pos.y, coste: 0, previo: null }];
    for (const c of coches) {
      for (const [l, t] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const a = (c.largo / 2 + 0.55) * l;
        const b = (c.ancho / 2 + 0.55) * t;
        const x = c.x + c.fx * a + c.fz * b;
        const z = c.z + c.fz * a - c.fx * b;
        if (sinPared(x, z, 0.25) && !coches.some((o) => o !== c && cortaCoche(o, x, z, x, z, 0.4))) nudos.push({ x, z, coste: Infinity, previo: null });
      }
    }
    nudos.push({ x: meta.x, z: meta.z, coste: Infinity, previo: null });
    const fin = nudos.at(-1);
    const pendientes = new Set(nudos);
    while (pendientes.size) {
      let n = null;
      for (const x of pendientes) if (!n || x.coste < n.coste) n = x;
      if (n.coste === Infinity) return null;
      if (n === fin) break;
      pendientes.delete(n);
      for (const o of pendientes) {
        const l = Math.hypot(o.x - n.x, o.z - n.z);
        if (n.coste + l >= o.coste) continue;
        // (quien ya está pegado a un coche no queda encerrado: evitaCoche lo deja a 0,35 m)
        if (coches.some((c) => cortaCoche(c, n.x, n.z, o.x, o.z, 0.3))) continue;
        let pared = false;
        for (let s = 0.5; s < l && !pared; s += 0.5) pared = !sinPared(n.x + ((o.x - n.x) * s) / l, n.z + ((o.z - n.z) * s) / l, 0.2);
        if (pared) continue;
        o.coste = n.coste + l;
        o.previo = n;
      }
    }
    const camino = [];
    for (let n = fin; n?.previo; n = n.previo) camino.unshift(n);
    return camino.length ? camino : null;
  }

  // Coches parados cerca de él (los del juego y los aparcados del pueblo)
  const cerca = [];
  function parados(ag, coches) {
    cerca.length = 0;
    for (const c of coches) if (Math.abs(c.velocidad) < 1 && (c.x - ag.pos.x) ** 2 + (c.z - ag.pos.y) ** 2 < 144) cerca.push(c);
    if (cerca.length || ag.rodeo) for (const c of aparcadosEn(ag.pos.x, ag.pos.y)) cerca.push(c);
    return cerca;
  }

  // --- Aparecer
  const delanteCamara = new THREE.Vector3();
  const visibleM = P.visibleHastaM[CALIDAD.base] ?? 90;
  function seVe(x, z, jugador, camara) {
    const dx = x - jugador.x;
    const dz = z - jugador.z;
    const d = Math.hypot(dx, dz);
    if (d > visibleM + 3) return false;
    if (!camara) return true;
    camara.getWorldDirection(delanteCamara);
    const largo = Math.hypot(delanteCamara.x, delanteCamara.z);
    return largo < 0.3 || (dx * delanteCamara.x + dz * delanteCamara.z) / (d * largo) > 0.2;
  }
  function aparece(ag, jugador, camara) {
    const [dMin, dMax] = P.apareceEntreM;
    for (let intento = 0; intento < 40 && deSalida.length; intento++) {
      const r = azar() * acumulado.at(-1);
      let i = 0;
      let j = acumulado.length - 1;
      while (i < j) { const m = (i + j) >> 1; if (acumulado[m] < r) i = m + 1; else j = m; }
      const e = deSalida[i];
      const s = azar() * e.largo;
      const x = e.a.x + e.dx * s;
      const z = e.a.z + e.dz * s;
      const d = Math.hypot(x - jugador.x, z - jugador.z);
      if (d < dMin || d > dMax || seVe(x, z, jugador, camara)) continue;
      if (agentes.some((o) => o.activo && (o.pos.x - x) ** 2 + (o.pos.y - z) ** 2 < 4)) continue;
      ag.pos.set(x, z);
      entra(ag, e, azar() < 0.5 ? e.a : e.b);
      const signo = e.b === ag.hacia ? 1 : -1;
      ag.rumbo = Math.atan2(e.dx * signo, e.dz * signo);
      Object.assign(ag, { activo: true, parado: 0, espera: null, atasco: 0, rodeo: null, rapidez: ag.v });
      return;
    }
    ag.activo = false;
  }

  // Apartarse del coche: si viene rápido hacia él, se mueve de lado; y nunca dentro del coche
  function evitaCoche(ag, coche, dt) {
    const rx = ag.pos.x - coche.x;
    const rz = ag.pos.y - coche.z;
    if (rx * rx + rz * rz > P.distanciaCocheM ** 2) return;
    const lz = rx * coche.fx + rz * coche.fz;              // hacia delante del coche
    const lx = rx * coche.fz - rz * coche.fx;              // hacia su derecha
    const avanza = coche.velocidad * Math.sign(lz);        // > 0: el coche se le echa encima
    const semiAncho = coche.ancho / 2 + 0.35;
    const semiLargo = coche.largo / 2 + 0.35;
    if (avanza > 1.5 && Math.abs(lx) < semiAncho + 0.5) {
      const lado = lx >= 0 ? 1 : -1;
      const paso = Math.min(4.0 * dt, P.apartarseM);
      ag.pos.x += coche.fz * lado * paso;
      ag.pos.y -= coche.fx * lado * paso;
    }
    if (Math.abs(lx) < semiAncho && Math.abs(lz) < semiLargo) {      // dentro: fuera por el lado más cercano
      if (semiAncho - Math.abs(lx) < semiLargo - Math.abs(lz)) {
        const sale = semiAncho * (lx >= 0 ? 1 : -1) - lx;
        ag.pos.x += coche.fz * sale;
        ag.pos.y -= coche.fx * sale;
      } else {
        const sale = semiLargo * (lz >= 0 ? 1 : -1) - lz;
        ag.pos.x += coche.fx * sale;
        ag.pos.y += coche.fz * sale;
      }
    }
  }

  const quiere = new THREE.Vector2();
  // Un paso de una persona: hacia dónde va y cuánto avanza
  function anda(ag, vivos, coches, dt) {
    if (ag.parado > 0) { ag.parado -= dt; return; }
    // Lo que le falta de su tramo
    const mide = () => {
      const s = ag.tramo.b === ag.hacia ? 1 : -1;
      return ((ag.hacia.x - ag.pos.x) * ag.tramo.dx + (ag.hacia.z - ag.pos.y) * ag.tramo.dz) * s;
    };
    let falta = mide();
    // En el nudo, o ya andando por el tramo siguiente si ha atajado en la esquina
    const llega = () => {
      if (falta < 0.25) return true;
      const rx = ag.pos.x - ag.hacia.x;
      const rz = ag.pos.y - ag.hacia.z;
      if (Math.hypot(rx, rz) < 0.45) return true;
      const sig = ag.siguiente;
      return falta < 0.9 && sig !== ag.tramo && (rx * sig.dx + rz * sig.dz) * (sig.a === ag.hacia ? 1 : -1) > 0.2;
    };
    const cruza = ag.siguiente.tipo === 'cebra' && ag.siguiente !== ag.tramo ? ag.siguiente.paso : null;
    ag.espera = null;
    if (cruza && falta < 1) {
      ocupados.add(cruza);
      if ((falta < 0.5 || llega()) && !sePuedeCruzar(cruza, coches)) { ag.espera = cruza; ag.atasco = 0; return; }
    }
    for (let i = 0; llega() && i < 4; i++) {
      const nudo = ag.hacia;
      if (ag.siguiente.tipo === 'cebra' && ag.siguiente !== ag.tramo && i) break;      // ese lo mira en el siguiente
      if (ag.siguiente === ag.tramo) { mediaVuelta(ag); falta = mide(); break; }
      entra(ag, ag.siguiente, nudo);
      if (ag.tramo.tipo === 'acera' && azar() < 0.03 * Math.min(1, ag.tramo.largo / 20)) { ag.parado = 2 + azar() * 6; return; }    // se para a mirar
      falta = mide();
    }
    if (ag.tramo.tipo === 'cebra') ocupados.add(ag.tramo.paso);

    // Meta: un poco por delante; si un coche parado corta el camino, por donde se rodea
    const lejos = Math.max(0, falta);
    let meta = porDelante(ag, lejos, 0.9);
    let mx = meta.x;
    let mz = meta.z;
    ag.miraRodeo -= dt;
    if (ag.miraRodeo <= 0) {
      ag.miraRodeo = 0.3;
      ag.rodeo = null;
      const lista = parados(ag, coches);
      if (lista.length) {
        // La primera meta libre más allá de lo que estorba
        let estorba = false;
        for (let d = 0.9; d <= 11; d += 0.8) {
          meta = porDelante(ag, lejos, d);
          const tapada = lista.some((c) => cortaCoche(c, meta.x, meta.z, meta.x, meta.z, 0.45));
          estorba ||= tapada || lista.some((c) => cortaCoche(c, ag.pos.x, ag.pos.y, meta.x, meta.z, 0.3));
          if (d > 3 && !estorba) break;
          if (estorba && !tapada) { ag.rodeo = buscaRodeo(ag, meta, lista); break; }
        }
        if (estorba && !ag.rodeo) ag.rodeo = [];              // no hay por dónde
      }
    }
    if (ag.rodeo) {
      while (ag.rodeo.length > 1 && Math.hypot(ag.rodeo[0].x - ag.pos.x, ag.rodeo[0].z - ag.pos.y) < 0.2) ag.rodeo.shift();
      if (!ag.rodeo.length) { ag.atasco += dt; if (ag.atasco > 1.5) mediaVuelta(ag); return; }
      mx = ag.rodeo[0].x;
      mz = ag.rodeo[0].z;
    }

    quiere.set(mx - ag.pos.x, mz - ag.pos.y);
    const d = quiere.length();
    if (d < 1e-3) return;
    quiere.divideScalar(d);
    // Los demás: apartarse a un lado con tiempo, y no ir más deprisa que el de delante
    let v = ag.v;
    let desvio = 0;
    for (const o of vivos) {
      if (o === ag) continue;
      const rx = o.pos.x - ag.pos.x;
      const rz = o.pos.y - ag.pos.y;
      const r2 = rx * rx + rz * rz;
      if (r2 > P.miraM * P.miraM) continue;
      const delante = rx * quiere.x + rz * quiere.y;
      if (delante <= 0) continue;
      const lado = -rx * quiere.y + rz * quiere.x;            // > 0: a su derecha
      if (Math.abs(lado) > P.hombrosM + 0.1) continue;
      const mismo = Math.sin(o.rumbo) * quiere.x + Math.cos(o.rumbo) * quiere.y;
      if (mismo > 0.5 && o.rapidez > 0.3) {                   // va delante, en su sentido
        if (delante < 1.3) v = Math.min(v, o.rapidez * (delante < 0.9 ? 0.8 : 1));
        continue;
      }
      // De frente o quieto: por su derecha, salvo que esté claramente a ese lado
      desvio += (lado > 0.25 ? -1 : 1) * (1 - Math.sqrt(r2) / P.miraM) * 1.1;
    }
    desvio = recorta(desvio, -0.9, 0.9);
    let dx = quiere.x - quiere.y * desvio;
    let dz = quiere.y + quiere.x * desvio;
    const l = Math.hypot(dx, dz);
    dx /= l;
    dz /= l;
    const paso = Math.min(ag.rodeo || desvio ? v * dt : d, v * dt);
    let x = ag.pos.x + dx * paso;
    let z = ag.pos.y + dz * paso;
    // Sin salirse de la acera (ni de la cebra), salvo para rodear un coche
    if (!ag.rodeo) {
      const { tramo } = ag;
      const maximo = tramo.tipo === 'cebra' ? 1.2 : P.desvioMaxM;
      const lado = -(x - tramo.a.x) * tramo.dz + (z - tramo.a.z) * tramo.dx;
      const antes = -(ag.pos.x - tramo.a.x) * tramo.dz + (ag.pos.y - tramo.a.z) * tramo.dx;
      if (Math.abs(lado) > maximo && Math.abs(lado) > Math.abs(antes)) {
        const sobra = lado - antes;
        x += tramo.dz * sobra;
        z -= tramo.dx * sobra;
      }
    }
    ag.pos.set(x, z);
  }

  // Dos personas no caben en el mismo sitio: se separan, cada una lo que le dejen las paredes
  function separa(vivos) {
    for (let i = 0; i < vivos.length; i++) {
      for (let j = i + 1; j < vivos.length; j++) {
        const a = vivos[i].pos;
        const b = vivos[j].pos;
        let dx = b.x - a.x;
        let dz = b.y - a.y;
        const d = Math.hypot(dx, dz);
        if (d >= P.hombrosM) continue;
        if (d < 1e-3) { dx = 1; dz = 0; } else { dx /= d; dz /= d; }
        const falta = P.hombrosM - d;
        const cabeA = sinPared(a.x - dx * falta, a.y - dz * falta, 0.2);
        const cabeB = sinPared(b.x + dx * falta, b.y + dz * falta, 0.2);
        const parteA = cabeA === cabeB ? 0.5 : cabeA ? 1 : 0;
        a.set(a.x - dx * falta * parteA, a.y - dz * falta * parteA);
        b.set(b.x + dx * falta * (1 - parteA), b.y + dz * falta * (1 - parteA));
      }
    }
  }

  const vivos = [];
  let contador = 0;
  return {
    raiz,
    agentes,
    red,
    get activos() { return vivos.length; },
    // coches: todos los que no son de adorno, { x, z, fx, fz, velocidad, largo, ancho }
    actualiza(dt, { jugador, camara, coches = [], aPie = null, oscuridad = 0 }) {
      vivos.length = 0;
      ocupados.clear();
      if (!aristas.length || !agentes.length || !P.activo) { raiz.visible = false; return; }
      raiz.visible = true;
      const objetivo = Math.round(total * THREE.MathUtils.lerp(1, P.fraccionNoche, oscuridad));
      for (const ag of agentes) {
        if (ag.activo && (Math.hypot(ag.pos.x - jugador.x, ag.pos.y - jugador.z) > P.desapareceM
          || (ag.id >= objetivo && !seVe(ag.pos.x, ag.pos.y, jugador, camara)))) ag.activo = false;
        if (!ag.activo && ag.id < objetivo) aparece(ag, jugador, camara);
        if (ag.activo) vivos.push(ag); else ag.objeto.visible = false;
      }
      for (const ag of vivos) {
        (ag.anterior ??= new THREE.Vector2()).copy(ag.pos);
        anda(ag, vivos, coches, dt);
      }
      separa(vivos);
      for (const ag of vivos) {
        for (const c of coches) evitaCoche(ag, c, dt);
        if (aPie) {                                        // no atravesar al jugador a pie
          const ex = ag.pos.x - aPie.x;
          const ez = ag.pos.y - aPie.z;
          const de = Math.hypot(ex, ez);
          if (de < 0.75 && de > 1e-3) ag.pos.set(aPie.x + (ex / de) * 0.75, aPie.z + (ez / de) * 0.75);
        }
        dibuja(ag, dt, jugador);
        // Lleva un rato queriendo andar sin conseguirlo: se da la vuelta
        if (ag.espera || ag.parado > 0) ag.atasco = 0;
        else if (ag.rapidez < 0.2) ag.atasco += dt;
        else if (!ag.rodeo || ag.rodeo.length) ag.atasco = 0;
        if (ag.atasco > 3) mediaVuelta(ag);
      }
      contador++;
    },
    // Para el tráfico: los que andan por la calzada, y los pasos de cebra que alguien usa o quiere usar
    enCalzada() {
      return vivos.filter((ag) => ag.tramo.tipo === 'cebra' || ag.rodeo).map((ag) => ({ x: ag.pos.x, z: ag.pos.y, radio: 0.4 }));
    },
    pasosOcupados: ocupados,
  };

  function dibuja(ag, dt, jugador) {
    // Rumbo y paso según lo que se ha movido de verdad
    const mx = ag.pos.x - ag.anterior.x;
    const mz = ag.pos.y - ag.anterior.y;
    const rapidez = Math.min(4, Math.hypot(mx, mz) / Math.max(dt, 1e-4));
    ag.rapidez += (rapidez - ag.rapidez) * (1 - Math.exp(-dt * 8));
    let mira = null;
    if (ag.espera) {                                       // de cara a la calle que va a cruzar
      const o = otroExtremo(ag.siguiente, ag.hacia);
      mira = Math.atan2(o.x - ag.pos.x, o.z - ag.pos.y);
    } else if (rapidez > 0.2) mira = Math.atan2(mx, mz);
    if (mira !== null) {
      const giro = Math.atan2(Math.sin(mira - ag.rumbo), Math.cos(mira - ag.rumbo));
      ag.rumbo += giro * (1 - Math.exp(-dt * 7));
    }
    // Animación: mezcla de andar y quieto según la velocidad; el paso al ritmo de lo andado
    const k = THREE.MathUtils.clamp(ag.rapidez / 0.6, 0, 1);
    ag.andar.setEffectiveWeight(k);
    ag.quieto.setEffectiveWeight(1 - k);
    ag.andar.timeScale = Math.max(0.3, ag.rapidez) / ((metrosPorCiclo * ag.zancada) / ag.duracionPaso);
    // Lejos: animación 1 de cada 3 fotogramas, sin sombra y, más allá, sin dibujar
    const dJugador = Math.hypot(ag.pos.x - jugador.x, ag.pos.y - jugador.z);
    const visible = dJugador < visibleM;
    ag.pendiente += dt;
    if (visible && (dJugador < P.animacionCercaM || (contador + ag.turno) % 3 === 0)) {
      ag.andares.antes();
      ag.mezclador.update(ag.pendiente);
      ag.andares.despues(ag.pendiente, ag.andar.time / ag.duracionPaso, k);
      ag.pendiente = 0;
    }
    ag.objeto.position.set(ag.pos.x, terreno.alturaEn(ag.pos.x, ag.pos.y) + (visible ? altoAcera(ag.pos.x, ag.pos.y) : 0), ag.pos.y);
    ag.objeto.rotation.y = ag.rumbo;
    ag.objeto.visible = visible;
    if (ag.malla) ag.malla.castShadow = dJugador < P.sombraHastaM;
  }
}
