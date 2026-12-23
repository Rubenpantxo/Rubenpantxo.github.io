// Pruebas de choque de la física. Comprueba que ahorrarse el repaso de cuerpos de Rapier en cada paso
// (sinRepasoPorPaso, src/fisica/fisica.js) no cambia nada:
//   1. Dos copias exactas del mundo del juego, una con el repaso original y otra sin él: las mismas
//      cajas lanzadas contra paredes tienen que acabar en la misma posición, bit a bit.
//   2. El coche de verdad contra edificios, coches aparcados, el borde del mapa y otro coche en marcha:
//      choca, no los atraviesa y no se hunde en el suelo.
//   3. Crear y quitar cuerpos y colisionadores deja la cuenta como estaba.
// Hace falta el servidor de desarrollo y Playwright. Uso: node tools/prueba_choques.mjs [alto|bajo]
import { createRequire } from 'node:module';
const requiere = createRequire(process.env.PLAYWRIGHT_RAIZ ? `${process.env.PLAYWRIGHT_RAIZ}/` : import.meta.url);
const { chromium } = requiere('playwright');
const calidad = process.argv[2] ?? 'bajo';
const b = await chromium.launch({ channel: process.env.CANAL, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 800, height: 500 } })).newPage();
const errores = [];
p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
p.on('pageerror', (e) => errores.push(e.message));
let fallos = 0;
const comprueba = (ok, texto) => { console.log(`  ${ok ? 'bien ' : 'FALLO'}  ${texto}`); if (!ok) fallos++; };

await p.goto(`http://localhost:${process.env.PUERTO ?? '5173'}/?salto=0&personaje=0&calidad=${calidad}`);
await p.waitForFunction(() => window.__juego && !document.getElementById('jugar-calle').hidden, null, { timeout: 240000 });
await p.evaluate(() => document.getElementById('jugar-calle').click());
await p.waitForTimeout(1500);

