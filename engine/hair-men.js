/* Men's and boys' hair and wigs, 1450-2026 (owner: hair-men). Beards are in beard.js and use the same comb (SI.comb) from this file.

   spec.hair = {style, ...}. Everything but style may be left out.
     col '#hex' ('#5b4632'), greyCol ('#c4c0b8'), shine 0..1 (.07-.20 by style)
     grey 0..1 (from age), thick 0..1 (.5), mess 0..1 (.25), length: times the usual length (1; .6-1.3 is sensible, it also moves the cutting line)
     wave 0..1 (by style; a number replaces it), curl 0..1 (0; adds to the style's own)
     part -1..1: the sign is the side (+ = the sitter's left), 0 = the middle (left out: drawn from the seed, mostly the left)
     Hairline: high 0..1 lifts the forehead, temples 0..1 recedes at the corners, bald 0..4 in any fraction (1 corners, 2 deep corners and thin crown, 3 thin top, bald crown,
       4 only a fringe round the back), thin 0..1 thins the top. All left out: they follow from age and seed. SI.likeness gives high, temples, col, grey and curl.
     burns: height of the lower end of the sideburns on the standard head (7.25 short .. 6.75 long; 6.82 by itself with a cheek beard), nape: height of the neckline (6.5-6.8)

   STYLES (years in ordinary use)
     bowl 1450-1545, pageboy 1450-1540, reformation 1535-1650, long1650 1625-1725, country 1650-1880 and countryback 1700-1850 (country men),
     plaited to 1842 in the Faroes {front: 0 down the back | 1 | -1 over that shoulder}, tied 1720-1810 {ribbon '#17161a'},
     Wigs, for clergy, officers, town and gentry: fullwig 1685-1725 {powder .1}, bobwig 1715-1810 {powder .6, neat .7: 1 barber's rows, 0 loose curls, rows 4}, longwig 1735-1780 {powder .85},
       queue 1735-1805 {powder .85, rows 2 (1-3), own false: true = his own hair, with its own hairline, ribbon}. powder 0..1, powderCol '#d6d1c6'.
     brutus 1798-1845, locks1830 1820-1850, side1860 and centre1860 1840-1885, back1870 1865-1920 (older men), side1900 1880-1940, centre1900 1885-1920,
     cropped 1850-2026 (length 1 = about 6 mm), slick1930 and back1930 1920-1960, side1950 1940-1970, top1965 1960-1990, fringe1966 1963-1972, long1975 1968-1982,
     eighties 1980-1992, curtains 1988-2000, crop1995 1990-2026, textured 2000-2026, buzz 1995-2026, short2010 1980-2026, long2015 2005-2026, undercut 2010-2023, shaved 1998-2026
     infant (under three, both sexes, any year), boybowl 1450-1925, boylong 1760-1815, boytousled 1795-1905, boyside 1840-1965
   SI.mane.suggest({year, age, rank, place, rnd}) -> {hair, beard} draws a likely pair for an ordinary man or boy; see the end of the file.

   HATS. A hat must call ctx.cover(p => depth) before the hair is made: above 0 inside the covered part, measured at the skin, at least .07 well inside the edge. Hair there is
   pressed flat and sunk under the skin; at the edge it comes out from below the brim and goes on as usual at the sides and nape.

   HOW IT WORKS. A few thousand small wisps grow from the skin. Each is walked over the head step by step: a style says which way the comb went at
   every place (flow), how thick the hair lies there (high), how long it is (len) and where the scissors went (cut). Every wisp then becomes
   a dozen hairs that spread, wave and come together again at the ends. All places are given on the standard head (see standard-head.png). */
{
const {add,sub,mul,dot,cross,unit,len,clamp,mix,smooth,normal,linear,random}=SI,$=SI.small/* a function with a name runs in WebAssembly too: small.js */
const PI=Math.PI,ORIGIN=[0,7.55,.52]
/* ------------------------------------------------------------ the head as something to comb ------------------------------------------------------------ */
/* Where a point of this sitter lies on the standard head, and back: the best straight-line fit over the whole skull. Also a small grid with the distance to the
   skin (or to the clothes, lower down) and the direction outwards, smooth enough that combed hair does not kink. */
/* use(x,y,z) picks the points that count. The skull and the jaw get a fit each, because the head turns more than the chin does. */
const fit=(ctx,use,sums)=>{const f=ctx.fig,R=f.rest,P=f.p,c=ctx.skullCentre,S=sums||Array.from({length:4},()=>[0,0,0,0,0,0,0])
 if(!sums)for(let i=0;i<R.length;i+=9){const x=R[i],y=R[i+1],z=R[i+2];if(!use(x,y,z))continue;const u=[P[i]-c[0],P[i+1]-c[1],P[i+2]-c[2],1],r=[x-ORIGIN[0],y-ORIGIN[1],z-ORIGIN[2]];for(let a=0;a<4;a++){for(let b=0;b<4;b++)S[a][b]+=u[a]*u[b];for(let b=0;b<3;b++)S[a][4+b]+=u[a]*r[b]}}
 for(let i=0;i<4;i++){const d=S[i][i];for(let k=i;k<7;k++)S[i][k]/=d;for(let j=0;j<4;j++)if(j!==i){const q=S[j][i];for(let k=i;k<7;k++)S[j][k]-=q*S[i][k]}}
 const A=[0,1,2].map(b=>[S[0][4+b],S[1][4+b],S[2][4+b],S[3][4+b]+ORIGIN[b]]),a=A[0],b=A[1],d=A[2]
 // The inverse turns a direction drawn on the standard head into one on the sitter.
 const co=[[b[1]*d[2]-b[2]*d[1],a[2]*d[1]-a[1]*d[2],a[1]*b[2]-a[2]*b[1]],[b[2]*d[0]-b[0]*d[2],a[0]*d[2]-a[2]*d[0],a[2]*b[0]-a[0]*b[2]],[b[0]*d[1]-b[1]*d[0],a[1]*d[0]-a[0]*d[1],a[0]*b[1]-a[1]*b[0]]],det=a[0]*co[0][0]+a[1]*co[1][0]+a[2]*co[2][0],I=co.map(r=>r.map(v=>v/det))
 return{rows:A,/* for hair-loops.js */fits:()=>[...A.flat(),...c,...I.flat()],rest:(x,y,z)=>{const u=x-c[0],v=y-c[1],w=z-c[2];return[a[0]*u+a[1]*v+a[2]*w+a[3],b[0]*u+b[1]*v+b[2]*w+b[3],d[0]*u+d[1]*v+d[2]*w+d[3]]},dir:(x,y,z)=>{const p=I[0][0]*x+I[0][1]*y+I[0][2]*z,q=I[1][0]*x+I[1][1]*y+I[1][2]*z,r=I[2][0]*x+I[2][1]*y+I[2][2]*z,l=Math.hypot(p,q,r)||1;return[p/l,q/l,r/l]},
  // A place on the standard head -> the same place in the world, by the straight-line fit (for things that float off the skin).
  world:(x,y,z)=>{const p=x-a[3],q=y-b[3],r=z-d[3];return[0,1,2].map(i=>c[i]+I[i][0]*p+I[i][1]*q+I[i][2]*r)}}}
/* The real cloth of what is worn on the head, by direction from the middle of the skull: how near its innermost layer lies and how far its outermost. `cover` only knows how deep the skin is covered; where a cap
   is thin, folded or cut in points, hair could still stand through it. tuck(P, K, n) puts every such point back under the cloth. */
const SHELL_A=256,SHELL_E=128,shellOf=ctx=>{const c=ctx.skullCentre,list=SI.ask(()=>Object.keys(ctx.parts||{}).filter(k=>k.startsWith('head_'))).map(k=>ctx.parts[k]).flatMap(o=>(Array.isArray(o)?o:o.meshes||[]).flat()).filter(m=>m?.p&&m.idx);if(!list.length)return null
 const A=SHELL_A,E=SHELL_E,near=new Float32Array(A*E).fill(9),far=new Float32Array(A*E).fill(-1),fa=A/(Math.PI*2),fe=E/Math.PI
 if(SI.hairLoops?.shell(list,c,near,far))return{c,near,far}
 for(const{p,idx}of list)for(let t=0;t<idx.length;t+=3){const a=idx[t]*3,b=idx[t+1]*3,d=idx[t+2]*3,ax=p[a]-c[0],ay=p[a+1]-c[1],az=p[a+2]-c[2],ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[d]-p[a],vy=p[d+1]-p[a+1],vz=p[d+2]-p[a+2],m=Math.min(10,Math.ceil(Math.sqrt(Math.max(ux*ux+uy*uy+uz*uz,vx*vx+vy*vy+vz*vz))/.016))
  for(let i=0;i<=m;i++)for(let j=0;j<=m-i;j++){const g=i/m,h=j/m,x=ax+ux*g+vx*h,y=ay+uy*g+vy*h,z=az+uz*g+vz*h,l=Math.sqrt(x*x+y*y+z*z),q=Math.min(E-1,(Math.asin(y/l)+Math.PI/2)*fe|0)*A+((Math.atan2(x,z)+Math.PI)*fa|0)%A;if(l<near[q])near[q]=l;if(l>far[q])far[q]=l}}
 return{c,near,far}}
/* How far the cloth stands off from temple and nape (ry: height on the standard head), 0 tight, .5 its very edge (hair lies flat there but is not sunk) .. 1 a wide wound turban. The cover of a thick wound cloth reaches a little below its edge; there one looks up at the hair, which must be there and not sunk:
   that is where no cloth lies in this direction, but some within a third of a dm above it. */
const loose=(S,ry,x,y,z)=>{if(!S||ry>7.7)return 0;const{c,near}=S,u=x-c[0],v=y-c[1],w=z-c[2],l=Math.sqrt(u*u+v*v+w*w),a=((Math.atan2(u,w)+Math.PI)*SHELL_A/(Math.PI*2)|0)%SHELL_A,e0=(Math.asin(v/l)+Math.PI/2)*SHELL_E/Math.PI|0;for(let e=e0;e<Math.min(SHELL_E,e0+17);e++){const d=near[e*SHELL_A+a];if(d<8)return e>e0?1:Math.max(near[Math.max(0,e0-2)*SHELL_A+a]>8?.5:0,smooth(.07,.17,d-l))}return 0}
const tuck=(H,P,K,n)=>{const S=H.shell;if(!S||SI.hairLoops?.tuck(H,P,K,n))return;const{c,near,far}=S,fa=SHELL_A/(Math.PI*2),fe=SHELL_E/Math.PI;for(let i=0,o=0;i<n*K;i++,o+=4){if(H.under(P[o],P[o+1],P[o+2])<-.10)continue;const x=P[o]-c[0],y=P[o+1]-c[1],z=P[o+2]-c[2],l=Math.sqrt(x*x+y*y+z*z),q=Math.min(SHELL_E-1,(Math.asin(y/l)+Math.PI/2)*fe|0)*SHELL_A+((Math.atan2(x,z)+Math.PI)*fa|0)%SHELL_A;if(far[q]<0)continue;const to=near[q]-.022;if(l>to){const k=to/l;P[o]=c[0]+x*k;P[o+1]=c[1]+y*k;P[o+2]=c[2]+z*k}}}
// (Made again when more was put on the head.)
const headOf=ctx=>SI.shared(ctx,'combHead'+ctx.covers.length,()=>{const f=ctx.fig,R=f.rest,c=ctx.skullCentre,sums=SI.hairLoops?.fits(f,c),skull=fit(ctx,(x,y,z)=>y>6.7&&Math.abs(x)<.76&&!(y<7.4&&z>1.45),sums?.[0]),jaw=fit(ctx,(x,y,z)=>y>6.05&&y<7.05&&z>.55&&Math.abs(x)<.72,sums?.[1]),{rest}=skull
 const s=.075,o=[c[0]-1.75,c[1]-3.3,c[2]-1.6],n=[48,66,45],X=n[0],XY=n[0]*n[1],D=new Float32Array(XY*n[2]),F=new Float32Array(XY*n[2]*4),hat=ctx.covers.length>0
 // The kernel (mane) does the same as the lines below it.
 const Bs=ctx.bare,So=ctx.solid,K=!Object.hasOwn(Bs,'at')&&!Object.hasOwn(So,'at')&&So.s===Bs.s&&So.o.every((v,i)=>v===Bs.o[i])&&SI.kernel?.()
 if(K){const far=[o.map(v=>v-.1),o.map((v,i)=>v+(n[i]-1)*s+.1)],lie=[Bs.lend(),So.lend(...far)],N=D.length,F32=Float32Array,[a,soft,b1,s1,d1,f1,,e1,bx,m1,m2]=K.put([Float64Array,[...skull.rows.flat(),...c]],[Float64Array,N],[F32,lie[0]?0:Bs.F],[F32,lie[1]?0:So.F],[F32,N],[F32,N*4],[F32,N],[Int32Array,N],[Int32Array,12],[Uint8Array,Bs.seen||0],[Uint8Array,So.seen||0]);bx.set([lie[0]||b1.byteOffset,...Bs.d,Bs.seen?m1.byteOffset:0,m1.length-1,lie[1]||s1.byteOffset,...So.d,So.seen?m2.byteOffset:0,m2.length-1])
  K.mane(bx.byteOffset,Bs.s,Bs.o[0],Bs.o[1],Bs.o[2],hat?1:0,a.byteOffset,o[0],o[1],o[2],s,n[0],n[1],n[2],d1.byteOffset,f1.byteOffset,f1.byteOffset+N*16,e1.byteOffset,soft.byteOffset);D.set(d1);F.set(f1);Bs.seen?.set(m1);if(So!==Bs)So.seen?.set(m2)}else{
 for(let k=0,q=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<X;i++,q++){const x=o[0]+i*s,y=o[1]+j*s,z=o[2]+k*s,m=ctx.bare.at(x,y,z);
  // Hair lies on collars and shoulders, but under hats: above the jaw only the head itself counts when something is worn on it.
  if(hat){const h=smooth(6.45,6.75,rest(x,y,z)[1]);D[q]=h>=1?m:mix(ctx.solid.at(x,y,z),m,h)}else D[q]=ctx.solid.at(x,y,z)}
 // An ear under hair makes a gentle swell and not a shelf: blur the distances around it.
 const ear=[],B=new Float32Array(D.length);for(let k=1,z0;k<n[2]-1;k++)for(let j=1;j<n[1]-1;j++)for(let i=1;i<X-1;i++){const r=rest(o[0]+i*s,o[1]+j*s,o[2]+k*s),ax=Math.abs(r[0]),w=smooth(.50,.62,ax)*smooth(1.35,1.15,ax)*smooth(6.55,6.8,r[1])*smooth(7.85,7.6,r[1])*smooth(-.15,.12,r[2])*smooth(1.0,.8,r[2]);if(w>.01)ear.push(i+X*j+XY*k,w)}
 for(let t=0;t<7;t++){for(let e=0;e<ear.length;e+=2){const q=ear[e];B[q]=(D[q]*2+D[q-1]+D[q+1]+D[q-X]*1.5+D[q+X]*1.5+D[q-XY]+D[q+XY])/9}for(let e=0;e<ear.length;e+=2)D[ear[e]]=mix(D[ear[e]],B[ear[e]],ear[e+1])}
 for(let k=0,q=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<X;i++,q++){const gx=D[i<X-1?q+1:q]-D[i?q-1:q],gy=D[j<n[1]-1?q+X:q]-D[j?q-X:q],gz=D[k<n[2]-1?q+XY:q]-D[k?q-XY:q],l=Math.hypot(gx,gy,gz)||1,e=q*4;F[e]=D[q];F[e+1]=gx/l;F[e+2]=gy/l;F[e+3]=gz/l}}
 const out=[0,0,0,0],at=(x,y,z)=>{const u=clamp((x-o[0])/s,0,n[0]-1.001),v=clamp((y-o[1])/s,0,n[1]-1.001),w=clamp((z-o[2])/s,0,n[2]-1.001),i=u|0,j=v|0,k=w|0,fx=u-i,fy=v-j,fz=w-k,q=(i+X*j+XY*k)*4,A=4,B=X*4,C=XY*4,w00=(1-fy)*(1-fz),w10=fy*(1-fz),w01=(1-fy)*fz,w11=fy*fz,gx=1-fx
  for(let m=0;m<4;m++){const r=q+m;out[m]=(F[r]*gx+F[r+A]*fx)*w00+(F[r+B]*gx+F[r+A+B]*fx)*w10+(F[r+C]*gx+F[r+A+C]*fx)*w01+(F[r+B+C]*gx+F[r+A+B+C]*fx)*w11}
  const l=Math.hypot(out[1],out[2],out[3])||1;out[1]/=l;out[2]/=l;out[3]/=l;return out}
 // Under a hat or cap: how deep the skin below a point is covered, on the same grid. Hair there is pressed flat to the head.
 let C=null;if(hat){C=new Float32Array(D.length).fill(-1);if(!SI.hairLoops?.lid(ctx,D,F,n,o,s,C))for(let k=0,q=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<X;i++,q++){if(D[q]>.55||D[q]<-.12)continue;const e=q*4,b=D[q]-.012;C[q]=clamp(ctx.covered([o[0]+i*s-F[e+1]*b,o[1]+j*s-F[e+2]*b,o[2]+k*s-F[e+3]*b]),-1,.3)}}
 const under=(x,y,z)=>{if(!C)return-1;const u=clamp((x-o[0])/s,0,n[0]-1.001),v=clamp((y-o[1])/s,0,n[1]-1.001),w=clamp((z-o[2])/s,0,n[2]-1.001),i=u|0,j=v|0,k=w|0,fx=u-i,fy=v-j,fz=w-k,q=i+X*j+XY*k,g=1-fx;return((C[q]*g+C[q+1]*fx)*(1-fy)+(C[q+X]*g+C[q+X+1]*fx)*fy)*(1-fz)+((C[q+XY]*g+C[q+XY+1]*fx)*(1-fy)+(C[q+XY+X]*g+C[q+XY+X+1]*fx)*fy)*fz}
 // Triangles of the head and neck, for choosing roots.
 const idx=f.idx,tri=sums?.[2]||[];if(!sums)for(let i=0;i<idx.length;i+=3)if(R[idx[i]*3+1]>5.7&&Math.abs(R[idx[i]*3])<.95)tri.push(i)
 const both={at,tri,hat,under,shell:hat?shellOf(ctx):null,grid:()=>({o,s,n,F,C})};return{...skull,...both,jaw:{...jaw,...both}}})
/* ------------------------------------------------------------ colour ------------------------------------------------------------ */
/* How a strand lies in the mass, for SI.ink (hair.js), which lays the colour on. shade: the wisp's own lightness (1), greyer: 1 = the temples, where white comes first; u: 0 deep .. 1 outside. */
const INK=SI.ink,ink=(I,m,r,shade,greyer=0,u=.83,L=.5,x=0,pale=0)=>INK.note(I,m,normal(r),normal(r),(shade-1)*6,u,L,x,greyer,pale)
/* o {col, grey 0..1, greyCol, shine 0..1, vary, roots, tips, streaks}; dark hair, seen as one mass, throws back a little less. */
const inked=(set,o={})=>{const b=o.lin||linear(o.col||'#5b4632');return INK.done(set,{...o,shine:(o.shine??.09)*mix(.75,1.05,smooth(0,.20,(b[0]+b[1]+b[2])/3))},{vary:o.vary??1,keep:o.lin?{lin:o.lin}:undefined})}
/* ------------------------------------------------------------ the comb ------------------------------------------------------------ */
/* SI.comb(ctx, s) -> strands. s: {
     name, tint {col, grey, shine}, count (hairs), wisps (how many wisps), K (points per hair),
     region(rest,n) 0..1   where hair grows,
     flow(rest,g,t) -> [x,y,z]   the way it is combed, on the standard head (x to the sitter's left, y up, z forward). g is the wisp {rest, rank 0..1 (1 = outermost), side, a b c (its own chance numbers), s (length walked so far)},
     len(g) dm, high(rest,g) dm: how far from the skin the outermost hair lies, rise dm: how soon it gets there,
     fall(rest,g,t) 0..1: 1 = hangs freely, stand 0..1: how steeply it leaves the skin, stiff 0..1, sag 0..1: weight at the ends,
     cut(rest,g) > 0 inside the cut shape: the scissors,
     lock 0..1 and locks (number): wisps gather in larger locks (lockAt(rest) 0..1 weakens that by place), along: how far the roots of one wisp are scattered along the growth, clump 0..1: hairs of a wisp come together at the end, spread dm: half width of a wisp, deep: its thickness as a share of that,
     wave dm, waveSize dm, curl dm (radius), curlSize dm (rise per turn), frizz 0..1, ragged 0..1 (uneven ends), width dm (half width of a hair), side(rest) -> number: hair on different sides of a parting never mixes, jaw: true for beards, which turn with the chin } */
const frizz0=s=>s.frizz??.2
SI.comb=(ctx,s)=>{const set=SI.again(()=>combed(ctx,s)),out=set.ink?inked(set,{...s.tint,skin:undefined}):set;if(s.jaw)out.growth=s.name;return out}
const combed=(ctx,s)=>{const H=s.jaw?headOf(ctx).jaw:headOf(ctx),{fig}=ctx,r=ctx.rnd('comb'+(s.name||'')),R=fig.rest,N=fig.n,src=fig.p,idx=fig.idx,K=s.K||14,none={P:new Float32Array(0),K,col:new Float32Array(0),mat:{kind:'hair'}}
 // Thin or bald heads get fewer hairs, not the same number crowded together: area is the scalp (dm2) that count was meant for.
 const all=(s.count||36000)/(s.wisps||2600),kids=s.kids??(all>9?4:all>3?3:2),per=Math.max(1,Math.round(all*1.15/kids)),wisps=sum=>Math.max(20,Math.round((s.wisps||2600)*(s.area?clamp(sum/(s.area*(fig.height/2.185)**2),.05,1.15):1))),stiff=s.stiff??.45,size=clamp(fig.height/2.185,.6,1.1)*(ctx.child?.9:1),rise=(s.rise??.14)*size,lock=s.lock||0,nl=s.locks||220,life=lock?(s.life??(s.jaw?.6:1))*(H.hat?.3:1)*size:0,springs=s.loose??(s.jaw?0:.10),soft=!s.jaw&&s.soft!==0&&!s.region.wig,middle=s.jaw?ctx.fig.head.centre||ctx.skullCentre:ctx.skullCentre
 const wildOf=n=>s.jaw?Math.round(n*per*(s.stray??.012)):Math.round(n*per*(s.stray??clamp(.010+.034*frizz0(s)+.010*smooth(50,75,ctx.age),.010,.045))),spread=(s.spread??.045)*size,deep=s.deep??.45,clump=s.clump??.6,frizz=s.frizz??.2,ragged=s.ragged??.15,width=(s.width||.0026)*(ctx.child?.85:1)
 const locksOn=(P,I,m)=>s.masses===0||s.region.wig?[]:SI.masses(P,I,K,m,{r,c:middle,size,...(s.jaw?{count:9,body:.035,turn:.035,draw:.40,loose:1,rim:.06}:{body:H.hat?.02:.075,turn:H.hat?.02:.065,loose:H.hat?0:3}),...(s.curl?{turn:.02,pocket:.8}:{}),...s.masses}),strew=(P,I,m,wild)=>wild?SI.strays(P,I,K,m,wild,r,middle,{size,lift:s.jaw?.06:.10,side:s.jaw?.05:.06}):m
 const under=(P,I,m)=>{if(H.hat&&!s.jaw){tuck(H,P,K,m);if(!s.whole)/* a wig and a queue keep their ends */SI.fromUnderHat(ctx,P,I,K,m,r,ctx.skullCentre,fig.head.front,size)}},set=(P,I,masses)=>({P,K,masses,ink:I,mat:{kind:'hair',id:s.id||3,hair:{kids,fan:[spread*.55,spread*.42,spread*.40*(1-clump*.55),.30],thin:.62,deep:.7,fly:s.fly??.03,wander:s.wander??.004,swell:width*1.6}}})
 const made=SI.hairLoops?.comb(ctx,s,{H,r,K,per,wisps,stiff,size,rise,lock,nl,life,springs,soft,wildOf,spread,deep,clump,frizz,ragged,width,locksOn,strew,under,set});if(made)return made.none?none:made/* the same as all that follows, in WebAssembly */
 const sums=[],from=[];let sum=0;for(const i of H.tri){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,d=s.region([(R[a]+R[b]+R[c])/3,(R[a+1]+R[b+1]+R[c+1])/3,(R[a+2]+R[b+2]+R[c+2])/3],[N[a],N[a+1],N[a+2]]);if(d<=.02)continue;const ux=src[b]-src[a],uy=src[b+1]-src[a+1],uz=src[b+2]-src[a+2],vx=src[c]-src[a],vy=src[c+1]-src[a+1],vz=src[c+2]-src[a+2];sum+=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)*.5*d;sums.push(sum);from.push(i)}
 if(!from.length)return none
 const W=wisps(sum),G=[]
 // 1. Roots, spread evenly over the area; then each wisp is walked over the head.
 for(let w=0;w<W;w++){const pick=(w+r())/W*sum;let lo=0,hi=sums.length-1;while(lo<hi){const q=(lo+hi)>>1;if(sums[q]<pick)lo=q+1;else hi=q}const i=from[lo];let u=r(),v=r();if(u+v>1){u=1-u;v=1-v}const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,k=1-u-v,g3=(A,q)=>k*A[a+q]+u*A[b+q]+v*A[c+q],rest=[g3(R,0),g3(R,1),g3(R,2)],p=[g3(src,0),g3(src,1),g3(src,2)],n=unit([g3(N,0),g3(N,1),g3(N,2)])
  const g={rest,root:p,n,rank:w%10<(s.sleek??.5)*10?mix(.84,1,r()):mix(.12,.92,r()),a:r(),b:r(),c:r(),s:0};g.side=s.side?s.side(rest):0;g.den=s.region(rest,n)
  const L=Math.max(.02,s.len(g)*mix(.45,1,clamp(g.den*1.3))*size),st=L/(K-1),Q=new Float32Array(K*3),Nn=new Float32Array(K*3);let x=p[0],y=p[1],z=p[2],stop=K-1,frac=0,f=s.flow(rest,g,0),d=H.dir(f[0],f[1],f[2]),sd=s.stand??.5;typeof sd==='function'&&(sd=sd(rest,g));const hidden=H.hat&&H.under(...p)>.0;const thinly=s.jaw?1:mix(.35,1,smooth(.04,.42,g.den))/* the few hairs of a bald crown lie on it, and the front begins low */;if(hidden)sd=Math.min(sd,.05);let q=d[0]*n[0]+d[1]*n[1]+d[2]*n[2],dx=mix(d[0]-n[0]*q,n[0],sd),dy=mix(d[1]-n[1]*q,n[1],sd),dz=mix(d[2]-n[2]*q,n[2],sd),l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;x+=n[0]*.004;y+=n[1]*.004;z+=n[2]*.004;{const k=H.hat?.09*smooth(.026,.070,H.under(...p))*(1-clamp(loose(H.shell,rest[1],...p)*2)):0;Q[0]=x-n[0]*k;Q[1]=y-n[1]*k;Q[2]=z-n[2]*k}Nn.set(n)
  for(let j=1;j<K;j++){const t=j/(K-1);g.s=(j-1)*st;const m=H.rest(x,y,z),F=H.at(x,y,z),D=F[0],nx=F[1],ny=F[2],nz=F[3];f=s.flow(m,g,t);d=H.dir(f[0],f[1],f[2]);const free=s.fall?s.fall(m,g,t):0;q=(d[0]*nx+d[1]*ny+d[2]*nz)*(1-free);let wx=d[0]-nx*q,wy=d[1]-ny*q,wz=d[2]-nz*q;l=Math.hypot(wx,wy,wz)||1;wx/=l;wy/=l;wz/=l
   let hh=s.high(m,g)*size*g.rank*thinly*smooth(-rise*.35,rise,g.s+st*.5);const cap=H.hat?H.under(x,y,z):-1,slack=cap>-.06?loose(H.shell,m[1],x,y,z):0,airy=smooth(.5,1,slack);if(cap>-.06)hh=Math.min(hh,mix(.10,.020,smooth(-.06,.0,cap)*(1-airy*.8)))
   q=clamp((hh-D)/Math.max(st,.045)*.55,-.75,.75)*(1-free);wx+=nx*q;wy+=ny*q;wz+=nz*q;if(s.sag)wy-=s.sag*t*t;if(free)wy-=free*.7
   const e=stiff**Math.min(1,st/.06);dx=dx*e+wx*(1-e);dy=dy*e+wy*(1-e);dz=dz*e+wz*(1-e);l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;x+=dx*st;y+=dy*st;z+=dz*st
   const E=H.at(x,y,z),low=.006+.012*g.rank;if(E[0]<low){const k=low-E[0];x+=E[1]*k;y+=E[2]*k;z+=E[3]*k}else if(cap>.0&&E[0]>.026+.07*airy){const k=.026+.07*airy-E[0];x+=E[1]*k;y+=E[2]*k;z+=E[3]*k}
   // Well under the cap hair cannot be seen at all: it is sunk out of the way, so that a tight cap is never pierced.
   const sunk=H.hat?.11*smooth(.026,.070,H.under(x,y,z))*(1-clamp(slack*2)):0;Q[j*3]=x-E[1]*sunk;Q[j*3+1]=y-E[2]*sunk;Q[j*3+2]=z-E[3]*sunk;Nn[j*3]=E[1];Nn[j*3+1]=E[2];Nn[j*3+2]=E[3]
   if(s.cut&&stop===K-1){const v=s.cut(H.rest(x,y,z),g);if(v<0){stop=j-1;const u=j>1?s.cut(H.rest(Q[j*3-3],Q[j*3-2],Q[j*3-1]),g):.1;frac=u>0?u/(u-v):0;break}}}
  // Cut hair is spread over its points again, so that nothing is wasted beyond the scissors.
  let T=stop===K-1&&!frac?K-1:stop+frac;if(T<.35)continue;if(T<K-1){const q=Q.slice(),m=Nn.slice();for(let j=1;j<K;j++){const v=j/(K-1)*T,i=Math.min(K-2,v|0),f=v-i;for(let k=0;k<3;k++){Q[j*3+k]=q[i*3+k]*(1-f)+q[i*3+3+k]*f;Nn[j*3+k]=m[i*3+k]*(1-f)+m[i*3+3+k]*f}}}
  g.flat=hidden?.25:1;g.L=L*T/(K-1);g.Q=Q;g.N=Nn;g.shade=1+(g.b-.5)*.22*(s.tint?.vary??1);G.push(g)}
 if(!G.length)return none
 // 2. Larger locks: wisps lean towards a neighbour that leads.
 if(lock){const every=Math.max(2,Math.round(G.length/nl)),lead=[],cell=new Map(),S=.30,key=(x,y,z)=>Math.floor(x/S)*4096+Math.floor(y/S)*64+Math.floor(z/S);const order=G.map((g,i)=>[g.c,i]).sort((a,b)=>a[0]-b[0]);for(let i=0;i<order.length;i+=every){const g=G[order[i][1]];g.lead=g;g.Q0=g.Q;g.tone=1+(g.a-.5)*.20;lead.push(g);const k=key(...g.root);cell.get(k)?.push(g)||cell.set(k,[g])}
  for(const g of G){if(g.lead)continue;let bd=1e9,b=null;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++)for(const l of cell.get(key(g.root[0]+i*S,g.root[1]+j*S,g.root[2]+k*S))||[]){if(l.side!==g.side)continue;const e=(l.root[0]-g.root[0])**2+(l.root[1]-g.root[1])**2+(l.root[2]-g.root[2])**2;if(e<bd){bd=e;b=l}}if(!b)continue;g.lead=b;g.shade*=b.tone;const k0=lock*(.55+.45*g.a)*(s.lockAt?s.lockAt(g.rest):1),q=g.Q;for(let j=1;j<K;j++){const t=j/(K-1),w=k0*smooth(.12,.95,t);for(let k=0;k<3;k++)q[j*3+k]=mix(q[j*3+k],b.Q0[j*3+k],w)}}}
 /* 2a. A lock is a small round body, not a stripe: its middle lies higher than the seams beside it, every lock has a level of its own, it swings a little across its neighbours, and here and there one springs loose at the tip.
    That is what makes light, shade and an uneven outline, and what a painter puts down first. life 0..2 how much (1), loose 0..1 the share of locks that spring (by mess). */
 if(life){const half=.5*Math.sqrt(Math.max(.05,sum)/nl);for(const g of G){const l=g.lead;if(!l)continue;const Q=g.Q,Nn=g.N,n=l.n,e0=[l.Q0[6]-l.Q0[0],l.Q0[7]-l.Q0[1],l.Q0[8]-l.Q0[2]],S0=cross(n,e0),sl=Math.hypot(...S0)||1,v=((g.root[0]-l.root[0])*S0[0]+(g.root[1]-l.root[1])*S0[1]+(g.root[2]-l.root[2])*S0[2])/sl/half,d=Math.min(1.5,Math.abs(v)),own=l.b,turn=l.a*7.31%1,fr=(l.a*3.7+l.b*7.13)%1<springs?1:0,far=Math.min(1,g.L/.5),vol=clamp(s.high(g.rest,g)/.10,.2,1.3)*(s.lockAt?s.lockAt(g.rest):1)*(s.jaw?1:smooth(.05,.45,g.den)),k0=life*vol*far*g.flat
   g.shade*=1+life*(.16*(own-.5)-.15*smooth(.45,1.25,d));for(let j=1;j<K;j++){const t=j/(K-1),i=j*3,b=Math.max(0,i-3),c=Math.min(K*3-3,i+3),out=k0*(.075*own+.045*(1-.8*d*d))*smooth(.05,.45,t)*(1-.35*smooth(.7,1,t))+(fr?k0*.15*(.4+.6*own)*smooth(.45,.95,t)**1.5:0),sway=k0*(turn-.5)*(.16+.26*fr)*t**1.6,x=Nn[i],y=Nn[i+1],z=Nn[i+2],tx=l.Q0[c]-l.Q0[b],ty=l.Q0[c+1]-l.Q0[b+1],tz=l.Q0[c+2]-l.Q0[b+2],tl=Math.hypot(tx,ty,tz)||1;g.M||(g.M=new Float32Array(K*3));g.M[i]=x*out+(y*tz-z*ty)/tl*sway;g.M[i+1]=y*out+(z*tx-x*tz)/tl*sway;g.M[i+2]=z*out+(x*ty-y*tx)/tl*sway}}
  for(const g of G)if(g.M)for(let i=3;i<K*3;i++)g.Q[i]+=g.M[i]}
 // 2b. The edge: short fine hairs before the hairline, each on its own, paler where they thin out, so that hair grows out of a forehead and is not set on it.
 const EH=[];if(soft){const edge=G.filter(g=>g.den<.80&&g.rest[2]>.10&&g.rest[1]>6.9),every=Math.max(1,edge.length/760),F0=[0,0,0];for(let q=0;q<edge.length;q+=every){const g=edge[q|0],Q=g.Q,n=g.n,p=g.root;let tx=Q[3]-Q[0],ty=Q[4]-Q[1],tz=Q[5]-Q[2],l=tx*n[0]+ty*n[1]+tz*n[2];tx-=n[0]*l;ty-=n[1]*l;tz-=n[2]*l;l=Math.hypot(tx,ty,tz)||1;const T0=[tx/l,ty/l,tz/l],S0=cross(n,T0),R0=(a,b)=>s.region(H.rest(p[0]+T0[0]*a+S0[0]*b,p[1]+T0[1]*a+S0[1]*b,p[2]+T0[2]*a+S0[2]*b),n),ga=R0(.05,0)-R0(-.05,0),gb=R0(0,.05)-R0(0,-.05),gl=Math.hypot(ga,gb);if(gl<.04)continue;const O=[0,1,2].map(k=>-(T0[k]*ga+S0[k]*gb)/gl);
   for(let c=0;c<8;c++){const b=(-.05+.165*r()**1.5)*size,sd=(r()-.5)*.15*size,x=p[0]+O[0]*b+S0[0]*sd,y=p[1]+O[1]*b+S0[1]*sd,z=p[2]+O[2]*b+S0[2]*sd,E=H.at(x,y,z);if(H.hat&&H.under(x,y,z)>-.02)continue;const d=E[0]-.002,far=clamp(b/(.105*size));EH.push({g,o:[x-E[1]*d-Q[0],y-E[2]*d-Q[1],z-E[3]*d-Q[2]],S0,dev:normal(r)*.38,L:Math.min(g.L,(.06+.17*r())*size*(1-.45*far)),far,n})}}}
 // 3. Hairs. Waves run through neighbouring wisps together, because their phase comes from the place and not from chance.
 const wild=wildOf(G.length),n=G.length*per+EH.length+wild,P=new Float32Array(n*K*4),I=INK.book(n),T=new Float32Array(K*9),Q8=SI.quick?.(n*K),hold=Q8&&{Q:new Float32Array(G.length*K*3),N:new Float32Array(G.length*K*3),g:new Float64Array(G.length*11),h:new Float64Array(G.length*per*8)}/* the hairs themselves are worked out for all wisps together, in WebAssembly where it can be had (quick.c, tufts) */;let m=0,gi=0
 for(const g of G){const place=INK.across(g.rest[0],g.rest[1]-7.6,g.rest[2]-.5);const Q=g.Q,Nn=g.N;const u=g.root,ph=s.wave?ctx.noise3(u[0]*1.7+9,u[1]*1.7,u[2]*1.7)*9.4+g.a*.7:0,own=g.lead||g,pc=own.b*6.28+(g.a-.5)*(s.curlLoose??1.6),hand=own.a<.5?1:-1,wd=width
  if(!hold)for(let j=0;j<K;j++){const i=Math.max(0,j-1)*3,k=Math.min(K-1,j+1)*3;let tx=Q[k]-Q[i],ty=Q[k+1]-Q[i+1],tz=Q[k+2]-Q[i+2],l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;let nx=Nn[j*3],ny=Nn[j*3+1],nz=Nn[j*3+2];if(l<1e-5)tx=1;const d=nx*tx+ny*ty+nz*tz;if(Math.abs(d)>.97){nx=T[Math.max(0,j-1)*9+3];ny=T[Math.max(0,j-1)*9+4];nz=T[Math.max(0,j-1)*9+5]}const e=nx*tx+ny*ty+nz*tz;nx-=tx*e;ny-=ty*e;nz-=tz*e;l=Math.hypot(nx,ny,nz);if(l<1e-4){nx=0;ny=-tz;nz=ty;l=Math.hypot(ny,nz)||1}nx/=l;ny/=l;nz/=l;T.set([tx,ty,tz,nx,ny,nz,ty*nz-tz*ny,tz*nx-tx*nz,tx*ny-ty*nx],j*9)}
  const small=clamp(g.L/.55,.06,1),fine=mix(.40,1,clamp(g.den*1.1)),root=mix(s.jaw?0:.55,1,smooth(.15,.95,g.den));const greyer=(s.jaw?.16:smooth(7.9,7.3,g.rest[1])*.5)+(s.greyer||0)
  if(hold){hold.Q.set(Q,gi*K*3);hold.N.set(Nn,gi*K*3);hold.g.set([ph,pc,hand,small,root,g.flat,g.L,g.c,g.b,own.c],gi*11);gi++}
  for(let c=0;c<per;c++){const o1=normal(r)*.62,o2=normal(r)*.62,o3=(r()-.5)*2,f1=normal(r)*frizz*small,f2=normal(r)*frizz*small,f3=r()*6.28,long=(1-ragged*r()**1.6)*(r()<.04?1.06:1),wi=wd*fine*(.7+.6*r());
   if(hold){const e=m*8,h=hold.h;h[e]=o1;h[e+1]=o2;h[e+2]=o3;h[e+3]=f1;h[e+4]=f2;h[e+5]=f3;h[e+6]=long;h[e+7]=wi}
   else for(let j=0;j<K;j++){const t0=j/(K-1),t=Math.min(1,t0*long),v=t*(K-1),i=Math.min(K-2,v|0),f=v-i,a=i*3,b=j===K-1?i*9:Math.round(v)*9,sp=spread*mix(.95,1.25,smooth(0,.25,t))*(1-clump*smooth(.35,1,t)),se=g.L*t;const near=1-smooth(0,.3,t);let A=(o1*sp*(1+near*(s.rootSpread??.8)*root))+f1*t*t*.10+Math.sin(se*11+f3)*f2*.010*smooth(0,.2,t),B=(o2*sp*deep+f2*t*t*.06)*(g.flat<1?mix(g.flat,1,smooth(.3,.9,t)):1),x=Q[a]*(1-f)+Q[a+3]*f,y=Q[a+1]*(1-f)+Q[a+4]*f,z=Q[a+2]*(1-f)+Q[a+5]*f;
    if(s.wave){const q=se/((s.waveSize||.45)*(.78+.5*g.c))*6.2832+ph,k=s.wave*(.6+.8*g.b)*small*small*smooth(.02,.35,t);A+=Math.sin(q)*k;B+=Math.cos(q)*k*.42}
    if(s.curl){const q=se/((s.curlSize||.3)*(.85+.3*own.c))*6.2832*hand+pc+o1*.35,k=s.curl*clamp(g.L/.4)*smooth(.05,.40,t);A+=Math.cos(q)*k;B+=(Math.sin(q)*.8+.2)*k}
    // Roots sit on the skin; the shift along the hair fades out as it grows.
    const e=(o3*spread*(s.along??1.5)*root+(1-root)*.02)*(1-smooth(0,.7,t));B=B*smooth(0,.12,t)+(j?0:-.004);if(B<0&&s.press!==false)B*=.5;const o=(m*K+j)*4;P[o]=x+T[b+6]*A+T[b+3]*B+T[b]*e;P[o+1]=y+T[b+7]*A+T[b+4]*B+T[b+1]*e;P[o+2]=z+T[b+8]*A+T[b+5]*B+T[b+2]*e;P[o+3]=wi*(1-(s.taper??.65)*smooth(.5,1,t0))*(j<3?mix(root,1,[.25,.65,.9][j]):1)}
   ink(I,m,r,g.shade,greyer*2,mix(.50,1,g.rank),g.L,place);m++}}
 if(hold&&m){Q8.open();const p=Q8.get(m*K*4);Q8.x.tufts(Q8.in(hold.Q),Q8.in(hold.N),Q8.in(hold.g),Q8.in(hold.h),gi,per,K,Q8.doubles([spread,clump,s.rootSpread??.8,deep,s.wave||0,s.waveSize||.45,s.curl||0,s.curlSize||.3,s.along??1.5,s.press!==false?1:0,s.taper??.65]),p,Q8.get(gi*3));Q8.out(p,m*K*4,P.subarray(0,m*K*4))}
 const masses=locksOn(P,I,m);m=strew(P,I,m,wild)
 for(const e of EH){const{g,o,S0}=e,Q=g.Q,wi=width*mix(.72,.26,e.far)*(.8+.4*r()),bow=normal(r)*.10;for(let j=0;j<K;j++){const t=j/(K-1),v=t*e.L/g.L*(K-1),i=Math.min(K-2,v|0),f=v-i,a=i*3,k=(m*K+j)*4,dv=(e.dev*t+bow*t*t)*e.L,low=.35*t;for(let c=0;c<3;c++)P[k+c]=Q[a+c]*(1-f)+Q[a+3+c]*f+o[c]*(1-low)+S0[c]*dv;P[k+3]=wi*(1-.85*smooth(.25,1,t))}ink(I,m,r,g.shade*1.05,.4,.9,e.L,INK.across(g.rest[0],g.rest[1]-7.6,g.rest[2]-.5),clamp(.14+.60*e.far));m++}
 under(P,I,m);return set(P.subarray(0,m*K*4),I.subarray(0,m*INK.size),masses)}
