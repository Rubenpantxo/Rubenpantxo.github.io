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

// Una fila de una sola casa (o de varias que comparten huella del Catastro)
function fila(nombre, origen, eje, ancho, edificios, casas) {
  return { nombre, origen, eje, casas, edificios, zona: { u: [-0.3, ancho + 0.3], w: [-1.0, 6.0] } };
}

// ===== Calle Ramón y Cajal nº 4 (la travesía; acera sur, mira al norte): en el Catastro y en
// las direcciones oficiales es la huella 126 (portal por San Roque 1), en la esquina de la calle
// que baja a San Roque. Dos plantas de ladrillo rojo con portón de madera y una logia arriba,
// la entrada metida con tres escalones, y a la derecha la torre de tres plantas de revoco beige
// con el ventanal de madera abajo y azotea.
const RC_ROJO = 'ladrilloRojo';
const FILA_RC_4 = fila('ramon_y_cajal_4', [-66.67, 248.2], [-0.99903, 0.04394], 16.6, [126], [{
  numero: 4, u: [0, 16.6],
  cuerpos: [
    { u: [0, 8.75], w: [0.35, 8.4], alto: 6.2, mat: RC_ROJO, zocalo: { mat: 'enfoscadoGris', alto: 0.35 },
      huecos: [
        { t: 'g', u: [1.0, 3.5], y: [0, 2.65], tipo: 'tablas', color: '#c9a477' },
        ...[[4.2, 4.75], [4.95, 5.5], [6.05, 6.6], [6.8, 7.35]].map((u) => ventana(u, [1.0, 2.25], { marco: 'madera', persiana: 0.35, colorPersiana: 'crema' })),
        ventana([0.5, 2.6], [3.35, 5.3], { marco: 'madera', sinTravesano: true }),
        ...[[3.3, 3.85], [4.05, 4.6], [5.0, 5.55], [5.75, 6.3], [7.0, 7.55], [7.75, 8.3]].map((u) => ventana(u, [3.6, 5.3], { marco: 'madera', persiana: 0.55, colorPersiana: 'crema', sinTravesano: true })),
      ] },
    // entrada metida 1,4 m, con la puerta blanca sobre tres escalones
    { u: [8.75, 10.15], w: [1.45, 8.4], alto: 6.2, mat: RC_ROJO,
      huecos: [puerta([8.95, 9.95], [0.5, 2.7], { mat: 'blanca' }), ventana([9.05, 9.85], [3.6, 5.3], { marco: 'madera', persiana: 0.5, colorPersiana: 'crema' })] },
    { u: [8.75, 10.15], w: [0.35, 1.45], desde: 2.95, alto: 6.2, mat: RC_ROJO },
    // torre de la esquina: tres plantas de revoco beige, azotea
    { u: [10.15, 16.6], w: [0.4, 8.4], alto: 9.5, mat: 'enfoscado', color: '#e2d9c7', zocalo: { mat: 'enfoscadoGris', alto: 0.55 },
      huecos: [
        ventana([11.1, 14.9], [0.95, 2.35], { marco: 'madera', cortina: true }),
        ventana([15.4, 16.1], [0.95, 2.35], { marco: 'madera', persiana: 0.6, colorPersiana: 'crema' }),
        ...[[10.9, 11.75], [12.25, 13.1], [13.7, 14.6]].map((u) => ventana(u, [3.6, 5.2], { marco: 'madera', persiana: 0.6, colorPersiana: 'crema', sinTravesano: true })),
        ventana([15.4, 16.1], [3.6, 5.2], { marco: 'madera', persiana: 0.3, colorPersiana: 'crema', sinTravesano: true }),
        ventana([13.8, 14.7], [6.6, 8.2], { marco: 'madera', persiana: 0.5, colorPersiana: 'crema', sinTravesano: true }),
        ventana([15.4, 16.1], [6.6, 8.2], { marco: 'madera', persiana: 0.4, colorPersiana: 'crema', sinTravesano: true }),
      ] },
  ],
  // barandilla de la logia y albardilla de la azotea
  balcones: [{ u: [0.5, 2.6], w: 0.35, vuelo: 0.05, y: 3.35, alto: 0.95, color: 'negro', canto: RC_ROJO, grueso: 0.05 }],
  franjas: [{ u: [10.15, 16.6], w: 0.4, y: [9.3, 9.55], vuelo: 0.06, mat: 'hormigon' },
    { u: [10.15, 16.6], w: 0.4, y: [0.55, 0.65], vuelo: 0.03, mat: 'hormigon' }],
  escaleras: [{ u: [8.8, 10.1], w: [0.35, 1.45], y: [0, 0.5], peldanos: 3, mat: 'marmol' }],
  cajas: [{ u: [7.6, 7.95], y: [1.3, 1.75], w: 0.35, mat: 'plastico' }, { u: [8.4, 8.6], y: [4.1, 4.3], w: 0.35, mat: 'plastico' }],
  tejados: [{ u: [0, 10.15], w: [0.35, 8.4], alero: 6.2, pendiente: 24, vuelo: [0.55, 0.3], teja: '#a65f40', sofito: 'madera', cornisa: 0.12, pinon: RC_ROJO }],
}]);

