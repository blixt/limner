/* THE CAMERA. A posed sitter goes in, light comes out: what falls on film or a sensor, before either has done anything to it.

     const b = SI.stand(SI.build(spec), spec)
     const X = SI.photo.expose(b, spec, shot, {w: 820, h: 1025})          shot: see photo-lens.js; whatever is missing is a portrait at 85 mm by a window
     X.rgb    rgba16f texture of SI.gpu, row 0 on top, linear light, 1 = a white card in the key light; more than 1 stays. a: how much of the pixel the sitter fills (what stands behind him is in the picture already)
     X.depth  r32f, dm from the lens (what stands behind counts too)      X.mm  how many mm of the face one pixel is
     X.skin   r8, how much of the pixel is skin
     X.white  the colour of the light on that card, beside daylight of 5500 kelvin: a camera that balances for it divides by this, film does not
     X.lens, X.stand  what SI.photo.lens and .stand say       X.seen(p) -> [x, y, z]  where a place of the world is in the picture     X.free()  gives the textures back

   HOW. The sitter is drawn many times over (shot.passes, 64), each time from another point of the open lens, through another point inside the pixel, and in the light of eight other lamps taken from everything that shines, with a
   shadow picture for each of them. All of it is added up in floating point. So the depth of field, the soft edge of a shadow, a hair thinner than a pixel and the smoothness of an edge are not painted on: they are what remains when one
   adds up. The surfaces are those of the studio (scene.js, shade-*.js, skin-base.js); here is what light does on them when a lens looks and nobody paints:
     skin    two glosses after the measure of real skin (reflectance 2.8 in a hundred head on, more where one looks along it), the light that goes in and comes out again further on (Christensen and Burley 2015, distances after Jensen 2001)
     hair    a clear tinted thread with a scaly skin: light thrown back, light through it, light from its far wall (Marschner 2003 in the short form of Karis 2016); light among hairs dies away with the way it went through them, in fair hair slowly
     eyes    the wet front mirrors whatever shines and the room, in the very shape it has, up to where lid and lashes stand before it
     cloth   a dull ground with a fuzz that lights up along the edge      a wall is a real plane behind him, on which his shadow falls */
{
const{add,sub,mul,dot,cross,unit,len,clamp,mix,smooth,linear}=SI,PH=SI.photo??={}
const{HEAD,LOT,matmul,look,VS_MESH,FS_MESH,VS_HAIR,FS_HAIR,FULL}=SI.scene.parts
const swap=(s,...pairs)=>{for(const[a,b]of pairs){if(!s.includes(a))throw Error('photo.js: the studio has changed: '+a.slice(0,80));s=s.replace(a,b)}return s}
// ---------------------------------------------------------------- the surfaces, as a lens sees them
const HASH=`uniform float roll;float chance(vec2 p,float k){/* neighbours lie far apart (Jimenez 2014), so that what is left of it is fine grain and no speckle */return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))+k*.0719)+k*.377+roll*.6180339887);}
`
/* What a face has that no painter wants and every lens finds: blood that lies unevenly under the skin, in the cheeks, the nose, the chin and the ears more than on the brow, in patches of a few millimetres; small lines where the skin
   moves (under the eye, beside it, across the brow, on the lips). R: the place on the standard head, dm. close_: how deep the lines are, how strong the blood, how much sun it has seen, the seed. */
const CLOSE=`uniform vec4 close_;
float vh(ivec3 c){return float(stir_(uvec3(c+8192)).x>>8u)/16777216.;}
float vn(vec3 p){ivec3 i=ivec3(floor(p));vec3 f=p-vec3(i);f=f*f*(3.-2.*f);float a=mix(mix(vh(i),vh(i+ivec3(1,0,0)),f.x),mix(vh(i+ivec3(0,1,0)),vh(i+ivec3(1,1,0)),f.x),f.y),b=mix(mix(vh(i+ivec3(0,0,1)),vh(i+ivec3(1,0,1)),f.x),mix(vh(i+ivec3(0,1,1)),vh(i+ivec3(1,1,1)),f.x),f.y);return mix(a,b,f.z);}
/* a family of fine valleys: t counts them, w how narrow, ends where they break off */
float furrow(float t,float w,float ends){float d=abs(fract(t)-.5);return exp(-d*d/(w*w))*smoothstep(.30,.62,ends);}
void nearBy(vec3 R,vec3 dx,vec3 dy,inout vec3 a,inout float sh,inout float rr,inout vec3 n){
 float head=smoothstep(5.75,6.05,R.y),e=sign(R.x),x=abs(R.x),y=R.y,front=smoothstep(.30,.85,R.z)*head;if(head<=0.)return;vec3 q=R+close_.w*.713;float foot=max(length(dFdx(R)),length(dFdy(R)));vec2 F=vec2(x,y);
 float n1=vn(q*9.),n2=vn(q*24.+3.),n3=vn(q*58.+7.),n4=vn(q*130.+5.),cheek=bell((F-vec2(.46,6.94))/vec2(.23,.20))*front,nose=bell((F-vec2(0,7.0))/vec2(.17,.20))*smoothstep(.9,1.2,R.z)*head,chin=bell((F-vec2(0,6.25))/vec2(.17,.12))*front,ear=smoothstep(.72,.80,x)*smoothstep(8.,7.5,y)*head,lids=bell((F-vec2(.32,7.30))/vec2(.21,.12))*front;
 vec2 l=(F-vec2(0,6.585))/vec2(.24,.085);float lips=exp(-dot(l,l)*dot(l,l))*front;
 float spots=(n1-.5)*.24+(n2-.5)*.30+(n3-.5)*.55+(n4-.5)*.45;
 float B=close_.y*(.045+.15*cheek+.18*nose+.08*chin+.10*ear+.05*lids+(spots+(vn(q*260.+8.)-.5)*.5)*(.17+.25*cheek+.26*nose+.12*chin)*(1.-.6*lips)),M=((vn(q*13.+11.)-.5)*.020+(vn(q*45.+2.)-.5)*.06+(n4-.5)*.05)*(1.-lips)+close_.z*smoothstep(.62,.80,vn(q*75.+9.))*smoothstep(.45,.7,n1)*.22*(cheek+nose+.25*front);
 a*=exp(-(M*dk[3].xyz+B*dk[2].xyz));
 if(foot>.02)return;
 /* lines: h is how high the skin stands, dm */
 float h=0.,k=close_.x*1.5,fade=smoothstep(.02,.006,foot);vec2 E=F-vec2(.315,7.262);float w1=vn(q*vec3(14.,30.,14.))-.5,w2=vn(q*vec3(38.,70.,38.))-.5;
 {/* under the eye: along the lid, falling outward */float at=smoothstep(-.030,-.055,E.y)*smoothstep(-.21,-.10,E.y-.10*E.x)*smoothstep(.25,.12,abs(E.x-.02))*front,t=(E.y+.42*E.x*E.x*-1.+.16*E.x)/.0165+w1*2.2+w2*.8;h-=.00042*k*at*furrow(t,.20,vn(q*vec3(16.,40.,16.)+4.));t=(E.y+.75*E.x)/.021+w1*2.6;h-=.00026*k*at*furrow(t,.18,vn(q*vec3(20.,30.,20.)+8.));}
 {/* beside the eye: from its corner outward */vec2 c=F-vec2(.43,7.268);float g=atan(c.y+.012,c.x),d=length(c),at=smoothstep(.055,.11,d)*smoothstep(.27,.15,d)*smoothstep(1.15,.6,abs(g+.12))*head,t=g*4.6+w1*1.3;h-=.00085*max(0.,k-.35)*at*furrow(t,.13,vn(q*vec3(15.,34.,15.)+6.)+.12);}
 {/* across the brow, hardly to be seen on the young */float at=smoothstep(7.56,7.66,y)*smoothstep(8.1,7.95,y)*smoothstep(.62,.42,x)*front,t=y/.038+w1*1.5+vn(q*vec3(3.,3.,3.))*1.6;h-=.00055*k*at*furrow(t,.13,vn(q*vec3(7.,26.,7.)+2.)+.05);}
 {/* on the lips: from the inside outward, more on the lower one */float t=x/.0155+(vn(q*vec3(22.,9.,22.))-.5)*1.6+(y-6.585)*x*9.;h-=.0011*lips*furrow(t,.19,vn(q*vec3(40.,14.,40.))+.18)*(.6+.4*k);t=x/.0085+w2*1.2;h-=.00045*lips*furrow(t,.22,n3+.1);}
 h*=fade;/* and the skin is nowhere as even as a mould: low mounds of one to three millimetres between the pores, everywhere */h+=((vn(q*34.+6.)-.5)*.0016+(vn(q*78.+1.)-.5)*.00105+(vn(q*165.+3.)-.5)*.00042)*(1.-.7*lips)*(.75+.25*k)*smoothstep(.02,.010,foot)*(1.-.75*lids);
 float bx=dFdx(h),by=-dFdy(h);vec3 r1=cross(dy,n),r2=cross(n,dx);float D=dot(dx,r1);vec3 g=sign(D)*(bx*r1+by*r2);n=normalize(abs(D)*n-g+vec3(1e-14));
 /* oil lies in patches; the wet rim of the lid is seen from beside it, not from above */if(lids>.5)sh=min(sh,.62);sh*=1.-.45*lips;sh*=mix(1.,.55+.9*n3,.8*fade)*(1.+.5*nose+.25*bell((F-vec2(0,7.75))/vec2(.40,.20)));}
`
/* Cloth that has been worn since the morning: folds that hang from the shoulder and are drawn from the armpit over the breast, buckles across the arm where it bends, small creases lying about where nothing pulls. p: where he sits.
   What comes out is how high the cloth stands off, dm: the cloth is really moved by it (VS_BODY), so that an outline shows it too. */
const CRUMPLE=`uint stirc(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
float ch_(ivec3 c){return float(stirc(uint(c.x+4096)*73856093u^uint(c.y+4096)*19349663u^uint(c.z+4096)*83492791u)>>8)/16777216.;}
float cn(vec3 p){ivec3 i=ivec3(floor(p));vec3 f=p-vec3(i);f=f*f*f*(f*(f*6.-15.)+10.);float a=mix(mix(ch_(i),ch_(i+ivec3(1,0,0)),f.x),mix(ch_(i+ivec3(0,1,0)),ch_(i+ivec3(1,1,0)),f.x),f.y),b=mix(mix(ch_(i+ivec3(0,0,1)),ch_(i+ivec3(1,0,1)),f.x),mix(ch_(i+ivec3(0,1,1)),ch_(i+ivec3(1,1,1)),f.x),f.y);return mix(a,b,f.z);}
/* folds that run along v and lie side by side along u: long ones that begin and end somewhere, with a round back that leans over to one side */
float pipes(float u,float v,float k){float n=cn(vec3(u,v*.24,k)),m=cn(vec3(u+.35*n,v*.24,k));return smoothstep(.40,.92,m);}
/* e: his left or right half; both are his, so where they meet they pass into each other */
float drawn(vec3 p,float e,float w){vec2 s=vec2(p.x*e,p.y);float o=e*17.,back=p.z*.5;vec2 d=s-vec2(1.55,4.45);float r=length(d),an=atan(d.y,-d.x),in_=smoothstep(.12,-.25,d.x);
 return .085*in_*smoothstep(.0,.35,r)*smoothstep(2.3,.5,r)*pipes(an*2.6+w*.9+o,r*1.6,3.1+back)+.075*(1.-in_)*pipes(p.y*2.3+s.x*1.5+w*1.2+o,s.x*2.2-p.z*1.2,8.3);}
/* how high the cloth stands off, dm, thick or thin */
float drape(vec3 p){float w=cn(p*vec3(1.1,.8,.8))-.5,h=mix(drawn(p,-1.,w),drawn(p,1.,w),smoothstep(-.35,.35,p.x));
 h+=.080*smoothstep(5.1,3.7,p.y)*pipes(p.x*1.5+w*1.3+(4.4-p.y)*.16*p.x,p.y*1.1+p.z*.4,1.7)+.030*pipes(p.y*1.5+p.x*.55*(p.x>0.?1.:-1.)+w*2.4,p.x*1.4,5.9);
 return h*smoothstep(5.75,5.0,p.y+.25*max(0.,abs(p.x)-.9));}
/* and what only thin cloth shows */
float crinkle(vec3 p){float w=cn(p*1.7)-.5;return(.014*pipes(p.x*2.6+p.y*1.4+w*3.,p.y*3.-p.x*2.,2.2)+.012*pipes(p.y*3.1-p.x*1.2+w*3.,p.x*3.,6.4)+.0045*(cn(p*5.)-.5))*smoothstep(5.75,5.2,p.y+.25*max(0.,abs(p.x)-.9));}
float worn_(float k){return k<3.5||k>7.5?0.:k>4.5&&k<5.5?1.:k<4.5?.35:.6;}
`
/* What is only partly there (gauze, lace, a hair thinner than a pixel) is there in as many of the passes. */
const FS_BODY=swap(FS_MESH,['uniform sampler2D map,bump;','uniform sampler2D map,bump;\n'+HASH],['void greased(',CLOSE+CRUMPLE+'uniform float worn;in vec3 lay_;void greased('],[' vec2 ux=dFdx(U),uy=-dFdy(U);',' if(worn>0.&&worn_(kind)>0.&&lay_.y<5.8){float d_=drape(lay_),h_=(d_+crinkle(lay_)*worn_(kind))*worn,bx=dFdx(h_),by=-dFdy(h_);vec3 r1=cross(dy,n),r2=cross(n,dx);float d=dot(dx,r1);n=normalize(abs(d)*n-sign(d)*(bx*r1+by*r2)+vec3(1e-14));/* down between two folds there is less of the room */a*=1.-.22*worn*smoothstep(.035,.0,d_)*smoothstep(5.7,5.0,lay_.y);}\n vec2 ux=dFdx(U),uy=-dFdy(U);'],['dermis(R,dFdx(R),-dFdy(R),dx,dy,a,sh,rr,n);}','dermis(R,dFdx(R),-dFdy(R),dx,dy,a,sh,rr,n);if(hasMap>.5&&dk[0].y>0.&&dk[0].y<1.5)nearBy(R,dx,dy,a,sh,rr,n);}'],
 [`if(alpha<.995){vec2 fc=vec2(gl_FragCoord.x,tallPx-gl_FragCoord.y);`,`if(alpha<.995&&chance(gl_FragCoord.xy,part)>alpha)discard;if(false){vec2 fc=vec2(gl_FragCoord.x,tallPx-gl_FragCoord.y);`],
 /* the relief of cloth is read as fine as the pixel is */['texture(bump,t,1.3)','texture(bump,t,.4)'])
const VS_BODY=swap(VS_MESH,['void main(){',CRUMPLE+`uniform float worn,kind,serial;uniform uvec4 inner_,laid_,veil_;uniform vec3 eye;uniform vec2 neck_;bool one_(uvec4 b,int i){return i>=0&&i<128&&((b[i>>5]>>uint(i&31))&1u)==1u;}uniform mat4 trunk_;uniform vec3 arm_[6];uniform vec2 wide_;out vec3 lay_;
/* which way is out, for every place round his body: from the spine for the trunk, from the bone for an arm. It is told by the place alone and not by the side a cloth shows, so coat, shirt and button that lie upon each other move together and nothing comes through. */
vec3 bone_(vec3 p,vec3 a,vec3 b){vec3 d=b-a;return p-a-d*clamp(dot(p-a,d)/max(1e-6,dot(d,d)),0.,1.);}
vec3 out_(vec3 p,vec3 q){vec3 t=normalize(trunk_[0].xyz*q.x*.45+trunk_[2].xyz*(q.z+.15));int s=q.x>0.?0:3;vec3 u=bone_(p,arm_[s],arm_[s+1]),l=bone_(p,arm_[s+1],arm_[s+2]);if(dot(l,l)<dot(u,u))u=l;u=normalize(u+vec3(1e-5));float k=smoothstep(wide_.x*.74,wide_.x*1.0,abs(q.x));/* between the arm and the body the two pull against each other: nothing moves there */return normalize(mix(t,u,k)+1e-4)*mix(1.,smoothstep(-.35,.55,dot(t,u)),smoothstep(wide_.x*.5,wide_.x*.8,abs(q.x)));}
void main(){vec3 o_=p-trunk_[3].xyz;lay_=vec3(dot(o_,trunk_[0].xyz)*1.72/wide_.x,p.y*wide_.y,dot(o_,trunk_[2].xyz)-.5);`],/* Light and shade are asked for where the cloth lay before it was moved: the shadow pictures know it there, and what moves in behind them would go black. */['gl_Position=M*vec4(p,1.);','vec3 to_=p;int s_=int(serial+.5)-100;if(worn>0.&&lay_.y<5.8&&(kind<.5||kind>3.5)&&!one_(inner_,s_))to_+=out_(p,vec3(dot(o_,trunk_[0].xyz),p.y,lay_.z))*drape(lay_)*worn;/* what is sewn on, and a veil that falls over the shoulders, are a little nearer to the lens than they lie, straight towards it: nothing moves in the picture, and what is under them stays under them */if(worn>0.){vec3 v_=normalize(eye-to_);if(one_(veil_,s_))to_+=v_*.16*smoothstep(neck_.x,neck_.y,p.y);else if(one_(laid_,s_)){to_+=v_*.05;P+=v_*.05;}}gl_Position=M*vec4(to_,1.);'])
/* Where his trunk and his arms are, as he sits. */
const trunkOf=b=>{const f=b.ctx.fig,J=f.joints||{},C=f.chest||{},R=C.right||[1,0,0],F=C.front||[0,0,1],o=J['spine-1']||[0,4.8,-.2],at=(n,d)=>J[n]||d,S=[1,-1].map(s=>{const k=s>0?'l':'r',a=at(k+'-shoulder',[1.72*s,5.6,-.2]);const e=at(k+'-elbow',add(a,[.25*s,-2.6,0])),w=f.wrists?.[k],wr=Array.isArray(w)?w:add(e,mul(sub(e,a),.9));return[a,e,wr]}),half=Math.abs(dot(sub(S[0][0],S[1][0]),R))/2||1.72;return{trunk_:new Float32Array([...R,0,0,1,0,0,...F,0,o[0],0,o[2],1]),arm:S.flat(2),wide:[half,5.62/((S[0][0][1]+S[1][0][1])/2||5.62)]}}
/* Hairs: `px` is half a pixel at one dm from the lens. thin_: how much finer than the strands of the studio, and more_ how many times as many (photo.js asks for as many as the picture can show). */
const VS_STRAND=swap(VS_HAIR,['half_=max(want,px)','px_=px*max(.5,length(eye-p)),half_=max(want,px_)'],['cover=want/px;','cover=want/px_;'],['uniform vec4 fan,spring,ways;','uniform vec4 fan,spring,ways;uniform float thin_,dye_,loose_;'],['void main(){','float cell_(ivec3 c){return float(stir(uint(c.x+4096)*73856093u^uint(c.y+4096)*19349663u^uint(c.z+4096)*83492791u)>>8)/16777216.;}\nfloat soft_(vec3 p){vec3 f=fract(p);ivec3 i=ivec3(floor(p));f=f*f*(3.-2.*f);float s=0.;for(int k=0;k<8;k++){ivec3 o=ivec3(k&1,(k>>1)&1,k>>2);vec3 w=mix(1.-f,f,vec3(o));s+=cell_(i+o)*w.x*w.y*w.z;}return s-.5;}\nvoid main(){'],/* no head of hair is a smooth shell: whole locks lie higher or lower and cross, and every single hair wanders a little */['vec3 v=normalize(mix(ray,eye-p,persp));','if(loose_>0.){float t_=t*len,g_=smoothstep(.0,.35,t_),h_=float(hid>>6u);vec3 q_=p*vec3(3.1,1.5,3.1)+dice(hid,51u)*.9,a_=vec3(soft_(q_),soft_(q_+17.3),soft_(q_+41.9)),b_=vec3(sin(t_*(5.+7.*dice(id,52u))+dice(id,53u)*6.28),sin(t_*(4.+6.*dice(id,54u))+dice(id,55u)*6.28),sin(t_*(5.+5.*dice(id,56u))+dice(id,57u)*6.28));a_-=T*dot(a_,T);b_-=T*dot(b_,T);p+=(a_*1.5+b_*.34)*loose_*g_;}\n  vec3 v=normalize(mix(ray,eye-p,persp));'],/* some hairs go their own way, further than a painter would let them */['r=R*(1.+3.*dice(id,5u))','r=R*(1.+11.*dice(id,5u)*dice(id,41u))'],['if(kids>1)C.rgb*=1.+(own-.5)*vary;','if(kids>1)C.rgb*=1.+(own-.5)*vary;if(dye_<1.)C.rgb*=dye_;else C.rgb*=exp((dice(id,31u)-.62)*1.35+(dice(hid,33u)-.5)*.55);'],['float want=max(w*fat,swell)','float want=max(w*fat*thin_,swell)'])
const FS_STRAND=swap(FS_HAIR,['void main(){',HASH+'void main(){'],[`if(cover<.98){vec2 w=vec2(abs(dFdx(along)),abs(dFdy(along)));int j=int(w.x>w.y?gl_FragCoord.x:gl_FragCoord.y)+int(own*8.),k=(j&1)*2+((j>>1)&1);if((float(k)+.35+.3*own)*.25>cover)discard;}`,`if(cover<.99&&chance(gl_FragCoord.xy,own*91.7)>cover)discard;`])
// ---------------------------------------------------------------- light
/* Everything that shines, for mirrors: an eye, a wet lip, a spectacle glass. em: place + kind | half axis + hole | half axis + softness | brightness + 0 | bars. */
const MOST=6
const SHINES=`uniform vec4 em[${MOST*5}];uniform int ems;uniform vec3 up_,side_,down_;uniform vec4 from_;
vec3 room(vec3 d){float t=d.y>0.?pow(d.y,.6):sqrt(-d.y);return mix(side_,d.y>0.?up_:down_,t)*(1.+from_.w*dot(d,from_.xyz));}
/* what a mirror at P sees in the direction R; soft: how wide the mirror scatters (tangent) */
vec3 mirrored(vec3 P,vec3 R,float soft){vec3 c=room(R);for(int j=0;j<ems;j++){vec4 A=em[j*5],B=em[j*5+1],D=em[j*5+2],E=em[j*5+3],F=em[j*5+4];float a=length(B.xyz),b=length(D.xyz);vec3 u=B.xyz/a,w=D.xyz/b,n=cross(u,w),v=A.xyz-P;float k=dot(R,n),q=dot(v,n)/(abs(k)<1e-4?1e-4:k);if(q<=0.)continue;vec3 p=R*q-v;float s=soft*q+D.w*.5*min(a,b)+1e-4,x=dot(p,u),y=dot(p,w),m;
  if(A.w<.5){m=smoothstep(a+s,a-s,abs(x))*smoothstep(b+s,b-s,abs(y));if(F.x>1.){float g=abs(fract((x/a*.5+.5)*F.x+.5)-.5)*2.*a/F.x,t=min(.045*a+.3,.12*a);m*=mix(1.,smoothstep(t-s,t+s,g),step(.02,abs(abs(x)-a)/a));}if(F.y>1.){float g=abs(fract((y/b*.5+.5)*F.y+.5)-.5)*2.*b/F.y,t=min(.045*b+.3,.12*b);m*=mix(1.,smoothstep(t-s,t+s,g),step(.02,abs(abs(y)-b)/b));}m*=min(1.,a*b/((a+s*.5)*(b+s*.5)));}
  else{float r=length(vec2(x/a,y/b)),z=s/min(a,b);m=smoothstep(1.+z,1.-z,r)*(A.w>1.5?smoothstep(B.w-z,B.w+z,r):1.)*min(1.,1./((1.+z*.5)*(1.+z*.5)));}
  c+=E.rgb*m;}return c;}
`
/* The wall behind him: a plane, painted plaster or paper. */
const WALL=`uniform vec4 wall;/* its direction and how far along it: dot(P, wall.xyz) = wall.w */uniform vec4 paint;/* colour, kind: 0 none, 1 painted plaster, 2 smooth paper, 3 rough plaster, 4 brick */uniform vec3 ray0,rayX,rayY;uniform sampler2D behind;uniform float seenBack;
float wh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float wn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
/* its colour (rgb) and slope (into n), p in dm along the wall */
vec3 plaster(vec2 p,inout vec3 n,vec3 X,vec3 Y){vec3 c=paint.rgb;if(paint.w<1.5){/* the skin a roller leaves: grains of one to two mm; and the broad unevenness of a filled wall */vec2 q=p*62.,e=vec2(.35,0);float a=wn(q)+.5*wn(q*2.1+7.);vec2 g=vec2(wn(q+e.xy)+.5*wn((q+e.xy)*2.1+7.)-a,wn(q+e.yx)+.5*wn((q+e.yx)*2.1+7.)-a);vec2 b=vec2(wn(p*.9+vec2(.1,0))-wn(p*.9),wn(p*.9+vec2(0,.1))-wn(p*.9));n=normalize(n-X*(g.x*.20+b.x*.10)-Y*(g.y*.20+b.y*.10));c*=1.+.025*(wn(p*.55)-.5)+.015*(a-.75);}
 else if(paint.w<2.5){c*=1.+.012*(wn(p*.3)-.5);}
 else if(paint.w<3.5){vec2 q=p*vec2(16.,20.),e=vec2(.3,0);float a=wn(q)+.6*wn(q*2.3)+.4*wn(q*5.1);vec2 g=vec2(wn(q+e.xy)+.6*wn((q+e.xy)*2.3)+.4*wn((q+e.xy)*5.1)-a,wn(q+e.yx)+.6*wn((q+e.yx)*2.3)+.4*wn((q+e.yx)*5.1)-a);n=normalize(n-X*g.x*.55-Y*g.y*.55);c*=.90+.16*wn(p*1.3)*wn(p*4.1+3.);}
 else{vec2 q=p/vec2(2.35,.77);float r=floor(q.y);q.x+=.5*mod(r,2.);vec2 i=vec2(floor(q.x),r),f=q-i;vec2 m=vec2(.052,.15)*(.8+.4*wn(p*9.));float j=smoothstep(m.x,m.x*.55,min(f.x,1.-f.x)),k=smoothstep(m.y,m.y*.55,min(f.y,1.-f.y)),o=max(j,k),t=wh(i+3.);c=mix(c*mix(vec3(.50,.52,.58),vec3(1.18,1.04,.92),t*t*.6+.4*wh(i+17.))*(.66+.40*wn(p*14.)+.25*wn(p*47.)),vec3(.34,.32,.29)*(.70+.5*wn(p*30.)),o);n=normalize(n-X*(wn(p*22.+.3)-wn(p*22.))*.6-Y*(wn(p*22.+vec2(0,.3))-wn(p*22.))*.6+Y*k*(f.y>.5?-.5:.5)*(1.-o*.5));}
 return max(c,0.);}
`
/* L: four rows for each lamp, a place in the world -> its shadow picture. D: where it is (w 1: near, a place; 0: far off, a direction). C: what it throws on a card at the eyes, w: how near it is there, squared, the other way up. */
const FS_LIGHT=HEAD+`layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;uniform sampler2DShadow sh;uniform sampler2D deep,tRest,tThrow,tThrowN;uniform int lamps,step_;uniform vec4 L[${LOT*4}];uniform vec4 D[${LOT}];uniform vec4 C[${LOT}];uniform vec4 Z[${LOT}];uniform vec3 eye,plan,lensF;uniform vec4 flesh;uniform float thrown_,fuzzy,folded;uniform sampler2D foldH;uniform vec3 c0_,cF_,cR_,cU_;uniform vec4 cK_,behind_;uniform float spread_[${LOT}];
`+FULL+HASH+SHINES+WALL+`
/* the place of o in the shadow picture of lamp i: xy, z as it is kept, w: dm from the lamp's own plane */
vec4 seenBy(int i,vec3 o){vec4 q=vec4(o,1.);float w=dot(L[i*4+3],q);vec3 c=vec3(dot(L[i*4],q),dot(L[i*4+1],q),dot(L[i*4+2],q))/w;return vec4(c,w);}
vec2 sheetAt(int i,vec2 c){return(vec2(float(i%int(plan.x)),float(i/int(plan.x)))+clamp(c,plan.z,1.-plan.z))/plan.xy;}
float falls(int i,vec3 o){vec4 c=seenBy(i,o);if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.)return 1.;return textureLod(sh,vec3(sheetAt(i,c.xy),c.z),0.);}
/* when few lamps have to stand for a wide light (the live view): each pixel looks at another point of the piece of light its lamp stands for. What hides that point is found where a first look meets something */
float loosely(int i,vec3 o,vec3 dir);
/* how many dm of him the light had to go through before it came here */
float within(int i,vec3 o){vec4 c=seenBy(i,o);if(c.x<0.||c.y<0.||c.x>1.||c.y>1.)return 0.;float z=textureLod(deep,sheetAt(i,c.xy),0.).r;if(Z[i].z<.5)return max(0.,(c.z-z)*(Z[i].y-Z[i].x));float n=Z[i].x,f=Z[i].y,a=n*f/(f-c.z*(f-n)),b=n*f/(f-z*(f-n));return max(0.,a-b);}
float loosely(int i,vec3 o,vec3 dir){float s=spread_[i];if(s<=0.)return falls(i,o);float a=6.2832*chance(gl_FragCoord.xy,float(i)*7.3+1.7),r=sqrt(chance(gl_FragCoord.yx,float(i)*5.1+3.9));vec3 u=normalize(cross(dir,abs(dir.y)>.9?vec3(1,0,0):vec3(0,1,0))),k=(u*cos(a)+cross(u,dir)*sin(a))*r*s;float w=max(within(i,o),within(i,o+k*.22));if(w<=.004)return falls(i,o);return falls(i,o+k*min(w,1.6));}
float ggx(float a,float nh,float nl,float nv){float a2=a*a,d=nh*nh*(a2-1.)+1.;/* pi times D times the visible part, over 4 nl nv (Smith, joined) */float V=.5/max(1e-4,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));return a2/(d*d)*V;}
float fres(float f0,float c){float k=1.-c;k*=k*k*k*k;/* fifth power, near enough */return f0+(1.-f0)*k;}
float bell_(float w,float x){return exp(-.5*x*x/(w*w))/(2.5066*w);}
// What is left of the light n hairs deep. What was thrown about only a few times dies away soon, what went on for long comes from all round: deep in fair hair it is never dark.
vec3 deep_(vec3 one,float n){return .68*pow(one,vec3(n))+.32*pow(one,vec3(n*.22));}
/* the quick look was taken through the middle of the lens: a place is looked up where it was seen then */vec3 thrown(vec3 N,vec3 W){float z=W.z;vec3 w_=W-c0_;float f_=dot(w_,cF_);vec2 at_=vec2(dot(w_,cR_),-dot(w_,cU_))/f_*cK_.x+cK_.yz;vec2 p=(at_-.5-float(step_/2))/float(step_);ivec2 a=ivec2(floor(p)),t1=textureSize(tThrow,0);vec2 u=p-vec2(a);vec3 s=vec3(0);float w=1e-5;for(int i=0;i<4;i++){ivec2 t=a+ivec2(i&1,i>>1);if(t.x<0||t.y<0||t.x>=t1.x||t.y>=t1.y)continue;vec4 B=texelFetch(tThrow,t,0);if(B.w<.5)continue;vec4 n=texelFetch(tThrowN,t,0);float k=((i&1)==1?u.x:1.-u.x)*((i>>1)==1?u.y:1.-u.y)+.02;k*=pow(max(0.,dot(n.xyz,N)),3.)*exp(-abs(n.w-z)*6.)+1e-4;s+=B.rgb*k;w+=k;}return s/w;}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 P=place(q);o0=o1=o2=vec4(0);vec3 N,v;vec4 AL,T;int k;float sitter=1.;
 if(P.w<.5){vec3 r=ray0+rayX*gl_FragCoord.x+rayY*gl_FragCoord.y;if(paint.w<.5){o0=vec4(seenBack>0.?texture(behind,behind_.xy+gl_FragCoord.xy/vec2(textureSize(tPos,0))*behind_.zw).rgb:vec3(0),0);o2.a=1e3;return;}
  float t=(wall.w-dot(eye,wall.xyz))/dot(r,wall.xyz);P=vec4(eye+r*t,20.);N=wall.xyz;vec3 X=normalize(cross(vec3(0,1,0),N)),Y=cross(N,X);AL=vec4(plaster(vec2(dot(P.xyz,X),P.y),N,X,Y),.0);T=vec4(0,0,0,.9);k=20;sitter=0.;v=-normalize(r);}
 else{N=facing(q).xyz;AL=cloth(q);T=thread(q);k=int(P.w+.5);v=normalize(eye-P.xyz);}
 vec3 E=vec3(0),S=vec3(0),alb=AL.rgb;if(k==2){float g=dot(alb,vec3(.3,.5,.2));alb=mix(mix(vec3(g),alb,1.05)*1.26/* the colour one would name is the one that is seen, under lid and lashes */,alb*vec3(.86,.84,.82),AL.a);}float shine=AL.a,nv=max(.04,dot(N,v)),depth=dot(P.xyz-eye,lensF),off=k==3?.010:k==20?.02:.007;
 vec3 c=max(alb,vec3(.0012)),sc=sqrt(c);float rough=clamp(T.w,.05,1.),a1=max(.03,rough*rough);
 // hair
 float sv=dot(T.xyz,v),cv=sqrt(max(1e-4,1.-sv*sv)),own=T.w-.5;vec3 vp=v-T.xyz*sv,fn=vp/max(1e-4,length(vp));
 float gloss=mix(.30,1.,smoothstep(.02,.30,shine));float light_=dot(c,vec3(.3,.5,.2)),fair=smoothstep(.12,.42,light_);vec3 dull=max(mix(vec3(light_),c,mix(1.10,.88,fair)),vec3(.0010));/* light that has been from hair to hair is stronger in colour, not greyer; in fair hair white light gets through as well */vec3 pass_=min(mix(sc,vec3(dot(sc,vec3(.33))),mix(.12,.34,fair))*1.05+.02,vec3(.965));/* what one hair lets on */
 for(int i=0;i<lamps;i++){vec3 dir;float at=1.;if(D[i].w>.5){vec3 d=D[i].xyz-P.xyz;float d2=dot(d,d);at=1./(d2*C[i].w);dir=d/sqrt(d2);}else dir=D[i].xyz;vec3 lit=C[i].rgb*at;float nl=dot(N,dir);
  if(k==3&&T.w>=1.){/* the ground under the hair: skin with the roots in it, seen where the hair is parted */vec3 o=P.xyz+N*.045;/* light comes down to it from hair to hair, in a fair head much, in a black one none */vec3 f=max(vec3(falls(i,o)),deep_(pass_,within(i,o)/.030));S+=lit*c*max(0.,mix(nl*.8+.2,nl*.6+.4,shine))*mix(.12+.88*f,.60+.40*f,shine);continue;}
  if(k==3){vec3 o=P.xyz+dir*off;float w=within(i,o),n=w/.030;float sl=dot(T.xyz,dir),cl=sqrt(max(1e-4,1.-sl*sl));vec3 lp=dir-T.xyz*sl;float cp=clamp(dot(lp,vp)/max(1e-4,cl*cv),-1.,1.),ch=sqrt(.5+.5*cp),cd=cos(.5*abs(asin(clamp(sl,-1.,1.))-asin(clamp(sv,-1.,1.)))),x=sl+sv;
    float b=.085+.05*own,vl=dot(v,dir);
    float R=bell_(b,x+.07+own*.10)*.25*ch*fres(.046,sqrt(clamp(.5+.5*vl,0.,1.)));
    float ia=1./(1.19/cd+.36*cd),h=ch*(1.+ia*(.6-.8*cp)),f1=1.-fres(.046,cd*sqrt(clamp(1.-h*h,0.,1.)));vec3 tt=pow(dull,vec3(.5*sqrt(max(0.,1.-h*h*ia*ia))/cd))*bell_(b*.5+.02,x-.035)*f1*f1*exp(-3.65*cp-3.98);
    float f2=1.-fres(.046,cd*.5);vec3 tr=pow(dull,vec3(.8/cd))*bell_(b*1.9,x-.14-own*.22)*f2*f2*(1.-f2)*exp(17.*cp-16.78)*(.5+fract(own*7.3+.5));
    /* what has been from hair to hair many times */float wrap=max(0.,(dot(fn,dir)+1.)*.25);vec3 ms=(dull*.25+.0022)*mix(wrap*2.,cl,.33);/* even black hair throws a little back from its skin */
    float direct=exp(-n);vec3 on=deep_(pass_,n);/* thin veils of light also come round */
    S+=lit*3.14159*cl*((R*.80+tr*1.5)*gloss*direct*vec3(1.)+tt*mix(.25,1.,gloss)*mix(vec3(direct),on,.5))+lit*3.14159*ms*on;continue;}
  vec3 o=P.xyz+N*off*(1.+1.5*(1.-max(0.,nl)));
  if(k==1&&nl<-.10){float w=within(i,P.xyz);vec3 g=exp(-w/vec3(.034,.0135,.0075));E+=lit*g*smoothstep(.10,.5,-nl)*.8;}
  if(nl<=0.&&k!=2)continue;float vis=loosely(i,o,dir);if(vis<=0.&&k!=2)continue;vec3 hv=normalize(v+dir);float nh=max(0.,dot(N,hv)),vh=max(0.,dot(v,hv)),l=max(1e-3,nl);
  if(k==1){float ff=(1.-fres(.028,l))*(1.-fres(.028,nv)*.6);E+=lit*nl*vis*ff;
    float F=fres(.028,vh),a=a1;S+=lit*vis*nl*F*(.35+1.9*shine)*(.74*ggx(min(1.,a*2.3),nh,max(l,.10),max(nv,.22))+.26*ggx(a*.88,nh,max(l,.10),max(nv,.22)));/* at the very edge of a cheek down and wrinkles break the gloss */
    float e=1.-nv;S+=lit*vis*flesh.y*.9*e*e*e*e*(nl+.2);}
  else if(k==2){float d,sp;/* the iris lies deep behind the wet front */eyeLight(T,N,AL,dir,nl,0.,d,sp);E+=lit*d*mix(vis,1.,.25)*mix(.60,.96,smoothstep(.0,.24,T.w));}
  else if(k==20){E+=lit*nl*vis;}
  else if(k==9){vec3 F=c+(1.-c)*pow(1.-vh,5.);S+=lit*vis*nl*F*ggx(a1,nh,l,nv);}
  else{float d=nl;/* fuzz: threads that stand off, seen best along the surface */float s2=1.-nh*nh,ch=(2.+1./.45)*pow(max(0.,s2),.5/.45)*.5,fz=(k==4||k==5||k==12?1.:k==7?3.:.15)*fuzzy;
    S+=lit*vis*nl*(ch/(4.*(l+nv-l*nv))*(.018+.10*sc)*fz+fres(.04,vh)*shine*1.2*ggx(max(a1,.06),nh,l,nv));if(k==7)d*=.35+.9*(1.-nv)*(1.-nv);if(k==6){float t=dot(T.xyz,hv);S+=lit*vis*nl*pow(sqrt(max(0.,1.-t*t)),40.)*(.03+.3*c)*max(.2,shine);}
    /* cloth is a little open: some light goes round and through */E+=lit*vis*d;}
 }
 if(folded>0.&&k>3&&k<9){/* the steep side of a fold sees less of the room */float g=min(1.,texture(foldH,gl_FragCoord.xy/vec2(textureSize(tPos,0))).g);E*=1.-.42*g;}
 if(thrown_>0.&&k!=20){vec3 t=thrown(N,P.xyz)*thrown_;if(k==3)S+=t*sc*.35;else E+=t;}
 if(k==2){/* the wet front: whatever shines, in its own shape */vec3 R=reflect(-v,N);float lid=smoothstep(-.02,.10,T.w-.10*max(0.,R.y)),lash=mix(.45,1.,smoothstep(.02,.16,T.w));S+=mirrored(P.xyz,R,mix(.012,.10,shine))*fres(.025,max(0.,dot(N,v)))*lid*lash*1.7;}
 if(k==9){vec3 R=reflect(-v,N);S+=mirrored(P.xyz,R,a1)*c*.25;}
 if(k==11){vec3 R=reflect(-v,N);o0=vec4(E*alb*.15+S+mirrored(P.xyz,R,.004)*fres(.04,abs(dot(N,v)))*1.6,1.);o2.a=depth;return;}
 if(k==1){o1=vec4(E,1.);o2=vec4(alb,depth);o0=vec4(S,1.);}
 else{o0=vec4(S+(k==3?vec3(0):E*alb),sitter);o2.a=depth;}
}`
/* The folds of the cloth, pressed into it as the studio does (folds.js), but seen from where the lens is. lamp: the way to the key light on the sheet. */
const FOLD_VS=swap(SI.folds.parts.VS,['uniform vec4 cam;uniform vec3 put;uniform vec2 lamp,lean;','uniform mat4 M;uniform vec2 put,lamp;'],[SI.folds.parts.VS.match(/vec2 sheet\(vec3 p\)\{[^}]*\}/)[0],'vec2 sheet(vec3 p){vec4 q=M*vec4(p,1.);return(q.xy/q.w*.5+.5)*put;}'],['vec2 q=sheet(P);gl_Position=vec4(q.x/put.x*2.-1.,q.y/put.y*2.-1.,0,1);','gl_Position=M*vec4(P,1.);gl_Position.z=0.;'])
/* eyeLight of the studio, with nothing of its window left: the shape of the lights is mirrored above */
const EYE=(SI.shade.eyeLight||'void eyeLight(vec4 T,vec4 N,vec4 AL,vec3 dir,float nl,float key,out float d,out float sp){d=max(0.,nl);sp=0.;}').replace('(vec4 T,vec4 N,vec4 AL','(vec4 T,vec3 N,vec4 AL')
const LIGHT=FS_LIGHT.replace('void main(){',EYE+'\nvoid main(){')
/* On an eye the studio keeps in the gloss how much of its window is mirrored; the camera wants to know how rough the wet front is there: hardly at all on the clear part, more on the white. */
const FS_EYES=FS_BODY.replace('float rr=rough,sh=shine;','float rr=rough,sh=shine;if(kind==3.&&hasMap<.5){/* the cap under the hair; the band that is laid along a parting is skin */float even_=step(abs(C.r-C.g)+abs(C.r-C.b),.02),edge_=even_*clamp((1.-C.r)*.5,0.,1.);if(edge_>.002&&chance(gl_FragCoord.xy,3.7)<edge_*1.15-.5*edge_*(1.-edge_)+1.6*(vn(P*vec3(9.,45.,170.))-.5)*edge_*(1.4-edge_))discard;float b_=(1.-even_)*smoothstep(.05,.9,dot(abs(C-1.),vec3(1.)))*(.18+.62*smoothstep(.25,.75,vn(P*vec3(150.,40.,110.)+5.)))/* roots stand in it on both sides and hairs fall over it */;/* what lies under the hair is the skin of his head with the roots in it: dark because little light comes there, and pale where the hair is parted */vec3 g_=mix(scalp_,vec3(dot(scalp_,vec3(.3,.5,.2))),.25)*(.66+.10*vn(P*vec3(30.)+4.)-.20*smoothstep(.55,.80,vn(P*vec3(210.)+9.)));float t_=smoothstep(.34,.66,vn(P*vec3(10.,10.,95.)+2.));/* and the hairs that lie flat on it */a=mix(mix(a*(1.1+.9*t_),g_*.55,.36*(1.-.7*t_)),g_*.64,b_);sh=mix(.22,1.,b_);}').replace('uniform sampler2D map,bump;','uniform vec3 scalp_;uniform sampler2D map,bump;').replace('if(kind==2.&&hasMap<.5)plainEye(P,eyeC,gaze,iris,pupil,a,sh,rr,n,T);','if(kind==2.&&hasMap<.5){plainEye(P,eyeC,gaze,iris,pupil,a,sh,rr,n,T);vec3 d_=P-eyeK[0].xyz;float s_=length(d_-eyeK[1].xyz*dot(d_,eyeK[1].xyz))/eyeK[1].w;sh=smoothstep(.95,1.25,s_);}')
if(FS_EYES===FS_BODY)throw Error('photo.js: the studio has changed: eyes')
// ---------------------------------------------------------------- all passes together
/* The light in the skin wanders before it comes out: every place takes from its neighbours on the skin, red from far, blue from near. Rd is the curve of Christensen and Burley; d its length for each colour, dm. */
const FS_SUM=`uniform sampler2D a0,a1,a2;uniform float n,unit,focusZ,glare;uniform vec3 d;uniform vec4 vig;uniform sampler2D wide;layout(location=0)out vec4 o;layout(location=1)out vec4 oz;layout(location=2)out vec4 os;
vec3 Rd(float r){vec3 x=r/d;return(exp(-x)+exp(-x/3.))/d;}
void main(){ivec2 q=ivec2(gl_FragCoord.xy),top=textureSize(a0,0)-1;vec4 A=texelFetch(a0,q,0)/n,B=texelFetch(a1,q,0)/n,G=texelFetch(a2,q,0)/n;vec3 c=A.rgb;float z=G.a;
 /* where thin hairs cross each other out of focus a lone pixel may have let too much through, or too little: no pixel stands out from all its neighbours but one */
 if(B.a<.5){float l=dot(c,vec3(.3,.5,.2)),m1=0.,m2=0.,n1=1e9,n2=1e9;for(int k=0;k<9;k++){if(k==4)continue;float v=dot(texelFetch(a0,clamp(q+ivec2(k%3-1,k/3-1),ivec2(0),top),0).rgb,vec3(.3,.5,.2))/n;if(v>m1){m2=m1;m1=v;}else m2=max(m2,v);if(v<n1){n2=n1;n1=v;}else n2=min(n2,v);}c*=clamp(l,n2,m2)/max(l,1e-6);}
 if(B.a>.002){vec3 al=G.rgb/B.a,e=B.rgb/B.a;float rm=d.r*3.2,spin=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),k=unit*focusZ/max(1.,z);vec3 s=vec3(0),w=vec3(0);
  if(rm*k>.6){const int N=72;for(int i=0;i<N;i++){float t=(float(i)+.5)/float(N),r=rm*t*t,a=float(i)*2.399963+spin;/* closer together in the middle: r as the square of t, so each stands for a ring of 2 r dr */vec2 p=vec2(cos(a),sin(a))*r*k;ivec2 g=clamp(q+ivec2(floor(p+.5)),ivec2(0),top);vec4 b=texelFetch(a1,g,0)/n;if(b.a<.02)continue;float dz=(texelFetch(a2,g,0).a/n-z);/* another depth: not the same skin */if(b.a<.98||B.a<.98)dz*=.3;vec3 f=Rd(sqrt(r*r+dz*dz))*t;/* Rd is already times r: 2 pi r dr of it is the share */s+=b.rgb/b.a*f*b.a;w+=f*b.a;}
   e=mix(e,s/max(w,vec3(1e-6)),step(1e-6,w));}
  c+=e*al*B.a;}

 vec2 p=(gl_FragCoord.xy/vec2(top+1)*2.-1.)*vig.xy;float r2=dot(p,p),ca=1./(1.+r2);c*=mix(1.,ca*ca,vig.z)*(1.-vig.w*r2*r2/(dot(vig.xy,vig.xy)*dot(vig.xy,vig.xy)));
 o=vec4(max(c,0.),A.a);oz=vec4(z);os=vec4(B.a);}`
