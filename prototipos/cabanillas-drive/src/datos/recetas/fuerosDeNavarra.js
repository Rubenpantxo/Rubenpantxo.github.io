// Fueros de Navarra (PLAN_FACHADAS, fase 5), las dos aceras. Escritas a mano a partir de la
// hoja de fachadas; los huecos, de izquierda a derecha desde la calle, sin medir (nivel B).
const BLANCO = 'enfoscado #f1efe8';
const PIEDRA_BLANCA = 'piedraIrregular #dcd6c8';
const CAL = 'encalada #e6e0d2';
const CREMA = 'enfoscado #ead9b5';
const muroBajo = (muro, l, baja, mas = {}) => ({ plantas: 1, muro, resto: muro, lados: { [l]: { baja, ...mas } } });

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
  // 79: en obras en febrero de 2025; como se veía entonces, sin el andamio y con las ventanas puestas
  648: {
    plantas: 2, muro: 'enfoscado #d9d8d2', zocalo: 'enfoscado #c9c6bd 0.8', resto: 'enfoscado #d9d8d2',
    lados: {
      4: {
        corte: 3.5, alero: '#d9c9a8 0.9', alta: 'ventana:grisOscuro+marco=grisOscuro+1.1*1.9+alza=0.3+bajada=0 x5',
        baja: 'puerta:blanca+1 | ventana:madera+1*1.5+alza=0.9 | puerta:madera+1.3*2.4 | ventana:madera+1*1.5+alza=0.9 | garaje:grisOscuro+2.9*2.9+paneles',
        panos: [{ de: 0, a: 1, y: [3.2, 3.42], mat: 'enfoscado #b9aea0' }],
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
  // ---------------------------------------------------------------- acera norte, del 45 al 1
  // 45: piedra beige con recercados salmón; el porche, en el cuerpo de la derecha
  692: {
    plantas: 2, muro: 'piedraIrregular #cdb88f', resto: 'enfoscado #dcc9a4',
    lados: {
      4: {
        alero: 'madera 0.7', alta: 'balcon:marron+1.1+cerco=#df9d86 | ventana:marron+1.2+cerco=#df9d86 x2 | balcon:marron+1.1+cerco=#df9d86',
        baja: 'ventana:madera+marco=madera+1.3+cerco=#df9d86 x3', panos: [{ de: 0, a: 1, y: [3.1, 3.35], mat: 'enfoscado #df9d86' }],
      },
      2: { alta: 'ventana:marron+1.1+cerco=#df9d86', baja: 'puerta:madera+1.1+nicho=0.8+margen=0.4' },
    },
  },
  // 43: antigua, con antepechos de balaustres
  672: {
    plantas: 2, muro: 'enfoscado #e3d3ad', resto: 'enfoscado #e3d3ad',
    lados: {
      2: {
        alta: 'balcon:marron+1.1 | ventana:marron+1.1*1.6+alza=0.5 | balcon:marron+1.1 | ventana:marron+1.1*1.6+alza=0.5 | balcon:marron+1.1',
        baja: 'ventana:marron+1.1+reja | puerta:#7c8a78+1.2 | ventana:marron+1.1+reja x2 | garaje:marronOscuro+2.7+vertical',
      },
    },
  },
  // 41: entrada metida con puerta azul
  947: {
    plantas: 2, muro: 'enfoscado #efd8d1', zocalo: 'enfoscado #b5603f 0.7', resto: 'enfoscado #efd8d1',
    lados: { 0: { remate: 'recto 0.4', alta: 'balcon:blanca+1.1 x3', baja: 'puerta:#3f6a96+1+nicho=0.7+margen=0.25 | ventana:blanca+1.2 | garaje:blanca+2.5+paneles', panos: [{ de: 0, a: 1, y: [3.1, 3.35], mat: 'enfoscado #b5603f' }] } },
  },
  // 39: esquina con Bardenas Reales
  1103: {
    plantas: 2, muro: 'piedraIrregular #cdb88f', resto: 'enfoscado #dcc9a4',
    lados: {
      1: { remate: 'recto 0.4', alta: 'balcon:blanca+1.1+cerco=blanca x2', baja: 'ventana:blanca+1.2+cerco=blanca x2' },
      2: { remate: 'recto 0.4', muroBaja: 'laja #7d8286', alta: 'ventana:blanca+1.2 x2', panos: [{ de: 0.2, a: 0.36, y: [3.5, 7], mat: BLANCO }, { de: 0.64, a: 0.8, y: [3.5, 7], mat: BLANCO }] },
    },
  },
  // 37: contraventanas blancas de lamas
  787: {
    plantas: 2, muro: 'piedraIrregular #cdb88f', zocalo: 'placas #d2c3a0 0.8', resto: 'enfoscado #dcc9a4',
    lados: {
      1: { alta: 'ventana:blanca+0.9+contra=blanca+cerco=blanca x5', baja: 'garaje:blanca+2.4+paneles | puerta:madera+1 | ventana:blanca+1.5 x2' },
      0: { alta: 'ventana:blanca+1+contra=blanca+cerco=blanca x3', baja: 'ventana:blanca+1.2+nicho=0.2+margen=0.1 x3', panos: [{ de: 0, a: 1, y: [3.2, 3.5], mat: BLANCO }] },
    },
  },
  // 33 y 35: un solo edificio simétrico en dos huellas
  724: {
    plantas: 3, muro: 'ladrillo #a4553c', resto: 'enfoscado #d8c7ab',
    lados: {
      1: {
        corte: 3.4, muroBaja: 'ladrilloLargo #ebe7dc',
        atico: 'ventana:blanca+1.8+hojas=3 | balcon:blanca+1.3 | ojo:blanca+0.8+cerco=roja | balcon:blanca+1.3', alta: 'ventana:blanca+1.8+hojas=3 | balcon:blanca+1.3 | ventana:blanca+1.1 | balcon:blanca+1.3',
        baja: 'garaje:roja+2.9+chapa | ventana:blanca+1.3 | puerta:madera+1.5*2.4+arco=0.6+cerco=roja | ventana:blanca+1.3',
        cuerpos: [{ de: 0.02, a: 0.22, y: [3.4, 9.3], fondo: -0.6 }],
        panos: [{ de: 0, a: 1, y: [3.15, 3.4], mat: 'enfoscado #a23a2c' }, { de: 0, a: 1, y: [6.35, 6.55], mat: 'enfoscado #a23a2c' }],
      },
    },
  },
  1046: {
    plantas: 3, muro: 'ladrillo #a4553c', resto: 'enfoscado #d8c7ab',
    lados: {
      3: {
        corte: 3, muroBaja: 'ladrilloLargo #ebe7dc',
        atico: '_:1.6 | ventana:blanca+1.8*1+alza=0.7+hojas=3', alta: '_:1.6 | ventana:blanca+1.8*1+alza=0.7+hojas=3', baja: 'ventana:blanca+1.1 | garaje:roja+2.9+chapa',
        cuerpos: [{ de: 0.48, a: 0.96, y: [3, 7.4], fondo: -0.6 }], panos: [{ de: 0, a: 1, y: [2.75, 3], mat: 'enfoscado #a23a2c' }],
      },
    },
  },
  // 31
  780: {
    plantas: 2, muro: 'enfoscado #a5b1ba', zocalo: 'placas #e0d5b8 0.8', resto: 'enfoscado #a5b1ba',
    lados: { 1: { alta: 'balcon:blanca+1.1+cerco=blanca x4', baja: 'ventana:marron+1.2+cerco=blanca x2 | cortina:beige+cerco=blanca | garaje:blanca+2.5+paneles | puerta:blanca' } },
  },
  // 29: piedra clara con huecos en arco rebajado
  789: {
    plantas: 2, muro: 'piedraIrregular #d8c8a6', zocalo: 'enfoscado #efece4 0.7', resto: 'enfoscado #dcc9a4',
    lados: {
      6: { alta: 'balcon:madera+1.1+arco=0.2+bajada=1', baja: 'ventana:madera+1.1+arco=0.2 | puerta:madera+1.1+arco=0.2' },
      2: { alta: 'balcon:madera+1.1+arco=0.2+bajada=1 x2', baja: 'garaje:gris+2.9+chapa+arco=0.4' },
    },
  },
  // 27
  1115: { plantas: 2, muro: 'ladrillo #d9c08f', resto: 'ladrillo #d9c08f', lados: { 2: { alta: 'ventana:blanca+1.2 x3', baja: 'ventana:blanca+1.2+reja | cortina:beige+nicho=0.6+margen=0.2 | ventana:blanca+1.2+reja' } } },
  // 25: mirador de aluminio bronce y porche con verja blanca
  711: {
    plantas: 2, muro: 'ladrilloLargo #d7a48f', resto: 'enfoscado #dcc9a4',
    lados: {
      0: {
        corte: 3.2, cornisa: '#efece4 0.35', alta: 'galeria:2.6+marco=marron | ventana:marron+marco=marron+1.1+reja | ventana:marron+marco=marron+1.6 | balcon:marron+marco=marron+1.1',
        baja: 'puerta:madera+1 | ventana:marron+marco=marron+1.2 x2 | garaje:beige+3+chapa', cuerpos: [{ de: 0.02, a: 0.26, y: [0, 2.8], fondo: 1.2, baranda: 'barrotes blanca' }],
      },
    },
  },
  // 23: el portón viejo cae en la huella de la derecha
  721: {
    plantas: 2, muro: CREMA, zocalo: 'enfoscado #b5603f 0.8', resto: CREMA,
    lados: { 0: { alta: 'ventana:madera+1.1+reja x4', baja: 'ventana:madera+1.1+reja x2 | puerta:gris+1.1 | ventana:madera+1.1+reja' } },
  },
  1772: { plantas: 2, muro: CREMA, zocalo: 'enfoscado #b5603f 0.8', resto: CREMA, lados: { 1: { alta: 'ventana:madera+1.1+reja', baja: 'garaje:madera+2.6+vertical' } } },
  // 21: salmón en dos tonos
  852: {
    plantas: 2, muro: 'enfoscado #efcdb6', muroBaja: 'enfoscado #e2a183', resto: 'enfoscado #efcdb6',
    lados: { 2: { muroBaja: 'enfoscado #e2a183', alta: 'ventana:naranja+1.9+hojas=4+cerco=blanca x2', baja: 'ventana:naranja+1.2+cerco=blanca x2 | cortina:verde | garaje:marron+2.6+chapa' } },
  },
  // 17: exenta, esquina con Bécquer
  1096: {
    plantas: 2, muro: 'piedraIrregular #c9b48c', resto: 'enfoscado #e6dac0',
    lados: {
      3: { alta: 'ventana:blanca+1.2+nicho=0.25+margen=0.1+cerco=blanca x2', baja: 'ventana:blanca+1.2+nicho=0.25+margen=0.1+cerco=blanca x2' },
      0: { muro: BLANCO, muroBaja: 'piedraIrregular #c9b48c', alta: 'ventana:blanca+1.2 x3', baja: 'ventana:blanca+1.2 x2 | puerta:negra+1.8*2.3+nicho=0.9+margen=0.2' },
    },
  },
  // 15: ladrillo rosado con gran alero plano
  773: {
    plantas: 2, muro: 'ladrillo #cf8f7a', zocalo: 'enfoscado #efece4 0.8', resto: 'ladrillo #cf8f7a',
    lados: {
      3: { alero: '#b9b7b0 0.8', alta: 'ventana:grisOscuro+marco=grisOscuro+1.6', baja: 'ventana:grisOscuro+marco=grisOscuro+1.6' },
      1: { alero: '#b9b7b0 0.8', corte: 3.7, alta: 'ventana:grisOscuro+marco=grisOscuro+1*1.1+alza=1.2', baja: 'puerta:#d98f78+1', cuerpos: [{ de: 0.03, a: 0.97, y: [4.7, 6.8], fondo: 0.9 }], panos: [{ de: 0, a: 1, y: [3.7, 4.7], mat: BLANCO }] },
      13: { alero: '#b9b7b0 0.8', alta: 'ventana:grisOscuro+marco=grisOscuro+1.6 x2', baja: 'ventana:grisOscuro+marco=grisOscuro+1.6 x2' },
      12: { alero: '#b9b7b0 0.8', alta: 'ventana:grisOscuro+marco=grisOscuro+1.4', baja: 'ventana:grisOscuro+marco=grisOscuro+1.4' },
    },
  },
  // 13: baja y reformada
  608: muroBajo(BLANCO, 1, 'ventana:grisOscuro+marco=grisOscuro+1.4 | puerta:grisOscuro+1.1 | ventana:grisOscuro+marco=grisOscuro+1.4 x2 | garaje:grisOscuro+2.8+paneles', { cornisa: '#f1efe8 0.15', panos: [{ de: 0, a: 0.22, y: [0, 4], mat: 'enfoscado #9c8f80' }] }),
  // 11
  1100: {
    plantas: 2, muro: BLANCO, resto: BLANCO,
    lados: { 1: { alero: '#3a3330 0.5', alta: 'ventana:gris+1.2+reja x3', baja: 'ventana:gris+1.2+rejaCurva | puerta:madera+1+nicho=0.8+margen=0.25 | garaje:beige+2.6+chapa' } },
  },
  // 9: garaje y entrada en arco con borde de sillares
  905: {
    plantas: 2, muro: BLANCO, zocalo: 'sillar #9a9c98 0.8', resto: BLANCO,
    lados: { 3: { alero: 'madera 0.6', alta: 'ventana:marron+1.2 x4', baja: 'garaje:madera+2.8*2.8+arco=1.4+cerco=gris+vertical | puerta:madera+1.5*2.4+arco=0.75+cerco=gris+nicho=0.6+margen=0.05 | ventana:marron+1.2' } },
  },
  // 7: ocre con recercados teja
  847: {
    plantas: 2, muro: 'enfoscado #dcb981', resto: 'enfoscado #dcb981',
    lados: { 2: { remate: 'recto 0.5', alta: 'ventana:blanca+1.2+reja+cerco=#b5603f | balcon:blanca+1.1+baranda=celosia-blanca+cerco=#b5603f | ventana:blanca+1.2+reja+cerco=#b5603f', baja: 'ventana:blanca+1.2+reja+cerco=#b5603f x2 | puerta:blanca+1.1+reja+cerco=#b5603f | garaje:gris+2.8+chapa' } },
  },
  // 3: terraza cubierta y carpintería
  777: {
    plantas: 2, muro: CREMA, resto: CREMA,
    lados: {
      3: {
        corte: 3.4, alta: 'ventana:blanca+1.4 | puerta:blanca+1.2', baja: 'puerta:blanca+1.1 | _:0.8 | garaje:granate+3+chapa',
        cuerpos: [{ de: 0.48, a: 0.97, y: [3.4, 6.6], fondo: 1.2, baranda: 'barrotes blanca' }],
        panos: [{ de: 0, a: 1, y: [3.1, 3.35], mat: 'enfoscado #6e2a26' }, { de: 0, a: 1, y: [6.9, 7.1], mat: 'enfoscado #6e2a26' }, { de: 0.22, a: 0.45, y: [2.2, 2.8], mat: 'enfoscado #d7cdb4' }],
      },
    },
  },
  // 1: casa moderna; la esquina es una tapia gris
  1709: {
    plantas: 2, muro: BLANCO, resto: BLANCO,
    lados: {
      3: { corte: 3.3, alta: 'ventana:negra+marco=negra+3.6*2.2+alza=0.1+hojas=3+bajada=0', baja: 'garaje:blanca+3+paneles | puerta:negra+1.1', cuerpos: [{ de: 0.08, a: 0.94, y: [3.3, 6.7], fondo: 1.3, baranda: 'barrotes gris' }], panos: [{ de: 0.08, a: 0.94, y: [6.45, 6.7], mat: 'enfoscado #4a3020' }] },
      0: {},
    },
  },
  1212: {
    plantas: 2, muro: 'enfoscado #b9bbba', resto: BLANCO,
    lados: {
      3: { corte: 3.3, muro: BLANCO, muroBaja: 'enfoscado #b9bbba', baja: 'puerta:grisOscuro+1 x2' },
      1: { corte: 3.3, muro: BLANCO, muroBaja: 'laja #9a9c98', alta: 'ventana:negra+marco=negra+1.6*2+alza=0.2+bajada=0' },
    },
  },
  // ---------------------------------------------------------------- acera sur, del 40 al 1
  1213: muroBajo('encalada #ece8dd', 3, '_:1 | ventana:marron+0.7*0.6+alza=1.9+reja x2 | _:1'),
  737: { ...muroBajo(BLANCO, 3, 'ventana:marron+marco=marron+1.1+reja x3', { cornisa: '#a8553c 0.12' }), zocalo: 'placas #a8705f 0.7' },
  // 34 (izquierda) y 32
  669: {
    plantas: 2, muro: CREMA, resto: CREMA,
    lados: { 3: { remate: 'recto 0.4', alta: 'ventana:blanca+1.1+reja+cerco=blanca x5', baja: 'cortina:beige | ventana:blanca+1.1+reja x2 | _:0.8 | puerta:blanca+1.2+cerco=blanca | ventana:blanca+1.2+cerco=blanca' } },
  },
  // 30: encalada, con huecos en arco rebajado
  668: {
    plantas: 2, muro: 'encalada #ece8dd', zocalo: 'enfoscado #9a9c98 0.6', resto: 'encalada #ece8dd',
    lados: { 3: { alta: 'ventana:madera+marco=madera+1*1.4+arco=0.15 x3 | _:1.2 | ventana:madera+marco=madera+1*1.4+arco=0.15', baja: 'garaje:madera+2.7+vertical | ventana:madera+1+arco=0.15+reja | puerta:madera+1.1*2.4+arco=0.15 | ventana:madera+1+arco=0.15+reja' } },
  },
  1041: { plantas: 2, muro: CREMA, resto: CREMA, lados: { 3: { alta: 'ventana:verde+1.1+reja x2', baja: 'ventana:blanca+1.2 | puerta:marron+1.1', panos: [{ de: 0.95, a: 0.965, y: [0, 6.8], mat: 'enfoscado #2e2d2b' }, { de: 0.975, a: 0.99, y: [0, 6.8], mat: 'enfoscado #2e2d2b' }] } } },
  // 26: piedra parda casi en ruina
  1062: {
    plantas: 2, muro: 'piedraIrregular #9c8461', resto: 'piedraIrregular #9c8461',
    lados: { 1: { alta: 'ventana:negra+marco=marronOscuro+1*1.2+bajada=0+hojas=1 x2', baja: 'ventana:madera+0.9+reja | _:2.4', panos: [{ de: 0.62, a: 0.76, y: [0, 2.2], mat: 'ladrillo #c07a5a' }] } },
  },
  942: { plantas: 2, muro: CAL, resto: CAL, lados: { 5: { alta: 'ventana:gris+0.9+contra=gris | _:2.5', baja: 'puerta:gris+1 | _:2.5' }, 1: { alta: 'ventana:negra+marco=marron+0.8*0.9 | _:2' } } },
  // 24: restaurada en piedra, esquina con Las Eras
  695: {
    plantas: 2, muro: 'piedraIrregular #bdb096', resto: 'piedraIrregular #bdb096',
    lados: {
      4: { alta: 'ventana:grisOscuro+1+nicho=0.2+margen=0.05 x4', baja: 'garaje:negra+2.8+paneles | ventana:grisOscuro+0.6*0.6+alza=1.5 x2 | puerta:negra+1.1+nicho=0.4+margen=0.1 | ventana:grisOscuro+1+nicho=0.2+margen=0.05' },
      3: { alta: 'ventana:grisOscuro+1+cerco=gris x2', baja: 'ventana:grisOscuro+1+cerco=gris x2' },
      2: { alta: 'ventana:grisOscuro+1+cerco=gris x2', baja: 'ventana:grisOscuro+1+cerco=gris x2' },
    },
  },
  679: muroBajo('enfoscado #dcc9a4', 0, '_:3', { cornisa: '#9a9c98 0.12' }),
  1159: muroBajo('enfoscado #e4d6b4', 2, '_:3 | garaje:beige+3+chapa | _:3', { panos: [{ de: 0, a: 1, y: [3.6, 3.9], mat: 'enfoscado #a7a07e' }] }),
  // Casa gris moderna, en tres cuerpos: el de en medio es la entrada metida
  1092: {
    plantas: 2, muro: 'enfoscado #a9abaa', resto: 'enfoscado #a9abaa',
    lados: {
      6: { alero: '#c4c2bb 0.6', alta: 'ventana:grisOscuro+marco=grisOscuro+1.5', baja: 'ventana:grisOscuro+marco=grisOscuro+1.5' },
      4: { baja: 'puerta:marronOscuro+1.1' },
      2: { alero: '#c4c2bb 0.6', alta: 'ventana:grisOscuro+marco=grisOscuro+1.5', baja: 'garaje:grisOscuro+2.6+lamas' },
    },
  },
  729: { ...muroBajo(CREMA, 3, 'garaje:blanca+3+chapa | puerta:blanca | ventana:blanca+3*0.9+alza=1.5+hojas=4+reja'), zocalo: 'piedraIrregular #cdb88f 0.8' },
  1299: { plantas: 2, muro: CAL, resto: CAL, lados: { 2: { alta: 'ventana:marron+1.1*1+alza=0.7+bajada=1 | _:3', baja: 'ventana:blanca+1.1 | _:0.6 | garaje:marronOscuro+2.6+chapa' } } },
  // Trasera encalada; por delante, 75 de Ramón y Cajal
  615: {
    plantas: 2, muro: CAL, resto: CAL,
    lados: {
      6: { alta: 'ventana:marron+0.9*0.9+alza=0.7+bajada=1 x3', baja: '_:6 | garaje:gris+2.8+chapa' },
      4: {
        muro: 'sillar #efe0ae', alta: 'balcon:blanca+1 x3 | ventana:blanca+0.9+reja', baja: 'puerta:negra+1+reja | ventana:blanca+1.2 x2 | cortina:beige',
      },
    },
  },
  // 20
  1166: { plantas: 2, muro: CAL, zocalo: 'enfoscado #efece4 0.5', resto: CAL, lados: { 4: { corte: 2.7, alta: 'ventana:madera+marco=madera+0.7*1.1+alza=0.7 x3', baja: 'puerta:marron+1.1+cerco=#cfa15f | _:1 | ventana:madera+0.7*0.7+alza=1.3+reja' } } },
  // Cochera; por delante, 71 de Ramón y Cajal
  647: {
    plantas: 2, muro: 'enfoscado #e6b8b0', resto: 'enfoscado #e6b8b0',
    lados: {
      1: { corte: 4.4, muro: 'enfoscado #dcc9a4', baja: 'garaje:gris+7*3.2+chapa+cerco=#9c5a48' },
      9: {
        corte: 3.1, muro: BLANCO, zocalo: 'laja #b8a98c 0.8', alta: 'ventana:blanca+1.3 | balcon:blanca+1.8+baranda=balaustrada-crema', baja: 'ventana:blanca+1.9+hojas=3 | puerta:blanca+1.1+reja',
        panos: [{ de: 0.5, a: 1, y: [0.8, 6.4], mat: 'enfoscado #f0dfa2' }], adornos: [{ tipo: 'dentada', x: 0.5, y: 6.4, ancho: 9.4, alto: 0.3, color: '#efece4' }],
      },
    },
  },
  // 18: aplacado blanco entre pilastras de ladrillo rojo
  1198: {
    plantas: 2, muro: 'placas #ebe7dc', resto: 'enfoscado #dcc9a4',
    lados: {
      2: {
        remate: 'recto 0.4', alta: 'ventana:blanca+1.3+reja x3', baja: 'ventana:blanca+1.3+reja | puerta:negra+1.2+reja | ventana:blanca+1.3+reja',
        panos: [[0, 0.04], [0.32, 0.36], [0.64, 0.68], [0.96, 1]].map(([de, a]) => ({ de, a, y: [0, 7], mat: 'ladrillo #7d3326' })).concat([{ de: 0, a: 1, y: [3.05, 3.35], mat: 'ladrillo #7d3326' }]),
      },
    },
  },
  // Tres calles: trasera a Fueros, 4 de La Vicera y tanatorio (esquina con Ramón y Cajal)
  610: {
    plantas: 2, muro: 'ladrillo #cfae6c', resto: 'enfoscado #dcc9a4',
    lados: {
      5: { zocalo: 'placas #b4b2ab 0.9', alta: 'ventana:blanca+1.2+reja | _:1 | ventana:blanca+0.7*1.4+alza=0.7+cerco=#9c5a48', baja: 'garaje:gris+3+chapa | _:4' },
      4: {
        corte: 3.6, muro: 'ladrillo #c9a57c',
        alta: 'ventana:blanca+1.2+reja x3 | _:1 | ventana:blanca+1.2*1.6+arco=0.6+alza=0.8 x4', baja: 'ventana:blanca+1.2+reja | puerta:madera+1.1 | ventana:blanca+1.2+reja | _:1.5 | ventana:negra+marco=negra+2*2+alza=0.4+bajada=0 x3 | puerta:negra+marco=negra+1.6*2.3',
        panos: [{ de: 0, a: 0.44, y: [0, 0.8], mat: 'placas #d2c3a0' }, { de: 0.44, a: 1, y: [3.6, 9], mat: CREMA }, { de: 0.44, a: 1, y: [0, 3.6], mat: 'oxido #7a4630' }],
        cuerpos: [{ de: 0.52, a: 0.98, y: [3.6, 7.8], fondo: -0.5 }],
      },
      2: {
        corte: 3.6, muro: 'ladrilloLargo #ebe7dc', muroBaja: 'oxido #7a4630', alta: 'ventana:negra+marco=negra+3+hojas=4', baja: '_:2 | puerta:negra+marco=negra+1.8*2.4',
        cuerpos: [{ de: 0.04, a: 0.96, y: [3.6, 8], fondo: -0.5 }], adornos: [{ tipo: 'celosia', x: 0.25, y: 1.7, ancho: 1.6, alto: 1.6, color: '#4c4f52' }],
      },
    },
  },
  753: muroBajo(CAL, 7, 'garaje:#5d7a55+2.8+vertical | _:4'),
  989: muroBajo('enfoscado #e4d6b4', 4, '_:1 | garaje:#7d93a3+3*2.4+chapa | _:1'),
  788: { plantas: 2, muro: 'enfoscado #c9a469', resto: 'enfoscado #c9a469', lados: { 1: { remate: 'recto 0.3', alta: 'ventana:madera+1+contra=madera | ventana:madera+0.7*0.7+reja', baja: '_:1 | garaje:verde+2.9+chapa | _:1' } } },
  // Casa blanca de dos portones, en dos huellas
  1140: { plantas: 2, muro: BLANCO, resto: BLANCO, lados: { 3: { baja: '_:1 | garaje:marronOscuro+3+vertical', panos: [{ de: 0.55, a: 0.68, y: [3.9, 5], mat: 'enfoscado #d9d5ca' }] } } },
  1117: { plantas: 2, muro: BLANCO, resto: BLANCO, lados: { 0: { baja: 'garaje:marron+2.8+lamas', panos: [{ de: 0.4, a: 0.6, y: [3.6, 4.7], mat: 'enfoscado #d9d5ca' }] } } },
  716: muroBajo('piedraIrregular #c4a067', 7, 'garaje:gris+2.8+chapa | _:4'),
  // Trasera ocre; por delante, 51 de Ramón y Cajal
  642: {
    plantas: 2, muro: 'enfoscado #e2c994', resto: 'enfoscado #e2c994',
    lados: {
      1: { corte: 3.5, zocalo: 'enfoscado #6d6255 0.6', baja: '_:2 | garaje:marron+3+chapa+cerco=#d9c08f | _:2' },
      7: { muro: 'ladrillo #d9c49c', alero: 'madera 0.6', alta: 'ventana:blanca+1.2 | ventana:blanca+1.4 | ventana:blanca+1.2', baja: 'ventana:blanca+1.2+reja | cortina:beige | ventana:blanca+1.2+reja', panos: [{ de: 0.4, a: 0.62, y: [2.9, 6.6], mat: 'rugoso #ead9b5' }] },
    },
  },
  1317: { plantas: 2, muro: CAL, resto: CAL, lados: { 3: { corte: 2.9, alta: 'ventana:marron+1.1*1+alza=0.6 | _:3', baja: '_:1 | garaje:madera+3*2.6+vertical | _:2', panos: [{ de: 0.5, a: 0.515, y: [0, 5.2], mat: 'enfoscado #6d7072' }] } } },
  1136: muroBajo('enfoscado #dcc9a4', 5, 'garaje:gris+3*2.6+chapa+cerco=#9c5a48 | puerta:gris | _:2', { panos: [{ de: 0.72, a: 1, y: [0, 3.5], mat: 'enfoscado #a58f70' }] }),
  // Esquina con Bardenas: en el juego falta la planta de arriba
  739: {
    plantas: 1, muro: CAL, resto: CAL,
    lados: { 3: { baja: '_:1 | garaje:marron+2.8+chapa | _:4', panos: [{ de: 0.75, a: 1, y: [0, 0.9], mat: 'enfoscado #a59a86' }] }, 2: { muro: 'enfoscado #cfae78', baja: '_:8 | ventana:marron+0.6*0.6+alza=1.8 | _:8' } },
  },
  // 14: esquina con Bardenas Reales
  857: {
    plantas: 2, muro: 'ladrillo #cd7d54', resto: 'enfoscado #dcc9a4',
    lados: {
      5: { alero: '#a9abaa 0.6', alta: 'ventana:blanca+marco=blanca+1.8+hojas=3', baja: 'puerta:blanca+1.1' },
      4: { alero: '#a9abaa 0.6', muro: 'placas #dcc9a4', alta: 'ventana:blanca+1.2', baja: 'ventana:blanca+0.9*1.5+alza=0.8' },
      9: { alero: '#a9abaa 0.6', muro: 'placas #dcc9a4', alta: 'ventana:blanca+1.2', baja: 'ventana:blanca+0.9*1.5+alza=0.8' },
      6: { alero: '#a9abaa 0.6', muro: 'ladrillo #d99a78', corte: 3.2, alta: 'ventana:blanca+1.4 x3', baja: 'ventana:blanca+1.2 x2', cuerpos: [{ de: 0.35, a: 0.65, y: [3.2, 6.3], fondo: -0.5 }] },
    },
  },
  // 12: mirador central negro
  901: {
    plantas: 2, muro: 'placas #e8dcc0', resto: CREMA,
    lados: {
      0: {
        corte: 3.1, alero: 'madera 0.6', alta: 'ventana:marron+marco=marron+1.1 | ventana:blanca+marco=negra+2.4+hojas=3 | ventana:marron+marco=marron+1.1', baja: 'ventana:marron+marco=marron+1.2 | cortina:beige+nicho=0.9+margen=0.5 | garaje:blanca+2.6+vertical',
        cuerpos: [{ de: 0.35, a: 0.65, y: [3.1, 6], fondo: -0.55 }],
      },
    },
  },
  1272: muroBajo('enfoscado #d8c6a2', 2, '_:4', { panos: [{ de: 0.1, a: 0.3, y: [1, 2.6], mat: 'enfoscado #c4b596' }, { de: 0.55, a: 0.8, y: [2, 3.7], mat: 'enfoscado #cbbd9f' }] }),
  1518: muroBajo('enfoscado #d8c6a2', 2, 'garaje:marron+2.7*2.5+chapa'),
  // 10: sobre semisótano, con el portal hundido. La pared curva, la escalera y la columna, en src/escena/piezasCurvas.js
  1624: {
    plantas: 2, muro: BLANCO, resto: BLANCO,
    lados: {
      2: {
        hondura: 2, corte: 4, alero: '#efece4 0.7', alta: 'ventana:blanca+1.1+contra=blanca+baranda=barrotes-blanca | _:0.4 | ventana:blanca+1.1+contra=blanca+baranda=barrotes-blanca',
        baja: '_:0.5 | garaje:blanca+1.5*1.7+vertical | _:2', cuerpos: [{ de: 0.05, a: 1, y: [0, 3.95], fondo: 2 }],
        panos: [{ de: 0, a: 1, y: [0, 1.95], mat: 'piedraIrregular #c79f5c' }, { de: 0.1, a: 0.42, y: [2.35, 3.45], mat: 'enfoscado #b9c0c4' }],
      },
    },
  },
  1145: {
    plantas: 2, muro: BLANCO, zocalo: 'piedraIrregular #c79f5c 1.95', resto: BLANCO,
    lados: { 2: { corte: 4, alero: '#efece4 0.7', baja: 'ventana:blanca+1.2*1.1+alza=2.6', panos: [{ de: 0.2, a: 0.6, y: [0.8, 1.2], mat: 'enfoscado #e4e2da' }] } },
  },
  // 8: franja corrida de ventanas sobre bajo negro
  911: {
    plantas: 2, muro: BLANCO, muroBaja: 'placas #2f3133', resto: BLANCO,
    lados: { 3: { corte: 3.2, muroBaja: 'placas #2f3133', cornisa: '#3a3c3e 0.2', alta: 'galeria:8.6*1.2', baja: 'garaje:grisOscuro+2.7+paneles | puerta:grisOscuro+1.1 | ventana:grisOscuro+marco=grisOscuro+2.6*2.1+alza=0.2+bajada=0+hojas=3' } },
  },
  // Trasera encalada; por delante, 31 de Ramón y Cajal
  628: {
    plantas: 2, muro: CAL, resto: CAL,
    lados: {
      1: { alta: 'ventana:madera+marco=madera+0.7*0.8 x3', baja: 'garaje:gris+2.8+chapa+cerco=madera | ventana:madera+0.9 x2' },
      7: { muro: 'enfoscado #efdcd5', alta: 'balcon:blanca+1.1+moldura+contra=blanca x2', baja: 'puerta:madera+1+moldura+reja | _:1 | garaje:blanca+2.6+lamas+moldura' },
    },
  },
  1169: { plantas: 2, muro: CAL, zocalo: 'piedraIrregular #a8916a 0.8', resto: CAL, lados: { 0: { alta: 'ventana:madera+0.9*1+bajada=1 x2', baja: 'garaje:#cfa15f+2.8+chapa | _:5' } } },
  1205: { plantas: 2, muro: 'enfoscado #e9cfb8', resto: 'enfoscado #e9cfb8', lados: { 3: { baja: 'garaje:madera+2.8+vertical | _:5', panos: [{ de: 0.22, a: 0.32, y: [3.8, 4.9], mat: 'enfoscado #d6bba3' }, { de: 0.62, a: 0.72, y: [3.8, 4.9], mat: 'enfoscado #d6bba3' }] } } },
  // Trasera ocre; por delante, 25 de Ramón y Cajal
  640: {
    plantas: 2, muro: 'encalada #cfae78', resto: 'encalada #cfae78',
    lados: {
      9: { baja: 'garaje:gris+2.8+chapa | _:5', panos: [{ de: 0.55, a: 0.65, y: [3.6, 4.7], mat: 'enfoscado #b99a68' }] },
      7: { muro: 'ladrillo #a8452f', zocalo: 'enfoscado #efece4 0.8', alta: 'ventana:blanca+1.2+nicho=0.2+margen=0.05 x3', baja: 'cortina:beige | ventana:blanca+1.2 x2' },
    },
  },
  990: muroBajo('enfoscado #e4d6b4', 0, 'garaje:roja+2.8+chapa | _:4'),
  1002: { ...muroBajo(BLANCO, 1, 'garaje:gris+2.8+chapa | _:4'), zocalo: 'enfoscado #9a9c98 0.6' },
  // Chalé de ladrillo, esquina con Bécquer: el Catastro lo parte en tres huellas
  1655: {
    murete: 1, plantas: 2, muro: 'ladrillo #a4553c', resto: 'ladrillo #a4553c',
    lados: { 4: { corte: 1.4, muroBaja: BLANCO, alero: 'blanca 0.5', alta: 'ventana:blanca+2.4+hojas=3+alza=1', baja: 'ventana:grisOscuro+0.8*0.4+alza=0.7 x2' }, 5: { corte: 1.4, muroBaja: BLANCO } },
  },
  1586: { plantas: 2, muro: 'ladrillo #a4553c', resto: 'ladrillo #a4553c', lados: { 0: { corte: 1.4, muroBaja: BLANCO, alta: 'puerta:madera+1' } } },
  1287: {
    murete: 1, plantas: 1, muro: 'ladrillo #a4553c', resto: 'ladrillo #a4553c',
    lados: {
      2: { corte: 1.4, muroBaja: BLANCO, alero: 'blanca 0.5', alta: 'puerta:madera+1 | _:1.2', cuerpos: [{ de: 0.05, a: 0.95, y: [1.4, 4.4], fondo: 1.2, baranda: 'barrotes negra' }, { de: 0.88, a: 0.95, y: [1.4, 4.4], fondo: 0.05, mat: BLANCO }] },
      1: { corte: 1.4, muroBaja: BLANCO, alero: 'blanca 0.5', alta: 'ventana:blanca+2.2+hojas=3', baja: 'ventana:grisOscuro+2.6*0.5+alza=0.6+hojas=4+reja' },
      13: { corte: 1.4, muroBaja: BLANCO, alero: 'blanca 0.5', alta: 'ventana:blanca+2.2+hojas=3', baja: 'ventana:grisOscuro+2.6*0.5+alza=0.6+hojas=4+reja' },
    },
  },
  1127: { plantas: 1, muro: 'enfoscado #d6c4a0', resto: 'enfoscado #d6c4a0', lados: { 0: { baja: 'ventana:marron+1+bajada=1 | ventana:blanca+1+reja' }, 1: { muro: 'enfoscado #e4d6b4', adornos: [{ tipo: 'hiedra', x: 0.4, y: 2.2, ancho: 3.5, alto: 1.8, color: '#4f6b35' }] }, 2: {} } },
  // Casa encalada en dos huellas
  1547: { plantas: 2, muro: CAL, resto: CAL, lados: { 1: { corte: 2.8, baja: 'garaje:verde+2.6*2.4+chapa' } } },
  1564: { plantas: 2, muro: CAL, resto: CAL, lados: { 3: { corte: 2.8, alta: 'ventana:madera+0.9*1+alza=0.7+contra=madera' } } },
  1318: muroBajo('bloque #d2c3a0', 3, '_:0.6 | garaje:blanca+3.4*2.5+paneles+cerco=#3f6a96 | _:0.6'),
  // Encalada arriba y de piedra abajo, en dos huellas
  1482: { plantas: 2, muro: CAL, muroBaja: 'piedraIrregular #a8916a', resto: CAL, lados: { 1: { muroBaja: 'piedraIrregular #a8916a', baja: 'garaje:verde+2.8+chapa', panos: [{ de: 0.4, a: 0.6, y: [3.9, 5], mat: 'enfoscado #cfc7b5' }] } } },
  1011: { plantas: 2, muro: CAL, muroBaja: 'piedraIrregular #a8916a', resto: CAL, lados: { 0: { muroBaja: 'piedraIrregular #a8916a', alta: 'ventana:verde+0.9+contra=verde' } } },
  946: muroBajo('enfoscado #a9a69d', 3, '_:0.8 | garaje:gris+4*2.8+chapa | _:1.5', { panos: [{ de: 0.75, a: 1, y: [0, 3.8], mat: 'piedraIrregular #a8916a' }] }),
  1087: muroBajo('enfoscado #cfc2a6', 3, 'garaje:gris+3*2.6+chapa'),
  1027: { plantas: 1, muro: 'enfoscado #cfc2a6', resto: 'enfoscado #cfc2a6', lados: { 5: {}, 4: {} } },
  1305: { plantas: 1, muro: 'encalada #ddd5c4', resto: 'encalada #ddd5c4', lados: { 0: {}, 4: {}, 5: {} } },
};
