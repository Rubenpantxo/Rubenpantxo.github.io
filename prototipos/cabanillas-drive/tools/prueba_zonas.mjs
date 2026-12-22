// Prueba de la carga por zonas: los edificios con detalle se construyen al acercarse y se sueltan al
// alejarse. Va y vuelve tres veces de una punta a otra del pueblo y comprueba que la memoria (mallas y
// texturas en la gráfica, y la normal de JavaScript tras recoger la basura) no crece de una vuelta a otra.
// Hace falta el servidor de desarrollo y Playwright. Uso: node tools/prueba_zonas.mjs [bajo|medio|alto]
import { createRequire } from 'node:module';
const requiere = createRequire(process.env.PLAYWRIGHT_RAIZ ? `${process.env.PLAYWRIGHT_RAIZ}/` : import.meta.url);
const { chromium } = requiere('playwright');
const calidad = process.argv[2] ?? 'bajo';
const b = await chromium.launch({ channel: process.env.CANAL, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 640, height: 400 } })).newPage();
const errores = [];
p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
p.on('pageerror', (e) => errores.push(e.message));
let fallos = 0;
const comprueba = (ok, texto) => { console.log(`  ${ok ? 'bien ' : 'FALLO'}  ${texto}`); if (!ok) fallos++; };

await p.goto(`http://localhost:${process.env.PUERTO ?? '5173'}/?salto=0&personaje=0&calidad=${calidad}`);
await p.waitForFunction(() => window.__juego && !document.getElementById('jugar-calle').hidden, null, { timeout: 240000 });
await p.evaluate(() => document.getElementById('jugar-calle').click());
await p.waitForTimeout(4000);                 // la maquinaria de la COPE se carga al empezar

// Memoria de JavaScript (objetos y búferes, MB) después de recoger la basura
const cdp = await p.context().newCDPSession(p);
await p.exposeFunction('__memoriaJs', async () => {
  await cdp.send('HeapProfiler.collectGarbage');
  await cdp.send('HeapProfiler.collectGarbage');
  const m = await cdp.send('Runtime.getHeapUsage');
  return [m.usedSize, m.backingStorageSize ?? 0].map((v) => v / 1048576);
});
const r = await p.evaluate(async () => {
  const j = window.__juego;
  const { edificios } = j.mundo;
  const espera = (ms) => new Promise((sigue) => { setTimeout(sigue, ms); });
  // Las dos puntas del pueblo: los nodos de calle más alejados entre sí
  let puntas = null;
  for (const a of j.nodos) for (const c of j.nodos) {
    const d = Math.hypot(a.x - c.x, a.z - c.z);
    if (!puntas || d > puntas.d) puntas = { d, a, c };
  }
  const zonas = () => edificios.mallas.filter((m) => m.name.endsWith('_detalle')).map((m) => m.name).sort();
  async function ve(n) {
    j.colocaEn(n);
    // Hasta que no haya obras durante un segundo
    let antes = ''; let igual = 0;
    for (let i = 0; i < 60 && igual < 4; i++) {
      await espera(250);
      const ahora = zonas().join();
      igual = ahora === antes ? igual + 1 : 0;
      antes = ahora;
    }
    return { zonas: zonas(), geometrias: j.renderer.info.memory.geometries, texturas: j.renderer.info.memory.textures, js: await window.__memoriaJs() };
  }
  const vueltas = [];
  for (let v = 0; v < 4; v++) vueltas.push([await ve(puntas.a), await ve(puntas.c)]);
  return { distancia: puntas.d, vueltas };
});
for (const [i, [a, c]] of r.vueltas.entries()) {
  const js = ([o, b]) => `${o.toFixed(1)} + ${b.toFixed(1)} MB`;
  console.log(`  vuelta ${i}: punta A ${a.zonas.length} zonas, ${a.geometrias} mallas, ${a.texturas} texturas · punta B ${c.zonas.length} zonas, ${c.geometrias} mallas, ${c.texturas} texturas · JavaScript ${js(a.js)} y ${js(c.js)}`);
}
// La primera vuelta estrena cosas (el primer coche de cada tipo…); cuentan las tres siguientes
const [, primera, , ultima] = r.vueltas;
console.log(`  puntas a ${r.distancia.toFixed(0)} m`);
for (const k of [0, 1]) {
  const punta = 'AB'[k];
  comprueba(primera[k].zonas.join() === ultima[k].zonas.join() && primera[k].zonas.length > 0, `punta ${punta}: mismas zonas con detalle en cada vuelta`);
  comprueba(ultima[k].geometrias <= primera[k].geometrias + 3, `punta ${punta}: las mallas no crecen (${primera[k].geometrias} → ${ultima[k].geometrias})`);
  // Una de más vale: la primera vez que pasa cierto coche o persona. Una fuga serían dos o más (dos vueltas)
  comprueba(ultima[k].texturas <= primera[k].texturas + 1, `punta ${punta}: las texturas no crecen (${primera[k].texturas} → ${ultima[k].texturas})`);
  const [antes, despues] = [primera, ultima].map((v) => v[k].js[0] + v[k].js[1]);
  comprueba(despues <= antes * 1.02, `punta ${punta}: la memoria de JavaScript no crece (${antes.toFixed(1)} → ${despues.toFixed(1)} MB)`);
}
if (calidad === 'bajo') comprueba(ultima[0].zonas.join() !== ultima[1].zonas.join(), 'lo de una punta se suelta en la otra');
comprueba(!errores.length, `sin errores ${errores.slice(0, 3).join(' | ')}`);
await b.close();
console.log(fallos ? `${fallos} FALLOS` : 'TODO BIEN');
process.exit(fallos ? 1 : 0);
