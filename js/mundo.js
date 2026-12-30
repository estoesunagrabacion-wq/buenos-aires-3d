// La ciudad: carga de sectores, terreno, choques y objetos sueltos.
// Coordenadas del modelo: x este, y norte, z arriba (metros). En three: (x, z, -y).
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export const X0=-1460,X1=3880,Y0=-1620,Y1=2100,NX=18,NY=12,VER=.15;
const TB=[[-1700,1060,1200,6.0],[-1450,1060,1200,6.0],[-1200,1030,1150,6.0],[-1000,1022,1112,6.0],[-900,1024,1100,6.0],[-440,1020,1094,6.0],[-280,1019,1091,6.0],[-120,1011,1088,6.0],[-20,1004,1086,6.0],[113,1003,1079,6.0],[150,997,1030,5.2],[240,992,1032,4.6],[290,988,1036,4.6],[360,985,1029,4.6],[480,979,1023,4.6],[640,969,1014,4.6],[900,955,1004,4.6],[1010,945,992,4.6],[1080,905,957,4.6],[1130,868,935,4.6],[1300,805,890,4.8],[1450,720,835,5.4],[1550,600,770,6.2],[1650,505,700,6.4],[1730,400,610,6.2],[1800,290,490,6.0],[1870,180,385,5.8],[1960,60,290,5.6],[2200,60,290,5.6]];   // relieve: [y, empieza a bajar, termina, cuánto baja]; igual que src/terreno.py
export function desnivel(x,y){let i=0;while(i<TB.length-2&&y>TB[i+1][0])i++;const p=TB[i],q=TB[i+1],t=Math.max(0,Math.min(1,(y-p[0])/(q[0]-p[0]))),a=p[1]+(q[1]-p[1])*t,b=p[2]+(q[2]-p[2])*t,s=Math.max(0,Math.min(1,(x-a)/(b-a)));return-(p[3]+(q[3]-p[3])*t)*(.5*s+.5*s*s*(3-2*s))}
export const json=u=>bajar(u).then(b=>JSON.parse(new TextDecoder().decode(b)));

