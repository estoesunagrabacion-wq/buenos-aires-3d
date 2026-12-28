// La red de subte: caminar por varios niveles, escaleras mecánicas, trenes con horario fijo en los que se viaja de verdad, pasajeros y carteles de «próximo tren».
import * as T from 'three';
import {borde,desnivel} from './mundo.js';
const hip=Math.hypot,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),sua=t=>{t=lim(t,0,1);return t*t*(3-2*t)},ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
const PASO=17,W2=1.3,AP=.66,PU=[-5.2,0,5.2],VM={A:11.5,B:14,C:13,D:14,E:14},AC=1.05,QUI=18,FIN=34,COLA=14,CADA=78,FRA={A:'San Pedrito|Plaza de Mayo',B:'J. M. de Rosas|L. N. Alem',C:'Constitución|Retiro',D:'Cong. de Tucumán|Catedral',E:'Pza. de los Virreyes|Retiro'};
const COL={A:'#1d9ecc',B:'#e0383c',C:'#3f8fe0',D:'#18a07c',E:'#a45fc0'};

/** copia de la geometría en números comunes y ya ubicada (el archivo la trae comprimida) */
const suelta=m=>{const g=new T.BufferGeometry(),a=m.geometry.attributes;for(const k in a){const b=a[k],n=b.itemSize,v=new Float32Array(b.count*n);for(let i=0;i<b.count;i++)for(let j=0;j<n;j++)v[i*n+j]=b.getComponent(i,j);g.setAttribute(k,new T.BufferAttribute(v,n))}g.setIndex(m.geometry.index);return g.applyMatrix4(m.matrixWorld)};
/** Horario de una línea: una vuelta completa (ida, terminal, vuelta y cola) que repiten todos los trenes */
class Linea{
  constructor(l,e,E){this.l=l;Object.assign(this,e);this.E=E;this.n=this.c.length/4;const S=[44,...e.est],V=[];let t=0;const va=(a,b)=>{const D=Math.abs(b-a),vm=Math.min(VM[l],Math.sqrt(D*AC)),ta=vm/AC,tt=2*ta+(D-vm*ta)/vm;V.push({t0:t,t1:t+=tt,a,b,vm,ta,q:-1})},para=(s,q,d,leg)=>V.push({t0:t,t1:t+=d,a:s,b:s,q,leg});
    para(44,-2,COLA,1);for(let i=1;i<S.length;i++){va(S[i-1],S[i]);V.at(-1).leg=1;para(S[i],i-1,i===S.length-1?FIN:QUI,1)}
    for(let i=S.length-1;i>0;i--){va(S[i],S[i-1]);V.at(-1).leg=-1;if(i>1)para(S[i-1],i-2,QUI,-1)}
    this.V=V;this.P=t;this.N=Math.max(3,Math.floor(t/CADA));this.tr=Array.from({length:this.N},(_,i)=>({L:this,i,id:l+i,ter:i%2?-1:1,mad:l==='A'&&i%2===0,s:0,v:0,ab:0,q:-1,leg:1,co:Array.from({length:5},()=>({x:0,y:0,z:0,h:0}))}))}
  /** centro de la vía y medio entreeje en la progresiva s */
  en(s,o){const k=lim(s/this.paso,0,this.n-1.001),i=k|0,f=k-i,c=this.c,a=i*4,b=a+4;o.x=(c[a]+(c[b]-c[a])*f)/100;o.y=(c[a+1]+(c[b+1]-c[a+1])*f)/100;o.z=(c[a+2]+(c[b+2]-c[a+2])*f)/100;o.w=(c[a+3]+(c[b+3]-c[a+3])*f)/100;const p=Math.max(0,i-1)*4,q=Math.min(this.n-1,i+2)*4,dx=c[q]-c[p],dy=c[q+1]-c[p+1],l=hip(dx,dy)||1;o.tx=dx/l;o.ty=dy/l;return o}
  lado(s,tr){const[c0,c1]=this.cola,[f0,f1]=this.fin,z=tr.ter;if(tr.leg>0)return s<c1?-1+2*sua((s-c0)/(c1-c0)):s>f0?1+(z-1)*sua((s-f0)/(f1-f0)):1;return s>f0?-1+(z+1)*sua((s-f0)/(f1-f0)):-1}
  estado(tr,t){t=((t+tr.i*this.P/this.N)%this.P+this.P)%this.P;let v=this.V[tr.k||0];if(t<v.t0||t>=v.t1){tr.k=this.V.findIndex(v=>t<v.t1);v=this.V[tr.k]}const f=t-v.t0,d=v.t1-v.t0;tr.leg=v.leg;tr.q=v.q;tr.ft=f;tr.rt=d-f;
    if(v.q!==-1){tr.s=v.a;tr.v=0;tr.ab=v.q>=0?sua((f-1.1)/1.1)*(1-sua((f-d+2.6)/1.1)):0}else{const D=Math.abs(v.b-v.a),g=Math.sign(v.b-v.a);let x;if(f<v.ta){x=AC*f*f/2;tr.v=AC*f}else if(f>d-v.ta){const r=d-f;x=D-AC*r*r/2;tr.v=AC*r}else{x=v.vm*v.ta/2+v.vm*(f-v.ta);tr.v=v.vm}tr.s=v.a+g*x;tr.ab=0}return tr}
  coches(tr){const A=Linea.a,B=Linea.b;for(let j=0;j<5;j++){const c=tr.co[j],s=tr.s+(2-j)*PASO,k=5.6;this.en(s+k,A);this.en(s-k,B);const la=this.lado(s+k,tr)*A.w,lb=this.lado(s-k,tr)*B.w,ax=A.x-A.ty*la,ay=A.y+A.tx*la,bx=B.x-B.ty*lb,by=B.y+B.tx*lb;c.x=(ax+bx)/2;c.y=(ay+by)/2;c.h=Math.atan2(ay-by,ax-bx);c.z=(A.z+B.z)/2+(desnivel(ax,ay)+desnivel(bx,by))/2;c.sz=(A.z+B.z)/2}return tr.co}
  /** de qué lado del coche (+1 izquierda) está el andén de la estación q */
  puerta(tr){const e=this.E[tr.q];if(!e)return 0;const w=Math.sign(this.lado(tr.s,tr));return e.t==='lat'?w:-w}
  /** segundos hasta que llega el próximo a la estación q en el sentido leg (0: está en el andén) */
  falta(q,leg,t){let m=1e9;const v=this.V.find(v=>v.q===q&&v.leg===leg)||this.V.find(v=>v.q===q);for(const tr of this.tr){const f=((t+tr.i*this.P/this.N)%this.P+this.P)%this.P;if(f>=v.t0&&f<v.t1-3)return 0;let d=v.t0-f;if(d<0)d+=this.P;m=Math.min(m,d)}return m}
}
Linea.a={};Linea.b={};

