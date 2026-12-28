// La ciudad reacciona: semáforos que cambian, peatones que se asustan o protestan, policía, y taxis y colectivos como pasajero.
import * as T from 'three';
import {APAGON,alto,altoC,choca,sacar,andar,piso,tierra,desnivel} from './mundo.js';
import {matrizAuto,LARGO} from './transito.js';
import {plata,lejos} from './partida.js';
const TAU=Math.PI*2,hip=Math.hypot,ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),lim=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=a=>a[Math.random()*a.length|0],rz=(a,b)=>a+Math.random()*(b-a);
const VERDE=16; // segundos de cada fase, igual que en transito.js
const EMPUJON=['¡Eh! ¿Y el «permiso»?','Mirá por dónde vas.','¡Cuidado, che!','¿Estás apurado?','Hay lugar para los dos, ¿eh?','¡Ojo, maestro!','Disculpame vos a mí, nomás.'],
 BOCINA=['¡Ya te escuché!','¡No es para tanto!','¡La vereda es de los peatones!','¿Qué tocás bocina?','¡Qué susto me diste!'],
 GOLPE=['¡Animal!','¿Dónde te dieron el registro?','¡Me tiraste al piso!','¡Casi me matás!','¡Llamen a la policía!','¡Estás loco!'],
 ROCE=['¡Frená un poco!','¡Por la vereda no!','¡Bajate de la vereda!','¡Casi me pisás!'];

export class Reaccion{
  /** c: escena, J, gente, tr, par, son, modo, prot, sems, $, memo, vestir, cam, auto(), mios(), ir(), apear(), telon(f,texto), botones(), vibrar(), esCarrera() */
  constructor(c){this.c=c;this.t=0;this.nivel=0;this.calor=0;this.perd=0;this.arr=0;this.p=[];this.ag=[];this.tn=0;this.tl=0;this.ts=9;this.va=0;this.act_=c.memo('ba3d-poli')!=='0';this.dichos=[];this.luces(c.sems);this.pintura();
    this.mover=(p,dt)=>this.peaton(p,dt);this.D=[0,1,2].map(()=>{const d=document.createElement('div');d.className='dicho';d.hidden=true;c.$('dichos').append(d);return d})}
  poli(si){this.act_=si;this.c.memo('ba3d-poli',si?'1':'0');if(!si)this.limpiar()}

