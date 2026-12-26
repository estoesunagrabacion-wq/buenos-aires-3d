// Zombies: cómo se ven (manchas, heridas y ropa rota, dibujadas en la placa) y cómo se mueven (rengos, encorvados, torcidos, corredores, los que se arrastran). Diseño propio.
import * as T from 'three';
const {sin,cos,PI,min,max,abs,pow}=Math,TAU=PI*2,rz=(a,b)=>a+Math.random()*(b-a),mz=(a,b,k)=>a+(b-a)*k;
/** formas de andar. A: abertura del paso; k: cuánto levanta el pie; r0: rodilla siempre doblada; tr: cuánto queda atrás la pierna mala; w: apuro con que la descarga; ap: piernas abiertas; inc: inclinación; bal: vaivén; v: velocidad al perseguir */
export const ANDAR={1:{n:'rengo',A:.27,k:.80,r0:.05,tr:-.24,w:.50,ap:.05,inc:.13,bal:.115,v:[1.35,1.9]},2:{n:'encorvado',A:.25,k:.62,r0:.30,tr:-.05,w:.16,ap:.07,inc:.60,bal:.055,v:[1.6,2.3]},3:{n:'tieso',A:.24,k:.34,r0:.03,tr:-.03,w:.10,ap:.10,inc:.05,bal:.135,v:[1.5,2.1]},4:{n:'torcido',A:.25,k:.66,r0:.12,tr:-.16,w:.38,ap:.08,inc:.24,bal:.090,v:[1.4,2.1]},5:{n:'corredor',A:.30,k:1.55,r0:.16,tr:-.05,w:.14,ap:.04,inc:.36,bal:.060,v:[3.2,4.1]},6:{n:'rastrero',A:1,k:0,r0:0,tr:0,w:.30,ap:.05,inc:-.38,bal:0,v:[.85,1.25]},7:{n:'grandote',A:.27,k:.70,r0:.12,tr:0,w:0,ap:.15,inc:.20,bal:.085,v:[1.75,1.75]}};
const amp=(p,v)=>min(.68,ANDAR[p.zo].A*(.60+.42*v/(p.k||1))),fase=p=>{const W=ANDAR[p.zo].w,h=p.mala>0?PI:0;return[p.f+W*sin(p.f+h),1+W*cos(p.f+h)]};
const lev=(x,k)=>k*pow(max(0,x),1.35);
/** cadera, rodilla y tobillo de una pierna. s: dónde va, cc: si está en el aire */
function pierna(K,A,an,s,cc,mala){const arr=mala&&K.tr<-.1,a=A*s+(mala?K.tr:-K.tr*.45)*an+K.r0*.5,r=-(K.r0+lev(cc,K.k*an*(.55+A))*(arr?.16:1)+(mala?0:.12*an*max(0,s)*max(0,-cc))),pl=-(a+r);return[a,r,cc>0?(arr?pl*.75-.26*cc:pl*.55+.08*cc):pl+(s<-.5?-.30*(-.5-s):0)]}
/** dónde está el pie que apoya, medido desde la cadera: [cuál, adelante] */
function apoyo(p,f,A){const K=ANDAR[p.zo],m=p.mala,w=f+K.w*sin(f+(m>0?PI:0)),S=sin(w),c=cos(w);let q=0,h=-9,x=0;for(const l of[1,-1]){const[a,r]=pierna(K,A,1,l*S,l*c,l===m),y=.401*cos(a)+.4045*cos(a+r);if(y>h){h=y;q=l;x=.401*sin(a)+.4045*sin(a+r)}}return[q,x]}
const LARGO=new Map();
function largo(p,A){const c=p.zo*1000+(p.mala>0?500:0)+Math.round(A*100);let l=LARGO.get(c);if(l===undefined){l=0;let a=apoyo(p,0,A);for(let i=1;i<=96;i++){const b=apoyo(p,i/96*TAU,A);if(a[0]===b[0])l+=max(0,a[1]-b[1]);a=b}LARGO.set(c,l)}return l}
/** adelanta el paso y devuelve cuánto avanza el cuerpo en este instante: lo que empuja el pie apoyado, para que no patine */
export function tranco(p,v,dt){p.vr=v;const k=p.k||1;if(!(dt>0))return 1;if(p.zo===6){p.f+=v*TAU/.95*dt;return .30+.70*min(1.9,abs(cos(p.f))*PI/2)}p.mala||=1;const A=amp(p,v),df=min(.9,v*TAU/(largo(p,A)*k)*dt),a=apoyo(p,p.f,A),b=apoyo(p,p.f+df,A);p.f+=df;return max(p.zo===5?.5:.14,min(3,(a[0]===b[0]?a[1]-b[1]:df/TAU*largo(p,A))*k/(v*dt)))}
/** 1 con sangre, 0 sin: se elige en la ventana de modos */
export const SANGRE={value:1};
const PIEL=[[.66,.86,.62],[.72,.80,.80],[.90,.86,.64],[.66,.66,.68],[.76,.64,.70],[.80,.88,.72]];
/** reparte una forma de andar y la velocidad que le toca */
export function andarz(p,zo){p.zo=zo;const V=ANDAR[zo].v;p.vc=rz(...V);p.v=min(p.vc,rz(.42,.85));p.bz=zo===2?2:zo===5?4:zo===7?5:zo===3?(Math.random()<.75?0:1):Math.random()*4|0}
/** convierte a una persona cualquiera: piel, ropa gastada, cuerpo flaco y una manera propia de moverse */
export function zombificar(p,oscura){const v=rz(.60,.90),c=PIEL[Math.random()*PIEL.length|0];p.piel=new T.Color(c[0]*v,c[1]*v,c[2]*v);if(oscura)p.piel.multiplyScalar(2.3);const s=k=>k.clone().multiplyScalar(rz(.55,.95)).lerp(new T.Color(.21,.18,.135),rz(.15,.38));p.ropa=s(p.ropa);p.pant=s(p.pant);p.calz=s(p.calz);p.cp=p.cp.clone().multiplyScalar(.6).lerp(new T.Color(.10,.095,.085),.4);p.par=null;p.ag=9;
  p.zs_=.05+Math.random()*.95;p.az=[...Array(8)].map(Math.random);p.mala=Math.random()<.5?1:-1;p.her=.15+.5*Math.random()**2;p.anc=rz(.86,1.0);p.ata=p.cer=0;p.an_=1;p.cai=0;const r=Math.random();andarz(p,r<.27?1:r<.46?2:r<.62?3:r<.80?4:r<.965?5:6)}
