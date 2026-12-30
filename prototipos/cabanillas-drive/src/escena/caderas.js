// Tejados a cuatro aguas que el LiDAR del juego da con hastial: se corta el extremo con el plano de un faldón que
// sube desde el alero de ese lado. Los triángulos que asoman por encima se parten por el corte y bajan al plano
import { sinCierre } from './ladosEdificio.js';

// Edificio: { lado del contorno, pendiente del faldón nuevo (metros que sube por metro) }
export const CADERAS = {
  126: { lado: 4, pendiente: 0.42 },          // Peluquería Isabel: el alero da la vuelta en horizontal (foto de Rubén)
};

export function ponCaderas(tejados, geoEdificios, caderas = CADERAS) {
  const { edificios, detalles } = tejados;
  const vertices = [];
  const indices = [];
  for (const f of geoEdificios.features) {
    const { id } = f.properties;
    const cadera = caderas[id];
    const lidar = edificios[String(id)];
    if (!cadera || !lidar) continue;
    const anillo = sinCierre(f.geometry.coordinates[0]);
    const [x0, z0] = anillo[cadera.lado];
    const [x1, z1] = anillo[(cadera.lado + 1) % anillo.length];
    const largo = Math.hypot(x1 - x0, z1 - z0);
    const [dx, dz] = [(x1 - x0) / largo, (z1 - z0) / largo];
    const [cx, cz] = anillo.reduce(([a, b], [x, z]) => [a + x / anillo.length, b + z / anillo.length], [0, 0]);
    const s = (cx - x0) * -dz + (cz - z0) * dx > 0 ? 1 : -1;      // hacia dentro
    const perfil = lidar.p[0][cadera.lado];
    const [y0, y1] = [perfil[1], perfil.at(-1)];
    const plano = (x, z) => y0 + (((x - x0) * dx + (z - z0) * dz) / largo) * (y1 - y0)
      + s * ((x - x0) * -dz + (z - z0) * dx) * cadera.pendiente;
    perfil.splice(0, perfil.length, 0, y0, 1, y1);

    const ref = lidar.ref;
    for (const parte of ['t', 'a']) {
      const [desde, , desdeIdx, nIdx] = lidar[parte] ?? [0, 0, 0, 0];
      if (!nIdx) continue;
      const base = tejados.vertices.length / 3 + vertices.length / 3;
      const primero = tejados.indices.length + indices.length;
      let n = 0;
      const pon = (p) => { vertices.push(...p.map((v, k) => Math.round((v - ref[k]) * 100))); return n++; };
      const poligono = (ps) => { const v = ps.map(pon); for (let k = 2; k < v.length; k++) indices.push(v[0], v[k - 1], v[k]); };
      for (let k = 0; k < nIdx; k += 3) {
        const p = [0, 1, 2].map((j) => {
          const i = (desde + tejados.indices[desdeIdx + k + j]) * 3;
          return [0, 1, 2].map((c) => ref[c] + tejados.vertices[i + c] / 100);
        });
        const g = p.map(([x, y, z]) => y - plano(x, z));
        const [bajo, alto] = [[], []];
        for (let i = 0; i < 3; i++) {
          const j = (i + 1) % 3;
          if (g[i] <= 0) bajo.push(p[i]);
          if (g[i] >= 0) alto.push(p[i]);
          if (g[i] * g[j] < 0) {
            const t = g[i] / (g[i] - g[j]);
            const q = p[i].map((v, c) => v + t * (p[j][c] - v));
            bajo.push(q); alto.push(q);
          }
        }
        if (bajo.length > 2) poligono(bajo);
        if (alto.length > 2) poligono(alto.map(([x, , z]) => [x, plano(x, z), z]));
      }
      lidar[parte] = [base, n, primero, tejados.indices.length + indices.length - primero];
    }

    // La cumbrera acaba donde la corta el faldón, y de ahí bajan las dos limatesas a las esquinas
    const cumbrera = detalles[String(id)]?.cumbreras?.[0];
    if (cumbrera) {
      const [a, b] = [cumbrera.slice(0, 3), cumbrera.slice(3, 6)];
      const [ga, gb] = [a, b].map(([x, y, z]) => y - plano(x, z));
      const t = ga / (ga - gb);
      const corte = a.map((v, c) => v + t * (b[c] - v));
      const [fin, otro] = ga > 0 ? [corte, b] : [corte, a];
      detalles[String(id)].cumbreras = [[...fin, ...otro], [x0, y0, z0, ...fin], [x1, y1, z1, ...fin]];
    }
  }
  if (!indices.length) return tejados;
  const junta = (Tipo, viejo, nuevo) => { const v = new Tipo(viejo.length + nuevo.length); v.set(viejo); v.set(nuevo, viejo.length); return v; };
  return { ...tejados, vertices: junta(Int16Array, tejados.vertices, vertices), indices: junta(Uint16Array, tejados.indices, indices) };
}
