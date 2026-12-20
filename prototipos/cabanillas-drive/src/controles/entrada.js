// Entrada unificada: teclado (WASD/flechas, Espacio, R, C, E, Mayús, Ctrl) y táctil (joystick
// izquierdo y botones a la derecha). El juego lee siempre el mismo objeto.
// A pie: avance/lateral (W/S, A/D o joystick), giro con las flechas y mirada con el ratón
// (clic para capturar el puntero) o arrastrando el dedo fuera del joystick.
import { CONTROLES } from '../config/camara.js';

export function creaEntrada(raizTactil) {
  const estado = { acelerador: 0, freno: 0, direccion: 0, frenoMano: false, analogica: false,
    avance: 0, lateral: 0, giro: 0, correr: false, esprintar: false };
  const pendientes = { reiniciar: false, camara: false, bajar: false, hora: false };
  // Mapa de teclas por modo: en «fiestas» valen las de CONTROLES.teclasFiestas en vez de bajar,
  // reiniciar, cámara y freno de mano
  let modo = 'pueblo';
  const teclasFiestas = CONTROLES.teclasFiestas;
  const teclasSalto = CONTROLES.teclasSalto;
  const mirada = { dx: 0, dy: 0 };
  const pulsadas = new Set();
  const teclas = CONTROLES.teclas;
  const algunaDe = (lista) => lista.some((c) => pulsadas.has(c));
  const todasLasTeclas = new Set([...Object.values(teclas).flat(), ...Object.values(teclasFiestas).flat(),
    ...Object.values(teclasSalto).flat()]);

  // --- Teclado
  window.addEventListener('keydown', (e) => {
    if (!todasLasTeclas.has(e.code)) return;
    // Escribiendo en un campo (el reporte de fallos), las teclas son letras, no mandos
    if (e.target?.closest?.('input, textarea, [contenteditable]')) return;
    e.preventDefault();
    if (!e.repeat) {
      if (modo === 'fiestas') {
        for (const [accion, codigos] of Object.entries(teclasFiestas)) if (codigos.includes(e.code)) pendientes[accion] = true;
      } else if (modo === 'salto') {
        for (const [accion, codigos] of Object.entries(teclasSalto)) if (codigos.includes(e.code)) pendientes[accion] = true;
      } else {
        if (teclas.reiniciar.includes(e.code)) pendientes.reiniciar = true;
        if (teclas.camara.includes(e.code)) pendientes.camara = true;
        if (teclas.bajar.includes(e.code)) pendientes.bajar = true;
        if (teclas.entrar?.includes(e.code)) pendientes.entrar = true;
        if (teclas.apero?.includes(e.code)) pendientes.apero = true;
        if (teclas.tajadera?.includes(e.code)) pendientes.tajadera = true;
        if (teclas.descargar?.includes(e.code)) pendientes.descargar = true;
        if (teclas.subcontratar?.includes(e.code)) pendientes.subcontratar = true;
      }
      if (teclas.hora.includes(e.code)) pendientes.hora = true;
    }
    pulsadas.add(e.code);
  });
  window.addEventListener('keyup', (e) => pulsadas.delete(e.code));
  window.addEventListener('blur', () => pulsadas.clear());

  // --- Táctil
  const tactil = { activo: false, direccion: 0, avance: 0, acelerador: false, freno: false, frenoMano: false };
  const zona = raizTactil.querySelector('.zona-joystick');
  const base = raizTactil.querySelector('.joystick-base');
  const mando = raizTactil.querySelector('.joystick-mando');
  const { radio, zonaMuerta } = CONTROLES.joystick;
  let dedoJoystick = null;
  let origenX = 0;
  let origenY = 0;

  // Algunos navegadores lanzan error al capturar un puntero que ya no está activo
  function captura(elemento, id) {
    try {
      elemento.setPointerCapture(id);
    } catch {
      // sin captura el control sigue funcionando mientras el dedo no salga del elemento
    }
  }

  function muestraTactil() {
    if (tactil.activo) return;
    tactil.activo = true;
    raizTactil.hidden = false;
  }
  if (window.matchMedia('(pointer: coarse)').matches) muestraTactil();
  window.addEventListener('touchstart', muestraTactil, { passive: true, once: true });

  // Joystick «flotante» (aparece donde se toca la mitad izquierda) o «fijo» (siempre visible en
  // su sitio; se elige en Ajustes y entonces solo responde al tocarlo)
  const esFijo = () => document.documentElement.dataset.joystick === 'fijo';
  const empiezaJoystick = (e, elemento) => {
    if (dedoJoystick !== null || raizTactil.classList.contains('editando')) return;
    dedoJoystick = e.pointerId;
    captura(elemento, e.pointerId);
    if (esFijo()) {
      const r = base.getBoundingClientRect();
      origenX = r.left + r.width / 2;
      origenY = r.top + r.height / 2;
    } else {
      origenX = e.clientX;
      origenY = e.clientY;
      base.style.transform = `translate(${origenX - radio}px, ${origenY - radio}px)`;
      base.hidden = false;
    }
    mando.style.transform = 'translate(0px, 0px)';
  };
  zona.addEventListener('pointerdown', (e) => { if (!esFijo()) empiezaJoystick(e, zona); });
  base.addEventListener('pointerdown', (e) => { if (esFijo()) { e.stopPropagation(); empiezaJoystick(e, base); } });
  const mueveJoystick = (e) => {
    if (e.pointerId !== dedoJoystick) return;
    let dx = e.clientX - origenX;
    const dy = e.clientY - origenY;
    const largo = Math.hypot(dx, dy);
    const escala = largo > radio ? radio / largo : 1;
    mando.style.transform = `translate(${dx * escala}px, ${dy * escala}px)`;
    dx = Math.max(-1, Math.min(1, dx / radio));
    const dyN = Math.max(-1, Math.min(1, dy / radio));
    tactil.direccion = Math.abs(dx) < zonaMuerta ? 0 : dx;
    tactil.avance = Math.abs(dyN) < zonaMuerta ? 0 : -dyN;
  };
  const sueltaJoystick = (e) => {
    if (e.pointerId !== dedoJoystick) return;
    dedoJoystick = null;
    tactil.direccion = 0;
    tactil.avance = 0;
    mando.style.transform = 'translate(0px, 0px)';
    if (!esFijo()) base.hidden = true;
  };
  for (const el of [zona, base]) {
    el.addEventListener('pointermove', mueveJoystick);
    el.addEventListener('pointerup', sueltaJoystick);
    el.addEventListener('pointercancel', sueltaJoystick);
  }

  // Botones mantenidos (acelerar, frenar, freno de mano) y de pulsación (cámara, reiniciar)
  for (const boton of raizTactil.querySelectorAll('[data-mantener]')) {
    const accion = boton.dataset.mantener;
    const pon = (valor) => (e) => {
      e.preventDefault();
      tactil[accion] = valor;
      boton.classList.toggle('pulsado', valor);
    };
    boton.addEventListener('pointerdown', (e) => { captura(boton, e.pointerId); pon(true)(e); });
    boton.addEventListener('pointerup', pon(false));
    boton.addEventListener('pointercancel', pon(false));
    boton.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  for (const boton of raizTactil.querySelectorAll('[data-pulsar]')) {
    boton.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      pendientes[boton.dataset.pulsar] = true;
    });
  }

  // --- Mirada: ratón (con el puntero capturado) y arrastre de un dedo sobre la escena
  const lienzo = document.getElementById('escena');
  document.addEventListener('mousemove', (ev) => {
    if (document.pointerLockElement !== lienzo) return;
    mirada.dx += ev.movementX;
    mirada.dy += ev.movementY;
  });
  let dedoMirada = null;
  let ultimoX = 0;
  let ultimoY = 0;
  lienzo.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType !== 'touch' || dedoMirada !== null) return;
    dedoMirada = ev.pointerId;
    ultimoX = ev.clientX;
    ultimoY = ev.clientY;
    captura(lienzo, ev.pointerId);
  });
  lienzo.addEventListener('pointermove', (ev) => {
    if (ev.pointerId !== dedoMirada) return;
    mirada.dx += (ev.clientX - ultimoX) * 1.6;
    mirada.dy += (ev.clientY - ultimoY) * 1.6;
    ultimoX = ev.clientX;
    ultimoY = ev.clientY;
  });
  const sueltaMirada = (ev) => { if (ev.pointerId === dedoMirada) dedoMirada = null; };
  lienzo.addEventListener('pointerup', sueltaMirada);
  lienzo.addEventListener('pointercancel', sueltaMirada);

  // Desplazamiento de la mirada acumulado desde la última llamada (px)
  function consumeMirada() {
    const r = { dx: mirada.dx, dy: mirada.dy };
    mirada.dx = 0;
    mirada.dy = 0;
    return r;
  }

  // Combina ambas fuentes; se llama una vez por fotograma
  function actualiza() {
    const derecha = algunaDe(teclas.derecha) ? 1 : 0;
    const izquierda = algunaDe(teclas.izquierda) ? 1 : 0;
    const direccionTeclado = derecha - izquierda;
    const usaJoystick = tactil.activo && tactil.direccion !== 0;
    estado.direccion = usaJoystick ? tactil.direccion : direccionTeclado;
    estado.analogica = usaJoystick;
    estado.acelerador = algunaDe(teclas.acelerar) || tactil.acelerador ? 1 : 0;
    estado.freno = algunaDe(teclas.frenar) || tactil.freno ? 1 : 0;
    estado.frenoMano = algunaDe(teclas.frenoMano) || tactil.frenoMano;
    // A pie: A/D de lado y las flechas giran (con el joystick: x de lado, y adelante)
    const pulsada = (c) => pulsadas.has(c);
    estado.avance = (pulsada('KeyW') || pulsada('ArrowUp') ? 1 : 0) - (pulsada('KeyS') || pulsada('ArrowDown') ? 1 : 0)
      || (tactil.activo ? tactil.avance : 0);
    estado.lateral = (pulsada('KeyD') ? 1 : 0) - (pulsada('KeyA') ? 1 : 0) || (tactil.activo ? tactil.direccion : 0);
    estado.giro = (pulsada('ArrowRight') ? 1 : 0) - (pulsada('ArrowLeft') ? 1 : 0);
    estado.correr = algunaDe(teclas.correr) || tactil.acelerador;
    estado.esprintar = algunaDe(teclas.esprintar);
    // Para el modo fiestas: con el joystick, cuánto se inclina (0…1); con teclado, siempre 1
    estado.conJoystick = tactil.activo && (tactil.direccion !== 0 || tactil.avance !== 0);
    return estado;
  }

  function consume(nombre) {
    const valor = pendientes[nombre];
    pendientes[nombre] = false;
    return valor;
  }

  // Cambia el mapa de teclas y los botones táctiles («pueblo», «fiestas» o «salto»); descarta lo pendiente
  function ponModo(nuevo) {
    modo = nuevo;
    for (const k of Object.keys(pendientes)) pendientes[k] = false;
    raizTactil.classList.toggle('fiestas', nuevo === 'fiestas');
    raizTactil.classList.toggle('salto', nuevo === 'salto');
  }

  return { estado, actualiza, consume, consumeMirada, ponModo, get modo() { return modo; } };
}
