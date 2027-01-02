/* Women's and girls' hair, 1450 to 2026, ordinary people in Sweden, Norway and the Faroes.

   USE   spec.hair = {style:'w-…', col:'#5b4632', grey:0..1, …}. Or let the notes decide: {...SI.women.choose({year,age,married,rank,place,seed}), col:'#…'}.
   The order of loading does not matter. Hair is made last, on top of everything in spec.wear: long hair and plaits rest on the clothes (ctx.solid), and where headwear has called
   ctx.cover(fn) the hair is pressed flat, cut off a little way under the cloth, and knots or crown plaits that would stand there are left out.
   So any style can go under a cap, kerchief or hat; 'w-cap', 'w-country' and 'w-hidden' are the cheap and tidy ones for that.

   SETTINGS EVERY STYLE KNOWS
     col '#hex' (#5b4632)   grey 0..1 share of grey hairs (0)   greyCol (#bdb8ae)   shine (.14)
     thick 0..1 how much hair (.5, less from 50 years on)   mess 0..1 (.25): loose hairs, uneven combing
     high 0..1 raises the forehead line (0; children and old women get a little by themselves)   temples 0..1 thins the temples (0; grows with age)
     part: 'left' | 'right' | -1..1 (her left is +; 0 the middle) | false for none
   Lengths are dm on a grown head and shrink with a child's head by themselves.

   THE STYLES (years are when it was ordinary; the country runs 5 to 15 years behind the town)
     w-hidden      any      all put away under a cap or kerchief, only the smooth front edge. show 0..1 (.5; 0 nothing at all). Never without headwear: she would be bald
     w-cap         any      centre parting, drawn back flat, small flat knot; for under a cap. knot (low)
     w-country     1850-1940 and earlier  hard centre parting, small tight knot. knot nape|low|mid|high|top|crown (low), ears 0..1 covers them (0), tight 0..1 (1), size (.24)
     w-knot        any      the same, softer, in the nape. tight (.45), size (.27), ears, knot
     w-crown-plait to 1885  plaits laid round the head. size (.30). bands ['#8f2f2a','#e6dfcf']: rolled hair wound with woven bands, west and east Norwegian girls to c. 1870
     w-plaits      any      two plaits. front 1 both on the chest | .5 one | 0 behind (seeded), size (.33), length (2.9), ribbon '#hex'|false (#7a2f2b), bowSize (.42), looped true turned up at the ears, fringe, ears
     w-1650        1625-80  town: flat top, knot, loose curls beside the cheeks. curls 0..1 (.6)
     w-1700        1685-1712 gentry: curls piled over the brow, one lock on the shoulder. tall 0..1 (.5), side 'right'
     w-1750        1714-68  brushed off the brow, low, small curls at the nape. curls (true), powder, powderCol
     w-1780        1768-86  high rounded front with side rolls. tall 0..1 (.4), rolls 0..3 (2), powder true, powderCol
     w-hedgehog    1785-99  loose curls all over, long locks behind. tall (.5), long (true), powder
     w-empire      1799-1823 curls at the face, high knot. knot (high), size (.29), curls (true), band '#hex'
     w-1830        1824-41  crossed partings, plaited top knot. side 'curls'|'loops'|'plain', tall 0..1 (.5)
     w-1850        1840-66  smooth over the ears to a low knot. loops true plaited loops at the cheeks, ears 0..1 (1)
     w-1870        1865-81  higher at the back. top 'plait'|'coil', long true|-1|1 a long curl on that shoulder
     w-1890        1880-97  frizzed fringe, high knot. curl 0..1 (.6), knot, size (.30)
     w-pompadour   1895-1914 full soft roll all round, knot on top. full 0..1 (.45), wave (.5), part false (0 gives the parted form of 1905-10), knot, size (.31)
     w-1915        1912-23, older women to 1935  low soft waves over the ears. wave (.5), part (.5), ears (1), size (.33), ribbon '#hex' round the head
     w-1920        1923-32  bob with waves. shingle (true) clipped nape, wave (.7), length (.02), part (.75), volume (.4)
     w-bob         1965-    the plain bob; settings as below
     w-girl-bob    1920-85  girls' bob with fringe; settings as below. length (.06), part (0)
     w-1930        1930-45  set waves, small curls at the neck. wave (.8), curls (13), part (.75)
     w-1940        1938-52  raised front, waves, ends rolled under. roll 0..1 (.6), wave (.7), length (.50), part (.75), front 0..1
     w-1950        1946-65, over 50 to 1980  short perm. tight 0..1 (.15), volume (.45), length (-.08), ears (true), part (.65)
     w-grey-perm   1950-95  older women's small tight perm. grey (.9), tight (.8), volume (.5)
     w-1960        1959-68  bouffant. tall 0..1 (.6), tips 'in'|'out', length (.12), fringe
     w-long        1967-    long and loose. length below the ear-lobe (1.5), front 0..1 share before the shoulders (.6), wave, waveSize (.75), curl, curlSize, fringe, volume (.4), layers, tips, part (0)
     w-feathered   1974-84, again c. 1995  layered wings, ends turned out. length (.75), part (.15)
     w-1985        1980-94  big permed hair. curl (.8), volume (1.4), length (.80), front (.5), fringe (true), part (.4)
     w-ponytail    1948-    at low|mid|high (mid), length (2.0), fringe, wave, tie '#hex'
     w-bun         1995-    at (high), size (.30), fringe
     w-pixie       1960-    short all over. length (.62), nape (.24), sweep (.6), volume (.3), ears
     w-short-grey  1985-    older women's short cut. grey (.9), length (.72), wave (.6), volume (.6)
     w-girl-loose  1870-1926 brushed back and hanging, big bow. ribbon (#e9e4d8)|false, bowAt top|side (top), bowSize (1.45), wave (.5), length (1.35), front (.22), fringe
     w-wisps       any      a baby's or toddler's fine short hair. density 0..1 (1), length (.34)
   Bobs: length dm below the ear-lobe (.25; jaw .35, chin .6), wave 0..1 (0), volume 0..1 (.5), fringe, fringeLength (.60), sweep -1..1, tips 'in'|'out'|'straight', slant longer in front, shingle.
   On bobs, w-1930, w-1940, w-1950, w-1960, w-long, w-feathered, w-1985 and w-girl-loose also: ribbon '#hex' (a bow) with bowAt 'side'|'top', bowSize (.75), bowLift, ribbonCloth ('silk'); slide '#hex' (a hair clip); band '#hex'.

   HOW IT WORKS  Every hair is combed over the skull along a field (which way the comb went) at a height (how thick the hair lies there), then hangs, rolls up or
   vanishes in the knot. Hairs lean towards a few leaders, so they lie in locks. Knots, plaits, rolls and ringlets are bundles of hairs along a curve (ropes).
   Under it all lies a dark cap of the hair's own colour, so that the skull never glints through. The parts are in SI.women for other makers.
   It was put together from work/hair-women/{head,core,styles,choose}.js; the hairline has since been changed in THIS file (edgeOf, tintEdge, start, body), so do not run build.sh again. */
{
const {add,sub,mul,dot,cross,unit,len,lerp,clamp,mix,smooth,normal,linear,random}=SI,$=SI.small
const PI=Math.PI
const STYLES={}

/* ---------- The head as a map ----------
   Styles are drawn in the head's own axes from a centre just above the ears: x to the sitter's left, y up, z to the front,
   as a direction of length 1. `skin(d)` is the distance from that centre to the scalp in that direction, `over(d)` the same with the ears smoothed in,
   for hair that lies over them. Sizes in the styles are for a grown head; S scales them for children. */
const AZ=96,EL=56,E0=-1.35
const headOf=ctx=>SI.shared(ctx,'womanHead',()=>{const f=ctx.fig,H=f.head,S=f.height/2.185,a=f.near([.80,7.33,.5]).at,b=f.near([-.80,7.33,.5]).at,c=add(mul(add(a,b),.5),H.up,.09*S),R=H.right,U=H.up,F=H.front
 const W=AZ,h=EL+1,skin=new Float32Array(W*h),over=new Float32Array(W*h),ear=new Uint8Array(W*h),V=[0,0,0],B=ctx.bare
 // The kernel (skull) does the same as the lines below it.
 const K=!Object.hasOwn(B,'at')&&SI.kernel?.(),round=(n,az)=>{const o=new Float64Array(n*2);for(let i=0;i<n;i++){const a=az(i);o[i*2]=Math.sin(a);o[i*2+1]=Math.cos(a)}return o},up=(n,el)=>{const o=new Float64Array(n*2);for(let j=0;j<n;j++){const e=el(j);o[j*2]=Math.cos(e);o[j*2+1]=Math.sin(e)}return o}
 if(K){const lie=B.lend(),[a,ri,up1,F32,o,,m]=K.put([Float64Array,[...c,...R,...U,...F]],[Float64Array,round(W,i=>i/W*2*PI)],[Float64Array,up(h,j=>E0+(PI/2-E0)*j/EL)],[Float32Array,lie?0:B.F],[Float32Array,W*h],[Float32Array,W*h],[Uint8Array,B.seen||0]);K.skull(lie||F32.byteOffset,B.d[0],B.d[1],B.d[2],B.s,B.o[0],B.o[1],B.o[2],B.seen?m.byteOffset:0,m.length-1,a.byteOffset,S,W,h,ri.byteOffset,up1.byteOffset,o.byteOffset,o.byteOffset+W*h*4);skin.set(o);over.set(o);B.seen?.set(m)}else{
 for(let j=0;j<h;j++){const el=E0+(PI/2-E0)*j/EL,ce=Math.cos(el),se=Math.sin(el);for(let i=0;i<W;i++){const az=i/W*2*PI,x=Math.sin(az)*ce,z=Math.cos(az)*ce;for(let k=0;k<3;k++)V[k]=R[k]*x+U[k]*se+F[k]*z
  // from outside inwards to the skin
  let t=2.1*S;if(se<-.45)t=1.35*S;for(let n=0;n<40;n++){const d=B.at(c[0]+V[0]*t,c[1]+V[1]*t,c[2]+V[2]*t);if(d<.004){/* really the skin? then a little further in is inside */const u=t-.05;if(B.at(c[0]+V[0]*u,c[1]+V[1]*u,c[2]+V[2]*u)<.0)break;t-=.05;continue}t-=Math.max(.01,d*.9);if(t<.2)break}skin[j*W+i]=over[j*W+i]=t}}
 // One wrong answer here would become a spike of hair: a direction that stands far off its neighbours takes their middle value.
 {const o=skin.slice(),v=[];for(let j=0;j<h;j++)for(let i=0;i<W;i++){v.length=0;for(let a=-2;a<3;a++)for(let b=-3;b<4;b++){const jj=j+a;if(jj>=0&&jj<h)v.push(o[jj*W+(i+b+W)%W])}v.sort((p,q)=>p-q);const m=v[v.length>>1];if(Math.abs(o[j*W+i]-m)>.30*S)skin[j*W+i]=over[j*W+i]=m}}}
 // Ears: find the directions they take up, then bridge them for the bare skull.
 if(!SI.hairLoops?.ears(f,[...c,...R,...U,...F,S,E0],skin,over,W,EL,ear)){
 for(let i=0;i<f.rest.length;i+=3){const x=Math.abs(f.rest[i]),y=f.rest[i+1],z=f.rest[i+2];if(x<.70||y<6.80||y>7.38||z<.34||z>.72)continue;const v=[f.p[i]-c[0],f.p[i+1]-c[1],f.p[i+2]-c[2]],l=len(v),el=Math.asin(dot(v,U)/l),az=(Math.atan2(dot(v,R),dot(v,F))+2*PI)%(2*PI),I=Math.round(az/2/PI*W),J=Math.round((el-E0)/(PI/2-E0)*EL);for(let q=-1;q<2;q++)for(let w=-2;w<3;w++){const jj=J+q;if(jj>=0&&jj<=EL)ear[jj*W+(I+w+W)%W]=1}}
 for(let n=0;n<60;n++)for(let j=1;j<EL;j++)for(let i=0;i<W;i++){const q=j*W+i;if(ear[q])skin[q]=.25*(skin[j*W+(i+1)%W]+skin[j*W+(i+W-1)%W]+skin[q-W]+skin[q+W])}
 const blur=(m,times)=>{for(let n=0;n<times;n++){const o=m.slice();for(let j=1;j<EL;j++)for(let i=0;i<W;i++){const q=j*W+i;m[q]=.4*o[q]+.15*(o[j*W+(i+1)%W]+o[j*W+(i+W-1)%W]+o[q-W]+o[q+W])}}}
 blur(skin,2);
 // Over the ears: a taut cloth of hair, spread from the ear outwards.
 for(let n=0;n<10;n++){const o=over.slice();for(let j=1;j<EL;j++)for(let i=0;i<W;i++){const q=j*W+i,m=.25*(o[j*W+(i+1)%W]+o[j*W+(i+W-1)%W]+o[q-W]+o[q+W]);over[q]=Math.max(o[q],m)}}blur(over,3);for(let q=0;q<over.length;q++)over[q]+=.035*S*clamp((over[q]-skin[q])/.06)}
 const look=m=>(x,y,z)=>{let u=Math.atan2(x,z)/(2*PI)*W;if(u<0)u+=W;const v=clamp((Math.asin(clamp(y,-1,1))-E0)/(PI/2-E0)*EL,0,EL-.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,i0=i%W,i1=(i+1)%W;return(m[j*W+i0]*(1-a)+m[j*W+i1]*a)*(1-b)+(m[j*W+W+i0]*(1-a)+m[j*W+W+i1]*a)*b}
 const HD={c,R,U,F,S,skin:look(skin),over:look(over),down:[-R[1],-U[1],-F[1]]}
 HD.world=(x,y,z,r)=>[c[0]+(R[0]*x+U[0]*y+F[0]*z)*r,c[1]+(R[1]*x+U[1]*y+F[1]*z)*r,c[2]+(R[2]*x+U[2]*y+F[2]*z)*r]
 HD.local=p=>{const v=sub(p,c);return[dot(v,R),dot(v,U),dot(v,F)]}
 /* the same for the point that begins at i in a list */HD.localAt=(P,i)=>{const x=P[i]-c[0],y=P[i+1]-c[1],z=P[i+2]-c[2];return[x*R[0]+y*R[1]+z*R[2],x*U[0]+y*U[1]+z*U[2],x*F[0]+y*F[1]+z*F[2]]}
 // A point h dm off the scalp in direction (az, el in radians; az 0 the face, + to the sitter's left).
 HD.on=(az,el,h=0,over=false)=>{const x=Math.sin(az)*Math.cos(el),y=Math.sin(el),z=Math.cos(az)*Math.cos(el);return HD.world(x,y,z,(over?HD.over:HD.skin)(x,y,z)+h)}
 HD.dir=(x,y,z)=>unit([R[0]*x+U[0]*y+F[0]*z,R[1]*x+U[1]*y+F[1]*z,R[2]*x+U[2]*y+F[2]*z])
 // Uneven combing: a slow and a quick wobble of the comb, kept as a map because every hair asks for it at every step.
 const NW=192,NH=96,wt=new Float32Array((NW+1)*(NH+1)),n3=ctx.noise3;if(K&&n3.table){const[t,ri,up1,o]=K.put([Float32Array,n3.table],[Float64Array,round(NW+1,i=>(i/NW*2-1)*PI)],[Float64Array,up(NH+1,j=>(j/NH-.5)*PI)],[Float32Array,wt.length]);K.wobble(t.byteOffset,255,NW,NH,ri.byteOffset,up1.byteOffset,o.byteOffset);wt.set(o)}else for(let j=0;j<=NH;j++){const el=(j/NH-.5)*PI,ce=Math.cos(el),y=Math.sin(el);for(let i=0;i<=NW;i++){const az=(i/NW*2-1)*PI,x=Math.sin(az)*ce,z=Math.cos(az)*ce;wt[j*(NW+1)+i]=(n3(x*4.5+11,y*4.5+5,z*4.5+7)-.5)+(n3(x*13+3,y*13+9,z*13+1)-.5)*.35}}
 HD.wobble=(x,y,z)=>{const u=(Math.atan2(x,z)/PI+1)*.5*(NW-.001),v=(Math.asin(y<-1?-1:y>1?1:y)/PI+.5)*(NH-.001),i=u|0,j=v|0,a=u-i,b=v-j,q=j*(NW+1)+i;return(wt[q]*(1-a)+wt[q+1]*a)*(1-b)+(wt[q+NW+1]*(1-a)+wt[q+NW+2]*a)*b}
 HD.maps=[skin,over,wt];
 /* So low over the forehead a hair may lie that is combed aside: lower it would hang in the face. In the middle that is some 25 mm below the hairline of this head, as a height in these axes. */
 const low=HD.local(f.near([0,7.64,1.5]).at);HD.brow=Math.min(.30,low[1]/len(low));return HD})

/* ---------- Where a woman's hair grows ----------
   The edge of the hair on the standard head, as height by angle around a post through the ears (0 the face, 180 the nape).
   high 0..1 raises the forehead, temples 0..1 hollows the temples, nape dm lifts the edge at the neck: in hair that is all combed up the short hairs of the neck do not show. */
const EDGE=[[0,7.90],[9,7.905],[17,7.887],[26,7.836],[34,7.749],[40.5,7.65],[45.5,7.546],[49.5,7.448],[54,7.355],[58,7.29],[62,7.27],[67,7.21],[71,7.19],[75,7.21],[78,7.26],[81,7.33],[85,7.355],[92,7.36],[100,7.32],[106,7.20],[112,7.02],[119,6.86],[130,6.73],[145,6.64],[162,6.62],[180,6.58]]
const edgeOf=(ctx,o={})=>{
 const h=o.own||ctx.spec?.hair
 if(SI.freeRoots(h))return SI.rootLine(h,edgeOf(ctx,{...o,own:{...h,roots_l_mm:null,roots_r_mm:null}}),ctx.noise)
 if(Array.isArray(h?.temple_mm))return SI.templeLine(h,edgeOf(ctx,{...o,own:{...h,temple_mm:null}}))
 const own=SI.ownEdge?.(o.own||ctx.spec?.hair);if(own){const at=edgeOf(ctx,{...o,own:{}});return(x,y,z)=>at(x,y-own(x,z),z)}const n2=ctx.noise,k=.0131,wob=o.wobble??1,line=EDGE.map(([a,y])=>[a*k,y+(o.high||0)*.34*smooth(48,20,a)+(o.temples||0)*.26*smooth(12,28,a)*smooth(52,38,a)+(o.nape||0)*smooth(110,132,a)]),NL=line.length,LA=Float64Array.from(line,l=>l[0]),LY=Float64Array.from(line,l=>l[1])
 const at=(x,y,z)=>{z-=.5;const ax=Math.abs(x);if(ax>.68&&y<7.35&&y>6.8&&z>-.15&&z<.22&&ax>.70+.02*(7.4-y))return-9;const a=Math.atan2(ax,z)*57.2958*k;let e=9,m=1e9,i=0;while(i<NL-2&&a>LA[i+1])i++;/* from the piece above or below it outwards, as long as a piece can still be nearer */for(let up=1;up>=-1;up-=2)for(let j=up>0?i:i-1;j>=0&&j<NL-1;j+=up){const p=LA[j],q=LY[j],dx=LA[j+1]-p,dy=LY[j+1]-q;if(a>=p&&a<=p+dx)e=q+dy*(a-p)/dx;else{const g=a<p?p-a:a-p-dx;if(g*g>=m)break}let t=((a-p)*dx+(y-q)*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;const w1=p+dx*t-a,w2=q+dy*t-y,w=w1*w1+w2*w2;if(w<m)m=w}
  return(y>=e?1:-1)*Math.sqrt(m)+wob*((n2(x*6+40,(y+z)*6)-.5)*.045+(n2(x*17+9,(y-z)*17)-.5)*.018)};at.rim={a:LA,y:LY,n:n2,wob};return at}
function hairline(ctx,o={}){const R=ctx.fig.rest,N=R.length/3,D=new Float32Array(N).fill(-9),at=edgeOf(ctx,o);if(!at.rim||!SI.hairLoops?.line(R,D,at.rim))for(let i=0;i<N;i++)if(R[i*3+1]>=6.35)D[i]=at(R[i*3],R[i*3+1],R[i*3+2]);return D}
/* The skin takes a little of the hair's colour along its edge, so that hair grows out of a forehead and is not set on it. */
function tintEdge(ctx,h,o){const m=ctx.skin;if(!m||!m.rest)return;const n=m.p.length/3,c=m.c||(m.c=new Float32Array(n*3).fill(1)),b=linear(h.col||'#5b4632'),g=linear(h.greyCol||'#bdb8ae'),s=m.mat.col||[.7,.45,.35],gr=clamp(h.grey||0),want=[0,1,2].map(i=>clamp(mix(b[i],g[i]*.8,gr)*[1.7,1.55,1.5][i]/s[i],.05,1)),at=edgeOf(ctx,o)
 // The skin mesh includes split faces, so sample its own vertices.
 // The skin between the first roots lies in the shade of the hair: it
 // deepens evenly into the combed mass, with no band of its own.
 if(!ctx.covers.length&&h.fine_mm!==0&&/^(w-(ponytail|bun)|now-(messy-bun|bun|ponytail|claw-clip|flow|long|layers|bob|lob|curtain|shag))$/.test(h.style)){
  for(let i=0;i<n;i++){
   const y=m.rest[i*3+1],z=m.rest[i*3+2]
   if(y<6.9||z<.25)continue
   const d=at(m.rest[i*3],y,z)
   if(d<-.085)continue
   // A soft shade of fine roots begins a little outside the comb.
   const k=.30*smooth(-.065,.03,d)+.42*smooth(.0,.10,d)
   for(let q=0;q<3;q++)c[i*3+q]*=mix(1,want[q],k)
  }
  return
 }
 if(at.rim&&SI.hairLoops?.tint(m.rest,c,n,at.rim,want))return;for(let i=0;i<n;i++){const y=m.rest[i*3+1],z=m.rest[i*3+2];if(y<6.9||z<.25)continue;const d=at(m.rest[i*3],y,z),k=.62*smooth(-.085,.05,d);if(k>0)for(let q=0;q<3;q++)c[i*3+q]*=mix(1,want[q],k)}}
/* Roots spread evenly over the scalp. weight(rest, dist inside the hairline) -> how many. */
const trisOf=ctx=>{if(ctx.womanTris)return ctx.womanTris;const f=ctx.fig,D=ctx.womanLine,idx=f.idx,near=SI.hairLoops?.near(f,D);if(near)return ctx.womanTris=near;const t=[];for(let i=0;i<idx.length;i+=3)if(D[idx[i]]>-.12||D[idx[i+1]]>-.12||D[idx[i+2]]>-.12)t.push(i);return ctx.womanTris=t}
function rootsOf(ctx,HD,weight,r){const f=ctx.fig,D=ctx.womanLine,idx=f.idx,R=f.rest,p=f.p,area=[],tri=[];let sum=0;
 for(const i of trisOf(ctx)){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,d=(D[a/3]+D[b/3]+D[c/3])/3;if(d<-8)continue;const w=weight([(R[a]+R[b]+R[c])/3,(R[a+1]+R[b+1]+R[c+1])/3,(R[a+2]+R[b+2]+R[c+2])/3],d);if(w<=0)continue;const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];sum+=w*Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);area.push(sum);tri.push(i)}
 return()=>{const s=r()*sum;let lo=0,hi=area.length-1;while(lo<hi){const q=(lo+hi)>>1;if(area[q]<s)lo=q+1;else hi=q}const i=tri[lo],a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;let u=r(),v=r();if(u+v>1){u=1-u;v=1-v}const w=1-u-v,at=[p[a]*w+p[b]*u+p[c]*v,p[a+1]*w+p[b+1]*u+p[c+1]*v,p[a+2]*w+p[b+2]*u+p[c+2]*v],l=HD.local(at),L=len(l);return{at,x:l[0]/L,y:l[1]/L,z:l[2]/L,r0:L,edge:D[a/3]*w+D[b/3]*u+D[c/3]*v,rest:[R[a]*w+R[b]*u+R[c]*v,R[a+1]*w+R[b+1]*u+R[c+1]*v,R[a+2]*w+R[b+2]*u+R[c+2]*v]}}}

/* ---------- Combing ----------
   One hair starts at its root and follows `field`, the way of the comb, over the head; `height` is how thick the hair lies there.
   o: count, K, len(q) dm, field(x,y,z,q,V,s) writes the comb direction into V, height(x,y,z,q,s) dm, rise dm (how soon hair reaches its height),
      stop(x,y,z,q,s) true ends the hair (gone into the knot), release(x,y,z,q,s) true lets it hang from here on, fall(p,q,s,V) world direction while hanging,
      ears true: lies over the ears, wander 0..1 uneven combing, shift(x,y,z,q,s,V) small coherent waves: V = [sideways, outward] dm,
      clump, clumps, width, weight(rest,edge), layer(r) 0 (skin) .. 1 (outside), tint, frizz */
const V=[0,0,0]
function march(ctx,HD,o,q,out,at){const K=o.K,S=HD.S,L=o.len(q),st=L/(K-1),R=o.ears?HD.over:HD.skin,B=ctx.solid,{c,R:X,U:Y,F:Z}=HD,cov=ctx.covers.length>0,amp=(o.wander??.3)*1.6,rise=(o.rise??.12)*S;let x=q.x,y=q.y,z=q.z,r=q.r0,s=0,free=false,done=false,dx=0,dy=0,dz=0,px=q.at[0],py=q.at[1],pz=q.at[2],w=at
 q.cut=q.bad=false;out[w]=px;out[w+1]=py;out[w+2]=pz;w+=3
 for(let k=1;k<K;k++,w+=3){s+=st
  if(!done&&!free){if(o.release&&o.release(x,y,z,q,s)){free=true;const i=w-6;if(k>1){dx=px-out[i];dy=py-out[i+1];dz=pz-out[i+2];const l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l}else{dy=-1}{/* keep the way it was combed, but not away from the head */const hx=px-c[0],hz=pz-c[2],h1=Math.hypot(hx,hz)||1,o1=(dx*hx+dz*hz)/h1-.10;if(o1>0){dx-=hx/h1*o1;dz-=hz/h1*o1;const l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l}}q.d0=B.at(px,py,pz);q.s0=s}
   else if(o.stop&&o.stop(x,y,z,q,s))done=true}
  if(q.roll!==undefined&&!free&&!done&&s>q.roll){/* rolled ends: the last part of the hair winds round a circle, under (or out) */if(!q.ce){const i=w-6,vx=px-out[i],vy=py-out[i+1],vz=pz-out[i+2],l=Math.hypot(vx,vy,vz)||1,n=unit([px-c[0],py-c[1],pz-c[2]]);q.ce=[px,py,pz,vx/l,vy/l,vz/l,n[0],n[1],n[2],s-st]}const e=q.ce,R0=o.curlEnd.r*S*(.8+.4*q.r)*(1-.25*(q.u<.5?1:0)),a=(s-e[9])/R0;if(a>(o.curlEnd.turn??4.4))done=true;else{const g=o.curlEnd.out?1:-1,k1=R0*Math.sin(a),k2=g*R0*(1-Math.cos(a)),k3=(q.side||1)*(o.curlEnd.slant??.06)*a*S*.3;px=e[0]+e[3]*k1+e[6]*k2;py=e[1]+e[4]*k1+e[7]*k2;pz=e[2]+e[5]*k1+e[8]*k2;const hx=e[4]*e[8]-e[5]*e[7],hy=e[5]*e[6]-e[3]*e[8],hz=e[3]*e[7]-e[4]*e[6];px+=hx*k3;py+=hy*k3;pz+=hz*k3;if(cov&&ctx.covered([px,py,pz])>0){done=true;q.cut=true}}out[w]=px;out[w+1]=py;out[w+2]=pz;continue}
  if(done){out[w]=px;out[w+1]=py;out[w+2]=pz;continue}
  if(!free){V[0]=V[1]=V[2]=0;o.field(x,y,z,q,V,s);let vx=V[0],vy=V[1],vz=V[2],d=vx*x+vy*y+vz*z;vx-=x*d;vy-=y*d;vz-=z*d;let l=Math.hypot(vx,vy,vz)||1;vx/=l;vy/=l;vz/=l
   if(amp){const a=HD.wobble(x,y,z)*amp,ca=Math.cos(a),sa=Math.sin(a),ux=y*vz-z*vy,uy=z*vx-x*vz,uz=x*vy-y*vx;vx=vx*ca+ux*sa;vy=vy*ca+uy*sa;vz=vz*ca+uz*sa}
   /* what is combed aside runs along above the forehead and not down over it */if(!o.face&&vy<0&&z>.70&&x*vx>-.25&&Math.abs(vx)>.30&&Math.abs(x)<.60){const t=smooth(HD.brow+.18,HD.brow+.04,y);if(t>0){vy*=1-t;const e=vx*x+vy*y+vz*z;vx-=x*e;vy-=y*e;vz-=z*e;l=Math.hypot(vx,vy,vz)||1;vx/=l;vy/=l;vz/=l}}
   if(!o.face&&z>.79&&y<HD.brow&&Math.abs(x)<.55)q.bad=true;
   const k1=st/r;let nx=x+vx*k1,ny=y+vy*k1,nz=z+vz*k1;l=Math.hypot(nx,ny,nz);x=nx/l;y=ny/l;z=nz/l
   let h=o.height(x,y,z,q,s)*S*(.12+.88*q.u)*(1-Math.exp(-s/rise))+.006,sx=0
   if(o.shift){V[0]=V[1]=0;o.shift(x,y,z,q,s,V);h+=V[1]*S;sx=V[0]*S}
   const R1=R(x,y,z),t=smooth(0,.10*S,s);r=mix(q.r0+.004,R1,t)+h
   let ax=x*r,ay=y*r,az=z*r;if(sx){ax+=(y*vz-z*vy)*sx;ay+=(z*vx-x*vz)*sx;az+=(x*vy-y*vx)*sx}
   px=c[0]+X[0]*ax+Y[0]*ay+Z[0]*az;py=c[1]+X[1]*ax+Y[1]*ay+Z[1]*az;pz=c[2]+X[2]*ax+Y[2]*ay+Z[2]*az
   if(cov){const p=[px,py,pz];let g=ctx.covered(p);const b=R1+.02;if(g<.03&&r>b){const p2=HD.world(x,y,z,b);if(ctx.covered(p2)>.0){/* pressed flat by the cap */ px=p2[0];py=p2[1];pz=p2[2];g=ctx.covered(p2);r=b}}if(g>.16){done=true;q.cut=true}}
  }else{let aside=0,sd=1;if(!o.face){/* nor hanging before the chin and throat */const ux=px-c[0],uy=py-c[1],uz=pz-c[2],lx=(ux*X[0]+uy*X[1]+uz*X[2])/S,lz=(ux*Z[0]+uy*Z[1]+uz*Z[2])/S,ly=(ux*Y[0]+uy*Y[1]+uz*Y[2])/S;if(Math.abs(lx)<.36&&lz>.30&&ly>-2)q.bad=true;/* a head turned on its shoulders: what falls forward keeps beside the face */sd=lx>0?1:-1;aside=smooth(.74,.44,Math.abs(lx))*smooth(-.05,.32,lz)*smooth(-.10,-.45,ly)*1.7}V[0]=0;V[1]=-1;V[2]=0;let sf=o.stiff??.6;sf=mix(.90,sf,smooth(0,.6*S,s-q.s0));const T=o.tips;if(T){const rx=px-c[0],ry=py-c[1],rz=pz-c[2],ly=rx*Y[0]+ry*Y[1]+rz*Y[2];if(q.e0===undefined&&ly<(o.floor?o.floor(q):-1)*S)q.e0=s}
   if(q.e0!==undefined){/* the ends: wound round a circle of T.r dm, inwards or (T.out) outwards */const a=(s-q.e0)/(T.r*S*(.75+.5*q.r));if(a>(T.turn??2)){done=true;out[w]=px;out[w+1]=py;out[w+2]=pz;continue}let ix=c[0]-Z[0]*.25*S-px,iz=c[2]-Z[2]*.25*S-pz;const l=(Math.hypot(ix,iz)||1)*(T.out?-1:1);V[0]=ix/l*Math.sin(a);V[1]=-Math.cos(a);V[2]=iz/l*Math.sin(a);sf=.15}else if(o.fall)o.fall([px,py,pz],q,s,V);if(aside>0)for(let k=0;k<3;k++)V[k]+=(X[k]*sd-Z[k]*.7)*aside;dx=dx*sf+V[0]*(1-sf);dy=dy*sf+V[1]*(1-sf);dz=dz*sf+V[2]*(1-sf);let l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l
   const ox=px,oy=py,oz=pz;px+=dx*st;py+=dy*st;pz+=dz*st;const n1=(o.gap??.015)+(o.pile??.10)*S*q.u,need=mix(Math.min(n1,Math.max(.012,q.d0)),n1,smooth(.1*S,1.1*S,s-q.s0));let g,rn=null;if(o.ears){/* beside the head the hair bridges the ear softly */const ux=px-c[0],uy=py-c[1],uz=pz-c[2],ur=Math.hypot(ux,uy,uz),ly=(ux*Y[0]+uy*Y[1]+uz*Y[2])/ur;if(ly>-.60){const lx=(ux*X[0]+uy*X[1]+uz*X[2])/ur,lz=(ux*Z[0]+uy*Z[1]+uz*Z[2])/ur;g=ur-HD.over(lx,ly,lz);rn=[ux/ur,uy/ur,uz/ur]}}if(!rn)g=B.at(px,py,pz);if(!rn&&g<-.18*S)/* deep inside a garment: its cloth faces the wrong way, trust the figure */g=ctx.bare.at(px,py,pz);if(g<need){/* resting on something: slide along it the way the hair wants to go */if(q.e0!==undefined&&!rn){done=true;out[w]=ox;out[w+1]=oy;out[w+2]=oz;px=ox;py=oy;pz=oz;continue}const n=rn||B.out(px,py,pz);let k1=V[0]*n[0]+V[1]*n[1]+V[2]*n[2],tx=V[0]-n[0]*k1,ty=V[1]-n[1]*k1,tz=V[2]-n[2]*k1;const k2=dx*n[0]+dy*n[1]+dz*n[2];tx=tx*.6+(dx-n[0]*k2);ty=ty*.6+(dy-n[1]*k2);tz=tz*.6+(dz-n[2]*k2);l=Math.hypot(tx,ty,tz);if(l>.05){dx=tx/l;dy=ty/l;dz=tz/l;px=ox+dx*st;py=oy+dy*st;pz=oz+dz*st;if(!rn)g=B.at(px,py,pz)}if(g<need){px+=n[0]*(need-g);py+=n[1]*(need-g);pz+=n[2]*(need-g)}}
   if(cov&&ctx.covered([px,py,pz])>.02){done=true;q.cut=true}}
  out[w]=px;out[w+1]=py;out[w+2]=pz}
 if(free){/* hanging hair bends softly over neck and shoulder: take the corners out */const k0=Math.max(1,Math.floor(q.s0/st)-1),k9=q.e0===undefined?K-1:Math.min(K-1,Math.floor(q.e0/st));for(let n=0;n<3;n++){let a=out[at+k0*3-3],b=out[at+k0*3-2],c1=out[at+k0*3-1];for(let i=at+k0*3;i<at+k9*3;i+=3){const x0=out[i],y0=out[i+1],z0=out[i+2];out[i]=.5*x0+.25*(a+out[i+3]);out[i+1]=.5*y0+.25*(b+out[i+4]);out[i+2]=.5*z0+.25*(c1+out[i+5]);a=x0;b=y0;c1=z0}}}
 return s}
/* How strands lie in the mass, for SI.ink (shade-hair.js), which lays the colour on. */
const INK=SI.ink
/* Hair stands no thinner beside a parting than elsewhere, but there every root is seen: half of the roots near by move up to the line. */
function atParting(HD,part,q,r){const e=part.side(q.x,q.z),a=Math.abs(e);if(a>.20||r()>.62*smooth(.05,.40,q.edge)/* not at the hairline: there nothing falls over the place they leave */)return;const want=(e<0?-1:1)*(.002+.075*r()**1.5),dx=want-e,x=q.x+dx,y2=1-x*x-q.z*q.z;if(y2<.05)return;const y=Math.sqrt(y2)*(q.y<0?-1:1),r0=HD.skin(x,y,q.z);q.x=x;q.y=y;q.r0=r0;q.at=HD.world(x,y,q.z,r0);q.rest=[q.rest[0]+dx,q.rest[1],q.rest[2]];q.line=1}
const comb=(ctx,h,o)=>INK.done(SI.again(()=>combed(ctx,o)),h,{shine:.14,skin:o.skin?(ctx.skinLin||(ctx.skinLin=linear(ctx.spec.skin?.col||'#d8a98e'))):null})
/* How many hairs a place bears where the style says nothing of it: more close to the edge and beside the parting. */
const scalpful=o=>$('weight.scalpful',{o},(p,e)=>smooth(-.045,.085,e)*(1+2.1*smooth(.26,.04,e))*(p[2]>.55?mix(.35,1,smooth(7.22,7.40,p[1])):1)*(o.part?1+2.6*Math.exp(-((o.part.side(p[0]*1.05,(p[2]-.43)/.95)/.07)**2))*smooth(7.5,7.9,p[1]):1)*(o.dense?o.dense(p):1))
function combed(ctx,o){const HD=headOf(ctx),r=ctx.rnd('women:'+o.name),weight=o.weight||scalpful(o),K=o.K=o.K||16,kids=o.kids??(o.pale?2:3),n0=o.count,n=Math.round(n0*1.12/kids),pinch=o.pinch??(o.pale?0:o.floor?.12:.30),wild=o.pale?0:Math.round(n*(o.stray??clamp(.009+.026*(o.wander??.3)+.03*(o.frizz||0),.009,.055))),width=o.width||.0028,pocket=!!o.stop,life0=o.life??clamp(.30+1.25*(o.wander??.3),0,1),big=o.pale?0:o.gather2??(o.floor?.22:.32),clumps=o.clumps||Math.round(n0/45),hang=!!(ctx.covers.length&&o.release&&!o.pale&&!o.trimmed)
 // What comes after the hairs lie where they lie: the big locks, what a hat does to them, the hairs that go their own way.
 const after=(P,I,m,falls)=>{const hatted=!!ctx.covers.length,masses=o.pale||o.set||o.masses===0?[]:SI.masses(P,I,K,m,{r,c:HD.c,size:HD.S,knot:pocket,...(pocket?{count:12,pocket:.8}:{}),body:hatted?.02:pocket?.055:.075,turn:hatted||o.curl?.015:.065,draw:o.floor?.22:.30,loose:hatted?0:3,...o.masses})
  if(falls)SI.fromUnderHat(ctx,P,I,K,m,r,HD.c,HD.F,HD.S,falls);if(wild)m=SI.strays(P,I,K,m,wild,r,HD.c,{size:HD.S,lift:.095});return[masses,m]},
  done=(P,I,m,masses)=>{const fan=o.fan??mix(.013,.009,clamp((o.width||.0028)/.004-.5));return{P:P.subarray(0,m*K*4),K,masses,ink:I.subarray(0,m*INK.size),mat:{kind:'hair',id:3,hair:{kids,fan:o.pale?[.012,.02,.03,.35]:[fan*1.25,fan*1.1,fan*.9,.12],thin:o.pale?.8:.60,deep:.7,fly:o.pale?.2:.02+.05*(o.wander??.3),wander:.004+.010*(o.frizz||0),swell:o.pale?0:width*1.5}}}}
 // The same in WebAssembly (hair.c, w_comb), where it can be had and every small function of the style has a name.
 {const q=SI.hairLoops?.women(ctx,o,{HD,r,K,n,wild,weight,pinch,width,knotted:pocket,life:life0,big,clumps,hang,after});if(q)return done(...q)}
 const root=rootsOf(ctx,HD,weight,r),P=new Float32Array((n+wild)*K*4),I=INK.book(n+wild),tmp=new Float32Array(K*3),layer=o.layer||(()=>Math.sqrt(r()))
 const lead=[],cl=o.clump??.35;if(cl>0){const m=o.clumps||Math.round(n0/45);for(let i=0;i<m;i++){const q=root();q.u=.55+.45*r();q.r=r();o.setup?.(q,r);const t=new Float32Array(K*3);march(ctx,HD,o,q,t,0);if(!q.bad)lead.push({q,t,nr:lead.length,tone:normal(r)*.6,a:r()*6.28})}
  // Locks of a second size: every leader leans a little towards one of a few big ones, most at the ends.
  if(big&&lead.length>24){const few=lead.slice(0,Math.round(lead.length/7)).map(l=>({l,t:l.t.slice()}));for(const l of lead){let bd=.12,b=null;for(const f of few){if(f.l===l||(l.q.side!==undefined?f.l.q.side!==l.q.side:f.l.q.x*l.q.x<0))continue;const e=(f.l.q.x-l.q.x)**2+(f.l.q.y-l.q.y)**2+(f.l.q.z-l.q.z)**2;if(e<bd){bd=e;b=f}}if(!b)continue;l.big=b.l;l.tone=l.tone*.7+b.l.tone*.6;for(let k=1;k<K;k++){const c=big*smooth(.15,1,k/(K-1));for(let d=0;d<3;d++)l.t[k*3+d]+=(b.t[k*3+d]-l.t[k*3+d])*c}}}}
 /* Every big lock is a small round body with a level of its own: its middle lies higher than the seams beside it, and it swings a little across its neighbours; where hair hangs some spring loose.
    So the head gets masses of light and shade and an outline that is not a cap. life 0..2: how much (by itself more in hair that is loosely combed). */
 const life=o.pale||!lead.length||cl<=0?0:life0*HD.S*(ctx.covers.length?.45:1),half=.5*Math.sqrt(7.5/Math.max(8,lead.length/7)),knotted=pocket,springs=knotted?0:.10
 // The nearest leader on the same side of the parting. Only the few that can be nearest are looked at: they are listed once for every little box of space.
 const box=new Map(),EDGE_=.12,nearby=q=>{if(!lead.length)return lead;const a=Math.floor(q.x/EDGE_),b=Math.floor(q.y/EDGE_),c=Math.floor(q.z/EDGE_),sided=q.side!==undefined,cls=sided?q.side:q.x>=0?1:-1,key=((a+16)*32+b+16)*64+(c+16)*2+(cls>0?1:0);let list=box.get(key);if(list)return list
  const x=(a+.5)*EDGE_,y=(b+.5)*EDGE_,z=(c+.5)*EDGE_,own=l=>sided?l.q.side===cls:(l.q.x>=0?1:-1)===cls,d=lead.map(l=>Math.hypot(l.q.x-x,l.q.y-y,l.q.z-z));let near=1e9;lead.forEach((l,i)=>{if(own(l)&&d[i]<near)near=d[i]});list=lead.filter((l,i)=>d[i]<=near+EDGE_*1.75&&(!sided||own(l)));box.set(key,list);return list}
 let m=0;const wd=width,falls=hang?new Float32Array(n):null
 for(let i=0;i<n;i++){const q=root();if(ctx.covers.length&&ctx.covered(add(q.at,sub(q.at,HD.c),.03))>.16)continue;if(o.part&&!o.pale&&o.part.zone(q.y,q.z)>.5)atParting(HD,o.part,q,r);q.u=layer(q);q.r=r();o.setup?.(q,r);if(o.skip?.(q))continue;march(ctx,HD,o,q,tmp,0);if(q.bad)continue;/* no stray hair across the face */let L0=null,bd=1e9;for(const l of nearby(q)){const a=l.q.x-q.x,b=l.q.y-q.y,c=l.q.z-q.z,e=a*a+b*b+c*c;if(e<bd&&(q.side===undefined?l.q.x*q.x>-.002:l.q.side===q.side)){bd=e;L0=l}}
  const own=r()*6.28,fa=normal(r)*(o.frizz||0),fb=normal(r)*(o.frizz||0),soft=o.pale?1:mix(.42,1,smooth(-.01,.10,q.edge))*(o.part&&q.side?mix(.8,1,smooth(0,.05,Math.abs(o.part.side(q.x,q.z)))):1),w=wd*(.72+.56*r())*soft,tip=o.taper??.5,O=m*K*4,wv=o.wave,cu=o.curl,Lq=o.len(q)
  // Cut to length: at `floor` (height in the head's axes) where the style has an even edge, otherwise a little uneven.
  let trim=1-(o.ragged||0)*r();if(o.floor&&!o.tips){const fl=o.floor(q)*HD.S,U=HD.U,c=HD.c;for(let k=1;k<K;k++){const y1=(tmp[k*3]-c[0])*U[0]+(tmp[k*3+1]-c[1])*U[1]+(tmp[k*3+2]-c[2])*U[2];if(y1<fl){const j=k*3-3,y0=(tmp[j]-c[0])*U[0]+(tmp[j+1]-c[1])*U[1]+(tmp[j+2]-c[2])*U[2];trim=Math.min(trim,(k-1+clamp((y0-fl)/((y0-y1)||1)))/(K-1));break}}}
  const B0=life&&L0?L0.big||L0:null,lev=B0?B0.a/6.2832:0,gap=B0?Math.min(1.5,Math.hypot(B0.q.x-q.x,B0.q.y-q.y,B0.q.z-q.z)/half):0,rise1=B0&&!q.cut?life*clamp(Lq/HD.S/.6)*(knotted?.6:1)*(.085*lev+.05*(1-.8*gap*gap)):0,swing=B0&&!q.cut?life*clamp(Lq/HD.S/.6)*((lev*7.31)%1-.5)*.17:0,spring=B0&&(lev*13.7)%1<springs?life*.16:0
  for(let k=0;k<K;k++){const t=k/(K-1),kk=t*trim*(K-1),a=Math.min(K-2,kk|0),f=kk-a,i0=a*3;let x=tmp[i0]+(tmp[i0+3]-tmp[i0])*f,y=tmp[i0+1]+(tmp[i0+4]-tmp[i0+1])*f,z=tmp[i0+2]+(tmp[i0+5]-tmp[i0+2])*f
   if(L0){const c=(cl*smooth(.02,.6,t)+(1-cl)*pinch*smooth(.45,1,t))*(q.cut?0:1);if(c){const k2=kk,a2=Math.min(K-2,k2|0),f2=k2-a2,i2=a2*3;x+=(L0.t[i2]+(L0.t[i2+3]-L0.t[i2])*f2-x)*c;y+=(L0.t[i2+1]+(L0.t[i2+4]-L0.t[i2+1])*f2-y)*c;z+=(L0.t[i2+2]+(L0.t[i2+5]-L0.t[i2+2])*f2-z)*c}}
   if(rise1&&a){const j=i0,tx=tmp[j+3]-tmp[j],ty=tmp[j+4]-tmp[j+1],tz=tmp[j+5]-tmp[j+2],c=HD.c,ox=x-c[0],oy=(y-c[1])*(q.s0?.3:1),oz=z-c[2],ol=Math.hypot(ox,oy,oz)||1,tl=Math.hypot(tx,ty,tz);if(tl>1e-5){const e=knotted?Math.sin(PI*Math.min(1,t))**.8:smooth(.04,.40,t),up=(rise1*e+spring*smooth(.55,1,t)**1.5)/ol,sw=swing*(knotted?e*.6:t**1.5*(spring?2.2:1))/tl/ol;x+=ox*up+(ty*oz-tz*oy)*sw;y+=oy*up+(tz*ox-tx*oz)*sw;z+=oz*up+(tx*oy-ty*ox)*sw}}
   if((wv||cu||o.set)&&a){const j=i0,tx=tmp[j+3]-tmp[j],ty=tmp[j+4]-tmp[j+1],tz=tmp[j+5]-tmp[j+2],l=Math.hypot(tx,ty,tz);if(l>1e-5){const c=HD.c,ox=x-c[0],oy=(y-c[1])*.25,oz=z-c[2],ol=Math.hypot(ox,oy,oz)||1;let ax=(ty*oz-tz*oy)/l/ol,ay=(tz*ox-tx*oz)/l/ol,az=(tx*oy-ty*ox)/l/ol;const al=Math.hypot(ax,ay,az)||1;ax/=al;ay/=al;az/=al;const bx=(ay*tz-az*ty)/l,by=(az*tx-ax*tz)/l,bz=(ax*ty-ay*tx)/l,arc=t*trim*Lq;
     if(o.set){V[0]=V[1]=0;const ux=(x-c[0])/HD.S,uy=(y-c[1])/HD.S,uz=(z-c[2])/HD.S,{R:X,U:Y,F:Z}=HD;o.set(ux*X[0]+uy*X[1]+uz*X[2],ux*Y[0]+uy*Y[1]+uz*Y[2],ux*Z[0]+uy*Z[1]+uz*Z[2],arc,V);const p1=V[0]*HD.S,p2=V[1]*HD.S,no=Math.hypot(ox,z-c[2],y-c[1])||1;x+=ax*p1+ox/no*p2;y+=ay*p1+(y-c[1])/no*p2;z+=az*p1+oz/no*p2}
     if(wv){const s=(o.waveAt?o.waveAt(x,y,z,arc,q):arc/(o.waveSize||.45)+(L0?L0.a*.16*(o.waveMix??1):0))*6.2832,g=wv*smooth(.05,.35,arc);const p1=Math.sin(s)*g,p2=Math.cos(s)*g*.35;x+=ax*p1+bx*p2;y+=ay*p1+by*p2;z+=az*p1+bz*p2}
     if(cu){const s=arc/(o.curlSize||.3)*6.2832*(L0&&L0.a>3.14?1:-1)+(L0?L0.a:0)+own*(o.curlMix??.10),g=cu*smooth(.08,.4,arc),p1=Math.cos(s)*g,p2=Math.sin(s)*g;x+=ax*p1+bx*p2;y+=ay*p1+by*p2;z+=az*p1+bz*p2}}}
   if(o.frizz){const e=t*(.35+.65*t);x+=(fa*.05+Math.sin(t*8+own)*.010*fb)*e;y+=(fb*.05+Math.cos(t*7+own)*.010*fa)*e;z+=(fa*.03-fb*.03)*e}
   const j=O+k*4;P[j]=x;P[j+1]=y;P[j+2]=z;P[j+3]=w*(k===0?(q.line?.8:.35):k===1?(q.line?1:.75):1)*(1-tip*smooth(.6,1,t))}
  INK.note(I,m,normal(r),normal(r),L0?L0.tone+(B0?life*(.9*(lev-.5)-.9*smooth(.45,1.2,gap)):0):0,o.pale?.95:q.u+.4*(1-soft),Lq*trim,INK.across(q.x,q.y,q.z),smooth(.35,.6,Math.abs(q.x))*smooth(0,.3,q.z),o.skin?.06+.34*smooth(.02,-.08,q.edge):0);if(falls)falls[m]=q.s0===undefined?-1:q.s0/Lq/trim*(K-1);m++}
 const[masses,all]=after(P,I,m,falls);return done(P,I,all,masses)}

/* The shade under the hair: a dark skin of hair colour just above the scalp, so that no skin glints through where hair is thick. It dives under the skin at the hairline and at the parting. */
function under(ctx,h,o){const HD=headOf(ctx),f=ctx.fig,D=ctx.womanLine,tris=trisOf(ctx),laid=SI.hairLoops?.under(ctx,HD,o,tris),map=new Map((laid?.[3]||[]).map((v,i)=>[v,i])),inside=(laid?.[3]||[]).map(v=>D[v])/* how far within the hairline each point lies: for a lens (photo.js), which sees the edge */,p=laid?.[0]||[],uv=laid?.[1]||[],idx=laid?.[2]||[],b=linear(h.col||'#5b4632'),g=linear(h.greyCol||'#bdb8ae'),k=clamp((h.grey||0))*(1-.9*clamp(h.greyAt||0))/* white at the temples only: the crown is dark below too */,col=b.map((v,i)=>Math.max(.002,mix(v,g[i],k)*.72))
 if(!laid)for(const i of tris){const T=[f.idx[i],f.idx[i+1],f.idx[i+2]];if(T.some(v=>D[v]<.0))continue;for(const v of T){let m=map.get(v);if(m===undefined){m=p.length/3;map.set(v,m);inside.push(D[v]);const at=[f.p[v*3],f.p[v*3+1],f.p[v*3+2]],l=HD.local(at),L=len(l),x=l[0]/L,y=l[1]/L,z=l[2]/L,q={x,y,z,u:1,edge:D[v]};let H=o.height(x,y,z,q,9)*HD.S;let off=mix(-.03,(H<.12?H*.5:Math.max(H*.72-.026,H-.10))*(o.cap??1),smooth(.045,.15,D[v])*(1-Math.exp(-D[v]/((o.rise??.12)*HD.S*1.25))));if(o.partAt){const e=o.partAt(x,y,z);off=o.part?mix(mix(-.03,.011,smooth(.012,.05,D[v])),off,smooth(-.01,.06,e)):mix(-.03,off,smooth(.002,.030,e))}if(ctx.covers.length&&ctx.covered(at)>-.1)off=Math.min(off,.012);p.push(...add(at,mul(sub(at,HD.c),1/L),off));uv.push(l[1],l[0]+l[2])}idx.push(m)}}
 const n0=p.length/3,line=o.part&&partLine(ctx,HD,o.part,p,uv,idx,map);if(!line)return{p:new Float32Array(p),uv:new Float32Array(uv),idx:new Uint32Array(idx),mat:{kind:'hair',col,shine:0,rough:1,id:3,inside}}
 const c=new Float32Array(p.length).fill(1),skin=ctx.skinLin||(ctx.skinLin=linear(ctx.spec.skin?.col||'#d8a98e'))
 // A part is skin in shadow between two rows of roots. Close it
 // gradually as the locks cross at the back of the crown.
 for(let i=n0;i<p.length/3;i+=4){
  const t=(i-n0)/(p.length/3-n0-4),z=uv[2*i+1]
  const coverage=smooth(.08,.60,t)
  const open=(1-coverage)*(.24+.44*ctx.noise(41,z*19))
  for(let j=i+1;j<=i+2;j++)for(let d=0;d<3;d++)
   c[j*3+d]=mix(1,skin[d]*.65/col[d],open)
 }
 return{p:new Float32Array(p),uv:new Float32Array(uv),idx:new Uint32Array(idx),c,mat:{kind:'hair',col,shine:0,rough:1,id:3,inside}}}
/* The skin that shows in a parting: a narrow band laid along it from the hairline to the crown, now a little wider and now almost closed. (It used to be a gap in the cap, as jagged as the triangles of the head.) */
function partLine(ctx,HD,part,p,uv,idx,map){const D=ctx.womanLine,f=ctx.fig,n=ctx.noise;let z0=-1;for(const v of map.keys()){if(D[v]<0)continue;const l=HD.local([f.p[v*3],f.p[v*3+1],f.p[v*3+2]]),L=len(l),z=l[2]/L;if(l[1]>0&&z>z0&&Math.abs(l[0]/L-part.line(z))<.07)z0=z}if(z0<-.2)return false
 const N=46,at=[],a0=p.length/3;let z1=z0;while(z1>-.9&&part.zone(Math.sqrt(Math.max(0,1-z1*z1)),z1)>.5)z1-=.02;if(z0-z1<.1)return false
 for(let i=0;i<=N;i++){const t=i/N,z=mix(z0+.035,z1,t),x=part.line(z),y=Math.sqrt(Math.max(.02,1-x*x-z*z));at.push([x,y,z])}
 at.forEach(([x,y,z],i)=>{const t=i/N,w=(.0023+.0058*n(z*14+7,1.7))*smooth(.72,.15,t),h=mix(-.006,.005,smooth(0,.07,t))-.022*smooth(.36,.63,t);for(const s of[-2.6,-.55,.55,2.6]/* pale in the middle, and lost among the roots on both sides */){const X=x+s*w,l=Math.hypot(X,y,z),u=[X/l,y/l,z/l];p.push(...HD.world(...u,HD.skin(...u)+h-(Math.abs(s)>1?.003:0)));uv.push(X,z)}if(i)for(let j=0;j<3;j++){const k=a0+i*4+j;idx.push(k-4,k-3,k,k-3,k+1,k)}});return true}

/* ---------- Partings and comb fields ---------- */
// The parting: px sideways place at the front (-1..1), it wanders a little and drifts towards the middle at the crown. Returns signed side distance.
const parting=(ctx,at=0,{end=-.45,width=.0065}={})=>{const n=ctx.noise,x0=at*.36;const line=$('num.parting',{x0,n},z=>mix(x0,x0*.55,smooth(.6,-.5,z))+(n(z*5+31,3.3)-.5)*.020);return{line,width,end,side:$('two.parting side',{line},(x,z)=>x-line(z)),zone:$('two.parting zone',{end},(y,z)=>smooth(end-.12,end+.10,z)*smooth(-.1,.25,y))}}
/* Comb back to a knot. K: where the knot sits; away: strength of the combing off the parting, fade: how far it reaches;
   drop: how far the front hair sinks over the temples first; free: hair passes above and behind the ear instead of across it. */
const EAR=unit([.965,-.27,.03])
const toKnot=(K,{part=null,away=1.4,fade=.30,drop=0,dropTo=-.1,free=false,up=0}={})=>{K=unit(K);return $('field.toKnot',{K,part,away,fade,drop,dropTo,free,EAR,up},(x,y,z,q,V)=>{const d=x*K[0]+y*K[1]+z*K[2];let a=K[0]-x*d,b=K[1]-y*d,c=K[2]-z*d;const l=Math.hypot(a,b,c)||1;a/=l;b/=l;c/=l
 if(part)a+=(q.side||(part.side(x,z)<0?-1:1))*away*Math.exp(-Math.abs(part.side(x,z))/fade)*part.zone(y,z)
 if(drop)b-=drop*smooth(-.45,.25,z)*smooth(dropTo-.25,dropTo+.25,y)*smooth(.02,.35,Math.abs(x))
 if(free){const e=Math.abs(x)*EAR[0]+y*EAR[1]+z*EAR[2];const g=smooth(.55,1,e)*smooth(-.30,.20,z);b+=.95*g*smooth(.20,-.12,y);c*=1-.25*g*smooth(.1,-.1,y)}
 if(up)b+=up*smooth(.1,.7,z)
 V[0]=a;V[1]=b;V[2]=c})}
const near=(K,a)=>{K=unit(K);const c=Math.cos(a);return $('spot.near',{K,c},(x,y,z)=>x*K[0]+y*K[1]+z*K[2]>c)}
const angle=(K,x,y,z)=>Math.acos(clamp(x*K[0]+y*K[1]+z*K[2],-1,1))

/* ---------- Locks, ropes, plaits, curls ----------
   ropes(ctx,h,list): every item is {pts, r (dm or fn(t)), n fibres, flat:[side,out], up, twist turns, cover 0..1 how much of the length each fibre spans, ring turns, band, tone, ragged}. */
function frames(path,up){const F=[];for(let i=0;i<path.length;i++){const T=unit(sub(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)]));let u=typeof up==='function'?up(i/(path.length-1),path[i],T):up;let A=sub(u,mul(T,dot(u,T)));A=len(A)<1e-4?unit(cross(T,[.9,.1,.4])):unit(A);if(typeof up!=='function')up=A;F.push(T,A,cross(T,A))}return F}
/* Ringlets: hairs that wind round one line in one turn (SI.wound in shade-hair.js). */
const ringsOf=(ctx,h,list,{name,width})=>{const r=ctx.rnd('women:'+name);let loose=0;return INK.done(SI.wound(r,list.map(l=>{const R=typeof l.r==='function'?l.r:()=>l.r,[fa,fb]=l.flat||[1,1];let L=0;for(let i=1;i<l.pts.length;i++)L+=len(sub(l.pts[i],l.pts[i-1]));loose+=(l.band??.10)*l.ring/(L||1)/list.length;return{pts:l.pts,R:t=>R(t)*(fa+fb)*.465,turns:l.ring*(l.hand||1),hairs:l.n*(l.cover??1)*1.5,tone:l.tone??normal(r)*.5,ragged:l.ragged,x:l.x}}),{width:width*.62,loose:clamp(loose,.12,1)*.9}),h,{shine:.14})}
function ropes(ctx,h,list,{name='rope',K=20,width=.0030}={}){const rings=list.filter(l=>l.ring);if(rings.length){if(rings.length===list.length)return ringsOf(ctx,h,list,{name,width});const rest=ropes(ctx,h,list.filter(l=>!l.ring),{name,K,width});rest.more=ringsOf(ctx,h,rings,{name:name+'rings',width});return rest}
 const r=ctx.rnd('women:'+name),kids=3;for(const l of list)l.n=l.hairs?Math.max(1,l.hairs/kids):Math.max(8,l.n*1.15/kids);const total=list.reduce((s,l)=>s+Math.round(l.n),0),P=new Float32Array(total*K*4),I=INK.book(total);let m=0,at=0
 for(const l of list){const M=Math.max(K,l.M||K*2),path=SI.resample(l.pts,M),F=frames(path,l.up||[0,0,1]),rad=typeof l.r==='function'?l.r:()=>l.r,[fa,fb]=l.flat||[1,1],span=l.cover??1,lt=l.tone??normal(r)*.5,ph=l.phase??r()*6.28
  for(let i=0;i<Math.round(l.n);i++){const a0=r()*6.2832,rr=Math.pow(r(),.36),t0=(1-span)*r(),ww=(l.width||width)*(.72+.56*r()),e=1-(l.ragged??.04)*r(),ja=normal(r)*.05,jb=normal(r)*.05,b=r()-.5,fz=(l.frizz||0),fA=normal(r)*fz,fB=normal(r)*fz
   for(let k=0;k<K;k++){const f=k/(K-1),t=(t0+span*f)*e,x=t*(M-1),q=Math.min(M-2,x|0),g=x-q,R=rad(t),A=q*3+1,B=q*3+2;let u,v,along=0;if(l.roll){/* hair wound round a finger: every fibre goes round `roll` times and spirals inwards */const H=l.hand||1,g0=Math.max(0,f-.18)/.82,s=ph+g0*l.roll*6.2832*H,q0=smooth(.18,0,f)*R*(l.lead??1.3),c=R*(1-.45*g0*rr)*(.84+.16*rr)*(1+.07*Math.sin(t*19+ph*3)+.05*Math.sin(t*41+ph));u=Math.cos(s)*c+Math.sin(s)*q0*H;v=Math.sin(s)*c-Math.cos(s)*q0*H}else if(l.ring){const s=ph+t*l.ring*6.2832*(l.hand||1)+(l.curlIn||0)*t,c=R*(.80+.20*rr)*(1-(l.groove??.9)*b*b);u=Math.cos(s)*c;v=Math.sin(s)*c;along=b*(l.band??.10)}else{const s=a0+(l.twist||0)*t*6.2832;u=Math.cos(s)*R*rr;v=Math.sin(s)*R*rr}
    u=(u+ja*R)*fa;v=(v+jb*R)*fb;if(fz){u+=fA*.05*f+Math.sin(f*9+a0)*fB*.012;v+=fB*.05*f}
    const j=(m*K+k)*4;for(let d=0;d<3;d++)P[j+d]=path[q][d]+(path[q+1][d]-path[q][d])*g+F[A][d]*u+F[B][d]*v+F[q*3][d]*along;P[j+3]=ww*(1-(l.taper??.35)*smooth(.75,1,f))*(1-.4*smooth(.12,0,f))}
   INK.note(I,m,normal(r),normal(r),lt+(l.ring?b*.4:0),.45+.55*rr,l.inkLength??span*M*.03,l.x??at);m++}at+=.17}
 return SI.asRopes(INK.done({P:P.subarray(0,m*K*4),K,ink:I.subarray(0,m*INK.size),mat:{kind:'hair',id:3,hair:{kids,segs:Math.round(K*1.4),fan:[.007,.009,.011,.2],thin:.62,wander:.002,swell:width*1.4}}},h,{shine:.14}),list.flatMap(l=>l.cord?[l.cord]:l.strand?[]:[{pts:l.pts,w:t=>2*(typeof l.r==='function'?l.r(t):l.r)*Math.max(...l.flat||[1]),kind:l.roll?'roll':'rope',turns:l.twist||0}]))}
