// Ramón y Cajal (PLAN_FACHADAS, fase 5), con las otras caras de sus casas. De la hoja de fachadas, sin medir (nivel B).
import { casa, dentada, enSitio, franja, pano, porche, terraza, volado } from './atajos.js';

const TORRE_RC4 = 'enfoscado #cfc7b8';
// Peluquería Isabel: revoco arena, recercados grises, zócalo y cornisas blancas, y las ventanas de esquina del segundo
const REVOCO = 'enfoscado #dcbb8a';
const RECERCADO = 'enfoscado #c9c3b6';
const V3 = 'v+*1.3+alza=0.6+bajada=0';
const ISABEL = { co: 3.3, z: 'E@blanco 0.95', al: '#e9e5da 0.55' };
const CORNISAS = [volado(0, 1, 3.1, 3.45, 'E@blanco', -0.22), volado(0, 1, 6.15, 6.5, 'E@blanco', -0.18)];
const ESQUINA = (largo, derecha) => [[0, 1.15, 7, 8.72, RECERCADO], [0, 0.24, 7.1, 8.6, 'E@blanco']].map(([a, b, y0, y1, mat]) => (derecha
  ? pano(1 - b / largo, 1, y0, y1, mat) : pano(a / largo, b / largo, y0, y1, mat)));

