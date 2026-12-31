// Calle Jai Alai, del polideportivo a La Vicera, modelada con la foto de Rubén (2025) y las fachadas vistas de
// frente en Street View (solo para mirar: ni textura ni medida). Plantas y fondos, del Catastro; alturas, del
// LiDAR. Tres modelos: pareado moderno de ladrillo largo con la entrada metida en un paño de color, pareja de
// ladrillo rojo con cajones claros, y adosado blanco. Formato: casasSanIsidro.js.
// Aproximado: persianas, y las placas de la valla de los pareados 6 a 28 (en gris, como las que se ven).
const CLARO = '#e6c4a4';
const PARDO = '#a89a90';
const ROJO = '#a04a3c';
const AZUL = '#7a779c';
const VERDE = '#83935f';
const BLANCO = '#f1ece1';
const LARGO = 'ladrilloLargo';

const ventana = (u, y, extra = {}) => ({ t: 'v', u, y, marco: 'aluminio', colorPersiana: 'plomo', ...extra });
const puerta = (u, y, extra = {}) => ({ t: 'p', u, y, mat: 'negra', hojas: 1, ...extra });

// Paño con un hueco rectangular dentro, en cuatro franjas
function panoConHueco([a, b], [y0, y1], [c, d], [z0, z1], w, mat, color) {
  const f = (u, y) => ({ u, w, y, vuelo: 0.015, mat, color });
  return [f([a, c], [y0, y1]), f([d, b], [y0, y1]), f([c, d], [y0, z0 - 0.05]), f([c, d], [z1, y1])];
}

// ---------- Pareado moderno: garaje a la izquierda y entrada a la derecha (con «espejo», al revés)
const MURO = 7.46;                          // ancho del cuerpo principal; el resto es la entrada
function moderno({ u0, ancho, espejo = false, fachada: F, color, placas, persianas = [0, 0], extremo = false }) {
  const s = ([a, b]) => (espejo ? [u0 + ancho - b, u0 + ancho - a] : [u0 + a, u0 + b]);
  const p = (a) => (espejo ? u0 + ancho - a : u0 + a);
  const rampa = (a, b) => (espejo ? [b, a] : [a, b]);
  const G = [0.45, 3.25]; const RANURA = [4.65, 6.9]; const ANCHA = [0.65, 3.1]; const ESTRECHA = [4.6, 5.45];
  const yR = [1.92, 2.42]; const yA = [4.45, 5.7]; const yE = [3.9, 5.7];
  const fin = ancho - 2.15;                 // aquí empieza la cancela
  const T = 0.3;                            // murete bajo la valla
  return {
    u: [u0, u0 + ancho],
    cuerpos: [
      { u: s([0, MURO]), w: [F, 13.35], alto: 9.05, rampa: rampa(9.05, 6.9), mat: LARGO, color: CLARO,
        huecos: [
          { t: 'g', u: s(G), y: [0, 2.42], tipo: 'seccional', color: '#f0efeb' },
          ventana(s(RANURA), yR, { marco: 'aluminio' }),
          ventana(s(ANCHA), yA, { persiana: persianas[0] }),
          ventana(s(ESTRECHA), yE, { persiana: persianas[1], sinTravesano: true }),
        ] },
      { u: s([MURO, ancho]), w: [F + 1.95, 13.35], alto: 6.1, mat: LARGO, color,
        huecos: [puerta(s([7.75, 9.6]), [0, 2.3], { hojas: 2, vidrio: true }), ventana(s([7.95, 8.65]), [3.75, 5.15], { persiana: 0.55 })] },
      { u: s([3.0, 7.2]), w: [13.35, 14.85], alto: 8.2, rampa: rampa(8.2, 7.0), mat: LARGO, color: CLARO },
    ],
    franjas: [
      // planta baja y paño entre las dos ventanas, en pardo
      ...panoConHueco(s([G[1] + 0.02, MURO]), [-0.3, 2.55], s(RANURA), yR, F, LARGO, PARDO),
      { u: s([ANCHA[1], ESTRECHA[0]]), w: F, y: yA, vuelo: 0.015, mat: LARGO, color: PARDO },
    ],
    cajas: [
      // losa sobre la entrada
      { u: s([MURO - 0.05, ancho]), y: [2.48, 2.62], w: F + 1.95, fondo: 2.15, mat: 'hormigon' },
      // chimenea
      { u: s([8.0, 8.9]), y: [6, 7.1], w: F + 4.4, fondo: 0.7, mat: LARGO, color: CLARO },
      { u: s([7.97, 8.93]), y: [7.1, 7.45], w: F + 4.43, fondo: 0.76, mat: 'negro' },
      // armario de contadores en la cabeza del muro, buzón y cancela de chapa
      { u: s([ancho - 1.12, ancho]), y: [-0.3, 1.88], w: 0.34, fondo: 0.34, mat: 'enfoscadoGris' },
      { u: s([ancho - 1.16, ancho]), y: [1.88, 1.94], w: 0.38, fondo: 0.42, mat: 'marmol' },
      { u: s([ancho - 0.97, ancho - 0.17]), y: [0.15, 1.72], w: 0, fondo: 0.025, mat: 'hierroTubo', color: '#6f716c' },
      { u: s([fin + 0.05, ancho - 1.14]), y: [0.08, 1.3], w: 0.16, fondo: 0.05, mat: 'hierroTubo', color: '#7c7970' },
    ],
    muretes: [
      { de: [p(ancho - 0.12), 0.3], a: [p(ancho - 0.12), F + 1.95], alto: 1.88, mat: 'enfoscadoGris' },
      { de: [p(3.55), 0.12], a: [p(fin), 0.12], alto: T, mat: 'hormigon' },
      { de: [p(3.55), 0.12], a: [p(3.55), F], alto: T, mat: 'hormigon' },
      ...(extremo ? [{ de: [p(0.12), 0.12], a: [p(0.12), F], alto: T, mat: 'hormigon' }] : []),
    ],
    rieles: [
      { de: [p(3.55), 0.12], a: [p(fin), 0.12], placas },
      { de: [p(3.55), 0.12], a: [p(3.55), F], placas: [{ t: [0.45, 1], k: 3, color: placas[2].color }] },
      ...(extremo ? [{ de: [p(0.12), 0.12], a: [p(0.12), F], placas: [{ t: [0.45, 1], k: 2, color: '#24402f' }] }] : []),
    ],
    pavimentos: [{ u: s([0.25, 3.42]), w: [0, F], mat: 'hormigon', paso: 1.5 }, { u: s([fin, ancho - 0.24]), w: [0.1, F + 1.95], mat: 'hormigon', paso: 1.5 }],
  };
}
const placas = (a, b, c) => [{ t: [0.02, 0.33], k: 0, color: a }, { t: [0.42, 0.68], k: 2, color: b }, { t: [0.7, 0.99], k: 1, color: c }];
const DE_COLOR = placas('#b5343c', '#2f6b45', '#2f5597');
const PARDAS = placas('#6b5f58', '#57524e', '#746a62');
const GRISES = placas('#565b60', '#6a6e72', '#4c5156');

