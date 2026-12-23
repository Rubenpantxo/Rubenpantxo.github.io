// --- Código que corre en la página
// Cuenta la memoria que el juego pide a la gráfica (texturas, búferes y renderbuffers). Solo actúa al
// reservar y liberar, no en cada dibujo. No incluye lo que el navegador reserva para el lienzo
export function cuentaMemoria() {
  const P = WebGL2RenderingContext.prototype;
  // Página de móvil en un ordenador: sin BC7, las texturas KTX2 pasan a BC1/BC3, que ocupan lo mismo que
  // el ETC2 de un móvil (con BC7 saldría el doble)
  if (/Android/.test(navigator.userAgent)) {
    const lista = P.getSupportedExtensions; const una = P.getExtension; const no = 'EXT_texture_compression_bptc';
    P.getSupportedExtensions = function () { return lista.call(this).filter((e) => e !== no); };
    P.getExtension = function (e) { return e === no ? null : una.call(this, e); };
  }
  const m = { texturas: new Map(), buferes: new Map(), renderbuffers: new Map() };
  const BYTES = { 0x8057: 2, 0x8058: 4, 0x8C43: 4, 0x8229: 1, 0x822B: 2, 0x8051: 3, 0x8C41: 3, 0x822D: 2, 0x822F: 4, 0x822E: 4, 0x8230: 8,
    0x881A: 8, 0x8814: 16, 0x881B: 6, 0x8C3A: 4, 0x8C3D: 4, 0x81A5: 2, 0x81A6: 4, 0x8CAC: 4, 0x88F0: 4, 0x8CAD: 8, 0x8D7C: 4,
    0x8232: 1, 0x8236: 4, 0x8D70: 16, 0x8059: 4, 0x1908: 4, 0x1907: 3, 0x1903: 1 };
  // Comprimidos, en bytes por bloque de 4 × 4: BC1, BC3, BC7, ETC2 (sin y con alfa) y ASTC 4 × 4
  const BLOQUE = { 0x83F0: 8, 0x8C4C: 8, 0x83F1: 8, 0x8C4D: 8, 0x83F3: 16, 0x8C4F: 16, 0x8E8C: 16, 0x8E8D: 16, 0x9274: 8, 0x9275: 8, 0x9278: 16, 0x9279: 16,
    0x93B0: 16, 0x93D0: 16 };
  const desconocidos = {};
  const porPixel = (f) => { if (!BYTES[f]) desconocidos[f] = (desconocidos[f] ?? 0) + 1; return BYTES[f] ?? 4; };
  const ENLACE = { 0x0DE1: 0x8069, 0x8513: 0x8514, 0x806F: 0x806A, 0x8C1A: 0x8C1D };
  const objetivo = (t) => (t >= 0x8515 && t <= 0x851A ? 0x8513 : t);
  const envuelve = (n, f) => { const o = P[n]; P[n] = function (...a) { const r = o.apply(this, a); try { f.call(this, a); } catch (e) { /* no estorba al juego */ } return r; }; };
  const textura = (gl, t) => gl.getParameter(ENLACE[objetivo(t)]);
  const nivelDe = (f, w, h) => (BLOQUE[f] ? Math.ceil(w / 4) * Math.ceil(h / 4) * BLOQUE[f] : w * h * porPixel(f));
  envuelve('texStorage2D', function ([t, niveles, f, w, h]) {
    let b = 0; for (let i = 0; i < niveles; i++) b += nivelDe(f, Math.max(1, w >> i), Math.max(1, h >> i));
    m.texturas.set(textura(this, t), { b: b * (t === 0x8513 ? 6 : 1), w, h, niveles });
  });
  envuelve('texStorage3D', function ([t, niveles, f, w, h, d]) {
    let b = 0; for (let i = 0; i < niveles; i++) b += nivelDe(f, Math.max(1, w >> i), Math.max(1, h >> i)) * (t === 0x8C1A ? d : Math.max(1, d >> i));
    m.texturas.set(textura(this, t), { b, w, h, d, niveles });
  });
  envuelve('compressedTexImage2D', function ([t, nivel, f, w, h]) {
    const tx = textura(this, t); const x = m.texturas.get(tx) ?? { b: 0 }; x.partes ??= {}; if (!nivel) { x.w = w; x.h = h; }
    x.partes[`${t}:${nivel}`] = nivelDe(f, w, h);
    x.b = Object.values(x.partes).reduce((p, q) => p + q, 0); m.texturas.set(tx, x);
  });
  envuelve('texImage2D', function (a) {
    const [t, nivel, f] = a; const s = a.length > 6 ? null : a[5];
    const w = s ? (s.videoWidth ?? s.width) : a[3]; const h = s ? (s.videoHeight ?? s.height) : a[4];
    const tx = textura(this, t); const x = m.texturas.get(tx) ?? { b: 0, partes: {} }; x.partes ??= {}; if (!nivel) { x.w = w; x.h = h; }
    x.partes[`${t}:${nivel}`] = w * h * porPixel(f);
    x.b = Object.values(x.partes).reduce((p, q) => p + q, 0); m.texturas.set(tx, x);
  });
  envuelve('deleteTexture', ([t]) => m.texturas.delete(t));
  envuelve('bufferData', function ([t, d]) {
    const e = { 0x8892: 0x8894, 0x8893: 0x8895, 0x8A11: 0x8A28, 0x88EB: 0x88ED }[t];
    if (e) m.buferes.set(this.getParameter(e), { b: typeof d === 'number' ? d : d?.byteLength ?? 0 });
  });
  envuelve('deleteBuffer', ([b]) => m.buferes.delete(b));
  envuelve('renderbufferStorage', function ([, f, w, h]) { m.renderbuffers.set(this.getParameter(0x8CA7), { b: w * h * porPixel(f) }); });
  envuelve('renderbufferStorageMultisample', function ([, n, f, w, h]) { m.renderbuffers.set(this.getParameter(0x8CA7), { b: w * h * porPixel(f) * Math.max(1, n) }); });
  envuelve('deleteRenderbuffer', ([r]) => m.renderbuffers.delete(r));
  window.__memoriaGpu = () => {
    const suma = (x) => Math.round([...x.values()].reduce((p, q) => p + q.b, 0) / 104857.6) / 10;
    const mayores = [...m.texturas.values()].sort((a, b) => b.b - a.b).slice(0, 12)
      .map((x) => ({ px: [x.w, x.h, x.d].filter(Boolean).join('x'), niveles: x.niveles ?? 1, MB: Math.round(x.b / 104857.6) / 10 }));
    return { texturasMB: suma(m.texturas), nTexturas: m.texturas.size, buferesMB: suma(m.buferes), nBuferes: m.buferes.size,
      renderbuffersMB: suma(m.renderbuffers), mayores, formatosSinTabla: desconocidos };
  };
}
