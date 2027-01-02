/* HAIR OF THE WORLD, first part: coily hair in its own volume, cornrows, many plaits, twists, locs and tresses, hair bound with thread, long hair straight to curly,
   one and two plaits, shaved heads, coily beards and beards of the chin alone. What each piece may be asked for stands in world/pieces.cjs.

   HOW IT WORKS
     Where hair grows  A hairline is drawn on the standard head (women, men, or lined up with a razor) and moves with age. Every point of the skin knows how far inside that line it
                       lies; at the line itself grow small curls that lie on the skin, and the skin under hair is a little darker.
     Coily hair        is not drawn hair by hair from the root. The comb or the scissors gave it an outline, so the outside is worked out first, as a surface over the head. Just under it
                       lies a closed body of hair that shows a tile of small curls; on it sit some thousands of little springs, a few side by side where hair has clumped into a curl.
                       Light sinks into the mass and catches the outermost springs. The same maker gives short crops, crests, stubble and coily beards.
     Cords             Plaits, twists, locs and threaded hair are solid cords along a line: three strands that pass over each other, two that wind round each other, one uneven one, or
                       one with close turns of thread. Fine hairs lie along each strand and a few have worked loose.
     Partings          For cornrows and small plaits the head is divided into rows or cells. The hair between is drawn from the parting into the plait next to it, and the parting stays bare.
     Hanging           Plaits are hung up at their roots and let go: length, head, shoulders, the clothes beneath and the plaits beside them decide where they come to rest. The face stays free.
     Combed hair       (long hair, one and two plaits) is walked over the head by the comb of hair-women.js; the ways it goes stand here. Tight long curls are springs along combed guide lines.
     Under a hat       nothing grows through what ctx.covered() calls covered: coils are pressed flat, plaits come out below the edge.

   SETTINGS besides those of world/pieces.cjs, all optional
     col, greyCol '#hex'; grey 0..1 (0 when left out, on the beard as on the head); shine 0..1
     coil 0..1       how tightly the hair curls: 1 for h_coily, h_cornrows, h_braids_many and h_threaded, 0 for the plaits. Forty plaits of straight hair: coil 0. h_long uses its `curl`.
     thick 0..1      how much hair; high, temples 0..1, bald 0..4: the hairline, as in hair-men.js
     threadCol       thread of h_threaded; beadCol '#hex' or a list; metal {col} coins and rings; side -1 | 1 the shoulder of h_one_plait (left out: the one the viewer sees)
     wrapCol, wrapCol2, wrapCloth, tasselCol, ribbonCol: what plaits are wound and tied with; trim {name, col, col2} gives all of these at once
     Beards: tubeCol or trim for the cased beard (form 'tube').
     length_cm is measured on the hair as it is worn: for h_coily how far it stands off the head, for h_long from the crown down, for plaits the plait itself.

   For other makers: SI.coily = {scalp, region, mass, edges, cords, hang, layRows, drawnIn, knot, ...}. */
{
const {add,sub,mul,dot,cross,unit,len,lerp,clamp,mix,smooth,normal,linear,random}=SI,$=SI.small
const PI=Math.PI,TAU=PI*2,DEG=PI/180

/* ---------- 1. The head, and where hair grows ----------
   head(ctx): the head as a map of directions (SI.women.headOf): centre c between the ears, axes R (sitter's left) U F, S = size against a grown head, skin(x,y,z) = distance to the scalp. */
const head=ctx=>SI.women.headOf(ctx)
/* Hairlines on the standard head: height by angle round a post through the ears (0 face, 90 ear, 180 nape). `men` runs down before the ear, `sharp` is lined up with a razor, `clipped` goes back over the temples in a curve and ends at the top of the ear (barbers of the 1920s to 1940s). */
const LINES={
 women:[[0,7.90],[9,7.905],[17,7.885],[25,7.825],[32,7.73],[38,7.61],[43,7.50],[47,7.42],[52,7.355],[57,7.29],[62,7.27],[67,7.21],[71,7.19],[75,7.21],[78,7.26],[81,7.33],[85,7.355],[92,7.36],[100,7.32],[106,7.20],[112,7.02],[119,6.86],[130,6.73],[145,6.64],[162,6.62],[180,6.58]],
 men:[[0,7.91],[14,7.925],[24,7.88],[31,7.79],[36,7.68],[41,7.56],[46,7.47],[52,7.39],[56,7.30],[59,7.16],[62,7.07],[70,7.03],[74,7.10],[77,7.24],[81,7.35],[92,7.37],[102,7.31],[108,7.16],[114,6.97],[122,6.80],[134,6.67],[150,6.58],[180,6.53]],
 clipped:[[0,7.93],[14,7.94],[24,7.95],[31,7.93],[36,7.85],[41,7.73],[46,7.62],[51,7.54],[57,7.46],[63,7.38],[67,7.31],[73,7.27],[77,7.31],[81,7.37],[92,7.39],[103,7.34],[109,7.17],[114,7.00],[122,6.84],[134,6.72],[150,6.68],[180,6.68]],
 sharp:[[0,7.885],[18,7.885],[30,7.86],[34,7.82],[36,7.70],[38,7.53],[41,7.485],[50,7.46],[54,7.42],[56,7.25],[57,7.05],[69,7.03],[74,7.10],[77,7.24],[81,7.35],[92,7.37],[103,7.31],[109,7.12],[113,6.95],[122,6.78],[134,6.64],[150,6.60],[180,6.60]]}
/* How far inside the hair every point of the head lies (dm, negative outside), from the line, the age and what the sitter has lost. */
const scalp=(ctx,h,o={})=>{const old=smooth(50,85,ctx.age),kid=smooth(12,3,ctx.age),man=!ctx.female&&ctx.age>=15,sharp=o.sharp||o.clipped,m=man?SI.mane.settled(ctx,h):null,high=(h.high??m?.high??0)+(man?0:.10*old)-.16*kid,temples=(h.temples??m?.temples??0)+(man?0:.25*old),bald=h.bald??m?.bald??0
 const n2=ctx.noise,k=.0131,wob=sharp?0:o.wobble??1,L=LINES[o.clipped?'clipped':sharp?'sharp':man?'men':'women'].map(([a,y])=>[a*k,y+high*.34*smooth(48,20,a)+temples*.26*smooth(12,28,a)*smooth(52,38,a)+(o.nape||0)*smooth(108,130,a)]),N=L.length,LA=Float64Array.from(L,l=>l[0]),LY=Float64Array.from(L,l=>l[1]),uneven=o.uneven??.045
 const at=$('spot.coily scalp',{k,N,LA,LY,wob,n2,uneven,bald},(x,y,z)=>{const zz=z-.5,ax=Math.abs(x);if(ax>.68&&y<7.35&&y>6.8&&zz>-.15&&zz<.22&&ax>.70+.02*(7.4-y))return-9;const a=Math.atan2(ax,zz)/DEG*k;let e=9,m=1e9,i=0;while(i<N-2&&a>LA[i+1])i++;/* from the piece above or below it outwards, as long as a piece can still be nearer */for(let up=1;up>=-1;up-=2)for(let j=up>0?i:i-1;j>=0&&j<N-1;j+=up){const p=LA[j],q=LY[j],dx=LA[j+1]-p,dy=LY[j+1]-q;if(a>=p&&a<=p+dx)e=q+dy*(a-p)/dx;else{const g=a<p?p-a:a-p-dx;if(g*g>=m)break}const t=clamp(((a-p)*dx+(y-q)*dy)/(dx*dx+dy*dy)),w=(p+dx*t-a)**2+(q+dy*t-y)**2;if(w<m)m=w}
  let d=(y>=e?1:-1)*Math.sqrt(m)+wob*((n2(x*6+40,(y+zz)*6)-.5)*uneven+(n2(x*17+9,(y-zz)*17)-.5)*uneven*.6);if(bald>1.05){const r=mix(.12,1.02,clamp((bald-1)/3)),cx=Math.hypot(x,(z-mix(.05,.52,clamp((bald-1.4)/1.2)))*mix(1,.62,clamp((bald-1.4)/1.2)));d=Math.min(d,cx-r+(y<7.55?9:0)+(n2(x*9,z*9)-.5)*.08)}return d})
 const own=SI.ownEdge?.(h);if(own||Array.isArray(h.temple_mm)||SI.freeRoots(h)){const base=SI.templeLine(h,own?(x,y,z)=>at(x,y-own(x,z),z):at),line=SI.rootLine(h,base,n2);return{at:h.above?(x,y,z)=>Math.min(line(x,y,z),h.above(x,y,z)*.8):line,man,old,kid,bald,sharp}}
 return{at:h.above?$('spot.coily above',{at,h},(x,y,z)=>Math.min(at(x,y,z),h.above(x,y,z)*.8))/* sides clipped by a barber: see hair-modern.js */:at,man,old,kid,bald,sharp}}
/* The part of the figure's skin on which something grows: D per point, and the triangles it covers. */
const region=(ctx,at,low=6.3,edge=.10)=>{const f=ctx.fig,R=f.rest,N=R.length/3,D=new Float32Array(N).fill(-9),tris=[];if(!SI.hairLoops?.ask(at,R,f.n,D,low))for(let i=0;i<N;i++)if(R[i*3+1]>low)D[i]=at(R[i*3],R[i*3+1],R[i*3+2],[f.n[i*3],f.n[i*3+1],f.n[i*3+2]]);const I=f.idx;for(let i=0;i<I.length;i+=3)if(D[I[i]]>-edge&&D[I[i+1]]>-edge&&D[I[i+2]]>-edge)tris.push(i);return{D,tris}}

/* ---------- 2. Colour ----------
   Coily hair is matt: light sinks into it and comes back brown and soft, and only the outermost coils catch it. grey hairs come one by one. u: 0 deep inside .. 1 on the outside. */
const greyOf=(ctx,h)=>h.grey??0
const paint=()=>(r,u,tone,I,m,L=.3,x=0,pale=0,along=-1)=>{SI.ink.note(I,m,normal(r),normal(r),tone,u,L,x,0,pale);I[m*SI.ink.size+10]=along<0?0:1+along}
/* The colour laid on a set {P, K, ink, mat}: shared with all other hair (SI.ink), only matt, and with a breath of brown on the outermost hairs of black hair. */
const inked=(ctx,h,set,{shine=.05,lift=1,blend=.35,skin,tones}={})=>SI.ink.done(set,{...h,col:h.col||'#1c1512',grey:greyOf(ctx,h),sun:h.sun??0},{deep:tones||[.42,1.22],vary:1.25,shine,lift,blend,skin})
/* A set of m strands out of longer arrays. */
const setOf=(P,K,I,m,hair,id=3)=>({P:P.subarray(0,m*K*4),K,ink:I.subarray(0,m*SI.ink.size),mat:{kind:'hair',id,hair}})
const mean=(ctx,h,k=1)=>{const b=linear(h.col||'#1c1512'),g=linear(h.greyCol||'#bdb8ae'),q=clamp(greyOf(ctx,h));return b.map((v,i)=>Math.max(.0022,mix(v,g[i]*.72,Math.pow(q,1.5))*k))}
/* Skin under and beside hair takes some of its colour: the shadow of the roots. k: how much; soft: how far it runs out over the line (dm). */
const shadeSkin=(ctx,h,at,k=.6,soft=.07,low=6.3)=>{const m=ctx.skin;if(!m||!m.rest)return;const n=m.p.length/3,c=m.c||(m.c=new Float32Array(n*3).fill(1)),s=m.mat.col||[.7,.45,.35],w=mean(ctx,h,1.5).map((v,i)=>clamp(v/s[i],.05,mix(1,.50,smooth(.1,.4,greyOf(ctx,h))))).map((v,i,A)=>mix(v,(A[0]+A[1]+A[2])/3,.85*smooth(.1,.5,greyOf(ctx,h))))/* a scalp under thin grey hair is still skin, not grey */;if(SI.hairLoops?.shade(at,m.rest,m.n,c,n,low,k,soft,w))return;for(let i=0;i<n;i++){const y=m.rest[i*3+1];if(y<low)continue;const d=at(m.rest[i*3],y,m.rest[i*3+2],m.n&&[m.n[i*3],m.n[i*3+1],m.n[i*3+2]]);if(d<-soft)continue;const q=k*smooth(-soft,soft*.6,d);for(let j=0;j<3;j++)c[i*3+j]*=mix(1,w[j],q)}}

/* A tile of curls seen from close by, 1 dm wide: what lies under the outermost coils. Drawn once. */
const curlTile=(()=>{let c=null;return()=>{if(c)return c;const n=512,r=random(77);c=new OffscreenCanvas(n,n);const x=c.getContext('2d');x.fillStyle='#4a4a4a';x.fillRect(0,0,n,n);x.lineCap='round';for(let i=0;i<5200;i++){const k=i/5200,v=Math.round(mix(40,255,Math.pow(k,.8)*(.55+.45*r()))),a=r()*TAU,q=(4+7*r()),w=.9+1.1*r(),cx=r()*n,cy=r()*n,d=(r()<.5?1:-1)*(2.2+3*r()),st=2.2+2.6*r();x.strokeStyle=`rgb(${v},${v},${v})`;x.lineWidth=w;for(const ox of[0,n,-n])for(const oy of[0,n,-n]){if(cx+ox<-30||cx+ox>n+30||cy+oy<-30||cy+oy>n+30)continue;x.beginPath();for(let j=0;j<=9;j++){const t=j/9,b=a+d*t*2,px=cx+ox+Math.cos(b)*q+Math.cos(a)*st*t*3,py=cy+oy+Math.sin(b)*q+Math.sin(a)*st*t*3;j?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}}return c}})()

/* ---------- 3. A mass of coils ----------
   The outside of the hair is worked out first, as a surface over the scalp: every root knows the way its hair grows and how long it is. Just under that surface lies a dark, closed body
   of hair, so nothing shines through; on it sit thousands of small coils, wound like springs, several side by side where the hair has clumped into curls.
   s {name, reg {D,tris}, line at(), len(q) dm, grow(q) world direction, coil 0..1, clump 0..1 (0 picked out, 1 curls together), axis(q,r)? the way coils lie, cover, fluff dm, id} */
const mass=(ctx,h,s)=>{const f=ctx.fig,HD=head(ctx),S=HD.S,{D,tris}=s.reg,I=f.idx,p=f.p,nn=f.n,R=f.rest,r=ctx.rnd('coils'+s.name),map=new Map(),V=[],hat=ctx.covers.length>0,scars=SI.skinArt?.hairless?.(ctx),SK=s.skin?linear(ctx.spec.skin?.col||'#d8a98e'):null,KEY=unit(SI.lightOf?.(ctx.spec)?.key||[-.75,.62,.8])
 const vert=v=>{let i=map.get(v);if(i!==undefined)return i;const at=[p[v*3],p[v*3+1],p[v*3+2]],n=[nn[v*3],nn[v*3+1],nn[v*3+2]],l=HD.local(at),L=len(l),q={at,n,d:D[v],x:l[0]/L,y:l[1]/L,z:l[2]/L,r0:L/S,rest:[R[v*3],R[v*3+1],R[v*3+2]]};let H=Math.max(0,s.len(q));if(scars&&H<.22)H*=1-scars(...q.rest,H<.06?1.5:4);const g=s.grow?s.grow(q,H):n;const w=clamp(H*(s.ramp?.62:.45),.035,(s.ramp||.17)*S),t=clamp((q.d+.012)/w);let up=q.d<=-.012?0:Math.sqrt(1-(1-t)*(1-t));if(s.flat)up=smooth(-.012,.03,q.d)
  if(s.soft){
   // A tall coil leaves a shelf when the first row jumps to
   // full length. Fade in the first few rows over the brow.
   const brow=smooth(.41,.89,q.rest[2])*smooth(7.23,7.63,q.rest[1])
   up=mix(up,smooth(.046,.37,q.d),s.soft*brow)
  }
  H*=up;
   if(hat){const c=Math.max(ctx.covered(add(at,n,.02)),ctx.covered(add(at,n,H*.5)));H=Math.min(H,c>0?.012:mix(H,.03,smooth(-.20,-.01,c)*.8))}
   // Not into neck, collar or shoulder.
   if(H>.12)for(let k=0;k<9;k++){const e=add(at,g,H);if(ctx.solid.at(...e)>.035)break;H*=.82}
   q.g=g;q.H=H;q.out=add(at,g,H);i=V.length;V.push(q);map.set(v,i);return i}
 const T=[];for(const i of tris)T.push(vert(I[i]),vert(I[i+1]),vert(I[i+2]));const N=V.length;if(!N)return{meshes:[],strands:[]}
 const O=new Float32Array(N*3);V.forEach((q,i)=>O.set(q.out,i*3));let No=SI.normals(O,T)
 // The dark body.
 const coil=clamp(s.coil??1,.35,1),pal=mean(ctx,h),light=smooth(.03,.25,(pal[0]+pal[1]+pal[2])/3),P0=new Float32Array(N*3),uv=new Float32Array(N*2),deep=s.deep??.05;V.forEach((q,i)=>{const lean=clamp(q.g[0]*No[i*3]+q.g[1]*No[i*3+1]+q.g[2]*No[i*3+2],.22,1),k=Math.max(0,q.H-Math.min(q.H*mix(.55,.22,lean),deep*S/lean))/* where hair lies along the skin the body must sink further to stay under the coils */,e=q.H<.02?-.02:k-.012*(1-smooth(0,.05,k));const inset=s.inset?.(q)||0
  P0.set(add(add(q.at,q.g,e),q.n,-inset),i*3);const n3=ctx.noise3,e1=q.out;const wa=(n3(e1[0]*4.5,e1[1]*4.5,e1[2]*4.5)-.5)*.9,wb=(n3(e1[0]*4.5+40,e1[1]*4.5,e1[2]*4.5)-.5)*.9,side1=q.x*(q.z>-.2?1:-1);uv.set([(q.z>.45?e1[0]:e1[2]*Math.sign(q.x))+wa,(q.y>.72?e1[2]:e1[1])+wb],i*2)/* warped, so that it has no direction: media ask which way hair runs */});const under={p:P0,uv,idx:new Uint32Array(T),mat:{kind:'hair',col:mean(ctx,h,mix(1.6,.95,light)),map:curlTile(),tile:[mix(1.3,.75,coil),mix(1.3,.75,coil)],shine:0,rough:1,id:s.id||3}}
 // The coils. More where the outside is large; none on the side nobody sees.
 const rho=Math.min(s.rho??mix(.085,.021,smooth(.35,1,coil)),(s.fine??9))*mix(.8,1,S)*mix(1,.82,light),sum=[],from=[];let A=0;for(let i=0;i<T.length;i+=3){const a=T[i]*3,b=T[i+1]*3,c=T[i+2]*3;const nz=(No[a+2]+No[b+2]+No[c+2])/3;if(nz<-.35)continue;const u=[O[b]-O[a],O[b+1]-O[a+1],O[b+2]-O[a+2]],v=[O[c]-O[a],O[c+1]-O[a+1],O[c+2]-O[a+2]],d=(V[T[i]].d+V[T[i+1]].d+V[T[i+2]].d)/3,Hm=(V[T[i]].H+V[T[i+1]].H+V[T[i+2]].H)/3,w=(s.crisp?smooth(-.075,-.02,d):smooth(-.03,s.ramp?.105:.045,d))*(s.weight?s.weight(V[T[i]],d):1)*clamp(rho/(Hm*.42+.003),1,2.6);if(w<=0)continue;A+=len(cross(u,v))*.5*w;sum.push(A);from.push(i)}
 if(!A)return{meshes:[under],strands:[]}
 // One leader for every curl; the graphics card winds its hairs round it (see spring in shade-hair.js).
 const cl=(s.clump??.6)*mix(1,.6,light),cov=(s.cover??2.1)*mix(1,1.35,light),per=Math.max(2,Math.round(mix(3,mix(11,7,coil),cl))),K=4,turns=s.turns??mix(1.3,2.4,coil),Wd=s.width||mix(.0021,.0017,light),reach=(s.reach??.125)*S,foot=turns*TAU*rho*2*Wd*.62,count=Math.min((s.max||40000)*3,A/foot*cov),groups=Math.round(count/per),wide=Wd*clamp(Math.sqrt(A/foot*cov/count),1,1.5),P=new Float32Array(groups*K*4),ink=SI.ink.book(groups),put=paint();let m=scars||s.axis||!SI.hairLoops?-1:SI.hairLoops.coils(ctx,V,No,T,sum,from,groups,K,[A,reach,s.stray??.06,s.layer??.09,S,s.fluff??.05,s.loose??.62,s.sit??.72,s.crisp?1:0,hat?1:0,...KEY,SK?s.skin:-1,wide],r,P,ink)
 if(m<0){m=0;for(let g=0;g<groups;g++){const pick=r()*A;let lo=0,hi=sum.length-1;while(lo<hi){const k=(lo+hi)>>1;if(sum[k]<pick)lo=k+1;else hi=k}const i=from[lo],a=T[i],b=T[i+1],c=T[i+2];let u=r(),v=r();if(u+v>1){u=1-u;v=1-v}const w=1-u-v,qa=V[a],qb=V[b],qc=V[c],H=qa.H*w+qb.H*u+qc.H*v,d=qa.d*w+qb.d*u+qc.d*v;if(H<.006||scars&&H<.22&&r()<scars(qa.rest[0]*w+qb.rest[0]*u+qc.rest[0]*v,qa.rest[1]*w+qb.rest[1]*u+qc.rest[1]*v,qa.rest[2]*w+qb.rest[2]*u+qc.rest[2]*v,1.4))continue
  let gx=qa.g[0]*w+qb.g[0]*u+qc.g[0]*v,gy=qa.g[1]*w+qb.g[1]*u+qc.g[1]*v,gz=qa.g[2]*w+qb.g[2]*u+qc.g[2]*v,l=Math.hypot(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;let nx=No[a*3]*w+No[b*3]*u+No[c*3]*v,ny=No[a*3+1]*w+No[b*3+1]*u+No[c*3+1]*v,nz=No[a*3+2]*w+No[b*3+2]*u+No[c*3+2]*v;l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l
  const far=r()<(s.stray??.06),L0=Math.min(reach*(.7+.7*r())*(far?1.5:1),H*1.15),depth=far?1:Math.pow(r(),.55),lift=(depth-1)*Math.min(s.layer??.09,H*.5)*S+(far?r()*(s.fluff??.05)*Math.min(1,H*2.5)*S:0),loose=s.loose??.62,bend=normal(r)*.30*L0;let ax,ay,az;if(s.axis){const q0=s.axis(qa,[gx,gy,gz],[nx,ny,nz],r);ax=q0[0];ay=q0[1];az=q0[2]}else{ax=gx+nx*.4+normal(r)*loose;ay=gy+ny*.4+normal(r)*loose;az=gz+nz*.4+normal(r)*loose}l=Math.hypot(ax,ay,az)||1;ax/=l;ay/=l;az/=l
  const sit=L0*(s.sit??.72),bx=qa.out[0]*w+qb.out[0]*u+qc.out[0]*v+nx*lift-ax*sit,by=qa.out[1]*w+qb.out[1]*u+qc.out[1]*v+ny*lift-ay*sit,bz=qa.out[2]*w+qb.out[2]*u+qc.out[2]*v+nz*lift-az*sit,edge=s.crisp?1:smooth(-.01,.10,d),form=mix(.86,1.14,smooth(-.35,.95,nx*KEY[0]+ny*KEY[1]+nz*KEY[2]))+(far?.10:0)/* a thick mass drinks the light that comes in sideways */,sx=ay*nz-az*ny,sy=az*nx-ax*nz,sz=ax*ny-ay*nx
  const ex=bx+ax*L0,ey=by+ay*L0,ez=bz+az*L0;if(ctx.bare.at(ex,ey,ez)<.002||hat&&ctx.covered([ex,ey,ez])>0)continue
  for(let k=0;k<K;k++){const t=k/(K-1),j=(m*K+k)*4,q=bend*t*t;P[j]=bx+ax*L0*t+sx*q;P[j+1]=by+ay*L0*t+sy*q;P[j+2]=bz+az*L0*t+sz*q;P[j+3]=wide*mix(.5,1,edge)*(1-.6*smooth(.7,1,t))}
  put(r,mix(.25,1,depth)*mix(.7,1,edge)*form,normal(r)*.8,ink,m,Math.max(.1,H),bx*.9,SK?s.skin*(.6+.6*r()):0,far?1:depth);m++}}
 const set=inked(ctx,h,setOf(P,K,ink,m,{kids:per,segs:Math.round(clamp(turns*9,10,28)),spring:[rho,reach/turns,mix(1,.32,cl),.12],fan:[rho*.4,rho*mix(1.5,.7,cl),rho*mix(1.7,.8,cl),.35],deep:1,fly:mix(.05,.006,smooth(.016,.036,rho))/* a hair that leaves the mass strays by so many widths of its curl: with wide curls that was a hand's breadth, and dead straight */,vary:.34,swell:Math.min(rho*.8,.02)},s.id||3),{shine:s.shine??.05,lift:s.lift??1,blend:s.blend??.35,tones:s.tones,skin:SK&&SK.map(v=>v*.8)})
 return{meshes:[under],strands:[set],V,out:O,area:A,n:m}}
/* The hairline itself: fine short curls that lie on the skin, paler where they thin out. */
/* combed: hair drawn back takes its short ends with it, so that they lie close, nearly straight, and fine. */
const edges=(ctx,h,at,{name='edge',count=2600,L=.13,coil=1,low=6.5,out=.06,into=.07,down=null,combed=0}={})=>{coil*=1-.72*combed;L*=1-.25*combed;const HD=head(ctx),S=HD.S,f=ctx.fig,R=f.rest,I=f.idx,r=ctx.rnd('edges'+name),D=ctx.edgeReg||region(ctx,at,low,.12),tri=D.tris.filter(i=>{const d=(D.D[I[i]]+D.D[I[i+1]]+D.D[I[i+2]])/3;return d>-out-.02&&d<into&&f.n[I[i]*3+2]>-.3}),K=9,P=new Float32Array(count*K*4),ink=SI.ink.book(count),sk=linear(ctx.spec.skin?.col||'#d8a98e');let m=0;if(!tri.length)return null
 for(let i=0;i<count;i++){const t=tri[Math.floor(r()*tri.length)],a=I[t],b1=I[t+1],c=I[t+2];let u=r(),v=r();if(u+v>1){u=1-u;v=1-v}const w=1-u-v,g=A=>[0,1,2].map(k=>A[a*3+k]*w+A[b1*3+k]*u+A[c*3+k]*v),d=D.D[a]*w+D.D[b1]*u+D.D[c]*v;if(r()>smooth(-out,into*.5,d))continue;const p=g(f.p),n=unit(g(f.n)),rest=g(R);if(ctx.covers.length&&ctx.covered(p)>-.02)continue;let T=[0,1,2].map(k=>(D.D[b1]-D.D[a])*(f.p[b1*3+k]-f.p[a*3+k])+(D.D[c]-D.D[a])*(f.p[c*3+k]-f.p[a*3+k]));T=unit(add(T,[normal(r),normal(r),normal(r)],len(T)*(.8-.5*combed)+1e-6));T=unit(sub(T,mul(n,dot(T,n))));const B=cross(n,T),l=L*S*(.35+.9*r())*(h.above?.18+.82*smooth(.0,.24,h.above(...rest)):1),turn=mix(.35,1.6,coil)*(.5+r())*(r()<.5?-1:1),rh=l*mix(.10,.20,coil)*(1-.62*combed),ph=r()*TAU,far=smooth(.03,-out,d);let bad=false;for(let k=0;k<K;k++){const s=k/(K-1),q=ph+turn*TAU*s,x=s*l*.8,y=(Math.sin(q)-Math.sin(ph))*rh,z=.004+.012*s+Math.abs(Math.cos(q)-Math.cos(ph))*rh*.35,j=(m*K+k)*4;for(let e=0;e<3;e++)P[j+e]=p[e]+T[e]*x+B[e]*y+n[e]*z;P[j+3]=.0017*(1-.35*far)*(1-.7*smooth(.5,1,s))}
  SI.ink.note(ink,m,normal(r),normal(r),0,.9,2,p[0]*.8,.4,clamp(.10+.5*far+.15*r()));ink[m*SI.ink.size+10]=1.01;m++}
 return inked(ctx,h,setOf(P,K,ink,m,{kids:3,segs:12,fan:[.012,.016,.020,.4],thin:.8,fly:.1,swell:.003}),{shine:.03,skin:sk.map(v=>v*.8)})}

/* ---------- 4. Partings ---------- */
const PART={none:null,centre:0,center:0,left:.42,right:-.42}
/* A parting from the forehead towards the crown: how far a place (head axes) lies beside it. */
const parting=(ctx,where,{end=-.25}={})=>{const x0=PART[where];if(x0==null)return null;const n=ctx.noise,line=$('num.coily line',{x0,n},z=>mix(x0*.80,x0*.62,smooth(.7,-.4,z))+(n(z*5+31,3.3)-.5)*.02);return{side:$('two.coily side',{line},(x,z)=>x-line(z)),zone:$('two.coily zone',{end},(y,z)=>smooth(end-.10,end+.08,z)*smooth(.05,.35,y)),line}}

/* ---------- 5. Cords: plaits, twists, locs, threaded hair ----------
   A cord is a round thing along a line, made of one, two or three round strands that cross, with hairs lying on them.
   c {pts, w: full width dm or fn(t), kind plait|twist|loc|thread|hank, out: where its broad side looks (vector or fn(t,p)), tone, tail dm (loose hair at the end), rhythm (length of one crossing in widths), col} */
const framesOf=(P,out)=>{const n=P.length,F=new Float32Array(n*9);let A=null;for(let i=0;i<n;i++){const T=unit(sub(P[Math.min(n-1,i+1)],P[Math.max(0,i-1)])),o=typeof out==='function'?out(i/(n-1),P[i]):out||A||[0,0,1];A=sub(o,mul(T,dot(o,T)));if(len(A)<.05)A=sub([.31,.2,.9],mul(T,dot([.31,.2,.9],T)));A=unit(A);const B=cross(T,A);F.set([...T,...A,...B],i*9)}return F}
const lengthOf=P=>{let L=0;for(let i=1;i<P.length;i++)L+=len(sub(P[i],P[i-1]));return L}
const threadMat=(ctx,col,o={})=>({kind:'wool',col:linear(col||'#17130f'),shine:.25,rough:.55,id:31,...o})
const cords=(ctx,h,list,{name='cords',cover=1,max=34000,frizz,shine,wild:strayK=1,kids=2}={})=>{// The incompletely covered core under the fibres stays in shade.
 const section=name==='rows'||name==='braids'&&(h.kind==='locs'||(h.kind||'plaits')==='plaits'),r=ctx.rnd('cords'+name),bag=()=>({pos:new Float32Array(30000),colr:new Float32Array(30000),uv:new Float32Array(20000),idx:new Uint32Array(60000),v:0,i:0}),room=(b,v,i)=>{for(const[k,want]of[['pos',(b.v+v)*3],['colr',(b.v+v)*3],['uv',(b.v+v)*2],['idx',b.i+i]])if(b[k].length<want){const a=new b[k].constructor(Math.max(want,b[k].length*2));a.set(b[k]);b[k]=a}},hairBag=bag(),thr=bag(),base=mean(ctx,h,section?.62-.31*smooth(.12,.75,h.grey||0):.95+.5*smooth(.3,.9,clamp(h.grey||0))),fib=[],coil=h.coil??1,put=paint(),dye=SI.ink.along({...h,col:h.col||'#1c1512'}),gr=clamp(h.grey||0),fz=frizz??mix(.10,.55,coil),told=[]/* for whoever draws them */;let need=0
 for(const c of list){const L=lengthOf(c.pts);if(L<.02||c.pts.length<2)continue;const W=typeof c.w==='function'?c.w:()=>c.w,wm=W(.35),kind=c.kind||'plait',thread=kind==='thread',turns=kind==='plait'?Math.max(1,L/(wm*(c.rhythm||1.55))):kind==='twist'?Math.max(1,L/(wm*(c.rhythm||2.1))):0,thin=wm<.095,M=Math.min(420,Math.max(6,Math.ceil(kind==='plait'?turns*(section?8:thin?4.6:wm<.16?6.5:8):kind==='twist'?turns*(thin?6:wm<.16?7:9):thread?L/.0085:L/Math.max(.022,wm*.20)))),sides=kind==='loc'?9:thin?(section?6:4):wm<.16?6:wm<.3?9:12,PP=SI.resample(c.pts,M),F=framesOf(PP,c.out),n=kind==='plait'?3:kind==='twist'?2:1,ph=c.phase??r()*TAU,tone=c.tone??normal(r)*.35,lump=r()*99,hand=c.hand||1,to=thread?thr:hairBag,tcol=c.col?linear(c.col):null
  // A hand changes its pull as it works down a braid. Keep the
  // three sections in step and let one pass a little wider than
  // the next. The core and the fine hairs follow the same turn.
  const box=name==='braids'&&kind==='plait'&&section
  const loose=box?clamp(ctx.noise(lump,9.52)*1.6-.23):0
  const plait=(s,t,w)=>{
   const step=t*turns
   const pull=box?ctx.noise(lump,step*.42)-.5:0
   const a=(step+s/3+.41*pull)*TAU+ph
   const spread=box?1+.45*pull+.35*(ctx.noise(lump+s,step*1.1)-.5):1
   if(box&&h.plait_cm==null)w*=.79+.33*loose
   return[Math.sin(a)*w*.27*spread,Math.sin(2*a)*w*.115,w*.245*spread,w*.215*spread]
  }
  told.push({pts:c.pts,w:W,kind:kind==='hank'?'rope':kind,turns,hand:c.hand});const place=(s,t)=>{const w=W(t);if(kind==='plait')return plait(s,t,w);if(kind==='twist'){const a=(t*turns+s/2)*TAU*hand+ph;return[Math.cos(a)*w*.235,Math.sin(a)*w*.235,w*.275,w*.275]}if(kind==='loc'){const q=ctx.noise(lump+t*L*5,lump)-.5,q2=ctx.noise(lump+t*L*14,lump+7)-.5,v=w*.5*(1+q*.15+q2*.066);return[q2*w*.037,q*w*.084,v,v*.94]}if(thread){const v=w*.5*(1+.055*Math.sin(t*L/.034*TAU));return[0,0,v,v]}return[0,0,w*.5,w*.5*(c.flat||.8)]}
  room(to,n*M*(sides+1),n*(M-1)*sides*6);for(let s=0;s<n;s++){const o0=to.v,{pos,colr,uv,idx}=to,st=normal(r)*.10;for(let i=0;i<M;i++){const t=i/(M-1),[x,z,ra,rb]=place(s,t),f=i*9,end=i===0||i===M-1?.25:1;for(let j=0;j<=sides;j++){const a=j/sides*TAU,ca=Math.cos(a)*ra*end+x,sa=Math.sin(a)*rb*end+z;const v=to.v++;for(let k=0;k<3;k++)pos[v*3+k]=PP[i][k]+F[f+6+k]*ca+F[f+3+k]*sa;const crease=thread?mix(.55,1.1,.5+.5*Math.sin(t*L/.034*TAU)):mix(.45,1.12,smooth(-.35,.40,sa/(W(t)+1e-6)))*(1+(tone*.14+st));for(let k=0;k<3;k++)colr[v*3+k]=(tcol&&thread?tcol[k]:1)*crease;if(dye&&!thread){const q=dye(t,L);for(let k=0;k<3;k++)colr[v*3+k]*=q[k]}uv[v*2]=t*L;uv[v*2+1]=j/sides*.2}}
   for(let i=0;i<M-1;i++)for(let j=0;j<sides;j++){const a=o0+i*(sides+1)+j,q=to.i;idx[q]=a;idx[q+1]=a+1;idx[q+2]=a+sides+2;idx[q+3]=a;idx[q+4]=a+sides+2;idx[q+5]=a+sides+1;to.i+=6}}
  if(!thread&&!c.bare){const span=kind==='plait'||kind==='twist'?Math.min(1,.62/turns):Math.min(1,(kind==='loc'?.40:.30)/L),q=L*wm*1.5/(span*L*.0048)*cover*(kind==='loc'?1.25:1);need+=q;fib.push({c,L,W,PP,F,M,n,place,span,q,tone,kind,wm,box,loose,x:fib.length*.17})}}
 const scale=Math.min(1,max/(need||1)),K=7,total=Math.ceil(need*scale)+fib.length*(name==='braids'?100:70),P=new Float32Array(total*K*4),ink=SI.ink.book(total),wide=(section?.00103:.0025)*Math.sqrt(2/kids)*clamp(1/Math.sqrt(scale),1,1.6);let m=0
 for(const f of fib){const{PP,F,M,L,W,wm}=f,N=Math.round(f.q*scale);for(let i=0;i<N;i++){const s=(r()*f.n)|0,t0=r()*(1-f.span),th=r()*TAU,wild=r()<(.05+.09*coil)*strayK*(f.box?.62+2.2*f.loose:1)?1:0,am=fz*wm*(wild?.20:.045),p1=r()*TAU,out1=wild?(r()*.22*wm+.010*coil)*(f.box?.92+2.7*f.loose:1):0,wrap=f.kind==='loc'?normal(r)*.67:0,j0=m*K*4;let ok=true;for(let k=0;k<K;k++){const g=k/(K-1),t=t0+f.span*g*(wild&&!f.box?.6:1),x=t*(M-1),a=Math.min(M-2,x|0),u=x-a,[ox,oz,ra,rb]=f.place(s,t),lift=(section?1.09:1.04)+(wrap?.05*r():0),A=th+Math.sin(g*5+p1)*am/wm*1.6+wrap*g,ca=Math.cos(A)*ra*lift+ox+Math.cos(th)*out1*g,sa=Math.sin(A)*rb*lift+oz+Math.sin(th)*out1*g+Math.sin(g*11+p1)*am*.6,q=a*9;if(k===3){const nz=F[q+8]*Math.cos(th)+F[q+5]*Math.sin(th);if(nz<-.25){ok=false;break}}for(let e=0;e<3;e++)P[j0+k*4+e]=PP[a][e]*(1-u)+PP[a+1][e]*u+F[q+6+e]*ca+F[q+3+e]*sa;P[j0+k*4+3]=wide*(wild?(f.box?.46:.6):1)*(k===0||k===K-1?.4:1)}
   if(!ok)continue;const u=mix(.55,1,smooth(-.6,.8,Math.sin(th)))*(f.kind==='loc'?.72:1);put(r,u,f.tone+normal(r)*(f.kind==='loc'?.48:.4),ink,m,L,f.c.x??f.x,0,t0+f.span*.5);if(section)ink[m*SI.ink.size+8]=f.kind==='loc'?-.91:-.75;m++}
  if(f.box){
   // A bent hair can escape across two or three crossings. Start
   // at a section of the plait and let the tip turn back into it.
   const count=Math.floor(5+33*f.loose*f.loose)
   for(let i=0;i<count;i++){
    const start=r()*.86,span=Math.min(1-start,(.16+.37*r())/L)
    const phase=r()*TAU,reach=wm*(.41+1.18*r()),sweep=(r()-.5)*2
    const width=.00049+.00052*r()
    for(let k=0;k<K;k++){
     const g=k/(K-1),t=start+span*g,q=Math.min(M-2,Math.floor(t*(M-1)))
     const u=t*(M-1)-q,p=(m*K+k)*4
     const a=phase+g*sweep,radius=.30*W(t)+reach*Math.sin(g*PI)*(.81+.36*r())
     for(let j=0;j<3;j++)P[p+j]=mix(PP[q][j],PP[q+1][j],u)+
      radius*(F[q*9+6+j]*Math.cos(a)+F[q*9+3+j]*Math.sin(a))
     P[p+3]=width*(1-.83*g*g)
    }
    put(r,.9,f.tone,ink,m,L,f.x,0,start);m++
   }
  }
  // The loose end: a small brush of hair, blunt or thin.
  const tl=f.c.tail||0;if(tl>0){const e=PP[M-1],T=[F[(M-1)*9],F[(M-1)*9+1],F[(M-1)*9+2]],w=W(1),n=Math.min(60,Math.round(26+w*160));for(let i=0;i<n;i++){const a=r()*TAU,rr=Math.sqrt(r())*w*.42,le=tl*(.5+.6*r()),j=m*K*4,fl=(r()-.35)*w*mix(.2,.55,coil),p1=r()*TAU;for(let k=0;k<K;k++){const g=k/(K-1),q=(M-1)*9,ca=Math.cos(a)*(rr+fl*g)+Math.sin(g*7+p1)*.012*coil,sa=Math.sin(a)*(rr+fl*g)+Math.cos(g*7+p1)*.012*coil;for(let z=0;z<3;z++)P[j+k*4+z]=e[z]+T[z]*le*g+F[q+6+z]*ca+F[q+3+z]*sa-(z===1?.02*g*g:0);P[j+k*4+3]=wide*.9*(1-.6*g)}put(r,.7+.3*r(),f.tone,ink,m,L,f.x,0,1);m++}}}
 const make=(q,mat)=>q.i?{p:q.pos.slice(0,q.v*3),uv:q.uv.slice(0,q.v*2),idx:q.idx.slice(0,q.i),c:q.colr.slice(0,q.v*3),mat}:null
 return{meshes:[make(hairBag,{kind:'hair',col:base,shine:.03,rough:.9,id:3}),make(thr,threadMat(ctx,list.some(c=>c.kind==='thread'&&c.col)?'#ffffff':'#1a1613'))].filter(Boolean),strands:m?[SI.asRopes(inked(ctx,h,setOf(P,K,ink,m,{kids,fan:kids>2?[.007,.008,.010,.3]:[.004,.006,.008,.3],thin:.8,swell:.004}),{shine:shine??mix(.10,.045,coil),lift:.9,blend:section?.12:.3}),told)]:[]}}

/* ---------- 6. Ropes that hang ----------
   Plaits are hung up at their roots and let go: weight, length, the head, shoulders and clothes under them and the other plaits beside them decide where they come to rest.
   ropes [{pts (first `pin` points stay), L, r radius, side}]; the face is kept free. */
const hang=(ctx,ropes,{steps=46,stiff=.25,face=true,gravity=.017,gap=.006,apart=1,pull=null}={})=>{const HD=head(ctx),S=HD.S,c=HD.c,X=[],V=[],info=[];let n=0;for(const q of ropes){const seg=Math.max(.095*S,q.L/30),M=Math.max(4,Math.ceil(q.L/seg)+1),st=q.L/(M-1);let P=q.pts,have=lengthOf(P);if(have<q.L)P=[...P,add(P[P.length-1],[0,-1,0],q.L-have+.01)];
  const out=[P[0]];let i=0,acc=0,cur=P[0];while(out.length<M&&i<P.length-1){const d=sub(P[i+1],cur),l=len(d);if(l+acc>=st){cur=add(cur,d,(st-acc)/l);out.push(cur);acc=0}else{acc+=l;cur=P[++i]}}while(out.length<M)out.push(add(out[out.length-1],[0,-1,0],st));info.push({at:n,M,st,r:q.r,pin:q.pin??2,side:q.side,free:q.free,rope:q});for(const p of out)X.push(p);n+=M}
 const x=new Float64Array(n*3),o=new Float64Array(n*3),rad=new Float32Array(n),own=new Int32Array(n),pin=new Uint8Array(n);X.forEach((p,i)=>{x.set(p,i*3);o.set(p,i*3)});info.forEach((q,k)=>{for(let i=0;i<q.M;i++){rad[q.at+i]=q.r;own[q.at+i]=k;if(i<q.pin)pin[q.at+i]=1}});const B=ctx.solid,rm=Math.max(...info.map(q=>q.r),.02),cell=rm*2.2,grid=new Map(),[Rx,Ux,Fx]=[HD.R,HD.U,HD.F]
 for(let s=0;s<steps;s++){const damp=s<steps*.7?.90:.72;for(let i=0;i<n;i++){if(pin[i])continue;for(let k=0;k<3;k++){const j=i*3+k,v=(x[j]-o[j])*damp;o[j]=x[j];x[j]+=clamp(v,-.12,.12)}x[i*3+1]-=gravity;{const a=x[i*3]-c[0],b=x[i*3+1]-c[1],d=x[i*3+2]-c[2];if(b<-.9*S){/* what slips off to the side of the shoulder is shaken back */const C=ctx.fig.chest.right,q=a*C[0]+b*C[1]+d*C[2],o1=Math.abs(q)-1.08*S;if(o1>0)for(let k=0;k<3;k++)x[i*3+k]-=C[k]*Math.sign(q)*Math.min(.022,o1*.2)}}if(pull)pull(x,i,info[own[i]],i-info[own[i]].at,o)}
  // beside each other, not through each other
  if(apart&&s%2===0&&ropes.length>1){grid.clear();for(let i=0;i<n;i++){const k=(Math.floor(x[i*3]/cell)+512)*1048576+(Math.floor(x[i*3+1]/cell)+512)*1024+Math.floor(x[i*3+2]/cell)+512;const g=grid.get(k);if(g)g.push(i);else grid.set(k,[i])}
   for(let i=0;i<n;i++){const a=Math.floor(x[i*3]/cell)+512,b=Math.floor(x[i*3+1]/cell)+512,d=Math.floor(x[i*3+2]/cell)+512;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(let w=-1;w<2;w++){const g=grid.get((a+u)*1048576+(b+v)*1024+d+w);if(!g)continue;for(const j of g){if(j<=i||own[j]===own[i])continue;const dx=x[i*3]-x[j*3],dy=x[i*3+1]-x[j*3+1],dz=x[i*3+2]-x[j*3+2],e=dx*dx+dy*dy+dz*dz,want=(rad[i]+rad[j])*.96*apart;if(e>want*want||e<1e-9)continue;const l=Math.sqrt(e),f=(want-l)/l*.42,wi=pin[i]?0:pin[j]?2:1,wj=pin[j]?0:pin[i]?2:1;x[i*3]+=dx*f*wi;x[i*3+1]+=dy*f*wi*.4;x[i*3+2]+=dz*f*wi;x[j*3]-=dx*f*wj;x[j*3+1]-=dy*f*wj*.4;x[j*3+2]-=dz*f*wj}}}}
  for(let it=0;it<2;it++){for(const q of info){for(let i=1;i<q.M;i++){const a=(q.at+i-1)*3,b=a+3,dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],l=Math.hypot(dx,dy,dz)||1e-6,f=(l-q.st)/l,wa=pin[q.at+i-1]?0:.28,wb=pin[q.at+i]?0:1-wa;x[a]+=dx*f*wa;x[a+1]+=dy*f*wa;x[a+2]+=dz*f*wa;x[b]-=dx*f*wb;x[b+1]-=dy*f*wb;x[b+2]-=dz*f*wb}
    if(stiff)for(let i=1;i<q.M-1;i++){const b=(q.at+i)*3;if(pin[q.at+i])continue;for(let k=0;k<3;k++)x[b+k]+=((x[b-3+k]+x[b+3+k])*.5-x[b+k])*stiff}}
   for(const q of info)for(let i=Math.max(2,q.pin);i<q.M;i++){const b=(q.at+i)*3,top=x[b-2];if(top<c[1]-.75*S&&x[b+1]>top-.12*q.st)x[b+1]=top-.12*q.st}
   for(let i=0;i<n;i++){if(pin[i])continue;const j=i*3,g=B.at(x[j],x[j+1],x[j+2]),w=rad[i]+gap;if(g<w){const u=B.out(x[j],x[j+1],x[j+2]),e=Math.min(.10,w-g);x[j]+=u[0]*e;x[j+1]+=u[1]*e;x[j+2]+=u[2]*e;if(it){const fr=.45;for(let k=0;k<3;k++)o[j+k]+=(x[j+k]-o[j+k])*fr}}
    if(face&&!info[own[i]].free){const ax=x[j]-c[0],ay=x[j+1]-c[1],az=x[j+2]-c[2],lx=(ax*Rx[0]+ay*Rx[1]+az*Rx[2])/S,ly=(ax*Ux[0]+ay*Ux[1]+az*Ux[2])/S,lz=(ax*Fx[0]+ay*Fx[1]+az*Fx[2])/S;if(lz>.30&&ly<.38&&ly>-2.0){const want=(ly>-1.3?.69+.05*Math.sin(own[i]*2.4):mix(.69,.42,smooth(-1.3,-2.0,ly)))*smooth(.30,.50,lz)*smooth(.38,.20,ly),sd=info[own[i]].side||(lx>0?1:-1);if(lx*sd<want){const e=Math.min(.08,want-lx*sd)*S*sd;x[j]+=Rx[0]*e;x[j+1]+=Rx[1]*e;x[j+2]+=Rx[2]*e}}}}}}
 return info.map(q=>{const P=[];for(let i=0;i<q.M;i++){const j=(q.at+i)*3;P.push([x[j],x[j+1],x[j+2]])}for(let t=0;t<2;t++)for(let i=1;i<P.length-1;i++)P[i]=mul(add(add(P[i-1],P[i+1]),P[i],2),.25);return P})}

/* ---------- 7. Rows on the scalp ----------
   A map of the hair's edge by direction, so that rows know where to begin and end. */
const edgeMap=(ctx,reg)=>{const HD=head(ctx),f=ctx.fig,W=180,H=110,E0=-1.35,m=new Float32Array(W*H).fill(-9),b=new Float32Array(W*H).fill(1e9);const D=reg.D;for(let i=0;i<D.length;i++){if(D[i]<-.6||f.rest[i*3+1]<6.35)continue;const l=HD.local([f.p[i*3],f.p[i*3+1],f.p[i*3+2]]),L=len(l),u=(Math.atan2(l[0],l[2])/TAU+1)%1*W,v=(Math.asin(l[1]/L)-E0)/(PI/2-E0)*(H-1),ce=Math.max(.12,Math.cos(Math.asin(l[1]/L))),ru=Math.ceil(2.2/ce);for(let a=-2;a<=2;a++){const j=Math.round(v)+a;if(j<0||j>=H)continue;for(let q=-Math.min(ru,W/2);q<=Math.min(ru,W/2);q++){const ii=Math.floor(u)+q,e=(ii+.5-u)**2*ce*ce+(j-v)**2,k=j*W+(ii+W*2)%W;if(e<b[k]){b[k]=e;m[k]=D[i]}}}}
 return (x,y,z)=>{const u=(Math.atan2(x,z)/TAU+1)%1*W-.5,v=clamp((Math.asin(clamp(y,-1,1))-E0)/(PI/2-E0)*(H-1),0,H-1.001),i=Math.floor(u),j=v|0,a=u-i,q=v-j,g=(i,j)=>m[j*W+(i+W)%W];return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-q)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*q}}
/* A point h dm over the real skin in a direction of the head. */
const onSkin=(ctx,d,h)=>{const HD=head(ctx),l=len(d),x=d[0]/l,y=d[1]/l,z=d[2]/l,r=HD.skin(x,y,z);let p=HD.world(x,y,z,r+h);const o=HD.dir(x,y,z);for(let k=0;k<2;k++)p=add(p,o,clamp(h-ctx.bare.at(...p),-.06,.06));return p}
/* Circles through two places of the head: rows that start together at one and end together at the other. phi turns from one row to the next, 0 = over the top. */
const family=(P0,P1,top=[0,1,0])=>{P0=unit(P0);P1=unit(P1);const u=unit(sub(P1,P0)),C=mul(add(P0,P1),.5),e1=unit(sub(top,mul(u,dot(top,u)))),e2=cross(u,e1);return(phi,t)=>{const e=add(mul(e1,Math.cos(phi)),e2,Math.sin(phi)),n=cross(u,e),q=dot(C,n),c=mul(n,q),r=Math.sqrt(Math.max(1e-6,1-q*q)),a0=Math.atan2(dot(sub(P0,c),e),dot(sub(P0,c),u)),a1=Math.atan2(dot(sub(P1,c),e),dot(sub(P1,c),u));let d=a1-a0;/* over the outer side */if(d>0)d-=TAU;const a=a0+d*t;return add(add(c,u,Math.cos(a)*r),e,Math.sin(a)*r)}}
/* The hair between the rows: short hairs drawn from the parting into the plait beside it. rows: arrays of head directions with half width; the parting itself stays bare. */
const drawnIn=(ctx,h,reg,rows,{gapW=.030,count=15000,name='rows',lift=.05,ahead=.07,wide=.0031,mid=0}={})=>{const HD=head(ctx),S=HD.S,f=ctx.fig,I=f.idx,r=ctx.rnd('drawn'+name),D=reg.D,cell=.25,G=new Map(),key=(x,y,z)=>(Math.floor(x/cell)+64)*16384+(Math.floor(y/cell)+64)*128+Math.floor(z/cell)+64;rows.forEach((q,i)=>q.dirs.forEach((d,j)=>{const k=key(...d),g=G.get(k);if(g)g.push([i,j]);else G.set(k,[[i,j]])}))
 const few=rows.every(q=>q.step===1),E=few?new Float32Array(rows.flatMap(q=>q.dirs[0])):null;const sum=[],tri=[];let A=0;for(const i of reg.tris){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;if((D[I[i]]+D[I[i+1]]+D[I[i+2]])/3<-.03||f.n[a+2]<-.35)continue;A+=len(cross(sub([f.p[b],f.p[b+1],f.p[b+2]],[f.p[a],f.p[a+1],f.p[a+2]]),sub([f.p[c],f.p[c+1],f.p[c+2]],[f.p[a],f.p[a+1],f.p[a+2]])));sum.push(A);tri.push(i)}
 const light=smooth(.1,.5,greyOf(ctx,h)),combed=h.style==='h_braids_many'||h.style==='h_cornrows',K=5,n=Math.round(count*mix(1.45,1.9,light)*clamp(A/2/3.4,.3,1.15)),P=new Float32Array(n*K*4),ink=SI.ink.book(n),put=paint();let m=0;if(!A)return null
 for(let i=0;i<n;i++){const s=r()*A;let lo=0,hi=sum.length-1;while(lo<hi){const q=(lo+hi)>>1;if(sum[q]<s)lo=q+1;else hi=q}const t=tri[lo],a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;let u=r(),v=r();if(u+v>1){u=1-u;v=1-v}const w=1-u-v,at=[0,1,2].map(k=>f.p[a+k]*w+f.p[b+k]*u+f.p[c+k]*v),d0=D[a/3]*w+D[b/3]*u+D[c/3]*v;if(r()>smooth(-.03,.03,d0)||ctx.covers.length&&ctx.covered(at)>.0)continue;const l=HD.local(at),L=len(l),x=l[0]/L,y=l[1]/L,z=l[2]/L
  // the nearest row, and the nearest place of any other row
  let b1=9,i1=-1,j1=0,b2=9;if(few){let q1=81,q2=81;for(let ri=0,k=0;k<E.length;ri++,k+=3){const e0=E[k]-x,e1=E[k+1]-y,e2=E[k+2]-z,dd=e0*e0+e1*e1+e2*e2;if(dd<q1){q2=q1;q1=dd;i1=ri}else if(dd<q2)q2=dd}b1=Math.sqrt(q1);b2=Math.sqrt(q2)}const cx=Math.floor(x/cell),cy=Math.floor(y/cell),cz=Math.floor(z/cell);if(!few)for(let p=-1;p<2;p++)for(let q=-1;q<2;q++)for(let k=-1;k<2;k++){const g=G.get((cx+p+64)*16384+(cy+q+64)*128+cz+k+64);if(!g)continue;for(const[ri,rj]of g){const e=rows[ri].dirs[rj],dd=Math.hypot(e[0]-x,e[1]-y,e[2]-z);if(ri===i1){if(dd<b1){b1=dd;j1=rj}}else if(dd<b1){b2=b1;b1=dd;i1=ri;j1=rj}else if(dd<b2)b2=dd}}
  if(i1<0||r()>.30+1.5*b1/(b2<8?b2:.3)||mid&&Math.abs(x)<mid*(.8+.4*r())&&y>.1)continue;const gp=gapW*(.75+.5*ctx.noise(x*9+3,z*9+y*5));if(b2<8&&(b2-b1)*L<gp*(1+.35*normal(r)*.4))continue;const row=rows[i1],W=row.dirs,jj=Math.min(W.length-1,j1+Math.max(1,Math.round(ahead*(.5+r())/ (row.step||.03)))),e=row.to||W[jj],k0=m*K,back=gapW>0?0:.30/* no parting: a hair begins a little beyond the border and lies over the next */;for(let k=0;k<K;k++){const g=k/(K-1)*(1+back)-back,dx=mix(x,e[0],g),dy=mix(y,e[1],g),dz=mix(z,e[2],g),q=len([dx,dy,dz]),rr=mix(L,HD.skin(dx/q,dy/q,dz/q),smooth(0,.5,g))+.004+lift*S*smooth(0,1,g)*(row.lift??1)+.004*Math.sin(g*6+i),pt=HD.world(dx/q,dy/q,dz/q,rr),o=(k0+k)*4;P[o]=pt[0];P[o+1]=pt[1];P[o+2]=pt[2];P[o+3]=wide*mix(1,.62,light)*(k===0?.45:1)}
  put(r,(.62+.4*r())*mix(1,.72,light),normal(r)*.5,ink,m,2,x*.8,0,.02);if(combed)ink[m*SI.ink.size+8]=-.84;m++}
 return inked(ctx,h,setOf(P,K,ink,m,{kids:3,fan:[.012,.010,.004,.35],thin:.62,swell:.006,vary:.3}),{shine:.05,lift:.8,blend:combed?.26:.72})}

/* ---------- 8. Coily hair in its own volume ---------- */
const STYLES={},BEARDS={}
const cm=(v,d)=>(v??d)/10
// Carry the short coils from the temple down to the sideburn.
function joined(edge,h){
 const clear=clamp(h.ear_clear_mm??4,0,12)*.01
 return(x,y,z)=>{
  const d=edge(x,y,z)
  if(y<7.30||y>7.72||z<.26||z>.92||Math.abs(x)<.57)return d
  const around=Math.hypot(z-.49,Math.max(0,y-7.18))-.17-clear
  const k=smooth(7.30,7.39,y)*smooth(.26,.46,z)*smooth(.92,.74,z)*smooth(7.72,7.58,y)
  return Math.max(d,around*k-.12*(1-k))
 }
}
STYLES.h_coily=(ctx,h)=>{const HD=head(ctx),S=HD.S,L0=cm(h.length_cm,3),L=Math.min(L0,.8+Math.max(0,L0-.8)*.45)/* very long hair bends under its own weight */*mix(.82,1,S),shape=h.shape||'round',clipped=h.line==='clipped',sharp=clipped||h.line==='sharp',sc=scalp(ctx,h,{sharp:h.line==='sharp',clipped,uneven:.060,nape:clamp(+h.nape_up_mm||0,-15,45)*.01}),shaped=SI.grown?.burnsOf?.(h,sc.at)||sc.at,burn=h.above?(x,y,z)=>Math.min(shaped(x,y,z),.8*h.above(x,y,z)-.065):shaped,line=L<.18&&!clipped&&!h.above?joined(burn,h):burn,reg=region(ctx,line),part=parting(ctx,h.part??(shape==='parted'?'left':'none')),coil=h.coil??1,thick=mix(.85,1.12,h.thick??.5),big=smooth(.25,1.2,L),U=HD.U,F=HD.F,X=HD.R,dirW=(x,y,z)=>[X[0]*x+U[0]*y+F[0]*z,X[1]*x+U[1]*y+F[1]*z,X[2]*x+U[2]*y+F[2]*z]
 // The comb or the scissors made an outline: an egg round the head (half axes a b c about centre y0), or a block.
 const E={round:[.74+L,.84+L*.98,.93+L*.95],picked_out:[.76+L*1.08,.86+L*1.02,.95+L],parted:[.74+L*.95,.84+L*.8,.93+L*.9],high:[.74+L*.52,.84+L*1.14,.93+L*.60],flat_top:[.74+L*.18,9,.93+L*.32],tapered:[.74+L*.75,.84+L,.93+L*.85],pressed_back:[.74+L*.3,.84+L*.5,.93+L]}[shape]||[.74+L,.84+L,.93+L],y0=.10+.06*L
 // The front springs up from the brow and the side curls
 // turn under the ear. Short coats retain their scalp outline.
 const round=shape==='round'?smooth(.28,.64,L):0
 // Once the crown is bare, the remaining curls lie back against
 // the ear instead of fanning out to the full width of the crown.
 const recede=smooth(1.75,3.20,sc.bald)*smooth(.14,.41,L)
 const grow=q=>{const e=Math.exp(-Math.max(0,q.d)/.26),front=smooth(.2,.8,q.z);let y=q.y*1.02-.02;let g=[q.x,y-e*mix(.42,.22,front)*big,q.z-(shape==='pressed_back'?.75*smooth(-.4,.6,q.z):0)];{const a=Math.sign(q.x)||1,ex=a*.985,ey=-.12,ez=.10,c=q.x*ex+q.y*ey+q.z*ez,k=.6*big*smooth(.62,.95,c)*Math.exp(-Math.max(0,q.d)/.22);g=[g[0]+(ex-q.x)*k*1.6,g[1]+(ey-q.y)*k*1.6,g[2]+(ez-q.z)*k*1.6]}if(round){
   const f=smooth(.26,.86,q.z)
   g[1]=mix(g[1],q.y-.10-.41*e+.57*f,round)
   g[2]-=round*f*.39
  }
  if(shape==='flat_top'){const t=smooth(.45,.78,q.y);g=[mix(g[0],g[0]*.18,t),mix(g[1],1,t),mix(g[2],g[2]*.22,t)]}if(shape==='high'){const t=smooth(.30,.85,q.y);g=[g[0]*mix(1,.62,t),g[1]+.35*t,g[2]*mix(1,.72,t)]}return unit(dirW(...unit(g)))}
 const fade=clamp(+h.temple_fade_mm||0,0,38)*.01
 const front=z=>h.above?1:line===burn?smooth(.15,.62,z):smooth(.52,.87,z)
 const feather=(q,d)=>{
  let cover=h.edgeGrowth?h.edgeGrowth(q.rest):1
  if(round&&!sharp){
   const [x,y,z]=q.rest,bay=ctx.noise(11*x+2,9*z-7*y)-.5
   const brow=round*smooth(.37,.84,z)*smooth(7.21,7.60,y)
   cover*=1-.96*brow*smooth(.25,.023,d+.07*bay)
  }
  if(!fade)return cover
  const side=smooth(.42,.66,Math.abs(q.rest[0]))*front(q.rest[2])
  return cover*mix(1,.04+.96*smooth(-.01,fade,d),side)
 }
 const lump=(q,k)=>(ctx.noise3(q.x*2.3+5,q.y*2.3+9,q.z*2.3)-.5)*.24+(ctx.noise3(q.x*6+1,q.y*6,q.z*6+4)-.5)*.20*k+(ctx.noise3(q.x*13+1,q.y*13,q.z*13+4)-.5)*.16,lenOf=(q)=>{let l;if(shape==='pressed_back')l=mix((clipped?.03:.06)+.10*L,L*(clipped?.75:.95),smooth(.38,-.62,q.z)*smooth(-.75,-.1,q.y)+.0);else if(L<.35&&shape!=='flat_top')l=L*(shape==='tapered'?mix(.25,1,smooth(-.1,.6,q.y)):shape==='high'?mix(.4,1.15,smooth(.1,.8,q.y)):1);else{
   // along the growth to the outline
   const g=unit([dot(q.g0,X),dot(q.g0,U),dot(q.g0,F)]),a=E[0],b=E[1],c=E[2],px=q.x*q.r0,py=q.y*q.r0-y0*S/S,pz=q.z*q.r0+.02;let t;if(shape==='flat_top'){const pw=3.2,f=t=>Math.pow(Math.abs((px+g[0]*t)/a),pw)+Math.pow(Math.abs((pz+g[2]*t)/c),pw);let lo=0,hi=L*1.4+.1;if(f(hi)<1)t=hi;else{for(let k=0;k<18;k++){const m=(lo+hi)/2;if(f(m)>1)hi=m;else lo=m}t=lo}const top=(.93+L-y0+.04*(q.z)-py)/Math.max(.05,g[1]);t=Math.min(t,top);t=Math.max(t,.04);t*=mix(.10,1,smooth(-.05,.50,q.y+.12*Math.abs(q.z)))}
   else{const A=(g[0]/a)**2+(g[1]/b)**2+(g[2]/c)**2,B=px*g[0]/a/a+py*g[1]/b/b+pz*g[2]/c/c,C=(px/a)**2+(py/b)**2+(pz/c)**2-1;t=(-B+Math.sqrt(Math.max(0,B*B-A*C)))/A}l=clamp(t,L*.10,L*1.6);if(shape==='tapered')l*=mix(.10,1,smooth(-.15,.70,q.y))}
  if(recede)l=mix(l,Math.min(l,.062+.075*smooth(.0,-.82,q.z)),recede)
  if(round){
   const under=smooth(.41,-.24,q.y)
   const fringe=smooth(.39,.89,q.z)*smooth(.45,.04,q.d)
   l*=1-round*(.29*under+.19+.07*smooth(.33,.86,q.z)+.21*fringe)
  }
  if(part){const e=Math.abs(part.side(q.x,q.z)),k=part.zone(q.y,q.z);l*=mix(1,mix(.05,1,smooth(.012,.10+L*.28,e)),k)}
  // Match the soft undergrowth to the cut of the coils growing through it.
  if(h.clipAbove)l*=mix(1,.14+.86*smooth(.02,.48,h.above?h.above(...q.rest):q.rest[1]-7.52),h.clipAbove)
  /* clipped closer and closer down the sides and the back */if(clipped)l*=mix(.22,1,smooth(-.05,.62,q.y));return l*feather(q,q.d)*S*thick*(1+lump(q,big)*(shape==='flat_top'||sharp?.35:1))}
 const pk=shape==='picked_out',body=mass(ctx,h,{name:'coily',reg,soft:sharp?0:round,width:round?.0021-.00055*round:undefined,rho:round>.5&&coil>.75?.018:undefined,inset:fade||h.edgeGrowth?q=>.068*(1-feather(q,q.d)):null,ramp:sharp||shape==='flat_top'?0:.26,len:q=>{q.g0=grow(q);return lenOf(q)},grow:q=>q.g0,coil,fine:shape==='flat_top'?.016:.013+L*.05,clump:shape==='flat_top'?.25:pk?.0:mix(.85,.45,big)*(coil<.8?1:.9)*smooth(-.05,.25,L),loose:pk?.9:.62,fluff:(pk?.13:.055)*mix(.5,1,big)*(shape==='flat_top'?.5:1),stray:pk?.12:.05,cover:pk?1.9:2.2,weight:part||fade||h.edgeGrowth?(q,d)=>part&&Math.abs(part.side(q.x,q.z))<.014&&part.zone(q.y,q.z)>.4?0:feather(q,d):null,
  axis:shape==='pressed_back'?(q,G,N,r)=>{const b=add(mul(F,-1),U,.15*q.z),t=unit(sub(b,mul(N,dot(b,N)))),k=smooth(-.35,.35,q.z);return add(mix(1,0,k)?mul(G,1-k):[0,0,0],add(mul(t,1),[normal(r),normal(r),normal(r)],.28),k)}:null})
 const lip=sharp?0:h.edgeGrowth?.08:round*.15
 const shade=fade?(x,y,z)=>line(x,y,z)-fade*.40*smooth(.42,.66,Math.abs(x))*front(z)-
   lip*smooth(.54,.91,z)*smooth(7.24,7.64,y):
   lip?$('spot.coily soft brow',{line,lip},(x,y,z)=>line(x,y,z)-lip*smooth(.54,.91,z)*smooth(7.24,7.64,y)):line
 shadeSkin(ctx,h,shade,mix(.62,.80,smooth(.02,.3,L)),sharp?.03:.075);const out=body.strands;if(!sharp||fade)out.push(edges(ctx,h,line,{coil,L:sharp?.048:mix(.05,.14,smooth(.05,.6,L)),out:sharp?.022:.085,into:fade||.10,count:sharp?2400:h.edgeGrowth?7100:mix(3600,2500,smooth(0,14,ctx.age>60?14:0))}));return{atTemples:line!==burn,meshes:body.meshes,strands:out.filter(Boolean)}}

/* ---------- 9. Cornrows ---------- */
/* Beads of clay, glass, shell or metal on the ends or along a plait. at: point, T: along, d dm. */
const BEADS=['#8c2f24','#e4dcc8','#2f4a63','#c08a35','#1f1b18']
const bead=(at,T,r0,l,mat,sides=10)=>{const A=unit(cross(T,Math.abs(T[1])<.9?[0,1,0]:[1,0,0])),B=cross(T,A),rows=[];for(let i=0;i<=6;i++){const a=i/6*PI,q=r0*(.42+.58*Math.pow(Math.sin(a),.55)),c=add(at,T,-Math.cos(a)*l*.5);rows.push([...Array(sides).keys()].map(j=>{const b=j/sides*TAU;return add(add(c,A,Math.cos(b)*q),B,Math.sin(b)*q)}))}return SI.grid(rows,{closed:true,mat})}
const beadMats=(ctx,h)=>{const own=h.beadCol||h.metal?.col,c=own?[].concat(own):null,k=Math.floor(ctx.rnd('beadset')()*3);const set=c||[[BEADS[0],BEADS[1]],[BEADS[1],BEADS[2],BEADS[3]],[BEADS[3],BEADS[0]]][k];return set.map(q=>({kind:'glass'===h.metal?.name?'horn':'horn',col:linear(q),shine:.55,rough:.30,id:31}))}
/* A cowrie: an egg of pale shell with a dark slit on the flat side. */
const cowrie=(at,out,up,s)=>{const N=unit(out),U=unit(sub(up,mul(N,dot(up,N)))),X=cross(U,N),rows=[],mat={kind:'horn',col:linear('#e6dcc6'),shine:.6,rough:.28,id:31};for(let i=0;i<=8;i++){const a=i/8*PI,y=-Math.cos(a)*s*.62,q=Math.sin(a);rows.push([...Array(14).keys()].map(j=>{const b=j/14*TAU,front=Math.max(0,Math.sin(b)),slit=front>.96?.25:1;return add(add(add(at,U,y),X,Math.cos(b)*q*s*.42),N,Math.sin(b)*q*s*.26*slit)}))}const c=rows.flatMap(()=>[...Array(15).keys()].flatMap(j=>{const f=Math.sin((j%14)/14*TAU)>.96;return f?[.22,.14,.09]:[1,1,1]}));return{...SI.grid(rows,{closed:true,mat}),c:new Float32Array(c)}}
/* A small coin or metal disc with a raised rim. */
const coin=(at,out,R,mat)=>{const N=unit(out),A=unit(cross([0,1,0],N)),B=cross(N,A);return SI.grid([[1.0,-.05],[1.0,.13],[.86,.15],[.78,.08],[.30,.11],[.02,.12]].map(([q,z])=>[...Array(14).keys()].map(j=>{const a=j/14*TAU;return add(add(add(at,A,Math.cos(a)*q*R),B,Math.sin(a)*q*R),N,z*R)})),{closed:true,mat})}
/* What hangs on a list of finished plaits. mode ends|along|coins|cowries */
const deck=(ctx,h,paths,mode,wOf)=>{if(!mode||mode==='none')return[];const S=head(ctx).S,r=ctx.rnd('deck'),mats=beadMats(ctx,h),out=[],metal=ctx.fabric?ctx.fabric('metal',{col:h.metal?.col||'#b9b2a4',id:31}):{kind:'metal',col:[.5,.48,.43],shine:.8,rough:.35,id:31};paths.forEach((P,i)=>{const n=P.length,w=wOf(i),e=P[n-1],T=unit(sub(e,P[n-2]));const look=unit([e[0]-head(ctx).c[0],0,e[2]-head(ctx).c[2]]);if(mode==='ends'||mode===true){const k=2+Math.floor(r()*2.4),d=Math.max(.052,w*1.12);for(let j=0;j<k;j++)out.push(bead(add(e,T,-d*(j+.4)*.92),T,d*.60,d*.86,mats[(j+i)%mats.length]))}
  else if(mode==='along'){const L=lengthOf(P),Q=SI.resample(P,40),step=Math.max(3,Math.round(40*.34/Math.max(.4,L)));for(let j=39;j>6;j-=step){const T=unit(sub(Q[j],Q[j-1])),d=Math.max(.05,w*1.1);out.push(bead(Q[j],T,d*.60,d*.9,mats[(j+i)%mats.length]))}}
  else if(mode==='coins'){const d=Math.max(.085,w*.95)*S,o=add(mul(look,.8),ctx.fig.chest.front,.6);for(let j=0;j<2;j++){const q=Math.max(1,n-1-j*3);out.push(coin(add(P[q],unit(o),w*.45+.006),o,d*(j?.42:.55),metal))}}
  else if(mode==='cowries'){const o=add(mul(look,.8),ctx.fig.chest.front,.6),q=n-1;out.push(cowrie(add(P[q],unit(o),w*.40),o,mul(T,-1),Math.max(.15,w*1.3)*S))}});return out}
/* Rows by the way they run. Each: dirs from beginning to end on the head, i its place from the middle outwards. */
const layRows=(ctx,way,n,D)=>{const out=[],run=(f,phi,m=90,lo=.012)=>{const p=[];for(let i=0;i<=m;i++)p.push(f(phi,i/m));let a=-1,b=-1,best=[0,-1];for(let i=0;i<=m+1;i++){const ok=i<=m&&D(...p[i])>lo;if(ok&&a<0)a=i;if(!ok&&a>=0){if(i-1-a>best[1]-best[0])best=[a,i-1];a=-1}}return best[1]-best[0]>4?p.slice(best[0],best[1]+1):null}
 const spread=(k,max,mid=0)=>[...Array(k).keys()].map(i=>mid+(i-(k-1)/2)*(2*max/k))
 if(way==='back'||way==='forward_and_back'){const f=family([0,-.42,.91],[0,-.66,-.75]),both=way!=='back';for(const phi of spread(n,82*DEG)){let q=run(f,phi);if(!q)continue;if(both){const cut=q.findIndex(d=>d[2]<.20+.04*Math.sin(phi*3));if(cut<0)continue;q=q.slice(cut)}if(q.length>4)out.push({dirs:q,phi})}
  if(both){const g=family([-.95,-.42,.12],[.95,-.42,.12],[0,.4,.9]),k=Math.max(2,Math.round(n*.38));for(let i=0;i<k;i++){const phi=mix(-.10,1.08,(i+.5)/k)*1;const q=run((p,t)=>g(p,t),-phi+.25,120);if(!q)continue;const mid=q.reduce((b,d,j)=>Math.abs(d[0])<Math.abs(q[b][0])?j:b,0);for(const[s,part]of[[-1,q.slice(0,mid).reverse()],[1,q.slice(mid+1)]]){const w=part.filter(d=>d[2]>.24);if(w.length>4)out.push({dirs:w,phi:s,front:true,side:s})}}}}
 else if(way==='up'){const K=unit([0,.90,-.44]),m=Math.round(n*1.7);const X=[1,0,0],Y=cross(K,X);for(let i=0;i<m;i++){const a=(i+.5)/m*TAU,e=add(mul(Y,-Math.cos(a)),X,Math.sin(a)),q=[];for(let j=0;j<=70;j++){const b=mix(2.35,.20,j/70);q.push(add(mul(K,Math.cos(b)),e,Math.sin(b)))}let s=q.length;for(let j=q.length-1;j>=0&&D(...q[j])>.012;j--)s=j;const w=q.slice(s);if(w.length>5)out.push({dirs:w,phi:a})}}
 else if(way==='side'){const f=family([-.88,-.30,.36],[.90,-.55,-.10],[0,.95,.1]);for(const phi of spread(n,78*DEG,-8*DEG)){const q=run(f,phi);if(q)out.push({dirs:q,phi})}}
 else{/* rings round a point at the back of the crown, whose outermost follows the hairline */const K=unit([0,.80,-.60]),X=[1,0,0],Y=cross(K,X),lim=a=>{const e=add(mul(Y,-Math.cos(a)),X,Math.sin(a));let b=.4;for(;b<2.2;b+=.03)if(D(...add(mul(K,Math.cos(b)),e,Math.sin(b)))<.05)break;return b},LM=[...Array(73).keys()].map(i=>lim(i/72*TAU));for(let t=0;t<6;t++){const o=LM.slice();for(let i=0;i<73;i++)LM[i]=(o[(i+71)%72]+2*o[i%72]+o[(i+1)%72])/4}const ed=a=>{const u=((a/TAU)%1+1)%1*72,i=u|0;return mix(LM[i],LM[i+1],u-i)},m=Math.max(2,Math.round(n/2.2)),pt=(a,k)=>{const b=ed(a)*k,e=add(mul(Y,-Math.cos(a)),X,Math.sin(a));return add(mul(K,Math.cos(b)),e,Math.sin(b))}
  if(way==='spiral'){const q=[];const N=m*90;for(let i=0;i<=N;i++){const t=i/N;q.push(pt(PI+t*m*TAU,mix(.965,.07,t)))}/* neighbours of one long row are rows of their own for the parting */for(let i=0;i<m;i++){let run1=[],k=0;const push=()=>{if(run1.length>9)out.push({dirs:run1,phi:i,part:k++?undefined:i,ring:k>1,of:m});run1=[]};for(const d of q.slice(i*90,(i+1)*90+1)){if(D(...d)>.02&&!(d[1]<-.12&&Math.abs(d[0])>.62))run1.push(d);else push()}push()}}
  else for(let i=0;i<m;i++){const k=mix(.95,.10,i/m),q=[];for(let j=0;j<=100;j++)q.push(pt(PI+j/100*TAU,k));let run1=[];const push=()=>{if(run1.length>9)out.push({dirs:run1,phi:i,ring:true,big:i===0});run1=[]};for(const d of q){if(D(...d)>.02&&!(d[1]<-.12&&Math.abs(d[0])>.62))run1.push(d);else push()}push()}}
 return out}
STYLES.h_cornrows=(ctx,h)=>{
 // A row needs a path from the temple to the nape. An age
 // estimate alone must not cut the scalp into separate islands.
 // Keep explicit bald areas and the sitter's receding temples.
 const scalpHair=h.bald==null?{...h,bald:0}:h
 const HD=head(ctx),S=HD.S,sc=scalp(ctx,scalpHair,{wobble:.6}),reg=region(ctx,sc.at),D=edgeMap(ctx,reg),n=clamp(Math.round(h.rows??9),4,24),way=h.way||'back',ends=h.ends||(way==='up'?'topknot':'nape'),EL=cm(h.ends_cm,10)*S,rows=layRows(ctx,way,n,D),list=[],ropes=[],r=ctx.rnd('cornrows'),many=ends==='hanging'?Math.round(clamp(+(h.ends_n??(ctx.covers.length?24:0)),0,48)):0
 // How wide each row may be: its distance to the next one.
 const gapAt=(q,j)=>{let b=9;for(const o of rows){if(o===q)continue;const s=o.dirs;for(let i=0;i<s.length;i+=3){const e=Math.hypot(s[i][0]-q.dirs[j][0],s[i][1]-q.dirs[j][1],s[i][2]-q.dirs[j][2]);if(e<b)b=e}}return Math.min(b,.62)}
 const K0=way==='up'?[0,.90,-.44]:[0,.22,-.97],gather=ends==='bun'||ends==='topknot'
 for(const q of rows){const m=q.dirs.length,g=[];for(let j=0;j<m;j+=4)g.push(gapAt(q,j));q.step=.03;const wAt=t=>{const x=t*(g.length-1),i=Math.min(g.length-2,x|0);return g.length<2?g[0]:mix(g[Math.max(0,i)],g[i+1],x-i)},W=t=>{let w=clamp(wAt(t)*(h.close??(way==='side'?.36:.50))*(q.big?1.3:1),.035,h.row||(q.big?.22:.090))*S;if(way==='side'&&h.row==null)w*=.70+.44*ctx.noise(12*q.phi,25*t+4)
   if(!q.ring&&q.part===undefined)w*=mix(.34,1,smooth(0,.13,t));if(q.part===0)w*=mix(.4,1,smooth(0,.05,t));return w};q.w=W;const hide=q.front&&ends!=='hanging'
  const P=q.dirs.map((d,j)=>{const w=W(j/(m-1));return onSkin(ctx,d,w*(way==='side'?.135:.22)+.004)}).filter((p,j)=>!(ctx.covers.length&&ctx.covered(p)>.05));if(P.length<4)continue;const w1=W(1);list.push({pts:P,w:t=>W(t)*(ends==='nape'&&!q.ring&&q.part===undefined?mix(1,.5,smooth(.86,1,t)):1),kind:'plait',rhythm:way==='side'?2.24+.74*ctx.noise(12*q.phi,9):1.55,out:(t,p)=>unit(sub(p,HD.c)),tail:ends==='nape'&&!q.ring?.05*S:0})
  if((ends==='hanging'&&!many||q.front)&&!q.ring&&(q.part===undefined||q.part===q.of-1)&&EL>.1){const p1=P[P.length-1],p0=P[P.length-3]||P[0],d=unit(sub(p1,p0)),L=(q.front?Math.min(EL,.9*S):EL)*(.86+.24*r()),mid=[p0,p1,add(p1,d,.06*S),add(p1,unit(add(d,[0,-1,0],1)),.16*S)];ropes.push({pts:mid,L:L+.06,r:Math.max(.03,w1*.5),pin:2,side:q.side,w:Math.max(.055*S,w1)})}}
 /* many thin ends (Chokwe, Lunda): plaits of six millimetres that come from under the rows, or from under the cap, all round from ear to ear, in two storeys */
 for(let i=0;i<many;i++){const up=i%2,a=mix(76,284,(i+.5+(r()-.5)*.5)/many)*DEG,back=smooth(-.1,-.8,Math.cos(a)),y0=(up?.36:.12)*mix(1,.75,back),pts=[];for(let y=y0;y>-.62;y-=.09){const q=Math.sqrt(1-y*y),d=[Math.sin(a)*q,y,Math.cos(a)*q];if(D(...d)<.012&&pts.length>1)break;pts.push(onSkin(ctx,d,(up?.055:.03)*S))}if(pts.length<2)continue;ropes.push({pts,L:lengthOf(pts)+EL*(.55+.55*r()),r:.040*S,pin:2,w:.058*S*(.9+.3*r()),many:true})}
 const meshes=[],strands=[drawnIn(ctx,h,reg,rows,{gapW:(way==='side'?.022:mix(.015,.009,smooth(6,18,n)))*(h.close?.55:1)*S,lift:way==='side'?.012:.025,wide:way==='side'?.00068:.0012,count:21500})]
 if(ropes.length){const H=hang(ctx,ropes,many?{steps:30}:{});H.forEach((P,i)=>{const w=ropes[i].w;if(ctx.covers.length){
   // A wrap's clearance field extends below its hem. Keep the
   // path up to the scalp so the hair actually enters the cloth.
   const start=P.findIndex(p=>ctx.covered(p)<.03)
   if(start<0||start+1>=P.length)return
   P=P.slice(Math.max(0,start-6))
   if(ropes[i].many){
    const from=P[0],root=add(add(from,HD.U,.32*S),sub(HD.c,from),.38)
    // Round the hem behind the ear, keeping the roots inside.
    for(let k=0;k<P.length;k++){
     const v=sub(P[k],HD.c),y=dot(v,HD.U)/S
     const ear=smooth(-.98,-.46,y)*smooth(-.36,.1,dot(v,HD.F)/S)
     P[k]=add(lerp(P[k],HD.c,.48*smooth(-.72,-.27,y)),HD.F,-.22*S*ear)
    }
    P.unshift(root,lerp(root,P[0],.55))
   }
  }list.push({pts:P,w:t=>w*mix(1,.62,t),kind:'plait',out:(t,p)=>unit([p[0]-HD.c[0],.0,p[2]-HD.c[2]]),tail:h.beads?0:.09*S})});if(h.beads)meshes.push(...deck(ctx,h,H,h.beads===true?'ends':h.beads,i=>ropes[i].w*.7))}
 if(gather)list.push(...knot(ctx,h,K0,Math.max(.22,Math.min(.42,.16+.012*n+EL*.10))*S,way==='up'?.30:.16));const c=cords(ctx,h,list,{name:'rows',max:26000,wild:.63});meshes.push(...c.meshes);strands.push(...c.strands,edges(ctx,h,sc.at,h.close?{count:800,L:.055,coil:h.coil??1}:{count:1500,L:.09,coil:h.coil??1}));shadeSkin(ctx,h,sc.at,.25,.05);return{meshes,strands:strands.filter(Boolean)}}
/* Plaits wound into a knot. K where on the head, R how broad, tall how far it stands. */
const knot=(ctx,h,K,R,tall,{kind='plait',turns=2.3,name='knot',rope=.52,dome=false}={})=>{const HD=head(ctx);K=unit(K);const c=onSkin(ctx,K,.02),N=HD.dir(...K),A=unit(cross(Math.abs(N[1])>.9?HD.F:HD.U,N)),B=cross(N,A),pts=[],m=Math.round(turns*20);if(ctx.covers.length&&ctx.covered(add(c,N,tall*.6))>-.02)return[];const w=R*rope;for(let i=0;i<=m;i++){const t=i/m,a=t*turns*TAU,q=R*(dome?.74*Math.sqrt(Math.max(.012,1-t*t*.99)):mix(.70,.16,Math.pow(t,1.1)));pts.push(add(add(add(c,A,Math.cos(a)*q),B,Math.sin(a)*q),N,w*.36+(tall-w*.2)*Math.pow(t,.9)))}return[{pts,w:t=>w*mix(1,dome?.8:.72,t)*smooth(-.03,.08,t),kind,flat:dome?1:undefined,out:(t,p)=>unit(add(unit(sub(p,c)),N,.6)),rhythm:1.3}]}

/* ---------- 10. Many plaits, twists, locs, tresses ---------- */
STYLES.h_braids_many=(ctx,h)=>{const HD=head(ctx),S=HD.S,sc=scalp(ctx,h,{wobble:.7}),reg=region(ctx,sc.at),D=edgeMap(ctx,reg),kind=h.kind||'plaits',n=clamp(Math.round(h.n??40),8,90),L=Math.min(cm(h.length_cm,24),n>60?5.4:9)*S,where=h.part||'centre',part=where==='crown'||where==='none'?null:parting(ctx,where,{end:-.6}),gather=h.gather||'loose',fr=cm(h.fringe_cm,0)*S,r=ctx.rnd('braids'),tress=kind==='tresses',coil=h.coil??1
 // Roots in rows like bricks: rings round the crown, each shifted against the last.
 const K=unit([0,.93,-.36]),X=[1,0,0],Y=cross(K,X),roots=[],area=4.9/n,ring=Math.sqrt(area)*.92;let m=0;for(let b=ring*(where==='crown'?.55:.5);b<2.1;b+=ring){const k=Math.max(1,Math.round(TAU*Math.sin(b)/ring*.98)),o=(m++%2)*.5;for(let i=0;i<k;i++){const a=(i+o)/k*TAU+.02,e=add(mul(Y,-Math.cos(a)),X,Math.sin(a)),d=unit(add(mul(K,Math.cos(b)),e,Math.sin(b)));if(D(...d)<(kind==='locs'||kind==='twists'?.005:mix(.035,.09,smooth(40,10,n)))||h.smooth&&(d[1]>.30||d[2]>.05))continue;if(part&&Math.abs(part.side(d[0],d[2]))<ring*.18&&part.zone(d[1],d[2])>.3)d[0]+=ring*.3*(d[0]>part.line(d[2])?1:-1);roots.push({d,b,a})}}
 // The first pair straddles the part near the front, even
 // when the next ring of roots would land outside the hairline.
 if(!ctx.covers.length&&fr<.1&&!h.smooth&&(kind==='locs'||kind==='twists')){
  for(const s of [-1,1]){
   const mid=part?.line(.77)||0,x=mid+s*ring*.27
   const first=roots.filter(q=>(q.d[0]-mid)*s>0&&q.d[2]>.37).sort((a,b)=>
    (Math.abs(a.d[0]-x)-a.d[2])-(Math.abs(b.d[0]-x)-b.d[2]))[0]
   if(!first)continue
   const radial=Math.sqrt(1-x*x)
   for(let a=.12;a<1.17;a+=.02){
    const d=[x,radial*Math.sin(a),radial*Math.cos(a)]
    if(D(...d)>.062){
     first.d=d
     break
    }
   }
  }
 }
 // Give each hanging section a diameter of its own. Use that
 // radius for contact as well as for the finished lock.
 const loose=!tress&&(kind==='locs'||kind==='plaits'),variation=ctx.rnd('lock fall')
 const share=Math.min(1.4,Math.sqrt(40/Math.max(8,roots.length))),W0=h.plait_cm?clamp(h.plait_cm*.1,.04,.3)*S/* thin as a pencil, however few there are */:(kind==='locs'?.089:tress?.112:kind==='twists'?.128:.083)*S*(loose?clamp(share,.84,1.10):share)*mix(.85,1.15,h.thick??.5),ropes=[],fringe=[]
 if(fr>.1){for(let i=roots.length-1;i>=0;i--){const d=roots[i].d;if(d[2]>.45&&d[1]>.42&&Math.abs(d[0])<.62&&D(...d)<ring*.55)roots.splice(i,1)}const st=clamp(W0/S*1.02,.05,.16);for(let x=-.54;x<=.54;x+=st)for(const deep of[.05,.05+st*1.3,.05+st*2.6]){let y=.95,d=null;for(;y>.2;y-=.02){const z=Math.sqrt(Math.max(0,1-x*x-y*y));if(D(x,y,z)<deep){d=[x,y,z];break}}if(d)roots.push({d:unit([d[0]+(deep>.06&&deep<.06+st*2?st*.5:0),d[1],d[2]]),b:.9,a:x,isF:true})}}
 for(const q of roots){const d=q.d,side=part?(part.side(d[0],d[2])>=0?1:-1):d[0]>=0?1:-1,front=d[2]>.45&&d[1]>.42&&Math.abs(d[0])<.62,isF=!!q.isF,le=(isF?fr+Math.max(0,D(...d))*1.05*S:L*(tress?.96+.06*r():loose?.77+.37*r():.86+.22*r()))+(tress?-(.55-Math.max(0,d[1]))*.55*S*Math.min(1,L/2.4):0);if(le<.18*S)continue;
  // First over the head: down from the crown and off the parting, then free.
  const T=unit(gather==='topknot'?[0,.88,-.47]:gather==='half_up'?[0,.55,-.84]:[0,-.05,-1]);const tied=gather==='tied_back'||gather==='topknot'||(gather==='half_up'&&d[1]>.32&&!isF);  const width=W0*(loose&&!h.plait_cm?.78+.40*variation():1)
  let[x,y,z]=d
  const lift=width*(loose||kind==='twists'?.19:.62),pts=[onSkin(ctx,d,0),onSkin(ctx,d,lift)]
  let go=lift;let reached=false
  for(let i=0;i<60&&(go<le||tied);i++){let vx,vy,vz;if(tied){vx=T[0]-x*.999;vy=T[1]-y;vz=T[2]-z;if(x*T[0]+y*T[1]+z*T[2]>.965){reached=true;break}}else if(isF){vx=(d[0])*.6;vy=-1;vz=.2}else{const f=1.5*Math.exp(-Math.abs(x)/.35)*smooth(-.7,.3,z);vx=side*f+x*.5;vy=-.75-.3*(1-y);vz=-(gather==='over_shoulders'?.05:.42)*smooth(-.2,.7,z)-.55*smooth(.55,.75,z)}const e=vx*x+vy*y+vz*z;vx-=x*e;vy-=y*e;vz-=z*e;const l=Math.hypot(vx,vy,vz)||1,st=.085;x+=vx/l*st;y+=vy/l*st;z+=vz/l*st;const q1=Math.hypot(x,y,z);x/=q1;y/=q1;z/=q1;if(!tied&&y<-.05)break;const rr=HD.over(x,y,z)+width*((loose||kind==='twists'?.39:.62)+.9*smooth(1.9,.3,q.b))
   if(i===0&&(loose||kind==='twists')){
    q.sweep=[x,y,z]
    pts[1]=onSkin(ctx,q.sweep,lift)
   }
   pts.push(HD.world(x,y,z,rr));go+=st*S}
  ropes.push({pts,L:gather==='topknot'&&reached?go:Math.max(le,tied&&reached?go+.55*S:0),r:width*.47,pin:tied?Math.max(2,Math.round(go/Math.max(.095*S,le/30))-1):2,side,free:isF||tied,q,tied,w:width*(isF?.8:1),isF})}
 const hat=ctx.covers.length>0,keep=ropes.filter(q=>!(hat&&ctx.covered(q.pts[0])>.02&&q.L<.5));const over=gather==='over_shoulders',Cc=ctx.fig.chest,H=hang(ctx,keep,{steps:keep.length>60?22:tress?32:36,stiff:tress?.4:kind==='locs'?.34:.24,pull:over?(x,i,q,k)=>{if(k>6&&!q.free){const y=(x[i*3+1]-HD.c[1])/S;if(y<-.6&&y>-1.8)for(let e=0;e<3;e++)x[i*3+e]+=Cc.front[e]*.010}}:null})
 const Rt=ctx.fig.chest.right,list=[],decked=[],dw=[];H.forEach((P,i)=>{const q=keep[i],o9=sub(P[P.length-1],HD.c);if(!q.tied&&!q.isF&&keep.length>14&&Math.abs(dot(o9,Rt))>1.30*S&&dot(o9,HD.U)>-2.3*S)return/* slipped off the shoulder */;const w=q.w
  // Front locks slide towards the ear as they clear the brow.
  // Leave a little of the bend below the last point of contact.
  if(loose&&!q.tied&&!q.isF){
   const phase=TAU*variation(),period=.86+.73*variation(),swing=.45+.65*variation()
   const forward=Cc.front,reverse=mul(forward,-1)
   const chest=dot(o9,forward)>0
   let ease=0
   for(let j=2;j<P.length;j++){
    const p=P[j],d=sub(p,HD.c),z=dot(d,HD.F)/S,y=dot(d,HD.U)/S,t=j/(P.length-1)
    const release=smooth(.14,-.94,y),bend=phase+t*q.L/period*TAU
    const tuck=smooth(.45,-.08,y)*smooth(-1.85,-.90,y)
    const side=release*(.044*Math.sin(bend)+.066*Math.sin(phase+t*4))*S*swing
    const back=Math.max(0,z-.49)*tuck*.95*S
    for(let k=0;k<3;k++)p[k]+=side*HD.R[k]-back*HD.F[k]
    // Front lengths should stay outside the shirt, even where
    // the local surface normal points along the shoulder.
    const fall=(HD.c[1]-p[1])/S
    if(chest&&fall>1.08){
     const depth=dot(sub(p,HD.c),forward)/S
     const hit=ctx.solid.hit(add(p,forward,(2.35-depth)*S),reverse,2.50*S)
     if(hit){
      // Give the section room to turn over the upper chest.
      // Limit the change in depth along a lock to avoid a kink.
      const support=.53*smooth(3.2,1.98,fall)
      const want=Math.max(dot(sub(hit.at,p),forward),support*S-depth*S)+.92*w+.12*S
      const offset=ease=clamp(want,Math.max(0,ease-.09*S),ease+.095*S)
      if(offset>0)for(let k=0;k<3;k++)p[k]+=forward[k]*offset*smooth(1.34,2.30,fall)
     }
    }
    const gap=ctx.solid.at(...p)
    if(gap<w*.53)P[j]=add(p,ctx.solid.out(...p),Math.min(w*.53-gap,.22*S))
   }
  }
  let Q=P
  if(hat){
   // Locks cannot swing away from the head until they clear the hem.
   // Keep the first free length close to the skin under the cloth.
   for(let j=1;j<P.length;j++){
    const p=P[j],d=sub(p,HD.c),y=dot(d,HD.U)/S
    if(y<-.78)continue
    const tuck=smooth(-.88,-.08,y)*smooth(.12,.58,dot(d,HD.F)/S)
    if(tuck)P[j]=add(p,HD.F,-.22*S*tuck)
    const gap=ctx.bare.at(...P[j])
    const seat=smooth(-.78,-.04,y)*Math.max(0,gap-.42*w)
    if(seat)P[j]=add(P[j],ctx.bare.out(...P[j]),-seat)
   }
   const start=P.findIndex(p=>ctx.covered(p)<.03)
   if(start<0||start+2>=P.length)return
   Q=P.slice(Math.max(0,start-2))
  }const long=lengthOf(Q);const end=h.beads&&h.beads!=='none';list.push({pts:Q,w:kind==='locs'?t=>w*mix(.23,1,smooth(0,.39*S,t*long))*mix(1,.56,smooth(.91,1,t)):t=>w*mix(.72,1,smooth(0,.12,t))*mix(1,tress?.86:.62,smooth(.3,1,t)),kind:kind==='locs'?'loc':kind==='twists'?'twist':kind==='tresses'?(i%7===3?'twist':'plait'):'plait',rhythm:tress?1.35:kind==='plaits'?2.05+1.76*variation():undefined,out:(t,p)=>unit([p[0]-HD.c[0],.02,p[2]-HD.c[2]+.05]),tail:end||kind==='locs'?0:tress?.03*S:.09*S});if(!q.isF){decked.push(Q);dw.push(w*.72)}})
 const meshes=deck(ctx,h,decked,h.beads,i=>dw[i]),strands=[]
 // Where they are gathered: bound with a cord, or coiled up into a knot on the crown.
 if(gather==='tied_back'||gather==='topknot'||gather==='half_up'){const T=unit(gather==='topknot'?[0,.88,-.47]:gather==='half_up'?[0,.55,-.84]:[0,-.05,-1]),k=keep.filter(q=>q.tied).length,R0=clamp(W0*.42*Math.sqrt(k),.14*S,.42*S),band=ctx.fabric(h.trim?.name||'wool',{col:h.trim?.col||'#6e2a22',id:31});
  if(gather==='topknot'){const R1=clamp(.24*Math.sqrt(1+L/S*.55),.26,.50)*S;list.push(...knot(ctx,h,T,R1,R1*1.15,{kind:kind==='locs'?'loc':kind==='plaits'||tress?'plait':'twist',rope:.46,turns:3.1,dome:true,name:'top'}))}
  else{const at=onSkin(ctx,T,W0*2.2);if(!hat||ctx.covered(at)<-.02)meshes.push(tieRound(ctx,at,HD.dir(...T),R0,.12*S,band))}}
 // Gather the leading strip with the first row. Include short
 // hairs directed up and back between the first visible sections.
 if(!hat&&SI.stubble&&(kind==='twists'||kind==='locs')){
  const fine=SI.stubble(ctx,{name:'front of rows',even:true,kids:1,count:16500,
   region:([x,y,z])=>{
    if(z<=.62||y<=7.43)return 0
    const d=sc.at(x,y,z)
    return smooth(.62,1.02,z)*smooth(7.43,7.77,y)*smooth(-.06,.046,d)*smooth(.32,.08,d)
   },
   len:([x,y,z])=>S*(.045+.042*ctx.noise(x*12,y*17+z)),flow:([x])=>[.73*x,.75,-.79],
   stand:.19,coil:.19,width:.00054,tint:SI.mane.tintOf(h)})
  if(fine){fine.mat.hair.vellus=true;strands.push(fine)}
 }
 // Draw finer hairs flat along the scalp into each plait.
 // Leave a narrow seam between adjacent sections.
 /* Under a wrap or a hat the plaits go back out of sight: what shows at the temples is combed after them, not a few squares that lost their plait. */const back=hat&&gather==='tied_back'?d=>unit(add(d,unit(sub([0,-.05,-1],mul(d,dot(d,[0,-.05,-1])))),.34)):null,cells=roots.map(q=>({dirs:[q.d,q.d,q.d],step:1,lift:back?.35:loose?.23:.34,to:back?.(q.d)||q.sweep}));strands.push(drawnIn(ctx,h,reg,cells,{gapW:back?1e-4:where==='none'&&coil<.3?0/* straight hair rolled into strands (Mojave men): nobody parted the scalp */:mix(.024,.012,smooth(12,60,n))*S*(kind==='locs'||kind==='twists'?.28:1)*(h.smooth?0:1),mid:h.smooth?.016:0/* {smooth}: combed flat from a middle parting to behind the ears, and plaited only there */,count:back?30000:26500,wide:.00116,lift:.05,name:'cells',ahead:0,far:1}))
 const c=cords(ctx,h,list,{name:'braids',max:tress?16000:28500,frizz:tress?.12:undefined,...(kind==='locs'?{kids:3,cover:1.5,shine:.03,wild:2.1}:{})});meshes.push(...c.meshes);strands.push(...c.strands,edges(ctx,h,sc.at,{count:1300,L:.09,coil,combed:.9}));shadeSkin(ctx,h,sc.at,kind==='locs'?.8:tress?.75:.5,.05)
 return{meshes,strands:strands.filter(Boolean)}}

/* ---------- 11. Threaded and sculpted hair ----------
   Hair is parted into squares, each square is wound from the root with dark thread until it is a firm cord, and the cords stand, bend over or meet (irun kiko and its neighbours). A crest is cut and combed
   like a hedge out of the hair itself; buns are twisted knots, one on each square; a disc is a plait wound flat before the ear. n counts what is seen: the wearer has a few more behind. */
STYLES.h_threaded=(ctx,h)=>{const HD=head(ctx),S=HD.S,form=h.form||'crest',H=cm(h.height_cm,form==='buns'?4:form==='side_discs'?5.2:8)*S,sc=scalp(ctx,h,{wobble:.6}),reg=region(ctx,sc.at),D=edgeMap(ctx,reg),coil=h.coil??1,r=ctx.rnd('threaded'),meshes=[],strands=[],hat=ctx.covers.length>0,up=HD.dir(0,1,0),free=p=>!(hat&&ctx.covered(p)>-.03)
 const n=clamp(Math.round(h.n??({crest:1,buns:7,spikes:9,loops:5,side_discs:1,high_cone:9,basket:9})[form]??5),1,11),W=(ctx.camera?.at?1:1)
 if(form==='crest'){/* one to three ridges from the brow to the back of the head, the hair between them clipped */
  const k=clamp(n,1,4),xs=k===1?[0]:k===2?[-.34,.34]:k===3?[-.50,0,.50]:[-.60,-.20,.20,.60],half=(k===1?.20:k===2?.13:.10),line=(x,z)=>{let b=9;for(const c of xs)b=Math.min(b,Math.abs(x-c*mix(1,.72,smooth(.3,-.8,z))*(1-.12*smooth(.4,1,z))));return b};const side=.045*S
  const body=mass(ctx,h,{name:'crest',reg,coil,clump:.15,fine:.017,crisp:true,cover:2.6,fluff:.02,stray:.03,reach:.10,grow:q=>{const t=smooth(half*1.5,half*.7,line(q.x,q.z));const c0=xs.reduce((a,b)=>Math.abs(b-q.x)<Math.abs(a-q.x)?b:a,0),lean=clamp(1-(H/S)*.55,.25,.8);const g=unit(SI.lerp([q.x,q.y,q.z],[mix(c0,q.x,lean)*.55,Math.max(.25,q.y),q.z*.9],t));return HD.dir(...g)},len:q=>{const e=line(q.x,q.z),t=Math.sqrt(Math.max(0,1-Math.pow(e/(half*1.25),2.4))),arch=Math.sin(clamp((q.z+.95)/1.75)*PI),run=smooth(-.35,.2,q.y);return side*.8+t*(H-side)*mix(.22,1,Math.pow(Math.max(0,arch),.8))*mix(.1,1,run)}});meshes.push(...body.meshes);strands.push(...body.strands,edges(ctx,h,sc.at,{coil,L:.08,count:1600,combed:.9}));shadeSkin(ctx,h,sc.at,.72,.05)}
 else{const list=[],roots=[];const area=o=>{const K=unit([0,.93,-.36]),X=[1,0,0],Y=cross(K,X),ring=o;let m=0;for(let b=ring*.52;b<2;b+=ring){const c=Math.max(1,Math.round(TAU*Math.sin(b)/ring)),s=(m++%2)*.5;for(let i=0;i<c;i++){const a=(i+s)/c*TAU+.03,e=add(mul(Y,-Math.cos(a)),X,Math.sin(a)),d=unit(add(mul(K,Math.cos(b)),e,Math.sin(b)));if(D(...d)>ring*.22)roots.push({d,a,b})}}}
  if(form==='buns'){area(clamp(1.95/Math.sqrt(n),.52,1.0));for(const q of roots){if(q.d[1]<-.38)continue;const R=clamp(Math.sqrt(2.6/roots.length)*.47,.13,.36)*S*(.93+.14*r());const tall=clamp(H*.62,R*.75,R*1.6),b=knot(ctx,h,q.d,R,tall,{kind:'hank',rope:.60,dome:true,turns:2.2+tall/R*.9,name:'b'+q.a});list.push(...b)}}
  else if(form==='spikes'||form==='loops'){const o=clamp(2.0/Math.sqrt(n),.52,1.0);area(o);const w=clamp(.040+.020*(o-.4)/.5,.04,.06)*2.3*S*(1+.35*smooth(.8,2.2,H/S))*(form==='spikes'?1.25:1);if(form==='spikes')for(const q of roots){if(q.d[1]<-.30)continue;const d=HD.dir(...unit([q.d[0],q.d[1]+.42,q.d[2]])),L=H*(.9+.2*r()),bend=[(r()-.5)*.22,.08,(r()-.5)*.18],pts=[];if(!free(onSkin(ctx,q.d,H*.6)))continue;for(let i=0;i<=14;i++){const t=i/14;pts.push(add(add(onSkin(ctx,q.d,.0),d,L*t),HD.dir(...bend),L*.5*t*t))}list.push({pts,w:t=>w*mix(1.35,.80,smooth(0,.12,t))*mix(1,.62,t),kind:'thread',col:h.threadCol,out:HD.F,tail:0});}
   else{/* loops: the cords of the front and of the back meet over the head, two and two */const pairs=[...Array(n).keys()].map(i=>(i-(n-1)/2)/Math.max(1,n)*2.05);for(const x of pairs)for(const k of[0,1]){const zf=k?.60:.88,zb=k?-.80:-.55,lay=.17*(x<0?-1:1),a=unit([x*.78-lay,mix(.62,.34,Math.abs(x))+k*.28,zf]),b=unit([x*.62+lay*.8,mix(.55,.20,Math.abs(x)),zb]);if(D(...a)<.03||D(...b)<.03)continue;if(!k)roots.push({d:unit([a[0],a[1]+.12,a[2]])},{d:b});const p=onSkin(ctx,a,0),q=onSkin(ctx,b,0),mid=add(add(onSkin(ctx,unit(add(a,b)),0),HD.dir(x*.55,1,0),H*(k?.72:1.05)*(1-.22*Math.abs(x))),HD.R,x*.10*S),_=0;if(!free(mid))continue;const pts=[];for(let i=0;i<=30;i++){const t=i/30,a=Math.pow(Math.sin(t*PI),.72),c=lerp(p,q,smooth(-.12,1.12,t)),m0=lerp(p,q,.5),v=sub(mid,m0);pts.push(add(c,v,a))}list.push({pts,w:t=>w*mix(1.35,.9,smooth(0,.06,Math.min(t,1-t))),kind:'thread',col:h.threadCol,out:HD.R})}roots.splice(0,roots.length,...roots.filter(q=>q.d))}}
  else if(form==='high_cone'||form==='basket'){/* rows run up to the crown and the ends go on: bound into a tall cone, or arched over into a basket */
   const rows=layRows(ctx,'up',Math.max(4,n),D),K=unit([0,.90,-.44]),top=onSkin(ctx,K,0),axis=HD.dir(0,.94,form==='basket'?-.20:-.34),rim=.30*S,X=unit(cross(axis,HD.F)),Y=cross(X,axis);rows.forEach((q,i)=>{q.step=.03;const m=q.dirs.length,a0=q.phi,w0=clamp(3.3/rows.length*.42,.05,.16)*S,P=[];for(let j=0;j<m;j++){const d=q.dirs[j];const c=Math.acos(clamp(dot(unit(d),K)));if(c<rim/S*1.02)break;P.push(onSkin(ctx,d,w0*.30+.012))}if(P.length<4||!free(P[P.length-1]))return;const e=P[P.length-1],v=sub(e,top),h0=dot(v,axis),fl=sub(v,mul(axis,h0)),R0=len(fl),o=unit(fl);
    if(form==='high_cone'){for(let j=1;j<=26;j++){const t=j/26,R=R0*mix(1,.20,Math.pow(t,.85)),tw=.55*t,oo=unit(add(mul(o,Math.cos(tw)),cross(axis,o),Math.sin(tw)));P.push(add(add(top,axis,Math.max(h0,0)+.02+H*t),oo,R+.02))}list.push({pts:P,w:t=>w0*mix(.45,1,smooth(0,.14,t))*mix(1,.55,smooth(.7,1,t)),kind:'plait',out:(t,p)=>{const u=sub(p,top);return t<.5?unit(sub(p,HD.c)):unit(add(sub(u,mul(axis,dot(u,axis))),axis,.02))}})}
    else{const oo=o,side=cross(axis,o);for(let j=1;j<=22;j++){const t=j/22,a=t*PI*.95,R=R0*mix(1.05,-.35,smooth(0,1,t));P.push(add(add(add(top,axis,Math.max(h0,0)+.02+H*.62*Math.sin(a)),oo,R+H*.24*Math.sin(a)*(1-t)),side,R0*.75*smooth(.1,1,t)))}list.push({pts:P,w:t=>w0*mix(.45,1,smooth(0,.14,t))*1.05,kind:'plait',out:(t,p)=>unit(add(sub(p,top),axis,.2))})}});
   if(form==='high_cone'&&free(add(top,axis,H))){const c=[];for(let i=0;i<=10;i++)c.push(add(top,axis,-.02+H*1.02*i/10));list.push({pts:c,w:t=>R2(t)*S,kind:'hank',flat:1,out:HD.F});function R2(t){return .50*mix(1,.24,Math.pow(t,.85))}list.push({pts:[...Array(25).keys()].map(i=>{const a=i/24*TAU,q=R2(.93)*.5*S+.035*S;return add(add(add(top,axis,H*.95),X,Math.cos(a)*q),Y,Math.sin(a)*q)}),w:.075*S,kind:'thread',col:h.threadCol,out:axis})}
   strands.push(drawnIn(ctx,h,reg,rows,{gapW:.028*S,count:15000}))}
  else if(form==='side_discs'){/* a parting over the middle; each half is plaited and the plait wound flat into a disc at the side */
   const part=parting(ctx,'centre',{end:-1.2}),R=clamp(H,.25*S,1.1*S),rows=[];for(const s of[-1,1]){const at=unit([s*.90,.26,-.02]),f=family([s*.04,.32,.94],[s*.04,-.7,-.7],[0,1,0]);const c=onSkin(ctx,at,.05*S),N=HD.dir(...unit([s*.95,.24,.06])),A=unit(cross(HD.U,N)),B=cross(N,A);if(!free(add(c,N,R*.3)))continue;for(let i=0;i<7;i++){const a=mix(-.95,3.3,i/6),e=[0,Math.sin(a),Math.cos(a)],q=[];for(let j=0;j<=34;j++){const t=j/34,b=mix(1.35,.24,t);const Z=at,X1=unit(sub([0,0,1],mul(Z,Z[2]))),Y1=unit(cross(Z,X1)).map(v=>v*(cross(Z,X1)[1]<0?-1:1));const d=unit(add(mul(Z,Math.cos(b)),add(mul(X1,Math.cos(a)),Y1,Math.sin(a)),Math.sin(b)));if(d[0]*s<.035||D(...d)<.02){q.length=0;continue}q.push(d)}if(q.length>4)rows.push({dirs:q,step:.035,s})}
    const w=clamp(R*.30,.10,.24)*S,turns=Math.max(1.3,(R-w*.5)/(w*.92)),m=Math.round(turns*26),pts=[];for(let i=0;i<=m;i++){const t=i/m,a=s*(t*turns*TAU+.8),q=mix(R-w*.5,w*.42,t);const l=HD.local(add(add(c,A,Math.cos(a)*q),B,Math.sin(a)*q));pts.push(onSkin(ctx,l,w*.46+R*.16*(1-(q/R)**2)+.02*S))}list.push({pts,w:t=>w*mix(1,.88,t)*smooth(-.02,.04,t),kind:'plait',out:N,rhythm:1.35});}
   rows.forEach(q=>list.push({pts:q.dirs.map(d=>onSkin(ctx,d,.035*S)),w:t=>.105*S*mix(.5,1,smooth(0,.2,t)),kind:'plait',out:(t,p)=>unit(sub(p,HD.c))}));strands.push(drawnIn(ctx,h,reg,rows,{gapW:.026*S,count:16000,name:'disc'}))}
  if(form==='buns'||form==='spikes'||form==='loops'){const cells=roots.map(q=>({dirs:[q.d,q.d,q.d],step:1,lift:1.0}));strands.push(drawnIn(ctx,h,reg,cells,{gapW:.046*S,count:16000,name:'cells',ahead:0,lift:.06}))}
  const c=cords(ctx,h,list,{name:'thread',max:24000,wild:.4});meshes.push(...c.meshes);strands.push(...c.strands,edges(ctx,h,sc.at,{count:1500,L:.09,coil,combed:.9}));shadeSkin(ctx,h,sc.at,.45,.05)}
 return{meshes,strands:strands.filter(Boolean)}}

/* A ridge of hair that stands up from the brow over the crown to the nape, as thick as a brush: the crest cut from the hair itself (crest_cm its height), or a roach tied over it, of deer hair dyed red (crest_col) with a fringe of long dark hairs that stand wider and higher. */
const ridge=(ctx,h,{roach=false}={})=>{const HD=head(ctx),S=HD.S,H=clamp(h.crest_cm??(roach?10.5:4),1.5,20)*.1*S,r=ctx.rnd('ridge'),W=roach?.075:.15,[a0,a1]=roach?[.95,3.72]:[.50,3.86],lean=roach?.24:.05
 const comb=(name,count,K,{len,splay,width,edge=0,col,wild=.05,sag=.05,tone=0})=>{const P=new Float32Array(count*K*4),ink=SI.ink.book(count),put=paint();let m=0;for(let i=0;i<count;i++){const t=r(),u=(r()+r()+r())/1.5-1,x=edge?(r()<.5?-1:1)*mix(.55,1.05,r()):clamp(u*1.25,-1,1),a=mix(a0,a1,t),end=smooth(0,.10,t)*smooth(1,.90,t),w=W*mix(.55,1,end),d=unit([x*w,Math.sin(a),Math.cos(a)]),p=onSkin(ctx,d,-.012);if(ctx.covers.length&&ctx.covered(add(p,HD.dir(...d),.12*S))>-.02)continue;const b=a+lean*(1+t)+normal(r)*wild,o=HD.dir(...unit([x*splay+normal(r)*wild,Math.sin(b),Math.cos(b)])),L=H*len*mix(roach?.80:.55,1,end)*(roach?mix(1,.86,t):1)*(1-(edge?.30:.16)*r()*r()),fall=sag*(.6+.8*r());for(let k=0;k<K;k++){const v=k/(K-1),z=(m*K+k)*4;for(let e=0;e<3;e++)P[z+e]=p[e]+o[e]*L*v-(e===1?fall*L*v*v:0);P[z+3]=width*S*(1-.72*v*v)}put(r,.30+.5*r(),normal(r)*.6+tone-Math.abs(x)*.35,ink,m,.5);m++}
  const lot=inked(ctx,{...h,...(col?{col,grey:0,sun:0}:{})},setOf(P,K,ink,m),{shine:.07,deep:[.34,1.12]});if(roach)lot.mat={...lot.mat,id:edge?53:52}/* a thing tied on, in its own colour, also for a brush that gives all hair one wash */;return lot}
 return roach?[comb('red',10500,9,{len:.88,splay:.27,width:.0042,col:h.crest_col||'#a3281a',sag:.03}),comb('fringe',1100,12,{len:1,splay:.42,edge:1,width:.0030,col:'#241a15',wild:.09,sag:.10})]:[comb('crest',15000,8,{len:1,splay:.30,width:.0036,wild:.045,sag:.015,col:h.crest_col})]}
/* ---------- 12. Shaved heads ---------- */
STYLES.h_shaved=(ctx,h)=>{const HD=head(ctx),S=HD.S,left=h.left||'none',st=clamp(h.stubble??.4),coil=h.coil??.5,sc=scalp(ctx,h),n2=ctx.noise,at0=sc.at,meshes=[],strands=[]
 // Where hair is left standing: signed distance on the standard head.
 const tall=(h.crest_cm>0||left==='roach')&&coil<=.45,keep={roach:$('spot.coily roach',{},(x,y,z)=>.085-Math.abs(x)-(y<7.0&&z<.6?.05*(7-y)*2:0)),tuft:$('spot.coily tuft',{coil},(x,y,z)=>coil>.45?.30-Math.hypot(x*.9,(z-.80)*.95)-(y<7.5?9:0):.25-Math.hypot(x*.80,(z-1.06)*.8)-(y<7.5?9:0)),crest:$('spot.coily crest',{n2},(x,y,z)=>.17+.03*(n2(z*5,3)-.5)-Math.abs(x)-(y<7.0&&z<.6?.05*(7-y)*2:0)),circle:$('spot.coily circle',{},(x,y,z)=>{const a=Math.hypot(x,(z-.30)*.86);return y<7.4?-9:.11-Math.abs(a-.60)}),side_lock:$('spot.coily side_lock',{},(x,y,z)=>.27-Math.hypot((x+.66)*1.1,(y-7.72)*.95,(z-.46)*.9))}[left],at=$('spot.coily kept',{at0,keep},(x,y,z)=>{const a=at0(x,y,z);return keep?Math.min(a,Math.max(-.6,keep(x,y,z))):-9})
 const reg0=region(ctx,at0);
 // The clipped hair is short enough to show skin between; roots under the skin tint it even when it is freshly shaved.
 shadeSkin(ctx,h,$('spot.coily shaved',{keep,at0},(x,y,z)=>keep&&keep(x,y,z)>-.02?-9:at0(x,y,z)),mix(.16,.58,st)*(sc.old>.5?.8:1),.05)
 // The razor leaves only the root. The scales have seen little sun
 // and the pale outer turns of the curl have been cut away.
 if(st>.04){const b=mass(ctx,h,{name:'stubble',reg:reg0,tones:[.26,.59],len:q=>mix(.010,.045,st)*S*mix(.59,1,smooth(.06,.68,q.y)),coil:Math.max(.6,coil),fine:mix(.003,.010,st),clump:0,cover:mix(.5,1.7,st),stray:0,deep:.2,width:.0011,lift:.3,skin:mix(.1,.035,st),turns:mix(.3,1.1,st*coil),max:27000,weight:q=>keep&&keep(...q.rest)>-.03?0:1});for(const g of b.strands)strands.push({...g,mat:{kind:st<.7?'skin':'hair',id:st<.7?1:3}});/* clipped this short it belongs to the skin: a painter lays it in as a tone and does not draw hairs */}
 if(keep){const reg=region(ctx,at);if(left==='side_lock'){/* Egypt: one lock at the wearer's right, plaited or bound, down to the shoulder */const root=unit([-.90,.36,-.05]),P0=onSkin(ctx,root,.02),w=.26*S,H=hang(ctx,[{pts:[P0,onSkin(ctx,unit([-.96,.22,-.02]),.13*S),onSkin(ctx,unit([-.99,.0,.0]),.20*S)],L:2.0*S,r:w*.5,pin:3,side:-1}],{stiff:.4})[0],Q=[P0,...H.slice(1)];const c=cords(ctx,h,[{pts:Q,w:t=>w*mix(.8,1,smooth(0,.15,t))*mix(1,.62,smooth(.3,1,t)),kind:'plait',out:(t,p)=>unit(add(HD.dir(-1,0,.4),[0,.05,0])),tail:.12*S}],{name:'lock',max:9000});meshes.push(...c.meshes);strands.push(...c.strands,drawnIn(ctx,h,reg,[{dirs:[root,root,root],step:1,lift:2}],{gapW:0,count:5200,ahead:0,lift:.05}));const e=SI.resample(Q,40)[37],T=unit(sub(Q[Q.length-1],Q[Q.length-3]));meshes.push(bead(e,T,w*.40,w*.35,{kind:'metal',col:linear(h.metal?.col||'#b98d3e'),shine:.8,rough:.35,id:31}))}
  else if(tall&&(left==='crest'||left==='roach'))strands.push(...ridge(ctx,h,{roach:left==='roach'}))
  else{const L=({tuft:.42,crest:.40,circle:.16}[left])*S;if(coil<=.45)strands.push(SI.comb(ctx,{name:'left',tint:{col:h.col,grey:h.grey,greyAt:h.greyAt,greyCol:h.greyCol,shine:.10},count:left==='tuft'?5000:8000,wisps:left==='tuft'?400:900,K:14,region:(p,n)=>smooth(-.02,.05,at(...p)),flow:p=>left==='tuft'?[-p[0]*.25+.10,-.62,1.0]:left==='crest'?[p[0]*.5,.35,-.9]:[p[0]*.5,-.6,p[2]>.3?.8:-.8],len:g=>L*(left==='tuft'?1.55:left==='crest'?1.3:1.6)*(.72+.4*g.c),high:()=>left==='crest'?.26:left==='tuft'?.055:.09,stand:left==='crest'?.9:left==='tuft'?.2:.4,stiff:.6,lock:.55,locks:46,wave:coil*.05,ragged:.25,sag:.1}));else{const b=mass(ctx,h,{name:'left',reg,len:q=>L*(1+(n2(q.x*7,q.z*7)-.5)*.3)*(left==='circle'?1:mix(.30,1,smooth(-.02,.30,at0(...q.rest)))),grow:q=>coil>.45?HD.dir(q.x*.7,q.y+.15,q.z*.9):HD.dir(...unit([q.x+.1,q.y*.35-.05,q.z+.55*(q.z>.3?1:-1)])),coil:Math.max(.35,coil),clump:.4,cover:2.6,fine:.019,turns:coil>.45?undefined:.25,reach:coil>.45?.125:.34,crisp:true});meshes.push(...b.meshes);strands.push(...b.strands)}}}
 return{meshes,strands:strands.filter(Boolean)}}

/* ---------- 13. Combed hair, for every texture: plaits, long hair ----------
   The comb of hair-women.js does the walking over the head; here stand the ways it goes. coil 0 straight .. 1 tight: combed coily hair keeps a fine crimp. */
const dress=(ctx,h,o={})=>{const HD=head(ctx),sc=scalp(ctx,h,o),reg=region(ctx,sc.at,6.35,.13);ctx.womanLine=reg.D;ctx.womanTris=null;const coil=h.coil??0;shadeSkin(ctx,h,sc.at,.45,.07);return{HD,S:HD.S,sc,reg,coil,old:sc.old,thick:mix(.65,1.4,h.thick??mix(.5,.36,sc.old)),crimp:{curl:.020*smooth(.45,1,coil),curlSize:mix(.26,.10,smooth(.45,1,coil)),wave:.030*smooth(.15,.4,coil)*smooth(.75,.5,coil),waveSize:.5,frizz:.06+.5*coil*coil}}}
const zigzag=(ctx,where)=>{const n=ctx.noise,x0=(PART[where]??0)*.8,zz=where==='zigzag',line=$('num.coily zigzag',{x0,zz,n},z=>{const u=(z+1)*5.2,k=Math.abs((u%1+1)%1*2-1)*2-1;return x0*mix(1,.8,smooth(.7,-.4,z))+(zz?k*.055:(n(z*5+31,3.3)-.5)*.018)});return{line,width:.0065,end:-.45,side:$('two.coily here 2',{line},(x,z)=>x-line(z)),zone:$('two.coily here 3',{},(y,z)=>smooth(-1.1,-.95,z))}}
/* Coily hair that is combed flat keeps its crimp: short, finely zigzagging hairs lie on top of the combed ones. */
const crimped=(ctx,h,g,{count=7000,amp=.013,size=.055}={})=>{const HD=head(ctx),S=HD.S,r=ctx.rnd('crimp'),N=g.P.length/4/g.K,K=11,P=new Float32Array(count*K*4),ink=SI.ink.book(count),put=paint(),G=g.P,K0=g.K;let m=0;if(!N)return null;for(let i=0;i<count;i++){const s=(r()*N)|0,o=s*K0*4,a0=(o+4*((K0*.3)|0)),seg=Math.hypot(G[a0+4]-G[a0],G[a0+5]-G[a0+1],G[a0+6]-G[a0+2]);if(seg<.004)continue;const span=(.20+.22*r())*S/seg,t0=r()*Math.max(.5,K0-1-span),ph=r()*TAU,wv=size*S*(.7+.7*r()),am=amp*S*(.5+r()),up=.004+.012*r();let bad=false;for(let k=0;k<K;k++){const x=Math.min(K0-1.001,t0+span*k/(K-1)),q=x|0,u=x-q,j=o+q*4,T=[G[j+4]-G[j],G[j+5]-G[j+1],G[j+6]-G[j+2]],p=[G[j]+T[0]*u,G[j+1]+T[1]*u,G[j+2]+T[2]*u],out=unit(sub(p,HD.c)),l=len(T);if(l<.002){bad=true;break}const B=unit(cross(out,T)),y=Math.sin(ph+k/(K-1)*span*seg/wv*TAU*.5)*am,z=(m*K+k)*4;P[z]=p[0]+B[0]*y+out[0]*up;P[z+1]=p[1]+B[1]*y+out[1]*up;P[z+2]=p[2]+B[2]*y+out[2]*up;P[z+3]=.0022*(k===0||k===K-1?.4:1)}if(bad)continue;put(r,.45+.5*r(),normal(r)*.7,ink,m);m++}return inked(ctx,h,setOf(P,K,ink,m,{kids:2,fan:[.006,.010,.012,.3],thin:.7,swell:.004}))}
const combed=(ctx,h,w,part,o)=>{const g=h.grey||0,mixed=smooth(.02,.15,g)*smooth(.95,.7,g)/* black and white hairs side by side must be fine, or they make stripes */;const skipLine=$('hair.coily skipLine',{part},q=>part&&part.zone(q.y,q.z)>.25&&Math.abs(part.side(q.x,q.z))<part.width*(.55+.9*q.r)),W=SI.women,setup=o.setup,full={K:w.coil>.6?15:17,count:w.coil>.6?12000:Math.round(mix(19000,24000,mixed)),width:mix(.0032,.0021,mixed),part,wander:.14+.25*w.coil,clump:.26,rise:.12,...w.crimp,...o,setup:$('setup.coily combed',{part,setup},(q,r)=>{if(part)q.side=part.side(q.x,q.z)>=0?1:-1;setup?.(q,r)}),skip:$('hair.coily combed skip',{skipLine,o},q=>skipLine(q)||o.skip?.(q)),partAt:part?$('spot.coily combed partAt',{part},(x,y,z)=>mix(1,Math.abs(part.side(x,z)),part.zone(y,z))):null},hh={shine:mix(.30,.045,smooth(.15,.8,w.coil)),...h},out=[W.comb(ctx,hh,full)];if(w.coil>.6)out.push(crimped(ctx,h,out[0],{count:7500}))
 if(w.coil<.6)out.push(W.comb(ctx,hh,{...full,name:o.name+'fine',count:1700,K:7,len:$('hair.coily combed len',{w},q=>(.06+.17*q.r)*w.S*mix(.55,1,smooth(-.09,.02,q.edge))),width:.0012,pale:1.12,skin:true,clump:0,wander:1.2,wave:0,curl:0,floor:null,release:null,stop:null,tips:null,height:$('height.coily combed',{},()=>.035),layer:$('layer.coily combed',{},()=>.6),taper:.85,frizz:.35,weight:$('weight.coily combed',{},(p,e)=>smooth(p[1]<7.4&&p[2]>.6?-.15:-.095,.005,e)*smooth(.10,.02,e)*(p[2]>.2||p[1]<7?1:0))}));else out.push(edges(ctx,h,w.sc.at,{coil:w.coil,L:.12,count:2000,combed:.9}))
 // The hair is held by the plait or band. Only bend the roots,
 // keeping the point where they meet it fixed.
 if(o.gathered)for(const set of out)behindRim(set,w.HD,h,true)
 return{meshes:[W.under(ctx,hh,full)],strands:out}}
/* How thick the combed hair lies: flat, nothing at the parting. */
const lie=(w,part,flat=.055,crown=0,side=0)=>$('spot.coily here 4',{flat,w,crown,side,part},(x,y,z)=>{let v=flat*(1+.5*w.coil)+crown*Math.exp(-2*(1-(y*.93-z*.36))/.3)+side*Math.exp(-2*(1-(Math.abs(x)*.88+y*.33+z*.34))/.22);if(part){const e=Math.abs(part.side(x,z));v*=mix(1,.12+.88*smooth(-.02,.24+v,e),part.zone(y,z))}return v*w.thick})
const passEar=$('spot.coily here 5',{},(x,y,z)=>1-.82*Math.exp(-2*(1-(Math.abs(x)*.955+y*.10+z*.28))/.13))
/* Short hair before the ear never reaches the plait: wisps on the skin. */
const wisps=(S,o)=>({...o,gathered:true,setup:$('setup.coily wisps',{o},(q,r)=>{o.setup?.(q,r);q.wisp=q.rest[2]>.55&&q.rest[1]<7.33+.16*r()}),skip:$('hair.coily wisps skip',{o},q=>(q.wisp&&q.r>mix(.05,.50,smooth(7.10,7.44,q.rest[1])))||o.skip?.(q)),len:$('hair.coily wisps len',{S,o},q=>q.wisp?(.05+.32*q.r)*S:o.len(q)),field:$('field.coily wisps',{o},(x,y,z,q,V)=>{if(q.wisp){V[0]=0;V[1]=-1;V[2]=-.42-.5*q.r}else o.field(x,y,z,q,V)}),height:$('height.coily wisps',{o},(x,y,z,q,s)=>q.wisp?.008:o.height(x,y,z,q,s)),stop:$('height.coily wisps stop',{o},(x,y,z,q,s)=>!q.wisp&&o.stop(x,y,z,q,s))})
const fringeOf=(ctx,h,w,cmv)=>cmv>.05?SI.women.fringe(ctx,{shine:.14,...h},{...w,mess:.12},{length:cmv/10,wide:.50,plain:w.coil<.35&&!(h.fringe_thin>.2),count:Math.round((w.coil<.35?9800:7000)*(1-.80*clamp(h.fringe_thin||0))),curl:w.coil>.5?w.coil:0,thick:(h.fringe_flat?.012/* pressed down by a band that lies over its roots */:.075)*(1-.6*clamp(h.fringe_thin||0)),uneven:clamp(h.fringe_thin||0)}):[]
const noFringe=(h,cmv)=>$('hair.coily noFringe',{cmv},q=>cmv>.05&&q.rest[2]>1.02&&q.y>.45&&Math.abs(q.x)<.50)
/* From behind the ear down: over the collar bone on the chest (front) or behind the shoulder. Then it is let go. */
const lineDown=(ctx,side,K,L,R,front)=>{const HD=head(ctx),S=HD.S,C=ctx.fig.chest,P=[onSkin(ctx,K,.02*S),onSkin(ctx,K,R*.9+.03*S)];if(front){P.push(HD.world(...unit([side*.70,-.70,-.12]),1.02*S));for(const[x,y]of[[.80,5.42],[.74,5.0],[.70,4.4],[.68,3.8],[.66,3.2],[.65,2.6],[.64,2.0],[.64,1.0]])P.push(ctx.front(side*x,y,R+.03).at)}else{P.push(HD.world(side*.40,-1.0,-.70,S*1.05));let q=P[P.length-1];for(let i=0;i<16;i++){q=add(q,[0,-1,0],.36*S);const d=ctx.solid.at(...q);if(d<R+.03)q=add(q,mul(C.front,-1),R+.05-Math.max(-.3,d));P.push(q)}}
 let M=SI.resample(P,90),acc=0;const out=[M[0]];for(let i=1;i<M.length&&acc<L;i++){acc+=len(sub(M[i],M[i-1]));out.push(M[i])}return{pts:out,L,r:R,pin:3,side,free:false}}
/* A bow, small or large (SI.women.bow), and a narrow cord wound round the end. */
const tieRound=(ctx,at,T,r0,wide,mat)=>{const A=unit(cross(T,Math.abs(T[1])<.9?[0,1,0]:[1,0,0])),B=cross(T,A),pts=[],n=Math.max(3,Math.round(wide/.030));for(let i=0;i<=n*14;i++){const a=i/14*TAU,t=i/(n*14)-.5;pts.push(add(add(add(at,T,t*wide),A,Math.cos(a)*r0),B,Math.sin(a)*r0))}return SI.tube(pts,.017,{sides:6,mat})}
const cutAt=(P,t0,t1)=>{const Q=SI.resample(P,120);return Q.slice(Math.round(t0*119),Math.round(t1*119)+1)}
/* What a plait is wound with. kind cloth: a strip in close turns; fur: a strip of otter or beaver; ribbon: two bands crossing; beads: rings of small beads. */
const windRound=(ctx,h,P,wAt,kind,{from=.12,to=.93}={})=>{const S=head(ctx).S,r=ctx.rnd('wind'+P[0][0].toFixed(2)),Q=cutAt(P,from,to),L=lengthOf(Q),R=t=>wAt(from+(to-from)*t)*.5,out={meshes:[],strands:[]};if(L<.1)return out;const col=h.wrapCol||(kind==='fur'?h.cloth?.col/* fur has the colour of its beast, not of the beads */:h.trim?.col||h.cloth?.col)||({cloth:'#8e2c25',ribbon:'#8e2c25',fur:'#4a3526',beads:'#e6dfcf'})[kind],col2=h.wrapCol2||h.trim?.col2||'#e8e0cc'
 if(kind==='cloth'){const M=Math.min(700,Math.round(L/.0095)),PP=SI.resample(Q,M),F=framesOf(PP,ctx.fig.chest.front),rows=[],pitch=.32*S/* a strip of cloth three centimetres wide, wound slantwise, each turn over the edge of the one before it */;for(let i=0;i<M;i++){const t=i/(M-1),row=[];for(let j=0;j<16;j++){const a=j/16*TAU,u=((t*L/pitch+j/16)%1+1)%1,v=R(t)*1.03+.008+.042*S*u**.7,f=i*9;row.push([0,1,2].map(k=>PP[i][k]+F[f+6+k]*Math.cos(a)*v+F[f+3+k]*Math.sin(a)*v*.92))}rows.push(row)}const m=SI.grid(rows,{closed:true,mat:ctx.fabric(h.wrapCloth||h.trim?.name||'wool',{col,id:31})}),wd=m.p.length/3/M,c=m.c=new Float32Array(m.p.length);/* the shade where one turn goes under the next */for(let i=0;i<M;i++)for(let j=0;j<wd;j++){const u=((i/(M-1)*L/pitch+j/16)%1+1)%1,v=mix(.40,1.08,smooth(0,.22,u))*mix(1,.90,smooth(.8,1,u));c.fill(v,(i*wd+j)*3,(i*wd+j)*3+3)}out.meshes.push(m)}
 else if(kind==='ribbon'){const PP=SI.resample(Q,220),F=framesOf(PP,ctx.fig.chest.front);for(const s of[1,-1]){const turns=Math.max(2,L/(.42*S)),rows=[];for(let v=0;v<=3;v++){const row=[];for(let i=0;i<=260;i++){const t=clamp(i/260+(v/3-.5)*.075*S/L),x=t*219,q=Math.min(218,x|0),g=x-q,a=s*(i/260)*turns*TAU+PI/2,u=R(t)*1.06+.008+(s>0?.006:0),f=q*9;row.push([0,1,2].map(k=>mix(PP[q][k],PP[q+1][k],g)+F[f+6+k]*Math.cos(a)*u+F[f+3+k]*Math.sin(a)*u*.9))}rows.push(row)}const m=SI.grid(s>0?rows:rows.reverse(),{mat:ctx.fabric(h.wrapCloth||'silk',{col,id:31})});out.meshes.push(m)}}
 else if(kind==='beads'){const d=.050*S,M=Math.max(4,Math.round(L/d)),PP=SI.resample(Q,M),F=framesOf(PP,ctx.fig.chest.front),pos=[],nr=[],c=[],idx=[],uv=[],c1=linear(col),c2=linear(col2),c3=linear(BEADS[2]);const k=11,sub1=5;for(let i=0;i<M*sub1;i++){const x=Math.min(M-1.001,i/sub1),q=x|0,g=x-q,ring=Math.floor(i/sub1),b=Math.sin((i%sub1+.5)/sub1*PI),v=R(i/(M*sub1))*1.02+.012+d*.32*b,f=q*9,cc=ring%9<5?c1:ring%9<7?c3:c2;for(let j=0;j<=k*4;j++){const a=j/(k*4)*TAU,bb=.80+.20*Math.abs(Math.cos(a*k/2)),u=v*mix(1,bb,.55);for(let e=0;e<3;e++)pos.push(mix(PP[q][e],PP[Math.min(M-1,q+1)][e],g)+F[f+6+e]*Math.cos(a)*u+F[f+3+e]*Math.sin(a)*u);const sh=mix(.45,1,b)*mix(.7,1,Math.abs(Math.cos(a*k/2)));c.push(cc[0]*sh,cc[1]*sh,cc[2]*sh);uv.push(i*.01,j*.01)}}const Wd=k*4+1;for(let i=0;i<M*sub1-1;i++)for(let j=0;j<k*4;j++){const a=i*Wd+j;idx.push(a,a+1,a+Wd+1,a,a+Wd+1,a+Wd)}out.meshes.push({p:new Float32Array(pos),uv:new Float32Array(uv),idx:new Uint32Array(idx),c:new Float32Array(c),mat:{kind:'horn',col:[1,1,1],shine:.6,rough:.28,id:31}})}
 else if(kind==='fur'){/* a strip with the hair on, wound in slanting turns: a thick soft tube with a ragged outline, short dense wool and longer guard hairs that lie in tufts */const M=Math.round(L/.03),PP=SI.resample(Q,Math.max(8,M)),n=PP.length,F=framesOf(PP,ctx.fig.chest.front),base=linear(col),nz=ctx.noise,ph=P[0][0]*40,pitch=.36*S,fat=(t,a)=>{const u=((t*L/pitch+a/TAU)%1+1)%1;return R(t)*1.05+(.030+.034*Math.pow(Math.sin(u*PI),.6)+.030*(nz(t*L*7+ph,Math.cos(a)*1.6+3+Math.sin(a))-.5))*S},rows=PP.map((p,i)=>[...Array(16).keys()].map(j=>{const a=j/16*TAU,v=fat(i/(n-1),a),f=i*9;return[0,1,2].map(k=>p[k]+F[f+6+k]*Math.cos(a)*v+F[f+3+k]*Math.sin(a)*v)}));out.meshes.push(SI.grid(rows,{closed:true,mat:{kind:'fur',col:base.map(v=>v*.55),shine:.14,rough:.7,id:31}}));const N0=Math.round(3000*L),N=N0+Math.round(900*L),K=6,X=new Float32Array(N*K*4),c=new Float32Array(N*4);for(let i=0;i<N;i++){const long=i>=N0,t=r(),x=t*(n-1),q=Math.min(n-2,x|0),a=r()*TAU,f=q*9,tuft=nz(t*L*15+ph+20,a*1.9+9),lean=nz(t*L*9+ph+50,a*1.4+2)-.5,v=fat(t,a)-.01,l=(long?.075+.075*r()*tuft*1.6:.045+.050*r())*S/* otter and beaver: dense and short, a centimetre to a centimetre and a half */,No=[0,1,2].map(k=>F[f+6+k]*Math.cos(a)+F[f+3+k]*Math.sin(a)),Si=[0,1,2].map(k=>-F[f+6+k]*Math.sin(a)+F[f+3+k]*Math.cos(a)),p=add(lerp(PP[q],PP[q+1],x-q),No,v),d=unit(add(add([F[f],F[f+1],F[f+2]],No,(long?.42:.36)+.55*(tuft-.4)+.15*normal(r)),Si,lean*1.5)),up=(long?.75:.5)+.9*r()*(.5+tuft);for(let k=0;k<K;k++){const g=k/(K-1),b=add(add(p,d,l*g),[0,-1,0],(long?.05:.03)*g*g);X.set([...b,(long?.0032:.0028)*(1-.75*g)],(i*K+k)*4)}c.set([base[0]*up*1.35,base[1]*up*1.28,base[2]*up*1.2,long?.42:.26],i*4)}out.strands.push({P:X,K,col:c,mat:{kind:'fur',id:31}})}
 return out}
/* Bunches at the end of a plait. */
const tassel=(ctx,h,e,T,w,kind,i)=>{const S=head(ctx).S,out={meshes:[],strands:[]};if(!kind||kind==='none')return out;const r=ctx.rnd('tassel'+i),col=h.tasselCol||h.trim?.col||'#7d2620';if(kind==='wool'){const K=8,n=420,L=.62*S,X=new Float32Array(n*K*4),c=new Float32Array(n*4),b=linear(col),A=unit(cross(T,[.3,.1,1])),B=cross(T,A);for(let j=0;j<n;j++){const a=r()*TAU,q=Math.sqrt(r()),l=L*(.92+.1*r());for(let k=0;k<K;k++){const g=k/(K-1),rr=w*.30*q*mix(.8,1.7,Math.sin(g*2.0)),p=add(add(add(e,unit(add(T,[0,-1,0],1.5*g)),l*g),A,Math.cos(a)*rr),B,Math.sin(a)*rr);X.set([...p,.0055],(j*K+k)*4)}const v=.65+.6*r();c.set([b[0]*v,b[1]*v,b[2]*v,.04],j*4)}out.strands.push({P:X,K,col:c,mat:{kind:'hair',id:31,dyed:true}});out.meshes.push(tieRound(ctx,add(e,T,.02),T,w*.34,.09*S,ctx.fabric('wool',{col:h.trim?.col2||'#d9c9a0',id:31})))}
 else if(kind==='coins'){const m=ctx.fabric('metal',{col:h.metal?.col||'#b9b2a4',id:31}),f=ctx.fig.chest.front;for(let j=0;j<5;j++){const x=(j-2)*.085*S,y=-.10*S-.045*S*(j%2)-.02*S;const at=add(add(add(e,ctx.fig.chest.right,x),[0,1,0],y),f,.03);out.meshes.push(coin(at,f,.055*S,m),SI.tube([e,lerp(e,at,.5),add(at,[0,1,0],.05*S)],.006,{sides:5,mat:m}))}}
 else if(kind==='beads'){const mats=beadMats(ctx,h);for(let s=0;s<3;s++){let p=add(e,ctx.fig.chest.right,(s-1)*.055*S);for(let j=0;j<6;j++){p=add(p,unit(add(T,[0,-1,0],2)),.062*S);out.meshes.push(bead(p,[0,1,0],.036*S,.056*S,mats[(j+s)%mats.length],8))}}}
 return out}
const place=(b,o)=>{b.meshes.push(...(o.meshes||[]).filter(Boolean));b.strands.push(...(o.strands||[]).filter(Boolean));return b}
/* A tail of unplaited hair along a line: many hairs, a little twisted. */
const clearThroat=(ctx,g,tuck=false)=>{if(!g||!g.P)return g;const HD=head(ctx),S=HD.S,C=ctx.fig.chest,{P,K,col}=g,n=P.length/4/K;let m=0;for(let i=0;i<n;i++){let bad=false;for(let k=tuck?0:K>>1;k<K;k++){const j=(i*K+k)*4,x=P[j]-HD.c[0],y=P[j+1]-HD.c[1],z=P[j+2]-HD.c[2]
 if(tuck){
  // Do not grow stray curls through the ear or halfway down the cheek.
  const up=(x*HD.U[0]+y*HD.U[1]+z*HD.U[2])/S,f=(x*HD.F[0]+y*HD.F[1]+z*HD.F[2])/S
  if(up<-.17&&up>-.89&&f>-.21&&f<.53&&(up<-.33||f<.12)){bad=true;break}
 }
 if(k>=K>>1&&y<-1.08*S&&(x*C.front[0]+z*C.front[2])>-.05*S&&Math.abs(x*C.right[0]+z*C.right[2])<(.40+.10*(i%7)/7)*S){bad=true;break}}if(bad)continue;if(m!==i){P.copyWithin(m*K*4,i*K*4,(i+1)*K*4);col.copyWithin(m*4,i*4,i*4+4)}m++}return{...g,P:P.subarray(0,m*K*4),col:col.subarray(0,m*4)}}
const hank=(ctx,h,w,pts,r0,o={})=>SI.women.ropes(ctx,{shine:mix(.14,.045,w.coil),...h},[{pts,r:typeof r0==='function'?r0:t=>r0*smooth(-.2,.15,t)*mix(1,.55,smooth(.5,1,t)),n:o.n||5200,flat:o.flat||[1.15,.8],twist:o.twist??.3,cover:o.cover??.75,ragged:.22,taper:.7,up:ctx.fig.chest.front,frizz:.12+.5*w.coil}],{name:o.name||'hank',K:22,width:.0030})
STYLES.h_two_plaits=(ctx,h)=>{const w=dress(ctx,h),{HD,S}=w,part=zigzag(ctx,h.part==='zigzag'?'zigzag':'centre'),fr=h.fringe_cm||0,front=h.front!==false,L=cm(h.length_cm,40)*S,wrap=h.wrap||'none',loose=h.loose,Ks=[-1,1].map(s=>unit([s*.62,-.54,-.52])),A=Ks.map(K=>SI.women.toKnot(K,{part,away:1.1,fade:.22,drop:.30,dropTo:0,free:true})),v0=lie(w,part)
 const b=combed(ctx,h,w,part,wisps(S,{name:'two',skip:noFringe(h,fr),field:$('field.coily h_two_plaits',{A},(x,y,z,q,V)=>A[q.side>0?1:0](x,y,z,q,V)),len:$('hair.coily h_two_plaits len',{Ks,S},q=>{const K=Ks[q.side>0?1:0];return(Math.acos(clamp(q.x*K[0]+q.y*K[1]+q.z*K[2],-1,1))*1.05+.14)*.9*S}),stop:$('height.coily h_two_plaits stop',{Ks},(x,y,z,q)=>{const K=Ks[q.side>0?1:0];return x*K[0]+y*K[1]+z*K[2]>.988}),height:$('height.coily h_two_plaits',{v0},(x,y,z)=>v0(x,y,z)*passEar(x,y,z))})),W=(h.thick_cm?cm(h.thick_cm)*S:.29*S*Math.sqrt(w.thick)*mix(1,1.12,w.coil))
 const ropes=hang(ctx,[-1,1].map((s,i)=>lineDown(ctx,s,Ks[i],L,W*.5,front)),{steps:36,stiff:.35,gap:.012}),list=[];ropes.forEach((P,i)=>{if(ctx.covers.length)P=P.filter(p=>ctx.covered(p)<.03);if(P.length<4)return;const wAt=t=>W*mix(1.04,.62,smooth(.1,1,t))*smooth(-.10,.06,t),e=P[P.length-1],T=unit(sub(e,P[P.length-3])),tas=h.tassels&&h.tassels!=='none';if(loose){const wound=wrap!=='none',bindAt=h.tied==='halfway'?.42:null;b.strands.push(hank(ctx,h,w,P,wound?t=>wAt(t)*mix(.50,.36,smooth(0,.14,t))*mix(1,1.35,smooth(.90,1,t)):t=>wAt(t)*.62*(bindAt===null?1:1-.42*Math.exp(-(((t-bindAt)/.07)**2))),{name:'h'+i,flat:wound?[1,.95]:undefined}));if(bindAt!==null){const Q=SI.resample(P,60),j=Math.round(bindAt*59);b.meshes.push(tieRound(ctx,Q[j],unit(sub(Q[j+1],Q[j-1])),wAt(bindAt)*.44,.16*S,ctx.fabric(h.trim?.name||'wool',{col:h.trim?.col||'#7d2620',id:31})))}}else list.push({pts:P,w:wAt,kind:'plait',out:ctx.fig.chest.front,tail:tas?.04*S:.26*S,rhythm:1.5});if(wrap!=='none')place(b,windRound(ctx,h,P,t=>wAt(t)*(loose?.98:1.0),wrap,{from:wrap==='ribbon'?.05:wrap==='cloth'?.24:h.cuff_cm?Math.min(.5,.19+(+h.cuff_cm||3)*.1*head(ctx).S/lengthOf(P)):.16,to:wrap==='ribbon'?.97:.90}));if(h.cuff_cm||h.thongs_cm)b.meshes.push(...SI.plaitDress(ctx,h,P,wAt));if(wrap!=='none'){}else if(!loose)b.meshes.push(tieRound(ctx,add(e,T,-.02),T,wAt(1)*.42,.07*S,ctx.fabric('wool',{col:h.trim?.col||'#5a2420',id:31})));place(b,tassel(ctx,h,e,T,W,h.tassels,i))})
 if(list.length)place(b,cords(ctx,{...h,coil:w.coil},list,{name:'two',max:15000,cover:1.5,wild:.6,shine:mix(.13,.05,w.coil)}));b.strands.push(...fringeOf(ctx,h,w,fr));b.strands=b.strands.filter(Boolean);return b}
STYLES.h_one_plait=(ctx,h)=>{const w=dress(ctx,h,{nape:.10}),{HD,S}=w,where=h.part||'centre',part=where==='none'?null:{...zigzag(ctx,where),zone:$('two.coily h_one_plait zone',{},(y,z)=>smooth(-.55,-.35,z)*smooth(-.1,.25,y))},fr=h.fringe_cm||0,L=cm(h.length_cm,50)*S,W=cm(h.thick_cm,3)*S,K=unit([0,-.44,-.90]),v0=lie(w,part,.055,.02),yaw=(ctx.spec.pose?.turn||0)+(ctx.spec.pose?.yaw||0),side=h.side||(yaw>0?-1:1)*-1,over=h.over_shoulder!==false,F=SI.women.toKnot(K,{part,away:1.5,fade:.30,drop:.35,dropTo:.05,free:true})
 const n=ctx.noise
 const b=combed(ctx,h,w,part,wisps(S,{name:'one',skip:noFringe(h,fr),field:F,len:$('hair.coily h_one_plait len',{K,S},q=>(Math.acos(clamp(q.x*K[0]+q.y*K[1]+q.z*K[2],-1,1))*1.02+.16)*.9*S),stop:$('height.coily h_one_plait stop',{K},(x,y,z)=>x*K[0]+y*K[1]+z*K[2]>.985),height:$('height.coily h_one_plait',{v0,n},(x,y,z)=>v0(x,y,z)*passEar(x,y,z)*(.38+1.87*n(12*z-5*y+2*x,3*x+8)))})),ln=lineDown(ctx,over?side:.02,K,L,W*.5,over);if(over){const N=[onSkin(ctx,K,.02*S),onSkin(ctx,K,W*.5+.03*S),onSkin(ctx,unit([side*.36,-.60,-.72]),W*.5+.05*S),onSkin(ctx,unit([side*.70,-.70,-.32]),W*.5+.07*S)];ln.pts=[...N,...ln.pts.filter((p,i)=>i>4&&HD.local(p)[1]<-1.05*S)]}
 let P=hang(ctx,[ln],{steps:36,stiff:.4,gap:.012})[0];if(ctx.covers.length)P=P.filter(p=>ctx.covered(p)<.03);if(P.length>3){const wAt=t=>W*mix(1.04,.58,smooth(.15,1,t))*smooth(-.06,.05,t),e=P[P.length-1],T=unit(sub(e,P[P.length-3])),rb=h.ribbon||'none',C=ctx.fig.chest.front,col=h.ribbonCol||h.trim?.col||({narrow:'#7a2f2b',broad:'#a5322a',flowers:'#e9dfcf',gold_drops:'#c39a45'})[rb]||'#3b2a22',cloth=h.trim?.name||'silk';place(b,cords(ctx,{...h,coil:w.coil},[{pts:P,w:wAt,kind:'plait',out:over?C:mul(C,-1),tail:(rb==='broad'?.12:.34)*S,rhythm:1.5}],{name:'one',max:15000,cover:1.6,wild:.6,shine:mix(.13,.05,w.coil)}));const tieAt=add(e,T,-.05*S);b.meshes.push(tieRound(ctx,tieAt,T,wAt(1)*.44,(rb==='broad'?.16:.08)*S,ctx.fabric(cloth,{col,id:31})));if(rb==='narrow')b.meshes.push(...SI.women.bow(ctx,add(tieAt,C,wAt(1)*.45),C,add(mul(T,-1),[0,1,0],1.4),.40*S,col,{tails:1.1,band:.22,fabric:cloth}));if(rb==='broad'){/* a flat band, folded once and hanging in two long ends */const X=unit(cross([0,1,0],C)),mat=ctx.fabric(cloth,{col,id:31}),bw=Math.max(.26,W*.95),at=add(tieAt,C,wAt(1)*.5+.02);for(const s of[-1,1]){const rows=[];for(let i=0;i<=12;i++){const t=i/12;rows.push([...Array(7).keys()].map(j=>{const v=j/6-.5;return add(add(add(at,X,s*(.02+.09*t)*S+v*bw*mix(.35,1,smooth(0,.25,t))),[0,-1,0],t*.95*S-(i===12?Math.abs(v)*.10*S*s:0)),C,.02*Math.sin(t*5+v*3+s)+.012*s+.01)}))}b.meshes.push(SI.thicken(SI.grid(rows,{mat}),.008))}b.meshes.push(...SI.women.bow(ctx,at,C,[0,1,0],.62*S,col,{tails:0,band:.42,fabric:cloth}))}
  if(rb==='flowers'){const Q=SI.resample(P,60),r=ctx.rnd('flowers');for(let i=6;i<58;i+=6){const t=i/59,s=(i/6)%2?1:-1,at=add(add(Q[i],over?C:mul(C,-1),wAt(t)*.42),ctx.fig.chest.right,s*wAt(t)*.18);b.meshes.push(...blossom(ctx,at,over?C:mul(C,-1),(.085+.03*r())*S,(i/6)%3===0?(h.trim?.col2||'#c9574a'):col,r()*TAU))}}
  if(rb==='gold_drops'){const Q=SI.resample(P,60),m=ctx.fabric('metal',{col:h.metal?.col||'#c39a45',id:31}),O=over?C:mul(C,-1);for(let i=8,k=0;i<58;i+=7,k++){const t=i/59,at=add(Q[i],O,wAt(t)*.40),a=unit(add(O,[0,.15,0]));b.meshes.push(SI.button(at,a,.075*S,.45,m),SI.button(add(at,[0,-1,0],.12*S),a,.038*S,.8,m))}}}
 b.strands.push(...fringeOf(ctx,h,w,fr));b.strands=b.strands.filter(Boolean);return b}
/* A small blossom: five petals round a yellow middle. */
const blossom=(ctx,at,out,R,col,a0=0)=>{const N=unit(out),A=unit(cross([0,1,0],N)),B=cross(N,A),mat=ctx.fabric('silk',{col,id:31}),ms=[];for(let k=0;k<5;k++){const a=a0+k/5*TAU,D1=add(mul(A,Math.cos(a)),B,Math.sin(a)),D2=cross(N,D1),rows=[];for(let i=0;i<=4;i++){const t=i/4;rows.push([...Array(5).keys()].map(j=>{const v=j/4*2-1,wd=R*.42*Math.sin(clamp(t*.85+.12)*PI)**.7;return add(add(add(at,D1,R*(.12+.88*t)),D2,v*wd),N,R*(.10+.22*t*t+.10*v*v))}))}ms.push(SI.grid(rows,{mat}))}ms.push(SI.button(add(at,N,R*.08),N,R*.24,.7,ctx.fabric('wool',{col:'#c99a35',id:31})));return ms}
/* Long hair worn down. The length is the length of a hair from the crown; what grows lower ends at the same line. */
/* Curls that hang: every guide line becomes a spring. Its hairs are short pieces laid end to end in the same turn, so that they read as one curl. rad, pitch dm; puff: how far the mass stands off. */
const corkscrews=(ctx,h,guide,{rad,pitch,per=5,puff=.1,combed=false,name='springs'})=>{const HD=head(ctx),S=HD.S,r=ctx.rnd(name),K0=guide.K,G=guide.P,N=G.length/4/K0,K=combed?36:22,P=new Float32Array(N*K*4),ink=SI.ink.book(N),hat=ctx.covers.length>0;let m=0,most=1
 for(let i=0;i<N;i++){let pts=[],l=0;for(let k=0;k<K0;k++){const j=(i*K0+k)*4,p=[G[j],G[j+1],G[j+2]];if(k){const e=len(sub(p,pts[pts.length-1]));if(e<1e-4||combed&&e>.32*S)break;l+=e}pts.push(p)}if(pts.length<4||l<.15)continue
  const lay=Math.pow(r(),.6),w1=r()*TAU,w2=r()*TAU,sway=(.035+.05*r())*S*(combed?.45:1),off=puff*S*(lay*1.15-.10);let Q=SI.resample(pts,K);for(let k=0;k<K;k++){const p=Q[k],o=sub(p,HD.c),zf=dot(o,HD.F)/S,d=unit(add([o[0],Math.max(-.1*S,o[1])*.8,o[2]],HD.F,-S*Math.max(0,zf)*.9*smooth(.3,-.1,dot(o,HD.U)/S-.3))),aa=k/(K-1)*l,sw=smooth(.1,.8,aa),face=smooth(.35,.75,dot(o,HD.F)/S)*smooth(.35,.1,dot(o,HD.U)/S);Q[k]=add(add(p,d,(off*mix(.35,1,smooth(.2,1.5,aa))*smooth(0,.3,aa)+Math.sin(aa/S*3.1+w1)*sway*sw)*(1-.6*face)),HD.R,Math.sin(aa/S*2.3+w2)*sway*sw*(1-face))}
  if(hat){/* a curl that springs off the head would stand outside the hood that lies over it: what counts is the head below */const under=p=>ctx.covered(onSkin(ctx,unit(HD.local(p)),.02))>-.02;Q=Q.filter(p=>ctx.covered(p)<.01&&!(dot(sub(p,HD.c),HD.U)>-.35*S&&under(p)));if(Q.length<4)continue;Q=SI.resample(Q,K);l*=Q.length/K}most=Math.max(most,l/(pitch*S));for(let k=0;k<K;k++){const j=(m*K+k)*4;P[j]=Q[k][0];P[j+1]=Q[k][1];P[j+2]=Q[k][2];P[j+3]=.0026*(k===K-1?.4:1)}SI.ink.note(ink,m,normal(r)*.6,normal(r),normal(r)*.9,mix(.30,.95,lay),l,i*.31);m++}
 return inked(ctx,h,setOf(P,K,ink,m,{kids:26,segs:Math.round(clamp(most*11,combed?86:40,230)),spring:[rad*S*1.05,pitch*S,.34,.04],fan:[rad*.30*S,rad*.37*S,rad*.44*S,.22],deep:1,fly:combed?0:mix(.05,.001,smooth(.028,.073,rad)),thin:.95,vary:.42,swell:rad*S*.85}),{shine:.09,lift:1})}
const downField=({part,back=.42,away=1.5,fade=.45,down=.5,guard=2.4,tuck})=>{const W=unit([0,.93,-.36]),K=[-1,1].map(s=>unit([s*.74,-.40,-.54])),kn=K.map(k=>SI.women.toKnot(k,{part,free:true,away:1.1,fade:.25,drop:.25,dropTo:0}));return $('field.coily downField',{tuck,kn,W,part,fade,away,back,guard,down},(x,y,z,q,V)=>{if(tuck&&q.tuck){kn[(q.side??(q.x>0?1:-1))>0?1:0](x,y,z,q,V);return}const d=x*W[0]+y*W[1]+z*W[2];let a=x*d-W[0],b=y*d-W[1],c=z*d-W[2];const l=Math.hypot(a,b,c)||1;a/=l;b/=l;c/=l;if(part){const f=part.zone(y,z),e=Math.exp(-Math.abs(part.side(x,z))/fade);a+=q.side*away*e*f;c-=(back+.25*e)*smooth(-.1,.6,z)*f}else{/* no parting: combed back from the brow, then down */const k=smooth(-.35,.55,z)*smooth(.05,.55,y);a=mix(a,x*.9,k);b=mix(b,.25,k);c=mix(c,-1.35,k)}c-=back*smooth(.25,.85,z)*smooth(.10,.45,Math.abs(x));c-=guard*smooth(.50,.80,z)*smooth(.62,.34,y)*smooth(.05,.3,Math.abs(x));b-=down*smooth(.6,-.1,y);V[0]=a;V[1]=b;V[2]=c})}
// The hanging part has passed the ear. Carry the loose ends and
// the outer turns of the curls through the same channel as the comb.
function behindRim(g,HD,hair,gathered=false){
 if(!g?.P)return g
 const {P,K}=g,{c,R,U,F,S}=HD
 // Short edge hairs cannot reach behind the ear. Leave them at
 // their roots. Otherwise the tuck stretches them into long spikes.
 let pull=0,start,sweep,reach,loft,feather
 const depth=clamp(hair.ear_fill_mm??13,0,20)*.01,tight=clamp(hair.ear_tight??.72)
 for(let j=0;j<P.length;j+=4){
  const k=j/4%K
  if(!k){
   const t=j+4*(K-1)
   start=HD.localAt(P,j)
   reach=Math.hypot(P[t]-P[j],P[t+1]-P[j+1],P[t+2]-P[j+2])/S
   pull=gathered?0:smooth(.19,.62,reach)
   // Keep neighbouring locks at slightly different distances from
   // the scalp. At one depth they merge into a single dark ribbon.
   loft=.014*Math.sin(28*start[1]+13*start[2])+.009*Math.sin(j*.773)
   feather=smooth(.08,-.16,start[1]/S)*smooth(-.02,.21,start[2]/S)*smooth(.50,.68,Math.abs(start[0])/S)
   P[j+3]*=1-.78*feather
   sweep=smooth(.44,.67,Math.abs(start[0])/S)*smooth(.40,.04,start[1]/S)*smooth(-.14,.12,start[2]/S)
   continue
  }
  // Lead the side section along the scalp. Even the short hairs
  // follow the turn above the rim before the long lengths fall.
  if(sweep>0){
   const u=k/(K-1),d=u*reach
   P[j+3]*=1-.78*feather*smooth(.90,.20,d)
   const w=sweep*smooth(1.02,.52,d)*(gathered&&reach>.49?smooth(.96,.50,u):1)
   if(w>0){
    const z=start[2]/S-d,t=smooth(0,.27,d)
    const y=mix(start[1]/S,.115-depth+.40*start[1]/S+loft,t)-.43*smooth(-.23,-.65,z)
    const x=start[0]/S,r=Math.hypot(x,y,z)||1
    const a=HD.skin(x/r,y/r,z/r)+(.078-.048*tight+loft)*S*smooth(0,.09,d)
    const aim=HD.world(x/r,y/r,z/r,a)
    for(let b=0;b<3;b++)P[j+b]=mix(P[j+b],aim[b],w)
    if(w>.99)continue
   }
  }
  if(!pull)continue
  const x=(P[j]-c[0])/S,y=(P[j+1]-c[1])/S,z=(P[j+2]-c[2])/S
  const h=x*U[0]+y*U[1]+z*U[2]
  if(h>.34||h< -1.65)continue
  const side=Math.abs(x*R[0]+y*R[1]+z*R[2]),front=x*F[0]+y*F[1]+z*F[2]
  if(side<.35||front< -1.02)continue
  const a=smooth(.35,.68,side)*smooth(.34,.035,h)*smooth(-1.65,-.91,h)*smooth(-.64,-.22,front)*smooth(0,2.4,k)
  const back=S*a*Math.max(0,front+.46)*(1-sweep*smooth(.88,.52,k/(K-1)*reach))
  const near=smooth(-1.09,-.58,front)*smooth(.15,-.34,h)*smooth(-1.72,-1.05,h)*smooth(0,2.4,k)
  const inward=Math.max(.86*Math.max(0,side-.73)*near,Math.max(0,side-1.01)*smooth(.30,-.03,h))*S*Math.sign(x*R[0]+y*R[1]+z*R[2])
  for(let d=0;d<3;d++)P[j+d]-=pull*(F[d]*back+R[d]*inward)
 }
 return g
}
STYLES.h_long=(ctx,h)=>{const L=cm(h.length_cm,35),curl=clamp(h.curl??h.coil??.1),tied=h.tied||'none',fr=h.fringe_cm||0;
 if(tied==='wrapped_two'||tied==='halfway'&&(h.in_front||'both')!=='none'){const o=STYLES.h_two_plaits(ctx,{...h,coil:curl,length_cm:Math.max(12,(L-1.55)*10),front:(h.in_front||'both')!=='none',wrap:tied==='wrapped_two'?(h.wrap||'cloth'):'none',loose:true,part:'centre'});return o}
 const w=dress(ctx,{...h,coil:curl},{nape:tied==='none'?0:.10}),{HD,S}=w,C=ctx.fig.chest,where=h.part||'centre',part=where==='none'?null:{...zigzag(ctx,where),zone:$('two.coily h_long zone',{},(y,z)=>smooth(-.57,-.35,z)*smooth(-.1,.25,y))},floor=1.70-L,short=L<1.7,inF=h.in_front||'both',yaw=(ctx.spec.pose?.turn||0)+(ctx.spec.pose?.yaw||0),one=yaw>0?1:-1
 if(tied==='nape'||tied==='low_loop'||tied==='halfway'){const K=unit([0,-.44,-.90]),v0=lie(w,part,.06,.03),F=SI.women.toKnot(K,{part,away:1.5,fade:.30,drop:.40,dropTo:0,free:true}),b=combed(ctx,h,w,part,wisps(S,{name:'tied',skip:noFringe(h,fr),field:F,len:$('hair.coily h_long len',{K,S},q=>(Math.acos(clamp(q.x*K[0]+q.y*K[1]+q.z*K[2],-1,1))*1.02+.16)*.9*S),stop:$('height.coily h_long stop',{K},(x,y,z)=>x*K[0]+y*K[1]+z*K[2]>.985),height:$('height.coily h_long',{v0},(x,y,z)=>v0(x,y,z)*passEar(x,y,z))})),R=.17*S*Math.sqrt(w.thick),rest=Math.max(.35,L-1.35)*S,cloth=ctx.fabric('wool',{col:h.trim?.col||'#e2d8c4',id:31}),c=onSkin(ctx,K,.10*S);if(ctx.covers.length&&ctx.covered(c)>.05)return b
  if(tied==='low_loop'){/* the tail is doubled up into a loop and bound in the middle */const len2=clamp(rest*.32,.30*S,.62*S),dn=unit(add(HD.dir(0,-1,0),[0,-1,0],.5)),bk=HD.dir(0,0,-1),side=HD.R;for(const s of[-1,1]){const p=[];for(let i=0;i<=16;i++){const a=i/16*PI;p.push(add(add(add(c,dn,-.12*S+len2*(1-Math.cos(a))*.5*1.2),side,s*(.05+.12*Math.abs(Math.cos(a)))*S),bk,(.03+.10*Math.sin(a))*S))}b.strands.push(hank(ctx,h,w,p,t=>R*(.60+.35*Math.cos(t*TAU)),{name:'loop'+s,n:3400,cover:.6}))}const mid=add(add(c,dn,-.12*S+len2*.6),bk,.09*S);b.meshes.push(tieRound(ctx,mid,dn,R*.92,.17*S,cloth))}
  else{const over=inF==='one',ln=lineDown(ctx,over?-one:.02,K,rest,R*.8,over);let P=hang(ctx,[ln],{steps:36,stiff:.35,gap:.012})[0];const tt=tied==='halfway'?.5:.02,Q=SI.resample(P,40),at=Q[Math.round(tt*39)+1],T=unit(sub(Q[Math.round(tt*39)+2],Q[Math.round(tt*39)]));b.strands.push(hank(ctx,h,w,P,t=>R*(tied==='halfway'?mix(1.35,.62,Math.exp(-(((t-.5)/.12)**2))):mix(.62,1.05,smooth(0,.3,t)))*mix(1,.7,smooth(.6,1,t)),{n:7000,flat:[1.3,.75]}));b.meshes.push(tieRound(ctx,at,T,R*.66,.09*S,cloth))}
  b.strands.push(...fringeOf(ctx,h,w,fr));b.strands=b.strands.filter(Boolean);return b}
 const tuck=!!h.tucked,v0=lie(w,part,mix(.075,.13,curl),.05,tuck?0:.04),loose=short||inF==='none'?0:clamp(h.loose??.45*smooth(.12,.45,curl)),ear=$('spot.coily here 6',{},(x,y,z)=>.045*Math.exp(-2*(1-(Math.abs(x)*.985-y*.12+z*.03))/.10)),n2=ctx.noise,never=inF==='none'||tuck&&inF!=='both',single=inF==='one',fwd=$('hair.coily forward',{never,single,one,loose,n2,tuck},q=>{const s=q.side??(q.x>0?1:-1);return never?false:single&&s!==one?false:q.z>-.02-.20*loose*q.lk+(n2(q.x*5,q.y*5+q.z*5)-.5)*.3||tuck&&q.z>-.35})
 const o={name:'down',K:short?14:Math.round(mix(18,27,smooth(3,7,L))),count:short?Math.round(mix(27000,16000,smooth(.4,1.5,L))):Math.round(mix(20000,16000,smooth(3,7,L))),...(short?{cap:mix(.25,.8,smooth(.4,1.6,L))}:{}),...(h.grey>.05&&h.grey<.8?{width:.0025}:{}),clump:.26,wander:.16+.2*curl,ears:!tuck,rise:short?mix(.05,.12,smooth(.4,1.5,L)):.12,pile:.14,gap:.02,stiff:.55,taper:.85,ragged:short?.25:mix(.18,.42,loose),skip:noFringe(h,fr),field:downField({part,tuck,back:fr?.25:.42}),height:$('height.coily h_long 2',{v0,tuck,ear},(x,y,z,q)=>{const v=v0(x,y,z);return tuck?v*passEar(x,y,z):v+ear(x,y,z)}),
  setup:$('setup.coily h_long',{n2,loose,tuck,fwd},q=>{q.e0=undefined;q.lk=clamp((n2(q.x*8+50,q.z*8+q.y*6)-.5)*2.2+.5)/* one lock of loose hair and the next part ways: each ends, turns and falls in its own place */;q.j=(n2(q.x*6+20,q.z*6+3)-.5)*.22+(q.r-.5)*.10+loose*(q.lk*1.15-.35);q.tuck=tuck&&q.z>-.30;q.fwd=fwd(q);q.aim=mix(.12,.85,smooth(-.1,.75,q.z))+(q.r-.5)*.16}),
  release:$('height.coily h_long release',{},(x,y,z,q,s)=>q.tuck?(y<-.18&&z<-.20&&s>.05)||y<-.42:y<.04&&s>.03),
  fall:$('hang.coily h_long fall',{HD,S,C,loose},(p,q,s,V)=>{const c=HD.c,dy=(c[1]-p[1])/S;if(dy>.45){const rx=p[0]-c[0],rz=p[2]-c[2],lx=(rx*C.right[0]+rz*C.right[2])/S,lz=(rx*C.front[0]+rz*C.front[2])/S,sd=lx>0?1:-1,g=smooth(.45,.9,dy)*smooth(2.4,1.7,dy),ff=q.fwd?1.1*smooth(q.aim,q.aim-.4,lz):-1.3*smooth(-.85,-.35,lz),li=-1.5*smooth(q.fwd?.72-.3*q.aim+loose*(.62*q.lk-.22):.50,1.10+.30*loose*q.lk,Math.abs(lx))*(1-.45*loose);for(let k=0;k<3;k++)V[k]+=(C.front[k]*ff+C.right[k]*sd*li)*g;if(loose){const a=loose*smooth(.5,1.1,dy),w1=a*(.42*Math.sin(dy*3.3+q.lk*23)+.30*Math.sin(dy*7.1+q.lk*47)),w2=a*.26*Math.sin(dy*5.2+q.lk*31);for(let k=0;k<3;k++)V[k]+=C.right[k]*w1+C.front[k]*w2}}}),
  floor:short?null:$('hair.coily h_long floor',{floor},q=>floor+q.j),len:$('hair.coily h_long len 2',{floor,short,ctx,L,S},q=>{const all=Math.max(0,Math.asin(clamp(q.y,-1,1)))*.98+Math.abs(q.z)*.12+.20-floor-q.j+Math.min(0,q.y)*.9;return Math.max(short&&ctx.covers.length&&ctx.covered(q.at)<-.30?/* below a brim not all of one length */L*(.22+.68*q.r):.10,short?Math.min(L*(.82+.3*q.r),all+.12):all+.12)*S*1.04})}
 const wavy=smooth(.08,.5,curl),tight=curl>.47;let b;if(!tight)b=combed(ctx,h,w,part,{...o,wave:.075*wavy*(1+.55*loose),waveSize:mix(1.05,.62,wavy)*(1-.20*loose),waveMix:.42,curl:.022*smooth(.42,.62,curl),curlSize:.34,frizz:.08+.4*curl+.14*loose});
 else{/* hundreds of springy curls over a dark, loose under-layer; tighter curls stand further out */
  b=combed(ctx,h,w,part,{...o,K:15,count:8000,frizz:.35,clump:.7,clumps:300,wave:.035,waveSize:.5,curl:.03,curlSize:.25});const k=smooth(.45,1,curl),guide=SI.women.comb(ctx,h,{K:16,...o,part,name:'ringlets',count:Math.round(mix(330,470,k)*(short?1.15:1)),clump:0,wander:.5,layer:null,weight:$('weight.coily h_long',{fr},(p,e)=>smooth(-.01,.06,e)*(fr&&p[2]>1&&p[1]>7.75?0:1)),setup:$('setup.coily h_long 2',{part,o},q=>{if(part)q.side=part.side(q.x,q.z)>=0?1:-1;o.setup(q)})});
  b.strands.push(corkscrews(ctx,h,tuck&&never?behindRim(guide,HD,h):guide,{rad:mix(.098,.034,k),pitch:mix(.42,.105,k),puff:mix(.07,.34,k)*smooth(.6,2,L+.3)}))}
 b.strands=b.strands.map(g=>clearThroat(ctx,tuck&&never?behindRim(g,HD,h):g,tuck&&never)); b.strands.push(...fringeOf(ctx,h,w,fr));b.strands=b.strands.filter(Boolean);return b}

/* ---------- 14. Beards ---------- */
/* Hair of the face: colour and grey follow the head. */
const beardHair=(ctx,b)=>{const h=ctx.spec.hair||{};return{...h,...b,col:b.col||h.col||'#17110e',grey:b.grey??clamp((h.grey??0)*1.05),greyCol:b.greyCol||h.greyCol,coil:b.coil??h.coil??(/^h_(coily|cornrows|threaded)$/.test(h.style)||b.style==='b_coily'?1:undefined)}}
BEARDS.b_coily=(ctx,b)=>{const h=beardHair(ctx,b),{cheekHair,chinHair,throatHair,lipHair}=SI.beardParts,shape=b.shape||'natural',Lc=cm(b.length_cm,1.5),L=Math.min(Lc,.4+Math.max(0,Lc-.4)*.36)/* a long coily beard draws itself together */,sharp=shape==='sharp_line'||shape==='trimmed',full=shape==='full',n=ctx.noise,f=ctx.fig,HD=head(ctx),young=smooth(16,28,ctx.age),coil=h.coil??1,strands=[],meshes=[];
 const thin=b.thick!=null?clamp(1.15-1.5*b.thick):.45*smooth(1.6,.9,Lc)*(shape==='sharp_line'?.4:1)/* a short beard that nobody trimmed close stands open on the cheek: islands of hair, skin between them, no drawn edge */;
 const dens=(x,y,z)=>{if(y>7.32||y<5.75)return 0;let d=Math.max(cheekHair(x,y,z,{low:shape==='sharp_line'?.75:shape==='trimmed'?.5:full?.0:.30},n),chinHair(x,y,z,true),throatHair(x,y,z,{throat:full?5.96:6.10}));if(sharp)d=smooth(.30,mix(.42,.80,thin),d);else d*=mix(.70,1,n(x*9+20,y*9+z*5));if(thin>.02)d*=mix(1,smooth(.36,.60,n(x*8+31,y*8+z*7)*.7+n(x*19+3,y*19+z*17)*.3),thin*mix(.45,1,smooth(6.42,6.72,y)));return d*mix(.55,1,young)},at=$('spot.coily here 8',{dens},(x,y,z)=>dens(x,y,z)*.16-.035),reg=region(ctx,at,5.8,.034)
 const down=q=>{const u=smooth(6.30,6.12,q.rest[1]),fr=smooth(.9,1.35,q.rest[2]),lip=smooth(6.40,6.50,q.rest[1])*smooth(1.2,1.35,q.rest[2]);return unit(add(add(add(q.n,[0,-1,0],mix(.30,.75,smooth(.3,1.5,L))*(1-.35*lip)),HD.F,.35*u*fr),HD.R,-Math.sign(q.x)*.10))}
 const ln=q=>{const[x,y,z]=q.rest,chin=smooth(.62,1.32,z),up=smooth(7.10,6.62,y),lip=smooth(6.44,6.52,y)*smooth(1.15,1.3,z),ax=Math.abs(x);let l=mix(Math.min(L*.42,.24),L,chin)*mix(.25,1,up)*mix(1,.35,lip)*mix(1,.72,smooth(6.2,6.05,y));if(full)l*=mix(1,1.18,chin);if(shape==='trimmed')l=Math.min(l,L*.85);return l*HD.S*(1+(n(x*8,y*8+z*8)-.5)*(sharp?.12:.55)+(n(x*19+4,y*19+z*17)-.5)*(sharp?.10:.45))*mix(.45,1,young)}
 const m=mass(ctx,h,{name:'beard',reg,len:ln,grow:down,coil,fine:Math.min(.012+L*.03,.026),clump:mix(.55,.35,smooth(.5,3,L))*smooth(.0,.12,L),stray:sharp?.05:.09,fluff:sharp?.04:.075,cover:L<.12?1.3:2.1,crisp:sharp,flat:L<.25,id:4,max:20000,weight:q=>mix(.35,1,smooth(-.03,.06,q.d))});meshes.push(...m.meshes);strands.push(...m.strands)
 shadeSkin(ctx,h,$('spot.coily here 9',{dens},(x,y,z)=>dens(x,y,z)*.2-.10),.50*(1-.5*thin),.09,5.8)
 if(b.moustache!==false){const L2=Math.min(.16,Math.max(.03,L*.45))*mix(.5,1,young),a2=(x,y,z,nn)=>lipHair(x,y,z,nn,{out:.36,gap:.006})*.14-.035,r2=region(ctx,$('grow.coily here 2',{a2},(x,y,z,nn)=>y>6.5&&y<6.9?a2(x,y,z,nn):-9),6.45,.034),m2=mass(ctx,h,{name:'lip',reg:r2,len:q=>L2*HD.S*mix(1,.8,smooth(.1,.3,Math.abs(q.rest[0]))),grow:q=>unit(add(add(q.n,[0,-1,0],.25),HD.R,Math.sign(q.x)*.5)),coil,fine:.012+L*.03,clump:.35,stray:.03,fluff:.02,cover:1.9,flat:true,id:4,reach:.08,max:7000});meshes.push(...m2.meshes);strands.push(...m2.strands)}
 return{meshes,strands}}
BEARDS.b_chin_only=(ctx,b)=>{const h=beardHair(ctx,b),HD=head(ctx),S=HD.S,form=b.form||'natural',L=cm(b.length_cm,form==='tube'?6:3)*S,coil=h.coil??.2,f=ctx.fig,out={meshes:[],strands:[]};
 if(form==='tube'){/* Egypt: a false or cased beard, a firm plaited tube held by a strap along the jaw */const A=f.near([0,6.17,1.44]).at,U=HD.U,F=HD.F,a=add(A,U,.05*S),dir=unit(add(mul(U,-1),F,.10)),m=Math.max(16,Math.round(L/.018)),rows=[],ribs=L/(.10*S);for(let i=0;i<=m;i++){const t=i/m,c=add(a,dir,t*L),rx=mix(.150,.185,t)*S*(i===0?.7:1)*(i===m?.86:1),rz=mix(.115,.140,t)*S*(i===0?.7:1)*(i===m?.86:1);rows.push([...Array(28).keys()].map(j=>{const q=j/28*TAU,ch=Math.abs(((q/TAU*8)%1)*2-1),u=Math.sin((t*ribs+ch*.45)*TAU),k=1+.035*u;return add(add(c,HD.R,Math.cos(q)*rx*k),F,Math.sin(q)*rz*k)}))}const col=b.tubeCol||h.trim?.col||h.col||'#1a1513',mat=b.trim?ctx.fabric(b.trim.name||'linen',{...b.trim,id:31}):{kind:'linen',col:linear(col).map(v=>Math.max(.006,v)),shine:.18,rough:.6,id:31},body=SI.grid(rows,{closed:true,mat}),end=a2=>a2;out.meshes.push(body);const c1=add(a,dir,L),cap=[...Array(5).keys()].map(i=>{const k=.86*Math.cos(i/4*PI/2);return[...Array(28).keys()].map(j=>{const q=j/28*TAU;return add(add(add(c1,dir,.02*S*Math.sin(i/4*PI/2)),HD.R,Math.cos(q)*.185*S*k),F,Math.sin(q)*.140*S*k)})});out.meshes.push(SI.grid(cap,{closed:true,mat}));
  for(const s of[-1,1]){const P=[[.13,6.17,1.42],[.30,6.24,1.24],[.46,6.36,1.02],[.58,6.55,.82],[.66,6.80,.72],[.70,7.05,.70],[.72,7.30,.68]].map(([x,y,z])=>{const q=f.near([s*x,y,z]);return add(q.at,q.n,.012)});out.meshes.push(SI.tube(SI.resample(P,40),.016*S,{sides:6,mat}))}return out}
 if(coil>.5){const Lc=L/S,L1=Math.min(Lc,.4+Math.max(0,Lc-.4)*.5)*S,{chinHair,throatHair}=SI.beardParts,wide=form==='pointed'?.20:form==='goatee'?.19:.27,dens=$('spot.coily here 10',{chinHair,throatHair,wide},(x,y,z)=>{if(y>6.56||y<5.95||z<.95)return 0;return Math.max(chinHair(x,y,z,false),throatHair(x,y,z,{throat:6.10})*smooth(1.2,1.32,z))*smooth(wide+.05,wide-.04,Math.abs(x))}),reg=region(ctx,$('spot.coily here 11',{dens},(x,y,z)=>dens(x,y,z)*.16-.035),5.9,.034),long=smooth(.3,.9,L1);const m=mass(ctx,h,{name:'chin',reg,id:4,coil,fine:Math.min(.013+L*.03,.025),clump:.4,cover:2.6,stray:.05,fluff:.04,max:12000,len:q=>{const[x,y,z]=q.rest,c=Math.exp(-((x/(wide*mix(1.1,.62,form==='pointed'?1:.3)))**2)),lip=smooth(6.40,6.50,y);return L1*mix(1,.30,lip)*mix(form==='pointed'?.16:.45,1,c)*mix(1,.8,smooth(6.2,6.05,y))},grow:q=>{const[x]=q.rest;return unit(add(add(mul(q.n,mix(1,.45,long)),[0,-1,0],mix(.45,1.15,long)),HD.R,-x*mix(.2,form==='pointed'?1.9:1.0,long)))}});out.meshes.push(...m.meshes);out.strands.push(...m.strands);shadeSkin(ctx,h,$('spot.coily here 12',{dens},(x,y,z)=>dens(x,y,z)*.2-.10),.45,.09,5.9);return out}
 const Lr=L/S,wide=form==='goatee'?.19:form==='pointed'?.20:.25,tip=6.14-Lr;return SI.beardParts.grow(ctx,{thick:.5,...b,col:h.col,grey:h.grey,greyAt:h.greyAt,greyCol:h.greyCol,length:1},{lip:null,chin:true,chinWide:wide,throat:{throat:6.12},len:$('flat.coily beard',{Lr},()=>Lr*1.12+.10),high:mix(.08,.16,smooth(.2,1,Lr)),K:Lr>.8?20:14,shape:$('high.coily here',{tip,form,wide},(r,g)=>{const t=clamp((6.30-r[1])/(6.30-tip)),ww=form==='pointed'?mix(wide+.03,.02,Math.pow(t,1.15)):form==='goatee'?mix(wide+.02,.07,t*t):mix(wide+.02,.10,t*t);return Math.min((r[1]-tip)*2+(g.a-.6)*.18,(ww-Math.abs(r[0]))*2.6+(g.b-.5)*.10)}),count:Math.round(mix(6000,9500,smooth(.3,1.4,Lr))),wisps:900,wave:mix(.15,.5,coil*2),curl:coil,lock:.55,ragged:.45,sag:.25})}

/* ---------- registering ---------- */
SI.coily={head,scalp,behindRim,region,mass,edges,paint,cords,hang,layRows,drawnIn,knot,styles:STYLES,beards:BEARDS,edgeMap,onSkin,setOf,inked,curlTile,shadeSkin,mean,framesOf,lengthOf,windRound,tassel,corkscrews,hangs:hang,lineDown}
const put=()=>{SI.hairstyles=Object.assign(SI.hairstyles||{},STYLES);SI.beardstyles=Object.assign(SI.beardstyles||{},BEARDS)};put()
}