/* ------------------------------------------------------------ where men's hair grows ------------------------------------------------------------ */
/* The hairline as a height for every direction around the head (0 = the middle of the forehead, PI/2 = the ear, PI = the nape).
   high 0..1 lifts the whole forehead, temples 0..1 recedes at the corners, burns: how low the hair runs before the ear (7.25 cut off .. 6.75 long), nape: how low behind,
   bald 0..4 (may be 1.5): 1 corners, 2 deep corners and a thin crown, 3 a thin top with a bald crown, 4 only a fringe round the back; thin 0..1 thins the top. */
const LINE=[[0,7.93],[.28,7.946],[.53,7.927],[.65,7.868],[.73,7.731],[.88,7.524],[1.0,7.35],[1.10,0],[1.34,0],[1.42,7.42],[1.85,7.42],[1.98,7.08],[2.15,6.80],[2.5,6.62],[3.15,6.56]]
/* The forehead of one certain person, in millimetres as seen from the front and beside whatever the words above say; every style that grows from this line or from the women's (hair-women.js) follows it.
   line_mm -15..45 the whole edge higher, corner_mm -15..45 its corners further back (corner_l_mm, corner_r_mm: the sitter's left and right one by itself), peak_mm -6..18 the middle hangs down in a point. -> (x, z) -> dm, or null */
