// Menú de la COPE (Sociedad Cooperativa del Campo San Isidro), modo agricultura (PLAN_AGRICULTURA.md,
// A3–A5): coger el tractor (con su color y su apero) o dejarlo y volver al coche; con el tractor,
// enganchar o dejar los aperos que esperan en el patio y llenar la tolva de abono o de semilla (trigo
// o cebada); (A6) ver el día de cultivo y pasar días; (A8) coger o dejar la cosechadora y descargar
// en la COPE el grano de su tolva o del remolque. (A9) El dinero: la semilla y el abono se pagan al
// llenar la tolva, el grano entregado se vende, y se ve el estado de las parcelas trabajadas. El plantel
// llega con los hortícolas (A10).
import { iconoHtml, ICONO_APERO } from './iconos.js';
const euros = (n) => `${Math.round(n).toLocaleString('es-ES')} €`;
const COLORES = { rastrojo: '#c9b98a', arada: '#8a5d3a', preparada: '#5e3f27', sembrada: '#6fbf5a', madura: '#e3b52f', cosechada: '#a89c78' };
const fmtHa = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtPrecio = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 3 });
const ESTILO = `
#menu-cope svg.ic { display: inline-block; vertical-align: middle; margin: -3px 8px 0 0; flex: none; filter: drop-shadow(0 1px 1px rgba(0,0,0,.35)); }
#menu-cope .colores svg.ic { display: block; margin: 0 auto; }
#menu-cope h2 svg.ic { margin-right: 10px; }
#menu-cope .dinero { font-weight: 700; margin: 0 0 6px; }
#menu-cope .dinero small { font-weight: 500; opacity: .75; }
#menu-cope .estado-parcela { display: flex; gap: 8px; align-items: center; font-size: 13px; padding: 3px 0; }
#menu-cope .estado-parcela i { width: 12px; height: 12px; border-radius: 3px; flex: none; border: 1px solid rgba(255,255,255,.7); }
#menu-cope .estado-parcela span { opacity: .8; font-size: 12px; }
#menu-cope { position: fixed; inset: 0; z-index: 40; display: grid; place-items: center; background: rgba(0,0,0,.35); }
#menu-cope[hidden] { display: none; }
#menu-cope .caja { width: min(440px, calc(100vw - 24px)); max-height: calc(100vh - 24px); overflow: auto; color: var(--tinta, #fff);
  background: var(--fondo-ui, rgba(16,22,30,.9)); border-radius: 14px; padding: 16px; font: 500 14px system-ui, sans-serif;
  backdrop-filter: blur(8px); box-shadow: 0 10px 30px rgba(0,0,0,.4); }
#menu-cope h2 { margin: 0 0 12px; font-size: 18px; }
#menu-cope h2 small { display: block; font-size: 12px; font-weight: 500; opacity: .8; margin-top: 2px; }
#menu-cope button { display: block; width: 100%; margin: 8px 0 0; padding: 12px; border-radius: 10px; cursor: pointer; text-align: left;
  font: 600 15px system-ui, sans-serif; color: #1a1a1a; background: var(--acento, #ffd54a); border: 0; }
#menu-cope button.plano { background: rgba(255,255,255,.1); color: inherit; border: 1px solid rgba(255,255,255,.22); text-align: center; }
#menu-cope .colores { display: flex; gap: 8px; margin-top: 10px; }
#menu-cope .colores label { flex: 1; text-align: center; font-size: 12px; cursor: pointer; }
#menu-cope .colores input { position: absolute; opacity: 0; pointer-events: none; }
#menu-cope .colores span { display: block; height: 30px; border-radius: 8px; margin-bottom: 4px; border: 3px solid transparent; }
#menu-cope .colores input:checked + span { border-color: #fff; box-shadow: 0 0 0 2px rgba(0,0,0,.5); }
#menu-cope .nota { margin-top: 12px; font-size: 12px; opacity: .8; }
#menu-cope ul { margin: 8px 0 0; padding-left: 18px; font-size: 13px; opacity: .9; }
#menu-cope h3 { margin: 14px 0 0; font-size: 14px; opacity: .9; }
#menu-cope button small { display: block; font-weight: 500; font-size: 12px; opacity: .8; }
#menu-cope button.enganchado { background: #4caf50; }
#menu-cope .colores.aperos { flex-wrap: wrap; }
#menu-cope .colores.aperos label { flex: 1 0 18%; }
#menu-cope .tolva { margin-top: 10px; font-size: 13px; }
#menu-cope .fila-dias { display: flex; gap: 6px; }
#menu-cope .fila-dias button { flex: 1; margin-top: 6px; }
#menu-cope .tolva .barra { height: 8px; border-radius: 4px; background: rgba(255,255,255,.18); overflow: hidden; margin-top: 4px; }
#menu-cope .tolva .barra i { display: block; height: 100%; background: var(--acento, #ffd54a); }
#menu-cope .estado-parcela { flex-wrap: wrap; }
#menu-cope button.mini { display: inline-block; width: auto; margin: 0 0 0 auto; padding: 4px 8px; font-size: 12px; }
#menu-cope .busca-parcela { display: flex; gap: 6px; margin-top: 8px; }
#menu-cope .busca-parcela input { flex: 1; min-width: 0; padding: 10px; border-radius: 10px; border: 1px solid rgba(255,255,255,.3);
  background: rgba(255,255,255,.08); color: inherit; font: 500 14px system-ui, sans-serif; }
#menu-cope .busca-parcela button { width: auto; margin: 0; }
#menu-cope .aperos span.icono { height: auto; padding: 6px 0; font-size: 20px; background: rgba(255,255,255,.08); }
`;

