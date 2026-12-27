// Piso mojado: la calle refleja lo que tiene enfrente (vidrieras, faros, carteles, gente). Busca cada reflejo en la propia imagen, a media resolución.
import * as T from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {MOJADO,LLUVIA,TIEMPO} from './mundo.js';
const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const RU='float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}\n';
export class Reflejos extends Pass{
  constructor(cam,div=2,n=18){super();this.cam=cam;this.div=div;this.enabled=false;const rt=()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});this.a=rt();this.b=rt();
    const U=this.U={tC:{value:null},tD:{value:null},np:{value:new T.Vector2()},tg:{value:new T.Vector2()},px:{value:new T.Vector2()},cw:{value:new T.Matrix4()},mojado:MOJADO,llu:LLUVIA,tie:TIEMPO},m=(f,x={})=>new T.ShaderMaterial({uniforms:{...U,...x},vertexShader:V,fragmentShader:'varying vec2 u;uniform sampler2D tC,tD;uniform vec2 np,tg,px;uniform mat4 cw;uniform float mojado,llu,tie;\nfloat vz(vec2 q){float d=texture2D(tD,q).x;return np.x*np.y/(np.y-d*(np.y-np.x));}vec3 pv(vec2 q,float z){return vec3((q*2.-1.)*tg*z,-z);}\n'+RU+f,depthTest:false,depthWrite:false,toneMapped:false});
    this.mr=m(`void main(){gl_FragColor=vec4(0.);float z=vz(u);if(z>95.)return;vec3 p=pv(u,z);vec2 e=px;float zl=vz(u-vec2(e.x,0.)),zr=vz(u+vec2(e.x,0.)),zd=vz(u-vec2(0.,e.y)),zu=vz(u+vec2(0.,e.y));
      vec3 dx=abs(zl-z)<abs(zr-z)?p-pv(u-vec2(e.x,0.),zl):pv(u+vec2(e.x,0.),zr)-p,dy=abs(zd-z)<abs(zu-z)?p-pv(u-vec2(0.,e.y),zd):pv(u+vec2(0.,e.y),zu)-p;vec3 n=normalize(cross(dx,dy)),up=transpose(mat3(cw))*vec3(0.,1.,0.);
      float pi=smoothstep(.80,.93,dot(n,up))*smoothstep(95.,60.,z);if(pi<.01)return;vec2 w=(cw*vec4(p,1.)).xz;
      float ch=smoothstep(.50,.60,rs(w*.23+3.)*.55+rs(w*.71+9.)*.35+rs(w*1.7)*.10),ce=smoothstep(26.,3.,z);
      vec2 g=(vec2(rs(w*5.),rs(w*5.+31.))-.5)*mix(.060,.012,ch)+(vec2(rs(w*vec2(19.,17.)),rs(w*vec2(17.,19.)+7.))-.5)*mix(.085,.006,ch)*ce+(vec2(rs(w*3.+tie*1.7),rs(w*3.-tie*1.5))-.5)*llu*mix(.02,.045,ch)*ce;
      vec3 nn=normalize(up+transpose(mat3(cw))*vec3(g.x,0.,g.y)),v=normalize(p),r=reflect(v,nn);if(dot(r,up)<.004)r=normalize(r+up*(.004-dot(r,up)));
      float co=clamp(-dot(v,up),0.,1.),k=pi*mojado*mix(.34,.92,ch)*(.10+.90*pow(1.-co,2.4));if(k<.01)return;
      float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),t=.22+.12*z*.12,t0=0.;vec3 q=p;vec2 s=u;bool si=false;
      for(int i=0;i<${n};i++){float tt=t*(.78+.44*j);q=p+r*tt;if(q.z>-np.x)break;s=(q.xy/(-q.z)/tg)*.5+.5;if(s.x<0.||s.x>1.||s.y>1.||s.y<0.)break;float d=-q.z-vz(s);if(d>.02&&d<(tt-t0)*1.7+.6){float a=t0,b=tt;for(int h=0;h<4;h++){float c=(a+b)*.5;vec3 qq=p+r*c;vec2 ss=(qq.xy/(-qq.z)/tg)*.5+.5;if(-qq.z-vz(ss)>0.){b=c;s=ss;}else a=c;}t=b;si=true;break;}t0=tt;t*=${n>14?'1.40':'1.62'};}
      if(!si)return;float bo=smoothstep(0.,.07,s.x)*smoothstep(1.,.93,s.x)*smoothstep(1.,.90,s.y);k*=bo*smoothstep(75.,40.,t);vec3 c=min(texture2D(tC,s).rgb,vec3(5.));gl_FragColor=vec4(c*k,k);}`);
    // el reflejo en asfalto mojado se estira hacia el que mira: se difumina más a lo alto que a lo ancho
    this.md=m(`uniform sampler2D tA;void main(){vec4 s=texture2D(tA,u)*.28;float w=.28;for(int i=1;i<6;i++){float f=float(i)-.25,k=.17/(f*.6+.4);s+=(texture2D(tA,u+vec2(0.,px.y*f*1.5))+texture2D(tA,u-vec2(0.,px.y*f*1.5)))*k;w+=2.*k;}s+=(texture2D(tA,u+vec2(px.x,0.))+texture2D(tA,u-vec2(px.x,0.)))*.14;w+=.28;gl_FragColor=s/w;}`,{tA:{value:null}});
    this.ms=m(`uniform sampler2D tA;void main(){vec4 r=texture2D(tA,u),c=texture2D(tC,u);gl_FragColor=vec4(c.rgb*(1.-r.a*.62)+r.rgb,c.a);}`,{tA:{value:null}});this.q=new FullScreenQuad(this.mr)}
  setSize(w,h){const a=Math.max(2,w/this.div|0),b=Math.max(2,h/this.div|0);this.a.setSize(a,b);this.b.setSize(a,b);this.U.px.value.set(1/a,1/b)}
  render(r,sal,ent){const c=this.cam,U=this.U;U.tC.value=ent.texture;U.tD.value=ent.depthTexture;U.np.value.set(c.near,c.far);const t=Math.tan(c.fov*Math.PI/360);U.tg.value.set(t*c.aspect,t);U.cw.value.copy(c.matrixWorld);
    const paso=(m,d)=>{this.q.material=m;r.setRenderTarget(d);this.q.render(r)};paso(this.mr,this.a);this.md.uniforms.tA.value=this.a.texture;paso(this.md,this.b);this.ms.uniforms.tA.value=this.b.texture;paso(this.ms,this.renderToScreen?null:sal)}
}
