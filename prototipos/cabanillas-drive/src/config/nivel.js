// Qué calidad usa este aparato. Por orden:
//   1. ?calidad=bajo|intermedio|medio|alto en la dirección (no se guarda: enlaces y pruebas)
//   2. la elegida a mano en el juego, que manda siempre
//   3. la automática: la primera vez se mide la potencia (unas décimas de segundo) y se apunta; si luego
//      el juego no llega a los FPS, src/juego/gobierno.js la baja para la próxima vez
// Módulo sin dependencias: lo usa calidad.js antes de que cargue nada.
export const ORDEN = ['bajo', 'intermedio', 'medio', 'alto'];
export const NOMBRES = { bajo: 'Baja', intermedio: 'Intermedia', medio: 'Media', alto: 'Alta' };

const CLAVE = 'cabanillas.calidad';
const VERSION = 1;             // subirla obliga a medir otra vez (si cambia lo que cuesta cada calidad)

// Lo que cuesta un fotograma de cada calidad en el PC de referencia (Radeon RX 6700 XT, Ryzen 9
// 3900X; 12 sitios del pueblo a 1920 × 1080, percentil 90, 23-12-2026), y lo que da allí la medida de
// potencia. De ahí sale lo que costaría en este aparato
export const REFERENCIA = {
  gpu: 9.3, cpu: 116,
  msGpuPorMpx: { bajo: 0.4, intermedio: 0.43, medio: 1.0, alto: 1.65 },
  msCpu: { bajo: 2.5, intermedio: 2.7, medio: 4.4, alto: 5.7 },
};
const PRESUPUESTO_MS = 13;     // de los 16,7 de 60 FPS: queda margen para los sitios más cargados
const POR_SOFTWARE = /swiftshader|llvmpipe|softpipe|basic render|software/i;

function lee() {
  try { return JSON.parse(localStorage.getItem(CLAVE) ?? '{}') ?? {}; } catch { return {}; }
}
function guarda(datos) {
  try { localStorage.setItem(CLAVE, JSON.stringify(datos)); return true; } catch { return false; }
}

const SOMBREADOR = `#version 300 es
precision highp float;
uniform sampler2D t; uniform float s; out vec4 c;
void main() {
  vec2 p = gl_FragCoord.xy / 512.0 + s; vec3 a = vec3(0.0);
  for (int i = 0; i < 24; i++) {
    vec3 m = texture(t, p).rgb;
    a = a * 0.9 + m * dot(normalize(m + 0.1), vec3(0.3, 0.6, 0.1));
    p = p * 1.07 + m.xy * 0.13;
  }
  c = vec4(a, 0.02);
}`;

