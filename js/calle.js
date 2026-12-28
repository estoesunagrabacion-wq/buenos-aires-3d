// Vida en la calle: palomas y gaviotas, perros con sus dueños, vendedores, músicos, público de los teatros y una ciudad que cambia según la hora y el día.
import * as T from 'three';
import {alto,choca,tierra,agregarPoste,quitarPoste} from './mundo.js';
import {vestir,ELEGANTE,ABRIGO} from './transito.js';
import {plata} from './partida.js';
const TAU=Math.PI*2,hip=Math.hypot,rz=(a,b)=>a+Math.random()*(b-a),rnd=a=>a[Math.random()*a.length|0],lim=(v,a,b)=>Math.max(a,Math.min(b,v)),ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),UP=new T.Vector3(0,1,0);
export const DIAS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
/** interpola una lista de [hora, valor], de 0 a 24 */
const curva=(L,h)=>{let i=0;while(i<L.length-1&&h>L[i+1][0])i++;const a=L[i],b=L[i+1]||a,k=b===a?0:lim((h-a[0])/(b[0]-a[0]),0,1);return a[1]+(b[1]-a[1])*k};
// Cuánta gente hay: [día de semana, sábado, domingo] por zona
const GENTE={
  centro:[[[0,.1],[5,.05],[7,.45],[8.2,1.1],[10,1],[11,.85],[12.6,1.1],[14.5,.85],[16.6,.95],[17.6,1.15],[19,1],[20.2,.45],[22,.2],[24,.1]],[[0,.12],[6,.05],[10,.4],[13,.55],[18,.45],[21,.25],[24,.12]],[[0,.1],[6,.04],[11,.12],[15,.2],[18,.18],[21,.1],[24,.07]]],
  corrientes:[[[0,.5],[2,.18],[6,.1],[9,.8],[13,.9],[17,.95],[19.5,1.1],[21,1],[22.4,.7],[23.1,1.1],[24,.5]],[[0,.7],[3,.2],[7,.08],[12,.6],[17,.85],[19.5,1.15],[21.3,1.05],[22.4,.8],[23.2,1.15],[24,.7]],[[0,.45],[2,.12],[8,.05],[12,.35],[16,.7],[19,1],[21,.75],[22.6,.8],[24,.3]]],
  madero:[[[0,.15],[5,.08],[8,.45],[12.8,.85],[15,.5],[19,.65],[21.5,.6],[24,.15]],[[0,.25],[5,.06],[10,.6],[14,1],[18,1.1],[21.5,.85],[24,.25]],[[0,.2],[5,.06],[10,.65],[14,1.1],[18,1.15],[20.5,.8],[22,.35],[24,.15]]],
  barrio:[[[0,.16],[5,.07],[7,.5],[9,.95],[13,.95],[18,1.05],[20.5,.65],[23,.3],[24,.16]],[[0,.22],[5,.07],[10,.65],[14,.7],[19,.7],[22,.45],[24,.22]],[[0,.18],[5,.05],[10,.35],[14,.5],[18,.6],[21,.35],[24,.15]]]};
const AUTOS=[[[0,.22],[4,.12],[6.5,.55],[8.5,1],[11,.9],[17,1],[19.5,1],[21,.6],[24,.24]],[[0,.32],[5,.12],[10,.6],[14,.65],[20,.7],[24,.34]],[[0,.26],[5,.09],[11,.35],[17,.5],[20,.5],[24,.2]]];
/** funciones de teatro: gente en la vereda antes de entrar y a la salida */
const FUNCION=[[[0,0],[18.9,0],[19.9,1],[20.9,1],[21.15,.06],[22.5,.05],[22.8,1],[23.3,.7],[23.8,0],[24,0]],[[0,0],[17.5,0],[18.4,.7],[19.9,1],[20.9,1],[21.15,.1],[22.5,.08],[22.8,1],[23.5,.8],[24,.1]],[[0,0],[15.6,0],[16.4,.9],[17,.9],[17.2,.06],[18.6,.1],[19.6,.9],[20.3,.8],[20.6,.05],[22,.5],[22.8,0],[24,0]]];
const PUESTO={
  garrapinada:{h:[10,22],r:.62,pre:600,que:'garrapiñada',voz:['¡Garrapiñada calentita!','¡Maní con azúcar, maní!'],f:.5},
  flores:{h:[8,20.7],r:.75,pre:1200,que:'un ramo de flores',voz:['¡Flores, lindas flores!','Fresias y jazmines.'],f:.6},
  manta:{h:[10,20.2],r:0,pre:1500,que:'un recuerdo',voz:['Mirá sin compromiso.','Todo artesanal.'],seco:1,f:.6},
  lustra:{h:[8,18.5],r:0,pre:800,que:'una lustrada',voz:['¿Le lustro, jefe?'],lab:1,f:0},
  cafe:{h:[6.8,18.8],r:.35,pre:500,que:'un café',voz:['¡Café, café!','¡Cafecito caliente!'],lab:1,f:.2},
  parrilla:{h:[11,24],r:.95,pre:3500,que:'un choripán',voz:['¡Hay chori, hay bondiola!','¡Sale el choripán!','Chimichurri y criolla, a gusto.'],f:.8},
  bandoneon:{h:[11,23],musica:'calle_bandoneon',seco:1},guitarra:{h:[11,22.5],musica:'calle_guitarra',seco:1},violin:{h:[10.5,21.5],musica:'calle_violin',seco:1},tango:{h:[12,23.6],musica:'calle_bandoneon',seco:1}};
const RECUERDO={m1:'un mate de calabaza',m2:'un cartelito fileteado',m3:'una pulsera de cuero',m4:'un imán del Congreso',m5:'un barquito de madera'};
const FLOR=['¡Qué lindas flores!','¿Son para mí?','Alguien está de suerte hoy.','¡Mirá qué ramo!'],GRACIAS=['¡Gracias, maestro!','¡Muchas gracias!','¡Gracias! Va otra.'],CHARLA=['¿Tenés las entradas?','Dicen que es buenísima.','¿Pizza a la salida?','Llegamos justo.'],SALIDA=['¡Qué final!','Me hizo llorar.','¿Comemos algo?','El segundo acto, una joya.'];

// --- Piezas: todo se arma con cajas, cilindros y esferas de colores en una sola malla
export class Obra{
  constructor(){this.P=[];this.N=[];this.C=[];this.X=[]}
  mas(g,col,m,x){if(g.index)g=g.toNonIndexed();if(m)g.applyMatrix4(m);const p=g.attributes.position,n=g.attributes.normal,c=new T.Color(col);for(let i=0;i<p.count;i++){this.P.push(p.getX(i),p.getY(i),p.getZ(i));this.N.push(n.getX(i),n.getY(i),n.getZ(i));this.C.push(c.r,c.g,c.b);const q=x?x(p.getX(i),p.getY(i),p.getZ(i)):[0,0];this.X.push(q[0],q[1])}return this}
  m(x,y,z,rx=0,ry=0,rz_=0,s=[1,1,1]){return new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz_)),new T.Vector3(...s))}
  caja(col,a,b,c,x,y,z,r=[],X){return this.mas(new T.BoxGeometry(a,b,c),col,this.m(x,y,z,...r),X)}
  cil(col,r0,r1,h,x,y,z,n=10,r=[],X){return this.mas(new T.CylinderGeometry(r0,r1,h,n),col,this.m(x,y,z,...r),X)}
  esf(col,r,x,y,z,s=[1,1,1],X,a=9,b=6){return this.mas(new T.SphereGeometry(r,a,b),col,this.m(x,y,z,0,0,0,s),X)}
  fin(){const g=new T.BufferGeometry(),A=(a,n)=>new T.Float32BufferAttribute(a,n);g.setAttribute('position',A(this.P,3));g.setAttribute('normal',A(this.N,3));g.setAttribute('color',A(this.C,3));g.setAttribute('aX',A(this.X,2));return g}
}
/** paloma: x adelante, y arriba; aX.x es la distancia sobre el ala con su lado, aX.y marca la cabeza */
function paloma(){const o=new Obra(),cb=()=>[0,1];o.esf('#7f8792',.07,0,.115,0,[1.65,.95,.88]).esf('#58636c',.047,.088,.155,0,[.95,1.25,.9],cb,8,6).esf('#49545d',.034,.112,.200,0,[1.1,1,.92],cb,8,6).cil('#2b2b2d',.001,.010,.034,.158,.196,0,5,[0,0,-Math.PI/2],cb).esf('#c8542a',.0075,.122,.206,.029,[1,1,1],cb,5,4).esf('#c8542a',.0075,.122,.206,-.029,[1,1,1],cb,5,4);
  o.caja('#59616c',.115,.012,.062,-.155,.112,0,[0,0,.10]).caja('#33383f',.022,.013,.066,-.208,.107,0,[0,0,.10]);for(const s of[-1,1])o.caja('#a8443c',.008,.062,.008,-.005,.031,s*.022).caja('#a8443c',.032,.006,.020,.006,.003,s*.022);
  // cada ala son tres tramos: hombro, medio y punta oscura, con dos franjas
  const T3=[[0,.075,-.07],[.07,.085,-.085],[.16,.045,-.085],[.255,-.03,-.075],[.31,-.085,-.095]],V=(a,b,s,i)=>{const[w0,f0,r0]=T3[i],[w1,f1,r1]=T3[i+1],q=(w,f,r,u)=>[f+(r-f)*u,0,w,s];const A=q(w0,f0,r0,a),B=q(w1,f1,r1,a),D=q(w0,f0,r0,b),E=q(w1,f1,r1,b);return[A,B,E,A,E,D]};
  for(const s of[-1,1])for(let i=0;i<4;i++)for(const[a,b,c]of[[0,.45,'#8d959f'],[.45,.58,i<2?'#33383f':'#8d959f'],[.58,.72,'#9aa1aa'],[.72,.84,i<2?'#33383f':'#565d67'],[.84,1,i<3?'#737b86':'#3a3f47']]){const col=new T.Color(i===3?'#3f444c':c);for(const[x,,w]of V(a,b,s,i)){o.P.push(x,.135,s*w);o.N.push(0,1,0);o.C.push(col.r,col.g,col.b);o.X.push(s*(w+.0002),0)}}
  return o.fin()}
