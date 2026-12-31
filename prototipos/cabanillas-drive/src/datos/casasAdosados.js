// Más adosados de ladrillo salmón del modelo de San Isidro 65-75 (casasPizarraCalles.js) y las dos casas de la
// esquina, con las fotos de Rubén (2025) y las fachadas vistas de frente en Street View (solo para mirar).
// Huellas, del Catastro. Formato: casasSanIsidro.js. A ojo: persianas y reparto exacto de pilares y cancelas.
import { adosadoSI } from './casasPizarraCalles.js';

const SALMON = 'ladrilloSalmon';
const ventana = (u, y, extra = {}) => ({ t: 'v', u, y, marco: 'blanco', colorPersiana: 'blanca', ...extra });
const puerta = (u, y, extra = {}) => ({ t: 'p', u, y, mat: 'blanca', hojas: 1, ...extra });
const Y1 = [3.7, 5.35]; const YB = [0.95, 2.35];
const alta = (a, b, persiana) => ventana([a, b], Y1, { persiana, sinTravesano: persiana > 0.7 });
const baja = (a, b, persiana = 0.3) => ventana([a, b], YB, { persiana });

// Valla de una casa: [desde, hasta] con murete y barandilla, pilares y cancelas, en metros desde su izquierda
function valla(u0, { tramos, pilares, puertas = [], pilar = 'enfoscadoCrema', alto = 1.75 }) {
  const m = ([a, b]) => [u0 + a, u0 + b];
  return {
    tramos: tramos.map(({ u, murete = 0.35, mat = 'enfoscadoCrema', reja = 1.15, color = 'gris', tipo = 'barrotes' }) =>
      ({ u: m(u), murete: { alto: murete, mat }, ...(reja && { barandilla: { alto: reja, color, tipo } }) })),
    pilares: pilares.map((u) => ({ u: u0 + u, ancho: 0.4, alto, mat: pilar })),
    puertas: puertas.map(({ u, alto: h = 1.05, color = 'gris', tipo = 'peaton', panel }) => ({ u: m(u), alto: h, color, tipo, panel })),
  };
}
// Canto de ladrillo del alero y bajante, a lo largo de la fila
const canto = (u, w) => [{ u, y: [5.72, 6.2], w: w - 0.68, fondo: 0.1, mat: SALMON }];
const tejado = (u, w, extra = {}) => ({ u, w, alero: 6.05, pendiente: 16, vuelo: [0.7, 0.5], teja: '#8f5f48', sofito: 'blanco', cornisa: 0.05, pinon: SALMON, ...extra });

// ===== Calle San Isidro 47 a 63 (acera norte, de la esquina al 65)
const A0 = 25.56; const PASO = 7.752;
const LIM_SI = Array.from({ length: 8 }, (_, k) => A0 + PASO * k);
const M_SI = { limites: LIM_SI };
const SF = 4.85;
const adosado = (numero, k, o) => adosadoSI(numero, k, { ...o, valla: valla(LIM_SI[k], o.valla) }, M_SI);