SI.ownEdge=h=>{const n=(v,a,b)=>v==null||!Number.isFinite(+v)?0:clamp(+v,a,b)/100;if(!h)return null;const up=n(h.line_mm,-15,45),l=n(h.corner_l_mm??h.corner_mm,-15,45),r=n(h.corner_r_mm??h.corner_mm,-15,45),peak=n(h.peak_mm,-6,18);if(!up&&!l&&!r&&!peak)return null;return(x,z)=>{const az=Math.atan2(Math.abs(x),z-.50);return az>1.05?0:up*smooth(1.02,.80,az)+(x>0?l:r)*Math.exp(-(((az-.56)/.25)**2))*smooth(1.02,.86,az)-peak*Math.exp(-((az/.13)**2))}}
/* A hairline wraps around the temple, where a height for each longitude
   cannot describe the point above the sideburn. Unroll the scalp and
   measure radii from the brow instead. Angles run down from the midline.
   Mean and four rotated principal components from 25 visible outlines
   in DeBruine & Jones, Face Research Lab London Set (see NOTICES.md).
   One unit is one standard deviation. Positions are in template mm. */
const angles=[0,.15,.3,.45,.56,.65,.73,.81,.9,1,1.12,1.25,1.4,1.56,1.74]
const contour=[58.9,59.8,63.7,70.6,76.8,81.1,85.7,87.7,87,82.8,77,75.2,80.7,86.6,92.4]
const variation=[
 [6.8,6.5,6.8,7.1,6,3.8,2.1,.5,0,-.4,.5,-.1,-.8,-1.2,-.4], // forehead
 [3.4,4.2,6.3,9.5,12.2,13.7,13.2,11,6.7,3.6,1.9,1.6,.8,1.4,1.4], // corner
 [.9,.3,-.4,-1.9,-2.3,.2,2.9,5.8,9,9.9,7.6,3.9,1.5,1.5,.8], // temple
 [-1,-.8,-.2,-.1,.4,1.2,.9,.5,.3,-.4,.9,2,2.9,3,5.9] // sideburn
]
const curvedLine=(o,noise,back)=>{
 const radii=contour.map((a,i)=>{
  for(let j=0;j<4;j++)a+=variation[j][i]*clamp(Number(o.course[j])||0,-2.5,2.5)
  return clamp(a,contour[i]*.66,Math.min(118,contour[i]*1.48))
 })
 const last=angles.length-1
 const slopes=radii.map((r,i)=>{
  if(!i||i===last)return 0
  const a=(r-radii[i-1])/(angles[i]-angles[i-1]),b=(radii[i+1]-r)/(angles[i+1]-angles[i])
  return a*b>0?2*a*b/(a+b):0
 })
 const thin=o.thin||0,burns=o.burns??7.06,bald=o.bald||0
 return(x,y,z)=>{
  if(z<.72||y<7.11)return back(x,y,z)
  const az=Math.atan2(Math.abs(x),z-.50),s=90*az
  const high=(6+(o.high||0)*36)*smooth(1.02,.80,az)
  const corners=((o.temples||0)*34+clamp(bald)*30)*Math.exp(-(((az-.56)/.24)**2))
  const v=(y-7.37)*100-high-corners,phi=Math.atan2(s,v)
  const blend=smooth(1,.62,bald)*smooth(1.26,1.10,az)*smooth(1.88,1.71,phi)*smooth(7.11,7.21,y)*smooth(.72,.86,z)
  if(!blend)return back(x,y,z)
  let i=0
  while(i<last-1&&angles[i+1]<phi)i++
  const step=angles[i+1]-angles[i],t=clamp((phi-angles[i])/step)
  const r=mix(radii[i],radii[i+1],t*t*(3-2*t))+step*t*(1-t)*mix(slopes[i],-slopes[i+1],t)
  const drift=(noise(x*6+40,az*7+y*3)-.5)*4.5+(noise(x*17+9,az*23)-.5)*1.4
  // The measured line crosses the transition band, a few mm past the first roots.
  const d=smooth(-2,16+6*thin,Math.hypot(s,v)-r+4*smooth(1.03,.72,phi)-drift)
  const side=mix(.42,1,smooth(burns-.02,burns+.42,y+.25*smooth(.95,.75,az)))
  const density=d*side*(1-thin*.72*smooth(7.60,7.95,y))
  return blend===1?density:mix(back(x,y,z),density,blend)
 }
}
/* Move the two corners along the scalp, independently of the height of
   the forehead. Measure down from this cut's own centre. Sampling the
   line at a different longitude keeps the roots on the skin, including
   the downward turn below a receding corner. */
SI.templeLine=(h,at,density=false)=>{
 const a=h?.temple_mm
 if(!Array.isArray(a))return at
 const d=[0,1,2,3,4].map(i=>clamp(+a[i]||0,-18,18))
 // Keep neighbouring moves close enough for a continuous turn.
 for(let i=1;i<5;i++)d[i]=clamp(d[i],d[i-1]-8,d[i-1]+8)
 if(!d.some(Boolean))return at
 let lo=7.45,hi=8.42
 for(let j=0;j<10;j++){
  const y=.5*(lo+hi)
  if(at(0,y,1.26)>(density?.16:0))hi=y
  else lo=y
 }
 const centre=(lo+hi)*.5
 return(x,y,z)=>{
  if(y<7.38||z<=.55)return at(x,y,z)
  const dx=Math.abs(x),dz=z-.5,s=90*Math.atan2(dx,dz)
  const w=smooth(7.38,7.60,y)*smooth(9,43,s)*smooth(126,81,s)
  if(!w)return at(x,y,z)
  // High on the forehead the line runs across the head. Move it
  // mostly upwards there and increasingly sideways at the temple.
  const depth=77*(centre-y)+.26*(s-40)
  const t=clamp((depth-2)/8,0,4),i=Math.min(3,t|0)
  const move=w*mix(d[i],d[i+1],t-i)
  const angle=move*mix(.55,1,smooth(30,65,s))/90
  const lift=.0065*move*smooth(82,34,s)
  const c=Math.cos(angle),b=Math.sin(angle)
  return at(Math.sign(x)*(dx*c-dz*b),y-lift,.5+dz*c+dx*b)
 }
}
/* A free root line on the unrolled scalp. Above the bridge of the
   nose, trace ten rays from vertical to horizontal in ten degree
   steps. Each meets the boundary once, even at a receding temple.
   Hermite interpolation with limited tangents avoids overshooting
   the measured corners. Either side can keep its original cut. */