/* Out of focus a place is the sum of so many looks as there are passes, each a little beside the others: where they are few and the disc is wide they show as fine steps. Every blurred place takes from its blurred neighbours as far as two looks lie apart. */
const FS_MELT=`uniform sampler2D t,z;uniform float open,D,unit,n;out vec4 o;float disc_(float d){return open*abs(d-D)/max(d,.1)*unit;}
void main(){ivec2 q=ivec2(gl_FragCoord.xy),S=textureSize(t,0)-1;vec4 v=texelFetch(t,q,0);float b=min(disc_(texelFetch(z,q,0).r),70.),r=b*.62/sqrt(n)*1.7;if(r<.7){o=v;return;}vec4 s=v;float w=1.,spin=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<20;i++){float l=sqrt((float(i)+.6)/20.)*r,a=float(i)*2.399963+spin;ivec2 g=clamp(q+ivec2(floor(vec2(cos(a),sin(a))*l+.5)),ivec2(0),S);float k=smoothstep(l*.6,l*1.2,min(disc_(texelFetch(z,g,0).r),70.)*.62/sqrt(n)*1.7+.3);vec4 u=texelFetch(t,g,0);/* a place half covered by hair takes only from such as are covered alike: else his outline would be eaten away to a hard edge */k*=smoothstep(.22,.04,abs(u.a-v.a));s+=u*k;w+=k;}o=s/w;}`
const FS_GLARE=`uniform sampler2D t,w1,w2;uniform float k;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/vec2(textureSize(t,0));vec4 v=texelFetch(t,ivec2(gl_FragCoord.xy),0);o=vec4(mix(v.rgb,.55*texture(w1,u).rgb+.45*texture(w2,u).rgb,k),v.a);}`
const FS_SMALL=`uniform sampler2D t;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/OUT;o=vec4(0);vec2 s=1./vec2(textureSize(t,0));for(int y=0;y<4;y++)for(int x=0;x<4;x++)o+=min(texture(t,u+(vec2(x,y)-1.5)*2.*s),vec4(24.));o/=16.;}`
// ---------------------------------------------------------------- taking the picture
const USUAL={focal:85,f:1.8,sensor:36,focus:'eyes',light:'window',back:'wall',side:-1,passes:64,ev:0,from:[0,0],roll:0,vignette:.6,glare:.012}
/* How long the hairs of a set are, dm. */
const reach=s=>{const P=s.P,K=s.K,n=P.length/4/K,st=Math.max(1,Math.floor(n/60));let a=0,m=0;for(let i=0;i<n;i+=st){for(let k=1;k<K;k++){const o=(i*K+k)*4;a+=Math.hypot(P[o]-P[o-4],P[o+1]-P[o-3],P[o+2]-P[o-2])}m++}return m?a/m:0}
/* Where the eyes of the posed sitter are. */
const eyesOf=PH.eyesOf=b=>{const E=b.ctx.face?.eyes?.map(o=>o.e.c)||b.ctx.fig.eyes.map(e=>e.c);return{both:E,mid:mul(add(E[0],E[1]),.5)}}
/* What a coat covers has been taken away (cloth-under.js), for eyes that stand before him. A lens that stands at one side looks in past the edge of an open coat: down the middle of the front the lower cloth is put back. */
const under=(b,m)=>{if(!m.whole||m.whole.length===m.idx.length)return m;const{trunk_:T,wide}=trunkOf(b),I=m.whole,p=m.p,mid=wide[0]*.62,on=v=>{const x=p[v*3]-T[12],z=p[v*3+2]-T[14];return Math.abs(x*T[0]+z*T[2])<mid&&x*T[8]+z*T[10]>.3},had=new Set(),out=new Uint32Array(I.length);let n=0;for(let i=0;i<m.idx.length;i+=3)had.add(m.idx[i]*4194304+m.idx[i+1]);for(let i=0;i<I.length;i+=3)if(had.has(I[i]*4194304+I[i+1])||on(I[i])&&on(I[i+1])&&on(I[i+2])){out[n++]=I[i];out[n++]=I[i+1];out[n++]=I[i+2]}if(n<=m.idx.length)return m;/* where nothing was left the cloth has lost its normals too */const N=m.n?m.n.slice():new Float32Array(p.length),all=SI.meshNormals({...m,idx:I});for(let i=0;i<N.length;i+=3)if(!(N[i]*N[i]+N[i+1]*N[i+1]+N[i+2]*N[i+2]>.2))for(let k=0;k<3;k++)N[i+k]=all[i+k];return{...m,n:N,idx:out.slice(0,n)}}
/* What is worn under something else lies still while the folds move what is over it: so the lower cloth never comes through the upper one. Which of the first 128 meshes those are, which are small things sewn on, and which are veils: one bit each. */
const layers=(b,L)=>{const o=L.some(m=>/^outer_/.test(m.of||'')&&m.p.length>2400),c=o||L.some(m=>/^chest_/.test(m.of||'')&&m.p.length>2400),bits=f=>{const B=new Uint32Array(4);L.forEach((m,i)=>{if(i<128&&f(m,i))B[i>>5]|=1<<(i&31)});return B},y=b.ctx.fig.joints.neck[1],S=b.ctx.scale||1,tie=L.some(m=>/^neck_/.test(m.of||''))/* the buttons of a shirt stay under it */
 return{inner_:bits((m,i)=>o&&/^chest_/.test(m.of||'')||c&&i===1&&!m.of),laid_:bits(m=>(tie?/^outer_/:/^(outer|chest)_/).test(m.of||'')&&m.p.length<=2400),veil_:bits(veil),neck_:[y+.15*S,y-.45*S]}}
