// Interiores con puerta: Salón Azul, Cabildo, Catedral, Tortoni y Librería de Ávila. Cada sala se muestra debajo de la ciudad, que mientras tanto se apaga.
import * as T from 'three';
import {galeria,json,borde,choca,piso,alto} from './mundo.js';
export const ZI=-60;
const hip=Math.hypot,ENTRAR={congreso:'Entrar al Salón Azul',cabildo:'Entrar al Cabildo',catedral:'Entrar a la Catedral',tortoni:'Entrar al Tortoni',avila:'Entrar a la librería'};
const ROL={granadero:['#1d2f63','#1d2f63'],guardia:['#23262c','#1c1e22'],mozo:['#f0eee8','#17181b'],librero:['#6b3a2a','#3a3d44']};
export class Interiores{
  /** c: escena, J, gente, vestir, luz, guardar(lista de objetos que siguen a la vista) */
  constructor(c){this.c=c;this.S={};this.g={};this.t=0;json('interiores.json').then(j=>{for(const k in j)this.S[k]=this.preparar(k,j[k])}).catch(e=>console.warn('sin interiores',e));
    const cv=document.createElement('canvas');cv.width=cv.height=64;const k=cv.getContext('2d'),g=k.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.5,'rgba(0,0,0,.30)');g.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=g;k.fillRect(0,0,64,64);
    this.som=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),60);this.som.frustumCulled=false;this.som.visible=false;this.som.renderOrder=1;c.escena.add(this.som);
    // un cono sobre cada puerta por la que se puede entrar
    this.co=new T.Group();this.cg=new T.ConeGeometry(.24,.5,4,1).rotateX(Math.PI);this.cm=new T.MeshStandardMaterial({color:0xffc83d,emissive:0xffa400,emissiveIntensity:.75,roughness:.35});c.escena.add(this.co)}
  preparar(k,s){s.k=k;s.z=ZI+.15;const c=Math.cos(s.h),n=Math.sin(s.h);
    // de la puerta hacia afuera, el primer lugar donde se puede estar parado
    s.q=[...s.p];for(let d=.4;d<16;d+=.3){let ok=null;for(const l of[0,.8,-.8,1.8,-1.8,3,-3]){const x=s.p[0]-c*d-n*l,y=s.p[1]-n*d+c*l;if(!choca(x,y,.4,true)&&piso(x,y)==='vereda'){ok=[x,y];break}}if(ok){s.q=ok;break}}
    {const m=new T.Mesh(this.cg,this.cm);m.position.set(s.q[0],alto(s.q[0],s.q[1])+2.7,-s.q[1]);m.userData.y=m.position.y;m.matrixAutoUpdate=true;this.co.add(m)}s.ad=[s.p[0]+c*1.5,s.p[1]+n*1.5];
    s.per=s.gente.map(([x,y,z,h,pose,asi,rol],i)=>{const p={...this.c.vestir(true),x,y,z:s.z+z,h,pose,asi,f:(i*2.399)%6,vel:0};if(ROL[rol]){const C=v=>new T.Color(v).multiplyScalar(2);p.fig=this.c.lisa();p.m=0;p.ropa=C(ROL[rol][0]);p.pant=new T.Color(ROL[rol][1]).multiplyScalar(1.6);p.ag=9;if(rol==='granadero'||rol==='guardia')p.f=2.2;p.par=null}if(pose==='parado')s.postes.push([x,y,.3]);return p});return s}
  get aqui(){return this.c.J.int}
  /** puerta de calle al alcance */
  puerta(){const{J}=this.c;if(J.int||J.z>4)return null;for(const k in this.S){const q=this.S[k].q;if(hip(J.x-q[0],J.y-q[1])<2.3)return this.S[k]}return null}
  salida(){const{J}=this.c,s=J.int;return s&&hip(J.x-s.p[0],J.y-s.p[1])<2.6}
  texto(s){return ENTRAR[s.k]}
  async cargar(s){let g=this.g[s.k];if(!g){g=this.g[s.k]=await galeria(`int_${s.k}.glb`);g.position.y=ZI;g.updateMatrixWorld(true);this.c.escena.add(g);g.visible=false;const L=Object.keys(this.g);while(L.length>(this.c.tactil?1:3)){const k=L.shift();if(k===s.k)continue;const v=this.g[k];this.c.escena.remove(v);v.traverse(o=>o.isMesh&&o.geometry.dispose());delete this.g[k]}}return g}
  async entrar(s){const g=await this.cargar(s),{J,escena}=this.c,sig=new Set([g,this.som,...this.c.siguen()]);this.oc=escena.children.filter(o=>o.visible&&!o.isLight&&!sig.has(o));for(const o of this.oc)o.visible=false;g.visible=true;this.som.visible=true;J.int=s;[J.x,J.y]=s.ad;J.z=s.z;J.h=s.h}
  /** vuelve a prender la ciudad; deja al jugador en la vereda */
  salir(mover=true){const{J}=this.c,s=J.int;if(!s)return;for(const o of this.oc||[])o.visible=true;this.oc=null;if(this.g[s.k])this.g[s.k].visible=false;this.som.visible=false;J.int=null;if(mover){[J.x,J.y]=s.q;J.h=s.h+Math.PI}}
  /** ¿hay piso libre ahí? R separa de paredes y muebles */
  mover(x0,y0,x,y,R=.32){const s=this.c.J.int,sacar=(x,y)=>{for(let v=0;v<5;v++){let hay=false;for(const[a,b,r]of s.postes){const dx=x-a,dy=y-b,l=hip(dx,dy)||1e-6;if(l<r+R){x=a+dx/l*(r+R+.001);y=b+dy/l*(r+R+.001);hay=true}}
      for(const p of s.piso){const e=borde(p.f,x,y);if(!e.d&&s.piso.length>1)continue;if(!e.d||e.m<R){const l=e.m||1e-6,k=e.d?1:-1;x=e.qx+(x-e.qx)/l*k*(R+.001);y=e.qy+(y-e.qy)/l*k*(R+.001);hay=true}for(const h of p.h){const u=borde(h,x,y);if(u.d||u.m<R){const l=u.m||1e-6,k=u.d?-1:1;x=u.qx+(x-u.qx)/l*k*(R+.001);y=u.qy+(y-u.qy)/l*k*(R+.001);hay=true}}}if(!hay)return[x,y]}return null};
    for(const[a,b]of[[x,y],[x,y0],[x0,y]]){const q=sacar(a,b);if(q&&this.vale(...q))return q}return[x0,y0]}
  vale(x,y){const s=this.c.J.int;return s.piso.some(p=>borde(p.f,x,y).d&&!p.h.some(h=>borde(h,x,y).d))}
  /** para la cámara: adentro de las paredes y fuera de columnas */
  libre(x,y,R=.22){const s=this.c.J.int;let d=false;for(const m of s.muros){const e=borde(m,x,y);if(e.d&&e.m>=R)d=true}if(!d)return false;for(const a of s.altos){const e=borde(a,x,y);if(e.d||e.m<.12)return false}return true}
  act(dt){this.t+=dt;const{J,gente}=this.c,s=J.int;if(!s){this.co.visible=!J.sub&&this.c.abierto();if(this.co.visible)for(const m of this.co.children){m.visible=hip(m.position.x-J.x,-m.position.z-J.y)<90;m.rotation.y=this.t*1.6;m.position.y=m.userData.y+.09*Math.sin(this.t*2.4)}}gente.sala=s?s.per:null;if(!s)return;gente.x=J.x;gente.y=J.y;gente.t=(gente.t||0)+dt;const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Vector3(),v=new T.Vector3();let n=0;for(const p of[J,...s.per]){if(n>=60)break;const l=p.pose==='sentado'?1.15:.85;this.som.setMatrixAt(n++,M.compose(v.set(p.x,(p===J?s.z:p.z)+.02,-p.y),q,e.set(l,1,l)))}this.som.count=n;this.som.instanceMatrix.needsUpdate=true}
}
