// Fachadas con volumen: módulos 3D instanciados cerca de la cámara; de lejos queda el paño plano del sector.
import * as T from 'three';
import {granear,bajar,NOCHE,MOJADO,X0,X1,Y0,Y1} from './mundo.js';
const NC=16;
/** arreglo de texturas: una capa por material */
async function capas(dir,tam,srgb,aniso){const c=document.createElement('canvas');c.width=c.height=tam;const g=c.getContext('2d',{willReadFrequently:true}),D=new Uint8Array(tam*tam*4*NC);
  const im=await new T.ImageLoader().loadAsync(dir),w=im.width/4;
  [...Array(NC).keys()].forEach(i=>{g.drawImage(im,(i%4)*w,(i>>2)*w,w,w,0,0,tam,tam);D.set(g.getImageData(0,0,tam,tam).data,i*tam*tam*4)});
  const t=new T.DataArrayTexture(D,tam,tam,NC);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=aniso;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.source.data={width:tam,height:tam,depth:NC,data:null}};return t}
export const U={noche:NOCHE,mojado:MOJADO,refle:{value:1.7}};   // compartidos con la hora y el clima
const COLAPSA=`if(capa.z>.5&&abs(capa.z-iVar.x)>.5&&abs(capa.z-iVar.y)>.5)transformed=vec3(0.,0.,-.4);`;
const VCAB='attribute vec4 capa;attribute vec4 iVar;\n';
export function materiales(cc,cn,met){
  const op=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,side:T.FrontSide});op.name='modulo';
  op.onBeforeCompile=s=>{Object.assign(s.uniforms,{cC:{value:cc},cN:{value:cn},met:{value:met},...U});
    s.vertexShader=VCAB+`attribute vec2 uvm;attribute vec3 colm;attribute vec3 iTin;flat varying float vCap;flat varying float vMod;flat varying float vSem;varying vec2 vUvm;varying vec3 vTin;varying vec3 vMun;varying float vHun;uniform float met[${NC}];\n`+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      ${COLAPSA}
      vHun=clamp(-transformed.z*3.2,0.,1.)*.55+max(-normal.y,0.)*.35;vCap=capa.x;vMod=capa.y;vTin=colm;if(vMod<.5){vTin*=iTin;if(vCap<.5)vCap=iVar.z;}vSem=iVar.w;
      vec4 pm=modelMatrix*instanceMatrix*vec4(transformed,1.);vMun=pm.xyz;vec3 tx=normalize(instanceMatrix[0].xyz),nz=normalize(instanceMatrix[2].xyz);float u_=dot(pm.xyz,tx),w_=dot(pm.xyz,nz);
      if(vMod==2.||vMod==4.||vMod==7.)vUvm=uvm;else{vUvm=abs(normal.y)>.6?vec2(u_,w_):abs(normal.x)>.6?vec2(w_,pm.y):vec2(u_,pm.y);vUvm.y=-vUvm.y;vUvm/=met[int(vCap)];}`);
    s.fragmentShader=`precision highp sampler2DArray;uniform sampler2DArray cC,cN;uniform float noche,mojado;flat varying float vCap;flat varying float vMod;flat varying float vSem;varying vec2 vUvm;varying vec3 vTin;varying vec3 vMun;varying float vHun;\n`+s.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\nif(vMod<3.5||vMod>5.5){float oc=1.-clamp(vHun,0.,.8);oc*=mix(.72,1.,smoothstep(0.,1.6,vMun.y));reflectedLight.indirectDiffuse*=oc;reflectedLight.indirectSpecular*=oc;}')
     .replace('#include <map_fragment>',`vec3 tc=texture(cC,vec3(vUvm,vCap)).rgb,tn=texture(cN,vec3(vUvm,vCap)).rgb;if(vMod<.5)tc*=1.16;diffuseColor.rgb*=tc*vTin;
      if(vMod<1.5){vec2 q=vec2(vMun.x+vMun.z*.7,vMun.y);float a=texture(cC,vec3(q/vec2(9.,13.),0.)).g,b=texture(cC,vec3(q*vec2(.9,.06),0.)).g;diffuseColor.rgb*=mix(.90,1.06,smoothstep(.72,.94,a))*mix(.80,1.04,smoothstep(.70,.93,b));diffuseColor.rgb*=mix(.74,1.,smoothstep(-.1,.75,vMun.y+(a-.8)));}`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=tn.b;if(vMod<3.5&&mojado>0.){float mj=mojado*clamp(1.1-vMun.y*.06,.35,1.);diffuseColor.rgb*=1.-.28*mj;roughnessFactor*=1.-.38*mj;}')
     .replace('#include <normal_fragment_maps>',`{vec3 m=vec3(tn.rg*2.-1.,0.);m.z=sqrt(max(.05,1.-dot(m.xy,m.xy)));vec3 e1=dFdx(-vViewPosition),e2=dFdy(-vViewPosition);vec2 a=dFdx(vUvm),b=dFdy(vUvm);vec3 p2=cross(e2,normal),p1=cross(normal,e1);vec3 t=p2*a.x+p1*b.x,bt=p2*a.y+p1*b.y;float im=inversesqrt(max(1e-12,max(dot(t,t),dot(bt,bt))));normal=normalize(t*im*m.x-bt*im*m.y+normal*m.z);}`)
     .replace('#include <emissivemap_fragment>',`if(vMod>3.5&&vMod<5.5){totalEmissiveRadiance+=diffuseColor.rgb*mix(.50,.95,noche);diffuseColor.rgb*=.22;}else if(vMod>5.5&&noche>0.){float pr=step(vSem,.46)*noche;vec3 cl=vSem<.10?vec3(.75,.88,1.):vSem<.3?vec3(1.,.80,.52):vec3(1.,.70,.40);totalEmissiveRadiance+=pr*cl*(vMod>6.5?tc*.55:vec3(.42));}`);granear(s,'vMun','vMod<1.5')};
  const vi=new T.MeshStandardMaterial({color:0,roughness:.05,metalness:0,transparent:true,depthWrite:false});vi.name='cristal';
  vi.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=VCAB+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+COLAPSA);
    s.fragmentShader='uniform float refle;\n'+s.fragmentShader.replace('#include <opaque_fragment>','float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);gl_FragColor=vec4(outgoingLight*refle*(1.+2.*fr),mix(.16,.92,fr));').replace('#include <premultiplied_alpha_fragment>','')};
  vi.blending=T.CustomBlending;vi.blendSrc=T.OneFactor;vi.blendDst=T.OneMinusSrcAlphaFactor;vi.blendSrcAlpha=T.OneFactor;vi.blendDstAlpha=T.OneMinusSrcAlphaFactor;
  const so=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});so.onBeforeCompile=s=>{s.vertexShader=VCAB+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+COLAPSA)};
  return{op,vi,so}}
/** material para hornear la textura lejana: 0 color, 1 relieve, 2 mascaras (tinte, rugosidad, ventana) */
export function horno(cc,cn,met){const m=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{cC:{value:cc},cN:{value:cn},met:{value:met},que:{value:0},vid:{value:0}},side:T.FrontSide,
 vertexShader:VCAB+`in vec2 uvm;in vec3 colm;in vec3 iTin;flat out float vCap;flat out float vMod;out vec2 vUvm;out vec3 vTin;out vec3 vN;out vec3 vP;uniform float met[${NC}];void main(){vec3 transformed=position;${COLAPSA}vCap=capa.x;vMod=capa.y;vTin=colm;if(vMod<.5&&vCap<.5)vCap=iVar.z;vec3 pm=(instanceMatrix*vec4(transformed,1.)).xyz;vP=pm;vN=normal;if(vMod==2.||vMod==4.||vMod==7.)vUvm=uvm;else{vUvm=abs(normal.y)>.6?pm.xz:abs(normal.x)>.6?pm.zy:pm.xy;vUvm.y=-vUvm.y;vUvm/=met[int(vCap)];}gl_Position=projectionMatrix*viewMatrix*vec4(pm,1.);}`.replaceAll('attribute','in'),
 fragmentShader:`precision highp sampler2DArray;uniform sampler2DArray cC,cN;uniform float que,vid;flat in float vCap;flat in float vMod;in vec2 vUvm;in vec3 vTin;in vec3 vN;in vec3 vP;out vec4 o;void main(){vec3 n=normalize(vN);if(vid>.5){o=que<.5?vec4(vec3(.05,.07,.095)*(.6+.5*fract(vP.y*.31)),.30):que<1.5?vec4(.5,.5,1.,1.):vec4(0.,.08,1.,.75);return;}
 vec3 tc=texture(cC,vec3(vUvm,vCap)).rgb,tn=texture(cN,vec3(vUvm,vCap)).rgb;if(vMod<.5)tc*=1.16;vec3 c=tc*vTin;bool in_=vMod>3.5;float so=in_?1.:(.62+.38*max(n.z,0.)-.10*max(-n.y,0.)+.10*max(n.y,0.))*(vP.z<0.?exp(vP.z*1.2):1.);if(que<.5){c*=so;if(vMod>3.5&&vMod<5.5)c*=.62;o=vec4(mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)),1.);}else if(que<1.5){vec3 q=vec3(tn.r*2.-1.+n.x,tn.g*2.-1.+n.y,max(.25,n.z));if(in_)q=vec3(0.,0.,1.);o=vec4(normalize(q)*.5+.5,1.);}else o=vec4(vMod<.5?1.:0.,tn.b,vMod>5.5?1.:vMod>3.5?.55:0.,1.);}`});return m}
export async function leerModulos(url){const b=await bajar(url),n=new Uint32Array(b,0,1)[0],J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,G=e=>{if(!e)return null;const g=new T.BufferGeometry(),A=(C,k,m,s,nn)=>new T.BufferAttribute(new C(b.slice(o+e[k],o+e[k]+e.v*m*C.BYTES_PER_ELEMENT)),m,nn);
    g.setAttribute('position',A(Float32Array,'p',3));g.setAttribute('normal',A(Int8Array,'n',4,0,true));g.setAttribute('uvm',A(Float32Array,'u',2));const c=A(Uint8Array,'c',4).array,f=new Float32Array(e.v*3);for(let i=0;i<e.v;i++)for(let k=0;k<3;k++)f[i*3+k]=c[i*4+k]/J.k;g.setAttribute('colm',new T.BufferAttribute(f,3));g.setAttribute('capa',A(Uint8Array,'k',4));g.setIndex(new T.BufferAttribute(new Uint16Array(b.slice(o+e.i,o+e.i+e.t*6)),1));return g};
  return{met:J.met,m:J.m.map(e=>({n:e.n,W:e.W,H:e.H,base:e.base,fino:e.fino,op:G(e.op),vi:G(e.vi)}))}}
export async function preparar(dir='',tam=1024,aniso=8){const[q,cc,cn]=await Promise.all([leerModulos(dir+'modulos.bin'),capas(dir+'capas_c.jpg',tam,true,aniso),capas(dir+'capas_n.jpg',tam,false,aniso)]);return{...q,cc,cn,mat:materiales(cc,cn,q.met)}}
/** instancias de un módulo: primero las que se ven, después las que solo hacen sombra */
export class Juego{constructor(esc,m,mat,max,sombra=true){this.esc=esc;this.m=m;this.mat=mat;this.som=sombra;this.max=0;this.n=0;this.v=0;this.I=[];this.crecer(max)}
  crecer(max){const v=this.I;const A=(q,k)=>{const b=new T.InstancedBufferAttribute(new Float32Array(max*k),k);b.setUsage(T.DynamicDrawUsage);if(q)b.array.set(q.array);return b};this.tin=A(this.tin,3);this.va=A(this.va,4);this.M=A(this.M,16);this.max=max;this.I=[];for(const i of v){this.esc.remove(i);i.geometry.dispose();i.dispose()}
    for(const k of['op','vi'])if(this.m[k]){const g=this.m[k].clone();g.setAttribute('iTin',this.tin);g.setAttribute('iVar',this.va);const i=new T.InstancedMesh(g,this.mat[k],1);i.instanceMatrix=this.M;i.count=0;i.frustumCulled=false;i.receiveShadow=k==='op';i.castShadow=this.som&&k==='op';i.customDepthMaterial=this.mat.so;i.onBeforeShadow=()=>{i.count=this.n};i.onAfterShadow=()=>{i.count=this.v};if(k==='vi')i.renderOrder=5;this.esc.add(i);this.I.push(i)}}
  ini(){this.n=this.v=0}
  poner(M,t,v){if(this.n>=this.max)this.crecer(this.max*2);const n=this.n++;this.M.array.set(M,n*16);this.tin.array.set(t,n*3);this.va.array.set(v,n*4)}
  visto(){this.v=this.n}
  fin(){for(const a of[this.M,this.tin,this.va]){a.clearUpdateRanges();a.addUpdateRange(0,this.n*a.itemSize);a.needsUpdate=true}for(const i of this.I){i.count=this.v;i.visible=this.n>0}}}
const LIN=Float32Array.from({length:256},(_,i)=>i/255);
/** reparte los paños cercanos entre los módulos */
export class Fachadas{
  constructor(esc,q,cerca,R,RF){this.q=q;this.c=cerca;this.R=R;this.RF=RF;this.s=new Map();this.j=[];this.esc=esc;this.x=1e9;this.y=0;this.g=9;this.L=[];this.sucio=true}
  sector(k,b){const n=b.byteLength/32,d=new DataView(b),P=[];for(let i=0;i<n;i++){const o=i*32,m=d.getUint8(o+22);const f=this.q.m[m];if(!f)continue;const a=d.getInt16(o+12,true)/1e4,sx=d.getUint16(o+14,true)/1000/f.W,sy=d.getUint16(o+16,true)/1000/f.H,c=Math.cos(a),s=Math.sin(a),x=d.getFloat32(o,true),y=d.getFloat32(o+4,true),z=d.getFloat32(o+8,true),v=d.getUint8(o+23);
      P.push({m,fino:f.fino,cx:d.getUint16(o+18,true)/65535*(X1-X0)+X0,cy:d.getUint16(o+20,true)/65535*(Y1-Y0)+Y0,x:x+c*f.W*sx*.5,y:y+s*f.W*sx*.5,nx:s,ny:-c,M:[c*sx,0,-s*sx,0,0,sy,0,0,s,0,c,0,x,z,-y,1],t:[LIN[d.getUint8(o+26)],LIN[d.getUint8(o+27)],LIN[d.getUint8(o+28)]],v:[v&3,4+(v>>2),d.getUint8(o+24),d.getUint8(o+25)/255]})}
    this.s.set(k,P);this.sucio=true}
  quitar(k){this.s.delete(k);this.sucio=true}
  /** x,y: cámara; g: rumbo de la mirada; fov: semiángulo horizontal; devuelve si cambió el conjunto (hay que rehacer la sombra) */
  act(x,y,g,fov,ya){const lejos=Math.hypot(x-this.x,y-this.y)>8;if(!lejos&&!this.sucio&&!ya&&Math.abs(Math.atan2(Math.sin(g-this.g),Math.cos(g-this.g)))<.12&&Math.hypot(x-this.vx,y-this.vy)<2)return false;const nuevo=lejos||this.sucio||ya;
    if(nuevo){this.x=x;this.y=y;this.sucio=false;this.c.x.value.set(x,y,this.R);this.c.f.value.set(x,y,this.RF);const L=this.L=[],R2=this.R*this.R,F2=this.RF*this.RF;for(const P of this.s.values())for(const p of P){const dx=p.cx-x,dy=p.cy-y,d=dx*dx+dy*dy;if(d<(p.fino?F2:R2))L.push(p)}}
    this.g=g;this.vx=x;this.vy=y;const c=Math.cos(g),s=Math.sin(g),lim=Math.cos(Math.min(3.1,fov+.24));for(const j of this.j)j?.ini();const O=[];
    for(const p of this.L){const dx=p.x-x,dy=p.y-y,l=Math.hypot(dx,dy);if((l<9||(dx*c+dy*s)/l>lim)&&(l<4||dx*p.nx+dy*p.ny<.9))this.juego(p.m).poner(p.M,p.t,p.v);else O.push(p)}
    for(const j of this.j)j?.visto();for(const p of O)this.juego(p.m).poner(p.M,p.t,p.v);for(const j of this.j)j?.fin();return nuevo}
  juego(m){return this.j[m]||(this.j[m]=new Juego(this.esc,this.q.m[m],this.q.mat,64))}
}
