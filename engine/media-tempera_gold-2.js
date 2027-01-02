/* EGG TEMPERA ON PANEL, 3: flesh, and the features as they are painted in it.   (docs/craft/tempera_gold.md;  the brush: -0.js;  hair, cloth and grounds: -1.js)
   Yolk is dry as it leaves the brush.  So a painter mixes his tones beforehand and lays each beside the next, then goes over all of it with nets of strokes .3 mm wide, each net turned a little against the one before, until nobody sees where one tone ends.
   A stroke is hardly lighter or darker than its place; it is greener, pinker or yellower.  That, and no relief and no shine, is what flesh in egg looks like.

     T.flesh(P, rgb, {...})   -> {pots, pink, aim}: bed and nets.  aim: L*a*b* of the flesh at every place, rgba16f
     T.nets(P, {...})         one net of strokes that take their colour from `aim` and lean it towards one of a few pots
     T.fingers                hands
     T.eye, T.brow, T.nose, T.mouth, T.age   (P, pen, F): the last touches on the features, for the schools that model them (the relief below them and the ear: -4.js)
     T.under                  a withheld face: the first coat and the lines a head was laid out by */
{
const X=SI.px,K=SI.kit,{clamp,mix,smooth}=SI,W=SI.walls,T=SI.tempera,{up}=T,{pts,seen,long,beside,cut,blend,jog,lab,CLASS}=W

// ================================================================================================ 1 where light and shade go
/* Not what the lamp of the studio does: the broad turning of the form gives a tone and a half of difference, all else is what a painter knows about a face and puts there: the side of the nose, under nose, lip and jaw a little down into the green, brow, ridge, cheek bone and chin a little up.
   Places are those of the standard head (dm: x from the middle, y up; eyes 7.30, tip of the nose 6.93, mouth 6.61, chin 6.16).  The blush has no edge: strongest before the ear, it runs out towards the mouth. */
const FLESH=CLASS+`uniform sampler2D rest,skin,form,relief;uniform vec3 lamp,pots[6],pink_,lip_;uniform float dark,old,plain,blush_,lift,gain,rim,deep,steps_,near_,green_,prof_,neck_;
vec3 nn(vec4 s){return normalize(s.xyz/max(s.w,.01)+1e-5);}
vec4 at(ivec2 q){vec4 c=texelFetch(who,q,0);if(c.x<.5||c.x>3.5)return vec4(0);vec3 n=nn(texelFetch(skin,q,0)),N=nn(texelFetch(form,q,0)),R=texelFetch(rest,q,0).xyz;vec4 M=c.x==3.?vec4(0):texelFetch(relief,q,0);if(c.x==1.&&R==vec3(0)&&M.a<.3)return vec4(0);/* a place that was hair: what lies round it decides */float d=mix(dot(N,lamp),dot(n,lamp),c.x==3.?.8:near_),x=R.x*dark,ax=abs(R.x),y=R.y;vec2 P=vec2(ax,y),Q=vec2(x,y);
 float t=lift+gain*(d-.62)-rim*pow(1.-clamp(N.z,0.,1.),2.6)*mix(1.,.35,smoothstep(0.,.7,d)),pink=0.;
 if(c.x==1.){float f=smoothstep(.0,.6,R.z);if(plain<.5){float a=0.;
  a-=f*.42*blob(P,vec2(.165,7.41),vec2(.10,.12))+f*.30*blob(P,vec2(.33,7.425),vec2(.19,.055))+f*.20*blob(P,vec2(.32,7.18),vec2(.18,.05));
  a-=f*.50*blob(P,vec2(.0,6.780),vec2(.15,.040))+f*.30*blob(P,vec2(.275,6.60),vec2(.055,.06));
  a-=.46*blob(P,vec2(.54,6.70),vec2(.17,.21))+.34*blob(P,vec2(.60,7.52),vec2(.13,.22));
  a+=f*(.34*blob(Q,vec2(-.008,7.12),vec2(.040,.25))+.42*blob(Q,vec2(-.020,6.950),vec2(.040,.045))+.34*blob(Q,vec2(-.10,7.78),vec2(.40,.22))+.32*blob(P,vec2(.37,7.07),vec2(.18,.085))+.44*blob(Q,vec2(-.02,6.30),vec2(.14,.085))+.20*blob(P,vec2(.115,6.75),vec2(.09,.05)));
  a-=f*old*(.30*blob(P,vec2(.32,7.12),vec2(.14,.035))+.42*blob(vec2(ax-.10*(6.95-y)/.3,y),vec2(.24,6.80),vec2(.05,.16))+.50*blob(P,vec2(.50,6.80),vec2(.13,.20)));
  t+=a*deep;/* the ear has a ground of its own */t=mix(t,lift-.55+.35*(d-.6),M.a);t+=M.r;
  /* the blush: broad, from beside the nose to a hand's breadth before the ear, strongest under the outer corner of the eye */
  float w=atan(ax,R.z+.12);vec2 k=vec2(w-.54,y-6.965);k=vec2(k.x+.40*k.y,k.y-.12*k.x);pink=blush_*(.80*exp(-dot(k/vec2(.33,.21),k/vec2(.33,.21)))+.26*blob(vec2(w,y),vec2(.46,6.82),vec2(.24,.16))+.30*blob(P,vec2(0.,6.93),vec2(.10,.09))+.34*blob(P,vec2(0.,6.28),vec2(.15,.09))+.16*blob(P,vec2(.0,7.62),vec2(.40,.12)))*(1.-M.a)+M.g;}
  t-=neck_*(.30*smoothstep(6.42,6.16,y)*smoothstep(.10,.50,ax)*smoothstep(-.8,.5,-n.y)+.25*smoothstep(6.25,6.0,y));}
 else if(c.x==2.){t=mix(t,lift-.05,.55)-neck_*.42*smoothstep(5.92,6.30,y);pink=.08*blush_;}else{/* a hand is small: its form is told more plainly, knuckles and the ball of the thumb rosier */t+=.16+1.5*(dot(n,lamp)-.68)-.55*pow(1.-clamp(n.z,0.,1.),1.4);pink=blush_*(.24+.30*smoothstep(.75,.45,dot(n,lamp)));}
 vec2 p=(vec2(q)+.5)/ppm;t+=.10*tn(p/9.,61u)+.07*tn(p/3.1,66u);t=clamp(t,0.,4.999);if(steps_>0.)/* flat planes that melt into each other */t=mix(t,min(4.999,floor(t)+smoothstep(.12,.88,fract(t))),steps_);
 int i=int(t);vec3 l=mix(pots[i],pots[min(i+1,5)],fract(t));pink=clamp(pink,0.,1.);l=vec3(l.x-5.5*pink*smoothstep(1.,3.5,t),mix(l.yz,pink_.yz,pink*.90));float g=green_*smoothstep(3.4,2.2,t)*smoothstep(.55,.0,pink);l.yz+=vec2(-6.,1.5)*g;float r=clamp(M.b,0.,1.);l=mix(l,vec3(l.x*.80+lip_.x,lip_.yz*mix(.80,1.,smoothstep(3.6,1.6,t))),r*.92);return vec4(l,1.);}`
/* the bed: each tone in its place, soft where they meet;  it runs on a little under the hair, which is laid over it later */
const BED=CLASS+`uniform sampler2D aim,wide_,parts;layout(location=0)out vec4 o0;
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 E=texelFetch(parts,q,0);float k=smoothstep(.40,.60,E.x+(E.y+E.z)*smoothstep(.95,.995,E.x+E.y+E.z));if(k<=0.)discard;vec2 p=gl_FragCoord.xy/ppm;vec4 c=texelFetch(aim,q,0),w=texelFetch(wide_,q,0);vec3 l=c.a>.5?c.rgb:w.a>.004?w.rgb/w.a:vec3(58.,6.,24.);l+=vec3(.9*tn(p/.36,62u)+.35*tn(p/1.6,63u),.5*tn(p/1.1,64u),.6*tn(p/2.3,65u));o0=vec4(unlab(l)*k,k);}`

const SMALL=CLASS+`uniform sampler2D aim,wide_,parts;uniform vec2 o_;uniform float grain;layout(location=0)out vec4 o0;
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 c=texelFetch(aim,q,0),w=texelFetch(wide_,q,0);if(c.a<.5)discard;vec2 p=gl_FragCoord.xy/ppm+o_;vec3 l=c.rgb,b=w.rgb/max(w.a,.01);float d=length((l-b)*vec3(1.2,.8,.6)),k=.80*smoothstep(1.2,5.,d);
 /* single grains: ochre, a green, a red, a dark one */float z=tn(p/.27,71u),y=tn(p/.31,72u),x=tn(p/.42,73u);l+=grain*vec3(3.4*z+2.2*x,3.0*y,1.5*z-1.8*y);k=max(k,.30*grain*smoothstep(.2,1.5,abs(z)+.6*abs(y)));vec4 E=texelFetch(parts,q,0);k*=smoothstep(.45,.70,E.x)*(1.-smoothstep(.02,.16,E.y+E.z));if(k<.01)discard;o0=vec4(unlab(max(l,vec3(3.,-60.,-60.)))*k,k);}`

// ================================================================================================ 2 the nets
/* nets(P, {to, aim, tints, ...}):  tints [[dL, da, db], ...] up to 8, the pot a stroke leans towards, as steps from the colour of the place;  face: the way (rad), lean: how far it bends with the form;  only: which kinds of place (1 face, 2 body, 3 hand; 0 all);  want: from which L* down (a net that only thickens the shade) */
const NV=()=>K.words+CLASS+`uniform sampler2D aim,nrm_;uniform vec2 S;uniform float pitch,len,half_,gap,face,swing,lean,vary,bow,want,jit;uniform int per,cols,rows,round_,many;uniform vec3 tint[8];
out vec2 sv;flat out vec4 q0;flat out vec4 q1;
void main(){int N=cols*rows,seat=(gl_InstanceID/per)*7919%N,k=gl_InstanceID%per,j=gl_VertexID>>1;ivec2 g=ivec2(seat%cols,seat/cols);uint s=seeded(uint(g.x),uint(g.y),uint(round_)*131u+29u);vec2 P=(vec2(g)+.5+(vec2(rnd(s),rnd(s))-.5))*pitch;float turn=(rnd(s)-.5)*2.*swing;
 uint r=seeded(uint(seat*per+k),uint(round_),211u);vec4 n0=textureLod(nrm_,P*ppm/S,0.);vec3 n=normalize(n0.xyz/max(n0.w,.01)+1e-5);float a=face+turn+lean*clamp(n.x*1.3,-1.,1.)+.10*(rnd(r)-.5);vec2 t=vec2(cos(a),sin(a));
 float L=len*(1.+vary*(rnd(r)*2.-1.));vec2 p=P+vec2(-t.y,t.x)*(float(k)-.5*float(per-1)+.45*(rnd(r)-.5))*gap+t*(rnd(r)-.5)*len*.9;vec4 A=textureLod(aim,p*ppm/S,0.),I=texelFetch(who,clamp(ivec2(p*ppm),ivec2(0),ivec2(S)-1),0);vec3 c=A.rgb/max(A.a,.01);
 bool no=I.x<.5||I.x>3.5||A.a<.5||rnd(r)<smoothstep(want-5.,want+3.,c.x);int i=int(min(float(many)-1.,floor(rnd(r)*float(many))));c+=tint[i]*(.7+.6*rnd(r))+jit*vec3(1.1,.9,.9)*(vec3(rnd(r),rnd(r),rnd(r))*2.-1.);
 p-=t*L*.5;float ds=L/5.,b0=(rnd(r)*2.-1.)*bow/L*.8;for(int e=0;e<j;e++){t=normalize(t+b0*vec2(-t.y,t.x));p+=t*ds;}
 float w=half_*(.85+.3*rnd(r)),sd=float(gl_VertexID&1)*2.-1.,b=w+.8/ppm;p+=vec2(-t.y,t.x)*sd*b;sv=vec2(float(j)*ds,sd*b);q0=vec4(unlab(vec3(clamp(c.x,4.,97.),c.yz)),I.y);q1=vec4(w,L,0.,.7+.6*rnd(r));gl_Position=no?vec4(2,2,2,1):vec4(p*ppm/S*2.-1.,0,1);}`
const NF=()=>K.words+CLASS+`in vec2 sv;flat in vec4 q0;flat in vec4 q1;uniform sampler2D edge_;uniform float cover_;layout(location=0)out vec4 o0;
void main(){float t=clamp(sv.x/q1.y,0.,1.),w=q1.x*(.35+.65*sqrt(clamp(sin(3.1416*pow(t,.85)),0.,1.))),on=box(sv.y,w,1./ppm);if(on<=.004)discard;ivec2 q=ivec2(gl_FragCoord.xy);float I=texelFetch(who,q,0).y;if(abs(I-q0.w)>.5)discard;vec4 E=texelFetch(edge_,q,0);on*=smoothstep(.40,.72,E.x);on=clamp(on*cover_*q1.w*(1.-.3*t),0.,1.);o0=vec4(q0.rgb*on,on);}`
T.nets=(P,{to,aim,tints,face=1.57,lean=0,swing=.05,pitch=4,per=5,gap=.8,len=3,half=.15,a=.4,vary=.35,bow=.12,jit=1.6,want=200,round=1})=>{const cols=Math.ceil(P.mm/pitch),rows=Math.ceil(P.h/P.ppm/pitch),v=NV(),f=NF()
 SI.gpu.draw(v,f,{to,blend:'over',n:12,times:cols*rows*per,in:K.given({aim,nrm_:P.skin,who:P.who,edge_:P.parts},v+f),set:{S:[P.w,P.h],ppm:P.ppm,pitch,len,half_:half,gap,face,swing,lean,vary,bow,want,jit,per,cols,rows,round_:round,many:tints.length,tint:Float32Array.from({length:24},(_,i)=>tints[i/3|0]?.[i%3]??0),cover_:a}});return P}
/* pink, green, yellow, a breath lighter, a breath darker */
const LEAN=[[1,8.5,-1.5],[-2,-8,2],[1,.5,9],[4.6,-1,-3],[-5,3,1]]
/* four to five nets, each at its own angle, as a hand turns the board */
const NETS=side=>[{face:1.57-.42*side,len:3.0,half:.125,gap:.66,pitch:3.6,a:.50},{face:1.57+.10*side,len:2.8,half:.12,gap:.62,pitch:3.4,a:.50},{face:1.57+.52*side,len:2.4,half:.115,gap:.62,pitch:3.3,a:.46},{face:1.57-.14*side,len:2.2,half:.11,gap:.60,pitch:3.2,a:.46},{face:1.57+.85*side,len:1.7,half:.10,gap:.62,pitch:3.3,a:.42}]
/* A withheld face: the panel was left when flesh stood in its first colour, green earth here, brown there: the same for everybody. */
T.EARTH={green:[[34,-1,13],[41,-2,15],[47,-2,17],[52,-2,18],[57,-1,18],[62,0,17]],brown:[[19,6,13],[24,7,16],[29,7,19],[33,7,21],[37,7,22],[42,6,22]],plum:[[24,10,5],[30,11,7],[36,11,10],[42,10,12],[47,9,13],[53,7,13]],clay:[[24,14,15],[29,15,18],[33,15,21],[37,15,23],[41,14,24],[46,12,23]]}
/* skin(P, pots, pink) -> {pots, pink, lip}: the pots of a school are steps of light and shade; what they are steps from is this sitter's own skin, whatever it is.  On dark skin the steps are shorter, and the shade goes into red brown instead of green.
   lip: the colour of the lips, or of the paint on them. */
T.skin=(P,Q,R)=>{const{spec}=P,own=lab(W.hex(spec.skin?.col||'#c9a083')),l=own[0],B=[0,1,2].map(j=>mix(Q[3][j],Q[4][j],.45)),dk=smooth(58,30,l),k=mix(1,.70,dk),c=Math.hypot(B[1],B[2]),pots=Q.map(([L,a,b],i)=>{const d=L-B[0],f=clamp(Math.hypot(a,b)/c,.55,1.25);return[Math.max(4+1.5*i,l+d*k),own[1]*mix(1,f,.5)+(a-B[1])*mix(.75,.15,dk)+(i<3?dk*1.5:0),own[2]*mix(1,f,.5)+(b-B[2])*mix(.6,.15,dk)]}),q=spec.lips?.col&&lab(W.hex(spec.lips.col)),z=P.kid?.7:1,bare=[l*mix(.86,.88,dk),own[1]+mix(13,7,dk)*z,own[2]*mix(.86,.92,dk)+1]
 return{pots,own,pink:[l+(R[0]-B[0])*k,own[1]+(R[1]-B[1])*mix(.9,.38,dk),own[2]+(R[2]-B[2])*mix(.8,.1,dk)],lip:q?blend(bare,q,clamp((spec.lips.amount??.8)*1.15)):bare}}
/* flesh(P, rgb, {pots (dark to light, six), pink, blush, lamp, lift (place in the scale where flesh faces the light), gain, rim, deep, steps, green, nets, lean}) */
T.flesh=(P,rgb,{pots:Q,pink:R,relief={},neck=1,grain=1.3,earth='green',blush=.7,lamp=P.lamp,lift=3.75,gain=2.3,rim=1.1,deep=1,steps=0,green=.5,nets=NETS,tints=LEAN,near=.35})=>{const{spec,S,B,side,girl,kid,old,ppm,mm}=P,{w,h}=B
 if(P.dark){Q=T.EARTH[earth];R=Q[2];blush=0;green=0;tints=tints.map(t=>t.map(v=>v*.45))}
 const{pots,pink,lip}=P.dark?{pots:Q,pink:R,lip:[Q[3][0]*.86,16,18]}:P.skin_=T.skin(P,Q,R),dk=P.dark?0:smooth(58,30,P.skin_.own[0]);if(!P.dark){green*=1-dk;tints=tints.map(t=>t.map(v=>v*(1-.45*dk)));grain*=1-.45*dk}
 P.form??=P.soft('c>.5&&c<3.5?1.:0.',7*P.k)
 const aim=K.map(w,h,FLESH,{mm,in:{who:P.who,rest:P.rest,skin:P.skin,form:P.form,relief:T.relief(P,relief)},set:{lamp,pots:Float32Array.from(pots.flat()),pink_:pink,prof_:smooth(.7,.97,Math.abs(S.head.front[0])),lip_:[lip[0]-.80*pots[4][0],lip[1],lip[2]],neck_:neck,dark:-side*(S.head.right[0]>0?1:-1),old,plain:P.face?0:1,blush_:blush*(1-.5*dk),lift:lift-(P.dark?1.0:0),gain,rim,deep:deep*(kid?.75:1),steps_:steps,near_:near,green_:green}})
 K.pass(BED,{to:rgb,mm,blend:'over',in:{who:P.who,aim,wide_:X.blur(aim,2.2*ppm,{linear:true}),parts:P.parts}})
 nets(side).forEach((q,i)=>T.nets(P,{to:rgb,aim,tints,round:i+1,...q}));
 /* a stroke is three millimetres long: what is smaller than that (the edge of a lip, the opening of an ear) is gone over once more with the point; and the grain of the pigments */K.pass(SMALL,{to:rgb,mm,blend:'over',in:{who:P.who,aim,wide_:X.blur(aim,1.1*ppm,{linear:true}),parts:P.parts},set:{o_:W.at(P.seed,51),grain}});if(P.dark)T.under(P,rgb,pots);return{pots,pink,aim}}

/* a line is darker than the darkest pot of the flesh it goes round, whatever the skin */
T.under_line=(l,pots)=>[Math.max(6,Math.min(l[0],pots[0][0]-2)),l[1],l[2]]
/* under(P, rgb, pots): the face as it stood when the painter left it: green earth (or brown) hatched in two values, and over it the brush drawing by which every head was laid out, the same for everybody: the middle line, the lines for eyes, nose and mouth, on an egg and not on this head. */
T.under=(P,rgb,pots)=>{const{S,w,h,ppm,mm,k,side}=P,g=clamp(k/.5,.6,1.4),c=pots[3],tone=K.map(w,h,CLASS+`uniform sampler2D form;uniform vec3 lamp;vec4 at(ivec2 q){float c=texelFetch(who,q,0).x;if(c<.5||c>2.5)return vec4(0);vec4 s=texelFetch(form,q,0);vec3 n=normalize(s.xyz/max(s.w,.01)+1e-5);vec2 p=vec2(q)/ppm;float t=1.50+3.3*(dot(n,lamp)-.60)-.9*pow(1.-clamp(n.z,0.,1.),2.)+.22*tn(p/7.,68u);return vec4(clamp(t,0.,2.99),0.,0.,.92);}`,{mm,in:{who:P.who,form:P.form},set:{lamp:P.lamp}}),Q=[up(c,-10,-1,0),up(c,-3,-1,1),up(c,4,0,0),up(c,10,0,-1)];
 T.hatch(P,{to:rgb,tone,pots:Q,face:1.57-.5*side,len:6.5*g,half:.19,gap:.78,pitch:5,per:6,a:.50,swing:.05,lean:.25,mixed:.5,round:71});T.hatch(P,{to:rgb,tone,pots:Q,face:1.57+.22*side,len:5*g,half:.17,gap:.82,pitch:4.6,per:5,a:.42,swing:.05,lean:.25,mixed:.5,round:72});
 const id=S.things.find(t=>t?.kind==='skin')?.id,H=S.head;if(!id||!S.chin||!H)return;const pen=T.pen(P,rgb,P.rs(73)),r=pen.r,F=S.F/ppm,up_=H.up,ri=H.right,fr=H.front,m=[S.chin[0]/ppm-.40*F*fr[0]+.50*F*up_[0],S.chin[1]/ppm+.10*F*fr[1]-.50*F*up_[1]],at=(a,b)=>{const X=.37*Math.sin(a)*Math.cos(b),Y=.53*Math.sin(b),Z=.45*Math.cos(a)*Math.cos(b),z=X*ri[2]+Y*up_[2]+Z*fr[2];return z<.02?null:[m[0]+F*(X*ri[0]+Y*up_[0]+Z*fr[0]),m[1]-F*(X*ri[1]+Y*up_[1]+Z*fr[1])]},row=(f,n=22)=>{const L=[];for(let i=0;i<=n;i++){const q=f(i/n);if(q)L.push(q)}return L},ink=[c[0]*.52,9,17],line=(L,a,half=.16)=>{if(L.length>3)for(let i=0;i<2;i++)pen.S(jog(cut(L,.02*i*r(),1-.03*i*r()),r,.10),half*(.9+.3*r()),ink,a*(i?.45:1),{shape:[.2,1,.8,1,.3],dry:.35,on:id})};
 line(row(t=>at(0,mix(-1.35,1.15,t))),.62);for(const[b,a,e]of[[.02,.55,1.35],[-.40,.45,.42],[-.66,.50,.52]])line(row(t=>at(mix(-e,e,t),b)),a);line(row(t=>at(mix(-1.2,1.2,t),.26)),.34,.10);/* the bow of jaw and chin, felt for twice */line(row(t=>at(mix(-1.25,1.25,t),-1.02+.30*Math.abs(t*2-1))),.36,.11);pen.put()}

// ================================================================================================ 3 the features
/* They are built with the same strokes as the flesh round them.  A lid is a band of pink with a thickness, dark only where it lies on the ball; the white is a grey that goes deeper under the lid; an iris is a ring, a tone, a lighter lower half and one small light;
   the wing of a nose is a half tone; the lips are strokes along the lip, and only the parting is a line.
   Points are mm; z enlarges an eye about its own middle: a shop made eyes larger than life, most of all in a profile. */
const at_=(Q,t)=>{const x=clamp(t)*(Q.length-1),i=Math.min(Q.length-2,x|0),f=x-i;return[mix(Q[i][0],Q[i+1][0],f),mix(Q[i][1],Q[i+1][1],f)]},between=(A,B,t,n=9)=>Array.from({length:n},(_,i)=>{const a=at_(A,i/(n-1)),b=at_(B,i/(n-1)),u=typeof t==='function'?t(i/(n-1)):t;return[mix(a[0],b[0],u),mix(a[1],b[1],u)]}),ring=(P,R)=>{const o=[];for(let i=0;i<R.length;i+=2)o.push([R[i]/P.ppm,R[i+1]/P.ppm]);return o}
T.between=between;T.ring=ring
/* a shape filled by short touches side by side, each in the colour of its own place: by(x, y) -> L*a*b* */
T.model=(pen,R,by,a=.8,{ang=0,half=.15,step=half*1.3,seg=1,jit=1.2,...q}={})=>{const n=R.length;if(n<3)return;const r=pen.r,c=Math.cos(ang),s=Math.sin(ang),U=R.map(p=>p[0]*c+p[1]*s),V=R.map(p=>p[1]*c-p[0]*s);let v0=1e9,v1=-1e9;for(const v of V){v0=Math.min(v0,v);v1=Math.max(v1,v)}const m=Math.max(1,Math.round((v1-v0)/step));
 for(let k=0;k<m;k++){const v=v0+(k+.5)*(v1-v0)/m,A=[];for(let i=0;i<n;i++){const j=(i+1)%n;if((V[i]>v)!==(V[j]>v))A.push(U[i]+(U[j]-U[i])*(v-V[i])/(V[j]-V[i]))}A.sort((x,y)=>x-y);for(let i=0;i+1<A.length;i+=2){const l=A[i+1]-A[i];if(l<.04)continue;const d=Math.max(1,Math.round(l/seg)),e=l/d;for(let g=0;g<d;g++){const u0=A[i]+g*e-(g?.18*e:0),u1=A[i]+(g+1)*e+(g<d-1?.18*e:0),um=(u0+u1)/2,x=um*c-v*s,y=um*s+v*c,col=by(x,y);if(!col)continue;pen.S([[u0*c-v*s,u0*s+v*c],[u1*c-v*s,u1*s+v*c]],half*(.9+.2*r()),[col[0]+(r()-.5)*2*jit,col[1]+(r()-.5)*jit,col[2]+(r()-.5)*jit],a*(.85+.2*r()),{shape:[.8,1,.8],dry:.05,...q})}}}}
/* eye(P, pen, e, C, r): C {pots, pink, line, iris, white, z, glint, lash, old, lid} */
T.eye=(P,pen,e,C,r)=>{const{ppm,side}=P,g=clamp(P.k/.5,.6,1.4),far=e.side==='far',on={on:1},U0=pts(P,e.upper,0,1,13),Lo0=e.lower&&pts(P,e.lower,0,1,13),a=U0[0],b=U0[12],pf=!!e.profile,z=C.z*(pf?1.16:1),/* a profile grows backwards from the front of the ball, any other eye about its middle */m=pf?[(a[0]*.8+b[0]*.2),(a[1]+b[1])/2]:[(a[0]+b[0])/2,(a[1]+b[1])/2],Z=q=>[m[0]+(q[0]-m[0])*z,m[1]+(q[1]-m[1])*z],V=Q=>Q.map(Z),U=V(U0),Lo=Lo0&&V(Lo0),below=T.below,wide=long(U),wd=T.along(e.upper.W,1/Math.max(...e.upper.W)),{pots,pink}=C,red=c=>blend(c,pink,.55)
 let Fo=e.fold?V(pts(P,e.fold,0,1,13)):null;if(!Fo||pf)Fo=below(U,t=>-(.35+(pf?1.5:1.25)*Math.sin(3.1416*(.12+.76*t)))*g*(kidOf(P)?.7:1));else/* the band of the lid has a height of its own, broad over the ball, none at the corners */{const h=long([U[6],Fo[6]]),want=clamp(h,1.2*g,2.3*g);Fo=between(U,Fo,t=>want/Math.max(h,.2)*(.45+.55*Math.sin(3.1416*(.1+.8*t))),13)}
 // the hollow round the ball: warm hatching from the fold up towards the brow, thickest at the inner corner;  under the lid a breath of it
 {const n=8;for(let i=0;i<n;i++){const u=i/(n-1);pen.S(jog(below(cut(Fo,pf?.05:.0,.86-.35*u),t=>-(.35+(2.9*u))*g*(.75+.45*Math.sin(3.14*t))),r,.10),.17,blend(red(pots[2]),pots[2],.7*u),.42*(1-.75*u)*(C.hollow??1),{shape:[.6,1,.6,.1],dry:.2,...on})}if(Lo)for(let i=0;i<6;i++){const u=i/5;pen.S(jog(below(cut(Lo,.04+.10*u,.97-.12*u),(.45+2.3*u)*g),r,.08),.15,blend(red(pots[2]),pots[3],.3+.6*u),.34*(1-.7*u),{shape:[.15,1,.9,.1],dry:.2,...on})}}
 // the ball:  grey, not white; the lid throws its shade on it; it turns away at the corners
 const dark=P.S.face.ball?.(e),inv=(x,y)=>[(m[0]+(x-m[0])/z)*ppm,(m[1]+(y-m[1])/z)*ppm];if(e.white){const R=V(ring(P,e.white)),W0=C.white,W1=[W0[0]*.60,W0[1]+4,W0[2]+3],top=(x,y)=>{let d=9;for(const q of U)d=Math.min(d,Math.hypot(q[0]-x,(q[1]-y)*1.1));return d};T.model(pen,R,(x,y)=>{const s=clamp(.95*Math.exp(-top(x,y)/(.95*g))+.35*clamp(Math.abs((x-m[0])/(wide*.5)))**3);return blend(W0,W1,s)},.95,{half:.17,ang:.06,seg:.8,jit:1,...on})}
 if(e.iris?.seen){const I=e.iris,c=Z([I.x/ppm,I.y/ppm]),R0=I.r/ppm*z,R=V(ring(P,I.seen)),C0=C.iris,rim=[C0[0]*.42+3,C0[1]*.8+2,C0[2]*.6+2],lit=[Math.min(66,C0[0]*1.2+3),C0[1]*.9+2,C0[2]*1.1+3],x0=Math.min(...R.map(q=>q[0])),x1=Math.max(...R.map(q=>q[0])),y0=Math.min(...R.map(q=>q[1]));
  T.model(pen,R,(x,y)=>{const u=(x-(x0+x1)/2)/Math.max(.2,(x1-x0)/2),v=(y-c[1])/R0,q=Math.min(1.1,Math.hypot(pf?u:(x-c[0])/R0,v)),low=clamp(.25+.75*v+.25*(x-c[0])/R0*-side);let k=blend(C0,lit,low*smooth(.95,.55,q));k=blend(k,rim,clamp(.95*smooth(.66,.94,q)+.75*Math.exp(-(y-y0)/(.42*g))));return k},.96,{half:.14,ang:1.57,seg:.55,jit:1.4,...on});
  for(const p of I.edge||[])pen.S(V(pts(P,p,0,1,7)),.13,rim,.75,{shape:[.4,1,.4],dry:.1,...on})
  if(e.pupil?.seen){const Q=V(ring(P,e.pupil.seen));T.model(pen,Q,()=>[8,3,4],.96,{half:.15,ang:1.57,seg:2,jit:.5,...on})}
  if(C.glint&&e.K>.4){const G=e.glint?Z([e.glint[0]/ppm,e.glint[1]/ppm]):[c[0]+side*.34*R0,c[1]-.34*R0];pen.dab(G[0],G[1],.34*g,.7,.13*g,[88,0,7],.92,{dry:0,...on})}}
 // the upper lid: a band of flesh, rosy at the lashes, light where it is roundest
 {const n=Math.max(3,Math.round(long([U[6],Fo[6]])/.26));for(let i=0;i<=n;i++){const u=i/n,mid=Math.sin(3.1416*clamp(u*1.05));pen.S(jog(between(U,Fo,.08+.84*u,9),r,.03),.17,blend(blend(red(pots[2]),pots[3],.35+.4*u),up(pots[4],1),.80*mid*(C.lid??1)),.72,{shape:[.25,1,.95,.3],dry:.1,...on})}}
 {/* its fold: red brown, lost towards the nose, never a tube */pen.S(jog(cut(Fo,.05,1),r,.05),.17*g,C.soft,.66,{shape:[.05,.55,1,.75,.08],dry:.15,...on});pen.S(below(cut(Fo,.2,.95),-.32),.17,red(pots[2]),.34,{shape:[.1,1,.6,.1],dry:.3,...on})}
 // where it lies on the ball: the one dark line of a face, thick in the middle
 pen.S(below(U,.30),.22,[34,10,12],.42,{shape:[.1,1,1,.3],dry:.1,...on});pen.S(U,(pf?.27:.30)*(far?.85:1)*g,C.line,.95,{shape:t=>(.30+.85*wd(t))*smooth(-.05,.16,t)*smooth(1.06,.86,t)+.10,dry:.05,...on});if(C.lash)for(const l of(e.lashes||[]))if(r()<C.lash){const Q=V(pts(P,l,0,1,3));pen.S(Q,.065,C.line,.72,{shape:[1,.7,.1],dry:.05})}
 // the lower lid: a wet pale edge and a breath of rose under it, no line round the eye
 if(Lo){pen.S(below(Lo,-.02),.16,blend(pots[4],pink,.45),.72,{shape:[.4,1,1,.35],dry:.1,...on});pen.S(below(cut(Lo,.12,1),.24),.12,blend(C.soft,pink,.45),.62,{shape:[.1,.45,1,.75],dry:.15,...on});if(C.old>.1)for(const d of[1.7,2.4])pen.S(jog(below(cut(Lo,.08,.9),t=>(d+.5*Math.sin(3.14*t)+.5*C.old)*g),r,.06),.16,C.soft,.36*C.old+.08,{shape:[.1,1,.7,.05],dry:.25,...on})}
 if(!pf){const q=U[0],s=Math.sign(U[12][0]-U[0][0]);pen.dab(q[0]+s*.42*g,q[1]+.12*g,.75*g,.1,.18*g,[mix(58,pots[3][0],.6),23,20],.8,{shape:[.5,1,.6],...on})}else if(e.front)pen.S(V(pts(P,e.front,0,1,6)),.12,C.soft,.75,{shape:[.7,1,.7],...on})}
const kidOf=P=>P.kid
/* a brow of single hairs over a warm breath;  thin: as ladies had it */
T.brow=(P,pen,b,C,r,{thin=false,dz=0}={})=>{if(!b.line)return;const k=b.line.K;let s=0;for(const v of k)s+=v;if(s/b.line.n<.08)return;const g=clamp(P.k/.5,.6,1.4),Q=pts(P,b.line,0,1,13).map(q=>[q[0],q[1]-dz*g]),wd=T.along(b.line.W,1/P.ppm),bc=C.brow,on={on:1};if(thin){for(let i=0;i<5;i++)pen.S(jog(beside(Q,(i-2)*.16*g),r,.05),.15,blend(bc,C.pots[2],.35+.3*r()),.40,{shape:[.15,.9,1,.6,.05],dry:.15,...on});return}
 pen.S(Q,1,blend(bc,C.pots[2],.40),.55,{shape:t=>Math.max(.12,wd(t)*.95)*smooth(-.02,.12,t)*smooth(1.02,.8,t)+.04,dry:.2,...on});const H=b.hairs||[];for(const h of H){const q=pts(P,h,0,1,4).map(v=>[v[0],v[1]-dz*g]);pen.S(q,.085+.03*r(),up(bc,-6+16*r()),.78,{shape:[.8,1,.1],dry:.05,...on})}/* and more between them, the way they lie */for(let i=0,n=Math.round(long(Q)*4.5);i<n;i++){const t=.02+.94*r(),h=wd(t),a=at_(Q,t),c=at_(Q,Math.min(1,t+.06)),l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,dx=(c[0]-a[0])/l,dy=(c[1]-a[1])/l,v=(r()*2-1)*h*.85,L=(1.3+1.5*r())*g,rise=mix(.75,-.05,smooth(0,.45,t))-.15*Math.sign(v)*0,nx=dy*(dx>0?1:-1),ny=-dx*(dx>0?1:-1);pen.S([[a[0]-dy*v,a[1]+dx*v],[a[0]-dy*v+(dx+nx*rise*.5)*L*.5,a[1]+dx*v+(dy+ny*rise*.5)*L*.5],[a[0]-dy*v+(dx+nx*rise*.4)*L,a[1]+dx*v+(dy+ny*rise*.4)*L]],.075+.03*r(),up(bc,-5+15*r()),.7,{shape:[.7,1,.1],dry:.05,...on})}}
/* a line that turns back on itself, or bends more than it goes on */
T.folded=Q=>{const n=Q.length-1;let t=0;for(let i=1;i<n;i++){const a=[Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]],b=[Q[i+1][0]-Q[i][0],Q[i+1][1]-Q[i][1]];t=Math.max(t,Math.abs(Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1])))}return t>.95||long(Q)>1.55*Math.hypot(Q[n][0]-Q[0][0],Q[n][1]-Q[0][1])}
/* the nose is modelled already (T.relief);  here the hole of the nostril, dark, with a soft brown rim, a touch in the fold of the wing, and the edge of the ridge where it stands before the far cheek */
T.nose=(P,pen,n,C,r)=>{const{soft}=C,g=clamp(P.k/.5,.6,1.5),on={on:1},turned=P.S?.head?Math.abs(P.S.head.front[0]):0;if(turned<.93)for(const p of[n.bridge,n.other]){if(!p)continue;const Q=pts(P,p,0,1,15),s=seen(p,.55);if(s<.12)continue;for(let i=0;i<2;i++)pen.S(jog(cut(Q,.08+.06*i,.98-.05*i),r,.05),.12,soft,.42*s,{shape:[.05,.7,.6,1,.9,.2],dry:.2,...on})}
 for(const w of n.wings||[]){const Q=pts(P,w,.05,1,11),s=seen(w,.5);if(s<.08)continue;for(let i=0;i<2;i++)pen.S(jog(cut(Q,.30+.12*i,1),r,.05),.13*g,soft,.42*s,{shape:[.05,.7,1,.3],dry:.2,...on})}
 for(const v of n.nostrils||[])if(v.K>.1&&v.line){const Q=pts(P,v.line,0,1,13);if(T.folded(Q))continue;/* seen from the edge it folds back on itself: there is nothing to be seen in it */const w=T.along(v.line.W,1/P.ppm),K_=Math.min(1,v.K*1.5);const deep=T.under_line([24,14,13],C.pots);pen.S(cut(Q,.06,.96),1,blend(soft,T.under_line([26,14,13],C.pots),C.pots[0][0]<24?.8:.35),.60*K_,{shape:t=>Math.max(.12,w(.06+.9*t)*1.45)*Math.sin(3.1416*(.06+.88*t))**.6,dry:.05,...on});pen.S(cut(Q,.16,.88),1,deep,.88*K_,{shape:t=>Math.max(.10,w(.16+.72*t)*.92)*Math.sin(3.1416*(.08+.84*t))**.6,dry:.02,...on})}}
