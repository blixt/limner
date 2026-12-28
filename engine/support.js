/* WHAT PICTURES ARE MADE ON, AND WHAT TIME DOES TO IT.        (owner: support; loaded after the core, before or after the media, order does not matter)

   Everything is in real millimetres. `mm` is always the WIDTH OF THE SHEET in mm; the height follows from w:h. Typical: miniature 70, print 160, drawing 300, crayon portrait 400, oil 480.
   Everything is seeded and repeatable. `rgb` is always a Float32Array of w*h*3 sRGB values 0..1 (as in a file, NOT linear light). Fields are Float32Array of w*h. Defaults: w 1024, h 1280, seed 1.
   `year` = when the thing was made; `years` = how old it is. Give either one; years = 2026 - year.

   The order of work for a medium
     1  const s = SI.paper({kind:'laid', mm:300, year:1780, seed})          the sheet as it is today, evenly toned
     2  draw on s.rgb; use s.grain for everything dry (chalk, charcoal, graphite, dry brush):  k = SI.support.catches(s.grain[o], pressure, s.soft)
     3  SI.agePaper(s.rgb, {...s, year:1780, kind:'print'})                 the uneven part of age: edges, one or two small faults
     4  return SI.scan(s, {kind:'paper'})                                   the museum scan -> canvas
     Oil: g = SI.canvasGround(..) or SI.woodPanel(..); paint into g.rgb and add paint thickness to a height field; SI.ageOil(g.rgb, {...g, year}); return SI.scan(g, {kind:'oil', height})

   SI.paper({w,h,seed,mm=300,kind='wove',year|years,col,tint,tone=1,relief=1,laid,turn,china})
     -> {w,h,mm,px,seed,kind,years,rgb,grain,height,soft,tooth,base}
     kind   laid      rag paper 1450-1830: laid lines 1.1 mm, chain lines 25 mm, cloudy, fibres, a few husks
            blue      blue-grey rag paper of 1650-1850 pastels and chalks (faded: greenish grey, blue left in the fibres)
            wove      cream wove, 1790-1900: watercolours, wash, lithographs
            plate     thick soft cotton paper for etchings, engravings, lithographs, 1820 on
            china     thin greyish China paper laid down on plate paper; `china:[x,y,w,h]` in mm (default: 9% margins). The result has .inside (0..1) for the China sheet
            ingres    toned laid drawing paper 1850 on, ribs 1.1 mm. tint: greige (default) grey bluegrey buff greygreen brown
            board     buff board or mounted paper of the after-photograph crayon portraits 1865-1915. tint: buff (default) tan grey
            brown     rough mid-brown drawing paper, 1840-1900
            vellum    calf or sheep skin: miniatures, 1450-1700
            ivory     thin ivory leaf for miniatures, 1710-1900
            bristol   smooth card, 1820-1940       cartridge  drawing paper with a light tooth, 1850-1980
            sketch    ordinary wood-pulp sketch paper, 1880-1970        modern  acid-free cotton paper, 1975 on
     col    '#hex' forces the colour the sheet has TODAY.   tone 0..1.5 how far it has yellowed for its years (1 = usual for a well kept sheet)
     grain  0..1, evenly spread: grain > 1-p is true for a share p of the sheet. High = the tops of the paper that catch chalk first.
     soft   how gradual that catch is: 0.1 rough .. 0.6 smooth. tooth 0..1: how strongly the texture shows at all.   height: relief, about -3..3
     px     pixels per mm.   base: the mean colour [r,g,b] of the sheet.   laid:0..2 strength of the laid lines, turn:true sets them upright (a whole sheet used tall)   relief 0..2 visible shading of the texture
   SI.canvasGround({w,h,seed,mm=480,year|years,weave='plain',thread,col,ground,cusp=.6,lined=true,relief=1})
     -> {w,h,mm,px,seed,kind:'canvas',years,rgb,grain,height,streak,soft,base}
     weave  fine (thread .55 mm) plain (.72) coarse (.92) twill (.75) hardboard (1930 on, pebbled) canvasboard (.62, flat)
     ground white cream grey greige buff red brown olive dark; default SI.support.groundFor(year).  cusp 0..1: threads pulled in scallops at the edges.  lined: relined, so flatter
     height relief of threads + ground (about -3..3). Paint fills it: keep about .7 of it under thin darks, .4 under thin flesh, .15 under thick lights, add your own brush ridges (1 = clearly felt), then hand it to SI.scan.  streak -3..3: thick and thin threads, useful for thin paint and dry brush
   SI.woodPanel({w,h,seed,mm=360,year|years,wood='oak',col,ground='chalk',join,relief=1})
     -> {...,kind:'panel',rgb,grain,height,streak,soft,base,joinAt}      wood oak pine; ground chalk cream grey pink brown; join: true, false or x in 0..1 (default: some panels over 300 mm)
     streak: brushed imprimatura, 0 mean, for thin backgrounds.   The grain of the wood runs up and down.
   SI.crackle({w,h,mm,seed,kind='canvas',year|years,amount,cell,corners=true}) -> Float32Array, -1..1. Minus = open crack (share of the pixel that is gap), plus = lit lip beside it. All 0 when there is nothing to show.
     kind   panel (tiny level brickwork, hardly visible)  canvas (islands about 10 mm, a few long lines, rings round the corners)  drying (short wide curved gaps in thick browns, 1780-1880)  paint (gouache, pastel ground or ivory: a few hairs)
     amount 1 = as sparse as a well preserved picture of that year; 0 none; 2 clearly cracked. cell: size of the islands in mm
   SI.applyCrackle(rgb, lines, {strength=1,gap='#4a3a2a'})  darkens light paint, hardly shows in the darks. In place.
   SI.varnish(rgb, {w,h,mm,seed,year|years,cleaned=.8})     old natural-resin varnish, conserved: whites cream, blacks warm and open. cleaned 0..1. After 1960 nearly nothing. In place. So paint the colours as they were when fresh: flesh gains about 5 b*, linen ends near L* 85 b* 15, black near L* 9 b* 4.
   SI.ageOil(rgb, {...ground,year,cracks,cell,drying=0,losses=1,frame=1,cleaned})   all of the above in the right order: cracks, 2-9 pinpricks, the strip the frame covered, varnish. In place. cracks/drying = amount (0 none, 1 usual)
   SI.agePaper(rgb, {w,h,mm,seed,year|years,kind,edges,foxing,mat,handling,crease,halo,ink,keep}) uneven age, in place.
     kind   drawing print album pastel miniature modern (sets the usual faults; pastel: dark specks and a dusty strip under the frame, no yellowing). By itself each sheet gets toned edges and 0-2 small faults chosen from its seed.
     edges 0..2 (1).  foxing, mat, handling, crease: true/false or 0..2 to force.  halo 0..1: old printing oil or iron-gall ink tinting the paper around it; needs ink = Float32Array 0..1 (how much ink)
     keep   [x,y,rx,ry] as shares of the sheet: an ellipse the spots stay out of (default the face: [.5,.36,.27,.28])
   SI.plateMark(rgb, {w,h,mm,seed,rect:[x,y,w,h] mm,tone=1,emboss=1,ink='#3a3530',dirt=1}) -> Float32Array inside 0..1. Etchings, engravings: pressed edge, plate tone. In place, before or after printing.
   SI.sheetEdge(rgb, {w,h,mm,seed,kind:'cut'|'deckle'|'board',bg='#efede8'})  optional: the sheet's own edge, 1-2 mm. In place.
   SI.scan(picture, {kind,height,relief,soft,noise,seed,mm}) -> OffscreenCanvas w x h.  picture = {rgb,w,h,mm,seed} or a canvas.
     kind   paper print miniature pastel oil modern.  height + relief: shading from the surface in raking light (oil 1 = faint brush relief). No glare, border or drop shadow is ever added.
   Colours   SI.support.aged(hex|[r,g,b], pigment, years) -> [r,g,b] sRGB today.  pigment: redlake carmine irongall bistre sepia indigo gamboge verdigris smalt leadwhite vermilion ochre black
             SI.support.groundFor(year) -> name     SI.support.today(kind,years,tint) -> [r,g,b] sRGB of a sheet     SI.support.lab(rgb) / .fromLab(L,a,b)
   Tools     SI.support.field(w,h,cellX,cellY,seed,amp=1,into?) smooth random field, unit spread, cells in px, very fast (4 ms).   .slow(w,h,[[cellX,cellY,seed,amp],..]) many slow fields (cells over 8 px) for the price of one   .blur(a,w,h,r) soft blur
             .catches(grain,pressure,soft) 0..1    .stroke(field,w,h,points[[x,y]..],widthPx,value) hair-thin line added with sub-pixel weight   .canvas(rgb,w,h) plain, unscanned canvas
             .shade(height,w,h) light and shade of a relief, unit spread   .even(field) any field -> 0..1 evenly spread   .spread(field) {m,sd}   .tan(rgb,q,k) one step of yellow-brown toning at index q
*/
{
const {clamp,mix,smooth,random,noise2}=SI,W0=1024,H0=1280,NOW=2026
const ageOf=o=>Math.max(0,o.years??(o.year?NOW-o.year:0))
// ---------------------------------------------------------------- colour
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,enc=v=>v<=.0031308?12.92*Math.max(0,v):1.055*v**(1/2.4)-.055
const hex=c=>typeof c==='string'?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255):[...c]
const lab=c=>{const[r,g,b]=hex(c).map(lin),f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,X=f((.4124*r+.3576*g+.1805*b)/.9505),Y=f(.2126*r+.7152*g+.0722*b),Z=f((.0193*r+.1192*g+.9505*b)/1.089);return[116*Y-16,500*(X-Y),200*(Y-Z)]}
const fromLab=(L,a,b)=>{const y=(L+16)/116,x=y+a/500,z=y-b/200,g=t=>t>.2069?t*t*t:(t-16/116)/7.787,X=.9505*g(x),Y=g(y),Z=1.089*g(z);return[3.2406*X-1.5372*Y-.4986*Z,-.9689*X+1.8758*Y+.0415*Z,.0557*X-.2040*Y+1.0570*Z].map(v=>clamp(enc(v)))}
// ---------------------------------------------------------------- fast random fields
const hash=(seed,k)=>Math.imul((seed>>>0)^Math.imul(k+1,0x9E3779B1),0x85EBCA6B)>>>0
function make(n,seed){const a=new Float32Array(n);let z=seed|0;for(let i=0;i<n;i++){z=(z+0x6D2B79F5)|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;t^=t>>>14;a[i]=((t&65535)+(t>>>16)-65535)/26755}return a}
// One long strip of chance, made once; every field reads its own stretch of it. Same strip on every machine.
const STRIP=1<<21;let strip;const lattice=(n,seed)=>{strip||=make(STRIP,20261223);return n>STRIP*.75?make(n,seed):strip.subarray(seed%(STRIP-n),seed%(STRIP-n)+n)}
const spline=t=>{const u=1-t;return[u*u*u/6,(3*t*t*t-6*t*t+4)/6,(3*u*u*u-6*u*u+4)/6,t*t*t/6]}
/* The same in the memory of quick.js, where whole papers are made without leaving it: room of zeros; one more field on what lies at o; several slow ones. */
const quick=n=>{const Q=SI.quick?.(n);if(Q)Q.pin('strip',()=>strip||=make(STRIP,20261223));return Q},blank=(Q,n)=>Q.zero(Q.get(n),n*4)
const sown=(Q,o,w,h,cx,cy,seed,amp)=>{if(!amp)return;if(cx<1){amp*=Math.sqrt(cx);cx=1}if(cy<1){amp*=Math.sqrt(cy);cy=1}const from=(n,seed)=>n>STRIP*.75?Q.in(make(n,seed)):Q.pin('strip')+4*(seed%(STRIP-n));if(cx===1&&cy===1){Q.x.more(o,from(w*h,hash(seed,11)),amp,w*h);return}
 const r=random(hash(seed,7)),ox=r(),oy=r(),nx=Math.ceil(w/cx)+5,ny=Math.ceil(h/cy)+5;Q.x.knit(from(nx*ny,hash(seed,11)),nx,w,h,cx,cy,ox,oy,amp*2.087,o,Q.get(nx+10*w+4))}
