// Árboles reales (tools/08_arboles.py: posición, altura, copa, tipo y color medidos en el LiDAR
// y la ortofoto) con los modelos de tools/genera_arboles.mjs.
// Cerca: modelos 3D con viento, todos en una llamada de dibujo. Lejos: «impostores», una tarjeta por árbol que mira
// a la cámara con la imagen del modelo renderizada al cargar.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { registraEstatico } from '../fisica/fisica.js';
import { geometriaFlotante } from './geometria.js';
import { limitaTexturas } from './texturas.js';
import { cargaModelo, conKtx2 } from './ktx2.js';
import { copaLigera, ligera, preparaLigero, triangulosDe } from './ligero.js';
import { capasComprimidas, capasDeTexturas } from './capas.js';
import { creaLote, parteSombra, parteVista } from './lotes.js';
import { CALIDAD } from '../config/calidad.js';
import { enVista, vigila } from './celdas.js';

const LADO_CASILLA = 256;         // px de cada impostor en el atlas
const ESCALA_COPA = [0.65, 1.5];  // límites del estiramiento horizontal respecto al modelo
const VIENTO = { amplitud: 0.012, aleteo: 0.006 };   // en alturas de árbol

function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export async function cargaModelosArboles(ruta) {
  const respuesta = await fetch(`${ruta}arboles_modelos.json`);
  if (!respuesta.ok) throw new Error(`No se pudo leer ${ruta}arboles_modelos.json`);
  const manifiesto = await respuesta.json();
  await preparaLigero();
  const cargador = conKtx2(new GLTFLoader());
  cargador.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await cargaModelo(cargador, `${ruta}arboles.glb`, CALIDAD.ktx2 && `${ruta}arboles_bajo.glb`);
  gltf.scene.updateMatrixWorld(true);
  limitaTexturas(gltf.scene, CALIDAD.texturaMax);
  const modelos = {};
  for (const [id, info] of Object.entries(manifiesto.variantes)) {
    const nodo = gltf.scene.getObjectByName(id);
    const malla = (sufijo) => {
      let m = null;
      nodo.getObjectByName(`${id}_${sufijo}`).traverse((o) => { if (o.isMesh) m = o; });
      return { geometry: geometriaFlotante(m.geometry, m.matrixWorld), material: m.material };
    };
    const tronco = malla('tronco');
    const hojas = malla('hojas');
    // En calidad baja: menos hojas y más grandes, y el tronco simplificado
    if (CALIDAD.ligero) {
      const { tronco: t, hojas: h } = CALIDAD.ligero.arboles;
      const n = triangulosDe(tronco.geometry);
      tronco.geometry = ligera(tronco.geometry, { triangulos: n * t.parte, error: t.error, atributos: ['normal'], sombra: n * t.sombra });
      hojas.geometry = copaLigera(hojas.geometry, h);
    }
    modelos[id] = { id, info, tronco, hojas };
  }
  return { modelos, manifiesto };
}

