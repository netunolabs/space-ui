/* uA: the creature, raymarched as a distance field. uFree cuts it flat near the bottom, where the tile would otherwise end it. */
const NATIVE_GLSL = `
uniform float uFree;
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float el(vec3 p,vec3 r){float k=length(p/r),j=length(p/(r*r));return k*(k-1.)/max(j,1e-4);}
float smn(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float hx(vec2 p,float r){p=abs(p);return max(dot(p,vec2(.866,.5)),p.y)-r;}
float tier(vec2 q,float y,vec2 s,float r){vec2 b=abs(q-vec2(0,y))-s+r;return length(max(b,0.))+min(max(b.x,b.y),0.)-r;}
float basalt(vec3 p){float d=9.;for(int i=0;i<7;i++){vec2 c;float h;if(i==0){c=vec2(0,.16);h=.52;}else if(i==1){c=vec2(-.60,.05);h=.10;}else if(i==2){c=vec2(.60,.02);h=.26;}
 else if(i==3){c=vec2(-.34,-.38);h=.74;}else if(i==4){c=vec2(.30,-.40);h=.60;}else if(i==5){c=vec2(-.86,-.30);h=-.14;}else{c=vec2(.88,-.32);h=-.02;}
 float r=i==0?.375:.265;float e=hx(p.xz-c,r);e=max(e,p.y-h-.05*p.x);d=min(d,e+.012);}return d;}
float body(vec3 p){
 if(uA==0){vec3 q=p;q.x/=1.-.16*p.y;float d=bx(q-vec3(0,-.30,0),vec3(.44,1.12,.30),.05);return max(d,dot(p,normalize(vec3(.42,1.,.1)))-.70);}
 if(uA==1){float d=dot(p,normalize(vec3(-.12,.24,1.)))-.42;d=max(d,dot(p,normalize(vec3(-.85,.46,.42)))-.50);d=max(d,dot(p,normalize(vec3(.9,.34,.45)))-.50);
  d=max(d,dot(p,normalize(vec3(-.42,1.,.15)))-.66);d=max(d,dot(p,normalize(vec3(.62,.85,-.1)))-.60);d=max(d,dot(p,normalize(vec3(.1,.2,-1.)))-.45);
  d=max(d,dot(p,normalize(vec3(-1.,-.05,-.1)))-.63);d=max(d,dot(p,normalize(vec3(1.,-.12,0.)))-.64);return max(d,dot(p,normalize(vec3(.35,.75,.8)))-.60);}
 if(uA==2){vec3 q=p;float h=clamp((p.y+.5)/1.2,0.,1.2);q.x-=.30*h*h*h-.10*h;q.z*=1.15;float r=mix(.70,.10,pow(h,1.25));return (length(vec3(q.x,max(p.y-.66,0.),q.z))-r)*.72;}
 if(uA==3){vec2 q=p.xy;vec2 b=abs(q-vec2(0,-.38))-vec2(.76-.42,1.08-.42);float a=length(max(b,0.))+min(max(b.x,b.y),0.)-.42;
  float e=max(a,-pill(q-vec2(.03,-.80),vec2(.27,.72)));vec2 w=vec2(e,abs(p.z)-.27)+.12;return min(max(w.x,w.y),0.)+length(max(w,0.))-.12;}
 if(uA==4){float h=clamp((p.y+.9)/1.45,0.,1.);float r=mix(1.0,.27,pow(h,.72));float d=max((length(p.xz)-r)*.78,p.y-.56);
  return max(d,-(length((p-vec3(0,.68,0))/vec3(1,.9,1))-.235));}
 if(uA==5){float d=el(p-vec3(0,-.78,0),vec3(.56,.50,.46));d=smn(d,el(p-vec3(.01,-.10,0),vec3(.50,.44,.44)),.12);d=smn(d,el(p-vec3(-.04,.50,0),vec3(.66,.20,.50)),.07);
  return smn(d,el(p-vec3(.10,.72,0),vec3(.26,.12,.24)),.06)*.85;}
 if(uA==6)return basalt(p);
 vec2 q=vec2(length(p.xz*vec2(1.,1.25)),p.y);
 return min(min(tier(q,-1.02,vec2(.90,.60),.06),tier(q,.02,vec2(.66,.46),.07)),tier(q,.56,vec2(.42,.14),.05))*.8;}
vec3 nrm(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*body(p+k.xyy*e)+k.yyx*body(p+k.yyx*e)+k.yxy*body(p+k.yxy*e)+k.xxx*body(p+k.xxx*e));}
vec3 shade(vec3 q,vec3 Lw){
 vec3 N=nrm(q,max(.004,uPx*.6));float ed=eyes(q.xy);
 float nl=dot(N,Lw);float sh=1.,s=.05;for(int i=0;i<16;i++){float h=body(q+Lw*s);sh=min(sh,5.*h/s);s+=clamp(h,.03,.16);if(sh<.02)break;}sh=clamp(sh,0.,1.);
 float ao=clamp(.35+.65*(body(q+N*.16)/.16),0.,1.);
 float k=smoothstep(-.1,.85,nl)*mix(.35,1.,sh);vec3 col=mix(mix(uBase,uShade,.58),uBase*1.05,k);col*=mix(.80,1.,ao);
 col=mix(col*uBright,uShade,.35*uDim);
 float l=dot(col,vec3(.3,.6,.1));col=mix(col,vec3(l),uEcl*.55);
 float g=clamp(uGlow*1.15,0.,1.);vec3 eye=mix(uShade*.40,mix(uHi,vec3(1.,.55,.40),uEcl),smoothstep(.28,.40,g));
 return mix(col,eye,cov(ed,uPx*1.1)*step(0.,q.z));}
void main(){
 vec2 p=vP/uZoom;p.y-=uLift;p=R(-uRoll)*p;p*=(uA==4||uA==6)?1.24:1.10;p.y-=(uA==4||uA==6)?.12:.07;
 float yaw=-.26+uLook.x*.55+uWind*.05*sin(uT*3.),pit=.12-uLook.y*.25;
 vec3 ro=vec3(p,2.2),rd=vec3(0,0,-1);
 ro.yz=R(-pit)*ro.yz;rd.yz=R(-pit)*rd.yz;ro.xz=R(yaw)*ro.xz;rd.xz=R(yaw)*rd.xz;
 float t=.6,md=9.;bool hit=false;for(int i=0;i<84;i++){float d=body(ro+rd*t);if(d<md)md=d;if(d<.0012){hit=true;break;}t+=d*.82;if(t>4.2)break;}
 vec4 o=vec4(0);float a=hit?1.:cov(md-uPx*.6,uPx*.9)*step(md,uPx*2.);
 vec3 L=normalize(vec3(sin(uPhase)*.9,.50-.25*uDim,cos(uPhase)*.9+.1));vec3 Lw=L;Lw.xz=R(yaw)*Lw.xz;
 if(hit||md<.06){o=pre(shade(ro+rd*min(t,4.),Lw),a);if(uFree>.5)o*=cov(-.84-p.y,uPx);}
 if(uWind>.01){for(int i=0;i<3;i++){float fi=float(i);float ph=fract(uT*(.22+.12*h1(fi))+h1(fi+9.));vec2 c=vec2(ph*2.4-1.2,-.50+.95*h1(fi+3.));
  o=over(pre(uAcc,cov(pill(p-c,vec2(.07,.018)),uPx*1.5)*smoothstep(0.,.2,ph)*smoothstep(1.,.8,ph)*uWind),o);}}
 O=o;
}
`

export { NATIVE_GLSL }
