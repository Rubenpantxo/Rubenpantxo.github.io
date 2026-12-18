/**
 * GESTOS Y MICROINTERACCIONES COMUNES
 *
 * Motor táctil y de movimiento compartido por la vitrina #casos-web y las 8 demos:
 * - Física de muelles, arrastre con inercia, cifras rodantes, FLIP, hojas, pestañas, ondas y confeti
 * - Iluminación reactiva al cursor (--mx / --my) con propagación entre bordes vecinos en grids Bento
 * - Inclinación 3D elástica ([data-tilt]) y atracción magnética sutil ([data-magnetico]) bajo demanda
 * - Revelado al scroll con stagger y contadores automáticos ([data-revelar], [data-contar])
 * - Transiciones suaves con View Transitions API y visor editorial a pantalla completa
 *
 * Todo módulo devuelve su función destruir() y respeta prefers-reduced-motion.
 */

export const reducido = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const esTactil = () => window.matchMedia('(hover: none), (pointer: coarse)').matches;

/* ---------- memoria local (falla en silencio en modo privado) ---------- */
export function leer(clave, porDefecto) {
  try {
    const v = localStorage.getItem(clave);
    return v === null ? porDefecto : JSON.parse(v);
  } catch (e) {
    return porDefecto;
  }
}
export function guardar(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch (e) {
    /* sin memoria */
  }
}

/* ---------- vibración corta, donde exista ---------- */
export function vibrar(patron = 8) {
  try {
    if (navigator.vibrate && !reducido()) navigator.vibrate(patron);
  } catch (e) {
    /* nada */
  }
}

/* ---------- muelle crítico-amortiguado ---------- */
export function muelle(inicial = 0, { rigidez = 170, amortiguacion = 20, masa = 1 } = {}) {
  return {
    valor: inicial,
    vel: 0,
    objetivo: inicial,
    a(v) {
      this.objetivo = v;
      return this;
    },
    fijar(v) {
      this.valor = this.objetivo = v;
      this.vel = 0;
      return this;
    },
    paso(dt) {
      let t = Math.min(dt, 0.064);
      while (t > 0) {
        const h = Math.min(t, 1 / 120);
        const f = -rigidez * (this.valor - this.objetivo) - amortiguacion * this.vel;
        this.vel += (f / masa) * h;
        this.valor += this.vel * h;
        t -= h;
      }
      return this.valor;
    },
    get quieto() {
      return Math.abs(this.vel) < 1e-3 && Math.abs(this.valor - this.objetivo) < 1e-3;
    }
  };
}

/* ---------- arrastre con inercia ---------- */
export function arrastre(el, { alEmpezar, alMover, alSoltar, alTocar, umbral = 6 } = {}) {
  const ac = new AbortController();
  const { signal } = ac;
  let id = null,
    x0 = 0,
    y0 = 0,
    x = 0,
    y = 0,
    t = 0,
    vx = 0,
    vy = 0,
    movido = false;
  el.style.touchAction = el.style.touchAction || 'pan-y';

  el.addEventListener(
    'pointerdown',
    ev => {
      if (id !== null || ev.button > 0) return;
      id = ev.pointerId;
      x0 = x = ev.clientX;
      y0 = y = ev.clientY;
      t = performance.now();
      vx = vy = 0;
      movido = false;
      alEmpezar?.(ev);
    },
    { signal }
  );

  el.addEventListener(
    'pointermove',
    ev => {
      if (ev.pointerId !== id) return;
      const dx = ev.clientX - x,
        dy = ev.clientY - y;
      if (!movido && Math.hypot(ev.clientX - x0, ev.clientY - y0) > umbral) {
        movido = true;
        try {
          el.setPointerCapture(id);
        } catch (e) {
          /* nada */
        }
      }
      if (!movido) return;
      const ahora = performance.now(),
        dtt = Math.max(1, ahora - t);
      vx = vx * 0.6 + (dx / dtt) * 0.4;
      vy = vy * 0.6 + (dy / dtt) * 0.4;
      x = ev.clientX;
      y = ev.clientY;
      t = ahora;
      alMover?.(dx, dy, ev);
    },
    { signal }
  );

  const fin = ev => {
    if (ev.pointerId !== id) return;
    id = null;
    if (movido) alSoltar?.(vx, vy, ev);
    else if (ev.type === 'pointerup') alTocar?.(ev);
  };
  el.addEventListener('pointerup', fin, { signal });
  el.addEventListener('pointercancel', fin, { signal });

  return { destruir: () => ac.abort() };
}

