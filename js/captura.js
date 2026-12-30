// Movimiento de personas reales (captura de mocap.cs.cmu.edu, uso libre), preparado por src/captura.py. Cada muestra: 44 números.
import {bajar} from './mundo.js';
const N=44,QS=[0,4,8,12,16,22,26,32,36],TAU=Math.PI*2;
export let CAP=null;
export async function leerCaptura(u){try{const b=await bajar(u),n=new Uint32Array(b,0,1)[0],J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),I=new Int16Array(b,4+n),D=new Float32Array(I.length);for(let i=0;i<I.length;i++)D[i]=I[i]/1e4;J.D=D;
  for(const g of['quieto','charla','pelea'])J[g]=J[g].flatMap(i=>[[i,1],[i,-1]]);CAP=J}catch(e){CAP=null}return CAP}
/** muestra interpolada: u en cuadros, da la vuelta sola. esp=-1: en espejo */
function toma(c,u,o,esp=1){const D=CAP.D,n=c.n;u=((u%n)+n)%n;const i=u|0,k=u-i,a=(c.o+i)*N,b=(c.o+(i+1)%n)*N;for(let j=0;j<N;j++)o[j]=D[a+j];
  for(let j=0;j<N;j++)o[j]+=(D[b+j]-o[j])*k;
  for(const q of QS){if(D[a+q]*D[b+q]+D[a+q+1]*D[b+q+1]+D[a+q+2]*D[b+q+2]+D[a+q+3]*D[b+q+3]<0)for(let j=0;j<4;j++)o[q+j]=D[a+q+j]*(1-k)-D[b+q+j]*k}
  if(esp<0){for(const q of QS){o[q]*=-1;o[q+1]*=-1}for(const[x,y,m]of[[12,16,4],[22,26,4],[32,36,4],[20,21,1],[30,31,1]])for(let j=0;j<m;j++){const h=o[x+j];o[x+j]=o[y+j];o[y+j]=h}o[42]*=-1}return o}
function mezcla(o,b,w){for(const q of QS){const s=o[q]*b[q]+o[q+1]*b[q+1]+o[q+2]*b[q+2]+o[q+3]*b[q+3]<0?-w:w;for(let j=0;j<4;j++)o[q+j]=o[q+j]*(1-w)+b[q+j]*s}
  for(const j of[20,21,30,31,40,41,42,43])o[j]+=(b[j]-o[j])*w;return o}
const A=new Float32Array(N),B=new Float32Array(N),R=new Float32Array(N);
/** la postura de esta persona ahora. an: cuánto camina; cor: cuánto corre; pierna: largo de cadera a tobillo en metros */
export function postura(p,F,an,cor,t,pierna){
  if(!p.mc){const h=(((p.k||1)*7919+(p.f0??=Math.random()*9)*131)%1+1)%1,g=(h*97)%1,L=F.edad>.62?CAP.marcha.a:g<.05?CAP.marcha.t:F.m?CAP.marcha.m:CAP.marcha.v,q=a=>a[(g*a.length*7|0)%a.length];
    p.mc={w:CAP.c[L[h*L.length|0]],r:CAP.c[CAP.corre[g*CAP.corre.length|0]],q:q(CAP.quieto),h:q(CAP.charla),e:q(CAP.pelea),d:h*400,f:p.f||0,x:p.x,y:p.y,fa:p.f||0}}
  const M=p.mc,L=(M.w.L+(M.r.L-M.w.L)*Math.min(1,cor))*pierna,d=Math.hypot(p.x-M.x,p.y-M.y),df=(p.f||0)-M.fa;   // el pie avanza lo que avanza el cuerpo: no patina
  if(d>1e-5&&d<1.2)M.f+=d*TAU/L;else if(d<=1e-5&&df)M.f+=Math.abs(df)<3?df:0;M.x=p.x;M.y=p.y;M.fa=p.f||0;const u=M.f/TAU*32;
  if(an<.98){const[i,e]=p.pelea?M.e:p.habla?M.h:M.q;toma(CAP.c[i],t*15+M.d,A,e)}
  if(an>.02){toma(M.w,u,B);if(cor>.02)mezcla(B,toma(M.r,u,R),Math.min(1,cor));if(an<.98)mezcla(A,B,an);else A.set(B)}
  A[43]*=Math.min(1,cor);for(const q of QS){const l=1/Math.hypot(A[q],A[q+1],A[q+2],A[q+3]);for(let j=0;j<4;j++)A[q+j]*=l}return A}