export class Subte{
  /** c: escena, sub (datos), prot (coches), J, gente, vestir, tactil, gui(v): suma giro a la vista */
  constructor(c){this.c=c;const S=this.S=c.sub;this.t=0;this.est=null;this.zs=S.piso;this.R=c.tactil?85:140;
    this.P=S.pisos.map(p=>{const q=p.p[0],x=q.map(a=>a[0]),y=q.map(a=>a[1]);return{z:p.z,p:p.p,b:[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]}});
    this.L={};for(const l in S.ejes)this.L[l]=new Linea(l,S.ejes[l],S.estaciones.filter(e=>e.l===l));
    this.g=new T.Group();this.g.visible=false;c.escena.add(this.g);this.tg=new T.Group();this.tg.visible=false;c.escena.add(this.tg);
    // coches: una instancia por material
    this.I={};const cap={s:c.tactil?20:45,k:18,u:c.tactil?240:540};for(const l of 'ABCDEM')for(const k of 'suk'){const o=c.prot.getObjectByName(k+'_'+l);if(!o)continue;o.updateMatrixWorld(true);const Q=[];o.traverse(m=>{if(!m.isMesh)return;const g=suelta(m),mt=m.material.name==='su_vid'?this.vid||=(q=>{q.name='su_vid';q.depthWrite=false;q.side=T.DoubleSide;return q})(m.material.clone()):m.material,i=new T.InstancedMesh(g,mt,cap[k]);i.frustumCulled=false;i.count=0;i.castShadow=false;i.renderOrder=m.material.name==='su_vid'?4:0;this.tg.add(i);Q.push(i)});this.I[k+l]=Q}
    // carteles de próximo tren: un lienzo por línea y sentido
    this.C={};const pl=new T.PlaneGeometry(1.7,.42);for(const p of S.pant){const k=p.l+(p.s>0?1:0);let q=this.C[k];if(!q){const v=document.createElement('canvas');v.width=384;v.height=96;const tx=new T.CanvasTexture(v);tx.colorSpace=T.SRGBColorSpace;q=this.C[k]={v,g:v.getContext('2d'),tx,m:new T.MeshBasicMaterial({map:tx,color:0xffffff}),l:p.l,leg:p.s>0?1:-1,t:''}}
      const g=new T.Group(),z=p.z+desnivel(...p.p)+.21;for(const s of[1,-1]){const m=new T.Mesh(pl,q.m);m.position.z=.035*s;if(s<0)m.rotation.y=Math.PI;g.add(m)}const ca=new T.Mesh(new T.BoxGeometry(1.78,.50,.06),this.neg||=new T.MeshStandardMaterial({color:0x101113,roughness:.5}));g.add(ca);g.position.set(p.p[0],z,-p.p[1]);g.rotation.y=p.a;p.g=g;this.g.add(g)}
    this.pas=[];this.via=[];this.M=new T.Matrix4();this.q=new T.Quaternion();this.v=new T.Vector3();this.u=new T.Vector3(1,1,1);this.Y=new T.Vector3(0,1,0)}
  /** recibe la geometría: cada pedazo se prende solo cerca */
  poner(g){g.updateMatrixWorld(true);this.K=[];const E=Object.fromEntries(this.S.mec.map(m=>[m.k,m]));for(const o of[...g.children]){const b=new T.Box3().setFromObject(o),p=b.getCenter(new T.Vector3()),r=b.getSize(new T.Vector3()).length()/2,m=E[o.name];o.visible=false;const q={o,x:p.x,y:-p.z,z:p.y,r,m,p0:o.position.clone()};if(m)this.mec=(this.mec||[]).concat(q);else o.traverse(n=>{n.matrixAutoUpdate=false;n.matrixWorldAutoUpdate=false});o.traverse(n=>{if(n.isMesh){n.receiveShadow=false;const t=n.material;if(t.name==='su_luz'&&!t.userData.k){t.userData.k=1;t.emissive.set(0xfff4e0);t.emissiveIntensity=1.25}}});this.K.push(q)}this.g.add(g)}