/** perro: aX.y 1 = pata (aX.x lleva el sentido del paso), 2 = cola, 3 = cabeza */
function perro(){const o=new Obra(),cab=()=>[0,3],cola=()=>[0,2];o.esf('#ffffff',.115,.10,.385,0,[1.35,1.12,.92]).esf('#f4f0ea',.10,-.12,.385,0,[1.45,.98,.86]).cil('#ffffff',.098,.108,.24,0,.388,0,10,[0,0,Math.PI/2]);
  o.cil('#ffffff',.058,.082,.17,.232,.475,0,9,[0,0,-.75],cab).esf('#ffffff',.074,.305,.565,0,[1.12,.98,.92],cab).cil('#d9d2c6',.032,.048,.12,.392,.545,0,8,[0,0,-Math.PI/2-.08],cab).esf('#17120f',.018,.452,.553,0,[.9,.9,1.1],cab,6,5);
  for(const s of[-1,1]){o.esf('#17120f',.011,.362,.592,s*.046,[1,1,1],cab,5,4).caja('#b9ada0',.030,.095,.048,.272,.590,s*.077,[s*-.28,0,.18],cab);
    for(const[x,q]of[[.165,1],[-.215,-1]]){const X=()=>[q*s,1];o.cil('#fbf7f1',.036,.026,.20,x,.255,s*.062,7,[0,0,x>0?0:.10],X).cil('#efe8de',.022,.019,.155,x+(x>0?0:-.012),.088,s*.062,6,[],X).esf('#e2d9cd',.028,x+.014,.017,s*.062,[1.3,.62,1],X,6,4)}}
  o.cil('#ffffff',.010,.022,.21,-.318,.478,0,6,[0,0,.72],cola);return o.fin()}
