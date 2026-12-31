// Modelos de coche (public/assets/coches/, preparados por tools/build_coches.py) y coches
// aparcados donde la ortofoto tenía coches (tools/07_coches_orto.py).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { registraEstatico } from '../fisica/fisica.js';
import { CALIDAD } from '../config/calidad.js';
import { daAcabado } from './acabados.js';
import { sinTransmision } from './cristales.js';
import { capasDeTexturas } from './capas.js';
import { creaLote, normalesCortas, parteSombra, parteVista, recorta, sueldaPosiciones } from './lotes.js';
import { liberaArbol, materialUnido, uneArbol, unePiezas } from './piezasUnidas.js';
import { limitaTexturas } from './texturas.js';
import { enVista, vigila } from './celdas.js';
import { cargaModelo, conKtx2 } from './ktx2.js';
import { conRuedas, estadoRuedas, marcaRuedas, tablaRuedas } from './ruedas.js';
import { compactaMateriales } from './compacta.js';
import { ligera, preparaLigero, reducida, sombraLigera, triangulosDe } from './ligero.js';

const CANDIDATOS_POR_LARGO = 7; // modelos de largo más parecido entre los que se sortea
const DIFERENCIA_MAX_M = 0.5;   // y que no se aparten más de esto del largo medido, si hay alguno así
// Sombras de la flota en media y alta: menos triángulos, sin apartarse de la carrocería más de «error» (parte
// del tamaño del coche: 2 y 5 cm, menos que un punto del mapa de sombras). En calidad baja, CALIDAD.ligero
const SOMBRA = { cerca: { triangulos: 2500, error: 0.005 }, lejos: { triangulos: 1200, error: 0.01 } };

// Texturas comunes a varios modelos (tools/coches_paquete.mjs), cada archivo una sola vez. En las de las
// carrocerías hay una por canal: userData.canal dice cuál (piezasUnidas.js)
function creaTexturasComunes(ruta) {
  const cargador = new THREE.TextureLoader();
  const hechas = new Map();
  const pide = (archivo) => {
    if (!hechas.has(archivo)) {
      hechas.set(archivo, cargador.loadAsync(`${ruta}${archivo}`).then((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.flipY = false;
        return t;
      }));
    }
    return hechas.get(archivo);
  };
  return async (escena, { cuerpo, canal, detalles }) => {
    const materiales = new Set();
    escena.traverse((o) => { if (o.isMesh) materiales.add(o.material); });
    await Promise.all([...materiales].map(async (m) => {
      const hoja = /^detalles_(\d+)/.exec(m.name);
      if (hoja) m.map = await pide(detalles[hoja[1]]);
      else if (m.name === 'pintura' || m.name === 'Interior') {
        m.map = await pide(cuerpo);
        m.userData.canal = canal;
      }
    }));
  };
}

// Con la carrocería abierta de cerca (se rompió al quitarles triángulos en Blender): no se cargan hasta
// rehacerlos con tools/build_coches.py a partir de los originales
const ROTOS = new Set(['byd', 'maxus', 'cls']);

export async function cargaModelosCoches(ruta) {
  const respuesta = await fetch(`${ruta}coches.json`);
  if (!respuesta.ok) throw new Error(`No se pudo leer ${ruta}coches.json`);
  const manifiesto = await respuesta.json();
  await preparaLigero(true);
  const cargador = conKtx2(new GLTFLoader());
  cargador.setMeshoptDecoder(MeshoptDecoder);
  const ponTexturas = creaTexturasComunes(ruta);
  const carga = async (id, info) => {
    const bajo = CALIDAD.ligero ? info.archivo_bajo : null;
    const gltf = await cargaModelo(cargador, `${ruta}${info.archivo}`, bajo && `${ruta}${bajo}`);
    gltf.scene.rotation.y = -(info.desvio ?? 0);          // modelos que vienen torcidos respecto a su eje
    gltf.scene.updateMatrixWorld(true);
    if (info.texturas) await ponTexturas(gltf.scene, info.texturas);
    sinTransmision(gltf.scene);
    daAcabado(id, info, gltf.scene);
    limitaTexturas(gltf.scene, CALIDAD.texturaMax);
    return gltf.scene;
  };
  const entradas = await Promise.all(Object.entries(manifiesto).filter(([id]) => !ROTOS.has(id)).map(async ([id, info]) => {
    return [id, { id, info, escena: await carga(id, info) }];
  }));
  return Object.fromEntries(entradas);
}

