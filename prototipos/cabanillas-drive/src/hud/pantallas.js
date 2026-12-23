// Pantallas de inicio, pausa, controles y créditos (marcado en index.html).
// Estados: «inicio» (cargando o esperando a Jugar) → «jugando» ⇄ «pausa» o «mapa» (minimapa
// ampliado, también en pausa). Esc o P pausan; Esc o el minimapa cierran el mapa.
import { CALIDAD } from '../config/calidad.js';
import { NOMBRES, ORDEN, ponCalidad } from '../config/nivel.js';
import { DIA } from '../config/dia.js';
import { creaAjustes } from './ajustes.js';
import { estadoDescargas, marcaAvance } from './progresoCarga.js';

// Sin noticias de la carga durante este tiempo, se ofrece recargar o bajar la calidad
const MS_ATASCO = 25000;

export function creaPantallas({ alCambiar }) {
  const $ = (id) => document.getElementById(id);
  const inicio = $('inicio');
  const pausa = $('pausa');
  const controles = $('controles');
  const creditos = $('creditos');
  const reporte = $('reporte');
  const mapa = $('mapa');
  const jugar = $('jugar');
  const barra = $('barra-carga');
  const textoCarga = $('estado-carga');
  const atasco = inicio.querySelector('.atasco');
  let estado = 'inicio';
  let cargando = true;
  let etapa = '';
  let fraccion = 0;
  let preparando = false;

  const cambia = (nuevo) => {
    estado = nuevo;
    inicio.hidden = nuevo !== 'inicio';
    pausa.hidden = nuevo !== 'pausa';
    mapa.hidden = nuevo !== 'mapa';
    if (nuevo !== 'pausa') controles.hidden = reporte.hidden = true;
    alCambiar(nuevo);
  };

  // Progreso: las descargas llenan la barra hasta el 85 %; el resto, preparar física y HUD
  const mb = (b) => (b / 1048576).toLocaleString('es-ES', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  function pintaCarga() {
    if (!cargando) return;
    const { recibido, total, msSinAvance } = estadoDescargas(CALIDAD.descargaEstimadaMB * 1048576);
    const error = etapa.startsWith('Error') || etapa.startsWith('La gráfica');
    let texto = etapa;
    let f = total ? 0.85 * Math.min(1, recibido / total) : 0;
    if (/física/i.test(etapa)) preparando = true;   // lo grande ya ha llegado; quedan detalles
    if (preparando) f = Math.max(f, 0.9);
    else if (!error && recibido < total) texto = `Descargando ${mb(recibido)} de ${mb(total)} MB`;
    fraccion = Math.max(fraccion, f);
    barra.style.width = `${Math.round(fraccion * 100)}%`;
    if (!error && msSinAvance > MS_ATASCO) texto = 'La carga va muy lenta o se ha atascado';
    textoCarga.textContent = texto || (preparando ? 'Casi listo…' : 'Cargando…');
    atasco.hidden = !(error || msSinAvance > MS_ATASCO);
  }
  const reloj = setInterval(pintaCarga, 250);
  // Lo que escribe el juego durante la carga («Preparando la física…», errores) pasa por aquí
  const etapaCarga = {
    get textContent() { return etapa; },
    set textContent(t) { etapa = String(t ?? ''); marcaAvance(); pintaCarga(); },
  };
  inicio.querySelectorAll('[data-recarga]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.recarga) ponCalidad(b.dataset.recarga);
    else location.reload();
  }));

  jugar.addEventListener('click', () => cambia('jugando'));
  // Empezar sin el salto en paracaídas, en el coche como siempre (main.js escucha el aviso)
  $('jugar-calle').addEventListener('click', () => {
    cambia('jugando');
    window.dispatchEvent(new CustomEvent('cabanillas:inicioCalle'));
  });
  // Ir directo al menú de las fiestas (main.js escucha el aviso)
  $('jugar-fiestas').addEventListener('click', () => {
    cambia('jugando');
    window.dispatchEvent(new CustomEvent('cabanillas:inicioFiestas'));
  });
  document.querySelectorAll('[data-abre]').forEach((b) => b.addEventListener('click', () => {
    $(b.dataset.abre).hidden = false;
    $(b.dataset.abre).querySelector('button')?.focus();
  }));
  document.querySelectorAll('[data-cierra]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.cierra === 'pausa') cambia('jugando');
    else $(b.dataset.cierra).hidden = true;
  }));
  $('boton-menu').addEventListener('click', () => { if (estado === 'jugando') cambia('pausa'); });
  window.addEventListener('cabanillas:mapa', () => { if (estado === 'jugando') cambia('mapa'); });
  $('mapa-cerrar').addEventListener('click', () => cambia('jugando'));

  // Controles: pestañas teclado / táctil (empieza por la del aparato)
  const pestanas = controles.querySelectorAll('[role="tab"]');
  const muestraVista = (vista) => {
    pestanas.forEach((p) => p.setAttribute('aria-selected', String(p.dataset.vista === vista)));
    controles.querySelectorAll('.vista').forEach((v) => { v.hidden = v.dataset.vista !== vista; });
  };
  pestanas.forEach((p) => p.addEventListener('click', () => muestraVista(p.dataset.vista)));
  muestraVista(matchMedia('(pointer: coarse)').matches ? 'tactil' : 'teclado');

  // Ajustes: al mover los botones táctiles se apartan la pausa y los controles
  creaAjustes({
    alEditar(si) {
      controles.hidden = si;
      pausa.hidden = si || estado !== 'pausa';
    },
  });

  // Calidad: se guarda y se aplica recargando. «Automática» vuelve a medir el aparato
  document.querySelectorAll('[data-calidad]').forEach((sel) => {
    const opciones = [['auto', CALIDAD.origen === 'auto' ? `Automática (${NOMBRES[CALIDAD.nivel].toLowerCase()})` : 'Automática'],
      ...[...ORDEN].reverse().map((q) => [q, NOMBRES[q]])];
    sel.replaceChildren(...opciones.map(([valor, texto]) => new Option(texto, valor)));
    sel.value = CALIDAD.origen === 'auto' ? 'auto' : CALIDAD.nivel;
    sel.addEventListener('change', () => ponCalidad(sel.value));
  });

  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape' && e.code !== 'KeyP') return;
    // Escribiendo (p. ej. un reporte), la P es una letra; Esc sigue cerrando
    if (e.code === 'KeyP' && esCampoDeTexto(e.target)) return;
    if (!reporte.hidden) { reporte.hidden = true; return; }
    if (!creditos.hidden) { creditos.hidden = true; return; }
    if (!controles.hidden) { controles.hidden = true; return; }
    if (estado === 'mapa') { cambia('jugando'); return; }
    if (estado === 'jugando') cambia('pausa');
    else if (estado === 'pausa') cambia('jugando');
  });

  // Hora del día: las opciones están desde el principio (antes esperaban al cielo y el
  // desplegable salía vacío); lo elegido antes de que exista el ciclo se aplica al crearlo
  const selectoresHora = document.querySelectorAll('[data-hora]');
  let ciclo = null;
  let horaPendiente = null;
  for (const sel of selectoresHora) {
    for (const [valor, { nombre }] of Object.entries(DIA.modos)) {
      const o = document.createElement('option');
      o.value = valor;
      o.textContent = nombre;
      sel.append(o);
    }
    sel.value = modoGuardado();
    sel.addEventListener('change', () => {
      if (ciclo) ciclo.ponModo(sel.value);
      else horaPendiente = sel.value;
      const modo = ciclo?.modo ?? sel.value;
      selectoresHora.forEach((s) => { s.value = modo; });
    });
  }
  function ponHoras(c) {
    ciclo = c;
    if (horaPendiente) ciclo.ponModo(horaPendiente);
    selectoresHora.forEach((s) => { s.value = ciclo.modo; });
    // Al abrir la pausa, el selector refleja el modo
    new MutationObserver(() => selectoresHora.forEach((s) => { s.value = ciclo.modo; }))
      .observe(pausa, { attributes: true, attributeFilter: ['hidden'] });
  }

  // «Ir a…»: lista de lugares; al elegir uno se cierra la pausa
  function ponLugares(lugares, alElegir) {
    const sel = $('ir-a');
    for (const l of lugares) {
      const o = document.createElement('option');
      o.value = l.nombre;
      o.textContent = `${l.icono} ${l.nombre}`;
      sel.append(o);
    }
    sel.closest('label').hidden = !lugares.length;
    sel.addEventListener('change', () => {
      if (!sel.value) return;
      alElegir(sel.value);
      sel.value = '';
      cambia('jugando');
    });
  }

  function ponVehiculos(lista, seleccionado, alElegir, disponible) {
    const select = $('vehiculo');
    const etiqueta = select.closest('label');
    for (const vehiculo of lista) {
      const opcion = document.createElement('option');
      opcion.value = vehiculo.id;
      opcion.textContent = vehiculo.nombre;
      select.append(opcion);
    }
    const actualiza = () => {
      etiqueta.hidden = lista.length < 2 || !disponible();
      select.value = seleccionado();
    };
    select.addEventListener('change', () => {
      if (!alElegir(select.value)) select.value = seleccionado();
      actualiza();
    });
    new MutationObserver(actualiza).observe(pausa, { attributes: true, attributeFilter: ['hidden'] });
    actualiza();
  }

  // «Fiestas»: entrar a un modo o volver al pueblo; al elegir se cierra la pausa. «enFiestas»
  // dice si se está dentro, para ofrecer «Volver al pueblo»
  function ponFiestas(alElegir, enFiestas) {
    const sel = $('fiestas');
    const salir = sel.querySelector('[value="salir"]');
    const dejar = sel.querySelector('[value="dejar"]');
    new MutationObserver(() => { salir.hidden = !enFiestas(); dejar.hidden = !enFiestas('partida'); sel.value = ''; })
      .observe(pausa, { attributes: true, attributeFilter: ['hidden'] });
    sel.addEventListener('change', () => {
      if (!sel.value) return;
      alElegir(sel.value);
      sel.value = '';
      cambia('jugando');
    });
  }

  // «Saltarse el salto» en la pausa: solo mientras se puede (en el avión, cayendo o planeando)
  function ponSalto(puedeOmitir, alOmitir) {
    const boton = $('omitir-salto');
    new MutationObserver(() => { boton.hidden = !puedeOmitir(); })
      .observe(pausa, { attributes: true, attributeFilter: ['hidden'] });
    boton.addEventListener('click', () => {
      alOmitir();
      cambia('jugando');
    });
  }

  // «Recolocar el coche» en la pausa: solo mientras se conduce
  function ponRecolocar(puede, alRecolocar) {
    const boton = $('recolocar');
    new MutationObserver(() => { boton.hidden = !puede(); })
      .observe(pausa, { attributes: true, attributeFilter: ['hidden'] });
    boton.addEventListener('click', () => {
      alRecolocar();
      cambia('jugando');
    });
  }

  return {
    ponLugares,
    ponVehiculos,
    ponFiestas,
    ponSalto,
    ponRecolocar,
    ponHoras,
    get estado() { return estado; },
    textoCarga: etapaCarga,
    // Para el editor de personaje, que se puede abrir mientras carga el pueblo
    progreso() {
      const error = etapa.startsWith('Error') || etapa.startsWith('La gráfica');
      return { fraccion: cargando ? fraccion : 1, texto: cargando ? textoCarga.textContent : '', listo: !cargando, error };
    },
    listo() {
      cargando = false;
      clearInterval(reloj);
      inicio.querySelector('.carga').hidden = true;
      jugar.hidden = false;
      $('jugar-calle').hidden = false;
      $('jugar-fiestas').hidden = false;
      jugar.focus();
    },
    // Visores de comprobación: sin pantalla de inicio
    omite() {
      cargando = false;
      clearInterval(reloj);
      inicio.hidden = true;
      estado = 'jugando';
    },
  };
}

export function esCampoDeTexto(el) {
  return Boolean(el?.closest?.('input, textarea, select, [contenteditable]'));
}

// Mismo criterio que cicloDia.js: ?hora= o lo último elegido
function modoGuardado() {
  let p = new URLSearchParams(location.search).get('hora');
  try { p ??= localStorage.getItem('cabanillas.hora'); } catch { /* nada */ }
  return p && DIA.modos[p] ? p : DIA.modoInicial;
}
