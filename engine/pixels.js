/* PIXELS: what painters do to every pixel of a sheet, done by the graphics card. Shared by all media (owner: media-oil). Everything here builds on gpu.js, so row 0 is the top row.
   A sheet that took hundreds of milliseconds in JavaScript loops takes a few here. Work in textures as long as possible: going back to arrays (SI.gpu.read) is what costs.

   ROOM TO WORK. Textures come from a pool and go back to it, so nothing is made twice.
     SI.px.work(() => { ... return canvas })          every tmp() asked for inside is given back at the end, also after an error
     SI.px.tmp(w, h, fmt = 'rgba16f', {linear, repeat, mips})     a texture to draw into. What is in it is whatever was there before: write every pixel, or pass {clear:true}
     SI.px.give(...textures)                          give some back earlier       SI.px.hold(t)  take t out of the running work(): it is yours, SI.gpu.free it yourself
     SI.px.up(array, w, h, fmt, options)              an array of a sheet as a borrowed texture; fmt r32f, rgb32f (three per pixel), rgba32f, r8 (0..255 comes back as 0..1)
     SI.px.map(w, h, code, {in, set, fmt, linear})    one pass into a new borrowed texture. code: your functions, uniforms and "vec4 at(ivec2 q)", q = the pixel.
                                                      The textures of "in" are declared by themselves; the words of SI.px.glsl.base and .colour are known. Read with texelFetch(name, q, 0)

   MEASUREMENTS OF THE SITTER
     SI.px.measures(B) -> {lit, light, alb, nor, rest, uv}   rgba textures; from B.tex when the studio left them on the card, otherwise packed from the arrays. Read them with texelFetch.
        lit   the sitter as seen, linear rgb;  w: mask 0..1          light  light that falls there, linear rgb;  w: key
        alb   true colour, linear rgb;  w: kind (whole number)       nor    normal;  w: part (whole number)
        rest  place on the standard head;  w: depth (-99 = nobody)   uv     xy: cloth coordinates;  zw: direction of hair or threads in the picture, y down, length 1

   CHANCE AND NOISE
     SI.px.field(w, h, [[cellX, cellY, seed, amp], ...], {fmt:'r16f', linear})   smooth random field, unit spread, cells in px: the same numbers as SI.support.field. All octaves in one pass (at most 12).
                                                      Several channels at once: [[cx,cy,seed,amp,channel], ...] with fmt 'rgba16f'. Slow fields cost no more than fast ones.
     SI.px.table(seed, n = 64)                        the table of SI.noise2(seed, n) as a texture, kept. In GLSL: float n2(sampler2D table, vec2 p) gives what noise2(x, y) gives (0..1)
     SI.px.strip()                                    two million values of chance (unit spread) as a texture, kept. In GLSL: float lot(sampler2D strip, int i)
     GLSL (in every map): uint mixed(uint), uint seeded(uint a, uint b, uint c), float rnd(inout uint s) 0..1, float bell(inout uint s) normal spread

   SOFT AND SHARP
     SI.px.blur(t, sigma, {fmt, edge})                true soft blur of any width, all channels. A wide one is worked small, so it costs no more. SI.support.blur(a, w, h, r) = sigma sqrt(r * (r + 1))
     SI.px.half(t) / SI.px.smaller(t, k)              the mean of 2 x 2 (k x k) pixels
     SI.px.near(w, h, 'cond', {in, set, far})         for every pixel the nearest place where cond holds: rg32f, xy = that pixel (or -1,-1). cond may use q (ivec2) and your textures (decl: further GLSL before it), e.g. 'texelFetch(alb,q,0).w>.5'.
     SI.px.distance(w, h, 'cond', {in, set})          r16f: how far inside (+) or outside (-) of cond a pixel lies, in pixels
     SI.px.distance(w, h, 'share', {cover:true, far, in, set})     the same from a share 0..1 (a drawn shape with soft edges): the border is where the share is a half, found between the pixels (good to about .1 px).
                                                      far: how many pixels away it still has to be right; a small one is much quicker, beyond it stands +-far or more
     SI.px.way(t, {sigma, code})                      which way lines run in a picture: rg = direction (doubled angle), b = how clear it is 0..1. "vec2 along(vec4)" in GLSL gives the unit vector.
     SI.px.shade(height, {lx:.4, ly:.6, top:.42})     r16f light and shade of a relief, unit spread, like SI.support.shade

   COUNTING
     SI.px.stats(t, {c:0, code})                      1 x 1 rgba32f: mean, spread, share of pixels counted. code: "vec2 value(ivec2 q)" = value, weight, reading t
     SI.px.count(w, h, code, {in, set, lo, hi, bins:1024, step:1})   histogram, bins x 1 r32f. code: "vec2 value(ivec2 q)" = value, weight
     SI.px.rank(histogram)                            r32f 0..1: the share below each bin.   SI.px.level(histogram, p, lo, hi)  1 x 1: the value under which a share p lies
     SI.px.even(t, {c:0})                             r16f 0..1, every value equally common, like SI.support.even (grain for chalk and dry brush)

   LINES AND DOTS
     SI.px.lines(w, h, [x0, y0, x1, y1, width, value, ...], {to, fmt:'r16f'})   thin lines with soft sides added up: an array or Float32Array of six numbers per piece; width in px (may be under 1)

   WHAT TIME AND THE LOOM DO
     SI.px.weave(w, h, {mm, seed, weave, cusp, lined, year, relief})   canvas: rgba16f {r height (unit spread), g light and shade of it, b slow unevenness, a thread streaks}, the cloth of SI.canvasGround
     SI.px.boards(w, h, {mm, seed, wood, join})        a wooden panel, the same four channels
     SI.px.cracks(w, h, {mm, seed, kind: 'canvas'|'panel', year, amount, cell})   r16f, -1..0 open crack, 0..1 lit lip beside it, like SI.crackle. The net is grown once per page for each kind and
                                                      period, on an endless sheet, and every picture lies on another part of it, turned another way. null when the year shows none.
                                                      cell: the size of the islands in mm, open: how wide a crack is in mm, turn: true lays the net on its side (wood with its grain upright: panel cracks run along it)
     GLSL (SI.px.glsl.age): vec3 crackled(vec3 rgb, float crack, vec3 gap)   vec3 varnished(vec3 rgb, float thickness, vec3 D, vec3 V) with {D, V} from SI.px.resin({year, years, cleaned})

   THE END
     SI.px.scan(rgb, {kind, height, relief, soft, noise, seed}) -> canvas        SI.scan for a texture of sRGB values 0..1 (height: a texture). linear: true where it holds linear light
     SI.px.canvas(rgb) -> canvas                      just the picture

   GLSL words (SI.px.glsl): base = chance + n2 + lot + catches; colour = enc lin (sRGB and linear light), lab unlab (linear light <-> L*a*b*), lum; spline = the B-spline of field().
     float catches(float grain, float pressure, float soft)   as SI.support.catches: how much chalk or dry paint the tops of a surface take */
{
const G=SI.gpu,{random}=SI
// ---------------------------------------------------------------- words for every program
const base=`
uint mixed(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
uint seeded(uint a,uint b,uint c){return mixed(a^mixed(b+0x9e3779b9u+mixed(c+0x3c6ef372u)));}
float rnd(inout uint s){s=s*747796405u+2891336453u;uint w=((s>>((s>>28)+4u))^s)*277803737u;return float(((w>>22)^w)>>8)/16777216.;}
float bell(inout uint s){float a=rnd(s),b=rnd(s);return sqrt(-2.*log(1.-a*.999999))*cos(6.28318*b);}
float lot(sampler2D strip,int i){i&=2097151;return texelFetch(strip,ivec2(i&2047,i>>11),0).r;}
float n2(sampler2D t,vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec2 m=textureSize(t,0)-1,a=ivec2(i)&m,b=(a+1)&m;return mix(mix(texelFetch(t,a,0).r,texelFetch(t,ivec2(b.x,a.y),0).r,f.x),mix(texelFetch(t,ivec2(a.x,b.y),0).r,texelFetch(t,b,0).r,f.x),f.y);}
float catches(float g,float p,float soft){float t=clamp((g-1.+p)/(2.*soft)+.5,0.,1.);return p<=0.?0.:t*t*(3.-2.*t);}
vec2 along(vec4 d){float l=length(d.xy);vec2 v=l>1e-6?d.xy/l:vec2(1,0);float x=sqrt(max(0.,.5+.5*v.x));return vec2(x,x>1e-3?.5*v.y/x:1.);}
`
const colour=`
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 enc(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
vec3 lin(vec3 c){return mix(c/12.92,pow((max(c,0.)+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 f3(vec3 t){return mix(7.787*t+16./116.,pow(max(t,1e-6),vec3(1./3.)),step(.008856,t));}
vec3 g3(vec3 t){return mix((t-16./116.)/7.787,t*t*t,step(.2069,t));}
vec3 lab(vec3 c){vec3 x=f3(vec3(dot(c,vec3(.4124,.3576,.1805))/.9505,dot(c,vec3(.2126,.7152,.0722)),dot(c,vec3(.0193,.1192,.9505))/1.089));return vec3(116.*x.y-16.,500.*(x.x-x.y),200.*(x.y-x.z));}
vec3 unlab(vec3 l){float y=(l.x+16.)/116.;vec3 x=g3(vec3(y+l.y/500.,y,y-l.z/200.))*vec3(.9505,1.,1.089);return max(vec3(0),vec3(dot(x,vec3(3.2406,-1.5372,-.4986)),dot(x,vec3(-.9689,1.8758,.0415)),dot(x,vec3(.0557,-.2040,1.0570))));}
`
const spline=`vec4 bspline(float t){float u=1.-t;return vec4(u*u*u,3.*t*t*t-6.*t*t+4.,3.*u*u*u-6.*u*u+4.,t*t*t)/6.;}`
// ---------------------------------------------------------------- room to work
const SIZE={r8:1,rg8:2,rgba8:4,r16f:2,rg16f:4,rgba16f:8,r32f:4,rg32f:8,rgba32f:16,rgb32f:12,r32i:4},LIMIT=1.2e9,THRIFT=6e7
const pool=new Map();let scope=null,held=0
const bytes=t=>t.w*t.h*SIZE[t.fmt]*(t.mips?1.34:1)
const track=t=>{t.out=true;if(scope)scope.add(t);return t}
const tmp=(w,h,fmt='rgba16f',o={})=>{const k=[w,h,fmt,+!!o.linear,+!!o.repeat,+!!o.mips].join(),l=pool.get(k);let t=l?.pop();if(t)held-=bytes(t);else{t=G.tex(w,h,fmt,null,o);t.pool=k}if(o.clear)G.pass('out vec4 o;void main(){o=vec4(0);}',{to:t});return track(t)}
const give=(...list)=>{for(const t of list.flat()){if(!t||!t.pool||!t.out)continue;t.out=false;scope?.delete(t);let l=pool.get(t.pool);if(l)pool.delete(t.pool);else l=[];pool.set(t.pool,l);l.push(t);held+=bytes(t)}
 // The pool never grows without end: the sizes that were not asked for the longest go first.
 shed(SI.thrift?THRIFT:LIMIT)}
const shed=most=>{for(const[k,l]of pool){if(held<=most)break;while(l.length&&held>most){const t=l.shift();held-=bytes(t);G.free(t)}if(!l.length)pool.delete(k)}}
G.resting(()=>shed(0))
const hold=t=>{scope?.delete(t);t.pool=null;return t}
const work=fn=>{const old=scope;scope=new Set;try{return fn()}finally{const mine=[...scope];scope=old;give(mine)}}
const up=(a,w,h,fmt='r32f',o)=>{if(fmt==='r8'&&a instanceof Uint8Array||ArrayBuffer.isView(a)){const t=tmp(w,h,fmt,o);G.put(t,a);return t}throw Error('up() takes a typed array')}
// Every texture handed in that the code speaks of is declared by itself, unless the code does it. What it does not use is left out: the same code is then the same program, whatever else was handed in.
const declare=(from,code)=>Object.keys(from||{}).filter(k=>new RegExp('\\b'+k+'\\b').test(code)&&!new RegExp('uniform\\s+sampler2D[^;]*\\b'+k+'\\b').test(code)).sort().map(k=>`uniform sampler2D ${k};`).join('')
const map=(w,h,code,{in:from,set,fmt='rgba16f',to,blend,box,...o}={})=>G.pass(base+colour+'layout(location=0)out vec4 o;'+declare(from,code)+code+'\nvoid main(){o=at(ivec2(gl_FragCoord.xy));}',{to:to||tmp(w,h,fmt,o),in:from,set,blend,box})
// ---------------------------------------------------------------- the sitter
const PACK=`uniform sampler2D lit,light,key,mask,alb,kind,part,nor,rest,depth,uv,tan2;layout(location=0)out vec4 a0;layout(location=1)out vec4 a1;layout(location=2)out vec4 a2;layout(location=3)out vec4 a3;layout(location=4)out vec4 a4;layout(location=5)out vec4 a5;
#define F(t) texelFetch(t,q,0)
#define R(t,k) texelFetch(t,ivec2(q.x*3+k,q.y),0).r
#define T(t) vec3(R(t,0),R(t,1),R(t,2))
void main(){ivec2 q=ivec2(gl_FragCoord.xy);a0=vec4(T(lit),F(mask).r);a1=vec4(F(light).rrr,F(key).r);a2=vec4(T(alb),floor(F(kind).r*255.+.5));a3=vec4(T(nor),floor(F(part).r*255.+.5));a4=vec4(T(rest),F(depth).r);a5=vec4(F(uv).rg,F(tan2).rg);}`
const measures=B=>{if(B.tex){const{lit,light,alb,nor,rest,uv,veil}=B.tex;return{lit,light,alb,nor,rest,uv,...(veil?{veil}:{})}}const{w,h}=B,T=(a,f)=>f==='rgb32f'?up(a,w*3,h,'r32f')/* three times as wide goes up faster than three channels */:up(a,w,h,f),from={lit:T(B.lit,'rgb32f'),light:T(B.light,'r32f'),key:T(B.key,'r32f'),mask:T(B.mask,'r32f'),alb:T(B.alb,'rgb32f'),kind:T(B.kind,'r8'),part:T(B.part,'r8'),nor:T(B.nor,'rgb32f'),rest:T(B.rest,'rgb32f'),depth:T(B.depth,'r32f'),uv:T(B.uv,'rg32f'),tan2:T(B.tan,'rg32f')},H='rgba16f',m={lit:tmp(w,h,H),light:tmp(w,h,H),alb:tmp(w,h,H),nor:tmp(w,h,H),rest:tmp(w,h,'rgba32f'),uv:tmp(w,h,'rgba32f')}
 G.pass(PACK,{to:[m.lit,m.light,m.alb,m.nor,m.rest,m.uv],in:from});give(Object.values(from));return m}
// ---------------------------------------------------------------- chance
const strip=()=>G.keep('px strip',()=>G.tex(2048,1024,'r32f',SI.support.strip()))
const table=(seed,n=64)=>G.keep('px table '+(seed>>>0)+' '+n,()=>{const r=random(seed),a=new Float32Array(n*n);for(let i=0;i<a.length;i++)a[i]=r();return G.tex(n,n,'r32f',a)})
const FIELD=n=>spline+`uniform sampler2D strip;uniform vec4 cell[${n}];uniform vec4 put[${n}];
vec4 at(ivec2 q){vec4 s=vec4(0);for(int k=0;k<${n};k++){int off=int(cell[k].z),nx=int(cell[k].w),c=int(put[k].w);float amp=put[k].z;
 if(nx<0){s[c]+=amp*lot(strip,off+q.y*(-nx)+q.x);continue;}
 vec2 p=vec2(q)/cell[k].xy+put[k].xy,b=floor(p);vec4 u=bspline(p.x-b.x),v=bspline(p.y-b.y);float t=0.;for(int j=0;j<4;j++){int o=off+(int(b.y)+j)*nx+int(b.x);t+=v[j]*(u.x*lot(strip,o)+u.y*lot(strip,o+1)+u.z*lot(strip,o+2)+u.w*lot(strip,o+3));}s[c]+=amp*t;}return s;}`
const field=(w,h,list,{fmt='r16f',...o}={})=>{list=list.filter(f=>f[3]!==0);if(!list.length)list=[[9,9,1,0]];const n=list.length,cell=new Float32Array(n*4),put=new Float32Array(n*4),S=1<<21,H=SI.support.hash;list.forEach(([cx,cy,seed,amp=1,c=0],k)=>{if(cx<1){amp*=Math.sqrt(cx);cx=1}if(cy<1){amp*=Math.sqrt(cy);cy=1}
  if(cx===1&&cy===1){const m=w*h;cell.set([1,1,H(seed,11)%(m<S?S-m:S),-w],k*4);put.set([0,0,amp,c],k*4);return}const r=random(H(seed,7)),ox=r(),oy=r(),nx=Math.ceil(w/cx)+5,ny=Math.ceil(h/cy)+5;cell.set([cx,cy,H(seed,11)%Math.max(1,S-nx*ny),nx],k*4);put.set([ox,oy,amp*2.087,c],k*4)})
 return map(w,h,FIELD(n),{in:{strip:strip()},set:{cell,put},fmt,...o})}
// ---------------------------------------------------------------- soft and sharp
const smaller=(t,k,{fmt=t.fmt,...o}={})=>k<2?t:map(Math.ceil(t.w/k),Math.ceil(t.h/k),`uniform sampler2D t;const int K=${k};vec4 at(ivec2 q){ivec2 S=textureSize(t,0)-1;vec4 s=vec4(0);for(int y=0;y<K;y++)for(int x=0;x<K;x++)s+=texelFetch(t,min(q*K+ivec2(x,y),S),0);return s/float(K*K);}`,{in:{t},fmt,...o})
const BLUR=`uniform sampler2D t;uniform ivec2 d;uniform float s;uniform int R;vec4 at(ivec2 q){ivec2 S=textureSize(t,0)-1;vec4 a=texelFetch(t,q,0);float w=1.;for(int i=1;i<=R;i++){float g=exp(-float(i*i)/(2.*s*s));a+=g*(texelFetch(t,clamp(q+d*i,ivec2(0),S),0)+texelFetch(t,clamp(q-d*i,ivec2(0),S),0));w+=2.*g;}return a/w;}`
const blur=(t,s,{fmt=t.fmt==='r32f'?'r16f':t.fmt==='rgba32f'||t.fmt==='rgba8'?'rgba16f':t.fmt==='rg32f'?'rg16f':t.fmt==='r8'?'r16f':t.fmt,linear=false}={})=>{if(!(s>.05))return map(t.w,t.h,'uniform sampler2D t;vec4 at(ivec2 q){return texelFetch(t,q,0);}',{in:{t},fmt,linear});const k=s>5?2**Math.floor(Math.log2(s/2.5)):1,a=smaller(t,k,{fmt}),z=k>1?Math.sqrt(Math.max(1,s*s-(k*k-1)/12-k*k*.33))/k:s,R=Math.max(1,Math.ceil(z*2.8)),b=map(a.w,a.h,BLUR,{in:{t:a},set:{d:[1,0],s:z,R},fmt});if(a!==t)give(a);const c=map(a.w,a.h,BLUR,{in:{t:b},set:{d:[0,1],s:z,R},fmt,linear:k<2&&linear});give(b);if(k<2)return c
 // Back to full size along a spline, so that no steps are seen.
 const out=map(t.w,t.h,spline+`uniform sampler2D t;uniform float k;vec4 at(ivec2 q){vec2 p=(vec2(q)+.5)/k-.5,b=floor(p);vec4 u=bspline(p.x-b.x),v=bspline(p.y-b.y),s=vec4(0);ivec2 S=textureSize(t,0)-1;for(int j=0;j<4;j++)for(int i=0;i<4;i++)s+=u[i]*v[j]*texelFetch(t,clamp(ivec2(b)+ivec2(i-1,j-1),ivec2(0),S),0);return s;}`,{in:{t:c},set:{k},fmt,linear});give(c);return out}
const near=(w,h,cond,{in:from={},set={},decl='',far}={})=>jump(map(w,h,decl+`vec4 at(ivec2 q){return vec4((${cond})?vec2(q):vec2(-1),0,1);}`,{in:from,set,fmt:'rg32f'}),far)
const jump=(a,far=Math.max(a.w,a.h))=>{const{w,h}=a;for(let s=2**Math.max(0,Math.ceil(Math.log2(Math.min(far,Math.max(w,h))))-1);s>=1;s=s/2|0){const b=map(w,h,`uniform sampler2D t;uniform int s;vec4 at(ivec2 q){ivec2 S=textureSize(t,0);vec2 best=vec2(-1);float d=1e12;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ivec2 z=q+ivec2(i,j)*s;if(z.x<0||z.y<0||z.x>=S.x||z.y>=S.y)continue;vec2 p=texelFetch(t,z,0).xy;if(p.x<0.)continue;vec2 e=p-vec2(q);float l=dot(e,e);if(l<d){d=l;best=p;}}return vec4(best,0,1);}`,{in:{t:a},set:{s},fmt:'rg32f'});give(a);a=b}return a}
/* From a share 0..1: every pixel on the border tells where between the pixels it runs, and the nearest such place counts. */
const border=(w,h,share,{in:from={},set={},decl='',far,linear}={})=>{const c=map(w,h,decl+`vec4 at(ivec2 q){return vec4(${share});}`,{in:from,set,fmt:'r16f'}),a=jump(map(w,h,`
#define C(x,y) texelFetch(c,clamp(q+ivec2(x,y),ivec2(0),S),0).r
vec4 at(ivec2 q){ivec2 S=textureSize(c,0)-1;float v=C(0,0),l=C(-1,0),r=C(1,0),u=C(0,-1),d=C(0,1),a=C(-1,-1),b=C(1,-1),e=C(-1,1),f=C(1,1),hi=max(max(max(l,r),max(u,d)),v),lo=min(min(min(l,r),min(u,d)),v),steep=hi-lo;
 vec2 g=vec2(b+2.*r+f-a-2.*l-e,e+2.*d+f-a-2.*u-b);if(steep<.02||hi<.5||lo>=.5||dot(g,g)<1e-8)return vec4(-1,-1,0,1);float o=(.5-v)/(steep>.8?1.:max(steep*.6,.02));return abs(o)>.8?vec4(-1,-1,0,1):vec4(max(vec2(0),vec2(q)+normalize(g)*o),0,1);}`,{in:{c},fmt:'rg32f'}),far),
 t=map(w,h,`uniform float far;vec4 at(ivec2 q){vec2 p=texelFetch(a,q,0).xy;float v=texelFetch(c,q,0).r,d=p.x<0.?far:length(p-vec2(q));return vec4(v>=.5?d:-d);}`,{in:{a,c},set:{far:far||1e4},fmt:'r16f',linear});give(a,c);return t}
const distance=(w,h,cond,o={})=>{if(o.cover)return border(w,h,cond,o);const a=near(w,h,cond,o),b=near(w,h,`!(${cond})`,o),t=map(w,h,`uniform sampler2D a,b;vec4 at(ivec2 q){vec2 i=texelFetch(b,q,0).xy,e=texelFetch(a,q,0).xy;float I=i.x<0.?1e4:length(i-vec2(q)),E=e.x<0.?1e4:length(e-vec2(q));return vec4(I>0.?I-.5:.5-E);}`,{in:{a,b},fmt:'r16f',linear:o.linear});give(a,b);return t}
const way=(t,{sigma=2.5,code='float tone(vec4 c){return lum(c.rgb);}'}={})=>{const g=map(t.w,t.h,`uniform sampler2D t;${code}
#define T(x,y) tone(texelFetch(t,clamp(q+ivec2(x,y),ivec2(0),S),0))
vec4 at(ivec2 q){ivec2 S=textureSize(t,0)-1;float a=T(-1,-1),b=T(0,-1),c=T(1,-1),d=T(-1,0),e=T(1,0),f=T(-1,1),g=T(0,1),h=T(1,1),u=(c+2.*e+h-a-2.*d-f)*.25,v=(f+2.*g+h-a-2.*b-c)*.25;return vec4(v*v-u*u,-2.*u*v,u*u+v*v,1);}`,{in:{t}}),s=blur(g,sigma);give(g);const o=map(t.w,t.h,'uniform sampler2D t;vec4 at(ivec2 q){vec4 a=texelFetch(t,q,0);float l=length(a.xy);return vec4(l>1e-9?a.xy/l:vec2(0),a.z>1e-9?l/a.z:0.,1);}',{in:{t:s},linear:true});give(s);return o}
// ---------------------------------------------------------------- counting
const stats=(t,{c=0,code='vec2 value(ivec2 q){return vec2(texelFetch(t,q,0)[C],1);}',in:from={},set={}}={})=>{let a=map(Math.ceil(t.w/8),Math.ceil(t.h/8),`uniform sampler2D t;const int C=${c};${code}
 vec4 at(ivec2 q){ivec2 S=textureSize(t,0);vec4 s=vec4(0);for(int y=0;y<8;y++)for(int x=0;x<8;x++){ivec2 z=q*8+ivec2(x,y);if(z.x>=S.x||z.y>=S.y)continue;vec2 v=value(z);s+=vec4(v.x*v.y,v.x*v.x*v.y,v.y,1);}return s;}`,{in:{t,...from},set,fmt:'rgba32f'})
 while(a.w>1||a.h>1){const b=map(Math.ceil(a.w/8),Math.ceil(a.h/8),'uniform sampler2D t;vec4 at(ivec2 q){ivec2 S=textureSize(t,0);vec4 s=vec4(0);for(int y=0;y<8;y++)for(int x=0;x<8;x++){ivec2 z=q*8+ivec2(x,y);if(z.x<S.x&&z.y<S.y)s+=texelFetch(t,z,0);}return s;}',{in:{t:a},fmt:'rgba32f'});give(a);a=b}
 const o=map(1,1,'uniform sampler2D t;vec4 at(ivec2 q){vec4 s=texelFetch(t,q,0);float m=s.x/max(s.z,1e-9);return vec4(m,sqrt(max(1e-12,s.y/max(s.z,1e-9)-m*m)),s.z/s.w,1);}',{in:{t:a},fmt:'rgba32f'});give(a);return o}
const count=(w,h,code,{in:from={},set={},lo=0,hi=1,bins=1024,step=1}={})=>G.draw(base+colour+`uniform int W,H,ST;uniform float lo,hi,N;flat out float wt;${declare(from,code)}${code}
 void main(){int w=(W+ST-1)/ST;ivec2 q=min(ivec2(gl_VertexID%w,gl_VertexID/w)*ST+ST/2,ivec2(W,H)-1);vec2 v=value(q);wt=v.y;float b=clamp(floor((v.x-lo)/(hi-lo)*N),0.,N-1.);gl_PointSize=1.;gl_Position=v.y>0.?vec4((b+.5)/N*2.-1.,0,0,1):vec4(9,9,0,1);}`,'flat in float wt;out vec4 o;void main(){o=vec4(wt);}',{to:tmp(bins,1,'r32f'),in:from,set:{...set,W:w,H:h,ST:step,lo,hi,N:bins},mode:'points',n:Math.ceil(w/step)*Math.ceil(h/step),blend:'add',clear:true})
const rank=t=>map(t.w,1,'uniform sampler2D t;vec4 at(ivec2 q){int n=textureSize(t,0).x;float a=0.,s=0.;for(int i=0;i<n;i++){float v=texelFetch(t,ivec2(i,0),0).r;s+=v;a+=i<q.x?v:i==q.x?v*.5:0.;}return vec4(a/max(s,1e-9));}',{in:{t},fmt:'r32f'})
const level=(t,p,lo=0,hi=1)=>map(1,1,'uniform sampler2D t;uniform float p,lo,hi;vec4 at(ivec2 q){int n=textureSize(t,0).x;float s=0.,a=0.;for(int i=0;i<n;i++)s+=texelFetch(t,ivec2(i,0),0).r;if(s<=0.)return vec4(0,0,0,0);for(int i=0;i<n;i++){a+=texelFetch(t,ivec2(i,0),0).r;if(a>=p*s)return vec4(lo+(hi-lo)*float(i)/float(n),s,0,1);}return vec4(hi,s,0,1);}',{in:{t},set:{p,lo,hi},fmt:'rgba32f'})
const even=(t,{c=0}={})=>{const s=stats(t,{c}),H=count(t.w,t.h,`const int C=${c};vec2 value(ivec2 q){vec4 a=texelFetch(s,ivec2(0),0);return vec2((texelFetch(t,q,0)[C]-a.x)/a.y,1);}`,{in:{t,s},lo:-5,hi:5,bins:1024,step:2}),R=rank(H),o=map(t.w,t.h,`uniform sampler2D t,s,r;const int C=${c};vec4 at(ivec2 q){vec4 a=texelFetch(s,ivec2(0),0);float b=clamp(((texelFetch(t,q,0)[C]-a.x)/a.y+5.)*102.4-.5,0.,1022.);int i=int(b);return vec4(mix(texelFetch(r,ivec2(i,0),0).r,texelFetch(r,ivec2(i+1,0),0).r,b-float(i)));}`,{in:{t,s,r:R},fmt:'r16f'});give(s,H,R);return o}
const shade=(t,{lx=.4,ly=.6,top=.42,k=1}={})=>{const a=map(t.w,t.h,`uniform sampler2D t;uniform vec3 l;
#define H(x,y) texelFetch(t,clamp(q+ivec2(x,y),ivec2(0),S),0).r
vec4 at(ivec2 q){ivec2 S=textureSize(t,0)-1;float v=H(0,0),a=v-H(-1,0),b=v-H(0,-1);return vec4(a*l.x+b*l.y+l.z*(a+b+2.*v-H(1,0)-H(0,1)));}`,{in:{t},set:{l:[lx,ly,top]},fmt:'r16f'}),s=stats(a),o=map(t.w,t.h,'uniform sampler2D t,s;uniform float k;vec4 at(ivec2 q){return texelFetch(t,q,0)*k/texelFetch(s,ivec2(0),0).y;}',{in:{t:a,s},set:{k},fmt:'r16f'});give(a,s);return o}
// ---------------------------------------------------------------- lines
const lines=(w,h,list,{to,fmt='r16f',clear=!to}={})=>{const n=list.length/6|0;to??=tmp(w,h,fmt);if(!n)return clear?G.pass('out vec4 o;void main(){o=vec4(0);}',{to}):to;const W=1024,H=Math.ceil(n*2/W),a=new Float32Array(W*H*4);for(let i=0,p=0,q=0;i<n;i++,p+=6,q+=8){a[q]=list[p];a[q+1]=list[p+1];a[q+2]=list[p+2];a[q+3]=list[p+3];a[q+4]=list[p+4];a[q+5]=list[p+5]}const t=up(a,W,H,'rgba32f')
 G.draw(`uniform sampler2D t;uniform vec2 S;out vec2 at;flat out vec3 k;void main(){int i=gl_InstanceID*2;ivec2 z=ivec2(i%1024,i/1024);vec4 p=texelFetch(t,z,0),q=texelFetch(t,z+ivec2(1,0),0);vec2 d=p.zw-p.xy;float l=length(d);d=l>1e-5?d/l:vec2(1,0);float r=max(q.x,1.)*.5+1.;vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);at=vec2(mix(-r,l+r,c.x),(c.y*2.-1.)*r);k=vec3(l,q.xy);vec2 P=p.xy+.5+d*at.x+vec2(-d.y,d.x)*at.y;gl_Position=vec4(P/S*2.-1.,0,1);}`,
  `in vec2 at;flat in vec3 k;out vec4 o;void main(){float w=max(k.y,1.)*.5,v=min(1.,k.y);float a=clamp(w+.5-abs(at.y),0.,1.),b=clamp(at.x+.5,0.,1.)-clamp(at.x-k.x+.5,0.,1.);o=vec4(k.z*v*a*b);}`,{to,in:{t},set:{S:[w,h]},times:n,blend:'add',clear});give(t);return to}
// ---------------------------------------------------------------- canvas and wood
const WEAVE={fine:[.55,1],plain:[.72,1],coarse:[.92,1.25],twill:[.75,1],hardboard:[1.15,.8],canvasboard:[.62,.8]}
const finished=(H,shadeOf)=>{/* unit spread, and the light on it */const s=stats(H),a=map(H.w,H.h,'vec4 at(ivec2 q){vec4 a=texelFetch(H,q,0);a.r/=texelFetch(s,ivec2(0),0).y;return a;}',{in:{H,s}}),l=shade(a,shadeOf),o=map(H.w,H.h,'vec4 at(ivec2 q){vec4 v=texelFetch(a,q,0);v.g=texelFetch(l,q,0).r;return v;}',{in:{a,l},linear:true});give(H,s,a,l);return o}
const weave=(w,h,{mm=480,seed=1,weave='plain',cusp=.6,lined=true,year=1800,thread}={})=>{const px=w/mm,HH=SI.support.hash,S=k=>HH(seed,200+k),r=random(S(0)),mix=SI.mix,L=1<<21,off=(n,s)=>s%(L-n),flat=(lined?.8:1)*(year>1890?.95:1),slow=field(w,h,[[16*px,18*px,S(10),1,0],[60*px,2.4*px,S(11),.7,1],[1.3*px,1.1*px,S(12),.6,1],[.5*px,.4*px,S(13),1.5,1],...(weave==='hardboard'?[[.8*px,.8*px,S(1),1,2],[1.7*px,1.7*px,S(2),.7,2],[3*px,40*px,S(3),1,3]]:[])],{fmt:'rgba16f'})
 if(weave==='hardboard'){const H=map(w,h,`uniform float f;vec4 at(ivec2 q){vec4 a=texelFetch(s,q,0);return vec4(a.b*f*(1.-.12*clamp(a.r,-2.,2.))+.32*a.g,0,a.r,a.a);}`,{in:{s:slow},set:{f:flat}});give(slow);return finished(H,{lx:.6,ly:.75})}
 const[T0,force]=WEAVE[weave]||WEAVE.plain,pitch=(thread||T0)*px,nx=Math.ceil(w/pitch)+24,ny=Math.ceil(h/pitch)+24,seg=9*px,mx=Math.ceil(w/seg)+4,my=Math.ceil(h/seg)+4,keep=f=>Math.exp(-((f/.36)**2)),tack=mix(62,88,r())*px,ph=[r(),r(),r(),r()].map(v=>v*6.28)
 const H=map(w,h,`uniform float pitch,seg,px,ca,tack,force,one,crossed,flatly;uniform vec4 ph;uniform ivec2 N;uniform ivec4 O;uniform bool twill;
#define c(t) cos((t)*6.283185)
vec4 at(ivec2 q){float x=float(q.x),y=float(q.y),w=float(${w}),h=float(${h}),deep=90.*px;float wob=(n2(wx,vec2(1.,y/(50.*px)))-.5)*3.2*px,py=(n2(wy,vec2(x/(50.*px),1.))-.5)*3.2*px,sy=y/seg,sx=x/seg;int j=int(sy),m=int(sx);float fy=sy-float(j),g=sx-float(m);
 float X=(x+12.*pitch+wob+ca*cos(y/tack*6.28+ph.x)*exp(-x/deep)+ca*cos(y/tack*6.28+ph.y)*exp(-(w-x)/deep))/pitch,Y=(y+12.*pitch+py+ca*(exp(-y/deep)*c(x/tack+ph.z)+exp(-(h-y)/deep)*c(x/tack+ph.w)))/pitch;int i=int(X),k=int(Y);float fx=X-float(i),fz=Y-float(k);
 float av=mix(lot(strip,O.x+j*N.x+i),lot(strip,O.x+(j+1)*N.x+i),fy)*.8+lot(strip,O.z+i)*.7,bv=mix(lot(strip,O.y+k*N.y+m),lot(strip,O.y+k*N.y+m+1),g)*.8+lot(strip,O.w+k)*.7,ex=.5-.5*c(fx),ey=.5-.5*c(fz),s=.86*av*(.35+ex*.65)+1.14*bv*(.35+ey*.65);
 float H=force*(one*.9*(-c(fx)-c(fz))+crossed*(twill?1.5*c((X-Y)*.25)+.5*c((X+Y)*.5):1.25*c(X*.5)*c(Y*.5)*(1.+.45*s)))+.46*s;vec4 a=texelFetch(sl,q,0);return vec4(H*flatly*(1.-.12*clamp(a.r,-2.,2.))+.32*a.g,0,a.r,s);}`,{in:{strip:strip(),sl:slow,wx:table(S(8),64),wy:table(S(9),64)},set:{pitch,seg,px,ca:cusp*3.4*px,tack,force,one:keep(1/pitch),crossed:keep((weave==='twill'?.56:.707)/pitch),flatly:flat,ph,N:[nx,mx],O:[off(nx*my,S(4)),off(ny*mx,S(5)),off(nx,S(6)),off(ny,S(7))],twill:weave==='twill'}});give(slow);return finished(H,{lx:.6,ly:.75})}
const boards=(w,h,{mm=360,seed=1,wood='oak',join}={})=>{const px=w/mm,HH=SI.support.hash,S=k=>HH(seed,300+k),r=random(S(0)),J=typeof join==='number'?join*w:(join??(mm>=300&&r()<.45))?SI.mix(.24,.76,r())*w:-1e9,f=field(w,h,[[30*px,190*px,S(1),(wood==='pine'?2.2:.9)*px,0],[.9*px,26*px,S(4),.75,1],[3*px,48*px,S(5),.5,1],[.45*px,14*px,S(6),.45,1],[1*px,1.3*px,S(7),.5,2],[5*px,6*px,S(8),.6,2]],{fmt:'rgba16f'}),n=wood==='oak'?Math.round(w*h/px/px*.05):0,pores=tmp(w,h,'r16f')
 // The short open pores of oak, every one placed by chance.
 G.draw(base+`uniform vec2 S;uniform float px;uniform uint seed;out vec2 at;flat out vec2 k;void main(){uint s=seeded(seed,uint(gl_InstanceID),7u);float x=rnd(s)*S.x,y=rnd(s)*S.y,a=rnd(s),b=rnd(s),l=(2.+9.*a*b)*px,dx=(rnd(s)-.5)*.3*px;vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);at=vec2((c.x*2.-1.)*1.5,mix(-1.5,l+1.5,c.y));k=vec2(l,min(1.,.11*px));gl_Position=vec4((vec2(x+dx*at.y/l,y)+at)/S*2.-1.,0,1);}`,'in vec2 at;flat in vec2 k;out vec4 o;void main(){o=vec4(-1.6*k.y*clamp(1.-abs(at.x),0.,1.)*(clamp(at.y+.5,0.,1.)-clamp(at.y-k.x+.5,0.,1.)));}',{to:pores,set:{S:[w,h],px,seed:new Int32Array([S(3)|0])},times:n,blend:'add',clear:true})
 const H=map(w,h,`uniform float px,J;vec4 at(ivec2 q){vec4 a=texelFetch(f,q,0);float x=float(q.x),m=max(0.,x+15.*px+a.r+(x>J?17.3*px:0.))/px;float t=${wood==='pine'?'(n2(g,vec2(m*.33,2))-.5)*2.6+(n2(g,vec2(m*1.3,5))-.5)':'(n2(g,vec2(m*.8,2))-.5)*1.5+(n2(g,vec2(m*2.3,5))-.5)*1.4+(n2(g,vec2(m*.12,8))-.5)'};return vec4(t+texelFetch(p,q,0).r*.9+.55*a.b+.25*a.g,0,a.b,a.g);}`,{in:{f,p:pores,g:table(S(2),256)},set:{px,J}});give(f,pores);const o=finished(H,{lx:.95,ly:.2});o.joinAt=J>0?J/w:null;return o}
// ---------------------------------------------------------------- cracks
/* Grown as in support.js (they run along the pull, bend, stop where they meet an older one, and later ones leave older ones square), but on a sheet without edges, 512 mm across, whose right side
   meets its left. Pieces are [x0,y0,x1,y1,width,value] in mm. */
const TILE=512,UNIT=.5,NET={panel:{cell:2.6,wide:.030,run:3.6,jag:.42,bend:.02,patch:4*8,fill:.66,later:1.5,usual:1},canvas:{cell:7.5,wide:.095,run:46,jag:.17,bend:.022,patch:4,fill:.66,later:1.5}}
const grown=(kind,amount,square)=>G.keep('px cracks '+[kind,amount,square],()=>{const P=NET[kind],W=TILE/UNIT,M=W-1,r=random(SI.support.hash(kind.length*31+(amount*100|0)+square*7,400)),px=1/UNIT,mark=new Int32Array(W*W),bits=kind==='panel'?16:4,n1=SI.noise2(11,bits),n2=SI.noise2(12,bits*2),n3=SI.noise2(13,64),share=SI.clamp(P.fill*(.28+.72*amount)),wide=P.wide*(.75+.25*amount),cell=P.cell*px,TS=8,tw=W/TS,T=new Float32Array(tw*tw),out=[]
 for(let y=0,i=0;y<tw;y++)for(let x=0;x<tw;x++,i++){const u=x/tw*bits,v=y/tw*bits;T[i]=SI.smooth(1-share-.22,1-share+.24,(n1(u,v)*.7+n2(u*2,v*2)*.3)*1.5-.25)}
 const there=(x,y)=>T[((y&M)>>3)*tw+((x&M)>>3)],at=(x,y)=>mark[(y&M)*W+(x&M)],near=(x,y,a,g,mine)=>{const c=-Math.sin(a),s=Math.cos(a);for(let k=1.2;k<=g;k+=1.1){const u=at(x+c*k,y+s*k),v=at(x-c*k,y-s*k);if(u&&u!==mine)return k;if(v&&v!==mine)return-k}return 0}
 const first=(x,y)=>kind==='panel'?(n1(x/80,y/80)-.5)*.5+(r()-.5)*.35:square?(r()<.6?(r()<.5?0:Math.PI/2)+(r()-.5)*.8:r()*Math.PI):(r()-.5)*1.1;let id=0;const all=[]
 function grow(x,y,a0,len,gap,wd,both,from){const mine=++id;for(const way of both?[0,Math.PI]:[0]){let a=a0+way,X=x,Y=y,jag=0,pull=0,held=0;const L=len*(.35+.9*r()),pts=[X,Y],bend=P.bend*SI.normal(r)*3/px*.33;let met=false
   for(let s=0;s<L;s++){jag=jag*.72+(r()-.5)*P.jag;a+=pull||bend;X+=Math.cos(a+jag);Y+=Math.sin(a+jag);if(Math.abs(a-a0-way)>1.5)break;const m=at(X,Y);if(m&&m!==mine&&(m!==from||s>4)){pts.push(X,Y);met=true;break}if(s>3&&s%2===0){const e=near(X,Y,a,gap,mine);if(e){if(kind==='panel'&&r()<.6)break;if(++held*2>gap*2.2)break;pull=(e>0?1:-1)*SI.clamp(.9/Math.max(1.5,Math.abs(e)),.05,.4)}else pull=0}if(there(X,Y)<r()*.16)break;pts.push(X,Y)}
   const n=pts.length/2;if(n<3)continue;const flow=r()*50;let lx=pts[0],ly=pts[1];for(let i=1;i<n;i++){const p=pts[i*2],q=pts[i*2+1];mark[(q&M)*W+(p&M)]=mine;if(i%4===0)all.push(p,q,a,mine);if(i%2&&i<n-1)continue;const e=(n-i)/n;out.push(lx*UNIT,ly*UNIT,p*UNIT,q*UNIT,wd*(met?1:Math.min(1,.2+e*3))*(.6+.8*n3(flow+i/(2.4*px),3.3)),-1);lx=p;ly=q}}}
 const tries=Math.round(W*W/(cell*cell)*1.3);for(let i=0;i<tries;i++){const x=r()*W,y=r()*W;if(there(x,y)<r())continue;const a=first(x,y);if(kind==='canvas'&&i<9*amount){grow(x,y,a+(r()-.5)*.8,P.run*px*2.6,cell*.3,wide*1.25,true,0);continue}if(at(x,y)||near(x,y,a,cell*.7,0)||near(x,y,a+1.57,cell*.25,0))continue;grow(x,y,a,P.run*px,cell*.55,wide*(.55+.9*r()),true,0)}
 for(let i=0,m=all.length?Math.round(tries*P.later*Math.min(1,.4+.6*amount)):0;i<m;i++){const k=(r()*(all.length/4)|0)*4,x=all[k],y=all[k+1],a=all[k+2]+(r()<.5?1:-1)*(1.57+(r()-.5)*.5),q=Math.cos(a)*2.2,t=Math.sin(a)*2.2;if(near(x+q*2,y+t*2,a,cell*.5,all[k+3]))continue;grow(x+q*.4,y+t*.4,a,P.run*px*(kind==='panel'?.45:.8),cell*.36,wide*(kind==='panel'?.55:.4+.5*r()),false,all[k+3])}
 const n=out.length/6,w=1024,h=Math.ceil(n*2/w),a=new Float32Array(w*h*4);for(let i=0;i<n;i++)a.set([out[i*6],out[i*6+1],out[i*6+2],out[i*6+3],out[i*6+4],out[i*6+5]],i*8);const t=G.tex(w,h,'rgba32f',a);t.n=n;return t})
const cracks=(w,h,{mm=480,seed=1,kind='canvas',year=1800,amount=1,lip=.20,corners=true,cell,open,turn}={})=>{const usual=kind==='panel'?(year<1650?1:.7):year<1790?1:year<1860?.7:year<1900?.42:year<1925?.07:0,k=Math.min(1.25,Math.round(amount*usual*20)/20);if(!(k>0))return null;const scale=cell?cell/NET[kind].cell:1,px=w/mm*scale,wider=open?open/NET[kind].wide/scale:1;mm/=scale;const net=grown(kind,k,+(kind==='canvas'&&year>=1640&&year<=1850)),r=random(SI.support.hash(seed,400)),fx=r()<.5?-1:1,fy=r()<.5?-1:1,ox=r()*TILE,oy=r()*TILE,nx=Math.ceil(mm/TILE)+1,ny=Math.ceil(h/px/TILE)+1,t=tmp(w,h,'r16f')
 G.draw(`uniform sampler2D net;uniform vec2 S,off,dir;uniform float px,wider;uniform bool turn;uniform int nx,n;out vec2 at;flat out vec3 k;void main(){int c=gl_InstanceID/n,i=(gl_InstanceID%n)*2;ivec2 z=ivec2(i%1024,i/1024);vec4 p=texelFetch(net,z,0),q=texelFetch(net,z+ivec2(1,0),0);if(turn)p=p.yxwz;vec2 a=p.xy*dir,b=p.zw*dir,base=mod(a+off,vec2(${TILE}))+vec2(c%nx-1,c/nx-1)*${TILE}.;vec2 P0=base*px,P1=(base+b-a)*px,d=P1-P0;float l=length(d);d=l>1e-5?d/l:vec2(1,0);float wd=q.x*px*wider,r=max(wd,1.)*.5+1.;vec2 e=vec2(gl_VertexID&1,gl_VertexID>>1);at=vec2(mix(-r,l+r,e.x),(e.y*2.-1.)*r);k=vec3(l,wd,q.y);vec2 P=P0+d*at.x+vec2(-d.y,d.x)*at.y;gl_Position=vec4(P/S*2.-1.,0,1);}`,
  `in vec2 at;flat in vec3 k;out vec4 o;void main(){float w=max(k.y,1.)*.5,v=min(1.,k.y);o=vec4(k.z*v*clamp(w+.5-abs(at.y),0.,1.)*(clamp(at.x+.5,0.,1.)-clamp(at.x-k.x+.5,0.,1.)));}`,{to:t,in:{net},set:{S:[w,h],off:[ox,oy],dir:[fx,fy],px,wider,turn:turn?1:0,nx:nx+1,n:net.n},times:net.n*(nx+1)*(ny+1),blend:'add',clear:true})
 // Rings round the corners, where the stretcher keys pull.
 if(kind==='canvas'&&corners&&!cell&&w<=h*1.2){const list=[],n3=SI.noise2(seed^5,64);for(const[X,Y]of[[0,0],[w,0],[0,h],[w,h]]){if(r()>.75*k+.1)continue;for(let c=0,d=(16+20*r())*px;c<4&&d<110*px;c++,d+=(13+16*r())*px){const a0=(X?Math.PI/2:0)+(Y?(X?Math.PI/2:-Math.PI/2):0),s=a0+(.08+.5*r())*1.57,e=Math.min(a0+1.5,s+(.25+.75*r()*r()+.2)*1.57),m=Math.ceil((e-s)*d/(3*px));let lx,ly;for(let i=0;i<=m;i++){const a=s+(e-s)*i/m,R=d*(1+.05*(n3(a*9,c)-.5))+(n3(a*60,c+9)-.5)*2*px,x=X+Math.cos(a)*R,y=Y+Math.sin(a)*R;if(i)list.push(lx,ly,x,y,.095*px*(.5+.9*n3(i/5,c*7+3))*Math.min(1,i/4,(m-i)/4+.15),-1);lx=x;ly=y}}}if(list.length)lines(w,h,list,{to:t})}
 const o=map(w,h,`uniform float lip;vec4 at(ivec2 q){float v=max(-1.,texelFetch(t,q,0).r);if(v>-.02&&q.x>0&&q.y>0){float u=max(-1.,texelFetch(t,q-1,0).r);v=u<-.02?min(1.,-u*lip):0.;}return vec4(v);}`,{in:{t},set:{lip},fmt:'r16f'});give(t);return o}
const age=`vec3 crackled(vec3 c,float v,vec3 g){if(v==0.)return c;float l=dot(c,vec3(.3,.59,.11));if(v<0.){float k=min(1.,-v)*smoothstep(.06,.62,l)*.72,d=min(1.,-v)*(1.-smoothstep(.08,.30,l))*.42;return c+(g*(.35+.65*c)-c)*k+(.30-c)*d;}return c*(1.+v*.22*smoothstep(.1,.6,l));}
vec3 varnished(vec3 c,float u,vec3 D,vec3 V){return enc(lin(clamp(c,0.,1.))*(1.-D*u)*(1.-V)+V*u);}
`
const resin=({year,years=Math.max(0,2026-(year||1800)),cleaned=.8})=>{const y=year||2026-years,old=SI.clamp(1-Math.exp(-years/90))*(y>1960?.15:y>1925?.6:1),k=old*SI.mix(2.4,.75,SI.clamp(cleaned)),e=(.35+.65*old)*SI.mix(1.8,1,cleaned);return{D:[.035,.100,.215].map(v=>v*k),V:[.0077,.0062,.0042].map(v=>v*e)}}
// ---------------------------------------------------------------- the end
const KIND={paper:{soft:.10,noise:.0022,floor:.035},print:{soft:.08,noise:.0022,floor:.035},miniature:{soft:.10,noise:.002,floor:.035,rel:.5},pastel:{soft:.11,noise:.0022,floor:.035},oil:{soft:.11,noise:.002,floor:.030,rel:1},modern:{soft:.08,noise:.0018,floor:.030}}
const canvas=t=>G.canvas(t)
const scan=(t,o={})=>work(()=>{const K=KIND[o.kind]||KIND.paper,H=o.height;return G.canvas(map(t.w,t.h,`uniform sampler2D t,H,strip;uniform float relief,soft,noise,low;uniform int off,W;
#define C(x,y) ${o.linear?'enc(texelFetch(t,clamp(q+ivec2(x,y),ivec2(0),S),0).rgb)':'texelFetch(t,clamp(q+ivec2(x,y),ivec2(0),S),0).rgb'}
#define Z(x,y) texelFetch(H,max(q+ivec2(x,y),ivec2(0)),0).r
vec4 at(ivec2 q){ivec2 S=textureSize(t,0)-1;float e=soft*.8,f=1.;if(relief>0.){float v=Z(0,0),s=(v-Z(-1,0))*.42+(v-Z(0,-1))*.62;f=1.+relief*.020*(s/(1.+abs(s)*.35));}
 vec3 v=(C(0,0)*(1.-4.*e)+(C(-1,0)+C(1,0)+C(0,-1)+C(0,1))*e)*f;v=mix(v,vec3(low*.5)+v*.5,lessThan(v,vec3(low)));int i=off+q.y*W+q.x;return vec4(v+noise*(lot(strip,i)+.55*vec3(lot(strip,i*3+20011),lot(strip,i*3+40023),lot(strip,i*3+60041))),1);}`,{in:{t,H:H||t,strip:strip()},set:{relief:H?o.relief??(K.rel||.5):0,soft:o.soft??K.soft,noise:(o.noise??1)*K.noise,low:K.floor*2,off:SI.support.hash(o.seed??1,900)%1000003,W:t.w},fmt:'rgba8'}))})
SI.px={glsl:{base,colour,spline,age},tmp,give,hold,work,up,map,measures,strip,table,field,smaller,half:t=>smaller(t,2),blur,near,distance,way,stats,count,rank,level,even,shade,lines,weave,boards,cracks,resin,scan,canvas,declare}
}