// Piezas de una escena de modelo con su matriz respecto a la raíz del modelo
function piezas({ escena }) {
  const lista = [];
  escena.traverse((o) => {
    if (o.isMesh) lista.push({ malla: o, matriz: o.matrixWorld.clone() });
  });
  return lista;
}

// Un modelo ya unido: { cerca, lejos }, cada uno una lista de piezas (unidas, detalles y, aparte, las que
// llevan emisión con textura). «lejos» es la media distancia (null si no hay)
function plantillaCoche(modelo, texturas, primeraRueda) {
  let cerca = unePiezas(piezas(modelo), { texturas });
  for (const { geometria } of cerca) marcaRuedas(geometria, modelo.info.ruedas_flota, primeraRueda);
  let lejos = null;
  // La de media distancia sale de simplificar la completa: los archivos «_lejos» (Blender) tienen la
  // carrocería rota. En calidad baja, además, con una versión aparte para la sombra
  const total = cerca.reduce((s, p) => s + triangulosDe(p.geometria), 0);
  if (!CALIDAD.ligero && total > CALIDAD.cocheLejos.triangulos) {
    lejos = cerca.map((p) => ({ ...p, geometria: reducida(p.geometria, { ...CALIDAD.cocheLejos,
      triangulos: CALIDAD.cocheLejos.triangulos * (triangulosDe(p.geometria) / total),
      atributos: ['normal', 'color', p.detalle ? 'aUvDetalle' : 'uv'] }) }));
  }
  if (CALIDAD.ligero) {
    const { sombraCoche, cocheCerca, cocheLejos } = CALIDAD.ligero;
    const reparte = (opciones) => cerca.map((p) => {
      const parte = triangulosDe(p.geometria) / total;
      return { ...p, geometria: ligera(p.geometria, { ...opciones, sombra: sombraCoche * parte,
        triangulos: opciones.triangulos * parte, atributos: ['normal', 'color', p.detalle ? 'aUvDetalle' : 'uv'] }) };
    });
    if (total > cocheLejos.triangulos) lejos = reparte(cocheLejos);
    cerca = reparte(cocheCerca);
  }
  return { cerca, lejos };
}

