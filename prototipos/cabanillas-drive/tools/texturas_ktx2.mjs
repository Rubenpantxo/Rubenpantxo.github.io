// Texturas comprimidas para móvil (calidad «bajo»): KTX2, que la gráfica lee sin descomprimir y ocupa
// de 4 a 8 veces menos memoria que un JPG o WebP. Color en ETC1S; mapas de normales en UASTC. La
// ortofoto del suelo también en UASTC, aunque pese más de descargar: en ETC1S el asfalto sale con
// manchas verdes y rosas.
// Genera, a partir de las versiones normales:
// - cabanillas_bajo.glb: su ortofoto, sacada de cabanillas.glb (se cambia en el mismo archivo).
// - tejados_bajo.ktx2 y horizonte/horizonte_bajo.ktx2.
// - arboles/arboles_bajo.glb, personas/*_bajo.glb y coches/*_bajo.glb, con texturas de 512 px como mucho,
//   apuntadas como «archivo_bajo» en personas.json y coches.json.
// Lo llaman los scripts que hacen cada recurso; se puede repetir.
// Uso: npm run ktx2 [-- terreno tejados horizonte arboles personas coches]
// Necesita KTX-Software 4.4 o posterior (https://github.com/KhronosGroup/KTX-Software/releases); si «ktx»
// no está en el PATH ni en su carpeta normal, se indica en la variable de entorno KTX.
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRTextureBasisu } from '@gltf-transform/extensions';
import { listTextureSlots } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';

const LADO_MAX = 512;          // modelos: igual que CALIDAD.bajo.texturaMax
const LADO_ORTO = 768;         // cada una de las 16 teselas del suelo
const A_LA_VEZ = 4;
const REPITE = 10497;          // glTF: sampler REPEAT

const raiz = resolve(import.meta.dirname, '..');
const config = JSON.parse(readFileSync(join(raiz, 'config.json'), 'utf8'));
const assets = join(raiz, config.assets_dir ?? 'public/assets');
const ejecuta = promisify(execFile);
const kb = (ruta) => `${(statSync(ruta).size / 1024).toFixed(0)} KB`;

function buscaKtx() {
  for (const ruta of [process.env.KTX, 'ktx', 'C:/Program Files/KTX-Software/bin/ktx.exe'].filter(Boolean)) {
    try { execFileSync(ruta, ['--version'], { stdio: 'pipe' }); return ruta; } catch { /* la siguiente */ }
  }
  throw new Error('Falta KTX-Software (programa «ktx»): https://github.com/KhronosGroup/KTX-Software/releases');
}

const multiplo4 = (v) => Math.max(4, Math.round(v / 4) * 4);

// Imagen (archivo o bytes) → bytes KTX2 con mipmaps
async function aKtx2(imagen, { lado, normal = false, fina = false, repite = false, voltea = false }) {
  const { width, height } = await sharp(imagen).metadata();
  const f = Math.min(1, lado / Math.max(width, height));
  let lienzo = sharp(imagen).resize(multiplo4(width * f), multiplo4(height * f), { fit: 'fill' });
  if (voltea) lienzo = lienzo.flip();
  const { hasAlpha } = await sharp(imagen).metadata();
  const alfa = !normal && hasAlpha && !(await sharp(imagen).stats()).isOpaque;
  lienzo = alfa ? lienzo.ensureAlpha() : lienzo.removeAlpha();
  const carpeta = mkdtempSync(join(tmpdir(), 'ktx2-'));
  try {
    const entrada = join(carpeta, 'e.png');
    const salida = join(carpeta, 's.ktx2');
    await lienzo.toColourspace('srgb').png({ compressionLevel: 1 }).toFile(entrada);
    await ejecuta(buscaKtx.ruta ??= buscaKtx(), ['create', '--generate-mipmap', '--mipmap-wrap', repite ? 'wrap' : 'clamp', '--threads', '2',
      ...(normal
        ? ['--format', 'R8G8B8_UNORM', '--assign-tf', 'linear', '--encode', 'uastc', '--uastc-quality', '2', '--zstd', '18']
        : fina ? ['--format', 'R8G8B8_SRGB', '--assign-tf', 'srgb', '--encode', 'uastc', '--uastc-quality', '2',
          '--uastc-rdo', '--uastc-rdo-l', '5', '--uastc-rdo-d', '32768', '--zstd', '20'] : ['--format', alfa ? 'R8G8B8A8_SRGB' : 'R8G8B8_SRGB', '--assign-tf', 'srgb', '--encode', 'basis-lz', '--clevel', '4', '--qlevel', '255']),
      entrada, salida]);
    return readFileSync(salida);
  } finally {
    rmSync(carpeta, { recursive: true, force: true });
  }
}

async function porTandas(lista, hace) {
  const cola = [...lista];
  await Promise.all(Array.from({ length: A_LA_VEZ }, async () => { while (cola.length) await hace(cola.shift()); }));
}