SI.freeRoots=h=>Array.isArray(h?.roots_l_mm)||Array.isArray(h?.roots_r_mm)
SI.rootLine=(h,at,noise,density=false)=>{
 const read=a=>Array.isArray(a)&&a.length===10&&a.every(Number.isFinite)?
  a.map(v=>clamp(v,35,130)):null
 const l=read(h.roots_l_mm),r=read(h.roots_r_mm)
 if(!l&&!r||h.bald>=1)return at
 if(l&&r)l[0]=r[0]=(l[0]+r[0])*.5
 const slope=a=>a&&a.map((v,i)=>{
  if(!i||i===9)return 0
  const p=v-a[i-1],q=a[i+1]-v
  return p*q>0?2*p*q/(p+q):0
 })
 const dl=slope(l),dr=slope(r),fine=clamp(h.fine_mm??9,0,18)
 return(x,y,z)=>{
  const a=x<0?r:l
  if(!a||z<.55||y<7.31)return at(x,y,z)
  const u=85*Math.atan2(Math.abs(x),z-.5),v=100*(y-7.30)
  const w=smooth(7.31,7.48,y)*smooth(122,104,u)*(l&&r?1:smooth(0,20,u))
  if(!w)return at(x,y,z)
  const k=Math.atan2(u,v)*18/Math.PI,i=Math.min(8,k|0),t=k-i,b=x<0?dr:dl
  const radius=mix(a[i],a[i+1],t*t*(3-2*t))+t*(1-t)*mix(b[i],-b[i+1],t)
  const ripple=(noise(x*6+40,y*5+z*6)-.5)*.49+(noise(x*18+9,y*22-z*13)-.5)*.24
  const d=Math.hypot(u,v)-radius-fine*ripple
  const edge=density?smooth(-4,12+fine*.45,d)*(1-.72*(h.thin||0)*smooth(7.60,7.95,y)):d*.01
  return w===1?edge:mix(at(x,y,z),edge,w)
 }
}
const hairline=(o,noise)=>{
 if(SI.freeRoots(o))return SI.rootLine(o,hairline({...o,roots_l_mm:null,roots_r_mm:null},noise),noise,true)
 if(Array.isArray(o.temple_mm))return SI.templeLine(o,hairline({...o,temple_mm:null},noise),true)
 const own=SI.ownEdge(o);if(own){const at=hairline({...o,line_mm:0,corner_mm:0,corner_l_mm:0,corner_r_mm:0,peak_mm:0},noise);return(x,y,z)=>at(x,y-own(x,z),z)}
 if(Array.isArray(o.course)&&(o.bald||0)<1)return curvedLine(o,noise,hairline({...o,course:null},noise))
 const high=o.high||0,temples=o.temples||0,bald=o.bald||0,thin=o.thin||0,burns=o.burns??7.06,nape=(o.nape??6.56)-6.56,A=Float64Array.from(LINE,l=>l[0]),Y=Float64Array.from(LINE,l=>l[1]||burns),N=LINE.length
 return $('spot.hairline',{N,A,Y,nape,bald,high,temples,noise,thin,burns},(x,y,z)=>{const ax=Math.abs(x),az=Math.atan2(ax,z-.50);let i=0;while(i<N-2&&A[i+1]<az)i++;const f=clamp((az-A[i])/(A[i+1]-A[i]));let h=mix(Y[i],Y[i+1],f*f*(3-2*f)*.5+f*.5);if(az>1.9)h+=nape*smooth(1.9,2.4,az)
  const front=smooth(1.02,.80,az),corner=Math.exp(-(((az-.56)/.24)**2)),b=clamp(bald);h+=front*(high*.36+clamp(bald-1.2)*.20*smooth(.9,0,az))+front*b*.07+corner*(temples*.34+b*.21+clamp(bald-1)*.20);h+=(noise(x*6+40,az*7+y*3)-.5)*.045+(noise(x*17+9,az*23)-.5)*.014
  let d=smooth(-.02,.18+.06*thin+.05*b,y-h);if(d<=0)return 0;if(az>1.38&&az<1.92&&y<7.42&&ax>.66)return 0
  // The hair before the ear is thinner and shorter than that of the head.
 if(az<1.36)d*=mix(.42,1,smooth(burns-.02,burns+.42,y+.25*smooth(.95,.75,az)));
 const top=smooth(7.60,7.95,y+Math.max(0,.30-z)*.15);if(bald>1){const cr=Math.hypot(x,(z-.18)*.95),rr=mix(.10,.62,clamp((bald-1.2)/2.4));d*=1-clamp((bald-1)*.55)*smooth(rr+.16,rr-.16,cr)*smooth(7.7,8.0,y)}if(bald>2)d*=1-clamp((bald-2)*.80)*top*smooth(-.35,.45,z+.25*(bald-2));if(bald>3)d*=1-.995*smooth(0,1,bald-3)*smooth(7.48,7.86,y+.12*smooth(.2,-.3,z)+(noise(x*11+z*9,y*12)-.5)*.10);return d*(1-thin*.72*top)})}
/* Balding and grey that belong to an age, when the spec says nothing. The sitter's own chance decides who keeps his hair. */
const settled=(ctx,h)=>{const r=ctx.rnd('hairline'),luck=r(),luck2=r(),a=ctx.age,o={...h};if(h.course===undefined&&h.line_mm==null&&h.corner_mm==null&&h.corner_l_mm==null&&h.corner_r_mm==null&&h.peak_mm==null&&!ctx.female&&a>=15&&/^now-(quiff|crop|slick|side-part|crew|buzz|undercut|coils|pixie)$/.test(h.style)){
  const draw=ctx.rnd('scalp contour')
  o.course=variation.map(()=>clamp(normal(draw),-2,2))
 }
 if(h.bald===undefined&&h.temples===undefined&&h.high===undefined){const k=clamp((a-24)/50);o.temples=clamp(k*1.1-.25+luck*.5)*(a<20?0:1);o.high=k*luck*.35;o.bald=a<30?0:clamp((k*4.9*luck**2.3),0,4)}
 if(o.bald===undefined)o.bald=ctx.female||a<30?0:clamp(((o.temples||0)-.42)/.5)*3.3*smooth(32,64,a);o.thin=h.thin??clamp((a-50)/60)*(.3+.7*luck2);o.grey=h.grey??clamp((a-36-luck2*14)/34)**1.2;o.thick=clamp((h.thick??.5)*(1-.25*o.thin)-.09*(o.bald||0));if(h.burns===undefined&&/wreath|chinstrap|whiskers|chops|burnsides|spade|pointed|full|trimmed|patriarch|short|stubble/.test(ctx.spec.beard?.style||''))o.burns=6.95;if(a<13)o.high=(o.high||0)-.26*smooth(13,4,a);const lad=smooth(34,18,a)*smooth(6,14,a);/* a lad's hairline is low and square */o.high=(o.high||0)-.12*lad;o.temples=(o.temples||0)-.34*lad;if(h.burns===undefined&&a<17)o.burns=mix(7.20,7.06,smooth(13,17,a));o.part=h.part??(luck2<.72?1:-1);o.mess=h.mess??.25;return o}
/* Skin seen through short or thin hair takes some of its colour, as a scalp does. */
const tintScalp=(ctx,region,o,k,jaw=false)=>{const m=ctx.skin;if(!m||!m.rest||o.tintLin)return;const n=m.p.length/3,c=m.c||(m.c=new Float32Array(n*3).fill(1)),h=linear(SI.ink.grown(o)),g=linear(o.greyCol||'#c4c0b8'),s=m.mat.col||[.7,.45,.35],gr=clamp(o.grey||0)*(1-.9*clamp(o.greyAt||0)),want=[0,1,2].map(i=>clamp(mix(h[i],g[i]*.8,gr)*1.6/s[i],.04,1));// The short comb and the part already supply the local root density.
 // An offset sample paints hair colour onto the forehead across the edge.
 if(region.here&&!jaw){
  const dark=mix(1.48,1.05,smooth(.02,.22,h[1]))
  for(let i=0;i<n*3;i+=3){
   if(m.rest[i+1]<6.3)continue
   const density=clamp(region([m.rest[i],m.rest[i+1],m.rest[i+2]]))
   if(!density)continue
   const shade=k*dark*density*smooth(.06,.68,density)
   for(let j=0;j<3;j++)c[i+j]*=mix(1,want[j],shade)
  }
  return
 }
 if(!region.here&&SI.hairLoops?.scalp(m.rest,c,n,region,want,k,mix(1.55,1.05,smooth(.02,.22,h[1])),jaw))return;for(let i=0;i<n;i++){if(m.rest[i*3+1]<(jaw?5.7:6.3))continue;const x=m.rest[i*3],y=m.rest[i*3+1],z=m.rest[i*3+2],d=clamp(region([x,y,z])*.6+.5*region([x,y+.055,z-.06]))*k*mix(1.55,1.05,smooth(.02,.22,h[1]));if(d>0)for(let q=0;q<3;q++)c[i*3+q]*=mix(1,want[q],d)}}
/* ------------------------------------------------------------ ways of combing ------------------------------------------------------------ */
const YC=7.62,ZC=.50
// Tangents on a round head. across: over the top and down the sides, away from a parting. back: from the forehead over the crown to the nape. whorl: outwards from the swirl on the crown.
const across=([x,y,z],s)=>{const l=Math.hypot(x,y-YC)||1;return[s*(y-YC)/l,-s*x/l,0]},back=([x,y,z])=>{const l=Math.hypot(z-ZC,y-YC)||1,k=smooth(8.15,7.7,y),v=smooth(-.05,.35,z);return[0,mix((z-ZC)/l,mix(-1,-.42,v),k),mix(-(y-YC)/l,-1.05*v,k)]},whorl=([x,y,z],wx=.10,tw=.5)=>{const u=[x-wx,y-8.44,z-.06],n=unit([x,y-YC,z-ZC]),d=dot(u,n),t=[u[0]-n[0]*d,u[1]-n[1]*d,u[2]-n[2]*d],l=len(t)||1,k=tw*smooth(.75,.05,l),c=cross(n,t);return[(t[0]+c[0]*k)/l,(t[1]+c[1]*k)/l,(t[2]+c[2]*k)/l]}
const blend=(...q)=>{const o=[0,0,0];for(let i=0;i<q.length;i+=2)for(let k=0;k<3;k++)o[k]+=q[i][k]*q[i+1];return o},DOWN=[0,-1,0]
// The sitter's own curl adds to what the curling iron or the rag did.
const curlOf=(o,q)=>{const a=q.curl||0;return a+(o.curl||0)*(1-Math.min(1,a))}
/* The styles are registered at the end. Every maker gets (ctx, o) with o = settled spec. */
const styles={},style=(names,make)=>{for(const n of names.split(' '))styles[n]=(ctx,h)=>make(ctx,settled(ctx,h),n)}
const tintOf=(o,shine=.09)=>({col:o.col,grey:o.grey,greyAt:o.greyAt,greyCol:o.greyCol,roots:o.roots,tips:o.tips,streaks:o.streaks,sun:o.sun,shine:o.shine??shine})
SI.mane={get kit(){return{parted,brushed,natural,long,shortBack,locksOf,pull,curls,ringlets,tail,DOWN}},headOf,hairline,settled,tintScalp,across,back,whorl,blend,styles,style,tintOf,inked,ink}

/* Side parting, 1840-1960 and later: hair thrown over the top from a parting, the sides brushed down or back.
   o.over: volume on top dm, ears: how low the sides hang (7.38 clear of the ear .. 6.9 over it), backs: how much it is brushed back, sleek 0..1. */
// Barbers cut the back in steps: hair from the crown ends at a height (weight), and below it only the clipped hair of the neck is seen.
const graded=(g,nape,weight,az)=>weight?Math.max(0,weight-nape)*smooth(1.55,2.0,az)*smooth(7.05,7.55,g.rest[1])*smooth(.80,.30,g.rest[2])*(1-.8*g.b):0,lo0=(o,q)=>(o.nape??q.nape??6.6)
const parted=(ctx,o,q)=>{const line=q.line||hairline({...o,burns:o.burns??q.burns,nape:o.nape??q.nape},ctx.noise),px=(o.part===0?0:.30*Math.sign(o.part)*(.8+.2*Math.abs(o.part))),end=q.partEnd??.12,s0=px>=0?1:-1,thick=mix(.65,1.35,o.thick),L=o.length||1
 // On which side of the parting: the parting runs back from the forehead and ends near the crown.
 const partX=$('num.partX',{px},z=>px*mix(1.0,.86,smooth(1.2,.2,z))),side=$('side.parted',{partX},r=>r[0]>partX(r[2])?1:-1),big=$('num.big',{px,s0},s=>px===0||s!==s0)
 const region=$('region.parted',{line},r=>{const d=line(...r);if(!d)return 0;return d})/* the parting needs no bare strip: hair combed to both sides opens it */
 tintScalp(ctx,region,o,q.scalp??.4)
 const flow=$('flow.parted',{big,q,DOWN,s0},(r,g,t)=>{const[x,y,z]=r,low=smooth(8.02,7.62,y),s=g.side,a=across(r,s),b=back(r),bk=(big(s)?q.back:q.backSmall)??.5,nearBack=smooth(.25,-.15,z);const edge=smooth(.85,1.2,z)*smooth(8.25,7.85,y)*(q.open??1.4),top=blend(a,1,b,bk+nearBack*1.2+edge+smooth(1.05,1.3,z)*.35),sd=blend(DOWN,1,[0,0,-1],(q.sideBack??.6)+edge*.8);const own=q.sides2?.(r,g);return own?.[0]?blend(blend(top,1-low,sd,low),1-own[0],[own[1],own[2],own[3]],own[0]*1.6):blend(top,1-low,sd,low,whorl(r,.05*s0,.3),nearBack*.8*(1-low))})
 // Beside the parting the hair lies flat on the skull and only gathers height farther out, so that the outline of the head stays one curve and the parting is a line, not a furrow.
 const high=$('high.parted',{big,end,partX,thick,q},(r,g)=>{const[x,y,z]=r,up=smooth(7.55,8.05,y),fr=smooth(.6,1.25,z)*up,bigSide=big(g.side)?1:.78,by=z>end-.25?mix(.22,1,smooth(.0,.62,Math.abs(x-partX(z))))*mix(1,1/.9,up*(1-Math.min(1,Math.abs(x)*2))):1;return thick*(mix(q.sides??.07,(q.over??.13)*bigSide,up)+(q.quiff||0)*fr*bigSide)*mix(1,Math.min(1,by),up)*smooth(6.55,6.95,y+.05)*(1-.55*smooth(.85,1.15,z)*smooth(8.0,7.7,y))})
 const cut=q.cut||$('high.parted cut',{o,q,lo0},(r,g)=>{const az=Math.atan2(Math.abs(r[0]),r[2]-.5),lo=az<1.36?mix(7.0,(o.burns??q.burns??7.06)-.03,smooth(.8,1.05,az)):az<1.95?(q.ears??7.36):mix(q.ears??7.36,(o.nape??q.nape??6.6)-.02,smooth(1.95,2.3,az))+graded(g,lo0(o,q),q.weight,az);return r[1]-lo-(g.a-.5)*(q.rough??.05)-(g.rest[1]-lo)*g.b**1.5*(q.taper??0)})
 return{strands:[SI.comb(ctx,{name:'parted',tint:tintOf(o,q.shine),area:6,count:q.count||48000,wisps:3000,K:14,region,side,flow,high,cut,len:$('len.parted',{L,q},g=>L*(q.len?q.len(g.rest,g):mix(.5,1.15,smooth(7.5,8.1,g.rest[1])))*(.9+.2*g.a)),stand:q.stand??.35,stiff:q.stiff??.4,rise:q.rise??.16,lock:(q.lock??.35)*(1+o.mess*.5),locks:q.locks||240,clump:q.clump??.5,loose:q.loose??clamp(.03+.22*o.mess*(q.lock??.35)),life:q.life,spread:q.spread??.045,frizz:(q.frizz??.10)+o.mess*.35,wave:(o.wave??q.wave??.2)*.055,waveSize:q.waveSize||.6,curl:curlOf(o,q)*.07,curlSize:.28,ragged:.2+o.mess*.2,width:q.width||.0023})]}}
// Short back and sides: scissors over the ears and a neck that is clipped shorter and shorter.
const shortBack=(ears,burns,nape,taper,weight)=>$('high.short back',{burns,ears,nape,weight,taper},(r,g)=>{const az=Math.atan2(Math.abs(r[0]),r[2]-.5),lo=az<1.36?mix(7.0,burns-.03,smooth(.8,1.05,az)):az<1.95?ears:mix(ears,nape-.02,smooth(1.95,2.3,az))+graded(g,nape,weight,az);return r[1]-lo-(g.a-.5)*.05-(g.rest[1]-lo)*g.b**1.5*taper})
/* Everything brushed straight back: country men, tied hair, the front of a wig, 1930s and rockers.
   q: over (volume dm), sides, tie: [x,y,z] where the hair is gathered, or ends(az) -> height where it is cut when it hangs loose. */