const veil=m=>m.onHead&&/^(wool|linen|silk|velvet)$/.test(m.mat?.kind)&&m.p.length>=900
/* A veil that falls over the shoulders lies on the clothes, not in them, where no light would reach it: down there it stands off by a centimetre. */
const lifted=(b,m)=>{if(!veil(m))return m;const O=b.ctx.fig.joints.neck,p=m.p,S=b.ctx.scale||1;let q=null;for(let i=0;i<p.length;i+=3){const k=.125*S*smooth(O[1]+.15*S,O[1]-.6*S,p[i+1]);if(k<=0)continue;q||=p.slice();const x=p[i]-O[0],z=p[i+2]-O[2]+.1*S,l=Math.hypot(x,z)||1;q[i]+=x/l*k;q[i+1]+=k*.6;q[i+2]+=z/l*k}return q?{...m,p:q}:m}
/* The skin of hair colour that lies on the head under the hair ends in the steps of the triangles of the head. A lens sees that edge where the hair is combed away from it: it thins out over the last two centimetres. */
const thinned=m=>{const I=m.mat?.inside;if(!I?.length||m.mat.kind!=='hair')return m;const c=m.c?m.c.slice():new Float32Array(m.p.length).fill(1);for(let i=0;i<I.length;i++){const k=1-smooth(.035,.30,I[i]);c[i*3]=c[i*3+1]=c[i*3+2]=1-2*k}return{...m,c}}
/* He looks at the lens, both eyes at the same point: from near they turn towards each other. The studio had him look at a painter 24 dm away; the balls are turned by the difference. */
const looking=(b,C,shot)=>{const E=b.ctx.face?.eyes,coat=b.meshes.some(m=>/^outer_/.test(m.of||'')),shown=b.meshes.filter(m=>!(m.mat?.kind==='skin'&&m.mat.sheer&&m.mat.shadow===false)/* the shadow of spectacles, painted on the brow for the studio: here they cast their own */).map(m=>lifted(b,thinned(coat?under(b,m):m)));if(!E||b.ctx.hidden)return shown;const cam=b.ctx.camera,g=shot.look||[0,0],to=add(add(C.pos,C.R,g[0]),C.U,g[1]);return shown.map(m=>{if(m.mat?.kind!=='eye'||!m.mat.eye||m.mat.eye.look.made)return m;const e=m.mat.eye,c=e.c,was=unit(sub([cam.at[0],cam.at[1]+b.ctx.fig.height*.05,cam.dist||24],c)),now=unit(sub(to,c)),d=sub(now,was),big=len(d);if(big<.002)return m;const gaze=unit(add(e.gaze,d,Math.min(1,.42/big))),ax=cross(e.gaze,gaze),s=len(ax);if(s<1e-4)return m;const k=mul(ax,1/s),co=dot(e.gaze,gaze),turn=v=>add(add(mul(v,co),cross(k,v),s),k,dot(k,v)*(1-co)),n=m.p.length/3,p=new Float32Array(n*3),nn=new Float32Array(n*3),col=new Float32Array(m.c),H=b.ctx.fig.head
  for(let i=0;i<n;i++){const v=turn([m.p[i*3]-c[0],m.p[i*3+1]-c[1],m.p[i*3+2]-c[2]]),w=turn([m.n[i*3],m.n[i*3+1],m.n[i*3+2]]);const dy=(dot(v,H.up)-dot([m.p[i*3]-c[0],m.p[i*3+1]-c[1],m.p[i*3+2]-c[2]],H.up))/e.r;for(let j=0;j<3;j++){p[i*3+j]=c[j]+v[j];nn[i*3+j]=w[j]}col[i*3]-=dy;col[i*3+1]+=dy}
  return{...m,p,n:nn,c:col,mat:{...m.mat,gaze,eye:{...e,gaze,up:turn(e.up)}}}})}