// ---------- Dos casas de ladrillo rojo entre dos cajones claros con el garaje
function parejaRoja(u0) {
  const L = 20.08; const C = 3.5; const F = 2.46; const F2 = 3.81;
  const espejo = ([a, b]) => [L - b, L - a];
  const dos = (hace) => [hace((q) => q), hace(espejo)].flat();
  const U = ([a, b]) => [u0 + a, u0 + b];
  const rojo = 'ladrilloRojo'; const crema = 'ladrilloCrema'; const marron = '#6b4a3a';
  return {
    u: U([0, L]),
    cuerpos: [
      ...dos((m) => [{ u: U(m([0, C])), w: [F, 9], alto: 6.55, mat: crema,
        huecos: [{ t: 'g', u: U(m([0.45, 2.8])), y: [0, 2.35], tipo: 'seccional', color: '#80604c' }, ventana(U(m([0.75, 2.65])), [3.4, 5.35], { persiana: 0.4 })] }]),
      { u: U([C, L - C]), w: [F2, 13.06], alto: 6, mat: rojo,
        huecos: dos((m) => [ventana(U(m([C + 0.7, C + 2.0])), [4.15, 5.35], { persiana: 0.3 }), ventana(U(m([C + 3.1, C + 4.4])), [4.15, 5.35], { persiana: 0.3 })]) },
      { u: U([C, L - C]), w: [F, F2 + 0.1], alto: 3.1, mat: rojo,
        huecos: dos((m) => [ventana(U(m([C + 0.8, C + 2.25])), [1.9, 2.4], { marco: 'aluminio' }), puerta(U(m([C + 4.0, C + 4.95])), [0, 2.15])]) },
    ],
    franjas: [
      ...dos((m) => [
        { u: U(m([0, 0.3])), w: F, y: [-0.3, 6.6], vuelo: 0.12, mat: crema }, { u: U(m([3.0, C])), w: F, y: [-0.3, 6.6], vuelo: 0.12, mat: crema },
        { u: U(m([0, C])), w: F, y: [6.55, 6.65], vuelo: 0.16, mat: 'hormigon' },
        { u: U(m([C + 2.0, C + 3.1])), w: F2, y: [4.1, 5.4], vuelo: 0.015, mat: crema },
        { u: U(m([C + 5.75, C + 6.3])), w: F, y: [0.95, 2.35], vuelo: 0.01, mat: 'paves' }]),
    ],
    faldones: [{ u: U([C, L - C]), w: [F - 0.5, F2], y: [3.12, 3.68], teja: '#a8785a' }],
    tejados: [{ u: U([0, L]), w: [F2, 13.06], alero: 6.0, pendiente: 22, vuelo: [0.45, 0.4], teja: '#a8785a', sofito: 'blanco', cornisa: 0.12, pinon: rojo }],
    cajas: [{ u: U([L / 2 - 1.4, L / 2 + 1.4]), y: [-0.3, 1.6], w: 0.42, fondo: 0.42, mat: crema },
      { u: U([L / 2 - 1.45, L / 2 + 1.45]), y: [1.6, 1.67], w: 0.46, fondo: 0.5, mat: 'marmol' },
      { u: U([L / 2 - 0.42, L / 2 + 0.42]), y: [0.55, 1.25], w: 0, fondo: 0.02, mat: 'hierroTubo', color: '#c9c6bd' },
      ...dos((m) => [{ u: U(m([L / 2 - 2.4, L / 2 - 1.45])), y: [0.08, 1.3], w: 0.16, fondo: 0.05, mat: 'hierroTubo', color: marron }])],
    muretes: dos((m) => {
      const [a, b] = U(m([C, L / 2 - 2.45]));
      const x = m === espejo ? b : a;
      return [{ de: [a, 0.12], a: [b, 0.12], alto: 0.3, mat: 'hormigon' }, { de: [x, 0.12], a: [x, F], alto: 0.3, mat: 'hormigon' }];
    }),
    rieles: dos((m) => {
      const [a, b] = U(m([C, L / 2 - 2.45]));
      const x = m === espejo ? b : a;
      return [{ de: [a, 0.12], a: [b, 0.12], color: '#5b4036', placas: [{ t: [0.02, 0.33], k: 1, color: marron }, { t: [0.36, 0.66], k: 3, color: marron }, { t: [0.69, 0.98], k: 1, color: marron }] },
        { de: [x, 0.12], a: [x, F], color: '#5b4036', placas: [{ t: [0.4, 1], k: 3, color: marron }] }];
    }),
    pavimentos: dos((m) => [{ u: U(m([0, C - 0.12])), w: [0, F], mat: 'hormigon', paso: 1.5 }]),
  };
}

