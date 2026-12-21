const GL_VERTEX = `#version 300 es
in vec2 a;out vec2 vP;void main(){vP=a;gl_Position=vec4(a,0.,1.);}`

/* Every pattern's fragment source starts with this: the uniforms the engine sets, noise, the eyes and premultiplied blending. */
const GL_COMMON = `#version 300 es
precision highp float;
precision highp int;
in vec2 vP; out vec4 O;
uniform float uT,uPx,uSeed,uZoom,uRoll,uLift,uPhase,uSpin,uMoon,uMoonA,uEcl,uDim,uGlow,uBright,uTilt,uLid,uScroll,uGlint,uWind;
uniform vec2 uLook; uniform int uA,uB,uC;
uniform vec4 uEye; uniform vec4 uEyeM;
uniform vec3 uBase,uShade,uAcc,uHi;
float h1(float n){return fract(sin(n*127.1+uSeed*3.7)*43758.5453);}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s/.9375;}
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float pill(vec2 p,vec2 b){float r=min(b.x,b.y);vec2 q=abs(p)-(b-r);return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float oneEye(vec2 p,float s){
 vec2 b=uEye.xy*uEyeM.w; p=R(-s*uEyeM.z)*p;
 vec2 bb=vec2(b.x*mix(1.25,1.,uEyeM.x),max(b.y*uEyeM.x,.034));
 float a=pill(p,bb); a=max(a,p.y-bb.y*(1.-uLid*uEyeM.x));
 float RR=b.x*1.45,t=b.x*.46; vec2 h=p+vec2(0.,RR*.45);
 float arc=h.y>0.?abs(length(h)-RR)-t:length(vec2(abs(h.x)-RR,h.y))-t;
 return mix(a,arc,uEyeM.y);}
float eyes(vec2 p){p.y-=uEye.w;return min(oneEye(p-vec2(uEye.z,0),1.),oneEye(p+vec2(uEye.z,0),-1.));}
float cov(float d,float w){return smoothstep(w,-w,d);}
float edge(float e,float lim){float w=clamp(fwidth(e)*.9,.002,lim);return smoothstep(-w,w,e);}
float edge(float e){return edge(e,.06);}
vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}
vec4 pre(vec3 c,float a){a=clamp(a,0.,1.);return vec4(c*a,a);}
float gr(vec2 p){return fract(sin(dot(floor(p),vec2(12.9898,78.233)))*43758.5453)-.5;}
`

export { GL_COMMON, GL_VERTEX }
