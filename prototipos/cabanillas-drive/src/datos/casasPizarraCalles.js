// Casas modeladas a mano con las fotos de calle de la pizarra «Calles» de Rubén (2025): cada foto
// con la calle y los números a los que corresponde. Las casas se casan con su huella del
// Catastro (la que sustituyen) por el portal de las direcciones oficiales (CartoCiudad,
// CC-BY 4.0, vía Overture Maps): el portal cae en la parcela de su casa.
// Formato de cada casa: ver casasSanIsidro.js. Lo construye src/escena/casas.js.

const T_ROJA = '#9a6a52';

const ventana = (u, y, extra = {}) => ({ t: 'v', u, y, marco: 'blanco', ...extra });
const puerta = (u, y, extra = {}) => ({ t: 'p', u, y, mat: 'madera', hojas: 1, ...extra });

// ===== Calle San Isidro, impares 65 a 75 (acera norte, miran al sur)
// Fila de adosados de dos plantas de ladrillo caravista salmón con el garaje de una planta
// delante, emparejado con el del vecino (65|67, 69 cerrado|71, 73|75), tejado de teja a cuatro
// aguas en la esquina con mucho vuelo, y valla de pilares con malla. Fotos: nº 67 (de frente,
// con el 65 y el 69) y nº 73 (la esquina del 75, con la fila hacia el oeste).
// Fila: origen en la valla, en la medianera del 63 y el 65; u hacia el este. La fachada
// principal está a 4,85 m de la valla y el garaje sale hasta 2,35 m (Catastro).
const SI_FACHADA = 4.85;
const SI_FONDO = 12.4;
const SI_GARAJE = 2.35;
const SI_ALTO = 6.05;
const SI_LADRILLO = 'ladrilloSalmon';
const SI_LIMITES = [0, 7.76, 15.52, 23.27, 31.02, 38.77, 46.53];

// Casa del adosado: «garaje» es el tramo u (relativo a la casa) del cuerpo de una planta de
// delante; «bajo» y «alto» los huecos de la fachada principal (u relativo a la casa)
function adosadoSI(numero, k, { garaje, cierraGaraje = false, puertaGaraje, montante = false, bajo, alto, toldo, valla, extra = {} }) {
  const u0 = SI_LIMITES[k]; const u1 = SI_LIMITES[k + 1];
  const r = ([a, b]) => [u0 + a, u0 + b];
  const huecos = (lista) => lista.map((h) => ({ ...h, u: r(h.u) }));
  const [g0, g1] = r(garaje);
  const cuerpoGaraje = {
    u: [g0, g1], w: [SI_GARAJE, SI_FACHADA + 0.2], alto: 3.1, mat: SI_LADRILLO,
    huecos: cierraGaraje
      ? [{ t: 'v', u: [g0 + 0.5, g1 - 0.4], y: [1.45, 2.2], marco: 'aluminio' }]
      : [{ t: 'g', u: [g0 + 0.45, g1 - 0.45], y: [0, 2.45], tipo: 'seccional', color: '#efeeea', ...puertaGaraje },
        ...(montante ? [{ t: 'v', u: [g0 + 0.45, g1 - 0.45], y: [2.65, 2.95], marco: 'blanco', cortina: true }] : [])],
  };
  const { cajas = [], muretes = [], ...resto } = extra;
  return {
    numero, u: [u0, u1],
    cuerpos: [
      { u: [u0, u1], w: [SI_FACHADA, SI_FONDO], alto: SI_ALTO, mat: SI_LADRILLO, zocalo: { mat: 'enfoscadoGris', alto: 0.25 },
        huecos: [...huecos(bajo), ...huecos(alto)] },
      cuerpoGaraje,
    ],
    // remate del garaje: antepecho de ladrillo a sardinel
    franjas: [{ u: [g0, g1], w: SI_GARAJE, y: [2.85, 3.35], vuelo: 0.06, mat: SI_LADRILLO },
      // imposta de ladrillo entre plantas
      { u: [u0, u1], w: SI_FACHADA, y: [3.05, 3.2], vuelo: 0.04, mat: SI_LADRILLO }],
    // toldo blanco recogido sobre las ventanas bajas
    cajas: [...(toldo ? [{ u: r(toldo), y: [3.32, 3.45], w: SI_FACHADA, fondo: 0.35, mat: 'blanco' }] : []), ...cajas],
    // medianera del jardín delantero con el vecino de la izquierda
    muretes: [{ de: [u0, 0.24], a: [u0, SI_FACHADA], alto: 1.05, mat: SI_LADRILLO }, ...muretes],
    pavimentos: [{ u: [g0, g1], w: [0.24, SI_GARAJE], mat: 'baldosaGris' }],
    valla,
    ...resto,
  };
}

// Valla: murete bajo de hormigón, pilares de ladrillo con albardilla y paños de malla oscura
const valla = (u0, u1, pilares, puertas, extra = {}) => ({
  tramos: [{ u: [u0, u1], murete: { alto: 0.35, mat: 'hormigon' }, barandilla: { alto: 1.15, color: 'negro', tipo: 'barrotes' }, ...extra }],
  pilares: pilares.map((u) => ({ u, ancho: 0.42, alto: 1.6, mat: SI_LADRILLO })),
  puertas,
});

