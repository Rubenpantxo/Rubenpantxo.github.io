// Prueba de la elección de calidad (src/config/nivel.js) y de cómo se mantienen los FPS (src/juego/gobierno.js):
//   1. Qué calidad toca según la potencia medida (aparatos simulados)
//   2. El gobierno: baja resolución, alivia y avisa; no oscila; con la calidad a mano no la cambia
//   3. En el navegador: la automática se mide y se guarda, la elegida a mano manda, la dirección manda más,
//      y si no llega a los FPS la próxima carga empieza un nivel por debajo
// Hace falta el servidor de desarrollo y Playwright (PUERTO=5173, CANAL=chrome). Uso: node tools/prueba_calidad.mjs
import { createRequire } from 'node:module';
import { REFERENCIA, calidadPara } from '../src/config/nivel.js';
import { creaGobierno } from '../src/juego/gobierno.js';
const requiere = createRequire(process.env.PLAYWRIGHT_RAIZ ? `${process.env.PLAYWRIGHT_RAIZ}/` : import.meta.url);
const { chromium } = requiere('playwright');
let fallos = 0;
const comprueba = (ok, texto) => { console.log(`  ${ok ? 'bien ' : 'FALLO'}  ${texto}`); if (!ok) fallos++; };

console.log('1. Calidad según la potencia');
const fullHd = { bajo: 2.07, intermedio: 2.07, medio: 2.07, alto: 2.07 };
const telefono = { bajo: 0.34, intermedio: 0.77, medio: 0.53, alto: 0.77 };
const G = REFERENCIA.gpu; const C = REFERENCIA.cpu;
for (const [nombre, datos, esperado] of [
  ['PC de referencia', { gpu: G, cpu: C, mpx: fullHd }, ['alto']],
  ['gráfica integrada 7 veces más lenta', { gpu: G / 7, cpu: C / 1.3, mpx: fullHd }, ['intermedio', 'medio']],
  ['gráfica integrada 32 veces más lenta', { gpu: G / 32, cpu: C / 2, mpx: fullHd }, ['bajo']],
  ['buena gráfica y procesador 4 veces más lento', { gpu: G, cpu: C / 4, mpx: fullHd }, ['intermedio']],
  ['sin gráfica (por software)', { gpu: G, cpu: C, mpx: fullHd, nombre: 'Google SwiftShader' }, ['bajo']],
  ['móvil muy potente', { gpu: G, cpu: C, mpx: telefono, movil: true, tactil: true }, ['intermedio']],
  ['móvil modesto', { gpu: G / 60, cpu: C / 9, mpx: telefono, movil: true, tactil: true }, ['bajo']],
  ['móvil PowerVR', { gpu: G / 5, cpu: C / 2, mpx: telefono, movil: true, tactil: true, nombre: 'PowerVR D-Series' }, ['bajo']],
  ['PC con 4 GB de memoria', { gpu: G, cpu: C, mpx: fullHd, memoriaGB: 4 }, ['intermedio']],
]) {
  const r = calidadPara(datos);
  comprueba(esperado.includes(r.nivel), `${nombre}: ${r.nivel}`);
}

console.log('2. Mantener los FPS');
// «rinde(resolución, alivios)» → FPS del aparato simulado
const simula = (rinde, segundos, opciones = {}) => {
  const h = { cambios: 0, alivios: 0, avisos: 0 };
  const g = creaGobierno({ objetivoFps: 45, minimo: 0.7, maximo: 1, automatica: true,
    alivios: [() => { h.alivios++; }], ponResolucion: () => { h.cambios++; }, alNoLlegar: () => { h.avisos++; }, ...opciones });
  for (let t = 0; t < segundos;) { const dt = 1 / rinde(g.proporcion, h.alivios); g.paso(dt); t += dt; }
  return { ...h, resolucion: g.proporcion };
};
let r = simula(() => 60, 120);
comprueba(r.cambios === 0 && r.avisos === 0, 'a 60 FPS no toca nada');
r = simula(() => 20, 120);
comprueba(Math.abs(r.resolucion - 0.7) < 1e-6 && r.alivios === 1 && r.avisos === 1, `a 20 FPS: resolución al mínimo, un alivio y un solo aviso (${JSON.stringify(r)})`);
r = simula(() => 20, 120, { automatica: false });
comprueba(Math.abs(r.resolucion - 0.7) < 1e-6 && r.alivios === 0 && r.avisos === 0, 'a 20 FPS con la calidad a mano: solo la resolución');
r = simula((p, a) => (a ? 55 : 30), 120);
comprueba(r.alivios === 1 && r.avisos === 0, 'si el alivio basta, no avisa');
r = simula((p) => (p > 0.86 ? 40 : 60), 600);
comprueba(r.cambios <= 6 && r.avisos === 0, `en el límite no oscila: ${r.cambios} cambios de resolución en 10 minutos`);
{
  let avisos = 0;
  const g = creaGobierno({ objetivoFps: 45, minimo: 1, maximo: 1, automatica: true, ponResolucion() {}, alNoLlegar() { avisos++; } });
  for (let i = 0; i < 40; i++) { for (let k = 0; k < 110; k++) g.paso(1 / 60); g.paso(1.2); }
  comprueba(avisos === 0, 'los parones sueltos no cuentan');
}

