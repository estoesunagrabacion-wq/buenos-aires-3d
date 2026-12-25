// Modo extraterrestres: lo que guardan los cristales y las carreras de navecitas. Historia y diseños propios.
import * as T from 'three';
import {alto,techo,sacar,libreCerca} from './mundo.js';
import {navecita} from './vehiculos.js';
import {vestir} from './transito.js';
const TAU=Math.PI*2,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),gir=a=>Math.atan2(Math.sin(a),Math.cos(a)),hip=Math.hypot,reloj=(s,d)=>{s=Math.max(0,s);const m=Math.floor(s/60),r=s-m*60;return d?`${m}:${r.toFixed(1).replace('.',',').padStart(4,'0')}`:`${m}:${String(Math.floor(r)).padStart(2,'0')}`},lejos=d=>d<950?Math.round(d/10)*10+' m':(d/1000).toFixed(1).replace('.',',')+' km';
export const INICIO='Perdón por el susto. Soy Ulma, y esta es una nave de archivistas: vamos de mundo en mundo guardando sonidos. Al bajar se nos cayeron ocho cristales. En cada uno hay algo que ya no suena en ningún otro lado. ¿Nos ayudás a encontrarlos?';
/** lo que se cuenta con cada cristal, en orden */
export const FRAGMENTOS=[
  ['La lluvia de Ombra','Ombra se quedó sin nubes hace nueve siglos. Este cristal guarda la última tarde de lluvia. Llueve bajito, sobre algo que podría ser una chapa.'],
  ['La risa de Tirsi','En Tirsi la gente se reía para adentro. Tardamos cuarenta años en grabar una risa, y al que se rio le dio vergüenza.'],
  ['Una canción de cuna','Es de un idioma con tres palabras. Una quiere decir «agua», otra «vení» y la tercera la usaban para todo lo demás.'],
  ['Un cristal rayado','Tendría que oírse un mar. Se oye el mar y, encima, una frenada y alguien que grita: «¡Dale, maestro!». Eso no es nuestro.'],
  ['Dos que discuten','Los revisamos a todos: desde que cayeron, graban solos. En este quedaron un bandoneón, una paloma y dos personas que discuten quién paró el taxi primero.'],
  ['Una orden que no se cumplió','Mi segunda quiso borrar lo nuevo para limpiar lo viejo. Le pedí que antes lo escuchara entero. Hace una hora que está encerrada en la cabina, con la luz apagada.'],
  ['El más chico','Este es mío. Está mi madre, llamándome a comer. No lo escuchaba desde que salimos de casa. Gracias por traerlo.'],
  ['El último','Acá también quedó algo: pasos, un colectivo que arranca y la voz de alguien que pregunta si falta mucho. Lo vamos a guardar tal como está.']];
export const FINAL='Los ocho cristales están en su lugar. En el archivo, entre un planeta de arena y otro de hielo, ahora hay una ciudad con palomas, bocinas y gente que pregunta si falta mucho.';
/** circuitos: puntos [x,y,altura]. calle: vuela entre los edificios; si no, pasa por arriba de los techos */
const CIRCUITOS=[
  {id:'cupulas',n:'De cúpula en cúpula',d:'Del Congreso a la Casa Rosada, por arriba de los techos.',p:[[-1015,-60,60],[-977,-20,62],[-720,-70,40],[-471,-104,60],[-386,-93,60],[-200,-30,40],[-102,-87,45],[121,-120,40],[306,23,40],[450,-60,40],[657,51,60],[727,-12,45],[880,60,30],[1010,58,34]]},
  {id:'eslalon',n:'Eslalon de la 9 de Julio',d:'Ida y vuelta por la avenida, con el Obelisco en el medio.',calle:1,p:[[0,-320,14],[30,-225,12],[-34,-130,16],[34,-35,12],[-34,60,18],[34,155,12],[-34,250,16],[24,345,12],[-34,450,20],[-66,554,30],[-38,655,40],[14,695,42],[58,650,36],[66,554,28],[36,455,18],[-28,345,12],[34,250,16],[-34,155,12],[34,60,12],[0,-60,14]]},
  {id:'diques',n:'A ras del agua',d:'Los cuatro diques de punta a punta. Los puentes se saltan.',calle:1,p:[[1530,-600,0],[1545,-440,0],[1500,-300,2],[1530,-160,0],[1500,-40,3],[1475,76,14],[1505,190,0],[1470,300,1],[1490,400,6],[1450,520,0],[1490,650,1],[1455,780,3],[1480,900,0],[1460,1010,6]]},
  {id:'canon',n:'El cañón',d:'Diagonal Norte, una vuelta al Obelisco y Corrientes hasta el Luna Park, entre los edificios.',calle:1,p:[[735,86,16],[659,133,14],[551,201,15],[466,255,14],[378,312,16],[301,361,14],[221,413,16],[115,475,15],[45,502,17],[-28,500,20],[-68,545,22],[-60,602,24],[-8,640,24],[48,622,20],[74,578,17],[125,564,15],[195,569,14],[323,579,16],[445,587,14],[574,597,16],[711,607,14],[838,615,16],[962,625,14],[1064,633,16],[1140,642,18]]}];
