// Acabado de los coches al cargarlos (los .glb no cambian): lunas de cristal transparente con un interior
// sencillo detrás y colores corregidos, según src/config/coches.js.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ACABADOS, CRISTAL, INTERIOR } from '../config/coches.js';
import { geometriaFlotante } from './geometria.js';
import { recorta } from './lotes.js';
import { REFLEJO_CRISTAL } from './reflejoCristal.js';

function cristal(color, opacidad) {
  const m = new THREE.MeshStandardMaterial({ name: 'luna', color, roughness: CRISTAL.rugosidad, metalness: 0,
    transparent: true, opacity: opacidad, depthWrite: false, side: THREE.DoubleSide });
  m.forceSinglePass = true;
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `${REFLEJO_CRISTAL}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'luna';
  return m;
}

// Un material por acabado y modelo; el de la carrocería es el que ya trae el modelo
function materialDe(acabado, original, pintura) {
  if (acabado === 'pintura') return pintura ?? original;
  return new THREE.MeshStandardMaterial({ name: original.name, color: acabado.color, roughness: acabado.rugosidad,
    metalness: acabado.metal, side: original.side });
}

// Reparte los triángulos de una malla según «elige» (centro del triángulo, con el coche en el origen →
// material) y pone una malla por material en su sitio
function reparte(malla, elige) {
  const { geometry: g } = malla;
  const { position } = g.attributes;
  const indice = g.index?.array ?? Uint32Array.from({ length: position.count }, (_, i) => i);
  const grupos = new Map();
  const v = new THREE.Vector3();
  const centro = new THREE.Vector3();
  for (let t = 0; t < indice.length; t += 3) {
    centro.set(0, 0, 0);
    for (let k = 0; k < 3; k++) centro.add(v.fromBufferAttribute(position, indice[t + k]));
    const material = elige(centro.divideScalar(3).applyMatrix4(malla.matrixWorld));
    if (!grupos.has(material)) grupos.set(material, []);
    grupos.get(material).push(indice[t], indice[t + 1], indice[t + 2]);
  }
  if (grupos.size === 1) { malla.material = grupos.keys().next().value; return [malla]; }
  const nuevas = [...grupos].map(([material, lista]) => {
    const parte = new THREE.BufferGeometry();
    for (const [nombre, a] of Object.entries(g.attributes)) parte.setAttribute(nombre, a);
    parte.setIndex(lista);
    const nueva = new THREE.Mesh(recorta(parte), material);
    nueva.name = malla.name;
    nueva.position.copy(malla.position);
    nueva.quaternion.copy(malla.quaternion);
    nueva.scale.copy(malla.scale);
    malla.parent.add(nueva);
    nueva.updateMatrixWorld(true);
    return nueva;
  });
  malla.removeFromParent();
  return nuevas;
}

// Normales nuevas a partir de la forma (al reducir el modelo, algunas lunas quedaron con ondas)
function alisa(malla) {
  const g = geometriaFlotante(malla.geometry, null, ['position']);
  malla.geometry = mergeVertices(g, 1e-4);
  malla.geometry.computeVertexNormals();
}

// Asientos, reposacabezas, salpicadero, volante y suelo, a la medida de las lunas (caja con el coche en
// el origen). La línea de las ventanillas (caja.min.y) da la altura de todo; techoEn(x, z), hasta
// dónde se puede subir sin asomar por la luna o el techo. ~300 triángulos
function interior(caja, techoEn) {
  const linea = caja.min.y;
  const ancho = Math.min(1.42, caja.max.x * 1.72);
  const delante = caja.max.z - 0.42;                       // salpicadero, bajo el parabrisas
  const conductor = delante - 0.85;
  const detras = Math.max(conductor - 0.88, caja.min.z + 0.6);
  const asientos = [];
  const plastico = [];
  const pon = (lista, w, h, l, x, y, z, inclina = 0, estrecha = 1) => {
    const g = new THREE.BoxGeometry(w, h, l);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setX(i, p.getX(i) * estrecha);
    lista.push(g.rotateX(inclina).translate(x, y, z));
  };
  const HUECO = 0.05;
  const cabeza = (y, z) => Math.min(y, techoEn(0.45, z - 0.05) - 0.09 - HUECO);
  const respaldo = Math.min(linea + 0.19, techoEn(0.55, detras - 0.33) - HUECO) - (linea - 0.4);     // alto del de atrás
  for (const x of [-0.36, 0.36]) {
    pon(asientos, 0.5, 0.16, 0.5, x, linea - 0.36, conductor);
    pon(asientos, 0.5, 0.62, 0.13, x, linea - 0.05, conductor - 0.3, -0.2, 0.8);
    pon(asientos, 0.25, 0.17, 0.09, x, cabeza(linea + 0.33, conductor - 0.39), conductor - 0.39, -0.15, 0.85);
    const y = cabeza(linea + 0.24, detras - 0.32);          // con la luna muy tumbada no caben
    if (y > linea + 0.16) pon(asientos, 0.23, 0.13, 0.08, x, y, detras - 0.32, -0.2, 0.85);
  }
  pon(asientos, ancho * 0.94, 0.15, 0.46, 0, linea - 0.36, detras);
  pon(asientos, ancho * 0.94, respaldo, 0.13, 0, linea - 0.4 + respaldo / 2, detras - 0.24, -0.22, 0.95);
  pon(plastico, ancho, 0.26, 0.4, 0, linea - 0.12, delante, 0.12);
  pon(plastico, 0.36, 0.13, 0.1, 0.36, linea + 0.02, delante - 0.17, 0.1, 0.8);    // cuadro
  pon(plastico, ancho, 0.04, delante - detras + 0.9, 0, linea - 0.55, (delante + detras) / 2);
  for (const lado of [-1, 1]) pon(plastico, 0.03, 0.5, delante - detras + 0.8, lado * ancho / 2, linea - 0.31, (delante + detras) / 2);
  plastico.push(new THREE.TorusGeometry(0.175, 0.016, 4, 12).rotateX(-0.45).translate(0.36, linea - 0.02, delante - 0.33));
  return [[asientos, INTERIOR.asientos, 0.95], [plastico, INTERIOR.plastico, 0.8]].map(([lista, color, roughness]) => {
    for (const g of lista) g.deleteAttribute('uv');
    const malla = new THREE.Mesh(mergeGeometries(lista), new THREE.MeshStandardMaterial({ name: 'habitaculo', color, roughness }));
    malla.name = 'habitaculo';
    return malla;
  });
}

const pareja = (lista, { x, y, z }) => {
  if (!lista?.length) return null;
  let mejor = null;
  for (const r of lista) {
    const eje = Math.abs(x - r.centro[0]);
    const d = Math.hypot(y - r.centro[1], z - r.centro[2]) / r.radio;
    if (eje < r.ancho / 2 + 0.1 && d < 1.07) mejor = d;
  }
  return mejor;
};

// escena: la del modelo, con sus matrices al día. La cambia en el sitio
export function daAcabado(id, info, escena) {
  const acabado = ACABADOS[id];
  if (!acabado) return;
  const { cristal: esCristal, farosBajo = -Infinity, farosHuecos = false, cambios = {}, zonas = {} } = acabado;
  const mallas = [];
  let pintura = null;
  let conInterior = false;
  escena.traverse((o) => {
    if (!o.isMesh) return;
    mallas.push(o);
    if (o.material.name === 'pintura') pintura = o.material;
    if (/Interior/.test(o.material.name)) conInterior = true;
  });
  const luna = cristal(CRISTAL.color, CRISTAL.opacidad);
  const tapa = farosHuecos ? CRISTAL.faroHueco : CRISTAL.faro;
  const faro = cristal(tapa.color, tapa.opacidad);
  const piloto = farosHuecos ? cristal(CRISTAL.pilotoHueco.color, CRISTAL.pilotoHueco.opacidad) : faro;
  const hechos = new Map();
  const hecho = (a, original) => {
    const clave = a === 'pintura' ? a : `${original.uuid}|${a.color}`;
    if (!hechos.has(clave)) hechos.set(clave, materialDe(a, original, pintura));
    return hechos.get(clave);
  };
  const caja = new THREE.Box3();
  const v = new THREE.Vector3();
  for (const malla of mallas) {
    const { material } = malla;
    if (esCristal.test(material.name)) {
      if (acabado.alisa) alisa(malla);
      for (const parte of reparte(malla, ({ y, z }) => (y > farosBajo ? luna : z > 0 ? faro : piloto))) {
        if (parte.material !== luna) continue;
        const { position } = parte.geometry.attributes;
        for (let i = 0; i < position.count; i++) caja.expandByPoint(v.fromBufferAttribute(position, i).applyMatrix4(parte.matrixWorld));
      }
    } else if (zonas[material.name]) {
      reparte(malla, (p) => {
        const donde = { x: Math.abs(p.x), y: p.y, z: p.z, rueda: pareja(info.ruedas_flota, p) };
        const regla = zonas[material.name].find(([condicion]) => condicion(donde));
        return regla ? hecho(regla[1], material) : material;
      });
    } else if (cambios[material.name]) {
      malla.material = hecho(cambios[material.name], material);
    }
  }
  if (!conInterior && !caja.isEmpty()) {
    const solidas = [];
    escena.traverse((o) => { if (o.isMesh) solidas.push(o); });
    const rayo = new THREE.Raycaster();
    const techoEn = (x, z) => {
      rayo.set(new THREE.Vector3(x, 5, z), new THREE.Vector3(0, -1, 0));
      return rayo.intersectObjects(solidas, false)[0]?.point.y ?? caja.max.y;
    };
    for (const malla of interior(caja, techoEn)) {
      escena.attach(malla);      // recto respecto al coche, aunque el modelo venga torcido (info.desvio)
    }
  }
  escena.updateMatrixWorld(true);
}
