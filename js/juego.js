// Buenos Aires en 3D: el jugador, los controles, la cámara, el subte y la pantalla.
import * as T from 'three';
import {Modos,FICHA} from './modos.js';
import {NUM} from './armas.js';
import {Vehiculos,NOMBRE} from './vehiculos.js';
import {Sonidos,RADIO} from './sonido.js';
import {Mando} from './mando.js';
import {Partida} from './partida.js';
import {conPanos,galeria,ambiente,GALERIA,definicion,AGUA,Ciudad,Objetos,glb,json,descompresor,leerPlano,agregarHuella,agregarPoste,borde,choca,sacar,alto,desnivel,piso,CERCA,X0,X1,Y0,Y1,VER,leerGradas,andar,pared,altoC,libreCerca,leerTechos,techo as techoEn} from './mundo.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {leerGente} from './gente.js';
import {Clima,ESTADOS} from './clima.js';
import {preparar,Fachadas} from './fachadas.js';
import {Oclusion} from './oclusion.js';
import {Transito,Gente,Manchas,LARGO,vestir,colorAuto} from './transito.js';
const $=i=>document.getElementById(i),TAU=Math.PI*2,ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const tactil=matchMedia('(pointer:coarse)').matches,memo=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch{return null}};
// Definición: «auto» busca la mayor nitidez que aguante la placa; «maxima» no baja nunca; «liviana» es para equipos justos
const CAL=['auto','maxima','liviana'].includes(memo('ba3d-def'))?memo('ba3d-def'):'auto',dpr=devicePixelRatio||1;
const K=tactil?{sec:70,obj:.7,autos:24,gente:28,som:2048,fa:36,fino:13,capa:512}:{sec:170,obj:1,autos:60,gente:80,som:4096,fa:75,fino:32,capa:1024};
if(CAL==='maxima')Object.assign(K,{sec:tactil?170:420,obj:tactil?1:1.4,fa:tactil?60:130,fino:tactil?25:55,capa:1024,ini:Math.max(2,Math.min(dpr*1.5,3)),min:2,max:3});else if(CAL==='liviana')Object.assign(K,{sec:60,obj:.6,autos:24,gente:28,som:2048,fa:26,fino:9,capa:512,ini:1,min:.7,max:1});else Object.assign(K,{ini:tactil?Math.min(dpr,1.6):Math.max(1,Math.min(dpr,2)),min:tactil?.95:1,max:tactil?Math.min(dpr,2):Math.max(2,Math.min(dpr,2.5))});
definicion(CAL==='maxima'||(CAL==='auto'&&!tactil));
const falla=m=>{$('carga').hidden=false;$('msj').textContent=m;$('barra').style.display='none'};
// Lugares: dónde se para uno y hacia dónde mira
const VISTAS={congreso:[-905,-104,-1015,-124,20],molino:[-944,-33,-975,-20,22],inmobiliaria:[-398,-66,-470,-104,18],barolo:[-344,-79,-400,-90,22],obelisco:[-2,455,-2,553,28],prensa:[664,4,658,40,14],municipal:[752,28,700,54,14],cabildo:[768,-16,726,-12,7],catedral:[768,50,766,135,10],piramide:[888,26,865,32,8],nacion:[884,62,924,166,20],rosada:[934,44,1039,58,9]};
try{
// --- Escena
const r=new T.WebGLRenderer({canvas:$('lienzo'),antialias:true,powerPreference:'high-performance'});
let pr=K.ini;r.setPixelRatio(pr);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.92;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;
const s=new T.Scene(),negro=new T.Color(0x0c0d10),SR=tactil?90:130;
const cam=new T.PerspectiveCamera(66,1,.12,5000);cam.rotation.order='YXZ';
// --- Carga
const guardada=(()=>{try{const p=JSON.parse(memo('ba3d-partida')||'null')?.pos;return p&&p.every(isFinite)?p:null}catch{return null}})(),conModo=/modo=(zombies|marcianos)/.test(location.search);
const don0=JSON.parse(memo('ba3d-donde')||'null')||(conModo?null:guardada);
let hechos=0;const total=36,ya=p=>p.then(v=>{$('barra').firstChild.style.width=Math.min(100,++hechos/total*100)+'%';return v});
await ya(descompresor());
const ciu=new Ciudad(s,K.sec),V0=VISTAS.barolo,fa=ciu.fa=new Fachadas(s,await ya(preparar('',K.capa,tactil?4:12)),CERCA,K.fa,K.fino);
const[red,rondas,lugares,hu,hue,obj,sub,prot,plano,,...gals]=await Promise.all([ya(json('red.json')),ya(json('rondas.json')),ya(json('lugares.json')),ya(json('huellas.json')),ya(json('huellas_emb.json')),ya(json('objetos.json')),ya(json('subte.json')),ya(glb('objetos.glb')),ya(Promise.all([leerPlano(),leerGradas().catch(e=>console.warn('sin alturas',e))]).then(q=>q[0])),ya(ciu.base()),ya(json('galeria.json')),ya(json('guemes.json'))]);const libros=await json('libros.json').catch(()=>({libros:[]}));
for(const k in hu)hu[k].forEach(agregarHuella);for(const gal of gals){gal.huellas.forEach(agregarHuella);for(const[x,y,r]of gal.postes)agregarPoste(x,y,r)}
// Galería del Barolo: caja que la contiene, rampas de las escaleras y gente que la cruza
gals.forEach((g,i)=>{const c=g.caja;GALERIA.value[2*i].set(...c.o,...c.d);GALERIA.value[2*i+1].set(...c.e,c.a,c.b)});obj.objetos.adentro=gals.flatMap(g=>g.personas);
for(const gal of gals)for(let i=0;i<(gal.gente||4);i++){const c=gal.caja,w=gal.carril||.8,d=c.d,[a,b]=gal.eje,P=(q,t)=>[q[0]+d[0]*t,q[1]+d[1]*t],r=[P(a,-w),P(b,-w),P(b,w),P(a,w)];r.an=.35;rondas.push(r)}
const dentro=(p,x,y)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};
const enGal=(x,y)=>gals.find(g=>{const c=g.caja,p=x-c.o[0],q=y-c.o[1];return Math.abs(p*c.d[0]+q*c.d[1])<c.a&&Math.abs(p*c.e[0]+q*c.e[1])<c.b-.6&&(!g.zona||g.zona.some(z=>dentro(z,x,y)))});
const altoG=(x,y)=>{const gal=enGal(x,y);if(gal)for(const r of gal.rampas){const p=x-r.o[0],q=y-r.o[1],b=p*r.d[0]+q*r.d[1],a=p*r.e[0]+q*r.e[1];if(Math.abs(a)<r.w+.1&&b>r.b[0]-.3&&b<r.b[2]+.2)return VER+r.h*lim((b+.12-r.b[0])/(r.b[1]-r.b[0]),0,1)}return alto(x,y)};for(const k in hue)agregarHuella(hue[k],true);
for(const k in obj.objetos){const R=k.startsWith('arbol')?.28:{farol:.2,columna:.14,semaforo:.14,puesto:1.1,banco:.45,cesto:.25,moto:.3,bici:.22,contenedor:1,bolardo:.12}[k];if(R)for(const o of obj.objetos[k])agregarPoste(o[0],o[1],R)}
$('msj').textContent='Abriendo los negocios';
// Emblemas: primero los que se ven desde el arranque; el resto llega despues, de cerca a lejos
const emb=new T.Group();s.add(emb);const ini=don0||V0,lejEmb=k=>{const l=lugares.find(l=>l.id===k);return l?Math.hypot(l.x-ini[0],l.y-ini[1]):k==='puerto'?700:900},ponerEmb=k=>conPanos(`emblema_${k}.glb`,'e_'+k,fa).then(g=>{g.traverse(o=>o.castShadow=o.isMesh);g.updateMatrixWorld(true);const c=new T.Box3().setFromObject(g),q=c.getCenter(new T.Vector3());g.userData.v=[q.x,-q.z,Math.hypot(c.max.x-c.min.x,c.max.z-c.min.z)/2+600+(c.max.y-c.min.y)*14];emb.add(g)}),EM=Object.keys(hue).sort((a,b)=>lejEmb(a)-lejEmb(b)),nE=EM.findIndex(k=>lejEmb(k)>620);
const verEmb=()=>{for(const g of emb.children){const[x,y,R]=g.userData.v,v=Math.hypot(cam.position.x-x,-cam.position.z-y)<R;if(g.visible!==v){g.visible=v;ciu.cambio=true}}};
await Promise.all([ya(ciu.cerca(ini[0],ini[1],60)),...EM.slice(0,nE).map(k=>ya(ponerEmb(k))),ya(glb('subte.glb').then(g=>s.add(g)))]);
ambiente(r);['galeria.glb','guemes.glb'].forEach((u,i)=>galeria(u).then(g=>s.add(gals[i].g=g)).catch(e=>console.warn(e)));
glb('fondo.glb').then(g=>s.add(g)).catch(()=>{});   // la ciudad que sigue fuera de la zona
const restoEmb=(async()=>{const L=EM.slice(nE);await Promise.all([0,1,2].map(async()=>{while(L.length){const k=L.shift();await ponerEmb(k).then(()=>ciu.cambio=true).catch(e=>console.warn(k,e))}}))})();
$('msj').textContent='Encendiendo la tarde';
const cli=new Clima(r,s,cam,!tactil,obj.objetos,tactil||CAL==='liviana'?0:CAL==='maxima'?12:8),luz=cli.luz;Object.assign(luz.shadow.camera,{left:-SR,right:SR,top:SR,bottom:-SR,near:10,far:900});luz.shadow.mapSize.set(K.som,K.som);luz.shadow.bias=-.0004;luz.shadow.normalBias=.12;luz.shadow.camera.updateProjectionMatrix();
const envSub=(()=>{const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(50,16,8),new T.MeshBasicMaterial({color:0xb8b4a8,side:T.BackSide})));return new T.PMREMGenerator(r).fromScene(e).texture})();
{const[h,e]=(memo('ba3d-clima')||'').split('|');if(e in ESTADOS&&isFinite(+h))cli.poner(+h,e)}
const cosas=new Objetos(s,prot,obj.objetos,K.obj),tr=new Transito(s,prot,red,K.autos),man=new Manchas(s,K.autos+K.gente+8);