const L = SI_LIMITES;
export const FILA_SI_IMPARES = {
  nombre: 'san_isidro_65_75', origen: [337.35, -13.235], eje: [0.99928, -0.03791],
  edificios: [1231, 1786, 1230, 1797, 1232, 1787, 1233, 1792, 1235, 1785, 1238, 1795],
  zona: { u: [-0.3, 47.6], w: [-1.0, 6.0] },
  casas: [
    // Nº 65: garaje a la derecha (pareja del 67) con puerta corredera de paneles grises delante
    adosadoSI(65, 0, {
      garaje: [4.25, 7.76],
      bajo: [ventana([0.9, 2.1], [0.9, 2.3], { persiana: 0.7, colorPersiana: 'blanca' }), puerta([2.9, 3.85], [0, 2.3], { mat: 'blanca' })],
      alto: [ventana([2.75, 3.65], [3.7, 5.45], { persiana: 0.85, colorPersiana: 'blanca', sinTravesano: true }),
        ventana([4.8, 5.7], [3.7, 5.45], { persiana: 0.6, colorPersiana: 'blanca', sinTravesano: true })],
      valla: { ...valla(L[0], L[1], [L[0] + 0.21, 2.7, 4.0], []), tramos: [{ u: [L[0], 4.0], murete: { alto: 0.35, mat: 'hormigon' }, barandilla: { alto: 1.15, color: 'negro', tipo: 'barrotes' } }] },
      extra: {
        // puerta corredera de chapa gris del garaje y portillo
        cajas: [{ u: [4.25, 7.5], y: [0, 1.55], w: 0.16, fondo: 0.05, mat: 'chapa', color: '#6d7072' },
          { u: [L[0] + 0.45, 2.48], y: [0, 1.5], w: 0.16, fondo: 0.05, mat: 'chapa', color: '#6d7072' }],
        splits: [{ u: 3.2, y: 5.55, w: SI_FACHADA }],
        setos: [{ u: [0.4, 2.3], w: [0.5, 2.6], alto: 1.9, color: '#5d7a3a' }],
      },
    }),
    // Nº 67: garaje a la izquierda (portón blanco de dos hojas con montante acristalado); la puerta
    // de casa junto a él y el patio con la valla de malla de rombos y el número en el pilar; toldo
    // blanco sobre las ventanas bajas
    adosadoSI(67, 1, {
      garaje: [0, 3.5],
      puertaGaraje: { tipo: 'tablas', color: '#f1f0ec', y: [0, 2.55] }, montante: true,
      bajo: [puerta([3.65, 4.5], [0, 2.3], { mat: 'blanca' }),
        ventana([4.75, 5.5], [0.95, 2.35], { persiana: 0.25, colorPersiana: 'blanca' }),
        ventana([5.95, 6.7], [0.95, 2.35], { persiana: 0.35, colorPersiana: 'blanca' })],
      alto: [ventana([2.7, 3.6], [3.7, 5.3], { persiana: 0.2, colorPersiana: 'blanca', sinTravesano: true, cortina: true }),
        ventana([4.55, 5.4], [3.7, 5.3], { persiana: 0.2, colorPersiana: 'blanca', sinTravesano: true, cortina: true })],
      toldo: [4.4, 7.0],
      valla: valla(L[1], L[2], [L[1] + 3.7, L[1] + 4.6], [{ u: [L[1] + 3.9, L[1] + 4.4], alto: 1.4, color: 'negro', tipo: 'peaton' }]),
      extra: {
        jardineras: [{ u: L[1] + 5.0, w: 1.6, y: 0, ancho: 0.6, alto: 0.5, mat: 'hormigon' }],
      },
    }),
    // Nº 69: el cuerpo de delante (a la derecha) está cerrado como habitación con una ventana
    // apaisada; toldo sobre las ventanas bajas
    adosadoSI(69, 2, {
      garaje: [4.25, 7.75], cierraGaraje: true,
      bajo: [ventana([0.8, 1.6], [0.95, 2.35], { persiana: 0.4, colorPersiana: 'blanca' }),
        ventana([2.3, 3.15], [0.95, 2.35], { persiana: 0.4, colorPersiana: 'blanca' }), puerta([3.3, 4.15], [0, 2.3], { mat: 'blanca' })],
      alto: [ventana([2.25, 3.1], [3.7, 5.3], { persiana: 0.9, colorPersiana: 'blanca', sinTravesano: true }),
        ventana([4.4, 5.3], [3.7, 5.3], { persiana: 0.9, colorPersiana: 'blanca', sinTravesano: true })],
      toldo: [0.6, 3.6],
      valla: valla(L[2], L[3], [L[2] + 0.21, L[2] + 3.4, L[2] + 4.3], [{ u: [L[2] + 3.6, L[2] + 4.1], alto: 1.4, color: 'negro', tipo: 'peaton' }]),
    }),
    // Nº 71: garaje a la izquierda (pareja del 69), portón basculante blanco
    adosadoSI(71, 3, {
      garaje: [0, 3.5],
      bajo: [puerta([3.65, 4.5], [0, 2.3], { mat: 'blanca' }),
        ventana([5.0, 6.1], [0.95, 2.35], { persiana: 0.6, colorPersiana: 'blanca' })],
      alto: [ventana([2.7, 3.6], [3.7, 5.3], { persiana: 0.8, colorPersiana: 'blanca', sinTravesano: true }),
        ventana([4.55, 5.4], [3.7, 5.3], { persiana: 0.8, colorPersiana: 'blanca', sinTravesano: true })],
      valla: valla(L[3], L[4], [L[3] + 0.21, L[3] + 3.7, L[3] + 4.6, L[3] + 7.4],
        [{ u: [L[3] + 0.45, L[3] + 3.45], alto: 1.45, color: 'negro', tipo: 'vehiculo' }, { u: [L[3] + 3.9, L[3] + 4.4], alto: 1.4, color: 'negro', tipo: 'peaton' }]),
      extra: { splits: [{ u: L[3] + 4.0, y: 5.5, w: SI_FACHADA }] },
    }),
    // Nº 73: garaje a la derecha (pareja del 75); ventana de pavés en la planta baja
    adosadoSI(73, 4, {
      garaje: [4.25, 7.75],
      bajo: [ventana([0.7, 1.9], [1.1, 2.0], { marco: 'aluminio' }), ventana([2.3, 3.0], [0.95, 2.35], { persiana: 1, colorPersiana: 'blanca' }),
        puerta([3.2, 4.05], [0, 2.3], { mat: 'blanca' })],
      alto: [ventana([2.3, 3.15], [3.7, 5.3], { persiana: 0.85, colorPersiana: 'blanca', sinTravesano: true }),
        ventana([4.55, 5.4], [3.7, 5.3], { persiana: 1, colorPersiana: 'blanca', sinTravesano: true })],
      valla: valla(L[4], L[5], [L[4] + 0.21, L[4] + 2.0, L[4] + 3.1, L[4] + 4.25, L[4] + 7.55],
        [{ u: [L[4] + 2.2, L[4] + 2.9], alto: 1.4, color: 'negro', tipo: 'peaton' }, { u: [L[4] + 4.45, L[4] + 7.35], alto: 1.45, color: 'negro', tipo: 'vehiculo' }]),
      extra: { splits: [{ u: L[4] + 3.4, y: 5.55, w: SI_FACHADA }] },
    }),
    // Nº 75: la esquina. Garaje a la izquierda; puerta metida en un rincón, farolillos y una
    // ventanita alta en el costado
    adosadoSI(75, 5, {
      garaje: [0, 3.5],
      bajo: [ventana([3.75, 4.55], [1.55, 2.25], { marco: 'aluminio' }), puerta([4.8, 5.65], [0, 2.3], { mat: 'blanca' }),
        ventana([6.3, 7.3], [0.95, 2.35], { persiana: 1, colorPersiana: 'blanca' })],
      alto: [ventana([4.15, 4.9], [3.7, 5.3], { persiana: 1, colorPersiana: 'blanca', sinTravesano: true }),
        ventana([5.85, 6.7], [3.7, 5.3], { persiana: 1, colorPersiana: 'blanca', sinTravesano: true })],
      valla: valla(L[5], L[6] + 0.9, [L[5] + 3.7, L[5] + 4.6, L[6] + 0.9], [{ u: [L[5] + 3.9, L[5] + 4.4], alto: 1.4, color: 'negro', tipo: 'peaton' }]),
      extra: {
        faroles: [{ u: L[5] + 5.95, y: 2.35, w: SI_FACHADA }, { u: L[5] + 7.45, y: 2.35, w: SI_FACHADA }],
        cajas: [{ u: [L[5] + 7.95, L[5] + 8.45], y: [0.35, 0.95], w: 0.3, fondo: 0.2, mat: 'hormigon' }],
        // valla del costado (calle de la esquina)
        muretes: [{ de: [L[6] + 0.9, 0.24], a: [L[6] + 0.9, SI_FONDO], alto: 0.35, mat: 'hormigon', barandilla: { alto: 1.15, color: 'negro' } }],
      },
    }),
  ],
};

// Tejado común de la fila: a cuatro aguas en la esquina (este) y hastial contra el 63 (oeste).
// Va en la casa de la esquina para que salga una sola pieza.
FILA_SI_IMPARES.casas[5].tejados = [{
  u: [L[0], L[6]], w: [SI_FACHADA, SI_FONDO], alero: SI_ALTO, pendiente: 18, vuelo: [0.75, 0.5], vueloLado: [0, 0.75],
  caderas: [false, true], teja: T_ROJA, sofito: 'blanco', cornisa: 0.08, pinon: SI_LADRILLO,
  chimeneas: [3.1, 11.6, 19.5, 27.0, 34.9, 42.3].map((u) => ({ u, w: 10.2, alto: 0.8, mat: SI_LADRILLO })),
}];

export const FILAS_PIZARRA = [FILA_SI_IMPARES];
