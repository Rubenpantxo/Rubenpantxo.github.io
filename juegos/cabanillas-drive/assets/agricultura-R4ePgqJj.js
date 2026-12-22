import{F as e,It as t,L as n,Nt as r,V as i,Vt as a,_t as o,bt as s,en as c,ln as l,on as u,st as d,un as f,zt as p}from"./librerias-BOsNEIAk.js";import{t as m}from"./calidad-BLOREgy-.js";var h=Math.max(1,Math.min(8,(navigator.hardwareConcurrency??4)-2)),g=256,_=null,v=0,y=0,b=new Map;function x(e,t){_??=Array.from({length:h},()=>{let e=new Worker(new URL(new URL(`compactaAparte-B0H2Qfym.js`,import.meta.url).href,``+import.meta.url),{type:`module`});return e.onmessage=({data:e})=>{let t=b.get(e.id);b.delete(e.id),e.error?t.mal(Error(e.error)):t.bien(e)},e.onerror=t=>{t.preventDefault();for(let[n,r]of b)r.p===e&&(b.delete(n),r.mal(Error(t.message||`proceso no disponible`)));e.roto=!0},e});let n=_[v++%_.length];return n.roto?Promise.reject(Error(`proceso no disponible`)):new Promise((r,i)=>{let a=y++;b.set(a,{bien:r,mal:i,p:n}),n.postMessage({id:a,...e},t)})}var S=e=>createImageBitmap(e,{premultiplyAlpha:`none`,colorSpaceConversion:`none`}),C=e=>{e.onUpdate=()=>{for(let t of e.mipmaps)t.data=null}};async function w(e,t){let{image:i}=t;if(!m.compacta||t.isCompressedTexture||!i?.width||i.width%4||i.height%4||Math.max(i.width,i.height)<g||!e.extensions.has(`EXT_texture_compression_bptc`))return t;try{let e=await S(i),{mipmaps:o}=await x({imagen:e,voltea:t.flipY,lineal:t.colorSpace!==a},[e]),s=new n(o,i.width,i.height,r);for(let e of[`name`,`colorSpace`,`mapping`,`channel`,`wrapS`,`wrapT`,`magFilter`,`minFilter`,`anisotropy`,`rotation`,`matrixAutoUpdate`])s[e]=t[e];for(let e of[`offset`,`repeat`,`center`,`matrix`])s[e].copy(t[e]);return s.needsUpdate=!0,C(s),s}catch(e){return console.warn(`[compacta] textura sin comprimir`,e?.message??e),t}}var T=[`map`,`emissiveMap`],E=new Map,D=new Set;function O(e,t){m.compacta&&t&&!E.has(t)&&E.set(t,w(e,t))}function k(e,t){if(m.compacta)for(let n of new Set(t)){D.add(n);for(let t of T)O(e,n[t])}}function A(e){let t=[];return e.traverse(e=>{e.material&&t.push(...[].concat(e.material))}),t}async function j(e){let t=new Map(await Promise.all([...E].map(async([e,t])=>[e,await t])));for(let n of new Set([...D,...A(e)]))for(let e of T){let r=t.get(n[e]);r&&(r.anisotropy=n[e].anisotropy,n[e]=r)}for(let[e,n]of t)n!==e&&(e.dispose(),e.image.close?.());E.clear(),D.clear();for(let e of _??[])e.terminate();_=null}async function M(e,n){let r=await Promise.all([S(e.image),S(n.image)]),{width:a,height:o}=e.image;if(n.image.width!==a||n.image.height!==o)throw Error(`tamaños distintos`);let{pareja:s}=await x({imagen:r[0],otra:r[1],voltea:e.flipY},r),c=new i(s,a,o,t);return c.magFilter=c.minFilter=d,c.unpackAlignment=1,c.needsUpdate=!0,c.onUpdate=()=>{c.image.data=null},c}var N=.55,P=[.035,.12],F={calzada:.44,acera:.95},I=3,L=[86,85,82],R=[178,173,160],z={emisivo:{value:new e(1,1,1)},factor:{value:1},difuso:{value:0}};async function B(e,n){let r=await fetch(`${e}suelo.json`).then(e=>e.ok?e.json():null);if(!r)return null;let i=new c,[a,o,l,f,h]=await Promise.all([`tipos`,`direccion`,`asfalto`,`baldosa`,`tierra`].map(t=>i.loadAsync(`${e}${t}.png`))),g=n.capabilities.getMaxAnisotropy();for(let e of[l,f,h])e.wrapS=e.wrapT=p,e.anisotropy=g;o.magFilter=s,o.minFilter=s,o.generateMipmaps=!1;let _=await i.loadAsync(`${e}bordillo.png`).catch(()=>null);_&&(_.generateMipmaps=!1,_.minFilter=d);let v=!1;if(m.compacta&&(a.type=u,_))try{let e=await M(_,o);_.dispose(),_=e,o.format=t,v=!0}catch(e){console.warn(`[suelo] máscaras sin empaquetar`,e?.message??e)}return{meta:r,ejeConBordillo:v,tipos:a,direccion:o,asfalto:l,baldosa:f,tierra:h,bordillo:_}}function V(t,n){return new e().setRGB(t[0]/255,t[1]/255,t[2]/255,a).multiplyScalar(n)}var H=`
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
  dBordillo = (texture2D(uBordillo, uvT).r * 255.0 - 128.0) / 127.0 * ${I.toFixed(1)};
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
`;function U(e,t,n=null){let r=new o({color:0xffffff,map:e,emissive:0xffffff,emissiveMap:e,name:t});return r.userData.esSuelo=!0,r.onBeforeCompile=e=>{Object.assign(e.uniforms,{uEmisivo:z.emisivo,uFactorLuz:z.factor,uDifuso:z.difuso}),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
        uniform vec3 uEmisivo;
        uniform float uFactorLuz, uDifuso;`).replace(`#include <map_fragment>`,`#include <map_fragment>
        DETALLE_SUELO_COLOR
        diffuseColor.rgb *= uDifuso;`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
        DETALLE_SUELO_EMISIVO
        totalEmissiveRadiance *= uEmisivo;`);let t=`0.0`;if(n){let{meta:r}=n,i=r.colores_srgb??{};Object.assign(e.uniforms,{uTipos:{value:n.tipos},uDireccion:{value:n.direccion},uAsfalto:{value:n.asfalto},uBaldosa:{value:n.baldosa},uTierra:{value:n.tierra},uBordillo:{value:n.bordillo},uZona:{value:new f(r.x0,r.z0,r.columnas*r.paso_m,r.filas*r.paso_m)},uMetros:{value:new l(r.metros_textura.asfalto,r.metros_textura.baldosa,r.metros_textura.tierra)},uColAsfalto:{value:V(i.calzada?i.calzada:L,i.calzada?F.calzada:1)},uColAcera:{value:V(i.acera?i.acera:R,i.acera?F.acera:1)}}),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
          varying vec3 vMundo;`).replace(`#include <project_vertex>`,`#include <project_vertex>
          vMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
          ${n.bordillo?`#define CON_BORDILLO`:``}
          ${n.ejeConBordillo?`#define EJE_CON_BORDILLO`:``}
          ${H}`).replace(`DETALLE_SUELO_COLOR`,`calculaSuelo(texture(map, vMapUv, 5.0).rgb);
          diffuseColor.rgb = mix(diffuseColor.rgb, sueloProc, pesoProc);`).replace(`DETALLE_SUELO_EMISIVO`,`totalEmissiveRadiance = mix(totalEmissiveRadiance, sueloProc, pesoProc);`),t=`pesoProc`}else e.fragmentShader=e.fragmentShader.replace(`DETALLE_SUELO_COLOR`,``).replace(`DETALLE_SUELO_EMISIVO`,``);e.fragmentShader=e.fragmentShader.replace(`#include <shadowmap_pars_fragment>`,`#include <shadowmap_pars_fragment>
        #include <shadowmask_pars_fragment>`).replace(`#include <opaque_fragment>`,`
        {
          float luzFoto = dot(totalEmissiveRadiance, vec3(0.2126, 0.7152, 0.0722)) / max(uFactorLuz, 0.02);
          float soleado = mix(smoothstep(${P[0]}, ${P[1]}, luzFoto), 1.0, ${t});
          float sombra = 1.0 - getShadowMask();
          outgoingLight *= 1.0 - ${N.toFixed(3)} * min(uFactorLuz, 1.0) * sombra * soleado;
        }
        #include <opaque_fragment>`)},r.customProgramCacheKey=()=>n?`suelo_procedural_v3${n.bordillo?`_bordillo`:``}`:`suelo_ortofoto_dia`,r}function W(e,t){if(t)for(let n of e){let e=n.material;n.material=U(e.emissiveMap,e.name,t),e.dispose()}}var G={activo:!0,rutaParcelas:`assets/agricultura/parcelas.json`,parcelaPruebas:`2-700`,cope:{radioCargaM:450,sitioTractor:[-306,-10,180],sitiosTractores:{tractor:[-306,-10,180],tractor_fendt_516:[-314,-10,180],tractor_jd_6r250:[-322,-10,180],tractor_nh_t7_300:[-330,-10,180],tractor_case_magnum_400:[-338,-10,180]},sitioCoche:[-291,-4,180],sitiosAperos:{arado:[-299,-11,180],cultivador:[-313,-6,180],abonadora:[-292,-11,180],sembradora:[-313,3,180],remolque:[-333,-12,90],arrancadora:[-299,3,180],plantadora:[-292,3,180]},sitioCosechadora:[-357,-8,180],sitiosCosechadoras:{cosechadora:[-357,-8,180],cosechadora_nh_cx790:[-371,-8,180],cosechadora_claas_lexion7700:[-387,-8,180]}},subcontrata:{pasoRutaM:.5,pasadaMinM:3,solapeAncho:.92,radioVueltaM:6.5,entradaM:3,salidaM:1.5,anticipacionM:3.5,velVueltaKmh:6,velSalidaKmh:9,atascoS:6,saltoAtascoM:6,maxVelocidadParaDejarKmh:4},reloj:{segundosPorDia:3600,diaInicial:1,pasarDias:[1,7,30]},labranza:{velocidadMinKmh:1,refrescoHierbaS:1,recuentoS:.5,rodadas:.55,rodadasApero:.35},riego:{ruta:`assets/agricultura/riego.json`,radioTajaderaM:9,maxPasosPorFotograma:16,refrescoHumedadS:.3,refrescoLaminaS:.06,acequia:{anchoM:.5,paredM:.08,altoM:.42,laminaM:.3,pasoM:1},barro:{agarre:.35,frenoN:2600,rodadas:.8}},mascara:{metrosPorPixel:{alto:.5,medio:.5,bajo:.5},ladoMax:{alto:1024,medio:1024,bajo:512},margenM:1.5},malla:{pasoM:1,pasoGrandeM:2,pasoGrandeDesdeM:400,alturaSobreSueloM:.03},fundidoLindeM:.8,subidasPorSegundo:10,pincel:{anchoInicialM:3,anchoMinM:.5,anchoMaxM:12,bordeSuaveM:.2,anchoRodadaM:.5,viaRodadasM:1.8,camara:{distanciaInicialM:70,alturaInicialM:40,distanciaMinM:3,distanciaMaxM:400}}},K=[{id:`rastrojo`,icono:`🌾`,nombre:`Rastrojo`},{id:`arar`,icono:`🟫`,nombre:`Arar`},{id:`gradear`,icono:`〰️`,nombre:`Gradear`},{id:`abonar`,icono:`⚪`,nombre:`Abonar`},{id:`sembrar`,icono:`🌱`,nombre:`Sembrar`},{id:`regar`,icono:`💧`,nombre:`Regar`},{id:`cosechar`,icono:`✂️`,nombre:`Cosechar`},{id:`rodar`,icono:`🛞`,nombre:`Rodadas`}];function q(){return G.activo?!0:typeof location<`u`&&new URLSearchParams(location.search).has(`agricultura`)}export{W as a,O as c,j as d,z as i,k as l,K as n,B as o,q as r,U as s,G as t,A as u};