// Comprueba la cosechadora y «Ir a…»: que las piezas sueltas (molinete, cabezal, carga) se dibujan con los
// mismos vértices que el modelo; que se viaja con lo que se lleve (coche, cosechadora o a pie, y entonces el
// vehículo se queda); y que en el móvil se ve y funciona 🚶 en las tres cosechadoras, con el panel de la tolva.
// Hace falta el servidor de desarrollo (npm run dev) y Playwright.
// Uso: node tools/prueba_viajar.mjs [carpeta de capturas]
import { createRequire } from 'node:module';
const requiere = createRequire(process.env.PLAYWRIGHT_RAIZ ? `${process.env.PLAYWRIGHT_RAIZ}/` : import.meta.url);
const { chromium } = requiere('playwright');
const S = process.argv[2];
const args = process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist']
  : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const b = await chromium.launch({ channel: process.env.CANAL, args });
let fallos = 0;
const comprueba = (ok, texto) => { console.log(`  ${ok ? 'bien ' : 'FALLO'}  ${texto}`); if (!ok) fallos++; };
const COSECHADORAS = ['cosechadora', 'cosechadora_nh_cx790', 'cosechadora_claas_lexion7700'];

async function abre(ancho, alto, movil) {
  const c = await b.newContext({ viewport: { width: ancho, height: alto }, hasTouch: movil, isMobile: movil, deviceScaleFactor: S ? 2 : 1 });
  const p = await c.newPage();
  p.on('pageerror', (e) => comprueba(false, `error en la página: ${e.message}`));
  await p.goto(`http://localhost:${process.env.PUERTO ?? '5173'}/?personaje=0&calidad=${movil ? 'bajo' : 'medio'}&trafico=0&hora=dia&agricultura=cosecha&dia=40`);
  await p.waitForFunction(() => window.__juego && !document.getElementById('jugar').hidden, null, { timeout: 300000 });
  await p.evaluate(() => document.getElementById('jugar').click());
  await p.waitForFunction(() => window.__juego.agricultura, null, { timeout: 120000 });
  return p;
}
const espera = (p, ms) => p.waitForTimeout(ms);

console.log('1. Las piezas sueltas se dibujan enteras');
const p = await abre(1000, 600, false);
const piezas = await p.evaluate(async () => {
  const { recorta } = await import('/src/escena/lotes.js');
  const m = window.__juego.agricultura;
  const lista = [];
  const raices = [m.cosechadora.maquina.base, ...Object.values(m.aperos).map((a) => a.modelo)];
  for (const raiz of raices) raiz.traverse((o) => {
    if (!o.isMesh || !o.geometry.index) return;
    const g = o.geometry; const r = recorta(g); let mal = 0;
    for (let k = 0; k < g.index.count; k++) for (const n of ['position', 'normal']) for (let e = 0; e < 3; e++) {
      if (Math.abs(g.attributes[n].getComponent(g.index.getX(k), e) - r.attributes[n].getComponent(r.index.getX(k), e)) > 1e-4) mal++;
    }
    lista.push({ nombre: o.name, mal, relleno: Boolean(g.attributes.position.isInterleavedBufferAttribute) });
  });
  return lista;
});
comprueba(piezas.some((k) => k.nombre === 'molinete') && piezas.every((k) => !k.mal),
  `${piezas.length} piezas (${piezas.filter((k) => k.relleno).length} con relleno)${piezas.filter((k) => k.mal).map((k) => ` · ${k.nombre} mal`).join('')}`);

