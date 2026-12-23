// Dibujar solo lo que hace falta (calidad «bajo»). Las mallas que abarcan el pueblo entero (bordillos,
// muros, farolas, terreno…) se dibujaban completas aunque solo se viera una calle. Aquí cada una se
// parte en celdas SIN dejar de ser una sola malla: su índice se rellena con las celdas que hacen
// falta en este orden: las que solo dan sombra, las que dan sombra y se ven, y las que solo se ven.
// Así cada pasada dibuja un trozo seguido: la de sombra, el principio; la de la vista, el final.
//
// Se rehace al moverse o girar la cámara, con margen (CALIDAD.celdas) para no hacerlo en cada
// fotograma, y repartido: unas mallas cada vez. Sin CALIDAD.celdas nada de esto actúa.
import * as THREE from 'three';
import { CALIDAD } from '../config/calidad.js';

const AJUSTES = CALIDAD.celdas ?? null;
const MOVIMIENTO = AJUSTES?.movimientoM ?? 0;
const GIRO = THREE.MathUtils.degToRad(AJUSTES?.giroGrados ?? 0);
const COS_GIRO = Math.cos(GIRO);
const COS_MEDIO_GIRO = Math.cos(GIRO / 2);
const CUERDA_GIRO = 2 * Math.sin(GIRO / 2);          // lo que se desplaza un punto a 1 m al girar
// La caja de sombra va por delante de la cámara (render.js): al girar también se desplaza
const MARGEN_SOMBRA = MOVIMIENTO + CALIDAD.radioSombras * 0.45 * CUERDA_GIRO;

const vigilados = [];
let turno = 0;
const vista = {
  lista: false, posicion: new THREE.Vector3(), direccion: new THREE.Vector3(), camara: new THREE.Frustum(),
  sombra: null, sinLimite: false, sol: new THREE.Vector3(), proyeccion: [0, 0],
};
const m4 = new THREE.Matrix4();
const v3 = new THREE.Vector3();
const color = new THREE.Color();
const esfera = new THREE.Sphere();

// ¿Entra en la caja de sombra / se ve la esfera (centro, radio)?, contando con el margen
function enSombra(centro, radio) {
  if (!vista.sombra) return false;
  esfera.center.copy(centro);
  esfera.radius = radio + MARGEN_SOMBRA;
  return vista.sombra.intersectsSphere(esfera);
}
export function enVista(centro, radio, maximo = Infinity) {
  if (!vista.lista) return true;
  const d = centro.distanceTo(vista.posicion);
  if (!vista.sinLimite && d - radio > maximo) return false;
  esfera.center.copy(centro);
  esfera.radius = radio + MOVIMIENTO + d * CUERDA_GIRO;
  return vista.camara.intersectsSphere(esfera);
}

// Llama a «hacer» cada vez que la cámara se mueve o gira lo bastante. Devuelve el registro
export function vigila(hacer) {
  const registro = { hacer, posicion: new THREE.Vector3(), direccion: new THREE.Vector3(), hecho: false };
  if (AJUSTES) vigilados.push(registro);
  return registro;
}
export function dejaDeVigilar(registro) {
  const i = vigilados.indexOf(registro);
  if (i >= 0) vigilados.splice(i, 1);
}

function rehace(r) {
  r.posicion.copy(vista.posicion);
  r.direccion.copy(vista.direccion);
  r.hecho = true;
  r.hacer();
}

// En cada fotograma, con la cámara y la luz ya colocadas (render.js). sinLimite: desde el aire no
// se aplican las distancias máximas
export function actualizaCeldas(camara, luzSol, { sinLimite = false } = {}) {
  if (!AJUSTES || !vigilados.length) return;
  camara.updateMatrixWorld();
  vista.posicion.setFromMatrixPosition(camara.matrixWorld);
  camara.getWorldDirection(vista.direccion);
  vista.camara.setFromProjectionMatrix(m4.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse));
  vista.sombra = null;
  v3.set(0, 0, 0);
  if (luzSol.castShadow) {
    luzSol.shadow.updateMatrices(luzSol);
    vista.sombra = luzSol.shadow.getFrustum();
    v3.subVectors(luzSol.position, luzSol.target.position).normalize();
  }
  const { elements: p } = camara.projectionMatrix;
  const todo = !vista.lista || sinLimite !== vista.sinLimite || v3.distanceToSquared(vista.sol) > 1e-6
    || Math.abs(p[0] - vista.proyeccion[0]) > 1e-4 || Math.abs(p[5] - vista.proyeccion[1]) > 1e-4;
  vista.sol.copy(v3);
  vista.proyeccion = [p[0], p[5]];
  vista.sinLimite = sinLimite;
  vista.lista = true;
  // Agotado el margen, se rehace ya; pasada la mitad, por turnos hasta gastar el tiempo del fotograma
  const t0 = performance.now();
  const n = vigilados.length;
  const primero = turno;
  let hayTiempo = true;
  for (let k = 0; k < n; k++) {
    const i = (primero + k) % n;
    const r = vigilados[i];
    const d2 = r.posicion.distanceToSquared(vista.posicion);
    const giro = r.direccion.dot(vista.direccion);
    if (todo || !r.hecho || d2 > MOVIMIENTO * MOVIMIENTO || giro < COS_GIRO) {
      rehace(r);
    } else if (hayTiempo && (d2 > MOVIMIENTO * MOVIMIENTO / 4 || giro < COS_MEDIO_GIRO)) {
      rehace(r);
      turno = (i + 1) % n;
      hayTiempo = performance.now() - t0 < AJUSTES.msPorFotograma;
    }
  }
}

