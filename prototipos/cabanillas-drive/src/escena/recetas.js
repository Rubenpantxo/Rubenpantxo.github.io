// Recetas de fachada: de las pocas líneas de src/datos/recetas/ salen los huecos, los materiales y el
// relieve de cada pared. La misma receta sirve para dos cosas:
//   - pintada por el sombreador (fachadas.glsl.js), sin un triángulo más: de lejos y en el móvil
//   - con volumen (relieveReceta): la pared se corta por sus huecos; ventanas, garajes y porches se
//     hunden, y balcones y cuerpos volados sobresalen. De cerca, en calidad media y alta
//
// Una casa: { plantas, muro, resto, lados: { índice del lado: cara } }. Una cara:
//   hondura: metros que se puede hundir, si la huella tiene un recodo que engaña al cálculo
//   muro, muroBaja: 'material #color' · zocalo: 'material #color alto'
//   corte: metros del suelo a la planta alta (si no, la altura repartida entre las plantas)
//   murete (de la casa): la tapia de delante es real, con esta altura en metros; no se quita
//   baja, alta: huecos de izquierda a derecha, vistos desde la calle, separados por |
//     hueco:opción+opción x2 — opciones: un color de COLORES (persiana u hoja), marco=color,
//     1.6 (ancho) o 1.6*1.2 (ancho*alto), alza=0.9 (metros sobre el suelo de su planta),
//     bajada=0 a 1 (persiana), hojas=1 a 4, reja, rejaCurva, y en los garajes lamas, vertical,
//     paneles o chapa. «_» es pared lisa (_:2 = dos metros)
//     arco=0.3 (flecha del arco; la mitad del ancho = medio punto), cerco=color (recercado liso),
//     moldura (recercado con relieve y clave), contra=color (contraventana corredera de lamas),
//     cuadricula (reja), mensula (concha bajo el balcón)
//     volada=color (ventana en un cajón que sobresale), nicho=0.9 (metros retranqueados: portal, o balcón con
//     baranda=barrotes-negra) y margen=0.5 (lo que el nicho abre a cada lado del hueco)
//   cornisa: '#color 0.35' — banda saliente en lo alto · remateBaranda: 'barrotes negra' — barandilla de terraza
//   franja: 'material #color' — une en vertical los huecos de la planta alta con los de abajo
//   esquinas: '#color' — cadena de sillares en los dos extremos
//   alero: 'color vuelo' — losa o alero de madera en lo alto
//   remate: 'escalonado 0.9' · 'almenas 0.7' · 'recto 0.8' — peto por encima del alero (metros)
//   adornos: [{ tipo, x, y, ancho, alto, color }] medallon, dentada (cornisa), hiedra, celosia (hueco de
//     ladrillo calado); x de 0 a 1 desde la izquierda (centro), y y medidas en metros
//   escaleras: [{ de, a, alto, sube: 'derecha' | 'izquierda', fondo, mat }] escalera exterior
//   panos: [{ de, a, y: [abajo, arriba], mat }] trozos de otro material; de y a, de 0 a 1 desde la izquierda
//   cuerpos: [{ de, a, y, fondo, mat, peto, baranda }] fondo > 0 hundido (porche, terraza), < 0 volado
import * as THREE from 'three';
import { SUELOS } from '../datos/recetas/suelos.js';
import { sinCierre } from './ladosEdificio.js';