const slowly=(Q,w,h,list)=>{const S=4,lw=Math.ceil(w/S)+5,lh=Math.ceil(h/S)+5,a=blank(Q,lw*lh),o=blank(Q,w*h);for(const[cx,cy,seed,amp]of list)sown(Q,a,lw,lh,cx/S,cy/S,seed,amp);Q.x.knit(a,lw,w,h,S,S,0,0,1,o,Q.get(lw+10*w+4));return o}
/* Random values on a grid of cx by cy pixels, joined by a smooth spline. Cells smaller than a pixel average out, as they would in a scan. */
function field(w,h,cx,cy,seed,amp=1,into){const out=into||new Float32Array(w*h);if(!amp)return out;if(w*h>9999){const Q=quick(w*h);if(Q){Q.open();const o=into?Q.in(into):blank(Q,w*h);sown(Q,o,w,h,cx,cy,seed,amp);return Q.out(o,w*h,out)}}if(cx<1){amp*=Math.sqrt(cx);cx=1}if(cy<1){amp*=Math.sqrt(cy);cy=1}
 if(cx===1&&cy===1){const L=lattice(w*h,hash(seed,11));for(let i=0;i<out.length;i++)out[i]+=amp*L[i];return out}
 const r=random(hash(seed,7)),ox=r(),oy=r(),nx=Math.ceil(w/cx)+5,ny=Math.ceil(h/cy)+5;return knit(lattice(nx*ny,hash(seed,11)),nx,w,h,cx,cy,ox,oy,amp*2.087,out)}
// The spline itself: L is nx wide, one value every cx by cy pixels.
function knit(L,nx,w,h,cx,cy,ox,oy,amp,out){const cells=[],W=new Float32Array(w*4),row=new Float32Array(nx);let last=-1;for(let x=0;x<w;x++){const p=x/cx+ox,i=Math.floor(p);if(i!==last){cells.push(i,x);last=i}W.set(spline(p-i),x*4)}cells.push(0,w);const C=Int32Array.from(cells),m=C.length-2
 for(let y=0;y<h;y++){const o=y*w,p=y/cy+oy,j=Math.floor(p),[a,b,c,d]=spline(p-j),k=j*nx,k1=k+nx,k2=k1+nx,k3=k2+nx;for(let i=0;i<nx;i++)row[i]=amp*(a*L[k+i]+b*L[k1+i]+c*L[k2+i]+d*L[k3+i])
  for(let q=0;q<m;q+=2){const i=C[q],e=C[q+3],A=row[i],B=row[i+1],D=row[i+2],E=row[i+3];for(let x=C[q+1],z=x*4;x<e;x++,z+=4)out[o+x]+=W[z]*A+W[z+1]*B+W[z+2]*D+W[z+3]*E}}
 return out}
/* Several slow fields at once: list of [cx,cy,seed,amp] in pixels, cells of at least 8 px. Worked out on a quarter grid, then spread: the price of one. */
function slow(w,h,list){if(w*h>9999){const Q=quick(w*h);if(Q){Q.open();return Q.out(slowly(Q,w,h,list),w*h)}}const S=4,lw=Math.ceil(w/S)+5,lh=Math.ceil(h/S)+5,a=new Float32Array(lw*lh);for(const[cx,cy,seed,amp]of list)field(lw,lh,cx/S,cy/S,seed,amp,a);return knit(a,lw,w,h,S,S,0,0,1,new Float32Array(w*h))}
// Three running means one after the other: very close to a true soft blur of radius r (pixels).
function blur(a,w,h,r){r=Math.max(1,Math.round(r));{const Q=w*h>999&&w>1&&SI.quick?.(w*h);if(Q){Q.open();const p=Q.copy(a instanceof Float32Array?a:Float32Array.from(a));Q.x.blur(p,Q.get(w*h),Q.get(w),w,h,r,3);return Q.out(p,w*h)}}let p=Float32Array.from(a);const q=new Float32Array(w*h),D=2*r+1,W=w-1,t=new Float32Array(w),x1=Math.max(0,Math.min(w,r)),x2=Math.max(x1,w-r-1);for(let pass=0;pass<3;pass++){
  for(let y=0;y<h;y++){const s=y*w,L=p[s],R=p[s+W];let t=L*(r+1);for(let i=1;i<=r;i++)t+=p[s+(i<W?i:W)];let x=0;for(;x<x1;x++){q[s+x]=t/D;const i=x+r+1;t+=p[s+(i<W?i:W)]-L}for(let o=s+x,e=s+x2;o<e;o++){q[o]=t/D;t+=p[o+r+1]-p[o-r]}for(x=x2;x<w;x++){q[s+x]=t/D;const i=x-r;t+=R-p[s+(i>0?i:0)]}}
  for(let x=0;x<w;x++)t[x]=q[x]*(r+1);for(let i=1;i<=r;i++){const s=Math.min(h-1,i)*w;for(let x=0;x<w;x++)t[x]+=q[s+x]}for(let y=0;y<h;y++){const s=y*w,u=Math.min(h-1,y+r+1)*w,v=Math.max(0,y-r)*w;for(let x=0;x<w;x++){p[s+x]=t[x]/D;t[x]+=q[u+x]-q[v+x]}}}return p}
const spread=(a,step=7)=>{let m=0,v=0,n=0;for(let i=0;i<a.length;i+=step){m+=a[i];v+=a[i]*a[i];n++}m/=n;return{m,sd:Math.sqrt(Math.max(1e-12,v/n-m*m))}}
// Turn any height into 0..1 with every value equally common.
function even(a){{const Q=a.length>9999&&a instanceof Float32Array&&SI.quick?.(a.length);if(Q){Q.open();const p=Q.in(a),o=Q.get(a.length);Q.x.even(p,o,a.length,Q.get(4097,8));return Q.out(o,a.length)}}const B=4096,s=spread(a),lo=s.m-5*s.sd,k=B/(10*s.sd),c=new Float64Array(B+1),out=new Float32Array(a.length);for(let i=0;i<a.length;i+=2)c[clamp((a[i]-lo)*k|0,0,B-1)]++;let t=0;const n=Math.ceil(a.length/2);for(let i=0;i<B;i++){const v=c[i];c[i]=(t+v/2)/n;t+=v}for(let i=0;i<a.length;i++)out[i]=c[clamp((a[i]-lo)*k|0,0,B-1)];return out}
// Two lamps, the left one stronger, on a height field: part slope, part tops-and-hollows (that keeps it from looking embossed). Unit spread.
function shade(H,w,h,lx=.4,ly=.6,top=.42){{const Q=w*h>9999&&H instanceof Float32Array&&SI.quick?.(w*h);if(Q){Q.open();const p=Q.in(H),o=Q.get(w*h);Q.x.shade(p,o,w,h,lx,ly,top);return Q.out(o,w*h)}}const s=new Float32Array(w*h);for(let y=0;y<h;y++){const o=y*w,u=y?-w:0,d=y<h-1?w:0;for(let x=0;x<w;x++){const i=o+x,v=H[i],l=v-H[x?i-1:i],t=v-H[i+u];s[i]=l*lx+t*ly+top*(l+t+2*v-H[x<w-1?i+1:i]-H[i+d])}}const{sd}=spread(s);for(let i=0;i<s.length;i++)s[i]/=sd;return s}
// Hair-thin line: each step leaves (width in px) x (step length) of value on the pixels around it.
function stroke(f,w,h,P,width,val){for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,d]=P[i],l=Math.hypot(c-a,d-b),n=Math.max(1,Math.ceil(l*1.3)),k=val*width*l/n;for(let j=0;j<n;j++){const t=(j+.5)/n;dot(f,w,h,a+(c-a)*t,b+(d-b)*t,k)}}}
function dot(f,w,h,x,y,k){const i=Math.floor(x),j=Math.floor(y);if(i<0||j<0||i>=w-1||j>=h-1)return;const u=x-i,v=y-j,o=j*w+i;f[o]+=k*(1-u)*(1-v);f[o+1]+=k*u*(1-v);f[o+w]+=k*(1-u)*v;f[o+w+1]+=k*u*v}
// A row of lines at uneven spacing, drawn eight times too large and averaged to the pixel. at(px) reads it.
function comb(len,pitch,seed,profile,{jitter=.05,vary=.3}={}){const r=random(seed),S=8,n=Math.ceil(len*S)+S*64,a=new Float32Array(n);let p=-r()*pitch;while(p<len+64){const q=pitch*(1+jitter*SI.normal(r)),k=1+vary*(r()*2-1);for(let i=Math.max(0,Math.ceil(p*S));i<Math.min(n,(p+q)*S);i++)a[i]=k*profile((i/S-p)/q);p+=q}
 const c=new Float32Array(n+1);for(let i=0;i<n;i++)c[i+1]=c[i]+a[i];const b=new Float32Array(n);for(let i=0;i<n;i++){const l=Math.max(0,i-S/2),e=Math.min(n,i+S/2);b[i]=(c[e]-c[l])/(e-l)}let m=0;for(const v of b)m+=v;m/=n;const at=x=>{const q=x*S|0;return q<0||q>=n?0:b[q]-m};at.b=b;at.m=m;return at}
// L* steps as a factor on sRGB values of a surface of lightness L.
const stepOf=L=>3/(L+16)/2.3
// ---------------------------------------------------------------- the papers
/* fresh / old: L* a* b* when made and at the end of its yellowing (well kept). tau: years to get two thirds there. Tuned to blank patches in museum scans:
   1547 woodcut 83/2/14, wash drawing 1805 80/3/19, lithographs 1840-60 87-91/2/3-7, etchings 1911 86-92/2-4/12-16, black crayon 1880s 87/3/21, charcoal 1870 49/3/14.
   felt: [cell mm across, cell mm down, height]. rel: spread of the shading in L*. fine: spread of the tangle of fibres at its own scale (0.1 mm); a coarser scan averages it. cloud: spread of the slow unevenness in L*. */
