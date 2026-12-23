import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Archivos de public/assets que solo usa el pipeline (Blender) y no hacen falta en la web:
// las teselas de ortofoto (el GLB ya lleva su copia) y las alturas en Float32 (el juego lee
// terrain.u16 de tools/variantes_movil.mjs). Y los JPG de móvil, que ahora van en KTX2.
const SOLO_PIPELINE = ['assets/orto/orto_*.jpg', 'assets/terrain/terrain.f32', 'assets/tejados_bajo.jpg', 'assets/horizonte/horizonte_bajo.jpg'];

function quitaSoloPipeline() {
  let salida = 'dist';
  return {
    name: 'quita-solo-pipeline',
    apply: 'build',
    configResolved(config) { salida = resolve(config.root, config.build.outDir); },
    async closeBundle() {
      const { globSync } = await import('node:fs');
      for (const patron of SOLO_PIPELINE) {
        for (const archivo of globSync(patron, { cwd: salida })) rmSync(resolve(salida, archivo));
      }
    },
  };
}

// Binarios grandes que se publican también comprimidos (src/datos/binarioComprimido.js): ruta en
// dist y tamaño de cada valor en bytes. Se reordenan los bytes por posición y se comprimen con gzip.
const BINARIOS_COMPRIMIDOS = [
  ['assets/terrain/terrain.u16', 2],
  ['assets/tejados.bin', 2],
  ['assets/horizonte/horizonte.f32', 4],
  ['assets/osm/aceras_malla.bin', 2],
];

function reordenaBytes(bytes, tamano) {
  const n = Math.floor(bytes.length / tamano);
  const salida = Buffer.alloc(bytes.length);
  for (let b = 0; b < tamano; b++) for (let i = 0; i < n; i++) salida[b * n + i] = bytes[i * tamano + b];
  bytes.copy(salida, n * tamano, n * tamano);
  return salida;
}

function comprimeBinarios() {
  let salida = 'dist';
  return {
    name: 'comprime-binarios',
    apply: 'build',
    configResolved(config) { salida = resolve(config.root, config.build.outDir); },
    closeBundle() {
      for (const [ruta, tamano] of BINARIOS_COMPRIMIDOS) {
        const archivo = resolve(salida, ruta);
        if (!existsSync(archivo)) continue;
        const original = readFileSync(archivo);
        const comprimido = gzipSync(reordenaBytes(original, tamano), { level: 9 });
        writeFileSync(`${archivo}.shz`, comprimido);
        console.log(`${ruta}: ${(original.length / 1048576).toFixed(1)} MB → ${(comprimido.length / 1048576).toFixed(1)} MB (.shz)`);
      }
    },
  };
}

// Rutas relativas para poder copiar dist/ a cualquier subcarpeta de GitHub Pages.
// «npm run dev -- --host» publica el servidor en la red local para probar en el móvil.
// Rapier (1,9 MB de WebAssembly en base64) y las librerías van en archivos aparte: no cambian al
// volver a publicar, así que el navegador los reaprovecha y el repo del sitio no los duplica.
export default defineConfig({
  base: './',
  server: { port: 5173 },
  plugins: [quitaSoloPipeline(), comprimeBinarios()],
  build: {
    chunkSizeWarningLimit: 2500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('@dimforge/rapier3d')) return 'rapier';
          if (id.includes('node_modules/stats-gl')) return 'telemetria';   // solo se descarga con ?debug=1
          if (id.includes('node_modules')) return 'librerias';
        },
      },
    },
  },
});