const r = await p.evaluate(() => {
  const j = window.__juego;
  const { RAPIER, mundo } = j.fisica;
  j.ponPausa(true);                    // los pasos los da la prueba
  const PASO = 1 / 60;
  const propio = Object.hasOwn(mundo, 'mapNewSoftBodies');
  const original = RAPIER.World.prototype.mapNewSoftBodies;
  const sin = mundo.mapNewSoftBodies;
  const pon = (m, conRepaso) => { m.mapNewSoftBodies = conRepaso ? original : sin; };

  // Paredes que se ven de frente desde la calle
  const paredes = [];
  for (const n of j.nodos) {
    if (paredes.length >= 24) break;
    j.colisiones.fuerza({ x: n.x, z: n.z });
    mundo.step();                      // los rayos ven lo que se acaba de activar
    const y = j.mundo.terreno.alturaEn(n.x, n.z) + 1.2;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const d = { x: Math.sin(a), y: 0, z: Math.cos(a) };
      const h = mundo.castRayAndGetNormal(new RAPIER.Ray({ x: n.x, y, z: n.z }, d), 24, true, undefined, undefined, undefined, j.coche.cuerpo);
      if (!h || h.timeOfImpact < 9 || h.collider.handle === j.fisica.suelo.handle) continue;
      if (h.normal.x * d.x + h.normal.z * d.z > -0.97) continue;
      paredes.push({ tipo: 'edificio o muro', x: n.x, z: n.z, dx: d.x, dz: d.z, dist: h.timeOfImpact });
      break;
    }
  }

  // 1. Dos copias del mundo, las mismas cajas
  j.colisiones.fuerza(paredes[0]);
  const foto = mundo.takeSnapshot();
  const lanza = (conRepaso) => {
    const m = RAPIER.World.restoreSnapshot(foto);
    m.timestep = PASO;
    pon(m, conRepaso);
    // En la copia se activa todo: así se choca con cualquier pared
    m.forEachCollider((c) => c.setEnabled(true));
    const cajas = paredes.map((c) => {
      const y = j.mundo.terreno.alturaEn(c.x, c.z) + 1.2;
      const cuerpo = m.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(c.x, y, c.z).setLinvel(c.dx * 18, 0, c.dz * 18).setCcdEnabled(true));
      m.createCollider(RAPIER.ColliderDesc.cuboid(0.9, 0.7, 0.9).setDensity(300), cuerpo);
      return cuerpo;
    });
    const t0 = performance.now();
    for (let i = 0; i < 240; i++) m.step();
    const ms = (performance.now() - t0) / 240;
    const fin = cajas.flatMap((c) => { const t = c.translation(); const q = c.rotation(); return [t.x, t.y, t.z, q.x, q.y, q.z, q.w]; });
    const movidas = cajas.filter((c, i) => Math.hypot(c.translation().x - paredes[i].x, c.translation().z - paredes[i].z) > 2).length;
    m.free();
    return { fin, ms, movidas };
  };
  const a = lanza(true);
  const c = lanza(false);
  const gemelos = { iguales: a.fin.every((v, i) => Object.is(v, c.fin[i])), numeros: a.fin.length, movidas: a.movidas, msCon: a.ms, msSin: c.ms };

  // 2. El coche de verdad
  const coche = j.coche;
  const largo = coche.info.largo;
  const casos = paredes.slice(0, 12);
  const aparcados = j.cochesAparcados.colocados;
  // El sitio de salida cae encima de otro coche aparcado: no hay choque que medir
  const ocupado = (x, z, q) => aparcados.some((o) => o !== q && Math.hypot(o.x - x, o.z - z) < 5);
  const sirven = aparcados.filter((q) => {
    const f = new j.THREE.Vector3(0, 0, 1).applyQuaternion(q.cuaternion);
    return !ocupado(q.x + f.x * 14, q.z + f.z * 14, q);
  });
  const salto = Math.max(1, Math.floor(sirven.length / 8));
  for (const q of sirven.filter((_, i) => i % salto === 0).slice(0, 8)) {
    // De frente contra su morro, a lo largo de la calle
    const f = new j.THREE.Vector3(0, 0, 1).applyQuaternion(q.cuaternion);
    casos.push({ tipo: 'coche aparcado', x: q.x + f.x * 14, z: q.z + f.z * 14, dx: -f.x, dz: -f.z, dist: null });
  }
  const { meta } = j.mundo.terreno;
  const borde = meta['tamaño_x_m'] / 2;
  casos.push({ tipo: 'borde del mapa', x: borde - 15, z: 0, dx: 1, dz: 0, dist: null });
  const avanza = (pasos, cada) => {
    for (let i = 0; i < pasos; i++) {
      coche.aplicaEntrada({ acelerador: 0, freno: 0, direccion: 0, frenoMano: false, analogica: false }, PASO);
      coche.paso(PASO);
      mundo.step();
      cada?.(i);
    }
  };
  const prueba = (k, conRepaso) => {
    pon(mundo, conRepaso);
    j.colocaEn(k);
    avanza(40);                        // se asienta
    const e0 = coche.estado().posicion.clone();
    // Distancia al obstáculo, medida desde donde ha quedado
    const h = mundo.castRay(new RAPIER.Ray({ x: e0.x, y: e0.y + 0.1, z: e0.z }, { x: k.dx, y: 0, z: k.dz }), 40, true, undefined, undefined, undefined, coche.cuerpo);
    const V = 15;
    coche.cuerpo.setLinvel({ x: k.dx * V, y: 0, z: k.dz * V }, true);
    let lejos = 0; let minima = V; let fondo = Infinity;
    avanza(150, () => {
      const t = coche.cuerpo.translation(); const v = coche.cuerpo.linvel();
      lejos = Math.max(lejos, (t.x - e0.x) * k.dx + (t.z - e0.z) * k.dz);
      minima = Math.min(minima, v.x * k.dx + v.z * k.dz);
      fondo = Math.min(fondo, t.y - j.mundo.terreno.alturaEn(t.x, t.z));
    });
    const t = coche.cuerpo.translation();
    return { dist: h ? h.timeOfImpact : null, lejos, minima, fondo, fin: [t.x, t.y, t.z] };
  };
  const choques = casos.map((k) => {
    const antes = prueba(k, true);
    // Sin sitio para coger carrera (nace pegado a otro coche): no es un choque
    if (antes.dist !== null && antes.dist < largo / 2 + 1) return null;
    const ahora = prueba(k, false);
    return { tipo: k.tipo, antes, ahora, largo, dif: Math.hypot(...antes.fin.map((v, i) => v - ahora.fin[i])) };
  }).filter(Boolean);

  // Contra un coche en marcha (cuerpo dinámico)
  pon(mundo, false);
  const n = paredes[0];
  j.colocaEn(n);
  avanza(40);
  const e = coche.estado().posicion;
  const otro = mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(e.x + n.dx * 6, e.y, e.z + n.dz * 6));
  mundo.createCollider(RAPIER.ColliderDesc.cuboid(0.9, 0.6, 0.9).setDensity(300), otro);
  coche.cuerpo.setLinvel({ x: n.dx * 12, y: 0, z: n.dz * 12 }, true);
  let empuje = 0;
  avanza(60, () => { const v = otro.linvel(); empuje = Math.max(empuje, v.x * n.dx + v.z * n.dz); });
  mundo.removeRigidBody(otro);

  // 3. Altas y bajas
  const cuenta = () => [mundo.bodies.len(), mundo.colliders.len(), mundo.bodies.raw.len(), mundo.colliders.raw.len()];
  const antes = cuenta();
  for (let i = 0; i < 50; i++) {
    const cuerpo = mundo.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0, 500 + i, 0));
    mundo.createCollider(RAPIER.ColliderDesc.ball(0.5), cuerpo);
    const suelto = mundo.createCollider(RAPIER.ColliderDesc.ball(0.5).setTranslation(5, 500 + i, 0));
    mundo.step();
    mundo.removeRigidBody(cuerpo);
    mundo.removeCollider(suelto, false);
    mundo.step();
  }
  const despues = cuenta();
  if (propio) mundo.mapNewSoftBodies = sin; else delete mundo.mapNewSoftBodies;
  return { propio, paredes: paredes.length, gemelos, choques, empuje, antes, despues };
});

