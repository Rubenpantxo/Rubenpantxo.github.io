// Parámetros del modo a pie (src/juego/peaton.js). Ajustar aquí.
export const PEATON = {
  altoM: 1.75,
  radioM: 0.3,
  ojosM: 1.65,              // altura de los ojos sobre el suelo
  escalonM: 0.35,           // sube bordillos y escalones de hasta esta altura
  andarMs: 4.0,             // el paseo por el pueblo recorre distancias grandes en un tiempo razonable
  correrMs: 5.5,            // Mayús / acelerar en táctil
  sensibilidad: 0.0024,     // radianes por píxel de ratón o de dedo
  giroTeclasRad: 2.2,       // giro con las flechas, rad/s
  fov: 70,
  // Vista desde fuera (👁 o C): cámara a la espalda del personaje (src/juego/figuraAPie.js)
  terceraPersona: {
    distanciaM: 3.8, alturaM: 1.6, cabeceo: 0.14,   // cabeceo: cuánto mira hacia abajo de más (rad)
    distanciaMinimaM: 0.7, margenM: 0.3,
    giroSuavizado: 12, zancadaMax: 2.2,
  },
  distanciaSubirM: 3.5,     // para volver a subir al coche
  velocidadBajarKmh: 8,     // solo se baja con el coche casi parado
};
