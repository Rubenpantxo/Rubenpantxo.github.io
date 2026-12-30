// Carga todo el mundo de Cabanillas: terreno (datos + GLB) y edificios generados.
import * as THREE from 'three';
import { cargaTerreno } from '../datos/terreno.js';
import { cargaEscena } from './cargaEscena.js';
import { CALIDAD } from '../config/calidad.js';
import { cargaTextura } from './ktx2.js';
import { compactaLuego } from './compacta.js';
import { creaEdificios } from './edificios.js';
import { aplicaDetalleSuelo, cargaDetalleSuelo } from './suelo.js';
import { ponAlturas } from '../datos/correccionesFachada.js';
import { ponCaderas } from './caderas.js';
import { EDIFICIOS_SUSTITUIDOS } from '../datos/singulares.js';
import { corrigeTerreno } from '../datos/correccionesTerreno.js';
import { corrigeCauce } from '../datos/cauce.js';
import { recortaCauce } from './canal.js';
import { leeBinario } from '../datos/binarioComprimido.js';

// Tejados del LiDAR (tools/09_tejados.py): índice JSON + binario con vértices e índices
async function cargaTejados(ruta) {
  const [indice, detalles] = await Promise.all([
    json(`${ruta}tejados.json`),
    // Placas, claraboyas, chimeneas y cumbreras (tools/18_detalles_tejado.py); sin ellas, tejados lisos
    json(`${ruta}tejados_detalles.json`).then((d) => d.edificios).catch(() => ({})),
  ]);
  const datos = await leeBinario(`${ruta}${indice.binario.archivo}`, 2);   // Int16 e Uint16
  const { vertices, indices } = indice.binario;
  return {
    edificios: indice.edificios,
    detalles,
    vertices: new Int16Array(datos, 0, vertices * 3),
    indices: new Uint16Array(datos, vertices * 6, indices),
  };
}

async function json(ruta) {
  const respuesta = await fetch(ruta);
  if (!respuesta.ok) throw new Error(`No se pudo leer ${ruta}`);
  return respuesta.json();
}

export async function cargaMundo(renderer, ajustes, { alProgresar } = {}) {
  const [terreno, modelo, orto, geoEdificios, aspecto, atlas, tejadosLidar, detalleSuelo] = await Promise.all([
    cargaTerreno(ajustes.rutaTerreno),
    // Terreno y atlas según la calidad (móvil: versiones ligeras); si faltan, las normales
    cargaEscena(renderer, CALIDAD.terreno ?? ajustes.rutaGlb,
      { terrenoSinLuz: ajustes.terrenoSinLuz, alProgresar, liberaImagenes: CALIDAD.base === 'bajo' })
      .catch(() => cargaEscena(renderer, ajustes.rutaGlb, { terrenoSinLuz: ajustes.terrenoSinLuz, alProgresar })),
    json(ajustes.rutaOrto),
    json(ajustes.rutaEdificios),
    json(ajustes.rutaAspecto),
    cargaTextura(CALIDAD.atlasTejados ?? ajustes.rutaAtlasTejados, ajustes.rutaAtlasTejados).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      compactaLuego(renderer, t);
      return t;
    }),
    cargaTejados(ajustes.rutaTejados),
    CALIDAD.detalleSuelo ? cargaDetalleSuelo(ajustes.rutaSuelo, renderer) : null,
  ]);
  const tejados = ponCaderas(tejadosLidar, geoEdificios);
  // Bultos del MDT que no existen: se aplanan antes de que nada se apoye en el terreno
  modelo.raiz.updateMatrixWorld(true);
  corrigeTerreno(terreno, modelo.terreno);
  // El cauce del canal y sus puentes, que el MDT trae rellenos
  corrigeCauce(terreno);
  const cortesCanal = recortaCauce(modelo.terreno, modelo.lejanos);
  modelo.troceaTerreno();
  aplicaDetalleSuelo(modelo.terreno, detalleSuelo);
  // Fuera los edificios del Catastro que sustituye un modelo singular o que no existen
  geoEdificios.features = geoEdificios.features.filter((f) => !EDIFICIOS_SUSTITUIDOS.has(f.properties.id));
  ponAlturas(geoEdificios);
  atlas.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const rejilla = {
    filas: orto.filas,
    columnas: orto.columnas,
    tx: orto.tesela_m[0],
    tz: orto.tesela_m[1],
    ancho: terreno.meta['tamaño_x_m'],
    alto: terreno.meta['tamaño_z_m'],
  };
  const edificios = creaEdificios(geoEdificios, aspecto, atlas, rejilla, {
    tejadosSinLuz: ajustes.tejadosSinLuz, tejados,
    distanciaDetalle: CALIDAD.distanciaEdificiosDetalle, celdaM: CALIDAD.celdaEdificios, proyectaSombras: CALIDAD.sombrasEdificios,
  });

  const raiz = new THREE.Group();
  raiz.name = 'mundo';
  raiz.add(modelo.raiz, edificios.grupo);
  raiz.updateMatrixWorld(true);
  return { raiz, terreno, mallasTerreno: modelo.terreno, cortesCanal, edificios, geoEdificios, rejilla };
}