  // --- Semáforos
  luces(S){this.S=S;const g=new T.CircleGeometry(.108,18),m=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide});this.lu=new T.InstancedMesh(g,m,260);this.lu.count=0;this.lu.frustumCulled=false;this.lu.setColorAt(0,new T.Color(1,1,1));this.c.escena.add(this.lu);this.col=[new T.Color(.0,1.15,.30),new T.Color(1.7,.62,.0),new T.Color(1.5,.012,.004)]}
  /** 0 verde, 1 amarillo, 2 rojo; ns: mano de norte a sur */
  fase(ns){const f=this.c.tr.t%(2*VERDE);return ns?f<VERDE-3?0:f<VERDE?1:2:f<VERDE?2:f<2*VERDE-3?0:1}
  dibLuces(){const{J}=this.c,L=this.lu,M=new T.Matrix4(),q=new T.Quaternion(),U=new T.Vector3(1,1,1),v=new T.Vector3(),UP=new T.Vector3(0,1,0);let n=0;for(const[x,y,z,h,,ns]of this.S){if(n>=258)break;if(Math.abs(x-J.x)>190||Math.abs(y-J.y)>190||(this.apag&&hip(x-this.apag.x,y-this.apag.y)<this.apag.R)||(APAGON.w>.5&&hip(x-APAGON.x,y-APAGON.y)<APAGON.z))continue;const f=this.fase(ns),c=Math.cos(h),s=Math.sin(h);
      // el círculo mira a +z propio; en la ciudad eso es hacia los que vienen
      for(const[a,b]of[[0,2.6],[3.5,4.75]]){v.set(x+c*a-s*.292,z+b+.17+f*.3,-(y+s*a+c*.292));q.setFromAxisAngle(UP,h+Math.PI);L.setMatrixAt(n,M.compose(v,q,U));L.setColorAt(n++,this.col[f])}}
    L.count=n;L.visible=n>0&&!J.sub&&!J.int;L.instanceMatrix.needsUpdate=L.instanceColor.needsUpdate=true}

  // --- Peatones
  dice(p,t,s=2.6){if(p.dq>this.t)return;p.dq=this.t+6;this.dichos=this.dichos.filter(d=>d.p!==p);this.dichos.unshift({p,t,h:this.t+s});this.dichos.length=Math.min(3,this.dichos.length)}
  voz(n,p,v=.7){const F=this.c.gente.cu.J.f[p.fig],m=!p.m;this.c.son.corto(n==='susto'?(m?'susto2':'susto'+(Math.random()*2|0)):'queja'+(m?(Math.random()<.5?0:2):(Math.random()<.5?1:3)),{x:p.x,y:p.y,z:p.z,v,ref:5,r:(F.edad>.65?.9:1)*rz(.92,1.08)})}
  huir(p,h,s,v=4.6){p.re={k:'huye',h,s,v}}
  /** todos los que están cerca salen corriendo de un punto */
  panico(x,y,R,s=3.4){for(const p of this.c.gente.g){const d=hip(p.x-x,p.y-y);if(d<R&&(!p.re||p.re.k==='mira')&&Math.random()<1.15-d/R*.6){this.huir(p,Math.atan2(p.y-y,p.x-x)+rz(-.5,.5),s*rz(.7,1.2),rz(4,5.4));if(Math.random()<.22)this.voz('susto',p,.55)}}}
  andar_(p,dt,h,v){p.h+=ang(h-p.h)*Math.min(1,9*dt);const[x,y]=andar(p.x,p.y,p.x+Math.cos(p.h)*v*dt,p.y+Math.sin(p.h)*v*dt,.3);if(piso(x,y)==='fuera'||hip(x-p.x,y-p.y)<v*dt*.25){p.h+=(p.gi||(p.gi=Math.random()<.5?-1:1))*3.4*dt;if(piso(x,y)==='fuera')return}p.x=x;p.y=y}
  peaton(p,dt){const{J}=this.c,a=this.c.auto(),man=a&&!a.pas&&!a.alas;let r=p.re;
    if(!J.sub&&(!r||r.k!=='cae')){
      if(man){const v=a.v||0,av=Math.abs(v),dx=p.x-a.x,dy=p.y-a.y;if(dx*dx+dy*dy<400){const c=Math.cos(a.h),s=Math.sin(a.h),f=(dx*c+dy*s)*Math.sign(v||1),l=-dx*s+dy*c,W=(a.dos?.35:a.t==='colectivo'?1.25:.92)+.26,H=(a.L||1.8)/2+.22;
          if(Math.abs(f)<H&&Math.abs(l)<W){if(av>2.6){this.tirar(p,a,l);r=p.re}else{p.x+=-s*Math.sign(l||1)*(W-Math.abs(l)+.05);p.y+=c*Math.sign(l||1)*(W-Math.abs(l)+.05);if(!r){r=p.re={k:'mira',s:2.4,br:1};this.dice(p,rnd(ROCE));this.voz('queja',p)}}}
          else if(av>3.4&&f>0&&f<3+av*1.05&&Math.abs(l)<(this.subido?2.5:W+.55)&&(!r||r.k==='mira')&&Math.random()<dt*9){this.huir(p,a.h+(l>=0?1:-1)*rz(1.1,1.75)*Math.sign(v),rz(1.1,1.9),rz(4.4,5.6));if(Math.random()<.45)this.voz('susto',p);if(Math.random()<.4)this.dice(p,rnd(ROCE),2);r=p.re;if(this.subido)this.delito(.05)}}}
      else if(!a&&J.modo==='pie'&&!J.boca&&!r&&Math.abs((p.zs??p.z??J.z)-J.z)<1.5){const dx=p.x-J.x,dy=p.y-J.y,d=hip(dx,dy);if(d<.62&&J.paso>.3&&!(p.qj>this.t)){p.qj=this.t+7;const e=1.1;p.x+=dx/(d||1)*.25;p.y+=dy/(d||1)*.25;r=p.re={k:'mira',s:J.paso>1.2?2.8:1.8,br:J.paso>1.2||Math.random()<.4};this.dice(p,rnd(EMPUJON));this.voz('queja',p,.6)}}}
    if(!r)return false;r.s-=dt;
    if(r.k==='huye'){p.vel=1.5;p.sal=0;p.f+=dt*11;this.andar_(p,dt,r.h,r.v);if(r.s<0)p.re=null}
    else if(r.k==='mira'){p.vel=0;p.h+=ang(Math.atan2(J.y-p.y,J.x-p.x)-p.h)*Math.min(1,7*dt);p.sal=r.br&&r.s>.5?1:0;if(r.s<0){p.re=null;p.sal=0}}
    else{ // en el piso: cae, se queda un rato y se levanta
      r.t+=dt;p.vel=0;if(r.v>.2){const[x,y]=andar(p.x,p.y,p.x+Math.cos(r.d)*r.v*dt,p.y+Math.sin(r.d)*r.v*dt,.3);if(piso(x,y)!=='fuera'){p.x=x;p.y=y}r.v*=Math.max(0,1-4*dt)}
      p.cae=r.t<.3?r.t/.3:r.s>.8?1:Math.max(0,r.s/.8);if(r.s<0){p.cae=0;const d=hip(p.x-J.x,p.y-J.y);if(d<18){p.re={k:'mira',s:3,br:1};p.dq=0;this.dice(p,rnd(GOLPE),3.2);this.voz('queja',p,.9)}else p.re=null}}
    p.x=isFinite(p.x)?p.x:J.x+30;return true}
  tirar(p,a,l){const v=Math.abs(a.v);p.sal=0;p.re={k:'cae',s:rz(3,4.4),t:0,v:Math.min(9,v*.62),d:a.h+(a.v<0?Math.PI:0)+Math.sign(l)*.35};this.c.son.corto('golpecuerpo',{v:Math.min(1,.35+v/16),x:p.x,y:p.y});this.voz('susto',p,.9);if(!a.dos)a.v*=.9;else a.v*=.4;this.c.vibrar(.6,.4,200);this.panico(p.x,p.y,15);this.delito(this.nivel?.5:v>8?1:.55,true)}
  /** bocina del jugador: los de adelante saltan y algunos contestan */
  bocinazo(a){if(this.c.modo.juega||!a||this.tb>this.t)return;this.tb=this.t+1;let n=0;for(const p of this.c.gente.g){const dx=p.x-a.x,dy=p.y-a.y,d=hip(dx,dy);if(d>13||p.re||(dx*Math.cos(a.h)+dy*Math.sin(a.h))<-1)continue;if(d<7&&Math.random()<.4)this.huir(p,Math.atan2(dy,dx),rz(.7,1.2),4);else if(Math.random()<.5){p.re={k:'mira',s:rz(1.4,2.4),br:Math.random()<.5};if(n++<1){this.dice(p,rnd(BOCINA));this.voz('queja',p,.6)}}}}

  // --- Policía
  get hay(){return this.act_&&!this.c.modo.juega&&!this.c.par.e?.libre}
  /** n: gravedad; grave: cuenta aunque no haya ningún patrullero cerca */
  delito(n,grave){if(!this.hay)return;const{J}=this.c,ve=this.nivel>0||this.c.tr.a.some(q=>q.t==='patrullero'&&hip(q.x-J.x,q.y-J.y)<60);if(!ve&&!grave)n*=.25;this.calor=Math.min(3.4,this.calor+n);const N=Math.min(3,Math.floor(this.calor+.001));if(N>this.nivel){const de0=!this.nivel;this.nivel=N;this.perd=0;this.c.son.corto('silbato',{v:.6});this.c.vibrar(.4,.6,300);if(de0)this.vio=0;if(de0)this.c.par.nota('Te busca la policía','Perdela de vista un rato, metete en el subte o frená y pagá la multa.',7);this.tn=de0?1.5:0}}
  /** quedarse con un auto ajeno */
  robo(q){if(q.t==='patrullero')this.delito(1.1,true);else this.delito(this.c.tr.a.some(a=>a.t==='patrullero'&&hip(a.x-q.x,a.y-q.y)<35)?1.02:.2)}
  limpiar(){this.nivel=0;this.calor=0;this.perd=this.arr=0;for(const q of this.p)if(hip(q.x-this.c.J.x,q.y-this.c.J.y)<240)this.devolver(q);this.p.length=0;this.ag.length=0;this.marca()}
  /** el patrullero vuelve al tránsito común */
  devolver(q){const{tr,par}=this.c,u=par.guia.cerca(q.x,q.y,q.h);if(!u||u.d>7)return;const e=u.e;Object.assign(q,{e,c:0,s:u.s,v:0,vm:9,quieto:0,b:null,sirena:0});tr.sig(q);tr.a.push(q)}
  ve(x,y,M=48){const{J}=this.c;if(J.sub||J.gal||J.mir)return false;const dx=J.x-x,dy=J.y-y,d=hip(dx,dy);if(d>M)return false;if(J.modo==='volar'||this.c.auto()?.alas)return J.z<14;for(let i=2;i<d-1;i+=2.4)if(choca(x+dx*i/d,y+dy*i/d,0,true))return false;return true}
  sumar(){const{J,tr}=this.c;let q=null,m=150;tr.a.forEach(a=>{if(a.t==='patrullero'){const d=hip(a.x-J.x,a.y-J.y);if(d<m){m=d;q=a}}});if(q)tr.a.splice(tr.a.indexOf(q),1);else{const au=this.c.auto(),ce=tr.e.filter(e=>e.l>=20&&hip(e.p[0][0]-J.x,e.p[0][1]-J.y)<230),ad=Math.abs(au?.v||0)>7;for(let i=0;i<90&&!q&&ce.length;i++){const e=rnd(ce),[x,y,h]=tr.en(e,0,e.l*Math.random()),d=hip(x-J.x,y-J.y);if(ad&&i<55&&(x-J.x)*Math.cos(au.h)+(y-J.y)*Math.sin(au.h)<30)continue;if(d<(ad?95:75)||d>175||tr.a.some(a=>hip(a.x-x,a.y-y)<8)||this.p.some(a=>hip(a.x-x,a.y-y)<14))continue;q={t:'patrullero',L:LARGO.patrullero,x,y,h,v:8}}}
    if(q){Object.assign(q,{b:null,sirena:1,tr:0,R:null,atas:0,re:0,ofi:null});this.p.push(q)}}
  patrulla(q,dt){const{J,par}=this.c,a=this.c.auto(),dx=J.x-q.x,dy=J.y-q.y,d=hip(dx,dy),pv=Math.abs(a?.v||0);
    if((q.tr-=dt)<0){q.tr=.45+Math.random()*.2;q.ve=this.ve(q.x,q.y);if(!(q.ve&&d<42)&&(!q.R||(q.tR=(q.tR||0)-1)<0)){const r=par.guia.ruta(par.guia.cerca(q.x,q.y,q.h),par.guia.cerca(J.x,J.y),false);q.R=r?densa(r.p):null;q.k=0;q.tR=3}}
    let tx=J.x,ty=J.y,vm=14+this.nivel*3.4,para=0;
    if(q.ve&&d<42){const k=Math.min(1.1,d/22);if(a){tx+=Math.cos(a.h)*(a.v||0)*k;ty+=Math.sin(a.h)*(a.v||0)*k}para=a&&pv>3?0:a?6.4:9;vm=Math.min(vm,a&&pv>3?vm:Math.max(0,(d-para)*.85));q.R=null}
    else if(q.R){let b=1e9,k=q.k;for(let j=q.k;j<Math.min(q.R.length,q.k+12);j++){const e=hip(q.R[j][0]-q.x,q.R[j][1]-q.y);if(e<b){b=e;k=j}}q.k=k;const j=Math.min(q.R.length-1,k+3+(q.v*.16|0));[tx,ty]=q.R[j];if(k>=q.R.length-2)q.tR=-1}
    let e=ang(Math.atan2(ty-q.y,tx-q.x)-q.h);
    // esquiva lo que tenga adelante
    const c=Math.cos(q.h),s=Math.sin(q.h);for(const L of[this.c.tr.a,this.p])for(const o of L){if(o===q)continue;const ox=o.x-q.x,oy=o.y-q.y,f=ox*c+oy*s;if(f<1||f>13)continue;const l=-ox*s+oy*c;if(Math.abs(l)<2.1){e-=(l>=0?1:-1)*.42*(1-f/16);vm=Math.min(vm,7+f*.5);if(o.s!==undefined&&!o.b)o.v=Math.max(0,o.v-dt*2)}}
    vm*=lim(1.15-Math.abs(e)*.75,.3,1);if(q.re>0){q.re-=dt;q.v+=(-4-q.v)*Math.min(1,3*dt);e=-e}else q.v+=lim(vm-q.v,-11*dt,6.5*dt);
    const gi=.66/(1+Math.abs(q.v)*.045);q.dir=(q.dir||0)+(lim(e*1.7,-1,1)-(q.dir||0))*Math.min(1,8*dt);q.h+=Math.tan(q.dir*gi)*q.v/(q.L*.6)*dt;let x=q.x+Math.cos(q.h)*q.v*dt,y=q.y+Math.sin(q.h)*q.v*dt,g=0;
    for(const k of[-1.3,0,1.3]){const cx=x+Math.cos(q.h)*k,cy=y+Math.sin(q.h)*k,[sx,sy,t]=sacar(cx,cy,.86);if(t){x+=sx-cx;y+=sy-cy;g=Math.max(g,Math.abs((sx-cx)*Math.cos(q.h)+(sy-cy)*Math.sin(q.h)))}}
    for(const L of[this.c.tr.a,this.p,a?[a]:[]])for(const o of L){if(o===q||o.alas)continue;const ox=x-o.x,oy=y-o.y,R=(q.L+(o.L||1.8))/2;if(ox*ox+oy*oy>R*R)continue;for(const i of[-1.3,0,1.3])for(const j of[-1,0,1]){const ax=x+Math.cos(q.h)*i,ay=y+Math.sin(q.h)*i,h=(o.L||1.8)/2-.9,bx=o.x+Math.cos(o.h)*h*j,by=o.y+Math.sin(o.h)*h*j,ex=ax-bx,ey=ay-by,l=hip(ex,ey)||1e-6;if(l<1.78){x+=ex/l*(1.78-l);y+=ey/l*(1.78-l);g=Math.max(g,.05);if(o===a&&q.v>5){a.v*=1-dt*3}}}}
    if(g>.03)q.v*=1-Math.min(.9,g*3);if(piso(x,y)!=='fuera'){q.x=x;q.y=y}else q.v=0;
    if(Math.abs(q.v)<1&&d>para+4)q.atas+=dt;else q.atas=Math.max(0,q.atas-dt*2);if(q.atas>1.3&&q.re<=0){q.re=1.1;q.nat=(q.nat||0)+1;q.atas=0}if((q.nat>3&&d>30&&!q.ve)||d>210){q.fuera=1}if(d<30||q.v>6)q.nat=0;
    // un agente baja cuando el jugador está a pie
    if(!a&&J.modo==='pie'&&!J.sub&&!J.boca&&q.ve&&d<24&&q.v<2.5&&!q.ofi){const sd=1.7,o={...this.c.vestir(true),...UNIFORME(this),x:q.x-Math.sin(q.h)*sd,y:q.y+Math.cos(q.h)*sd,h:q.h,q,vel:0,poli:1};o.z=alto(o.x,o.y);q.ofi=o;this.ag.push(o);this.c.son.corto('puerta',{x:q.x,y:q.y,v:.8});if(this.ag.length===1)this.dice(o,rnd(['¡Alto, policía!','¡Quedate quieto ahí!']),2.4)}}
  agente(o,dt){const{J}=this.c,a=this.c.auto(),dx=J.x-o.x,dy=J.y-o.y,d=hip(dx,dy);o.tv=(o.tv||0)-dt;if(o.tv<0){o.tv=.4;o.ve=this.ve(o.x,o.y,60)}
    if((a&&d>9)||J.sub||d>70||(!o.ve&&(o.per=(o.per||0)+dt)>6)){o.q.ofi=null;return false}if(o.ve)o.per=0;
    const v=d<1.0?0:5.9+this.nivel*.32;o.vel=v?1.5:0;o.f+=dt*11*(v?1:0);if(v)this.andar_(o,dt,Math.atan2(dy,dx),v);else o.h+=ang(Math.atan2(dy,dx)-o.h)*Math.min(1,8*dt);o.z+=(alto(o.x,o.y)-o.z)*Math.min(1,12*dt);return true}
  async detener(){const{par,J,son}=this.c,N=this.nivel;this.preso=true;const d=par.d,multa=Math.min(d.plata,Math.round((1200*N+d.plata*.06*N)/50)*50);par.dejar();son.corto('derrota',{v:.5});this.limpiar();
    await this.c.telon(async()=>{this.c.demora();await this.c.ir(...rnd(SALIDAS))},'Una hora en la comisaría');d.plata-=multa;par.pintar();par.guardar();par.nota('Te demoraron',multa?`Te soltaron con una multa de ${plata(multa)}.`:'No tenías un peso, así que te soltaron con un reto.',8);this.preso=false}
  marca(){const c=this.c.$('busca');c.hidden=!this.nivel;if(!this.nivel)return;const ti=this.perd>1.5&&Math.floor(this.t*3)%2;const s=[1,2,3].map(i=>i<=this.nivel?'★':'☆').join('');const x=this.arr>.12?'Te están deteniendo':this.perd>1.5?'Te perdieron de vista':'';const k=s+x+ti;if(k===this.km)return;this.km=k;c.firstChild.textContent=s;c.firstChild.style.opacity=ti?.35:1;c.lastChild.textContent=x}
  policia(dt){if(!this.hay){if(this.nivel||this.p.length)this.limpiar();return}const{J,son}=this.c,a=this.c.auto();if(this.preso)return;
    if(!this.nivel){this.calor=Math.max(0,this.calor-dt*.03);return}
    this.p=this.p.filter(q=>!q.fuera);if(this.p.length<[0,1,2,4][this.nivel]&&!J.sub&&(this.tn-=dt)<0){this.tn=2.6;this.sumar()}
    for(const q of this.p)this.patrulla(q,dt);this.ag=this.ag.filter(o=>this.agente(o,dt));if(this.nivel===0)return;
    const visto=this.p.some(q=>q.ve)||this.ag.some(o=>o.ve);this.perd=visto?0:this.perd+dt;if(visto)this.vio=1;if(this.perd>(J.sub||J.gal?6:9)+this.nivel*3+(this.vio?0:12)){this.limpiar();this.c.par.nota('Los perdiste','La policía dejó de buscarte.',4);son.corto('cristal',{v:.3});return}
    // detenerlo lleva un momento: se puede zafar
    const cerca=this.ag.some(o=>hip(o.x-J.x,o.y-J.y)<(a?2.8:1.25)),trab=a&&!a.alas&&Math.abs(a.v)<1.6&&this.p.some(q=>hip(q.x-a.x,q.y-a.y)<7.6);this.arr=lim(this.arr+(cerca?dt/1.05:trab?dt/2.6:-dt*1.5),0,1);if(this.arr>=1){this.detener();return}
    if((this.ts-=dt)<0){let m=1e9,q=null;for(const u of this.p){const d=hip(u.x-J.x,u.y-J.y);if(d<m){m=d;q=u}}if(q&&m<220){son.corto('sirena',{x:q.x,y:q.y,ref:14,v:.55});this.ts=2.36}else this.ts=.5}}

  // --- Pintura y luces de los patrulleros
  pintura(){const{prot,escena}=this.c,src=prot.getObjectByName('v_auto'),P=[],U=[],A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),n=new T.Vector3(),e=new T.Vector3();src.updateMatrixWorld(true);src.traverse(o=>{if(!o.isMesh||o.material.name!=='chapa')return;const g=o.geometry,p=g.attributes.position,I=g.index;for(let i=0;i<I.count;i+=3){[A,B,C].forEach((v,k)=>v.fromBufferAttribute(p,I.getX(i+k)).applyMatrix4(o.matrixWorld));n.subVectors(B,A).cross(e.subVectors(C,A)).normalize();if(Math.abs(n.z)<.62)continue;const m=(A.z+B.z+C.z)/3;if(Math.abs(m)<.6||Math.sign(n.z)!==Math.sign(m))continue;for(const v of[A,B,C]){P.push(v.x,v.y,v.z+Math.sign(m)*.007);U.push(m>0?(v.x+2.2)/4.4:(2.2-v.x)/4.4,(v.y-.25)/.8)}}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();
    const cv=document.createElement('canvas');cv.width=1024;cv.height=186;const k=cv.getContext('2d');k.clearRect(0,0,1024,186);k.fillStyle='#12357c';k.fillRect(0,56,1024,58);k.fillStyle='#2f9bd6';k.fillRect(0,118,1024,9);k.fillStyle='#fff';k.font='800 46px Archivo,sans-serif';k.textAlign='center';k.textBaseline='middle';k.letterSpacing='5px';k.fillText('POLICÍA',500,87);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
    const I=(g,m,n=10)=>{const q=new T.InstancedMesh(g,m,n);q.count=0;q.frustumCulled=false;escena.add(q);return q};this.fr=I(g,new T.MeshStandardMaterial({map:tx,alphaTest:.5,roughness:.35,metalness:.1}));
    const ba=new T.BoxGeometry(.3,.05,1.16).translate(-.12,1.475,0);this.ba=I(ba,new T.MeshStandardMaterial({color:0x15181d,roughness:.5}));this.ba.castShadow=true;
    const la=new T.BoxGeometry(.24,.085,.5).translate(-.12,1.54,0);this.az=I(la,new T.MeshStandardMaterial({color:0x0c2f9a,roughness:.2,transparent:true,opacity:.92}),20);this.br=I(la.clone().scale(1,1,1),new T.MeshBasicMaterial({color:0xffffff}),20);this.br.setColorAt(0,new T.Color(1,1,1));this.AZ=new T.Color(.35,1.1,5.2);this.ld=new T.Matrix4()}
  dibPoli(){const L=[...this.p,...this.c.tr.a.filter(q=>q.t==='patrullero'),...this.c.mios().filter(q=>q.t==='patrullero')].slice(0,10);let n=0,k=0,b=0;for(const q of L){const M=matrizAuto(q.x,q.y,q.h,q.L);this.fr.setMatrixAt(n,M);this.ba.setMatrixAt(n++,M);for(const z of[-.31,.31]){this.ld.makeTranslation(0,0,z).premultiply(M);const on=q.sirena&&(((this.t*5.2+(z>0?.5:0))%1)<.5)&&((this.t*15.6%1)<.7);if(on){this.br.setMatrixAt(b,this.ld);this.br.setColorAt(b++,this.AZ)}else this.az.setMatrixAt(k++,this.ld)}}
    for(const[m,c]of[[this.fr,n],[this.ba,n],[this.az,k],[this.br,b]]){m.count=c;m.visible=c>0&&!this.c.J.sub&&!this.c.J.int;m.instanceMatrix.needsUpdate=true}this.br.instanceColor.needsUpdate=true}

  // --- Taxi y colectivo como pasajero
  puedeViajar(q){return q&&!this.c.modo.juega&&(q.t==='taxi'||q.t==='colectivo')&&!q.quieta&&this.c.tr.a.includes(q)&&this.c.par.e?.k!=='taxi'}
  subir(q){const{par,son}=this.c;q.pas=1;q.frena=q.t==='taxi'?1:0;q.plan=null;q.meta=null;q.fuera=0;q.des=false;this.via={q,t:0};son.corto('puerta',{v:.6});if(this.nivel)this.perd+=2;if(q.t==='taxi')par.nota('¿Adónde vamos?','Elegí el lugar en el mapa.',5);else{const n=700;if(par.d.plata>=n){par.d.plata-=n;par.pintar();son.corto('moneda',{v:.5});par.nota('Subiste al colectivo',`Pagaste ${plata(n)}. Bajate donde quieras.`,5)}else par.nota('Subiste al colectivo','No te alcanzaba el boleto, pero el chofer te dejó pasar.',5)}}
  tarifa(l){return Math.round((900+l*1.05)/50)*50}
  destino(x,y){const{par,tr}=this.c,q=this.via?.q;if(!q||q.t!=='taxi')return false;const g=par.guia,A=q.b?{e:q.f,s:q.f.ini}:{e:q.e,s:q.s},L=g.varias(x,y,70);let m=null;for(const B of L){const r=g.ruta(A,B,true);if(r?.e&&(!m||r.l<m.r.l))m={r,B}}if(!m){par.nota('Ahí no llego','Elegí otro lugar en el mapa.',4);return true}
    q.plan=m.r.e.slice(1);q.meta={e:m.B.e,s:lim(m.B.s,Math.min(9,m.B.e.l*.5),Math.max(m.B.e.fin-2,m.B.e.l*.5)),x,y};q.lar=m.r.l;q.frena=0;q.pide=0;q.vm=13;q.quieto=0;if(!q.b&&q.s<(q.e.fin??1e9)-1)tr.sig(q);par.via={p:m.r.p};this.via.t=0;let n='';let w=90;for(const l of this.c.lugares){const d=hip(l.x-x,l.y-y);if(d<w){w=d;n=l.n}}this.via.n=n||m.B.e.n||'destino';par.nota('Dale, subí',`${n?n+', a ':'A '}${lejos(q.lar)}. Sale ${plata(this.tarifa(q.lar))}.`,5);return true}
  cobra(){const{par,son}=this.c,q=this.via.q,n=this.tarifa(q.lar),d=par.d;const p=Math.min(n,d.plata);d.plata-=p;par.pintar();par.guardar();son.corto('moneda',{v:.6});par.nota('Llegamos',p<n?p?`Eran ${plata(n)} y te alcanzó para ${plata(p)}. El tachero te lo dejó pasar.`:`Eran ${plata(n)} y no tenías un peso. El tachero te lo dejó pasar.`:`Pagaste ${plata(n)}.`,6)}
  /** termina el viaje y deja al pasajero en la vereda */
  bajar(){const q=this.via?.q;if(!q)return;q.pas=0;q.frena=0;q.plan=null;q.meta=null;q.pide=0;q.vm=q.t==='taxi'?9:8;q.quieto=0;this.via=null;this.c.par.via=null;this.c.son.corto('puerta',{v:.5})}
  async yaLlegar(){const v=this.via,q=v?.q;if(!q?.meta||v.ya)return;v.ya=1;const m=q.meta;this.cobra();await this.c.telon(async()=>{this.c.apear();this.bajar();const[x,y]=this.c.par.guia.punto(m,true);await this.c.ir(x+(m.x-x)*.3,y+(m.y-y)*.3,m.x,m.y,2)},'En viaje')}
  viaje(dt){const v=this.via,q=v?.q;if(!q)return;v.t+=dt;if(q.meta){if(q.e===q.meta.e&&!q.b&&Math.abs(q.s-q.meta.s)<4.5&&q.v<.6){this.cobra();q.pide=1}}
    if(q.pide&&q.v<.7){this.c.apearViaje();return}
    if((v.td=(v.td||0)-dt)<0){v.td=.5;const n=(q.f||q.e).n;v.txt=q.t==='colectivo'?(n?`Colectivo por ${n}`:'Colectivo'):q.meta?`Taxi a ${v.n}`:'Taxi'}}
  aviso(){const q=this.via?.q;if(!q)return null;if(q.pide)return['Ya para',''];if(q.t==='taxi'&&!q.meta)return['Bajar','Elegir destino'];return[q.t==='taxi'?'Pedir que pare':'Pedir la parada',q.meta&&!this.c.par.e?'Llegar ya':'']}
  segunda(){const q=this.via?.q;if(!q)return;if(q.t==='taxi'&&!q.meta)this.c.verMapa();else if(q.meta&&!this.c.par.e)this.yaLlegar()}

  // --- Cada cuadro
  act(dt){this.t+=dt;const{J,gente:G,modo,tr}=this.c,a=this.c.auto(),nor=!modo.juega;if(nor){if(!G.mover)G.mover=this.mover}else if(G.mover===this.mover)G.mover=null;
    const m=a&&!a.pas&&!a.alas;this.subido=m&&!a.dos&&tierra(a.x,a.y)!=='calle';
    if(nor&&m){const v=Math.abs(a.v||0),ca=this.va-v;this.va=v;if(ca>4.2&&!a.dos){this.panico(a.x,a.y,10,2.2);const po=[...tr.a,...this.p].find(q=>q.t==='patrullero'&&hip(q.x-a.x,q.y-a.y)<6.4);this.delito(po?1.05:.3,!!po)}
      // cruzar en rojo delante de un patrullero
      if(!a.dos&&!this.c.esCarrera()&&(this.tz=(this.tz||0)-dt)<0){this.tz=.12;let u=null;for(const e of tr.e){if(!tr.n[e.b][2]||e.l<26)continue;const[ex,ey]=e.p.at(-1);if(Math.abs(ex-a.x)>30||Math.abs(ey-a.y)>30)continue;const c=Math.cos(e.hf),s=Math.sin(e.hf),dx=a.x-ex,dy=a.y-ey,f=dx*c+dy*s,l=-dx*s+dy*c;if(f>-10&&f<-2&&Math.abs(l)<Math.max(4,...e.c.map(q=>Math.abs(q)+2.2))&&Math.cos(a.h-e.hf)>.8){u=e;break}}if(u&&this.ce!==u&&v>5&&tr.rojo(u)&&this.fase(Math.abs(Math.sin(u.hf))>.707?1:0)===2&&tr.a.some(q=>q.t==='patrullero'&&hip(q.x-a.x,q.y-a.y)<45)){this.delito(1.02,true)}this.ce=u}}
    else this.va=Math.abs(a?.v||0);
    this.policia(dt);this.viaje(dt);if((this.tl-=dt)<0){this.tl=.12;this.dibLuces()}this.marca()}
  /** los que hay que esquivar en la calle */
  get calle(){return this.p}
  dibujar(){this.dibPoli();const{cam,J}=this.c,v=V;this.dichos=this.dichos.filter(d=>d.h>this.t);this.D.forEach((e,i)=>{const d=this.dichos[i];if(!d||J.sub||J.int){if(!e.hidden)e.hidden=true;return}const p=d.p;v.set(p.x,(p.zs??p.z??0)+(p.cae>.4?.7:1.98*(p.k||1)),-p.y);const w=v.distanceTo(cam.position);v.project(cam);if(v.z>1||w>22||Math.abs(v.x)>1.05||Math.abs(v.y)>1.05){e.hidden=true;return}if(e.textContent!==d.t)e.textContent=d.t;e.hidden=false;e.style.transform=`translate(-50%,-100%) translate(${((v.x+1)/2*innerWidth).toFixed(1)}px,${((1-v.y)/2*innerHeight).toFixed(1)}px)`})}
}
const V=new T.Vector3();
/** esquinas donde lo dejan al salir: lugares conocidos, para no perderse */
const SALIDAS=[[-344,-79,-300,-79],[752,28,865,32],[888,26,865,32],[-905,-104,-1015,-124],[-2,455,-2,553]];
/** ropa azul para los agentes: figuras de prendas lisas */
const AZUL=new T.Color('#1a2748').multiplyScalar(2),NEG=new T.Color('#5a5e6a');
let FIG=null;const UNIFORME=r=>{const F=r.c.gente.cu.J.f;FIG||=F.map((f,i)=>[f,i]).filter(([f])=>f.lisa&&!/m2/.test(f.n)).map(q=>q[1]);const i=FIG.length?rnd(FIG):0;return{fig:i,m:F[i].m,ropa:AZUL,pant:NEG,ag:9,f:0,par:null}};
const densa=p=>{const o=[p[0]];for(let i=1;i<p.length;i++){const d=hip(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]),n=Math.max(1,Math.ceil(d/3));for(let j=1;j<=n;j++)o.push([p[i-1][0]+(p[i][0]-p[i-1][0])*j/n,p[i-1][1]+(p[i][1]-p[i-1][1])*j/n])}return o};