const guitarra=()=>{const o=new Obra(),B=[0,0,0];o.cil('#b5742f',.165,.165,.09,-.13,0,0,18,[Math.PI/2,0,0]).cil('#b5742f',.125,.125,.09,.09,0,0,16,[Math.PI/2,0,0]).cil('#2a160b',.045,.045,.004,.03,0,.046,14,[Math.PI/2,0,0]).caja('#3a2012',.40,.05,.03,.37,0,.040).caja('#2a160b',.13,.07,.022,.62,0,.034).caja('#3a2012',.03,.13,.014,-.17,0,.050);for(let i=0;i<3;i++)o.caja('#e8e2d0',.80,.0022,.002,.21,(i-1)*.014,.058);return o.fin()};
const violin=()=>{const o=new Obra();o.cil('#7a3414',.080,.080,.036,-.085,0,0,14,[Math.PI/2,0,0]).cil('#7a3414',.062,.062,.036,.055,0,0,14,[Math.PI/2,0,0]).caja('#7a3414',.13,.085,.034,-.015,0,0).caja('#17120f',.26,.022,.012,.19,0,.024).caja('#5a2510',.055,.028,.02,.335,0,.014).caja('#17120f',.09,.036,.008,-.12,0,.024);return o.fin()};
const arco=()=>new Obra().caja('#3a2012',.66,.007,.007,.29,.012,0).caja('#efe9dc',.62,.002,.006,.29,0,0).caja('#17120f',.05,.02,.012,0,.004,0).fin();
const lado=()=>{const o=new Obra();o.caja('#4a2412',.19,.20,.075,0,0,0).caja('#c9a24a',.15,.15,.006,0,0,.039).caja('#c9a24a',.15,.15,.006,0,0,-.039);for(let i=0;i<12;i++)for(const s of[-1,1])o.cil('#f2ecdc',.007,.007,.012,-.05+(i%4)*.033,-.04+(i/4|0)*.035,s*.045,6,[Math.PI/2,0,0]);return o.fin()};
const fuelle=()=>{const o=new Obra();for(let i=0;i<10;i++)o.caja(i%2?'#17130f':'#6a2020',i%2?.178:.158,i%2?.178:.158,.1,0,0,(i-4.5)/10);return o.fin()};
const silla=(o,x,z,col='#5b3a22',s=.44)=>{o.caja(col,.38,.035,.38,x,s,z);for(const a of[-1,1])for(const b of[-1,1])o.caja(col,.03,s,.03,x+a*.16,s/2,z+b*.16);return o};
const estuche=(o,x,l=.95)=>{o.caja('#1c1a1d',l,.05,.34,x,.035,0,[0,Math.PI/2,0]).caja('#7a1f2a',l-.06,.02,.28,x,.062,0,[0,Math.PI/2,0]).caja('#1c1a1d',l,.30,.035,x-.18,.18,0,[0,Math.PI/2,.0]);for(let i=0;i<11;i++)o.cil(i%3?'#d9b54a':'#c9ccd0',.013,.013,.004,x+(i*37%11-5)*.018,.075,(i*53%11-5)*.055,8);o.caja('#7fa77a',.07,.004,.14,x+.03,.076,.11,[0,.5,0]).caja('#b98aa8',.07,.004,.14,x-.05,.077,-.2,[0,-.7,0]);return o};
const parlante=(o,x,z)=>o.caja('#1b1b1e',.28,.42,.32,x,.21,z).cil('#3a3a40',.11,.11,.01,x+.142,.17,z,14,[0,0,Math.PI/2]).cil('#3a3a40',.045,.045,.01,x+.142,.33,z,12,[0,0,Math.PI/2]);
/** cada puesto mira hacia +x; el vendedor queda en x negativo */
const PIEZAS={
  garrapinada(){const o=new Obra(),R='#b3202c',C='#f1e6cc';o.caja(R,.56,.44,1.10,0,.60,0).caja(C,.60,.05,1.16,0,.84,0).caja(C,.575,.06,1.115,0,.42,0);for(const s of[-1,1]){o.cil('#26262a',.23,.23,.05,.02,.23,s*.50,18,[Math.PI/2,0,0]).cil('#d9c9a0',.05,.05,.07,.02,.23,s*.50,10,[Math.PI/2,0,0]);for(let i=0;i<4;i++)o.caja('#d9c9a0',.40,.022,.056,.02,.23,s*.50,[0,0,i*Math.PI/4]);o.cil('#d8d3c4',.016,.016,1.24,-.20,1.44,s*.53,7)}o.caja('#26262a',.05,.2,.05,-.22,.10,0);
    o.cil('#b06a30',.20,.15,.13,-.02,.93,.24,20).cil('#8a4d1e',.185,.185,.012,-.02,.992,.24,20).cil('#26262a',.012,.012,.42,-.16,1.12,.30,6,[0,0,.6]);for(let i=0;i<26;i++)o.esf(i%3?'#7a3d17':'#93511f',.021,-.02+Math.cos(i*2.4)*.16*Math.sqrt(i/26),1.004,.24+Math.sin(i*2.4)*.16*Math.sqrt(i/26),[1.2,.8,1],null,5,4);
    for(let i=0;i<12;i++){const x=.18-(i%3)*.10,z=-.42+(i/3|0)*.125;o.cil(i%2?'#f7f3ea':'#f3c9cf',.036,.012,.15,x,.945,z,8).esf('#7a3d17',.031,x,1.02,z,[1,.6,1],null,6,4)}
    for(let i=0;i<7;i++)o.caja(i%2?C:R,.92,.025,.178,.03,2.07,(i-3)*.178,[0,0,-.13]).caja(i%2?C:R,.012,.13,.178,.485,1.95,(i-3)*.178);return o},
  flores(){const o=new Obra(),V='#2f5b41';for(let k=0;k<3;k++)o.caja(V,.36,.05,1.7,.32-k*.34,.20+k*.24,0).caja('#26483a',.03,.22+k*.24,1.66,.17-k*.34,.10+k*.12,0);const F=['#d8263c','#f2b632','#f4f1ea','#d873a8','#7a4fb0','#f08a3c','#e8476a'];
    for(let k=0;k<3;k++)for(let i=0;i<6;i++){const x=.32-k*.34,z=(i-2.5)*.275,y=.225+k*.24,c=F[(i*3+k*2)%7];o.cil(i%2?'#8f979c':'#5d6a70',.095,.072,.20,x,y+.10,z,9).esf('#3f6b34',.115,x,y+.27,z,[1,.8,1],null,7,5);for(let j=0;j<9;j++){const w=j*2.4,r=.115*Math.sqrt((j+.3)/9);o.esf((j+i)%5?c:F[(i+j+k)%7],.042,x+Math.cos(w)*r,y+.355-r*.35,z+Math.sin(w)*r,[1,.75,1],null,6,4)}}
    o.cil('#d8d3c4',.018,.018,2.3,-.62,1.15,.5,7);for(let i=0;i<8;i++){const g=new T.ConeGeometry(1.15,.42,1,1,true,i*TAU/8,TAU/8);o.mas(g,i%2?'#f1e6cc':V,o.m(-.62,2.28,.5))}return o},
  manta(){const o=new Obra();o.caja('#3a2f55',1.05,.014,1.95,.15,.012,0).caja('#c9a24a',1.05,.016,.03,.15,.013,.93).caja('#c9a24a',1.05,.016,.03,.15,.013,-.93);const C=['#c84a32','#e0b23c','#2f7f86','#f0e9da','#7a4fb0','#4f8a45','#1f1f24','#b5742f'];
    for(let i=0;i<8;i++)for(let k=0;k<3;k++){const x=-.20+k*.33,z=(i-3.5)*.225,c=C[(i*3+k*5)%8],t=(i+k*3)%4;t===0?o.cil(c,.045,.036,.07,x,.055,z,10).cil('#c9ccd0',.004,.004,.13,x+.02,.12,z,5,[0,0,-.4]):t===1?o.caja(c,.12,.022,.085,x,.031,z,[0,i*.4,0]):t===2?o.mas(new T.TorusGeometry(.04,.010,5,12),c,o.m(x,.030,z,Math.PI/2)):o.caja(c,.05,.10,.075,x,.07,z,[0,.3*i,0])}return silla(o,-.95,0,'#6d6f74',.42)},
  lustra(){const o=new Obra();silla(o,-.42,0,'#4a2412',.46);o.caja('#4a2412',.035,.52,.38,-.60,.74,0).caja('#7a1f2a',.34,.04,.34,-.42,.49,0);o.caja('#8a5a2c',.24,.20,.34,.06,.10,0).caja('#4a2412',.22,.03,.10,.05,.225,0,[0,0,.12]).caja('#4a2412',.03,.10,.30,.06,.24,0);silla(o,.62,0,'#5b3a22',.27);for(let i=0;i<4;i++)o.cil(['#1f1f24','#7a3414','#8a2430','#c9a24a'][i],.034,.034,.03,.12+i*.07,.016,.30,10);return o.caja('#5b3a22',.05,.035,.15,.30,.02,-.28)},
  cafe(){const o=new Obra();o.caja('#d8d3c4',.42,.05,.62,0,.42,0).caja('#d8d3c4',.42,.05,.62,0,.86,0);for(const a of[-1,1])for(const b of[-1,1])o.caja('#9aa0a4',.025,.74,.025,a*.19,.49,b*.29).cil('#26262a',.055,.055,.03,a*.17,.055,b*.27,10,[Math.PI/2,0,0]);for(let i=0;i<6;i++){const x=-.09+(i%2)*.18,z=-.20+(i/2|0)*.17;o.cil(['#a32430','#c9ccd0','#23406b'][i%3],.058,.058,.27,x,1.02,z,12).cil('#1f1f24',.036,.045,.07,x,1.19,z,10)}for(let i=0;i<3;i++)o.cil('#f7f3ea',.036,.026,.24,.12-i*.10,1.0,.25,10);return o.caja('#b98a4a',.30,.16,.40,0,.53,0).caja('#9aa0a4',.02,.02,.60,-.26,1.0,0)},
  parrilla(){const o=new Obra(),B='#ece7db',R='#c22a1e',N='#26262a';   // carrito: caja blanca abierta al frente, parrilla con brasas, mostrador y toldo
    o.caja(B,1.5,1.0,3.3,-.35,.86,0).caja(R,1.52,.16,3.32,-.35,.62,0).caja(B,.08,1.35,3.3,-1.06,2.0,0).caja(B,1.5,.08,3.34,-.35,2.70,0);for(const z of[-1.62,1.62])o.caja(B,.75,1.35,.07,-.72,2.0,z).caja('#9aa0a4',.05,1.35,.05,.36,2.0,z);for(const x of[-.75,.05])for(const z of[-1.68,1.68])o.cil(N,.27,.27,.12,x,.27,z,16,[Math.PI/2,0,0]).cil('#b9bcc0',.13,.13,.13,x,.27,z,10,[Math.PI/2,0,0]);
    o.caja('#b9bcc0',.42,.05,3.3,.55,1.36,0).caja(N,.62,.10,1.35,-.02,1.40,-.72).caja('#ff5a1c',.52,.02,1.24,-.02,1.452,-.72);for(let i=0;i<15;i++)o.caja('#6d7074',.60,.012,.012,-.02,1.50,-1.33+i*.087);for(let i=0;i<14;i++){const x=-.20+(i%2)*.34,z=-1.26+(i>>1)*.165;i%5===4?o.caja('#8a4a2a',.24,.045,.13,x,1.53,z,[0,.3*i,0]):o.cil(i%3?'#a5381f':'#7f2614',.026,.026,.17,x,1.53,z,8,[Math.PI/2,0,.5*Math.sin(i)])}
    for(let i=0;i<9;i++)o.esf('#d59a4e',.075,.50+(i%3)*.10-.1,1.43+(i>5?.08:0),.45+(i/3|0)*.16,[1.45,.75,.85],null,8,5);for(let i=0;i<5;i++)o.cil(['#3f7a35','#c23b22','#e0b23c','#f3efe4','#7a2a1c'][i],.035,.04,.17,.58,1.47,1.0+i*.11,9);o.caja('#f3efe4',.30,.02,.40,.50,1.395,.10);
    for(let i=0;i<10;i++)o.caja(i%2?'#f1e6cc':R,1.25,.03,.335,.93,2.60,(i-4.5)*.335,[0,0,-.16]).caja(i%2?'#f1e6cc':R,.02,.20,.335,1.545,2.41,(i-4.5)*.335);o.cil('#6d7074',.07,.09,.8,-.55,3.1,-.9,9).cil('#4b4d51',.13,.02,.12,-.55,3.55,-.9,9);
    for(const z of[-1.25,1.35]){o.cil('#d8d3c4',.30,.30,.03,2.35,.98,z,16).cil('#9aa0a4',.03,.03,.96,2.35,.5,z,8).cil('#9aa0a4',.19,.21,.03,2.35,.02,z,14)}return o},
  bandoneon(){const o=estuche(silla(new Obra(),-.02,0),1.15);return parlante(o,-.15,.85)},guitarra(){return parlante(estuche(new Obra(),1.05,1.05),-.1,.8)},violin(){return estuche(new Obra(),1.0,.78)},
  tango(){const o=new Obra();parlante(o,-1.5,1.1);parlante(o,-1.5,.75);o.cil('#1f1f24',.17,.17,.012,1.7,.012,.9,16).cil('#1f1f24',.095,.105,.11,1.7,.06,.9,14).cil('#7a1f2a',.107,.107,.025,1.7,.025,.9,14);for(let i=0;i<5;i++)o.cil('#d9b54a',.013,.013,.004,1.7+(i-2)*.03,.118,.9+(i*3%5-2)*.03,8);return o}};
const CARTEL={garrapinada:['GARRAPIÑADA','#f1e6cc','#8d1822'],flores:['FLORES','#2f5b41','#f1e6cc'],lustra:['LUSTRE','#4a2412','#e9c987'],cafe:['CAFÉ','#f1e6cc','#4a2412'],parrilla:['PARRILLA','#c22a1e','#fff3d0']},DONDE={garrapinada:[.292,.62,.86,.20,0],flores:[.505,.12,.62,.155,0],lustra:[.186,.10,.30,.075,0],cafe:[.226,.64,.52,.13,0],parrilla:[1.12,2.42,1.9,.40,0]};

