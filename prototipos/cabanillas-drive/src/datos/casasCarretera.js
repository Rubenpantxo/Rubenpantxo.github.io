// Detalles de calle que no caben en una receta de fachada, con las fotos de Rubén (2026-12-31): escaleras de las dos
// casas de la carretera de Tudela, mirador del canal y barreras del Club de Jubilados. Las filas no sustituyen
// ningún edificio: u y w son como en casasSanIsidro.js, con el origen en la fachada o en la verja.
const VACIA = { u: [0, 0], w: [0, 0] };

// ===== Carretera, 4 y 6 (huellas 89, 189 y 182): u hacia el noroeste desde la esquina del 89
// 4: seis peldaños de frente con barandilla. 6: rellano con un tiro a cada lado, de piedra con huella clara
const peldanos = (de, a, y, n) => Array.from({ length: n }, (_, k) => {
  const paso = (a - de) / n;
  const u = [de + k * paso, de + (k + 1) * paso].sort((p, q) => p - q);
  return { u, w: [-1.25, 0], y: (y * (k + 1)) / (n + 1), mat: 'marmol', lateral: 'piedra', choca: true };
});
const R = [21.15, 23.3]; const Y6 = 1.62;
const CARRETERA = {
  nombre: 'carretera_escaleras', origen: [-338.58, 158.84], eje: [-0.7297, -0.6839], edificios: [], zona: VACIA,
  casas: [
    { u: [4.9, 6.7], cuerpos: [],
      escaleras: [{ u: [5.0, 6.6], w: [-1.75, -0.02], y: [0, 0.92], peldanos: 6, mat: 'hormigon' }],
      rieles: [5.05, 6.55].map((u) => ({ de: [u, -1.7], a: [u, 0], y0: [0.05, 0.95], alto: 0.9, tubos: 4, color: '#2b2523' })) },
    { u: [18.5, 26], cuerpos: [],
      plataformas: [...peldanos(18.6, R[0], Y6, 8), ...peldanos(25.85, R[1], Y6, 8), { u: R, w: [-1.25, 0], y: Y6, mat: 'marmol', lateral: 'piedra', choca: true }],
      rieles: [{ de: [18.65, -1.2], a: [R[0], -1.2], y0: [0.1, Y6], alto: 0.95, tubos: 2, color: '#9a9c9c' }, { de: [R[0], -1.2], a: [R[1], -1.2], y0: Y6, alto: 0.95, tubos: 2, color: '#9a9c9c' },
        { de: [R[1], -1.2], a: [25.8, -1.2], y0: [Y6, 0.1], alto: 0.95, tubos: 2, color: '#9a9c9c' }],
      // contadores junto a la medianera
      cajas: [{ u: [14.9, 15.4], y: [1.7, 2.0], w: 0, fondo: 0.05, mat: 'plastico' }, { u: [15.6, 16.1], y: [1.7, 2.0], w: 0, fondo: 0.05, mat: 'plastico' }, { u: [14.5, 15.2], y: [0.85, 1.4], w: 0, fondo: 0.12, mat: 'plastico' }] },
  ],
};

// ===== Mirador sobre el canal de Tauste: u hacia el noroeste, w = 0 en la verja del balcón (OSM) y la calzada en
// w ≈ −8. Suelo de baldosa rojiza, verja de hierro oscuro, panel de madera, papeleras y barreras rojas junto al
// bordillo. Los bancos son los de OSM. A ojo: sitio exacto del panel, las papeleras y los dos cipreses
const OM = [-251.77, 245.31]; const EM = [-0.7966, -0.6045];
const deMundo = ([x, z]) => [(x - OM[0]) * EM[0] + (z - OM[1]) * EM[1], (x - OM[0]) * EM[1] - (z - OM[1]) * EM[0]];
const VERJA = [[-206.22, 251.89], [-212.47, 251.76], [-221.26, 250.89], [-231.09, 248.61], [-238.91, 245.09], [-248.17, 240.58], [-251.77, 245.31], [-270.72, 230.93],
  [-267.17, 225.78], [-270.03, 223.81], [-273.85, 228.98]].map(deMundo);
const tramoVerja = (i) => ({ u: [Math.min(VERJA[i][0], VERJA[i + 1][0]), Math.max(VERJA[i][0], VERJA[i + 1][0])], cuerpos: [],
  muretes: [{ de: VERJA[i], a: VERJA[i + 1], alto: 0.12, mat: 'hormigon', barandilla: { alto: 0.95, color: 'negro', tipo: 'barrotes' } }] });
const MIRADOR = {
  nombre: 'mirador_canal', origen: OM, eje: EM, edificios: [], zona: VACIA,
  casas: [
    ...VERJA.slice(1).map((_, i) => tramoVerja(i)),
    { u: [0, 23.8], cuerpos: [],
      pavimentos: [{ u: [0.05, 23.75], w: [-7.55, -0.1], mat: 'baldosaTierra', paso: 1.5, sube: 0.17 }],
      postes: [[3.9, -1.0], [6.1, -1.0]].map(([u, w]) => ({ u, w, y: [-0.2, 2.35], grueso: 0.13, color: 'granate' })),
      cajas: [{ u: [3.95, 6.05], y: [1.0, 2.05], w: -0.97, fondo: 0.06, mat: 'madera' }, { u: [4.1, 5.9], y: [1.1, 1.95], w: -1.03, fondo: 0.01, mat: 'plastico' },
        { u: [3.6, 6.4], y: [2.3, 2.38], w: -0.55, fondo: 0.9, mat: 'puertaMadera' }],
      columnas: [[7.4, -2.6], [15.2, -3.4]].map(([u, w]) => ({ u, w, y: [0, 0.85], radio: 0.2, mat: 'negro' })),
      setos: [{ u: [-1.6, -0.7], w: [-4.6, -3.7], alto: 2.7, paso: 0.5, color: '#3a4d2f' }, { u: [-3.6, -2.7], w: [-5.2, -4.3], alto: 2.5, paso: 0.5, color: '#3a4d2f' }] },
  ],
};
const BARRERAS_MIRADOR = {
  nombre: 'mirador_barreras', origen: OM, eje: EM, edificios: [], zona: VACIA,
  casas: Array.from({ length: 6 }, (_, k) => { const u = 4.2 + 2.25 * k; return { u: [u, u + 2.25], apoyo: -7.35, cuerpos: [], barreras: [{ de: [u, -7.35], a: [u + 2.2, -7.35], n: 1 }] }; }),
};

// ===== Club de Jubilados: cinco barreras rojas entre la puerta y la calzada
const CLUB = {
  nombre: 'club_barreras', origen: [6.49, 288.15], eje: [-0.9413, -0.3375], edificios: [], zona: { u: [26.4, 31.5], w: [-1, 2] },   // sobra la tapia supuesta del rincón
  casas: [{ u: [12.4, 24.4], cuerpos: [], barreras: [{ de: [12.4, -1.15], a: [24.4, -1.15], n: 5 }] }],
};

export const FILAS_CARRETERA = [CARRETERA, MIRADOR, BARRERAS_MIRADOR, CLUB];
