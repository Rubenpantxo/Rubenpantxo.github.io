import{F as e,It as t,L as n,Nt as r,Rt as i,V as a,Vt as o,_t as s,bt as c,en as l,ln as u,on as d,st as f,un as p,zt as m}from"./librerias-BOsNEIAk.js";import{t as h}from"./calidad-Cb24HKkA.js";var g=Math.max(1,Math.min(8,(navigator.hardwareConcurrency??4)-2)),_=256,v=null,y=0,b=0,x=new Map;function S(e,t){v??=Array.from({length:g},()=>{let e=new Worker(new URL(new URL(`compactaAparte-B0H2Qfym.js`,import.meta.url).href,``+import.meta.url),{type:`module`});return e.onmessage=({data:e})=>{let t=x.get(e.id);x.delete(e.id),e.error?t.mal(Error(e.error)):t.bien(e)},e.onerror=t=>{t.preventDefault();for(let[n,r]of x)r.p===e&&(x.delete(n),r.mal(Error(t.message||`proceso no disponible`)));e.roto=!0},e});let n=v[y++%v.length];return n.roto?Promise.reject(Error(`proceso no disponible`)):new Promise((r,i)=>{let a=b++;x.set(a,{bien:r,mal:i,p:n}),n.postMessage({id:a,...e},t)})}var C=e=>createImageBitmap(e,{premultiplyAlpha:`none`,colorSpaceConversion:`none`}),w=e=>{e.onUpdate=()=>{for(let t of e.mipmaps)t.data=null}};async function T(e,t){let{image:i}=t;if(!h.compacta||t.isCompressedTexture||!i?.width||i.width%4||i.height%4||Math.max(i.width,i.height)<_||!e.extensions.has(`EXT_texture_compression_bptc`))return t;try{let e=await C(i),{mipmaps:a}=await S({imagen:e,voltea:t.flipY,lineal:t.colorSpace!==o},[e]),s=new n(a,i.width,i.height,r);for(let e of[`name`,`colorSpace`,`mapping`,`channel`,`wrapS`,`wrapT`,`magFilter`,`minFilter`,`anisotropy`,`rotation`,`matrixAutoUpdate`])s[e]=t[e];for(let e of[`offset`,`repeat`,`center`,`matrix`])s[e].copy(t[e]);return s.needsUpdate=!0,w(s),s}catch(e){return console.warn(`[compacta] textura sin comprimir`,e?.message??e),t}}var E=[`map`,`emissiveMap`],D=new Map,O=new Set;function k(e,t){h.compacta&&t&&!D.has(t)&&D.set(t,T(e,t))}function A(e,t){if(h.compacta)for(let n of new Set(t)){O.add(n);for(let t of E)k(e,n[t])}}function j(e){let t=[];return e.traverse(e=>{e.material&&t.push(...[].concat(e.material))}),t}async function M(e){let t=new Map(await Promise.all([...D].map(async([e,t])=>[e,await t])));for(let n of new Set([...O,...j(e)]))for(let e of E){let r=t.get(n[e]);r&&(r.anisotropy=n[e].anisotropy,n[e]=r)}for(let[e,n]of t)n!==e&&(e.dispose(),e.image.close?.());D.clear(),O.clear();for(let e of v??[])e.terminate();v=null}async function N(e,n){let r=await Promise.all([C(e.image),C(n.image)]),{width:i,height:o}=e.image;if(n.image.width!==i||n.image.height!==o)throw Error(`tamaños distintos`);let{pareja:s}=await S({imagen:r[0],otra:r[1],voltea:e.flipY},r),c=new a(s,i,o,t);return c.magFilter=c.minFilter=f,c.unpackAlignment=1,c.needsUpdate=!0,c.onUpdate=()=>{c.image.data=null},c}var P=.55,F=[.035,.12],I={calzada:.4,acera:.95},L=.8,R=3,z=.6,B=[86,85,82],V=[178,173,160],H={emisivo:{value:new e(1,1,1)},factor:{value:1},difuso:{value:0}};async function U(e,n,r,a){let[o,s]=await Promise.all([`suelo_bajo`,`asfalto`].map(t=>a.loadAsync(`${e}${t}.png`)));return o.format=t,s.format=i,s.wrapS=s.wrapT=m,s.anisotropy=Math.min(4,n.capabilities.getMaxAnisotropy()),{ligero:!0,meta:r,mascara:o,asfalto:s}}async function W(e,n){let r=await fetch(`${e}suelo.json`).then(e=>e.ok?e.json():null);if(!r)return null;let i=new l;if(h.detalleSuelo===`ligero`)return U(e,n,r,i);let[a,o,s,u,p]=await Promise.all([`tipos`,`direccion`,`asfalto`,`baldosa`,`tierra`].map(t=>i.loadAsync(`${e}${t}.png`))),g=n.capabilities.getMaxAnisotropy();for(let e of[s,u,p])e.wrapS=e.wrapT=m,e.anisotropy=g;o.magFilter=c,o.minFilter=c,o.generateMipmaps=!1;let _=await i.loadAsync(`${e}bordillo.png`).catch(()=>null);_&&(_.generateMipmaps=!1,_.minFilter=f);let v=!1;if(h.compacta&&(a.type=d,_))try{let e=await N(_,o);_.dispose(),_=e,o.format=t,v=!0}catch(e){console.warn(`[suelo] máscaras sin empaquetar`,e?.message??e)}return{meta:r,ejeConBordillo:v,tipos:a,direccion:o,asfalto:s,baldosa:u,tierra:p,bordillo:_}}function G(t,n){return new e().setRGB(t[0]/255,t[1]/255,t[2]/255,o).multiplyScalar(n)}var K=`
varying vec3 vMundo;
uniform sampler2D uTipos, uDireccion, uAsfalto, uBaldosa, uTierra, uBordillo;
uniform vec4 uZona;
uniform vec3 uMetros;
uniform vec3 uColAsfalto, uColAcera;
vec3 sueloProc = vec3(0.0);
float pesoProc = 0.0;

float azarS(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ruidoS(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(azarS(i), azarS(i + vec2(1, 0)), f.x), mix(azarS(i + vec2(0, 1)), azarS(i + vec2(1, 1)), f.x), f.y);
}
float fbmS(vec2 p) { return 0.5 * ruidoS(p) + 0.3 * ruidoS(p * 2.07 + 5.3) + 0.2 * ruidoS(p * 4.13 + 1.7); }
// Distancia al borde de la celda de Voronoi (grietas)
float bordeVoronoi(vec2 q) {
  vec2 i = floor(q); vec2 f = fract(q);
  float d1 = 9.0, d2 = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y));
    vec2 o = vec2(azarS(i + g), azarS(i + g + 3.1));
    float d = length(g + o - f);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
  }
  return d2 - d1;
}

void calculaSuelo(vec3 foto) {
  vec2 uvT = vec2((vMundo.x - uZona.x) / uZona.z, (vMundo.z - uZona.y) / uZona.w);
  uvT.y = 1.0 - uvT.y;
  vec2 p = vMundo.xz;
  float da = max(length(fwidth(p)), 1e-4);                   // metros por píxel (antes de ramas)
  vec3 tipo = texture2D(uTipos, uvT).rgb;
  float suma = tipo.r + tipo.g + tipo.b;
  pesoProc = smoothstep(0.15, 0.6, suma);
  if (pesoProc <= 0.0) return;
  tipo /= max(suma, 1e-3);
  // Bordillo nítido: donde hay acera, asfalto y cemento se reparten por la distancia exacta al
  // borde de la calzada (bordillo.png) en vez de por tipos.png, que es borroso (0,5 m/px)
  float dBordillo = 9.0;
#ifdef CON_BORDILLO
  dBordillo = (texture2D(uBordillo, uvT).r * 255.0 - 128.0) / 127.0 * ${R.toFixed(1)};
  float conAcera = smoothstep(0.0, 0.04, tipo.g);
  float enCalzada = smoothstep(-0.6 * da, 0.6 * da, dBordillo);
  float rg = tipo.r + tipo.g;
  tipo.r = mix(tipo.r, rg * enCalzada, conAcera);
  tipo.g = mix(tipo.g, rg * (1.0 - enCalzada), conAcera);
  dBordillo = mix(9.0, dBordillo, conAcera);
#endif
  vec3 dir = texture2D(uDireccion, uvT).rgb;
  float th = 0.5 * atan(dir.g * 2.0 - 1.0, dir.r * 2.0 - 1.0);
  vec2 eje = vec2(cos(th), sin(th));
  vec2 lado = vec2(-eje.y, eje.x);
#ifdef EJE_CON_BORDILLO
  ivec2 lados = textureSize(uBordillo, 0);
  dir.b = texelFetch(uBordillo, clamp(ivec2(floor(uvT * vec2(lados))), ivec2(0), lados - 1), 0).g;
#endif
  float dEje = dir.b * 25.5;
  float s = dot(p, eje);                                     // metros a lo largo de la vía

  // --- Asfalto
  float arido = texture2D(uAsfalto, p / uMetros.x).r * 2.0;
  arido = mix(arido, texture2D(uAsfalto, p / (uMetros.x * 0.37) + 0.31).r * 2.0, 0.4);
  vec3 asf = uColAsfalto * max(1.0 + (arido - 1.0) * 1.8, 0.2);
  asf *= 0.92 + 0.16 * fbmS(p * 1.7);                        // textura a media distancia
  asf *= 0.85 + 0.3 * fbmS(p * 0.09);                        // parches y reasfaltados
  float parche = smoothstep(0.62, 0.66, fbmS(p * 0.05 + 11.0));
  asf *= 1.0 - 0.12 * parche;                                // parche más nuevo, más negro
  float rodada = smoothstep(0.5, 1.0, dEje) * (1.0 - smoothstep(2.2, 2.9, dEje));
  asf *= 1.0 - 0.07 * rodada;                                // pulido de las ruedas
  float bordeCalzada = dBordillo < 8.0 ? 1.0 - smoothstep(0.05, 0.7, dBordillo)   // junto al bordillo
                                       : 1.0 - smoothstep(0.55, 0.95, tipo.r + tipo.b);
  asf = mix(asf, asf * vec3(1.05, 1.0, 0.9) * 1.15, bordeCalzada * 0.6);  // polvo y arena
  // Grietas selladas con betún: pocas, finas (1 cm) y solo de cerca (a media distancia la
  // línea ocuparía el píxel entero y daría una red negra)
  float grieta = 1.0 - smoothstep(0.004, 0.014, bordeVoronoi(p / 3.2) * 3.2);   // metros al borde
  grieta *= smoothstep(0.72, 0.82, ruidoS(p * 0.12 + 4.0)) * (1.0 - smoothstep(0.006, 0.02, da));
  asf = mix(asf, uColAsfalto * 0.5, grieta * 0.6);

  // --- Cemento de la acera
  float grano = texture2D(uAsfalto, p / (uMetros.x * 1.7) + 0.7).r * 2.0;
  vec3 cem = uColAcera * (1.0 + (grano - 1.0) * 0.6);
  cem *= 0.9 + 0.18 * fbmS(p * 0.6 + 2.0);                   // manchas de fraguado
  cem *= 0.95 + 0.1 * fbmS(p * 3.0);
  cem *= 1.0 - 0.025 * ruidoS(vec2(dot(p, lado) * 40.0, s * 1.5));   // fratasado a lo ancho
  cem *= 1.0 - 0.18 * smoothstep(0.7, 0.85, fbmS(p * 0.35 + 7.0)) * ruidoS(p * 2.0);  // manchas
  float junta = 1.0 - smoothstep(0.01, 0.02 + da, abs(fract(s / 1.5 + 0.5) - 0.5) * 1.5);
  cem *= 1.0 - 0.5 * junta * (1.0 - smoothstep(0.03, 0.08, da));

  // --- Camino de tierra: color de la foto suavizado, grano, guijarros, rodadas y hierba
  // La bruma del vuelo lava la tierra: algo más cálida y saturada que la foto
  float luzB = dot(foto, vec3(0.2126, 0.7152, 0.0722));
  vec3 base = max(mix(vec3(luzB), foto, 1.35) * vec3(1.03, 0.98, 0.88), 0.0);
  float suelto = texture2D(uTierra, p / uMetros.z).r * 2.0;
  vec3 tie = base * max(1.0 + (suelto - 1.0) * 1.3, 0.2);
  tie *= 0.88 + 0.24 * fbmS(p * 0.4 + 9.0);
  float guijarro = smoothstep(0.84, 0.9, azarS(floor(p * 9.0))) * (1.0 - smoothstep(0.02, 0.05, da));
  tie = mix(tie, base * mix(0.7, 1.35, azarS(floor(p * 9.0) + 1.3)), guijarro * 0.7);
  float surco = smoothstep(0.4, 0.6, dEje) * (1.0 - smoothstep(0.95, 1.2, dEje));
  tie *= 1.0 - 0.22 * surco * (0.7 + 0.3 * ruidoS(vec2(s * 0.5, 1.0)));   // rodadas compactadas
  tie = mix(tie, tie * 1.12, (1.0 - smoothstep(0.0, 0.45, dEje)) * (1.0 - smoothstep(1.2, 1.5, dEje)));
  float hierba = (1.0 - smoothstep(0.15, 0.35, dEje)) * smoothstep(0.35, 0.65, fbmS(p * 1.3));
  hierba *= smoothstep(0.4, 0.7, ruidoS(vec2(s * 0.08, 3.0)));
  tie = mix(tie, vec3(0.16, 0.18, 0.08) * (0.8 + 0.4 * ruidoS(p * 7.0)), hierba * 0.55);
  float borde = 1.0 - smoothstep(1.3, 1.9, dEje);           // fuera de la caja del camino, hierba seca
  tie = mix(base * (0.95 + 0.1 * fbmS(p * 0.8)), tie, borde);

  sueloProc = asf * tipo.r + cem * tipo.g + tie * tipo.b;
}
`,q=`
varying vec3 vMundo;
uniform sampler2D uMascara, uAsfalto;
uniform vec4 uZona;
uniform vec3 uMetros;
uniform vec3 uColAsfalto, uColAcera;
vec3 sueloProc = vec3(0.0);
float pesoProc = 0.0;

void calculaSuelo(vec3 foto) {
  vec2 uvT = vec2((vMundo.x - uZona.x) / uZona.z, 1.0 - (vMundo.z - uZona.y) / uZona.w);
  vec2 m = texture2D(uMascara, uvT).rg;
  float mezcla = (m.g * 255.0 - 128.0) / 127.0;              // > 0 acera, < 0 tierra
  float d = (m.r * 255.0 - 128.0) / 127.0 * ${R.toFixed(1)};
  float conAcera = smoothstep(0.02, 0.15, mezcla);
  float ancho = mix(0.8, 0.08, conAcera);
  float calzada = smoothstep(-ancho, ancho, d);
  float acera = clamp(mezcla * 2.0, 0.0, 1.0) * (1.0 - calzada);
  float tierra = max(-mezcla, 0.0) * (1.0 - calzada) * (1.0 - acera);
  pesoProc = min(calzada + acera + smoothstep(0.15, 0.6, tierra), 1.0);
  if (pesoProc <= 0.0) return;
  vec2 p = vMundo.xz;
  float fino = texture2D(uAsfalto, p / uMetros.x).r * 2.0 - 1.0;
  float medio = texture2D(uAsfalto, p.yx / (uMetros.x * 9.3)).r * 2.0 - 1.0;
  vec3 asf = uColAsfalto * max(1.0 + fino * 1.5 + medio * 0.5, 0.25);
  asf *= 1.0 + 0.12 * conAcera * (1.0 - smoothstep(0.05, 0.7, d));   // polvo junto al bordillo
  vec3 cem = uColAcera * (1.0 + fino * 0.35 + medio * 0.25);
  float luz = dot(foto, vec3(0.2126, 0.7152, 0.0722));
  float pintada = mix(${z.toFixed(2)}, 1.0, smoothstep(0.04, 0.2, luz));
  vec3 tie = max(mix(vec3(luz), foto, 1.35) * vec3(1.03, 0.98, 0.88), 0.0) * (1.0 + fino * 0.9 + medio * 0.6);
  float t = tierra / max(calzada + acera + tierra, 1e-3);
  sueloProc = mix(mix(cem, asf, calzada) * pintada, tie, t);
}
`;function J(t,n,r=null){let i=new s({color:0xffffff,map:t,emissive:0xffffff,emissiveMap:t,name:n});return i.userData.esSuelo=!0,i.onBeforeCompile=t=>{Object.assign(t.uniforms,{uEmisivo:H.emisivo,uFactorLuz:H.factor,uDifuso:H.difuso}),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
        uniform vec3 uEmisivo;
        uniform float uFactorLuz, uDifuso;`).replace(`#include <map_fragment>`,`#include <map_fragment>
        DETALLE_SUELO_COLOR
        diffuseColor.rgb *= uDifuso;`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
        DETALLE_SUELO_EMISIVO
        totalEmissiveRadiance *= uEmisivo;`);let n=`0.0`;if(r){let{meta:i}=r,a=i.colores_srgb??{},o=G(a.calzada?a.calzada:B,a.calzada?I.calzada:1),s=o.r*.2126+o.g*.7152+o.b*.0722;o.lerp(new e(s,s,s),L),Object.assign(t.uniforms,{uAsfalto:{value:r.asfalto},...r.ligero?{uMascara:{value:r.mascara}}:{uTipos:{value:r.tipos},uDireccion:{value:r.direccion},uBaldosa:{value:r.baldosa},uTierra:{value:r.tierra},uBordillo:{value:r.bordillo}},uZona:{value:new p(i.x0,i.z0,i.columnas*i.paso_m,i.filas*i.paso_m)},uMetros:{value:new u(i.metros_textura.asfalto,i.metros_textura.baldosa,i.metros_textura.tierra)},uColAsfalto:{value:o},uColAcera:{value:G(a.acera?a.acera:V,a.acera?I.acera:1)}}),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
          varying vec3 vMundo;`).replace(`#include <project_vertex>`,`#include <project_vertex>
          vMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
          ${r.bordillo?`#define CON_BORDILLO`:``}
          ${r.ejeConBordillo?`#define EJE_CON_BORDILLO`:``}
          ${r.ligero?q:K}`).replace(`DETALLE_SUELO_COLOR`,`calculaSuelo(texture(map, vMapUv, ${r.ligero?`2.5`:`5.0`}).rgb);
          diffuseColor.rgb = mix(diffuseColor.rgb, sueloProc, pesoProc);`).replace(`DETALLE_SUELO_EMISIVO`,`totalEmissiveRadiance = mix(totalEmissiveRadiance, sueloProc, pesoProc);`),n=`pesoProc`}else t.fragmentShader=t.fragmentShader.replace(`DETALLE_SUELO_COLOR`,``).replace(`DETALLE_SUELO_EMISIVO`,``);t.fragmentShader=t.fragmentShader.replace(`#include <shadowmap_pars_fragment>`,`#include <shadowmap_pars_fragment>
        #include <shadowmask_pars_fragment>`).replace(`#include <opaque_fragment>`,`
        {
          float luzFoto = dot(totalEmissiveRadiance, vec3(0.2126, 0.7152, 0.0722)) / max(uFactorLuz, 0.02);
          float soleado = mix(smoothstep(${F[0]}, ${F[1]}, luzFoto), 1.0, ${n});
          float sombra = 1.0 - getShadowMask();
          outgoingLight *= 1.0 - ${P.toFixed(3)} * min(uFactorLuz, 1.0) * sombra * soleado;
        }
        #include <opaque_fragment>`)},i.customProgramCacheKey=()=>r?`suelo_procedural_v4${r.ligero?`_ligero`:r.bordillo?`_bordillo`:``}`:`suelo_ortofoto_dia`,i}function Y(e,t){if(t)for(let n of e){let e=n.material;n.material=J(e.emissiveMap,e.name,t),e.dispose()}}var X={activo:!0,rutaParcelas:`assets/agricultura/parcelas.json`,parcelaPruebas:`2-700`,cope:{radioCargaM:450,sitioTractor:[-303,-12,0],sitiosTractores:{tractor:[-303,-12,0],tractor_fendt_516:[-315,-12,0],tractor_jd_6r250:[-327,-12,0],tractor_nh_t7_300:[-339,-12,0],tractor_case_magnum_400:[-351,-12,0]},sitioCoche:[-290,-12,180],sitiosAperos:{arado:[-296,-5,0],cultivador:[-309,-5,0],abonadora:[-322,-5,0],sembradora:[-335,-5,0],remolque:[-348,-5,0],arrancadora:[-361,-5,0],plantadora:[-374,-5,0]},sitioCosechadora:[-389,-10,180],sitiosCosechadoras:{cosechadora:[-389,-10,180],cosechadora_nh_cx790:[-407,-10,180],cosechadora_claas_lexion7700:[-427,-10,180]}},subcontrata:{pasoRutaM:.5,pasadaMinM:3,solapeAncho:.92,radioVueltaM:6.5,entradaM:3,salidaM:1.5,anticipacionM:3.5,velVueltaKmh:6,velSalidaKmh:9,atascoS:6,saltoAtascoM:6,maxVelocidadParaDejarKmh:4},reloj:{segundosPorDia:3600,diaInicial:1,pasarDias:[1,7,30]},labranza:{velocidadMinKmh:1,refrescoHierbaS:1,recuentoS:.5,rodadas:.55,rodadasApero:.35},riego:{ruta:`assets/agricultura/riego.json`,radioTajaderaM:9,maxPasosPorFotograma:16,refrescoHumedadS:.3,refrescoLaminaS:.06,acequia:{anchoM:.5,paredM:.08,altoM:.42,laminaM:.3,pasoM:1},barro:{agarre:.35,frenoN:2600,rodadas:.8}},mascara:{metrosPorPixel:{alto:.5,medio:.5,bajo:.5},ladoMax:{alto:1024,medio:1024,bajo:512},margenM:1.5},malla:{pasoM:1,pasoGrandeM:2,pasoGrandeDesdeM:400,alturaSobreSueloM:.03},fundidoLindeM:.8,subidasPorSegundo:10,pincel:{anchoInicialM:3,anchoMinM:.5,anchoMaxM:12,bordeSuaveM:.2,anchoRodadaM:.5,viaRodadasM:1.8,camara:{distanciaInicialM:70,alturaInicialM:40,distanciaMinM:3,distanciaMaxM:400}}},Z=[{id:`rastrojo`,icono:`🌾`,nombre:`Rastrojo`},{id:`arar`,icono:`🟫`,nombre:`Arar`},{id:`gradear`,icono:`〰️`,nombre:`Gradear`},{id:`abonar`,icono:`⚪`,nombre:`Abonar`},{id:`sembrar`,icono:`🌱`,nombre:`Sembrar`},{id:`regar`,icono:`💧`,nombre:`Regar`},{id:`cosechar`,icono:`✂️`,nombre:`Cosechar`},{id:`rodar`,icono:`🛞`,nombre:`Rodadas`}];function Q(){return X.activo?!0:typeof location<`u`&&new URLSearchParams(location.search).has(`agricultura`)}export{Y as a,k as c,M as d,H as i,A as l,Z as n,W as o,Q as r,J as s,X as t,j as u};