const FELT=[[.42,.30,.5],[.85,.62,1],[1.7,1.3,.75],[4,3.2,.35]],SMOOTH=[[.35,.3,.6],[1.1,.9,.8],[3,2.6,.7]]
const TINT={greige:'#beb3a2',grey:'#aaa79e',bluegrey:'#9aa09d',buff:'#d6c19f',greygreen:'#8c8c7e',brown:'#a48c6c',tan:'#c9ac80'}
const KIND={
 laid:{fresh:[91,.8,7],old:[82,2.8,15.5],tau:260,felt:FELT,laid:.75,chain:1,rel:1.35,fine:2.3,cloud:.5,fib:1.2,husk:2.4,soft:.2,tooth:.6},
 blue:{fresh:[63,-3,-5],old:[60,-1.6,3.5],tau:190,felt:[[.4,.3,.7],[.9,.6,1],[2,1.5,.7]],laid:.5,chain:.7,rel:1.5,fine:2.8,cloud:.7,fib:3,husk:5,speck:1.5,soft:.16,tooth:.8,rag:1},
 wove:{fresh:[92.5,.4,5],old:[82,2.8,16],tau:200,felt:FELT,rel:1.1,fine:1.7,cloud:.34,fib:.8,husk:1.1,soft:.26,tooth:.45},
 plate:{fresh:[94.5,.4,5],old:[86,2.8,13.5],tau:170,felt:SMOOTH,rel:.9,fine:1.6,cloud:.28,fib:.5,husk:.3,soft:.36,tooth:.3},
 china:{fresh:[90,.5,7],old:[84,2,13],tau:200,felt:[[.5,.25,.5],[3,.5,.6]],rel:.45,fine:1.1,cloud:.4,fib:2,husk:.4,soft:.45,tooth:.2},
 ingres:{tint:'greige',felt:[[.35,.3,.7],[.8,.6,.8]],laid:1.7,chain:1,rel:1.6,fine:2.6,cloud:.3,fib:3,husk:.5,soft:.13,tooth:.9,rag:.35},
 board:{tint:'buff',felt:[[.4,.35,.6],[.9,.8,1],[2.4,2.2,.5]],rel:.8,fine:2,cloud:.38,fib:1.1,husk:1.8,soft:.3,tooth:.35},
 brown:{col:'#8f7a62',felt:[[.45,.35,.7],[1,.7,1],[2.2,1.6,.7]],rel:1.9,fine:3.6,cloud:.8,fib:6,husk:8,speck:2.6,soft:.14,tooth:1,rag:.5},
 vellum:{fresh:[90,.8,9],old:[84.5,1.9,15],tau:350,felt:[[.3,.3,.4],[2.2,2,1],[7,6,.8]],rel:.6,fine:.7,cloud:.7,fib:0,husk:0,soft:.5,tooth:.15,skin:1},
 ivory:{fresh:[91.5,.4,8],old:[86.5,1.4,14],tau:200,felt:[[.3,.6,.4],[1,4,.6]],rel:.22,fine:.14,cloud:.25,fib:0,husk:0,soft:.6,tooth:.06,tusk:1},
 bristol:{fresh:[95,.1,3],old:[88,1.8,12],tau:90,felt:SMOOTH,rel:.4,fine:1,cloud:.18,fib:.25,husk:.3,soft:.45,tooth:.15},
 cartridge:{fresh:[94,.2,5],old:[84,2.6,17],tau:95,felt:FELT,rel:1.05,fine:1.6,cloud:.28,fib:.9,husk:.7,soft:.24,tooth:.5},
 sketch:{fresh:[93,.2,7],old:[81,3,22],tau:70,felt:FELT,rel:.9,fine:1.9,cloud:.28,fib:1.4,husk:1.3,soft:.26,tooth:.45},
 modern:{fresh:[95.8,.1,4],old:[94.8,.3,6],tau:60,felt:FELT,rel:.75,fine:.9,cloud:.12,fib:.2,husk:0,soft:.24,tooth:.5}}
function today(kind,years=0,tint,tone=1){const k=KIND[kind]||KIND.wove;if(k.col)return hex(k.col);const t=tint&&TINT[tint]||k.tint&&TINT[k.tint];if(t)return hex(t);const s=clamp((1-Math.exp(-years/k.tau))*tone,0,1.4);return fromLab(...k.fresh.map((v,i)=>v+(k.old[i]-v)*s))}
SI.paper=(o={})=>{const{w=W0,h=H0,seed=1,mm=300,kind='wove',tint,tone=1,relief=1}=o,K=KIND[kind]||KIND.wove,years=ageOf(o),n=w*h,px=w/mm,r=random(hash(seed,1)),S=k=>hash(seed,100+k)
 // The colour of this one sheet: the usual colour for its kind and years, a little different each time.
 const own=lab(o.col||today(kind,years,tint,tone));if(!o.col){const v=kind==='modern'?.35:1;own[0]+=(r()-.5)*3*v;own[1]+=(r()-.5)*.8*v;own[2]+=(r()-.5)*2.4*v}const base=fromLab(...own),k1=stepOf(own[0])
 if(kind!=='china'){const Q=quick(n);if(Q)return{...sheetOf(Q,o,{w,h,n,px,K,S,r,kind,years,relief,k1,base}),w,h,mm,px,seed,kind,years,soft:K.soft,tooth:K.tooth,base}}
 const H=new Float32Array(n);K.felt.forEach(([cx,cy,a],i)=>field(w,h,cx*px,cy*px,S(i),a,H));{const{sd}=spread(H);for(let i=0;i<n;i++)H[i]/=sd}
 // The tangle of single fibres: partly relief, partly lighter and darker stuff.
 const fine=field(w,h,.15*px,.10*px,S(12),.5);field(w,h,.34*px,.20*px,S(13),.62,fine);for(let i=0;i<n;i++)H[i]+=.35*fine[i]
 const cloud=slow(w,h,[[9*px,8*px,S(20),.75],[Math.max(9,2.6*px),Math.max(8,2.2*px),S(21),.5],[45*px,50*px,S(22),.7]])
 // Wires of the mould: thin grooves across, stronger ones down, each a little different.
 let wires,chains;const laid=(o.laid??1)*(K.laid||0);if(laid){const pitch=(kind==='ingres'?1.12:mix(1.25,1.0,clamp(((o.year||NOW-years)-1500)/300)))*px,long=Math.max(w,h),row=comb(long+16,pitch,S(30),t=>1-2.2*Math.exp(-(((t-.5)/.2)**2)),{jitter:.045,vary:.35}),first=r()*24,cp=(kind==='ingres'?26:mix(22,27,r()))*px,col=comb(long+16,cp,S(31),t=>{const d=Math.abs(t-.5)*cp/px;return-1.1*Math.exp(-((d/.28)**2))-.18*Math.exp(-((d/2.6)**2))},{jitter:.03,vary:.25}),sag=noise2(S(32),64),tilt=(r()-.5)*.012,lean=(r()-.5)*.008
  wires=new Float32Array(n);chains=K.chain?new Float32Array(n):null;const sx=new Float32Array(long);for(let x=0;x<long;x++)sx[x]=8+tilt*x+(sag(x/(cp*.5),3)-.5)*.35*px+(sag(x/(70*px),9)-.5)*1.2*px
  if(o.turn)for(let y=0,q=0;y<h;y++)for(let x=0;x<w;x++,q++){const l=row(x+sx[y]);wires[q]=l*laid*(1+.35*clamp(cloud[q],-1.5,1.5));if(chains)chains[q]=col(y+8+lean*x)*K.chain*(1+.35*l)}
  else for(let y=0,q=0;y<h;y++)for(let x=0;x<w;x++,q++){const l=row(y+sx[x]);wires[q]=l*laid*(1+.35*clamp(cloud[q],-1.5,1.5));if(chains)chains[q]=col(x+8+lean*y)*K.chain*(1+.35*l)}
  const rib=kind==='ingres'?.8:.66;for(let i=0;i<n;i++)H[i]+=wires[i]*rib+(chains?chains[i]*rib*.62:0)}
 if(K.skin)hide(H,w,h,px,S(33))
 const lit=shade(H,w,h);const rel=K.rel*relief*Math.min(1,Math.sqrt(px/3)),rgb=new Float32Array(n*3)
 // The tooth is finer than the relief the eye sees: chalk rides on the tops of single fibres and small bundles, a quarter to half a millimetre apart.
 const T=field(w,h,.24*px,.19*px,S(14),.85);field(w,h,.48*px,.36*px,S(15),.75,T);
 // The wires of the mould: the ribs carry the chalk a little, the chain lines hardly at all, or one of them would run through the face like a seam.
 const ribs=kind==='ingres'?.40:.62;for(let i=0;i<n;i++)T[i]+=.30*H[i]+.25*fine[i]+(wires?wires[i]*ribs-(chains?chains[i]*.13:0):0);const grain=even(T)
 // Fibres and bits: thin lines of darker, lighter or coloured stuff in the sheet.
 const bits=new Float32Array(n),blue=K.rag?new Float32Array(n):null,area=w*h/px/px/100;fibres(bits,blue,w,h,px,S(40),K,area)
 if(blue){field(w,h,.35*px,.25*px,S(41),.55,blue);field(w,h,1.4*px,.8*px,S(42),.45,blue)}
 const tusk=K.tusk?ivoryGrain(w,h,px,S(43)):null
 // China paper lies on plate paper: same press, two colours.
 const inside=kind==='china'?chinaMask(o,w,h,mm,px,S):null,under=inside?today('plate',years,null,tone):null,ck=K.cloud*.8,cb=K.cloud*.44,kf=K.fine,kr=K.rag||0
 for(let i=0,q=0;i<n;i++,q+=3){const m=cloud[i],e=bits[i]<-32?-32:bits[i]>16?16:bits[i];let L=lit[i]*rel+m*ck+e+fine[i]*kf;if(tusk)L+=tusk[i];const f=1+L*k1,d=e<0?e*k1:0;let R=f*(1-d*.35),G=f,B=f*(1+m*cb*k1+d*.45);if(blue){const v=blue[i]*kr*.02;R*=1-v;G*=1-.25*v;B*=1+v*.8}
  if(inside){const z=inside[i];let k=z,g=1;if(z>=2){k=z-2;g=.978}const f2=1+(lit[i]*rel*1.9+m*.25+fine[i]*1.5)*k1;rgb[q]=(under[0]*f2+(base[0]*R-under[0]*f2)*k)*g;rgb[q+1]=(under[1]*f2+(base[1]*G-under[1]*f2)*k)*g;rgb[q+2]=(under[2]*f2+(base[2]*B-under[2]*f2)*k)*g;inside[i]=k}
  else{R*=base[0];G*=base[1];B*=base[2];rgb[q]=R>1?1:R;rgb[q+1]=G>1?1:G;rgb[q+2]=B>1?1:B}}
 const out={w,h,mm,px,seed,kind,years,rgb,grain,height:H,soft:K.soft,tooth:K.tooth,base};if(inside){out.inside=inside;out.under=under}return out}
