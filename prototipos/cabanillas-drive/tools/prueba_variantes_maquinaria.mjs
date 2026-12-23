// Comprueba en navegador el catálogo de maquinaria, la selección dinámica y el traslado de aperos. Los tractores y
// las cosechadoras se cogen a pie en el patio de la COPE; con uno en el aro, el menú deja cambiar a otro modelo.
// Uso: node tools/prueba_variantes_maquinaria.mjs [bajo|medio|alto]
import { createRequire } from 'node:module';
import { sinDibujar } from './sin_dibujar.mjs';
const requiere = createRequire(process.env.PLAYWRIGHT_RAIZ ? `${process.env.PLAYWRIGHT_RAIZ}/` : import.meta.url);
const { chromium } = requiere('playwright');
const calidad = process.argv[2] ?? 'bajo';
const puerto = process.env.PUERTO ?? '5173';
const b = await chromium.launch({ channel: process.env.CANAL, args: process.env.GPU === '1' ? ['--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1100, height: 620 } });
const errores = [];
p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
p.on('pageerror', (e) => errores.push(`PAGEERROR ${e.message}`));
const fotogramas = (n = 8) => p.evaluate((k) => new Promise((r) => {
  let i = 0; const f = () => (++i >= k ? r() : requestAnimationFrame(f)); requestAnimationFrame(f);
}), n);
const exige = (condicion, mensaje) => { if (!condicion) throw new Error(mensaje); console.log(`  bien  ${mensaje}`); };
const pulsa = async (texto) => {
  const pulsado = await p.evaluate((t) => {
    const b = [...document.querySelectorAll('#menu-cope button')].find((x) => x.textContent.includes(t));
    if (!b) return false;
    b.click();
    return true;
  }, texto);
  exige(pulsado, `aparece la opción «${texto}»`);
  await fotogramas();
};

try {
  await p.goto(`http://localhost:${puerto}/?calidad=${calidad}&personaje=0&hora=dia&debug=1&agricultura`);
  await p.waitForFunction(() => window.__juego && !document.getElementById('jugar').hidden, null, { timeout: 300000 });
  await p.evaluate(() => document.getElementById('jugar').click());
  await p.waitForFunction(() => window.__juego.agricultura, null, { timeout: 120000 });
  // Sin gráfica no se dibuja: con el patio lleno de máquinas, cada fotograma tarda segundos
  if (process.env.GPU !== '1') await p.evaluate(sinDibujar);

  // A pie junto a una máquina del patio, y subir
  const sube = async (id) => {
    await p.evaluate((i) => {
      const j = window.__juego; const m = j.agricultura;
      const v = m.tractores[i] ?? m.cosechadoras[i].maquina;
      if (!j.aPie) j.bajarse();
      const q = v.estado().posicion;
      j.ponAPie(q.x + v.info.ancho / 2 + 1, q.z, 0);
      j.subirse();
    }, id);
    await fotogramas();
  };
  const menu = async () => {
    await p.evaluate(() => window.__juego.agricultura.entra());
    return p.evaluate(() => [...document.querySelectorAll('#menu-cope button')].map((x) => x.textContent));
  };
  // Lejos del patio, para que nada estorbe al bajarse
  await p.evaluate(() => { const j = window.__juego; j.coche.recoloca(-291, j.mundo.terreno.alturaEn(-291, 6) + 1.2, 6, 0, -1); });
  await fotogramas();

  await sube('tractor');
  let catalogo = await menu();
  for (const nombre of ['Fendt 516 Vario', 'John Deere 6R 250', 'New Holland T7.300', 'Case IH Magnum 400']) {
    exige(catalogo.some((x) => x.includes(`Cambiar a ${nombre}`)), `el menú ofrece ${nombre}`);
  }
  await p.evaluate(() => { document.getElementById('menu-cope').hidden = true; });
  await p.evaluate(() => window.__juego.agricultura.dejaTractor());
  await fotogramas();

  await sube('tractor_fendt_516');
  await menu();
  await pulsa('Enganchar Cultivador');
  let estado = await p.evaluate(() => {
    const j = window.__juego; const m = j.agricultura;
    return { modelo: m.tractor.config.modelo, activo: j.coche === m.tractor, apero: m.enganche.apero?.id };
  });
  exige(estado.modelo === 'tractor_fendt_516' && estado.activo && estado.apero === 'cultivador',
    'se sube al Fendt y le engancha el cultivador');

  await p.evaluate(() => { window.__engancheFendt = window.__juego.agricultura.enganche; });
  await p.evaluate(() => window.__juego.agricultura.entra());
  await pulsa('Cambiar a Case IH Magnum 400');
  estado = await p.evaluate(() => {
    const j = window.__juego; const m = j.agricultura;
    return { modelo: m.tractor.config.modelo, activo: j.coche === m.tractor, apero: m.enganche.apero?.id };
  });
  exige(estado.modelo === 'tractor_case_magnum_400' && estado.activo && estado.apero === 'cultivador',
    'cambia al Case IH conservando el apero');
  exige(await p.evaluate(() => window.__engancheFendt.apero === null), 'el apero deja de estar enlazado al tractor anterior');

  await p.evaluate(() => window.__juego.agricultura.dejaTractor());
  await fotogramas();
  await sube('cosechadora_claas_lexion7700');
  estado = await p.evaluate(() => {
    const j = window.__juego; const m = j.agricultura;
    return { modelo: m.cosechadora.maquina.config.modelo, activo: j.coche === m.cosechadora.maquina };
  });
  exige(estado.modelo === 'cosechadora_claas_lexion7700' && estado.activo, 'se sube a la CLAAS LEXION 7700');
  catalogo = await menu();
  exige(catalogo.some((x) => x.includes('Dejar la cosechadora')), 'el menú de la COPE es el de la cosechadora');
  await pulsa('Cambiar a New Holland CX7.90');
  estado = await p.evaluate(() => {
    const j = window.__juego; const m = j.agricultura;
    return { modelo: m.cosechadora.maquina.config.modelo, activo: j.coche === m.cosechadora.maquina };
  });
  exige(estado.modelo === 'cosechadora_nh_cx790' && estado.activo, 'cambia y conduce la New Holland CX7.90');
  exige(errores.length === 0, `sin errores de consola${errores.length ? `: ${errores.join(' | ')}` : ''}`);
} finally {
  await b.close();
}
