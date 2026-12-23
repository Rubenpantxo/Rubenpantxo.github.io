# AGENTS.md — Rendimiento de Cabanillas Drive

Reglas para cualquier agente que toque el render, los assets o la carga del juego.
Completa, no sustituye, a [`../../AGENTS.md`](../../AGENTS.md) (ramas y PR) y a [`CLAUDE.md`](CLAUDE.md)
(fases, datos e idioma). Si dos reglas chocan, para y pregunta a Rubén.

## 1. Alcance

- Una fase cada vez. No empieces la siguiente sin el visto bueno de Rubén.
- Un PR de rendimiento no cambia física, controles, interfaz ni aspecto salvo que su fase lo diga.
- Los datos geográficos no se inventan ni se simplifican sin avisar.
- Nada se da por mejorado sin medir antes y después con el mismo recorrido (sección 7).

## 2. Presupuestos por fotograma

Se miden con `renderer.info`, sumando **todas** las pasadas (sombras, oclusión ambiental, SMAA), en el
recorrido de `tools/mide_rendimiento.mjs`.

| Métrica | Móvil (`calidad=bajo`) | Escritorio (`calidad=alto`) |
|---|---|---|
| Llamadas de dibujo | **≤ 100** | ≤ 250 |
| Triángulos | **≤ 350 000** | ≤ 2 500 000 |
| `devicePixelRatio` efectivo | **≤ 2** (hoy 1) | **≤ 2** (hoy 1,5) |
| Memoria de texturas | ≤ 50 MB | ≤ 150 MB |
| Tiempo de fotograma | ≤ 16,6 ms | ≤ 16,6 ms |
| Peso por sector `.glb` | 2–6 MB | 4–12 MB |

- Son objetivos, no el estado actual: el punto de partida está en `docs/perf-baseline.json`.
- Mientras no se cumplan, ningún cambio puede **empeorar** la línea base en más de un 5 %.
- Lo vigila `tools/prueba_presupuesto.mjs` en cada PR (`.github/workflows/cabanillas.yml`): errores, llamadas,
  triángulos y memoria en 60 puntos, con los límites de `tools/presupuesto.json`. Si algo mejora, baja su
  límite en el mismo PR. **Nunca subas un límite para que pase: eso lo decide Rubén.**
- El tope de píxeles se aplica siempre con `Math.min(devicePixelRatio, CALIDAD.pixelRatioMax)`, y
  `pixelRatioMax` nunca pasa de 2.

## 3. Assets 3D

- **KTX2 + Meshopt obligatorios** en todo `.glb` nuevo o regenerado:
  - Geometría y animaciones: `EXT_meshopt_compression`. No uses Draco.
  - Color y emisivo: KTX2 ETC1S. Excepción: la ortofoto del suelo va en UASTC (en ETC1S el asfalto sale
    con manchas de color).
  - Normales, ORM y datos lineales: KTX2 UASTC + Zstd. Nunca ETC1S en normales.
- En móvil ya van en KTX2 (`*_bajo.glb` y `*_bajo.ktx2`): los hace `npm run ktx2`
  (`tools/texturas_ktx2.mjs`, necesita KTX-Software) y los carga `src/escena/ktx2.js`, que vuelve a la
  versión normal si falla. Los de escritorio siguen en WebP, y la maquinaria y el salto también en móvil.
  WebP ahorra descarga, no memoria gráfica.
- Nada de dibujar en móvil el pueblo entero: las mallas grandes pasan por `trocea`/`sueltas`
  (`src/escena/celdas.js`), y los modelos por `ligera` (`src/escena/ligero.js`), que además da a la sombra
  una versión con muy pocos triángulos. Parámetros en `CALIDAD.bajo.celdas` y `CALIDAD.bajo.ligero`.
- Lo que no se mueve va en **una sola malla** (`juntaFijos`, `src/escena/fijos.js`); coches, tráfico y
  árboles, en un lote por grupo (`creaLote`, `src/escena/lotes.js`); maquinaria y coche del jugador, juntos
  por piezas (`dibujaJuntos`, `src/escena/moviles.js`). Algo nuevo del pueblo se añade ahí: una malla suelta
  son dos llamadas más por fotograma (vista y sombra). Las mallas de origen siguen en la escena, sin dibujarse.
- Las texturas que pinta el juego van en capas y se comprimen al cargar (`capasPintadas`, `src/escena/capas.js`).
- En ordenador, las de archivo se comprimen a BC7 al cargar (`src/escena/compacta.js`): `compactaLuego` o `compactaMateriales` al cargarlas, y `terminaCompacta` las cambia antes del primer dibujo.
- Lo que se añade jugando se compila antes de enseñarlo (`render.compila` y `retiene`, `src/juego/turnos.js`).
- Un dato igual en todo un triángulo pasa al sombreador como `flat varying`: interpolado, en algunas
  gráficas el redondeo deja motas.
- Los `coches/*_lejos.glb` tienen la carrocería rota vista de cerca: solo a más de 45 m.
- Lado máximo de textura: 2048 px en escritorio y 1024 px en móvil.
- Al optimizar con `gltf-transform`:
  - `--flatten false --join false --palette false --instance false`.
  - `--simplify-lock-border true` en el terreno, para no abrir grietas entre teselas.