const RITMO=[44,36,27],MEDALLA=['oro','plata','bronce'],RA=7.5;

export class Visita{
  constructor(modo){this.o=modo;this.c=modo.c;this.on=false;this.v=new T.Vector3()}
  get J(){return this.c.J}
  get d(){return this.c.partida().d}
  iniciar(){const J=this.J;this.on=true;this.g=new T.Group();this.o.g.add(this.g);this.e=null;this.li=[];this.t=0;this.aro=new T.TorusGeometry(RA,.34,10,48);
    // la capitana espera cerca
    const h=this.c.gui();let[x,y]=libreCerca(...sacar(J.x+Math.cos(h)*4.6,J.y+Math.sin(h)*4.6,.5));const p={...vestir(true),x,y,z:alto(x,y),h:Math.atan2(J.y-y,J.x-x),f:2,pose:'parado',par:null};this.o.marciano(p);p.k=1.16;p.ropa=new T.Color(.46,.16,.95);p.pant=new T.Color(.30,.10,.62);p.sal=1;p.hs=0;this.cap=p;this.c.gente.fijos.unshift(p);
    this.c.nota('Capitana Ulma',INICIO,17,'cristal')}
  parar(){if(!this.on)return;this.on=false;this.dejar();const F=this.c.gente.fijos,i=F.indexOf(this.cap);if(i>=0)F.splice(i,1);this.cap=null}
  /** al levantar un cristal, la capitana cuenta qué hay adentro */
  toma(k){const i=this.li.length;if(i>=FRAGMENTOS.length)return;const[t,x]=FRAGMENTOS[i],f={t,x,n:k.n};this.li.push(f);this.c.nota(f.t,f.x,15,'cristal')}