/* The picture of the shadows of one lamp: a matrix, how far it reaches, and whether it stands near (then its rays spread). */
const cast=(l,mid,R)=>{const up=Math.abs(l.d[1])>.95?[0,0,1]:[0,1,0];if(l.near&&l.far<26){const d=len(sub(l.p,mid)),f=unit(sub(mid,l.p)),n=Math.max(.6,d-R*1.5),e=d+R*2.4,t=Math.min(3.2,R/Math.sqrt(Math.max(.05,d*d-R*R*.5))),V=look(l.p,f,up),O=new Float32Array([1/t,0,0,0,0,1/t,0,0,0,0,-(e+n)/(e-n),-1,0,0,-2*e*n/(e-n),0]);return{m:matmul(O,V),n,e,near:1}}
 const V=look(add(mid,l.d,12),mul(l.d,-1),up),O=new Float32Array([1/R,0,0,0,0,1/R,0,0,0,0,-2/20,0,0,0,-(22+2)/20,1]);return{m:matmul(O,V),n:2,e:22,near:0}}
/* A lens sees the relief of the skin as it is; the studio, which paints from it, has it gentler. */
const lensed=d=>{const box=new Float32Array(d.box);box[4]*=1.9;box[5]*=1.7;return{...d,box}}
/* A light that hides the face (shroud, silhouette): he stands against it, a lamp behind him at either side and nothing in front. The shade is not a skin colour: head and neck are the same for everybody, without eyes, brows and shine, nothing of the person is measured for the exposure, and hands and body keep their own skin.
   PH.withheld(spec) -> null, or {light(side), spec: what the camera is told, sitter(b): what it sees} */