/* A three-part plait along a line: w full width in dm (or fn(t)), out: the direction its flat face looks. Returns rope items, one per strand of the plait. */
function plait(pts,w,{out=[0,0,1],n=520,lengthPer=1.15,tone=0,phase=0,closed=false,twistTone=.5}={}){const W=typeof w==='function'?w:()=>w,L=pts.reduce((s,p,i)=>i?s+len(sub(p,pts[i-1])):0,0),wm=W(.4),turns=Math.max(2,Math.round(L/(wm*lengthPer*1.5))),M=Math.max(48,turns*14),path=SI.resample(pts,M),F=frames(path,out),items=[]
 for(let s=0;s<3;s++){const q=[];for(let i=0;i<M;i++){const t=i/(M-1),a=(t*turns+s/3)*6.2832+phase,R=W(t);q.push(add(add(path[i],F[i*3+2],Math.sin(a)*R*.27),F[i*3+1],Math.sin(2*a)*R*.10))}items.push({pts:q,r:t=>W(t)*.25,flat:[.80,1],up:(t)=>F[Math.min(M-1,Math.round(t*(M-1)))*3+1],n:n/3,cover:Math.min(1,2.4/turns),M:M*2,tone:tone+(s-1)*twistTone*.5,ragged:0,taper:.2,...(s?{strand:true}:{cord:{pts:path,w:W,kind:'plait',turns}})})}
 return items}
