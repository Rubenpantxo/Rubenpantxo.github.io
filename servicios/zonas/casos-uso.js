/**
 * ZONA 02 · CATÁLOGO Y CASOS DE USO
 *
 * Se monta en <section id="sv-casos" data-zona="casos-uso"> dentro de
 * #servicios (index.html); las selecciones de proyecto pasan al configurador.
 *
 * Tres partes:
 *   1. Datos     → casos-uso.json (añadir un trabajo = añadir una entrada)
 *   2. Filtros   → chips Web / 3D / Herramientas + sector, con el filtro en la
 *                  URL (#casos, #casos-web, #casos-3d, #casos-herramientas)
 *   3. Escenas   → vista 3D de los casos destacados con Three.js cargado bajo
 *                  demanda (import() dinámico), creada al acercarse a pantalla,
 *                  máximo dos a la vez y liberada (contexto incluido) al salir
 *
 * Contratos con otras zonas (todo en document):
 *   escucha  'sv:perfil'  detail { id: 'web' | '3d' | 'automatizacion' }
 *            (y sessionStorage 'sv:perfil', texto plano con el id)
 *   lanza    'sv:caso'    detail { id, nombre, categoria, negocio, bloques, origen }
 *            origen 'demo' al abrir una demo, 'catalogo' (cancelable) al pulsar
 *            «Quiero algo así». También se guarda en sessionStorage 'sv:caso'.
 *            Si nadie llama a preventDefault(), abre el configurador con el caso.
 *
 * ?debug en la URL muestra los fps de cada vista 3D.
 */

const RAIZ = document.getElementById('sv-casos');
const SECCION = document.getElementById('servicios');
const DATOS_URL = new URL('./casos-uso.json', import.meta.url);
const THREE_URL = new URL('../../js/vendor/three/three.module.min.js', import.meta.url).href;
const ROUNDED_URL = new URL('../../js/vendor/three/addons/RoundedBoxGeometry.js', import.meta.url).href;

const MAX_ESCENAS = 2;
const DEBUG = new URLSearchParams(location.search).has('debug');
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
const tactil = matchMedia('(pointer: coarse)');
const RE_HASH = /^#casos(?:-(web|3d|herramientas))?$/;

const evento = (nombre, p) => { try { if (window.rpEvento) window.rpEvento(nombre, p); } catch (e) { /* sin analítica */ } };
const leerSesion = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
const guardarSesion = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* modo privado */ } };

function h(tag, attrs = {}, ...hijos) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k === 'style') el.style.cssText = v;
        else el.setAttribute(k, v === true ? '' : v);
    }
    for (const hijo of hijos.flat()) if (hijo != null) el.append(hijo);
    return el;
}

/* Iconos de respaldo por categoría (cuando no hay imagen ni WebGL) */
const ICONOS = {
    web: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="9" width="36" height="28" rx="4"/><path d="M6 16h36M11 12.5h.01M15 12.5h.01M19 12.5h.01M14 23h12M14 29h20"/></svg>',
    '3d': '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5 41 14.5v19L24 43 7 33.5v-19z"/><path d="M7 14.5 24 24l17-9.5M24 24v19"/></svg>',
    herramientas: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M29 8a9 9 0 0 0-8.3 12.4L8.5 32.6a3.5 3.5 0 0 0 5 5l12.2-12.2A9 9 0 0 0 38 17l-5.6 5.6-5.3-1.7-1.7-5.3L31 10a9 9 0 0 0-2-2z"/></svg>'
};