export function creaMenuCope() {
  const tactil = matchMedia('(pointer: coarse)').matches;
  const raiz = document.createElement('div');
  raiz.id = 'menu-cope';
  raiz.hidden = true;
  const estilo = document.createElement('style');
  estilo.textContent = ESTILO;
  const caja = document.createElement('div');
  caja.className = 'caja';
  raiz.append(estilo, caja);
  document.body.append(raiz);
  raiz.addEventListener('click', (e) => { if (e.target === raiz) raiz.hidden = true; });
  const crea = (etiqueta, clase, padre, texto = '') => {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto) e.textContent = texto;
    padre.append(e);
    return e;
  };
  const boton = (texto, clase, alPulsar, icono = null) => {
    const b = crea('button', clase, caja, texto);
    if (icono) b.insertAdjacentHTML('afterbegin', iconoHtml(icono, 32));
    b.type = 'button';
    b.addEventListener('click', alPulsar);
    return b;
  };

  // Trigo o cebada para la sembradora
  function eligeSemilla(semillas, semilla, alCambiar) {
    crea('h3', '', caja, 'Semilla para la sembradora');
    const fila = crea('div', 'colores aperos', caja);
    for (const g of semillas) {
      const l = crea('label', '', fila);
      const r = crea('input', '', l);
      r.type = 'radio';
      r.name = 'semilla';
      r.checked = g.id === semilla;
      r.addEventListener('change', () => alCambiar(g.id));
      crea('span', 'icono', l).innerHTML = iconoHtml(g.id, 38);
      l.append(g.nombre);
    }
  }

  return {
    get visible() { return !raiz.hidden; },
    oculta() { raiz.hidden = true; },
    // en: 'coche' | 'tractor'. colores: [{ nombre, color }]. aperos: [{ id, nombre, detalle, icono, enganchado }].
    // semillas: [{ id, nombre, icono }], semilla: la elegida. tolva: null o { nombre, llenado, kg, capacidad, esSemilla }.
    // acciones: { tractor(indiceColor, idApero), coche(), engancha(id), desengancha(), sonido() → activo,
    //   semilla(id), llena() }
    // reloj: { dia, minutosParaManana, pasar: [1, 7, 30] } (acciones.pasaDias(n))
    // A8: en: 'cosechadora'. cosecha: { kg, capacidad, nombre } (tolva de la cosechadora); remolque: { kg,
    // capacidad, nombre } (el enganchado al tractor); granero: { kg, items: [{ id, nombre, kg, precio }] }.
    // A9: dinero, precios { compra, venta }, parcelas [{ ref, paraje, ha, id, estado, … }], guardado;
    // acciones: vende(id), nueva()
    // acciones: cosechadora(), vaciaTolva(), vaciaRemolque()
    abre({ en, colores, colorElegido, tractores = [], modeloTractor = 'tractor', cosechadoras = [],
      modeloCosechadora = 'cosechadora',
      aperos = [], semillas = [], semilla = null, tolva = null, sonido = null, reloj = null,
      cosecha = null, remolque = null, granero = null, dinero = 0, precios = null, parcelas = [], enVenta = [], guardado = false, acciones }) {
      caja.replaceChildren();
      raiz.hidden = false;
      document.exitPointerLock?.();
      const h = crea('h2', '', caja, 'COPE · San Isidro');
      h.insertAdjacentHTML('afterbegin', iconoHtml('cope', 34));
      crea('small', '', h, 'Sociedad Cooperativa del Campo San Isidro');
      const cartera = crea('div', 'tolva dinero', caja, `Tienes ${euros(dinero)}`);
      cartera.insertAdjacentHTML('afterbegin', iconoHtml('dinero', 26));
      if (precios) {
        cartera.title = `Semilla: trigo ${precios.compra.trigo} €/kg, cebada ${precios.compra.cebada} €/kg · abono ${precios.compra.abono} €/kg`;
        crea('small', '', cartera, ` · semilla ${fmtPrecio(precios.compra.trigo)} €/kg · abono ${fmtPrecio(precios.compra.abono)} €/kg`);
      }
      if (en === 'coche') {
        // Los tractores y las cosechadoras están aparcados en el patio: se cogen a pie, como un coche
        crea('h3', '', caja, 'Tractores y cosechadoras');
        const ayuda = crea('ul', '', caja);
        for (const l of [
          `Están aparcados en el patio: bájate (${tactil ? 'botón del peatón' : 'E'}), acércate a uno y súbete (${tactil ? 'botón del coche' : 'E'})`,
          'Con un tractor entra otra vez aquí para engancharle un apero o llenar su tolva',
          'Cualquier parcela se puede trabajar, pero solo las tuyas dan beneficio: regístralas aquí abajo',
          `En una parcela tuya, con un apero, ${tactil ? 'el botón del tractor' : 'B'} subcontrata el trabajo: lo acaba un tractorista y tú sigues a pie`,
        ]) crea('li', '', ayuda, l);
      } else if (en === 'cosechadora') {      } else if (en === 'cosechadora') {
        if (cosecha) {
          crea('h3', '', caja, 'Tolva de grano');
          const pct = Math.round((cosecha.kg / cosecha.capacidad) * 100);
          const t = crea('div', 'tolva', caja, `${pct} % · ${Math.round(cosecha.kg)} de ${Math.round(cosecha.capacidad)} kg${cosecha.kg > 0 ? ` de ${cosecha.nombre}` : ''}`);
          crea('i', '', crea('div', 'barra', t)).style.width = `${pct}%`;
          if (cosecha.kg > 0) boton('Descargar la tolva en la COPE', '', () => { raiz.hidden = true; acciones.vaciaTolva(); }, 'descargar');
        }
        const ayuda = crea('ul', '', caja);
        for (const l of [tactil ? 'Botón de bajar (arriba a la derecha): bajar y subir el cabezal' : 'Q: bajar y subir el cabezal',
          'Con el cabezal bajado, avanza por el cereal maduro: siega por donde pasa y el grano va a la tolva',
          tactil ? 'Botón del tubo (arriba a la derecha): sacar y recoger el tubo de descarga' : 'X: sacar y recoger el tubo de descarga (a la izquierda)',
          'Para vaciarla en el campo: arrima el remolque del tractor a la izquierda, bajo el tubo',
          'Bájate (botón del peatón o E) para subir al tractor o a otro vehículo que esté cerca'])
          crea('li', '', ayuda, l);
        boton('Dejar la cosechadora y coger el coche', 'plano', () => { raiz.hidden = true; acciones.coche(); }, 'coche');
        for (const c of cosechadoras.filter((x) => x.id !== modeloCosechadora)) {
          const b = boton(`Cambiar a ${c.nombre}`, 'plano', () => { raiz.hidden = true; acciones.cosechadoraModelo(c.id); }, 'cosechadora');
          crea('small', '', b, `${c.potenciaCV} CV · cabezal de ${c.anchoCabezalM} m`);
        }
      } else {
        // Remolque de grano enganchado: lo que lleva, y descargarlo aquí
        if (remolque) {
          crea('h3', '', caja, remolque.titulo ?? 'Remolque');
          const pct = Math.round((remolque.kg / remolque.capacidad) * 100);
          const t = crea('div', 'tolva', caja, `${pct} % · ${Math.round(remolque.kg)} de ${remolque.capacidad} kg${remolque.kg > 0 ? ` de ${remolque.nombre}` : ''}`);
          crea('i', '', crea('div', 'barra', t)).style.width = `${pct}%`;
          if (remolque.kg > 0) boton(remolque.titulo ? 'Descargar el cajón en la COPE' : 'Descargar el remolque en la COPE', '', () => { raiz.hidden = true; acciones.vaciaRemolque(); }, 'descargar');
        }
        // Tolva del apero enganchado: cuánto queda y llenarla aquí
        if (tolva) {
          crea('h3', '', caja, 'Tolva');
          const t = crea('div', 'tolva', caja, `${Math.round(tolva.llenado * 100)} % · ${Math.round(tolva.kg).toLocaleString('es-ES')} de ${tolva.capacidad.toLocaleString('es-ES')} ${tolva.unidad ?? 'kg'} de ${tolva.nombre}`);
          crea('i', '', crea('div', 'barra', t)).style.width = `${Math.round(tolva.llenado * 100)}%`;
          if (tolva.esSemilla && semillas.length) eligeSemilla(semillas, semilla, (id) => acciones.semilla(id));
          const falta = Math.max(0, tolva.capacidad - tolva.kg);
          const precio = precios ? precios.compra[tolva.esSemilla ? (semilla ?? 'trigo') : 'abono'] : 0;
          const bl = boton(tolva.esSemilla ? 'Llenar la tolva de semilla' : 'Llenar la tolva de abono', '', () => { raiz.hidden = true; acciones.llena(); }, 'tolva');
          if (precio) crea('small', '', bl, falta < 1 ? 'ya está llena' : `${Math.round(falta).toLocaleString('es-ES')} ${tolva.unidad ?? 'kg'} · ${euros(falta * precio)}`);
        }
        if (aperos.length) {
          crea('h3', '', caja, 'Aperos del patio');
          for (const a of aperos) {
            const b = boton(`${a.enganchado ? 'Enganchado: ' : 'Enganchar '}${a.nombre}`, a.enganchado ? 'enganchado' : '', () => {
              raiz.hidden = true;
              if (a.enganchado) acciones.desengancha(); else acciones.engancha(a.id);
            }, ICONO_APERO[a.id] ?? a.icono);
            crea('small', '', b, a.enganchado ? `${a.detalle} · tócalo para dejarlo en el patio` : a.detalle);
          }
          const ayuda = crea('ul', '', caja);
          for (const l of [tactil ? 'Botón de bajar (arriba a la derecha): bajar y subir el apero' : 'Q: bajar y subir el apero',
            'También se engancha sin menú: marcha atrás, despacio y alineado hacia un apero del patio',
            tactil ? 'Marcha atrás, arrastra el dedo por la escena para girar la cámara' : 'Marcha atrás, haz clic en la escena y mueve el ratón para girar la cámara',
            'Bájalo dentro de la parcela y avanza: trabaja por donde pasa', 'El arado da la vuelta cada vez que lo levantas, para la pasada de vuelta',
            'La abonadora reparte 12 m; la sembradora (arrastrada) siembra 3 m sobre la tierra preparada', 'Al enganchar la abonadora o la sembradora se llena su tolva',
            'El remolque de grano lo llena la cosechadora con su tubo'])
            crea('li', '', ayuda, l);
        }
        if (modeloTractor === 'tractor' && colores?.length && acciones.pinta) {
          crea('h3', '', caja, 'Color del tractor');
          const fila = crea('div', 'colores', caja);
          colores.forEach((c, i) => {
            const l = crea('label', '', fila);
            const r = crea('input', '', l);
            r.type = 'radio';
            r.name = 'color-tractor';
            r.checked = i === colorElegido;
            r.addEventListener('change', () => acciones.pinta(i));
            crea('span', '', l).style.background = `#${c.color.toString(16).padStart(6, '0')}`;
            l.append(c.nombre);
          });
        }
        for (const t of tractores.filter((x) => x.id !== modeloTractor)) {
          const b = boton(`Cambiar a ${t.nombre}`, 'plano', () => { raiz.hidden = true; acciones.tractorModelo(t.id, aperos.find((a) => a.enganchado)?.id ?? null); }, 'tractor');
          crea('small', '', b, `${t.potenciaCV} CV · ${t.transmision}`);
        }
        boton('Dejar el tractor y coger el coche', 'plano', () => { raiz.hidden = true; acciones.coche(); }, 'coche');
      }
      // Grano entregado en la COPE: se vende
      if (granero?.items?.length) {
        crea('h3', '', caja, 'Grano entregado en la COPE');
        for (const it of granero.items) {
          const b = boton(`Vender ${Math.round(it.kg).toLocaleString('es-ES')} kg de ${it.nombre} · ${euros(it.kg * it.precio)}`, '', () => {
            raiz.hidden = true;
            acciones.vende(it.id);
          }, 'vender');
          crea('small', '', b, `${fmtPrecio(it.precio)} €/kg (${it.fuente ?? 'Lonja del Ebro, noviembre de 2026'})`);
        }
      }
      // Tus parcelas (registradas aquí): estado, y venderlas
      crea('h3', '', caja, 'Tus parcelas');
      if (!parcelas.length) crea('div', 'nota', caja, 'Aún no tienes ninguna. Las que registres aquí son las que te dan beneficio al cosechar.');
      for (const q of parcelas) {
        const fila = crea('div', 'estado-parcela', caja);
        crea('i', '', fila).style.background = COLORES[q.id] ?? '#999';
        const detalle = q.subcontratada != null ? `tractorista trabajando · ${q.subcontratada} %`
          : q.id === 'sembrada' ? `${q.cultivo.toLowerCase()} · madura en ${q.faltan} ${q.faltan === 1 ? 'día' : 'días'}`
          : q.id === 'madura' ? `${q.cultivo.toLowerCase()} maduro · cosechado ${q.cosechado} %`
          : q.id === 'cosechada' ? `cosechada ${q.cosechado} %` : q.abonado > 0 ? `abonada ${q.abonado} %` : '';
        fila.append(`${q.ref}${q.paraje ? ` · ${q.paraje}` : ''} · ${fmtHa(q.ha)} ha · ${q.estado}`);
        if (detalle) crea('span', '', fila, detalle);
        if (acciones.vendeParcela && q.subcontratada == null) {
          const v = crea('button', 'plano mini', fila, `Vender · ${euros(q.venta)}`);
          v.type = 'button';
          v.addEventListener('click', () => {
            if (confirm(`¿Vender la parcela ${q.ref} por ${euros(q.venta)}? Lo que tenga sembrado deja de darte beneficio.`)) { raiz.hidden = true; acciones.vendeParcela(q.ref); }
          });
        }
      }
      // Registrar parcelas: las más cercanas a la COPE y las que ya has trabajado, o por su referencia
      if (acciones.compraParcela) {
        crea('h3', '', caja, 'Registrar una parcela a tu nombre');
        const ofrece = (q) => {
          const b = boton(`${q.ref}${q.paraje ? ` · ${q.paraje}` : ''} · ${euros(q.precio)}`, dinero >= q.precio ? '' : 'plano', () => {
            raiz.hidden = true; acciones.compraParcela(q.ref);
          }, 'cope');
          crea('small', '', b, `${fmtHa(q.ha)} ha · ${q.regadio ? 'regadío' : 'secano'}${q.trabajada ? ' · ya la has trabajado' : ''}${dinero < q.precio ? ' · no te llega el dinero' : ''}`);
          return b;
        };
        const busca = crea('div', 'busca-parcela', caja);
        const campo = crea('input', '', busca);
        campo.type = 'text';
        campo.placeholder = 'Referencia (polígono-parcela, p. ej. 2-700)';
        campo.setAttribute('aria-label', 'Referencia de la parcela');
        const bb = crea('button', 'plano', busca, 'Buscar');
        bb.type = 'button';
        const hallada = crea('div', '', caja);
        bb.addEventListener('click', () => {
          hallada.replaceChildren();
          const q = acciones.buscaParcela(campo.value);
          if (!q) { crea('div', 'nota', hallada, `No hay ninguna parcela libre con la referencia «${campo.value}»`); return; }
          hallada.append(ofrece(q));
        });
        campo.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') bb.click(); });
        for (const q of enVenta) ofrece(q);
        crea('div', 'nota', caja, 'Precios orientativos de juego. Al venderla se recupera el 90 %.');
      }
      // Calendario: el día de cultivo y pasar días (lo sembrado crece)
      if (reloj) {
        crea('h3', '', caja, 'Calendario');
        const texto = () => `Día ${reloj.dia} de cultivo · el siguiente, dentro de ${reloj.minutosParaManana} min de juego`;
        const linea = crea('div', 'tolva', caja);
        const pintaLinea = () => { linea.innerHTML = iconoHtml('calendario', 24); linea.append(texto()); };
        pintaLinea();
        const fila = crea('div', 'fila-dias', caja);
        for (const n of reloj.pasar) {
          const b = crea('button', 'plano', fila, `+${n} ${n === 1 ? 'día' : 'días'}`);
          b.insertAdjacentHTML('afterbegin', iconoHtml('calendario', 20));
          b.type = 'button';
          b.addEventListener('click', () => {
            acciones.pasaDias(n);
            reloj.dia += n;
            pintaLinea();
          });
        }
      }
      if (sonido !== null) {
        const pintaSonido = (b, activo) => { b.innerHTML = `${iconoHtml(activo ? 'sonido' : 'silencio', 24)}Sonido del motor: ${activo ? 'sí' : 'no'}`; };
        const b = boton('', 'plano', () => pintaSonido(b, acciones.sonido()));
        pintaSonido(b, sonido);
      }
      crea('div', 'nota', caja, guardado
        ? 'La partida se guarda sola en este navegador (parcelas, dinero y grano).'
        : 'Escenario de pruebas: esta partida no se guarda.');
      if (guardado && acciones.nueva) {
        const b = boton('Empezar una partida nueva', 'plano', () => {
          if (confirm('¿Borrar la partida guardada (parcelas, dinero y grano) y empezar de cero?')) acciones.nueva();
        }, 'papelera');
        b.style.opacity = '.7';
      }
      boton('Cerrar', 'plano', () => { raiz.hidden = true; });
    },
  };
}
