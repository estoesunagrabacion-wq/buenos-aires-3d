// Tránsito por carriles y semáforos, y peatones por las veredas.
import * as T from 'three';
import {Muestras,alto,altoC,LLUVIA} from './mundo.js';
import {Cuerpos,ELENCO} from './gente.js';
const UP=new T.Vector3(0,1,0),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(0,0,0,'YZX'),P=new T.Vector3(),U=new T.Vector3(1,1,1),rnd=a=>a[Math.random()*a.length|0];
export const LARGO={auto:4.38,patrullero:4.38,hatch:3.96,taxi:4.38,camioneta:5.24,furgon:5.52,colectivo:10.9};
const PINTURA=['#e9e9e6','#c9ccce','#8d9296','#4b5055','#1b1d20','#f1f1ee','#7a1f22','#21406e','#5b6b58','#b9a98a'].map(c=>new T.Color(c)),BUS=['#b3252a','#1f4c93','#1d7a4a','#e0a31b','#e8e8e4','#5a2d79'].map(c=>new T.Color(c));
const VERDE=16;
const BLANCO=new T.Color('#eef0f2');export const colorAuto=t=>t==='patrullero'?BLANCO:t==='colectivo'?rnd(BUS):rnd(PINTURA);
export function matrizAuto(x,y,h,L=4.4){const c=Math.cos(h),s=Math.sin(h),d=L*.32,a=altoC(x+c*d,y+s*d),b=altoC(x-c*d,y-s*d);E.set(0,h,Math.atan2(a-b,2*d));return M.compose(P.set(x,(a+b)/2,-y),Q.setFromEuler(E),U)}
/** mancha de sombra al pie de autos y personas */
export class Manchas{
  constructor(esc,max){const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d'),g=k.createRadialGradient(32,32,6,32,32,32);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.6,'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=g;k.fillRect(0,0,64,64);
    this.m=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),max);this.m.frustumCulled=false;this.m.renderOrder=1;this.max=max;esc.add(this.m)}
  dibujar(autos,gente){let n=0;const p=(x,y,h,l,w)=>{if(n>=this.max)return;const c=Math.cos(h)*2,s=Math.sin(h)*2,z=(alto(x+c,y+s)+alto(x-c,y-s))/2;M.compose(P.set(x,z+.03,-y),Q.setFromEuler(E.set(0,h,l>2?Math.atan2(alto(x+c,y+s)-alto(x-c,y-s),4):0)),U2.set(l,1,w));this.m.setMatrixAt(n++,M)};for(const a of autos)p(a.x,a.y,a.h,a.L*1.16,(a.t==='colectivo'?2.6:1.85)*1.3);for(const g of gente)p(g.x,g.y,0,.95,.95);this.m.count=n;this.m.instanceMatrix.needsUpdate=true}
}
const U2=new T.Vector3();
export class Transito{
  constructor(esc,prot,red,max){this.max=max;this.a=[];this.g=red.giros||{};this.no=new Set(red.no||[]);this.n=red.nodos;this.sal=red.nodos.map(()=>[]);this.t=0;this.v={};for(const k in LARGO)for(const l of['','_l'])this.v[k+l]=new Muestras(esc,prot.getObjectByName('v_'+(k==='patrullero'?'auto':k)+l),k==='patrullero'?12:max+1,{color:true,sombra:!l});
    this.e=red.tramos.map((r,i)=>{const p=r.p,L=[0];for(let j=1;j<p.length;j++)L.push(L[j-1]+Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]));const l=L.at(-1),g=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]),e={i,...r,L,l,ini:l>26?7:0,fin:l>26?l-10:l,hf:g(p.at(-2),p.at(-1)),q:r.c.map(()=>[])};this.sal[r.a].push(e);return e});this.mb=this.e.filter(e=>e.mb&&e.l>=30)}
  /** paradas del Metrobus: el colectivo frena a mitad del andén que tenga al lado */
  paradores(L){for(const e of this.mb){e.pa=[];for(const q of L)for(let s=2;s<e.l;s+=4){const[x,y,h]=this.en(e,0,s),dx=q.x-x,dy=q.y-y,f=dx*Math.cos(h)+dy*Math.sin(h),l=Math.abs(-dx*Math.sin(h)+dy*Math.cos(h));if(Math.abs(f)<=2&&l<8.5){for(const k of[-.22,.12]){const v=s+f+k*q.L;if(v>e.ini+3&&v<e.fin-3)e.pa.push(v)}break}}e.pa.sort((a,b)=>a-b)}}
  // punto sobre el carril: x, y, rumbo
  en(e,c,s){const{p,L}=e;let i=1;while(i<L.length-1&&L[i]<s)i++;const t=(s-L[i-1])/(L[i]-L[i-1]||1),[ax,ay]=p[i-1],[bx,by]=p[i],d=Math.hypot(bx-ax,by-ay)||1,ux=(bx-ax)/d,uy=(by-ay)/d,o=e.c[c];return[ax+(bx-ax)*t-uy*o,ay+(by-ay)*t+ux*o,Math.atan2(uy,ux)]}
  rojo(e){if(!this.n[e.b][2]||e.l<26)return false;const ns=Math.abs(Math.sin(e.hf))>.707,f=this.t%(2*VERDE);return ns?f>VERDE-3:f<VERDE||f>2*VERDE-3}
  nacer(x,y,min,max){for(let v=0;v<12;v++){const e=v%4===0&&!this.abandono&&this.mb.length&&this.a.reduce((n,q)=>n+(q.e?.mb?1:0),0)<9?rnd(this.mb):rnd(this.e);if(e.l<30)continue;const c=Math.random()*e.c.length|0,s=e.ini+Math.random()*(e.fin-e.ini-6),[a,b]=this.en(e,c,s),d=Math.hypot(a-x,b-y);if(d<min||d>max||this.a.some(q=>Math.hypot(q.x-a,q.y-b)<14))continue;
      const u=Math.random(),t=e.mb?'colectivo':!this.abandono&&u<.022?'patrullero':e.bus&&u<.13?'colectivo':u<.36?'taxi':u<.6?'auto':u<.82?'hatch':u<.92?'camioneta':'furgon';const q={t,L:LARGO[t],col:colorAuto(t),e,c,s,v:6,vm:(e.bus?12:8.5)*(.85+Math.random()*.3)*(t==='colectivo'?.8:1),quieto:0,x:a,y:b,h:0};this.sig(q);if(this.abandono){q.quieta=1;q.v=0;q.x=a;q.y=b;q.h=this.en(e,c,s)[2]+(Math.random()-.5)*(Math.random()<.4?1.6:.25)}this.a.push(q);return}}
  sig(q){if(q.plan?.length){q.f=q.plan.shift();q.fc=Math.min(q.f.c.length-1,Math.round(q.c/(Math.max(1,q.e.c.length-1))*(q.f.c.length-1)));return}const o=this.sal[q.e.b].filter(e=>(e.b!==q.e.a||this.sal[q.e.b].length===1)&&(!e.mb||q.t==='colectivo'));q.f=null;if(!o.length)return;const pes=o.map(e=>{let d=Math.abs(Math.atan2(Math.sin(e.hf-q.e.hf),Math.cos(e.hf-q.e.hf)));return(d<.5?5:d<2?1:.05)*(q.t==='colectivo'&&!e.bus?.1:1)*(e.mb?8:1)*(this.no.has(q.e.i+','+e.i+','+q.c)?.01:1)});let r=Math.random()*pes.reduce((a,b)=>a+b);let k=0;while((r-=pes[k])>0&&k<o.length-1)k++;q.f=o[k];q.fc=Math.min(o[k].c.length-1,Math.round(q.c/(Math.max(1,q.e.c.length-1))*(o[k].c.length-1)))}
  act(dt,x,y,est,R){this.px=x;this.py=y;this.t+=dt;const a=this.a;for(let i=a.length-1;i>=0;i--)if((a[i].fuera&&!a[i].pas)||Math.hypot(a[i].x-x,a[i].y-y)>R+40)a.splice(i,1);if(a.length<this.max)this.nacer(x,y,70,R);
    for(const q of a){if(q.quieta)continue; // adelante: auto más cercano dentro del cono, o el jugador
      let g=1e9;const c=Math.cos(q.h),s=Math.sin(q.h),mira=(ox,oy,l,oh)=>{const dx=ox-q.x,dy=oy-q.y,f=dx*c+dy*s;if(f<=0||f>34)return;const lat=Math.abs(-dx*s+dy*c);if(lat<1.75){const cr=oh!==undefined&&Math.cos(oh-q.h)<.3;if(cr&&(f>11||q.quieto>4))return;g=Math.min(g,f-(l+q.L)/2-1.3)}};
      for(const o of a)if(o!==q)mira(o.x,o.y,o.L,o.h);for(const o of est)mira(o.x,o.y,o.L||.6);
      const e=q.e;if(q.pas&&q.quieto>9&&!this.rojo(e))q.libre=3;if(q.libre>0){q.libre-=dt;g=1e9}if(!q.b){if(q.meta&&q.e===q.meta.e)g=Math.min(g,q.meta.s-q.s-.6);const fr=e.fin-q.s-q.L/2;if(fr>-1.5&&fr<40&&this.rojo(e))g=Math.min(g,fr-.6);if(!q.f)g=Math.min(g,e.l-q.s);if(e.pa&&q.t==='colectivo'&&!q.pas){const v=e.pa.find(v=>v>q.s-.8&&v!==q.pu);if(v!==undefined){g=Math.min(g,Math.max(0,v-q.s));if(v-q.s<.9&&q.v<.35){q.v=0;q.quieto=0;g=0;q.tp=(q.tp??5+Math.random()*4)-dt;if(q.tp<0){q.tp=undefined;q.pu=v}}}}}
      let vm=q.vm;if(q.frena||q.pide)vm=Math.max(0,q.v-4.2*dt);if(q.b)vm=Math.min(vm,q.b.r<9?4.5:7);else if(q.f&&e.fin-q.s<14&&Math.cos(q.f.hf-e.hf)<.6)vm=Math.min(vm,5);
      const ob=Math.min(vm,Math.sqrt(Math.max(0,g)*2*3.2));q.v+=Math.max(-8*dt,Math.min(2.4*dt,ob-q.v));if(q.v<.05)q.v=0;q.quieto=q.v<.3?q.quieto+dt:0;if(q.pas&&(q.frena||q.pide||q.meta?.e===e))q.quieto=0;if(q.quieto>45||(!q.f&&q.s>e.l-8))q.fuera=1;
      const ds=q.v*dt;
      if(q.b){const b=q.b;b.t+=ds/b.l;if(b.t>=1){q.e=q.f;q.c=q.fc;q.s=(q.gi??q.e.ini)+(b.t-1)*b.l;q.b=null;this.sig(q)}else{const t=b.t,w=1-t,B=b.p;q.x=w*w*w*B[0]+3*w*w*t*B[2]+3*w*t*t*B[4]+t*t*t*B[6];q.y=w*w*w*B[1]+3*w*w*t*B[3]+3*w*t*t*B[5]+t*t*t*B[7];const dx=w*w*(B[2]-B[0])+2*w*t*(B[4]-B[2])+t*t*(B[6]-B[4]),dy=w*w*(B[3]-B[1])+2*w*t*(B[5]-B[3])+t*t*(B[7]-B[5]);q.h=Math.atan2(dy,dx);continue}}
      else{q.s+=ds;const G=q.f&&this.g[q.e.i+','+q.f.i+','+q.c]||[q.e.fin,q.f?.ini,.42];if(q.f&&q.s>=G[0]){q.gi=G[1];const A=this.en(q.e,q.c,G[0]),Z=this.en(q.f,q.fc,G[1]),d=Math.max(.5,Math.hypot(Z[0]-A[0],Z[1]-A[1])),k=d*G[2];q.b={t:0,l:d*1.08,r:Math.abs(Math.sin(Z[2]-A[2]))>.5?d*.6:99,p:[A[0],A[1],A[0]+Math.cos(A[2])*k,A[1]+Math.sin(A[2])*k,Z[0]-Math.cos(Z[2])*k,Z[1]-Math.sin(Z[2])*k,Z[0],Z[1]]};q.x=A[0];q.y=A[1];continue}}
      [q.x,q.y,q.h]=this.en(q.e,q.c,Math.min(q.s,q.e.l))}
  }
  dibujar(extra){for(const k in this.v)this.v[k].ini();const D=q=>this.v[q.t+(Math.hypot(q.x-(this.px||0),q.y-(this.py||0))>(q.t==='colectivo'?70:48)?'_l':'')].poner(matrizAuto(q.x,q.y,q.h,q.L),q.col);this.a.forEach(D);extra.forEach(D);for(const k in this.v)this.v[k].fin()}
}
// --- Personas
const col=a=>a.map(c=>new T.Color(c)),ROPA=col(['#23324f','#7c2a2d','#e6e2d6','#3f5b46','#2a2b30','#a9813f','#5d6f8c','#b9b9b9','#6b3b58','#a34d2e','#2f6f78','#c7a540','#ecebe7','#8aa3b8','#b9827d']),SACO=col(['#2b3348','#4a4038','#5b5f63','#26272b','#54333a','#6b7a86']),VEST=col(['#7b2230','#23406b','#2f5f4c','#a88f78','#2a2a30','#a34d38','#d9d2c4','#5a4677','#b8923a']),TONO=col(['#ffffff','#dcdcdc','#c8d0dc','#e6d8c8','#a8a8a8']),JEAN=col(['#ffffff','#ffffff','#b4b8c4','#8c8c92','#e8dcc8','#74747a']),PELO=col(['#14100d','#1f1510','#2a1c14','#3d2716','#5a3a20','#8a6238']),CALZ=col(['#ffffff','#ffffff','#b0aca8','#d8c8b8']),BOLSO=col(['#22262e','#6a3a22','#2e4a3a','#7a2530','#8d6f27','#30466e','#8d7a5e']),
 doble=c=>new T.Color(c.r*2,c.g*2,c.b*2),POCO={h8:.4,h9:.4,h10:.35,m6:.4,m7:.5,h7:.7,m8:.8};