  // --- Caminar
  /** altura del piso en (x,y) cerca de la altura z: null si ahí no se puede estar */
  piso(x,y,z,tol=.6){let m=tol,r=null;for(const p of this.P){const d=Math.abs(p.z-z);if(d>=m||x<p.b[0]||y<p.b[1]||x>p.b[2]||y>p.b[3])continue;if(this.den(p,x,y)){m=d;r={z:p.z,p}}}for(const q of this.S.ramp){const a=x-q.p[0],b=y-q.p[1];if(a*a+b*b>400)continue;const u=a*q.d[0]+b*q.d[1],v=b*q.d[0]-a*q.d[1];if(u<-.55||u>q.r+.55||Math.abs(v)>q.w)continue;const h=q.z0+(q.z1-q.z0)*lim(u/q.r,0,1),d=Math.abs(h-z);if(d<m||(d<tol&&!r)){m=d;r={z:h,q,u,v}}}return r}
  den(p,x,y){for(let i=0;i<p.p.length;i++){const b=borde(p.p[i],x,y);if(i?b.d:!b.d)return false}return true}
  mover(dt,dx,dy){const J=this.c.J;if(J.tren)return this.enTren(dx,dy);let z=J.sz;const r0=this.piso(J.x,J.y,z);if(r0?.q?.m){const k=-r0.q.m*dt;if(r0.u>-.1&&r0.u<r0.q.r+.1){dx+=r0.q.d[0]*k;dy+=r0.q.d[1]*k}}
    let x=J.x+dx,y=J.y+dy;if(this.subir(x,y,dx,dy))return;let r=this.piso(x,y,z);
    if(!r&&(dx||dy)){ // resbala por el borde
      if(r0?.q){const q=r0.q,a=x-q.p[0],b=y-q.p[1],u=a*q.d[0]+b*q.d[1],v=lim(b*q.d[0]-a*q.d[1],-q.w+.005,q.w-.005);x=q.p[0]+q.d[0]*u-q.d[1]*v;y=q.p[1]+q.d[1]*u+q.d[0]*v;r=this.piso(x,y,z)}
      if(!r&&r0?.p){let m=1e9,e=null;for(const c of r0.p.p){const b=borde(c,x,y);if(b.m<m){m=b.m;e=b}}if(e){const l=e.m||1e-6;x=e.qx+(e.qx-x)/l*.006;y=e.qy+(e.qy-y)/l*.006;r=this.piso(x,y,z)}}
      if(!r){x=J.x+dx;y=J.y;r=this.piso(x,y,z)}if(!r){x=J.x;y=J.y+dy;r=this.piso(x,y,z)}}
    if(!r){if(!r0)this.rescate();return}J.x=x;J.y=y;J.sz=r.z;J.z=r.z+desnivel(x,y)}
  /** si por algún motivo quedó fuera de todo piso, vuelve al más cercano */
  rescate(){const J=this.c.J;let m=1e9,q=null;for(const p of this.P)for(const c of p.p){const b=borde(c,J.x,J.y),d=b.m+Math.abs(p.z-J.sz)*2;if(d<m){m=d;q=[b,p.z]}}if(q){const[b,z]=q,k=J.x-b.qx,w=J.y-b.qy,l=hip(k,w)||1;J.x=b.qx-k/l*.05;J.y=b.qy-w/l*.05;J.sz=z;J.z=z+desnivel(J.x,J.y)}}
  /** lugar en el andén de la estación e para el sentido leg, corrido a a lo largo */
  anden(e,leg,a=0){const w=e.t==='lat'?(e.h+1.52+1.5)*leg:(e.h-1.52-1.1)*leg,c=Math.cos(e.ang),n=Math.sin(e.ang);for(const k of[0,2,-2,4,-4,7,-7,11,-11,16,-16,22,-22]){const x=e.x+c*(a+k)-n*w,y=e.y+n*(a+k)+c*w;if(this.piso(x,y,e.z,.2)?.p)return[x,y,e.z]}return[e.x+c*a-n*w,e.y+n*a+c*w,e.z]}
  vecina(e,leg){const E=this.L[e.l].E;return E[E.indexOf(e)+(leg>0?1:-1)]}
  destino(l,leg){return FRA[l].split('|')[leg>0?1:0]}

