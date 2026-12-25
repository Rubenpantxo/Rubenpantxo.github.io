// Iglesia románica de San Juan de Jerusalén (plaza Príncipe de Viana): lo que no cabe en una receta de
// fachada. Portada abocinada con columnas, contrafuerte, ventanas con guardapolvo, óculo, espadaña de
// ladrillo con dos campanas y canecillos del ábside. Datos en src/datos/singulares.js («romanica»).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { registraEstatico } from '../fisica/fisica.js';
import { texturaDeLienzo } from './lienzos.js';

// Despiece de piezas en filas (sillar o ladrillo) en un lienzo pequeño que se repite cada «metros»
function despiece(base, junta, metros, filas, porFila, varia) {
  const lado = 256;
  const c = document.createElement('canvas');
  c.width = c.height = lado;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = junta; g.fillRect(0, 0, lado, lado);
  const alto = lado / filas; const largo = lado / porFila;
  const color = new THREE.Color(base);
  const j = Math.max(1, alto * 0.05);
  for (let f = 0; f < filas; f++) {
    for (let k = 0; k < porFila; k++) {
      const v = 1 + (((f * 37 + k * 61) % 17) / 17 - 0.5) * varia;
      g.fillStyle = `#${color.clone().multiplyScalar(v).getHexString()}`;
      const x = (k + (f % 2) / 2) * largo;
      for (const d of [0, -lado]) g.fillRect(x + d + j / 2, f * alto + j / 2, largo - j, alto - j);
    }
  }
  const t = texturaDeLienzo(c, { anisotropia: 8, repite: true });
  t.repeat.set(1 / metros, 1 / metros);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 });
}