// ===== Calle Fueros de Navarra 89, 91 y 93 (acera norte, miran al sur). Foto desde el este:
// el 93 con la entrada en un porche bajo la planta de arriba (puerta con el número y cancela de
// tablas), el 91 con dos balcones de balaustres y zócalo de piedra, y el 89 (huella 706, 16 m):
// la parte blanca con piedra y dos balconcitos, y al oeste la de ladrillo con el portón de madera.
// Origen en la esquina oeste de la huella 706; u hacia el este.
const FN_BLANCO = '#f3efe6';
const balaustres = (u, y, extra = {}) => ({ u, w: 0.2, vuelo: 0.45, y, alto: 0.95, color: 'negro', tipo: 'ornamental', canto: 'madera', grueso: 0.12, ...extra });
const FILA_FN_89_93 = {
  nombre: 'fueros_navarra_89_93', origen: [297.12, 177.13], eje: [0.99936, -0.03579],
  edificios: [706, 1097, 1101, 1548],
  zona: { u: [-0.3, 32.1], w: [-1.0, 6.0] },
  casas: [
    // Nº 89, parte oeste: ladrillo tostado, portón alto de madera y ventanas con reja
    {
      numero: 89, u: [0, 8.5],
      cuerpos: [{ u: [0, 8.5], w: [0, 9.73], alto: 6.3, mat: 'ladrilloTostado', zocalo: { mat: 'enfoscadoGris', alto: 0.4 },
        huecos: [
          ventana([0.5, 1.6], [0.9, 2.3], { marco: 'madera', reja: true }), puerta([2.0, 2.9], [0, 2.35], { mat: 'madera' }),
          ventana([3.4, 4.5], [0.9, 2.3], { marco: 'madera', reja: true }),
          { t: 'g', u: [5.6, 7.7], y: [0, 3.0], tipo: 'tablas', color: '#8a5a36' },
          ...[[0.7, 1.5], [2.1, 2.9], [3.5, 4.3]].map((u) => ventana(u, [3.7, 5.3], { persiana: 0.6, colorPersiana: 'blanca' })),
          ventana([6.1, 7.2], [3.6, 5.4], { marco: 'madera', persiana: 0.4, colorPersiana: 'madera', recercado: { ancho: 0.18, mat: 'ladrilloCrema' } }),
        ] }],
      franjas: [{ u: [0, 8.5], w: 0, y: [3.05, 3.2], vuelo: 0.04, mat: 'enfoscado', color: '#efe8da' }],
      tejados: [{ u: [0, 8.5], w: [0, 9.73], alero: 6.3, pendiente: 22, vuelo: [0.5, 0.3], teja: T_ROJA, sofito: 'madera', cornisa: 0.12 }],
    },
    // Nº 89, parte este: blanca con piedra abajo, dos balconcitos de forja
    {
      numero: 89, u: [8.5, 15.88],
      cuerpos: [{ u: [8.5, 15.88], w: [0, 9.73], alto: 6.5, mat: 'enfoscado', color: FN_BLANCO, zocalo: { mat: 'piedra', alto: 1.0 },
        huecos: [
          ventana([9.4, 10.6], [0.9, 2.4], { persiana: 0.9, colorPersiana: 'blanca' }), puerta([12.2, 13.2], [0, 2.4], { mat: 'blanca' }),
          ventana([14.0, 15.0], [0.9, 2.4], { persiana: 0.9, colorPersiana: 'blanca' }),
          ventana([9.6, 10.6], [3.5, 5.7], { persiana: 0.7, colorPersiana: 'blanca', sinTravesano: true }),
          ventana([12.3, 13.3], [3.5, 5.7], { persiana: 0.7, colorPersiana: 'blanca', sinTravesano: true }),
        ] },
      // pilastra de piedra de la esquina
      { u: [8.5, 8.95], w: [-0.05, 0.3], alto: 6.5, mat: 'piedra' }],
      balcones: [balaustres([9.4, 10.8], 3.5, { w: 0, vuelo: 0.4, tipo: 'barrotes' }), balaustres([12.1, 13.5], 3.5, { w: 0, vuelo: 0.4, tipo: 'barrotes' })],
      tejados: [{ u: [8.5, 15.88], w: [0, 9.73], alero: 6.5, pendiente: 22, vuelo: [0.5, 0.3], teja: T_ROJA, sofito: 'madera', cornisa: 0.12 }],
    },
    // Nº 91: blanca, zócalo alto de piedra, dos balcones de balaustres sobre losa de madera
    {
      numero: 91, u: [15.88, 22.95],
      cuerpos: [{ u: [15.88, 22.95], w: [0.15, 10.8], alto: 6.9, mat: 'enfoscado', color: FN_BLANCO, zocalo: { mat: 'piedra', alto: 1.3 },
        huecos: [
          ventana([16.5, 17.5], [0.9, 2.5], { persiana: 1, colorPersiana: 'blanca', recercado: { ancho: 0.12, mat: 'blanco' } }),
          ventana([19.7, 20.9], [1.0, 2.6], { marco: 'madera', persiana: 0.45, colorPersiana: 'blanca' }),
          ventana([16.4, 17.5], [3.7, 5.9], { persiana: 0.8, colorPersiana: 'blanca', sinTravesano: true }),
          ventana([19.6, 20.9], [3.7, 5.9], { persiana: 0.8, colorPersiana: 'blanca', sinTravesano: true }),
        ] }],
      balcones: [balaustres([16.15, 17.75], 3.7, { w: 0.15 }), balaustres([19.35, 21.15], 3.7, { w: 0.15 })],
      tejados: [{ u: [15.88, 22.95], w: [0.15, 10.8], alero: 6.9, pendiente: 22, vuelo: [0.55, 0.3], teja: T_ROJA, sofito: 'oscuro', cornisa: 0.12 }],
    },
    // Nº 93: blanca con zócalo de piedra y contadores; balcón grande de balaustres; a la derecha
    // el porche de entrada bajo la planta de arriba, con la puerta de madera al fondo y una
    // cancela de tablas
    {
      numero: 93, u: [22.95, 31.8],
      cuerpos: [
        { u: [22.95, 28.6], w: [0.2, 10.8], alto: 6.9, mat: 'enfoscado', color: FN_BLANCO, zocalo: { mat: 'piedra', alto: 1.4 },
          huecos: [ventana([25.95, 27.75], [3.7, 6.2], { persiana: 0.75, colorPersiana: 'blanca', sinTravesano: true })] },
        { u: [28.6, 31.8], w: [0.2, 10.8], desde: 3.15, alto: 6.9, mat: 'enfoscado', color: FN_BLANCO },
        { u: [28.6, 31.8], w: [6.4, 10.8], alto: 3.15, mat: 'enfoscado', color: FN_BLANCO,
          huecos: [puerta([30.2, 31.2], [0, 2.4], { mat: 'madera' })] },
        // pilastra de piedra de la derecha
        { u: [31.5, 31.85], w: [0.1, 6.4], alto: 6.9, mat: 'piedra' },
      ],
      porches: [{ u: [28.6, 31.5], w: [0.2, 6.4], suelo: 0, techo: 3.05, techoMat: 'blanco' }],
      pavimentos: [{ u: [28.6, 31.5], w: [0.2, 6.4], mat: 'baldosaGris' }],
      balcones: [balaustres([25.6, 28.1], 3.7, { w: 0.2, vuelo: 0.55 })],
      cajas: [{ u: [25.6, 26.1], y: [1.9, 2.4], w: 0.2, mat: 'plastico' }, { u: [25.6, 26.1], y: [0.6, 1.0], w: 0.2, mat: 'plastico' },
        // cancela de tablas de madera del porche
        { u: [29.6, 31.45], y: [0, 1.1], w: 2.4, fondo: 0.06, mat: 'tablas', color: '#a0633e' }],
      tejados: [{ u: [22.95, 31.85], w: [0.2, 10.8], alero: 6.9, pendiente: 22, vuelo: [0.55, 0.3], teja: T_ROJA, sofito: 'oscuro', cornisa: 0.12 }],
    },
  ],
};

