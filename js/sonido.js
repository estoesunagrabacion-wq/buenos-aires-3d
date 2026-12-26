// Sonido y música. Todo es propio: los efectos se sintetizan en src/efectos.py y la música se compone en src/musica.py.
import {tierra as suelo,alto} from './mundo.js';
const TAU=Math.PI*2,rz=(a,b)=>a+Math.random()*(b-a),lim=(v,a,b)=>Math.max(a,Math.min(b,v)),paso1=(a,b,v)=>{v=lim((v-a)/(b-a),0,1);return v*v*(3-2*v)};
/** emisoras inventadas */
export const RADIO=[{n:'FM Fuelle',g:'tango',p:['tango','milonga','vals']},{n:'La Bailadora',g:'cumbia',p:['cumbia']},{n:'Radio Adoquín',g:'rock',p:['rock']},{n:'Neón 24',g:'electrónica',p:['electronica']},{n:'Radio apagada',g:'',p:[]}];
const MAR=[1,2.6,6,10.5,16,23,40]; // cambios de marcha, m/s

export class Sonidos{
  constructor(memo,tactil){this.memo=memo;this.tac=tactil;const n=(k,d)=>{const v=memo(k);return v===null||v===undefined||v===''||isNaN(+v)?d:lim(+v,0,1)};this.ve=n('ba3d-ve',memo('ba3d-son')==='0'?0:.8);this.vm=n('ba3d-vm',.6);this.em=lim(+(memo('ba3d-em')||0)|0,0,RADIO.length-1);
    this.buf=new Map();this.bu={};this.t=0;this.lento=0;this.voz=[];this.pend=0;this.can={};this.tm={ave:4,gav:6,bar:40,cam:25,boc:9,bri:2,ale:20};this.pie_=0;this.cola=null;this.pausa=3;this.nmus=0;this.agua=0;this.verde=0;this.pv=0;
    const e=()=>this.iniciar();for(const k of['pointerdown','keydown','touchend'])addEventListener(k,e,{passive:true});document.addEventListener('visibilitychange',()=>{if(this.a)document.hidden?this.a.suspend().catch(()=>{}):this.a.resume().catch(()=>{})})}
  /** los navegadores piden un clic o una tecla antes de dejar sonar */
  iniciar(){if(this.a){if(this.a.state==='suspended'&&!document.hidden)this.a.resume().catch(()=>{});return}if(this.no)return;let a;try{try{a=new AudioContext(this.tac?{sampleRate:32000}:{})}catch{a=new AudioContext()}}catch{this.no=true;return}
    this.a=a;this.tope=Math.min(20000,a.sampleRate*.48);const G=(v,d)=>{const g=a.createGain();g.gain.value=v;g.connect(d);return g};const li=this.com=a.createDynamicsCompressor();li.threshold.value=-5;li.knee.value=3;li.ratio.value=20;li.attack.value=.002;li.release.value=.12;li.connect(a.destination);const c=a.createDynamicsCompressor();c.threshold.value=-20;c.ratio.value=3;const pre=G(1.9,c);c.connect(li);
    this.mus=G(this.vm**1.5,pre);this.mf=a.createBiquadFilter();this.mf.type='lowpass';this.mf.frequency.value=this.tope;this.mf.connect(this.mus);this.efe=G(this.ve**1.5,pre);this.arm=G(.5,this.efe);
    // lo de afuera pasa por un filtro: desde un auto, una galería o el subte se oye apagado
    this.ext=a.createBiquadFilter();this.ext.type='lowpass';this.ext.frequency.value=this.tope;this.ext.connect(this.efe);
    const n=a.sampleRate,s=a.createBuffer(1,n,n),d=s.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.blanco=s;
    const L=n*2.1|0,ir=a.createBuffer(2,L,n);for(let k=0;k<2;k++){const x=ir.getChannelData(k);let y=0;for(let i=0;i<L;i++){y+=((Math.random()*2-1)-y)*.42;x[i]=y*Math.exp(-i/n*3.2)*(i<n*.012?0:1)}}this.eco=a.createConvolver();this.eco.buffer=ir;this.eg=G(0,this.efe);this.eco.connect(this.eg);this.sec=G(1,this.efe);
    fetch('audio/audio.json').then(r=>r.json()).then(async j=>{this.ix=j;this.fx=await this.traer('efectos')}).catch(e=>{console.warn('sin sonidos',e)})}
  volumen(q,v){v=lim(v,0,1);if(q==='m'){this.vm=v;this.memo('ba3d-vm',v.toFixed(2))}else{this.ve=v;this.memo('ba3d-ve',v.toFixed(2))}if(this.a)this.fijar((q==='m'?this.mus:this.efe).gain,v**1.5,.05)}
  /** calla todo o vuelve a como estaba */
  callar(){if(this.vm>0||this.ve>0){this.antes=[this.vm,this.ve];this.volumen('m',0);this.volumen('e',0)}else{const[m,e]=this.antes||[.6,.8];this.volumen('m',m);this.volumen('e',e)}}
  fijar(p,v,k=.12){if(!isFinite(v))return;p.setTargetAtTime(v,this.a.currentTime,k)}
  traer(n){let q=this.buf.get(n);if(!q){q=fetch(`audio/${n}.mp3`).then(r=>{if(!r.ok)throw Error(n+' '+r.status);return r.arrayBuffer()}).then(b=>this.a.decodeAudioData(b));q.catch(e=>{console.warn('audio',e);this.buf.set(n,new Promise(()=>{}))});this.buf.set(n,q);
      if(this.ix?.musica[n]){const M=[...this.buf.keys()].filter(k=>this.ix.musica[k]);while(M.length>(this.tac?2:3)){const k=M.find(k=>!Object.values(this.can).some(c=>c.n===k)&&k!==n);if(!k)break;this.buf.delete(k);M.splice(M.indexOf(k),1)}}}return q}

