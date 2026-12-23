// Modo agricultura (PLAN_AGRICULTURA.md). El tractor espera aparcado en el patio de la COPE con los
// aperos al lado; al entrar en su aro (E o «Entrar») se abre el menú: coger el tractor (y el coche se
// queda aparcado en el patio), enganchar o dejar un apero, o volver al coche. Con un apero, Q (o ⬇)
// lo baja y, dentro de una parcela, labra por donde pasa (labranza.js). Lo sembrado crece con el
// reloj agrícola (crecimiento.js, cultivo.js): un día de cultivo por hora de juego, y en la COPE se
// pueden pasar días. En las parcelas con acequia (riego.json, de tools/52_riego.py), junto a la
// tajadera de cada boquera G (o 💧) la abre o la cierra y el agua entra y avanza por el relieve (riego.js).
// La cosechadora (A8) espera en el patio: se coge en el menú; Q baja el cabezal y siega lo maduro, X
// saca el tubo para pasar el grano al remolque del tractor (cosechadora.js); en la COPE se descarga.
// Lo carga juego.js con import() al acercarse a la COPE (solo con el modo activo): desde el
// 2026-12-20 la COPE no es un modo en el que entrar. Los tractores y las cosechadoras están siempre
// aparcados en el patio y se cogen a pie como cualquier vehículo (E junto a ellos). En la COPE (su aro)
// se registran las parcelas como tuyas (comprar y vender), se enganchan los aperos, se llenan las
// tolvas y se vende la cosecha. Cualquier parcela se puede trabajar, pero solo las tuyas enseñan su
// panel y dan beneficio al cosecharlas; en las tuyas, con un apero, B (o el botón) subcontrata el
// trabajo: un tractorista termina la labor él solo y tú sigues a pie (subcontrata.js).
import { AGRICULTURA } from '../config/agricultura.js';
import * as THREE from 'three';
import { APEROS, COLORES_TRACTOR, COSECHADORAS, ENGANCHE, SEMILLAS, TRACTORES } from '../config/maquinaria.js';
import { cargaParcelas } from '../datos/parcelas.js';
import { creaHudAgricultura } from '../hud/agricultura.js';
import { creaMenuCope } from '../hud/menuCope.js';
import { cargaApero } from './aperos.js';
import { creaRecoleccion, RECOLECCION } from './recoleccion.js';
import { creaEnganche } from './enganche.js';
import { creaLabranza } from './labranza.js';
import { CALIDAD } from '../config/calidad.js';
import { turno } from '../juego/turnos.js';
import { dibujaJuntosSinPrisa } from '../escena/moviles.js';
import { creaMaquina } from './maquina.js';
import { creaRegistro } from './registro.js';
import { creaSonidoMotor } from './sonidoMotor.js';
import { creaReloj, edadDe, envejece, faseDe } from './crecimiento.js';
import { creaCultivo } from './cultivo.js';
import { CULTIVOS } from '../config/cultivos.js';
import { cargaDatosRiego, creaRiegoModo } from './riego.js';
import { creaCosechadora } from './cosechadora.js';
import { pinta as pintaLabor } from './pincel.js';
import { ECONOMIA, euros } from '../config/economia.js';
import { borraPartida, cargaParcela, guardaGeneral, guardaParcela, leePartida } from './partida.js';
import { creaCapaMinimapa, estadoParcela, NOMBRE_ESTADO } from './capaMinimapa.js';
import { creaConductor, rutaDe } from './subcontrata.js';

const CLAVE_COLOR = 'cabdrive.agricultura.colorTractor';
const CLAVE_SEMILLA = 'cabdrive.agricultura.semilla';

function leeColor() {
  try {
    const i = Number.parseInt(localStorage.getItem(CLAVE_COLOR) ?? '', 10);
    return Number.isInteger(i) && i >= 0 && i < COLORES_TRACTOR.length ? i : 0;
  } catch { return 0; }
}

