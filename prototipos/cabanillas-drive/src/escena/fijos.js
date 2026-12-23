// Todo lo que no se mueve (casas, mobiliario, edificios singulares, bordillos, farolas…) en UNA malla:
// una llamada de dibujo en la vista y otra en la sombra, en vez de dos por material. Cada vértice lleva
// su color, rugosidad, metal y fuerza del relieve, y las texturas pintadas al cargar van en las capas de
// una textura (color) y de otra (relieve). Se dibujan solo las celdas que hacen falta (celdas.js).
//
// Se quedan aparte los materiales con transparencia, emisión o sombreador propio, y las texturas de
// más lado que CALIDAD.fijos.capaPx que no se repiten (carteles: perderían letra).
import * as THREE from 'three';
import { CALIDAD } from '../config/calidad.js';
import { atiendeCeldas, parteEnCeldas, ponLimites, sueltas, sueltaVertices, trocea } from './celdas.js';
import { capasPintadas } from './capas.js';

const LADO = CALIDAD.fijos.capaPx;
const TINTE_MAX = 2;           // el color del vértice puede pasar de 1 (aclara la textura)
const RELIEVE_MAX = 4;
const PALABRAS = 9;            // por vértice: posición 3, normal 1, uv 2, tinte y relieve 2, capas y brillo 1

const repite = (t) => t.wrapS === THREE.RepeatWrapping;
const esLienzo = (t) => t.image instanceof HTMLCanvasElement;
const cabe = (t) => !t || (esLienzo(t) && (repite(t) || Math.max(t.image.width, t.image.height) <= LADO));
const OTROS_MAPAS = ['normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap', 'lightMap', 'displacementMap'];

function seJunta(m) {
  return m.type === 'MeshStandardMaterial' && !m.transparent && !(m.alphaTest > 0) && !m.flatShading && !m.polygonOffset
    && m.onBeforeCompile === THREE.Material.prototype.onBeforeCompile && m.emissive.getHex() === 0
    && !OTROS_MAPAS.some((k) => m[k]) && cabe(m.map) && cabe(m.bumpMap);
}

// Capas de una textura: se van pintando y al final salen todas juntas
function creaCapas(canales, fondo) {
  const capas = [null];                              // la 0, lisa
  const indices = new Map();
  return {
    de(textura) {
      if (!textura) return 0;
      if (!indices.has(textura)) { indices.set(textura, capas.length); capas.push(textura); }
      return indices.get(textura);
    },
    datos() {
      const datos = new Uint8Array(LADO * LADO * canales * capas.length).fill(fondo);
      const lienzo = document.createElement('canvas');
      lienzo.width = lienzo.height = LADO;
      const g = lienzo.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingQuality = 'high';
      capas.forEach((t, i) => {
        if (!t) return;
        // Boca abajo: las capas no pasan por flipY
        g.setTransform(1, 0, 0, -1, 0, LADO);
        g.clearRect(0, 0, LADO, LADO);
        g.drawImage(t.image, 0, 0, LADO, LADO);
        const { data } = g.getImageData(0, 0, LADO, LADO);
        const base = i * LADO * LADO * canales;
        if (canales === 4) datos.set(data, base);
        else for (let k = 0; k < LADO * LADO; k++) datos[base + k] = data[k * 4];
      });
      return datos;
    },
    // Las de un canal (relieve), sin comprimir
    textura() {
      const t = new THREE.DataArrayTexture(this.datos(), LADO, LADO, capas.length);
      t.format = THREE.RedFormat;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.magFilter = THREE.LinearFilter;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.generateMipmaps = true;
      t.anisotropy = 8;
      t.needsUpdate = true;
      t.onUpdate = () => { t.image.data = null; };   // ya está en la gráfica
      return t;
    },
  };
}

