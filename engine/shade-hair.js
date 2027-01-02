/* Hair on the graphics processor: how a strand is laid out, and how it answers light. GLSL that scene.js puts into the studio's shaders; everything about hair is here, scene.js only calls it.

   hairVertex    the whole vertex shader of hair (after the version line). One strand of the arrays (P, K points) is drawn as a ribbon that always faces the viewer. When the maker asks for it the strand is only
                 the leader of a small tuft: `kids` fine hairs follow it, each a little to the side, a little shorter, crossing now and then, or wound round it like a spring. They cost the processor nothing.
   hairUse(gl, u, s, full) -> [vertices, instances]    sets the uniforms for one set of strands s {K, N, q: mat} and says how much to draw. full false: for the shadow pictures, where the leader alone,
                 as wide as its tuft, does the work.
   hairSurface   what one hair writes into the studio's buffers. A hair thinner than a pixel covers only part of it: tips and the first hairs of a hairline fade instead of ending in a stump.
   hairLight     what one small lamp adds: d (light taken up), sp (light thrown back), tint (the colour of what is thrown back).

   What a maker may say in mat.hair (all optional):
     kids 1..64      fine hairs for every strand of the arrays          segs   points drawn along a hair (K); more than K makes a rounder curve
     fan [r, m, e, short]   how far the hairs spread round their leader, dm: at the root, in the middle, at the end; short 0..1: how much shorter some are
     spring [radius, rise, loose, from]   hairs wound round the leader: radius dm, rise dm per turn, loose 0..1 (hairs of one curl out of step), from 0..1: where along the hair the curl begins
     coil dm         the strand's own widths are the radius of its curl along the way, every hair is coil dm wide (half); spring [1, rise per turn in radii, loose, from]
     thin            width of a kid against its strand (1)              deep 0..1  how flat the tuft is (.6; 1 round)
     fly 0..1        share of hairs that go their own way (.03)         wander dm  slow bends of every single hair (0)
     vary            how much single hairs differ in lightness (.18)    swell dm   half width of the leader in the shadow pictures (what the tuft covers)
     grey [r,g,b,k]  linear colour of white hairs and 1 / lightness of the rest: written by SI.ink

   Colours: col holds N x 4 numbers, rgb linear and shine 0..1; or, packed by SI.ink (hair.js), three colours for each strand (root, middle, tip: 8 bits each, cube roots, in r, g and b) and in a
   the shine (6 bits), the share of white hairs (4), where the root colour ends (7) and where the tip colour begins (7).

   Light: a hair is a clear, tinted thread with a scaly skin. Light meets it three ways, and a head of hair shows all three:
     on the skin        a white-ish gloss. The scales lean, so it lies a little nearer the tips than a smooth thread would have it;
     through and back   light that went in, met the far wall and came out again has the colour of the hair; it lies nearer the roots, is broader, and breaks up from hair to hair;
     straight through   from behind, thin hair glows in its own colour (only the outermost hairs: the shadow pictures keep the rest dark).
   What is left wanders from hair to hair and comes out soft. Every hair leans a little differently, so the gloss is a band of threads and never a plastic stripe. */
{
const {clamp,mix,smooth,normal,linear}=SI
SI.shade??={}
SI.shade.hairVertex=`uniform sampler2D pts,cols,refs;uniform int K,kids,segs,perShift_,perMask_;uniform mat4 M;uniform vec3 eye,ray;uniform vec4 grey;uniform float persp,fat,px,swell,vary,coil,invKids_;uniform vec4 fan,spring,ways;
out vec3 P;out vec3 T;out vec3 S;out vec4 C;out float along;out float side;out float cover;out float own;
uint stir(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
float dice(uint s,uint k){return float(stir(s*0x9E3779B9u+k*0x85EBCA6Bu+0x51ED27u)>>8)/16777216.;}
vec3 three(float v){uint u=uint(v);vec3 q=vec3(u>>16u,(u>>8u)&255u,u&255u)*(1./255.);return q*q*q;}
float mid_(float v){float q=float((uint(v)>>8u)&255u)*(1./255.);return q*q*q;}
void main(){
  int hair=int(float(gl_InstanceID)*invKids_);if((hair+1)*kids<=gl_InstanceID)hair++;else if(hair*kids>gl_InstanceID)hair--;int kid=gl_InstanceID-hair*kids;ivec2 at=ivec2((hair&perMask_)*K,hair>>perShift_),ci=ivec2(hair&1023,hair>>10);uint hid=uint(hair)*64u,id=hid+uint(kid);side=float(gl_VertexID&1)*2.-1.;
  float t=float(gl_VertexID>>1)/float(segs-1),len=kid==0||fan.w<=0.?1.:1.-fan.w*pow(dice(id,1u),1.5),f=t*len*float(K-1);int i=min(int(f),K-2);float u=f-float(i);along=t;
  vec4 b=texelFetch(pts,at+ivec2(i,0),0),c=texelFetch(pts,at+ivec2(i+1,0),0);vec3 a=i>0?texelFetch(pts,at+ivec2(i-1,0),0).xyz:b.xyz*2.-c.xyz,e=i<K-2?texelFetch(pts,at+ivec2(i+2,0),0).xyz:c.xyz*2.-b.xyz;
  vec3 m1=(c.xyz-a)*.5,m2=(e-b.xyz)*.5;float u2=u*u,u3=u2*u;vec3 p=b.xyz*(2.*u3-3.*u2+1.)+m1*(u3-2.*u2+u)+c.xyz*(3.*u2-2.*u3)+m2*(u3-u2);
  vec3 dp=b.xyz*(6.*u2-6.*u)+m1*(3.*u2-4.*u+1.)+c.xyz*(6.*u-6.*u2)+m2*(3.*u2-2.*u);T=normalize(dp+vec3(1e-7));float w=mix(b.w,c.w,u),wound=0.,turned=0.;
  if(coil>0.){/* the width tells how wide the curl is; how often it turns follows from that */wound=w;turned=texelFetch(pts,at+ivec2(K/2,0),0).w*spring.y;w=coil*(.75+.5*dice(id,21u))*(1.-.6*smoothstep(.75,1.,t));}
  else if(kid>0&&len<1.){/* the ends of the leader's own taper belong to the leader; a shorter hair thins out at its own end */float tf=t*float(K-1);int j=min(int(tf),K-2);w=mix(texelFetch(pts,at+ivec2(j,0),0).w,texelFetch(pts,at+ivec2(j+1,0),0).w,tf-float(j));}
  if(kid>0||spring.x>0.){
    vec4 rf=texelFetch(refs,ci,0);float L=rf.w;vec3 ref=rf.xyz,A=normalize(ref-T*dot(ref,T)+vec3(1e-7)),B=cross(T,A);
    float tl=t*len;
    if(kid>0){float R=mix(mix(fan.x,fan.y,smoothstep(0.,.35,tl)),fan.z,smoothstep(.45,1.,tl)),g=dice(id,2u)*6.2832,r=sqrt(dice(id,3u))*R;w*=ways.x;
      if(dice(id,4u)<ways.y){r=R*(1.+3.*dice(id,5u))*(.3+tl*1.4);w*=.7;}
      p+=A*(cos(g)*r)+B*(sin(g)*r*ways.w);
      if(ways.z>0.){float h1=dice(id,6u)*6.2832,h2=dice(id,7u)*6.2832,wa=ways.z*smoothstep(.0,.5,tl);p+=(A*sin(tl*5.3+h1)+B*sin(tl*4.1+h2)*ways.w)*wa;}}
    if(spring.x>0.){/* one place, one curl: leaders on the same line wind together */vec3 q0=texelFetch(pts,at,0).xyz;uint sp=floatBitsToUint(q0.x*17.31+q0.y*31.7+q0.z*7.77);float h=dice(sp,11u),h2=dice(sp,12u),turns=L/max(1e-4,(coil>0.?turned:spring.y)*(.8+.4*dice(sp,13u))),hand=h<.5?-1.:1.,own1=kid==0?0.:(dice(id,14u)-.5)*spring.z*6.2832,
      ph=hand*(turns*tl*6.2832+.7*sin(tl*turns*1.7+h2*6.28))+h2*6.2832+own1,cp=cos(ph),sp_=sin(ph),on=smoothstep(spring.w*.3,max(spring.w,.001),tl+.0001),R=(coil>0.?wound*(.92+.16*dice(id,22u)):min(spring.x,L*.34+.0012)*(.7+.6*h2))*(1.+.25*sin(tl*turns*2.3+h*40.))*(kid==0?1.:.86+.28*dice(id,15u)),flat1=.75+.25*dice(sp,16u);
      p+=(A*cp+B*sp_*flat1)*R*on;T=normalize(T*L+(B*cp*flat1-A*sp_)*R*on*hand*turns*6.2832+vec3(1e-7));}}
  vec3 v=normalize(mix(ray,eye-p,persp));S=normalize(cross(T,v)+vec3(1e-6));float want=max(w*fat,swell),half_=max(want,px);cover=want/px;P=p+S*side*half_;own=dice(id,8u);
  C=texelFetch(cols,ci,0);
  if(C.r>=65536.){/* packed by SI.ink: the colours of root, middle and tip, where they pass into each other, how many hairs are white */uint n=uint(C.a);float sh=float(n>>18u),gp=float((n>>14u)&15u),a1=float((n>>7u)&127u)*(1./127.),a2=float(n&127u)*(1./127.),tl=t*len;
    vec3 k;if(a1<=0.&&a2>=.995){k=vec3(mid_(C.r),mid_(C.g),mid_(C.b));}else{vec3 r=three(C.r),g=three(C.g),l=three(C.b);k=vec3(r.y,g.y,l.y);if(a1>0.)k=mix(vec3(r.x,g.x,l.x),k,smoothstep(a1*.45,a1*1.35+.002,tl));if(a2<.995)k=mix(k,vec3(r.z,g.z,l.z),smoothstep(a2,mix(a2,1.,.7),tl));}C=vec4(k,sh*(1./63.));
    /* a head that begins to go grey has many hairs a little faded and hardly one that is white */if(gp>0.){float w=gp*(1./15.),e=mix(.50,1.,w);if(dice(id,9u)<w/e){float f=clamp((k.r+k.g+k.b)*(1./3.)*grey.w,.45,1.35);vec3 g=grey.rgb*(.74+.26*dice(id,10u))*f;/* a white hair has no colour of its own to give: the lighter it stands, the less */g=mix(g,vec3(1.035,1.,.935)*dot(g,vec3(.30,.59,.11)),.15+.75*smoothstep(.85,1.25,f));C.rgb=mix(k*mix(1.,.75,e),g,e*(.97-.10*dice(id,17u)));}}}
  if(kids>1)C.rgb*=1.+(own-.5)*vary;
  gl_Position=M*vec4(P,1.);}`
/* What mat.hair says, for one set of strands. */
SI.shade.hairUse=(gl,u,s,full)=>{const h=s.q.hair||{},kids=full?Math.max(1,Math.min(64,h.kids|0||1)):1,segs=full?Math.max(2,h.segs|0||s.K):Math.min(s.K,h.kids>1||h.spring?Math.max(6,Math.ceil(s.K*.6)):s.K),v4=(n,a)=>u[n]!==undefined&&gl.uniform4fv(u[n],a),f1=(n,a)=>u[n]!==undefined&&gl.uniform1f(u[n],a)
 gl.uniform1i(u.K,s.K);gl.uniform1i(u.kids,kids);gl.uniform1i(u.segs,segs);if(u.perShift_!==undefined){gl.uniform1i(u.perShift_,s.perShift);gl.uniform1i(u.perMask_,(1<<s.perShift)-1);gl.uniform1f(u.invKids_,1/kids);}v4('fan',h.fan||[0,0,0,0]);v4('spring',full&&h.spring||[0,1,0,0]);v4('ways',[h.thin??1,h.fly??.03,h.wander||0,h.deep??.6]);f1('swell',full?0:h.swell||0);f1('vary',h.vary??.18);f1('coil',h.coil||0);v4('grey',h.grey||[.5,.48,.44,1]);return[segs*2,s.N*kids]}
SI.shade.hairSurface=`in vec3 P;in vec3 T;in vec3 S;in vec4 C;in float along;in float side;in float cover;in float own;uniform vec3 eye;uniform float kind,part,lies;
/* which samples a thin hair leaves out is counted along the hair: counted in rows and columns, a fine line would vanish wherever it runs in the wrong one, and come out as dashes */
void main(){if(lies>0.){/* hair on the body (mat.lies): a thread of colour on the skin, as strong as the part of the pixel it covers */oAlb=vec4(C.rgb,min(1.,cover*.92));return;}if(cover<.98){vec2 w=vec2(abs(dFdx(along)),abs(dFdy(along)));int j=int(w.x>w.y?gl_FragCoord.x:gl_FragCoord.y)+int(own*8.),k=(j&1)*2+((j>>1)&1);if((float(k)+.35+.3*own)*.25>cover)discard;}
  vec3 n=normalize(cross(S,T));if(dot(n,eye-P)<0.)n=-n;n=normalize(n+S*side*.65);
  oPos=vec4(P,kind);oNor=vec4(n,1);oAlb=vec4(C.rgb,C.a);oTan=vec4(T,own);oRest=vec4(0,0,0,part);oUv=vec4(along,side,1,1);}`
SI.shade.hairLight=`
float hairBell(float w,float x){return exp(-.5*x*x/(w*w))/(2.5066*w);}
void hairLight(vec4 T,vec4 N,vec4 AL,vec3 dir,vec3 v,vec3 h,float nl,float shine,out float d,out float sp,out vec3 tint){
  float si=dot(T.xyz,dir),sv=dot(T.xyz,v),x=si+sv,own=T.w-.5;vec3 lp=dir-T.xyz*si,vp=v-T.xyz*sv;
  float ll=dot(lp,lp),cp=dot(lp,vp)/sqrt(ll*dot(vp,vp)+1e-4),ch=sqrt(clamp(.5+.5*cp,0.,1.));vec3 fn=vp/sqrt(dot(vp,vp)+1e-4);
  d=mix(max(0.,(dot(fn,dir)+.75)/1.75),sqrt(max(0.,1.-si*si)),.45)*.74;
  float g=sheen(AL.rgb),r=g*hairBell(mix(.062,.085,g),x+.10+own*.13)*ch*ch,t=hairBell(.17,x-.14+own*.30)*ch*ch*ch*(.45+1.1*fract(own*7.3+.5)),b=hairBell(.30,x)*exp(-3.6*cp-3.9);
  vec3 c=max(AL.rgb,vec3(.0015));
  vec3 k=pow(c,vec3(.80));k=mix(k,vec3(dot(k,vec3(.3,.55,.15))),.18);
  tint=(vec3(1.,.97,.93)*r*.27+k*t*1.7)*shine+sqrt(c)*c*b*1.6;sp=1.;}`
/* In a photograph the lens resolves individual fibres. Build from the studio shaders so the same strands, colours and dyes reach both. */
SI.shade.photoStrands=(VS_HAIR,FS_HAIR,HASH,swap)=>{
/* Hairs: `px` is half a pixel at one dm from the lens. thin_: how much finer than the strands of the studio, and more_ how many times as many (photo.js asks for as many as the picture can show). */
const VS_STRAND=swap(VS_HAIR,
 /* The reference texture carries the root-to-midpoint and midpoint-to-tip
    distances. Use the actual shaft length even for a cut whose long crown
    and short sides are in the same batch. */
 /* The offset in shaft colour compensates the higher mean after exp. */
 /* Each exposure shows a hair or leaves it out by chance, as often
    as the hair fills its pixel (sample_ in FS_STRAND). The dice are
    those of the whole hair, so one that cannot win anywhere along
    its length is left out here, before its pixels are painted: in a
    portrait that is most of them. The picture is the same. */
 ['float t=float(gl_VertexID>>1)/float(segs-1)', `if(wisp_>0.&&wisp_<=1.&&dye_>=1.){
   /* most_: the widest half width among these hairs, and how near the nearest of them is */
   float sample_=fract(dice(id,8u)*91.7+roll*.6180339887),wide=most_.x,near=most_.y;
   if(coil>0.)wide=1.25*coil;
   if(kid>0)wide*=ways.x*(ways.y>0.?1.52:1.);
   if(wisp_<=.5)wide*=1.7;else if(wisp_==1.&&polish_>=0.)wide*=.64+.72*dice(id,42u);
   if(sample_<.997&&sample_>.003+max(wide*fat*thin_,swell)/(px*max(.5,near-.5))){
    P=T=S=vec3(0);C=vec4(0);along=side=cover=own=closeCut_=runMM_=0.;
    gl_Position=vec4(0,0,-9,1);return;
   }
  }
  float t=float(gl_VertexID>>1)/float(segs-1)`],
 ['out float own;', 'out float own;flat out float closeCut_;out float runMM_;'],
 ['along=t;', 'along=t;float shaft_=texelFetch(refs,ci,0).w*len;runMM_=100.*t*shaft_*comb_;closeCut_=shaft_<mix(.35,.68,dice(hid,43u))?1.:0.;'],
 ['half_=max(want,px)','px_=px*max(.5,length(eye-p))*(browHair_?.84:down_?.72:1.+.65*flowing_*smoothstep(1.7,2.4,shaft_)*smoothstep(.42,.85,t)),half_=max(want,px_)'],['cover=want/px;','cover=want/px_;'],['uniform vec4 fan,spring,ways;','uniform vec4 fan,spring,ways;uniform vec2 most_;uniform float roll,thin_,dye_,loose_,polish_,comb_,wisp_,flowing_;'],['void main(){','float soft_(vec3 p){ivec3 i=ivec3(floor(p));vec3 f=p-vec3(i);f=f*f*(3.-2.*f);uint x0=uint(i.x+4096)*73856093u,x1=x0+73856093u,y0=uint(i.y+4096)*19349663u,y1=y0+19349663u,z0=uint(i.z+4096)*83492791u,z1=z0+83492791u;float a=mix(mix(float(stir(x0^y0^z0)>>8),float(stir(x1^y0^z0)>>8),f.x),mix(float(stir(x0^y1^z0)>>8),float(stir(x1^y1^z0)>>8),f.x),f.y),b=mix(mix(float(stir(x0^y0^z1)>>8),float(stir(x1^y0^z1)>>8),f.x),mix(float(stir(x0^y1^z1)>>8),float(stir(x1^y1^z1)>>8),f.x),f.y);return mix(a,b,f.z)*(1./16777216.)-.5;}\nvoid main(){'],/* no head of hair is a smooth shell: whole locks lie higher or lower and cross, and every single hair wanders a little */['vec3 v=normalize(mix(ray,eye-p,persp));','if(loose_>0.&&t>0.){float t_=t*len,g_=smoothstep(.0,.35,t_);vec3 q_=p*vec3(7.7,4.6,7.7)+dice(hid,51u)*.18,a_=vec3(soft_(q_),soft_(q_+17.3),soft_(q_+41.9)),b_=vec3(sin(t_*(5.+7.*dice(id,52u))+dice(id,53u)*6.28),sin(t_*(4.+6.*dice(id,54u))+dice(id,55u)*6.28),sin(t_*(5.+5.*dice(id,56u))+dice(id,57u)*6.28));a_-=T*dot(a_,T);b_-=T*dot(b_,T);p+=(a_*1.18+b_*.34)*loose_*g_;}\n  vec3 v=normalize(mix(ray,eye-p,persp));'],
 ['if(dice(id,4u)<ways.y){r=R*(1.+3.*dice(id,5u))*(.3+tl*1.4);w*=.7;}',
// A few tufts lift together. Start in the tuft, fan across each
// other and let some shafts settle back on the lock before the tip.
`if(wisp_==1.&&polish_>=0.){
   // A cropped tuft stays near its guide, even at the tip.
   if(comb_>0.){
    float reach=smoothstep(.14,.66,shaft_);
    r*=.35+.65*smoothstep(.04,.40,shaft_);
    // Smaller sheaves within the lock move together and spread
    // out with wear. Keep the root and the turn next to it in place.
    float fold=smoothstep(.08,.52,tl)*(1.-.6*smoothstep(.60,1.,tl));
    float sweep=dice(hid,47u)-.5;
    float group=fold*reach*smoothstep(.18,.49,abs(sweep));
    g+=fold*(dice(id,49u)-.5)*1.3;
    p+=group*(A*sweep*.063+B*.019);
   }
   if(dice(hid,61u)<ways.y*.66&&dice(id,4u)<.55){
    float onset=.03+.26*dice(hid,62u);
    float open=smoothstep(onset,onset+.38,tl);
    float back=smoothstep(.57,.98,tl)*dice(hid,63u);
    float bend=smoothstep(.2,.8,tl)*(dice(id,64u)-.5);
    float phase=6.283*dice(hid,65u);
    float kink=sin(phase+tl*(6.+8.*dice(hid,66u)));
    float height=min(min(.108,L*.21),R*(1.9+5.9*dice(hid,67u)));
    g=phase+.13*kink+bend;
    r=mix(r,height*(1.-back)*(.95+.13*kink+.45*bend),open);
    w*=.80+.72*dice(id,68u);
   }
  }else if(dice(id,4u)<ways.y){
   r=R*(1.+11.*dice(id,5u)*dice(id,41u))*(.3+tl*1.4);w*=.7;
  }`],
 ['wa=ways.z*','wa=ways.z*mix(1.,.2+.67*smoothstep(.06,.68,shaft_),comb_)*'],
 // The first silver hairs are separate shafts among dark neighbours.
 // Only some catch a full reflection. The short hairs at the temple
 // whiten earlier than the longer locks sweeping over the crown.
 ['if(dice(id,9u)<w/e){',`float share=w/e;
  if(wisp_>=.25&&wisp_<=.5){
   // The fine down starts going silver gradually with the locks.
   e*=mix(.36,1.,smoothstep(.07,.53,w));
  }
  if(wisp_==1.&&polish_>=0.){
   float early=1.-smoothstep(.11,.83,w);
   float shortHair=1.-smoothstep(.27,.58,shaft_);
   float silver=.092+.38*shortHair+.39*pow(dice(id,48u),4.);
   e*=mix(1.,silver,early);
   share=mix(share,w,early*(1.-.86*shortHair));
   // Adjacent roots lose pigment together. Keep the first few
   // silvers scattered and the occasional dark hair among the grey.
   float group=soft_(texelFetch(pts,at,0).xyz*7.3+13.41);
   share+=group*share*(1.-share)*smoothstep(.10,.40,w)*1.76;
  }
  if(dice(id,9u)<share){`],
 // The grey at a temple includes smoke-coloured hairs alongside white.
 ['.74+.26*dice(id,10u)', 'mix(.74+.26*dice(id,10u),.10+.86*dice(id,10u),polish_>=0.&&wisp_==1.?closeCut_*(1.-smoothstep(.78,1.,w)):0.)'],
 ['if(kids>1)C.rgb*=1.+(own-.5)*vary;',`if(kids>1)C.rgb*=1.+(own-.5)*vary;
 if(dye_<1.)C.rgb*=dye_*(browHair_?mix(.42,1.,smoothstep(.0,.63,t)):1.);
 else{
  float lock_=dice(hid,33u),tone_=(dice(id,31u)-.62)*1.35+(lock_-.54)*.98;
  // A cropped beard shows roots alone.
  // Within a loose lock most of the contrast comes from the folds.
  float longHair=flowing_*smoothstep(.85,1.9,shaft_);
  if(down_){
   // The short hairs have less variation in pigment than the locks.
   C.rgb*=exp(.33*tone_-.07);
   // Share the light of pale hairs across neighbouring pixels.
   // Reduce coverage in proportion so the wider sample fades.
   float radius=max(want,px_*(1.+2.*smoothstep(.02,.12,C.g)));
   cover=want/radius;
   P=p+S*side*radius;
  }else if(comb_>0.){
   // Nearby roots share a tint. Carry it right down the lock, even
   // when a strand crosses the next one or turns away from the head.
   float patchTone=soft_(texelFetch(pts,at,0).xyz*9.);
   float growth=smoothstep(2.,mix(32.,59.,longHair),runMM_);
   C.rgb*=exp(.74*patchTone+.33*tone_-.08-.36*(1.-growth)*(1.-closeCut_));
   C.a*=(.85+.52*patchTone+.44*(lock_-.5)+.28*(dice(id,74u)-.5))*
         mix(1.,growth,mix(.58,.96,longHair)*(1.-closeCut_));
  }else{
   C.rgb*=exp((1.-.70*longHair)*(polish_<0.?min(.16,tone_-.08):tone_));
   C.a*=.20+2.55*lock_*lock_;
  }
  // At the base of clipped beard hairs, skin and neighbouring
  // shafts screen the light for the first millimetre.
  if(wisp_==.75){
   float root=1.-smoothstep(.0,.017,shaft_*t);
   float grey=smoothstep(.15,.43,C.g);
   float cut=1.-smoothstep(.009,.029,shaft_);
   float shade=mix(.47+.25*own,.09+.21*own,grey);
   C.rgb*=mix(1.,shade,max(root,cut));
   C.a*=1.-.88*root;
  }
  if(wisp_==1.&&polish_>=0.){
   // The outer end sees sun and air longer than the root. Keep the
   // change small on short cuts and on the fine hairs at the part.
   float wear=mix(smoothstep(.0,.4,t),.45,closeCut_);
   C.rgb*=exp((wear-.67)*.32+(dice(id,34u)-.5)*mix(.49,.12,comb_));
  }
 }`],
 ['float want=max(w*fat,swell)',`if(wisp_==1.&&polish_>=0.)w*=.64+.72*dice(id,42u);
 // Dyed six-point wisps are brows. Sample a narrower strip at
 // higher opacity so neighbouring dark roots remain distinct.
 bool browHair_=wisp_==1.&&dye_<1.;
 bool down_=wisp_>=.25&&wisp_<=.5;
 float young_=2.-4.*wisp_;
 if(down_){
  // Separate fine threads from the softer undercoat. Give the
  // exposed hairs a narrower sample and leave skin between them.
  float shaft=smoothstep(.22,.96,dice(id,8u));
  w*=mix(.12,1.21,shaft)*(1.-.22*young_);
 }
 if(browHair_)w*=mix(1.77,1.,smoothstep(.28,.92,t));
 // On the far lid projection already stacks the shafts. Keep their
 // radius in head space and let only the last third taper to a point.
 if(wisp_==.75){
  // A cut hair keeps the broad root and loses its hard outline
  // towards the tip. Very short stubble ends in a blunt point.
  w*=1.-.55*smoothstep(.011,.042,shaft_)*smoothstep(.32,1.,t);
 }
 if(wisp_>1.5)w*=1.-.85*smoothstep(.64,1.,t);
 float want=max(w*fat*thin_,swell)`])
/* A lock fans out, and some of its hairs leave it altogether. Follow the actual curve with the light. Along each ribbon a line of constant side gives its direction. Blend with the smooth direction to keep the bend at joins. */
const FS_STRAND=swap(FS_HAIR,['void main(){',HASH+`uniform vec4 spring;uniform float polish_,clipped_,wisp_,flowing_,comb_;flat in float closeCut_;in float runMM_;
void main(){
 vec3 line=dFdx(P)*dFdy(side)-dFdy(P)*dFdx(side);`],[`if(cover<.98){vec2 w=vec2(abs(dFdx(along)),abs(dFdy(along)));int j=int(w.x>w.y?gl_FragCoord.x:gl_FragCoord.y)+int(own*8.),k=(j&1)*2+((j>>1)&1);if((float(k)+.35+.3*own)*.25>cover)discard;}`,`/* A hair stays whole in each exposure. Sample its fraction
    of a pixel along the entire strand as the lens moves. */
 if(cover<.99){
  float sample_=wisp_>0.?fract(own*91.7+roll*.6180339887):chance(gl_FragCoord.xy,own*91.7);
  // The same exposure covers a whole lash. A broadened shaft
  // occupies fewer exposures and fades continuously along the tip.
  float ink=wisp_>1.5?cover*(1.-.38*smoothstep(.43,1.,along)):cover;
  if(sample_>ink)discard;
 }`],['oTan=vec4(T,own);',`line*=inversesqrt(max(dot(line,line),1e-14));
 float turn=dot(line,T),polish=clamp(polish_,0.,1.);
 float follow=part==3.?mix(.68,.49,polish):mix(.39,.21,polish);
 vec3 fibre=normalize(T+follow*turn*line+vec3(1e-7));
 // The angle and wear of the scales vary along each shaft.
 // Measure in hair space so the glints follow the moving hair.
 if(runMM_>0.&&closeCut_==0.){
  float wave=sin(runMM_*(1.9+1.8*own)+own*271.)+.68*sin(runMM_*3.73+own*131.);
  oAlb.a*=exp(.18*wave-.012);
  oAlb.rgb*=1.+.045*wave;
 }
 // One in the half-precision buffer is reserved for the scalp mesh.
 oTan=vec4(fibre,min(own,.9995));
 // The sign marks a cut end. Keep the scalp separate from lashes and beard.
 oNor.w=(1.+polish_)*(along>1.-abs(clipped_)*.39?-1.:1.);
 if(clipped_<0.&&oNor.w<0.)oNor.w-=4.;
 oNor.w+=sign(oNor.w)*(8.*closeCut_+(part==3.?16.+32.*comb_:0.));
 // The coiled beard shares the curl geometry of tight scalp hair.
 if(part==4.&&spring.x>0.)oNor.w+=64.;
 if(part==3.&&clipped_<0.)oNor.w+=64.*sign(oNor.w);
 // Pass the down marker to the lighting stage below one.
 if(wisp_>=.25&&wisp_<=.5)oNor.w=wisp_;`])
return {VS_STRAND,FS_STRAND}}
// Tension makes the ends follow one surface. Loose locks share
// only some of that surface near the roots.
SI.shade.gathered=h=>/^(w-(ponytail|bun)|now-(ponytail|messy-bun|bun|claw-clip|slick))$/.test(h?.style)?1
 :/^(now-(flow|long|bob|lob|layers|shag|curtain)|h_long|long2015|long1975)$/.test(h?.style)?.40:0
/* In the camera light shader, once per fibre sample and once per lamp. */
SI.shade.photoFibre=`
 // hair
 vec3 scalp=vec3(0),glaze=vec3(1);
 float packedHair=0.,crest=0.,bundle=1.,fibreLight=1.,cutFlash=0.,bend=0.;
 vec3 flashDir=vec3(0),layNormal=vec3(0),softDir=vec3(0);float softArea=0.;
 vec3 beneath=vec3(0);
 float downLight=0.,sheen=0.,pool=1.,flank=0.,flow=0.,lockTurn=0.,cluster=1.,templeLight=0.;
 vec3 husk=vec3(.00044);bool headHair=false,combed=false,beardCurl=false,stubble=false;
 float sv=0.,cv=1.,own=0.,finish=0.,slick=0.,gel=0.,fleck=0.,glint=0.,gloss=0.,tilt=0.,matte=0.,light_=0.,fair=0.;vec3 vp=vec3(0),fn=vec3(0),dull=vec3(1),pass_=vec3(1),lDull=vec3(0),lPass=vec3(0);
 if(k==3){sv=dot(T.xyz,v);cv=sqrt(max(1e-4,1.-sv*sv));own=T.w-.5;vp=v-T.xyz*sv;fn=vp/max(1e-4,length(vp));
 /* The polished outer layer over the crown sees a lamp directly.
    In the underlayer towards the nape, the weaker reflections spread
    over many fibres. Keep a smooth transition as the head turns. */
 matte=1.-smoothstep(.15,.64,dot(P.xyz-browAt_,headUp_));
 /* In hair slicked down the scales point almost the same way, the reflection tightens and oil lets light deeper into the hair, where it is lost. */
 finish=facing(q).w;
 if(finish>=.25&&finish<=.5){
  // The stronger hairs among the down carry more pigment.
  float strand=smoothstep(.66,.93,T.w)*smoothstep(.26,.46,finish);
  downLight=(.94-finish)*(1.-.68*strand);
  finish=0.;
 }
 // The high flag plus the scalp bit marks an all-over buzz cut.
 stubble=abs(finish)>=80.;if(stubble)finish-=64.*sign(finish);
 beardCurl=finish>=64.;if(beardCurl)finish-=64.;
 // The high bit marks strands from the comb, excluding the undercoat and springs.
 combed=abs(finish)>=32.;if(combed)finish-=sign(finish)*32.;
 headHair=abs(finish)>=16.&&T.w<1.;
 if(headHair)finish-=sign(finish)*16.;
 // Eight marks short shafts, leaving the cut end and buzz codes intact.
 bool cropped=abs(finish)>=8.;
 if(cropped){
  finish-=sign(finish)*8.;
  vec3 radial=(P.xyz-browAt_)*menton_.w+.90*headFront_-.07*headUp_;
  vec3 side=cross(headUp_,headFront_);
  scalp=normalize(radial+.48*side*dot(radial,side));
  packedHair=(1.-smoothstep(.54,.90,dot(radial,headUp_)))*smoothstep(.27,.56,abs(dot(scalp,side)));
 }
 /* The highlights of single fibres are smaller than a pixel.
    Integrate them over the pixel, including where a tuft lies
    in focus. On a long shaft, consecutive pixels already share
    the reflection. Keep the wider footprint on short cut ends. */
 if(T.w<1.&&finish!=0.)disc.x=max(disc.x,strandDisk_*(headHair?(combed?.34:stubble?.51:(cropped?.92:mix(.75,.71,gathered_))):(cropped?1.:.79)));
 /* A negative finish marks a blunt tip. Four more distinguish the
    bevels seen on the surface of an all-over millimetre cut. */
 float polish=abs(finish)-(finish< -4.?4.:0.);
 slick=clamp(polish-1.,0.,1.);gel=clamp(polish-2.,0.,1.);
 glint=fract(T.w*13.73);glint*=glint;
 gloss=(.028+.94*smoothstep(0.,.16,shine)+.45*smoothstep(.16,.55,shine))*mix(.33+3.30*glint*glint,.39+1.68*glint*glint,matte);
 /* Slightly different scale angles move the reflection from hair to
    hair. Keep most of the lock dark between those few bright fibres. */
 gloss=mix(gloss,mix(.27,.31,matte)+mix(5.35,3.25,matte)*glint*glint*glint*glint,slick*.75);
 /* Exposed scales on neighbouring shafts tilt differently. Only a
    few show the image of the lamp. The tilt stays with each hair. */
 if(finish!=0.&&T.w<1.){
  float top=1.-matte;
  float flash=mix(.095,1.,smoothstep(.045,.26,shine))*(.32+1.43*glint);
  fleck=glints_*top*flash*(finish< -4.?.36:1.);
  /* Keep the brightest part of the reflection on the shafts
     that line up with the lamp, especially on gelled locks. */
  gloss*=1.-glints_*(.59-.33*flash);
  if(!cropped)gloss*=1.-.33*slick*(1.-glint);
  if(finish>=-4.)gloss+=.52*glints_*slick*flash; }
 /* Short beard hair carries zero here. A cut end barely clear of
    the skin does not share the shine of the hair on the head. */
 if(finish==0.)gloss*=.12;
 else if(finish>=-4.)gloss=mix(gloss,.34*smoothstep(0.,.09,shine)+.32*gloss,matte*slick);
 tilt=(fract(T.w*37.18)-.5)*(.074+.097*slick);
 light_=dot(c,vec3(.3,.5,.2));fair=smoothstep(.12,.42,light_);
 /* In near-black hair the paths just inside the fibre come
    back through pigment. Eumelanin absorbs blue more than red.
    Leave the first, external reflection the colour of the lamp,
    and keep saturated dyes and white hairs out of this term. */
 float chroma=(max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)))/max(.004,light_);
 float dark=(1.-smoothstep(.032,.104,light_))*(1.-smoothstep(.76,1.53,chroma));
 if(finish==0.)dark=0.;
 dull=max(mix(vec3(light_),c,mix(1.18,.98,fair)-.54*dark),vec3(.0010));
 dull*=1.+dark*vec3(.181,-.12,-.36);
 /* One transmission through a fibre. Fair hair lets more
    white light through while dark hair filters it again. */
 pass_=min(mix(mix(sc,vec3(dot(sc,vec3(.33))),mix(.11,.24,fair)),
               sqrt(dull),dark)*1.05+.02,vec3(.965));
 // Only transmit light where the strand actually crosses skin.
 // Down over a dark lock must not pick up a flesh-coloured rim.
 if(downLight>0.){
  vec2 across=vec2(dot(T.xyz,cU_),dot(T.xyz,cR_));
  float offset=max(1.,.017*cK_.x/depth);
  ivec2 step_=ivec2(round(across*inversesqrt(dot(across,across)+.001)*offset));
  ivec2 last=textureSize(tPos,0)-1;
  float skin=0.;
  for(int j=-1;j<=1;j+=2){
   ivec2 at=clamp(q+j*step_,ivec2(0),last);
   vec4 other=place(at);
   if(other.w==1.){
    vec3 d=other.xyz-P.xyz;
    float part=1.-smoothstep(.0025,.018,dot(d,d));
    beneath+=part*cloth(at).rgb;
    skin+=part;
   }
  }
  beneath/=max(.01,skin);
  downLight*=.5*skin;
 }
 if(headHair){
  if(gathered_>0.&&gathered_<1.)
   flow=(.15+.81*smoothstep(.008,.051,light_))*(1.-gel);
  // Sample both flanks of the lock, perpendicular to the projected
  // fibre. The mean removes the slope of the head. Span 1 to 5 mm
  // either side, with a different pair on each look through the lens.
  vec2 across=vec2(dot(T.xyz,cU_),dot(T.xyz,cR_));
  float radius=.010+.04*chance(gl_FragCoord.xy,7.36);
  vec2 stride=across*inversesqrt(dot(across,across)+.001)*max(1.,cK_.x*radius/depth);
  ivec2 last=textureSize(tPos,0)-1;
  vec4 a=place(clamp(q+ivec2(round(stride)),ivec2(0),last));
  vec4 b=place(clamp(q-ivec2(round(stride)),ivec2(0),last));
  if(a.w==3.&&b.w==3.){
   float dz=dot(a.xyz+b.xyz-2.*P.xyz,lensF);
   crest=clamp(dz/(.016+radius),-1.,1.);
  }
  // Light grazing a crest sees the scales of a whole sheaf together.
  // Leave the fine glints to individual shafts.
  // Give even fibres in a trough a share of the scattered light.
  bundle=.60+.21*crest+.18*crest*crest;
  bundle*=mix(.80,1.30,smoothstep(.025,.16,light_));
  // At the turn above the ear neighbouring locks bend at different
  // heights. Vary their tilt together over 6 mm across, 25 mm down.
  vec3 local=(P.xyz-browAt_)*menton_.w;
  float lateral=dot(local,cross(headUp_,headFront_)),up=dot(local,headUp_);
  float temple=smoothstep(.40,.73,abs(lateral))*(1.-smoothstep(.38,.74,up))*smoothstep(-.4,.05,up);
  if(temple>0.){
   vec2 uv=vec2(dot(local,headFront_)*16.+lateral*3.,up*4.);
   bend=temple*(.88*(wn(uv)-.5)+.42*own);
   // The side of the head screens grazing reflections in a front
   // view. Seen square on, those same fibres share the lamp's image.
   vec3 outward=normalize(local+.87*headFront_-.12*headUp_+.53*lateral*cross(headUp_,headFront_));
   float aspect=abs(dot(cross(headUp_,headFront_),v));
   float exposed=smoothstep(.41,.94,dot(outward,v))*smoothstep(.38,.98,aspect);
   // The pale undercoat already carries diffuse light between the fibres.
   // The fine layer above the ear still catches broken light
   // along the outer turn when seen from the front.
   float edgeLight=packedHair*(.47+.46*glint)*(.78+.46*crest);
   // A narrow patch of reflected light on the short comb above
   // the ear. Fade it into the ordinary lobe in three-quarter views.
   templeLight=temple*smoothstep(0.,.069,shine)*(1.-smoothstep(.2,.62,aspect))*(1.-smoothstep(.017,.072,light_))*
     (1.-smoothstep(.0,.4,gathered_))*smoothstep(-.15,.41,dot(outward,v));
   flank=temple*max(exposed,edgeLight)*mix(.92,.10,smoothstep(.010,.080,light_));
   // Light travels through several layers of pale hair lying flat
   // over the ear. At a grazing angle the longer path absorbs it.
   float sweep=sideScatter_*gathered_*smoothstep(.075,.20,light_)*smoothstep(.74,.97,aspect);
   flank=mix(flank,temple*exposed,sweep);
   bundle*=max(.07,1.-(temple-.77*flank)*(.84-.26*crest));
  }
  if(gathered_>0.||combed){
   // The fine threads are still visible inside the broad reflection
   // of a combed surface. Oil pools in little groups near the crown.
   // Fit an oval inside the scalp. Its narrower sides turn the
   // reflection away from the temples before it reaches the rim.
   vec3 radial=local+.89*headFront_-.165*headUp_+.46*lateral*cross(headUp_,headFront_);
   layNormal=normalize(radial);
   sheen=gathered_*smoothstep(.36,.63,up);
   // About 12 mm between groups across the comb, with a second
   // variation a third as wide to break up their edges.
   vec2 panel=vec2(lateral*8.,(up-dot(local,headFront_))*4.);
   pool=mix(.10,2.9,smoothstep(.43,.75,.64*wn(panel)+.36*wn(panel*3.1+3.85)));
   if(combed){
    // Track strokes about 4 mm apart, in the two directions of
    // the comb. Interpolate through the turn above the temples.
    vec2 arc=vec2(lateral,(up-dot(local,headFront_))*.71);
    float sweep=abs(dot(T.xyz,cross(headUp_,headFront_)));
    float axis=smoothstep(.31,.77,sweep);
    // A bend across a group of locks changes both the breadth and
    // the angle of the highlights. Warp the finer strokes with it.
    arc+=.063*(vec2(wn(arc*6.),wn(arc*6.+8.31))-.5);
    vec2 column=arc*vec2(26.,5.),row=arc*vec2(5.,26.);
    lockTurn=mix(wn(column),wn(row),axis)-.5;
    // A group that catches the lamp has dark gaps within it.
    float flash=mix(wn(column+6.78),wn(row+6.78),axis);
    float split=mix(wn(column*vec2(2.4,1.3)+2.31),wn(row*vec2(1.3,2.4)+2.31),axis);
    cluster=(.62+.66*smoothstep(.20,.86,flash))*(.52+.90*split);
    // When the source spans much of the room, the whole lock
    // sees its centre while individual scales pick out its edges.
    for(int j=0;j<ems;j++){
     vec3 toLamp=em[5*j].xyz-P.xyz;
     float size=length(em[5*j+2].xyz)/max(.01,length(toLamp));
     float area=smoothstep(.25,.48,size)*smoothstep(.31,.77,abs(dot(normalize(toLamp),cR_)));
     if(area>softArea){softArea=area;softDir=normalize(toLamp);}
    }
   }
   bundle=mix(bundle,.66+.42*crest,sheen);
   gloss*=mix(1.,.60+1.73*glint*glint,sheen);
  }
  if(finish< -4.){
   // Cut ends facing the bright centre of a lamp return its
   // image together. The cone spans a few mm on a round scalp.
   // The front of the scalp is steeper than a sphere. Blend
   // back to the dome normal as the clipper reaches the crown.
   float slope=smoothstep(.57,.80,dot(scalp,headUp_));
   vec3 bevelNormal=normalize(scalp-.095*(1.-slope)*headUp_);
   for(int j=0;j<ems;j++){
    vec3 lamp=normalize(em[j*5].xyz-P.xyz);
    float alignment=dot(bevelNormal,normalize(lamp+v));
    if(alignment>.982){
     float f=exp((min(1.,alignment)-1.)*mix(245.,605.,slope));
     if(f>cutFlash){cutFlash=f;flashDir=lamp;}
    }
   }
   cutFlash*=mix(2.4,.69,slope);
  }
  fibreLight=mix(1.05+.22*crest,.96+.21*crest,sheen);
  fibreLight=mix(fibreLight,.92+.14*crest,flow);
  fibreLight*=1.+flank*mix(.86,.29,fair);
  if(combed){
   // Light crossing the outer layer of a dark lock travels back
   // through the pigment again. A hollow loses most of that light.
   float rich=1.-smoothstep(.032,.16,light_);
   fibreLight*=mix(.96,.69,rich)*(.95+.36*crest);
   pass_*=1.-.21*rich;
  }
  glaze=mix(vec3(1.),clamp(sc/max(.03,sqrt(light_)),.45,1.56),.26*smoothstep(.01,.08,light_));
 }
 // The scales of every shaft throw back a little of all light,
 // also where the lamp has no image: the sides of a dark head are
 // dark brown or blue-black with single hairs in them, not a hole.
 if(headHair&&!stubble)husk=mix(vec3(.00044),vec3(.0042,.0037,.0032)*(1.-.30*matte)*(.12+2.2*glint)*(.80+.55*crest),1.-.85*smoothstep(.012,.075,light_));
 lDull=log2(dull);lPass=log2(pass_);}
`
SI.shade.photoGleam=`
  if(k==3&&T.w>=1.){/* the ground under the hair: skin with the roots in it, seen where the hair is parted */vec3 o=P.xyz+N*.045;/* light comes down to it from hair to hair, in a fair head much, in a black one none */float n_=within(i,o)/.030;vec3 f=max(vec3(falls(i,o)),.68*exp2(lPass*n_)+.32*exp2(lPass*(n_*.22)));S+=lit*c*max(0.,mix(nl*.8+.2,nl*.6+.4,shine))*mix(.12+.88*f,.60+.40*f,shine);continue;}
  if(k==3){vec3 o=P.xyz+dir*off;float w=within(i,o),n=w/.030;float sl=dot(T.xyz,dir),cl=sqrt(max(1e-4,1.-sl*sl));vec3 lp=dir-T.xyz*sl;float cp=clamp(dot(lp,vp)/max(1e-4,cl*cv),-1.,1.),ch=sqrt(.5+.5*cp),cd=sqrt(clamp(.5+.5*(cl*cv+sl*sv),1e-4,1.)),x=sl+sv+bend;
    float direct=exp(-n*(1.+slick));vec3 on=.68*exp2(lPass*n)+.32*exp2(lPass*(n*.22));/* thin veils of light also come round */
    /* what has been from hair to hair many times */float wrap=max(0.,(dot(fn,dir)+1.)*.25);vec3 ms=(dull*.225+husk)*mix(wrap*2.,cl,.33)*(1.-.38*slick+.14*fair);/* even black hair throws a little back from its skin */
    /* A sample stands for a patch of the lamp. The patch straddles
       the sharp reflection even if its centre misses the fibre. */
    float cuticle=mix(.057+.024*own,.036,slick)+.041*matte*slick,patch_=min(.15,.55*Z[i].w);
    if(headHair){cuticle*=combed?1.55:(dot(scalp,scalp)>.5?1.:.75);patch_*=.78;}
    float b=sqrt(cuticle*cuticle+patch_*patch_*mix(.38,1.,matte)+.00092*(1.-matte));
    float ends=0.,bevel=0.;
    vec3 directTerm=vec3(0);
    if(direct>1e-6){
     float vl=dot(v,dir),R=bell_(b,x+.07+own*mix(.14,.085,slick)+tilt)*(.25+.155*slick+.15*fair)*ch*fres(.046,sqrt(clamp(.5+.5*vl,0.,1.)));
     /* A coat of gel joins a few hairs into one round lock. Its outer
        reflection is broader and crosses the bend lower on the lock. */
     if(gel>0.)R+=gel*(.034+.093*glint)*bell_(.11,x+.39+tilt)*ch;
     // Loose hair reflects the same lamp over many different scale
     // angles. Keep a narrow glint within a softer band.
     if(headHair&&finish>0.){
      float smoothHair=smoothstep(.02,.24,shine)*(1.-max(gel,gathered_*gathered_));
      float bloom=bell_(.27,x+.05+.085*own)*ch;
      R=R*(1.-.84*smoothHair)+smoothHair*bloom*(.009+.062*fair);
     }
     vec3 tr=vec3(0);
     if(cp>-.1){float f2=1.-fres(.046,cd*.5);tr=exp2(lDull*(.8/cd))*bell_(b*1.9,x-.14-own*.22)*f2*f2*(1.-f2)*exp(17.*cp-16.78)*(.5+fract(own*7.3+.5));}
     /* The broad face of a cut tip reflects the patch of lamp
        over many bevels. Include it with the scales before limiting
        the peak: even a bright end covers only a fraction of a pixel. */
     if(finish<0.){
      /* The short shafts fan out from the scalp. A small bundle
         turns into the light together, like the bristles under it. */
      vec3 halfRay=normalize(v+dir);
      vec3 radial=normalize(P.xyz-browAt_+.88*headFront_-.07*headUp_);
      float facingLamp=max(0.,dot(radial,halfRay));
      float lock=facingLamp*facingLamp*facingLamp;
      float tip=max(0.,dot(T.xyz,halfRay));
      /* The shaft presents its side to a grazing lamp. The cut
         face presents its full area to a lamp seen end-on. */
      float area=tip*max(0.,sv);
      ends=direct*area*lock*(.15+.85*glints_)*slick;
      /* On a close crop the bevel covers a larger fraction of
         the visible fibre. Long shafts hide all but the last sliver. */
      ends*=finish< -4.?.027+.255*glint*glint:.018+.132*glint;
      if(cutFlash>0.)bevel=direct*glints_*slick*cutFlash*
        smoothstep(.91,.99,dot(dir,flashDir))*(.22+1.55*glint);
     }
     /* Neighbours in the same lock share the lamp's image. The
        scale angle varies a little along individual fibres. */
     float scales=fleck*bell_(.06+.24*b,x+.105+tilt)*ch;
     directTerm=(R*vec3(1.,.98,.96)+tr*mix(1.82,.78,slick))*gloss*direct+direct*(.025+.075*gel)*scales;
    }
    vec3 ttTerm=vec3(0);
    if(max(direct,max(on.r,max(on.g,on.b)))>1e-6){
     float ia=1./(1.19/cd+.36*cd),h=ch*(1.+ia*(.6-.8*cp)),f1=1.-fres(.046,cd*sqrt(clamp(1.-h*h,0.,1.)));
     vec3 tt=exp2(lDull*(.5*sqrt(max(0.,1.-h*h*ia*ia))/cd))*bell_(b*.5+.02,x-.035)*f1*f1*exp(-3.65*cp-3.98);
     ttTerm=tt*mix(.25,1.,min(1.,gloss))*mix(vec3(direct),on,.5);
    }
    /* Short hair lies close to the scalp. At grazing incidence the
       neighbours screen the reflected ray on its way in and out,
       even within the first millimetre skipped by the shadow map.
       Leave the light transmitted through the cuticle alone. */
    float grazing=max(0.,dot(scalp,dir))*max(0.,dot(scalp,v));
    float path=1.-grazing*grazing;
    float visible=1.-packedHair*path*.91;
    vec3 gleam=cl*(directTerm+ttTerm);
    if(finish< -4.)gleam*=.41+.61*glint;
    gleam+=ends;
    if(headHair){
     // Fair fibres transmit a second, wider lobe of light from behind.
     float rim=smoothstep(.065,.19,light_)*smoothstep(.0,.45,-dot(v,dir));
     gleam+=pass_*rim*direct*bell_(.27,x-.02)*cl*(.055+1.66*glints_*glints_)*smoothstep(.0,.12,shine);
     if(sheen>0.&&!combed){
      float aim=max(0.,dot(layNormal,normalize(v+dir)));
      float coat=pow(aim,24.)*smoothstep(.16,.60,dot(layNormal,v));
      float oil=mix(pool,1.,slick*.65);
      // Below the surface the dark shafts absorb more of the scattered light.
      float film=max(smoothstep(.004,.069,light_),smoothstep(.012,.43,gel));
      float dressing=mix(.04,.93,smoothstep(.02,.42,glints_))*mix(.135,1.,film);
      gleam*=mix(1.,.30+.47*smoothstep(.15,.80,dot(layNormal,v))+.23*coat,sheen);
      // Only shafts lying tangent to the combed surface share its reflection.
      float flatness=1.-smoothstep(.16,.55,abs(dot(layNormal,T.xyz)));
      gleam+=sheen*flatness*oil*coat*sqrt(direct)*dressing*(.066+.062*gel)*(.34+.68*glint);
     }
     gleam=glaze*mix(.74,1.16,glint)*bundle*gleam+bevel;
    }
    // The ends on a close clip catch the lamp in a soft patch
    // broken up by the different angles at which hairs emerge.
    if(headHair&&finish< -4.){
     float align=max(0.,dot(scalp,normalize(v+dir)));
     float spot=pow(align,24.)*smoothstep(.2,.8,dot(scalp,v));
     gleam+=spot*sqrt(direct)*(.055+.14*glint*glint)*mix(1.,.28,slick)*(.78+crest*.48)*(1.-gel);
    }
    // A wet crop has dark sides beneath the points of light on top.
    if(headHair&&gel>0.&&dot(scalp,scalp)>.5)
     gleam*=mix(1.,.08+.20*glint,gel*gel);
    // A thick coat of gel on a blunt cut beads near the tips.
    // The drop exposes slopes absent on a straight cylindrical shaft.
    float wet=0.;
    if(headHair&&finish<0.&&gel>0.){
     wet=gel*gel*glints_*(1.-matte)*direct*smoothstep(.806,.985,glint)*smoothstep(.02,.53,dot(scalp,v));
     if(finish< -4.)wet*=smoothstep(.26,.9,dot(scalp,v))*.56;
     gleam+=wet*(1.14+3.86*max(0.,dot(scalp,dir)));
    }
    if(headHair&&finish>0.){
     // Even the darkest shaft has an outer reflection. It is
     // most apparent on loose hair where the scales lie flat.
     float outer=.36*smoothstep(.0,.38,gathered_)*(1.-smoothstep(.007,.032,light_));
     float surface=smoothstep(.01,.14,shine)*mix(outer,1.,smoothstep(.030,.145,light_));
     float wave=bell_(.32,x+.035+tilt)*ch;
     gleam+=surface*wave*sqrt(direct)*(.048+.078*glint)*glaze*(1.-max(gel,gathered_*gathered_));
     gleam*=mix(.46,1.,max(max(gel,gathered_*gathered_),mix(outer,1.,smoothstep(.015,.090,light_))));
    }
    if(combed){
     vec3 halfway=normalize(v+dir);
     float aim=max(0.,dot(layNormal,halfway));
     float turn=lockTurn*mix(.51,.24,gathered_*gathered_);
     float slope=dot(layNormal-halfway,headUp_)+.32*turn+.082;
     // The surface of a tight sweep shares a narrow strip
     // of the source. Keep breaks within it at the finer scale.
     float lamp=pow(aim,8.)*exp(-(60.+194.*sheen)*slope*slope);
     float strip=mix(cluster,.52+.53*cluster,.63*sheen);
     float ridge=mix(max(.02,.43+crest*.98),.65+.37*crest,sheen*.78);
     float coat=smoothstep(.03,.80,glints_);
     float wetness=max(coat,gel);
     float scale=bell_(mix(.125,.063,wetness)+.043*sheen,x+.09+turn+tilt)*ch;
     float clear=(.019+.077*wetness)*(.026+lamp)*scale;
     // The return through the fibre emerges on the far side of
     // the outer reflection, tinted by the pigment on both passes.
     float colour=bell_(.15,x-.15+turn)*ch*(.052+lamp);
     vec3 tint=clamp(sc/max(.13,sqrt(light_)),.35,1.56);
     // Nearly black pigment returns little colour. In particular
     // don't amplify the small red and blue bias in black dyes.
     tint=mix(vec3(.58),tint,smoothstep(.011,.052,light_));
     vec3 reflected=vec3(clear)+tint*tint*(.012+.033*wetness)*colour;
     reflected*=mix(1.,.56,smoothstep(.0,.40,gathered_));
     if(softArea>0.){
      vec3 middle=normalize(v+softDir);
      vec3 reflectedDir=reflect(-v,layNormal);
      float face=dot(reflectedDir,softDir);
      float across=dot(reflectedDir-softDir,headUp_)+.64*turn-.24;
      float band=exp(-23.*across*across)*smoothstep(.02,.73,face);
      float accent=bell_(.135,dot(T.xyz,middle)+.04+.53*turn+.45*tilt);
      reflected+=softArea*smoothstep(.58,.93,dot(dir,softDir))*band*
        (.017+.081*wetness)*(.28+.61*accent)*(.63+.37*tint);
     }
     if(gathered_>0.&&gathered_<1.){
      // A hanging lock has left the oval of the head. Its outer
      // shafts catch a lamp along the turn towards the shoulder.
      float hanging=matte*(1.-smoothstep(.032,.15,light_));
      float flick=bell_(.14,x+.12+tilt+turn)*ch;
      float veil=bell_(.39,x+.09+turn)*ch;
      reflected+=hanging*(.38+.72*glints_)*(.025*flick+.007*veil)*
        (.24+1.92*glint*glint)*(1.-.55*softArea);
     }
     // At a short upright crown the cut tips face the lamp. The
     // flanks fall away from the reflection on either side.
     float croppedTop=dot(scalp,scalp)*(1.-gathered_);
     float edge=pow(aim,12.)*exp(-67.*slope*slope);
     float cut=croppedTop*edge*(.052+.48*wetness)*(.13+.96*glint);
     // A raised short lock shows a few sharper scale reflections
     // just before the cut ends turn towards the lamp.
     float flash=bell_(.058,x+.046+turn+tilt)*ch;
     reflected+=.065*(1.-smoothstep(.0,.4,gathered_))*wetness*flash*lamp;
     // At a dry, raised crest the tips expose only a fraction of
     // the reflecting surface. Light scattered through neighbouring
     // scales picks up their pigment, particularly on fair hair.
     float dry=(1.-gel)*smoothstep(.013,.041,light_)*(1.-.42*smoothstep(.30,.66,light_));
     float upright=1.-smoothstep(.0,.4,gathered_);
     // Loose lengths and the reflection of a large window keep
     // their own wider highlight.
     dry*=max(upright,gathered_*gathered_)*(1.-softArea);
     float tip=dry*mix(.52,.92-.34*smoothstep(.047,.105,light_),upright);
     // A short, dark crown presents broken cut ends even when
     // polished. Only gel brings them into a single reflecting surface.
     float broken=smoothstep(.39,.75,glints_)*(1.-gel)*(1.-softArea);
     tip=max(tip,broken*mix(.42*gathered_*gathered_,.99,upright));
     vec3 under=mix(vec3(1.),tint,dry*.79);
     gleam=gleam*mix(.16,.78,gel)*(1.-.55*dry)+
       (reflected*(1.-tip*.88)+cut*(1.-tip))*under*pow(direct,.62)*ridge*strip*(.67+.91*glint);
     // The topmost fibres catch the white image of the lamp.
     // On dark hair the neighbouring shafts absorb it. A few wet
     // groups return a cool glint, warmer in a brown lock.
     float crown=(1.-matte)*(1.-softArea)*(1.-gel);
     float black=1.-smoothstep(.017,.062,light_);
     float brown=1.-smoothstep(.08,.27,light_);
     float hit=mix(.45,1.,smoothstep(.46,1.39,cluster))*(.18+1.12*glint*glint);
     vec3 tone=mix(mix(vec3(1.),tint*tint,.74),vec3(.88,.96,1.06),black);
     gleam*=mix(vec3(1.),tone*(.36-.06*black+.49*hit),crown*brown);
    }else if(flow>0.){
     vec3 halfway=normalize(v+dir);
     float aim=max(0.,dot(layNormal,halfway));
     float slope=dot(layNormal-halfway,headUp_);
     float broad=pow(aim,10.)*exp(-24.*slope*slope)*smoothstep(.04,.44,dot(layNormal,v));
     float film=bell_(.27,x+.065)*ch;
     float oil=smoothstep(.0,.11,shine)*(.68+.33*glints_);
     vec3 glossBand=glaze*glaze*glaze*pow(direct,.35)*oil*(.022*film+.14*broad*(.24+.88*film))*(.84+.54*glint);
     gleam=mix(gleam,gleam*.19+glossBand,flow);
    }
    if(headHair&&dot(scalp,scalp)>.5){
     // A cut hair occupies only part of a pixel, even at the
     // crown. Spread the very brightest points over the clip.
     float spread=mix(7.,.38,slick)*(1.-gel);
     gleam/=1.+spread*max(gleam.r,max(gleam.g,gleam.b));
    }
    // A single loose shaft above swept hair has no reflective
    // neighbours. Keep its narrow glint but lose the broad sheen.
    if(headHair&&!combed&&gathered_>0.)gleam*=1.-.84*gathered_;
    if(stubble){
     // The exposed bevel of a close clip only faces the source on
     // a few shafts at once. The pigment behind them stays dark.
     float darkClip=(1.-smoothstep(.034,.12,light_))*(1.-gel);
     float aim=max(0.,dot(scalp,normalize(v+dir)));
     float point=pow(aim,44.)*smoothstep(.68,.99,glint)*direct*
         (finish< -4.?1.:.17);
     gleam=mix(gleam,.10*gleam+point*(.064+.36*glints_+.32*pow(aim,89.)*glint*glint),darkClip);
     ms*=1.-.72*darkClip;
    }
    if(beardCurl){
     // The outer turn of a beard curl catches a small part of
     // the source. Keep the inner turns in the beard's shadow.
     float glisten=bell_(.085,x+.06+tilt)*ch;
     gleam+=direct*(.002+.027*glint*glint)*glisten;
    }
    float peak=max(gleam.r,max(gleam.g,gleam.b));
    /* Let a curved lock scatter the sharpest part of a reflection
       onto the fibres alongside it, especially over the crown. */
    gleam*=mix(1.16+.62*slick,1.,matte)/(1.+mix(headHair?mix(1.26,.66,fair):3.35,mix(15.,6.,fair),matte)*peak/(1.+8.*wet));
    // Screen the reflected lobe after its peak has spread.
    gleam=mix(min(gleam,cl*ttTerm),gleam,visible);
    if(templeLight>0.&&!stubble){
     float grazingLight=(.13+.83*bell_(.28,x+.09+tilt))*ch;
     gleam+=.153*templeLight*(.44+.37*crest+.19*crest*crest)*(.08+glint*glint)*grazingLight*pow(direct,.19);
    }
    if(downLight>0.){
     // Down passes much of the light reflected from the scalp
     // back to the eye. A child's fine down passes more of it.
     vec3 axis=normalize((P.xyz-browAt_)*menton_.w+.88*headFront_);
     float facingSkin=.18+.82*max(0.,dot(axis,dir));
     vec3 through=mix(c,beneath,downLight)*(.64+.36*on);
     S+=lit*mix(3.14159*(gleam+ms*on),through*facingSkin,downLight);
     continue;
    }
    S+=lit*3.14159*(gleam+ms*on*fibreLight);continue;}
`
// Fine shafts can cover the skin in the camera and miss the
// coarser shadow map. Sample their coverage in a widening spiral,
// using the same head-hair flag as the shaft shader. Ignore tufts
// farther than 35 mm away or behind the skin, especially at ears.
SI.shade.photoContact=`
 if(k==1&&dot(P.xyz-browAt_,P.xyz-browAt_)*menton_.w*menton_.w<3.6){
  float spin=6.283185*chance(gl_FragCoord.xy,5.432),shade=0.;
  vec2 stepDir=vec2(cos(spin),sin(spin));
  ivec2 last=textureSize(tPos,0)-1;
  for(int j=0;j<5;j++){
   float t=(float(j)+.5)*.2,r=.004+.077*t*t;
   ivec2 at=clamp(q+ivec2(round(stepDir*max(1.,r*cK_.x/depth))),ivec2(0),last);
   stepDir=mat2(-.73737,.67549,-.67549,-.73737)*stepDir;
   vec4 other=place(at);
   if(other.w!=3.)continue;
   if(abs(facing(at).w)<16.){
    // Beard hairs share the skin's shadow just where they leave
    // the cheek. A long tip far above the skin casts its own shadow.
    if(belowBrow>.36&&belowBrow<1.6){
     vec3 nearHair=other.xyz-P.xyz;
     float contact=1.-smoothstep(.00009,.0014,dot(nearHair,nearHair));
     shade+=contact*(1.-smoothstep(.012,.036,r));
    }
    continue;
   }
   vec3 d=other.xyz-P.xyz;
   float gap=dot(d,N);
   shade+=smoothstep(-.006,.010,gap)*(1.-smoothstep(.0064,.1225,dot(d,d)));
  }
  float occlusion=min(.62,.19*shade);
  E*=1.-occlusion*vec3(.85,.96,1.);
  S*=1.-1.23*occlusion;
 }`
/* ---------- Colour ----------
   Every maker of hair says how a strand lies in the mass and never what colour it is; the colour is laid on last, so that another colour needs no new hair.

     spec.hair (and spec.beard) = {
       col '#hex'                       the hair
       grey 0..1, greyCol '#hex'        share of white hairs, strewn one by one, first at the temples
       greyAt 0..1                      how much the white keeps to the temples while the rest stays dark (0)
       roots '#hex' | {col, cm}         another colour from the skin out (regrown hair under a dye), cm long (3)
       tips  '#hex' | {col, cm}         another colour at the ends, over the last cm (a third of the hair)
       streaks {col, amount 0..1, width 0..1, where 'all'|'front'|'under'|'top'}     strands of another colour: fine highlights (width .1) to broad bands (1)
       sun 0..1                         ends bleached by sun and washing, darker at the roots (.3; it only shows on hair longer than 8 cm)
       shine 0..1 }                     as before
     Any hue will do: dyed hair keeps its lights, its depth and its uneven strands.

   SI.ink.book(n) -> Float32Array, eleven numbers (SI.ink.size) for each strand:
     0 chance (normal)   1 warmth (normal)   2 lock: how light its lock is (normal)   3 u: 0 deep in the mass .. 1 outside   4 length, dm   5 place across the locks (dm; neighbours share a streak)
     6 grey: more (+) or fewer (-) white hairs than elsewhere, 1 = the temples   7 pale: 0..1 how much skin shows through (the finest hairs)   8 more (+) or less (-) shine, 0 as the rest   9 crest: light that stays on the back of a curl of black hair, 0..1
     10 along: 1 + where on a longer lock this short piece lies (0 root .. 1 tip), 4 then being the length of the whole lock; 0: the strand is a hair from root to tip
   SI.ink.done(set, h, {shine, deep [lo, hi], vary, base(h)}) -> set      lays the colour on set.ink and remembers how, so that set.recolour(h2) does it again with other colours */
const INK=11,cube=Math.cbrt,code=x=>{const v=Math.round(cube(x<0?0:x>1?1:x)*255);return v<1?1:v},three=(a,b,c)=>a*65536+b*256+c
const ofOne=(v,cm)=>v==null||v===false?null:typeof v==='string'?(v[0]==='#'?{col:v,cm}:null)/* tips: 'in' and 'out' in hair-women.js say how the ends turn */:v.col?{cm,...v}:null
const inkOf=(h,o={})=>{const b=[...(o.base?o.base(h):h.lin||linear(h.col||'#5b4632'))],g=linear(h.greyCol||'#bdb8ae'),gr=clamp(h.grey||0),roots=ofOne(h.roots,3),tips=ofOne(h.tips,null),st=h.streaks?.col?{amount:.35,width:.25,where:'all',...h.streaks}:null,lum=(b[0]+b[1]+b[2])/3,skin=o.skin||null,bl=(o.blend||0)*smooth(0,.12,gr)*smooth(1,.93,gr),lift=.014*(o.lift||0)*smooth(.10,.01,lum)
 if(bl)for(let c=0;c<3;c++){const m=mix(b[c],g[c]*.72,gr);b[c]=mix(b[c],m,bl);g[c]=mix(g[c],m,bl)}
 return{b,g,gr,lift,roots:roots&&{lin:linear(roots.col),cm:roots.cm},tips:tips&&{lin:linear(tips.col),cm:tips.cm},st:st&&{...st,lin:linear(st.col)},sun:h.sun??.3,at:clamp(h.greyAt||0),shine:((v,l)=>Math.min(v,.14)*mix(.22,1,smooth(.012,.06,l))+Math.max(0,v-.14)*mix(.22,1,smooth(.012,.28,l)))(h.shine??o.shine??.14,.3*b[0]+.59*b[1]+.11*b[2])/* black hair is black, and brown hair in wax is brown: a broad sheen made both silver */,pale:smooth(.20,.42,mix(lum,(g[0]+g[1]+g[2])/3,gr)),deep:o.deep||[.70,1.06],vary:o.vary??1,skin}}
const frac=x=>x-Math.floor(x),cell=(i,s)=>frac(Math.sin(i*127.1+s*311.7)*43758.5453)
const fill=(set,h,o)=>{const q=inkOf(h,o),{b,g,gr,roots,tips,st,sun,pale,deep:[d0,d1],vary,lift}=q,I=set.ink,n=I.length/INK,col=set.col?.length===n*4?set.col:new Float32Array(n*4),wS=st?mix(.022,.30,clamp(st.width)):1,C=[0,0,0],R=[0,0,0],E=[0,0,0]
 // The camera already sees skin through gaps between the fine hairs.
 // On dark hair a second full skin tint would dye the whole lock brown.
 if(q.skin&&set.mat.id===3){
  const root=roots?.lin||b,light=.30*root[0]+.59*root[1]+.11*root[2]
  const bounce=.30*q.skin[0]+.59*q.skin[1]+.11*q.skin[2]
  const absorb=smooth(.15,.04,light)
  // Keep the lift on the thinnest shafts. Scattered skylight is cooler.
  q.skin=q.skin.map((v,i)=>mix(v,.27*v+(i===2?.73:.63)*bounce+.10*root[i],absorb))
 }
 const skin=q.skin
 if(!SI.hairLoops?.ink(I,n,q,wS,col))for(let i=0,k=0,c=0;i<n;i++,k+=INK,c+=4){const nn=I[k],lock=I[k+2]*(I[k+2]<0?1-.15*pale:1+.9*pale)*vary/* between fair locks lies a half shade, not black */,u=I[k+3],L=I[k+4],v=clamp(1+nn*.12*vary+lock*.16,.45,1.7)*mix(d0,d1,u)*(1-.20*pale),w=(I[k+1]*.045+I[k+2]*.03)*vary
  let base=b;if(st){const x=I[k+5]/wS,j=Math.floor(x),f=x-j,nearer=cell(j+(f<.5?0:1),3.1),on=nearer<st.amount*(st.where==='all'?1:1.25);/* a streak is narrower than its cell and never quite even */if(on&&Math.abs(f<.5?f:1-f)<.30+.18*cell(j,7.7)&&(st.where==='all'||(st.where==='under'?u<.62:st.where==='top'?u>.45:Math.abs(I[k+5])<.62)))base=st.lin}
  C[0]=Math.max(.0022,base[0]*v*(1+w));C[1]=Math.max(.0018,base[1]*v);C[2]=Math.max(.0014,base[2]*v*(1-w));if(lift){const e=lift*u*u*(1+.35*nn);if(e>0){C[0]+=e*1.10;C[1]+=e*.92;C[2]+=e*.78}}if(I[k+9]>0){const e=.020*I[k+9]*smooth(.10,.01,C[1]);C[0]+=e*1.05;C[1]+=e*.92;C[2]+=e*.80}
  let t1=0,t2=127;const long=smooth(.8,2.6,L)*sun;for(let z=0;z<3;z++){R[z]=C[z]*(1-.38*long);E[z]=Math.min(1,C[z]*(1+.55*long*(z===0?1.05:z===1?1:.85)))}if(long>.02){t1=44;t2=32}
  if(roots){const len0=roots.cm*.1/Math.max(.05,L)*(1+nn*.10);t1=Math.max(1,Math.min(126,Math.round(len0*127)));/* Keep the regrowth colour on hair shorter than the undyed length. */
   const w0=126/127,tint=len0>w0?smooth(len0*.45,len0*1.35+.002,1)/smooth(w0*.45,w0*1.35+.002,1):1
   for(let z=0;z<3;z++){R[z]=Math.max(.0014,roots.lin[z]*v);if(tint<1)C[z]=mix(R[z],C[z],tint)}}
  if(tips){const share=tips.cm==null?.38:tips.cm*.1/Math.max(.05,L);t2=Math.max(0,Math.min(126,Math.round((1-share*(1+nn*.16+I[k+2]*.10))*127)));for(let z=0;z<3;z++)E[z]=Math.max(.0014,tips.lin[z]*v*(1+(z-1)*-w))}
  if(I[k+10]>0){/* one colour for a piece of a plait or a coil */const a=I[k+10]-1,s=roots?1-smooth(t1/127*.45,t1/127*1.35+.002,a):long>.02?.6*(1-a):0,e=tips?smooth(t2/127,mix(t2/127,1,.7),a):long>.02?.6*a:0;for(let z=0;z<3;z++)R[z]=C[z]=E[z]=mix(mix(C[z],R[z],s),E[z],e);t1=0;t2=127}
  const p=I[k+7];if(p>0&&skin){const lit=clamp(.40+.60*(C[0]+C[1]+C[2])/(skin[0]+skin[1]+skin[2]),.45,.95);for(let z=0;z<3;z++){const s=skin[z]*lit;R[z]=mix(R[z],s,p);C[z]=mix(C[z],s,p);E[z]=mix(E[z],s,p)}}
  for(let z=0;z<3;z++)col[c+z]=three(code(R[z]),code(C[z]),code(E[z]))
  const more=I[k+6],at=q.at,gp=gr<=0?0:clamp((gr*1.12-.04)*(1-.85*at*(1-clamp(more)))+(more>0?at*more*.30*smooth(0,.8,gr):0)+(more>0?more*.22*smooth(.05,.35,gr)*(gr<.95?1:0):more*gr*(1-gr))),sh=q.shine*(1+I[k+8])*(.55+.7*frac(nn*7.713+I[k+1]*3.17))*(p>0&&skin?1-.85*Math.min(1,p):1);col[c+3]=Math.round(clamp(sh)*63)*262144+Math.round(gp*15)*16384+t1*128+t2}
 set.col=col;const H=set.mat.hair||={};H.grey=[...g,3/Math.max(.004,b[0]+b[1]+b[2])];return set}
SI.ink={book:n=>new Float32Array(n*INK),size:INK,of:inkOf,fill,
 note:(I,m,n,w,lock,u,L,x,grey=0,pale=0)=>{const k=m*INK;I[k]=n;I[k+1]=w;I[k+2]=lock;I[k+3]=u;I[k+4]=L;I[k+5]=x;I[k+6]=grey;I[k+7]=pale},
 done:(set,h,o={})=>{fill(set,h,o);const own=o.keep||{};set.recolour=function(h2){return fill(this,{...h,...Object.fromEntries(['col','grey','greyCol','roots','tips','streaks','sun'].map(k=>[k,h2[k]])),greyAt:h2.greyAt,...(h2.shine!==undefined?{shine:h2.shine}:{}),...own},o)};return set},
 /* The colour the hair grows in: under a dye that is the colour of the roots. For stubble, the shade of the scalp, brows and lashes. */
 grown:h=>ofOne(h.roots,3)?.col||h.col||'#5b4632',
 /* Where a hair stands across the locks, from a place on the head (x to the side, z to the front, dm from the middle of the skull): round the crown, so that every lock keeps one number from root to tip. */
 across:(x,y,z)=>Math.atan2(x<0?Math.min(x,-.42):Math.max(x,.42),z)*.95+y*.05,
 /* The colour of the mass as one, for the ground under the hair and for cords and rolls made as surfaces. */
 /* The dye of a cord at a place, against the colour of its middle: factors for the corners of a surface. */
 along:h=>{const q=inkOf(h),{b,roots,tips}=q;return roots||tips?(a,L)=>{const s=roots?1-smooth(roots.cm*.1/L*.45,roots.cm*.1/L*1.35,a):0,x=tips?1-(tips.cm==null?.38:tips.cm*.1/L):2,e=tips?smooth(x,mix(x,1,.7),a):0;return[0,1,2].map(z=>{let v=b[z];if(s)v=mix(v,roots.lin[z],s);if(e)v=mix(v,tips.lin[z],e);return v/Math.max(.0018,b[z])})}:null},
 mean:(h,k=1,o={})=>{const q=inkOf(h,o);return q.b.map((v,i)=>Math.max(.0018,mix(v,q.g[i]*.85,q.gr)*k))}}
/* Curls that wind round a line: ringlets, corkscrews, the locks of a perm. list {pts, R(t) dm, turns, hairs, tone, ragged, x}. Every leader carries kids hairs; leaders of one line
   share its turn (see coil above). Returns a set still to be coloured with SI.ink.done. */
SI.wound=(r,list,{K=20,kids=20,width=.0018,id=3,loose=.3,u=()=>.55+.45*r(),fan=[.008,.010,.016,.3]}={})=>{const N=list.map(l=>Math.max(1,Math.round(l.hairs/kids))),total=N.reduce((a,b)=>a+b,0),P=new Float32Array(total*K*4),I=SI.ink.book(total);let m=0,at=0,most=1,rise=0
 list.forEach((l,q)=>{const path=SI.resample(l.pts,K);let L=0;for(let i=1;i<K;i++)L+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1],path[i][2]-path[i-1][2]);const turns=Math.max(.4,Math.abs(l.turns));rise+=L/turns/Math.max(.004,l.R(.5))/list.length;most=Math.max(most,turns*1.2)
  for(let i=0;i<N[q];i++){const e=1-(l.ragged??.04)*.6*i/N[q];for(let k=0;k<K;k++){const t=k/(K-1)*e,x=t*(K-1),a=Math.min(K-2,x|0),g=x-a,o=(m*K+k)*4;for(let d=0;d<3;d++)P[o+d]=path[a][d]+(path[a+1][d]-path[a][d])*g;P[o+3]=Math.max(.004,l.R(t))}SI.ink.note(I,m,normal(r),normal(r),l.tone||0,u(r),L,l.x??at);m++}at+=.17})
 const set={P,K,ink:I,mat:{kind:'hair',id,hair:{kids,coil:width,segs:Math.round(clamp(most*12,30,230)),spring:[1,Math.max(.4,rise),clamp(loose,.05,1),.02],fan,deep:1,fly:.05,vary:.34}}};return SI.asRopes?SI.asRopes(set,list.map(l=>({pts:l.pts,w:t=>2*l.R(t),kind:'ring',turns:l.turns,hand:l.turns<0?-1:1}))):set}