// Todas las variantes, tronco y hojas, con el mismo material: las texturas van en capas y cada vértice
// sabe la suya (aCapas: color, relieve, hoja) y su color (aArbol; el tinte del árbol solo va en las hojas).
// Viento: balanceo de todo el árbol (más arriba, más) y aleteo extra en las hojas.
function materialArboles(uniformes, capas, relieves, { tronco, hojas }) {
  const material = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, name: 'arboles', metalness: 0 });
  const escala = tronco.normalScale ?? new THREE.Vector2(1, 1);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uTiempo: uniformes.uTiempo, uCapas: { value: capas }, uRelieves: { value: relieves } });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float uTiempo; attribute vec2 aUvArbol; attribute vec4 aCapas; attribute vec4 aArbol;
        varying vec2 vUvArbol; varying vec3 vCapas;`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        vColor.rgb = mix(vec3(1.0), vColor.rgb, aCapas.z) * aArbol.rgb;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vUvArbol = aUvArbol; vCapas = aCapas.xyz;
        {
          vec3 base = vec3(batchingMatrix[3]);
          float fase = base.x * 0.13 + base.z * 0.17;
          float k = transformed.y * transformed.y;
          transformed.x += sin(uTiempo * 1.3 + fase) * ${VIENTO.amplitud.toFixed(4)} * k;
          transformed.z += cos(uTiempo * 1.05 + fase * 1.3) * ${VIENTO.amplitud.toFixed(4)} * k;
          transformed += aCapas.z * sin(uTiempo * 3.1 + fase + position.x * 9.0 + position.z * 7.0)
            * ${VIENTO.aleteo.toFixed(4)} * transformed.y * vec3(1.0, 0.4, 1.0);
        }`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform mediump sampler2DArray uCapas; uniform mediump sampler2DArray uRelieves;
        varying vec2 vUvArbol; varying vec3 vCapas;`)
      .replace('#include <map_fragment>', `
        diffuseColor *= texture(uCapas, vec3(vUvArbol, floor(vCapas.x + 0.5)));
        if (vCapas.z > 0.5 && diffuseColor.a < ${hojas.alphaTest.toFixed(3)}) discard;`)
      .replace('#include <roughnessmap_fragment>', `
        float roughnessFactor = mix(${tronco.roughness.toFixed(3)}, ${hojas.roughness.toFixed(3)}, vCapas.z);`)
      .replace('#include <normal_fragment_maps>', `
        {
          // Relieve de la corteza (como el normalMap de three, sin tangentes)
          vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition);
          vec2 st0 = dFdx(vUvArbol), st1 = dFdy(vUvArbol);
          vec3 relieve = textureGrad(uRelieves, vec3(vUvArbol, floor(vCapas.y + 0.5)), st0, st1).xyz * 2.0 - 1.0;
          if (vCapas.z < 0.5) {
            vec3 q1perp = cross(q1, normal), q0perp = cross(normal, q0);
            vec3 T = q1perp * st0.x + q0perp * st1.x, B = q1perp * st0.y + q0perp * st1.y;
            float det = max(dot(T, T), dot(B, B));
            float escala = det == 0.0 ? 0.0 : inversesqrt(det);
            normal = normalize(mat3(T * escala, B * escala, normal)
              * vec3(relieve.xy * vec2(${escala.x.toFixed(3)}, ${escala.y.toFixed(3)}), relieve.z));
          }
        }`);
  };
  material.customProgramCacheKey = () => 'arboles';
  return material;
}

// Sombra: el recorte de las hojas sale de la misma textura en capas
function sombraArboles(capas, corte) {
  const material = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uCapas = { value: capas };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 aUvArbol; attribute vec4 aCapas; varying vec2 vUvArbol; varying vec2 vCapas;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vUvArbol = aUvArbol; vCapas = aCapas.xz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform mediump sampler2DArray uCapas; varying vec2 vUvArbol; varying vec2 vCapas;`)
      .replace('#include <map_fragment>', `
        if (vCapas.y > 0.5 && texture(uCapas, vec3(vUvArbol, floor(vCapas.x + 0.5))).a < ${corte.toFixed(3)}) discard;`);
  };
  material.customProgramCacheKey = () => 'arboles_sombra';
  return material;
}