// Todos los coches que no conduce el jugador (aparcados y tráfico), en lotes (lotes.js): uno con las
// piezas unidas de todos los modelos, otro con sus detalles y uno por modelo con material propio
export function creaFlota(renderer, modelos) {
  const raiz = new THREE.Group();
  raiz.name = 'flota';
  const texturas = [];
  const unidas = new Map();
  const detalles = new Map();
  const sombras = new Map();
  const propios = [];            // { clave, geometria, material }
  const triangulos = new Map();
  const conLejos = new Set();
  const ruedas = tablaRuedas(modelos);
  for (const modelo of modelos) {
    const { cerca, lejos } = plantillaCoche(modelo, texturas, ruedas.desde.get(modelo.id));
    if (lejos) conLejos.add(modelo.id);
    for (const [nivel, partes] of [['cerca', cerca], ['lejos', lejos]]) {
      if (!partes) continue;
      const clave = `${modelo.id}|${nivel}`;
      for (const { geometria, material, unida, detalle } of partes) {
        if (unida) unidas.set(clave, normalesCortas(parteVista(geometria)));
        else if (detalle) detalles.set(clave, normalesCortas(parteVista(geometria)));
        else propios.push({ clave, geometria: parteVista(geometria), material: conRuedas(material, ruedas.tabla) });
      }
      const sombra = sueldaPosiciones(mergeGeometries(partes.map((p) => parteSombra(p.geometria, ['position']))));
      sombras.set(clave, CALIDAD.ligero ? sombra : recorta(reducida(sombra, { ...SOMBRA[nivel], atributos: [] })));
      triangulos.set(clave, partes.reduce((s, p) => s + triangulosDe(p.geometria), 0));
    }
  }
  const lotes = [creaLote('flota', { vista: unidas, sombra: sombras, material: materialUnido(0xffffff, { ruedas: ruedas.tabla }), maximo: 128 })];
  if (detalles.size) {
    const capas = capasDeTexturas(renderer, texturas, CALIDAD.capasCochesPx);
    lotes.push(creaLote('flota_detalles', { vista: detalles, material: materialUnido(0xffffff, { capas, ruedas: ruedas.tabla }), maximo: 64 }));
  }
  for (const { clave, geometria, material } of propios) {
    lotes.push(creaLote(`flota_${clave}`, { vista: new Map([[clave, geometria]]), material, maximo: 8 }));
  }
  for (const l of lotes) raiz.add(l.raiz);
  const claveDe = (id, lejos) => `${id}|${lejos && conLejos.has(id) ? 'lejos' : 'cerca'}`;
  compactaMateriales(renderer, propios.map((p) => p.material));
  return {
    raiz,
    // lista de { modelo, lejos, matriz, color }: los aparcados cercanos. Devuelve sus triángulos
    reparte(lista) {
      const todos = lista.map((c) => ({ clave: claveDe(c.modelo, c.lejos), matriz: c.matriz, color: c.color }));
      lotes.forEach((l, i) => l.reparte(i === 0 ? todos : todos.filter((c) => l.tiene(c.clave))));
      return todos.reduce((s, c) => s + triangulos.get(c.clave), 0);
    },
    // Un coche suelto que se mueve: pon(lejos, matriz, { rodadura, direccion }) y quita(). En radianes
    nuevo(id, color) {
      const colorYRuedas = new THREE.Vector4();
      const suyos = lotes.filter((l, i) => i === 0 || l.tiene(`${id}|cerca`) || l.tiene(`${id}|lejos`)).map((l) => [l, l.nuevo()]);
      return {
        pon(lejos, matriz, { rodadura = 0, direccion = 0 } = {}) {
          colorYRuedas.set(color.r, color.g, color.b, estadoRuedas(rodadura, direccion));
          for (const [l, i] of suyos) l.pon(i, claveDe(id, lejos), matriz, colorYRuedas);
        },
        quita() { for (const [l, i] of suyos) l.pon(i, null); },
      };
    },
  };
}

function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Orientación sobre el terreno: rumbo (giro sobre Y) e inclinación según la pendiente
function orientacion(terreno, x, z, rumbo, q) {
  const d = 0.8;
  const nx = terreno.alturaEn(x - d, z) - terreno.alturaEn(x + d, z);
  const nz = terreno.alturaEn(x, z - d) - terreno.alturaEn(x, z + d);
  const normal = new THREE.Vector3(nx, 2 * d, nz).normalize();
  const inclinacion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
  return q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rumbo).premultiply(inclinacion);
}

// Color del coche visto en la ortofoto (sRGB) → color de pintura algo más saturado
function colorPintura(rgb, color) {
  color.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
  const hsl = {};
  color.getHSL(hsl);
  // Los grises del aire tiran a azulados por la atmósfera: se desaturan los casi grises
  const s = hsl.s < 0.18 ? hsl.s * 0.3 : Math.min(1, hsl.s * 1.25);
  return color.setHSL(hsl.h, s, Math.min(0.92, Math.max(0.04, hsl.l)));
}

