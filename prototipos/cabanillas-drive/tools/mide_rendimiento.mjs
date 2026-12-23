// Mide el rendimiento del juego con chrome-devtools-mcp en un Chrome con la gráfica real:
//   1. recorrido de 20 s sin traza (las cifras buenas: grabar una traza frena el juego)
//   2. el mismo recorrido grabando una traza de 20 s
//   3. desglose de llamadas y triángulos por grupo de la escena
//   4. instantánea de memoria (heap snapshot)
// El coche va sobre raíl (misma ruta y velocidad siempre, sin depender de los FPS); el tráfico, los
// peatones, la física y la cámara funcionan como en el juego.
// Hace falta el servidor de desarrollo (npm run dev).
// Uso: node tools/mide_rendimiento.mjs escritorio|movil|telefono <carpeta de salida>      (PUERTO=5173)
// telefono: un Android de verdad, con la depuración USB activada y Chrome abierto. Antes, con ADB:
//   npm run dev -- --host 127.0.0.1, adb reverse tcp:5173 tcp:5173   y   adb forward tcp:9222 localabstract:chrome_devtools_remote
// Abre su propia pestaña y la cierra al acabar; las demás no se tocan
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';

const VERSION_MCP = '1.17.0';
const SEGUNDOS = 20;
const VELOCIDAD = 12;                       // m/s (43 km/h)
const PERFILES = {
  escritorio: { calidad: 'alto', viewport: '1920x1080x1' },
  // Pantalla de un Pixel y CPU 4 veces más lenta. La gráfica sigue siendo la del PC
  movil: { calidad: 'bajo', viewport: '412x915x2.625,mobile,touch', cpu: 4,
    ua: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36' },
  // Sin emular nada: la pantalla, la CPU y la gráfica son las del teléfono
  telefono: { calidad: 'bajo', conectado: `http://127.0.0.1:${process.env.PUERTO_CHROME ?? '9222'}` },
};
const nombre = process.argv[2];
const perfil = PERFILES[nombre];
if (!perfil) { console.error('Uso: node tools/mide_rendimiento.mjs escritorio|movil|telefono <carpeta>'); process.exit(1); }
const carpeta = resolve(process.argv[3] ?? '.');
mkdirSync(carpeta, { recursive: true });
const url = `http://localhost:${process.env.PUERTO ?? '5173'}/?debug=1&salto=0&personaje=0&calidad=${perfil.calidad}`;

// --- Cliente mínimo de MCP por la entrada y salida estándar
const servidor = spawn(`npx -y chrome-devtools-mcp@${VERSION_MCP} ${perfil.conectado ? `--browserUrl=${perfil.conectado}` : '--isolated'} --memory-debugging=true --no-usage-statistics `
  + '--no-performance-crux --allow-unrestricted-paths '
  + (perfil.conectado ? '' : '--chromeArg=--disable-features=CalculateNativeWinOcclusion '
  + '--chromeArg=--disable-backgrounding-occluded-windows --chromeArg=--disable-renderer-backgrounding '
  + '--chromeArg=--window-size=1940,1200'), { shell: true, stdio: ['pipe', 'pipe', 'ignore'] });
let bufer = '';
let ultimoId = 0;
const esperas = new Map();
servidor.stdout.on('data', (d) => {
  bufer += d;
  for (let i = bufer.indexOf('\n'); i >= 0; i = bufer.indexOf('\n')) {
    const linea = bufer.slice(0, i);
    bufer = bufer.slice(i + 1);
    try { const m = JSON.parse(linea); esperas.get(m.id)?.(m); } catch { /* no es un mensaje */ }
  }
});
const pide = (method, params) => new Promise((bien, mal) => {
  const id = ++ultimoId;
  const plazo = setTimeout(() => mal(new Error(`sin respuesta a ${params.name ?? method}`)), 120000);
  esperas.set(id, (m) => { clearTimeout(plazo); bien(m); });
  servidor.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
});
let pageId;                                 // pestaña que se mide: la piden casi todas las herramientas
const SIN_PAGINA = new Set(['list_pages', 'new_page', 'get_heapsnapshot_summary']);
async function usa(name, args = {}) {
  const m = await pide('tools/call', { name, arguments: SIN_PAGINA.has(name) ? args : { pageId, ...args } });
  const texto = (m.result?.content ?? []).map((c) => c.text ?? '').join('\n');
  if (m.error || m.result?.isError) throw new Error(`${name}: ${m.error?.message ?? texto}`);
  return texto;
}
async function evalua(fn) {
  const t = await usa('evaluate_script', { function: String(fn) });
  const json = t.match(/```json\s*([\s\S]*?)```/)?.[1];
  if (json === undefined) throw new Error(`respuesta inesperada: ${t.slice(0, 300)}`);
  return json.trim() === 'undefined' ? undefined : JSON.parse(json);
}
const hora = () => new Date().toLocaleTimeString('es-ES');
const pausa = (ms) => new Promise((r) => { setTimeout(r, ms); });

// --- Código que corre en la página
// Cuenta la memoria que el juego pide a la gráfica (texturas, búferes y renderbuffers). Solo actúa al
// reservar y liberar, no en cada dibujo. No incluye lo que el navegador reserva para el lienzo
function cuentaMemoria() {
  const P = WebGL2RenderingContext.prototype;
  // Página de móvil en un ordenador: sin BC7, las texturas KTX2 pasan a BC1/BC3, que ocupan lo mismo que
  // el ETC2 de un móvil (con BC7 saldría el doble)
  if (/Android/.test(navigator.userAgent)) {
    const lista = P.getSupportedExtensions; const una = P.getExtension; const no = 'EXT_texture_compression_bptc';
    P.getSupportedExtensions = function () { return lista.call(this).filter((e) => e !== no); };
    P.getExtension = function (e) { return e === no ? null : una.call(this, e); };
  }
  const m = { texturas: new Map(), buferes: new Map(), renderbuffers: new Map() };
  const BYTES = { 0x8057: 2, 0x8058: 4, 0x8C43: 4, 0x8229: 1, 0x822B: 2, 0x8051: 3, 0x8C41: 3, 0x822D: 2, 0x822F: 4, 0x822E: 4, 0x8230: 8,
    0x881A: 8, 0x8814: 16, 0x881B: 6, 0x8C3A: 4, 0x8C3D: 4, 0x81A5: 2, 0x81A6: 4, 0x8CAC: 4, 0x88F0: 4, 0x8CAD: 8, 0x8D7C: 4,
    0x8232: 1, 0x8236: 4, 0x8D70: 16, 0x8059: 4, 0x1908: 4, 0x1907: 3, 0x1903: 1 };
  // Comprimidos, en bytes por bloque de 4 × 4: BC1, BC3, BC7, ETC2 (sin y con alfa) y ASTC 4 × 4
  const BLOQUE = { 0x83F0: 8, 0x8C4C: 8, 0x83F1: 8, 0x8C4D: 8, 0x83F3: 16, 0x8C4F: 16, 0x8E8C: 16, 0x8E8D: 16, 0x9274: 8, 0x9275: 8, 0x9278: 16, 0x9279: 16,
    0x93B0: 16, 0x93D0: 16 };
  const desconocidos = {};
  const porPixel = (f) => { if (!BYTES[f]) desconocidos[f] = (desconocidos[f] ?? 0) + 1; return BYTES[f] ?? 4; };
  const ENLACE = { 0x0DE1: 0x8069, 0x8513: 0x8514, 0x806F: 0x806A, 0x8C1A: 0x8C1D };
  const objetivo = (t) => (t >= 0x8515 && t <= 0x851A ? 0x8513 : t);
  const envuelve = (n, f) => { const o = P[n]; P[n] = function (...a) { const r = o.apply(this, a); try { f.call(this, a); } catch (e) { /* no estorba al juego */ } return r; }; };
  const textura = (gl, t) => gl.getParameter(ENLACE[objetivo(t)]);
  const nivelDe = (f, w, h) => (BLOQUE[f] ? Math.ceil(w / 4) * Math.ceil(h / 4) * BLOQUE[f] : w * h * porPixel(f));
  envuelve('texStorage2D', function ([t, niveles, f, w, h]) {
    let b = 0; for (let i = 0; i < niveles; i++) b += nivelDe(f, Math.max(1, w >> i), Math.max(1, h >> i));
    m.texturas.set(textura(this, t), { b: b * (t === 0x8513 ? 6 : 1), w, h, niveles });
  });
  envuelve('texStorage3D', function ([t, niveles, f, w, h, d]) {
    let b = 0; for (let i = 0; i < niveles; i++) b += nivelDe(f, Math.max(1, w >> i), Math.max(1, h >> i)) * (t === 0x8C1A ? d : Math.max(1, d >> i));
    m.texturas.set(textura(this, t), { b, w, h, d, niveles });
  });
  envuelve('compressedTexImage2D', function ([t, nivel, f, w, h]) {
    const tx = textura(this, t); const x = m.texturas.get(tx) ?? { b: 0 }; x.partes ??= {}; if (!nivel) { x.w = w; x.h = h; }
    x.partes[`${t}:${nivel}`] = nivelDe(f, w, h);
    x.b = Object.values(x.partes).reduce((p, q) => p + q, 0); m.texturas.set(tx, x);
  });
  envuelve('texImage2D', function (a) {
    const [t, nivel, f] = a; const s = a.length > 6 ? null : a[5];
    const w = s ? (s.videoWidth ?? s.width) : a[3]; const h = s ? (s.videoHeight ?? s.height) : a[4];
    const tx = textura(this, t); const x = m.texturas.get(tx) ?? { b: 0, partes: {} }; x.partes ??= {}; if (!nivel) { x.w = w; x.h = h; }
    x.partes[`${t}:${nivel}`] = w * h * porPixel(f);
    x.b = Object.values(x.partes).reduce((p, q) => p + q, 0); m.texturas.set(tx, x);
  });
  envuelve('deleteTexture', ([t]) => m.texturas.delete(t));
  envuelve('bufferData', function ([t, d]) {
    const e = { 0x8892: 0x8894, 0x8893: 0x8895, 0x8A11: 0x8A28, 0x88EB: 0x88ED }[t];
    if (e) m.buferes.set(this.getParameter(e), { b: typeof d === 'number' ? d : d?.byteLength ?? 0 });
  });
  envuelve('deleteBuffer', ([b]) => m.buferes.delete(b));
  envuelve('renderbufferStorage', function ([, f, w, h]) { m.renderbuffers.set(this.getParameter(0x8CA7), { b: w * h * porPixel(f) }); });
  envuelve('renderbufferStorageMultisample', function ([, n, f, w, h]) { m.renderbuffers.set(this.getParameter(0x8CA7), { b: w * h * porPixel(f) * Math.max(1, n) }); });
  envuelve('deleteRenderbuffer', ([r]) => m.renderbuffers.delete(r));
  window.__memoriaGpu = () => {
    const suma = (x) => Math.round([...x.values()].reduce((p, q) => p + q.b, 0) / 104857.6) / 10;
    const mayores = [...m.texturas.values()].sort((a, b) => b.b - a.b).slice(0, 12)
      .map((x) => ({ px: [x.w, x.h, x.d].filter(Boolean).join('x'), niveles: x.niveles ?? 1, MB: Math.round(x.b / 104857.6) / 10 }));
    return { texturasMB: suma(m.texturas), nTexturas: m.texturas.size, buferesMB: suma(m.buferes), nBuferes: m.buferes.size,
      renderbuffersMB: suma(m.renderbuffers), mayores, formatosSinTabla: desconocidos };
  };
}

// Prepara la ruta (camino más corto por las calles reales, de este a oeste del casco por el centro)
// y el raíl. window.__recorre(s) lanza el recorrido y window.__recorrido dice si ha acabado
async function preparaRuta() {
  const j = window.__juego;
  const calles = await fetch('assets/osm/calles.geojson').then((r) => r.json());
  const TIPOS = new Set(['primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street']);
  const nudos = new Map();
  const clave = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  const nudo = (p) => { const k = clave(p); if (!nudos.has(k)) nudos.set(k, { p, v: [] }); return nudos.get(k); };
  for (const f of calles.features) {
    if (!TIPOS.has(f.properties.tipo)) continue;
    const lineas = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const l of lineas) for (let i = 1; i < l.length; i++) {
      const a = nudo(l[i - 1]); const b = nudo(l[i]); const d = Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]);
      a.v.push([b, d]); b.v.push([a, d]);
    }
  }
  const cerca = (x, z) => [...nudos.values()].reduce((m, n) => (Math.hypot(n.p[0] - x, n.p[1] - z) < Math.hypot(m.p[0] - x, m.p[1] - z) ? n : m));
  function camino(o, d) {
    const dist = new Map([[o, 0]]); const prev = new Map(); const cola = new Set([o]);
    while (cola.size) {
      const n = [...cola].reduce((m, x) => (dist.get(x) < dist.get(m) ? x : m)); cola.delete(n);
      if (n === d) break;
      for (const [v, l] of n.v) if (dist.get(n) + l < (dist.get(v) ?? Infinity)) { dist.set(v, dist.get(n) + l); prev.set(v, n); cola.add(v); }
    }
    const r = []; for (let n = d; n; n = prev.get(n)) r.unshift(n.p); return r;
  }
  const centro = cerca(0, 0);
  const ida = camino(cerca(170, 0), centro); const vuelta = camino(centro, cerca(-170, 0));
  const ruta = [...ida, ...vuelta.slice(1)];
  const acumulado = [0];
  for (let i = 1; i < ruta.length; i++) acumulado.push(acumulado[i - 1] + Math.hypot(ruta[i][0] - ruta[i - 1][0], ruta[i][1] - ruta[i - 1][1]));
  const largo = acumulado.at(-1);
  const en = (s) => {
    const q = Math.min(Math.max(s, 0), largo - 0.01); let i = 1; while (acumulado[i] < q) i++;
    const t = (q - acumulado[i - 1]) / (acumulado[i] - acumulado[i - 1] || 1);
    return [ruta[i - 1][0] + (ruta[i][0] - ruta[i - 1][0]) * t, ruta[i - 1][1] + (ruta[i][1] - ruta[i - 1][1]) * t];
  };
  const alto = j.coche.estado().posicion.y - j.mundo.terreno.alturaEn(j.coche.estado().posicion.x, j.coche.estado().posicion.z);
  const pon = (s, v) => {
    const [x, z] = en(s); const [xa, za] = en(s - 3); const [xb, zb] = en(s + 3);
    const l = Math.hypot(xb - xa, zb - za) || 1; const dx = (xb - xa) / l; const dz = (zb - za) / l;
    j.coche.recoloca(x, j.mundo.terreno.alturaEn(x, z) + alto, z, dx, dz);
    j.coche.cuerpo.setLinvel({ x: dx * v, y: 0, z: dz * v }, true);
  };
  window.__ponEn = pon;
  window.__recorre = (segundos, velocidad) => {
    window.__recorrido = null; window.__PERF_TELEMETRY__.reinicia();
    const t0 = performance.now();
    const paso = () => {
      const t = (performance.now() - t0) / 1000;
      if (t >= segundos) { window.__recorrido = { ...window.__PERF_TELEMETRY__.resumen(), resolucionFinal: window.__resolucion() }; return; }
      // Al llegar al final da la vuelta
      const s = (t * velocidad) % (2 * largo); const ida1 = s <= largo;
      pon(ida1 ? s : 2 * largo - s, ida1 ? velocidad : -velocidad);
      requestAnimationFrame(paso);
    };
    paso();
  };
  pon(0, 0);
  return { largoM: Math.round(largo), puntos: ruta.length, desde: ruta[0], hasta: ruta.at(-1) };
}