// Uso de cada celda (se suman)
const SE_VE = 1;
const DA_SOMBRA = 2;

// Sin nada que dibujar la malla se aparta con las capas: «visible» es de quien la creó
const muestra = (malla, si) => { malla.layers.mask = si ? 1 : 0; };

// Suelta la copia en memoria de los vértices en cuanto están en la gráfica (el índice se queda: cambia
// con las celdas). Solo para mallas que nadie vuelve a leer
export function sueltaVertices(geometria) {
  for (const a of Object.values(geometria.attributes)) a.onUpload(function suelta() { this.array = null; });
}

// Triángulos de «indice» [desde, hasta) ordenados por celdas de «lado» metros: las celdas (con su
// esfera en el mundo) y su trozo del índice
export function parteEnCeldas(posiciones, indice, desde, hasta, lado, Tipo) {
  const n = Math.floor((hasta - desde) / 3);
  const claves = new Map();
  const celdaDe = new Uint32Array(n);
  const cuenta = [];
  for (let t = 0; t < n; t++) {
    let x = 0; let z = 0;
    for (let k = 0; k < 3; k++) {
      const i = indice[desde + t * 3 + k] * 3;
      x += posiciones[i]; z += posiciones[i + 2];
    }
    const clave = (Math.floor(x / 3 / lado) + 32768) * 65536 + Math.floor(z / 3 / lado) + 32768;
    let c = claves.get(clave);
    if (c === undefined) { c = cuenta.length; claves.set(clave, c); cuenta.push(0); }
    celdaDe[t] = c;
    cuenta[c]++;
  }
  const orden = new Tipo(n * 3);
  const celdas = [];
  let o = 0;
  for (const c of cuenta) {
    celdas.push({ indices: orden.subarray(o, o + c * 3), escritos: 0, caja: new THREE.Box3() });
    o += c * 3;
  }
  for (let t = 0; t < n; t++) {
    const c = celdas[celdaDe[t]];
    for (let k = 0; k < 3; k++) {
      const i = indice[desde + t * 3 + k];
      c.indices[c.escritos++] = i;
      c.caja.expandByPoint(v3.fromArray(posiciones, i * 3));
    }
  }
  return celdas.map(({ indices, caja }) => {
    const e = caja.getBoundingSphere(new THREE.Sphere());
    return { indices, centro: e.center, radio: e.radius, uso: -1 };
  });
}

// Posiciones de los vértices en el mundo (valen también las cuantizadas de meshopt)
function posicionesMundo(malla) {
  const { position } = malla.geometry.attributes;
  const salida = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) v3.fromBufferAttribute(position, i).applyMatrix4(malla.matrixWorld).toArray(salida, i * 3);
  return salida;
}