const suelta = (g) => (g.index ? g.toNonIndexed() : g);
// Caja entre dos esquinas, con la UV en metros
function bloque(x0, x1, y0, y1, z0, z1) {
  const g = suelta(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  return enMetros(g);
}
function enMetros(g) {
  const { position: p, normal: n, uv } = g.attributes;
  for (let i = 0; i < p.count; i++) {
    const [ax, ay] = [Math.abs(n.getX(i)), Math.abs(n.getY(i))];
    uv.setXY(i, ax > 0.7 ? p.getZ(i) : p.getX(i), ay > 0.7 ? p.getZ(i) : p.getY(i));
  }
  return g;
}

// Contorno de un vano con arco de medio punto, desde el suelo (y0) y centrado en x
function vano(forma, x, y0, arranque, r) {
  forma.moveTo(x - r, y0);
  forma.lineTo(x - r, arranque);
  forma.absarc(x, arranque, r, Math.PI, 0, true);
  forma.lineTo(x + r, y0);
  forma.closePath();
  return forma;
}

// Plano (x, y) extruido en z desde z0
function losa(forma, z0, fondo) {
  return enMetros(suelta(new THREE.ExtrudeGeometry(forma, { depth: fondo, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, z0)));
}

function portada(d, piedra, oscuro) {
  const [x0, x1] = d.x; const [z0, z1] = d.z;
  const [r0] = d.radios;
  const marco = new THREE.Shape([[x0, -1], [x1, -1], [x1, d.alto], [x0, d.alto]].map((q) => new THREE.Vector2(...q)));
  marco.holes.push(vano(new THREE.Path(), d.centro, -0.99, d.arranque, r0));
  piedra.push(losa(marco, z0, z1 - z0));
  piedra.push(bloque(x0 - 0.08, x1, d.alto - 0.05, d.alto + 0.2, z0, z1 + 0.18));               // tejaroz
  // Arquivoltas: cada una, un paso más adentro y más atrás, con su baquetón y su columna a cada lado
  const paso = (z1 - z0 - 0.35) / (d.radios.length - 1);
  for (let i = 1; i < d.radios.length; i++) {
    const [fuera, dentro] = [d.radios[i - 1], d.radios[i]];
    const zf = z1 - i * paso;
    const anillo = vano(new THREE.Shape(), d.centro, -1, d.arranque, fuera + 0.02);
    anillo.holes.push(vano(new THREE.Path(), d.centro, -0.99, d.arranque, dentro));
    piedra.push(losa(anillo, z0, zf - z0));
    const rb = fuera - 0.14;
    piedra.push(suelta(new THREE.TorusGeometry(rb, 0.11, 8, 22, Math.PI).translate(d.centro, d.arranque + 0.2, zf + 0.06)));
    for (const s of [-1, 1]) {
      const x = d.centro + s * rb;
      piedra.push(suelta(new THREE.CylinderGeometry(0.1, 0.1, d.arranque - 0.95, 10).translate(x, 0.5 + (d.arranque - 0.95) / 2, zf + 0.12)));
      piedra.push(suelta(new THREE.CylinderGeometry(0.2, 0.11, 0.34, 8).translate(x, d.arranque - 0.28, zf + 0.12)));   // capitel
      piedra.push(bloque(x - 0.17, x + 0.17, 0, 0.5, zf - 0.05, zf + 0.3));                                             // basa
    }
  }
  for (const s of [-1, 1]) {                                                                    // imposta corrida
    const [a, b] = [d.centro + s * (r0 + 0.12), d.centro + s * (d.radios.at(-1) - 0.02)];
    piedra.push(bloque(Math.min(a, b), Math.max(a, b), d.arranque - 0.1, d.arranque + 0.12, z0, z1 - paso + 0.2));
  }
  piedra.push(suelta(new THREE.TorusGeometry(r0 + 0.12, 0.13, 6, 28, Math.PI).translate(d.centro, d.arranque + 0.12, z1)));   // guardapolvo
  const hoja = vano(new THREE.Shape(), d.centro, 0, d.arranque, d.radios.at(-1) + 0.02);
  oscuro.push(losa(hoja, z0, 0.32));
}

// Ventana de medio punto con guardapolvo, en un muro que mira hacia +z; luego se gira a su sitio
function ventana(ancho, alto, piedra, luz, coloca) {
  const r = ancho / 2;
  const piezas = [suelta(new THREE.TorusGeometry(r + 0.24, 0.08, 6, 16, Math.PI).translate(0, alto - r, 0.05))];
  for (const s of [-1, 1]) piezas.push(suelta(new THREE.SphereGeometry(0.13, 8, 6).translate(s * (r + 0.24), alto - r - 0.05, 0.06)));
  const cerco = vano(new THREE.Shape(), 0, 0, alto - r, r + 0.13);
  cerco.holes.push(vano(new THREE.Path(), 0, 0.01, alto - r, r));
  piezas.push(losa(cerco, -0.3, 0.36));
  piezas.push(bloque(-r - 0.13, r + 0.13, -0.12, 0.01, -0.3, 0.1));
  piedra.push(...piezas.map(coloca));
  luz.push(coloca(losa(vano(new THREE.Shape(), 0, 0, alto - r, r + 0.01), -0.3, 0.32)));
}

function espadana(d, ladrillo, piedra, bronce, hierro) {
  const w = d.ancho / 2;
  const cubre = 0.95;                                    // lo que sube el piñón
  const f = new THREE.Shape([[-w, -0.8], [w, -0.8], [w, d.alto], [0, d.alto + cubre], [-w, d.alto]].map((q) => new THREE.Vector2(...q)));
  for (const s of [-1, 1]) f.holes.push(vano(new THREE.Path(), s * 0.85, d.alto - 2.1, d.alto - 0.85, 0.55));
  // El plano de la espadaña mira al oeste
  const gira = (g) => g.rotateY(-Math.PI / 2).translate(d.x, d.y, d.z);
  ladrillo.push(gira(losa(f, -d.fondo, d.fondo)));
  for (const s of [-1, 1]) {
    const faldon = suelta(new THREE.BoxGeometry(Math.hypot(w + 0.15, cubre), 0.12, d.fondo + 0.3))
      .rotateZ(-s * Math.atan2(cubre, w)).translate(s * (w / 2 + 0.05), d.alto + cubre / 2 + 0.05, -d.fondo / 2);
    piedra.push(gira(faldon));
    const perfil = [[0.02, 0.62], [0.16, 0.58], [0.2, 0.35], [0.27, 0.1], [0.34, 0]].map(([r, y]) => new THREE.Vector2(r, y));
    bronce.push(gira(suelta(new THREE.LatheGeometry(perfil, 14)).translate(s * 0.85, d.alto - 1.75, -d.fondo / 2)));
    hierro.push(gira(bloque(s * 0.85 - 0.5, s * 0.85 + 0.5, d.alto - 1.13, d.alto - 1.0, -d.fondo / 2 - 0.07, -d.fondo / 2 + 0.07)));
  }
  const yc = d.alto + cubre;
  hierro.push(gira(bloque(-0.025, 0.025, yc, yc + 1.05, -d.fondo / 2 - 0.025, -d.fondo / 2 + 0.025)));
  hierro.push(gira(bloque(-0.28, 0.28, yc + 0.65, yc + 0.7, -d.fondo / 2 - 0.025, -d.fondo / 2 + 0.025)));
}

export function creaIglesiaRomanica(d, fisica) {
  const raiz = new THREE.Group();
  raiz.name = 'iglesia_romanica';
  const piedra = []; const ladrillo = []; const madera = []; const luz = []; const bronce = []; const hierro = [];
  portada(d.portada, piedra, madera);
  const c = d.contrafuerte;
  piedra.push(bloque(...c.x, -1, c.alto, ...c.z));
  // Remate en talud del contrafuerte
  const talud = new THREE.Shape([[c.z[0], c.alto], [c.z[1], c.alto], [c.z[0], c.alto + 0.9]].map((q) => new THREE.Vector2(...q)));
  piedra.push(enMetros(suelta(new THREE.ExtrudeGeometry(talud, { depth: c.x[1] - c.x[0], bevelEnabled: false }).rotateY(-Math.PI / 2).translate(c.x[1], 0, 0))));
  const v = d.ventanaSur;
  ventana(v.ancho, v.alto, piedra, luz, (g) => g.translate(v.x, v.y, v.z + 0.02));
  for (const [x, z, nx, nz] of d.ventanasAbside) {
    ventana(0.55, 1.7, piedra, madera, (g) => g.rotateY(Math.atan2(nx, nz)).translate(x + nx * 0.02, 3.95 - 0.75, z + nz * 0.02));
  }
  // Óculo: dos aros y el alabastro
  const o = d.oculo;
  const alOeste = (g) => g.rotateY(-Math.PI / 2).translate(o.x, o.y, o.z);
  piedra.push(alOeste(suelta(new THREE.TorusGeometry(o.radio, 0.14, 8, 28))), alOeste(suelta(new THREE.TorusGeometry(o.radio - 0.24, 0.1, 8, 28))));
  luz.push(alOeste(suelta(new THREE.CircleGeometry(o.radio - 0.2, 28)).translate(0, 0, 0.04)));
  espadana(d.espadana, ladrillo, piedra, bronce, hierro);
  // Canecillos cada 75 cm bajo una cornisa que sigue el alero
  for (const [xa, za, xb, zb, ya, yb] of d.canecillos) {
    const l = Math.hypot(xb - xa, zb - za);
    const giro = Math.atan2(-(zb - za), xb - xa);
    const [nx, nz] = [(zb - za) / l, -(xb - xa) / l];     // hacia fuera
    const n = Math.max(1, Math.round(l / 0.75));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const y = ya + (yb - ya) * t - 0.75;
      piedra.push(suelta(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 8, 1, false, 0, Math.PI * 2)).rotateZ(Math.PI / 2).rotateY(giro)
        .translate(xa + (xb - xa) * t + nx * 0.14, y - 0.12, za + (zb - za) * t + nz * 0.14));
    }
    const cornisa = suelta(new THREE.BoxGeometry(Math.hypot(l, yb - ya) + 0.12, 0.16, 0.5)).rotateZ(Math.atan2(yb - ya, l)).rotateY(giro);
    piedra.push(cornisa.translate((xa + xb) / 2 + nx * 0.12, (ya + yb) / 2 - 0.68, (za + zb) / 2 + nz * 0.12));
  }
  const liso = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });
  const lotes = [[piedra, despiece('#dcb98c', '#b08f66', 1.4, 4, 2, 0.22)], [ladrillo, despiece('#b98a68', '#c9b79c', 1, 14, 4, 0.3)],
    [madera, liso(0x4a2c1c)], [luz, liso(0xd9d5c8, { roughness: 0.35 })], [bronce, liso(0x5d5038, { roughness: 0.4, metalness: 0.8 })], [hierro, liso(0x24211e)]];
  for (const [piezas, material] of lotes) {
    const malla = new THREE.Mesh(mergeGeometries(piezas), material);
    malla.castShadow = malla.receiveShadow = true;
    malla.userData.detalle = piezas !== ladrillo;         // de lejos, en el móvil, solo queda la espadaña
    raiz.add(malla);
  }
  raiz.position.y = d.base;
  if (fisica?.mundo) {
    const { RAPIER, mundo } = fisica;
    const p = d.portada;
    const tapa = (x0, x1, z0, z1) => {                    // jambas y contrafuerte sobresalen de la huella
      const col = mundo.createCollider(RAPIER.ColliderDesc.cuboid((x1 - x0) / 2, 2, (z1 - z0) / 2).setTranslation((x0 + x1) / 2, d.base + 2, (z0 + z1) / 2));
      registraEstatico(fisica, col, (x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2);
    };
    tapa(p.x[0], p.x[1], ...p.z);
    tapa(...c.x, ...c.z);
  }
  return raiz;
}