// --- Subte: escaleras, andenes y formaciones
const HO=.95,LE=5.2,BA=3.48;
const enBoca=(x,y)=>{for(const b of sub.bocas){const dx=x-b.p[0],dy=y-b.p[1];if(dx*dx+dy*dy>60)continue;const a=dx*b.d[0]+dy*b.d[1],t=-dx*b.d[1]+dy*b.d[0];if(a>-.6&&a<LE+1.6&&Math.abs(t)<1.7)return{b,a,t}}return null};
const deBoca=(b,a,t)=>[b.p[0]+b.d[0]*a-b.d[1]*t,b.p[1]+b.d[1]*a+b.d[0]*t];
/** en la vereda: las barandas de la boca empujan hacia afuera */
const esquivar=(x,y)=>{const q=enBoca(x,y);if(!q||q.a<-.35||q.a>LE+.35||Math.abs(q.t)>HO+.4)return[x,y];const l=HO+.4-Math.abs(q.t),f=LE+.35-q.a;return f<l&&f<1?deBoca(q.b,LE+.36,q.t):deBoca(q.b,q.a,(q.t<0?-1:1)*(HO+.41))};
const zona=(x,y)=>{for(const z of sub.zonas){let m=null,d=false;for(let i=0;i<z.length;i++){const q=borde(z[i],x,y);if(!i&&!q.d){d=false;m=null;break}if(!i)d=true;else if(q.d){d=false}if(!m||q.m<m.m)m=q}if(m&&d)return m}return null};
const gente=new Gente(s,await leerGente('',tactil||CAL==='liviana'),rondas,K.gente,esquivar,obj.objetos);
gente.det=CAL==='maxima'?2:tactil||CAL==='liviana'?.45:1;
const ORDEN={A:'x',B:'x',C:'y',D:'x',E:'y'},trenes=[0,1].map(()=>{const g=new T.Group();g.visible=false;s.add(g);return g});let est=null;
const LARGO_V=78,CIC=34; // un tren entra, espera y sale cada 34 s
const pasoTren=t=>t<7?-LARGO_V+(1-(1-t/7)**2)*LARGO_V:t<21?0:t<28?((t-21)/7)**2*LARGO_V:null;
function vecina(e,sg){const o=sub.estaciones.filter(q=>q.l===e.l).sort((a,b)=>a[ORDEN[e.l]]-b[ORDEN[e.l]]),v=ORDEN[e.l]==='x'?Math.cos(e.ang):Math.sin(e.ang);return o[o.indexOf(e)+(v*sg>0?1:-1)]}
function actTrenes(t){let m=1e9,q=null;for(const e of sub.estaciones){const d=Math.hypot(e.x-J.x,e.y-J.y);if(d<m){m=d;q=e}}
  if(q!==est){est=q;const c=prot.getObjectByName('s_'+q.l);for(const g of trenes){g.clear();for(const k of[-8.4,8.4]){const n=c.clone(),h=new T.Group();h.add(n);n.updateMatrix();h.position.x=k;if(k<0)h.rotation.y=Math.PI;g.add(h)}}}
  trenes.forEach((g,i)=>{const sg=i?-1:1,f=(t+i*CIC/2)%CIC,p=pasoTren(f);g.visible=J.sub&&p!==null&&m<220;g.userData={para:f>7.4&&f<20,sg,f};if(!g.visible)return;const c=Math.cos(est.ang),n=Math.sin(est.ang),x=est.x+c*p*sg+n*est.via*sg,y=est.y+n*p*sg-c*est.via*sg;g.position.set(x,sub.piso+sub.via+.14+desnivel(est.x,est.y),-y);g.rotation.y=est.ang+(sg<0?Math.PI:0)})}

// --- Jugador
let dist=4;const J={x:V0[0],y:V0[1],z:0,h:0,f:0,paso:0,...vestir(),modo:'pie',sub:false,boca:null,vz:0};let gui=0,cab=-.08,primera=false,auto=null;
const est2=[];leerTechos().catch(e=>console.warn('sin techos',e));
const mios=[{t:'auto',L:LARGO.auto,col:new T.Color('#7a1f22'),x:0,y:0,h:0,v:0}];
const mirar=(x,y,a,b,h=1.7)=>{const dx=a-x,dy=b-y;gui=Math.atan2(dy,dx);cab=lim(Math.atan2(h-1.7,Math.hypot(dx,dy))*.55-.04,-.4,.5);J.h=gui};
/** calle más cercana con lugar para un auto: [x,y,rumbo] */
function enCalle(x,y){let m=1e9,q=null;for(const e of tr.e){if(e.l<24)continue;for(let c=0;c<e.c.length;c+=Math.max(1,e.c.length-1))for(let v=e.ini+3;v<e.fin-4;v+=5){const p=tr.en(e,c,v),d=Math.hypot(p[0]-x,p[1]-y);if(d<m){m=d;q=p}}}return q}
async function ir(x,y,a,b,h){J.mir=null;if(auto){auto.v=0;if(auto.dos||auto.alas){ve_.bajar(auto,true);J.incl=null}auto=null}J.modo='pie';J.sub=false;J.boca=null;dist=4;if(piso(x,y)==='fuera')[x,y]=enCalle(x,y);[x,y]=libreCerca(...sacar(x,y,.4));J.x=x;J.y=y;J.z=altoG(x,y);if(a!==undefined)mirar(x,y,a,b,h);const q=enCalle(x,y);if(q){mios[0].x=q[0];mios[0].y=q[1];mios[0].h=q[2];mios[0].v=0}
  tr.a.length=0;gente.g.length=0;gente.lleno=false;for(let i=0;i<K.autos*.8;i++)tr.nacer(x,y,25,230);cosas.act(x,y,true);$('carga').hidden=false;$('msj').textContent='Llegando';await ciu.cerca(x,y,50);$('carga').hidden=true;sombra(true);botones()}
