// Trabajo pesado que se hace jugando (montar la maquinaria): cada trozo espera su turno, uno por
// fotograma más o menos, para que el juego no se pare con todos a la vez.
const ENTRE_TURNOS_MS = 20;
let cola = Promise.resolve();

export function turno() {
  cola = cola.then(() => new Promise((sigue) => { setTimeout(sigue, ENTRE_TURNOS_MS); }));
  return cola;
}

// Desde ahora, lo que se añada a la escena queda sin dibujar. Devuelve la función que lo enseña todo
export function retiene(escena) {
  const retenidos = [];
  escena.add = function add(...objetos) {
    for (const o of objetos) if (o.visible) { o.visible = false; retenidos.push(o); }
    return Object.getPrototypeOf(this).add.apply(this, objetos);
  };
  return () => {
    delete escena.add;
    for (const o of retenidos) o.visible = true;
  };
}