const ILUSTRACIONES = {
    'tienda-ropa': '<svg viewBox="0 0 360 225" aria-hidden="true"><rect width="360" height="225" rx="20" fill="#321d2d"/><circle cx="285" cy="46" r="94" fill="#9d385d" opacity=".42"/><path d="M52 62h256M82 62v111m196-111v111" stroke="#e8b6c7" stroke-width="5" stroke-linecap="round"/><path d="M120 62v17m0 0-19 14 8 9 12-8 12 8 8-9-19-14m-19 23-7 44h52l-7-44" fill="#d95e88" stroke="#ffd8e5" stroke-width="3" stroke-linejoin="round"/><path d="M201 62v16m0 0-16 13 7 9 9-7 10 7 7-9-17-13m-16 29-8 41h48l-8-41" fill="#8a6dc4" stroke="#e4d8ff" stroke-width="3" stroke-linejoin="round"/><rect x="250" y="104" width="57" height="74" rx="7" fill="#fff0d9" transform="rotate(7 250 104)"/><circle cx="272" cy="111" r="4" fill="#321d2d"/><text x="280" y="137" text-anchor="middle" fill="#392635" font-size="10" font-weight="800">ALBA</text><text x="280" y="155" text-anchor="middle" fill="#bf3f6c" font-size="13" font-weight="900">29,90 €</text><rect x="40" y="30" width="107" height="25" rx="12" fill="#ff7ca3"/><text x="93" y="47" text-anchor="middle" fill="#351729" font-size="12" font-weight="800">NUEVA COLECCIÓN</text></svg>',
    supermercado: '<svg viewBox="0 0 360 225" aria-hidden="true"><rect width="360" height="225" rx="20" fill="#16342f"/><circle cx="294" cy="48" r="94" fill="#25836b" opacity=".38"/><path d="M45 160h268M57 77h246M57 116h246" stroke="#96c7b5" stroke-width="4" opacity=".7"/><path d="M69 48h82v28H69zm107 0h105v28H176zM69 87h94v28H69zm119 0h92v28h-92z" fill="#284c43" stroke="#6fae98" stroke-width="2"/><rect x="83" y="54" width="17" height="22" rx="4" fill="#f2bc4c"/><rect x="106" y="51" width="23" height="25" rx="8" fill="#eb6d57"/><path d="M198 69q7-20 15 0t15 0t15 0" fill="none" stroke="#f1d78a" stroke-width="5"/><path d="M84 101h19v14H84z" fill="#d05e48"/><circle cx="122" cy="105" r="9" fill="#84b95d"/><path d="M127 98q10-12 16-2" fill="none" stroke="#e1c75d" stroke-width="3"/><path d="M212 93h30v22h-30z" fill="#f1e7c8"/><path d="M216 98h22m-22 6h22m-22 6h16" stroke="#548477" stroke-width="2"/><path d="M142 174h75l-8 13h-59zM154 174l-9-39h77l-8 39" fill="none" stroke="#f0f3e8" stroke-width="5" stroke-linejoin="round"/><circle cx="157" cy="194" r="7" fill="#d6e0d8"/><circle cx="197" cy="194" r="7" fill="#d6e0d8"/><path d="M164 151h39" stroke="#f2bc4c" stroke-width="9" stroke-linecap="round"/><rect x="40" y="29" width="121" height="25" rx="12" fill="#4ce0b3"/><text x="100" y="46" text-anchor="middle" fill="#15302c" font-size="12" font-weight="800">COMPRA ONLINE</text></svg>',
    industria: '<svg viewBox="0 0 360 225" aria-hidden="true"><rect width="360" height="225" rx="20" fill="#172733"/><circle cx="284" cy="50" r="92" fill="#28536a" opacity=".58"/><path d="M42 170h270v25H42z" fill="#344b55"/><path d="M64 166V87h65v79M129 166v-45h61v45M190 166V71h73v95" fill="#253b46" stroke="#90c6d6" stroke-width="3"/><path d="M75 100h42M75 117h42M75 134h42M201 91h50M201 108h50" stroke="#6b8790" stroke-width="4"/><path d="M217 146h20v20h-20z" fill="#ffb648"/><path d="m275 88 17-17 17 17v24h-34z" fill="#5fb4ff"/><circle cx="292" cy="85" r="6" fill="#fff"/><path d="M287 85h10M292 80v10" stroke="#172733" stroke-width="2"/><rect x="45" y="38" width="88" height="25" rx="12" fill="#5fb4ff"/><text x="89" y="55" text-anchor="middle" fill="#10212a" font-size="12" font-weight="800">PIEZA · 3D</text></svg>',
    'ajedrez-3d': '<svg viewBox="0 0 360 225" aria-hidden="true"><rect width="360" height="225" rx="20" fill="#342719"/><circle cx="285" cy="52" r="94" fill="#8a6030" opacity=".4"/><g transform="translate(48 87) skewY(-12)"><path d="M0 18 123 0l82 38-122 24z" fill="#d6b77c"/><path d="m83 62 122-24v16L83 79z" fill="#75552e"/><path d="M0 18v15l83 46V62z" fill="#a57c43"/><path d="m41 12 41-6 28 13-41 7zM82 26l41-7 28 13-41 7zM41 39l41-7 28 13-41 7zM0 18l41-6 41 14-41 7z" fill="#f3e5c4" opacity=".9"/></g><path d="M252 158h59l-5 12h-49z" fill="#d6b77c"/><path d="M264 155c2-13 9-21 17-25-3-7-2-15 3-19 6-5 15 0 15 8 0 4-2 8-6 11 8 5 13 13 14 25z" fill="#f3e5c4" stroke="#fff1d2" stroke-width="2"/><circle cx="281" cy="107" r="13" fill="#d6b77c"/><rect x="45" y="37" width="91" height="25" rx="12" fill="#e0b860"/><text x="90" y="54" text-anchor="middle" fill="#302214" font-size="12" font-weight="800">10 NIVELES</text></svg>',
    logistica: '<svg viewBox="0 0 360 225" aria-hidden="true"><rect width="360" height="225" rx="20" fill="#171c35"/><path d="M0 162 95 120l75 27 81-66 109 40v104H0z" fill="#263250"/><path d="M25 168c49-46 72-18 113-49s64 5 101-26 71-15 98-47" fill="none" stroke="#a08cff" stroke-width="5" stroke-dasharray="8 8"/><circle cx="337" cy="46" r="12" fill="#ffb648"/><circle cx="25" cy="168" r="9" fill="#4ce0b3"/><g transform="translate(118 83)"><path d="M0 18 51 0l54 21-52 20z" fill="#f0c271"/><path d="M0 18v48l53 24V41z" fill="#c68e47"/><path d="m53 41 52-20v48L53 90z" fill="#e0a957"/><path d="m52 15 23-8 27 11-24 9z" fill="#fff2d6"/><path d="M67 16h22" stroke="#715330" stroke-width="3"/></g><rect x="47" y="37" width="100" height="25" rx="12" fill="#a08cff"/><text x="97" y="54" text-anchor="middle" fill="#171c35" font-size="12" font-weight="800">EN RUTA · 24 H</text></svg>',
    bar: '<svg viewBox="0 0 360 225" aria-hidden="true"><rect width="360" height="225" rx="20" fill="#272019"/><circle cx="86" cy="48" r="75" fill="#7b4d2c" opacity=".55"/><path d="M44 184h271" stroke="#b48b60" stroke-width="7" stroke-linecap="round"/><ellipse cx="176" cy="144" rx="101" ry="38" fill="#d2c6aa"/><ellipse cx="176" cy="139" rx="84" ry="28" fill="#fff8e9"/><circle cx="176" cy="137" r="23" fill="#d96d3c"/><path d="M160 136q16-22 32 0-16 20-32 0" fill="#82a45b"/><circle cx="167" cy="130" r="4" fill="#f5d365"/><circle cx="186" cy="143" r="4" fill="#f5d365"/><path d="M288 75h25l-3 43q-2 12-10 12t-10-12z" fill="#f3eee1"/><path d="M313 82h7q12 0 8 13-3 8-13 8" fill="none" stroke="#f3eee1" stroke-width="5"/><path d="M295 67c-7-8 5-11 0-19m10 19c-7-8 5-11 0-19" fill="none" stroke="#ffb648" stroke-width="3" stroke-linecap="round"/><rect x="42" y="32" width="81" height="25" rx="12" fill="#ff8a4c"/><text x="82" y="49" text-anchor="middle" fill="#301b11" font-size="12" font-weight="800">CARTA QR</text></svg>',
    'mapa-3d-cabanillas': '<svg viewBox="0 0 360 225" aria-hidden="true"><rect width="360" height="225" rx="20" fill="#172d31"/><path d="M0 132 93 86l77 36 87-57 103 34v126H0z" fill="#294a41"/><path d="m0 153 89-43 76 34 94-57 101 32" fill="none" stroke="#f2d794" stroke-width="8"/><path d="m54 58 26-14 25 14v31H54zM151 79l25-14 26 14v33h-51zM245 42l27-15 29 16v34h-56z" fill="#e4d7b6" stroke="#fff4d8" stroke-width="3"/><path d="M68 68h14v21H68zm98 20h15v24h-15zm99-35h15v25h-15z" fill="#6ba6a2"/><path d="M207 58c0-15 11-26 24-26s24 11 24 26c0 18-24 39-24 39s-24-21-24-39z" fill="#ff6d73"/><circle cx="231" cy="57" r="8" fill="#fff4d8"/><rect x="37" y="29" width="92" height="25" rx="12" fill="#4ce0b3"/><text x="83" y="46" text-anchor="middle" fill="#15302c" font-size="12" font-weight="800">MAPA 3D</text></svg>',
    escenas: '<svg viewBox="0 0 360 225" aria-hidden="true"><rect width="360" height="225" rx="20" fill="#25182b"/><circle cx="288" cy="43" r="86" fill="#75304f" opacity=".55"/><path d="M42 176h279M69 163l58-65 57 65M120 163l57-82 59 82M184 163l58-53 53 53" fill="none" stroke="#ef9fc0" stroke-width="3" opacity=".7"/><path d="M89 85h62l-8 37H97z" fill="#ff5e82"/><circle cx="120" cy="101" r="12" fill="#331b2d" stroke="#ffe0ef" stroke-width="3"/><path d="m225 65 34-18 34 18-34 18z" fill="#f4bb66"/><path d="M259 83v39m-20 1h40M259 122l-25 41m25-41 25 41" stroke="#f4bb66" stroke-width="5" stroke-linecap="round"/><circle cx="259" cy="65" r="7" fill="#fff3d4"/><rect x="43" y="32" width="100" height="25" rx="12" fill="#ff5e82"/><text x="93" y="49" text-anchor="middle" fill="#351729" font-size="12" font-weight="800">PLANO · LENTE</text></svg>',
    'pantxiko-notes': '<svg viewBox="0 0 360 225" aria-hidden="true"><rect width="360" height="225" rx="20" fill="#26251f"/><circle cx="285" cy="54" r="93" fill="#8a672d" opacity=".38"/><rect x="92" y="31" width="164" height="170" rx="13" fill="#fff4d8" transform="rotate(-4 92 31)"/><path d="M121 75h104M119 94h86M117 113h104" stroke="#c8bda2" stroke-width="4" stroke-linecap="round"/><path d="M121 148v19m11-30v30m11-17v17m11-39v39m11-25v25m11-45v45m11-33v33m11-22v22" stroke="#df963a" stroke-width="5" stroke-linecap="round"/><circle cx="271" cy="153" r="30" fill="#ffb648"/><path d="M271 135v35m-10-25c0-12 20-12 20 0s-20 12-20 24 20 12 20 0" fill="none" stroke="#49320e" stroke-width="4" stroke-linecap="round"/><rect x="40" y="31" width="100" height="25" rx="12" fill="#ffb648"/><text x="90" y="48" text-anchor="middle" fill="#32220b" font-size="12" font-weight="800">DICTA · GUARDA</text></svg>',
    rueda: '<svg viewBox="0 0 360 225" aria-hidden="true"><rect width="360" height="225" rx="20" fill="#152b2b"/><circle cx="276" cy="51" r="92" fill="#24705d" opacity=".4"/><path d="M73 60h75l23 24v92H73z" fill="#f1f0e9"/><path d="M148 60v27h23" fill="#d8d6ca"/><path d="M90 111h60M90 127h60M90 143h44" stroke="#6f8983" stroke-width="5" stroke-linecap="round"/><path d="M180 120h48m-10-12 12 12-12 12" fill="none" stroke="#4ce0b3" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M238 60h50l20 20v84h-70z" fill="#d5f3e8"/><path d="M288 60v22h20" fill="#9ad7c2"/><path d="M252 109h43m-43 15h43m-43 15h30" stroke="#3c8873" stroke-width="5" stroke-linecap="round"/><rect x="39" y="29" width="123" height="25" rx="12" fill="#4ce0b3"/><text x="100" y="46" text-anchor="middle" fill="#15332c" font-size="12" font-weight="800">CONVIERTE AQUÍ</text></svg>',
    'lab-studio': '<svg viewBox="0 0 360 225" aria-hidden="true"><rect width="360" height="225" rx="20" fill="#201d35"/><circle cx="278" cy="52" r="95" fill="#524286" opacity=".48"/><path d="M42 167h277v18H42z" fill="#554a76"/><rect x="93" y="72" width="169" height="91" rx="10" fill="#354354" stroke="#9e8ae0" stroke-width="3"/><rect x="114" y="91" width="58" height="45" rx="5" fill="#1b2b35" stroke="#4ce0b3" stroke-width="3"/><path d="M126 112h34m-17-12v25" stroke="#4ce0b3" stroke-width="3"/><rect x="184" y="92" width="53" height="14" rx="4" fill="#d8b15f"/><circle cx="195" cy="126" r="6" fill="#ff7f72"/><circle cx="218" cy="126" r="6" fill="#4ce0b3"/><path d="M114 147h123m-91-12v16m63-16v16" stroke="#8293a5" stroke-width="3"/><path d="M63 75 82 56l10 10-19 19m190 43 21-21 10 10-21 21" fill="none" stroke="#f4bd63" stroke-width="6" stroke-linecap="round"/><rect x="40" y="30" width="104" height="25" rx="12" fill="#9b82ef"/><text x="92" y="47" text-anchor="middle" fill="#221b38" font-size="12" font-weight="800">MONTA Y VALIDA</text></svg>'
};