// Nº 47, la esquina: porche en alto con columna blanca y escalera, garaje a ras de calle, alero de ladrillo
// muy volado, tejado de teja marrón con placas y valla de pilares con balaustres blancos
const casa47 = {
  numero: 47, u: [0, 12.7],
  cuerpos: [
    { u: [0, 5.47], w: [5.55, 14.6], alto: 4.95, mat: SALMON,
      huecos: [ventana([0.9, 3.2], [2.55, 4.15], { persiana: 1 }), { t: 'p', u: [4.0, 4.85], y: [1.8, 4.0], mat: 'madera', cortina: true }] },
    { u: [5.47, 12.7], w: [3.44, 14.6], alto: 4.95, mat: SALMON,
      huecos: [ventana([6.85, 8.4], [3.3, 4.55], { cortina: true }), ventana([9.7, 11.1], [3.3, 4.55], { cortina: true }),
        puerta([5.9, 6.7], [0, 2.0]), { t: 'g', u: [7.45, 10.35], y: [0, 2.15], tipo: 'chapa', color: '#eceae4' }] },
  ],
  plataformas: [{ u: [0, 3.65], w: [2.35, 5.55], y: 1.8, mat: 'baldosaRoja', lateral: SALMON }, { u: [3.65, 5.47], w: [4.4, 5.55], y: 1.8, mat: 'baldosaRoja', lateral: SALMON }],
  escaleras: [{ u: [3.75, 5.3], w: [1.7, 4.4], y: [0, 1.8], peldanos: 9, mat: 'baldosaRoja' }],
  muretes: [{ de: [0.1, 2.4], a: [3.65, 2.4], alto: 2.65, mat: SALMON }, { de: [0.1, 2.4], a: [0.1, 5.55], alto: 2.65, mat: SALMON },
    { de: [3.65, 2.4], a: [3.65, 4.3], alto: 2.65, mat: SALMON }, { de: [5.4, 2.0], a: [5.4, 3.5], alto: 2.4, mat: SALMON },
    { de: [0.12, 0.24], a: [0.12, 2.3], alto: 0.75, mat: SALMON, barandilla: { alto: 0.7, color: 'blanco', tipo: 'ornamental' } }],
  columnas: [{ u: 0.32, w: 2.45, y: [2.65, 4.75], radio: 0.2 }],
  porches: [{ u: [0, 5.47], w: [1.75, 5.55], suelo: 1.8, techo: 4.75, techoMat: 'blanco' }],
  // jardinera de ladrillo bajo las ventanas y azulejos con santos
  franjas: [{ u: [6.4, 11.2], w: 3.44, y: [2.35, 3.05], vuelo: 0.4, mat: SALMON }, { u: [6.0, 6.55], w: 3.44, y: [3.45, 4.35], vuelo: 0.03, mat: 'marmol' },
    { u: [8.75, 9.35], w: 3.44, y: [3.45, 4.35], vuelo: 0.03, mat: 'marmol' }],
  cajas: [{ u: [-0.6, 12.7], y: [4.85, 5.35], w: 1.85, fondo: 0.12, mat: SALMON }, { u: [-0.6, 12.7], y: [4.75, 4.86], w: 3.5, fondo: 1.65, mat: 'blanco' },
    { u: [-0.6, -0.5], y: [4.85, 5.35], w: 14.9, fondo: 13.1, mat: SALMON }],
  tejados: [{ u: [0, 12.7], w: [2.35, 14.6], alero: 5.72, pendiente: 33, vuelo: [0.62, 0.5], vueloLado: [0.6, 0], teja: '#7d4c3b', sofito: 'blanco', cornisa: 0.1, pinon: SALMON,
    paneles: [{ u: [1.2, 12.2], w: [6.4, 8.2], tipo: 'fv' }], velux: [{ u: [1.0, 5.2], w: [4.3, 5.2] }, { u: [9.6, 10.5], w: [5.2, 6.0] }],
    chimeneas: [{ u: 1.2, w: 9.6, alto: 1.2, mat: SALMON, ancho: 0.6 }] }],
  valla: {
    tramos: [{ u: [0.12, 12.6], murete: { alto: 0.75, mat: SALMON }, barandilla: { alto: 0.7, color: 'blanco', tipo: 'ornamental' } }],
    pilares: [0.12, 2.1, 5.0, 8.05, 11.0, 12.5].map((u) => ({ u, ancho: 0.42, alto: 1.6, mat: SALMON })),
    puertas: [{ u: [2.3, 4.8], alto: 1.5, color: 'gris', tipo: 'vehiculo', panel: 'hierroGris' }, { u: [8.25, 10.8], alto: 1.6, color: 'gris', tipo: 'vehiculo', panel: 'hierroGris' }],
  },
  pavimentos: [{ u: [5.6, 12.6], w: [0.24, 3.44], mat: 'hormigon', paso: 1.5 }, { u: [2.3, 5.3], w: [0.24, 1.7], mat: 'baldosaRoja', paso: 1.5 }],
};
// piñas blancas en lo alto de los pilares
casa47.columnas.push(...casa47.valla.pilares.flatMap(({ u }) => [{ u, w: 0.12, y: [1.66, 1.78], radio: 0.13, caras: 8 }, { u, w: 0.12, y: [1.78, 2.05], radio: 0.12, radioArriba: 0.02, caras: 8 }]));

