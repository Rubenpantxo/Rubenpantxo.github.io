// Versión para móvil del coche del jugador (landcruiser_bajo.glb): sin el interior (el juego
// pone uno sencillo, src/escena/acabados.js), y con frenos, bajos y neumáticos más simples. La carrocería y los
// emblemas quedan igual: se ven de cerca todo el rato. Apunta «archivo_bajo» en coches.json.
// Se puede repetir. Uso: node tools/coches_movil.mjs (lo llama también optimiza_coches.mjs)
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize, prune, quantize, reorder, simplifyPrimitive, weldPrimitive } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

// Por coche: materiales que se quitan y parte de triángulos que conserva cada material
const COCHES = {
  landcruiser: {
    quita: /Interior/,
    conserva: { BrakeCaliper: 0.12, BlackMatt: 0.4, Tire: 0.6, RedChrome: 0.5, 'cristal.001': 0.7 },
  },
};

export async function cochesMovil(carpeta) {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  const rutaManifiesto = join(carpeta, 'coches.json');
  const manifiesto = JSON.parse(readFileSync(rutaManifiesto, 'utf8'));
  for (const [id, { quita, conserva }] of Object.entries(COCHES)) {
    const documento = await io.read(join(carpeta, manifiesto[id].archivo));
    await documento.transform(dequantize());
    let antes = 0;
    let despues = 0;
    for (const malla of documento.getRoot().listMeshes()) {
      for (const p of malla.listPrimitives()) {
        const material = p.getMaterial()?.getName() ?? '';
        antes += p.getIndices().getCount() / 3;
        if (quita.test(material)) { malla.removePrimitive(p); continue; }
        if (conserva[material]) {
          weldPrimitive(p);
          simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: conserva[material], error: 0.01, lockBorder: false });
        }
        despues += p.getIndices().getCount() / 3;
      }
    }
    for (const n of documento.getRoot().listNodes()) if (n.getMesh() && !n.getMesh().listPrimitives().length) n.setMesh(null);
    await documento.transform(prune({ keepLeaves: true }), reorder({ encoder: MeshoptEncoder }), quantize());
    manifiesto[id].archivo_bajo = `${id}_bajo.glb`;
    manifiesto[id].triangulos_bajo = despues;
    const salida = join(carpeta, manifiesto[id].archivo_bajo);
    await io.write(salida, documento);
    console.log(`${manifiesto[id].archivo_bajo}: ${antes} → ${despues} triángulos, ${(statSync(salida).size / 1024).toFixed(0)} KB`);
  }
  writeFileSync(rutaManifiesto, JSON.stringify(manifiesto, null, 1));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await cochesMovil(resolve(process.argv[2] ?? join(import.meta.dirname, '..', 'public/assets/coches')));
}