/* ---------- Pieces the styles share ---------- */
const bump=(D,w)=>{D=unit(D);const k=1/(w*w);return $('spot.bump',{D,k},(x,y,z)=>Math.exp(-2*(1-(x*D[0]+y*D[1]+z*D[2]))*k))}
const FRONT=bump([0,.66,.75],.42),CROWN=bump([0,.93,-.36],.52),BACK=bump([0,.15,-.98],.60),TEMPLE=$('spot.TEMPLE',{},(x,y,z)=>Math.exp(-2*(1-(Math.abs(x)*.88+y*.33+z*.34))/.22)*smooth(-.35,.05,y)),NAPE=$('spot.NAPE',{},(x,y,z)=>smooth(-.25,-.75,y)),EARS=$('spot.EARS',{},(x,y,z)=>Math.exp(-2*(1-(Math.abs(x)*.985-y*.12+z*.03))/.10)),TOP=bump([0,.96,.22],.55),RING=$('spot.RING',{},(x,y,z)=>smooth(-.12,.22,y)*smooth(-.45,.15,z)*(1-.45*smooth(.72,.98,y)))
const SPOT={nape:[0,-.45,-.89],low:[0,-.22,-.97],mid:[0,.08,-1],high:[0,.50,-.86],top:[0,.86,-.50],crown:[0,.98,-.18]}
/* Everything a style needs: the hairline, the sizes and the common wishes. Older women have a higher, thinner front. */
function start(ctx,h,o={}){
 if(h.nape_up_mm)o={...o,nape:clamp(h.nape_up_mm,-15,45)*.01}
 const HD=headOf(ctx),old=smooth(50,85,ctx.age),kid=smooth(12,3,ctx.age);ctx.womanTris=null;const man=!ctx.female&&ctx.age>=15?SI.mane.settled(ctx,h):null/* a man's hairline is squarer, and goes back with the years */,line=man?{high:(man.high||0)+.10*clamp(man.bald-1),temples:.20+(man.temples||0)*.8+.35*clamp(man.bald),nape:o.nape||0,wobble:1}:{high:(h.high??o.high??0)+.10*old-.16*kid,temples:(h.temples??o.temples??0)+.25*old,nape:o.nape||0,wobble:1};line.own=h;ctx.womanLine=hairline(ctx,line);if(o.tint!==false&&h.style!=='w-hidden')tintEdge(ctx,h,line)
 return{HD,S:HD.S,old,edge:edgeOf(ctx,line),thick:mix(.55,1.45,h.thick??mix(.50,.34,old)),mess:h.mess??o.mess??.25}}
const partOf=(ctx,h,d=0,o)=>{const p=h.part??d;return p===false||p==='none'?null:parting(ctx,p==='left'?.8:p==='right'?-.8:+p||0,{width:.0065*(1+1.5*smooth(50,85,ctx.age))/* the parting widens with the years */,...o})}
// Hair that hangs always falls to two sides; without a parting the middle of the brow would stay bare. When none is asked for it gets the usual one of the style.
const partIn=(ctx,h,d)=>partOf(ctx,h,d)||partOf(ctx,{...h,part:d},d)
// Thickness of combed-back hair in dm: flat everywhere, more where asked, nothing at the parting itself.
// tuck [lo,hi]: towards the lower edge the hair closes in on the head again, so that it turns under and does not end in a slab.
const volume=(w,part,{flat=.055,front=0,crown=0,back=0,side=0,nape=0,ring=0,top=0,tuck=null}={})=>$('spot.volume',{flat,ring,top,TOP,front,FRONT,crown,CROWN,back,BACK,side,nape,part,tuck,w},(x,y,z)=>{let h=flat+ring*RING(x,y,z)+top*TOP(x,y,z)+front*FRONT(x,y,z)+crown*CROWN(x,y,z)+back*BACK(x,y,z)+side*TEMPLE(x,y,z)+nape*NAPE(x,y,z);if(part){const e=Math.abs(part.side(x,z)),g=part.zone(y,z);h*=mix(1,.12+.88*smooth(-.02,.24+h*1.15,e),g)}if(tuck)h*=mix(1,mix(.10,1,smooth(tuck[0],tuck[1],y)),smooth(-.80,-.45,z));return h*w.thick})
/* The short hair before the ear is never long enough for the knot: fine wisps that lie down and back on the skin. Without them it would stand up over the ear as a tuft. */
const sideWisps=(S,o)=>({...o,setup:$('setup.sideWisps',{o},(q,r)=>{o.setup?.(q,r);q.wisp=q.rest[2]>.55&&q.rest[1]<7.33+.16*r()}),skip:$('hair.sideWisps skip',{o},q=>(q.wisp&&q.r>mix(.05,.50,smooth(7.10,7.44,q.rest[1])))||o.skip?.(q)),len:$('hair.sideWisps len',{S,o},q=>q.wisp?(.05+.32*q.r)*S:o.len(q)),field:$('field.sideWisps',{o},(x,y,z,q,V)=>{if(q.wisp){V[0]=0;V[1]=-1;V[2]=-.42-.5*q.r}else o.field(x,y,z,q,V)}),height:$('height.sideWisps',{o},(x,y,z,q,s)=>q.wisp?.008:o.height(x,y,z,q,s)),stop:$('height.sideWisps stop',{o},(x,y,z,q,s)=>!q.wisp&&o.stop(x,y,z,q,s))}),closeEar=$('spot.closeEar',{},(x,y,z)=>1-.82*Math.exp(-2*(1-(Math.abs(x)*.955+y*.10+z*.28))/.13))/* close to the head where it passes above the ear: no shelf, no tuft */
/* The smooth body of a style: shade, combed hair, fine hairs at the edge, a few loose ones. */
function body(ctx,h,w,part,o){const name=o.name,setup=o.setup;const full={K:17,count:30000,part,wander:.12+.5*w.mess,clump:.22+.2*w.mess,rise:.12,...o,setup:$('setup.body',{part,setup},(q,r)=>{if(part)q.side=part.side(q.x,q.z)>=0?1:-1;setup?.(q,r)}),skip:$('hair.body skip',{part,o},q=>(part&&Math.abs(part.side(q.x,q.z))<part.width*(.55+.9*q.r)&&part.zone(q.y,q.z)>.25)||o.skip?.(q)),partAt:o.partAt||(part?$('spot.body',{part},(x,y,z)=>mix(1,Math.abs(part.side(x,z)),part.zone(y,z))):null)}
 const thin=1-.25*w.old;full.count*=thin;const out=[comb(ctx,h,full)]
 if(o.fine!==0)out.push(comb(ctx,h,{...full,name:name+'fine',count:2300*(o.fine??1),K:7,len:$('hair.body len',{w},q=>(.06+.17*q.r)*w.S*mix(.55,1,smooth(-.09,.02,q.edge))),width:.0012,pale:1.12,skin:true,clump:0,wander:1.1+w.mess,wave:0,curl:0,floor:null,shift:null,release:null,stop:null,height:$('height.body',{},()=>.035),rise:.12,layer:$('layer.body',{},()=>.6),taper:.85,frizz:.35,weight:$('weight.body',{},(p,e)=>smooth(p[1]<7.4&&p[2]>.6?-.15:-.095,.005,e)*smooth(.10,.02,e)*(p[2]>.2||p[1]<7?1:0))}))
 if(o.loose!==0&&w.mess>.02)out.push(comb(ctx,h,{...full,name:name+'loose',count:300*w.mess*(o.loose??1)*(ctx.covers.length?.25:1),clump:0,width:.0013,pale:1.05,wander:.9,frizz:.5+w.mess*1.2,ragged:.8,height:$('height.body 2',{full},(x,y,z,q,s)=>full.height(x,y,z,q,s)+.015+.035*q.r),layer:$('layer.body 2',{},()=>1),taper:.8}))
 return{meshes:o.bare?[]:[under(ctx,h,full)],strands:out}}