const SHADE='#80604f',DIM=.2
PH.withheld=spec=>{if(!SI.lightOf(spec).hide)return null;const s={...spec,skin:{...spec.skin,col:SHADE,freckles:0,ruddy:.4}},base=linear(SHADE)
 const sitter=b=>({...b,ctx:Object.assign(Object.create(b.ctx),{spec:s,traits:{...b.ctx.traits,freckles:0,spots:0}}),strands:(b.strands||[]).filter(q=>q.id!==4&&q.id!==5),meshes:b.meshes.map(m=>{const k=m.mat?.kind,eye=k==='eye';if(!eye&&k!=='skin'||m.mat.sheer)return m;const R=m.rest||m.p,n=m.p.length/3,c=new Float32Array(n*3);for(let i=0;i<n;i++){const o=i*3,up=eye?1:smooth(4.2,5.2,R[o+1])*(1-smooth(1.7,2.1,Math.abs(R[o])));for(let j=0;j<3;j++)c[o+j]=mix((m.c?m.c[o+j]:1)*(eye?1:m.mat.col[j]/base[j]),DIM,up)}return{...m,c,mat:eye?{kind:'skin',col:base,shine:.04,rough:.9,id:1}:{...m.mat,col:base,shine:.12}}})})
 return{spec:s,sitter,light:(side=1)=>({em:[{at:[-8*side,8,-14],size:[6,8],kind:'rect',K:5600,amount:.8},{at:[9*side,10,-15],size:[4,8],kind:'rect',K:5600,amount:.35}],dome:{up:[1,1,1],side:[.85,.85,.85],down:[.5,.48,.45],amount:.018,from:[0,.4,-1],lean:.8},key:0})}}