export async function creaModoAgricultura({ api, escena, fisica, camara, renderer }) {
  const C = AGRICULTURA.cope;
  const terreno = api.mundo.terreno;
  let indiceColor = leeColor();
  const [paresTractores, datosParcelas, datosRiego, ...listaAperos] = await Promise.all([
    Promise.all(Object.entries(TRACTORES).map(async ([id, config]) => [
      id,
      await creaMaquina(fisica, escena, { ...config, ...(id === 'tractor' ? { color: COLORES_TRACTOR[indiceColor].color } : {}) }),
    ])),
    cargaParcelas(AGRICULTURA.rutaParcelas),
    cargaDatosRiego(),
    ...Object.keys(APEROS).map((id) => cargaApero(id, { fisica })),
  ]);
  const tractores = Object.fromEntries(paresTractores);
  let tractor = tractores.tractor;
  const raiz = new THREE.Group();
  raiz.name = 'raizAgricultura';
  escena.add(raiz);
  const enganches = Object.fromEntries(Object.entries(tractores).map(([id, maquina]) => [id, creaEnganche(maquina, { terreno, raiz })]));
  let enganche = enganches.tractor;
  const registro = creaRegistro(datosParcelas);
  const aperos = Object.fromEntries(listaAperos.map((a) => [a.id, a]));
  const menu = creaMenuCope();
  // Reloj agrícola (?dia=N para empezar en otro día)
  const parametros = new URLSearchParams(location.search);
  const diaPedido = Number.parseInt(parametros.get('dia') ?? '', 10);
  // Guardado (A9): solo en la partida normal (?agricultura). Con un escenario de pruebas
  // (?agricultura=cosecha…) o con ?dia=N ni se carga ni se guarda, para no pisar la partida de verdad
  const guardaActivo = !parametros.get('agricultura') && !Number.isFinite(diaPedido);
  const guardado = guardaActivo ? leePartida() : null;
  const granero = { ...(guardado?.granero ?? {}) };   // kg entregados en la COPE por cultivo, a la venta
  const reloj = creaReloj(Number.isFinite(diaPedido) && diaPedido >= 0 ? { dia: diaPedido } : guardado ? { dia: guardado.dia } : {});
  const economia = { dinero: guardado?.dinero ?? ECONOMIA.dineroInicial };
  // Parcelas registradas como tuyas en la COPE (solo de ellas se saca beneficio)
  const propias = new Set(guardado?.propias ?? []);
  const esPropia = (ref) => Boolean(ref) && propias.has(ref);
  // Trabajo subcontratado en marcha (un tractorista con el tractor): null o { … }
  let bot = null;
  const labranza = creaLabranza({ api, escena, camara, renderer, registro, tractor, enganche,
    getTractor: () => tractor, getEnganche: () => enganche, raiz, reloj, trabajaSolo: () => Boolean(bot) });
  labranza.esPropia = esPropia;
  const recoleccion = creaRecoleccion({ labranza, reloj });
  const cultivos = new Map();               // ref → cultivo (dosel y matas) de las parcelas sembradas
  const sol = escena.getObjectByName('sol');
  // Cada día, lo que lleva demasiado sin cosechar se queda maduro (solo hacia delante en el tiempo)
  reloj.alCambiarDia((dia, pasados) => { if (pasados > 0) for (const p of labranza.parcelas.values()) if (p.siembra) envejece(p, dia, pasados); });
  // Riego (A7): acequias y tajaderas; cada día el suelo se seca y lo que crece apunta el agua que tuvo
  const riego = creaRiegoModo({ datos: datosRiego, terreno, labranza, registro, raiz });
  labranza.ponRiego(riego);
  let sucioGeneral = false;
  let guardaActivo2 = guardaActivo;
  // Parcelas trabajadas en la partida guardada
  const versiones = new Map();         // ref → versión de las máscaras ya guardada
  if (guardado) {
    for (const ref of guardado.parcelas ?? []) {
      const info = registro.porRef(ref);
      if (!info) continue;
      const p = labranza.activa(info);
      if (!cargaParcela(p)) { console.warn(`[agricultura] La parcela ${ref} guardada no se pudo cargar`); continue; }
      versiones.set(ref, p.version);
    }
  }
  let relojGuardado = 0;
  let avisoSinSitio = false;
  let diaGuardado = reloj.dia;
  function guarda(forzar = false) {
    if (!guardaActivo2) return false;
    let cambio = sucioGeneral || reloj.dia !== diaGuardado;
    for (const p of labranza.parcelas.values()) {
      if (versiones.get(p.ref) === p.version) continue;
      if (!guardaParcela(p) && !avisoSinSitio) {
        avisoSinSitio = true;
        api.avisa('⚠ No se puede guardar la partida (el navegador no deja o no queda sitio)', 8);
      }
      versiones.set(p.ref, p.version);
      cambio = true;
    }
    if (!cambio && !forzar) return false;
    guardaGeneral({ dia: reloj.dia, dinero: economia.dinero, granero, parcelas: [...labranza.parcelas.keys()], propias: [...propias] });
    sucioGeneral = false;
    diaGuardado = reloj.dia;
    return true;
  }
  const alOcultar = () => { if (document.visibilityState === 'hidden') guarda(true); };
  document.addEventListener('visibilitychange', alOcultar);
  addEventListener('pagehide', () => guarda(true));
  // Cosechadora (A8): en el patio; vacía su tolva en el remolque de grano (apero del tractor)
  const paresCosechadoras = await Promise.all(Object.entries(COSECHADORAS).map(async ([id, config]) => [
    id,
    await creaCosechadora({ fisica, escena, terreno, registro, labranza, reloj, config,
      remolques: () => Object.values(aperos).filter((a) => a.config.grano) }),
  ]));
  const cosechadoras = Object.fromEntries(paresCosechadoras);
  await dibujaJuntosSinPrisa(escena, 'maquinaria', [
    ...Object.values(tractores).map((t) => t.modelo.grupo),
    ...Object.values(cosechadoras).map((c) => c.maquina.modelo.grupo),
    ...listaAperos.map((a) => a.objeto),
  ], turno, CALIDAD.ligero?.maquinaria);
  let cosechadora = cosechadoras.cosechadora;
  let combinada = cosechadora.maquina;
  reloj.alCambiarDia((dia, pasados) => riego.alCambiarDia(dia, pasados));
  function pasaDias(n) {
    riego.resuelve();          // el agua que queda se mete en el suelo y se cierran las tajaderas
    api.avisa(`⏩ Día ${reloj.dia + n} de cultivo`, 3);       // antes: los avisos del día (maduro…) lo pisan
    reloj.pasaDias(n);
    for (const p of labranza.parcelas.values()) p.sube(performance.now(), true);
  }
  // Lo que lleva la parcela donde está el tractor: cultivo, etapa y edad (para el panel)
  function cultivoEn(info, x, z) {
    const p = info ? labranza.parcelas.get(info.ref) : null;
    if (!p?.siembra) return null;
    const i = Math.floor((x - p.ox) / p.mpp);
    const j = Math.floor((z - p.oz) / p.mpp);
    const byte = i >= 0 && j >= 0 && i < p.ancho && j < p.alto ? p.cultivo[(j * p.ancho + i) * 4 + 1] : 0;
    const edad = byte ? edadDe(byte, reloj.dia) : reloj.dia - p.siembra.ultimoDia;
    const f = faseDe(p.siembra.cultivo, edad);
    return { id: p.siembra.cultivo, nombre: CULTIVOS[p.siembra.cultivo].nombre, edad, ...f, aqui: Boolean(byte) };
  }
  // Humedad media del suelo de la parcela (lo que da la lluvia como poco), para el panel
  let cacheSuelo = { ref: null, t: 0, valor: null };
  function sueloEn(info) {
    const p = info ? labranza.parcelas.get(info.ref) : null;
    if (!p || !riego.modelo) return null;
    const ahora = performance.now();
    if (cacheSuelo.ref === p.ref && ahora - cacheSuelo.t < 500) return cacheSuelo.valor;
    let s = 0; let n = 0;
    const lluvia = riego.modelo.humedad_lluvia;
    for (let k = 0; k < p.interior.length; k++) if (p.interior[k]) { s += Math.max(p.cultivo[k * 4] / 255, lluvia); n++; }
    cacheSuelo = { ref: p.ref, t: ahora, valor: { humedad: n ? s / n : 0 } };
    return cacheSuelo.valor;
  }
  let semilla = 'trigo';
  try { const g = localStorage.getItem(CLAVE_SEMILLA); if (g && SEMILLAS[g]) semilla = g; } catch { /* sin almacenamiento */ }
  const hud = creaHudAgricultura({ tactil: document.getElementById('tactil') });
  // Minimapa: parcelas trabajadas por estado y la máquina con su anchura de trabajo
  const capaMapa = creaCapaMinimapa({ registro, labranza, reloj, esPropia, maquina: () => {
    if (api.aPie) return null;
    const conduce = api.coche === tractor ? tractor : api.coche === combinada ? combinada : null;
    if (!conduce) return null;
    const e = conduce.estado();
    const f = Math.hypot(e.adelante.x, e.adelante.z) || 1;
    const ancho = conduce === combinada ? combinada.info?.cabezal?.ancho_corte ?? 5.4 : (enganche.apero?.config.labor ? enganche.apero.anchoTrabajo : 2.5);
    return { x: e.posicion.x, z: e.posicion.z, fx: e.adelante.x / f, fz: e.adelante.z / f, ancho };
  } });
  capaMapa.pon();
  let tajaderaCerca = null;
  let sonido = null;                         // se crea al coger el tractor (después de un toque o tecla)
  const conTeclado = !matchMedia('(pointer: coarse)').matches;

  // Deja un vehículo en un sitio del patio (x, z, rumbo en grados: 0 = norte, 90 = este)
  function colocaEn(vehiculo, [x, z, rumbo]) {
    const r = (rumbo * Math.PI) / 180;
    // El centro de la caja de colisión, por encima del suelo (si se mete en el terreno, salta y gira)
    const { alturaLibre, altoCaja } = vehiculo.config.chasis;
    const y = terreno.alturaEn(x, z) + alturaLibre + altoCaja / 2 + 0.12;
    vehiculo.recoloca(x, y, z, Math.sin(r), -Math.cos(r));
  }
  const sitioTractor = (vehiculo) => C.sitiosTractores?.[vehiculo.config.modelo] ?? C.sitioTractor;
  const sitioCosechadora = (vehiculo) => C.sitiosCosechadoras?.[vehiculo.config.modelo] ?? C.sitioCosechadora;
  for (const vehiculo of Object.values(tractores)) {
    colocaEn(vehiculo, sitioTractor(vehiculo));
    api.aparcaVehiculo(vehiculo);
  }
  for (const control of Object.values(cosechadoras)) {
    colocaEn(control.maquina, sitioCosechadora(control.maquina));
    api.aparcaVehiculo(control.maquina);
  }
  for (const a of listaAperos) a.aparca(raiz, terreno, C.sitiosAperos[a.id]);

  function pinta(indice) {
    indiceColor = indice;
    try { localStorage.setItem(CLAVE_COLOR, String(indice)); } catch { /* sin almacenamiento */ }
    tractor.modelo.grupo.traverse((o) => {
      if (o.isMesh && o.material?.name === 'pintura') o.material.color.set(COLORES_TRACTOR[indice].color);
    });
  }

  function cogeTractor(indice, idApero = enganche.apero?.id ?? null) {
    cogeTractorModelo('tractor', idApero, indice);
  }
  function cogeTractorModelo(id, idApero = enganche.apero?.id ?? null, indice = indiceColor) {
    const nuevo = tractores[id];
    if (!nuevo) throw new Error(`No existe el tractor «${id}»`);
    if (bot && tractores[id] !== bot.maquina) { api.avisa('El tractorista tiene un tractor: espera a que acabe para coger otro', 4); return; }
    const anterior = tractor;
    const engancheAnterior = enganche;
    const coche = api.coche;
    let aperoAnterior = null;
    if (coche === anterior && anterior !== nuevo) {
      engancheAnterior.pon(false);
      aperoAnterior = engancheAnterior.apero ? engancheAnterior.desengancha() : null;
      colocaEn(anterior, sitioTractor(anterior));
    } else if (coche === combinada) {
      cosechadora.ponCabezal(false);
      cosechadora.ponTubo(false);
      colocaEn(combinada, sitioCosechadora(combinada));
    } else if (coche === api.cocheJugador) {
      colocaEn(coche, C.sitioCoche);
    }
    if (anterior !== nuevo) {
      tractor = nuevo;
      enganche = enganches[id];
    }
    if (aperoAnterior && aperoAnterior.id !== idApero) {
      aperoAnterior.aparca(raiz, terreno, C.sitiosAperos[aperoAnterior.id]);
    }
    if (id === 'tractor' && indice !== indiceColor) pinta(indice);
    if (idApero) {
      const propietario = Object.values(enganches).find((otro) => otro !== enganche && otro.apero?.id === idApero);
      if (propietario) {
        propietario.pon(false);
        aperoAnterior = propietario.desengancha();
      }
    }
    if (idApero) engancha(idApero, false);
    else if (enganche.apero) dejaApero();
    api.cambiaVehiculo(tractor);
    sonido ??= creaSonidoMotor();
    api.avisa(enganche.apero
      ? `🚜 ${enganche.apero.config.icono} ${enganche.apero.config.nombre} · ${conTeclado ? 'Q' : '⬇'}: bajarlo en la parcela`
      : `🚜 Llevas ${tractor.config.nombre} · vuelve a la COPE para engancharle un apero o dejarlo`, 6);
  }
  function cogeCosechadora(id = 'cosechadora') {
    const nueva = cosechadoras[id];
    if (!nueva) throw new Error(`No existe la cosechadora «${id}»`);
    const coche = api.coche;
    if (coche === tractor) { enganche.pon(false); colocaEn(tractor, sitioTractor(tractor)); }
    else if (coche === combinada) {
      cosechadora.ponCabezal(false);
      cosechadora.ponTubo(false);
      colocaEn(combinada, sitioCosechadora(combinada));
    } else colocaEn(coche, C.sitioCoche);
    cosechadora = nueva;
    combinada = cosechadora.maquina;
    api.cambiaVehiculo(combinada);
    sonido ??= creaSonidoMotor();
    api.avisa(`🌾 Llevas ${combinada.config.nombre} · ${conTeclado ? 'Q' : '⬇'}: bajar el cabezal · ${conTeclado ? 'X' : '🌾'}: tubo de descarga`, 7);
  }
  function dejaCosechadora() {
    cosechadora.ponCabezal(false);
    cosechadora.ponTubo(false);
    colocaEn(combinada, sitioCosechadora(combinada));
    api.cambiaVehiculo(api.cocheJugador);
    sonido?.para();
    api.avisa('🚗 Cosechadora aparcada en la COPE', 4);
  }
  // Descarga en la COPE (de momento se apunta: la venta llega en A9)
  const nombreGrano = (id) => (CULTIVOS[id]?.nombre ?? 'grano').toLowerCase();
  function entrega(kg, id) {
    if (kg <= 0) return;
    granero[id] = (granero[id] ?? 0) + kg;
    sucioGeneral = true;
    api.avisa(`🏭 ${Math.round(kg).toLocaleString('es-ES')} kg de ${nombreGrano(id)} entregados en la COPE`, 5);
  }
  function dejaTractor() {
    enganche.pon(false);
    colocaEn(tractor, sitioTractor(tractor));
    api.cambiaVehiculo(api.cocheJugador);
    sonido?.para();
    api.avisa('🚗 Tractor aparcado en la COPE', 4);
  }
  function dejaApero() {
    const viejo = enganche.desengancha();
    if (viejo) viejo.aparca(labranza.raiz, terreno, C.sitiosAperos[viejo.id]);
    return viejo;
  }
  // Llena la tolva del apero en la COPE (abono o la semilla elegida) pagando lo que falta. Si no
  // llega el dinero, se llena lo que alcance
  function llenaTolva(a = enganche.apero, aviso = false) {
    if (!a?.config.tolva) return false;
    const contenido = a.config.tolva === 'abono' ? 'abono' : semilla;
    const mismo = a.contenido === contenido;
    const falta = mismo ? a.capacidad - a.carga : a.capacidad;
    if (falta < 0.5) return true;
    const kg = Math.min(falta, economia.dinero / ECONOMIA.compra[contenido]);
    if (kg < 1) { api.avisa(`💶 No te llega el dinero para ${contenido === 'abono' ? 'abono' : 'semilla'} (${euros(economia.dinero)})`, 5); return false; }
    const coste = kg * ECONOMIA.compra[contenido];
    economia.dinero -= coste;
    const antes = mismo ? a.carga : 0;
    a.llena(contenido);
    a.carga = antes + kg;
    a.pintaCarga();
    sucioGeneral = true;
    if (aviso || kg < falta) api.avisa(`🌨️ Tolva: ${Math.round(a.carga).toLocaleString('es-ES')} ${unidadCarga(a)} de ${nombreCarga(a)} · pagados ${euros(coste)}${kg < falta ? ' (no llegaba para llenarla)' : ''}`, 5);
    return true;
  }
  // Vende en la COPE el grano entregado de un cultivo
  function vende(id) {
    const kg = granero[id] ?? 0;
    if (kg <= 0) return 0;
    const importe = kg * (ECONOMIA.venta[id] ?? 0);
    economia.dinero += importe;
    granero[id] = 0;
    sucioGeneral = true;
    api.avisa(`💶 Vendidos ${Math.round(kg).toLocaleString('es-ES')} kg de ${nombreGrano(id)} por ${euros(importe)}`, 6);
    return importe;
  }
  const nombreCarga = (a) => (a.contenido === 'abono' ? 'abono' : SEMILLAS[a.contenido]?.material ?? `semilla de ${SEMILLAS[a.contenido]?.nombre.toLowerCase() ?? '…'}`);
  const unidadCarga = (a) => (SEMILLAS[a.contenido ?? semilla]?.plantel ? 'plantas' : 'kg');
  function engancha(id, aviso = true) {
    if (enganche.apero?.id === id) return;
    dejaApero();
    const a = aperos[id];
    if (a.config.acepta && !a.config.acepta.includes(semilla)) { semilla = a.config.acepta[0]; try { localStorage.setItem(CLAVE_SEMILLA, semilla); } catch { /* sin almacenamiento */ } }
    a.recoge();
    enganche.engancha(a);
    llenaTolva(a);
    const lleno = a.config.tolva ? ` · tolva llena: ${Math.round(a.carga).toLocaleString('es-ES')} ${unidadCarga(a)} de ${nombreCarga(a)}` : '';
    if (aviso && a.config.recolector) api.avisa(`${a.config.icono} ${a.config.nombre} enganchado · ${conTeclado ? 'Q' : '⬇'}: bájala en la cebolla madura (a partir de los 165 días)`, 7);
    else if (aviso && a.config.grano) api.avisa(`${a.config.icono} ${a.config.nombre} enganchado · déjalo junto a la cosechadora para que lo llene con su tubo`, 6);
    else if (aviso) api.avisa(`${a.config.icono} ${a.config.nombre} enganchado${lleno} · ${conTeclado ? 'Q' : '⬇'}: bajarlo en la parcela`, 6);
  }
  // Sin menú: marcha atrás, despacio y alineado hacia un apero aparcado, se engancha el más cercano
  const puntoBarra = new THREE.Vector3();
  const puntoApero = new THREE.Vector3();
  function enganchaMarchaAtras() {
    if (api.aPie || api.coche !== tractor || enganche.apero) return;
    const M = ENGANCHE.marchaAtras;
    const e = tractor.estado();
    if (e.velocidadKmh > -M.kmhMin || e.velocidadKmh < -M.kmhMax) return;
    const largo = Math.hypot(e.adelante.x, e.adelante.z) || 1;
    const fx = e.adelante.x / largo;
    const fz = e.adelante.z / largo;
    const datos = tractor.info.enganche;
    tractor.base.updateWorldMatrix(true, false);
    puntoBarra.set(...(datos.barra_tiro ?? [0, 0.42, datos.rotula[2]])).applyMatrix4(tractor.base.matrixWorld);
    let elegido = null;
    let menor = M.distanciaM;
    for (const a of listaAperos) {
      if (!a.aparcado) continue;
      a.objeto.getWorldPosition(puntoApero);
      const dx = puntoApero.x - puntoBarra.x;
      const dz = puntoApero.z - puntoBarra.z;
      const d = Math.hypot(dx, dz);
      if (d < 1e-4 || d > menor) continue;
      if ((dx * -fx + dz * -fz) / d < M.alineacion || Math.abs(dx * fz - dz * fx) > M.desvioM) continue;
      elegido = a;
      menor = d;
    }
    if (elegido) engancha(elegido.id);
  }
  function alternaApero() {
    if (api.coche === combinada) {
      const bajado = cosechadora.alternaCabezal();
      if (bajado && !registro.parcelaEn(...xz(cosechadora.centroCorte()))) api.avisa('⬇ Cabezal bajado · siega el cereal maduro de una parcela', 3);
      return;
    }
    if (api.coche !== tractor || !enganche.apero) return;
    if (!enganche.apero.config.labor) { api.avisa(`${enganche.apero.config.icono} El remolque no se baja: lo llena la cosechadora con su tubo`, 4); return; }
    const bajado = enganche.alterna();
    if (bajado && !registro.parcelaEn(...xz(enganche.puntoTrabajo()))) api.avisa('⬇ Apero bajado · labra solo dentro de una parcela', 3);
  }
  const xz = (v) => [v.x, v.z];

  // Si el jugador se ha subido a pie a otro tractor o cosechadora del patio (E junto a él), ese pasa a
  // ser el que se lleva, con su enganche
  function sincronizaVehiculo() {
    const c = api.coche;
    if (c === tractor || c === combinada) return;
    for (const [id, m] of Object.entries(tractores)) {
      if (m !== c) continue;
      tractor = m;
      enganche = enganches[id];
      sonido ??= creaSonidoMotor();
      api.avisa(enganche.apero
        ? `🚜 ${tractor.config.nombre} con ${enganche.apero.config.nombre.toLowerCase()} · ${conTeclado ? 'Q' : '⬇'}: bajarlo en la parcela`
        : `🚜 ${tractor.config.nombre} · en la COPE (E en su aro) le enganchas un apero`, 6);
      return;
    }
    for (const control of Object.values(cosechadoras)) {
      if (control.maquina !== c) continue;
      cosechadora = control;
      combinada = c;
      sonido ??= creaSonidoMotor();
      api.avisa(`🌾 ${combinada.config.nombre} · ${conTeclado ? 'Q' : '⬇'}: bajar el cabezal · ${conTeclado ? 'X' : '🌾'}: tubo de descarga`, 6);
      return;
    }
  }

  // ---- Parcelas propias: se registran (compran) y se venden en la COPE
  const P = ECONOMIA.parcela;
  const esRegadio = (info) => info?.sigpac?.explotacion === 'regadio' || Boolean(info?.regadio);
  const precioParcela = (info) => Math.max(P.minimo, Math.round((info.superficie_ha * (esRegadio(info) ? P.regadioHa : P.secanoHa)) / 10) * 10);
  function compraParcela(ref) {
    const info = registro.porRef(ref);
    if (!info) { api.avisa(`No hay ninguna parcela ${ref} en Cabanillas`, 4); return false; }
    if (propias.has(ref)) { api.avisa(`La ${ref} ya es tuya`, 3); return false; }
    const precio = precioParcela(info);
    if (economia.dinero < precio) { api.avisa(`💶 La ${ref} cuesta ${euros(precio)} y tienes ${euros(economia.dinero)}`, 5); return false; }
    economia.dinero -= precio;
    propias.add(ref);
    sucioGeneral = true;
    api.avisa(`📜 La parcela ${ref}${info.paraje ? ` (${info.paraje})` : ''} ya es tuya: ${euros(precio)}`, 6);
    return true;
  }
  function vendeParcela(ref) {
    const info = registro.porRef(ref);
    if (!info || !propias.has(ref)) return false;
    if (bot?.ref === ref) { api.avisa('El tractorista aún está trabajando esa parcela', 4); return false; }
    const importe = precioParcela(info) * P.ventaParte;
    economia.dinero += importe;
    propias.delete(ref);
    sucioGeneral = true;
    api.avisa(`📜 Vendida la parcela ${ref} por ${euros(importe)}`, 5);
    return true;
  }
  // Parcelas que se ofrecen en la COPE: las trabajadas, las tuyas y las más cercanas a la COPE
  function parcelasEnVenta() {
    const [cx, cz] = C.sitioTractor;
    const cerca = registro.datos.parcelas
      .map((info) => ({ info, d: Math.hypot(info.centro[0] - cx, info.centro[1] - cz) }))
      .sort((a, b) => a.d - b.d).slice(0, 12).map((x) => x.info.ref);
    const refs = [...new Set([...labranza.parcelas.keys(), ...cerca])].filter((r) => !propias.has(r));
    return refs.map((ref) => registro.porRef(ref)).filter(Boolean).map((info) => ({
      ref: info.ref, paraje: info.paraje, ha: info.superficie_ha, regadio: esRegadio(info), precio: precioParcela(info),
      trabajada: labranza.parcelas.has(info.ref) }));
  }

  // ---- Subcontratar: el tractorista trabaja la parcela propia con el tractor y el apero que llevas
  const SB = AGRICULTURA.subcontrata;
  // ¿Se puede subcontratar ahora? Devuelve la parcela o null
  function parcelaSubcontratable() {
    if (bot || api.aPie || api.coche !== tractor || !enganche.apero?.config.labor) return null;
    const e = tractor.estado();
    const info = registro.parcelaEn(e.posicion.x, e.posicion.z) ?? registro.parcelaEn(...xz(enganche.puntoTrabajo()));
    return info && esPropia(info.ref) ? info : null;
  }
  // Los otros tractores no se pueden coger mientras el tractorista lleva uno (el trabajo va con el
  // enganche del que lleva él)
  const PARADO = { acelerador: 0, freno: 0, direccion: 0, frenoMano: true, analogica: false };
  function subcontrata() {
    const info = parcelaSubcontratable();
    if (!info) return false;
    const e = tractor.estado();
    if (Math.abs(e.velocidadKmh) > SB.maxVelocidadParaDejarKmh) { api.avisa('Para el tractor para dejárselo al tractorista', 3); return false; }
    const ap = enganche.apero;
    if (ap.config.tolva && ap.carga <= 0) { api.avisa('La tolva está vacía · llénala en la COPE antes', 4); return false; }
    // Lo que va la línea de trabajo por detrás del centro del tractor
    const pt = enganche.puntoTrabajo();
    const f = e.adelante;
    const atras = Math.max(0, -((pt.x - e.posicion.x) * f.x + (pt.z - e.posicion.z) * f.z));
    const ruta = rutaDe(info, ap.anchoTrabajo * SB.solapeAncho, [e.posicion.x, e.posicion.z], atras);
    if (!ruta) { api.avisa('Esta parcela es demasiado pequeña para el tractorista', 4); return false; }
    // Salida: de donde acabe a la entrada de la parcela y unos metros fuera
    const salida = () => {
      const p = tractor.estado().posicion;
      const ent = info.entrada ?? { x: info.centro[0], z: info.centro[1] };
      const fx = ent.x - info.centro[0]; const fz = ent.z - info.centro[1]; const fl = Math.hypot(fx, fz) || 1;
      const fuera = [ent.x + (fx / fl) * 8, ent.z + (fz / fl) * 8];
      const puntos = [];
      const n = Math.max(2, Math.ceil(Math.hypot(fuera[0] - p.x, fuera[1] - p.z) / SB.pasoRutaM));
      for (let i = 1; i <= n; i++) puntos.push([p.x + ((fuera[0] - p.x) * i) / n, p.z + ((fuera[1] - p.z) * i) / n, 0]);
      return puntos;
    };
    const [vMin, vMax] = ap.config.trabajoKmh ?? [6, 9];
    const conductor = creaConductor({ maquina: tractor, ruta, velTrabajoKmh: (vMin + vMax) / 2, salida });
    api.bajarse();
    if (!api.aPie) return false;            // no había sitio para bajarse
    bot = { ref: info.ref, info, maquina: tractor, enganche, conductor, apero: ap, labor: ap.config.labor, tiempoVacia: 0 };
    api.ponPiloto(tractor, () => conductor.mandos());
    for (const otro of Object.values(tractores)) if (otro !== tractor) api.ponPiloto(otro, () => PARADO);
    enganche.pon(false);
    sonido?.para();
    const nombreLabor = { arar: 'arar', gradear: 'pasar el cultivador por', abonar: 'abonar', sembrar: 'sembrar', arrancar: 'arrancar la cebolla de' }[bot.labor] ?? 'trabajar';
    api.avisa(`🧑‍🌾 Un tractorista se queda con el tractor para ${nombreLabor} la ${info.ref} · cuando acabe lo devuelve a la COPE`, 7);
    return true;
  }
  function acabaBot(motivo = '') {
    if (!bot) return;
    const { maquina, enganche: eng, ref } = bot;
    eng.pon(false);
    api.ponPiloto(maquina, null);
    for (const otro of Object.values(tractores)) api.ponPiloto(otro, null);
    // De vuelta en la COPE, en su sitio del patio (si el jugador no lo lleva)
    if (api.coche !== maquina || api.aPie) colocaEn(maquina, sitioTractor(maquina));
    const r = labranza.parcelas.get(ref)?.recuento();
    const clave = { arar: 'arado', gradear: 'gradeado', abonar: 'abonado', sembrar: 'sembrado' }[bot.labor];
    const pct = r && clave ? ` (${Math.round(r[clave] ?? 0)} %)` : '';
    bot = null;
    sucioGeneral = true;
    api.avisa(`🧑‍🌾 El tractorista ha terminado la ${ref}${pct}${motivo} y ha dejado el tractor en la COPE`, 7);
  }
  function actualizaBot(dt) {
    if (!bot) return;
    const { conductor, enganche: eng, info, apero } = bot;
    conductor.actualiza(dt);
    if (conductor.fase === 'hecho') { acabaBot(bot.motivo ?? ''); return; }
    // El apero, bajado solo en las pasadas y con la línea de trabajo dentro de la parcela
    const pt = eng.puntoTrabajo();
    const dentro = registro.parcelaEn(pt.x, pt.z)?.ref === info.ref;
    const quiere = conductor.trabajando && dentro;
    if (quiere !== eng.bajado) eng.pon(quiere);
    // Tolva vacía: se acaba lo que se pueda y vuelve
    if (apero.config.tolva && apero.carga <= 0) {
      bot.tiempoVacia += dt;
      if (bot.tiempoVacia > 1 && conductor.fase === 'trabajo') { conductor.acaba(); bot.motivo = ' · se quedó sin carga en la tolva'; }
    }
    // Atascado (una vuelta que no le sale, un ribazo): unos metros más adelante por la ruta
    if (conductor.sinAvanzar > SB.atascoS) {
      const q = conductor.salta();
      const l = Math.hypot(q.dx, q.dz) || 1;
      colocaEn(bot.maquina, [q.x, q.z, (Math.atan2(q.dx / l, -q.dz / l) * 180) / Math.PI]);
    }
  }

  // Tajadera junto al vehículo que se lleva (coche o tractor): abrirla o cerrarla
  function alternaTajadera(t = tajaderaCerca) {
    if (!t) return null;
    const abierta = riego.alterna(t.ref, t.indice);
    const M = riego.modelo;
    api.avisa(abierta
      ? `💧 Tajadera ${t.nombre} abierta: el agua entra en la ${t.ref} (${M.caudal_boquera_ls} L/s)`
      : `💧 Tajadera ${t.nombre} cerrada`, 4);
    return abierta;
  }
  const posicionVehiculo = () => api.coche?.estado?.().posicion ?? null;
  function alternaTubo() {
    if (api.coche !== combinada) return;
    const fuera = cosechadora.alternaTubo();
    if (fuera && cosechadora.tolvaKg <= 0) api.avisa('🌾 Tubo fuera · la tolva está vacía', 3);
  }
  // De lo sembrado (lo que queda más lo ya segado), cuánto se ha cosechado
  function porcentajeCosechado(p) {
    if (!p) return null;
    const r = p.recuento();
    return r.cosechado + r.sembrado > 0 ? (r.cosechado / (r.cosechado + r.sembrado)) * 100 : null;
  }
  let avisoVerde = 0;
  let avisoLlena = 0;
  let avisoRemolque = 0;

  let avisoMarchaAtras = 0;
  let avisoTolva = 0;
  let avisoRastrojo = 0;
  // Avisos de la parcela donde se está (A9): pide agua, está madura. Cada uno, como mucho cada minuto por parcela
  const ultimoAviso = new Map();
  const maduras = new Set();
  let relojAvisos = 0;
  function avisosParcela(info, x, z) {
    const p = info && esPropia(info.ref) ? labranza.parcelas.get(info.ref) : null;
    if (!p?.siembra) return;
    const ahora = performance.now();
    const dicho = (k) => { const t = ultimoAviso.get(`${info.ref}:${k}`) ?? -Infinity; if (ahora - t < 60000) return true; ultimoAviso.set(`${info.ref}:${k}`, ahora); return false; };
    const e = estadoParcela(p, reloj.dia);
    const c = CULTIVOS[p.siembra.cultivo];
    if (e.id === 'madura' && !dicho('madura')) { api.avisa(`🌾 El ${c.nombre.toLowerCase()} de la ${info.ref} está maduro: a cosechar`, 6); return; }
    if (e.id === 'sembrada') {
      const s2 = sueloEn(info);
      if (s2 && s2.humedad < (riego.modelo?.humedad_lluvia ?? 0.3) + 0.05 && !dicho('agua')) {
        api.avisa(`💧 La ${info.ref} pide agua${riego.estado(info.ref) ? ' · abre la tajadera de la acequia' : ''}`, 6);
      }
    }
  }
  // Al cambiar el día: el cereal que acaba de madurar
  reloj.alCambiarDia(() => {
    for (const p of labranza.parcelas.values()) {
      if (!p.siembra) continue;
      const k = `${p.ref}:${p.siembra.primerDia}`;
      if (maduras.has(k)) continue;
      if (estadoParcela(p, reloj.dia).id === 'madura') {
        maduras.add(k);
        api.avisa(`🌾 El ${CULTIVOS[p.siembra.cultivo].nombre.toLowerCase()} de la ${p.ref} ya está maduro`, 6);
      }
    }
  });
  const modo = {
    get tractor() { return tractor; },
    get enganche() { return enganche; },
    get cosechadora() { return cosechadora; },
    labranza, registro, aperos, recoleccion,
    get llevaTractor() { return api.coche === tractor; },
    get menuAbierto() { return menu.visible; },
    get sonido() { return sonido; },
    // Llamado al entrar por el aro de la COPE
    async entra() {
      if (recoleccion.cesta.kg > 0.5) { const c = recoleccion.vacia(); entrega(c.kg, c.id); }
      sincronizaVehiculo();
      const enTractor = !api.aPie && api.coche === tractor;
      const enCosechadora = !api.aPie && api.coche === combinada;
      const rem = enganche.apero?.config.grano || enganche.apero?.config.recolector ? enganche.apero : null;
      menu.abre({
        en: enTractor ? 'tractor' : enCosechadora ? 'cosechadora' : 'coche',
        tractores: Object.entries(TRACTORES).map(([id, config]) => ({
          id, nombre: config.nombre, potenciaCV: config.motor.potenciaCV ?? config.motor.potencia,
          transmision: config.motor.transmision ?? 'Transmisión automática',
        })),
        modeloTractor: tractor.config.modelo,
        cosechadoras: Object.entries(COSECHADORAS).map(([id, config]) => ({
          id, nombre: config.nombre, potenciaCV: config.potenciaCV, anchoCabezalM: config.cosecha.anchoCabezalM, tolvaL: config.cosecha.tolvaL,
        })),
        modeloCosechadora: cosechadora.maquina.config.modelo,
        cosecha: enCosechadora ? { kg: cosechadora.tolvaKg, capacidad: cosechadora.capacidadKg, nombre: nombreGrano(cosechadora.contenido) } : null,
        remolque: enTractor && rem ? { kg: rem.carga, capacidad: rem.capacidad, nombre: nombreGrano(rem.contenido), titulo: rem.config.recolector ? 'Cajón de la arrancadora' : 'Remolque' } : null,
        dinero: economia.dinero,
        precios: { compra: ECONOMIA.compra, venta: ECONOMIA.venta },
        granero: { kg: Object.values(granero).reduce((a, b) => a + b, 0),
          items: Object.entries(granero).filter(([, kg]) => kg > 0).map(([id, kg]) => ({ id, nombre: nombreGrano(id), kg, precio: ECONOMIA.venta[id] ?? 0, fuente: ECONOMIA.fuente?.[id] })) },
        // Tus parcelas (las registradas aquí), con su estado si se han trabajado
        parcelas: [...propias].map((ref) => registro.porRef(ref)).filter(Boolean).map((info) => {
          const p = labranza.parcelas.get(info.ref);
          const base = { ref: info.ref, paraje: info.paraje, ha: info.superficie_ha, venta: precioParcela(info) * P.ventaParte,
            subcontratada: bot?.ref === info.ref ? Math.round(bot.conductor.progreso * 100) : null };
          if (!p) return { ...base, estado: NOMBRE_ESTADO.rastrojo, id: 'rastrojo', cultivo: null, faltan: null, cosechado: 0, abonado: 0 };
          const e = estadoParcela(p, reloj.dia);
          const r = p.recuento();
          return { ...base, estado: NOMBRE_ESTADO[e.id], id: e.id, cultivo: e.cultivo ?? null,
            faltan: e.faltan ?? null, cosechado: Math.round(r.cosechado), abonado: Math.round(r.abonado) };
        }),
        enVenta: parcelasEnVenta(),
        guardado: guardaActivo,
        colores: COLORES_TRACTOR,
        colorElegido: indiceColor,
        aperos: listaAperos.map((a) => ({ id: a.id, nombre: a.config.nombre, detalle: a.config.detalle, icono: a.id,
          enganchado: enganche.apero === a })),
        semillas: Object.entries(SEMILLAS).filter(([id]) => (enganche.apero?.config.acepta ?? ['trigo', 'cebada', 'cebolla']).includes(id)).map(([id, x]) => ({ id, ...x })),
        semilla,
        tolva: enTractor && enganche.apero?.config.tolva ? { nombre: nombreCarga(enganche.apero), llenado: enganche.apero.llenado,
          kg: enganche.apero.carga, capacidad: enganche.apero.capacidad, esSemilla: enganche.apero.config.tolva === 'semilla', unidad: unidadCarga(enganche.apero) } : null,
        sonido: enTractor || enCosechadora ? Boolean(sonido?.activo) : null,
        reloj: { dia: reloj.dia, minutosParaManana: Math.ceil(reloj.segundosParaManana / 60), pasar: AGRICULTURA.reloj.pasarDias },
        acciones: { tractor: cogeTractor, tractorModelo: cogeTractorModelo, coche: enCosechadora ? dejaCosechadora : dejaTractor,
          engancha, cosechadora: cogeCosechadora, cosechadoraModelo: cogeCosechadora,
          vaciaTolva: () => entrega(cosechadora.vacia(), cosechadora.contenido),
          vaciaRemolque: () => { if (rem) { const kg = rem.carga; rem.carga = 0; rem.pintaCarga(); entrega(kg, rem.contenido); } }, desengancha: () => { if (dejaApero()) api.avisa('Apero dejado en el patio', 3); },
          sonido: () => Boolean(sonido?.alterna()),
          pasaDias,
          semilla: (id) => { semilla = id; try { localStorage.setItem(CLAVE_SEMILLA, id); } catch { /* sin almacenamiento */ } },
          llena: () => { llenaTolva(undefined, true); },
          vende,
          compraParcela, vendeParcela,
          pinta: (i) => { if (tractor === tractores.tractor) pinta(i); },
          buscaParcela: (ref) => { const info = registro.porRef(ref.trim()); return info && !propias.has(info.ref)
            ? { ref: info.ref, paraje: info.paraje, ha: info.superficie_ha, regadio: esRegadio(info), precio: precioParcela(info), trabajada: labranza.parcelas.has(info.ref) } : null; },
          nueva: () => { borraPartida(); guardaActivo2 = false; location.reload(); } },
      });
    },
    // Cada paso de física (antes de avanzar el mundo)
    paso(dt) { labranza.paso(dt); },
    // Tractores, cosechadoras y aperos lejos de la cámara no se dibujan (siguen trabajando y chocando).
    // Con margen entre aparecer y desaparecer, para que no parpadeen en el límite
    reparteDetalle(foco) {
      const reparte = (objeto) => {
        const limite = CALIDAD.distanciaMaquinaria * (objeto.visible ? 1.1 : 1);
        objeto.visible = objeto.position.distanceToSquared(foco) < limite * limite;
      };
      for (const m of Object.values(tractores)) reparte(m.modelo.grupo);
      for (const c of Object.values(cosechadoras)) reparte(c.maquina.modelo.grupo);
      // El apero suspendido cuelga de su tractor y va con él
      for (const { objeto } of listaAperos) {
        if (objeto.parent === raiz) reparte(objeto); else objeto.visible = true;
      }
    },
    // Cada fotograma, después de mover los vehículos
    actualiza(dt, mandos) {
      sincronizaVehiculo();
      actualizaBot(dt);
      enganchaMarchaAtras();
      if (api.entrada.consume('subcontratar')) {
        if (bot) api.avisa(`🧑‍🌾 El tractorista sigue con la ${bot.ref} (${Math.round(bot.conductor.progreso * 100)} %)`, 3);
        else if (parcelaSubcontratable()) subcontrata();
        else if (!api.aPie && api.coche === tractor) api.avisa('Solo se puede subcontratar en una parcela tuya y con un apero de labor (regístrala en la COPE)', 4);
      }
      if (!api.aPie && api.entrada.consume('apero')) alternaApero();
      if (!api.aPie && api.entrada.consume('descargar')) alternaTubo();
      reloj.avanza(dt);
      // Recolección a mano (A10): a pie, junto a un cultivo de mano, X (o la cesta) corta lo maduro
      recoleccion.actualiza(dt);
      if (api.aPie) {
        const pe = api.peaton.estado();
        const hayCerca = recoleccion.hayCerca(pe.posicion.x, pe.posicion.z);
        hud.recoleccion(hayCerca);
        if (hayCerca && api.entrada.consume('descargar')) {
          const r = recoleccion.coge(pe.posicion.x, pe.posicion.z, pe.adelante);
          if (r.llena) api.avisa(`🧺 Cesta llena (${RECOLECCION.cestaKg} kg) · llévala a la COPE (E en el aro)`, 4);
          else if (r.otro) api.avisa('🧺 La cesta lleva otro cultivo · llévala antes a la COPE', 4);
          else if (r.kg > 0) api.avisa(`🧺 ${Math.round(recoleccion.cesta.kg)} de ${RECOLECCION.cestaKg} kg de ${nombreGrano(recoleccion.cesta.id)}`, 2);
          else if (r.verdes > 0) api.avisa('Todavía no está en su punto', 3);
        }
      } else hud.recoleccion(false);
      relojGuardado += dt;
      if (relojGuardado >= ECONOMIA.guardado.cadaSegundos) { relojGuardado = 0; guarda(); }
      const r = labranza.actualiza(dt);
      // Riego: la tajadera más cerca del vehículo y el agua
      const pv = posicionVehiculo();
      tajaderaCerca = pv && riego.hay ? riego.tajaderaCerca(pv.x, pv.z) : null;
      if (api.entrada.consume('tajadera')) alternaTajadera();
      riego.actualiza(dt);
      hud.riego(tajaderaCerca ? { ...tajaderaCerca, estado: riego.estado(tajaderaCerca.ref), conTeclado } : null);
      // Cultivos: dosel y matas de cada parcela sembrada
      for (const p of labranza.parcelas.values()) {
        if (!p.siembra) continue;
        let c = cultivos.get(p.ref);
        if (!c) {
          c = creaCultivo(p, { terreno, reloj, sol });
          raiz.add(c.raiz);
          cultivos.set(p.ref, c);
        }
        c.pon(p.siembra.cultivo);
        c.actualiza(dt, camara);
      }
      // Cosechadora: cabezal, siega, tubo y descarga
      const enCosechadora = api.coche === combinada && !api.aPie;
      cosechadora.actualiza(dt, enCosechadora);
      relojAvisos += dt;
      if (relojAvisos >= 2 && (enCosechadora || api.coche === tractor) && !labranza.tolvaVacia && !labranza.sinPreparar) {
        relojAvisos = 0;
        const pv2 = posicionVehiculo();
        if (pv2) avisosParcela(registro.parcelaEn(pv2.x, pv2.z), pv2.x, pv2.z);
      }
      const enTractor = api.coche === tractor && !api.aPie;
      if (enCosechadora) {
        const e = combinada.estado();
        const ahora = performance.now();
        if (cosechadora.verdes && ahora > avisoVerde) {
          avisoVerde = ahora + 8000;
          const cc = cosechadora.centroCorte();
          const infoC = registro.parcelaEn(cc.x, cc.z);
          const c = cultivoEn(infoC, cc.x, cc.z);
          const madura = CULTIVOS[labranza.parcelas.get(infoC?.ref)?.siembra?.cultivo]?.madura;
          api.avisa(c && madura ? `🌾 El ${c.nombre.toLowerCase()} aún no está maduro (${c.etapa.toLowerCase()}): faltan ${Math.max(1, Math.ceil(madura - c.edad))} días` : '🌾 Aquí el cereal aún no está maduro', 5);
        }
        if (cosechadora.tolvaLlena && cosechadora.cabezalBajado && ahora > avisoLlena) {
          avisoLlena = ahora + 9000;
          api.avisa(`🌾 Tolva llena · ${conTeclado ? 'X' : '🌾'}: saca el tubo sobre el remolque, o descárgala en la COPE`, 5);
        }
        if (cosechadora.sinRemolque && ahora > avisoRemolque) {
          avisoRemolque = ahora + 7000;
          api.avisa('🛒 El tubo no cae sobre un remolque · arrima el remolque por la izquierda, bajo el tubo', 4);
        }
        sonido?.actualiza(dt, { velocidadKmh: e.velocidadKmh, acelerador: mandos?.acelerador ?? 0,
          esfuerzo: cosechadora.segando ? 1 : cosechadora.cabezalBajado ? 0.35 : 0, distancia: camara.position.distanceTo(e.posicion) });
        // En una parcela que no es tuya no se enseña nada de ella
        const infoAqui = registro.parcelaEn(e.posicion.x, e.posicion.z);
        const info = infoAqui && esPropia(infoAqui.ref) ? infoAqui : null;
        const activaP = info ? labranza.parcelas.get(info.ref) : null;
        hud.cosechadora({
          bajado: cosechadora.cabezalBajado, velocidadKmh: e.velocidadKmh, conTeclado, tuboFuera: cosechadora.tuboFuera,
          tolva: { kg: cosechadora.tolvaKg, capacidad: cosechadora.capacidadKg, nombre: nombreGrano(cosechadora.contenido) },
          segando: cosechadora.segando, descargando: cosechadora.descargando, rendimiento: cosechadora.rendimiento,
          parcela: info, cosechado: porcentajeCosechado(activaP),
          cultivo: cultivoEn(info, e.posicion.x, e.posicion.z),
          dia: reloj.dia, minutosParaManana: Math.ceil(reloj.segundosParaManana / 60),
        });
      } else if (enTractor) {
        const e = tractor.estado();
        if (enganche.trabajando && e.velocidadKmh < -1 && performance.now() > avisoMarchaAtras) {
          avisoMarchaAtras = performance.now() + 6000;
          api.avisa(`⬆ Levanta el apero para dar marcha atrás (${conTeclado ? 'Q' : '⬆'})`, 3);
        }
        const ahora = performance.now();
        if (labranza.tolvaVacia && ahora > avisoTolva) {
          avisoTolva = ahora + 8000;
          api.avisa(`La tolva está vacía · vuelve a la COPE a llenarla (${nombreCarga(enganche.apero)})`, 5);
        }
        if (labranza.sinPreparar && ahora > avisoRastrojo) {
          avisoRastrojo = ahora + 12000;
          api.avisa('Hay que labrar antes de sembrar · mejor arar y pasar el cultivador', 5);
        }
        const ap = enganche.apero;
        const carga = ap && (ap.config.resistenciaN > 0 || enganche.tdf) ? 1 : 0;
        const esfuerzo = ap && enganche.subida < 0.5 ? carga * Math.min(1, Math.abs(e.velocidadKmh) / 3) : 0;
        sonido?.actualiza(dt, { velocidadKmh: e.velocidadKmh, acelerador: mandos?.acelerador ?? 0, esfuerzo,
          distancia: camara.position.distanceTo(e.posicion) });
        // En una parcela que no es tuya no sale ningún indicador (se trabaja igual)
        const pisada = labranza.parcelaPisada && esPropia(labranza.parcelaPisada.ref) ? labranza.parcelaPisada : null;
        hud.actualiza({ apero: ap, bajado: enganche.bajado, tdf: enganche.tdf, velocidadKmh: e.velocidadKmh,
          parcela: pisada, recuento: pisada ? labranza.recuento : null, conTeclado,
          dia: reloj.dia, minutosParaManana: Math.ceil(reloj.segundosParaManana / 60),
          cultivo: cultivoEn(pisada, e.posicion.x, e.posicion.z),
          suelo: sueloEn(pisada),
          riego: pisada ? riego.estado(pisada.ref) : null,
          subcontratar: Boolean(parcelaSubcontratable()),
          tolva: ap?.config.tolva ? { nombre: nombreCarga(ap), llenado: ap.llenado, kg: ap.carga } : null });
      } else {
        sonido?.para();
        hud.actualiza(null);
      }
      // Mientras el tractorista trabaja, cómo va (aunque el jugador vaya a pie o en coche)
      hud.subcontrata(bot && !enTractor && !enCosechadora ? { ref: bot.ref, progreso: bot.conductor.progreso, fase: bot.conductor.fase } : null);
      return r;
    },
    pausa() { sonido?.para(); guarda(true); },
    guarda,
    economia,
    vende,
    get guardaActivo() { return guardaActivo2; },
    cogeTractor: (indice = indiceColor, idApero) => cogeTractor(indice, idApero),
    compraParcela, vendeParcela, subcontrata, esPropia, propias, tractores, cosechadoras,
    get bot() { return bot; },
    cogeCosechadora,
    dejaCosechadora,
    granero,
    alternaTubo,
    dejaTractor,
    engancha,
    dejaApero,
    alternaApero,
    llenaTolva,
    reloj,
    cultivos,
    pasaDias,
    riego,
    alternaTajadera,
    // ?agricultura=riego: con el tractor junto a la primera tajadera, mirando a la parcela
    empiezaEnRiego() {
      const s = riego.sitios.values().next().value;
      if (!s) return false;
      const t = s.acequia.tajaderas[0];
      const info = registro.porRef(s.ref);
      cogeTractor(indiceColor, null);
      const [cx, cz] = info.centro;
      const dx = cx - t.x;
      const dz = cz - t.z;
      const l = Math.hypot(dx, dz) || 1;
      // Fuera de la parcela, por el lado de la acequia, a unos metros de la tajadera
      const x = t.x - (dx / l) * 6;
      const z = t.z - (dz / l) * 6;
      const rumbo = (Math.atan2(dx, -dz) * 180) / Math.PI;
      colocaEn(tractor, [x, z, rumbo]);
      return true;
    },
    // ?agricultura=cosecha: la 2-700 sembrada de trigo ya maduro (preparada y abonada), la cosechadora
    // dentro, en una punta, mirando a lo largo de las líneas, y el tractor con el remolque fuera, junto
    // a la entrada
    empiezaEnCosecha(ref = '2-700', cultivo = 'trigo', edadPedida = null) {
      const info = registro.porRef(ref);
      if (!info) return false;
      const p = labranza.activa(info);
      const edad = Number.isFinite(edadPedida) ? edadPedida : CULTIVOS[cultivo].madura + 3;
      const byte = ((((reloj.dia - edad) % 255) + 255) % 255) + 1;
      const r = ((info.labor_grados ?? 0) * Math.PI) / 180;
      const e = [Math.sin(r), -Math.cos(r)];
      const n = [-e[1], e[0]];
      const [cx, cz] = info.centro;
      for (let t = -80; t <= 80; t += 2.5) {
        const xa = cx - e[0] * 300 + n[0] * t; const za = cz - e[1] * 300 + n[1] * t;
        const xb = cx + e[0] * 300 + n[0] * t; const zb = cz + e[1] * 300 + n[1] * t;
        pintaLabor(p, 'gradear', xa, za, xb, zb, 3);
        pintaLabor(p, 'abonar', xa, za, xb, zb, 3);
        pintaLabor(p, 'sembrar', xa, za, xb, zb, 3, { dia: byte });
      }
      p.siembra = { cultivo, primerDia: reloj.dia - edad, ultimoDia: reloj.dia - edad };
      p.sube(performance.now(), true);
      // Por dónde entra en la parcela la línea del centro, a lo largo de las líneas de siembra
      const anillo = info.partes[0][0];
      const dentro = (x, z) => {
        let c = false;
        for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
          if ((anillo[i][1] > z) !== (anillo[j][1] > z)
            && x < ((anillo[j][0] - anillo[i][0]) * (z - anillo[i][1])) / (anillo[j][1] - anillo[i][1]) + anillo[i][0]) c = !c;
        }
        return c;
      };
      let min = 0;
      for (let sv = -300; sv <= 0; sv += 0.5) if (dentro(cx + e[0] * sv, cz + e[1] * sv)) { min = sv; break; }
      const rumbo = (Math.atan2(e[0], -e[1]) * 180) / Math.PI;
      // Tractor con el remolque fuera, junto a la entrada
      const ent = info.entrada ?? { x: cx, z: cz };
      const fx = ent.x - cx; const fz = ent.z - cz; const fl = Math.hypot(fx, fz) || 1;
      if (CULTIVOS[cultivo].recoleccion === 'mano') {
        // Cultivo de mano (brócoli, alcachofa, espárrago): a pie, dentro de la parcela, mirando a lo largo de las líneas
        colocaEn(api.coche, [ent.x + (fx / fl) * 7, ent.z + (fz / fl) * 7, rumbo]);
        const px = cx + e[0] * (min + 4); const pz = cz + e[1] * (min + 4);
        api.bajarse();
        api.peaton.activa(px, pz, Math.atan2(-e[0], e[1]));
        api.peaton.llevaA(px, terreno.alturaEn(px, pz), pz);
        return true;
      }
      if (CULTIVOS[cultivo].arrancable) {
        // Hortícola que se arranca (cebolla): el tractor con la arrancadora, dentro, en una punta
        engancha('arrancadora', false);
        colocaEn(tractor, [cx + e[0] * (min + 5), cz + e[1] * (min + 5), rumbo]);
        cogeTractor(indiceColor);
        return true;
      }
      engancha('remolque', false);
      colocaEn(tractor, [ent.x + (fx / fl) * 7, ent.z + (fz / fl) * 7, rumbo]);
      cogeCosechadora();
      colocaEn(combinada, [cx + e[0] * (min + 5.5), cz + e[1] * (min + 5.5), rumbo]);
      return true;
    },
    get tajaderaCerca() { return tajaderaCerca; },
    get semilla() { return semilla; },
    set semilla(id) { if (SEMILLAS[id]) semilla = id; },
  };
  return modo;
}