// Una malla fija del mundo pasa a dibujar solo sus celdas útiles. tipo: su entrada en
// CALIDAD.celdas.tipos → { lado, max, sombraMax } (m). indiceLejos: índice simplificado de los mismos
// vértices, para cuando la malla entera queda a más de «lejos» metros. porciones: por grupo de la
// geometría, [{ desde, hasta, de }] (índices) que no se mezclan en una celda; «de» queda en celda.de
export function trocea(malla, tipo, { indiceLejos = null, porciones = null } = {}) {
  const ajuste = AJUSTES?.tipos[tipo];
  if (!ajuste || malla.userData.celdas) return null;
  const { lado, lejos = Infinity } = ajuste;
  const g = malla.geometry;
  malla.updateWorldMatrix(true, false);
  if (!g.boundingSphere) g.computeBoundingSphere();
  const vertices = g.attributes.position.count;
  const Tipo = vertices > 65535 ? Uint32Array : Uint16Array;
  const indice = g.index?.array ?? Uint32Array.from({ length: vertices }, (_, i) => i);
  const posiciones = posicionesMundo(malla);
  const partes = g.groups.length ? g.groups : [{ start: 0, count: indice.length }];
  const cerca = porciones ? porciones.map((lista) => lista.flatMap(({ desde, hasta, de }) => {
    const suyas = parteEnCeldas(posiciones, indice, desde, hasta, lado, Tipo);
    for (const c of suyas) c.de = de;
    return suyas;
  })) : partes.map((p) => parteEnCeldas(posiciones, indice, p.start, Math.min(p.start + p.count, indice.length), lado, Tipo));
  const deLejos = indiceLejos ? [parteEnCeldas(posiciones, indiceLejos, 0, indiceLejos.length, lado, Tipo)] : null;
  const caja = deLejos ? new THREE.Box3().setFromArray(posiciones) : null;
  for (const c of [...cerca, ...(deLejos ?? [])].flat()) ponLimites(c, ajuste);

  // Índice nuevo, con todo puesto por si se dibuja sin pasar por actualizaCeldas (visores)
  const atributo = new THREE.BufferAttribute(new Tipo(indice.length), 1).setUsage(THREE.DynamicDrawUsage);
  let puestos = 0;
  for (const c of cerca.flat()) { atributo.array.set(c.indices, puestos); puestos += c.indices.length; }
  g.setIndex(atributo);
  malla.userData.lista = cerca.flat();
  return atiendeCeldas(malla, () => (deLejos && !(caja.distanceToPoint(vista.posicion) < lejos) ? deLejos : cerca));
}

// Hasta dónde se dibuja una celda y hasta dónde da sombra (m), según el ajuste de su tipo
export function ponLimites(celda, { max = Infinity, sombraMax = Infinity } = {}) {
  celda.max = max;
  celda.sombraMax = sombraMax;
}

// Mantiene el índice de la malla con las celdas que hacen falta. elige(): las celdas de cada grupo de
// la geometría. Las que lleven «oculta» no se dibujan (al cambiarlo, registro.hecho = false)
export function atiendeCeldas(malla, elige) {
  const g = malla.geometry;
  const atributo = g.index;
  let proyecta = null;           // si da sombra: lo decide configuraSombras, después de crearla
  let soloSombra = 0;            // índices del trozo que solo da sombra
  let nSombra = 0;               // … del que da sombra (con el anterior)
  let nTotal = atributo.count;
  let anterior = null;
  const hacer = () => {
    proyecta ??= malla.castShadow && !g.groups.length;
    const juegos = elige();
    let cambia = juegos !== anterior;
    anterior = juegos;
    for (const celdas of juegos) {
      for (const c of celdas) {
        const uso = c.oculta ? 0 : (enVista(c.centro, c.radio, c.max) ? SE_VE : 0)
          + (proyecta && c.centro.distanceTo(vista.posicion) - c.radio < c.sombraMax && enSombra(c.centro, c.radio) ? DA_SOMBRA : 0);
        if (uso !== c.uso) { c.uso = uso; cambia = true; }
      }
    }
    if (!cambia) return;
    let o = 0;
    const agrega = (celdas, uso) => { for (const c of celdas) if (c.uso === uso) { atributo.array.set(c.indices, o); o += c.indices.length; } };
    nSombra = 0;
    soloSombra = 0;
    juegos.forEach((celdas, k) => {
      const inicio = o;
      if (proyecta) {
        agrega(celdas, DA_SOMBRA);
        soloSombra = o;
        agrega(celdas, DA_SOMBRA + SE_VE);
        nSombra = o;
      }
      agrega(celdas, SE_VE);
      if (g.groups.length) { g.groups[k].start = inicio; g.groups[k].count = o - inicio; }
    });
    nTotal = o;
    if (o) {
      atributo.clearUpdateRanges();
      atributo.addUpdateRange(0, o);
      atributo.needsUpdate = true;
    }
    g.setDrawRange(soloSombra, nTotal - soloSombra);
    muestra(malla, nTotal > 0);
    if (proyecta) malla.castShadow = nSombra > 0;
  };
  malla.onBeforeShadow = () => { g.setDrawRange(0, nSombra); };
  malla.onAfterShadow = () => { g.setDrawRange(soloSombra, nTotal - soloSombra); };
  malla.userData.celdas = vigila(hacer);
  return malla.userData.celdas;
}

