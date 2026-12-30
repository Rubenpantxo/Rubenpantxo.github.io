// Puentes sobre el Canal de Tauste (bridge=yes en OpenStreetMap). Sitio, dirección y ancho del tablero,
// medidos en la ortofoto (PNOA) entre las dos láminas de agua. La altura la dan las orillas (MDT).
//   centro: [x, z] en medio del tablero · eje: dirección de la calle · ancho: de canto a canto (m)
// El canto, el pretil y la barandilla no se ven en la foto aérea: son un modelo sencillo, sin copiar ninguno.
const unidad = (x, z) => { const l = Math.hypot(x, z); return [x / l, z / l]; };

export const PUENTES = [
  { nombre: 'Escorredero Principal, al final de San Roque', centro: [85.97, 373.28], eje: unidad(-0.3, 0.954), ancho: 4.7,
    sinAcera: true },     // la foto no enseña acera: la de tools/11_suelo.py quedaba colgada sobre el agua
  { nombre: 'Camino del Raso', centro: [-444.08, 148.44], eje: unidad(-0.755, 0.656), ancho: 7.8 },
  { nombre: 'Escorredero Principal, junto a la carretera', centro: [561.35, 506.3], eje: unidad(-0.17, 0.985), ancho: 5.9 },
];

export const PUENTE = {
  cantoM: 0.3,            // grueso del tablero
  apoyoM: 0.8,            // lo que entra en cada orilla
  pretil: { ancho: 0.25, alto: 0.25 },
  barandilla: { alto: 0.95, posteCadaM: 1.6, tubo: 0.05 },
};
