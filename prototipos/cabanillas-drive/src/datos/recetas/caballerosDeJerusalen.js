// Caballeros de Jerusalén (PLAN_FACHADAS, fase 5), con las otras caras de sus casas. De la hoja, sin medir (nivel B).
import { casa, dentada, franja, pano, porche, terraza, volado } from './atajos.js';

const CANECILLOS = { al: 'madera 0.6' };

export const CABALLEROS = {
  // ---------------------------------------------------------------- acera norte
  845: casa(1, 'E@crema', { 2: [null, 'v+1.4 | c', { z: 'J@marron 0.7', p: [pano(0, 0.05, 0, 3.4, 'J@marron'), pano(0.95, 1, 0, 3.4, 'J@marron')] }], 1: [null, 'v+1.4', { m: 'E@blanco', z: 'J@marron 0.7' }] }),
  1081: casa(1, 'E@blanco', { 1: [null, 'garaje:grisOscuro+2.6+paneles | vg', { z: 'J@gris 0.8' }], 5: [null, 'vg+0.8 | puerta:grisOscuro+1', { z: 'J@gris 0.8' }] }),
  662: casa(1, 'E@blanco', { 0: [null, 'puerta:blanca+1.1*2.5+arco=0.4', { z: 'A@gris 0.8', ci: '@teja 0.15' }], 10: [null, 'v+0.6*0.6+alza=1.4 | v+2.2 | _:1', { z: 'A@gris 0.8', ci: '@teja 0.15' }] }),
  744: casa(1, 'E@blanco', { 5: [null, 'garaje:beige+2.8+paneles | puerta:beige+1 | garaje:gris+2.8+chapa+cerco=blanca'], 3: { m: 'C@cal' } }),
  1089: casa(1, 'E@rosa', { 1: [null, 'v+1.8 x2', { m: 'L@lrosa', z: 'R@rosado 0.8' }], 3: [null, 'v+0.6*0.6+alza=1.4 | p', { z: 'R@rosado 0.8' }] }),
  // 9 y 11: pareja
  949: casa(2, 'L@lcrema', {
    4: ['v | balcon:blanca+2+rejaCurva', 'garaje:marron+3+paneles | puerta:marron+1', { co: 3.3, mb: 'E@crema', z: 'J@rosado 0.7', c: [volado(0, 1, 3, 3.35, 'teja @teja', -0.6)], p: [pano(0.06, 0.24, 3.6, 7, 'E@blanco')] }],
    2: ['v', 'pm', { co: 3.3, mb: 'E@crema', z: 'J@rosado 0.7', c: [porche(0.05, 0.95)] }],
  }, 'E@beige'),
  899: casa(2, 'L@lcrema', {
    0: ['b+1.8 | v', 'gg | c', { co: 3.3, z: 'E@granate 0.7', c: [volado(0, 1, 3, 3.35, 'teja @teja', -0.6)], p: [pano(0.72, 0.92, 3.6, 6.3, 'E@blanco')] }], 2: ['v', 'v', { z: 'E@granate 0.7' }],
  }, 'E@beige'),
  607: casa(1, 'E@amarillo', { 2: [null, 'garaje:blanca+4*2.6+paneles | p', { ci: '@teja 0.15' }], 0: [null, 'gb+2.2', { c: [porche(0.05, 0.95, 2.3, 1.2)] }] }),
  1601: casa(1, 'E@salmon', { 2: {} }),
  1175: casa(2, 'L@lcrema', { 2: ['vv', 'vv', { p: [franja(4.6, 3, 'E@naranja')] }], 7: ['vv', null, { p: [franja(4.6, 3, 'E@naranja')] }] }, 'E@beige'),
  674: casa(1, 'H@piedra', { 1: {}, 2: [null, 'vg+1.4*0.6+alza=1.7 x4'] }),
  1000: casa(2, 'C@cal', { 0: ['_:3', 'puerta:verde+1.1 | vd+bajada=1', { p: [pano(0.15, 0.27, 4.2, 5.7, 'V@lsalmon'), pano(0.6, 0.72, 4.2, 5.7, 'V@lsalmon')] }] }),
  // 77: el cuerpo central es una huella aparte
  917: casa(2, 'L@lcrema', { 0: ['balcon:blanca+1.1+baranda=barrotes-roja', 'v'], 12: ['v', 'garaje:roja+2.8+chapa'], 10: ['balcon:blanca+1.1+baranda=barrotes-roja', 'pm'], 6: ['v', null] }, 'E@beige'),
  1582: casa(2, 'L@lcrema', { 3: ['v+1.6', 'garaje:roja+2.6+chapa', { co: 3.2, ci: '@blanco 0.3', c: [volado(0.03, 0.97, 3.2, 7.1)] }] }, 'E@beige'),
  // ---------------------------------------------------------------- acera sur
  713: casa(2, 'L@tostado', { 9: ['vg | b | vg', 'garaje:madera+2.8*2.8+arco=0.4+vertical | pm | vg'], 0: ['vg', 'vg'] }, 'E@beige'),
  1349: casa(2, 'enfoscado #e3c39c', { 5: ['vg+1.2*1.6+arco=0.6', 'pn', { al: 'madera 0.7', c: [porche(0.05, 0.95)] }], 0: ['vg+1.2*1.6+arco=0.6', null, { al: 'madera 0.7' }] }),
  1414: casa(2, 'enfoscado #e3c39c', { 2: ['v', 'garaje:blanca+2.6+lamas'] }),
  700: casa(1, 'V@lsalmon', { 1: [null, 'ventana:gris+0.6*0.6+alza=1.4 | _:2', { p: [franja(0, 0.9, 'E@beige')] }] }),
  710: casa(2, 'L@lcrema', {
    4: ['v+2', 'garaje:blanca+3+paneles', { co: 3.3, c: [volado(0.02, 0.98, 3.3, 7.2)] }], 8: ['vg', 'vg', { m: 'J@oscuro' }], 10: ['vg+0.7*0.7', 'vg+2.8*0.7+alza=1.5+hojas=3'], 5: {},
  }, 'E@beige'),
  // 76: bloque de tres plantas
  661: casa(3, 'L@tostado', {
    3: ['puerta:blanca+1.4 | v+1.4', 'gg | pm', { atico: 'puerta:blanca+1.4 | v+1.4', z: 'P@parda 0.9', ...CANECILLOS, c: [volado(0.03, 1, 3.7, 4.7, null, -0.8), volado(0.03, 1, 7, 8, null, -0.8)] }],
    7: ['v+1.4 | puerta:blanca+1.4', '_:0.4 | gg | _:0.4', { atico: 'v+1.4 | puerta:blanca+1.4', z: 'P@parda 0.9', ...CANECILLOS, c: [volado(0, 0.97, 3.7, 4.7, null, -0.8), volado(0, 0.97, 7, 8, null, -0.8)] }],
  }, 'E@beige'),
  896: casa(1, 'L@lsalmon', { 7: [null, 'vm+1.6 x4', { z: 'E@gris 0.7', al: 'madera 0.7' }], 6: [null, 'vm+contra=madera', { z: 'E@gris 0.7', al: 'madera 0.7' }], 2: [null, 'pm | vm', { z: 'E@gris 0.7', al: 'madera 0.7' }] }, 'E@beige'),
  770: casa(2, 'E@beige', { 2: ['ventana:granate+marco=granate+2+hojas=3 | b x3', 'vm x2 | pm | vm x2', { co: 4.6, z: 'J@beige 1.3', al: '@crema 0.7', c: [volado(0.02, 0.22, 4.6, 8)] }] }),
  697: casa(1, 'E@blanco', { 3: [null, 'garaje:gris+2.6+chapa | gb+3', { ci: '@teja 0.15' }] }),
  585: casa(1, 'C@cal', { 1: [null, 'vv | _:4'] }),
  730: casa(1, 'P@piedra', {
    5: [null, '_:3 | gb | v+cerco=crema x2', { p: [pano(0, 0.2, 0, 4.5, 'V@lsalmon'), pano(0.2, 0.55, 0, 4.5, 'P@roca')] }],
  }, 'E@beige'),
  1620: casa(1, 'V@lsalmon', { 3: [null, 'puerta:granate+0.9*1.9'] }),
  // 60: sobre semisótano, esquina con La Vicera
  1111: casa(1, 'H@piedra', {
    3: ['vg+1.6*1.3 x4', 'vg+1*0.4+alza=0.6 x4', { co: 1.5, al: 'madera 0.5' }], 2: ['vg+1.4*1.6', 'vg+1*0.4+alza=0.6 x2', { co: 1.5, p: [pano(0.3, 0.7, 3.7, 4.9, 'E@madera')] }],
  }),
  // 58 y 5 de La Vicera
  673: casa(2, 'P@roca', {
    2: ['vm+cerco=crema x2 | vg+2.6+hojas=4 | vm+cerco=crema x2', 'vm+cerco=crema x2 | c | vm+cerco=crema x2', { co: 3.6, c: [volado(0.38, 0.62, 3.6, 6.7, 'E@beige')] }],
    3: ['b | v', 'p+nicho=0.8+margen=0.4 | v', { m: 'E@crema', mb: 'H@piedra', ad: [{ tipo: 'hiedra', x: 0.8, y: 4.8, ancho: 2.6, alto: 2.2, color: '#4f6b35' }] }],
  }, 'E@beige'),
  671: casa(2, 'C@cal', { 2: ['ventana:granate+0.9*1 x5', '_:1 | garaje:marron+3.4+vertical | pm | _:3', { z: 'E@parda 0.8', p: [pano(0.72, 0.8, 0, 2.2, 'V@lsalmon')] }] }),
  1091: casa(2, 'E@claro', { 6: ['v+cerco=#c9b48c x2', 'v+cerco=#c9b48c x2', { z: 'J@beige 0.8' }], 0: ['v+cerco=#c9b48c', 'pm', { z: 'J@beige 0.8', c: [{ ...porche(0.05, 0.95), mat: 'P@piedra' }] }] }),
  630: casa(1, 'LL@perla', { 0: [null, 'garaje:grisOscuro+2.8+paneles | puerta:grisOscuro+1.4+nicho=1+margen=0.5 | vg+6*0.9+alza=1.4+hojas=5', { ci: '@teja 0.15' }] }, 'E@blanco'),
  791: casa(1, 'P@parda', { 2: { p: [pano(0.1, 0.4, 1.2, 4.4, 'V@lsalmon'), pano(0.7, 1, 0, 2, 'V@lsalmon')] } }),
  1666: casa(2, 'L@lrosa', { 6: ['v+1.6', 'garaje:grisOscuro+2.8+paneles'] }, 'E@beige'),
  1208: casa(2, 'L@lrosa', { 9: ['puerta:blanca+1.4', 'pm', { co: 3.8, c: [terraza(0.05, 0.95, 3.8, 6.8), porche(0.05, 0.95, 3.2)] }] }, 'E@beige'),
  1007: casa(2, 'L@tostado', { 5: ['vr | v | b', 'v | v | p', { p: [pano(0.4, 0.6, 0.8, 6.2, 'E@blanco')] }] }, 'E@beige'),
  1811: casa(2, 'E@rosa', { 3: ['v+2.2+hojas=3', 'pm', { co: 3.3, c: [volado(0.1, 0.9, 3.3, 6.2), porche(0.1, 0.9, 2.8, 1)] }] }),
  // 40 y 1 de Bardenas Reales
  655: casa(2, 'E@granate', {
    3: ['v+marco=beige x2', 'c | vm x2', { mb: 'P@piedra' }],
    2: ['v x2 | v x3', 'vd | v | _:0.5 | garaje:marron+3+vertical | v | pm', { m: 'E@claro', z: 'E@gris 0.7', p: [pano(0, 0.38, 3.65, 7.3, 'enfoscado #c4533f'), pano(0, 0.38, 0, 3.65, 'P@piedra')] }],
  }, 'E@claro'),
  988: casa(2, 'E@beige', { 1: ['vv x2', null, CANECILLOS], 2: ['vv x2', 'vv', { m: 'E@blanco', mb: 'E@beige', ...CANECILLOS }] }),
  682: casa(2, 'E@claro', { 1: ['b+0.9 x5', 'v x2 | c | garaje:madera+2.8+paneles | c | v', { mb: 'P@piedra' }] }),
  1692: casa(1, 'E@beige', { 2: { p: [pano(0.3, 0.34, 0, 7.8, 'E@oscuro'), pano(0.6, 0.64, 0, 7.8, 'E@oscuro')] } }),
  751: casa(2, 'E@salmon', {
    5: ['puerta:blanca+1.4 | v+1.6 | puerta:blanca+1.4', 'v+1.2*1.5+arco=0.2+cerco=@salmon x2 | puerta:blanca+2.2*2.5+arco=1+reja | v+1.2*1.5+arco=0.2+cerco=@salmon', { co: 3.6, mb: 'P@piedra', c: [volado(0, 1, 3.6, 4.6, 'P@piedra', -0.8)] }],
  }),
  1048: casa(2, 'E@ocre', { 7: ['v+0.9*0.9 x3', 'gb | pm+cerco=#c9b48c', { z: 'J@beige 0.8' }] }),
  976: casa(2, 'E@rosa', { 5: ['v | b | v', 'garaje:marron+2.8+vertical | puerta:marronOscuro+1.1', { z: 'E@rosado 0.8' }] }),
  978: casa(2, 'L@lcrema', { 2: ['ventana:naranja+1.2+reja | balcon:naranja+1.1 | ventana:naranja+1.2+reja', 'ventana:naranja+1.2 | pm | ventana:naranja+1.2', { z: 'R@gris 0.8' }] }, 'E@beige'),
  717: casa(2, 'L@lcrema', { 2: ['b+cuadricula | v+1.8', 'garaje:gris+3*3.6+chapa | c', { co: 4.4, ci: '@salmon 0.35' }] }, 'E@beige'),
  698: casa(2, 'L@lcrema', {
    2: ['vr x2 | b+1.6 | vr x2', 'v x3 | pm+nicho=0.8+margen=0.3 | garaje:marron+2.8+paneles+nicho=0.6', { co: 3.4 }],
  }, 'E@beige'),
  611: casa(2, 'L@lrosa', {
    1: ['v | v+2.2+hojas=3 | vr x2', 'v | pn+reja | v | gm', { co: 3.4, z: 'E@granate 0.8', al: 'madera 0.6', c: [volado(0.26, 0.48, 3.4, 6.6, 'L@lcrema')], p: [pano(0.05, 0.17, 0.8, 7, 'E@blanco')] }],
  }, 'E@beige'),
  609: casa(2, 'E@blanco', { 1: ['vr x2 | b+rejaCurva | vr x3', 'pm | garaje:beige+2.8+chapa | pm | v | pm', { z: 'E@azul 0.8' }] }),
  602: casa(2, 'E@blanco', { 4: ['v x5', 'p | v | gb+3 | p | v | p', { z: 'enfoscado #b23b2e 0.8' }] }),
  708: casa(2, 'E@beige', { 1: ['vr x4', 'v | pm | v | garaje:blanca+3+chapa', { z: 'R@gris 0.8', ...CANECILLOS }] }),
  1124: casa(2, 'E@amarillo', { 3: ['bd+baranda=barrotes-madera | v', 'v | pm', { co: 3.3, m: 'L@lcrema', mb: 'E@amarillo' }] }),
  1178: casa(2, 'E@blanco', { 2: ['v+0.8*0.9 x4', 'c | v+0.8*0.9 x2 | c', { z: 'R@gris 0.8' }] }),
  // 2: tienda de muebles, esquina con la carretera
  599: casa(1, 'E@granate', {
    11: [null, 'v+cerco=crema | _:3 | pg+1.6+cerco=crema | _:3', { z: 'E@crema 0.9' }], 10: { z: 'E@crema 0.9' },
    9: [null, 'w+cerco=crema | pg+1.6+cuadricula+cerco=crema', { z: 'E@crema 0.7', p: [pano(0.1, 0.9, 3.1, 3.8, 'E@crema')] }], 1: [null, 'w+cerco=crema x2', { z: 'E@crema 0.7' }],
  }),
};
