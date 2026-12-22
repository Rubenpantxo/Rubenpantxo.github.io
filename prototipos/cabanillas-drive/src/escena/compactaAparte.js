// Proceso aparte de compacta.js: lee los píxeles de una imagen y los comprime, o empaqueta canales
import { comprimeBC7 } from './bc7.js';

function pixeles(imagen, voltea) {
  const { width, height } = imagen;
  const g = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true });
  if (voltea) { g.translate(0, height); g.scale(1, -1); }
  g.drawImage(imagen, 0, 0);
  imagen.close();
  return g.getImageData(0, 0, width, height).data;
}

self.onmessage = ({ data: { id, imagen, otra, voltea, lineal } }) => {
  try {
    const { width, height } = imagen;
    const datos = pixeles(imagen, voltea);
    if (!otra) {
      const mipmaps = comprimeBC7(datos, width, height, lineal);
      self.postMessage({ id, mipmaps }, mipmaps.map((m) => m.data.buffer));
      return;
    }
    // El rojo de una y el azul de la otra, en una textura de dos canales
    const azul = pixeles(otra, voltea);
    const pareja = new Uint8Array(width * height * 2);
    for (let i = 0; i < width * height; i++) { pareja[i * 2] = datos[i * 4]; pareja[i * 2 + 1] = azul[i * 4 + 2]; }
    self.postMessage({ id, pareja }, [pareja.buffer]);
  } catch (error) {
    self.postMessage({ id, error: String(error?.message ?? error) });
  }
};
