// San Isidro (PLAN_FACHADAS, fase 5): solo las casas que no estaban ya hechas con fotos de Rubén (src/datos/casas*.js).
// De la hoja de fachadas, sin medir (nivel B).
import { casa, franja, pano, terraza, volado } from './atajos.js';

const tapia = (muro, lado, baja, otros = {}) => casa(1, muro, { [lado]: [null, baja, otros] });
const TEJA = { ci: '@teja 0.15' };

export const SAN_ISIDRO = {
  1372: casa(1, 'E@blanco', { 2: [null, 'ventana:verde+0.9*0.5+alza=2.6+bajada=1 | _:2 | puerta:verde+1 | puerta:gris+1', { r: 'recto 0.2' }], 3: {} }),
  548: casa(1, 'E@blanco', { 11: [null, 'v+1.4 | pg+1.8 | v+1.4', { c: [volado(0.2, 0.8, 2.6, 3.2, 'E@claro', -1)] }] }),
  921: casa(2, 'L@lrosa', {
    3: ['balcon:blanca+1.2+rejaCurva | v | v | balcon:blanca+1.2+rejaCurva', 'garaje:madera+2.6+paneles | pm | v+1.8*0.7+alza=1.6', { co: 3.4, c: [volado(0.3, 0.7, 3.4, 6.8)] }],
  }, 'E@beige'),
  1575: casa(1, 'E@blanco', { 6: [null, 'pm | v+1.4', { ci: '@oscuro 0.2', p: [pano(0.5, 0.95, 2.5, 3, 'E@ocre')] }] }),
  // ---------------------------------------------------------------- acera sur
  1283: casa(2, 'E@blanco', { 7: ['vg+1.8 x2 | vg+0.6*1.6+alza=0.6 x2', 'garaje:grisOscuro+2.6+lamas | pn | vg+0.6*1.6+alza=0.6', { r: 'recto 0.4', p: [franja(0.9, 0.06, 'E@gris'), franja(1.7, 0.06, 'E@gris'), franja(2.6, 0.06, 'E@gris')] }] }),
  1129: casa(2, 'E@blanco', { 3: [null, '_:2 | garaje:#8d9aa5+3.6*3+chapa | _:2'] }),
  961: casa(1, 'E@blanco', { 3: { p: [franja(0, 0.7, 'C@cal')] }, 2: [null, null, { p: [pano(0.25, 0.28, 0, 2.2, 'E@claro'), pano(0.5, 0.53, 0, 2.2, 'E@claro'), pano(0.75, 0.78, 0, 2.2, 'E@claro')] }] }),
  // 106: local «Colores», esquina con Las Eras
  812: casa(2, 'L@tostado', {
    4: ['balcon:blanca+4', 'ventana:grisOscuro+marco=grisOscuro+2.4*1.9+alza=0.4 | pg', { al: '@crema 0.7', p: [pano(0.1, 0.9, 2.7, 3.15, 'enfoscado #7fc4b8')] }], 2: ['v+1.6', 'v', { al: '@crema 0.7' }],
    5: ['v | vv | v+1.8', 'vv x2', { al: '@crema 0.7' }],
  }, 'E@beige'),
  696: tapia('E@crema', 0, '_:0.3 | gg | _:1 | v+reja | _:2'),
  796: casa(2, 'L@lcrema', { 1: ['v+1.8 x3', 'pm+nicho=0.8+margen=0.3 | v | garaje:gris+3.2+chapa', { mb: 'E@beige', z: 'E@parda 0.8' }] }, 'E@beige'),
  712: tapia('C@cal', 3, 'garaje:#7d93a3+3+chapa | vv x3'),
  1057: tapia('E@blanco', 5, 'garaje:madera+2.6*2.1+vertical | _:1 | garaje:grisOscuro+3*2.1+chapa', { z: 'E@antracita 0.5', ci: '@antracita 0.15' }),
  1110: tapia('E@blanco', 2, 'garaje:gris+4.5*2.6+chapa | _:1 | pg | _:1'),
  1539: tapia('E@blanco', 3, null),
  1312: tapia('E@blanco', 4, null),
  681: tapia('E@amarillo', 5, '_:1 | garaje:blanca+3*2.4+chapa | _:2', { ad: [{ tipo: 'celosia', x: 0.2, y: 2, ancho: 1, alto: 0.7, color: '#e3d6a8' }, { tipo: 'celosia', x: 0.85, y: 2, ancho: 1, alto: 0.7, color: '#e3d6a8' }] }),
  1137: casa(1, 'E@blanco', { 0: {}, 3: {} }),
  // 84: aplacada, con terraza de balaustres
  752: casa(2, 'S@beige', {
    4: ['v+cuadricula', 'v+cuadricula', { co: 3.2, m: 'A@rosado', mb: 'S@beige', ci: '@blanco 0.3' }],
    2: ['puerta:blanca+1.2', 'pm', { co: 3.2, m: 'A@rosado', mb: 'S@beige', ci: '@blanco 0.3', c: [terraza(0.03, 0.97, 3.2, 6.2, 'balaustrada crema')] }],
    1: ['v+cuadricula', 'v+cuadricula', { co: 3.2, m: 'A@rosado', mb: 'S@beige', ci: '@blanco 0.3' }], 0: ['v+cuadricula', 'gb+2.2', { co: 3.2, m: 'A@rosado', mb: 'S@beige', ci: '@blanco 0.3' }],
    3: { co: 3.2, m: 'A@rosado', mb: 'S@beige', ci: '@blanco 0.3' },
  }, 'E@beige'),
  951: tapia('E@blanco', 5, '_:1 | gb+3 | _:3', { ad: [{ tipo: 'celosia', x: 0.75, y: 3.2, ancho: 0.9, alto: 0.6, color: '@lsalmon' }] }),
  1139: tapia('E@ocre', 0, '_:1 | garaje:gris+3*2.4+chapa | _:2', { p: [franja(0, 0.6, 'E@parda')] }),
  1460: casa(1, 'E@blanco', { 3: [null, 'gv'], 0: {} }),
  1102: tapia('E@amarillo', 5, '_:1 | garaje:blanca+3+chapa | _:3'),
  934: tapia('C@cal', 0, '_:2 | puerta:granate+1.1 | _:3'),
  1105: casa(1, 'V@lsalmon', { 1: [null, '_:1 | gb+3 | _:2', { p: [franja(0, 1.1, 'E@beige')] }] }, 'E@beige'),
  // 70 y 70B: moderna doble
  1138: casa(2, 'E@claro', {
    2: ['vg+1.6+moldura x4', 'puerta:grisOscuro+1.1 | vg+1.6*2+alza=0.2+bajada=0 | _:0.5 | vg+1.6*2+alza=0.2+bajada=0 | puerta:grisOscuro+1.1', { co: 3.3, r: 'recto 0.4', mb: 'A@gris', p: [franja(1.1, 0.06, 'E@oscuro'), franja(2.2, 0.06, 'E@oscuro')] }],
  }),
  1135: casa(2, 'adobe #b8935f', { 3: ['vv | _:4', '_:1 | gg | _:3'] }),
  1098: tapia('E@ocre', 3, '_:1 | garaje:gris+3.4*3.4+chapa | _:2'),
  1076: casa(1, 'P@parda', { 5: [null, '_:3 | pg | _:2', { ...TEJA, p: [pano(0.1, 0.45, 1.5, 4.3, 'V@lsalmon')] }], 4: {} }),
  1298: tapia('E@roca', 3, null, { p: [franja(0, 0.9, 'E@gris')] }),
  983: tapia('P@parda', 5, '_:2 | puerta:verde+1.2 | _:4', TEJA),
  1155: tapia('C@cal', 2, null, TEJA),
  750: tapia('E@ocre', 4, 'v+reja+cerco=granate | puerta:granate+1.4+cerco=granate | w+cerco=granate', { z: 'E@granate 0.7', ci: '@granate 0.3' }),
  1404: tapia('E@blanco', 1, '_:0.5 | gv | _:0.5'),
  1426: tapia('E@blanco', 3, null),
  670: tapia('adobe #b08a60', 6, '_:4 | garaje:gris+3+chapa', { p: [pano(0.1, 0.4, 0, 1.6, 'V@lsalmon'), pano(0.5, 0.65, 1.8, 4, 'V@lsalmon')] }),
  1085: tapia('C@cal', 1, '_:1 | garaje:granate+2.8+chapa | _:1 | vv | _:1', TEJA),
  // 44: piedra dorada, esquina con Bécquer; la columna de pavés, en src/escena/piezasCurvas.js
  979: casa(2, 'P@ocre', {
    6: ['v+cerco=@lsalmon', 'p+cerco=@lsalmon', { z: 'J@beige 0.8', r: 'recto 0.3' }], 4: ['b+nicho=0.6+margen=0.2+cerco=@lsalmon', 'v+cerco=@lsalmon', { z: 'J@beige 0.8', r: 'recto 0.3' }],
    2: ['v+cerco=@lsalmon', 'v+cerco=@lsalmon', { z: 'J@beige 0.8', r: 'recto 0.3' }], 1: ['vg+1.4+cerco=@lsalmon | b+cerco=@lsalmon | _:2', null, {
      z: 'J@beige 0.8', r: 'recto 0.3', c: [{ de: 0.79, a: 0.98, y: [3.2, 6.75], fondo: 1.5 }], p: [pano(0.7, 1, 0.8, 3.2, 'L@lsalmon'), pano(0.76, 1, 3.2, 7.2, 'L@lsalmon')],
    }],
  }, 'E@beige'),
  848: casa(1, 'P@parda', { 5: { p: [pano(0.2, 0.35, 0.5, 2.2, 'E@claro'), pano(0.65, 0.8, 1.6, 3.4, 'E@claro')] }, 0: [null, '_:1 | pm', { m: 'E@blanco' }] }),
  1381: casa(1, 'V@lsalmon', { 1: { p: [franja(0, 1.6, 'P@parda')] } }, 'E@beige'),
  1379: casa(1, 'V@lsalmon', { 0: { p: [franja(0, 1.3, 'P@parda')] } }),
  900: casa(2, 'L@lsalmon', {
    4: ['v x3', 'gb | v+1.6*0.6+alza=1.6 x2', { z: 'P@piedra 0.8' }], 2: ['b', 'pm+nicho=0.8+margen=0.4', { z: 'P@piedra 0.8' }],
  }, 'E@beige'),
  924: casa(2, 'L@lsalmon', { 0: ['v+2.4+hojas=3 | v x2', 'v+reja | pn+1.4*2.3+reja+nicho=0.9+margen=0.4 | v+reja', { co: 3.3, z: 'J@oscuro 0.8', c: [volado(0.05, 0.32, 3.3, 6.4, 'E@blanco')] }] }, 'E@beige'),
  1165: casa(1, 'V@lsalmon', { 2: [null, '_:2 | garaje:verde+3*3+chapa | _:2', { p: [franja(0, 1.4, 'E@beige')] }] }, 'E@beige'),
  767: tapia('E@ocre', 0, 'gb+2.8+cerco=@teja | _:1 | v+0.8*0.8 x2', { z: 'A@teja 0.7' }),
  719: casa(2, 'L@lcrema', { 2: ['vm x2 | b+cuadricula | vm x2', 'garaje:marron+4+paneles | pm+nicho=0.9+margen=0.4 | vm x2', { co: 3.8, z: 'E@gris 0.8', al: '@granate 0.6' }] }, 'E@beige'),
  // 12 y 10: pareja
  779: casa(2, 'E@crema', {
    1: ['puerta:blanca+1.4 | v+1.6 | puerta:blanca+1.4', 'gb | v x2', { co: 3.9, mb: 'L@madera', c: [volado(0, 1, 3.9, 4.9, 'P@perla', -0.8)] }], 5: ['v', 'pm', { co: 3.9, mb: 'L@madera', c: [volado(0, 1, 3.9, 4.9, 'P@perla', -0.8)] }],
  }),
  776: casa(2, 'E@crema', {
    1: ['puerta:blanca+1.4 | v+1.6 | puerta:blanca+1.4', 'v | pm | gb', { co: 4.2, mb: 'L@madera', c: [volado(0, 1, 4.2, 5.2, 'P@perla', -0.8)] }], 3: ['v', 'v', { co: 4.2, mb: 'L@madera' }],
  }),
  1489: casa(2, 'L@rojo', { 2: ['puerta:blanca+1.4 | v+1.6 | puerta:blanca+1.4 | v+1.6', 'garaje:madera+2.8+vertical | pn+1.2 | vd+1.8', { co: 3.8, c: [volado(0.02, 0.48, 3.8, 4.8, null, -0.8), volado(0.52, 0.98, 3.8, 4.8, null, -0.8)] }] }, 'E@beige'),
  // 6: esquina con San Francisco Javier
  854: casa(2, 'L@lsalmon', {
    3: ['vg+3.4*1.5+hojas=4 | v x2', 'v x2 | pm+nicho=0.9+margen=0.4 | gm', { co: 3.9, c: [volado(0.02, 0.34, 3.9, 7.4)] }], 2: ['vm | _:3', null, { z: 'LV@lsalmon 0.9' }],
  }, 'E@beige'),
};