// ---------- Adosado blanco: garaje saliente a un lado (junto al del vecino) y patio de entrada al otro
function blanco(u0, i) {
  const A = 6.7; const G = 4.47;
  const esp = i % 2 === 1;                  // los pares tienen el garaje a la izquierda
  const s = ([a, b]) => (esp ? [u0 + A - b, u0 + A - a] : [u0 + a, u0 + b]);
  const persiana = (k) => [0.15, 1, 0.55, 0.3, 1, 0.45][(i * 2 + k) % 6];
  const cal = { mat: 'enfoscado', color: '#f3f1ec' };
  return {
    u: [u0, u0 + A],
    cuerpos: [
      { u: s([0, G]), w: [2.47, 5.6], alto: 3.25, mat: LARGO, color: BLANCO, huecos: [{ t: 'g', u: s([1.0, 3.55]), y: [0, 2.45], tipo: 'chapa', color: '#efeeea' }] },
      { u: s([0, G]), w: [5.44, 13.2], alto: 2.9, ...cal },
      { u: s([G, A]), w: [8.32, 13.2], alto: 2.9, ...cal, huecos: [puerta(s([5.1, 6.05]), [0, 2.1], { mat: i % 3 ? 'blanca' : 'negra' })] },
      { u: s([0, A]), w: [5.44, 13.2], desde: 2.85, alto: 6.25, ...cal,
        huecos: [ventana(s([1.0, 2.4]), [4.0, 5.05], { marco: 'aluminio', colorPersiana: 'blanca', persiana: persiana(0) }),
          ventana(s([4.5, 5.85]), [4.0, 5.05], { marco: 'aluminio', colorPersiana: 'blanca', persiana: persiana(1) })] },
    ],
    franjas: [{ u: s([2.4, 4.5]), w: 5.44, y: [3.95, 5.1], vuelo: 0.015, mat: LARGO, color: BLANCO },
      { u: s([0, A]), w: 5.44, y: [6.25, 6.37], vuelo: 0.08, mat: 'hormigon' }, { u: s([0, G]), w: 2.47, y: [3.25, 3.35], vuelo: 0.05, mat: 'hormigon' }],
    cajas: [{ u: s([5.4, A]), y: [-0.3, 1.9], w: 0.45, fondo: 0.45, mat: LARGO, color: BLANCO }, { u: s([5.36, A]), y: [1.9, 1.96], w: 0.49, fondo: 0.53, mat: 'marmol' },
      { u: s([5.65, 6.1]), y: [1.3, 1.62], w: 0, fondo: 0.02, mat: 'hierroTubo', color: '#a9b0b5' }, { u: s([6.2, A]), y: [0.55, 1.1], w: 0, fondo: 0.02, mat: 'hierroTubo', color: '#c9ccca' }],
    muretes: [{ de: [s([A - 0.06, A])[0], 0.45], a: [s([A - 0.06, A])[0], 8.3], alto: 1.2, mat: 'enfoscadoCrema' }],
    pavimentos: [{ u: s([0, G]), w: [0, 2.47], mat: 'hormigon', paso: 1.5 }, { u: s([G, A]), w: [0, 8.32], mat: 'hormigon', paso: 1.5 }],
  };
}