const arcTo=(K,q)=>angle(K,q.x,q.y,q.z)
/* Combed back into a knot. Returns body + what is made of the ends. */
function drawn(ctx,h,w,part,K,o){K=unit(K);const ears=(h.ears??o.ears??0)>.35,all={ears,field:toKnot(K,{part,free:!ears,...o.comb}),len:$('hair.drawn len',{K,ears,w},q=>(arcTo(K,q)*(ears?1.06:1.02)+.16)*.90*w.S),stop:near(K,o.gather??.17),height:volume(w,part,o.vol),...o};if(!ears){const v=all.height;all.height=$('height.drawn',{v},(x,y,z,q,s)=>v(x,y,z,q,s)*closeEar(x,y,z))}return body(ctx,h,w,part,ears?all:sideWisps(w.S,all))}
// Is this place under a cap or hat? Then nothing made of hair needs to stand there.
const hidden=(ctx,p)=>ctx.covers.length>0&&ctx.covered(p)>-.02
/* A knot: hair twisted into a rope and wound flat like a snail. at: direction on the head, R dm. */
function coil(ctx,w,K,R,{turns=2.35,rope=.40,h0=.08,n=3600,twist=2.2,tall=.16,tilt=0,wide=1,name='coil'}={}){const HD=w.HD;K=unit(K);const c=HD.world(...K,HD.skin(...K)+h0*w.S),N=HD.dir(...unit([K[0],K[1]+tilt,K[2]])),A=unit(cross(Math.abs(N[1])>.9?HD.F:HD.U,N)),B=cross(N,A),pts=[];if(hidden(ctx,c))return[];R*=w.S*Math.sqrt(w.thick);const M=Math.round(turns*18);for(let i=0;i<=M;i++){const t=i/M,a=t*turns*2*PI,rr=R*mix(.18,1-rope*.86,Math.pow(t,.62));pts.push(add(add(add(c,A,Math.cos(a)*rr*wide),B,Math.sin(a)*rr),N,mix(tall,.0,Math.pow(t,.8))*w.S))}
 return[{pts,r:t=>R*rope*smooth(-.08,.12,t)*mix(1.0,.86,t),n,twist,cover:.42,M:Math.round(turns*40),up:N,ragged:.1}]}
/* A round bun: locks laid in overlapping loops round a soft centre. */
// The band lies on the swept hair. Sample the locks within two centimetres
// of the tie, ignoring stray tips and leaving a little overlap at the join.
function tieDepth(HD,K,strands){
 const N=HD.dir(...K),S=HD.S,D=HD.skin(...K),r=.20*S,lifts=[]
 for(const s of strands){
  if(!s?.P||!s.K)continue
  const p=s.P
  for(let i=0;i<p.length;i+=4*s.K*7)for(let j=i;j<i+4*s.K;j+=8){
   if(!(p[j+3]>0))continue
   const x=p[j]-HD.c[0],y=p[j+1]-HD.c[1],z=p[j+2]-HD.c[2],d=x*N[0]+y*N[1]+z*N[2]
   if(d>D&&x*x+y*y+z*z-d*d<r*r)lifts.push((d-D)/S)
  }
 }
 if(!lifts.length)return .06
 lifts.sort((a,b)=>a-b)
 return clamp(lifts[Math.floor(.96*lifts.length)]-.018,.06,.36)
}
function bun(ctx,w,K,R,{h0=.06,n=4200,loops=7,flat=.72,mess=.3,name='bun'}={}){const HD=w.HD;K=unit(K);const c=HD.world(...K,HD.skin(...K)+h0*w.S+R*.45*w.S);if(hidden(ctx,c))return[];const r=ctx.rnd('bun'+name),N=HD.dir(...K),A0=unit(cross(Math.abs(N[1])>.9?HD.F:HD.U,N)),B0=cross(N,A0),items=[];R*=w.S*Math.sqrt(w.thick);for(let i=0;i<loops;i++){const tilt=(i/loops-.5)*1.5+(r()-.5)*mess*.8,ph=i*2.4+r(),ax=unit(add(mul(N,Math.cos(tilt)),A0,Math.sin(tilt)*Math.cos(ph))),A=unit(cross(ax,B0)),B=cross(ax,A),pts=[],rr=R*(.62+.10*r()),off=(i/(loops-1)-.35)*R*.62;for(let k=0;k<=26;k++){const a=ph+k/26*PI*1.75;pts.push(add(add(add(c,A,Math.cos(a)*rr),B,Math.sin(a)*rr),N,off*flat+Math.sin(a*1.3+i)*R*.06))}items.push({pts,r:t=>R*.36*smooth(-.1,.2,t)*smooth(1.12,.8,t),flat:[1.15,.8],n:n/loops,twist:.7*(r()<.5?-1:1),up:N,ragged:.12})}return items}
/* A sausage curl lying along a line, hair wound round it. */
const roll=(pts,R,o={})=>({pts,r:typeof R==='function'?R:t=>R*(.60+.40*Math.pow(Math.sin(clamp(t,.01,.99)*PI),.5)),roll:1.5,cover:.09,n:900,hand:1,taper:.5,ragged:0,frizz:.10,...o})
/* A corkscrew ringlet hanging down a line. */
const ringlet=(pts,R,turns,o={})=>({pts,r:t=>R*(.75+.35*t)*smooth(1.18,.85,t),ring:turns,band:SI.sub(pts[pts.length-1],pts[0]).reduce((s,v)=>s+v*v,0)**.5/turns*.96,n:300,cover:.55,hand:1,taper:.4,ragged:.05,...o})
/* Loose short curls growing from the scalp: each is a small lock that follows the comb, then winds up.
   zone(rest,edge): where; count locks; len, R dm; turns; lift: how far they stand off; fibres each. */
function curls(ctx,h,w,o){const HD=w.HD,r=ctx.rnd('women:curls'+o.name),root=rootsOf(ctx,HD,o.zone,r),K=12,tmp=new Float32Array(K*3),items=[],opt={K,wander:.9,rise:.16,...o,len:$('hair.curls len',{},q=>q.L)};for(let i=0;i<o.count;i++){const q=root();q.u=.55+.45*r();q.r=r();q.side=q.x>=0?1:-1;q.L=o.len(q)*w.S;o.setup?.(q,r);if(ctx.covers.length&&ctx.covered(add(q.at,sub(q.at,HD.c),.05))>.0)continue;march(ctx,HD,opt,q,tmp,0);const pts=[];for(let k=0;k<K;k++)pts.push([tmp[k*3],tmp[k*3+1],tmp[k*3+2]]);const R=(o.R*(.7+.6*r()))*w.S,tw=o.turns*(.7+.6*r()),hand=r()<.5?-1:1;items.push({pts,r:t=>R*smooth(-.15,.35,t)*mix(1.1,.75,t),ring:tw,hand,band:o.band??.07,n:o.fibres||46,cover:.9,ragged:.25,taper:.7,frizz:o.frizz??.15,tone:normal(r)*.8,width:o.width})}return ropes(ctx,h,items,{name:'curls'+o.name,K:o.KK||16})}
/* A ribbon bow. out: the way it faces, up: along the hair. */
function bow(ctx,at,out,up,size,col,{tails=1,fabric='silk',droop=.25,band=.30}={}){const mat=ctx.fabric(fabric,{col,id:31}),N=unit(out),U=unit(sub(up,mul(N,dot(up,N)))),X=cross(U,N),W=size*band,ms=[];const put=(x,y,z)=>add(add(add(at,X,x),U,y),N,z)
 for(const s of[-1,1]){const rows=[];for(let j=0;j<=6;j++){const v=j/6*2-1;rows.push([...Array(25).keys()].map(i=>{const t=i/24,a=t*PI,x=s*size*.52*Math.pow(Math.sin(a),.75),g=mix(.30,1,Math.pow(Math.sin(a),.8)),z=size*(.03+.20*Math.sin(t*2*PI)*Math.pow(Math.sin(a),.5)*smooth(.06,.24,Math.abs(x)/size)),y=W*v*g*(1+.22*Math.sin(a))-droop*Math.pow(Math.abs(x)/size,1.6)*size*1.1+Math.sin(v*4+t*9+s)*size*.015,rip=size*.022*Math.sin(v*8.5+s*2)*smooth(.05,.3,Math.abs(x)/size);return put(x*(1-.07*v*v),y,z+rip)}))}ms.push(SI.grid(rows,{mat}))
  if(tails){const tr=[];for(let j=0;j<=5;j++){const v=j/5*2-1;tr.push([...Array(12).keys()].map(i=>{const t=i/11,x=s*size*(.06+.30*t),y=-size*(.05+tails*.62*t)-(i===11?Math.abs(v)*size*.09*-1:0);return put(x+W*.62*v*mix(.5,1,smooth(0,.4,t)),y,size*(.05+.05*Math.sin(t*5+v+s)))}))}ms.push(SI.grid(tr,{mat}))}}
 const kn=[];for(let j=0;j<=4;j++){const v=j/4*2-1;kn.push([...Array(9).keys()].map(i=>{const a=(i/8-.5)*PI*1.1;return put(Math.sin(a)*size*.10*(1-.12*v*v),v*W*.50,size*(.075+.09*Math.cos(a)))}))}ms.push(SI.grid(kn,{mat}));return ms.map(m=>SI.thicken(m,.008*Math.max(1,size)))}
/* The line of a plait that hangs from behind the ear: over the shoulder and down the chest (front) or down the back. It is drawn through a few places and then
   shaken down: smoothed and pushed clear of neck and clothes in turns. */
function hangLine(ctx,w,side,{from=[.60,-.60,-.44],length=2.6,front=true,gap=.10}={}){const HD=w.HD,C=ctx.fig.chest,S=w.S,B=ctx.solid,d=unit([from[0]*side,from[1],from[2]]),J=ctx.fig.joints.neck,k=ctx.scale||1,P=[],far=length*S+.3
 P.push(HD.world(...unit([from[0]*side*.96,from[1]+.12,from[2]-.02]),HD.skin(...d)+.03*S),HD.world(...d,HD.skin(...d)+.10*S));/* a front plait comes round the side of the neck and over the collar bone, a back one simply hangs */
 if(front)P.push(...[[1.92,6.18,.07],[1.42,5.98,.05],[1.05,5.82,.02],[.78,5.66,.02]].map(([a,y,g])=>{/* the bare neck, plus a little for a collar: the edge of a garment can give strange distances */const o=ctx.round(side*a,y,gap+g*S+.05,ctx.bare),c=ctx.round(side*a,y,gap+g*S);return dot(sub(c.at,o.at),o.n)>0&&len(sub(c.at,o.at))<.30?c.at:o.at}));else P.push(HD.world(.42*side,-1.12,-.52,S))
 let depth=-.8*k;const onBack=(x,y)=>{const p=add([J[0],ctx.height(y),J[2]],C.right,x*k),q=B.hit(add(p,C.front,-2.3*k),C.front,2.6*k),z=q?dot(sub(q.at,p),C.front):-9;if(z>-1.9*k)depth=z-gap;return add(p,C.front,depth)}
 const ys=front?[5.30,5.0,4.6,4.2,3.8,3.3,2.8]:[5.45,5.1,4.7,4.2,3.7,3.2,2.7];for(const y of ys)P.push(front?ctx.front(side*mix(.80,.88,(5.3-y)/2.5),y,gap).at:onBack(side*mix(.42,.55,(5.4-y)/2.7),y))
 let q=SI.resample(P,70);for(let n=0;n<26;n++){const o=q;q=o.map((p,i)=>i<3||i>67?p:mul(add(add(o[i-1],o[i+1]),p,2),.25));if(n>3)q=q.map((p,i)=>{if(i<3)return p;const g=B.at(...p);return g<gap&&g>-.35?add(p,B.out(...p),Math.min(.05,gap-g)):p})}
 const out=[q[0]];let L=0;for(let i=1;i<q.length&&L<far;i++){L+=len(sub(q[i],q[i-1]));out.push(q[i])}return SI.resample(out,Math.max(24,Math.round(L/(.07*S))))}

/* ---------- 1450 to about 1890: under caps and kerchiefs, plaits, plain knots ---------- */
// All hair put away: only a smooth edge at the brow, if any. show 0..1 is how much of the front hair is seen.
STYLES['w-hidden']=(ctx,h)=>{const show=Math.max(.08,h.show??.5)/* even a tight kerchief lets a few hairs out at the temples */;const w=start(ctx,h),part=partOf(ctx,h,0),K=unit(SPOT.low),lim=.10+.55*show;return drawn(ctx,h,w,part,K,{name:'hidden',count:Math.round(mix(7000,16000,smooth(.1,.4,show))),ears:.0,vol:{flat:.035},comb:{away:1.8,fade:.35,drop:.35},weight:$('weight.w-hidden',{lim},(p,e)=>smooth(-.02,.07,e)*(e<lim?1:.0)*(p[2]>.45?1:0)),loose:0,fine:.7,wander:.12,clump:.2})}
// A smooth centre parting, drawn back under a cap; without a cap a small flat knot shows at the back of the head.
STYLES['w-cap']=(ctx,h)=>{const w=start(ctx,h),part=partOf(ctx,h,0),K=unit(SPOT[h.knot||'low']),b=drawn(ctx,h,w,part,K,{name:'cap',ears:h.ears??0,vol:{flat:.045,back:.02},comb:{away:1.8,fade:.32,drop:.45}});b.strands.push(ropes(ctx,h,coil(ctx,w,K,.22,{h0:.05,tall:.10,n:2600}),{name:'capknot',K:22}));return b}
// The plain knot of country and town women in every century. knot nape|low|mid|high, ears 0 free .. 1 covered, tight 0..1.
/* From the 1880s on the front was not scraped back but turned over in a soft low roll, with the knot on top of the head behind it, where it shows above the outline.
   Over the ears: the hair sweeps across the upper half of the ear, turns back behind the lobe and under, into a broad knot that fills the nape and shows beside the neck. */
/* A knot that the head hides makes a woman look cropped. So the high knot of 1800-50 stands on the crown, above the outline, with fullness at the temples; a low one is pinned a little
   to the side that is seen, broad enough to show beside the neck; and before 1800, uncovered hair without a parting is worn as a plait laid round the head. */
const plainKnot=(d)=>(ctx,h)=>{h={...d,...h};if(h.knot==='low'&&h.part===false&&ctx.year<1800&&!ctx.covers.length)return STYLES['w-crown-plait'](ctx,{...h,bands:undefined,size:.27});const w=start(ctx,h,{nape:.17}),part=partOf(ctx,h,0),high=h.knot==='high'&&!part&&ctx.year>1878,apollo=h.knot==='high'&&!high&&ctx.year<1856,low=/^(nape|low)$/.test(h.knot||'nape'),seen=(p=>-Math.sign((p.turn||0)+(p.yaw||0))*smooth(.08,.35,Math.abs((p.turn||0)+(p.yaw||0))))(ctx.spec.pose||{}),over=(h.ears||0)>.35,far=clamp(((h.ears||0)-.35)/.6),K=unit(high?[0,.84,-.54]:apollo?[0,.93,-.37]:over&&(h.knot||'nape')!=='high'?[.20*seen,-.40,-.92]:low?[.22*seen,-.36,-.92]:SPOT[h.knot||'nape']),tight=high?Math.min(h.tight??.5,.5):h.tight??.5
 const b=drawn(ctx,h,w,part,K,{name:'plain',rise:high?.085:.12,vol:high?{flat:.060,ring:.085,front:.075,side:.045,crown:.03}:{flat:mix(.075,.048,tight),front:mix(.05,.012,tight),crown:mix(.05,.012,tight),side:apollo?.13:over?.05:.012,back:.02,tuck:over?[-.36,.10]:null},comb:high?{up:.55}:{away:1.5,fade:mix(.24,.34,over),drop:over?mix(.55,1.05,far):.35,dropTo:over?mix(.0,-.22,far):.05}})
 b.strands.push(ropes(ctx,h,high?coil(ctx,w,K,(h.size??.27)*1.22,{h0:.13,tall:.26,rope:.42,n:4600}):apollo?coil(ctx,w,K,(h.size??.27)*1.12,{h0:.10,tall:.34,rope:.44,n:4600}):over?coil(ctx,w,K,(h.size??.27)*1.28,{wide:1.28,h0:.10,tall:.20,n:4600}):low?coil(ctx,w,K,(h.size??.27)*1.18,{wide:1.2,h0:.09,tall:.18,n:4200}):coil(ctx,w,K,h.size??.27,{}),{name:'plainknot',K:22}));return b}
STYLES['w-knot']=plainKnot({knot:'nape',tight:.45})
STYLES['w-country']=plainKnot({knot:'low',tight:1,size:.24,mess:.15})
// 1840-65: smooth centre parting drawn down over the ears to a low knot; loops true: plaited loops before the ears.
STYLES['w-1850']=(ctx,h)=>{const w=start(ctx,h,{nape:.12}),HD=w.HD,S=w.S,part=partOf(ctx,h,0),far=clamp(((h.ears??1)-.35)/.6),puff=h.puff??(ctx.year<1862?smooth(.35,.95,ctx.rnd('1850puff')())*.13:.03)/* many wore the bands puffed out beside the cheeks */,K=unit([0,-.40,-.92]),b=drawn(ctx,h,w,part,K,{name:'1850',ears:h.ears??1,vol:{flat:.055,side:mix(.045,.075,far)+puff,back:.02+puff*.4,tuck:[-.50,-.02]},comb:{away:1.7,fade:.36,drop:mix(.72,1.25,far),dropTo:mix(-.10,-.30,far)},wander:.10+.3*w.mess}),items=[]
 // At the back a plait laid round and pinned, or a twisted knot; both broad enough to be seen beside the neck.
 if(ctx.rnd('1850back')()<.6&&!h.loops){const c=HD.world(...K,HD.skin(...K)+.12*S),N=HD.dir(...K),A=HD.dir(1,0,0),B=cross(N,A);if(!hidden(ctx,c))for(const[R,o]of[[.33,0],[.13,.07]]){const pts=[];for(let i=0;i<=34;i++){const a=i/34*2*PI*1.03-PI/2;pts.push(add(add(add(c,A,Math.cos(a)*R*S*1.22),B,Math.sin(a)*R*S*.92),N,(o-.5*R*R*Math.cos(a)**2)*S))}items.push(...plait(pts,.23*S*Math.sqrt(w.thick),{out:N,n:R>.2?3600:1800}))}}else items.push(...coil(ctx,w,K,.36,{turns:2.2,wide:1.25,h0:.10,tall:.20,n:4600}))
 if(h.loops)for(const s of[-1,1]){const pts=[];for(let i=0;i<=20;i++){const t=i/20,a=mix(.15,PI*1.02,t);const az=s*mix(1.02,2.55,smooth(.25,1,t)),el=mix(.22,-.62,Math.sin(t*PI*.62)/Math.sin(PI*.62));pts.push(w.HD.on(az,Math.max(-.74,el-.10*Math.sin(t*PI)),mix(.0,.135,smooth(0,.22,t))*w.S,true))}items.push(...plait(pts,t=>.21*w.S*smooth(-.03,.16,t),{out:w.HD.dir(s,-.1,.2),n:1700}))}
 b.strands.push(ropes(ctx,h,items,{name:'1850knot',K:22}));return b}
// Plaits wound about the head, the everyday hair of unmarried country women.
STYLES['w-crown-plait']=(ctx,h)=>{const w=start(ctx,h,{nape:.17}),HD=w.HD,part=partOf(ctx,h,0),K=unit(SPOT.nape),b=drawn(ctx,h,w,part,K,{name:'crownplait',vol:{flat:.045},comb:{away:1.6,fade:.30,drop:.35,dropTo:.05},gather:.24}),W=(h.size??.30)*w.S*Math.sqrt(w.thick),pts=[];for(let i=0;i<=48;i++){const a=PI+.10+i/48*(2*PI-.02),c=Math.cos(a),el=.60+.36*c+.03*Math.sin(3*a);pts.push(HD.on(a,el,.045*w.S+.17*W+(i<3||i>45?.03*w.S:0)))}
 if(!hidden(ctx,pts[24])){const out=(t,p)=>unit(sub(p,HD.c));if(h.bands){/* rolled hair wound round with woven bands, west and east Norwegian girls to about 1870 */const R=W*.40,cols=[].concat(h.bands),P2=SI.resample(pts,160),F=frames(P2,out);b.strands.push(ropes(ctx,h,[{pts,r:R*.92,flat:[1,1.05],n:5200,twist:3,cover:.3,M:120,up:out,ragged:0}],{name:'crown',K:20}));const turns=17;cols.forEach((c,j)=>{const rows=[],w0=.42/cols.length;for(let v=0;v<=2;v++){const row=[];for(let i=0;i<=420;i++){const t=i/420,x=clamp(t*159+(j/cols.length+(v/2-.5)*w0)*159/turns*1.02,0,158.99),q=Math.floor(x),g=x-q,a=t*turns*2*PI,c0=lerp(P2[q],P2[q+1],g),k=R*1.03+.004;row.push(add(add(c0,F[q*3+1],Math.cos(a)*k*1.0),F[q*3+2],Math.sin(a)*k*1.05))}rows.push(row)}b.meshes.push(SI.grid(rows,{mat:ctx.fabric('wool',{col:c,id:31})}))})}
  else b.strands.push(ropes(ctx,h,plait(pts,t=>W*mix(1,.86,Math.abs(t-.5)*2),{out,n:7200}),{name:'crown',K:20}))}return b}
/* Two hanging plaits with ribbons. front 1 both on the chest, 0 both behind, .5 one of each; looped: turned up to the ears; ribbon '#hex' or false; bowSize dm; fringe true. */
STYLES['w-plaits']=(ctx,h)=>{const w=start(ctx,h),HD=w.HD,part=partOf(ctx,h,0)||partOf(ctx,{...h,part:0},0)/* it cannot be made without a parting */,S=w.S,Ks=[-1,1].map(s=>unit([s*.60,-.56,-.52])),[K0,K1]=Ks,[A0,A1]=Ks.map(K=>toKnot(K,{part:{...part,zone:$('two.w-plaits zone',{},(y,z)=>smooth(-1.1,-.95,z))},away:1.1,fade:.22,drop:.30,dropTo:.0,free:!((h.ears||0)>.35)})),ps={...part,zone:$('two.w-plaits zone 2',{},()=>1)},v0=volume(w,ps,{flat:.055}),hgt=(h.ears||0)>.35?v0:$('spot.w-plaits',{v0},(x,y,z)=>v0(x,y,z)*(1-.82*Math.exp(-2*(1-(Math.abs(x)*.955+y*.10+z*.28))/.13)))/* close to the head where it passes above the ear: no shelf */
 const b=body(ctx,h,w,ps,{name:'plaits',ears:(h.ears||0)>.35,...sideWisps(S,{skip:$('hair.w-plaits skip',{h},q=>h.fringe&&q.rest[2]>1.02&&q.y>.45&&Math.abs(q.x)<.52),field:$('field.w-plaits',{A1,A0},(x,y,z,q,V)=>{if(q.side>0)A1(x,y,z,q,V);else A0(x,y,z,q,V)}),len:$('hair.w-plaits len',{K1,K0,S},q=>((q.side>0?arcTo(K1,q):arcTo(K0,q))*1.05+.14)*.9*S),stop:$('height.w-plaits stop',{K1,K0},(x,y,z,q)=>q.side>0?x*K1[0]+y*K1[1]+z*K1[2]>.988:x*K0[0]+y*K0[1]+z*K0[2]>.988),height:hgt})}),items=[],W=(h.size??.33)*S*Math.sqrt(w.thick)
 for(const s of[-1,1]){const front=h.front===undefined?s<0||ctx.rnd('plaitside')()<.6:h.front>=1||(h.front>0&&s<0);let pts;if(h.looped){pts=[];for(let i=0;i<=22;i++){const t=i/22,a=t*PI*1.9;pts.push(add(HD.on(s*1.75,-.52-.22*(1-Math.cos(a)),(.10+.05*Math.sin(t*PI))*S,true),HD.dir(0,0,1),.18*S*Math.sin(a)))}}else pts=hangLine(ctx,w,s,{length:h.length??2.9,front,gap:W*.42})
  items.push(...plait(pts,t=>W*mix(1.05,.62,t)*smooth(-.12,.05,t),{out:ctx.fig.chest.front,n:4200}));if(!h.looped){const e=pts[pts.length-1],d=unit(sub(e,pts[pts.length-3])),tail=[];for(let i=0;i<=8;i++)tail.push(add(e,d,i/8*.42*S));items.push({pts:tail,r:t=>W*.30*(.7+.6*Math.sin(t*2.4))*smooth(1.1,.6,t),n:700,ragged:.4,taper:.8,frizz:.3,flat:[1.1,.8]});if(h.ribbon!==false){b.meshes.push(...bow(ctx,add(e,ctx.fig.chest.front,W*.30),ctx.fig.chest.front,add(mul(d,-1),[0,1,0],1.4),(h.bowSize??.42)*S,h.ribbon||'#7a2f2b',{tails:.8}))}}else if(h.ribbon!==false)b.meshes.push(...bow(ctx,HD.on(s*1.72,-.42,.17*S,true),HD.dir(s*.9,0,.45),HD.dir(0,1,0),(h.bowSize??.5)*S,h.ribbon||'#7a2f2b'))}
 if(h.fringe)b.strands.push(...fringe(ctx,h,w,{length:.62}));b.strands.push(ropes(ctx,h,items,{name:'plaits',K:20}));return b}