const brushed=(ctx,o,q)=>{const shift=(1-(o.length||1))*.9,line=q.line||hairline({...o,burns:o.burns??q.burns,nape:o.nape??q.nape},ctx.noise),thick=mix(.65,1.35,o.thick),region=$('region.brushed',{line},r=>line(...r)),tie=q.tie;tintScalp(ctx,region,o,q.scalp??.4)
 const flow=$('flow.brushed',{q,DOWN,tie},(r,g,t)=>{const[x,y,z]=r,b=back(r),low=smooth(7.75,7.25,y)*smooth(1.1,.7,z),out=[x*(q.fan??.35),0,0];let f=blend(b,1,out,1,DOWN,(q.drop??.35)*smooth(1.0,.4,z)*smooth(8.1,7.5,y));if(tie){const u=[tie[0]-x,tie[1]-y,tie[2]-z],l=len(u)||1,k=smooth(.95,.25,z)*smooth(8.35,7.3,y)*2.2+smooth(1.3,.3,l)*1.5;f=blend(f,1,[u[0]/l,u[1]/l,u[2]/l],k)}else if(q.ends)f=blend(f,1-low*.8,DOWN,low);return f})
 const high=$('high.brushed',{thick,q,tie},(r,g)=>{const[x,y,z]=r,up=smooth(7.5,8.05,y);return thick*(mix(q.sides??.07,q.over??.12,up)+(q.quiff||0)*smooth(.55,1.2,z)*up)*(tie?mix(1,.6,smooth(7.2,6.6,y)):1)})
 const fall=q.ends?$('fall.brushed',{},(r,g)=>smooth(7.20,6.85,r[1]-.10*g.rank)*smooth(1.2,.9,r[2])):null
 const cut=tie?$('high.brushed tie',{tie},(r,g)=>Math.hypot(r[0]-tie[0],r[1]-tie[1],r[2]-tie[2])-.07-.03*g.rank):q.ends?$('high.brushed cut',{q,shift},(r,g)=>r[1]-q.ends(Math.atan2(Math.abs(r[0]),r[2]-.45))-shift-(g.a-.5)*(q.rough??.10)-g.b**3*(q.taper??.2)):q.cut
 return SI.comb(ctx,{name:q.name||'brushed',whole:!!tie||!!q.line,tint:q.tint||tintOf(o,q.shine),area:6,count:q.count||48000,wisps:q.wisps||3000,K:q.K||(q.ends?22:16),region,flow,high,fall,cut,side:$('side.brushed',{},r=>r[1]<7.5&&Math.abs(r[0])>.3?Math.sign(r[0]):0),len:$('len.brushed',{q},g=>(q.len?q.len(g.rest,g):2.6)*(.9+.2*g.a)),stand:q.stand??.40,stiff:q.stiff??.45,rise:q.rise??.18,lock:(q.lock??.35)*(1+o.mess*.5),loose:tie||q.line?0:clamp(.03+.22*o.mess*(q.lock??.35)),locks:q.locks||230,clump:q.clump??.38,spread:q.spread??.055,frizz:(q.frizz??.10)+o.mess*.35,wave:(o.wave??q.wave??.25)*.055,waveSize:q.waveSize||.65,curl:curlOf(o,q)*.07,curlSize:q.curlSize||.32,ragged:.2+o.mess*.2,width:q.width||.0023,sag:q.sag,sleek:q.sleek})}
/* Long straight-cut hair falls in broad locks that run all the way from the swirl on the crown to the scissors. ray: the direction round the head, constant along such a lock.
   locksOf: the head divided into locks {c middle, w half width, off longer or shorter than its neighbours, over 0..1 lies on top of them, lean}. Over the forehead they are finer, and no two alike: most are narrow,
   now and then a broad one, as hair falls that nobody has laid. */
const ray=([x,y,z],wx)=>{const h=smooth(7.6,8.42,y);return Math.atan2(x-wx*h,z-mix(.50,.06,h))}
const locksOf=(ctx,name,wide)=>{const r=ctx.rnd('locks'+name),L=[],T=new Uint8Array(1024);let a=-PI;while(a<PI-.06){const f=smooth(.95,.6,Math.abs(a)),w=Math.min(wide*mix(1.40*(.45+1.1*r()),.20+1.05*r()**2.2,f),PI-a);L.push({c:a+w/2,w:w/2,off:(r()-.5)*2,over:r(),lean:(r()-.5)*2});a+=w}for(let i=0,k=0;i<1024;i++){const v=(i+.5)/1024*2*PI-PI;while(k<L.length-1&&v>L[k].c+L[k].w)k++;T[i]=k}const of=k=>Float64Array.from(L,l=>l[k]);return{T:Float64Array.from(T),c:of('c'),w:of('w'),off:of('off'),over:of('over'),lean:of('lean')}}
const lockIn=(S,v)=>S.T[clamp(Math.floor((v+PI)/(2*PI)*1024),0,1023)],across1=(S,L,a)=>clamp((a-S.c[L])/S.w[L],-1,1)
/* Hair that grows out from the swirl on the crown and lies where it falls: bowl cuts, crops, tousled hair, soldiers' stubble.
   q: height dm, stand 0..1, cutAt(az) -> height of the cutting line, tousle 0..1 turns the comb this way and that, forward 0..1 pulls the top towards the brow.
   strands: width of the locks (radians round the head, about .25) for hair cut round to a line: the locks draw together towards their tips, each a little longer or shorter than the next, and lie down on the skin there. */
const natural=(ctx,o,q)=>{const shift=(1-(o.length||1))*.5,line=q.line||hairline({...o,burns:o.burns??q.burns,nape:o.nape??q.nape},ctx.noise),thick=mix(.7,1.3,o.thick),region=$('region.natural',{line},r=>line(...r)),sg=o.part<0?-1:1,n=ctx.noise,tous=clamp((q.tousle||0)*(.6+o.mess));tintScalp(ctx,region,o,q.scalp??.45)
 const S=q.strands?locksOf(ctx,q.name||'natural',q.strands):null,edge=S&&$('place.edge',{q,shift},r=>q.cutAt(Math.atan2(Math.abs(r[0]),r[2]-.50),r)+shift)
 const flow=$('flow.natural',{sg,q,DOWN,S,edge,tous,n},(r,g,t)=>{const[x,y,z]=r,w=whorl(r,.12*sg,q.swirl??.5);let f=blend(w,1,DOWN,(q.down??.5)*smooth(8.0,7.5,y),[(q.sweep||0)*sg,0,.0],smooth(7.7,8.1,y),[0,0,1],(q.forward||0)*smooth(7.7,8.1,y),[0,0,-1],(q.sideBack||0)*smooth(8.0,7.6,y));if(S){const a=ray(r,.12*sg),L=lockIn(S,a),k=smooth(.70,.05,y-edge(r)),v=(-across1(S,L,a)*.75+S.lean[L]*mix(.08,.26,smooth(1.0,.65,Math.abs(a))))*k;f=blend(f,1,[Math.cos(a),0,-Math.sin(a)],v)}if(tous){const u=g.rest,tk=q.tousleTop?smooth(7.6,8.0,y):1,a=(n(u[0]*5+31,u[1]*5+u[2]*4)-.5)*7*tous,b=(n(u[2]*5+71,u[1]*4-u[0]*5)-.5)*5*tous;f=blend(f,1,[a,b*.4,b],.8*tk)}return f})
 const high0=q.high?$('high.natural own',{thick,q},(r,g)=>thick*q.high(r,g)):$('high.natural',{thick,q},(r,g)=>thick*mix(q.sides??q.height*.7,q.height,smooth(7.5,8.1,r[1])))
 // A lock is round across, and thins out to its tip.
 const high=S?$('high.natural locks',{sg,S,high0,edge},(r,g)=>{const a=ray(r,.12*sg),L=lockIn(S,a),d=across1(S,L,a);return high0(r,g)*(1-.42*d*d)*(.76+.42*S.over[L])*mix(.16,1,smooth(-.05,.38,r[1]-edge(r)))}):high0
 // chunk: whole tufts end a little higher or lower than their neighbours, as when hair is cut by eye.
 const cut=q.cutAt?$('high.natural cut',{q,shift,S,sg,n},(r,g)=>r[1]-q.cutAt(Math.atan2(Math.abs(r[0]),r[2]-.50),r)-shift-(S?(()=>{const a=ray(r,.12*sg),L=lockIn(S,a),d=across1(S,L,a),f=smooth(1.0,.65,Math.abs(a));return S.off[L]*mix(.03,.065,f)+d*d*Math.min(mix(.05,.16,f),.95*S.w[L])+/* and single hairs of any length break the line */f*(g.c<.16?-.09*g.c/.16:.10*(g.c-.5)**3)})():0)-(g.a-.5)*(q.rough??.05)-(q.chunk?(g.chunk??=(n(g.rest[0]*8+g.rest[2]*6+50,g.rest[1]*5)-.5)*2*q.chunk):0)-g.b**2*(q.taper??0)*Math.max(0,g.rest[1]-r[1]+.2)):null
 return SI.comb(ctx,{name:'natural',tint:tintOf(o,q.shine),area:6,count:q.count||48000,wisps:q.wisps||3000,K:q.K||14,region,flow,high,cut,fall:q.fall,len:$('len.natural',{o,q},g=>(o.length||1)*q.len(g.rest,g)*(.85+.3*g.c)),stand:q.stand??.4,stiff:q.stiff??.4,rise:q.rise??.14,lock:(q.lock??.4)*(1+o.mess*.4),locks:q.locks||260,lockAt:q.lockAt,along:q.along,loose:q.loose??clamp(.03+.25*o.mess*(q.lock??.4)),life:q.life??(S?.75:1),clump:q.clump??.55,spread:q.spread??.045,frizz:(q.frizz??.10)+o.mess*(S?.10:.3),wave:(o.wave??q.wave??.15)*.055,waveSize:q.waveSize||.5,curl:curlOf(o,q)*.07,curlSize:q.curlSize||.24,ragged:q.ragged??.2+o.mess*.2,width:q.width||.0023,press:q.press})}
// Hair drawn towards the place where it is tied.
const pull=(tie,[x,y,z])=>{const u=[tie[0]-x,tie[1]-y,tie[2]-z],l=len(u)||1;return[u[0]/l,u[1]/l,u[2]/l,smooth(1.0,.3,z)*smooth(8.2,7.3,y)*2.2+smooth(1.3,.3,l)*1.8]}
/* Long hair from a parting: over the top, down past the ears, hanging free from there. q.ends(az) is the cutting height; fringe: true cuts the front above the brows. */
const long=(ctx,o,q)=>{const shift=(1-(o.length||1))*.9,line=q.line||hairline({...o,burns:o.burns??q.burns??7.2,nape:o.nape??q.nape},ctx.noise),px=q.px!==undefined?q.px:o.part===0?0:.24*Math.sign(o.part),thick=mix(.65,1.35,o.thick),end=q.partEnd??.0,region=$('region.long',{line},r=>line(...r));tintScalp(ctx,region,o,.4)
 const flow=$('flow.long',{q,DOWN},(r,g,t)=>{const[x,y,z]=r,s=g.side,low=smooth(8.0,7.5,y),nb=smooth(.25,-.2,z);let f=blend(across(r,s),1-low,back(r),((q.back??.35)+nb)*(1-low)+smooth(.8,1.2,z)*(q.open??.5)*1.6*smooth(8.35,7.95,y),whorl(r,0,.1),nb*.6,DOWN,low*1.1,[0,0,-1],low*(q.sideBack??.25)*smooth(.2,.9,z),[s,0,0],(q.flare||0)*smooth(7.3,6.4,y));if(q.tie){const p=pull(q.tie,r);f=blend(f,1,[p[0],p[1],p[2]],p[3])}return f})
 const high=$('high.long',{thick,q},(r,g)=>{const y=r[1],up=smooth(7.5,8.05,y);return thick*(mix(q.sides??.16,q.over??.12,up)*mix(1,.6,smooth(.95,1.25,r[2])))})
 return SI.comb(ctx,{name:q.name||'long',whole:!!q.line,tint:q.tint||tintOf(o,q.shine),area:6,count:q.count||52000,wisps:q.wisps||3000,K:q.K||24,region,flow,high,side:$('side.long',{px},r=>r[2]>-.1||r[1]<7.6?(r[0]>px?1:-1):0),fall:q.tie?null:$('fall.long',{},(r,g)=>smooth(7.25,6.85,r[1]-.12*g.rank)),cut:q.tie?$('high.long tie',{q},(r,g)=>Math.hypot(r[0]-q.tie[0],r[1]-q.tie[1],r[2]-q.tie[2])-.07-.03*g.rank):$('high.long cut',{q,shift},(r,g)=>r[1]-q.ends(Math.atan2(Math.abs(r[0]),r[2]-.45))-shift-(g.a-.5)*(q.rough??.16)-g.b**3*(q.taper??.35)),len:$('len.long',{q,o},g=>(q.len||3.4)*Math.max(1,o.length||1)),stand:q.stand??.4,stiff:q.stiff??.5,rise:q.rise??.16,lock:(q.lock??.55)*(1+o.mess*.3),locks:q.locks||170,clump:q.clump??.55,spread:q.spread??.05,frizz:(q.frizz??.18)+o.mess*.4,wave:(o.wave??q.wave??.5)*.075,waveSize:q.waveSize||.8,curl:curlOf(o,q)*.09,curlSize:q.curlSize||.42,curlLoose:q.curlLoose,ragged:.25+o.mess*.2,width:q.width||.0023,sag:.2})}
/* One curl or roll of dressed hair: hair wound round a lying axis. c {at: where it is fixed, out, axis, down (unit vectors), R radius, w half length along the axis, turns, n hairs, even: true for a barber's roll, false for a loose curl, start angle}. */
const curls=(ctx,list,s={})=>{if(ctx.covers.length)list=list.filter(c=>headOf(ctx).under(...c.at)<.02);const r=ctx.rnd('curls'+(s.name||'')),K=s.K||18;for(const c of list)c.n=Math.ceil(c.n/2.4);const n=list.reduce((t,c)=>t+c.n,0),P=new Float32Array(n*K*4),I=INK.book(n),tint={...s.tint};let m=0,at=0;for(const c of list){const shade=1+(r()-.5)*.16,cen=add(c.at,c.out,c.R*(c.off??.75)),w1=r()*6.28,w2=r()*6.28,bent=(r()-.5)*.25;for(let i=0;i<c.n;i++){const u=c.even?(r()*2-1):clamp(normal(r)*.55,-1.25,1.25),edge=c.even?1-.16*Math.max(0,Math.abs(u)-.72)/.28:1-.32*u*u,rr=(.78+.22*Math.sqrt(r()))*edge*(1+.055*Math.sin(u*3.1+w1)+.035*Math.sin(u*7.3+w2)),sh=bent*c.R*(1-u*u),j=normal(r)*.05,w=(s.width||.0026)*(.7+.6*r()),turn=(c.turns||1.15)*(.88+.24*r()),a0=(c.start??-1.9)+normal(r)*.12,skew=(c.skew||0),fz=normal(r)*(s.frizz??.12);for(let k=0;k<K;k++){const t=k/(K-1),a=a0+t*turn*6.2832,q=c.R*rr*mix(1,c.inner??.55,t**1.3),x=u*c.w+j*c.w*t+skew*c.w*t+fz*.03*t,co=Math.cos(a)*q,si=Math.sin(a)*q*(c.flat||1),o=(m*K+k)*4;for(let d=0;d<3;d++)P[o+d]=cen[d]+c.axis[d]*x+c.out[d]*co-c.down[d]*(si+sh);P[o+3]=w*(1-.5*smooth(.7,1,t))}ink(I,m,r,shade*(1+.13*Math.sin(u*c.w*95+c.at[1]*31)*Math.sin(u*c.w*41+2)),0,.83,.6,at);m++}at+=.17}
 return SI.asRopes(inked({P,K,ink:I,mat:{kind:'hair',id:s.id||3,hair:{kids:3,segs:26,fan:[.008,.009,.010,.2],thin:.66,swell:.005}}},tint),list.map(c=>{const m=add(c.at,c.out,c.R*(c.off??.75));return{pts:[add(m,c.axis,-c.w),add(m,c.axis,c.w)],w:2*c.R,kind:'roll',turns:c.turns||1.15}}))}
