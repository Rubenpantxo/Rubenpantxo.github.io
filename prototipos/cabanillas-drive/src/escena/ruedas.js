// Ruedas de los coches de la flota (aparcados y tráfico): van en la misma malla que la carrocería, y las
// hace rodar y girar el sombreador (materialUnido), sin más llamadas de dibujo ni más triángulos.
//   - tools/ruedas_coches.mjs apunta en coches.json dónde está cada rueda («ruedas_flota»).
//   - marcaRuedas pone en cada vértice de rueda su número (aMaterial.w; 0 = no es rueda).
//   - Cada coche lleva su rodadura y su dirección en el cuarto valor de su color (estadoRuedas). El 1 que
//     trae de fábrica un color sin él es «ruedas rectas».
import * as THREE from 'three';

const MARGEN_M = 0.025;
const PASO_GIRO = 0.01;       // rad por unidad de dirección
const VUELTA = Math.PI * 2;

// Vértices de «geometria» que forman piezas metidas enteras en el cilindro de una rueda. «desde»: número
// de la primera rueda de este modelo
export function marcaRuedas(geometria, ruedas, desde) {
  const { position } = geometria.attributes;
  const n = position.count;
  if (!geometria.attributes.aMaterial) geometria.setAttribute('aMaterial', new THREE.BufferAttribute(new Uint8Array(n * 4), 4, true));
  if (!ruedas?.length) return geometria;
  const { aMaterial } = geometria.attributes;
  const padre = Int32Array.from({ length: n }, (_, i) => i);
  const raiz = (i) => { while (padre[i] !== i) { padre[i] = padre[padre[i]]; i = padre[i]; } return i; };
  // En qué rueda cae cada vértice (0: en ninguna)
  const cual = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const x = position.getX(i); const y = position.getY(i); const z = position.getZ(i);
    ruedas.forEach((r, k) => {
      const dx = x - r.centro[0]; const dz = z - r.centro[2];
      const c = Math.cos(r.giro); const s = Math.sin(r.giro);
      const eje = Math.abs(dx * c - dz * s);
      if (eje < r.ancho / 2 + 0.1 && Math.hypot(y - r.centro[1], dx * s + dz * c) < r.radio + MARGEN_M) cual[i] = k + 1;
    });
  }
  const indice = geometria.index.array;
  for (let t = 0; t < indice.length; t += 3) {
    padre[raiz(indice[t + 1])] = raiz(indice[t]);
    padre[raiz(indice[t + 2])] = raiz(indice[t]);
  }
  const deRaiz = new Map();              // pieza → su rueda, o 0 si algún vértice se sale
  for (let i = 0; i < n; i++) {
    const r = raiz(i);
    deRaiz.set(r, deRaiz.has(r) && deRaiz.get(r) !== cual[i] ? 0 : cual[i]);
  }
  for (let i = 0; i < n; i++) {
    const k = deRaiz.get(raiz(i));
    if (k) aMaterial.array[i * 4 + 3] = desde + k;
  }
  return geometria;
}

// Lo que lleva un coche en el cuarto valor de su color
export function estadoRuedas(rodadura, direccion) {
  return Math.round(direccion / PASO_GIRO) * 10 + (((rodadura % VUELTA) + VUELTA) % VUELTA);
}

// Para el sombreador: por rueda, [centro x, y, z, giro de fábrica] (las delanteras, con y en negativo: así
// se sabe cuáles dirigen)
export function tablaRuedas(modelos) {
  const tabla = [];
  const desde = new Map();
  for (const { id, info } of modelos) {
    desde.set(id, tabla.length);
    for (const { centro: [x, y, z], giro } of info.ruedas_flota ?? []) tabla.push(new THREE.Vector4(x, z > 0 ? -y : y, z, giro));
  }
  return { tabla, desde };
}

// Añade al sombreador de vértices el movimiento de las ruedas (aMaterial ya declarado)
export function mueveRuedas(sombreador, tabla) {
  sombreador.uniforms.uRuedas = { value: tabla };
  sombreador.vertexShader = sombreador.vertexShader
    .replace('void main() {', `
      uniform vec4 uRuedas[ ${tabla.length} ];
      vec3 giraY( vec3 p, float a ) { float c = cos( a ), s = sin( a ); return vec3( c * p.x + s * p.z, p.y, c * p.z - s * p.x ); }
      vec3 giraX( vec3 p, float a ) { float c = cos( a ), s = sin( a ); return vec3( p.x, c * p.y - s * p.z, s * p.y + c * p.z ); }
      vec3 mueveRueda( vec3 p, vec4 rueda, float estado ) {
        float paso = floor( estado / 10.0 );
        p = giraX( giraY( p, - rueda.w ), estado - paso * 10.0 );
        return rueda.y < 0.0 ? giraY( p, paso * ${PASO_GIRO.toFixed(3)} ) : p;
      }
      void main() {
        int numeroRueda = int( aMaterial.w * 255.0 + 0.5 );
        vec4 rueda = uRuedas[ max( numeroRueda - 1, 0 ) ];
        float estadoRuedas = 1.0;
        #ifdef USE_BATCHING_COLOR
          estadoRuedas = getBatchingColor( getIndirectIndex( gl_DrawID ) ).a;
        #endif`)
    .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      if ( numeroRueda > 0 ) objectNormal = mueveRueda( objectNormal, rueda, estadoRuedas );`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      if ( numeroRueda > 0 ) {
        vec3 centroRueda = vec3( rueda.x, abs( rueda.y ), rueda.z );
        transformed = centroRueda + mueveRueda( transformed - centroRueda, rueda, estadoRuedas );
      }`);
}

// Un material del modelo (los que van en su propio lote), con sus ruedas en movimiento
export function conRuedas(material, tabla) {
  const copia = material.clone();
  copia.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aMaterial;');
    mueveRuedas(s, tabla);
  };
  copia.customProgramCacheKey = () => `con_ruedas|${tabla.length}`;
  return copia;
}
