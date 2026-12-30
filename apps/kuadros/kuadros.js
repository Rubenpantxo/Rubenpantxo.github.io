// Kuadros: galería 3D. Las fotos salen de fotos.json; para añadir una, mira README.md.
import * as THREE from '../../js/vendor/three/three.module.min.js';

const $ = s => document.querySelector(s);
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const CALMA = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FONDO = '#1b1c20';

const normal = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
const mes = f => { const [a, m] = f.split('-'); const n = MESES[m - 1]; return `${n[0].toUpperCase()}${n.slice(1)} de ${a}`; };
const crear = (tipo, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tipo), props); e.append(...hijos); return e; };

let fotos = [];
let galeria = null; // la escena 3D, o null si no hay WebGL
let actual = 0;

/* ------------------------------------------------------------ búsqueda */
function buscar(texto) {
  // Cada palabra debe aparecer; se quita la «s» final para que valga el plural.
  const palabras = normal(texto).split(/\s+/).filter(Boolean).map(p => (p.length > 3 ? p.replace(/s$/, '') : p));
  fotos.forEach(f => { f.visible = palabras.every(p => f.indice.includes(p)); });
  const n = fotos.filter(f => f.visible).length;
  $('#resultado').textContent = palabras.length ? `${n} ${n === 1 ? 'foto' : 'fotos'}` : '';
  pintarLista();
  galeria?.filtrar();
}

/* --------------------------------------------------------------- lista */
function pintarLista() {
  const lista = $('#lista');
  lista.replaceChildren();
  let ultimo = '';
  fotos.forEach((f, i) => {
    if (!f.visible) return;
    if (f.fecha !== ultimo) { ultimo = f.fecha; lista.append(crear('h2', { textContent: mes(f.fecha) })); }
    const texto = crear('span', {}, f.titulo);
    if (f.lugar) texto.append(crear('small', { textContent: f.lugar }));
    const b = crear('button', { type: 'button' }, crear('img', { src: f.mini, alt: '', loading: 'lazy', width: 48, height: 48 }), texto);
    b.addEventListener('click', () => abrir(i));
    lista.append(b);
  });
  if (!ultimo) lista.append(crear('p', { className: 'vacia', textContent: 'Ninguna foto coincide con la búsqueda.' }));
}

/* --------------------------------------------------------------- visor */
function mostrar(i) {
  actual = i;
  const f = fotos[i];
  const img = $('#visor-img');
  img.width = f.ancho;
  img.height = f.alto;
  img.src = f.grande;
  img.alt = [f.titulo, f.lugar].filter(Boolean).join(', ');
  $('#visor-titulo').textContent = f.titulo;
  $('#visor-datos').textContent = [f.lugar, mes(f.fecha)].filter(Boolean).join(' · ');
  galeria?.encarar(i);
}
function abrir(i) {
  mostrar(i);
  if (!$('#visor').open) $('#visor').showModal();
  window.rpApp?.evento('kuadros_foto', { foto: fotos[i].archivo });
}
function mover(paso) {
  const visibles = fotos.map((_, i) => i).filter(i => fotos[i].visible);
  if (!visibles.length) return;
  const p = visibles.indexOf(actual);
  mostrar(visibles[(p + paso + visibles.length) % visibles.length]);
}

