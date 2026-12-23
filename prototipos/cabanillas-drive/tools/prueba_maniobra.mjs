// Prueba de las maniobras con el tractor en la COPE, con la física real y la tecla S:
//   1. Marcha atrás, despacio y alineado, se engancha cada apero aparcado sin abrir el menú.
//   2. No se engancha si se pasa de lado, si va demasiado rápido ni si ya lleva un apero.
//   3. Marcha atrás, el ratón gira la cámara alrededor; al parar vuelve detrás. Con el coche no gira.
// Hace falta el servidor de desarrollo (npm run dev) y Playwright.
// Uso: node tools/prueba_maniobra.mjs <carpeta de capturas> [bajo|medio|alto]      (PUERTO=5173, CANAL=chrome)
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const requiere = createRequire(process.env.PLAYWRIGHT_RAIZ ? `${process.env.PLAYWRIGHT_RAIZ}/` : import.meta.url);
const { chromium } = requiere('playwright');
const S = process.argv[2];
const calidad = process.argv[3] ?? 'bajo';
mkdirSync(S, { recursive: true });
const b = await chromium.launch({ channel: process.env.CANAL, args: ['--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 1100, height: 620 } })).newPage();
let fallos = 0;
const comprueba = (ok, texto) => { console.log(`  ${ok ? 'bien ' : 'FALLO'}  ${texto}`); if (!ok) fallos++; };
const errores = [];
p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('PAGEERROR ' + e.message));
await p.goto(`http://localhost:${process.env.PUERTO ?? '5173'}/?salto=0&personaje=0&calidad=${calidad}&debug=1`);
await p.waitForFunction(() => window.__juego && !document.getElementById('jugar').hidden, null, { timeout: 180000 });
await p.evaluate(() => document.getElementById('jugar').click());
const fr = (n = 3) => p.evaluate((k) => new Promise((r) => { let i = 0; const f = () => (++i >= k ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
await p.evaluate(() => { const j = window.__juego; j.coche.recoloca(-280, j.mundo.terreno.alturaEn(-280, 6) + 1.2, 6, 0, -1); });
await p.waitForFunction(() => window.__juego.agricultura, null, { timeout: 120000 });
await p.evaluate(() => { const j = window.__juego; j.cambiaVehiculo(j.agricultura.tractor); });
await fr(3);

// Tractor delante del apero, mirando como él; «lado» lo separa y «metros» es la distancia a la barra de tiro
const coloca = (id, metros, lado = 0) => p.evaluate(([i, m, l]) => {
  const j = window.__juego; const a = j.agricultura; const t = a.tractor;
  if (a.enganche.apero) a.engancha(i, false);                  // deja el que lleve en su sitio
  if (a.enganche.apero) { const v = a.enganche.desengancha(); v.aparca(a.labranza.raiz, j.mundo.terreno, window.__sitios[v.id]); }
  const [x, z, rumbo] = window.__sitios[i];
  const r = (rumbo * Math.PI) / 180; const fx = Math.sin(r); const fz = -Math.cos(r);
  const barra = (t.info.enganche.barra_tiro ?? [0, 0, t.info.enganche.rotula[2]])[2];
  const px = x + fx * (m - barra) - fz * l; const pz = z + fz * (m - barra) + fx * l;
  t.recoloca(px, j.mundo.terreno.alturaEn(px, pz) + 1.3, pz, fx, fz);
}, [id, metros, lado]);
// Marcha atrás a toques, como quien maniobra: suelta la S al pasar de 3 km/h
const atras = async (segundos, hasta = null) => {
  const t0 = Date.now(); let kmh = 0; let e = {}; let pulsada = false;
  while (Date.now() - t0 < segundos * 1000) {
    e = await p.evaluate(() => { const a = window.__juego.agricultura; const q = a.tractor.estado(); return { kmh: q.velocidadKmh, id: a.enganche.apero?.id ?? null, x: q.posicion.x, z: q.posicion.z }; });
    kmh = Math.min(kmh, e.kmh);
    if (hasta && e.id) break;
    const quiere = e.kmh > -3;
    if (quiere !== pulsada) { await p.keyboard[quiere ? 'down' : 'up']('KeyS'); pulsada = quiere; }
    await fr(1);
  }
  await p.keyboard.up('KeyS');
  return { kmh, id: e.id, x: e.x, z: e.z };
};
await p.evaluate(async () => { window.__sitios = (await import('/src/config/agricultura.js')).AGRICULTURA.cope.sitiosAperos; });
const ids = await p.evaluate(() => Object.keys(window.__sitios));

// El patio desde arriba, con todo aparcado
await p.evaluate(() => { const j = window.__juego; const c = j.camara.clone(); const y = j.mundo.terreno.alturaEn(-355, -8);
  c.aspect = 1100 / 620; c.fov = 50; c.far = 400; c.updateProjectionMatrix(); c.position.set(-355, y + 95, 40); c.lookAt(-355, y, -8); c.updateMatrixWorld();
  j.renderer.setRenderTarget(null); j.renderer.render(j.escena, c); window.__foto = j.renderer.domElement.toDataURL('image/jpeg', 0.9); });
writeFileSync(`${S}/maniobra_patio.jpg`, Buffer.from((await p.evaluate(() => window.__foto)).split(',')[1], 'base64'));

console.log('1. Enganchar cada apero marcha atrás');
for (const id of ids) {
  await coloca(id, 4);
  await fr(20);
  const r = await atras(5, true);
  comprueba(r.id === id, `${id}: ${r.id ? `enganchado «${r.id}»` : 'sin enganchar'} (hasta ${r.kmh.toFixed(1)} km/h, acaba en ${r.x.toFixed(1)}, ${r.z.toFixed(1)})`);
  if (id === 'sembradora') await p.screenshot({ path: `${S}/maniobra_enganche.jpg`, quality: 85 });
}

console.log('2. Cuándo no se engancha');
await coloca('plantadora', 4, 2.6);
await fr(20);
let r = await atras(2.2);
comprueba(r.id === null, `pasando a 2,6 m de lado: ${r.id ?? 'nada'}`);
const rapido = await p.evaluate(() => {
  const j = window.__juego; const a = j.agricultura; const t = a.tractor; const estado = t.estado;
  const [x, z, rumbo] = window.__sitios.plantadora; const q = (rumbo * Math.PI) / 180;
  const barra = (t.info.enganche.barra_tiro ?? [0, 0, t.info.enganche.rotula[2]])[2];
  const px = x + Math.sin(q) * (1.5 - barra); const pz = z - Math.cos(q) * (1.5 - barra);
  t.recoloca(px, j.mundo.terreno.alturaEn(px, pz) + 1.3, pz, Math.sin(q), -Math.cos(q)); t.sincroniza();
  const con = (kmh) => { t.estado = () => ({ ...estado(), velocidadKmh: kmh }); a.actualiza(1 / 60, { acelerador: 0 }); t.estado = estado; return a.enganche.apero?.id ?? null; };
  return { parado: con(0), avanza: con(3), rapido: con(-9), despacio: con(-2) };
});
comprueba(!rapido.parado && !rapido.avanza && !rapido.rapido && rapido.despacio === 'plantadora', `parado, hacia delante y a 9 km/h no; a 2 km/h sí (${JSON.stringify(rapido)})`);

console.log('3. Cámara al maniobrar');
const angulo = () => p.evaluate(() => {
  const j = window.__juego; const e = j.coche.estado(); const c = window.__juego.camara.position;
  const dx = c.x - e.posicion.x; const dz = c.z - e.posicion.z;
  return Math.abs(Math.atan2(dx * -e.adelante.z + dz * e.adelante.x, -(dx * e.adelante.x + dz * e.adelante.z))) * 180 / Math.PI;
});
await p.evaluate(() => { const j = window.__juego; const t = j.coche; t.recoloca(-330, j.mundo.terreno.alturaEn(-330, 5) + 1.3, 5, 1, 0); });
await fr(40);
await p.waitForTimeout(1500);
const antes = await angulo();
await p.mouse.click(550, 200);
await fr(5);
const capturado = await p.evaluate(() => document.pointerLockElement?.id ?? null);
await p.keyboard.down('KeyS');
await p.waitForFunction(() => window.__juego.coche.estado().velocidadKmh < -1, null, { timeout: 8000 });
for (let i = 0; i < 10; i++) { await p.mouse.move(550 + i * 25, 200); await fr(2); }
await fr(15);
const girada = await angulo();
await p.screenshot({ path: `${S}/maniobra_camara.jpg`, quality: 85 });
await p.keyboard.up('KeyS');
await p.keyboard.down('KeyW');
await p.waitForTimeout(3500);
await p.keyboard.up('KeyW');
const despues = await angulo();
comprueba(capturado === 'escena', `clic en la escena: ratón capturado (${capturado})`);
comprueba(antes < 8 && girada > 30 && despues < 10, `ángulo de la cámara: ${antes.toFixed(0)}° → ${girada.toFixed(0)}° marcha atrás → ${despues.toFixed(0)}° al seguir`);
await p.evaluate(() => { document.exitPointerLock(); const j = window.__juego; j.cambiaVehiculo(j.cocheJugador); });
await fr(5);
await p.mouse.click(550, 200);
await fr(5);
comprueba(await p.evaluate(() => !document.pointerLockElement), 'con el coche, el clic no captura el ratón');
comprueba(errores.length === 0, `sin errores${errores.length ? ': ' + errores.slice(0, 3).join(' | ') : ''}`);
await b.close();
console.log(fallos ? `\n${fallos} FALLOS` : '\nTODO BIEN');
process.exit(fallos ? 1 : 0);