/* The same paper, made where quick.js has its memory: step by step what stands above. */
function sheetOf(Q,o,{w,h,n,px,K,S,r,kind,years,relief,k1,base}){const X=Q.x;Q.open();const H=blank(Q,n);K.felt.forEach(([cx,cy,a],i)=>sown(Q,H,w,h,cx*px,cy*px,S(i),a));const sd=Q.get(2,8);X.spread(H,n,7,sd);X.part(H,new Float64Array(Q.buffer,sd,2)[1],n);
 const fine=blank(Q,n);sown(Q,fine,w,h,.15*px,.10*px,S(12),.5);sown(Q,fine,w,h,.34*px,.20*px,S(13),.62);X.more(H,fine,.35,n);const cloud=slowly(Q,w,h,[[9*px,8*px,S(20),.75],[Math.max(9,2.6*px),Math.max(8,2.2*px),S(21),.5],[45*px,50*px,S(22),.7]]);
 let wires=0,chains=0;const laid=(o.laid??1)*(K.laid||0);if(laid){const pitch=(kind==='ingres'?1.12:mix(1.25,1.0,clamp(((o.year||NOW-years)-1500)/300)))*px,long=Math.max(w,h),row=comb(long+16,pitch,S(30),t=>1-2.2*Math.exp(-(((t-.5)/.2)**2)),{jitter:.045,vary:.35});r();const cp=(kind==='ingres'?26:mix(22,27,r()))*px,col=comb(long+16,cp,S(31),t=>{const d=Math.abs(t-.5)*cp/px;return-1.1*Math.exp(-((d/.28)**2))-.18*Math.exp(-((d/2.6)**2))},{jitter:.03,vary:.25}),sag=noise2(S(32),64),tilt=(r()-.5)*.012,lean=(r()-.5)*.008,sx=new Float32Array(long);for(let x=0;x<long;x++)sx[x]=8+tilt*x+(sag(x/(cp*.5),3)-.5)*.35*px+(sag(x/(70*px),9)-.5)*1.2*px
  wires=Q.get(n);chains=K.chain?Q.get(n):0;X.wires(wires,chains,cloud,w,h,+!!o.turn,Q.in(row.b),row.b.length,row.m,Q.in(col.b),col.b.length,col.m,Q.in(sx),lean,laid,K.chain||0);X.ribs(H,wires,chains,kind==='ingres'?.8:.66,n)}
 if(K.skin)hide(Q.f(H,n),w,h,px,S(33));const lit=Q.get(n);X.shade(H,lit,w,h,.4,.6,.42);const rel=K.rel*relief*Math.min(1,Math.sqrt(px/3)),T=blank(Q,n);sown(Q,T,w,h,.24*px,.19*px,S(14),.85);sown(Q,T,w,h,.48*px,.36*px,S(15),.75);X.tooth(T,H,fine,wires,chains,kind==='ingres'?.40:.62,n);const grain=Q.get(n);X.even(T,grain,n,Q.get(4097,8));
 const bits=blank(Q,n),blue=K.rag?blank(Q,n):0;X.fibres(bits,blue,w,h,px,S(40),K.fib,K.husk,K.speck||0,w*h/px/px/100);if(blue){sown(Q,blue,w,h,.35*px,.25*px,S(41),.55);sown(Q,blue,w,h,1.4*px,.8*px,S(42),.45)}const tusk=K.tusk?Q.in(ivoryGrain(w,h,px,S(43))):0,rgb=Q.get(n*3);X.sheet(rgb,lit,cloud,bits,fine,blue,tusk,Q.doubles([rel,k1,K.cloud*.8,K.cloud*.44,K.fine,K.rag||0,...base]),n);
 return{rgb:Q.out(rgb,n*3),grain:Q.out(grain,n),height:Q.out(H,n)}}
// Fibres lie mostly across the sheet: many faint ones, a few that catch the eye. Husks are the small brown bits of flax in old rag.
function fibres(f,blue,w,h,px,seed,K,area){const r=random(seed),n=Math.min(13000,Math.round(area*14*K.fib));for(let i=0;i<n;i++){const plain=r()<.2,l=(.4+2.2*r()*r())*px,s=6;let x=r()*w,y=r()*h,a=(r()-.5)*2.8;const P=[[x,y]],b=(r()-.5)*.9;for(let j=0;j<s;j++){a+=b+(r()-.5)*.6;x+=Math.cos(a)*l/s;y+=Math.sin(a)*l/s;P.push([x,y])}const v=(r()<.66?-1:.8)*(plain?14+16*r():4+7*r());stroke(f,w,h,P,Math.min(.9,.05*px),v);if(blue&&i%2)stroke(blue,w,h,P,Math.min(1,.07*px),(r()<.6?1:-1)*(3+6*r()))}
 const m=Math.round(area*.10*K.husk*(.6+.8*r()));for(let i=0;i<m;i++){const x=r()*w,y=r()*h,a=r()*3.14,z=K.speck||1,l=(.12+.45*r()*r())*Math.sqrt(z)*px;stroke(f,w,h,[[x,y],[x+Math.cos(a)*l,y+Math.sin(a)*l]],Math.min(1.4,.13*z*(.6+.6*r())*px),-(14+16*r())*(K.speck||1))}}
// Vellum: rows of tiny follicle marks in patches, and a soft net of veins.
function hide(H,w,h,px,seed){const r=random(seed),patch=noise2(seed,32),n=Math.round(w*h/px/px*.55);for(let i=0;i<n;i++){const x=r()*w,y=r()*h;if(patch(x/(34*px),y/(40*px))<.52)continue;const a=1.1+patch(x/(60*px)+9,y/(60*px))*1.2,l=.22*px;stroke(H,w,h,[[x,y],[x+Math.cos(a)*l,y+Math.sin(a)*l]],Math.min(1.2,.14*px),-3.2)}}
// Ivory: long, almost straight pale and dark bands along the tusk, bending slightly, with finer lines between.
function ivoryGrain(w,h,px,seed){const r=random(seed),n=noise2(seed,256),out=new Float32Array(w*h),tilt=(r()-.5)*.10,bend=(r()-.5)*.10,cx=w*(.2+.6*r());const S=4,len=Math.ceil(w*1.5*S),t=new Float32Array(len);for(let i=0;i<len;i++){const m=i/S/px;t[i]=(n(m*1.15,3)-.5)*1.1+(n(m*2.9,7)-.5)*.8+(n(m*.32,11)-.5)*1.1}
 for(let y=0,o=0;y<h;y++){const v=(y-h/2)/h;for(let x=0;x<w;x++,o++){const q=x+w*.25+tilt*v*h+bend*v*v*(x-cx)+Math.sin(v*5)*.35*px;out[o]=t[clamp(q*S|0,0,len-1)]*.85}}return out}
// Where the China sheet lies: 0 outside, 1 inside; 2..3 marks the hair of shadow along its edge.
function chinaMask(o,w,h,mm,px,S){const m=.09*mm,[X,Y,CW,CH]=(o.china||[m,m,mm-2*m,h/px-2.6*m]).map(v=>v*px),a=new Float32Array(w*h),n=noise2(S(50),64);for(let y=0,i=0;y<h;y++){const jy=(n(1,y/(14*px))-.5)*.35*px;for(let x=0;x<w;x++,i++){const d=Math.min(x-X+jy,X+CW-x+jy,y-Y,Y+CH-y);a[i]=d>2?1:d<-2?0:clamp(d+.5)+(Math.abs(d)<.9?2:0)}}return a}
// ---------------------------------------------------------------- canvas
const GROUND={white:'#ece6d8',cream:'#dfd0b8',grey:'#a49b8d',greige:'#b8a995',buff:'#c4ab82',red:'#8a5038',brown:'#6d5138',olive:'#6f6748',dark:'#3a3022',chalk:'#e9dcc8',pink:'#d9b69c'}
const groundFor=y=>y<1620?'chalk':y<1690?'greige':y<1770?'red':y<1810?'grey':y<1930?'cream':'white'
const WEAVE={fine:[.55,1],plain:[.72,1],coarse:[.92,1.25],twill:[.75,1],hardboard:[1.15,.8],canvasboard:[.62,.8]}
SI.canvasGround=(o={})=>{const{w=W0,h=H0,seed=1,mm=480,weave='plain',cusp=.6,lined=true,relief=1}=o,years=ageOf(o),year=o.year||NOW-years,px=w/mm,n=w*h,S=k=>hash(seed,200+k),r=random(S(0)),ground=o.ground||groundFor(year),base=hex(o.col||GROUND[ground]||GROUND.cream),L=lab(base)[0],k1=stepOf(L),[T0,force]=WEAVE[weave]||WEAVE.plain,pitch=(o.thread||T0)*px
 const H=new Float32Array(n),streak=new Float32Array(n)
 if(weave==='hardboard'){field(w,h,.8*px,.8*px,S(1),1,H);field(w,h,1.7*px,1.7*px,S(2),.7,H);field(w,h,3*px,40*px,S(3),1,streak)}
 else{// Each thread has its own thickness, and that changes along its length: the slubs one sees first in old linen.
  const nx=Math.ceil(w/pitch)+24,ny=Math.ceil(h/pitch)+24,seg=9*px,mx=Math.ceil(w/seg)+4,my=Math.ceil(h/seg)+4,A=lattice(nx*my,S(4)),B=lattice(ny*mx,S(5)),own=lattice(nx,S(6)),ownY=lattice(ny,S(7))
  // How much of a repeat of f cycles per pixel survives the scan.
  const keep=f=>Math.exp(-((f/.36)**2)),one=keep(1/pitch),cross=keep((weave==='twill'?.56:.707)/pitch),wx=noise2(S(8),64),wy=noise2(S(9),64),tack=mix(62,88,r())*px,ph=[r(),r(),r(),r()].map(v=>v*6.28),deep=90*px,ca=cusp*3.4*px
  const ux=new Float32Array(w+1),py=new Float32Array(w),edgeX=new Float32Array(w),edgeY=new Float32Array(h),C=1024,cos=new Float32Array(C);for(let i=0;i<C;i++)cos[i]=Math.cos(i/C*6.283185);const c=t=>cos[((t*C)|0)&1023]
  for(let y=0,q=0;y<h;y++){const ty=Math.exp(-y/deep),by=Math.exp(-(h-y)/deep),lx=ca*Math.cos(y/tack*6.28+ph[0]),rx=ca*Math.cos(y/tack*6.28+ph[1]),sy=y/seg,j=Math.floor(sy),fy=sy-j,wob=(wx(1,y/(50*px))-.5)*3.2*px
   for(let x=0;x<w;x++,q++){if(!y){edgeX[x]=Math.exp(-x/deep);py[x]=(wy(x/(50*px),1)-.5)*3.2*px;ux[x]=Math.exp(-(w-x)/deep)}
    const X=(x+12*pitch+wob+lx*edgeX[x]+rx*ux[x])/pitch,Y=(y+12*pitch+py[x]+ca*(ty*c(x/tack+ph[2])+by*c(x/tack+ph[3])))/pitch,i=X|0,k=Y|0,fx=X-i,fz=Y-k,sx=x/seg,m=sx|0,g=sx-m
    const av=(A[j*nx+i]*(1-fy)+A[(j+1)*nx+i]*fy)*.8+own[i]*.7,bv=(B[k*mx+m]*(1-g)+B[k*mx+m+1]*g)*.8+ownY[k]*.7,ex=.5-.5*c(fx),ey=.5-.5*c(fz)
    const s=.86*av*(.35+ex*.65)+1.14*bv*(.35+ey*.65);streak[q]=s
    H[q]=force*(one*.9*(-c(fx)-c(fz))+cross*(weave==='twill'?1.5*c((X-Y)*.25+.0)+.5*c((X+Y)*.5):1.25*c(X*.5)*c(Y*.5)*(1+.45*s)))+.46*s}}
 }
 // The ground fills the hollows unevenly and carries the marks of the priming knife or brush.
 const fillN=slow(w,h,[[16*px,18*px,S(10),1]]),knife=field(w,h,60*px,2.4*px,S(11),.7);field(w,h,1.3*px,1.1*px,S(12),.6,knife);field(w,h,.5*px,.4*px,S(13),1.5,knife);const flat=(lined?.8:1)*(year>1890?.95:1)
 for(let i=0;i<n;i++)H[i]=H[i]*flat*(1-.12*clamp(fillN[i],-2,2))+.32*knife[i];const sd=spread(H).sd;for(let i=0;i<n;i++)H[i]/=sd
 const lit=shade(H,w,h,.6,.75),rgb=new Float32Array(n*3),rel=1.5*relief;for(let i=0,q=0;i<n;i++,q+=3){const f=1+(lit[i]*rel+H[i]*.35*relief+fillN[i]*.4+streak[i]*.25)*k1;rgb[q]=base[0]*f;rgb[q+1]=base[1]*f;rgb[q+2]=base[2]*f*(1-fillN[i]*.004)}
 return{w,h,mm,px,seed,kind:'canvas',years,rgb,grain:even(H),height:H,streak,soft:.16,tooth:.8,base,ground}}
