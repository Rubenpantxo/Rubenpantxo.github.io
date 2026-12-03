// ============================================================
// FILTROS DE PROYECTO
// Filtran el catálogo inferior sin sustituir el contenido anterior.
//
// - Botones nativos agrupados con aria-pressed y anuncio aria-live.
// - La selección sincroniza el perfil con las demás zonas.
// - Perfil inicial: ?perfil= en la URL → el último de la sesión →
//   DEFECTO. Se guarda en sessionStorage 'sv:perfil' (texto con el id)
//   y en data-perfil de #servicios.
// - Contrato con las demás zonas: en document se lanza
//   CustomEvent('sv:perfil', { detail: { id, perfil, nombre, origen } })
//   al arrancar y en cada cambio. id y perfil valen lo mismo.
// - Analítica (si hay consentimiento, vía window.rpEvento): hero_visto,
//   hero_perfil.
// Sin variables globales; las clases van con prefijo .hs-
// ============================================================
import { PERFILES, DEFECTO, ALIAS } from './hero-selector.datos.js';

export const EVENTO = 'sv:perfil';
export const CLAVE_SESION = 'sv:perfil';

const instancias = new WeakMap();

const leerSesion = () => {
    try { return sessionStorage.getItem(CLAVE_SESION); } catch { return null; }
};
const guardarSesion = id => {
    try { sessionStorage.setItem(CLAVE_SESION, id); } catch { /* modo privado o almacenamiento bloqueado */ }
};

/** Normaliza un id que llega de fuera (URL, sesión); null si no es válido. */
export function normalizar(valor) {
    if (!valor) return null;
    const v = String(valor).trim().toLowerCase();
    const id = ALIAS[v] || v;
    return Object.prototype.hasOwnProperty.call(PERFILES, id) ? id : null;
}

/** Perfil con el que arranca y de dónde sale. */
export function perfilInicial(search = location.search) {
    const deUrl = normalizar(new URLSearchParams(search).get('perfil'));
    if (deUrl) return { id: deUrl, origen: 'url' };
    const deSesion = normalizar(leerSesion());
    if (deSesion) return { id: deSesion, origen: 'sesion' };
    return { id: DEFECTO, origen: 'inicio' };
}

const evento = (nombre, params) => {
    if (typeof window.rpEvento === 'function') window.rpEvento(nombre, params);
};

/**
 * Monta los filtros de perfil sobre su contenedor.
 * @param {HTMLElement} contenedor  el bloque [data-zona="hero-selector"]
 * @param {object} [opciones]
 * @param {HTMLElement} [opciones.seccion]  donde poner data-perfil (por defecto, #servicios)
 * @param {string} [opciones.perfil]        fuerza el perfil inicial
 * @returns {{ elegir(id: string): void, actual(): string, destroy(): void }}
 */
export function init(contenedor, opciones = {}) {
    if (!contenedor) throw new Error('hero-selector: falta el contenedor');
    if (instancias.has(contenedor)) return instancias.get(contenedor);

    const seccion = opciones.seccion || contenedor.closest('section') || document.getElementById('servicios');
    const tabs = Array.from(contenedor.querySelectorAll('button[data-perfil]'));
    const aviso = contenedor.querySelector('[data-hs="aviso"]');
    const quitar = [];
    const on = (el, tipo, fn, opt) => { el.addEventListener(tipo, fn, opt); quitar.push(() => el.removeEventListener(tipo, fn, opt)); };

    // La hoja de estilos llega sin bloquear el primer pintado; si aún no está, que cargue ya
    const hoja = document.getElementById('css-hero-sel');
    if (hoja && hoja.media !== 'all') hoja.media = 'all';

    let actual = null;

    function escribir(id) {
        const p = PERFILES[id];
        contenedor.style.setProperty('--hs-acc', p.acento);
        contenedor.dataset.perfil = id;
    }

    function marcar(id) {
        tabs.forEach(t => {
            const si = t.dataset.perfil === id;
            t.setAttribute('aria-pressed', String(si));
        });
    }

    function anunciar(id, origen) {
        const p = PERFILES[id];
        if (aviso && origen !== 'inicio' && origen !== 'url' && origen !== 'sesion') {
            aviso.textContent = `${p.etiqueta} seleccionada.`;
        }
        if (seccion) seccion.dataset.perfil = id;
        guardarSesion(id);
        document.dispatchEvent(new CustomEvent(EVENTO, { detail: { id, perfil: id, nombre: p.etiqueta, origen } }));
    }

    function elegir(id, origen = 'api') {
        id = normalizar(id);
        if (!id || id === actual) return;
        const primera = actual === null;
        actual = id;
        marcar(id);
        escribir(id);
        anunciar(id, origen);
        if (!primera) evento('hero_perfil', { perfil: id, origen });
    }

    /* ---------- Filtros ---------- */
    tabs.forEach(t => on(t, 'click', e => {
        elegir(t.dataset.perfil, e.detail === 0 ? 'teclado' : 'clic');
    }));

    /* ---------- Hero visto (una vez por carga) ---------- */
    let io = null;
    if (typeof IntersectionObserver === 'function') {
        io = new IntersectionObserver(entradas => {
            if (!entradas.some(en => en.isIntersecting)) return;
            evento('hero_visto', { perfil: actual });
            io.disconnect();
        }, { threshold: 0.5 });
        io.observe(contenedor);
    }

    // Arranque
    const ini = opciones.perfil ? { id: normalizar(opciones.perfil) || DEFECTO, origen: 'inicio' } : perfilInicial();
    elegir(ini.id, ini.origen);
    contenedor.classList.add('is-listo');

    const api = {
        elegir: id => elegir(id, 'api'),
        actual: () => actual,
        destroy() {
            quitar.forEach(f => f());
            if (io) io.disconnect();
            contenedor.classList.remove('is-listo');
            instancias.delete(contenedor);
        }
    };
    instancias.set(contenedor, api);
    return api;
}

/** Desmonta el selector montado en ese contenedor. */
export function destroy(contenedor) {
    const api = instancias.get(contenedor);
    if (api) api.destroy();
}

// Montaje automático cuando se carga desde index.html
const auto = typeof document !== 'undefined' && document.querySelector('[data-zona="hero-selector"]');
if (auto) init(auto);
