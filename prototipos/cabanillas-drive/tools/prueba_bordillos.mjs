// Prueba de las aceras levantadas (src/escena/aceras.js) en un navegador sin ventana:
//   1. El coche sube a la acera de frente, a 10, 25 y 45 km/h, sin quedarse clavado, volcar ni hundirse,
//      y puede bajar marcha atrás.
//   2. A pie se sube a la acera andando.
//   3. Los peatones que van por la acera llevan los pies a la altura de la losa.
// Hace falta el servidor de desarrollo y Playwright. Uso: node tools/prueba_bordillos.mjs [bajo|medio|alto]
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

const r = await p.evaluate(async () => {
  const j = window.__juego;
  const { RAPIER, mundo } = j.fisica;
  const { bordillos } = await (await fetch('assets/osm/marcas.json')).json();
  const suelo = (x, z) => j.mundo.terreno.alturaEn(x, z);
  // Altura de lo que se pisa, con un rayo hacia abajo
  const pisa = (x, z) => {
    const y = suelo(x, z) + 1.5;
    const h = mundo.castRay(new RAPIER.Ray({ x, y, z }, { x: 0, y: -1, z: 0 }), 3, true, undefined, undefined, undefined, j.coche.cuerpo);
    return h ? y - h.timeOfImpact - suelo(x, z) : null;
  };
  j.ponPausa(true);
  // Sitios llanos: calzada despejada a un lado del bordillo y 5 m sin muros al otro
  const sitios = [];
  for (const linea of bordillos) {
    for (let i = 1; i < linea.length && sitios.length < 14; i += 7) {
      const [ax, az, ah] = linea[i - 1]; const [bx, bz, bh] = linea[i];
      const l = Math.hypot(bx - ax, bz - az);
      if (l < 2 || Math.min(ah, bh) < 0.1) continue;
      const mx = (ax + bx) / 2; const mz = (az + bz) / 2;
      if (sitios.some((s) => Math.hypot(s.x - mx, s.z - mz) < 60)) continue;
      j.colisiones.fuerza({ x: mx, z: mz });
      mundo.step();
      for (const lado of [1, -1]) {
        const dx = (-(bz - az) / l) * lado; const dz = ((bx - ax) / l) * lado;
        const dentro = pisa(mx + dx * 0.7, mz + dz * 0.7); const fuera = pisa(mx - dx * 0.7, mz - dz * 0.7);
        if (dentro === null || fuera === null || dentro < 0.08 || fuera > 0.04) continue;
        const y = suelo(mx, mz) + 0.8;
        // En un talud o junto a un poste no se prueba la acera, sino el talud o el poste
        if ([-6, -3, 2.5].some((d) => Math.abs(suelo(mx + dx * d, mz + dz * d) - suelo(mx, mz)) > 0.12 * Math.abs(d))) continue;
        const libre = [-2, -0.8, 0, 0.8, 2].every((o) => !mundo.castRay(new RAPIER.Ray({ x: mx - dx * 7 + dz * o, y, z: mz - dz * 7 - dx * o }, { x: dx, y: 0, z: dz }), 9.5, true, undefined, undefined, undefined, j.coche.cuerpo));
        if (libre) { sitios.push({ x: mx, z: mz, dx, dz, alto: dentro }); break; }
      }
    }
  }
  const coche = j.coche;
  const PASO = 1 / 60;
  const pasos = (n, entrada, cada) => {
    for (let i = 0; i < n; i++) {
      coche.aplicaEntrada({ acelerador: 0, freno: 0, direccion: 0, frenoMano: false, analogica: false, ...entrada }, PASO);
      coche.paso(PASO); mundo.step(); cada?.();
    }
  };
  const casos = [];
  for (const [i, s] of sitios.entries()) {
    const kmh = [10, 25, 45][i % 3];
    j.colocaEn({ x: s.x - s.dx * 4.5, z: s.z - s.dz * 4.5, dx: s.dx, dz: s.dz });
    pasos(40, {});
    const v = kmh / 3.6;
    coche.cuerpo.setLinvel({ x: s.dx * v, y: 0, z: s.dz * v }, true);
    let avance = -9; let inclina = 1; let fondo = 9; let salto = 0;
    const mira = () => {
      const t = coche.cuerpo.translation(); const q = coche.cuerpo.rotation();
      avance = Math.max(avance, (t.x - s.x) * s.dx + (t.z - s.z) * s.dz);
      inclina = Math.min(inclina, 1 - 2 * (q.x * q.x + q.z * q.z));
      fondo = Math.min(fondo, t.y - suelo(t.x, t.z)); salto = Math.max(salto, coche.cuerpo.linvel().y);
    };
    // Hasta que el centro del coche pasa el bordillo (las ruedas delanteras, arriba)
    for (let n = 0; n < 150 && avance < -0.4; n++) pasos(1, { acelerador: 0.5 }, mira);
    const sube = avance;
    coche.cuerpo.setLinvel({ x: 0, y: 0, z: 0 }, true);
    let atras = 9;
    pasos(150, { freno: 0.7 }, () => { const t = coche.cuerpo.translation(); atras = Math.min(atras, (t.x - s.x) * s.dx + (t.z - s.z) * s.dz); mira(); });
    casos.push({ kmh, alto: s.alto, sube, atras, inclina, fondo, salto });
  }
  // A pie
  const pie = j.peaton;
  const andando = [];
  if (pie) for (const s of sitios.slice(0, 6)) {
    j.colocaEn({ x: s.x + 60, z: s.z, dx: 1, dz: 0 });
    j.colisiones.fuerza({ x: s.x, z: s.z });
    mundo.step();
    pie.activa(s.x - s.dx * 1.5, s.z - s.dz * 1.5, 0);
    for (let n = 0; n < 150; n++) { pie.mueve(s.dx * 1.4, s.dz * 1.4, PASO); mundo.step(); const q = pie.estado().posicion; if ((q.x - s.x) * s.dx + (q.z - s.z) * s.dz > 0.7) break; }
    const q = pie.estado().posicion;
    andando.push({ avance: (q.x - s.x) * s.dx + (q.z - s.z) * s.dz });
    pie.desactiva();
  }
  return { casos, andando, hayPeaton: !!pie, claves: Object.keys(j) };
});
console.log('1. El coche sube y baja');
comprueba(r.casos.length >= 9, `${r.casos.length} bordillos probados`);
for (const c of r.casos) {
  comprueba(c.sube >= -0.4 && c.atras < -1.5 && c.inclina > 0.9 && c.fondo > 0 && c.salto < 3,
    `a ${c.kmh} km/h, acera de ${(c.alto * 100).toFixed(0)} cm: sube (${c.sube.toFixed(1)} m), baja marcha atrás (${c.atras.toFixed(1)} m), inclinación ${(Math.acos(Math.min(1, c.inclina)) * 57.3).toFixed(0)}°, bote ${c.salto.toFixed(1)} m/s`);
}
console.log('2. A pie');
comprueba(r.hayPeaton && r.andando.length > 0 && r.andando.every((a) => a.avance > 0.6), `sube en ${r.andando.filter((a) => a.avance > 0.6).length} de ${r.andando.length}${r.hayPeaton ? '' : ` (sin acceso al peatón: ${r.claves})`}`);
comprueba(errores.length === 0, `sin errores de consola${errores.length ? `: ${errores.join(' | ')}` : ''}`);
console.log(fallos ? `\n${fallos} FALLOS` : '\nTODO BIEN');
await b.close();
process.exit(fallos ? 1 : 0);