/* ---------- cifras que ruedan ---------- */
const enCurso = new WeakMap();
export function contar(el, valor, { decimales = 0, prefijo = '', sufijo = '', duracion = 520, separador = ',' } = {}) {
  const fmt = v =>
    prefijo +
    v
      .toFixed(decimales)
      .replace('.', separador)
      .replace(/\B(?=(\d{3})+(?!\d))/g, '.') +
    sufijo;
  const desde = enCurso.get(el)?.actual ?? parseFloat(el.dataset.valor || '0');
  el.dataset.valor = valor;
  cancelAnimationFrame(enCurso.get(el)?.raf);
  if (reducido() || desde === valor) {
    el.textContent = fmt(valor);
    enCurso.delete(el);
    return;
  }
  const t0 = performance.now();
  const est = { actual: desde, raf: 0 };
  enCurso.set(el, est);
  const paso = ahora => {
    const k = Math.min(1, (ahora - t0) / duracion);
    const e = 1 - Math.pow(1 - k, 4);
    est.actual = desde + (valor - desde) * e;
    el.textContent = fmt(est.actual);
    if (k < 1) est.raf = requestAnimationFrame(paso);
    else enCurso.delete(el);
  };
  est.raf = requestAnimationFrame(paso);
}

/* ---------- FLIP: reordenación de listas sin saltos ---------- */
export function flip(contenedor, mutar, { duracion = 380, curva = 'cubic-bezier(.2,.8,.2,1)' } = {}) {
  const hijos = () => Array.from(contenedor.children);
  const antes = new Map(hijos().map(h => [h, h.getBoundingClientRect()]));
  mutar();
  if (reducido()) return;
  for (const h of hijos()) {
    const a = antes.get(h);
    const d = h.getBoundingClientRect();
    if (!a) {
      h.animate(
        [
          { opacity: 0, transform: 'scale(.92) translateY(8px)' },
          { opacity: 1, transform: 'none' }
        ],
        { duration: duracion, easing: curva }
      );
      continue;
    }
    const dx = a.left - d.left,
      dy = a.top - d.top;
    if (dx || dy) {
      h.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], {
        duration: duracion,
        easing: curva
      });
    }
  }
}

/* ---------- avisos (toast) con región aria-live ---------- */
let zonaAvisos = null;
export function avisar(texto, { tipo = 'info', icono = '', ms = 2600 } = {}) {
  if (!zonaAvisos) {
    zonaAvisos = document.createElement('div');
    zonaAvisos.className = 'k-avisos';
    zonaAvisos.setAttribute('role', 'status');
    zonaAvisos.setAttribute('aria-live', 'polite');
    document.body.appendChild(zonaAvisos);
  }
  const a = document.createElement('div');
  a.className = `k-aviso k-aviso--${tipo}`;
  if (icono) {
    const i = document.createElement('span');
    i.className = 'k-aviso-ico';
    i.setAttribute('aria-hidden', 'true');
    i.textContent = icono;
    a.appendChild(i);
  }
  a.append(texto);
  zonaAvisos.appendChild(a);
  requestAnimationFrame(() => a.classList.add('is-in'));
  setTimeout(() => {
    a.classList.remove('is-in');
    a.addEventListener('transitionend', () => a.remove(), { once: true });
    setTimeout(() => a.remove(), 600);
  }, ms);
}

