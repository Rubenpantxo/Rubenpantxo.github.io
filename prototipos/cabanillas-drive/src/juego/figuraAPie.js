// El jugador a pie visto desde fuera (tercera persona): una persona del pueblo, o el personaje del editor,
// sobre la cápsula de peaton.js, y la cámara a su espalda. Se descarga la primera vez que se elige esa vista.
import * as THREE from 'three';
import { clone as clonaConEsqueleto } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { FIESTAS } from '../config/fiestas.js';
import { PEATON } from '../config/peaton.js';

export function creaFiguraAPie({ escena, fisica, terreno, peaton, personas, sombras }) {
  const C = PEATON.terceraPersona;
  const { RAPIER, mundo } = fisica;
  const variante = personas.jugador ?? personas.modelos.find((m) => m.id === FIESTAS.personaje.modelo) ?? personas.modelos[0];
  const objeto = clonaConEsqueleto(variante.escena);
  objeto.name = 'jugador_a_pie';
  objeto.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = sombras;
    o.frustumCulled = false;          // el esqueleto se mueve: la caja de la malla no vale
  });
  escena.add(objeto);
  const mezclador = new THREE.AnimationMixer(objeto);
  const andar = mezclador.clipAction(variante.andar);
  const quieto = mezclador.clipAction(variante.quieto);
  andar.play();
  quieto.play();
  const metrosPorSegundo = (personas.metrosPorCiclo ?? 1.39) / variante.andar.duration;

  let rumbo = null;                   // hacia dónde mira el cuerpo; null: recién aparecido
  let distancia = C.distanciaM;
  const pivote = new THREE.Vector3();
  const adelante = new THREE.Vector3();

  return {
    variante,
    oculta() { objeto.visible = false; rumbo = null; },
    actualiza(camara, dt) {
      const pies = peaton.pies();
      const { guinada, cabeceo, velocidad } = peaton.mirada();
      const v = Math.hypot(velocidad.x, velocidad.z);
      // Mira hacia donde anda; parado, se queda como estaba
      if (rumbo === null) rumbo = guinada + Math.PI;
      if (v > 0.3) {
        const giro = Math.atan2(velocidad.x, velocidad.z) - rumbo;
        rumbo += Math.atan2(Math.sin(giro), Math.cos(giro)) * (1 - Math.exp(-dt * C.giroSuavizado));
      }
      objeto.visible = true;
      objeto.position.set(pies.x, pies.y, pies.z);
      objeto.rotation.y = rumbo;
      const k = Math.min(1, v / 1.2);
      andar.setEffectiveWeight(k);
      quieto.setEffectiveWeight(1 - k);
      andar.timeScale = Math.min(C.zancadaMax, Math.max(0.4, v) / metrosPorSegundo);
      mezclador.update(dt);

      // Cámara a la espalda: si una pared la tapa, se acerca de golpe; al alejarse, suave
      const c = THREE.MathUtils.clamp(cabeceo - C.cabeceo, -1.2, 0.5);
      adelante.set(-Math.sin(guinada) * Math.cos(c), Math.sin(c), -Math.cos(guinada) * Math.cos(c));
      pivote.set(pies.x, pies.y + C.alturaM, pies.z);
      let d = C.distanciaM;
      const rayo = new RAPIER.Ray(pivote, { x: -adelante.x, y: -adelante.y, z: -adelante.z });
      const impacto = mundo.castRay(rayo, d + C.margenM, true, undefined, undefined, peaton.collider);
      if (impacto) d = Math.max(C.distanciaMinimaM, impacto.timeOfImpact - C.margenM);
      distancia = d < distancia ? d : distancia + (d - distancia) * (1 - Math.exp(-dt * 8));
      camara.position.copy(pivote).addScaledVector(adelante, -distancia);
      camara.position.y = Math.max(camara.position.y, terreno.alturaEn(camara.position.x, camara.position.z) + 0.3);
      camara.rotation.set(c, guinada, 0, 'YXZ');
    },
    libera() { mezclador.stopAllAction(); objeto.removeFromParent(); },
  };
}