// Lo mismo con una InstancedMesh: se copian delante solo las unidades que hacen falta. Las matrices
// de verdad quedan aquí: quien las cambie después, con ponInstancia y leeInstancia
export function sueltas(malla, tipo) {
  const ajuste = AJUSTES?.tipos[tipo];
  if (!ajuste || malla.count < 2 || malla.userData.celdas) return null;
  if (Object.values(malla.geometry.attributes).some((a) => a.isInstancedBufferAttribute)) return null;
  const { max = Infinity } = ajuste;
  malla.updateWorldMatrix(true, false);
  malla.geometry.computeBoundingSphere();
  malla.computeBoundingSphere();                     // la de todas, antes de quitar ninguna
  const n = malla.count;
  const matrices = malla.instanceMatrix.array.slice(0, n * 16);
  const colores = malla.instanceColor?.array.slice(0, n * 3) ?? null;
  const radioPieza = malla.geometry.boundingSphere.radius + malla.geometry.boundingSphere.center.length();
  const unidades = Array.from({ length: n }, () => ({ centro: new THREE.Vector3(), radio: 0, uso: -1 }));
  const mide = (i) => {
    m4.fromArray(matrices, i * 16);
    unidades[i].centro.setFromMatrixPosition(m4).applyMatrix4(malla.matrixWorld);
    unidades[i].radio = radioPieza * m4.getMaxScaleOnAxis();
  };
  for (let i = 0; i < n; i++) mide(i);
  malla.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  let proyecta = null;
  let nSombra = 0;
  let nTotal = n;
  let sucias = true;
  const hacer = () => {
    proyecta ??= malla.castShadow;
    let cambia = sucias;
    sucias = false;
    for (const u of unidades) {
      const uso = !u.radio ? 0 : proyecta && enSombra(u.centro, u.radio) ? DA_SOMBRA : enVista(u.centro, u.radio, max) ? SE_VE : 0;
      if (uso !== u.uso) { u.uso = uso; cambia = true; }
    }
    if (!cambia) return;
    let k = 0;
    for (const uso of [DA_SOMBRA, SE_VE]) {
      for (let i = 0; i < n; i++) {
        if (unidades[i].uso !== uso) continue;
        malla.instanceMatrix.array.set(matrices.subarray(i * 16, i * 16 + 16), k * 16);
        if (colores) malla.instanceColor.array.set(colores.subarray(i * 3, i * 3 + 3), k * 3);
        k++;
      }
      if (uso === DA_SOMBRA) nSombra = k;
    }
    nTotal = k;
    if (k) {
      malla.instanceMatrix.clearUpdateRanges();
      malla.instanceMatrix.addUpdateRange(0, k * 16);
      malla.instanceMatrix.needsUpdate = true;
      if (colores) malla.instanceColor.needsUpdate = true;
    }
    malla.count = nTotal;
    muestra(malla, nTotal > 0);
    if (proyecta) malla.castShadow = nSombra > 0;
  };
  malla.onBeforeShadow = () => { malla.count = nSombra; };
  malla.onAfterShadow = () => { malla.count = nTotal; };
  const registro = vigila(hacer);
  registro.matrices = matrices;
  registro.cambiada = (i) => { mide(i); sucias = true; registro.hecho = false; };
  malla.userData.celdas = registro;
  return registro;
}

// Las que se han juntado con lo demás (fijos.js) solo se pueden quitar (matriz a cero) y volver a poner
export function leeInstancia(malla, i, matriz) {
  const r = malla.userData.celdas;
  if (r) matriz.fromArray(r.matrices, i * 16);
  else malla.getMatrixAt(i, matriz);
  return matriz;
}
export function ponInstancia(malla, i, matriz) {
  if (malla.userData.fija) { malla.userData.fija(i, matriz.getMaxScaleOnAxis() > 0); return; }
  const r = malla.userData.celdas;
  if (r) { matriz.toArray(r.matrices, i * 16); r.cambiada(i); return; }
  malla.setMatrixAt(i, matriz);
  malla.instanceMatrix.needsUpdate = true;
}

// Todas las mallas de un grupo que merecen la pena (las de menos de «minimo» triángulos, no)
export function troceaGrupo(raiz, tipoDe, minimo = 0) {
  if (!AJUSTES) return;
  const mallas = [];
  raiz.updateWorldMatrix(true, true);
  raiz.traverse((o) => { if (o.isMesh) mallas.push(o); });
  for (const m of mallas) {
    const g = m.geometry;
    const triangulos = ((g.index?.count ?? g.attributes.position.count) / 3) * (m.isInstancedMesh ? m.count : 1);
    if (triangulos < minimo || Array.isArray(m.material)) continue;
    const tipo = typeof tipoDe === 'string' ? tipoDe : tipoDe(m);
    if (!tipo) continue;
    if (m.isInstancedMesh) sueltas(m, tipo); else trocea(m, tipo);
  }
}