// Nº 49: ladrillo rústico, porche hondo con pilares, jardineras de obra y verja granate
const casa49 = {
  numero: 49, u: [12.7, 25.56],
  cuerpos: [
    { u: [12.7, 17.6], w: [6.6, 16], alto: 4.95, mat: 'ladrilloRustico',
      huecos: [{ t: 'p', u: [13.1, 15.2], y: [1.8, 4.1], mat: 'madera', hojas: 2, vidrio: true }, ventana([15.9, 17.1], [2.5, 4.1], { marco: 'madera', colorPersiana: 'madera', persiana: 0.5 })] },
    { u: [17.6, 25.56], w: [4.39, 16], alto: 4.95, mat: 'ladrilloRustico',
      huecos: [ventana([19.7, 21.0], [3.3, 4.6], { marco: 'madera', colorPersiana: 'madera', persiana: 1 }), ventana([22.6, 23.9], [3.3, 4.6], { marco: 'madera', colorPersiana: 'madera', persiana: 1 }),
        { t: 'g', u: [20.3, 22.9], y: [0, 2.15], tipo: 'tablas', color: '#5a3a28' }] },
  ],
  plataformas: [{ u: [12.7, 17.6], w: [4.4, 6.6], y: 1.8, mat: 'baldosaRoja', lateral: 'ladrilloRustico' }],
  escaleras: [{ u: [13.1, 14.6], w: [2.0, 4.4], y: [0, 1.8], peldanos: 9, mat: 'baldosaRoja' }],
  muretes: [{ de: [14.7, 4.5], a: [17.6, 4.5], alto: 2.6, mat: 'ladrilloRustico' }, { de: [12.82, 0.24], a: [12.82, 4.4], alto: 1.1, mat: 'ladrilloRustico' }],
  columnas: [{ u: 17.45, w: 3.7, y: [2.9, 4.9], radio: 0.17, mat: 'ladrilloMarron' }],
  porches: [{ u: [12.7, 17.6], w: [3.35, 6.6], suelo: 1.8, techo: 4.8, techoMat: 'madera' }],
  franjas: [{ u: [16.9, 19.4], w: 4.39, y: [2.2, 2.95], vuelo: 0.85, mat: 'ladrilloRustico' }, { u: [19.4, 24.4], w: 4.39, y: [2.5, 2.95], vuelo: 0.3, mat: 'ladrilloRustico' }],
  cajas: [{ u: [12.7, 25.56], y: [4.85, 5.2], w: 3.4, fondo: 0.1, mat: SALMON }, { u: [17.6, 25.56], y: [4.8, 4.88], w: 4.4, fondo: 1.0, mat: 'madera' }],
  tejados: [{ u: [12.7, 25.56], w: [4.39, 14.6], alero: 5.75, pendiente: 33, vuelo: [1.05, 0.5], teja: '#a58a68', sofito: 'madera', cornisa: 0.1, pinon: 'ladrilloRosa',
    chimeneas: [{ u: 24.6, w: 10.4, alto: 0.9, mat: SALMON, ancho: 0.6, antena: true }] }],
  valla: {
    tramos: [{ u: [12.75, 25.4], murete: { alto: 0.7, mat: 'ladrilloRustico' }, barandilla: { alto: 0.75, color: 'granate', tipo: 'barrotes' } }],
    pilares: [12.95, 15.8, 18.0, 19.35, 22.85, 25.3].map((u) => ({ u, ancho: 0.42, alto: 1.6, mat: 'ladrilloRustico' })),
    puertas: [{ u: [16.05, 17.75], alto: 1.4, color: 'granate', tipo: 'vehiculo', panel: 'hierroGranate' }, { u: [19.6, 22.6], alto: 1.45, color: 'granate', tipo: 'vehiculo', panel: 'hierroGranate' }],
  },
  pavimentos: [{ u: [12.95, 25.4], w: [0.24, 4.39], mat: 'hormigon', paso: 1.5 }],
};