export class Calle{
  /** c: escena, J, gente, tr, cli, modo, son, par, reac, memo, arboles, auto(), mios(), cam, integ, datos */
  constructor(c){this.c=c;this.t=0;this.d=c.datos;const e=this.g=new T.Group();c.escena.add(e);const lee=c.memo('ba3d-dia');this.dia=lee===null||lee===''||!(+lee>=0&&+lee<7)?3:+lee|0;this.ha=c.cli.h;this.tt=this.td=this.tl=0;this.f={g:1,a:1,t:0};this.per=[];this.u=[c.J.x,c.J.y];this.vj=0;
    const M=new T.MeshStandardMaterial({vertexColors:true,roughness:.78});M.name='calle';this.M=M;
    // aves
    const na=c.integ?92:130,A=new T.InstancedBufferAttribute(new Float32Array(na*3),3);A.setUsage(T.DynamicDrawUsage);const ga=paloma();ga.setAttribute('iA',A);const ma=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide});ma.name='aves';ma.onBeforeCompile=s=>{s.vertexShader='attribute vec2 aX;attribute vec3 iA;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;
if(abs(aX.x)>.0001){float s=sign(aX.x),w=abs(aX.x)-.0002,q=sin(iA.y),dob=max(0.,w-.13)*max(0.,-cos(iA.y))*.5;vec3 ab=vec3(position.x-dob*.6,.135+q*w-dob*.4,s*(.034+(1.-.35*q*q)*w)),ce=vec3(position.x*.92-w*.62,.142-w*.15-abs(position.x)*.12,s*(.063-w*.09));transformed=mix(ce,ab,iA.x);}
if(aX.y>.5){float a=-iA.z*1.55,c=cos(a),s=sin(a);vec2 p=transformed.xy-vec2(.055,.135);transformed.xy=vec2(.055,.135)+vec2(c*p.x-s*p.y,s*p.x+c*p.y);transformed.x+=iA.z*.03;}`)};
    this.av=new T.InstancedMesh(ga,ma,na);this.av.frustumCulled=false;this.av.receiveShadow=true;this.av.setColorAt(0,new T.Color(1,1,1));this.av.count=0;this.iA=A;e.add(this.av);this.ban=[];this.gav=[];
    // perros y correas
    const np=this.np=34,B=new T.InstancedBufferAttribute(new Float32Array(np*3),3);B.setUsage(T.DynamicDrawUsage);const gp=perro();gp.setAttribute('iA',B);const mp=new T.MeshStandardMaterial({vertexColors:true,roughness:.92});mp.name='perros';mp.onBeforeCompile=s=>{s.vertexShader='attribute vec2 aX;attribute vec3 iA;\nvec2 gira(vec2 p,vec2 o,float a){float c=cos(a),s=sin(a);p-=o;return o+vec2(c*p.x-s*p.y,s*p.x+c*p.y);}\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;
if(aX.y>.5&&aX.y<1.5)transformed.xy=gira(transformed.xy,vec2(position.x>0.?.165:-.215,.34),aX.x*iA.x);
else if(aX.y>1.5&&aX.y<2.5)transformed.z+=(-.25-position.x)*sin(iA.y)*.9;
else if(aX.y>2.5)transformed.xy=gira(transformed.xy,vec2(.19,.43),-iA.z);`)};
    this.pm=new T.InstancedMesh(gp,mp,np);this.pm.frustumCulled=false;this.pm.receiveShadow=true;this.pm.setColorAt(0,new T.Color(1,1,1));this.pm.count=0;this.iB=B;e.add(this.pm);
    const L=new T.BufferGeometry();L.setAttribute('position',new T.BufferAttribute(new Float32Array(np*12*3),3).setUsage(T.DynamicDrawUsage));this.co=new T.LineSegments(L,new T.LineBasicMaterial({color:0x5a1a1a}));this.co.frustumCulled=false;e.add(this.co);
    // vapor de la olla
    const cv=document.createElement('canvas');cv.width=cv.height=64;const k=cv.getContext('2d'),gr=k.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');k.fillStyle=gr;k.fillRect(0,0,64,64);const gv=new T.BufferGeometry();gv.setAttribute('position',new T.BufferAttribute(new Float32Array(9*3),3));this.va=new T.Points(gv,new T.PointsMaterial({map:new T.CanvasTexture(cv),size:.42,transparent:true,opacity:.34,depthWrite:false}));this.va.frustumCulled=false;this.va.visible=false;e.add(this.va);
    // carteles
    const cc=document.createElement('canvas');cc.width=512;cc.height=1024;const q=cc.getContext('2d'),K=Object.keys(CARTEL);q.textAlign='center';q.textBaseline='middle';K.forEach((n,i)=>{const[t,f,l]=CARTEL[n],y=i*128;q.fillStyle=f;q.fillRect(0,y,512,128);q.strokeStyle=l;q.lineWidth=5;q.strokeRect(9,y+9,494,110);q.fillStyle=l;let s=86;do q.font=`700 ${s-=2}px Archivo,Georgia,serif`;while(q.measureText(t).width>450);q.fillText(t,256,y+68)});const tx=new T.CanvasTexture(cc);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;this.MC=new T.MeshStandardMaterial({map:tx,roughness:.7});this.GC={};
    K.forEach((n,i)=>{const[x,y,a,b]=DONDE[n],g=new T.PlaneGeometry(a,b);const u=g.attributes.uv;for(let j=0;j<4;j++)u.setY(j,1-(i+1-u.getY(j))/8);g.rotateY(Math.PI/2);g.translate(x,y,0);this.GC[n]=g});this.GP={};this.GI={};
    this.q=this.d.gente.map(o=>({...o,z:alto(o.x,o.y),k:PUESTO[o.t],per:null,ab:false,vis:false,to:rz(0,9),tv:rz(4,12)}));
    this.tea=this.d.tea.map(o=>({...o,L:null}));
    this.ar=new Map();for(const o of c.arboles){const k=(o[0]>>3)+','+(o[1]>>3);this.ar.has(k)?this.ar.get(k).push(o):this.ar.set(k,[o])}
    this.m=new T.Matrix4();this.v=new T.Vector3();this.w=new T.Vector3();this.r=new T.Quaternion();this.r2=new T.Quaternion();c.gente.viste=(x,y)=>this.viste(x,y);
    // gente en skate: por las veredas anchas, sobre todo en Puerto Madero y la Costanera
    const ta=new Obra();ta.caja('#ffffff',.62,.018,.20,0,.105,0).caja('#ffffff',.12,.018,.20,.355,.128,0,[0,0,.38]).caja('#ffffff',.12,.018,.20,-.355,.128,0,[0,0,-.38]);for(const a of[-.22,.22]){ta.caja('#6d7074',.05,.035,.15,a,.075,0);for(const b of[-.085,.085])ta.cil('#e8dfc8',.03,.03,.035,a,.032,b,10,[Math.PI/2,0,0])}this.tabl=new T.InstancedMesh(ta.fin(),M,16);this.tabl.frustumCulled=false;this.tabl.castShadow=true;this.tabl.setColorAt(0,new T.Color(1,1,1));this.tabl.count=0;e.add(this.tabl);
    c.gente.sk=p=>{if(this.c.modo.juega||p.ag===2&&p.fig===undefined)return;const z=this.zona(p.x,p.y),h=this.c.cli.h;if(h<8||h>22||(this.c.cli.a.llu||0)>.2)return;const F=c.gente.cu.J.f[p.fig];if(!F||!/^(h[1259]|h12|h15|m1|m2|m10|m15)$/.test(F.n))return;if(Math.random()<(z==='madero'?.2:.04)&&this.c.gente.g.filter(q=>q.sk).length<(z==='madero'?6:2)){p.sk=1+Math.random()*5|0;p.v=3.4+Math.random()*1.6;p.o*=.4;p.ag=9}}}

  // --- La hora y el día
  get tipo(){return this.dia<5?0:this.dia-4}
  poner(d){this.dia=(d+7)%7;this.c.memo('ba3d-dia',this.dia);this.salto=1}
  zona(x,y){return x>1130?'madero':Math.abs(y-560)<62&&x<420?'corrientes':x>230&&y>-30?'centro':'barrio'}
  viste(x,y){const h=this.c.cli.h;if(this.c.modo.juega)return null;if((this.c.cli.a.llu||0)>.25&&Math.random()<.75)return vestir(false,ABRIGO);const z=this.zona(x,y),of=this.tipo===0&&h>7&&h<19.6&&(z==='centro'?.55:z==='madero'?.4:.14);if(of&&Math.random()<of)return vestir(false,ELEGANTE);if(z==='corrientes'&&h>19&&Math.random()<.3)return vestir(false,ELEGANTE);return null}
  hora(dt){const{cli,J,gente:G,tr}=this.c;if((this.tt-=dt)>0&&!this.salto)return;this.tt=.5;const h=cli.h,dh=Math.abs(h-this.ha);if(cli.pasa&&this.ha>23&&h<1)this.poner(this.dia+1);const salta=this.salto||(dh>.4&&dh<23.6);this.salto=0;this.ha=h;const ti=this.tipo,llu=1-.4*(cli.a.llu||0);
    this.f.g=curva(GENTE[this.zona(J.x,J.y)][ti],h)*llu;this.f.a=curva(AUTOS[ti],h);this.f.t=curva(FUNCION[ti],h)*(this.dia<3?.7:1);G.asis=lim(curva(GENTE[this.zona(J.x,J.y)][ti],h)*1.15,.04,1);
    G.max=Math.max(3,Math.round(this.c.maxg*Math.min(1.12,this.f.g)));tr.max=Math.max(5,Math.round(this.c.maxa*this.f.a));
    // si sobra gente o autos, se van yendo los que no se ven
    const c=Math.cos(this.c.gui()),s=Math.sin(this.c.gui()),saca=(L,max,d0,ok)=>{let n=L.length-max;if(n<=0)return;for(const p of L.map(p=>{const dx=p.x-J.x,dy=p.y-J.y,d=hip(dx,dy);return[p,d,dx*c+dy*s<d*.45]}).sort((a,b)=>b[1]-a[1])){if(n<=0)break;if((salta?p[1]>12:p[1]>d0||(p[2]&&p[1]>18))&&ok(p[0])){L.splice(L.indexOf(p[0]),1);n--}if(!salta&&n<L.length-max-3)break}};
    saca(G.g,G.max,70,p=>!p.re);saca(tr.a,tr.max+tr.a.filter(q=>q.ev).length,130,q=>!q.pas&&!q.ev&&q.t!=='patrullero')}

  // --- Palomas y gaviotas
  bandada(s){const n=this.c.integ?rz(9,14)|0:rz(12,19)|0,L=[];for(let i=0;i<n;i++){const w=rz(0,TAU),r=Math.sqrt(Math.random())*3,x=s[0]+Math.cos(w)*r,y=s[1]+Math.sin(w)*r,b=Math.random(),v=b<.12?rz(1.5,1.9):b<.24?rz(.45,.6):rz(.85,1.2);L.push({x,y,z:alto(x,y),h:rz(0,TAU),tx:x,ty:y,q:rz(0,3),f:rz(0,9),e:0,ab:0,col:new T.Color(v,v*(b>.24&&b<.34?.78:1),v*(b>.24&&b<.34?.62:1)),k:rz(1.02,1.2)})}return{s,L,e:0,t:0}}
  vuela(B,s,o={}){const a=B.s;B.s=s;B.e=1;B.t=0;const gi=Math.random()<.5?-1:1,R=o.R??rz(5,10),H=o.H??rz(6,11),T0=o.T??Math.max(4.2,Math.min(9,hip(s[0]-a[0],s[1]-a[1])/8+3.4)),w0=rz(0,TAU);let m=0;
    for(const p of B.L){const w=rz(0,TAU),r=Math.sqrt(Math.random())*(o.r??3.1),x=s[0]+Math.cos(w)*r,y=s[1]+Math.sin(w)*r;Object.assign(p,{e:1,x0:p.x,y0:p.y,z0:p.z,x1:x,y1:y,z1:alto(x,y),de:rz(0,o.R?.25:.55),T:T0*rz(.92,1.1),R:R*rz(.8,1.2),H:H*rz(.8,1.25),w0:w0+rz(-.5,.5),gi,f:rz(0,9)});m=Math.max(m,p.de+p.T)}B.dur=m;
    const q=B.L[0];this.c.son.corto('aleteo',{x:q.x,y:q.y,z:q.z+1,ref:6,v:o.R?.35:.75,r:rz(.9,1.1)});if(!o.R)this.c.son.corto('aleteo',{x:q.x,y:q.y,z:q.z+3,ref:6,v:.45,r:rz(1.05,1.25),ret:.22})}
  aves(dt){const{J,cli,auto,son}=this.c,h=cli.h,llu=cli.a.llu||0,dia=h>6.2&&h<20.1,au=auto(),mani=J.mani>0,vj=this.vj,afuera=!J.gal&&!J.mir;
    if((this.ta=(this.ta||0)-dt)<0){this.ta=.8;const max=!dia?0:Math.round((this.c.integ?4:5)*(llu>.3?.4:1));this.ban=this.ban.filter(B=>hip(B.s[0]-J.x,B.s[1]-J.y)<105||B.e);if(this.ban.length>max&&!this.ban.at(-1).e)this.ban.pop();
      if(this.ban.length<max){const L=this.d.ban.map(s=>[s,hip(s[0]-J.x,s[1]-J.y)]).filter(([s,d])=>d<82&&d>(this.lla?16:4)&&!this.ban.some(B=>B.s===s)).sort((a,b)=>a[1]-b[1]);if(L[0])this.ban.push(this.bandada(rnd(L.slice(0,3))[0]))}this.lla=1;
      // gaviotas sobre los diques
      const G=dia&&llu<.5&&J.x>1090?8:0;if(this.gav.length>G)this.gav.pop();else if(this.gav.length<G){const L=this.d.agua.filter(a=>hip(a[0]-J.x,a[1]-J.y)<150);if(L.length){const a=rnd(L);this.gav.push({cx:a[0]+rz(-20,20),cy:a[1]+rz(-20,20),R:rz(8,24),H:rz(8,22),w:rz(0,TAU),v:rz(5,8)*(Math.random()<.5?-1:1),f:rz(0,9),k:rz(1.75,2.2),ab:1})}}this.gav=this.gav.filter(g=>hip(g.cx-J.x,g.cy-J.y)<190)}
    let n=0;const A=this.iA.array,M=this.m,v=this.v,w=this.w,r=this.r,max=this.av.instanceMatrix.count,BL=this.BL||=new T.Color(2.3,2.35,2.4);
    for(const B of this.ban){B.t+=dt;const dj=hip(B.s[0]-J.x,B.s[1]-J.y);
      if(!B.e){ // en el piso: caminan, picotean y se espantan todas juntas
        let sus=0;if(afuera&&J.z<8)for(const p of B.L){const d=hip(p.x-J.x,p.y-J.y);if(au?(d<4+Math.abs(au.v||0)*.75&&Math.abs(au.v||0)>1.5):d<(vj>5?(mani?2.4:7.5):mani?.25:J.modo==='volar'?5:.9)){sus=1;break}}
        if(!sus&&this.ruido>0&&dj<30)sus=1;
        if(sus){const L=this.d.ban.filter(s=>s!==B.s&&!this.ban.some(b=>b.s===s)&&hip(s[0]-J.x,s[1]-J.y)>13&&hip(s[0]-B.s[0],s[1]-B.s[1])<78);this.vuela(B,L.length?rnd(L):B.s);B.sig=0}
        else if(mani&&dj<62&&B.t>2.2&&hip(B.s[0]-J.x,B.s[1]-J.y)>2.6){const a=Math.atan2(B.s[1]-J.y,B.s[0]-J.x)+rz(-.8,.8);this.vuela(B,[J.x+Math.cos(a)*1.9,J.y+Math.sin(a)*1.9],{R:.8,H:1.2+dj*.10,T:.9+dj*.09,r:1.35});B.sig=1}
        else if(B.sig&&!mani){B.sig=0;const L=this.d.ban.filter(s=>hip(s[0]-J.x,s[1]-J.y)>8);L.sort((a,b)=>hip(a[0]-J.x,a[1]-J.y)-hip(b[0]-J.x,b[1]-J.y));if(L[0])this.vuela(B,L[0])}}
      else if(B.t>B.dur){B.e=0;B.t=0}
      for(const p of B.L){if(n>=max)break;let pic=0,fl=0;
        if(p.e){const u=lim((B.t-p.de)/p.T,0,1);if(B.t<p.de){}else if(u>=1){p.e=0;p.x=p.x1;p.y=p.y1;p.z=p.z1;p.tx=p.x;p.ty=p.y;p.q=rz(.2,2)}else{const s=u*u*(3-2*u),se=Math.sin(Math.PI*u),a=p.w0+u*TAU*p.gi,X=p.x0+(p.x1-p.x0)*s+(Math.cos(a)-Math.cos(p.w0))*p.R*se,Y=p.y0+(p.y1-p.y0)*s+(Math.sin(a)-Math.sin(p.w0))*p.R*se,Z=p.z0+(p.z1-p.z0)*s+p.H*Math.pow(se,.72),dx=X-p.x,dy=Y-p.y;if(dx*dx+dy*dy>1e-7)p.h+=ang(Math.atan2(dy,dx)-p.h)*Math.min(1,9*dt);p.x=X;p.y=Y;p.z=Z;p.f+=dt*(u<.25||u>.82?46:34);p.ab=Math.min(1,p.ab+dt*9);const pl=u>.35&&u<.8&&Math.sin(p.f*.09+p.w0)>.35;fl=pl?.28:p.f}}
        if(!p.e){p.ab=Math.max(0,p.ab-dt*5);p.q-=dt;const dx=p.tx-p.x,dy=p.ty-p.y,d=hip(dx,dy);if(p.q<0){p.q=rz(1.2,5);const R=B.sig?1.5:3.2,a=rz(0,TAU),l=Math.sqrt(Math.random())*R;p.tx=B.s[0]+Math.cos(a)*l;p.ty=B.s[1]+Math.sin(a)*l;p.co=Math.random()<(B.sig?.85:.62)}
          if(d>.05&&p.q>0){const vv=(p.co?.28:.55)*dt;p.h+=ang(Math.atan2(dy,dx)-p.h)*Math.min(1,7*dt);p.x+=Math.cos(p.h)*Math.min(vv,d);p.y+=Math.sin(p.h)*Math.min(vv,d);p.f+=dt;p.z=alto(p.x,p.y);pic=.10*Math.sin(p.f*22)}else if(p.co){p.f+=dt;pic=Math.max(0,Math.sin(p.f*(B.sig?9:5)))**2}fl=0}
        if(hip(p.x-J.x,p.y-J.y)<(p.e?130:62)){M.compose(v.set(p.x,p.z,-p.y),r.setFromAxisAngle(UP,p.h),w.setScalar(p.k*1.12));this.av.setMatrixAt(n,M);this.av.setColorAt(n,p.col);A[n*3]=p.ab;A[n*3+1]=fl;A[n*3+2]=pic;n++}}}
    for(const g of this.gav){if(n>=max)break;g.w+=g.v/g.R*dt;g.f+=dt;const a=g.w,x=g.cx+Math.cos(a)*g.R,y=g.cy+Math.sin(a*1.0)*g.R*.8,z=alto(x,y)+g.H+Math.sin(g.f*.4)*1.8,hd=Math.atan2(Math.cos(a)*.8*Math.sign(g.v),-Math.sin(a)*Math.sign(g.v)),bat=Math.sin(g.f*.8+g.R)>.1;r.setFromAxisAngle(UP,hd).multiply(this.r2.setFromAxisAngle(X_,.38*Math.sign(g.v)));M.compose(v.set(x,z,-y),r,w.setScalar(g.k));this.av.setMatrixAt(n,M);this.av.setColorAt(n,BL);A[n*3]=1;A[n*3+1]=bat?g.f*11:.22+.05*Math.sin(g.f*2);A[n*3+2]=0;n++}
    this.av.count=n;this.av.visible=n>0;if(n){this.av.instanceMatrix.needsUpdate=true;this.av.instanceColor.needsUpdate=true;this.iA.needsUpdate=true}}

  // --- Perros
  arbol(x,y,R){let m=R,q=null;const i=x>>3,j=y>>3;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const o of this.ar.get((i+a)+','+(j+b))||[]){const d=hip(o[0]-x,o[1]-y);if(d<m){m=d;q=o}}return q}
  cachorro(p,l,a){const C=['#e8dcc4','#5a3a22','#1c1917','#b98a54','#f2eee6','#8a5a34','#6b6660','#c9a070'];const c=new T.Color(rnd(C)),k=rnd([.50,.58,.72,.85,1,1.12]);return{x:p.x+rz(-.6,.6),y:p.y+rz(-.6,.6),h:p.h,v:0,f:rz(0,9),l,a,k,lar:rz(.92,1.14),col:c,co:rz(0,9),hu:0,ti:rz(2,9)}}
  perros(dt){const{J,gente:G,son,cli}=this.c,h=cli.h,cor=this.co.geometry.attributes.position,P=cor.array,B=this.iB.array,M=this.m,v=this.v,w=this.w,r=this.r;let n=0,s=0,pas=0,due=0;for(const p of G.g)if(p.perros){p.perros.length>2?pas++:due++}
    const madr=h<6||h>23;this.som=[];
    for(const p of G.g){if(p.cal===undefined){p.cal=1;const q=Math.random();if(!p.zo&&pas<1&&q<.10&&h>8&&h<19&&this.tipo===0&&hip(p.x-J.x,p.y-J.y)>14){pas++;const N=rz(4,7)|0;p.perros=[];for(let i=0;i<N;i++)p.perros.push(this.cachorro(p,(i/(N-1)-.5)*2.1,rz(.9,1.7)));p.v=rz(.85,1.0)}else if(q<.17&&due<(madr?1:5)){due++;p.perros=[this.cachorro(p,rz(.4,.8)*(Math.random()<.5?-1:1),rz(.3,1.1))]}}
      if(!p.perros)continue;const dj=hip(p.x-J.x,p.y-J.y);
      // cada tanto el perro encuentra un árbol y el dueño espera
      if(p.esp>0){p.esp-=dt;p.vel=0;if(p.esp<=0||p.re){p.v=p.v0||1;p.esp=0;p.arb=null}}else if((p.tar=(p.tar??rz(3,12))-dt)<0){p.tar=rz(7,20);const o=!p.re&&this.arbol(p.x,p.y,2.5);if(o){p.v0=p.v;p.v=0;p.esp=rz(3,6);p.arb=o}}
      const c=Math.cos(p.h),z=Math.sin(p.h),hu=p.re?.k==='huye';
      p.perros.forEach((d,i)=>{let tx=p.x+c*d.a-z*d.l,ty=p.y+z*d.a+c*d.l,ol=0;if(p.arb&&i===0){const a=Math.atan2(p.y-p.arb[1],p.x-p.arb[0])+.7;tx=p.arb[0]+Math.cos(a)*.62*d.k;ty=p.arb[1]+Math.sin(a)*.62*d.k;ol=1}else if(p.esp>0){tx=p.x+c*d.a*.7-z*d.l+.12*Math.sin(this.t*.5+d.co);ty=p.y+z*d.a*.7+c*d.l}
        const dx=tx-d.x,dy=ty-d.y,l=hip(dx,dy);if(l>7){d.x=tx;d.y=ty}const V=l<.10?0:Math.min(hu?6:3.4,l*2.6);d.v+=(V-d.v)*Math.min(1,7*dt);if(l>.06&&d.v>.05){d.h+=ang(Math.atan2(dy,dx)-d.h)*Math.min(1,8*dt);const m=Math.min(l,d.v*dt);let x=d.x+dx/l*m,y=d.y+dy/l*m;if(!choca(x,y,.12)){d.x=x;d.y=y}else{d.x+=(p.x-d.x)*Math.min(1,2*dt);d.y+=(p.y-d.y)*Math.min(1,2*dt)}}else if(ol)d.h+=ang(Math.atan2(p.arb[1]-d.y,p.arb[0]-d.x)-d.h)*Math.min(1,5*dt);
        d.f+=d.v*dt*7.2/d.k;d.hu+=((ol&&d.v<.4?1:0)-d.hu)*Math.min(1,5*dt);d.co+=dt*(d.v>.4?13:8);
        if((d.ti-=dt)<0&&dj<26){d.ti=rz(7,26);if(Math.random()<.5)this.ladra(d)}if(dj<3.4&&this.vj>5&&!(d.ld>this.t)){d.ld=this.t+5;this.ladra(d)}
        if(dj>74||n>=this.np)return;d.z=alto(d.x,d.y);M.compose(v.set(d.x,d.z,-d.y),r.setFromAxisAngle(UP,d.h),w.set(d.k*d.lar,d.k,d.k));this.pm.setMatrixAt(n,M);this.pm.setColorAt(n,d.col);B[n*3]=Math.sin(d.f)*Math.min(.62,d.v*.42);B[n*3+1]=d.co;B[n*3+2]=d.hu*1.05+.12*Math.sin(d.f*2)*Math.min(1,d.v);n++;if(dj<30)this.som.push({x:d.x,y:d.y});
        // correa: de la mano al collar, con un poco de panza
        if(dj<40){const zp=p.zs??alto(p.x,p.y),lm=d.l<0?-1:1,ax=p.x+c*.10-z*.24*lm,ay=p.y+z*.10+c*.24*lm,az=zp+.86*p.k,bx=d.x+Math.cos(d.h)*.17*d.k,by=d.y+Math.sin(d.h)*.17*d.k,bz=d.z+.46*d.k,flo=Math.max(.02,.30-.18*hip(ax-bx,ay-by));let ox=ax,oy=ay,oz=az;for(let j=1;j<=4;j++){const u=j/4,X=ax+(bx-ax)*u,Y=ay+(by-ay)*u,Z=az+(bz-az)*u-flo*4*u*(1-u);P.set([ox,oz,-oy,X,Z,-Y],s*3);s+=2;ox=X;oy=Y;oz=Z}}})}
    for(const d of this.sueltos?.()||[]){if(n>=this.np||hip(d.x-J.x,d.y-J.y)>74)continue;M.compose(v.set(d.x,d.z,-d.y),r.setFromAxisAngle(UP,d.h),w.set(d.k*d.lar,d.k,d.k));this.pm.setMatrixAt(n,M);this.pm.setColorAt(n,d.col);B[n*3]=Math.sin(d.f)*Math.min(.62,d.v*.42);B[n*3+1]=d.co;B[n*3+2]=d.hu*1.05+.12*Math.sin(d.f*2)*Math.min(1,d.v);n++;this.som.push({x:d.x,y:d.y})}
    this.pm.count=n;this.pm.visible=n>0;this.co.geometry.setDrawRange(0,s);this.co.visible=s>0;if(n){this.pm.instanceMatrix.needsUpdate=this.pm.instanceColor.needsUpdate=this.iB.needsUpdate=true}if(s)cor.needsUpdate=true}
  ladra(d){this.c.son.corto('ladrido'+(d.k<.7?1:d.k>.95?2:0),{x:d.x,y:d.y,z:(d.z||0)+.4,ref:5,v:.55,r:rz(.9,1.12)*(d.k<.55?1.12:1)})}

  // --- Puestos, músicos y teatros
  abierto(q){const h=this.c.cli.h,k=q.k,ti=this.tipo,llu=this.c.cli.a.llu||0;if(q.vac>this.t||h<k.h[0]||h>k.h[1])return false;if(k.seco&&llu>.25)return false;if(k.lab&&ti)return false;if(ti===2&&/^(f1|f2|g1|m1|r2|m2)$/.test(q.id))return false;return true}
  uno(q,lx,ly,g,mas={},fig){const c=Math.cos(q.h),s=Math.sin(q.h),x=q.x+c*lx-s*ly,y=q.y+s*lx+c*ly;return{x,y,z:alto(x,y),h:q.h+g,vel:0,f:rz(1.5,2.9),...vestir(true,fig),par:null,...mas}}
  armar(q){const t=q.t;if(!q.g){const g=q.g=new T.Group();this.GP[t]||=PIEZAS[t]().fin();const m=new T.Mesh(this.GP[t],this.M);m.receiveShadow=true;g.add(m);if(this.GC[t]){const k=new T.Mesh(this.GC[t],this.MC);g.add(k)}g.position.set(q.x,q.z,-q.y);g.rotation.y=q.h;this.g.add(g);
      const I=(n,f)=>{const m=new T.Mesh(this.GI[n]||=f(),this.M);m.matrixAutoUpdate=false;m.visible=false;this.g.add(m);return m};if(t==='bandoneon')q.ins=[I('lado',lado),I('lado',lado),I('fuelle',fuelle)];if(t==='guitarra')q.ins=[I('guitarra',guitarra)];if(t==='violin')q.ins=[I('violin',violin),I('arco',arco)]}
    const H=[/^h(3|6|7|10|4)$/],M=[/^m(4|9|6|5)$/],U=(...a)=>this.uno(q,...a);let P;
    if(t==='garrapinada')P=[U(-.62,.15,0,{pose:'parado'},/^(h[2489]|h10|m[236])$/)];else if(t==='flores')P=[U(-.86,-.35,0,{pose:'parado'},/^(m[23689]|h4)$/)];else if(t==='manta')P=[U(-.95,0,0,{pose:'sentado',asi:.44},/^(m1|m2|m10|h1|h9|h5)$/)];
    else if(t==='lustra')P=[U(-.42,0,0,{pose:'sentado',asi:.48},/^h[67]$/),U(.62,0,Math.PI,{pose:'sentado',asi:.29,incl:{}},/^h(2|8|10|4)$/)];else if(t==='cafe')P=[U(-.58,0,0,{pose:'parado'},/^(h[2489]|m2)$/)];
    else if(t==='bandoneon')P=[U(-.02,0,0,{pose:'sentado',asi:.46,arma:6,toca:.01},H[0])];else if(t==='guitarra')P=[U(0,0,0,{arma:8,toca:.01},/^(h[1359]|m1)$/)];else if(t==='violin')P=[U(0,0,0,{arma:9,toca:.01},/^(m[1249]|m10|h3)$/)];
    else P=[U(0,0,0,{tan:1},/^h[67]$/),U(.4,0,Math.PI,{tan:-1},/^m[56]$/)];
    for(const p of P){p.dq_=0;p.pu=q}if(t==='bandoneon'||t==='violin')P[0].k=1;if(q.p){const f=lim(this.f.g*1.1+.25,.2,1),B=q.p.filter(()=>Math.random()<f*.72);for(const[x,y,h]of B)P.push({x,y,z:alto(x,y),h:h+rz(-.2,.2),vel:0,pose:'parado',f:rz(0,6),...vestir(true),publico:1,pu:q})}
    q.per=P;if(q.k.r)agregarPoste(q.x,q.y,q.k.r);q.ab=true;q.g.visible=true;q.to=rz(0,20);q.ap=rz(14,40)}
  cerrar(q){if(!q.ab)return;q.ab=false;q.per=null;if(q.k.r)quitarPoste(q.x,q.y);if(q.g)q.g.visible=false;for(const i of q.ins||[])i.visible=false}
  /** si viene un auto encima, la gente del puesto deja todo y corre */
  espantar(q,a){const{gente:G,reac}=this.c;for(const p of q.per||[]){let m=1e9,r=null,s0=0;for(const R of G.r)if(hip(R.x-p.x,R.y-p.y)<150+R.l*.12)for(let s=0;s<R.l;s+=9){const[x,y]=G.en(R,s),d=hip(x-p.x,y-p.y);if(d<m){m=d;r=R;s0=s}}if(!r||m>45)continue;const{fig,m:mu,piel,ropa,pant,cp,calz,cex,ag,k,par}=p,n={fig,m:mu,piel,ropa,pant,cp,calz,cex,ag,k,par,x:p.x,y:p.y,h:p.h,r,s:s0,d:Math.random()<.5?1:-1,v:rz(1,1.5),o:0,f:0,ex:0,ey:0,cal:1};G.g.push(n);reac.huir(n,Math.atan2(p.y-a.y,p.x-a.x)+rz(-.6,.6),rz(2,3.4),rz(4.4,5.6))}if(q.per?.length)reac.voz('susto',q.per[0],.7);q.vac=this.t+70;const v=q.g;this.cerrar(q);if(v&&q.k.r)v.visible=true,q.solo=1}
  puestos(dt){const{J,auto,reac,son}=this.c,a=auto(),man=a&&!a.pas&&!a.alas&&Math.abs(a.v||0)>3;let olla=null,mo=60;
    for(const q of this.q){q.dj=hip(q.x-J.x,q.y-J.y);if(q.solo&&this.t>q.vac-.1){q.solo=0;if(!q.ab)q.g.visible=false}if(q.dj>(q.ab?150:128)){if(q.ab)this.cerrar(q);else if(q.g)q.g.visible=false;continue}const si=this.abierto(q);if(si&&!q.ab&&(q.dj>24||!q.ya||this.t<2)){q.ya=1;this.armar(q)}else if(!si&&q.ab)this.cerrar(q);if(!q.ab)continue;
      if(man){const c=Math.cos(a.h),s=Math.sin(a.h),dx=q.x-a.x,dy=q.y-a.y,f=(dx*c+dy*s)*Math.sign(a.v),l=Math.abs(-dx*s+dy*c);if(f>-2&&f<4+Math.abs(a.v)*.8&&l<3.6){this.espantar(q,a);continue}}
      const k=q.k,p=q.per[0];if((q.t==='garrapinada'||q.t==='parrilla')&&q.dj<mo){mo=q.dj;olla=q}
      if(k.voz&&q.dj<24&&!a?.v&&(q.tv-=dt)<0){q.tv=rz(11,24);reac.dice(p,rnd(k.voz),2.8);if(q.dj>2)son.corto('pregon'+(p.m?1:0),{x:p.x,y:p.y,z:p.z+1.6,ref:4.5,v:.6,r:rz(.94,1.06)})}
      if(k.musica){for(const p of q.per)if(p.toca)p.toca+=dt;if((q.ap-=dt)<0){q.ap=rz(38,60);const n=q.per.filter(p=>p.publico).length;if(n>1&&q.dj<40)son.corto('aplauso',{x:q.x,y:q.y,z:q.z+1.2,ref:7,v:.16+.07*n})}
        if(q.t==='tango'){const[A,B]=q.per,t=this.t*.42+q.x,cx=q.x+Math.cos(t*.7)*1.0,cy=q.y+Math.sin(t*.7)*.85,g=t*1.15+.35*Math.sin(t*2.6);for(const[p,s]of[[A,1],[B,-1]]){p.x=cx-Math.cos(g)*.20*s;p.y=cy-Math.sin(g)*.20*s;p.h=g+(s>0?0:Math.PI);p.z=alto(p.x,p.y);p.f=this.t*2.35+(s>0?0:Math.PI)}}}}
    this.va.visible=!!olla;if(olla){const pa=olla.t==='parrilla',c=Math.cos(olla.h),s=Math.sin(olla.h),de=pa?.72:.24,x=olla.x-c*.02+s*de,y=olla.y-s*.02-c*de,e_=pa?2.6:1,P=this.va.geometry.attributes.position;for(let i=0;i<9;i++){const u=(this.t*.34+i/9)%1;P.setXYZ(i,x+(Math.sin(i*5+this.t*.8)*.10*u+u*u*.25)*e_+(pa?c*.55*u:0),olla.z+(pa?1.55:1.05)+u*.95*(pa?1.9:1),-(y+Math.cos(i*7+this.t*.6)*.10*u*e_+(pa?s*.55*u:0)))}this.va.material.size=pa?1.15:.42;this.va.material.opacity=pa?.42:.34;P.needsUpdate=true}}
  teatros(){const{J}=this.c,f=this.f.t;for(const q of this.tea){q.dj=hip(q.x-J.x,q.y-J.y);if(f<.02||q.dj>95){if(q.L&&(q.dj>120||f<.02))q.L=null;continue}if(!q.L)q.L=q.p.map(([x,y,h],i)=>({x,y,z:alto(x,y),h:h+rz(-.25,.25),vel:0,pose:'parado',f:rz(0,6),...vestir(true,Math.random()<.6?ELEGANTE:undefined),u:(i>>1)/(q.p.length/2)*.98+.01}))}
    // charlas sueltas en la vereda
    if((this.tc=(this.tc??5)-.25)<0){this.tc=rz(4,9);const q=this.tea.find(q=>q.L&&q.dj<16);if(q){const L=q.L.filter(p=>p.u<f&&hip(p.x-J.x,p.y-J.y)<9);if(L.length)this.c.reac.dice(rnd(L),rnd(this.c.cli.h>21.5?SALIDA:CHARLA))}}}
  tablas(){const CO=['#c84a32','#2f7f86','#e0b23c','#7a4fb0','#22262e'],o=this.tabl,c=this.kolor||=new T.Color();let n=0;for(const p of this.c.gente.g){if(!p.sk||n>=16)continue;const z=alto(p.x,p.y),h=p.h;this.m.compose(this.v.set(p.x,(p.zs??z)+.004,-p.y),this.r.setFromAxisAngle(UP,h),this.w.set(1,1,1));o.setMatrixAt(n,this.m);o.setColorAt(n++,c.set(CO[p.sk-1]))}o.count=n;if(n){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}}
  /** instrumentos en las manos de cada músico */
  instrumentos(){const m=this.m,X=this.v,Y=this.w,Z=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),pon=(o,p,x,y,s=1)=>{X.copy(x).normalize();Z.crossVectors(X,y).normalize();Y.crossVectors(Z,X);o.matrix.makeBasis(X,Y,Z).setPosition(p);if(s!==1)o.matrix.scale(new T.Vector3(s,s,s));o.matrixWorldNeedsUpdate=true;o.visible=true};
    for(const q of this.q){if(!q.ins||!q.ab)continue;const p=q.per[0];if(q.dj>60||!p.mano||!p.dib){for(const i of q.ins)i.visible=false;continue}const c=Math.cos(p.h),s=Math.sin(p.h),fr=new T.Vector3(c,0,-s),iz=new T.Vector3(-s,0,-c),up=UP;a.setFromMatrixPosition(p.manoI);b.setFromMatrixPosition(p.mano);
      if(q.t==='bandoneon'){const d=a.distanceTo(b)/2-.035,ce=a.clone().add(b).multiplyScalar(.5),e=a.clone().sub(b).normalize();const pn=(o,k,z)=>{o.matrix.makeBasis(fr,new T.Vector3().crossVectors(e,fr).normalize(),e.clone()).setPosition(ce.clone().addScaledVector(e,k));if(z)o.matrix.scale(new T.Vector3(1,1,z));o.matrixWorldNeedsUpdate=true;o.visible=true};pn(q.ins[0],d);pn(q.ins[1],-d);pn(q.ins[2],0,Math.max(.05,(d-.036)*2))}
      else if(q.t==='guitarra'){const ce=new T.Vector3(p.x,p.z+1.02*p.k,-p.y).addScaledVector(fr,.21).addScaledVector(iz,-.07),di=a.clone().addScaledVector(fr,.02).sub(ce);const y=up.clone();X.copy(di).normalize();Z.copy(fr).addScaledVector(X,-fr.dot(X)).normalize();Y.crossVectors(Z,X);q.ins[0].matrix.makeBasis(X,Y,Z).setPosition(ce);q.ins[0].matrixWorldNeedsUpdate=true;q.ins[0].visible=true}
      else{const ce=new T.Vector3(p.x,p.z+1.44*p.k,-p.y).addScaledVector(fr,.12).addScaledVector(iz,.09),di=a.clone().sub(ce).normalize();ce.addScaledVector(di,.13);X.copy(di);Z.copy(up).addScaledVector(X,-up.dot(X)).normalize();Y.crossVectors(Z,X);q.ins[0].matrix.makeBasis(X,Y,Z).setPosition(ce);q.ins[0].matrixWorldNeedsUpdate=true;q.ins[0].visible=true;const cu=ce.clone().addScaledVector(X,.03).addScaledVector(Z,.045);pon(q.ins[1],b,cu.sub(b),up)}}}
  /** el músico más cercano que se oye desde acá */
  suena(){const{J,modo}=this.c;if(J.int)return this.c.inte?.()?.suena()??null;if(modo.juega||J.sub||J.mir||J.modo==='volar'&&J.z>60)return null;let m=52,q=null;for(const o of this.q)if(o.ab&&o.k.musica&&o.dj<m){m=o.dj;q=o}return q?{n:q.k.musica,x:q.x,y:q.y,v:4.5/(4.5+Math.max(0,m-4.5))*lim((52-m)/14,0,1)*(J.gal?.3:1)}:null}

  // --- Tecla F
  cerca(){const{J,auto,modo}=this.c;if(modo.juega||auto()||J.modo!=='pie'||J.sub||J.boca||J.int||J.mir)return null;let m=1e9,o=null;for(const q of this.q){if(!q.ab||q.dj>5)continue;const l=q.k.musica?1.5:q.t==='lustra'?.4:q.t==='manta'?.7:q.t==='parrilla'?1.5:.9,d=hip(q.x+Math.cos(q.h)*l-J.x,q.y+Math.sin(q.h)*l-J.y);if(d<(q.k.musica?2.3:1.75)&&d<m){m=d;o=q}}return o}
  aviso(){const q=this.cerca();if(!q)return null;if(q.k.musica)return[`Dejar una moneda, ${plata(200)}`,'Dejar'];if(q.t==='manta'&&this.c.par.d.recu?.includes(q.id))return null;if(q.t==='flores'&&this.c.J.flor>0)return null;return[`Comprar ${q.k.que}, ${plata(q.k.pre)}`.replace('Comprar una lustrada','Lustrarse los zapatos'),q.t==='lustra'?'Lustrar':'Comprar']}
  accion(){const q=this.cerca();if(!q||!this.aviso())return false;const{J,par,son,reac}=this.c,d=par.d,pre=q.k.musica?200:q.k.pre,p=q.per[0];if(d.plata<pre){par.nota('No te alcanza la plata',`Tenés ${plata(d.plata)}. Con la tecla J podés hacer encargos.`,5);return true}
    d.plata-=pre;son.corto('moneda',{v:.6});par.pintar();const dice=t=>{p.dq=0;reac.dice(p,t,3)};
    if(q.k.musica){dice(rnd(GRACIAS));if(q.per.filter(p=>p.publico).length>1)son.corto('aplauso',{x:q.x,y:q.y,ref:7,v:.45,ret:.5});d.monedas=(d.monedas||0)+1;if(d.monedas===1)par.nota('Una moneda para el músico','En la calle Florida, en las plazas, en Corrientes y junto al Puente de la Mujer hay más.',6)}
    else if(q.t==='garrapinada'){J.mani=75;dice('Que la disfrute.');par.nota('Garrapiñada','Caminá despacio por una plaza: las palomas te van a seguir un rato.',6)}
    else if(q.t==='cafe'){J.cafe=90;dice('Cuidado, que quema.');par.nota('Un café al paso','Durante un minuto y medio caminás y corrés más rápido.',5)}
    else if(q.t==='parrilla'){J.cafe=75;d.choris=(d.choris||0)+1;dice(rnd(['¿Con chimichurri?','Ahí sale, completo.','Que lo disfrute.']));par.nota('Un choripán','Con la panza llena caminás y corrés más rápido por un rato.',5)}
    else if(q.t==='flores'){J.flor=150;dice('Póngalas en agua fresca.');par.nota('Un ramo de flores','Andá a pie: la gente te va a decir algo.',5)}
    else if(q.t==='lustra'){reac.calor=0;dice('Quedaron como espejo.');par.nota('Zapatos lustrados',reac.nivel?'Pero la policía te sigue buscando.':'Así, prolijo, la policía se olvida de lo que hiciste.',5)}
    else{(d.recu||=[]).push(q.id);const n=d.recu.length;par.nota('Compraste '+RECUERDO[q.id],n<5?`Llevás ${n} de 5 recuerdos. Cada manta vende uno distinto.`:'¡Tenés los cinco recuerdos! Te ganaste un premio.',7);dice('¡Buena elección!');if(n===5){par.cobrar(12000);son.corto('triunfo',{v:.8,ret:.6})}}
    par.guardar();return true}

  // --- Cada cuadro
  act(dt){const{J,modo,gente:G,auto}=this.c;this.t+=dt;const no=modo.juega,ad=J.sub||!!J.int;
    if(no){if(!this.fue){this.fue=1;for(const q of this.q)this.cerrar(q);this.ban=[];this.gav=[];for(const q of this.tea)q.L=null;G.asis=1;this.per.length=0;G.calle=null;this.g.visible=false;this.som=[];J.mani=J.cafe=J.flor=0}return}
    if(this.fue){this.fue=0;this.salto=1;this.lla=0}G.calle=this.per;this.g.visible=!ad;const v=hip(J.x-this.u[0],J.y-this.u[1])/Math.max(dt,.001);if(v*dt>25){for(const q of this.q)q.ya=0;this.lla=0;this.ban=[]}if(v<60)this.vj+=((J.modo==='pie'?v:0)-this.vj)*Math.min(1,10*dt);this.u=[J.x,J.y];for(const k of['mani','cafe','flor'])if(J[k]>0)J[k]-=dt;this.ruido=Math.max(0,(this.ruido||0)-dt);
    this.hora(dt);if(ad){this.per.length=0;this.som=[];return}
    this.puestos(dt);this.aves(dt);this.perros(dt);
    if((this.tl-=dt)<0){this.tl=.25;this.teatros();const L=[];for(const q of this.q)if(q.ab&&q.dj<72)for(const p of q.per)L.push([p,hip(p.x-J.x,p.y-J.y)-(p.publico?0:20)]);for(const q of this.tea)if(q.L)for(const p of q.L)if(p.u<this.f.t){const d=hip(p.x-J.x,p.y-J.y);if(d<72)L.push([p,d])}for(const p of this.per)p.dib=0;L.sort((a,b)=>a[1]-b[1]);this.per.length=0;for(const[p]of L.slice(0,this.c.integ?26:48)){p.dib=1;this.per.push(p)}
      if(J.flor>0&&!auto()&&Math.random()<.10){const p=G.g.find(p=>!p.re&&hip(p.x-J.x,p.y-J.y)<4);if(p)this.c.reac.dice(p,rnd(FLOR))}}
  }
  dibujar(){if(!this.c.modo.juega&&this.g.visible){this.instrumentos();this.tablas()}}
  /** manchas de sombra para lo que no es peatón */
  sombras(){return this.c.modo.juega?[]:[...this.per,...this.som||[]]}
}
const X_=new T.Vector3(1,0,0);
