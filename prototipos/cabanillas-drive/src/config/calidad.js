// Parámetros de calidad de render. Ajustar aquí, no en el código de la escena.
// Nivel: ?calidad=alto|medio|intermedio|bajo, el elegido a mano o el que toque por potencia (nivel.js).
import { eligeNivel } from './nivel.js';

export const NIVELES = {
  alto: {
    pixelRatioMax: 1.5,
    sombras: true, mapaSombras: 4096, radioSombras: 110,
    ao: true, aoMediaResolucion: false,
    distanciaArbolesDetalle: 110, radioHierba: 70,
    detalleSuelo: true, lucesFarolas: 8,
    // Coches aparcados: modelo completo / versión ligera / coche genérico hasta el máximo
    cocheLejos: { triangulos: 3000, error: 0.03 },   // coches a media distancia (src/escena/ligero.js)
    distanciaCochesDetalle: 55, distanciaCochesLejos: 180, distanciaCochesMax: 900,
    distanciaMaquinaria: 450,    // tractores, cosechadoras y aperos: más lejos no se dibujan
    // Edificios con tejado del LiDAR hasta esta distancia (más lejos, techo plano)
    distanciaEdificiosDetalle: 700, sombrasEdificios: true,
    terreno: 'assets/cabanillas.glb', atlasTejados: 'assets/tejados.jpg',
    // Cielo fotográfico: ancho máximo del fondo y de la imagen de la que salen los reflejos
    // (con 4096 px los reflejos ocupan ~200 MB de memoria gráfica; con 2048, ~50 MB)
    cielo: { anchoFondo: 4096, anchoReflejos: 2048, cubo: 1024 },   // cubo: lado de cada cara, el que da la foto (4096 / 4)
    compacta: true,              // texturas de archivo comprimidas al cargar (src/escena/compacta.js)
    niebla: null, camaraLejos: 6000,
    // Descarga aproximada (MB): la barra de carga no baja de aquí hasta conocer los tamaños reales.
    // Medido el 20-12-2026 (sin contar la compresión del servidor, que el contador no ve): 35 MB
    descargaEstimadaMB: 35,
    // Resolución dinámica: si los FPS caen del objetivo, baja la resolución interna (hasta el mínimo)
    // Todo lo fijo va en una sola malla (src/escena/fijos.js) y se dibujan solo las celdas que se ven o
    // dan sombra (src/escena/celdas.js): lado de la celda de cada tipo (m), sin distancia máxima.
    // «capaPx»: lado de cada textura pintada al cargar
    capasCochesPx: 512,         // texturas de los detalles de los coches (src/escena/coches.js)
    capasArbolesPx: 512,
    fijos: { capaPx: 512 },
    celdas: {
      movimientoM: 8, giroGrados: 20, msPorFotograma: 1,
      tipos: {
        bordillos: { lado: 60 }, aceras: { lado: 60 }, pintura: { lado: 60 }, muros: { lado: 60 }, vallas: { lado: 60 }, postes: { lado: 60 },
        farolas: { lado: 60 }, mobiliario: { lado: 60 }, singulares: { lado: 60 }, detalleSingulares: { lado: 60 },
        casas: { lado: 60 }, detalleCasas: { lado: 60 }, rejas: { lado: 60 },
      },
    },
    resolucionDinamica: { objetivoFps: 45, minimo: 0.75 },
  },
  medio: {
    pixelRatioMax: 1.25,
    sombras: true, mapaSombras: 2048, radioSombras: 80,
    ao: true, aoMediaResolucion: true,
    distanciaArbolesDetalle: 90, radioHierba: 55,
    detalleSuelo: true, lucesFarolas: 4,
    cocheLejos: { triangulos: 3000, error: 0.03 },   // coches a media distancia (src/escena/ligero.js)
    distanciaCochesDetalle: 45, distanciaCochesLejos: 120, distanciaCochesMax: 600,
    distanciaMaquinaria: 320,
    distanciaEdificiosDetalle: 400, sombrasEdificios: true,
    terreno: 'assets/cabanillas.glb', atlasTejados: 'assets/tejados.jpg',
    cielo: { anchoFondo: 4096, anchoReflejos: 1024, cubo: 1024 },
    compacta: true,
    niebla: null, camaraLejos: 6000, descargaEstimadaMB: 35,
    capasCochesPx: 512,         // texturas de los detalles de los coches (src/escena/coches.js)
    capasArbolesPx: 512,
    fijos: { capaPx: 512 },
    celdas: {
      movimientoM: 8, giroGrados: 20, msPorFotograma: 1,
      tipos: {
        bordillos: { lado: 60 }, aceras: { lado: 60 }, pintura: { lado: 60 }, muros: { lado: 60 }, vallas: { lado: 60 }, postes: { lado: 60 },
        farolas: { lado: 60 }, mobiliario: { lado: 60 }, singulares: { lado: 60 }, detalleSingulares: { lado: 60 },
        casas: { lado: 60 }, detalleCasas: { lado: 60 }, rejas: { lado: 60 },
      },
    },
    resolucionDinamica: { objetivoFps: 35, minimo: 0.7 },
  },
  // Móvil: terreno simplificado con ortofoto a 768 px, atlas de tejados a la mitad, niebla
  // más cercana (recorta lo lejano)
  bajo: {
    pixelRatioMax: 1,
    sombras: true, mapaSombras: 1024, radioSombras: 50,
    ao: false, aoMediaResolucion: true,
    distanciaArbolesDetalle: 55, radioHierba: 30,
    detalleSuelo: 'ligero', lucesFarolas: 0,   // de noche, solo halos y charcos de luz
    distanciaCochesDetalle: 15, distanciaCochesLejos: 40, distanciaCochesMax: 230,
    distanciaMaquinaria: 200,
    // Las sombras de los edificios ya están pintadas en la ortofoto (mismo sol): en móvil no se
    // calculan
    distanciaEdificiosDetalle: 70, celdaEdificios: 160, sombrasEdificios: false,
    terreno: 'assets/cabanillas_bajo.glb', atlasTejados: 'assets/tejados_bajo.ktx2',
    ktx2: true,                 // texturas de archivo comprimidas (src/escena/ktx2.js)
    // Sin esto el móvil se queda sin memoria gráfica y la vista 3D sale en blanco
    cielo: { anchoFondo: 1024, anchoReflejos: 512 },
    // Texturas de coches, personas y árboles reducidas a este lado máximo (px)
    texturaMax: 512,
    // Texturas que el juego pinta al cargar (src/escena/lienzos.js), en px de lado
    capasCochesPx: 256,
    capasArbolesPx: 512,
    fijos: { capaPx: 256 },     // lado de cada textura de lo fijo (src/escena/fijos.js)
    lienzos: { fachadaMax: 256, letreroMitadDesde: 512 },
    // Mallas del pueblo entero: solo se dibujan las celdas que se ven o dan sombra
    // (src/escena/celdas.js). Se rehacen al moverse o girar la cámara esto como mucho. Por tipo:
    // lado de la celda, distancia máxima (sin contar desde el aire), hasta dónde da sombra, y desde
    // dónde el terreno usa su versión lejana (m)
    celdas: {
      movimientoM: 5, giroGrados: 15, msPorFotograma: 1,
      tipos: {
        terreno: { lado: 60, lejos: 60 }, horizonte: { lado: 400, max: 1400 }, edificios: { lado: 60 },
        bordillos: { lado: 50, max: 120, sombraMax: 0 }, aceras: { lado: 50, max: 150 }, pintura: { lado: 50, max: 200 },
        muros: { lado: 50, max: 220 }, vallas: { lado: 50, max: 250 }, postes: { lado: 50, max: 100 },
        farolas: { lado: 50, max: 200 }, mobiliario: { lado: 50, max: 180 }, singulares: { lado: 50, sombraMax: 40 }, detalleSingulares: { lado: 50, max: 150, sombraMax: 25 },
        casas: { lado: 50, sombraMax: 40 }, detalleCasas: { lado: 30, max: 110, sombraMax: 25 }, rejas: { lado: 20, max: 46, sombraMax: 12 },
      },
    },
    // Modelos con menos triángulos, hechos al cargar (src/escena/ligero.js). «sombra»: triángulos (o
    // parte de ellos) de la versión que solo se usa para la sombra
    ligero: {
      sombraCoche: 500, sombraJugador: 0.1,
      cocheCerca: { triangulos: 5200, error: 0.01 }, cocheLejos: { triangulos: 2000, error: 0.03 },
      arboles: {
        tronco: { parte: 0.2, error: 0.05, sombra: 0.1 },
        hojas: { parte: 0.42, agranda: 0.95 },
      },
      maquinaria: { parte: 0.35, error: 0.02 },
      personas: { triangulos: 5000, error: 0.05, sombra: 500 },
    },
    niebla: { cerca: 450, lejos: 1300 }, camaraLejos: 1400, descargaEstimadaMB: 28,
    resolucionDinamica: { objetivoFps: 30, minimo: 0.6 },
  },
};

