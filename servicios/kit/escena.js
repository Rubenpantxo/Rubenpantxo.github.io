/**
 * ESCENA 3D COMÚN DE LAS DEMOS
 *
 * Núcleo WebGL compartido por todas las demos de negocio:
 * - renderer ACES Filmic, cámara y entorno de reflejos de estudio (RoomEnvironment)
 * - render bajo demanda con pausa fuera de viewport y pestaña oculta
 * - resolución adaptativa ante caídas de rendimiento
 * - puente de tokens de diseño (--sd-* con respaldo --k-*) reactivo a cambios de tema/sector
 * - luz de estudio reactiva al cursor sincronizada con las variables CSS --mx / --my del marco
 * - limpieza completa de listeners y recursos GPU al destruir
 */
import * as THREE from '../../js/vendor/three/three.module.min.js';
import { RoomEnvironment } from '../../js/vendor/three/addons/RoomEnvironment.js';

export { THREE };

export const movimientoReducido = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- colores del sistema de diseño (--sd-* con fallback --k-*) ---------- */
const TOKENS = {
  fondo: ['--sd-bg', '--k-bg', '#0A0A0C'],
  superficie: ['--sd-surface', '--k-surface', '#15171C'],
  superficie2: ['--sd-surface-2', '--k-surface-2', '#1C1F26'],
  tinta: ['--sd-ink', '--k-ink', '#F4F1EA'],
  apagado: ['--sd-muted', '--k-muted', '#8E93A0'],
  acento: ['--sd-accent', '--k-sector-accent', '--k-accent', '#E4FF4E'],
  acentoFuerte: ['--sd-accent-strong', '--sd-accent', '--k-accent', '#E4FF4E'],
  acento2: ['--sd-accent-2', '--k-accent-2', '#7DA2FF'],
  linea: ['--sd-line', '--k-line', '#2A2D35'],
  ok: ['--sd-ok', '--k-ok', '#3AD684'],
  aviso: ['--sd-warn', '--k-warn', '#F5B438'],
  peligro: ['--sd-danger', '--k-danger', '#FF5449'],
  sobreAcento: ['--sd-on-accent', '--k-on-accent', '#0A0A0C'],
  sectorAcento: ['--k-sector-accent', '--sd-accent', '--k-accent', '#E4FF4E']
};

let sonda = null;
function construirCadenaVar(lista) {
  let acc = lista[lista.length - 1];
  for (let i = lista.length - 2; i >= 0; i--) {
    acc = `var(${lista[i]}, ${acc})`;
  }
  return acc;
}

function resolver(variables) {
  if (!sonda) {
    sonda = document.createElement('i');
    sonda.setAttribute('aria-hidden', 'true');
    sonda.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    document.body.appendChild(sonda);
  }
  sonda.style.color = Array.isArray(variables) ? construirCadenaVar(variables) : `var(${variables}, #888)`;
  return getComputedStyle(sonda).color;
}

export function colorCSS(texto) {
  const c = new THREE.Color();
  const m = texto.match(/[\d.]+/g);
  if (!m) return c.set('#888');
  if (texto.startsWith('color(')) {
    c.setRGB(+m[0], +m[1], +m[2], THREE.SRGBColorSpace);
  } else {
    c.setRGB(m[0] / 255, m[1] / 255, m[2] / 255, THREE.SRGBColorSpace);
  }
  return c;
}

export function leerTokens() {
  const r = {};
  for (const [k, v] of Object.entries(TOKENS)) r[k] = colorCSS(resolver(v));
  r.oscuro = r.fondo.r * 0.2126 + r.fondo.g * 0.7152 + r.fondo.b * 0.0722 < 0.18;
  return r;
}

