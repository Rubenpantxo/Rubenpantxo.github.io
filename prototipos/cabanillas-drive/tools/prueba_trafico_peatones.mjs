// Comprueba el movimiento del tráfico y de los peatones: simula varios minutos (sin dibujar, a paso fijo) en
// varios sitios del pueblo, con el coche del jugador quieto, y además parado encima de un paso de cebra y en
// medio de un carril. Falla si:
//   coches   saltan, se mueven de lado, giran en el sitio, aparecen o desaparecen a la vista, se montan unos
//            en otros o se quedan parados sin remedio
//   peatones pisan la calzada fuera de un paso de cebra (salvo para rodear un coche), se meten uno en otro o en
//            un coche, o se quedan atascados
// Hace falta el servidor de desarrollo (npm run dev) y Playwright.
// Uso: node tools/prueba_trafico_peatones.mjs [calidad] [segundos por sitio] [solo: Centro, Plaza, Sur o cebra]
import { createRequire } from 'node:module';
import { sinDibujar } from './sin_dibujar.mjs';
const requiere = createRequire(process.env.PLAYWRIGHT_RAIZ ? `${process.env.PLAYWRIGHT_RAIZ}/` : import.meta.url);
const { chromium } = requiere('playwright');
const [, , calidad = 'alto', segundos = '150', solo = ''] = process.argv;
const args = process.env.GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist']
  : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const b = await chromium.launch({ channel: process.env.CANAL, args });
let fallos = 0;
const comprueba = (ok, texto) => { console.log(`  ${ok ? 'bien ' : 'FALLO'}  ${texto}`); if (!ok) fallos++; };
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
p.on('pageerror', (e) => comprueba(false, `error en la página: ${e.message}`));
// Siempre los mismos coches y la misma gente, para que un fallo se pueda repetir (SEMILLA=n para otros)
await p.addInitScript((semilla) => {
  let n = semilla;
  Math.random = () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}, Number(process.env.SEMILLA ?? 1));
await p.goto(`http://localhost:${process.env.PUERTO ?? '5173'}/?salto=0&personaje=0&calidad=${calidad}&hora=dia`);
await p.waitForFunction(() => window.__juego && !document.getElementById('jugar').hidden, null, { timeout: 300000 });
await p.evaluate(sinDibujar);