let sx=1e9,sy=0;function sombra(ya){if(!ya&&!ciu.cambio&&Math.hypot(J.x-sx,J.y-sy)<14)return;ciu.cambio=false;sx=J.x;sy=J.y;luz.target.position.set(sx,desnivel(sx,sy),-sy);luz.position.copy(luz.target.position).addScaledVector(cli.dir,420);luz.target.updateMatrixWorld();r.shadowMap.needsUpdate=true}

// --- Controles
const tec={},palo={x:0,y:0};const quieto=()=>!$('mapa').hidden||!$('ayuda').hidden||!$('modos').hidden||!$('fin').hidden||!$('juego').hidden;
const TE={KeyF:accion,KeyM:()=>verMapa(),KeyV:volar,KeyC:()=>primera=!primera,KeyT:()=>$('bcli').click(),KeyG:()=>verModos(),KeyJ:()=>verJuego(),KeyN:()=>otraRadio(),KeyH:()=>son.bocina(auto),KeyB:()=>{son.callar();verSon()},Space:()=>{modo.empujar()},KeyR:()=>modo.arm.recargar(),KeyQ:()=>modo.arm.on&&!J.sub&&J.modo==='pie'&&modo.arm.otra(),Digit1:()=>modo.arm.grupo(1),Digit2:()=>modo.arm.grupo(2),Digit3:()=>modo.arm.grupo(3),Digit4:()=>modo.arm.grupo(4),...Object.fromEntries(NUM.map(([k,a])=>['Numpad'+k,()=>modo.arm.tecla(a)])),NumpadEnter:()=>modo.arm.recargar(),Tab:()=>modo.arm.on&&(modo.arm.verT=9),Escape:()=>{$('mapa').hidden=$('ayuda').hidden=$('modos').hidden=$('juego').hidden=true;botones()}};
const tecla=c=>{if(TE[c]&&(c==='Escape'||c==='KeyM'||c==='KeyJ'||!quieto()))TE[c]()};
const deTecla=e=>/^[a-z]$/i.test(e.key)&&!/^Key/.test(e.code)?'Key'+e.key.toUpperCase():e.code;addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=deTecla(e);if(!e.repeat)tecla(c);tec[c]=1;if((/Arrow|Space/.test(c)&&e.target.tagName!=='BUTTON')||/Numpad/.test(c)||(c==='Tab'&&modo.arm.on&&!quieto()))e.preventDefault()});addEventListener('keyup',e=>{const c=deTecla(e);tec[c]=0;if(c==='Tab')modo.arm.verT=0});addEventListener('pointerdown',()=>window.focus());addEventListener('blur',()=>{for(const k in tec)tec[k]=0;modo.arm.gat=modo.arm.mira=false});
// Panel de sonido y radio del auto
const verSon=()=>{$('vm').value=son.vm;$('ve').value=son.ve;$('bson').classList.toggle('mudo',son.vm<=0&&son.ve<=0);const R=RADIO[son.em];$('radn').textContent=R.g?`${R.n}, ${R.g}`:R.n;for(const b of $('emis').children)b.setAttribute('aria-pressed',+b.dataset.i===son.em)};
const otraRadio=(d=1)=>{if(!auto||auto.dos||auto.alas||modo.juega)return;son.emisora(d);verSon()};
RADIO.forEach((R,i)=>{const b=document.createElement('button');b.dataset.i=i;b.textContent=R.n;b.onclick=()=>{son.emisora(i-son.em);verSon()};$('emis').append(b)});
$('vm').oninput=e=>{son.volumen('m',+e.target.value);verSon()};$('ve').oninput=e=>{son.volumen('e',+e.target.value);verSon()};$('bson').onclick=()=>{const c=$('sonido');c.hidden=!c.hidden;$('clima').hidden=true;$('bcli').setAttribute('aria-pressed',false);$('bson').setAttribute('aria-pressed',!c.hidden);if(!c.hidden){soltar();verSon()}};$('brad').onclick=e=>{otraRadio();e.currentTarget.blur()};$('bboc').onclick=e=>{son.bocina(auto);e.currentTarget.blur()};setTimeout(()=>verSon());
// Panel de hora y tiempo
const dib=()=>{const h=Math.floor(cli.h),m=Math.floor((cli.h-h)*60/5)*5;$('hora').value=cli.h;$('hv').textContent=`${h}:${String(m).padStart(2,'0')}`;for(const b of document.querySelectorAll('[data-e]'))b.setAttribute('aria-pressed',b.dataset.e===cli.e)};
for(const k in ESTADOS){const b=document.createElement('button');b.dataset.e=k;b.textContent=ESTADOS[k].n;b.onclick=()=>{cli.e=k;guarda();dib()};$('ests').append(b)}
const guarda=()=>memo('ba3d-clima',cli.h.toFixed(2)+'|'+cli.e);$('hora').oninput=e=>{cli.poner(+e.target.value);cli.e=cli.e;guarda();dib()};$('pasa').onchange=e=>cli.pasa=e.target.checked;$('bcli').onclick=()=>{const c=$('clima');c.hidden=!c.hidden;$('sonido').hidden=true;$('bson').setAttribute('aria-pressed',false);$('bcli').setAttribute('aria-pressed',!c.hidden);if(!c.hidden){soltar();dib()}};setInterval(()=>{if(!$('clima').hidden)dib()},500);
// El mouse gira la cámara sin apretar nada. Con un clic queda tomado y gira sin tope; Esc lo suelta. Donde el navegador no deja tomarlo, sigue girando al llegar al borde.
const L=$('lienzo');let mir=null,ultMir=0,sens=+(memo('ba3d-sens')||1)||1,lejos=lim(+(memo('ba3d-lejos')||1)||1,.55,2.2),suelto=false,cur=null;
const tomado=()=>document.pointerLockElement===L,girar=(dx,dy,k)=>{gui-=dx*k;cab=lim(cab-dy*k,-1.35,1.35);ultMir=performance.now()};
const tomar=()=>{suelto=false;try{const q=L.requestPointerLock?.();q?.catch?.(()=>{})}catch{}},soltar=()=>{if(tomado())document.exitPointerLock()};
document.addEventListener('pointerlockchange',()=>{cur=null;if(!tomado()&&!quieto())suelto=true});
L.onpointerdown=e=>{if(e.pointerType==='mouse'){if(!tomado()&&!quieto())tomar();if(!quieto()){if(e.button===2)modo.arm.mira=true;else if(!e.button){modo.arm.gat=true;modo.arm.usar()}}return}mir={id:e.pointerId,x:e.clientX,y:e.clientY};L.setPointerCapture(e.pointerId)};
L.onpointermove=e=>{if(e.pointerType==='mouse'){if(quieto()||(suelto&&!tomado()))return;if(!tomado())cur={x:e.clientX/innerWidth,y:e.clientY/innerHeight};if(Math.abs(e.movementX)<400&&Math.abs(e.movementY)<400)girar(e.movementX,e.movementY,.0026*sens);return}if(mir?.id!==e.pointerId)return;girar(e.clientX-mir.x,e.clientY-mir.y,.006);mir.x=e.clientX;mir.y=e.clientY};
L.onpointerup=L.onpointercancel=e=>{if(e.pointerType==='mouse'){if(e.button===2)modo.arm.mira=false;else modo.arm.gat=false}else mir=null};L.onpointerleave=e=>{if(e.pointerType==='mouse')cur=null};L.oncontextmenu=e=>e.preventDefault();
L.addEventListener('wheel',e=>{e.preventDefault();lejos=lim(lejos*Math.exp(e.deltaY*(e.deltaMode?.03:.0011)),.55,2.2);memo('ba3d-lejos',lejos)},{passive:false});
/** con el cursor sin tomar, cerca del borde la cámara sigue girando */
const bordes=dt=>{if(!cur||tomado()||suelto||quieto())return;const b=.09,q=cur.x<b?cur.x/b-1:cur.x>1-b?(cur.x-1)/b+1:0;if(q&&cur.y>.16&&cur.y<.84)girar(q*q*Math.sign(q)*dt*2.4,0,sens)};
{const q=$('sens');q.value=sens;q.oninput=()=>{sens=+q.value;memo('ba3d-sens',sens)}}
const PA=$('palo'),B=PA.firstChild;let pd=null;const mp=e=>{const q=PA.getBoundingClientRect();let x=(e.clientX-q.left-q.width/2)/50,y=(e.clientY-q.top-q.height/2)/50;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}palo.x=x;palo.y=-y;B.style.transform=`translate(${x*38}px,${y*38}px)`};
PA.onpointerdown=e=>{pd=e.pointerId;PA.setPointerCapture(pd);mp(e)};PA.onpointermove=e=>pd===e.pointerId&&mp(e);PA.onpointerup=PA.onpointercancel=()=>{pd=null;palo.x=palo.y=0;B.style.transform=''};
$('acc').onclick=accion;$('emp').onclick=()=>modo.empujar();$('fue').onpointerdown=e=>{e.preventDefault();modo.arm.gat=true;modo.arm.usar()};$('fue').onpointerup=$('fue').onpointercancel=$('fue').onpointerleave=()=>modo.arm.gat=false;$('arma').onclick=()=>tactil&&modo.arm.otra();$('bvolar').onclick=e=>{volar();e.currentTarget.blur()};$('bmapa').onclick=()=>verMapa();$('bay').onclick=()=>{$('ayuda').hidden=!$('ayuda').hidden;soltar();$('mapa').hidden=true;botones()};$('cay').onclick=()=>{$('ayuda').hidden=true;botones()};$('cmapa').onclick=()=>{$('mapa').hidden=true;botones()};
for(const b of document.querySelectorAll('[data-def]')){b.setAttribute('aria-pressed',b.dataset.def===CAL);b.onclick=()=>{if(b.dataset.def===CAL)return;memo('ba3d-def',b.dataset.def);memo('ba3d-donde',JSON.stringify([J.x,J.y,gui]));location.reload()}}
function botones(){$('bvolar').setAttribute('aria-pressed',J.modo==='volar');$('bmapa').setAttribute('aria-pressed',!$('mapa').hidden);$('bolsa').setAttribute('aria-pressed',!$('juego').hidden);$('bolsa').hidden=modo.juega;$('bmodo').setAttribute('aria-pressed',!$('modos').hidden);$('bay').setAttribute('aria-pressed',!$('ayuda').hidden);$('vel').hidden=$('radio').hidden=!auto;$('brad').hidden=!auto||!!auto.dos||!!auto.alas||modo.juega}
function volar(){if(J.sub||J.boca||par.traba)return;if(J.modo!=='volar')par.salto();J.mir=null;if(auto)accion();if(J.modo==='volar'){J.modo='pie';if(piso(J.x,J.y)==='fuera'||choca(J.x,J.y))[J.x,J.y]=enCalle(J.x,J.y);[J.x,J.y]=libreCerca(...sacar(J.x,J.y,.4))}else{J.modo='volar';J.z+=6}botones()}
function cercano(){let m=4.2,q=null;for(const a of[...mios,...tr.a]){const d=Math.hypot(a.x-J.x,a.y-J.y)-(a.L-4)*.4;if(d<m){m=d;q=a}}return q}
function trenListo(){if(!J.sub||J.boca)return null;for(const g of trenes)if(g.visible&&g.userData.para){const c=Math.cos(est.ang),n=Math.sin(est.ang),dx=J.x-est.x,dy=J.y-est.y,a=dx*c+dy*n,t=(dx*n-dy*c)*g.userData.sg;if(Math.abs(a)<19&&t>0&&t<6.3){const v=vecina(est,g.userData.sg);if(v)return[v,g.userData.sg]}}return null}
/** ascensor del edificio Mitre: sube al mirador de la Güemes y vuelve a bajar */
const GUE=gals[1].mirador,alMir=()=>J.modo==='pie'&&!auto&&!J.sub&&!J.boca&&(J.mir||(J.z<3&&Math.hypot(J.x-GUE.puerta[0],J.y-GUE.puerta[1])<2.4));
async function ascensor(){const sube=!J.mir;$('carga').hidden=false;$('msj').textContent=sube?'Subiendo al mirador, piso 14':'Bajando a la galería';$('barra').firstChild.style.width='100%';await new Promise(q=>setTimeout(q,1300));if(sube){J.mir=GUE;J.x=GUE.c[0]+3.4;J.y=GUE.c[1];J.z=GUE.z;gui=J.h=0;cab=-.12;dist=0}else{J.mir=null;[J.x,J.y]=GUE.puerta;J.z=altoG(J.x,J.y);gui=J.h=Math.atan2(gals[1].halls[0][1]-J.y,gals[1].halls[0][0]-J.x);cab=0}sombra(true);$('carga').hidden=true}
async function accion(){if(quieto())return;if(alMir())return ascensor();
  if(auto&&(auto.dos||auto.alas)){const p=ve_.bajar(auto);if(!p){tarde='Bajá hasta la calle para salir';tardeT=tj+2.5;return}J.h=auto.h;auto=null;J.incl=null;J.modo='pie';[J.x,J.y]=p;J.z=alto(J.x,J.y);botones();return}
  if(auto){const a=auto;for(const sd of[1.75,-1.75,3]){const x=a.x-Math.sin(a.h)*sd,y=a.y+Math.cos(a.h)*sd;if(!choca(x,y,.4)&&piso(x,y)!=='fuera'){J.x=x;J.y=y;break}}a.v=0;auto=null;J.modo='pie';J.z=alto(J.x,J.y);J.h=a.h;botones();return}
  const t=trenListo();if(t){const[e]=t;$('carga').hidden=false;$('msj').textContent=`Línea ${e.l}. Próxima estación: ${e.n}`;$('barra').firstChild.style.width='100%';await Promise.all([ciu.cerca(e.x,e.y,50),new Promise(q=>setTimeout(q,1600))]);const n=Math.sin(e.ang),c=Math.cos(e.ang),sg=t[1];J.x=e.x+n*5.2*sg;J.y=e.y-c*5.2*sg;gui=J.h=e.ang;cab=-.05;cosas.act(J.x,J.y,true);sombra(true);$('carga').hidden=true;return}
  if(J.modo!=='pie'||J.sub||J.boca)return;const q=cercano(),w=!J.gal&&ve_.cerca();if(w&&(!q||w.d<1.1||w.t==='nave')){auto=ve_.montar(w);J.modo='auto';gui=auto.h;cab=-.12;botones();return}if(!q)return;const i=tr.a.indexOf(q);if(i>=0){tr.a.splice(i,1);q.v=0;mios.push(q);if(mios.length>4)mios.splice(1,1)}auto=q;J.modo='auto';gui=q.h;cab=-.12;botones()}

