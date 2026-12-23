// Prueba de la COPE sin modo (Rubén, 2026-12-20): los tractores esperan aparcados en el patio y se
// cogen a pie; las parcelas se registran en la COPE; en las ajenas no sale el panel de la parcela; en
// las tuyas se subcontrata el trabajo y un tractorista (bot) la trabaja entera y vuelve a la COPE.
// También: sin velocímetro a pie y «Ir a» la Peluquería Sheyla llega andando.
// Hace falta el servidor de desarrollo (npm run dev) y Playwright.
// Uso: node tools/prueba_cope.mjs <carpeta de capturas> [bajo|medio|alto]
import { createRequire } from 'node:module';
const requiere = createRequire(process.env.PLAYWRIGHT_RAIZ ? `${process.env.PLAYWRIGHT_RAIZ}/` : import.meta.url);
const { chromium } = requiere('playwright');
const S = process.argv[2] ?? '.';
const calidad = process.argv[3] ?? 'bajo';
const b = await chromium.launch({ channel: process.env.CANAL, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1100, height: 620 } });
let fallos = 0;
const comprueba = (ok, texto) => { console.log(`  ${ok ? 'bien ' : 'FALLO'}  ${texto}`); if (!ok) fallos++; };
const errores = [];
p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('PAGEERROR ' + e.message));
// Borra la partida de agricultura de otras pruebas
await p.goto(`http://localhost:${process.env.PUERTO ?? '5173'}/?salto=0&personaje=0&calidad=${calidad}&debug=1`);
await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('cabdrive.agricultura')) localStorage.removeItem(k); });
await p.reload();
await p.waitForFunction(() => window.__juego && !document.getElementById('jugar').hidden, null, { timeout: 300000 });
await p.evaluate(() => document.getElementById('jugar').click());
const fr = (n = 3) => p.evaluate((k) => new Promise((r) => { let i = 0; const f = () => (++i >= k ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
await fr(3);

console.log('1. Peluquerías');
const pelus = await p.evaluate(() => window.__juego.lugares.filter((l) => l.nombre.startsWith('Peluquería')).map((l) => l.nombre));
comprueba(pelus.length === 3, `en «Ir a…»: ${pelus.join(', ')}`);
await p.evaluate(() => window.__juego.irA('Peluquería Sheyla'));
await fr(3);
const sheyla = await p.evaluate(() => {
  const j = window.__juego; const q = j.peaton.estado().posicion;
  return { aPie: j.aPie, d: Math.hypot(q.x - 38.4, q.z - 74.5), velocimetro: getComputedStyle(document.getElementById('velocimetro')).display };
});
comprueba(sheyla.aPie && sheyla.d < 1.5, `Sheyla: a pie a ${sheyla.d.toFixed(1)} m del sitio`);
comprueba(sheyla.velocimetro === 'none', `a pie, sin velocímetro (display ${sheyla.velocimetro})`);
await p.screenshot({ path: `${S}/cope_sheyla_a_pie.jpg`, quality: 80 });

console.log('2. Cerca de la COPE se cargan los tractores, aparcados');
await p.evaluate(() => {
  const j = window.__juego;
  j.subirse();
  j.coche.recoloca(-291, j.mundo.terreno.alturaEn(-291, 6) + 1.2, 6, 0, -1);
});
await p.waitForFunction(() => window.__juego.agricultura, null, { timeout: 300000 });
const aparcados = await p.evaluate(() => {
  const j = window.__juego; const a = j.agricultura;
  return { tractores: Object.values(a.tractores).filter((t) => j.vehiculosAparcados.has(t)).length, total: Object.keys(a.tractores).length,
    menu: a.menuAbierto };
});
comprueba(aparcados.tractores === aparcados.total && !aparcados.menu, `${aparcados.tractores} de ${aparcados.total} tractores aparcados en el patio, sin abrir ningún menú`);

console.log('3. Coger un tractor a pie');
await p.evaluate(() => {
  const j = window.__juego;
  j.bajarse();
  const t = j.agricultura.tractores.tractor.estado().posicion;
  j.ponAPie(t.x + 2.6, t.z, 0);
  j.subirse();
});
await fr(2);
const subido = await p.evaluate(() => { const j = window.__juego; return { lleva: j.coche === j.agricultura.tractores.tractor, activo: j.agricultura.tractor === j.coche, aPie: j.aPie }; });
comprueba(subido.lleva && subido.activo && !subido.aPie, `subido al tractor (${JSON.stringify(subido)})`);

console.log('4. Parcela ajena: se trabaja, pero sin panel de la parcela');
const lleva = (ref, frente = 6) => p.evaluate(([r, f]) => {
  const j = window.__juego; const a = j.agricultura; const info = a.registro.porRef(r);
  const ent = info.entrada; const [cx, cz] = info.centro;
  const dx = cx - ent.x; const dz = cz - ent.z; const l = Math.hypot(dx, dz);
  const x = ent.x + (dx / l) * f; const z = ent.z + (dz / l) * f;
  j.coche.recoloca(x, j.mundo.terreno.alturaEn(x, z) + 1.6, z, dx / l, dz / l);
}, [ref, frente]);
await p.evaluate(() => window.__juego.agricultura.engancha('cultivador', false));
await lleva('2-700', 8);
await p.evaluate(() => { window.__juego.ponPausa(true); window.__juego.simula(2); window.__juego.ponPausa(false); });
await fr(4);
const ajena = await p.evaluate(() => document.getElementById('agri-hud').textContent);
comprueba(!/Parcela 2-700/.test(ajena) && !/subcontratar/.test(ajena), `panel sin la parcela: «${ajena.slice(0, 90)}»`);

console.log('5. Registrar la 2-700 en la COPE');
const compra = await p.evaluate(() => { const a = window.__juego.agricultura; const antes = a.economia.dinero; const ok = a.compraParcela('2-700'); return { ok, antes, despues: a.economia.dinero, propia: a.esPropia('2-700') }; });
comprueba(compra.ok && compra.propia && compra.despues < compra.antes, `comprada por ${Math.round(compra.antes - compra.despues)} € (quedan ${Math.round(compra.despues)} €)`);
await fr(4);
const propia = await p.evaluate(() => document.getElementById('agri-hud').textContent);
comprueba(/Parcela 2-700/.test(propia) && /subcontratar/.test(propia), `panel con la parcela y la opción de subcontratar`);

console.log('6. Subcontratar: el tractorista cultiva toda la parcela y vuelve a la COPE');
const sub = await p.evaluate(() => { const j = window.__juego; const ok = j.agricultura.subcontrata(); return { ok, aPie: j.aPie, bot: Boolean(j.agricultura.bot) }; });
comprueba(sub.ok && sub.aPie && sub.bot, `subcontratado y el jugador a pie (${JSON.stringify(sub)})`);
let t = 0; let captura = false;
const t0 = Date.now();
while (t < 2400) {
  const e = await p.evaluate(() => {
    const j = window.__juego; j.ponPausa(true); j.simula(30); j.ponPausa(false);
    const a = j.agricultura; const q = a.labranza.parcelas.get('2-700')?.recuento();
    const pos = a.tractores.tractor.estado().posicion;
    return { bot: a.bot ? { fase: a.bot.conductor.fase, progreso: a.bot.conductor.progreso } : null, gradeado: q?.gradeado ?? 0, pos: [pos.x, pos.z] };
  });
  t += 30;
  console.log(`     ${t} s: ${e.bot ? `${e.bot.fase} ${Math.round(e.bot.progreso * 100)} %` : 'acabado'} · cultivado ${e.gradeado.toFixed(1)} % · tractor en ${e.pos.map((v) => v.toFixed(0))}`);
  if (!captura && e.gradeado > 35) {
    captura = true;
    await p.evaluate(() => { const j = window.__juego; const pos = j.agricultura.tractores.tractor.estado().posicion; j.peaton.activa(pos.x - 20, pos.z + 20, 0); });
    await fr(6);
    await p.screenshot({ path: `${S}/cope_tractorista.jpg`, quality: 80 });
  }
  if (!e.bot) break;
}
const fin = await p.evaluate(async () => { const { AGRICULTURA } = await import('/src/config/agricultura.js'); const [sx, sz] = AGRICULTURA.cope.sitioTractor;
  const a = window.__juego.agricultura; const q = a.labranza.parcelas.get('2-700').recuento();
  const pos = a.tractores.tractor.estado().posicion;
  return { bot: Boolean(a.bot), gradeado: q.gradeado, dCope: Math.hypot(pos.x - sx, pos.z - sz), aviso: window.__juego.ultimoAviso };
});
comprueba(!fin.bot && fin.gradeado > 85, `acabado en ${t} s de juego: cultivado el ${fin.gradeado.toFixed(1)} % (${((Date.now() - t0) / 1000).toFixed(0)} s de prueba)`);
comprueba(fin.dCope < 3, `el tractor está otra vez en la COPE (a ${fin.dCope.toFixed(1)} m de su sitio) · «${fin.aviso}»`);
comprueba(errores.length === 0, `sin errores${errores.length ? ': ' + errores.slice(0, 3).join(' | ') : ''}`);
await b.close();
console.log(fallos ? `\n${fallos} FALLOS` : '\nTODO BIEN');
process.exit(fallos ? 1 : 0);
