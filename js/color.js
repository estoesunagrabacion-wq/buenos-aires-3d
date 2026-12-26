// Pasada final: sombra de contacto, exposición, curva de color según la hora, viñeta y un grano mínimo para que el cielo no haga escalones.
import * as T from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
export class Color extends Pass{
  constructor(ocl){super();this.ocl=ocl;this.t=0;const b=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);b.needsUpdate=true;this.bl=b;
    this.u={tC:{value:null},tA:{value:b},fz:{value:0},toneMappingExposure:{value:1},luz:{value:new T.Vector3(1,1,1)},som:{value:new T.Vector3(1,1,1)},con:{value:.3},sat:{value:1.1},vin:{value:.2},tie:{value:0}};
    this.m=new T.RawShaderMaterial({uniforms:this.u,depthTest:false,depthWrite:false,vertexShader:'precision highp float;attribute vec3 position;attribute vec2 uv;varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;uniform sampler2D tC,tA;uniform float fz,con,sat,vin,tie;uniform vec3 luz,som;varying vec2 u;
#include <tonemapping_pars_fragment>
#include <colorspace_pars_fragment>
void main(){vec3 c=texture2D(tC,u).rgb;float l=dot(c,vec3(.2126,.7152,.0722));
 if(fz>0.){float o=mix(1.,texture2D(tA,u).x,fz);o=mix(o,1.,smoothstep(.9,2.2,l));c*=mix(vec3(o),vec3(1.),vec3(.05,.035,.02));}
 c*=mix(som,luz,smoothstep(.03,.55,l*toneMappingExposure));
 c=sRGBTransferOETF(vec4(ACESFilmicToneMapping(c),1.)).rgb;
 c=mix(c,c*c*(3.-2.*c),con);float g=dot(c,vec3(.299,.587,.114)),mx=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c=mix(vec3(g),c,1.+(sat-1.)*(1.-.6*mx));
 vec2 q=u-.5;c*=1.-vin*smoothstep(.12,.62,dot(q,q)*1.35);
 c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+tie,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`});
    this.q=new FullScreenQuad(this.m)}
  render(r,sal,ent){const u=this.u,o=this.ocl;u.tC.value=ent.texture;u.fz.value=o&&o.enabled?o.fuerza:0;u.tA.value=u.fz.value?o.b.texture:this.bl;u.toneMappingExposure.value=r.toneMappingExposure;this.t=(this.t+5.588238)%64;u.tie.value=this.t;r.setRenderTarget(this.renderToScreen?null:sal);this.q.render(r)}
}