// --- Pasos
/** saca un punto de adentro de los autos */
function deAutos(x,y){for(const u of[...tr.a,...mios]){const ex=x-u.x,ey=y-u.y;if(ex*ex+ey*ey>40)continue;const k=Math.cos(u.h),w=Math.sin(u.h),f=ex*k+ey*w,t=-ex*w+ey*k,W=(u.t==='colectivo'?1.25:.9)+.3,H=u.L/2+.3;if(Math.abs(f)<H&&Math.abs(t)<W){if(W-Math.abs(t)<H-Math.abs(f)){const g=(t<0?-1:1)*W-t;x-=w*g;y+=k*g}else{const g=(f<0?-1:1)*H-f;x+=k*g;y+=w*g}}}return[x,y]}
function caminar(dt,a,o){const m=Math.hypot(a,o);if(m>1){a/=m;o/=m}const corre=tec.ShiftLeft||tec.ShiftRight||(tactil&&m>.96),v=(corre?(J.mej?.zapas?8.9:7.2):3.6)*Math.min(1,m);
  const c=Math.cos(gui),n=Math.sin(gui),dx=(c*a+n*o)*v*dt,dy=(n*a-c*o)*v*dt;let x=J.x+dx,y=J.y+dy;
  if(m>.05){const h=Math.atan2(dy,dx);J.h+=ang(h-J.h)*Math.min(1,12*dt)}J.paso+=((m>.05?(corre?1.5:1):0)-J.paso)*Math.min(1,9*dt);J.f+=dt*(corre?11:7.4)*(m>.05?1:0);
  if(J.mir){const c=J.mir.c,R=J.mir.r;let ex=x-c[0],ey=y-c[1];const l=Math.hypot(ex,ey)||1,k=lim(l,R[0]+.35,R[1]-.4)/l;J.x=c[0]+ex*k;J.y=c[1]+ey*k;J.z=J.mir.z;return}
  const q=enBoca(x,y);
  if(q&&Math.abs(q.t)<HO&&(J.boca||(J.sub?q.a>=LE-.2:q.a<.9))&&q.a>-.05&&q.a<LE+.02){J.boca=q.b;q.t=lim(q.t,-HO+.32,HO-.32);[x,y]=deBoca(q.b,q.a,q.t);J.sub=q.a>LE*.5;J.x=x;J.y=y;J.z=VER+desnivel(x,y)-BA*q.a/LE;return}
  if(J.boca){ // sale por arriba, por abajo o choca con el costado
    if(q&&q.a<=0){J.boca=null;J.sub=false}else if(q&&q.a>=LE&&Math.abs(q.t)<HO){J.boca=null;J.sub=true}else{const w=enBoca(J.x,J.y);if(w)[J.x,J.y]=deBoca(J.boca,lim(w.a+(dx*J.boca.d[0]+dy*J.boca.d[1]),0,LE),lim(w.t,-HO+.32,HO-.32));const u=enBoca(J.x,J.y);if(u)J.z=VER+desnivel(J.x,J.y)-BA*lim(u.a,0,LE)/LE;return}}
  if(J.sub){const puerta=q&&Math.abs(q.t)<HO-.1&&q.a>LE-.4&&q.a<LE+1.2;const R=.35;let ok=false;for(const[px,py]of[[x,y],[J.x+dx,J.y],[J.x,J.y+dy]]){const b=zona(px,py);if(!b)continue;if(b.m<R&&!puerta){const l=b.m||1e-6;x=b.qx+(px-b.qx)/l*R;y=b.qy+(py-b.qy)/l*R;if(!zona(x,y))continue}else{x=px;y=py}ok=true;break}if(ok){J.x=x;J.y=y}J.z=sub.piso+desnivel(J.x,J.y);return}
  [x,y]=andar(J.x,J.y,x,y,.35);[x,y]=q&&q.a<.25&&Math.abs(q.t)<HO?[x,y]:esquivar(x,y);[x,y]=deAutos(x,y);
  if(piso(x,y)==='fuera'||(pared(x,y)?!pared(J.x,J.y):choca(x,y,.1,true)&&!pared(J.x,J.y)))return;J.x=x;J.y=y;const z=altoG(x,y);J.z+=(z-J.z)*Math.min(1,14*dt)}