export const caida=p=>{p.cai=Math.random()<.5?0:Math.random()<.6?1:2;if(p.zo===6)p.cai=1};
const O={};
/** la postura en este momento, en los mismos ángulos que usa Cuerpos.poner */
export function pose(p,t,vel){const z=p.zo,K=ANDAR[z],R=p.az||(p.az=[...Array(8)].map(Math.random)),m=p.mala||1,o=O;p.mala=m;p.an_=mz(p.an_??1,vel>0&&!p.cae?1:0,.12);
  const an=p.an_,[w]=fase(p),S=sin(w),c=cos(w),A=amp(p,p.vr||.7)*an,q=sin(t*(1.1+R[0]*.7)+R[1]*40),u=sin(t*(.53+R[2]*.3)+R[3]*40),es=pow(max(0,sin(t*(.55+R[4]*.5)+R[5]*30)),26)*sin(t*43)*(z===4?1.6:1),at=p.ata>0?sin(min(1,p.ata)*PI):0,ce=p.cer||0,E=p.cae||0,gol=min(1,(p.tam||0)*2.4);
  o.cabZ=(R[6]-.5)*(z===4?1.15:.62)+.05*u+.10*c*an+es*.30;o.cabY=.22*u+(R[7]-.5)*.3;o.rol=(z===4?m*.17:z===1?m*.05:0)+.03*q;
  if(z===6){const l=1-E;o.inc=K.inc*l;o.gira=.24*S*an;o.bal=.07*c*an;o.cabX=.42+.10*u;o.mI=.05+.10*S*an;o.mD=.05-.10*S*an;o.rI=-.10-(m<0?.55*max(0,c)*an:0);o.rD=-.10-(m>0?.55*max(0,-c)*an:0);o.pI=o.pD=-.95;o.bI=1.74+.50*S*an+.5*at;o.bD=1.74-.50*S*an+.3*at;o.cI=.20+.62*max(0,c)*an;o.cD=.20+.62*max(0,-c)*an;o.abI=.30;o.abD=.30;o.apI=.06;o.apD=.14;o.toI=.3;o.toD=-.3;o.boca=.45+.2*q;return o}
  const I=pierna(K,A,an,S,c,m>0),D=pierna(K,A,an,-S,-c,m<0);o.mI=I[0];o.rI=I[1];o.pI=I[2];o.mD=D[0];o.rD=D[1];o.pD=D[2];o.apI=o.apD=K.ap;o.toI=m>0&&K.tr<-.1?.50:.12;o.toD=m<0&&K.tr<-.1?-.50:-.12;
  // el tronco cae sobre la pierna que apoya y se adelanta cuando carga la mala
  o.inc=K.inc+.03*q+.055*an*cos(2*w)+(z===1||z===4?.09*an*max(0,-m*-c):0);o.bal=K.bal*c*an+.012*u;o.gira=.15*S*an+(z===4?m*.26:0)+es*.12;o.cabX=o.inc*.30-(z===3?.14:.05)+.06*q+es*.2;
  const v=.26*sin(w-.8)*an,g=o.inc,colg=(s,k=1)=>[g+s*v*k-.04,.16+.06*q,.09],alza=(h,e)=>[g+h,e,-.07];let i,d;
  switch(p.bz){case 0:i=alza(1.26+.10*q,.34+.10*u);d=alza(1.04-.10*q,.52-.10*u);break;case 1:i=m>0?colg(-1,.5):alza(1.18+.10*q,.46);d=m>0?alza(1.18+.10*q,.46):colg(1,.5);break;case 3:{const x=[.34+.05*q,2.02+.08*u,-.24],y=[g+.62+.12*q,.95,.06];i=m>0?x:y;d=m>0?y:x;break}case 4:i=[g*.5+.62-.62*S*an,1.12+.3*c*an,.10];d=[g*.5+.62+.62*S*an,1.12-.3*c*an,.10];break;case 5:i=[g+.20-.34*S*an,.62,.36];d=[g+.20+.34*S*an,.62,.36];break;default:i=colg(-1);d=colg(1)}
  if(ce>0&&p.bz!==5){const k=ce*(p.bz===3?.55:.85);i=[mz(i[0],g+1.38,k),mz(i[1],.42,k),mz(i[2],-.05,k)];if(p.bz!==1||m<0||z!==1)d=[mz(d[0],g+1.24,k),mz(d[1],.55,k),mz(d[2],-.05,k)]}
  if(at){const k=p.ata,h=k>.55?(1-k)/.45:k/.55;i=[g+1.05+.95*h,.95-.7*at,-.12];d=[g+.95+.85*h,1.05-.7*at,-.12];o.inc+=.30*at;o.cabX+=.10*at;o.mI+=.14*at}
  if(p.ge==='mareo'){o.cabZ+=.34*sin(t*3.1);o.cabX-=.22;o.rol+=.10*sin(t*2.3);o.inc+=.12}
  if(gol){o.inc-=.50*gol;o.cabX+=.34*gol;o.gira+=.35*gol*m;i[2]+=.55*gol;d[2]+=.40*gol;i[0]+=.25*gol;o.rI-=.25*gol;o.mI+=.18*gol}
  if(E){const e=E*E*(3-2*E),dob=sin(PI*min(1,E*1.05)),F=p.cai===1?{b:[2.5,2.1],c:[.75,1.1],a:[.45,.25],m:[-.04,.10],r:[-.10,-.45]}:p.cai===2?{b:[.9,.3],c:[.7,.5],a:[.10,.35],m:[.55,.30],r:[-.85,-.60]}:{b:[.10,.30],c:[.22,.45],a:[1.10,.70],m:[.12,.38],r:[-.12,-.70]};i=[0,1,2].map(n=>mz(i[n],[F.b[0],F.c[0],F.a[0]][n],e));d=[0,1,2].map(n=>mz(d[n],[F.b[1],F.c[1],F.a[1]][n],e));o.mI=mz(o.mI,F.m[0],e)+.55*dob;o.mD=mz(o.mD,F.m[1],e)+.35*dob;o.rI=mz(o.rI,F.r[0],e)-1.05*dob;o.rD=mz(o.rD,F.r[1],e)-.80*dob;o.pI=o.pD=mz(o.pI,-.55,e);o.inc=mz(o.inc,.04,e)+.35*dob*(p.cai===1?1:.4);o.cabX=mz(o.cabX,p.cai===1?.25:-.10,e);o.cabZ=mz(o.cabZ,m*.45,e);o.gira=mz(o.gira,m*.16,e);o.bal*=1-e;o.rol*=1-e;o.apI=o.apD=mz(K.ap,.20,e)}
  [o.bI,o.cI,o.abI]=i;[o.bD,o.cD,o.abD]=d;o.boca=min(1,.16+.14*max(0,u)+(p.caza?.18+.10*q:0)+.25*ce+.65*at+(E?.25:0));return o}