/* Hairs that go their own way: copies of combed hairs that lift off the mass and cross their neighbours, written behind the first m strands of P and I (which must have room). c the middle of the head, size against a
   grown head, lift dm: how far the boldest stand off. Returns the new number of strands. */
SI.strays=(P,I,K,m,count,r,c,{size=1,lift=.075,side=.06}={})=>{const S=SI.ink.size,all=m;if(!all)return m;const fast=SI.hairLoops?.strays(P,I,K,m,count,r,c,{size,lift,side});if(fast)return fast;for(let i=0;i<count;i++){const q=Math.floor(r()*all),a=q*K*4,o=m*K*4;let L=0;for(let k=1;k<K;k++)L+=Math.hypot(P[a+k*4]-P[a+k*4-4],P[a+k*4+1]-P[a+k*4-3],P[a+k*4+2]-P[a+k*4-2]);if(L<.12||I[q*S+3]<.45)continue
  const from=r()*.55,up=lift*size*(.12+.88*r()**2.2)*clamp(L/.8),sd=normal(r)*side*size*clamp(L/.8),f=1.5+3*r(),ph=r()*6.28,wv=.012*size*r(),thin=.55+.3*r(),end=.7+.3*r();for(let k=0;k<K;k++){const t=k/(K-1)*end,x=t*(K-1),j=Math.min(K-2,x|0),g=x-j,e=a+j*4,z=o+k*4,px=P[e]+(P[e+4]-P[e])*g,py=P[e+1]+(P[e+5]-P[e+1])*g,pz=P[e+2]+(P[e+6]-P[e+2])*g;let nx=px-c[0],ny=(py-c[1])*(py<c[1]?.25:1),nz=pz-c[2],l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const i1=a+Math.min(K-1,j+1)*4;let tx=P[i1]-P[i1-4],ty=P[i1+1]-P[i1-3],tz=P[i1+2]-P[i1-2];l=Math.hypot(tx,ty,tz)||1;const sx=(ny*tz-nz*ty)/l,sy=(nz*tx-nx*tz)/l,sz=(nx*ty-ny*tx)/l,w=smooth(from,from+.7,t),h=up*w,b=sd*w*w+Math.sin(t*f*3+ph)*wv*smooth(0,.3,t)
    P[z]=px+nx*h+sx*b;P[z+1]=py+ny*h+sy*b;P[z+2]=pz+nz*h+sz*b;P[z+3]=P[a+k*4+3]*thin}
  for(let s=0;s<S;s++)I[m*S+s]=I[q*S+s];I[m*S+3]=Math.max(.85,I[m*S+3]);m++}
 return m}
