// Fueros de Navarra (PLAN_FACHADAS, fase 5), acera norte, del 105 al 47. Escritas a mano a partir de la
// hoja de fachadas; los huecos, de izquierda a derecha desde la calle, sin medir (nivel B).
// Falta la 79 (en obras en la referencia de 2025).
const BLANCO = 'enfoscado #f1efe8';
const PIEDRA_BLANCA = 'piedraIrregular #dcd6c8';

export const FUEROS_DE_NAVARRA = {
  // 105: bloque beige con franjas rosas
  561: {
    plantas: 1, muro: 'bloque #dcc9a4', resto: 'bloque #dcc9a4',
    lados: {
      0: {
        baja: 'ventana:marron+1.4*1+alza=1.5+reja | garaje:gris+3.4*3.2+chapa | puerta:gris | ventana:marron+1.4*1+alza=1.5+reja',
        panos: [{ de: 0, a: 1, y: [3.5, 3.8], mat: 'enfoscado #dda79d' }, { de: 0, a: 1, y: [6.1, 6.7], mat: 'enfoscado #dda79d' }],
      },
    },
  },
  // 95 y 97: muro con remate de ladrillo; ciego junto al 93
  991: {
    plantas: 1, muro: 'enfoscado #dcc9a4', resto: 'enfoscado #dcc9a4',
    lados: {
      1: {
        baja: '_:5 | puerta:#56725a | _:1 | garaje:gris+3.2*2.9+chapa | puerta:gris',
        panos: [{ de: 0, a: 1, y: [3.95, 4.35], mat: 'ladrillo #a8452f' }],
      },
    },
  },
  // 87: estrecha, con gran alero de madera
  1180: {
    plantas: 2, muro: 'enfoscado #edbd97', zocalo: 'enfoscado #6e2a26 0.7', resto: 'enfoscado #edbd97',
    lados: { 3: { alero: 'madera 0.7', alta: 'ventana:madera+marco=madera+2+hojas=3', baja: 'garaje:marron+3+lamas' } },
  },
  // 85: esquina con Las Eras; el costado es una casa larga encalada
  613: {
    plantas: 2, muro: 'ladrilloLargo #ebe7dc', resto: 'encalada #e6e0d2',
    lados: {
      3: {
        corte: 3.1,
        alta: 'ventana:blanca+1.8 | balcon:blanca+1.1 x2 | ventana:blanca+1.3+reja',
        baja: 'ventana:marron+marco=marron+1.2+rejaCurva x3 | cortina:beige+nicho=0.6+margen=0.3 | garaje:marron+2.8+paneles',
        cuerpos: [{ de: 0.02, a: 0.24, y: [3.1, 6.6], fondo: -0.5 }],
        panos: [{ de: 0, a: 1, y: [2.85, 3.1], mat: 'enfoscado #b5603f' }, { de: 0, a: 1, y: [6.5, 6.9], mat: 'enfoscado #b5603f' }],
      },
      4: {
        muro: 'encalada #e6e0d2', zocalo: 'enfoscado #9a8468 0.8', cornisa: '#a8452f 0.3',
        alta: 'ventana:blanca+1.1 x5', baja: 'ventana:blanca+1.1 x2 | ventana:gris+0.6*0.6+alza=1.5 x3',
      },
    },
  },
  // 83: piedra con recercados blancos; cinco balcones
  701: {
    plantas: 2, muro: 'piedraIrregular #b7a582', zocalo: 'placasJuntaBlanca #e4dfd2 0.8', resto: 'piedraIrregular #b7a582',
    lados: {
      8: { alta: 'balcon:marron+1.1+cerco=blanca x2', baja: 'garaje:madera+2.8+cerco=blanca+paneles | ventana:marron+1.1+cerco=blanca' },
      6: { alta: 'balcon:marron+1.1+cerco=blanca', baja: 'puerta:madera+1.1+cerco=blanca' },
      4: { alta: 'balcon:marron+1.1+cerco=blanca x2', baja: 'ventana:marron+1.1+cerco=blanca x2' },
      7: {},
      3: {
        alta: 'ventana:marron+marco=marron+1.2+cerco=blanca x2 | _:2.6', baja: 'ventana:marron+marco=marron+1.2+cerco=blanca x3',
        panos: [{ de: 0, a: 1, y: [3.1, 3.3], mat: BLANCO }],
        cuerpos: [{ de: 0.7, a: 0.98, y: [3.3, 6], fondo: 1.2, baranda: 'balaustrada crema' }],
      },
    },
  },
  // 81: cuerpo saliente gris y tejadillo corrido
  595: {
    plantas: 2, muro: 'enfoscado #c27a55', resto: 'enfoscado #d8b598',
    lados: {
      9: {
        corte: 3.2,
        alta: 'ventana:blanca+1.8 | balcon:blanca+1.1 x3', baja: 'ventana:blanca+1.3 | puerta:blanca | puerta:#7c8f78 | garaje:marron+2.8+paneles',
        cuerpos: [{ de: 0.03, a: 0.26, y: [3.2, 6.9], fondo: -0.5, mat: 'enfoscado #b3b5b3' }, { de: 0, a: 0.62, y: [2.7, 3.1], fondo: -0.6, mat: 'teja #b5603f' }],
        panos: [{ de: 0, a: 0.62, y: [0, 2.75], mat: 'ladrillo #b56a4b' }],
      },
    },
  },
  // 77: piedra dorada, cuerpo volado y terraza con balaustrada
  759: {
    plantas: 2, muro: 'piedraIrregular #c79f5c', resto: 'enfoscado #dcc9a4',
    lados: {
      3: {
        corte: 3.3, alta: 'ventana:madera+marco=madera+2.2 | puerta:madera+1',
        baja: 'garaje:blanca+3+lamas | puerta:madera+0.9+nicho=0.8+margen=0.15',
        cuerpos: [{ de: 0.03, a: 0.55, y: [3.3, 6.8], fondo: -0.6 }, { de: 0.58, a: 0.97, y: [3.3, 6.3], fondo: 1.2, baranda: 'balaustrada crema' }],
      },
    },
  },
  // 75: centro blanco con bordes anaranjados; el porche cae en la huella de al lado
  1258: {
    plantas: 2, muro: BLANCO, zocalo: 'pizarraOxido #6f6a63 1.1', resto: 'enfoscado #eac08a',
    lados: { 1: { alta: 'ventana:grisOscuro+marco=grisOscuro+0.8*0.9 x2', baja: 'ventana:grisOscuro+marco=grisOscuro+1.2 x2', panos: [{ de: 0, a: 0.09, y: [1.1, 6.7], mat: 'enfoscado #e9a24f' }] } },
  },
  1462: {
    plantas: 2, muro: BLANCO, zocalo: 'pizarraOxido #6f6a63 1.1', resto: 'enfoscado #eac08a',
    lados: {
      3: {
        alta: 'ventana:grisOscuro+marco=grisOscuro+0.8*0.9', baja: 'puerta:madera+1',
        panos: [{ de: 0.82, a: 1, y: [1.1, 6.7], mat: 'enfoscado #e9a24f' }], cuerpos: [{ de: 0.08, a: 0.8, y: [0, 2.7], fondo: 1.2 }],
      },
    },
  },
  // 73: sin arreglar, con dos ventanas tapiadas
  811: {
    plantas: 2, muro: 'enfoscado #cbab78', resto: 'enfoscado #cbab78',
    lados: {
      1: {
        alta: '_:1.2 | _:1.2 | ventana:beige+1.1*1.3+bajada=1', baja: 'puerta:gris+1.1 | _:3 | garaje:#4d7a55+2.8+chapa',
        panos: [{ de: 0.1, a: 0.21, y: [4.2, 5.6], mat: 'ladrillo #c07a5a' }, { de: 0.45, a: 0.56, y: [4.2, 5.6], mat: 'ladrillo #c07a5a' }],
      },
    },
  },
  // 71: salmón con cuatro paños de piedra
  929: {
    plantas: 2, muro: 'enfoscado #e9b697', resto: 'enfoscado #e9b697',
    lados: {
      3: {
        alero: 'madera 0.7', alta: 'balcon:blanca+1.2+vuelo=0.12 | ventana:blanca+1.2+arco=0.3 | balcon:blanca+1.2+vuelo=0.12',
        baja: 'ventana:blanca+1.4 | puerta:blanca+nicho=0.6+margen=0.2 | garaje:blanca+2.6+paneles',
        panos: [[0, 0.06], [0.3, 0.37], [0.63, 0.7], [0.94, 1]].map(([de, a]) => ({ de, a, y: [0, 6.6], mat: 'piedraIrregular #c4ab7c' })),
      },
    },
  },
  // 69: blanca con zócalo de laja
  856: {
    plantas: 2, muro: BLANCO, zocalo: 'laja #9a9c98 0.9', resto: BLANCO,
    lados: { 2: { alta: 'ventana:blanca+1.3+reja x3', baja: 'garaje:blanca+2.6+paneles | puerta:blanca+1.5 | ventana:blanca+2+hojas=3+reja' } },
  },
  // 65 (izquierda, beige) y 67 (derecha, rosa): una sola huella, dos casas
  687: {
    plantas: 2, muro: 'rugoso #e6b8b0', resto: 'enfoscado #e6dac0',
    lados: {
      2: {
        alta: 'balcon:madera+1.2+mensula | _:0.6 | ventana:blanca+1.3 | _:0.6 | ventana:blanca+1.2+cerco=#cf6f78 x3',
        baja: 'ventana:blanca+1.4+rejaCurva | puerta:madera+1.7+cerco=crema | _:1 | puerta:marronOscuro+1.1+cerco=crema+nicho=0.4+margen=0.1 | ventana:blanca+1.2+reja | garaje:blanca+2.5+paneles',
        panos: [{ de: 0, a: 0.5, y: [0, 6.6], mat: 'enfoscado #e2d2ae' }, { de: 0.5, a: 1, y: [0, 1.1], mat: 'piedraIrregular #d8c8a6' }],
      },
    },
  },
  // 63: tres plantas de piedra blanca; oficina de seguros en el bajo. El rótulo en relieve queda para la fase 6
  842: {
    plantas: 3, muro: PIEDRA_BLANCA, resto: 'enfoscado #ded8ca',
    lados: {
      1: {
        corte: 3.4, remate: 'recto 0.8',
        atico: 'balcon:grisOscuro+1.2 x5', alta: 'ventana:grisOscuro+marco=grisOscuro+contra=grisOscuro+1.1*1.7+alza=0.6 x5',
        baja: 'ventana:grisOscuro+marco=grisOscuro+2.1*2+alza=0.4+bajada=0 x4 | puerta:blanca+1.5',
        panos: [{ de: 0, a: 1, y: [9.5, 13], mat: BLANCO }, { de: 0.02, a: 0.82, y: [2.65, 3.1], mat: 'enfoscado #c3272d' }],
      },
      2: {
        corte: 3.4, muro: 'hiladas #d9c9a6',
        alta: 'ventana:marron+marco=marron+contra=marron+1.2*1.7+alza=0.6', baja: 'ventana:grisOscuro+marco=grisOscuro+2.4*2+alza=0.4+bajada=0',
        panos: [{ de: 0, a: 1, y: [6.8, 10.2], mat: BLANCO }, { de: 0.15, a: 0.85, y: [2.65, 3.1], mat: 'enfoscado #c3272d' }],
      },
    },
  },
  // 61: oficina bancaria, esquina con La Vicera
  658: {
    plantas: 2, muro: 'ladrilloLargo #c79a72', muroBaja: 'rugoso #a9abab', resto: 'enfoscado #dcc9a4',
    lados: {
      4: {
        corte: 3.2, muroBaja: 'rugoso #a9abab', alta: 'ventana:blanca+1.4+nicho=0.25+margen=0.15 x4',
        baja: '_:1.4 | ventana:negra+marco=negra+2*1.9+alza=0.5+bajada=0 x3 | puerta:negra+marco=negra+1.6*2.3',
        panos: [{ de: 0, a: 0.12, y: [0, 6.3], mat: 'enfoscado #dcc9a4' }, { de: 0.4, a: 0.85, y: [2.7, 3.1], mat: 'enfoscado #2f3437' }],
      },
      3: {
        corte: 3.2, muro: 'ladrilloLargo #dcc7a0', muroBaja: 'rugoso #a9abab', alta: 'ventana:blanca+1.4',
        baja: 'puerta:negra+marco=negra+1.6*2.3 | _:5', panos: [{ de: 0.1, a: 0.45, y: [2.7, 3.1], mat: 'enfoscado #2f3437' }],
      },
    },
  },
  // 57 y 59: ciega arriba
  676: {
    plantas: 2, muro: BLANCO, zocalo: 'ladrilloVertical #a5a7a5 0.8', resto: BLANCO,
    lados: { 3: { baja: 'ventana:blanca+1.3+cuadricula x2 | cortina:beige | garaje:madera+3+paneles' } },
  },
  // 55: mirador central
  690: {
    plantas: 2, muro: BLANCO, zocalo: 'sillar #9a9c98 0.9', resto: BLANCO,
    lados: {
      2: {
        corte: 3, alta: 'ventana:marron+marco=marron+1.2 x2 | ventana:marron+marco=marron+1.9+hojas=3 | ventana:marron+marco=marron+1.2 x2',
        baja: 'ventana:marron+marco=marron+1.3 | cortina:beige | ventana:marron+marco=marron+1.3 | garaje:madera+2.8+paneles',
        cuerpos: [{ de: 0.41, a: 0.59, y: [3.3, 5.6], fondo: -0.5 }, { de: 0.4, a: 0.6, y: [5.6, 5.95], fondo: -0.65, mat: 'teja #b5603f' }],
      },
    },
  },
  // 53: balcones y ventanas alternos, recercados salmón
  675: {
    plantas: 2, muro: 'enfoscado #efd8d1', resto: 'enfoscado #efd8d1',
    lados: {
      2: {
        alta: 'balcon:blanca+1.1+cerco=#e0957f | ventana:blanca+1.1+cerco=#e0957f | balcon:blanca+1.1+cerco=#e0957f | ventana:blanca+1.1+cerco=#e0957f | balcon:blanca+1.1+cerco=#e0957f',
        baja: 'garaje:madera+2.8+paneles | cortina:beige+cerco=#e0957f | ventana:blanca+1.3+cerco=#e0957f x2',
      },
    },
  },
  // 51: rosa, con cancela negra
  960: {
    plantas: 2, muro: 'enfoscado #e6b8b0', zocalo: 'enfoscado #9a9c98 0.8', resto: 'enfoscado #e6b8b0',
    lados: { 7: { alta: 'balcon:blanca+1.1 x2 | ventana:blanca+0.8*0.9+reja', baja: 'ventana:blanca+1.3+reja+cerco=gris | puerta:negra+1.4+nicho=0.5+margen=0.15' } },
  },
  // 49: una casa en tres huellas; delante quedan estas dos
  1768: {
    plantas: 2, muro: PIEDRA_BLANCA, resto: PIEDRA_BLANCA,
    lados: {
      2: {
        corte: 3, alta: 'ventana:madera+marco=madera+1.8', baja: 'garaje:blanca+2.6+paneles', remateBaranda: 'balaustrada blanca',
        cuerpos: [{ de: 0.06, a: 1, y: [0, 2.75], fondo: 1.1 }, { de: 0.04, a: 0.96, y: [3, 6.6], fondo: -0.5 }],
      },
    },
  },
  1688: {
    plantas: 2, muro: PIEDRA_BLANCA, resto: PIEDRA_BLANCA,
    lados: {
      4: {
        corte: 3, alta: 'puerta:madera+1.2', baja: 'puerta:madera+1', remateBaranda: 'balaustrada blanca',
        cuerpos: [{ de: 0.04, a: 0.96, y: [3, 5.9], fondo: 1.1, baranda: 'balaustrada blanca' }],
      },
    },
  },
  // 47: amarilla rugosa
  678: {
    plantas: 2, muro: 'rugoso #ecd27f', resto: 'enfoscado #efdf9f',
    lados: { 2: { alta: 'ventana:marron+1.2+cerco=blanca x5', baja: 'garaje:blanca+2.6+paneles | puerta:blanca+cerco=blanca | ventana:blanca+1.3+reja+cerco=blanca x2' } },
  },
};