  // --- Sonidos cortos
  /** o: v volumen, r velocidad, x,y,z lugar en la ciudad (si falta, suena encima), ref distancia a la que suena entero, eco, ret segundos de espera, sal salida */
  corto(n,o={}){const a=this.a,q=this.ix?.cortos[n];if(!a||!q||!this.fx||this.ve<=0)return null;let v=o.v??1,p=0;if(o.x!==undefined){const u=this.donde(o.x,o.y,o.z??this.oz,o.ref??6);v*=u.g;p=u.p;if(v<.004)return null}
    const s=a.createBufferSource(),g=a.createGain(),t=a.currentTime+(o.ret||0);s.buffer=this.fx;s.playbackRate.value=o.r??1;g.gain.value=v;s.connect(g);let u=g;if(p&&a.createStereoPanner){u=a.createStereoPanner();u.pan.value=p;g.connect(u)}u.connect(o.sal||(o.x!==undefined&&!o.eco?this.ext:this.sec));if(o.eco||this.reb>.01)u.connect(this.eco);s.start(t,q[0],q[1]);s.onended=()=>{g.disconnect();u.disconnect()};return{s,g}}
  uno(n,k,o){return this.corto(n+(Math.random()*k|0),o)}
  donde(x,y,z,ref){const dx=x-this.ox,dy=y-this.oy,dz=(z||0)-(this.oz||0),h=Math.hypot(dx,dy),d=Math.hypot(h,dz),der=dx*Math.sin(this.og)-dy*Math.cos(this.og);return{d,g:ref/(ref+Math.max(0,d-ref))*(d>ref*22?Math.max(0,1-(d-ref*22)/(ref*8)):1),p:h<.5?0:lim(der/h,-1,1)*Math.min(1,h/3)*.85}}

