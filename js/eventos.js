// Cosas que pasan en la calle, al azar: obras, cortes, discusiones, choques, autos rotos, grúas, repartos, ambulancias, caños rotos, cortes de luz, carteristas, perros escapados, turistas, colas, festejos, murgas, filmaciones y casamientos.
import * as T from 'three';
import {alto,choca,piso,tierra,agregarPoste,quitarPoste,APAGON,NOCHE,LLUVIA} from './mundo.js';
import {vestir,matrizAuto,LARGO,ELEGANTE,colorAuto} from './transito.js';
import {Obra} from './calle.js';
import {plata} from './partida.js';
import {PIEZA,OBJ} from './utiles.js';
const TAU=Math.PI*2,hip=Math.hypot,rz=(a,b)=>a+Math.random()*(b-a),rnd=a=>a[Math.random()*a.length|0],lim=(v,a,b)=>Math.max(a,Math.min(b,v)),ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),UP=new T.Vector3(0,1,0),C2=c=>new T.Color(c).multiplyScalar(2),mezcla=L=>{L=L.slice();for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L};
const PIEL=['hombre','mujer'];
// brazos: [hombro, codo, separación] de la izquierda y de la derecha
const B={martillo:[.62,.78,-.04,.62,.78,-.04],cruz:[.52,1.80,-.46,.58,1.74,-.46],cadera:[-.38,1.30,.72,-.38,1.30,.72],palo:[.10,.30,.05,1.30,1.10,-.04],pano:[.78,1.12,.10,.78,1.12,.10],foto:[1.24,1.02,-.26,1.24,1.02,-.26],mega:[.20,.5,.1,1.30,1.72,-.02],papel:[.62,1.35,-.20,.62,1.35,-.20],cajon:[.66,1.02,-.10,.66,1.02,-.10],mate:[.05,.2,.05,.46,1.75,-.12],bolso:[.05,.25,.05,.30,1.55,-.10],alto:[.05,.2,.08,1.55,.06,.05],lado:[.05,.2,.08,.35,.10,1.32],bandera:[.2,.4,.1,1.75,.55,.10],olla:[.80,1.30,-.10,.86,1.10,-.05],bombo:[.55,1.05,.42,.55,1.05,.42],ramo:[.50,1.60,-.25,.50,1.60,-.25]};
const IDA=[['¿No viste que estaba frenando?','¡Frenaste de golpe!'],['¡Me cerraste!','¡Vos te me tiraste encima!'],['¿El guiño lo tenés de adorno?','¡Lo puse hace una cuadra!'],['¿Dónde aprendiste a manejar?','¡En el mismo lugar que vos, evidentemente!'],['¡Tenías que ceder el paso!','¡Venía por la derecha!'],['Mirá cómo me lo dejaste.','Eso ya lo tenías de antes.'],['Yo de acá no me muevo.','Yo tampoco, tengo todo el día.'],['¡Bajá la voz!','¡Estoy hablando bajo!'],['¿Y ahora quién me lo paga?','¡Pedíselo a tu seguro!']],
 PAZ=[['Bueno, dejémoslo ahí.','Dale, ya está.'],['Pasame los datos del seguro.','Anotá, y disculpame.'],['Tenés razón, me distraje.','No pasa nada, maestro.']];
const RECLAMO=[['EL BARRIO SIN AGUA','¡BASTA!',['¡Hace cinco días que no hay agua!','¡Con baldes no se puede vivir!']],['QUEREMOS UN SEMÁFORO','EN ESTA ESQUINA',['¡Un semáforo, no es tanto pedir!','¡Los chicos no pueden cruzar!']],['NO CIERREN EL CLUB','DEL BARRIO',['¡El club no se vende!','¡Acá aprendimos a nadar todos!']],['VECINOS SIN LUZ','NI RESPUESTAS',['¡Tengo todo descongelado!','¡Ocho pisos por escalera!']],['SALVEMOS EL CINE','DE LA CUADRA',['¡Que no lo hagan estacionamiento!','¡Devuelvan las matinés!']],['LA BIBLIOTECA','NO SE CIERRA',['¡Los libros no muerden!','¡Queremos leer!']]],
 PANCARTA=['¡BASTA!','SOLUCIONES YA','ESCUCHEN','NO AFLOJAMOS','VECINOS UNIDOS','AHORA','HASTA CUÁNDO','ACÁ ESTAMOS'];
/** cada suceso: n nombre, x lo que dice la primera vez, p(h) cuánto puede salir según hora, día y clima, y las funciones que lo arman y lo mueven */
export const TIPOS={};
const curioso=['¿Qué pasó?','Siempre lo mismo.','Alguien tendría que hacer algo.','Yo lo vi todo.'];