function materialFijos(color, relieve) {
  const material = new THREE.MeshStandardMaterial({ name: 'fijos' });
  const uniformes = { uCapasColor: { value: color }, uCapasRelieve: { value: relieve } };
  material.userData.texturas = [color, relieve];
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniformes);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 aUvFijo; attribute vec4 aTinte; attribute vec4 aFijo;
        varying vec2 vUvFijo; varying vec4 vTinte; varying vec4 vFijo;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vUvFijo = aUvFijo; vFijo = aFijo;
        vTinte = aTinte * vec4( vec3( ${TINTE_MAX.toFixed(1)} ), ${RELIEVE_MAX.toFixed(1)} );`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2DArray uCapasColor; uniform sampler2DArray uCapasRelieve;
        varying vec2 vUvFijo; varying vec4 vTinte; varying vec4 vFijo;
        // Como bumpmap_pars_fragment de three, con el relieve en capas
        vec3 relieveFijo( vec3 pos, vec3 n, float cara ) {
          float capa = floor( vFijo.y + 0.5 );
          vec2 uvX = dFdx( vUvFijo ), uvY = dFdy( vUvFijo );
          float h = texture( uCapasRelieve, vec3( vUvFijo, capa ) ).r;
          vec2 dh = vTinte.w * vec2( texture( uCapasRelieve, vec3( vUvFijo + uvX, capa ) ).r - h,
            texture( uCapasRelieve, vec3( vUvFijo + uvY, capa ) ).r - h );
          vec3 sx = normalize( dFdx( pos ) ), sy = normalize( dFdy( pos ) );
          vec3 r1 = cross( sy, n ), r2 = cross( n, sx );
          float det = dot( sx, r1 ) * cara;
          return normalize( abs( det ) * n - sign( det ) * ( dh.x * r1 + dh.y * r2 ) );
        }`)
      .replace('#include <map_fragment>', `diffuseColor.rgb *= vTinte.rgb
        * texture( uCapasColor, vec3( vUvFijo, floor( vFijo.x + 0.5 ) ) ).rgb;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vFijo.z / 255.0;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFijo.w / 255.0;')
      .replace('#include <normal_fragment_maps>', 'normal = relieveFijo( - vViewPosition, normal, faceDirection );');
  };
  material.customProgramCacheKey = () => 'fijos';
  return material;
}

// Quita los vértices repetidos (mismas PALABRAS). Devuelve { unicos, de }: el sitio de cada uno
function sueldaVertices(datos, total) {
  let tam = 1;
  while (tam < total * 2) tam *= 2;
  const tabla = new Int32Array(tam).fill(-1);
  const de = new Uint32Array(total);
  let unicos = 0;
  for (let i = 0; i < total; i++) {
    const o = i * PALABRAS;
    let h = 2166136261;
    for (let k = 0; k < PALABRAS; k++) h = Math.imul(h ^ datos[o + k], 16777619) ^ (h >>> 13);
    h = (h ^ (h >>> 15)) & (tam - 1);
    for (;;) {
      const j = tabla[h];
      if (j < 0) {
        datos.copyWithin(unicos * PALABRAS, o, o + PALABRAS);
        tabla[h] = unicos;
        de[i] = unicos++;
        break;
      }
      let igual = true;
      for (let k = 0; k < PALABRAS && igual; k++) igual = datos[j * PALABRAS + k] === datos[o + k];
      if (igual) { de[i] = j; break; }
      h = (h + 1) & (tam - 1);
    }
  }
  return { unicos, de };
}

const m4 = new THREE.Matrix4();
const m3 = new THREE.Matrix3();
const v = new THREE.Vector3();
const uv = new THREE.Vector2();

// grupos: [{ raiz, tipo }], con tipo(malla) → su entrada en CALIDAD.celdas.tipos, o null para dejarla
// como está. Las mallas juntadas se quitan de «raiz». Devuelve { raiz, lista, ponTipo }
export function juntaFijos(renderer, grupos) {
  const color = creaCapas(4, 255);
  const relieve = creaCapas(1, 0);
  const piezas = [];             // { malla, material, desde, hasta, tipo, sombra, unidad }
  const aparte = [];
  for (const { raiz, tipo } of grupos) {
    raiz.updateWorldMatrix(true, true);
    const mallas = [];
    raiz.traverse((o) => { if (o.isMesh) mallas.push(o); });
    for (const malla of mallas) {
      const nombre = tipo(malla);
      if (!nombre) continue;
      const g = malla.geometry;
      const lista = Array.isArray(malla.material);
      const cuenta = (g.index ?? g.attributes.position).count;
      const partes = lista && g.groups.length ? g.groups : [{ start: 0, count: cuenta, materialIndex: 0 }];
      const materiales = partes.map((p) => (lista ? malla.material[p.materialIndex] : malla.material));
      if (malla.children.length || malla.instanceColor || !materiales.every(seJunta)) { aparte.push([malla, nombre]); continue; }
      const { sinSombra, sombrasPropias } = malla.userData;
      const sombra = !sinSombra && (!sombrasPropias || malla.castShadow);
      const unidades = malla.isInstancedMesh ? malla.count : 1;
      for (let unidad = 0; unidad < unidades; unidad++) {
        partes.forEach((p, i) => piezas.push({ malla, material: materiales[i], desde: p.start,
          hasta: Math.min(p.start + p.count, cuenta), tipo: nombre, sombra, unidad }));
      }
    }
  }

  // Vértices de todas las piezas, triángulo a triángulo; las caras dobles, repetidas del revés
  const dobles = (m) => (m.side === THREE.DoubleSide ? 2 : 1);
  const total = piezas.reduce((s, p) => s + (p.hasta - p.desde) * dobles(p.material), 0);
  const memoria = new ArrayBuffer(total * PALABRAS * 4);
  const enteros = new Uint32Array(memoria);
  const f32 = new Float32Array(memoria);
  const i8 = new Int8Array(memoria);
  const u16 = new Uint16Array(memoria);
  const u8 = new Uint8Array(memoria);
  let n = 0;
  for (const p of piezas) {
    const { malla, material: m } = p;
    const { position, normal, uv: uvs, color: colores } = malla.geometry.attributes;
    const indice = malla.geometry.index;
    if (malla.isInstancedMesh) malla.getMatrixAt(p.unidad, m4).premultiply(malla.matrixWorld);
    else m4.copy(malla.matrixWorld);
    m3.getNormalMatrix(m4);
    const espejo = m4.determinant() < 0;
    const mapa = m.map ?? m.bumpMap;
    if (mapa?.matrixAutoUpdate) mapa.updateMatrix();
    const recorta = mapa && !repite(mapa) ? 1 / LADO : 0;       // sin sangrar por el borde de enfrente
    const capa = color.de(m.map);
    const capaRelieve = relieve.de(m.bumpMap);
    p.inicio = n;
    for (let cara = 0; cara < dobles(m); cara++) {
      const alReves = (cara === 1) !== (espejo !== (m.side === THREE.BackSide));
      for (let k = p.desde; k < p.hasta; k++) {
        const t = (k - p.desde) % 3;
        const kk = alReves ? k - t + (2 - t) : k;
        const i = indice ? indice.getX(kk) : kk;
        const o = n * PALABRAS;
        v.fromBufferAttribute(position, i).applyMatrix4(m4).toArray(f32, o);
        v.fromBufferAttribute(normal, i).applyMatrix3(m3).normalize();
        const signo = cara === 1 || m.side === THREE.BackSide ? -127 : 127;
        i8[(o + 3) * 4] = Math.round(v.x * signo);
        i8[(o + 3) * 4 + 1] = Math.round(v.y * signo);
        i8[(o + 3) * 4 + 2] = Math.round(v.z * signo);
        if (mapa) {
          uv.fromBufferAttribute(uvs, i).applyMatrix3(mapa.matrix);
          f32[o + 4] = recorta / 2 + uv.x * (1 - recorta);
          f32[o + 5] = recorta / 2 + uv.y * (1 - recorta);
        }
        const conColor = m.vertexColors && colores;
        const tinte = (c, a) => Math.round(Math.min(1, (c * a) / TINTE_MAX) * 65535);
        u16[(o + 6) * 2] = tinte(m.color.r, conColor ? colores.getX(i) : 1);
        u16[(o + 6) * 2 + 1] = tinte(m.color.g, conColor ? colores.getY(i) : 1);
        u16[(o + 6) * 2 + 2] = tinte(m.color.b, conColor ? colores.getZ(i) : 1);
        u16[(o + 6) * 2 + 3] = Math.round((m.bumpMap ? m.bumpScale / RELIEVE_MAX : 0) * 65535);
        u8.set([capa, capaRelieve, Math.round(m.roughness * 255), Math.round(m.metalness * 255)], (o + 8) * 4);
        n++;
      }
    }
    p.fin = n;
  }
  const { unicos, de } = sueldaVertices(enteros, total);

  const geometria = new THREE.BufferGeometry();
  const atributo = (nombre, Tipo, vista, componentes, palabra, normalizado) => {
    const ancho = 4 / Tipo.BYTES_PER_ELEMENT;        // valores por palabra
    const datos = new Tipo(unicos * componentes);
    for (let i = 0; i < unicos; i++) {
      const o = (i * PALABRAS + palabra) * ancho;
      for (let k = 0; k < componentes; k++) datos[i * componentes + k] = vista[o + k];
    }
    geometria.setAttribute(nombre, new THREE.BufferAttribute(datos, componentes, normalizado));
  };
  atributo('position', Float32Array, f32, 3, 0, false);
  atributo('normal', Int8Array, i8, 4, 3, true);
  atributo('aUvFijo', Float32Array, f32, 2, 4, false);
  atributo('aTinte', Uint16Array, u16, 4, 6, true);
  atributo('aFijo', Uint8Array, u8, 4, 8, false);
  geometria.computeBoundingSphere();

  // Celdas: por tipo (cada uno con sus distancias) y si da sombra. Las unidades de lo que se puede
  // quitar (userData.quitable: farolas) van cada una en la suya
  const Tipo = unicos > 65535 ? Uint32Array : Uint16Array;
  const posiciones = geometria.attributes.position.array;
  const porTipo = new Map();
  for (const p of piezas) {
    const clave = `${p.tipo}|${p.sombra}|${p.malla.userData.quitable ? `${p.malla.id}|${p.unidad}` : ''}`;
    if (!porTipo.has(clave)) porTipo.set(clave, []);
    porTipo.get(clave).push(p);
  }
  const celdas = [];
  for (const lista of porTipo.values()) {
    const { tipo, sombra, malla, unidad } = lista[0];
    const indice = new Tipo(lista.reduce((s, p) => s + p.fin - p.inicio, 0));
    let o = 0;
    for (const p of lista) for (let i = p.inicio; i < p.fin; i++) indice[o++] = de[i];
    const ajuste = CALIDAD.celdas.tipos[tipo];
    if (!ajuste) throw new Error(`fijos.js: falta «${tipo}» en CALIDAD.celdas.tipos`);
    const suyas = parteEnCeldas(posiciones, indice, 0, indice.length, malla.userData.quitable ? Infinity : ajuste.lado, Tipo);
    for (const c of suyas) {
      ponLimites(c, ajuste);
      if (!sombra) c.sombraMax = -Infinity;
      c.tipo = tipo;
      celdas.push(c);
    }
    if (malla.userData.quitable) {
      malla.userData.unidades ??= [];
      malla.userData.unidades[unidad] = [...(malla.userData.unidades[unidad] ?? []), ...suyas];
    }
  }
  const indice = new Tipo(celdas.reduce((s, c) => s + c.indices.length, 0));
  let o = 0;
  for (const c of celdas) { indice.set(c.indices, o); o += c.indices.length; }
  geometria.setIndex(new THREE.BufferAttribute(indice, 1).setUsage(THREE.DynamicDrawUsage));

  const pintadas = capasPintadas(renderer, color.datos(), LADO);
  const malla = new THREE.Mesh(geometria, materialFijos(pintadas.textura, relieve.textura()));
  malla.name = 'fijos';
  malla.castShadow = true;
  malla.receiveShadow = true;
  malla.frustumCulled = false;                       // ya lo hacen las celdas
  const registro = atiendeCeldas(malla, () => [celdas]);
  malla.userData.lista = celdas;                     // para medir qué se dibuja (telemetría y pruebas)
  sueltaVertices(geometria);

  const apagadas = new Set();                        // lo quitado con ponInstancia (farolas)
  malla.userData.apagadas = apagadas;
  const quitadas = new Set(piezas.map((p) => p.malla));
  for (const m of quitadas) {
    m.removeFromParent();
    const { unidades } = m.userData;
    if (unidades) {
      m.userData.fija = (i, visible) => {
        for (const c of unidades[i]) c.oculta = !visible;
        if (visible) apagadas.delete(unidades[i]); else apagadas.add(unidades[i]);
        registro.hecho = false;
      };
    }
    else m.geometry.dispose();
  }
  for (const [m, tipo] of aparte) {
    if (Array.isArray(m.material)) continue;
    if (m.isInstancedMesh) sueltas(m, tipo); else trocea(m, tipo);
  }
  return {
    raiz: malla,
    lista: pintadas.lista,             // hasta que se cumpla no se puede dibujar
    // Muestra u oculta todo lo de unos tipos (el detalle de las fachadas, desde el aire)
    ponTipo(tipos, visible) {
      for (const c of celdas) if (tipos.includes(c.tipo)) c.oculta = !visible;
      registro.hecho = false;
    },
  };
}
