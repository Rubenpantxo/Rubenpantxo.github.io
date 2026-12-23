import{F as e,Mt as t,O as n,P as r,Rt as i,V as a,Vt as o,_t as s,an as c,cn as l,ct as u,ln as d,mt as f,q as p,st as m,un as h}from"./librerias-BOsNEIAk.js";import{i as g,t as _}from"./agricultura-C9vYeb80.js";async function v(e){let t=await fetch(e);if(!t.ok)throw Error(`No se pudo leer ${e}`);let n=await t.json(),r=new Map(n.parcelas.map(e=>[e.ref,e]));return{...n,porRef:r}}function y(e,t,n){let[r,i,a,o]=e.caja;if(t<r||t>a||n<i||n>o)return!1;let s=!1;for(let r of e.partes)for(let e of r)for(let r=0,i=e.length-1;r<e.length;i=r++){let[a,o]=e[r],[c,l]=e[i];o>n!=l>n&&t<(c-a)*(n-o)/(l-o)+a&&(s=!s)}return s}var b={trigo:{nombre:`Trigo`,curva:[[0,0,0,0,[120,104,80],[120,150,70],0,`Sembrado`],[14,.03,.12,0,[118,150,72],[120,150,70],0,`Nascencia`],[35,.09,.34,0,[88,122,56],[120,150,70],0,`Ahijado`],[105,.2,.75,0,[70,102,48],[104,132,66],0,null],[125,.38,.9,0,[66,100,50],[104,132,66],0,`Encañado`],[165,.82,.97,.6,[72,106,60],[138,158,98],0,`Espigado`],[182,.88,.97,1,[88,116,64],[162,170,112],.05,`Floración`],[200,.88,.96,1,[150,156,78],[184,178,106],.1,`Llenado del grano`],[222,.86,.93,1,[196,166,96],[214,176,104],.18,`Madura`],[240,.84,.92,1,[182,152,92],[204,166,100],.22,null]],madura:222,rendimientoKgHa:6500,pesoLitroKg:.78},cebada:{nombre:`Cebada`,curva:[[0,0,0,0,[120,104,80],[120,150,70],0,`Sembrado`],[12,.03,.12,0,[122,154,76],[120,150,70],0,`Nascencia`],[32,.09,.32,0,[92,126,58],[120,150,70],0,`Ahijado`],[95,.2,.75,0,[76,108,52],[108,136,68],0,null],[115,.36,.9,0,[72,106,54],[108,136,68],0,`Encañado`],[150,.76,.96,.6,[80,112,64],[146,162,104],0,`Espigado`],[165,.8,.96,1,[100,122,68],[168,172,116],.15,`Floración`],[182,.8,.95,1,[168,166,92],[186,178,108],.45,`Llenado del grano`],[205,.76,.92,1,[214,196,136],[224,204,146],.85,`Madura`],[225,.74,.9,1,[200,182,128],[212,192,138],.9,null]],madura:205,rendimientoKgHa:5800,pesoLitroKg:.66},cebolla:{nombre:`Cebolla`,curva:[[0,0,0,0,[120,104,80],[120,150,70],0,`Sembrada`],[18,.04,.06,0,[124,162,76],[120,150,70],0,`Nascencia`],[45,.14,.2,0,[96,146,64],[120,150,70],0,`Hojas`],[90,.42,.5,0,[78,132,58],[120,150,70],0,`Bulbificación`],[125,.55,.62,0,[84,134,58],[120,150,70],.05,`Engrosado del bulbo`],[148,.5,.58,0,[128,148,66],[120,150,70],.55,`Tumbado`],[165,.26,.4,0,[176,150,84],[120,150,70],1,`Madura`],[185,.2,.34,0,[168,138,80],[120,150,70],1,null]],madura:165,rendimientoKgHa:55e3,pesoLitroKg:.62,arrancable:!0},brocoli:{nombre:`Brócoli`,curva:[[0,.04,.03,0,[110,140,90],[150,180,110],0,`Plantado`],[14,.12,.25,0,[96,138,98],[150,180,110],0,`Arraigado`],[40,.35,.72,0,[84,128,98],[150,180,110],0,`Hojas`],[68,.55,.95,.35,[78,120,96],[138,176,96],0,`Formando la pella`],[90,.6,.97,1,[76,116,92],[128,172,92],0,`Pella en su punto`],[110,.6,.95,1,[92,120,80],[160,170,80],0,`Se pasa`]],madura:90,recoleccion:`mano`,rendimientoKgHa:12e3,pesoLitroKg:.4},alcachofa:{nombre:`Alcachofa`,curva:[[0,.05,.03,0,[120,130,100],[128,140,110],0,`Zueca plantada`],[25,.2,.3,0,[126,148,118],[128,140,110],0,`Brotando`],[60,.55,.7,0,[118,142,118],[128,140,110],0,`Matas`],[95,.85,.95,.4,[112,138,114],[120,130,120],0,`Alcachofas formándose`],[120,.95,.98,1,[108,134,110],[118,126,122],0,`Alcachofas en su punto`],[150,.95,.96,1,[120,132,100],[132,124,100],0,`Se abren`]],madura:120,recoleccion:`mano`,perenne:!0,edadRebrote:95,rendimientoKgHa:4e3,pesoLitroKg:.3},esparrago:{nombre:`Espárrago`,curva:[[0,.02,.02,0,[120,110,80],[200,190,150],0,`Garras plantadas`],[30,.08,.1,0,[118,150,80],[200,190,150],0,`Brotando`],[70,.5,.35,0,[96,140,74],[200,190,150],0,`Frondes`],[100,.85,.55,.5,[92,132,70],[214,204,160],0,`Turiones en su punto`],[130,.9,.6,1,[96,128,68],[214,204,160],0,null],[170,.8,.5,1,[150,140,70],[214,204,160],0,`Frondes amarilleando`]],madura:100,recoleccion:`mano`,perenne:!0,edadRebrote:70,rendimientoKgHa:1500,pesoLitroKg:.5}},x={alto:{radio:32,separacion:.3},medio:{radio:24,separacion:.34},bajo:{radio:14,separacion:.42},ancho:.42,alturaMinimaDosel:.12,pasoDoselFinoM:.5,doselFinoHastaHa:3},S=250;function C({dia:e=_.reloj.diaInicial,segundosPorDia:t=_.reloj.segundosPorDia}={}){let n={value:0},r=e,i=new Set,a=e=>{let t=Math.floor(r);if(r=Math.max(0,e),n.value=r%255,Math.floor(r)!==t)for(let e of i)e(Math.floor(r),Math.floor(r)-t)};return a(e),{uHoy:n,get hoy(){return r},get dia(){return Math.floor(r)},get fraccion(){return r-Math.floor(r)},get segundosParaManana(){return(1-(r-Math.floor(r)))*t},get byte(){return Math.floor(r)%255+1},avanza(e){a(r+e/t)},pasaDias(e){a(Math.floor(r)+e+(r-Math.floor(r)))},pon:a,alCambiarDia(e){return i.add(e),()=>i.delete(e)}}}var w=(e,t)=>e?((t-(e-1))%255+255)%255:null;function T(e,t,n=1){let{cultivo:r,interior:i}=e,a=Math.floor(t),o=a-n,s=0;for(let e=0;e<i.length;e++){let t=r[e*4+1];t&&((o-(t-1))%255+255)%255+n>S&&(r[e*4+1]=((a-S)%255+255)%255+1,s++)}return s&&e.marcaCambio(0,0,e.ancho-1,e.alto-1),s}var E=t=>new e().setRGB(t[0]/255,t[1]/255,t[2]/255,o),D=new Map;function O(e){if(D.has(e))return D.get(e);let t=b[e],n=[],r=[],i=[];for(let e=0;e<10;e++){let a=t.curva[Math.min(e,t.curva.length-1)],o=Math.max(0,e-t.curva.length+1)*1e3;n.push(new h(a[0]+o,a[1],a[2],a[3]));let s=E(a[4]);r.push(new h(s.r,s.g,s.b,a[6]));let c=E(a[5]);i.push(new d(c.r,c.g,c.b))}let a={uCurva:{value:n},uHoja:{value:r},uEspiga:{value:i}};return D.set(e,a),a}function k(e,t){let n=b[e],r=n.curva,i=0;for(let e=1;e<r.length;e++)t>=r[e][0]&&(i=e);let a=Math.min(i+1,r.length-1),o=a===i?0:Math.min(1,Math.max(0,(t-r[i][0])/(r[a][0]-r[i][0]))),s=r[0][7];for(let e=0;e<=i;e++)r[e][7]&&(s=r[e][7]);let c=null;for(let e=i+1;e<r.length;e++)if(r[e][7]){c={etapa:r[e][7],enDias:Math.max(0,Math.ceil(r[e][0]-t))};break}return{altura:r[i][1]+(r[a][1]-r[i][1])*o,cobertura:r[i][2]+(r[a][2]-r[i][2])*o,espiga:r[i][3]+(r[a][3]-r[i][3])*o,etapa:s,siguiente:c,madura:t>=n.madura}}var A=`
uniform float uHoy;
uniform vec4 uCurva[10];
uniform vec4 uHoja[10];
uniform vec3 uEspiga[10];
float azarC(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ruidoC(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(azarC(i), azarC(i + vec2(1, 0)), f.x), mix(azarC(i + vec2(0, 1)), azarC(i + vec2(1, 1)), f.x), f.y);
}
float fbmC(vec2 p) { return 0.5 * ruidoC(p) + 0.3 * ruidoC(p * 2.03 + 3.1) + 0.2 * ruidoC(p * 4.07 + 7.7); }
// Fase del cultivo a una edad: altura, cobertura, espiga, color de hoja (y cabeceo en .w), color de espiga
struct Fase { float altura; float cobertura; float espiga; vec4 hoja; vec3 colEspiga; };
Fase faseDe(float edad) {
  int k = 0;
  for (int i = 1; i < 10; i++) { if (edad >= uCurva[i].x) k = i; }
  int k1 = min(k + 1, 9);
  float t = k1 == k ? 0.0 : clamp((edad - uCurva[k].x) / max(uCurva[k1].x - uCurva[k].x, 1e-3), 0.0, 1.0);
  vec4 c = mix(uCurva[k], uCurva[k1], t);
  Fase f;
  f.altura = c.y; f.cobertura = c.z; f.espiga = c.w;
  f.hoja = mix(uHoja[k], uHoja[k1], t);
  f.colEspiga = mix(uEspiga[k], uEspiga[k1], t);
  return f;
}
// Píxel de máscara de un punto (o -1 si cae fuera)
ivec2 pixelDe(vec2 p) {
  vec2 q = (p - uMascara.xy) / uMascara.zw / uTexel;
  ivec2 i = ivec2(floor(q));
  ivec2 n = ivec2(floor(1.0 / uTexel + 0.5));
  return (i.x < 0 || i.y < 0 || i.x >= n.x || i.y >= n.y) ? ivec2(-1) : i;
}
// Edad (días) de lo sembrado en un punto; negativa si no hay nada sembrado
float edadEn(vec2 p) {
  ivec2 i = pixelDe(p);
  if (i.x < 0) return -1.0;
  float b = floor(texelFetch(uCultivo, i, 0).g * 255.0 + 0.5);
  if (b < 0.5) return -1.0;
  return mod(uHoy - (b - 1.0) + 255.0, 255.0);
}
// Edad con el borde de lo sembrado suavizado (sin la escalera de los píxeles): mira los 2 × 2
// píxeles vecinos; dentro si la mezcla de «sembrado sí / no» pasa de «umbral». La edad es la del
// píxel sembrado más cercano. Negativa si no hay nada.
float edadSuave(vec2 p, float umbral) {
  vec2 q = (p - uMascara.xy) / uMascara.zw / uTexel - 0.5;
  ivec2 i0 = ivec2(floor(q));
  vec2 f = q - vec2(i0);
  ivec2 n = ivec2(floor(1.0 / uTexel + 0.5));
  float b00 = 0.0; float b10 = 0.0; float b01 = 0.0; float b11 = 0.0;
  if (i0.x >= 0 && i0.y >= 0 && i0.x + 1 < n.x && i0.y + 1 < n.y) {
    b00 = floor(texelFetch(uCultivo, i0, 0).g * 255.0 + 0.5);
    b10 = floor(texelFetch(uCultivo, i0 + ivec2(1, 0), 0).g * 255.0 + 0.5);
    b01 = floor(texelFetch(uCultivo, i0 + ivec2(0, 1), 0).g * 255.0 + 0.5);
    b11 = floor(texelFetch(uCultivo, i0 + ivec2(1, 1), 0).g * 255.0 + 0.5);
  }
  float s00 = step(0.5, b00); float s10 = step(0.5, b10); float s01 = step(0.5, b01); float s11 = step(0.5, b11);
  float hay = mix(mix(s00, s10, f.x), mix(s01, s11, f.x), f.y);
  if (hay < umbral) return -1.0;
  // El más cercano de los sembrados
  vec2 c = step(0.5, f);
  float b = c.y < 0.5 ? (c.x < 0.5 ? b00 : b10) : (c.x < 0.5 ? b01 : b11);
  if (b < 0.5) b = max(max(b00, b10), max(b01, b11));
  return mod(uHoy - (b - 1.0) + 255.0, 255.0);
}
// Agua que ha tenido el cultivo mientras crecía (A7, máscara «agua»: 0,5 = solo la lluvia)
uniform sampler2D uAgua;
// Vigor (0,36…1,34): tierra preparada y abonada crece más; rodales más altos y más bajos; con el
// agua de los riegos, hasta un 20 % más; con sed, hasta un 20 % menos
float vigorEn(vec2 p) {
  ivec2 i = pixelDe(p);
  vec4 lab = i.x < 0 ? vec4(0.0) : texelFetch(uLaboreo, i, 0);
  float agua = i.x < 0 ? 0.5 : texelFetch(uAgua, i, 0).r;
  float prep = max(smoothstep(0.3, 0.7, lab.r), smoothstep(0.3, 0.7, lab.g));
  float suelo = clamp(0.62 + 0.18 * prep + 0.25 * lab.b + 0.24 * (fbmC(p * 0.07) - 0.5), 0.45, 1.12);
  return suelo * (0.8 + 0.4 * agua);
}
`;function j(e,t,n=.5){return Math.min(1.12,Math.max(.45,.62+.18*e+.25*t))*(.8+.4*n)}var M=new Map;function N(e){if(!M.has(e)){let t=new Float32Array(256);for(let n=0;n<256;n++)t[n]=k(e,n).altura;M.set(e,t)}return M.get(e)}var P={arado:[104,84,64],gradeado:[150,128,101],abono:[226,224,214],surcoSiembra:[96,80,62],rastrojo:[196,176,128],paja:[214,190,132],humedo:[26,20,14],charco:[122,140,152]},F={surcoAradoM:.36,surcoGradeoM:.12,lineaSiembraM:.17,hileraPajaM:6,alturaArado:.09,alturaGradeo:.025,oscurecerHumedo:.55},I=t=>new e().setRGB(t[0]/255,t[1]/255,t[2]/255,o),L=`
varying vec3 vMundo;
uniform sampler2D uLaboreo, uCultivo, uDentro;
uniform vec4 uMascara;               // ox, oz, ancho en metros, alto en metros
uniform vec2 uTexel;                 // 1/ancho, 1/alto en píxeles de máscara
uniform vec3 uSol;                   // hacia el sol (mundo)
uniform vec3 uColArado, uColGradeo, uColAbono, uColSurco, uColRastrojo, uColPaja, uColHumedo, uColCharco;
uniform float uHayCultivo;
vec4 capaParcela = vec4(0.0);
${A}

float azarP(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ruidoP(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(azarP(i), azarP(i + vec2(1, 0)), f.x), mix(azarP(i + vec2(0, 1)), azarP(i + vec2(1, 1)), f.x), f.y);
}
float fbmP(vec2 p) { return 0.5 * ruidoP(p) + 0.3 * ruidoP(p * 2.03 + 3.1) + 0.2 * ruidoP(p * 4.07 + 7.7); }

// «Encima» (over) de una capa con alfa sobre lo que ya hay
void encima(inout vec4 base, vec3 color, float alfa) {
  float a = alfa + base.a * (1.0 - alfa);
  base.rgb = a > 1e-4 ? (color * alfa + base.rgb * base.a * (1.0 - alfa)) / a : base.rgb;
  base.a = a;
}

// Altura del arado: tiras volteadas (perfil asimétrico de vertedera) más terrones
float alturaArado(vec2 p, vec2 eje, vec2 lado, float detalle) {
  float s = dot(p, eje);
  // La tira no es recta ni igual de ancha: la vertedera va y viene con el terreno
  float u = dot(p, lado) / ${F.surcoAradoM.toFixed(3)} + (ruidoP(vec2(s * 0.35, 0.5)) - 0.5) * 0.9;
  float f = fract(u);
  float n = floor(u);
  float tira = pow(sin(3.14159 * pow(f, 0.65)), 0.7) * (0.75 + 0.5 * azarP(vec2(n, 3.0)));
  // Terrones: bultos de 10–30 cm que rompen la tira, y grumos pequeños de cerca
  float terron = smoothstep(0.35, 0.85, ruidoP(p * 4.0 + n * 1.7)) * 0.9 + fbmP(p * 9.0) * 0.4;
  terron += ruidoP(p * 23.0) * 0.35 * detalle;
  return (tira * 0.6 + terron * 0.55) * ${F.alturaArado.toFixed(3)};
}
float alturaGradeo(vec2 p, vec2 eje, vec2 lado, float detalle) {
  float u = dot(p, lado) / ${F.surcoGradeoM.toFixed(3)};
  float raya = 0.5 + 0.5 * sin(6.28318 * u + ruidoP(p * 0.7) * 2.0);
  float grumo = fbmP(p * 14.0) * detalle;
  return (raya * 0.5 * detalle + grumo * 0.6) * ${F.alturaGradeo.toFixed(3)};
}

// Luz difusa de una superficie con esa pendiente (1 = como el suelo llano)
float luzRelieve(vec2 grad) {
  vec3 n = normalize(vec3(-grad.x, 1.0, -grad.y));
  return clamp(dot(n, uSol) / max(uSol.y, 0.25), 0.25, 1.6);
}

void calculaParcela() {
  vec2 p = vMundo.xz;
  vec2 uv = (p - uMascara.xy) / uMascara.zw;
  float dentro = texture2D(uDentro, uv).r;
  if (dentro < 0.002) discard;
  vec4 lab = texture2D(uLaboreo, uv);
  vec4 cul = texture2D(uCultivo, uv);
  float arado = smoothstep(0.15, 0.85, lab.r);
  float gradeo = smoothstep(0.15, 0.85, lab.g);
  float abono = lab.b;
  float th = lab.a * 3.14159265;
  vec2 eje = vec2(cos(th), sin(th));               // dirección de la pasada
  vec2 lado = vec2(-eje.y, eje.x);
  float humedad = cul.r;
  float sembrado = step(0.002, cul.g);
  float cosechado = smoothstep(0.15, 0.85, cul.b);
  float rodada = cul.a;
  float da = max(length(fwidth(p)), 1e-4);         // metros por píxel de pantalla
  float detalle = 1.0 - smoothstep(0.02, 0.09, da);
  float e = 0.03;

  vec4 capa = vec4(0.0);

  // --- Arado: tiras volteadas y terrones, sombreados con el sol
  if (arado > 0.001) {
    float vista = 1.0 - smoothstep(0.08, 0.3, da);  // de lejos, el relieve se funde en color
    float h0 = alturaArado(p, eje, lado, detalle);
    vec2 g = vec2(alturaArado(p + vec2(e, 0.0), eje, lado, detalle) - h0,
                  alturaArado(p + vec2(0.0, e), eje, lado, detalle) - h0) / e;
    float luz = mix(1.0, luzRelieve(g), vista);
    vec3 c = uColArado * (0.8 + 0.4 * fbmP(p * 0.3)) * (0.88 + 0.24 * ruidoP(p * 2.5));
    // Algún resto de paja enterrada a medias
    c = mix(c, uColRastrojo * 0.8, smoothstep(0.93, 0.98, ruidoP(p * 11.0 + 4.0)) * detalle * 0.6);
    c *= mix(0.85, 1.12, h0 / ${F.alturaArado.toFixed(3)} * vista + (1.0 - vista) * 0.5);
    encima(capa, c * luz, arado);
  }
  // --- Gradeado / preparado: más claro y liso
  if (gradeo > 0.001) {
    float vista = 1.0 - smoothstep(0.05, 0.2, da);
    float h0 = alturaGradeo(p, eje, lado, detalle);
    vec2 g = vec2(alturaGradeo(p + vec2(e, 0.0), eje, lado, detalle) - h0,
                  alturaGradeo(p + vec2(0.0, e), eje, lado, detalle) - h0) / e;
    float luz = mix(1.0, luzRelieve(g), vista);
    vec3 c = uColGradeo * (0.9 + 0.2 * fbmP(p * 0.4)) * (0.95 + 0.1 * ruidoP(p * 5.0));
    encima(capa, c * luz, gradeo);
  }
  // --- Siembra: líneas finas en la dirección de la pasada
  float hojas = 0.0;                               // lo que tapa el cultivo (la humedad no lo oscurece)
  if (sembrado > 0.5) {
    float u = dot(p, lado) / ${F.lineaSiembraM.toFixed(3)};
    float dLinea = abs(fract(u) - 0.5) * ${F.lineaSiembraM.toFixed(3)};   // metros a la línea
    float linea = 1.0 - smoothstep(0.012, 0.012 + da * 0.8, dLinea);
    float vista = 1.0 - smoothstep(0.04, 0.12, da);
    float lomo = smoothstep(0.012, 0.035, dLinea) * (1.0 - smoothstep(0.035, 0.06, dLinea));
    encima(capa, uColSurco, linea * 0.75 * vista + 0.12 * (1.0 - vista));
    encima(capa, uColGradeo * 1.15, lomo * 0.25 * vista);
    // El cultivo: de joven, plantitas a lo largo de las líneas; luego cubre el suelo
    float edad = uHayCultivo > 0.5 ? edadSuave(p, 0.5 + (ruidoP(p * 3.0) - 0.5) * 0.4) : -1.0;
    if (edad >= 0.0) {
      Fase f = faseDe(edad);
      float vig = vigorEn(p);
      float cob = clamp(f.cobertura * mix(0.75, 1.05, (vig - 0.45) / 0.67), 0.0, 0.97);
      float fila = 1.0 - smoothstep(0.2, 0.48, abs(fract(u) - 0.5));
      float joven = 1.0 - smoothstep(0.35, 0.8, cob);
      float a = mix(cob, cob * mix(0.3, 2.6, fila) * (0.6 + 0.8 * fbmP(p * 3.0)), joven * vista);
      vec3 c = mix(f.hoja.rgb, f.colEspiga, f.espiga * 0.55) * (0.82 + 0.3 * fbmP(p * 0.45)) * (0.88 + 0.18 * vig);
      // Con el cultivo alto, lo que se ve por abajo (entre el dosel y la linde) es la base en sombra
      c *= mix(1.0, 0.5, smoothstep(0.1, 0.3, f.altura * vig));
      hojas = clamp(a, 0.0, 0.97);
      encima(capa, c, hojas);
    }
  }
  // --- Cosechado: rastrojo claro, tallos en líneas e hileras de paja
  if (cosechado > 0.001) {
    float u = dot(p, lado);
    float tallos = 0.5 + 0.5 * sin(6.28318 * u / ${F.lineaSiembraM.toFixed(3)});
    vec3 c = uColRastrojo * (0.85 + 0.25 * fbmP(p * 0.5)) * mix(1.0, 0.8 + 0.3 * tallos, detalle);
    c *= 0.92 + 0.16 * ruidoP(p * 25.0) * detalle;
    float dHilera = abs(fract(u / ${F.hileraPajaM.toFixed(1)}) - 0.5) * ${F.hileraPajaM.toFixed(1)};
    float hilera = 1.0 - smoothstep(0.35, 0.65 + ruidoP(p * 0.8) * 0.3, dHilera);
    vec3 paja = uColPaja * (0.8 + 0.4 * ruidoP(vec2(dot(p, eje) * 3.0, u * 12.0)));
    c = mix(c, paja, hilera * 0.85);
    encima(capa, c, cosechado);
  }
  // --- Abono: granulado moteado (de lejos, un velo claro)
  if (abono > 0.004) {
    vec2 celda = floor(p * 22.0);
    float grano = step(1.0 - 0.28 * abono, azarP(celda)) * (1.0 - smoothstep(0.22, 0.45, length(fract(p * 22.0) - 0.5)));
    float vista = 1.0 - smoothstep(0.01, 0.05, da);
    encima(capa, uColAbono * (0.85 + 0.3 * azarP(celda + 0.5)), grano * vista * 0.95 + abono * 0.18 * (1.0 - vista));
  }
  // --- Rodadas: tierra compactada y hundida (el relieve sale de la propia máscara)
  if (rodada > 0.004) {
    float rx = texture2D(uCultivo, uv + vec2(uTexel.x, 0.0)).a - texture2D(uCultivo, uv - vec2(uTexel.x, 0.0)).a;
    float rz = texture2D(uCultivo, uv + vec2(0.0, uTexel.y)).a - texture2D(uCultivo, uv - vec2(0.0, uTexel.y)).a;
    vec2 g = -vec2(rx, rz) * 0.06 / (2.0 * uMascara.z * uTexel.x);   // 6 cm de hundimiento
    // Dentro de la huella la tierra queda aplastada y lisa: se ve más clara que el arado, con
    // los tacos del neumático en espiga (en la dirección de la huella, de la propia máscara)
    vec2 gm = vec2(rx, rz);
    vec2 lado2 = length(gm) > 0.02 ? normalize(gm) : lado;
    vec2 eje2 = vec2(-lado2.y, lado2.x);
    float taco = step(0.5, fract(dot(p, eje2) / 0.22 + abs(dot(p, lado2)) * 1.6));
    vec3 base = mix(uColGradeo * 0.92, capa.a > 0.01 ? capa.rgb : uColGradeo, 0.35);
    vec3 c = base * (0.9 + 0.12 * taco * detalle) * (0.92 + 0.12 * ruidoP(p * 6.0)) * luzRelieve(g);
    encima(capa, c, smoothstep(0.05, 0.45, rodada) * 0.92);
  }
  // --- Humedad: oscurece lo de debajo (también la foto) y encharca donde hay mucha agua
  if (humedad > 0.004) {
    // (A7: el riego deja la humedad del suelo, 0,3 es lo que da la lluvia; se seca con los días)
    encima(capa, uColHumedo, smoothstep(0.3, 0.75, humedad) * ${F.oscurecerHumedo.toFixed(2)} * (1.0 - hojas));
    // Charcos solo en los bajos (ruido lento) y con el agua de sobra: bordes irregulares
    float bajo = fbmP(p * 0.25) * 0.7 + ruidoP(p * 1.3) * 0.3;
    // Solo con el pincel (255): los charcos del riego los dibuja su lámina de agua (riego.js)
    float charco = step(0.998, humedad) * smoothstep(0.0, 0.05, (humedad - 0.9) * 1.5 + bajo - 0.75);
    vec3 cielo = mix(uColCharco, uColHumedo * 6.0, 0.25 + 0.25 * ruidoP(p * 0.6)) * (0.9 + 0.2 * ruidoP(p * 0.15));
    encima(capa, cielo, charco * 0.7);
  }

  // Linde: se funde con la ortofoto en los últimos centímetros, con un borde irregular
  float borde = smoothstep(0.0, 1.0, dentro * 1.25 + (ruidoP(p * 2.5) - 0.5) * 0.5);
  capa.a *= borde;
  if (capa.a < 0.003) discard;
  capaParcela = capa;
}
`;function R({texturas:e,ox:t,oz:n,anchoM:r,altoM:i,ancho:a,alto:o}){let c=new s({color:0xffffff,emissive:0xffffff,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,name:`suelo_parcela`}),u={uLaboreo:{value:e.laboreo},uCultivo:{value:e.cultivo},uDentro:{value:e.dentro},uAgua:{value:e.agua},uMascara:{value:new h(t,n,r,i)},uTexel:{value:new l(1/a,1/o)},uSol:{value:new d(.3,.8,.5).normalize()},uColArado:{value:I(P.arado)},uColGradeo:{value:I(P.gradeado)},uColAbono:{value:I(P.abono)},uColSurco:{value:I(P.surcoSiembra)},uColRastrojo:{value:I(P.rastrojo)},uColPaja:{value:I(P.paja)},uColHumedo:{value:I(P.humedo)},uColCharco:{value:I(P.charco)},uHayCultivo:{value:0},uHoy:{value:0},uCurva:{value:O(`trigo`).uCurva.value},uHoja:{value:O(`trigo`).uHoja.value},uEspiga:{value:O(`trigo`).uEspiga.value}};return c.userData.uniformes=u,c.onBeforeCompile=e=>{Object.assign(e.uniforms,u,{uEmisivo:g.emisivo,uFactorLuz:g.factor,uDifuso:g.difuso}),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
        varying vec3 vMundo;`).replace(`#include <project_vertex>`,`#include <project_vertex>
        vMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
        uniform vec3 uEmisivo;
        uniform float uFactorLuz, uDifuso;
        ${L}`).replace(`#include <map_fragment>`,`#include <map_fragment>
        calculaParcela();
        diffuseColor = vec4(capaParcela.rgb * uDifuso, capaParcela.a);`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
        totalEmissiveRadiance = capaParcela.rgb * uEmisivo;`).replace(`#include <shadowmap_pars_fragment>`,`#include <shadowmap_pars_fragment>
        #include <shadowmask_pars_fragment>`).replace(`#include <opaque_fragment>`,`
        outgoingLight *= 1.0 - 0.55 * min(uFactorLuz, 1.0) * (1.0 - getShadowMask());
        #include <opaque_fragment>`)},c.customProgramCacheKey=()=>`suelo_parcela_v4`,c}function z(e,t,n,i){let o=new a(e,t,n,i,c);return o.wrapS=o.wrapT=r,o.magFilter=m,o.minFilter=u,o.generateMipmaps=!0,o.flipY=!1,o.unpackAlignment=1,o.needsUpdate=!0,o}function B(e,t,n,r,i,a,o){let s=new Uint8Array(i*a),c=e.partes.flat(),l=[];for(let e=0;e<a;e++){let a=n+(e+.5)*r;l.length=0;for(let e of c)for(let t=0,n=e.length-1;t<e.length;n=t++){let[r,i]=e[t],[o,s]=e[n];i>a!=s>a&&l.push(r+(a-i)/(s-i)*(o-r))}l.sort((e,t)=>e-t);for(let n=0;n+1<l.length;n+=2){let a=Math.max(0,Math.ceil((l[n]-t)/r-.5)),o=Math.min(i-1,Math.floor((l[n+1]-t)/r-.5));for(let t=a;t<=o;t++)s[e*i+t]=1}}let u=new Float32Array(i*a).fill(o),d=Math.ceil(o/r)+1;for(let e of c)for(let o=0,s=e.length-1;o<e.length;s=o++){let[c,l]=e[s],[f,p]=e[o],m=f-c,h=p-l,g=m*m+h*h||1e-9,_=Math.max(0,Math.floor((Math.min(c,f)-t)/r)-d),v=Math.min(i-1,Math.ceil((Math.max(c,f)-t)/r)+d),y=Math.max(0,Math.floor((Math.min(l,p)-n)/r)-d),b=Math.min(a-1,Math.ceil((Math.max(l,p)-n)/r)+d);for(let e=y;e<=b;e++){let a=n+(e+.5)*r;for(let n=_;n<=v;n++){let o=t+(n+.5)*r,s=Math.min(1,Math.max(0,((o-c)*m+(a-l)*h)/g)),d=Math.hypot(o-c-s*m,a-l-s*h),f=e*i+n;d<u[f]&&(u[f]=d)}}}let f=new Uint8Array(i*a);for(let e=0;e<f.length;e++)s[e]&&(f[e]=Math.max(1,Math.round(u[e]/o*255)));return{interior:s,dentro:f}}function V(e,t,r,i=null){let{ox:a,oz:o,mpp:s,ancho:c,alto:l,interior:u}=r,d=Math.max(e.caja[2]-e.caja[0],e.caja[3]-e.caja[1]),f=_.malla,m=i??(d>f.pasoGrandeDesdeM?f.pasoGrandeM:f.pasoM),h=c*s,g=l*s,v=Math.ceil(h/m),y=Math.ceil(g/m),b=(e,t)=>{let n=Math.floor((e-a)/s),r=Math.floor((t-o)/s);return n>=0&&r>=0&&n<c&&r<l&&u[r*c+n]===1},x=new Int32Array((v+1)*(y+1)).fill(-1),S=[],C=[],w=(e,n)=>{let r=n*(v+1)+e;if(x[r]<0){let i=a+Math.min(e*m,h),s=o+Math.min(n*m,g);x[r]=S.length/3,S.push(i,t.alturaEn(i,s)+f.alturaSobreSueloM,s)}return x[r]};for(let e=0;e<y;e++)for(let t=0;t<v;t++){let n=a+t*m,r=o+e*m,i=Math.min(n+m,a+h),s=Math.min(r+m,o+g);if(!(b((n+i)/2,(r+s)/2)||b(n+.01,r+.01)||b(i-.01,r+.01)||b(n+.01,s-.01)||b(i-.01,s-.01)))continue;let c=w(t,e),l=w(t+1,e),u=w(t,e+1),d=w(t+1,e+1);C.push(c,u,l,l,u,d)}let T=new n;return T.setAttribute(`position`,new p(S,3)),T.setIndex(C),T.computeVertexNormals(),T.computeBoundingSphere(),T.computeBoundingBox(),{geo:T,paso:m,triangulos:C.length/3}}function H(e,{terreno:n,nivelCalidad:r=`alto`}){let a=_.mascara,[o,s,c,l]=e.caja,u=a.metrosPorPixel[r]??a.metrosPorPixel.alto,d=Math.max(c-o,l-s)+2*a.margenM,p=a.ladoMax[r]??a.ladoMax.alto;d/u>p&&(u=d/p);let m=o-a.margenM,h=s-a.margenM,g=Math.ceil((c-o+2*a.margenM)/u),v=Math.ceil((l-s+2*a.margenM)/u),{interior:y,dentro:b}=B(e,m,h,u,g,v,_.fundidoLindeM),x=new Uint8Array(g*v*4),S=new Uint8Array(g*v*4),C=new Uint8Array(g*v).fill(128),w={laboreo:z(x,g,v,t),cultivo:z(S,g,v,t),dentro:z(b,g,v,i),agua:z(C,g,v,i)},T={ox:m,oz:h,mpp:u,ancho:g,alto:v,interior:y},{geo:E,paso:D,triangulos:O}=V(e,n,T),k=R({texturas:w,ox:m,oz:h,anchoM:g*u,altoM:v*u,ancho:g,alto:v}),A=new f(E,k);A.name=`parcela_${e.ref}`,A.renderOrder=2,A.receiveShadow=!0,A.userData.sombrasPropias=!0;let j=null,M=-1/0,N=null,P=y.reduce((e,t)=>e+t,0),F={info:e,ref:e.ref,malla:A,laboreo:x,cultivo:S,agua:C,dentro:b,interior:y,texturas:w,mascara:T,version:0,ox:m,oz:h,mpp:u,ancho:g,alto:v,pasoMalla:D,triangulos:O,pixelesDentro:P,aPixel:(e,t)=>[(e-m)/u-.5,(t-h)/u-.5],marcaCambio(e,t,n,r){N=null,F.version++,j=j?[Math.min(j[0],e),Math.min(j[1],t),Math.max(j[2],n),Math.max(j[3],r)]:[e,t,n,r]},sube(e=performance.now(),t=!1){return!j||!t&&e-M<1e3/_.subidasPorSegundo?!1:(w.laboreo.needsUpdate=!0,w.cultivo.needsUpdate=!0,w.agua.needsUpdate=!0,j=null,M=e,!0)},recuento(){if(N)return N;let e={arado:0,gradeado:0,abonado:0,sembrado:0,regado:0,cosechado:0,rodadas:0,rastrojo:0};for(let t=0;t<y.length;t++){if(!y[t])continue;let n=t*4,r=x[n]>127||x[n+1]>127;x[n+1]>127?e.gradeado++:x[n]>127&&e.arado++,x[n+2]>127&&e.abonado++,S[n+1]>0&&e.sembrado++,S[n]>127&&e.regado++,S[n+2]>127&&e.cosechado++,S[n+3]>127&&e.rodadas++,!r&&S[n+1]===0&&S[n+2]<=127&&e.rastrojo++}let t=Math.max(P,1);return N=Object.fromEntries(Object.entries(e).map(([e,n])=>[e,Math.round(n/t*1e3)/10])),N},libera(){A.removeFromParent(),E.dispose(),k.dispose();for(let e of Object.values(w))e.dispose()}};return F}var U=Math.PI,W=(e,t)=>{let n=Math.atan2(t,e);return n<0&&(n+=U),n>=U&&(n-=U),Math.round(n/U*255)&255};function G(e){let t=(e.labor_grados??0)*U/180;return[Math.sin(t),-Math.cos(t)]}var K={rastrojo(e,t,n,r){let i=1-r;for(let r=0;r<3;r++)e.laboreo[t+r]*=i,e.cultivo[n+r]*=i;e.cultivo[n+3]*=i,r>.5&&(e.cultivo[n+1]=0,e.agua[t>>2]=128)},arar(e,t,n,r,i){e.laboreo[t]=Math.max(e.laboreo[t],r*255),e.laboreo[t+1]*=1-r,e.laboreo[t+2]*=1-r*.7,e.cultivo[n+2]*=1-r,e.cultivo[n+3]*=1-r,r>.5&&(e.cultivo[n+1]=0,e.agua[t>>2]=128,e.laboreo[t+3]=i)},gradear(e,t,n,r,i){e.laboreo[t+1]=Math.max(e.laboreo[t+1],r*255),e.cultivo[n+2]*=1-r,e.cultivo[n+3]*=1-r*.6,r>.5&&(e.cultivo[n+1]=0,e.agua[t>>2]=128,e.laboreo[t+3]=i)},abonar(e,t,n,r){e.laboreo[t+2]=Math.max(e.laboreo[t+2],r*255)},sembrar(e,t,n,r,i,a){r>.5&&(e.cultivo[n+1]=a,e.cultivo[n+2]=0,e.agua[t>>2]=128,e.laboreo[t+3]=i)},regar(e,t,n,r){e.cultivo[n]=Math.max(e.cultivo[n],r*255)},cosechar(e,t,n,r,i){e.cultivo[n+2]=Math.max(e.cultivo[n+2],r*255),r>.5&&(e.cultivo[n+1]=0,e.agua[t>>2]=128,e.laboreo[t+3]=i)},rodar(e,t,n,r){e.cultivo[n+3]=Math.max(e.cultivo[n+3],r*255)},segar(e,t,n,r,i,a,o){let s=e.cultivo[n+1];!s||r<=.5||(o.maduro&&!o.maduro(e,t>>2,s)?o.verdes=(o.verdes??0)+1:(o.alCortar?.(e,t>>2),e.cultivo[n+1]=0,e.cultivo[n+2]=255,e.agua[t>>2]=128,e.laboreo[t+3]=i))}};K.arrancar=K.segar;function q(e,t,n,r,i,a,o,s){let{mpp:c,ox:l,oz:u,ancho:d,alto:f,interior:p}=e,m=Math.min(_.pincel.bordeSuaveM,o*.15),h=o/2,g=i-n,v=a-r,y=g*g+v*v,b=s.direccion;if(b==null){if(y>1e-6)b=W(g,v);else{let[t,n]=G(e.info);b=W(t,n)}}let x=h+m,S=Math.max(0,Math.floor((Math.min(n,i)-x-l)/c)),C=Math.min(d-1,Math.ceil((Math.max(n,i)+x-l)/c)),w=Math.max(0,Math.floor((Math.min(r,a)-x-u)/c)),T=Math.min(f-1,Math.ceil((Math.max(r,a)+x-u)/c));if(S>C||w>T)return 0;let E=K[t],D=s.extremosRectos&&y>1e-6,O=Math.sqrt(y),k=D?-(s.solape??.35)/O:-1/0,A=D?1+(s.solape??.35)/O:1/0,j=s.dia??1,M=s.fuerza??1,N=0;for(let t=w;t<=T;t++){let i=u+(t+.5)*c;for(let a=S;a<=C;a++){let o=t*d+a;if(!p[o])continue;let u=l+(a+.5)*c,f=y>1e-6?((u-n)*g+(i-r)*v)/y:0;if(f<k||f>A)continue;let _=D?f:Math.min(1,Math.max(0,f)),S=Math.hypot(u-n-_*g,i-r-_*v);if(S>=x)continue;let C=S<=h-m?1:(x-S)/(2*m);E(e,o*4,o*4,Math.min(1,C)*M,b,j,s),N++}}return N&&e.marcaCambio(S,w,C,T),N}function J(e,t,n,r,i,a,o,s={}){if(!K[t])throw Error(`Labor desconocida: ${t}`);if(t!==`rodar`)return q(e,t,n,r,i,a,o,s);let c=_.pincel,l=i-n,u=a-r,d=Math.hypot(l,u);d<.001&&([l,u]=G(e.info),d=1);let f=-u/d,p=l/d,m=s.anchoRodada??c.anchoRodadaM,h=s.via??Math.min(c.viaRodadasM,Math.max(o-m,0)),g=0;for(let o of[-.5,.5])g+=q(e,t,n+f*h*o,r+p*h*o,i+f*h*o,a+p*h*o,m,s);return g}function Y(e,t,n){let r=Math.floor((t-e.ox)/e.mpp),i=Math.floor((n-e.oz)/e.mpp);if(r<0||i<0||r>=e.ancho||i>=e.alto)return!1;let a=(i*e.ancho+r)*4;return e.laboreo[a]>127||e.laboreo[a+1]>127||e.cultivo[a+2]>127}function X(e,t,n){let r=Math.floor((t-e.ox)/e.mpp),i=Math.floor((n-e.oz)/e.mpp);if(r<0||i<0||r>=e.ancho||i>=e.alto||!e.interior[i*e.ancho+r])return null;let a=(i*e.ancho+r)*4;return{preparada:e.laboreo[a]>127||e.laboreo[a+1]>127,abonada:e.laboreo[a+2]>127,sembrada:e.cultivo[a+1]>0}}function Z(e){e.laboreo.fill(0),e.cultivo.fill(0),e.agua.fill(128),e.marcaCambio(0,0,e.ancho-1,e.alto-1)}var Q=100;function $(e){let t=new Map,n=(e,t)=>`${e},${t}`;for(let r of e.parcelas){let[e,i,a,o]=r.caja;for(let s=Math.floor(e/Q);s<=Math.floor(a/Q);s++)for(let e=Math.floor(i/Q);e<=Math.floor(o/Q);e++){let i=n(s,e);t.has(i)||t.set(i,[]),t.get(i).push(r)}}return{datos:e,cuantas:e.parcelas.length,porRef:t=>e.porRef.get(t)??null,parcelaEn(e,r){let i=t.get(n(Math.floor(e/Q),Math.floor(r/Q)));if(!i)return null;for(let t of i)if(y(t,e,r))return t;return null}}}export{b as _,Z as a,H as c,C as d,w as f,j as g,O as h,Y as i,A as l,k as m,G as n,J as o,T as p,X as r,V as s,$ as t,N as u,x as v,v as y};