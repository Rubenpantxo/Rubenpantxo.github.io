export function sinCierre(anillo) {
  const a = anillo.slice();
  const [x0, z0] = a[0];
  const [x1, z1] = a[a.length - 1];
  if (x0 === x1 && z0 === z1) a.pop();
  return a;
}

// Largo, altura del alero y fondo que hay detrás de cada lado del contorno: lo que necesita recetas.js para colocar los huecos.
// La altura es la que más se repite en el perfil (mediana por metros): un pico del LiDAR no cuenta
export function ladosDe(f, tejados) {
  const perfiles = tejados?.edificios[String(f.properties.id)]?.p?.[0];
  const anillo = sinCierre(f.geometry.coordinates[0]);
  return anillo.map(([x0, z0], i) => {
    const [x1, z1] = anillo[(i + 1) % anillo.length];
    const tramos = [];
    const p = perfiles?.[i] ?? [];
    for (let k = 0; k + 3 < p.length; k += 2) tramos.push([Math.min(p[k + 1], p[k + 3]) - f.properties.base_y, p[k + 2] - p[k]]);
    tramos.sort((a, b) => a[0] - b[0]);
    const mitad = tramos.reduce((s, t) => s + t[1], 0) / 2;
    let suma = 0;
    const alto = tramos.find((t) => (suma += t[1]) >= mitad)?.[0] ?? f.properties.height;
    return { largo: Math.hypot(x1 - x0, z1 - z0), alto, fondo: fondoTras(anillo, i) };
  });
}

// Metros desde un lado hacia dentro hasta la siguiente pared del mismo edificio (el sitio más justo)
function fondoTras(anillo, i) {
  const [x0, z0] = anillo[i];
  const [x1, z1] = anillo[(i + 1) % anillo.length];
  const largo = Math.hypot(x1 - x0, z1 - z0) || 1;
  const [dx, dz] = [-(z1 - z0) / largo, (x1 - x0) / largo];
  let menor = 20;
  for (const t of [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95]) {
    const [px, pz] = [x0 + t * (x1 - x0), z0 + t * (z1 - z0)];
    anillo.forEach(([ax, az], k) => {
      if (k === i) return;
      const [bx, bz] = anillo[(k + 1) % anillo.length];
      const det = dx * (az - bz) - dz * (ax - bx);
      if (Math.abs(det) < 1e-9) return;
      const s = ((ax - px) * (az - bz) - (az - pz) * (ax - bx)) / det;
      const u = (dx * (az - pz) - dz * (ax - px)) / det;
      if (s > 0.05 && u >= 0 && u <= 1) menor = Math.min(menor, s);
    });
  }
  return menor;
}