function manejar(dt,a,o){const q=auto,g=q.t==='colectivo',me=J.mej?.motor&&!g?1.16:1,vm=(g?17:27)*me;
  if(a>0)q.v+=(q.v<0?14:g?3.4:6.4*me*me)*a*(1-Math.max(0,q.v)/vm)*dt;else if(a<0)q.v+=(q.v>0?13:3.6)*a*dt;else q.v-=Math.sign(q.v)*Math.min(Math.abs(q.v),1.6*dt);if(tec.Space)q.v-=Math.sign(q.v)*Math.min(Math.abs(q.v),18*dt);q.v=lim(q.v,-6,vm);
  q.dir=(q.dir||0)+(o-(q.dir||0))*Math.min(1,6*dt);const gi=.62/(1+Math.abs(q.v)*.055);q.h-=Math.tan(q.dir*gi)*q.v/(q.L*.64)*dt;
  let x=q.x+Math.cos(q.h)*q.v*dt,y=q.y+Math.sin(q.h)*q.v*dt,golpe=0;const W=g?1.2:.86,n=g?5:3,H=q.L/2-W; // el auto son varios círculos
  for(let i=0;i<n;i++){const k=-H+2*H*i/(n-1),cx=x+Math.cos(q.h)*k,cy=y+Math.sin(q.h)*k,[sx,sy,t]=sacar(cx,cy,W);let ax=sx-cx,ay=sy-cy;const b=enBoca(sx,sy);if(b&&b.a>-1&&Math.abs(b.t)<HO+W){const w=(b.t<0?-1:1)*(HO+W+.05)-b.t;ax-=b.b.d[1]*w;ay+=b.b.d[0]*w;golpe=1}if(t||ax||ay){x+=ax;y+=ay;const l=Math.hypot(ax,ay)||1,cr=Math.abs(ax/l*Math.cos(q.h)+ay/l*Math.sin(q.h));golpe=Math.max(golpe,cr);q.h+=(ax*-Math.sin(q.h)+ay*Math.cos(q.h))*(k/H)*.12}}
  for(const u of[...tr.a,...mios]){if(u===q)continue;const dx=x-u.x,dy=y-u.y,R=(q.L+u.L)/2;if(dx*dx+dy*dy>R*R)continue;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const ax=x+Math.cos(q.h)*H*i,ay=y+Math.sin(q.h)*H*i,bx=u.x+Math.cos(u.h)*(u.L/2-.9)*j,by=u.y+Math.sin(u.h)*(u.L/2-.9)*j,ex=ax-bx,ey=ay-by,l=Math.hypot(ex,ey)||1e-6,w=W+(u.t==='colectivo'?1.2:.86);if(l<w){x+=ex/l*(w-l);y+=ey/l*(w-l);u.v=Math.max(0,(u.v||0)*.5);golpe=Math.max(golpe,.6*Math.abs(ex/l*Math.cos(q.h)+ey/l*Math.sin(q.h)))}}}
  if(golpe>.15)q.v*=Math.max(0,1-golpe*.9)*(golpe>.5?-.12:1);if(piso(x,y)==='fuera'){q.v*=-.2;x=q.x;y=q.y}
  q.x=x;q.y=y;J.x=x;J.y=y;J.z=altoC(x,y);seguir(dt,q)}