/** elige figura y colores: las prendas en gris toman un color entero; las estampadas, apenas un tono */
export const ELEGANTE=/^(h[3467]|m[34689])$/;
const vestir0=(fijo,cual)=>{let i,F,v=0;do{i=Math.random()*ELENCO.length|0;F=ELENCO[i]}while(++v<200&&(cual?!cual.test(F.n):Math.random()>(POCO[F.n]||1)||(fijo&&F.n==='m7')));const m=F.m,gris=F.top==='gris',falda=/m[56]/.test(F.n),pk=.88+Math.random()*.16,cano=F.edad>.6;
  return{m,fig:i,piel:new T.Color(pk,pk*(.96+Math.random()*.05),pk*(.94+Math.random()*.07)),ropa:gris?doble(rnd(falda?VEST:/m9/.test(F.n)?SACO:ROPA)):rnd(TONO),pant:rnd(JEAN),cp:doble(cano||F.oscura>.5||Math.random()<.35?new T.Color(F.cp):rnd(PELO)),calz:rnd(CALZ),cex:rnd(BOLSO),ag:!fijo&&m&&Math.random()<.55?2:9,k:.965+Math.random()*.07}};
const PAR=col(['#15161a','#15161a','#1d2a4a','#5a1e26','#2e4a3a','#c23b3b','#3d3f45','#d8b64a','#6a4a7a']);
export const vestir=(fijo,cual)=>conSaco(vestir0(fijo,cual));
const conSaco=p=>{if(p.par===undefined)p.par=Math.random()<.68?rnd(PAR):null;return p};
export class Gente{
  constructor(esc,cu,rondas,max,esquivar,obj){this.max=max;this.esq=esquivar;this.g=[];this.cu=new Cuerpos(esc,cu,max+110);this.det=1;
    this.r=rondas.map(p=>{const an=p.an??1,q=[...p,p[0]],L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));let x=0,y=0;for(const a of p){x+=a[0]/p.length;y+=a[1]/p.length}return{q,L,l:L.at(-1),x,y,an}});
    // gente quieta: sentada en los cafés y en las paradas, o esperando el colectivo
    this.fijos=[];let n=7;const az=()=>(n=(n*16807)%2147483647)/2147483647,pon=(o,lx,ly,g,pose,asi)=>{const[x,y,z,a]=o,c=Math.cos(a),s=Math.sin(a);this.fijos.push({x:x+c*lx-s*ly,y:y+s*lx+c*ly,z:z,h:a+g,pose,asi,f:az()*6,...conSaco(vestir(true))})};
    for(const o of obj.mesa||[]){if(az()<.6)pon(o,.60,0,Math.PI,'sentado',.465);if(az()<.5)pon(o,-.60,0,0,'sentado',.465)}
    for(const o of obj.parada||[]){if(az()<.6)pon(o,-.75,.30,-Math.PI/2,'sentado',.47);if(az()<.4)pon(o,.05,.30,-Math.PI/2,'sentado',.47);for(let i=0;i<3;i++)if(az()<.55)pon(o,-1.9-i*.75,-.1+az()*.3,-Math.PI/2+(az()-.5)*1.6,'parado')}
    for(const[x,y,z,h,pose,asi]of obj.adentro||[])this.fijos.push({x,y,z,h,pose,asi,f:az()*6,...conSaco(vestir(true))});
    for(const o of obj.banco||[])if(az()<.28)pon(o,(az()-.5)*.8,-.02,-Math.PI/2,'sentado',.45)}
  en(r,s){s=(s%r.l+r.l)%r.l;let a=0,b=r.L.length-1;while(b-a>1){const m=a+b>>1;r.L[m]<=s?a=m:b=m}const t=(s-r.L[a])/(r.L[b]-r.L[a]||1),p=r.q[a],q=r.q[b];return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,Math.atan2(q[1]-p[1],q[0]-p[0])]}
  act(dt,x,y,R,autos){const g=this.g;this.x=x;this.y=y;this.t=(this.t||0)+dt;for(let i=g.length-1;i>=0;i--)if(g[i].fuera||Math.hypot(g[i].x-x,g[i].y-y)>R+20)g.splice(i,1);
    for(let v=0;v<3&&g.length<this.max;v++){const c=this.r.filter(r=>Math.hypot(r.x-x,r.y-y)<R+70+r.l*.12);if(!c.length)break;const r=rnd(c),s=Math.random()*r.l,[a,b,h]=this.en(r,s),d=Math.hypot(a-x,b-y);if(d>R||d<(this.cerca||0)||(d<22&&this.lleno))continue;g.push({r,s,d:Math.random()<.5?1:-1,v:1+Math.random()*.6,o:(Math.random()-.5)*1.7*r.an,x:a,y:b,h,f:Math.random()*6,ex:0,ey:0,...(this.viste?.(a,b)||vestir())});this.ajuste?.(g.at(-1));this.sk&&this.sk(g.at(-1))}this.lleno=g.length>=this.max*.8;
    for(const p of g){if(this.mover&&(p.vel=1,this.mover(p,dt))){p.suelto=1;continue}if(p.suelto){const[a,b]=this.en(p.r,p.s);p.suelto=0;p.ex=p.x-a+Math.sin(p.h)*0;p.ey=p.y-b}p.s+=p.d*p.v*dt;let[a,b,h]=this.en(p.r,p.s);a-=Math.sin(h)*p.o;b+=Math.cos(h)*p.o;
      for(const c of autos){const dx=p.x-c.x,dy=p.y-c.y,l=Math.hypot(dx,dy);if(l<3.4&&Math.abs(c.v||0)<(this.mover?2.6:99)){const f=(3.4-l)*7*dt/(l||1);p.ex+=dx*f;p.ey+=dy*f}} // se corren si un auto sube a la vereda
      p.ex*=1-.9*dt;p.ey*=1-.9*dt;a+=p.ex;b+=p.ey;[a,b]=this.esq(a,b);let t=p.d>0?h:h+Math.PI,dd=Math.atan2(Math.sin(t-p.h),Math.cos(t-p.h));p.h+=dd*Math.min(1,6*dt);p.x=a;p.y=b;p.f+=p.v*dt*4.4}}
  nivel(p){const d=Math.hypot(p.x-this.x,p.y-this.y)/this.det;return d<7?0:d<24?1:2}
  dibujar(yo,sub){const c=this.cu;c.ini();c.ll=sub?0:LLUVIA.value;if(yo){conSaco(yo);c.poner(yo,yo.z,yo.paso,this.t,0)}if(!sub){for(const p of this.g){const a=alto(p.x,p.y);p.zs=p.zs===undefined?a:p.zs+(a-p.zs)*.3;c.poner(p,p.zs-(p.hun||0)+(p.sk?.112:0),p.sk?0:p.vel??1,this.t,this.nivel(p))}let n=0;if(!this.sinFijos)for(const p of this.fijos){const dx=p.x-this.x,dy=p.y-this.y;if(dx*dx+dy*dy<4900&&n<44&&(p.k*977)%1<(this.asis??1)){c.poner(p,p.z,0,this.t,this.nivel(p));n++}}for(const p of this.extra||[])c.poner(p,p.z,p.vel,this.t,this.nivel(p));for(const p of this.calle||[])c.poner(p,p.z,p.vel,this.t,this.nivel(p))}for(const p of this.sala||[])c.poner(p,p.z,0,this.t,this.nivel(p));if(!sub)for(const p of this.mas||[]){const dx=p.x-this.x,dy=p.y-this.y;if(dx*dx+dy*dy<14400)c.poner(p,p.z,p.vel||0,this.t,this.nivel(p))}c.fin()}
}
