// Gráfica de la calle: afiches en las paradas, columnas de afiches, vidrieras con tapas, carteles de neón, letreros de las pizzerías, mural y la luz de los locales sobre la vereda.
import * as T from 'three';
import {NOCHE,MOJADO,alto,agregarPoste,desnivel} from './mundo.js';
const hip=Math.hypot,az=(x,y,k=0)=>{const v=Math.sin(x*12.9898+y*78.233+k*37.7)*43758.5453;return v-Math.floor(v)};
// módulos de fachada (modulos.bin): locales a la calle
const LOCAL=new Set([14,15,16,19,20,21,22,23,24,25]),CARTEL={19:[0,1,5],20:[7,9,10,11],21:[6],22:[3],23:[2]},LIBROS=new Set([14,16,23]);
const LU={14:[1,.86,.62],15:[1,.95,.86],16:[1,.86,.62],19:[1,.74,.44],20:[1,.95,.88],21:[.92,.97,1],22:[1,.78,.50],23:[1,.85,.60],24:[.90,.96,1],25:[.86,1,.94]};
const material=(tx,extra={})=>{const m=new T.MeshStandardMaterial({map:tx,roughness:.72,...extra});m.name='grafica';m.onBeforeCompile=s=>{Object.assign(s.uniforms,{noche:NOCHE});s.vertexShader='attribute vec4 iT;attribute float iE;varying float vE;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2(iT.x+uv.x*iT.z,iT.y+(1.-uv.y)*iT.w);vE=iE;');s.fragmentShader='uniform float noche;varying float vE;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','if(vE>0.)totalEmissiveRadiance+=diffuseColor.rgb*vE*(.10+.90*noche);')};return m};
class Lote{constructor(esc,g,m,max,sombra){this.max=max;this.n=0;const A=(k)=>{const b=new T.InstancedBufferAttribute(new Float32Array(max*k),k);b.setUsage(T.DynamicDrawUsage);return b};g.setAttribute('iT',this.t=A(4));g.setAttribute('iE',this.e=A(1));this.m=new T.InstancedMesh(g,m,max);this.m.frustumCulled=false;this.m.castShadow=!!sombra;this.m.receiveShadow=true;this.m.count=0;esc.add(this.m)}
  poner(M,t,e){if(this.n>=this.max)return;this.m.instanceMatrix.array.set(M,this.n*16);this.t.array.set(t,this.n*4);this.e.array[this.n++]=e}
  fin(){this.m.count=this.n;this.m.visible=this.n>0;this.m.instanceMatrix.needsUpdate=this.t.needsUpdate=this.e.needsUpdate=true}}
