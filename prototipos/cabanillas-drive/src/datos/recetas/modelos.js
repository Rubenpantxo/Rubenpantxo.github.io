// Casas que se repiten (PLAN_FACHADAS, fase 4): una receta por casa, sacada del modelo de su hilera y de lo
// que la distingue. Se pueden retocar a mano: ya no se vuelven a generar. Formato: src/escena/recetas.js
export const MODELOS = {
  // --- Calle Bardenas Reales
  800: { // Costado de la 2 de Jai Alai
    plantas: 2, muro: 'ladrillo #d79a7c', resto: 'ladrillo #d79a7c', murete: 0.9,
    lados: {
      0: { muroBaja: 'ladrilloLargo #8d8b87', corte: 2.9, cuerpos: [{ de: 0, a: 0.2, y: [0, 9], fondo: 0.8, mat: 'ladrillo #a8322a' }], baja: 'puerta:grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.5*0.45+alza=1.5+bajada=0 | garaje:blanca+2.5+paneles', alta: '_:1 | ventana:grisOscuro+marco=grisOscuro+0.7*1.6+alza=0.6+bajada=0 | ventana:grisOscuro+marco=grisOscuro+2*0.95+alza=0.9+bajada=0' },
      7: { muro: 'ladrillo #d79a7c', alta: 'ventana:grisOscuro+marco=grisOscuro+2.4*0.8+bajada=0 | _:4' },
    },
  },
  1034: { // Entre la 1 y la 2 · Cochera
    plantas: 1, muro: 'enfoscado #dcc9a4', resto: 'enfoscado #dcc9a4',
    lados: {
      1: { muro: 'enfoscado #dcc9a4', baja: 'garaje:crema+2.8' },
    },
  },
  1047: { // Junto a la 38 de Caballeros · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      0: { muro: 'enfoscado #f1efe8', baja: 'garaje:blanca+2.7+paneles' },
    },
  },
  1082: { // Siguiente cuerpo · Cochera
    plantas: 1, muro: 'enfoscado #ead9b5', resto: 'enfoscado #ead9b5',
    lados: {
      4: { muro: 'enfoscado #ead9b5', baja: '_:6 | garaje:#7a3b30+2.8+chapa' },
    },
  },
  1209: { // Junto a la 50 de San Francisco Javier · Cochera
    plantas: 1, muro: 'rugoso #f1efe8', resto: 'rugoso #f1efe8',
    lados: {
      3: { muro: 'rugoso #f1efe8', baja: 'garaje:naranja+2.6+lamas' },
    },
  },
  1227: { // Junto a la 52 · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      2: { muro: 'enfoscado #f1efe8', baja: 'garaje:gris+2.8+chapa' },
    },
  },
  1412: { // Garaje de la 14 · Cochera
    plantas: 1, muro: 'ladrillo #d79a7c', resto: 'ladrillo #d79a7c',
    lados: {
      2: { muro: 'ladrillo #d79a7c', baja: 'garaje:blanca+2.6', remateBaranda: 'barrotes negra' },
    },
  },
  // --- Calle Caballeros de Jerusalén
  527: { // 88/90/92 · Nave
    plantas: 1, muro: 'chapa #d6d7d4', resto: 'chapa #d6d7d4',
    lados: {
      1: { muro: 'chapa #d6d7d4', zocalo: 'placas #ead9b5 2.4', baja: '_:4 | garaje:blanca+marco=negra+4*4.4+paneles | garaje:blanca+marco=negra+4*4.4+paneles | garaje:blanca+marco=negra+4*4.4+paneles | _:4' },
      0: { muro: 'chapa #d6d7d4', zocalo: 'placas #ead9b5 2.4', baja: '_:4' },
    },
  },
  551: { // 72 · Nave
    plantas: 1, muro: 'adobe #dcc9a4', resto: 'adobe #dcc9a4',
    lados: {
      2: { muro: 'adobe #dcc9a4', baja: 'ventana:gris+marco=gris+3*0.7+alza=5.0+hojas=4+bajada=0 | _:2 | ventana:gris+marco=gris+3*0.7+alza=5.0+hojas=4+bajada=0' },
      3: { muro: 'enfoscado #f1efe8', zocalo: 'piedraIrregular #c4ab7c 2.6', baja: '_:4 | ventana:gris+marco=gris+1.8*0.7+alza=5.0+bajada=0 | ventana:gris+marco=gris+1.8*0.7+alza=5.0+bajada=0 | ventana:gris+marco=gris+1.8*0.7+alza=5.0+bajada=0 | puerta:verde | _:4' },
    },
  },
  554: { // 99 · Nave
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      1: { muro: 'enfoscado #f1efe8', remate: 'escalonado 0.9', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:gris+4*4.2+chapa | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  558: { // 91 · Nave
    plantas: 1, muro: 'enfoscado #ead9b5', resto: 'enfoscado #ead9b5',
    lados: {
      1: { muro: 'enfoscado #ead9b5', remate: 'escalonado 0.9', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:gris+4*4.2+chapa | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  559: { // 94 · Nave
    plantas: 1, muro: 'chapa #e8e8e4', resto: 'chapa #e8e8e4',
    lados: {
      2: { muro: 'chapa #e8e8e4', zocalo: 'bloque #dcc9a4 2.4', cornisa: '#3f6ea5 0.3', baja: 'ventana:gris+marco=gris+1.8*0.7+alza=5.0+bajada=0 | garaje:#3f6ea5+4*4.2+chapa | _:3' },
    },
  },
  563: { // 89 · Nave
    plantas: 1, muro: 'enfoscado #ead9b5', resto: 'enfoscado #ead9b5',
    lados: {
      1: { muro: 'enfoscado #ead9b5', baja: 'garaje:gris+3.4*3.6 | ventana:gris+marco=gris+1.8*0.7+alza=3.5+bajada=0' },
      2: { muro: 'enfoscado #ead9b5', baja: 'ventana:gris+marco=gris+1.8*0.7+alza=3.7+bajada=0 | _:3 | ventana:gris+marco=gris+1.8*0.7+alza=3.7+bajada=0 | _:3 | ventana:gris+marco=gris+1.8*0.7+alza=3.7+bajada=0 | _:3 | ventana:gris+marco=gris+1.8*0.7+alza=3.7+bajada=0' },
    },
  },
  564: { // 103 · Nave
    plantas: 1, muro: 'bloque #b9bbba', resto: 'bloque #b9bbba',
    lados: {
      2: { muro: 'bloque #b9bbba', cornisa: '#6e2a26 0.3', baja: 'ventana:gris+marco=gris+1.8*0.7+alza=4.2+bajada=0 | garaje:blanca+4*4.2+chapa | ventana:gris+marco=gris+1.8*0.7+alza=4.2+bajada=0' },
    },
  },
  565: { // 93 · Nave
    plantas: 1, muro: 'enfoscado #ead9b5', resto: 'enfoscado #ead9b5',
    lados: {
      3: { muro: 'enfoscado #ead9b5', remate: 'escalonado 0.9', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:gris+4*4.2+chapa | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  567: { // 101 · Nave
    plantas: 1, muro: 'bloque #dcc9a4', resto: 'bloque #dcc9a4',
    lados: {
      2: { muro: 'bloque #dcc9a4', baja: 'ventana:marron+marco=marron+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:gris+4*4.2+chapa | ventana:marron+marco=marron+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  574: { // 23 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f1efe8', zocalo: 'enfoscado #eab983 0.8', resto: 'enfoscado #f1efe8',
    lados: {
      5: { baja: 'ventana:blanca+reja+1.3 | puerta:blanca+nicho=0.6+margen=0.15 | ventana:blanca+reja+0.8*0.8+reja | ventana:blanca+reja+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 0, y: 3.3, color: '#b9bbba' }] },
      4: { muro: 'enfoscado #ead9b5', panos: [{ de: 0.3, a: 0.72, mat: 'enfoscado #b9d8a8' }], baja: 'ventana:blanca+1.2 | ventana:blanca+1.2 | galeria:3.4*1.9+alza=0.3+marco=blanca | puerta:blanca+1.6 | galeria:3.4*1.9+alza=0.3+marco=blanca | _:5' },
    },
  },
  577: { // 97 · Nave
    plantas: 1, muro: 'enfoscado #ead9b5', resto: 'enfoscado #ead9b5',
    lados: {
      1: { muro: 'enfoscado #ead9b5', remate: 'escalonado 0.9', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:gris+4*4.2+chapa | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  579: { // 95 · Nave
    plantas: 1, muro: 'enfoscado #efcdb6', resto: 'enfoscado #efcdb6',
    lados: {
      2: { muro: 'enfoscado #efcdb6', remate: 'escalonado 0.9', baja: '_:2 | garaje:gris+4*4.2+chapa | _:2' },
    },
  },
  587: { // 44 · Nave
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      0: { muro: 'enfoscado #f1efe8', zocalo: 'enfoscado #8a5a40 0.9', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:crema+4*4.2+chapa | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  612: { // 37 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      8: { baja: 'ventana:grisOscuro+marco=grisOscuro+bajada=0+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.61, color: '#b9bbba' }] },
      6: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:grisOscuro+marco=grisOscuro+bajada=0+1.3' },
    },
  },
  618: { // 17 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #ead9b5', zocalo: 'enfoscado #e9b697 0.8', resto: 'enfoscado #ead9b5',
    lados: {
      1: { baja: 'ventana:madera+marco=madera+1.3 | ventana:madera+marco=madera+0.8*0.8 | puerta:madera+nicho=0.6+margen=0.15 | ventana:madera+marco=madera+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 3.3, color: '#f1efe8' }] },
    },
  },
  623: { // 27 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f0dfa2', resto: 'enfoscado #f0dfa2',
    lados: {
      5: { baja: 'ventana:blanca+1.3 | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+0.8*0.8 | ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 0, y: 3.3, color: '#f1efe8' }] },
    },
  },
  625: { // 20
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      3: { muro: 'enfoscado #f1efe8', zocalo: 'enfoscado #6d7072 3.6', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
      2: { muro: 'enfoscado #f1efe8', zocalo: 'enfoscado #6d7072 3.6', baja: 'ventana:gris+marco=gris+1.2*0.8+alza=1.5+bajada=0 | garaje:gris+3+paneles' },
    },
  },
  636: { // 96 · Nave
    plantas: 1, muro: 'chapa #e8e8e4', resto: 'chapa #e8e8e4',
    lados: {
      2: { muro: 'chapa #e8e8e4', zocalo: 'bloque #dcc9a4 2.4', cornisa: '#3f6ea5 0.3', baja: 'garaje:#3f6ea5+4*4.2+chapa' },
    },
  },
  637: { // 98 · Nave
    plantas: 1, muro: 'chapa #e8e8e4', resto: 'chapa #e8e8e4',
    lados: {
      3: { muro: 'chapa #e8e8e4', zocalo: 'bloque #dcc9a4 2.4', cornisa: '#3f6ea5 0.3', baja: 'garaje:#3f6ea5+4*4.2+chapa' },
    },
  },
  683: { // 25 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #dcc9a4', zocalo: 'placas #f1efe8 0.8', resto: 'enfoscado #dcc9a4',
    lados: {
      5: { baja: 'ventana:blanca+1.3 | cortina:beige+nicho=0.6+margen=0.15 | ventana:blanca+0.8*0.8 | ventana:blanca+1.3' },
      3: { baja: 'ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 3.3, color: '#f1efe8' }] },
      6: { muro: 'enfoscado #6f7a63', zocalo: 'placas #dcc9a4 0.8', baja: 'ventana:blanca | ventana:blanca | puerta:blanca | garaje:blanca' },
    },
  },
  699: { // 15 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f0dfa2', zocalo: 'enfoscado #cfa15f 0.8', resto: 'enfoscado #f0dfa2',
    lados: {
      9: { baja: 'ventana:crema+reja+1.3 | puerta:madera+nicho=0.6+margen=0.15 | ventana:crema+reja+0.8*0.8+reja | ventana:crema+reja+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 0, y: 3.3, color: '#f1efe8' }] },
    },
  },
  738: { // 43 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #dfd9cb', zocalo: 'laja #6f7a63 0.8', resto: 'enfoscado #dfd9cb',
    lados: {
      7: { baja: 'ventana:blanca+1.3 | ventana:blanca+0.8*0.8 | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.58, color: '#b9bbba' }] },
      6: { muro: 'enfoscado #f1efe8', zocalo: 'laja #6f7a63 0.8', baja: 'ventana:blanca+1.6+bajada=0' },
    },
  },
  740: { // Entre la 64 y la 60 · Cochera
    plantas: 1, muro: 'ladrilloViejo #8a5a40', resto: 'ladrilloViejo #8a5a40',
    lados: {
      0: { muro: 'ladrilloViejo #8a5a40', baja: 'garaje:gris+2.6*2.1+chapa' },
    },
  },
  742: { // 41 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #c9764a', zocalo: 'rugoso #dcc9a4 0.8', resto: 'enfoscado #c9764a',
    lados: {
      6: { baja: 'ventana:blanca+cerco=blanca+1.3 | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+cerco=blanca+0.8*0.8 | ventana:blanca+cerco=blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 0, y: 2.3, color: '#f1efe8' }] },
    },
  },
  801: { // Junto a la casa de la esquina · Cochera
    plantas: 1, muro: 'laja #8a5a40', resto: 'laja #8a5a40',
    lados: {
      9: { muro: 'laja #8a5a40', baja: 'garaje:gris+2.5+chapa+cerco=roja' },
    },
  },
  944: { // 13 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #d6d7d4', zocalo: 'enfoscado #b9bbba 0.8', resto: 'enfoscado #d6d7d4',
    lados: {
      1: { baja: 'ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 3.15, color: '#b9bbba' }] },
      9: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+1.3' },
    },
  },
  977: { // 21 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #dfd9cb', zocalo: 'enfoscado #e6b8b0 0.8', resto: 'enfoscado #dfd9cb',
    lados: {
      1: { baja: 'ventana:blanca+1.3 | ventana:blanca+0.8*0.8 | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.66, color: '#eab983' }] },
    },
  },
  993: { // 35 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #dfd9cb', resto: 'enfoscado #dfd9cb',
    lados: {
      4: { baja: 'ventana:blanca+1.3 | ventana:blanca+0.8*0.8 | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.03, color: '#b9bbba' }] },
    },
  },
  994: { // 19 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #d6d7d4', zocalo: 'enfoscado #b9bbba 0.8', resto: 'enfoscado #d6d7d4',
    lados: {
      1: { baja: 'ventana:blanca+1.3 | ventana:blanca+0.8*0.8 | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 3.0, color: '#b9bbba' }] },
    },
  },
  995: { // 61 · Casa con arcos y piedra
    plantas: 2, muro: 'enfoscado #ead9b5', zocalo: 'sillarRugoso #c4ab7c 0.9', resto: 'enfoscado #dfd9cb',
    lados: {
      3: { alero: '#6e2a26 0.6', baja: 'garaje:blanca+2.4+paneles | puerta:madera+1.1*2.4+cerco=#6e2a26+arco=0.5 | ventana:blanca+1.4+cerco=#6e2a26', alta: 'ventana:blanca+2.6*1.4+hojas=4+arco=0.35+cerco=#6e2a26 | ventana:blanca+1.2+cerco=#6e2a26' },
    },
  },
  997: { // 53 · Casa con arcos y piedra
    plantas: 2, muro: 'piedraIrregular #cdb892', zocalo: 'sillarRugoso #c4ab7c 0.9', resto: 'enfoscado #dfd9cb',
    lados: {
      3: { alero: '#8a5a40 0.6', baja: 'garaje:blanca+2.4+paneles | puerta:madera+1.1*2.4+cerco=#e9b697+arco=0.5 | ventana:blanca+1.4+cerco=#e9b697', alta: 'ventana:blanca+2.6*1.4+hojas=4+arco=0.35+cerco=#e9b697 | ventana:blanca+1.2+cerco=#e9b697' },
    },
  },
  1018: { // 33/35 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      1: { baja: 'ventana:#d9a99c+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.0, color: '#b9bbba' }] },
      7: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:#d9a99c+1.3' },
    },
  },
  1022: { // 67 · Casa con arcos y piedra
    plantas: 2, muro: 'enfoscado #dfd9cb', zocalo: 'sillarRugoso #c4ab7c 0.9', resto: 'enfoscado #dfd9cb',
    lados: {
      1: { alero: '#8a5a40 0.6', baja: 'puerta:madera+1.1*2.4+cerco=#dfd9cb+arco=0.5 | ventana:madera+marco=madera+1.4+cerco=#dfd9cb', alta: 'ventana:madera+marco=madera+2.6*1.4+hojas=4+arco=0.35+cerco=#dfd9cb | ventana:madera+marco=madera+1.2+cerco=#dfd9cb' },
      0: { muro: 'enfoscado #f1efe8', zocalo: 'sillarRugoso #c4ab7c 0.9', alero: '#8a5a40 0.6', baja: '_:3', alta: '_:2 | ventana:blanca+0.8*0.8 | ventana:blanca+0.8*0.8 | _:2' },
    },
  },
  1026: { // 59 · Casa con arcos y piedra
    plantas: 2, muro: 'piedraIrregular #cdb892', zocalo: 'sillarRugoso #c4ab7c 0.9', resto: 'enfoscado #dfd9cb',
    lados: {
      1: { alero: '#8a5a40 0.6', panos: [{ de: 0.4, a: 0.6, mat: 'enfoscado #f1efe8' }], baja: 'puerta:blanca+1.1*2.4+cerco=#f1efe8 | ventana:blanca+1.4+cerco=#f1efe8', alta: 'ventana:blanca+2.6*1.4+hojas=4+arco=0.35+cerco=#f1efe8 | ventana:blanca+1.2+cerco=#f1efe8' },
    },
  },
  1028: { // 65 · Casa con arcos y piedra
    plantas: 2, muro: 'enfoscado #f1efe8', zocalo: 'sillarRugoso #c4ab7c 0.9', resto: 'enfoscado #dfd9cb',
    lados: {
      6: { alero: '#8a5a40 0.6', panos: [{ de: 0.4, a: 0.6, mat: 'piedraIrregular #9a9c98' }], baja: 'puerta:madera+1.1*2.4+cerco=#f1efe8+arco=0.5' },
      2: { alero: '#8a5a40 0.6', panos: [{ de: 0.4, a: 0.6, mat: 'piedraIrregular #9a9c98' }], baja: 'ventana:grisOscuro+marco=grisOscuro+1.4+cerco=#f1efe8', alta: 'ventana:grisOscuro+marco=grisOscuro+2.6*1.4+hojas=4+arco=0.35+cerco=#f1efe8 | ventana:grisOscuro+marco=grisOscuro+1.2+cerco=#f1efe8' },
    },
  },
  1031: { // 63 · Casa con arcos y piedra
    plantas: 2, muro: 'piedraIrregular #cdb892', zocalo: 'sillarRugoso #c4ab7c 0.9', resto: 'enfoscado #dfd9cb',
    lados: {
      2: { alero: '#8a5a40 0.6', baja: 'puerta:crema+1.1*2.4+cerco=#ead9b5+arco=0.5 | ventana:blanca+1.4+cerco=#ead9b5', alta: 'ventana:blanca+2.6*1.4+hojas=4+arco=0.35+cerco=#ead9b5 | ventana:blanca+1.2+cerco=#ead9b5' },
    },
  },
  1045: { // 57 · Casa con arcos y piedra
    plantas: 2, muro: 'enfoscado #f1efe8', zocalo: 'sillarRugoso #c4ab7c 0.9', resto: 'enfoscado #dfd9cb',
    lados: {
      6: { alero: '#8a5a40 0.6', baja: 'puerta:madera+1.1*2.4+cerco=#b9bbba+arco=0.5 | ventana:madera+marco=madera+1.4+cerco=#b9bbba', alta: 'ventana:madera+marco=madera+2.6*1.4+hojas=4+arco=0.35+cerco=#b9bbba | ventana:madera+marco=madera+1.2+cerco=#b9bbba' },
    },
  },
  1061: { // Junto a la 6 · Cochera
    plantas: 1, muro: 'enfoscado #cfa15f', resto: 'enfoscado #cfa15f',
    lados: {
      0: { muro: 'enfoscado #cfa15f', baja: 'garaje:granate+2.5+chapa' },
    },
  },
  1075: { // 45 · Casa con balcón en ménsula
    plantas: 2, muro: 'ladrillo #d79a7c', resto: 'enfoscado #e6dac0',
    lados: {
      3: { alero: '#b5603f 0.4', baja: 'cortina:beige | ventana:blanca+reja+1', alta: 'ventana:blanca+1.4+volada=#d79a7c | balcon:blanca+1.2+mensula | ventana:blanca+reja+1' },
      4: { remate: 'escalonado 0.6', baja: '_:3', alta: 'ventana:blanca+0.7*1.3 | _:3' },
    },
  },
  1077: { // 39 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f1efe8', zocalo: 'enfoscado #b9bbba 0.8', resto: 'enfoscado #f1efe8',
    lados: {
      3: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+1.3' },
      1: { baja: 'ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.18, color: '#b9bbba' }] },
    },
  },
  1078: { // 31 · Casa baja pareada
    plantas: 1, muro: 'ladrillo #8a5a40', zocalo: 'laja #dcc9a4 0.8', resto: 'ladrillo #8a5a40',
    lados: {
      4: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+1.3' },
      2: { baja: 'ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.12, color: '#f1efe8' }] },
    },
  },
  1170: { // Tercera de la hilera · Adosado naranja con bajo de ladrillo
    plantas: 2, muro: 'enfoscado #eab983', resto: 'enfoscado #eab983',
    lados: {
      5: { baja: 'garaje:blanca+2.4 | puerta:madera+0.9+nicho=0.7+margen=0.1', alta: 'ventana:blanca+1.6+marco=roja+contra=blanca' },
      3: { muroBaja: 'ladrillo #d9c08f', baja: 'ventana:blanca+1.4+marco=roja', alta: 'ventana:blanca+1.2+marco=roja+contra=blanca' },
    },
  },
  1172: { // Cuarta de la hilera · Adosado naranja con bajo de ladrillo
    plantas: 2, muro: 'enfoscado #eab983', resto: 'enfoscado #eab983',
    lados: {
      5: { muroBaja: 'ladrillo #d9c08f', baja: 'ventana:blanca+1.4+marco=roja', alta: 'ventana:blanca+1.2+marco=roja+contra=blanca' },
      3: { baja: 'garaje:blanca+2.4 | puerta:madera+0.9+nicho=0.7+margen=0.1', alta: 'ventana:blanca+1.6+marco=roja+contra=blanca' },
    },
  },
  1176: { // 69 · Adosado naranja con bajo de ladrillo
    plantas: 2, muro: 'enfoscado #eab983', resto: 'enfoscado #eab983',
    lados: {
      1: { baja: 'garaje:gris+2.4 | puerta:madera+0.9+nicho=0.7+margen=0.1', alta: 'ventana:blanca+1.6+marco=blanca+contra=blanca' },
      7: { muroBaja: 'ladrillo #d9c08f', baja: 'ventana:blanca+1.4+marco=blanca', alta: 'ventana:blanca+1.2+marco=blanca+contra=blanca' },
    },
  },
  1177: { // Última de la hilera · Adosado naranja con bajo de ladrillo
    plantas: 2, muro: 'enfoscado #eab983', resto: 'enfoscado #eab983',
    lados: {
      5: { muroBaja: 'ladrillo #d9c08f', baja: 'ventana:blanca+1.4+marco=blanca', alta: 'ventana:blanca+1.2+marco=blanca+contra=blanca' },
      3: { baja: 'garaje:gris+2.4 | puerta:madera+0.9+nicho=0.7+margen=0.1', alta: 'ventana:blanca+1.6+marco=blanca+contra=blanca' },
    },
  },
  1187: { // 71 · Adosado naranja con bajo de ladrillo
    plantas: 2, muro: 'enfoscado #eab983', resto: 'enfoscado #eab983',
    lados: {
      5: { baja: 'garaje:madera+2.4 | puerta:madera+0.9+nicho=0.7+margen=0.1', alta: 'ventana:blanca+1.6+marco=blanca+contra=blanca' },
      3: { muroBaja: 'ladrillo #d9c08f', baja: 'ventana:blanca+1.4+marco=blanca', alta: 'ventana:blanca+1.2+marco=blanca+contra=blanca' },
    },
  },
  1188: { // Segunda de la hilera · Adosado naranja con bajo de ladrillo
    plantas: 2, muro: 'enfoscado #eab983', resto: 'enfoscado #eab983',
    lados: {
      2: { muroBaja: 'ladrillo #d9c08f', baja: 'ventana:blanca+1.4+marco=blanca', alta: 'ventana:blanca+1.2+marco=blanca+contra=blanca' },
      0: { baja: 'garaje:blanca+2.4 | puerta:verde+0.9+nicho=0.7+margen=0.1', alta: 'ventana:blanca+1.6+marco=blanca+contra=blanca' },
    },
  },
  1302: { // 51 · Casa con balcón en ménsula
    plantas: 2, muro: 'ladrillo #ead9b5', zocalo: 'enfoscado #6e2a26 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      1: { alero: '#b5603f 0.4', baja: 'puerta:madera | ventana:blanca+1 | garaje:roja+2.3+lamas', alta: 'balcon:blanca+1.2+mensula | ventana:blanca+1' },
    },
  },
  1306: { // 47 · Casa con balcón en ménsula
    plantas: 2, muro: 'enfoscado #e9b697', zocalo: 'rugoso #f1efe8 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      2: { alero: '#b5603f 0.4', baja: 'cortina:beige | ventana:blanca+cerco=blanca+1 | garaje:#9a4a3a+2.4+chapa', alta: 'balcon:blanca+1.2+mensula | ventana:blanca+cerco=blanca+1' },
    },
  },
  1308: { // 49 · Casa con balcón en ménsula
    plantas: 2, muro: 'ladrillo #d9c08f', resto: 'enfoscado #e6dac0',
    lados: {
      3: { alero: '#b5603f 0.4', baja: 'cortina:beige | ventana:blanca+1', alta: 'balcon:blanca+1.2+mensula | ventana:blanca+1' },
    },
  },
  1321: { // Entre la 63 y la 65 · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      4: { muro: 'enfoscado #f1efe8', baja: 'garaje:grisOscuro+2.5+paneles' },
    },
  },
  1363: { // 55 · Casa con arcos y piedra
    plantas: 2, muro: 'enfoscado #dfd9cb', zocalo: 'sillarRugoso #c4ab7c 0.9', resto: 'enfoscado #dfd9cb',
    lados: {
      4: { alero: '#8a5a40 0.6', baja: 'puerta:madera+1.1*2.4+cerco=#b9bbba+arco=0.5 | ventana:blanca+reja+1.4+cerco=#b9bbba | garaje:gris+2.4', alta: 'ventana:blanca+reja+2.6*1.4+hojas=4+arco=0.35+cerco=#b9bbba | ventana:blanca+reja+1.2+cerco=#b9bbba' },
    },
  },
  1406: { // Entre la 59 y la 61 · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      3: { muro: 'enfoscado #f1efe8', baja: 'garaje:blanca+2.5+paneles' },
    },
  },
  1459: { // Entre la 55 y la 57 · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      3: { muro: 'enfoscado #f1efe8', baja: 'garaje:crema+2.4+chapa' },
    },
  },
  // --- Calle Fragua
  419: { // Junto a la 2 · Cochera
    plantas: 1, muro: 'enfoscado #eab983', resto: 'enfoscado #eab983',
    lados: {
      2: { muro: 'enfoscado #eab983', baja: 'garaje:gris+2.6+lamas' },
    },
  },
  // --- Calle Fueros de Navarra
  540: { // s/n, nave de chapa blanca · Nave
    plantas: 1, muro: 'chapa #e8e8e4', resto: 'chapa #e8e8e4',
    lados: {
      0: { muro: 'chapa #e8e8e4', zocalo: 'placas #c4c2bb 1.2', baja: 'ventana:gris+marco=gris+3*0.7+alza=6.9+hojas=4+bajada=0 | garaje:gris+4*4.2+chapa | ventana:gris+marco=gris+3*0.7+alza=6.9+hojas=4+bajada=0' },
      2: { muro: 'chapa #e8e8e4', zocalo: 'placas #ead9b5 1.6', baja: '_:4' },
      1: { muro: 'chapa #e8e8e4', zocalo: 'placas #ead9b5 1.6' },
    },
  },
  543: { // 101 · Nave
    plantas: 1, muro: 'bloque #dcc9a4', resto: 'bloque #dcc9a4',
    lados: {
      2: { muro: 'bloque #dcc9a4', remate: 'escalonado 0.8', baja: 'ventana:gris+marco=gris+3*0.7+alza=6.1+hojas=4+bajada=0 | ventana:gris+marco=gris+3*0.7+alza=6.1+hojas=4+bajada=0 | ventana:gris+marco=gris+3*0.7+alza=6.1+hojas=4+bajada=0 | ventana:gris+marco=gris+3*0.7+alza=6.1+hojas=4+bajada=0 | ventana:gris+marco=gris+3*0.7+alza=6.1+hojas=4+bajada=0' },
    },
  },
  544: { // s/n, nave de portón verde · Nave
    plantas: 1, muro: 'enfoscado #a59a8b', resto: 'enfoscado #a59a8b',
    lados: {
      3: { muro: 'enfoscado #a59a8b', cornisa: '#2f5a3c 0.3', baja: 'garaje:verde+4*4.2+chapa' },
    },
  },
  545: { // s/n, CTT Express · Nave
    plantas: 1, muro: 'enfoscado #d6d7d4', resto: 'enfoscado #d6d7d4',
    lados: {
      1: { muro: 'enfoscado #d6d7d4', cornisa: '#a8322a 0.3', baja: 'garaje:blanca+4*4.2+chapa' },
    },
  },
  560: { // 107 · Nave
    plantas: 1, muro: 'bloque #dcc9a4', resto: 'bloque #dcc9a4',
    lados: {
      1: { muro: 'bloque #dcc9a4', cornisa: '#c98f86 0.35', baja: 'ventana:marron+marco=marron+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:gris+4*4.2+chapa | ventana:marron+marco=marron+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  566: { // 103 · Nave
    plantas: 1, muro: 'bloque #dcc9a4', resto: 'bloque #dcc9a4',
    lados: {
      3: { muro: 'bloque #dcc9a4', baja: 'ventana:gris+marco=gris+3*0.7+alza=5.0+hojas=4+bajada=0 | ventana:gris+marco=gris+3*0.7+alza=5.0+hojas=4+bajada=0' },
    },
  },
  614: { // 42 · Nave
    plantas: 1, muro: 'bloque #dcc9a4', resto: 'bloque #dcc9a4',
    lados: {
      0: { muro: 'bloque #dcc9a4', esquinas: '#a8322a', baja: '_:3 | garaje:gris+4*3.6+chapa | _:3' },
      3: { muro: 'bloque #dcc9a4', esquinas: '#6e2a26', baja: '_:4' },
    },
  },
  626: { // 5 · Nave
    plantas: 1, muro: 'enfoscado #dfd9cb', resto: 'enfoscado #dfd9cb',
    lados: {
      3: { muro: 'enfoscado #dfd9cb', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:gris+4*4.1+chapa' },
    },
  },
  643: { // 38 · Nave
    plantas: 1, muro: 'enfoscado #b9bbba', resto: 'enfoscado #b9bbba',
    lados: {
      2: { muro: 'enfoscado #b9bbba', baja: 'garaje:gris+4*4.2+chapa' },
    },
  },
  694: { // s/n, nave de zócalo naranja · Nave
    plantas: 1, muro: 'enfoscado #ead9b5', resto: 'enfoscado #ead9b5',
    lados: {
      1: { muro: 'enfoscado #ead9b5', zocalo: 'enfoscado #eab983 0.9', baja: 'garaje:gris+4*4.2+chapa | _:2' },
    },
  },
  // --- Calle Gustavo Adolfo Bécquer
  765: { // Junto a la 4 · Cochera
    plantas: 1, muro: 'rugoso #f1efe8', resto: 'rugoso #f1efe8',
    lados: {
      3: { muro: 'rugoso #f1efe8', baja: '_:4 | garaje:#7f8f9c+2.8*2.2+chapa | _:4' },
    },
  },
  1578: { // Junto a la 15 de Fueros · Cochera
    plantas: 1, muro: 'ladrillo #d9c08f', resto: 'ladrillo #d9c08f',
    lados: {
      4: { muro: 'ladrillo #d9c08f', baja: 'puerta:madera | _:2' },
    },
  },
  1685: { // Garaje junto a la 15 de Fueros · Cochera
    plantas: 1, muro: 'ladrillo #d9c08f', resto: 'ladrillo #d9c08f',
    lados: {
      3: { muro: 'ladrillo #d9c08f', baja: 'garaje:blanca+2.5+paneles' },
    },
  },
  // --- Calle Iglesia
  106: { // Tapia junto a la 20
    plantas: 1, muro: 'enfoscado #b9bbba', resto: 'enfoscado #b9bbba',
    lados: {
      5: { muro: 'enfoscado #b9bbba', baja: 'garaje:gris+2.6*2.6+chapa' },
      4: { muro: 'enfoscado #cfa15f', cornisa: '#b5603f 0.2', baja: '_:4' },
      0: { muro: 'enfoscado #cfa15f' },
      6: { muro: 'enfoscado #cfa15f', baja: '_:3' },
    },
  },
  454: { // Junto a la 10 · Cochera
    plantas: 1, muro: 'enfoscado #b9bbba', resto: 'enfoscado #b9bbba',
    lados: {
      4: { muro: 'enfoscado #b9bbba', baja: 'garaje:#6f8796+2.6+chapa' },
    },
  },
  // --- Calle Jai Alai
  813: { // 12 · Pareado moderno de Jai Alai
    plantas: 2, muro: 'ladrillo #d79a7c', resto: 'ladrillo #d79a7c', murete: 0.9,
    lados: {
      7: { muroBaja: 'ladrilloLargo #8d8b87', corte: 2.9, cuerpos: [{ de: 0, a: 0.2, y: [0, 9], fondo: 0.8, mat: 'ladrillo #3f7a45' }], baja: 'puerta:grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.5*0.45+alza=1.5+bajada=0 | garaje:blanca+2.5+paneles', alta: '_:1 | ventana:grisOscuro+marco=grisOscuro+0.7*1.6+alza=0.6+bajada=0 | ventana:grisOscuro+marco=grisOscuro+2*0.95+alza=0.9+bajada=0' },
    },
  },
  858: { // 14 · Pareado moderno de Jai Alai
    plantas: 2, muro: 'ladrillo #d79a7c', resto: 'ladrillo #d79a7c', murete: 0.9,
    lados: {
      6: { muroBaja: 'ladrilloLargo #8d8b87', corte: 2.9, cuerpos: [{ de: 0, a: 0.2, y: [0, 9], fondo: 0.8, mat: 'ladrillo #a8322a' }], baja: 'puerta:grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.5*0.45+alza=1.5+bajada=0 | garaje:blanca+2.5+paneles', alta: '_:1 | ventana:grisOscuro+marco=grisOscuro+0.7*1.6+alza=0.6+bajada=0 | ventana:grisOscuro+marco=grisOscuro+2*0.95+alza=0.9+bajada=0' },
    },
  },
  859: { // 4 · Pareado moderno de Jai Alai
    plantas: 2, muro: 'ladrillo #d79a7c', resto: 'ladrillo #d79a7c', murete: 0.9,
    lados: {
      6: { muroBaja: 'ladrilloLargo #8d8b87', corte: 2.9, cuerpos: [{ de: 0, a: 0.2, y: [0, 9], fondo: 0.8, mat: 'ladrillo #2f5f9a' }], baja: 'puerta:grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.5*0.45+alza=1.5+bajada=0 | garaje:blanca+2.5+paneles', alta: '_:1 | ventana:grisOscuro+marco=grisOscuro+0.7*1.6+alza=0.6+bajada=0 | ventana:grisOscuro+marco=grisOscuro+2*0.95+alza=0.9+bajada=0' },
    },
  },
  861: { // 6 · Pareado moderno de Jai Alai
    plantas: 2, muro: 'ladrillo #d79a7c', resto: 'ladrillo #d79a7c', murete: 0.9,
    lados: {
      9: { muroBaja: 'ladrilloLargo #8d8b87', corte: 2.9, cuerpos: [{ de: 0, a: 0.2, y: [0, 9], fondo: 0.8, mat: 'ladrillo #3f7a45' }], baja: 'puerta:grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.5*0.45+alza=1.5+bajada=0 | garaje:blanca+2.5+paneles', alta: '_:1 | ventana:grisOscuro+marco=grisOscuro+0.7*1.6+alza=0.6+bajada=0 | ventana:grisOscuro+marco=grisOscuro+2*0.95+alza=0.9+bajada=0' },
    },
  },
  862: { // 16 · Pareado moderno de Jai Alai
    plantas: 2, muro: 'ladrillo #d79a7c', resto: 'ladrillo #d79a7c', murete: 0.9,
    lados: {
      9: { muroBaja: 'ladrilloLargo #8d8b87', corte: 2.9, cuerpos: [{ de: 0, a: 0.2, y: [0, 9], fondo: 0.8, mat: 'ladrillo #2f5f9a' }], baja: 'puerta:grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.5*0.45+alza=1.5+bajada=0 | garaje:blanca+2.5+paneles', alta: '_:1 | ventana:grisOscuro+marco=grisOscuro+0.7*1.6+alza=0.6+bajada=0 | ventana:grisOscuro+marco=grisOscuro+2*0.95+alza=0.9+bajada=0' },
    },
  },
  863: { // 8 · Pareado moderno de Jai Alai
    plantas: 2, muro: 'ladrillo #d79a7c', resto: 'ladrillo #d79a7c', murete: 0.9,
    lados: {
      9: { muroBaja: 'ladrilloLargo #8d8b87', corte: 2.9, cuerpos: [{ de: 0, a: 0.2, y: [0, 9], fondo: 0.8, mat: 'ladrillo #a8322a' }], baja: 'puerta:grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.5*0.45+alza=1.5+bajada=0 | garaje:blanca+2.5+paneles', alta: '_:1 | ventana:grisOscuro+marco=grisOscuro+0.7*1.6+alza=0.6+bajada=0 | ventana:grisOscuro+marco=grisOscuro+2*0.95+alza=0.9+bajada=0' },
    },
  },
  864: { // 18 · Pareado moderno de Jai Alai
    plantas: 2, muro: 'ladrillo #d79a7c', resto: 'ladrillo #d79a7c', murete: 0.9,
    lados: {
      9: { muroBaja: 'ladrilloLargo #8d8b87', corte: 2.9, cuerpos: [{ de: 0, a: 0.2, y: [0, 9], fondo: 0.8, mat: 'ladrillo #3f7a45' }], baja: 'puerta:grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.5*0.45+alza=1.5+bajada=0 | garaje:blanca+2.5+paneles', alta: '_:1 | ventana:grisOscuro+marco=grisOscuro+0.7*1.6+alza=0.6+bajada=0 | ventana:grisOscuro+marco=grisOscuro+2*0.95+alza=0.9+bajada=0' },
    },
  },
  865: { // 20 · Pareado moderno de Jai Alai
    plantas: 2, muro: 'ladrillo #d79a7c', resto: 'ladrillo #d79a7c', murete: 0.9,
    lados: {
      9: { muroBaja: 'ladrilloLargo #8d8b87', corte: 2.9, cuerpos: [{ de: 0, a: 0.2, y: [0, 9], fondo: 0.8, mat: 'ladrillo #a8322a' }], baja: 'puerta:grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.5*0.45+alza=1.5+bajada=0 | garaje:blanca+2.5+paneles', alta: '_:1 | ventana:grisOscuro+marco=grisOscuro+0.7*1.6+alza=0.6+bajada=0 | ventana:grisOscuro+marco=grisOscuro+2*0.95+alza=0.9+bajada=0' },
    },
  },
  866: { // 22 · Pareado moderno de Jai Alai
    plantas: 2, muro: 'ladrillo #d79a7c', resto: 'ladrillo #d79a7c', murete: 0.9,
    lados: {
      9: { muroBaja: 'ladrilloLargo #8d8b87', corte: 2.9, cuerpos: [{ de: 0, a: 0.2, y: [0, 9], fondo: 0.8, mat: 'ladrillo #2f5f9a' }], baja: 'puerta:grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.5*0.45+alza=1.5+bajada=0 | garaje:blanca+2.5+paneles', alta: '_:1 | ventana:grisOscuro+marco=grisOscuro+0.7*1.6+alza=0.6+bajada=0 | ventana:grisOscuro+marco=grisOscuro+2*0.95+alza=0.9+bajada=0' },
    },
  },
  867: { // 10 · Pareado moderno de Jai Alai
    plantas: 2, muro: 'ladrillo #d79a7c', resto: 'ladrillo #d79a7c', murete: 0.9,
    lados: {
      0: { muroBaja: 'ladrilloLargo #8d8b87', corte: 2.9, cuerpos: [{ de: 0, a: 0.2, y: [0, 9], fondo: 0.8, mat: 'ladrillo #2f5f9a' }], baja: 'puerta:grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.5*0.45+alza=1.5+bajada=0 | garaje:blanca+2.5+paneles', alta: '_:1 | ventana:grisOscuro+marco=grisOscuro+0.7*1.6+alza=0.6+bajada=0 | ventana:grisOscuro+marco=grisOscuro+2*0.95+alza=0.9+bajada=0' },
    },
  },
  868: { // 24 · Pareado moderno de Jai Alai
    plantas: 2, muro: 'ladrillo #d79a7c', resto: 'ladrillo #d79a7c', murete: 0.9,
    lados: {
      9: { muroBaja: 'ladrilloLargo #8d8b87', corte: 2.9, cuerpos: [{ de: 0, a: 0.2, y: [0, 9], fondo: 0.8, mat: 'ladrillo #3f7a45' }], baja: 'puerta:grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.5*0.45+alza=1.5+bajada=0 | garaje:blanca+2.5+paneles', alta: '_:1 | ventana:grisOscuro+marco=grisOscuro+0.7*1.6+alza=0.6+bajada=0 | ventana:grisOscuro+marco=grisOscuro+2*0.95+alza=0.9+bajada=0' },
    },
  },
  869: { // 26 · Pareado moderno de Jai Alai
    plantas: 2, muro: 'ladrillo #d79a7c', resto: 'ladrillo #d79a7c', murete: 0.9,
    lados: {
      9: { muroBaja: 'ladrilloLargo #8d8b87', corte: 2.9, cuerpos: [{ de: 0, a: 0.2, y: [0, 9], fondo: 0.8, mat: 'ladrillo #a8322a' }], baja: 'puerta:grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.5*0.45+alza=1.5+bajada=0 | garaje:blanca+2.5+paneles', alta: '_:1 | ventana:grisOscuro+marco=grisOscuro+0.7*1.6+alza=0.6+bajada=0 | ventana:grisOscuro+marco=grisOscuro+2*0.95+alza=0.9+bajada=0' },
    },
  },
  // --- Calle Juan XXIII
  92: { // Cochera frente a la 71 · Cochera
    plantas: 1, muro: 'enfoscado #b9bbba', resto: 'enfoscado #b9bbba',
    lados: {
      2: { muro: 'enfoscado #b9bbba', cornisa: '#6e2a26 0.15', baja: 'garaje:marron+2.6*2.1+paneles | _:3 | garaje:granate+2.4*2.1+chapa' },
    },
  },
  240: { // Frente a la 13 · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      1: { muro: 'enfoscado #f1efe8', baja: 'garaje:negra+2.8+chapa' },
    },
  },
  355: { // Junto a la 23 · Cochera
    plantas: 1, muro: 'enfoscado #eab983', resto: 'enfoscado #eab983',
    lados: {
      1: { muro: 'enfoscado #eab983', baja: 'garaje:crema+2.6' },
    },
  },
  386: { // Entre la 19 y la 21 · Cochera
    plantas: 1, muro: 'ladrillo #cf8f7a', resto: 'ladrillo #cf8f7a',
    lados: {
      7: { muro: 'ladrillo #cf8f7a', baja: '_:2 | garaje:marronOscuro+2.8+cerco=verde+chapa | _:2', remateBaranda: 'balaustrada blanca' },
    },
  },
  // --- Calle Ramón y Cajal
  120: { // 26 · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      2: { muro: 'enfoscado #f1efe8', baja: '_:1 | garaje:gris+3.6*3.2+chapa | _:1' },
    },
  },
  315: { // Junto a la 46 · Cochera
    plantas: 1, muro: 'ladrillo #ead9b5', resto: 'ladrillo #ead9b5',
    lados: {
      1: { muro: 'ladrillo #ead9b5', baja: 'garaje:gris+2.8*2.6+chapa' },
    },
  },
  412: { // 6 · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      2: { muro: 'enfoscado #f1efe8', baja: 'garaje:gris+2.8*2.8+chapa' },
    },
  },
  440: { // Garaje de la 32 · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      2: { muro: 'enfoscado #f1efe8', baja: 'garaje:blanca+2.4 | puerta:#9a4a3a+0.8', remateBaranda: 'barrotes negra' },
    },
  },
  586: { // 121 · Nave
    plantas: 1, muro: 'enfoscado #dcc9a4', resto: 'enfoscado #dcc9a4',
    lados: {
      1: { muro: 'enfoscado #dcc9a4', baja: '_:3 | ventana:gris+marco=gris+1.8*0.7+alza=3.0+bajada=0 | _:3' },
      3: { muro: 'bloqueEncalado #dfd9cb', baja: 'garaje:gris+4*3.8+chapa | ventana:gris+0.8*0.8+alza=1.5' },
    },
  },
  590: { // 119 · Nave
    plantas: 1, muro: 'enfoscado #dcc9a4', resto: 'enfoscado #dcc9a4',
    lados: {
      2: { muro: 'enfoscado #dcc9a4', baja: 'ventana:gris+0.8*0.8+alza=1.4 | puerta:marron | ventana:gris+0.8*0.8+alza=1.4' },
      0: { muro: 'bloqueEncalado #dfd9cb', baja: 'garaje:gris+4*3.9+chapa | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  // --- Calle San Francisco Javier
  550: { // 2 · Nave
    plantas: 1, muro: 'encalada #dfd9cb', resto: 'encalada #dfd9cb',
    lados: {
      3: { muro: 'encalada #dfd9cb', baja: 'ventana:gris+marco=gris+1.8*0.7+alza=7.4+bajada=0 | _:2 | garaje:gris+4*4.2+chapa | _:2 | ventana:gris+marco=gris+1.8*0.7+alza=7.4+bajada=0 | ventana:gris+marco=gris+1.8*0.7+alza=7.4+bajada=0' },
    },
  },
  553: { // 104 · Nave
    plantas: 1, muro: 'enfoscado #dcc9a4', resto: 'enfoscado #dcc9a4',
    lados: {
      3: { muro: 'enfoscado #dcc9a4', cornisa: '#6e2a26 0.3', baja: 'ventana:gris+marco=gris+1.8*0.7+alza=5.0+bajada=0 | garaje:crema+4*4.2+chapa | ventana:gris+marco=gris+1.8*0.7+alza=5.0+bajada=0' },
    },
  },
  555: { // 94 · Nave
    plantas: 1, muro: 'bloqueEncalado #dfd9cb', resto: 'bloqueEncalado #dfd9cb',
    lados: {
      3: { muro: 'bloqueEncalado #dfd9cb', remate: 'escalonado 0.9', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:gris+4*4.2+chapa | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  556: { // 131 · Nave
    plantas: 1, muro: 'enfoscado #dcc9a4', resto: 'enfoscado #dcc9a4',
    lados: {
      3: { muro: 'enfoscado #dcc9a4', baja: 'ventana:gris+marco=gris+1.8*0.7+alza=4.3+bajada=0 | garaje:gris+4*4.2+chapa | ventana:gris+marco=gris+1.8*0.7+alza=4.3+bajada=0' },
      0: { muro: 'enfoscado #dcc9a4', baja: 'ventana:gris+marco=gris+1.8*0.7+alza=4.3+bajada=0 | _:3 | ventana:gris+marco=gris+1.8*0.7+alza=4.3+bajada=0 | _:3 | ventana:gris+marco=gris+1.8*0.7+alza=4.3+bajada=0 | _:3 | ventana:gris+marco=gris+1.8*0.7+alza=4.3+bajada=0' },
    },
  },
  557: { // 135 · Nave
    plantas: 1, muro: 'enfoscado #dcc9a4', resto: 'enfoscado #dcc9a4',
    lados: {
      1: { muro: 'enfoscado #dcc9a4', baja: 'garaje:gris+4*4.2+chapa | ventana:gris+marco=gris+1.8*0.7+alza=4.1+bajada=0 | ventana:gris+marco=gris+1.8*0.7+alza=4.1+bajada=0' },
    },
  },
  562: { // 96 · Nave
    plantas: 1, muro: 'bloqueEncalado #dfd9cb', resto: 'bloqueEncalado #dfd9cb',
    lados: {
      1: { muro: 'bloqueEncalado #dfd9cb', remate: 'escalonado 0.9', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:gris+4*4.2+chapa | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  570: { // 92 · Nave
    plantas: 1, muro: 'bloque #dcc9a4', resto: 'bloque #dcc9a4',
    lados: {
      4: { muro: 'bloque #dcc9a4', baja: '_:2 | garaje:gris+4*4.2+chapa | _:3' },
      3: { muro: 'bloque #dcc9a4', baja: 'ventana:gris+marco=gris+1.8*0.7+alza=4.0+bajada=0 | _:3 | ventana:gris+marco=gris+1.8*0.7+alza=4.0+bajada=0 | _:3 | ventana:gris+marco=gris+1.8*0.7+alza=4.0+bajada=0' },
    },
  },
  576: { // 143 · Nave
    plantas: 1, muro: 'enfoscado #efcdb6', resto: 'enfoscado #efcdb6',
    lados: {
      0: { muro: 'enfoscado #efcdb6', cornisa: '#6e2a26 0.3', baja: 'puerta:blanca | garaje:crema+5.5*4.2 | ventana:gris+marco=gris+1.8*0.7+alza=5.5+bajada=0' },
      2: { muro: 'enfoscado #cfa15f', cornisa: '#6e2a26 0.3', baja: 'ventana:gris+marco=gris+1.8*0.7+alza=5.5+bajada=0 | _:2 | ventana:gris+marco=gris+1.8*0.7+alza=5.5+bajada=0' },
    },
  },
  578: { // 98 · Nave
    plantas: 1, muro: 'bloqueEncalado #dfd9cb', resto: 'bloqueEncalado #dfd9cb',
    lados: {
      0: { muro: 'bloqueEncalado #dfd9cb', remate: 'escalonado 0.9', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:gris+4*4.2+chapa | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  580: { // 100 · Nave
    plantas: 1, muro: 'bloqueEncalado #dfd9cb', resto: 'bloqueEncalado #dfd9cb',
    lados: {
      1: { muro: 'bloqueEncalado #dfd9cb', remate: 'escalonado 0.9', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:gris+4*4.2+chapa | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  581: { // 137 · Nave
    plantas: 1, muro: 'enfoscado #f0dfa2', resto: 'enfoscado #f0dfa2',
    lados: {
      1: { muro: 'enfoscado #f0dfa2', baja: '_:2 | garaje:gris+4*3.4+chapa | _:3' },
    },
  },
  582: { // 133 · Nave
    plantas: 1, muro: 'enfoscado #dcc9a4', resto: 'enfoscado #dcc9a4',
    lados: {
      2: { muro: 'enfoscado #dcc9a4', baja: 'ventana:gris+marco=gris+1.8*0.7+alza=4.2+bajada=0 | garaje:gris+4*4.2+chapa' },
    },
  },
  583: { // 145 · Nave
    plantas: 1, muro: 'enfoscado #efcdb6', resto: 'enfoscado #efcdb6',
    lados: {
      1: { muro: 'enfoscado #efcdb6', cornisa: '#6e2a26 0.3', baja: 'ventana:gris+marco=gris+1.8*0.7+alza=5.4+bajada=0 | garaje:crema+5.5*4.2 | puerta:blanca' },
      3: { muro: 'enfoscado #cfa15f', cornisa: '#6e2a26 0.3', baja: 'ventana:gris+marco=gris+1.8*0.7+alza=5.4+bajada=0 | _:2 | ventana:gris+marco=gris+1.8*0.7+alza=5.4+bajada=0' },
    },
  },
  584: { // 102 · Nave
    plantas: 1, muro: 'bloqueEncalado #dfd9cb', resto: 'bloqueEncalado #dfd9cb',
    lados: {
      2: { muro: 'bloqueEncalado #dfd9cb', remate: 'escalonado 0.9', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:gris+4*4.2+chapa | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  596: { // 106 · Nave
    plantas: 1, muro: 'placas #d6d7d4', resto: 'placas #d6d7d4',
    lados: {
      2: { muro: 'placas #d6d7d4', baja: '_:4' },
    },
  },
  598: { // 48 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f1efe8', zocalo: 'enfoscado #d6d7d4 0.8', resto: 'enfoscado #f1efe8',
    lados: {
      3: { baja: 'ventana:marronOscuro+marco=madera+reja+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 0, y: 3.3, color: '#b9bbba' }] },
      1: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:marronOscuro+marco=madera+reja+1.3' },
    },
  },
  600: { // 50 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f1efe8', zocalo: 'laja #6d7072 0.8', resto: 'enfoscado #f1efe8',
    lados: {
      13: { baja: 'ventana:gris+marco=gris+1.3 | puerta:madera+nicho=0.6+margen=0.15 | ventana:gris+marco=gris+0.8*0.8 | ventana:gris+marco=gris+1.3' },
      3: { baja: 'ventana:gris+marco=gris+1.3 | puerta:madera+nicho=0.6+margen=0.15 | ventana:gris+marco=gris+0.8*0.8 | ventana:gris+marco=gris+1.3' },
      1: { baja: 'ventana:gris+marco=gris+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 3.3, color: '#b9bbba' }] },
      14: { muro: 'enfoscado #ead9b5', zocalo: 'laja #bd8a60 0.8', baja: 'ventana:blanca' },
      4: { muro: 'enfoscado #ead9b5', zocalo: 'laja #bd8a60 0.8', baja: 'ventana:blanca | ventana:blanca' },
    },
  },
  601: { // 61 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      12: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:negra+marco=negra+1.3' },
      10: { baja: 'ventana:negra+marco=negra+1.3 | puerta:madera+nicho=0.6+margen=0.15 | ventana:negra+marco=negra+0.8*0.8 | ventana:negra+marco=negra+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.28, color: '#b9bbba' }] },
      0: { muro: 'enfoscado #b9bbba', baja: '_:3 | garaje:blanca+2.8+paneles' },
      9: { muro: 'enfoscado #ead9b5' },
      1: { muro: 'enfoscado #ead9b5', baja: 'ventana:blanca+1.2+reja' },
    },
  },
  603: { // 26 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #e9b697', resto: 'enfoscado #e9b697',
    lados: {
      7: { baja: 'ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 3.3, color: '#6e2a26' }] },
      5: { baja: 'ventana:blanca+1.3 | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+0.8*0.8 | ventana:blanca+1.3' },
    },
  },
  621: { // 141 · Nave
    plantas: 1, muro: 'bloque #dcc9a4', resto: 'bloque #dcc9a4',
    lados: {
      0: { muro: 'bloque #dcc9a4', cornisa: '#6e2a26 0.3', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:blanca+4*4.2+chapa | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  622: { // 139 · Nave
    plantas: 1, muro: 'placas #b9bbba', resto: 'placas #b9bbba',
    lados: {
      1: { muro: 'placas #b9bbba', cornisa: '#6e2a26 0.3', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:gris+4*3.8+chapa' },
    },
  },
  629: { // 34 · Casa baja pareada
    plantas: 1, muro: 'ladrillo #a8452f', zocalo: 'enfoscado #f1efe8 1.1', resto: 'ladrillo #a8452f',
    lados: {
      5: { baja: 'ventana:blanca+1.3 | ventana:blanca+0.8*0.8 | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 3.3, color: '#f1efe8' }] },
    },
  },
  631: { // Junto a la 101 · Cochera
    plantas: 1, muro: 'ladrillo #dfd9cb', resto: 'ladrillo #dfd9cb',
    lados: {
      15: { muro: 'ladrillo #dfd9cb', baja: 'ventana:blanca+1.2', adornos: [{ tipo: 'celosia', y: 1.6, ancho: 2.4, alto: 0.6 }] },
      1: { muro: 'encalada #f1efe8', baja: '_:4 | garaje:gris+2.8+chapa' },
    },
  },
  633: { // 36 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #d9604f', zocalo: 'laja #dcc9a4 0.8', resto: 'enfoscado #d9604f',
    lados: {
      13: { baja: 'ventana:beige+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 0, y: 3.3, color: '#f1efe8' }] },
      11: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:beige+1.3' },
    },
  },
  634: { // Junto a la 119 · Cochera
    plantas: 1, muro: 'enfoscado #ead9b5', resto: 'enfoscado #ead9b5',
    lados: {
      11: { muro: 'enfoscado #ead9b5', esquinas: '#cfa15f', baja: 'garaje:marron+2.8*2.6+chapa' },
      1: { muro: 'rugoso #dcc9a4', cornisa: '#b9bbba 0.5', baja: 'garaje:marron+2.6 | garaje:marron+2.6 | puerta:marron' },
    },
  },
  635: { // 42 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #dbe7ee', zocalo: 'enfoscado #6d7072 0.8', resto: 'enfoscado #dbe7ee',
    lados: {
      1: { baja: 'ventana:blanca+reja+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 0, y: 3.3, color: '#b9bbba' }] },
      11: { baja: 'cortina:beige+nicho=0.6+margen=0.15 | ventana:blanca+reja+1.3' },
    },
  },
  638: { // 44 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #e6dac0', zocalo: 'enfoscado #b9bbba 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      4: { baja: 'ventana:grisOscuro+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 0, y: 3.3, color: '#f1efe8' }] },
      2: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:grisOscuro+1.3' },
    },
  },
  639: { // Junto a la 121 · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      9: { muro: 'enfoscado #f1efe8', baja: '_:2' },
      7: { muro: 'rugoso #dcc9a4', cornisa: '#b9bbba 0.5', baja: 'garaje:marron+2.6 x3' },
    },
  },
  720: { // 35 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #ead9b5', zocalo: 'piedraIrregular #e6dac0 0.8', resto: 'enfoscado #ead9b5',
    lados: {
      6: { baja: 'ventana:blanca+1.3 | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+0.8*0.8 | ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.57, color: '#f1efe8' }] },
      4: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+1.3' },
    },
  },
  723: { // 49 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      5: { baja: 'cortina:roja+nicho=0.6+margen=0.15 | ventana:blanca+1.3' },
      3: { baja: 'ventana:blanca+1.3 | cortina:roja+nicho=0.6+margen=0.15 | ventana:blanca+0.8*0.8 | ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.22, color: '#b9bbba' }] },
    },
  },
  726: { // 45 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #e9b697', zocalo: 'enfoscado #ead9b5 0.8', resto: 'enfoscado #e9b697',
    lados: {
      5: { baja: 'ventana:blanca+bajada=0+1.3 | ventana:blanca+bajada=0+0.8*0.8 | puerta:blanca+nicho=0.6+margen=0.15 | ventana:blanca+bajada=0+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.18, color: '#f1efe8' }] },
    },
  },
  728: { // 31 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #dfd9cb', zocalo: 'placas #b9bbba 1.1', resto: 'enfoscado #dfd9cb',
    lados: {
      4: { baja: 'ventana:blanca+1.3 | cortina:beige+nicho=0.6+margen=0.15 | ventana:blanca+0.8*0.8 | ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.7, color: '#b9bbba' }] },
      2: { baja: 'cortina:beige+nicho=0.6+margen=0.15 | ventana:blanca+1.3' },
    },
  },
  731: { // 12 · Casa baja de ladrillo con franjas
    plantas: 1, muro: 'ladrillo #bd8a60', zocalo: 'enfoscado #6e2a26 0.7', resto: 'ladrillo #bd8a60',
    lados: {
      7: { baja: 'puerta:madera' },
      5: { baja: 'ventana:blanca+reja+1.3+cerco=#ead9b5 | ventana:blanca+reja+1.3+cerco=#ead9b5' },
    },
  },
  734: { // 41 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #a5b1ba', resto: 'enfoscado #a5b1ba',
    lados: {
      5: { baja: 'puerta:blanca+nicho=0.6+margen=0.15 | ventana:blanca+1.3' },
      3: { baja: 'ventana:blanca+1.3 | puerta:blanca+nicho=0.6+margen=0.15 | ventana:blanca+0.8*0.8 | ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 0, y: 2.16, color: '#f1efe8' }] },
      2: { muro: 'enfoscado #a5b1ba', baja: '_:4 | ventana:blanca+0.7*0.7 | _:4' },
    },
  },
  735: { // 51 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      1: { baja: 'ventana:blanca+1.3 | puerta:negra+nicho=0.6+margen=0.15 | ventana:blanca+0.8*0.8 | ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 0, y: 2.69, color: '#b9bbba' }] },
    },
  },
  741: { // 29 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f0dfa2', zocalo: 'enfoscado #e6b8b0 0.8', resto: 'enfoscado #f0dfa2',
    lados: {
      1: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+rejaCurva+1.3' },
      7: { baja: 'ventana:blanca+rejaCurva+1.3 | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+rejaCurva+0.8*0.8+reja | ventana:blanca+rejaCurva+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.64, color: '#f1efe8' }] },
    },
  },
  747: { // 27 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f1efe8', zocalo: 'azulejo #b5603f 0.8', resto: 'enfoscado #f1efe8',
    lados: {
      9: { baja: 'ventana:beige+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 3.27, color: '#b9bbba' }] },
      5: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:beige+1.3' },
      3: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:beige+1.3' },
    },
  },
  749: { // 47 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      1: { baja: 'ventana:blanca+reja+1.3 | puerta:marronOscuro+nicho=0.6+margen=0.15 | ventana:blanca+reja+0.8*0.8+reja | ventana:blanca+reja+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.33, color: '#b9bbba' }] },
      7: { baja: 'puerta:marronOscuro+nicho=0.6+margen=0.15 | ventana:blanca+reja+1.3' },
    },
  },
  757: { // 32 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #dbe7ee', resto: 'enfoscado #dbe7ee',
    lados: {
      1: { baja: 'puerta:marron+nicho=0.6+margen=0.15 | ventana:marron+marco=marron+1.3' },
      7: { baja: 'ventana:marron+marco=marron+1.3 | puerta:marron+nicho=0.6+margen=0.15 | ventana:marron+marco=marron+0.8*0.8 | ventana:marron+marco=marron+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 0, y: 2.28, color: '#b9bbba' }] },
      6: { muro: 'enfoscado #d5d0de', baja: '_:3 | ventana:marron+marco=marron | _:3' },
    },
  },
  760: { // 43 · Casa baja pareada
    plantas: 1, muro: 'ladrillo #cf8f7a', zocalo: 'enfoscado #ead9b5 0.8', resto: 'ladrillo #cf8f7a',
    lados: {
      1: { baja: 'ventana:blanca+reja+1.3 | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+reja+0.8*0.8+reja | ventana:blanca+reja+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.25, color: '#f1efe8' }] },
      5: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+reja+1.3' },
      2: { muro: 'ladrillo #cf8f7a', zocalo: 'enfoscado #ead9b5 0.8', baja: '_:3 | ventana:blanca+reja | _:3' },
    },
  },
  784: { // 46 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #e6dac0', resto: 'enfoscado #e6dac0',
    lados: {
      1: { baja: 'ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.5, color: '#f1efe8' }] },
      11: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+1.3' },
    },
  },
  792: { // 37 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #eab983', zocalo: 'enfoscado #e6b8b0 0.8', resto: 'enfoscado #eab983',
    lados: {
      7: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+cerco=#b5603f+1.3' },
      5: { baja: 'ventana:blanca+cerco=#b5603f+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 0, y: 2.45, color: '#f1efe8' }] },
    },
  },
  806: { // 24 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #efdcd5', zocalo: 'enfoscado #e6b8b0 0.8', resto: 'enfoscado #efdcd5',
    lados: {
      9: { baja: 'ventana:blanca+rejaCurva+1.3 | ventana:blanca+rejaCurva+0.8*0.8+reja | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+rejaCurva+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.6, color: '#f1efe8' }] },
    },
  },
  841: { // 20 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #ead9b5', zocalo: 'enfoscado #6e2a26 0.8', resto: 'enfoscado #ead9b5',
    lados: {
      1: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+reja+1.3' },
      5: { baja: 'ventana:blanca+reja+1.3 | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+reja+0.8*0.8+reja | ventana:blanca+reja+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.61, color: '#f1efe8' }] },
    },
  },
  844: { // 55 · Casa baja pareada
    plantas: 1, muro: 'rugoso #f1efe8', zocalo: 'rugoso #e6b8b0 0.8', resto: 'rugoso #f1efe8',
    lados: {
      5: { baja: 'ventana:gris+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 3.3, color: '#b9bbba' }] },
      3: { baja: 'ventana:gris+1.3 | puerta:madera+nicho=0.6+margen=0.15 | ventana:gris+0.8*0.8 | ventana:gris+1.3' },
    },
  },
  846: { // Junto a la 68 · Cochera
    plantas: 1, muro: 'enfoscado #dcc9a4', resto: 'enfoscado #dcc9a4',
    lados: {
      1: { muro: 'enfoscado #dcc9a4', baja: 'garaje:marron+2.6+chapa' },
    },
  },
  855: { // 53 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      3: { baja: 'puerta:madera+nicho=0.6+margen=0.15' },
      1: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+1.3' },
      9: { baja: 'ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 3.3, color: '#b9bbba' }] },
    },
  },
  895: { // 30 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #e9b697', resto: 'enfoscado #e9b697',
    lados: {
      4: { baja: 'ventana:blanca+1.3 | cortina:#7f9cc0+nicho=0.6+margen=0.15 | ventana:blanca+0.8*0.8 | ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.54, color: '#f1efe8' }] },
      2: { baja: 'cortina:#7f9cc0+nicho=0.6+margen=0.15 | ventana:blanca+1.3' },
      5: { muro: 'enfoscado #e9b697', baja: '_:2 | ventana:blanca | _:2' },
    },
  },
  902: { // 18 · Casa baja de ladrillo con franjas
    plantas: 1, muro: 'ladrillo #bd8a60', zocalo: 'enfoscado #e9b697 0.7', resto: 'ladrillo #bd8a60',
    lados: {
      3: { baja: 'garaje:#dba58c+2.4+chapa | ventana:crema+1.3+cerco=#ead9b5' },
      1: { baja: 'ventana:crema+1.3+cerco=#ead9b5' },
    },
  },
  918: { // 85 · Hilera de ladrillo con franjas
    plantas: 2, muro: 'ladrillo #bd8a60', resto: 'enfoscado #f1efe8',
    lados: {
      4: { franja: 'enfoscado #f1efe8', baja: 'ventana:blanca+2.2 | cortina:verde+cerco=blanca | ventana:blanca+1.2', alta: 'ventana:blanca+1.2 | ventana:blanca+1.2 | ventana:blanca+1.2' },
      3: { muro: 'enfoscado #f1efe8', baja: 'puerta:gris | _:3 | garaje:verde+2.5+chapa', alta: '_:3 | ventana:verde | _:3' },
    },
  },
  919: { // 6 · Casa baja de ladrillo con franjas
    plantas: 1, muro: 'ladrillo #bd8a60', resto: 'ladrillo #bd8a60',
    lados: {
      1: { baja: 'ventana:blanca+1.3+cerco=#ead9b5 | ventana:blanca+1.3+cerco=#ead9b5' },
      5: { baja: 'puerta:marron' },
    },
  },
  922: { // 39 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #dfd9cb', resto: 'enfoscado #dfd9cb',
    lados: {
      3: { baja: 'ventana:blanca+bajada=1+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 1.98, color: '#b9bbba' }] },
      1: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+bajada=1+1.3' },
    },
  },
  923: { // 28 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #dfd9cb', resto: 'enfoscado #dfd9cb',
    lados: {
      1: { baja: 'ventana:marron+marco=marron+1.3 | puerta:madera+nicho=0.6+margen=0.15 | ventana:marron+marco=marron+0.8*0.8 | ventana:marron+marco=marron+1.3' },
      7: { baja: 'ventana:marron+marco=marron+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 3.3, color: '#b9bbba' }] },
    },
  },
  927: { // Entre la 82 y la 80 · Cochera
    plantas: 1, muro: 'enfoscado #dfd9cb', resto: 'enfoscado #dfd9cb',
    lados: {
      7: { muro: 'enfoscado #dfd9cb', baja: 'garaje:granate+2.8+chapa' },
    },
  },
  933: { // 59 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #efdcd5', resto: 'enfoscado #efdcd5',
    lados: {
      3: { baja: 'ventana:marron+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 3.3, color: '#f1efe8' }] },
      1: { baja: 'ventana:marron+1.3 | puerta:madera+nicho=0.6+margen=0.15 | ventana:marron+0.8*0.8 | ventana:marron+1.3' },
    },
  },
  936: { // Extremo de la 76 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #b9bbba 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      6: { franja: 'enfoscado #f1efe8', cornisa: '#f1efe8 0.35', baja: 'garaje:blanca+chapa', alta: 'ventana:blanca+1.7' },
    },
  },
  948: { // 40 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #dfd9cb', resto: 'enfoscado #dfd9cb',
    lados: {
      1: { baja: 'ventana:beige+1.3 | puerta:madera+nicho=0.6+margen=0.15 | ventana:beige+0.8*0.8 | ventana:beige+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 0, y: 2.3, color: '#b9bbba' }] },
    },
  },
  958: { // 95 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #d6d7d4 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      5: { franja: 'enfoscado #d6d7d4', cornisa: '#d6d7d4 0.35', baja: 'garaje:blanca+chapa | puerta:blanca | ventana:blanca+1.7 | ventana:blanca+1.2', alta: 'ventana:blanca+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-negra | ventana:blanca+0.9 | ventana:blanca+1.7 | ventana:blanca+1.7' },
    },
  },
  962: { // 22 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #ead9b5', zocalo: 'piedraIrregular #b5603f 0.8', resto: 'enfoscado #ead9b5',
    lados: {
      1: { baja: 'ventana:marron+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.71, color: '#f1efe8' }] },
      9: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:marron+1.3' },
    },
  },
  966: { // 73 · Hilera de ladrillo con franjas
    plantas: 2, muro: 'ladrillo #bd8a60', resto: 'enfoscado #f1efe8',
    lados: {
      9: { franja: 'enfoscado #f1efe8', baja: 'ventana:marron+rejaCurva+1.5 | puerta:madera+cerco=blanca | ventana:marron+rejaCurva+1.2 | garaje:blanca+2.3+chapa', alta: 'ventana:marron+rejaCurva+1.2 | ventana:marron+rejaCurva+1.2 | ventana:marron+rejaCurva+1.2' },
    },
  },
  986: { // 62 · Hilera de ladrillo con franjas
    plantas: 2, muro: 'ladrillo #bd8a60', resto: 'enfoscado #f1efe8',
    lados: {
      6: { franja: 'enfoscado #f1efe8', baja: 'ventana:marron+reja+1.5 | cortina:marron+cerco=blanca | ventana:marron+reja+1.2', alta: 'ventana:marron+reja+1.2 | ventana:marron+reja+1.2 | ventana:marron+reja+1.2' },
    },
  },
  1009: { // 75 · Hilera de ladrillo con franjas
    plantas: 2, muro: 'ladrillo #bd8a60', resto: 'enfoscado #f1efe8',
    lados: {
      3: { franja: 'enfoscado #f1efe8', baja: 'ventana:blanca+1.5 | puerta:madera+cerco=blanca | ventana:blanca+1.2', alta: 'ventana:blanca+1.2 | ventana:blanca+1.2 | ventana:blanca+1.2' },
    },
  },
  1012: { // 81 · Hilera de ladrillo con franjas
    plantas: 2, muro: 'ladrillo #bd8a60', resto: 'enfoscado #f1efe8',
    lados: {
      3: { franja: 'enfoscado #f1efe8', baja: 'ventana:marron+1.9 | cortina:#5a7fb0+cerco=blanca | ventana:marron+1.2', alta: 'ventana:marron+1.2 | ventana:marron+1.2 | ventana:marron+1.2' },
    },
  },
  1019: { // 93 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #dfd9cb', zocalo: 'placas #e6b8b0 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      5: { franja: 'enfoscado #cfa15f', cornisa: '#cfa15f 0.35', baja: 'ventana:madera+marco=madera+1.2 | ventana:madera+marco=madera+1.7 | puerta:madera | garaje:madera+paneles', alta: 'ventana:madera+marco=madera+1.7 | ventana:madera+marco=madera+1.7 | ventana:madera+marco=madera+0.9 | ventana:madera+marco=madera+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-negra' },
    },
  },
  1020: { // 83 · Hilera de ladrillo con franjas
    plantas: 2, muro: 'ladrillo #bd8a60', resto: 'enfoscado #f1efe8',
    lados: {
      5: { franja: 'enfoscado #f1efe8', baja: 'ventana:blanca+1.5 | cortina:blanca+cerco=blanca | ventana:blanca+1.2', alta: 'ventana:blanca+1.2 | ventana:blanca+1.2 | ventana:blanca+1.2' },
    },
  },
  1024: { // 67 · Hilera de ladrillo con franjas
    plantas: 2, muro: 'ladrillo #bd8a60', resto: 'enfoscado #f1efe8',
    lados: {
      3: { franja: 'enfoscado #f1efe8', baja: 'ventana:marron+1.5 | puerta:madera+cerco=blanca | ventana:marron+1.2', alta: 'ventana:marron+1.2 | ventana:marron+1.2 | ventana:marron+1.2' },
    },
  },
  1036: { // 117 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'piedraIrregular #e6b8b0 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      5: { franja: 'enfoscado #f1efe8', cornisa: '#e9b697 0.35', baja: 'ventana:marron+marco=marron+1.2 | puerta:madera | ventana:marron+marco=marron+1.7', alta: 'ventana:marron+marco=marron+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-negra | ventana:marron+marco=marron+0.9 | ventana:marron+marco=marron+1.7' },
    },
  },
  1043: { // 63 · Hilera de ladrillo con franjas
    plantas: 2, muro: 'ladrillo #bd8a60', resto: 'enfoscado #f1efe8',
    lados: {
      3: { franja: 'enfoscado #f1efe8', baja: 'ventana:marron+reja+1.5 | cortina:#4a6f9c+cerco=blanca | ventana:marron+reja+1.2', alta: 'ventana:marron+reja+1.2 | ventana:marron+reja+1.2 | ventana:marron+reja+1.2' },
      0: { muro: 'enfoscado #f1efe8', baja: '_:3' },
    },
  },
  1044: { // 97 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #e9b697 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      7: { franja: 'enfoscado #e9b697', cornisa: '#e9b697 0.35', baja: 'ventana:blanca+1.2 | ventana:blanca+1.7 | puerta:blanca', alta: 'ventana:blanca+1.7 | ventana:blanca+1.7 | ventana:blanca+0.9 | ventana:blanca+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-blanca' },
      5: { franja: 'enfoscado #e9b697', cornisa: '#e9b697 0.35', baja: 'ventana:blanca+1.2' },
    },
  },
  1049: { // 79 · Hilera de ladrillo con franjas
    plantas: 2, muro: 'ladrillo #d9c08f', resto: 'enfoscado #f1efe8',
    lados: {
      2: { franja: 'enfoscado #f1efe8', baja: 'ventana:marron+reja+1.9 | puerta:madera+cerco=blanca | ventana:marron+reja+1.2', alta: 'ventana:marron+reja+1.2 | ventana:marron+reja+1.2 | ventana:marron+reja+1.2' },
    },
  },
  1052: { // 65 · Hilera de ladrillo con franjas
    plantas: 2, muro: 'ladrillo #bd8a60', resto: 'enfoscado #f1efe8',
    lados: {
      1: { franja: 'enfoscado #f1efe8', baja: 'ventana:marron+1.5 | puerta:madera+cerco=blanca | ventana:marron+1.2', alta: 'ventana:marron+1.2 | ventana:marron+1.2 | ventana:marron+1.2' },
    },
  },
  1053: { // 60 · Hilera de ladrillo con franjas
    plantas: 2, muro: 'ladrillo #bd8a60', resto: 'enfoscado #f1efe8',
    lados: {
      3: { franja: 'enfoscado #f1efe8', baja: 'ventana:marron+reja+1.5 | puerta:gris+cerco=blanca | ventana:marron+reja+1.2 | garaje:blanca+2.4+chapa', alta: 'ventana:marron+reja+1.2 | ventana:marron+reja+1.2 | ventana:marron+reja+1.2' },
    },
  },
  1056: { // 71 · Hilera de ladrillo con franjas
    plantas: 2, muro: 'ladrillo #bd8a60', resto: 'enfoscado #f1efe8',
    lados: {
      2: { franja: 'enfoscado #f1efe8', baja: 'ventana:blanca+1.5 | puerta:madera+cerco=blanca | ventana:blanca+1.2', alta: 'ventana:blanca+1.2 | ventana:blanca+1.2 | ventana:blanca+1.2' },
    },
  },
  1059: { // 66 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #b9bbba 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      5: { franja: 'enfoscado #f1efe8', cornisa: '#f1efe8 0.35', baja: 'ventana:blanca+1.2 | puerta:madera | ventana:blanca+1.7 | ventana:blanca+1.2', alta: 'ventana:blanca+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-marron | ventana:blanca+0.9 | ventana:blanca+1.7 | ventana:blanca+1.7' },
    },
  },
  1060: { // 74 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #6d7072 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      2: { franja: 'enfoscado #f1efe8', cornisa: '#b9bbba 0.35', baja: 'ventana:blanca+1.2 | ventana:blanca+1.7 | puerta:madera | ventana:blanca+1.2', alta: 'ventana:blanca+1.7 | ventana:blanca+1.7 | ventana:blanca+0.9 | galeria:2.2+marco=gris' },
      1: { muro: 'enfoscado #f1efe8', remate: 'escalonado 0.7', baja: '_:3' },
    },
  },
  1065: { // 33 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #ead9b5', zocalo: 'laja #bd8a60 0.8', resto: 'enfoscado #ead9b5',
    lados: {
      4: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+1.3' },
      2: { baja: 'ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 0, y: 2.63, color: '#f1efe8' }] },
    },
  },
  1066: { // 69 · Hilera de ladrillo con franjas
    plantas: 2, muro: 'ladrillo #bd8a60', resto: 'enfoscado #f1efe8',
    lados: {
      2: { franja: 'enfoscado #f1efe8', baja: 'ventana:marron+reja+1.5 | puerta:negra+cerco=blanca | ventana:marron+reja+1.2', alta: 'ventana:marron+reja+1.2 | ventana:marron+reja+1.2 | ventana:marron+reja+1.2' },
    },
  },
  1072: { // 57 · Casa baja pareada
    plantas: 1, muro: 'rugoso #dcc9a4', zocalo: 'rugoso #dcc9a4 0.8', resto: 'rugoso #dcc9a4',
    lados: {
      3: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+1.3' },
      1: { baja: 'ventana:blanca+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.1, color: '#f1efe8' }] },
    },
  },
  1093: { // 115 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #f1efe8', zocalo: 'enfoscado #b9bbba 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      1: { franja: 'enfoscado #b9bbba', cornisa: '#a4c639 0.35', baja: 'ventana:gris+marco=grisOscuro+1.2 | ventana:gris+marco=grisOscuro+1.7 | puerta:madera | garaje:gris+paneles', alta: 'ventana:gris+marco=grisOscuro+1.7 | ventana:gris+marco=grisOscuro+1.7 | ventana:gris+marco=grisOscuro+0.9 | ventana:gris+marco=grisOscuro+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=tubos-gris' },
      5: { franja: 'enfoscado #b9bbba', cornisa: '#a4c639 0.35' },
    },
  },
  1148: { // 23 · Adosado con ojo de buey
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'placas #6d7072 0.7', resto: 'enfoscado #e6dac0',
    lados: {
      1: { muroBaja: 'enfoscado #f1efe8', alero: '#b5603f 0.4', corte: 3, baja: 'ventana:blanca+rejaCurva+1.7 | puerta:madera+nicho=0.6+margen=0.15 | garaje:marron+2.5+chapa', alta: 'ventana:blanca+1.3+volada=crema | ojo:cerco=#8a5a40 | ventana:blanca+1.2' },
    },
  },
  1152: { // 15 · Adosado con ojo de buey
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'enfoscado #b5603f 0.7', resto: 'enfoscado #e6dac0',
    lados: {
      3: { muroBaja: 'enfoscado #f1efe8', alero: '#b5603f 0.4', corte: 3, baja: 'ventana:blanca+bajada=0+1.7 | puerta:madera+nicho=0.6+margen=0.15 | garaje:blanca+2.5+paneles', alta: 'ventana:crema+1.3+volada=crema | ojo:cerco=#b5603f | ventana:crema+1.2' },
    },
  },
  1158: { // 91 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'placas #e6b8b0 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      5: { franja: 'enfoscado #ead9b5', cornisa: '#ead9b5 0.35', baja: 'puerta:madera', alta: 'ventana:madera+marco=madera+1.7' },
    },
  },
  1179: { // 17 · Adosado con ojo de buey
    plantas: 2, muro: 'ladrillo #d9c08f', resto: 'enfoscado #e6dac0',
    lados: {
      1: { muroBaja: 'enfoscado #f1efe8', alero: '#b5603f 0.4', corte: 3, baja: 'garaje:marron+2.5+chapa | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+rejaCurva+1.7', alta: 'ventana:crema+1.2 | ojo:cerco=#b5603f | ventana:crema+1.3+volada=crema' },
    },
  },
  1182: { // 25 · Adosado con ojo de buey
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'enfoscado #b5603f 0.7', resto: 'enfoscado #e6dac0',
    lados: {
      1: { muroBaja: 'enfoscado #f1efe8', alero: '#b5603f 0.4', corte: 3, baja: 'garaje:marron+2.5+chapa | puerta:madera+nicho=0.6+margen=0.15 | ventana:marron+marco=marron+1.7', alta: 'ventana:blanca+1.2 | ojo:cerco=#b5603f | ventana:blanca+1.3+volada=crema' },
    },
  },
  1192: { // 19 · Adosado con ojo de buey
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'enfoscado #8a5a40 0.7', resto: 'enfoscado #e6dac0',
    lados: {
      2: { muroBaja: 'enfoscado #ead9b5', alero: '#b5603f 0.4', corte: 3, baja: 'ventana:blanca+1.7', alta: 'ventana:blanca+1.3+volada=crema' },
      0: { muroBaja: 'enfoscado #ead9b5', alero: '#b5603f 0.4', corte: 3, baja: 'puerta:madera+nicho=0.6+margen=0.15 | garaje:marron+2.5+chapa', alta: 'ojo:cerco=#b5603f | ventana:blanca+1.2' },
    },
  },
  1203: { // Costado de la 4 de San Isidro
    plantas: 2, muro: 'ladrillo #a8452f', resto: 'enfoscado #e6dac0',
    lados: {
      7: { muro: 'enfoscado #f1efe8', baja: 'garaje:blanca+2.4+paneles', alta: 'ventana:blanca+1.4' },
      3: { baja: 'ventana:blanca+1.3', alta: 'ventana:blanca+1.3' },
      8: { muro: 'enfoscado #f1efe8', muroBaja: 'ladrillo #a8452f', baja: '_:4', alta: '_:3 | ventana:blanca+0.8*0.8 x2 | _:3' },
    },
  },
  1221: { // 70 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #d6d7d4 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      2: { franja: 'enfoscado #f1efe8', cornisa: '#f1efe8 0.35', baja: 'ventana:grisOscuro+marco=grisOscuro+1.2 | puerta:madera | ventana:grisOscuro+marco=grisOscuro+1.7', alta: 'ventana:grisOscuro+marco=grisOscuro+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-negra | ventana:grisOscuro+marco=grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.7' },
    },
  },
  1250: { // Adosado de los garajes 123 y 125 · Adosado de ladrillo rojo
    plantas: 2, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      2: { cornisa: '#8f3a28 0.25', baja: 'ventana:blanca+reja | puerta:roja | ventana:blanca+reja', alta: 'ventana:blanca+reja | ventana:blanca+reja | ventana:blanca+reja' },
    },
  },
  1255: { // Junto a la peluquería · Cochera
    plantas: 1, muro: 'enfoscado #cfa15f', resto: 'enfoscado #cfa15f',
    lados: {
      2: { muro: 'enfoscado #cfa15f', zocalo: 'enfoscado #6e2a26 0.8', baja: 'ventana:blanca+0.8*0.8+reja | garaje:gris+2.6*2.4+chapa', remateBaranda: 'balaustrada blanca' },
    },
  },
  1257: { // Adosado del garaje 127 · Adosado de ladrillo rojo
    plantas: 2, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      1: { cornisa: '#8f3a28 0.25', baja: 'ventana:blanca+0.8*1.3 | puerta:madera | ventana:blanca+0.8*1.3', alta: 'ventana:blanca+0.8*1.3 | ventana:blanca+0.8*1.3 | ventana:blanca+0.8*1.3' },
    },
  },
  1259: { // 101 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #dfd9cb', resto: 'enfoscado #e6dac0',
    lados: {
      3: { franja: 'enfoscado #ead9b5', cornisa: '#ead9b5 0.35', baja: 'cortina:beige', alta: 'ventana:blanca+1.7' },
    },
  },
  1260: { // 21 · Adosado con ojo de buey
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'enfoscado #b5603f 0.7', resto: 'enfoscado #e6dac0',
    lados: {
      1: { muroBaja: 'enfoscado #f1efe8', alero: '#b5603f 0.4', corte: 3, baja: 'ventana:blanca+1.8', alta: 'ventana:blanca+1.2' },
      5: { muroBaja: 'enfoscado #f1efe8', alero: '#b5603f 0.4', corte: 3, baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+1.7', alta: 'ojo:cerco=#b5603f | ventana:blanca+1.3+volada=#a8452f' },
    },
  },
  1262: { // 72 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #6e2a26 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      3: { franja: 'enfoscado #f1efe8', cornisa: '#f1efe8 0.35', baja: 'ventana:gris+1.7 | puerta:madera | ventana:gris+1.2', alta: 'ventana:gris+1.7 | ventana:gris+0.9 | ventana:gris+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-negra' },
    },
  },
  1263: { // 87 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #dcc9a4 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      4: { franja: 'enfoscado #ead9b5', cornisa: '#f0dfa2 0.35', baja: 'puerta:madera | ventana:blanca+1.7', alta: 'ventana:blanca+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-gris | ventana:blanca+0.9 | ventana:blanca+1.7' },
    },
  },
  1267: { // 80 (oeste) · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #e9b697 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      2: { franja: 'enfoscado #ead9b5', cornisa: '#ead9b5 0.35', baja: 'ventana:blanca+1.7 | cortina:verde | ventana:blanca+1.2', alta: 'ventana:blanca+1.7 | ventana:blanca+0.9 | galeria:2.2+marco=gris' },
    },
  },
  1268: { // 76 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #6d7072 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      2: { franja: 'enfoscado #f1efe8', cornisa: '#2e2d2b 0.35', baja: 'ventana:blanca+1.2 | puerta:madera | ventana:blanca+1.7', alta: 'ventana:blanca+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-negra | ventana:blanca+0.9 | ventana:blanca+1.7' },
    },
  },
  1269: { // Extremo de la 66 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #b9bbba 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      3: { franja: 'enfoscado #f1efe8', cornisa: '#f1efe8 0.35', baja: 'garaje:gris+chapa', alta: 'ventana:blanca+1.7' },
    },
  },
  1274: { // 89 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #dcc9a4 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      3: { franja: 'enfoscado #ead9b5', cornisa: '#ead9b5 0.35', baja: 'ventana:blanca+1.7 | cortina:beige | ventana:blanca+1.2', alta: 'ventana:blanca+1.7 | ventana:blanca+0.9 | ventana:blanca+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-negra' },
    },
  },
  1275: { // 68 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #6e2a26 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      3: { franja: 'enfoscado #cfa15f', cornisa: '#cfa15f 0.35', baja: 'ventana:grisOscuro+marco=grisOscuro+1.7 | puerta:madera | garaje:marron', alta: 'ventana:grisOscuro+marco=grisOscuro+1.7 | ventana:grisOscuro+marco=grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-naranja' },
    },
  },
  1276: { // 64 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #ead9b5 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      2: { franja: 'enfoscado #cfa15f', cornisa: '#cfa15f 0.35', baja: 'garaje:naranja+chapa | puerta:madera | ventana:blanca+1.7', alta: 'ventana:blanca+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-negra | ventana:blanca+0.9 | ventana:blanca+1.7' },
    },
  },
  1281: { // 107 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #e9b697', zocalo: 'laja #bd8a60 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      2: { franja: 'enfoscado #e9b697', cornisa: '#f1efe8 0.35', baja: 'ventana:blanca+1.2 | puerta:madera | ventana:blanca+1.7', alta: 'ventana:blanca+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-negra | ventana:blanca+0.9 | ventana:blanca+1.7' },
    },
  },
  1284: { // 77 · Hilera de ladrillo con franjas
    plantas: 2, muro: 'ladrillo #bd8a60', resto: 'enfoscado #f1efe8',
    lados: {
      2: { franja: 'enfoscado #f1efe8', baja: 'ventana:marron+reja+1.5 | puerta:madera+cerco=blanca | ventana:marron+reja+1.2', alta: 'ventana:marron+reja+1.2 | ventana:marron+reja+1.2 | ventana:marron+reja+1.2' },
    },
  },
  1285: { // 105 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #e9b697 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      0: { franja: 'enfoscado #f0dfa2', cornisa: '#e9b697 0.35', baja: 'ventana:blanca+1.2' },
      4: { franja: 'enfoscado #f0dfa2', cornisa: '#e9b697 0.35', baja: 'puerta:madera | ventana:blanca+1.7', alta: 'ventana:blanca+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-marron | ventana:blanca+0.9 | ventana:blanca+1.7' },
    },
  },
  1286: { // 103 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #ead9b5 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      4: { franja: 'enfoscado #f0dfa2', cornisa: '#ead9b5 0.35', baja: 'ventana:blanca+1.7 | puerta:madera', alta: 'ventana:blanca+1.7 | ventana:blanca+0.9' },
      2: { franja: 'enfoscado #f0dfa2', cornisa: '#ead9b5 0.35', baja: 'ventana:blanca+1.2', alta: 'galeria:2.2+marco=blanca' },
    },
  },
  1289: { // 119 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #e9b697 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      2: { franja: 'enfoscado #f1efe8', cornisa: '#e9b697 0.35', baja: 'ventana:grisOscuro+marco=grisOscuro+1.7 | puerta:madera | ventana:grisOscuro+marco=grisOscuro+1.2', alta: 'ventana:grisOscuro+marco=grisOscuro+1.7 | ventana:grisOscuro+marco=grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-negra' },
    },
  },
  1292: { // 121 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #e9b697 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      2: { franja: 'enfoscado #f1efe8', cornisa: '#e9b697 0.35', baja: 'ventana:blanca+1.2 | cortina:blanca | ventana:blanca+1.7', alta: 'ventana:blanca+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-negra | ventana:blanca+0.9 | ventana:blanca+1.7' },
    },
  },
  1300: { // 80 (este) · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #6e2a26 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      2: { franja: 'enfoscado #f1efe8', cornisa: '#6e2a26 0.35', baja: 'ventana:grisOscuro+marco=grisOscuro+1.2 | puerta:madera | ventana:grisOscuro+marco=grisOscuro+1.7', alta: 'ventana:grisOscuro+marco=grisOscuro+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-negra | ventana:grisOscuro+marco=grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.7' },
    },
  },
  1303: { // 99 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #dfd9cb', zocalo: 'rugoso #ead9b5 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      1: { franja: 'enfoscado #ead9b5', cornisa: '#ead9b5 0.35', baja: 'puerta:madera | ventana:blanca+1.7', alta: 'galeria:2.2+marco=blanca | ventana:blanca+0.9 | ventana:blanca+1.7' },
    },
  },
  1307: { // 109 · Hilera con balcón
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'rugoso #e6b8b0 0.8', resto: 'enfoscado #e6dac0',
    lados: {
      0: { franja: 'enfoscado #f1efe8', cornisa: '#e6b8b0 0.35', baja: 'ventana:blanca+1.7', alta: 'ventana:blanca+1.7' },
      4: { franja: 'enfoscado #f1efe8', cornisa: '#e6b8b0 0.35', baja: 'puerta:madera | ventana:blanca+1.2', alta: 'ventana:blanca+0.9 | ventana:blanca+1.4*2+alza=0.08+nicho=0.9+margen=0.45+baranda=barrotes-negra' },
    },
  },
  1331: { // Junto a la 109 · Cochera
    plantas: 1, muro: 'ladrillo #d9c08f', resto: 'ladrillo #d9c08f',
    lados: {
      6: { muro: 'ladrillo #d9c08f', zocalo: 'rugoso #e6b8b0 0.8', baja: 'ventana:blanca+2.2*1.3' },
      5: { muro: 'enfoscado #f1efe8', zocalo: 'rugoso #e6b8b0 0.8', baja: 'ventana:blanca+1.2' },
    },
  },
  1354: { // Esquina junto a la 72 · Cochera
    plantas: 1, muro: 'ladrillo #bd8a60', resto: 'ladrillo #bd8a60',
    lados: {
      1: { muro: 'ladrillo #bd8a60', zocalo: 'enfoscado #6e2a26 0.8', baja: '_:3' },
      2: { muro: 'enfoscado #f1efe8', zocalo: 'enfoscado #6e2a26 0.8', cornisa: '#6e2a26 0.2', baja: 'ventana:blanca+1.2 x2' },
    },
  },
  1407: { // 38 · Casa baja pareada
    plantas: 1, muro: 'enfoscado #f1efe8', zocalo: 'enfoscado #6e2a26 0.8', resto: 'enfoscado #f1efe8',
    lados: {
      1: { baja: 'ventana:gris+1.3', adornos: [{ tipo: 'medallon', ancho: 0.9, x: 1, y: 2.55, color: '#b9bbba' }] },
      5: { baja: 'puerta:madera+nicho=0.6+margen=0.15 | ventana:gris+1.3' },
    },
  },
  1430: { // Entre la 77 y la 79 · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      2: { muro: 'enfoscado #f1efe8', baja: 'garaje:gris+2.8+chapa', remateBaranda: 'barrotes negra' },
    },
  },
  1458: { // Junto a la 105 · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      3: { muro: 'enfoscado #f1efe8', baja: 'garaje:#9a4a3a+2.6+chapa' },
    },
  },
  1485: { // Junto a la 58 · Cochera
    plantas: 1, muro: 'enfoscado #cfa15f', resto: 'enfoscado #cfa15f',
    lados: {
      1: { muro: 'enfoscado #cfa15f', baja: 'garaje:gris+2.8+chapa' },
    },
  },
  1490: { // 78 · Cochera
    plantas: 1, muro: 'enfoscado #ead9b5', resto: 'enfoscado #ead9b5',
    lados: {
      2: { muro: 'enfoscado #ead9b5', baja: 'garaje:beige+2.6+vertical' },
    },
  },
  1506: { // Junto a la 117 · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      3: { muro: 'enfoscado #f1efe8', baja: 'garaje:granate+2.6+chapa' },
    },
  },
  1509: { // Junto a la 70 · Cochera
    plantas: 1, muro: 'enfoscado #dfd9cb', resto: 'enfoscado #dfd9cb',
    lados: {
      3: { muro: 'enfoscado #dfd9cb', baja: 'garaje:verde+2.5+chapa' },
    },
  },
  1771: { // 127 · Adosado de ladrillo rojo
    plantas: 1, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      3: { cornisa: '#8f3a28 0.2', baja: 'garaje:blanca+2.5' },
    },
  },
  1788: { // 123 y 125 · Adosado de ladrillo rojo
    plantas: 1, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      3: { cornisa: '#8f3a28 0.2', baja: 'garaje:blanca+2.5' },
    },
  },
  1803: { // 127 · Adosado de ladrillo rojo
    plantas: 1, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      1: { cornisa: '#8f3a28 0.2', baja: 'garaje:blanca+2.5' },
    },
  },
  1810: { // 123 y 125 · Adosado de ladrillo rojo
    plantas: 1, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      1: { cornisa: '#8f3a28 0.2', baja: 'garaje:blanca+2.5' },
    },
  },
  // --- Calle San Isidro
  524: { // Nave grande blanca · Nave
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      6: { muro: 'enfoscado #f1efe8', zocalo: 'rugoso #b9bbba 0.9', baja: 'garaje:gris+5*5.5+chapa | _:2' },
    },
  },
  525: { // 1 · Nave
    plantas: 1, muro: 'chapa #d6d7d4', resto: 'chapa #d6d7d4',
    lados: {
      3: { muro: 'chapa #d6d7d4', zocalo: 'bloque #e6b8b0 3', baja: '_:3' },
      2: { muro: 'bloque #e6b8b0', esquinas: '#6e2a26', baja: '_:4' },
    },
  },
  619: { // 96 · Nave
    plantas: 1, muro: 'encalada #f1efe8', resto: 'encalada #f1efe8',
    lados: {
      7: { muro: 'encalada #f1efe8', baja: '_:2 | garaje:granate+3.4*4.2+chapa | _:2' },
    },
  },
  758: { // 31 · Chalé adosado con semisótano
    plantas: 2, muro: 'ladrillo #b0705a', resto: 'ladrillo #b0705a', murete: 0.9,
    lados: {
      9: { corte: 1.4, baja: 'ventana:grisOscuro+1.2*0.45+alza=0.5+bajada=0', alta: 'ventana:madera+marco=madera+1.4 | puerta:madera+nicho=0.8+margen=0.3' },
    },
  },
  762: { // 29 · Chalé adosado con semisótano
    plantas: 2, muro: 'ladrilloLargo #e9e5da', resto: 'ladrilloLargo #e9e5da', murete: 0.9,
    lados: {
      2: { corte: 1.4, baja: 'ventana:grisOscuro+1.2*0.45+alza=0.5+bajada=0', alta: 'ventana:madera+marco=madera+1.4 | puerta:madera+nicho=0.8+margen=0.3' },
    },
  },
  764: { // Naves del patio vallado · Nave
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      2: { muro: 'enfoscado #f1efe8', baja: '_:4 | garaje:gris+4*0.4+chapa | _:4' },
    },
  },
  774: { // 33 · Chalé adosado con semisótano
    plantas: 2, muro: 'enfoscado #f1efe8', zocalo: 'piedraIrregular #c4ab7c 1', resto: 'enfoscado #f1efe8', murete: 0.9,
    lados: {
      5: { corte: 1.4, alta: 'ventana:madera+marco=madera+1.4' },
      1: { corte: 1.4, baja: 'ventana:grisOscuro+1.2*0.45+alza=0.5+bajada=0', alta: 'puerta:madera+nicho=0.8+margen=0.3' },
    },
  },
  785: { // 19 · Chalé adosado con semisótano
    plantas: 2, muro: 'ladrillo #d9c08f', resto: 'ladrillo #d9c08f', murete: 0.9,
    lados: {
      4: { corte: 1.4, baja: 'ventana:grisOscuro+1.2*0.45+alza=0.5+bajada=0', alta: 'ventana:blanca+1.4 | puerta:madera+nicho=0.8+margen=0.3' },
    },
  },
  793: { // 128/130 · Nave
    plantas: 1, muro: 'enfoscado #ead9b5', resto: 'enfoscado #ead9b5',
    lados: {
      0: { muro: 'enfoscado #ead9b5', cornisa: '#6e2a26 0.3', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:blanca+4*4.2+chapa | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  795: { // Garaje de la 19 · Chalé adosado con semisótano
    plantas: 2, muro: 'ladrillo #d9c08f', resto: 'ladrillo #d9c08f', murete: 0.9,
    lados: {
      4: { corte: 2.7, cuerpos: [{ de: 0.05, a: 0.95, y: [2.7, 3.65], fondo: -0.25, mat: 'ladrillo #d9c08f' }], baja: 'garaje:madera+2.6+paneles', alta: 'ventana:blanca+1 x2' },
    },
  },
  897: { // 27 · Chalé adosado con semisótano
    plantas: 2, muro: 'ladrilloLargo #e9e5da', zocalo: 'piedraIrregular #c4ab7c 1', resto: 'ladrilloLargo #e9e5da', murete: 0.9,
    lados: {
      4: { corte: 1.4, baja: 'ventana:grisOscuro+1.2*0.45+alza=0.5+bajada=0', alta: 'ventana:madera+marco=madera+1.4 | puerta:madera+nicho=0.8+margen=0.3' },
      7: { muro: 'ladrilloLargo #e9e5da', zocalo: 'piedraIrregular #c4ab7c 1', corte: 1.4, baja: '_:2', alta: 'ventana:madera+marco=madera+1.2 | ventana:madera+marco=madera+1.2 | galeria:2.2+marco=madera' },
    },
  },
  1162: { // 20 · Adosado con ojo de buey
    plantas: 2, muro: 'ladrillo #d9c08f', resto: 'enfoscado #e6dac0',
    lados: {
      3: { muroBaja: 'enfoscado #f1efe8', alero: '#b5603f 0.4', corte: 3, baja: 'garaje:#7f8f9c+2.5 | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+1.7', alta: 'ventana:blanca+1.2 | ventana:blanca+0.6*0.6+alza=1.3+cerco=#6e2a26 | ventana:blanca+1.3+volada=#f1efe8' },
    },
  },
  1174: { // 24 · Adosado con ojo de buey
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'enfoscado #6e2a26 0.7', resto: 'enfoscado #e6dac0',
    lados: {
      3: { muroBaja: 'enfoscado #f1efe8', alero: '#b5603f 0.4', corte: 3, baja: 'garaje:blanca+2.5+paneles | puerta:madera+nicho=0.6+margen=0.15 | ventana:marron+marco=marron+1.7', alta: 'ventana:blanca+1.2 | ojo:cerco=#6e2a26 | ventana:blanca+1.3+volada=#6e2a26' },
    },
  },
  1186: { // 18 · Adosado con ojo de buey
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'enfoscado #a5b1ba 0.7', resto: 'enfoscado #e6dac0',
    lados: {
      3: { muroBaja: 'enfoscado #f1efe8', alero: '#b5603f 0.4', corte: 3, baja: 'ventana:blanca+1.7 | puerta:madera+nicho=0.6+margen=0.15 | garaje:#7f8f9c+2.5', alta: 'ventana:grisOscuro+marco=grisOscuro+1.3+volada=#6d7072 | ventana:blanca+0.6*0.6+alza=1.3+cerco=#b9bbba | ventana:grisOscuro+marco=grisOscuro+1.2' },
    },
  },
  1191: { // 22 · Adosado con ojo de buey
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'enfoscado #a5b1ba 0.7', resto: 'enfoscado #e6dac0',
    lados: {
      1: { muroBaja: 'enfoscado #f1efe8', alero: '#b5603f 0.4', corte: 3, baja: 'ventana:blanca+reja+1.7 | puerta:madera+nicho=0.6+margen=0.15 | garaje:#7f8f9c+2.5', alta: 'ventana:blanca+1.3+volada=crema | ojo:cerco=#a5b1ba | ventana:blanca+1.2' },
    },
  },
  1194: { // 26 · Adosado con ojo de buey
    plantas: 2, muro: 'ladrillo #d9c08f', resto: 'enfoscado #e6dac0',
    lados: {
      3: { muroBaja: 'enfoscado #f1efe8', alero: '#b5603f 0.4', corte: 3, baja: 'ventana:marron+marco=marron+1.7 | puerta:madera+nicho=0.6+margen=0.15 | garaje:marronOscuro+2.5', alta: 'ventana:blanca+1.3+volada=#6e2a26 | ojo:cerco=#6e2a26 | ventana:blanca+1.2' },
    },
  },
  1197: { // 16 · Adosado con ojo de buey
    plantas: 2, muro: 'ladrillo #d9c08f', zocalo: 'enfoscado #2e2d2b 0.7', resto: 'enfoscado #e6dac0',
    lados: {
      2: { muroBaja: 'enfoscado #e6b8b0', alero: '#b5603f 0.4', corte: 3, baja: 'garaje:marronOscuro+2.5 | puerta:madera+nicho=0.6+margen=0.15 | ventana:blanca+reja+1.7', alta: 'ventana:blanca+1.2 | ventana:blanca+0.6*0.6+alza=1.3+cerco=#6e2a26 | ventana:blanca+1.3+volada=#f1efe8' },
    },
  },
  1202: { // 2 · Adosado de ladrillo rojo y balcón blanco
    plantas: 2, muro: 'ladrillo #a8452f', resto: 'enfoscado #e6dac0',
    lados: {
      7: { muro: 'enfoscado #f1efe8', baja: 'garaje:blanca+2.4+paneles', alta: 'balcon:blanca+1.4+vuelo=0.7' },
      3: { baja: 'ventana:blanca+1.3', alta: 'ventana:blanca+1.3' },
    },
  },
  1214: { // Pareja de la 4 · Adosado de ladrillo rojo y balcón blanco
    plantas: 2, muro: 'ladrillo #a8452f', resto: 'enfoscado #e6dac0',
    lados: {
      3: { baja: 'ventana:blanca+reja+1.3', alta: 'ventana:blanca+1.3' },
      9: { muro: 'enfoscado #f1efe8', baja: 'garaje:blanca+2.4+paneles', alta: 'balcon:blanca+1.4+vuelo=0.7' },
    },
  },
  1215: { // 2B · Adosado de ladrillo rojo y balcón blanco
    plantas: 2, muro: 'ladrillo #a8452f', resto: 'enfoscado #e6dac0',
    lados: {
      3: { muro: 'enfoscado #f1efe8', baja: 'garaje:blanca+2.4+paneles', alta: 'balcon:blanca+1.4+vuelo=0.7' },
      9: { baja: 'ventana:blanca+reja+1.3', alta: 'ventana:blanca+1.3' },
    },
  },
  1222: { // 25 · Chalé adosado con semisótano
    plantas: 2, muro: 'ladrilloLargo #e9e5da', resto: 'ladrilloLargo #e9e5da', murete: 0.9,
    lados: {
      2: { corte: 1.4, baja: 'ventana:grisOscuro+1.2*0.45+alza=0.5+bajada=0', alta: 'ventana:beige+1.4 | puerta:madera+nicho=0.8+margen=0.3' },
    },
  },
  1224: { // 2A · Adosado de ladrillo rojo y balcón blanco
    plantas: 2, muro: 'ladrillo #a8452f', resto: 'enfoscado #e6dac0',
    lados: {
      7: { baja: 'ventana:blanca+1.3', alta: 'ventana:blanca+1.3' },
      3: { muro: 'enfoscado #f1efe8', baja: 'garaje:blanca+2.4+paneles', alta: 'balcon:blanca+1.4+vuelo=0.7' },
    },
  },
  1251: { // Adosado de los garajes 122 y 120 · Adosado de ladrillo rojo
    plantas: 2, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      2: { cornisa: '#8f3a28 0.25', adornos: [{ tipo: 'hiedra', x: 0.15, ancho: 2, alto: 3 }], baja: 'ventana:blanca+0.8*1.3 | puerta:madera | ventana:blanca+0.8*1.3', alta: 'ventana:blanca+0.8*1.3 | ventana:blanca+0.8*1.3 | ventana:blanca+0.8*1.3' },
    },
  },
  1277: { // Adosado del garaje 126 · Adosado de ladrillo rojo
    plantas: 2, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      0: { cornisa: '#8f3a28 0.25', baja: 'ventana:blanca+0.8*1.3 | puerta:madera | ventana:blanca+0.8*1.3', alta: 'ventana:blanca+0.8*1.3 | ventana:blanca+0.8*1.3 | ventana:blanca+0.8*1.3' },
    },
  },
  1293: { // Extremo este de la nave grande · Nave
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      2: { muro: 'enfoscado #f1efe8', zocalo: 'rugoso #b9bbba 0.9', baja: '_:2' },
    },
  },
  1355: { // Segundo cuerpo de la 27 · Chalé adosado con semisótano
    plantas: 2, muro: 'ladrilloLargo #e9e5da', resto: 'ladrilloLargo #e9e5da', murete: 0.9,
    lados: {
      5: { corte: 1.4, baja: 'ventana:grisOscuro+1.2*0.45+alza=0.5+bajada=0', alta: 'ventana:madera+marco=madera+1.4' },
    },
  },
  1380: { // Garaje de la 23 · Chalé adosado con semisótano
    plantas: 2, muro: 'ladrillo #b0705a', resto: 'ladrillo #b0705a', murete: 0.9,
    lados: {
      5: { corte: 2.7, cuerpos: [{ de: 0.05, a: 0.95, y: [2.7, 3.65], fondo: -0.25, mat: 'ladrillo #b0705a' }], baja: 'garaje:madera+2.8+paneles', alta: 'ventana:blanca+1 x2' },
    },
  },
  1680: { // 23 · Chalé adosado con semisótano
    plantas: 2, muro: 'ladrillo #b0705a', resto: 'ladrillo #b0705a', murete: 0.9,
    lados: {
      1: { corte: 1.4, baja: 'ventana:grisOscuro+1.2*0.45+alza=0.5+bajada=0', alta: 'ventana:blanca+1.4 | puerta:madera+nicho=0.8+margen=0.3' },
    },
  },
  1766: { // 124 · Adosado de ladrillo rojo
    plantas: 1, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      1: { cornisa: '#8f3a28 0.2', baja: 'garaje:blanca+2.5' },
    },
  },
  1773: { // 122 y 120 · Adosado de ladrillo rojo
    plantas: 1, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      2: { cornisa: '#8f3a28 0.2', baja: 'garaje:blanca+2.5' },
    },
  },
  1781: { // 51 · Adosado de ladrillo rojo
    plantas: 1, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      3: { cornisa: '#8f3a28 0.2', baja: 'garaje:blanca+2.5' },
    },
  },
  1789: { // 61 y 63 · Adosado de ladrillo rojo
    plantas: 1, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      1: { cornisa: '#8f3a28 0.2', baja: 'garaje:blanca+2.5' },
    },
  },
  1790: { // 61 y 63 · Adosado de ladrillo rojo
    plantas: 1, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      3: { cornisa: '#8f3a28 0.2', baja: 'garaje:blanca+2.5' },
    },
  },
  1791: { // 53 y 55 · Adosado de ladrillo rojo
    plantas: 1, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      3: { cornisa: '#8f3a28 0.2', baja: 'garaje:blanca+2.5' },
    },
  },
  1793: { // 53 y 55 · Adosado de ladrillo rojo
    plantas: 1, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      1: { cornisa: '#8f3a28 0.2', baja: 'garaje:blanca+2.5' },
    },
  },
  1794: { // 57 y 59 · Adosado de ladrillo rojo
    plantas: 1, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      3: { cornisa: '#8f3a28 0.2', baja: 'garaje:blanca+2.5' },
    },
  },
  1796: { // 57 y 59 · Adosado de ladrillo rojo
    plantas: 1, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      1: { cornisa: '#8f3a28 0.2', baja: 'garaje:blanca+2.5' },
    },
  },
  1809: { // 126 · Adosado de ladrillo rojo
    plantas: 1, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      3: { cornisa: '#8f3a28 0.2', baja: 'garaje:marron+2.5' },
    },
  },
  1812: { // 122 y 120 · Adosado de ladrillo rojo
    plantas: 1, muro: 'ladrillo #a8452f', resto: 'ladrillo #a8452f', murete: 0.9,
    lados: {
      2: { cornisa: '#8f3a28 0.2', baja: 'garaje:blanca+2.5' },
    },
  },
  // --- Calle del Canal
  4: { // Camino del Raso · Nave
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      2: { muro: 'enfoscado #f1efe8', baja: 'ventana:gris+marco=gris+1.8*0.7+alza=2.2+bajada=0 | _:3 | ventana:gris+marco=gris+1.8*0.7+alza=2.2+bajada=0 | _:3 | ventana:gris+marco=gris+1.8*0.7+alza=2.2+bajada=0' },
    },
  },
  11: { // Nave de la 6 · Nave
    plantas: 1, muro: 'enfoscado #b9bbba', resto: 'enfoscado #b9bbba',
    lados: {
      0: { muro: 'enfoscado #b9bbba', baja: '_:3 | garaje:gris+4*4.2+chapa | _:3' },
    },
  },
  187: { // Junto a la 2 · Cochera
    plantas: 1, muro: 'rugoso #dcc9a4', resto: 'rugoso #dcc9a4',
    lados: {
      3: { muro: 'rugoso #dcc9a4', cornisa: '#b5603f 0.25', baja: '_:2 | garaje:gris+3+chapa | _:2' },
    },
  },
  // --- Calle la Vicera
  376: { // Garaje de la 19 de San Roque · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      1: { muro: 'enfoscado #f1efe8', baja: 'garaje:blanca+2.6+paneles' },
    },
  },
  851: { // Costado de la 28 de Jai Alai
    plantas: 2, muro: 'ladrillo #d79a7c', resto: 'ladrillo #d79a7c', murete: 0.9,
    lados: {
      9: { muroBaja: 'ladrilloLargo #8d8b87', corte: 2.9, cuerpos: [{ de: 0, a: 0.2, y: [0, 9], fondo: 0.8, mat: 'ladrillo #2f5f9a' }], baja: 'puerta:grisOscuro+0.9 | ventana:grisOscuro+marco=grisOscuro+1.5*0.45+alza=1.5+bajada=0 | garaje:blanca+2.5+paneles', alta: '_:1 | ventana:grisOscuro+marco=grisOscuro+0.7*1.6+alza=0.6+bajada=0 | ventana:grisOscuro+marco=grisOscuro+2*0.95+alza=0.9+bajada=0' },
      2: { muro: 'ladrillo #b3b1cf', alta: '_:3 | ventana:blanca+0.7*0.7 | _:3' },
    },
  },
  996: { // Segundo garaje · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      4: { muro: 'enfoscado #f1efe8', baja: 'garaje:gris+2.6+paneles' },
    },
  },
  1001: { // Junto al chalé · Cochera
    plantas: 1, muro: 'bloqueEncalado #f1efe8', resto: 'bloqueEncalado #f1efe8',
    lados: {
      1: { muro: 'bloqueEncalado #f1efe8', cornisa: '#a23a2c 0.2', baja: '_:2 | garaje:blanca+2.6+paneles' },
    },
  },
  1265: { // Junto a la 28 de Jai Alai · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      2: { muro: 'enfoscado #f1efe8', cornisa: '#a23a2c 0.2', baja: 'garaje:blanca+2.8+chapa' },
    },
  },
  1353: { // Junto a la 12 · Cochera
    plantas: 1, muro: 'ladrillo #b0705a', resto: 'ladrillo #b0705a',
    lados: {
      4: { muro: 'ladrillo #b0705a', baja: 'garaje:madera+2.6*2.3+paneles' },
    },
  },
  1456: { // Junto a la 67 de Caballeros · Cochera
    plantas: 1, muro: 'enfoscado #e9b697', resto: 'enfoscado #e9b697',
    lados: {
      2: { muro: 'enfoscado #e9b697', baja: 'garaje:blanca+2.4+chapa' },
    },
  },
  1487: { // Tapia de la 27 de San Isidro · Cochera
    plantas: 1, muro: 'ladrillo #d9c08f', resto: 'ladrillo #d9c08f',
    lados: {
      1: { muro: 'ladrillo #d9c08f', zocalo: 'piedraIrregular #f1efe8 0.8', baja: 'garaje:blanca+2.4*2.1' },
    },
  },
  // --- Calle las Eras
  652: { // 14 · Nave
    plantas: 1, muro: 'ladrilloViejo #bd8a60', resto: 'ladrilloViejo #bd8a60',
    lados: {
      2: { muro: 'ladrilloViejo #bd8a60', baja: 'garaje:gris+4*3.5+chapa' },
    },
  },
  1196: { // Entre la 74 y la 14 · Cochera
    plantas: 1, muro: 'encalada #dfd9cb', resto: 'encalada #dfd9cb',
    lados: {
      4: { muro: 'encalada #dfd9cb', baja: '_:3 | garaje:marron+2.6*1.75+chapa | _:3' },
    },
  },
  1565: { // Junto a la 106 de San Isidro · Cochera
    plantas: 1, muro: 'enfoscado #ead9b5', resto: 'enfoscado #ead9b5',
    lados: {
      1: { muro: 'enfoscado #ead9b5', baja: 'garaje:blanca+2.5' },
    },
  },
  1625: { // Junto a la 87 de Ramón y Cajal · Cochera
    plantas: 1, muro: 'enfoscado #ead9b5', resto: 'enfoscado #ead9b5',
    lados: {
      2: { muro: 'enfoscado #ead9b5', baja: 'garaje:naranja+2.5*2.6+lamas' },
    },
  },
  // --- Calle las Granjas
  597: { // 3 · Nave
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      4: { muro: 'enfoscado #f1efe8', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:gris+3.4*3.6+chapa | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  624: { // Nave blanca · Nave
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      3: { muro: 'enfoscado #f1efe8', zocalo: 'enfoscado #6d7072 0.9', baja: '_:2 | garaje:negra+4*4.2+chapa | _:2' },
    },
  },
  654: { // Nave junto a la trasera de la 119 · Nave
    plantas: 1, muro: 'bloqueEncalado #dfd9cb', resto: 'bloqueEncalado #dfd9cb',
    lados: {
      7: { muro: 'bloqueEncalado #dfd9cb', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | garaje:gris+4*4.2+chapa' },
    },
  },
  685: { // Almacén encalado · Nave
    plantas: 1, muro: 'enfoscado #dfd9cb', resto: 'enfoscado #dfd9cb',
    lados: {
      7: { muro: 'enfoscado #dfd9cb', baja: 'garaje:gris+4*4.2+chapa | ventana:blanca+1.3+alza=1.3+bajada=0' },
    },
  },
  718: { // Muro con portón rojo · Cochera
    plantas: 1, muro: 'piedraIrregular #c4ab7c', resto: 'piedraIrregular #c4ab7c',
    lados: {
      2: { muro: 'piedraIrregular #c4ab7c', baja: '_:3 | garaje:roja+2.6+vertical | _:3' },
    },
  },
  1228: { // Entre la 1 y la 3 · Cochera
    plantas: 1, muro: 'encalada #dfd9cb', resto: 'encalada #dfd9cb',
    lados: {
      3: { muro: 'encalada #dfd9cb', zocalo: 'piedraIrregular #c4ab7c 0.7', baja: '_:2 | garaje:gris+2.6*2.3+chapa | _:2' },
    },
  },
  1323: { // Muro con portón verde · Cochera
    plantas: 1, muro: 'encalada #f1efe8', resto: 'encalada #f1efe8',
    lados: {
      3: { muro: 'encalada #f1efe8', baja: 'garaje:verde+2.6+chapa' },
    },
  },
  1687: { // Junto a la trasera de la 99 · Cochera
    plantas: 1, muro: 'enfoscado #dcc9a4', resto: 'enfoscado #dcc9a4',
    lados: {
      2: { muro: 'enfoscado #dcc9a4', baja: 'garaje:#8a4a2c+2.4+chapa' },
    },
  },
  // --- Paseo Pamplona
  569: { // 7 y 9 · Nave
    plantas: 1, muro: 'placas #b9bbba', resto: 'placas #b9bbba',
    lados: {
      11: { muro: 'placas #b9bbba', zocalo: 'ladrillo #d79a7c 0.9', cornisa: '#cf8f7a 0.6', baja: 'ventana:blanca+0.8*1.8+alza=1.2+bajada=1 | ventana:blanca+0.8*1.8+alza=1.2+bajada=1 | ventana:blanca+0.8*1.8+alza=1.2+bajada=1 | ventana:blanca+0.8*1.8+alza=1.2+bajada=1 | ventana:blanca+0.8*1.8+alza=1.2+bajada=1 | ventana:blanca+0.8*1.8+alza=1.2+bajada=1 | ventana:blanca+0.8*1.8+alza=1.2+bajada=1 | ventana:blanca+0.8*1.8+alza=1.2+bajada=1' },
    },
  },
  1445: { // Entre las naves 92 y 89 · Cochera
    plantas: 1, muro: 'enfoscado #f1efe8', resto: 'enfoscado #f1efe8',
    lados: {
      2: { muro: 'enfoscado #f1efe8', baja: 'puerta:blanca+1' },
    },
  },
  // --- Polígono Ganadero
  531: { // Tercera nave · Nave
    plantas: 1, muro: 'bloqueEncalado #dfd9cb', resto: 'bloqueEncalado #dfd9cb',
    lados: {
      4: { muro: 'bloqueEncalado #dfd9cb', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | _:3 | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | _:3 | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  535: { // Segunda nave · Nave
    plantas: 1, muro: 'bloqueEncalado #dfd9cb', resto: 'bloqueEncalado #dfd9cb',
    lados: {
      4: { muro: 'bloqueEncalado #dfd9cb', baja: 'ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | _:3 | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | puerta:#3f6ea5 | _:3 | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0' },
    },
  },
  536: { // Cuarta nave · Nave
    plantas: 1, muro: 'enfoscado #d6d7d4', resto: 'enfoscado #d6d7d4',
    lados: {
      4: { muro: 'enfoscado #d6d7d4', baja: '_:4 | ventana:madera+marco=madera+1.4+bajada=0 | _:4' },
    },
  },
  542: { // Quinta nave · Nave
    plantas: 1, muro: 'enfoscado #dcc9a4', resto: 'enfoscado #dcc9a4',
    lados: {
      2: { muro: 'enfoscado #dcc9a4', baja: '_:4' },
    },
  },
  546: { // Primera nave · Nave
    plantas: 1, muro: 'ladrilloViejo #bd8a60', resto: 'ladrilloViejo #bd8a60',
    lados: {
      6: { muro: 'ladrilloViejo #bd8a60', baja: '_:4' },
    },
  },
  // --- Travesía Cañada de los Roncaleses
  641: { // Almacén aislado · Nave
    plantas: 1, muro: 'adobe #cfa15f', resto: 'adobe #cfa15f',
    lados: {
      2: { muro: 'adobe #cfa15f', baja: '_:3 | ventana:gris+marco=gris+1.4*0.9+alza=1.5+reja+bajada=0 | _:2' },
    },
  },
};