// Un lote con los árboles cercanos de todas las variantes (lotes.js)
function creaLoteArboles(renderer, modelos, usadas, uniformes) {
  const lista = usadas.map((id) => modelos[id]);
  const unicas = (de) => [...new Set(lista.flatMap(de).filter(Boolean))];
  const enCapas = (texturas, opciones) => {
    const comprimida = capasComprimidas(texturas, CALIDAD.capasArbolesPx);
    if (comprimida) return { ...comprimida, primera: 0 };
    return { textura: capasDeTexturas(renderer, texturas, CALIDAD.capasArbolesPx, opciones), repite: texturas.map(() => [1, 1]), primera: 1 };
  };
  const colores = unicas((m) => [m.tronco.material.map, m.hojas.material.map]);
  const relieves = unicas((m) => [m.tronco.material.normalMap]);
  const color = enCapas(colores, {});
  const relieve = enCapas(relieves, { srgb: false, fondo: 0x8080ff });
  const vista = new Map();
  const sombra = new Map();
  for (const { id, tronco, hojas } of lista) {
    const prepara = ({ geometry, material }, esHojas, saca) => {
      const g = saca(geometry);
      const n = g.attributes.position.count;
      const i = colores.indexOf(material.map);
      const j = relieves.indexOf(material.normalMap);
      const uv = new Float32Array(n * 2);
      for (let k = 0; k < n * 2; k++) uv[k] = g.attributes.uv.getComponent(k >> 1, k & 1) / color.repite[i][k & 1];
      const capas = [i + color.primera, Math.max(0, j + relieve.primera), esHojas ? 1 : 0, 0];
      const tono = [material.color.r, material.color.g, material.color.b, 1].map((v) => Math.round(Math.min(1, v) * 65535));
      const limpia = new THREE.BufferGeometry().setIndex(g.index);
      limpia.setAttribute('position', g.attributes.position);
      limpia.setAttribute('normal', g.attributes.normal);
      limpia.setAttribute('aUvArbol', new THREE.BufferAttribute(uv, 2));
      limpia.setAttribute('aCapas', new THREE.BufferAttribute(Uint8Array.from({ length: n * 4 }, (_, k) => capas[k & 3]), 4));
      limpia.setAttribute('aArbol', new THREE.BufferAttribute(Uint16Array.from({ length: n * 4 }, (_, k) => tono[k & 3]), 4, true));
      return limpia;
    };
    vista.set(id, mergeGeometries([prepara(tronco, false, parteVista), prepara(hojas, true, parteVista)]));
    const deSombra = mergeGeometries([prepara(tronco, false, parteSombra), prepara(hojas, true, parteSombra)]);
    for (const sobra of ['normal', 'aArbol']) deSombra.deleteAttribute(sobra);
    sombra.set(id, deSombra);
  }
  const [{ tronco, hojas }] = lista;
  return creaLote('arboles_cerca', {
    vista, sombra, maximo: 256,
    material: materialArboles(uniformes, color.textura, relieve.textura, { tronco: tronco.material, hojas: hojas.material }),
    materialSombra: sombraArboles(color.textura, hojas.material.alphaTest),
  });
}

// Imagen lateral de cada variante (alto 1, base abajo) en un atlas: el impostor de lejos
function creaAtlasImpostores(renderer, modelos, entorno) {
  const ids = Object.keys(modelos);
  const columnas = Math.ceil(Math.sqrt(ids.length));
  const filas = Math.ceil(ids.length / columnas);
  const destino = new THREE.WebGLRenderTarget(columnas * LADO_CASILLA, filas * LADO_CASILLA, {
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    colorSpace: THREE.SRGBColorSpace,
  });
  // Luz de la escena del juego (sol, cielo y reflejos), con el sol algo de frente para que la
  // tarjeta no quede en sombra cuando se mira desde el lado contrario
  const escena = new THREE.Scene();
  escena.environment = entorno.environment;
  escena.environmentIntensity = entorno.environmentIntensity;
  escena.add(new THREE.HemisphereLight(0xcfe2ff, 0x8a7a5a, 1.1));
  const sol = new THREE.DirectionalLight(0xfff4e0, 2.2);
  sol.position.set(0.5, 1, 1.2);
  escena.add(sol);
  const casillas = {};
  const previo = { destino: renderer.getRenderTarget(), color: renderer.getClearColor(new THREE.Color()),
    alfa: renderer.getClearAlpha(), tijera: renderer.getScissorTest() };
  renderer.setRenderTarget(destino);
  // Fondo del color medio de una copa con alfa 0: sin bordes negros al reducir (mipmaps)
  renderer.setClearColor(0x3c4a2d, 0);
  renderer.clear();
  renderer.setScissorTest(true);
  ids.forEach((id, i) => {
    const { tronco, hojas, info } = modelos[id];
    const lado = Math.max(1.04, info.radio * 2.3);   // casilla cuadrada que abarca el árbol
    const camara = new THREE.OrthographicCamera(-lado / 2, lado / 2, lado, 0, -10, 10);
    camara.position.set(0, 0, 2);
    const grupo = new THREE.Group();
    grupo.add(new THREE.Mesh(tronco.geometry, tronco.material), new THREE.Mesh(hojas.geometry, hojas.material));
    escena.add(grupo);
    const c = i % columnas;
    const f = Math.floor(i / columnas);
    const x = c * LADO_CASILLA;
    const y = f * LADO_CASILLA;
    renderer.setViewport(x, y, LADO_CASILLA, LADO_CASILLA);
    renderer.setScissor(x, y, LADO_CASILLA, LADO_CASILLA);
    renderer.render(escena, camara);
    escena.remove(grupo);
    casillas[id] = { u: c / columnas, v: f / filas, lado };
  });
  renderer.setScissorTest(previo.tijera);
  renderer.setRenderTarget(previo.destino);
  renderer.setClearColor(previo.color, previo.alfa);
  renderer.setViewport(0, 0, renderer.domElement.width / renderer.getPixelRatio(), renderer.domElement.height / renderer.getPixelRatio());
  return { textura: destino.texture, casillas, tamCasilla: new THREE.Vector2(1 / columnas, 1 / filas) };
}

