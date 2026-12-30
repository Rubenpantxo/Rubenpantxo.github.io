// Paredes curvas que una receta de fachada no puede hacer (PLAN_FACHADAS, fase 6): el portal de Fueros de
// Navarra, 10, con su escalera, y las columnas de pavés. Datos en src/datos/singulares.js («curvas»).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { texturaDeLienzo } from './lienzos.js';

function lienzo(lado, pinta) {
  const c = document.createElement('canvas');
  c.width = c.height = lado;
  pinta(c.getContext('2d'), lado);
  return texturaDeLienzo(c, { anisotropia: 8, repite: true });
}
// Trozo de cilindro visto por fuera, con la UV en metros. a0 y a1 en radianes; 0 mira a +x y π/2, a -z
function curva(cx, cz, r, a0, a1, y0, y1) {
  const g = new THREE.CylinderGeometry(r, r, y1 - y0, 14, 1, true, a0 + Math.PI / 2, a1 - a0).translate(cx, (y0 + y1) / 2, cz);
  const { uv } = g.attributes;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (a1 - a0) * r, y0 + uv.getY(i) * (y1 - y0));
  return g.toNonIndexed();
}
function caja(x0, x1, y0, y1, z0, z1) {
  return new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).toNonIndexed();
}

export function creaPiezasCurvas(d) {
  const raiz = new THREE.Group();
  raiz.name = 'piezas_curvas';
  const pon = (piezas, material, y) => {
    const m = new THREE.Mesh(mergeGeometries(piezas), material);
    m.position.y = y;
    m.castShadow = m.receiveShadow = true;
    m.userData.detalle = true;
    raiz.add(m);
  };
  // Fueros 10: la pared entra en curva hacia la escalera; blanca arriba y de piedra abajo
  const f = d.fueros10;
  const piedra = lienzo(256, (g, n) => {
    g.fillStyle = '#a5834c'; g.fillRect(0, 0, n, n);
    for (let j = 0; j < 5; j++) for (let k = 0; k < 4; k++) {
      const v = (j * 37 + k * 61) % 17;
      g.fillStyle = `rgb(${190 + v * 2},${152 + v * 2},${92 + v * 2})`;
      const x = (k + (j % 2) * 0.4) * (n / 4);
      for (const s of [0, -n]) g.fillRect(x + s + 2, (j * n) / 5 + 2, n / 4 - 4, n / 5 - 4);
    }
  });
  const blanco = new THREE.MeshStandardMaterial({ color: '#f1efe8', roughness: 0.9 });
  const deCurva = (y0, y1) => curva(f.x, f.z + f.radio, f.radio, 0, Math.PI / 2, y0, y1);
  pon([deCurva(f.zocalo, f.alto), new THREE.CylinderGeometry(0.13, 0.13, f.alto + 0.5, 14).translate(f.columna, (f.alto - 0.5) / 2, f.z + 0.16).toNonIndexed()], blanco, f.base);
  const escalera = Array.from({ length: f.peldanos }, (_, k) => caja(f.escalera[0], f.escalera[1], -0.5, ((k + 1) * f.sube) / f.peldanos, f.z + 0.15 + k * 0.24, f.z + 2));
  pon([deCurva(-0.5, f.zocalo), ...escalera], new THREE.MeshStandardMaterial({ map: piedra, roughness: 0.9 }), f.base);
  // Columnas de bloques de vidrio (San Isidro 44 y la biblioteca)
  const vidrio = lienzo(128, (g, n) => {
    g.fillStyle = '#d9e2de'; g.fillRect(0, 0, n, n);
    const m = g.createLinearGradient(0, 0, n, n);
    m.addColorStop(0, '#b9d0ca'); m.addColorStop(0.5, '#86a7a3'); m.addColorStop(1, '#a9c4be');
    g.fillStyle = m; g.fillRect(8, 8, n - 16, n - 16);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(22, 22, n * 0.3, n - 44);
  });
  vidrio.repeat.set(1 / 0.2, 1 / 0.2);
  const pavés = new THREE.MeshStandardMaterial({ map: vidrio, roughness: 0.18, metalness: 0.1 });
  for (const p of d.paves) {
    const tapa = new THREE.CylinderGeometry(p.radio, p.radio, 0.06, 28).translate(p.x, p.y[1], p.z).toNonIndexed();
    pon([curva(p.x, p.z, p.radio, -Math.PI, Math.PI, p.y[0], p.y[1]), tapa], pavés, p.base);
  }
  return raiz;
}
