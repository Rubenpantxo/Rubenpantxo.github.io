// Mantiene los FPS mientras se juega. Mira ventanas de 2 s y, si no llega al objetivo de la calidad:
//   1. baja la resolución interna, hasta el mínimo de la calidad, y la recupera cuando sobra
//   2. con la calidad automática, quita lo que se puede quitar sin recargar («alivios», por orden)
//   3. si aun así no llega, avisa para que la próxima carga empiece una calidad por debajo
// Con la calidad elegida a mano solo hace lo primero. Sin nada del navegador: se prueba aparte
// (tools/prueba_calidad.mjs)
const VENTANA_S = 2;
const TECHO_FPS = 58;            // en una pantalla de 60 Hz no se puede pedir más para recuperar
const VENTANAS_ALIVIO = 3;       // seguidas por debajo, ya con la resolución mínima
const VENTANAS_BAJAR = 6;

export function creaGobierno({ objetivoFps, minimo, maximo, automatica, alivios = [], ponResolucion, alNoLlegar }) {
  let proporcion = maximo;
  let t = 0;
  let n = 0;
  let malas = 0;
  let recuperada = false;        // la última subida; si obliga a volver a bajar, no se intenta más
  let subidas = true;
  let acabado = !automatica;
  const pendientes = [...alivios];
  const pon = (valor) => {
    if (Math.abs(valor - proporcion) < 1e-3) return false;
    proporcion = valor;
    ponResolucion(proporcion);
    return true;
  };
  return {
    get proporcion() { return proporcion; },
    reinicia() { t = 0; n = 0; },
    paso(dt) {
      // Un parón suelto (cargar un modo, volver a la pestaña) no dice lo que rinde el aparato
      if (dt > 0.5) { t = 0; n = 0; return; }
      t += dt;
      n++;
      if (t < VENTANA_S) return;
      const fps = n / t;
      t = 0; n = 0;
      if (fps < objetivoFps - 2) {
        if (recuperada) { subidas = false; recuperada = false; }
        if (pon(Math.max(minimo * maximo, proporcion - 0.1)) || acabado) return;
        malas++;
        if (pendientes.length) {
          if (malas >= VENTANAS_ALIVIO) { malas = 0; pendientes.shift()(); }
        } else if (malas >= VENTANAS_BAJAR) { acabado = true; alNoLlegar?.(fps); }
        return;
      }
      malas = 0;
      if (subidas && fps > Math.min(objetivoFps + 15, TECHO_FPS)) recuperada = pon(Math.min(maximo, proporcion + 0.05));
    },
  };
}