const O = [257.52, -10.8]; const E = [0.999535, -0.030488];
const HILERA = [
  adosado(51, 0, { garaje: [4.15, 7.75], bajo: [baja(0.5, 1.5), puerta([2.1, 3.1], [0, 2.3], { vidrio: true })], alto: [alta(2.2, 3.2, 0.15), alta(4.4, 5.3, 0.25)],
    valla: { tramos: [{ u: [0.1, 3.0], reja: 1.3 }], pilares: [0.2, 3.0, 4.2], puertas: [{ u: [3.2, 4.0] }, { u: [4.4, 7.5], tipo: 'vehiculo', panel: 'hierroGris' }] },
    extra: { splits: [{ u: LIM_SI[0] + 3.7, y: 3.75, w: SF }, { u: LIM_SI[0] + 6.4, y: 3.75, w: SF }] } }),
  adosado(53, 1, { garaje: [4.27, 7.75], bajo: [baja(0.7, 1.6, 1), baja(2.2, 3.1, 1), { t: 'p', u: [3.35, 4.1], y: [0, 2.3], mat: 'madera', cortina: true }], alto: [alta(2.2, 3.2, 1), alta(4.3, 5.2, 0.75)],
    valla: { tramos: [{ u: [0.1, 4.0], reja: 1.3 }], pilares: [0.3, 4.05, 5.0], puertas: [{ u: [4.25, 4.8] }, { u: [5.2, 7.6], tipo: 'vehiculo', panel: 'hierroGris' }] },
    extra: { splits: [{ u: LIM_SI[1] + 6.6, y: 3.75, w: SF }] } }),
  // 55: murete alto aplacado en rojizo y entrada abierta, con seto al fondo
  adosado(55, 2, { garaje: [0, 3.5], bajo: [puerta([3.75, 4.45], [0, 2.3], { vidrio: true }), baja(4.95, 5.8, 0.35), baja(6.4, 7.25, 0.35)], alto: [alta(2.7, 3.65, 1), alta(4.8, 5.75, 0.6)],
    valla: { tramos: [{ u: [0.1, 4.0], murete: 1.35, mat: 'baldosaRoja', reja: 0 }], pilares: [0.2, 4.0, 5.6], alto: 2.0 },
    extra: { splits: [{ u: LIM_SI[2] + 0.6, y: 3.75, w: SF }], setos: [{ u: [LIM_SI[2] + 6.9, LIM_SI[2] + 7.6], w: [0.5, 4.2], alto: 1.4, paso: 0.5 }] } }),
  // 57: seto que cubre la valla
  adosado(57, 3, { garaje: [4.25, 7.75], bajo: [baja(0.7, 1.55, 1), baja(2.1, 3.0, 1)], alto: [alta(1.9, 2.8, 1), alta(4.0, 4.85, 1)],
    valla: { tramos: [{ u: [0.1, 4.2], murete: 0.45, reja: 1.0 }], pilares: [0.35, 4.3, 5.2], puertas: [{ u: [4.5, 5.0], alto: 1.4 }, { u: [5.4, 7.55], tipo: 'vehiculo', panel: 'hierroGris' }] },
    extra: { splits: [{ u: LIM_SI[3] + 6.4, y: 5.5, w: SF }], setos: [{ u: [LIM_SI[3] + 0.7, LIM_SI[3] + 4.0], w: [0.05, 0.6], alto: 1.85, paso: 0.5 }] } }),
  adosado(59, 4, { garaje: [0, 3.5], bajo: [puerta([3.85, 4.6], [0, 2.3], { mat: 'madera' }), baja(5.0, 5.9, 0.4), baja(6.45, 7.35, 0.5)], alto: [alta(2.85, 3.85, 1), alta(5.1, 6.05, 0.3)],
    valla: { tramos: [{ u: [4.1, 7.6], murete: 0.45, reja: 1.0 }], pilares: [0.2, 3.0, 4.1], puertas: [{ u: [0.4, 2.8], tipo: 'vehiculo', panel: 'hierroGris' }, { u: [3.2, 3.9] }] },
    extra: { setos: [{ u: [LIM_SI[4] + 4.4, LIM_SI[4] + 7.4], w: [0.05, 0.6], alto: 1.85, paso: 0.5 }] } }),
  // 61: murete de plaqueta oscura con lamas blancas y toldo recogido
  adosado(61, 5, { garaje: [4.25, 7.75], bajo: [ventana([0.85, 1.8], [0.3, 2.35], { reja: true, colorReja: 'blanco' }), puerta([2.35, 3.35], [0, 2.3], { vidrio: true })], alto: [alta(2.35, 3.3, 0.6), alta(4.5, 5.45, 0.55)],
    toldo: [0.6, 3.7],
    valla: { tramos: [{ u: [0.5, 4.3], murete: 0.85, mat: 'azulejoMarron', reja: 0 }, { u: [5.9, 7.6], murete: 0.85, mat: 'azulejoMarron', reja: 0 }], pilares: [0.4, 4.4, 5.8], puertas: [{ u: [4.6, 5.6], alto: 1.5, color: 'blanco' }] },
    extra: { rieles: [[0.6, 4.2], [6.0, 7.5]].map(([a, b]) => ({ de: [LIM_SI[5] + a, 0.12], a: [LIM_SI[5] + b, 0.12], y0: 0.86, alto: 0.85, color: '#efefec', tubos: 7 })),
      splits: [{ u: LIM_SI[5] + 6.2, y: 3.75, w: SF }] } }),
  adosado(63, 6, { garaje: [0, 3.5], bajo: [puerta([3.75, 4.5], [0, 2.3], { mat: 'madera' }), baja(5.0, 5.8, 0.6), baja(6.3, 7.1, 0.6)], alto: [alta(2.6, 3.4, 0.6), alta(4.6, 5.45, 0.55)],
    valla: { tramos: [{ u: [0.1, 3.6], murete: 0.45, reja: 1.0 }], pilares: [0.25, 3.7], puertas: [{ u: [3.95, 7.5], tipo: 'vehiculo', panel: 'hierroGris' }] },
    extra: { setos: [{ u: [LIM_SI[6] + 5.0, LIM_SI[6] + 7.3], w: [1.6, 2.4], alto: 1.5, paso: 0.5 }] } }),
];
const FIN_SI = LIM_SI[7];
HILERA[0].cajas.push(...canto([A0, FIN_SI], SF));
HILERA[0].tejados = [tejado([A0, FIN_SI], [SF, 12.4], {
  paneles: [{ u: [LIM_SI[2] + 0.4, LIM_SI[2] + 6.6], w: [5.2, 7.2], tipo: 'termico' }],
  chimeneas: [2.6, 9.6, 18.4, 25.5, 33.5, 41.2, 49].map((u) => ({ u: A0 + u, w: 9.8, alto: 0.8, mat: SALMON })),
})];

