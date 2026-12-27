// «El vals que faltaba»: once pasos encadenados por el Colón, Güerrín, el Luna Park, el Cervantes, la línea D y el mirador de la Güemes.
import * as T from 'three';
import {alto,altoC,choca,piso,libreCerca} from './mundo.js';
import {plata,lejos} from './partida.js';
import {Charla} from './charla.js';
import {Box,Piano} from './acto.js';
const hip=Math.hypot,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=a=>a[Math.random()*a.length|0];
const reloj=s=>{s=Math.max(0,Math.ceil(s));return`${s/60|0}:${String(s%60).padStart(2,'0')}`};
/** personajes inventados: nombre, figura y colores */
const GENTE={beba:{n:'Beba Lamas',f:'m8',ropa:'#8a3a52'},cacho:{n:'Don Cacho Bonfanti',f:'h14',cp:'#b9b6b0',ropa:'#f1efe8'},toro:{n:'«Toro» Ledesma',f:'h10',ropa:'#5a6b8c',pant:'#8c8c92'},delfina:{n:'Delfina Arce',f:'m9',cp:'#c9c5bd',ropa:'#5a2a6e'},ulises:{n:'Ulises Ferro',f:'h6',ropa:'#c8d0dc'},baigorri:{n:'Baigorri',f:'h3',cp:'#5b5650',ropa:'#3a1f2a'},amadeo:{n:'Amadeo Quiroga',f:'h7',ropa:'#a8a8a8'}};
const NOM=Object.fromEntries(Object.entries(GENTE).map(([k,g])=>[k,g.n]));
const PIBE={id:'pibe',n:'Nahuel Sosa',a:'el Pibe de Ledesma',vi:104,fu:9,rit:1.35,avi:.42,gua:.34,pre:0,x:'El pupilo del Toro. Todavía avisa los golpes, pero no se cansa.',col:'#1f6a5a'};

const T1=[['beba','Vos no sos de la orquesta. Mejor. A los de la orquesta ya les pregunté.'],['yo','¿Qué les preguntó?'],
  ['beba','Por un vals. Soy Beba Lamas, cuarenta años de apuntadora en esta casa. Les soplé la letra a todos, y ahora la que necesita que le soplen soy yo.'],
  ['beba','En 1962 éramos cuatro amigos y un pianista. El pianista, Amadeo Quiroga, nos escribió un vals en una mesa de Güerrín. Eran cuatro páginas, y nos dio una a cada uno.'],
  ['yo','¿Separadas?'],['beba','Para que tuviéramos que juntarnos a tocarlo. No nos juntamos nunca más.'],
  ['beba','Amadeo cumple noventa esta noche y viene a la función de las nueve. Acá está mi página. Faltan la de Cacho, la del Toro y la de Delfina.'],
  {op:[['Se las consigo.',[['beba','Eso mismo dijo Amadeo del vals, y tardó un año. Vos tenés hasta las nueve.']]],['¿Y yo qué gano?',[['beba','Escuchar un vals que no escuchó nadie. Y, conociendo a Cacho, alguna porción.']]]]},
  ['beba','Empezá por Cacho Bonfanti, en Güerrín. Si el horno está prendido, está él.']];
const T2=[['cacho','¿Muzzarella o fugazzeta? Rápido, que se me quema la de atrás.'],['yo','Vengo de parte de Beba Lamas. Por el vals.'],['cacho','Beba. Sesenta y cuatro años, y manda a alguien a pedir.'],
  ['cacho','La hoja la tengo. Estuvo todo este tiempo detrás de la caja, al lado de la habilitación. Nadie me la pidió nunca. La habilitación, sí.'],
  ['cacho','Te la doy. Pero hoy me faltó el repartidor y hay tres pedidos saliendo. Llevalos en bici, y que lleguen calientes. La pizza fría es otra comida.'],
  {op:[['Dame la bici.',[['cacho','Está en la puerta. Si pinchás, cantá bajito.']]],['¿Y si llegan frías?',[['cacho','Entonces hago otras tres y las llevás de nuevo. Acá el que se cansa no soy yo.']]]]}];