console.log('3. En el navegador');
const b = await chromium.launch({ channel: process.env.CANAL, args: ['--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 1000, height: 600 } })).newPage();
const errores = [];
p.on('pageerror', (e) => errores.push(e.message));
const raiz = `http://localhost:${process.env.PUERTO ?? '5173'}/`;
const LISTO = () => window.__juego && !document.getElementById('jugar-calle').hidden;
const lee = () => p.evaluate(async () => {
  const { CALIDAD } = await import('/src/config/calidad.js');
  const s = document.querySelector('[data-calidad]');
  return { nivel: CALIDAD.nivel, origen: CALIDAD.origen, elegida: s.value, texto: s.selectedOptions[0].textContent, guardado: JSON.parse(localStorage.getItem('cabanillas.calidad') ?? 'null') };
});
const abre = async (consulta = '') => { await p.goto(`${raiz}?salto=0&personaje=0${consulta}`); await p.waitForFunction(LISTO, null, { timeout: 90000 }); return lee(); };
const cambia = async (valor) => {
  await Promise.all([p.waitForEvent('load'), p.evaluate((v) => { const s = document.querySelector('[data-calidad]'); s.value = v; s.dispatchEvent(new Event('change')); }, valor)]);
  await p.waitForFunction(LISTO, null, { timeout: 90000 });
  return lee();
};
let e = await abre();
comprueba(e.origen === 'auto' && e.guardado.auto.nivel === e.nivel && e.elegida === 'auto', `primera vez: «${e.texto}», medida y guardada`);
e = await cambia('intermedio');
comprueba(e.nivel === 'intermedio' && e.origen === 'mano' && !p.url().includes('calidad='), 'elegida a mano: intermedia');
e = await abre();
comprueba(e.nivel === 'intermedio' && e.origen === 'mano', 'al volver a entrar sigue la elegida a mano');
e = await abre('&calidad=bajo');
comprueba(e.nivel === 'bajo' && e.origen === 'direccion' && e.guardado.mano === 'intermedio', '?calidad=bajo manda, sin cambiar lo guardado');
e = await cambia('auto');
comprueba(e.origen === 'auto' && !e.guardado.mano, `de vuelta a la automática: ${e.nivel}`);
// Un aparato que no llega: fotogramas de más de 50 ms hasta que avisa
await p.evaluate(() => localStorage.setItem('cabanillas.calidad', JSON.stringify({ auto: { version: 1, nivel: 'medio' } })));
await abre();
await p.evaluate(() => { document.getElementById('jugar-calle').click(); const freno = () => { const t = performance.now(); while (performance.now() - t < 60); requestAnimationFrame(freno); }; freno(); });
await p.waitForFunction(() => JSON.parse(localStorage.getItem('cabanillas.calidad')).auto.bajada, null, { timeout: 60000 }).catch(() => {});
e = await lee();
comprueba(e.nivel === 'medio' && e.guardado.auto.nivel === 'intermedio', 'a menos de 20 FPS en «media»: apunta «intermedia» para la próxima, sin recargar');
e = await abre();
comprueba(e.nivel === 'intermedio' && e.origen === 'auto', 'la siguiente carga empieza en «intermedia»');
comprueba(errores.length === 0, `sin errores${errores.length ? `: ${errores.join(' | ')}` : ''}`);
await b.close();
console.log(fallos ? `\n${fallos} FALLOS` : '\nTODO BIEN');
process.exit(fallos ? 1 : 0);