  // --- Trenes
  local(c,x,y){const a=Math.cos(c.h),b=Math.sin(c.h),dx=x-c.x,dy=y-c.y;return[dx*a+dy*b,dy*a-dx*b]}
  subir(x,y,dx,dy){const J=this.c.J;for(const tr of this.via){if(tr.ab<.55)continue;const sd=tr.L.puerta(tr);for(let j=0;j<5;j++){const c=tr.co[j];if(Math.abs(c.x-x)+Math.abs(c.y-y)>16||Math.abs(c.sz-J.sz)>.5)continue;const[u,v]=this.local(c,x,y);if(v*sd<=0||v*sd>1.83||!PU.some(p=>Math.abs(u-p)<AP-.14))continue;const a=Math.cos(c.h),b=Math.sin(c.h);if((dy*a-dx*b)*sd>=0)continue;J.tren={tr,j,u,v};J.enT=c.h;return true}}return false}
  enTren(dx,dy){const J=this.c.J,q=J.tren,c=q.tr.co[q.j],a=Math.cos(c.h),b=Math.sin(c.h);let u=q.u+dx*a+dy*b,v=q.v+dy*a-dx*b;const sd=q.tr.L.puerta(q.tr),en=PU.some(p=>Math.abs(u-p)<AP-.14),ab=q.tr.ab>.45;
    if(en&&ab&&v*sd>.6){if(v*sd>1.83){const x=c.x+u*a-v*b,y=c.y+u*b+v*a,e=q.tr.L.E[q.tr.q],r=this.piso(x,y,e.z);if(r){J.tren=null;J.x=x;J.y=y;J.sz=r.z;J.z=r.z+desnivel(x,y);return}v=1.82*sd}if(v*sd<-1.0)v=-sd}
    else{if(Math.abs(q.v)>1.05&&!en&&ab)u=q.u;const m=PU.some(p=>Math.abs(u-p)<AP+.02)?1.0:.62;u=lim(u,-7.95,7.95);if(Math.abs(v)>m){if(Math.abs(q.v)<=m+.01||!ab||Math.abs(v)<1.05)v=lim(v,-m,m);else v=Math.sign(v)*Math.max(m,Math.min(Math.abs(v),1.0))}}
    q.u=u;q.v=v;this.llevar()}
  /** el jugador se mueve con el coche */
  llevar(){const J=this.c.J,q=J.tren;if(!q)return;const c=q.tr.co[q.j],a=Math.cos(c.h),b=Math.sin(c.h);if(q.tr.ab<.45&&Math.abs(q.v)>1)q.v=Math.sign(q.v);J.x=c.x+q.u*a-q.v*b;J.y=c.y+q.u*b+q.v*a;J.sz=c.sz;J.z=c.z;if(J.enT!==undefined)this.c.gui(ang(c.h-J.enT));J.enT=c.h}
  /** tren con las puertas abiertas al alcance: [tren, coche, puerta] */
  listo(){const J=this.c.J;if(!J.sub||J.boca||J.tren)return null;let m=5.5,r=null;for(const tr of this.via){if(tr.ab<.6||tr.rt<3)continue;const sd=tr.L.puerta(tr);for(let j=0;j<5;j++){const c=tr.co[j];if(Math.abs(c.sz-J.sz)>.5)continue;const[u,v]=this.local(c,J.x,J.y);if(v*sd<0)continue;for(const p of PU){const d=hip(u-p,v-sd*1.6);if(d<m){m=d;r=[tr,j,p]}}}}return r}
  abordar([tr,j,p]){const J=this.c.J;J.tren={tr,j,u:p,v:0};J.enT=tr.co[j].h;this.llevar();this.c.mirar(tr.co[j].h+(tr.leg>0?0:Math.PI))}
  /** adelanta el reloj de la red hasta que el tren abra las puertas en la próxima estación */
  proxima(){const J=this.c.J,q=J.tren;if(!q)return null;const V=q.tr.L.V;let k=q.tr.k,n=0,d=q.tr.rt;while(n++<9){k=(k+1)%V.length;if(V[k].q>=0)break;d+=V[k].t1-V[k].t0}return{e:q.tr.L.E[V[k].q],d:d+2.4}}
  saltar(d){this.t+=d;this.trenes();this.llevar();this.pas.length=0}
  bajar(){const J=this.c.J,q=J.tren;if(!q||q.tr.ab<.6)return;const e=q.tr.L.E[q.tr.q],c=q.tr.co[q.j],sd=q.tr.L.puerta(q.tr),p=PU.reduce((m,p)=>Math.abs(p-q.u)<Math.abs(m-q.u)?p:m,9),a=Math.cos(c.h),b=Math.sin(c.h);for(const w of[2.2,2.0,2.6]){const x=c.x+p*a-w*sd*b,y=c.y+p*b+w*sd*a,r=this.piso(x,y,e.z);if(r){J.tren=null;J.x=x;J.y=y;J.sz=r.z;J.z=r.z+desnivel(x,y);this.c.mirar(c.h+sd*Math.PI/2);return}}}
  trenes(){const J=this.c.J;this.via.length=0;for(const l in this.L){const L=this.L[l];for(const tr of L.tr){L.estado(tr,this.t);L.en(tr.s,Linea.a);const d=hip(Linea.a.x-J.x,Linea.a.y-J.y);tr.d=d;if(d<this.R+50||J.tren?.tr===tr){L.coches(tr);this.via.push(tr)}}}this.via.sort((a,b)=>a.d-b.d)}
  /** estación en la que está el jugador */
  donde(){const J=this.c.J;let m=1e9,q=null;if(J.tren){const L=J.tren.tr.L;for(const e of L.E){const d=Math.abs(e.s-J.tren.tr.s);if(d<m){m=d;q=e}}}else for(const e of this.S.estaciones){const c=Math.cos(e.ang),n=Math.sin(e.ang),dx=e.x-J.x,dy=e.y-J.y,u=Math.max(0,Math.abs(dx*c+dy*n)-44),v=Math.max(0,Math.abs(dy*c-dx*n)-e.H),d=hip(u,v)+Math.abs(J.sz-e.z)*2.2;if(d<m){m=d;q=e}}this.dm=m;this.est=q;return q}

