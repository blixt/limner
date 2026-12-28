/* THE EYES OF A HEAD THAT STANDS FREE FROM THE STONE, for the yards of media-stone-lime.js.
   A carver does not set an eye on a face. He takes the stone down under the brow, leaves the ball a few millimetres deeper than the cheek, and cuts two lids that belong to it: the upper one a band with a wall over the ball, which goes on past the outer corner and there sinks into the temple; the lower one a low rim whose outer side runs out into the cheek, so that nobody can say where it ends.
   So nothing is laid on the face here. The eye is reckoned for every pixel in its own plane, and what lies outside the lids is the skin that was there, drawn level with them over some millimetres. The plane turns with the head.
     SI.limeEye.cut(b, [{E, ax, up, az, m}, ..], k, {open, slant, gaze, kind})     E: the middle, a place of the head; ax: to the temple, up, az: to us; m: size
   k, in dm of a life-size head: w breadth; up, lo: how far the lids stand from the middle line; slant; bulge: how round the whole eye is; ball: how deep it lies; band, t: breadth and height of the upper lid; tail: how far it goes on; fold: the furrow over it; low, lt: breadth and height of the rim of the lower lid; run: over how much the cheek comes up to it; kind, ir: what is cut into the ball (0 nothing, 1 a ring, 2 bored, 4 two rings round a point); shut: the lid is down */
{
const FS=`uniform sampler2D H,Z;uniform vec4 E[2],A[2],B[2],N[2];uniform vec4 K,U,D,F,G;uniform float shut;layout(location=0)out vec4 o;layout(location=1)out vec4 z;
float bell(float d,float w){d/=w;return exp(-d*d);}
float sq(float x,float c){return x<c?x*x:c*c+2.*c*(x-c);}/* round, and from c on straight */
float up(float t){return t<=0.||t>=1.?0.:K.y*pow(sin(3.14159*pow(t,.90)),.84);}
float lo(float t){return t<=0.||t>=1.?0.:-K.z*pow(sin(3.14159*pow(t,1.06)),.90);}
float ub(float t){/* the lid leaves the round of the ball before the corner and goes straight on */float j=.88,a=up(min(t,.999)),b=up(j)*(1.-.60*(t-j)/(1.-j));return t<j?a:mix(a,b,smoothstep(j,j+.10,t));}
/* where the living eye was, the skin has a hole: there is stone, whatever else holds there */float open_(float d,float t,float y){return smoothstep(.06,.12,d)*smoothstep(-.24,-.12,t)*smoothstep(.55,.30,t)*smoothstep(.16,.10,abs(y));}
/* how far a place lies from a lid, and beside which part of it: x along, y up, in the measure of the eye */
vec2 near(vec2 p,float to,bool top){float w=K.x,best=9.,at=0.;vec2 a=vec2(-.5*w,0.);for(int j=1;j<=18;j++){float t=float(j)/18.*to,c=t<=1.?(top?ub(t):lo(t)):(top?ub(t):0.);vec2 b=vec2((t-.5)*w,c),e=b-a,q=p-a;float k=clamp(dot(q,e)/dot(e,e),0.,1.),d=length(q-e*k);if(d<best){best=d;at=(float(j-1)+k)/18.*to;}a=b;}return vec2(best,at);}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);float h=texelFetch(H,q,0).r;z=texelFetch(Z,q,0);o=vec4(h);if(h<-8.||z.r>1.5||z.r<.5)return;
 for(int i=0;i<2;i++){vec2 d=vec2(gl_FragCoord.x-E[i].x,E[i].y-gl_FragCoord.y)/E[i].w;if(dot(d,d)>K.x*K.x*1.2)continue;float w=K.x,v=0.,x=0.,y=0.,det=A[i].x*B[i].y-A[i].y*B[i].x;
  for(int j=0;j<3;j++){vec2 e=d-v*N[i].xy;x=(e.x*B[i].y-e.y*B[i].x)/det;y=(A[i].x*e.y-A[i].y*e.x)/det;v=-G.x*(sq(abs(x)/(w*.5),1.10)*.85+sq(abs(y)/(w*.42),1.0)*(shut>.5&&y>0.?.12:.5));}
  float base=v,t=x/w+.5,Y=y-K.w*(2.*t-1.),Pf=E[i].z+x*A[i].z+y*B[i].z-.012*N[i].z,px=.75/E[i].w,tail=U.w/w,u=t>0.&&t<1.?up(t):0.,l=lo(t),r=0.,dg=0.,W;/* the crease that the living eye had beyond its corner is closed */{float cr=smoothstep(.96,1.01,t)*smoothstep(1.55,1.35,t)*smoothstep(.040,.016,abs(Y));if(cr>0.){ivec2 dy=ivec2(0,int(.050*E[i].w));float a1=texelFetch(H,q+dy,0).r,a2=texelFetch(H,q-dy,0).r;if(min(a1,a2)>-8.){h=mix(h,.5*(a1+a2),cr);z.g*=1.-cr;}}}h=mix(h,Pf,open_(Pf-h,t,Y));vec2 p=vec2(x,Y),n0=near(p,1.+tail,true),n1=near(p,1.,false);
  if(shut>.5){/* the lid is down: it comes out of the hollow under the brow over the ball, to one deep curved edge; under that the lower lid is hardly more than the end of the cheek */
   bool below=t<=0.||t>=1.?Y<0.:Y<l;float c=n1.x,s=smoothstep(-.02,.14,n1.y)*smoothstep(1.02,.86,n1.y);
   /* near the nose the skin rises to its root, and there it stays as it is */float e=smoothstep(.0,.50,t)*smoothstep(1.06,.62,t),far=max(0.,max(-t,t-1.)*w),a=smoothstep(-.03,.03,t<=0.||t>=1.?Y:Y>l?1.:-1.);W=mix(smoothstep(.095,.030,c),smoothstep(mix(.125,.235,e),mix(.030,.140,e),c),a)*smoothstep(.090,.0,far)*mix(smoothstep(-.06,.16,t),smoothstep(.0,.36,t),smoothstep(.82,.60,N[i].z));/* the eye that is turned away goes down behind the root of the nose */
   r=below?-.026*s*smoothstep(.034,.004,c)+D.y*s*bell(c-.040,.014):U.y*s*bell(c-.008,.022)-.010*s*bell(c,.005);
   dg=.9*s*(below?bell(c-.004,.012):bell(c,.004));float P=E[i].z+x*A[i].z+y*B[i].z+(base+r)*N[i].z;z.g=mix(z.g,dg,W);h=mix(h+r*s*N[i].z*smoothstep(.09,.0,far),P,W);o=vec4(h);continue;}
  bool in_=t>0.&&t<1.&&Y<=u&&Y>=l,top=!in_&&(t>0.&&t<1.?Y>u:Y>0.||t>1.);float dU=n0.x,dL=n1.x,edge=min(dU,dL);
  /* the small notch beside the nose, where the lids do not quite meet */
  float notch=min(.0085*smoothstep(-.045,.01,t)*smoothstep(.20,.05,t)-abs(Y+.003),w*(t+.045)),k=smoothstep(-px,px,max(in_?edge:-edge,notch));
  float te=1.-smoothstep(.93,1.+tail,n0.y),st=smoothstep(.0,.20,n0.y),wb=U.x*mix(.40,1.,st)*mix(.35,1.,te),s1=smoothstep(.0,.16,n1.y)*smoothstep(1.,.84,n1.y);
  /* how far the eye reaches: whole up to the outer edge of the lids; from there the skin takes over */
  float Yo=Y-(t>1.?ub(t):0.),a=t>0.&&t<1.?(top?1.:0.):smoothstep(-.030,.030,Yo);W=in_?1.:mix(smoothstep(D.w,.006,dL-D.x),smoothstep(.078,.016,dU-wb),a);
  float X=2.*t-1.,g=(Y-(u+l)*.5)/max(.03,(u-l)*.5),ball=-G.y+G.z*(1.-X*X*.8)*(1.-.5*min(1.,g*g))-.30*G.y*smoothstep(.10,-.06,t);
  /* the upper lid: a wall over the ball, a back that is hardly round, and at its outer edge the furrow that parts it from the hollow. The lower one: a rim, then the cheek */
  float b=dU/wb*(t>1.&&Yo<0.?2.2:1.),su=mix(.35,1.,st)*mix(.12,1.,te),f=bell(dU-wb-F.y*.6,F.y)*st*te,ra=U.y*su*(1.-.30*min(1.,b*b))*smoothstep(1.12,.84,b)-F.x*f,rb=D.y*s1*(1.-smoothstep(D.x*.45,D.x*1.7,dL))-.0030*s1*bell(dL-D.x*2.,D.x*.8);dg=.42*f*step(.001,F.x)*a;
  r=mix(mix(rb,ra,t>1.?1.:a),ball,k);
  /* what is cut into the ball */
  if(k>.5&&F.w>0.){vec2 c=vec2(x-F.z,Y-G.w);float m=length(c),ir=F.w,kd=D.z,c2;if(kd>3.5){/* struck by hand: neither quite round nor on one middle, deeper here than there, and one side worn away */float s=U.z+float(i)*2.7,an=atan(c.y,c.x);vec2 c3=c-.0065*vec2(sin(s*5.1),cos(s*3.7));float m3=length(c3),ir1=ir*(1.+.045*sin(an*2.+s*7.)+.03*sin(an*3.+s*4.)),ir2=ir*.52*(1.+.10*sin(s*9.))*(1.+.07*sin(an*2.+s*2.)),d1=.72+.38*sin(an+s*6.),d2=mix(1.,smoothstep(-.9,.1,sin(an+s*11.)),step(.45,fract(s*3.3)));c2=d1*exp(-pow((m-ir1)/.0068,2.))+.9*d2*exp(-pow((m3-ir2)/.0062,2.))+.75*smoothstep(ir*.26,ir*.10,length(c3-.004*vec2(cos(s*8.),sin(s*6.))));r-=.0075*min(c2,1.2);dg=max(dg,.8*min(1.,c2));}else if(kd>.5){r-=.0055*exp(-pow((m-ir)/.0052,2.));if(kd>1.5){float n=length((c-vec2(0,.016))*vec2(1.,1.15))/(ir*.52),peg=length(c-vec2(.012,.036))/(ir*.30),f=smoothstep(1.05,.72,n)*smoothstep(.72,1.1,peg);r-=.036*f;dg=max(dg,f);}}}
  dg=max(dg,k*(.55*smoothstep(.020,.0,dU)+.45*smoothstep(.07,-.03,t)));
  float P=E[i].z+x*A[i].z+y*B[i].z+(base+r)*N[i].z;/* past the corner the lid lies on the temple itself, which turns away there */P=mix(P,h+r*N[i].z,smoothstep(.96,1.+tail*.45,t));h=mix(h,P,W);z.g=mix(z.g,dg,W);if(k>.5&&in_)z.r=2.;o=vec4(h);}}`
function cut(b,L,k,o={}){const X=SI.px,H=X.tmp(b.W,b.Hh,'r32f'),Z=X.tmp(b.W,b.Hh,'rgba16f'),m=L[0].m,op=o.open||1,E=[],A=[],B=[],N=[];for(const q of L){const c=b.see(q.E),s=b.far/(b.far-c[2]),t=v=>b.turn(v);E.push([c[0],c[1],c[2],b.u*s]);A.push([...t(q.ax),0]);B.push([...t(q.up),0]);N.push([...t(q.az),0])}
 const g=o.gaze||[0,0],hu=k.up*m*op,hl=k.lo*m*op;SI.gpu.pass(FS,{to:[H,Z],in:{H:b.H,Z:b.Z},set:{E:E.flat(),A:A.flat(),B:B.flat(),N:N.flat(),K:[k.w*m,hu,hl,((k.slant||0)+(o.slant||0))*m],U:[k.band*m,k.t*m,o.lot||0,(k.tail||0)*m],D:[k.low*m,k.lt*m,o.kind??k.kind??0,(k.run||.08)*m],F:[(k.fold||0)*m,.010*m,g[0]*k.w*m,(k.ir||.066)*m*((o.kind??k.kind)?1:0)],G:[k.bulge*m,k.ball*m,(k.dome||.012)*m,(hu-hl)*.5+g[1]*hu],shut:k.shut?1:0}});X.give(b.H,b.Z);b.H=H;b.Z=Z;return b}
SI.limeEye={cut}
}
