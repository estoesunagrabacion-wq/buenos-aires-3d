// Modos de juego sobre la misma ciudad: normal, zombies y extraterrestres. Diseños propios.
import * as T from 'three';
import {desnivel,sacar,choca,piso,alto} from './mundo.js';
const TAU=Math.PI*2,rz=(a,b)=>a+Math.random()*(b-a),lim=(v,a,b)=>Math.max(a,Math.min(b,v)),col=(r,g,b)=>new T.Color().setRGB(r,g,b),gir=a=>Math.atan2(Math.sin(a),Math.cos(a)),reloj=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
import {ELENCO} from './gente.js';
const oscura=p=>ELENCO[p.fig].oscura>.5;
export const FICHA={normal:{n:'Ciudad de siempre',d:'Gente, tránsito y paseo libre.'},zombies:{n:'Zombies',d:'Anochece y las calles no son seguras. Empujalos con un clic o con Espacio, atropellalos, y metete en el subte o en una galería para recuperarte. ¿Cuánto aguantás?'},marcianos:{n:'Extraterrestres',d:'Llegaron de visita y son amables, pero a su nave se le cayeron ocho cristales en edificios famosos. Encontralos todos. Ojo con la luz de las naves.'}};

export class Modos{
  /** c: escena, cam, J, gente, tr, cli, lugares, ir, auto(), adentro(), $, memo, tactil, autos */
  constructor(c){this.c=c;this.m='normal';this.t=0;this.vida=100;this.n=0;this.g=new T.Group();c.escena.add(this.g);this.fin=false;this.go=0;this.emp=0;this.tp=0}
  async poner(m){const c=this.c,{gente:G,tr}=c;this.limpiar();if(this.m==='normal')this.antes=[c.cli.h,c.cli.e];if(m==='normal'&&this.antes)c.cli.poner(...this.antes);this.m=m;this.t=this.gol=0;this.n=0;this.vida=100;this.fin=false;this.dano=0;G.g.length=0;G.lleno=false;G.ajuste=G.mover=null;G.sinFijos=m==='zombies';G.cerca=m==='zombies'?26:0;tr.abandono=m==='zombies';tr.a.length=0;tr.max=m==='zombies'?Math.round(c.autos*.6):c.autos;
    if(m==='zombies'){G.ajuste=p=>this.zombi(p);G.mover=(p,dt)=>this.cazar(p,dt);c.cli.poner(20.1,'niebla');this.linterna()}
    if(m==='marcianos'){G.ajuste=p=>this.marciano(p);G.mover=(p,dt)=>this.saludar(p,dt);c.cli.poner(19.5,'nubes');this.naves();this.cristales()}
    for(const p of G.fijos){if(m==='marcianos')this.marciano(p);else if(p.cab){p.cab=null;Object.assign(p,p.antes)}}
    c.$('modo').hidden=m==='normal';c.$('dano').style.opacity=0;this.panel(true)}
  limpiar(){this.g.clear();this.lin=null;this.g.visible=true;this.nv=this.cr=this.madre=null}
  get juega(){return this.m!=='normal'}