const T2B=[['cacho','Las hice de nuevo. Esta vez doblá sin mirar las vidrieras.']];
const T3=[['cacho','Tres timbres, tres propinas y ninguna queja. ¿No buscás trabajo?'],['yo','Busco una página.'],
  ['cacho','Página dos. Tiene una mancha de aceite en el octavo compás. Habrá tapado algo, pero no me acuerdo qué.'],
  ['cacho','Ahora andá a ver al Toro Ledesma, al Luna Park. Hace años que dejó el box, pero nadie se animó a avisarle.']];
const T4=[['toro','Correte del medio, que estoy buscando a uno que me faltó.'],['yo','Vengo por la página tres.'],['toro','¿Te manda Beba? ¿Y Cacho te dio la suya? Se está ablandando, Cacho.'],
  ['toro','Yo a esa hoja la gané. Amadeo me la trajo la noche que perdí acá, por puntos, con todo el estadio en contra. Me dijo: «Tres minutos en tres por cuatro, Toro. Es un round».'],
  ['toro','Hacemos así. Mi pupilo se quedó sin rival. Subís, y si terminás de pie, la hoja es tuya. Ganar no hace falta.'],
  {op:[['Vamos.',[['toro','Los guantes están en el rincón. Mirale el hombro al Pibe: siempre avisa.']]],['¿Pega fuerte?',[['toro','Pega como un chico bien educado. Avisa, pide permiso y después pega.']]]]}];
const T4B=[['toro','Un nocaut se le perdona a cualquiera. Dos también. Cubrite más y tirá menos. ¿Subís?'],{op:[['Subo.',[]],['Dame un rato.',[['toro','Acá estoy. Estuve acá desde 1961.']],'no']]}];
const T4C=[['toro','Bajá despacio. ¿Cuántos dedos ves? No importa, yo tampoco los cuento.'],['toro','Página tres. La llevé adentro de la venda en once peleas. Gané ocho.'],['toro','La que falta la tiene Delfina Arce, en el Cervantes. Si te hace esperar, es que le caíste bien.']];
const T5=[['delfina','No, no. Volvé hasta la puerta y entrá como si me trajeras una mala noticia.'],['yo','Vengo por el vals de Amadeo.'],['delfina','Ah. Entonces la mala noticia la tengo yo.'],
  ['delfina','La semana pasada vino un señor Baigorri, coleccionista. Traía guantes blancos, y a mí la gente con guantes blancos me puede. Se llevó la página cuatro para tasarla.'],
  ['delfina','No volvió. Ayer salió el aviso: esta noche remata el vals completo. Las cuatro páginas. No sé de dónde piensa sacar las otras tres.'],['yo','Las tengo yo.'],
  ['delfina','Entonces a esta hora también te está buscando a vos. Qué buen segundo acto.'],
  {op:[['¿Cómo lo encuentro?',[]],['¿No le firmó un recibo?',[['delfina','Me firmó un programa de mano. Con dedicatoria.']]]]},
  ['delfina','Hablá con Ulises Ferro. Cuida el mirador de la galería Güemes, y desde ahí arriba sabe quién estaciona en doble fila de acá al río. A esta hora toma el subte en Tribunales. Lo encontrás en el andén.']];
const T6=[['ulises','Si me vas a preguntar por la combinación, es la que viene.'],['yo','Me manda Delfina Arce. Busco a un tal Baigorri.'],['ulises','Auto bordó, siempre apurado, siempre mal estacionado. Desde el mirador lo veo llegar antes que él.'],
  {op:[['¿Me llevás?',[]],['¿Está permitido subir?',[['ulises','Con entrada, sí. Con Delfina, no hace falta.']]]]},['ulises','Bajamos en Catedral, son dos estaciones. Si viene lleno, respirá por turnos.']];
const T8=[['ulises','Mirá lo que es esto. Vengo todos los días y todos los días me parece que agregaron un edificio.'],['yo','¿Y Baigorri?'],['ulises','Ahí abajo. El bordó. ¿Ves que dobló sin poner el giro? Ese es.'],
  ['ulises','En la puerta hay un auto de la administración, con las llaves puestas. Ponételo a la par y no lo sueltes: es de los que se cansan primero.'],{op:[['Bajo ya.',[]],['¿Y si lo choco?',[['ulises','¿Al de él o al nuestro? No me contestes. Bajá.']]]]}];