// Qué aporta cada grupo de la escena: se oculta, se dibuja y se resta. En tres puntos de la ruta
async function desglosa() {
  const { escena, renderer } = window.__juego;
  const dibuja = () => { renderer.info.reset(); window.__render.render(); const r = renderer.info.render; return [r.calls, r.triangles]; };
  const suma = {}; const total = [0, 0]; const PUNTOS = [40, 170, 300];
  for (const s of PUNTOS) {
    window.__ponEn(s, 0);
    await new Promise((r) => { setTimeout(r, 2500); });
    const base = dibuja(); total[0] += base[0]; total[1] += base[1];
    const vistos = [];
    for (const h of escena.children) { if (!h.visible || h.isLight || h.isCamera) continue; vistos.push([h.name || h.type, h]); }
    for (const [n, o] of vistos) {
      o.visible = false; const x = dibuja(); o.visible = true;
      const a = suma[n] ??= [0, 0]; a[0] += base[0] - x[0]; a[1] += base[1] - x[1];
    }
  }
  // Cristales con transmisión: three dibuja toda la escena opaca otra vez para verla a través de ellos
  const conTransmision = new Set();
  escena.traverse((o) => { for (const m of [o.material].flat()) if (m?.transmission > 0) conTransmision.add(m); });
  const antes = dibuja();
  const valores = [...conTransmision].map((m) => [m, m.transmission]);
  for (const [m] of valores) m.transmission = 0;
  dibuja(); const sin = dibuja();
  for (const [m, v] of valores) m.transmission = v;
  const transmision = { materiales: valores.map(([m]) => m.name || m.type), llamadas: antes[0] - sin[0], triangulos: antes[1] - sin[1] };
  const k = PUNTOS.length;
  return { puntos: k, transmision, llamadas: Math.round(total[0] / k), triangulos: Math.round(total[1] / k),
    grupos: Object.entries(suma).map(([grupo, [c, t]]) => ({ grupo, llamadas: Math.round(c / k), triangulos: Math.round(t / k) }))
      .filter((g) => g.llamadas || g.triangulos).sort((a, b) => b.llamadas - a.llamadas) };
}

