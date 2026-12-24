// Calle San Francisco Javier, acera norte, del 1A al 15: el tramo de muestra (PLAN_FACHADAS, fase 2).
// Los huecos van en su orden, de izquierda a derecha desde la calle; sin medir (nivel B)
const BLANCO_LARGO = 'ladrilloLargo #e9e5da';
const BASE_VERTICAL = 'ladrilloVertical #d9d2c2 0.6';
const PIEDRA_BLANCA = 'piedraIrregular #dcd6c8';

export const SAN_FRANCISCO_JAVIER = {
  // 1A: mitad blanca con balcón sobre el garaje y mitad de ladrillo rojo
  1207: {
    plantas: 2, muro: 'ladrillo #a4553c', resto: 'enfoscado #ded6c6',
    lados: {
      7: { alero: 'madera 0.5', muro: 'enfoscado #f1efe8', baja: 'garaje:blanca+2.5+paneles', alta: 'balcon:blanca+1.5+baranda=barrotes-blanca' },
      3: { alero: 'madera 0.5', baja: 'ventana:blanca+1.3', alta: 'ventana:blanca+1.3' },
      4: {},
      8: { muro: 'enfoscado #f1efe8' },
    },
  },
  // 1: galería acristalada negra
  853: {
    plantas: 2, muro: BLANCO_LARGO, zocalo: BASE_VERTICAL, resto: 'enfoscado #ded8ca',
    lados: {
      3: { alta: 'galeria:4.2', baja: 'cortina:1.1+beige | ventana:blanca+1.4', cuerpos: [{ de: 0.08, a: 0.42, y: [0, 2.6], fondo: 0.7 }] },
      1: { alta: 'ventana:blanca+1.5', baja: 'ventana:blanca+1.5' },
    },
  },
  // Cochera con terraza encima
  1391: {
    plantas: 1, muro: BLANCO_LARGO, resto: 'enfoscado #ded8ca',
    lados: { 3: { baja: 'garaje:marron+2.9*2.6+paneles' } },
  },
  // 3: terraza corrida con peto y porche
  1371: {
    plantas: 2, muro: BLANCO_LARGO, zocalo: BASE_VERTICAL, resto: 'enfoscado #ded8ca',
    lados: {
      3: {
        corte: 3.2, alero: 'madera 0.6',
        baja: 'garaje:marron+2.6+vertical | _:0.6 | cortina:beige+1 | ventana:marron+marco=marron+1.3+rejaCurva',
        alta: 'ventana:marron+marco=marron+1.7*1.9+alza=0.15 | ventana:marron+marco=marron+1.7*1.9+alza=0.15',
        cuerpos: [
          { de: 0.36, a: 0.97, y: [0, 2.75], fondo: 1.1 },
          { de: 0.03, a: 0.97, y: [3.2, 7], fondo: 1.4, peto: true },
          { de: 0.485, a: 0.515, y: [4.15, 7], fondo: 0, mat: 'enfoscado #f1efe8' },
          { de: 0.33, a: 0.36, y: [0, 2.75], fondo: 0, mat: 'enfoscado #f1efe8' },
        ],
      },
    },
  },
  // Esquina oeste de la calle corta
  809: {
    plantas: 2, muro: BLANCO_LARGO, zocalo: BASE_VERTICAL,
    lados: {
      4: { alta: 'ventana:marron+marco=marron+hojas=3+2.2', baja: 'garaje:marron+2.7+paneles' },
      3: { alta: 'ventana:marron+marco=marron+1.3 x2', baja: 'ventana:marron+marco=marron+1.1*0.9+reja x2' },
    },
  },
  // 5: cuerpo volado con galería sobre piedra blanca; hastial beige al costado
  912: {
    plantas: 2, muro: 'ladrillo #dbc7a0', resto: 'enfoscado #d9c7a4',
    lados: {
      1: {
        corte: 3, muroBaja: PIEDRA_BLANCA,
        alta: 'galeria:4.6+marco=blanca | ventana:blanca+1.4',
        baja: 'ventana:blanca+1.3+reja | garaje:marron+2.6+vertical | puerta:madera+1',
        cuerpos: [{ y: [3, 6.9], fondo: -0.5 }, { de: 0.78, a: 0.98, y: [0, 2.7], fondo: 0.8 }],
      },
      2: { muro: 'enfoscado #d9c7a4', zocalo: 'enfoscado #6e2a26 0.8', baja: '_:3 | ventana:marron+1.1+reja | _:3' },
      5: { muroBaja: PIEDRA_BLANCA, alta: 'ventana:blanca+1.2' },
    },
  },
  // 7: ladrillo claro y porche en alto sobre basamento de piedra
  903: {
    plantas: 2, muro: 'ladrillo #d8bf95', resto: 'enfoscado #ddcfb2',
    lados: {
      3: { alta: 'ventana:blanca+1.2 x2', baja: 'garaje:blanca+2.8+paneles' },
      11: {
        corte: 1.6, muroBaja: PIEDRA_BLANCA, alta: 'puerta:madera+1',
        cuerpos: [
          { de: 0.06, a: 0.94, y: [1.6, 4.5], fondo: 1.2, baranda: 'barrotes negra' },
          { de: 0.88, a: 0.96, y: [1.6, 4.5], fondo: 0.05, mat: 'enfoscado #f1efe8' },
        ],
        escaleras: [{ de: 0, a: 0.6, alto: 1.6, sube: 'derecha', fondo: 0.95 }],
      },
    },
  },
  // 9: una planta, entrada retranqueada y cuerpo saliente
  761: {
    plantas: 1, muro: 'ladrillo #d9c49c', zocalo: 'enfoscado #efece4 0.9', resto: 'ladrillo #d9c49c',
    lados: {
      6: { baja: 'ventana:marron+marco=marron+1.3 | puerta:madera+1' },
      0: { baja: 'ventana:marron+marco=marron+1.2' },
      4: { baja: 'ventana:blanca+2.2+hojas=4' },
      5: {},
    },
  },
  // 11: elevada sobre basamento de piedra (en el Catastro, cobertizo)
  1713: {
    plantas: 1, muro: 'ladrillo #b98a5e', resto: 'enfoscado #d6c4a6',
    lados: {
      4: {
        corte: 1.7, muroBaja: PIEDRA_BLANCA,
        alta: 'ventana:marronOscuro+marco=marronOscuro+1.6 | puerta:madera+1',
        cuerpos: [
          { de: 0.05, a: 0.95, y: [1.7, 4.6], fondo: 1.2, baranda: 'tubos gris' },
          { de: 0.52, a: 0.57, y: [1.7, 4.6], fondo: 0.05, mat: 'enfoscado #f1efe8' },
        ],
      },
    },
  },
  // Entre la 11 y la 13
  802: {
    plantas: 2, muro: 'ladrillo #b98a5e', resto: 'enfoscado #d6c4a6',
    lados: {
      0: {
        alta: 'ventana:marronOscuro+marco=marronOscuro+1.4 x2',
        baja: '_:1.6 | garaje:marronOscuro+2.8+vertical',
        escaleras: [{ de: 0, a: 0.34, alto: 1.7, sube: 'izquierda', fondo: 0.95, mat: PIEDRA_BLANCA }],
      },
    },
  },
  // 13: cuerpo volado y balcón corrido retranqueado
  746: {
    plantas: 2, muro: 'ladrillo #dcc8a2', resto: 'ladrillo #dcc8a2',
    lados: {
      8: {
        corte: 3.3, baja: 'garaje:gris+3.4*2.8+chapa | ventana:marron+marco=madera+1.2',
        alta: 'ventana:marron+marco=marron+1.5 | puerta:marron+1.1 | ventana:marron+marco=marron+1.2',
        cuerpos: [{ de: 0.38, a: 1, y: [3.3, 6.6], fondo: 1, baranda: 'tubos marron' }],
      },
      6: { corte: 3.3, baja: 'ventana:marron+marco=madera+1.2', alta: 'ventana:marron+marco=marron+1.3' },
      4: { corte: 3.3, baja: 'cortina:beige+1' },
      2: { corte: 3.3, baja: '_:1' },
    },
  },
  // 15: adosado con ojo de buey (el modelo sirve para otras 11 casas)
  1152: {
    plantas: 2, muro: 'enfoscado #f1efe8', zocalo: 'enfoscado #9c3d30 0.7', resto: 'enfoscado #e9e4d8',
    lados: {
      3: {
        corte: 3, baja: 'ventana:blanca+1.7+hojas=2+bajada=0 | puerta:madera+1 | garaje:blanca+2.6+paneles',
        alta: 'ventana:crema+1.6 | ojo | ventana:crema+1.3',
        panos: [{ y: [2.75, 3.15], mat: 'teja #a8623f' }],
      },
    },
  },
};
