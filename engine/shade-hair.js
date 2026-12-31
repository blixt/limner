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
SI.shade.hairVertex=`uniform sampler2D pts,cols;uniform int K,kids,segs;uniform mat4 M;uniform vec3 eye,ray;uniform vec4 grey;uniform float persp,fat,px,swell,vary,coil;uniform vec4 fan,spring,ways;
out vec3 P;out vec3 T;out vec3 S;out vec4 C;out float along;out float side;out float cover;out float own;
uint stir(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
float dice(uint s,uint k){return float(stir(s*0x9E3779B9u+k*0x85EBCA6Bu+0x51ED27u)>>8)/16777216.;}
vec3 three(float v){float a=floor(v/65536.),b=floor((v-a*65536.)/256.);vec3 q=vec3(a,b,v-a*65536.-b*256.)/255.;return q*q*q;}
void main(){
  int hair=gl_InstanceID/kids,kid=gl_InstanceID-hair*kids,W=textureSize(pts,0).x,per=W/K;ivec2 at=ivec2((hair%per)*K,hair/per);uint hid=uint(hair)*64u,id=hid+uint(kid);side=float(gl_VertexID&1)*2.-1.;
  float t=float(gl_VertexID/2)/float(segs-1),len=kid==0?1.:1.-fan.w*pow(dice(id,1u),1.5),f=t*len*float(K-1);int i=min(int(f),K-2);float u=f-float(i);along=t;
  vec4 b=texelFetch(pts,at+ivec2(i,0),0),c=texelFetch(pts,at+ivec2(i+1,0),0);vec3 a=i>0?texelFetch(pts,at+ivec2(i-1,0),0).xyz:b.xyz*2.-c.xyz,e=i<K-2?texelFetch(pts,at+ivec2(i+2,0),0).xyz:c.xyz*2.-b.xyz;
  vec3 m1=(c.xyz-a)*.5,m2=(e-b.xyz)*.5;float u2=u*u,u3=u2*u;vec3 p=b.xyz*(2.*u3-3.*u2+1.)+m1*(u3-2.*u2+u)+c.xyz*(3.*u2-2.*u3)+m2*(u3-u2);
  vec3 dp=b.xyz*(6.*u2-6.*u)+m1*(3.*u2-4.*u+1.)+c.xyz*(6.*u-6.*u2)+m2*(3.*u2-2.*u);T=normalize(dp+vec3(1e-7));float w=mix(b.w,c.w,u),wound=0.,turned=0.;
  if(coil>0.){/* the width tells how wide the curl is; how often it turns follows from that */wound=w;turned=texelFetch(pts,at+ivec2(K/2,0),0).w*spring.y;w=coil*(.75+.5*dice(id,21u))*(1.-.6*smoothstep(.75,1.,t));}
  else if(kids>1&&t*len<1.){/* the ends of the leader's own taper belong to the leader; a shorter hair thins out at its own end */float tf=t*float(K-1);int j=min(int(tf),K-2);w=mix(texelFetch(pts,at+ivec2(j,0),0).w,texelFetch(pts,at+ivec2(j+1,0),0).w,tf-float(j));}
  if(kids>1||spring.x>0.){
    vec3 q0=texelFetch(pts,at,0).xyz,q1=texelFetch(pts,at+ivec2(K/2,0),0).xyz,q2=texelFetch(pts,at+ivec2(K-1,0),0).xyz,d1=q1-q0,d2=q2-q1;float L=length(d1)+length(d2);
    vec3 ref=cross(d1,d2);if(dot(ref,ref)<.0004*L*L*L*L)ref=cross(d1+d2,vec3(.31,.21,.93));vec3 A=normalize(ref-T*dot(ref,T)+vec3(1e-7)),B=cross(T,A);
    float tl=t*len;
    if(kid>0){float R=mix(mix(fan.x,fan.y,smoothstep(0.,.35,tl)),fan.z,smoothstep(.45,1.,tl)),g=dice(id,2u)*6.2832,r=sqrt(dice(id,3u))*R;w*=ways.x;
      if(dice(id,4u)<ways.y){r=R*(1.+3.*dice(id,5u))*(.3+tl*1.4);w*=.7;}
      p+=A*(cos(g)*r)+B*(sin(g)*r*ways.w);
      if(ways.z>0.){float h1=dice(id,6u)*6.2832,h2=dice(id,7u)*6.2832,wa=ways.z*smoothstep(.0,.5,tl);p+=(A*sin(tl*5.3+h1)+B*sin(tl*4.1+h2)*ways.w)*wa;}}
    if(spring.x>0.){/* one place, one curl: leaders on the same line wind together */uint sp=floatBitsToUint(q0.x*17.31+q0.y*31.7+q0.z*7.77);float h=dice(sp,11u),h2=dice(sp,12u),turns=L/max(1e-4,(coil>0.?turned:spring.y)*(.8+.4*dice(sp,13u))),hand=h<.5?-1.:1.,own1=kid==0?0.:(dice(id,14u)-.5)*spring.z*6.2832,
      ph=hand*(turns*tl*6.2832+.7*sin(tl*turns*1.7+h2*6.28))+h2*6.2832+own1,on=smoothstep(spring.w*.3,max(spring.w,.001),tl+.0001),R=(coil>0.?wound*(.92+.16*dice(id,22u)):min(spring.x,L*.34+.0012)*(.7+.6*h2))*(1.+.25*sin(tl*turns*2.3+h*40.))*(kid==0?1.:.86+.28*dice(id,15u)),flat1=.75+.25*dice(sp,16u);
      p+=(A*cos(ph)+B*sin(ph)*flat1)*R*on;T=normalize(T*L+(B*cos(ph)*flat1-A*sin(ph))*R*on*hand*turns*6.2832+vec3(1e-7));}}
  vec3 v=normalize(mix(ray,eye-p,persp));S=normalize(cross(T,v)+vec3(1e-6));float want=max(w*fat,swell),half_=max(want,px);cover=want/px;P=p+S*side*half_;own=dice(id,8u);
  int cw=textureSize(cols,0).x;C=texelFetch(cols,ivec2(hair%cw,hair/cw),0);
  if(C.r>=65536.){/* packed by SI.ink: the colours of root, middle and tip, where they pass into each other, how many hairs are white */vec3 r=three(C.r),g=three(C.g),l=three(C.b);float n=C.a,sh=floor(n/262144.);n-=sh*262144.;float gp=floor(n/16384.);n-=gp*16384.;float a1=floor(n/128.);n-=a1*128.;a1/=127.;float a2=n/127.,tl=t*len;
    vec3 k=vec3(r.y,g.y,l.y);if(a1>0.)k=mix(vec3(r.x,g.x,l.x),k,smoothstep(a1*.45,a1*1.35+.002,tl));if(a2<.995)k=mix(k,vec3(r.z,g.z,l.z),smoothstep(a2,mix(a2,1.,.7),tl));C=vec4(k,sh/63.);
    /* a head that begins to go grey has many hairs a little faded and hardly one that is white */if(gp>0.){float w=gp/15.,e=mix(.50,1.,w);if(dice(id,9u)<w/e){float f=clamp((k.r+k.g+k.b)/3.*grey.w,.45,1.35);vec3 g=grey.rgb*(.74+.26*dice(id,10u))*f;/* a white hair has no colour of its own to give: the lighter it stands, the less */g=mix(g,vec3(1.035,1.,.935)*dot(g,vec3(.30,.59,.11)),.15+.75*smoothstep(.85,1.25,f));C.rgb=mix(k*mix(1.,.75,e),g,e*(.97-.10*dice(id,17u)));}}}
  if(kids>1)C.rgb*=1.+(own-.5)*vary;
  gl_Position=M*vec4(P,1.);}`