// Costado del 47: tres filas de ventanas (semisótano con reja, planta y buhardilla)
const costado47 = {
  nombre: 'san_isidro_47_costado', origen: [O[0] + 14.6 * E[1], O[1] - 14.6 * E[0]], eje: [-E[1], E[0]], edificios: [], zona: { u: [0, 0], w: [0, 0] },
  casas: [{ u: [0, 9.05], cuerpos: [{ u: [0, 9.05], w: [-0.03, 0.3], alto: 4.8, mat: SALMON,
    huecos: [ventana([1.1, 2.7], [2.6, 4.0], { persiana: 1 }), ventana([6.6, 8.3], [2.6, 4.0], { persiana: 1 }),
      ventana([0.9, 2.5], [0.45, 1.05], { marco: 'aluminio', reja: true }), ventana([6.4, 8.2], [0.45, 1.05], { marco: 'aluminio', reja: true })] }],
  cajas: [{ u: [4.6, 6.1], y: [6.1, 7.5], w: 0.02, fondo: 0.06, mat: 'marcoBlanco' }, { u: [4.68, 5.32], y: [6.18, 7.42], w: 0, fondo: 0.05, mat: 'vidrio' }, { u: [5.4, 6.02], y: [6.18, 7.42], w: 0, fondo: 0.05, mat: 'vidrio' }] }],
};