/* A place on the side of the head for a curl: standard-head point pushed out to the hair, with its three directions. */
const seat=(ctx,x,y,z,off=.06)=>{const H=headOf(ctx);let p=H.world(x,y,z);for(let i=0;i<4;i++){const F=H.at(...p);p=add(p,F.slice(1,4),off-F[0])}const F=H.at(...p),n=F.slice(1,4),dn=H.dir(0,-1,0),flat=unit(sub(n,mul(dn,dot(n,dn)*.7))),axis=unit(cross(dn,flat));return{at:p,out:flat,axis,down:unit(cross(flat,axis))}}
/* Corkscrew ringlets hanging along a path. l {path: points from the root down, R radius, pitch dm per turn, n hairs, hand 1|-1}. Hairs lie side by side in a band, so the turns show. */
const ringlets=(ctx,list,s={})=>{const r=ctx.rnd('ringlets'+(s.name||''));return inked(SI.wound(r,list.map(l=>{let L=0;for(let i=1;i<l.path.length;i++)L+=Math.hypot(...[0,1,2].map(k=>l.path[i][k]-l.path[i-1][k]));return{pts:l.path,R:t=>l.R*.86*smooth(-.05,.22,t)*(1-.12*smooth(.8,1,t)),turns:L/l.pitch*(l.hand||1),hairs:l.n*.62,tone:normal(r)*.7,ragged:.2}}),{width:(s.width||.0026)*.66,loose:.62,id:s.id||3,fan:[.010,.012,.018,.4]}),s.tint)}
// A ribbon bow at the nape: two loops and two ends of black silk. spread is half its width in dm.
const bow=(ctx,at,{size=.42,col='#17161a',tails=.55,name='silk'}={})=>{const H=ctx.fig.head,r=ctx.rnd('bow'),bk=mul(H.front,-1),rt=H.right,up=[0,1,0],mat=ctx.fabric(name,{col}),out=[];const strip=(path,w,tw=0)=>SI.refine(SI.grid(path.map((p,i)=>{const t=i/(path.length-1),T=unit(sub(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)])),a=unit(cross(T,add(bk,rt,tw*Math.sin(t*5))));return[-1,-.33,.33,1].map((u,j)=>add(add(p,a,u*w*(.55+.45*smooth(0,.35,t)*smooth(1.05,.8,t))),bk,.018*Math.sin(j*2.1+t*7)))}),{mat}),2)
 for(const s of[-1,1]){const q=(x,y,z)=>add(add(add(at,rt,s*x*size),up,y*size),bk,z*size),j=()=>(r()-.5)*.12;const e=j();out.push(strip([q(0,0,.10),q(.35,.16+e,.30),q(.80,.20+e,.26),q(1.0,.02+e,.10),q(.80,-.14+e,.02),q(.35,-.08,.04),q(0,0,.06)].map(p=>p),.105),strip([q(.02,0,.14),q(.16,-.35,.20),q(.26+j(),-.80,.16),q(.36+j(),-1.25*tails/.55,.12)],.10,.3))}
 const knot=add(at,bk,.055);out.push(SI.grid([...Array(9).keys()].map(i=>{const a=i/8*PI,R=.055+.02*Math.sin(a);return[...Array(14).keys()].map(j=>{const b=j/14*2*PI;return add(add(add(knot,up,Math.cos(a)*.085),rt,Math.sin(a)*Math.cos(b)*R),bk,Math.sin(a)*Math.sin(b)*R*.8)})}),{closed:true,mat}));return out}
/* ------------------------------------------------------------ the styles, by period ------------------------------------------------------------ */
// A fringe lies thin on the forehead; at full thickness it would stand out like the edge of a lid.
const LID=(y,z)=>mix(1,.34,smooth(.95,1.25,z)*smooth(8.05,7.80,y))
// The hair of the temples is the thinnest of the head.
const TEMPLES=([x,y,z])=>1-.30*smooth(.45,.62,Math.abs(x))*smooth(.75,.95,z)*smooth(8.05,7.75,y)
const table=(...p)=>{const A=Float64Array.from(p,q=>q[0]),Y=Float64Array.from(p,q=>q[1]),N=p.length;return $('ends.table',{N,A,Y},az=>{let i=0;while(i<N-2&&A[i+1]<az)i++;const f=clamp((az-A[i])/(A[i+1]-A[i]));return mix(Y[i],Y[i+1],f*f*(3-2*f))})}
// 1450-1540: combed down from the crown and cut round, fringe on the forehead, ears covered or half covered.
style('bowl',(ctx,o)=>({strands:[natural(ctx,o,{name:'bowl',high:$('high.bowl',{},r=>mix(.040,.070,smooth(6.95,7.6,r[1]))*LID(r[1],r[2])*TEMPLES(r)),strands:.27,stand:.18,swirl:.25,down:1.1,forward:.2,stiff:.45,cutAt:table([0,7.70],[.68,7.64],[.84,7.14],[1.05,6.98],[1.9,6.88],[2.5,6.74],[3.1,6.70]),burns:7.1,len:$('high.bowl len',{},r=>2.2),K:20,lock:.35,locks:260,clump:.50,spread:.034,wave:.75,waveSize:.85,curlSize:.95,frizz:.12,ragged:.13,rough:.10,taper:.35,fall:$('fall.bowl',{},r=>smooth(7.18,6.85,r[1])*.5)})]}))
style('pageboy',(ctx,o)=>({strands:[natural(ctx,o,{name:'pageboy',high:$('high.pageboy',{},r=>mix(.080,.075,smooth(6.95,7.55,r[1]))*LID(r[1],r[2])*TEMPLES(r)),strands:.27,stand:.18,swirl:.25,down:1.1,forward:.2,stiff:.5,cutAt:table([0,7.72],[.64,7.64],[.79,6.60],[1.0,6.50],[1.9,6.44],[3.1,6.38]),burns:7.1,len:$('high.pageboy len',{},r=>2.8),K:24,lock:.35,locks:240,clump:.50,spread:.034,wave:.95,waveSize:.95,curlSize:1.1,frizz:.12,ragged:.16,rough:.10,taper:.40,fall:$('fall.pageboy',{},r=>smooth(7.22,6.88,r[1])*.7)})]}))
// 1535-1630: short all over, brushed forward.
style('reformation',(ctx,o)=>({strands:[natural(ctx,o,{height:.085,sides:.05,stand:.5,swirl:.5,down:.6,forward:.15,sweep:.5,len:$('high.reformation len',{},r=>mix(.18,.40,smooth(7.5,8.1,r[1]))*mix(1,.62,smooth(1.0,1.3,r[2]))),burns:6.98,nape:6.62,lock:.6,wave:.5,waveSize:.4,tousle:.25,clump:.6,scalp:.6})]}))
// 1625-1710: long natural hair, middle parting.
style('long1650',(ctx,o)=>({strands:[long(ctx,{...o,part:o.part??0},{px:0,over:.09,sides:.15,open:.9,ends:table([0,5.95],[1.2,5.75],[2.2,5.55],[3.1,5.45]),wave:.9,waveSize:.75,curl:.5,curlSize:.6,flare:.10,taper:.5,lock:.7,locks:130})]}))
/* Country men 1600-1880. Hair was cut at home, with the sheep shears or round a bowl, and lay where it fell: from a middle parting down over the temples and in front of the
   ears, or cut straight over the forehead ('lugg'), and rarely below the jaw. The back is longer than the front. Boys and lads have the fringe. country and countryback only differ in
   what is likely: countryback is the man who pushes it off the forehead with his hand. The seed decides, fringe true | false in the spec overrules it. */
const homeCut=(ctx,o,name)=>{const r=ctx.rnd('homecut'),a=ctx.age,u=r(),v=r(),w=r(),old=smooth(45,70,a),fringe=o.fringe??(a<15||u<mix(.66,.38,smooth(17,40,a))*(ctx.year>1845?.4:1)),low=(v-.5)*.22,back=name==='countryback'
 if(fringe)return{strands:[natural(ctx,{...o,part:w<.5?-1:1,temples:Math.min(.35,o.temples||0),bald:Math.min(.8,o.bald||0)},{name:'lugg',high:$('high.homeCut',{},r=>mix(.038,.066,smooth(7.0,7.75,r[1]))*LID(r[1],r[2])*TEMPLES(r)),strands:mix(.23,.31,v),stand:.20,swirl:.32,down:.95,forward:.22,sweep:mix(-.1,.35,w),stiff:.42,cutAt:table([0,7.75],[.45,7.73],[.70,7.62],[.86,7.10+low*.5],[1.05,7.00+low],[1.45,6.97+low],[1.9,6.76+low*.7],[3.1,6.54]),burns:7.0,nape:6.55,len:$('high.homeCut len',{},r=>mix(1.0,2,smooth(7.0,7.3,r[1]))),K:20,lock:.35,locks:260,clump:.50,spread:.034,wave:.45,waveSize:.95,curl:.05,curlSize:.85,rough:.10,taper:.10,ragged:.07,frizz:.09,tousle:.10,fall:$('fall.homeCut',{},r=>smooth(7.12,6.85,r[1])*.6)})]}
 // Pushed back or parted: the hair starts sideways, not backwards, and hangs before the ear.
 return{strands:[long(ctx,{...o,part:back?(w<.5?-1:1):0},{px:back?.13*(w<.5?-1:1):.03*(w-.5),partEnd:back?.75:.25,over:back?.070:.050,sides:.045,back:back?.45:.18,open:back?.40:.10,sideBack:back?.22:.05,burns:7.0,nape:6.55,ends:table([0,7.04+low],[.85,7.0+low],[1.2,6.96+low],[1.9,6.70+low*.6],[3.1,6.46]),len:2.4,K:20,wave:.62,waveSize:.62,curl:.08,curlSize:.5,rough:.34,taper:.85,lock:.86,locks:170,clump:.80,frizz:.26})]}}
style('country countryback',(ctx,o,name)=>homeCut(ctx,o,name))
/* Wigs and dressed hair, 1690-1810. powder 0..1: how white. An unpowdered wig keeps its colour; the clergy's were often a plain grey.
   A wig sits a little outside the real hairline with a denser, straighter edge, and nothing of the age of the head shows. */
const WIG=[[0,7.90],[.28,7.92],[.50,7.88],[.70,7.76],[.86,7.56],[1.0,7.30],[1.12,7.16],[1.30,7.20],[1.40,7.40],[1.85,7.40],[2.0,7.0],[2.3,6.75],[3.15,6.62]],WIGA=Float64Array.from(WIG,l=>l[0]),WIGY=Float64Array.from(WIG,l=>l[1]),wigLine=$('spot.wig',{WIGA,WIGY},(x,y,z)=>{const az=Math.atan2(Math.abs(x),z-.5);let i=0;while(i<WIGA.length-2&&WIGA[i+1]<az)i++;const f=clamp((az-WIGA[i])/(WIGA[i+1]-WIGA[i]));return az>1.38&&az<1.92&&y<7.40&&Math.abs(x)>.66?0:smooth(-.01,.04,y-mix(WIGY[i],WIGY[i+1],f))})
const powdered=(o,p=o.powder??.9)=>{const a=linear(o.col||'#6a5038').map((v,i)=>v*(1-.6*(o.grey||0))+[.44,.42,.38][i]*.6*(o.grey||0)),b=linear(o.powderCol||'#d6d1c6');return{...o,grey:0,tintLin:a.map((v,i)=>mix(v,b[i],p**1.8)),powderAt:p}}
const wigTint=(o,shine)=>({lin:o.tintLin,shine:o.shine??mix(shine??.12,.035,o.powderAt),vary:mix(1,.55,o.powderAt),grey:0})
// A point beside the head on a round of hair, az from the face to the nape.
const beside=(ctx,az,y,A=.80,B=.80)=>{const H=headOf(ctx),s=Math.sin(az),c=Math.cos(az);return{at:H.world(A*s,y,.36+B*c),out:H.dir(s,0,c),axis:H.dir(c,0,-s),down:H.dir(0,-1,0)}}
const TIE=[0,6.50,-.23]
const tail=(ctx,o,tint)=>{const H=headOf(ctx),p=[[0,6.52,-.25],[0,6.30,-.40],[0,5.95,-.52],[0,5.5,-.62],[0,5.0,-.66]].map(q=>{let v=H.world(...q);const F=H.at(...v);if(F[0]<.10)v=add(v,F.slice(1,4),.10-F[0]);return v}),r=ctx.rnd('tail'),path=SI.resample(p,20),K=20,n=450,P=new Float32Array(n*K*4),I=INK.book(n),rt=ctx.fig.head.right,fr=ctx.fig.head.front;for(let i=0;i<n;i++){const a=r()*6.28,q=Math.sqrt(r()),long=1-.3*r()**2;for(let k=0;k<K;k++){const t=k/(K-1)*long,x=t*19,j=Math.min(18,x|0),R=mix(.10,.05,t)*q,c=lerpP(path[j],path[j+1],x-j);for(let d=0;d<3;d++)P[(i*K+k)*4+d]=c[d]+rt[d]*Math.cos(a+t*2)*R+fr[d]*Math.sin(a+t*2)*R;P[(i*K+k)*4+3]=.0026*(1-.5*smooth(.8,1,t))}ink(I,i,r,1+(Math.sin(a*3)*.08),0,.5+.5*q,2,a*.1)}return[inked({P,K,ink:I,mat:{kind:'hair',id:3,hair:{kids:3,fan:[.010,.012,.014,.3],thin:.66,swell:.005}}},tint)]}
const lerpP=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
// 1735-1775: the long loose wig of clergymen and elderly gentlemen: smooth on top, thick waves to the shoulders. Usually off-white.
style('longwig',(ctx,o)=>{const q=powdered(o,o.powder??.85),tint=wigTint(q);return{strands:[wigComb(ctx,q,tint,{over:.085,sides:.10,quiff:.03,drop:.3,line:wigLine,sleek:.65,count:52000,wisps:3200,ends:table([0,6.0],[1.2,5.95],[1.9,5.75],[3.1,5.55]),len:$('high.longwig len',{},()=>3.6),K:26,wave:.9,waveSize:.52,curl:.35,curlSize:.45,lock:.75,locks:120,clump:.4,rough:.12,taper:.25})]}})
// Faroe Islands and remote parishes to c. 1840: long hair parted in the middle and plaited; the plait hangs down the back, or over the shoulder with front:1|-1.
style('plaited',(ctx,o)=>{const H=headOf(ctx),f=o.front||0,at=f?[.42*f,6.35,.05]:TIE,p=(f?[[.42*f,6.35,.05],[.66*f,6.05,.30],[.80*f,5.65,.80],[.74*f,5.1,1.15],[.66*f,4.4,1.25],[.62*f,3.7,1.25]]:[[0,6.50,-.24],[0,6.2,-.42],[0,5.6,-.6],[0,4.9,-.66]]).map(q=>{let v=H.world(...q);for(let i=0;i<3;i++){const F=H.at(...v);if(F[0]<.10)v=add(v,F.slice(1,4),.10-F[0])}return v}),t=tintOf(o,.07);return{strands:[long(ctx,{...o,part:o.part??0},{px:0,over:.07,sides:.055,back:.6,open:1.2,sideBack:1.1,ends:$('ends.plaited',{},()=>5),len:2.4,K:18,wave:.4,lock:.5,tie:at}),SI.lock(ctx,p,{name:'plait',radius:u=>mix(.105,.06,u),plait:f?9:6,count:1500,width:.0028,frizz:.5,ragged:.06,K:44,tint:{...t,col:o.col,shine:.07}})]}})
// Own hair brushed back and tied at the nape with a ribbon: 1720-1810, common on sailors, soldiers and townsmen.
style('tied',(ctx,o)=>({strands:[brushed(ctx,o,{over:.085,sides:.055,quiff:.03,tie:TIE,wave:.35,lock:.5}),...tail(ctx,o,tintOf(o))],meshes:bow(ctx,headOf(ctx).world(0,6.46,-.33),{size:.40,col:o.ribbon||'#17161a'})}))
/* Rolls over the ears. rows of rolls, each a barber's cylinder lying along the side of the head. */
const rolls=(ctx,o,tint,{rows=2,y0=7.27,step=.225,R=.108,w=.27,az=1.40,n=1900,A=.85}={})=>{const L=[];for(const s of[-1,1])for(let i=0;i<rows;i++){const b=beside(ctx,s*(az+.05*i),y0-i*step,A,.80),tilt=.07;L.push({...b,axis:unit(add(b.axis,b.down,s*tilt)),down:unit(add(b.down,b.axis,-s*tilt)),R:R*(1-.06*i),w:w*(1-.10*i),turns:2.1,n,even:true,off:.35,inner:.22})}return curls(ctx,L,{name:'rolls',tint,frizz:.10})}
// 1740-1800: officers, clerks, townsmen. rows 1-3 rolls, powder 0..1. Wig or own hair dressed the same way (own:true shows the age of the head).
style('queue',(ctx,o)=>{const q=powdered(o,o.powder??.85),tint=wigTint(q);return{strands:[wigComb(ctx,q,tint,{over:.13,sides:.045,quiff:.075,tie:TIE,wave:.15,sleek:.7,count:52000,wisps:3600,width:.0023,clump:.25,line:o.own?null:wigLine}),rolls(ctx,q,tint,{rows:o.rows??2}),...tail(ctx,q,tint)],meshes:bow(ctx,headOf(ctx).world(0,6.46,-.33),{size:.46,col:o.ribbon||'#17161a'})}})
const wigComb=(ctx,o,tint,q)=>brushed(ctx,{...o,thick:.5,mess:o.mess*.5},{...q,line:q.line||undefined,tint})
// 1720-1810: the short wig of clergymen, merchants and older men: a smooth cap and rows of curls to the jaw. neat 1 = barber's rows (as on Norwegian and Danish parsons), 0 = loose curls.
style('bobwig',(ctx,o)=>{const q=powdered(o,o.powder??.6),tint=wigTint(q),r=ctx.rnd('bob'),neat=o.neat??.7,L=[],rows=o.rows??4;for(const s of[-1,1])for(let j=0;j<rows;j++){const y=7.27-j*.17,n=neat>.5?6:7;for(let i=0;i<n;i++){const a=mix(1.12+.05*j,3.0,(i+(j%2)*.5*(1-neat))/(n-.5)),jit=(1-neat);const b=beside(ctx,s*(a+(r()-.5)*.14*jit),y+(r()-.5)*(.02+.09*jit),.83+(r()-.5)*.06*jit,.84),t=(r()-.5)*1.1*jit;L.push({...b,axis:unit(add(b.axis,b.down,t)),down:unit(add(b.down,b.axis,-t)),R:(.094+(r()-.5)*(.012+.03*jit))*(j===rows-1?.9:1),w:mix(.20,.140,neat)+.02*r(),turns:1.9,n:mix(620,460,neat)|0,even:neat>.5,off:.30,inner:.25,start:-1.9+(r()-.5)*jit})}}
 return{strands:[wigComb(ctx,q,tint,{over:.12,sides:.075,quiff:.05,drop:.3,wave:.2,line:wigLine,sleek:.7,count:50000,wisps:3400,width:.0023,clump:.25,ends:table([0,7.0],[1.2,6.9],[1.9,6.72],[3.1,6.55]),len:$('high.bobwig len',{},()=>2.4),rough:.05,taper:.05}),curls(ctx,L,{name:'bob',tint,frizz:.10+.25*(1-neat)})]}})
