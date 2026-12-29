// Carteles de museos, monumentos y escuelas: se dibujan cuando uno se acerca y se sueltan al alejarse. Llevan la cuenta de los visitados.
import * as T from 'three';
export const CLASES={m:{n:'Museos',c:'#a3284a',p:'#ff9db4'},e:{n:'Monumentos',c:'#2f5d50',p:'#8fe0c2'},s:{n:'Escuelas',c:'#1f5f9e',p:'#9fd0ff'},u:{n:'Universidades',c:'#5a3a86',p:'#d3b6ff'},p:{n:'Pizzerías',c:'#a81c1c',p:'#ffb35c'}};
const partir=(k,t,w,max)=>{const o=[];let l='';for(const p of String(t).split(/\s+/)){const q=l?l+' '+p:p;if(k.measureText(q).width>w&&l){o.push(l);l=p}else l=q}if(l)o.push(l);if(o.length>max){o.length=max;o[max-1]=o[max-1].replace(/[ ,.;:]*$/,'')+'…'}return o};
export class Sitios{
  /** c: escena, J, datos, alto(x,y), poste(x,y,r), memo, oscuro(), nota(t) */
  constructor(c){Object.assign(this,c);this.v=new Map();this.t=0;this.g=new T.Group();this.g.name='carteles';this.escena.add(this.g);
    try{this.vis=new Set(JSON.parse(this.memo('ba3d-pasaporte')||'[]'))}catch{this.vis=new Set()}
    this.por={};for(const q of this.datos){(this.por[q.t]??=[]).push(q);if(q.t==='m'||q.t==='e')this.poste(q.x,q.y,.22)}
    const pie=new T.MeshStandardMaterial({color:0x2b2f35,roughness:.55,metalness:.5});this.pie=pie;
    this.caja={m:new T.BoxGeometry(.56,1.9,.09).translate(0,.95,0),e:new T.BoxGeometry(.07,.92,.07).translate(0,.46,-.06)};
    const at=new T.BoxGeometry(.78,.5,.035);at.rotateX(-Math.PI*.2);at.translate(0,1.0,0);this.atril=at;
    this.cara={m:new T.PlaneGeometry(.56,1.9).translate(0,.95,.047),e:new T.PlaneGeometry(.76,.48).translate(0,0,.0185).rotateX(-Math.PI*.2).translate(0,1.0,0)};this.cara.d=new T.PlaneGeometry(.56,1.9).rotateY(Math.PI).translate(0,.95,-.047)}
  tela(q){const m=q.t!=='e',w=m?300:480,h=m?1018:304,c=document.createElement('canvas');c.width=w;c.height=h;const k=c.getContext('2d'),C=CLASES[q.t];k.textBaseline='alphabetic';
    if(m){k.fillStyle=C.c;k.fillRect(0,0,w,h);k.fillStyle='#fff';k.fillRect(24,26,58,8);k.font='700 25px Archivo,sans-serif';k.fillText(q.t==='m'?'Museo':q.t==='u'?'Universidad':'Escuela',24,72);let f=46,L;do{k.font=`800 ${f}px Archivo,sans-serif`;L=partir(k,q.n,w-44,7);f-=3}while(f>25&&(L.length>6||L.some(l=>k.measureText(l).width>w-44)));f+=3;let y=150;for(const l of L){k.fillText(l,24,y);y+=f*1.12}y+=14;k.fillStyle='rgba(255,255,255,.45)';k.fillRect(24,y,w-48,2);y+=40;k.fillStyle='#fff';if(q.d){k.font='700 25px Archivo,sans-serif';for(const l of partir(k,q.d,w-44,3)){k.fillText(l,24,y);y+=31}y+=10}k.font='500 24px Archivo,sans-serif';for(const l of partir(k,q.s||'',w-44,Math.floor((h-y-30)/32))){k.fillText(l,24,y);y+=32}}
    else{k.fillStyle='#23302c';k.fillRect(0,0,w,h);k.strokeStyle='#b99a55';k.lineWidth=4;k.strokeRect(10,10,w-20,h-20);k.fillStyle='#f1e3bf';let f=40,L;do{k.font=`700 ${f}px Archivo,sans-serif`;L=partir(k,q.n,w-60,3);f-=3}while(f>24&&L.length>2);f+=3;let y=32+f;for(const l of L){k.fillText(l,30,y);y+=f*1.12}k.fillStyle='#d9d2bd';k.font='500 23px Archivo,sans-serif';y+=8;for(const l of partir(k,q.s||'',w-60,Math.max(1,Math.floor((h-y-16)/30)))){k.fillText(l,30,y);y+=30}}
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
  armar(q){const m=q.t!=='e',g=new T.Group(),t=this.tela(q),mt=new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:0,roughness:.6}),k=m?'m':'e',A=new T.Mesh(this.caja[k],this.pie),B=new T.Mesh(this.cara[k],mt);A.castShadow=true;g.add(A,B);if(m)g.add(new T.Mesh(this.cara.d,mt));else{const C=new T.Mesh(this.atril,this.pie);C.castShadow=true;g.add(C)}
    g.position.set(q.x,this.alto(q.x,q.y),-q.y);g.rotation.y=q.g+Math.PI/2;g.userData={t,mt};this.g.add(g);return g}
  soltar(q){const g=this.v.get(q);if(!g)return;this.g.remove(g);g.userData.t.dispose();g.userData.mt.dispose();this.v.delete(q)}
  act(dt){this.t-=dt;if(this.t>0)return;this.t=.4;const{J}=this,on=!J.sub&&!J.int;this.g.visible=on;if(!on)return;let n=0;const lu=this.oscuro()*.55;
    for(const q of this.datos){const d=Math.hypot(q.x-J.x,q.y-J.y),k=q.t==='m'||q.t==='e';if(d>95)this.soltar(q);else if(k&&d<75&&!this.v.has(q)&&n<2){this.v.set(q,this.armar(q));n++}
      if(d<(q.t==='e'?9:6)&&!this.vis.has(q.id)&&J.modo!=='volar'){this.vis.add(q.id);this.memo('ba3d-pasaporte',JSON.stringify([...this.vis]));if(k)this.nota(`${q.n}. ${CLASES[q.t].n}: ${this.cuenta(q.t)}`)}}
    for(const g of this.v.values())g.userData.mt.emissiveIntensity=lu}
  cuenta(t){const L=this.por[t]||[];return`${L.reduce((a,q)=>a+this.vis.has(q.id),0)} de ${L.length}`}
}
