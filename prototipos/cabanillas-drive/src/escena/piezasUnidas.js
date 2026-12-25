// Une las piezas opacas y sin texturas de un vehículo en UNA malla (una llamada de dibujo en vez de
// una por material) sin cambiar su aspecto: el color, la rugosidad, el metal, el brillo especular y
// la emisión de cada material van en los vértices. Lo que lleva textura o transparencia se une aparte,
// por material.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { geometriaFlotante } from './geometria.js';
import { REFLEJO_CRISTAL } from './reflejoCristal.js';
import { mueveRuedas } from './ruedas.js';

const EMISION_MAX = 8;         // la emisión se guarda en raíz cuadrada, de 0 a este valor
const F0_MAX = 0.16;
const MAPAS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap', 'bumpMap',
  'specularColorMap', 'specularIntensityMap'];

// Material de las piezas unidas. «pintura» tiñe solo los vértices de la carrocería (y, en una
// InstancedMesh o BatchedMesh, también el color de cada instancia). Con «capas» (las texturas de los
// detalles, capas.js) dibuja además lo que lleva textura o transparencia. Con «ruedas» (la tabla de
// ruedas.js), los vértices marcados ruedan y giran según el cuarto valor del color de su coche
export function materialUnido(pintura = 0xffffff, { capas = null, ruedas = null } = {}) {
  const material = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, name: 'piezas_unidas' });
  if (capas) Object.assign(material, { name: 'piezas_detalle', transparent: true, forceSinglePass: true });
  const uPintura = { value: new THREE.Color(pintura) };
  material.userData.pintura = uPintura.value;
  material.onBeforeCompile = (s) => {
    s.uniforms.uPintura = uPintura;
    if (capas) s.uniforms.uCapas = { value: capas };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aColor; attribute vec4 aMaterial; attribute vec4 aEspecular; attribute vec4 aEmision;
        uniform vec3 uPintura;
        varying vec3 vColorPieza; varying vec3 vMaterialPieza; varying vec3 vEspecularPieza; varying vec3 vEmisionPieza;`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        vec3 tinte = uPintura;
        #ifdef USE_INSTANCING_COLOR
          tinte *= instanceColor.rgb;
        #endif
        #ifdef USE_BATCHING_COLOR
          tinte *= getBatchingColor( getIndirectIndex( gl_DrawID ) ).rgb;
        #endif
        vColorPieza = aColor.rgb * mix( vec3( 1.0 ), tinte, aColor.a );
        vMaterialPieza = aMaterial.xyz;
        vEspecularPieza = aEspecular.rgb * ${F0_MAX.toFixed(2)};
        vEmisionPieza = aEmision.rgb * aEmision.rgb * ${EMISION_MAX.toFixed(1)};`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vColorPieza; varying vec3 vMaterialPieza; varying vec3 vEspecularPieza; varying vec3 vEmisionPieza;`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= vColorPieza;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMaterialPieza.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMaterialPieza.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = vEmisionPieza;')
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        material.specularColor = vEspecularPieza;
        material.specularColorBlended = mix( vEspecularPieza, diffuseColor.rgb, metalnessFactor );
        material.specularF90 = mix( vMaterialPieza.z, 1.0, metalnessFactor );`);
    if (ruedas?.length) mueveRuedas(s, ruedas);
    if (!capas) return;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 aUvDetalle; attribute vec4 aCapa; varying vec2 vUvDetalle; varying vec4 vCapa;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vUvDetalle = aUvDetalle; vCapa = aCapa;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform mediump sampler2DArray uCapas; varying vec2 vUvDetalle; varying vec4 vCapa;`)
      .replace('diffuseColor.rgb *= vColorPieza;', `diffuseColor.rgb *= vColorPieza;
        vec4 detalle = texture( uCapas, vec3( vUvDetalle, floor( vCapa.x + 0.5 ) ) );
        int canal = int( vCapa.w + 0.5 );                                  // textura en gris metida en un canal
        if ( canal > 0 ) detalle = vec4( vec3( canal == 1 ? detalle.r : canal == 2 ? detalle.g : detalle.b ), 1.0 );
        diffuseColor.rgb *= detalle.rgb;
        diffuseColor.a = vCapa.y / 255.0 * mix( 1.0, detalle.a, vCapa.z );`);
    // Lo transparente sin textura es cristal: refleja más de refilón
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `if ( vCapa.z > 0.5 && vCapa.x < 0.5 ) {${REFLEJO_CRISTAL}\n}\n#include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => `${capas ? 'piezas_detalle' : 'piezas_unidas'}|${ruedas?.length ?? 0}`;
  return material;
}

