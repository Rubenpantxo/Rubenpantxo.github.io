// Parámetros del tráfico (src/juego/trafico.js). Ajustar aquí.
export const TRAFICO = {
  // Coches circulando a la vez según la calidad
  cantidad: { alto: 14, medio: 10, bajo: 6 },
  // Velocidad de crucero por tipo de vía OSM (las que no aparecen no tienen tráfico)
  velocidadKmh: {
    primary: 50, primary_link: 35, secondary: 45, tertiary: 40, unclassified: 35,
    residential: 30, living_street: 15,
  },
  // Distancia desde el eje de la calle al centro del coche (circulan por la derecha)
  desplazamientoM: { doble: 1.6, unico: 0.6 },
  aceleracion: 2.2,          // m/s²
  frenada: 5.5,              // m/s²
  aceleracionLateral: 2.2,   // m/s²: a qué velocidad toma las curvas
  distanciaSeguridadM: 3,    // hueco que deja con el de delante parado
  distanciaAparcadoM: 7,     // y con un coche del jugador dejado en medio: sitio para salir a rodearlo
  marchaAtrasMs: 1.2,        // si está más pegado, primero retrocede
  vistaDelanteM: 22,         // distancia a la que mira si hay alguien delante
  apareceEntreM: [110, 320], // aparecen a esta distancia del jugador…
  desapareceM: 380,          // …y se recolocan si se alejan más
  seVeHastaM: 300,           // más cerca y delante de la cámara, ni aparecen ni desaparecen
  bordeMapaM: 690,           // las calles que acaban más allá salen del mapa
  // Trazada (src/datos/rutaTrafico.js)
  ruta: {
    pasoM: 0.5,
    suavizaM: 5,             // redondeo de las esquinas: media de lo que hay a cada lado
    derechaM: 0.8,           // en los giros a la derecha se abre hasta aquí del eje, para no pisar la esquina
    preparaGiroM: 8,
    holguraM: 0.25,          // hueco con los coches aparcados
    rampaM: 0.22,            // lo que se aparta por metro que avanza
    limiteM: [-2.0, 2.2],    // hasta dónde se aparta (negativo: carril contrario)
  },
  paradoPorCocheS: 4,        // tras este tiempo detrás de un vehículo aparcado en medio, lo rodea
  cruceBloqueadoS: 5,        // dos que se estorban: pasa uno tras este tiempo
  recolocaParadoS: 20,       // atascado este tiempo y sin que se le vea, se recoloca
  colores: [0xf2f2f0, 0xd9dadc, 0x9ea3a8, 0x4a4d52, 0x1d1f22, 0x8f1d1d, 0x1f3d6b, 0x6b7a3a, 0xc9b28a],
};