// ---------------------------------------------------------------- panel
SI.woodPanel=(o={})=>{const{w=W0,h=H0,seed=1,mm=360,wood='oak',ground='chalk',relief=1}=o,years=ageOf(o),px=w/mm,n=w*h,S=k=>hash(seed,300+k),r=random(S(0)),base=hex(o.col||GROUND[ground]||GROUND.chalk),k1=stepOf(lab(base)[0])
 const joinAt=typeof o.join==='number'?o.join:(o.join??(mm>=300&&r()<.45))?mix(.24,.76,r()):null
 // Growth rings seen edge-on: thin upright bands that wander a little; oak has short open pores along them, pine soft wide bands.
 const drift=slow(w,h,[[30*px,190*px,S(1),(wood==='pine'?2.2:.9)*px]]),t=(()=>{const g=noise2(S(2),256),len=w+40*px|0,a=new Float32Array(len*4);for(let i=0;i<a.length;i++){const m=i/4/px;a[i]=wood==='pine'?(g(m*.33,2)-.5)*2.6+(g(m*1.3,5)-.5):(g(m*.8,2)-.5)*1.5+(g(m*2.3,5)-.5)*1.4+(g(m*.12,8)-.5)}return a})()
 const H=new Float32Array(n),J=joinAt==null?-1e9:joinAt*w,other=17.3*px;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)H[i]=t[clamp((x+15*px+drift[i]+(x>J?other:0))*4|0,0,t.length-1)]
 const p=random(S(3)),pores=new Float32Array(n);if(wood==='oak')for(let i=0,m=w*h/px/px*.05;i<m;i++){const x=p()*w,y=p()*h,l=(2+9*p()*p())*px;stroke(pores,w,h,[[x,y],[x+(p()-.5)*.3*px,y+l]],Math.min(1,.11*px),-1.6)}
 const streak=field(w,h,.9*px,26*px,S(4),.75);field(w,h,3*px,48*px,S(5),.5,streak);field(w,h,.45*px,14*px,S(6),.45,streak)
 const skin=field(w,h,1*px,1.3*px,S(7),.5);field(w,h,5*px,6*px,S(8),.6,skin)
 for(let i=0;i<n;i++)H[i]=H[i]*1.0+pores[i]*.9+.55*skin[i]+.25*streak[i];const sd=spread(H).sd;for(let i=0;i<n;i++)H[i]/=sd
 // A join between two boards: one hair, mostly closed, a few tiny old fills.
 const line=new Float32Array(n);if(joinAt!=null){const g=noise2(S(9),256),P=[];for(let y=0;y<h;y+=3)P.push([J+(g(y/(30*px),1)-.5)*.5*px,y]);for(let i=1;i<P.length;i++){const q=smooth(.42,.72,g(P[i][1]/(9*px),4));if(q>.02)stroke(line,w,h,[P[i-1],P[i]],Math.min(.8,.16*px),-q)}}
 const lit=shade(H,w,h,.95,.2),rgb=new Float32Array(n*3),rel=.42*relief;for(let i=0,q=0;i<n;i++,q+=3){const f=(1+(lit[i]*rel+streak[i]*.5+skin[i]*.35)*k1)*(1+.4*line[i]);rgb[q]=base[0]*f;rgb[q+1]=base[1]*f*(1+.002*streak[i]);rgb[q+2]=base[2]*f*(1+.006*streak[i])}
 return{w,h,mm,px,seed,kind:'panel',years,rgb,grain:even(H),height:H,streak,line,soft:.3,tooth:.35,base,joinAt,ground}}
// ---------------------------------------------------------------- cracks
/* Cracks grow one after another, as they do in paint: they run along the pull in the layer, bend a little, and stop where they meet an older crack.
   Later ones start at an older crack and leave it at a right angle. That gives T-shaped meetings and islands of uneven size.
   Seen in the scans: 1545 panel - brickwork of level hairs 1-4 mm long, fainter upright ones between, 2 L* deep; Swedish canvases 1720-60 - islands about 10 mm, 7 L* deep, and a few long bent lines right across; 1886 canvas - a few level waves. */
SI.crackle=(o={})=>{const{w=W0,h=H0,mm=480,seed=1,kind='canvas',corners=true}=o,years=ageOf(o),year=o.year||NOW-years,px=w/mm,out=new Float32Array(w*h),S=k=>hash(seed,400+k),r=random(S(0)),usual={panel:year<1650?1:.7,canvas:year<1790?1:year<1860?.7:year<1900?.42:year<1925?.07:0,drying:year>1770&&year<1890?1:0,paint:year<1900?.6:.1}[kind]??0,amount=(o.amount??1)*usual;if(amount<=0)return out
 // cell: usual island, mm. wide: opening, mm. run: longest crack, mm. jag: small unevenness. bend: how much it curves. patch: size of the cracked areas, mm. fill: share of the picture that has cracked.
 const P={panel:{cell:2.6,wide:.030,run:3.6,jag:.42,bend:.02,patch:42,fill:.66,later:1.5},canvas:{cell:11,wide:.095,run:46,jag:.17,bend:.022,patch:120,fill:.66,later:1.5},drying:{cell:5,wide:.34,run:9,jag:.06,bend:.10,patch:44,fill:.17,later:1.9},paint:{cell:15,wide:.05,run:22,jag:.12,bend:.02,patch:50,fill:.35,later:.6}}[kind]
 const cell=(o.cell||P.cell)*px,mark=new Int32Array(w*h),n1=noise2(S(1),64),n2=noise2(S(2),64),n3=noise2(S(3),64),patch=P.patch*px,share=clamp(P.fill*(.28+.72*amount)),wide=P.wide*px*(.75+.25*amount)
 const TS=8,tw=Math.ceil(w/TS)+1,thMap=new Float32Array(tw*(Math.ceil(h/TS)+1)),place=(x,y)=>smooth(1-share-.22,1-share+.24,(n1(x/patch+5,y/patch)*.7+n1(x/patch*2.7,y/patch*2.7+9)*.3)*1.5-.25)
 for(let y=0,i=0;i<thMap.length;y++)for(let x=0;x<tw;x++,i++)thMap[i]=place(x*TS,y*TS)
 const there=(x,y)=>thMap[(y/TS|0)*tw+(x/TS|0)]||0
 // Which way the first cracks run: level on panels (the upright boards shrink sideways, the hairs lie across), on canvas mostly square to the threads (the usual Nordic and Danish pattern), rings round the corners and lines along the bars.
 const first=(x,y)=>{if(kind==='panel')return(n2(x/(40*px),y/(40*px))-.5)*.5+(r()-.5)*.35;const any=kind==='canvas'?(year>1850||year<1640?(r()-.5)*1.1:r()<.6?(r()<.5?0:Math.PI/2)+(r()-.5)*.8:r()*Math.PI):r()*Math.PI;if(kind!=='canvas'||!corners)return any;let c=Math.cos(2*any),s=Math.sin(2*any);for(const[X,Y]of[[0,0],[w,0],[0,h],[w,h]]){const d=Math.hypot(x-X,y-Y),k=3*Math.exp(-((d/(120*px))**2)),t=Math.atan2(y-Y,x-X)+Math.PI/2;c+=k*Math.cos(2*t);s+=k*Math.sin(2*t)}const e=Math.min(x,y,w-x,h-y),k=1.6*Math.exp(-((e/(55*px))**2));c+=(Math.min(x,w-x)<Math.min(y,h-y)?-1:1)*k;return Math.atan2(s,c)/2}
 const ring=(x,y)=>{if(kind!=='canvas'||!corners)return 0;const X=x<w/2?0:w,Y=y<h/2?0:h,d=Math.hypot(x-X,y-Y);return Math.exp(-((d/(120*px))**2))/Math.max(d,cell)}
 let id=0;const all=[];const at=(x,y)=>{const i=x|0,j=y|0;return x<0||y<0||i>=w||j>=h?-1:mark[j*w+i]},near=(x,y,a,g,mine)=>{const c=-Math.sin(a),s=Math.cos(a);for(let k=1.2;k<=g;k+=1.1){const u=at(x+c*k,y+s*k),v=at(x-c*k,y-s*k);if(u>0&&u!==mine)return k;if(v>0&&v!==mine)return-k}return 0}
 function grow(x,y,a0,len,gap,wd,both,from){const mine=++id;for(const way of both?[0,Math.PI]:[0]){let a=a0+way,X=x,Y=y,jag=0,pull=0,held=0;const L=len*(.35+.9*r()),pts=[[X,Y]],bend=P.bend*SI.normal(r)*3/px*.33,round=ring(x,y),turn=round&&Math.abs(Math.cos(a-Math.atan2(y-(y<h/2?0:h),x-(x<w/2?0:w))))<.5?round*(Math.sin(a-Math.atan2(y-(y<h/2?0:h),x-(x<w/2?0:w)))>0?1:-1):bend
   for(let s=0;s<L;s++){jag=jag*.72+(r()-.5)*P.jag;a+=pull||turn;X+=Math.cos(a+jag);Y+=Math.sin(a+jag);const m=at(X,Y);if(m===-1||Math.abs(a-a0-way)>1.5)break;if(m&&m!==mine&&(m!==from||s>4)){pts.push([X,Y]);pts.met=true;break}if(s>3&&s%2===0){const e=near(X,Y,a,gap,mine);if(e){if(kind==='panel'&&r()<.6)break;if(++held*2>gap*2.2)break;pull=(e>0?1:-1)*clamp(.9/Math.max(1.5,Math.abs(e)),.05,.4)}else pull=0}if(there(X,Y)<r()*.16)break;pts.push([X,Y])}
   if(pts.length<3)continue;const flow=r()*50;for(let i=1;i<pts.length;i++){const e=(pts.length-i)/pts.length,[p,q]=pts[i],k=wd*(pts.met?1:Math.min(1,.2+e*3))*(.6+.8*n3(flow+i/(2.4*px),fall));mark[(q|0)*w+(p|0)]=mine;stroke(out,w,h,[pts[i-1],pts[i]],Math.min(1.5,k),-1);if(i%4===0)all.push(p,q,a,mine)}}}
 const fall=3.3,tries=Math.round(w*h/(cell*cell)*1.3);for(let i=0;i<tries;i++){const x=r()*w,y=r()*h;if(there(x,y)<r())continue;const a=first(x,y);if(kind==='canvas'&&i<9*amount){grow(x,y,a+(r()-.5)*.8,P.run*px*2.6,cell*.3,wide*1.25,true,0);continue}if(at(x,y)||near(x,y,a,cell*.7,0)||near(x,y,a+1.57,cell*.25,0))continue;grow(x,y,a,P.run*px,cell*.55,wide*(.55+.9*r()),true,0)}
 // Later cracks: finer, square to the older ones.
 for(let i=0,m=all.length?Math.round(tries*P.later*Math.min(1,.4+.6*amount)):0;i<m;i++){const k=(r()*(all.length/4)|0)*4,x=all[k],y=all[k+1],a=all[k+2]+(r()<.5?1:-1)*(1.57+(r()-.5)*.5),q=Math.cos(a)*2.2,t=Math.sin(a)*2.2;if(near(x+q*2,y+t*2,a,cell*.5,all[k+3]))continue;grow(x+q*.4,y+t*.4,a,P.run*px*(kind==='panel'?.45:.8),cell*.36,wide*(kind==='panel'?.55:.4+.5*r()),false,all[k+3])}
 // The lip beyond the opening catches the light.
 const lip=kind==='drying'?.10:.20;for(let y=h-1;y>0;y--)for(let x=w-1,q=y*w+x;x>0;x--,q--){if(out[q]<-1)out[q]=-1;const v=out[q-w-1];if(v<-.02&&out[q]>-.02)out[q]=Math.min(1,-v*lip)}
 return out}