// Tarjeta que gira sobre el eje vertical para mirar a la cámara (tamaño en la matriz de instancia)
function materialImpostor(atlas) {
  const material = new THREE.MeshBasicMaterial({ map: atlas.textura, alphaTest: 0.5, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTamCasilla = { value: atlas.tamCasilla };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 aCasilla;
        uniform vec2 uTamCasilla;`)
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        vMapUv = vMapUv * uTamCasilla + aCasilla;`)
      .replace('#include <project_vertex>', `
        vec3 centro = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz;
        vec3 haciaCamara = cameraPosition - centro;
        vec3 derecha = normalize(vec3(haciaCamara.z, 0.0, -haciaCamara.x));
        float anchoInst = length(instanceMatrix[0].xyz);
        float altoInst = length(instanceMatrix[1].xyz);
        vec3 mundo = centro + derecha * transformed.x * anchoInst + vec3(0.0, transformed.y * altoInst, 0.0);
        vec4 mvPosition = viewMatrix * vec4(mundo, 1.0);
        gl_Position = projectionMatrix * mvPosition;`);
  };
  material.customProgramCacheKey = () => 'arbol_impostor';
  return material;
}

function eligeVariante(tipo, altura, manifiesto, r) {
  const opciones = manifiesto.porTipo[tipo] ?? manifiesto.porTipo.frondosa;
  if (tipo === 'frondosa') {
    // Los árboles bajos suelen ser frutales, olivos o recién plantados
    if (altura < 4.5 && r() < 0.75) return 'frondosa_baja';
    const altas = opciones.filter((v) => v !== 'frondosa_baja');
    return altas[Math.floor(r() * altas.length)];
  }
  return opciones[Math.floor(r() * opciones.length)];
}

