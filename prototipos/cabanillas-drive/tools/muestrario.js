// Muestrario: una pared por pieza, con el mismo material y la misma geometría que el juego.
import * as THREE from 'three';
import { Chunk, materialFachada, materialSombra } from '../src/escena/edificios.js';
import { creaRecetas } from '../src/escena/recetas.js';

const W = 5; const H = 5.6;
const c = (nombre, cara, extra = {}) => ({ nombre, plantas: 2, muro: 'enfoscado #ece5d6', ...extra, lados: { 0: cara } });
const mat = (nombre, m, zoc) => c(nombre, { muro: m, zocalo: zoc, baja: 'puerta:madera | ventana:blanca+1.1', alta: 'ventana:blanca+1.1 x2' });
const PIEZAS = [
  mat('zócalo rugoso', 'enfoscado #efe9dc', 'rugoso #8a4a35 0.9'), mat('enfoscado áspero', 'rugoso #e6ddc8'),
  mat('zócalo de laja', 'enfoscado #efe9dc', 'laja #9a8468 1'), mat('mampostería encalada', 'encalada #e9e4d8'),
  mat('bloque beige', 'bloque #cbb996'), mat('bloque encalado', 'bloqueEncalado #e6e4de'),
  mat('zócalo de sillares rugosos', 'enfoscado #efe9dc', 'sillarRugoso #b9a37c 1.2'), mat('piedra en hiladas', 'hiladas #cdb78e'),
  mat('ladrillo viejo', 'ladrilloViejo #9a5a3e'), mat('sillares dorados', 'sillar #cda765'), mat('adobe', 'adobe #a98457'),
  mat('paneles oxidados', 'oxido #5a3d2c'), mat('pizarra óxido', 'enfoscado #efe9dc', 'pizarraOxido #5b5f62 1.3'),
  mat('piedra roja, junta blanca', 'piedraJuntaBlanca #8f4634'), mat('piedra gris, junta blanca', 'placasJuntaBlanca #7f8486'),
  mat('ladrillo largo rosa', 'ladrilloLargo #d79a86', 'ladrilloVertical #a4553c 0.6'),
  c('medallón en el hastial', { baja: 'ventana:blanca+1.1 x2', adornos: [{ tipo: 'medallon', y: 3.6, color: 'blanca' }] }, { plantas: 1, muro: 'enfoscado #e8d6a8', zocalo: 'rugoso #a85f45 0.8' }),
  c('franja vertical', { muro: 'ladrillo #b5633f', franja: 'enfoscado #e9dfc8', baja: 'ventana:blanca+1.2 x2', alta: 'ventana:blanca+1.2 x2' }),
  c('peto escalonado', { muro: 'bloqueEncalado #e6e4de', remate: 'escalonado 1', baja: 'garaje:gris+2.6+chapa' }, { plantas: 1 }),
  c('peto con almenas', { remate: 'almenas 0.7', baja: 'puerta:verde | garaje:blanca+2.4', alta: 'ventana:marron+cerco=blanca x2' }),
  c('balaustrada de piedra', { baja: 'garaje:blanca+2.4', alta: 'ventana:marron+1.4', cuerpos: [{ y: [2.8, 5.5], fondo: 1, baranda: 'balaustrada blanca' }] }),
  c('arco rebajado y medio punto', { baja: 'garaje:marron+2.4*2.5+vertical+arco=1.2 | puerta:madera+1+arco=0.5', alta: 'ventana:blanca+2.4*1.4+hojas=4+arco=0.3' }),
  c('recercado moldurado', { muro: 'ladrillo #a4694a', baja: 'puerta:madera+cerco=blanca+moldura | ventana:blanca+cerco=blanca+moldura', alta: 'ventana:marron+cerco=blanca+moldura x2' }),
  c('cornisa dentada', { muro: 'enfoscado #dfb9a6', baja: 'puerta:madera | ventana:blanca+cerco=roja', alta: 'ventana:blanca+cerco=roja x2', adornos: [{ tipo: 'dentada', color: 'blanca' }] }),
  c('contraventana corredera', { baja: 'garaje:gris+2.4', alta: 'ventana:blanca+1.6+contra=blanca | ventana:blanca+1.3+contra=grisOscuro' }),
  c('esquinas de sillar', { esquinas: '#9a9c9b', baja: 'puerta:madera+arco=0.5+cerco=gris', alta: 'ventana:marron x2' }),
  c('ménsula curva', { muro: 'ladrillo #c08a6d', baja: 'puerta:madera+1', alta: 'balcon:blanca+1.3+mensula' }),
  c('celosía de ladrillo', { muro: 'ladrillo #cf9a80', baja: 'garaje:marron+2.4', adornos: [{ tipo: 'celosia', y: 3.4, ancho: 2.4, alto: 1.3 }] }),
  c('reja de cuadrícula', { baja: 'ventana:blanca+1.3+cuadricula | puerta:marron', alta: 'balcon:blanca+baranda=cuadricula-negra x2' }),
  c('celosía cerámica y lamas', { baja: 'garaje:gris+2.4', cuerpos: [{ y: [2.8, 5.5], fondo: 1, a: 0.5, baranda: 'celosia naranja' }, { y: [2.8, 5.5], fondo: 1, de: 0.5, baranda: 'lamas madera' }] }),
  c('planta trepadora', { baja: 'puerta:madera | ventana:blanca', alta: 'ventana:blanca', adornos: [{ tipo: 'hiedra', x: 0.75, y: 0, ancho: 2.6, alto: 5 }] }),
  c('escalera exterior y alero', { muro: 'ladrillo #d8bf95', corte: 1.6, muroBaja: 'piedraIrregular #dcd6c8', alero: 'madera 0.6', alta: 'puerta:madera | ventana:blanca', escaleras: [{ de: 0.35, a: 0.95, alto: 1.5, sube: 'izquierda', fondo: 0.9 }] }),
];
const q = new URLSearchParams(location.search);
const [col, fil] = [4, 2];
const pag = Number(q.get('pagina') ?? 0);
const lista = PIEZAS.slice(pag * 8, pag * 8 + 8);
const casas = Object.fromEntries(lista.map((p, i) => [i, p]));
const { textura, porCasa } = creaRecetas(casas, lista.map((_, i) => ({ id: i, lados: [{ largo: W, alto: H, fondo: 8 }] })), {});
const chunk = new Chunk();
lista.forEach((p, i) => {
  const x = (i % col) * (W + 0.6); const y = (fil - 1 - Math.floor(i / col)) * (H + 1.3);
  const r = porCasa.get(i)[0];
  const color = new THREE.Color('#fff');
  const a = [x + W, 0]; const b = [x, 0];
  if (q.get('movil')) {
    chunk.muro(a, b, y, H, color, [2, 40.5], [4 * r.fila, 0, 0, 0]);
    if (r.pared.remate) chunk.remate(a, b, y, H, color, [2, 40.5], [4 * r.fila, 0, 0, 0], r.pared.remate);
  } else chunk.muroReceta(a, b, y, null, H, color, [2, 40.5], [4 * r.fila + 2, 0, 0, 0], r.pared);
});
const { geometria, triangulos } = chunk.geometria();
const escena = new THREE.Scene();
escena.background = new THREE.Color('#8fb0cc');
const malla = new THREE.Mesh(geometria, [materialFachada(textura), new THREE.MeshBasicMaterial()]);
malla.castShadow = malla.receiveShadow = true;
malla.customDepthMaterial = materialSombra();
escena.add(malla, new THREE.HemisphereLight('#dfeaf5', '#8a7f70', 1.5));
const sol = new THREE.DirectionalLight('#fff1dc', 3.2);
sol.position.set(26, 24, 24); sol.target.position.set(10, 5, 0); sol.castShadow = true;
Object.assign(sol.shadow.camera, { left: -18, right: 18, top: 14, bottom: -14 }); sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.001; sol.shadow.normalBias = 0.03;
escena.add(sol, sol.target);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1560, 1000); renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.append(renderer.domElement);
const cam = new THREE.PerspectiveCamera(30, 1.56, 0.1, 100);
cam.position.set(13, 8, 29); cam.lookAt(10.9, 6.7, 0);
renderer.render(escena, cam);
window.listo = { triangulos, nombres: lista.map((p) => p.nombre), errores: renderer.info.programs.map((p) => p.diagnostics?.fragmentShader?.log).filter(Boolean) };