  // --- Bucles
  /** bucle fijo del ambiente: se baja la primera vez que hace falta y se apaga si queda en silencio */
  amb(n,v,r=1,sal=this.ext,k=.35){let b=this.bu[n];if(!b){if(v<.004)return;b=this.bu[n]={v:0,mu:0};this.traer(n).then(q=>{b.b=q})}if(!b.b)return;if(!b.s){if(v<.004)return;const a=this.a,i=this.ix.bucles[n];b.g=a.createGain();b.g.gain.value=0;b.g.connect(sal);b.s=a.createBufferSource();b.s.buffer=b.b;b.s.loop=true;b.s.loopStart=i.a;b.s.loopEnd=i.b;b.s.connect(b.g);b.s.start(0,i.a+Math.random()*(i.b-i.a))}
    if(Math.abs(v-b.v)>.003||(v===0&&b.v)){b.v=v;this.fijar(b.g.gain,v,k)}if(b.r!==r){b.r=r;this.fijar(b.s.playbackRate,r,.08)}if(v<.004){if((b.mu+=.1)>4){b.s.stop();b.g.disconnect();b.s=b.g=null;b.mu=0;b.r=undefined}}else b.mu=0}
  /** motores y naves cercanos: pocas voces que van pasando de uno a otro */
  voces(L,N){const a=this.a;for(const e of L){const u=this.donde(e.x,e.y,e.z,e.ref);e.g=u.g*e.v;e.p=u.p;e.d=u.d}L.sort((a,b)=>b.g-a.g);L=L.filter(e=>e.g>.006).slice(0,N);
    for(const w of this.voz){w.e=L.find(e=>e.id===w.id&&e.n===w.n);if(!w.e){if(w.v){w.v=0;this.fijar(w.g.gain,0,.09);w.fin=this.t+.5}}else w.e.ya=1}
    this.voz=this.voz.filter(w=>{if(!w.e&&this.t>w.fin){w.s.stop();w.g.disconnect();w.q.disconnect();return false}return true});
    for(const e of L){if(!e.ya){if(this.voz.length>=N+3)continue;let b=this.bu['v_'+e.n];if(!b){b=this.bu['v_'+e.n]={};this.traer(e.n).then(q=>{b.b=q})}if(!b.b)continue;const i=this.ix.bucles[e.n],w={id:e.id,n:e.n,v:0,s:a.createBufferSource(),g:a.createGain(),q:a.createStereoPanner?a.createStereoPanner():a.createGain(),e};w.s.buffer=b.b;w.s.loop=true;w.s.loopStart=i.a;w.s.loopEnd=i.b;w.g.gain.value=0;w.s.playbackRate.value=e.r;w.s.connect(w.g).connect(w.q).connect(this.ext);w.s.start(0,i.a+Math.random()*(i.b-i.a));this.voz.push(w)}}
    for(const w of this.voz)if(w.e){w.v=w.e.g;this.fijar(w.g.gain,w.e.g,.09);this.fijar(w.s.playbackRate,lim(w.e.r,.2,3),.09);if(w.q.pan)this.fijar(w.q.pan,w.e.p,.09)}}