if (RAIZ) iniciar().catch(err => {
    console.warn('[casos-uso]', err);
    RAIZ.classList.add('svc-error');
    RAIZ.replaceChildren(h('p', { class: 'svc-vacio-texto', text: 'No se ha podido cargar el catálogo. Recarga la página para volver a intentarlo.' }));
});

async function iniciar() {
    const resp = await fetch(DATOS_URL);
    if (!resp.ok) throw new Error(`catálogo ${resp.status}`);
    const datos = await resp.json();
    const casos = datos.casos;
    const categorias = datos.categorias;
    const nombreCat = Object.fromEntries(categorias.map(c => [c.id, c.nombre]));

    const estado = { categoria: 'todos', sector: 'todos', elegidoPorUsuario: false };

    /* ---------------------------------------------------------------- marcado */
    const cabecera = h('header', { class: 'svc-cabecera' },
        h('p', { class: 'svc-eyebrow', text: 'Casos de uso' }),
        h('h3', { class: 'svc-titulo', id: 'svc-titulo' }, 'Trabajos que ', h('em', { text: 'puedes tocar.' })),
        h('p', { class: 'svc-lead', text: 'Cada caso cuenta el problema, lo que se hizo y qué cambia. Los destacados se giran con el dedo; todos se abren y se prueban aquí mismo.' })
    );

    const chips = h('div', { class: 'svc-chips', role: 'group', 'aria-label': 'Filtrar por tipo de trabajo' });
    const opcionesCat = [{ id: 'todos', nombre: 'Todos' }, ...categorias];
    const botonesCat = opcionesCat.map(c => {
        const n = c.id === 'todos' ? casos.length : casos.filter(x => x.categoria === c.id).length;
        const b = h('button', { type: 'button', class: 'svc-chip', 'data-cat': c.id, 'aria-pressed': 'false', title: c.descripcion || 'Todos los trabajos' },
            h('span', { text: c.nombre }), h('span', { class: 'svc-chip-n', text: String(n), 'aria-label': `${n} casos` }));
        b.addEventListener('click', () => filtrar({ categoria: c.id }, true));
        return b;
    });
    chips.append(...botonesCat);

    const sectores = [...new Set(casos.map(c => c.sector))].sort((a, b) => a.localeCompare(b, 'es'));
    const selSector = h('select', { class: 'svc-sector', id: 'svc-sector', 'aria-label': 'Filtrar por sector' },
        h('option', { value: 'todos', text: 'Todos los sectores' }),
        sectores.map(s => h('option', { value: s, text: s })));
    selSector.addEventListener('change', () => filtrar({ sector: selSector.value }, true));

    const contador = h('p', { class: 'svc-contador', role: 'status', 'aria-live': 'polite' });
    const barra = h('div', { class: 'svc-barra' }, chips, h('label', { class: 'svc-sector-wrap' }, selSector), contador);

    const lista = h('ul', { class: 'svc-lista', 'aria-label': 'Casos de uso' });
    const tarjetas = casos.map(c => crearTarjeta(c));
    lista.append(...tarjetas.map(t => t.li));

    const vacio = h('div', { class: 'svc-vacio', hidden: true },
        h('p', { class: 'svc-vacio-titulo', text: '¿No ves tu caso?' }),
        h('p', { class: 'svc-vacio-texto', text: 'Aún no hay un trabajo publicado con ese filtro. Cuéntame qué necesitas y te digo cómo lo haría.' }),
        h('div', { class: 'svc-vacio-acciones' },
            h('button', { type: 'button', class: 'svc-btn svc-btn--sec', 'data-accion': 'limpiar', text: 'Ver todos los casos' }),
            h('a', { class: 'svc-btn', href: 'servicios/presupuesto.html#configurador', 'data-accion': 'presupuesto', 'data-evento': 'catalogo_vacio_presupuesto', text: 'Configurar mi proyecto →' })));
    vacio.querySelector('[data-accion="limpiar"]').addEventListener('click', () => filtrar({ categoria: 'todos', sector: 'todos' }, true));

    const dialogo = crearDialogo();

    RAIZ.replaceChildren(cabecera, barra, lista, vacio, dialogo.el);
    RAIZ.classList.add('svc-listo');
    publicarDatosEstructurados(casos, nombreCat);

    /* ----------------------------------------------------------------- tarjeta */
    function crearTarjeta(c) {
        const titId = `svc-t-${c.id}`;
        const media = h('div', { class: 'svc-media' + (c.vista3d && !c.video ? ' svc-media--3d' : '') });
        const poster = h('div', { class: 'svc-poster' });
        if (ILUSTRACIONES[c.id]) {
            poster.classList.add('svc-poster--illustration');
            poster.innerHTML = ILUSTRACIONES[c.id];
        } else if (c.imagen) {
            poster.append(h('img', { src: c.imagen, alt: `Icono de ${c.titulo}`, loading: 'lazy', decoding: 'async', width: '512', height: '512' }));
        } else {
            poster.innerHTML = ICONOS[c.categoria] || ICONOS.web;
        }
        media.append(poster);
        if (c.video) {
            const video = h('video', {
                class: 'svc-video',
                muted: true,
                loop: true,
                playsinline: true,
                preload: 'none',
                'aria-hidden': 'true'
            });
            video.dataset.src = c.video;
            const control = h('button', {
                type: 'button',
                class: 'svc-video-toggle',
                'aria-pressed': 'false',
                'aria-label': `Reproducir vista previa de ${c.titulo}`,
                text: '▶'
            });
            control.addEventListener('click', () => videos.alternar(video));
            media.append(video, control);
            videos.registrar(video, control, c.titulo);
        }
        if (c.vista3d && !c.video) {
            media.append(h('p', { class: 'svc-pista', 'aria-hidden': 'true', text: (c.demo && c.demo.pista) || 'Arrastra para girar' }));
            media.append(h('p', { class: 'svc-carga', 'aria-hidden': 'true' }, h('span'), 'Cargando 3D…'));
        }

        const meta = h('p', { class: 'svc-meta' },
            h('span', { class: 'svc-cat', text: nombreCat[c.categoria] }),
            h('span', { text: ` · ${c.sector}${c.anio ? ' · ' + c.anio : ''}` }));
        const cuerpo = h('div', { class: 'svc-cuerpo' },
            meta,
            h('h4', { class: 'svc-nombre', id: titId, text: c.titulo }),
            h('p', { class: 'svc-resumen', text: c.resumen }),
            h('p', { class: 'svc-resultado' }, h('strong', { text: c.metrica || 'Resultado' }), ' ', c.resultado),
            h('ul', { class: 'svc-tec', 'aria-label': 'Tecnologías' }, c.tecnologias.map(t => h('li', { text: t }))));

        const probar = h('a', { class: 'svc-btn svc-btn--sec', href: c.demo ? c.demo.url : c.enlace, 'aria-describedby': titId }, 'Probar demo');
        probar.addEventListener('click', e => {
            if (!dialogo.soportado) return; // sin <dialog>: el enlace abre la demo
            e.preventDefault();
            dialogo.abrir(c, probar);
        });
        const quiero = h('button', { type: 'button', class: 'svc-btn', 'aria-describedby': titId }, 'Quiero algo así ', h('span', { 'aria-hidden': 'true', text: '→' }));
        quiero.addEventListener('click', () => quieroAlgoAsi(c));
        cuerpo.append(h('div', { class: 'svc-acciones' }, probar, quiero));

        const art = h('article', { class: 'svc-card' + (c.destacado ? ' svc-card--destacado' : ''), 'aria-labelledby': titId, style: `--acc:${c.acento}` }, media, cuerpo);
        if (c.destacado) art.prepend(h('span', { class: 'svc-badge', text: 'Destacado' }));
        const li = h('li', { 'data-cat': c.categoria, 'data-id': c.id, style: `--svc-vt:svc-${c.id}` }, art);
        if (c.vista3d && !c.video) escenas.registrar(c, media);
        return { li, caso: c };
    }

    /* ----------------------------------------------------------------- filtros */
    function coincide(c) {
        return (estado.categoria === 'todos' || c.categoria === estado.categoria)
            && (estado.sector === 'todos' || c.sector === estado.sector);
    }

    function filtrar(cambios, porUsuario) {
        Object.assign(estado, cambios);
        if (porUsuario) estado.elegidoPorUsuario = true;
        const aplicar = () => {
            let visibles = 0;
            for (const t of tarjetas) {
                const ok = coincide(t.caso);
                t.li.hidden = !ok;
                if (ok) visibles++;
            }
            botonesCat.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === estado.categoria)));
            selSector.value = estado.sector;
            vacio.hidden = visibles > 0;
            contador.textContent = visibles === 1 ? '1 caso' : `${visibles} casos`;
        };
        // Mantener la barra de filtros donde está aunque cambie la altura del listado
        const antes = barra.getBoundingClientRect().top;
        const fijar = () => { const d = barra.getBoundingClientRect().top - antes; if (porUsuario && Math.abs(d) > 1) window.scrollBy(0, d); };
        if (porUsuario && document.startViewTransition && !sinMovimiento.matches && document.visibilityState === 'visible') {
            document.documentElement.classList.add('svc-vt');
            const vt = document.startViewTransition(() => { aplicar(); fijar(); });
            // Si otro filtrado empieza antes de acabar, el anterior se salta: no es un error
            vt.ready.catch(() => {});
            vt.finished.catch(() => {}).then(() => document.documentElement.classList.remove('svc-vt'));
        } else {
            aplicar();
            fijar();
        }
        if (porUsuario) {
            if (cambios.categoria) evento('catalogo_filtro', { categoria: estado.categoria });
            if (cambios.sector) evento('catalogo_sector', { sector: estado.sector });
            // El filtro en la URL solo cuando se está en Servicios
            if (/^#(servicios|contacto|casos(-[\w]+)?)?$/.test(location.hash)) {
                history.replaceState(null, '', estado.categoria === 'todos' ? '#casos' : `#casos-${estado.categoria}`);
            }
        }
        escenas.revisar();
    }

    /* --------------------------------------------- perfil de la zona 1 (hero) */
    function deperfil(valor) {
        if (!valor) return null;
        let id = valor;
        if (typeof valor === 'string' && valor.trim().startsWith('{')) { try { const o = JSON.parse(valor); id = o.id || o.perfil; } catch (e) { /* texto */ } }
        if (typeof valor === 'object') id = valor.id || valor.perfil;
        return datos.perfiles[String(id || '').toLowerCase()] || null;
    }
    document.addEventListener('sv:perfil', e => {
        const cat = deperfil(e.detail);
        if (cat && !estado.elegidoPorUsuario) filtrar({ categoria: cat, sector: 'todos' }, false);
    });

    /* ------------------------------------------------------------ estado inicial */
    const desdeHash = location.hash.match(RE_HASH);
    if (desdeHash) {
        filtrar({ categoria: desdeHash[1] || 'todos' }, false);
        estado.elegidoPorUsuario = true;
        abrirServiciosYBajar();
    } else {
        const cat = deperfil(leerSesion('sv:perfil')) || deperfil(SECCION && SECCION.dataset.perfil);
        filtrar({ categoria: cat || 'todos' }, false);
    }
    window.addEventListener('hashchange', () => {
        const m = location.hash.match(RE_HASH);
        if (!m) return;
        filtrar({ categoria: m[1] || 'todos', sector: 'todos' }, false);
        estado.elegidoPorUsuario = true;
        abrirServiciosYBajar();
    });

    function abrirServiciosYBajar() {
        const nav = document.querySelector('.nav-item[data-section="servicios"]');
        const hash = location.hash;
        const abrir = () => {
            const abierta = SECCION && !SECCION.classList.contains('content-hidden');
            if (!abierta && nav) nav.click();
            history.replaceState(null, '', hash);
            setTimeout(() => RAIZ.scrollIntoView({ behavior: sinMovimiento.matches ? 'auto' : 'smooth', block: 'start' }), abierta ? 0 : 800);
        };
        if (document.readyState !== 'complete') document.addEventListener('DOMContentLoaded', abrir, { once: true });
        else abrir();
    }

    /* ------------------------------------------------- «Quiero algo así» y demo */
    function detalleCaso(c, origen) {
        return { id: c.id, nombre: c.titulo, categoria: c.categoria, negocio: c.negocio || null, bloques: c.bloques || [], origen };
    }
    function anunciarCaso(c, origen) {
        const detail = detalleCaso(c, origen);
        guardarSesion('sv:caso', JSON.stringify(detail));
        const ev = new CustomEvent('sv:caso', { detail, cancelable: origen === 'catalogo' });
        document.dispatchEvent(ev);
        return ev;
    }
    function quieroAlgoAsi(c) {
        evento('quiero_algo_asi', { caso: c.id, origen: 'catalogo' });
        if (dialogo.abierto()) dialogo.cerrar();
        const ev = anunciarCaso(c, 'catalogo');
        if (!ev.defaultPrevented) irAlPresupuesto(c);
    }

    function irAlPresupuesto(c) {
        const url = new URL('servicios/presupuesto.html', location.href);
        url.searchParams.set('caso', c.id);
        url.hash = 'configurador';
        location.href = url.href;
    }

    /* ------------------------------------------------------------ diálogo demo */
    function crearDialogo() {
        const el = h('dialog', { class: 'svc-dlg', 'aria-labelledby': 'svc-dlg-titulo' });
        const soportado = typeof el.showModal === 'function';
        const frame = h('iframe', { title: 'Demo interactiva', loading: 'lazy' });
        const carga = h('div', { class: 'svc-dlg-carga', 'aria-hidden': 'true' }, h('span'));
        const meta = h('p', { class: 'svc-meta' });
        const titulo = h('h3', { class: 'svc-dlg-titulo', id: 'svc-dlg-titulo' });
        const historia = h('dl', { class: 'svc-historia' });
        const tec = h('ul', { class: 'svc-tec', 'aria-label': 'Tecnologías' });
        const cita = h('blockquote', { class: 'svc-cita', hidden: true });
        const quiero = h('button', { type: 'button', class: 'svc-btn' }, 'Quiero algo así ', h('span', { 'aria-hidden': 'true', text: '→' }));
        const nueva = h('a', { class: 'svc-btn svc-btn--sec', target: '_blank', rel: 'noopener', 'data-evento': 'caso_pantalla_completa' }, 'Pantalla completa ', h('span', { 'aria-hidden': 'true', text: '↗' }));
        const cerrarBtn = h('button', { type: 'button', class: 'svc-dlg-cerrar', 'aria-label': 'Cerrar la demo', text: '✕' });
        el.append(
            h('div', { class: 'svc-dlg-caja' },
                h('div', { class: 'svc-dlg-demo' }, carga, frame),
                h('div', { class: 'svc-dlg-info' }, meta, titulo, historia, tec, cita, h('div', { class: 'svc-acciones' }, quiero, nueva))),
            cerrarBtn);

        let actual = null;
        let origen = null;
        frame.addEventListener('load', () => { if (frame.src && frame.src !== 'about:blank') el.classList.add('is-cargado'); });
        cerrarBtn.addEventListener('click', () => cerrar());
        el.addEventListener('close', () => {
            frame.src = 'about:blank';
            el.classList.remove('is-cargado');
            escenas.pausar('dialogo', false);
            if (origen && origen.isConnected) origen.focus({ preventScroll: true });
            actual = null;
        });
        el.addEventListener('click', e => { if (e.target === el) cerrar(); });
        quiero.addEventListener('click', () => { if (actual) quieroAlgoAsi(actual); });

        function abrir(c, desde) {
            actual = c;
            origen = desde;
            el.style.setProperty('--acc', c.acento);
            meta.replaceChildren(h('span', { class: 'svc-cat', text: nombreCat[c.categoria] }), ` · ${c.sector}`);
            titulo.textContent = c.titulo;
            historia.replaceChildren(
                h('dt', { text: 'El reto' }), h('dd', { text: c.reto }),
                h('dt', { text: 'Lo que se hizo' }), h('dd', { text: c.solucion }),
                h('dt', { text: 'Qué cambia' }), h('dd', {}, c.metrica ? h('strong', { text: c.metrica + ' · ' }) : null, c.resultado));
            tec.replaceChildren(...c.tecnologias.map(t => h('li', { text: t })));
            cita.hidden = !c.testimonio;
            if (c.testimonio) cita.textContent = `«${c.testimonio}»`;
            nueva.href = c.enlace;
            nueva.setAttribute('data-evento-caso', c.id);
            el.classList.remove('is-cargado');
            escenas.pausar('dialogo', true);
            el.showModal();
            frame.src = c.demo.url;
            evento('caso_demo_abierta', { caso: c.id, categoria: c.categoria });
            anunciarCaso(c, 'demo');
            cerrarBtn.focus();
        }
        function cerrar() { if (el.open) el.close(); }
        return { el, soportado, abrir, cerrar, abierto: () => el.open };
    }
}

