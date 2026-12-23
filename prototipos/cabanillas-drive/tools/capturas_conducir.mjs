// Capturas de las pestañas «Teclado» y «Táctil» de la pantalla de Controles: conduciendo, en el ordenador
// (1280 × 720) y en el móvil en horizontal (1266 × 585). Las guarda en public/ui/ (webp) y escribe dónde
// poner cada número de la leyenda (en % de la imagen), para copiarlo a index.html.
// Hace falta el servidor de desarrollo (npm run dev), Playwright y Python con Pillow.
// Uso: node tools/capturas_conducir.mjs [calidad]
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const requiere = createRequire(process.env.PLAYWRIGHT_RAIZ ? `${process.env.PLAYWRIGHT_RAIZ}/` : import.meta.url);
const { chromium } = requiere('playwright');
const calidad = process.argv[2] ?? 'medio';
const tmp = mkdtempSync(join(tmpdir(), 'capturas-'));
const args = process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist']
  : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const b = await chromium.launch({ channel: process.env.CANAL, args });
const VISTAS = [
  { nombre: 'teclado', contexto: { viewport: { width: 1280, height: 720 } }, marcas: ['#boton-menu', '#minimapa', '#velocimetro'] },
  { nombre: 'tactil', contexto: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true },
    marcas: ['#boton-menu', '#minimapa', '.joystick-base', '[data-pulsar="bajar"]', '[data-pulsar="camara"]', '#velocimetro',
      '[data-mantener="freno"]', '[data-mantener="acelerador"]'] },
];
for (const v of VISTAS) {
  const p = await (await b.newContext(v.contexto)).newPage();
  await p.goto(`http://localhost:${process.env.PUERTO ?? '5173'}/?salto=0&personaje=0&calidad=${calidad}&trafico=0`);
  await p.waitForFunction(() => window.__juego && !document.getElementById('jugar').hidden, null, { timeout: 300000 });
  await p.evaluate(() => { document.documentElement.dataset.joystick = 'fijo'; document.getElementById('jugar').click(); });
  // Con el coche ya quieto y sin el aviso del principio
  await p.waitForTimeout(8000);
  const png = join(tmp, `${v.nombre}.png`);
  await p.screenshot({ path: png, timeout: 120000 });
  console.log(v.nombre, await p.evaluate((sels) => sels.map((s, i) => {
    const r = document.querySelector(s).getBoundingClientRect();
    return `${i + 1} ${s}: left: ${((r.left + r.right) / 2 / innerWidth * 100).toFixed(1)}%; top: ${(r.bottom / innerHeight * 100).toFixed(1)}%`;
  }), v.marcas));
  execFileSync(process.env.PYTHON ?? 'python', ['-c', 'import sys; from PIL import Image; Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2], quality=80, method=6)',
    png, `public/ui/controles_${v.nombre}.webp`]);
}
await b.close();
