// Peatones (personas de MakeHuman, tools/build_personas.py) paseando por las aceras. Ajustar aquí.
// Las aceras son las mismas que dibuja el suelo (tools/11_suelo.py): en las calles del casco, la
// franja de 1,3 m junto a las fachadas (assets/osm/aceras.json); en el resto, 1,8 m junto a la
// calzada de cada calle OSM, más las calles peatonales y sendas urbanas.
export const PEATONES = {
  activo: true,
  cantidad: { alto: 45, medio: 30, bajo: 12 },
  variantes: { alto: 12, medio: 12, bajo: 6 },   // personas distintas que se cargan
  animacionCercaM: 50,                           // más lejos, la animación se actualiza 1 de cada 3 fotogramas
  visibleHastaM: { alto: 110, medio: 85, bajo: 60 },   // más lejos se simulan pero no se dibujan
  sombraHastaM: 45,
  // De noche sale menos gente (fracción de la cantidad con oscuridad total)
  fraccionNoche: 0.3,
  apareceEntreM: [30, 115],     // distancia al jugador al aparecer
  desapareceM: 140,
  velocidadMs: [1.0, 1.5],
  // Media calzada por tipo de vía (igual que tools/08_arboles.py y 11_suelo.py) + media acera
  mediaCalzadaM: { primary: 4.0, secondary: 4.0, tertiary: 3.5, residential: 3.0, unclassified: 3.0,
    living_street: 2.5, service: 2.2, pedestrian: 0.0 },
  mediaAceraM: 0.9,
  // Sendas peatonales de caminos.geojson (por el centro)
  sendas: ['footway', 'pedestrian', 'steps'],
  // Una calle solo tiene peatones si hay edificios a menos de esta distancia (casco urbano)
  edificioCercaM: 22,
  // Paso por la acera (src/juego/peatones.js)
  derechaM: [0.12, 0.32],       // cada uno va algo a la derecha del centro de la acera
  hombrosM: 0.62,               // distancia mínima entre dos personas
  miraM: 2.4,                   // desde aquí empiezan a esquivarse
  desvioMaxM: 0.55,             // lo que se apartan del centro de la acera
  redMinimaM: 60,               // en trozos de acera sueltos más cortos no aparece nadie
  margenCebraS: 6,              // no cruzan si un coche en marcha llegaría antes de este tiempo
  // Cada uno anda a su manera (src/juego/andares.js)
  andares: {
    unBolsillo: 0.16, dosBolsillos: 0.14,       // fracción que lleva las manos así
    zancada: [0.8, 1.0], braceoGrados: [9, 21], codoGrados: [12, 30], separaGrados: [5, 9], palmaGrados: [5, 30],
    inclinaGrados: [-1, 3],
    mayores: { espalda: 0.45, velocidadMs: [0.65, 0.95], zancada: [0.6, 0.75], inclinaGrados: [6, 12] },
  },
  // Reacción a los coches: se apartan si uno se acerca rápido
  apartarseM: 3.0,
  distanciaCocheM: 9,
  // Correcciones de los modelos al cargarlos (src/juego/corrigePersonas.js)
  correccion: {
    tobilloDentroM: 0.02,          // el tobillo, este poco por dentro de la cadera (de pie)
    dedosRad: [0.4, 0.55, 0.4],    // flexión de cada falange (mano relajada, medio cerrada)
    pulgar: 0.35,                  // el pulgar, menos
  },
};
