// Comprueba los mandos y el HUD al conducir y a pie: que nada se pise ni se salga de la pantalla en varios
// tamaños de móvil (vertical y horizontal) y en el ordenador, con cada esquina del minimapa; que ▲ y ▼ son
// iguales y ▼ frena; y que cada botón de arriba sale solo cuando sirve. Con carpeta, guarda capturas.
// Hace falta el servidor de desarrollo (npm run dev) y Playwright.
// Uso: node tools/prueba_mandos.mjs [carpeta de capturas]
import { createRequire } from 'node:module';
const requiere = createRequire(process.env.PLAYWRIGHT_RAIZ ? `${process.env.PLAYWRIGHT_RAIZ}/` : import.meta.url);
const { chromium } = requiere('playwright');
const S = process.argv[2];
const MOVILES = [[360, 640], [393, 851], [667, 375], [740, 360], [915, 412]];
const args = process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist']
  : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const b = await chromium.launch({ channel: process.env.CANAL, args });
let fallos = 0;
const comprueba = (ok, texto) => { console.log(`  ${ok ? 'bien ' : 'FALLO'}  ${texto}`); if (!ok) fallos++; };

async function abre(ancho, alto, movil) {
  const c = await b.newContext({ viewport: { width: ancho, height: alto }, hasTouch: movil, isMobile: movil, deviceScaleFactor: S ? 2 : 1 });
  const p = await c.newPage();
  p.on('pageerror', (e) => comprueba(false, `error en la página: ${e.message}`));
  await p.goto(`http://localhost:${process.env.PUERTO ?? '5173'}/?salto=0&personaje=0&calidad=${movil ? 'bajo' : 'medio'}&trafico=0`);
  await p.waitForFunction(() => window.__juego && !document.getElementById('jugar').hidden, null, { timeout: 300000 });
  await p.evaluate(() => document.getElementById('jugar').click());
  return p;
}
const fotogramas = (p, n = 3) => p.evaluate(async (k) => { for (let i = 0; i < k; i++) await new Promise((r) => requestAnimationFrame(r)); }, n);

async function solapes(p, ancho, alto, que) {
  await p.evaluate(() => window.__juego.avisa('☰: pausa y controles', 30));
  await fotogramas(p);
  const cajas = await p.evaluate(() => [
    ['#boton-menu', 'menú'], ['#minimapa', 'mapa'], ['#calle-actual', 'calle'], ['#velocimetro', 'velocímetro'], ['#panel', 'aviso'],
    ['#agri-hud', 'agricultura'], ['.botones-superiores .boton-tactil', 'botón'], ['.botones .boton-tactil', 'pedal'],
  ].flatMap(([sel, nombre]) => [...document.querySelectorAll(sel)]
    .filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden')
    .map((e) => { const r = e.getBoundingClientRect(); return { nombre: nombre === 'botón' || nombre === 'pedal' ? `${nombre} ${e.textContent}` : nombre, x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }; })
    .filter((r) => r.x1 > r.x0 && r.y1 > r.y0)));
  const pisan = [];
  cajas.forEach((a, i) => cajas.slice(i + 1).forEach((o) => {
    if (Math.min(a.x1, o.x1) - Math.max(a.x0, o.x0) > 1 && Math.min(a.y1, o.y1) - Math.max(a.y0, o.y0) > 1) pisan.push(`${a.nombre} / ${o.nombre}`);
  }));
  const fuera = cajas.filter((a) => a.x0 < 0 || a.y0 < 0 || a.x1 > ancho || a.y1 > alto).map((a) => a.nombre);
  comprueba(!pisan.length && !fuera.length, `${ancho}×${alto} ${que}: ${cajas.length} elementos${pisan.length ? `; se pisan ${pisan.join(', ')}` : ''}${fuera.length ? `; fuera ${fuera.join(', ')}` : ''}`);
  return Object.fromEntries(cajas.map((k) => [k.nombre, k]));
}
const foto = async (p, nombre) => { if (S) await p.screenshot({ path: `${S}/mandos_${nombre}.png`, timeout: 120000 }); };
const visibles = (p) => p.evaluate(() => [...document.querySelectorAll('.botones-superiores .boton-tactil')].filter((e) => e.getClientRects().length).map((e) => e.dataset.pulsar));
const pulsa = (p, cual) => p.evaluate((c) => document.querySelector(`[data-pulsar="${c}"]`).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 9 })), cual);

