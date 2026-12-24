// Tráfico por las calles OSM (src/datos/grafoCalles.js): coches que circulan por la derecha a la velocidad
// de cada tipo de vía y frenan antes de las curvas.
//   - Trazada (src/datos/rutaTrafico.js): el eje delantero sigue una línea ya redondeada y el trasero va
//     detrás, a su distancia, como en un coche de verdad: nunca se mueve de lado ni gira en el sitio.
//     De ahí salen también el giro de las ruedas delanteras y lo que ruedan.
//   - Se para ante lo que tenga en su trazada (coches, el jugador, quien camine), cede el paso en los cruces
//     a quien llega antes y en los pasos de cebra a los peatones, y rodea lo que lleve rato parado.
//   - Aparecen y se recolocan solo donde no se les ve.
// Cada uno es un cuerpo cinemático de Rapier: el jugador choca con ellos.
import * as THREE from 'three';
import { CALIDAD } from '../config/calidad.js';
import { TRAFICO } from '../config/trafico.js';
import { siguienteArista } from '../datos/grafoCalles.js';
import { apartarse, apuntaAparcados, creaRuta } from '../datos/rutaTrafico.js';

const KMH = 1 / 3.6;
const POR_DELANTE_M = 50;      // trazada calculada por delante
const MIRA_M = 21;             // hasta dónde mira si hay algo en su camino
const CADA_M = 1.5;            // y cada cuánto
const RADIO = 1.0;             // medio ancho del coche con algo de aire
const DIRECCION_MAX = 0.62;    // lo que giran las ruedas (rad)