const T9=[['baigorri','¡Está bien, está bien! ¿Quién le enseñó a manejar así?'],['yo','La página cuatro.'],['baigorri','La iba a devolver. Después del remate.'],
  ['baigorri','Seamos razonables. Usted tiene tres páginas, y yo, un comprador. Le ofrezco cincuenta mil por cada una y acá no pasó nada.'],
  {op:[['No están en venta.',[['baigorri','Todo está en venta. Lo que pasa es que hay dueños lentos.'],['yo','La página.']]],['¿Cincuenta mil?',[['baigorri','Sesenta. Y es mi última palabra.'],['yo','La mía es «página».']]]]},
  ['baigorri','Tome. Y sepa que en el octavo compás falta una nota. Se lo digo como experto.']];
const T10=[['beba','Las cuatro. Las cuatro juntas. Cacho cerró media hora antes, el Toro se puso saco y Delfina ya entró tres veces.'],['amadeo','¿Quién lo va a tocar? Yo no. A estas manos se les olvidó. A las orejas, no.'],
  {op:[['Lo toco yo.',[]],['¿No hay un pianista?',[['beba','Hay uno. Tiene noventa años y te está mirando.']]]]},['amadeo','Despacio, entonces. Es un vals, no una mudanza.']];
const T10B=[['amadeo','Otra vez, si querés. Yo esperé sesenta y cuatro años: puedo esperar un rato más.'],{op:[['Lo toco de nuevo.',[]],['Dame un minuto.',[],'no']]}];
const T11=[['amadeo','En el octavo compás hiciste un silencio.'],['yo','Ahí hay una mancha de aceite.'],['amadeo','La mancha es de esa noche. El silencio lo escribí después, para que hiciera juego.'],
  ['beba','Ahora hay que decidir dónde queda. Las cuatro páginas, y esta vez, juntas. Elegí vos, que las trajiste.'],
  {op:[['En el archivo del Colón.',[['beba','Con número de inventario y todo. Si algún día me lo olvido, voy a saber en qué estante me lo olvidé.']],'colon'],['En la pared de Güerrín.',[['cacho','Al lado de la habilitación. Si un día nos clausuran, que se lleven la habilitación.']],'guerrin'],['Con Amadeo.',[['amadeo','¿Conmigo? Yo lo sé de memoria. Pero gracias. Hacía mucho que no tenía nada para perder.']],'amadeo']]},
  ['toro','A mí dejame una copia de la tercera. Tengo un pibe que pelea el viernes.'],['delfina','Y ahora salimos todos, despacio, sin mirar al público. Así aplauden más.'],['cacho','Vos en Güerrín no pagás más. Lo digo una sola vez, pero lo anoto.']];
/** cap: capítulo; en: sala y lugar (hacia adentro, a la derecha) */
const PASOS=[
  {id:'beba',cap:'La apuntadora',q:'beba',sala:'colon',en:[6.6,.9],pide:'Hablá con Beba Lamas en el Teatro Colón',d:'Una apuntadora jubilada busca a alguien que no sea de la orquesta.'},
  {id:'cacho',cap:'Tres para llevar',q:'cacho',sala:'guerrin',en:[4.6,-.6],pide:'Hablá con don Cacho en Güerrín',d:'La página dos está en Güerrín, detrás de la caja.'},
  {id:'reparto',cap:'Tres para llevar',d:'Tres pizzas, una bici y poco tiempo.'},
  {id:'vuelta',cap:'Tres para llevar',q:'cacho',sala:'guerrin',en:[4.6,-.6],pide:'Volvé a Güerrín a buscar la página',d:'Don Cacho te debe una página.'},
  {id:'toro',cap:'Un round en tres por cuatro',q:'toro',sala:'lunapark',en:[21.4,2.2],pide:'Hablá con el Toro Ledesma en el Luna Park',d:'La página tres la tiene un exboxeador que sigue yendo a entrenar.'},
  {id:'delfina',cap:'Segundo acto',q:'delfina',sala:'cervantes',en:[6.0,.8],pide:'Hablá con Delfina Arce en el Teatro Cervantes',d:'La página cuatro la tiene una actriz.'},
  {id:'anden',cap:'Línea D',q:'ulises',pide:'Bajá a la estación Tribunales y hablá con Ulises',d:'Ulises Ferro toma el subte en Tribunales.'},
  {id:'subte',cap:'Línea D',pide:'Tomá el subte hasta Catedral',d:'Dos estaciones hasta Catedral.'},
  {id:'mirador',cap:'El mirador',q:'ulises',pide:'Subí al mirador de la galería Güemes',d:'Desde arriba se ve todo, incluso a Baigorri.'},
  {id:'corrida',cap:'Un coleccionista apurado',d:'Un auto bordó que no pone el giro.'},
  {id:'final',cap:'El vals de los cuatro',q:'amadeo',sala:'colon',en:[29.7,.2],pide:'Llevá las cuatro páginas al Teatro Colón',d:'Son casi las nueve y el piano está abierto.'}];

