# Optimización de Cabanillas Drive: informe final

Fase 0 frente a Fase 4, con el mismo recorrido de 20 s, la misma herramienta y el mismo PC (RX 6700 XT, Ryzen 9 3900X). El móvil está emulado en Chrome con la CPU 4 veces más lenta: sus tiempos sirven para comparar, no como dato de un teléfono.

## Resultado

| Media (máximo) | Móvil, Fase 0 | Móvil, Fase 4 | Escritorio, Fase 0 | Escritorio, Fase 4 |
|---|---|---|---|---|
| Llamadas de dibujo | 587 (816) | 51 (54) | 1.869 (2.165) | 99 (153) |
| Triángulos | 1,43 M (2,05 M) | 246.000 (303.000) | 5,33 M (6,21 M) | 2,13 M (2,64 M) |
| Texturas en la gráfica | 263 MB | 45 MB | 1.145 MB | 399 MB |
| Tiempo de fotograma | 88,2 ms | 17,8 ms | 22,5 ms | 6,1 ms |
| Fotogramas por segundo | 11 | 56 | 45 | 165 (tope del monitor) |
| Tareas de más de 50 ms (con traza) | 415 | 5 | 2 | 0 |

## Puerta de salida del plan

| Condición | Resultado |
|---|---|
| 60 % menos de llamadas | Cumplida: 91 % menos en móvil y 95 % menos en escritorio |
| 75 % menos de memoria de texturas | Cumplida en móvil (83 %). **No** en escritorio (65 %) |
| Sin fugas tras 3 vueltas | Cumplida: mallas, texturas y memoria de JavaScript estables (`tools/prueba_zonas.mjs`); en 22 vueltas (calidad baja) la memoria se queda plana |
| 16,6 ms por fotograma en móvil emulado, sin tareas largas | **Casi**: 17,8 ms de media y 5 tareas largas (la mayor, 106 ms) con la traza grabando |
| Recorrido en verde en Chromium y WebKit | Cumplida: bien en Chrome, Edge y WebKit 27.2 (el de Playwright para Windows), en calidad baja y alta. También en Firefox 162, con más llamadas (ver abajo) |
| Revisión del recorrido en vídeo | 246 capturas seguidas en cada calidad, sin costuras, saltos ni parpadeos. La revisó Claude, no Gemini |

## Frente al presupuesto de AGENTS.md

- **Móvil:** dentro en llamadas (100), triángulos (350.000) y texturas (50 MB).
- **Escritorio:** dentro en llamadas (250). Fuera en los picos de triángulos (2,64 M; límite 2,5 M) y en texturas (399 MB; límite 150). De esos 399 MB, unos 150 son las imágenes intermedias del posproceso y las sombras, que dependen de la resolución y no de los archivos.

## Firefox

Probado con el Firefox normal, 162.0.2, en el mismo PC: carga, se ve igual y no da errores. No tiene `WEBGL_multi_draw`, la función que agrupa muchos dibujos en una llamada, así que hace más: hasta 79 en calidad baja (límite 100) y hasta 355 en alta (**límite 250, no se cumple**). Con el coche parado va fluido: 8,5 ms por fotograma en alta y 6,1 ms en baja, a 1280 × 720; Chrome tarda 6,1 ms en alta.

Se probó el normal porque Norton puso en cuarentena el `firefox.exe` de Playwright (IDP.Generic).

## En un móvil real

Xiaomi Redmi Note 12 Pro+ 5G (gráfica Mali-G68), Android 13, Chrome 159, el 23 de diciembre de 2026. Un solo aparato y una ronda por prueba.

| Mismo recorrido, calidad baja | Móvil emulado | Xiaomi |
|---|---|---|
| Fotogramas por segundo | 56 | 60 (tope de Chrome en este móvil) |
| Tiempo de fotograma, media (95 %) | 17,8 ms (22,2) | 16,6 ms (19,1) |
| CPU por fotograma | 13,7 ms | 8,3 ms |
| Tareas de más de 50 ms (con traza) | 5 | 3 (la mayor, 201 ms) |
| Texturas en la gráfica | 45 MB | 51 MB (la pantalla es mayor; el límite es 50) |

- El móvil emulado varía mucho entre rondas: el mismo juego dio 40 FPS (24,8 ms) al repetirlo el día 23. Vale más la medida del Xiaomi.
- **Baja, 5 minutos seguidos:** entre 59 y 60 FPS, sin bajar la resolución. La batería pasa de 37,0 a 37,6 °C y Android no avisa de calor.
- **Media, 5 minutos seguidos: no llega.** Entre 24 y 28 FPS, con más de 100 fotogramas de más de 50 ms cada 20 s y la resolución ya reducida. La baja es la que pone el juego en móviles.
- **Salto en paracaídas (baja):** 60 FPS en el avión, la caída y el planeo; un tirón de 153 ms en la fase del avión y otro de 85 ms al salir.
- **Fiestas (baja):** 60 FPS en la plaza, la calle y el encierro, 27 s en cada una. Al entrar hay una pausa de 0,4 a 1,1 s. Pasan del presupuesto (hasta 136 llamadas y 647.000 triángulos), pero este móvil lo mueve.
- **Versión publicada:** lista para jugar en unos 23 s por wifi, sin errores.

## Qué falta por comprobar

- Un móvil más modesto que el Xiaomi y partidas más largas de 5 minutos.
- Safari en un iPhone o un Mac: el WebKit probado comparte motor, pero no es Safari.

Datos completos: `perf-baseline.json`, `perf-fase2.json`, `perf-fase3.json`, `perf-fase4.json` y `perf-movil-real.json`.
