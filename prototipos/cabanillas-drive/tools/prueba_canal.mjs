// Prueba del Canal de Tauste (src/datos/cauce.js, src/escena/canal.js) en un navegador sin ventana:
//   1. El agua no pasa de sus orillas: la tierra de al lado queda siempre por encima.
//   2. En coche se cruza cada puente en los dos sentidos, a la altura del tablero.
//   3. La barandilla para el coche.
//   4. A pie se cruza cada puente, y del agua se puede salir andando.
//   5. Los coches del tráfico y los peatones no van por el agua.
// Hace falta el servidor de desarrollo y Playwright. Uso: node tools/prueba_canal.mjs [bajo|medio|alto]
import { createRequire } from 'node:module';
const requiere = createRequire(process.env.PLAYWRIGHT_RAIZ ? `${process.env.PLAYWRIGHT_RAIZ}/` : import.meta.url);
const { chromium } = requiere('playwright');
const calidad = process.argv[2] ?? 'bajo';
const b = await chromium.launch({ channel: process.env.CANAL, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 400, height: 250 } })).newPage();
const errores = [];
p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
p.on('pageerror', (e) => errores.push(e.message));
let fallos = 0;
const comprueba = (ok, texto) => { console.log(`  ${ok ? 'bien ' : 'FALLO'}  ${texto}`); if (!ok) fallos++; };
await p.goto(`http://localhost:${process.env.PUERTO ?? '5173'}/?salto=0&personaje=0&calidad=${calidad}`);
await p.waitForFunction(() => window.__juego && !document.getElementById('jugar-calle').hidden, null, { timeout: 240000 });
await p.evaluate(() => document.getElementById('jugar-calle').click());
await p.waitForTimeout(1000);

