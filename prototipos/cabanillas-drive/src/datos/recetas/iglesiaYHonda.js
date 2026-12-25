// Calles Iglesia y Honda (PLAN_FACHADAS, fase 5): comparten muchas casas, cada una con sus dos caras.
// De la hoja de fachadas, sin medir (nivel B).
import { casa, franja, pano, terraza, volado } from './atajos.js';

export const IGLESIA_Y_HONDA = {
  // ---------------------------------------------------------------- Iglesia
  31: casa(2, 'LL@lcrema', {
    3: ['balcon:marron+1.4+baranda=lamas-gris x4', 'v+2.2+rejaCurva | c | garaje:marron+3+paneles', { co: 3.4, p: [pano(0.05, 0.45, 6.2, 6.9, 'azulejo #7d3a30'), pano(0.55, 0.95, 6.2, 6.9, 'azulejo #7d3a30')] }],
    2: ['vm', 'v'], 1: ['vm x2', 'vm', { z: 'R@gris 0.9' }],
  }, 'E@beige'),
  // Costado en la calle Honda
  145: casa(1, 'E@rosado', { 5: [null, 'v+rejaCurva | puerta:gris+1.2', { m: 'E@rosado' }], 6: { m: 'E@crema' } }),
  274: casa(2, 'E@crema', { 4: ['b+cuadricula', 'puerta:marron+1.1+cerco=@lsalmon | v+0.9+cuadricula'] }),
  52: casa(2, 'enfoscado #3f6fb0', { 5: ['b+rejaCurva | v+cerco=blanca', 'v+cerco=blanca | p+cerco=blanca'], 6: ['v+cerco=blanca', 'v+cerco=blanca'] }),
  339: casa(2, 'E@blanco', { 0: ['balcon:blanca+1.2+baranda=barrotes-blanca | v', 'v+reja | p | v+reja', { mb: 'J@gris' }] }),
  // 7: vigas vistas
  244: casa(2, 'E@crema', { 2: ['ventana:madera+1.1+contra=madera', 'pm+1.2', { co: 3.3, mb: 'P@ocre', p: [franja(3.3, 0.22, 'E@madera'), franja(6.1, 0.2, 'E@madera'), pano(0.02, 0.07, 3.3, 6.3, 'E@madera'), pano(0.93, 0.98, 3.3, 6.3, 'E@madera')] }], 4: ['ventana:madera+0.9+contra=madera', null, { co: 3.3, mb: 'P@ocre', p: [franja(3.3, 0.22, 'E@madera')] }] }),
  209: casa(3, 'enfoscado #f0e2da', { 3: ['balcon:blanca+1.4+baranda=lamas-gris+cerco=@granate x2', 'gb | puerta:marron+1.1+cerco=@granate', { atico: 'v+cerco=@granate x2', co: 3.6, z: 'E@granate 0.8' }] }),
  223: casa(2, 'R@blanco', { 2: ['v x2', 'v+cerco=@gris | p+cerco=@gris', { z: 'J@gris 0.8' }] }),
  125: casa(2, 'enfoscado #d8d39a', { 5: ['b x2', 'pm | v+reja | pm'] }),
  238: casa(2, 'L@lcrema', { 9: ['v+1.6', 'garaje:marron+2.6+paneles', { co: 3.3, mb: 'P@piedra', al: '@teja 0.5', c: [volado(0.03, 0.97, 3.3, 6.9)] }], 1: ['v', 'v', { co: 3.3, mb: 'P@piedra', al: '@teja 0.5' }] }, 'E@beige'),
  439: casa(2, 'E@ocre', { 4: ['vv', 'garaje:negra+2.8+lamas', { z: 'P@parda 0.9' }], 0: ['vd', 'pm', { z: 'P@parda 0.9' }], 3: { z: 'P@parda 0.9' } }),
  23: casa(2, 'E@amarillo', {
    11: ['b+cuadricula x2 | _:4', 'v | c+nicho=0.6+margen=0.2 | _:0.6 | garaje:grisOscuro+3+chapa | _:0.6', { p: [pano(0.55, 1, 0, 6, 'E@claro')] }], 12: {}, 3: {},
  }),
  113: casa(2, 'C@cal', { 4: ['balcon:madera+2.2+cuadricula | vd', 'vd | cortina:negra+1.1 | vd'], 5: {} }),
  71: casa(2, 'L@lcrema', {
    1: ['v+2+hojas=3', 'garaje:gris+3.2*2.8+chapa', { co: 3.8, c: [volado(0, 1, 3.8, 7.6, 'E@claro')] }], 3: ['v', 'v', { co: 3.8 }], 7: ['v', 'pm', { co: 3.8, c: [volado(0, 0.95, 3.8, 7.6, 'E@claro')] }],
  }, 'E@beige'),
  91: casa(2, 'E@crema', {
    2: ['ventana:granate+1.4', 'garaje:granate+2.8+lamas', { mb: 'J@rosado' }], 0: ['ventana:granate+1.1', 'c', { mb: 'J@rosado' }], 10: ['ventana:granate+1.4 x2', 'v x2', { mb: 'J@rosado' }],
  }),
  141: casa(2, 'A@gris', { 1: ['v+1.8 x3', 'v+1.8 | p+1.2 | v+1.8'], 3: ['v', 'v'], 5: ['v+1.8', 'v+1.8'] }, 'E@claro'),
  74: casa(1, 'R@blanco', {
    3: [null, 'v x2 | pm | v', { z: 'V@lsalmon 0.8', esquinas: '@lsalmon', al: '@blanco 0.7', ad: [{ tipo: 'hiedra', x: 0.2, y: 2.6, ancho: 2.6, alto: 2, color: '#4f6b35' }] }], 2: [null, 'v+1.6', { z: 'V@lsalmon 0.8', esquinas: '@lsalmon', al: '@blanco 0.7' }],
  }),
  200: casa(2, 'C@cal', { 3: ['v+0.9*0.9+cerco=blanca x3', 'v+cerco=blanca | garaje:madera+2.8+vertical+cerco=blanca | v+cerco=blanca'] }),
  353: casa(1, 'E@claro', { 1: [null, 'garaje:beige+2.8*2.3+paneles | _:1'], 2: {}, 3: {} }),
  34: casa(2, 'L@lsalmon', { 8: ['v+1.6 x3', '_:1 | garaje:gris+3+chapa | _:1 | vd+1.6+bajada=1 | _:0.5', { co: 3.5, mb: 'E@claro', c: [volado(0.03, 0.97, 3.5, 7)] }] }, 'E@beige'),
  176: casa(1, 'E@beige', { 6: [null, '_:2 | gg | _:2', { p: [pano(0.1, 0.3, 0.6, 2.4, 'E@claro')] }], 3: {} }),
  435: casa(1, 'E@beige', { 3: {} }),
  73: casa(2, 'L@lcrema', { 2: ['v+1.6 | v+1 | v+1.6 | v', 'garaje:marron+3+paneles | v | c | v', { co: 3.8, z: 'P@parda 0.8', c: [volado(0.05, 0.6, 3.8, 7.8)], p: [pano(0.66, 0.78, 0.8, 7.8, 'E@teja')] }] }, 'E@beige'),
  // 4: tres huellas con balcón corrido y persianas azules
  350: casa(2, 'L@lsalmon', { 1: ['balcon:@azul+1.3+baranda=lamas-negra x3', 'ventana:@azul+1.2 | puerta:@azul+1.1', { co: 3.3 }] }, 'E@beige'),
  442: casa(3, 'L@lsalmon', { 2: ['ventana:@azul+1.1', 'ventana:@azul+1', { atico: 'ventana:@azul+1.1' }], 6: ['balcon:@azul+1.3+baranda=lamas-negra', 'puerta:@azul+1.1', { atico: 'balcon:@azul+1.3+baranda=lamas-negra', co: 3.3 }] }, 'E@beige'),
  185: casa(2, 'L@lsalmon', { 2: ['balcon:@azul+1.3+baranda=lamas-negra x4', 'ventana:@azul+1.2 | puerta:@azul+1.1 | ventana:@azul+1.2 x2', { co: 3.3 }] }, 'E@beige'),
  333: casa(2, 'S@ocre', { 3: ['v', 'v+reja'] }, 'E@beige'),
  127: casa(2, 'E@rosado', {
    7: ['v x3', 'v+rejaCurva | pm | v+rejaCurva', { mb: 'sillar #cfae78', p: [franja(4, 0.25, 'L@lsalmon')] }], 6: ['v x3', 'v+rejaCurva x2', { mb: 'sillar #cfae78', p: [franja(4, 0.25, 'L@lsalmon')] }],
    5: { m: 'B@beige', z: 'R@oscuro 0.9' },
  }),
  457: casa(1, 'C@cal', { 1: { ci: '@teja 0.2' }, 0: { ci: '@teja 0.2' } }),
  35: casa(3, 'E@naranja', { 3: ['v+0.8*0.9 x4', 'pg | v+0.8*0.9 x2 | pg', { atico: 'v+0.8*0.9 x4', z: 'E@teja 0.8', ci: '@teja 0.3' }], 2: ['v+0.8*0.9 x4', 'v+0.8*0.9 x3', { atico: 'v+0.8*0.9 x4', z: 'E@teja 0.8', ci: '@teja 0.3' }] }),
  54: casa(2, 'R@blanco', { 5: ['v x4', 'v+reja | pn+1.2+reja | v+reja x2', { z: 'E@gris 0.8' }], 2: { z: 'E@gris 0.8' } }),
  132: casa(2, 'R@blanco', { 3: ['v x2', 'v | pm+nicho=0.8+margen=0.3', { z: 'E@gris 0.8' }], 0: { z: 'E@gris 0.8' }, 5: ['vr', 'v+cuadricula+marco=roja', { m: 'E@claro', mb: 'E@marron' }] }),
  177: casa(2, 'R@rosa', { 2: ['v+cerco=@granate', 'v+0.9+rejaCurva+cerco=@granate | pg+1', { mb: 'C@ocre', z: 'E@granate 0.8' }], 10: ['v', 'gm', { m: 'E@crema' }] }),
  29: casa(2, 'E@ocre', {
    6: ['v+cerco=blanca x3', 'v+cerco=blanca | pm+cerco=blanca | v+cerco=blanca', { z: 'C@claro 0.8' }], 1: {}, 11: {},
    2: ['b | v', 'gb+cerco=gris', { m: 'E@crema', mb: 'L@lcrema' }], 10: ['v | b', 'v | pm', { m: 'E@crema', mb: 'L@lcrema' }],
  }),
  // ---------------------------------------------------------------- Honda
  280: casa(1, 'B@beige', { 3: { z: 'R@oscuro 0.9', p: [pano(0, 1, 5.6, 6.9, 'E@madera')] }, 11: { z: 'R@oscuro 0.9', p: [pano(0, 1, 5.6, 7, 'E@madera')] }, 4: { z: 'R@oscuro 0.9' } }),
  302: casa(1, 'E@claro', { 3: [null, 'v+rejaCurva | _:2 | puerta:madera+1.2*2.3+arco=0.2', { p: [pano(0.6, 1, 0, 3, 'L@lcrema')] }] }),
  276: casa(1, 'C@cal', { 1: [null, 'v+rejaCurva | _:2 | puerta:negra+1*2 | _:3', { ad: [{ tipo: 'medallon', x: 0.75, y: 1.8, ancho: 0.9, alto: 0.9, color: '#cfc3a4' }] }] }),
  69: casa(2, 'L@rojo', { 1: ['v+moldura x4', 'gb+3+moldura | puerta:madera+1.9+moldura+nicho=0.8+margen=0.3 | v+moldura', { co: 4.4 }] }, 'E@beige'),
  213: casa(1, 'E@naranja', { 4: [null, '_:2 | pg+1.2 | _:3'] }),
  194: casa(1, 'E@amarillo', { 7: [null, 'v+reja+cerco=@ocre | pm+reja+cerco=@ocre | v+reja+cerco=@ocre x2', { ci: '@teja 0.2' }] }),
  245: casa(2, 'enfoscado #3f6fb0', { 1: ['puerta:blanca+1.2 x2', 'v+baranda=barrotes-blanca | p | v+baranda=barrotes-blanca', { co: 4, c: [terraza(0.05, 0.42, 4, 7.2, 'balaustrada blanca', 0.9), terraza(0.58, 0.95, 4, 7.2, 'balaustrada blanca', 0.9)] }], 0: ['v x2', null] }),
  359: casa(2, 'L@tostado', { 2: ['v x2', 'v | pm', { ci: '@teja 0.2' }] }, 'E@beige'),
  181: casa(2, 'R@beige', { 3: ['v+cerco=blanca x4', 'v+rejaCurva+cerco=blanca | pn+1.4+reja+cerco=blanca | v+rejaCurva+cerco=blanca x2', { p: [franja(3.9, 0.35, 'R@blanco'), pano(0, 0.04, 0, 8, 'R@blanco'), pano(0.96, 1, 0, 8, 'R@blanco')] }] }),
  265: casa(2, 'P@roca', { 3: ['vr+nicho=0.3+margen=0.05+cerco=blanca x3', 'v+cerco=blanca | pn+reja+cerco=blanca | v+cerco=blanca'] }, 'E@beige'),
  222: casa(2, 'enfoscado #b5443a', { 3: ['b x3', 'gb | c | v', { z: 'J@beige 0.8' }], 2: { z: 'J@beige 0.8' } }),
  // 16 y 18: obra parada, con la estructura a la vista
  190: casa(2, 'L@naranja', {
    3: ['ventana:negra+marco=gris+1.6*1.6+bajada=0+hojas=1 x4', 'ventana:negra+marco=gris+2.4*2.4+alza=0+bajada=0+hojas=1 x3', { p: [franja(3.5, 0.35, 'E@gris'), ...[0, 0.325, 0.65, 0.975].map((d) => pano(d, d + 0.025, 0, 7.2, 'E@gris'))] }],
    2: ['ventana:negra+marco=gris+1.6*1.6+bajada=0+hojas=1', null, { p: [franja(3.5, 0.35, 'E@gris')] }],
  }, 'L@naranja'),
  264: casa(2, 'E@blanco', { 3: ['ventana:madera+1.1+contra=madera+cerco=@oscuro x2', 'pm+cerco=@oscuro | ventana:madera+1.1+contra=madera+cerco=@oscuro', { esquinas: '@gris' }] }),
  191: casa(2, 'E@blanco', { 7: ['bd+cerco=@oscuro+cuadricula | ventana:madera+1.1+contra=madera+cerco=@oscuro', 'ventana:madera+1.1+contra=madera+cerco=@oscuro | pm+cerco=@oscuro', { esquinas: '@gris' }] }),
  253: casa(2, 'L@lcrema', { 8: ['b+1.4+cuadricula', 'garaje:verde+3+chapa', { mb: 'R@beige' }], 7: { mb: 'R@beige' } }, 'E@beige'),
  59: casa(3, 'S@rosa', { 3: ['b+rejaCurva x3', 'v+reja | pm+1.4*2.5 | v+reja', { atico: 'b+rejaCurva x3' }] }, 'E@rosa'),
  179: casa(2, 'R@rosado', { 5: ['v+cerco=blanca x3', 'v+cerco=blanca | pm+1.2+cerco=blanca | v+cerco=blanca'] }),
  130: casa(2, 'R@rosado', { 2: ['balcon:naranja+1.1+baranda=barrotes-blanca x2', 'ventana:naranja+1.2 | pm | ventana:naranja+1.2'], 1: ['_:1 | vd x2 | _:1', null] }),
};
