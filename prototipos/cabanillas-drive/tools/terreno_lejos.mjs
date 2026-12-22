// Añade a cabanillas_bajo.glb la versión lejana del terreno: por cada malla terreno_*, un índice
// con muchos menos triángulos (error ≤ 0,25 m) sobre los MISMOS vértices, con los bordes fijos para
// que no se abran grietas. El juego lo usa cuando el trozo queda lejos (src/escena/celdas.js).
// Se puede repetir: quita antes la que hubiera. Uso: node tools/terreno_lejos.mjs
import { statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const ERROR_M = 0.25;
const PREFIJO = 'lejos_';

export async function agregaTerrenoLejos(archivo) {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  const documento = await io.read(archivo);
  const raiz = documento.getRoot();
  for (const nodo of raiz.listNodes().filter((n) => n.getName().startsWith(PREFIJO))) {
    const malla = nodo.getMesh();
    for (const p of malla.listPrimitives()) { p.getIndices().dispose(); p.dispose(); }
    malla.dispose();
    nodo.dispose();
  }
  let antes = 0;
  let despues = 0;
  for (const nodo of raiz.listNodes()) {
    const malla = nodo.getMesh();
    if (!malla || !(nodo.getName().startsWith('terreno_') || malla.getName().startsWith('terreno_'))) continue;
    const [primitiva] = malla.listPrimitives();
    const posicion = primitiva.getAttribute('POSITION');
    // Posiciones en metros (las del archivo van cuantizadas y la escala está en el nodo)
    const escala = nodo.getWorldScale();
    const puntos = new Float32Array(posicion.getCount() * 3);
    const v = [];
    for (let i = 0; i < posicion.getCount(); i++) {
      posicion.getElement(i, v);
      for (let k = 0; k < 3; k++) puntos[i * 3 + k] = v[k] * escala[k];
    }
    const indice = Uint32Array.from(primitiva.getIndices().getArray());
    const [ligero] = MeshoptSimplifier.simplify(indice, puntos, 3, 0, ERROR_M / MeshoptSimplifier.getScale(puntos, 3), ['LockBorder']);
    antes += indice.length / 3;
    despues += ligero.length / 3;
    const acceso = documento.createAccessor().setType('SCALAR').setBuffer(primitiva.getIndices().getBuffer())
      .setArray(posicion.getCount() > 65535 ? ligero : Uint16Array.from(ligero));
    const lejana = documento.createPrimitive().setIndices(acceso).setMaterial(primitiva.getMaterial());
    for (const s of primitiva.listSemantics()) lejana.setAttribute(s, primitiva.getAttribute(s));
    const nombre = `${PREFIJO}${nodo.getName() || malla.getName()}`;
    const copia = documento.createNode(nombre).setMesh(documento.createMesh(nombre).addPrimitive(lejana)).setMatrix(nodo.getMatrix());
    const padre = nodo.getParentNode();
    if (padre) padre.addChild(copia); else raiz.listScenes()[0].addChild(copia);
  }
  await io.write(archivo, documento);
  console.log(`${archivo}: terreno lejano ${antes} → ${despues} triángulos (${(statSync(archivo).size / 1e6).toFixed(1)} MB)`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await agregaTerrenoLejos(resolve(process.argv[2] ?? join(import.meta.dirname, '..', 'public/assets/cabanillas_bajo.glb')));
}
