// Fachadas procedurales: ventanas por planta, persianas, balcones, puertas y portones,
// ladrillo, zócalo, naves de chapa y porches. Todo sale de los atributos de cada muro
// (sin texturas), así cada casa es distinta y no pesa nada.
//
// Atributos por vértice de muro:
//   uv      = (metros a lo largo del muro, metros sobre la base)
//   aMuro   = (altura del edificio, plantas, largo del muro, semilla del edificio)
//   aMuro2  = (da a la calle + 2 con volumen + 4 × fila de su receta, medianera, estilo, índice del lado)
// Estilos: 0 enfoscado · 1 ladrillo · 2 piedra · 3 nave · 4 hormigón · 5 porche/tejavana
//   7 a 12 barandillas (BARANDAS de recetas.js, solo en las recetas con volumen)
// Las paredes con receta (recetas.js) no pasan por el sorteo: leen sus huecos de la textura uRecetas.
//
// De noche (cicloDia.js) una parte de las ventanas se enciende: cada ventana tiene su número
// al azar y luce si está por debajo de «encendidas»; al bajar esa fracción de madrugada se
// van apagando una a una. Son decorativas: no hay datos reales de qué casas tienen luz.
import { Vector3 } from 'three';

export const LUCES_FACHADA = {
  encendidas: { value: 0 },   // fracción de ventanas con luz
  intensidad: { value: 0 },   // 0 de día
};

// Dirección hacia el sol (o la luna) en mundo, para el relieve de los tejados sin luz
// (edificios.js); la actualiza cicloDia.js
export const SOL_TEJADOS = { value: new Vector3(0, 1, 0) };


// Bump sin textura (gradiente de superficie de Mikkelsen, como el bumpmap de three): h en
// metros; posición y normal en el mismo espacio (vista o mundo). Se llama fuera de ramas para
// que dFdx sea fiable. Lo usan fachadas, muros (muros.js) y tejados (edificios.js).
export const GLSL_RELIEVE = /* glsl */ `
vec3 relievePBR(vec3 pos, vec3 n, float h, float caraF) {
  vec3 sx = dFdx(pos);
  vec3 sy = dFdy(pos);
  vec3 r1 = cross(sy, n);
  vec3 r2 = cross(n, sx);
  float det = dot(sx, r1) * caraF;
  vec2 dh = vec2(dFdx(h), dFdy(h));
  vec3 grad = sign(det) * (dh.x * r1 + dh.y * r2);
  return normalize(abs(det) * n - grad);
}
`;