  // --- Zombies
  /** linterna del jugador: apunta adonde mira la cámara */
  linterna(){const l=this.lin=new T.SpotLight(0xfff0d8,26,60,.46,.7,.9);this.g.add(l,l.target)}
  zombi(p){const v=rz(.62,.92),r=Math.random();p.piel=col(.66*v,.88*v,.62*v);if(oscura(p))p.piel.multiplyScalar(2.4);const s=k=>k.clone().multiplyScalar(rz(.42,.72)).lerp(col(.20,.17,.13),.35);p.ropa=s(p.ropa);p.pant=s(p.pant);p.calz=s(p.calz);p.cp=p.cp.clone().multiplyScalar(.6);p.par=null;p.zo=r<.5?1:r<.8?2:3;p.v=rz(.45,.85);p.vc=Math.random()<.22?rz(3.2,4.1):rz(1.5,2.4);p.cae=0;p.ag=9;p.te=0;p.caza=this.t>3&&Math.random()<.4?1:0}
  cazar(p,dt){const{J,gente:G}=this.c,a=this.c.auto(),dx=J.x-p.x,dy=J.y-p.y,d=Math.hypot(dx,dy)||1e-6;
    if(p.cae>0){p.cae=Math.min(1,p.cae+dt*3.2);p.tc-=dt;p.vel=0;if(p.emx||p.emy){[p.x,p.y]=sacar(p.x+p.emx*dt,p.y+p.emy*dt,.3);p.emx*=1-3*dt;p.emy*=1-3*dt}if(p.tc<0)p.fuera=1;return true}
    if(a&&Math.abs(a.v)>3&&d<6){const c=Math.cos(a.h),s=Math.sin(a.h),f=-dx*c-dy*s,l=dx*s-dy*c;if(Math.abs(f)<a.L/2+.4&&Math.abs(l)<1.3){this.tumbar(p,c*a.v*.45-s*Math.sign(l)*2,s*a.v*.45+c*Math.sign(l)*2);a.v*=.93;return true}}
    const visible=!this.fin&&J.modo!=='volar'&&!J.sub&&!J.boca&&!this.c.adentro(),noche=this.c.cli.nz>.4,oye=(noche?44:24)+Math.min(30,this.t*.3)+(a&&Math.abs(a.v)>4?12:0);if(visible&&d<oye)p.caza=1;else if(!visible||d>90)p.caza=0;if(!p.caza)return false;
    p.vel=lim(p.vc/1.35,.6,1.5);let vx=dx/d,vy=dy/d;for(const q of G.g){if(q===p||q.cae)continue;const ex=p.x-q.x,ey=p.y-q.y,l=ex*ex+ey*ey;if(l<.8&&l>1e-6){vx+=ex/l*.25;vy+=ey/l*.25}}
    const l=Math.hypot(vx,vy)||1,borde=a?2.1:.85;p.h+=gir(Math.atan2(dy,dx)-p.h)*Math.min(1,5*dt);
    if(d>borde){let x=p.x+vx/l*p.vc*dt,y=p.y+vy/l*p.vc*dt;[x,y]=sacar(x,y,.3);[x,y]=G.esq(x,y);if(piso(x,y)!=='fuera'){p.x=x;p.y=y}p.f+=p.vc*dt*3.6}else{p.vel=0;p.te-=dt;if(p.te<0&&this.t>(this.gol||0)){p.te=.9;this.gol=this.t+.35;this.herir(a?2:6)}}return true}
  tumbar(p,x,y){if(p.cae)return;p.cae=.01;p.tc=5;p.emx=x;p.emy=y;this.n++;this.panel(true)}
  herir(k){if(this.fin)return;this.vida-=k;this.dano=1;if(this.vida<=0){this.vida=0;this.terminar(false)}}
  /** empujón: tumba lo que hay adelante, a menos de 2,4 m */
  empujar(){if(this.m!=='zombies'||this.fin||this.emp>0||this.c.auto()||this.c.J.modo!=='pie')return false;this.emp=.55;const{J,gente:G}=this.c,gui=this.c.gui();J.h=gui;for(const p of G.g){const dx=p.x-J.x,dy=p.y-J.y,d=Math.hypot(dx,dy);if(d<2.5&&(d<1||Math.abs(gir(Math.atan2(dy,dx)-gui))<1.05))this.tumbar(p,dx/(d||1)*4.5,dy/(d||1)*4.5)}return true}