function analizaTraza(archivo) {
  const crudo = readFileSync(archivo);
  const { traceEvents: ev } = JSON.parse(archivo.endsWith('.gz') ? gunzipSync(crudo) : crudo);
  const hilos = new Map(ev.filter((e) => e.name === 'thread_name').map((e) => [`${e.pid}:${e.tid}`, e.args.name]));
  // El hilo principal de la página: el CrRendererMain con más trabajo
  const carga = new Map();
  for (const e of ev) if (e.ph === 'X' && /RunTask$/.test(e.name)) { const k = `${e.pid}:${e.tid}`; carga.set(k, (carga.get(k) ?? 0) + e.dur); }
  const principal = [...carga].filter(([k]) => hilos.get(k) === 'CrRendererMain').sort((a, b) => b[1] - a[1])[0]?.[0];
  const gpu = [...carga].filter(([k]) => hilos.get(k) === 'CrGpuMain').sort((a, b) => b[1] - a[1])[0]?.[0];
  const tareas = ev.filter((e) => e.ph === 'X' && /RunTask$/.test(e.name) && `${e.pid}:${e.tid}` === principal).map((e) => e.dur / 1000);
  const suma = (re) => Math.round(ev.filter((e) => e.ph === 'X' && re.test(e.name) && `${e.pid}:${e.tid}` === principal).reduce((s, e) => s + e.dur, 0) / 1000);
  const largas = tareas.filter((x) => x > 50);
  return { MB: Math.round(statSync(archivo).size / 104857.6) / 10, eventos: ev.length,
    hiloPrincipalMs: Math.round((carga.get(principal) ?? 0) / 1000), procesoGpuMs: Math.round((carga.get(gpu) ?? 0) / 1000),
    tareasLargas: largas.length, tareaMasLargaMs: Math.round(tareas.reduce((m, x) => Math.max(m, x), 0) * 10) / 10,
    bloqueoMs: Math.round(largas.reduce((s, x) => s + x - 50, 0)), recoleccionBasuraMs: suma(/^(MinorGC|MajorGC)$/), fotogramaJsMs: suma(/^FireAnimationFrame$/) };
}