/** matriz de un cartel de w × h con el centro en (x,y,z) y mirando hacia (nx,ny) */
const mira=(x,y,z,nx,ny,w,h,d=1)=>[-ny*w,0,-nx*w,0, 0,h,0,0, nx*d,0,-ny*d,0, x,z,-y,1];
const caja=()=>{const g=new T.BoxGeometry(1,1,1),u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<u.count;i++)if(Math.abs(n.getZ(i))<.5)u.setXY(i,.02,.02);return g};
export class Grafica{
  constructor(c,J,tx,mural){this.c=c;this.J=J;this.x=1e9;this.y=0;this.R=c.integ?62:88;tx.flipY=false;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const e=this.g=new T.Group();c.escena.add(e);const n=c.integ?1:1.6;
    this.pl=new Lote(e,new T.PlaneGeometry(1,1),material(tx),420*n|0);this.ne=new Lote(e,caja(),material(tx,{roughness:.4}),90*n|0,true);
    // columnas de afiches: un cilindro partido en tres
    const cur=new T.CylinderGeometry(.632,.632,1.86,10,1,true,-Math.PI/3+.05,2*Math.PI/3-.10);this.cu=new Lote(e,cur,material(tx),60);
    const P=[[0,3.62],[.05,3.60],[.05,3.42],[.18,3.36],[.40,3.22],[.60,3.02],[.72,2.94],[.72,2.80],[.63,2.76],[.63,.50],[.70,.44],[.74,.10],[.74,0]].reverse().map(p=>new T.Vector2(...p));const gc=new T.LatheGeometry(P,20),mc=new T.MeshStandardMaterial({color:0x1d3b2c,roughness:.5,metalness:.15});this.C=c.datos.columnas||[];this.col=new T.InstancedMesh(gc,mc,Math.max(1,this.C.length));this.col.castShadow=this.col.receiveShadow=true;const M=new T.Matrix4();this.C.forEach(([x,y],i)=>{this.col.setMatrixAt(i,M.setPosition(x,alto(x,y),-y));agregarPoste(x,y,.72)});this.col.count=this.C.length;this.col.computeBoundingSphere();e.add(this.col);
    // luz de los locales sobre la vereda
    const cv=document.createElement('canvas');cv.width=cv.height=64;const k=cv.getContext('2d'),im=k.createImageData(64,64);for(let j=0;j<64;j++)for(let i=0;i<64;i++){const u=Math.abs(i-31.5)/32,v=j/63,a=Math.max(0,1-Math.pow(u,2.6))*Math.pow(1-v,1.5)*(1-Math.exp(-v*18)*.25),o=(j*64+i)*4;im.data[o]=im.data[o+1]=im.data[o+2]=255*a;im.data[o+3]=255}k.putImageData(im,0,0);const tl=new T.CanvasTexture(cv);tl.flipY=false;
    const gl=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);gl.translate(0,0,.5);this.lz=new T.InstancedMesh(gl,new T.MeshBasicMaterial({map:tl,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),c.integ?110:200);this.lz.frustumCulled=false;this.lz.renderOrder=2;this.lz.setColorAt(0,new T.Color(1,1,1));this.lz.count=0;e.add(this.lz);
    if(mural&&c.datos.mural){mural.colorSpace=T.SRGBColorSpace;for(const[x,y,z,nx,ny,w,h]of c.datos.mural){const q=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({map:mural,roughness:.8}));q.matrixAutoUpdate=false;q.matrix.fromArray(mira(x,y,z,nx,ny,w,h));e.add(q)}}}
  /** rehace lo cercano cuando uno se movió o llegó un tramo nuevo */
  act(x,y,ad){this.g.visible=!ad;const n=NOCHE.value;this.lz.visible=n>.03;this.lz.material.opacity=n*(.30+.16*MOJADO.value);if(ad)return;const fa=this.c.fa;if(hip(x-this.x,y-this.y)<9&&this.ns===fa.s.size)return;this.x=x;this.y=y;this.ns=fa.s.size;
    const J=this.J,R=this.R,{pl,ne,cu,lz}=this,O=this.c.obj;pl.n=ne.n=cu.n=0;const af=(a,b,k)=>J.afiche[az(a,b,k)*J.afiche.length|0],L=[];
    for(const S of fa.s.values())for(const p of S){if(p.m<14||p.m>28)continue;const d=hip(p.x-x,p.y-y);if(d<R)L.push([d,p])}L.sort((a,b)=>a[0]-b[0]);let nl=0;const mM=new T.Matrix4(),co=new T.Color();
    for(const[d,p]of L){const{nx,ny}=p,z=p.M[13],W=hip(p.M[0],p.M[2])*(p.m>18?3.1:2.9),h=az(p.x,p.y);
      if(LOCAL.has(p.m)&&nl<lz.instanceMatrix.count&&d<56){const w=W*1.5,D=3.7,g=alto(p.x+nx*1.2,p.y+ny*1.2)+.022;mM.fromArray([-ny*w,0,-nx*w,0,0,1,0,0,nx*D,0,-ny*D,0,p.x+nx*.12,g,-(p.y+ny*.12),1]);lz.setMatrixAt(nl,mM);const c=LU[p.m];lz.setColorAt(nl++,co.setRGB(...c))}
      if(d>R*.9)continue;const q=CARTEL[p.m];
      if(q&&h<.30&&W>1.9){const k=q[h*97%1*q.length|0];ne.poner(mira(p.x+nx*.46-ny*0,p.y+ny*.46,z+3.55,-ny,nx,.50,1.62,.11),J.neon[k],1.9)}
      if(LIBROS.has(p.m)&&d<32){const n=5;for(let i=0;i<n;i++){const u=(i-(n-1)/2)*.30,t=J.tapa[az(p.x,p.y,i+3)*J.tapa.length|0];pl.poner(mira(p.x+nx*-.10-ny*u,p.y+ny*-.10+nx*u,z+(p.m===23?.62:.98)+.02*(i%2),nx,ny,.20,.30),t,.45)}}
      else if((p.m===20||p.m===19)&&h>.62&&d<42){const u=(h>.8?-1:1)*W*.30;pl.poner(mira(p.x+nx*.015-ny*u,p.y+ny*.015+nx*u,z+1.55,nx,ny,.44,.66),af(p.x,p.y,1),.3)}
      else if((p.m===27||p.m===28)&&h<.42&&d<50){const n=3;for(let i=0;i<n;i++){const u=(i-1)*.66;pl.poner(mira(p.x+nx*.03-ny*u,p.y+ny*.03+nx*u,z+1.32+.05*Math.sin(i*5+h*9),nx,ny,.60,.90),af(p.x,p.y,h>.2?i:7),0)}}}
    for(const o of O.parada||[]){const[a,b,z,g]=o;if(hip(a-x,b-y)>R)continue;const c=Math.cos(g),s=Math.sin(g),X=a+c*1.72-s*.05,Y=b+s*1.72+c*.05;for(const k of[1,-1])pl.poner(mira(X+c*k*.053,Y+s*k*.053,z+1.26,c*k,s*k,.88,1.42),af(a,b,k+4),.85)}
    for(const o of O.puesto||[]){const[a,b,z,g]=o;if(hip(a-x,b-y)>40)continue;const c=Math.cos(g),s=Math.sin(g),at=(u,v)=>[a+c*u-s*v,b+s*u+c*v];for(let i=0;i<18;i++){const f=i/9|0,[X,Y]=at(-1.06+(i%9)*.265,-.345+f*.005);pl.poner(mira(X,Y,z+.32+f*.36,s,-c,.20,.30),J.tapa[az(a,b,i)*J.tapa.length|0],0)}for(const k of[1,-1]){const[X,Y]=at(k*1.358,.25);pl.poner(mira(X,Y,z+1.45,c*k,s*k,.78,1.17),af(a,b,k),0)}}
    this.C.forEach(([a,b],i)=>{if(hip(a-x,b-y)>R)return;const z=alto(a,b)+1.63;for(let k=0;k<3;k++){const w=k*2*Math.PI/3+i,c=Math.cos(w),s=Math.sin(w);cu.poner([c,0,-s,0,0,1,0,0,s,0,c,0,a,z,-b,1],J.afiche[(i*3+k*5)%J.afiche.length],.12)}});
    for(const[k,a,b]of this.c.datos.pizza||[]){if(hip(a-x,b-y)>R+30)continue;let m=9,q=null;for(const[,p]of L){const d=hip(p.x-a,p.y-b);if(d<m){m=d;q=p}}if(!q)continue;const{nx,ny}=q,z=q.M[13];ne.poner(mira(q.x+nx*.34,q.y+ny*.34,z+5.05,nx,ny,5.0,1.25,.22),J.letrero[k],.75);ne.poner(mira(q.x+nx*.62-ny*2.75,q.y+ny*.62+nx*2.75,z+4.6,-ny,nx,.72,2.34,.14),J.neon[1],1.7)}
    for(const l of[pl,ne,cu])l.fin();lz.count=nl;lz.instanceMatrix.needsUpdate=lz.instanceColor.needsUpdate=true}
}