const seguir=(dt,q)=>{if(performance.now()-ultMir>1400&&Math.abs(q.v)>.6){gui+=ang((q.v<-1?q.h+Math.PI*0:q.h)-gui)*Math.min(1,2.6*dt);cab+=(-.1-cab)*Math.min(1,2*dt)}};
function planear(dt,a,o){const v=(tec.ShiftLeft||tec.ShiftRight?75:26)*dt,c=Math.cos(gui),n=Math.sin(gui),k=Math.cos(cab);J.x=lim(J.x+(c*a*k+n*o)*v,X0+5,X1-5);J.y=lim(J.y+(n*a*k-c*o)*v,Y0+5,Y1-5);J.z=lim(J.z+(Math.sin(cab)*a+(tec.KeyE?1:0)-(tec.KeyQ?1:0))*v,desnivel(J.x,J.y)+1,260)}
const enAuto=(x,y)=>{for(const l of[tr.a,mios])for(const u of l){const ex=x-u.x,ey=y-u.y;if(ex*ex+ey*ey>42)continue;const a=Math.cos(u.h),b=Math.sin(u.h);if(Math.abs(ex*a+ey*b)<u.L/2+.3&&Math.abs(ey*a-ex*b)<1.25)return true}return false},tronco=(x,y)=>{const q=sacar(x,y,.12);return q[2]};
const ojo=new T.Vector3();
const fovB=()=>cam.aspect<1?78:66;
function camara(dt){const fv=fovB()*(1-.36*(J.apu||0));if(Math.abs(cam.fov-fv)>.05&&(J.apu>0||cam.fov<fovB()-.05)){cam.fov=fv;cam.updateProjectionMatrix()}const c=Math.cos(gui),n=Math.sin(gui),k=Math.cos(cab),pr=primera||J.sub||J.boca||J.mir||J.modo==='volar';let D=0,H=1.66;if(!pr){D=(auto?(auto.alas?8.5:auto.dos?4.6:auto.t==='colectivo'?13:7.2):4)*lejos*(J.homb?.8-.36*(J.apu||0):1);H=auto?(auto.alas?2.2:auto.dos?1.85:auto.t==='colectivo'?3.6:2.1):1.75}else if(auto)H=auto.alas?1.1:auto.dos?1.62:1.35;else if(J.modo==='volar')H=0;
  let q=D;if(D){for(let i=1;i<=10;i++){const d=D*i/10;const X=J.x-c*k*d,Y=J.y-n*k*d;if((auto?.alas?techoEn(X,Y)>J.z+H-Math.sin(cab)*d-.3:choca(X,Y,.25,true))||(!auto&&J.z+H-Math.sin(cab)*d<J.z+1.75&&enAuto(X,Y))||(d>.9&&!auto?.alas&&tronco(X,Y))){q=Math.max(.5,D*(i-1)/10);break}}}dist=q<dist?q:dist+(q-dist)*Math.min(1,5*dt);if(pr)dist=0;
  const al=!pr&&!auto&&!choca(J.x+n*.6,J.y-c*.6,0,true)&&!choca(J.x+n*.6-c*k*dist,J.y-c*.6-n*k*dist,0,true)?(J.homb?.62:.35)*Math.min(1,dist/(J.homb?1.4:3)):0,px=J.x+n*al,py=J.y-c*al,z=J.z+H;let ez=z-Math.sin(cab)*dist;if(!pr)ez=Math.max(ez,Math.min(J.z+1.2,alto(px-c*k*dist,py-n*k*dist)+.35));ojo.set(px-c*k*dist,ez,-(py-n*k*dist));cam.position.copy(ojo);cam.rotation.set(cab,gui-Math.PI/2,0);return !pr&&dist>.9}

// --- Pantalla
const mini=$('mini').getContext('2d'),pl=$('plano').getContext('2d');function dibMini(){const g=mini,W=336,k=1.35;g.setTransform(1,0,0,1,0,0);g.fillStyle='#b0aa96';g.fillRect(0,0,W,W);g.translate(W/2,W/2);g.rotate(gui-Math.PI/2);g.scale(k,k);g.drawImage(plano,-(J.x-X0),-(Y1-J.y));par.mini(g);const pt=(x,y,c,t)=>{g.fillStyle=c;g.beginPath();g.arc(x-J.x,J.y-y,t,0,TAU);g.fill()};for(const b of sub.bocas)if(Math.abs(b.p[0]-J.x)+Math.abs(b.p[1]-J.y)<190)pt(b.p[0],b.p[1],COL[b.l],4);for(const a of tr.a)pt(a.x,a.y,'#fff',2.4);ve_.mini(pt);modo.mini(pt);for(const a of mios)if(a!==auto)pt(a.x,a.y,'#ffd23c',4.5);g.setTransform(1,0,0,1,W/2,W/2);g.rotate(auto?gui-auto.h:gui-J.h);g.fillStyle='#d92b2b';g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(0,-17);g.lineTo(12,13);g.lineTo(0,6);g.lineTo(-12,13);g.closePath();g.stroke();g.fill()}
const COL={A:'#1d9ecc',B:'#cc1e24',C:'#0c549e',D:'#008060',E:'#6d2380'};
function verMapa(){const m=$('mapa');m.hidden=!m.hidden;$('ayuda').hidden=$('juego').hidden=$('modos').hidden=true;botones();if(m.hidden)return;soltar();pl.drawImage(plano,0,0);pl.textAlign='center';pl.lineJoin='round';const T_=(t,x,y,f,c)=>{pl.font=`700 ${f}px Archivo,sans-serif`;pl.lineWidth=8;pl.strokeStyle='#14233f';pl.strokeText(t,x,y);pl.fillStyle=c;pl.fillText(t,x,y)};pl.textAlign='center';for(const e of sub.estaciones){const x=e.x-X0,y=Y1-e.y;pl.fillStyle=COL[e.l];pl.beginPath();pl.arc(x,y,15,0,TAU);pl.fill();pl.fillStyle='#fff';pl.font='700 20px Archivo,sans-serif';pl.fillText(e.l,x,y+7)}
  const puestas=[],RO={congreso:[-50,70,'left'],molino:[-20,-46,'left'],inmobiliaria:[-10,62],barolo:[40,-24,'left'],obelisco:[0,-34],prensa:[-50,-40,'right'],municipal:[-60,14,'right'],cabildo:[-24,44,'right'],catedral:[-40,-34,'right'],piramide:[0,64],nacion:[-20,-66],rosada:[90,-50,'right'],hipotecario:[-10,-40]};for(const l of lugares){let[a,b,c]=RO[l.id]||[];const t=a===undefined?21:29;if(t<29){pl.font=pl.font.replace(/\d+px/,'21px');const w=pl.measureText(l.n).width;for(const[p,q]of[[0,34],[0,-20],[w/2+20,7],[-w/2-20,7],[0,58],[0,-46],[w/2+20,30],[-w/2-20,30],[w/2+20,-16],[-w/2-20,-16],[0,84],[0,-72]]){a=p;b=q;const R=[l.x-X0+p-w/2,Y1-l.y+q-20,w,24];if(!puestas.some(r=>R[0]<r[0]+r[2]&&R[0]+R[2]>r[0]&&R[1]<r[1]+r[3]&&R[1]+R[3]>r[1]))break}pl.fillStyle='#ffd27a';pl.beginPath();pl.arc(l.x-X0,Y1-l.y,6,0,TAU);pl.fill()}pl.textAlign=c||'center';T_(l.n,l.x-X0+a,Y1-l.y+b,t,'#fff');const w=pl.measureText(l.n).width;puestas.push([l.x-X0+a-(c==='left'?0:c==='right'?w:w/2),Y1-l.y+b-t,w,t+4])}pl.textAlign='center';modo.arm.enMapa((x,y,n,v,l)=>{if(!v&&l)return;x-=X0;y=Y1-y;pl.fillStyle='#8a3ffc';pl.strokeStyle='#fff';pl.lineWidth=5;pl.beginPath();pl.arc(x,y,v?20:38,0,TAU);pl.fill();pl.stroke();if(v)T_(n,x,y+(l?92:56),32,'#e3d2ff');else{pl.fillStyle='#fff';pl.font='800 54px Archivo,sans-serif';pl.fillText('?',x,y+19)}});par.mapa(pl,T_);pl.fillStyle='#d92b2b';pl.strokeStyle='#fff';pl.lineWidth=5;pl.beginPath();pl.arc(J.x-X0,Y1-J.y,14,0,TAU);pl.fill();pl.stroke()}