export function creaCochesAparcados(modelos, datos, terreno, { excluir = [], flota }) {
  const disponibles = Object.values(modelos).filter((m) => !excluir.includes(m.id));
  const porModelo = new Map(disponibles.map((m) => [m.id, []]));
  const colocados = [];
  const q = new THREE.Quaternion();
  const color = new THREE.Color();

  datos.coches.forEach((c, i) => {
    const r = azar(i * 7919 + 13);
    // El modelo, entre los de largo más parecido al coche medido en la ortofoto
    // (la medida aérea es aproximada: se acota a turismos normales)
    const largo = Math.min(Math.max(c.largo, 3.6), 5.4);
    const parecidos = disponibles.slice().sort((a, b) => Math.abs(a.info.largo - largo) - Math.abs(b.info.largo - largo))
      .slice(0, CANDIDATOS_POR_LARGO)
      .filter((m, k) => k === 0 || Math.abs(m.info.largo - largo) <= DIFERENCIA_MAX_M);
    const modelo = parecidos[Math.floor(r() * parecidos.length)];
    const y = terreno.alturaEn(c.x, c.z);
    orientacion(terreno, c.x, c.z, c.rumbo, q);
    const matriz = new THREE.Matrix4().compose(new THREE.Vector3(c.x, y, c.z), q.clone(), new THREE.Vector3(1, 1, 1));
    porModelo.get(modelo.id).push({ matriz, color: colorPintura(c.color, color).clone() });
    colocados.push({ modelo: modelo.id, x: c.x, y, z: c.z, cuaternion: q.clone(), info: modelo.info });
  });

  // Tres niveles: modelo completo (cerca), versión ligera (media distancia), los dos en la flota, y
  // un coche genérico para todos (lejos). actualiza() reparte los coches según la distancia a la
  // cámara; más allá del máximo, nada.
  const raiz = new THREE.Group();
  raiz.name = 'coches_aparcados';
  const conjuntos = disponibles.map((modelo) => ({ id: modelo.id, info: modelo.info, lista: porModelo.get(modelo.id) }));
  const generico = creaCocheGenerico(colocados.length);
  generico.malla.name = 'coches_genericos';
  raiz.add(generico.malla);

  const m = new THREE.Matrix4();
  const escalaGenerico = new THREE.Matrix4();
  const p = new THREE.Vector3();
  let triangulos = 0;
  // Los genéricos (los lejanos): solo los que se ven
  let lejanos = [];
  function pintaGenericos() {
    let n = 0;
    for (const { info, matriz, color: tono } of lejanos) {
      if (!enVista(p.setFromMatrixPosition(matriz), info.largo)) continue;
      escalaGenerico.makeScale(Math.min(info.ancho, 2.0), info.alto, info.largo);
      m.multiplyMatrices(matriz, escalaGenerico);
      generico.malla.setMatrixAt(n, m);
      generico.malla.setColorAt(n, tono);
      n++;
    }
    const { malla } = generico;
    malla.count = n;
    malla.visible = n > 0;
    malla.instanceMatrix.needsUpdate = true;
    if (malla.instanceColor) malla.instanceColor.needsUpdate = true;
  }
  vigila(pintaGenericos);
  // distancias: número (solo detalle) o { detalle, lejos, max }; lejos ≤ detalle quita el nivel medio
  function actualiza(posicionCamara, distancias) {
    const { detalle, lejos = 0, max = Infinity } = typeof distancias === 'number' ? { detalle: distancias } : distancias;
    const d2Detalle = detalle * detalle;
    const d2Lejos = lejos * lejos;
    const d2Max = max * max;
    lejanos = [];
    const cercanos = [];
    for (const c of conjuntos) {
      for (const inst of c.lista) {
        const d2 = p.setFromMatrixPosition(inst.matriz).distanceToSquared(posicionCamara);
        if (d2 < d2Detalle || d2 < d2Lejos) cercanos.push({ modelo: c.id, lejos: d2 >= d2Detalle, matriz: inst.matriz, color: inst.color });
        else if (d2 < d2Max) lejanos.push({ info: c.info, matriz: inst.matriz, color: inst.color });
      }
    }
    triangulos = flota.reparte(cercanos);
    pintaGenericos();
    triangulos += lejanos.length * generico.triangulos;
    return triangulos;
  }
  return { raiz, colocados, actualiza, get triangulos() { return triangulos; } };
}