let io = null;
async function preparaIo() {
  if (io) return io;
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
  io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  return io;
}

// Cambia las texturas de un GLB. «original»: nombre → imagen de partida (si no, la que lleva)
async function convierteGlb(entrada, salida, { lado, original = null, fina = false }) {
  const documento = await (await preparaIo()).read(entrada);
  const texturas = documento.getRoot().listTextures();
  if (!texturas.length) return false;
  const repiten = new Set();
  for (const m of documento.getRoot().listMaterials()) {
    for (const [t, i] of [[m.getBaseColorTexture(), m.getBaseColorTextureInfo()], [m.getNormalTexture(), m.getNormalTextureInfo()]]) {
      if (t && i?.getWrapS() === REPITE) repiten.add(t);
    }
  }
  await porTandas(texturas, async (t) => {
    const partida = original ? original.get(t.getName()) : t.getImage();
    if (!partida) throw new Error(`${entrada}: no está la imagen original de ${t.getName()}`);
    if (!original && t.getMimeType() === 'image/ktx2') return;
    const normal = listTextureSlots(t).includes('normalTexture');
    t.setImage(await aKtx2(partida, { lado, normal, fina, repite: !original && repiten.has(t) })).setMimeType('image/ktx2');
    if (t.getURI()) t.setURI(t.getURI().replace(/\.\w+$/, '.ktx2'));
  });
  for (const e of documento.getRoot().listExtensionsUsed()) if (e.extensionName === 'EXT_texture_webp') e.dispose();
  documento.createExtension(KHRTextureBasisu).setRequired(true);
  await io.write(salida, documento);
  return true;
}

// Modelos apuntados en un manifiesto: hace «_bajo» de los que tienen texturas
async function modelos(carpeta, archivoManifiesto, lista) {
  const ruta = join(assets, carpeta, archivoManifiesto);
  const manifiesto = JSON.parse(readFileSync(ruta, 'utf8'));
  let hechos = 0;
  let bytes = 0;
  for (const info of lista(manifiesto)) {
    const bajo = info.archivo.replace('.glb', '_bajo.glb');
    // Un «_bajo» sin texturas es otro modelo más ligero (tools/coches_movil.mjs): no se toca
    if (!(await convierteGlb(join(assets, carpeta, info.archivo), join(assets, carpeta, bajo), { lado: LADO_MAX }))) continue;
    info.archivo_bajo = bajo;
    hechos++;
    bytes += statSync(join(assets, carpeta, bajo)).size;
  }
  writeFileSync(ruta, JSON.stringify(manifiesto, null, 1));
  console.log(`${carpeta}: ${hechos} modelos con texturas KTX2 (${(bytes / 1024).toFixed(0)} KB)`);
}

const TAREAS = {
  async terreno() {
    const normal = await (await preparaIo()).read(join(assets, 'cabanillas.glb'));
    const original = new Map(normal.getRoot().listTextures().map((t) => [t.getName(), t.getImage()]));
    const archivo = join(assets, 'cabanillas_bajo.glb');
    await convierteGlb(archivo, archivo, { lado: LADO_ORTO, original, fina: true });
    console.log(`cabanillas_bajo.glb con ortofoto KTX2: ${kb(archivo)}`);
  },
  // Sueltas: del revés, porque una textura comprimida no se puede voltear al subirla a la gráfica
  async tejados() {
    const salida = join(assets, 'tejados_bajo.ktx2');
    writeFileSync(salida, await aKtx2(join(assets, 'tejados.jpg'), { lado: 2048, voltea: true }));
    console.log(`tejados_bajo.ktx2: ${kb(salida)}`);
  },
  async horizonte() {
    const entrada = join(assets, 'horizonte', 'horizonte.jpg');
    if (!existsSync(entrada)) return;
    const salida = join(assets, 'horizonte', 'horizonte_bajo.ktx2');
    writeFileSync(salida, await aKtx2(entrada, { lado: 1024, voltea: true }));
    console.log(`horizonte_bajo.ktx2: ${kb(salida)}`);
  },
  async arboles() {
    const salida = join(assets, 'arboles', 'arboles_bajo.glb');
    await convierteGlb(join(assets, 'arboles', 'arboles.glb'), salida, { lado: LADO_MAX });
    console.log(`arboles_bajo.glb: ${kb(salida)}`);
  },
  personas: () => modelos('personas', 'personas.json', (m) => m.personas),
  coches: () => modelos('coches', 'coches.json', (m) => Object.values(m)),
};

export async function texturasKtx2(...cuales) {
  for (const c of cuales) await TAREAS[c]();
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pedidas = process.argv.slice(2);
  const mal = pedidas.filter((c) => !TAREAS[c]);
  if (mal.length) { console.error(`No existe: ${mal.join(', ')}. Hay: ${Object.keys(TAREAS).join(', ')}`); process.exit(1); }
  await texturasKtx2(...(pedidas.length ? pedidas : Object.keys(TAREAS)));
}
