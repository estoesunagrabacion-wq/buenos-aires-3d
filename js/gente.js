// Peatones con anatomía real (recursos CC0 de MakeHuman): esqueleto de 13 huesos que se deforma en la placa de video, atlas propio por figura y colores por persona.
import * as T from 'three';
import {bajar,DIA,ADENTRO,GALERIA} from './mundo.js';
import {rasgos} from './modos.js';
import {MeshoptDecoder as MD} from './meshopt_js.js';
import {pose,cara,RUIDO,VERT,FRAG,FRAG_CAB,FRAG_BRI,FRAG_RUG,SANGRE} from './zombies.js';
const ANCHO=50,COL=5,FIL=6,X=new T.Vector3(1,0,0),Zz=new T.Vector3(0,0,1),UP=new T.Vector3(0,1,0),BL=new T.Color(1,1,1);
export let ELENCO=[];
const CAB=`attribute vec4 hue;attribute vec4 pes;attribute vec4 reg;attribute vec3 iFi;attribute vec4 ma;attribute vec4 mb;attribute vec4 mc;attribute vec4 md;uniform highp sampler2D tH;
mat4 hu(float b){int x=int(b+.5)*3,y=int(iFi.x+.5);vec4 a=texelFetch(tH,ivec2(x,y),0),c=texelFetch(tH,ivec2(x+1,y),0),d=texelFetch(tH,ivec2(x+2,y),0);return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.);}
#define PIELM vec4 pw=pes/(pes.x+pes.y+pes.z+pes.w);mat4 sk=hu(hue.x)*pw.x+hu(hue.y)*pw.y+hu(hue.z)*pw.z+hu(hue.w)*pw.w;
`;
// ma…md: cuánto se corre cada punto al parpadear, abrir la boca, sonreír y levantar las cejas; en las manos (ma.w), puño y mano abierta
const GESTO=`{int fi=int(iFi.x+.5);if(abs(ma.w)>.5){vec4 ge=texelFetch(tH,ivec2(49,fi),0);float h=ma.w>0.?ge.x:ge.y;zq+=(h>0.?ma.xyz*h:-mb.xyz*h)*.15;}else if(dot(ma.xyz,ma.xyz)+dot(mb.xyz,mb.xyz)+dot(mc.xyz,mc.xyz)+dot(md.xyz,md.xyz)>0.){vec4 ge=texelFetch(tH,ivec2(48,fi),0);zq+=(ma.xyz*ge.x+mb.xyz*ge.y+mc.xyz*ge.z+md.xyz*ge.w)*.036;}}
`;
const PUNTO=VERT+GESTO+'transformed=(sk*vec4(zq,1.)).xyz;if(reg.y>.5&&abs(reg.y-iFi.z)>.4)transformed=vec3(0.,-1e4,0.);';
async function atlas(u,srgb,chico){const b=await fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.blob()});let o={premultiplyAlpha:'none',colorSpaceConversion:'none'};const im0=await createImageBitmap(b,o);let im=im0;if(chico){im=await createImageBitmap(im0,{...o,resizeWidth:im0.width/2,resizeHeight:im0.height/2,resizeQuality:'high'});im0.close()}
  const t=new T.Texture(im);t.flipY=false;t.premultiplyAlpha=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=chico?2:8;t.needsUpdate=true;t.onUpdate=()=>{im.close?.();t.onUpdate=null};return t}
export async function leerGente(dir='',chico=false){const[b,tc,tn]=await Promise.all([bajar(dir+'gente.bin'),atlas(dir+'gente_c.webp',true,chico),atlas(dir+'gente_n.jpg',false,chico)]),n=new Uint32Array(b,0,1)[0],J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,trae=(k,v,s,ind)=>{if(!J.z)return b.slice(o+k,o+k+v*s);const z=new Uint8Array(b,o+k[0],k[1]),r=new Uint8Array(v*s);ind?MD.decodeIndexBuffer(r,v,s,z):MD.decodeVertexBuffer(r,v,s,z);return r.buffer},A=(C,k,m,v,nn)=>new T.BufferAttribute(new C(trae(k,v,m*C.BYTES_PER_ELEMENT,C===Uint16Array&&m===1)),m,nn);await MD.ready;
  J.f.forEach((f,c)=>{f.celda=c;f.l=f.l.map(e=>{const g=new T.BufferGeometry();g.setAttribute('position',A(Int16Array,e.p,4,e.v));const N=A(Int8Array,e.n,4,e.v,true);g.setAttribute('normal',N);g.setAttribute('nao',N);
    const u=new Uint16Array(trae(e.u,e.v,4));for(let i=0;i<e.v;i++){u[i*2]=(c%COL+u[i*2]/65535)/COL*65535;u[i*2+1]=((c/COL|0)+u[i*2+1]/65535)/FIL*65535}g.setAttribute('uv',new T.BufferAttribute(u,2,true));
    g.setAttribute('reg',A(Uint8Array,e.r,4,e.v));g.setAttribute('hue',A(Uint8Array,e.b,4,e.v));g.setAttribute('pes',A(Uint8Array,e.w,4,e.v,true));if(e.m!==undefined){const M=new Int8Array(e.v*16);M.set(new Int8Array(trae(e.m,e.mv,16)));const I=new T.InterleavedBuffer(M,16);['ma','mb','mc','md'].forEach((k,i)=>g.setAttribute(k,new T.InterleavedBufferAttribute(I,4,i*4,true)))}g.setIndex(A(Uint16Array,e.i,1,e.t*3));return g});f.cara=cara(f,f.l[0]);f.M=[...Array(13)].map((_,i)=>new T.Matrix4().fromArray(f.inv[i]))});
  J.tc=tc;J.tn=tn;ELENCO=J.f;return J}
