// Cristales de los vehículos
const TRANSMISION_MIN = 0.1;   // por debajo, el cristal se ve igual opaco

// Cristal con «transmission»: three vuelve a dibujar toda la escena opaca para verla a través de él, así
// que pasa a transparencia normal. Lo que deja pasar es transmisión × (1 − metal) × claridad del color;
// los cristales oscuros, metálicos o de color vivo (pilotos) no dejan pasar casi nada y quedan opacos
// Los de dos caras, además, en una sola pasada: three los dibujaba dos veces
export function sinTransmision(raiz) {
  raiz.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [o.material].flat()) {
      if (m.transparent) m.forceSinglePass = true;
      if (!(m.transmission > 0)) continue;
      const pasa = m.transmission * (1 - m.metalness) * Math.min(m.color.r, m.color.g, m.color.b);
      m.transmission = 0;
      if (pasa >= TRANSMISION_MIN) {
        m.transparent = true;
        m.forceSinglePass = true;
        m.opacity = 1 - pasa;
        m.depthWrite = false;
      }
      m.needsUpdate = true;
    }
  });
}