/* Hair cut to fall over the forehead. length dm from the hairline, wide 0..1, curl 0..1, sweep -1..1. */
/* kinds of fringe: 'blunt' to the brows, 'wispy' thin, 'side' long and swept over, 'micro' high on the forehead, 'curtain' parted in the middle and falling to both cheekbones */
const FRINGES={straight:{length:.45,count:9500,thick:.07,sweep:0,plain:true}/* cut in one line above the brows, close and even */,blunt:{length:.60,count:8400,thick:.09,sweep:0},wispy:{length:.60,count:2500,thick:.05,sweep:.10},side:{length:.82,count:6200,thick:.10,sweep:1},micro:{length:.30,count:7000,thick:.06,sweep:0}}
const curtainFringe=(ctx,h,w)=>{const S=w.S,mid=(+h.part||0)*.12,C=ctx.fig.chest;return comb(ctx,h,{name:'curtain',count:5600,face:true,K:18,wander:.22+w.mess*.3,clump:.42,clumps:46,rise:.09,taper:.75,pinch:.4,wave:(h.wave||0)*.06,waveSize:.6,weight:$('weight.curtainFringe',{},(p,e)=>smooth(-.03,.03,e)*smooth(.50,.40,e)*smooth(.62,.48,Math.abs(p[0]))*(p[2]>.9?1:0)),setup:$('setup.curtainFringe',{mid},q=>{q.side=q.x>=mid?1:-1}),len:$('hair.curtainFringe len',{S},q=>(.98+.22*q.r-.25*Math.abs(q.x))*S),field:$('field.curtainFringe',{},(x,y,z,q,V)=>{V[0]=q.side*mix(1.35,.75,smooth(.75,.4,y));V[1]=-1;V[2]=y>.45?.5*y:0}),height:$('height.curtainFringe',{mid},(x,y,z)=>(.10+.11*smooth(.45,.85,y))*mix(.25,1,smooth(0,.22,Math.abs(x-mid)))),release:$('height.curtainFringe release',{},(x,y,z,q,s)=>y<.30&&s>.1),fall:$('hang.curtainFringe fall',{S,C},(p,q,s,V)=>{const a=s/S,k=smooth(.35,.75,a)*smooth(1.25,.9,a);V[0]+=C.right[0]*q.side*.55*k;V[2]+=C.right[2]*q.side*.55*k;const e=smooth(.95,1.2,a);V[0]+=C.right[0]*q.side*.8*e-C.front[0]*.3*e;V[2]+=C.right[2]*q.side*.8*e-C.front[2]*.3*e}),stiff:.62,gap:.03,pile:.10,ragged:.25})}
function fringe(ctx,h,w,o={}){const kind=h.fringeKind;if(kind==='curtain')return[curtainFringe(ctx,h,w)];return fringeCut(ctx,h,w,kind&&FRINGES[kind]?{...o,...FRINGES[kind],sweep:(FRINGES[kind].sweep||0)*((+h.part||0)<0?-1:1)*(kind==='side'?.75:1),curl:0}:o)}
function fringeCut(ctx,h,w,{length=.62,wide=.5,curl=0,sweep=0,count=6500,back=.42,thick=.10,uneven=0/* 0 cut to one line .. 1 thin, parted, every lock of its own length */,name='fringe',plain=false/* cut straight across, thick and even: no strands that part over the brow */}={}){const n=ctx.noise,lim=plain?w.HD.local(ctx.fig.near([0,Math.max(7.36,7.99-length),1.45]).at)[1]/w.S:0,zone=$('weight.fringeCut zone',{back,wide},(p,e)=>smooth(-.03,.03,e)*smooth(back+.05,back,e)*smooth(wide+.12,wide,Math.abs(p[0]))*(p[2]>.9?1:0));if(curl>.2)return[curls(ctx,h,w,{name:name+'c',zone,count:80,fibres:78,len:$('hair.fringeCut len',{length},q=>length*(.75+.5*q.r)+q.edge*.6),R:.045+.04*curl,turns:1.3,band:.06,field:$('field.fringeCut',{sweep},(x,y,z,q,V)=>{V[0]=x*.5+sweep*.8+(q.r-.5)*.8;V[1]=-1;V[2]=y>.3?.6*y:0}),height:$('height.fringeCut',{thick},(x,y,z)=>thick+.12),rise:.09,frizz:.5})];return[comb(ctx,h,{name,count,face:true,K:12,wander:plain?.04:.25+w.mess*.3,clump:plain?.03:.35+.30*uneven,clumps:plain?170:Math.round(mix(90,46,uneven)),...(plain?{life:.05,gather2:0,pinch:0,masses:{turn:.013,draw:.05,body:.030,pocket:.6,loose:1}}:{}),rise:.10,taper:plain?.35:.55+.35*uneven,ragged:.30*uneven,weight:$('weight.fringeCut',{back,wide},(p,e)=>smooth(-.03,.03,e)*smooth(back+.05,back,e)*smooth(wide+.12,wide,Math.abs(p[0]))*(p[2]>.9?1:0)),setup:$('setup.fringeCut',{length,n,uneven,plain,lim},q=>{q.side=undefined;q.cutAt=length*(.93+.10*n(q.x*9+5,7.7)+.05*q.r)*(1+uneven*(.55*(n(q.x*13+9,3.1)-.5)-.30*q.r));q.off=uneven*(n(q.x*10+3,1.7)-.5)*2.4;if(plain)q.cut2=lim+.012*q.r+.02*n(q.x*7,2.2)-.10*smooth(.35,.62,Math.abs(q.x))}),...(plain?{floor:$('hair.fringeCut floor',{},q=>q.cut2)}:{}),len:$('hair.fringeCut len 2',{plain,length,w},q=>plain?(length+.45+q.edge)*w.S:q.cutAt*w.S+(q.edge+.02)*.9),field:$('field.fringeCut 2',{plain,sweep},(x,y,z,q,V)=>{V[0]=x*(plain?.10:.55)+sweep*1.2+q.off;V[1]=-1;V[2]=y>.3?.6*y:0}),height:$('height.fringeCut 2',{thick},(x,y,z,q,s)=>(thick+.05*smooth(.5,.85,y))*smooth(-.1,.5,y+.25)),curl:curl*.06,curlSize:.22})]}

/* ---------- The 1600s and 1700s and the Empire: dressed hair of town women and gentry ---------- */
// 1625-80, town and gentry: flat over the head, a knot at the back, loose curls beside the cheeks to the jaw. curls 0..1.
STYLES['w-1650']=(ctx,h)=>{const w=start(ctx,h),HD=w.HD,S=w.S,part=partOf(ctx,h,false),K=unit([0,.20,-.98]),c=h.curls??.6,b=drawn(ctx,h,w,part,K,{name:'1650',vol:{flat:.05,side:.05},comb:{up:.2}}),items=coil(ctx,w,K,.28,{h0:.06}),r=ctx.rnd('1650side'),B=ctx.solid
 // Curls at the cheeks. Short frizzed ones fill the temple; before and over them single ringlets hang free, no two as long, as thick or as tightly wound, and air between their ends.
 const wide=mix(.7,1.25,r());for(const s of[-1,1]){const n=Math.round(mix(6,11,c)+2*(r()-.5));for(let i=0;i<n;i++){const f=(i+.15+.7*r())/n,az=s*mix(.74,1.85,f),e0=mix(.16,-.10,f)+.16*(r()-.5),at=HD.on(az,e0,(.045+.07*r())*S,true),top=HD.on(az*.97,e0+.20,.02*S,true),L=(.42+.50*r()+.22*f)*(.72+.5*c)*S,R=(.036+.036*r())*S*Math.sqrt(w.thick),bulge=(.05+.09*r())*wide*S,sway=(r()-.5)*.10*S,ph=r()*6,out=HD.dir(s*.93,0,.36*Math.cos(az)),pts=[];if(hidden(ctx,at))continue;pts.push(top,lerp(top,at,.55));for(let k=0;k<=10;k++){const t=k/10;let p=add(add(at,out,bulge*Math.sin(Math.min(1,t*1.25)*PI*.62)+sway*t*Math.sin(ph+t*2.4)),[0,-1,0],L*t);const need=.05*S+R*.8,g=B.at(...p);if(g<need)p=add(p,B.out(...p),need-g);pts.push(p)}items.push(ringlet(pts,R,2.4+2.2*r(),{r:t=>R*mix(.30,1.05,smooth(.0,.30,t))*smooth(1.25,.80,t),n:Math.round(260+240*r()),hand:s*(r()<.7?1:-1),up:HD.dir(0,0,1),cover:.62,phase:ph,tone:normal(r)*.7,ragged:.34,frizz:.24,taper:.7}))}}
 b.strands.push(ropes(ctx,h,items,{name:'1650k',K:26}),curls(ctx,h,w,{name:'1650',ears:true,zone:$('weight.w-1650 zone',{},(p,e)=>smooth(-.02,.04,e)*smooth(.42,.55,Math.abs(p[0]))*(p[2]>.40?1:0)*smooth(7.98,7.75,p[1])*smooth(.42,.2,e)),count:Math.round(40+34*c),fibres:64,K:14,KK:20,len:$('hair.w-1650 len',{},q=>.26+.42*q.r*q.r+.4*q.y),R:.058,turns:2.2,band:.09,field:$('field.w-1650',{},(x,y,z,q,V)=>{V[0]=0;V[1]=-1;V[2]=(.42-z)*1.2}),height:$('height.w-1650',{},(x,y,z,q,s)=>.07+.08*smooth(0,.5,s)+.05*q.r),rise:.12,frizz:.5}));return b}
// 1685-1712, gentry: soft hair piled over the brow in curls, one long lock on the shoulder. tall 0..1.
STYLES['w-1700']=(ctx,h)=>{const w=start(ctx,h),HD=w.HD,S=w.S,T=h.tall??.5,K=unit([0,.55,-.83]),b=drawn(ctx,h,w,null,K,{name:'1700',K:20,rise:.12,vol:{flat:.08,ring:mix(.10,.2,T),top:mix(.15,.45,T)},comb:{up:1},wander:.5}),items=coil(ctx,w,K,.30,{h0:.08}),up=$('field.w-1700 up',{},(x,y,z,q,V)=>{V[0]=x*.2;V[1]=.9;V[2]=-.5});b.strands.push(curls(ctx,h,w,{name:'1700',zone:$('weight.w-1700 zone',{},(p,e)=>smooth(-.01,.04,e)*smooth(.50,.35,e)*(p[2]>.85?1:0)*smooth(.62,.5,Math.abs(p[0]))),count:70,fibres:110,len:$('hair.w-1700 len',{},q=>.42+.3*q.r),R:.085,turns:1.5,band:.12,field:up,height:$('height.w-1700',{T,TOP},(x,y,z)=>.18+mix(.12,.45,T)*TOP(x,y,z)+.12),rise:.12,frizz:.3}));const pts=hangLine(ctx,w,h.side==='right'?-1:1,{from:[.55,-.55,-.55],length:2.0,front:true,gap:.10});for(const[a,l]of[[0,1],[.09,.86],[-.08,.72]])items.push(ringlet(pts.slice(0,Math.round(pts.length*l)).map(p=>add(p,HD.R,a*S)),.082*S,3.6*l,{n:520,hand:a<0?-1:1,frizz:.25,tone:a*4}));b.strands.push(ropes(ctx,h,items,{name:'1700k',K:22}));return b}
// 1720-65 simple dressed hair: brushed off the brow without a parting, soft and low, small curls at the back of the neck.
STYLES['w-1750']=(ctx,h)=>{if(h.powder)h={...h,col:h.powderCol||'#aaa297',grey:0,shine:.04};const w=start(ctx,h),HD=w.HD,part=partOf(ctx,h,false),K=unit(SPOT.high),b=drawn(ctx,h,w,part,K,{name:'1750',ears:0,vol:{flat:.07,front:.12,side:.08,crown:.05},rise:.09,comb:{up:.5}}),r=ctx.rnd('1750'),items=[...coil(ctx,w,K,.24,{h0:.10,tall:.14})]
 // rows of small curls behind the ears
 if(h.curls!==false)for(const s of[-1,1])for(let j=0;j<2;j++){const az=s*(1.95+.05*j),el=-.18-.26*j,c=HD.on(az,el,.11*w.S),f=HD.dir(Math.sin(az)*.2,-.10,1),pts=[0,.33,.66,1].map(t=>add(c,f,(t-.5)*.34*w.S));items.push(roll(pts,.088*w.S*Math.sqrt(w.thick),{n:900,up:HD.dir(Math.sin(az),0,Math.cos(az)),hand:s,phase:PI}))}
 b.strands.push(ropes(ctx,h,items,{name:'1750k',K:20}));return b}
// 1770-88 high dressed hair with side rolls. high 0..1; powder true makes it grey-white.
STYLES['w-1780']=(ctx,h)=>{if(h.powder)h={...h,col:h.powderCol||'#b9b2a6',grey:0,shine:.03};const w=start(ctx,h),HD=w.HD,S=w.S,H=h.tall??.4,part=null,K=unit([0,.30,-.95]),b=drawn(ctx,h,w,part,K,{name:'1780',width:.0038,count:32000,K:20,ears:0,rise:.30,vol:{flat:.10,top:mix(.28,.85,H),ring:mix(.16,.30,H),crown:mix(.05,.12,H),back:.12},comb:{up:1.2},wander:.35,clump:.45,gather:.28}),items=[],n=h.rolls??2
 for(const s of[-1,1])for(let j=0;j<n;j++){const el=.10-.30*j,az0=s*mix(1.30,1.45,j/2),R=(.115-.006*j)*S,pts=[];for(let i=0;i<=8;i++){const t=i/8;pts.push(HD.on(az0+s*t*.62,el-.16*t,(.13+.03*j)*S,true))}items.push(roll(pts,R,{n:1500,hand:s,roll:1.6,up:(t,p)=>unit(sub(p,HD.c)),phase:PI}))}
 // the back hair turned up in a loop
 const back=[];for(let i=0;i<=16;i++){const t=i/16;back.push(HD.on(PI,mix(.35,-.80,Math.sin(t*PI*.5)),mix(.10,.15,Math.sin(t*PI))*S))}items.push({pts:back,r:.17*S,flat:[.55,1.9],up:HD.dir(0,0,-1),n:3000,ragged:0,taper:.1});b.strands.push(ropes(ctx,h,items,{name:'1780k',K:20}));return b}
// 1785-97 "hedgehog": a wide cloud of loose curls, long ringlets on the shoulders.
STYLES['w-hedgehog']=(ctx,h)=>{if(h.powder)h={...h,col:h.powderCol||'#b9b2a6',grey:0,shine:.03};const w=start(ctx,h),HD=w.HD,S=w.S,k=w.thick,size=(h.tall??.5)*.5+.75,up=$('field.w-hedgehog up',{},(x,y,z,q,V)=>{V[0]=x*.4+q.side*.35;V[1]=.25+.2*z;V[2]=-.55+.9*smooth(.5,.9,z)*(y<.6?.3:0)}),b=body(ctx,h,w,null,{name:'hedge',count:15000,K:12,ears:0,rise:.28,clump:.6,clumps:240,wander:1.4,setup:$('setup.w-hedgehog',{},q=>{q.side=q.x>=0?1:-1}),len:$('hair.w-hedgehog len',{S,size},q=>.95*S*size),field:up,height:$('height.w-hedgehog',{FRONT,CROWN,k,size},(x,y,z)=>(.24+.24*FRONT(x,y,z)+.30*CROWN(x,y,z)+.24*TEMPLE(x,y,z))*k*size),curl:.045,curlSize:.26,frizz:.8,loose:.6}),items=[],r=ctx.rnd('hedge')
 b.strands.push(curls(ctx,h,w,{name:'hedge',zone:$('weight.w-hedgehog zone',{},(p,e)=>smooth(-.01,.05,e)*(p[1]>6.95?1:.0)*(1+1.4*smooth(.9,1.2,p[2]))),count:230,fibres:62,len:$('hair.w-hedgehog len 2',{size},q=>(.55+.35*q.r)*size),R:.062,turns:2.1,band:.07,field:up,height:$('height.w-hedgehog 2',{FRONT,CROWN,k,size},(x,y,z,q,s)=>(.30+.26*FRONT(x,y,z)+.34*CROWN(x,y,z)+.26*TEMPLE(x,y,z))*k*size),rise:.22,frizz:.25}))
 if(h.long!==false)for(let i=0;i<7;i++){const s=i%2?1:-1,az=s*(2.0+.17*i),st=HD.on(az,-.42,.14*S),front=i<4,pts=[st];let p=st;const C=ctx.fig.chest;for(let j=0;j<14;j++){p=add(p,unit([0,-1,0].map((v,a)=>v+C.front[a]*(front?.30:-.25)+C.right[a]*s*.12)),.13*S);const g=ctx.solid.at(...p);if(g<.12)p=add(p,ctx.solid.out(...p),.12-g);pts.push(p)}items.push(ringlet(pts,(.085+.02*r())*S,6+r()*1.5,{n:420,hand:s,tone:normal(r)*.6}))}
 b.strands.push(ropes(ctx,h,items,{name:'hedgelong',K:22}));return b}
// 1798-1822 Empire: small curls on the brow and temples, the rest swept up to a knot high at the back. band '#hex' winds a ribbon round.
STYLES['w-empire']=(ctx,h)=>{const w=start(ctx,h),HD=w.HD,S=w.S,part=partOf(ctx,h,0),K=unit(h.knot?SPOT[h.knot]:[0,.44,-.90]),b=drawn(ctx,h,w,part,K,{name:'empire',vol:{flat:.055,crown:.03},comb:{away:1.2,fade:.24,up:.15}});
 b.strands.push(ropes(ctx,h,coil(ctx,w,K,h.size??.29,{h0:.10,tall:.24,turns:2.4}),{name:'empknot',K:22}));if(h.curls!==false)b.strands.push(curls(ctx,h,w,{name:'emp',zone:$('weight.w-empire zone',{},(p,e)=>smooth(-.02,.03,e)*smooth(.24,.14,e)*(p[2]>.75?1:0)*smooth(.03,.10,Math.abs(p[0]))),count:58,fibres:84,len:$('hair.w-empire len',{},q=>.20+.30*q.r+.12*smooth(.3,.6,Math.abs(q.x))),R:.062,turns:1.25,band:.075,field:$('field.w-empire',{},(x,y,z,q,V)=>{V[0]=x*.6+q.side*.5*(q.r-.2);V[1]=-1;V[2]=.35}),height:$('height.w-empire',{},()=>.085),rise:.08,frizz:.42,wander:1.5}));if(h.band)b.meshes.push(...headband(ctx,w,h.band,{el:.98,back:.35,wide:.10}));return b}
/* A ribbon or slide-band round the head. el: height at the front, back: at the back (radians). */
function headband(ctx,w,col,{el=.95,back=.25,wide=.09,lift=.10,full=true}={}){const HD=w.HD,rows=[],mat=ctx.fabric('silk',{col,id:31});for(let j=0;j<=3;j++){const v=j/3-.5;rows.push([...Array(64).keys()].map(i=>{const a=i/64*2*PI,e=mix(back,el,.5+.5*Math.cos(a))+(1-Math.abs(Math.cos(a)))*.05;return HD.on(a,e+v*wide*1.15,(lift+.012-.05*v*v)*w.S)}))}return[SI.grid(rows,{closed:true,mat})]}
// 1825-40: centre parting, curls or loops at the sides, a standing knot on the crown. side 'curls'|'loops'|'plain'.
STYLES['w-1830']=(ctx,h)=>{const w=start(ctx,h,{nape:.17}),HD=w.HD,S=w.S,part=partOf(ctx,h,0)||partOf(ctx,{...h,part:0},0)/* it cannot be made without a parting */,K=unit(SPOT.crown),side=h.side||'curls',b=drawn(ctx,h,w,part,K,{name:'1830',vol:{flat:.05},gather:.2,part,comb:{away:1.9,fade:.42,drop:0},wander:.12,field:(()=>{const back=toKnot(K,{part:null,free:true}),[fr0,fr1]=[-1,1].map(s=>toKnot([s*.92,.12,.36],{part,away:1.2,fade:.4}));return $('field.w-1830',{back,fr1,fr0},(x,y,z,q,V)=>{if(!q.front)back(x,y,z,q,V);else if(q.side>0)fr1(x,y,z,q,V);else fr0(x,y,z,q,V)})})(),setup:$('setup.w-1830',{},q=>{q.cross=q.z-.24-.02*Math.sin(q.x*9);q.front=q.cross>0&&q.y>-.12}),skip:$('hair.w-1830 skip',{},q=>q.y>.1&&Math.abs(q.cross)<.006),dense:$('place.w-1830 dense',{},p=>1+2.6*Math.exp(-(((p[2]-.665)/.07)**2))*smooth(7.4,7.7,p[1])),partAt:$('spot.w-1830 partAt',{part},(x,y,z)=>Math.min(mix(1,Math.abs(part.side(x,z)),part.zone(y,z)),mix(1,Math.abs(z-.24-.02*Math.sin(x*9)),smooth(.0,.2,y)))),stop:$('height.w-1830 stop',{K,near},(x,y,z,q,s)=>q.front?Math.abs(x)*.92+y*.12+z*.36>.985:near(K,.2)(x,y,z)),len:$('hair.w-1830 len',{K,S},q=>(q.front?angle(unit([.92*q.side,.12,.36]),q.x,q.y,q.z)*.95+.06:arcTo(K,q)*.95+.1)*S)}),items=[],r=ctx.rnd('1830')
 // the knot: a rope wound into a standing loop
 const c=HD.world(...K,HD.skin(...K)+.02*S);if(!hidden(ctx,c)){const U=HD.dir(...K),X=HD.dir(1,0,0),Z=HD.dir(0,.2,1),T=(h.tall??.5)*.5+.75;items.push(...coil(ctx,w,K,.27,{h0:.06,tall:.10,turns:1.7,n:2200}));const ring=[];for(let i=0;i<=30;i++){const q=-.35+i/30*(PI+.7),R=.30*S*T;ring.push(add(add(add(c,X,-Math.cos(q)*R),Z,.03*S*Math.sin(q*2)),U,.06*S+Math.sin(q)*R*1.25))}items.push(...plait(ring,.21*S*Math.sqrt(w.thick),{out:Z,n:3000}));for(const k of[-1,1]){const pts=[];for(let i=0;i<=14;i++){const q=i/14*PI,R=.17*S*T;pts.push(add(add(add(c,X,k*(.12*S+.20*S*Math.sin(q))),Z,-Math.cos(q)*R*.8-.04*S),U,.06*S+Math.sin(q)*R*1.1))}items.push({pts,r:.075*S*Math.sqrt(w.thick),flat:[1.5,.7],up:mul(X,k),n:1000,twist:.25,ragged:0,taper:.1})}}
 for(const s of[-1,1]){if(side==='curls'){/* Barrel curls in a bunch at each temple, wound round the finger and set side by side: they stand off the head, look past each other, some show their hollow, and one or two smaller ones hang lower. No two bunches are the same. */
   const n=5+Math.floor(r()*3),big=.80+.35*r(),wide=r()*.10;for(let i=0;i<n;i++){const row=i<Math.ceil(n/2)?0:1,k=row?i-Math.ceil(n/2):i,az=s*(.70+.24*k+.12*row+.06*(r()-.5)+wide),el=(row?-.10:.26)-.05*k+.10*(r()-.5),R=(.115+.030*r())*big*S*Math.sqrt(w.thick)*(row?.86:1),long=(.30+.14*r())*S,c=HD.on(az,el,(.115+.05*r()+.03*row)*S+R*.5,true),ax=unit(HD.dir(s*(.30+.5*r()),-.55-.5*r(),.55*(r()<.75?1:-.5))),pts=[-.5,-.17,.17,.5].map(t=>add(c,ax,t*long));items.push(roll(pts,R,{n:1150,hand:s*(r()<.8?1:-1),up:unit(sub(c,HD.c)),phase:PI*(.6+.8*r()),cover:.14,roll:1.55+.4*r(),frizz:.16,tone:(i%2?-.75:.65)+normal(r)*.35,ragged:.12}))}
   for(let i=0;i<2+Math.floor(r()*2);i++){const az=s*(.95+.20*i+.08*r()),e0=-.14-.08*r(),pts=[];for(let k=0;k<=8;k++){const f=k/8;pts.push(HD.on(az+s*.06*f,e0-(.26+.16*r())*f,(.09+.03*Math.sin(f*PI))*S,false))}items.push(ringlet(pts,(.055+.018*r())*S*Math.sqrt(w.thick),2.2+r(),{n:420,hand:s,up:HD.dir(0,0,1),cover:.6,phase:r()*6,tone:normal(r)*.6}))}}
  else if(side==='loops'){const pts=[];for(let i=0;i<=30;i++){const t=i/30,a=.5+t*(2*PI+.5),e=smooth(.10,0,t)+smooth(.90,1,t);pts.push(HD.on(s*(1.42-.27*Math.sin(a)),-.10+.30*Math.cos(a),(.125-.09*e)*S,true))}items.push(...plait(pts,.19*S,{out:HD.dir(s,0,.25),n:2600}))}}
 b.strands.push(ropes(ctx,h,items,{name:'1830k',K:20}));return b}
