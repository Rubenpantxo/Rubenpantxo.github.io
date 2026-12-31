// San Roque (PLAN_FACHADAS, fase 5), con las otras caras de sus casas. De la hoja, sin medir (nivel B).
import { casa, dentada, enSitio, franja, pano, porche, terraza, volado } from './atajos.js';

const NEGRA = 'ventana:#2e3032+marco=negra';
const FILA_CLUB = (alza, ancho, alto) => (x) => [x, ancho, `${NEGRA}+*${alto}+alza=${alza}+bajada=1`];
const [ARRIBA, ABAJO] = [FILA_CLUB(0.95, 1.4, 1.45), FILA_CLUB(0.75, 1.9, 1.75)];
const CLUB = { co: 3.5, al: 'madera 0.6', z: 'E@claro 0.3' };
const PERSIANA = 'ventana:#6b3a2c+marco=marron+bajada=1';

export const SAN_ROQUE = {
  // ---------------------------------------------------------------- 26: Club de Jubilados y Biblioteca Pública
  // Con la foto de Rubén (2026-12-31): cinco pares de ventanas de persiana negra, la puerta con el rótulo y el
  // escaparate junto a la esquina. En el rincón, el cilindro de pavés (singulares.js, «curvas») y la torre de la
  // 329. El costado a la placita, a ojo. La cara a la terraza sigue lisa: no hay imágenes
  7: casa(2, 'ladrillo #e6cf9f', {
    4: [
      enSitio(26.4, [...[1.35, 4.9, 8.4, 12.1, 15.9].map(ARRIBA), ARRIBA(19.7)]),
      enSitio(26.4, [...[1.1, 4.65, 8.15, 11.85, 15.65].map(ABAJO), [19.3, 1.8, 'puerta:#4a4038+*2.5+nicho=0.5+margen=0'], [23.2, 1.7, `${NEGRA}+*2.2+alza=0.15+bajada=1`]]),
      CLUB,
    ],
    5: [enSitio(9.47, [ARRIBA(3.4), ARRIBA(6.7)]), enSitio(9.47, [ABAJO(3.4), ABAJO(6.7)]), CLUB],
    3: CLUB, 2: CLUB,
  }, 'bloque #ebe8e0'),
  // Torre de la entrada: cuatro ventanucos y la puerta oscura
  329: casa(3, 'ladrillo #e6cf9f', {
    7: ['_:0.5 | ventana:negra+marco=negra+0.5*0.5+alza=2.75+bajada=0 x2', '_:0.95 | puerta:#34373a+1.05*2.9+nicho=0.4+margen=0.05', { atico: '_:0.5 | ventana:negra+marco=negra+0.5*0.5+alza=1.05+bajada=0 x2', co: 2.75, al: 'madera 0.4' }],
    8: { co: 2.75 },
  }, 'ladrillo #e6cf9f'),
  // ---------------------------------------------------------------- acera sur (pares)
  136: casa(2, 'E@crema', { 2: ['v+2.4+hojas=3 | b', 'v+reja | pm | v+reja', { co: 3.2, z: 'E@gris 0.8', ci: '@crema 0.35', c: [volado(0.04, 0.55, 3.2, 5.8, 'E@blanco')] }], 4: ['b', 'v+reja', { z: 'E@gris 0.8', ci: '@crema 0.35' }] }),
  36: casa(2, 'enfoscado #a3b0ba', { 7: ['b | vr', 'v | pm | v', { p: [pano(0.1, 0.35, 0, 1.4, 'E@claro'), pano(0.7, 0.9, 2.2, 3.2, 'E@claro')] }] }),
  // 44 y 42: casa antigua de sillares, con portada de dovelas
  305: casa(2, 'S@ocre', { 3: ['vd+0.8*0.8', 'puerta:madera+1.7*2.5+arco=0.85+cerco=#d9bb82'] }, 'E@beige'),
  166: casa(2, 'S@ocre', { 1: ['bd', 'pm'] }, 'E@beige'),
  // 40: tres plantas con carnicería, esquina con La Vicera
  32: casa(3, 'L@tostado', {
    2: ['puerta:blanca+1.4 | v+1.4 | puerta:blanca+1.4 | v+1.4', 'w+2.6 | c | w+2.6 | pg', { atico: 'puerta:blanca+1.4 | v+1.4 | puerta:blanca+1.4 | v+1.4', co: 3.6, c: [volado(0.04, 0.46, 3.6, 4.6, null, -0.9), volado(0.54, 0.96, 3.6, 4.6, null, -0.9), volado(0.04, 0.46, 7.1, 8.1, null, -0.9), volado(0.54, 0.96, 7.1, 8.1, null, -0.9)], p: [pano(0.05, 0.4, 2.7, 3.3, 'E@blanco'), pano(0.55, 0.9, 0, 3.4, 'E@granate')] }],
    1: ['v x2', 'vg | _:1', { atico: 'v x2', co: 3.6 }],
  }, 'E@beige'),
  134: casa(3, 'E@perla', {
    5: ['v+2+hojas=3 x2', 'garaje:negra+2.7+paneles | pn | vg', { atico: 'v+2+hojas=3 x2', co: 3.2, c: [volado(0.08, 0.4, 3.2, 8.8), volado(0.6, 0.92, 3.2, 8.8)], p: [pano(0.08, 0.4, 5.9, 6.2, 'E@antracita'), pano(0.6, 0.92, 5.9, 6.2, 'E@antracita')] }],
    0: ['v+cerco=negra x2', 'vg', { atico: 'v+cerco=negra x2' }],
  }),
  88: casa(2, 'P@roca', { 4: ['b+cerco=@ocre x2 | v+cerco=@ocre', 'v+reja+cerco=@ocre | pm+1.4+cerco=@madera | v+cerco=@ocre', { ci: '@ocre 0.35' }] }, 'E@beige'),
  75: casa(2, 'L@lrosa', { 0: ['ventana:grisOscuro+marco=grisOscuro+7*1.3+hojas=6', 'puerta:grisOscuro+1.4 | v+1.6', { co: 3.5, z: 'J@gris 0.8', c: [volado(0.06, 0.94, 3.5, 7.5)], p: [pano(0.52, 0.85, 0.8, 3.1, 'E@blanco')] }] }, 'E@beige'),
  235: casa(2, 'E@beige', { 2: ['b x2', 'v | pg | v', { ci: '@lsalmon 0.3' }] }),
  60: casa(2, 'E@beige', { 2: ['v | _:3', '_:2 | garaje:beige+2.8+chapa | _:2', { ci: '@lsalmon 0.3' }], 1: { m: 'E@ocre' } }),
  // 24: encalada, con persianas castañas (foto de Rubén, 2026-12-31)
  95: casa(2, 'enfoscado #dfe3e6', { 2: [
    enSitio(11.5, [[1.75, 1.35, `${PERSIANA}+*1.25+alza=0.75`], [5.4, 1.15, 'balcon:#6b3a2c+marco=marron+*2.2+bajada=1'], [9.1, 1.35, `${PERSIANA}+*1.25+alza=0.8`]]),
    enSitio(11.5, [[1.75, 1.35, `${PERSIANA}+*1.35+alza=1.1+reja`], [5.45, 1.4, 'puerta:#4e2f22+*2.4+hojas=2+alza=0.25'], [9.0, 2.0, `${PERSIANA}+*1.5+alza=1+rejaCurva`]]),
    { co: 3.6, z: 'rugoso #93877a 0.7', ci: '@claro 0.2' }] }),
  19: casa(1, 'A@gris', { 0: [null, '_:2 | puerta:negra+2*2.3+reja+nicho=1+margen=0.4 | vg+2.2 | _:1', { r: 'recto 0.3', p: [pano(0.3, 0.52, 0, 2.7, 'E@madera')] }] }),
  // 22: ventana en esquina
  100: casa(2, 'L@lrosa', { 6: ['vg+2 | vg', 'vg+1.4 | gb+2.4', { mb: 'A@crema', p: [pano(0, 0.4, 3.8, 6.8, 'J@beige')] }], 2: ['vg+1.6', 'pm', { mb: 'A@crema' }], 0: ['vg', 'v', { mb: 'A@crema' }] }, 'E@beige'),
  83: casa(2, 'E@blanco', { 5: ['vd+nicho=0.3+margen=0.05 x5', 'vd+nicho=0.3+margen=0.05 x2 | pm+cerco=#d9bb82 | vd+nicho=0.3+margen=0.05 x2', { z: 'J@rosado 0.8' }] }),
  61: casa(2, 'P@ocre', { 5: ['puerta:blanca+1.4 | v+2+hojas=3', 'garaje:gris+3.2+chapa | pm | v', { co: 3.6, c: [terraza(0.05, 0.95, 3.6, 7)], p: [pano(0, 1, 3.6, 4.4, 'LV@perla'), franja(7, 1, 'LV@perla')] }] }, 'E@beige'),
  30: casa(2, 'E@crema', { 1: ['v+cerco=@granate x5', 'v+rejaCurva+cerco=@granate x2 | pm+cerco=@granate | v+rejaCurva+cerco=@granate | garaje:beige+2.6+chapa', { z: 'E@granate 0.8' }] }),
  81: casa(3, 'E@beige', {
    1: ['b x4', 'v+reja | garaje:madera+2.6+vertical | v+reja x2', { atico: 'b x4', p: [pano(0, 0.04, 0, 9, 'E@crema'), pano(0.48, 0.52, 0, 9, 'E@crema'), pano(0.96, 1, 0, 9, 'E@crema')] }],
  }),
  162: casa(2, 'E@blanco', { 3: ['vr x3', 'v | pg+1.3 | v', { z: 'E@antracita 0.8' }] }),
  205: casa(2, 'E@blanco', { 3: ['vg+2.4', 'garaje:grisOscuro+2.6+paneles | puerta:grisOscuro+1', { mb: 'A@antracita', r: 'recto 0.3' }], 5: ['vg+0.6*1.6+alza=0.6', 'vg+1.6', { mb: 'A@antracita', r: 'recto 0.3' }] }),
  225: casa(2, 'E@blanco', { 5: ['b+cerco=roja x2 | _:2', 'v+cerco=roja | puerta:beige+1.1+cerco=roja | v+cerco=roja | garaje:roja+2.4+chapa', { z: 'enfoscado #a83228 0.8', ci: '#a83228 0.3' }] }),
  281: casa(2, 'E@ocre', { 3: ['vd x3', 'vd | pm+1.2 | vd', { p: [pano(0.1, 0.3, 0, 1, 'E@beige')] }], 0: ['vd', null] }),
  271: casa(2, 'P@piedra', { 2: ['vd x2', 'vv+reja | pm+1.2+cerco=@madera | _:2'] }, 'E@beige'),
  214: casa(2, 'E@salmon', { 1: ['b x3', 'v | pm+cerco=#d9bb82 | v', { z: 'E@blanco 0.8' }] }),
  // ---------------------------------------------------------------- acera norte (impares)
  233: casa(1, 'E@blanco', { 7: { z: 'E@beige 0.7' }, 9: { z: 'E@beige 0.7' } }),
  286: casa(2, 'L@tostado', { 3: ['v+nicho=0.5+margen=0.1+baranda=barrotes-negra x2', 'pm | v'] }, 'E@beige'),
  195: casa(2, 'piedraIrregular #dcd6c8', { 3: ['b+cerco=blanca x3', 'v+cerco=blanca | p+cerco=blanca | v+cerco=blanca'] }, 'E@beige'),
  62: casa(2, 'E@rosa', { 0: ['puerta:marron+1.1 | vm | puerta:marron+1.1', 'vm | puerta:marron+1.1 | vm', { co: 3, c: [volado(0.03, 0.4, 2.8, 3.9, 'E@rosa', -0.7), volado(0.6, 0.97, 2.8, 3.9, 'E@rosa', -0.7)] }], 4: ['vm', 'vm'] }),
  210: casa(2, 'P@piedra', { 4: ['vd+cerco=blanca x2', 'cortina:@azul+1.1+cerco=blanca | v+cerco=blanca', { z: 'J@gris 0.8' }] }, 'E@beige'),
  298: casa(2, 'P@piedra', { 4: ['b+cerco=blanca', 'v+0.9+reja+cerco=blanca | cortina:blanca+1+cerco=blanca', { z: 'J@gris 0.8' }] }, 'E@beige'),
  // 19 y 21: esquinas con La Vicera
  84: casa(2, 'L@tostado', {
    3: ['vm+2.2+hojas=3 | vm x2', 'vm x2 | pm+1.2+nicho=0.9+margen=0.4 | vm', { co: 3.7, c: [volado(0.05, 0.42, 3.7, 7.2)], p: [pano(0.06, 0.4, 6.4, 7, 'E@naranja')] }],
    5: ['b', 'v+reja', { m: 'enfoscado #a8483c' }], 1: ['_:1', 'v+0.9 | _:3', { p: [franja(3.4, 0.3, 'LV@tostado')] }],
  }, 'E@beige'),
  94: casa(3, 'E@rosa', { 3: ['balcon:blanca+1.1+baranda=barrotes-blanca x3', 'v+reja | c | v+reja', { atico: 'v+0.8*0.8 x3', z: 'E@granate 0.8' }], 0: { z: 'E@granate 0.8' } }),
  365: casa(3, 'A@crema', { 3: ['vd x3', 'gb | pm+1.2 | vd', { atico: 'vd x3', al: 'madera 0.6' }], 2: ['vd', null, { atico: 'vd', al: 'madera 0.6' }] }),
  47: casa(2, 'P@ocre', { 4: ['v+cerco=#e6dcc0 | balcon:granate+1.2+cerco=#e6dcc0 | v+cerco=#e6dcc0 x2', 'v+cerco=#e6dcc0 | pm+cerco=#e6dcc0 | v+cerco=#e6dcc0 x2'] }, 'E@beige'),
  308: casa(1, 'C@cal', { 2: [null, 'garaje:#7d93a3+2.8+chapa | ventana:verde+1*0.8+alza=1.4+cuadricula'], 3: {} }),
  450: casa(1, 'P@parda', { 2: {}, 3: {} }),
  142: casa(1, 'P@parda', { 3: { p: [pano(0.3, 0.45, 1, 2.6, 'E@beige')] } }),
};
