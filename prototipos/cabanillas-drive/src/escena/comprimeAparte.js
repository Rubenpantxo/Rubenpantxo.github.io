// Proceso aparte que comprime las texturas pintadas al cargar (capas.js, capasPintadas)
import { comprimeCapas } from './comprime.js';

self.onmessage = ({ data: { datos, lado, formato } }) => {
  const mipmaps = comprimeCapas(datos, lado, formato);
  self.postMessage(mipmaps, mipmaps.map((m) => m.data.buffer));
};
