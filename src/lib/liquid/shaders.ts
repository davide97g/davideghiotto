/**
 * GLSL for the liquid ribbons (`./liquid.ts`). A ribbon is one tube mesh bent
 * along a control path in the vertex shader; the fragment shader paints it and
 * hides the parts that pass behind the portrait, using the portrait alpha.
 */
const LIB = `
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
uniform sampler2D fig; uniform vec4 figR; uniform float hasFig;
vec2 figUV(vec2 q){return (q-figR.xy)/figR.zw;}
float inb(vec2 u){vec2 b=step(vec2(0),u)*step(u,vec2(1));return b.x*b.y*hasFig;}
float mask(vec2 q,float l){vec2 u=figUV(q);return textureLod(fig,vec2(.5+clamp(u.x,.004,.996)*.5,u.y),l).r*inb(u);}`;
export const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 uv;
uniform vec4 P[14]; uniform int N; uniform float T,grow,twist,flat_,seed,drop; uniform vec2 res; uniform vec3 art; uniform vec3 mouse; uniform float surge;
out vec3 vN; out vec3 vP; out vec2 vU;
vec4 cr(float s){ float x=clamp(s,0.,1.)*float(N-3); int i=min(int(x),N-4); float f=x-float(i);
  vec4 a=P[i],b=P[i+1],c=P[i+2],d=P[i+3];
  return .5*(2.*b+(c-a)*f+(2.*a-5.*b+4.*c-d)*f*f+(3.*b-a-3.*c+d)*f*f*f); }
vec4 path(float s){ vec4 p=cr(s); float k=seed*2.7;
  p.xyz+=vec3(sin(s*7.+T*.55+k),cos(s*6.-T*.62+k),sin(s*5.+T*.5+k*1.3))*vec3(.05,.055,.09)*(1.-drop);
  vec2 d=p.xy-mouse.xy; float g=exp(-dot(d,d)*5.)*mouse.z; p.xy+=normalize(d+1e-4)*g*.2; p.w*=1.+g*.5; return p; }
vec3 surf(float s,float a){
  float e=.004; vec4 c=path(s); vec3 t=normalize(path(min(s+e,1.)).xyz-path(max(s-e,0.)).xyz);
  vec3 n=normalize(cross(t,vec3(.12,.2,1.))),b=cross(n,t);
  float tw=twist*s+sin(s*5.-T*.5+seed)*.9; float ca=cos(tw),sa=sin(tw); vec3 n2=n*ca+b*sa,b2=b*ca-n*sa;
  float w=c.w*(1.+(.30+.2*surge)*sin(s*13.-T*1.5+seed)+.16*sin(s*31.-T*2.6+seed*2.));
  w*=1.+.13*sin(2.*a+s*17.-T*1.7)+.07*sin(3.*a-s*29.+T*2.1);
  w=mix(w,c.w*(1.+.1*sin(2.*a+T*2.)),drop);
  float tip=smoothstep(0.,.10,s)*smoothstep(0.,.10,grow-s)*smoothstep(0.,.12,1.-s);
  tip=mix(pow(tip,.8),sqrt(max(0.,1.-pow(2.*s-1.,2.))),drop);
  return c.xyz+(n2*cos(a)+b2*sin(a)*flat_)*w*tip; }
