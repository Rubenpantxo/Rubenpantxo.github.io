// Parámetros de la escena y del visor de comprobación. Ajustar aquí.
export const ESCENA = {
  rutaGlb: 'assets/cabanillas.glb',
  rutaTerreno: 'assets/terrain/',
  rutaCalles: 'assets/osm/calles.geojson',
  rutaCaminos: 'assets/osm/caminos.geojson',
  rutaAceras: 'assets/osm/aceras.json',          // centro de la acera de cada calle (tools/11_suelo.py)
  rutaMallaAceras: 'assets/osm/',                // losa de las aceras (tools/aceras_malla.py)
  rutaAgua: 'assets/osm/agua.geojson',
  rutaMarcas: 'assets/osm/marcas.json',
  rutaFarolas: 'assets/farolas.json',
  rutaUsos: 'assets/osm/usos.geojson',
  rutaPoi: 'assets/osm/poi.geojson',
  rutaMuros: 'assets/muros.json',
  rutaPersonas: 'assets/personas/',
  rutaElementos: 'assets/osm/elementos.json',
  rutaOrto: 'assets/orto/orto.json',
  rutaEdificios: 'assets/buildings.geojson',
  rutaAspecto: 'assets/edificios_aspecto.json',
  rutaAtlasTejados: 'assets/tejados.jpg',
  rutaTejados: 'assets/',
  rutaCoches: 'assets/coches/',
  rutaCochesAparcados: 'assets/coches_aparcados.json',
  rutaArboles: 'assets/arboles.json',
  rutaModelosArboles: 'assets/arboles/',
  rutaVegetacion: 'assets/vegetacion/',
  rutaSol: 'assets/sol.json',
  rutaSuelo: 'assets/suelo/',
  rutaCielo: 'assets/cielo/',
  rutaHorizonte: 'assets/horizonte/',   // anillo de 8 × 8 km (tools/40_horizonte.py)
  // Coches aparcados: a menos de esta distancia de la cámara se dibuja el modelo detallado
  distanciaCochesDetalle: 70,
  segundosRepartoCoches: 0.25,
  msObraEdificios: 4,        // por fotograma, para construir los edificios con detalle (a trozos)

  // La ortofoto ya trae la luz del día en que se tomó: sin iluminación se ve como la foto
  terrenoSinLuz: true,
  tejadosSinLuz: true,

  // Líneas de calles OSM sobre el terreno (comprobación de alineación)
  calles: { color: 0xffe000, alturaSobreSuelo: 0.6, pasoMaxM: 2 },

  // Comprobación GLB ↔ terrain.f32 (puntos aleatorios)
  puntosComprobacion: 300,

  niebla: { color: 0xc9d6e3, cerca: 1200, lejos: 4000 },
  camara: { fov: 55, posicion: [-420, 320, 520], objetivo: [0, 10, 0], distanciaMax: 2500 },
  // Sol si falta assets/sol.json (acimut desde el norte, horario). Intensidad siempre de aquí.
  sol: { elevacionGrados: 60, acimutGrados: 200, intensidad: 2.4 },
};

// Losa de las aceras (src/escena/aceras.js): cemento con una junta cada juntaM a lo largo de la calle
export const ACERA = { color: 0xa39c8c, juntaM: 1.5, losasPorTextura: 2 };