/* ======================================================================
   GESTOR DE ESCENAS 3D
   ====================================================================== */
const escenas = (() => {
    const registradas = new Map(); // media → { caso, escena|null, visible, ratio }
    const pausas = new Set();
    let threeP = null;
    let webgl = null;

    const hayWebGL = () => {
        if (webgl !== null) return webgl;
        try {
            const c = document.createElement('canvas');
            webgl = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
        } catch (e) { webgl = false; }
        return webgl;
    };
    const cargarThree = () => threeP || (threeP = Promise.all([import(THREE_URL), import(ROUNDED_URL)])
        .then(([THREE, rb]) => ({ THREE, RoundedBoxGeometry: rb.RoundedBoxGeometry })));

    const io = 'IntersectionObserver' in window ? new IntersectionObserver(entradas => {
        for (const en of entradas) {
            const r = registradas.get(en.target);
            if (!r) continue;
            r.visible = en.isIntersecting;
            r.ratio = en.intersectionRatio;
        }
        revisar();
    }, { rootMargin: '240px 0px', threshold: [0, .25, .5, .75, 1] }) : null;

    function registrar(caso, media) {
        registradas.set(media, { caso, escena: null, visible: false, ratio: 0, creando: false });
        if (!hayWebGL() || !io) { media.classList.add('sin-3d'); return; }
        io.observe(media);
    }

    function distanciaAlCentro(media) {
        const r = media.getBoundingClientRect();
        return Math.abs((r.top + r.bottom) / 2 - innerHeight / 2);
    }

    // Decide qué escenas viven: las visibles más cercanas al centro, hasta MAX_ESCENAS
    function revisar() {
        if (!hayWebGL()) return;
        const candidatas = [...registradas.entries()]
            .filter(([m, r]) => r.visible && !m.closest('[hidden]') && !m.classList.contains('sin-3d'))
            .sort((a, b) => distanciaAlCentro(a[0]) - distanciaAlCentro(b[0]))
            .slice(0, MAX_ESCENAS)
            .map(([m]) => m);
        for (const [m, r] of registradas) {
            if (!candidatas.includes(m) && r.escena) { r.escena.liberar(); r.escena = null; }
        }
        for (const m of candidatas) {
            const r = registradas.get(m);
            if (!r.escena && !r.creando) crear(m, r);
        }
        for (const r of registradas.values()) if (r.escena) r.escena.animar(pausas.size === 0 && document.visibilityState === 'visible');
    }

    async function crear(media, r) {
        r.creando = true;
        media.classList.add('is-cargando');
        try {
            const lib = await cargarThree();
            // Puede haber salido de pantalla mientras se descargaba
            if (!r.visible || media.closest('[hidden]')) return;
            r.escena = montarEscena(lib, media, r.caso, () => { r.escena = null; media.classList.add('sin-3d'); });
            revisar();
        } catch (e) {
            console.warn('[casos-uso] 3D', e);
            media.classList.add('sin-3d');
        } finally {
            r.creando = false;
            media.classList.remove('is-cargando');
        }
    }

    function pausar(motivo, si) {
        if (si) pausas.add(motivo); else pausas.delete(motivo);
        revisar();
    }

    document.addEventListener('visibilitychange', revisar);
    if (SECCION) SECCION.addEventListener('sv:visor', e => {
        pausar('visor', !!e.detail);
        videos.pausar('visor', !!e.detail);
    });
    addEventListener('scroll', () => { if (!revisar.pendiente) { revisar.pendiente = true; requestAnimationFrame(() => { revisar.pendiente = false; revisar(); }); } }, { passive: true });

    return { registrar, revisar, pausar };
})();