// --- aspecto
export const RUIDO=`flat varying vec4 vZ;flat varying float vHe;varying vec3 vP;varying float vJ;
`;
/** abre la mandíbula por el corte de los labios y hunde las mejillas */
export const VERT=`vZ=texelFetch(tH,ivec2(47,int(iFi.x+.5)),0);vJ=0.;vHe=0.;vP=position.xyz/16000.;vec3 zq=vP;
if(vZ.w>0.&&vP.y>vZ.y-.22&&(reg.x<.5||(reg.x>2.5&&reg.x<3.5))){float ab=texelFetch(tH,ivec2(39,int(iFi.x+.5)),0).a,ym=vZ.y-vZ.z,az=abs(vP.z);vec3 o=vec3(vP.x-vZ.x,vP.y-vZ.y,az-.027);
float corte=smoothstep(ym+.0006,ym-.0006,vP.y),suave=smoothstep(ym+.004,ym-.030,vP.y),fr=smoothstep(vZ.x-.085,vZ.x-.030,vP.x)*smoothstep(ym-.10,ym-.055,vP.y);vJ=corte*step(az,.026);float k=mix(corte*(1.-smoothstep(.008,.027,az)*.75),suave,smoothstep(.014,.030,az));
zq+=vec3(-.010,-.027,0.)*k*fr*ab;vec3 m=vec3(o.x+.022,o.y+.043,az-.043)/vec3(.03,.021,.017);zq-=normal.xyz*(.0075*exp(-dot(m,m))*step(reg.x,.5));}
vHe=texelFetch(tH,ivec2(40,int(iFi.x+.5)),0).a;`;
export const FRAG_CAB=`uniform float uSa;flat varying vec4 vZ;flat varying float vHe;varying vec3 vP;varying float vJ;float zSa=0.,zOj=0.;
float zh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float zn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(zh(i),zh(i+vec3(1,0,0)),f.x),mix(zh(i+vec3(0,1,0)),zh(i+vec3(1,1,0)),f.x),f.y),mix(mix(zh(i+vec3(0,0,1)),zh(i+vec3(1,0,1)),f.x),mix(zh(i+vec3(0,1,1)),zh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float zf(vec3 p){return zn(p)*.58+zn(p*2.13+3.7)*.28+zn(p*4.41+9.1)*.14;}
`;
export const FRAG=`if(vZ.w>0.){vec3 q=vP+vZ.w*vec3(7.13,3.7,5.9),c=diffuseColor.rgb;float lej=smoothstep(.006,.022,length(fwidth(vP))),L=dot(c,vec3(.3,.59,.11)),f1=zf(q*9.),f2=mix(zf(q*41.),.5,lej),f3=zf(q*vec3(5.,3.2,5.)+4.),ym=vZ.y-vZ.z;vec3 o=vec3(vP.x-vZ.x,vP.y-vZ.y,abs(vP.z)-.027),san=mix(vec3(.050,.006,.005),vec3(.135,.012,.009),smoothstep(.35,.65,f2));
float he=clamp(vHe,0.,1.),cab=smoothstep(-.19,-.14,o.y),fren=smoothstep(-.075,-.035,o.x)*cab;
vec3 cue=mix(c,vec3(L)*vec3(1.06,1.05,.93),.68)*1.12;
if(vRg<.5){c=cue;c*=mix(vec3(1.),vec3(.58,.47,.55),smoothstep(.50,.66,f1)*.75);c*=mix(1.14,.70,smoothstep(.36,.66,f2));float ve=abs(zf(q*vec3(26.,15.,26.)+f1*2.)-.5);c=mix(c,c*vec3(.40,.38,.62),smoothstep(.016,.0,ve)*.60*(1.-lej));
 vec3 e=o*vec3(.55,1.15,.92);c*=mix(vec3(1.),vec3(.20,.12,.15),exp(-dot(e,e)/.00036)*cab);vec3 m=vec3(o.x+.022,o.y+.045,abs(vP.z)-.044)/vec3(.034,.024,.016);c*=mix(vec3(1.),vec3(.56,.48,.50),exp(-dot(m,m))*cab);
 float dm=length(vec2(vP.z*.85,(vP.y-ym)*(vP.y<ym?.62:1.5)));float bo=smoothstep(.050,.010,dm+(f2-.5)*.055+(.55-fract(vZ.w*13.))*.045)*fren;float go=smoothstep(.62,.80,zn(vec3(vP.z*150.+vZ.w*40.,vP.y*9.,3.)))*smoothstep(ym+.002,ym-.012,vP.y)*smoothstep(.034,.020,abs(vP.z))*smoothstep(ym-.16,ym-.03,vP.y)*fren*step(.35,fract(vZ.w*13.));zSa=max(bo,go*.9);
 float ma=smoothstep(.36,.45,abs(vP.z))*(1.-cab);zSa=max(zSa,ma*smoothstep(.62,.38,f1+(1.-he)*.16));float te=smoothstep(.655,.69,f3+he*.05);c=mix(c,mix(cue*vec3(.45,.42,.40),vec3(.17,.035,.030),uSa)*(.6+.8*f2),te);zSa=max(zSa,te*.6);
 if(vJ>.015&&vJ<.985&&abs(vP.y-ym)<.0035){float d=max(step(vJ,.30),step(.80,vJ)),g=smoothstep(.10,.30,abs(fract(vP.z*132.+.5)-.5))*step(.22,zh(vec3(floor(vP.z*132.),vZ.w*50.,step(.5,vJ))));c=mix(vec3(.020,.008,.008),vec3(.40,.33,.19)*(.5+.6*f2),d*g*smoothstep(.024,.017,abs(vP.z)));zSa=.25*(1.-d);}}
else if(vRg>4.5&&vRg<5.5){c=mix(c*vec3(1.1,.8,.7),vec3(.42,.41,.31),.60);c*=mix(1.,.72,smoothstep(.5,.7,f2));zOj=1.;}
else if(vRg>2.5&&vRg<3.5){c*=.75+.5*f2;if(zn(q*vec3(95.,10.,95.))*.62+zn(q*24.)*.55<.36+.20*fract(vZ.w*29.))diffuseColor.a=0.;}
else{float mu=smoothstep(.46,.70,f1)*.62+smoothstep(.62,.05,vP.y)*.42;c=mix(c,c*vec3(.46,.38,.28)+vec3(.010,.007,.004),mu);c*=.82+.36*f2;
 float te=f3+(zn(q*vec3(70.,22.,70.))-.5)*.10*(1.-lej)+he*.030,bor=smoothstep(.618,.663,te),ag=smoothstep(.663,.673,te);c*=1.-.62*bor;c=mix(c,mix(vec3(.30,.27,.20),vec3(.115,.022,.018),smoothstep(.46,.70,f2)*uSa)*(.45+.55*smoothstep(.673,.715,te)),ag*step(vRg,2.5));zSa=ag*.45*step(vRg,2.5);
 vec3 r=vec3(zh(vec3(vZ.w,1.,2.)),zh(vec3(vZ.w,3.,4.)),0.);vec2 b=vec2(vP.z-(r.x-.5)*.26,vP.y-(vZ.y-.22-.42*r.y*r.y))*vec2(1.25,.72);float ma=smoothstep(.17,.05,length(b)+(f1-.5)*.34+(f2-.5)*.06+(1.-he)*.10)*step(-.02,vP.x+.06*r.x);float cu=smoothstep(.30,.12,vZ.y-vP.y+(f2-.5)*.10)*step(.35,fract(vZ.w*13.))*step(abs(vP.z),.09)*step(.02,vP.x)*smoothstep(.40,.56,f1);zSa=max(zSa,max(ma,cu)*.95);}
zSa*=uSa;c=mix(c,san,clamp(zSa,0.,1.)*(vRg<.5?.88:.80));diffuseColor.rgb=c;}`;
export const FRAG_BRI='if(vZ.w>0.)totalEmissiveRadiance+=vec3(.030,.028,.018)*zOj;';
export const FRAG_RUG='roughnessFactor=mix(roughnessFactor,.30,zSa*.8);if(vZ.w>0.&&vRg<.5)roughnessFactor=mix(.62,roughnessFactor,.35);';
/** dónde tiene los ojos y a qué distancia los labios cada figura: sale de su malla */
export function cara(f,g){const P=g.attributes.position,R=g.attributes.reg;let n=0,x0=9,x1=-9,y0=9,y1=-9;for(let i=0;i<P.count;i++)if(R.getX(i)===5){const x=P.getX(i)/16000,y=P.getY(i)/16000;n++;x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}const x=(x0+x1)/2,y=(y0+y1)/2,H=new Float32Array(90);for(let i=0;i<P.count;i++)if(R.getX(i)===0&&abs(P.getZ(i)/16000)<.021&&P.getX(i)/16000>x-.03){const k=(y-P.getY(i)/16000-.046)/.0004|0;if(k>=0&&k<90)H[k]++}let b=0,m=0;for(let i=1;i<89;i++){const s=H[i-1]+H[i]*1.5+H[i+1];if(s>m){m=s;b=i}}return n?[x,y,.046+(b+.5)*.0004]:[.1,1.5,.064]}