// Paint between the two visible lip edges. The study has already
// clipped the light enamel to what shows, leaving the corners dark.
T.openMouth=(P,pen,m,dark,white,half,on={})=>{
 if(!m.edge||!m.line)return
 const gap=new Float32Array(m.line.P.length+m.edge.P.length)
 gap.set(m.line.P)
 for(let i=0;i<m.edge.P.length;i+=2){
  gap[gap.length-2-i]=m.edge.P[i]
  gap[gap.length-1-i]=m.edge.P[i+1]
 }
 T.fill(P,pen,gap,dark,.98,{half,...on})
 if(m.teeth?.length>5){
  // One pale stroke for the row, cooler and darker just under the lip
  // and at its ends. The teeth do not shine like the gold ground.
  const R=ring(P,m.teeth),x0=Math.min(...R.map(q=>q[0])),x1=Math.max(...R.map(q=>q[0]))
  const shade=up(white,-29,3,1),lip=pts(P,m.line,0,1,55)
  T.fill(P,pen,m.teeth,shade,.96,{half,...on})
  T.model(pen,R,(x,y)=>{
   const u=(2*x-x0-x1)/Math.max(.01,x1-x0)
   let d=99
   for(const p of lip)d=Math.min(d,Math.hypot(x-p[0],y-p[1]))
   return blend(white,shade,clamp(.65*u*u+.88*Math.exp(-d/(half*4))))
  },.94,{half,ang:1.55,jit:2.4,...on})
 }
}
/* the mouth is modelled already;  the parting is a dark thread, pressed in the dip of the upper lip and at the corners, and in the lower lip lie a few light ones */
T.mouth=(P,pen,m,C,r)=>{const q=P.lips_;if(!q||!m?.line)return;const{pink}=C,g=clamp(P.k/.5,.6,1.5),on={on:1},M=q.M.length>17?q.M.slice(q.t0?0:1,q.t0?17:18):q.M,kk=T.along(m.line.K),dk=[27,20,14],fr=q.prof?1:0,sh=t=>q.prof?mix(.35,1,q.t0?t:1-t):(.55+.55*Math.exp(-(((t-q.t0)/.16)**2)))*smooth(-.02,.14,t)*smooth(1.02,.86,t)+.05;
 if(m.edge){
  const lip=P.skin_?.lip||[C.pots[3][0]-6,20,16]
  T.fill(P,pen,m.upper,up(lip,-5),.72,{half:.15*g,...on})
  T.fill(P,pen,m.lower,up(lip,2),.72,{half:.15*g,...on})
  T.openMouth(P,pen,m,[18,12,8],[77,2,10],.12*g,on)
  if(m.low)pen.S(T.below(cut(pts(P,m.low,0,1,20),.29,.62),-.45*g),.17*g,up(lip,13),.50,{shape:[.1,1,.1],dry:.22,...on})
  pen.S(pts(P,m.line,0,1,25),.24*g,dk,.82,{shape:sh,...on})
  return
 }
 pen.S(jog(q.prof?q.M:M,r,.03),.19*g,dk,.90,{shape:sh,dry:.05,...on});pen.S(jog(T.below(q.prof?q.M:M,-.22*g),r,.03),.16*g,[36,26,17],.55,{shape:sh,dry:.15,...on});
 const l_=P.skin_?.lip||[C.pots[3][0]-6,20,16],lit=up(l_,10,-1,0);for(let i=0;i<4;i++){const a=clamp((q.prof?(q.t0?.70:.10):q.t0-.16)+.05*(r()-.5)),b=clamp(a+.24+.08*r());pen.S(T.below(cut(M,a,b),(.40+.09*i)*q.Hl),.12,lit,.40,{shape:[.1,1,.1],dry:.3,...on})}}