const r = await p.evaluate(async () => {
  const j = window.__juego;
  j.ponPausa(true);
  const cauce = await import('/src/datos/cauce.js');
  const { CANAL_TAUSTE } = await import('/src/datos/canalTauste.js');
  const { mundo } = j.fisica;
  const { THREE, coche, peaton } = j;
  const suelo = (x, z) => j.mundo.terreno.alturaEn(x, z);
  const PASO = 1 / 60;

  // 1. Malla que se ve, junto a cada orilla y dentro del agua
  // Todos sus triángulos cerca del canal, aunque ahora no se dibujen (celdas.js), por cuadros de 4 m
  const cuadros = new Map();
  const v = new THREE.Vector3();
  for (const malla of j.mundo.mallasTerreno) {
    const { position } = malla.geometry.attributes;
    const indices = malla.userData.lista?.map((c) => c.indices) ?? [malla.geometry.index.array];
    const puntos = [];
    for (let i = 0; i < position.count; i++) { v.fromBufferAttribute(position, i).applyMatrix4(malla.matrixWorld); puntos.push([v.x, v.y, v.z]); }
    for (const lista of indices) {
      for (let i = 0; i < lista.length; i += 3) {
        const t = [puntos[lista[i]], puntos[lista[i + 1]], puntos[lista[i + 2]]];
        if (!t.some((q) => cauce.cercaDelCauce(q[0], q[2]))) continue;
        const [xs, zs] = [t.map((q) => Math.floor(q[0] / 4)), t.map((q) => Math.floor(q[2] / 4))];
        for (let a = Math.min(...xs); a <= Math.max(...xs); a++) {
          for (let c = Math.min(...zs); c <= Math.max(...zs); c++) { const k = `${a},${c}`; if (!cuadros.has(k)) cuadros.set(k, []); cuadros.get(k).push(t); }
        }
      }
    }
  }
  const alturaMalla = (x, z) => {
    for (const [a, c, e] of cuadros.get(`${Math.floor(x / 4)},${Math.floor(z / 4)}`) ?? []) {
      const d = (c[2] - e[2]) * (a[0] - e[0]) + (e[0] - c[0]) * (a[2] - e[2]);
      if (Math.abs(d) < 1e-9) continue;
      const m = ((c[2] - e[2]) * (x - e[0]) + (e[0] - c[0]) * (z - e[2])) / d;
      const n = ((e[2] - a[2]) * (x - e[0]) + (a[0] - e[0]) * (z - e[2])) / d;
      if (m >= -1e-6 && n >= -1e-6 && m + n <= 1 + 1e-6) return m * a[1] + n * c[1] + (1 - m - n) * e[1];
    }
    return null;
  };
  const orillas = { miradas: 0, bajas: 0, tapada: 0 };
  for (let i = 2; i < CANAL_TAUSTE.length - 2; i += 6) {
    const [ix, iz, dx, dz, nivel] = CANAL_TAUSTE[i];
    const l = Math.hypot(dx - ix, dz - iz); const ux = (dx - ix) / l; const uz = (dz - iz) / l;
    for (const [x, z] of [[ix - ux * 0.4, iz - uz * 0.4], [dx + ux * 0.4, dz + uz * 0.4]]) {
      orillas.miradas++;
      if (!(alturaMalla(x, z) > nivel)) orillas.bajas++;
    }
    const [mx, mz] = [(ix + dx) / 2, (iz + dz) / 2];
    if (!cauce.bajoTablero(mx, mz, 0.5) && alturaMalla(mx, mz) !== null) orillas.tapada++;
  }

  // 2 y 3. En coche
  const pasos = (n, entrada, cada) => {
    for (let i = 0; i < n; i++) {
      coche.aplicaEntrada({ acelerador: 0, freno: 0, direccion: 0, frenoMano: false, analogica: false, ...entrada }, PASO);
      coche.paso(PASO); mundo.step(); cada?.();
    }
  };
  const puentes = [];
  for (const q of cauce.puentesDelCanal()) {
    const dato = { nombre: q.nombre, cruces: [] };
    for (const signo of [1, -1]) {
      const sale = signo > 0 ? q.desde - 5 : q.hasta + 5;
      const llega = signo > 0 ? q.hasta + 2 : -q.desde + 2;
      const [x, z] = cauce.puntoDelPuente(q, sale, 0);
      j.colocaEn({ x, z, dx: q.eje[0] * signo, dz: q.eje[1] * signo });
      j.colisiones.fuerza({ x: q.centro[0], z: q.centro[1] });
      pasos(40, {});
      coche.cuerpo.setLinvel({ x: q.eje[0] * signo * 7, y: 0, z: q.eje[1] * signo * 7 }, true);
      let avance = -99; let desvio = 0; let inclina = 1;
      for (let n = 0; n < 240 && avance < llega; n++) {
        pasos(1, { acelerador: 0.4 }, () => {
          const t = coche.cuerpo.translation(); const c = coche.cuerpo.rotation();
          const s = (t.x - q.centro[0]) * q.eje[0] + (t.z - q.centro[1]) * q.eje[1];
          avance = s * signo;
          inclina = Math.min(inclina, 1 - 2 * (c.x * c.x + c.z * c.z));
          if (s > q.desde && s < q.hasta) desvio = Math.max(desvio, Math.abs(t.y - suelo(t.x, t.z) - 0.6));
        });
      }
      dato.cruces.push({ pasa: avance >= llega, desvio, inclina });
    }
    // Contra la barandilla, a 25 km/h y de frente
    const [x, z] = cauce.puntoDelPuente(q, 0, 0);
    j.colocaEn({ x, z, dx: q.eje[0], dz: q.eje[1] });
    j.colisiones.fuerza({ x, z });
    pasos(20, {});
    coche.cuerpo.setLinvel({ x: -q.eje[1] * 7, y: 0, z: q.eje[0] * 7 }, true);
    let lado = 0;
    pasos(90, {}, () => { const t = coche.cuerpo.translation(); lado = Math.max(lado, -(t.x - q.centro[0]) * q.eje[1] + (t.z - q.centro[1]) * q.eje[0]); });
    dato.barandilla = lado < q.medio;

    // 4. A pie
    const anda = (dx, dz, n, cada) => {
      for (let i = 0; i < n; i++) { peaton.paso({ avance: 1, lateral: 0, correr: false }, PASO); mundo.step(); if (cada?.()) return true; }
      return false;
    };
    const [px, pz] = cauce.puntoDelPuente(q, q.desde - 1.5, 0);
    j.colocaEn({ x: px + 30, z: pz - 60, dx: 1, dz: 0 });
    peaton.activa(px, pz, Math.atan2(-q.eje[0], -q.eje[1]));
    dato.aPie = anda(0, 0, 420, () => { const f = peaton.pies(); return (f.x - q.centro[0]) * q.eje[0] + (f.z - q.centro[1]) * q.eje[1] > q.hasta + 1; });
    peaton.desactiva();
    puentes.push(dato);
  }
  // Salir del agua, en cada orilla y por varios sitios
  const salidas = { miradas: 0, atrapado: [] };
  for (let i = 10; i < CANAL_TAUSTE.length - 10; i += 45) {
    const [ix, iz, dx, dz] = CANAL_TAUSTE[i];
    const [mx, mz] = [(ix + dx) / 2, (iz + dz) / 2];
    if (cauce.bajoTablero(mx, mz, 4)) continue;
    j.colisiones.fuerza({ x: mx, z: mz });
    for (const signo of [1, -1]) {
      const [vx, vz] = [(dx - ix) * signo, (dz - iz) * signo];
      peaton.activa(mx, mz, Math.atan2(-vx, -vz));
      let fuera = false;
      for (let n = 0; n < 300 && !fuera; n++) {
        peaton.paso({ avance: 1, lateral: 0, correr: false }, PASO); mundo.step();
        const f = peaton.pies(); fuera = !cauce.hayAgua(f.x, f.z, 0.5);
      }
      salidas.miradas++;
      if (!fuera) salidas.atrapado.push([Math.round(mx), Math.round(mz), signo]);
      peaton.desactiva();
    }
  }
  return { orillas, puentes, salidas };
});
console.log('1 a 4. Orillas, puentes y salidas');
comprueba(r.orillas.bajas === 0, `la tierra queda por encima del agua en ${r.orillas.miradas - r.orillas.bajas} de ${r.orillas.miradas} puntos de las orillas`);
comprueba(r.orillas.tapada === 0, `sin tierra encima del agua (${r.orillas.tapada} sitios tapados)`);
for (const q of r.puentes) {
  q.cruces.forEach((c, i) => comprueba(c.pasa && c.desvio < 0.5 && c.inclina > 0.95,
    `${q.nombre}, en coche, ${i ? 'vuelta' : 'ida'}: ${c.pasa ? 'cruza' : 'NO cruza'} (desvío ${c.desvio.toFixed(2)} m, inclinación ${c.inclina.toFixed(2)})`));
  comprueba(q.barandilla, `${q.nombre}: la barandilla para el coche`);
  comprueba(q.aPie, `${q.nombre}: se cruza a pie`);
}
comprueba(r.salidas.atrapado.length === 0, `se sale del agua andando en ${r.salidas.miradas - r.salidas.atrapado.length} de ${r.salidas.miradas} sitios ${JSON.stringify(r.salidas.atrapado)}`);