// opciones.variantes: variante fija por árbol (galería ?arboles); si no, se sortea por tipo y altura.
// opciones.entorno: la escena del juego, para iluminar los impostores con sus mismos reflejos.
export function creaArboles(renderer, { modelos, manifiesto }, datos, terreno, opciones = {}) {
  const tipos = datos.tipos;
  const uniformes = { uTiempo: { value: 0 } };
  const porVariante = new Map(Object.keys(modelos).map((id) => [id, []]));
  const colocados = [];

  // Color medio por tipo en la ortofoto: el tinte de cada árbol es su desviación respecto a él
  const medias = {};
  for (const [, , , , t, rr, gg, bb] of datos.arboles) {
    const m = (medias[t] ??= [0, 0, 0, 0]);
    m[0] += rr; m[1] += gg; m[2] += bb; m[3]++;
  }
  const lineal = (v) => new THREE.Color().setRGB(v[0] / 255, v[1] / 255, v[2] / 255, THREE.SRGBColorSpace);
  const mediaColor = Object.fromEntries(Object.entries(medias).map(([t, m]) => [t, lineal([m[0] / m[3], m[1] / m[3], m[2] / m[3]])]));

  const q = new THREE.Quaternion();
  const eje = new THREE.Vector3(0, 1, 0);
  datos.arboles.forEach(([x, z, altura, radio, t, rr, gg, bb], i) => {
    const r = azar(i * 7919 + 101);
    const tipo = tipos[t];
    const id = opciones.variantes?.[i] ?? eligeVariante(tipo, altura, manifiesto, r);
    const info = modelos[id].info;
    const natural = altura;                        // escala horizontal sin estirar
    const horizontal = THREE.MathUtils.clamp(radio / info.radio, natural * ESCALA_COPA[0], natural * ESCALA_COPA[1]);
    const y = terreno.alturaEn(x, z) - 0.05;
    q.setFromAxisAngle(eje, r() * Math.PI * 2);
    const matriz = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q.clone(),
      new THREE.Vector3(horizontal, altura, horizontal));
    const color = lineal([rr, gg, bb]);
    const m = mediaColor[t];
    const tinte = new THREE.Color(
      THREE.MathUtils.clamp(color.r / m.r, 0.7, 1.35),
      THREE.MathUtils.clamp(color.g / m.g, 0.7, 1.35),
      THREE.MathUtils.clamp(color.b / m.b, 0.7, 1.35),
    ).multiplyScalar(0.9 + 0.2 * r());
    porVariante.get(id).push({ matriz, tinte, x, z });
    colocados.push({ id, x, y, z, altura, radioTronco: info.radioTronco * horizontal, info });
  });

  const raiz = new THREE.Group();
  raiz.name = 'arboles';

  const conjuntos = [...porVariante].filter(([, lista]) => lista.length).map(([id, lista]) => ({ id, lista,
    triangulos: triangulosDe(modelos[id].tronco.geometry) + triangulosDe(modelos[id].hojas.geometry) }));

  // Lejos: impostores en una sola malla instanciada
  const atlas = creaAtlasImpostores(renderer, modelos, opciones.entorno ?? {});
  // Cerca: todos en un lote (después de los impostores, que usan las texturas sueltas)
  const cerca = creaLoteArboles(renderer, modelos, conjuntos.map((c) => c.id), uniformes);
  raiz.add(cerca.raiz);
  const tarjeta = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  tarjeta.setAttribute('aCasilla', new THREE.InstancedBufferAttribute(new Float32Array(datos.arboles.length * 2), 2));
  const lejos = new THREE.InstancedMesh(tarjeta, materialImpostor(atlas), datos.arboles.length);
  lejos.name = 'arboles_impostores';
  lejos.frustumCulled = false;
  lejos.setColorAt(0, new THREE.Color(1, 1, 1));     // el sombreador, ya con color
  lejos.count = 0;
  raiz.add(lejos);

  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const m4 = new THREE.Matrix4();
  let triangulos = 0;
  // Los lejanos: solo los que se ven
  let lejanos = [];
  const casillaAttr = tarjeta.attributes.aCasilla;
  function pintaLejanos() {
    let n = 0;
    for (const { inst, casilla } of lejanos) {
      p.setFromMatrixPosition(inst.matriz);
      s.setFromMatrixScale(inst.matriz);
      if (!enVista(p, Math.max(s.x, s.y) * casilla.lado)) continue;
      m4.makeScale(s.x * casilla.lado, s.y * casilla.lado, 1).setPosition(p);
      lejos.setMatrixAt(n, m4);
      lejos.setColorAt(n, inst.tinte);
      casillaAttr.setXY(n, casilla.u, casilla.v);
      n++;
    }
    lejos.count = n;
    lejos.visible = n > 0;
    lejos.instanceMatrix.needsUpdate = true;
    if (lejos.instanceColor) lejos.instanceColor.needsUpdate = true;
    casillaAttr.needsUpdate = true;
  }
  vigila(pintaLejanos);
  function actualiza(posicionCamara, distanciaCerca) {
    const d2 = distanciaCerca * distanciaCerca;
    lejanos = [];
    const cercanos = [];
    triangulos = 0;
    for (const c of conjuntos) {
      const casilla = atlas.casillas[c.id];
      for (const inst of c.lista) {
        p.setFromMatrixPosition(inst.matriz);
        if (p.distanceToSquared(posicionCamara) < d2) {
          cercanos.push({ clave: c.id, matriz: inst.matriz, color: inst.tinte });
          triangulos += c.triangulos;
        } else {
          lejanos.push({ inst, casilla });
        }
      }
    }
    cerca.reparte(cercanos);
    pintaLejanos();
    triangulos += lejanos.length * 2;
    return triangulos;
  }

  return {
    raiz,
    colocados,
    actualiza,
    avanza(dt) { uniformes.uTiempo.value += dt; },
    get triangulos() { return triangulos; },
  };
}

// Colisión: un cilindro por tronco (los árboles son obstáculos fijos)
export function colisionaArboles(fisica, colocados) {
  const { RAPIER, mundo } = fisica;
  for (const a of colocados) {
    const radio = THREE.MathUtils.clamp(a.radioTronco, 0.1, 0.45);
    const alto = Math.min(3, a.altura * 0.5);
    const collider = mundo.createCollider(
      RAPIER.ColliderDesc.cylinder(alto / 2, radio).setTranslation(a.x, a.y + alto / 2, a.z).setFriction(0.8),
    );
    registraEstatico(fisica, collider, a.x, a.z, radio);
  }
}