console.log('1. Nada se pisa');
for (const [ancho, alto] of MOVILES) {
  const p = await abre(ancho, alto, true);
  const k = await solapes(p, ancho, alto, 'conduciendo');
  comprueba(Math.abs(k.mapa.y0 - k['velocímetro'].y0) < 1, `mapa y velocímetro a la misma altura (${k.mapa.y0} y ${k['velocímetro'].y0})`);
  comprueba(k['pedal ▲'].x1 - k['pedal ▲'].x0 === k['pedal ▼'].x1 - k['pedal ▼'].x0, '▲ y ▼ del mismo tamaño');
  await foto(p, `${ancho}x${alto}_coche`);
  for (const esquina of ['sd', 'ii', 'id']) {
    await p.evaluate((e) => { document.documentElement.dataset.minimapa = e; }, esquina);
    await solapes(p, ancho, alto, `mapa en ${esquina}`);
  }
  await p.evaluate(() => { document.documentElement.dataset.minimapa = 'si'; });
  // Lo más lleno: con el tractor junto a una tajadera (cinco botones y el panel de la labor)
  await p.evaluate(async () => {
    const { creaHudAgricultura } = await import('/src/hud/agricultura.js');
    if (!document.getElementById('agri-hud')) creaHudAgricultura({ tactil: document.getElementById('tactil') });
    for (const b of ['apero', 'tajadera', 'subcontratar']) document.querySelector(`[data-pulsar="${b}"]`).hidden = false;
    const h = document.getElementById('agri-hud');
    h.hidden = false;
    h.innerHTML = '<div><span class="apero">Cosechadora</span> <span class="estado-apero bajado">Cabezal bajado</span></div><div>Tolva 138 kg de trigo</div>'
      + '<div class="cultivo">Trigo · Madura</div><div class="parcela">Parcela 2-700 · Cza las Planas · 0,44 ha · SIGPAC TA · regadío</div><div>Cosechado 5 %</div>';
  });
  await solapes(p, ancho, alto, 'con el tractor');
  await foto(p, `${ancho}x${alto}_tractor`);
  await p.evaluate(() => {
    for (const b of ['apero', 'tajadera', 'subcontratar']) document.querySelector(`[data-pulsar="${b}"]`).hidden = true;
    document.getElementById('agri-hud').hidden = true;
  });
  await pulsa(p, 'bajar');
  await p.waitForFunction(() => window.__juego.aPie);
  await solapes(p, ancho, alto, 'a pie');
  await foto(p, `${ancho}x${alto}_a_pie`);
  await p.context().close();
}