/* what the years drew: a soft dark thread and a light one beside it */
T.age=(P,pen,F,C,r)=>{for(const l of F.lines||[]){const Q=pts(P,l,0,1,10),q=Math.max(...l.K);if(q<.10||long(Q)<3)continue;const A=clamp(q*.9,.1,.7),e={shape:[.05,1,.8,.05],press:T.along(l.K,1/q),on:1};for(let i=0;i<3;i++)pen.S(jog(beside(cut(Q,.05*i,1-.06*i),(i-.8)*.34),r,.05),.15,blend(C.pots[2],C.soft,i===1?.55:.15),A*(i===1?.8:.5),{...e,dry:.2});pen.S(beside(Q,.85),.20,C.pots[4],A*.6,{...e,dry:.3})}}
/* last a few threads of white, where the painter wants the eye to go: rows [[x, y] of the standard head, how many, length, angle] */
T.touches=(P,pen,rows,col,r,{half=.12,a=.45,gap=.42}={})=>{const{S,ppm}=P;for(const[x,y,n,len,ang]of rows)for(let i=0;i<n;i++){const p=S.face_(x+.015*(r()-.5),y+.02*(r()-.5)),q=p&&p.seen!==false&&S.px(p.at);if(q)pen.dab(q[0]/ppm+(i-(n-1)/2)*gap,q[1]/ppm+.7*(r()-.5),len*(.7+.6*r()),ang+.2*(r()-.5),half,col,a,{dry:.3,on:1})}}