SI.applyCrackle=(rgb,lines,{strength=1,gap='#4a3a2a'}={})=>{const g=hex(gap);{const Q=rgb instanceof Float32Array&&SI.quick?.(lines.length);if(Q){Q.open();const a=Q.in(rgb);Q.x.crackled(a,Q.in(lines),strength,...g,lines.length);return Q.out(a,rgb.length,rgb)}}for(let i=0,q=0;i<lines.length;i++,q+=3){const v=lines[i]*strength;if(!v)continue;const l=.3*rgb[q]+.59*rgb[q+1]+.11*rgb[q+2];if(v<0){const k=Math.min(1,-v)*smooth(.06,.62,l)*.72,d=Math.min(1,-v)*(1-smooth(.08,.30,l))*.42;for(let c=0;c<3;c++)rgb[q+c]+=(g[c]*(.35+.65*rgb[q+c])-rgb[q+c])*k+(.30-rgb[q+c])*d}else{const k=1+v*.22*smooth(.1,.6,l);rgb[q]*=k;rgb[q+1]*=k;rgb[q+2]*=k}}return rgb}
// ---------------------------------------------------------------- varnish
/* Old resin takes out some blue light and, by scattering a little, lifts the blacks. Museum scans of clean old pictures end at about L* 9-12, b* 2-5 in the darks and L* 82-88, b* 8-14 in linen. */
SI.varnish=(rgb,o={})=>{const{w=W0,h=H0,mm=480,seed=1,cleaned=.8}=o,years=ageOf(o),year=o.year||NOW-years,old=clamp(1-Math.exp(-years/90))*(year>1960?.15:year>1925?.6:1),k=old*mix(2.4,.75,clamp(cleaned)),px=w/mm,S=j=>hash(seed,500+j),v=slow(w,h,[[38*px,95*px,S(1),.7],[9*px,30*px,S(2),.35]])
 // Per channel: value under a coat of usual thickness, and how it changes where the coat is thicker.
 const D=[.035,.100,.215],V=[.0077,.0062,.0042],M=2047,A=[0,1,2].map(c=>{const d=D[c]*k,e=V[c]*(.35+.65*old)*mix(1.8,1,cleaned),at=(x,u)=>enc(x*(1-d*u)*(1-e)+e*u),a=new Float32Array(M+2),b=new Float32Array(M+2);for(let i=0;i<M+2;i++){const x=lin(i/M);a[i]=at(x,1);b[i]=(at(x,1.2)-at(x,.8))/.4*.16}return[a,b]}),[[a0,b0],[a1,b1],[a2,b2]]=A,Q=rgb instanceof Float32Array&&SI.quick?.(w*h),T=(a,b,x,u)=>{x=x<=0?0:x>=1?M:x*M;const i=x|0,f=x-i;return a[i]+(a[i+1]-a[i])*f+b[i]*u}
 if(Q){Q.open();const a=Q.in(rgb),t=Q.get(3*4098);A.flat().forEach((z,i)=>Q.f(t+i*8196,2049).set(z));Q.x.resin(a,Q.in(v),t,w*h);return Q.out(a,rgb.length,rgb)}
 for(let i=0,q=0;q<rgb.length;i++,q+=3){const u=v[i];rgb[q]=T(a0,b0,rgb[q],u);rgb[q+1]=T(a1,b1,rgb[q+1],u);rgb[q+2]=T(a2,b2,rgb[q+2],u)}return rgb}
/* Everything age does to a well kept oil, in the right order: cracks, a few pinpricks, the strip the frame has covered, varnish. */
SI.ageOil=(rgb,o={})=>{const{w=W0,h=H0,mm=480,seed=1}=o,years=ageOf(o),year=o.year||NOW-years,px=w/mm,r=random(hash(seed,560)),kind=o.kind==='panel'?'panel':'canvas',common={w,h,mm,seed,year},old=clamp((years-40)/160)
 if(o.cracks!==0){SI.applyCrackle(rgb,SI.crackle({...common,kind,amount:o.cracks,cell:o.cell}));if(o.drying)SI.applyCrackle(rgb,SI.crackle({...common,kind:'drying',seed:hash(seed,5),amount:o.drying}))}
 if(old>0){const m=Math.round(old*(2+7*r())*(o.losses??1)),f=new Float32Array(w*h);for(let i=0;i<m;i++){const x=r()*w,y=r()*h,k=.25+.5*r();dot(f,w,h,x,y,k);if(r()<.4)dot(f,w,h,x+r(),y+r(),k*.7)}
  // The frame's rebate: a strip of 4-7 mm that has seen less light and a little rubbing.
  const n=noise2(hash(seed,561),64),e=[0,1,2,3].map(()=>(4+3*r())*px),k=old*(o.frame??1);for(let y=0,i=0,q=0;y<h;y++)for(let x=0;x<w;x++,i++,q+=3){const d=Math.min(x/e[0],(w-1-x)/e[1],y/e[2],(h-1-y)/e[3]);let v=f[i]*.55;if(d<1.2)v+=k*(.030*smooth(1.15,.85,d)+.16*Math.exp(-d*7)*smooth(.45,.8,n(x/(2.2*px),y/(2.2*px))));if(v>0){rgb[q]+=(.70-rgb[q])*v;rgb[q+1]+=(.64-rgb[q+1])*v;rgb[q+2]+=(.54-rgb[q+2])*v}}}
 // One picture in five still wears an older, yellower coat.
 return SI.varnish(rgb,{...common,cleaned:o.cleaned??(r()<.2?.45:.82)})}
// ---------------------------------------------------------------- uneven age of paper
// One step of yellow-brown toning: k=1 is about 1.6 L* darker and 2 b* yellower on cream paper.
const tan=(rgb,q,k)=>{rgb[q]*=1-.0115*k;rgb[q+1]*=1-.0230*k;rgb[q+2]*=1-.044*k}
SI.agePaper=(rgb,o={})=>{const{w=W0,h=H0,mm=300,seed=1,kind='drawing',edges=1,halo=0,ink,keep=[.5,.36,.27,.28]}=o,years=ageOf(o),px=w/mm,wide=w>h,S=j=>hash(seed,600+j),r=random(S(0)),old=1-Math.exp(-years/110),tk=new Float32Array(w*h),hmm=h/px
 // Faults: at most two small ones, picked by the seed. Papers younger than 50 years have none.
 // A wide card is a view of the upper part of the sheet, not a sheet of its own: no edges, no mount line, no thumb marks or folds in it.
 const usual={drawing:{foxing:.22,mat:.26,handling:.34,crease:.10},print:{foxing:.30,mat:.16,handling:.36,crease:.16},album:{foxing:.24,mat:.12,handling:.42,crease:.06},miniature:{foxing:0,mat:0,handling:0,crease:0},modern:{foxing:0,mat:0,handling:.12,crease:0},pastel:{foxing:0,mat:0,handling:0,crease:0}}[kind]||{foxing:.2,mat:.2,handling:.3,crease:.1},force={};let left=2
 for(const f of['mat','foxing','crease','handling']){const roll=r(),size=.6+.7*r(),v=o[f];if(v!=null)force[f]=v===true?1:+v;else if(wide)force[f]=0;else if(years>50&&left&&roll<usual[f]){force[f]=size;left--}else force[f]=0}
 // Edges: each side has had its own share of air and light, and the border wanders.
 if(kind==='pastel')dust(rgb,w,h,px,S(6),old*edges,wide);else if(edges&&!wide&&kind!=='miniature'){const side=[0,1,2,3].map(()=>.25+.75*r()*r()+.2*r()),wide=side.map(()=>(3+7*r())*px),n=noise2(S(1),64),amp=2.3*old*edges;const wob=(a,b)=>.55+.9*n(a,b);const Q=SI.quick?.(w*h);if(Q){const T=Q.pin('noise '+S(1),()=>n.table);Q.open();const t=Q.in(tk);Q.x.rims(t,w,h,px,T,Q.doubles(side),Q.doubles(wide),amp);Q.out(t,w*h,tk)}else
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const a=x/wide[0],b=(w-1-x)/wide[1],c=y/wide[2],d=(h-1-y)/wide[3];if(a>4&&b>4&&c>4&&d>4){x=Math.max(x,Math.floor(w-1-4*wide[1])-1);i=y*w+x;continue}let k=0;if(a<4)k+=side[0]*Math.exp(-a/wob(1,y/(30*px)));if(b<4)k+=side[1]*Math.exp(-b/wob(9,y/(30*px)));if(c<4)k+=side[2]*Math.exp(-c/wob(x/(30*px),3));if(d<4)k+=side[3]*Math.exp(-d/wob(x/(30*px),7));tk[i]+=k*amp}}
 if(force.mat)matLine(tk,w,h,px,mm,hmm,S(2),force.mat*old)
 if(force.foxing)fox(rgb,tk,w,h,px,S(3),force.foxing,keep)
 if(force.handling)handle(tk,w,h,px,S(4),force.handling)
 if(force.crease)dent(rgb,w,h,px,S(5),force.crease,keep)
 if(halo&&ink){const a=blur(ink,w,h,.9*px),b=blur(ink,w,h,3*px),Q=ink instanceof Float32Array&&SI.quick?.(w*h);if(Q){Q.open();const t=Q.in(tk);Q.x.halo(t,Q.in(a),Q.in(b),Q.in(ink),halo,w*h);Q.out(t,w*h,tk)}else for(let i=0;i<tk.length;i++)tk[i]+=halo*(a[i]*1.1+b[i]*1.3)*(1-.6*ink[i])}
 {const Q=rgb instanceof Float32Array&&SI.quick?.(w*h);if(Q){Q.open();const a=Q.in(rgb);Q.x.tan(a,Q.in(tk),w*h);return Q.out(a,w*h*3,rgb)}}for(let i=0,q=0;i<tk.length;i++,q+=3)if(tk[i]!==0)tan(rgb,q,tk[i]);return rgb}
