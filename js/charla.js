// Conversaciones: recuadro con el nombre y el texto que se va escribiendo, respuestas para elegir, y cámara que va de uno a otro.
import * as T from 'three';
const hip=Math.hypot,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),gir=a=>Math.atan2(Math.sin(a),Math.cos(a));
const E=(t,c,x)=>{const q=document.createElement(t);if(c)q.className=c;if(x!==undefined)q.textContent=x;return q};
{const e=E('style');e.textContent=`
.charla::before,.charla::after{content:'';position:absolute;left:0;right:0;height:7vh;background:#0a0f1c}.charla::before{top:0}.charla::after{bottom:0}
.charla .re{position:absolute;z-index:1;left:50%;bottom:calc(7vh + 14px);transform:translateX(-50%);width:min(820px,94vw);background:#14233ff2;border-radius:8px;padding:26px 28px 20px;pointer-events:auto;cursor:pointer;box-sizing:border-box}
.charla .no{position:absolute;left:22px;top:-17px;background:#fff;color:var(--chapa);font-weight:800;font-size:17px;border-radius:4px;padding:5px 13px 6px;line-height:1.1}
.charla .te{font-size:clamp(17px,1.6vw,21px);line-height:1.42;min-height:4.3em;margin:0;text-wrap:pretty}.charla .te i{font-style:normal;opacity:0}
.charla .se{position:absolute;right:20px;bottom:11px;font-size:14px;font-weight:600;opacity:0;transition:opacity .2s}.charla .se.si{opacity:.85}.charla .se kbd{background:#fff;color:var(--chapa);border:0;opacity:1;margin:0 0 0 7px}
.charla .op{display:grid;gap:8px;margin-top:12px}.charla .op button{text-align:left;background:#24427a;font-size:17px;padding:10px 15px;min-height:44px;border-radius:6px;border:2px solid transparent}.charla .op button.el{border-color:#ffd23c}
body.encharla #nota{visibility:hidden}`;document.head.append(e)}

