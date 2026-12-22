// Utilidades de geometría compartidas.
import * as THREE from 'three';

// meshopt guarda posiciones cuantizadas (enteros normalizados) y la escala en el nodo: copia
// en coma flotante con la matriz aplicada (y así se pueden unir geometrías de distinto origen)
export function geometriaFlotante(geometria, matriz, atributos = null) {
  const g = new THREE.BufferGeometry();
  for (const [nombre, attr] of Object.entries(geometria.attributes)) {
    if (atributos && !atributos.includes(nombre)) continue;
    const datos = new Float32Array(attr.count * attr.itemSize);
    for (let i = 0; i < attr.count; i++) {
      for (let k = 0; k < attr.itemSize; k++) datos[i * attr.itemSize + k] = attr.getComponent(i, k);
    }
    g.setAttribute(nombre, new THREE.BufferAttribute(datos, attr.itemSize));
  }
  if (geometria.index) g.setIndex(new THREE.BufferAttribute(Uint32Array.from(geometria.index.array), 1));
  if (matriz) g.applyMatrix4(matriz);
  g.computeBoundingSphere();
  return g;
}