export const COLORES = {
  blanca: '#eeede8', crema: '#e4d9bd', beige: '#c9b48c', marron: '#5a3b26', marronOscuro: '#35261d', madera: '#8a5a33',
  negra: '#22211f', gris: '#8f9294', grisOscuro: '#4c4f52', granate: '#6e2a26', roja: '#a23a2c', verde: '#2b4a35', naranja: '#c8743c',
};
export const MATERIALES = {
  enfoscado: 0, ladrillo: 1, ladrilloLargo: 2, ladrilloVertical: 3, piedraIrregular: 4, chapa: 5, placas: 6, teja: 7, azulejo: 8, rugoso: 9,
  laja: 10, encalada: 11, bloque: 12, bloqueEncalado: 13, sillarRugoso: 14, hiladas: 15, ladrilloViejo: 16,
  sillar: 17, adobe: 18, oxido: 19, pizarraOxido: 20, piedraJuntaBlanca: 21, placasJuntaBlanca: 22,
};
const TIPOS = { ventana: 1, puerta: 2, garaje: 3, pano: 4, sombra: 5, ojo: 6, cortina: 7, baranda: 8, medallon: 9, dentada: 10, hiedra: 11, cadena: 12, celosia: 13 };
const GARAJES = { lamas: 1, vertical: 2, paneles: 3, chapa: 4 };
const BARANDAS = { barrotes: 0, tubos: 1, balaustrada: 2, cuadricula: 3, lamas: 4, celosia: 5 };
// Medidas por defecto: ancho, alto y altura del alféizar
const HUECOS = {
  ventana: { tipo: TIPOS.ventana, w: 1.2, h: 1.2, alza: 0.95, color: 'blanca', marco: 'blanca', hojas: 2, bajada: 0.35, fondo: 0.14 },
  puerta: { tipo: TIPOS.puerta, w: 1, h: 2.1, alza: 0, color: 'madera', marco: 'madera', hojas: 1, bajada: 0, fondo: 0.2 },
  cortina: { tipo: TIPOS.cortina, w: 1, h: 2.1, alza: 0, color: 'beige', marco: 'madera', hojas: 1, bajada: 0, fondo: 0.16 },
  garaje: { tipo: TIPOS.garaje, w: 2.6, h: 2.35, alza: 0, color: 'blanca', marco: 'blanca', hojas: 1, bajada: 0, fondo: 0.18 },
  galeria: { tipo: TIPOS.ventana, w: 3, h: 1.35, alza: 0.9, color: 'negra', marco: 'negra', hojas: 4, bajada: 0, fondo: 0.08 },
  balcon: { tipo: TIPOS.ventana, w: 1.1, h: 2.1, alza: 0.08, color: 'blanca', marco: 'blanca', hojas: 2, bajada: 0.35, fondo: 0.14, vuelo: 0.6 },
  ojo: { tipo: TIPOS.ojo, w: 0.8, h: 0.8, alza: 1.2, color: 'blanca', marco: 'blanca', hojas: 1, bajada: 0, fondo: 0 },
};
export const ANCHO_TEXTURA = 256;             // téxeles por línea de la textura de recetas
export const MAX_HUECOS = 62;                 // por pared: cada píxel de la pared los recorre

const empaqueta = (hex) => parseInt(hex.slice(1), 16);