// 1685-1725, gentry and high office only: the full-bottomed wig, two peaks beside the parting and curls down to the chest.
style('fullwig',(ctx,o)=>{const q=powdered(o,o.powder??.1),tint=wigTint(q,.07),r=ctx.rnd('full'),H=headOf(ctx),L=[];
 for(const s of[-1,1])for(const[y0,n,a0,a1,size]of[[7.95,5,1.05,2.5,1.1],[7.45,8,.98,2.6,1.2],[6.90,9,.88,2.6,1.2],[6.35,9,.74,2.6,1.2],[5.80,9,.58,2.5,1.1]])for(let i=0;i<n;i++){const az=s*(mix(a0,a1,(i+.2+r()*.6)/n)),A=.93+.08*smooth(7.4,6.2,y0)+r()*.12,path=[];let y=y0+(r()-.5)*.35,k=0;const down=size*(.8+.4*r());for(;k<7;k++){const t=k/6;const B=(A+.10*Math.sin(t*PI)*r())*mix(.84,1,smooth(0,.3,t));// The curls beside the face start farther back, under the hair that lies over them, and come forward as they fall.
   const from=s*Math.max(Math.abs(az),1.25),a=mix(from,az,smooth(0,.55,t));let p=beside(ctx,a+s*.10*Math.sin(t*3+i),y+.12-(down+.12)*t,B,B+.03).at;const E=H.at(...p),lo=mix(.04,.11,smooth(0,.3,t));if(E[0]<lo)p=add(p,E.slice(1,4),lo-E[0]);path.push(p)}L.push({path,R:.080+.034*r(),pitch:.34+.12*r(),n:250,hand:r()<.5?-1:1})}
 return{strands:[long(ctx,{...q,thick:.5},{px:0,partEnd:-.1,/* its edge lies low on the forehead, its two peaks a seventh of a head above the crown */line:$('spot.full wig',{WIGA,WIGY},(x,y,z)=>wigLine(x,y+.11*smooth(.55,1.15,z),z)),tint,name:'fullwig',over:.42,sides:.13,back:.55,open:.75,ends:table([0,5.6],[1.0,5.5],[1.8,5.3],[2.6,5.2],[3.1,5.2]),len:3.6,K:28,wave:.8,waveSize:.6,lock:.8,locks:150,clump:.30,spread:.060,taper:.45,rough:.35,flare:.10,count:26000,wisps:2300,rise:.26,stand:.35,width:.0028}),ringlets(ctx,L,{name:'full',tint})]}})
// 1800-1825: short, tousled, brushed forward in locks, the forehead mostly free. flat 0..1: how the Romans had it, combed from the crown down on the brow, close to the head.
style('brutus',(ctx,o)=>{const e=clamp(o.flat||0),f=(a,b)=>mix(a,b,e),up=clamp(o.lift||0);if(up>0)/* sprung up from the brow and falling to both sides, as kings after Alexander wore it */return{strands:[natural(ctx,o,{high:$('high.brutus',{up},(r,g)=>mix(.085,mix(.10,.09+.13*up,smooth(.75,1.15,r[2])),smooth(7.35,8.05,r[1]))),stand:.62,swirl:.35,down:.62,forward:-1.5*up,sweep:0,tousle:.42,len:$('high.brutus len',{},r=>mix(.26,.52,smooth(7.5,8.1,r[1]))),burns:7.0,nape:6.55,lock:.95,locks:300,clump:.88,curl:.42,curlSize:.50,wave:.7,waveSize:.46,frizz:.05,ragged:.3})]};return{strands:[natural(ctx,o,{height:f(.135,.085),sides:f(.060,.045),stand:f(.60,.12),swirl:f(.6,.4),down:f(.45,.6),forward:f(.34,1.5),sweep:f(.45,.10),tousle:f(.62,.26),len:$('high.brutus len 2',{f},r=>mix(.22,.50,smooth(7.5,8.1,r[1]))*mix(1,f(.72,1.05),smooth(1.0,1.35,r[2]))*mix(.55,1,smooth(7.15,7.5,r[1]))),burns:7.0,nape:6.6,lock:.82,locks:400,clump:.82,curl:.30,curlSize:.42,wave:.45,waveSize:.40,frizz:f(.16,.05),ragged:.4})]}})
// 1820-1850: parted, the side locks brushed forward and up in a wave beside the forehead.
style('locks1830',(ctx,o)=>{const k=o.part<0?-1:1;return parted(ctx,o,{over:.15,sides:.12,back:.45,backSmall:.35,open:.55,wave:.7,waveSize:.5,quiff:.09,burns:6.92,nape:6.5,len:$('high.locks1830 len',{},r=>mix(.42,1.05,smooth(7.5,8.1,r[1]))),lock:.75,locks:190,clump:.65,
 // In front of the ears the comb goes forwards and only a little down, so that a lock lies on each temple. (Combed upwards again it wound itself into a snail shell.)
 sides2:$('sides.1830',{},(r,g)=>{const[x,y,z]=r,w=smooth(.35,.62,z)*smooth(8.0,7.72,y)*smooth(7.22,7.62,y);return[w*.85,Math.sign(x)*.20,mix(-.55,-.05,smooth(.75,1.15,z)),mix(.95,.55,smooth(1.0,1.22,z))]}),cut:$('high.locks1830 cut',{},(r,g)=>{const az=Math.atan2(Math.abs(r[0]),r[2]-.5),lo=az<1.36?mix(7.0,6.89,smooth(.8,1.05,az)):az<1.95?7.20:mix(7.20,6.48,smooth(1.95,2.3,az));return Math.min(r[1]-lo-(g.a-.5)*.06-(g.rest[1]-lo)*g.b**2*.3,1.24+.05*g.a-r[2]+4*Math.max(0,r[1]-7.72))})})})
// 1840-1880: parting, height over the brow, sides combed back, full over the ears.
style('side1860',(ctx,o)=>parted(ctx,o,{over:.115,sides:.085,back:.62,backSmall:.6,sideBack:.8,ears:7.14,rough:.12,burns:6.92,nape:6.55,wave:.45,quiff:.03,len:$('high.side1860 len',{},r=>mix(.55,1.35,smooth(7.5,8.1,r[1]))),taper:.25,lock:.5}))
style('centre1860',(ctx,o)=>parted(ctx,{...o,part:0},{over:.12,sides:.09,back:.6,sideBack:.95,ears:7.12,burns:6.86,nape:6.55,wave:.55,rough:.12,len:$('high.centre1860 len',{},r=>mix(.55,1.35,smooth(7.5,8.1,r[1]))),taper:.25,lock:.5}))
// 1870-1910, older men: long on top, brushed back over the head, ending in a soft roll at the collar.
style('back1870',(ctx,o)=>({strands:[brushed(ctx,o,{over:.13,sides:.09,quiff:.05,cut:$('high.back1870 cut',{},(r,g)=>r[1]-(Math.atan2(Math.abs(r[0]),r[2]-.5)<1.36?6.95:Math.abs(r[0])>.55&&r[2]>.2?7.15:6.5)-(g.a-.5)*.10-g.b**2*(g.rest[1]-6.6)*.35),drop:.15,len:$('high.back1870 len',{},()=>1.9),wave:.5,waveSize:.7,lock:.5})]}))
// 1880-1920: short back and sides.
style('side1900',(ctx,o)=>parted(ctx,o,{over:.09,sides:.035,back:.45,backSmall:.5,sideBack:.45,ears:7.40,burns:7.12,nape:6.68,wave:.12,len:$('high.side1900 len',{},r=>mix(.16,1.10,smooth(7.55,8.05,r[1]))),shine:.12,weight:7.22,scalp:.6,taper:.8,lock:.2,clump:.35}))
style('centre1900',(ctx,o)=>parted(ctx,{...o,part:0},{over:.075,sides:.035,back:.25,sideBack:.45,open:.8,ears:7.40,burns:7.12,nape:6.68,wave:.12,len:$('high.centre1900 len',{},r=>mix(.16,1.0,smooth(7.55,8.05,r[1]))),shine:.20,weight:7.22,scalp:.6,taper:.7,lock:.2,clump:.3,life:.45,loose:0}))
// Any period from 1850: cropped to a few millimetres (soldiers, farm hands, schoolboys). length 1 = about 6 mm.
// Boys kept a tuft over the forehead, cut straight across, when the rest was clipped ('snaggad med lugg').
style('cropped',(ctx,o)=>({strands:[natural(ctx,o,{high:$('high.cropped',{},()=>1),stand:ctx.age<15?.42:.62,swirl:.6,down:.7,forward:.4,sweep:ctx.age<15?.35:0,len:$('high.cropped len',{ctx},r=>mix(.032,.085,smooth(7.45,8.0,r[1]))+(ctx.age<15?.20*smooth(.95,1.12,r[2])*smooth(7.72,7.86,r[1]):0)),K:6,count:54000,wisps:13500,along:2.6,ragged:.6,lock:0,clump:0,spread:.045,wave:0,frizz:.1,scalp:.78,burns:7.10,nape:6.66,width:.0020})]}))
// 1920-1945: greased, parted high, the neck clipped close.
style('slick1930',(ctx,o)=>parted(ctx,o,{over:.065,sides:.022,back:.95,backSmall:.8,sideBack:.8,ears:7.42,burns:7.16,nape:6.78,wave:.10,len:$('high.slick1930 len',{},r=>mix(.10,1.25,smooth(7.62,7.98,r[1]))),shine:.17,weight:7.42,scalp:.62,taper:.95,lock:.25,clump:.4,frizz:.02,life:.45,loose:0}))
style('back1930',(ctx,o)=>({strands:[brushed(ctx,o,{over:.075,sides:.03,cut:shortBack(7.42,7.16,6.76,.9,7.42),drop:.05,burns:7.16,nape:6.76,len:$('high.back1930 len',{},r=>mix(.12,1.5,smooth(7.6,7.95,r[1]))),wave:.12,shine:.17,lock:.3,clump:.4,frizz:.02,scalp:.6})]}))
// 1940-1965: side parting with a wave over the brow.
style('side1950',(ctx,o)=>parted(ctx,o,{over:.13,sides:.045,back:.7,backSmall:.7,sideBack:.7,ears:7.38,burns:7.12,nape:6.70,wave:.85,waveSize:.75,quiff:.08,len:$('high.side1950 len',{},r=>mix(.22,1.20,smooth(7.55,8.0,r[1]))),shine:.16,weight:7.2,scalp:.55,taper:.7,lock:.45,frizz:.05}))
// 1962-1972: longer on top, falling a little over the brow.
style('top1965',(ctx,o)=>parted(ctx,o,{over:.14,sides:.075,back:.12,backSmall:.35,sideBack:.25,open:.05,ears:7.28,burns:7.02,nape:6.6,wave:.3,len:$('high.top1965 len',{},r=>mix(.32,1.10,smooth(7.55,8.05,r[1]))),taper:.45,lock:.45}))
// 1970s: over the ears and the collar.
// The hair is parted at the side and swept over the brow, flat on the crown, down to the lobe, longer in the nape, where the ends turn out.
style('long1975',(ctx,o)=>({strands:[long(ctx,o,{px:o.part===0?0:.36*Math.sign(o.part||1),over:.050,sides:.045,back:.015,open:-.25,sideBack:.42,ends:table([0,7.72],[.55,7.62],[.8,7.30],[1.05,7.14],[1.3,7.06],[1.9,6.62],[3.1,6.26]),len:2.2,wave:.85,waveSize:.5,rough:.40,taper:1.0,lock:1.05,locks:210,flare:.42,burns:6.82})]}))
// 1980s: blow-dried, off the forehead, longer behind.
style('eighties',(ctx,o)=>({strands:[brushed(ctx,o,{over:.22,sides:.10,quiff:.10,fan:.9,ends:table([0,7.1],[1.0,7.05],[1.36,7.12],[1.9,6.75],[2.4,6.35],[3.1,6.2]),drop:.35,len:$('high.eighties len',{},r=>mix(.7,1.7,smooth(7.5,8.1,r[1]))),wave:.55,waveSize:.7,lock:.65,locks:190,clump:.6,rough:.14,taper:.45,frizz:.2,stand:.6})]}))
// 1988-1999: curtains.
style('curtains',(ctx,o)=>({strands:[long(ctx,{...o,part:o.part??0},{px:.05*(o.part||1),partEnd:.5,over:.15,sides:.09,back:.10,open:.02,sideBack:.35,ends:table([0,7.5],[.6,7.42],[.85,7.28],[1.1,7.16],[1.4,7.22],[1.9,6.95],[2.4,6.72],[3.1,6.66]),len:1.5,wave:.45,waveSize:.7,rough:.16,taper:.75,lock:.55,locks:170,burns:7.1,nape:6.62})]}))
// 1990-2026: short, brushed forward or up.
style('crop1995',(ctx,o)=>({strands:[natural(ctx,o,{height:.085,sides:.045,stand:.45,swirl:.5,down:.7,forward:.45,sweep:.2,tousle:.22,len:$('high.crop1995 len',{},r=>mix(.10,.24,smooth(7.55,8.05,r[1]))),burns:7.12,nape:6.70,lock:.35,locks:500,clump:.35,along:2.2,ragged:.4,wisps:5200,count:52000,K:9,wave:.05,scalp:.72,frizz:.15})]}))
style('textured',(ctx,o)=>({strands:[natural(ctx,o,{high:$('high.textured',{},([x,y,z])=>mix(.03,.21,smooth(7.75,8.15,y))),stand:.80,swirl:.35,down:.8,forward:-.35,sweep:.5,tousle:.55,len:$('high.textured len',{},r=>mix(.08,.38,smooth(7.70,8.10,r[1]))),burns:7.12,nape:6.74,tousleTop:true,along:2.3,ragged:.4,lock:.8,lockAt:$('place.textured lockAt',{},r=>mix(.12,1,smooth(7.6,7.95,r[1]))),locks:230,clump:.62,wave:.3,waveSize:.4,scalp:.7,stiff:.6})]}))
// The old buzz uses the same individual clipped shafts as modern cuts.
style('buzz',(ctx,o)=>{
 if(SI.stubble){
  const line=hairline({burns:7.12,nape:6.68,...o},ctx.noise)
  const crop=SI.stubble(ctx,{name:'buzz',region:r=>line(...r),
   len:r=>(o.length||1)*mix(.019,.046,smooth(7.43,8.15,r[1])),
   flow:r=>{const w=whorl(r,.1,1.3);return[w[0],w[1]-.92*smooth(8,7.53,r[1]),w[2]+.16]},
   stand:.51,coil:o.coil||0,width:.00061,count:8700,fan:[.009,.010,.011,.26],swell:.0016,
   tint:tintOf(o),tintSkin:.57})
  return{strands:crop?[crop]:[]}
 }
 return {strands:[natural(ctx,o,{high:$('high.buzz',{},()=>1),stand:.72,swirl:.5,down:.6,forward:.4,len:$('high.buzz len',{},r=>.035),K:4,count:54000,wisps:13500,along:2.6,ragged:.6,lock:0,clump:0,spread:.045,wave:0,frizz:0,scalp:.80,burns:7.12,nape:6.68,width:.0019})]}})