export const GLSL_FACHADA = /* glsl */ `
varying vec2 vUvMuro;
flat varying vec4 vMuro;
flat varying vec4 vMuro2;
flat varying vec4 vReal;                   // fachada real (datos/fachadasReales.js): zócalo y marcas
uniform float uVentanasEncendidas;
uniform highp sampler2D uRecetas;
float luzFachada = 0.0;               // cuánto luce este píxel (ventana encendida)
vec3 colorLuzFachada = vec3(0.0);
// PBR: relieve en metros (+ sale, − hundido) que se convierte en normal con las derivadas de
// pantalla (bump), y rugosidad/metal por material. hTex/rTex los deja cada textura al llamarla.
float alturaF = 0.0;
float rugosidadF = 0.9;
float metalF = 0.0;
float hTex = 0.0;
float rTex = 0.9;

float azar1(float n) { return fract(sin(n) * 43758.5453123); }
float azar2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453123); }

// Rectángulo [a, b] con bordes suavizados según el tamaño del píxel (evita parpadeos)
float caja(vec2 p, vec2 a, vec2 b, vec2 aa) {
  vec2 s = smoothstep(a - aa, a + aa, p) - smoothstep(b - aa, b + aa, p);
  return clamp(s.x, 0.0, 1.0) * clamp(s.y, 0.0, 1.0);
}

// Ruido de valor (0–1), suma de octavas y Voronoi (distancia al borde de la celda, id)
float ruidoF(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(azar2(i), azar2(i + vec2(1.0, 0.0)), f.x), mix(azar2(i + vec2(0.0, 1.0)), azar2(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbmF(vec2 p) { return 0.5 * ruidoF(p) + 0.3 * ruidoF(p * 2.03 + 7.1) + 0.2 * ruidoF(p * 4.01 + 3.7); }
vec2 voronoiF(vec2 q, float semilla) {
  vec2 i = floor(q);
  vec2 f = fract(q);
  float d1 = 9.0;
  float d2 = 9.0;
  float id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y));
    vec2 o = vec2(azar2(i + g + semilla), azar2(i + g + semilla + 5.3)) * 0.75 + 0.125;
    float d = length(g + o - f);
    if (d < d1) { d2 = d1; d1 = d; id = azar2(i + g + semilla * 0.37); } else if (d < d2) { d2 = d; }
  }
  return vec2(d2 - d1, id);
}

// Ladrillo visto: medidas, aparejo (soga, tizón, inglés), ladrillo de máquina o manual (bordes
// irregulares, mucha variación y piezas requemadas) y color del mortero, todo según la casa
vec3 ladrillos(vec2 p, vec3 base, float semilla, vec2 aa, float lejos) {
  float hilada = mix(0.058, 0.082, azar1(semilla * 1.37));
  float soga = mix(0.245, 0.30, azar1(semilla * 2.71));
  float aparejo = floor(azar1(semilla * 5.13) * 3.0);
  float fila = floor(p.y / hilada);
  float tizon = aparejo == 1.0 ? 1.0 : (aparejo == 2.0 ? mod(fila, 2.0) : 0.0);
  float largo = mix(soga, soga * 0.5, tizon);
  float u = p.x / largo + (aparejo == 2.0 ? 0.25 * tizon : 0.5 * mod(fila, 2.0));
  vec2 id = vec2(floor(u), fila);
  vec2 f = vec2(fract(u), fract(p.y / hilada));
  lejos = max(lejos, smoothstep(0.15, 0.45, max(aa.x, aa.y) / hilada));
  float manual = step(0.62, azar1(semilla * 8.9));
  float junta = mix(0.008, 0.015, azar1(semilla * 4.3)) + manual * 0.005;
  vec2 jf = vec2(junta / largo, junta / hilada);
  vec2 fm = f + manual * (vec2(ruidoF(p * 40.0 + semilla), ruidoF(p * 37.0 - semilla)) - 0.5) * jf * 1.4;
  float llaga = max(1.0 - smoothstep(0.0, jf.x + aa.x / largo, fm.x), 1.0 - smoothstep(0.0, jf.y + aa.y / hilada, fm.y));
  llaga *= 1.0 - lejos;
  float t = azar2(id + semilla);
  float amp = mix(0.08, 0.34, max(manual, azar1(semilla * 6.1) * 0.55));
  vec3 col = base * (1.0 + (t - 0.5) * amp * (1.0 - lejos));
  float requemado = step(1.0 - mix(0.02, 0.16, manual), azar2(id * 1.7 + semilla));
  col = mix(col, base * vec3(0.55, 0.46, 0.43), requemado * 0.75 * (1.0 - lejos));
  col *= 0.95 + 0.1 * ruidoF(p * vec2(55.0, 85.0) + id) * (1.0 - lejos);
  float m = azar1(semilla * 9.1);
  vec3 mortero = m < 0.4 ? vec3(0.6, 0.58, 0.54) : (m < 0.7 ? vec3(0.76, 0.7, 0.6) : (m < 0.88 ? vec3(0.84, 0.83, 0.79) : vec3(0.32, 0.3, 0.28)));
  col = mix(col, mortero * 0.85, llaga);
  // Llaga hundida 1–1,5 cm; cara del ladrillo con algo de bulto (más en los manuales)
  // (el relieve se apaga antes que el color: las derivadas de una llaga fina dan moiré)
  float cercaB = 1.0 - smoothstep(0.04, 0.14, max(aa.x, aa.y) / hilada);
  hTex = (-mix(0.01, 0.015, manual) * llaga
    + (0.0015 + manual * 0.002) * (ruidoF(p * vec2(55.0, 85.0) + id) - 0.5)) * cercaB;
  rTex = mix(0.86, 0.96, llaga);
  return mix(col, mix(base, mortero, 0.15), lejos * 0.5);
}

// Piedra: sillería, mampostería, canto rodado o mampostería con verdugadas de ladrillo; en las
// de mampostería, esquinas de sillares alternos
vec3 piedras(vec2 p, vec3 base, float semilla, vec2 aa, float lejos, float largoMuro) {
  float tipo = azar1(semilla * 3.9);
  vec3 col = base;
  if (tipo < 0.35) {
    float altoS = mix(0.28, 0.45, azar1(semilla * 2.2));
    float fila = floor(p.y / altoS);
    float largoS = mix(0.45, 0.9, azar1(semilla * 5.2)) * (0.8 + 0.4 * azar2(vec2(fila, semilla)));
    float u = p.x / largoS + azar2(vec2(fila * 1.3, semilla));
    vec2 id = vec2(floor(u), fila);
    vec2 f = vec2(fract(u), fract(p.y / altoS));
    float junta = max(1.0 - smoothstep(0.0, 0.03 + aa.x * 3.0, f.x), 1.0 - smoothstep(0.0, 0.05 + aa.y * 3.0, f.y)) * (1.0 - lejos);
    col = base * (0.88 + 0.24 * azar2(id + semilla)) * (0.95 + 0.1 * ruidoF(p * 12.0 + id));
    hTex = (-0.015 * junta + 0.004 * (ruidoF(p * 12.0 + id) - 0.5))
      * (1.0 - smoothstep(0.03, 0.1, max(aa.x, aa.y) / altoS));
    rTex = 0.84;
    return mix(col, col * 0.7, junta);
  }
  bool canto = tipo > 0.62 && tipo < 0.78;
  float celda = canto ? 0.14 : 0.38;
  float lc = max(lejos, smoothstep(0.1, 0.3, max(aa.x, aa.y) / celda));
#ifdef FACHADA_SIMPLE
  vec2 v = vec2(1.0, azar2(floor(p / vec2(0.45, 0.3)) + semilla));   // móvil: sin Voronoi
  lc = 1.0;
#else
  vec2 v = voronoiF(p / (canto ? vec2(0.16, 0.12) : vec2(0.45, 0.3)), semilla);
#endif
  float mortero = (1.0 - smoothstep(canto ? 0.12 : 0.05, canto ? 0.26 : 0.14, v.x)) * (1.0 - lc);
  vec3 tono = canto ? mix(vec3(0.6, 0.56, 0.5), vec3(0.82, 0.75, 0.64), azar1(v.y * 7.0)) : base;
  vec3 medio = canto ? vec3(0.7, 0.65, 0.57) : base * 0.97;
  col = mix(tono * (0.8 + 0.35 * azar1(v.y * 13.0 + semilla)), medio, lc);
  if (canto) col *= mix(0.85 + 0.25 * smoothstep(0.0, 0.3, v.x), 0.97, lc);
  col = mix(col, mix(vec3(0.72, 0.68, 0.6), base * 1.05, 0.4), mortero);
  // Cada piedra abombada hacia su centro (el canto rodado, mucho) y el mortero hundido
  float bulto = smoothstep(0.0, canto ? 0.3 : 0.18, v.x);
  float hs = (bulto * (canto ? 0.025 : 0.012) - 0.008 * mortero) * (1.0 - lc);
  if (tipo >= 0.78) {
    float periodo = mix(0.9, 1.3, azar1(semilla * 8.8));
    float banda = step(fract(p.y / periodo), 0.21 / periodo);
    col = mix(col, ladrillos(p, vec3(0.56, 0.31, 0.2), semilla + 3.0, aa, lejos), banda);
    hs = mix(hs, hTex, banda);
  }
  float filaE = floor(p.y / 0.3);
  float anchoE = mix(0.35, 0.55, azar1(semilla * 1.9)) * (mod(filaE, 2.0) > 0.5 ? 1.0 : 0.62);
  float esquina = 1.0 - step(anchoE, min(p.x, largoMuro - p.x));
  vec3 sillar = mix(base, vec3(0.78, 0.74, 0.66), 0.5) * (0.92 + 0.12 * azar2(vec2(filaE, semilla)));
  float jy = (1.0 - smoothstep(0.0, 0.05 + aa.y * 3.0, fract(p.y / 0.3))) * (1.0 - lejos);
  hTex = mix(hs, 0.006 - 0.014 * jy, esquina);
  rTex = 0.85;
  return mix(col, mix(sillar, sillar * 0.75, jy), esquina);
}

// Enfoscado o pintura: grano (liso, fratasado, rugoso), manchas de pintura desigual, churretes,
// humedad al pie según la edad de la casa y, en las viejas, desconchones con el ladrillo debajo
vec3 enfoscado(vec2 p, vec3 base, float semilla, vec2 aa, float lejos, float alto) {
  vec3 c = base * (0.95 + 0.1 * fbmF(p * 0.35 + semilla));
  float textura = azar1(semilla * 4.4);
  float grano = textura < 0.33 ? 0.02 : (textura < 0.7 ? 0.05 : 0.09);
  float granoR = ruidoF(p * 35.0 + semilla) - 0.5;
  c *= 1.0 + granoR * grano * (1.0 - lejos);
  // Grano del mortero (liso, fratasado o rugoso) y ondulación suave del paño
  float hs = granoR * grano * 0.05 * (1.0 - smoothstep(0.004, 0.012, max(aa.x, aa.y)))
    + 0.002 * (fbmF(p * 2.0 + semilla) - 0.5) * (1.0 - lejos);
  float rs = textura < 0.33 ? 0.72 : (textura < 0.7 ? 0.82 : 0.9);
  float viejo = azar1(semilla * 12.7);
  float churrete = smoothstep(0.55, 0.85, ruidoF(vec2(p.x * 3.5 + semilla, p.y * 0.25))) * smoothstep(alto * 0.3, alto, p.y);
  c *= 1.0 - 0.12 * churrete * viejo;
  float hHum = mix(0.25, 0.9, viejo) + (ruidoF(vec2(p.x * 1.2, semilla)) - 0.5) * 0.35;
  c *= 1.0 - 0.16 * (1.0 - smoothstep(hHum - 0.12, hHum + 0.12, p.y)) * viejo;
#ifdef FACHADA_SIMPLE
  if (false) {
#else
  if (viejo > 0.82) {
#endif
    float mancha = fbmF(p * vec2(0.45, 0.7) + semilla * 3.1) + (1.0 - smoothstep(0.0, 2.2, p.y)) * 0.1;
    float hueco = smoothstep(0.71, 0.73, mancha) * (1.0 - lejos * 0.7);
    float borde = smoothstep(0.68, 0.71, mancha) - hueco;
    c = mix(c, c * 0.82, borde);
    c = mix(c, ladrillos(p, vec3(0.6, 0.38, 0.26), semilla, aa, lejos) * 0.9, hueco);
    hs = mix(hs, hTex - 0.012, hueco);   // el ladrillo queda por debajo del enfoscado
    rs = mix(rs, rTex, hueco);
  }
  hTex = hs;
  rTex = rs;
  return c;
}

${GLSL_RELIEVE}

vec3 colorPersiana(float s) {
  if (s < 0.35) return vec3(0.33, 0.21, 0.12);   // marrón
  if (s < 0.60) return vec3(0.86, 0.85, 0.80);   // blanca
  if (s < 0.80) return vec3(0.16, 0.30, 0.20);   // verde
  return vec3(0.66, 0.58, 0.44);                 // beige
}

// --- Recetas ---------------------------------------------------------------------------------
vec3 colorReceta(float n) {
  vec3 c = vec3(floor(n / 65536.0), mod(floor(n / 256.0), 256.0), mod(n, 256.0)) / 255.0;
  return pow(c, vec3(2.2));
}

// Piezas en filas (ladrillo, placas, azulejo): medida, junta en metros y cuánto cambia cada pieza
vec3 aparejo(vec2 p, vec3 base, vec2 pieza, float junta, float traba, float varia, vec3 mortero, vec2 aa) {
  float fila = floor(p.y / pieza.y);
  float u = p.x / pieza.x + traba * mod(fila, 2.0);
  vec2 f = vec2(fract(u), fract(p.y / pieza.y)) * pieza;
  float fuera = max(smoothstep(0.12, 0.45, aa.x / pieza.x), smoothstep(0.12, 0.45, aa.y / pieza.y));
  float j = max(1.0 - smoothstep(junta - aa.x, junta + aa.x, f.x), 1.0 - smoothstep(junta - aa.y, junta + aa.y, f.y));
  float t = azar2(vec2(floor(u), fila) + 3.7) - 0.5;
  vec3 col = base * (1.0 + t * varia * (1.0 - fuera));
  hTex = -0.008 * j * (1.0 - smoothstep(0.06, 0.2, max(aa.x, aa.y) / pieza.y));
  rTex = 0.88;
  // De lejos, el color medio de pieza y junta, para que no cambie de tono al alejarse
  float parte = clamp(junta / pieza.x + junta / pieza.y, 0.0, 0.4);
  return mix(mix(col, mortero, j), mix(base, mortero, parte), fuera);
}

// Piedra de contorno irregular: celda en metros, ancho de junta, bulto de cada pieza en metros
vec3 irregular(vec2 p, vec3 base, vec2 celda, float junta, float bulto, float varia, vec3 mortero, vec2 aa) {
#ifdef FACHADA_SIMPLE
  hTex = 0.0; rTex = 0.9;
  return mix(base, mortero, 0.15) * (1.0 - varia * 0.5 + varia * azar2(floor(p / celda + 0.4 * ruidoF(p * 2.0))));
#else
  vec2 v = voronoiF(p / celda, 11.0);
  float fuera = smoothstep(0.08, 0.25, max(aa.x / celda.x, aa.y / celda.y));
  float m = (1.0 - smoothstep(junta * 0.5, junta, v.x)) * (1.0 - fuera);
  hTex = (bulto * smoothstep(0.0, 0.2, v.x) - 0.006 * m) * (1.0 - fuera);
  rTex = 0.88;
  return mix(base * mix(1.0 - varia * 0.6 + varia * v.y, 0.97, fuera), mortero, max(m, 0.15 * fuera));
#endif
}

// Muros viejos y piezas menos corrientes (materiales 10 a 22 de recetas.js)
vec3 materialViejo(float tipo, vec2 p, vec3 base, vec2 aa, float lejos, float semilla) {
  if (tipo < 10.5) return irregular(p, base, vec2(0.62, 0.17), 0.10, 0.012, 0.42, base * 0.5, aa);          // laja
  if (tipo < 11.5) {                                     // mampostería encalada: cal con desconchones
    vec3 piedra = irregular(p, vec3(0.42, 0.31, 0.19), vec2(0.26, 0.17), 0.12, 0.02, 0.5, vec3(0.5, 0.42, 0.31), aa);
    float hP = hTex;
    float falta = smoothstep(0.60, 0.70, fbmF(p * vec2(0.9, 1.3) + semilla) + 0.10 * (1.0 - smoothstep(0.0, 1.2, p.y)));
    hTex = mix(hP * 0.45 + 0.004, hP, falta);
    return mix(base * (0.88 + 0.14 * ruidoF(p * 5.0 + semilla)), piedra, falta);
  }
  if (tipo < 13.5) {                                     // bloque de hormigón, visto o encalado
    vec3 b = aparejo(p, base, vec2(0.4, 0.2), 0.010, 0.5, tipo > 12.5 ? 0.05 : 0.12, base * 0.72, aa);
    if (tipo < 12.5) hTex += 0.004 * (ruidoF(p * 45.0) - 0.5) * (1.0 - lejos);
    else b *= 1.0 - 0.28 * smoothstep(0.45, 0.8, ruidoF(vec2(p.x * 2.2 + semilla, p.y * 0.35))) * (0.4 + 0.6 * ruidoF(p * 3.0));
    return b;
  }
  if (tipo < 14.5) {                                     // sillares rugosos de cara abombada
    vec3 b = aparejo(p, base, vec2(0.55, 0.3), 0.014, 0.5, 0.2, base * 0.55, aa);
    vec2 f = abs(fract(vec2(p.x / 0.55 + 0.5 * mod(floor(p.y / 0.3), 2.0), p.y / 0.3)) - 0.5);
    hTex += (0.035 * (1.0 - smoothstep(0.2, 0.5, max(f.x, f.y))) + 0.02 * (fbmF(p * 9.0) - 0.5)) * (1.0 - lejos);
    return b * (0.92 + 0.16 * fbmF(p * 7.0));
  }
  if (tipo < 15.5) {                                     // piedra en hiladas largas
    float fila = floor(p.y / 0.12);
    return aparejo(p + vec2(azar1(fila * 1.7) * 0.8, 0.0), base, vec2(0.75, 0.12), 0.006, 0.0, 0.26, base * 0.55, aa);
  }
  if (tipo < 16.5) {                                     // ladrillo viejo con la junta comida
    vec2 q = p + 0.012 * (vec2(ruidoF(p * 9.0), ruidoF(p * 8.0 + 4.0)) - 0.5) * (1.0 - lejos);
    vec3 b = aparejo(q, base, vec2(0.27, 0.075), 0.016, 0.5, 0.5, vec3(0.42, 0.35, 0.27), aa);
    hTex *= 1.8;
    return b * (0.78 + 0.4 * fbmF(p * 1.1 + semilla));
  }
  if (tipo < 17.5) return aparejo(p, base, vec2(0.7, 0.36), 0.005, 0.5, 0.2, base * 0.62, aa) * (0.94 + 0.12 * fbmF(p * 4.0));   // sillar
  if (tipo < 18.5) {                                     // adobe, comido por abajo
    float n = fbmF(p * vec2(1.4, 4.0) + semilla);
    float roto = (1.0 - smoothstep(0.2, 1.5, p.y + n)) * 0.6;
    hTex = (0.03 * n - 0.03 * roto) * (1.0 - lejos); rTex = 1.0;
    return base * (0.72 + 0.5 * n) * (1.0 - 0.3 * roto);
  }
  if (tipo < 20.5) {                                     // paneles oxidados y pizarra con vetas de óxido
    bool panel = tipo < 19.5;
    vec3 b = aparejo(p, base, panel ? vec2(1.2, 2.4) : vec2(0.6, 0.3), 0.006, panel ? 0.0 : 0.5, 0.16, base * 0.45, aa);
    float veta = smoothstep(0.48, 0.7, fbmF(p * (panel ? vec2(2.2, 0.9) : vec2(3.0, 5.0)) + semilla));
    rTex = panel ? 0.75 : 0.6;
    return mix(b, vec3(0.46, 0.19, 0.06) * (0.7 + 0.5 * ruidoF(p * 6.0)), veta * 0.75);
  }
  if (tipo < 21.5) return irregular(p, base, vec2(0.42, 0.28), 0.2, 0.012, 0.4, vec3(0.8, 0.78, 0.73), aa);
  return aparejo(p, base, vec2(0.6, 0.4), 0.02, 0.5, 0.18, vec3(0.8, 0.78, 0.73), aa);
}

vec3 materialReceta(float tipo, vec2 p, vec3 base, vec2 aa, float lejos, float semilla) {
  if (tipo > 9.5) return materialViejo(tipo, p, base, aa, lejos, semilla);
  vec3 clara = mix(base, vec3(0.62, 0.6, 0.55), 0.55);
  if (tipo < 0.5 || tipo > 8.5) {                        // enfoscado liso o rugoso
    float g = tipo > 8.5 ? 1.0 : 0.25;
    float n = ruidoF(p * mix(45.0, 22.0, step(8.5, tipo))) - 0.5;
    hTex = n * 0.006 * g * (1.0 - smoothstep(0.006, 0.02, max(aa.x, aa.y)));
    rTex = 0.88;
    return base * (0.96 + 0.08 * fbmF(p * 0.4 + semilla)) * (1.0 + n * 0.16 * g * (1.0 - lejos));
  }
  if (tipo < 1.5) return aparejo(p, base, vec2(0.25, 0.068), 0.012, 0.5, 0.22, clara, aa);
  if (tipo < 2.5) return aparejo(p, base, vec2(0.40, 0.058), 0.010, 0.5, 0.10, base * 0.72, aa);
  if (tipo < 3.5) return aparejo(p, base, vec2(0.068, 0.25), 0.010, 0.0, 0.16, clara * 0.9, aa);
  if (tipo < 4.5) {                                      // piedra irregular
    return irregular(p, base, vec2(0.42, 0.28), 0.12, 0.018, 0.3, base * 0.62, aa);
  }
  if (tipo < 5.5) {                                      // chapa nervada
    float n = 0.5 + 0.5 * cos(p.x * 6.2831 / 0.2);
    hTex = 0.015 * n * (1.0 - lejos); rTex = 0.5; metalF = 0.3;
    return base * (1.0 - 0.14 * n * (1.0 - lejos));
  }
  if (tipo < 6.5) return aparejo(p, base, vec2(0.6, 0.4), 0.006, 0.0, 0.14, base * 0.6, aa);
  if (tipo < 7.5) {                                      // teja
    float fila = p.y / 0.3;
    float onda = 0.5 + 0.5 * cos(p.x * 6.2831 / 0.22);
    float tono = azar2(vec2(floor(p.x / 0.22 + 0.5), floor(fila)));
    hTex = (0.03 * onda + 0.02 * (1.0 - fract(fila))) * (1.0 - lejos); rTex = 0.85;
    return base * (0.75 + 0.3 * mix(onda * (0.6 + 0.4 * fract(fila)), 0.5, lejos)) * (0.88 + 0.24 * tono);
  }
  rTex = 0.35;
  vec3 az = aparejo(p, base, vec2(0.15, 0.15), 0.004, 0.0, 0.18, vec3(0.6), aa);
  rTex = 0.35;
  return az;
}

float barras(float x, float paso, float grueso, float a) {
  float d = abs(fract(x / paso) - 0.5) * paso;
  return mix(1.0 - smoothstep(grueso - a, grueso + a, d), grueso * 2.0 / paso, smoothstep(0.25, 0.6, a / paso));
}
// Barandilla: q en metros desde su esquina de abajo; m = ancho y alto
float dibujaBaranda(vec2 q, vec2 m, float estilo, vec2 aa) {
  float marco = max(1.0 - smoothstep(0.02, 0.02 + aa.y, abs(q.y - m.y + 0.025)), 1.0 - smoothstep(0.012, 0.012 + aa.y, abs(q.y - 0.08)));
  marco = max(marco, max(1.0 - smoothstep(0.015, 0.015 + aa.x, q.x), smoothstep(m.x - 0.015 - aa.x, m.x - 0.015, q.x)));
  if (estilo > 1.5) {
    if (estilo < 2.5) {                                  // balaustrada de piedra: panza abajo y cuello arriba
      float t = clamp((q.y - 0.12) / max(m.y - 0.26, 0.1), 0.0, 1.0);
      float r = 0.032 + 0.036 * exp(-pow((t - 0.3) * 4.2, 2.0)) + 0.02 * (step(t, 0.05) + step(0.93, t));
      float d = 1.0 - smoothstep(r - aa.x, r + aa.x, abs(fract(q.x / 0.19) - 0.5) * 0.19);
      d = mix(d, 0.5, smoothstep(0.25, 0.6, aa.x / 0.19));
      return max(d, max(step(q.y, 0.12), step(m.y - 0.13, q.y)));
    }
    if (estilo < 3.5) return max(marco, max(barras(q.x, 0.15, 0.008, aa.x), barras(q.y, 0.15, 0.008, aa.y)));
    if (estilo < 4.5) return max(barras(q.y, 0.14, 0.055, aa.y), 1.0 - smoothstep(0.04, 0.04 + aa.x, min(q.x, m.x - q.x)));
    // celosía de piezas: hueco redondeado en cada una
    vec2 c = abs(fract(q / 0.2) - 0.5);
    float h = smoothstep(0.3 - aa.x * 5.0, 0.3 + aa.x * 5.0, max(length(c), max(c.x, c.y)));
    return max(mix(h, 0.6, smoothstep(0.25, 0.6, aa.x / 0.2)), marco);
  }
  float d = estilo > 0.5 ? barras(q.y, 0.16, 0.018, aa.y) : barras(q.x, 0.11, 0.008, aa.x);
  return max(marco, d);
}

vec4 dato(int t) { return texelFetch(uRecetas, ivec2(t % 256, t / 256), 0); }

vec3 fachadaReceta(int fila, float volumen, out float vidrio) {
  vidrio = 0.0;
  vec2 p = vUvMuro;
  vec2 aa = max(fwidth(p) * 0.8, vec2(0.002));
  float lejos = smoothstep(0.02, 0.08, max(aa.x, aa.y));
  vec4 h0 = dato(fila * 3);
  vec4 h1 = dato(fila * 3 + 1);
  vec4 h2 = dato(fila * 3 + 2);
  int n = int(h2.x + 0.5);
  int suyo = int(h2.y + 0.5);
  float hundir = 1.0 - volumen;                          // con volumen, el fondo ya es de verdad
  bool alta = p.y > h1.x;
  float mat = alta ? h0.z : h0.x;
  float tinte = alta ? h0.w : h0.y;
  if (p.y < h1.w) { mat = h1.y; tinte = h1.z; }
  float sombra = 1.0;
  float hondo = 0.0;
  int toca = -1;                                         // último hueco que cubre este punto
  vec4 oA = vec4(0.0);                                   // adorno pintado encima del muro
  vec4 tA = vec4(0.0);
  int rejaB = -1;                                        // barandilla por delante
  float semillaP = vMuro.w;
  float portal = 0.0;
  for (int i = 0; i < n; i++) {
    vec4 o = dato(suyo + i * 2);
    vec2 d = vec2(abs(p.x - o.x) - o.z * 0.5, max(o.y - p.y, p.y - o.y - o.w));
#ifndef FACHADA_SIMPLE
    // Luz de portal: un aplique sobre algunas puertas, de noche
    if (uVentanasEncendidas > 0.01 && o.w > 1.9 && o.z < 1.7 && max(d.x, d.y) < 1.4 && azar2(vec2(o.x, semillaP)) < 0.3) {
      float tp = dato(suyo + i * 2 + 1).x;
      if ((tp > 1.5 && tp < 2.5) || (tp > 6.5 && tp < 7.5)) {
        vec2 qa = p - vec2(o.x, o.y + o.w + 0.22);
        portal = max(portal, exp(-dot(qa, qa) * 1.6) * 0.22 + (1.0 - smoothstep(0.07, 0.1, length(qa))));
      }
    }
#endif
    if (max(d.x, d.y) > 0.07) continue;
    vec4 t = dato(suyo + i * 2 + 1);
    bool dentro = max(d.x, d.y) < 0.0;
    if (t.x > 3.5 && t.x < 4.5) {                        // trozo de otro material
      if (dentro) { mat = t.w; tinte = t.y; sombra = 1.0; hondo = 0.0; if (t.z > 0.5) toca = -1; }
    } else if (t.x > 4.5 && t.x < 5.5) {                 // porche o terraza: en sombra, más junto al techo
      if (dentro) {
        float f = t.w / 10.0;
        sombra = mix(1.0, 0.62 + 0.3 * smoothstep(0.0, f * 1.2, -d.y), min(f, 1.0));
        hondo = 0.1;
      }
    } else if (t.x > 8.5) { if (dentro) { oA = o; tA = t; } }
    else if (t.x > 7.5) { if (dentro) rejaB = i; }
    else toca = i;
  }
  float semilla = vMuro.w;
  metalF = 0.0;
  vec3 c = materialReceta(mat, p, colorReceta(tinte), aa, lejos, semilla);
  // Desgaste según la casa: churretes bajo el alero, humedad al pie y, en lo liso, manchas de pintura
  float edad = azar1(semilla * 12.7);
  float liso = mat < 0.5 || (mat > 8.5 && mat < 9.5) ? 1.0 : 0.4;
  float moja = 0.35 + 0.6 * edad + 0.3 * (ruidoF(vec2(p.x * 1.2, semilla)) - 0.5);
  c *= 1.0 - 0.2 * edad * liso * (1.0 - smoothstep(moja - 0.2, moja + 0.2, p.y));
#ifndef FACHADA_SIMPLE
  float chorro = smoothstep(0.52, 0.85, ruidoF(vec2(p.x * 3.5 + semilla, p.y * 0.22)));
  c *= 1.0 - 0.2 * edad * liso * chorro * smoothstep(vMuro.x * 0.35, vMuro.x, p.y);
  c *= 1.0 + 0.12 * edad * liso * (fbmF(p * 0.7 + semilla * 2.3) - 0.5);
#endif
  alturaF = hTex - hondo * hundir;
  rugosidadF = rTex;
  c *= mix(0.82, 1.0, smoothstep(0.0, 0.6, p.y)) * sombra;
  if (tA.x > 8.5) {
    vec2 q = vec2(p.x - oA.x, p.y - oA.y);
    vec3 cA = colorReceta(tA.y);
    if (tA.x < 9.5) {                                    // medallón: dos anillos en relieve
      float r = length(q - vec2(0.0, oA.w * 0.5));
      float R = oA.z * 0.5;
      float an = max(caja(vec2(r), vec2(R * 0.76), vec2(R * 0.97), aa), caja(vec2(r), vec2(R * 0.42), vec2(R * 0.54), aa));
      c = mix(c, cA, an);
      c *= 1.0 - 0.22 * caja(vec2(r), vec2(R * 0.66), vec2(R * 0.76), aa);
      alturaF += 0.03 * an;
    } else if (tA.x < 10.5) {                            // cornisa dentada
      float banda = step(oA.w * 0.6, q.y);
      float d = max(barras(q.x, 0.24, 0.06, aa.x), banda);
      c = mix(c * 0.6, cA, d);
      alturaF += 0.05 * d;
    } else if (tA.x < 11.5) {                            // hiedra o parra: borde irregular, hojas
      vec2 b = vec2(oA.z * 0.5 - abs(q.x), min(q.y + 0.6, oA.w - q.y));
      float mata = smoothstep(0.0, 0.12, min(b.x, b.y) - 0.5 * fbmF(p * 3.0 + semilla) + 0.05);
      float hoja = ruidoF(p * 16.0) * 0.6 + 0.4 * ruidoF(p * 34.0);
      mata *= smoothstep(0.2, 0.3, hoja + 0.35 * mata);
      c = mix(c, cA * (0.45 + 1.0 * mix(hoja, 0.5, lejos)), mata);
      alturaF += 0.05 * hoja * mata * (1.0 - lejos);
      rugosidadF = mix(rugosidadF, 0.8, mata);
    } else if (tA.x < 12.5) {                            // cadena de sillares en la esquina
      float fila = floor(p.y / 0.32);
      float ancho = mod(fila, 2.0) > 0.5 ? oA.z : oA.z * 0.6;
      float x = tA.w > 0.5 ? oA.z * 0.5 - q.x : q.x + oA.z * 0.5;
      float s = 1.0 - smoothstep(ancho - aa.x, ancho + aa.x, x);
      float j = 1.0 - smoothstep(0.012, 0.012 + aa.y, abs(fract(p.y / 0.32 + 0.5) - 0.5) * 0.32);
      c = mix(c, cA * (0.88 + 0.2 * azar1(fila * 3.1)) * (1.0 - 0.35 * j * (1.0 - lejos)), s);
      alturaF += 0.012 * s * (1.0 - j);
    } else {                                             // celosía de ladrillo: huecos al tresbolillo
      vec2 g = vec2(q.x / 0.3 + 0.5 * mod(floor(q.y / 0.14), 2.0), q.y / 0.14);
      vec2 f = abs(fract(g) - 0.5);
      float h = (1.0 - smoothstep(0.24, 0.24 + aa.x * 4.0, f.x)) * (1.0 - smoothstep(0.3, 0.3 + aa.y * 7.0, f.y));
      c = mix(c, vec3(0.03), mix(h, 0.3, lejos));
      alturaF -= 0.06 * h * (1.0 - lejos);
    }
  }

  if (toca >= 0) {
    vec4 o = dato(suyo + toca * 2);
    vec4 t = dato(suyo + toca * 2 + 1);
    vec3 c1 = colorReceta(t.y);
    vec3 c2 = colorReceta(t.z);
    float reja = mod(floor(t.w / 8.0), 4.0);
    float hojas = mod(floor(t.w / 32.0), 8.0);
    float bajada = mod(floor(t.w / 256.0), 16.0) / 10.0;
    float flecha = floor(t.w / 4096.0) / 20.0;           // arco de arriba
    vec2 q = vec2(p.x - o.x, p.y - o.y);                 // desde el centro de abajo del hueco
    float w = o.z; float h = o.w;
    float hueco = caja(q, vec2(-w * 0.5, 0.0), vec2(w * 0.5, h), aa * mix(1.0, 0.3, volumen));
    float r = length(vec2(q.x, q.y - h * 0.5));
    if (flecha > 0.01) {
      float R = (w * w * 0.25 + flecha * flecha) / (2.0 * flecha);
      float fuera = length(vec2(q.x, q.y - h + R)) - R;
      if (q.y > h - flecha) hueco *= 1.0 - smoothstep(-aa.y, aa.y, fuera);
    }
    if (t.x > 5.5 && t.x < 6.5) hueco = 1.0 - smoothstep(w * 0.5 - aa.x, w * 0.5 + aa.x, r);
    vec3 col = c1;
    float rug = 0.6;
    float met = 0.0;
    float hh = -0.1 * hundir;
    float vid = 0.0;
    if (t.x < 1.5 || (t.x > 5.5 && t.x < 6.5)) {         // ventana u ojo de buey
      float hoja = w / max(hojas, 1.0);
      float bx = min(mod(q.x + w * 0.5, hoja), hoja - mod(q.x + w * 0.5, hoja));
      float by = min(q.y, h - q.y);
      float marco = 1.0 - smoothstep(0.05 - aa.x, 0.05 + aa.x, min(bx, by));
      if (t.x > 5.5) marco = smoothstep(w * 0.5 - 0.09 - aa.x, w * 0.5 - 0.09 + aa.x, r);
      vec3 cristal = vec3(0.035, 0.05, 0.065) + 0.05 * q.y / h;
      float tapa = step(h * (1.0 - bajada), q.y) * step(t.x, 1.5);
      vec3 lama = c1 * (0.88 + 0.12 * cos(q.y * 6.2831 / 0.05) * (1.0 - lejos));
      col = mix(mix(cristal, c2, marco), lama, tapa);
      vid = hueco * (1.0 - marco) * (1.0 - tapa);
      hh += 0.02 * marco + 0.012 * tapa;
      rug = mix(0.45, 0.6, tapa);
      float suerte = azar2(vec2(float(toca) * 3.7 + semilla, float(fila)));
      // Escaparates (ancho, sin persiana y a pie de calle): se encienden antes y en blanco
      float escaparate = step(1.95, w) * step(bajada, 0.05) * step(o.y, 0.9);
      luzFachada = step(suerte, mix(uVentanasEncendidas, min(uVentanasEncendidas * 3.0, 0.85), escaparate)) * (vid + 0.12 * tapa * hueco) * mix(1.0, 0.45, escaparate);
      colorLuzFachada = escaparate > 0.5 ? vec3(1.0, 0.93, 0.82) : fract(suerte * 91.7) < 0.75 ? vec3(1.0, 0.66, 0.34) : vec3(1.0, 0.84, 0.6);
    } else if (t.x < 2.5) {                              // puerta con cuarterones
      vec2 cu = vec2(abs(q.x) - w * 0.25, mod(q.y, h * 0.5) - h * 0.25);
      float borde = max(abs(cu.x) - w * 0.17, abs(cu.y) - h * 0.18);
      float ranura = (1.0 - smoothstep(0.012, 0.012 + aa.x, abs(borde))) * (1.0 - lejos);
      col = c1 * (0.92 + 0.12 * ruidoF(vec2(p.x * 30.0, p.y * 2.0))) * (1.0 - 0.35 * ranura);
      hh -= 0.006 * ranura;
    } else if (t.x < 3.5) {                              // garaje: lamas, tablas, paneles o chapa
      float paso = hojas < 1.5 ? 0.1 : (hojas < 2.5 ? 0.12 : (hojas < 3.5 ? 0.5 : 0.16));
      float eje = hojas < 1.5 || (hojas > 2.5 && hojas < 3.5) ? q.y : q.x;
      float ae = eje == q.y ? aa.y : aa.x;
      float ra = barras(eje, paso, 0.01, ae);
      col = c1 * (1.0 - 0.3 * ra);
      hh -= 0.01 * ra * (1.0 - lejos);
      if (hojas > 3.5) {                                 // dos hojas de chapa, con su puerta
        float jun = 1.0 - smoothstep(0.012, 0.012 + aa.x, abs(q.x));
        col *= 1.0 - 0.45 * jun;
      }
      rug = 0.5; met = hojas < 2.5 ? 0.0 : 0.15;
    } else {                                             // puerta con cortina
      float pl = 0.5 + 0.5 * cos(q.x * 6.2831 / 0.13 + 1.5 * ruidoF(p * 2.0));
      col = c1 * (0.72 + 0.35 * mix(pl, 0.5, lejos));
      hh += 0.012 * pl * (1.0 - lejos);
      rug = 0.95;
    }
    if (reja > 0.5) {
      float hier = max(barras(q.x, 0.12, 0.007, aa.x), 1.0 - smoothstep(0.012, 0.012 + aa.y, abs(mod(q.y + 0.2, 0.42) - 0.2)));
      if (reja > 2.5) hier = max(barras(q.x, 0.15, 0.008, aa.x), barras(q.y, 0.15, 0.008, aa.y));
      else if (reja > 1.5) {
        vec2 z = vec2(fract(q.x / 0.24) - 0.5, fract(q.y / 0.42) - 0.5) * vec2(0.24, 0.42);
        hier = max(hier, (1.0 - smoothstep(0.008, 0.008 + aa.x, abs(length(z) - 0.085))) * (1.0 - lejos));
      }
      col = mix(col, vec3(0.03), hier);
      vid *= 1.0 - hier;
      luzFachada *= 1.0 - hier;
      hh = mix(hh, 0.02, hier);
    }
    c = mix(c, col * mix(1.0, sombra, 0.6), hueco);
    alturaF = mix(alturaF, hh, hueco);
    rugosidadF = mix(rugosidadF, rug, hueco);
    metalF = mix(metalF, met, hueco);
    vidrio = vid;
  }
  if (rejaB >= 0 && volumen < 0.5) {
    vec4 o = dato(suyo + rejaB * 2);
    vec4 t = dato(suyo + rejaB * 2 + 1);
    float hier = dibujaBaranda(vec2(p.x - o.x + o.z * 0.5, p.y - o.y), o.zw, t.w, aa);
    c = mix(c, colorReceta(t.y), hier);
    vidrio *= 1.0 - hier;
    luzFachada *= 1.0 - hier;
    alturaF = mix(alturaF, 0.04, hier);
  }
  if (portal > luzFachada) { luzFachada = portal; colorLuzFachada = vec3(1.0, 0.74, 0.44); }
  return c;
}

vec3 fachada(vec3 base, out float vidrio) {
  vidrio = 0.0;
  luzFachada = 0.0;
  alturaF = 0.0;
  rugosidadF = 0.9;
  metalF = 0.0;
  int receta = int(vMuro2.x * 0.25 + 0.01);
  if (receta > 0) return fachadaReceta(receta, step(1.5, mod(vMuro2.x, 4.0)), vidrio);
#ifndef FACHADA_SIMPLE
  if (vMuro2.z > 6.5) {                                  // barandilla con volumen: aMuro = (alto, –, ancho, –)
    vec2 ab = max(fwidth(vUvMuro) * 0.8, vec2(0.001));
    float hierro = dibujaBaranda(vUvMuro, vMuro.zx, vMuro2.z - 7.0, ab);
    // Los barrotes finos se deshacen en puntos en vez de desaparecer al alejarse
    if (hierro < 0.15 + 0.7 * azar2(floor(gl_FragCoord.xy))) discard;
    rugosidadF = 0.5;
    metalF = 0.3;
    return base;
  }
#endif
  vec2 p = vUvMuro;
  float alto = vMuro.x;
  float plantas = max(vMuro.y, 1.0);
  float largo = vMuro.z;
  float semilla = vMuro.w;
  float aCalle = mod(vMuro2.x, 2.0);
  float medianera = vMuro2.y;
  float estilo = vMuro2.z;
  float semillaMuro = semilla + vMuro2.w * 7.31;
  float marcasReal = floor(vReal.w / 10.0 + 0.001);
  bool real = marcasReal > 0.5;
  bool balconesReal = real && mod(floor(marcasReal / 2.0), 2.0) > 0.5;
  bool rejasReal = real && mod(floor(marcasReal / 4.0), 2.0) > 0.5;
  float altoZocaloReal = vReal.w - marcasReal * 10.0;
  vec2 aa = max(fwidth(p) * 0.8, vec2(0.002));
  float lejos = smoothstep(0.02, 0.08, max(aa.x, aa.y)); // 1 = detalle fino invisible

  vec3 c = base * (0.97 + 0.06 * azar2(floor(p * vec2(0.5, 0.9)) + semilla));
  float pie = mix(0.80, 1.0, smoothstep(0.0, 0.7, p.y));       // suciedad y sombra al pie
  float cornisa = 1.0 - 0.18 * caja(p, vec2(-1.0, alto - 0.28), vec2(largo + 1.0, alto - 0.12), aa);

  // --- Porche / tejavana: estructura abierta con pilares y viga
  if (estilo > 4.5) {
    float paso = largo / max(1.0, floor(largo / 3.5));
    float xm = mod(p.x, paso);
    float pilar = 1.0 - smoothstep(0.32 - aa.x, 0.32 + aa.x, min(xm, paso - xm) * 2.0);
    float viga = smoothstep(alto - 0.5 - aa.y, alto - 0.5 + aa.y, p.y);
    float macizo = max(max(pilar, viga), medianera);
    return mix(vec3(0.045, 0.04, 0.035), c * pie, macizo);
  }

  // --- Hormigón (frontón, depósitos, silos): paños con juntas
  if (estilo > 3.5) {
    float junta = 1.0 - smoothstep(0.0, 0.03 + aa.x, abs(fract(p.x / 3.0) - 0.5) * 3.0 - 1.47);
    alturaF = (-0.012 * junta + 0.002 * (ruidoF(p * 40.0 + semilla) - 0.5)) * (1.0 - lejos)
      + 0.03 * (1.0 - cornisa) / 0.18;
    rugosidadF = 0.95;
    return c * pie * (1.0 - 0.12 * junta * (1.0 - lejos)) * cornisa;
  }

  // --- Nave: chapa nervada, portón grande a la calle y banda de ventanas alta
  if (estilo > 2.5) {
    float nervio = 0.5 + 0.5 * cos(p.x * 6.2831 / 0.3);
    c *= 1.0 - 0.10 * nervio * (1.0 - lejos);
    // Chapa lacada: onda de 2 cm, algo metálica y bastante lisa
    alturaF = 0.02 * nervio * (1.0 - lejos);
    rugosidadF = 0.45;
    metalF = 0.35;
    float banda = caja(p, vec2(0.6, alto - 1.6), vec2(largo - 0.6, alto - 0.9), aa) * step(0.5, azar1(semilla * 3.3));
    c = mix(c, vec3(0.12, 0.15, 0.17), banda * 0.9);
    vidrio = banda;
    luzFachada = banda * step(azar1(semilla * 5.9), uVentanasEncendidas * 0.5);   // fluorescentes
    colorLuzFachada = vec3(0.8, 0.9, 1.0);
    if (aCalle > 0.5 && medianera < 0.5 && largo > 6.0) {
      float x = p.x - largo * 0.5;
      float porton = caja(vec2(x, p.y), vec2(-2.2, 0.0), vec2(2.2, min(4.5, alto - 1.0)), aa);
      vec3 colPorton = vec3(0.42, 0.44, 0.46) * (0.92 + 0.08 * cos(p.y * 6.2831 / 0.2));
      c = mix(c, colPorton, porton);
      alturaF = mix(alturaF, -0.05 + 0.008 * cos(p.y * 6.2831 / 0.2) * (1.0 - lejos), porton);
    }
    return c * pie;
  }

  // --- Enfoscado, ladrillo y piedra (cada casa con sus medidas, aparejo, textura y edad)
  float altoPlantaF = clamp((alto - 0.5) / plantas, 2.5, 4.5);
  if (estilo > 0.5 && estilo < 1.5) c = ladrillos(p, base, semilla, aa, lejos);
  else if (estilo > 1.5) c = piedras(p, base, semilla, aa, lejos, largo);
  else {
    c = enfoscado(p, c, semilla, aa, lejos, alto);
    // Planta baja de otro material en algunas casas (ladrillo o aplacado de piedra)
    float bajaDistinta = azar1(semilla * 15.3);
    if (bajaDistinta < 0.18 && p.y < altoPlantaF && !real) {
      c = bajaDistinta < 0.09 ? ladrillos(p, vec3(0.58, 0.33, 0.22), semilla + 1.0, aa, lejos)
                              : piedras(p, vec3(0.66, 0.6, 0.5), semilla + 2.0, aa, lejos, largo);
      hTex += 0.015;   // el aplacado sobresale del enfoscado
    }
  }
  alturaF = hTex;
  rugosidadF = rTex;
  // Zócalo: gris de piedra con placas, el color de la fachada más oscuro, aplacado de piedra
  // irregular o ninguno (en ladrillo y piedra, solo a veces)
  float tipoZocalo = azar1(semilla * 4.7);
  float hayZocalo = estilo < 0.5 ? step(tipoZocalo, 0.85) : step(tipoZocalo, 0.3);
  float altoZocalo = mix(0.45, 1.1, azar1(semilla * 2.1));
  float zona = (1.0 - smoothstep(altoZocalo - aa.y, altoZocalo + aa.y, p.y)) * hayZocalo;
  vec3 colZocalo;
  float hZ = 0.008;
  float rZ = 0.8;
  if (tipoZocalo < 0.3) {
    vec2 placa = vec2(p.x / 0.6, p.y / 0.4);
    float j = max(1.0 - smoothstep(0.0, 0.02 + aa.x * 2.0, fract(placa.x)), 1.0 - smoothstep(0.0, 0.03 + aa.y * 3.0, fract(placa.y)));
    colZocalo = vec3(0.42, 0.40, 0.37) * (0.92 + 0.12 * azar2(floor(placa) + semilla));
    colZocalo = mix(colZocalo, colZocalo * 0.7, j * (1.0 - lejos));
    hZ = 0.02 - 0.006 * j * (1.0 - lejos);   // placas de piedra pulida, más lisas
    rZ = 0.55;
  } else if (tipoZocalo < 0.6) {
    colZocalo = base * 0.62;
  } else {
    colZocalo = piedras(p, vec3(0.6, 0.55, 0.47), semilla + 5.0, aa, lejos, largo);
    hZ = hTex + 0.02;
    rZ = rTex;
  }
  if (real && altoZocaloReal > 0.05) {
    // Zócalo pintado del color de la foto, con algo de desgaste
    zona = 1.0 - smoothstep(altoZocaloReal - aa.y, altoZocaloReal + aa.y, p.y);
    colZocalo = vReal.rgb * (0.94 + 0.12 * fbmF(p * 3.0 + semilla));
    hZ = 0.01;
    rZ = 0.7;
  }
  c = mix(c, colZocalo, zona);
  alturaF = mix(alturaF, hZ, zona) + 0.04 * (1.0 - cornisa) / 0.18;   // cornisa saliente
  rugosidadF = mix(rugosidadF, rZ, zona);
  rugosidadF = mix(1.0, rugosidadF, pie);   // pie sucio: mate
  c *= pie * cornisa;

  if (medianera > 0.5) return c * 0.94;   // muro ciego pegado al vecino

  // --- Huecos: rejilla de vanos por planta
  float altoPlanta = clamp((alto - 0.5) / plantas, 2.5, 4.5);
  float planta = floor(p.y / altoPlanta);
  if (planta >= plantas || p.y < 0.0) return c;
  float y = p.y - planta * altoPlanta;
  float anchoVano = mix(2.6, 3.8, azar1(semilla * 13.1));
  float nVanos = max(1.0, floor(largo / anchoVano));
  float anchoReal = largo / nVanos;
  float vano = clamp(floor(p.x / anchoReal), 0.0, nVanos - 1.0);
  float x = p.x - (vano + 0.5) * anchoReal;
  float suerte = azar2(vec2(vano * 1.7 + semillaMuro, planta * 3.1 + semillaMuro * 0.37));
  bool baja = planta < 0.5;

  // Planta baja a la calle: puerta o portón de garaje
  if (baja && aCalle > 0.5 && suerte < 0.45) {
    bool garaje = suerte < 0.17 && anchoReal >= 3.0;
    float w = garaje ? 2.5 : 1.0;
    float h = garaje ? min(2.4, altoPlanta - 0.3) : min(2.2, altoPlanta - 0.3);
    float hueco = caja(vec2(x, y), vec2(-w * 0.5, 0.0), vec2(w * 0.5, h), aa);
    float marco = caja(vec2(x, y), vec2(-w * 0.5 - 0.09, 0.0), vec2(w * 0.5 + 0.09, h + 0.09), aa) - hueco;
    vec3 colHueco = garaje
      ? vec3(0.52, 0.53, 0.55) * (0.9 + 0.1 * cos(y * 6.2831 / 0.12) * (1.0 - lejos))
      : (azar1(semilla * 2.9) < 0.6 ? vec3(0.30, 0.18, 0.09) : vec3(0.15, 0.24, 0.17));
    c = mix(c, c * 0.72, marco);
    // Puerta hundida en el muro con marco saliente; portón de lamas de chapa
    alturaF = mix(alturaF, alturaF + 0.015, marco);
    alturaF = mix(alturaF, -0.1 + (garaje ? 0.006 * cos(y * 6.2831 / 0.12) * (1.0 - lejos) : 0.0), hueco);
    rugosidadF = mix(rugosidadF, garaje ? 0.5 : 0.65, hueco);
    metalF = garaje ? 0.4 * hueco : 0.0;
    return mix(c, colHueco, hueco);
  }
  if (suerte > 0.88 && !(real && aCalle > 0.5)) return c;  // vano ciego

  float anchoV = min(mix(0.9, 1.4, azar1(semilla * 7.3)), anchoReal - 0.6);
  float altoV = min(mix(1.1, 1.45, azar1(semilla * 3.7)), altoPlanta - 1.1);
  if (anchoV < 0.5 || altoV < 0.6) return c;
  float alfeizar = min(0.95, altoPlanta - altoV - 0.25);
  bool balcon = !baja && (balconesReal && aCalle > 0.5 ? true : azar1(semilla * 5.5) > 0.45 && suerte < 0.55);
  float y0 = balcon ? 0.08 : alfeizar;
  float y1 = alfeizar + altoV;
  float w = balcon ? max(anchoV, 0.9) : anchoV;

  float hueco = caja(vec2(x, y), vec2(-w * 0.5, y0), vec2(w * 0.5, y1), aa);
  float marco = caja(vec2(x, y), vec2(-w * 0.5 - 0.07, y0 - 0.07), vec2(w * 0.5 + 0.07, y1 + 0.07), aa) - hueco;
  float bajada = azar2(vec2(suerte, semilla)) * 0.8;
  float persiana = hueco * step(y1 - (y1 - y0) * bajada, y);
  vec3 colPersiana = colorPersiana(azar1(semilla * 11.0))
    * (0.9 + 0.1 * cos(y * 6.2831 / 0.05) * (1.0 - lejos));
  vec3 colVidrio = vec3(0.05, 0.07, 0.09) + 0.07 * clamp((y - y0) / max(y1 - y0, 0.1), 0.0, 1.0);

  float tm = azar1(semilla * 17.9);
  vec3 colMarco = tm < 0.4 ? vec3(0.93, 0.92, 0.88) : (tm < 0.55 ? vec3(0.82, 0.7, 0.5)
    : (tm < 0.7 ? vec3(0.62, 0.6, 0.56) : (tm < 0.8 ? vec3(0.6, 0.34, 0.22) : c * 0.85)));
  c = mix(c, mix(c, colMarco, 0.75), marco);
  c = mix(c, colVidrio, hueco);
  c = mix(c, colPersiana, persiana);
  vidrio = clamp(hueco - persiana, 0.0, 1.0);
  // Ventana metida en el muro (mocheta), marco saliente y lamas de la persiana
  alturaF = mix(alturaF, alturaF + 0.012, marco);
  alturaF = mix(alturaF, -0.08, hueco);
  alturaF = mix(alturaF, -0.07 + 0.003 * cos(y * 6.2831 / 0.05) * (1.0 - smoothstep(0.004, 0.012, aa.y)), persiana);
  rugosidadF = mix(rugosidadF, 0.5, marco);
  rugosidadF = mix(rugosidadF, 0.6, persiana);

  if (balcon) {
    float losa = caja(vec2(x, y), vec2(-w * 0.5 - 0.3, y0 - 0.14), vec2(w * 0.5 + 0.3, y0), aa);
    float zona = caja(vec2(x, y), vec2(-w * 0.5 - 0.25, y0), vec2(w * 0.5 + 0.25, y0 + 0.95), aa);
    float barrote = 1.0 - smoothstep(0.12, 0.3, abs(fract(x / 0.12) - 0.5) * 2.0);
    float pasamanos = caja(vec2(x, y), vec2(-w * 0.5 - 0.25, y0 + 0.88), vec2(w * 0.5 + 0.25, y0 + 0.95), aa);
    float hierro = zona * max(mix(barrote, 0.35, lejos), pasamanos);
    c = mix(c, vec3(0.38, 0.37, 0.35), losa);
    c = mix(c, vec3(0.05, 0.05, 0.05), hierro);
    vidrio *= 1.0 - hierro;
    // Losa volada y barandilla de hierro (forja pintada: algo metálica)
    alturaF = mix(alturaF, 0.1, losa);
    alturaF = mix(alturaF, 0.04, hierro);
    rugosidadF = mix(rugosidadF, 0.45, hierro);
    metalF = max(metalF, hierro * 0.6);
  }
  if (baja && rejasReal && aCalle > 0.5) {
    // Reja de forja sobre la ventana de la planta baja
    float zonaR = caja(vec2(x, y), vec2(-w * 0.5 - 0.06, y0 - 0.06), vec2(w * 0.5 + 0.06, y1 + 0.06), aa);
    float barra = 1.0 - smoothstep(0.1, 0.28, abs(fract(x / 0.13) - 0.5) * 2.0);
    float travesano = 1.0 - smoothstep(0.0, 0.03 + aa.y, abs(fract((y - y0) / ((y1 - y0) / 3.0) + 0.5) - 0.5) * (y1 - y0) / 3.0);
    float hierroR = zonaR * max(mix(barra, 0.3, lejos), travesano);
    c = mix(c, vec3(0.06, 0.06, 0.06), hierroR);
    vidrio *= 1.0 - hierroR;
    alturaF = mix(alturaF, 0.03, hierroR);
    rugosidadF = mix(rugosidadF, 0.45, hierroR);
    metalF = max(metalF, hierroR * 0.6);
  }
  // Luz de dentro: por el vidrio y, poca, entre las lamas de la persiana
  float suerteLuz = azar2(vec2(vano * 3.7 + semillaMuro * 0.11, planta * 5.3 + semilla));
  luzFachada = step(suerteLuz, uVentanasEncendidas) * (vidrio + 0.12 * persiana);
  float tono = azar1(suerteLuz * 91.7);
  colorLuzFachada = tono < 0.75 ? vec3(1.0, 0.66, 0.34) : (tono < 0.92 ? vec3(1.0, 0.84, 0.6) : vec3(0.55, 0.7, 1.0));
  return c;
}
`;