void main(){ float s=uv.x,a=uv.y*6.2831853;
  vec3 p=surf(s,a),ds=surf(min(s+.003,1.),a)-surf(max(s-.003,0.),a),da=surf(s,a+.05)-surf(s,a-.05);
  vec3 nn=cross(da,ds); vN=length(nn)>1e-9?normalize(nn):vec3(0,0,1); vP=p; vU=vec2(s,a);
  float k=1./(1.-p.z*.2); vec2 px=art.xy+p.xy*k*art.z; gl_Position=vec4(px/res*2.-1.,-p.z*.4,1.); }`;
export const FS = `#version 300 es
precision highp float;
in vec3 vN; in vec3 vP; in vec2 vU; out vec4 o; uniform float T,seed,low; uniform vec3 art;` + LIB + `
void main(){
  vec3 n=normalize(vN); if(n.z<0.) n=-n;
  float A=vU.y,S=vU.x; vec3 q=vec3(S*7.-T*.55,cos(A)*.8,sin(A)*.8+seed*3.);
  float w1=ns(q*vec3(.7,1.,1.)+T*.12),w2=ns(q*vec3(1.,1.3,1.3)+vec3(w1*1.8,w1,-T*.1)); float fl=ns(vec3(S*12.-T*1.2,cos(A)*1.5+w1*2.,sin(A)*1.5+w2*2.));
  float fr=1.-n.z; vec3 r=reflect(vec3(0,0,-1),n);
  float band=.5+.5*sin(4.2*(fl*.8+.6*n.y+.4*n.x)+w1*4.);
  vec3 ultra=vec3(.07,.03,1.),violet=vec3(.43,.17,1.),lilac=vec3(.76,.47,1.),cyan=vec3(.10,.80,1.),green=vec3(.12,1.,.52),pink=vec3(1.,.36,.86);
  vec3 c=mix(violet,lilac,smoothstep(.1,.95,band));
  c=mix(c,ultra,smoothstep(.1,-.75,n.y+.5*(w2-.5))*.85);
  c=mix(c,cyan,smoothstep(.46,.92,w2+.34*n.y+.12*r.x));
  c=mix(c,green,smoothstep(.80,1.18,w2+.40*n.y+.22*fl));
  c=mix(c,pink,smoothstep(.45,.95,fl)*smoothstep(-.1,.7,-n.x)*.6);
  c=mix(c,ultra*1.05,smoothstep(.45,.92,fr)*.8);
  c*=1.+.07*sin(A*22.+fl*16.+w1*9.);
  c+=vec3(.25,.75,1.)*pow(fr,5.)*.9;
  float sp=pow(max(dot(n,normalize(vec3(-.35,.75,.75))),0.),70.),s2=pow(max(dot(n,normalize(vec3(.7,.2,.7))),0.),26.);
  c+=vec3(1.)*sp*.95+vec3(.55,.75,1.)*s2*.28;
  c*=mix(.62,1.08,smoothstep(-.9,.5,vP.z));
  float a=1.; vec2 px=gl_FragCoord.xy;
  a=1.-mask((px/low-art.xy)/art.z,0.)*smoothstep(.09,-.05,vP.z);
  if(low<1.) {o=vec4(c*a,step(0.,vP.z)); return;}
  if(a<.01) discard; o=vec4(c*a,a); }`;
export const QV = `#version 300 es
layout(location=0) in vec2 uv; out vec2 u; void main(){u=uv;gl_Position=vec4(uv*2.-1.,0,1);}`;
export const BF = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D t; uniform vec2 d;
void main(){vec4 c=vec4(0);float s=0.;for(int i=-8;i<=8;i++){float w=exp(-float(i*i)/26.);c+=texture(t,u+d*float(i))*w;s+=w;}o=c/s;}`;
export const CF = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D t; uniform vec3 art; uniform vec2 res;` + LIB + `
void main(){ vec4 b=texture(t,u); vec2 q=(u*res-art.xy)/art.z; float m=mask(q,0.),soft=mask(q,5.);
  vec2 f=figUV(q); float lum=textureLod(fig,vec2(clamp(f.x,.004,.996)*.5,f.y),0.).r;
  float rim=m*pow(clamp(1.-soft,0.,1.),1.4);
  vec3 add=b.rgb*(1.-m)*.42 + b.rgb*m*(lum*1.7+.03) + b.rgb*rim*.9;
  add+=(h3(vec3(gl_FragCoord.xy*.37,1.7))-.5)/110.; o=vec4(max(add,0.),m*b.a*.34); }`;
