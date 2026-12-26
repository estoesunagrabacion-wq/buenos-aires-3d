// Reserva Ecológica: plantas nativas alrededor del que camina y animales. Los datos salen de src/reserva.py
import * as T from 'three';
import {glb,json,bajar,Muestras,agregarHuella,agregarPoste,tierra,alto,desnivel,VER} from './mundo.js';
const R0=[1600,-1100],LAG=-7.,TAU=Math.PI*2;
//          radio, máximo de copias
const VER_=[[430,1300],[430,900],[430,900],[430,500],[210,900],[190,1600],[0,0],[0,0],[150,900],[170,900],[210,500]];
const manch=(x,y,f,k)=>Math.sin(x*f+k)*Math.cos(y*f*1.13+k*2)+.5*Math.sin((x+y)*f*2.1+k*3),hz=(a,b,c)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v)};
export class Reserva{
  constructor(esc,k,q){this.esc=esc;this.k=k;this.q=q;this.x=1e9;this.y=0;this.listo=false;this.C=new Map()}   // q: () => a quién hay que esquivar
  cerca(x,y){return x>1560-430*this.k&&y>-1250}
  async cargar(){if(this.pide)return;this.pide=true;try{const[P,b,D]=await Promise.all([glb('reserva.glb'),bajar('reserva.bin'),json('reserva.json')]);this.D=D;
    const d=new DataView(b),n=d.byteLength/10|0;
    for(let i=0;i<n;i++){const o=i*10,x=R0[0]+d.getUint16(o,true)/20,y=R0[1]+d.getUint16(o+2,true)/20,t=d.getUint8(o+8),e=[x,y,d.getInt16(o+4,true)/1000,d.getUint8(o+6)/255*TAU,d.getUint8(o+7)/100,t],k=(x>>6)+','+(y>>6);this.C.has(k)?this.C.get(k).push(e):this.C.set(k,[e]);if(t<4)agregarPoste(x,y,t===3?.34:t?.17:.30)}
    for(const h of D.huellas)agregarHuella(h);for(const p of D.postes)agregarPoste(...p);
    this.t=D.tipos.map((n,i)=>VER_[i][1]&&new Muestras(this.esc,P.getObjectByName(n),VER_[i][1],{sombra:i<5||i===8}));this.pas=[6,7].map(i=>new Muestras(this.esc,P.getObjectByName(D.tipos[i]),1500));
    this.fauna(P,D);this.listo=true}catch(e){console.warn('reserva',e);this.pide=false}}
  fauna(P,D){const A=(n,m)=>new Muestras(this.esc,P.getObjectByName(n),m,{sombra:true});this.M={garza:A('b_garza',60),pato:A('b_pato',90),gallareta:A('b_gallareta',60),coipo:A('b_coipo',40),lagarto:A('b_lagarto',40)};this.B=[];const r=(i,j)=>hz(i,j,3.3);
    D.agua.forEach(([x,y],i)=>{const c=i%3?'pato':'gallareta';for(let j=0;j<2+(i%3);j++)this.B.push({c,x:x+r(i,j)*5-2,y:y+r(j,i)*5-2,ox:x,oy:y,g:r(i,j)*TAU,f:r(i,j+9)*9,v:.25+.2*r(i,j+5),e:.85+.3*r(i,j+2)})});
    D.orilla.forEach(([x,y],i)=>this.B.push({c:i%2?'garza':'coipo',x,y,ox:x,oy:y,g:r(i,1)*TAU,f:r(i,2)*9,v:0,e:.85+.3*r(i,3)}));
    D.camino.forEach((l,i)=>{if(i%2||l.length<3)return;const p=l[l.length>>1];this.B.push({c:'lagarto',x:p[0]+r(i,1)*3-1.5,y:p[1]+r(i,2)*3-1.5,ox:p[0],oy:p[1],g:r(i,4)*TAU,f:r(i,5)*9,v:0,e:.8+.5*r(i,6)})})}
  plantas(x,y){this.x=x;this.y=y;const M=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),p=new T.Vector3(),e=new T.Vector3(),k=this.k,pon=(m,a,b,z,g,s)=>m.poner(M.compose(p.set(a,z,-b),q.setFromAxisAngle(up,g),e.set(s,s,s)));this.t.forEach(m=>m&&m.ini());this.pas.forEach(m=>m.ini());
    const R=430*k,L=[];for(let i=x-R>>6;i<=x+R>>6;i++)for(let j=y-R>>6;j<=y+R>>6;j++)for(const c of this.C.get(i+','+j)||[]){const l=VER_[c[5]][0]*k,d=(c[0]-x)**2+(c[1]-y)**2;if(d<l*l)L.push([d,c])}
    L.sort((a,b)=>a[0]-b[0]);for(const[,c]of L)pon(this.t[c[5]],c[0],c[1],c[2],c[3],c[4]);
    // el pasto se arma solo, siempre igual en cada lugar
    const G=58*Math.min(1.15,k),s=k<.75?3.1:2.15;if(x>1640)for(let i=Math.floor((x-G)/s);i<=(x+G)/s;i++)for(let j=Math.floor((y-G)/s);j<=(y+G)/s;j++){const a=(i+hz(i,j,1))*s,b=(j+hz(i,j,2))*s,d=(a-x)**2+(b-y)**2;if(d>G*G||a<1690+(1120-b)*.27)continue;if(tierra(a,b)!=='pasto')continue;const m=manch(a,b,.021,4.1),h=hz(i,j,5);if(h<.10)continue;pon(this.pas[m+h*.8-.4>-.1?0:1],a,b,desnivel(a,b)+VER,h*TAU,(.62+.55*hz(i,j,7))*(d>G*G*.6?.8:1))}
    this.t.forEach(m=>m&&m.fin());this.pas.forEach(m=>m.fin())}
  act(dt,t,x,y,noche){if(!this.cerca(x,y)){if(this.listo&&this.v){this.v=false;[...this.t,...this.pas,...Object.values(this.M)].forEach(m=>{if(m){m.ini();m.fin()}});this.x=1e9}return}
    if(!this.listo){this.cargar();return}this.v=true;if(Math.hypot(x-this.x,y-this.y)>7)this.plantas(x,y);
    const M=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),p=new T.Vector3(),e=new T.Vector3();for(const k in this.M)this.M[k].ini();
    for(const b of this.B){const d=Math.hypot(b.x-x,b.y-y);if(d>230*this.k)continue;let z;const cerca=d<(b.c==='lagarto'?7:b.c==='garza'?12:9);
      if(b.c==='pato'||b.c==='gallareta'){if(cerca&&!b.h){b.h=2.2;b.g=Math.atan2(b.y-y,b.x-x)}b.h=Math.max(0,(b.h||0)-dt);const v=b.v*(b.h>0?6:.6+.6*Math.sin(t*.13+b.f));b.g+=Math.sin(t*.31+b.f)*.35*dt;const l=Math.hypot(b.x-b.ox,b.y-b.oy);if(l>7&&!(b.h>0)){const w=Math.atan2(b.oy-b.y,b.ox-b.x);b.g+=Math.atan2(Math.sin(w-b.g),Math.cos(w-b.g))*Math.min(1,dt*1.2)}const a=b.x+Math.cos(b.g)*v*dt,c=b.y+Math.sin(b.g)*v*dt;if(tierra(a,c)==='agua'){b.x=a;b.y=c}else b.g+=2.2;z=LAG+.015*Math.sin(t*1.7+b.f)}
      else if(b.c==='garza'){if(cerca||b.a>0){b.a=(b.a||0)+dt;if(b.a<.05)b.g=Math.atan2(b.y-y,b.x-x);const v=Math.min(6,b.a*4);b.x+=Math.cos(b.g)*v*dt;b.y+=Math.sin(b.g)*v*dt;b.g+=.25*dt;if(b.a>14){b.a=0;b.x=b.ox;b.y=b.oy}}z=alto(b.ox,b.oy)-1.2+(b.a>0?Math.min(14,b.a*2.2)*Math.min(1,(14-b.a)/3)+.12*Math.sin(b.a*9):0)}
      else{if(cerca&&!(b.h>0)){b.h=1.8;b.g=Math.atan2(b.y-y,b.x-x)+.5*Math.sin(b.f)}if(b.h>0){b.h-=dt;const v=b.c==='lagarto'?4.2:2.2,a=b.x+Math.cos(b.g)*v*dt,c=b.y+Math.sin(b.g)*v*dt;if(tierra(a,c)!=='calle'){b.x=a;b.y=c}}else if(b.c==='coipo'&&Math.sin(t*.4+b.f)>.93)b.g+=dt*.9;const en=tierra(b.x,b.y)==='agua',D=b.c==='coipo';z=en?LAG-.07:alto(b.x,b.y)-(D&&!b.h&&b.x===b.ox?1.2:0)}
      if(noche&&b.c==='lagarto')continue;this.M[b.c].poner(M.compose(p.set(b.x,z,-b.y),q.setFromAxisAngle(up,b.g),e.set(b.e,b.e,b.e)))}
    for(const k in this.M)this.M[k].fin()}
}
