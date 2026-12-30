// Notación corta para escribir recetas (PLAN_FACHADAS, fase 5). Se despliega al cargar en el formato de
// src/escena/recetas.js.
//   casa(plantas, muro, { lado: [alta, baja, otros] }, resto)
// Materiales: «E@crema» es «enfoscado #ead9b5». Colores: «@crema». Huecos: «vr x2 | pm | gg»; se les puede
// añadir lo que admite la receta («v+1.6+cerco=@teja»).
const MATERIAL = { E: 'enfoscado', R: 'rugoso', L: 'ladrillo', LL: 'ladrilloLargo', LV: 'ladrilloVertical', P: 'piedraIrregular', C: 'encalada',
  S: 'sillar', A: 'placas', J: 'laja', B: 'bloque', H: 'hiladas', V: 'ladrilloViejo' };
const COLOR = {
  blanco: '#f1efe8', crema: '#ead9b5', beige: '#dcc9a4', rosa: '#e6b8b0', rosado: '#d9aa9c', salmon: '#df9d86', melocoton: '#efcdb6',
  amarillo: '#f0dfa2', ocre: '#cfae78', naranja: '#e2a878', teja: '#b5603f', granate: '#6e2a26', rojo: '#a4553c', gris: '#9a9c98', claro: '#c9cac6',
  oscuro: '#4c4f52', antracita: '#34373a', marron: '#6b4a34', tostado: '#c39a6b', cal: '#e6e0d2', piedra: '#cdb88f', parda: '#a8916a', roca: '#a9a69d',
  verde: '#4d7a55', azul: '#8fa3b3', lcrema: '#d9c49c', lrosa: '#cf9580', lsalmon: '#cd7d54', madera: '#7a5232', perla: '#e3e4e1',
};
const HUECO = {
  v: 'ventana:blanca+1.2', vr: 'ventana:blanca+1.2+reja', vm: 'ventana:marron+marco=marron+1.2', vmr: 'ventana:marron+marco=marron+1.2+reja',
  vd: 'ventana:madera+marco=madera+1.1', vg: 'ventana:grisOscuro+marco=grisOscuro+1.2', vv: 'ventana:madera+0.6*0.6+alza=1.2', w: 'ventana:grisOscuro+marco=grisOscuro+2*1.9+alza=0.4+bajada=0',
  b: 'balcon:blanca+1.1', bm: 'balcon:marron+1.1', bd: 'balcon:madera+1.1', p: 'puerta:blanca+1.1', pm: 'puerta:madera+1.1', pg: 'puerta:gris+1.1', pn: 'puerta:negra+1.1', c: 'cortina:beige+1.1',
  gb: 'garaje:blanca+2.6+paneles', gg: 'garaje:gris+2.8+chapa', gm: 'garaje:marron+2.7+chapa', gt: 'garaje:madera+2.7+vertical', go: 'garaje:grisOscuro+2.7+lamas', gv: 'garaje:verde+2.8+chapa',
};
const CORTO = { z: 'zocalo', m: 'muro', mb: 'muroBaja', al: 'alero', co: 'corte', ci: 'cornisa', r: 'remate', c: 'cuerpos', p: 'panos', ad: 'adornos', es: 'escaleras' };

const texto = (s) => s.replace(/\b([A-Z]{1,2})@(\w+)/g, (_, m, c) => `${MATERIAL[m]} ${COLOR[c]}`).replace(/@(\w+)/g, (_, c) => COLOR[c]);
const huecos = (s) => texto(s).split('|').map((h) => h.trim().replace(/^([a-z]{1,3})(?=[ +]|$)/, (k) => HUECO[k] ?? k)).join(' | ');
function despliega(o) {
  if (typeof o === 'string') return texto(o);
  if (Array.isArray(o)) return o.map(despliega);
  if (o && typeof o === 'object') return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, despliega(v)]));
  return o;
}
function cara(c) {
  const [alta, baja, otros = {}] = Array.isArray(c) ? c : [null, null, c];
  const r = {};
  for (const [k, v] of Object.entries(otros)) r[CORTO[k] ?? k] = k === 'atico' ? huecos(v) : despliega(v);
  if (alta) r.alta = huecos(alta);
  if (baja) r.baja = huecos(baja);
  return r;
}

export function casa(plantas, muro, lados, resto = muro, mas = {}) {
  return { plantas, muro: texto(muro), resto: texto(resto), ...mas, lados: Object.fromEntries(Object.entries(lados).map(([i, c]) => [i, cara(c)])) };
}

// Piezas: de y a, en partes del ancho; alturas en metros
export const volado = (de, a, y0, y1, mat, fondo = -0.5) => ({ de, a, y: [y0, y1], fondo, ...(mat && { mat }) });
export const terraza = (de, a, y0, y1, baranda = 'barrotes negra', fondo = 1.2) => ({ de, a, y: [y0, y1], fondo, ...(baranda && { baranda }) });
export const porche = (de, a, y1 = 2.7, fondo = 1.2) => ({ de, a, y: [0, y1], fondo });
export const pano = (de, a, y0, y1, mat) => ({ de, a, y: [y0, y1], mat });
export const franja = (y, alto, mat) => pano(0, 1, y, y + alto, mat);
export const dentada = (y, ancho, color = '@teja') => ({ tipo: 'dentada', x: 0.5, y, ancho, alto: 0.3, color });
// Huecos en su sitio exacto, para lo medido en una foto: [metros desde la izquierda, ancho, hueco sin ancho]
// (con «margen», desde donde empieza el nicho). Rellena con pared lisa («_») y deja los 10 cm que el
// motor pone entre dos piezas
export function enSitio(largo, piezas) {
  const G = 0.1;
  const salida = [];
  let x = 0;
  const liso = (hasta) => { const w = hasta - x - 2 * G - 0.002; if (w > 0.005) salida.push(`_:${w.toFixed(3)}`); };
  for (const [de, ancho, hueco] of piezas) {
    liso(de);
    const [base, ...resto] = hueco.split('+');
    const alto = resto.find((o) => o[0] === '*') ?? '';
    salida.push([base, ancho + alto, ...resto.filter((o) => o !== alto)].join('+'));
    x = de + ancho + 2 * (/margen=([\d.]+)/.exec(hueco)?.[1] ?? 0);
  }
  liso(largo);
  return salida.join(' | ');
}
