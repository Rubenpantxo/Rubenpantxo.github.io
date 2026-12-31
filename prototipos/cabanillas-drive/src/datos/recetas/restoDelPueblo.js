// Canal, San Francisco Javier, Bardenas Reales, carretera, Bécquer, las Granjas, Príncipe de Viana, el Saco, Fragua, las plazas
// y Jai Alai: lo que faltaba (PLAN_FACHADAS, fase 5). De la hoja de fachadas, sin medir (nivel B).
import { enSitio, casa, franja, pano, porche, terraza, volado } from './atajos.js';

const CERRADA = 'ventana:#b39c80+marco=#cfc5ae+bajada=1';
const BLANCA = 'ventana:blanca+cerco=blanca';

export const RESTO_DEL_PUEBLO = {
  // ---------------------------------------------------------------- calle del Canal
  164: casa(2, 'L@lrosa', {
    7: ['v x3', 'v | gb | v'], 8: { m: 'E@beige', z: 'R@gris 0.9' }, 10: ['puerta:blanca+1.2', null, { m: 'E@beige', z: 'R@gris 0.9', c: [terraza(0.05, 0.95, 4.2, 7.2)] }],
    11: { m: 'E@beige', z: 'R@gris 0.9' }, 12: { m: 'E@beige', z: 'R@gris 0.9' },
  }, 'E@beige'),
  382: casa(1, 'R@roca', { 3: [null, 'vv+alza=3', { ad: [{ tipo: 'hiedra', x: 0.4, y: 1, ancho: 3.4, alto: 1.8, color: '#4f6b35' }] }] }),
  2: casa(2, 'E@beige', { 12: ['v+2.4+hojas=3 | v | _:0.5 | vg x3', 'garaje:beige+2.8+chapa | v | _:3 | vg', { r: 'recto 0.3', remateBaranda: 'barrotes gris', p: [pano(0.6, 1, 0, 7.4, 'E@gris')] }] }),
  297: casa(3, 'C@crema', { 4: ['v+baranda=barrotes-negra x2', 'vv | pm', { z: 'E@gris 1', atico: 'v+baranda=barrotes-negra x2' }] }),
  506: casa(3, 'C@crema', { 2: ['v+baranda=barrotes-negra', 'pm', { z: 'E@gris 1', atico: 'v+baranda=barrotes-negra' }] }),
  192: casa(1, 'placas #a9a69d', { 1: { ad: [{ tipo: 'celosia', x: 0.5, y: 7.3, ancho: 13.6, alto: 0.7, color: '@lsalmon' }] }, 0: {} }),
  231: casa(3, 'R@blanco', { 4: ['v+2.2+marco=marron+hojas=3 | v', 'v+reja | pm | vm', { atico: 'b | vm+2', p: [pano(0.55, 0.95, 3.2, 9.4, 'L@lcrema')] }] }),
  154: casa(2, 'C@ocre', { 9: ['vd', 'puerta:#8a5a3c+1.1 | _:2', { p: [pano(0.5, 0.95, 0.2, 2.4, 'E@claro')] }], 8: {} }),
  348: casa(1, 'P@parda', { 2: { p: [franja(0, 1, 'E@claro')] }, 1: { p: [franja(0, 0.9, 'E@claro')] } }),
  143: casa(1, 'C@cal', { 2: [null, '_:1 | pm | _:2'] }),
  428: casa(1, 'P@parda', { 2: {}, 3: {} }),
  336: casa(1, 'E@beige', { 1: { z: 'R@gris 0.9' }, 2: { z: 'R@gris 0.9' } }),
  299: casa(2, 'R@beige', { 0: ['v+1.6 | puerta:blanca+1.2', 'v x2', { co: 3.4, c: [terraza(0.45, 0.97, 3.4, 6.4)], p: [pano(0.42, 0.46, 3.4, 6.6, 'L@lcrema'), pano(0.95, 1, 3.4, 6.6, 'L@lcrema')] }] }),
  // 5 de la plaza de los Donantes; el costado, al Canal
  204: casa(3, 'LL@lcrema', { 2: ['b+cuadricula x3', 'v+2+rejaCurva | pn+reja', { atico: 'v+0.8*0.8 x3' }], 3: ['vd', null, { m: 'R@rosado' }] }, 'R@rosado'),
  258: casa(2, 'E@teja', { 3: ['b+cerco=crema x3', 'v+cerco=crema | pm+1.5+cerco=crema | v+cerco=crema', { z: 'P@parda 0.9' }] }),
  197: casa(1, 'E@crema', { 3: [null, 'c+cerco=#e3c25e | v+cerco=#e3c25e', { ci: '@teja 0.2' }] }),
  39: casa(1, 'R@claro', { 2: [null, 'pm+cerco=@lcrema | pm+cerco=@lcrema | _:1 | v | _:1', { ci: '@teja 0.2', p: [pano(0, 0.5, 0, 7.5, 'enfoscado #bdb6c4')] }], 1: {} }),
  103: casa(2, 'E@blanco', { 2: ['v x2', 'garaje:#c98f80+2.8+vertical x2'] }),
  // ---------------------------------------------------------------- San Francisco Javier
  1146: casa(2, 'E@blanco', { 2: ['_:3', 'w+2.4 | pg', { co: 3.1, mb: 'A@antracita', r: 'recto 0.3', remateBaranda: 'tubos negra', p: [pano(0.15, 0.85, 3.9, 4.5, 'E@claro')] }] }),
  1112: casa(1, 'V@lsalmon', { 1: [null, 'p | v+baranda=barrotes-blanca x2', { ci: '@teja 0.2' }] }),
  910: casa(2, 'V@rojo', { 3: ['v+1.4 x4', 'v+baranda=barrotes-blanca x2 | p | v+baranda=barrotes-blanca', { al: '@teja 0.4' }] }, 'E@beige'),
  // 86 y 84: pareja de piedra en hiladas
  807: casa(2, 'H@piedra', { 1: ['v+1.3 x3', 'p+1.2 | v', { co: 4.2, c: [porche(0.05, 0.95, 3.4)] }], 3: ['v', 'v'], 7: ['v', 'gb+2.4'] }),
  904: casa(2, 'H@piedra', { 6: ['v+1.3 x3 | _:1', 'v | p+1.6+nicho=1+margen=0.5 | v | gb'] }),
  953: casa(2, 'L@tostado', {
    6: ['puerta:blanca+1.4 | v+1.4', 'vd | pm+1.2', { co: 3.2, mb: 'P@piedra', c: [volado(0, 1, 3.2, 4.2, null, -0.8), porche(0.45, 0.95, 2.8, 1)] }], 4: ['v+2.2+hojas=3', 'vd+1.6', { co: 3.2, mb: 'P@piedra' }], 2: ['v', 'garaje:granate+2.4+chapa', { co: 3.2, mb: 'P@piedra' }],
  }, 'E@beige'),
  930: casa(1, 'E@rosa', { 5: [null, 'v+1.6*0.6+alza=2.1 x6', { p: [franja(1.5, 0.4, 'azulejo #6f9fc4')] }] }),
  1315: casa(2, 'E@ocre', { 3: ['v+cerco=@rosado | b+cerco=@rosado', 'v+reja+cerco=@rosado | cortina:@azul+1.1+cerco=@rosado', { ci: '@teja 0.3' }] }),
  1121: casa(2, 'E@melocoton', { 2: ['v+cerco=marron x3', 'v+cerco=marron | pm+cerco=marron | gg', { z: 'J@marron 0.8', ci: '@teja 0.3', c: [volado(0.38, 0.56, 2.6, 2.95, 'teja @teja', -0.7)] }] }),
  940: casa(2, 'E@blanco', { 1: ['v+1.6 x3', 'v+1.6 | gb+2.8 | p', { z: 'J@marron 0.8', ci: '@teja 0.3' }] }),
  // 52: esquina con Bardenas Reales
  1130: casa(2, 'E@blanco', { 3: ['vg x3', 'pm+cerco=@lsalmon | vd+2.2+hojas=3 | vg', { z: 'V@lsalmon 0.8' }], 2: ['vg', 'garaje:gris+2.6+chapa+cerco=@lsalmon', { z: 'V@lsalmon 0.8' }] }),
  763: casa(1, 'enfoscado #f0e2da', { 7: [null, 'gb+3 | v', { z: 'J@rosado 0.8' }], 1: [null, 'v', { z: 'J@rosado 0.8' }] }),
  620: casa(1, 'E@blanco', { 1: [null, 'vd+rejaCurva x2 | pm+nicho=0.9+margen=0.4 | vd+rejaCurva', { z: 'P@ocre 0.8' }], 9: [null, 'garaje:#c9a05a+2.4+chapa', { z: 'P@ocre 0.8' }] }),
  914: casa(1, 'P@crema', { 3: [null, 'gg+2.6 | v+1.6', { p: [pano(0, 0.45, 2.5, 3.4, 'E@blanco')], ci: '@teja 0.15' }], 1: { m: 'A@perla' } }),
  772: casa(1, 'E@crema', { 7: [null, 'v+1.4 x2 | gb+2.8', { z: 'P@tostado 0.8' }], 1: [null, 'v', { z: 'P@tostado 0.8' }] }),
  1055: casa(1, 'L@tostado', { 3: [null, 'v+baranda=barrotes-blanca | v+baranda=barrotes-blanca', { p: [pano(0.42, 0.58, 0, 3.6, 'E@teja')] }], 1: [null, '_:1 | garaje:blanca+2.8+chapa | _:1', { m: 'E@blanco' }] }, 'E@beige'),
  // ---------------------------------------------------------------- Bardenas Reales
  1420: casa(1, 'E@blanco', { 2: {}, 3: {}, 1: {} }),
  1750: casa(1, 'V@rojo', { 2: [null, 'garaje:madera+2.8+paneles', { r: 'recto 0.2', remateBaranda: 'barrotes negra' }] }, 'E@beige'),
  1039: casa(2, 'V@rojo', { 5: ['vd x3', 'pm+1.2 | vd', { al: 'madera 0.6', p: [franja(3.4, 0.35, 'E@rosa')] }], 7: ['vd x2', 'vd x2', { al: 'madera 0.6', p: [franja(3.4, 0.35, 'E@rosa')] }] }, 'E@beige'),
  277: casa(1, 'E@crema', { 2: { ci: '@teja 0.15' } }),
  1244: casa(1, 'E@blanco', { 3: [null, '_:0.6 | gb | _:0.6', { z: 'E@rosado 0.7' }] }),
  1245: casa(1, 'P@piedra', { 0: [null, 'v+1.4 | _:2', { z: 'J@beige 0.8', r: 'recto 0.2', remateBaranda: 'balaustrada crema' }] }),
  1266: casa(1, 'E@crema', { 2: [null, 'v | _:4', { p: [franja(3.3, 2.3, 'L@lsalmon')] }] }),
  // ---------------------------------------------------------------- carretera Tudela–Tauste
  932: casa(1, 'L@perla', { 4: [null, 'vm x2 | gg', { ci: '@teja 0.15' }] }, 'E@beige'),
  931: casa(1, 'L@tostado', { 2: [null, 'v+baranda=barrotes-blanca | c | v+baranda=barrotes-blanca | garaje:verde+2.6+chapa', { z: 'E@amarillo 0.7' }] }, 'E@beige'),
  725: casa(1, 'E@blanco', { 5: [null, 'v+1.4 | pn+cuadricula | v+1.4 x2', { z: 'E@gris 0.8', ci: '@teja 0.15' }] }),
  943: casa(1, 'E@gris', { 9: [null, 'vg+1.6*2+alza=0.1+bajada=0 | puerta:grisOscuro+1', { r: 'recto 0.3' }] }),
  263: casa(1, 'E@ocre', { 2: {} }), 460: casa(1, 'E@ocre', { 2: {}, 3: {} }), 119: casa(1, 'E@gris', { 9: {}, 5: {} }),
  323: casa(1, 'E@blanco', { 2: { p: [franja(0, 2, 'E@gris')] } }),
  // Con la foto de Rubén (2026-12-31); escaleras y barandillas, en casasCarretera.js
  89: casa(1, 'ladrilloLargo #d9b684', { 7: [null, enSitio(14.4, [[1.5, 1.3, `${CERRADA}+*1.3+alza=1.85`], [5.2, 1.2, 'puerta:#3b332c+*2.5+alza=0.95+cuadricula+cerco=#cfc5ae'], [8.45, 1.35, `${CERRADA}+*1.3+alza=1.85`], [11.7, 1.4, `${CERRADA}+*1.3+alza=1.85`]]),
    { r: 'recto 0.35', ci: '#d8cfb4 0.4', z: 'rugoso #96856f 0.9' }] }, 'E@beige'),
  // 6: una casa en dos huellas
  189: casa(1, 'enfoscado #b5aba6', { 1: [null, enSitio(8.1, [[1.0, 1.3, `${BLANCA}+*1.2+alza=2.55+bajada=1`], [4.1, 1.8, `${BLANCA}+*1.2+alza=2.55+bajada=0`], [6.85, 1.15, 'puerta:blanca+*2.55+alza=1.65']]), { z: 'P@piedra 1.55', ci: '@teja 0.15' }] }),
  182: casa(1, 'enfoscado #b5aba6', { 1: [null, enSitio(8.1, [[2.0, 1.85, `${BLANCA}+*1.2+alza=2.55+bajada=1`], [5.1, 1.8, `${BLANCA}+*1.2+alza=2.55+bajada=0.45`]]), { z: 'P@piedra 1.55', ci: '@teja 0.15' }] }),
  // ---------------------------------------------------------------- Gustavo Adolfo Bécquer
  1114: casa(2, 'enfoscado #b4bbb0', { 2: ['vv | _:3', '_:0.5 | garaje:blanca+3+chapa | _:0.5', { z: 'J@beige 0.8' }] }),
  1164: casa(1, 'P@piedra', { 1: [null, 'gb | _:4', { r: 'recto 0.2', remateBaranda: 'barrotes negra' }], 0: { r: 'recto 0.2', remateBaranda: 'barrotes negra' } }),
  1415: casa(1, 'E@crema', { 0: [null, 'v'], 5: {} }),
  1433: casa(1, 'C@ocre', { 2: {}, 3: {} }),
  651: casa(1, 'E@salmon', { 4: [null, 'garaje:blanca+3+chapa | v+1.4 | p | v+1.4 | _:1', { r: 'recto 0.2' }] }),
  // ---------------------------------------------------------------- las Granjas
  954: casa(1, 'P@parda', { 4: [null, '_:4 | gg | _:3', { ci: '@teja 0.2', p: [pano(0.5, 0.78, 0, 3.6, 'E@blanco')] }] }),
  1361: casa(1, 'P@parda', { 0: [null, 'garaje:#8a4a34+2.6+chapa'], 4: {}, 3: { p: [pano(0.3, 0.6, 0.4, 2.2, 'V@lsalmon')] } }),
  959: casa(1, 'P@parda', { 1: [null, 'garaje:gris+2.6*2.2+chapa | _:1', { ci: '@teja 0.2' }] }),
  686: casa(2, 'E@blanco', { 4: ['v x3', 'garaje:blanca+3*3+paneles | pm', { z: 'L@lrosa 0.8', ci: '@teja 0.3' }] }),
  1201: casa(1, 'P@parda', { 2: [null, '_:2 | garaje:blanca+2.8+chapa | _:1 | vv | _:1', { ci: '@teja 0.2' }], 1: { ci: '@teja 0.2' } }),
  593: casa(1, 'P@parda', { 0: [null, 'garaje:gris+3.4*3+chapa | ventana:negra+2.2*1.8+alza=1.2+bajada=0+reja x2'] }),
  689: casa(2, 'C@cal', { 0: ['vd x2', 'garaje:verde+2.8+chapa+cerco=verde x2'] }),
  // ---------------------------------------------------------------- Príncipe de Viana
  230: casa(1, 'E@crema', { 3: { z: 'E@granate 0.8' } }),
  266: casa(3, 'E@crema', { 0: ['b | v x2', 'v+reja | puerta:granate+1.1 | v+reja', { atico: 'v x3', z: 'E@granate 0.8' }] }),
  279: casa(2, 'E@melocoton', { 1: ['ventana:naranja+1.2 x3', 'ventana:naranja+1.2+reja+cerco=#c9b48c | c+cerco=#c9b48c | ventana:naranja+1.2+reja+cerco=#c9b48c'] }),
  234: casa(1, 'C@cal', { 3: {}, 2: {} }),
  65: casa(2, 'E@roca', { 2: ['vv | _:2', 'vd+reja | pm', { p: [pano(0, 1, 6.2, 7.2, 'L@rojo')] }] }),
  // ---------------------------------------------------------------- el Saco
  76: casa(2, 'E@blanco', { 0: ['v+cuadricula+moldura x4', 'v+cerco=blanca x2 | pm+cerco=blanca | v+cerco=blanca x2', { mb: 'P@parda', p: [franja(4.4, 0.25, 'V@lsalmon')] }] }),
  165: casa(1, 'P@parda', { 0: [null, '_:0.5 | ventana:negra+marco=granate+6*4+alza=0.02+bajada=0+hojas=2 | _:0.5', { p: [franja(6.4, 1.3, 'chapa @claro')] }] }),
  105: casa(2, 'E@teja', { 5: ['b+rejaCurva+cerco=blanca | v+cerco=blanca x2', 'v+cerco=blanca | c+cerco=blanca | v+cerco=blanca'] }),
  252: casa(1, 'C@cal', { 1: [null, '_:4 | pg | _:3', { ci: '@teja 0.2' }] }),
  146: casa(1, 'P@parda', { 3: [null, 'vd+0.8+reja x2'] }),
  316: casa(1, 'C@cal', { 3: [null, 'gg | vv', { p: [franja(0, 2.6, 'E@ocre')] }] }),
  // ---------------------------------------------------------------- Fragua
  82: casa(1, 'P@roca', { 0: {}, 3: {} }),
  112: casa(1, 'E@blanco', { 0: [null, '_:2 | garaje:verde+3+chapa | _:2', { p: [franja(2.8, 0.4, 'E@gris')] }] }),
  257: casa(1, 'C@cal', { 2: { p: [pano(0.15, 0.4, 0.8, 2.4, 'V@lsalmon'), pano(0.7, 0.85, 0, 1.2, 'V@lsalmon')] } }),
  278: casa(1, 'E@crema', { 5: {}, 6: {} }),
  198: casa(1, 'E@claro', { 3: [null, 'pg+1.2+cerco=blanca | v+reja+cerco=blanca | _:1', { ci: '@teja 0.2' }] }),
  243: casa(1, 'C@beige', { 1: [null, 'pm | v+1.4 | pm', { ci: '@teja 0.2' }] }),
  138: casa(1, 'E@beige', { 3: [null, 'pm | ventana:verde+1.2+reja | _:4', { ci: '@teja 0.2' }] }),
  // ---------------------------------------------------------------- plazas
  99: casa(2, 'L@lcrema', { 9: ['vg+2', 'v+1.7 | c'] }, 'E@beige'),
  111: casa(2, 'E@crema', { 4: ['b x3', 'v | c | v', { z: 'J@beige 0.8' }] }),
  255: casa(1, 'E@blanco', { 0: [null, '_:3 | v | p | v', { ci: '@teja 0.15' }] }),
  294: casa(1, 'L@tostado', { 3: [null, 'v+alza=1.4 | c+2.6 | v+alza=1.4', { z: 'E@rosado 0.9', ci: '@teja 0.2' }] }, 'E@beige'),
  87: casa(2, 'E@claro', { 4: {} }),
  228: casa(3, 'V@rojo', { 3: ['v+0.7*1.7+alza=0.5 x3', 'v+0.7*1.5+alza=0.6 | p | v+0.7*1.5+alza=0.6', { atico: 'v+0.7*1.7+alza=0.5 x3' }] }, 'E@beige'),
  139: casa(3, 'V@rojo', { 0: ['v+4.4*1.7+alza=0.5+hojas=5', 'p | v+1.6', { atico: 'puerta:blanca+1.4 | v+1.2', co: 3, c: [volado(0.1, 0.9, 3, 5.8, 'E@blanco', -0.7), terraza(0.1, 0.9, 5.9, 8.4, 'barrotes blanca', 1)] }] }, 'E@beige'),
  199: casa(3, 'E@ocre', { 2: ['vr x2', 'v+1.8+rejaCurva | puerta:marron+1.1', { atico: 'vv x2', z: 'E@azul 0.9' }] }),
  292: casa(3, 'E@salmon', { 5: ['v x2 | b', 'v+reja | pm | v+reja', { atico: 'v x3' }] }),
  171: casa(2, 'enfoscado #f0e2da', { 2: ['balcon:blanca+1.2+contra=madera+cuadricula x2', 'v+reja | puerta:negra+1.3*2.4+arco=0.25+reja | v+reja'] }),
  // ---------------------------------------------------------------- Jai Alai: pabellón de hormigón
  532: casa(1, 'placas #b3b2ac', { 5: { p: Array.from({ length: 5 }, (_, i) => franja(2.7 * (i + 1), 0.08, 'E@gris')) } }, 'placas #b3b2ac'),
  627: casa(1, 'placas #b3b2ac', { 2: [null, 'puerta:#3f6fa0+1.6*2.3 x2', { p: [franja(4.4, 1.6, 'E@antracita')] }] }, 'placas #b3b2ac'),
  // ---------------------------------------------------------------- cobertizos del Catastro que dan a la calle
  // Porche de la 84 de Caballeros, con tejadillo y cancela
  1749: casa(1, 'enfoscado #e3c39c', { 2: [null, 'puerta:negra+1.7*2.2+reja', { c: [porche(0.08, 0.92, 3.2, 1.5), volado(0, 1, 3.6, 4.2, 'teja @teja', -0.6)] }] }),
  // Ramón y Cajal: el portón de la casa encalada junto a la 18, y la tapia de piedra de la casa rural al otro lado
  391: casa(2, 'E@blanco', { 0: ['v+0.9 | _:1', '_:0.4 | gg | _:0.4', { z: 'E@gris 0.6' }] }),
  374: casa(2, 'P@roca', { 1: ['v+1.1*0.9+alza=0.9+reja | _:3', 'gb | _:2'] }),
};
