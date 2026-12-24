// Lote: muchos objetos de formas distintas y el mismo material en una llamada de dibujo (BatchedMesh)
// y otra para sus sombras, con su versión simplificada si la tienen (ligero.js). Cada pasada descarta
// por su cuenta los que no entran en la vista o en la caja de sombra.
import * as THREE from 'three';

// Copia de los triángulos [inicio, inicio + cuenta) solo con los vértices que usan
export function recorta(geometria, { inicio = 0, cuenta = Infinity, atributos = null } = {}) {
  const total = (geometria.index ?? geometria.attributes.position).count;
  const n = Math.min(cuenta, total - inicio);
  const sitio = new Int32Array(geometria.attributes.position.count).fill(-1);
  const usados = [];                       // vértice nuevo → el de antes
  const indice = new Uint32Array(n);
  const original = geometria.index?.array;
  for (let k = 0; k < n; k++) {
    const i = original ? original[inicio + k] : inicio + k;
    if (sitio[i] < 0) sitio[i] = usados.push(i) - 1;
    indice[k] = sitio[i];
  }
  const g = new THREE.BufferGeometry();
  for (const [nombre, a] of Object.entries(geometria.attributes)) {
    if (atributos && !atributos.includes(nombre)) continue;
    const { array, itemSize } = a;
    // Los modelos comprimidos traen los datos con relleno: cada vértice, cada «salto» números
    const salto = a.isInterleavedBufferAttribute ? a.data.stride : itemSize;
    const desde = a.isInterleavedBufferAttribute ? a.offset : 0;
    const datos = new array.constructor(usados.length * itemSize);
    for (let i = 0, o = 0; i < usados.length; i++) {
      for (let k = 0, de = desde + usados[i] * salto; k < itemSize; k++) datos[o++] = array[de + k];
    }
    g.setAttribute(nombre, new THREE.BufferAttribute(datos, a.itemSize, a.normalized));
  }
  g.setIndex(new THREE.BufferAttribute(indice, 1));
  return g;
}
// La parte que se ve de una geometría de ligero.js, y la de su sombra
export const parteVista = (g, atributos) => recorta(g, { cuenta: g.userData.sombraLigera?.inicio, atributos });
export const parteSombra = (g, atributos) => recorta(g, { ...(g.userData.sombraLigera ?? {}), atributos });

// Normales en enteros de 16 bits: la tercera parte menos de memoria, sin que se note
export function normalesCortas(g) {
  const { normal } = g.attributes;
  const datos = new Int16Array(normal.count * 4);
  for (let i = 0; i < normal.count; i++) for (let k = 0; k < 3; k++) datos[i * 4 + k] = Math.round(normal.getComponent(i, k) * 32767);
  return g.setAttribute('normal', new THREE.BufferAttribute(datos, 4, true));
}

// Para las sombras, solo con posiciones: junta los vértices que están en el mismo punto (los modelos los
// repiten donde cambia la normal, el color o el material)
export function sueldaPosiciones(g) {
  const p = g.attributes.position.array;
  const bits = new Int32Array(p.buffer, p.byteOffset, p.length);
  const n = p.length / 3;
  let hueco = 1;
  while (hueco < n * 2) hueco *= 2;
  const tabla = new Int32Array(hueco).fill(-1);
  const nuevo = new Uint32Array(n);
  const datos = new Float32Array(p.length);
  let hechos = 0;
  for (let i = 0; i < n; i++) {
    const [a, b, c] = [bits[i * 3], bits[i * 3 + 1], bits[i * 3 + 2]];
    let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791);
    h = (h ^ (h >>> 15)) & (hueco - 1);
    while (tabla[h] >= 0 && (p[tabla[h] * 3] !== p[i * 3] || p[tabla[h] * 3 + 1] !== p[i * 3 + 1] || p[tabla[h] * 3 + 2] !== p[i * 3 + 2])) h = (h + 1) & (hueco - 1);
    if (tabla[h] < 0) {
      tabla[h] = i;
      datos.set([p[i * 3], p[i * 3 + 1], p[i * 3 + 2]], hechos * 3);
      nuevo[i] = hechos++;
    } else nuevo[i] = nuevo[tabla[h]];
  }
  const s = new THREE.BufferGeometry();
  s.setAttribute('position', new THREE.BufferAttribute(datos.slice(0, hechos * 3), 3));
  s.setIndex(new THREE.BufferAttribute(Uint32Array.from(g.index.array, (i) => nuevo[i]), 1));
  return s;
}