- Tras cada cambio, `gltf-transform inspect` y comparar con el inventario de `docs/perf-baseline.json`.
- `public/assets/` no está en git y puede estar anticuado. Lo publicado está en
  `../../juegos/cabanillas-drive/assets/`. No lo sobrescribas sin comprobar las diferencias.

## 4. Nodos protegidos

El código busca nodos y materiales por su nombre. No se renombran, unen, aplanan, instancian ni
simplifican, y conservan su transformación y su pivote.

**Prefijos reservados (obligatorios en los assets nuevos):**

| Prefijo | Uso |
|---|---|
| `COLLIDER_` | Malla de colisión, no se dibuja |
| `WHEEL_` | Rueda que gira o dirige |
| `TRIGGER_` | Volumen que dispara una acción |

**Nombres que ya usa el juego.** Hoy ningún `.glb` lleva esos prefijos, así que estos también se protegen:

| Nombre | Dónde |
|---|---|
| `rueda_di`, `rueda_dd`, `rueda_ti`, `rueda_td`, `rueda_i`, `rueda_d`, `rueda_control` | Coches, tractores y aperos |
| `brazos_tripuntal` y los nodos citados en `maquinaria.json` | Tractores y aperos |
| `terreno_*`, `edificios_*` | Escena (`src/escena/cargaEscena.js`) |
| Huesos: `pelvis`, `head`, `spine_*`, `thigh_*`, `calf_*`, `foot_*`, `hand_*`… | Personas |
| `personaje_*`, `salto_mochila` | Editor de personaje y salto |
| Material `pintura` | Color de coches y tractores |

Las colisiones actuales se crean por código con Rapier, no desde nodos del `.glb`.

## 5. Memoria: `.dispose()` obligatorio

- `scene.remove()` no libera memoria gráfica. Al descargar un sector hay que llamar a:
  - `geometry.dispose()`
  - `material.dispose()`, y a `texture.dispose()` de **cada** mapa y uniform propio
  - `renderTarget.dispose()` y `skeleton.dispose()` si los hay
  - `ImageBitmap.close()` cuando la textura venga de un `ImageBitmap`
- Los recursos compartidos entre sectores llevan contador de usos: se liberan con el último.
- También se retiran los cuerpos de Rapier, los `listeners` y las referencias de JavaScript del sector.
- Prueba: tras 3 ciclos de carga y descarga, `renderer.info.memory` vuelve al valor inicial.

## 6. Three.js

- Versión fijada por el `package-lock.json`: **0.187 (r187)**. Instala con `npm ci`: un `node_modules`
  viejo puede tener otra versión.
- Antes de usar una API, consulta el MCP `threejsresources` (`https://threejsresources.com/api/mcp`).
  Si no está disponible, mira el código de `node_modules/three/src` y dilo.
- **Prohibido en código nuevo:**

| No usar | En su lugar |
|---|---|
| `PCFSoftShadowMap` | `PCFShadowMap` |
| `Clock` | `Timer` |
| `PostProcessing` | `RenderPipeline` |
| `CubeUVReflectionMapping` | `PMREMGenerator` y `scene.environment` |

- El render es `WebGLRenderer` con `EffectComposer` y sombreadores GLSL (`onBeforeCompile`). Nada de eso
  funciona en `WebGPURenderer`: ese cambio es una fase propia.
- Objetos repetidos: `InstancedMesh`. Objetos distintos con el mismo material: `BatchedMesh`.
- En el bucle de dibujo no se crean objetos, materiales ni geometrías.
- Los sombreadores nuevos se precompilan con `renderer.compileAsync` antes de mostrarse.

## 7. Telemetría y medición

- `?debug=1` activa el panel de `stats-gl` y `window.__PERF_TELEMETRY__`. Sin ese parámetro no se
  descarga ni se ejecuta nada de `src/telemetria/`.
- `__PERF_TELEMETRY__.ultimo` es el último fotograma; `reinicia()` vacía la ventana y `resumen()` da
  medias y percentiles.
- Para medir: servidor de desarrollo en marcha y
  `node tools/mide_rendimiento.mjs escritorio|movil <carpeta>`.
- Anota siempre el equipo. El preset móvil de Chrome emula pantalla, táctil y CPU, **no la gráfica**: sus
  milisegundos de GPU no valen como dato de un teléfono.
- Los FPS están limitados por el monitor: compara milisegundos de CPU y GPU, llamadas y triángulos.
- La línea base no se edita a mano. Las medidas nuevas van en otro archivo de `docs/`.

## 8. Antes de abrir el PR

1. `npm run build` sin errores.
2. El juego arranca en `calidad=alto` y `calidad=bajo` sin errores de consola.
3. Tabla de antes y después con el mismo recorrido y el mismo equipo.
4. `tools/prueba_zonas.mjs` (fugas) y `tools/prueba_navegadores.mjs` (Chrome y Edge) en verde.
5. Si cambian calles, aceras, farolas o coches aparcados: `tools/prueba_paso.py` en verde (que se pueda pasar).
6. `tools/prueba_presupuesto.mjs` en verde. En GitHub se repite sola, con las pruebas de choques, vehículos,
   maquinaria, tractor y cosecha.
7. `PROGRESO.md` actualizado.