/* What mat.hair says, for one set of strands. */
SI.shade.hairUse=(gl,u,s,full)=>{const h=s.q.hair||{},kids=full?Math.max(1,Math.min(64,h.kids|0||1)):1,segs=full?Math.max(2,h.segs|0||s.K):Math.min(s.K,h.kids>1||h.spring?Math.max(6,Math.ceil(s.K*.6)):s.K),v4=(n,a)=>u[n]!==undefined&&gl.uniform4fv(u[n],a),f1=(n,a)=>u[n]!==undefined&&gl.uniform1f(u[n],a)
 gl.uniform1i(u.K,s.K);gl.uniform1i(u.kids,kids);gl.uniform1i(u.segs,segs);v4('fan',h.fan||[0,0,0,0]);v4('spring',full&&h.spring||[0,1,0,0]);v4('ways',[h.thin??1,h.fly??.03,h.wander||0,h.deep??.6]);f1('swell',full?0:h.swell||0);f1('vary',h.vary??.18);f1('coil',h.coil||0);v4('grey',h.grey||[.5,.48,.44,1]);return[segs*2,s.N*kids]}
SI.shade.hairSurface=`in vec3 P;in vec3 T;in vec3 S;in vec4 C;in float along;in float side;in float cover;in float own;uniform vec3 eye;uniform float kind,part,lies;
/* which samples a thin hair leaves out is counted along the hair: counted in rows and columns, a fine line would vanish wherever it runs in the wrong one, and come out as dashes */
void main(){if(lies>0.){/* hair on the body (mat.lies): a thread of colour on the skin, as strong as the part of the pixel it covers */oAlb=vec4(C.rgb,min(1.,cover*.92));return;}if(cover<.98){vec2 w=vec2(abs(dFdx(along)),abs(dFdy(along)));int j=int(w.x>w.y?gl_FragCoord.x:gl_FragCoord.y)+int(own*8.),k=(j&1)*2+((j>>1)&1);if((float(k)+.35+.3*own)*.25>cover)discard;}
  vec3 v=normalize(eye-P);vec3 n=normalize(cross(S,T));if(dot(n,v)<0.)n=-n;n=normalize(n+S*side*.65);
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
const fill=(set,h,o)=>{const q=inkOf(h,o),{b,g,gr,roots,tips,st,sun,pale,deep:[d0,d1],vary,skin,lift}=q,I=set.ink,n=I.length/INK,col=set.col?.length===n*4?set.col:new Float32Array(n*4),wS=st?mix(.022,.30,clamp(st.width)):1,C=[0,0,0],R=[0,0,0],E=[0,0,0]
 if(!SI.hairLoops?.ink(I,n,q,wS,col))for(let i=0,k=0,c=0;i<n;i++,k+=INK,c+=4){const nn=I[k],lock=I[k+2]*(I[k+2]<0?1-.15*pale:1+.9*pale)*vary/* between fair locks lies a half shade, not black */,u=I[k+3],L=I[k+4],v=clamp(1+nn*.12*vary+lock*.16,.45,1.7)*mix(d0,d1,u)*(1-.20*pale),w=(I[k+1]*.045+I[k+2]*.03)*vary
  let base=b;if(st){const x=I[k+5]/wS,j=Math.floor(x),f=x-j,nearer=cell(j+(f<.5?0:1),3.1),on=nearer<st.amount*(st.where==='all'?1:1.25);/* a streak is narrower than its cell and never quite even */if(on&&Math.abs(f<.5?f:1-f)<.30+.18*cell(j,7.7)&&(st.where==='all'||(st.where==='under'?u<.62:st.where==='top'?u>.45:Math.abs(I[k+5])<.62)))base=st.lin}
  C[0]=Math.max(.0022,base[0]*v*(1+w));C[1]=Math.max(.0018,base[1]*v);C[2]=Math.max(.0014,base[2]*v*(1-w));if(lift){const e=lift*u*u*(1+.35*nn);if(e>0){C[0]+=e*1.10;C[1]+=e*.92;C[2]+=e*.78}}if(I[k+9]>0){const e=.020*I[k+9]*smooth(.10,.01,C[1]);C[0]+=e*1.05;C[1]+=e*.92;C[2]+=e*.80}
  let t1=0,t2=127;const long=smooth(.8,2.6,L)*sun;for(let z=0;z<3;z++){R[z]=C[z]*(1-.38*long);E[z]=Math.min(1,C[z]*(1+.55*long*(z===0?1.05:z===1?1:.85)))}if(long>.02){t1=44;t2=32}
  if(roots){const len0=roots.cm*.1/Math.max(.05,L)*(1+nn*.10);t1=Math.max(1,Math.min(126,Math.round(len0*127)));for(let z=0;z<3;z++)R[z]=Math.max(.0014,roots.lin[z]*v)}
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
