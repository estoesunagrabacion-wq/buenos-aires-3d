// Público de las salas: cientos de personas sentadas, con el mismo cuerpo que los peatones pero muy livianas. También el uniforme de los granaderos.
import * as T from 'three';
import {Cuerpos} from './gente.js';
const hip=Math.hypot,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),TOPE=1100;
export class Publico{
  /** c: escena, J, cuerpos (datos de las figuras), vestir, tactil */
  constructor(c){this.c=c;this.t=0;this.P=[];this.ap=0}
  /** sienta a la gente de una sala; L: [x,y,z,rumbo,luz] */
  entrar(s,z0){const L=s.publico||[];this.P=[];if(!L.length)return;const c=this.c;this.cu||=new Cuerpos(c.escena,c.cuerpos,c.tactil?500:TOPE);const paso=c.tactil?2:1;
    if(!s.caras)s.caras=L.filter((_,i)=>i%paso===0).slice(0,this.cu.max).map(([x,y,z,h,l],i)=>{const p=c.vestir(true),k=lim(.30+1.05*l,.26,1.1),o=q=>new T.Color(q.r*k,q.g*k,q.b*k);return{...p,piel:o(p.piel),ropa:o(p.ropa),pant:o(p.pant),cp:o(p.cp),calz:o(p.calz),x,y,z:z0+z,h,pose:'sentado',asi:.45,f:(i*2.399)%6.28,vel:0,par:null,r:(i*.6180339)%1}});
    this.P=s.caras;this.px=1e9;this.i=0;this.llenar()}
  salir(){this.P=[];this.ap=0;if(this.cu){this.cu.ini();this.cu.fin()}}
  nivel(p){const d=hip(p.x-this.px,p.y-this.py);return d<4.5?1:d<13?2:3}
  llenar(){const c=this.cu,{J}=this.c;this.px=J.x;this.py=J.y;c.ini();c.ll=0;this.P.forEach((p,i)=>{p.fi=i;c.poner(p,p.z,0,this.t,p.lo=this.nivel(p))});c.fin()}
  /** s segundos de aplauso; pie: qué parte se para */
  aplaude(s=5,pie=0){this.ap=Math.max(this.ap,s);this.pie=pie}
  festeja(s=3){this.fe=s}
  act(dt){if(!this.P.length)return;this.t+=dt;this.ap=Math.max(0,this.ap-dt);this.fe=Math.max(0,(this.fe||0)-dt);const c=this.cu,{J}=this.c,P=this.P,ac=this.ap>0||this.fe>0;
    if(hip(J.x-this.px,J.y-this.py)>2.5)return this.estado(),this.llenar();
    // por turnos: si aplauden, los de cerca en cada cuadro y el resto cada cuatro; si no, unos pocos
    if(!ac&&!this.ant&&(this.c_=(this.c_||0)+1)%2)return;this.estado();const k=ac||this.ant?4:16;this.i=(this.i+1)%k;c.solo=true;for(let i=0;i<P.length;i++){const p=P[i];if(i%k!==this.i&&!(ac&&p.lo<3))continue;c.fila=i;c.poner(p,p.z,0,this.t,p.lo)}c.solo=false;c.fila=P.length;c.tx.needsUpdate=true;this.ant=ac}
  estado(){const a=this.ap,f=this.fe;for(const p of this.P){p.apl=a>p.r*1.6;p.fes=f>p.r*1.2&&p.r<.75;p.pose=(p.apl&&p.r<(this.pie||0)&&a>1.2)||(p.fes&&p.r<.4)?'parado':'sentado'}}
}
/** pieza de colores para el uniforme de gala: morrión con penacho y cordón, y correaje con charreteras. Origen en la base del cuello */
const pieza=()=>{const P=[],N=[],C=[],I=[],co=new T.Color(),mas=(g,c,m)=>{if(m)g.applyMatrix4(m);const b=P.length/3,p=g.attributes.position,n=g.attributes.normal;co.set(c);for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(co.r,co.g,co.b)}const q=g.index?[...g.index.array]:[...Array(p.count).keys()];for(const i of q)I.push(b+i)},M=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z);return{mas,M,fin(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}}};
const tubo=(L,r,cerr)=>new T.TubeGeometry(new T.CatmullRomCurve3(L.map(p=>new T.Vector3(...p)),cerr),L.length*5,r,5,cerr);
export class Uniforme{
  constructor(esc,max=16){const cab=pieza(),x0=.034,{mas,M}=cab,EL=(y,rx,rz,n=18)=>[...Array(n)].map((_,i)=>[x0+rx*Math.cos(i/n*6.2832),y,rz*Math.sin(i/n*6.2832)]);
    const copa=new T.CylinderGeometry(.118,.103,.225,20,1);copa.scale(1.06,1,.92);mas(copa,'#101216',M(x0,.322,0));mas(tubo(EL(.215,.111,.097),.009,true),'#c79a34');mas(tubo(EL(.432,.126,.110),.008,true),'#c79a34');
    const vis=new T.CylinderGeometry(.105,.128,.010,16,1,false,Math.PI*.16,Math.PI*.68);mas(vis,'#0a0b0d',M(x0+.028,.205,0));                                     // visera
    mas(new T.CylinderGeometry(.036,.036,.010,18).rotateZ(Math.PI/2),'#d9ae48',M(x0+.118,.325,0));mas(new T.CylinderGeometry(.020,.020,.014,14).rotateZ(Math.PI/2),'#8fc3e8',M(x0+.119,.325,0));mas(new T.SphereGeometry(.009,8,6),'#f3f1ea',M(x0+.127,.325,0));
    mas(tubo([[x0+.02,.420,-.108],[x0+.095,.375,-.066],[x0+.126,.352,0],[x0+.095,.375,.066],[x0+.02,.420,.108]],.007),'#e9e4d2');                               // cordón
    const pe=new T.SphereGeometry(.030,12,10);pe.scale(1,2.6,1);mas(pe,'#b3171c',M(x0+.098,.505,0));mas(new T.SphereGeometry(.023,10,8),'#f1efe9',M(x0+.098,.442,0));
    mas(tubo([[x0+.01,.205,-.092],[x0+.06,.09,-.066],[x0+.088,.045,0],[x0+.06,.09,.066],[x0+.01,.205,.092]],.006),'#c79a34');                                    // barbijo
    const to=pieza(),X=(y,k=1)=>.140*k,cr=s=>[[-.02,.030,-s*.105],[.060,-.010,-s*.100],[.108,-.12,-s*.070],[.137,-.24,0],[.136,-.34,s*.070],[.080,-.455,s*.140],[-.04,-.47,s*.150],[-.108,-.40,s*.070],[-.122,-.26,0],[-.108,-.12,-s*.070],[-.075,-.02,-s*.100]];
    for(const s of[-1,1]){to.mas(tubo(cr(s),.013,true),'#f1efe8');const ch=new T.CylinderGeometry(.052,.052,.016,14);ch.scale(1,1,.9);to.mas(ch,'#c79a34',to.M(-.010,-.018,s*.168));const fl=new T.CylinderGeometry(.056,.062,.032,14,1,true);to.mas(fl,'#d9ae48',to.M(-.010,-.040,s*.172))}
    to.mas(new T.BoxGeometry(.012,.050,.044),'#d9ae48',to.M(.147,-.262,0));for(let i=0;i<5;i++)for(const s of[-1,1])to.mas(new T.SphereGeometry(.0075,7,5),'#d9ae48',to.M(.128+.006*Math.min(i,2),-.075-i*.07,s*.032));
    const cu=new T.CylinderGeometry(.069,.078,.045,16,1,true);cu.scale(1.0,1,.9);to.mas(cu,'#a3171c',to.M(.012,.012,0));                                                 // cuello rojo
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.15,side:T.DoubleSide});this.a=new T.InstancedMesh(cab.fin(),m,max);this.b=new T.InstancedMesh(to.fin(),m,max);for(const q of[this.a,this.b]){q.frustumCulled=false;q.count=0;q.visible=false;esc.add(q)}this.m=new T.Matrix4();this.e=new T.Matrix4();this.max=max}
  /** después de dibujar a la gente: usa los huesos de cada uno */
  act(L,F){let n=0;for(const p of L){if(!p.gorro||!p.cabM||n>=this.max)continue;const d=F[p.fig].d,k=d.ny/1.411;this.e.makeScale(k,k,k).setPosition(d.nx,d.ny-.02,0);this.a.setMatrixAt(n,this.m.multiplyMatrices(p.cabM,this.e));this.b.setMatrixAt(n++,this.m.multiplyMatrices(p.torM,this.e))}for(const q of[this.a,this.b]){q.count=n;q.visible=n>0;if(n)q.instanceMatrix.needsUpdate=true}}
  get objetos(){return[this.a,this.b]}
}