// Coche genérico de lejos (1 × 1 × 1: x ancho, y alto, z largo; delante = +Z): carrocería baja,
// habitáculo oscuro con techo del color del coche y cuatro ruedas. ~150 triángulos.
function creaCocheGenerico(maximo) {
  const caja = (x0, x1, y0, y1, z0, z1) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0)
    .translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  // Habitáculo en trapecio (parabrisas y luna trasera inclinados): la cara de arriba se estrecha
  const habitaculo = caja(-0.44, 0.44, 0.52, 0.92, -0.36, 0.2);
  const pos = habitaculo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0.7) {
      pos.setZ(i, pos.getZ(i) > 0 ? 0.04 : -0.3);
      pos.setX(i, pos.getX(i) * 0.92);
    }
  }
  habitaculo.computeVertexNormals();
  const carroceria = mergeGeometries([
    caja(-0.5, 0.5, 0.16, 0.54, -0.5, 0.5),
    caja(-0.4, 0.4, 0.9, 0.95, -0.29, 0.03),         // techo
  ].map((g) => g.toNonIndexed()));
  const ruedas = [];
  for (const sx of [-0.43, 0.43]) {
    for (const sz of [-0.32, 0.32]) {
      ruedas.push(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 8).rotateZ(Math.PI / 2).translate(sx, 0.2, sz).toNonIndexed());
    }
  }
  const resto = mergeGeometries([habitaculo.toNonIndexed(), ...ruedas]);
  // Una sola malla: el color de la instancia solo tiñe la carrocería (aPintura)
  const oscuro = new THREE.Color(0x1c2026);
  for (const [g, pinta] of [[carroceria, 1], [resto, 0]]) {
    g.setAttribute('aPintura', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(pinta), 1));
  }
  const geometria = mergeGeometries([carroceria, resto]);
  const material = new THREE.MeshLambertMaterial({ color: 0xffffff });
  material.onBeforeCompile = (s) => {
    s.uniforms.uOscuro = { value: oscuro };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aPintura; uniform vec3 uOscuro;')
      .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = mix( uOscuro, vColor.rgb, aPintura );');
  };
  material.customProgramCacheKey = () => 'coche_generico';
  const malla = new THREE.InstancedMesh(geometria, material, maximo);
  malla.setColorAt(0, new THREE.Color(1, 1, 1));     // reserva ya los colores
  malla.frustumCulled = false;
  malla.count = 0;
  malla.visible = false;
  return { malla, triangulos: geometria.attributes.position.count / 3 };
}

// Colisión: una caja fija por coche aparcado: la carrocería, sin los retrovisores (con ellos, dos coches
// enfrentados quitaban hasta 0,8 m de calle)
const CARROCERIA_MAX_M = 1.9;
export function colisionaCochesAparcados(fisica, colocados) {
  const { RAPIER, mundo } = fisica;
  const centro = new THREE.Vector3();
  for (const c of colocados) {
    const { largo, ancho, alto } = c.info;
    centro.set(0, alto / 2, 0).applyQuaternion(c.cuaternion).add(new THREE.Vector3(c.x, c.y, c.z));
    const collider = mundo.createCollider(
      RAPIER.ColliderDesc.cuboid(Math.min(ancho, CARROCERIA_MAX_M) / 2, alto / 2, largo / 2)
        .setTranslation(centro.x, centro.y, centro.z)
        .setRotation({ x: c.cuaternion.x, y: c.cuaternion.y, z: c.cuaternion.z, w: c.cuaternion.w })
        .setFriction(0.6),
    );
    registraEstatico(fisica, collider, c.x, c.z, largo / 2);
  }
}

// Libera las geometrías propias de un coche hecho con preparaCocheJugador
export function liberaCocheJugador({ grupo, ruedas }) {
  liberaArbol(grupo);
  for (const r of ruedas) liberaArbol(r.pivote);
}