// 1865-82: hair combed up and back from the brow, a crown of plaits or a big coil at the back. top 'plait'|'coil', long true: a thick plait down the back over one shoulder.
STYLES['w-1870']=(ctx,h)=>{const w=start(ctx,h),HD=w.HD,S=w.S,part=partOf(ctx,h,0),K=unit([0,.62,-.78]),b=drawn(ctx,h,w,part,K,{name:'1870',vol:{flat:.07,ring:.09,crown:.06,back:.05},comb:{away:.9,fade:.20,up:.35},rise:.09,gather:.3}),items=[],W=.27*S*Math.sqrt(w.thick);if((h.top||'plait')==='plait'){const A=HD.dir(1,0,0),N=HD.dir(0,.80,-.60),B=cross(N,A),c=HD.world(...unit([0,.80,-.60]),HD.skin(...unit([0,.80,-.60]))+.14*S);if(!hidden(ctx,c))for(const[R,o]of[[.50,.02],[.24,.09]]){const pts=[];for(let i=0;i<=40;i++){const a=i/40*2*PI*1.02-PI/2;pts.push(add(add(add(c,A,Math.cos(a)*R*S*1.12),B,Math.sin(a)*R*S),N,(o-.55*R*R)*S))}items.push(...plait(pts,W,{out:N,n:R>.3?5200:2600}))}}else items.push(...coil(ctx,w,[0,.52,-.85],.46,{turns:2.6,rope:.32,h0:.10,tall:.20,n:5200}))
 if(h.long){const pts=hangLine(ctx,w,h.long===true?-1:h.long,{from:[.55,-.50,-.66],length:2.6,front:true,gap:.14});items.push(...plait(pts,t=>W*1.25*mix(1.05,.7,t),{out:ctx.fig.chest.front,n:5200}))}
 b.strands.push(ropes(ctx,h,items,{name:'1870k',K:20}));return b}
// 1880-96: a frizzed or curled fringe, ears free, the rest smooth to a knot high at the back.
STYLES['w-1890']=(ctx,h)=>{const w=start(ctx,h),HD=w.HD,S=w.S,K=unit(h.knot?SPOT[h.knot]:[0,.62,-.78]),b=drawn(ctx,h,w,null,K,{name:'1890',vol:{flat:.07,front:.05,side:.04,crown:.04},comb:{up:.3},wander:.35,clump:.4}),c=h.curl??.6;b.strands.push(ropes(ctx,h,coil(ctx,w,K,h.size??.30,{h0:.08,tall:.22,turns:2.3}),{name:'1890knot',K:22}));
 const zone=$('weight.w-1890 zone',{},(p,e)=>smooth(-.03,.02,e)*smooth(.24,.10,e)*(p[2]>.98?1:0)*smooth(.60,.46,Math.abs(p[0]))),fl=$('field.w-1890 fl',{},(x,y,z,q,V)=>{V[0]=x*.7+(q.r-.5)*1.7;V[1]=-.9;V[2]=.5});b.strands.push(comb(ctx,h,{name:'1890frizz',face:true,count:1300,K:10,wander:2.2,clump:.35,clumps:120,weight:zone,setup:$('setup.w-1890',{},q=>{q.side=undefined}),len:$('hair.w-1890 len',{S},q=>(.16+.22*q.r)*S),field:fl,height:$('height.w-1890',{},()=>.10),rise:.09,curl:.030*(.6+c),curlSize:.15,frizz:1.2,width:.0015,pale:1.05}));b.strands.push(curls(ctx,h,w,{name:'1890',zone,count:Math.round(30+44*c),fibres:46,len:$('hair.w-1890 len 2',{},q=>.20+.22*q.r),R:.046+.016*c,turns:1.15,band:.07,field:fl,height:$('height.w-1890 2',{},()=>.11),rise:.09,frizz:.6,width:.0019}));return b}
/* 1895-1912: hair raised in a soft full roll round the face, knot on top. full 0..1 how big; part 0 gives the parted form of 1905-10 with puffs at the sides. */
STYLES['w-pompadour']=(ctx,h)=>{const w=start(ctx,h),HD=w.HD,S=w.S,F=h.full??.45,wv=h.wave??.5,part=partOf(ctx,h,false),K=unit(h.knot?SPOT[h.knot]:part?[0,.50,-.86]:[0,.94,-.34]),g=mix(.6,1.25,F),b=drawn(ctx,h,w,part,K,{name:'pomp',width:.0036,count:33000,K:21,ears:h.ears??(part?.3:0),rise:part?.12:.075,set:setWave(w,part,.045*wv,.55,.02*wv,{from:.25}),vol:part?{flat:.09,ring:.10*g,side:.30*g,crown:.10*g,back:.10*g}:{flat:.10,ring:.30*g,top:.09*g,crown:.05*g,back:.12*g,nape:.03},comb:part?{away:1.5,fade:.30,drop:.25,dropTo:.25}:{up:.8},wander:.55,clump:.30,gather:.2,frizz:.22,loose:1.4});
 b.strands.push(ropes(ctx,h,coil(ctx,w,K,h.size??.31,{h0:part?.12:.15,tall:.24,turns:2.2}),{name:'pompknot',K:22}));return b}
// 1910-22: low soft waves over the tops of the ears, side or centre parting, knot at the nape. ribbon '#hex' worn round the brow.
STYLES['w-1915']=(ctx,h)=>{const w=start(ctx,h),HD=w.HD,part=partOf(ctx,h,.5),K=unit(SPOT.nape),A=(h.wave??.5),b=drawn(ctx,h,w,part,K,{name:'1915',K:22,ears:h.ears??1,vol:{flat:.085,side:.10,front:.04,crown:.04,back:.05,tuck:[-.48,.02]},comb:{away:1.3,fade:.40,drop:.80,dropTo:-.10},rise:.10,wander:.3,clump:.3,frizz:.12,set:setWave(w,part,A*.060,.50,A*.035)});b.strands.push(ropes(ctx,h,coil(ctx,w,[0,-.38,-.92],(h.size??.33)*1.12,{turns:2.1,h0:.10,wide:1.25,tall:.20,n:4600}),{name:'1915knot',K:22}));if(h.ribbon)b.meshes.push(...headband(ctx,w,h.ribbon,{el:.62,back:-.05,wide:.16,lift:.15}));return b}
/* Waves pressed into the hair in rows that run round the head, as tongs, combs and setting lotion make them. amp dm sideways, len dm from crest to crest, ridge dm outwards.
   Written by place on the head, so that neighbouring hairs bend together. */
function setWave(w,part,amp,len,ridge,{from=.08,phase=0}={}){return $('set.setWave',{part,len,phase,from,amp,ridge},(x,y,z,arc,V)=>{const px=part?part.line(clamp(z,-.5,1)):0,X=Math.abs(x-px),low=Math.max(0,-y),yy=Math.max(0,y),side=Math.atan2(X,yy+.35),back=smooth(.1,-.7,z),u=(mix(side,Math.acos(clamp(yy/.95,0,1))*1.05,back)+low)*.92/len*2*PI+.8*z+phase,g=smooth(from,from+.26,arc);V[0]=Math.sin(u)*amp*g;V[1]=(Math.pow(.5+.5*Math.cos(2*u+.6),1.4)-.3)*ridge*g})}

/* ---------- 1920 to today: hair that hangs ---------- */
/* Combed down from the crown and off the parting. back: how far the front hair is led off the face. */
const falling=({part=null,W=[0,.93,-.36],away=1.4,fade=.45,back=.45,down=.5,sweep=0,guard=2.4}={})=>{W=unit(W);return $('field.falling',{W,part,away,fade,back,guard,down,sweep},(x,y,z,q,V)=>{const d=x*W[0]+y*W[1]+z*W[2];let a=x*d-W[0],b=y*d-W[1],c=z*d-W[2];const l=Math.hypot(a,b,c)||1;a/=l;b/=l;c/=l
 if(part){const f=part.zone(y,z);a+=q.side*away*Math.exp(-Math.abs(part.side(x,z))/fade)*f;c-=(back+.25*Math.exp(-Math.abs(part.side(x,z))/fade))*smooth(-.1,.6,z)*f}
 c-=back*smooth(.25,.85,z)*smooth(.10,.45,Math.abs(x));c-=guard*smooth(.50,.80,z)*smooth(.62,.34,y)*smooth(.05,.3,Math.abs(x));b-=down*smooth(.6,-.1,y);a+=sweep*smooth(.2,.8,z);V[0]=a;V[1]=b;V[2]=c})}
// How long a hair from here must be to reach `floor` (head axes, dm on a grown head) when combed over the side.
const reach=(q,floor)=>Math.max(0,Math.asin(clamp(q.y,-1,1)))*.98+Math.abs(q.z)*.12+.20-floor+Math.min(0,q.y)*.9
/* Everything that hangs: o adds to the comb: floor, tips, release height, front (share that lies before the shoulders), wave ... */
function hanging(ctx,h,w,part,o){return body(ctx,h,w,part,hangOptions(ctx,w,part,o))}
function hangOptions(ctx,w,part,o){const S=w.S,C=ctx.fig.chest,fl=o.floor,floor=typeof fl==='function'?fl:$('hair.even',{fl},()=>fl),ry=o.releaseY??.04,jit=o.even??.05,fr0=o.front??0,n=ctx.noise;const setup=$('setup.hangOptions setup',{o,fr0,jit,n},(q,r)=>{const fr=o.behind&&q.x*o.behind>-.05?0:fr0/* behind: on this side it has all been put back over the shoulder */;q.e0=undefined;q.j=(r()-.5)*2*jit+(n(q.x*6+20,q.z*6+3)-.5)*2*jit;q.fwd=fr>0&&q.z>mix(.45,-.35,fr)+(n(q.x*5,q.y*5+q.z*5)-.5)*.25;/* how far forward this hair wants to lie: a broad fall of hair, not one thin lock */q.aim=mix(.12,.85,smooth(mix(.45,-.35,fr)-.1,.75,q.z))+(r()-.5)*.16;o.setup2?.(q,r)})
 return {K:19,count:30000,clump:.22,ears:true,field:falling({part,...o.comb}),height:(v=>o.ears===false?v:$('spot.hangOptions',{v},(x,y,z)=>v(x,y,z)+.045*EARS(x,y,z)))(volume(w,part,o.vol)),rise:.12,release:$('height.hangOptions release',{ry},(x,y,z,q,s)=>y<ry&&s>.03),pile:.13,gap:.02,stiff:.55,fall:$('hang.hangOptions fall',{w,S,C},(p,q,s,V)=>{const c=w.HD.c,dy=(c[1]-p[1])/S;if(dy>.45){const rx=p[0]-c[0],rz=p[2]-c[2],lx=(rx*C.right[0]+rz*C.right[2])/S,lz=(rx*C.front[0]+rz*C.front[2])/S,sd=lx>0?1:-1,g=smooth(.45,.9,dy)*smooth(2.4,1.7,dy),ff=q.fwd?1.1*smooth(q.aim,q.aim-.4,lz):-1.1*smooth(-.75,-.35,lz),li=-1.5*smooth(q.fwd?.72-.3*q.aim:.50,1.10,Math.abs(lx));for(let k=0;k<3;k++)V[k]+=(C.front[k]*ff+C.right[k]*sd*li)*g}}),...o,setup,floor:$('hair.hangOptions floor',{floor},q=>floor(q)+q.j),len:$('hair.hangOptions len',{floor,o,S},q=>(reach(q,floor(q))+.12+(o.tips?(o.tips.turn??2)*o.tips.r*1.1:0))*S*1.04)}}
/* 1920-39, and again later: the bob. length dm below the ear-lobe (0 ear-lobe, .35 jaw, .6 chin); part; fringe true; wave 0..1; shingle true: clipped close up the nape; tips 'in'|'out'|'straight'. */
/* How the ends turn: ends, or the old word tips when it does not name a colour. */
const endsOf=h=>h.ends||(typeof h.tips==='string'&&h.tips[0]!=='#'?h.tips:'')
const BOB=(d)=>(ctx,h)=>{h={...d,...h};const w=start(ctx,h),S=w.S,part=partIn(ctx,h,.7),len=h.length??.25,wv=h.wave??.0,base=-.60-len,ends=endsOf(h),tips=ends==='straight'?null:{r:ends==='out'?.16:.22,turn:ends==='out'?1.5:1.15,out:ends==='out'},f=h.fringe,noF=$('hair.fringed',{f},q=>f&&q.rest[2]>1.0&&q.y>.45&&Math.abs(q.x)<.50),vol=h.volume??.5
 const b=hanging(ctx,h,w,part,{name:'bob',trimmed:true,K:wv?25:20,floor:$('hair.BOB floor',{h,base},q=>h.shingle?mix(base,-.42,smooth(.05,-.45,q.z)):base+(h.slant||0)*q.z),tips:h.shingle?null:tips,skip:noF,vol:{flat:mix(.07,.13,vol),side:mix(.03,.10,vol),crown:mix(.03,.14,vol),back:mix(.02,.08,vol)},comb:{back:f?.18:.38,away:1.5},wander:.18+.4*w.mess,clump:.24,set:wv?setWave(w,part,wv*.060,.44,wv*.042):null,count:h.shingle?26000:31000,even:h.shingle?.10:.03,releaseY:h.shingle?-.22:.04})
 if(h.shingle)b.strands.push(comb(ctx,h,{name:'nape',count:5200,K:7,len:$('hair.BOB len',{S},q=>(.10+.10*q.r)*S),wander:.4,clump:.2,ears:false,weight:$('weight.BOB',{},(p,e)=>smooth(-.01,.10,e)*(p[2]<.42&&p[1]<7.25?1:0)),field:$('field.BOB',{},(x,y,z,q,V)=>{V[0]=-x*.3;V[1]=-1;V[2]=0}),height:$('height.BOB',{},()=>.03)}))
 if(f)b.strands.push(...fringe(ctx,h,w,{length:h.fringeLength??.60,wide:.52,count:7500,sweep:h.sweep||0,thick:.09}));b.meshes.push(...trim(ctx,h,w));return b}
/* What girls and women wear in it: ribbon '#hex' a bow at the parting side or on top (bowAt 'side'|'top'), slide '#hex' a hair slide, band '#hex' a band. */
function trim(ctx,h,w){const HD=w.HD,S=w.S,m=[];if(h.ribbon){const top=h.bowAt==='top',s=(h.part||.7)>0?-1:1,az=top?0:s*.95,el=top?1.25:.98,lift=(h.bowLift??.17)*S;m.push(...bow(ctx,HD.on(az,el,lift,true),top?HD.dir(0,.35,1):HD.dir(s*.55,.55,.75),top?HD.dir(0,1,-.2):HD.dir(-s*.3,1,0),(h.bowSize??.75)*S,h.ribbon,{tails:top?.0:.35,droop:.10,band:.30,fabric:h.ribbonCloth||'silk'}))}
 if(h.slide){const s=(h.part||.7)>0?-1:1,pts=[];for(let i=0;i<=8;i++)pts.push(HD.on(s*mix(.62,.98,i/8),mix(.80,.66,i/8),.125*S,true));const t=SI.tube(pts,.020*S,{sides:8,mat:ctx.fabric('metal',{col:h.slide,id:31})});m.push(t)}if(h.band)m.push(...headband(ctx,w,h.band,{el:.92,back:-.35,wide:.10,lift:.145}));return m}
STYLES['w-bob']=BOB({})
STYLES.grown=(ctx,h)=>SI.grown.loose(ctx,h)
STYLES['grown-short']=(ctx,h)=>SI.grown.short(ctx,h)
STYLES['w-girl-bob']=BOB({fringe:true,length:.06,part:0,volume:.35,mess:.2})
STYLES['w-1920']=BOB({wave:.7,shingle:true,length:.02,part:.75,volume:.4})
/* small sausage curls laid along the lower edge of the hair from ear to ear round the neck */
function edgeCurls(ctx,w,{el=-.62,R=.085,n=11,az0=1.25,h0=.10,rows=1,out=1,name='edge'}={}){const HD=w.HD,S=w.S,r=ctx.rnd('edge'+name),it=[];for(let j=0;j<rows;j++)for(const s of[-1,1])for(let i=0;i<n/2;i++){const a=s*mix(az0+.10*j,PI-.10,(i+.2+.5*r())/(n/2)),e=el+(r()-.5)*.10+j*.16,l=(.24+.12*r())*S,c=HD.on(a,e,(h0+.03*r())*S,true),t=HD.dir(Math.cos(a),(r()-.5)*.7,-Math.sin(a)),pts=[-.5,-.2,.2,.5].map(k=>add(c,t,k*l));it.push(roll(pts,R*(.8+.5*r())*S*Math.sqrt(w.thick),{n:560,hand:s*out*(1),up:HD.dir(Math.sin(a),0,Math.cos(a)),phase:PI,cover:.14,tone:normal(r)*.7,frizz:.2,roll:1.4}))}return it}
// 1930-42: waves set close to the head from a side parting, small curls round the neck.
STYLES['w-1930']=(ctx,h)=>{h={wave:.8,...h};const w=start(ctx,h),part=partIn(ctx,h,.75),wv=h.wave,b=hanging(ctx,h,w,part,{name:'1930',K:25,floor:$('hair.w-1930 floor',{},q=>-.62),comb:{back:.60,away:1.5,fade:.55},vol:{flat:.075,side:.05,back:.03,crown:.02},releaseY:-.50,set:setWave(w,part,wv*.070,.44,wv*.050),wander:.12,clump:.40,rise:.10,even:.06});b.strands.push(ropes(ctx,h,edgeCurls(ctx,w,{el:-.58,n:h.curls??13,rows:2,R:.080,az0:1.45,h0:.07}),{name:'1930c',K:18}));b.meshes.push(...trim(ctx,h,w));return b}
// 1938-50: hair rolled up off the brow on the full side, combed behind the ears, to the shoulders with the ends turned under. roll 0..1, length dm below the lobe.
STYLES['w-1940']=(ctx,h)=>{const w=start(ctx,h),HD=w.HD,S=w.S,part=partIn(ctx,h,.75),ps=(h.part??.75)>=0?1:-1,R=h.roll??.6,wv=h.wave??.7,bumpL=bump([-ps*.38,.74,.56],.40),bumpR=bump([ps*.62,.62,.45],.26),v0=volume(w,part,{flat:.085,side:.04,crown:.05,back:.05}),opt={name:'1940',K:27,count:28000,floor:-.56-(h.length??.50),comb:{back:.95,away:1.1,fade:.42,guard:3.2},height:$('height.w-1940',{v0,R,bumpL,bumpR,w},(x,y,z,q)=>v0(x,y,z)+(.25*R*bumpL(x,y,z)+.12*R*bumpR(x,y,z))*w.thick),rise:.10,wander:.25,clump:.26,set:setWave(w,part,wv*.060,.60,wv*.035,{from:.3}),front:h.front??0,pile:.16,even:.07},b=hanging(ctx,h,w,part,{...opt,floor:opt.floor+.14,tips:{r:.15,turn:4.2}});b.meshes.push(...trim(ctx,h,w));return b}
/* 1946-95: short permanent wave: waved on top, small brushed-out curls round the sides and neck. tight 0..1 (older women's small curls .8), volume 0..1, length dm below the lobe (-.2 .. .2), ears true: over the ear tops. */
const PERM=d=>(ctx,h)=>{h={...d,...h};const w=start(ctx,h,{nape:.17}),S=w.S,HD=w.HD,part=partOf(ctx,h,.65,{end:.10}),tt=h.tight??.3,vol=h.volume??.5,ears=h.ears!==false,V0=volume(w,part,{flat:mix(.09,.17,vol),ring:mix(.02,.09,vol),crown:mix(.03,.12,vol),back:.05,side:.05}),comb={back:.85,away:1.2,down:.4,W:part?[0,.93,-.36]:[.18,.52,.83]},wv=h.wave??mix(.9,.6,tt),b=hanging(ctx,h,w,part,{name:'perm',K:22,count:24000,ears,...(tt<.5?{floor:$('hair.PERM floor',{h},q=>-.40-(h.length??-.08)-.10*smooth(-.30,.15,q.z)+.10*Math.min(0,q.z)),tips:{r:.115,turn:2.5},releaseY:-.26}/* the ends turn under, into the hair behind: no blunt edge beside the cheek */:{floor:$('hair.PERM floor 2',{h},q=>-.42-(h.length??-.08)+.10*q.z),releaseY:-.42}),comb,height:V0,rise:.12,clump:.40,wander:.45,frizz:.22+.2*tt,set:setWave(w,part,wv*.070,mix(.50,.34,tt),wv*.050),even:.11}),fld=falling({part,...comb}),low=mix(7.62,8.6,smooth(.35,.75,tt));
 b.strands.push(curls(ctx,h,w,{name:'perm',zone:$('weight.PERM zone',{low},(p,e)=>smooth(.0,.06,e)*smooth(low+.12,low-.12,p[1])*(1+.6*smooth(.3,.0,e))*smooth(6.82,7.04,p[1]))/* nothing long down the neck: it showed past the far cheek as a dark spot */,count:Math.round(mix(150,330,tt)),fibres:Math.round(mix(105,62,tt)),len:$('hair.PERM len',{tt},q=>mix(.40,.27,tt)*(.8+.5*q.r)),R:mix(.080,.056,tt),turns:mix(1.05,1.25,tt),band:mix(.15,.095,tt),ears,field:fld,height:$('height.PERM',{V0},(x,y,z)=>V0(x,y,z)+.045),rise:.09,frizz:.42,wander:1.3,KK:15}));b.meshes.push(...trim(ctx,h,w));return b}