/* ------------------------------------------------------------ escena 3D */
function crearGaleria(contenedor) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(FONDO);
  contenedor.append(renderer.domElement);
  const lienzo = renderer.domElement;

  const escena = new THREE.Scene();
  escena.fog = new THREE.Fog(FONDO, 1, 100);
  const camara = new THREE.PerspectiveCamera(45, 1, 0.1, 300);
  const grupo = new THREE.Group();
  escena.add(grupo);

  const RADIO = 8;
  const LADO = 3.15; // lado mayor de cada foto
  const MADERA = new THREE.Color('#a8743f'), OSCURO = new THREE.Color('#33302f');
  const cargador = new THREE.TextureLoader();
  const plano = new THREE.PlaneGeometry(1, 1);
  const caja = new THREE.BoxGeometry(1, 1, 1);

  const cartela = titulo => {
    const c = crear('canvas', { width: 512, height: 512 });
    const g = c.getContext('2d');
    g.fillStyle = '#f4f0e8';
    g.font = '700 76px Inter, sans-serif';
    g.textAlign = 'center';
    const lineas = [''];
    titulo.split(' ').forEach(p => {
      const prueba = `${lineas.at(-1)} ${p}`.trim();
      if (g.measureText(prueba).width > 450) lineas.push(p); else lineas[lineas.length - 1] = prueba;
    });
    lineas.forEach((l, i) => g.fillText(l, 256, 276 + (i - (lineas.length - 1) / 2) * 88));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const nodos = fotos.map((f, i) => {
    const k = LADO / Math.max(f.ancho, f.alto);
    const an = f.ancho * k, al = f.alto * k;
    const nodo = new THREE.Group();
    const madera = new THREE.MeshBasicMaterial({ color: MADERA, transparent: true });
    const dorso = new THREE.MeshBasicMaterial({ color: '#3a322b', transparent: true });
    const marco = new THREE.Mesh(caja, [madera, madera, madera, madera, madera, dorso]);
    marco.scale.set(an + 0.3, al + 0.3, 0.1);
    const papel = new THREE.Mesh(plano, new THREE.MeshBasicMaterial({ color: '#f4f0e8', transparent: true }));
    papel.scale.set(an + 0.2, al + 0.2, 1);
    papel.position.z = 0.06;
    const foto = new THREE.Mesh(plano, new THREE.MeshBasicMaterial({ color: '#55565c', transparent: true }));
    foto.scale.set(an, al, 1);
    foto.position.z = 0.075;
    const texto = new THREE.Mesh(plano, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    texto.scale.setScalar(Math.min(an, al));
    texto.position.z = 0.09;
    texto.visible = false;
    nodo.add(marco, papel, foto, texto);
    nodo.children.forEach(m => { m.userData.i = i; });
    grupo.add(nodo);

    const poner = t => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      foto.material.map = t;
      foto.material.color.set('#ffffff');
      foto.material.needsUpdate = true;
    };
    // Si falta la miniatura se usa la foto grande.
    cargador.load(f.mini, poner, undefined, () => cargador.load(f.grande, poner));
    return { nodo, marco, madera, dorso, papel, foto, texto, luz: 1, destino: new THREE.Vector3(), giro: new THREE.Quaternion() };
  });

  let vista = 'esfera';
  let rayos = false;
  let rayosMezcla = 0;
  let lejos = 26, zoom = 1, zoomMeta = 1;
  const giro = { y: 0, x: 0, metaY: null, metaX: null, vy: 0, vx: 0 };
  const paneo = { x: 0, y: 0, metaX: 0, metaY: 0 };
  let mural = { w: 1, h: 1 };
  let ultimoGesto = -1e9;

  function colocar(ya) {
    const n = nodos.length;
    if (vista === 'esfera') {
      nodos.forEach((o, i) => {
        // Espiral de Fibonacci: reparte los cuadros por igual en la esfera
        const y = 1 - (2 * i + 1) / n, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
        o.destino.set(Math.sin(a) * r, y, Math.cos(a) * r);
        const m = new THREE.Matrix4().lookAt(o.destino, new THREE.Vector3(), new THREE.Object3D().up);
        o.giro.setFromRotationMatrix(m);
        o.destino.multiplyScalar(RADIO);
      });
    } else {
      const paso = LADO + 0.7;
      const cols = limitar(Math.round(Math.sqrt(n * camara.aspect)), 3, n);
      const filas = Math.ceil(n / cols);
      nodos.forEach((o, i) => {
        o.destino.set(((i % cols) - (cols - 1) / 2) * paso, ((filas - 1) / 2 - Math.floor(i / cols)) * paso, 0);
        o.giro.identity();
      });
      mural = { w: cols * paso, h: filas * paso };
    }
    if (ya) nodos.forEach(o => { o.nodo.position.copy(o.destino); o.nodo.quaternion.copy(o.giro); });
  }

  function medir() {
    const w = contenedor.clientWidth, h = contenedor.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    colocar(false);
    encuadrar();
  }
  function encuadrar() {
    const t = Math.tan(camara.fov * Math.PI / 360);
    const alto = Math.max(0.5, 1 - 190 / contenedor.clientHeight); // hueco para cabecera y mandos
    if (vista === 'esfera') {
      const r = RADIO + 1.4;
      // En vertical se deja que la esfera desborde un poco por los lados: se ve más grande.
      lejos = Math.max(r / Math.sin(Math.atan(t * alto)), r / Math.sin(Math.atan(t * camara.aspect * 1.25)));
    } else {
      lejos = Math.max(mural.h / 2 / (t * alto), mural.w / 2 / (t * camara.aspect * 0.96));
    }
  }

  const puntero = new THREE.Vector2();
  const rayo = new THREE.Raycaster();
  function bajo(x, y) {
    const r = lienzo.getBoundingClientRect();
    puntero.set(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2);
    rayo.setFromCamera(puntero, camara);
    const toque = rayo.intersectObjects(nodos.map(o => o.marco))[0];
    if (!toque) return -1;
    const i = toque.object.userData.i;
    // El dorso de un cuadro no se abre
    const frente = new THREE.Vector3(0, 0, 1).applyQuaternion(nodos[i].nodo.getWorldQuaternion(new THREE.Quaternion()));
    return fotos[i].visible && frente.dot(rayo.ray.direction) < 0 ? i : -1;
  }

  const rotulo = $('#rotulo');
  let sobre = -1;
  function senalar(i, x, y) {
    sobre = i;
    lienzo.classList.toggle('sobre', i >= 0);
    rotulo.classList.toggle('visible', i >= 0);
    if (i < 0) return;
    rotulo.textContent = fotos[i].titulo;
    const ancho = rotulo.offsetWidth;
    rotulo.style.transform = `translate(${limitar(x + 14, 8, innerWidth - ancho - 8)}px, ${y + 18}px)`;
  }

  /* gestos: un dedo gira (o desplaza el mural), dos acercan */
  const dedos = new Map();
  let recorrido = 0, separacion = 0;
  const distancia = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  lienzo.addEventListener('pointerdown', e => {
    lienzo.setPointerCapture(e.pointerId);
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size === 1) recorrido = 0;
    if (dedos.size === 2) { separacion = distancia(); recorrido = 99; }
    giro.metaX = giro.metaY = null;
    giro.vx = giro.vy = 0;
    ultimoGesto = performance.now();
  });
  lienzo.addEventListener('pointermove', e => {
    const d = dedos.get(e.pointerId);
    if (!d) { if (e.pointerType === 'mouse') senalar(bajo(e.clientX, e.clientY), e.clientX, e.clientY); return; }
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    d.x = e.clientX; d.y = e.clientY;
    recorrido += Math.abs(dx) + Math.abs(dy);
    ultimoGesto = performance.now();
    if (dedos.size === 2) {
      const s = distancia();
      zoomMeta = limitar(zoomMeta * separacion / s, 0.3, 1.4);
      separacion = s;
      return;
    }
    if (recorrido < 6) return;
    lienzo.classList.add('arrastrando');
    senalar(-1);
    if (vista === 'esfera') {
      giro.vy = dx * 0.005; giro.vx = dy * 0.005;
      giro.y += giro.vy;
      giro.x = limitar(giro.x + giro.vx, -1.35, 1.35);
    } else {
      const k = 2 * Math.tan(camara.fov * Math.PI / 360) * lejos * zoom / contenedor.clientHeight;
      paneo.metaX = paneo.x = limitar(paneo.x + dx * k, -mural.w / 2, mural.w / 2);
      paneo.metaY = paneo.y = limitar(paneo.y - dy * k, -mural.h / 2, mural.h / 2);
    }
  });
  const soltar = e => {
    if (!dedos.delete(e.pointerId)) return;
    lienzo.classList.remove('arrastrando');
    if (e.type === 'pointerup' && dedos.size === 0 && recorrido < 6) {
      const i = bajo(e.clientX, e.clientY);
      if (i >= 0) { senalar(-1); abrir(i); }
    }
  };
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', soltar);
  lienzo.addEventListener('pointerleave', () => senalar(-1));
  lienzo.addEventListener('wheel', e => {
    e.preventDefault();
    zoomMeta = limitar(zoomMeta * Math.exp(limitar(e.deltaY, -120, 120) * 0.0012), 0.3, 1.4);
    ultimoGesto = performance.now();
  }, { passive: false });

  let antes = performance.now();
  function cuadro(ahora) {
    const dt = Math.min(0.05, (ahora - antes) / 1000);
    antes = ahora;
    const s = CALMA ? 1 : 1 - Math.exp(-dt * 6);

    if (vista === 'esfera') {
      if (giro.metaY !== null) {
        giro.y += (giro.metaY - giro.y) * s;
        giro.x += (giro.metaX - giro.x) * s;
      } else if (!dedos.size) {
        const f = CALMA ? 0 : Math.exp(-dt * 3);
        giro.y += giro.vy; giro.x = limitar(giro.x + giro.vx, -1.35, 1.35);
        giro.vy *= f; giro.vx *= f;
        // Giro lento de escaparate mientras nadie toca
        if (!CALMA && sobre < 0 && !$('#visor').open && ahora - ultimoGesto > 4000) giro.y += dt * 0.08;
      }
    }
    // Al pasar al mural el grupo vuelve de frente
    const enEsfera = vista === 'esfera';
    grupo.rotation.x += ((enEsfera ? giro.x : 0) - grupo.rotation.x) * (enEsfera && giro.metaY === null ? 1 : s);
    grupo.rotation.y += ((enEsfera ? giro.y : 0) - grupo.rotation.y) * (enEsfera && giro.metaY === null ? 1 : s);
    paneo.x += (paneo.metaX - paneo.x) * s;
    paneo.y += (paneo.metaY - paneo.y) * s;
    grupo.position.x = paneo.x;
    grupo.position.y = paneo.y;

    zoom += (zoomMeta - zoom) * s;
    camara.position.z += ((lejos * zoom) - camara.position.z) * s;
    escena.fog.near = enEsfera ? camara.position.z : 500;
    escena.fog.far = enEsfera ? camara.position.z + RADIO * 1.7 : 1000;

    rayosMezcla += ((rayos ? 1 : 0) - rayosMezcla) * s;
    nodos.forEach((o, i) => {
      o.nodo.position.lerp(o.destino, s);
      o.nodo.quaternion.slerp(o.giro, s);
      o.luz += ((fotos[i].visible ? 1 : 0.07) - o.luz) * s;
      const e = o.nodo.scale.x + ((i === sobre ? 1.1 : 1) - o.nodo.scale.x) * s;
      o.nodo.scale.setScalar(e);
      o.madera.opacity = o.dorso.opacity = o.luz;
      o.madera.color.copy(MADERA).lerp(OSCURO, rayosMezcla); // en Rayos X el título necesita contraste
      o.papel.material.opacity = o.luz * (1 - rayosMezcla);
      o.foto.material.opacity = o.luz * (1 - rayosMezcla * 0.8);
      o.texto.visible = rayosMezcla > 0.01;
      o.texto.material.opacity = o.luz * rayosMezcla;
    });
    renderer.render(escena, camara);
  }

  new ResizeObserver(medir).observe(contenedor);
  medir();
  colocar(true);
  camara.position.z = lejos * (CALMA ? 1 : 1.5);
  renderer.setAnimationLoop(cuadro);

  return {
    filtrar() {
      senalar(-1);
      const i = fotos.findIndex(f => f.visible);
      if (i >= 0 && fotos.some(f => !f.visible)) this.encarar(i);
    },
    // Lleva una foto al centro de la vista
    encarar(i) {
      ultimoGesto = performance.now();
      if (vista !== 'esfera') return;
      const d = nodos[i].destino;
      let y = -Math.atan2(d.x, d.z);
      y += Math.round((giro.y - y) / (2 * Math.PI)) * 2 * Math.PI; // por el camino corto
      giro.metaY = y;
      giro.metaX = limitar(Math.asin(d.y / RADIO), -1.35, 1.35);
    },
    ver(v) {
      vista = v;
      giro.metaX = giro.metaY = null;
      giro.vx = giro.vy = 0;
      paneo.metaX = paneo.metaY = 0;
      zoomMeta = 1;
      ultimoGesto = performance.now();
      colocar(false);
      encuadrar();
    },
    rayosX(v) {
      rayos = v;
      if (v) nodos.forEach((o, i) => {
        if (o.texto.material.map) return;
        o.texto.material.map = cartela(fotos[i].titulo);
        o.texto.material.needsUpdate = true;
      });
    }
  };
}

