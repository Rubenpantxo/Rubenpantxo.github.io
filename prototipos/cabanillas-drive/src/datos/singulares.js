import { EDIFICIOS_CASAS } from './casas.js';

// Edificios y elementos singulares modelados a mano a partir de fotos de referencia que aportó
// Rubén (vistas de calle, 2025) y su situación en OSM y el Catastro. Coordenadas locales
// (x este, z sur, m). Lo construye src/escena/singulares.js.
export const SINGULARES = {
  // Campanario exento de la Parroquia de la Asunción (OSM w: man_made=tower, bell_tower):
  // cuatro pilares de ladrillo caravista crema, plataformas abiertas con barandilla y la
  // campana arriba. No está en el Catastro (por eso no había nada).
  campanario: {
    esquinas: [[106.6, 205.8], [106.4, 200.4], [110.7, 200.2], [110.9, 205.7]],
    alto: 19,
    ladrillo: '#d9c293',
    // Plaza alta de la torre: murete con barandilla a la calle la Vicera (este) y a Fueros de
    // Navarra (norte), escalinata al sur hacia la plaza de la iglesia y farola fernandina
    murete: [[[104.2, 196.6], [112.9, 196.3]], [[112.9, 196.3], [113.6, 211.2]]],
    escalinata: { x: 108.6, z: 208.0, ancho: 5.0, peldanos: 5, huella: 0.42 },
    farola: [105.2, 209.4],
  },
  // Iglesia románica de San Juan de Jerusalén (Catastro 21, la nave, y 254, el ábside): los muros salen
  // de su receta (recetas/edificiosConNombre.js); esto sitúa las piezas de src/escena/iglesiaRomanica.js.
  // Alturas sobre «base»
  romanica: {
    base: 15.62,
    portada: { x: [414.1, 421.6], z: [444.02, 445.1], alto: 6.4, centro: 419.2, arranque: 3.1, radios: [2.2, 1.85, 1.5, 1.15] },
    contrafuerte: { x: [421.55, 423.65], z: [443.3, 445.45], alto: 8.6 },
    ventanaSur: { x: 427.2, z: 443.3, y: 5.6, ancho: 0.5, alto: 2.1 },
    oculo: { x: 414.1, z: 438.4, y: 6.9, radio: 1.25 },
    espadana: { x: 414.1, z: 438.4, y: 11.6, ancho: 4.2, alto: 4.2, fondo: 0.95 },
    // Esquinas del ábside donde van las ventanas, con su normal
    ventanasAbside: [[437.7, 435.9, 0.57, -0.82], [438.4, 438.4, 1, 0], [436.6, 441.9, 0.61, 0.79]],
    // Alero del ábside, a trozos: [x, z, x, z, alto a, alto b] (borde del tejado en el LiDAR)
    canecillos: [[434.9, 433.8, 436.4, 434.4, 7.4, 7.8], [436.4, 434.4, 437.7, 435.9, 7.8, 7.8], [438, 436.4, 438.4, 438.4, 7.5, 7.0],
      [438.4, 438.4, 438.1, 440, 7.0, 6.7], [437.8, 440.6, 436.6, 441.9, 6.4, 6.8], [436.6, 441.9, 434.9, 442.8, 6.8, 6.7], [434.9, 443.6, 431.4, 443.3, 6.4, 6.5]],
  },
  // Paredes curvas de src/escena/piezasCurvas.js; alturas sobre «base»
  curvas: {
    fueros10: { base: 14.96, x: -79.22, z: 203.59, radio: 1.75, alto: 4, zocalo: 1.95, columna: -77.35, escalera: [-79.1, -77.5], peldanos: 8, sube: 1.7 },
    // Columnas de bloques de vidrio: la de San Isidro, 44, y la del rincón del Club de Jubilados, en su sitio del Catastro (dos plantas)
    paves: [{ base: 16.6, x: -170.2, z: 25.1, radio: 0.72, y: [3.2, 6.75] }, { base: 15.28, x: -20.75, z: 279.85, radio: 0.97, y: [-0.4, 7.2] }],
  },
  // Rótulo en relieve del peto de Fueros de Navarra, 63 (huella 842)
  rotuloNovedades: { texto: 'FRONTÓN CINE NOVEDADES', x: 129.7, y: 14.16 + 10.62, z: 183.37, normal: [0.038, 0.999], ancho: 9, alto: 0.62 },
  // Rótulos pegados a una fachada: centro, normal hacia la calle y ancho en metros
  rotulosFachada: [
    { texto: 'PELUQUERÍA', x: -83.485, y: 15.47 + 2.2, z: 251.48, normal: [-0.9946, -0.1034], ancho: 1.05, color: '#f1efe8' },
    { texto: 'BAR', x: -12.6, y: 15.28 + 4.0, z: 281.3, normal: [0.3375, -0.9413], ancho: 0.8, color: '#2c2e30' },
    { texto: 'CLUB DE JUBILADOS', x: -12.6, y: 15.28 + 3.4, z: 281.3, normal: [0.3375, -0.9413], ancho: 3.2, color: '#2c2e30' },
  ],
  // Pino piñonero centenario de la entrada (Carretera del Ebro, junto al Canal de Tauste):
  // el LiDAR lo da en (−479,8, 111,5), 16,2 m de alto y 11,4 m de radio de copa. Sustituye al
  // árbol genérico de arboles.json.
  pino: { x: -479.78, z: 111.5, alto: 16.2, radioCopa: 11.4 },
  // Sala de Cultura (Calle San Roque 26; OSM «Casa Cultural Cabanillas»): fachada de bloque
  // blanco al este, a la placita del final de San Roque, con el gran arco de entrada, el rótulo
  // y óculos. Terraza al sur, sobre el talud del canal, con lo que se ve en la ortofoto (PNOA): junto a la
  // fachada, una franja de árboles; en el borde de fuera, el toldo oscuro, y al oeste, suelo rojo al
  // aire. La altura del toldo es la que da el LiDAR, que lo tomaba por copas de árbol.
  salaCultura: {
    fachada: [[3.4, 297.1], [-0.3, 308.0]],     // cara exterior del pórtico (Catastro 451)
    fondoPortico: 1.65,                         // hasta la fachada del edificio 7
    alto: 7.0,
    terraza: [[-0.3, 308.0], [-26.3, 298.8]],   // fachada sur (Catastro 7 y 8)
    largoTerraza: 32.4,                         // hacia el oeste, desde la placita
    fondoTerraza: 13.9,
    toldo: { u: [0.4, 28.3], w: [7.2, 13.7], alto: [4.0, 3.4] },   // u a lo largo, w hacia el canal; alto junto a los árboles y fuera
    arbolesDeToldo: [[-23.59, 309.31], [-19.78, 310.94], [-14.17, 313.55], [-18.66, 314.52], [-8.37, 317.42]],
    // El pórtico del Catastro (451) se sustituye por el modelo
    sustituye: [451],
  },
  // Islote de la NA-126 con la calle San Roque, delante de la Peluquería Isabel (fotos de Rubén,
  // 2026-12-20): bordillo de hormigón, tierra con hierba, matas de gramínea (estipa), una piedra
  // grande de granito, un arbolito pelado, el poste con las cuatro placas de dirección (centro villa,
  // ayuntamiento, sala de cultura y biblioteca, las dos últimas en magenta) mirando al oeste (a quien
  // viene por la NA-126) y una señal redonda en la punta este. El contorno es la cuña que el suelo
  // del juego ya deja sin asfaltar entre la NA-126 y el ramal de San Roque (medida en la vista
  // cenital del juego, ±0,3 m). Lo construye src/escena/singulares.js (creaIslote).
  islote: {
    contorno: [[-102.4, 249.75], [-101.2, 248.75], [-95.2, 248.65], [-93.9, 249.1], [-93.3, 249.9], [-93.9, 250.5],
      [-101.2, 250.55]],
    bordilloAlto: 0.16,
    bordilloAncho: 0.16,
    señal: { postes: [[-100.3, 249.65], [-99.1, 249.65]], mira: [-1, 0],
      placas: [
        { texto: 'centro villa', fondo: '#f2f0ea', tinta: '#5a5650', icono: 'diana' },
        { texto: 'ayuntamiento', fondo: '#f2f0ea', tinta: '#5a5650', icono: 'edificio' },
        { texto: 'sala de cultura', fondo: '#c8418a', tinta: '#ffffff', icono: 'sala' },
        { texto: 'biblioteca', fondo: '#c8418a', tinta: '#ffffff', icono: 'libro' },
      ] },
    piedra: { en: [-99.6, 249.9], tamaño: [1.3, 0.55, 0.75] },
    arbol: { en: [-96.4, 249.55], alto: 2.1 },
    señalRedonda: { en: [-94.2, 249.85], alto: 2.2, radio: 0.3, mira: [1, 0] },
    matas: [[-101.7, 249.8], [-101.1, 249.25], [-101.0, 250.2], [-100.3, 250.25], [-99.9, 249.1], [-98.9, 249.3], [-98.6, 250.2],
      [-98.1, 249.6], [-97.6, 250.1], [-97.2, 249.1], [-96.8, 250.0], [-96.0, 250.15], [-95.7, 249.15], [-95.2, 249.8], [-94.6, 249.4],
      [-94.4, 250.2]],
  },
};

// Edificios del Catastro que se quitan del mundo (dibujo, física, peatones): los que sustituye un
// modelo singular y los que no existen (comprobado con las fotos de Rubén):
// - 1543: caja de 4,5 × 4,5 m y 13,6 m de alto junto al pino de la entrada; allí no hay nada
// - 575: la plaza de la iglesia con el solar del campanario (el Catastro le da 7,4 m y el LiDAR
//   le hacía un tejado con la torre y los árboles); la iglesia son el 572 y el 1004
// Además, las casas modeladas a mano (datos/casas.js)
export const EDIFICIOS_SUSTITUIDOS = new Set([...SINGULARES.salaCultura.sustituye, 1543, 575, ...EDIFICIOS_CASAS]);

// Muros y vallas de muros.json que no existen: al pie del campanario el LiDAR vio una «valla»
// de 2 m; en realidad es un murete de hormigón con barandilla negra (lo pone singulares.js)
// y, más al sur, los bolardos del bordillo
export const ZONAS_SIN_MUROS = [{ x: 109, z: 211, radio: 17 },
  { x: -248.17, z: 240.58, radio: 0.5 }];          // mirador del canal: su verja va en casasCarretera.js