// 2000-2026: ordinary short cut, and hair grown to the collar.
style('short2010',(ctx,o)=>parted(ctx,o,{over:.13,spread:.023,stand:.24,sides:.029,back:.35,backSmall:.4,sideBack:.35,open:.6,ears:7.38,burns:7.10,nape:6.68,wave:.25,quiff:.09,len:$('high.short2010 len',{},r=>mix(.20,.80,smooth(7.55,8.0,r[1]))),weight:7.1,scalp:.42,taper:.7,lock:.36,locks:320,clump:.42,frizz:.08}))
style('long2015',(ctx,o)=>({strands:[brushed(ctx,o,{over:.13,sides:.11,quiff:.04,ends:table([0,6.5],[1.2,6.35],[1.9,6.15],[3.1,5.95]),drop:.3,len:$('high.long2015 len',{},()=>3),wave:.75,waveSize:.8,rough:.32,taper:.85,lock:.7,locks:140,frizz:.28})]}))
// 1963-1970, the young: a fringe to the eyebrows, combed down all round.
style('fringe1966',(ctx,o)=>({strands:[natural(ctx,o,{high:$('high.fringe1966',{},([x,y,z])=>mix(.06,.12,smooth(7.1,7.7,y))*LID(y,z)),chunk:.08,stand:.35,swirl:.3,down:.9,forward:.35,sweep:.25,stiff:.45,cutAt:table([0,7.60],[.75,7.52],[1.05,7.15],[1.35,7.12],[1.9,6.92],[2.5,6.66],[3.1,6.60]),burns:7.05,len:$('high.fringe1966 len',{},r=>mix(.5,1.6,smooth(7.2,7.9,r[1]))),K:18,lock:.6,locks:190,clump:.6,wave:.3,rough:.12,taper:.25})]}))
// 2010-2022: clipped sides, long on top, thrown over or back.
style('undercut',(ctx,o)=>parted(ctx,o,{over:.15,sides:.018,back:.85,backSmall:.7,sideBack:.5,open:1.2,ears:7.42,burns:7.14,nape:6.80,wave:.3,quiff:.12,len:$('high.undercut len',{},r=>mix(.065,1.05,smooth(7.78,7.92,r[1]))),weight:7.66,scalp:.68,taper:.95,lock:.45,clump:.5,shine:.12}))
// Head shaved to the skin (2000-2026), or a bald man who shaves the rest: only the shade of the roots.
style('shaved',(ctx,o)=>{const line=hairline(o,ctx.noise);const b=linear(o.col||'#5b4632'),dark=1-smooth(.02,.35,(b[0]+b[1]+b[2])/3)*(1-(o.grey||0))-.6*(o.grey||0);/* roots under the skin look bluish, whatever the hair */tintScalp(ctx,$('region.shaved',{line},r=>line(...r)),{...o,col:'#77757a',grey:0},.16+.30*dark);return{strands:[]}})
// Small children under three, both sexes: thin, soft, short.
style('infant',(ctx,o)=>({strands:[natural(ctx,{...o,bald:0,temples:0,high:o.high??.45,thin:mix(.55,.05,smooth(.8,2.2,ctx.age))},{height:.05,sides:.035,stand:.35,swirl:.7,down:.6,forward:.45,tousle:.2,len:$('high.infant len',{},r=>mix(.16,.42,smooth(7.5,8.1,r[1]))),lock:.30,locks:560,clump:.28,wave:.6,waveSize:.35,curl:.2,scalp:.18,burns:7.25,nape:6.75,width:.0017,count:17000,wisps:2400,spread:.07,frizz:.35})]}))
// Boys. A bowl put on the head, and the damp comb before the photographer came.
style('boybowl',(ctx,o)=>{const u=ctx.rnd('bowl')(),low=(u-.5)*.12;return{strands:[natural(ctx,o,{high:$('high.boybowl',{},r=>mix(.030,.058,smooth(7.0,7.75,r[1]))*LID(r[1],r[2])*TEMPLES(r)),strands:.165,stand:.075,rise:.053,swirl:.29,down:1.0,forward:.22,sweep:mix(-.25,.35,u),stiff:.19,cutAt:table([0,7.70],[.55,7.67],[.72,7.56],[.90,7.30+low],[1.05,7.25+low],[1.35,7.22+low],[1.9,6.98+low],[3.1,6.78]),burns:7.1,nape:6.66,len:$('high.boybowl len',{},r=>mix(.5,2,smooth(6.95,7.25,r[1]))),K:16,lock:.24,locks:430,clump:.40,spread:.026,wave:.18,waveSize:.9,curlSize:.8,rough:.10,taper:.10,frizz:.09,width:.0018,ragged:.12,chunk:.021})]}})
/* Boys of 1760-1815 in town and gentry: hair left to grow, a soft fringe on the brow, loose waves to the collar or the shoulders. */
style('boylong',(ctx,o)=>{const r=ctx.rnd('boylong'),u=r(),v=r(),w=r(),fall=mix(.95,1.45,v),behind=$('place.boylong',{},r=>smooth(.62,.18,r[2]+(r[1]-7.62)*.62));/* only what grows behind the temples is long: hair from the crown would hang before the eyes */return{strands:[natural(ctx,{...o,part:w<.5?-1:1},{name:'boylong',high:$('high.boylong',{},r=>mix(.075,.105,smooth(7.0,8.1,r[1]))*mix(1,.62,smooth(1.0,1.28,r[2]))),stand:.30,swirl:.55,down:.85,forward:mix(.12,.48,u),sideBack:.35,sweep:mix(-.75,.85,u),burns:7.14,nape:6.52,len:$('high.boylong len',{fall,behind},r=>mix(mix(.34,.60,smooth(7.4,8.1,r[1])),fall,behind(r))),K:22,lock:.84,locks:mix(150,230,u),clump:.80,curl:mix(.45,1.0,v),curlSize:.44,wave:.95,waveSize:mix(.42,.6,u),ragged:.6,frizz:.22,tousle:.42,loose:.34,life:1,fall:$('fall.boylong',{},r=>smooth(7.24,6.90,r[1])*.8*smooth(1.0,.8,r[2])),width:.0021})]}})
/* And of 1795-1860, children of both sorts: cut short with the scissors and never laid, tufts that fall on the brow and turn up at the tips. */
style('boytousled',(ctx,o)=>{const u=ctx.rnd('boytousled')();return{strands:[natural(ctx,o,{name:'boytousled',high:$('high.boytousled',{},r=>mix(.050,.130,smooth(7.3,8.1,r[1]))*mix(1,.60,smooth(1.0,1.28,r[2]))),stand:.42,swirl:.55,down:.75,forward:mix(.35,.75,u),sweep:mix(-.35,.6,u),tousle:.42,len:$('high.boytousled len',{},r=>mix(.26,.58,smooth(7.4,8.1,r[1]))*mix(1,.92,smooth(1.0,1.3,r[2]))),burns:7.16,nape:6.60,K:15,lock:.84,locks:mix(190,330,u),clump:.80,curl:mix(.12,.6,1-u),curlSize:.40,wave:.6,waveSize:.42,frizz:.16,ragged:.4,loose:.18,width:.0021})]}})
style('boyside',(ctx,o)=>parted(ctx,o,{over:.075,sides:.045,back:.12,backSmall:.35,sideBack:.25,open:.10,loose:.14,/* part of the front slides off again and lies across the brow */sides2:(()=>{const u=ctx.rnd('boyside lock')(),k=u<.25?0:.55+.45*u;const s0=o.part>=0?1:-1;return $('sides.boyside',{s0,k},(r,g)=>{const[x,y,z]=r,w=g.side!==s0?k*smooth(.98,1.16,z)*smooth(7.55,7.75,y)*(g.c>.3?1:.2):0;return[w*.75,-s0*.85,-.62,.10]})})(),ears:7.38,burns:7.22,nape:6.66,wave:.10,len:$('high.boyside len',{},r=>mix(.20,1.05,smooth(7.6,8.0,r[1]))),shine:.14,weight:7.12,scalp:.55,taper:.6,lock:.45,locks:300,clump:.55}))
/* ------------------------------------------------------------ who wore what ------------------------------------------------------------ */
/* SI.mane.suggest({year, age, rank, place, rnd}) -> {hair:{style,...}, beard:{style,...}|null}. A fair draw for an ordinary man or boy of that year, from the notes in research/.
   rank: 'farmer' (default) 'crofter' 'fisher' 'sailor' 'soldier' 'officer' 'clergy' 'town' 'gentry'. place: 'S' 'N' 'F'. rnd: a function giving 0..1 (e.g. ctx.rnd('style') or SI.random(seed)).
   Men past fifty keep to the fashion of their prime. Only style and what belongs to it is set; colour, grey and hairline come from the sitter. */
const suggest=({year,age,rank='farmer',place='S',rnd})=>{const r=rnd||random(year*131+age),clergy=rank==='clergy',high=/officer|town|gentry/.test(rank)||clergy,sea=/fisher|sailor/.test(rank),army=/soldier|officer/.test(rank),
 pick=L=>{L=L.filter(q=>q[1]>0);let t=L.reduce((a,q)=>a+q[1],0)*r();for(const q of L)if((t-=q[1])<=0)return q[0];return L[L.length-1][0]},hs=(style,o)=>({style,...o}),y=year-(age>50?Math.min(14,(age-50)*.6):0)*(year>1810&&!army?1:.4)
 let hair,beard=null
 if(age<3)return{hair:hs('infant'),beard}
 if(age<14){hair=pick(year<1540?[[hs('bowl'),3],[hs('boybowl'),2]]:year<1640?[[hs('reformation'),3],[hs('boybowl'),2]]:year<1800?[[hs('boybowl'),3],[hs('country',{length:.9}),3]]:year<1850?[[hs('boybowl'),4],[hs('brutus',{length:.85}),2],[hs('boyside'),2]]:year<1895?[[hs('boybowl'),3],[hs('boyside'),4],[hs('cropped'),1.5]]:year<1926?[[hs('cropped'),4],[hs('boyside'),4],[hs('boybowl'),1.5]]:year<1964?[[hs('boyside'),6],[hs('cropped'),1]]:year<1972?[[hs('boyside'),3],[hs('fringe1966',{length:.9}),4]]:year<1984?[[hs('fringe1966'),3],[hs('long1975',{length:.75}),3],[hs('top1965'),2]]:year<1998?[[hs('top1965'),3],[hs('boybowl'),2],[hs('crop1995'),3]]:[[hs('short2010'),4],[hs('textured'),3],[hs('crop1995'),2],[hs('buzz'),1]]);return{hair,beard}}
 if(clergy&&y<1812&&y>=1690)hair=y<1735?pick([[hs('long1650'),3],[hs('fullwig',{powder:.2}),1]]):place==='S'?pick([[hs('queue',{rows:2,powder:.85}),5],[hs('countryback',{curl:.3}),2]]):pick([[hs('bobwig',{rows:3,neat:.9,powder:.6}),4],[hs('longwig'),y<1780?3:0]])
 else if(high&&y>=1690&&y<1800)hair=pick([[hs('fullwig',{powder:.15}),rank==='gentry'&&y<1725?4:0],[hs('bobwig',{neat:.15,powder:.3}),y>1715?(age>45?3:1):0],[hs('queue',{rows:y>1770?1:2,powder:.75}),y>1735?4:0],[hs('queue',{rows:1,powder:.05,own:true}),y>1735?2:0],[hs('tied'),3],[hs('long1650'),y<1725?4:0]])
 else hair=pick(y<1520?[[hs('bowl'),4],[hs('pageboy'),4]]:y<1545?[[hs('bowl'),3],[hs('pageboy'),2],[hs('reformation'),3]]:y<1628?[[hs('reformation'),1]]:y<1650?[[hs('reformation'),2],[hs('long1650',{length:.6}),3]]:y<1700?[[hs('long1650'),high?6:2],[hs('country'),high?0:3],[hs('long1650',{length:.65}),2]]:y<1800?[[hs('country'),4],[hs('countryback'),4],[hs('tied'),army||sea?6:1],[hs('plaited'),place==='F'?2:0]]:y<1826?[[hs('brutus'),high?6:2],[hs('country',{length:.95}),high?0:3],[hs('countryback'),high?0:3],[hs('plaited'),place==='F'?2:0]]:y<1846?[[hs('locks1830'),high||sea?5:2],[hs('brutus'),2],[hs('country',{length:.85}),high?0:2],[hs('countryback',{length:.85}),high?0:2],[hs('side1860'),2],[hs('plaited'),place==='F'&&y<1842?1:0]]:y<1882?[[hs('side1860'),6],[hs('centre1860'),1.5],[hs('back1870'),age>45?3:1],[hs('country',{length:.8}),place==='F'?2:0],[hs('cropped'),rank==='soldier'?5:0]]:y<1921?[[hs('side1900'),6],[hs('centre1900'),age<40?2.5:.5],[hs('back1870'),age>60?1.5:0],[hs('cropped'),rank==='soldier'?6:1]]:y<1946?[[hs('slick1930'),5],[hs('back1930'),3],[hs('side1900'),high?.5:2.5]]:y<1963?[[hs('side1950'),6],[hs('back1930'),2],[hs('slick1930'),age>50?3:1]]:y<1971?[[hs('top1965'),4],[hs('side1950'),age>30?5:1],[hs('fringe1966'),age<25?4:0]]:y<1981?[[hs('long1975'),age<45?6:1.5],[hs('top1965'),4]]:y<1991?[[hs('eighties'),age<45?4:1],[hs('top1965'),3],[hs('short2010'),2]]:y<2001?[[hs('curtains'),age<28?3:0],[hs('crop1995'),4],[hs('short2010'),4]]:y<2011?[[hs('textured'),age<40?4:1],[hs('crop1995'),3],[hs('short2010'),4],[hs('buzz'),2],[hs('shaved'),age>35?1:.3]]:[[hs('undercut'),age<40&&y<2023?3:.5],[hs('textured'),age<45?4:1.5],[hs('short2010'),4],[hs('crop1995'),2],[hs('buzz'),1.5],[hs('long2015'),1],[hs('shaved'),age>38?1.2:.2]])
 const no=[null,0],b=(style,w,o)=>[{style,...o},w],young=age<20?0:age<24?.45:1,old=age>60
 if(young){const L=clergy&&y>=1545&&y<1692?[b('spade',y<1625?6:1),b('patriarch',age>45&&y>1600?6:1),b('pointed',2),[null,1.5]]:y<1520?[[null,9],b('full',old?2:.5)]:y<1600?[b('spade',4),b('pointed',y>1565?3:.5),[null,age<30?4:2]]:y<1650?[b('vandyke',high?5:2),b('pointed',2),b('full',old?2:.5),[null,3]]:y<1692?[b('small1660',3),[null,5],b('patriarch',old?2:0)]:y<1735?[[null,14],b('patriarch',age>62?(clergy?8:2):0,clergy?{lip:'curled'}:{}),b('moustache',army?6:0)]:y<1826?[[null,30],b('moustache',army?(y<1795?3:15):0),b('whiskers',y>1812?8:0)]:y<1846?[[null,5],b('whiskers',4),b('chops',.6),b('moustache',army?4:0),b('wreath',place==='F'||sea?2:.4),b('full',place==='F'?1.5:0)]:y<1865?[[null,5],b('whiskers',2.5),b('wreath',sea||place==='F'?4:2),b('chops',1),b('burnsides',.4),b('moustache',army?4:.4),b('full',place==='F'?2.5:.6)]:y<1890?[[null,2.6],b('wreath',sea?6:clergy?4:3.3),b('full',old?3:2,{lip:r()<.25?'thin':undefined}),b('trimmed',high?1.2:.7),b('moustache',1.1+(army?4:0)),b('walrus',.6),b('chops',.4),b('burnsides',.4)]:y<1916?(old?[[null,2],b('wreath',3),b('full',3),b('patriarch',.7),b('walrus',1.5)]:[[null,age<25?6:2.6],b('moustache',3.4),b('walrus',1.6),b('handlebar',high||army?1.8:.7),b('goatee',high?.8:.1),b('trimmed',sea||place==='F'?4:.8,{lip:place==='F'?'thin':undefined}),b('wreath',age>50?1:0)]):y<1946?[[null,8],b('moustache',old?3:y<1930?1.6:.6,{length:.8}),b('toothbrush',y>1924&&y<1941?.3:0),b('pencil',high&&y>1926?.4:0),b('full',place==='F'&&old?3:age>68?.7:0),b('wreath',age>70?.4:0)]:y<1967?[[null,14],b('moustache',old?1:.2,{length:.8}),b('full',place==='F'&&age>68?2:0)]:y<1981?[[null,6.5],b('moustache1975',1.7),b('trimmed',.9),b('full',.6)]:y<1991?[[null,7],b('moustache1975',2),b('trimmed',.6)]:y<2009?[[null,7],b('stubble',age<55?2:.6),b('short',.6),b('goatee',.4,{length:.6})]:[[null,4],b('stubble',2.6),b('short',age<60?3:1.4),b('trimmed',.7),b('moustache1975',y>2019&&age<35?.5:.05)]
  beard=pick(L);if(beard&&young<1&&r()>young)beard=null}
 return{hair,beard}}
SI.mane.suggest=suggest
/* ------------------------------------------------------------ registering ------------------------------------------------------------ */
// hair.js empties the table when it loads, and it loads after this file. So the styles are put in again just before a sitter is built.
const register=()=>{SI.hairstyles=Object.assign(SI.hairstyles||{},styles);SI.beardstyles=Object.assign(SI.beardstyles||{},SI.mane.beards||{})};register();const build=SI.build;SI.build=(...all)=>{register();return build(...all)}
}