// Móviles que van sobrados en «bajo»: los mismos archivos y texturas, con más resolución, sombras más
// nítidas y más lejos lo que en «bajo» se recorta. Sin oclusión ambiental, que es lo que más cuesta
const tiposIntermedio = structuredClone(NIVELES.bajo.celdas.tipos);
for (const tipo of Object.values(tiposIntermedio)) {
  if (tipo.max) tipo.max = Math.round(tipo.max * 1.2);
  if (tipo.sombraMax) tipo.sombraMax = Math.round(tipo.sombraMax * 1.3);
}
NIVELES.intermedio = {
  ...NIVELES.bajo,
  base: 'bajo',                // cantidades (gente, tráfico, partículas…) y sombreadores de esa calidad
  pixelRatioMax: 1.5,
  mapaSombras: 2048, radioSombras: 60,
  distanciaArbolesDetalle: 75, radioHierba: 40,
  distanciaCochesDetalle: 25, distanciaCochesLejos: 65, distanciaCochesMax: 320,
  distanciaMaquinaria: 260, distanciaEdificiosDetalle: 95,
  celdas: { ...NIVELES.bajo.celdas, tipos: tiposIntermedio },
  niebla: { cerca: 600, lejos: 1800 }, camaraLejos: 1900,
  resolucionDinamica: { objetivoFps: 55, minimo: 0.67 },     // 0,67 × 1,5 = la resolución de «bajo»
};

const eleccion = eligeNivel(NIVELES);
const { nivel } = eleccion;

export const CALIDAD = {
  nivel,
  base: nivel,                 // la que manda en las tablas { alto, medio, bajo }
  origen: eleccion.origen,     // 'direccion' | 'mano' | 'auto'
  medida: eleccion.medida ?? null,
  ...NIVELES[nivel],
  antialias: true,
  // Obstáculos fijos activos alrededor del coche (src/fisica/fisica.js)
  radioColisiones: 45,
  camaraCerca: 0.5,
  girosPrevios: 6,             // vueltas de cámara dibujadas durante la carga (src/escena/render.js, calienta)
};