// --- Texturas compartidas entre todos los archivos. En alta hay color y relieve al doble de puntos (texturas_hd).
/** cajas de las galerías que se pueden caminar (Barolo y Güemes), dos vectores cada una */
export const GALERIA={value:[0,1,2,3].map(i=>i%2?new T.Vector4(0,1,1,1):new T.Vector4(1e6,1e6,1,0))};
/** compensa adentro lo que la cámara abre de noche */
export const ADENTRO={value:1};
export const DIA={value:new T.Vector3(1,1,1)};
/** zona sin luz (x, y, radio, cuánto): apaga ventanas, carteles y faroles de una cuadra. Va en el sombreador de todos los materiales, sin costo cuando no hay corte */
export const APAGON={x:0,y:0,z:0,w:0};
{const L=T.ShaderLib.physical;L.uniforms.uApa={value:APAGON};L.fragmentShader='uniform vec4 uApa;\n'+L.fragmentShader.replace('#include <aomap_fragment>',`if(uApa.w>0.){vec3 wA=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;totalEmissiveRadiance*=1.-uApa.w*smoothstep(uApa.z,uApa.z*.88,length(vec2(wA.x-uApa.x,-wA.z-uApa.y)));}
#include <aomap_fragment>`)}
export const NOCHE={value:0},MOJADO={value:0},LLUVIA={value:0},TIEMPO={value:0};
let HD=false;export const definicion=v=>HD=v;
const tex=new Map(),tl=new T.TextureLoader();
// En la versión de Claude los archivos chicos viajan juntos, porque entran 512 como mucho (src/paquetes.py). paquetes.json dice en cuál está cada uno; en la web suelta va cada archivo por su lado
let IXP=null;const PQ=new Map(),indice=()=>IXP??=window.PAQ?fetch('paquetes.json').then(r=>r.json()):Promise.resolve({});
async function crudo(u){const i=(await indice())[u],tr=async v=>{const q=await fetch(v);if(!q.ok)throw Error(v+' '+q.status);return q.arrayBuffer()};if(!i)return tr(u);let p=PQ.get(i[0]);if(!p){p=tr(i[0]);p.catch(()=>PQ.delete(i[0]));while(PQ.size>9)PQ.delete(PQ.keys().next().value)}else PQ.delete(i[0]);PQ.set(i[0],p);return(await p).slice(i[1],i[1]+i[2])}
async function imagen(u){if(!(await indice())[u])return tl.loadAsync(u);const t=new T.Texture(await createImageBitmap(new Blob([await crudo(u)],{type:'image/jpeg'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'}));t.needsUpdate=true;return t}
function textura(uri){if(!tex.has(uri))tex.set(uri,imagen(HD&&!/_r\.jpg|plano_lejos|int_arte/.test(uri)?uri.replace('texturas/','texturas_hd/'):uri).then(t=>{t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=HD?16:8;return t}));return tex.get(uri)}
const cargador=new GLTFLoader();
cargador.register(p=>({name:'BA_texturas',loadTexture:i=>textura(p.json.images[p.json.textures[i].source].uri)}));
export async function descompresor(){
  try{const{MeshoptDecoder:d}=await import('three/addons/libs/meshopt_decoder.module.js');if(!d.supported)throw 0;await d.ready;cargador.setMeshoptDecoder(d)}
  catch{const{MeshoptDecoder:d}=await import('./meshopt_js.js');await d.ready;cargador.setMeshoptDecoder(d)}   // sin WebAssembly: más lento, igual resultado
}
// Los paños que de cerca se reemplazan por un módulo 3D: cada vértice sabe dónde está el centro de su paño
/** con suavizado de varias muestras, los bordes de las hojas y las rejas se reparten entre ellas; sin él, corte simple */
export const SUAVE={v:true};
export const CERCA={x:{value:new T.Vector3(0,0,0)},f:{value:new T.Vector3(0,0,0)}};
const MJ=[];
/** faros, luces de freno, globos y carteles según qué tan de noche es */
export const luces=()=>{const n=NOCHE.value;for(const[m,a,b]of MJ)m.emissiveIntensity=a+(b-a)*n};
const LUZ={local:[.20,.46],museo:[.20,.46],museot:[.20,.46],luz:[.35,4.2],freno:[.5,3.2],carteles:[0,.5],carteles_calles:[0,.35]};
const claveN=n=>n.startsWith('carteles_')&&/\d/.test(n)?'carteles':n;
function encender(m){const q=LUZ[claveN(m.name)];if(!q||m.userData.lz)return;m.userData.lz=1;if(m.name.startsWith('carteles')){m.emissive.set(0xffffff);m.emissiveMap=m.map}if(m.name==='local')m.emissive.set(0xffffff);if(m.name==='museo'||m.name==='museot'){m.emissive.set(0xffffff);m.emissiveMap=m.map}MJ.push([m,...q]);m.emissiveIntensity=q[0]+(q[1]-q[0])*NOCHE.value;m.addEventListener('dispose',()=>{const i=MJ.findIndex(e=>e[0]===m);if(i>=0)MJ.splice(i,1)})}
// Suelos: manchas grandes para que no se note la repetición, y agua: piso oscuro, brillo, charcos y gotas
const RU='float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}\n';
// Grano de cerca: a pocos metros las fotos ya no dan más, y una textura fina repetida cada 60 cm pone los poros y la arenilla. De lejos se borra sola. fuerza: 0 lo saca del sombreador
export const GRANO={fuerza:0,t:{value:null}};
export const ponerGrano=async f=>{GRANO.fuerza=f;if(!f)return;const t=await tl.loadAsync('texturas/grano.jpg');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=16;GRANO.t.value=t};
/** suma el grano a un sombreador que ya tiene la posición en el mundo; cond: dónde vale */
export const granear=(s,pos,cond='true',k=1)=>{if(!GRANO.fuerza)return;s.uniforms.tGr=GRANO.t;const f=(GRANO.fuerza*k).toFixed(2);
 s.fragmentShader='uniform sampler2D tGr;vec3 gGr=vec3(0.),gA=vec3(0.),gB=vec3(0.);\n'+s.fragmentShader.replace('#include <alphamap_fragment>',`{vec3 gx=dFdx(${pos}),gy=dFdy(${pos}),gn=abs(cross(gx,gy));float gd=smoothstep(11.,3.,length(vViewPosition));if(gd>0.&&(${cond})){vec2 q,a,b;
  if(gn.y>=gn.x&&gn.y>=gn.z){q=${pos}.xz;a=gx.xz;b=gy.xz;gA=vec3(1.,0.,0.);gB=vec3(0.,0.,1.);}else if(gn.x>gn.z){q=${pos}.zy;a=gx.zy;b=gy.zy;gA=vec3(0.,0.,1.);gB=vec3(0.,1.,0.);}else{q=${pos}.xy;a=gx.xy;b=gy.xy;gA=vec3(1.,0.,0.);gB=vec3(0.,1.,0.);}
  vec3 g1=textureGrad(tGr,q*1.63,a*1.63,b*1.63).rgb-.5,g2=textureGrad(tGr,q.yx*.47+.3,a.yx*.47,b.yx*.47).rgb-.5;gGr=(g1+g2*.55)*gd*${f};diffuseColor.rgb*=1.+clamp(gGr.r*.95,-.5,.5);}}
#include <alphamap_fragment>`).replace('#include <clearcoat_normal_fragment_begin>','if(gGr!=vec3(0.))normal=normalize(normal+(viewMatrix*vec4(gA*gGr.g+gB*gGr.b,0.)).xyz*.75);\n#include <clearcoat_normal_fragment_begin>')};
const suelo=ch=>s=>{Object.assign(s.uniforms,{mojado:MOJADO,llu:LLUVIA,tie:TIEMPO});s.vertexShader='varying vec3 vMu;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvMu=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader='uniform float mojado,llu,tie;varying vec3 vMu;float chr=0.;vec2 gota=vec2(0.);\n'+RU+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 {vec2 w=vMu.xz;float a=rs(w*.11)*.6+rs(w*.31+7.)*.4,b=rs(w*vec2(1.7,1.7));diffuseColor.rgb*=mix(.84,1.12,a)*mix(.96,1.04,b);
 if(mojado>0.){chr=smoothstep(${ch},${ch}+.10,rs(w*.23+3.)*.55+rs(w*.71+9.)*.35+b*.10)*mojado;diffuseColor.rgb*=1.-mojado*.42-chr*.22;
  float lj=length(fwidth(w));if(llu>.02&&lj<.16){for(int k=0;k<2;k++){vec2 q=w*(k==0?2.1:3.3)+float(k)*5.3,i=floor(q),f=fract(q)-.5;float h=hs(i+floor(tie*1.25+hs(i))*.37),t=fract(tie*1.25+hs(i));if(h<llu*.85){vec2 d=f-(vec2(hs(i+1.7),hs(i+4.1))-.5)*.5;float l=length(d),o=l-t*.42;gota+=d/(l+1e-4)*sin(o*70.)*smoothstep(.07,0.,abs(o))*(1.-t);}}gota*=smoothstep(.16,.03,lj);}}}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,mix(.40,.06,chr),mojado);').replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectSpecular*=1.-mojado*mix(.30,.48,chr);').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 if(mojado>0.){vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),ex=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz),ez=normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz);normal=normalize(mix(normal,up,chr*.94+mojado*.18)+(ex*gota.x+ez*gota.y)*mix(.10,.42,chr));}`);granear(s,'vMu')};
const SUELO={asfalto:.50,vereda:.55,vereda_mayo:.54,techo:.60,techo_baldosa:.70,pasto:.80,piedra:.75,sendero:.52};
// Hojas: brisa y luz que atraviesa
const hojas=s=>{s.uniforms.tie=TIEMPO;s.uniforms.llu=LLUVIA;s.vertexShader='uniform float tie,llu;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 {vec3 q=(modelMatrix*vec4(transformed,1.)).xyz;
 #ifdef USE_INSTANCING
 q=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 #endif
 float f=.035+.07*llu;transformed+=vec3(sin(tie*1.5+q.x*.55+q.y*.8),sin(tie*2.1+q.z*.7)*.5,cos(tie*1.3+q.z*.6+q.y*.7))*f*smoothstep(1.5,6.,transformed.y)+vec3(sin(tie*5.3+q.x*4.+q.y*3.),0.,cos(tie*4.7+q.z*4.))*f*.35;}`);
 s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n {if(vColor.b>vColor.g*2.5){float l=dot(sampledDiffuseColor.rgb,vec3(.33));diffuseColor.rgb=vec3(.40,.25,.80)*(.30+2.6*l)*(.35+.65*vColor.b);}else{float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(vec3(l)*vec3(1.,1.04,.80),diffuseColor.rgb,.88)*1.22;}}').replace('#include <alphatest_fragment>',`{vec3 gn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));diffuseColor.a*=smoothstep(.20,.52,abs(dot(gn,normalize(vViewPosition))));}
