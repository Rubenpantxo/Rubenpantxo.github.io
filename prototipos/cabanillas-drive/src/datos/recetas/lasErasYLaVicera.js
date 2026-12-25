// Las Eras y La Vicera (PLAN_FACHADAS, fase 5). De la hoja de fachadas, sin medir (nivel B).
import { casa, dentada, franja, pano, porche, terraza, volado } from './atajos.js';

export const LAS_ERAS_Y_LA_VICERA = {
  // ---------------------------------------------------------------- Las Eras
  1016: casa(2, 'L@lsalmon', { 6: ['v+1.8 | v', 'v | pm'], 5: ['balcon:blanca+1.3+baranda=balaustrada-blanca x2', 'v x2'] }, 'E@beige'),
  1261: casa(2, 'E@blanco', { 4: ['vd+0.8*0.8 x2', null, { al: 'madera 0.4' }] }),
  715: casa(1, 'L@tostado', { 0: [null, 'v+3*0.9+alza=1.4+hojas=4 | pm+nicho=1+margen=0.4 | gg+2.6', { z: 'E@gris 0.8' }] }, 'E@beige'),
  // Encalada, esquina con las Granjas
  1295: casa(2, 'C@cal', { 2: ['vd', 'vv', { z: 'E@gris 0.7' }], 3: [null, '_:1 | gg | _:2', { z: 'E@gris 0.7' }] }),
  326: casa(1, 'E@crema', { 4: [null, 'vd+reja | _:2'] }),
  267: casa(1, 'E@crema', { 3: [null, 'v+1.6+rejaCurva+cerco=marron | pm', { z: 'J@marron 0.8', r: 'recto 0.2', remateBaranda: 'balaustrada blanca' }], 2: [null, 'v+rejaCurva+cerco=marron', { z: 'J@marron 0.8', r: 'recto 0.2', remateBaranda: 'balaustrada blanca' }] }),
  1035: casa(1, 'P@piedra', { 0: {} }),
  913: casa(1, 'E@blanco', { 3: [null, 'v+0.8+reja | puerta:gris+1'] }),
  1042: casa(2, 'L@lcrema', { 2: ['v x2', 'v x2'] }, 'E@beige'),
  644: casa(1, 'E@crema', { 3: [null, '_:4 | v+cerco=@beige+baranda=barrotes-blanca | _:4'], 2: {} }),
  // 1: esquina con la plaza del Ayuntamiento
  216: casa(2, 'LL@lcrema', {
    0: ['v+cuadricula+reja x4', 'v+cuadricula+reja x3 | pm', { p: [franja(3.4, 0.28, 'LV@lsalmon')] }], 10: ['v+cuadricula+reja', 'v+cuadricula+reja', { p: [franja(3.4, 0.28, 'LV@lsalmon')] }],
    1: ['v+cuadricula x3', 'gb+3 | v+cuadricula', { p: [franja(3.4, 0.28, 'LV@lsalmon')] }],
  }, 'E@beige'),
  133: casa(1, 'C@cal', { 2: [null, 'vd | _:1 | garaje:verde+2.8+vertical | _:1'], 3: {} }),
  118: casa(1, 'LL@lrosa', { 4: [null, 'v+1.6 | _:2', { p: [franja(2.8, 0.28, 'LV@lsalmon')] }] }, 'E@beige'),
  // ---------------------------------------------------------------- La Vicera
  1008: casa(2, 'E@crema', { 6: ['vd+0.6*1.6+alza=0.5 x2', 'vd+0.6*1.4+alza=0.8', { mb: 'H@piedra' }] }),
  984: casa(1, 'oxido #7a4630', { 3: {} }, 'E@claro'),
  // 10: farmacia. 8: caja rural (los rótulos, sin letras)
  702: casa(1, 'A@crema', { 4: [null, 'w+4.5*2.1+hojas=3 | pg+1.6*2.3 | _:1', { r: 'recto 0.6', p: [franja(2.7, 0.5, 'E@marron'), franja(3.2, 3, 'E@blanco')] }] }, 'E@crema'),
  783: casa(1, 'E@blanco', { 3: [null, 'w+3*2.1+hojas=3 | pg+1.6*2.3 | w+2.4*2.1 | vg+0.8*0.8+alza=1.1', { c: [volado(0, 1, 2.75, 3.6, 'enfoscado #2f7d4f', -0.8)] }] }),
  985: casa(3, 'E@crema', {
    5: ['vg+2.6+hojas=4 | b+baranda=barrotes-gris', 'garaje:madera+2.6+paneles | vg', { atico: 'vg+2.6+hojas=4 | b+baranda=barrotes-gris', co: 3.6, c: [volado(0.03, 0.55, 3.6, 9.6)], p: [franja(9.7, 0.7, 'azulejo #7f9fc4')] }],
    3: ['b+baranda=barrotes-gris', 'pm+nicho=0.9+margen=0.4', { atico: 'b+baranda=barrotes-gris', co: 3.6, p: [franja(9.7, 1.2, 'azulejo #7f9fc4')] }],
  }),
  180: casa(1, 'C@rosado', { 4: [null, '_:3 | vv | _:4'] }),
  680: casa(1, 'E@ocre', { 2: [null, 'v+reja+alza=1.4 | _:1 | garaje:gris+3.4*3+chapa', { p: [franja(0, 3.6, 'E@blanco')] }] }),
  1246: casa(2, 'L@lcrema', { 6: ['v+0.8*0.9 x2', 'v x2', { z: 'P@piedra 0.8' }], 5: ['v', 'v', { z: 'P@piedra 0.8' }] }, 'E@beige'),
  1324: casa(1, 'L@perla', { 1: { r: 'escalonado' } }, 'E@blanco'),
  1540: casa(1, 'E@blanco', { 2: {} }),
  256: casa(1, 'C@ocre', { 5: [null, 'puerta:verde+1.1*1.9'], 4: {} }),
  519: casa(1, 'C@ocre', { 2: {}, 3: {} }),
};