console.log('2. Cada botón, cuando sirve');
{
  const p = await abre(740, 360, true);
  await fotogramas(p);
  comprueba((await visibles(p)).join() === 'bajar,camara', `parado en el coche: ${await visibles(p)}`);
  const vista0 = await p.evaluate(() => window.__juego.camaraCoche.modo);
  await pulsa(p, 'camara'); await fotogramas(p);
  comprueba(await p.evaluate(() => window.__juego.camaraCoche.modo) !== vista0, '👁 en el coche cambia de vista');
  await pulsa(p, 'camara');
  // En marcha no se puede bajar; ▼ frena hasta pararlo
  await p.evaluate(() => { const { cuerpo } = window.__juego.coche; const q = cuerpo.rotation();
    const f = { x: 2 * (q.x * q.z + q.w * q.y), z: 1 - 2 * (q.x * q.x + q.y * q.y) };
    cuerpo.setLinvel({ x: f.x * 11, y: 0, z: f.z * 11 }, true); });
  await p.waitForFunction(() => document.querySelector('[data-pulsar="bajar"]').hidden, null, { timeout: 5000 }).catch(() => {});
  const v0 = await p.evaluate(() => window.__juego.coche.estado().velocidadKmh);
  comprueba((await visibles(p)).join() === 'camara', `a ${Math.round(v0)} km/h: ${await visibles(p)}`);
  await p.evaluate(() => document.querySelector('[data-mantener="freno"]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 7 })));
  const frenado = await p.waitForFunction(() => window.__juego.coche.estado().velocidadKmh < 1, null, { timeout: 60000 }).then(() => true, () => false);
  comprueba(frenado, `▼ para el coche desde ${Math.round(v0)} km/h`);
  const atras = await p.waitForFunction(() => window.__juego.coche.estado().velocidadKmh < -3, null, { timeout: 60000 }).then(() => true, () => false);
  comprueba(atras, '▼ mantenido, ya parado, da marcha atrás');
  await p.evaluate(() => document.querySelector('[data-mantener="freno"]').dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 7 })));
  await p.evaluate(() => { const { cuerpo } = window.__juego.coche; cuerpo.setLinvel({ x: 0, y: 0, z: 0 }, true); });
  await fotogramas(p);
  comprueba((await visibles(p)).includes('bajar'), 'parado otra vez, 🚶 vuelve');
  await pulsa(p, 'bajar');
  await p.waitForFunction(() => window.__juego.aPie);
  await fotogramas(p);
  comprueba((await visibles(p)).join() === 'bajar,camara', `a pie junto al coche: ${await visibles(p)}`);
  await pulsa(p, 'camara');
  await p.waitForFunction(() => window.__juego.desdeFuera, null, { timeout: 60000 });
  await fotogramas(p, 20);
  const fuera = await p.evaluate(() => { const j = window.__juego; const q = j.peaton.pies(); const { x, z } = j.camara.position;
    return { d: Math.hypot(x - q.x, z - q.z), figura: Boolean(j.escena?.getObjectByName?.('jugador_a_pie')?.visible ?? true) }; });
  comprueba(fuera.d > 0.5 && fuera.figura, `👁 a pie: tercera persona, cámara a ${fuera.d.toFixed(1)} m`);
  await foto(p, 'a_pie_tercera');
  await p.evaluate(() => { const j = window.__juego; const q = j.peaton.pies(); j.peaton.activa(q.x + 60, q.z, 0); });
  await fotogramas(p);
  comprueba((await visibles(p)).join() === 'camara', `a pie lejos del coche: ${await visibles(p)}`);
  await pulsa(p, 'camara'); await fotogramas(p);
  comprueba(!(await p.evaluate(() => window.__juego.desdeFuera)), '👁 otra vez: primera persona');
  await p.evaluate(() => document.getElementById('boton-menu').click());
  comprueba(await p.evaluate(() => document.getElementById('recolocar').hidden), 'a pie, la pausa no ofrece «Recolocar el coche»');
  await p.context().close();
}

console.log('3. Ordenador');
{
  const p = await abre(1280, 720, false);
  const k = await solapes(p, 1280, 720, 'conduciendo');
  comprueba(Math.abs(k.mapa.y1 - k['velocímetro'].y1) < 1, 'mapa y velocímetro a la misma altura');
  await foto(p, 'ordenador');
  await p.evaluate(() => document.getElementById('boton-menu').click());
  comprueba(!(await p.evaluate(() => document.getElementById('recolocar').hidden)), 'la pausa ofrece «Recolocar el coche»');
  await p.evaluate(() => document.getElementById('recolocar').click());
  comprueba(!(await p.evaluate(() => window.__juego.pausado)), 'y al tocarlo se sigue jugando');
  await p.context().close();
}
console.log(fallos ? `\n${fallos} fallos` : '\nTodo bien');
await b.close();
process.exit(fallos ? 1 : 0);