export const seUne = (m) => m.isMeshStandardMaterial && !m.transparent && !(m.alphaTest > 0) && !MAPAS.some((k) => m[k])
  && !(m.clearcoat > 0) && !(m.sheen > 0) && !(m.transmission > 0) && !m.vertexColors && !m.flatShading;

// Al hornear una matriz con simetría los triángulos quedan del revés: se les da la vuelta
function hornea(malla, matriz, atributos) {
  const g = geometriaFlotante(malla.geometry, matriz, atributos);
  if (!g.index) {
    const n = g.attributes.position.count;
    g.setIndex(new THREE.BufferAttribute(Uint32Array.from({ length: n }, (_, i) => i), 1));
  }
  if (matriz.determinant() < 0) {
    const a = g.index.array;
    for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; }
  }
  return g;
}

export function conMaterial(g, m, tinte) {
  const n = g.attributes.position.count;
  const esPintura = tinte && m.name === 'pintura';
  const c = esPintura ? new THREE.Color(1, 1, 1) : m.color;
  const intensidad = m.specularIntensity ?? 1;
  const f0 = (((m.ior ?? 1.5) - 1) / ((m.ior ?? 1.5) + 1)) ** 2 * intensidad;
  const f = m.specularColor ?? { r: 1, g: 1, b: 1 };
  const e = m.emissiveIntensity ?? 1;
  const pon = (nombre, Tipo, valores) => {
    const max = Tipo === Uint16Array ? 65535 : 255;
    const uno = valores.map((v) => Math.round(Math.min(1, Math.max(0, v)) * max));
    const datos = new Tipo(n * 4);
    for (let i = 0; i < n; i++) datos.set(uno, i * 4);
    g.setAttribute(nombre, new THREE.BufferAttribute(datos, 4, true));
  };
  pon('aColor', Uint16Array, [c.r, c.g, c.b, esPintura ? 1 : 0]);
  pon('aMaterial', Uint8Array, [m.roughness, m.metalness, intensidad, 0]);
  pon('aEspecular', Uint8Array, [f.r, f.g, f.b].map((v) => (v * f0) / F0_MAX).concat(0));
  pon('aEmision', Uint8Array, [m.emissive.r, m.emissive.g, m.emissive.b].map((v) => Math.sqrt((v * e) / EMISION_MAX)).concat(0));
  return g;
}