async function simula(titulo, opciones) {
  const m = await p.evaluate(async ({ segundos, sitio, encima, camaraRumbo, visible }) => {
    const j = window.__juego;
    const { trafico, peatones } = j;
    const marcas = await fetch('assets/osm/marcas.json').then((r) => r.json());
    const aparcados = j.cochesAparcados.colocados;
    let jugador = { x: sitio[0], y: 0, z: sitio[1] };
    // Coche del jugador: en el sitio, encima de la cebra más cercana, o en el carril más cercano
    let caja = { x: 1e4, z: 1e4, fx: 0, fz: 1, velocidad: 0, largo: 4.95, ancho: 2.3 };
    if (encima === 'cebra') {
      const c = marcas.pasos.slice().sort((a, b) => Math.hypot(a.x - sitio[0], a.z - sitio[1]) - Math.hypot(b.x - sitio[0], b.z - sitio[1]))[0];
      caja = { ...caja, x: c.x + c.dx * 1.4, z: c.z + c.dz * 1.4, fx: -c.dz, fz: c.dx };
      jugador = { x: caja.x, y: 0, z: caja.z };
    } else if (encima) caja = { ...caja, x: encima[0], z: encima[1], fx: Math.sin(encima[2]), fz: Math.cos(encima[2]) };
    const camara = { position: { x: jugador.x - Math.sin(camaraRumbo) * 7, y: 3, z: jugador.z - Math.cos(camaraRumbo) * 7 },
      getWorldDirection: (v) => v.set(Math.sin(camaraRumbo), -0.1, Math.cos(camaraRumbo)) };
    const aLaVista = (x, z, m) => { const dx = x - camara.position.x; const dz = z - camara.position.z; const d = Math.hypot(dx, dz);
      return d < m && (dx * Math.sin(camaraRumbo) + dz * Math.cos(camaraRumbo)) / d > 0.6; };
    const dentroDe = (c, x, z, g) => Math.abs((x - c.x) * c.fx + (z - c.z) * c.fz) < c.largo / 2 + g && Math.abs((x - c.x) * c.fz - (z - c.z) * c.fx) < Math.min(c.ancho, 2) / 2 + g;
    const enCebra = (x, z) => marcas.pasos.some((c) => Math.abs((x - c.x) * c.dx + (z - c.z) * c.dz) < c.largo / 2 + 0.8 && Math.abs(-(x - c.x) * c.dz + (z - c.z) * c.dx) < 2.2);
    const m = { coches: 0, saltos: 0, deLado: 0, enElSitio: 0, vistaCoches: 0, montados: 0, enAparcados: 0, paradoMax: 0, km: 0,
      gente: 0, fuera: 0, encimados: 0, enCoche: 0, atascos: 0, saltosGente: 0, vistaGente: 0, cruces: 0, esperas: 0, rodeos: 0, medias: 0, quietos: 0, direccionMax: 0 };
    const previo = new Map();
    const dt = 1 / 30;
    trafico.retira();
    for (const a of trafico.agentes) a.listo = false;
    for (const a of peatones.agentes) a.activo = false;
    const calienta = 3 / dt;
    // Con el coche encima de la cebra, cada 20 s sale alguien a cruzarla
    const deEsta = encima === 'cebra' ? peatones.red.aristas.filter((e) => e.paso && Math.hypot(e.paso.x - caja.x, e.paso.z - caja.z) < 2)[0] : null;
    m.puestos = 0;
    m.llegan = 0;
    let puesto = null;
    for (let f = 0; f < segundos / dt; f++) {
      if (deEsta && f % 600 === 100) {
        puesto = peatones.agentes[1];
        const alReves = (m.puestos++ % 2) === 1;
        const [de, a] = alReves ? [deEsta.b, deEsta.a] : [deEsta.a, deEsta.b];
        Object.assign(puesto, { activo: true, tramo: deEsta, hacia: a, siguiente: a.aristas.find((e) => e !== deEsta), parado: 0, espera: null, rodeo: null, atasco: 0 });
        puesto.pos.set(de.x, de.z);
        previo.delete(puesto);
      }
      if (puesto && puesto.tramo !== deEsta) { m.llegan++; puesto = null; }
      trafico.actualiza(dt, { jugador, camara, vehiculos: [caja], gente: peatones.enCalzada(), ocupados: peatones.pasosOcupados });
      peatones.actualiza(dt, { jugador, camara, coches: [caja, ...trafico.vehiculos()] });
      const vale = f > calienta;
      for (const a of trafico.agentes) {
        const o = previo.get(a);
        if (vale && o && o.listo !== a.listo && aLaVista(o.listo ? o.x : a.pos.x, o.listo ? o.z : a.pos.z, 250)) m.vistaCoches++;
        if (vale && o?.listo && a.listo) {
          m.coches++;
          const dx = a.pos.x - o.x; const dz = a.pos.z - o.z; const d = Math.hypot(dx, dz);
          if (d > 2) { if (aLaVista(o.x, o.z, 250) || aLaVista(a.pos.x, a.pos.z, 250)) m.vistaCoches++; } else {
            m.km += d / 1000;
            if (d > a.v * dt * 1.6 + 0.02) m.saltos++;
            const giro = Math.abs(Math.atan2(Math.sin(a.rumbo - o.rumbo), Math.cos(a.rumbo - o.rumbo)));
            if (giro > d * 0.7 + 0.01) m.enElSitio++;
            // Eje trasero: solo puede ir hacia donde mira el coche
            const tx = a.trasero.x - o.tx; const tz = a.trasero.y - o.tz;
            if (Math.abs(tx * a.delante.z - tz * a.delante.x) > 0.25 * Math.hypot(tx, tz) + 0.01) m.deLado++;
          }
          if (a.parado > Math.max(25, m.paradoMax)) m.quien = [a.pos.x, a.pos.z, a.rumbo, a.id].map((x) => +x.toFixed(1)).join(' ');
          m.paradoMax = Math.max(m.paradoMax, a.parado);
          m.direccionMax = Math.max(m.direccionMax, Math.abs(a.direccion));
        }
        previo.set(a, { listo: a.listo, x: a.pos.x, z: a.pos.z, rumbo: a.rumbo, tx: a.trasero.x, tz: a.trasero.y });
      }
      const cs = [caja, ...trafico.vehiculos()];
      if (vale) {
        for (let i = 0; i < cs.length; i++) {
          for (let k = i + 1; k < cs.length; k++) {
            const c = cs[i]; const o = cs[k];
            if (Math.hypot(c.x - o.x, c.z - o.z) < 7 && [-0.45, 0, 0.45].some((t) => [-0.4, 0.4].some((u) => dentroDe(c, o.x + o.fx * o.largo * t + o.fz * 1.8 * u, o.z + o.fz * o.largo * t - o.fx * 1.8 * u, -0.1)))) m.montados++;
          }
          if (i && aparcados.some((a) => Math.hypot(a.x - cs[i].x, a.z - cs[i].z) < 1.7)) m.enAparcados++;
        }
      }
      const vivos = peatones.agentes.filter((a) => a.activo);
      vivos.forEach((a, i) => {
        const o = previo.get(a);
        if (vale && o) {
          m.gente++;
          const d = Math.hypot(a.pos.x - o.x, a.pos.y - o.z);
          if (d > 1) { if (aLaVista(a.pos.x, a.pos.y, visible) || aLaVista(o.x, o.z, visible)) m.vistaGente++; } else if (d > 5 * dt + 0.15) m.saltosGente++;
          if (a.tramo.tipo === 'cebra' && o.tipo !== 'cebra') m.cruces++;
          if (a.espera) m.esperas++;
          if (a.rodeo?.length) { m.rodeos++; a.rodeaba = f; }
          if (a.rapidez < 0.15) m.quietos++;
          if (a.atasco > 1.4 && !(o.atasco > 1.4)) { m.atascos++; (m.atascoEn ??= []).push(`${a.pos.x.toFixed(0)},${a.pos.y.toFixed(0)}`); }
          // En la calzada: junto al eje de una calle, sin acera debajo y sin cebra (los 3 s tras rodear un coche vuelve a su camino)
          if (!a.rodeo && !(f - a.rodeaba < 3 / dt) && !enCebra(a.pos.x, a.pos.y) && window.__enCalzada(a.pos.x, a.pos.y)) { m.fuera++; (m.donde ??= []).push([Math.round(a.pos.x), Math.round(a.pos.y), a.tramo.tipo]); }
          if (cs.some((c) => dentroDe(c, a.pos.x, a.pos.y, 0.1))) m.enCoche++;
          for (let k = i + 1; k < vivos.length; k++) if (Math.hypot(vivos[k].pos.x - a.pos.x, vivos[k].pos.y - a.pos.y) < 0.45) m.encimados++;
        }
        previo.set(a, { x: a.pos.x, z: a.pos.y, tipo: a.tramo.tipo, atasco: a.atasco });
      });
      for (const a of peatones.agentes) if (!a.activo) previo.delete(a);
      if (f % 300 === 0) await new Promise((r) => setTimeout(r));
    }
    if (m.donde) m.donde = [...new Set(m.donde.map(String))].slice(0, 6);
    return m;
  }, { segundos: Number(segundos), encima: null, camaraRumbo: 0,
    visible: { alto: 100, medio: 75 }[calidad] ?? 50, ...opciones });
  console.log(`${titulo}: ${m.km.toFixed(1)} km de tráfico, ${m.cruces} cruces por cebra`);
  if (process.env.VER) console.log(JSON.stringify(m));
  const por = (n, de) => n / Math.max(1, de);
  comprueba(!m.saltos && !m.deLado && !m.enElSitio, `coches sin saltos (${m.saltos}), sin moverse de lado (${m.deLado}) ni girar en el sitio (${m.enElSitio})`);
  comprueba(!m.vistaCoches, `ninguno aparece ni desaparece a la vista (${m.vistaCoches})`);
  comprueba(por(m.montados, m.coches) < 0.001, `sin montarse unos en otros (${m.montados} de ${m.coches})`);
  comprueba(por(m.enAparcados, m.coches) < 0.005, `sin pisar los aparcados (${m.enAparcados})`);
  comprueba(m.paradoMax < 60, `el más parado, ${m.paradoMax.toFixed(0)} s ${m.quien ?? ''}`);
  comprueba(por(m.fuera, m.gente) < 0.002, `peatones por la calzada sin cebra: ${(100 * por(m.fuera, m.gente)).toFixed(2)} % ${m.donde ?? ''}`);
  comprueba(por(m.encimados, m.gente) < 0.0005 && !m.saltosGente && !m.vistaGente, `peatones encimados ${m.encimados}, saltos ${m.saltosGente}, a la vista ${m.vistaGente}`);
  comprueba(por(m.enCoche, m.gente) < 0.0005, `dentro de un coche: ${m.enCoche}`);
  comprueba(m.atascos <= m.gente / 20000, `atascados más de 1,4 s: ${m.atascos} ${m.atascoEn?.slice(0, 5).join(' ') ?? ''}`);
  return m;
}
// Calzada: a más de 0,6 m por dentro del borde de una calle, sin losa de acera y no pegado a una fachada (hay calles sin acera)
await p.evaluate(async () => {
  const calles = await fetch('assets/osm/calles.geojson').then((r) => r.json());
  const { PEATONES } = await import('/src/config/peatones.js');
  const tramos = calles.features.flatMap((f) => { const m = PEATONES.mediaCalzadaM[f.properties.tipo] ?? 0;
    return m ? f.geometry.coordinates.slice(1).map((q, i) => [f.geometry.coordinates[i], q, m]) : []; });
  const casas = await fetch('assets/buildings.geojson').then((r) => r.json());
  const paredes = casas.features.flatMap(({ geometry: g }) => (g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map((q) => q[0])))
    .flatMap((a) => a.slice(1).map((q, i) => [a[i], q, 1.9]));
  const cerca = (x, z, margen) => ([a, b, m]) => {
    const l2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1;
    const k = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l2));
    return Math.hypot(a[0] + (b[0] - a[0]) * k - x, a[1] + (b[1] - a[1]) * k - z) < m - margen;
  };
  window.__enCalzada = (x, z) => !window.__juego.aceras.altoEn(x, z) && tramos.some(cerca(x, z, 0.6)) && !paredes.some(cerca(x, z, 0.3));
});
const toca = (nombre) => !solo || solo === nombre;
if (toca('Centro')) await simula('Centro', { sitio: [-45, 7] });
if (toca('Plaza')) await simula('Plaza', { sitio: [110, 40], camaraRumbo: 2 });
if (toca('Sur')) await simula('Sur', { sitio: [110, 260], camaraRumbo: -1 });
if (toca('cebra')) {
  const cebra = await simula('Coche del jugador encima de un paso de cebra', { sitio: [-45, 7], encima: 'cebra' });
  comprueba(cebra.puestos > 1 && cebra.llegan >= cebra.puestos - 1 && cebra.rodeos > 0, `lo rodean y llegan al otro lado ${cebra.llegan} de ${cebra.puestos}`);
}
await b.close();
console.log(fallos ? `${fallos} fallos` : 'Todo bien');
process.exit(fallos ? 1 : 0);
