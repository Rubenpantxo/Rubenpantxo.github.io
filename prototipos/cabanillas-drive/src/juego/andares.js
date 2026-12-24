// Andares: que cada peatón ande a su manera. Las animaciones de los modelos son dos y las mismas para todos;
// aquí, encima de ellas, cada uno lleva su postura (config/peatones.js, «andares»):
//   - brazos calculados en cada fotograma: cuánto los mueve (y uno más que otro), el codo, lo pegados que van,
//     las manos en los bolsillos o a la espalda;
//   - zancada más corta o más larga, algo de inclinación del cuerpo y la cabeza, que mira a los lados.
import * as THREE from 'three';
import { PEATONES } from '../config/peatones.js';

const RAD = Math.PI / 180;
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const entre = ([a, b], azar) => a + (b - a) * azar();

// Lo que hace falta saber de cada modelo, en su postura de reposo y respecto a la persona (mira a +Z)
const preparados = new WeakMap();
function prepara(variante) {
  if (preparados.has(variante)) return preparados.get(variante);
  const { escena } = variante;
  escena.updateMatrixWorld(true);
  const raiz = escena.getWorldQuaternion(new THREE.Quaternion()).invert();
  const giro = (h) => h.getWorldQuaternion(new THREE.Quaternion()).premultiply(raiz);
  const sitio = (h) => escena.worldToLocal(h.getWorldPosition(new THREE.Vector3()));
  const datos = { brazos: [] };
  for (const lado of ['l', 'r']) {
    const [brazo, antebrazo, mano] = ['upperarm', 'lowerarm', 'hand'].map((n) => escena.getObjectByName(`${n}_${lado}`));
    if (!brazo || !antebrazo || !mano) continue;
    const [a, b, c] = [brazo, antebrazo, mano].map(sitio);
    datos.brazos.push({
      lado, signo: Math.sign(a.x) || 1,
      padreInverso: giro(brazo.parent).invert(), brazo: giro(brazo), antebrazo: giro(antebrazo),
      dirBrazo: b.clone().sub(a).normalize(), dirAntebrazo: c.clone().sub(b).normalize(),
    });
  }
  // Giros en el espacio del padre de cada hueso: G → P⁻¹ · G · P
  datos.padre = (nombre) => { const h = escena.getObjectByName(nombre); return h ? giro(h.parent) : null; };
  datos.padres = Object.fromEntries(['spine_01', 'spine_03', 'neck_01', 'head'].map((n) => [n, datos.padre(n)]));
  // Piernas rectas, las de «quieto»: la zancada se mide desde ahí
  datos.piernas = {};
  for (const n of ['thigh_l', 'thigh_r', 'calf_l', 'calf_r']) {
    const pista = variante.quieto.tracks.find((t) => t.name === `${n}.quaternion`);
    if (pista) datos.piernas[n] = new THREE.Quaternion().fromArray(pista.values);
  }
  preparados.set(variante, datos);
  return datos;
}

// Manera de andar de una persona, al azar
export function sorteaAndar(variante, azar) {
  const A = PEATONES.andares;
  const mayor = /mayor/.test(variante.id);
  const suerte = azar();
  let manos = 'sueltas';
  if (mayor) manos = suerte < A.mayores.espalda ? 'espalda' : 'sueltas';
  else if (suerte < A.dosBolsillos) manos = 'bolsillos';
  else if (suerte < A.dosBolsillos + A.unBolsillo) manos = azar() < 0.5 ? 'bolsillo_l' : 'bolsillo_r';
  return {
    manos,
    velocidad: entre(mayor ? A.mayores.velocidadMs : PEATONES.velocidadMs, azar),
    zancada: entre(mayor ? A.mayores.zancada : A.zancada, azar),
    braceo: entre(A.braceoGrados, azar) * (mayor ? 0.6 : 1) * RAD,
    desigual: (azar() - 0.5) * 0.5,            // un brazo se mueve más que el otro
    codo: entre(A.codoGrados, azar) * RAD,
    separa: entre(A.separaGrados, azar) * RAD,
    palma: entre(A.palmaGrados, azar) * RAD,
    inclina: entre(mayor ? A.mayores.inclinaGrados : A.inclinaGrados, azar) * RAD,
    mira: azar() * 100,                        // para que no miren todos a la vez
  };
}

const qa = new THREE.Quaternion();
const qb = new THREE.Quaternion();
const qc = new THREE.Quaternion();
const dirA = new THREE.Vector3();
const dirB = new THREE.Vector3();
const v = new THREE.Vector3();