  // --- Carreras
  /** aros a distancia pareja sobre una curva suave, levantados si un techo los tapa */
  trazar(C){const c=new T.CatmullRomCurve3(C.p.map(([x,y,z])=>new T.Vector3(x,C.calle?alto(x,y)*(C.id==='diques'?0:1)+z:z,-y)),false,'centripetal'),l=c.getLength(),n=Math.max(8,Math.round(l/(C.id==='eslalon'?66:C.id==='canon'?76:95))),K=[];for(let i=0;i<=n;i++){const p=c.getPointAt(i/n),t=c.getTangentAt(i/n);let m=0;const r=C.calle?4:10;for(let a=-r;a<=r;a+=2)for(let b=-r;b<=r;b+=2)m=Math.max(m,techo(p.x+a,-p.z+b));if(!C.calle||m>p.y-3)p.y=Math.max(p.y,m+(C.calle?4:7));K.push({x:p.x,y:-p.z,z:p.y,t})}
    // sin saltos bruscos: la altura sube y baja de a poco
    for(let v=0;v<14;v++)for(let i=0;i<K.length;i++)for(const j of[i-1,i+1])if(K[j]){const d=hip(K[i].x-K[j].x,K[i].y-K[j].y)*.42;if(K[j].z<K[i].z-d)K[j].z=K[i].z-d}
    let L=0;for(let i=0;i<K.length;i++){const a=K[Math.max(0,i-1)],b=K[Math.min(K.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,q=hip(dx,dy,dz)||1;K[i].d=[dx/q,dy/q,dz/q];if(i)L+=hip(K[i].x-a.x,K[i].y-a.y,K[i].z-a.z)}return{K,l:L}}
  async largar(id){const c=this.c,C=CIRCUITOS.find(q=>q.id===id),J=this.J;if(J.sub||J.boca){c.nota('Salí a la calle','Desde el subte no se puede volar.',5);return}this.dejar();c.$('juego').hidden=true;const{K,l}=this.trazar(C),s=K[0],h=Math.atan2(s.d[1],s.d[0]),x=s.x-Math.cos(h)*26,y=s.y-Math.sin(h)*26;
    await c.telon(()=>c.darNave(x,y,s.z,h),C.n);const g=new T.Group(),m=[[.5,2.6,2.2],[.25,.75,1.3],[2.4,1.5,.35]].map(q=>new T.MeshBasicMaterial({color:new T.Color(...q),transparent:true,opacity:.95}));for(const[i,k]of K.entries()){const a=new T.Mesh(this.aro,m[1]);a.position.set(k.x,k.z,-k.y);a.quaternion.setFromUnitVectors(this.v.set(0,0,1),new T.Vector3(k.d[0],k.d[2],-k.d[1]));g.add(a);k.a=a}this.g.add(g);
    const e=this.e={C,K:K,l,i:0,s:0,q:3.6,f:'cuenta',g,m,x,y,z:s.z,h,gr:[]};this.fantasma(e);this.pintar();c.nota(C.n,`${lejos(l)}. Oro: ${reloj(l/RITMO[0])}. Plata: ${reloj(l/RITMO[1])}. Bronce: ${reloj(l/RITMO[2])}.`,5);c.botones()}
  /** la mejor vuelta anterior, repetida por una nave transparente */
  fantasma(e){let L=null;try{L=JSON.parse(this.c.memo('ba3d-fan-'+e.C.id)||'null')}catch{}if(!Array.isArray(L)||L.length<8)return;const g=navecita(.5),m=new T.MeshBasicMaterial({color:new T.Color(.35,.8,1.2),transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending});g.traverse(o=>{if(o.isMesh){o.material=m;o.castShadow=false}});g.userData.patas.visible=false;g.visible=false;this.g.add(g);e.fan={L,g}}
  pintar(){const e=this.e;e.K.forEach((k,i)=>{k.a.visible=i>=e.i&&i<e.i+5;k.a.material=i===e.K.length-1&&i<=e.i+1?e.m[2]:i===e.i?e.m[0]:e.m[1]})}
  dejar(t,x){const e=this.e;if(!e)return;this.e=null;this.g.remove(e.g);if(e.fan)this.g.remove(e.fan.g);this.c.$('cuenta').hidden=true;if(t){this.c.son.corto('mal',{v:.6});this.c.nota(t,x||'',6)}}
  llego(){const e=this.e,t=e.s,d=this.d,id='n_'+e.C.id,an=d.rec[id],mejor=!an||t<an,M=RITMO.findIndex(v=>t<=e.l/v);if(mejor){d.rec[id]=+t.toFixed(1);this.c.memo('ba3d-fan-'+e.C.id,JSON.stringify(e.gr))}let x=`Tiempo: ${reloj(t,1)}. `+(mejor?an?`Mejoraste tu récord por ${reloj(an-t,1)}.`:'Es tu primer récord. La próxima corrés contra tu propio fantasma.':`Tu récord es ${reloj(an,1)}.`);if(M>=0){x+=` Medalla de ${MEDALLA[M]}.`;if(d.med[id]===undefined||M<d.med[id])d.med[id]=M}else x+=` Para el bronce faltaron ${reloj(t-e.l/RITMO[2],1)}.`;this.dejar();this.c.son.corto('triunfo',{v:.8});this.c.vibrar(.6,.8,500);this.c.nota('¡Llegaste!',x,12);this.c.partida().guardar()}
  act(dt){if(!this.on)return;this.t+=dt;const J=this.J,p=this.cap;if(p){const d=hip(J.x-p.x,J.y-p.y);p.sal=d<14?1:0;if(d<30)p.h+=gir(Math.atan2(J.y-p.y,J.x-p.x)-p.h)*Math.min(1,4*dt)}
    const e=this.e;if(!e)return;const c=this.c,q=c.auto();for(const m of e.m)m.opacity=.80+.18*Math.sin(this.t*6);
    if(e.f==='cuenta'){const a=Math.ceil(e.q);e.q-=dt;const b=Math.ceil(e.q),C=c.$('cuenta');if(q?.alas){Object.assign(q,{x:e.x,y:e.y,z:e.z,vx:0,vy:0,vz:0,v:0,h:e.h,posada:0});J.x=e.x;J.y=e.y;J.z=e.z+.59}if(b!==a||C.hidden){C.hidden=false;C.textContent=b>0&&b<4?b:b>=4?'':'¡Ya!';if(b>0&&b<4)c.son.corto('tic',{v:.7});if(b<=0)c.son.corto('largada',{v:.8})}if(e.q<=0)e.f='corre';return}
    e.s+=dt;if(e.s>1.1)c.$('cuenta').hidden=true;if(!q?.alas){e.af=(e.af||0)+dt;if(e.af>12)return this.dejar('Carrera abandonada','')}else e.af=0;
    if((e.tg=(e.tg||0)-dt)<=0&&e.gr.length<3600){e.tg+=.2;e.gr.push(Math.round(J.x*10)/10,Math.round(J.y*10)/10,Math.round((J.z-.59)*10)/10,+J.h.toFixed(2))}
    if(e.fan){const L=e.fan.L,n=L.length/4,u=e.s/.2,i=Math.floor(u),g=e.fan.g;if(i+1<n){const k=u-i,a=i*4,f=j=>L[a+j]+(L[a+4+j]-L[a+j])*k,vx=(L[a+4]-L[a])/.2,vy=(L[a+5]-L[a+1])/.2,h=L[a+3];g.visible=hip(L[a]-J.x,L[a+1]-J.y,L[a+2]-J.z)>3.5;g.position.set(f(0),f(2)+.12,-f(1));g.rotation.order='YZX';g.rotation.set(lim((vx*Math.sin(h)-vy*Math.cos(h))*.014,-.5,.5),h,lim(-(vx*Math.cos(h)+vy*Math.sin(h))*.0075,-.4,.3))}else g.visible=false}
    // pasa el aro si cruza su plano por adentro
    const k=e.K[e.i],dx=J.x-k.x,dy=J.y-k.y,dz=J.z-.2-k.z,f=dx*k.d[0]+dy*k.d[1]+dz*k.d[2],r=Math.sqrt(Math.max(0,dx*dx+dy*dy+dz*dz-f*f)),an=e.fa;e.fa=f;if((an!==undefined&&an<0&&f>=0&&r<RA+1.6)||(Math.abs(f)<3&&r<RA)){e.i++;e.fa=undefined;if(e.i>=e.K.length)return this.llego();c.son.corto('tic',{v:.5,r:1.5});c.son.corto('cristal',{v:.18,r:1.4+e.i*.02});this.pintar()}else if(f>45&&!(e.avi>e.s)){e.avi=e.s+4;e.md='Te salteaste un aro: volvé a buscarlo'}if(e.avi<e.s||f<0)e.md=null}
  /** cartel de la carrera */
  texto(){const e=this.e;if(!e)return null;const J=this.J;if(e.f==='cuenta')return[e.C.n,`${lejos(e.l)}, ${e.K.length} aros`];if(e.af>0)return[reloj(e.s,1),`Volvé a la navecita: ${Math.ceil(12-e.af)}`];const k=e.K[e.i],r=this.d.rec['n_'+e.C.id],dz=k.z-J.z,fl=this.o.flecha({x:k.x,y:k.y,n:''}).split(' ')[0];return[`${reloj(e.s,1)}  ·  ${e.i} de ${e.K.length}`,e.md||`${fl} ${dz>7?'Más arriba':dz<-7?'Más abajo':'Derecho'}`+(r?`  ·  Récord ${reloj(r,1)}`:'')]}
  trazo(g){const e=this.e;if(!e)return;const J=this.J;g.beginPath();g.moveTo(0,0);for(let i=e.i;i<e.K.length;i++)g.lineTo(e.K[i].x-J.x,J.y-e.K[i].y);g.lineWidth=5;g.lineJoin=g.lineCap='round';g.strokeStyle='#0e6b57';g.stroke();g.lineWidth=2.6;g.strokeStyle='#5dffd2';g.stroke()}
  mini(pt){const e=this.e;if(e)for(let i=e.i;i<Math.min(e.i+3,e.K.length);i++)pt(e.K[i].x,e.K[i].y,i===e.i?'#ffc83d':'#5dffd2',i===e.i?6:4);if(this.cap)pt(this.cap.x,this.cap.y,'#c08bff',4.5)}
  /** la hoja de la tecla J en este modo */
  hoja(){const c=this.c,H=c.$('jlis'),d=this.d;H.textContent='';const el=(t,x,k)=>{const q=document.createElement(t);if(x!==undefined)q.textContent=x;if(k)q.className=k;return q},sec=(t,x)=>{const s=el('section');s.append(el('h3',t));if(x)s.append(el('p',x));H.append(s);return s};
    if(this.e){const s=sec('En curso'),q=el('button','Abandonar la carrera','fin');q.onclick=()=>{this.dejar();c.$('juego').hidden=true;c.botones()};s.append(q)}
    const s=sec('Carreras de navecitas','Hay que pasar por adentro de cada aro. Mayús acelera, E sube y Q baja. La nave la ponen ellos.'),g=el('div',undefined,'rej');s.append(g);CIRCUITOS.forEach((C,i)=>{const id='n_'+C.id,b=el('button');b.append(el('b',C.n),el('span',C.d),el('em',d.rec[id]?`Récord ${reloj(d.rec[id],1)}`+(d.med[id]!==undefined?`, ${MEDALLA[d.med[id]]}`:''):'Sin récord'));if(!i)b.dataset.primero='';b.onclick=()=>this.largar(C.id);g.append(b)});
    const n=this.li.length,f=sec(`Cristales: ${n} de 8`,n?'Lo que contó la capitana.':'Todavía no levantaste ninguno. Cada uno trae algo para escuchar.');if(n){const u=el('div',undefined,'bib');for(const q of this.li){const a=el('details');a.append(el('summary',q.t),el('p',q.x),el('p',`Estaba en ${q.n}.`));u.append(a)}f.append(u)}}
}
