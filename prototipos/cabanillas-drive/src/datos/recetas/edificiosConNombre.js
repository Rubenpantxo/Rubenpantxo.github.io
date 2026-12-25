// Edificios con nombre (PLAN_FACHADAS, fase 6). De la iglesia románica de San Juan de Jerusalén, aquí van los
// muros; la portada, el óculo, la espadaña, las ventanas y los canecillos son de src/escena/iglesiaRomanica.js.
// Sin fotos de Rubén: planta y alturas del Catastro y el LiDAR; el resto, a ojo (nivel B)
const SILLAR = 'sillar #d8b487';
const LADRILLO = 'ladrillo #b98a68';
const nave = { panos: [{ de: 0, a: 1, y: [9.6, 20], mat: LADRILLO }] };
const abside = { cornisa: '#d9bb90 0.3', panos: [{ de: 0, a: 1, y: [3.7, 3.88], mat: 'enfoscado #c39f72' }] };
const lados = (desde, hasta, cara) => Object.fromEntries(Array.from({ length: hasta - desde }, (_, i) => [desde + i, cara]));

export const EDIFICIOS_CON_NOMBRE = {
  21: { plantas: 1, muro: SILLAR, resto: SILLAR, lados: lados(1, 18, nave) },
  254: { plantas: 1, muro: SILLAR, resto: SILLAR, lados: lados(0, 16, abside) },
};