export const RAMON_Y_CAJAL = {
  // ---------------------------------------------------------------- acera norte (impares)
  1003: casa(2, 'E@perla', { 3: ['vr x3', 'v | pm | v x2', { z: 'A@marron 0.8' }] }),
  743: casa(2, 'E@beige', { 2: ['vr | b', 'v | pm | v', { z: 'E@gris 0.7', ci: '@crema 0.35' }] }),
  956: casa(2, 'E@crema', { 2: ['bd x2 | vr', 'pm | v | v+2.6', { z: 'L@lrosa 0.8' }] }),
  952: casa(2, 'P@piedra', { 3: ['v+cerco=@salmon x3', 'v+cerco=@salmon | c+cerco=@salmon | v+cerco=@salmon', { z: 'E@crema 0.8' }] }, 'E@beige'),
  1242: casa(2, 'E@blanco', { 1: ['vm x2', 'vm | pm+cerco=@lrosa', { z: 'L@lrosa 0.8' }] }),
  1173: casa(2, 'E@blanco', { 2: ['b x2', 'c | v', { z: 'R@granate 0.8' }] }),
  1109: casa(2, 'E@amarillo', {
    3: ['vr+cerco=#e3c25e x2', 'c+nicho=0.7+margen=0.2 | v+cerco=#e3c25e', { ad: [dentada(5.9, 6.6)] }], 2: { m: 'E@amarillo', z: 'R@ocre 0.8' },
  }),
  688: casa(2, 'E@crema', { 2: ['vg | balcon:grisOscuro+1.1 | vg', 'vg | pg | vg', { z: 'J@crema 0.8' }], 3: [null, '_:3 | gb | _:1 | v', { co: 4.5, z: 'J@crema 0.8' }] }),
  980: casa(2, 'L@lrosa', { 2: ['vr+contra=blanca x2', 'v | c | v', { z: 'E@blanco 0.7', p: [franja(2.95, 0.25, 'LV@lsalmon')] }] }, 'E@beige'),
  898: casa(2, 'E@blanco', {
    6: ['puerta:blanca+1 | v+1.6 | puerta:blanca+1', 'v | p | v', { co: 3, mb: 'E@ocre', c: [terraza(0.02, 0.3, 3, 5.8), volado(0.33, 0.67, 3, 5.9, 'E@ocre'), terraza(0.7, 0.98, 3, 5.8)] }],
  }),
  1015: casa(2, 'E@blanco', { 2: ['b x3', 'v | pg | v', { z: 'R@granate 0.8', ci: '@teja 0.3', p: [franja(2.9, 0.3, 'E@crema')] }] }),
  992: casa(2, 'E@blanco', { 2: ['vr+cerco=@teja | b+cerco=@teja | vr+cerco=@teja', 'v+cerco=@teja | pm+cerco=@teja | v+cerco=@teja', { z: 'E@teja 0.8' }] }),
  // 33: moderna, hueco corrido negro sobre paneles de pizarra
  928: casa(2, 'E@blanco', { 1: ['ventana:negra+marco=negra+7.5*1.3+hojas=5+bajada=0', 'pn+nicho=0.9+margen=0.3 | go', { co: 3, mb: 'A@oscuro', r: 'recto 0.4' }] }),
  // 35: librería y estanco
  1143: casa(2, 'P@piedra', { 2: ['vr+cerco=gris x2', 'w+2.4 | pg+1.2', { p: [pano(0.04, 0.55, 2.55, 3, 'E@verde'), pano(0.62, 0.96, 2.55, 3, 'E@granate')] }] }, 'E@beige'),
  781: casa(2, 'E@crema', {
    0: ['bm x2 | vm+marco=blanca+2.8+hojas=3 | bm x2', 'v | v | puerta:madera+1.6 | v | v', { co: 3, z: 'L@lrosa 0.7', c: [volado(0.38, 0.62, 3, 5.6)], p: [franja(0.7, 0.1, 'E@verde')] }],
  }),
  1088: casa(1, 'E@rosa', { 0: [null, 'v | c | v', { z: 'J@beige 0.8' }] }),
  938: casa(2, 'R@blanco', { 2: ['b+cerco=@beige | v+cerco=@beige', 'c+cerco=@beige | v+cerco=@beige', { z: 'E@rosado 0.7', ci: '@lsalmon 0.3' }], 1: { m: 'E@crema', z: 'E@rosado 0.7' } }),
  775: casa(2, 'LL@lcrema', {
    3: ['ventana:naranja+1.6 x2', 'vd x2 | pm+1.2 | vd', { co: 3.2, z: 'P@piedra 0.9', al: '@gris 0.9', c: [volado(0.15, 0.85, 3.2, 6.3)] }], 0: ['ventana:naranja+1.2 x2', null, { z: 'P@piedra 0.9', al: '@gris 0.6' }],
  }),
  1033: casa(2, 'E@ocre', { 2: ['vr x2', 'vr | p+1.6', { z: 'J@rosado 0.8', ci: '@teja 0.3' }] }),
  972: casa(2, 'L@lrosa', { 2: ['vr x3', 'v | c | v', { z: 'E@crema 0.8' }] }, 'E@beige'),
  907: casa(2, 'E@naranja', { 4: ['v+cerco=blanca | b+cerco=blanca | v+cerco=blanca', 'v+cerco=blanca | c+cerco=blanca | v+cerco=blanca', { z: 'E@granate 0.8' }] }),
  957: casa(2, 'E@blanco', { 1: ['b+cerco=@salmon x3', 'v+rejaCurva+cerco=@salmon | pm+cerco=@salmon | v+rejaCurva+cerco=@salmon', { z: 'E@salmon 0.8', p: [franja(2.85, 0.4, 'azulejo #c98a72')] }] }),
  754: casa(2, 'E@blanco', { 2: ['b x3', 'vm+1.9 | pm+1.2 | vm+1.9', { z: 'P@piedra 0.8', p: [pano(0.4, 0.6, 0, 2.8, 'P@piedra')] }] }),
  999: casa(2, 'E@blanco', { 3: ['v+nicho=0.3+margen=0.1 x3', 'v | p | v', { mb: 'A@crema' }] }),
  1141: casa(2, 'R@blanco', { 2: ['b | v+0.6*0.6 | b', 'v+1.5 | puerta:marronOscuro+1.1', { z: 'E@gris 0.7' }] }),
  945: casa(2, 'E@beige', { 2: ['vr x3', 'v | pm | cortina:@azul+1.8', { z: 'P@rosado 0.8', ci: '@teja 0.3' }] }),
  632: casa(1, 'E@blanco', { 6: [null, 'v+1.1*1.4+alza=1.9+reja+cerco=@lsalmon x3 | c | v+1.1*1.4+alza=1.9+reja+cerco=@lsalmon x3', { z: 'R@crema 0.9', ci: '@crema 0.4' }] }),
  // 67 y 69: la misma casa coral
  1157: casa(2, 'E@salmon', { 6: ['b', 'pn+reja', { z: 'J@claro 0.8', ad: [dentada(5.8, 5.6)] }] }),
  769: casa(2, 'E@salmon', { 2: ['b x2', 'vr | v+2+cuadricula | c', { z: 'J@claro 0.8', ad: [dentada(6.2, 7)] }] }),
  916: casa(2, 'E@crema', { 3: ['balcon:madera+3.2+baranda=balaustrada-crema | bd', 'gt | pm | vd+rejaCurva', { z: 'E@azul 0.8', ad: [dentada(6.2, 9)] }] }),
  1149: casa(2, 'E@amarillo', { 0: ['v', 'v | puerta:blanca+0.8'] }),
  // 79: tres plantas
  1064: casa(3, 'L@lrosa', { 6: ['vr | b | vr', 'v | pm+1.4 | v', { atico: 'vr | b | vr', z: 'E@blanco 0.8' }] }, 'E@beige'),
  837: casa(2, 'E@crema', { 3: ['b x3', 'v | pm+cerco=@claro | v', { z: 'J@beige 0.8' }] }),
  843: casa(2, 'E@crema', { 2: ['b x3', 'v+1.7 | pg | v+1.7', { z: 'J@rosado 0.8' }] }),
  714: casa(2, 'R@beige', { 2: ['vr+cerco=@lsalmon x4', 'c+1.4*2.4+arco=0.5 | v+cerco=@lsalmon x2 | pg+1.3', { ci: '@lsalmon 0.3', p: [pano(0.76, 0.96, 0, 2.8, 'S@rosado')] }] }),
  704: casa(2, 'P@roca', {
    3: ['b+cerco=@rosado x2 | v+cerco=@rosado x2', 'v+cerco=@rosado | pm+cerco=@rosado | v+cerco=@rosado x2', { z: 'E@crema 0.8' }],
    2: ['_:2 | ventana:roja+marco=roja+1*1.1+bajada=1+cerco=@rosado', 'v+cerco=@rosado | _:2', { z: 'J@crema 0.8' }],
  }, 'E@beige'),
  707: casa(2, 'LL@lcrema', { 3: ['vr x3', 'c | v x2', { z: 'R@gris 0.8' }], 4: ['_:3 | vm+cerco=blanca x2 | _:3', null, { z: 'R@gris 0.8' }] }, 'E@beige'),
  // 91: cuerpo central más alto
  968: casa(2, 'E@blanco', { 2: ['b+cerco=@gris | v+1.6+cerco=@gris | b+cerco=@gris', 'v+cerco=@gris | pm+cerco=@gris | v+cerco=@gris', { ci: '@gris 0.3', esquinas: '@gris', r: 'escalonado' }] }),
  // 93: comercio, ventanas bajas en arco
  664: casa(2, 'L@tostado', {
    2: ['v+1.8+cerco=@rojo x4', 'v+1.4*1.7+arco=0.4+alza=0.6+reja+cerco=@rojo x2 | pn+1.6 | v+1.4*1.7+arco=0.4+alza=0.6+reja+cerco=@rojo x2',
      { z: 'L@rojo 0.8', ad: [dentada(6.3, 16.6)], p: [pano(0.36, 0.64, 2.75, 3.25, 'E@antracita')] }],
  }, 'E@beige'),
  733: casa(2, 'E@perla', { 3: ['vg+0.8*1.8+alza=0.4 x4', 'vg+0.8*1.8+alza=0.5 x2 | puerta:grisOscuro+1.2 | vg+0.8*1.8+alza=0.5', { z: 'E@antracita 0.5', r: 'recto 0.5' }] }),
  926: casa(2, 'P@piedra', { 2: ['vr+cerco=@lsalmon | bd+baranda=barrotes-madera+cerco=@lsalmon | vr+cerco=@lsalmon', 'v+reja+cerco=@lsalmon | c+cerco=@lsalmon | v+reja+cerco=@lsalmon', { z: 'L@lsalmon 0.7' }] }, 'E@beige'),
  588: casa(2, 'E@amarillo', {
    9: ['b | vr | b | vr', 'v+contra=madera | p | v+contra=madera x2', { m: 'enfoscado #d8d39a' }], 1: [null, '_:2 | garaje:gris+3.2*2.6+chapa+cerco=roja | _:4', { co: 3.1, m: 'P@piedra' }],
  }),
  709: casa(2, 'L@lcrema', { 2: ['v | b | b | v', 'v | c | c | v+marco=marron', { z: 'R@granate 0.8' }] }, 'E@beige'),
  727: casa(2, 'P@piedra', { 7: ['vr+cerco=@salmon | b+cerco=@salmon | vr+cerco=@salmon', 'v+cerco=@salmon | pn+reja+cerco=@salmon | v+cerco=@salmon', { z: 'E@salmon 0.8' }] }, 'E@beige'),
  665: casa(2, 'E@crema', { 0: ['b x3', 'v | c | v', { z: 'E@rosado 0.8' }] }),
  935: casa(2, 'L@lrosa', { 3: ['vm x3', 'c | vm x2'] }, 'E@beige'),
  955: casa(2, 'E@blanco', { 2: ['v+cerco=@rosado | b+baranda=lamas-blanca+cerco=@rosado | v+cerco=@rosado', 'v+cerco=@rosado | c+cerco=@rosado | v+cerco=@rosado', { z: 'E@rosado 0.8' }] }),
  920: casa(2, 'E@crema', { 0: ['vm | bm | vm', 'vm | pn+reja | vm'] }),
  // 115 y 117: pareja simétrica
  1010: casa(2, 'L@lcrema', { 1: ['b | v x2', 'c | vr | gv'] }, 'E@beige'),
  981: casa(2, 'L@lcrema', { 2: ['v x2 | b', 'gv | vr | pm'] }, 'E@beige'),
  // ---------------------------------------------------------------- almacén de la esquina con Príncipe de Viana
  5: casa(1, 'E@crema', {
    1: [null, 'vd | _:4', { ad: [{ tipo: 'hiedra', x: 0.88, y: 1.6, ancho: 2, alto: 2.6, color: '#4f6b35' }], p: [pano(0.3, 0.6, 0, 1.2, 'E@ocre')] }], 3: {}, 4: [null, 'garaje:naranja+3*2.8+chapa'],
  }),
  // ---------------------------------------------------------------- acera sur (pares)
  24: casa(2, 'L@lrosa', { 1: ['b', 'garaje:blanca+3.2*3+paneles'], 3: ['b', 'pm+1.1'] }, 'E@beige'),
  343: casa(2, 'C@cal', { 2: [null, '_:0.5 | garaje:verde+2.7+vertical+arco=0.3 | _:1', { p: [pano(0.32, 0.5, 3.4, 4.4, 'E@ocre')] }] }),
  10: casa(2, 'C@cal', { 1: ['vd+cuadricula | bd | vd+cuadricula', 'vv | _:2 | puerta:granate+1.2 | _:3'] }),
  140: casa(2, 'L@lcrema', { 2: ['v x2', 'pg+1.3 | vd', { z: 'R@gris 0.8', al: 'madera 0.5' }] }, 'E@beige'),
  72: casa(2, 'L@lcrema', {
    2: ['b x2', 'gm | puerta:naranja+1.6 | gm', { co: 3.6, z: 'E@gris 0.8', al: '@gris 0.9', c: [volado(0.15, 0.85, 3.6, 7.6)], p: [pano(0.46, 0.54, 3.6, 7.6, 'E@madera')] }],
  }, 'E@beige'),
  184: casa(2, 'L@lcrema', {
    5: ['ventana:grisOscuro+marco=grisOscuro+4.6*1.1+hojas=4', 'garaje:gris+3.6*3+chapa', { co: 4, r: 'recto 0.4' }], 3: ['vg+1.6', 'pm', { co: 4, r: 'recto 0.4', c: [terraza(0.05, 0.95, 4, 7.2), porche(0.05, 0.95, 3.2)] }],
  }, 'E@beige'),
  174: casa(2, 'E@blanco', { 0: ['v+0.8*0.8+reja', 'garaje:negra+2.6+chapa | ventana:blanca+0.9+reja', { ci: '@teja 0.2' }] }),
  68: casa(2, 'E@blanco', { 2: ['vv+reja x2', '_:1 | gg | pg+0.9 | _:2'] }),
  114: casa(2, 'L@lcrema', { 3: ['ventana:granate+marco=granate+5.6*1.2+hojas=5+bajada=1', 'garaje:madera+2.6*2.7+arco=1.3+vertical | v+rejaCurva'] }, 'E@beige'),
  148: casa(2, 'C@cal', { 4: ['vv x2', 'puerta:marronOscuro+1.1 | garaje:negra+2.6+chapa', { z: 'E@gris 0.7' }] }),
  22: casa(2, 'L@lrosa', {
    3: ['v+3.2+hojas=4 | balcon:blanca+4+baranda=tubos-blanca', 'gm | pm | v', { co: 3.2, mb: 'P@piedra', c: [volado(0.03, 0.4, 3.2, 6.8), porche(0.4, 0.68)] }],
  }, 'E@beige'),
  20: casa(1, 'C@cal', { 5: [null, 'garaje:#7d93a3+3+chapa | vd+reja'], 1: [null, 'ventana:madera+1+alza=3.4+bajada=1', { m: 'C@ocre' }] }),
  58: casa(2, 'P@roca', {
    2: ['b+cerco=@melocoton | v+cerco=@melocoton | b+cerco=@melocoton', 'v+0.9*1.8+alza=0.5+cerco=@melocoton | pm+cerco=@melocoton | v+0.9*1.8+alza=0.5+cerco=@melocoton x2',
      { z: 'J@beige 0.8', ad: [{ tipo: 'hiedra', x: 0.95, y: 2.6, ancho: 1.2, alto: 4.4, color: '#4f6b35' }] }],
  }, 'E@beige'),
  494: casa(2, 'L@lrosa', { 0: ['ojo:blanca+1.1', 'garaje:gris+4.5*2.7+chapa', { co: 3.2, c: [terraza(0.03, 0.97, 3.2, 6.6, 'barrotes negra', 2)] }], 1: {} }),
  479: casa(2, 'L@lrosa', {
    1: ['vd+2.2+hojas=3 | puerta:madera+1.2', 'pm+1.4 | pm', { co: 3.2, c: [terraza(0.52, 0.97, 3.2, 6.2, 'barrotes blanca'), { ...porche(0.04, 0.48), baranda: 'barrotes blanca' }, porche(0.52, 0.97)] }],
  }, 'E@beige'),
  137: casa(2, 'C@cal', { 5: ['ventana:verde+0.9', 'ventana:madera+1.1+reja', { z: 'E@gris 0.6' }], 1: ['v+marco=roja', 'v+reja', { m: 'E@blanco', mb: 'E@amarillo', z: 'E@granate 0.8' }] }),
  // 18: tres plantas, miradores blancos
  149: casa(3, 'L@lsalmon', {
0: ['v+1.4 | puerta:blanca+1.6', 'v+0.8 x2 | pm', {
      atico: 'v+1.4 | puerta:blanca+1.6', co: 3.45, c: [terraza(0.5, 0.97, 3.45, 6.2, 'barrotes blanca'), terraza(0.5, 0.97, 6.9, 9.4, 'barrotes blanca'), { ...porche(0.04, 0.97), baranda: 'barrotes blanca' }],
    }],
    8: ['v+2+hojas=3', 'gb+2.4', { atico: 'v+2+hojas=3', co: 3.45, c: [volado(0.08, 0.92, 3.6, 6.2, 'E@blanco'), volado(0.08, 0.92, 6.9, 9.4, 'E@blanco')] }],
  }, 'E@beige'),
  85: casa(2, 'P@roca', { 5: { p: [pano(0.08, 0.5, 3, 3.6, 'E@antracita')] }, 3: ['v+moldura', 'v+reja', { m: 'R@claro', z: 'P@roca 0.8', p: [franja(2.8, 0.25, 'E@blanco')] }] }, 'E@beige'),
  // 14: dos mitades
  511: casa(2, 'L@tostado', { 2: ['v', 'w', { p: [pano(0, 0.1, 0, 3.4, 'A@marron')] }] }, 'E@beige'),
  158: casa(2, 'L@tostado', { 7: ['v+1.9', 'garaje:madera+2.6+paneles', { p: [pano(0.9, 1, 0, 3.4, 'A@marron')] }], 5: ['v+cerco=negra', null, { m: 'LL@tostado' }] }, 'E@beige'),
  13: casa(2, 'L@tostado', {
    2: ['v+1.4 x3', 'pm | v | garaje:#8fa3b3+3.2*3.2+chapa', { co: 3.8, mb: 'E@crema', z: 'P@piedra 0.8', c: [volado(0.1, 0.9, 3.8, 7.8)] }], 0: ['vv | _:4', '_:2 | v+reja | _:2', { m: 'E@blanco' }],
  }, 'E@blanco'),
  57: casa(2, 'E@blanco', { 4: ['vv x2', 'garaje:grisOscuro+3+chapa'], 2: ['balcon:blanca+1.1+baranda=barrotes-roja', null, { m: 'R@blanco', z: 'E@granate 0.8', ci: '@granate 0.25' }], 6: [null, 'v+reja', { m: 'R@blanco', z: 'E@granate 0.8', ci: '@granate 0.25' }] }),
  80: casa(2, 'E@melocoton', { 1: [null, '_:1 | gg | _:2', { p: [pano(0.15, 0.28, 3.4, 4.5, 'E@rosado'), pano(0.65, 0.78, 3.4, 4.5, 'E@rosado')] }], 7: { m: 'E@ocre', p: [pano(0.2, 0.5, 0.4, 2.2, 'E@beige')] } }),
  283: casa(2, 'E@blanco', { 5: ['vr x2', 'vr | puerta:granate+1.1', { z: 'P@roca 0.8' }], 0: { z: 'P@roca 0.8' } }),
  // 4: ladrillo rojo con portón de madera y logia, la entrada metida y la torre de tres plantas en la esquina con
  // Bardenas Reales. De la foto de Rubén (pizarra «Calles»), ajustada a la planta del Catastro
  218: casa(2, 'L@rojo', {
    3: [
      enSitio(8.22, [[2.75, 0.55, 'vd+*1.6+alza=0.45'], [3.4, 0.55, 'vd+*1.6+alza=0.45'], [4.45, 0.55, 'vd+*1.6+alza=0.45'], [5.1, 0.55, 'vd+*1.6+alza=0.45'], [6.55, 0.4, 'vd+*1.5+alza=0.55'], [7.1, 0.4, 'vd+*1.5+alza=0.55']]),
      enSitio(8.22, [[0.3, 2.2, 'gt'], [2.75, 0.55, 'vd+*1.25+alza=1'], [3.4, 0.55, 'vd+*1.25+alza=1'], [4.45, 0.55, 'vd+*1.25+alza=1'], [5.1, 0.55, 'vd+*1.25+alza=1'], [6.35, 0.9, 'puerta:blanca+nicho=1+margen=0.35']]),
      { co: 3.2, z: 'E@gris 0.35', c: [{ ...terraza(0.03, 0.29, 3.3, 5.4), fondo: 1.4 }] },
    ],
    1: ['vd+0.55*1.4+alza=0.5 x3', 'vd+2*1.4+alza=0.9+hojas=3', { plantas: 3, atico: '_:0.6 | vd+0.75*1.4+alza=0.5', m: TORRE_RC4, z: 'E@gris 0.55', r: 'recto 0.5' }],
    0: ['vd+0.8*1.4+alza=0.5 | _:3.6', 'vd+0.8*1.4+alza=0.9 | _:3.6', { plantas: 3, m: TORRE_RC4, z: 'E@gris 0.55' }],
    2: { m: 'L@rojo' },
  }, 'E@claro'),
  // Encalada, esquina con Bardenas; por delante, 3 de San Roque
  25: casa(2, 'C@cal', { 7: ['vv x2', 'pg'], 1: ['vv x2', null], 0: {}, 2: {}, 5: ['v+cerco=blanca x2', 'v+cerco=blanca | p+cerco=blanca | v+cerco=blanca', { m: 'E@melocoton' }] }),
  // Peluquería Isabel: la casa suelta entre la NA-126 y San Roque. De dos fotos de Rubén (2026-12-20): el frente
  // al oeste y el lado de San Roque. La cara de la NA-126 no se ve en ellas: solo lleva lo que da la vuelta (zócalo,
  // cornisas y la ventana de la esquina) y unas ventanas a ojo
  126: casa(3, REVOCO, {
    4: [
      enSitio(4.83, [[1.1, 2.5, 'b+*2.15+alza=0.2+hojas=4+bajada=0+vuelo=0.45']]),
      enSitio(4.83, [[1.4, 0.42, 'v+*2.25+alza=0.3+hojas=1+bajada=0'], [1.95, 1.25, 'v+*1.6+alza=0.95+hojas=1+bajada=0']]),
      { atico: enSitio(4.83, [[0.32, 0.62, V3], [3.9, 0.62, V3]]), ...ISABEL,
        p: [pano(0.22, 0.735, 0, 3.05, RECERCADO), pano(0.29, 0.66, 0, 0.95, 'E@blanco'), pano(0.17, 0.8, 3.3, 5.95, RECERCADO), ...ESQUINA(4.84, 0), ...ESQUINA(4.84, 1)],
        c: [...CORNISAS, volado(0.28, 0.67, 0, 0.3, 'E@claro', -0.25)] },
    ],
    3: [
      enSitio(10.1, [[4.4, 0.85, 'v+*2+alza=0.3+hojas=1+bajada=0'], [6.4, 0.85, 'v+*2+alza=0.3+hojas=1+bajada=0']]),
      enSitio(10.1, [[1, 0.85, 'v+*1.6+alza=1+hojas=1+bajada=0'], [2.5, 0.85, 'v+*1.6+alza=1+hojas=1+bajada=0'], [4.75, 1, 'puerta:blanca+*2.4'], [6.75, 1, 'v+*1.6+alza=1+hojas=1+bajada=0']]),
      { atico: enSitio(10.1, [[0.32, 0.62, V3], [4.1, 0.8, 'v+*1.1+alza=0.8+hojas=1+bajada=0'], [6.4, 0.85, 'b+*2+hojas=1+bajada=0+vuelo=0.45']]), ...ISABEL,
        p: ESQUINA(10.1, 0), c: CORNISAS },
    ],
    5: [
      enSitio(6.18, [[1, 0.85, 'v+*1.4+alza=0.8+bajada=0'], [3.4, 0.85, 'v+*1.4+alza=0.8+bajada=0']]),
      enSitio(6.18, [[1, 0.85, 'v+*1.6+alza=1+hojas=1+bajada=0'], [3.4, 0.85, 'v+*1.6+alza=1+hojas=1+bajada=0']]),
      { atico: enSitio(6.18, [[1.6, 0.8, 'v+*1.1+alza=0.8+hojas=1+bajada=0'], [5.24, 0.62, V3]]), ...ISABEL, p: ESQUINA(6.18, 1), c: CORNISAS },
    ],
    9: ['v+0.9*1.4+alza=0.8+bajada=0 x3', 'v+0.9*1.4+alza=1+bajada=0 x3', { atico: 'v+0.9*1.2+alza=0.7+bajada=0 x3', ...ISABEL, c: CORNISAS }],
    11: { ...ISABEL, c: CORNISAS },
  }),
  // Trasera crema; por delante, 1 de San Roque
  110: casa(2, 'E@crema', {
    0: ['v+cerco=@granate x2', 'v+cerco=@granate', { z: 'E@granate 0.7' }], 4: ['v+cerco=@granate', 'pg+cerco=@granate', { z: 'E@granate 0.7' }],
    2: ['v | b | v', 'w | p | w', { m: 'R@blanco', z: 'LV@lsalmon 0.8', ad: [dentada(5.1, 10.6)] }],
  }),
};