  // --- Música
  /** canales con nombre; cada uno cruza de un tema a otro */
  tema(c,n,v,o={}){let q=this.can[c];if(q&&q.n!==n){const z=q;if(z.s){this.fijar(z.g.gain,0,o.sale??.5);const s=z.s;setTimeout(()=>{try{s.stop();z.g.disconnect()}catch{}},(o.sale??.5)*6000)}delete this.can[c];q=null}if(!n)return null;
    if(!q){q=this.can[c]={n,v:0};const i=this.ix.musica[n];q.d=i.b-i.a;this.traer(n).then(b=>{if(this.can[c]!==q)return;const a=this.a;q.g=a.createGain();q.g.gain.value=0;q.g.connect(o.sal||this.mf);q.s=a.createBufferSource();q.s.buffer=b;const una=o.una;if(!una){q.s.loop=true;q.s.loopStart=i.a;q.s.loopEnd=i.b}const x=o.junto&&this.can[o.junto];let de=(o.desde?.()??0)%q.d,t=a.currentTime+.05;if(x?.t0!==undefined)de=((t-x.t0)%q.d+q.d)%q.d;q.t0=t-de;q.s.connect(q.g);q.s.start(t,i.a+de);if(una){q.g.gain.setTargetAtTime(0,t+q.d-.4,.12);q.s.stop(t+q.d);q.s.onended=()=>{if(this.can[c]===q)delete this.can[c];q.ok?.()}}})}
    if(q.g&&Math.abs(q.v-v)>.004){q.v=v;this.fijar(q.g.gain,v,o.k??.7)}return q}
  musica(e){const{J,auto,modo,cli}=e,fin=modo.fin,m=modo.m,mq=this.vm>0&&e.calle?.suena();
    // músico callejero: suena desde su lugar y tapa la música de caminar
    if(mq){if(!this.cp){const p=this.cp=this.a.createStereoPanner?this.a.createStereoPanner():this.a.createGain();p.connect(this.mf)}const u=this.donde(mq.x,mq.y,this.oz,5);if(this.cp.pan)this.fijar(this.cp.pan,u.p*.8,.15);this.tema('cal',mq.n,mq.v*(auto?.5:1.15),{sal:this.cp,k:.25})}else if(this.can.cal)this.tema('cal',null,0,{sale:.3});const ba=mq?1-.95*lim(mq.v*2.2,0,1):1;if(mq&&!this.can.ciu)this.pausa=Math.max(this.pausa,8);const car=auto&&!auto.dos&&!auto.alas;let lp=this.tope;if(J.sub)lp=1500;else if(J.gal||J.mir)lp=5200;if(this.lp!==lp){this.lp=lp;this.fijar(this.mf.frequency,lp,.4)}
    if(this.vm<=0){for(const c in this.can)this.tema(c,null);return}
    if(m==='zombies'){this.tema('ciu',null);let n=0;for(const p of e.gente.g)if(p.caza&&!p.cae){const d=Math.hypot(p.x-J.x,p.y-J.y);n+=d<9?1.6:d<18?1:d<34?.45:0}if(modo.salvo||fin)n=0;this.pel=(this.pel||0)+(lim(n/7,0,1)-(this.pel||0))*(n/7>(this.pel||0)?.10:.022);const p=this.pel;if(fin){this.tema('a',null,0,{sale:.3});this.tema('b',null,0,{sale:.3});return}this.tema('a','zombies_calma',.95-.35*p);if(this.can.a?.t0!==undefined)this.tema('b','zombies_ataque',p<.06?0:.15+.85*p,{junto:'a',k:.45});return}
    this.tema('b',null);this.pel=0;if(m==='marcianos'){this.tema('ciu',null);this.tema('a','marcianos',.72);return}this.tema('a',null);
    if(car){const R=RADIO[this.em],h=Date.now()/1000;if(this.can.ciu?.pie)this.tema('ciu',null);if(!R.p.length){this.tema('ciu',null);return}let D=R.p.reduce((s,k)=>s+this.dur(k),0),u=h%D,k=0;while(u>=this.dur(R.p[k])){u-=this.dur(R.p[k]);k++}this.tema('ciu',R.p[k],1.2,{desde:()=>u,sale:.12,k:.15});this.pausa=6;return}
    if(this.can.ciu&&!this.can.ciu.pie)this.tema('ciu',null,0,{sale:.25});
    // caminando: temas sueltos con ratos de calle entre uno y otro
    if(!this.can.ciu){this.pausa-=.1;if(this.pausa<0){const h=cli.h,L=h<5.5||h>20.5?['vals','tango','vals']:h<12?['milonga','tango']:['tango','milonga'];const q=this.tema('ciu',L[this.nmus++%L.length],.5,{una:true});q.pie=1;this.pausa=rz(35,70)}}else this.tema('ciu',this.can.ciu.n,(auto?.4:.5)*ba)}
  dur(n){const i=this.ix.musica[n];return i.b-i.a}
  emisora(d=1){this.em=(this.em+d+RADIO.length)%RADIO.length;this.memo('ba3d-em',this.em);this.corto('sintonia',{v:.5});if(this.can.ciu)this.tema('ciu',null,0,{sale:.05});return RADIO[this.em]}
  bocina(q){if(!q||this.t<(this.tb||0))return;this.tb=this.t+.35;if(q.t==='bici')this.corto('timbre',{v:.6});else if(q.alas)this.corto('saludo5',{v:.6,r:1.5});else this.corto(q.t==='colectivo'?'bocina3':q.t==='moto'?'bocina2':'bocina0',{v:.75,r:q.t==='moto'?1.12:1})}

