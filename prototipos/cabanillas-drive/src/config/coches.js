// Acabado de cada modelo de coche (src/escena/acabados.js): qué piezas son cristal, qué materiales traen
// un color equivocado y cómo se reparte lo que viene con un solo material. Los nombres son los de los
// materiales del .glb (o una expresión regular).
export const CRISTAL = {
  color: 0x0d1417, rugosidad: 0.04, opacidad: 0.42,
  faro: { color: 0xc4cacf, opacidad: 0.3 },            // tapa de un faro con su fondo modelado
  faroHueco: { color: 0xaab0b5, opacidad: 0.88 },      // sin nada detrás
  pilotoHueco: { color: 0x7d0c0c, opacidad: 0.92 },
};

// Colores que se repiten
const GOMA = { color: 0x0b0b0c, rugosidad: 0.9, metal: 0 };
const LLANTA = { color: 0x8b8e92, rugosidad: 0.38, metal: 0.75 };
const PLASTICO = { color: 0x141517, rugosidad: 0.6, metal: 0 };
const NEGRO_BRILLO = { color: 0x08090a, rugosidad: 0.2, metal: 0 };
const PLACA = { color: 0xe6e6e2, rugosidad: 0.5, metal: 0 };
const ROJO = { color: 0x6b0a0a, rugosidad: 0.2, metal: 0 };
const FARO = { color: 0xb4babf, rugosidad: 0.15, metal: 0.3 };
const PINTURA = 'pintura';      // el color del coche

export const INTERIOR = { asientos: 0x34353a, plastico: 0x1b1c1f };

// cristal:   materiales de las lunas (por debajo de «farosBajo» metros, tapas de faro)
// farosHuecos: las tapas no tienen faro detrás: se ven claras delante y rojas detrás
// cambios:   material → acabado
// zonas:     material → lista de [condición({ x, y, z, rueda }), acabado]; rueda: distancia al eje de su
//            rueda entre el radio (1 = la banda de rodadura), o null fuera de las ruedas. x, en positivo
// alisa:     cristales con las normales estropeadas al reducir el modelo
export const ACABADOS = {
  landcruiser: { cristal: /^cristal/, farosBajo: 1.12 },
  civil05: {
    cristal: /^cristal/, farosBajo: 0.88, farosHuecos: true,
    zonas: {
      Light: [
        [({ rueda }) => rueda !== null && rueda > 0.7, GOMA],
        [({ rueda }) => rueda !== null, LLANTA],
        [({ x, y, z }) => x < 0.3 && y > 0.6 && z < -2, PLACA],
        [({ x, y }) => x > 0.8 && y > 0.8, PINTURA],            // retrovisores
        [({ y }) => y > 0.8, NEGRO_BRILLO],                     // marcos de las ventanillas
        [() => true, PLASTICO],
      ],
    },
  },
  kuga: { cristal: /^cristal/, alisa: true, cambios: { ALUMINUM_: LLANTA, DULLPLASTIC_BADGING: PLASTICO } },
  coche43: { cristal: /^VD$/, farosBajo: 0.95, farosHuecos: true, cambios: { 'Material.002': LLANTA } },
  coche14: { cristal: /^cam$/, cambios: {
    cant: LLANTA, 'standard-8421505-1870760358-1870760358-1417841319-1929379840': FARO,
  }, zonas: { fener: [[({ z }) => z < 0, ROJO], [() => true, PLASTICO]] } },
  challenger: { cristal: /^Cam$/ },
  maxus: { cristal: /^Paint Gloss Grey #1$|^cristal/, farosBajo: 1.1 },
  byd: { cristal: /^cristal/, farosBajo: 0.98, cambios: { vray_Black_R: PINTURA }, zonas: {
    vray_chrome_1: [[({ rueda }) => rueda !== null, LLANTA], [({ y }) => y > 0.95, NEGRO_BRILLO], [() => true, { color: 0x9a9da0, rugosidad: 0.3, metal: 0.8 }]],
  } },
  bmw: { cristal: /^cristal/, cambios: { Color_007: PINTURA, ntkuw5kj: ROJO, e60m5: FARO }, zonas: {
    Color_008: [[({ rueda }) => rueda !== null && rueda > 0.75, GOMA], [({ rueda }) => rueda !== null, LLANTA]],
  } },
  cls: { cristal: /^Mercedes CLS500-017$/, cambios: { 'Mercedes CLS500-002': PINTURA } },
  gris: { cristal: /^ash$/, farosBajo: 0.92 },
  // Los del paquete de Comrade1280 (tools/coches_paquete.mjs) ya traen su interior
  compacto: { cristal: /^cristal/, farosBajo: 0.85 },
  utilitario: { cristal: /^cristal/, farosBajo: 0.85 },
  cupe: { cristal: /^cristal/, farosBajo: 0.85 },
  berlina: { cristal: /^cristal/, farosBajo: 0.85 },
  familiar: { cristal: /^cristal/, farosBajo: 0.85 },
  monovolumen: { cristal: /^cristal/, farosBajo: 0.95 },
  suv: { cristal: /^cristal/, farosBajo: 1.05 },
  todoterreno: { cristal: /^cristal/, farosBajo: 1.1 },
  pickup: { cristal: /^cristal/, farosBajo: 1.1 },
};
