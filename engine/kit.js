/* THE SHARED KIT: SI.kit. Nine building blocks from which every medium is laid down the way it really was (needs gpu.js and pixels.js; nothing is made before it is called).
   A medium is STROKES x TIP x LAYER x LIGHT: where the hand goes, what the tool leaves, what is left lying there, and the lamps of the photographer. With examples, costs and traps: docs/ENGINE.md, "The shared kit".

   Rules: sizes in mm, heights in microns (mm: always how wide the sheet is); all colours in linear light until end(); row 0 is the top; an angle of 0 points right and grows downwards; chance from numbers you hand in (seed), never the clock.
   Textures come from the pool of pixels.js: work inside SI.px.work(() => {...}), then everything is given back by itself.

   1 tooth(w, h, {mm, seed, kind, um, ...}) -> T {a, b, z, w, h, mm, ppm}     the support as a tool feels it: 8 heights in every pixel as ranks 0..1 (a, b), and the same surface in microns (z: r, and in g how steep it is inside the pixel)
       kinds: laid wove smooth ingres board kozo xuan mill stone canvas silk gesso plaster lime hide parchment clay wood, or {rise: 'float rise(vec2 mm){...}'} of your own
     paper(T, {col, ...}) -> linear rgb      the colour of a sheet: clouds, fibres, hairs, specks (bits(rgb, list, {mm}): dust and hairs on anything)         height(T) -> a height of your own to work on (starts as T.z)
   2 new List(nodes = 12), .add(points in mm, {w, shape, press, um, pot, load, ...}), .dab(x, y, {...})       strokes from a list       ribbons(list, tip, {to, mm, T, pots, set, blend, wet})
       tips: line brush wet stick cut, or GLSL of your own
   3 hatch({want, have, way, tip, to, mm, pitch, len, half, ...})     thousands of strokes the card puts where tone is missing
   4 new Powder(w, h, T, {many}): pull hatch press rub lift fill tone see free          what dry sticks leave
   5 coat(w, h, 'paint' | 'ink'), pot(colour), pots.name, mix(colour, pots), lay(base, coat, {height, gloss, fill}), wash(coat, mask, pot, {...}), glaze(rgb, pot, um)       everything that is laid on wet
   6 light(rgb, z, {mm, lamps, gloss | alpha, metal, varnish, ...})
   7 smear(texture(s), {way, along, across, mask, keep, mm})       8 planes(field, {at, mm, brush, hand, soft, mask})       9 wear({layers, z, cracks, losses, grime, guard, mm, seed})
     end(rgb, {kind, seed}) -> canvas       the last pass: from linear light to the file, with the lens and the grain of the camera. The only reading back there is
     warm(['tooth:laid', 'ribbons:brush', ...] | () => {...})        orders a medium's programs before they are needed */
{
const G=SI.gpu,X=SI.px,K=SI.kit={}
// ------------------------------------------------------------------------------------------------ words for every program
/* evenly/bellof: from chance with unit spread to 0..1 and back.   tn(p, s): smooth chance with unit spread, one feature per unit of p; s: which one.   fade(cell): what is left of streaks of this size (mm) at this resolution.
   box(v, h, px): share of a pixel px wide, v away from the middle, that a stroke of half width h covers.   band(v, c, h, px): the same for a stripe round c. */
const OWN=`
uniform sampler2D grit;uniform float ppm;
float hashed(ivec2 i,uint s){return float(seeded(uint(i.x+32768),uint(i.y+32768),s)>>8)/16777216.;}
float evenly(float x){return 1./(1.+exp(-1.7*x));}
vec4 evenly(vec4 x){return 1./(1.+exp(-1.7*x));}
float bellof(float u){u=clamp(u,2e-4,.9998);return log(u/(1.-u))*.5882;}
vec4 bellof(vec4 u){u=clamp(u,2e-4,.9998);return log(u/(1.-u))*.5882;}
const vec2 TURN_[4]=vec2[4](vec2(.9394,.3429),vec2(.3342,.9425),vec2(-.6737,.7390),vec2(-.7259,-.6878));
float tn(vec2 p,uint s){uint h=mixed(s*2654435769u+77u);vec2 c=TURN_[h&3u];return textureLod(grit,(vec2(c.x*p.x-c.y*p.y,c.y*p.x+c.x*p.y)+vec2((h>>4)&255u,(h>>12)&255u))/256.,0.)[(h>>2)&3u];}
float fade(float cell){return inversesqrt(1.+1./(ppm*cell));}
float box(float v,float h,float px){return max(0.,min(v+.5*px,h)-max(v-.5*px,-h))/px;}
float band(float v,float c,float h,float px){return box(v-c,h,px);}
vec3 film(vec3 g,vec3 K,vec3 S){vec3 x=max(sqrt(K*(K+2.*S)),1e-4),c=x/tanh(min(x,20.));return (S-g*(S+K-c))/(S+K-g*S+c);}
float share(vec4 a,vec4 b,float q,float soft){if(q<=0.)return 0.;soft=max(min(soft,min(q,1.-q)),1e-3);vec4 r=vec4(1.-q-soft),t=vec4(1.-q+soft);return dot(smoothstep(r,t,a)+smoothstep(r,t,b),vec4(.125));}
vec4 cells(vec2 p,float size,uint seed){p/=size;ivec2 i=ivec2(floor(p));float d=1e9;vec4 o=vec4(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 c=i+ivec2(x,y);vec2 e=vec2(c)+.15+.7*vec2(hashed(c,seed),hashed(c,seed+1u))-p;float l=dot(e,e);if(l<d){d=l;o=vec4(e*size,sqrt(l)*size,hashed(c,seed+2u));}}return o;}
float woven(vec2 p,vec2 per,float uneven,float twill,uint s,out ivec3 id){vec2 q=p*per;q+=vec2(.32*tn(vec2(q.x/9.,p.y/28.),s+1u),.32*tn(vec2(q.y/9.,p.x/28.),s+2u));vec2 c=floor(q),f=q-c-.5;ivec2 k=ivec2(c);
 float a=.5*clamp(1.+uneven*(.8*tn(vec2(c.x*3.71,p.y/12.),s+3u)+.6*(2.*hashed(k.xx,s)-1.)),.55,1.5),b=.5*clamp(1.+uneven*(.8*tn(vec2(c.y*3.71+99.,p.x/12.),s+4u)+.6*(2.*hashed(k.yy,s+9u)-1.)),.55,1.5);
 bool up=twill>.5?((k.x+k.y)&3)<2:((k.x+k.y)&1)==0;float z=up?1.:-1.,x=f.x/a,y=f.y/b,A=x*x<1.?sqrt(1.-x*x)*a*2.+.7*z*cos(3.14159*f.y):-1.3,B=y*y<1.?sqrt(1.-y*y)*b*2.-.7*z*cos(3.14159*f.x):-1.3;id=ivec3(k,A>B?1:0);return max(A,B);}
`
const WORDS=X.glsl.base+X.glsl.colour+OWN
const hash=(...a)=>SI.support.hash(...a),lin=c=>typeof c==='string'?SI.linear(c):[...c],clamp=SI.clamp
/* Four fields of smooth chance on an endless tile: 256 places across, four texels each. */
const grit=()=>G.keep('kit grit',()=>{const q=G.pass(X.glsl.base+X.glsl.spline+`out vec4 o;vec4 at(ivec2 i){i&=255;uint s=seeded(uint(i.x),uint(i.y),20261227u);float a=bell(s),b=bell(s),c=bell(s),d=bell(s);return vec4(a,b,c,d);}
 void main(){vec2 p=(gl_FragCoord.xy-.5)/4.,b=floor(p);vec4 u=bspline(p.x-b.x),v=bspline(p.y-b.y),s=vec4(0);for(int y=0;y<4;y++)for(int x=0;x<4;x++)s+=u[x]*v[y]*at(ivec2(b)+ivec2(x-1,y-1));o=s*2.087;}`,{to:G.tex(1024,1024,'rgba16f',null,{linear:true,repeat:true})});return q})
const size=t=>[t.w,t.h],half={linear:true}
/* Every program of the kit is made here: it gets what it speaks of, and no more. */
const uses=/\btn\(|\bwoven\(|\bgrit\b/,spoken=new Map(),nothing=()=>G.keep('kit nothing',()=>G.tex(1,1,'rgba8',new Uint8Array(4)))
/* A sampler nobody fills keeps looking where it looked last time, which may be the very texture that is being drawn into (then the card draws nothing at all): so what is not handed over is empty. */
const given=(from,code)=>{let names=spoken.get(code);if(!names){names=[...code.matchAll(/uniform\s+sampler2D\s+([^;]+);/g)].flatMap(m=>m[1].split(',').map(n=>n.trim())).filter(n=>n!=='grit');if(uses.test(code))names.push('grit');spoken.set(code,names)}const o={...from};for(const n of names)if(!o[n])o[n]=n==='grit'?grit():nothing();return o}
/* map(w, h, code, {in, set, fmt, mm}) and pass(code, {to, in, set, blend, mm}): programs of your own with the words of the kit in them (as SI.px.map: "vec4 at(ivec2 q)"; as SI.gpu.pass: your own outs and main). ppm is known when mm is given. */
const pass=(code,{to,in:from={},set={},ppm,mm,...o})=>G.pass(WORDS+X.declare(from,code)+code,{to,in:given(from,code),set:{ppm:ppm??(mm?(Array.isArray(to)?to[0]:to).w/mm:1),...set},...o})
const tmp=(w,h,fmt='rgba16f',o)=>X.tmp(w,h,fmt,{linear:true,...o})
/* for programs of your own that K.map and K.pass cannot make (many shapes at once, with SI.gpu.draw): the words of the kit, and the textures a program speaks of, with an empty one for whatever was not handed over */K.words=WORDS;K.given=given
const map=(w,h,code,{fmt,to,...o}={})=>pass('layout(location=0)out vec4 o;'+code+'\nvoid main(){o=at(ivec2(gl_FragCoord.xy));}',{to:to||tmp(w,h,fmt),...o});K.pass=pass;K.map=map
/* draw(vertex, fragment, {to, in, set, mm, n, times, blend}): many small shapes with a vertex program of your own (as SI.gpu.draw), with the words of the kit in both programs. */
K.draw=(vs,fs,{to,in:from={},set={},ppm,mm,...o})=>G.draw(WORDS+X.declare(from,vs)+vs,WORDS+X.declare(from,fs)+fs,{to,in:given(from,vs+fs),set:{ppm:ppm??(mm?(Array.isArray(to)?to[0]:to).w/mm:1),...set},...o})
const empty=(...list)=>{for(const t of list.flat())G.pass('out vec4 o;void main(){o=vec4(0);}',{to:t})}
/* flat(w, h, colour): one colour everywhere.   copy(t): a texture of your own with the same in it. */
K.flat=(w,h,c)=>map(w,h,'uniform vec3 c;vec4 at(ivec2 q){return vec4(c,1);}',{set:{c:lin(c)}})
K.copy=(t,fmt=t.fmt)=>map(t.w,t.h,'vec4 at(ivec2 q){return texelFetch(t,q,0);}',{in:{t},fmt})
const colourOr=(w,h,c)=>c?.t?c:K.flat(w,h,c)
const ppmOf=(t,mm)=>{if(!(mm>0))throw Error('SI.kit: say how wide the sheet is (mm)');return t.w/mm}
// ------------------------------------------------------------------------------------------------ 1 tooth
/* Fibres of paper on an endless tile of 25.6 mm: r the short ones of beaten rag or pulp, g the long ones of mulberry. */
const FIBRES=[2600,420],fibres=()=>G.keep('kit fibres',()=>{const t=G.tex(1024,1024,'rg16f',null,{linear:true,repeat:true}),n=FIBRES[0]+FIBRES[1];empty(t);
 G.draw(X.glsl.base+`flat out vec3 k;out vec2 at;void main(){int id=gl_InstanceID/4,c=gl_InstanceID&3,j=gl_VertexID>>1;bool far=id>=${FIBRES[0]};uint s=seeded(uint(id),5u,91u);vec2 p=vec2(rnd(s),rnd(s))*25.6;float a=rnd(s)*6.2832,L=far?4.+7.*rnd(s):.4+2.1*rnd(s)*rnd(s),w=far?.022+.03*rnd(s):.012+.018*rnd(s),bend=(rnd(s)-.5)*(far?2.4:1.6),wave=(rnd(s)-.5)*1.6,ph=rnd(s)*6.28;vec2 q=p,t=vec2(cos(a),sin(a));float ds=L/11.;
 for(int i=0;i<=j;i++){float b=a+bend*float(i)/11.+wave*sin(ph+float(i)*.9);t=vec2(cos(b),sin(b));if(i<j)q+=t*ds;}float sd=float(gl_VertexID&1)*2.-1.;at=vec2(float(j)/11.,sd);k=vec3(w,far?1.:0.,.5+.5*rnd(s));vec2 P=q+vec2(-t.y,t.x)*sd*(w+.025),o=vec2(p.x>12.8?-25.6:25.6,p.y>12.8?-25.6:25.6);P+=vec2(c&1,c>>1)*o;gl_Position=vec4(P/25.6*2.-1.,0,1);}`,
 `flat in vec3 k;in vec2 at;out vec4 o;void main(){float v=abs(at.y)*(k.x+.025),d=clamp((k.x-v)/.025+.5,0.,1.)*k.z*smoothstep(0.,.08,min(at.x,1.-at.x));o=k.y>.5?vec4(0,d,0,1):vec4(d,0,0,1);}`,{to:t,n:24,times:n*4,blend:'add'});return t})
/* n(p, cell, amp, s): one size of roughness. What is too fine for the eight places in a pixel is not guessed at but spread evenly over them (fine_), so that the grain of a coarse picture is as quiet as it should be. */
const RISE=WORDS+`uniform sampler2D fib;uniform vec2 o_;float fine_,steep_;
void unseen(float amp,float cell,float u){fine_+=amp*amp*u;steep_+=amp*amp*u*2.6/(cell*cell);}
float n(vec2 p,float c,float amp,uint s){float u=smoothstep(2.2,4.6,1./(ppm*c));unseen(amp,c,u);return amp*sqrt(1.-u)*tn((p+o_)/c,s);}
float fibre(vec2 p,float amp){float u=smoothstep(2.2,4.6,1./(ppm*.05));unseen(amp,.05,u);return amp*sqrt(1.-u)*(texture(fib,(p+o_)/25.6).r-.17)/.27;}
float longs(vec2 p,float amp){float u=smoothstep(2.2,4.6,1./(ppm*.07));unseen(amp,.07,u);return amp*sqrt(1.-u)*(texture(fib,(p+o_)/25.6).g-.15)/.26;}
float pits(vec2 p,float per,float lo,float hi,float amp,uint s){float g=10./sqrt(per);vec4 c=cells(p+o_,g,s);float r=mix(lo,hi,c.w*c.w)*.5,d=c.z/r;return -amp*max(0.,1.-d*d);}
float wires(vec2 p,float ribs,float chain,float k,uint s){float y=(p.y+o_.y)/ribs;y+=.16*tn(vec2(y/7.,p.x/70.),s+1u);float i=floor(y),x=(p.x+o_.x)/chain,j=floor(x),e=(x-j-.5-.12*(hashed(ivec2(int(j),3),s)-.5))*chain+.25*tn(vec2(p.y/30.,j),s+2u);
 return k*(.42*(1.+.35*(hashed(ivec2(int(i),7),s)*2.-1.))*cos(6.28319*(y-i))-(chain>1.?1.3*exp(-e*e/.30)*(.7+.3*tn(vec2(p.y/3.,j),s+3u)):0.));}
float rise(vec2 p);
`
/* coarse: how large the felt is (1 usual; the finest grain stays).  pitch: mm from grain to grain (stone; New York .20).  kind: code of its rise (any unit), its usual roughness in microns (um: how far the heights spread) and the numbers it can be told. */
const R3='uniform float felt,coarse,hair,wire,ribs,chain;uniform bool upright;'
const KINDS=K.kinds={
 laid:[14,{felt:1,coarse:1,hair:.35,wire:1,ribs:1.2,chain:25.5,upright:false},R3+'float rise(vec2 p){vec2 q=upright?p.yx:p;return felt*(n(p,.07*min(coarse,1.),.80,1u)+n(p,.15*coarse,.60,2u)+n(p,.45*coarse,.30,3u)+n(p,7.,.15,4u))+fibre(p,hair)+wires(q,ribs,chain,wire,9u);}'],
 wove:[9,{felt:1,coarse:1,hair:.4,wire:.12,ribs:.8,chain:0,upright:false},R3+'float rise(vec2 p){return felt*(n(p,.07*min(coarse,1.),.80,1u)+n(p,.15*coarse,.60,2u)+n(p,.5*coarse,.32,3u)+n(p,2.2,.14,4u))+fibre(p,hair)+wires(p,ribs,0.,wire,9u)+wires(p.yx,ribs,0.,wire,19u);}'],
 smooth:[3,{felt:1,coarse:1,hair:.5,wire:0,ribs:1,chain:0,upright:false},R3+'float rise(vec2 p){return felt*(n(p,.06*min(coarse,1.),.80,1u)+n(p,.12*coarse,.40,2u)+n(p,.8*coarse,.18,3u))+fibre(p,hair);}'],
 ingres:[16,{felt:1,coarse:1,hair:.3,wire:1.5,ribs:1.1,chain:27,upright:false},R3+'float rise(vec2 p){vec2 q=upright?p.yx:p;return felt*(n(p,.08*min(coarse,1.),.70,1u)+n(p,.17*coarse,.55,2u)+n(p,.5*coarse,.25,3u))+fibre(p,hair)+wires(q,ribs,chain,wire,9u);}'],
 board:[14,{felt:1,coarse:1,hair:.35,wire:0,ribs:1,chain:0,upright:false},R3+'float rise(vec2 p){return felt*(n(p,.09*min(coarse,1.),.60,1u)+n(p,.28*coarse,.70,2u)+n(p,.9*coarse,.35,3u))+fibre(p,hair);}'],
 kozo:[12,{felt:1,coarse:1,hair:1,wire:.35,ribs:.95,chain:30,upright:false},R3+'float rise(vec2 p){vec2 q=upright?p.yx:p;return felt*(n(p,.06*min(coarse,1.),.55,1u)+n(p*vec2(.6,1.35),.17*coarse,.66,2u)+n(p*vec2(.5,1.4),.42*coarse,.52,3u)+n(p,3.5,.25,4u))+longs(p,.42*hair)+longs(p.yx*vec2(-1.31,1.31)+7.,.28*hair)+fibre(p,.3*hair)+wires(q,ribs,chain,wire,9u);}'],
 xuan:[9,{felt:1,coarse:1,hair:.6,wire:.18,ribs:.8,chain:22,upright:false},R3+'float rise(vec2 p){vec2 q=upright?p.yx:p;return felt*(n(p,.06*min(coarse,1.),.70,1u)+n(p,.15*coarse,.50,2u)+n(p,.5*coarse,.35,3u)+n(p,3.,.2,4u))+fibre(p,hair)+longs(p,.3*hair)+wires(q,ribs,chain,wire,9u);}'],
 mill:[11,{felt:1,coarse:1,hair:.6,wire:0,ribs:1,chain:0,upright:false},R3+'float rise(vec2 p){return felt*(n(p,.07*min(coarse,1.),.70,1u)+n(p,.16*coarse,.65,2u)+n(p*vec2(1.,1.35),.5*coarse,.40,3u)+n(p,4.,.2,4u))+fibre(p,.6*hair)+longs(p*1.7,.12*hair);}'],
 stone:[6,{pitch:.28},'uniform float pitch;float rise(vec2 p){return n(p,pitch*.44,.85,1u)+n(p,pitch*.2,.50,2u)+n(p,pitch*1.6,.12,3u);}'],
 canvas:[18,{threads:[13,13],uneven:.22,twill:0,knots:1},'uniform vec2 threads;uniform float uneven,twill,knots;float rise(vec2 p){ivec3 i;float k=max(0.,tn((p+o_)/vec2(5.5,1.4),31u)-2.2)*.5+max(0.,tn((p+o_)/vec2(1.4,5.5),32u)-2.2)*.5;return woven(p+o_,threads*.1,uneven,twill,41u,i)+knots*k+n(p,.12,.16,3u);}'],
 silk:[9,{threads:[42,36],uneven:.16,twill:0},'uniform vec2 threads;uniform float uneven,twill;float rise(vec2 p){ivec3 i;return woven(p+o_,threads*.1,uneven,twill,41u,i);}'],
 gesso:[3,{scrape:.6},'uniform float scrape;float rise(vec2 p){return n(p,.10,.35,1u)+n(p,.6,.30,2u)+scrape*(n(p*vec2(.045,1.),.22,.6,3u)+n(p*vec2(1.,.045),.3,.35,4u))+n(p,6.,.5,5u);}'],
 plaster:[45,{pit:1,per:5,trowel:.5},'uniform float pit,per,trowel;float rise(vec2 p){return n(p,.12,.30,1u)+n(p,.32,.50,2u)+n(p,.95,.55,3u)+n(p,5.,.45,4u)+trowel*n(p*vec2(.10,1.),1.6,.5,5u)+pits(p,per,.3,1.6,2.6*pit,7u);}'],
 lime:[16,{pit:.6,per:4,trowel:.7},'uniform float pit,per,trowel;float rise(vec2 p){return n(p,.12,.50,1u)+n(p,.35,.40,2u)+n(p,1.4,.35,3u)+n(p,9.,.6,4u)+trowel*n(p*vec2(.07,1.),1.8,.5,5u)+pits(p,per,.15,.8,2.4*pit,7u);}'],
 hide:[20,{pore:1},'uniform float pore;float rise(vec2 p){return n(p,.10,.30,1u)+n(p,.3,.45,2u)+n(p,1.1,.45,3u)+n(p,6.,.35,4u)+pits(p,160.,.10,.26,1.5*pore,7u)*smoothstep(-.6,.9,tn((p+o_)/14.,8u));}'],
 parchment:[4,{pore:1},'uniform float pore;float rise(vec2 p){return n(p,.08,.55,1u)+n(p,.25,.45,2u)+n(p,1.3,.30,3u)+fibre(p,.3)+pits(p,260.,.07,.18,1.6*pore,7u)*smoothstep(.1,1.2,tn((p+o_)/16.,8u));}'],
 clay:[24,{grog:1},'uniform float grog;float rise(vec2 p){return n(p,.09,.35,1u)+n(p,.22,.50,2u)+n(p,.8,.45,3u)+n(p,4.,.4,4u)-pits(p,40.,.12,.5,1.4*grog,7u)+pits(p,9.,.2,.9,1.8*grog,8u);}'],
 wood:[14,{open:1,upright:true},'uniform float open;uniform bool upright;float rise(vec2 p){vec2 q=upright?p.yx:p;return n(q*vec2(.05,1.),.16,.45,1u)+n(q*vec2(.03,1.),.55,.55,2u)+n(q*vec2(.02,1.),2.6,.45,3u)-open*1.2*smoothstep(1.3,2.3,tn((q+o_)*vec2(.22,1.)/vec2(1.,.12),4u));}']}
const kept=new Map(),KEEP=5
/* How the heights are spread (rank), and in g, b their mean and spread. */
const RANK='layout(location=0)out vec4 o;void main(){int q=int(gl_FragCoord.x);float a=0.,s=0.,m=0.,v=0.;for(int i=0;i<1024;i++){float w=texelFetch(t,ivec2(i,0),0).r,x=(float(i)+.5)/64.-8.;s+=w;m+=w*x;v+=w*x*x;a+=i<q?w:i==q?w*.5:0.;}m/=s;o=vec4(a/s,m,sqrt(max(1e-9,v/s-m*m)),1);}'
const TOOTH=`uniform float um;layout(location=0)out vec4 A;layout(location=1)out vec4 B;layout(location=2)out vec4 Z;
#define C(i,j) t=min(r[i],r[j]);r[j]=max(r[i],r[j]);r[i]=t;
void main(){vec4 k=texelFetch(rank,ivec2(0),0);float r[8],h[8],m=0.,t;vec2 q=gl_FragCoord.xy-.5;uint s=seeded(uint(q.x),uint(q.y),uint(int(o_.x*16.)));uint r0=uint(rnd(s)*8.);
 for(int i=0;i<8;i++){vec2 e=vec2((float(i&3)+.5)/4.,(float(i>>2)+.25+.5*float(i&1))/2.);fine_=0.;steep_=0.;float z=rise((q+e)/ppm);h[i]=z;m+=z;z+=sqrt(fine_)*bellof((float((uint(i)*5u+r0)&7u)+rnd(s))/8.);r[i]=texelFetch(rank,ivec2(clamp((z+8.)*64.,0.,1023.),0),0).r;}
 float dx=h[1]-h[0],dy=h[2]-h[1],e1=h[3]-h[2],f1=h[5]-h[4],g1=h[6]-h[5],k1=h[7]-h[6],v=(dx*dx+dy*dy+e1*e1+f1*f1+g1*g1+k1*k1)/6.*ppm*ppm*16.*.35+steep_;
 C(0,2)C(1,3)C(4,6)C(5,7)C(0,4)C(1,5)C(2,6)C(3,7)C(0,1)C(2,3)C(4,5)C(6,7)C(2,4)C(3,5)C(1,4)C(3,6)C(1,2)C(3,4)C(5,6)
 A=vec4(r[0],r[1],r[2],r[3]);B=vec4(r[4],r[5],r[6],r[7]);float u=um/k.b;Z=vec4((m/8.-k.g)*u,sqrt(v)*u*.001,0,1);}`
K.tooth=(w,h,{mm,seed=1,kind='wove',um,rise,year,...opts}={})=>{const kd=rise?[um||12,{},rise]:KINDS[kind];if(!kd)throw Error('SI.kit.tooth: no kind '+kind);if(!(mm>0))throw Error('SI.kit.tooth: say how wide the sheet is (mm)')
 const ppm=w/mm,key=JSON.stringify([w,h,mm,seed>>>0,rise||kind,um,opts]);let T=kept.get(key);if(T){kept.delete(key);kept.set(key,T);return T}
 while(!G.dry&&kept.size>=KEEP){const[k,v]=kept.entries().next().value;kept.delete(k);G.free(v.a,v.b,v.z)}
 const r=SI.random(hash(seed,701)),set={...kd[1],...opts,o_:[r()*480,r()*480]},code=RISE+kd[2],from=/fibre\(|longs\(/.test(kd[2])?{fib:fibres()}:{},um_=um??kd[0],high=code+'\n'
 /* some twenty thousand places are enough to know how the heights are spread */const every=clamp(Math.floor(Math.sqrt(w*h/24000)),1,8),HW=Math.max(1,w/every|0),HH=Math.max(1,h/every|0)
 const hist=G.draw(high+`uniform int W,every;void main(){ivec2 q=ivec2(gl_VertexID%W,gl_VertexID/W)*every+every/2;fine_=0.;steep_=0.;vec2 p=(vec2(q)+.31)/ppm;float z=rise(p)+sqrt(fine_)*bellof(hashed(q,7u));gl_PointSize=1.;gl_Position=vec4((clamp(floor((z+8.)*64.),0.,1023.)+.5)/512.-1.,0,0,1);}`,'out vec4 o;void main(){o=vec4(1);}',{to:X.tmp(1024,1,'r32f'),in:{...from,grit:grit()},set:{...set,ppm,W:HW,every},mode:'points',n:HW*HH,blend:'add',clear:true})
 const rank=G.pass('uniform sampler2D t;'+RANK,{to:X.tmp(1024,1,'rgba32f'),in:{t:hist}})
 T={a:G.tex(w,h,'rgba8'),b:G.tex(w,h,'rgba8'),z:G.tex(w,h,'rg16f',null,half),w,h,mm,ppm,kind:rise?'own':kind,um:um_,seed};G.pass(high+'uniform sampler2D rank;'+TOOTH,{to:[T.a,T.b,T.z],in:{...from,grit:grit(),rank},set:{...set,ppm,um:um_}});X.give(hist,rank)
 if(G.dry)G.once(T.a,T.b,T.z);else kept.set(key,T);return T}
G.resting(()=>{for(const v of kept.values())G.free(v.a,v.b,v.z);kept.clear()})
/* height(T): the surface as a height of your own (microns; g: how steep inside the pixel), to be painted over, cut and pressed. height(w, h) is a plane one. */
K.height=(T,h)=>{if(T?.z)return K.copy(T.z);const t=tmp(T,h,'rg16f');empty(t);return t}
const FLECK=(1<<13)
/* paper(T, o): what the sheet looks like before anybody touches it, in linear light.
   col today's colour; cloud how uneven the pulp lies (share of light); felt light and dark of the fibres; edge how much browner towards the borders; hairs, specks: [how many per cm2, length mm, width mm, colour, strength]. */
const SHEETS={laid:{cloud:.020,felt:.010,hairs:[3,1.1,.05,'#a08560',.35],specks:[.35,.25,.16,'#6b5236',.6]},wove:{cloud:.012,felt:.008,hairs:[2,.9,.04,'#a99675',.3],specks:[.12,.2,.14,'#7a6448',.5]},smooth:{cloud:.006,felt:.004,hairs:[0,1,.04,'#a99675',.2],specks:[.03,.2,.12,'#7a6448',.4]},ingres:{cloud:.02,felt:.012,hairs:[8,1.4,.05,'#7f7a70',.4],specks:[.3,.25,.14,'#5f5a50',.5]},
 board:{cloud:.018,felt:.010,hairs:[4,.8,.06,'#8a6f4d',.35],specks:[.6,.3,.2,'#66503a',.5]},kozo:{cloud:.022,felt:.024,hairs:[9,5.5,.05,'#b59f78',.35],specks:[.5,.3,.18,'#5d4a33',.6]},xuan:{cloud:.014,felt:.008,hairs:[4,2.2,.04,'#c2b18e',.3],specks:[.35,.3,.16,'#6b5a40',.5]},mill:{cloud:.026,felt:.020,hairs:[60,.95,.055,'#8d6030',.55],specks:[1.2,.3,.2,'#5a4024',.55]},parchment:{cloud:.022,felt:.006,hairs:[0,1,.05,'#a08560',.3],specks:[3,.12,.11,'#8a7350',.35]}}
K.paper=(T,o={})=>{const s={...(SHEETS[T.kind]||SHEETS.wove),...o},{w,h,ppm}=T,r=SI.random(hash(o.seed??T.seed,702))
 const t=map(w,h,`uniform vec3 col,warm_;uniform vec2 at_;uniform float cloud,felt,edge,um;vec4 at(ivec2 q){vec2 p=(vec2(q)+.5)/ppm,e=min(p,vec2(textureSize(z,0))/ppm-p);vec2 k=texelFetch(z,q,0).rg/um;float c=.55*tn((p+at_)/vec2(9.,8.),1u)+.45*tn((p+at_)/vec2(2.6,2.3),2u)+.6*tn((p+at_)/vec2(46.,50.),3u),d=cloud*c+felt*clamp(k.r,-3.,3.)-edge*(exp(-min(e.x,e.y)/6.)*(1.+.5*tn((p+at_)/14.,4u)));
  return vec4(col*exp(d*mix(vec3(1),warm_,.6)),1);}`,{ppm,in:{z:T.z},set:{col:lin(s.col||'#eadfc8'),warm_:[.7,1,1.6],at_:[r()*400,r()*400],cloud:s.cloud,felt:s.felt,edge:s.edge??.02,um:T.um}})
 return K.bits(t,[s.hairs,s.specks],{mm:T.mm,seed:T.seed,sown:s.sown})}
/* bits(rgb, [[how many per cm2, length mm, width mm, colour, strength], ...], {mm, seed, sown}): little things lying in or on it: fibres of another colour, husks, hairs, dust in the varnish. In place. */
/* sown: true. gpu.js sets no uint, so `seed` never arrives in the program and the same bits lie at the same places on every sheet; with sown they lie where this seed says. Whoever paints with bits should ask for it. */
K.bits=(t,list,{mm,seed=1,sown=false}={})=>{const{w,h}=t,ppm=ppmOf(t,mm),area=w*h/ppm/ppm/100;
 for(const[i,[per,len,wd,col,k]]of list.filter(l=>l&&l[0]>0).entries()){const c=lin(col);G.draw(WORDS+`uniform vec2 S;uniform vec4 fl;uniform uint seed;uniform int sown;flat out vec4 k;out vec2 at;void main(){uint s=seeded(seed^uint(sown),uint(gl_InstanceID),3u);int j=gl_VertexID>>1;float sd=float(gl_VertexID&1)*2.-1.,L=fl.x*(.35+1.3*rnd(s)*rnd(s)+.3*rnd(s)),w=.5*fl.y*(.6+.8*rnd(s)),a=rnd(s)*6.2832,b=(rnd(s)-.5)*1.8*min(1.,L/2.),px=1./ppm;vec2 p=vec2(rnd(s),rnd(s))*S/ppm,t;for(int i=0;i<=j;i++){float c=a+b*float(i)/7.;t=vec2(cos(c),sin(c));if(i<j)p+=t*L/7.;}
  float e=j==0?-px:j==7?px:0.;p+=vec2(-t.y,t.x)*sd*(w+px)+t*e;at=vec2(float(j)/7.*L+e,sd*(w+px));k=vec4(w,L,(.4+.6*rnd(s)),0);gl_Position=vec4(p*ppm/S*2.-1.,0,1);}`,`uniform float ppm;uniform vec4 ink;flat in vec4 k;in vec2 at;out vec4 o;void main(){float px=1./ppm,c=max(0.,min(at.y+.5*px,k.x)-max(at.y-.5*px,-k.x))*ppm*clamp(.5+min(at.x,k.y-at.x)*ppm,0.,1.)*ink.w*k.z;o=vec4(ink.rgb*c,c);}`,
  {to:t,set:{S:[w,h],ppm,fl:[len,wd,0,0],seed:new Int32Array([hash(seed,703+i)|0]),sown:sown?hash(seed,703+i)|0:0,ink:[...c,k]},n:16,times:Math.min(FLECK*8,Math.round(area*per)),blend:'over'})}
 return t}
// ------------------------------------------------------------------------------------------------ 2 ribbons
/* A list of strokes. A piece is a row of nodes (x, y, half width, pressure) with one more at each end for the direction, and five times four numbers that the tip gets as a, b, c, d, e. */
const prof=(v,d)=>v==null?()=>d:typeof v==='function'?v:Array.isArray(v)?t=>{const x=t*(v.length-1),i=Math.min(v.length-2,x|0);return v[i]+(v[i+1]-v[i])*(x-i)}:()=>v
let WAY={x:new Float64Array(256),y:new Float64Array(256),s:new Float64Array(256)}
K.List=class List{
 constructor(nodes=12){this.nodes=nodes;this.row=(nodes+7)*4;this.n=0;this.strokes=0;this.A=new Float32Array(64*this.row)}
 /* points: [[x, y], ...] or [x, y, x, y, ...] in mm.  curve: true draws a smooth line through few points; otherwise straight from point to point, and at a corner sharper than `corner` degrees the hand sets down anew. */
 add(P,o={}){if(P.length&&typeof P[0]==='number'){const Q=[];for(let i=0;i+1<P.length;i+=2)Q.push([P[i],P[i+1]]);P=Q}if(!P.length)return this
  if(P.length===1)P=[[P[0][0]-5e-4,P[0][1]],[P[0][0]+5e-4,P[0][1]]];const w=o.w??.5,curve=o.curve&&P.length>2
  if(!curve&&P.length>2&&o.corner!==0){/* a corner: the strip would fold over itself */const max=Math.cos((o.corner||75)*Math.PI/180);for(let i=1;i<P.length-1;i++){const ax=P[i][0]-P[i-1][0],ay=P[i][1]-P[i-1][1],bx=P[i+1][0]-P[i][0],by=P[i+1][1]-P[i][1],l=Math.hypot(ax,ay)*Math.hypot(bx,by);if(l>0&&(ax*bx+ay*by)/l<max){let A=0,B=0;for(let j=1;j<P.length;j++){const s=Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]);j<=i?A+=s:B+=s}
    const k=A/(A+B||1),sh=prof(o.shape,1),pr=prof(o.press,1),seed=o.seed??this.strokes*.61803399%1,part=(P,f,g,gone,open)=>this.add(P,{...o,seed,shape:t=>sh(f+g*t),press:t=>pr(f+g*t),gone:(o.gone||0)+gone,round:o.round??1,ends:open});part(P.slice(0,i+1),0,k,0,o.ends);part(P.slice(i),k,1-k,A,o.ends);return this}}}
  /* the path as a row of points with the way behind them; and how much it turns: a straight stroke needs few nodes, a curl many */
  const q=P.length,k=curve?clamp(Math.ceil(24/(q-1)),2,12):1,m=(q-1)*k+1;if(m>WAY.x.length)WAY={x:new Float64Array(m*2),y:new Float64Array(m*2),s:new Float64Array(m*2)};const{x:PX,y:PY,s:at}=WAY;
  if(curve)for(let i=0;i<q-1;i++){const a=P[i?i-1:0],b=P[i],c=P[i+1],d=P[i+2<q?i+2:q-1];for(let j=0;j<k;j++){const f=j/k,g=f*f,h=g*f,u=-.5*f+g-.5*h,v=1-2.5*g+1.5*h,p=.5*f+2*g-1.5*h,z=.5*(h-g),e=i*k+j;PX[e]=u*a[0]+v*b[0]+p*c[0]+z*d[0];PY[e]=u*a[1]+v*b[1]+p*c[1]+z*d[1]}}else for(let i=0;i<q-1;i++){PX[i]=P[i][0];PY[i]=P[i][1]}PX[m-1]=P[q-1][0];PY[m-1]=P[q-1][1]
  let L=0,turn=0,ux=0,uy=0;at[0]=0;for(let i=1;i<m;i++){const dx=PX[i]-PX[i-1],dy=PY[i]-PY[i-1],l=Math.sqrt(dx*dx+dy*dy);at[i]=L+=l;if(l>0){const vx=dx/l,vy=dy/l;if(ux||uy)turn+=Math.abs(Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy));ux=vx;uy=vy}}if(!(L>0))return this
  const N=this.nodes,R=this.row,shape=prof(o.shape,1),press=prof(o.press,1),need=o.step?L/o.step:Math.max(turn/.14,L/(5*w+1.2),1.5*Math.max(o.shape?.length||0,o.press?.length||0)),pieces=Math.max(1,Math.ceil(need/(N-1)-.15)),M=pieces*(N-1),ds=L/M,seed=o.seed??this.strokes*.61803399%1,own=o.own||[]
  if((this.n+pieces)*R>this.A.length){const A=new Float32Array(Math.max(this.A.length*2,(this.n+pieces)*R));A.set(this.A);this.A=A}const A=this.A;let i=0,z=this.n*R
  const node=(k,y)=>{const s=k*ds;while(i>0&&at[i]>s)i--;while(i<m-2&&at[i+1]<s)i++;const f=(s-at[i])/(at[i+1]-at[i]||1),t=s/L;A[y]=PX[i]+(PX[i+1]-PX[i])*f;A[y+1]=PY[i]+(PY[i+1]-PY[i])*f;A[y+2]=w*shape(t<0?0:t>1?1:t);A[y+3]=press(t<0?0:t>1?1:t)}
  for(let p=0;p<pieces;p++,z+=R){for(let k=0;k<N+2;k++)node(p*(N-1)+k-1,z+k*4);let y=z+(N+2)*4
   A[y++]=p*(N-1)*ds;A[y++]=ds;A[y++]=L;A[y++]=(p?0:1)+(p<pieces-1?0:2);A[y++]=seed;A[y++]=o.load??1e4;A[y++]=o.pot??0;A[y++]=o.um??30;A[y++]=o.wet??1;A[y++]=o.dry??0;A[y++]=o.round??1;A[y++]=o.turn??0
   A[y++]=o.pot2??0;A[y++]=o.streak??0;A[y++]=o.gone??0;A[y++]=o.lean??0;A[y++]=own[0]??0;A[y++]=own[1]??0;A[y++]=own[2]??0;A[y++]=own[3]??0}
  this.n+=pieces;this.strokes++;return this}
 /* a touch: a point, or (len, angle) a short pull */
 dab(x,y,o={}){const l=(o.len||0)/2,a=o.angle||0;return this.add(l?[[x-Math.cos(a)*l,y-Math.sin(a)*l],[x+Math.cos(a)*l,y+Math.sin(a)*l]]:[[x,y]],{round:1,...o})}
 texture(){const N=this.nodes+7,per=Math.floor(4096/N),n=Math.max(1,this.n),h=Math.ceil(n/per),W=per*N,H=2**Math.ceil(Math.log2(h)),need=W*H*4;if(this.A.length<need){const A=new Float32Array(need);A.set(this.A);this.A=A}return X.up(this.A.subarray(0,need),W,H,'rgba32f')}}
const OUT='out vec4 m;flat out vec4 a;flat out vec4 b;flat out vec4 c;flat out vec4 d;flat out vec4 e;out vec4 pk;out vec3 ps;'
/* What a tip knows. */
const TIP='in vec4 m;flat in vec4 a;flat in vec4 b;flat in vec4 c;flat in vec4 d;flat in vec4 e;in vec4 pk;in vec3 ps;uniform vec3 potK[16],potS[16];uniform float potG[16];uniform bool inky,toothOn;uniform float push;\n'+
`float cover(){float px=1./ppm,q=max(-m.x,m.x-a.z);return c.z>.5?box(length(vec2(m.y,max(q,0.))),m.z,px):box(m.y,m.z,px)*clamp(.5-q/px,0.,1.);}
/* pigment settles in the hollows and leaves the tops of the fibres paler: unit spread */float settled(vec4 A,vec4 B){return 2.2*(.5-dot(A+B,vec4(.125)))+.85*tn(gl_FragCoord.xy/ppm/.075,46u)*fade(.075);}
#ifndef OWN_OUT
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;
/* a full brush shoves what is wet aside, a veil glides over it */
void leave(vec3 K,vec3 S,float um,float on,float gloss){float l=clamp(on*push*(1.-exp(-um/max(on,.02)/9.)),0.,1.);o0=vec4(K*um,inky?um:l);o1=vec4(S*um,l);o2=vec4(um,gloss*l,on,l);}
#endif
`
const RIB=WORDS+`uniform sampler2D list,uk,us,uh;uniform vec2 S;uniform float spill;uniform int NN,per,first;uniform bool wetOn;${OUT}
void main(){int id=gl_InstanceID+first,j=gl_VertexID>>1;ivec2 o=ivec2(id%per*(NN+7),id/per);
#define T(i) texelFetch(list,o+ivec2(i,0),0)
 vec4 q=T(j+1),p=T(j),n=T(j+2);a=T(NN+2);b=T(NN+3);c=T(NN+4);d=T(NN+5);e=T(NN+6);vec2 u=normalize(q.xy-p.xy+1e-7),v=normalize(n.xy-q.xy+1e-7),t=normalize(u+v+1e-6);int ends=int(a.w);
 float sd=float(gl_VertexID&1)*2.-1.,w=q.z+1./ppm+spill,x=j==0&&(ends&1)==1?-w:j==NN-1&&(ends&2)==2?w:0.;vec2 P=q.xy+vec2(-t.y,t.x)*sd*w/max(.6,dot(t,u))+t*x;
 m=vec4(a.x+a.y*float(j)+x,sd*w,q.z,q.w);gl_Position=vec4(P*ppm/S*2.-1.,0,1);
 /* what lies wet under the brush here, and what it has taken along on the way */
 pk=vec4(0);ps=vec3(0);if(wetOn){float lod=log2(max(1.,q.z*ppm*.4)),g=0.;vec3 k=vec3(0),s=vec3(0);vec2 h=vec2(0);for(int i=j;i>=max(0,j-5);i--){vec2 z=(T(i+1).xy+vec2(-t.y,t.x)*sd*.45*q.z)*ppm/S;float f=exp(-float(j-i)*a.y/(5.*q.z));vec4 H=textureLod(uh,z,lod);k+=f*textureLod(uk,z,lod).rgb;s+=f*textureLod(us,z,lod).rgb;h+=f*vec2(H.r,H.b);g+=f;}k/=g;s/=g;h/=g;if(h.x>.2){pk=vec4(k/h.x,clamp(h.y,0.,1.)*h.x/(h.x+6.));ps=s/h.x;}}}`
/* ---- the tips. Each: its GLSL, what its numbers are called and what they are without a word, how it meets what lies there. */
const TIPS=K.tips={
/* ink or paint of one pot, exact below a pixel too.  side: mm of wash that runs out on one side (add's turn: -1 or 1 says which), with wash (0..1) of its strength */
line:{blend:'add',set:{side:0,wash:.5,wave:0,push:1},spill:s=>s.side||0,code:`uniform float side,wash,wave;void main(){int p=int(b.z);float on=cover();if(side>0.&&c.w!=0.){float v=m.y*sign(c.w)-m.z*.6;if(v>0.)on=max(on,wash*pow(max(0.,1.-v/side),1.4)*clamp((v+.6*m.z)*ppm,0.,1.)*clamp(.5+min(m.x,a.z-m.x)*ppm*.5,0.,1.));}
 leave(potK[p],potS[p],b.w*m.w*on*(1.+wave*tn(vec2(m.x/5.+b.x*97.,b.x*31.),33u)),on,potG[p]);}`},
/* a brush of hair or bristle: it empties, splits, catches on the tooth (T), leaves furrows and a ridge on both flanks.
   hair: mm between bundles; full: how closely a loaded brush covers at most (.97 ink: specks stay bare, 1.4 paint); grip: how much the tooth decides against the hairs; soft; skirt: mm from its edge over which the touch gets lighter, so that the tooth frays it (ink .2); rag, lobe: mm the edge wanders, and how long; tear: how ragged the ends are;
   tone: how much the amount follows load and pressure (ink); furrow, comb (mm between furrows), lump (stiff paint .3), ridge, rim (mm wide), head: the relief of the paint; grain: pigment settling in the hollows (ink .2); pick: how much wet paint it takes up; push: how much of the wet paint below it shoves aside */
brush:{blend:'over',set:{hair:.42,full:1.4,lump:.15,grip:.55,soft:.34,skirt:0,rag:.03,lobe:1.2,tear:1,tone:0,furrow:.35,comb:.34,ridge:.9,rim:.32,head:.7,grain:0,pick:.5,push:.92},spill:s=>s.rag*3,code:`uniform float hair,full,lump,grip,soft,skirt,rag,lobe,tear,tone,furrow,comb,ridge,rim,head,grain,pick;uniform sampler2D gA,gB;
void main(){float px=1./ppm,w=max(m.z,1e-3),v=m.y,s=m.x,L=a.z,x=min(abs(v)/w,1.),sd=floor(b.x*997.),A=v>0.?1.:-1.,k=evenly(tn(vec2(v/hair+sd*3.1,s/60.+sd),21u)),left=1.-(max(s,0.)+d.z)/(b.y*(.55+.9*k)),dry=clamp(1.25-1.6*left+c.y,0.,1.),con=min(full,clamp(1.9*left,0.,1.)*(.55+.75*m.w)*(1.-.6*c.y));
 float wob=rag*(1.+dry)*(.6*tn(vec2(s/lobe+sd,A*7.+sd),24u)+.7*tn(vec2(s/(.28*lobe)+sd,A*5.+sd),25u));con*=mix(1.,smoothstep(-.15,1.,(w+wob-abs(v))/max(skirt,1e-3)),skirt>0.?1.:0.);
 float thin=smoothstep(1.4,.7,w),st=.72*tn(vec2(v/.17+sd*1.7,s/mix(22.,9.,thin)+sd),22u)+.69*tn(vec2(v/hair+sd,s/30.),23u),on;
 if(toothOn){ivec2 i=ivec2(gl_FragCoord.xy);float g=grip,h=sqrt(max(0.,1.-g*g));vec4 y=evenly(g*bellof(1.-texelFetch(gA,i,0))+h*st),z=evenly(g*bellof(1.-texelFetch(gB,i,0))+h*st);on=dot(clamp((con-y)/soft+.5,0.,1.)+clamp((con-z)/soft+.5,0.,1.),vec4(.125));}else on=clamp((con-evenly(st))/soft+.5,0.,1.);
 on*=box(v,max(0.,w+wob),px);
 float cap=c.z*w*sqrt(1.-x*x),tr=tear*mix(.35,1.,dry),i0=s+cap-tr*w*.9*max(0.,k-.35),i1=L-s+cap-tr*w*mix(.4,2.4,dry)*max(0.,k*.9+.25*evenly(st)-.25);on*=clamp(min(i0,i1)*ppm+.5,0.,1.);if(on<=0.)discard;
 /* the relief: furrows of the hairs, which drift, come and go; lumps where the paint was stiff; what was shoved out lies as a broken ridge on both flanks */
 float f_=v+.35*comb*tn(vec2(s/(18.*comb)+sd,v/(3.*comb)),32u),deep=clamp(.75+.55*tn(vec2(v/(3.4*comb)+sd,s/(14.*comb)),34u),0.,1.8),t=1.+furrow*deep*(fade(comb)*tn(vec2(f_/comb+sd*3.,s/(34.*comb)),26u)+.6*fade(.36*comb)*tn(vec2(f_/(.36*comb)+sd*5.,s/(22.*comb)),27u)+.35*fade(.15*comb)*tn(vec2(f_/(.15*comb)+sd*7.,s/(16.*comb)),36u));
 t*=1.+lump*(.8*tn(vec2(s/(1.7*w),v/(.8*w))+sd,29u)+.5*fade(.3)*tn(vec2(s/.5,v/.36)+sd,30u));if(t<1.)t=1./(1.+1.3*(1.-t));
 float rw=min(rim,.35*w)*(1.+.35*tn(vec2(s/(4.*rim)+sd,A*3.),31u)),rh=max(0.,.85+.6*tn(vec2(s/(5.*rim),A*9.+sd),30u)+.3*tn(vec2(s/(1.4*rim),A*5.+sd),28u)),rc=w+wob-.55*rw;t*=1.-.25*ridge*(1.-x);t+=ridge*rh*band(abs(v),rc,.5*rw,max(px,.35*rw))*smoothstep(0.,2.*w,s+w);
 /* paint ends in a round flank about as wide as it is high */float fl=clamp(min(w+wob-abs(v),min(i0,i1))/max(b.w*.0013,1e-4),0.,1.);if(tone<.5)t*=mix(1.,sqrt(1.-(1.-fl)*(1.-fl)),clamp(b.w*.0013/px-.3,0.,1.));
 t*=1.+head*(1.3*exp(-abs(s-.3*w)/max(.6,.35*w))+.6*exp(-max(L-s,0.)/max(.4,.2*w))*clamp(left,0.,1.));
 t*=mix(1.,(.62+.38*clamp(left,0.,1.))*(.72+.34*m.w)*(1.+.10*tn(vec2(s/9.+sd,v/9.+sd),28u)+.07*(k-.5)),tone);if(grain>0.&&toothOn){ivec2 i=ivec2(gl_FragCoord.xy);t*=max(.1,1.+grain*settled(texelFetch(gA,i,0),texelFetch(gB,i,0)));}t=max(t,.04);
 int p=int(b.z);vec3 K=potK[p],S=potS[p];float gl=potG[p];if(d.y>0.){int p2=int(d.x);float f=smoothstep(-.30,.30,d.y-evenly(.75*tn(vec2(v/.62+sd*2.,s/26.+sd),29u)+.6*tn(vec2(f_/.2+sd*2.,s/14.+sd),31u)+.4*tn(vec2(v/1.6,s/8.)+sd,33u)));K=mix(K,potK[p2],f);S=mix(S,potS[p2],f);}
 if(pk.w>0.){float f=clamp(pick*c.x*pk.w*(1.-.75*exp(-max(s,0.)/(2.5*w)))*(.7+.6*k),0.,.95);K=mix(K,pk.rgb,f);S=mix(S,ps,f);}
 leave(K,S,b.w*t*on,on,gl);}`},
/* a wet pull that dries: a plateau, a crisp dark rim, and with turn -1 or 1 one flank that runs out into damp paper over `fall` mm in fingers.  rim, dark: mm and strength of the dried edge;  grain: pigment settling in the pits; speck: how pale the driest fibres stay */
wet:{blend:'add',set:{rim:.35,dark:.32,fall:5,finger:1,cloud:.10,streak:.12,grain:.14,speck:.25,rag:.05,lobe:1.1,push:1},spill:s=>s.rag*3,code:`uniform float rim,dark,fall,finger,cloud,streak,grain,speck,rag,lobe;uniform sampler2D gA,gB;
void main(){float px=1./ppm,w=max(m.z,1e-3),v=m.y,s=m.x,L=a.z,sd=floor(b.x*997.),A=v>0.?1.:-1.,wob=rag*(.8*tn(vec2(s/lobe+sd,A*7.+sd),24u)+.5*tn(vec2(s/(.35*lobe)+sd,A*5.+sd),25u)),q=max(-s,s-L);
 float out_=c.z>.5?w-length(vec2(v,max(q,0.))):min(w-abs(v),-q),side=c.w,edge=out_+wob;float on,D=1.+cloud*tn(vec2(s/9.+sd,v/7.),35u)+streak*(.7*tn(vec2(v/1.6+sd,s/16.),36u)+.5*tn(vec2(v/.5+sd,s/11.),37u)*fade(.5));
 if(side==0.){on=clamp(edge*ppm+.5,0.,1.);if(2.*w<px)on*=2.*w*ppm;D*=1.+dark*exp(-pow(max(edge,0.)/rim,2.))*fade(rim);}
 else{float x=w-v*side+wob,f=finger*(.45*tn(vec2(s/1.9+sd,3.+v*.12),38u)+.14*tn(vec2(s/.6+sd,5.+v*.5),39u)+.8*tn(vec2(s/7.+sd,9.),40u)),run=min(fall,1.7*w),t=clamp((x-(2.*w-run)-f*.22*run)/run,0.,1.),lo=clamp(.5-q*ppm,0.,1.);if(c.z>.5)lo=smoothstep(1.,-1.,q/max(w*.5,px));
  on=clamp(x*ppm+.5,0.,1.)*clamp((2.*w-x)*ppm,0.,1.)*lo;D*=(1.-t*t*(3.-2.*t))*(1.+.12*tn(vec2(s/3.+sd,v/3.),41u)*t)*(1.+dark*exp(-pow(max(x,0.)/rim,2.))*fade(rim));}
 if(toothOn){ivec2 i=ivec2(gl_FragCoord.xy);vec4 g0=texelFetch(gA,i,0),g1=texelFetch(gB,i,0);D*=1.+grain*settled(g0,g1)-speck*dot(smoothstep(.72,1.,g0)+smoothstep(.72,1.,g1),vec4(.125));}
 int p=int(b.z);on=clamp(on,0.,1.);if(on<=0.)discard;leave(potK[p],potS[p],b.w*m.w*on*max(D,0.),on,potG[p]);}`},
/* a dry stick on the tooth.  edge: how much less it presses at the flanks (.2 the flat of a square stick, .9 a worn point); lane, lanes (mm): unevenness of its face; shake; soft; dust: what falls into the pits; give0, give: what a peak takes, clamp(give0 + give * pressure); heap: thick on the tops, thin round them */
stick:{blend:'add',own:true,set:{edge:.7,lane:.16,lanes:.9,shake:.10,soft:.12,dust:.2,give0:.35,give:.9,heap:1,push:1},code:`uniform float edge,lane,lanes,shake,soft,dust,give0,give,heap;uniform sampler2D gA,gB;uniform vec3 hue[16];
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;layout(location=3)out vec4 o3;
void main(){float k=cover();if(k<=0.)discard;float w=max(m.z,1e-3),x=min(abs(m.y)/w,1.),sd=floor(b.x*997.),q=m.w*(1.-edge*pow(x,2.4))*(1.+d.w*m.y/w)*(1.+shake*tn(vec2(m.x/2.3+sd,sd),42u)+lane*min(1.,w/.6)*tn(vec2(m.y/lanes+sd*2.,m.x/28.+sd),43u));
 q=clamp(q,0.,1.);ivec2 i=ivec2(gl_FragCoord.xy);vec4 A=texelFetch(gA,i,0),B=texelFetch(gB,i,0);float f=max(min(soft,min(q,1.-q)),1e-3),amt=clamp(give0+give*q,0.,1.6)*k;vec4 r=vec4(1.-q-f),t=vec4(1.-q+f);
 /* the highest peaks are rubbed hardest: a grain is thick in the middle and thin at its rim */float dq=1./max(q,.10);o0=smoothstep(r,t,A)*amt*mix(vec4(1),.4+1.2*clamp((A-1.+q)*dq,0.,1.),heap);o1=smoothstep(r,t,B)*amt*mix(vec4(1),.4+1.2*clamp((B-1.+q)*dq,0.,1.),heap);o2=vec4(dust*q*k,0,0,1);float l=min(1.,1.4*dot(o0+o1,vec4(.125))+.5*o2.r);o3=vec4(hue[int(b.z)]*l,l);}`},
/* the same stick on stone or waxy ground, where only pressure counts: it adds q^1.7 (Powder.press) */
weight:{blend:'add',own:true,set:{edge:.45,lane:.16,lanes:.9,shake:.10,push:1},code:`uniform float edge,lane,lanes,shake;layout(location=0)out vec4 o0;void main(){float k=cover();if(k<=0.)discard;float w=max(m.z,1e-3),x=min(abs(m.y)/w,1.),sd=floor(b.x*997.),q=m.w*(1.-edge*x*x)*(1.+d.w*m.y/w)*(1.+shake*tn(vec2(m.x/2.3+sd,sd),42u)+lane*min(1.,w/.6)*tn(vec2(m.y/lanes+sd*2.,m.x/28.+sd),43u));o0=vec4(pow(clamp(q,0.,1.),1.7)*k);}`},
/* cuts and beads, in microns onto a height.  form: 0 a V, 1 a round gouge, 2 a bead or roll (blend 'max' or 'add'), 3 a ridge thrown up beside the cut (blend 'add'), burr mm wide, throw_ of the depth high */
cut:{blend:'min',own:true,set:{form:0,burr:.12,throw_:.35,chatter:0,push:1},spill:s=>s.form===3?s.burr*3:0,code:`uniform float form,burr,throw_,chatter;layout(location=0)out vec4 o0;
float V(float x,float h){return x-x*abs(x)/(2.*h);}float U(float x,float h){float t=clamp(x/h,-1.,1.);return .5*h*(t*sqrt(1.-t*t)+asin(t));}
void main(){float px=1./ppm,h=max(m.z,1e-3),v=m.y,q=max(-m.x,m.x-a.z),um=b.w*m.w*(1.+chatter*tn(vec2(m.x/.5+b.x*97.,1.),44u));if(c.z>.5)v=length(vec2(v,max(q,0.)));float l=max(v-.5*px,-h),r=min(v+.5*px,h),z=0.;
 if(form<2.5){if(r<=l)discard;z=form<.5?V(r,h)-V(l,h):U(r,h)-U(l,h);z*=um/px*(c.z>.5?1.:clamp(.5-q/px,0.,1.));if(form<1.5)z=-z;}else{float t=(abs(v)-h)/burr;z=um*throw_*exp(-t*t)*clamp(.5-q/px,0.,1.);}o0=vec4(z,0,0,0);}`}}
const tipOf=t=>typeof t==='string'?TIPS[t]||{blend:'over',set:{push:1},code:t,own:/layout\s*\(\s*location/.test(t)}:t
const placesOf=to=>Array.isArray(to)?to:to?.kind==='paint'?[to.k,to.s,to.h]:to?.kind==='ink'?[to.k]:to?.kind==='powder'?to.c?[to.a,to.b,to.d,to.c]:[to.a,to.b,to.d]:[to]
const vec3s=(list,k,n=16)=>{const a=new Float32Array(n*3);(list||[]).slice(0,n).forEach((p,i)=>a.set(k?p[k]:p,i*3));return a}
/* What a tip has to be told, whoever holds it: ribbons and hatch alike. */
const hold=(t,{to,T,pots,hues,in:from={},set={}},ppm)=>{const s={...t.set,...set},list=(pots||[]).map(p=>p.K?p:K.pot(p));if(list.length>16)throw Error('SI.kit: at most 16 pots in one draw');const P=to?.T||T
 return{in:{...from,...(P?{gA:P.a,gB:P.b,gZ:P.z}:{})},set:{...s,ppm,inky:to?.kind==='ink'?1:0,toothOn:P?1:0,...(list.length?{potK:vec3s(list,'K'),potS:vec3s(list,'S'),potG:Float32Array.from({length:16},(_,i)=>list[i]?.gloss??.4)}:{}),...(hues?{hue:vec3s(hues.map(lin))}:{})},spill:t.spill?t.spill(s):0}}
/* How a tip meets what lies there.  Many-coloured powder: loads add up, the colour of the newest stick covers; where a card blends all textures alike the colours are averaged instead. */
const meets=(t,to,blend)=>blend??(to?.kind==='ink'?'add':to?.kind==='paint'?'over':to?.kind==='powder'&&to.c?G.apart()?['add','add','add','over']:'add':t.blend),tipText=(t,from)=>(t.own?'#define OWN_OUT\n':'')+WORDS+TIP+X.declare(from,t.code)+t.code
/* ribbons(list, tip, {to, mm, ...}).  to: a coat, a Powder, a texture or a list of them.  pots: [pot, ...], chosen by add's pot.  set: the tip's numbers.  in: textures for a tip of your own.  T: the tooth.
   wet: {batches: 8}: the strokes go down in that many groups, each picks up what the ones before have left. */
K.ribbons=(L,tip,o)=>{if(!L.n&&!G.dry)return o.to;const t=tipOf(tip),places=placesOf(o.to),{w,h}=places[0],ppm=ppmOf(places[0],o.mm||o.to?.mm||o.T?.mm),blend=meets(t,o.to,o.blend),
 fs=tipText(t,o.in),q=hold(t,o,ppm),list=L.texture(),per=Math.floor(4096/(L.nodes+7)),n=2*L.nodes,wet=o.wet&&o.to?.kind==='paint'?o.wet===true?{}:o.wet:null,runs=wet?Math.min(L.n||1,wet.batches||8):1
 const told=RIB+t.code,base={in:{list,...q.in,grit:grit()},set:{S:[w,h],spill:q.spill,NN:L.nodes,per,wetOn:0,...q.set},n,clear:o.clear,box:o.box}
 for(let i=0;i<runs;i++){const first=Math.floor(L.n*i/runs),times=Math.floor(L.n*(i+1)/runs)-first;let under;if(wet&&(i||wet.over!==false)){under=[0,1,2].map(()=>X.tmp(Math.max(1,w>>1),Math.max(1,h>>1),'rgba16f',{linear:true,mips:true}));
   G.pass('uniform sampler2D k,s,h;layout(location=0)out vec4 a;layout(location=1)out vec4 b;layout(location=2)out vec4 c;void main(){vec2 p=gl_FragCoord.xy*2./vec2(textureSize(k,0));a=textureLod(k,p,0.);b=textureLod(s,p,0.);c=textureLod(h,p,0.);}',{to:under,in:{k:o.to.k,s:o.to.s,h:o.to.h}})}
  G.draw(RIB,fs,{...base,to:places,blend,times:G.dry?0:times,in:given({...base.in,...(under?{uk:under[0],us:under[1],uh:under[2]}:{})},told),set:{...base.set,first,wetOn:under?1:0},clear:i?false:o.clear});if(under)X.give(under)}
 X.give(list);return o.to}
// ------------------------------------------------------------------------------------------------ 3 hatch
const HATCH=WORDS+`uniform sampler2D want,have,way,zones;uniform vec2 S,face;uniform float turn0,pitch,len,half_,gap,um,load,spill,gain,least,bow,wrist,swing,vary,taper,fresh;uniform int per,cols,round_,pot,rows,wayOn,haveOn;uniform vec4 row0[16],row1[16];uniform float roundEnd,layers,strength;uniform bool dry;uniform vec3 potK[16];${OUT}
float asked(vec2 p){vec2 z=p*ppm/S;return textureLod(want,z,0.).r-(haveOn==1?textureLod(have,z,0.).r:0.);}
vec2 grainAt(vec2 p,vec2 t){if(wayOn==0)return t;vec2 n=textureLod(way,p*ppm/S,0.).xy;float l=dot(n,n);if(l<1e-6)return t;n/=sqrt(l);return dot(n,t)<0.?-n:n;}
/* How hard to press so that so many strokes (layers) lying over each other bring a place from h to h + n. A stick meets the same peaks again and again: it has to reach deeper. Ink adds up. */
float law(float n,float h){if(n<=0.)return 0.;if(!dry){float a=-log(1.-min(.97,n/max(1.-h,.03)))/layers;return strength<.995?log(1.-min(a,.98*strength))/log(1.-strength):a;}float q=h+n;for(int i=0;i<4;i++)q=h+n/(1.-exp(-layers*(1.-exp(-1.2*(.35+.9*q)))));return .87*q;}
void main(){int id=gl_InstanceID,seat=id/per,k=id%per,j=gl_VertexID>>1;ivec2 g=ivec2(seat%cols,seat/cols);uint s=seeded(uint(g.x),uint(g.y),uint(round_)*131u+11u);vec2 P=(vec2(g)+.5+.92*(vec2(rnd(s),rnd(s))-.5))*pitch;
 vec4 r0=vec4(half_,len,float(pot),turn0),r1=vec4(um,1,load,gap);if(rows>0){int z=int(textureLod(zones,P*ppm/S,0.).r*255.+.5);if(z<rows){r0=row0[z];r1=row1[z];}else r0.x=0.;}
 float turn=(rnd(s)-.5)*2.*swing+r0.w,size=1.+vary*(rnd(s)*2.-1.);vec2 d0=normalize(grainAt(P,vec2(1,0))+1e-6);if(wayOn==0)d0=face;d0=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*d0;
 uint r=seeded(uint(id),uint(round_),77u);float off=(float(k)-.5*float(per-1))*r1.w*(.8+.4*rnd(r)),L=r0.y*size*(.75+.5*rnd(r));vec2 p=P+vec2(-d0.y,d0.x)*off+d0*((rnd(r)-.5)*r0.y*.25);float need=clamp(asked(p)*gain,0.,1.);p-=d0*L*.5;
 vec2 t=d0;float ds=L/11.,b0=bow*(rnd(r)*2.-1.)/11.;for(int i=0;i<j;i++){vec2 n=grainAt(p,t);if(turn!=0.&&wayOn==1){n=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*n;if(dot(n,t)<0.)n=-n;}t=normalize(t+wrist*n);t=normalize(t+b0*vec2(-t.y,t.x));p+=t*ds;}
 float u=float(j)/11.,here=clamp(asked(p)*gain,0.,1.),had=haveOn==1?textureLod(have,p*ppm/S,0.).r:0.,sd=float(gl_VertexID&1)*2.-1.,hw=r0.x*(1.+.3*(rnd(r)*2.-1.)),w=hw+1./ppm+spill,e_=j==0?-w:j==11?w:0.,pr=min(1.,law(min(need*1.5,here),had)*mix(1.,.45+.72*sin(3.1416*pow(u,.6)),taper)*r1.y);
 p+=vec2(-t.y,t.x)*sd*w+t*e_;m=vec4(u*L+e_,sd*w,hw,pr);a=vec4(0,ds,L,3);b=vec4(rnd(r),r1.z,r0.z,r1.x*mix(1.,.7+.6*rnd(r),vary));c=vec4(0,0,roundEnd,0);d=vec4(0);e=vec4(need,rnd(r),float(k),float(seat&4095));pk=vec4(0);ps=vec3(0);gl_Position=need<least||hw<=0.?vec4(2,2,2,1):vec4(p*ppm/S*2.-1.,0,1);}`
/* Strokes where tone is missing. want, have: r16f 0..1 (have: measured by Powder.tone or tone()).  way: rg16f direction, or face: an angle.  pitch mm between seats of the hand, per strokes from each, gap mm between them;
   len, half mm; round: which pass (another one: other places); gain: how much of what is missing one round lays; swing: how much the hand turns (rad); wrist .35 follows the form, 0 ruled; bow: curve of each stroke; taper 0 even .. 1 swelling.
   zones (r8 texture: number of the zone) with table: up to 16 rows {half, len, pot, turn, um, press, load, gap}: one draw for skin, hair, cloth and wall.  Returns how many strokes were tried. */
K.hatch=o=>{const t=tipOf(o.tip||'line'),places=placesOf(o.to),{w,h}=places[0],mm=o.mm||o.to?.mm||o.T?.mm,ppm=ppmOf(places[0],mm),{pitch=4,len=9,half:hw=.45,gap=1,per=8,round=1,turn=0,um=8,load=1e4,pot=0,face=0}=o,cols=Math.ceil(mm/pitch),rows=Math.ceil(h/ppm/pitch),times=cols*rows*per,q=hold(t,o,ppm),row0=new Float32Array(64),row1=new Float32Array(64)
 for(const[i,r]of(o.table||[]).entries())if(r){row0.set([r.half??hw,r.len??len,r.pot??pot,r.turn??turn],i*4);row1.set([r.um??um,r.press??1,r.load??load,r.gap??gap],i*4)}
 G.draw(HATCH,tipText(t,o.in),{to:places,blend:meets(t,o.to,o.blend),n:24,times,in:given({want:o.want,...(o.have?{have:o.have}:{}),...(o.way?{way:o.way}:{}),...(o.zones?{zones:o.zones}:{}),...q.in,grit:grit()},HATCH+t.code),set:{S:[w,h],face:[Math.cos(face),Math.sin(face)],pitch,len,half_:hw,gap,um,load,spill:q.spill,gain:o.gain??.85,least:o.least??.02,bow:o.bow??0,wrist:o.wrist??.35,swing:o.swing??.12,vary:o.vary??.3,taper:o.taper??1,per,cols,round_:round,pot,rows:o.table?16:0,wayOn:o.way?1:0,haveOn:o.have?1:0,row0,row1,turn0:turn,roundEnd:o.blunt?0:1,layers:Math.max(.15,per*2*hw*len*.96/(pitch*pitch)),dry:o.tip==null||o.tip==='stick'||o.tip==='weight'?1:0,strength:o.strength??(o.to?.kind==='ink'&&q.set.potK?Math.max(.02,1-Math.exp(-2*um*(q.set.potK[pot*3]+q.set.potK[pot*3+1]+q.set.potK[pot*3+2])/3)):1),...q.set}});return times}
/* tone(rgb, {paper, blur, mm}): how dark a picture in linear light is already, 0 = paper, 1 = black. For hatch. */
K.tone=(rgb,{paper,blur=1,mm}={})=>{const p=colourOr(rgb.w,rgb.h,paper||'#ffffff'),t=map(rgb.w,rgb.h,'vec4 at(ivec2 q){return vec4(clamp(1.-lum(texelFetch(c,q,0).rgb)/max(.02,lum(texelFetch(p,q,0).rgb)),0.,1.));}',{in:{c:rgb,p},fmt:'r16f'});if(!paper?.t)X.give(p);if(!(blur>0))return t;const b=X.blur(t,blur*ppmOf(rgb,mm),half);X.give(t);return b}
// ------------------------------------------------------------------------------------------------ 4 powder
/* What dry sticks leave: a load on each of the eight heights of the tooth (a, b), dust between them (d), and with many: true the colour of the load (c).  A peak that is full takes no more: loads are simply added, and the law is applied when looking. */
const LOAD='uniform sampler2D A,B,D,Q,gA,gB;uniform bool weighed;vec4 full(vec4 t){return 1.6*(1.-exp(-t/1.6));}\nvoid loads(ivec2 q,out vec4 a,out vec4 b){a=texelFetch(A,q,0);b=texelFetch(B,q,0);if(weighed){float Q_=pow(texelFetch(Q,q,0).r,1./1.7),k=clamp((Q_-.03)/.90,0.,1.),f=max(min(.055,min(k,1.-k)),1e-3);if(k>0.){a+=1.3*smoothstep(vec4(1.-k-f),vec4(1.-k+f),texelFetch(gA,q,0));b+=1.3*smoothstep(vec4(1.-k-f),vec4(1.-k+f),texelFetch(gB,q,0));}}}\n'
K.Powder=class Powder{
 constructor(w,h,T,{many=false}={}){this.kind='powder';this.w=w;this.h=h;this.T=T;this.mm=T.mm;this.a=tmp(w,h);this.b=tmp(w,h);this.d=tmp(w,h,'r16f');this.c=many?tmp(w,h):null;empty([this.a,this.b,this.d,...(many?[this.c]:[])])}
 get into(){return{A:this.a,B:this.b,D:this.d,gA:this.T.a,gB:this.T.b,...(this.q?{Q:this.q}:{})}}
 pull(list,o={}){K.ribbons(list,'stick',{to:this,...o});return this}
 hatch(o){return K.hatch({tip:'stick',to:this,...o})}
 /* on stone: only the pressure adds up, in any order */
 press(list,o={}){if(!this.q){this.q=tmp(this.w,this.h,'r16f');empty(this.q)}K.ribbons(list,'weight',{to:this.q,mm:this.mm,...o});return this}
 swap(o){X.give(...Object.keys(o).map(k=>this[k]));Object.assign(this,o);return this}
 /* finger, stump: mask 0..1 (or none: all over), way: direction, along, across in mm; loss: what stays on the finger, keep: the grain that is left, fill: how far the dust closes the tooth, so that the next stroke lands soft and whole (velvet pastel .8) */
 rub(mask,{way,face,along=5,across=2,loss=.12,keep=.35,fill=0}={}){const{w,h}=this,n=map(w,h,LOAD+'vec4 at(ivec2 q){vec4 a,b;loads(q,a,b);return vec4(.8*dot(full(a)+full(b),vec4(.125))+texelFetch(D,q,0).r);}',{in:this.into,set:{weighed:this.q?1:0},fmt:'r16f'}),s=K.smear(n,{way,face,along,across,mm:this.mm}),a=tmp(w,h),b=tmp(w,h),d=tmp(w,h,'r16f');
  pass('uniform sampler2D A,B,D,N,M;uniform float loss,keep;uniform bool all;layout(location=0)out vec4 a;layout(location=1)out vec4 b;layout(location=2)out vec4 d;void main(){ivec2 q=ivec2(gl_FragCoord.xy);float m=all?1.:clamp(texelFetch(M,q,0).r,0.,1.),k=mix(1.,keep,m);a=texelFetch(A,q,0)*k;b=texelFetch(B,q,0)*k;float here=dot(a+b,vec4(.125));d=vec4(mix(texelFetch(D,q,0).r,max(0.,texelFetch(N,q,0).r*(1.-loss)-here*.3),m));}',{to:[a,b,d],in:{A:this.a,B:this.b,D:this.d,N:s,...(mask?{M:mask}:{})},set:{loss,keep,all:mask?0:1}});X.give(n,s);this.swap({a,b,d});
  /* its colour goes along */if(this.c){const was=this.c,m=K.smear(was,{way,face,along,across,mm:this.mm});this.c=map(w,h,'uniform bool all;vec4 at(ivec2 q){return mix(texelFetch(was,q,0),texelFetch(m,q,0),all?1.:clamp(texelFetch(M,q,0).r,0.,1.));}',{in:{was,m,M:mask||m},set:{all:mask?0:1}});X.give(was,m)}
  return fill>0?this.fill(0,fill):this}
 /* bread, rubber, scraper: clean 0..1. The pits stay grey: a lifted light never looks like bare paper */
 lift(mask,{clean=.9}={}){const{w,h}=this,a=tmp(w,h),b=tmp(w,h),d=tmp(w,h,'r16f');pass('uniform sampler2D A,B,D,M;uniform float clean;uniform bool all;layout(location=0)out vec4 a;layout(location=1)out vec4 b;layout(location=2)out vec4 d;void main(){ivec2 q=ivec2(gl_FragCoord.xy);float m=clean*(all?1.:clamp(texelFetch(M,q,0).r,0.,1.));a=texelFetch(A,q,0)*(1.-m);b=texelFetch(B,q,0)*(1.-m);d=texelFetch(D,q,0)*(1.-.6*m);}',{to:[a,b,d],in:{A:this.a,B:this.b,D:this.d,...(mask?{M:mask}:{})},set:{clean,all:mask?0:1}});
  if(this.q){const q=map(w,h,'uniform float clean;uniform bool all;vec4 at(ivec2 q){return texelFetch(Q,q,0)*(1.-clean*(all?1.:clamp(texelFetch(M,q,0).r,0.,1.)));}',{in:{Q:this.q,M:mask||this.q},set:{clean,all:mask?0:1},fmt:'r16f'});this.swap({q})}return this.swap({a,b,d})}
 /* wax and pressed chalk (k of the load) and rubbed dust (dust 0..1) fill the pits: whoever comes next finds less tooth */
 fill(k=.1,dust=0){const{w,h}=this,a=X.tmp(w,h,'rgba8'),b=X.tmp(w,h,'rgba8');pass('uniform sampler2D A,B,D,gA,gB;uniform float k,dust;layout(location=0)out vec4 a;layout(location=1)out vec4 b;void main(){ivec2 q=ivec2(gl_FragCoord.xy);float o=1.-dust*(1.-exp(-3.*texelFetch(D,q,0).r));a=1.-(1.-min(vec4(1),texelFetch(gA,q,0)+k*texelFetch(A,q,0)))*o;b=1.-(1.-min(vec4(1),texelFetch(gB,q,0)+k*texelFetch(B,q,0)))*o;}',{to:[a,b],in:{A:this.a,B:this.b,D:this.d,gA:this.T.a,gB:this.T.b},set:{k,dust}});this.T={...this.T,a,b};return this}
 /* how dark each place is, 0..1, for hatch */
 tone({blur=1}={}){const t=map(this.w,this.h,LOAD+'vec4 at(ivec2 q){vec4 a,b;loads(q,a,b);return vec4(min(1.,dot(2.-exp(-1.2*a)-exp(-1.2*b),vec4(.125))+.35*(1.-exp(-texelFetch(D,q,0).r))));}',{in:this.into,set:{weighed:this.q?1:0},fmt:'r16f'});if(!(blur>0))return t;const b=X.blur(t,blur*this.w/this.mm,half);X.give(t);return b}
 /* what it looks like on paper (a colour or a texture in linear light).  film, dry, pressed: the stick laid thin, usual, pressed to a skin; stain: the colour of its dust; dust 0..1 */
 see(paper,{film,dry,pressed,stain,dust=.6}={}){const{w,h}=this,p=colourOr(w,h,paper),d=lin(dry||film||'#444240'),f=film?lin(film):d.map(v=>v+(1-v)*.18),q=pressed?lin(pressed):d.map(v=>v*.72);
  const t=map(w,h,LOAD+`uniform vec3 pf,pd,pp,st;uniform bool many;uniform float dust;vec3 one(float t,vec3 g,vec3 f,vec3 d,vec3 p){t=1.6*(1.-exp(-t/1.6));vec3 c=mix(g,f,smoothstep(.02,.55,t));c=mix(c,d,smoothstep(.25,.8,t));return mix(c,p,smoothstep(.95,1.7,t));}
  vec4 at(ivec2 q){vec4 a,b;loads(q,a,b);vec3 g=texelFetch(paper,q,0).rgb,f=pf,d=pd,p=pp,s=st;if(many){vec4 c=texelFetch(C,q,0);if(c.a>1e-4){d=c.rgb/c.a;f=mix(d,g,.25);p=d*.86;s=mix(d,vec3(1),.12);}}
   float D_=dust*(1.-exp(-2.6*texelFetch(D,q,0).r*(1.+.45*tn(vec2(q)/ppm/.55,45u))));g=mix(g,min(g,s)*.55+.45*g*s/max(max(s.r,s.g),max(s.b,.05)),D_);vec3 c=vec3(0);for(int i=0;i<4;i++)c+=one(a[i],g,f,d,p)+one(b[i],g,f,d,p);return vec4(c*.125,1);}`,{in:{...this.into,paper:p,C:this.c||this.d},set:{pf:f,pd:d,pp:q,st:lin(stain||film||dry||'#8a8681'),many:this.c?1:0,dust,weighed:this.q?1:0},mm:this.mm});if(p!==paper)X.give(p);return t}
 free(){X.give(this.a,this.b,this.d,this.c,this.q)}}
// ------------------------------------------------------------------------------------------------ 5 films
/* coat: what is wet and lies on top.  paint: k = K x d (rgb), share; s = S x d (rgb), share; h = microns, gloss, cover, share.   ink: k = K x d (rgb), microns: nothing in it scatters. */
K.coat=(w,h,kind='paint')=>{let mm;if(w?.z){kind=h||'paint';mm=w.mm;h=w.h;w=w.w}const c={kind,mm,k:tmp(w,h)};if(kind==='paint'){c.s=tmp(w,h);c.h=tmp(w,h);empty([c.k,c.s,c.h])}else empty(c.k);return c}
/* colour as it stands when it hides everything (thick), and how much a micron of it hides: s.   K and S are per micron and channel; blue is scattered a little more than red. */
const BLUE=[1,1.095,1.2],ks=R=>(1-R)**2/(2*R),kubelka=(g,k,s)=>{const x=Math.max(Math.sqrt(k*(k+2*s)),1e-6),c=x/Math.tanh(Math.min(x,20));return(s-g*(s+k-c))/(s+k-g*s+c)}
K.pots={leadwhite:{thick:[.88,.86,.80],s:.04,gloss:.5},zincwhite:{thick:'#f3f3ee',s:.02,gloss:.5},titanwhite:{thick:'#f7f6f1',s:.10,gloss:.4},chalk:{thick:'#f1ecdf',s:.008,gloss:.05},
 flesh:{thick:'#d9ad84',s:.045,gloss:.5},ochre:{thick:'#c18c42',s:.018,gloss:.4},redochre:{thick:'#98452b',s:.02,gloss:.35},sienna:{thick:'#a35c2b',s:.008,gloss:.5},umber:{K:[.022,.038,.065],S:[.002,.002,.002],gloss:.45},burntumber:{thick:'#46291b',s:.006,gloss:.45},vandyke:{K:[.030,.055,.095],S:[.001,.001,.001],gloss:.5},bitumen:{K:[.03,.06,.11],S:[.0002,.0002,.0002],gloss:.8},
 boneblack:{K:[.12,.12,.115],S:[.0008,.0008,.0008],gloss:.6},lampblack:{K:[.34,.35,.35],S:[.001,.001,.001],gloss:.3},vermilion:{thick:'#c9341d',s:.05,gloss:.35},redlead:{thick:'#e4581c',s:.04,gloss:.3},redlake:{K:[.004,.06,.05],S:[.0008,.0008,.0008],gloss:.7},carmine:{K:[.004,.085,.040],S:[.0006,.0006,.0006],gloss:.6},
 leadtinyellow:{thick:'#e8d06c',s:.035,gloss:.4},orpiment:{thick:'#e3b02a',s:.03,gloss:.35},gamboge:{K:[.001,.007,.085],S:[0,0,0],gloss:.5},indianyellow:{K:[.0006,.012,.10],S:[0,0,0],gloss:.5},azurite:{thick:'#3f6f9f',s:.010,gloss:.2},ultramarine:{thick:'#28389a',s:.006,gloss:.3},smalt:{thick:'#55669b',s:.003,gloss:.4},indigo:{thick:'#26364d',s:.004,gloss:.3},prussian:{K:[.32,.11,.028],S:[.001,.001,.001],gloss:.5},cobalt:{thick:'#2f57a4',s:.012,gloss:.4},
 malachite:{thick:'#4c9a77',s:.010,gloss:.2},verdigris:{K:[.075,.010,.026],S:[.002,.002,.002],gloss:.6},terreverte:{thick:'#7c8c66',s:.004,gloss:.35},viridian:{K:[.10,.014,.036],S:[.001,.001,.001],gloss:.5}}
/* pot(name | '#hex' | [r, g, b] linear | {thick, s} | {K, S} | {thick, thin, on, um}, {s, gloss, behind}) -> {K: [3], S: [3], gloss}.
   s: 0 makes a dye or a wash: then the colour is what one unit of it makes of white (or of the paper: on), and um counts units (for ink: 1 = density as given).  thin over on, um microns thick: S found from what was seen.  behind: [r, g, b] of the varnish through which the colour was measured. */
K.pot=(c,o={})=>{if(c?.K)return{gloss:.4,...c,...(o.gloss!=null?{gloss:o.gloss}:{})};let q=typeof c==='string'&&K.pots[c]||c;if(typeof q==='string'&&q[0]!=='#')throw Error('SI.kit.pot: no pot '+q);if(typeof q==='string'||Array.isArray(q))q={thick:q};q={s:.04,gloss:.4,...q,...o};if(q.K)return{K:q.K,S:q.S,gloss:q.gloss};
 const R=lin(q.thick).map((v,i)=>clamp(v/(q.behind?.[i]??1),.0015,.97));if(q.s===0){const g=q.on?lin(q.on):[1,1,1];return{K:R.map((v,i)=>Math.max(0,-Math.log(Math.min(1,v/g[i]))/2)),S:[0,0,0],gloss:q.gloss}}
 if(q.thin){const t=lin(q.thin),g=lin(q.on||'#ffffff'),S=R.map((r,i)=>{let a=1e-6,b=1;const k=ks(r),T=clamp(t[i],Math.min(r,g[i])+1e-4,Math.max(r,g[i])-1e-4),up=r>g[i];for(let j=0;j<44;j++){const m=Math.sqrt(a*b),v=kubelka(g[i],k*m*q.um,m*q.um);(v>T)===up?b=m:a=m}return Math.sqrt(a*b)});return{K:R.map((r,i)=>ks(r)*S[i]),S,gloss:q.gloss}}
 const S=BLUE.map(v=>v*q.s);return{K:R.map((r,i)=>ks(r)*S[i]),S,gloss:q.gloss}}
/* what a pot looks like um microns thick over a colour (JavaScript, for choosing thicknesses): linear rgb */
K.over=(ground,pot,um)=>lin(ground).map((g,i)=>kubelka(g,pot.K[i]*um,pot.S[i]*um))
/* mix(colour, [pots], {most: 3}): shares of the tubes that come nearest to a colour, thick. In K and S this is linear; every choice of up to `most` tubes is tried. -> {K, S, gloss, shares, off: how far away, about in L*a*b*} */
const mixed=new Map()
K.mix=(want,tubes,{most=3}={})=>{const list=tubes.map(p=>p.K?p:K.pot(p)),R=lin(want).map(v=>clamp(v,.002,.95)),key=JSON.stringify([R,list.map(p=>[p.K,p.S]),most]);const old=mixed.get(key);if(old)return old
 const n=list.length,f=v=>116*Math.cbrt(v),seen=sh=>[0,1,2].map(c=>{let k=0,s=0;sh.forEach((a,i)=>{k+=a*list[i].K[c];s+=a*list[i].S[c]});const q=k/Math.max(s,1e-9);return 1+q-Math.sqrt(q*q+2*q)}),off=sh=>{const v=seen(sh),y=[0,1,2].map(c=>f(v[c])-f(R[c]));return Math.hypot(...y)}
 let best=null;const tryIt=sh=>{const e=off(sh);if(!best||e<best.e-1e-9)best={e,sh}}
 /* paints differ thousandfold in strength, so shares are sought on a scale of their own strength */
 const size=list.map(p=>p.K[0]+p.K[1]+p.K[2]+p.S[0]+p.S[1]+p.S[2]),row=list.map((p,i)=>[0,1,2].map(c=>{const q=ks(R[c]);return(p.K[c]-q*p.S[c])/size[i]/(1+q)*3}))
 const pick=(from,set)=>{if(set.length){solve(set)}if(set.length<most)for(let i=from;i<n;i++)pick(i+1,[...set,i])}
 const solve=set=>{const m=set.length,sh=Array(n).fill(0);if(m===1){sh[set[0]]=1;return tryIt(sh)}/* least squares with sum 1: the last tube is what the others leave */const l=set[m-1],A=set.slice(0,-1).map(i=>row[i].map((v,c)=>v-row[l][c])),y=row[l].map(v=>-v),M=A.map(a=>[...A.map(b=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]),a[0]*y[0]+a[1]*y[1]+a[2]*y[2]]),k=m-1;
  for(let i=0;i<k;i++){let p=i;for(let j=i+1;j<k;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;if(Math.abs(M[p][i])<1e-14)return;[M[i],M[p]]=[M[p],M[i]];for(let j=0;j<k;j++)if(j!==i){const f=M[j][i]/M[i][i];for(let c=i;c<=k;c++)M[j][c]-=f*M[i][c]}}
  const x=M.map((r,i)=>r[k]/r[i]);x.push(1-x.reduce((a,b)=>a+b,0));if(x.some(v=>v<0))return;let T=0;x.forEach((v,j)=>{sh[set[j]]=v/size[set[j]];T+=sh[set[j]]});tryIt(sh.map(v=>v/T))}
 pick(0,[]);/* what is nearest by the sum is not always nearest to the eye: walk downhill from there */let sh=best.sh,step=.5;for(let k=0;k<60;k++){const e=best.e;for(let i=0;i<n;i++)if(sh[i]>0)for(const f of[1+step,1/(1+step)]){const t=best.sh.map((v,j)=>j===i?v*f:v),T=t.reduce((a,b)=>a+b,0);tryIt(t.map(v=>v/T))}if(best.e>e-1e-6)step*=.5;if(step<.002)break;sh=best.sh}
 const o={K:[0,1,2].map(c=>best.sh.reduce((a,v,i)=>a+v*list[i].K[c],0)),S:[0,1,2].map(c=>best.sh.reduce((a,v,i)=>a+v*list[i].S[c],0)),gloss:best.sh.reduce((a,v,i)=>a+v*list[i].gloss,0),shares:best.sh,off:best.e};if(mixed.size>400)mixed.clear();mixed.set(key,o);return o}
/* lay(base, coat): what lay there, seen through and under the coat -> linear rgb.   height: a height to which its microns are added, in place; fill: microns of paint that level a hollow to a third (0: it follows every thread); level: mm over which it flows out before it sets (stiff .08, fluid .3);
   gloss: a map 0..1 that gets the gloss of the paint, in place;   floor: [r, g, b] the darkest an ink gets. The coat stays yours: empty(coat) and use it again, or X.give it. */
K.lay=(base,c,{to,height,fill=60,level=0,gloss,floor}={})=>{const{w,h}=c.k,g=colourOr(w,h,base),ink=c.kind==='ink';
 const o=map(w,h,'uniform vec3 fl;uniform bool ink;vec4 at(ivec2 q){vec3 b=texelFetch(g,q,0).rgb,K=max(texelFetch(k,q,0).rgb,0.),S=ink?vec3(0):max(texelFetch(s,q,0).rgb,0.);return vec4(ink?fl+(b-fl)*exp(-2.*K):clamp(film(b,K,S),0.,1.),1);}',{to:to||tmp(w,h),in:{g,k:c.k,s:c.s||c.k},set:{fl:floor?lin(floor):[0,0,0],ink:ink?1:0}});if(g!==base)X.give(g)
 if(!ink&&(height||gloss)){const list=[height,gloss].filter(Boolean),flow=level*w/(c.mm||w),H=flow>.3?X.blur(c.h,flow,half):c.h;pass(`uniform sampler2D H;uniform float fill;layout(location=0)out vec4 o0;${list.length>1?'layout(location=1)out vec4 o1;':''}void main(){vec4 h=texelFetch(H,ivec2(gl_FragCoord.xy),0);vec4 a=vec4(h.r,0,0,fill>0.?1.-exp(-h.r/fill):0.),b=vec4(h.g,0,0,h.a);${height?'o0=a;':''}${gloss?(height?'o1':'o0')+'=b;':''}}`,{to:list,in:{H},set:{fill},blend:'over'});if(H!==c.h)X.give(H)}return o}
K.empty=c=>{empty(placesOf(c));return c}
/* share(coat) -> r16f 0..1: how much of each place its paint covers, however thin: the mask of a metal laid on with the brush, of what a wash may not touch, of what cracks */
K.share=c=>map(c.k.w,c.k.h,c.kind==='ink'?'vec4 at(ivec2 q){return vec4(1.-exp(-2.*texelFetch(k,q,0).g));}':'vec4 at(ivec2 q){return vec4(clamp(texelFetch(k,q,0).b,0.,1.));}',{in:{k:c.kind==='ink'?c.k:c.h},fmt:'r16f'})
/* glaze(rgb, pot, um): one even film (varnish, a toned sheet, dirt), um a number or an r16f texture of microns */
K.glaze=(rgb,pot,um=1)=>{const p=pot.K?pot:K.pot(pot),{w,h}=rgb;return map(w,h,'uniform vec3 K_,S_;uniform float um;uniform bool even;vec4 at(ivec2 q){float d=even?um:texelFetch(T,q,0).r;return vec4(clamp(film(texelFetch(g,q,0).rgb,K_*d,S_*d),0.,1.),1);}',{in:{g:rgb,T:um?.t?um:rgb},set:{K_:p.K,S_:p.S,um:um?.t?1:um,even:um?.t?0:1}})}
/* wash(coat, mask, pot, {um, mm, T, line, rim, bead, cloud, grain, rag, lobe, soft}): a wash filled into a shape (mask: r8 or r16f, 0..1) that dries.
   line, rim: how much darker its edge dries, and how wide (mm); bead: more of it at the lower side; cloud; grain: settling in the pits; rag, lobe: how far and how long the edge wanders; soft: mm over which it dies away instead (damp paper) */
K.wash=(c,mask,pot,o={})=>{const{w,h}=c.k,p=pot.K?pot:K.pot(pot),mm=o.mm||o.T?.mm||c.mm,ppm=ppmOf(c.k,mm),{um=1,line=.27,rim=.10,bead=0,cloud=.10,grain=.12,rag=.05,lobe=1.2,soft=0,seed=1}=o,r=SI.random(hash(seed,711)),d=X.distance(w,h,'texelFetch(mask,q,0).r',{cover:true,far:Math.max(4,Math.ceil((Math.max(rim*3,soft,rag*4)+.3)*ppm)),in:{mask},linear:true}),ink=c.kind==='ink'
 pass(`uniform sampler2D d,gA,gB;uniform vec3 K_,S_;uniform vec2 at_;uniform float um,line,rim,bead,cloud,grain,rag,lobe,soft,gl;uniform bool toothOn,ink;layout(location=0)out vec4 o0;${ink?'':'layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;'}
  void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec2 p=gl_FragCoord.xy/ppm+at_;float e=texelFetch(d,q,0).r/ppm+rag*(.8*tn(p/lobe,51u)+.5*tn(p/(.35*lobe),52u)),on=soft>0.?smoothstep(-.5*soft,.5*soft,e):clamp(e*ppm+.5,0.,1.);if(on<=0.)discard;
  float dn=texelFetch(d,q+ivec2(0,2),0).r-texelFetch(d,q-ivec2(0,2),0).r,D=1.+cloud*(.75*tn(p/8.,53u)+.6*tn(p/2.7,54u))+(soft>0.?0.:line*(1.-bead*clamp(dn*.3,-1.,1.))*exp(-pow(max(e,0.)/rim,2.))*fade(rim)*1.2);
  if(toothOn)D*=1.+grain*4.*(.5-dot(texelFetch(gA,q,0)+texelFetch(gB,q,0),vec4(.125)));float t=um*on*max(D,0.);o0=vec4(K_*t,ink?t:on);${ink?'':'o1=vec4(S_*t,on);o2=vec4(t,gl*on,on,on);'}}`,
  {to:placesOf(c),ppm,in:{d,...(o.T?{gA:o.T.a,gB:o.T.b}:{})},set:{K_:p.K,S_:p.S,at_:[r()*300,r()*300],um,line,rim,bead,cloud,grain,rag,lobe,soft,gl:p.gloss,toothOn:o.T?1:0,ink:ink?1:0},blend:o.blend||(ink?'add':'over')});X.give(d);return c}
// ------------------------------------------------------------------------------------------------ 6 light
/* Lamps: azimuth and height in degrees (0, 0 is the camera; + is right and up), half width and half height of the box, strength.  room: what a mirror sees: floor, ceiling, height of the horizon in degrees, more to one side. */
const LAMPS=K.lamps={copy:{list:[[-45,8,9,22,1.6],[45,8,9,22,1.6]],amb:.35,cast:0,samples:1,gain:0},gallery:{list:[[-45,18,8,20,2.6],[45,18,8,20,1.8]],amb:.30,cast:4,samples:4,gain:1},raking:{list:[[-72,14,9,16,7]],amb:.10,cast:6,samples:4,gain:1},above:{list:[[-14,58,22,10,6],[48,30,12,26,1.2]],amb:.24,cast:6,samples:4,gain:1},
 sky:{list:[[-30,55,60,30,.6]],amb:.8,cast:0,samples:4,gain:.5,hollow:[[1,.9],[20,.6]]},room:{list:[[-55,25,11,32,7.5],[66,20,10,32,4.5],[0,72,40,12,3.5]],amb:.16,cast:6,samples:4,gain:1},
 gold:{list:[[-30,14,8,22,2.6],[36,24,8,18,2.2],[4,58,30,10,1.6]],amb:.24,cast:4,samples:4,gain:1}}
const LIGHT=`uniform sampler2D rgb,z,zv,aoA,aoB,glossT,metalT,leafT;uniform float amb,alpha,f0,gain,spreadK,varnish,grainM,tiltM,bounce,metalK,leafA,leafH;uniform vec3 leaf,tint,haze;uniform vec4 lamp[6],room;uniform vec4 holes;uniform float B[6];uniform int n,walk,ss;uniform bool glossOn,metalOn,leafOn;
float ph(float x){x*=.7071;float t=1./(1.+.3275911*abs(x)),y=1.-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*exp(-x*x);return x<0.?-y:y;}
float e(float t,float A,float s){return .5*(ph((t+A)/s)-ph((t-A)/s));}
vec2 S_;float hz(vec2 p){return textureLod(z,p/S_,0.).r*.001;}
vec4 at(ivec2 q){vec2 p=vec2(q)+.5;S_=vec2(textureSize(rgb,0));vec3 c=texelFetch(rgb,q,0).rgb;float st=S_.x/float(textureSize(z,0).x),D=0.,D0=0.,G0=0.,al=glossOn?.55*pow(.25,clamp(texelFetch(glossT,q,0).r,0.,1.)):alpha,sp=textureLod(z,p/S_,0.).g*spreadK,mk=metalOn?clamp(texelFetch(metalT,q,0).r*metalK,0.,1.):0.;vec3 G=vec3(0),M=vec3(0),F0=leafOn?texelFetch(leafT,q,0).rgb:leaf;
 int g=ss>8?4:ss>1?2:1,N=g*g;for(int k=0;k<N;k++){vec2 u=p+(N>1?(vec2(float(k%g),float(k/g))+.5)/float(g)-.5:vec2(0));float h=hz(u);vec2 s2=vec2(hz(u+vec2(.5*st,0))-hz(u-vec2(.5*st,0)),hz(u-vec2(0,.5*st))-hz(u+vec2(0,.5*st)))*ppm/st;vec3 n1=normalize(vec3(-s2,1));
  vec2 sv=s2;if(varnish>0.){vec2 w=vec2(textureLod(zv,(u+vec2(.5*st,0))/S_,0.).r-textureLod(zv,(u-vec2(.5*st,0))/S_,0.).r,textureLod(zv,(u-vec2(0,.5*st))/S_,0.).r-textureLod(zv,(u+vec2(0,.5*st))/S_,0.).r)*.001*ppm/st;sv=mix(s2,w,varnish);}
  float zc=0.;if(mk>0.&&tiltM>0.){float m=max(1.,1./(ppm*grainM));vec2 f=(u/ppm)/max(grainM,.35/ppm);uint a=uint(hashed(ivec2(floor(f)),61u)*1e6);sv+=tiltM/m*1.6*vec2(hashed(ivec2(floor(f)),62u)-.5,hashed(ivec2(floor(f)),63u)-.5)*2.;}
  vec3 nv=normalize(vec3(-sv,1)),R=2.*nv.z*nv-vec3(0,0,1);float az=degrees(atan(R.x,max(R.z,1e-3))),el=degrees(asin(clamp(R.y,-1.,1.))),wide=2.*degrees(sp),sg=max(length(vec2(degrees(al)*.62,wide)),.6),sm=max(length(vec2(degrees(leafA)*.62,wide)),.6),sh=length(vec2(sm,20.)),Gs=0.,Ms=0.;
  for(int i=0;i<n;i++){vec4 l=lamp[i];float A=radians(l.x),E=radians(l.y),om=B[i]*radians(l.z)*radians(l.w)*1.2732;vec3 d=vec3(sin(A)*cos(E),sin(E),cos(A)*cos(E));float open=1.;
   if(i<2&&walk>0&&(k==0||N>1&&k==N-1)){vec2 w=normalize(vec2(d.x,-d.y)+1e-6);float tn_=d.z/max(length(d.xy),.05);for(int j=1;j<=walk;j++){float t=.09*float(j*j);open=min(open,1.-clamp((hz(u+w*t*ppm)-h-t*tn_)/(.12*t*tn_+.004),0.,1.));}}
   D+=om*max(0.,dot(n1,d))*open;Gs+=B[i]*e(az-l.x,l.z,sg)*e(el-l.y,l.w,sg)*open;if(mk>0.)Ms+=B[i]*open*(e(az-l.x,l.z,sm)*e(el-l.y,l.w,sm)+leafH*e(az-l.x,l.z,sh)*e(el-l.y,l.w,sh));if(k==0){D0+=om*max(0.,d.z);G0+=B[i]*e(-l.x,l.z,sg)*e(-l.y,l.w,sg);}}
  float F=f0+(1.-f0)*pow(1.-clamp(nv.z,0.,1.),5.);G+=vec3(F*Gs);if(mk>0.){float see=room.x+(room.y-room.x)*(.5+.5*ph((el-room.z)/length(vec2(24.,sm))))+room.w*ph(az/length(vec2(50.,sm)));vec3 again=mix(vec3(1),F0,clamp(bounce*(length(sv)*1.6+sp),0.,1.));M+=F0*again*(max(see,0.)+Ms*.55);}}
 float f=1./float(N),E0=amb+D0;D*=f;if(walk>0&&N>1)D=D;G=(G*f-f0*G0)*gain;float ao=1.;if(holes.y>0.)ao*=clamp(1.-holes.y*(textureLod(aoA,p/S_,0.).r-textureLod(z,p/S_,0.).r)*.001/holes.x,.15,1.25);if(holes.w>0.)ao*=clamp(1.-holes.w*(textureLod(aoB,p/S_,0.).r-textureLod(z,p/S_,0.).r)*.001/holes.z,.15,1.25);
 vec3 o=c*tint*(amb*ao+D)/E0+haze+max(G,-.2*c)/E0*mix(1.,ao,.5);return vec4(max(vec3(0),mix(o,M*f*tint,mk)),1);}`
/* light(rgb, z, {mm, lamps, ...}) -> linear rgb.  Flat paint keeps exactly the colour it was given; everything else follows from the slopes, which are true: microns over mm.
   alpha: roughness of the gloss (.14 slip, .3 varnish, .5 wax), or gloss: a map 0..1 as lay() makes it;  f0 .045 varnish, 0 none (paper: lamps 'copy').   varnish: microns that fill the hollows before it shines;  tint, haze: [r, g, b] what the varnish lets through and adds.
   metal: a mask (r16f, r8) with leaf: its colour '#..' | [r, g, b] | texture, leafAlpha (.05 burnished .. .3 shell gold), leafHaze: the wide glow round each lamp that crumpled leaf adds (1.5), room, flake: [mm, tilt] for metal in grains, bounce: how much redder light gets inside dents.   hollow: [[mm, k], ...] sky light in pits.   relief: 1; other values only to compare. */
K.leaf={gold:[1,.77,.34],pale:[1,.84,.52],silver:[.97,.96,.92],tin:[.72,.70,.66],copper:[.95,.64,.54],bronze:[.80,.58,.32]}
K.light=(rgb,z,o={})=>{const L=typeof o.lamps==='string'||!o.lamps?LAMPS[o.lamps||'gallery']:Array.isArray(o.lamps)?{...LAMPS.room,list:o.lamps}:o.lamps;if(!L)throw Error('SI.kit.light: no lamps '+o.lamps);const{w,h}=rgb,mm=o.mm,ppm=ppmOf(rgb,mm),list=L.list.slice(0,6),lamp=new Float32Array(24),B=new Float32Array(6),made=[],own=z||K.height(w,h);if(!z)made.push(own);list.forEach((l,i)=>{lamp.set(l.slice(0,4),i*4);B[i]=l[4]});for(let i=list.length;i<6;i++)lamp.set([0,0,1,1],i*4)
 const from={rgb,z:own},zs=own.w/w,holes=(o.hollow??L.hollow??[]).slice(0,2),v=o.varnish??0,blur=r=>{const t=X.blur(own,r*ppm*zs,{fmt:'r16f',linear:true});made.push(t);return t};if(v>0)from.zv=blur(.22);if(holes[0])from.aoA=blur(holes[0][0]);if(holes[1])from.aoB=blur(holes[1][0]);if(o.gloss?.t)from.glossT=o.gloss;if(o.metal){from.metalT=o.metal;if(o.leaf?.t)from.leafT=o.leaf}
 const t=map(w,h,LIGHT,{ppm,to:o.to||undefined,in:from,set:{amb:o.amb??L.amb,alpha:o.alpha??.3,f0:o.f0??(L.gain?.045:0),gain:o.gain??(L.gain||0),spreadK:o.spread??1,varnish:v/(v+6),lamp,B,n:list.length,walk:o.cast??L.cast,ss:o.samples??L.samples,glossOn:o.gloss?.t?1:0,tint:o.tint||[1,1,1],haze:o.haze||[0,0,0],holes:[holes[0]?.[0]||1,holes[0]?.[1]||0,holes[1]?.[0]||1,holes[1]?.[1]||0],
  metalOn:o.metal?1:0,metalK:1,leafOn:o.leaf?.t?1:0,leaf:o.leaf?.t?[1,1,1]:lin(K.leaf[o.leaf||'gold']||o.leaf),leafA:o.leafAlpha??.06,leafH:o.leafHaze??1.5,room:o.room||[.14,.95,18,.10],grainM:o.flake?.[0]??.05,tiltM:o.flake?.[1]??0,bounce:o.bounce??.8}});X.give(made);return t}
// ------------------------------------------------------------------------------------------------ 7 smear
const SMEAR=`uniform sampler2D t,way,mask,keep,A,C;uniform vec2 face;uniform float sa,sc,sz;uniform ivec4 has_;uniform bool byA,byC;
#define has bvec4(has_)
vec4 at(ivec2 q){vec2 S=vec2(textureSize(t,0)),p=vec2(q)+.5,z=p/S;vec4 was=texelFetch(t,q,0);float m=has.y?clamp(textureLod(mask,z,0.).r,0.,1.):1.;if(m<=0.)return was;vec2 d=has.x?textureLod(way,z,0.).xy:face;d=normalize(d+1e-6);
 float a=(byA?textureLod(A,z,0.).r*ppm:sa),c=(byC?textureLod(C,z,0.).r*ppm:sc),w=0.;if(a<.15&&c<.15)return was;a=max(a,.15);c=max(c,.15);vec4 s=vec4(0);for(int j=-2;j<=2;j++){float y=float(j)*.9;for(int i=-8;i<=8;i++){float x=float(i)*.32,g=exp(-.5*(x*x+y*y));vec2 u=(p+d*x*a+vec2(-d.y,d.x)*y*c)/S;if(has.z)g*=1.-clamp(textureLod(keep,u,0.).r,0.,1.);s+=g*textureLod(t,u,0.);w+=g;}}
 return w>1e-4?mix(was,s/w*sz,m):was;}`
/* smear(texture | [textures] | coat, {way, face, along, across, mask, keep, loss, mm}) -> new ones (a coat: the coat itself, with new contents).  way: a direction map, or face: one angle.  along, across: mm (how far a sigma reaches), numbers or r16f maps.
   keep: r16f, 1 = what lies here stays, and nothing of it leaks.  It moves amounts (K x d, loads, densities), never colours. */
K.smear=(t,o={})=>{if(t?.kind){const k=placesOf(t),n=k.map(q=>K.smear(q,{mm:t.mm,...o}));X.give(k);if(t.kind==='paint')[t.k,t.s,t.h]=n;else if(t.kind==='ink')[t.k]=n;else throw Error('SI.kit.smear: a Powder is rubbed with .rub');return t}
 if(Array.isArray(t))return t.map(q=>K.smear(q,o));const ppm=ppmOf(t,o.mm),{along=4,across=1.5,loss=0}=o,big=Math.max(along.t?0:along,across.t?0:across)*ppm,k=big>12?2:1,a=k>1?X.smaller(t,k,half):t,from={t:a,...(o.way?{way:o.way}:{}),...(o.mask?{mask:o.mask}:{}),...(o.keep?{keep:o.keep}:{}),...(along.t?{A:along}:{}),...(across.t?{C:across}:{})}
 const set={face:[Math.cos(o.face||0),Math.sin(o.face||0)],sa:along.t?0:along*ppm/k,sc:across.t?0:across*ppm/k,sz:1-loss,has_:[+!!o.way,+!!o.mask,+!!o.keep,0],byA:+!!along.t,byC:+!!across.t},s=map(a.w,a.h,SMEAR,{ppm:ppm/k,in:from,set,fmt:t.fmt==='r8'?'r16f':t.fmt==='rgba8'?'rgba16f':t.fmt});if(k<2)return s
 /* back to full size: only where it was smeared */const out=map(t.w,t.h,'uniform sampler2D t,s,mask;uniform bool has;vec4 at(ivec2 q){vec2 z=(vec2(q)+.5)/vec2(textureSize(t,0));return mix(texelFetch(t,q,0),textureLod(s,z,0.),has?smoothstep(0.,.12,textureLod(mask,z,0.).r):1.);}',{in:{t,s,mask:o.mask||t},set:{has:o.mask?1:0},fmt:s.fmt});X.give(a,s);return out}
// ------------------------------------------------------------------------------------------------ 8 planes
/* planes(field, {at: [shares], mm, brush, hand, soft, mask, seed}) -> rgba16f: step 0..1, mm to the nearest border, and the direction in which the field grows there.
   at: a border runs where this share of the (masked) sheet is darker: .3 .6 .85 gives four tones, whoever sits.  brush: mm it looks away over; hand: mm the border trembles; soft: share of the borders that are lost. */
K.planes=(f,{at=[.25,.5,.8],mm,brush=3,hand=.5,soft=.2,mask,seed=1}={})=>{const{w,h}=f,ppm=ppmOf(f,mm),r=SI.random(hash(seed,721)),n=Math.min(8,at.length);let b;if(mask){const m=map(w,h,'vec4 at(ivec2 q){float m=texelFetch(mask,q,0).r;return vec4(texelFetch(f,q,0).r*m,m,0,1);}',{in:{f,mask},fmt:'rg16f'}),s=X.blur(m,brush*ppm,half);b=map(w,h,'vec4 at(ivec2 q){vec2 v=texelFetch(s,q,0).rg;return vec4(v.r/max(v.g,1e-3));}',{in:{s},fmt:'r16f'});X.give(m,s)}else b=X.blur(f,brush*ppm,{fmt:'r16f',linear:true})
 const lim=X.stats(b,{code:mask?'uniform sampler2D mask;vec2 value(ivec2 q){return vec2(texelFetch(t,q,0).r,texelFetch(mask,q,0).r>.5?1.:0.);}':undefined,in:mask?{mask}:{}}),from={b,lim,mask:mask||b},hist=X.count(w,h,`uniform bool some;vec2 value(ivec2 q){vec4 a=texelFetch(lim,ivec2(0),0);return vec2((texelFetch(b,q,0).r-a.x)/a.y,!some||texelFetch(mask,q,0).r>.5?1.:0.);}`,{in:from,set:{some:mask?1:0},lo:-5,hi:5,step:Math.max(1,Math.round(w/256))})
 const cut=X.map(8,1,'uniform float want[8];vec4 at(ivec2 q){vec4 l=texelFetch(lim,ivec2(0),0);float s=0.,a=0.;for(int i=0;i<1024;i++)s+=texelFetch(hist,ivec2(i,0),0).r;for(int i=0;i<1024;i++){float v=texelFetch(hist,ivec2(i,0),0).r;if(a+v>=want[q.x]*s&&v>0.)return vec4(l.x+l.y*((float(i)+(want[q.x]*s-a)/v)/102.4-5.));a+=v;}return vec4(1e9);}',{in:{hist,lim},set:{want:Float32Array.from({length:8},(_,i)=>at[i]??2)},fmt:'r32f'})
 const o=map(w,h,`uniform float hand,lost;uniform vec2 at_;uniform int n;float F(ivec2 q){return texelFetch(b,clamp(q,ivec2(0),textureSize(b,0)-1),0).r;}
 vec4 at(ivec2 q){float v=F(q);vec2 g=.25*vec2(F(q+ivec2(2,0))-F(q-ivec2(2,0)),F(q+ivec2(0,2))-F(q-ivec2(0,2)));float G=max(length(g),2e-4);vec2 p=vec2(q)/ppm+at_;float j=hand*ppm*(.75*tn(p/3.1,71u)+.45*tn(p/1.1,72u)),s=0.,e=1e9,L=bellof(1.-lost);for(int i=0;i<n;i++){float d=(v-texelFetch(cut,ivec2(i,0),0).r)/G+j,f=lost>0.?smoothstep(L-.25,L+.25,tn(p/14.,80u+uint(i)))*2.5*ppm:0.;s+=smoothstep(-.5-f,.5+f,d);if(abs(d)<abs(e))e=d;}return vec4(s/float(n),e/ppm,g/G);}`,{ppm,in:{b,cut},set:{hand,lost:soft,n,at_:[r()*300,r()*300]}});X.give(b,lim,hist,cut);return o}
// ------------------------------------------------------------------------------------------------ 9 wear
/* wear({layers: [{rgb, um}, ...], z, guard, mm, seed, cracks, losses}) -> {rgb, z}.  layers: top first, at most three; rgb a texture or a colour, um how thick it is: what is lost shows the next one, and lies that much lower.
   losses {share 0..1, deep: how much of it goes one layer further, cell mm, rough: how ragged (1), lip microns}: exactly that share is gone.  guard: r8/r16f, 1 = nothing is lost here (eyes, mouth).
   cracks {kind: 'canvas' | 'panel', cell mm, open mm, year, amount, turn, by: microns of paint (r16f), full: microns at which they stand open, dirt: colour in them, deep microns, lip}
   grime {col, k 0..1, mm, um}: dirt and old varnish that stayed in the hollows of paint and weave when the picture was cleaned: k strong where the surface lies um deeper than what is around it within mm */
K.wear=({layers=[],z,guard,mm,seed=1,cracks,losses,grime})=>{const top=layers[0].rgb,big=top.t?top:z;if(!big)throw Error('SI.kit.wear: give the top layer as a texture, or z');const{w,h}=big,ppm=w/mm,made=[],tex=c=>{if(c?.t)return c;const t=K.flat(w,h,c);made.push(t);return t},r=SI.random(hash(seed,731)),share=losses?.share||0,cell=losses?.cell||9,fine=losses?.rough??1,amp=[1,.62,.36*fine,.26*fine],sd=Math.hypot(...amp)
 const limit=p=>{let a=-6,b=6;for(let i=0;i<40;i++){const m=(a+b)/2,t=1/(1+.2316419*Math.abs(m)),q=.3989423*Math.exp(-m*m/2)*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));(m>0?1-q:q)<p?a=m:b=m}return a*sd}
 const net=cracks?X.cracks(w,h,{mm,seed,kind:cracks.kind||'canvas',year:cracks.year||1700,amount:cracks.amount??1,cell:cracks.cell||(cracks.kind==='panel'?1.8:4.5),open:cracks.open||.06,turn:cracks.turn,corners:false}):null,on=share>0?1:0
 const f=on?X.field(w,h,[[cell*ppm,cell*ppm,hash(seed,1),amp[0]],[cell*.42*ppm,cell*.42*ppm,hash(seed,2),amp[1]],[cell*.17*ppm,cell*.17*ppm,hash(seed,3),amp[2]],[Math.min(.5,cell*.07)*ppm,Math.min(.5,cell*.07)*ppm,hash(seed,4),amp[3]]]):null,rgb=tmp(w,h),zo=tmp(w,h,'rg16f'),zi=z||K.height(w,h),low=grime?X.blur(zi,(grime.mm??.6)*ppm,{fmt:'r16f',linear:true}):null;if(!z)made.push(zi)
 pass(`uniform sampler2D t0,t1,t2,zi,f,net,guard,by,low;uniform vec3 gcol;uniform float gk,gum;uniform float l1,l2,um0,um1,lip,full,deep,rise_;uniform vec3 dirt;uniform ivec4 has_;
#define has bvec4(has_)
layout(location=0)out vec4 o;layout(location=1)out vec4 Z;
 float F(ivec2 q){return texelFetch(f,clamp(q,ivec2(0),textureSize(f,0)-1),0).r;}
 void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec3 c=texelFetch(t0,q,0).rgb;vec2 z=texelFetch(zi,q,0).rg;float a=0.,b=0.;
 if(gk>0.){float d=(texelFetch(low,q,0).r-z.r)/gum;c=mix(c,c*gcol*1.5+gcol*.06,gk*smoothstep(0.,1.6,d+.22*tn(vec2(q)/ppm/.7,95u)));}
 if(has.x){float g=has.z?texelFetch(guard,q,0).r:0.,v=F(q)+6.*g,l=max(.5*length(vec2(F(q+ivec2(1,0))-F(q-ivec2(1,0)),F(q+ivec2(0,1))-F(q-ivec2(0,1)))),.02),d1=(l1-v)/l,d2=(l2-v)/l;a=clamp(d1+.5,0.,1.);b=clamp(d2+.5,0.,1.);c=mix(mix(c,texelFetch(t1,q,0).rgb,a),texelFetch(t2,q,0).rgb,b);z.r=z.r*mix(1.,.5,a)+lip*exp(min(d1,0.)/(.35*ppm))*(1.-a)-um0*a-um1*b;}
 if(has.y){float n=texelFetch(net,q,0).r,k=has.w?smoothstep(.12,1.,texelFetch(by,q,0).r/full):1.;if(n<0.){float s=-n*k*(1.-a);c=mix(c,dirt,.80*s);z.r-=deep*s;z.g+=.15*s;}else z.r+=rise_*n*k*(1.-a);}
 o=vec4(c,1);Z=vec4(z,0,1);}`,{to:[rgb,zo],ppm,in:{t0:tex(top),t1:tex(layers[1]?.rgb||top),t2:tex(layers[2]?.rgb||layers[1]?.rgb||top),zi,...(f?{f}:{}),...(net?{net}:{}),...(guard?{guard}:{}),...(cracks?.by?{by:cracks.by}:{}),...(low?{low}:{})},
  set:{l1:on?limit(share):-99,l2:on&&losses.deep!==0?limit(share*(losses.deep??.35)):-99,um0:layers[0].um??45,um1:layers[1]?.um??80,lip:losses?.lip??12,full:cracks?.full||40,deep:cracks?.deep??30,rise_:cracks?.lip??8,dirt:lin(cracks?.dirt||'#41362a'),has_:[on,+!!net,+!!guard,+!!cracks?.by],gk:grime?grime.k??.4:0,gum:grime?.um??8,gcol:lin(grime?.col||'#5a4327')}});X.give(f,net,low,made);return{rgb,z:zo}}
// ------------------------------------------------------------------------------------------------ the end, and the beginning
/* end(rgb, {kind: 'oil' | 'paper' | 'print' | 'miniature' | 'pastel' | 'modern', seed, soft, noise}) -> canvas: to the file, once, with the softness of a lens and the grain of a camera */
K.end=(rgb,o={})=>X.scan(rgb,{kind:'paper',...o,linear:true})
/* warm([...]): the programs of these parts, ordered all at once and without waiting; the first use of each then waits only for what is not ready. Names: tooth:kind paper ribbons:tip hatch:tip powder films wash light smear planes wear:canvas wear:panel end.
   Or a function that draws your medium on a sheet of 16 x 16 pixels: nothing is drawn, everything it would need is ordered (nobody() stands in for the sitter). */
const PARTS={tooth:k=>K.tooth(16,16,{mm:8,kind:k||'wove'}),paper:()=>K.paper(K.tooth(16,16,{mm:8})),ribbons:t=>{const T=K.tooth(16,16,{mm:8}),tip=t||'line',L=new K.List;if(TIPS[tip]?.own)K.ribbons(L,tip,{to:tip==='stick'?new K.Powder(16,16,T):tmp(16,16,'r16f'),mm:8,T});else K.ribbons(L,tip,{to:K.coat(16,16),mm:8,T,wet:tip==='brush'})},
 hatch:t=>{const T=K.tooth(16,16,{mm:8}),tip=t||'stick';K.hatch({tip,to:tip==='stick'?new K.Powder(16,16,T):TIPS[tip]?.own?tmp(16,16,'r16f'):K.coat(16,16),want:T.z,mm:8})},powder:()=>{const T=K.tooth(16,16,{mm:8}),P=new K.Powder(16,16,T);P.rub(T.z,{});P.lift(T.z);P.tone();P.see('#ffffff')},films:()=>{const c=K.coat(16,16);K.lay('#ffffff',c,{height:K.height(16,16),gloss:tmp(16,16,'r16f')})},
 wash:()=>K.wash(K.coat(16,16,'ink'),tmp(16,16,'r16f'),K.pot('#808080',{s:0}),{mm:8}),light:()=>{const t=K.flat(16,16,'#808080');K.light(t,K.height(16,16),{mm:8,varnish:4})},smear:()=>K.smear(tmp(16,16),{mm:8}),planes:()=>K.planes(tmp(16,16,'r16f'),{mm:8}),wear:k=>K.wear({layers:[{rgb:K.flat(16,16,'#808080')}],mm:8,losses:{share:.1},cracks:{kind:k||'canvas'}}),end:()=>K.end(K.flat(16,16,'#808080'))}
/* For whoever makes strokes of his own with the brush of the kit (oil.js): its words, what a tip is told, and what fills the samplers nobody filled. */K.inner={WORDS,OUT,TIP,given:(from,code)=>({...given(from,code),grit:grit()})}
K.part=n=>X.work(()=>{const[k,...v]=n.split(':');if(!PARTS[k])throw Error('SI.kit.warm: no part '+n);PARTS[k](v.join(':')||undefined)});K.warm=(what,ink)=>G.warm(typeof what==='function'?()=>X.work(what):()=>what.forEach(K.part),ink)
K.parts=Object.keys(PARTS)
/* ready([...] | () => {...}) -> a promise, kept when nothing at all is left to be made: ordered as with warm, and as soon as the programs are there the tiny sheet is drawn once for real, because the card finishes a program only when it first draws with it.
   For whoever has a moment before the first picture (a page that opens, a worker that waits for work). It never holds the page up for more than a few milliseconds at a time. */
K.ready=async what=>{const tick=()=>new Promise(r=>setTimeout(r,4)),n=K.warm(what),gl=G.gl();while(G.cold())await tick();if(typeof what==='function')X.work(what);else for(const p of what){K.part(p);await tick()}const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();while(gl.clientWaitSync(f,0,0)===gl.TIMEOUT_EXPIRED)await tick();gl.deleteSync(f);return n}
/* nobody(): a sitter of 16 x 20 pixels who is not there, only for warm(() => SI.media.x(SI.kit.nobody(), spec)): B.tex as scene.js makes it, w, h, n, unit. */
K.nobody=(o={})=>{const w=16,h=20,t=f=>X.tmp(w,h,f);return{w,h,n:w*h,unit:4,room:1,tex:{lit:t('rgba16f'),light:t('rg16f'),alb:t('rgba16f'),nor:t('rgba16f'),rest:t('rgba32f'),uv:t('rgba32f')},...o}}
}