  // --- Cada cuadro
  act(dt,e){this.t+=dt;if(!this.a||!this.ix)return;const{J,auto,modo,cli,tr,gente,subt,ve}=e;this.ox=J.x;this.oy=J.y;this.oz=J.z;this.og=e.gui;const zo=modo.m==='zombies',ma=modo.m==='marcianos',den=J.sub||!!J.gal||!!J.mir,llu=cli.a.llu||0;
    this.pasos(dt,e,llu);this.propio(dt,e);if(zo&&!this.bq){this.bq=1;this.traer('bandoneon').then(b=>{this.ban=b})}
    if(cli.rayo>.9)this.refu=1;
    if((this.lento+=dt)<.1)return;const D=this.lento;this.lento=0;this.musica(e);if(this.ve<=0){if(!this.mudo){this.mudo=1;for(const k in this.bu)if(this.bu[k].s)this.amb(k,0);this.voces([],0)}return}this.mudo=0;
    // adónde está parado: agua y pasto cerca
    if((this.mir=(this.mir||0)-D)<0){this.mir=.7;let ag=0,ve_=0;for(const[r,k]of[[0,1],[14,1],[32,.6],[62,.28]])for(let i=0;i<(r?8:1);i++){const s=suelo(J.x+Math.cos(i*TAU/8)*r,J.y+Math.sin(i*TAU/8)*r);if(s==='agua')ag=Math.max(ag,k);if(s==='pasto')ve_=Math.max(ve_,k)}this.agua=ag;this.verde=ve_}
    const car=auto&&!auto.dos&&!auto.alas,corte=J.sub?320:J.gal?1100:J.mir?2600:car?2100:this.tope;if(corte!==this.corte){this.corte=corte;this.fijar(this.ext.frequency,corte,.15)}const reb=J.sub?.55:J.gal?.4:J.boca?.3:0;if(reb!==this.reb){this.reb=reb;this.fijar(this.eg.gain,Math.max(reb,.25),.2);}
    const h=cli.h,dia=paso1(5.8,7.6,h)*(1-paso1(19.4,20.8,h)),mov=.32+.68*paso1(5.5,8,h)*(1-.8*paso1(20.5,24,h)),z=Math.max(0,J.z-alto(J.x,J.y)),lej=1/(1+z/90),pm=paso1(1150,1300,J.x);
    let cer=0;for(const p of gente.g){const d=Math.hypot(p.x-J.x,p.y-J.y);if(d<24)cer+=1-d/24}
    this.amb('trafico',(zo?0:ma?.16:.42*(e.calle?.45+.55*e.calle.f.a:1))*(ma||zo||!e.calle?mov:1)*lej*(1-.5*pm)*(J.sub?.35:1),1);
    this.amb('murmullo',zo||ma?0:J.sub?.20:J.gal?.30:Math.min(.42,cer*.045)*lej*(car?.5:1),1,this.sec);
    this.amb('lluvia',J.sub?0:llu*(J.gal?.5:.62));const vn=(cli.e==='tormenta'?.30:cli.e==='lluvia'?.10:cli.e==='niebla'?.03:.045)+Math.min(.20,z/300)+(J.modo==='volar'||auto?.alas?.04+.14*Math.min(1,(auto?.v||0)/60):0)+(auto?.dos?Math.min(.30,Math.abs(auto.v)/60):0);this.amb('viento',J.sub?0:vn,1+Math.min(.35,(Math.abs(auto?.v||0))/90));
    this.amb('agua',J.sub||den?0:this.agua*.34*lej);this.amb('grillos',den||J.boca?0:cli.nz*(1-llu)*(zo?.16:.07+.22*this.verde)*lej);this.amb('subsuelo',J.sub?.34:J.boca?.12:0,1,this.sec);
    // motores, naves y trenes
    const L=[];if(!J.sub)for(const q of tr.a){if(q.quieta)continue;const b=q.t==='colectivo',v=Math.abs(q.v||0),vr=((q.x-J.x)*Math.cos(q.h)+(q.y-J.y)*Math.sin(q.h))*v/(Math.hypot(q.x-J.x,q.y-J.y)||1);q.tim??=rz(.9,1.12);L.push({id:q,n:b?'diesel':'motor',x:q.x,y:q.y,z:alto(q.x,q.y),ref:b?5:3.6,v:(b?.50:.36)*(.45+Math.min(.75,v/9)),r:q.tim*(.55+(v<.5?0:.18+(v%5.6)/5.6*.42+v*.016))*340/(340+vr)});
      if(!zo&&q.quieto>3.5&&this.t>(q.bo||0)&&Math.hypot(q.x-J.x,q.y-J.y)<14&&((J.x-q.x)*Math.cos(q.h)+(J.y-q.y)*Math.sin(q.h))>0&&Math.abs((J.y-q.y)*Math.cos(q.h)-(J.x-q.x)*Math.sin(q.h))<2.4){q.bo=this.t+rz(3,8);this.corto(b?'bocina3':'bocina'+(Math.random()*3|0),{x:q.x,y:q.y,ref:7,v:.8,r:q.tim})}}
    if(ma&&!J.sub){for(const n of ve.vol)L.push({id:n,n:'nave',x:n.x,y:n.y,z:n.z,ref:9,v:.42,r:.85+(n.f*7%5)*.07+Math.hypot(n.vx,n.vy)/70});for(const n of modo.nv||[])L.push({id:n,n:'nave',x:n.x,y:n.y,z:n.z,ref:11,v:.55,r:.55+(n.f%.3)});if(modo.madre)L.push({id:modo.madre,n:'nave',x:-2,y:553,z:120,ref:60,v:.8,r:.28})}
    this.voces(L,this.tac?4:7);
    let tv=0,tl=1;if(J.sub)subt.via.forEach(g=>{const den=J.tren?.tr===g,c=g.co.reduce((m,c)=>Math.hypot(c.x-J.x,c.y-J.y)<Math.hypot(m.x-J.x,m.y-J.y)?c:m),d=Math.hypot(c.x-J.x,c.y-J.y),v=g.v/14,k=den?.8:1/(1+(d/20)**2)*(Math.abs(c.sz-J.sz)>2?.3:1);if(v*k>tv){tv=v*k;tl=.5+.65*v}const u=g.so||={},en=(q,n,o)=>{if(q&&!u[n+o.i]&&u.l&&d<70)this.corto(n,{x:J.x+(c.x-J.x)*.3,y:J.y+(c.y-J.y)*.3,ref:9,eco:1,v:o.v*(Math.abs(c.sz-J.sz)>2?.3:1)});u[n+o.i]=q};en(g.q>=0,'soplido',{v:.8,i:0});en(g.ab>.05,'puertas',{v:.8,i:0});en(g.q>=0&&g.rt<4.4,'chicharra',{v:.7,i:0});en(g.q>=0&&g.rt<2.4,'puertas',{v:.8,i:1});u.l=1});this.amb('tren',Math.min(.75,tv*.95),tl,this.sec,.15);
    this.sueltos(D,e,{dia,zo,ma,den,llu,car,lej,pm})}
  /** pájaros, bocinas lejanas, campanas, truenos, saludos */
  sueltos(D,e,o){const{J,cli,modo,gente,lugares}=e,{dia,zo,ma,den,llu}=o,T=this.tm,rl=(r)=>{const w=rz(0,TAU);return{x:J.x+Math.cos(w)*r,y:J.y+Math.sin(w)*r}},toca=(k,a,b)=>{if((T[k]-=D)<0){T[k]=rz(a,b);return true}return false};
    const re=this.refu;this.refu=0;if(re&&!J.sub&&this.t>(this.trT||0)){this.trT=this.t+1.5;this.uno('trueno',3,{v:den?.55:.95,r:rz(.8,1.1),ret:rz(.25,2.4),sal:this.ext})}
    if(den)return;const luz=dia*(1-llu)*o.lej;
    if(!zo&&!ma){if(luz>.3&&toca('ave',2.2-1.5*this.verde,8-4.5*this.verde)){const h=cli.h,p=rl(rz(8,26)),alba=h<8.5||h>17.6;Math.random()<(alba?.45:.12)*(.3+this.verde)?this.uno('zorzal',2,{...p,z:J.z+8,ref:9,v:.55,r:rz(.92,1.1)}):Math.random()<.25+.2*this.verde?this.uno('paloma',2,{...p,ref:6,v:.5,r:rz(.93,1.08)}):this.uno('gorrion',4,{...p,z:J.z+6,ref:8,v:.42,r:rz(.9,1.15)})}
      if(luz>.3&&this.verde>.5&&toca('ale',18,50))this.corto('aleteo',{...rl(rz(5,12)),ref:5,v:.5,r:rz(.9,1.1)});
      if(toca('boc',6,24)&&o.pm<.7)this.uno('bocina',4,{...rl(rz(45,120)),ref:9,v:.55*o.lej,r:rz(.88,1.12)});
      if(toca('cam',110,230)){let m=240,q=null;for(const l of lugares)if(/catedral|domingo|francisco|merced|telmo|ignacio|miguel|piedad|salvador/.test(l.id)){const d=Math.hypot(l.x-J.x,l.y-J.y);if(d<m){m=d;q=l}}if(q&&cli.h>7&&cli.h<21)for(let i=0;i<3;i++)this.corto('campana',{x:q.x,y:q.y,z:J.z+30,ref:40,v:.6,ret:i*2.3})}}
    if(this.agua>.2&&!zo){if(luz>.3&&toca('gav',7,22))this.uno('gaviota',3,{...rl(rz(20,50)),z:J.z+16,ref:14,v:.5,r:rz(.9,1.12)});if(toca('bar',70,190))this.corto('barco',{...rl(rz(150,260)),ref:45,v:.6,r:rz(.85,1.05)})}
    if(ma){for(const p of[...gente.g,...gente.fijos||[]]){if(p.sal&&!p.hs&&this.t>(p.hp_||0)){p.hp_=this.t+rz(4,8);this.corto('saludo'+(Math.abs(p.k*977|0)%7),{x:p.x,y:p.y,ref:4,v:.75,r:.8+(p.k*31%1)*.65})}p.hs=p.sal}
      if(modo.cr){let n=0,m=30,q=null;for(const k of modo.cr){if(k.ok)n++;else{const d=Math.hypot(k.x-J.x,k.y-J.y);if(d<m){m=d;q=k}}}if(this.ncr!==undefined&&n>this.ncr){this.corto('cristal',{v:.8});if(n===modo.cr.length)this.corto('triunfo',{v:.9,ret:1})}this.ncr=n;if(q&&toca('bri',1.6,3.2))this.corto('cristal',{x:q.x,y:q.y,ref:4,v:.28,r:1.5})}
      if(modo.luz>0&&!this.lz)this.corto('rayo',{v:.7});this.lz=modo.luz>0}else this.ncr=undefined;
    if(modo.fin&&!modo.gano&&!this.ff&&zo)this.corto('derrota',{v:.9});this.ff=modo.fin}
  pasos(dt,e,llu){const{J,auto,gente}=e;if(this.ve<=0)return;const pone=(x,y,v,r)=>{const s=J.sub||J.gal||J.mir||J.boca?'piedra':suelo(x,y)==='pasto'?'pasto':'vereda';this.uno(s,6,x===J.x&&y===J.y?{v,r}:{x,y,ref:2.2,v,r});if(llu>.3&&!J.sub&&!J.gal&&!J.mir)this.uno('pasto',6,{v:v*.55*llu,r:1.6})};
    if(!auto&&J.modo==='pie'){const n=Math.floor(J.f/Math.PI+.2);if(n!==this.pie_){this.pie_=n;if(J.paso>.4)pone(J.x,J.y,J.paso>1.2?.50:.32,rz(.9,1.08)*(J.paso>1.2?1.06:1))}}
    if((this.pg=(this.pg||0)-dt)<0){this.pg=.03;let c=0;for(const p of gente.g){const dx=p.x-J.x,dy=p.y-J.y;if(dx*dx+dy*dy>64||p.cae||!p.vel){p.pf=undefined;continue}const n=Math.floor((p.f||0)/Math.PI);if(p.pf!==undefined&&n!==p.pf&&c++<3)pone(p.x,p.y,.26,rz(.85,1.1));p.pf=n}}}
  /** el vehículo del jugador */
  propio(dt,e){const q=e.auto,{tec,J}=e;if(q!==this.qa){if(this.pro){const w=this.pro;this.fijar(w.g.gain,0,.12);setTimeout(()=>{try{w.s.stop();w.g.disconnect()}catch{}},900);this.pro=null}for(const b of[q,this.qa])if(b&&!b.dos){this.corto(b.alas?'puertas':'puerta',{v:.5,r:b.alas?1.5:1});break}this.qa=q;this.rp=.5;this.pv=q?.v||0;this.fr=null}if(!q||this.ve<=0)return;
    const v=Math.abs(q.v||0),g=q.t==='colectivo',n=q.alas?'nave':q.t==='moto'?'moto':q.t==='bici'?'cadena':g?'diesel':'motor',ga=e.a>0?1:0;let r,vol,fc;
    if(q.alas){r=.7+v/62*.75+(q.vz||0)*.018;vol=.26+Math.min(.22,v/160);fc=1400+v*60}else if(q.t==='bici'){const pe=e.a>0;r=pe?.55+v*.07:.5+v*.11;vol=v<.4?0:pe?.13:.24;fc=9000}
    else{const M=q.t==='moto'?1.15:g?.62:1;let i=0;while(v>MAR[i+1]*M)i++;const lo=i?MAR[i]*M:0,hi=MAR[i+1]*M,f=lim((v-lo*.55)/(hi-lo*.55),0,1),ma=this.mar??0;if(i>ma)this.cmb=.16;this.mar=i;this.cmb=Math.max(0,(this.cmb||0)-dt);r=(q.t==='moto'?.42:.52)+(q.t==='moto'?1.15:g?.75:1.05)*f*(v<.3?.0:1)+(v<1?ga*.18:0);vol=(g?.42:.34)*(.55+.45*ga+.25*f)*(this.cmb>0?.55:1);fc=700+2600*ga+1700*f}
    this.rp+=(r-this.rp)*Math.min(1,dt*9);let w=this.pro;if(!w||w.n!==n){let b=this.bu['v_'+n];if(!b){b=this.bu['v_'+n]={};this.traer(n).then(x=>{b.b=x})}if(b.b){const a=this.a,i=this.ix.bucles[n];w=this.pro={n,s:a.createBufferSource(),g:a.createGain(),f:a.createBiquadFilter()};w.s.buffer=b.b;w.s.loop=true;w.s.loopStart=i.a;w.s.loopEnd=i.b;w.f.type='lowpass';w.f.frequency.value=900;w.g.gain.value=0;w.s.connect(w.f).connect(w.g).connect(this.sec);w.s.start(0,i.a)}}
    if(w){this.fijar(w.s.playbackRate,lim(this.rp,.2,3),.03);this.fijar(w.g.gain,vol,.06);this.fijar(w.f.frequency,fc,.06)}
    // choques, frenadas
    const ca=Math.abs(this.pv)-v,go=Math.max(q.dos||q.alas?e.ve.golpe||0:0,ca>Math.max(1.6,40*dt)?ca:0);this.pv=q.v||0;if(go>1.4&&this.t>(this.tc||0)&&(!q.alas||go>6)){this.tc=this.t+(q.alas?1.3:.5);if(q.t==='bici')this.corto('golpecuerpo',{v:lim(go/9,.2,.8)});else this.uno('choque',2,{v:lim(go/14,.18,1),r:q.t==='moto'?1.25:q.alas?1.4:g?.8:rz(.95,1.08)})}
    const pat=!q.alas&&q.t!=='bici'&&v>6.5&&(tec.Space||(e.a<0&&q.v>12));if(pat&&!this.fr){this.fr=this.corto('frenada',{v:.34,r:g?.7:rz(.95,1.05)});this.frt=this.t+1}else if(this.fr&&(!pat||this.t>this.frt)){this.fijar(this.fr.g.gain,0,.06);this.fr=null}}
}