/* ---------- la escena ---------- */
export function crearEscena(lienzo, op = {}) {
  const caja = op.contenedor || lienzo.parentElement;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: lienzo,
      antialias: op.antialias !== false,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false
    });
  } catch (err) {
    caja.classList.add('sin-3d');
    return null;
  }
  caja.classList.add('con-3d');

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = op.exposicion ?? 1;
  renderer.setClearColor(0x000000, 0);
  if (op.sombras) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const scene = new THREE.Scene();
  const cam = op.camara || {};
  const camera = cam.orto
    ? new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200)
    : new THREE.PerspectiveCamera(cam.fov ?? 35, 1, cam.cerca ?? 0.1, cam.lejos ?? 200);
  camera.position.set(...(cam.pos || [0, 3, 6]));
  const mira = new THREE.Vector3(...(cam.mira || [0, 0, 0]));
  camera.lookAt(mira);

  // Estudio: reflejos físicos para metal, cerámica y cristal
  let entornoTex = null;
  const entornoBase = op.entornoIntensidad ?? 0.9;
  if (op.entorno !== false) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    entornoTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = entornoTex;
    scene.environmentIntensity = entornoBase;
    pmrem.dispose();
  }

  // Luz principal con sombra suave opcional
  const sol = new THREE.DirectionalLight(0xffffff, op.luz ?? 1.6);
  sol.position.set(...(op.solPos || [3, 6, 4]));
  if (op.sombras) {
    sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024);
    sol.shadow.bias = -0.0004;
    sol.shadow.normalBias = 0.02;
    const s = op.sombraTam ?? 4;
    Object.assign(sol.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 0.5, far: 30 });
  }
  scene.add(sol);
  const ambiente = new THREE.HemisphereLight(0xffffff, 0x444444, op.ambiente ?? 0.5);
  scene.add(ambiente);

  /* ---------- luz especular reactiva al cursor + sincronización CSS (--mx/--my) ---------- */
  const tactil = window.matchMedia('(pointer: coarse)').matches;
  const reducido = movimientoReducido();
  const cfgLuz = op.luzCursor === false ? null : typeof op.luzCursor === 'object' ? op.luzCursor : {};
  const luzMax = cfgLuz?.intensidad ?? 0.65;
  const luzCursor = cfgLuz ? new THREE.PointLight(0xffffff, 0, cfgLuz.distancia ?? 16, 1.8) : null;
  const cursorEst = { x: 0, y: 0, tx: 0, ty: 0, int: 0, tint: 0, activo: false };
  if (luzCursor) {
    luzCursor.position.set(0, 3, 3);
    scene.add(luzCursor);
  }

  /* ---------- tamaño y resolución ---------- */
  const dprMax = Math.min(window.devicePixelRatio || 1, op.dprMax ?? (tactil ? 1.75 : 2));
  let dpr = dprMax;
  let ancho = 1,
    alto = 1;

  function ajustar() {
    const r = lienzo.getBoundingClientRect();
    ancho = Math.max(1, Math.round(r.width));
    alto = Math.max(1, Math.round(r.height));
    renderer.setPixelRatio(dpr);
    renderer.setSize(ancho, alto, false);
    const asp = ancho / alto;
    if (camera.isPerspectiveCamera) {
      camera.aspect = asp;
      if (cam.fovVertical && asp < 1) camera.fov = cam.fovVertical;
      else if (cam.fov) camera.fov = cam.fov;
    } else {
      const h = (cam.alto ?? 4) / 2;
      Object.assign(camera, { left: -h * asp, right: h * asp, top: h, bottom: -h });
    }
    camera.updateProjectionMatrix();
    op.alAjustar?.(ancho, alto);
    pedir();
  }
  const ro = new ResizeObserver(ajustar);
  ro.observe(lienzo);

  /* ---------- tema y sincronización con tokens CSS ---------- */
  let tokens = leerTokens();
  const colBlanco = new THREE.Color(0xffffff);
  const aplicarTema = () => {
    tokens = leerTokens();
    if (luzCursor) {
      const tint = cfgLuz?.color ? new THREE.Color(cfgLuz.color) : tokens.sectorAcento.clone().lerp(colBlanco, 0.72);
      luzCursor.color.copy(tint);
    }
    op.alTema?.(tokens);
    pedir();
  };
  const mo = new MutationObserver(() => requestAnimationFrame(aplicarTema));
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-paleta', 'data-tipo', 'data-elem', 'data-modo', 'data-sector', 'data-tema']
  });

  /* ---------- bucle bajo demanda ---------- */
  let visible = true,
    oculto = document.hidden,
    pendiente = 0,
    raf = 0,
    ultimo = 0,
    extra = 0;
  const reloj = { t: 0 };
  let lentos = 0,
    muestras = 0;
  const tmpDir = new THREE.Vector3();
  const tmpRight = new THREE.Vector3();
  const tmpUp = new THREE.Vector3();

  function actualizarLuzCursor(dt) {
    if (!luzCursor) return false;
    const f = 1 - Math.exp(-9 * dt);
    cursorEst.x += (cursorEst.tx - cursorEst.x) * f;
    cursorEst.y += (cursorEst.ty - cursorEst.y) * f;
    cursorEst.int += (cursorEst.tint - cursorEst.int) * f;
    luzCursor.intensity = cursorEst.int;

    if (cursorEst.int > 0.004) {
      const distCam = camera.position.distanceTo(mira);
      const radio = Math.max(1.8, distCam * 0.42);
      camera.getWorldDirection(tmpDir);
      tmpRight.crossVectors(tmpDir, camera.up).normalize();
      tmpUp.crossVectors(tmpRight, tmpDir).normalize();
      luzCursor.position
        .copy(mira)
        .addScaledVector(tmpDir, -distCam * 0.35)
        .addScaledVector(tmpRight, cursorEst.x * radio)
        .addScaledVector(tmpUp, cursorEst.y * radio + radio * 0.35);
    }

    const quieto =
      Math.abs(cursorEst.tx - cursorEst.x) < 0.003 &&
      Math.abs(cursorEst.ty - cursorEst.y) < 0.003 &&
      Math.abs(cursorEst.tint - cursorEst.int) < 0.004;
    if (quieto && cursorEst.tint === 0) luzCursor.intensity = 0;
    return !quieto;
  }

  function cuadro(ahora) {
    raf = 0;
    const dt = Math.min(0.05, ultimo ? (ahora - ultimo) / 1000 : 0.016);
    ultimo = ahora;
    reloj.t += dt;
    const seguirUsuario = op.cuadro ? op.cuadro(reloj.t, dt) : false;
    const seguirLuz = actualizarLuzCursor(dt);
    const seguir = Boolean(seguirUsuario || seguirLuz);
    const t0 = performance.now();
    renderer.render(scene, camera);

    if (op.adaptativo !== false && seguirUsuario) {
      muestras++;
      if (dt > 0.03 || performance.now() - t0 > 22) lentos++;
      if (muestras >= 40) {
        if (lentos > 26 && dpr > 1) {
          dpr = Math.max(1, dpr - 0.25);
          ajustar();
        }
        muestras = lentos = 0;
      }
    }
    if (pendiente > 0) pendiente--;
    if ((seguir || pendiente > 0 || extra > performance.now()) && visible && !oculto) {
      raf = requestAnimationFrame(cuadro);
    } else {
      ultimo = 0;
    }
  }

  function pedir(fotogramas = 1) {
    pendiente = Math.max(pendiente, fotogramas);
    if (!raf && visible && !oculto) raf = requestAnimationFrame(cuadro);
  }

  function animarDurante(ms) {
    extra = Math.max(extra, performance.now() + ms);
    pedir();
  }

  const ac = new AbortController();
  const { signal } = ac;

  const io = new IntersectionObserver(
    ([en]) => {
      visible = en.isIntersecting;
      if (visible) pedir();
    },
    { threshold: 0 }
  );
  io.observe(lienzo);

  document.addEventListener(
    'visibilitychange',
    () => {
      oculto = document.hidden;
      if (!oculto) pedir();
    },
    { signal }
  );

  /* ---------- seguimiento suave del puntero en la caja 3D ---------- */
  if (!tactil && !reducido) {
    let rafCursor = 0;
    let evPend = null;
    const aplicarCursor = () => {
      rafCursor = 0;
      if (!evPend) return;
      const r = caja.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = evPend.clientX - r.left;
      const py = evPend.clientY - r.top;
      caja.style.setProperty('--mx', `${px.toFixed(1)}px`);
      caja.style.setProperty('--my', `${py.toFixed(1)}px`);
      caja.style.setProperty('--k-luz-on', '1');
      if (luzCursor) {
        cursorEst.tx = (px / r.width) * 2 - 1;
        cursorEst.ty = -((py / r.height) * 2 - 1);
        cursorEst.tint = luzMax;
        cursorEst.activo = true;
        pedir();
      }
      evPend = null;
    };

    caja.addEventListener(
      'pointermove',
      ev => {
        if (ev.pointerType === 'touch') return;
        evPend = ev;
        if (!rafCursor) rafCursor = requestAnimationFrame(aplicarCursor);
      },
      { passive: true, signal }
    );

    caja.addEventListener(
      'pointerleave',
      () => {
        if (rafCursor) {
          cancelAnimationFrame(rafCursor);
          rafCursor = 0;
        }
        evPend = null;
        caja.style.setProperty('--k-luz-on', '0');
        if (luzCursor) {
          cursorEst.tint = 0;
          cursorEst.activo = false;
          pedir();
        }
      },
      { passive: true, signal }
    );
  }

  /* ---------- contexto perdido y recuperado ---------- */
  lienzo.addEventListener(
    'webglcontextlost',
    e => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
      caja.classList.add('sin-3d');
    },
    { signal }
  );

  lienzo.addEventListener(
    'webglcontextrestored',
    () => {
      caja.classList.remove('sin-3d');
      ajustar();
    },
    { signal }
  );

  /* ---------- puntero, raycast y proyección ---------- */
  const rayo = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function puntero(ev) {
    const r = lienzo.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    return ndc;
  }
  function tocar(ev, objetos, recursivo = true) {
    rayo.setFromCamera(puntero(ev), camera);
    return rayo.intersectObjects(objetos, recursivo)[0] || null;
  }
  const tmp = new THREE.Vector3();
  function aPantalla(v) {
    tmp.copy(v).project(camera);
    return { x: (tmp.x * 0.5 + 0.5) * ancho, y: (-tmp.y * 0.5 + 0.5) * alto, detras: tmp.z > 1 };
  }

  function enfocar(activo = true) {
    caja.classList.toggle('is-enfocada', activo);
    if (scene.environment) {
      scene.environmentIntensity = activo ? entornoBase * 1.12 : entornoBase;
    }
    pedir();
  }

  function destruir() {
    cancelAnimationFrame(raf);
    ac.abort();
    ro.disconnect();
    io.disconnect();
    mo.disconnect();
    if (entornoTex) {
      entornoTex.dispose();
      entornoTex = null;
    }
    renderer.dispose();
  }

  ajustar();
  queueMicrotask(aplicarTema);

  return {
    THREE,
    renderer,
    scene,
    camera,
    sol,
    ambiente,
    luzCursor,
    mira,
    reloj,
    get tokens() {
      return tokens;
    },
    get tam() {
      return { ancho, alto };
    },
    pedir,
    animarDurante,
    ajustar,
    tocar,
    puntero,
    aPantalla,
    enfocar,
    actualizarTema: aplicarTema,
    destruir,
    reducido
  };
}