// Dirección de algo que cuelga: hacia delante «adelante» y hacia fuera «fuera» (rad)
const cuelga = (destino, signo, adelante, fuera) => destino.set(signo * Math.sin(fuera),
  -Math.cos(fuera) * Math.cos(adelante), Math.cos(fuera) * Math.sin(adelante));

export function creaAndar(objeto, variante, estilo) {
  const datos = prepara(variante);
  const hueso = (n) => objeto.getObjectByName(n);
  const brazos = datos.brazos.map((b) => ({ ...b, h1: hueso(`upperarm_${b.lado}`), h2: hueso(`lowerarm_${b.lado}`) }));
  // Huesos que se corrigen sobre la animación: se guarda lo que ella les puso, porque el mezclador no
  // vuelve a escribir lo que no cambia
  const suyos = [];
  const anota = (nombre) => { const h = hueso(nombre); if (h) suyos.push({ nombre, h, base: h.quaternion.clone() }); };
  ['spine_01', 'spine_03', 'neck_01', 'head', ...Object.keys(datos.piernas)].forEach(anota);
  let tiempo = estilo.mira;

  const giraEn = (h, padre, eje, angulo) => {
    // q' = P⁻¹ · G · P · q
    qa.setFromAxisAngle(eje, angulo);
    h.quaternion.premultiply(qb.copy(padre).invert().multiply(qa).multiply(padre));
  };

  return {
    estilo,
    antes() { for (const s of suyos) s.h.quaternion.copy(s.base); },
    // fase: 0–1 del ciclo de andar; marcha: 0 parado, 1 andando
    despues(dt, fase, marcha) {
      tiempo += dt;
      const pierna = Math.sin(fase * Math.PI * 2);
      for (const { nombre, h, base } of suyos) {
        base.copy(h.quaternion);
        const recta = datos.piernas[nombre];
        if (recta) { h.quaternion.copy(recta).slerp(base, estilo.zancada); continue; }
        const padre = datos.padres[nombre];
        if (nombre === 'spine_01') giraEn(h, padre, X, estilo.inclina);
        else if (nombre === 'spine_03') giraEn(h, padre, Y, -pierna * marcha * 0.05);
        else if (nombre === 'neck_01') giraEn(h, padre, X, -estilo.inclina * 0.6);
        else {
          // Mira a los lados de vez en cuando; parado, más
          const lado = Math.sin(tiempo * 0.37) * Math.sin(tiempo * 0.23 + 1.3);
          giraEn(h, padre, Y, lado * (0.25 + 0.35 * (1 - marcha)));
        }
      }
      for (const b of brazos) {
        if (!b.h1 || !b.h2) continue;
        const s = b.lado === 'l' ? -pierna : pierna;                     // al revés que su pierna
        const { signo } = b;
        const enBolsillo = estilo.manos === 'bolsillos' || estilo.manos === `bolsillo_${b.lado}`;
        let palma = estilo.palma;
        if (estilo.manos === 'espalda') {
          cuelga(dirA, signo, -0.42 + s * 0.02 * marcha, 0.2);
          dirB.set(-signo * 0.8, -0.55, -0.12).normalize();
          palma = 0;
        } else if (enBolsillo) {
          cuelga(dirA, signo, -0.3 + s * 0.04 * marcha, 0.25);
          dirB.set(-signo * 0.22, -0.86, 0.46).normalize();
          palma = 0.2;
        } else {
          const amplitud = estilo.braceo * (1 + estilo.desigual * signo) * marcha;
          const adelante = 0.03 + s * amplitud;
          const codo = estilo.codo * (0.7 + 0.3 * marcha) + Math.max(0, s) * amplitud * 0.8;
          cuelga(dirA, signo, adelante, estilo.separa);
          cuelga(dirB, signo, adelante + codo, estilo.separa * 0.3 - 0.05);
        }
        qa.setFromUnitVectors(b.dirBrazo, dirA);                         // giro del brazo desde el reposo
        qb.copy(qa).multiply(b.brazo);                                   // el brazo, respecto a la persona
        b.h1.quaternion.copy(b.padreInverso).multiply(qb);
        v.copy(b.dirAntebrazo).applyQuaternion(qa);
        qc.setFromUnitVectors(v, dirB).multiply(qa).multiply(b.antebrazo);
        qc.premultiply(qa.setFromAxisAngle(dirB, signo * palma));
        b.h2.quaternion.copy(qb).invert().multiply(qc);
      }
    },
  };
}
