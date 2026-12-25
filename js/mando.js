// Joystick: a pie, en vehículos, volando y en los menús. Usa la API de mandos del navegador, con el orden de botones estándar.
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const LETRAS={xbox:['A','B','X','Y','LB','RB','LT','RT','Vista','Menú'],ps:['✕','○','□','△','L1','R1','L2','R2','Create','Options']};
/** qué tecla hace lo mismo que cada botón: así el juego no distingue de dónde viene la orden */
const TECLA={0:'ShiftLeft',1:'Space',3:'KeyF',8:'KeyM',9:'KeyJ',10:'KeyH',11:'KeyC',12:'KeyV',13:'KeyT'};
export class Mando{
  /** c: tec, tecla(código), quieto(), modo, J, auto(), girar(dx,dy), zoom(k), memo, radio(d), activo(si) */
  constructor(c){this.c=c;this.x=this.y=this.ga=0;this.on=false;this.an=[];this.ult=-1e9;this.rep=0;this.fam='xbox';this.sens=lim(+(c.memo('ba3d-msens')||1)||1,.3,2.5);
    addEventListener('gamepadconnected',e=>this.saluda(e.gamepad));addEventListener('gamepaddisconnected',()=>{this.soltar();this.on=false;this.c.activo(false)});for(const k of['keydown','pointermove','pointerdown'])addEventListener(k,e=>{if(this.on&&(k!=='pointermove'||Math.abs(e.movementX)+Math.abs(e.movementY)>6)){this.on=false;this.c.activo(false);this.marca(null)}},{passive:true})}
  saluda(g){this.fam=/054c|dualsense|dualshock|playstation|wireless controller/i.test(g.id)?'ps':'xbox';this.nuevo=true}
  letra(b){return LETRAS[this.fam][b]}
  tomar(){let L;try{L=navigator.getGamepads?.()||[]}catch{return null}let q=null;for(const g of L)if(g&&g.connected&&(!q||(g.mapping==='standard'&&q.mapping!=='standard')||(g.mapping===q.mapping&&g.timestamp>q.timestamp)))q=g;return q}
  soltar(){for(const b in TECLA)if(this.an[b])this.c.tec[TECLA[b]]=0;for(const k of['KeyE','KeyQ'])if(this['t'+k]){this.c.tec[k]=0;this['t'+k]=0}const A=this.c.modo.arm;if(this.an[7])A.gat=false;if(this.an[6])A.mira=false;this.an=[];this.x=this.y=this.ga=0}
  /** zona muerta redonda y respuesta suave cerca del centro */
  palanca(x,y,exp){const m=Math.hypot(x,y),d=.15;if(!(m>d))return[0,0];const k=Math.min(1,(m-d)/(.95-d))**exp/m;return[x*k,y*k]}
  leer(dt){const c=this.c,g=this.tomar();this.x=this.y=this.ga=0;if(!g){if(this.an.length)this.soltar();return}this.g=g;const B=i=>g.buttons[i]?(g.buttons[i].value||+g.buttons[i].pressed):0,[lx,ly]=this.palanca(g.axes[0]||0,g.axes[1]||0,1.25),[rx,ry]=this.palanca(g.axes[2]||0,g.axes[3]||0,1.9),b=[...Array(16).keys()].map(i=>B(i)>(i===6||i===7?.12:.5)),an=this.an,baja=i=>b[i]&&!an[i],sube=i=>!b[i]&&an[i];
    if(b.some(Boolean)||lx||ly||rx||ry){if(!this.on){this.on=true;if(!g.id_)this.saluda(g);c.activo(true)}this.ult=performance.now()}
    const menu=this.menu(),pausa=c.quieto();
    if(menu)this.navegar(dt,menu,pausa,b,baja,pausa?lx:0,pausa?ly:0,ry);
    if(pausa){for(const i in TECLA)if(an[i])c.tec[TECLA[i]]=0;c.modo.arm.gat=c.modo.arm.mira=false;for(const k of['KeyE','KeyQ'])c.tec[k]=0;if(baja(8)||baja(9))c.tecla('Escape');this.an=b;return}
    this.x=lx;this.y=-ly;const A=c.modo.arm,auto=c.auto(),vuela=auto?.alas||(!auto&&c.J.modo==='volar'),tier=auto&&!auto.alas,pie=!auto&&!vuela;
    // cámara: más lenta al apuntar
    if(rx||ry){const v=(A.on&&A.mira?1.15:2.7)*this.sens*dt;c.girar(rx*v,ry*v*.72)}
    for(const i in TECLA){if(sube(i))c.tec[TECLA[i]]=0;if(menu&&!pausa&&(i==0||i==1||i==12||i==13))continue;const k=TECLA[i];if(baja(i)){c.tec[k]=1;c.tecla(k)}}
    if(tier){this.ga=B(7)-B(6);this.y=0;if(Math.abs(this.ga)<.06)this.ga=0}
    if(vuela){for(const[i,k]of[[7,'KeyE'],[6,'KeyQ']]){const v=b[i]?1:0;if(v||this['t'+k])c.tec[k]=v;this['t'+k]=v}}else for(const k of['KeyE','KeyQ'])if(this['t'+k]){c.tec[k]=0;this['t'+k]=0}
    if(A.on&&pie){if(baja(7)){A.gat=true;A.usar()}if(sube(7))A.gat=false;if(baja(6))A.mira=true;if(sube(6))A.mira=false;if(baja(2))c.tecla('KeyR');if(baja(5))A.otra();if(baja(4))A.otra(-1)}else{if(an[7]&&A.gat)A.gat=false;if(an[6]&&A.mira)A.mira=false;if(baja(2))c.tecla(auto&&!auto.pas?'KeyH':'KeyE');if(auto&&baja(5))c.radio(1);if(auto&&baja(4))c.radio(-1)}
    if(!menu){if(b[14])c.zoom(1+dt*1.1);if(b[15])c.zoom(1-dt*1.1)}
    this.an=b}
  /** hoja o panel abierto que se maneja con la cruceta */
  menu(){const h=[...document.querySelectorAll('.hoja:not([hidden])')].filter(q=>q.id!=='carga').at(-1);return h||document.querySelector('#clima:not([hidden]),#sonido:not([hidden])')}
  marca(q){if(this.fo===q)return;this.fo?.classList.remove('foco');this.fo=q;if(q){q.classList.add('foco');try{q.focus({preventScroll:true})}catch{}q.scrollIntoView({block:'nearest',inline:'nearest'})}else if(document.activeElement?.blur)document.activeElement.blur()}
  navegar(dt,h,pausa,b,baja,lx,ly,ry){const L=[...h.querySelectorAll('button,input,a[href]')].filter(q=>q.getClientRects().length&&!q.disabled);if(!L.length)return;if(this.hoja!==h||!L.includes(this.fo)){this.hoja=h;this.marca(L.find(q=>q.dataset.primero!==undefined)||L[0])}
    if(ry)h.scrollTop+=ry*dt*900;const f=this.fo,dx=(b[15]?1:0)-(b[14]?1:0)||(Math.abs(lx)>.55?Math.sign(lx):0),dy=(b[13]?1:0)-(b[12]?1:0)||(Math.abs(ly)>.55?Math.sign(ly):0);
    if(dx||dy){const nuevo=this.dx!==dx||this.dy!==dy;this.rep=nuevo?.38:this.rep-dt;if(nuevo||this.rep<0){if(!nuevo)this.rep=.11;if(f.type==='range'&&dx){f.value=+f.value+dx*(+f.max-+f.min)/24;f.dispatchEvent(new Event('input'))}else{const r=f.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;let m=1e9,q=null;for(const e of L){if(e===f)continue;const s=e.getBoundingClientRect(),
          // distancia en la dirección pedida, y castigo por irse de costado
          ex=(s.left+s.right)/2-x,ey=(s.top+s.bottom)/2-y,sx=Math.max(0,s.left-r.right,r.left-s.right),sy=Math.max(0,s.top-r.bottom,r.top-s.bottom),ad=dy?ey*dy:ex*dx,la=dy?sx*2.2+Math.abs(ex)*.12:sy*4+Math.abs(ey)*.9;if(ad<=4||(dy&&sy<1&&Math.abs(ey)<r.height*.5))continue;const d=ad+la+(e.id==='cjue'?4e4:0);if(d<m){m=d;q=e}}if(q)this.marca(q)}}}
    this.dx=dx;this.dy=dy;
    if(baja(0)){f.click();if(f.type==='range')return;setTimeout(()=>{if(!this.menu())this.marca(null)})}if(baja(1)){if(pausa)this.c.tecla('Escape');else h.hidden=true,this.c.tecla('Escape');this.marca(null)}}
  /** vibración: f fuerte (grave), s suave (aguda), ms */
  vibrar(f,s,ms){if(!this.on||this.c.memo('ba3d-vib')==='0')return;try{this.g?.vibrationActuator?.playEffect('dual-rumble',{duration:ms,strongMagnitude:lim(f,0,1),weakMagnitude:lim(s,0,1)})?.catch?.(()=>{})}catch{}}
}
