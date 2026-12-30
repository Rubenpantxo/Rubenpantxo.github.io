// Agua: material con oleaje animado (normales de varias ondas que se mueven, reflejo del cielo
// por el entorno y brillo del sol) y chorros de la fuente. El Canal de Tauste, en canal.js.
import * as THREE from 'three';
import { LUZ_SUELO } from './suelo.js';

const TIEMPO = { value: 0 };
export function avanzaAgua(dt) { TIEMPO.value += dt; }

// Tipos de agua: color, cuánto se mueve y velocidad de la corriente (m/s, a lo largo de «aFlujo»)
export const AGUAS = {
  piscina: { color: 0x2fa6c9, rugosidad: 0.04, olas: 0.05, escala: 1.6, corriente: 0 },
  fuente: { color: 0x3b7f8f, rugosidad: 0.05, olas: 0.09, escala: 3.0, corriente: 0 },
  canal: { color: 0x3e5a3c, rugosidad: 0.07, olas: 0.08, escala: 0.9, corriente: 0.45 },
};

export function materialAgua(tipo = 'piscina') {
  const cfg = AGUAS[tipo];
  const material = new THREE.MeshStandardMaterial({ color: cfg.color, roughness: cfg.rugosidad, metalness: 0.0, envMapIntensity: 1.25 });
  material.userData.esAgua = true;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uTiempo: TIEMPO,
      uOlas: { value: cfg.olas },
      uEscala: { value: cfg.escala },
      uCorriente: { value: cfg.corriente },
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 aFlujo;
        varying vec3 vMundoAgua;
        varying vec2 vFlujo;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vMundoAgua = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vFlujo = aFlujo;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vMundoAgua;
        varying vec2 vFlujo;
        uniform float uTiempo, uOlas, uEscala, uCorriente;
        // Pendiente de una suma de ondas en direcciones repartidas (derivada analítica)
        vec2 pendienteOlas(vec2 p) {
          vec2 g = vec2(0.0);
          float a = 1.0;
          float f = 1.0;
          for (int i = 0; i < 6; i++) {
            float ang = float(i) * 2.399 + 0.7;
            vec2 d = vec2(cos(ang), sin(ang));
            float fase = dot(d, p) * f + uTiempo * (1.1 + 0.37 * float(i)) * sqrt(f);
            g += d * (a * f * cos(fase));
            a *= 0.62;
            f *= 1.73;
          }
          return g;
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec2 p = vMundoAgua.xz * uEscala;
          // La corriente arrastra el dibujo de las olas aguas abajo
          if (uCorriente > 0.0) p -= vFlujo * uCorriente * uTiempo * uEscala;
          vec2 g = pendienteOlas(p) * 0.6 + pendienteOlas(p * 2.7 + 13.1) * 0.25;
          float lejos = 1.0 - smoothstep(30.0, 160.0, distance(vMundoAgua, cameraPosition));
          vec3 nMundo = normalize(vec3(-g.x * uOlas * lejos, 1.0, -g.y * uOlas * lejos));
          normal = normalize((viewMatrix * vec4(nMundo, 0.0)).xyz);
        }`);
  };
  material.customProgramCacheKey = () => `agua_${tipo}`;
  return material;
}

// Pone a una geometría el atributo de dirección de la corriente (vacío si no hay corriente)
export function conFlujo(geo, dx = 0, dz = 0) {
  const n = geo.attributes.position.count;
  const f = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) f.set([dx, dz], i * 2);
  geo.setAttribute('aFlujo', new THREE.BufferAttribute(f, 2));
  return geo;
}

// --- Chorros de la fuente -----------------------------------------------------------------------
// Lámina que cae de la taza al pilón: cilindro abierto translúcido con regueros que bajan.
export function materialChorro() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uTiempo: TIEMPO, uLuz: LUZ_SUELO.emisivo },   // de noche se apaga como la foto
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTiempo;
      uniform vec3 uLuz;
      float ruido(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        float columna = floor(vUv.x * 90.0);
        float vel = 1.6 + ruido(vec2(columna, 1.0)) * 1.2;
        float reguero = fract(vUv.y * 3.0 + uTiempo * vel + ruido(vec2(columna, 7.0)));
        float a = smoothstep(0.0, 0.5, reguero) * (0.25 + 0.35 * ruido(vec2(columna, 3.0)));
        a *= smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.85, vUv.y);
        gl_FragColor = vec4(mix(vec3(0.62, 0.78, 0.84), vec3(0.95), reguero * 0.5) * max(uLuz, vec3(0.08)), a);
      }`,
  });
}