#include <alphatest_fragment>`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 #if NUM_DIR_LIGHTS>0
 reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(1.,1.04,.50)*.22*max(0.,dot(normalize(-vViewPosition),directionalLights[0].direction)*.6+.4);
 #endif
 reflectedLight.indirectDiffuse*=1.3;`)};
// Ciudad lejana: ventanas encendidas
// El plano de lejos es de 1 m por píxel: si toca verlo de cerca, lleva grano de asfalto o juntas de baldosa
const CARGA=new T.DataTexture(new Uint8Array(NX*NY*4),NX,NY);CARGA.needsUpdate=true;   // qué tramos ya tienen el suelo detallado: ahí el plano de lejos no se dibuja
const marcar=(k,v)=>{CARGA.image.data[(parseInt(k[1],36)*NX+parseInt(k[0],36))*4]=v?255:0;CARGA.needsUpdate=true};
const planoLejos=s=>{s.uniforms.carga={value:CARGA};s.vertexShader='varying vec3 vPl;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvPl=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 vPl;uniform sampler2D carga;float hp(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float rp(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hp(i),hp(i+vec2(1,0)),f.x),mix(hp(i+vec2(0,1)),hp(i+vec2(1,1)),f.x),f.y);}\n'+s.fragmentShader.replace('#include <map_fragment>',`{vec2 cg=vec2((vPl.x-(${X0}.))/${X1-X0}.,(-vPl.z-(${Y0}.))/${Y1-Y0}.);if(cg.x>0.&&cg.y>0.&&cg.x<1.&&cg.y<1.&&texture2D(carga,cg).r>.5)discard;}
#include <map_fragment>
 {float dl=length(vViewPosition),k=1.-smoothstep(25.,110.,dl);if(k>0.){vec3 q=diffuseColor.rgb;float l=dot(q,vec3(.33)),verde=step(max(q.r,q.b)*1.12,q.g),cl=smoothstep(.16,.34,l)*(1.-verde);
  float gr=(rp(vPl.xz*38.)-.5)*.30*(1.-smoothstep(6.,26.,dl))+(rp(vPl.xz*3.1)-.5)*.14+(rp(vPl.xz*.45)-.5)*.12;
  vec2 w=vPl.xz/.4,fw=max(fwidth(w),vec2(.02)),b=abs(fract(w-.5)-.5);float j=max(1.-smoothstep(0.,1.5*fw.x,b.x),1.-smoothstep(0.,1.5*fw.y,b.y))*clamp(.12/max(fw.x,fw.y),0.,1.);
  diffuseColor.rgb*=1.+k*(gr*(1.+verde*.6)-cl*(j*.22-(hp(floor(w/2.))-.5)*.10));}}`)};
const lejos=x4=>s=>{s.uniforms.noche=NOCHE;s.vertexShader='varying vec3 vMu;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvMu=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='uniform float noche;varying vec3 vMu;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`if(noche>0.){vec2 w=vMapUv*${x4?'4.':'1.'},i=floor(w),f=fract(w);float v=step(.30,f.x)*step(f.x,.70)*step(.24,f.y)*step(f.y,.81);float h=fract(sin(dot(i+floor(vMu.xz/23.),vec2(12.9898,78.233)))*43758.5453);totalEmissiveRadiance+=noche*v*step(h,.38)*mix(vec3(1.,.72,.42),vec3(.8,.9,1.),step(h,.07))*.42;}`)};

// Suciedad de los frentes según el lugar: manchas, chorreaduras y salpicadura al pie. Vale igual para el paño plano y para lo suelto
const SUCIO=`{vec2 w=vec2(vMu.x+vMu.z*.7,vMu.y);float a=rs(w*.33),b=rs(vec2((vMu.x+vMu.z)*1.5,vMu.y*.085)),c=rs(w*2.3),h=vMu.y+smoothstep(1000.,1050.,vMu.x)*4.8;diffuseColor.rgb*=mix(.87,1.05,a)*mix(.84,1.04,smoothstep(.18,.72,b))*mix(.95,1.03,c)*mix(.72,1.,smoothstep(0.,1.5,h+(a-.5)*.9));}`;
const ensuciar=m=>{if(m.userData.su)return;m.userData.su=1;m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vMu;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvMu=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 vMu;\n'+RU+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+SUCIO);granear(s,'vMu')};m.customProgramCacheKey=()=>'sucio'};
const muros=g=>{g.traverse(o=>{if(o.isMesh&&['liso','medianera','hormigon'].includes(o.material.name))ensuciar(o.material)});return g};
const mascara=s=>{s.uniforms.noche=NOCHE;s.vertexShader='varying vec3 vMu;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvMu=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='uniform float noche;varying vec3 vMu;\n'+RU+s.fragmentShader.replace('#include <color_fragment>','vec4 mk=texture2D(roughnessMap,vRoughnessMapUv);diffuseColor.rgb*=mix(vec3(1.),vColor.rgb,mk.r);if(mk.b>.8)diffuseColor.rgb*=.42;if(mk.b<.3)'+SUCIO).replace('#include <metalnessmap_fragment>','float metalnessFactor=0.;')
 .replace('#include <emissivemap_fragment>','if(noche>0.&&mk.b>.3){vec3 q=floor(vec3(dot(vMu.xz,vec2(.31,.29)),vMu.y*.29+.1,dot(vMu.xz,vec2(-.29,.31))));float h=fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);float e=mk.b>.8?step(h,.42):.9;totalEmissiveRadiance+=noche*e*mix(vec3(1.,.72,.42),vec3(.8,.9,1.),step(h,.08))*(mk.b>.8?.5:.75)*(.25+diffuseColor.rgb*2.2);}');granear(s,'vMu','mk.b<.3')};
const conPano=(m,u,sombra)=>{m.onBeforeCompile=s=>{if(m.name==='fachadas_p')mascara(s);s.uniforms.uCer=u;if(sombra)s.uniforms.uTr={value:m.userData.tr};s.vertexShader='attribute vec2 pano;uniform vec3 uCer;'+(sombra?'uniform mat3 uTr;':'')+'\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 {vec2 q=(${sombra?'uTr':'mapTransform'}*vec3(pano,1.)).xy*vec2(${X1-X0}.,${Y1-Y0}.)+vec2(${X0}.,${Y0}.);if(distance(q,uCer.xy)<uCer.z)transformed=vec3(0.,-1e4,0.);}`)};m.customProgramCacheKey=()=>'pano'+(sombra?1:m.name)};
const preparaPano=o=>{const m=o.material,u=m.name==='alfa_p'?CERCA.f:CERCA.x;o.geometry.setAttribute('pano',o.geometry.attributes.uv1);conPano(m,u);m.map.updateMatrix();const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide,map:m.alphaTest?m.map:null,alphaTest:m.alphaTest});d.userData.tr=m.map.matrix.clone();conPano(d,u,true);o.customDepthMaterial=d};
const retocar=m=>{if(m.userData.rt)return;m.userData.rt=1;encender(m);const n=m.name;if(SUELO[n]!==undefined){m.onBeforeCompile=suelo(SUELO[n].toFixed(2));m.customProgramCacheKey=()=>'su'+SUELO[n]}else if(n==='local'){m.envMapIntensity=.16;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=vColor.rgb;')};m.customProgramCacheKey=()=>'local'}else if(n==='museo'||n==='museot'){m.envMapIntensity=.16;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor.rgb;')};m.customProgramCacheKey=()=>'museo'}else if(n==='cristal'){m.transparent=true;m.depthWrite=false;m.envMapIntensity=1.25}else if(n==='hojas'){m.onBeforeCompile=hojas;m.customProgramCacheKey=()=>'ho'}else if(n==='plano_lejos'){m.onBeforeCompile=planoLejos;m.customProgramCacheKey=()=>'pl'}else if(n==='lejos'){m.onBeforeCompile=lejos(HD);m.customProgramCacheKey=()=>'le'+HD}};
/** los paños viajan en un trozo propio al final del GLB («PANO») */
const trozo=b=>{const d=new DataView(b);let o=12;while(o+8<=b.byteLength){const n=d.getUint32(o,true);if(d.getUint32(o+4,true)===0x4F4E4150)return b.slice(o+8,o+8+n);o+=8+n}return null};
// Galerías: la luz de adentro viene calculada en cada vértice (lámparas y claridad de los portales)
let AMB=null;const LG=[];
export const lucesGaleria=()=>{for(const m of LG)m.emissiveIntensity=1.7*ADENTRO.value};
export function ambiente(r){const e=new T.Scene(),B=(x,y,z,a,b,c,k)=>{const m=new T.Mesh(new T.BoxGeometry(a,b,c),new T.MeshBasicMaterial({color:new T.Color(...k),side:T.BackSide}));m.position.set(x,y,z);e.add(m)};B(0,3,0,9,12,46,[.34,.25,.16]);
  const L=(x,y,z,s,k)=>{const m=new T.Mesh(new T.SphereGeometry(s,10,8),new T.MeshBasicMaterial({color:new T.Color(...k)}));m.position.set(x,y,z);e.add(m)};for(let i=-3;i<4;i++){L(0,5,i*5,.45,[14,9.5,5.4]);L(-3.4,1.6,i*5+2,.2,[12,8,4.4]);L(3.4,1.6,i*5+2,.2,[12,8,4.4])}for(const s of[-1,1]){const m=new T.Mesh(new T.PlaneGeometry(6,10),new T.MeshBasicMaterial({color:new T.Color(1.6,1.7,1.8),side:T.DoubleSide}));m.position.set(0,3,s*22);e.add(m)}
  const p=new T.PMREMGenerator(r);AMB=p.fromScene(e,.015).texture;p.dispose()}