function crearGestorVideos() {
    const reducirMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
    const registradas = new Map();
    const pausas = new Set();

    function actualizarControl(registro) {
        const enMarcha = !registro.video.paused && !registro.video.ended;
        registro.control.setAttribute('aria-pressed', String(enMarcha));
        registro.control.setAttribute('aria-label', `${enMarcha ? 'Pausar' : 'Reproducir'} vista previa de ${registro.titulo}`);
        registro.control.textContent = enMarcha ? 'Ⅱ' : '▶';
    }

    function cargar(video) {
        if (video.hasAttribute('src')) return;
        video.src = new URL(video.dataset.src, document.baseURI).href;
        video.load();
    }

    function distanciaAlCentro(video) {
        const rect = video.getBoundingClientRect();
        return Math.abs((rect.top + rect.bottom) / 2 - innerHeight / 2);
    }

    function reproducir(registro) {
        if (!registro.video.hasAttribute('src')) cargar(registro.video);
        if (!registro.video.paused || registro.autoplayBloqueado) return;
        const intento = registro.video.play();
        if (intento && typeof intento.catch === 'function') {
            intento.catch(error => {
                if (error.name === 'NotAllowedError') registro.autoplayBloqueado = true;
                else if (error.name !== 'AbortError') console.warn(`[casos-uso] No se pudo reproducir ${registro.titulo}`, error);
                actualizarControl(registro);
            });
        }
    }

    function sincronizar() {
        const candidatas = [...registradas.values()]
            .filter(r => r.visible && !r.error && !r.pausaUsuario)
            .sort((a, b) => distanciaAlCentro(a.video) - distanciaAlCentro(b.video));
        const manual = candidatas.find(r => r.manual);
        const activa = pausas.size === 0 && document.visibilityState === 'visible';
        const elegida = activa ? (manual || (!reducirMovimiento.matches ? candidatas[0] : null)) : null;

        for (const registro of registradas.values()) {
            if (registro === elegida) reproducir(registro);
            else registro.video.pause();
        }
    }

    function registrar(video, control, titulo) {
        const registro = { video, control, titulo, visible: false, pausaUsuario: false, manual: false, error: false, autoplayBloqueado: false };
        registradas.set(video, registro);
        actualizarControl(registro);
        video.addEventListener('loadeddata', () => video.classList.add('svc-video-listo'), { once: true });
        video.addEventListener('play', () => actualizarControl(registro));
        video.addEventListener('pause', () => actualizarControl(registro));
        video.addEventListener('error', () => {
            registro.error = true;
            control.disabled = true;
            control.setAttribute('aria-label', `Vista previa no disponible de ${titulo}`);
            control.textContent = '×';
            console.warn(`[casos-uso] No se pudo cargar el vídeo de ${titulo}`, video.currentSrc);
        }, { once: true });
        if (observador) observador.observe(video);
        else evaluarVisibilidad();
    }

    function alternar(video) {
        const registro = registradas.get(video);
        if (!registro || registro.error) return;
        if (!video.paused) {
            registro.pausaUsuario = true;
            registro.manual = false;
        } else {
            registro.pausaUsuario = false;
            registro.manual = true;
            registro.autoplayBloqueado = false;
        }
        sincronizar();
    }

    function pausar(motivo, si) {
        if (si) pausas.add(motivo);
        else pausas.delete(motivo);
        sincronizar();
    }

    function evaluarVisibilidad() {
        for (const registro of registradas.values()) {
            const rect = registro.video.getBoundingClientRect();
            registro.visible = rect.bottom >= -140 && rect.top <= innerHeight + 140;
            if (registro.visible) cargar(registro.video);
        }
        sincronizar();
    }

    const observador = 'IntersectionObserver' in window ? new IntersectionObserver(entradas => {
        for (const entrada of entradas) {
            const registro = registradas.get(entrada.target);
            if (!registro) continue;
            registro.visible = entrada.isIntersecting;
            if (registro.visible) cargar(registro.video);
        }
        sincronizar();
    }, { rootMargin: '140px 0px' }) : null;

    document.addEventListener('visibilitychange', sincronizar);
    reducirMovimiento.addEventListener('change', sincronizar);
    if (!observador) {
        addEventListener('scroll', evaluarVisibilidad, { passive: true });
        addEventListener('resize', evaluarVisibilidad);
    }

    return { registrar, alternar, pausar };
}