  // --- Cada cuadro
  act(dt){const J=this.c.J,on=!!(J.sub||J.boca);this.t+=dt;this.g.visible=on;this.tg.visible=!!J.sub;if(!on){this.asomar();if(this.pas.length)this.pas.length=0;this.c.gente.subte=null;this.via.length=0;this.est=null;return}
    if(!J.sub&&!J.tren)J.sz=this.S.piso;this.trenes();if(J.tren)this.llevar();this.donde();this.gen(dt);
    for(const q of this.mec||[]){if(!q.o.visible)continue;const m=q.m,k=((this.t*.62/.866)%m.paso)/m.paso,u=(m.s>0?1-k:k)*m.paso,f=Math.tan(Math.PI/6);q.o.position.set(q.p0.x+m.d[0]*u,q.p0.y-u*f,q.p0.z-m.d[1]*u)}}
  /** desde la vereda, cerca de una boca, se ve el pasillo de abajo */
  asomar(){const J=this.c.J;if(!this.K||J.int||J.mir)return;let c=null,m=24;for(const b of this.S.bocas){const d=hip(b.p[0]+b.d[0]*5-J.x,b.p[1]+b.d[1]*5-J.y);if(d<m){m=d;c=b}}this.aso=c;if(!c)return;this.g.visible=true;const x=c.p[0]+c.d[0]*7,y=c.p[1]+c.d[1]*7;for(const q of this.K)q.o.visible=!q.m&&hip(q.x-x,q.y-y)-q.r<5}
  /** prende los pedazos cercanos y arma los coches */
  dibujar(){const J=this.c.J;if(!this.g.visible||!this.K||!J.sub&&!J.boca)return;for(const q of this.K)q.o.visible=hip(q.x-J.x,q.y-J.y)-q.r<(q.m?45:J.boca?40:this.R);if(!J.sub)return;
    const N={};for(const k in this.I)N[k]=0;const pon=(k,x,y,z,h)=>{const Q=this.I[k];if(!Q||N[k]>=Q[0].instanceMatrix.count)return;this.M.compose(this.v.set(x,z,-y),this.q.setFromAxisAngle(this.Y,h),this.u);for(const i of Q)i.setMatrixAt(N[k],this.M);N[k]++};
    for(const tr of this.via){const l=tr.mad?'M':tr.L.l,sd=tr.L.puerta(tr);for(let j=0;j<5;j++){const c=tr.co[j];if(hip(c.x-J.x,c.y-J.y)>this.R+15)continue;const a=Math.cos(c.h),b=Math.sin(c.h);pon('s'+l,c.x,c.y,c.z,c.h);if(j===0)pon('k'+l,c.x+a*8.32,c.y+b*8.32,c.z,c.h);if(j===4)pon('k'+l,c.x-a*8.32,c.y-b*8.32,c.z,c.h+Math.PI);
        for(const s of[1,-1]){const o=s===sd?tr.ab*.61:0,w=s*(W2+.012);for(const p of PU){let u=p+(s>0?o:-o);pon('u'+l,c.x+u*a-w*b,c.y+u*b+w*a,c.z,c.h+(s>0?0:Math.PI));u=p-(s>0?o:-o);const w2=s*(W2-.038);pon('u'+l,c.x+u*a-w2*b,c.y+u*b+w2*a,c.z,c.h+(s>0?Math.PI:0))}}}}
    for(const k in this.I)for(const i of this.I[k]){i.count=N[k];i.instanceMatrix.needsUpdate=true}this.pantallas()}
  pantallas(){if(this.t-(this.tp||0)<.5&&this.t>=(this.tp||0))return;this.tp=this.t;const e=this.est;for(const p of this.S.pant)p.g.visible=!!e&&p.e===e.n&&p.l===e.l;if(!e)return;const L=this.L[e.l],q=L.E.indexOf(e);for(const leg of[1,-1]){const C=this.C[e.l+(leg>0?1:0)];if(!C)continue;const ul=q===L.E.length-1,d=L.falta(q,ul?1:leg,this.t),x=d<=0?'En el andén':d<14?'Llegando':d<60?`${Math.ceil(d/5)*5} segundos`:`${Math.floor(d/60)} min ${Math.floor(d%60/10)*10} s`,k=ul?this.destino(e.l,-1):this.destino(e.l,leg),t=k+x;if(t===C.t)continue;C.t=t;const g=C.g;g.fillStyle='#0b0d10';g.fillRect(0,0,384,96);g.fillStyle=COL[e.l];g.beginPath();g.arc(38,48,27,0,7);g.fill();g.fillStyle='#fff';g.textBaseline='middle';g.textAlign='center';g.font='700 36px Archivo,sans-serif';g.fillText(e.l,38,50);g.textAlign='left';g.font='600 23px Archivo,sans-serif';g.fillStyle='#d8dbe0';g.fillText('A '+k,80,29,296);g.font='700 33px Archivo,sans-serif';g.fillStyle='#ffb52e';g.fillText(x,80,66,296);C.tx.needsUpdate=true}}