// --- Medición
let salida = 0;
try {
  await pide('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'mide_rendimiento', version: '1' } });
  servidor.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
  if (perfil.conectado) pageId = Number((await usa('new_page', { url: 'about:blank' })).match(/^\s*(\d+):.*\[selected\]/m)?.[1]);
  else pageId = Number((await usa('list_pages')).match(/^\s*(\d+):/m)?.[1]);
  if (!pageId) throw new Error('no encuentro la pestaña que hay que medir');
  if (perfil.viewport) await usa('emulate', { viewport: perfil.viewport, ...(perfil.ua ? { userAgent: perfil.ua } : {}) });
  const t0 = Date.now();
  await usa('navigate_page', { type: 'url', url, initScript: `(${cuentaMemoria})()`, timeout: 90000 });
  for (;;) {
    // En un teléfono la página puede cambiar mientras se pregunta: se vuelve a intentar
    if (await evalua(() => Boolean(window.__juego && window.__PERF_TELEMETRY__ && !document.getElementById('jugar-calle').hidden)).catch(() => false)) break;
    if (Date.now() - t0 > 100000) throw new Error('el juego no ha terminado de cargar en 100 s');
    await pausa(500);
  }
  const cargaS = (Date.now() - t0) / 1000;
  console.log(`cargado en ${cargaS.toFixed(1)} s (servidor de desarrollo)`);
  await evalua(() => { document.getElementById('jugar-calle').click(); return true; });
  if (perfil.cpu) await usa('emulate', { viewport: perfil.viewport, userAgent: perfil.ua, cpuThrottlingRate: perfil.cpu });
  await pausa(3000);
  const ruta = await evalua(preparaRuta);
  await pausa(2000);
  const recorre = async () => {
    await evalua(`() => { window.__recorre(${SEGUNDOS}, ${VELOCIDAD}); return true; }`);
    await pausa(SEGUNDOS * 1000 + 300);
    for (let i = 0; i < 40; i++) { const r = await evalua(() => window.__recorrido); if (r) return r; await pausa(250); }
    throw new Error('el recorrido no ha terminado');
  };
  const sinTraza = await recorre();
  const memoriaGpu = await evalua(() => window.__memoriaGpu());
  await usa('take_screenshot', { filePath: resolve(carpeta, `${nombre}.png`) });
  console.log('recorrido sin traza', JSON.stringify(sinTraza));
  console.log(`${hora()} grabando la traza`);
  const archivoTraza = resolve(carpeta, `traza-${nombre}.json.gz`);
  await usa('performance_start_trace', { reload: false, autoStop: false });
  const conTraza = await recorre();
  await usa('performance_stop_trace', { filePath: archivoTraza });
  console.log(`${hora()} desglose y memoria`);
  if (perfil.cpu) await usa('emulate', { viewport: perfil.viewport, userAgent: perfil.ua, cpuThrottlingRate: 1 });   // lo que sigue no mide tiempos
  const desglose = await evalua(desglosa);
  const archivoHeap = resolve(carpeta, `heap-${nombre}.heapsnapshot`);
  await usa('take_heapsnapshot', { filePath: archivoHeap });
  const heapResumen = await usa('get_heapsnapshot_summary', { filePath: archivoHeap });
  const consola = await usa('list_console_messages', { types: ['error', 'warn'] });
  const entorno = await evalua(() => ({ gpu: window.__PERF_TELEMETRY__.gpu, gpuMedible: window.__PERF_TELEMETRY__.gpuMedible,
    calidad: window.__PERF_TELEMETRY__.calidad, navegador: navigator.userAgent, nucleos: navigator.hardwareConcurrency,
    ventana: [innerWidth, innerHeight], dprPantalla: devicePixelRatio, three: window.__THREE__ }));
  const resultado = { perfil: nombre, emulacion: perfil, url, entorno, cargaS, ruta: { ...ruta, segundos: SEGUNDOS, velocidadMs: VELOCIDAD },
    sinTraza, conTraza, traza: analizaTraza(archivoTraza), memoriaGpu, desglose,
    heap: { archivoMB: Math.round(statSync(archivoHeap).size / 104857.6) / 10, resumen: heapResumen }, consola };
  writeFileSync(resolve(carpeta, `medida-${nombre}.json`), JSON.stringify(resultado, null, 2));
  console.log(`hecho: ${resolve(carpeta, `medida-${nombre}.json`)}`);
} catch (error) {
  console.error('FALLO', error.message);
  salida = 1;
} finally {
  if (perfil.conectado && pageId) await usa('close_page').catch(() => {});
  servidor.stdin.end();                     // cierra también su Chrome
  setTimeout(() => process.exit(salida), 3000);
}
