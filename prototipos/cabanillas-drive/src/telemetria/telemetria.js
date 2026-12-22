// Telemetría de rendimiento, solo con ?debug=1 (main.js la importa bajo demanda: sin el parámetro no
// se descarga ni se ejecuta). Muestra el panel de stats-gl (FPS, CPU y GPU) y publica
// window.__PERF_TELEMETRY__ para medir desde las herramientas (tools/mide_rendimiento.mjs).
import Stats from 'stats-gl';

const MAX_MUESTRAS = 20000;          // unos 2 minutos a 165 Hz; al llenarse se descartan las más viejas
const redondea = (n, d = 2) => Number(n.toFixed(d));

function estadistica(valores) {
  if (!valores.length) return null;
  const v = [...valores].sort((a, b) => a - b);
  const p = (q) => redondea(v[Math.min(v.length - 1, Math.floor(q * v.length))]);
  return { media: redondea(v.reduce((s, x) => s + x, 0) / v.length), p50: p(0.5), p95: p(0.95), p99: p(0.99), max: redondea(v[v.length - 1]) };
}

export async function creaTelemetria({ renderer, gpu, calidad }) {
  const stats = new Stats({ trackGPU: true });
  // Con el contexto (no con el renderer) se mide una sola consulta de GPU por fotograma, que abarca
  // todas las pasadas; con el renderer, stats-gl abriría una por cada render() del compositor
  await stats.init(renderer.getContext());
  stats.dom.id = 'telemetria';
  stats.dom.style.pointerEvents = 'none';       // no tapa los controles
  document.body.appendChild(stats.dom);

  const info = renderer.info;
  // Parte del fotograma que se va en el mapa de sombras
  const sombras = { llamadas: 0, triangulos: 0 };
  const dibujaSombras = renderer.shadowMap.render;
  renderer.shadowMap.render = function render(...args) {
    const { calls, triangles } = info.render;
    dibujaSombras.apply(this, args);
    sombras.llamadas += info.render.calls - calls;
    sombras.triangulos += info.render.triangles - triangles;
  };

  let muestras = [];
  let anterior = 0;
  let inicioVentana = performance.now();

  const api = {
    version: 1,
    gpu,
    calidad: calidad.nivel,
    gpuMedible: Boolean(stats.ext),              // sin EXT_disjoint_timer_query no hay tiempos de GPU
    ultimo: null,
    muestras: () => muestras.slice(),
    reinicia() { muestras = []; anterior = 0; inicioVentana = performance.now(); },
    resumen() {
      const col = (k) => muestras.map((m) => m[k]);
      const intervalos = col('fotogramaMs').filter((x) => x > 0);
      const total = intervalos.reduce((s, x) => s + x, 0);
      // La GPU contesta con retraso, a veces dos fotogramas a la vez: la media se reparte entre todos
      const gpuMs = col('gpuMs');
      return {
        segundos: redondea((performance.now() - inicioVentana) / 1000),
        fotogramas: muestras.length,
        fpsMedio: total ? redondea((intervalos.length * 1000) / total, 1) : null,
        fotogramaMs: estadistica(intervalos),
        fotogramasMasDe16ms: intervalos.filter((x) => x > 16.7).length,
        fotogramasMasDe50ms: intervalos.filter((x) => x > 50).length,
        cpuMs: estadistica(col('cpuMs')),
        gpuMs: api.gpuMedible && gpuMs.length
          ? { media: redondea(gpuMs.reduce((s, x) => s + x, 0) / gpuMs.length), ...percentilesGpu(gpuMs) } : null,
        llamadas: estadistica(col('llamadas')),
        triangulos: estadistica(col('triangulos')),
        llamadasSombras: estadistica(col('llamadasSombras')),
        triangulosSombras: estadistica(col('triangulosSombras')),
        geometrias: info.memory.geometries,
        texturas: info.memory.textures,
        programas: info.programs?.length ?? null,
        dpr: renderer.getPixelRatio(),
        lienzo: [renderer.domElement.width, renderer.domElement.height],
        heapJsMB: performance.memory ? redondea(performance.memory.usedJSHeapSize / 1048576, 1) : null,
      };
    },
  };
  function percentilesGpu(valores) {
    const { p50, p95, max } = estadistica(valores.filter((x) => x > 0)) ?? {};
    return { p50, p95, max };
  }
  window.__PERF_TELEMETRY__ = api;
  console.info(`[telemetría] activa · tiempos de GPU ${api.gpuMedible ? 'sí' : 'no disponibles'}`);

  return {
    empieza() {
      sombras.llamadas = 0;
      sombras.triangulos = 0;
      stats.begin();
    },
    termina() {
      stats.end();
      const cpuMs = stats.totalCpuDuration;     // update() lo pone a cero
      stats.update();
      const ahora = performance.now();
      const m = {
        t: ahora,
        fotogramaMs: anterior ? ahora - anterior : 0,
        cpuMs,
        gpuMs: stats.totalGpuDuration,
        llamadas: info.render.calls,
        triangulos: info.render.triangles,
        llamadasSombras: sombras.llamadas,
        triangulosSombras: sombras.triangulos,
      };
      anterior = ahora;
      api.ultimo = m;
      muestras.push(m);
      if (muestras.length > MAX_MUESTRAS) muestras.splice(0, MAX_MUESTRAS / 4);
    },
  };
}