// Potencia de la gráfica: millones de píxeles del sombreador de prueba por milisegundo
function midePotenciaGpu() {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 512;
  const gl = lienzo.getContext('webgl2', { antialias: false, depth: false });
  if (!gl) return null;
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const nombre = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    if (POR_SOFTWARE.test(nombre)) return { nombre, potencia: 0 };
    const programa = gl.createProgram();
    for (const [tipo, codigo] of [[gl.VERTEX_SHADER, `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }`], [gl.FRAGMENT_SHADER, SOMBREADOR]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, codigo);
      gl.compileShader(s);
      gl.attachShader(programa, s);
    }
    gl.linkProgram(programa);
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return { nombre, potencia: null };
    gl.useProgram(programa);
    const ruido = new Uint8Array(256 * 256 * 4);
    for (let i = 0, x = 7; i < ruido.length; i++) { x = (x * 1103515245 + 12345) & 0x7fffffff; ruido[i] = x >> 16; }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, ruido);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const s = gl.getUniformLocation(programa, 's');
    const pixel = new Uint8Array(4);
    // Leer un píxel obliga a esperar a que la gráfica acabe
    const tanda = (n) => {
      const t0 = performance.now();
      for (let i = 0; i < n; i++) { gl.uniform1f(s, i * 0.01); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      return performance.now() - t0;
    };
    tanda(1);                                   // compila
    // Se dobla hasta que una tanda tarde lo bastante, que de paso saca a la gráfica del reposo
    const limite = performance.now() + 250;
    let n = 1;
    let ms = tanda(n);
    while (ms < 12 && n < 4096 && performance.now() < limite) { n *= 2; ms = tanda(n); }
    for (let i = 0; i < 3 && performance.now() < limite; i++) ms = Math.min(ms, tanda(n));
    return { nombre, potencia: (n * 512 * 512) / 1e6 / Math.max(ms, 0.1) };
  } finally {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

// Potencia del procesador: miles de vueltas por milisegundo de un cálculo parecido al del juego
function midePotenciaCpu() {
  const m = new Float64Array(4096);
  let mejor = Infinity;
  for (let r = 0; r < 6; r++) {
    const t0 = performance.now();
    for (let v = 0; v < 150; v++) for (let i = 1; i < m.length; i++) m[i] = Math.sqrt(m[i - 1] * 0.5 + i) + m[(i * 7) & 4095] * 0.25;
    mejor = Math.min(mejor, performance.now() - t0);
  }
  return (150 * 4096) / 1000 / Math.max(mejor, 0.05);
}

const esTactil = () => matchMedia('(pointer: coarse)').matches;
const esMovil = () => esTactil() && Math.min(screen.width, screen.height) < 820;

// Calidad para una potencia dada. «mpx»: millones de píxeles que dibujaría cada calidad
export function calidadPara({ gpu, cpu, mpx, movil = false, tactil = false, memoriaGB = 8, nombre = '' }) {
  // Sin medida, con la gráfica simulada por el procesador o con PowerVR (falla con las sombras), la baja
  if (!gpu || !cpu || POR_SOFTWARE.test(nombre) || /PowerVR/i.test(nombre)) return { nivel: 'bajo', costes: {} };
  // «media» y «alta» cargan texturas que no caben en la memoria de un móvil
  const tope = memoriaGB <= 2 ? 'bajo' : movil || memoriaGB <= 4 ? 'intermedio' : tactil ? 'medio' : 'alto';
  const costes = {};
  let nivel = 'bajo';
  for (const q of ORDEN.slice(0, ORDEN.indexOf(tope) + 1)) {
    const msGpu = REFERENCIA.msGpuPorMpx[q] * mpx[q] * (REFERENCIA.gpu / gpu);
    const msCpu = REFERENCIA.msCpu[q] * (REFERENCIA.cpu / cpu);
    costes[q] = { gpu: Math.round(msGpu * 10) / 10, cpu: Math.round(msCpu * 10) / 10 };
    if (Math.max(msGpu, msCpu) <= PRESUPUESTO_MS) nivel = q;
  }
  return { nivel, costes };
}

function mide(niveles) {
  const g = midePotenciaGpu();
  const cpu = midePotenciaCpu();
  const mpx = Object.fromEntries(ORDEN.map((q) => {
    const r = Math.min(devicePixelRatio || 1, niveles[q].pixelRatioMax);
    // La ventana puede crecer: se cuenta al menos media pantalla
    return [q, Math.max(innerWidth * innerHeight, screen.width * screen.height * 0.5) * r * r / 1e6];
  }));
  const medida = { gpu: g?.potencia ?? null, cpu, mpx, movil: esMovil(), tactil: esTactil(), memoriaGB: navigator.deviceMemory ?? 8, nombre: g?.nombre ?? '' };
  return { ...medida, ...calidadPara(medida) };
}

// { nivel, origen: 'direccion' | 'mano' | 'auto', medida }
export function eligeNivel(niveles) {
  const pedido = new URLSearchParams(location.search).get('calidad');
  if (ORDEN.includes(pedido)) return { nivel: pedido, origen: 'direccion' };
  const guardado = lee();
  if (ORDEN.includes(guardado.mano)) return { nivel: guardado.mano, origen: 'mano' };
  const auto = guardado.auto;
  if (auto?.version === VERSION && ORDEN.includes(auto.nivel)) return { nivel: auto.nivel, origen: 'auto', medida: auto.medida };
  let medida;
  try { medida = mide(niveles); } catch (error) {
    console.warn('[calidad] no se pudo medir la potencia', error);
    medida = { nivel: esTactil() ? 'bajo' : 'medio' };
  }
  guarda({ auto: { version: VERSION, nivel: medida.nivel, medida } });
  return { nivel: medida.nivel, origen: 'auto', medida };
}

// Elegida en el juego: una calidad, o 'auto' para volver a medir. Recarga la página
export function ponCalidad(valor) {
  const p = new URLSearchParams(location.search);
  p.delete('calidad');
  const guardada = guarda(valor === 'auto' ? {} : { ...lee(), mano: valor });
  if (!guardada && valor !== 'auto') p.set('calidad', valor);       // sin almacenamiento, en la dirección
  const consulta = p.toString();
  if (consulta === location.search.replace(/^\?/, '')) location.reload();
  else location.search = consulta;
}

// La automática se queda un nivel por debajo a partir de la próxima carga. Devuelve cuál, o null
export function bajaAutomatica(desde) {
  const nivel = ORDEN[ORDEN.indexOf(desde) - 1];
  if (!nivel) return null;
  const datos = lee();
  if (datos.mano || !guarda({ ...datos, auto: { ...datos.auto, version: VERSION, nivel, bajada: true } })) return null;
  return nivel;
}