export class Historia{
  /** c: par, inte, J, gente, tr, sub, gua (mirador), est(), auto(), actuar, cAct, telon, son, cli, vestir, escena, ir, darAuto, darDos, vecina, botones */
  constructor(c){this.c=c;this.per={};this.t=0;c.gente.hist=[];const g=new T.ConeGeometry(.12,.26,4,1).rotateX(Math.PI);this.co=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffc83d,emissive:0xffa400,emissiveIntensity:.75,roughness:.35}));this.co.visible=false;c.escena.add(this.co)}
  get d(){return this.c.par.d.his||={i:0,pag:0}}
  get on(){return this.c.par.e?.k==='his'}
  get p(){return PASOS[Math.min(this.d.i,PASOS.length-1)]}
  persona(k,x,y,z,h){const g=GENTE[k],C=(v,m=2)=>new T.Color(v).multiplyScalar(m),p={...this.c.vestir(true,new RegExp('^'+g.f+'$')),x,y,z,h,pose:'parado',f:2.1+k.length*.05,vel:0,his:k,k:1,ag:9,par:null},gris=this.c.gente.cu.J.f[p.fig].top==='gris';if(g.cp)p.cp=C(g.cp);if(g.ropa)p.ropa=C(g.ropa,gris?2:1);if(g.pant)p.pant=C(g.pant,1);return p}
  // --- Empezar, seguir, cortar
  async empezar(){const{par}=this.c;if(!par.puede())return;if(this.d.fin)par.d.his={i:0,pag:0,veces:(this.d.veces||1)};par.dejar();this.c.$('juego').hidden=true;par.e={k:'his'};this.c.botones();this.poner(true)}
  soltar(){this.sacar();this.co.visible=false;if(this.q){this.q.apu=0;this.q.his=0;this.q=null}}
  sacar(){for(const k in this.per){const p=this.per[k];if(p.sala){const i=p.sala.per.indexOf(p);if(i>=0)p.sala.per.splice(i,1)}}this.per={};this.c.gente.hist.length=0}
  avanza(){this.d.i++;this.d.falla=0;this.sacar();this.c.par.guardar();this.poner()}
  pagina(){const{par,son}=this.c;this.d.pag++;son.corto('hoja',{v:1});son.corto('cristal',{v:.35,r:.8,ret:.15});par.nota(`Página ${this.d.pag} de 4`,'El vals de los cuatro.',5)}
  /** deja listo el paso actual: a dónde ir y qué dice el cartel */
  poner(pri){const{par,inte,sub,J,son}=this.c,p=this.p,e=par.e;e.fr=0;e.libre=0;e.v=null;e.f=null;this.lis=0;this.co.visible=false;if(pri||PASOS[this.d.i-1]?.cap!==p.cap){const C=[...new Set(PASOS.map(q=>q.cap))];par.nota(`${C.indexOf(p.cap)+1}. ${p.cap}`,p.d,7);if(!pri)son.corto('triunfo',{v:.45})}
    if(p.sala){const s=inte.S[p.sala];par.ir_(...s.q,2.2,'#ff8fb1')}
    else if(p.id==='anden'){const e=this.est('Tribunales'),b=[...sub.bocas].sort((a,b)=>hip(a.p[0]-e.x,a.p[1]-e.y)-hip(b.p[0]-e.x,b.p[1]-e.y))[0];par.ir_(b.p[0]-b.d[0]*1.2,b.p[1]-b.d[1]*1.2,2.4,'#ff8fb1')}
    else if(p.id==='subte'){const e=this.est('Catedral');par.ir_(e.x,e.y,2.4,'#ff8fb1');par.marcar(0,null)}
    else if(p.id==='mirador')par.ir_(...this.c.gue.puerta,2,'#ff8fb1');
    else if(p.id==='reparto')this.reparto();else if(p.id==='corrida')this.corrida();
    if(p.id==='final'&&(this.c.cli.h<20||this.c.cli.h>23)){this.c.cli.poner(20.6)}}
  est(n){return this.c.sub.estaciones.find(e=>e.l==='D'&&e.n.startsWith(n))}
  // --- Personajes en su lugar
  lugar(s,a,l){const{inte}=this.c;let m=1e9,q=null;for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){const A=a+i*.3,B=l+j*.3,[x,y]=inte.mundo(s,A,B);if(!inte.vale(x,y)||s.postes.some(([u,v,r])=>hip(u-x,v-y)<r+.42)||s.per.some(p=>!p.oculto&&!p.his&&p.pose!=='sentado'&&hip(p.x-x,p.y-y)<.8))continue;const d=hip(i,j);if(d<m){m=d;q=[x,y]}}return q||inte.mundo(s,a,l)}
  ubicar(k,s,a,l){const[x,y]=this.lugar(s,a,l),p=this.persona(k,x,y,s.z,s.h+Math.PI);p.sala=s;s.per.push(p);return this.per[k]=p}
  /** aparece quien haga falta cuando el jugador está cerca */
  presentes(){const{J,gente}=this.c,p=this.p,k=p.q;if(p.sala){if(J.int?.k===p.sala){if(!this.per[k]){const s=J.int;this.ubicar(k,s,...p.en);if(p.id==='final')for(const[q,a,l]of[['beba',29.8,1.5],['cacho',30.2,-1.2],['delfina',30.2,2.8],['toro',30.6,-2.5]])this.ubicar(q,s,a,l)}}else if(this.per[k])this.sacar();return}
    if(p.id==='anden'||p.id==='subte'){const e=this.c.est();if(!J.sub||!e||e.l!=='D'){if(gente.hist.length)this.sacar();return}if(p.id==='anden'&&!e.n.startsWith('Tribunales'))return;if(this.enE===e&&this.per.ulises)return;this.sacar();this.enE=e;const c=Math.cos(e.ang),n=Math.sin(e.ang),sg=this.lado(e);let x,y;if(p.id==='anden'){[x,y]=this.c.subt.anden(e,sg,4)}else{x=J.x+c*1.1+n*.5*sg;y=J.y+n*1.1-c*.5*sg}this.per.ulises=this.persona('ulises',x,y,J.z,e.ang+Math.PI);gente.hist.push(this.per.ulises);return}
    if(p.id==='mirador'){const g=this.c.gue;if(J.mir!==g){if(this.per.ulises)this.sacar();return}if(!this.per.ulises){const a=.95;this.per.ulises=this.persona('ulises',g.c[0]+3.35*Math.cos(a),g.c[1]+3.35*Math.sin(a),g.z,a);gente.hist.push(this.per.ulises)}}}
  /** de qué lado se toma el tren hacia Catedral */
  lado(e){for(const sg of[1,-1]){const v=this.c.vecina(e,sg);if(v&&hip(v.x-this.est('Catedral').x,v.y-this.est('Catedral').y)<hip(e.x-this.est('Catedral').x,e.y-this.est('Catedral').y))return sg}return 1}
  // --- Hablar
  adentro(){if(!this.on||this.c.auto()||this.ocup)return null;const{J}=this.c,p=this.p;if(J.modo!=='pie'||!p.q||p.id==='subte')return null;for(const k in this.per){const q=this.per[k];if(hip(q.x-J.x,q.y-J.y)<2.5)return[`Hablar con ${NOM[p.q].replace('Don ','don ')}`,'Hablar',()=>this.hablar()]}return null}
  charla(L,fin,con=this.p.q,queda){return this.c.actuar(new Charla(this.c.cAct(),L,{per:this.per,nom:NOM,con,queda,fin:k=>{this.ocup=0;if(this.on)fin?.(k)}}))}
  hablar(){this.ocup=1;const p=this.p,d=this.d;this.co.visible=false;
    if(p.id==='beba')return this.charla(T1,()=>{this.pagina();this.avanza()});
    if(p.id==='cacho')return this.charla(d.falla?T2B:T2,()=>this.avanza());
    if(p.id==='vuelta')return this.charla(T3,()=>{this.pagina();this.avanza()});
    if(p.id==='toro')return this.charla(d.falla?T4B:T4,k=>{if(k==='no')return;this.ocup=1;this.c.actuar(new Box(this.c.cAct(),PIBE,{his:1,rounds:2,fin:r=>{this.ocup=0;if(!this.on)return;if(r.pie)this.ocup=1,this.charla(T4C,()=>{this.pagina();this.avanza()});else d.falla=1}}))});
    if(p.id==='delfina')return this.charla(T5,()=>this.avanza());
    if(p.id==='anden')return this.charla(T6,()=>{const u=this.per.ulises;this.d.i++;this.c.par.guardar();this.poner();this.enE=this.c.est();this.per.ulises=u});
    if(p.id==='mirador'){const g=this.c.gue,J=this.c.J;J.x=g.c[0]+3.35*Math.cos(.48);J.y=g.c[1]+3.35*Math.sin(.48)}if(p.id==='mirador')return this.charla(T8,()=>this.avanza());
    if(p.id==='final')return this.charla(d.falla?T10B:T10,k=>{if(k==='no')return;this.ocup=1;this.c.actuar(new Piano(this.c.cAct(),{pieza:'vals',fin:r=>{this.ocup=0;if(!this.on)return;if(r.corta||!r.hecho||r.k<.5){d.falla=1;return}this.cierre()}}))})}
  // --- El reparto de don Cacho
  async reparto(){const{par,inte,telon,darDos,ir}=this.c,s=inte.S.guerrin,e=par.e;this.ocup=1;await telon(async()=>{await ir(...s.q);const[x,y]=libreCerca(s.q[0]+1.2,s.q[1]+.4);await darDos('bici',x,y,s.h+Math.PI/2)},'Tres pizzas en el portaequipaje');this.ocup=0;if(par.e!==e||!this.on)return;e.n=0;e.fr=1;e.libre=1;this.timbre(0)}
  timbre(mas){const{par}=this.c,e=par.e,v=par.vereda(130,330,false);if(!v){this.avanza();return}e.v=v;const t=v[5]/4.7+13;e.q=mas?Math.min(110,e.q*.6+t):t+8;e.tot=e.q;par.ir_(v[2],v[3],4.5,'#5fd38a')}
  // --- La corrida
  async corrida(){const{par,tr,telon,darAuto,ir,gue,auto}=this.c,e=par.e;this.ocup=1;let ok=false;await telon(async()=>{if(this.c.J.mir)this.c.J.mir=null;await ir(...gue.puerta);
      // una calle cercana con lugar para salir detrás de él
      const G=par.guia,L=tr.e.filter(q=>!q.mb&&q.l>58&&hip(q.p[0][0]-gue.puerta[0],q.p[0][1]-gue.puerta[1])<260).sort((a,b)=>hip(a.p[0][0]-gue.puerta[0],a.p[0][1]-gue.puerta[1])-hip(b.p[0][0]-gue.puerta[0],b.p[0][1]-gue.puerta[1]));const q=L[0];if(!q)return;const c=q.c.length>1?1:0,[x,y,h]=tr.en(q,0,q.ini+4);await darAuto('auto',x,y,h);auto().col=new T.Color('#e9e9e6');tr.a.length=0;const s=q.ini+32,[a,b,g]=tr.en(q,c,s);const B=this.q={t:'auto',L:4.38,col:new T.Color('#5a1020'),e:q,c,s,v:5,vm:10.5,quieto:0,x:a,y:b,h:g,his:1,apu:1,b:null};tr.sig(B);tr.a.push(B);ok=true},'Un auto de la administración, con las llaves puestas');this.ocup=0;if(par.e!==e||!this.on)return;if(!ok){this.avanza();return}e.fr=1;e.libre=1;e.f='corre';e.k_=0;e.s=0;par.marcar(0,null);par.nota('Ponételo a la par','Pegate al auto bordó hasta que se canse. No lo pierdas de vista.',7)}
  escapa(t,x){const{par,son}=this.c,e=par.e;if(!e||e.esp)return;e.fr=0;e.esp=2.6;if(this.q){this.q.apu=this.q.his=0;this.q=null}son.corto('mal',{v:.6});par.nota(t,x,5)}
  /** por qué se corta: viajar por el mapa, volar */
  salto(){const e=this.c.par.e;if(!e?.fr)return;this.p.id==='corrida'?this.escapa('Se te escapó','Con un viaje por el mapa no lo alcanzás. Ulises lo vuelve a buscar.'):this.frio('Un viaje por el mapa enfría cualquier cosa.')}
  frio(x){const{par,son}=this.c;par.e.fr=0;this.d.i=1;this.d.falla=1;son.corto('mal',{v:.6});par.guardar();this.poner();par.nota('Llegaron frías',x+' Volvé a Güerrín: don Cacho hace otras tres.',8)}
  // --- Final
  cierre(){const{inte,son,par}=this.c;inte.pub.aplaude(14,.85);son.corto('aplauso',{v:1});son.corto('tribuna',{v:.4,ret:.4});{const s=this.c.J.int;s.vals=1;setTimeout(()=>s.vals=0,75000)}this.ocup=1;this.charla(T11,k=>{const d=this.d;d.fin=1;d.donde=k;d.veces=(d.veces||0)+1;const pri=d.veces===1;par.d.pase=1;par.dejar();inte.pub.aplaude(9,.7);son.corto('triunfo',{v:.8});if(pri)par.cobrar(40000);par.nota('El vals que faltaba',`Terminaste la historia${pri?` y ganaste ${plata(40000)}`:''}. En Güerrín, invita la casa.`,14);par.guardar()},'amadeo')}
  // --- Cada cuadro
  act(dt){this.t+=dt;const{par,J,auto,tr,son,gente}=this.c;if(!this.on){this.co.visible=false;return}const e=par.e,p=this.p,m=par.meta,d=m?hip(m[0]-J.x,m[1]-J.y):0;if(this.ocup&&!e.fr){this.co.visible=false;par.c.$('modo').hidden=true;return}
    this.presentes();const q=this.per[p.q];if(q&&p.id!=='subte'){this.co.visible=true;this.co.position.set(q.x,q.z+2.02+.05*Math.sin(this.t*2.4),-q.y);this.co.rotation.y=this.t*1.6}else this.co.visible=false;
    const pag=`Páginas: ${this.d.pag} de 4`,au=auto(),v=au?Math.abs(au.v||0):0;
    if(e.esp>0){e.esp-=dt;par.panel(p.cap,null,'Baigorri dobló y no lo ves');if(e.esp<=0){e.esp=0;this.corrida()}return}
    if(p.id==='reparto'){if(!e.fr)return;e.q-=dt;if(!au||au.t!=='bici'){e.af=(e.af||0)+dt;if(e.af>14)return this.frio('Dejaste la bici sola.')}else e.af=0;par.panel(`Pizza ${e.n+1} de 3  ·  ${reloj(e.q)}`,e.q/e.tot,e.af?`Volvé a la bici: ${Math.ceil(14-e.af)}`:`${par.rumbo()}${e.v?.[6]||'Acá cerca'}, a ${lejos(par.dis||d)}`);if(e.q<=0)return this.frio('Se hizo tarde.');if(d<4.8&&au){e.n++;son.corto('puerta',{v:.5});par.cobrar(900);if(e.n>=3)return this.avanza();par.nota('Entregada',rnd(['«¡Justo! Ya estaba por cocinar.»','«¿Es de Güerrín? Quedate con el vuelto.»','«Todavía hace ruido el queso. Un lujo.»']),4);this.timbre(1)}return}
    if(p.id==='corrida'){if(!e.fr||this.ocup)return;const B=this.q;if(!B||!tr.a.includes(B)||B.fuera)return this.escapa('Se te escapó','Ulises lo vuelve a buscar desde el mirador.');const D=hip(B.x-J.x,B.y-J.y);e.s+=dt;par.meta=[B.x,B.y];par.ade=[B.x,B.y];par.marcar(0,B.x,B.y,2.6,'#ff6a4d',.6);if(e.f==='corre'){if(D<13&&au)e.k_+=dt*(D<8?1.7:1);else e.k_=Math.max(0,e.k_-dt*.35);par.panel(p.cap,e.k_/11,D<13?'¡Lo tenés a la par!':`${par.rumbo()}El auto bordó, a ${lejos(D)}`);B.vm=10.5+Math.min(2,e.s*.02)-(D>70?3:0);if(D>150)return this.escapa('Se te escapó','Ulises lo vuelve a buscar desde el mirador.');if(e.k_>=11){e.f='para';B.apu=0;B.pide=1;son.corto('bocina',{v:.5});par.nota('Se rindió','Está frenando.',3)}}
      else{B.pide=1;par.panel(p.cap,1,B.v>.2?'Está frenando':'Bajá del auto y hablale');if(B.v<=.2){if(!this.per.baigorri){const h=B.h,[x,y]=libreCerca(B.x+Math.sin(h)*1.9,B.y-Math.cos(h)*1.9);const z=alto(x,y);this.per.baigorri=this.persona('baigorri',x,y,z,Math.atan2(J.y-y,J.x-x));gente.hist.push(this.per.baigorri);B.quieta=1;son.corto('puerta',{v:.6})}const b=this.per.baigorri;par.meta=[b.x,b.y];par.marcar(0,b.x,b.y,1.6,'#ff8fb1',.6);if(D<9&&!au){}if(!au&&hip(b.x-J.x,b.y-J.y)<2.6&&!this.ocup){this.ocup=1;par.marcar(0,null);this.charla(T9,()=>{this.pagina();if(this.q){this.q.quieta=0;this.q.pide=0;this.q.his=0;this.q.v=3;this.q=null}this.avanza()},'baigorri')}}}return}
    if(p.id==='subte'){const s=this.c.est();if(J.sub&&s?.n==='Catedral'&&s.l==='D'&&(!J.tren||J.tren.tr.q===3)){this.avanza();return}{const u=this.per.ulises;if(u&&J.tren){const c=J.tren.tr.co[J.tren.j],a=Math.cos(c.h),b=Math.sin(c.h),k=J.tren.u>0?J.tren.u-1.7:J.tren.u+1.7,w=.35;u.x=c.x+k*a-w*b;u.y=c.y+k*b+w*a;u.z=J.z;u.h=Math.atan2(J.y-u.y,J.x-u.x)}}par.panel(p.cap,null,J.sub?`Subí al tren hacia ${s?.n.startsWith('Tribunales')?'9 de Julio':'Catedral'}`:'Volvé a bajar al subte: hasta Catedral');return}
    const cerca=q&&hip(q.x-J.x,q.y-J.y);par.panel(p.cap,null,q?`Hablá con ${NOM[p.q].replace('Don ','don ')}${cerca>3?`, a ${Math.round(cerca)} m`:''}`:J.int&&J.int.k!==p.sala?'Salí a la calle':`${J.int?'':par.rumbo()}${p.pide}${J.int||J.mir||d<8?'':`, a ${lejos(par.dis||d)}`}`)}
  // --- Hoja de la tecla J
  hoja(sec,bot,rej){const d=this.d,s=sec('Historia: El vals que faltaba',d.fin?`La terminaste. La partitura quedó ${{colon:'en el archivo del Colón',guerrin:'en la pared de Güerrín',amadeo:'con Amadeo'}[d.donde]||'a salvo'}.`:'Una apuntadora, cuatro amigos y una partitura repartida por la ciudad.'),g=rej(s);if(this.on)return;bot(g,d.fin?'Jugarla de nuevo':d.i?'Seguir la historia':'Empezar',d.fin?'Desde el principio.':d.i?`${this.p.cap}. ${this.p.d}`:'Empieza en el Teatro Colón y dura una media hora.',()=>this.empezar(),d.fin||!d.i?{}:{x:`Páginas: ${d.pag} de 4`})}
}