const interior=s=>{s.uniforms.uDia=DIA;s.uniforms.uAd=ADENTRO;s.vertexShader='attribute vec2 luzg;varying vec2 vLg;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLg=luzg;');
 s.fragmentShader='uniform vec3 uDia;uniform float uAd;varying vec2 vLg;\n'+s.fragmentShader.replace('#include <aomap_fragment>',`{vec3 irr=vLg.x*vec3(1.,.77,.52)*uAd+vLg.y*uDia;
 #ifdef USE_NORMALMAP_TANGENTSPACE
 irr*=.35+.65*pow(saturate(dot(normal,nonPerturbedNormal)),6.);
 #endif
 reflectedLight.indirectDiffuse=material.diffuseColor*irr*1.15;reflectedLight.indirectSpecular*=min(1.4,.12+1.1*dot(irr,vec3(.4,.4,.2)));}`)};
const deGaleria=o=>{const m=o.material,n=m.name;o.castShadow=false;o.receiveShadow=true;if(n==='g_vidrio'){m.envMapIntensity=.9;m.depthWrite=false;o.renderOrder=4;o.receiveShadow=false;return}if(n==='g_luz'){LG.push(m);m.emissiveIntensity=1.7;return}
  o.geometry.setAttribute('luzg',o.geometry.attributes.uv1);o.geometry.deleteAttribute('uv1');m.envMap=AMB;m.envMapIntensity=1;m.onBeforeCompile=interior;m.customProgramCacheKey=()=>'galeria'};