/* The camera has three parts, so that a live view (live-camera.js) can keep each as long as it stays the same:
     stood   where the lens and the lamps stand; only arithmetic. turn {yaw, pitch, about}: he sits on a stool and is turned, the camera, the lamps and the wall stay where they are in the room. All places are said as he sees them.
     seat    he himself as this lens sees him (his eyes meet it), brought onto the card
     camera  the sheets and the passes: glimpse() once, then pass(i, n, lamps, to) as often as one likes, then develop(sum, n) */
const SHEETS=PH.sheets=['rgba32f','rgba16f','rgba16f','rgba16f','rgba32f','rgba32f']
const still=(b,shot,w,h)=>(shot.tall||b.camera.tall)/PH.lens({...shot,dist:1},w/(shot.window?.[2]||1),h/(shot.window?.[3]||1)).tall(1)
PH.stood=(b,spec,given,w,h,turn)=>{const shot={...USUAL,...given};shot.dist??=still(b,shot,w,h);const ctx=b.ctx,light=PH.lightOf(shot.light,shot.side)
 const eyes=eyesOf(b),win=shot.window||[0,0,1,1],fw=w/win[2],fh=h/win[3]/* the whole sheet, of which this may be a part */
 // where he sits on the sheet: air over the hair, the eyes no lower than the middle
 const L0=PH.lens({...shot,focus:undefined},fw,fh),t0=L0.tall(shot.dist),top=(ctx.topY-eyes.mid[1])/t0*1.03,at=shot.at||[.5-clamp((ctx.fig.crown[0]-eyes.mid[0])/t0*fh/fw*.3,-.05,.05),clamp(Math.max(.36,top+.075),.2,.56)]
 const C=PH.stand(shot,eyes.mid,fw,fh,at),R0=PH.rig(light,C,eyes.mid,shot.ev),T=turn&&(turn.yaw||turn.pitch)?turned(turn):null;if(T)T.camera(C);const near=Math.min(...eyes.both.map(c=>dot(sub(c,C.pos),C.F)))-.14,focus=typeof shot.focus==='number'?shot.focus:near,L=PH.lens({...shot,focus},fw,fh)
 const back=PH.backOf?PH.backOf(shot.back,shot):{wall:{}},wallOf=back.wall,free=!!spec.stance/* all of a person, not the bust of one */,mid=free?add(C.pos,C.F,focus+.4):[eyes.mid[0]*.6,eyes.mid[1]-Math.min(1.6,L.tall(focus)*win[3]*.24),eyes.mid[2]-.75]
 // what of him stands in the picture decides how large the shadow pictures are
 const seenR=Math.min(free?13:4.6,Math.max(2.4,.62*L.tall(focus)*Math.max(1,w/h)))
 const near_=Math.max(.6,shot.dist-6),far_=shot.dist+16,k1=L.tall(1)/2/* half the frame at one dm */
 const half=[k1*fw/fh,k1],box=[(win[0]*2-1),(win[0]+win[2])*2-1,1-(win[1]+win[3])*2,1-win[1]*2]/* left right bottom top of the window, -1..1 of the frame */
 let nw=wallOf?wallOf.n?unit(wallOf.n):[Math.sin((wallOf.turn||0)*Math.PI/180),0,Math.cos((wallOf.turn||0)*Math.PI/180)]:[0,0,1];let wd=wallOf?dot(sub(eyes.mid,mul(nw,wallOf.dist??9)),nw):0;const paint=wallOf?[...linear(wallOf.col||'#d8d2c6'),{paint:1,paper:2,plaster:3,brick:4}[wallOf.kind||'paint']||1]:[0,0,0,0]
 /* the lamps are told as they stand in the room, and brought before him one by one */const lamps=(i,n,most)=>{const l=PH.lamps(R0,eyes.mid,i,n,most);return T?l.map(T.lamp):l};if(T){const n=T.back(nw);wd+=dot(T.about,n)-dot(T.about,nw);nw=n}
 const emT=new Float32Array(MOST*20);(T?R0.em.map(T.thing):R0.em).slice(0,MOST).forEach((e,j)=>{emT.set([...e.p,{rect:0,round:1,ring:2}[e.kind]||0,...mul(e.u,e.a),e.hole??.8,...mul(e.w,e.b),e.soft||0,...e.glow,0,...(e.bars||[1,1]),0,0],j*20)})
 return{b,spec,ctx,shot,w,h,light,eyes,win,fw,fh,at,C,near,focus,L,R0,back,wallOf,free,mid,seenR,near_,far_,half,box,nw,wd,paint,emT,lamps,key:T?T.back(R0.key||[0,.6,.6]):R0.key||[0,.6,.6],from:T?T.back(R0.dome.from):R0.dome.from,k0:fh/L.tall(1),turn:T}}
