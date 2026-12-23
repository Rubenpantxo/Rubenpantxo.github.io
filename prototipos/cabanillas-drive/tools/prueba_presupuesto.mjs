// Presupuesto de dibujo: recorre el pueblo en cada calidad y falla si hay errores de consola, archivos que no
// llegan, o más llamadas, triángulos o memoria gráfica de los que marca tools/presupuesto.json. No mide FPS: en
// los servidores de GitHub, sin gráfica, no dicen nada. Lo demás sale igual en cualquier equipo.
// Se pasa sola en cada PR (.github/workflows/cabanillas.yml). Hace falta el servidor de desarrollo y Playwright.
// Uso: node tools/prueba_presupuesto.mjs [bajo-horizontal|bajo-vertical|intermedio|medio|alto …]  (sin nada, todas)
// (PUERTO=5180 si el servidor no está en el 5173; CANAL=chrome para usar el Chrome instalado; GPU=1, con gráfica)
import { appendFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { cuentaMemoria } from './memoria_gpu.mjs';
import { sinDibujar } from './sin_dibujar.mjs';

const requiere = createRequire(process.env.PLAYWRIGHT_RAIZ ? `${process.env.PLAYWRIGHT_RAIZ}/` : import.meta.url);
const { chromium } = requiere('playwright');
const { _descripcion, _limites, ...PRESUPUESTO } = JSON.parse(readFileSync(new URL('./presupuesto.json', import.meta.url), 'utf8'));
const pedidas = process.argv.slice(2);
const raras = pedidas.filter((c) => !PRESUPUESTO[c]);
if (raras.length) { console.error(`No está en presupuesto.json: ${raras.join(', ')}`); process.exit(2); }
const PUNTOS = 60;
const ESCALA = 0.25;        // lo que se dibuja no depende del tamaño de la ventana, solo de su proporción

// En la página: pone el coche en cada punto y cuenta un fotograma entero (con sombras y posproceso) cuando ya
// no cambia lo que se dibuja (las celdas y los edificios con detalle se rehacen poco a poco)
async function recorre(puntos) {
  const j = window.__juego;
  const R = j.renderer;
  const fotograma = () => new Promise((r) => { requestAnimationFrame(r); });
  let llamadas = 0;
  let triangulos = 0;
  const original = R.renderBufferDirect;
  R.renderBufferDirect = function dibuja(...a) {
    const { calls, triangles } = R.info.render;
    original.apply(R, a);
    llamadas += R.info.render.calls - calls;
    triangulos += R.info.render.triangles - triangles;
  };
  const cuenta = async () => { await fotograma(); llamadas = triangulos = 0; await fotograma(); return [llamadas, triangulos]; };
  const nodos = j.nodos.filter((n) => Math.hypot(n.x, n.z) < 700);
  const salida = [];
  const enPunto = async (i) => {
    const n = nodos[Math.floor((i * nodos.length) / puntos)];
    const s = i % 2 ? 1 : -1;
    j.coche.recoloca(n.x, j.mundo.terreno.alturaEn(n.x, n.z) + 1.1, n.z, n.dx * s, n.dz * s);
    const t0 = performance.now();
    let antes = [0, 0];
    let iguales = 0;
    let c;
    do {
      c = await cuenta();
      // La gente y los coches que pasan cambian algo el total
      iguales = Math.abs(c[1] - antes[1]) < 4000 ? iguales + 1 : 0;
      antes = c;
    } while ((iguales < 4 || performance.now() - t0 < 700) && performance.now() - t0 < 12000);
    return { i, x: Math.round(n.x), z: Math.round(n.z), llamadas: c[0], miles: Math.round(c[1] / 1000), geometriasMB: window.__memoriaGpu().buferesMB };
  };
  for (let i = 0; i < puntos; i++) salida.push(await enPunto(i));
  // Los ocho peores, otra vez: el máximo depende de que la gente y los coches de la zona hayan acabado de llegar
  for (const { i } of [...salida].sort((a, b) => b.miles - a.miles).slice(0, 8)) {
    const q = await enPunto(i);
    if (q.miles > salida[i].miles) salida[i] = q;
  }
  R.renderBufferDirect = original;
  return { puntos: salida, memoria: window.__memoriaGpu(), calidad: (await import('/src/config/calidad.js')).CALIDAD.nivel };
}

async function mide(nombre) {
  const L = PRESUPUESTO[nombre];
  const [ancho, alto] = L.ventana.map((v) => Math.round(v * ESCALA));
  const b = await chromium.launch({ channel: process.env.CANAL, args: process.env.GPU === '1' ? ['--ignore-gpu-blocklist']
    : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const p = await (await b.newContext({ viewport: { width: ancho, height: alto },
      ...(L.movil ? { isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Mobile Safari/537.36' } : {}) })).newPage();
    const errores = [];
    p.on('pageerror', (e) => errores.push(e.message));
    // Los .shz solo existen en la versión compilada: el servidor de desarrollo contesta otra cosa y se lee el original
    p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
    p.on('response', (r) => { if (r.status() >= 400 && !/\.shz|favicon/.test(r.url())) errores.push(`${r.status()} ${r.url()}`); });
    await p.addInitScript(cuentaMemoria);
    // El mismo azar siempre (peatones y demás), para que dos pasadas se parezcan
    await p.addInitScript(() => {
      let a = 7;
      Math.random = () => {
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    });
    const t0 = Date.now();
    await p.goto(`http://localhost:${process.env.PUERTO ?? '5173'}/?salto=0&personaje=0&calidad=${L.calidad}`);
    await p.waitForFunction(() => window.__juego && !document.getElementById('jugar-calle').hidden, null, { timeout: 300000 });
    await p.evaluate(() => document.getElementById('jugar-calle').click());
    await p.waitForTimeout(1500);
    const t1 = Date.now();
    await p.evaluate(sinDibujar);        // ya se ha dibujado de verdad, y comprobado los sombreadores, al cargar
    const r = await p.evaluate(recorre, PUNTOS);
    const peor = (k) => r.puntos.reduce((a, q) => (q[k] > a[k] ? q : a));
    const mediana = (k) => r.puntos.map((q) => q[k]).sort((a, q) => a - q)[PUNTOS / 2];
    const sitio = (q) => `en ${q.x}, ${q.z}`;
    const filas = [
      ['Llamadas de dibujo', peor('llamadas').llamadas, L.llamadas, sitio(peor('llamadas'))],
      ['Triángulos, máximo (miles)', peor('miles').miles, L.milesTriangulos, sitio(peor('miles'))],
      ['Triángulos, mediana (miles)', mediana('miles'), L.milesTriangulosMediana, ''],
      ['Texturas (MB)', r.memoria.texturasMB, L.texturasMB, ''],
      // Sube y baja según se rehacen las celdas: la mediana del recorrido, no la de un instante
      ['Geometrías, mediana (MB)', mediana('geometriasMB'), L.geometriasMedianaMB, ''],
      ['Errores', errores.length, 0, errores.slice(0, 5).join(' | ').slice(0, 500)],
    ];
    if (r.calidad !== L.calidad) filas.push([`Calidad «${r.calidad}» en vez de «${L.calidad}»`, 1, 0, '']);
    if (peor('miles').miles < 20) filas.push(['Imagen vacía: casi no se dibuja nada', 1, 0, '']);
    console.log(`\n${nombre} (carga ${Math.round((t1 - t0) / 1000)} s, recorrido ${Math.round((Date.now() - t1) / 1000)} s)`);
    for (const [que, valor, limite, donde] of filas) {
      console.log(`  ${valor <= limite ? 'bien ' : 'FALLO'}  ${que}: ${valor} de ${limite}${donde ? ` (${donde})` : ''}`);
    }
    return filas.map((f) => ({ nombre, que: f[0], valor: f[1], limite: f[2], donde: f[3], bien: f[1] <= f[2] }));
  } finally {
    await b.close();
  }
}

const todo = [];
for (const nombre of pedidas.length ? pedidas : Object.keys(PRESUPUESTO)) todo.push(...await mide(nombre));
const fallos = todo.filter((f) => !f.bien);
// En GitHub: tabla en el resumen del PR y cada fallo como aviso
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Presupuesto de Cabanillas Drive\n\n| Calidad | Qué | Medido | Límite | |\n|---|---|---|---|---|\n${
    todo.map((f) => `| ${f.nombre} | ${f.que} | ${f.valor} | ${f.limite} | ${f.bien ? '✅' : '❌'} ${f.donde.replaceAll('|', '/')} |`).join('\n')}\n\n`);
  for (const f of fallos) console.log(`::error title=Presupuesto ${f.nombre}::${f.que}: ${f.valor} (límite ${f.limite}) ${f.donde}`);
}
console.log(fallos.length ? `\n${fallos.length} FALLOS` : '\nTODO BIEN');
process.exit(fallos.length ? 1 : 0);