// ================================================================================================ 4 hands
/* A hand is drawn finger by finger: the shaded side of each in rows that run along it, a green half tone where finger lies by finger, a light on every knuckle and nail, two or three sinews on the back, and last a brown contour that swells and thins.  model 0: line and nails alone (Ethiopia, Egypt) */
T.fingers=(P,pen,r,{pots,pink=[62,26,22],line=[36,15,17],light=pots?.[5]||[80,3,15],w=.17,model=1}={})=>{const H=P.S.hands;if(!H?.list?.length)return;const{ppm,side}=P,g=clamp(P.k/.5,.6,1.3),mm=p=>[p[0]/ppm,p[1]/ppm];
 if(pots&&model>0){/* what the hand throws on the cloth: three to six millimetres, hatched along its lower side */for(const p of P.S.outline.paths){const o=P.S.things[p.of];if(o?.kind!=='hand'||p.n<8)continue;let a=-1,id=0;const end=b=>{if(a>=0&&b-a>7){const Q=pts(P,p,a/(p.n-1),b/(p.n-1),Math.min(24,Math.max(5,(b-a)/9|0))),l=long(Q);if(l>1.5)for(let i=0;i<6;i++){const u=i/5,d=(.15+.85*i)*g,z=beside(cut(Q,.03*i,1-.03*i),t=>-d*Math.sin(3.1416*(.08+.84*t)));pen.S(jog(z,r,.06),.55*g,[14,8,8],.34*(1-.72*u),{shape:[.15,1,1,.15],dry:.12,on:id})}}a=-1};for(let i=0;i<p.n;i++){const z=p.back?.[i]||0,j=Math.max(1,Math.min(p.n-2,i)),dx=p.P[(j+1)*2]-p.P[(j-1)*2],dy=p.P[(j+1)*2+1]-p.P[(j-1)*2+1],q=Math.hypot(dx,dy)||1,/* outwards from the hand: to the left of its line */nx=dy/q,ny=-dx/q,on=P.S.things[z]?.kind==='cloth'&&ny*.85-nx*side*.5>-.05;if(on&&a<0){a=i;id=z}else if(a>=0&&(!on||z!==id)){end(i-1);if(on){a=i;id=z}}}end(p.n-1)}
  for(const s of H.shades||[])for(const o of s.on||[])for(const R of o.rings||[]){const Q=(Array.isArray(R[0])?R.map(mm):ring(P,R));if(Q.length>3&&Q.length<900)T.model(pen,Q,()=>blend(pots[1],pink,.18),.34,{ang:.9,half:.2,seg:3,jit:1.5,on:o.of??1})}
  for(const h of H.list){const on={on:h.of},shade=blend(blend(pots[1],pots[2],.42),pink,.18);for(const f of h.fingers||[]){if(!f||f.K<.12)continue;(f.segs||[]).forEach((s,j)=>{if(s.K<.15)return;const a=mm(s.a),b=mm(s.b),l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1.2)return;const ra=s.ra/ppm,rb=s.rb/ppm,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,d=nx*side*.7-ny*.7>0?-1:1/* away from the lamp */,row=(u,v0,v1)=>[0,.33,.66,1].map(t=>{const q=mix(v0,v1,t),R=mix(ra,rb,q)*u;return[mix(a[0],b[0],q)+nx*R,mix(a[1],b[1],q)+ny*R]});
    for(let i=0;i<6;i++)pen.S(jog(row(d*(.94-.16*i),.02+.08*r(),.98-.10*r()),r,.06),.17*g,blend(shade,pots[3],.13*i),.78-.10*i,{shape:[.25,1,1,.25],dry:.12,...on});for(let i=0;i<3;i++)pen.S(jog(row(-d*(.18+.14*i),.12+.1*r(),.80+.1*r()),r,.05),.13*g,pots[5],.34,{shape:[.1,1,.8,.1],dry:.25,...on});
    /* the knuckle: rosy round it, light on it */if(j<2){const R=rb;for(let i=0;i<3;i++)pen.dab(b[0]-nx*d*R*(.1+.25*i)-R*.1,b[1]-ny*d*R*(.1+.25*i),R*.75,Math.atan2(b[1]-a[1],b[0]-a[0]),.13*g,blend(pots[4],pink,.35),.42,{dry:.2,...on});pen.dab(b[0]-nx*d*R*.35,b[1]-ny*d*R*.35,R*.55,Math.atan2(b[1]-a[1],b[0]-a[0]),.12*g,pots[5],.6,{dry:.1,...on})}});
    for(const p of f.creases||[]){const Q=pts(P,p,0,1,6);if(long(Q)>.6)pen.S(jog(Q,r,.05),.10*g,blend(shade,line,.60),.68,{shape:[.1,1,.1],press:T.along(p.K),dry:.15,...on})}}
   for(const p of h.wedges||[]){const Q=pts(P,p,0,1,8);if(long(Q)<1)continue;for(const e of[-1,1])for(let i=0;i<3;i++)pen.S(jog(beside(Q,e*(.18+.34*i)*g),r,.05),.17*g,blend(pots[1],pots[2],.35*i),.58-.15*i,{shape:[.4,1,.7,.1],dry:.12,...on});if(long(Q)<1.12*Math.hypot(Q[7][0]-Q[0][0],Q[7][1]-Q[0][1]))pen.S(cut(Q,0,.55),.15*g,line,.78,{shape:[.8,1,.6,.05],dry:.05,...on})}
   for(const p of h.back||[]){const Q=pts(P,p,0,1,9);if(long(Q)<4)continue;for(let i=0;i<2;i++)pen.S(jog(beside(Q,(.25+.4*i)*g),r,.08),.18*g,shade,.26,{shape:[.05,1,.8,.05],press:T.along(p.K),dry:.3,...on});pen.S(jog(beside(Q,-.35*g),r,.08),.17*g,pots[5],.30,{shape:[.05,1,.8,.05],press:T.along(p.K),dry:.3,...on})}}}
 const draw=(p,q,c,a)=>{if(p.rank<.3||p.n<3)return;const Q=pts(P,p,0,1,Math.max(7,Math.min(16,p.n/9|0)));if(long(Q)<.8)return;const wm=Math.max(...(p.W||[1]))||1;pen.S(jog(Q,r,.03),q,c,a,{shape:T.along(p.W||[.4,1,.4],1/wm),press:T.along((p.K||[1,1]).map(v=>v>.04?Math.max(v,.6):0)),dry:.1})};
 for(const p of H.paths)if(!pots||model<=0||/contact/.test(p.name||''))draw(p,w*(.7+.5*clamp(p.rank)),line,.8);if(pots&&model>0)for(const p of H.lines||[])draw(p,w*(.65+.6*r()),line,.86);
 for(const h of H.list)for(const f of h.fingers||[]){const n=f?.nail;if(!n?.ring||!(n.K>.12))continue;const R=ring(P,n.ring),on={on:h.of};T.model(pen,R,()=>up(blend(light,pink,.22),-3),.7,{half:.12,ang:1.57,seg:2,jit:.8,...on});const b=W.box(n.ring);pen.dab((b[0]+b[2])/2/ppm-side*-.12,(b[1]+b[3])/2/ppm-.15,.55*g,1.4,.10,[93,1,10],.75,on);for(let i=0;i<R.length;i+=1){const a=R[i],c=R[(i+1)%R.length];if(i<R.length*.75)pen.S([a,c],.055,blend(line,pink,.35),.55,{shape:1,dry:0})}}}
}