  // --- Pasajeros: esperan en el andén, suben cuando llega el tren y viajan en los coches
  gen(dt){const{J,gente,vestir}=this.c;if(!this.c.hay()||!J.sub){this.pas.length=0;gente.subte=this.pas;return}const e=this.est,A=this.pas,tope=this.c.tactil?10:22;
    if(e!==this.eg){this.eg=e;for(let i=A.length-1;i>=0;i--)if(!A[i].tr)A.splice(i,1);if(e&&this.dm<60)for(let i=0;i<tope;i++)this.nace(e,1)}
    let n=0;for(let i=A.length-1;i>=0;i--){const p=A[i];if(p.tr){const c=p.tr.co[p.j];if(!this.via.includes(p.tr)||hip(c.x-J.x,c.y-J.y)>62){A.splice(i,1);continue}const a=Math.cos(c.h),b=Math.sin(c.h);p.x=c.x+p.u*a-p.w*b;p.y=c.y+p.u*b+p.w*a;p.z=c.z;p.h=c.h+p.g;continue}
      n++;if(p.va){const d=hip(p.va[0]-p.x,p.va[1]-p.y);if(d<.25||p.va[3].ab<.3){if(d<.25&&p.va[2]){A.splice(i,1);continue}p.va=null;p.vel=0;p.pose='parado'}else{const h=Math.atan2(p.va[1]-p.y,p.va[0]-p.x);p.h+=ang(h-p.h)*Math.min(1,7*dt);p.x+=Math.cos(h)*1.35*dt;p.y+=Math.sin(h)*1.35*dt;p.vel=1;p.f=(p.f+dt*7.2);p.z=p.sz+desnivel(p.x,p.y)}}
      else if(p.pose!=='sentado'||p.k_>.4)for(const tr of this.via)if(tr.ab>.9&&tr.rt>7&&tr.L.l===p.e.l&&tr.L.E[tr.q]===p.e&&(p.leg===tr.leg||tr.q===tr.L.E.length-1)&&p.k_>.25){const sd=tr.L.puerta(tr);let m=1e9,q=null;for(const c of tr.co)for(const u of PU){const a=Math.cos(c.h),b=Math.sin(c.h),x=c.x+u*a-1.0*sd*b,y=c.y+u*b+1.0*sd*a,d=hip(x-p.x,y-p.y);if(d<m){m=d;q=[x,y,1,tr]}}if(m<9){p.va=q;p.pose=null}}}
    if(e&&this.dm<60&&n<tope&&(this.tn=(this.tn||0)-dt)<0){this.tn=2.2;this.nace(e,0)}
    // adentro del tren más cercano
    const tr=J.tren?.tr||this.via[0];if(tr&&tr.d<95&&this.tr_!==tr){this.tr_=tr;for(let i=A.length-1;i>=0;i--)if(A[i].tr)A.splice(i,1);for(let j=0;j<5;j++)for(let i=0;i<(this.c.tactil?2:5);i++){const se=Math.random()<.62,g=Math.random()<.5?1:-1,T_=[[-7.5,-6.3],[-4.1,-1.1],[1.1,4.1],[6.3,7.5]][Math.random()*4|0],u=T_[0]+Math.random()*(T_[1]-T_[0]);if(A.some(p=>p.tr&&p.j===j&&Math.abs(p.u-u)<.6))continue;A.push({...vestir(true),tr,j,u,w:g*(se?.93:.55),g:se?-g*Math.PI/2:g*Math.PI/2,pose:se?'sentado':'parado',asi:.45,f:Math.random()*6,vel:0,k:1,x:0,y:0,z:0,h:0,k_:0})}}else if(!tr||tr.d>=95)this.tr_=null;
    gente.subte=A}
  nace(e,ya){const{vestir,J}=this.c;for(let v=0;v<5;v++){const leg=Math.random()<.5?1:-1,a=(Math.random()-.5)*80,c=Math.cos(e.ang),n=Math.sin(e.ang),w=e.t==='lat'?(e.h+1.52+.75+Math.random()*(e.ap-1.4))*leg:(e.h-1.52-.75-Math.random()*1.4)*leg,x=e.x+c*a-n*w,y=e.y+n*a+c*w;if(!this.piso(x,y,e.z,.2)?.p||(!ya&&hip(x-J.x,y-J.y)<16)||this.pas.some(p=>hip(p.x-x,p.y-y)<.8))continue;this.pas.push({...vestir(true),x,y,z:e.z+desnivel(x,y),sz:e.z,h:e.ang+(e.t==='lat'?-leg:leg)*Math.PI/2+(Math.random()-.5)*1.4,pose:'parado',f:Math.random()*6,vel:0,k:1,e,leg,k_:Math.random()});return}}
}