function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const recorta = (v, a, b) => Math.min(b, Math.max(a, v));
const entrePi = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function creaTrafico({ escena, fisica, modelos, grafo, terreno, excluirModelo, flota, aparcados = [], pasos = [] }) {
  const { RAPIER, mundo } = fisica;
  const cantidad = TRAFICO.cantidad[CALIDAD.base] ?? 8;
  const r = azar(20261005);
  const disponibles = Object.values(modelos).filter((m) => m.id !== excluirModelo);
  apuntaAparcados(grafo.aristas, aparcados);
  const aristas = grafo.aristas.filter((a) => a.util);
  const raiz = new THREE.Group();
  raiz.name = 'trafico';
  escena.add(raiz);

  const q = new THREE.Quaternion();
  const qInclina = new THREE.Quaternion();
  const eje = new THREE.Vector3(0, 1, 0);
  const normal = new THREE.Vector3();

  function creaAgente(id) {
    const modelo = disponibles[Math.floor(r() * disponibles.length)];
    const color = new THREE.Color(TRAFICO.colores[Math.floor(r() * TRAFICO.colores.length)]);
    const grupo = new THREE.Group();
    grupo.name = `trafico_${id}`;
    const dibujo = flota.nuevo(modelo.id, color);
    raiz.add(grupo);
    const { largo, ancho, alto, ruedas_flota: ruedas } = modelo.info;
    const cuerpo = mundo.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, -100, 0));
    mundo.createCollider(RAPIER.ColliderDesc.cuboid(Math.min(ancho, 2.0) / 2, alto / 2, largo / 2)
      .setTranslation(0, alto / 2, 0).setFriction(0.5), cuerpo);
    const ejeDelante = ruedas ? ruedas[0].centro[2] : largo * 0.3;
    const ejeDetras = ruedas ? ruedas[2].centro[2] : -largo * 0.28;
    return {
      id, modelo, grupo, dibujo, cuerpo, largo, ancho, alto,
      ejeDetras, batalla: ejeDelante - ejeDetras, morro: largo / 2 - ejeDelante, radioRueda: ruedas?.[0].radio ?? 0.34,
      ruta: null, ultima: null, siguiente: null, punto: 0, s: 0, v: 0, parado: 0,
      pos: new THREE.Vector3(), delantero: new THREE.Vector2(), trasero: new THREE.Vector2(),
      rumbo: 0, rodadura: 0, direccion: 0, delante: new THREE.Vector3(0, 0, 1),
      camino: [], desdeS: null, tiempoEstorbo: 0, atras: 0, vAtras: 0, rodeado: null, listo: false,
    };
  }
  const agentes = [];
  for (let i = 0; i < cantidad; i++) agentes.push(creaAgente(i));

  // ¿Lo vería el jugador? (cerca y delante de la cámara, o casi encima)
  const mirada = new THREE.Vector3();
  function seVe(x, z, camara, jugador) {
    const ref = camara?.position ?? jugador;
    const dx = x - ref.x;
    const dz = z - ref.z;
    const d = Math.hypot(dx, dz);
    if (d > TRAFICO.seVeHastaM) return false;
    if (d < 40 || !camara) return true;
    camara.getWorldDirection(mirada);
    const largo = Math.hypot(mirada.x, mirada.z);
    return largo < 0.3 || (dx * mirada.x + dz * mirada.z) / (d * largo) > 0.25;
  }

  function alarga(a) {
    while (a.ultima && a.ruta.fin < a.s + POR_DELANTE_M) {
      const esta = a.ultima;
      a.ultima = a.siguiente;
      a.siguiente = a.ultima ? siguienteArista(a.ultima, r) : null;
      a.ruta.anade(esta, a.ultima, a.desdeS);
      a.desdeS = null;
    }
  }

  const enRuta = { x: 0, z: 0, k: 0 };
  function puntoEn(a, s, desde = a.punto) {
    const { ruta } = a;
    const n = ruta.s.length;
    let i = desde;
    while (i < n - 2 && ruta.s[i + 1] < s) i++;
    const f = n < 2 ? 0 : recorta((s - ruta.s[i]) / Math.max(1e-6, ruta.s[i + 1] - ruta.s[i]), 0, 1);
    enRuta.x = ruta.x[i] + ((ruta.x[i + 1] ?? ruta.x[i]) - ruta.x[i]) * f;
    enRuta.z = ruta.z[i] + ((ruta.z[i + 1] ?? ruta.z[i]) - ruta.z[i]) * f;
    enRuta.k = i;
    return enRuta;
  }

  // Coloca el coche con el eje delantero en a.delantero y el trasero en a.trasero
  function coloca(a) {
    const dx = a.delantero.x - a.trasero.x;
    const dz = a.delantero.y - a.trasero.y;
    const l = Math.hypot(dx, dz) || 1;
    a.delante.set(dx / l, 0, dz / l);
    a.trasero.set(a.delantero.x - a.delante.x * a.batalla, a.delantero.y - a.delante.z * a.batalla);
    a.rumbo = Math.atan2(a.delante.x, a.delante.z);
    a.pos.set(a.trasero.x - a.delante.x * a.ejeDetras, 0, a.trasero.y - a.delante.z * a.ejeDetras);
  }

  function esconde(a) {
    a.listo = false;
    a.grupo.visible = false;
    a.dibujo.quita();
    a.cuerpo.setNextKinematicTranslation({ x: 0, y: -100, z: 0 });
  }

  // Coloca un agente en una calle al azar a la distancia adecuada, lejos de otros y sin que se le vea
  function recoloca(a, jugador, camara) {
    const [dMin, dMax] = TRAFICO.apareceEntreM;
    for (let intento = 0; intento < 60; intento++) {
      const arista = aristas[Math.floor(r() * aristas.length)];
      const s = r() * Math.max(0, arista.largo - 1);
      const x = arista.desde.x + arista.dx * s;
      const z = arista.desde.z + arista.dz * s;
      const d = Math.hypot(x - jugador.x, z - jugador.z);
      if (d < dMin || d > dMax || seVe(x, z, camara, jugador)) continue;
      if (agentes.some((o) => o !== a && o.listo && Math.hypot(o.pos.x - x, o.pos.z - z) < 25)) continue;
      a.ruta = creaRuta(pasos);
      a.ultima = arista;
      a.siguiente = siguienteArista(arista, r);
      a.desdeS = s;
      a.s = 0;
      a.punto = 0;
      alarga(a);
      if (a.ruta.s.length < 4) continue;
      a.delantero.set(a.ruta.x[0], a.ruta.z[0]);
      a.trasero.set(a.delantero.x - arista.dx, a.delantero.y - arista.dz);
      coloca(a);
      a.v = TRAFICO.velocidadKmh[arista.tipo] * KMH * 0.6;
      Object.assign(a, { parado: 0, direccion: 0, tiempoEstorbo: 0, atras: 0, vAtras: 0, rodeado: null, listo: true });
      return true;
    }
    esconde(a);
    return false;
  }

  // Velocidad que permite frenar a tiempo hasta «vFinal» en «distancia» metros
  const vFrenando = (vFinal, distancia) => Math.sqrt(Math.max(0, vFinal * vFinal + 2 * TRAFICO.frenada * 0.45 * Math.max(0, distancia)));

  // Lo más deprisa que se puede ir ahora para llegar a cada curva a su velocidad
  function velocidadDeRuta(a) {
    const { ruta } = a;
    let meta = TRAFICO.velocidadKmh[ruta.de[a.punto].tipo] * KMH;
    for (let i = a.punto + 2; i < ruta.s.length - 2 && ruta.s[i] < a.s + POR_DELANTE_M - 6; i += 2) {
      const r1 = Math.atan2(ruta.x[i] - ruta.x[i - 2], ruta.z[i] - ruta.z[i - 2]);
      const r2 = Math.atan2(ruta.x[i + 2] - ruta.x[i], ruta.z[i + 2] - ruta.z[i]);
      const curva = Math.abs(entrePi(r2 - r1)) / Math.max(0.3, (ruta.s[i + 2] - ruta.s[i - 2]) / 2);
      const v = Math.max(2, Math.sqrt(TRAFICO.aceleracionLateral / Math.max(curva, 1e-4)));
      meta = Math.min(meta, vFrenando(v, ruta.s[i] - a.s));
    }
    if (!a.ultima) meta = Math.min(meta, vFrenando(0, ruta.fin - a.s - 1));
    return meta;
  }

  // Los puntos por los que va a pasar el eje delantero
  function calculaCamino(a) {
    a.camino.length = 0;
    let k = a.punto;
    for (let d = 0; d <= MIRA_M; d += CADA_M) {
      if (a.s + d > a.ruta.fin) break;
      const p = puntoEn(a, a.s + d, k);
      k = p.k;
      a.camino.push({ d, x: p.x, z: p.z });
    }
  }
  // Primer punto del camino a menos de «radio» de (x, z), o −1
  function toca(a, x, z, radio) {
    for (const c of a.camino) if ((c.x - x) ** 2 + (c.z - z) ** 2 < radio * radio) return c.d;
    return -1;
  }
  const PARTES = [-1, 0, 1];
  // Distancia (del eje delantero) al primer punto donde «a» daría con el cuerpo de un coche; −1 si no da
  function daCon(a, o, radio = RADIO * 2) {
    let d = -1;
    for (const p of PARTES) {
      const t = toca(a, o.x + o.fx * p * (o.largo / 2 - RADIO), o.z + o.fz * p * (o.largo / 2 - RADIO), radio);
      if (t >= 0 && (d < 0 || t < d)) d = t;
    }
    return d;
  }
  // Donde se juntan dos trazadas: { mia, suya } en metros, o null
  function seCruzan(a, b) {
    for (const c of a.camino) for (const o of b.camino) if ((c.x - o.x) ** 2 + (c.z - o.z) ** 2 < 4.4) return { mia: c.d, suya: o.d };
    return null;
  }

  // Un vehículo aparcado en medio desde hace rato: trazada nueva que lo rodea
  function rodea(a, o) {
    const estorbos = new Map();
    const cola = [];
    // Las calles que quedan por delante (las de la trazada actual y la que venía)
    for (let i = a.punto; i < a.ruta.de.length; i++) if (cola.at(-1) !== a.ruta.de[i]) cola.push(a.ruta.de[i]);
    if (a.ultima) cola.push(a.ultima);
    const c = { x: o.x, z: o.z, rumbo: Math.atan2(o.fx, o.fz), largo: o.largo, ancho: o.ancho };
    for (const ar of cola) {
      const e = apartarse(ar, c, true);
      if (!e) continue;
      if (e.max < TRAFICO.ruta.limiteM[0] || ar.sentidoUnico) return false;      // no cabe
      estorbos.set(ar, [e]);
    }
    if (!estorbos.size) return false;
    const [ar] = cola;
    const s = (a.delantero.x - ar.desde.x) * ar.dx + (a.delantero.y - ar.desde.z) * ar.dz + 5;
    const ruta = creaRuta(pasos);
    ruta.empieza({ x: a.delantero.x, z: a.delantero.y, arista: ar }, estorbos);
    cola.forEach((x, i) => { if (i < cola.length - 1 || !a.ultima) ruta.anade(x, cola[i + 1] ?? null, i ? null : Math.min(s, ar.largo)); });
    a.ruta = ruta;
    a.s = 0;
    a.punto = 0;
    a.desdeS = null;
    a.rodeado = { x: o.x, z: o.z };
    alarga(a);
    return true;
  }

  // ¿Puede ir marcha atrás «m» metros sin dar con otro coche ni con nadie?
  function libreDetras(a, m, gente = []) {
    const estorba = (x, z, margen) => {
      const rx = x - a.pos.x;
      const rz = z - a.pos.z;
      const detras = -(rx * a.delante.x + rz * a.delante.z);
      return detras > 0 && detras < a.largo / 2 + m + margen && Math.abs(rx * a.delante.z - rz * a.delante.x) < 1 + margen;
    };
    return !agentes.some((o) => o !== a && o.listo && estorba(o.pos.x, o.pos.z, 2.5)) && !gente.some((p) => estorba(p.x, p.z, 0.8));
  }

  function velocidadMeta(a, vehiculos, gente, ocupados, dt) {
    let meta = velocidadDeRuta(a);
    let estorbo = null;
    let hueco = 0;
    const parate = (d) => { meta = Math.min(meta, vFrenando(0, d)); };
    // Otros coches del tráfico
    for (const o of agentes) {
      if (o === a || !o.listo || a.pos.distanceToSquared(o.pos) > 45 * 45) continue;
      const cuerpo = daCon(a, { x: o.pos.x, z: o.pos.z, fx: o.delante.x, fz: o.delante.z, largo: o.largo });
      if (cuerpo >= 0) {
        // Los dos parados estorbándose: tras un rato pasa el de menor número
        if (a.parado > TRAFICO.cruceBloqueadoS && o.parado > TRAFICO.cruceBloqueadoS && a.id < o.id
          && a.delante.dot(o.delante) < 0.7) continue;
        parate(cuerpo - a.morro - TRAFICO.distanciaSeguridadM);
        continue;
      }
      const cruce = seCruzan(a, o);
      if (!cruce) continue;
      // Cede quien está más lejos del punto de cruce; a quien está parado por otra cosa no se le espera
      const primero = cruce.mia < cruce.suya - 0.75 || (Math.abs(cruce.mia - cruce.suya) <= 0.75 && a.id < o.id);
      if (primero || (o.parado > 2 && cruce.suya > 4)) continue;
      parate(cruce.mia - a.morro - 2.5);
    }
    // El jugador y los vehículos que haya dejado por ahí
    for (const o of vehiculos) {
      if ((o.x - a.pos.x) ** 2 + (o.z - a.pos.z) ** 2 > 40 * 40) continue;
      // Si ya lo está rodeando, basta con que quepa justo
      const d = daCon(a, o, a.rodeado && Math.hypot(a.rodeado.x - o.x, a.rodeado.z - o.z) < 0.5 ? RADIO * 2 - 0.2 : undefined);
      if (d < 0) continue;
      const quieto = Math.abs(o.velocidad) < 0.3;
      parate(d - a.morro - (quieto ? TRAFICO.distanciaAparcadoM : TRAFICO.distanciaSeguridadM));
      if (quieto) { estorbo = o; hueco = d - a.morro; }
    }
    // Quien camine por la calzada
    for (const p of gente) {
      if ((p.x - a.pos.x) ** 2 + (p.z - a.pos.z) ** 2 > 30 * 30) continue;
      const d = toca(a, p.x, p.z, RADIO + p.radio);
      if (d >= 0) parate(d - a.morro - 1.5);
    }
    // Pasos de cebra con gente cruzando o esperando
    for (const c of a.ruta.cruces) {
      const falta = c.s - a.s - a.morro - 2.2;
      if (falta < -0.6 || falta > 40 || !ocupados.has(c.paso)) continue;
      if ((a.v * a.v) / 2 > TRAFICO.frenada * (falta + 0.6)) continue;        // ya no da tiempo
      parate(falta);
    }
    // Detrás de un vehículo aparcado en medio: esperar un poco y rodearlo
    a.tiempoEstorbo = estorbo && a.v < 0.3 ? a.tiempoEstorbo + dt : 0;
    if (a.tiempoEstorbo > TRAFICO.paradoPorCocheS) {
      a.tiempoEstorbo = 0;
      // Pegado a él no hay sitio para girar: antes, marcha atrás
      const atras = Math.min(TRAFICO.distanciaAparcadoM - hueco, a.s);
      if (atras > 0.5 && libreDetras(a, atras)) a.atras = atras; else rodea(a, estorbo);
    }
    return meta;
  }

  // vehiculos: [{ x, z, fx, fz, velocidad, largo, ancho }] del jugador; gente: [{ x, z, radio }];
  // ocupados: los pasos de cebra que quiere usar alguien (Set)
  const nadie = new Set();
  function actualiza(dt, { jugador, camara, vehiculos = [], gente = [], ocupados = nadie }) {
    for (const a of agentes) {
      const lejos = !a.listo || Math.hypot(a.pos.x - jugador.x, a.pos.z - jugador.z) > TRAFICO.desapareceM;
      const atascado = a.parado > TRAFICO.recolocaParadoS || (!a.ultima && a.ruta && a.s > a.ruta.fin - 3);
      if (lejos || (atascado && !seVe(a.pos.x, a.pos.z, camara, jugador))) recoloca(a, jugador, camara);
      if (a.listo) calculaCamino(a);
    }
    for (const a of agentes) {
      if (!a.listo) continue;
      let avanza;
      if (a.atras > 0) {
        if (!libreDetras(a, 0.6, gente)) a.atras = 0;
        a.v = 0;
        a.vAtras = Math.min(TRAFICO.marchaAtrasMs, a.vAtras + TRAFICO.aceleracion * 0.5 * dt, 0.15 + a.atras);
        avanza = -Math.min(a.atras, a.vAtras * dt);
        a.atras += avanza;
        if (a.atras <= 0.01) { a.atras = 0; a.tiempoEstorbo = TRAFICO.paradoPorCocheS - 0.5; }
      } else {
        const dv = velocidadMeta(a, vehiculos, gente, ocupados, dt) - a.v;
        a.v = Math.max(0, a.v + recorta(dv, -TRAFICO.frenada * dt, TRAFICO.aceleracion * dt));
        a.vAtras = 0;
        avanza = a.v * dt;
      }
      a.parado = a.v < 0.3 ? a.parado + dt : 0;

      // El eje delantero avanza por la trazada y el trasero lo sigue
      a.s = recorta(a.s + avanza, 0, a.ruta.fin);
      const p = puntoEn(a, a.s, avanza < 0 ? 0 : a.punto);
      a.punto = p.k;
      a.delantero.set(p.x, p.z);
      coloca(a);
      const { ruta } = a;
      const i = Math.min(a.punto + 1, ruta.x.length - 1);
      const j = Math.max(0, i - 2);
      const tangente = Math.atan2(ruta.x[i] - ruta.x[j], ruta.z[i] - ruta.z[j]);
      const quiere = recorta(entrePi(tangente - a.rumbo), -DIRECCION_MAX, DIRECCION_MAX);
      if (avanza) a.direccion += (quiere - a.direccion) * (1 - Math.exp(-dt * 10));
      a.rodadura = (a.rodadura + avanza / a.radioRueda) % (Math.PI * 2);
      if (a.punto > 80) { ruta.olvida(60); a.punto -= 60; }
      alarga(a);

      // Apoyo en el terreno: altura e inclinación según la pendiente
      const y = terreno.alturaEn(a.pos.x, a.pos.z);
      const d = 1.2;
      normal.set(terreno.alturaEn(a.pos.x - d, a.pos.z) - terreno.alturaEn(a.pos.x + d, a.pos.z), 2 * d,
        terreno.alturaEn(a.pos.x, a.pos.z - d) - terreno.alturaEn(a.pos.x, a.pos.z + d)).normalize();
      qInclina.setFromUnitVectors(eje, normal);
      q.setFromAxisAngle(eje, a.rumbo).premultiply(qInclina);
      a.grupo.position.set(a.pos.x, y, a.pos.z);
      a.grupo.quaternion.copy(q);
      a.grupo.visible = true;
      const ref = camara?.position ?? jugador;
      const lejos = Math.hypot(a.pos.x - ref.x, a.pos.z - ref.z) > CALIDAD.distanciaCochesDetalle * 1.5;
      a.grupo.updateMatrix();
      if (raiz.visible) a.dibujo.pon(lejos, a.grupo.matrix, a); else a.dibujo.quita();
      a.cuerpo.setNextKinematicTranslation({ x: a.pos.x, y, z: a.pos.z });
      a.cuerpo.setNextKinematicRotation({ x: q.x, y: q.y, z: q.z, w: q.w });
    }
  }

  return {
    raiz,
    agentes,
    actualiza,
    // Modo fiestas: fuera todos los coches (vuelven a aparecer solos al seguir actualizando)
    retira() {
      for (const a of agentes) {
        esconde(a);
        a.cuerpo.setTranslation({ x: 0, y: -100, z: 0 }, true);
      }
    },
    // Para el minimapa
    posiciones() { return agentes.filter((a) => a.listo).map((a) => ({ x: a.pos.x, z: a.pos.z })); },
    // Para los peatones: dónde está y qué hace cada coche
    vehiculos() {
      return agentes.filter((a) => a.listo).map((a) => ({ x: a.pos.x, z: a.pos.z, fx: a.delante.x, fz: a.delante.z,
        velocidad: a.v, largo: a.largo, ancho: Math.min(a.ancho, 2) }));
    },
  };
}