// ===== Calle Fueros de Navarra 99: casa moderna de bloque beige y azotea, metida en la
// parcela tras una tapia alta del mismo bloque (con un tramo de lamas de madera en el costado
// oeste) y la hierba delante. Cubo de dos plantas al oeste, con la terraza de arriba abierta
// bajo la losa y un pilar en la esquina, y al este el cuerpo de una planta.
// Origen en la tapia de la calle, esquina oeste; u hacia el este.
const FN_BLOQUE = 'ladrilloClaro';
const FILA_FN_99 = {
  nombre: 'fueros_navarra_99', origen: [352.9, 174.8], eje: [0.99936, -0.03579], edificios: [1220, 1491],
  zona: { u: [-0.5, 19.8], w: [-1.0, 9.0] },
  casas: [{
    numero: 99, u: [0, 19.4],
    cuerpos: [
      { u: [2.9, 9.15], w: [9.2, 17.7], alto: 3.3, mat: FN_BLOQUE,
        huecos: [ventana([3.4, 4.6], [0.9, 2.5], { marco: 'aluminio' }), ventana([5.3, 8.4], [0.15, 2.55], { marco: 'aluminio', cortina: true })] },
      { u: [4.9, 9.15], w: [9.2, 17.7], desde: 3.3, alto: 7.0, mat: FN_BLOQUE,
        huecos: [ventana([5.4, 6.6], [3.6, 5.6], { marco: 'aluminio', cortina: true }), ventana([7.9, 8.5], [3.6, 5.8], { marco: 'aluminio' })] },
      // fondo de la terraza abierta de arriba
      { u: [2.9, 4.9], w: [12.5, 17.7], desde: 3.3, alto: 7.0, mat: FN_BLOQUE,
        huecos: [ventana([3.2, 4.6], [3.4, 5.6], { marco: 'aluminio', cortina: true })] },
      { u: [9.15, 14.58], w: [6.95, 17.7], alto: 3.6, mat: FN_BLOQUE,
        huecos: [ventana([10.6, 11.4], [1.4, 2.4], { marco: 'aluminio' }), ventana([12.6, 13.8], [0.9, 2.4], { marco: 'aluminio' })] },
    ],
    // losa de la terraza y pilar de la esquina; albardillas de las azoteas
    porches: [{ u: [2.9, 4.9], w: [9.2, 12.5], suelo: 3.3, techo: 6.75, techoMat: 'hormigon',
      pilares: [{ u: 3.1, w: 9.4, t: 'ladrillo', ancho: 0.4 }] }],
    franjas: [{ u: [2.9, 4.9], w: 9.2, y: [6.75, 7.0], vuelo: 0, mat: FN_BLOQUE },
      { u: [4.9, 9.15], w: 9.2, y: [6.85, 7.05], vuelo: 0.05, mat: 'hormigon' },
      { u: [9.15, 14.58], w: 6.95, y: [3.45, 3.65], vuelo: 0.05, mat: 'hormigon' },
      { u: [2.9, 4.9], w: 9.2, y: [3.25, 3.4], vuelo: 0.05, mat: 'hormigon' }],
    muretes: [
      { de: [3.3, 9.3], a: [4.9, 9.3], y0: 3.4, alto: 0, barandilla: { alto: 1.0, color: 'gris' } },
      // tapia de la calle y la del costado oeste, con el tramo de lamas de madera
      { de: [0, 0.1], a: [19.4, 0.3], alto: 1.85, mat: FN_BLOQUE },
      { de: [0, 0.1], a: [0, 3.2], alto: 1.85, mat: FN_BLOQUE },
      { de: [0, 3.2], a: [0, 9.2], alto: 1.85, mat: 'madera' },
    ],
  }],
};