STYLES['w-1950']=PERM({tight:.15,volume:.45})
STYLES['w-grey-perm']=PERM({tight:.8,volume:.5,grey:.9,mess:.2,part:false})
/* 1958-69: backcombed, smooth outside. tall 0..1, tips 'out'|'in', length dm below the lobe, fringe true: swept to one side. */
STYLES['w-1960']=(ctx,h)=>{const w=start(ctx,h),part=partOf(ctx,h,false),T=h.tall??.6,out=endsOf(h)==='out',b=hanging(ctx,h,w,part,{name:'1960',width:.0036,floor:-.62-(h.length??.12),tips:out?{r:.21,turn:1.75,out:true}:{r:.20,turn:1.9},comb:{W:[.20,.50,.84],back:.8,away:.9,fade:.35,down:.55,guard:3},vol:{flat:.13,crown:mix(.16,.42,T),top:mix(.08,.20,T),ring:.07,side:.06,back:mix(.10,.20,T)},rise:.20,wander:.22,clump:.40,pile:.18,even:out?.09:.03,skip:$('hair.w-1960 skip',{h},q=>h.fringe&&q.rest[2]>1.05&&q.y>.5&&Math.abs(q.x)<.40)});if(h.fringe)b.strands.push(...fringe(ctx,h,w,{length:.55,sweep:.8,thick:.14,wide:.42}));b.meshes.push(...trim(ctx,h,w));return b}
/* 1966 to today: long hair. length dm below the lobe (.9 shoulder, 1.6 chest), front 0..1 how much lies before the shoulders, wave, curl 0..1, fringe, tips. */
/* Loose hair moves as one: many fine hairs share a few broad waves, and the ends thin out. Only a real perm (curl above .6) is made of corkscrews. */
const LONG=d=>(ctx,h)=>{h={...d,...h};const w=start(ctx,h),part=partIn(ctx,h,0),vol=h.volume??.4,soft=h.curl&&h.curl<=.6?h.curl:0;if(soft)h={...h,curl:0,wave:clamp((h.wave||0)+soft*1.5),lightFringe:true};const opt={name:'long',count:33000,K:24,floor:$('hair.LONG floor',{h},q=>-.60-(h.length??1.5)+(h.layers||0)*(.5*smooth(.2,.9,q.z))),front:h.front??.6,behind:h.behind,comb:{back:h.fringe?.25:.42,away:1.5},vol:{flat:mix(.06,.12,vol),crown:mix(.01,.14,vol),side:mix(.02,.09,vol),back:mix(.02,.08,vol)},wander:.22+.5*w.mess,clump:.26,wave:(h.wave||0)*.085,waveSize:h.waveSize??1.05,waveMix:.42,curl:(h.curl||0)*.075,curlSize:h.curlSize??.42,frizz:.10+(h.curl||0)*.35+w.mess*.3,tips:endsOf(h)==='out'?{r:.22,turn:1.7,out:true}:endsOf(h)==='in'?{r:.25,turn:1.6}:null,even:h.even??.22,ragged:.30,pile:.17,taper:.85,skip:$('hair.LONG skip',{h},q=>h.fringe&&q.rest[2]>1.0&&q.y>.45&&Math.abs(q.x)<.48),releaseY:h.releaseY??.04},b=hanging(ctx,h,w,part,h.curl?{...opt,count:15000,frizz:1.0,clump:.6,clumps:300,wave:.035,waveSize:.5}:opt);if(h.curl)b.strands.push(longCurls(ctx,h,w,part,opt));if(h.fringe)b.strands.push(...fringe(ctx,h,w,{length:h.fringeLength??(h.lightFringe?.56:.62),wide:.46,sweep:h.sweep||(h.lightFringe?.45:0),count:h.lightFringe?3400:5200,thick:h.lightFringe?.05:.08,curl:h.curl?.7:0}));b.meshes.push(...trim(ctx,h,w));return b}
// Curly or permed long hair: a few hundred corkscrew locks that hang as the plain hair does.
function longCurls(ctx,h,w,part,o,{n:N=h.curls||270,R:R0=0,size=h.curlSize||.48,from=0,fibres=92,band=.075,frizz=.55}={}){const n=ctx.noise,r=ctx.rnd('longcurls'),S=w.S,HD=w.HD,full=hangOptions(ctx,w,part,o),K=full.K=20,root=rootsOf(ctx,HD,$('weight.longCurls',{h},(p,e)=>smooth(-.01,.06,e)*(h.fringe&&p[2]>1.0&&p[1]>7.75?0:1)),r),tmp=new Float32Array(K*3),items=[];for(let i=0;i<N;i++){const q=root();q.u=.45+.55*r();q.r=r();q.side=part?(part.side(q.x,q.z)>=0?1:-1):q.x>0?1:-1;full.setup(q,r);if(ctx.covers.length&&ctx.covered(add(q.at,sub(q.at,HD.c),.05))>0)continue;march(ctx,HD,full,q,tmp,0);const pts=[];let L=0;for(let k=0;k<K;k++){const p=[tmp[k*3],tmp[k*3+1],tmp[k*3+2]];if(k){if(HD.local(p)[1]<full.floor(q)*S&&k>3)break;const l=len(sub(p,pts[pts.length-1]));if(l<1e-4)break;L+=l}pts.push(p)}if(pts.length<4)continue;const R=(R0?R0*(.75+.5*r()):(.055+.050*r())*(.55+.7*(h.curl||.6)))*S,turns=Math.max(1.2,L/(size*S*(.8+.7*r())));items.push({pts,r:from?t=>R*mix(.30,1,smooth(from-.15,from+.25,t))*smooth(1.25,.8,t):t=>R*smooth(-.1,.25,t)*mix(.9,1.15,t),ring:turns,hand:(r()<.12?-1:1)*(q.x>0?1:-1),band:band*S,n:fibres,cover:Math.min(1,2.6/turns),ragged:.15,taper:.7,frizz,tone:normal(r)*.8})}return ropes(ctx,h,items,{name:'longcurls',K:20})}
STYLES['w-long']=LONG({})
STYLES['w-1985']=LONG({length:.80,curl:.8,curlSize:.46,volume:1.4,front:.5,part:.4,mess:.5,fringe:true,sweep:.4,layers:.6,fringeLength:.5})
// 1972-86: cut in layers, the sides blown back off the face like wings. length dm below the lobe.
STYLES['w-feathered']=(ctx,h)=>{const w=start(ctx,h),part=partIn(ctx,h,.15),b=hanging(ctx,h,w,part,{name:'feather',count:32000,floor:$('hair.w-feathered floor',{h},q=>-.55-(h.length??.75)*mix(1,.25,smooth(.05,.75,q.z))),tips:{r:.34,turn:1.35,out:true},comb:{back:1.0,away:1.3,fade:.5},vol:{flat:.12,crown:.12,side:.16,ring:.08,back:.06},rise:.14,wander:.3,clump:.3,front:.0,pile:.18,even:.14,releaseY:.10,stiff:.7});b.meshes.push(...trim(ctx,h,w));return b}
// The band bends the bundle out from the head, then gravity brings
// it back towards the neck. Each lock takes a different path round
// the shoulders. The width is the spread of centres, plus two radii.
function tieSpot(ctx,HD,height,space){
 const target=HD.local(ctx.fig.eyes[0].c)[1]+height*.01
 let lo=-.95,hi=1.35,K
 for(let i=0;i<12;i++){
  const a=(lo+hi)*.5
  K=[0,Math.sin(a),-Math.cos(a)]
  if(K[1]*(HD.skin(...K)+space)<target)lo=a
  else hi=a
 }
 return K
}
// Approach from behind the shoulders. Projecting an embedded lock
// along the nearest normal can put it on the front of the chest.
function behindShoulder(ctx,p,need){
 const F=ctx.fig.chest.front
 let d=1.6
 for(let j=0;j<20&&d>0;j++){
  const q=add(p,F,-d),gap=ctx.solid.at(...q)-need
  if(gap<.003)return q
  d-=Math.min(gap,.28)
 }
 return p
}
function ponyLocks(ctx,w,h,c,N,L,r,items){
 const {HD,S}=w,down=[0,-1,0],back=unit(cross(HD.R,[0,1,0])).map(v=>-v),side=unit(cross(down,back))
 const fan=clamp(h.fan_mm??54,24,240)/100,swing=clamp(h.swing_mm||0,-120,120)/100
 const out=clamp(h.throw_mm??24,0,85)/100,bend=clamp(h.return_mm??25,0,90)/100
 const wave=clamp(h.tail_curl??(h.wave||0)*.55),layers=clamp(h.tail_layers??.35)
 const depth=clamp(h.fan_drop_mm??94,45,250)/100,airy=clamp(h.tail_wisps||0),arc=clamp(depth/.94,1,1.85)
 // Keep the total number of hairs. Divide some into fine locks
 // with separate paths from the band all the way to the ends.
 const rough=clamp(h.tail_scatter||0),split=clamp(h.tail_split??airy*(.33+.36*rough))
 const thick=Math.round((10+fan*6+airy*14)*(1-.35*rough)),fine=Math.round(98*split),count=thick+fine
 const gather=clamp(h.clumping??(.26+.58*wave)),fz=clamp(h.curl_frizz??(.08+.27*w.mess+.12*airy))
 const onset=.01*clamp(h.wave_start_mm??0,0,75)
 // A straight tail can be combed out below tightly waved roots.
 const straight=h.tail_curl===0
 const spreadZ=h.tail_depth_mm==null?.12+.20*fan:Math.max(0,clamp(h.tail_depth_mm,15,160)*.01-.15)*1.24
 const radius0=straight||h.wave_diameter_mm==null ? .15*wave : .005*clamp(h.wave_diameter_mm,2,42)
 const step=straight||h.wave_pitch_mm==null?mix(1.4,.64,wave):clamp(h.wave_pitch_mm,10,150)*.01
 const first=items.length
 for(let i=0;i<count;i++){
  const thin=i>=thick,share=thin?.60*split/fine:(1-.60*split)/thick
  const pts=[c],phase=r()*2*PI,s=((thin?i-thick:i)+r())/(thin?fine:thick)*2-1,wander=(r()-.5)*Math.sqrt(1-s*s),period=step*(.72+.56*r())
  const stop=L*(1-layers*.48*r()),radius=S*(thin?mix(.012,.036,r()):mix(.073,.123,r()))*Math.sqrt(w.thick)
  const reach=rough?rough*(r()-.5):0,roll=rough?rough*(r()-.5):0,fluff=rough?rough*(.4+r()):0
  const hook=clamp(h.tail_hook_mm||0,0,45)*.01*(thin?1:.55),curl=hook?hook*(.5+.62*r()):0
  const turn=hook?(r()-.5)*2.5:0
  // The upper layer comes out over the elastic, the underside
  // falls at once. A few finer locks take a wider path, then
  // turn in again as the weight of the hair pulls them down.
  const stray=thin?airy*(.46+.54*Math.sin(phase)**2):0
  const lift=airy*(.035+wave*.078)*Math.cos(phase)
  const turnAt=arc*(1+airy*.19*Math.sin(phase))
  const rollOut=airy*(.025+wave*.086)*Math.sin(phase*2+s*4)
  const advance=Math.min(.07,period/10),radiusWave=radius0*(1+.34*Math.sin(phase*3+s))
  let length=0
  for(let k=1;k<400&&length<stop;k++){
   const a=k*advance,open=smooth(0,.35,a),spread=smooth(.03,depth*(1-.09*stray),a),t=(a-onset)*2*PI/period+phase
   const helix=radiusWave*smooth(onset,onset+.35,a)*(1-.36*smooth(.83,1,length/stop))
   const loose=stray*smooth(.12,.83,a)*(.045+.126*wave+.042*rough)
   const x=(reach*.64+fluff*.11*Math.sin(t*.67+phase))*open+swing*smooth(0,1.15,a)+s*(fan-.20)*.50*spread+helix*Math.sin(t)+loose*(s*.27+Math.sin(.73*t+phase))
   const z=(roll*.60+fluff*.14*Math.cos(t*.74+phase))*open+(out+rollOut)*smooth(0,.36*turnAt,a)-bend*smooth(.28*turnAt,1.36*turnAt,a)+loose*(.19+.83*Math.cos(.81*t+phase))+spreadZ*wander*(h.tail_depth_mm==null?open:spread)+helix*.8*Math.cos(t)
   let p=add(add(add(add(c,N,.09*smooth(0,.14,a)),back,z),side,x),down,a-.13*smooth(0,.22,a)-lift*open*smooth(1.45,.31,a))
   if(curl&&k>2&&stop-length<2.8*curl){
    // Wind the last few centimetres around a finger. Follow an arc
    // of the remaining length so that the tip turns right back up.
    const tip=pts.at(-1),v=add(mul(side,(s>0?1:-1)*Math.cos(turn)),back,Math.sin(turn))
    for(let j=1;j<=12;j++){
     const theta=j*(stop-length)/(12*curl)
     let end=add(add(tip,v,curl*(1-Math.cos(theta))),down,curl*Math.sin(theta))
     if(HD.c[1]-end[1]>.58*S)end=behindShoulder(ctx,end,radius*.65)
     else if(ctx.solid.at(...end)<radius)end=add(end,ctx.solid.out(...end),radius-ctx.solid.at(...end))
     pts.push(end)
    }
    break
   }
   const need=radius*1.25*open
   if(HD.c[1]-p[1]>.58*S)p=behindShoulder(ctx,p,need)
   else{
    const gap=ctx.solid.at(...p)
    if(gap<need)p=add(p,ctx.solid.out(...p),need-gap)
   }
   const prev=pts[pts.length-1],gapTo=len(sub(p,prev))
   if(gapTo>0){pts.push(lerp(prev,p,Math.min(1,(stop-length)/gapTo)));length+=gapTo}
  }
  items.push({pts,r:t=>radius*(1-.5*rough)*(.54+.46*smooth(0,.20,t))*(1-.52*gather*smooth(.58,1,t))*(curl?smooth(1.19,.76,t):smooth(1.16-.11*airy,.60-.09*airy,t)),n:9000*share*(1+.47*gather*Math.sin(phase*3+s)),width:thin?.00155-.00049*airy:.003-.00086*airy,ragged:curl?.045:(.11+.27*layers+.18*airy)*(1-.78*gather),taper:curl?.76:.88+.10*airy,frizz:fz*(thin?1.04:.75),twist:(r()-.5)*(.35+wave)})
 }
 // A wider lock takes more of the same bundle at the tie.
 const sum=items.slice(first).reduce((a,b)=>a+b.n,0)
 for(let i=first;i<items.length;i++)items[i].n*=9000/sum
}
// Ponytail. at nape through top, length dm, fringe, wave, tie '#hex'.
STYLES['w-ponytail']=(ctx,h)=>{h={mess:.35,...h};const w=start(ctx,h),HD=w.HD,S=w.S,part=partOf(ctx,h,false),width=clamp(h.tie_width_mm??6,1,24)/100,space=Math.max(.151+width*.5,clamp(h.tie_out_mm??20,4,36)/100),K=h.tie_height_mm==null?unit(SPOT[h.at||'mid']||SPOT.mid):tieSpot(ctx,HD,clamp(h.tie_height_mm,-50,95),space),grown=SI.grown?.tied&&!ctx.covers.length,b=grown?SI.grown.tied(ctx,h,{w,K,part,gather:.10,loose:clamp(w.mess*1.1),name:'pony'}):drawn(ctx,h,w,part,K,{name:'pony',vol:{flat:.055,crown:.05},gather:.10,comb:part?{away:1.0,fade:.25}:{up:.2},wander:.35,skip:$('hair.w-ponytail skip',{h},q=>h.fringe&&q.rest[2]>1.02&&q.y>.48&&Math.abs(q.x)<.45)}),c=HD.world(...K,HD.skin(...K)+space);if(!hidden(ctx,c)){const N=HD.dir(...K),axis=unit(add(N,HD.F,-.75)),loose=add(c,axis,width*.48),items=[],r=ctx.rnd('pony'),L=(h.length??2.0)*S
 if([h.fan_mm,h.tail_depth_mm,h.throw_mm,h.return_mm,h.swing_mm,h.tail_curl,h.tail_layers,h.fan_drop_mm,h.tail_wisps,h.tail_scatter,h.tail_split,h.tail_hook_mm,h.wave_diameter_mm,h.wave_pitch_mm,h.wave_start_mm,h.clumping,h.curl_frizz].some(v=>v!=null))ponyLocks(ctx,w,h,loose,N,L,r,items)
 else for(let i=0;i<9;i++){let p=loose,d=unit(add(N,[r()-.5,r()*.3,r()-.5],.35));const pts=[p],m=16;for(let k=0;k<m;k++){d=unit(add(d,[0,-1,0],.22+.05*k));const pp=p;p=add(p,d,L/m*(.85+.25*r()));const g=ctx.solid.at(...p),need=.06+.10*(i/9);if(g<need){p=add(p,ctx.solid.out(...p),need-g);d=unit(sub(p,pp))}pts.push(p)}items.push({pts,r:t=>S*.15*smooth(-.25,.25,t)*smooth(1.25,.55,t)*Math.sqrt(w.thick),n:760,ragged:.35,taper:.8,frizz:.3+(h.wave||0),twist:(r()-.5)*(.4+(h.wave||0)*2)})}
 // The colour change starts below the elastic. A few undyed locks
 // can remain amongst the coloured ones.
 const keep=h.tail_col?Math.round(items.length*clamp(h.tail_natural||0)):items.length
 const dyed=[]
 for(let i=keep;i>0;i--)if(keep<items.length)items.push(items.splice(Math.floor((i-.5)*items.length/keep),1)[0])
 dyed.push(...items.splice(0,items.length-keep))
 // Allow 15 mm over the skull for the hair drawn into a thick bunch.
 // The band gathers one continuous bundle. Pin both ends of that
 // bundle to it, even when the hair on the scalp is pressed flat.
 const startAt=clamp(h.tail_start_cm||0,0,55),held=b.strands.length
 const radius=(.072+.019*clamp(w.thick))*S,d=Math.min(.034,width*.5)
 // The bundle flares on both sides of the band. The last part
 // follows the first bend of the tail down under its own weight.
 const neck=[add(c,N,-space),add(c,axis,-width*.50),c,loose,add(loose,axis,.030),add(add(loose,axis,.078),HD.U,-.048)]
 b.strands.push(ropes(ctx,h,[{pts:neck,r:t=>radius*(1+.67*smooth(.57,0,t)-.08*smooth(.65,.92,t))*smooth(1.05,.79,t),n:2650,ragged:0,taper:0}],{name:'gather',K:16}))
 const free=h.tail_shine==null?h:{...h,shine:clamp(h.tail_shine)}
 const steps=h.tail_hook_mm||h.tail_curl>.4||(h.tail_curl!==0&&h.wave_pitch_mm)?40:h.tail_wisps>.5?26:20
 if(items.length)b.strands.push(ropes(ctx,free,items,{name:'ponytail',K:steps}))
 if(dyed.length){
  const dye={...free,col:h.tail_col,roots:startAt?{cm:startAt,col:h.col||'#5b4632'}:false,tips:false,streaks:null}
  for(const l of dyed)l.inkLength=L
  b.strands.push(ropes(ctx,dye,dyed,{name:'coloured tail',K:steps}))
 }
 for(let i=held;i<b.strands.length;i++){
  const s=b.strands[i];s.inBand=true
  if(i>held&&free!==h)s.mat.hair.polish=free.shine
 }
 if(h.clip_length_mm>0)claw(ctx,h,HD,b,h.clip_height_mm==null?K:tieSpot(ctx,HD,clamp(h.clip_height_mm,-30,65),.075*S))
 if(!(h.clip_length_mm>0)||h.clip_height_mm!=null){
 const X=unit(cross(axis,HD.U)),Y=cross(axis,X),ring=[],ringR=radius+.40*d
 for(let i=0;i<24;i++){
  const a=i/24*2*PI
  ring.push(add(add(c,X,Math.cos(a)*ringR),Y,Math.sin(a)*ringR))
 }
 const band=ctx.fabric('wool',{col:h.tie||h.tieCol||h.paint?.band||'#2c2a30',id:31}),reach=width*.5-d
 const turns=Math.ceil(reach/(.85*d))
 for(let i=0;i<=turns;i++)b.meshes.push(SI.tube([...ring,ring[0]].map(p=>add(p,axis,turns?reach*(2*i/turns-1):0)),d,{closed:true,sides:10,mat:band}))}}
 if(h.fringe&&!grown)b.strands.push(...fringe(ctx,h,w,{length:h.fringeLength??.62,sweep:h.sweep||0}));b.meshes.push(...trim(ctx,h,w));return b}
// The loops can be dry or dyed even when the crown is gelled.
// The loose ends and tail retain their separate finish.
function bunRopes(ctx,h,items,options){
 const dye=h.bun_col?{col:h.bun_col,roots:false,tips:false,streaks:null}:{}
 if(h.bun_shine!=null)dye.shine=clamp(h.bun_shine)
 const a=ropes(ctx,{...h,...dye},items,options)
 const mat=a.mat.hair
 if(h.bun_shine!=null)mat.polish=dye.shine
 if(h.bun_gel!=null)mat.gel=clamp(h.bun_gel)
 if(h.bun_col||h.bun_shine!=null){
  const apply=a.recolour
  a.recolour=function(h2){return apply.call(this,{...h2,...dye})}
 }
 a.inBand=true
 return a
}
// A looped ponytail. Each lock comes out through the elastic,
// folds back through it, and can leave a fan of short ends.
function loopedBun(ctx,h,w,K,b){
 const {HD,S}=w,r=ctx.rnd('loose bun'),N=HD.dir(...K),c=HD.world(...K,HD.skin(...K)+.147*S)
 const U=unit(cross(HD.R,N)),X=HD.R,size=h.size??.32,R=size*S
 const wide=clamp(h.bun_width_mm??size*200,26,180)*.005
 const out=clamp(h.bun_out_mm??size*145,25,100)*.01-.147*S
 const flat=.75*clamp(h.bun_flat??0)
 const drop=clamp(h.bun_drop_mm??0,-35,65)*.01
 const lean=clamp(h.bun_lean_mm??0,-40,40)*.01,ends=clamp(h.bun_ends_mm??0,-85,85)*.01
 const at=(x,y,z)=>add(add(add(c,N,z),U,y),X,x),locks=[],tips=[]
 for(let i=0;i<15;i++){
  const a=i*2.4+r()*.46,u=Math.cos(a),v=Math.sin(a),pts=[]
  const reach=out*(.64+.36*r()),high=R*(.58+.34*r()),side=wide*(.63+.32*r())
  for(let j=0;j<=32;j++){
   const t=j/32,k=t*PI,f=Math.sin(k),g=Math.sin(2*k),angle=a+1.26*t
   const x=side*(.78*g*Math.cos(angle)+.51*f*Math.sin(angle))+lean*f
   const y=high*(.76*g*Math.sin(angle)-.49*f*Math.cos(angle))-.13*R*f
   const loop=at(x+.037*u,y+.037*v,reach*f-.068*(1-f))
   pts.push(add(loop,HD.U,-drop*f-flat*dot(sub(loop,c),HD.U)))
  }
  locks.push({pts,r:t=>mix(.034,R*.25,smooth(.0,.28,t)*smooth(1,.72,t)),n:420,frizz:.15,twist:.32,ragged:.01,taper:.08})
  if(ends){
   const f=.61+.69*r(),p=[],turn=r()-.45
   for(let j=0;j<=18;j++){
    const t=j/18,z=.015+.17*t+.075*Math.sin(t*5+a)*t
    p.push(at(.046*u+.55*u*t*t*Math.abs(ends),.038*v+ends*f*t,z+.25*turn*t*t))
   }
   tips.push({pts:p,r:t=>.036*smooth(1.16,.54,t),n:165,frizz:.23,taper:.86,ragged:.22})
  }
 }
 const wrap=(hair,items,name,K)=>{const a=ropes(ctx,hair,items,{name,K,width:.0018});a.inBand=true;b.strands.push(a)}
 b.strands.push(bunRopes(ctx,h,locks,{name:'folded bun',K:32,width:.0018}))
 if(h.bun_tail_cm>0){
  const L=clamp(h.bun_tail_cm,2,60)*.1,volume=clamp(h.bun_tail_volume??.42,.05,1)
  const tail=[],hair={...h,wave:h.wave??.2}
  ponyLocks(ctx,w,hair,c,N,L,ctx.rnd('ends of folded bun'),tail)
  for(const lock of tail){
   const radius=lock.r
   lock.r=t=>radius(t)*Math.sqrt(volume)
   lock.n*=volume
  }
  if(h.tail_col)Object.assign(hair,{col:h.tail_col,roots:false,tips:false,streaks:null})
  if(h.tail_shine!=null)hair.shine=clamp(h.tail_shine)
  wrap(hair,tail,'tail of folded bun',h.tail_hook_mm?36:20)
 }
 if(tips.length)wrap(h.tail_col?{...h,col:h.tail_col,roots:false,tips:false}:h,tips,'bun ends',18)
 const mat=ctx.fabric('wool',{col:h.tieCol||h.paint?.band||'#302c30',id:31})
 const ring=Array.from({length:28},(_,i)=>at(.159*S*Math.sin(i*PI/14),.159*S*Math.cos(i*PI/14),0))
 b.meshes.push(SI.tube([...ring,ring[0]],.026*S,{closed:true,sides:10,mat}))
}
// The jaws meet at a hinge along the back of the clip. Each has
// an open handle and a comb with its teeth turned towards the scalp.
function claw(ctx,h,HD,b,K){
 const S=HD.S,N=HD.dir(...K),U=unit(cross(HD.R,N)),a=clamp(h.clip_angle_deg??0,-90,90)*PI/180
 const Y=add(mul(U,Math.cos(a)),HD.R,Math.sin(a)),X=unit(cross(N,Y))
 const L=.005*clamp(h.clip_length_mm??55,16,95),W=.005*clamp(h.clip_width_mm??34,12,65)
 const c=HD.world(...K,HD.skin(...K)+.072*S),at=(x,y,z)=>add(add(add(c,X,W*x),Y,L*y),N,z*S)
 const mat=ctx.fabric('plastic',{col:h.clip_col||h.paint?.band||'#181519',id:31}),d=Math.min(.025,L*.17)
 const bar=(P,w=d,closed=false)=>b.meshes.push(SI.tube(closed?[...P,P[0]]:P,w,{sides:9,mat}))
 bar([at(0,-.84,.20),at(0,.84,.20)],d*1.35)
 for(const s of [-1,1]){
  const rail=[]
  for(let i=0;i<=12;i++){
   const t=i/6-1,z=.175-.06*t*t,x=s*(.87-.22*t*t)
   rail.push(at(x,t,z))
   if(i%2===0)bar([at(x,t,z),at(s,t,.073),at(.68*s,t,-.03)],d*.61)
  }
  bar(rail)
  for(const k of [-1,1])bar([at(.65*s,k,.115),at(.44*s,k,.18),at(0,k*.84,.20)])
  bar(Array.from({length:24},(_,j)=>{
   const p=PI*j/12,t=Math.cos(p)
   return at(s*(.55+.33*t),.78*Math.sin(p),.255+.086*t)
  }),d*.97,true)
 }
}
// Loose modern bun. at 'low'|'mid'|'high'|'top', size dm.
STYLES['w-bun']=(ctx,h)=>{h={mess:.5,...h};const w=start(ctx,h),part=partOf(ctx,h,false),K=h.bun_height_mm==null?unit(SPOT[h.at||'high']):tieSpot(ctx,w.HD,clamp(h.bun_height_mm,-50,95),.06*w.S),grown=SI.grown?.tied&&!ctx.covers.length,b=grown?SI.grown.tied(ctx,h,{w,K,part,gather:.16,loose:clamp(w.mess*1.1),name:'bun'}):drawn(ctx,h,w,part,K,{name:'bun',vol:{flat:.07,crown:.05},comb:part?{away:1.0,fade:.25}:{up:.25},wander:.45,clump:.45,gather:.14,skip:$('hair.w-bun skip',{h},q=>h.fringe&&q.rest[2]>1.02&&q.y>.48&&Math.abs(q.x)<.45)});
 if(grown&&[h.bun_flat,h.bun_out_mm,h.bun_width_mm,h.bun_lean_mm,h.bun_ends_mm,h.bun_drop_mm,h.bun_tail_cm].some(v=>v!=null))loopedBun(ctx,h,w,K,b)
 else{
  b.strands.push(bunRopes(ctx,h,bun(ctx,w,K,h.size??.30,{mess:.6,h0:grown&&h.onGather?tieDepth(w.HD,K,b.strands):.06}),{name:'bun',K:20}))
 }
 if(h.fringe&&!grown)b.strands.push(...fringe(ctx,h,w,{length:h.fringeLength??.62,sweep:h.sweep||0}));return b}