/* What stands in the room, as he sees it who has been turned by yaw and pitch about a point. */
const turned=({yaw=0,pitch=0,about=[0,0,0]})=>{const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch),back=p=>{const y=p[1]*cx+p[2]*sx,z=-p[1]*sx+p[2]*cx;return[p[0]*cy-z*sy,y,p[0]*sy+z*cy]},lie=p=>add(about,back(sub(p,about)))
 return{about,back,lie,camera:C=>{C.pos=lie(C.pos);for(const k of['F','R','U'])C[k]=back(C[k])},lamp:l=>({...l,d:back(l.d),...l.p?{p:lie(l.p)}:{}}),thing:e=>({...e,p:lie(e.p),u:back(e.u),w:back(e.w)})}}
PH.seat=(S,V,opened=()=>{})=>{const{gpu}=S,{b,spec,ctx,C,shot}=V
 const meshes=looking(b,C,shot),inside=layers(b,meshes),strands=(b.strands||[]).concat(SI.dermis.hair(b)),derm=lensed(SI.dermis.of(ctx,{},b));opened();gpu.really(()=>S.set(meshes,strands));SI.shade.skinReady(gpu,derm)
 const folded=spec.folds===0?[]:SI.folds.of(b),folds=folded.length?SI.folds.parts.rows(folded,gpu):null
 const trunk=trunkOf(b),scalp=linear(spec.skin?.col||'#d8a98e'),age=ctx.age??35,close=[mix(.25,1.9,smooth(18,72,age))*(1+.35*(ctx.traits?.wind??.2)),mix(1,.75,derm.dark)*(.58+.62*(spec.skin?.ruddy??.4)),(1-derm.dark)*(.25+.9*(ctx.traits?.freckles??spec.skin?.freckles??0)),((ctx.seed??spec.seed??1)>>>0)%997]
 /* the studio paints brows lighter than they are, for a painter has them soft; fair and grey ones are as light as it says */const brow_=(()=>{const h=spec.brows?.col||spec.hair?.col,g=clamp(spec.brows?.grey??0)*.8,c=h?SI.linear(h):[.03,.02,.015],l=.2126*c[0]+.7152*c[1]+.0722*c[2];return mix(.50,.95,Math.max(g,smooth(.04,.26,l)))})()
 return{b,spec,ctx,meshes,inside,strands,derm,folded,folds,trunk,scalp,close,brow_,away:()=>{if(folds)gpu.free(folds)}}}
