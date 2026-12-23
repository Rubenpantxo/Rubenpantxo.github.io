// Objetos que se mueven por piezas (el coche del jugador, tractores, cosechadoras, aperos): sus mallas
// siguen en su sitio, con su jerarquía y sus animaciones, pero quien las dibuja es un lote (lotes.js):
// una llamada para todas las piezas, otra para los cristales y otra para la sombra.
import * as THREE from 'three';
import { geometriaFlotante } from './geometria.js';
import { ligera, triangulosDe } from './ligero.js';
import { creaLote, parteSombra, parteVista as parteEntera } from './lotes.js';
import { conMaterial, materialUnido, seUne } from './piezasUnidas.js';

const ATRIBUTOS = ['position', 'normal', 'aColor', 'aMaterial', 'aEspecular', 'aEmision'];
const conjuntos = new Set();
const UNIDAD = new THREE.Matrix4();
const enFlotante = (g, atributos) => geometriaFlotante(g, UNIDAD, atributos);

// Justo antes de dibujar, con las matrices del fotograma ya calculadas
export function atiendeMoviles(escena) {
  escena.onBeforeRender = () => { for (const c of conjuntos) c(escena); };
}

const huella = (m) => [m.type, m.color.getHex(), m.opacity, m.roughness, m.metalness, m.side].join('|');

// raices: objetos (se pueden colgar y descolgar de la escena después). Devuelve { quita }
export function dibujaJuntos(escena, nombre, raices) {
  const pasos = preparaJuntos(escena, nombre, raices);
  for (;;) { const { done, value } = pasos.next(); if (done) return value; }
}
// Lo mismo sin parar el juego: «espera» (una función que devuelve una promesa) entre objeto y objeto
// aligera: { parte, error } de los triángulos que se quedan (CALIDAD.ligero)
export async function dibujaJuntosSinPrisa(escena, nombre, raices, espera, aligera = null) {
  const pasos = preparaJuntos(escena, nombre, raices, aligera);
  for (;;) { const { done, value } = pasos.next(); if (done) return value; await espera(); }
}

function* preparaJuntos(escena, nombre, raices, aligera = null) {
  const parteVista = (g, atributos) => {
    const entera = parteEntera(g, atributos);
    if (!aligera || triangulosDe(entera) < 60) return entera;
    return parteEntera(ligera(entera, { triangulos: triangulosDe(entera) * aligera.parte, error: aligera.error, atributos: ['normal', 'aColor'], sombra: 1 }), atributos);
  };
  const vista = new Map();
  const sombra = new Map();
  const cristales = new Map();            // huella del material → { material, vista, sombra }
  const piezas = [];
  const vistas = new Set();
  for (const raiz of raices) {
    raiz.traverse((malla) => {
      if (!malla.isMesh || malla.isInstancedMesh || malla.isSkinnedMesh || vistas.has(malla)) return;
      const { geometry: g, material: m } = malla;
      if (Array.isArray(m) || !g.index || !g.attributes.normal) return;
      vistas.add(malla);
      const clave = `${g.uuid}|${m.uuid}`;
      if (g.attributes.aColor) {
        if (!vista.has(clave)) {
          vista.set(clave, parteVista(g, ATRIBUTOS));
          sombra.set(clave, parteSombra(g, ['position']));
        }
        piezas.push({ malla, clave, tinte: null, lote: 0 });
      } else if (seUne(m)) {
        // Un solo material: su color va en la instancia, porque puede cambiar (la pintura)
        if (!vista.has(clave)) {
          vista.set(clave, conMaterial(enFlotante(parteVista(g, ['position', 'normal']), ['position', 'normal']), { ...m, name: 'pintura' }, true));
          sombra.set(clave, enFlotante(parteSombra(g, ['position']), ['position']));
        }
        piezas.push({ malla, clave, tinte: m.color, lote: 0 });
      } else if (m.isMeshStandardMaterial && m.transparent && !m.map && !m.normalMap && !(m.transmission > 0)) {
        const h = huella(m);
        if (!cristales.has(h)) cristales.set(h, { material: m, vista: new Map(), sombra: new Map() });
        const c = cristales.get(h);
        if (!c.vista.has(clave)) {
          c.vista.set(clave, enFlotante(parteVista(g, ['position', 'normal']), ['position', 'normal']));
          c.sombra.set(clave, enFlotante(parteSombra(g, ['position']), ['position']));
        }
        piezas.push({ malla, clave, tinte: null, lote: 1 + [...cristales.keys()].indexOf(h) });
      }
    });
    yield;
  }
  if (!vista.size) return { quita() {} };
  const material = materialUnido();
  const lotes = [creaLote(nombre, { vista, sombra, material, maximo: piezas.length })];
  for (const c of cristales.values()) {
    lotes.push(creaLote(`${nombre}_cristales`, { vista: c.vista, sombra: c.sombra, material: c.material, maximo: piezas.length }));
  }
  for (const l of lotes) escena.add(l.raiz);
  for (const p of piezas) {
    p.indice = lotes[p.lote].nuevo();
    p.matriz = new THREE.Matrix4();
    p.color = p.tinte ? new THREE.Color(-1, 0, 0) : null;
    p.visible = false;
    p.malla.layers.mask = 0;               // no se dibuja por su cuenta
  }

  const seVe = (o, hasta) => {
    for (; o; o = o.parent) {
      if (o === hasta) return true;
      if (!o.visible) return false;
    }
    return false;                          // descolgado
  };
  const alDia = (raizEscena) => {
    for (const p of piezas) {
      const visible = seVe(p.malla, raizEscena);
      if (!visible && !p.visible) continue;
      const lote = lotes[p.lote];
      if (!visible) lote.pon(p.indice, null);
      else if (!p.visible || !p.matriz.equals(p.malla.matrixWorld) || (p.tinte && !p.color.equals(p.tinte))) {
        p.matriz.copy(p.malla.matrixWorld);
        if (p.tinte) p.color.copy(p.tinte);
        lote.pon(p.indice, p.clave, p.matriz, p.color);
      }
      p.visible = visible;
    }
  };
  conjuntos.add(alDia);
  return {
    quita() {
      conjuntos.delete(alDia);
      for (const p of piezas) p.malla.layers.mask = 1;
      for (const l of lotes) l.libera();
      material.dispose();
    },
  };
}
