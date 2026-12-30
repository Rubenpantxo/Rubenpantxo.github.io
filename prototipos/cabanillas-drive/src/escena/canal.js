// Canal de Tauste: el hueco del cauce en la malla del terreno, sus paredes, el agua y los puentes.
// La malla se corta justo por la orilla (src/datos/cauce.js), así que el agua no depende de que el relieve la
// tape: solo se ve dentro de su cauce. El tablero de los puentes es el propio terreno, con su asfalto, puesto a
// la altura de las orillas; aquí se le añaden el canto, los estribos, los pretiles y las barandillas.
import * as THREE from 'three';
import { CANAL_TAUSTE } from '../datos/canalTauste.js';
import { PUENTE } from '../datos/puentesCanal.js';
import {
  alturaCorregida, alturaTablero, bajoTablero, bordeDelHueco, cercaDelCauce, hayAgua, puentesDelCanal, puntoDelPuente, situaEnCanal,
} from '../datos/cauce.js';
import { registraEstatico } from '../fisica/fisica.js';
import { materialAgua } from './agua.js';

const HORMIGON = 0xa9a498;
const ACERO = 0x7d8488;
const BAJO_AGUA_M = 0.25;     // las paredes siguen por debajo de la lámina
const LARGO_M = 6;            // arista más larga que cruza la orilla, para que el corte la siga en las curvas
const MUESTRAS = 8;           // puntos en los que se mira si una arista cruza el agua
const LARGO_PUENTE_M = 1.2;
const VUELTAS = 6;

