// Juan XXIII (PLAN_FACHADAS, fase 5), con las otras caras de sus casas. De la hoja de fachadas, sin medir (nivel B).
import { enSitio, casa, dentada, franja, pano, porche, terraza, volado } from './atajos.js';

export const JUAN_XXIII = {
  // ---------------------------------------------------------------- acera norte
  147: casa(2, 'LL@lrosa', {
    2: ['puerta:negra+1.6 | _:0.5', 'gt', { co: 3.1, c: [terraza(0.2, 0.8, 3.1, 6)], p: [pano(0.18, 0.82, 3.1, 6.2, 'E@blanco')] }],
    4: ['_:1 | v+2 | _:1', 'gt | _:3', { p: [pano(0.3, 0.7, 3.1, 6.4, 'E@blanco')] }],
  }, 'E@beige'),
  249: casa(2, 'LL@tostado', { 1: ['v+rejaCurva x2', 'v+rejaCurva | pm', { p: [pano(0.1, 0.42, 0.8, 6, 'R@granate'), franja(2.9, 0.3, 'LV@tostado')] }] }, 'E@beige'),
  269: casa(2, 'L@lrosa', { 2: [null, '_:1 | garaje:marron+3+paneles | _:1', { ad: [{ tipo: 'celosia', x: 0.5, y: 4.9, ancho: 3.4, alto: 2.4, color: '@lsalmon' }] }] }, 'E@beige'),
  66: casa(2, 'L@lsalmon', { 6: ['b x2', null] }, 'E@beige'),
  157: casa(2, 'L@lcrema', { 3: ['vg | vg | _:1', 'vg | pm | gg', { z: 'P@piedra 0.9', p: [pano(0.06, 0.26, 0.9, 6.5, 'E@blanco')] }] }, 'E@beige'),
  159: casa(2, 'R@crema', { 1: ['v x2', 'garaje:#a8553c+2.6+chapa | puerta:marron+1.1', { z: 'E@salmon 0.8' }] }),
  167: casa(2, 'E@crema', { 2: ['b x2', 'v+rejaCurva | pm | v+rejaCurva', { esquinas: '@salmon', p: [franja(2.9, 0.3, 'E@salmon'), franja(5.9, 0.3, 'E@salmon')] }] }),
  212: casa(2, 'E@amarillo', { 5: ['b', 'pn+1.6*2.4', { z: 'R@gris 0.8' }], 0: ['v+cerco=blanca', 'v+0.9+reja+cerco=blanca', { z: 'R@gris 0.8' }] }),
  250: casa(2, 'E@rosado', { 1: ['v+nicho=0.4+margen=0.1 x2', 'v | pm x2', { z: 'J@beige 0.8' }], 0: ['v+0.9+nicho=0.4+margen=0.1', 'v+1', { z: 'J@beige 0.8' }] }),
  // 77: esquina con el Saco
  49: casa(2, 'R@crema', { 3: ['balcon:madera+5 | vd', 'vd x2 | puerta:marron+1.1 | garaje:beige+2.8+chapa', { z: 'E@salmon 0.8' }], 0: { m: 'E@ocre', ci: '@teja 0.2' } }),
  // 79: piedra con recercados crema, esquina con Príncipe de Viana
  17: casa(2, 'P@roca', {
    3: ['balcon:verde+1.1+cerco=crema+bajada=1 x3', 'ventana:verde+1.1+cerco=crema x2 | pm+cerco=crema | ventana:verde+1.1+cerco=crema x2', { z: 'E@crema 0.8', al: 'madera 0.6' }], 2: { z: 'E@crema 0.8' },
  }, 'P@roca'),
  300: casa(2, 'E@beige', { 3: ['vd | _:1 | vd', 'v+cuadricula | pm | v+cuadricula', { z: 'R@gris 0.8' }] }),
  37: casa(2, 'E@beige', { 0: ['vd | balcon:madera+1.2+mensula | vd+reja', 'vd+reja | pg+2 | vd x2', { z: 'R@beige 0.8' }] }),
  465: casa(1, 'R@blanco', { 2: [null, 'v+reja+moldura'] }),
  282: casa(1, 'L@lrosa', { 6: [null, 'v+1.6+reja | c | v+reja', { r: 'recto 0.3', remateBaranda: 'barrotes blanca' }] }, 'E@beige'),
  // 21: esquina con La Vicera
  67: casa(2, 'L@lrosa', { 1: ['v+1.6+cuadricula x2', 'v | puerta:marron+1.2+nicho=0.9+margen=0.3'], 0: ['v+1.4+nicho=0.4+margen=0.05+cuadricula x3', 'v+1.4+nicho=0.4+margen=0.05 x3'] }, 'E@beige'),
  16: casa(2, 'E@crema', { 3: ['v | balcon:granate+1.2 | balcon:granate+1.2 | v', 'gb | pm | v | v', { esquinas: '#e6dcc0' }], 5: ['v', 'v', { esquinas: '#e6dcc0' }] }),
  175: casa(2, 'L@lrosa', { 5: ['v+1.6+nicho=0.6+margen=0.2+baranda=barrotes-negra | _:0.5', 'v | p+1.2+nicho=0.5+margen=0.2', { p: [pano(0.55, 0.9, 0, 2.6, 'E@blanco')] }] }, 'E@beige'),
  28: casa(1, 'L@lcrema', { 3: [null, 'puerta:marron+1.1 | ventana:madera+marco=madera+5*0.9+alza=1.6+hojas=6 | _:2'] }),
  155: casa(2, 'E@blanco', { 2: ['b x2', 'v | p', { mb: 'J@beige' }] }),
  172: casa(2, 'L@lcrema', { 2: ['v+2.2+baranda=barrotes-negra | v', 'v | pm+1.6'] }, 'E@beige'),
  // 33 y 35: iguales
  201: casa(2, 'R@beige', { 6: ['balcon:blanca+1.2+mensula+moldura', 'p+1.6+moldura'], 4: ['balcon:blanca+1+mensula+moldura', 'v+1+moldura'] }),
  173: casa(2, 'R@beige', { 2: ['balcon:blanca+1.2+mensula+moldura x2', 'v+moldura | p+1.6+moldura'] }),
  224: casa(1, 'P@cal', { 4: [null, '_:2 | pm | _:2', { z: 'E@claro 0.7', p: [pano(0.1, 0.25, 1, 2.2, 'V@lsalmon'), pano(0.62, 0.72, 0.7, 1.6, 'V@lsalmon')] }] }),
  // ---------------------------------------------------------------- acera sur
  // 32: esquina con Príncipe de Viana
  78: casa(2, 'E@blanco', { 1: ['vv | _:4', null, { p: [pano(0.82, 1, 0, 6.7, 'P@piedra')], ci: '@lsalmon 0.3' }], 2: ['vd | _:3', null, { m: 'E@crema' }] }),
  150: casa(1, 'P@parda', { 2: { p: [franja(0, 1.5, 'E@claro'), franja(3.5, 1.6, 'V@lsalmon')] }, 1: { p: [franja(0, 1.5, 'E@claro'), franja(3.5, 2.8, 'V@lsalmon')] } }),
  211: casa(1, 'E@claro', { 0: [null, 'garaje:gris+4*3+paneles | _:3', { r: 'recto 0.4', p: [franja(3.7, 0.4, 'E@gris')] }], 4: { r: 'recto 0.4', p: [franja(3.7, 0.4, 'E@gris')] } }),
  183: casa(2, 'E@blanco', { 3: ['vg+0.6*2+alza=0.3 | _:3', 'garaje:#8d7f92+3+paneles | puerta:grisOscuro+1.1', { r: 'recto 0.4', p: [], c: [volado(0.02, 0.98, 2.9, 3.25, 'E@claro', -0.9)] }] }),
  // Casa vieja de piedra en dos huellas
  347: casa(2, 'P@parda', { 2: [null, 'vd+cuadricula'] }),
  79: casa(2, 'P@parda', { 1: ['vv x2', null, { p: [pano(0, 1, 0, 1.8, 'E@beige')] }] }),
  291: casa(2, 'L@tostado', { 3: ['v x2', '_:1 | garaje:gris+3*2.2+chapa | _:1', { co: 2.6, mb: 'E@claro', c: [volado(0.02, 0.98, 2.6, 4.9)] }] }, 'E@beige'),
  // Trasera de piedra dorada; por delante, 21 de la calle Iglesia
  56: casa(2, 'P@ocre', {
    0: ['v+cerco=@lsalmon | _:1 | v+cerco=@lsalmon', '_:2 | v+cerco=@lsalmon', { p: [pano(0.55, 1, 0.8, 6.4, 'E@beige')] }], 1: {}, 2: ['v+cerco=@lsalmon x2', null],
    3: ['b x3', 'v | pm | v x2', { m: 'L@lrosa', z: 'P@ocre 1', al: 'madera 0.6' }],
  }, 'E@beige'),
  313: casa(1, 'P@piedra', { 1: {}, 2: {} }),
  161: casa(2, 'R@blanco', { 4: ['vd x3', 'vd | garaje:blanca+2.8+chapa | pm | vd', { z: 'P@tostado 0.8' }] }),
  203: casa(1, 'E@blanco', { 0: [null, 'gg x2', { z: 'A@marron 0.7', ci: '@teja 0.2' }], 1: { z: 'A@marron 0.7', ci: '@teja 0.2' } }),
  // 28: paños de ladrillo entre fachada beige
  90: casa(2, 'E@beige', {
    1: ['v+contra=marron', 'garaje:marron+3.6+paneles', { mb: 'A@beige', p: [pano(0.25, 0.75, 3.4, 6.9, 'L@lrosa')] }], 5: ['v+contra=marron', 'pm', { mb: 'A@beige', p: [pano(0.1, 0.9, 3.4, 6.9, 'L@lrosa')] }],
    6: ['v', 'v', { mb: 'A@beige' }], 2: { mb: 'A@beige' }, 7: { mb: 'A@beige' },
  }),
  321: casa(2, 'E@blanco', { 2: ['v', 'p'] }),
  27: casa(2, 'enfoscado #a9b5a2', { 3: ['v+nicho=0.3+margen=0.05 x3', 'gb | pm | v', { z: 'enfoscado #51654f 0.8', al: 'madera 0.6' }] }),
  // Esquina con Las Eras
  117: casa(2, 'LL@lrosa', {
    5: ['b+1.6 | v', 'garaje:gris+3.6+chapa | v', { co: 3.2, c: [volado(0.12, 0.5, 3.2, 4.3)], p: [franja(2.95, 0.25, 'LV@lrosa')] }], 0: ['v+nicho=0.4+margen=0.05 | _:2', 'v+nicho=0.4+margen=0.05 | _:2', { p: [franja(2.95, 0.25, 'LV@lrosa')] }],
  }, 'E@beige'),
  310: casa(2, 'E@beige', { 3: [null, 'garaje:#8a4a38+2.8+chapa'] }),
  288: casa(1, 'E@beige', { 1: {} }),
  248: casa(2, 'E@beige', { 5: ['vm', 'garaje:blanca+2.8+chapa'] }),
  93: casa(2, 'E@perla', { 9: ['v', 'puerta:marronOscuro+1.1', { z: 'J@oscuro 0.8' }], 5: ['v', 'v+rejaCurva | v', { z: 'J@oscuro 0.8' }] }),
  232: casa(1, 'enfoscado #a3b0ba', { 0: [null, 'pn+1.6*2.7'] }),
  124: casa(2, 'E@granate', { 3: ['v x2', 'garaje:blanca+5*2.8+paneles', { ci: '@crema 0.4' }], 2: { ci: '@crema 0.4' } }),
  // 2 de La Vicera
  131: casa(2, 'L@lrosa', {
    0: ['v+marco=beige x3', 'v x2 | v', { co: 3.2, z: 'E@crema 1.2', c: [volado(0, 0.3, 3.2, 6.6)] }], 3: ['b | v', 'vg | pm', { z: 'E@crema 1.2', p: [franja(2.9, 0.3, 'E@crema')] }],
  }, 'E@beige'),
  101: casa(2, 'C@beige', { 2: ['vv x2', 'pm | _:3'], 3: ['_:3 | ventana:verde+0.8', null, { m: 'C@cal' }], 0: ['vd x2', 'vd | pm', {}] }),
  206: casa(1, 'E@teja', { 0: [null, 'v+rejaCurva+cerco=blanca | pm | v+rejaCurva+cerco=blanca', { z: 'J@claro 0.7' }] }),
  70: casa(2, 'LL@lcrema', { 6: ['v+1.6 x3', 'garaje:gris+3.8*2.8+chapa | pm', { co: 3.5, mb: 'P@ocre', p: [franja(3.6, 0.9, 'azulejo #7a5a44')] }], 4: ['v', 'pm', { co: 3.5, mb: 'P@ocre' }] }, 'E@beige'),
  368: casa(1, 'C@claro', { 2: {}, 1: {} }),
  // Traseras de San Roque
  14: casa(2, 'E@ocre', {
    2: ['v | _:3', 'ventana:madera+1+reja | garaje:verde+2.6*2.2+chapa', { co: 2.6 }], 1: {},
    // Por San Roque (foto de Rubén, 2026-12-31): nave gris de recercados y zócalo verdes, y en el rincón la casa
    // crema con el portal de piedra
    8: [enSitio(13.78, [[3.6, 0.9, 'ventana:blanca+*1.35+alza=1.6+bajada=1+cerco=#56685a'], [8.6, 1.2, 'ventana:blanca+*1.4+alza=1.45+bajada=1+cerco=#56685a']]),
      enSitio(13.78, [[3.5, 1.1, 'puerta:madera+*2.15+alza=0.2+cerco=#56685a']]), { co: 3.2, m: 'rugoso #aaa196', z: 'rugoso #465247 1.45', p: [franja(1.45, 0.1, 'E@claro')] }],
    9: { co: 3.2, m: 'rugoso #aaa196', z: 'rugoso #465247 1.45' },
    11: ['ventana:madera+marco=madera+0.7*1.1+alza=1+bajada=0+cerco=#56685a', 'puerta:#2f5a40+0.95*2.2', { co: 3.2, m: 'enfoscado #d9cfb0', mb: 'sillar #d2b981' }],
    10: { co: 3.2, m: 'enfoscado #d9cfb0', mb: 'sillar #d2b981' }, 12: { co: 3.2, m: 'enfoscado #d9cfb0', mb: 'sillar #d2b981' },
    13: ['balcon:madera+marco=madera+1.2+bajada=0+cerco=#56685a+baranda=barrotes-negra', 'ventana:madera+marco=madera+1.7*1.2+alza=1+bajada=0+cerco=#56685a+reja', { co: 3.2, m: 'enfoscado #d9cfb0', z: 'enfoscado #7f8a72 0.75' }],
  }),
  18: casa(2, 'P@parda', {
    4: ['vd x4', 'pm+nicho=0.6+margen=0.2 | vd x3', { p: [pano(0, 0.55, 0, 2.8, 'E@beige')] }], 0: ['_:0.5 | balcon:blanca+1.5+bajada=0.6 | _:0.5 | v+0.9+rejaCurva', '_:0.6 | puerta:marron+1.1+alza=0.35+nicho=0.4+margen=0.05 | v+1.6+rejaCurva | _:0.4', { m: 'LL@cal', co: 3.2, p: [franja(3.1, 0.12, 'E@beige')] }],
  }, 'E@beige'),
  97: casa(2, 'P@parda', { 0: { p: [pano(0.2, 0.35, 1.5, 3.2, 'E@claro'), pano(0.6, 0.72, 3, 4.6, 'E@beige')] }, 3: {}, 2: ['ventana:madera+1+bajada=1 | _:3', '_:2 | gg', { m: 'C@cal' }] }),
  128: casa(2, 'C@beige', { 6: ['ventana:verde+1.1 | _:1', 'garaje:#5d86a8+2.8+chapa | pm', { p: [pano(0.6, 0.85, 0, 1.8, 'E@claro')] }], 7: {}, 1: {} }),
};