const videos = crearGestorVideos();

/* Una escena: renderer, cámara, luz, modelo y giro con el dedo */
function montarEscena({ THREE, RoundedBoxGeometry }, media, caso, alPerderContexto) {
    const canvas = document.createElement('canvas');
    canvas.className = 'svc-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    media.prepend(canvas);

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: !tactil.matches, alpha: true, powerPreference: 'low-power' });
    } catch (e) {
        canvas.remove();
        alPerderContexto();
        return null;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, tactil.matches ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const escena = new THREE.Scene();
    const camara = new THREE.PerspectiveCamera(32, 1, .1, 50);
    camara.position.set(0, 1.1, 6.2);
    camara.lookAt(0, 0, 0);
    escena.add(new THREE.HemisphereLight(0xffffff, 0x30304a, 1.6));
    const sol = new THREE.DirectionalLight(0xffffff, 2.4);
    sol.position.set(3, 5, 4);
    escena.add(sol);
    const contra = new THREE.DirectionalLight(new THREE.Color(caso.acento), 1.2);
    contra.position.set(-4, 2, -3);
    escena.add(contra);

    const grupo = new THREE.Group();
    grupo.add(...modelo(THREE, RoundedBoxGeometry, caso));
    grupo.rotation.x = .35;
    escena.add(grupo);

    /* tamaño */
    const ajustar = () => {
        const w = media.clientWidth, hgt = media.clientHeight;
        if (!w || !hgt) return;
        renderer.setSize(w, hgt, false);
        camara.aspect = w / hgt;
        camara.updateProjectionMatrix();
        pedir();
    };
    const ro = new ResizeObserver(ajustar);
    ro.observe(media);

    /* giro con el dedo (horizontal gira; vertical deja hacer scroll) */
    let arrastre = null, vel = 0;
    const abajo = e => {
        arrastre = { x: e.clientX, y: e.clientY, rx: grupo.rotation.x };
        media.classList.add('is-tocado');
        canvas.setPointerCapture(e.pointerId);
    };
    const mover = e => {
        if (!arrastre) return;
        const dx = e.clientX - arrastre.x;
        const dy = e.clientY - arrastre.y;
        vel = dx * .012;
        grupo.rotation.y += vel;
        grupo.rotation.x = Math.max(-.6, Math.min(1, arrastre.rx + dy * .006));
        arrastre.x = e.clientX;
        pedir();
    };
    const arriba = () => { arrastre = null; };
    canvas.addEventListener('pointerdown', abajo);
    canvas.addEventListener('pointermove', mover);
    canvas.addEventListener('pointerup', arriba);
    canvas.addEventListener('pointercancel', arriba);

    /* contexto perdido: se libera y queda la imagen de respaldo */
    const perdido = e => { e.preventDefault(); liberar(); alPerderContexto(); };
    canvas.addEventListener('webglcontextlost', perdido);

    /* fps en ?debug */
    let fpsEl = null, frames = 0, tFps = performance.now();
    if (DEBUG) { fpsEl = document.createElement('span'); fpsEl.className = 'svc-fps'; media.append(fpsEl); }

    // Bucle de render solo mientras hace falta: con la escena visible y, si se
    // pide menos movimiento, solo durante el gesto y su inercia.
    let animando = false, corriendo = false;
    const reloj = new THREE.Clock();
    const hayMovimiento = () => !sinMovimiento.matches || arrastre || Math.abs(vel) > .0005;
    function cuadro() {
        const dt = Math.min(reloj.getDelta(), .05);
        if (!arrastre) {
            vel *= .92;
            grupo.rotation.y += vel;
            if (!sinMovimiento.matches) grupo.rotation.y += dt * .45;
        }
        renderer.render(escena, camara);
        if (fpsEl) {
            frames++;
            const ahora = performance.now();
            if (ahora - tFps > 500) { fpsEl.textContent = `${Math.round(frames * 1000 / (ahora - tFps))} fps`; frames = 0; tFps = ahora; }
        }
        if (!(animando && hayMovimiento())) { renderer.setAnimationLoop(null); corriendo = false; }
    }
    function pedir() {
        if (!renderer || corriendo) return;
        corriendo = true;
        reloj.getDelta();
        renderer.setAnimationLoop(cuadro);
    }
    function animar(si) {
        if (!renderer || si === animando) return;
        animando = si;
        if (si) pedir();
        else { renderer.setAnimationLoop(null); corriendo = false; }
    }

    media.classList.add('con-3d');
    ajustar();

    function liberar() {
        if (!renderer) return;
        renderer.setAnimationLoop(null);
        ro.disconnect();
        canvas.removeEventListener('webglcontextlost', perdido);
        escena.traverse(o => {
            if (o.geometry) o.geometry.dispose();
            if (o.material) [].concat(o.material).forEach(m => m.dispose());
        });
        renderer.dispose();
        renderer.forceContextLoss();
        renderer = null;
        canvas.remove();
        if (fpsEl) fpsEl.remove();
        media.classList.remove('con-3d', 'is-tocado');
    }

    return { animar, liberar };
}