console.log('2. Se viaja con lo que se lleve');
const donde = () => p.evaluate(() => {
  const j = window.__juego; const en = (v) => { const t = v.cuerpo.translation(); return [t.x, t.y, t.z]; };
  const c = j.agricultura.cosechadora.maquina; const a = j.peaton.estado().posicion;
  return { aPie: j.aPie, lleva: j.coche === c ? 'cosechadora' : j.coche === j.cocheJugador ? 'coche' : 'otro', cosechadora: en(c), coche: en(j.cocheJugador), pie: [a.x, a.y, a.z] };
});
const lejos = (a, o) => Math.hypot(a[0] - o[0], a[2] - o[2]);
const lugar = (n) => p.evaluate((k) => { const l = window.__juego.lugares.find((x) => x.nombre === k); return [l.x, 0, l.z]; }, n);
const separados = (k) => lejos(k.cosechadora, k.aPie ? k.pie : k.coche) > (k.aPie ? 4 : 5);
const viaja = async (n) => { await p.evaluate((k) => window.__juego.irA(k), n); await espera(p, 1500); const r = await donde(); if (process.env.VER) console.log(n, JSON.stringify(await lugar(n)), JSON.stringify(r)); return r; };
const AYTO = 'Ayuntamiento de Cabanillas'; const PLAZA = 'Fiestas · Plaza'; const PELU = 'Peluquería Sheyla';
let antes = await donde();
let d = await viaja(AYTO);
comprueba(!d.aPie && d.lleva === 'cosechadora' && lejos(d.cosechadora, await lugar(AYTO)) < 60 && lejos(d.coche, antes.coche) < 2, 'en la cosechadora: llega la cosechadora y el coche no se mueve');
await p.evaluate(() => window.__juego.bajarse());
await espera(p, 400);
antes = await donde();
comprueba(antes.aPie, 'se baja de la cosechadora');
for (const n of ['Fiestas · San Roque', PELU, PLAZA, AYTO]) {
  d = await viaja(n);
  comprueba(d.aPie && lejos(d.pie, await lugar(n)) < 60 && lejos(d.cosechadora, antes.cosechadora) < 1 && Math.abs(d.cosechadora[1] - antes.cosechadora[1]) < 0.5 && lejos(d.coche, antes.coche) < 2 && separados(d),
    `a pie a ${n}: llega andando y los vehículos se quedan`);
}
await p.evaluate(() => { const j = window.__juego; j.ponAPie(j.cocheJugador.cuerpo.translation().x + 2, j.cocheJugador.cuerpo.translation().z, 0); });
await espera(p, 600);
await p.evaluate(() => window.__juego.subirse());
antes = await donde();
d = await viaja(AYTO);
comprueba(antes.lleva === 'coche' && !d.aPie && d.lleva === 'coche' && lejos(d.coche, await lugar(AYTO)) < 60 && lejos(d.cosechadora, antes.cosechadora) < 1 && separados(d), 'en el coche: llega el coche y la cosechadora, que ya estaba allí, no se mueve');

if (fallos) console.log(JSON.stringify({ antes, d }));

console.log('3. En el móvil se puede bajar de la cosechadora');
await Promise.all([[360, 640], [393, 851], [740, 360]].map(async ([ancho, alto]) => {
  const q = await abre(ancho, alto, true);
  await q.evaluate(() => { const m = window.__juego.agricultura; m.propias.add('2-700'); m.cosechadora.llenaPara(1e6); m.cosechadora.ponCabezal(true); });
  for (const [k, id] of COSECHADORAS.entries()) {
    if (k) { await q.evaluate((i) => { const j = window.__juego; if (j.aPie) { j.ponAPie(j.coche.cuerpo.translation().x, j.coche.cuerpo.translation().z, 0); j.subirse(); } j.agricultura.cogeCosechadora(i); }, id); }
    await espera(q, 2000);
    const e = await q.evaluate(() => {
      const c = document.querySelector('[data-pulsar="bajar"]').getBoundingClientRect(); const h = document.getElementById('agri-hud'); const g = h.getBoundingClientRect();
      const pisa = (r) => Math.min(c.right, r.right) - Math.max(c.left, r.left) > 1 && Math.min(c.bottom, r.bottom) - Math.max(c.top, r.top) > 1;
      return { ancho: c.width, panel: !h.hidden, tapado: pisa(g) || pisa(document.getElementById('panel').getBoundingClientRect()), texto: h.textContent.slice(0, 60) };
    });
    if (S) await q.screenshot({ path: `${S}/bajar_${ancho}_${k}.png` });
    let aviso = '';
    try { await q.tap('[data-pulsar="bajar"]', { timeout: 3000 }); } catch { aviso = 'no se puede tocar'; }
    await espera(q, 500);
    const r = await q.evaluate(() => [window.__juego.aPie, window.__juego.ultimoAviso]);
    comprueba(e.ancho > 40 && e.panel && !e.tapado && r[0], `${ancho}×${alto} ${id}: 🚶 a la vista y se baja${r[0] && !e.tapado ? '' : ` (${JSON.stringify(e)} ${aviso} «${r[1]}»)`}`);
  }
}));
await b.close();
console.log(fallos ? `${fallos} FALLOS` : 'TODO BIEN');
process.exit(fallos ? 1 : 0);