export const galeria=u=>bajar(u).then(b=>cargador.parseAsync(b,'')).then(g=>{g.scene.traverse(o=>o.isMesh&&deGaleria(o));return g.scene});
const LACA={};   // chapa de auto: color con una capa de barniz encima
// Agua: ondas sumadas en el sombreador; el cielo se refleja por el mapa de entorno
export const AGUA={value:0};
const agua=m=>{if(m.userData.ag)return;m.userData.ag=1;m.color.set(0x2b3a30);m.roughness=.09;m.metalness=0;m.envMapIntensity=.92;m.onBeforeCompile=s=>{s.uniforms.tAg=AGUA;s.vertexShader='varying vec3 vMu;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvMu=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='uniform float tAg;varying vec3 vMu;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec2 g=vec2(0.),p=vMu.xz;float a=.030,f=.55;for(int i=0;i<7;i++){float q=float(i)*2.4+.6;vec2 d=vec2(cos(q),sin(q));float h=dot(p,d)*f+tAg*sqrt(9.8*f)*.55+float(i)*1.7;g+=d*cos(h+1.3*sin(dot(p,d.yx)*f*.37))*a;f*=1.62;a*=.93;}float l=length(vViewPosition);g*=mix(1.,.18,smoothstep(20.,260.,l));normal=normalize((viewMatrix*vec4(normalize(vec3(-g.x,1.,-g.y)),0.)).xyz);}`)};m.customProgramCacheKey=()=>'agua'};
const laca=m=>LACA[m.name]??=(q=>{q.name=m.name;return q})(new T.MeshPhysicalMaterial({color:m.color,vertexColors:true,roughness:.42,metalness:.22,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.15}));
const arreglar=g=>{g.scene.traverse(o=>{if(o.isMesh){if(o.material.name==='chapa'||o.material.name==='laca')o.material=laca(o.material);retocar(o.material);if(o.material.name==='agua')agua(o.material);if(o.material.name==='fachadas'&&!o.material.userData.mk){o.material.userData.mk=1;o.material.onBeforeCompile=mascara;o.material.customProgramCacheKey=()=>'mk'}if(o.material.name.endsWith('_p')&&o.geometry.attributes.uv1)preparaPano(o);o.receiveShadow=true;const m=o.material;if(m.alphaTest>0)m.alphaToCoverage=SUAVE.v;if(m.name==='pintura'){m.polygonOffset=true;m.polygonOffsetFactor=m.polygonOffsetUnits=-2}if(HD&&m.name==='lejos'&&!m.userData.x4){m.userData.x4=1;m.map.repeat.multiplyScalar(.25);m.map.offset.multiplyScalar(.25)}}});return g.scene};
/** baja un archivo y, si viene comprimido con gzip, lo abre */
export async function bajar(u){const b=await crudo(u),c=new Uint8Array(b,0,2);return c[0]===31&&c[1]===139?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b}
export const glb=u=>bajar(u).then(b=>cargador.parseAsync(b,'')).then(arreglar);
/** GLB fijo que trae sus paños (los edificios emblemáticos) */
export const conPanos=async(u,k,fa)=>{const b=await bajar(u),g=muros(arreglar(await cargador.parseAsync(b,''))),p=trozo(b);if(p&&fa)fa.sector(k,p);return g};

// --- Sectores
export class Ciudad{
  constructor(esc,radio){this.e=esc;this.r=radio;this.s=new Map();this.lej=new Map();this.cola=0;this.falla=new Map()}
  async base(){const g=await glb('lejos.glb');this.e.add(g);g.updateMatrixWorld(true);g.traverse(o=>{if(o.name.startsWith('lejos_'))this.lej.set(o.name.slice(6),o)})}
  dist(k,x,y){const w=(X1-X0)/NX,h=(Y1-Y0)/NY,a=X0+w*parseInt(k[0],36),b=Y0+h*parseInt(k[1],36);return Math.hypot(Math.max(a-x,0,x-a-w),Math.max(b-y,0,y-b-h))}
  // pide lo que falta cerca de (x,y); devuelve promesas de lo inmediato
  // de lo más cercano a lo más lejano, contando hacia dónde se va (vx,vy en m/s); lo que está encima no espera turno
  async cerca(x,y,urg=60,vx=0,vy=0){const F=[],P=[],t=performance.now();for(let i=0;i<NX;i++)for(let j=0;j<NY;j++){const k=i.toString(36)+j.toString(36),d=this.dist(k,x,y),q=this.s.get(k);
    if(q){if(q.g&&d>this.r+(this.hol??130))this.soltar(k);continue}const e=vx||vy?Math.min(d,this.dist(k,x+vx*3,y+vy*3)+15,this.dist(k,x+vx*6,y+vy*6)+40):d;if(e<this.r&&!(this.falla.get(k)?.t>t))F.push([e,k])}
    F.sort((a,b)=>a[0]-b[0]);for(const[e,k]of F)if(e<Math.max(urg,45)?this.cola<6||e<urg:this.cola<2)P.push([e,this.pedir(k)]);
    await Promise.all(P.filter(p=>p[0]<urg).map(p=>p[1]))}
  async pedir(k){const q={};this.s.set(k,q);this.cola++;try{const b=await bajar(`sector_${k}.glb`),g=muros(await arreglar(await cargador.parseAsync(b,''))),pn=this.fa&&trozo(b);if(this.s.get(k)!==q)return;if(pn)this.fa.sector(k,pn);g.traverse(o=>o.castShadow=o.isMesh);q.g=g;this.e.add(g);const l=this.lej.get(k);if(l)l.visible=false;this.cambio=true;marcar(k,1);this.falla.delete(k)}catch(e){console.warn(e);this.s.delete(k);const n=(this.falla.get(k)?.n||0)+1;this.falla.set(k,{n,t:performance.now()+Math.min(20000,700*2**n)});if(n===3)this.alFallar?.()}finally{this.cola--}}
  soltar(k){marcar(k,0);this.fa?.quitar(k);const q=this.s.get(k);this.s.delete(k);this.e.remove(q.g);q.g.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const t of[o.material.map,o.material.normalMap,o.material.roughnessMap,o.material.metalnessMap])if(t)t.dispose();o.material.dispose()}});const l=this.lej.get(k);if(l)l.visible=true}
}

// --- Suelo: el plano de 1 m por píxel dice qué se pisa
let px,PW;
export async function leerPlano(){const im=await tl.loadAsync('mapa.png').then(t=>t.image),c=document.createElement('canvas'),H=im.height,B=512;PW=c.width=im.width;c.height=B;px=new Uint8ClampedArray(PW*H*4);const k=c.getContext('2d',{willReadFrequently:true});for(let y=0;y<H;y+=B){const h=Math.min(B,H-y);k.drawImage(im,0,y,PW,h,0,0,PW,h);px.set(k.getImageData(0,0,PW,h).data,y*PW*4)}return im}   // de a franjas: en los teléfonos un lienzo de 18 millones de puntos sale vacío
export function piso(x,y){const i=x-X0|0,j=Y1-y|0;if(x<X0+2||x>X1-2||y<Y0+2||y>Y1-2)return'fuera';const o=(j*PW+i)*4,r=px[o],b=px[o+2];return r<100&&b<112?'calle':r===176&&b===150||r===90&&b===200?'fuera':'vereda'}
/** de qué es el piso, para los sonidos: agua, pasto, calle o vereda */
export function tierra(x,y){const i=x-X0|0,j=Y1-y|0;if(i<0||j<0||i>=PW||x>X1-1||y<Y0+1)return'vereda';const o=(j*PW+i)*4,r=px[o],g=px[o+1],b=px[o+2];return r===90&&b===200?'agua':r===110&&b===206?'fuente':r===112&&g===158?'pasto':r<100&&b<112?'calle':'vereda'}
// Alturas medidas sobre los modelos, cada 25 cm: escalinatas, pórticos, umbrales y barranca. 0 nada, 1 a 254 altura, 255 pared (src/gradas.py)
let GR=null,GW=0,GB=null;
export async function leerGradas(){const q=await fetch('gradas.bin');if(!q.ok)throw Error(q.status);let b=await q.arrayBuffer();const c=new Uint8Array(b);if(c[0]===31&&c[1]===139)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const d=new DataView(b);GW=d.getUint32(0,true);const n=d.getUint32(8,true),I=new Uint32Array(b,12,n);GB=new Uint8Array(b,12+n*4);GR=new Int32Array(GW*d.getUint32(4,true)).fill(-1);I.forEach((k,i)=>GR[k]=i)}
// Techos cada 2 m: para que las naves no atraviesen edificios
let TE=null,TW=0,TH=0;
export async function leerTechos(){let b=await fetch('techos.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()});if(new Uint8Array(b)[0]===31)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const d=new DataView(b);TW=d.getUint32(0,true);TH=d.getUint32(4,true);TE=new Uint8Array(b,8)}
export const techo=(x,y)=>{if(!TE)return 0;const i=(x-X0)/2|0,j=(y-Y0)/2|0;return i<0||j<0||i>=TW||j>=TH?0:TE[j*TW+i]*.8};
const grada=(x,y)=>{if(!GR)return 0;const i=(x-X0)*4|0,j=(y-Y0)*4|0,k=GR[(j>>5)*GW+(i>>5)];return k>=0?GB[k*1024+(j&31)*32+(i&31)]:0};
export const pared=(x,y)=>grada(x,y)===255;
export const alto=(x,y)=>{const v=grada(x,y);return desnivel(x,y)+(piso(x,y)==='calle'?0:VER)+(v&&v<255?(v*2-22)/100:0)};
/** para los autos: en la calzada no cuenta el cordón */
export const altoC=(x,y)=>{const v=grada(x,y),c=piso(x,y)==='calle',h=v&&v<255?(v*2-22)/100:0;return desnivel(x,y)+(c?0:VER)+(c&&h>.09&&h<.2?0:h)};

// --- Choques: huellas de edificios y objetos finos, en una grilla de 20 m
const G=new Map(),GP=new Map(),C=20,ck=(i,j)=>i*1000+j,cel=v=>Math.floor((v+2000)/C);
export function agregarHuella(p,emb){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of p){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}const h={p,b:[a,b,c,d],e:emb===true};for(let i=cel(a-3);i<=cel(c+3);i++)for(let j=cel(b-3);j<=cel(d+3);j++){const k=ck(i,j);G.has(k)?G.get(k).push(h):G.set(k,[h])}}
export function agregarPoste(x,y,r){const k=ck(cel(x),cel(y));GP.has(k)?GP.get(k).push([x,y,r]):GP.set(k,[[x,y,r]])}
export function borde(p,x,y){let d=false,m=1e9,qx=0,qy=0;for(let i=0,j=p.length-1;i<p.length;j=i++){const[ax,ay]=p[i],[bx,by]=p[j];if(ay>y!==by>y&&x<(bx-ax)*(y-ay)/(by-ay)+ax)d=!d;const vx=bx-ax,vy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy||1))),ex=ax+vx*t,ey=ay+vy*t,q=Math.hypot(x-ex,y-ey);if(q<m){m=q;qx=ex;qy=ey}}return{d,m,qx,qy}}
export function choca(x,y,R=0,pie=false){if(pie&&pared(x,y))return true;for(const h of G.get(ck(cel(x),cel(y)))||[]){if(pie&&h.e&&GR)continue;const b=h.b;if(x<b[0]-R||x>b[2]+R||y<b[1]-R||y>b[3]+R)continue;const q=borde(h.p,x,y);if(q.d||q.m<R)return true}return false}
export function quitarPoste(x,y){const L=GP.get(ck(cel(x),cel(y)));if(!L)return;const i=L.findIndex(p=>Math.abs(p[0]-x)<.06&&Math.abs(p[1]-y)<.06);if(i>=0)L.splice(i,1)}
/** saca un círculo de radio R de las paredes y postes; devuelve [x,y,tocó] */
/** un paso a pie: sube escalones, no atraviesa paredes ni se tira de un pórtico; devuelve [x,y] */
export function andar(x0,y0,x,y,R){if(!GR||pared(x0,y0))return sacar(x,y,R).slice(0,2);const z=alto(x0,y0);for(const[a,b]of[[x,y],[x,y0],[x0,y]]){const[p,q]=sacar(a,b,R,true,true);if(!pared(p,q)&&Math.abs(alto(p,q)-z)<.5)return[p,q]}return[x0,y0]}
/** lo que sobresalen pilastras, zócalos y vidrieras del borde del lote */
const RELIEVE=.2;
/** separa un círculo de las paredes medidas de los edificios emblemáticos; null si no toca ninguna */
export function despegar(x,y,R){let hay=false;for(let v=0;v<3;v++){let sx=0,sy=0,n=0;for(let i=0;i<16;i++){const c=Math.cos(i*Math.PI/8),s=Math.sin(i*Math.PI/8);for(let r=R;r>.1;r-=.24)if(pared(x+c*r,y+s*r)){const k=R-r+.12;sx-=c*k;sy-=s*k;n++}}if(!n)break;const l=Math.hypot(sx,sy);if(l<1e-4)break;const p=Math.min(.12,l);x+=sx/l*p;y+=sy/l*p;hay=true}return hay?[x,y]:null}
/** el lugar libre más cercano para pararse */
export function libreCerca(x,y){if(!pared(x,y))return[x,y];for(let r=.5;r<14;r+=.5)for(let k=0;k<16;k++){const a=x+Math.cos(k*Math.PI/8)*r,b=y+Math.sin(k*Math.PI/8)*r;if(!choca(a,b,.35,true)&&piso(a,b)!=='fuera')return[a,b]}return[x,y]}
export function sacar(x,y,R,postes=true,pie=false){let t=false;for(let v=0;v<4;v++){let hay=false;
  for(const h of G.get(ck(cel(x),cel(y)))||[]){if(pie&&h.e)continue;const b=h.b,S=R+(h.e?0:RELIEVE);if(x<b[0]-S||x>b[2]+S||y<b[1]-S||y>b[3]+S)continue;const q=borde(h.p,x,y);if(!q.d&&q.m>=S)continue;let nx=x-q.qx,ny=y-q.qy,l=Math.hypot(nx,ny)||1e-6;if(q.d){nx=-nx;ny=-ny}x=q.qx+nx/l*(S+.005);y=q.qy+ny/l*(S+.005);hay=true}
  if(GR&&!pared(x,y)){const q=despegar(x,y,pie?.33:R);if(q){[x,y]=q;hay=true}}
  if(postes){const i=cel(x),j=cel(y);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const[px,py,r]of GP.get(ck(i+a,j+b))||[]){const dx=x-px,dy=y-py,l=Math.hypot(dx,dy)||1e-6;if(l<R+r){x=px+dx/l*(R+r+.005);y=py+dy/l*(R+r+.005);hay=true}}}
  if(!hay)break;t=true}return[x,y,t]}

// --- Prototipos instanciados
export class Muestras{ // un juego de InstancedMesh por prototipo
  constructor(esc,nodo,max,{color=false,sombra=false}={}){this.m=[];this.max=max;nodo.updateMatrixWorld(true);nodo.traverse(o=>{if(!o.isMesh)return;const i=new T.InstancedMesh(o.geometry,o.material,max);i.frustumCulled=false;i.receiveShadow=true;i.castShadow=sombra;i.count=0;i.instanceMatrix.setUsage(T.DynamicDrawUsage);if(color&&(o.material.name==='pintado'||o.material.name==='piel'||o.material.name==='chapa'))i.instanceColor=new T.InstancedBufferAttribute(new Float32Array(max*3).fill(1),3);esc.add(i);this.m.push([i,o.matrixWorld.clone()])});this.n=0}
  ini(){this.n=0}
  poner(M,col){if(this.n>=this.max)return;for(const[i,b]of this.m){i.setMatrixAt(this.n,A.multiplyMatrices(M,b));if(i.instanceColor&&col)i.setColorAt(this.n,col)}this.n++}
  ponerDos(M,ropa,piel){if(this.n>=this.max)return;for(const[i,b]of this.m){i.setMatrixAt(this.n,A.multiplyMatrices(M,b));if(i.instanceColor)i.setColorAt(this.n,i.material.name==='piel'?piel:ropa)}this.n++}
  fin(){for(const[i]of this.m){i.count=this.n;i.visible=this.n>0;i.instanceMatrix.needsUpdate=true;if(i.instanceColor)i.instanceColor.needsUpdate=true}}
}
const A=new T.Matrix4();
const TINTE=['#b3221f','#1d1f22','#e6e6e2','#1f3f78','#d8a01c','#54585c','#2c6a4a'].map(c=>new T.Color(c));
export class Objetos{
  constructor(esc,prot,datos,k){this.d=datos;this.k=k;this.t={};this.x=1e9;this.y=0;for(const n in datos){const q=prot.getObjectByName('cerca_'+n);if(q)this.t['cerca_'+n]=new Muestras(esc,q,90,{sombra:true});const o=prot.getObjectByName(n);if(o)this.t[n]=new Muestras(esc,o,Math.min(datos[n].length,900),{sombra:n!=='bolardo',color:n==='moto'||n==='bici'})}}
  act(x,y,ya){if(!ya&&Math.hypot(x-this.x,y-this.y)<24)return false;this.x=x;this.y=y;const M=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),p=new T.Vector3(),e=new T.Vector3();const RC=(this.k>1.2?85:this.k<.65?0:this.k<.9?26:48)**2;for(const n in this.d)this.t['cerca_'+n]?.ini();for(const n in this.d){if(!this.t[n])continue;const ce=this.t['cerca_'+n];const R=(n.startsWith('arbol')?300:n==='farol'||n==='columna'||n==='semaforo'?210:n==='bolardo'?75:n==='contenedor'?170:110)*this.k,R2=R*R,t=this.t[n];t.ini();for(const[a,b,z,g,s,tono]of this.d[n]){const dx=a-x,dy=b-y;if(dx*dx+dy*dy<R2)(ce&&dx*dx+dy*dy<RC?ce:t).poner(M.compose(p.set(a,z,-b),q.setFromAxisAngle(up,g),e.set(s,s,s)),TINTE[tono??Math.abs(a*7+b*13|0)%TINTE.length])}t.fin();ce?.fin()}return true}
}