PH.camera=(S,V,he,{ss,lots,sheer=1,sheets,seen:seen_,seenAt,wide=0,thrown:last}={})=>{const{gl,gpu}=S,{b,spec,ctx,shot,w,h,eyes,win,fw,fh,C,focus,L,R0,back,wallOf,mid,seenR,near_,far_,half,box,nw,wd,paint,emT,k0,key,from}=V,{meshes,inside,strands,derm,folded,folds,trunk,scalp,close,brow_}=he,step=8;let thrown=last||null
 const G=sheets?.G||SHEETS.map(f=>S.take(w,h,f)),deep=sheets?.deep||S.take(w,h,'d24'),fl=gl.getExtension('EXT_float_blend')?'rgba32f':'rgba16f',sums=()=>[0,1,2].map(()=>S.take(w,h,fl))
 const behind=seen_!==undefined?seen_:wallOf?null:PH.behind?.(back,{C,L,w,h,win,fw,fh,rig:R0,shot,eyes:eyes.mid,S})||null
 const own=S.own,shader=(name,v,f)=>own['photo '+name]??=gpu.program(v,f)
 // how fine the hairs are drawn: as fine as they are where the picture can show it (.075 mm), else no finer than a quarter of a pixel
 const fineHair=clamp(L.mm*.28,.075,.26)/200*sheer/* half, dm */
 const lot=lots||Math.min(LOT,shot.lamps||8),first=16,size=ss||(R0.em.some(e=>e.full/(e.d*e.d)<.01)?2048:1536)
 const clean=to=>{S.frame(to);gl.viewport(0,0,w,h);gl.disable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
 const pass=(i,n,lamps,to,pin)=>{const a=pin?[0,0]:PH.iris(i,n),j=pin?[0,0]:PH.dot(i),eye=add(add(C.pos,C.R,a[0]*L.half),C.U,a[1]*L.half),D=focus
  /* the plane in focus stays where it is while the lens is looked through at another point */
  const ox=j[0]*2/fw,oy=j[1]*2/fh,l=((box[0]+ox)*half[0]*D-a[0]*L.half)/D*near_,r=((box[1]+ox)*half[0]*D-a[0]*L.half)/D*near_,bo=((box[2]+oy)*half[1]*D-a[1]*L.half)/D*near_,t=((box[3]+oy)*half[1]*D-a[1]*L.half)/D*near_
  /* row 0 is the top: the picture is turned over */
  const O=new Float32Array([2*near_/(r-l),0,0,0,0,-2*near_/(t-bo),0,0,(r+l)/(r-l),-(t+bo)/(t-bo),-(far_+near_)/(far_-near_),-1,0,0,-2*far_*near_/(far_-near_),0]),X=C.R,Y=C.U,Z=mul(C.F,-1),V=new Float32Array([X[0],Y[0],Z[0],0,X[1],Y[1],Z[1],0,X[2],Y[2],Z[2],0,-dot(X,eye),-dot(Y,eye),-dot(Z,eye),1]),M=matmul(O,V)
  gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.clearColor(0,0,0,0);S.frame(G,deep);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  const body=shader('body',VS_BODY,FS_EYES);gl.useProgram(body.p);gl.uniform1f(body.u.roll,i);gl.uniform4f(body.u.close_,...close);gl.uniform1f(body.u.worn,shot.worn??1);for(const k of['inner_','laid_','veil_'])gl.uniform4ui(body.u[k],...inside[k]);gl.uniform2f(body.u.neck_,...inside.neck_);gl.uniformMatrix4fv(body.u.trunk_,false,trunk.trunk_);gl.uniform3fv(body.u.arm_,trunk.arm);gl.uniform2f(body.u.wide_,...trunk.wide);gl.uniform3f(body.u.scalp_,...scalp);S.drawMeshes(body,M,eye,h,{derm})
  const hair=shader('hair',VS_STRAND,FS_STRAND);gl.useProgram(hair.p);gl.uniform1f(hair.u.roll,i);strandsOf(hair,M,eye)
  let Nn=G[1],H=null;if(folds){H=S.take(Math.ceil(w/2),Math.ceil(h/2),'rgba16f',{linear:true});Nn=S.take(w,h,'rgba16f');gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);const kx=dot(key,C.R),ky=dot(key,C.U),kl=Math.hypot(kx,ky)||1;gpu.draw(FOLD_VS,SI.folds.parts.FS,{to:H,in:{list:folds,tPos:G[0],tUv:G[5],tNor:G[1]},set:{M,put:[w,h],lamp:[kx/kl,-ky/kl],ss:2},mode:'strip',n:SI.folds.parts.points,times:folded.length,blend:'max',clear:true});gpu.pass(SI.folds.parts.NEW,{to:Nn,in:{H,tNor:G[1],tPos:G[0],tUv:G[5]},set:{e:2/L.unit,ss:2}})}
  light_(lamps,eye,i,{nor:Nn,foldH:H,ray0:add(add(mul(C.F,near_),X,l),Y,t),rayX:mul(X,(r-l)/w),rayY:mul(Y,-(t-bo)/h)},to);if(H)S.give(H,Nn)}
 /* As many hairs as a head has, as fine as they are: the studio draws three thick ones for each leader, a lens would see them as wire. */
 const strandsOf=(q,M,eye)=>{const u=q.u,was=SI.shade.hairUse;SI.shade.hairUse=(gl,u,s,full)=>{const h=s.q.hair||{},id=s.K===6&&(s.q.id===4||s.q.id===5)&&!h.kids?s.q.id:0,k0=Math.max(1,h.kids|0||1);let most=0;if(s.wide_===undefined){const P=s.P;let a=0,n=0;const st=Math.max(4,Math.floor(P.length/4/400)*4);for(let i=3+4;i<P.length;i+=st){a+=P[i];n++}s.wide_=n?a/n:.001}const w=(h.coil||s.wide_)*(k0>1?h.thin??1:1),lies=!!s.q.lies,clipped=s.K===4&&k0===4,body_=(s.q.kind||'hair')==='hair'&&!lies&&!clipped&&!id&&s.N>120,m=body_?clamp(Math.round(w/fineHair),1,Math.floor(48/k0)||1):1,r=was(gl,u,m>1?{...s,q:{...s.q,hair:{...h,kids:k0*m,segs:h.segs||(s.K<10?s.K*2:s.K),fan:(h.fan||[.012,.014,.012,.2]).map((v,i)=>i<3?v*1.6:v),fly:(h.fly??.03)*1.6+.02}}}:s,full);gl.uniform1f(u.thin_,m>1?Math.max(1/m*1.08,fineHair/w):clipped?Math.max(.45,fineHair/w):id===5?1.15:1);/* the studio paints lashes and brows lighter than they are, for a painter has them soft */gl.uniform1f(u.dye_,id===5?.55:id===4?brow_:1);gl.uniform1f(u.loose_,body_&&!h.spring&&!h.coil?Math.min(.05,.028+.004*(s.long_??=reach(s)))*smooth(.05,.9,s.long_):0);return r};try{S.drawHair(q,M,eye,L.tall(1)/fh*.5)}finally{SI.shade.hairUse=was}}
 const light_=(lamps,eye,i,{nor,foldH,...ray},to)=>{const n=lamps.length,cols=n>9?4:Math.ceil(Math.sqrt(n)),rws=Math.ceil(n/cols),A=atlas(cols*size,rws*size),J=PH.r2(i,9),m0=add(add(mid,[1,0,0],(J[0]-.5)*.05),[0,1,0],(J[1]-.5)*.05),row=new Float32Array(LOT*16),Dd=new Float32Array(LOT*4),Cc=new Float32Array(LOT*4),Zz=new Float32Array(LOT*4),Sp=new Float32Array(LOT)
  S.frame([],A);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.viewport(0,0,A.w,A.h);gl.clear(gl.DEPTH_BUFFER_BIT)
  lamps.forEach((l,j)=>{const c=cast(l,m0,seenR);for(let r=0;r<4;r++)for(let k=0;k<4;k++){const v=c.m[k*4+r],w=c.m[k*4+3];row[j*16+r*4+k]=r===3?w:.5*v+(.5-(r===2?c.near?.00002:.00035:0))*w}Dd.set(l.near?[...l.p,1]:[...l.d,0],j*4);Cc.set([...l.c,1/(l.far*l.far)],j*4);Zz.set([c.n,c.e,c.near,0],j*4);if(wide)Sp[j]=(l.wide||0)*wide;gl.viewport(j%cols*size,(j/cols|0)*size,size,size);S.drawShadow(c.m,l.d,seenR/size*.7,3,i*lamps.length+j)})
  S.frame(to);gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE);const q=shader('light',gpu.WHOLE,LIGHT);gl.bindVertexArray(S.empty)
  gl.bindSampler(0,raw());gpu.use(q,{in:{deep:A,tPos:G[0],tNor:nor,foldH:foldH||G[1],tAlb:G[2],tTan:G[3],tRest:G[4],sh:A,tThrow:thrown?.[0]||G[0],tThrowN:thrown?.[1]||G[1],behind:behind||G[1]},set:{L:row,D:Dd,C:Cc,Z:Zz,lamps:n,eye,plan:[cols,rws,.5/size],roll:i,lensF:C.F,flesh:derm.flesh,em:emT,ems:Math.min(MOST,R0.em.length),up_:R0.dome.up,side_:R0.dome.side,down_:R0.dome.down,from_:[...from,R0.dome.lean],wall:[...nw,wd],paint,...ray,seenBack:+!!behind,step_:step,thrown_:thrown?1:0,fuzzy:1,folded:foldH?1:0,behind_:seenAt||[0,0,1,1],spread_:Sp,...(thrown?.from||here)}});gl.drawArrays(gl.TRIANGLES,0,3);gl.bindSampler(0,null);gl.disable(gl.BLEND)}
 const raw=()=>own.photoRaw??=(()=>{const m=gl.createSampler();for(const[k,v]of[['TEXTURE_COMPARE_MODE','NONE'],['TEXTURE_MIN_FILTER','NEAREST'],['TEXTURE_MAG_FILTER','NEAREST'],['TEXTURE_WRAP_S','CLAMP_TO_EDGE'],['TEXTURE_WRAP_T','CLAMP_TO_EDGE']])gl.samplerParameteri(m,gl[k],gl[v]);return m})()
 const atlas=(W,H)=>{let A=own.atlas;if(!A||A.w!==W||A.h!==H){gpu.free(A);A=own.atlas=gpu.tex(W,H,'d24');S.bind(0,A.t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)}return A}
 // First a quick look: what he throws back upon himself, a white collar on the chin. From then on it is part of the light.
 const glimpse=()=>{const E=[0,1,2].map(()=>S.take(w,h,'rgba16f'));clean(E);pass(0,1,V.lamps(0,1,first),E,true);glean(E);S.give(E)}
 /* what a look at him says of the light he throws on himself: E, the three sheets of one pass */const here={c0_:C.pos,cF_:C.F,cR_:C.R,cU_:C.U,cK_:[k0,fw/2-win[0]*fw,fh/2-win[1]*fh,0]},glean=(E,share=1)=>{const flat=S.take(w,h,'rgba16f');gpu.pass(`uniform sampler2D a,b,c;out vec4 o;void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 A=texelFetch(a,q,0),B=texelFetch(b,q,0);o=vec4(A.rgb*.6+B.rgb*texelFetch(c,q,0).rgb,1);}`,{to:flat,in:{a:E[0],b:E[1],c:E[2]}})
  const p=['rgba16f','rgba32f','rgba16f'].map(f=>S.take(16,20,f)),t=[0,1].map(()=>S.take(Math.ceil(w/step),Math.ceil(h/step),'rgba16f')),from={tPos:G[0],tNor:G[1],tAlb:G[2],tTan:G[3]}
  /* the studio's patches throw back light times colour; here the light is coloured already */const P1=S.shader('patch',c=>swap(c,['texelFetch(tE,at[i],0).rgb*cloth(at[i]).rgb','clamp(texelFetch(tE,at[i],0).rgb,vec3(0),vec3(1.5))']))
  gl.bindVertexArray(S.empty);gl.disable(gl.DEPTH_TEST);S.frame(p);gl.viewport(0,0,16,20);gpu.use(P1,{in:{...from,tE:flat},set:{side:L.tall(focus)*win[3]/h*Math.sqrt(w*h/320)}});gl.drawArrays(gl.TRIANGLES,0,3);const on=share<1&&thrown;S.frame(on||t);gl.viewport(0,0,t[0].w,t[0].h);if(on){gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendColor(0,0,0,share);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA)}gpu.use(S.shader('gather'),{in:{...from,b:p[0],p:p[1],n:p[2]},set:{step_:step}});gl.drawArrays(gl.TRIANGLES,0,3);if(on)gl.disable(gl.BLEND);S.give(p,flat,on?t:thrown||[]);if(!on)thrown=Object.assign(t,{from:here})}
 // the skin gives its light back, the lens darkens towards the corners
 const develop=(sum,N)=>{
 const out=S.take(w,h,'rgba16f',{linear:true}),depth=S.take(w,h,'r32f'),skin=S.take(w,h,'r8'),dk=derm.dark,d=[.0115,.0042,.0022].map((v,i)=>v*mix(1,[.62,.7,.8][i],dk))
 gpu.pass(FS_SUM,{to:[out,depth,skin],in:{a0:sum[0],a1:sum[1],a2:sum[2]},set:{n:N,unit:L.unit,focusZ:focus,d,vig:[half[0],half[1],shot.vignette,shot.vignette*.10*clamp(2.8/shot.f,0,1)]}})
 if(L.blur(focus*.9)>2||L.blur(focus*1.2)>2){const m=S.take(w,h,'rgba16f',{linear:true});gpu.pass(FS_MELT,{to:m,in:{t:out,z:depth},set:{open:L.open,D:focus,unit:L.unit,n:N}});copy(gpu,m,out);S.give(m)}
 if(shot.glare>0){const a=S.take(Math.ceil(w/4),Math.ceil(h/4),'rgba16f',{linear:true}),z=S.take(Math.ceil(w/16),Math.ceil(h/16),'rgba16f',{linear:true}),c=S.take(w,h,'rgba16f',{linear:true});for(const[t,f]of[[a,out],[z,a]])gpu.pass(FS_SMALL.replace('OUT',`vec2(${t.w},${t.h})`),{to:t,in:{t:f}});const a1=SI.px.blur(a,.012*h/4/win[3]),z1=SI.px.blur(z,.12*h/16/win[3],{edge:1});gpu.pass(FS_GLARE,{to:c,in:{t:out,w1:a1,w2:z1},set:{k:shot.glare}});copy(gpu,c,out);S.give(a,z,c)}
 return{w,h,rgb:out,depth,skin,mm:L.mm,unit:L.unit,shot,white:R0.white,lens:L,stand:C,light:R0,spec,ctx,passes:N,seen:p=>{const[x,y,z]=PH.seen(C,L,fw,fh,p);return[x-win[0]*fw,y-win[1]*fh,z]},free:()=>S.give(out,depth,skin)}}
 return{pass,glimpse,glean,develop,clean,sums,lot,G,thrown:()=>thrown,close:()=>{S.give(thrown||[]);if(!sheets)S.give(G,deep);if(behind&&seen_===undefined)S.give(behind)}}}
PH.expose=(b,spec,given={},{w=820,h=1025,ss}={})=>{const S=SI.scene.own(),{gl}=S;SI.scene.warm();const V=PH.stood(b,spec,given,w,h),he=PH.seat(S,V,()=>SI.scene.leave()),K=PH.camera(S,V,he,{ss}),N=Math.max(1,Math.round(V.shot.passes*(SI.thrift?.4:1))),sum=K.sums();K.clean(sum);K.glimpse()
 const every=Math.max(1,Math.round(N/16));for(let i=0;i<N;i++){K.pass(i,N,V.lamps(i,N,K.lot),sum);if(i%every===every-1){gl.flush();SI.tell((i+1)/N*.95)}}
 he.away();K.close();const X=K.develop(sum,N);S.give(sum);gl.flush();SI.tell(.97);return X}
const copy=(gpu,a,b)=>gpu.pass('uniform sampler2D t;out vec4 o;void main(){o=texelFetch(t,ivec2(gl_FragCoord.xy),0);}',{to:b,in:{t:a}})
/* X just as light, for looking at while one works: a plain curve and nothing else. */
PH.plain=(X,gain=1)=>{const g=SI.gpu,t=g.tex(X.w,X.h,'rgba8');g.pass('uniform sampler2D t;uniform vec3 k;out vec4 o;void main(){vec3 c=texelFetch(t,ivec2(gl_FragCoord.xy),0).rgb*k;c=mix(12.92*max(c,0.),1.055*pow(max(c,.0031308),vec3(1./2.4))-.055,step(.0031308,c));o=vec4(c,1);}',{to:t,in:{t:X.rgb},set:{k:X.white.map(v=>gain/v)}});const c=g.canvas(t);g.free(t);return c}
}