/* ---------- hoja inferior con arrastre para cerrar ---------- */
export function hoja(raiz, { alCerrar } = {}) {
  const ac = new AbortController();
  const { signal } = ac;
  const panel = raiz.querySelector('.k-hoja-panel');
  const asa = raiz.querySelector('.k-hoja-asa') || panel;
  let foco = null;

  const cerrar = () => {
    if (raiz.hidden || raiz.classList.contains('is-saliendo')) return;
    raiz.classList.remove('is-open');
    raiz.classList.add('is-saliendo');
    const fin = () => {
      raiz.hidden = true;
      raiz.classList.remove('is-saliendo');
      panel.style.transform = '';
    };
    if (reducido()) fin();
    else setTimeout(fin, 360);
    foco?.focus?.();
    alCerrar?.();
  };

  const abrir = () => {
    foco = document.activeElement;
    raiz.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('is-open')));
    const primero = panel.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    setTimeout(() => (primero || panel).focus({ preventScroll: true }), 60);
  };

  raiz.addEventListener(
    'click',
    e => {
      if (e.target === raiz) cerrar();
    },
    { signal }
  );
  raiz.addEventListener(
    'keydown',
    e => {
      if (e.key === 'Escape') cerrar();
    },
    { signal }
  );
  raiz.querySelectorAll('[data-cerrar]').forEach(b => b.addEventListener('click', cerrar, { signal }));

  let y0 = null,
    dy = 0;
  asa.addEventListener(
    'pointerdown',
    e => {
      y0 = e.clientY;
      dy = 0;
      try {
        asa.setPointerCapture(e.pointerId);
      } catch (err) {
        /* nada */
      }
      panel.style.transition = 'none';
    },
    { signal }
  );

  asa.addEventListener(
    'pointermove',
    e => {
      if (y0 === null) return;
      dy = Math.max(0, e.clientY - y0);
      panel.style.transform = `translate3d(0, ${dy}px, 0)`;
    },
    { signal }
  );

  const soltar = () => {
    if (y0 === null) return;
    y0 = null;
    panel.style.transition = '';
    if (dy > 90) cerrar();
    else panel.style.transform = '';
  };
  asa.addEventListener('pointerup', soltar, { signal });
  asa.addEventListener('pointercancel', soltar, { signal });

  return {
    abrir,
    cerrar,
    destruir: () => ac.abort(),
    get abierta() {
      return !raiz.hidden;
    }
  };
}

/* ---------- pestañas con indicador GPU (clip-path sobre --x / --w) ---------- */
export function pestanas(nav, { alCambiar, clave } = {}) {
  const ac = new AbortController();
  const { signal } = ac;
  const botones = Array.from(nav.querySelectorAll('[data-vista]'));
  const paneles = Array.from(document.querySelectorAll('[data-panel]'));
  const marca = nav.querySelector('.k-tabs-marca');

  const posicionarMarca = b => {
    if (!b || !marca) return;
    marca.style.setProperty('--x', `${b.offsetLeft}px`);
    marca.style.setProperty('--w', `${b.offsetWidth}px`);
  };

  function ir(id, { foco = false } = {}) {
    botones.forEach(b => {
      const si = b.dataset.vista === id;
      b.setAttribute('aria-selected', si);
      b.tabIndex = si ? 0 : -1;
      if (si) posicionarMarca(b);
      if (si && foco) b.focus();
    });
    paneles.forEach(p => {
      const si = p.dataset.panel === id;
      if (si && p.hidden) {
        p.hidden = false;
        if (!reducido()) {
          p.animate(
            [
              { opacity: 0, transform: 'translate3d(0, 10px, 0)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' }
            ],
            { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' }
          );
        }
      } else if (!si) {
        p.hidden = true;
      }
    });
    if (clave)
      try {
        sessionStorage.setItem(clave, id);
      } catch (e) {
        /* nada */
      }
    alCambiar?.(id);
  }

  botones.forEach((b, i) => {
    b.addEventListener(
      'click',
      () => {
        vibrar(6);
        ir(b.dataset.vista);
      },
      { signal }
    );
    b.addEventListener(
      'keydown',
      e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        ir(botones[(i + d + botones.length) % botones.length].dataset.vista, { foco: true });
      },
      { signal }
    );
  });

  let inicial = botones[0]?.dataset.vista;
  if (clave)
    try {
      inicial = sessionStorage.getItem(clave) || inicial;
    } catch (e) {
      /* nada */
    }
  if (!botones.some(b => b.dataset.vista === inicial)) inicial = botones[0]?.dataset.vista;

  requestAnimationFrame(() => {
    ir(inicial);
    requestAnimationFrame(() => {
      if (marca) marca.dataset.listo = '1';
    });
  });

  const ro = new ResizeObserver(() => {
    const activa = botones.find(b => b.getAttribute('aria-selected') === 'true');
    posicionarMarca(activa);
  });
  ro.observe(nav);

  return {
    ir,
    destruir() {
      ac.abort();
      ro.disconnect();
    }
  };
}

