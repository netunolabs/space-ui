/* uA: the helmet, uB: the visor. The glass is a dark gradient of the shade, and the eyes are light on it. */
const VISOR_GLSL = `
vec3 sup(vec2 p,vec2 ab,float n,float c,out float f){vec2 q=abs(p)/ab;float s=pow(q.x,n)+pow(q.y,n);f=pow(s,1./n);float z=pow(max(1.-s,0.),1./n);
 vec3 N=vec3(sign(p)*pow(q,vec2(n-1.))/ab,pow(z,n-1.)/c);return normalize(N+vec3(0,0,1e-4));}
vec3 shell(vec3 c,vec3 N){float nl=dot(N,normalize(vec3(-.55,.75,.62)));
 vec3 o=mix(mix(c,uShade,.55),c*1.04,smoothstep(-.55,.75,nl));
 return mix(o,uShade,.45*uDim);}
void helmet(out vec2 ab,out float n){
 if(uA==0){ab=vec2(.74,.72);n=2.25;}else if(uA==1){ab=vec2(.74,.64);n=4.2;}else if(uA==2){ab=vec2(.60,.78);n=2.6;}
 else if(uA==3){ab=vec2(.84,.58);n=2.7;}else{ab=vec2(.74,.74);n=2.;}}
void visor(out vec2 vd,out vec2 vo,out float vr){
 if(uB==0){vd=vec2(.80,.56);vo=vec2(0,-.02);vr=.30;}else if(uB==1){vd=vec2(.60,.60);vo=vec2(0);vr=.60;}
 else if(uB==2){vd=vec2(.84,.36);vo=vec2(0,.04);vr=.36;}else if(uB==3){vd=vec2(.66,.66);vo=vec2(0,-.05);vr=.16;}
 else{vd=vec2(.82,.76);vo=vec2(0,.02);vr=.72;}}
void main(){
 vec2 p=vP/uZoom;p.y-=uLift;p=R(-uRoll)*p;p.y-=.02;
 vec2 ab,vd,vo;float n,vr,f;const float c=.8;
 helmet(ab,n);visor(vd,vo,vr);
 vec3 N=sup(p,ab,n,c,f);float d=(f-1.)*min(ab.x,ab.y);
 float yaw=uLook.x*.50,pit=uLook.y*.34;
 float z=pow(max(1.-pow(min(f,1.),n),0.),1./n)*c;vec3 H=vec3(p,z);H.xz=R(yaw)*H.xz;H.yz=R(pit)*H.yz;
 vec2 q=H.xy/ab-vo;float vdv;{vec2 b=vd*vec2(1.,ab.y/ab.x);vec2 pp=q*vec2(1.,ab.y/ab.x);float rr=min(vr,min(b.x,b.y));vec2 k=abs(pp)-(b-rr);vdv=H.z>0.?(length(max(k,0.))+min(max(k.x,k.y),0.)-rr)*ab.x:1.;}
 vec3 col=shell(uBase,N);
 col=mix(col,mix(uBase,uShade,.60),cov(vdv-.050,uPx));
 vec2 g=q/vd;
 vec3 t=mix(uShade*.42,uShade*.80,smoothstep(-1.,1.2,g.y))*uBright;
 t=mix(t,vec3(.23,.07,.05),uEcl*.75);t*=mix(1.,.6,uDim);
 vec2 e=vec2(H.x,H.y-vo.y*ab.y)*1.38;float ed=eyes(e);
 vec3 ec=mix(uHi,vec3(1.,.60,.46),uEcl)*mix(.45,1.,uGlow);
 float sw=g.x*.8+g.y*.5-uGlint;t+=.14*edge(.16-abs(sw))*step(-1.6,uGlint);
 t=mix(t,ec,cov(ed,uPx*1.38));
 col=mix(col,t,cov(vdv,uPx));
 vec4 o=pre(col,cov(d,uPx));
 vec3 neck=mix(mix(uBase,uShade,.25),uShade,.28+.3*uDim);
 O=over(o,pre(neck,cov(pill(p-vec2(0.,-ab.y-.015),vec2(ab.x*.58,.080)),uPx)));
}
`

export { VISOR_GLSL }