/* ---------- utilidades de material ---------- */
export function material(tipo, color, extra = {}) {
  const base = { color };
  switch (tipo) {
    case 'ceramica':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        roughness: 0.25,
        clearcoat: 0.8,
        clearcoatRoughness: 0.15,
        ...extra
      });
    case 'metal':
      return new THREE.MeshStandardMaterial({ ...base, roughness: 0.32, metalness: 1, ...extra });
    case 'anodizado':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        roughness: 0.42,
        metalness: 0.88,
        clearcoat: 0.18,
        clearcoatRoughness: 0.4,
        ...extra
      });
    case 'cristal':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        roughness: 0.05,
        transmission: 1,
        thickness: 0.4,
        ior: 1.45,
        transparent: true,
        ...extra
      });
    case 'vidrioOscuro':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        roughness: 0.08,
        metalness: 0.1,
        transmission: 0.65,
        thickness: 0.5,
        ior: 1.5,
        transparent: true,
        opacity: 0.82,
        ...extra
      });
    case 'madera':
      return new THREE.MeshStandardMaterial({ ...base, roughness: 0.7, metalness: 0, ...extra });
    case 'tela':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        roughness: 0.9,
        sheen: 1,
        sheenRoughness: 0.6,
        sheenColor: new THREE.Color(0xffffff),
        side: THREE.DoubleSide,
        ...extra
      });
    case 'plastico':
      return new THREE.MeshPhysicalMaterial({ ...base, roughness: 0.4, clearcoat: 0.3, ...extra });
    default:
      return new THREE.MeshStandardMaterial({ ...base, roughness: 0.6, ...extra });
  }
}

export function sombraContacto(radio = 1, opacidad = 0.35) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, `rgba(0,0,0,${opacidad})`);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radio * 2, radio * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = -1;
  return m;
}

export function texturaTexto(
  texto,
  { ancho = 512, alto = 128, fuente = '700 64px system-ui', color = '#111', fondo = null, alinear = 'center' } = {}
) {
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  const g = c.getContext('2d');
  if (fondo) {
    g.fillStyle = fondo;
    g.fillRect(0, 0, ancho, alto);
  }
  g.font = fuente;
  g.fillStyle = color;
  g.textAlign = alinear;
  g.textBaseline = 'middle';
  g.fillText(texto, alinear === 'center' ? ancho / 2 : alinear === 'left' ? 16 : ancho - 16, alto / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
