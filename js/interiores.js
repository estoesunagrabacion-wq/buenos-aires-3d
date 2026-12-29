// Interiores con puerta: Salón Azul, Cabildo, Catedral, Tortoni, Librería de Ávila, Colón, Cervantes, Casa Rosada, Güerrín, CCK, Luna Park, El Ateneo, la Manzana de las Luces con sus túneles, el Avenida, Pacífico, la Fortabat, el Hotel de Inmigrantes, el Etnográfico y Harrods vacío. Cada sala se muestra debajo de la ciudad, que mientras tanto se apaga.
import * as T from 'three';
import {Publico,Uniforme} from './publico.js';
import {galeria,json,borde,choca,piso,alto} from './mundo.js';
export const ZI=-60;
const hip=Math.hypot,ENTRAR={congreso:'Entrar al Salón Azul',cabildo:'Entrar al Cabildo',catedral:'Entrar a la Catedral',tortoni:'Entrar al Tortoni',avila:'Entrar a la librería',colon:'Entrar al Teatro Colón',cervantes:'Entrar al Cervantes',rosada:'Entrar a la Casa Rosada',guerrin:'Entrar a Güerrín',cck:'Entrar al CCK',lunapark:'Entrar al Luna Park',ateneo:'Entrar al Ateneo',luces:'Entrar a la Manzana de las Luces',avenida:'Entrar al Teatro Avenida',pacifico:'Entrar a Galerías Pacífico',fortabat:'Entrar al museo',hotelinm:'Entrar al Hotel de Inmigrantes',etnografico:'Entrar al Museo Etnográfico',harrods:'Entrar a Harrods',boston:'Entrar al banco',picadero:'Entrar a la sala',solidaridad:'Entrar a la sala',metrosala:'Entrar a la sala',ccsm:'Entrar al San Martín',taylor:'Entrar al Museo Casa Rosada',moderno:'Entrar al Museo Moderno',noel:'Entrar al Palacio Noel',penit:'Entrar al Museo Penitenciario',logia:'Entrar al templo de la Logia',carcova:'Entrar al Museo de la Cárcova',aguas:'Entrar al Museo del Agua',miju:'Entrar al museo de juegos'};
// música de cada sala: pieza, lugar (hacia adentro, a la derecha), volumen y distancia a la que suena entera
const SUENA={tortoni:['calle_bandoneon',29,1,.55,6],colon:['sala_canto',34,0,.95,14],cck:['sala_orquesta',40,0,.95,14],cervantes:['calle_guitarra',29,0,.35,8],avenida:['calle_guitarra',30,0,.75,11],picadero:['calle_bandoneon',18,0,.40,7],solidaridad:['calle_guitarra',20,0,.55,9],ccsm:['sala_orquesta',41,0,.80,9]};
const ROL={granadero:['#1b2c66','#23356e'],guardia:['#23262c','#1c1e22'],mozo:['#f0eee8','#17181b'],librero:['#6b3a2a','#3a3d44'],musico:['#17181b','#141518'],cantante:['#7a1022','#5a0c1a'],acomodador:['#6a1a1e','#1c1d21'],pizzero:['#f4f2ec','#e6e4dc'],rojo:['#b01c1c','#b01c1c'],azul:['#1c3a9a','#1c3a9a'],arbitro:['#e8ecf2','#15161a']};
const RO_=new T.Color('#c21d1d'),AZ_=new T.Color('#1f49c4');
export class Interiores{
  /** c: escena, J, gente, vestir, luz, guardar(lista de objetos que siguen a la vista) */
  constructor(c){this.c=c;this.S={};this.g={};this.t=0;json('interiores.json').then(j=>{for(const k in j)this.S[k]=this.preparar(k,j[k])}).catch(e=>console.warn('sin interiores',e));
    const cv=document.createElement('canvas');cv.width=cv.height=64;const k=cv.getContext('2d'),g=k.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.5,'rgba(0,0,0,.30)');g.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=g;k.fillRect(0,0,64,64);
    this.som=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),60);this.som.frustumCulled=false;this.som.visible=false;this.som.renderOrder=1;c.escena.add(this.som);
    // un cono sobre cada puerta por la que se puede entrar
    this.co=new T.Group();this.cg=new T.ConeGeometry(.24,.5,4,1).rotateX(Math.PI);this.cm=new T.MeshStandardMaterial({color:0xffc83d,emissive:0xffa400,emissiveIntensity:.75,roughness:.35});c.escena.add(this.co)}
  /** muebles de la sala que se pueden sentar, público y uniformes */
  get pub(){return this.pu||=new Publico({escena:this.c.escena,J:this.c.J,cuerpos:this.c.gente.cu.J,vestir:this.c.vestir,tactil:this.c.tactil})}
  get uni(){return this.un||=new Uniforme(this.c.escena)}
  preparar(k,s){s.k=k;s.z=ZI+.15;const c=Math.cos(s.h),n=Math.sin(s.h);
    // de la puerta hacia afuera, el primer lugar donde se puede estar parado
    s.q=[...s.p];for(let d=.4;d<16;d+=.3){let ok=null;for(const l of[0,.8,-.8,1.8,-1.8,3,-3]){const x=s.p[0]-c*d-n*l,y=s.p[1]-n*d+c*l;if(!choca(x,y,.4,true)&&piso(x,y)==='vereda'){ok=[x,y];break}}if(ok){s.q=ok;break}}if(s.q0)s.q=s.q0;   // las salas que están al fondo de un local que se camina
    {const m=new T.Mesh(this.cg,this.cm);m.position.set(s.q[0],alto(s.q[0],s.q[1])+2.7,-s.q[1]);m.userData.y=m.position.y;m.matrixAutoUpdate=true;this.co.add(m)}s.ad=[s.p[0]+c*1.5,s.p[1]+n*1.5];
    s.per=s.gente.map(([x,y,z,h,pose,asi,rol],i)=>{const p={...this.c.vestir(true),x,y,z:s.z+z,h,pose,asi,f:(i*2.399)%6,vel:0};p.rol=rol;if(rol==='cantante')p.canta=1;if(ROL[rol]){if(rol==='granadero')p.gorro=1;const C=v=>new T.Color(v).multiplyScalar(2);p.fig=rol==='granadero'?Math.max(0,this.c.gente.cu.J.f.findIndex(f=>f.n==='h3')):this.c.lisa();p.m=0;p.ropa=C(ROL[rol][0]);p.pant=new T.Color(ROL[rol][1]).multiplyScalar(1.6);p.ag=9;p.par=null;if(rol==='rojo'||rol==='azul'){p.box=rol==='rojo'?1:-1;p.arma=5;p.gol=1;p.pose='box'}else p.f=2.2}if(pose==='parado')s.postes.push([x,y,.3]);return p});return s}
  /** música que se oye adentro, desde el lugar donde se toca */
  suena(){const s=this.c.J.int,m=s&&SUENA[s.k];if(s?.vals)return{n:'vals',x:this.c.J.x,y:this.c.J.y,v:.85};if(!m||s.sinMusica)return null;const c=Math.cos(s.h),n=Math.sin(s.h),x=s.p[0]+c*m[1]+n*m[2],y=s.p[1]+n*m[1]-c*m[2],d=hip(x-this.c.J.x,y-this.c.J.y);return{n:m[0],x,y,v:m[3]*m[4]/(m[4]+Math.max(0,d-m[4]))}}
  /** posición del jugador en la sala: hacia adentro y hacia la derecha de la puerta */
  local(x=this.c.J.x,y=this.c.J.y){const s=this.c.J.int,c=Math.cos(s.h),n=Math.sin(s.h),dx=x-s.p[0],dy=y-s.p[1];return[dx*c+dy*n,dx*n-dy*c]}
  mundo(s,a,l){const c=Math.cos(s.h),n=Math.sin(s.h);return[s.p[0]+c*a+n*l,s.p[1]+n*a-c*l]}
  get aqui(){return this.c.J.int}
  /** puerta de calle al alcance */
  puerta(){const{J}=this.c;if(J.int||J.z>4)return null;for(const k in this.S){const q=this.S[k].q;if(hip(J.x-q[0],J.y-q[1])<2.3)return this.S[k]}return null}
  salida(){const{J}=this.c,s=J.int;return s&&hip(J.x-s.p[0],J.y-s.p[1])<2.6}
  texto(s){return ENTRAR[s.k]}
  async cargar(s){let g=this.g[s.k];if(!g){g=this.g[s.k]=await galeria(`int_${s.k}.glb`);g.position.y=ZI;g.updateMatrixWorld(true);this.c.escena.add(g);g.visible=false;const L=Object.keys(this.g);while(L.length>(this.c.tactil?1:3)){const k=L.shift();if(k===s.k)continue;const v=this.g[k];this.c.escena.remove(v);v.traverse(o=>o.isMesh&&o.geometry.dispose());delete this.g[k]}}return g}
  async entrar(s){const g=await this.cargar(s),{J,escena}=this.c,pub=(this.pub.entrar(s,s.z),this.pub.cu),sig=new Set([g,this.som,...this.uni.objetos,...(pub?pub.P.flat().map(l=>l.q):[]),...this.c.siguen()]);this.oc=escena.children.filter(o=>o.visible&&!o.isLight&&!sig.has(o));for(const o of this.oc)o.visible=false;g.visible=true;this.som.visible=true;J.int=s;[J.x,J.y]=s.ad;J.z=s.z;J.h=s.h}
  /** vuelve a prender la ciudad; deja al jugador en la vereda */
  salir(mover=true){const{J}=this.c,s=J.int;if(!s)return;for(const o of this.oc||[])o.visible=true;this.oc=null;if(this.g[s.k])this.g[s.k].visible=false;this.som.visible=false;this.pub.salir();this.uni.act([],0);J.int=null;if(mover){[J.x,J.y]=s.q;J.h=s.h+Math.PI}}
  /** ¿hay piso libre ahí? R separa de paredes y muebles */
  mover(x0,y0,x,y,R=.32){const s=this.c.J.int,sacar=(x,y)=>{for(let v=0;v<5;v++){let hay=false;for(const[a,b,r]of s.postes){const dx=x-a,dy=y-b,l=hip(dx,dy)||1e-6;if(l<r+R){x=a+dx/l*(r+R+.001);y=b+dy/l*(r+R+.001);hay=true}}
      for(const p of s.piso){const e=borde(p.f,x,y);if(!e.d&&s.piso.length>1)continue;if(!e.d||e.m<R){const l=e.m||1e-6,k=e.d?1:-1;x=e.qx+(x-e.qx)/l*k*(R+.001);y=e.qy+(y-e.qy)/l*k*(R+.001);hay=true}for(const h of p.h){const u=borde(h,x,y);if(u.d||u.m<R){const l=u.m||1e-6,k=u.d?-1:1;x=u.qx+(x-u.qx)/l*k*(R+.001);y=u.qy+(y-u.qy)/l*k*(R+.001);hay=true}}}if(!hay)return[x,y]}return null};
    for(const[a,b]of[[x,y],[x,y0],[x0,y]]){const q=sacar(a,b);if(q&&this.vale(...q))return q}return[x0,y0]}
  vale(x,y){const s=this.c.J.int;return s.piso.some(p=>borde(p.f,x,y).d&&!p.h.some(h=>borde(h,x,y).d))}
  /** desnivel del piso en ese lugar y alto libre: [z, techo]. Sólo lo tienen las salas con escalera, como los túneles */
  nivel(x,y){for(const q of this.c.J.int.nivel||[])if(borde(q.f,x,y).d){if(!q.o)return[q.z[0],q.t];const t=Math.max(0,Math.min(1,((x-q.o[0])*q.d[0]+(y-q.o[1])*q.d[1])/q.l));return[q.z[0]+(q.z[1]-q.z[0])*t,q.t]}return[0,99]}
  /** cuánta luz general le llega a la gente: abajo, en los túneles, bastante menos */
  luz(){const{J}=this.c,s=J.int;return s.nivel?s.luz*(1-.40*Math.min(1,Math.max(0,s.z-J.z)/3)):s.luz}
  /** para la cámara: adentro de las paredes y fuera de columnas */
  libre(x,y,R=.22){const s=this.c.J.int;let d=false;for(const m of s.muros){const e=borde(m,x,y);if(e.d&&e.m>=R)d=true}if(!d)return false;for(const a of s.altos){const e=borde(a,x,y);if(e.d||e.m<.12)return false}return true}
  /** los dos boxeadores giran por el ring y se cruzan golpes por turno */
  /** guantes en las manos de los que pelean; se llama después de dibujar a la gente */
  guantes(){const s=this.c.J.int;if(!s||s.k!=='lunapark'){if(this.gu)this.gu.visible=false;return}if(!this.gu){const g=new T.SphereGeometry(.082,14,10);g.scale(1.0,1.18,.92);this.gu=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.38}),6);this.gu.frustumCulled=false;this.c.escena.add(this.gu)}let n=0;const M=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),e=new T.Vector3();for(const p of[this.c.J,...s.per])if(p.arma===5&&p.mano&&!p.oculto&&n<6)for(const m of[p.mano,p.manoI]){m.decompose(v,q,e);v.y-=0;this.gu.setMatrixAt(n,M.compose(v,q,e.set(1,1,1)));this.gu.setColorAt(n++,p.box<0?AZ_:RO_)}this.gu.count=n;this.gu.visible=n>0;this.gu.instanceMatrix.needsUpdate=true;if(this.gu.instanceColor)this.gu.instanceColor.needsUpdate=true}
  pelea(s,dt){const B=s.box??=s.per.filter(p=>p.box);if(B.length<2||s.pausa)return;const c=s.rc??=[(B[0].x+B[1].x)/2,(B[0].y+B[1].y)/2],t=this.t,a=t*.32+.7*Math.sin(t*.41),r=.50+.16*Math.sin(t*.9)+.10*Math.sin(t*2.3),ox=.9*Math.sin(t*.13),oy=.9*Math.cos(t*.17);
    for(const p of B){const k=a+(p.box>0?0:Math.PI);p.x=c[0]+ox+r*Math.cos(k);p.y=c[1]+oy+r*Math.sin(k)+.02*Math.sin(t*6+p.box);p.h=k+Math.PI+.08*Math.sin(t*1.7*p.box);p.vel=.25;p.f+=dt*4;if(p.gol<1)p.gol=Math.min(1,p.gol+dt*3.4);p.esp=(p.esp??1+Math.random())-dt;if(p.esp<0){p.gol=0;p.lado=Math.random()<.5?1:-1;this.c.son?.()?.corto('golpecuerpo',{x:p.x,y:p.y,ref:5,v:.55,r:.9+.4*Math.random(),ret:.12});p.esp=Math.random()<.35?.32:.7+Math.random()*1.6}}
    if((s.camp=(s.camp??4)-dt)<0){s.camp=38+Math.random()*20;for(const q of[0,.45,.9])this.c.son?.()?.corto('campana',{x:c[0],y:c[1],ref:9,v:.55,r:2.6,ret:q})}
    const j=s.arb??=s.per.find(p=>p.rol==='arbitro');if(j){const k=a*.6+1.6;j.x=c[0]+ox*.7+1.75*Math.cos(k);j.y=c[1]+oy*.7+1.75*Math.sin(k);j.h=k+Math.PI;j.vel=.5;j.pose=null;j.f+=dt*2.6}}
  act(dt){this.t+=dt;const{J,gente}=this.c,s=J.int;if(!s){this.co.visible=!J.sub&&this.c.abierto();if(this.co.visible)for(const m of this.co.children){m.visible=hip(m.position.x-J.x,-m.position.z-J.y)<90;m.rotation.y=this.t*1.6;m.position.y=m.userData.y+.09*Math.sin(this.t*2.4)}}gente.sala=s?s.per:null;if(!s)return;if(s.k==='lunapark')this.pelea(s,dt);this.pub.act(dt);if(s.per.some(p=>p.gorro))this.uni.act(s.per,gente.cu.J.f);gente.x=J.x;gente.y=J.y;gente.t=(gente.t||0)+dt;const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Vector3(),v=new T.Vector3();let n=0;for(const p of[J,...s.per]){if(n>=60||p.oculto)continue;const l=p.pose==='sentado'?1.15:.85;this.som.setMatrixAt(n++,M.compose(v.set(p.x,(p===J?J.z:p.z)+.02,-p.y),q,e.set(l,1,l)))}this.som.count=n;this.som.instanceMatrix.needsUpdate=true}
}
