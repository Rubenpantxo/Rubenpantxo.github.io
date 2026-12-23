// Tubería de render según la calidad (src/config/calidad.js):
// - sombras del sol en una caja que sigue a la cámara (con el paso del mapa de sombras fijo
//   para que no tiemblen al moverse)
// - oclusión ambiental N8AO + antialias SMAA + tono y sRGB (OutputPass); sin AO, render directo
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { N8AOPass } from 'n8ao';
import { actualizaCeldas } from './celdas.js';

// Lo que no proyecta ni recibe sombras: cielo, hierba e impostores (lejos o diminutos)
const SIN_SOMBRA = new Set(['cielo', 'hierba', 'arboles_impostores', 'coches_genericos', 'carteles']);

export function configuraSombras(raiz) {
  raiz.traverse((o) => {
    if (SIN_SOMBRA.has(o.name)) {
      o.traverse((h) => { h.castShadow = false; h.receiveShadow = false; h.userData.sinSombra = true; });
      return;
    }
    if (!o.isMesh || o.userData.sinSombra || o.userData.sombrasPropias) return;
    if (o.userData.esTerreno) {          // el terreno solo recibe (material de suelo.js)
      o.receiveShadow = true;
      return;
    }
    o.castShadow = true;
    o.receiveShadow = true;
  });
}