/* ---------- onda táctil al pulsar en [data-onda] ---------- */
export function ondas(raiz = document) {
  const ac = new AbortController();
  raiz.addEventListener(
    'pointerdown',
    e => {
      const el = e.target.closest('[data-onda]');
      if (!el || reducido()) return;
      const r = el.getBoundingClientRect();
      const o = document.createElement('span');
      o.className = 'k-onda';
      const d = Math.max(r.width, r.height) * 2;
      o.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      el.appendChild(o);
      o.addEventListener('animationend', () => o.remove(), { once: true });
    },
    { signal: ac.signal }
  );
  return { destruir: () => ac.abort() };
}

/* ---------- confeti ligero ---------- */
export function confeti(origen, colores = ['#E4FF4E', '#FF6A13', '#4D8BFF', '#D95B7A', '#3AD684']) {
  if (reducido()) return;
  const r = origen.getBoundingClientRect();
  const capa = document.createElement('div');
  capa.className = 'k-confeti';
  capa.setAttribute('aria-hidden', 'true');
  document.body.appendChild(capa);
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('i');
    p.style.background = colores[i % colores.length];
    p.style.left = `${r.left + r.width / 2}px`;
    p.style.top = `${r.top + r.height / 2}px`;
    capa.appendChild(p);
    const ang = (i / 36) * Math.PI * 2 + Math.random() * 0.3;
    const v = 90 + Math.random() * 140;
    p.animate(
      [
        { transform: 'translate3d(0,0,0) rotate(0deg)', opacity: 1 },
        {
          transform: `translate3d(${Math.cos(ang) * v}px, ${Math.sin(ang) * v + 160}px, 0) rotate(${Math.random() * 720}deg)`,
          opacity: 0
        }
      ],
      { duration: 1000 + Math.random() * 500, easing: 'cubic-bezier(.15,.6,.4,1)', fill: 'forwards' }
    );
  }
  setTimeout(() => capa.remove(), 1700);
}

/* ==========================================================================
NUEVAS MICROINTERACCIONES DE PORTFOLIO (60 FPS, SIN FUGAS DE MEMORIA)
========================================================================== */

/* ---------- 1. Iluminación reactiva al cursor (--mx / --my / --k-luz-on) ----------
En retículas .k-bento propaga la posición del puntero a las tarjetas vecinas
para iluminar bordes adyacentes de 1px simultáneamente. */
export function luzCursor(raiz = document, { selector = '[data-luz], .k-card', grupo = '.k-bento' } = {}) {
  if (reducido() || esTactil()) return { destruir() {} };
  const ac = new AbortController();
  const { signal } = ac;
  const encendidos = new Set();
  let raf = 0,
    evPend = null;

  const apagarTodos = salvo => {
    for (const el of encendidos) {
      if (salvo && salvo.has(el)) continue;
      el.style.setProperty('--k-luz-on', '0');
      encendidos.delete(el);
    }
  };

  const pintar = () => {
    raf = 0;
    if (!evPend) return;
    const ev = evPend;
    evPend = null;

    const bento = ev.target?.closest?.(grupo);
    const objetivo = ev.target?.closest?.(selector);
    const lista = bento ? Array.from(bento.querySelectorAll(selector)) : objetivo ? [objetivo] : [];

    const vivos = new Set(lista);
    apagarTodos(vivos);

    for (const el of lista) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const x = ev.clientX - r.left;
      const y = ev.clientY - r.top;
      el.style.setProperty('--mx', `${x.toFixed(1)}px`);
      el.style.setProperty('--my', `${y.toFixed(1)}px`);
      el.style.setProperty('--k-luz-on', '1');
      encendidos.add(el);
    }
  };

  raiz.addEventListener(
    'pointermove',
    ev => {
      if (ev.pointerType === 'touch') return;
      evPend = ev;
      if (!raf) raf = requestAnimationFrame(pintar);
    },
    { passive: true, signal }
  );

  const salir = () => {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    evPend = null;
    apagarTodos(null);
  };
  (raiz === document ? document.documentElement : raiz).addEventListener('pointerleave', salir, {
    passive: true,
    signal
  });

  return {
    destruir() {
      salir();
      ac.abort();
    }
  };
}

