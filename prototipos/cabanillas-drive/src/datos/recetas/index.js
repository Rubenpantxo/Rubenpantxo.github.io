// Recetas de fachada por id de edificio, un archivo por calle. El formato está en src/escena/recetas.js;
// para comprobarlas: npm run recetas
import { EDIFICIOS_CON_NOMBRE } from './edificiosConNombre.js';
import { FUEROS_DE_NAVARRA } from './fuerosDeNavarra.js';
import { MODELOS } from './modelos.js';
import { SAN_FRANCISCO_JAVIER } from './sanFranciscoJavier.js';

export const RECETAS = { ...SAN_FRANCISCO_JAVIER, ...MODELOS, ...FUEROS_DE_NAVARRA, ...EDIFICIOS_CON_NOMBRE };