// ---------- Corte de la malla del terreno
// Parte las aristas largas junto al cauce y las que cruzan la orilla, y quita lo que queda dentro. Cada arista
// se parte mirando solo sus dos extremos: los triángulos vecinos la parten igual y no se abren grietas.
// indices: listas de índices de los mismos vértices (cerca y lejos). Devuelve las aristas del corte de la primera
function recortaMalla(malla, indices) {
  const g = malla.geometry;
  const { matrixWorld } = malla;
  const inversa = matrixWorld.clone().invert();
  const nombres = Object.keys(g.attributes);
  const cuenta = g.attributes.position.count;
  const v = new THREE.Vector3();
  const mundo = [];             // [x, y, z] de cada vértice, solo de los que se miran
  const nuevos = [];            // { a, b, t }
  const en = (i) => {
    if (!mundo[i]) { v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(matrixWorld); mundo[i] = [v.x, v.y, v.z]; }
    return mundo[i];
  };
  const bordes = new Map();
  const borde = (i) => { if (!bordes.has(i)) { const p = en(i); bordes.set(i, bordeDelHueco(p[0], p[2])); } return bordes.get(i); };
  const partidas = new Map();
  const parte = (a, b, t) => {
    const k = a < b ? a * 16777216 + b : b * 16777216 + a;
    if (partidas.has(k)) return partidas.get(k);
    const i = cuenta + nuevos.length;
    const p = en(a); const q = en(b);
    nuevos.push({ a, b, t });
    mundo[i] = p.map((n, e) => n + (q[e] - n) * t);
    partidas.set(k, i);
    return i;
  };
  // Triángulos nuevos al partir las aristas ab, bc y ca (−1: entera)
  const reparte = (salida, [a, b, c], [ab, bc, ca]) => {
    const n = (ab >= 0) + (bc >= 0) + (ca >= 0);
    if (n === 3) { salida.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]); return; }
    if (n === 0) { salida.push([a, b, c]); return; }
    if (n === 1) {
      if (ab >= 0) salida.push([a, ab, c], [ab, b, c]);
      else if (bc >= 0) salida.push([b, bc, a], [bc, c, a]);
      else salida.push([c, ca, b], [ca, a, b]);
      return;
    }
    if (ab < 0) salida.push([c, ca, bc], [ca, a, b], [ca, b, bc]);
    else if (bc < 0) salida.push([a, ab, ca], [ab, b, c], [ab, c, ca]);
    else salida.push([b, bc, ab], [bc, c, a], [bc, a, ab]);
  };
  // Veces que la arista pasa de tierra a agua o al revés
  const cruces = (p, q) => {
    let n = 0; let antes = bordeDelHueco(p[0], p[2]) < 0;
    for (let k = 1; k <= MUESTRAS; k++) {
      const t = k / MUESTRAS;
      const ahora = bordeDelHueco(p[0] + (q[0] - p[0]) * t, p[2] + (q[2] - p[2]) * t) < 0;
      if (ahora !== antes) n++;
      antes = ahora;
    }
    return n;
  };
  const largas = (a, b) => {
    const p = en(a); const q = en(b);
    const l = Math.hypot(p[0] - q[0], p[2] - q[2]);
    if (l <= LARGO_PUENTE_M) return -1;
    const mx = (p[0] + q[0]) / 2; const mz = (p[2] + q[2]) / 2;
    if ([[p[0], p[2]], [mx, mz], [q[0], q[2]]].some(([x, z]) => bajoTablero(x, z, 1))) return parte(a, b, 0.5);
    // Lejos de los puentes solo se parte la que cruza la orilla: si es larga, o si la cruza más de una vez
    const n = cruces(p, q);
    if (n < 2 && !(n && l > LARGO_M)) return -1;
    return parte(a, b, 0.5);
  };
  const enElBorde = new Set();
  const cruza = (a, b) => {
    const fa = borde(a); const fb = borde(b);
    if (enElBorde.has(a) || enElBorde.has(b) || fa === 0 || fb === 0 || (fa < 0) === (fb < 0)) return -1;
    const [m, n] = a < b ? [a, b] : [b, a];
    const p = en(m); const q = en(n);
    let t0 = 0; let t1 = 1;
    const dentro = borde(m) < 0;
    for (let k = 0; k < 14; k++) {
      const t = (t0 + t1) / 2;
      if ((bordeDelHueco(p[0] + (q[0] - p[0]) * t, p[2] + (q[2] - p[2]) * t) < 0) === dentro) t0 = t; else t1 = t;
    }
    return parte(m, n, (t0 + t1) / 2);
  };

  const cortes = [];
  const listas = indices.map((indice, cual) => {
    let dudosos = [];
    const quedan = [];
    for (let i = 0; i < indice.length; i += 3) {
      const t = [indice[i], indice[i + 1], indice[i + 2]];
      if (t.some((k) => { const p = en(k); return cercaDelCauce(p[0], p[2]); })) dudosos.push(t);
      else quedan.push(t);
    }
    if (!dudosos.length) return null;
    for (let vuelta = 0; vuelta < VUELTAS; vuelta++) {
      const salida = [];
      for (const [a, b, c] of dudosos) reparte(salida, [a, b, c], [largas(a, b), largas(b, c), largas(c, a)]);
      const igual = salida.length === dudosos.length;
      dudosos = salida;
      if (igual) break;
    }
    const cortados = [];
    for (const [a, b, c] of dudosos) {
      const partes = [cruza(a, b), cruza(b, c), cruza(c, a)];
      reparte(cortados, [a, b, c], partes);
      dudosos.nuevos = dudosos.nuevos ?? [];
      dudosos.nuevos.push(...partes.filter((i) => i >= 0));
    }
    for (const i of dudosos.nuevos ?? []) enElBorde.add(i);
    const dentro = (t) => {
      const suelto = t.find((i) => !enElBorde.has(i));
      if (suelto !== undefined) return borde(suelto) < 0;
      const [p, q, r] = t.map(en);
      return bordeDelHueco((p[0] + q[0] + r[0]) / 3, (p[2] + q[2] + r[2]) / 3) < 0;
    };
    const tierra = cortados.filter((t) => !dentro(t));
    if (cual === 0) {
      const aristas = new Map();
      for (const [a, b, c] of tierra) {
        for (const [i, j] of [[a, b], [b, c], [c, a]]) {
          if (!enElBorde.has(i) || !enElBorde.has(j)) continue;
          const alReves = `${j},${i}`;
          if (aristas.has(alReves)) aristas.delete(alReves); else aristas.set(`${i},${j}`, [i, j]);
        }
      }
      cortes.push(...aristas.values());
    }
    quedan.push(...tierra);
    return quedan;
  });

  // Vértices: los de antes con su altura corregida, y los nuevos
  const total = cuenta + nuevos.length;
  if (nuevos.length) {
    for (const nombre of nombres) {
      const a = g.attributes[nombre];
      const Tipo = (a.isInterleavedBufferAttribute ? a.data.array : a.array).constructor;
      const b = new THREE.BufferAttribute(new Tipo(total * a.itemSize), a.itemSize, a.normalized);
      for (let i = 0; i < cuenta; i++) for (let k = 0; k < a.itemSize; k++) b.setComponent(i, k, a.getComponent(i, k));
      nuevos.forEach((n, i) => {
        for (let k = 0; k < a.itemSize; k++) {
          b.setComponent(cuenta + i, k, b.getComponent(n.a, k) * (1 - n.t) + b.getComponent(n.b, k) * n.t);
        }
      });
      g.setAttribute(nombre, b);
    }
  }
  const { position } = g.attributes;
  for (let i = 0; i < total; i++) {
    const p = mundo[i];
    if (!p || !cercaDelCauce(p[0], p[2])) continue;
    const y = alturaCorregida(p[0], p[2], p[1]);
    if (y === p[1]) continue;
    p[1] = y;
    v.set(p[0], y, p[2]).applyMatrix4(inversa);
    position.setXYZ(i, v.x, v.y, v.z);
  }
  position.needsUpdate = true;
  g.computeBoundingBox();
  g.computeBoundingSphere();
  const Tipo = total > 65535 ? Uint32Array : Uint16Array;
  const salida = listas.map((l, i) => (l ? Tipo.from(l.flat()) : indices[i]));
  g.setIndex(new THREE.BufferAttribute(salida[0], 1));
  return { indices: salida, cortes: cortes.map((par) => par.map((i) => mundo[i])) };
}