export function creaRender(renderer, escena, camara, luzSol, calidad) {
  renderer.shadowMap.enabled = calidad.sombras;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const direccion = luzSol.position.clone().normalize();
  if (calidad.sombras) {
    luzSol.castShadow = true;
    const s = luzSol.shadow;
    s.mapSize.set(calidad.mapaSombras, calidad.mapaSombras);
    const r = calidad.radioSombras;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 800 });
    s.camera.updateProjectionMatrix();
    s.bias = -0.0004;
    s.normalBias = 0.04;
    s.radius = 2;
    // El mapa que haría three (WebGLShadowMap.js), con la mitad de profundidad (16 bits: 1 cm en 800 m) y
    // sin color: three le pone un RGBA que nadie lee. Con 4096 px, 48 MB en vez de 128
    const profundidad = new THREE.DepthTexture(calidad.mapaSombras, calidad.mapaSombras, THREE.UnsignedShortType);
    profundidad.name = `${luzSol.name}.shadowMap`;
    profundidad.compareFunction = THREE.LessEqualCompare;
    profundidad.minFilter = profundidad.magFilter = THREE.LinearFilter;
    s.map = new THREE.WebGLRenderTarget(calidad.mapaSombras, calidad.mapaSombras, { format: THREE.RedFormat, depthTexture: profundidad });
  }

  let compositor = null;
  let ao = null;
  if (calidad.ao) {
    compositor = new EffectComposer(renderer);
    ao = new N8AOPass(escena, camara, Math.max(1, window.innerWidth), Math.max(1, window.innerHeight));
    ao.setQualityMode(calidad.aoMediaResolucion ? 'Low' : 'Medium');   // antes: fija muestras y resolución
    Object.assign(ao.configuration, {
      aoRadius: 3.0, distanceFalloff: 1.0, intensity: 4.5, gammaCorrection: false,
      halfRes: calidad.aoMediaResolucion,
    });
    // Sin la pasada aparte de lo transparente: recorría la escena cuatro veces y la dibujaba dos más por
    // fotograma, y en las capturas no se distingue
    ao.autoDetectTransparency = false;
    ao.configuration.transparencyAware = false;
    compositor.addPass(ao);
    compositor.addPass(new OutputPass());
    compositor.addPass(new SMAAPass());
  }

  // La caja de sombras se centra algo por delante de la cámara, sobre el suelo, y se mueve a
  // saltos de un texel de sombra (sin parpadeo de bordes)
  const centro = new THREE.Vector3();
  const delante = new THREE.Vector3();
  const vista = new THREE.Matrix4();
  const local = new THREE.Vector3();
  function sigueCamara() {
    if (!calidad.sombras) return;
    camara.getWorldDirection(delante);
    delante.y = 0;
    if (delante.lengthSq() > 1e-6) delante.normalize();
    centro.copy(camara.position).addScaledVector(delante, calidad.radioSombras * 0.45);
    const texel = (2 * calidad.radioSombras) / calidad.mapaSombras;
    vista.lookAt(direccion, new THREE.Vector3(), new THREE.Vector3(0, 1, 0));
    local.copy(centro).applyMatrix4(vista.clone().invert());
    local.x = Math.round(local.x / texel) * texel;
    local.y = Math.round(local.y / texel) * texel;
    centro.copy(local).applyMatrix4(vista);
    luzSol.target.position.copy(centro);
    luzSol.position.copy(centro).addScaledVector(direccion, 400);
    luzSol.target.updateMatrixWorld();
    luzSol.updateMatrixWorld();
  }

  // Sin oclusión ambiental (desde el aire no se ve y cuesta igual): render directo, como en la
  // calidad que no la usa
  let conAo = true;
  let sinAo = false;           // quitada del todo para llegar a los FPS (gobierno.js)
  let desdeElAire = false;
  return {
    render() {
      sigueCamara();
      actualizaCeldas(camara, luzSol, { sinLimite: desdeElAire });
      if (compositor && conAo && !sinAo) compositor.render();
      else renderer.render(escena, camara);
    },
    // Compila los sombreadores de «objeto» como se van a usar: con posproceso se dibuja en una textura,
    // sin él (y desde el aire) en la pantalla, y three los distingue. Con «espera», termina cuando están
    async compila(objeto = escena, { espera = true } = {}) {
      const esperas = [];
      const previo = renderer.getRenderTarget();
      for (const destino of compositor ? [compositor.renderTarget1, null] : [null]) {
        renderer.setRenderTarget(destino);
        if (espera) esperas.push(renderer.compileAsync(objeto, camara, escena));
        else renderer.compile(objeto, camara, escena);
      }
      renderer.setRenderTarget(previo);
      await Promise.all(esperas);
    },
    // Dibuja (sin que se vea) alrededor de donde está la cámara, para que las texturas, las mallas y
    // las sombras estén ya en la gráfica en el primer giro
    async calienta(giros, desde = null, ocultos = null) {
      const q = camara.quaternion.clone();
      const p = camara.position.clone();
      if (desde) {
        camara.position.set(desde.x, desde.y + 2, desde.z);
        camara.rotation.set(0, 0, 0);
      }
      // Lo que aún no se ha enseñado (la gente): una vez entero, esté donde esté
      const antes = [];
      ocultos?.traverse((o) => {
        antes.push([o, o.visible, o.frustumCulled]);
        o.visible = true;
        o.frustumCulled = false;
      });
      if (ocultos) this.render();
      for (const [o, visible, frustumCulled] of antes) Object.assign(o, { visible, frustumCulled });
      const eje = new THREE.Vector3(0, 1, 0);
      for (let i = 0; i < giros; i++) {
        camara.rotateOnWorldAxis(eje, (2 * Math.PI) / giros);
        this.render();
        await new Promise((sigue) => { setTimeout(sigue, 0); });
      }
      camara.quaternion.copy(q);
      camara.position.copy(p);
    },
    ponAo(valor) { conAo = valor; },
    quitaAo() { sinAo = true; },
    ponDesdeElAire(valor) { desdeElAire = valor; },      // sin distancias máximas (celdas.js)
    redimensiona(ancho, alto) {
      if (compositor) compositor.setSize(ancho, alto);
    },
    ponProporcionPixeles(proporcion) {
      if (!window.innerWidth || !window.innerHeight) return;
      renderer.setPixelRatio(proporcion);
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (compositor) {
        compositor.setPixelRatio(proporcion);
        compositor.setSize(window.innerWidth, window.innerHeight);
      }
    },
    ao,
    direccion,          // hacia el sol (o la luna): la mueve el ciclo de día
  };
}