export class Charla{
  /** L: ['quien','texto'] o {op:[['respuesta',[líneas que siguen],clave]]}. o.per: {quien:persona}; o.nom: {quien:nombre}; o.fin(clave elegida) */
  constructor(c,L,o){this.c=c;this.o=o;this.L=[...L];this.t=0;this.verme=true;this.lee=0}
  async abrir(){const{J}=this.c,d=this.d=E('div','acto charla'),r=E('div','re');this.no=E('div','no');this.te=E('p','te');this.se=E('div','se');this.op=E('div','op');r.append(this.no,this.te,this.op,this.se);r.onclick=e=>{if(!e.target.closest('button'))this.sigue()};d.append(r);document.body.append(d);document.body.classList.add('enacto','encharla');J.paso=0;J.vel=0;
    // de frente y a distancia de conversación
    const p=this.o.per[this.o.con||Object.keys(this.o.per)[0]];this.p0=p;this.g0=new Map(Object.values(this.o.per).map(q=>[q,q.h]));this.pasa()}
  pasa(){const l=this.L.shift();this.op.textContent='';this.ops=null;if(!l)return this.salir();if(l.op){this.ops=l.op;this.no.textContent='Vos';this.te.style.display='none';this.se.classList.remove('si');this.i=0;l.op.forEach(([t],i)=>{const b=E('button','',t);b.onclick=()=>this.elige(i);b.onpointerenter=()=>this.marca(i);this.op.append(b)});this.quien='yo';this.marca(0);return}
    this.te.style.display='';[this.quien,this.tx]=l;this.no.textContent=this.quien==='yo'?'Vos':this.o.nom[this.quien];this.n=0;this.escribe();const m=this.c.mando();this.se.textContent=this.c.tactil?'Tocá para seguir':'Seguir';if(!this.c.tactil)this.se.append(E('kbd','',m?m.letra(3):'F'));this.se.classList.remove('si');if(this.per)this.c.son.corto('hoja',{v:.10,r:1.5})}
  marca(i){this.i=i;[...this.op.children].forEach((b,k)=>b.classList.toggle('el',k===i))}
  elige(i){const[t,L=[],k]=this.ops[i];if(k!==undefined)this.clave=k;this.L.unshift(['yo',t],...L);this.pasa();this.n=1e4;this.escribe()}
  escribe(){const n=Math.min(this.tx.length,Math.floor(this.n));if(n===this.na&&this.ta===this.tx)return;this.na=n;this.ta=this.tx;this.te.textContent=this.tx.slice(0,n);const i=E('i','',this.tx.slice(n));this.te.append(i);if(n>=this.tx.length)this.se.classList.add('si')}
  sigue(){if(this.sal)return;if(this.ops)return;if(this.n<this.tx.length){this.n=1e4;this.escribe()}else this.pasa()}
  tecla(k){if(this.sal)return true;const O=this.ops;if(O){const n=/^(?:Digit|Numpad)([1-9])$/.exec(k);if(n&&O[n[1]-1])this.elige(n[1]-1);else if(['ArrowDown','KeyS','KeyT'].includes(k))this.marca((this.i+1)%O.length);else if(['ArrowUp','KeyW','KeyV'].includes(k))this.marca((this.i+O.length-1)%O.length);else if(['KeyF','Enter','Space','ShiftLeft'].includes(k))this.elige(this.i);return true}
    if(k==='Escape'){while(this.L.length&&!this.L[0].op)this.L.shift();this.pasa();return true}if(['KeyF','Enter','Space','ShiftLeft','KeyE'].includes(k))this.sigue();return true}
  clic(){this.sigue()}
  aviso(){return null}
  mover(dt,a){this.t+=dt;if(!this.ops&&!this.sal){this.n+=dt*52;this.escribe()}
    // con la palanca también se eligen respuestas
    if(this.ops&&this.c.mando()){const s=Math.abs(a)>.6?-Math.sign(a):0;if(s&&s!==this.pa)this.marca((this.i+s+this.ops.length)%this.ops.length);this.pa=s}
    const{J}=this.c,H=this.o.per[this.quien]||this.p0;for(const[k,p]of Object.entries(this.o.per)){const m=this.quien===k||this.quien==='yo'||this.o.per[this.quien]===undefined?J:Math.random()<0?J:H,dx=m.x-p.x,dy=m.y-p.y;if(p!==m)p.h+=gir(Math.atan2(dy,dx)-p.h)*Math.min(1,4*dt);p.habla=this.quien===k&&this.n<this.tx?.length?1:0}J.h+=gir(Math.atan2(H.y-J.y,H.x-J.x)-J.h)*Math.min(1,6*dt);J.paso=0;if(J.z!==undefined&&this.zf===undefined)this.zf=J.z}
  camara(cam,dt){if(this.ya||!this.d)return false;const{J}=this.c,H=this.o.per[this.quien]||this.hu||this.p0;this.hu=H;const yo=this.quien==='yo',A=yo?H:J,B=yo?J:H,az=A===J?J.z:A.z,bz=B===J?J.z:B.z,h=Math.atan2(B.y-A.y,B.x-A.x),c=Math.cos(h),n=Math.sin(h),d=hip(B.x-A.x,B.y-A.y);
    // por encima del hombro de quien escucha
    const s=this.o.lado||1,w=.50+Math.sin(this.t*.35)*.05+Math.max(0,1.4-d)*.75,at=.62+Math.max(0,1.5-d)*.7,X=A.x-c*at+n*w*s,Y=A.y-n*at-c*w*s,Z=az+1.66,k=Math.min(1,d/2.2);cam.position.set(X,Z,-Y);cam.lookAt(B.x-n*.12*s*k,bz+1.17,-(B.y+c*.12*s*k));const f=lim(2*Math.atan(.62/Math.max(1.3,d+at))*57.3,26,44);if(Math.abs(cam.fov-f)>.1){cam.fov=f;cam.updateProjectionMatrix()}return true}
  cerrar(){if(this.ya)return;this.ya=true;this.d?.remove();document.body.classList.remove('enacto','encharla');for(const[p,h]of this.g0||[]){p.habla=0;if(!this.o.queda)p.h=h}}
  salir(){if(this.sal)return;this.sal=1;this.cerrar();this.c.fin(this.clave)}
}
