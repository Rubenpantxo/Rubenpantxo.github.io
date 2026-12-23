// Código que corre en la página, con el juego ya cargado: desde aquí las órdenes de dibujo se cuentan pero no se
// ejecutan. Para pasar pruebas largas en equipos sin gráfica, donde cada fotograma tarda segundos
export function sinDibujar() {
  const gl = window.__juego.renderer.getContext();
  const lotes = gl.getExtension('WEBGL_multi_draw');
  for (const [o, nombres] of [[gl, ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']],
    [lotes, ['multiDrawArraysWEBGL', 'multiDrawElementsWEBGL', 'multiDrawArraysInstancedWEBGL', 'multiDrawElementsInstancedWEBGL']]]) {
    if (o) for (const n of nombres) o[n] = () => {};
  }
}
