// Recetas de fachada por id de edificio, un archivo por calle. El formato está en src/escena/recetas.js;
// para comprobarlas: npm run recetas
import { EDIFICIOS_CON_NOMBRE } from './edificiosConNombre.js';
import { FUEROS_DE_NAVARRA } from './fuerosDeNavarra.js';
import { RAMON_Y_CAJAL } from './ramonYCajal.js';
import { JUAN_XXIII } from './juanXXIII.js';
import { CABALLEROS } from './caballerosDeJerusalen.js';
import { SAN_ISIDRO } from './sanIsidro.js';
import { SAN_ROQUE } from './sanRoque.js';
import { IGLESIA_Y_HONDA } from './iglesiaYHonda.js';
import { LAS_ERAS_Y_LA_VICERA } from './lasErasYLaVicera.js';
import { RESTO_DEL_PUEBLO } from './restoDelPueblo.js';
import { MODELOS } from './modelos.js';
import { SAN_FRANCISCO_JAVIER } from './sanFranciscoJavier.js';

export const RECETAS = { ...SAN_FRANCISCO_JAVIER, ...MODELOS, ...FUEROS_DE_NAVARRA, ...RAMON_Y_CAJAL, ...JUAN_XXIII, ...CABALLEROS, ...SAN_ISIDRO, ...SAN_ROQUE, ...IGLESIA_Y_HONDA, ...LAS_ERAS_Y_LA_VICERA, ...RESTO_DEL_PUEBLO, ...EDIFICIOS_CON_NOMBRE };