// Corta el cauce en las mallas del terreno (después de corrigeCauce). lejanos: por nombre de malla, su versión
// con menos triángulos (cargaEscena.js), que también se corta. Devuelve los bordes del corte, para las paredes
export function recortaCauce(mallas, lejanos) {
  const cortes = [];
  for (const malla of mallas) {
    malla.updateWorldMatrix(true, false);
    const lejos = lejanos.get(malla.name);
    const r = recortaMalla(malla, [malla.geometry.index.array, ...(lejos ? [lejos] : [])]);
    if (lejos) lejanos.set(malla.name, r.indices[1]);
    for (const c of r.cortes) cortes.push(c);
  }
  return cortes;
}

// ---------- Paredes, agua y puentes
const geometria = (pos) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
};

function paredes(cortes) {
  const pos = [];
  for (const [a, b] of cortes) {
    const x = (a[0] + b[0]) / 2; const z = (a[2] + b[2]) / 2;
    const sitio = situaEnCanal(x, z);
    if (!sitio || sitio.orilla < -0.3) continue;            // el canto de un puente: lo tapa el tablero
    const y = sitio.nivel - BAJO_AGUA_M;
    const a1 = [a[0], y, a[2]]; const b1 = [b[0], y, b[2]];
    pos.push(...b, ...a, ...a1, ...b, ...a1, ...b1);
  }
  return pos;
}