/* Hair that comes out from under a hat, the first m strands of P and I. What lies on the head is pressed flat there, and what hangs from the brim would end like the fringe of a shawl, all at one height: nobody's hair does.
   It thins out instead: few hairs keep their whole length, the rest end where they like, the hair before the ear soonest; and it falls in locks, each drawing together towards its tip and leaning its own way.
   c the middle of the head, Z forwards; from[i]: the point of strand i, counted from the root, where it leaves the head, or below 0 when it does not tell: then it is where the hat ends. */
SI.fromUnderHat=(ctx,P,I,K,m,r,c,Z,size,from)=>{if(!ctx.covers.length||SI.hairLoops?.unhat(ctx,P,I,K,m,r,c,Z,size,from))return;const n=ctx.noise,S=SI.ink.size,D=new Float32Array(K),Q=new Float32Array(K*4),X=SI.unit([Z[2],0,-Z[0]]),wide=.15
 for(let i=0;i<m;i++){const a=i*K*4,u=r(),deep=k=>ctx.covered([P[a+k*4],P[a+k*4+1],P[a+k*4+2]]);if(deep(K-1)>-.02)continue;let k=Math.min(K-2,Math.floor(from?from[i]:-1));if(k<0){k=K-2;while(k>0&&deep(k)<-.35)k--}let all=0;D[0]=0;for(let k=1;k<K;k++){const o=a+k*4;D[k]=all+=Math.hypot(P[o]-P[o-4],P[o+1]-P[o-3],P[o+2]-P[o-2])}const free=all-D[k];if(free<.18*size)continue
  const o=a+k*4,px=(P[o]-c[0])*X[0]+(P[o+2]-c[2])*X[2],pz=((P[o]-c[0])*Z[0]+(P[o+1]-c[1])*Z[1]+(P[o+2]-c[2])*Z[2])/size,az=Math.atan2(px/size,pz),j=Math.floor(az/wide),own=n(j*7.31+3,2.7),lean=n(j*5.17+9,6.1)-.5,mid=(j+.5+(own-.5)*.7)*wide,fore=smooth(.25,.75,pz),most=Math.min(free,1.3*size)
  const less=clamp(.66*u**1.15+.55*Math.max(0,n(j*3.9+31,4.4)-.45)+.22*fore,0,.86)*most,t1=(all-less)/all,left=free-less,pull=clamp((mid-az)*.62+lean*.16,-.13,.13)*size*smooth(.08,.7,left/size),wave=.020*size*(own-.35),R=Math.hypot(px,pz*size)||1,tx=(X[0]*pz*size-Z[0]*px)/R,tz=(X[2]*pz*size-Z[2]*px)/R
  for(let j=0,q=0;j<K;j++){const t=all*t1*j/(K-1);while(q<K-2&&D[q+1]<t)q++;const f=clamp((t-D[q])/(D[q+1]-D[q]||1)),e=a+q*4,z=j*4;for(let d=0;d<4;d++)Q[z+d]=P[e+d]+(P[e+4+d]-P[e+d])*f;const v=clamp((t-D[k])/left);if(v>0){const s=pull*v**1.4+wave*Math.sin(v*5+own*6)*v;Q[z]+=tx*s;Q[z+2]+=tz*s;Q[z+3]*=1-.6*smooth(.2,1,v)}}
  for(let j=0;j<K*4;j++)P[a+j]=Q[j];I[i*S+4]*=t1}}
// Colour of one strand on its own, for whoever wants plain numbers: the base varied in lightness and warmth, white hairs mixed in one by one.
SI.strandColour=(o,r)=>{const b=linear(o.col||'#5b4632'),grey=linear(o.greyCol||'#b9b4ab'),g=r()<clamp((o.grey||0)*1.15-.05),v=1+normal(r)*.16,w=normal(r)*.05,c=g?(l=>grey.map(x=>x*l))(.8+.35*r()):b.map((x,i)=>Math.max(.002,x*v*(1+[w,0,-w][i])));return[...c,(o.shine??.14)*(.7+.6*r())]}
}
