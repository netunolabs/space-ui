/* uA: the outline, uB: the terrain, uC: the ring or moons. The eye lights up where the face is in night. */
const WORLD_GLSL = `
float circ(vec2 d,vec2 c,float r){float b=dot(c,d),k=r*r-dot(c,c)+b*b;return k>0.?b+sqrt(k):0.;}
float smx(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float rad(float a){vec2 d=vec2(cos(a),sin(a));
 if(uA==1){return 1./length(d/vec2(1.12,.88));}
 if(uA==2){float y=d.y;return 1./length(d/vec2(.90-.10*y,1.08));}
 if(uA==3){return .97+.055*sin(2.*a+1.1+uSeed)+.045*sin(3.*a+uSeed*2.);}
 if(uA==4){return .95+.035*cos(4.*(a-.5))+.05*cos(2.*a+.6);}
 if(uA==5){return smx(circ(d,vec2(-.07,-.10),.90),circ(d,vec2(.60,.62),.44),.16);}
 return 1.;}
float marks(vec3 S){
 if(uB==0){float m=-9.;for(int i=0;i<9;i++){float f=float(i);float z=1.-(2.*f+1.)/9.,a=2.39996*f+uSeed*2.1;float q=sqrt(1.-z*z);
   float r=mix(.17,.36,h1(f+77.));m=max(m,r-acos(clamp(dot(S,vec3(q*cos(a),z,q*sin(a))),-1.,1.)));}return edge(m);}
 if(uB==1)return edge(sin(S.y*7.+uSeed)-.25);
 if(uB==2)return edge(n3(S*1.75+uSeed*1.3)-.54);
 if(uB==3)return edge(S.y-.46);
 if(uB==4)return edge(sin(S.y*10.+1.1*sin(S.x*2.6+uSeed)));
 if(uB==7){vec3 k=normalize(vec3(.55,-.50,.65));vec3 q=S-k;float g=.24-length(vec2(length(q.xz)*.62,q.y));float b=edge(sin(S.y*7.+uSeed)-.25);
  return mix(b*(1.-edge(g+.06)),1.,edge(g));}
 return edge(.13-abs(dot(S,normalize(vec3(.35,.80,.45)))));}
vec3 tone(vec3 c,float nl){return mix(mix(c,uShade,.80),c*(1.+.07*nl),smoothstep(-.30,.55,nl));}
vec4 ring(vec2 p,float RR,float front){
 if(uC!=1&&uC!=2)return vec4(0);
 vec2 q=R(-.30+.1*uLook.x)*p;float k=.235+.05*uLook.y;if(front*q.y>0.)return vec4(0);
 float r=length(vec2(q.x,q.y/k))/RR;float w=uPx/RR/mix(k,1.,clamp(abs(q.x)/(r*RR+.001),0.,1.));
 float a=cov(abs(r-1.54)-(uC==1?.065:.19),w);return pre(mix(uAcc,uShade,.45*uDim),a);}
vec4 moon(vec2 p,float RR,float off,float s,float pres,float front,vec3 L){
 float a=uMoonA+off;vec2 c=R(.20)*vec2(cos(a)*1.36,sin(a)*.50)*RR;float z=-sin(a);if(z*front<0.)return vec4(0);
 float r=s*RR*pres*(1.+.18*z);if(r<.004)return vec4(0);vec2 q=(p-c)/r;float d=length(q)-1.;
 vec3 N=vec3(q,sqrt(max(0.,1.-dot(q,q))));return pre(tone(uAcc,dot(N,L)),cov(d*r,uPx));}
float nightAt(float s,vec3 L){float y=uEye.w+uLook.y*.32;float x=s*uEye.z/cos(y*.8)+uLook.x*.42;vec3 M=vec3(sin(x)*cos(y),sin(y),cos(x)*cos(y));return 1.-smoothstep(.10,.13,dot(M,L));}
vec4 moons(vec2 p,float RR,float front,vec3 L){
 vec4 o=vec4(0);
 if(uC==3||uC==4)o=over(o,moon(p,RR,0.,.17,1.,front,L));
 if(uC==4)o=over(o,moon(p,RR,2.4,.11,1.,front,L));
 return over(o,moon(p,RR,4.1,.15,uMoon,front,L));}
void main(){
 vec2 p=vP/uZoom;p.y-=uLift;p=R(-uRoll)*p;
 float RR=(uC==2?.58:uC==1?.62:uC>=3?.64:.80);if(uA==5&&uC==0)RR=.76;if(uC==0)RR*=mix(1.,.82,uMoon);
 vec3 L=normalize(vec3(sin(uPhase)*.94,.34,cos(uPhase)*.94));
 float a=atan(p.y,p.x),rr=rad(a),d=(length(p)-RR*rr);
 vec2 q=p/(RR*rr);float l2=min(dot(q,q),.9999);vec3 N=vec3(q,sqrt(1.-l2));
 vec4 o=over(ring(p,RR,1.),moons(p,RR,1.,L));
 vec3 S=N;S.xy=R(uTilt)*S.xy;S.xz=R(uSpin)*S.xz;
 vec3 col=tone(mix(uBase,uAcc,marks(S)*.55),dot(N,L));
 vec3 M=N;if(uA==5){vec2 k2=(p/RR-vec2(-.07,-.10))/.90;float k=min(dot(k2,k2),.98);k2*=sqrt(k/max(dot(k2,k2),1e-5));M=vec3(k2,sqrt(1.-k));}
 vec2 e=vec2((atan(M.x,M.z)-uLook.x*.42)*cos(M.y*.8),asin(M.y)-uLook.y*.32);
 float ed=eyes(e);float w=uPx/RR/max(M.z,.35);
 float dk=nightAt(e.x<0.?-1.:1.,L);
 vec3 eye=mix(uShade*.42,mix(uHi,vec3(1.,.72,.52),uEcl)*mix(.55,1.,uGlow),dk);
 col=mix(col,eye,cov(ed,w));
 if(d<uPx*2.)o=over(o,pre(col,cov(d,uPx)));
 o=over(o,ring(p,RR,-1.));
 o=over(o,moons(p,RR,-1.,L));
 O=over(o,pre(vec3(.80,.36,.20),cov(abs(d-.075)-.017,uPx)*uEcl));
}
`

export { WORLD_GLSL }