// Pastel under glass: a few dark specks, and a slightly dusty, rubbed strip where the frame sat.
function dust(rgb,w,h,px,seed,k,wide){const r=random(seed),n=noise2(seed,64),e=[0,1,2,3].map(()=>(2+3*r())*px),f=new Float32Array(w*h),m=Math.round((6+16*r())*k);for(let i=0;i<m;i++){const x=r()*w,y=r()*h;dot(f,w,h,x,y,-(.10+.28*r()))}{const Q=rgb instanceof Float32Array&&SI.quick?.(w*h);if(Q){const T=Q.pin('noise '+seed,()=>n.table);Q.open();const a=Q.in(rgb);Q.x.dust(a,Q.in(f),w,h,px,T,Q.doubles(e),k,+!!wide);Q.out(a,w*h*3,rgb);return}}for(let y=0,i=0,q=0;y<h;y++)for(let x=0;x<w;x++,i++,q+=3){const d=Math.min(x/e[0],(w-1-x)/e[1],y/e[2],(h-1-y)/e[3]);if(d<3&&!wide){const g=.30*k*Math.exp(-d*d*.9)*(.4+.9*n(x/(5*px),y/(5*px)));rgb[q]+=(.50-rgb[q])*g;rgb[q+1]+=(.47-rgb[q+1])*g;rgb[q+2]+=(.41-rgb[q+2])*g}if(f[i]){const v=1+f[i];rgb[q]*=v;rgb[q+1]*=v;rgb[q+2]*=v}}}
// The yellow-brown line an acid window mat leaves along its opening, and paper outside it that stayed a trace paler. It never shows all the way round: here and there the mat lay hollow.
function matLine(tk,w,h,px,mm,hmm,seed,k){const r=random(seed),m=()=>(.030+.030*r())*mm*px,x0=m(),x1=w-m(),y0=m(),y1=h-m()*1.2,wide=(.7+.9*r())*px,n=noise2(seed,64),s=[0,1,2,3].map(()=>r()<.22?.08:.35+.65*r()),tilt=(r()-.5)*.004;{const Q=SI.quick?.(w*h);if(Q){const T=Q.pin('noise '+seed,()=>n.table);Q.open();const t=Q.in(tk);Q.x.matline(t,w,h,px,T,Q.doubles([x0,x1,y0,y1,wide,tilt,k]),Q.doubles(s));Q.out(t,w*h,tk);return}}for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const X=x+tilt*(y-h/2),Y=y-tilt*(x-w/2),d=[X-x0,x1-X,Y-y0,y1-Y];let j=0;for(let c=1;c<4;c++)if(d[c]<d[j])j=c;const e=d[j];if(e>wide*7)continue;const along=j<2?Y:X,u=s[j]*.82*smooth(.22,.66,n(along/(31*px)+5,j*7+1)*.68+n(along/(6*px)+5,j*7+3)*.32)*1.5;tk[i]+=k*u*(e<0?-.22*smooth(0,-2*px,e)+3.1*Math.exp(-((e/(.35*px+.5))**2)):3.1*Math.exp(-e/wide))}}
// Foxing: a few soft tan clouds with an uneven rim, at most a darker pin in the middle of some. Mostly away from the picture.
function fox(rgb,tk,w,h,px,seed,k,keep){const r=random(seed),n=noise2(seed,64),count=Math.round(4+7*r()*k),cx=r()*w,cy=r()*h;for(let c=0,t=0;c<count&&t<200;t++){let x,y;if(r()<.5){x=cx+SI.normal(r)*.16*w;y=cy+SI.normal(r)*.16*h}else{x=r()*w;y=r()*h}if(x<0||y<0||x>=w||y>=h||((x/w-keep[0])/keep[2])**2+((y/h-keep[1])/keep[3])**2<1)continue;c++;const R=(.5+1.9*r()*r())*px,a=(1.7+1.9*r())*k,pin=r()<.3,E=Math.ceil(R*2.6),q=r()*50;for(let j=-E;j<=E;j++)for(let i=-E;i<=E;i++){const X=Math.round(x+i),Y=Math.round(y+j);if(X<0||Y<0||X>=w||Y>=h)continue;const u=Math.hypot(i,j)/R*(.72+.56*n(q+i/R*1.3+9,q+j/R*1.3+9)),v=Math.exp(-u*u*.9)*(.75+.5*n(q+i/R*3.1+30,j/R*3.1+30))+(u>.7&&u<1.3?.10*(1-Math.abs(u-1)/.3):0);if(v>.01){const z=Y*w+X;tk[z]+=v*a+(pin?1.6*Math.exp(-((Math.hypot(i,j)/(.16*px+.4))**2)):0)}}}}
// Handling: the faint grey where a thumb has held the lower corners, and a rubbed spot on the edge.
function handle(tk,w,h,px,seed,k){const r=random(seed),n=noise2(seed,64),spots=1+(r()*2|0);for(let s=0;s<spots;s++){const right=r()<.7,x=right?w-(3+10*r())*px:(3+10*r())*px,y=h*(r()<.75?.86+.12*r():.3+.4*r()),R=(6+6*r())*px,e=.75+.5*r();for(let Y=Math.max(0,y-R*2.2|0);Y<Math.min(h,y+R*2.2);Y++)for(let X=Math.max(0,x-R*2.2|0);X<Math.min(w,x+R*2.2);X++){const u=Math.hypot((X-x)*e,(Y-y)/e)/R,v=Math.exp(-u*u*1.3)*(.35+1.1*n(X/(4*px),Y/(4*px)));tk[Y*w+X]+=v*k*.75}}}
// A soft bend: a short curved dent that only shows as a hair of light and shade, or a pressed-out corner fold.
function dent(rgb,w,h,px,seed,k,keep){const r=random(seed),f=new Float32Array(w*h);if(r()<.55){let x,y,t=0;do{x=r()*w;y=r()*h}while(t++<60&&((x/w-keep[0])/(keep[2]+.08))**2+((y/h-keep[1])/(keep[3]+.08))**2<1);const l=(7+10*r())*px,a0=r()*6.28,P=[];for(let i=0;i<=20;i++){const a=a0+(i/20-.5)*1.5;P.push([x+Math.cos(a)*l*.8,y+Math.sin(a)*l*.8])}for(let i=1;i<P.length;i++)stroke(f,w,h,[P[i-1],P[i]],1.2,Math.sin(i/21*Math.PI))}
 else{const right=r()<.6,l=(9+12*r())*px,P=[[right?w-l:l,h-1.5],[right?w-1.5:1.5,h-l*(.8+.4*r())]];const Q=[];for(let i=0;i<=24;i++)Q.push([mix(P[0][0],P[1][0],i/24)+(r()-.5)*.4*px,mix(P[0][1],P[1][1],i/24)+(r()-.5)*.4*px]);for(let i=1;i<Q.length;i++)stroke(f,w,h,[Q[i-1],Q[i]],1,.5+.5*r())}
 for(let i=w+1;i<w*h;i++){if(!f[i]&&!f[i-w-1])continue;const v=(f[i]-f[i-w-1])*k*.075-f[i]*.02*k,q=i*3;rgb[q]*=1+v;rgb[q+1]*=1+v;rgb[q+2]*=1+v}}
// ---------------------------------------------------------------- colours that change
const PIG={redlake:[[.35,-.34,-.15],120],carmine:[[.3,-.32,-.08],110],irongall:[[14,6,14],140,1],bistre:[[4,1,3],200,1],sepia:[[5,1,4],180,1],indigo:[[.12,-.1,-.45],160],gamboge:[[.10,-.1,-.45],150],verdigris:[[-.12,-.45,.1],180],smalt:[[-.05,-.4,-.8],160],leadwhite:[[-3,.6,4],200,1],vermilion:[[-2.5,-3,-2],300,1],ochre:[[-1,0,0],300,1],black:[[2.5,.5,1.5],250,1]}
/* Today's colour of a pigment. Lakes lose their chroma and grow lighter (never all of it: this picture was kept out of the light); iron-gall ink turns from black to brown. */
function aged(col,pig,years=200){const c=lab(col),P=PIG[pig];if(!P)return hex(col);const t=1-Math.exp(-years/P[1]);if(P[2])return fromLab(c[0]+P[0][0]*t,c[1]+P[0][1]*t,c[2]+P[0][2]*t);return fromLab(c[0]+(88-c[0])*P[0][0]*.45*t,c[1]*(1+P[0][1]*t),c[2]*(1+P[0][2]*t)+(pig==='smalt'?4*t:2*t))}
// ---------------------------------------------------------------- plate mark, edge
// A film of oily ink left by the wiping: it tints like tea rather than greying.
const FILM=[.74,.655,.51]
SI.plateMark=(rgb,o={})=>{const{w=W0,h=H0,mm=160,seed=1,tone=1,emboss=1,ink='#3a3530',dirt=1}=o,px=w/mm,S=j=>hash(seed,700+j),r=random(S(0)),H=h/px,m=.075*mm,[X,Y,CW,CH]=(o.rect||[m,m,mm-2*m,H-2.7*m]).map(v=>v*px),R=1.6*px,I=hex(ink),n=noise2(S(1),64),wipe=slow(w,h,[[26*px,34*px,S(2),.75],[70*px,Math.max(8,3*px),S(3),.4]]);const inside=new Float32Array(w*h),b=.5*px+.4,L=stepOf(86);{const Q=rgb instanceof Float32Array&&SI.quick?.(w*h);if(Q){const T=Q.pin('noise '+S(1),()=>n.table);Q.open();const a=Q.in(rgb),z=blank(Q,w*h);Q.x.plate(a,z,Q.in(wipe),w,h,px,T,Q.doubles([X,Y,CW,CH,R,b,L,tone,emboss,dirt,...I,...FILM]));Q.out(a,w*h*3,rgb);return Q.out(z,w*h,inside)}}
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const dx=Math.abs(x-X-CW/2)-CW/2+R,dy=Math.abs(y-Y-CH/2)-CH/2+R,d=(Math.min(Math.max(dx,dy),0)+Math.hypot(Math.max(dx,0),Math.max(dy,0))-R);if(d>5*b)continue;if(d<-3*b-2*px){const t=tone*(.150+.042*clamp(wipe[i],-1.8,2.2)),q=i*3;inside[i]=1;rgb[q]*=1-t*(1-FILM[0]);rgb[q+1]*=1-t*(1-FILM[1]);rgb[q+2]*=1-t*(1-FILM[2]);continue}const k=clamp(.5-d);inside[i]=k
  // The press rounds the paper over the plate's bevel: light on the edges that face the lamp, shade on the others.
  const nx=Math.max(dx,0)>Math.max(dy,0)||dx>dy?Math.sign(x-X-CW/2):0,ny=nx?0:Math.sign(y-Y-CH/2),e=Math.exp(-((d/b)**2)),sh=(nx*.55+ny*.8)*e*3.6*emboss*L;let f=1+sh,t=0,t2=0;if(k>0){t=k*tone*(.150+.042*clamp(wipe[i],-1.8,2.2));const u=nx?y:x,v=nx?nx+2:ny+6,rim=(Math.exp(-(((d+.55*px)/(.5*px))**2))*.6+.5*Math.exp(-(((d+.2*px)/(.18*px+.4))**2)))*dirt*(.35+.9*smooth(.25,.85,n(u/(16*px),v)))*(.6+.7*n(u/(1.1*px),v+20+d/(.5*px)));t2=Math.max(0,rim)*.13}const q=i*3;for(let c=0;c<3;c++)rgb[q+c]=rgb[q+c]*f*(1-t*(1-FILM[c]))*(1-t2)+I[c]*t2}
 return inside}
