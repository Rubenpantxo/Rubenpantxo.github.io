// El mismo recorrido en varios navegadores: calles estrechas, un sitio reconocible y el horizonte. Saca una
// captura de cada punto y falla con cualquier error de consola, archivo que no llegue (como el conversor de
// texturas, basis_transcoder.wasm), imagen en blanco o más llamadas y triángulos de los que marca AGENTS.md.
// Hace falta el servidor de desarrollo y Playwright con sus navegadores (o Chrome y Edge instalados).
// Uso: node tools/prueba_navegadores.mjs <carpeta> <chrome|msedge|chromium|firefox|webkit|moz-firefox> [bajo|medio|alto]
// moz-firefox es el Firefox normal (en FIREFOX, la ruta de firefox.exe si no está instalado).
// Firefox y WebKit de Playwright no son los de la calle: valen para errores y aspecto, no para tiempos.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const requiere = createRequire(process.env.PLAYWRIGHT_RAIZ ? `${process.env.PLAYWRIGHT_RAIZ}/` : import.meta.url);
const playwright = requiere('playwright');
const [, , carpeta, navegador = 'chrome', calidad = 'bajo'] = process.argv;
if (!carpeta) { console.error('Falta la carpeta de las capturas'); process.exit(2); }
mkdirSync(carpeta, { recursive: true });
const LIMITES = { bajo: { llamadas: 100, triangulos: 350_000 }, alto: { llamadas: 250, triangulos: null } }[calidad] ?? {};
// Se pone el coche en el nodo de calle más cercano a cada punto
const PUNTOS = [
  { nombre: 'calle', x: 120, z: 2 },
  { nombre: 'centro', x: 0, z: 0 },
  { nombre: 'iglesia', x: 109, z: 235 },
  { nombre: 'horizonte', x: -170, z: 13, altura: 60 },
];

const deGoogle = ['chrome', 'msedge', 'chromium'].includes(navegador);
const deMozilla = navegador === 'moz-firefox';
const motor = playwright[deGoogle ? 'chromium' : deMozilla ? 'firefox' : navegador];
const b = await motor.launch(deGoogle
  ? { channel: navegador === 'chromium' ? undefined : navegador, args: ['--ignore-gpu-blocklist', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] }
  : deMozilla ? { channel: navegador, executablePath: process.env.FIREFOX } : {});
const movil = calidad === 'bajo';
const p = await (await b.newContext({ viewport: movil ? { width: 412, height: 915 } : { width: 1280, height: 720 }, hasTouch: movil })).newPage();
const errores = [];
p.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location()?.url ?? '')) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push(`PAGEERROR ${e.message}`));
p.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errores.push(`${r.status()} ${r.url()}`); });
let fallos = 0;
const comprueba = (ok, texto) => { console.log(`  ${ok ? 'bien ' : 'FALLO'}  ${texto}`); if (!ok) fallos++; };

try {
  const t0 = Date.now();
  await p.goto(`http://localhost:${process.env.PUERTO ?? '5173'}/?salto=0&personaje=0&calidad=${calidad}`);
  await p.waitForFunction(() => window.__juego && !document.getElementById('jugar-calle').hidden, null, { timeout: 240000 });
  await p.evaluate(() => document.getElementById('jugar-calle').click());
  const quien = await p.evaluate(() => {
    const gl = window.__juego.renderer.getContext();
    const e = gl.getExtension('WEBGL_debug_renderer_info');
    return gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  });
  console.log(`${navegador} ${b.version()} · ${calidad} · carga ${((Date.now() - t0) / 1000).toFixed(1)} s · ${quien}`);
  // Sin WEBGL_multi_draw (Firefox) cada pieza de un lote cuenta como una llamada: se avisa y no se aplica el límite
  const agrupa = await p.evaluate(() => Boolean(window.__juego.renderer.getContext().getExtension('WEBGL_multi_draw')));
  if (!agrupa) console.log('  aviso  sin WEBGL_multi_draw: las llamadas no se comparan con el límite');
  await p.waitForTimeout(3000);
  for (const punto of PUNTOS) {
    const r = await p.evaluate(async ({ x, z, altura }) => {
      const j = window.__juego;
      j.colocaEn(j.nodos.reduce((m, n) => (Math.hypot(n.x - x, n.z - z) < Math.hypot(m.x - x, m.z - z) ? n : m)));
      await new Promise((sigue) => { setTimeout(sigue, 3500); });
      const { renderer, camara } = j;
      const antes = camara.position.clone();
      if (altura) { camara.position.y += altura; camara.updateMatrixWorld(); }
      renderer.info.reset();
      window.__render.render();
      const imagen = renderer.domElement.toDataURL('image/jpeg', 0.85);     // en el mismo turno que el dibujo
      const { calls, triangles } = renderer.info.render;
      camara.position.copy(antes);
      // Cuántos colores distintos hay: una imagen en blanco o negra tiene uno
      const foto = new Image();
      foto.src = imagen;
      await foto.decode();
      const g = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }).getContext('2d');
      g.drawImage(foto, 0, 0, 64, 64);
      const d = g.getImageData(0, 0, 64, 64).data;
      const colores = new Set();
      for (let i = 0; i < d.length; i += 4) colores.add((d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | d[i + 2] >> 4);
      return { imagen, calls, triangles, colores: colores.size };
    }, punto);
    writeFileSync(join(carpeta, `${navegador}-${calidad}-${punto.nombre}.jpg`), Buffer.from(r.imagen.split(',')[1], 'base64'));
    const dentro = (!agrupa || r.calls <= (LIMITES.llamadas ?? Infinity)) && r.triangles <= (LIMITES.triangulos ?? Infinity);
    comprueba(r.colores > 40, `${punto.nombre}: se ve (${r.colores} colores)`);
    comprueba(dentro || Boolean(punto.altura), `${punto.nombre}: ${r.calls} llamadas, ${r.triangles} triángulos`);
  }
} catch (error) { comprueba(false, error.message); }
comprueba(!errores.length, `sin errores ${[...new Set(errores)].slice(0, 5).join(' | ')}`);
await b.close();
console.log(fallos ? `${fallos} FALLOS` : 'TODO BIEN');
process.exit(fallos ? 1 : 0);