  // --- Extraterrestres
  marciano(p){if(p.cab)return;p.antes={piel:p.piel,ropa:p.ropa,pant:p.pant,cp:p.cp,calz:p.calz,k:p.k,par:p.par};const P=[[.30,1.55,2.0],[.85,.95,3.1],[.55,1.9,.85],[1.35,.95,.62]][Math.random()*4|0],v=rz(.85,1.05);p.piel=col(P[0]*v,P[1]*v,P[2]*v);if(oscura(p)){p.piel.r*=5.4;p.piel.g*=9.4;p.piel.b*=13}const S=[[1.5,1.55,1.7],[.35,1.1,1.25],[1.35,.62,1.15],[1.6,1.2,.4]][Math.random()*4|0];p.ropa=col(...S);p.pant=col(S[0]*.8,S[1]*.8,S[2]*.8);p.calz=col(.5,.5,.6);p.cp=col(-1,-1,-1);p.par=null;p.cab=[rz(1.22,1.36),rz(1.28,1.5),rz(1.24,1.42)];p.k*=rz(.80,1.14);p.v&&(p.v*=.75);p.tono=new T.Color().setHSL(Math.random(),.9,.62)}
  saludar(p,dt){const{J}=this.c,dx=J.x-p.x,dy=J.y-p.y,d=Math.hypot(dx,dy);p.vel=1;p.sal=0;if(d<5.5&&!J.sub&&J.modo==='pie'&&!this.c.auto()){p.vel=0;p.sal=1;p.h+=gir(Math.atan2(dy,dx)-p.h)*Math.min(1,4*dt);return true}return false}
  naves(){const met=new T.MeshStandardMaterial({color:0xaab4bd,metalness:.92,roughness:.24,envMapIntensity:1.3}),luz=new T.MeshBasicMaterial({color:new T.Color(1.6,2.6,2.2)}),cup=new T.MeshStandardMaterial({color:0x5fe0c8,emissive:0x1c8f7c,emissiveIntensity:.9,roughness:.08,metalness:.1}),V=(...q)=>q.map(([x,y])=>new T.Vector2(x,y));
    const hacer=(R,nl)=>{const g=new T.Group(),k=R/6;g.add(new T.Mesh(new T.LatheGeometry(V([0,-.9],[1.6,-.85],[2.2,-.55],[4.6,-.28],[6,0],[5.7,.22],[3.6,.75],[2.5,1.1],[2.3,1.25]),48),met));const d=new T.Mesh(new T.SphereGeometry(2.35,32,14,0,TAU,0,Math.PI/2),cup);d.position.y=1.15;d.scale.y=.75;g.add(d);const a=new T.Mesh(new T.TorusGeometry(2.42,.12,8,48).rotateX(Math.PI/2),met);a.position.y=1.18;g.add(a);const L=new T.InstancedMesh(new T.SphereGeometry(.17,10,8),luz.clone(),nl),M=new T.Matrix4();for(let i=0;i<nl;i++){const w=i/nl*TAU;L.setMatrixAt(i,M.makeTranslation(Math.cos(w)*5.2,-.22,Math.sin(w)*5.2))}g.add(L);const b=new T.Mesh(new T.CircleGeometry(1.5,28).rotateX(Math.PI/2),luz);b.position.y=-.88;g.add(b);g.scale.setScalar(k);g.traverse(o=>o.frustumCulled=false);return g};
    const mr=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},f:{value:1}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float t,f;void main(){float a=(.16+.10*sin(q.y*38.+t*7.))*smoothstep(0.,.10,q.y)*(.45+.55*q.y);gl_FragColor=vec4(vec3(.45,1.,.82)*a*f,1.);}'});this.mr=mr;
    this.nv=[...Array(4)].map((_,i)=>{const g=hacer(6.5,18),r=new T.Mesh(new T.CylinderGeometry(1.5,5,1,28,1,true),mr),p=new T.Mesh(new T.CircleGeometry(5,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:new T.Color(.25,.6,.48),transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}));r.renderOrder=p.renderOrder=3;this.g.add(g,r,p);const J=this.c.J;return{g,r,p,x:J.x+rz(-160,160),y:J.y+rz(-160,160),z:rz(34,52),dx:0,dy:0,t:0,f:i*1.7}});
    this.madre=hacer(74,44);this.madre.position.set(-2,205,-553);this.g.add(this.madre)}
  cristales(){const L=this.c.lugares.filter(l=>l.v&&!['pasaje','galeria','teatrosm','kavanagh'].includes(l.id)),{J}=this.c,o=[];L.sort((a,b)=>Math.hypot(a.v[0]-J.x,a.v[1]-J.y)-Math.hypot(b.v[0]-J.x,b.v[1]-J.y));
    const cer=L.filter(l=>Math.hypot(l.v[0]-J.x,l.v[1]-J.y)>60),toma=(a,b,n)=>{const q=cer.slice(a,b);while(n--&&q.length)o.push(q.splice(Math.random()*q.length|0,1)[0])};toma(0,6,2);toma(6,24,3);toma(24,cer.length,3);
    const geo=new T.OctahedronGeometry(.42),mat=new T.MeshStandardMaterial({color:0x8af7ff,emissive:0x36d6ff,emissiveIntensity:2.2,roughness:.1}),hg=new T.CylinderGeometry(.28,.5,1,14,1,true),hm=new T.MeshBasicMaterial({color:new T.Color(.12,.5,.62),transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false});
    this.cr=o.map(l=>{const[x,y]=sacar(l.v[0],l.v[1],.8),z=alto(x,y),g=new T.Mesh(geo,mat),h=new T.Mesh(hg,hm);g.scale.set(1,1.8,1);h.scale.y=130;h.position.set(x,z+65,-y);h.renderOrder=3;this.g.add(g,h);return{x,y,z,g,h,n:l.n}})}

  // --- Marco común
  terminar(gano){this.fin=true;const k='ba3d-rec-'+this.m,r=+(this.c.memo(k)||0),$=this.c.$;let t,d;
    if(this.m==='zombies'){const mejor=this.t>r;if(mejor)this.c.memo(k,this.t.toFixed(0));t='Te agarraron';d=`Aguantaste ${reloj(this.t)} y tumbaste ${this.n}. ${mejor?'Es tu mejor marca.':`Tu mejor marca es ${reloj(r)}.`}`}
    else{const mejor=!r||this.t<r;if(mejor)this.c.memo(k,this.t.toFixed(0));t='La nave está completa';d=`Juntaste los ocho cristales en ${reloj(this.t)}. ${mejor?'Es tu mejor marca.':`Tu mejor marca es ${reloj(r)}.`} La nave madre ya puede volver a casa.`}
    $('fint').textContent=t;$('find').textContent=d;setTimeout(()=>{if(this.fin){$('fin').hidden=false;this.c.soltar()}},gano?5200:900)}
  panel(ya){if(!this.juega)return;const $=this.c.$,{J}=this.c;if(!ya&&this.t-this.tp<.2)return;this.tp=this.t;
    if(this.m==='zombies'){$('mt').textContent=`${reloj(this.t)}  ·  ${this.n} tumbados`;$('mv').style.width=this.vida+'%';$('mv').parentNode.hidden=false;$('md').textContent=this.salvo?'A salvo: te estás recuperando':this.vida<35?'Buscá una boca de subte o una galería':''}
    else{$('mv').parentNode.hidden=true;const q=(this.cr||[]).filter(k=>!k.ok);$('mt').textContent=`${8-q.length} de 8 cristales  ·  ${reloj(this.t)}`;if(q.length){const k=q.reduce((a,b)=>Math.hypot(a.x-J.x,a.y-J.y)<Math.hypot(b.x-J.x,b.y-J.y)?a:b),d=Math.hypot(k.x-J.x,k.y-J.y),a=gir(Math.atan2(k.y-J.y,k.x-J.x)-this.c.gui()),F=['↑','↖','←','↙','↓','↘','→','↗'];$('md').textContent=this.aviso&&this.t<this.hasta?this.aviso:`${F[(Math.round(a/(Math.PI/4))+8)%8]} ${k.n}, a ${d<950?Math.round(d/10)*10+' m':(d/1000).toFixed(1).replace('.',',')+' km'}`}else $('md').textContent='¡Mirá la nave madre!'}}
  mini(pt){if(this.m==='zombies')for(const p of this.c.gente.g)p.cae||pt(p.x,p.y,p.caza?'#ff4b3a':'#7da35a',2.8);if(this.cr)for(const k of this.cr)k.ok||pt(k.x,k.y,'#19c9ff',6);if(this.nv)for(const n of this.nv)pt(n.x,n.y,'#a8ffe6',5)}
  act(dt){if(!this.juega||this.fin&&this.m==='zombies')return;const c=this.c,{J,cli}=c;if(!this.fin)this.t+=dt;
    if(this.m==='zombies'){this.emp=Math.max(0,this.emp-dt);J.emp=this.emp>.2?1:0;this.salvo=J.sub||c.adentro()||J.modo==='volar';if(this.salvo)this.vida=Math.min(100,this.vida+11*dt);this.dano=Math.max(0,this.dano-dt*1.6);if(cli.h>19&&cli.h<22)cli.h+=dt/140;
      const l=this.lin,u=c.gui(),k=this.salvo&&!c.adentro()?0:cli.nz;if(l){const cx=Math.cos(u),sx=Math.sin(u);l.intensity=26*k;l.position.set(J.x+cx*.45+sx*.25,J.z+1.35,-(J.y+sx*.45-cx*.25));l.target.position.set(J.x+cx*12,J.z+.9,-(J.y+sx*12));l.target.updateMatrixWorld()}c.$('dano').style.opacity=Math.max(this.dano*.8,this.vida<35?.35:0).toFixed(2)}
    else{const t=this.go+=dt;this.mr.uniforms.t.value=t;this.mr.uniforms.f.value=J.sub?0:.55+.6*cli.nz;this.g.visible=!J.sub;
      if(this.madre){this.madre.rotation.y=t*.06;if(this.fin){this.sube=(this.sube||0)+dt;this.madre.position.y=205+this.sube**2.4*9}else{this.sube=0;this.madre.position.y=205+Math.sin(t*.3)*3}}
      let en=null;for(const n of this.nv){n.t-=dt;if(n.t<0||Math.hypot(n.x-J.x,n.y-J.y)>330){const lejos=Math.hypot(n.x-J.x,n.y-J.y)>330;if(lejos){const w=rz(0,TAU);n.x=J.x+Math.cos(w)*220;n.y=J.y+Math.sin(w)*220}const X=J.x+rz(-130,130),Y=J.y+rz(-130,130),d=Math.hypot(X-n.x,Y-n.y)||1,v=rz(3.5,8);n.vx=(X-n.x)/d*v;n.vy=(Y-n.y)/d*v;n.t=Math.min(22,d/v)}
        if(this.fin){n.z+=dt*14}n.dx+=((n.vx||0)-n.dx)*dt*.8;n.dy+=((n.vy||0)-n.dy)*dt*.8;n.x+=n.dx*dt;n.y+=n.dy*dt;const zs=desnivel(n.x,n.y),h=n.z+Math.sin(t*.7+n.f)*1.2;let base=zs+.2;const tapa=choca(n.x,n.y);n.g.position.set(n.x,zs+h+22,-n.y);n.g.rotation.set(n.dy*.02,t*.9,-n.dx*.02);const H=h+21;n.r.visible=n.p.visible=!this.fin&&!tapa;n.r.scale.y=H;n.r.position.set(n.x,base+H/2,-n.y);n.p.position.set(n.x,base,-n.y);if(!tapa&&Math.hypot(n.x-J.x,n.y-J.y)<4.6)en=n}
      if(en&&!this.fin&&J.modo==='pie'&&!c.auto()&&!J.sub&&!J.boca&&!c.adentro()&&!this.llevando){this.luz=(this.luz||0)+dt;if(this.luz>1.3){this.luz=0;this.llevar()}}else this.luz=0;
      if(this.cr){for(const k of this.cr){if(k.ok)continue;k.g.position.set(k.x,k.z+1.25+Math.sin(t*2+k.x)*.14,-k.y);k.g.rotation.y=t*1.6;if(!this.fin&&J.modo!=='volar'&&Math.hypot(k.x-J.x,k.y-J.y)<(c.auto()?4.2:2.3)&&!J.sub){k.ok=1;this.g.remove(k.g,k.h);this.aviso=`¡Cristal de ${k.n}!`;this.hasta=this.t+4;this.panel(true)}}if(!this.fin&&this.cr.every(k=>k.ok))this.terminar(true)}}
    this.panel()}
  async llevar(){this.llevando=true;const L=this.c.lugares.filter(l=>l.v&&!['pasaje','galeria','kavanagh'].includes(l.id)),l=L[Math.random()*L.length|0];await this.c.viaje('La luz te levantó. Te dejan en otro lado',()=>this.c.ir(...l.v));this.aviso=`Te dejaron en ${l.n}`;this.hasta=this.t+6;this.llevando=false}
}
/** ojos grandes y dos antenas; va pegado a la cabeza (coordenadas de reposo, medidas desde el cuello) */
export function rasgos(){const P=[],N=[],C=[],I=[],pieza=(g,c)=>{const k=P.length/3,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(...c)}for(const i of g.index.array)I.push(i+k)};
  for(const s of[-1,1]){pieza(new T.SphereGeometry(1,22,16).scale(.022,.029,.0205).rotateX(s*.42).rotateY(-s*.38).translate(.113,.128,s*.0385),[.006,.008,.02]);
    const c=new T.CatmullRomCurve3([[.015,.205,s*.032],[.018,.265,s*.046],[.045,.315,s*.070]].map(q=>new T.Vector3(...q)));pieza(new T.TubeGeometry(c,8,.0052,7),[.55,.35,.3]);pieza(new T.SphereGeometry(.0135,12,9).translate(.046,.318,s*.071),[2.4,2.4,2.4])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}