export function leeColor(nombre) {
  if (/^#[0-9a-f]{6}$/i.test(nombre)) return empaqueta(nombre);
  if (!COLORES[nombre]) throw new Error(`color desconocido «${nombre}»`);
  return empaqueta(COLORES[nombre]);
}

export function leeMaterial(texto) {
  const [tipo, color, alto] = texto.split(' ');
  if (!(tipo in MATERIALES)) throw new Error(`material desconocido «${tipo}»`);
  return { tipo: MATERIALES[tipo], color: leeColor(color), alto: alto ? Number(alto) : 0.8 };
}

function leeHueco(texto) {
  const m = /^\s*([a-zA-Z_]+)(?::(\S+))?\s*(?:x(\d+))?\s*$/.exec(texto);
  if (!m) throw new Error(`no entiendo «${texto}»`);
  const [, nombre, opciones = '', veces = '1'] = m;
  if (nombre === '_') return [{ liso: true, w: Number(opciones || 1) }];
  if (!HUECOS[nombre]) throw new Error(`hueco desconocido «${nombre}»`);
  const h = { ...HUECOS[nombre], nombre, reja: 0 };
  for (const o of opciones.split('+').filter(Boolean)) {
    const medida = /^(\d+(?:\.\d+)?)(?:\*(\d+(?:\.\d+)?))?$/.exec(o);
    const [clave, valor] = o.split('=');
    if (medida) { h.w = Number(medida[1]); if (medida[2]) h.h = Number(medida[2]); }
    else if (valor !== undefined) {
      if (clave === 'marco') h.marco = valor;
      else if (['alza', 'bajada', 'hojas', 'vuelo', 'arco', 'nicho', 'margen'].includes(clave)) h[clave] = Number(valor);
      else if (clave === 'baranda') h.baranda = valor;
      else if (['cerco', 'contra', 'volada'].includes(clave)) h[clave] = valor;
      else throw new Error(`opción desconocida «${o}»`);
    } else if (o === 'reja') h.reja = 1;
    else if (o === 'rejaCurva') h.reja = 2;
    else if (o === 'cuadricula') h.reja = 3;
    else if (o === 'moldura' || o === 'mensula') h[o] = true;
    else if (o in GARAJES && h.tipo === TIPOS.garaje) h.hojas = GARAJES[o];
    else h.color = o;
  }
  return Array.from({ length: Number(veces) }, () => ({ ...h }));
}

function leeBaranda(texto) {                  // 'barrotes negra' o 'tubos marron'
  const [tipo, color = 'negra'] = texto.split(' ');
  if (!(tipo in BARANDAS)) throw new Error(`baranda desconocida «${tipo}»`);
  return { estilo: BARANDAS[tipo], color: leeColor(color) };
}

// Coloca una cara en una pared de «largo» × «alto» metros. x va como en el muro (de derecha a
// izquierda visto desde la calle), por eso se da la vuelta. avisos: lo que no cabe o no cuadra
export function colocaCara(cara, casa, { largo, alto, fondo = 9 }, avisos = [], cuesta = null) {
  const plantas = cara.plantas ?? casa.plantas ?? 1;
  const corteCalle = cara.corte ?? (plantas > 1 ? Math.min(3.1, alto / plantas) : alto + 1);
  // La calle puede quedar por encima de la base del edificio (suelos.js). Lo escrito de 0 al corte va de la calle
  // al corte nuevo, y lo de arriba se reparte hasta el alero; los huecos de la planta baja siguen la cuesta
  const calle = (v) => Math.min(v, Math.max(alto - 2.5, 0));
  const base = cuesta ? calle(cuesta[1]) : 0;
  const corte = base ? base + Math.min(corteCalle, (alto - base) / plantas) : corteCalle;
  const sueloEn = (x) => {
    if (!cuesta) return 0;
    const t = Math.min(Math.max(x / largo, 0.1), 0.9);
    const [a, b, k] = t < 0.5 ? [cuesta[0], cuesta[1], (t - 0.1) / 0.4] : [cuesta[1], cuesta[2], (t - 0.5) / 0.4];
    return calle(a + (b - a) * k);
  };
  const sube = (y) => {
    if (!base || y <= 0) return y;
    if (plantas < 2 && cara.corte === undefined) return y > alto * 0.8 ? y : base + (y * (alto - base)) / alto;
    return y < corteCalle ? base + (y * (corte - base)) / corteCalle : corte + ((y - corteCalle) * (alto - corte)) / Math.max(alto - corteCalle, 0.1);
  };
  const espejo = (de, a) => [largo - a, largo - de];
  const lista = [];                           // lo que pinta el sombreador, por orden
  const relieve = [];                         // { x0, x1, y0, y1, d, suma }: metros hundidos
  const barandas = [];                        // rejas y barandillas con volumen
  const petos = [];                           // van al final: tapan la parte baja de las ventanas de atrás
  const cabe = cara.hondura ?? Math.max(fondo - 0.25, 0);     // lo que se puede hundir sin salir por la pared de atrás
  const pon = (tipo, x0, x1, y0, y1, color, marco, extra) => lista.push([(x0 + x1) / 2, y0, x1 - x0, y1 - y0, tipo, color, marco, extra]);

  const ponBaranda = (b, x0, x1, y0, y1, vuelo) => {
    pon(TIPOS.baranda, x0, x1, y0, y1, b.color, b.color, b.estilo);
    barandas.push({ ...b, x0, x1, y0, y1, vuelo });
  };
  for (const p of cara.panos ?? []) {
    const [x0, x1] = espejo((p.de ?? 0) * largo, (p.a ?? 1) * largo);
    const m = leeMaterial(p.mat);
    pon(TIPOS.pano, x0, x1, sube(p.y?.[0] ?? 0), sube(p.y?.[1] ?? alto + 6), m.color, 0, m.tipo);
  }
  for (const cuerpo of cara.cuerpos ?? []) {
    const c = { ...cuerpo, fondo: Math.min(cuerpo.fondo, cabe) };
    const [x0, x1] = espejo((c.de ?? 0) * largo, (c.a ?? 1) * largo);
    const y0 = sube(c.y?.[0] ?? 0);
    const y1 = Math.min(sube(c.y?.[1] ?? alto), alto);
    if (y1 - y0 < 0.3) avisos.push(`cuerpo sin altura (${y0}–${y1} de ${alto.toFixed(1)} m)`);
    if (c.mat) { const m = leeMaterial(c.mat); pon(TIPOS.pano, x0, x1, y0, y1, m.color, 0, m.tipo); }
    if (c.fondo > 0) pon(TIPOS.sombra, x0, x1, y0, y1, 0, 0, Math.round(Math.min(c.fondo, 2) * 10));
    relieve.push({ x0, x1, y0, y1, d: c.fondo });
    if (c.peto) {
      const m = leeMaterial(typeof c.peto === 'string' ? c.peto : cara.muro ?? casa.muro);
      petos.push(() => {
        pon(TIPOS.pano, x0, x1, y0, y0 + 0.95, m.color, 1, m.tipo);
        relieve.push({ x0, x1, y0, y1: y0 + 0.95, d: Math.min(0, c.fondo) });
      });
    }
    if (c.baranda) ponBaranda(leeBaranda(c.baranda), x0, x1, y0, y0 + 0.95, c.fondo < 0 ? -c.fondo : 0.02);
  }

  for (const e of cara.escaleras ?? []) {
    const [x0, x1] = espejo(e.de * largo, e.a * largo);
    const n = Math.max(2, Math.round(e.alto / 0.18));
    const m = leeMaterial(e.mat ?? cara.muroBaja ?? cara.muro ?? casa.muro);
    const paso = (x1 - x0) / n;
    pon(TIPOS.pano, x0, x1, 0, base + e.alto, m.color, 0, m.tipo);
    for (let i = 0; i < n; i++) {
      const k = e.sube === 'izquierda' ? i : n - 1 - i;            // x crece hacia la izquierda de quien mira
      relieve.push({ x0: x0 + k * paso, x1: x0 + (k + 1) * paso, y0: 0, y1: base + ((i + 1) * e.alto) / n, d: -(e.fondo ?? 0.9) });
    }
  }
  if (cara.alero) {
    const [color, vuelo = '0.5'] = cara.alero.split(' ');
    pon(TIPOS.pano, 0, largo, alto - 0.16, alto + 0.3, leeColor(color), 0, MATERIALES.enfoscado);
    relieve.push({ x0: 0, x1: largo, y0: alto - 0.16, y1: alto, d: -Number(vuelo) });
  }
  if (cara.cornisa) {
    const [color, grueso = '0.3'] = cara.cornisa.split(' ');
    pon(TIPOS.pano, 0, largo, alto - Number(grueso), alto + 0.05, leeColor(color), 0, MATERIALES.enfoscado);
    relieve.push({ x0: 0, x1: largo, y0: alto - Number(grueso), y1: alto, d: -0.1 });
  }
  if (cara.remateBaranda) ponBaranda(leeBaranda(cara.remateBaranda), 0, largo, alto, alto + 0.95, 0.02);
  if (cara.esquinas) {
    for (const x of [0, largo - 0.5]) pon(TIPOS.cadena, x, x + 0.5, 0, alto, leeColor(cara.esquinas), 0, x ? 1 : 0);
  }
  const franja = cara.franja ? leeMaterial(cara.franja) : null;

  const filas = [[cara.baja, 0], [cara.alta, corte], [cara.atico, corte * 2 - base]];
  for (const [texto, forjado] of filas) {
    if (!texto) continue;
    const huecos = texto.split('|').flatMap(leeHueco);
    const lados = (h) => (h.nicho ? h.margen ?? 0.5 : 0);
    const nichos = huecos.reduce((s, h) => s + 2 * lados(h), 0);
    let suma = huecos.reduce((s, h) => s + h.w, nichos);
    if (suma > largo - 0.1 * (huecos.length + 1)) {
      avisos.push(`no cabe «${texto}»: ${suma.toFixed(1)} m de huecos en ${largo.toFixed(1)} m`);
      const k = (largo - 0.1 * (huecos.length + 1)) / suma;
      for (const h of huecos) { h.w *= k; h.margen = lados(h) * k; }
      suma *= k;
    }
    const hueco = (largo - suma) / (huecos.length + 1);
    let x = hueco;
    for (const h of huecos) {
      const m = lados(h);
      const [x0, x1] = espejo(x + m, x + m + h.w);
      x += h.w + 2 * m + hueco;
      if (h.liso) continue;
      const suelo = forjado || sueloEn((x0 + x1) / 2);
      // Lo muy alto (ventanas de nave, bajo el alero) no sube más que lo que le deja el alero
      const y0 = h.alza > 2.2 ? Math.max(h.alza, Math.min(suelo + h.alza, alto - 0.2 - h.h)) : suelo + h.alza;
      const y1 = Math.min(y0 + h.h, alto - 0.12);
      if (y1 - y0 < h.h * 0.7) avisos.push(`«${h.nombre}» no llega: el alero está a ${alto.toFixed(1)} m`);
      if (y1 - y0 < 0.25) continue;
      if (franja && forjado > 0) pon(TIPOS.pano, x0 - 0.06, x1 + 0.06, 0.9, alto - 0.2, franja.color, 0, franja.tipo);
      const nicho = Math.min(h.nicho ?? 0, cabe);
      if (nicho > 0.15) {
        const techo = Math.min(y1 + 0.25, alto - 0.3);
        pon(TIPOS.sombra, x0 - m, x1 + m, suelo, techo, 0, 0, Math.round(nicho * 10));
        relieve.push({ x0: x0 - m, x1: x1 + m, y0: suelo, y1: techo, d: nicho });
        if (h.baranda && !h.vuelo) h.pendiente = () => ponBaranda(leeBaranda(h.baranda.replace('-', ' ')), x0 - m, x1 + m, suelo, suelo + 0.95, 0.02);
      }
      if (h.volada) {
        pon(TIPOS.pano, x0 - 0.15, x1 + 0.15, y0 - 0.15, y1 + 0.15, leeColor(h.volada), 0, MATERIALES.enfoscado);
        relieve.push({ x0: x0 - 0.15, x1: x1 + 0.15, y0: y0 - 0.15, y1: y1 + 0.15, d: -0.35 });
      }
      if (h.cerco) {
        const c = leeColor(h.cerco);
        const bajo = h.alza > 0.1 ? 0.14 : 0;
        pon(TIPOS.pano, x0 - 0.14, x1 + 0.14, y0 - bajo, y1 + 0.14, c, 0, MATERIALES.enfoscado);
        // El liso (2 cm) lo pinta el sombreador; con volumen, solo el moldurado
        if (h.moldura) relieve.push({ x0: x0 - 0.14, x1: x1 + 0.14, y0: y0 - bajo, y1: y1 + 0.14, d: -0.05 });
        if (h.moldura) {                       // cornisilla y clave
          pon(TIPOS.pano, x0 - 0.24, x1 + 0.24, y1 + 0.14, y1 + 0.24, c, 0, MATERIALES.enfoscado);
          relieve.push({ x0: x0 - 0.24, x1: x1 + 0.24, y0: y1 + 0.14, y1: y1 + 0.24, d: -0.12 });
          const m = (x0 + x1) / 2;
          relieve.push({ x0: m - 0.1, x1: m + 0.1, y0: y1, y1: y1 + 0.2, d: -0.1 });
        }
      }
      if (h.mensula) {
        const m = (x0 + x1) / 2;
        for (let k = 0; k < 4; k++) {
          const a = 0.5 * Math.sqrt(1 - (k / 4) ** 2) * (h.w + 0.3);
          relieve.push({ x0: m - a, x1: m + a, y0: suelo - 0.1 - (k + 1) * 0.12, y1: suelo - 0.1 - k * 0.12, d: -(h.vuelo ?? 0.6) * (0.85 - k * 0.22) });
        }
      }
      if (h.vuelo) {
        const b = leeBaranda((h.baranda ?? 'barrotes-negra').replace('-', ' '));
        pon(TIPOS.pano, x0 - 0.3, x1 + 0.3, suelo - 0.1, suelo + 0.06, leeColor('#bdb8ad'), 0, MATERIALES.enfoscado);
        relieve.push({ x0: x0 - 0.3, x1: x1 + 0.3, y0: suelo - 0.1, y1: suelo + 0.06, d: -h.vuelo });
        h.pendiente = () => ponBaranda(b, x0 - 0.28, x1 + 0.28, suelo + 0.06, suelo + 1.02, h.vuelo - 0.04);
      }
      const extra = h.reja * 8 + h.hojas * 32 + Math.round(h.bajada * 10) * 256;
      const flecha = Math.min(h.arco ?? 0, h.w / 2);
      pon(h.tipo, x0, x1, y0, y1, leeColor(h.color), leeColor(h.marco), extra + Math.round(flecha * 20) * 4096);
      const hondo = Math.min(h.fondo, fondo / 2);
      if (h.fondo && !flecha) relieve.push({ x0, x1, y0, y1, d: hondo, suma: true });
      if (h.fondo && flecha) {                 // el arco, en escalones de unos centímetros
        const R = (h.w ** 2 / 4 + flecha ** 2) / (2 * flecha);
        const n = flecha > 0.25 ? 14 : 8;
        for (let k = 0; k < n; k++) {
          const [a, b] = [x0 + (k * h.w) / n, x0 + ((k + 1) * h.w) / n];
          const c = (a + b) / 2 - (x0 + x1) / 2;
          relieve.push({ x0: a, x1: b, y0, y1: y1 - R + Math.sqrt(Math.max(R * R - c * c, 0)), d: hondo, suma: true });
        }
      }
      if (h.contra) {                          // hoja corrida por delante de media ventana
        const m = x0 + h.w * 0.5;
        pon(TIPOS.garaje, m, x1 + 0.05, y0 - 0.04, y1 + 0.04, leeColor(h.contra), 0, 32 * GARAJES.lamas);
        relieve.push({ x0: m, x1: x1 + 0.05, y0: y0 - 0.04, y1: y1 + 0.04, d: -0.04 });
      }
      h.pendiente?.();
    }
  }
  for (const peto of petos) peto();
  for (const a of cara.adornos ?? []) {
    if (!['medallon', 'dentada', 'hiedra', 'celosia'].includes(a.tipo)) throw new Error(`adorno desconocido «${a.tipo}»`);
    const w = a.ancho ?? (a.tipo === 'medallon' ? 0.95 : a.tipo === 'dentada' ? largo : 1.5);
    const h = a.alto ?? (a.tipo === 'medallon' ? w : a.tipo === 'dentada' ? 0.28 : 1.5);
    const x = largo * (1 - (a.x ?? 0.5));
    const y = a.y !== undefined ? sube(a.y) : (a.tipo === 'dentada' ? alto - 0.3 : a.tipo === 'medallon' ? alto - 1.5 : 0);
    if (y + h > alto + 1.2) avisos.push(`el adorno «${a.tipo}» se sale por arriba`);
    pon(TIPOS[a.tipo], x - w / 2, x + w / 2, y, y + h, leeColor(a.color ?? (a.tipo === 'hiedra' ? '#3c5a2a' : 'blanca')), 0, 0);
  }
  let remate = null;
  if (cara.remate) {
    const [forma, sube = '0.8'] = cara.remate.split(' ');
    if (!['escalonado', 'almenas', 'recto'].includes(forma)) throw new Error(`remate desconocido «${forma}»`);
    remate = { forma, sube: Number(sube) };
  }
  if (lista.length > MAX_HUECOS) avisos.push(`${lista.length} elementos: caben ${MAX_HUECOS}`);
  const abajo = leeMaterial(cara.muroBaja ?? cara.muro ?? casa.muro);
  const arriba = leeMaterial(cara.muro ?? casa.muro);
  const zocalo = cara.zocalo ?? casa.zocalo;
  const z = zocalo ? leeMaterial(zocalo) : { tipo: 0, color: 0, alto: 0 };
  if (z.alto) z.alto += base;
  return { abajo, arriba, corte, zocalo: z, lista: lista.slice(0, MAX_HUECOS), relieve, barandas, remate };
}

const LISA = (casa) => ({ muro: casa.resto ?? casa.muro });

// Todas las recetas en una textura de datos, seguidas y sin huecos: primero 3 téxeles de cabecera por
// pared y después sus huecos, de 2 en 2. Las paredes iguales comparten sitio. La número 0 es «sin receta»
export function creaRecetas(casas, edificios, suelos = SUELOS) {
  const paredes = [null];
  const vistas = new Map();
  const porCasa = new Map();
  for (const e of edificios) {
    const casa = casas[e.id];
    if (!casa) continue;
    const lados = e.lados.map((lado, i) => {
      const cara = casa.lados?.[i];
      const pared = colocaCara(cara ?? LISA(casa), cara ? casa : { ...casa, zocalo: undefined }, lado, [], suelos[e.id]?.[i]);
      const clave = JSON.stringify([pared.abajo, pared.arriba, pared.lista.length || pared.arriba.tipo !== pared.abajo.tipo ? pared.corte : 0, pared.zocalo, pared.lista]);
      if (!vistas.has(clave)) { vistas.set(clave, paredes.length); paredes.push(pared); }
      return { fila: vistas.get(clave), pared };
    });
    porCasa.set(e.id, lados);
  }
  const huecos = paredes.reduce((s, p) => s + (p?.lista.length ?? 0), 0);
  const alto = Math.ceil((paredes.length * 3 + huecos * 2) / ANCHO_TEXTURA);
  const datos = new Float32Array(ANCHO_TEXTURA * alto * 4);
  let libre = paredes.length * 3;
  paredes.forEach((p, k) => {
    if (!p) return;
    datos.set([p.abajo.tipo, p.abajo.color, p.arriba.tipo, p.arriba.color,
      p.corte, p.zocalo.tipo, p.zocalo.color, p.zocalo.alto,
      p.lista.length, libre, 0, 0], k * 12);
    for (const h of p.lista) { datos.set(h, libre * 4); libre += 2; }
  });
  const textura = new THREE.DataTexture(datos, ANCHO_TEXTURA, alto, THREE.RGBAFormat, THREE.FloatType);
  textura.needsUpdate = true;
  return { textura, porCasa };
}

// Peto por encima del alero: tramos [x0, x1, sube] en metros
export function tramosRemate({ forma, sube }, largo) {
  if (forma === 'recto') return [[0, largo, sube]];
  if (forma === 'escalonado') {
    return [[0, 0.14, 1 / 3], [0.14, 0.3, 2 / 3], [0.3, 0.7, 1], [0.7, 0.86, 2 / 3], [0.86, 1, 1 / 3]].map(([a, b, k]) => [a * largo, b * largo, k * sube]);
  }
  const n = Math.max(2, Math.round(largo / 2));       // almenas: murete con pilaretes
  const l = [];
  for (let k = 0; k < n; k++) {
    const c = 0.2 + (k * (largo - 0.4)) / (n - 1);
    if (k) l.push([l.at(-1)[1], c - 0.2, sube * 0.55]);
    l.push([c - 0.2, c + 0.2, sube]);
  }
  return l;
}

// Pared con volumen: rejilla con los bordes de cada hueco; cada celda tiene su hondura y entre dos
// celdas de distinta hondura va la mocheta. «cara(puntos, normal, uvs)» recibe cada cuadrilátero en
// coordenadas de la pared: [a lo largo, sobre la base, hacia fuera]
export function relieveReceta(pared, largo, alto, cara) {
  const dentro = (v, max) => Math.min(Math.max(v, 0), max);
  const xs = new Set([0, largo]);
  const ys = new Set([0, alto]);
  for (const r of pared.relieve) {
    xs.add(dentro(r.x0, largo)); xs.add(dentro(r.x1, largo));
    ys.add(dentro(r.y0, alto)); ys.add(dentro(r.y1, alto));
  }
  const orden = (s) => [...s].sort((a, b) => a - b).filter((v, i, l) => !i || v - l[i - 1] > 0.004);
  const X = orden(xs);
  const Y = orden(ys);
  const hondo = Y.slice(1).map((y1, j) => X.slice(1).map((x1, i) => {
    const x = (X[i] + x1) / 2;
    const y = (Y[j] + y1) / 2;
    let d = 0;
    for (const r of pared.relieve) if (x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1) d = r.suma ? d + r.d : r.d;
    return d;
  }));
  const ver = (j, i) => hondo[j]?.[i];
  // Caras de frente, uniendo en rectángulos las celdas vecinas con la misma hondura
  const hecha = hondo.map((fila) => fila.map(() => false));
  for (let j = 0; j < hondo.length; j++) {
    for (let i = 0; i < X.length - 1; i++) {
      if (hecha[j][i]) continue;
      const libre = (f, c) => !hecha[f][c] && hondo[f][c] === hondo[j][i];
      let k = i + 1;
      while (k < X.length - 1 && libre(j, k)) k++;
      let m = j + 1;
      const filaLibre = (f) => { for (let c = i; c < k; c++) if (!libre(f, c)) return false; return true; };
      while (m < hondo.length && filaLibre(m)) m++;
      for (let f = j; f < m; f++) hecha[f].fill(true, i, k);
      const [x0, x1, y0, y1, d] = [X[i], X[k], Y[j], Y[m], -hondo[j][i]];
      cara([[x0, y0, d], [x1, y0, d], [x1, y1, d], [x0, y1, d]], [0, 0, 1], [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
    }
  }
  // Mochetas: llevan el material de la celda que más sobresale
  const E = 0.015;
  for (let i = 0; i <= X.length - 1; i++) {
    for (let j = 0, m; j < hondo.length; j = m) {
      const a = ver(j, i - 1) ?? 0;
      const b = ver(j, i) ?? 0;
      m = j + 1;
      while (m < hondo.length && (ver(m, i - 1) ?? 0) === a && (ver(m, i) ?? 0) === b) m++;
      if (a === b) continue;
      const s = a < b ? -1 : 1;               // hacia qué lado queda la celda que sobresale
      const x = X[i]; const [y0, y1] = [Y[j], Y[m]];
      const u = (d) => x + s * (E + Math.min(Math.abs(d), 0.1));
      const [f, g] = [Math.min(a, b), Math.max(a, b)];
      cara([[x, y0, -f], [x, y1, -f], [x, y1, -g], [x, y0, -g]], [-s, 0, 0], [[u(0), y0], [u(0), y1], [u(g - f), y1], [u(g - f), y0]]);
    }
  }
  for (let j = 1; j <= Y.length - 1; j++) {
    for (let i = 0, k; i < X.length - 1; i = k) {
      const a = ver(j - 1, i) ?? 0;
      const b = ver(j, i) ?? 0;
      k = i + 1;
      while (k < X.length - 1 && (ver(j - 1, k) ?? 0) === a && (ver(j, k) ?? 0) === b) k++;
      if (a === b) continue;
      const s = a < b ? -1 : 1;
      const y = Y[j]; const [x0, x1] = [X[i], X[k]];
      const v = (d) => y + s * (E + Math.min(Math.abs(d), 0.1));
      const [f, g] = [Math.min(a, b), Math.max(a, b)];
      cara([[x0, y, -f], [x1, y, -f], [x1, y, -g], [x0, y, -g]], [0, -s, 0], [[x0, v(0)], [x1, v(0)], [x1, v(g - f)], [x0, v(g - f)]]);
    }
  }
}

// Quita las tapias supuestas (linderos del Catastro sin confirmar) y los bultos del LiDAR pegados a un
// frente con receta: la receta ya dice todo lo que se ve ahí. Las vallas y tapias de OSM se quedan
export function sinTapiasSupuestas(datos, geoEdificios, casas) {
  if (!datos?.muros) return datos;
  const frentes = geoEdificios.features.filter((f) => casas[f.properties.id]).flatMap((f) => {
    const anillo = sinCierre(f.geometry.coordinates[0]);
    return Object.keys(casas[f.properties.id].lados ?? {}).map((i) => [anillo[i], anillo[(Number(i) + 1) % anillo.length]]);
  });
  const delante = ([x, z], margen) => frentes.some(([[x0, z0], [x1, z1]]) => {
    const largo = Math.hypot(x1 - x0, z1 - z0);
    const t = ((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / largo;
    const d = ((x - x0) * (z1 - z0) - (z - z0) * (x1 - x0)) / largo;
    return t > -1 && t < largo + 1 && d > -0.3 && d < margen;
  });
  const sobra = (w) => {
    if (w.murete) return false;
    const margen = { catastro: 3.2, lidar: 1.3 }[w.f];
    if (w.t !== 'muro' || !margen) return false;
    const [a, b] = [w.p[0], w.p.at(-1)];
    return delante([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], margen) && w.p.every((q) => delante(q, margen + 0.5));
  };
  // Con «murete», la tapia existe pero es baja
  const bajas = geoEdificios.features.filter((f) => casas[f.properties.id]?.murete);
  const cerca = (w) => bajas.find((f) => f.geometry.coordinates[0].some(([x, z]) => Math.hypot(x - (w.p[0][0] + w.p.at(-1)[0]) / 2, z - (w.p[0][1] + w.p.at(-1)[1]) / 2) < 6));
  const muros = datos.muros.map((w) => {
    const f = w.t === 'muro' && w.f !== 'osm' ? cerca(w) : null;
    return f ? { ...w, h: Math.min(w.h, casas[f.properties.id].murete), murete: true } : w;
  });
  return { ...datos, muros: muros.filter((w) => !sobra(w)) };
}