/* Modelos procedurales ligeros: sin descargas, solo geometría */
function modelo(THREE, RoundedBoxGeometry, caso) {
    const acento = new THREE.Color(caso.acento);
    const oscuro = acento.clone().multiplyScalar(.45);
    const metal = new THREE.MeshStandardMaterial({ color: acento, metalness: .35, roughness: .38 });
    const mate = new THREE.MeshStandardMaterial({ color: oscuro, metalness: .1, roughness: .7 });

    if (caso.vista3d === 'pieza') {
        // Brida mecanizada: disco con agujeros pasantes y cubo central
        const forma = new THREE.Shape();
        forma.absarc(0, 0, 1.25, 0, Math.PI * 2, false);
        const centro = new THREE.Path();
        centro.absarc(0, 0, .38, 0, Math.PI * 2, true);
        forma.holes.push(centro);
        for (let i = 0; i < 6; i++) {
            const a = i / 6 * Math.PI * 2;
            const p = new THREE.Path();
            p.absarc(Math.cos(a) * .86, Math.sin(a) * .86, .13, 0, Math.PI * 2, true);
            forma.holes.push(p);
        }
        const disco = new THREE.ExtrudeGeometry(forma, { depth: .28, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 3, curveSegments: 40 });
        disco.center();
        const d = new THREE.Mesh(disco, metal);
        d.rotation.x = -Math.PI / 2;
        const cubo = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .62, 48, 1, true), metal);
        cubo.position.y = .3;
        const anillo = new THREE.Mesh(new THREE.TorusGeometry(.5, .045, 12, 48), mate);
        anillo.rotation.x = Math.PI / 2;
        anillo.position.y = .62;
        return [d, cubo, anillo];
    }

    if (caso.vista3d === 'peon') {
        const perfil = [
            [0, 0], [.78, 0], [.8, .1], [.72, .18], [.7, .26], [.55, .34], [.5, .42],
            [.36, .5], [.3, .9], [.26, 1.3], [.42, 1.38], [.42, 1.46], [.24, 1.52],
            [.36, 1.68], [.4, 1.86], [.34, 2.04], [.2, 2.16], [0, 2.2]
        ].map(([x, y]) => new THREE.Vector2(x, y));
        const peon = new THREE.Mesh(new THREE.LatheGeometry(perfil, 56), new THREE.MeshStandardMaterial({ color: acento, metalness: .05, roughness: .32 }));
        peon.position.y = -1.1;
        const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, .08, 4), mate);
        base.rotation.y = Math.PI / 4;
        base.position.y = -1.15;
        return [peon, base];
    }

    // 'caja': paquete con precinto y cotas
    const caja = new THREE.Mesh(new RoundedBoxGeometry(1.9, 1.25, 1.35, 4, .06), new THREE.MeshStandardMaterial({ color: acento, metalness: 0, roughness: .8 }));
    const cinta = new THREE.Mesh(new THREE.BoxGeometry(.34, 1.27, 1.37), mate);
    const aristas = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(2.05, 1.4, 1.5)),
        new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: .08, gapSize: .06, transparent: true, opacity: .55 }));
    aristas.computeLineDistances();
    return [caja, cinta, aristas];
}

/* ======================================================================
   DATOS ESTRUCTURADOS (CreativeWork) para que Google entienda el portfolio
   ====================================================================== */
function publicarDatosEstructurados(casos, nombreCat) {
    const base = 'https://rubenpantxo.com/';
    const ld = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        '@id': base + '#casos',
        name: 'Casos de uso de Rubenpantxo',
        itemListElement: casos.map((c, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
                '@type': 'CreativeWork',
                '@id': base + '#caso-' + c.id,
                name: c.titulo,
                description: c.resumen,
                url: new URL(c.enlace, base).href,
                genre: nombreCat[c.categoria],
                about: c.sector,
                keywords: [...c.etiquetas, ...c.tecnologias].join(', '),
                dateCreated: c.anio ? String(c.anio) : undefined,
                image: c.imagen ? new URL(c.imagen, base).href : undefined,
                inLanguage: 'es',
                creator: { '@id': base + '#ruben' }
            }
        }))
    };
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.id = 'svc-ld';
    s.textContent = JSON.stringify(ld);
    document.head.append(s);
}