$('sitios').append(...lugares.map(l=>{const b=document.createElement('button');b.textContent=l.n;b.onclick=()=>{$('mapa').hidden=true;par.salto();ir(...(VISTAS[l.id]||l.v))};return b}));
$('plano').onclick=e=>{const q=e.currentTarget.getBoundingClientRect(),x=X0+(e.clientX-q.left)/q.width*(X1-X0),y=Y1-(e.clientY-q.top)/q.height*(Y1-Y0),c=enCalle(x,y);$('mapa').hidden=true;par.salto();piso(x,y)==='vereda'&&!choca(x,y,.5)?ir(x,y):ir(c[0],c[1],c[0]+Math.cos(c[2])*50,c[1]+Math.sin(c[2])*50)};
let tarde='',tardeT=0;let tcal=0;function cartel(t){if(t-tcal<.35)return;tcal=t;let n='',z='';if(J.sub&&est){n=est.n;z='Subte, línea '+est.l}else{let m=60;for(const e of tr.e){if(!e.n)continue;for(let i=1;i<e.p.length;i++){const[ax,ay]=e.p[i-1],[bx,by]=e.p[i],vx=bx-ax,vy=by-ay,k=lim(((J.x-ax)*vx+(J.y-ay)*vy)/(vx*vx+vy*vy||1),0,1),d=Math.hypot(J.x-ax-vx*k,J.y-ay-vy*k);if(d<m){m=d;n=e.n}}}let w=110;for(const l of lugares){const d=Math.hypot(l.x-J.x,l.y-J.y);if(d<w){w=d;z=l.n}}}
  if(J.mir)z='Mirador de la Galería Güemes';else if(J.gal)z=J.gal.nombre||'Galería del Palacio Barolo';$('cn').textContent=n||'Buenos Aires';$('cz').textContent=z;$('cz').hidden=!z;
  let av='',bt='';if(!auto&&J.modo==='pie'){const tl=trenListo();if(alMir()){av=J.mir?'Bajar en ascensor':'Subir al mirador';bt=J.mir?'Bajar':'Subir'}else if(tl){av=`Subir al subte hacia ${tl[0].n}`;bt='Subir'}else if(!J.sub&&!J.boca){const w=!J.gal&&ve_.cerca(),q=cercano();if(w&&(!q||w.d<1.1||w.t==='nave')){av='Subir a '+NOMBRE[w.t];bt='Subir'}else if(q){av='Subir al auto';bt='Subir'}}}else if(auto?.alas){av=tj<tardeT?tarde:auto.posada?'Bajar de la nave':t-t0<60||tj-(auto.des??=tj)<9?mando.on?`${mando.letra(7)} sube, ${mando.letra(6)} baja, ${mando.letra(0)} acelera`:'E sube, Q baja, Mayús acelera':'';bt=auto.posada?'Bajar':''}else if(auto&&Math.abs(auto.v)<2){av=t-t0<40||auto.dos?'Bajar de'+(auto.dos?' '+NOMBRE[auto.t]:'l auto'):'';bt='Bajar'}const A=$('aviso');A.hidden=!av;if(av){A.textContent='';if(!tactil||mando.on){const k=document.createElement('kbd');k.textContent=mando.on?mando.letra(3):'F';A.append(k)}A.append(av)}$('acc').hidden=!bt;$('fue').hidden=$('emp').hidden=!tactil||modo.m!=='zombies'||!!auto;$('acc').textContent=bt;if(auto)$('vel').firstChild.textContent=Math.round(Math.abs(auto.v)*3.6)}