// 5. Tráfico y peatones junto a cada puente
const mojados = await p.evaluate(async () => {
  const j = window.__juego;
  const cauce = await import('/src/datos/cauce.js');
  const m = { coches: 0, gente: 0, vistos: 0 };
  for (const q of cauce.puentesDelCanal()) {
    const jugador = { x: q.centro[0], y: q.y0, z: q.centro[1] };
    const camara = { position: { x: jugador.x, y: 9, z: jugador.z }, getWorldDirection: (v) => v.set(1, 0, 0) };
    for (let n = 0; n < 30 * 60; n++) {
      j.trafico.actualiza(1 / 30, { jugador, camara });
      j.peatones.actualiza(1 / 30, { jugador, camara });
      if (n % 10) continue;
      for (const a of j.trafico.agentes) if (a.listo) { m.vistos++; if (cauce.hayAgua(a.pos.x, a.pos.z)) m.coches++; }
      for (const a of j.peatones.agentes) if (a.activo) { m.vistos++; if (cauce.hayAgua(a.pos.x, a.pos.y)) m.gente++; }
    }
  }
  return m;
});
console.log('5. Tráfico y peatones');
comprueba(mojados.vistos > 100 && mojados.coches === 0 && mojados.gente === 0, `por el agua, ${mojados.coches} coches y ${mojados.gente} personas (${mojados.vistos} miradas)`);
comprueba(errores.length === 0, `sin errores en la consola ${errores.slice(0, 3).join(' | ')}`);
await b.close();
process.exit(fallos ? 1 : 0);