// ===== Calle Caballeros de Jerusalén 85 y 87 (acera norte, miran al sur). Origen en la valla,
// en la medianera del 83 y el 85; u hacia el este.
// Nº 85: planta baja alta de ladrillo blanco, con la entrada por una escalera de forja a la
// terraza cubierta (porche con columna) y dos tejados a cuatro aguas; valla de forja oscura con
// roleos y cancela de dos hojas.
// Nº 87: ladrillo rojo; delante el cuerpo de una planta con la ventana apaisada y la vivienda
// con el tejado de placas solares; detrás la planta alta con sus chimeneas de ladrillo. Valla
// de pilares de ladrillo con paños de forja crema y cancelas de chapa gris.
const CJ_ROJO = 'ladrilloRojo';
const FILA_CJ_85_87 = {
  nombre: 'caballeros_jerusalen_85_87', origen: [345.8, 100.08], eje: [0.99949, -0.03188],
  edificios: [1282, 1291, 1742, 1270, 1037],
  zona: { u: [-0.3, 24.8], w: [-1.0, 6.0] },
  casas: [
    {
      numero: 85, u: [0.36, 12.41],
      cuerpos: [
        { u: [0.36, 6.6], w: [5.43, 15.4], alto: 4.3, mat: 'ladrilloClaro', zocalo: { mat: 'enfoscadoGris', alto: 0.3 },
          huecos: [ventana([1.3, 2.6], [1.7, 3.3], { persiana: 0.2, colorPersiana: 'blanca' }), puerta([4.7, 5.6], [1.3, 3.45], { mat: 'blanca' })] },
        { u: [6.6, 12.41], w: [7.68, 14.5], alto: 4.0, mat: 'ladrilloClaro',
          huecos: [ventana([7.4, 9.1], [1.95, 3.2], { persiana: 0.25, colorPersiana: 'blanca' }), ventana([10.3, 11.5], [1.95, 3.2], { persiana: 0.6, colorPersiana: 'blanca' }),
            // ventanuco del sótano bajo la terraza
            ventana([7.6, 8.8], [0.35, 0.9], { marco: 'blanco' })] },
      ],
      plataformas: [{ u: [6.6, 12.41], w: [5.44, 7.68], y: 1.3, mat: 'baldosaRoja', lateral: 'ladrilloClaro' }],
      escaleras: [{ u: [5.65, 6.6], w: [2.6, 5.44], y: [0, 1.3], peldanos: 7, mat: 'baldosaRoja', laterales: 'ladrilloClaro',
        barandilla: { color: 'negro', lados: [true, false] } }],
      porches: [{ u: [6.6, 12.41], w: [5.44, 7.68], suelo: 1.3, techo: 3.85, techoMat: 'blanco',
        pilares: [{ u: 6.75, w: 5.6, t: 'columna', ancho: 0.24 }] }],
      muretes: [{ de: [6.7, 5.5], a: [12.35, 5.5], y0: 1.3, alto: 0, barandilla: { alto: 0.9, color: 'negro', tipo: 'ornamental' } }],
      valla: {
        tramos: [{ u: [0.36, 12.41], murete: { alto: 0.12, mat: 'hormigon' }, barandilla: { alto: 1.55, color: 'negro', tipo: 'ornamental' } }],
        pilares: [0.45, 4.85, 8.6, 12.3].map((u) => ({ u, ancho: 0.16, alto: 1.9, mat: 'negro' })),
        puertas: [{ u: [0.6, 4.7], alto: 1.75, color: 'negro', tipo: 'vehiculo' }],
      },
      cajas: [{ u: [1.2, 1.7], y: [0.9, 1.4], w: 0.1, fondo: 0.1, mat: 'negro' }],
      tejados: [
        { u: [0.36, 6.6], w: [5.43, 15.4], alero: 4.3, pendiente: 24, vuelo: [0.6, 0.4], vueloLado: [0.4, 0], caderas: [true, false],
          teja: '#b98557', sofito: 'blanco', cornisa: 0.1, pinon: 'ladrilloClaro', chimeneas: [{ u: 3.6, w: 10, alto: 1.2, mat: 'ladrilloClaro' }] },
        { u: [6.6, 12.41], w: [5.44, 14.5], alero: 3.95, pendiente: 24, vuelo: [0.5, 0.4], vueloLado: [0, 0.4], caderas: [false, true],
          teja: '#b98557', sofito: 'blanco', cornisa: 0.1, pinon: 'ladrilloClaro' },
      ],
    },
    {
      numero: 87, u: [12.39, 24.42],
      cuerpos: [
        { u: [12.39, 17.6], w: [3.1, 9.76], alto: 3.2, mat: CJ_ROJO, zocalo: { mat: 'enfoscadoGris', alto: 0.3 },
          huecos: [ventana([13.0, 15.7], [1.45, 2.4], { persiana: 0.3, colorPersiana: 'blanca' })] },
        { u: [17.6, 24.42], w: [4.9, 9.76], alto: 3.2, mat: CJ_ROJO, zocalo: { mat: 'enfoscadoGris', alto: 0.3 },
          huecos: [ventana([18.2, 19.5], [0.95, 2.35], { persiana: 0.4, colorPersiana: 'blanca' }), puerta([20.9, 21.8], [0, 2.3], { mat: 'blanca', vidrio: true }),
            ventana([22.6, 23.6], [0.95, 2.35], { persiana: 0.2, colorPersiana: 'blanca' })] },
        { u: [12.37, 24.39], w: [9.76, 15.65], desde: 2.9, alto: 5.9, mat: CJ_ROJO,
          huecos: [ventana([13.7, 14.7], [3.7, 4.9], { marco: 'blanco' }), ventana([16.6, 17.4], [3.8, 4.9], { marco: 'blanco' })] },
      ],
      valla: {
        tramos: [{ u: [12.45, 24.42], murete: { alto: 0.5, mat: CJ_ROJO }, barandilla: { alto: 1.05, color: 'blanco', tipo: 'barrotes' } }],
        pilares: [12.55, 16.3, 19.2, 20.6, 22.6, 24.3].map((u) => ({ u, ancho: 0.42, alto: 1.8, mat: CJ_ROJO })),
        puertas: [{ u: [12.8, 16.05], alto: 1.65, color: 'gris', tipo: 'vehiculo' }, { u: [19.45, 20.35], alto: 1.65, color: 'gris', tipo: 'peaton' }],
      },
      // panel ciego de chapa gris en las cancelas
      cajas: [{ u: [12.85, 16.0], y: [0.1, 0.95], w: 0.16, fondo: 0.04, mat: 'chapa', color: '#a3a89f' },
        { u: [19.5, 20.3], y: [0.1, 0.95], w: 0.16, fondo: 0.04, mat: 'chapa', color: '#a3a89f' }],
      tejados: [
        { u: [12.39, 17.6], w: [3.1, 9.76], alero: 3.2, pendiente: 28, vuelo: [0.45, 0], vueloLado: [0.3, 0], caderas: [true, false],
          teja: '#a14f35', sofito: 'blanco', cornisa: 0.1, pinon: CJ_ROJO },
        { u: [17.6, 24.42], w: [4.9, 9.76], alero: 3.2, pendiente: 22, vuelo: [1.1, 0], vueloLado: [0, 0.5], caderas: [false, true],
          teja: '#a14f35', sofito: 'blanco', cornisa: 0.18, pinon: CJ_ROJO, paneles: [{ u: [18.4, 23.6], w: [4.5, 8.0], tipo: 'fv' }] },
        { u: [12.37, 24.39], w: [9.76, 15.65], alero: 5.9, pendiente: 25, vuelo: [0.4, 0.4], teja: '#a14f35', sofito: 'blanco', cornisa: 0.1, pinon: CJ_ROJO,
          chimeneas: [{ u: 15.2, w: 10.3, alto: 1.6, mat: CJ_ROJO, ancho: 0.7 }, { u: 20.6, w: 10.3, alto: 1.8, mat: 'ladrilloRustico', ancho: 0.8, antena: true }] },
      ],
    },
  ],
};