/* Short hair of the last sixty years. length dm on top, nape dm in the neck, sweep -1..1 the way the front lies, volume 0..1, ears true: over the ear tops. */
const SHORT=d=>(ctx,h)=>{h={...d,...h};const w=start(ctx,h),S=w.S,part=partOf(ctx,h,false),vol=h.volume??.4,top=h.length??.75,nape=h.nape??.28,sw=h.sweep??.5,fld=falling({part,back:h.back??.35,away:1.3,down:.7,W:h.whorl||[.22,.80,-.55],guard:1.0}),b=body(ctx,h,w,part,{name:'short',count:30000,K:13,ears:!!h.ears,field:$('field.SHORT',{fld,sw},(x,y,z,q,V)=>{fld(x,y,z,q,V);V[0]+=-sw*.5*smooth(.35,.85,z)*smooth(.2,.6,y)}),len:$('hair.SHORT len',{nape,top,S},q=>mix(nape,top,smooth(-.35,.45,q.y))*(.70+.50*q.r)*(1-.38*smooth(.05,.35,q.z)*smooth(.45,.15,q.y))*S),height:volume(w,part,{flat:mix(.07,.13,vol),crown:mix(.03,.17,vol),top:mix(.02,.12,vol),back:mix(.02,.07,vol),side:.02}),rise:.12,clump:.42,clumps:520,wander:.45+.6*w.mess,wave:(h.wave||0)*.035,waveSize:.40,frizz:.18+.3*w.mess,taper:.8});return b}
STYLES['w-pixie']=SHORT({length:.62,nape:.24,sweep:.6,volume:.3,mess:.45})
STYLES['w-short-grey']=SHORT({length:.72,nape:.30,volume:.6,wave:.6,grey:.9,mess:.3})
// Girls 1885-1920: long loose hair brushed back, the top tied with a wide ribbon. length dm below the lobe.
STYLES['w-girl-loose']=(ctx,h)=>{h={ribbon:'#e9e4d8',bowAt:'top',bowSize:1.45,bowLift:.10,wave:.5,...h};const w=start(ctx,h),part=partOf(ctx,h,false),b=hanging(ctx,h,w,part,{name:'gloose',count:32000,K:23,ears:true,floor:-.60-(h.length??1.35),front:h.front??.22,comb:{back:1.2,W:[0,.12,.99],down:.55,guard:.9},vol:h.low?{flat:.035,crown:.015,back:.03}:{flat:.07,crown:.05,back:.04},releaseY:-.35,wander:.3,clump:.28,wave:h.wave*.055,waveSize:.62,waveMix:.5,frizz:.12,even:.10,ragged:.08,pile:.17,taper:.7});if(h.fringe)b.strands.push(...fringe(ctx,h,w,{length:.5}));b.meshes.push(...trim(ctx,h,w));return b}
// The first fine hair of small children up to about three. length dm.
STYLES['w-wisps']=(ctx,h)=>{h={mess:.35,shine:.08,...h};const w=start(ctx,h,{high:.35}),S=w.S,L=h.length??.34,fld=falling({W:[.10,.90,-.42],down:.6,back:.1});return body(ctx,h,w,null,{name:'wisps',bare:true,count:11000*(h.density??1),K:11,width:.0020,ears:false,field:fld,len:$('hair.w-wisps len',{L,S},q=>L*mix(.7,1.2,smooth(-.3,.6,q.y))*(.6+.6*q.r)*S),height:volume(w,null,{flat:.045,crown:.02}),clump:.34,clumps:480,wander:.7,frizz:.25,wave:(h.wave??.3)*.03,waveSize:.35,taper:.85})}

/* ---------- Which hair would she have had? ----------
   SI.women.choose({year, age, married, rank:'country'|'town'|'gentry', place:'sweden'|'norway'|'faroe', seed}) -> {style, ...settings, covered}
   A plain, defensible guess from the research notes, varied by seed. `covered` true means custom asks for a cap or kerchief on top of it (put one in spec.wear).
   It sets no colour, but it does set a likely share of grey. Anything the caller knows better can be laid over the result. */
function choose({year=1900,age=30,married=age>27,rank='country',place='sweden',seed=1}={}){const r=random((seed^0x5bd1e995)>>>0),pick=list=>{let s=0;for(const[w]of list)s+=w;let t=r()*s;for(const[w,v]of list){t-=w;if(t<=0)return typeof v==='function'?v():v}return list[0][1]}
 const y=year+(r()-.5)*4+(rank==='gentry'?3:rank==='country'?-5:0),country=rank==='country',old=age>=55,mess=.12+.25*r(),thick=clamp(.5+normal(r)*.16-.16*smooth(50,85,age),.1,.95)
 // Grey comes by age; from about 1955 many women colour it until their sixties.
 let grey=clamp(smooth(38,78,age)*1.05+normal(r)*.08*smooth(35,45,age));if(year>1955&&age<66&&r()<.65)grey*=.15
 const done=(style,o={},covered=false)=>({style,mess,thick,grey,...o,covered}),two=(o={})=>done('w-plaits',o),side=()=>(r()<.5?-1:1)
 if(age<2.5)return done('w-wisps',{density:.6+.4*smooth(.5,2.5,age)},year<1860)
 if(age<14){if(y<1870)return pick([[5,()=>two({ribbon:country?'#7a2f2b':'#3f5068',front:r()<.5?.5:0})],[2,()=>done('w-crown-plait',place==='norway'?{bands:['#8f2f2a','#e6dfcf']}:{})],[2,()=>done('w-country')]])
  if(y<1904)return pick([[5,()=>two({ribbon:'#26262b'})],[country?1:3,()=>done('w-girl-loose',{ribbon:false,band:'#2b2b33'})]])
  if(y<1926)return pick([[4,()=>two({ribbon:'#e4dfd2',bowSize:.7})],[country?2:4,()=>done('w-girl-loose',{bowSize:1.2+.5*r(),bowAt:r()<.6?'top':'side'})]])
  if(y<1946)return pick([[6,()=>done('w-girl-bob',{part:side()*.6,...(r()<.5?{slide:'#2c2723'}:{ribbon:'#d9dde2',bowAt:'side'})})],[2,()=>two({ribbon:'#a8b6c4'})]])
  if(y<1964)return pick([[4,()=>two({ribbon:pick([[1,'#a63a35'],[1,'#3f5f86'],[1,'#e6e2d8']])})],[2,()=>done('w-ponytail',{at:'high',fringe:true})],[3,()=>done('w-girl-bob',{slide:'#c9c3b4'})]])
  if(y<1985)return pick([[3,()=>done('w-girl-bob')],[4,()=>done('w-long',{length:.7+.5*r(),fringe:r()<.5})],[2,()=>two({ribbon:'#b8433a'})]])
  return pick([[4,()=>done('w-long',{length:.6+.7*r(),part:r()*.5*side(),fringe:r()<.3})],[4,()=>done('w-ponytail',{fringe:r()<.3})],[2,()=>two({ribbon:false})],[1,()=>done('w-bob')]])}
 // Before about 1880 a married woman's hair was put away under white linen, a cap or a kerchief.
 if(rank==='gentry'||(rank==='town'&&y>1820)){if(y>=1625&&y<1682)return done('w-1650',{curls:.3+.5*r()},old);if(y>=1682&&y<1714)return done('w-1700',{tall:.3+.5*r()},old);if(y>=1714&&y<1768)return done('w-1750',{},married);if(y<1786&&y>=1768)return done('w-1780',{tall:.2+.5*r(),powder:rank==='gentry'&&r()<.7},married);if(y>=1786&&y<1799)return done('w-hedgehog',{tall:.3+.4*r()},married&&old);if(y>=1799&&y<1824)return done('w-empire',{band:!married&&r()<.3?'#d9d2c2':undefined},married&&age>35);if(y>=1824&&y<1841)return done('w-1830',{side:pick([[4,'curls'],[2,'loops'],[2,'plain']]),tall:.2+.5*r()},married&&age>35)}
 if(y<1841){if(married)return done(place==='sweden'&&y>1780?'w-cap':'w-hidden',{show:place==='faroe'?1:place==='norway'?.25*r():y<1780?0:.5},true);return pick([[4,()=>done('w-crown-plait',place==='norway'?{bands:['#8f2f2a','#e6dfcf']}:{})],[3,()=>two({front:0,ribbon:'#7a2f2b'})],[3,()=>done('w-country')]])}
 if(y<1881){if(married&&country)return done(old?'w-cap':'w-country',{},true);if(y<1866)return country?pick([[5,()=>done('w-1850',{ears:1})],[2,()=>done('w-crown-plait')],[3,()=>done('w-country')]]):done('w-1850',{loops:!married&&r()<.3},old);return country?pick([[5,()=>done('w-country')],[2,()=>done('w-1870',{top:'plait',long:false})],[2,()=>done('w-crown-plait')]]):done('w-1870',{top:r()<.6?'plait':'coil',long:!old&&r()<.35?side():false},old)}
 if(y<1914){if(old||place==='faroe'&&y<1906)return done('w-country',{},old&&country&&r()<.35);if(y<1897)return pick([[country?5:2,()=>done('w-country')],[country?2:5,()=>done('w-1890',{curl:.35+.4*r()})]]);return pick([[country?4:1,()=>done('w-country',{tight:.5})],[country?2:5,()=>done('w-pompadour',{full:.2+.5*r()})],[2,()=>done('w-pompadour',{part:0,full:.25+.35*r()})]])}
 if(y<1923)return old?done('w-country',{},country&&r()<.3):pick([[5,()=>done('w-1915',{part:.5*side()})],[country?3:1,()=>done('w-knot',{knot:'low'})]])
 if(y<1932){const bob=age<32?(country?.38:.62):age<46?.25:.05;return r()<bob?done('w-1920',{part:.75*side(),shingle:y>1926&&r()<.5,wave:.3+.5*r()}):done(old?'w-country':'w-1915',old?{}:{part:.4*side(),wave:.3})}
 if(y<1941)return old?done(r()<.7?'w-knot':'w-1930',r()<.5?{knot:'nape',ears:.3}:{}):pick([[7,()=>done('w-1930',{part:.75*side(),wave:.5+.4*r()})],[country?3:1,()=>done('w-knot',{knot:'low',part:.4*side()})]])
 if(y<1951)return age>=62?done(r()<.6?'w-knot':'w-1950',{}):pick([[6,()=>done('w-1940',{part:.75*side(),roll:.2+.6*r(),length:.3+.35*r()})],[age>40?5:1,()=>done('w-1930',{part:.7*side(),wave:.5})],[age>45?3:0,()=>done('w-knot',{knot:'low'})]])
 if(y<1961)return old?done(r()<.65?'w-grey-perm':'w-knot',{grey,wave:.5}):age<20?pick([[4,()=>done('w-ponytail',{at:'high',fringe:true})],[4,()=>done('w-1950',{part:.6*side()})]]):done('w-1950',{part:.65*side(),tight:.1+.3*r()})
 if(y<1968)return old?done('w-grey-perm',{grey}):age<40?pick([[6,()=>done('w-1960',{tall:.3+.5*r(),tips:r()<.4?'out':'in',fringe:r()<.3})],[2,()=>done('w-bob',{fringe:true,length:.2})]]):done('w-1950',{volume:.6})
 if(y<1980)return age>=50?done('w-grey-perm',{grey}):age<36?pick([[6,()=>done('w-long',{length:1+.7*r(),part:0,fringe:r()<.2})],[y>1974?4:1,()=>done('w-feathered')],[2,()=>done('w-bob',{fringe:true})]]):pick([[4,()=>done('w-1950',{volume:.6})],[4,()=>done('w-bob',{length:.1,tips:'in'})]])
 if(y<1996)return age>=60?done('w-grey-perm',{grey}):pick([[y<1990?5:2,()=>done('w-1985',{curl:.4+.5*r(),part:.4*side(),fringe:r()<.5})],[3,()=>done('w-feathered')],[4,()=>done('w-bob',{part:.6*side(),fringe:r()<.4})],[age>40?3:1,()=>done('w-pixie')]])
 return age>=62?pick([[5,()=>done('w-short-grey',{grey})],[2,()=>done('w-bob',{length:.15,part:.6*side()})],[1,()=>done('w-grey-perm',{grey,tight:.5})]]):pick([[age<45?6:3,()=>done('w-long',{length:.6+.9*r(),part:y>2015?0:.5*side(),wave:.4*r(),fringe:y<2010&&r()<.3,sweep:.7})],[3,()=>done('w-ponytail',{at:'mid'})],[2,()=>done('w-bun')],[age>35?4:2,()=>done('w-bob',{length:.2+.3*r(),part:.6*side()})],[age>38?2:.6,()=>done('w-pixie')]])}

/* A fringe by measure, laid over whatever the hair is otherwise: its lower edge fringe_mm above the middle of the eyes, straight up on the head, as one reads it off a photo.
   fringe_wide 0..1: over the middle of the brow .. from ear to ear; fringe_points 0..1: cut in one line .. in locks that end in points, each at its own height; fringe_slant_mm: the end on his left so much higher than the one on his right. */
function fringeAt(ctx,h){
 const density=clamp(h.fringe_density??1)
 if(!density)return null
 const kept=[ctx.womanLine,ctx.womanTris],w=start(ctx,h,{tint:false}),HD=w.HD,S=w.S,e=ctx.fig.eyes,n=ctx.noise,pts=clamp(h.fringe_points??.4),wide=mix(.26,.64,clamp(h.fringe_wide??.7)),slant=clamp(+h.fringe_slant_mm||0,-30,30)/100,wav=clamp(Math.max(h.wave||0,h.curl||0,h.coil||0)),up=[0,1,2].reduce((s,i)=>s+((e[0].c[i]+e[1].c[i])/2-HD.c[i])*HD.U[i],0)+clamp(+h.fringe_mm,-15,95)/100;
 const zone=$('weight.fringeAt',{wide},(p,q)=>smooth(-.03,.03,q)*smooth(.47,.40,q)*smooth(wide+.05,wide-.03,Math.abs(p[0]))*(p[2]>.55&&p[1]>7.2?1:0)),set=comb(ctx,h,{name:'fringe-at',masses:{body:.023,turn:.012,draw:.06},count:Math.max(1,Math.round(density*mix(4100,7600,clamp(h.fringe_wide??.7))*mix(1,.8,pts)*mix(.7,1.25,h.thick??.5))),face:true,K:14,kids:3,wander:mix(.05,.20,pts),clump:mix(.05,.52,pts),clumps:Math.round(mix(180,105,pts)),life:mix(.06,.30,pts),gather2:mix(0,.22,pts),pinch:mix(0,.45,pts),rise:.09,taper:mix(.64,.89,pts),ragged:mix(.01,.06,pts),width:.00166,wave:wav*.13,waveSize:mix(.55,.26,wav),curl:smooth(.45,1,wav)*.055,curlSize:.20,frizz:.25*wav,weight:zone,
  setup:$('setup.fringeAt',{n,pts,up,slant,S},q=>{q.side=undefined;q.off=(n(q.x*11+3,1.7)-.5)*mix(.25,1.5,pts);q.fl=(up+slant*clamp(q.x/.5,-1.2,1.2)*.5)/S+mix(.012,.05,pts)*(q.r-.5)+mix(.02,.20,pts)*(n(q.x*15+9,3.1)-.5)}),floor:$('hair.fringeAt floor',{},q=>q.fl),len:$('hair.fringeAt len',{S},q=>(1.25+q.edge)*S),field:$('field.fringeAt',{},(x,y,z,q,V)=>{V[0]=x*.18+q.off*.35;V[1]=-1;V[2]=y>.3?.6*y:0}),height:$('height.fringeAt',{},(x,y,z)=>(.036+.055*smooth(.45,.85,y))*smooth(-.1,.5,y+.25))});
 // The comb cuts on the guide, before the locks gather and spring
 // away from the head. Set the finished ends back on the cutting line
 // in head coordinates. Leave the variation of a pointed cut.
 // Before feathering, allow for the median amount cut from a
 // strand, half to the power 1.5 of the full length removed.
 const feather=clamp(h.fringe_feather_mm??mix(2.2,5,pts),0,18)
 if(set?.P){
  const {P,K}=set,arc=clamp(h.fringe_arc_mm??0,-18,18)*.01
  const gap=clamp(h.fringe_gap_mm??6,1,25)*.01
  for(let i=0;i<P.length;i+=4*K){
   let end=i+4*(K-1)
   while(end>i&&P[end+3]<=0)end-=4
   if(end===i)continue
   const [x,y]=HD.localAt(P,end)
   const across=clamp(x/(S*wide),-1,1)
   const delta=clamp(up+slant*clamp(x/S,-.6,.6)-y,-.16,.16)*mix(.92,.22,pts)-arc*across**2-.01*feather*.5**1.5
   // A cut strand bends back towards the brow below the highest
   // part of the roll. Keep the layers separate as the ends settle.
   const clear=ctx.bare.at(P[end]+HD.U[0]*delta,P[end+1]+HD.U[1]*delta,P[end+2]+HD.U[2]*delta)
   const back=clamp((clear-gap)*.73,-.17,.23)*smooth(1,.66,Math.abs(across))*smooth(0,14,h.fringe_mm)
   for(let j=i+4;j<=end;j+=4){
    const t=(j-i)/(end-i),shift=delta*smooth(0,1,t),curl=back*smooth(.42,1,t)
    for(let d=0;d<3;d++)P[j+d]+=HD.U[d]*shift-HD.F[d]*curl
   }
  }
 }
 // Remove a different amount from each tip. Work backwards from
 // the end by arc length so a curved fringe keeps its direction.
 if(set?.P&&feather){
  const {P,K}=set,r=ctx.rnd('fringe tips'),reach=feather*.01
  for(let i=0;i<P.length;i+=4*K){
   // Sparse bangs break into small locks with skin between them.
   // Shorten the spaces between the locks more than their centres.
   const x=HD.local(P.subarray(i+4*K-4,i+4*K-1))[0]/S
   const gap=(1-density)*pts*smooth(.28,.65,n(x*6+5,3.8))
   let left=reach*(r()**1.5+gap*1.35)
   for(let j=i+(K-1)*4;j>i;j-=4){
    const d=Math.hypot(P[j]-P[j-4],P[j+1]-P[j-3],P[j+2]-P[j-2])
    if(d>left){
     for(let k=0;k<3;k++)P[j+k]=mix(P[j+k],P[j+k-4],left/d)
     P[j+3]*=.12
     for(let a=j+4;a<i+K*4;a+=4)for(let k=0;k<3;k++)P[a+k]=P[j+k]
     break
    }
    left-=d;P[j+3]=0
   }
  }
 }
 // The last centimetres of a sparse fringe are individual hairs.
 // They drift apart from their neighbours and taper to a fine point
 // even on strands shortened by the scissors.
 const soft=pts*smooth(.80,.08,density),points=pts*smooth(.80,.48,density)
 if(set?.P&&soft){
  const {P,K}=set,r=ctx.rnd('feathered fringe')
  for(let i=0;i<P.length;i+=4*K){
   let end=i+4*(K-1)
   while(end>i&&P[end+3]===0)end-=4
   if(end===i)continue
   const x=HD.localAt(P,end)[0]/S
   const section=x*10+2*n(x*5+5,7.3)
   const part=section-Math.round(section)
   const drift=soft*(r()-.5)*.105
   const gather=-points*part*(1-4*part*part)*.21
   const shift=(drift+gather+.25*soft*(n(x*9+5,7.3)-.5))*S
   const fall=((r()-.5)*.105*soft+.06*points*(.3-4*part*part))*S
   const width=.17+.39*r()
   for(let j=i+4;j<=end;j+=4){
    const t=(j-i)/(end-i),bend=t*t
    for(let d=0;d<3;d++)P[j+d]+=bend*(shift*HD.R[d]-fall*HD.U[d])
    P[j+3]*=mix(1,width*(1-.92*smooth(.64,1,t)),soft)
   }
   for(let j=end+4;j<i+K*4;j+=4)for(let d=0;d<3;d++)P[j+d]=P[end+d]
  }
 }
 ctx.womanLine=kept[0];ctx.womanTris=kept[1];return set}
SI.women={start,tieSpot,tieDepth,claw,rootsOf,fringeAt,headOf,hairline,comb,under,ropes,plait,parting,toKnot,frames,coil,bun,roll,ringlet,curls,bow,fringe,choose,styles:STYLES}
/* hair.js empties the list of styles when it loads, and by name it loads after this file: so hand the styles in now and again before every sitter. */
const register=()=>{SI.hairstyles=Object.assign(SI.hairstyles||{},STYLES)};register()
if(SI.build){const build=SI.build;SI.build=(...all)=>{register();return build(...all)}}
}