// Sombra del coche del jugador con la décima parte de triángulos (calidad baja)
function aligeraSombra(raiz) {
  if (!CALIDAD.ligero) return;
  raiz.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry = ligera(o.geometry, { sombra: Math.max(60, triangulosDe(o.geometry) * CALIDAD.ligero.sombraJugador) });
    sombraLigera(o);
  });
}

// Coche del jugador: carrocería + 4 ruedas con el origen en su centro para que giren.
// Devuelve el grupo (origen = suelo bajo el centro del coche) y las ruedas ordenadas:
// 0 delantera izquierda (+X), 1 delantera derecha, 2 trasera izquierda, 3 trasera derecha.
export function preparaCocheJugador(modelo, colorCarroceria) {
  const datosRuedas = modelo.info.ruedas ?? [];
  if (datosRuedas.length !== 4) {
    const grupo = modelo.escena.clone(true);
    grupo.name = `jugador_${modelo.id}`;
    uneArbol(grupo);
    aligeraSombra(grupo);
    const radio = Math.min(0.42, Math.max(0.29, modelo.info.alto * 0.21));
    const x = Math.min(modelo.info.ancho * 0.36, 0.82);
    const z = modelo.info.largo * 0.31;
    const ruedas = [[x, radio, z], [-x, radio, z], [x, radio, -z], [-x, radio, -z]].map(([cx, cy, cz]) => {
      const pivote = new THREE.Group();
      const giro = new THREE.Group();
      pivote.add(giro);
      return { pivote, giro, centro: new THREE.Vector3(cx, cy, cz), radio, ancho: radio * 0.55 };
    });
    return { grupo, ruedas };
  }

  const grupo = new THREE.Group();
  grupo.name = `jugador_${modelo.id}`;
  const nombresRuedas = new Set(datosRuedas.map((d) => d.objeto));
  const ruedas = new Array(4);
  const inversa = new THREE.Matrix4();
  let pintura = null;
  for (const { malla, matriz } of piezas(modelo)) {
    let destino = grupo;
    let nodo = malla;
    // Las mallas de una rueda cuelgan de un nodo con su nombre exacto (rueda_di, …)
    while (nodo && !nombresRuedas.has(nodo.name)) nodo = nodo.parent;
    const copia = malla.clone();
    copia.matrixAutoUpdate = false;
    if (nodo) {
      const dato = datosRuedas.find((d) => d.objeto === nodo.name);
      const [cx, cy, cz] = dato.centro;
      const indice = (cz > 0 ? 0 : 2) + (cx > 0 ? 0 : 1);
      if (!ruedas[indice]) {
        const pivote = new THREE.Group();
        const giro = new THREE.Group();
        pivote.add(giro);
        ruedas[indice] = { pivote, giro, centro: new THREE.Vector3(cx, cy, cz), radio: dato.radio, ancho: dato.ancho };
      }
      destino = ruedas[indice].giro;
      // La geometría queda centrada en el eje de la rueda
      copia.matrix.multiplyMatrices(inversa.makeTranslation(-cx, -cy, -cz), matriz);
    } else {
      copia.matrix.copy(matriz);
      if (copia.material.name === 'pintura') {
        // Un solo material de pintura para todas las piezas (así se pueden unir)
        if (!pintura) {
          pintura = copia.material.clone();
          pintura.color.set(colorCarroceria);
        }
        copia.material = pintura;
      }
    }
    destino.add(copia);
  }
  if (ruedas.some((r) => !r)) throw new Error(`El modelo ${modelo.id} no tiene las 4 ruedas separadas`);
  // Menos llamadas de dibujo: carrocería y cada rueda, unidas; la pintura, aparte para poder teñirla
  uneArbol(grupo, { pintura: 'aparte' });
  for (const r of ruedas) uneArbol(r.giro, { pintura: 'aparte' });
  for (const raiz of [grupo, ...ruedas.map((r) => r.giro)]) aligeraSombra(raiz);
  return { grupo, ruedas };
}
