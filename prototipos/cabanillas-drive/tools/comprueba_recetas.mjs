// Comprueba las recetas de fachada sin abrir el juego: palabras, materiales, medidas y lados.
// Uso: npm run recetas [id…]   (sale con error si algo no cabe o no existe)
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const proyecto = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const assets = [join(proyecto, 'public/assets'), resolve(proyecto, '../../juegos/cabanillas-drive/assets')].find((d) => existsSync(join(d, 'buildings.geojson')));
const lee = (f) => JSON.parse(readFileSync(join(assets, f), 'utf8'));
const { RECETAS } = await import('../src/datos/recetas/index.js');
const { SUELOS } = await import('../src/datos/recetas/suelos.js');
const { colocaCara, relieveReceta } = await import('../src/escena/recetas.js');
const { EDIFICIOS_SUSTITUIDOS } = await import('../src/datos/singulares.js');
const { ladosDe } = await import('../src/escena/ladosEdificio.js');

const { ponAlturas } = await import('../src/datos/correccionesFachada.js');
const geo = lee('buildings.geojson');
ponAlturas(geo);
const casas = new Map(geo.features.map((f) => [f.properties.id, f]));
const tejados = lee('tejados.json');
const aspecto = lee('edificios_aspecto.json').edificios;
const pedidas = process.argv.slice(2);
let fallos = 0;
let caras = 0;
let lisos = 0;                                // lados a la calle que saldrán como pared lisa
for (const [id, receta] of Object.entries(RECETAS)) {
  if (pedidas.length && !pedidas.includes(id)) continue;
  const f = casas.get(Number(id));
  const avisos = [];
  if (!f) avisos.push('no existe en buildings.geojson');
  else if (EDIFICIOS_SUSTITUIDOS.has(Number(id))) avisos.push('ya está hecha a mano');
  else {
    const lados = ladosDe(f, tejados);
    const medianeras = new Set(f.properties.medianeras);
    for (const [i, cara] of Object.entries(receta.lados ?? {})) {
      if (!lados[i]) { avisos.push(`no hay lado ${i}`); continue; }
      const { largo, alto } = lados[i];
      const suyos = [];
      if (medianeras.has(Number(i))) suyos.push('es medianera');
      try {
        const pared = colocaCara(cara, receta, lados[i], suyos, SUELOS[id]?.[i]);
        relieveReceta(pared, largo, alto, () => { caras++; });
      } catch (e) { suyos.push(e.message); }
      avisos.push(...suyos.map((a) => `lado ${i} (${largo.toFixed(1)} × ${alto.toFixed(1)} m): ${a}`));
    }
    const faltan = (aspecto[id]?.calle ?? []).filter((i) => !receta.lados?.[i] && lados[i]?.largo > 2.5 && !medianeras.has(i));
    if (faltan.length) lisos += faltan.length;
  }
  fallos += avisos.length;
  for (const a of avisos) console.log(`${id}  ${a}`);
}
console.log(`${Object.keys(RECETAS).length} casas, ${caras * 2} triángulos, ${fallos} avisos, ${lisos} lados a la calle sin describir (lisos)`);
process.exit(fallos ? 1 : 0);