// ===== Calle San Francisco Javier 123 a 129 (acera norte): los garajes llegan a la acera
const LIM_FJ = [-7.75, 0, 7.75, 15.5, 23.2];
const FJ = 2.55;
const M_FJ = { limites: LIM_FJ, garajeW: 0, fachada: FJ, fondo: 10 };
const adosadoFJ = (numero, k, o) => adosadoSI(numero, k, { ...o, valla: valla(LIM_FJ[k], o.valla) }, M_FJ);
const HILERA_FJ = [
  adosadoFJ(123, 0, { garaje: [4.35, 7.75], bajo: [baja(0.75, 1.65, 0.1), baja(2.25, 3.2, 0.1)], alto: [alta(2.2, 3.15, 0.15), alta(4.25, 5.1, 0.2)],
    valla: { tramos: [{ u: [0.6, 3.2], murete: 0.35, reja: 1.35, color: 'blanco' }], pilares: [0.25, 0.6, 3.35], puertas: [{ u: [3.55, 4.3], color: 'blanco', alto: 1.0 }] },
    extra: { faroles: [{ u: LIM_FJ[0] + 1.95, y: 2.75, w: FJ }] } }),
  adosadoFJ(125, 1, { garaje: [0, 3.2], bajo: [puerta([3.4, 4.2], [0, 2.3], { mat: 'madera' }), baja(4.45, 5.3, 0), baja(5.9, 6.75, 0)], alto: [alta(2.2, 3.15, 0.5), alta(4.3, 5.2, 1)], toldo: [3.3, 6.9],
    valla: { tramos: [{ u: [4.7, 7.6], murete: 0.8, mat: 'hormigon', reja: 0.8 }], pilares: [4.6, 7.55], puertas: [{ u: [3.3, 4.4], color: 'negro', alto: 1.1 }] },
    extra: { franjas: [{ u: [3.45, 4.0], w: FJ, y: [4.4, 4.8], vuelo: 0.02, mat: 'marmol' }] } }),
  adosadoFJ(127, 2, { garaje: [4.3, 7.75], bajo: [baja(0.9, 1.75, 1), baja(2.2, 3.1, 0.4)], alto: [alta(2.2, 3.05, 0.2), alta(4.3, 5.15, 0)],
    valla: { tramos: [{ u: [0.3, 3.2], murete: 0.35, reja: 1.3 }], pilares: [0.3, 3.35], puertas: [{ u: [3.55, 4.25] }] },
    extra: { splits: [{ u: LIM_FJ[2] + 5.9, y: 4.6, w: FJ }], setos: [{ u: [LIM_FJ[2] + 1.6, LIM_FJ[2] + 3.0], w: [0.4, 1.5], alto: 2.1, paso: 0.5, color: '#6f7a3c' }] } }),
  adosadoFJ(129, 3, { garaje: [0, 3.2], bajo: [puerta([3.5, 4.3], [0, 2.3], { mat: 'blanca' }), baja(4.7, 5.55, 0.5), baja(6.2, 7.05, 0.5)], alto: [alta(2.3, 3.2, 0.4), alta(4.6, 5.45, 0.6)],
    valla: { tramos: [{ u: [4.7, 7.5], murete: 0.35, reja: 1.3 }], pilares: [4.6, 7.45], puertas: [{ u: [3.4, 4.4] }] },
    extra: { splits: [{ u: LIM_FJ[3] + 1.5, y: 4.6, w: FJ }] } }),
];
// el adorno del 125 se suma a sus franjas de ladrillo, no las sustituye
HILERA_FJ[1].franjas = [...HILERA_FJ[3].franjas.map((f) => ({ ...f, u: f.u.map((v) => v - 7.75) })), { u: [3.45, 4.05], w: FJ, y: [4.4, 4.8], vuelo: 0.02, mat: 'marmol' }];
HILERA_FJ[0].cajas.push(...canto([LIM_FJ[0], LIM_FJ[4]], FJ));
HILERA_FJ[0].tejados = [tejado([LIM_FJ[0], LIM_FJ[4]], [FJ, 10], { chimeneas: [2, 9.5, 17.5, 25].map((u) => ({ u: u - 7.75, w: 7.8, alto: 0.8, mat: SALMON })) })];

export const FILAS_ADOSADOS = [
  { nombre: 'san_isidro_47_63', origen: O, eje: E, casas: [casa47, casa49, ...HILERA],
    edificios: [1016, 1682, 1441, 1150, 1301, 1737, 1636, 1782, 1239, 1781, 1240, 1791, 1241, 1793, 1236, 1794, 1237, 1796, 1229, 1790, 1234, 1789],
    zona: { u: [-0.6, FIN_SI + 0.1], w: [-1.0, 6.0] } },
  costado47,
  { nombre: 'san_francisco_javier_123_129', origen: [338.66, 28.29], eje: [0.999437, -0.033551], casas: HILERA_FJ,
    edificios: [1253, 1788, 1250, 1810, 1249, 1771, 1257, 1803], zona: { u: [LIM_FJ[0], LIM_FJ[4]], w: [-1.0, 2.5] } },
];