function creaMalla(geometrias, material, maximo) {
  const lista = [...geometrias.values()];
  const suma = (de) => lista.reduce((s, g) => s + de(g), 0);
  const malla = new THREE.BatchedMesh(maximo, suma((g) => g.attributes.position.count), suma((g) => g.index.count), material);
  malla.frustumCulled = false;             // se descarta objeto a objeto
  malla.sortObjects = Boolean(material.transparent);
  const ids = new Map([...geometrias].map(([clave, g]) => [clave, malla.addGeometry(g)]));
  for (const g of lista) g.dispose();
  return { malla, ids };
}

// vista y sombra: Map clave → geometría (la sombra puede no tener todas las claves). Las dos, con los
// mismos atributos en todas sus geometrías
export function creaLote(nombre, { vista, sombra = null, material, materialSombra = null, maximo = 64 }) {
  maximo += 1;
  const raiz = new THREE.Group();
  raiz.name = nombre;
  const ver = creaMalla(vista, material, maximo);
  ver.malla.name = nombre;
  ver.malla.receiveShadow = true;
  ver.malla.userData.sombrasPropias = true;          // configuraSombras no la toca
  raiz.add(ver.malla);
  let dar = null;
  if (sombra?.size) {
    dar = creaMalla(sombra, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, name: `${nombre}_sombra` }), maximo);
    dar.malla.material.userData.luzPropia = true;                      // el ciclo de día no la toca
    dar.malla.name = `${nombre}_sombra`;
    dar.malla.castShadow = true;
    dar.malla.userData.sombrasPropias = true;
    if (materialSombra) dar.malla.customDepthMaterial = materialSombra;
    dar.malla.onBeforeRender = () => { dar.malla._multiDrawCount = 0; };   // solo en la pasada de sombra
    raiz.add(dar.malla);
  }
  const blanco = new THREE.Color(1, 1, 1);
  const primera = vista.keys().next().value;
  const primeraSombra = sombra?.keys().next().value;
  let hechos = 0;
  let capacidad = maximo;

  function nuevo() {
    if (hechos === capacidad) {
      capacidad *= 2;
      ver.malla.setInstanceCount(capacidad);
      dar?.malla.setInstanceCount(capacidad);
    }
    const i = ver.malla.addInstance(ver.ids.get(primera));
    ver.malla.setColorAt(i, blanco);
    ver.malla.setVisibleAt(i, false);
    if (dar) dar.malla.setVisibleAt(dar.malla.addInstance(dar.ids.get(primeraSombra)), false);
    hechos++;
    return i;
  }
  // clave null: no se dibuja
  function pon(i, clave, matriz, color = null) {
    const conVista = clave !== null && ver.ids.has(clave);
    ver.malla.setVisibleAt(i, conVista);
    if (conVista) {
      ver.malla.setGeometryIdAt(i, ver.ids.get(clave));
      ver.malla.setMatrixAt(i, matriz);
      if (color) ver.malla.setColorAt(i, color);
    }
    if (!dar) return;
    const conSombra = clave !== null && dar.ids.has(clave);
    dar.malla.setVisibleAt(i, conSombra);
    if (conSombra) {
      dar.malla.setGeometryIdAt(i, dar.ids.get(clave));
      dar.malla.setMatrixAt(i, matriz);
    }
  }
  // Uno desde el principio: con el color de los objetos ya creado, el sombreador no cambia después
  const reserva = [nuevo()];
  return {
    // Quita el lote de la escena y suelta su memoria (el material, si es de otro, no se toca)
    libera() {
      raiz.removeFromParent();
      ver.malla.dispose();
      dar?.malla.dispose();
      dar?.malla.material.dispose();
    },
    raiz,
    nuevo,
    pon,
    tiene: (clave) => ver.ids.has(clave),
    // Reparte de una vez una lista de { clave, matriz, color } entre unidades que se reutilizan
    reparte(lista) {
      while (reserva.length < lista.length) reserva.push(nuevo());
      reserva.forEach((i, k) => {
        const o = lista[k];
        if (o) pon(i, o.clave, o.matriz, o.color); else pon(i, null);
      });
    },
  };
}