// Acera norte: u hacia el este desde la esquina del polideportivo
const ON = [-45.48, -139.15]; const EN = [0.99918, -0.0404];
const NORTE = {
  nombre: 'jai_alai_norte', origen: ON, eje: EN,
  edificios: [849, 860, 969, 1778, 1765, 973, 971, 1779, 1777, 970, 1330, 1342, 1341, 1340, 1339, 1338, 1337, 1336, 1335, 1334, 1333, 1324,
    1663, 1676, 1675, 1677, 1674, 1673, 1672, 1669, 1671, 1668, 1670, 1664],
  zona: { u: [-0.5, 141.3], w: [-1, 5.4] },
  casas: [
    moderno({ u0: 0, ancho: 10.21, fachada: 2.5, color: AZUL, placas: DE_COLOR, persianas: [0.5, 0.65], extremo: true }),
    moderno({ u0: 10.21, ancho: 10.05, fachada: 2.5, color: VERDE, placas: PARDAS }),
    parejaRoja(20.26), parejaRoja(40.35),
    ...Array.from({ length: 12 }, (_, i) => blanco(60.43 + 6.7 * i, i)),
  ],
};

// Acera sur (pares 2 a 28): u hacia el oeste, desde La Vicera
const OS = [96.0, -129.67]; const ES = [-0.99934, 0.03635];
const COLORES_SUR = [AZUL, ROJO, VERDE];
const SUR = {
  nombre: 'jai_alai_sur', origen: OS, eje: ES,
  edificios: [851, 869, 868, 866, 865, 864, 862, 858, 813, 867, 863, 861, 859, 800],
  zona: { u: [-0.5, 141.3], w: [-1, 5.4] },
  casas: Array.from({ length: 14 }, (_, i) => moderno({ u0: 0.06 + 10.06 * i, ancho: i === 13 ? 10.12 : 10.06, espejo: true, fachada: 2.3,
    color: COLORES_SUR[i % 3], placas: i === 13 ? DE_COLOR : i === 12 ? placas('#7d5450', '#5b6472', '#57524e') : GRISES,
    persianas: [[0, 0], [0.35, 0], [0, 0.5], [0.6, 0.6]][i % 4], extremo: i === 13 })),
};

// Costados que dan a una calle: una placa fina con sus ventanas delante de la pared de la casa
const punto = (O, [ex, ez], u, w) => [O[0] + u * ex + w * ez, O[1] + u * ez - w * ex];
const costado = (nombre, origen, eje, largo, alto, huecos, mat = LARGO, color = CLARO) => ({
  nombre, origen, eje, edificios: [], zona: { u: [0, 0], w: [0, 0] },
  casas: [{ u: [0, largo], cuerpos: [{ u: [0, largo], w: [-0.03, 0.3], alto, mat, color, huecos }] }],
});
export const FILAS_JAI_ALAI = [
  NORTE, SUR,
  costado('jai_alai_norte_oeste', punto(ON, EN, 0, 13.35), [-EN[1], EN[0]], 10.84, 9.0,
    [ventana([2.4, 3.35], [4.3, 6.1]), ventana([4.2, 5.4], [4.7, 6.1]), ventana([5.6, 6.5], [4.1, 6.1], { persiana: 0.4, sinTravesano: true })]),
  costado('jai_alai_sur_oeste', punto(OS, ES, 140.96, 2.31), [ES[1], -ES[0]], 11, 9.0, [ventana([2.5, 4.9], [4.4, 5.2])]),
];