/** paraguas abierto: ocho gajos, varillas y bastón; el puño queda en el origen */
function paraguas(){const P=[],C=[],I=[],v=(x,y,z,c)=>{P.push(x,y,z);C.push(c,c,c);return P.length/3-1},R=.54,H=.62,N=8,M=5,S=4;
  for(let i=0;i<N;i++){const fil=[];for(let a=0;a<=S;a++){const col=[];for(let r=0;r<=M;r++){const t=r/M,w=(i+a/S)/N*Math.PI*2,h=1-Math.pow(Math.abs(a/S*2-1),2),rr=R*Math.sin(t*1.25)/Math.sin(1.25)*(1-.055*h*t);col.push(v(Math.cos(w)*rr,H+.02-.235*(1-Math.cos(t*1.25))/(1-Math.cos(1.25))+.012*h*t*(t<1?1:.2),Math.sin(w)*rr,i%2?.94:1))}fil.push(col)}
    for(let a=0;a<S;a++)for(let r=0;r<M;r++){const A=fil[a][r],B=fil[a+1][r],D=fil[a][r+1],E=fil[a+1][r+1];I.push(A,B,E,A,E,D)}}
  const n=I.length;const tubo=(r,a,b)=>{const k=P.length/3;for(let i=0;i<6;i++){const w=i/6*Math.PI*2;v(Math.cos(w)*r,a,Math.sin(w)*r,.06);v(Math.cos(w)*r,b,Math.sin(w)*r,.06)}for(let i=0;i<6;i++){const q=k+i*2,u=k+(i+1)%6*2;I.push(q,q+1,u+1,q,u+1,u)}};tubo(.006,-.03,H+.07);tubo(.014,-.09,.03);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
export class Cuerpos{
  constructor(esc,J,max){this.J=J;this.max=max;this.D=new Float32Array(ANCHO*max*4);this.tx=new T.DataTexture(this.D,ANCHO,max,T.RGBAFormat,T.FloatType);this.tx.needsUpdate=true;const u={tH:{value:this.tx},tN:{value:J.tn}};
    const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.85,map:J.tc,alphaTest:.40,side:T.DoubleSide});m.name='gente';m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.uniforms.uSa=SANGRE;s.uniforms.uGa=GALERIA;s.uniforms.uDia=DIA;s.uniforms.uAd=ADENTRO;s.vertexShader=CAB+RUIDO+'varying vec3 vMg;attribute vec4 nao;varying vec3 vCo;varying float vAo;flat varying float vRg;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','PIELM\nvec3 objectNormal=mat3(sk)*normal.xyz;').replace('#include <begin_vertex>',`vec3 transformed;${PUNTO}\nvRg=reg.x;vAo=nao.w;vMg=(modelMatrix*vec4(transformed,1.)).xyz;vCo=texelFetch(tH,ivec2(39+int(reg.x+.5),int(iFi.x+.5)),0).rgb;`);
      s.fragmentShader=FRAG_CAB+'uniform vec4 uGa[4];uniform vec3 uDia;uniform float uAd;varying vec3 vMg;uniform sampler2D tN;varying vec3 vCo;varying float vAo;flat varying float vRg;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 tc=texture2D(map,vMapUv);diffuseColor.rgb*=tc.rgb*vCo*(vRg<.5?.86:vRg>4.5&&vRg<5.5?.78:1.);diffuseColor.a=(vRg>2.5&&vRg<3.5)?(vCo.r<0.?0.:tc.a):1.;'+FRAG)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+FRAG_BRI)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=vRg<.5?.50:vRg<2.5?.88:vRg<3.5?.55:vRg<4.5?.45:vRg<5.5?.10:.40;'+FRAG_RUG)
      .replace('#include <normal_fragment_maps>',`{vec3 mp=texture2D(tN,vMapUv).xyz*2.-1.;float cerca=smoothstep(.006,.0012,length(fwidth(vMapUv)));vec3 e1=dFdx(-vViewPosition),e2=dFdy(-vViewPosition);vec2 a=dFdx(vMapUv),b=dFdy(vMapUv);vec3 p2=cross(e2,normal),p1=cross(normal,e1);vec3 t=p2*a.x+p1*b.x,bt=p2*a.y+p1*b.y;float im=inversesqrt(max(1e-16,max(dot(t,t),dot(bt,bt))));normal=normalize(t*im*mp.x*cerca-bt*im*mp.y*cerca+normal*max(mp.z,.3));}`)
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=vAo;reflectedLight.indirectSpecular*=vAo*vAo;reflectedLight.directDiffuse*=.45+.55*vAo;for(int i=0;i<4;i+=2){vec2 q=vec2(vMg.x,-vMg.z)-uGa[i].xy;float a=abs(dot(q,uGa[i].zw)),b=abs(dot(q,uGa[i+1].xy)),k=smoothstep(uGa[i+1].z+.2,uGa[i+1].z-.3,a)*smoothstep(uGa[i+1].w,uGa[i+1].w-2.5,b)*step(vMg.y,16.);if(k>0.){vec3 nw=inverseTransformDirection(normal,viewMatrix);float d=exp((b-uGa[i+1].w)*.22);vec3 irr=vec3(1.,.77,.52)*uAd*(.95+.45*nw.y)+uDia*d*.8;reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,diffuseColor.rgb*irr*vAo,k);reflectedLight.indirectSpecular*=1.-.8*k;}}')
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS>0
      if(vRg<.5){float nl=dot(normal,directionalLights[0].direction);reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(.10,.043,.030)*smoothstep(-.45,.15,nl)*smoothstep(.55,.0,nl);}
      #endif`)};
    this.fila=0;this.P=J.f.map(f=>f.l.map(g=>{const k=new T.InstancedBufferGeometry();for(const a in g.attributes)k.setAttribute(a,g.attributes[a]);k.setIndex(g.index);const at=new T.InstancedBufferAttribute(new Float32Array(max*3),3);at.setUsage(T.DynamicDrawUsage);k.setAttribute('iFi',at);k.instanceCount=0;const q=new T.Mesh(k,m);q.frustumCulled=false;q.receiveShadow=true;esc.add(q);return{k,at,q,n:0}}));
    this.pa=new T.InstancedMesh(paraguas(),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.55}),max);this.pa.count=0;this.pa.frustumCulled=false;this.pa.setColorAt(0,BL);this.np=0;this.ll=0;esc.add(this.pa);
    this.ra=new T.InstancedMesh(rasgos(),new T.MeshStandardMaterial({vertexColors:true,roughness:.12,metalness:0}),max);this.ra.count=0;this.ra.frustumCulled=false;this.ra.setColorAt(0,BL);this.nr=0;esc.add(this.ra);
    this.J3=[...Array(13)].map(()=>new T.Matrix4());this.a=new T.Matrix4();this.b=new T.Matrix4();this.q=new T.Quaternion();this.q2=new T.Quaternion();this.v=new T.Vector3();this.w=new T.Vector3()}
  ini(){this.fila=0;this.np=0;this.nr=0;for(const f of this.P)for(const l of f)l.n=0}
  /** z: suelo; vel: 0 parado, 1 camina, 1,5 corre; t: reloj; lod: 0 a 2 */
  poner(p,z,vel,t,lod){if(this.fila>=this.max)return;const F=this.J.f[p.fig],{C,MU,PI:PI_,O,H,Q,FA,hx,hy,px,py,nx,ny}=F.d,I=F.M,G=this.J3,f=p.f,s=Math.sin(f),c=Math.cos(f),cor=Math.max(0,vel-1)*2,an=Math.min(1,vel),sen=p.pose==='sentado',vj=F.edad>.65?.8:1;
    let mI,mD,rI,rD,pI=0,pD=0,bI,bD,cI,cD,AB=F.d.ab||.07,abI=AB,abD=AB,inc=(.02+(1-vj)*.35)*an+.09*cor+(1-vj)*.25,baja=0,gira=.10*s*an,bal=.035*c*an,cabY=0,cabX=0,cabZ=0,rol=0,apI=0,apD=0,toI=0,toD=0,boca=0;
    if(sen){mI=1.50;mD=1.44;rI=-1.50;rD=-1.38;pI=0;pD=-.06;bI=.62+.05*Math.sin(t*.7+f);bD=.34;cI=1.05;cD=.90;inc=-.03;gira=.05*Math.sin(t*.4+f);baja=C-(p.asi+.085);cabX=-.05+.08*Math.sin(t*.33+f*3)}
    else{const A=(.43+.30*cor)*an*vj;mI=A*s+.05*an+.13*cor;mD=-A*s+.05*an+.13*cor;const fl=(x,k)=>k*Math.pow(Math.max(0,x),1.35),k=(.92+.75*cor)*an*vj;rI=-(.05+fl(c,k)+.13*an*Math.max(0,s)*Math.max(0,-c));rD=-(.05+fl(-c,k)+.13*an*Math.max(0,-s)*Math.max(0,c));
      const pie=(m,r,sw,ad)=>{const pl=-(m+r);return sw>0?pl*.55+.10*sw*an:ad>.45?pl*.75+.22*(ad-.45):pl+(ad<-.55?-.35*(-.55-ad):0)};pI=pie(mI,rI,c,s*an);pD=pie(mD,rD,-c,-s*an);
      const br=(.40+.45*cor)*an*vj;bI=-br*s-.03;bD=br*s-.03;cI=.20+.14*an+1.15*cor+.16*Math.max(0,-s)*an;cD=.20+.14*an+1.15*cor+.16*Math.max(0,s)*an;
      if(p.pose==='parado'){const q=Math.sin(t*.5+f);gira=.05*q;bI=.03*q;bal=.03+.012*Math.sin(t*.8+f);cabY=.35*Math.sin(t*.27+f*2);if(p.f>3){bD=.95;cD=2.55;abD=.42;cabX=-.10;cabY*=.3}else if(p.f<1.4){bI=.10;cI=1.25;abI=-.25;bD=.10;cD=1.20;abD=-.28}}
      else if(an<.3){gira+=.03*Math.sin(t*.5);cabY=.10*Math.sin(t*.31)}
      if(p.zo)({mI,mD,rI,rD,pI,pD,bI,bD,cI,cD,abI,abD,inc,gira,bal,cabX,cabY,cabZ,rol,apI,apD,toI,toD,boca}=pose(p,t,vel));
      if(p.baila){const q=t*3.14+(p.k||1)*60,u=Math.sin(q),v=Math.cos(q);mI=.42*u;mD=-.42*u;rI=-.12-.7*Math.max(0,v);rD=-.12-.7*Math.max(0,-v);pI=pD=.1;bD=1.28+.08*v;cD=.75;abD=.42;bI=1.0;cI=1.35;abI=.30;gira=.42*Math.sin(q*.5);bal=.10*u;inc=-.02;cabY=.3*Math.sin(q*.5);cabX=0}
      if(p.mur){const q=p.w??t*5.864,u=Math.sin(q*.5),v=Math.sin(q),w=Math.max(0,u),z=Math.max(0,-u);mI=1.30*w*w-.12*z;mD=1.30*z*z-.12*w;rI=-.55*w*(1-w)*2-.10;rD=-.55*z*(1-z)*2-.10;pI=pD=.15;inc=-.10+.10*Math.abs(v);gira=.30*u;bI=1.45+.9*v;bD=1.45-.9*v;cI=cD=.35;abI=abD=.75;cabX=-.05;bal=.05*u}
      if(p.tan){const q=f,u=Math.sin(q)*p.tan,v=Math.cos(q)*p.tan,g=Math.max(0,Math.sin(t*1.17+1));mI=.34*u;mD=-.34*u;rI=-.10-.62*Math.max(0,v)*(1+.5*g);rD=-.10-.62*Math.max(0,-v)*(1+.5*g);pI=pD=.12;bal=.05*u;gira=.10*u;inc=-.03;cabX=.04;cabY=.35*p.tan;if(p.tan>0){bI=1.12;cI=.62;abI=.72;bD=1.02;cD=1.15;abD=-.10}else{bD=1.18;cD=.55;abD=.74;bI=1.42;cI=.78;abI=-.02}}
      if(p.sk){const q=(t*.23+(p.k||1)*31)%1,u=q<.22?Math.sin(q/.22*Math.PI*2):0,e=q<.22?1:0,w=Math.sin(t*1.3+f);mI=.30;rI=-.52;pI=.22;mD=e?-.10+.55*u:-.22;rD=e?-.25-.3*Math.max(0,u):-.50;pD=e?.1:.72;inc=.13+.10*e;gira=.12*w;bal=.05*w;bI=.55+.18*w;cI=.45;abI=.62;bD=-.45+.15*w;cD=.55;abD=.70;cabY=.95;cabX=-.05}
      
      if(p.sal){bD=2.62;cD=.35+.38*Math.sin(t*7+p.k*50);abD=.38;cabX=-.04}
      if(p.emp){bI=bD=1.38;cI=cD=.12;abI=abD=.02;inc+=.12}
      if(p.arma){const w=p.arma,ap=(p.ap||0)+inc,g=p.gol??1,r=p.reca?Math.sin(p.reca*Math.PI):0,rt=p.ret||0;
        if(w===1){if(g<1){const u=g<.38?g/.38:1,d=g<.38?0:(g-.38)/.62;bD=.5+1.75*u-1.75*d;cD=1.25-.5*u-.2*Math.sin(d*Math.PI);abD=.75*u-1.25*Math.sin(d*Math.PI*.9);gira+=.5*u-.95*Math.sin(d*Math.PI*.8);bI=.5;cI=.9}else{bD=.28+.06*s*an;cD=1.42;abD=.12}}
        else if(w===4){if(g<1){const u=g<.4?g/.4:1,d=g<.4?0:(g-.4)/.6;bD=.6+2.1*u-1.7*d;cD=1.3-1.0*d;abD=.2}else{bD=.35;cD=1.35;abD=.02}}
        else if(w===5){const e=g<1?Math.sin(g*Math.PI):0,d=p.lado>0?e:0,i=p.lado>0?0:e;bD=.95+.62*d;cD=1.95-1.85*d;abD=-.12;bI=1.05+.52*i;cI=1.85-1.75*i;abI=-.12;gira+=(p.fu?.85:.45)*(i-d);inc+=.06;if(p.fu)abD+=.62*d*(1-d);const v=p.avi||0,k=p.cub||0;if(v){if(p.alz){bD-=.62*v;abD+=.40*v;gira+=.62*v}else{bI-=.42*v;gira-=.38*v}}if(k){const m=(a,b)=>a+(b-a)*k;bI=m(bI,1.18);bD=m(bD,1.22);cI=m(cI,2.42);cD=m(cD,2.42);abI=m(abI,-.26);abD=m(abD,-.26);inc+=.10*k;cabX=-.14*k}}
        else if(w===6){const u=p.toca?.5+.5*Math.sin(p.toca*3.4):.12;bI=bD=.62;cI=cD=1.08;abI=abD=-.18+.42*u;bal+=p.toca?.05*Math.sin(p.toca*3.1):0;cabX=-.12}
        else if(p.baj){bD=.42;cD=.95;abD=-.05;bI=.72;cI=.95;abI=-.42}
        else if(w===2){bD=1.50+ap+rt*.12-r*.55;cD=.10+r*.5;abD=-.16;bI=1.40+ap+rt*.1-r*.7;cI=.34+r*.6;abI=-.50;gira*=.3}
        else if(w===8){const u=Math.sin((p.toca||0)*8.4);gira*=.4;bI=.66+.05*Math.sin((p.toca||0)*1.3);cI=1.30+.06*Math.sin((p.toca||0)*2.1);abI=.40;bD=.10;cD=1.45+.12*u;abD=.20;cabX=-.16;cabY=.30;bal+=.02*Math.sin((p.toca||0)*2.1)}
        else if(w===9){const u=Math.sin((p.toca||0)*2.8);gira=gira*.3+.04*u;bI=1.10;cI=1.22;abI=.16;bD=.98+.16*u;cD=1.30-.42*u;abD=.34;cabX=-.10;cabY=.42;bal+=.03*Math.sin((p.toca||0)*1.4)}
        else if(w===7){bD=.18+ap;cD=1.32;abD=.10;bI=.80+ap;cI=.55;abI=-.27;gira=gira*.3-.2}
        else{bD=.62+ap+rt*.08;cD=.98;abD=.10;bI=1.16+ap-r*.5;cI=.30+r*.6;abI=-.27;gira=gira*.3-.22}}
      if(p.ag===2&&!p.arma)cI*=.45;
      const al=(a,r,q)=>MU*Math.cos(a)+PI_*Math.cos(a+r)+Math.max(O*Math.cos(a+r+q),O*Math.cos(a+r+q)+.13*Math.sin(-(a+r+q)),O*Math.cos(a+r+q)+.055*Math.sin(a+r+q));baja=C-Math.max(al(mI,rI,pI),al(mD,rD,pD));if(p.zo===6)baja=0;else if(cor>.2&&!p.zo)baja-=.035*cor*Math.abs(Math.cos(f))}
    if(p.monta){ // pies a los pedales y manos al manubrio, por cinemática inversa
      const g=p.monta,A=g.moto?.80:.955,pierna=(x,y)=>{const D=Math.min(Math.hypot(x,y),(MU+PI_)*.998),k=Math.acos(Math.max(-1,Math.min(1,(D*D-MU*MU-PI_*PI_)/(2*MU*PI_))));return[Math.atan2(x,-y)+Math.asin(Math.min(1,PI_*Math.sin(k)/D)),-k]};
      const pie=w=>g.moto?[.13-px,.375-A]:g.q&&Math.sin(w)<0?[.10-px,.10-A]:[.115+.168*Math.cos(w)-.055-px,.30+.168*Math.sin(w)+.095-A];[mI,rI]=pierna(...pie(-g.a+Math.PI));[mD,rD]=pierna(...pie(-g.a));pI=-(mI+rI)-.12;pD=-(mD+rD)-.12;
      inc=g.moto?.20:.46;gira=0;bal=0;baja=C-A;cabX=.12;cabY=-(g.dir||0)*.35;const hx_=Math.sin(inc)*(H-C),hy_=A+Math.cos(inc)*(H-C),L2=FA+.065,X=(g.moto?.50:.475)-hx_,Y=(g.moto?1.05:1.035)-hy_,D=Math.min(Math.hypot(X,Y),(Q+L2)*.995),k=Math.acos(Math.max(-1,Math.min(1,(D*D-Q*Q-L2*L2)/(2*Q*L2))));bI=bD=Math.atan2(X,-Y)-Math.asin(Math.min(1,L2*Math.sin(k)/D))+inc;cI=cD=k;abI=abD=g.moto?.26:.17}
    if(p.apl){const u=Math.abs(Math.sin(t*8.6+(p.k||1)*90));bI=bD=1.08+.10*Math.sin((p.k||1)*70);cI=cD=1.18;abI=abD=-.38+.30*u;cabX=-.04}
    if(p.fes){const u=Math.sin(t*7+(p.k||1)*60);bI=2.62+.16*u;bD=2.62-.16*u;cI=cD=.35;abI=abD=.16;cabX=.05}
    if(sen&&p.arma===6){const u=.5+.5*Math.sin((p.toca||0)*2.2);bI=bD=.36;cI=cD=1.32;abI=abD=-.22+.44*u;gira=.05*Math.sin((p.toca||0)*1.1);inc=-.13;cabX=-.22;cabY=.12*Math.sin((p.toca||0)*.9)}
    if(p.pian){const L=p.manos||[0,0],m=(p.mano_??.5);bI=.86-.10*L[0];bD=.86-.10*L[1];cI=.78+.10*L[0];cD=.78+.10*L[1];abI=.10-.16*m;abD=-.12+.34*m;gira=.10-.2*m;inc=.05+.03*Math.sin(t*.8);cabX=-.20;cabY=.12-.24*m}
    // hablar con las manos: cada uno tiene su manera; el que escucha asiente
    const fa=((p.k||1)*977+(p.f0??=Math.random()*9))%7;
    if(p.habla&&!p.arma&&!p.monta){const g=p.ag===2?((p.f0*10|0)%2)*2:(p.f0*10|0)%4,u=Math.sin(t*2.3+fa),v=Math.sin(t*3.4+fa*2),e=.5+.5*Math.sin(t*.9+fa);
      if(g===0){bD=.30+.14*u;cD=1.0+.30*v}else if(g===1){bD=.34+.10*u;bI=.34-.10*u;cD=1.15+.25*v;cI=1.15-.25*v;abD=abI=.02+.22*e}else if(g===2){bD=.62*e+.10;cD=1.55-.25*v*e;abD=-.22+.30*e}else{bI=.36+.12*u;cI=1.2+.28*v;abI=-.05+.25*e;bD=.05;cD=.35}
      cabX=.035*Math.sin(t*4.1+fa);cabY+=.10*Math.sin(t*1.1+fa);cabZ=.05*Math.sin(t*1.7+fa);inc+=.03*e;if(sen){bD=Math.max(bD,.25);bI=Math.max(bI,.25)}}
    else if(p.oye){cabX=.05*Math.max(0,Math.sin(t*3.2+fa))*(Math.sin(t*.7+fa)>.2?1:.1);cabZ=.06*Math.sin(t*.4+fa)}
    if(p.brz){[bI,cI,abI,bD,cD,abD]=p.brz}if(p.inc_)inc+=p.inc_;
    // mira al que pasa cerca
    if(lod===0&&this.ojo&&!p.zo&&!p.habla&&!p.oye&&!p.arma&&!p.monta&&fa>2.2){const dx=this.ojo.x-p.x,dy=this.ojo.y-p.y,d=dx*dx+dy*dy;let m=0;if(d>.3&&d<20){const e=Math.atan2(dy,dx)-p.h,q=Math.atan2(Math.sin(e),Math.cos(e));if(Math.abs(q)<1.5)m=Math.max(-.85,Math.min(.85,q))*Math.min(1,(20-d)/9)}p.mi=(p.mi||0)+(m-(p.mi||0))*.07;cabY=cabY*(1-Math.min(1,Math.abs(p.mi)*2))+p.mi}
    if(this.ll>.3&&!p.par&&!sen&&!p.arma&&!p.monta&&!p.habla&&!p.zo&&!p.his&&fa>3.4&&(p.vel??1)>.3&&vel>.3){bD=2.30+.04*s;cD=1.62;abD=-.05;cabX=-.16;inc+=.07}   // sin paraguas: la mano sobre la cabeza, y apurados
    if(p.incl&&sen){bI=bD=.95;cI=cD=.62;abI=abD=-.10;gira=0}
    const par=this.ll>.25&&p.par&&!sen&&!p.arma&&!p.monta;if(par){bD=.34+.03*s*an;cD=1.72;abD=-.10}
    const a=this.a,b=this.b,base=G[1].compose(this.v.set(p.x,z-baja*p.k,-p.y),this.q.setFromAxisAngle(UP,p.sk?p.h-1.05:p.h),this.w.set(p.k*(p.anc||1),p.k,p.k*(p.anc||1)));const lm=p.monta||p.incl;if(lm)base.multiply(b.makeRotationZ(lm.pit||0)).multiply(b.makeRotationX(lm.lad||0));if(p.zo===6)base.multiply(b.makeTranslation(-.87,.015,0)).multiply(b.makeRotationZ(-1.42-.10*(p.cae||0)));else if(p.cae&&p.zo){const e=p.cae*p.cae*(3-2*p.cae);base.multiply(b.makeTranslation(p.cai===1?-.75*e:.55*e,.11*e,0)).multiply(p.cai===2?b.makeRotationX((p.mala||1)*1.45*e):b.makeRotationZ(p.cai===1?-1.52*e:1.52*e))}else if(p.cae)base.multiply(b.makeTranslation(0,.10*p.cae,0)).multiply(b.makeRotationZ(p.cae*1.5));
    a.makeTranslation(0,C,0).multiply(b.makeRotationX(bal)).multiply(b.makeRotationY(-gira*.7)).multiply(b.makeTranslation(0,-C,0));G[0].copy(base).multiply(a);
    a.makeTranslation(0,C,0).multiply(b.makeRotationY(gira)).multiply(b.makeRotationZ(-inc)).multiply(b.makeRotationX(-bal*.6+rol)).multiply(b.makeTranslation(0,-C,0));G[1].multiply(a);
    a.makeTranslation(nx,ny,0).multiply(b.makeRotationY(-gira*.8+cabY)).multiply(b.makeRotationZ(cabX+inc*.7));if(cabZ)a.multiply(b.makeRotationX(cabZ));if(p.cab)a.multiply(b.makeScale(...p.cab));if(p.cab&&lod<2){this.ra.setMatrixAt(this.nr,b.multiplyMatrices(G[1],a));this.ra.setColorAt(this.nr++,p.piel)}a.multiply(b.makeTranslation(-nx,-ny,0));G[2].copy(G[1]).multiply(a);if(p.gorro){(p.cabM||=new T.Matrix4()).copy(G[2]);(p.torM||=new T.Matrix4()).copy(G[1])}
    for(const[i,q,an_,co_,ab]of[[3,1,bI,cI,abI],[5,-1,bD,cD,abD]]){a.makeRotationZ(an_).multiply(b.makeRotationX(q*ab));a.setPosition(hx,H-.013,-q*(hy-.012));G[i].copy(G[1]).multiply(a);a.makeRotationZ(co_);a.setPosition(0,-Q,0);G[i+1].copy(G[i]).multiply(a)}
    if(p.arma||p.it){a.makeTranslation(.012,-(FA+.075),0);(p.mano||=new T.Matrix4()).multiplyMatrices(G[6],a);(p.manoI||=new T.Matrix4()).multiplyMatrices(G[4],a)}
    if(par){a.makeTranslation(.0,-(FA+.07),.0);b.multiplyMatrices(G[6],a);const e=b.elements,x=e[12],y=e[13],zz=e[14];this.q.setFromAxisAngle(X,-.05*Math.cos(p.h)).multiply(this.q2.setFromAxisAngle(Zz,-.07*Math.cos(p.h)));b.compose(this.v.set(x,y,zz),this.q,this.w.set(1,1,1));this.pa.setMatrixAt(this.np,b);this.pa.setColorAt(this.np++,p.par)}
    for(const[i,q,m,r,p_,ap,to]of[[7,1,mI,rI,pI,apI,toI],[10,-1,mD,rD,pD,apD,toD]]){a.makeRotationZ(m).multiply(b.makeRotationX(sen?q*.07:-q*ap));if(to)a.multiply(b.makeRotationY(to));a.setPosition(px,C,-q*py);G[i].copy(G[0]).multiply(a);a.makeRotationZ(r);a.setPosition(0,-MU,0);G[i+1].copy(G[i]).multiply(a);a.makeRotationZ(p_);a.setPosition(0,-PI_,0);G[i+2].copy(G[i+1]).multiply(a)}
    const y=this.fila++,D=this.D;let o=y*ANCHO*4;for(let i=0;i<13;i++){const e=a.multiplyMatrices(G[i],I[i]).elements;D[o]=e[0];D[o+1]=e[4];D[o+2]=e[8];D[o+3]=e[12];D[o+4]=e[1];D[o+5]=e[5];D[o+6]=e[9];D[o+7]=e[13];D[o+8]=e[2];D[o+9]=e[6];D[o+10]=e[10];D[o+11]=e[14];o+=12}
    for(const q of[p.piel,p.ropa,p.pant,p.cp,p.calz,BL,p.cex,BL]){D[o]=q.r;D[o+1]=q.g;D[o+2]=q.b;D[o+3]=1;o+=4}
    {let gP=0,gB=0,gS=0,gC=0,mI_=0,mD_=0;if(lod===0){ // cara y manos
      const sus=p.re&&(p.re.k==='huye'||p.re.k==='susto'),per=2.6+fa*.5,u=(t+fa*3)%per,bl=u<.15?Math.sin(u/.15*Math.PI):fa>4&&u>.28&&u<.42?Math.sin((u-.28)/.14*Math.PI):0;gP=bl;gS=.05+.5*Math.max(0,((fa*3.7)%1)-.35);gC=.12*Math.max(0,Math.sin(t*.6+fa));
      if(p.habla||p.canta||(p.pose==='parado'&&p.f>3&&!p.his)){const w=t*(p.canta?4.1:9.6)+fa*5;gB=Math.max(0,.34+.40*Math.sin(w)*Math.sin(w*.37+1)+.26*Math.sin(w*1.73))*(Math.sin(t*1.9+fa)>-.8?1:.1)*(p.canta?1.3:1);gC=.55*Math.max(0,Math.sin(t*1.3+fa));gS=.15+.35*Math.max(0,Math.sin(t*.7+fa*2))}
      else if(p.oye)gS+=.25*Math.max(0,Math.sin(t*.5+fa));else if(p.fes||p.baila){gS=.9;gB=p.fes?.5+.3*Math.sin(t*5+fa):.1}else if(sus){gB=.75;gC=1;gP=0;gS=0}else if(cor>.3)gB=.22+.1*Math.sin(f*2);
      if(p.zo){gP=gB=gS=gC=0;mI_=mD_=-.35}else if(p.cae>.6)gP=1;
      else{const w=p.arma;if(w){mI_=mD_=w===5||w===8||w===1||w===4?1:.85;if(w===5){mI_=mD_=1.05}if((w===1||w===4)&&!p.toca)mI_=.15}else if(p.monta){mI_=mD_=.95}else{if(cor>.2)mI_=mD_=.6*Math.min(1,cor*2);if(p.ag===2&&!sen)mI_=1;if(par)mD_=1;if(p.sal)mD_=-1;if(p.emp)mI_=mD_=-1;if(p.apl)mI_=mD_=-.9;if(p.it)mI_=mD_=.95;if(p.mD)mD_=-.9;if(p.fes)mI_=mD_=1;if(p.habla){const e=Math.sin(t*2.1+fa);mD_=e*.8-.3;mI_=p.ag===2&&!sen?1:-.4-.3*e}if(p.pose==='parado'&&p.f>3)mD_=1}}}
      D[o+4]=gP;D[o+5]=gB;D[o+6]=gS;D[o+7]=gC;D[o+8]=mI_;D[o+9]=mD_}
    if(p.zs_){const c=F.cara;D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=p.zs_;D[o-29]=boca;D[o-25]=p.her||0}else D[o+3]=0;
    if(this.solo)return;const l=this.P[p.fig][lod],k=l.n++;l.at.array[k*3]=y;l.at.array[k*3+1]=F.celda;l.at.array[k*3+2]=sen||p.arma||p.monta?9:p.ag}
  fin(){this.ra.count=this.nr;this.ra.visible=this.nr>0;if(this.nr)this.ra.instanceMatrix.needsUpdate=this.ra.instanceColor.needsUpdate=true;this.pa.count=this.np;this.pa.visible=this.np>0;if(this.np){this.pa.instanceMatrix.needsUpdate=true;this.pa.instanceColor.needsUpdate=true}this.tx.needsUpdate=this.fila>0;for(const f of this.P)for(const l of f){l.k.instanceCount=l.n;l.q.visible=l.n>0;if(l.n)l.at.needsUpdate=true}}
}
