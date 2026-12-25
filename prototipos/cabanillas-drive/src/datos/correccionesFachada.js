// Correcciones de fachada por id de edificio del Catastro (buildings.geojson), tras comparar las casas
// del juego con las de verdad, calle a calle (PLAN_FACHADAS, fase 1). No cambian la geometría: la altura
// sigue siendo la del LiDAR; solo cuántas filas de huecos se pintan y en qué lados.
//   plantas: filas de huecos de todo el edificio (el Catastro o la altura daban otra cosa)
//   altura: metros sobre la base; la excepción a lo de arriba, para cobertizos a los que el LiDAR del
//     Catastro les da la altura de la casa de al lado (lo pone ponAlturas)
//   sinCiegos: ningún hueco de las paredes a la calle se queda sin ventana por sorteo
//   lados: { índice del lado del anillo exterior: … }, solo para esa pared:
//     plantas: lo que se ve desde esa calle (por detrás el edificio puede tener más)
//     ciego: pared sin huecos
//     calle: da a la calle aunque el Catastro la dé por medianera
// Los colores y estilos van en fachadasReales.js.
export const CORRECCIONES = {
  // --- Más bajos de lo que dice el dato
  391: { altura: 5.9 },                               // casa encalada junto a la 18 de Ramón y Cajal
  1749: { altura: 4.3 },                              // porche de la 84 de Caballeros

  // --- Les faltaba una planta
  // Fueros de Navarra
  739: { plantas: 2, lados: { 2: { plantas: 1 } } },     // esquina con Bardenas (por Bardenas es un muro bajo)
  1205: { plantas: 2 },                               // portón viejo de madera (salía como cobertizo)
  1586: { plantas: 2 },                               // chalé de ladrillo, esquina con Bécquer (tres huellas)
  1287: { plantas: 2, lados: { 13: { plantas: 1 } } },   // por Bécquer, el tramo del fondo es bajo
  1655: { plantas: 2, lados: { 3: { calle: true } } },
  // San Francisco Javier
  1371: { plantas: 2, sinCiegos: true },              // 3
  936: { plantas: 2 },                                // extremo de la 76
  1269: { plantas: 2, sinCiegos: true },              // extremo de la 66
  1055: { plantas: 2, sinCiegos: true },              // 4
  // Caballeros de Jerusalén
  1170: { plantas: 2 },                               // tercera de la hilera
  1666: { plantas: 2 },                               // 48
  1811: { plantas: 2 },                               // 42
  625: { plantas: 2 },                                // 20
  // San Isidro
  796: { plantas: 2 },                                // 102
  1489: { plantas: 2 },                               // 8
  // Ramón y Cajal
  10: { plantas: 2 },                                 // 48
  68: { plantas: 2 },                                 // 30
  479: { plantas: 2 },                                // 20
  511: { plantas: 2 },                                // 14
  // Juan XXIII
  66: { plantas: 2 },                                 // junto a la 49
  465: { plantas: 2 },                                // 15
  347: { plantas: 2 },                                // mitad izquierda de la casa vieja
  291: { plantas: 2 },                                // esquina con Iglesia
  // Las Eras y plaza Príncipe de Viana
  1295: { plantas: 2, sinCiegos: true },              // junto a la 89 de Ramón y Cajal
  111: { plantas: 2 },                                // 5

  // --- Desde la calle se ven menos plantas
  647: { lados: { 1: { plantas: 1 } } },              // cochera de Fueros (por Ramón y Cajal es la 71, de 2)
  642: { lados: { 1: { plantas: 1 } } },              // trasera de Fueros (por Ramón y Cajal es la 51, de 2)
  1272: { lados: { 2: { plantas: 1 } } },             // Fueros, muro con parches
  1582: { lados: { 3: { plantas: 2 } } },             // Caballeros, cuerpo volado de la 77
  184: { lados: { 3: { plantas: 2 }, 5: { plantas: 2 } } },   // Ramón y Cajal 40/42
  310: { lados: { 3: { plantas: 1 } } },              // Juan XXIII, tapia antes de la 14
  286: { lados: { 3: { plantas: 2 } } },              // San Roque, esquina junto a la 9
  435: { lados: { 3: { ciego: true } } },             // Iglesia, paño junto a la 23
  442: { lados: { 2: { plantas: 2 }, 6: { plantas: 2 } } },   // Iglesia, centro de la 4
  280: { lados: { 3: { plantas: 1 }, 4: { plantas: 1 }, 11: { plantas: 1 } } },   // Honda 8 y 10
  187: { lados: { 3: { plantas: 1 } } },              // Canal, junto a la 2
  76: { lados: { 0: { plantas: 2 } } },               // el Saco 4/3
  // Sin tocar: 1266 (Bardenas Reales, en obras en la foto) y 297 (Canal: el ventanuco de arriba es la tercera)

  // --- Fachadas a la calle pintadas como medianera: dentro de la 290 hay otra huella (la 320) y el
  // cálculo de medianeras la toma por un vecino
  290: { lados: { 1: { calle: true } } },             // Ramón y Cajal, entre la 24 y la 26
};

export function ponAlturas(geoEdificios) {
  for (const { properties: p } of geoEdificios.features) p.height = CORRECCIONES[p.id]?.altura ?? p.height;
}