/* ------------------------------------------------------------- arranque */
function verLista(si) {
  $('#lista').hidden = !si;
  $('#btn-lista').setAttribute('aria-expanded', String(si));
}

async function iniciar() {
  const r = await fetch('fotos.json');
  if (!r.ok) throw new Error(`fotos.json: ${r.status}`);
  fotos = (await r.json()).map(f => ({
    ...f,
    grande: `images/${f.archivo}`,
    mini: `images/mini/${f.archivo}`,
    visible: true,
    indice: normal([f.titulo, f.lugar, mes(f.fecha), ...(f.etiquetas || [])].filter(Boolean).join(' '))
  }));
  pintarLista();

  try {
    galeria = crearGaleria($('#escena'));
  } catch (e) {
    document.body.classList.add('sin-3d');
    verLista(true);
    window.rpApp?.fallo(`Sin WebGL: ${e.message}`, 'kuadros.js');
  }

  $('#btn-lista').addEventListener('click', () => verLista($('#lista').hidden));
  $('#busqueda').addEventListener('input', e => buscar(e.target.value));
  $('#buscador').addEventListener('submit', e => { e.preventDefault(); $('#busqueda').blur(); });
  document.querySelectorAll('[data-vista]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-vista]').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
    galeria?.ver(b.dataset.vista);
  }));
  $('#btn-rayos').addEventListener('click', e => {
    const si = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', String(si));
    galeria?.rayosX(si);
  });

  const visor = $('#visor');
  visor.addEventListener('click', e => {
    const b = e.target.closest('[data-ir]');
    if (b && b.dataset.ir !== 'cerrar') mover(Number(b.dataset.ir));
    else if (b || !e.target.closest('img, figcaption')) visor.close();
  });
  visor.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') mover(-1);
    if (e.key === 'ArrowRight') mover(1);
  });
  let x0 = null;
  visor.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  visor.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) mover(dx < 0 ? 1 : -1);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !visor.open && galeria) verLista(false); });
}

iniciar().catch(e => {
  $('#escena').append(crear('p', { className: 'aviso', textContent: 'No se han podido cargar las fotos. Recarga la página para volver a intentarlo.' }));
  window.rpApp?.fallo(e.message, 'kuadros.js');
});