// piezas: [{ malla, matriz }]. Devuelve [{ geometria, material, unida }]; las unidas llevan material null
// (lo pone quien las usa, con materialUnido). Qué se hace con el material «pintura» de la carrocería:
//   tinte   lo tiñe materialUnido o el color de la instancia
//   aparte  conserva su material en una malla propia, para poder cambiarle el color después
//   fija    se queda con el color que trae el modelo
// Con «texturas» (una lista, que se va llenando), lo que lleva textura o transparencia se une también, para
// dibujarlo con las capas de esa lista: { …, detalle: true }. El relieve de las piezas sin textura se pierde
export function unePiezas(piezas, { pintura = 'tinte', texturas = null } = {}) {
  const unidas = [];
  const detalles = [];
  const porMaterial = new Map();
  for (const { malla, matriz } of piezas) {
    const m = malla.material;
    if (seUne(m) && malla.geometry.attributes.normal && !(pintura === 'aparte' && m.name === 'pintura')) {
      unidas.push(conMaterial(hornea(malla, matriz, ['position', 'normal']), m, pintura === 'tinte'));
      continue;
    }
    if (texturas && malla.geometry.attributes.normal && !m.emissiveMap && !(m.alphaTest > 0)) {
      if (!m.map && !m.transparent) {
        unidas.push(conMaterial(hornea(malla, matriz, ['position', 'normal']), m, true));
      } else {
        const g = conMaterial(hornea(malla, matriz, ['position', 'normal', ...(m.map ? ['uv'] : [])]), m, true);
        const n = g.attributes.position.count;
        if (m.map && !texturas.includes(m.map)) texturas.push(m.map);
        g.setAttribute('aUvDetalle', g.attributes.uv ?? new THREE.BufferAttribute(new Float32Array(n * 2), 2));
        g.deleteAttribute('uv');
        const capa = [m.map ? texturas.indexOf(m.map) + 1 : 0, Math.round(m.transparent ? m.opacity * 255 : 255), m.transparent ? 1 : 0, m.userData.canal ?? 0];
        g.setAttribute('aCapa', new THREE.BufferAttribute(Uint8Array.from({ length: n * 4 }, (_, i) => capa[i % 4]), 4));
        if (m.transparent) detalles.push(g); else detalles.unshift(g);       // lo opaco, primero
      }
      continue;
    }
    const clave = `${m.uuid}|${Object.keys(malla.geometry.attributes).sort().join()}`;
    if (!porMaterial.has(clave)) porMaterial.set(clave, { material: m, geos: [] });
    porMaterial.get(clave).geos.push(hornea(malla, matriz, null));
  }
  const une = (geos) => (geos.length === 1 ? geos[0] : mergeGeometries(geos, false));
  const lista = [];
  const agrega = (geometria, material) => {
    geometria.computeBoundingSphere();
    lista.push({ geometria, material, unida: material === null });
  };
  if (unidas.length) agrega(une(unidas), null);
  if (detalles.length) {
    agrega(une(detalles), null);
    Object.assign(lista.at(-1), { unida: false, detalle: true });
  }
  for (const { material, geos } of porMaterial.values()) agrega(une(geos), material);
  return lista;
}

let compartido = null;         // el mismo material para todo lo que no se tiñe
const materialComun = () => (compartido ??= materialUnido());

// Sustituye las mallas que cuelgan de «raiz» por las unidas. Los nodos de «moviles» (y lo que cuelga
// de ellos) se unen por separado y conservan su sitio, para poder moverlos
export function uneArbol(raiz, { moviles = [], pintura = 'fija' } = {}) {
  const anclas = new Set([raiz, ...moviles]);
  const porAncla = new Map();
  const inversa = new THREE.Matrix4();
  // Matriz de cada malla respecto a su ancla, con las matrices propias (sin contar con las del mundo)
  const recorre = (o, ancla, matriz) => {
    for (const h of o.children) {
      if (h.matrixAutoUpdate) h.updateMatrix();
      const suya = anclas.has(h);
      recorre(h, suya ? h : ancla, suya ? inversa.clone().identity() : matriz.clone().multiply(h.matrix));
      // Un ancla que es malla se deja como está: no se puede cambiar por otra sin perder la referencia
      if (!h.isMesh || suya || h.isInstancedMesh || h.isSkinnedMesh || Array.isArray(h.material)) continue;
      if (h.children.length) continue;
      if (!porAncla.has(ancla)) porAncla.set(ancla, []);
      porAncla.get(ancla).push({ malla: h, matriz: matriz.clone().multiply(h.matrix) });
    }
  };
  recorre(raiz, raiz, new THREE.Matrix4());
  for (const [ancla, piezas] of porAncla) {
    if (piezas.length < 2) continue;
    for (const { malla } of piezas) malla.removeFromParent();
    for (const { geometria, material, unida } of unePiezas(piezas, { pintura })) {
      const malla = new THREE.Mesh(geometria, material ?? materialComun());
      malla.name = unida ? 'piezas_unidas' : material.name;
      malla.userData.geometriaPropia = true;      // la libera liberaArbol
      malla.matrixAutoUpdate = false;
      malla.castShadow = true;
      malla.receiveShadow = true;
      ancla.add(malla);
    }
  }
  return raiz;
}

// Libera las geometrías hechas por uneArbol (las del modelo cargado son compartidas y se quedan)
export function liberaArbol(raiz) {
  raiz.traverse((o) => { if (o.userData.geometriaPropia) o.geometry.dispose(); });
}
