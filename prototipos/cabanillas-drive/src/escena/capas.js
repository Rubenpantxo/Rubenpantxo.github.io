// Varias texturas en las capas de una sola (para dibujar juntos objetos con texturas distintas). Las
// copia la gráfica, así que valen también las comprimidas.
import * as THREE from 'three';
import { comprimeCapas } from './comprime.js';

// Fuera de capasPintadas a propósito: una función que se quede viva retendría «datos» (más de 100 MB)
function estrena(textura, mipmaps) {
  textura.mipmaps = mipmaps;
  textura.needsUpdate = true;
  textura.onUpdate = () => { for (const m of textura.mipmaps) m.data = null; };
}
function comprimeAparte(datos, lado, formato) {
  return new Promise((bien, mal) => {
    const proceso = new Worker(new URL('./comprimeAparte.js', import.meta.url), { type: 'module' });
    proceso.onmessage = ({ data }) => { proceso.terminate(); bien(data); };
    proceso.onerror = (e) => { e.preventDefault(); proceso.terminate(); mal(new Error(e.message)); };
    proceso.postMessage({ datos, lado, formato });
  }).catch(() => comprimeCapas(datos, lado, formato));
}

// Capas pintadas por el juego (RGBA seguidas, sRGB), comprimidas si la gráfica puede: ocupan la octava
// parte. Se comprimen en un proceso aparte mientras sigue la carga. Devuelve { textura, lista }: la
// textura no se puede dibujar hasta que se cumpla «lista»
export function capasPintadas(renderer, datos, lado) {
  const total = datos.length / (lado * lado * 4);
  const { extensions } = renderer;
  let formato = null;
  if (extensions.has('WEBGL_compressed_texture_etc')) formato = 'etc';
  else if (extensions.has('WEBGL_compressed_texture_s3tc') && extensions.has('WEBGL_compressed_texture_s3tc_srgb')) formato = 'bc1';
  const textura = formato
    ? new THREE.CompressedArrayTexture([], lado, lado, total, formato === 'etc' ? THREE.RGB_ETC2_Format : THREE.RGB_S3TC_DXT1_Format)
    : new THREE.DataArrayTexture(datos, lado, lado, total);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  textura.magFilter = THREE.LinearFilter;
  textura.minFilter = THREE.LinearMipmapLinearFilter;
  textura.anisotropy = 8;
  if (!formato) {
    textura.generateMipmaps = true;
    textura.needsUpdate = true;
    textura.onUpdate = (t) => { t.image.data = null; };        // ya está en la gráfica
    return { textura, lista: Promise.resolve() };
  }
  const lista = comprimeAparte(datos, lado, formato).then((mipmaps) => estrena(textura, mipmaps));
  return { textura, lista };
}

// Capa 0, blanca (o el «fondo» indicado); después, cada textura en su orden, estirada a lado × lado
export function capasDeTexturas(renderer, texturas, lado, { srgb = true, fondo = 0xffffff } = {}) {
  const destino = new THREE.WebGLArrayRenderTarget(lado, lado, texturas.length + 1, {
    depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter,
    wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 4,
    colorSpace: srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace,
  });
  const material = new THREE.ShaderMaterial({
    uniforms: { uTextura: { value: null }, uFondo: { value: new THREE.Color(fondo) }, uLisa: { value: true } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
    fragmentShader: `uniform sampler2D uTextura; uniform vec3 uFondo; uniform bool uLisa; varying vec2 vUv;
      void main() { gl_FragColor = uLisa ? vec4( uFondo, 1.0 ) : texture2D( uTextura, vUv ); }`,
    depthTest: false, depthWrite: false, blending: THREE.NoBlending,
  });
  if (!srgb) material.uniforms.uFondo.value.setHex(fondo, THREE.LinearSRGBColorSpace);
  const escena = new THREE.Scene();
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  placa.frustumCulled = false;
  escena.add(placa);
  const camara = new THREE.Camera();
  const previo = renderer.getRenderTarget();
  const sombras = renderer.shadowMap.enabled;
  renderer.shadowMap.enabled = false;
  [null, ...texturas].forEach((t, i) => {
    material.uniforms.uTextura.value = t;
    material.uniforms.uLisa.value = !t;
    renderer.setRenderTarget(destino, i);
    renderer.render(escena, camara);
  });
  renderer.setRenderTarget(previo);
  renderer.shadowMap.enabled = sombras;
  placa.geometry.dispose();
  material.dispose();
  for (const t of texturas) t.dispose();         // la original se vuelve a subir si alguien la usa
  return destino.texture;
}

// Lo mismo sin descomprimir: texturas comprimidas con el mismo formato y mipmaps completos, de lado
// «lado» o menores (potencias de dos), que se repiten en su capa hasta llenarla. Devuelve
// { textura, repite: [[u, v], …] } (por cuánto dividir la uv) o null si no se puede
export function capasComprimidas(texturas, lado) {
  const formato = texturas[0]?.format;
  const vale = (t) => t.isCompressedTexture && t.format === formato && t.colorSpace === texturas[0].colorSpace
    && t.mipmaps.length > 1 && t.mipmaps.every((m) => m.data) && [t.image.width, t.image.height].every((l) => l <= lado && lado % l === 0);
  if (!texturas.length || !texturas.every(vale)) return null;
  const bloques = (px) => Math.max(1, Math.ceil(px / 4));
  const primero = texturas[0].mipmaps[0];
  const octetos = primero.data.byteLength / (bloques(primero.width) * bloques(primero.height));
  if (octetos !== 8 && octetos !== 16) return null;
  const niveles = Math.log2(lado) + 1;
  const mipmaps = [];
  for (let n = 0; n < niveles; n++) {
    const px = lado >> n;
    const ancho = bloques(px);
    const datos = new Uint8Array(ancho * ancho * octetos * texturas.length);
    texturas.forEach((t, capa) => {
      const m = t.mipmaps[Math.min(n, t.mipmaps.length - 1)];
      const origen = new Uint8Array(m.data.buffer, m.data.byteOffset, m.data.byteLength);
      const [mx, my] = [bloques(m.width), bloques(m.height)];
      for (let y = 0; y < ancho; y++) {
        for (let x = 0; x < ancho; x++) {
          const de = ((y % my) * mx + (x % mx)) * octetos;
          datos.set(origen.subarray(de, de + octetos), ((capa * ancho + y) * ancho + x) * octetos);
        }
      }
    });
    mipmaps.push({ data: datos, width: px, height: px });
  }
  const textura = new THREE.CompressedArrayTexture(mipmaps, lado, lado, texturas.length, formato);
  textura.colorSpace = texturas[0].colorSpace;
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  textura.minFilter = THREE.LinearMipmapLinearFilter;
  textura.magFilter = THREE.LinearFilter;
  textura.anisotropy = 4;
  textura.needsUpdate = true;
  for (const t of texturas) t.dispose();
  return { textura, repite: texturas.map((t) => [lado / t.image.width, lado / t.image.height]) };
}
