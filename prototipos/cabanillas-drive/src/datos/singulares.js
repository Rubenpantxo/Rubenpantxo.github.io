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
  // Pino piñonero centenario de la entrada (Carretera del Ebro, junto al Canal de Tauste):
  // el LiDAR lo da en (−479,8, 111,5), 16,2 m de alto y 11,4 m de radio de copa. Sustituye al
  // árbol genérico de arboles.json.
  pino: { x: -479.78, z: 111.5, alto: 16.2, radioCopa: 11.4 },
  // Sala de Cultura (Calle San Roque 26; OSM «Casa Cultural Cabanillas»): fachada de bloque
  // blanco al este, a la placita del final de San Roque, con el gran arco de entrada, el rótulo
  // y óculos; terraza con pérgola al sur, sobre el talud del canal.
  salaCultura: {
    fachada: [[3.4, 297.1], [-0.3, 308.0]],     // cara exterior del pórtico (Catastro 451)
    fondoPortico: 1.65,                         // hasta la fachada del edificio 7
    alto: 7.0,
    terraza: [[-0.3, 308.0], [-26.3, 298.8]],   // fachada sur (Catastro 7 y 8)
    fondoTerraza: 6.0,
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
export const ZONAS_SIN_MUROS = [{ x: 109, z: 211, radio: 17 }];