SI.sheetEdge=(rgb,o={})=>{const{w=W0,h=H0,mm=300,seed=1,kind='cut',bg='#efede8'}=o,px=w/mm,n=noise2(hash(seed,801),256),B=hex(bg),E=Math.ceil((kind==='deckle'?3.2:1.4)*px)+2;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const e=Math.min(x,w-1-x,y,h-1-y);if(e>E)continue;const s=e===x?1:e===w-1-x?2:e===y?3:4,a=s<3?y:x,v=n(a/(5*px),s*9)*.6+n(a/(1.2*px),s*9+3)*.4,cut=kind==='deckle'?(.5+1.9*v)*px:kind==='board'?.35*px+(v-.5)*.25*px:(.12+.22*v)*px,k=clamp(e-cut+.5),d=Math.max(0,e-cut)/px,q=i*3,f=kind==='deckle'?1-.03*Math.exp(-d/.5):1-.075*Math.exp(-d/.18);for(let c=0;c<3;c++)rgb[q+c]=mix(B[c],rgb[q+c]*f,k)}return rgb}
// ---------------------------------------------------------------- the scan
const paint=(rgb,w,h)=>{const c=new OffscreenCanvas(w,h),x=c.getContext('2d'),d=x.createImageData(w,h),D=d.data,Q=rgb instanceof Float32Array&&SI.quick?.(w*h);if(Q){Q.open();const o=Q.get(w*h);Q.x.bytes(Q.in(rgb),o,w*h);D.set(Q.bytes(o,w*h*4))}else for(let i=0,q=0,p=0;i<w*h;i++,q+=3,p+=4){D[p]=rgb[q]*255+.5;D[p+1]=rgb[q+1]*255+.5;D[p+2]=rgb[q+2]*255+.5;D[p+3]=255}x.putImageData(d,0,0);return c}
const SCAN={paper:{soft:.10,noise:.0022,floor:.035},print:{soft:.08,noise:.0022,floor:.035},miniature:{soft:.10,noise:.002,floor:.035,rel:.5},pastel:{soft:.11,noise:.0022,floor:.035},oil:{soft:.11,noise:.002,floor:.030,rel:1},modern:{soft:.08,noise:.0018,floor:.030}}
/* A camera on a copy stand: even light, a trace of optical softness, a trace of sensor noise, blacks that stop just above zero. */
SI.scan=(pic,o={})=>{const K=SCAN[o.kind]||SCAN.paper;let{rgb,w,h}=pic;if(!rgb){w=pic.width;h=pic.height;const D=pic.getContext('2d').getImageData(0,0,w,h).data;rgb=new Float32Array(w*h*3);for(let i=0,q=0;i<D.length;i+=4,q+=3){rgb[q]=D[i]/255;rgb[q+1]=D[i+1]/255;rgb[q+2]=D[i+2]/255}}
 const seed=o.seed??pic.seed??1,relief=o.relief??(o.height?K.rel||.5:0),soft=o.soft??K.soft,noise=(o.noise??1)*K.noise,floor=K.floor,n=w*h,H=o.height;{const Q=rgb instanceof Float32Array&&(!H||H instanceof Float32Array)&&quick(n);if(Q){Q.open();const at=Q.get(n);Q.x.scan(Q.in(rgb),relief&&H?Q.in(H):0,Q.pin('strip')+4*(hash(seed,900)%(STRIP-65536)),at,w,h,relief,soft,noise,floor);const c=new OffscreenCanvas(w,h),x=c.getContext('2d'),d=x.createImageData(w,h);d.data.set(Q.bytes(at,n*4));x.putImageData(d,0,0);return c}}const out=new Float32Array(n*3)
 // Relief: light from the upper left with some from the right, as with two lamps, one stronger. height in the units of `height` fields (1 = one spread of the surface).
 let F=null;if(relief&&H){F=new Float32Array(n);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const s=(x?H[i]-H[i-1]:0)*.42+(y?H[i]-H[i-w]:0)*.62;F[i]=1+relief*.020*(s/(1+Math.abs(s)*.35))}}
 const e=soft*.8,c=1-4*e,N=lattice(65536,hash(seed,900)),low=floor*2;let z=0
 for(let y=0,i=0,q=0;y<h;y++){const u=y?-w*3:0,d=y<h-1?w*3:0;for(let x=0;x<w;x++,i++){const l=x?-3:0,t=x<w-1?3:0,f=F?F[i]:1;z=(z+7919+(y&15))&65535;const g=N[z]*noise;for(let k=0;k<3;k++,q++){let v=(rgb[q]*c+(rgb[q+l]+rgb[q+t]+rgb[q+u]+rgb[q+d])*e)*f;if(v<low)v=floor+v*.5;out[q]=v+g+N[(z+k*20011+q)&65535]*noise*.55}}}
 return paint(out,w,h)}
const catches=(g,p,soft=.2)=>{const t=clamp((g-1+p)/(2*soft)+.5);return p<=0?0:t*t*(3-2*t)}
/* A string of beads, for every medium: each bead with its place on the sheet, and the picture below it as if the string were not there, so that no edge is found along it and no shading stops at it.
   Returns null, or {list:[{x,y,r,z}], of: 1 where a bead lies, col: linear rgb, lum}. The beads are the balls of the necklace maker: 104 corners each, the first and the last thirteen in one point. */
const beads=B=>{if(B.beads!==undefined)return B.beads;B.beads=null;const{w,h,n,kind,part,mask}=B,K=B.KIND,made=B.ctx?.parts?.extra_necklace,o=(B.ctx?.spec?.wear||[]).find(q=>q.id==='extra_necklace');if(!made||!/^(beads|pearls)$/.test(o?.kind||'beads'))return null;
 const is=q=>part[q]===48&&(kind[q]===K.glass||kind[q]===K.horn),list=[],col=[0,0,0];let c=0;for(const m of made.meshes||[]){const v=m?.p;if(!v)continue;const pole=i=>{for(let j=3;j<30;j+=3)if(Math.abs(v[i+j]-v[i])+Math.abs(v[i+j+1]-v[i+1])+Math.abs(v[i+j+2]-v[i+2])>.0016)return false;return true};for(let i=0;i+312<=v.length;){if(!pole(i)||!pole(i+273)){i+=3;continue}const x=(v[i]+v[i+309])/2,y=(v[i+1]+v[i+310])/2,z=(v[i+2]+v[i+311])/2,r=Math.hypot(v[i]-x,v[i+1]-y,v[i+2]-z)*B.unit;i+=312;const[X,Y]=B.project([x,y,z]),a=Math.round(X),b=Math.round(Y);if(a<2||b<2||a>=w-2||b>=h-2)continue;let s=0;for(const t of[0,1,-1,w,-w])if(is(b*w+a+t))s++;if(s>1)list.push({x:X,y:Y,r,z})}}
 if(list.length<4)return null;const of=new Uint8Array(n);for(let q=0;q<n;q++)if(mask[q]>.02&&is(q)){of[q]=1;c++;for(let k=0;k<3;k++)col[k]+=B.alb[q*3+k]}
 fillIn(B,of,q=>true,18);col.forEach((v,k)=>col[k]=v/Math.max(1,c));return B.beads={list,of,col,lum:.3*col[0]+.59*col[1]+.11*col[2]}}
/* Pixels marked in `of` take over what lies beside them (the mean of the nearest places in eight directions), as if the thing on top had been lifted off. ok(q): places that may be copied. */
function fillIn(B,of,ok,far=18){const{w,n,mask,depth,kind,part,tan}=B,D=[1,-1,w,-w,w+1,w-1,-w+1,-w-1],three=['lit','alb','nor','rest'].map(k=>B[k]).filter(Boolean),one=['light','key','depth'].map(k=>B[k]).filter(Boolean),size=three.length*3+one.length,J=new Int32Array(8),K=new Float64Array(8);let c=0,m=0;for(let q=0;q<n;q++)if(of[q])c++;if(!c)return 0;
 const at=new Int32Array(c*2),V=new Float32Array(c*size),W=new Float64Array(c);for(let q=0;q<n;q++){if(!of[q])continue;let near=-1,nd=99,e=0;for(let j=0;j<8;j++){const step=D[j],f=j>3?1.42:1;for(let i=1,t=q+step;i<=far;i++,t+=step){if(t<0||t>=n)break;if(of[t]||mask[t]<.5||!ok(t))continue;const d=i*f;J[e]=t;K[e++]=1/(d*d);if(d<nd){nd=d;near=t}break}}if(near<0)continue;const o=m*size;let s=0;for(let x=0;x<e;x++){const t=J[x],k=K[x];if(Math.abs(depth[t]-depth[near])>.12||kind[t]!==kind[near])continue;s+=k;let i=o;for(let y=0;y<three.length;y++){const a=three[y];V[i++]+=a[t*3]*k;V[i++]+=a[t*3+1]*k;V[i++]+=a[t*3+2]*k}for(let y=0;y<one.length;y++)V[i++]+=one[y][t]*k}at[m*2]=q;at[m*2+1]=near;W[m++]=s}
 for(let x=0;x<m;x++){const q=at[x*2],near=at[x*2+1],s=W[x];let i=x*size;for(let y=0;y<three.length;y++){const a=three[y];a[q*3]=V[i++]/s;a[q*3+1]=V[i++]/s;a[q*3+2]=V[i++]/s}for(let y=0;y<one.length;y++)one[y][q]=V[i++]/s;kind[q]=kind[near];part[q]=part[near];tan[q*2]=tan[near*2];tan[q*2+1]=tan[near*2+1]}return m}
SI.support={strip:()=>strip||=make(STRIP,20261223)/* the long strip of chance itself, for the graphics card (pixels.js) */,beads,fillIn,slow,kinds:Object.keys(KIND),KIND,TINT,GROUND,field,blur,even,shade,stroke,dot,spread,catches,canvas:paint,lab,fromLab,aged,today,groundFor,tan,hash}
}
