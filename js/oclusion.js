// Sombra de contacto: oscurece rincones, cornisas y encuentros con el piso a partir de la profundidad de la escena.
import * as T from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const COM=`varying vec2 u;uniform sampler2D tD;uniform vec2 np,tg,px;float vz(vec2 q){float d=texture2D(tD,q).x;return np.x*np.y/(np.y-d*(np.y-np.x));}vec3 pv(vec2 q,float z){return vec3((q*2.-1.)*tg*z,-z);}\n`;
export class Oclusion extends Pass{
  constructor(cam){super();this.cam=cam;this.fuerza=1;const rt=()=>new T.WebGLRenderTarget(4,4,{depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});this.a=rt();this.b=rt();const U={tD:{value:null},np:{value:new T.Vector2()},tg:{value:new T.Vector2()},px:{value:new T.Vector2()}};this.U=U;const m=(f,x={})=>new T.ShaderMaterial({uniforms:{...U,...x},vertexShader:V,fragmentShader:COM+f,depthTest:false,depthWrite:false,toneMapped:false});
    this.mo=m(`void main(){float z=vz(u);if(z>150.){gl_FragColor=vec4(1.);return;}vec3 p=pv(u,z);vec2 e=px;float zl=vz(u-vec2(e.x,0.)),zr=vz(u+vec2(e.x,0.)),zd=vz(u-vec2(0.,e.y)),zu=vz(u+vec2(0.,e.y));
      vec3 dx=abs(zl-z)<abs(zr-z)?p-pv(u-vec2(e.x,0.),zl):pv(u+vec2(e.x,0.),zr)-p,dy=abs(zd-z)<abs(zu-z)?p-pv(u-vec2(0.,e.y),zd):pv(u+vec2(0.,e.y),zu)-p;vec3 n=normalize(cross(dx,dy));
      float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,o=0.,R=1.9;vec2 k=min(vec2(.17),R/(z*2.*tg));
      for(int i=0;i<14;i++){float r=(float(i)+.5)/14.,a=g+float(i)*2.39996;r=r*r*.92+.03;vec2 q=u+vec2(cos(a),sin(a))*k*r;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;vec3 v=pv(q,vz(q))-p;float l=dot(v,v);o+=max(0.,dot(v,n)-.012*z*.12-.012)/(l+.06)*max(0.,1.-l/(R*R))*sqrt(l+.0001);}
      o=clamp(1.-o/14.*3.6,0.,1.);gl_FragColor=vec4(vec3(mix(o,1.,smoothstep(70.,150.,z))),1.);}`);
    this.mb=m(`uniform sampler2D tA;void main(){float z=vz(u),s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 q=u+(vec2(i,j)+.5)*px;float k=max(.001,1.-abs(vz(q)-z)/(.04*z+.05));s+=texture2D(tA,q).x*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`,{tA:{value:null}});
    this.mc=m(`uniform sampler2D tC,tA;uniform float fz;void main(){vec4 c=texture2D(tC,u);float o=mix(1.,texture2D(tA,u).x,fz),l=dot(c.rgb,vec3(.2126,.7152,.0722));o=mix(o,1.,smoothstep(.9,2.2,l));gl_FragColor=vec4(c.rgb*mix(vec3(o),vec3(1.),vec3(.02,.03,.06)),c.a);}`,{tC:{value:null},tA:{value:null},fz:{value:1}});this.q=new FullScreenQuad(this.mo)}
  setSize(w,h){const a=Math.max(2,w>>1),b=Math.max(2,h>>1);this.a.setSize(a,b);this.b.setSize(a,b);this.U.px.value.set(1/a,1/b)}
  render(r,sal,ent){const c=this.cam,U=this.U;U.tD.value=ent.depthTexture;U.np.value.set(c.near,c.far);const t=Math.tan(c.fov*Math.PI/360);U.tg.value.set(t*c.aspect,t);const paso=(m,d)=>{this.q.material=m;r.setRenderTarget(d);this.q.render(r)};paso(this.mo,this.a);this.mb.uniforms.tA.value=this.a.texture;paso(this.mb,this.b);this.mc.uniforms.tC.value=ent.texture;this.mc.uniforms.tA.value=this.b.texture;this.mc.uniforms.fz.value=this.fuerza;paso(this.mc,this.renderToScreen?null:sal)}
}