// --- Modos de juego
const ve_=new Vehiculos({escena:s,prot,obj,cosas,J,gente,lugares,tec,gui:()=>gui,cab:()=>cab,fuera:(x,y)=>deAutos(x,y),enBoca:(x,y)=>enBoca(x,y),bocas:sub.bocas});
const son=new Sonidos(memo,tactil);
const modo=new Modos({son,escena:s,cam,J,gente,tr,cli,lugares,sub,zona:(x,y)=>zona(x,y),alto:()=>innerHeight*pr,$,memo,tactil,soltar,autos:tr.max,gui:()=>gui,auto:()=>auto,adentro:()=>!!J.gal||!!J.mir,cab:()=>cab,girar:(a,b)=>{gui+=a;cab=lim(cab+b,-1.35,1.35)},enAuto:(x,y)=>enAuto(x,y),tronco:(x,y)=>tronco(x,y),ir:(...a)=>ir(...a),viaje:async(t,f)=>{await f()}});
// --- La partida: encargos, carreras y libros
/** baja al jugador de lo que esté manejando, sin buscar dónde */
const apear=()=>{if(!auto)return;auto.v=0;if(auto.dos||auto.alas)ve_.bajar(auto,true);auto=null;J.incl=null;J.modo='pie'};
/** deja al jugador al volante de su auto, en la calle más cercana o donde se pida */
const darAuto=async(t,x,y,h)=>{apear();J.mir=null;if(x===undefined)[x,y,h]=enCalle(J.x,J.y);const q=mios[0];Object.assign(q,{t,L:LARGO[t],x,y,h,v:0,dir:0});tr.a=tr.a.filter(a=>Math.hypot(a.x-x,a.y-y)>13);auto=q;J.modo='auto';J.x=x;J.y=y;J.z=altoC(x,y);gui=h;cab=-.12;ultMir=0;await ciu.cerca(x,y,40);sombra(true);botones()};
const darDos=async(t,x,y,h)=>{apear();J.mir=null;if(x===undefined){[x,y]=libreCerca(J.x+Math.cos(gui)*1.2,J.y+Math.sin(gui)*1.2);h=gui}tr.a=tr.a.filter(a=>Math.hypot(a.x-x,a.y-y)>11);J.x=x;J.y=y;J.z=alto(x,y);const o=[x,y,J.z,h,1,4];obj.objetos[t].push(o);agregarPoste(x,y,.22);auto=ve_.montar({t,o});J.modo='auto';gui=h;cab=-.12;await ciu.cerca(x,y,40);sombra(true);botones()};
const par=new Partida({vistas:VISTAS,escena:s,J,gente,lugares,tr,gals,sub,son,modo,$,memo,tactil,vestir,gui:()=>gui,auto:()=>auto,darAuto,darDos,ir:(...a)=>ir(...a),soltar,botones:()=>botones(),vibrar:(...a)=>mando.vibrar(...a),libros:libros.libros,puesto:libros.puesto});addEventListener('pagehide',()=>par.guardar());
function verJuego(){if(modo.juega)return verModos();const m=$('juego');m.hidden=!m.hidden;$('mapa').hidden=$('ayuda').hidden=$('modos').hidden=true;if(!m.hidden){soltar();par.hoja();m.scrollTop=0}botones()}
$('bolsa').onclick=e=>{verJuego();e.currentTarget.blur()};$('cjue').onclick=()=>{$('juego').hidden=true;botones()};
// --- Joystick
const mando=new Mando({tec,tecla,quieto,modo,J,memo,auto:()=>auto,girar:(x,y)=>{gui-=x;cab=lim(cab-y,-1.35,1.35);ultMir=performance.now()},zoom:k=>{lejos=lim(lejos*k,.55,2.2)},radio:d=>otraRadio(d),activo:si=>{document.body.classList.toggle('mando',si);son.iniciar();if(si&&mando.nuevo){mando.nuevo=false;if(!modo.juega)par.nota('Joystick conectado',`${mando.letra(3)} sube y baja de los vehículos, ${mando.letra(9)} abre los encargos y ${mando.letra(8)}, el mapa. Los demás botones están en la ayuda (?).`,9)}}});
{const q=$('msens');q.value=mando.sens;q.oninput=()=>{mando.sens=+q.value;memo('ba3d-msens',mando.sens)};const v=$('mvib');v.checked=memo('ba3d-vib')!=='0';v.onchange=()=>{memo('ba3d-vib',v.checked?'1':'0');if(v.checked)mando.vibrar(.5,.5,250)}}
let vAnt=0,espAnt=0;const vibra=()=>{if(!mando.on)return;const v=Math.abs(auto?.v||0);if(vAnt-v>2.2)mando.vibrar((vAnt-v)/12,.5,220);vAnt=v;if(modo.m==='zombies'){if(modo.dano>.98)mando.vibrar(.7,.3,200);const e=modo.arm.esp||0;if(e>espAnt+.03)mando.vibrar(.45,.35,90);espAnt=e}};
function verModos(){const m=$('modos');m.hidden=!m.hidden;$('mapa').hidden=$('ayuda').hidden=$('juego').hidden=true;if(!m.hidden)soltar();botones()}
const elegir=async m=>{par.dejar();$('modos').hidden=$('fin').hidden=true;if(auto?.alas){[J.x,J.y]=ve_.bajar(auto,true);J.z=alto(J.x,J.y);auto=null;J.incl=null;J.modo='pie'}await modo.poner(m);ve_.poblar(m==='marcianos');for(const b of document.querySelectorAll('[data-m]'))b.setAttribute('aria-pressed',b.dataset.m===m);if(m==='zombies'){[J.x,J.y]=[J.x,J.y];if(J.sub||J.modo==='volar')await ir(...V0)}for(let i=0;i<tr.max*.8;i++)tr.nacer(J.x,J.y,18,230);sombra(true);botones()};
for(const m in FICHA){const b=document.createElement('button');b.dataset.m=m;b.setAttribute('aria-pressed',m==='normal');const n=document.createElement('b'),d=document.createElement('span');n.textContent=FICHA[m].n;d.textContent=FICHA[m].d;b.append(n,d);b.onclick=()=>elegir(m);$('lmod').append(b)}
$('bmodo').onclick=verModos;$('cmod').onclick=()=>{$('modos').hidden=true;botones()};$('otra').onclick=()=>elegir(modo.m);$('nada').onclick=()=>elegir('normal');
// --- Bucle
// Resplandor de faroles, faros y carteles: solo donde la placa lo aguanta
let com=null,flor=null,ocl=null;if(!tactil&&CAL!=='liviana'){try{const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)});com=new EffectComposer(r,rt);com.addPass(new RenderPass(s,cam));ocl=new Oclusion(cam);com.addPass(ocl);flor=new UnrealBloomPass(new T.Vector2(4,4),.1,.55,1);com.addPass(flor);com.addPass(new OutputPass())}catch(e){console.warn(e);com=null}}
const ajustar=()=>{r.setSize(innerWidth,innerHeight,false);if(com){com.setPixelRatio(pr);com.setSize(innerWidth,innerHeight)}cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?78:66;cam.updateProjectionMatrix()};addEventListener('resize',ajustar);ajustar();
const pve=[0,0];let tve=-1,techo=9,t0=0,ant=0,tj=0,cu=0,tcu=0,abajo=false;
function paso(dt,dib=true){const dts=dt;mando.leer(dts);if((modo.juega||par.e)&&quieto())dt=0;tj+=dt;AGUA.value=tj;const p=quieto();
  let a=p?0:(tec.KeyW||tec.ArrowUp?1:0)-(tec.KeyS||tec.ArrowDown?1:0)+palo.y,o=p?0:(tec.KeyD||tec.ArrowRight?1:0)-(tec.KeyA||tec.ArrowLeft?1:0)+palo.x;if(!p){a+=mando.y+mando.ga;o+=mando.x}a=lim(a,-1,1);o=lim(o,-1,1);if(par.traba){a=o=0;if(auto)auto.v=0}
  for(const g of gals)if(g.g)g.g.visible=!J.sub&&!J.mir&&(J.gal===g||g.eje.some(q=>Math.hypot(J.x-q[0],J.y-q[1])<(g.halls?120:230)));J.gal=!J.sub&&!J.mir&&J.z<(J.modo==='volar'?13:4)&&enGal(J.x,J.y);if(auto?.alas)ve_.pilotear(dt,a,o,auto);else if(auto?.dos){ve_.pedalear(dt,a,o,auto);seguir(dt,auto)}else if(auto)manejar(dt,a,o);else if(J.modo==='volar')planear(dt,a,o);else caminar(dt,a,o);
  est2.length=0;if(auto)est2.push(auto);else if(!J.sub&&J.modo==='pie')est2.push({x:J.x,y:J.y,L:.6});for(const m of mios)if(m!==auto)est2.push(m);
  const zz=modo.m==='zombies';tr.act(dt,J.x,J.y,est2,zz?140:250);modo.act(dt);ve_.act(dt);gente.act(dt,J.x,J.y,zz?(tactil?58:72):tactil?80:120,auto?[auto]:[]);actTrenes(tj);par.act(dt);vibra();son.act(dts,{J,auto,modo,cli,tr,gente,trenes,ve:ve_,gui,tec,a,lugares});
  if(!dib)return;bordes(dt);const ve=camara(dt);if(!J.sub&&fa.act(cam.position.x,-cam.position.z,gui,Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect)+Math.max(0,Math.abs(cab)-.3)))ciu.cambio=true;tr.dibujar(mios);if(auto?.alas)ve_.poneNave(auto);gente.dibujar(ve&&(!auto||auto.dos||auto.alas)?J:null,J.sub);modo.arm.dibujar(ve&&!auto);man.m.visible=!J.sub;man.dibujar([...tr.a,...mios],ve&&(!auto||auto.dos)&&!J.boca?[...gente.g,J]:gente.g);if(cosas.act(J.x,J.y))ciu.cambio=true;ciu.cerca(J.x,J.y,-1);
  if(cli.act(dt,J,[...tr.a,...(auto&&!auto.dos&&!auto.alas?[auto]:[])],auto,J.sub))ciu.cambio=true;if(J.sub!==abajo){abajo=J.sub;s.background=abajo?negro:null;cli.cie.visible=!abajo;if(abajo){cli.guarda=s.fog;s.fog=new T.Fog(0x0c0d10,45,150)}else{s.fog=cli.guarda;cli.ya=true}}if(J.sub){luz.intensity=0;s.environment=envSub;s.environmentIntensity=1.05;r.toneMappingExposure=.92}else{s.environment=cli.rt.texture;luz.intensity=cli.fl}
  if(tj-tve>.4||Math.hypot(cam.position.x-pve[0],cam.position.z-pve[1])>25){tve=tj;pve[0]=cam.position.x;pve[1]=cam.position.z;verEmb()}if(!J.sub)sombra();dibMini();cartel(tj);if(com){flor.strength=J.sub?.10:.06+.24*cli.nz;com.render(dt)}else r.render(s,cam)}
const don=don0;memo('ba3d-donde','null');if(don&&isFinite(don[0]+don[1]+don[2])&&piso(don[0],don[1])!=='fuera')await ir(don[0],don[1],don[0]+Math.cos(don[2])*40,don[1]+Math.sin(don[2])*40,3);else await ir(...V0);{const q=new URLSearchParams(location.search).get('modo');if(FICHA[q]&&q!=='normal')await elegir(q)}let g0=performance.now();ant=g0;
const bucle=t=>{const dt=Math.min(.05,Math.max(0,(t-ant)/1000));ant=t;paso(dt);
  cu++;if(t-tcu>2500){const f=cu*1000/(t-tcu);if(tcu&&!document.hidden){if(CAL!=='maxima'){let n=pr;const piso_=f<13?Math.min(K.min,.75):K.min;if(f<27)n=Math.max(piso_,pr*.85),techo=pr*.97;else if(f>54)n=Math.min(K.max,techo,pr*1.12);if(Math.abs(n-pr)>.03)r.setPixelRatio(pr=n),ajustar();else if(f<24&&ocl?.enabled)ocl.enabled=false;else if(f<24&&fa.R>22){fa.R*=.75;fa.RF*=.75;fa.sucio=true}}}cu=0;tcu=t}window.listo=1};
r.setAnimationLoop(bucle);
window.prueba={par,mando,darAuto,darDos,enCalle,enGal,gals,enBoca,VISTAS,get lejos(){return lejos},son,techo:techoEn,ve:ve_,obj,cosas,modo,elegir,restoEmb,verEmb,emb,get ocl(){return ocl},ajustar,get com(){return com},fa,cam,luz,s,K,cli,CAL,get pr(){return pr},J,tr,gente,ciu,r,paso,ir,mios,sub,tec,accion,parar:()=>r.setAnimationLoop(null),get auto(){return auto},ver:(g,c)=>{gui=g;cab=c},get est(){return est},trenes,zona,trenListo,get gui(){return gui}};
}catch(e){console.error(e);falla('No se pudo mostrar la ciudad. Recargá la página o probá con otro navegador.')}