/* ---------- 2. Inclinación 3D suave con física de muelles ([data-tilt]) ----------
Un único bucle RAF compartido que se detiene automáticamente al asentarse. */
export function inclinar(
  raiz = document,
  { selector = '[data-tilt]', max = 5.2, elevacion = 8, rigidez = 185, amortiguacion = 22 } = {}
) {
  if (reducido() || esTactil()) return { destruir() {} };
  const ac = new AbortController();
  const { signal } = ac;
  const mapa = new WeakMap();
  const activos = new Set();
  let raf = 0,
    ultimo = 0,
    actual = null;

  const estado = el => {
    let s = mapa.get(el);
    if (!s) {
      s = {
        rx: muelle(0, { rigidez, amortiguacion }),
        ry: muelle(0, { rigidez, amortiguacion }),
        tz: muelle(0, { rigidez, amortiguacion }),
        gx: 50,
        gy: 0
      };
      mapa.set(el, s);
    }
    return s;
  };

  const paso = ahora => {
    raf = 0;
    const dt = Math.min(0.05, ultimo ? (ahora - ultimo) / 1000 : 0.016);
    ultimo = ahora;
    for (const el of activos) {
      if (!el.isConnected) {
        activos.delete(el);
        continue;
      }
      const s = mapa.get(el);
      const rx = s.rx.paso(dt);
      const ry = s.ry.paso(dt);
      const tz = s.tz.paso(dt);
      el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      el.style.setProperty('--tz', `${tz.toFixed(2)}px`);
      el.style.setProperty('--glare-x', `${s.gx.toFixed(1)}%`);
      el.style.setProperty('--glare-y', `${s.gy.toFixed(1)}%`);
      if (s.rx.quieto && s.ry.quieto && s.tz.quieto) activos.delete(el);
    }
    if (activos.size) raf = requestAnimationFrame(paso);
    else ultimo = 0;
  };

  const arrancar = el => {
    activos.add(el);
    if (!raf) raf = requestAnimationFrame(paso);
  };

  const soltar = el => {
    if (!el) return;
    const s = mapa.get(el);
    if (!s) return;
    s.rx.a(0);
    s.ry.a(0);
    s.tz.a(0);
    arrancar(el);
  };

  raiz.addEventListener(
    'pointermove',
    ev => {
      if (ev.pointerType === 'touch') return;
      const el = ev.target?.closest?.(selector);
      if (actual && actual !== el) soltar(actual);
      actual = el || null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = ((ev.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((ev.clientY - r.top) / r.height) * 2 - 1;
      const lim = parseFloat(el.dataset.tiltMax) || max;
      const s = estado(el);
      s.rx.a(-ny * lim);
      s.ry.a(nx * lim);
      s.tz.a(elevacion);
      s.gx = ((ev.clientX - r.left) / r.width) * 100;
      s.gy = ((ev.clientY - r.top) / r.height) * 100;
      arrancar(el);
    },
    { passive: true, signal }
  );

  (raiz === document ? document.documentElement : raiz).addEventListener(
    'pointerleave',
    () => {
      if (actual) {
        soltar(actual);
        actual = null;
      }
    },
    { passive: true, signal }
  );

  return {
    destruir() {
      cancelAnimationFrame(raf);
      activos.forEach(el => {
        el.style.removeProperty('--rx');
        el.style.removeProperty('--ry');
        el.style.removeProperty('--tz');
      });
      activos.clear();
      ac.abort();
    }
  };
}

/* ---------- 3. Botones magnéticos sutiles ([data-magnetico]) ---------- */
export function magnetico(
  raiz = document,
  { selector = '[data-magnetico]', fuerza = 0.24, max = 9, rigidez = 220, amortiguacion = 19 } = {}
) {
  if (reducido() || esTactil()) return { destruir() {} };
  const ac = new AbortController();
  const { signal } = ac;
  const mapa = new WeakMap();
  const activos = new Set();
  let raf = 0,
    ultimo = 0,
    actual = null;

  const estado = el => {
    let s = mapa.get(el);
    if (!s) {
      s = { x: muelle(0, { rigidez, amortiguacion }), y: muelle(0, { rigidez, amortiguacion }) };
      mapa.set(el, s);
    }
    return s;
  };

  const paso = ahora => {
    raf = 0;
    const dt = Math.min(0.05, ultimo ? (ahora - ultimo) / 1000 : 0.016);
    ultimo = ahora;
    for (const el of activos) {
      if (!el.isConnected) {
        activos.delete(el);
        continue;
      }
      const s = mapa.get(el);
      const x = s.x.paso(dt),
        y = s.y.paso(dt);
      el.style.setProperty('--mag-x', `${x.toFixed(2)}px`);
      el.style.setProperty('--mag-y', `${y.toFixed(2)}px`);
      if (s.x.quieto && s.y.quieto) activos.delete(el);
    }
    if (activos.size) raf = requestAnimationFrame(paso);
    else ultimo = 0;
  };

  const arrancar = el => {
    activos.add(el);
    if (!raf) raf = requestAnimationFrame(paso);
  };

  const soltar = el => {
    if (!el) return;
    const s = mapa.get(el);
    if (!s) return;
    s.x.a(0);
    s.y.a(0);
    arrancar(el);
  };

  raiz.addEventListener(
    'pointermove',
    ev => {
      if (ev.pointerType === 'touch') return;
      const el = ev.target?.closest?.(selector);
      if (actual && actual !== el) soltar(actual);
      actual = el || null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = Math.max(-max, Math.min(max, (ev.clientX - (r.left + r.width / 2)) * fuerza));
      const dy = Math.max(-max, Math.min(max, (ev.clientY - (r.top + r.height / 2)) * fuerza));
      const s = estado(el);
      s.x.a(dx);
      s.y.a(dy);
      arrancar(el);
    },
    { passive: true, signal }
  );

  raiz.addEventListener(
    'pointerdown',
    () => {
      if (actual) soltar(actual);
    },
    { passive: true, signal }
  );

  (raiz === document ? document.documentElement : raiz).addEventListener(
    'pointerleave',
    () => {
      if (actual) {
        soltar(actual);
        actual = null;
      }
    },
    { passive: true, signal }
  );

  return {
    destruir() {
      cancelAnimationFrame(raf);
      activos.forEach(el => {
        el.style.removeProperty('--mag-x');
        el.style.removeProperty('--mag-y');
      });
      activos.clear();
      ac.abort();
    }
  };
}

/* ---------- 4. Revelado al scroll con stagger y contadores ([data-revelar], [data-contar]) ---------- */
export function revelar(
  raiz = document,
  { selector = '[data-revelar]', umbral = 0.12, margen = '0px 0px -6% 0px', escalon = 55, unaVez = true } = {}
) {
  const activarContadores = el => {
    const nodos = el.matches?.('[data-contar]') ? [el] : Array.from(el.querySelectorAll('[data-contar]'));
    for (const n of nodos) {
      if (n.dataset.contado === '1') continue;
      n.dataset.contado = '1';
      const fin = parseFloat(n.dataset.contar);
      if (Number.isNaN(fin)) continue;
      contar(n, fin, {
        decimales: parseInt(n.dataset.decimales || '0', 10),
        prefijo: n.dataset.prefijo || '',
        sufijo: n.dataset.sufijo || '',
        duracion: parseInt(n.dataset.duracion || '760', 10)
      });
    }
  };

  const elementos = Array.from(raiz.querySelectorAll(selector));
  if (reducido() || typeof IntersectionObserver === 'undefined') {
    elementos.forEach(el => {
      el.classList.add('is-visible');
      activarContadores(el);
    });
    return {
      observar: el => {
        el.classList.add('is-visible');
        activarContadores(el);
      },
      destruir() {}
    };
  }

  const io = new IntersectionObserver(
    entradas => {
      let orden = 0;
      for (const en of entradas) {
        if (!en.isIntersecting) continue;
        const el = en.target;
        if (!el.style.getPropertyValue('--k-retraso')) {
          el.style.setProperty('--k-retraso', `${orden * escalon}ms`);
        }
        orden++;
        el.classList.add('is-visible');
        activarContadores(el);
        if (unaVez) io.unobserve(el);
      }
    },
    { threshold: umbral, rootMargin: margen }
  );

  elementos.forEach(el => io.observe(el));

  return {
    observar: el => io.observe(el),
    destruir: () => io.disconnect()
  };
}

/* ---------- 5. View Transitions progresivo con fallback seguro ---------- */
export function transicionVista(mutar) {
  if (!reducido() && typeof document.startViewTransition === 'function') {
    return document.startViewTransition(() => mutar());
  }
  mutar();
  return null;
}

/* ---------- 6. Visor editorial de demos a pantalla completa ---------- */
export function visorDemo(raiz, { demos = [], alAbrir, alCerrar, alCambiar } = {}) {
  const ac = new AbortController();
  const { signal } = ac;
  const marco = raiz.querySelector('.k-visor-marco');
  const iframe = raiz.querySelector('iframe');
  const titulo = raiz.querySelector('[data-visor-titulo]');
  const indiceEl = raiz.querySelector('[data-visor-indice]');
  const enlaceExt = raiz.querySelector('[data-visor-externo]');
  let idx = 0,
    foco = null;

  const pintar = i => {
    if (!demos.length) return;
    idx = (i + demos.length) % demos.length;
    const item = demos[idx];
    if (titulo) titulo.textContent = item.titulo || '';
    if (indiceEl) indiceEl.textContent = `${dosCifras(idx + 1)} / ${dosCifras(demos.length)}`;
    if (enlaceExt && item.url) enlaceExt.href = item.url;
    if (item.sector) raiz.dataset.sector = item.sector;
    if (iframe && item.url && iframe.getAttribute('src') !== item.url) {
      marco?.classList.remove('is-cargado');
      iframe.setAttribute('src', item.url);
    }
    alCambiar?.(item, idx);
  };

  iframe?.addEventListener('load', () => marco?.classList.add('is-cargado'), { signal });

  const abrir = (i = 0) => {
    foco = document.activeElement;
    transicionVista(() => {
      raiz.hidden = false;
      pintar(i);
      requestAnimationFrame(() => raiz.classList.add('is-open'));
    });
    document.documentElement.style.overflow = 'hidden';
    const cerrarBtn = raiz.querySelector('[data-visor-cerrar]');
    setTimeout(() => cerrarBtn?.focus({ preventScroll: true }), 80);
    alAbrir?.(demos[idx], idx);
  };

  const cerrar = () => {
    if (raiz.hidden) return;
    raiz.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    const fin = () => {
      raiz.hidden = true;
      if (iframe) iframe.setAttribute('src', 'about:blank');
      marco?.classList.remove('is-cargado');
    };
    if (reducido()) fin();
    else setTimeout(fin, 340);
    foco?.focus?.();
    alCerrar?.();
  };

  raiz.addEventListener(
    'click',
    e => {
      if (e.target === raiz || e.target.closest('[data-visor-cerrar]')) cerrar();
      if (e.target.closest('[data-visor-ant]')) pintar(idx - 1);
      if (e.target.closest('[data-visor-sig]')) pintar(idx + 1);
    },
    { signal }
  );

  window.addEventListener(
    'keydown',
    e => {
      if (raiz.hidden) return;
      if (e.key === 'Escape') cerrar();
      else if (e.key === 'ArrowRight') pintar(idx + 1);
      else if (e.key === 'ArrowLeft') pintar(idx - 1);
    },
    { signal }
  );

  return {
    abrir,
    cerrar,
    ir: pintar,
    siguiente: () => pintar(idx + 1),
    anterior: () => pintar(idx - 1),
    destruir: () => {
      ac.abort();
      document.documentElement.style.overflow = '';
    },
    get abierto() {
      return !raiz.hidden;
    },
    get indice() {
      return idx;
    }
  };
}

/* ---------- 7. Arranque unificado del kit interactivo ---------- */
export function iniciarKit(raiz = document, op = {}) {
  const mods = [
    ondas(raiz),
    luzCursor(raiz, op.luz),
    inclinar(raiz, op.tilt),
    magnetico(raiz, op.magnetico),
    revelar(raiz, op.revelar)
  ];
  return {
    destruir() {
      mods.forEach(m => m?.destruir?.());
    }
  };
}

/* ---------- formato ---------- */
export const euros = (v, dec = 2) => v.toFixed(dec).replace('.', ',') + ' €';
export const dosCifras = n => String(n).padStart(2, '0');