export class Eventos{
  /** c: escena, J, gente, tr, cli, modo, son, par, reac, cal(), auto(), mios(), gui(), cam, integ, lugares, memo, vid() */
  constructor(c){this.c=c;this.L=[];this.t=0;this.ts=2.5;this.ult=[];this.u=[c.J.x,c.J.y];this.nuevo=1;this.fr=+(c.memo('ba3d-suc')??2);if(!(this.fr>=0&&this.fr<4))this.fr=2;this.g=new T.Group();c.escena.add(this.g);
    this.M=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide});this.M.name='sucesos';this.GP={};this.per=[];c.gente.ev=this.per;this.bu={};this.ad=[];this.blo=[];this.vaj=0;
    // cosas en las manos, cascos y chalecos
    this.it={};const N=c.integ?20:30;for(const k in PIEZA){const m=new T.InstancedMesh(PIEZA[k].g().fin(),this.M,N);m.count=0;m.frustumCulled=false;m.castShadow=true;m.setColorAt(0,new T.Color(1,1,1));m.n=0;this.g.add(m);this.it[k]=m}
    // luces chicas: balizas, faroles de obra, sirenas
    this.lu=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xffffff}),90);this.lu.count=0;this.lu.frustumCulled=false;this.lu.setColorAt(0,new T.Color(1,1,1));this.g.add(this.lu);
    // humo, agua, vapor, arroz, chispas
    const n=this.np=c.integ?320:520,G=new T.BufferGeometry(),A=(k,s)=>{const a=new T.BufferAttribute(new Float32Array(n*s),s);a.setUsage(T.DynamicDrawUsage);G.setAttribute(k,a);return a};this.pa={p:A('position',3),c:A('co',4),s:A('ta',1),e:Array(n).fill(null),i:0};
    this.pt=new T.Points(G,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{al:{value:600}},vertexShader:'attribute vec4 co;attribute float ta;uniform float al;varying vec4 c;void main(){c=co;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(420.,ta*al/max(.3,-v.z));if(co.a<=0.)gl_Position=vec4(2.,2.,2.,1.);}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=c.a*smoothstep(1.,c.a>.9?.7:.05,d);if(a<.004)discard;gl_FragColor=vec4(c.rgb,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));this.pt.frustumCulled=false;this.pt.renderOrder=7;this.pt.visible=false;this.g.add(this.pt);
    this.m=new T.Matrix4();this.m2=new T.Matrix4();this.v=new T.Vector3();this.w=new T.Vector3();this.q=new T.Quaternion();this.q2=new T.Quaternion();this.K=new T.Color()}
  get total(){return Object.keys(TIPOS).length}
  poner(f){this.fr=f;this.c.memo('ba3d-suc',f);if(!f)this.limpiar()}

  // --- Dónde
  W(o,f,l){const c=Math.cos(o.h),s=Math.sin(o.h);return[o.x+c*f-s*l,o.y+s*f+c*l]}
  /** ¿el jugador lo está viendo? */
  ve(x,y){if(this.nuevo)return false;const{J}=this.c,dx=x-J.x,dy=y-J.y,d=hip(dx,dy),g=this.c.gui();if(d<26)return true;if(d>150||dx*Math.cos(g)+dy*Math.sin(g)<d*.3)return false;for(let i=3;i<d-4;i+=3.2)if(choca(J.x+dx*i/d,J.y+dy*i/d,0,true))return false;return true}
  cabe(x,y,a=this.nuevo?24:52,b=195){const{J}=this.c,d=hip(x-J.x,y-J.y);return d>a&&d<b&&!this.L.some(o=>hip(o.x-x,o.y-y)<58)&&!this.ve(x,y)}
  llano(x,y,h,R=9){const z=alto(x,y);for(const f of[-R,R])if(Math.abs(alto(x+Math.cos(h)*f,y+Math.sin(h)*f)-z)>.42)return false;return true}
  /** metros desde un punto de la calle hasta el cordón; lado -1 derecha, 1 izquierda */
  cordon(x,y,h,lado,M=14){for(let d=.5;d<M;d+=.25)if(piso(x-Math.sin(h)*d*lado,y+Math.cos(h)*d*lado)!=='calle')return d;return M}
  calles(l=60){const{J,tr}=this.c;return tr.e.filter(e=>e.l>=l&&e.n&&!e.mb&&!tr.cor.has(e.i)&&!e.cie?.length&&(hip(e.p[0][0]-J.x,e.p[0][1]-J.y)<230||hip(e.p.at(-1)[0]-J.x,e.p.at(-1)[1]-J.y)<230))}
  /** un lugar en el carril pegado al cordón de la derecha */
  carril(o={}){const L=mezcla(this.calles(o.l||70)),{tr}=this.c;for(const e of L.slice(0,40)){if(e.c.length<(o.min||2))continue;const c=e.c.reduce((a,v,i)=>v<e.c[a]?i:a,0);if(e.c.length>1&&!e.c.some((v,i)=>i!==c&&v-e.c[c]<7.4))continue;const a=e.ini+(o.a||20),b=e.fin-(o.b||24);if(b<a)continue;for(let k=0;k<3;k++){const s=rz(a,b),[x,y,h]=tr.en(e,c,s);if(!this.cabe(x,y)||!this.llano(x,y,h))continue;const dc=this.cordon(x,y,h,-1,5);if(dc>4.6||dc<.9)continue;if(tr.a.some(q=>(q.pas||q.ev)&&hip(q.x-x,q.y-y)<40))continue;return{e,c,s,x,y,h,dc}}}return null}
  /** un lugar en la vereda, sobre el recorrido de los peatones: hacia la pared es l positivo */
  vereda(a,b,ok){const{gente:G}=this.c,{J}=this.c;const R=G.r.filter(r=>r.an>.8&&r.l>120&&hip(r.x-J.x,r.y-J.y)<b+80);for(let i=0;i<40&&R.length;i++){const r=rnd(R),s=Math.random()*r.l,[x,y,h]=G.en(r,s);if(piso(x,y)!=='vereda'||!this.cabe(x,y,a,b))continue;const d=(-Math.sin(h)*(r.x-x)+Math.cos(h)*(r.y-y))>0?1:-1;if(ok&&!ok(r,s,x,y,h,d))continue;return{r,s,x,y,h,d}}return null}
  /** un claro de plaza */
  plaza(a=45,b=190,R=5){const L=(this.c.cal()?.d.ban||[]).filter(([x,y])=>this.cabe(x,y,a,b));for(const[x,y]of mezcla(L).slice(0,14)){let ok=true;for(let i=0;i<12&&ok;i++)for(const r of[R*.5,R]){const X=x+Math.cos(i*TAU/12)*r,Y=y+Math.sin(i*TAU/12)*r;if(!/vereda|pasto/.test(tierra(X,Y))||choca(X,Y,.4,true)||Math.abs(alto(X,Y)-alto(x,y))>.35){ok=false;break}}if(ok)return{x,y,h:this.haciaCalle(x,y)}}return null}
  haciaCalle(x,y){let m=1e9,h=0;for(let i=0;i<16;i++){const a=i*TAU/16;for(let d=3;d<40;d+=1.5)if(piso(x+Math.cos(a)*d,y+Math.sin(a)*d)==='calle'){if(d<m){m=d;h=a}break}}return h}

  // --- Con qué
  /** malla fija del suceso, en su propio sistema: x hacia adelante, y arriba, z a la derecha */
  malla(ev,g,mat){const m=new T.Mesh(g.isBufferGeometry?g:g.fin(),mat||this.M);m.castShadow=m.receiveShadow=true;ev.g.add(m);return m}
  tela(ev,w,h,f,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;const k=c.getContext('2d');k.textAlign='center';k.textBaseline='middle';f(k,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.MeshStandardMaterial({map:t,roughness:.8,side:T.DoubleSide,...o});ev.mat.push(m);return m}
  /** texto que se achica hasta entrar */
  letra(k,t,x,y,w,s,f='800'){do k.font=`${f} ${s}px Archivo,Arial,sans-serif`;while(k.measureText(t).width>w&&(s-=2)>8);k.fillText(t,x,y)}
  grupo(ev,x=ev.x,y=ev.y,h=ev.h,z){ev.g=new T.Group();ev.g.position.set(x,z??alto(x,y),-y);ev.g.rotation.y=h;ev.mat=[];this.g.add(ev.g);return ev.g}
  poste(ev,x,y,r){agregarPoste(x,y,r);ev.po.push([x,y])}
  /** una persona del suceso */
  uno(ev,f,l,g,o={},fig){const[x,y]=this.W(ev,f,l);return this.en(ev,x,y,ev.h+g,o,fig)}
  en(ev,x,y,h,o={},fig){const p={...vestir(true,fig),x,y,z:alto(x,y),h,vel:0,f:rz(1.5,2.8),pose:'parado',par:null,...o};if(p.it){p.gorro=1;if(p.ag===2)p.ag=9}ev.per.push(p);return p}
  /** ropa de un color entero, para uniformes */
  liso(col,pant='#5a5e6a'){const F=this.c.gente.cu.J.f;this.li||=F.map((f,i)=>[f,i]).filter(([f])=>f.lisa&&!/m2/.test(f.n)).map(q=>q[1]);const fig=rnd(this.li);return{fig,m:F[fig].m,ropa:C2(col),pant:new T.Color(pant),ag:9,par:null}}
  obrero(o={}){return{...this.liso('#e8641c','#3d4a66'),it:['casco','cinta',...(o.it||[])],itc:{casco:rnd(['#f2c21c','#f4f4f0','#f2c21c'])},...Object.fromEntries(Object.entries(o).filter(([k])=>k!=='it'))}}
  agente(o={}){return{...this.liso('#1a2748','#4a4e5a'),it:['gorra','cinta',...(o.it||[])],itc:{cinta:'#e4ec3a'},...Object.fromEntries(Object.entries(o).filter(([k])=>k!=='it'))}}
  /** un vehículo quieto que es parte del suceso */
  coche(ev,t,x,y,h,o={}){const q={t,L:LARGO[t],col:colorAuto(t),x,y,h,v:0,quieta:1,ev:1,his:1,e:null,c:0,s:0,quieto:0,...o};this.c.tr.a.push(q);ev.au.push(q);return q}
  adorno(ev,q,obj){obj.matrixAutoUpdate=false;this.g.add(obj);const a={q,o:obj};ev.ad.push(a);return a}
  cerrar(ev,e,c,s0,s1){const z={c,s0,s1};(e.cie||=[]).push(z);ev.cie.push([e,z])}
  cortar(ev,L){const{tr}=this.c;for(const e of L){tr.cor.add(e.i);ev.cor.push(e.i)}const S=new Set(L);tr.a=tr.a.filter(q=>q.ev||q.pas||!(S.has(q.e)||(q.b&&S.has(q.f))));for(const q of tr.a)if(q.f&&S.has(q.f))tr.sig(q)}
  dice(p,t,s=2.8){p.dq=0;this.c.reac.dice(p,t,s)}
  voz(p,n='queja',v=.6){this.c.reac.voz(n,p,v)}
  /** camina hasta un punto; devuelve true al llegar */
  va(p,x,y,v,dt){const dx=x-p.x,dy=y-p.y,d=hip(dx,dy);if(d<.12+v*dt){p.vel=0;p.pose='parado';p.f=2;p.z=alto(p.x,p.y);return true}p.pose=undefined;p.vel=v>3?1.5:1;p.f+=dt*(v>3?11:v*4.4);p.h+=ang(Math.atan2(dy,dx)-p.h)*Math.min(1,9*dt);p.x+=dx/d*v*dt;p.y+=dy/d*v*dt;const z=alto(p.x,p.y);p.z+=(z-p.z)*Math.min(1,12*dt);return false}
  mira(p,x,y,dt,k=5){p.h+=ang(Math.atan2(y-p.y,x-p.x)-p.h)*Math.min(1,k*dt)}
  /** charla con globos: una línea cada tanto, de a uno */
  charla(ev,P,L,dt,cada=3.6){if((ev.tc=(ev.tc??1)-dt)>0)return;ev.tc=cada;ev.lc??=0;ev.lp??=mezcla(L);const q=ev.lp[(ev.lc>>1)%ev.lp.length],i=ev.lc%2;ev.lc++;const p=P[i%P.length];P.forEach(o=>{o.habla=o===p;o.oye=o!==p});if(ev.d<26){this.dice(p,q[i%q.length]);this.voz(p,'queja',.5)}}
  /** vuelven a ser peatones comunes */
  soltar(ev,P=ev.per,susto){const{gente:G,reac}=this.c;for(const p of P.slice()){let m=1e9,r=null,s0=0;for(const R of G.r)if(hip(R.x-p.x,R.y-p.y)<150+R.l*.12)for(let s=0;s<R.l;s+=9){const[x,y]=G.en(R,s),d=hip(x-p.x,y-p.y);if(d<m){m=d;r=R;s0=s}}if(!r||m>45||ev.d>125)continue;const{fig,m:mu,piel,ropa,pant,cp,calz,cex,ag,k}=p,[a,b]=G.en(r,s0),n={fig,m:mu,piel,ropa,pant,cp,calz,cex,ag,k,par:null,x:p.x,y:p.y,zs:p.z,h:p.h,r,s:s0,d:Math.random()<.5?1:-1,v:rz(1,1.5),o:0,f:0,ex:p.x-a,ey:p.y-b,cal:1};G.g.push(n);if(susto)reac.huir(n,Math.atan2(p.y-susto.y,p.x-susto.x)+rz(-.6,.6),rz(2,3.4),rz(4.4,5.6))}const S=new Set(P);ev.per=ev.per.filter(p=>!S.has(p))}
  /** polvo, humo, agua, chispas */
  emi(o){const P=this.pa,i=P.i++%this.np;P.e[i]={t:0,v:1,g:0,s0:.3,s1:.3,a:.5,r:0,...o}}
  /** un gesto del jugador, por unos segundos */
  yo(k,s){const{J}=this.c;this.yo_&&this.sinYo();this.yo_={k,s};if(k==='pot'){J.it=['olla','cuchara'];J.gorro=1;J.par=J.par||null}else if(k==='tel'){J.it=['tele'];J.gorro=1;J.brz=B.papel}else J[k]=1}
  sinYo(){const{J}=this.c,k=this.yo_?.k;this.yo_=null;if(k==='pot'||k==='tel'){J.it=null;J.gorro=0;J.brz=null}else if(k)J[k]=0}
  /** sonido continuo de un lugar, por cercanía */
  suena(n,x,y,ref=7,v=1){const{J}=this.c;if(J.sub||J.int)return;const d=hip(x-J.x,y-J.y),g=v*ref/(ref+Math.max(0,d-ref))*Math.max(0,1-d/(ref*15));if(g>(this.bu[n]||0))this.bu[n]=g}
  corto(n,p,v=.7,ref=7,r=1){this.c.son.corto(n,{x:p.x,y:p.y,z:(p.z||0)+1,ref,v,r})}
  luz(x,y,z,c,s=.06){this.lz.push([x,y,z,c,s])}
  balizas(q){if((this.t*1.5)%1>.5)return;const c=Math.cos(q.h),s=Math.sin(q.h),z=alto(q.x,q.y)+(q.t==='furgon'?.86:.72);for(const f of[-1,1])for(const l of[-1,1]){const F=f*(q.L/2-.12),D=l*(q.t==='furgon'?.88:.74);this.luz(q.x+c*F-s*D,q.y+s*F+c*D,z,'ambar',.065)}}

  // --- Aparecer y retirarse
  get horas(){const{cli}=this.c,cal=this.c.cal();return{h:cli.h,ti:cal?.tipo??0,dia:cal?.dia??2,llu:cli.a.llu||0,no:NOCHE.value,g:cal?.f.g??.8,z:cal?.zona(this.c.J.x,this.c.J.y)}}
  elegir(){const h=this.horas,L=[];for(const k in TIPOS){if(this.L.some(e=>e.k===k))continue;let p=TIPOS[k].p(h);const i=this.ult.indexOf(k);if(i>=0)p*=.06+.05*i;if(p>0)L.push([k,p])}const r=[];while(L.length&&r.length<5){let q=Math.random()*L.reduce((a,b)=>a+b[1],0),i=0;while((q-=L[i][1])>0&&i<L.length-1)i++;r.push(L[i][0]);L.splice(i,1)}return r}
  nacer(k,sitio){const D=TIPOS[k],s=sitio||D.sitio(this);if(!s)return null;const ev={k,t:0,per:[],au:[],ad:[],po:[],cie:[],cor:[],mat:[],dur:rz(90,150),d:0,...s};ev.d=hip(ev.x-this.c.J.x,ev.y-this.c.J.y);if(D.arma(this,ev)===false){this.quitar(ev);return null}this.L.push(ev);this.ult=[k,...this.ult.filter(q=>q!==k)].slice(0,9);return ev}
  quitar(ev){TIPOS[ev.k].saca?.(this,ev);const{tr}=this.c,S=new Set(ev.au);if(S.size)tr.a=tr.a.filter(q=>!S.has(q)||!q.ev);for(const[x,y]of ev.po)quitarPoste(x,y);for(const[e,z]of ev.cie)e.cie=e.cie.filter(q=>q!==z);for(const i of ev.cor)tr.cor.delete(i);for(const a of ev.ad)this.g.remove(a.o);if(ev.g){this.g.remove(ev.g);ev.g.traverse(o=>{if(o.isMesh&&!o.geometry.userData.fija)o.geometry.dispose()})}for(const m of ev.mat){m.map?.dispose();m.dispose()}ev.per.length=0;const i=this.L.indexOf(ev);if(i>=0)this.L.splice(i,1)}
  limpiar(){while(this.L.length)this.quitar(this.L[0]);this.per.length=0;this.pa.e.fill(null);for(const k in this.bu)this.bu[k]=0}
  get puede(){const{J,modo,par}=this.c;return!modo.juega&&this.fr>0&&!J.sub&&!J.int&&!J.mir&&J.modo!=='volar'&&par.e?.k!=='carrera'&&par.e?.k!=='his'}
  visto(ev){if(ev.vi||ev.d>(TIPOS[ev.k].r||26)||this.c.J.sub)return;ev.vi=1;const{par}=this.c,d=par.d,S=d.suc||=[];if(S.includes(ev.k))return;S.push(ev.k);const n=Object.keys(TIPOS).length;if(S.length===n){par.cobrar(20000);this.c.son.corto('triunfo',{v:.8});par.nota('Viste todo lo que pasa en esta ciudad',`Los ${n} sucesos. Te ganaste ${plata(20000)}.`,9)}else if(!par.e)par.nota(TIPOS[ev.k].n,TIPOS[ev.k].x,6);par.guardar()}

  act(dt){const{J,auto,son,tr}=this.c;this.t+=dt;const v=hip(J.x-this.u[0],J.y-this.u[1]);this.u=[J.x,J.y];
    if(v>28){this.limpiar();this.nuevo=1;this.tn=3;this.ts=.2}if(this.nuevo&&(this.tn=(this.tn??3)-dt)<0)this.nuevo=0;
    for(const k in this.bu)this.bu[k]=0;this.lz=[];this.lum=null;if(this.yo_){const y=this.yo_;if((y.s-=dt)<0||J.paso>1.2||J.sub||J.int)this.sinYo();else if(y.k==='pot'){const u=Math.sin(this.t*11);J.brz=[.82,1.3,-.12,.92+.24*u,1.12+.25*u,-.2]}}
    if(this.c.modo.juega||this.c.par.e?.k==='carrera'||this.c.par.e?.k==='his'){if(this.L.length)this.limpiar();this.g.visible=false;this.per.length=0;this.sonar();return}
    const den=J.sub||!!J.int;this.g.visible=!den;
    if(!den&&this.puede&&(this.ts-=dt)<0){const Q=[0,1,3,5][this.fr]-(this.c.integ&&this.fr>1?1:0);this.ts=this.nuevo?.25:[0,40,14,6][this.fr]*rz(.7,1.3);if(this.L.length<Q)for(const k of this.elegir())if(this.nacer(k))break}
    if(!den)this.choqueMio(dt);
    const a=auto(),man=a&&!a.pas&&!a.alas,av=Math.abs(a?.v||0);
    for(const ev of this.L.slice()){ev.t+=dt;ev.d=hip(ev.x-J.x,ev.y-J.y);if(ev.d>(ev.lej||250)){this.quitar(ev);continue}if(den)continue;const D=TIPOS[ev.k];this.visto(ev);
      if(D.act(this,ev,dt)===false){this.quitar(ev);continue}
      // un auto encima: todos corren
      if(man&&ev.d<60&&ev.per.length){const c=Math.cos(a.h),s=Math.sin(a.h),W=(a.dos?.4:a.t==='colectivo'?1.3:.95)+.3,H=(a.L||1.8)/2+.25;let su=0;for(const p of ev.per){const dx=p.x-a.x,dy=p.y-a.y,f=(dx*c+dy*s)*Math.sign(a.v||1),l=-dx*s+dy*c;if(av>3.2&&f>-1&&f<3+av*.75&&Math.abs(l)<W+.7)su=1;else if(Math.abs(f)<H&&Math.abs(l)<W&&!p.fijo){const q=Math.sign(l||1)*(W-Math.abs(l)+.05);p.x-=s*q;p.y+=c*q}}
        if(su&&!ev.susto){ev.susto=1;const n=ev.per.filter(p=>hip(p.x-a.x,p.y-a.y)<16);if(n.length){this.voz(n[0],'susto',.8);this.soltar(ev,n,a);this.c.reac.delito(.35)}D.roto?.(this,ev)}}
      if(ev.fin&&(ev.d>60&&!this.ve(ev.x,ev.y)||ev.t>ev.fin+90)){this.quitar(ev);continue}
      if(!ev.fin&&ev.t>ev.dur&&!D.solo)ev.fin=ev.t}
    this.corte(dt);
    if((this.tl=(this.tl||0)-dt)<0){this.tl=.2;const L=[];for(const ev of this.L)for(const p of ev.per)if(!p.oculto){const d=hip(p.x-J.x,p.y-J.y);if(d<100)L.push([p,d])}L.sort((a,b)=>a[1]-b[1]);this.per.length=0;if(!den)for(const[p]of L.slice(0,this.c.integ?30:46))this.per.push(p)}
    this.sonar();this.bochinche(dt)}
  /** una sola luz de verdad para el suceso más cercano: se la presta al último farol */
  get foco(){return this.g.visible?this.lum:null}
  sonar(){const{son}=this.c;if(!son.a||!son.ix)return;for(const k in this.bu){const g=this.bu[k];if(g>0||son.bu[k]?.v>0)son.amb(k,g)}}
  /** los que quedan atrás tocan bocina */
  bochinche(dt){if((this.tb=(this.tb||1)-dt)>0)return;this.tb=rz(1.6,4.5);const{tr,J}=this.c,L=tr.a.filter(q=>!q.ev&&q.quieto>4&&hip(q.x-J.x,q.y-J.y)<80&&(q.e?.cie?.length||this.L.some(e=>e.traba&&hip(e.x-q.x,e.y-q.y)<45)));if(L.length){const q=rnd(L);this.corto(q.t==='colectivo'?'bocina3':'bocina'+(Math.random()*3|0),q,.55,8,rz(.9,1.12))}}
  /** corte de luz: sube y baja la zona a oscuras */
  corte(dt){const ev=this.L.find(e=>e.apaga);let w=0;if(ev){const u=ev.t;w=ev.vuelve?Math.max(0,1-(u-ev.vuelve)*1.5):u<1.2?(Math.sin(u*31)>.1?1:.25):1;if(this.nuevo)w=1;APAGON.x=ev.x;APAGON.y=ev.y;APAGON.z=ev.apaga}if(!ev&&APAGON.w<=0)return;const an=APAGON.w;APAGON.w=w;if((an>.5)!==(w>.5)){this.c.cli.apagar();const v=this.c.vid();if(v)v.x=1e9}}

  // --- El que choca, se la banca
  choqueMio(dt){const{tr,auto,reac}=this.c,a=auto(),v=a&&!a.pas&&!a.alas&&!a.dos?Math.abs(a.v||0):0,ca=this.vaj-v;this.vaj=v;if(ca<3||this.L.some(e=>e.k==='bronca')||reac.nivel)return;let m=1e9,q=null;for(const o of tr.a){if(o.quieta||o.pas||o.b||o.t==='colectivo'||o.t==='patrullero')continue;const d=hip(o.x-a.x,o.y-a.y)-(o.L+a.L)/2;if(d<m){m=d;q=o}}if(q&&m<1)this.nacer('bronca',{x:q.x,y:q.y,h:q.h,q})}

  // --- Tecla F
  cerca(){const{J,auto,modo}=this.c;if(modo.juega||auto()||J.modo!=='pie'||J.sub||J.boca||J.int||J.mir)return null;for(const ev of this.L){if(ev.d>70)continue;const o=TIPOS[ev.k].pide?.(this,ev);if(o)return o}return null}
  aviso(){const o=this.cerca();return o?[o[0],o[1],o[3]||'',o[4]||'']:null}
  accion(){const o=this.cerca();if(!o)return false;o[2]();return true}
  segunda(){const o=this.cerca();if(!o?.[5])return false;o[5]();return true}
  junto(p,R=1.9){const{J}=this.c;return hip(p.x-J.x,p.y-J.y)<R}
  paga(n,t,x){const{par,son}=this.c;par.cobrar(n);par.nota(t,x,6);son.corto('moneda',{v:.6});par.guardar()}

  // --- Lo que esquivan los peatones
  esq(x,y){for(const ev of this.L){if(!ev.esq||Math.abs(ev.x-x)>40||Math.abs(ev.y-y)>40)continue;for(const[a,b,R]of ev.esq){const dx=x-a,dy=y-b,d=hip(dx,dy);if(d<R){const k=(R-d)/(d||1);x+=dx*k;y+=dy*k}}}return[x,y]}
  mini(pt){for(const ev of this.L)if(!TIPOS[ev.k].solo||ev.marca)pt(ev.x,ev.y,ev.cor.length?'#ff3b30':'#ff8a1c',ev.cor.length?6:4.8);for(const ev of this.L)if(ev.meta)pt(ev.meta.x,ev.meta.y,'#5fd38a',5.5)}
  sombras(){return this.c.modo.juega?[]:this.per}
  get perros(){return this.L.flatMap(e=>e.perro?[e.perro]:[])}

  // --- Dibujo
  dibujar(){if(!this.g.visible)return;const{m,m2,v,w,q,q2}=this,{cam,gente}=this.c,F=gente.cu.J.f;for(const k in this.it)this.it[k].n=0;const yo=this.c.J.it&&!this.c.auto()?[this.c.J]:[];
    for(const p of[...this.per,...yo]){if(!p.it||!p.cabM&&!p.mano)continue;const d2=(p.x-cam.position.x)**2+(p.y+cam.position.z)**2;if(d2>70*70)continue;const d=F[p.fig].d,k=d.ny/1.411;for(const n of p.it){const I=this.it[n],P=PIEZA[n];if(!I||I.n>=I.instanceMatrix.count)continue;
        if(P.en==='cab'||P.en==='tor'){if(!p.cabM)continue;m2.makeScale(k,k,k).setPosition(d.nx,d.ny-.02,0);m.multiplyMatrices(P.en==='cab'?p.cabM:p.torM,m2)}
        else{if(!p.mano)continue;const A=p.mano.elements,Z=p.manoI.elements;if(P.en==='linea'){v.set(A[12],A[13],A[14]);w.set(Z[12],Z[13],Z[14]).sub(v).normalize();q.setFromUnitVectors(UP,w);m.compose(v,q,w.set(1,1,1))}else{P.en==='dos'?v.set((A[12]+Z[12])/2,(A[13]+Z[13])/2,(A[14]+Z[14])/2):P.en==='izq'?v.set(Z[12],Z[13],Z[14]):v.set(A[12],A[13],A[14]);q.setFromAxisAngle(UP,p.h).multiply(q2.setFromEuler(this.eu||=new T.Euler()));if(p.til)q.multiply(q2.setFromAxisAngle(OZ,p.til));if(p.rol_)q.multiply(q2.setFromAxisAngle(OX,p.rol_));m.compose(v,q,w.set(1,1,1))}}
        I.setMatrixAt(I.n,m);I.setColorAt(I.n++,this.K.set(p.itc?.[n]||'#ffffff'))}}
    for(const k in this.it){const I=this.it[k];I.count=I.n;I.visible=I.n>0;if(I.n){I.instanceMatrix.needsUpdate=true;I.instanceColor.needsUpdate=true}}
    for(const ev of this.L)TIPOS[ev.k].sigue?.(this,ev);
    // lo que va montado sobre un vehículo
    for(const ev of this.L)for(const a of ev.ad){a.o.matrix.copy(matrizAuto(a.q.x,a.q.y,a.q.h,a.q.L));if(a.f)a.o.matrix.multiply(a.f(this.t));a.o.matrixWorldNeedsUpdate=true;a.o.visible=hip(a.q.x-cam.position.x,a.q.y+cam.position.z)<170}
    let n=0;for(const[x,y,z,c,s]of this.lz){if(n>=90)break;m.makeScale(s,s,s).setPosition(x,z,-y);this.lu.setMatrixAt(n,m);this.lu.setColorAt(n++,LUCES[c])}this.lu.count=n;this.lu.visible=n>0;if(n){this.lu.instanceMatrix.needsUpdate=true;this.lu.instanceColor.needsUpdate=true}}
  polvo(dt){const P=this.pa,X=P.p.array,C=P.c.array,S=P.s.array,cl=this.c.cli,lz=.16+.84*lim((cl.al+6)/20,0,1)*(1-.45*(cl.a.gris||0));let n=0;for(let i=0;i<this.np;i++){const e=P.e[i];if(!e){C[i*4+3]=0;continue}e.t+=dt;const u=e.t/e.v;if(u>=1){P.e[i]=null;C[i*4+3]=0;continue}n++;e.x+=(e.vx||0)*dt;e.y+=(e.vy||0)*dt;e.z+=(e.vz||0)*dt;e.vz=(e.vz||0)-e.g*dt;if(e.r){const k=Math.max(0,1-e.r*dt);e.vx*=k;e.vy*=k;e.vz*=k}if(e.piso&&e.z<e.piso){e.z=e.piso;e.vx=e.vy=e.vz=0;e.g=0}X[i*3]=e.x;X[i*3+1]=e.z;X[i*3+2]=-e.y;const L=e.br?1:lz;C[i*4]=e.c[0]*L;C[i*4+1]=e.c[1]*L;C[i*4+2]=e.c[2]*L;C[i*4+3]=e.a*(e.duro?1:Math.min(1,u*7)*(1-u));S[i]=e.s0+(e.s1-e.s0)*u}this.pt.visible=n>0;if(n||this.np_){this.np_=n;P.p.needsUpdate=P.c.needsUpdate=P.s.needsUpdate=true}this.pt.material.uniforms.al.value=this.c.alto()/(2*Math.tan(this.c.cam.fov*Math.PI/360))}
}
const OX=new T.Vector3(1,0,0),OZ=new T.Vector3(0,0,1),LUCES={ambar:new T.Color(3.4,1.5,.10),rojo:new T.Color(4.5,.10,.05),azul:new T.Color(.3,.9,5),blanca:new T.Color(3,2.8,2.4),brasa:new T.Color(4,1.2,.15)};
const E={B,IDA,PAZ,RECLAMO,PANCARTA,curioso,hip,rz,rnd,lim,ang,mezcla,TAU,C2};export {E as COSAS};