// ===== Calle San Francisco Javier 111 y 113 (acera norte, miran al sur): bloque de dos plantas
// de azotea, ladrillo claro rosado con paños blancos encima y debajo de cada ventana, imposta
// de ladrillo, zócalo de piedra y antepecho liso arriba. Puertas de cortina blanca; en cada casa un
// balcón (de forja marrón en el 111, gris en el 113). El 111 hace esquina con el paso de cebra.
// Origen en la esquina oeste del 111; u hacia el este.
const SFJ_LADRILLO = 'ladrilloCrema';
// Paños blancos de una columna de ventanas: bajo la de arriba y sobre la de abajo
const panos = (u) => [
  { u: [u[0] - 0.15, u[1] + 0.15], w: 0, y: [2.4, 3.2], vuelo: 0.02, mat: 'enfoscado', color: '#f2f0ea' },
  { u: [u[0] - 0.15, u[1] + 0.15], w: 0, y: [3.45, 4.3], vuelo: 0.02, mat: 'enfoscado', color: '#f2f0ea' },
];
const sfj = (numero, u, huecos, columnas, extra = {}) => ({
  numero, u,
  cuerpos: [{ u, w: [0, 13.5], alto: 6.25, mat: SFJ_LADRILLO, zocalo: { mat: 'piedra', alto: 0.75 }, huecos }],
  franjas: [...columnas.flatMap(panos),
    // antepecho de la azotea
    { u, w: 0, y: [6.25, 6.95], vuelo: 0.12, mat: 'enfoscado', color: extra.antepecho ?? '#f2f0ea' }],
  ...extra,
});
const FILA_SFJ_111_113 = {
  nombre: 'san_francisco_javier_111_113', origen: [259.29, 31.56], eje: [0.99894, -0.04594],
  edificios: [732, 1067],
  zona: { u: [-0.3, 24.5], w: [-1.0, 6.0] },
  casas: [
    sfj(111, [0, 12.2], [
      ventana([0.95, 2.4], [1.1, 2.35], { marco: 'madera', cortina: true }),
      puerta([3.05, 3.85], [0, 2.4], { mat: 'blanca', vidrio: true }),
      ventana([4.85, 6.45], [1.1, 2.35], { marco: 'madera', cortina: true }),
      puerta([7.8, 8.75], [0, 2.4], { mat: 'blanca', vidrio: true }),
      ventana([9.85, 11.85], [0.95, 2.35], { marco: 'madera', persiana: 1, colorPersiana: 'blanca' }),
      ventana([1.0, 2.4], [4.3, 5.7], { marco: 'madera', persiana: 0.35, colorPersiana: 'blanca' }),
      ventana([4.8, 6.5], [4.3, 5.9], { marco: 'madera', persiana: 0.6, colorPersiana: 'blanca' }),
      ventana([7.9, 8.75], [4.3, 5.9], { marco: 'madera', persiana: 0.3, colorPersiana: 'blanca' }),
      ventana([9.6, 12.05], [3.5, 6.1], { marco: 'madera', cortina: true, sinTravesano: true }),
    ], [[0.95, 2.4], [4.85, 6.45], [7.8, 8.75]], {
      antepecho: '#e8dcc0',
      balcones: [{ u: [9.25, 12.15], w: 0, vuelo: 0.6, y: 3.5, alto: 1.0, color: 'granate', canto: 'hormigon', grueso: 0.18 }],
      cajas: [{ u: [8.95, 9.25], y: [1.3, 1.65], w: 0, mat: 'negro' }],
    }),
    sfj(113, [12.2, 24.15], [
      ventana([12.75, 14.95], [0.85, 2.35], { marco: 'madera', persiana: 1, colorPersiana: 'madera' }),
      puerta([16.0, 17.25], [0, 2.4], { mat: 'blanca', vidrio: true }),
      ventana([18.6, 21.0], [0.85, 2.35], { marco: 'madera', cortina: true }),
      { t: 'g', u: [22.6, 24.0], y: [0, 2.3], tipo: 'chapa', color: '#9aa0a2' },
      ventana([12.5, 15.2], [3.5, 6.1], { marco: 'madera', cortina: true, sinTravesano: true }),
      ventana([16.2, 17.2], [4.3, 5.9], { marco: 'madera' }),
      ventana([18.6, 20.9], [4.3, 5.9], { marco: 'madera', cortina: true }),
      ventana([23.0, 24.0], [4.3, 5.9], { marco: 'madera', persiana: 0.4, colorPersiana: 'blanca' }),
    ], [[16.0, 17.25], [18.6, 21.0], [22.6, 24.0]], {
      balcones: [{ u: [12.35, 15.4], w: 0, vuelo: 0.6, y: 3.5, alto: 1.0, color: 'gris', canto: 'hormigon', grueso: 0.18 }],
      cajas: [{ u: [17.6, 18.0], y: [1.3, 1.6], w: 0, mat: 'plastico' }, { u: [17.6, 17.85], y: [0.7, 0.95], w: 0, mat: 'plastico' }],
    }),
  ],
};

export const FILAS_PIZARRA = [FILA_SI_IMPARES, FILA_RC_4, FILA_FN_89_93, FILA_FN_99, FILA_CJ_85_87, FILA_SFJ_111_113];