function lamina() {
  const pos = []; const flujo = []; const indices = [];
  CANAL_TAUSTE.forEach(([ix, iz, dx, dz, nivel], i) => {
    const ancho = Math.hypot(dx - ix, dz - iz);
    const ux = ((dx - ix) / ancho) * 0.15; const uz = ((dz - iz) / ancho) * 0.15;      // un poco bajo la orilla
    pos.push(ix - ux, nivel, iz - uz, dx + ux, nivel, dz + uz);
    // La corriente, perpendicular a la sección (aguas abajo)
    const t = [uz / 0.15, -ux / 0.15];
    const otra = CANAL_TAUSTE[i + 1] ?? CANAL_TAUSTE[i - 1];
    const s = Math.sign((otra[0] - ix) * t[0] + (otra[1] - iz) * t[1]) * (CANAL_TAUSTE[i + 1] ? 1 : -1);
    flujo.push(t[0] * s, t[1] * s, t[0] * s, t[1] * s);
    if (i) { const k = (i - 1) * 2; indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aFlujo', new THREE.Float32BufferAttribute(flujo, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) {
    g.setIndex(indices.map((_, k) => indices[k - (k % 3) + [0, 2, 1][k % 3]]));
    g.computeVertexNormals();
  }
  return g;
}

// Las ocho esquinas de una pieza del puente: de s0 a s1 a lo largo, de l0 a l1 a lo ancho, y de y0 a y1 sobre
// el tablero, siguiendo su pendiente
function esquinas(p, s0, s1, l0, l1, y0, y1) {
  const e = [];
  for (const y of [y0, y1]) {
    for (const [s, l] of [[s0, l0], [s1, l0], [s1, l1], [s0, l1]]) {
      const [x, z] = puntoDelPuente(p, s, l);
      e.push([x, alturaTablero(p, s) + y, z]);
    }
  }
  return e;
}
const CARAS = { abajo: [0, 1, 2, 3], arriba: [4, 7, 6, 5], l0: [0, 4, 5, 1], s1: [1, 5, 6, 2], l1: [2, 6, 7, 3], s0: [3, 7, 4, 0] };
function pieza(pos, e, caras = Object.keys(CARAS)) {
  for (const c of caras) {
    const [a, b, d, f] = CARAS[c].map((i) => e[i]);
    pos.push(...a, ...b, ...d, ...a, ...d, ...f);
  }
}

function puente(p, hormigon, acero, fisica) {
  const { cantoM, pretil, barandilla } = PUENTE;
  const { desde, hasta, medio } = p;
  pieza(hormigon, esquinas(p, desde, hasta, -medio, medio, -cantoM, 0), ['abajo', 'l0', 'l1']);
  // Estribos: la orilla del canal por debajo del tablero
  const paso = p.ancho / 6;
  for (const signo of [-1, 1]) {
    const orilla = (l) => {
      let s = 0;
      while (s < 15 && (situaEnCanal(...puntoDelPuente(p, s * signo, l))?.orilla ?? 1) < 0) s += 0.05;
      const [x, z] = puntoDelPuente(p, s * signo, l);
      return { arriba: [x, alturaTablero(p, s * signo) - 0.05, z], abajo: [x, (situaEnCanal(x, z)?.nivel ?? 0) - BAJO_AGUA_M, z] };
    };
    for (let k = 0; k < 6; k++) {
      const [q, r] = [orilla(-medio + paso * k), orilla(-medio + paso * (k + 1))];
      if (signo > 0) hormigon.push(...q.arriba, ...q.abajo, ...r.abajo, ...q.arriba, ...r.abajo, ...r.arriba);
      else hormigon.push(...q.arriba, ...r.abajo, ...q.abajo, ...q.arriba, ...r.arriba, ...r.abajo);
    }
  }
  // Pretil y barandilla a cada lado, por dentro del canto
  for (const lado of [-1, 1]) {
    const fuera = lado * (medio + 0.03); const dentro = lado * (medio + 0.03 - pretil.ancho);
    const [l0, l1] = [Math.min(fuera, dentro), Math.max(fuera, dentro)];
    pieza(hormigon, esquinas(p, desde, hasta, l0, l1, -0.1, pretil.alto), ['arriba', 'l0', 's1', 'l1', 's0']);
    const l = (l0 + l1) / 2; const t = barandilla.tubo / 2;
    const a = desde + 0.15; const b = hasta - 0.15;
    for (const y of [barandilla.alto, (barandilla.alto + pretil.alto) / 2]) {
      pieza(acero, esquinas(p, a, b, l - t, l + t, y - 2 * t, y));
    }
    const n = Math.max(1, Math.round((b - a) / barandilla.posteCadaM));
    for (let i = 0; i <= n; i++) {
      const s = a + ((b - a) * i) / n;
      pieza(acero, esquinas(p, s - t, s + t, l - t, l + t, pretil.alto, barandilla.alto), ['l0', 's1', 'l1', 's0']);
    }
    if (fisica?.mundo) {
      const choque = fisica.RAPIER.ColliderDesc.convexHull(new Float32Array(esquinas(p, desde, hasta, l0, l1, -0.3, barandilla.alto).flat()));
      const [x, z] = puntoDelPuente(p, (desde + hasta) / 2, l);
      registraEstatico(fisica, fisica.mundo.createCollider(choque.setFriction(0.3)), x, z, (hasta - desde) / 2);
    }
  }
}

// cortes: los bordes que devuelve recortaCauce. «obra» se junta con lo demás que no se mueve (fijos.js)
export function creaCanal(cortes, fisica = null) {
  const raiz = new THREE.Group();
  raiz.name = 'canal';
  const agua = new THREE.Mesh(lamina(), materialAgua('canal'));
  agua.name = 'canal_agua';
  agua.receiveShadow = true;
  agua.userData.sinSombra = true;
  raiz.add(agua);

  const obra = new THREE.Group();
  obra.name = 'canal_obra';
  const hormigon = [];
  const acero = [];
  for (const p of puentesDelCanal()) puente(p, hormigon, acero, fisica);
  const pared = new THREE.Mesh(geometria(paredes(cortes)), new THREE.MeshStandardMaterial({ color: HORMIGON, roughness: 0.95 }));
  pared.name = 'canal_paredes';
  pared.userData.sinSombra = true;
  const tablero = new THREE.Mesh(geometria(hormigon), new THREE.MeshStandardMaterial({ color: HORMIGON, roughness: 0.9 }));
  tablero.name = 'canal_puentes';
  const hierro = new THREE.Mesh(geometria(acero), new THREE.MeshStandardMaterial({ color: ACERO, roughness: 0.45, metalness: 0.6 }));
  hierro.name = 'canal_barandillas';
  obra.add(pared, tablero, hierro);
  raiz.add(obra);

  // Agua a cielo abierto en (x, z): para no sembrar hierba, ni labrar, ni caer en paracaídas en ella
  raiz.userData.bajoAgua = (x, z) => hayAgua(x, z, 0.3);
  return { raiz, obra };
}