console.log('1. Mundos gemelos');
comprueba(r.propio, 'el mundo del juego usa el paso sin repaso');
comprueba(r.gemelos.iguales && r.gemelos.movidas > 0, `${r.paredes} cajas a 65 km/h contra paredes: ${r.gemelos.iguales ? 'posiciones idénticas' : 'posiciones DISTINTAS'} (${r.gemelos.numeros} números, ${r.gemelos.movidas} cajas se movieron)`);
console.log(`         cada paso: ${r.gemelos.msCon.toFixed(2)} ms antes, ${r.gemelos.msSin.toFixed(2)} ms ahora`);
console.log('2. Choques del coche a 54 km/h');
comprueba(r.choques.length >= 15, `${r.choques.length} choques probados`);
for (const c of r.choques) {
  const k = c.ahora;
  // El morro no puede pasar del obstáculo (1 m de margen: la carrocería se acomoda y cabecea)
  const para = k.dist !== null && k.lejos <= k.dist - c.largo / 2 + 1 && k.minima < 3;
  comprueba(para && k.fondo > 0 && c.dif < 0.01, `${c.tipo}: a ${k.dist?.toFixed(1)} m; el centro avanza ${k.lejos.toFixed(1)} m (antes ${c.antes.lejos.toFixed(1)}), diferencia final ${c.dif.toFixed(3)} m`);
}
comprueba(r.empuje > 1, `otro coche en marcha: sale empujado a ${(r.empuje * 3.6).toFixed(0)} km/h`);
console.log('3. Altas y bajas');
comprueba(r.antes.join() === r.despues.join() && r.despues[0] === r.despues[2] && r.despues[1] === r.despues[3], `cuerpos y colisionadores antes ${r.antes.slice(0, 2)} y después ${r.despues.slice(0, 2)}`);
comprueba(errores.length === 0, `sin errores de consola${errores.length ? `: ${errores.join(' | ')}` : ''}`);
console.log(fallos ? `\n${fallos} FALLOS` : '\nTODO BIEN');
await b.close();
process.exit(fallos ? 1 : 0);
