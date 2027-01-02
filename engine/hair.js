/* Hair as strands. SI.groom grows them from the skin; SI.lock lays them along a curve (ringlets, plaits, buns, queues).
   A style is SI.hairstyles[name] = (ctx, o) => ({strands:[...], meshes:[...]}); spec.hair = {style, col:'#hex', grey 0..1, thick 0..1, wave 0..1, curl 0..1, ...}. */
{
const {add,sub,mul,dot,cross,unit,len,lerp,clamp,mix,smooth,normal,linear}=SI
SI.hairstyles??={};SI.beardstyles??={}
/* Grow hair. o: {
     count, K (points per strand, 8..20), length dm or fn(root), width half-width in dm (.0035 fine .. .007 coarse),
     region(rest,n) -> 0..1 how much hair grows there (standard-head coordinates, see standard-head.png),
     flow(q) -> direction the hair is combed; q {t 0..1 along, p, root:{at,n,rest,az,el}, up,front,right (head axes)},
     lift(t,root) -> distance from the skull in dm, or null to leave it free, hold 0..1 how strongly it follows that,
     gravity, stiff 0..1 (keeps its direction), curl, curlSize dm, wave, waveSize dm, frizz, clump 0..1, clumps (number), taper, keep(p) optional filter } */
SI.groom=(ctx,o)=>{const set=SI.again(()=>groomed(ctx,o));return set.ink?SI.ink.done(set,o.tint||{}):set}
const groomed=(ctx,o)=>{const{fig}=ctx,r=ctx.rnd('groom'+(o.name||'')),src=fig.p,R=fig.rest,N=fig.n,idx=fig.idx,K=o.K||14,H=fig.head,area=[],tri=[];let sum=0
 for(let i=0;i<idx.length;i+=3){const a=idx[i],b=idx[i+1],c=idx[i+2],ry=(R[a*3+1]+R[b*3+1]+R[c*3+1])/3;if(ry<5.6)continue;const d=o.region([(R[a*3]+R[b*3]+R[c*3])/3,ry,(R[a*3+2]+R[b*3+2]+R[c*3+2])/3],[N[a*3],N[a*3+1],N[a*3+2]]);if(d<=0)continue;const u=[src[b*3]-src[a*3],src[b*3+1]-src[a*3+1],src[b*3+2]-src[a*3+2]],v=[src[c*3]-src[a*3],src[c*3+1]-src[a*3+1],src[c*3+2]-src[a*3+2]];sum+=len(cross(u,v))*d;area.push(sum);tri.push(i)}
 const n=o.count||12000,P=new Float32Array(n*K*4),I=SI.ink.book(n);let m=0;if(!tri.length)return{P:P.subarray(0,0),K,col:new Float32Array(0),mat:{kind:'hair'}}
 const c0=ctx.skullCentre,rootAt=()=>{const s=r()*sum;let lo=0,hi=area.length-1;while(lo<hi){const q=(lo+hi)>>1;if(area[q]<s)lo=q+1;else hi=q}const i=tri[lo];let u=r(),v=r();if(u+v>1){u=1-u;v=1-v}const w=[1-u-v,u,v],g=(A)=>[0,1,2].map(k=>w[0]*A[idx[i]*3+k]+w[1]*A[idx[i+1]*3+k]+w[2]*A[idx[i+2]*3+k]);const at=g(src),d=unit(sub(at,c0));return{at,n:unit(g(N)),rest:g(R),az:Math.atan2(dot(d,H.right),dot(d,H.front)),el:Math.asin(clamp(dot(d,H.up),-1,1))}}
 const grow=(root,rr)=>{const L=typeof o.length==='function'?o.length(root):o.length||1,pts=[root.at],st=L/(K-1),sh=ctx.solid;let p=add(root.at,root.n,.004),dir=unit(add(root.n,o.flow({t:0,p,root,...H}),1.5));for(let k=1;k<K;k++){const t=k/(K-1);let want=o.flow({t,p,root,...H});dir=unit(add(mul(dir,o.stiff??.35),unit(want),1-(o.stiff??.35)));dir=unit(add(dir,[0,-1,0],(o.gravity??.0)*t));p=add(p,dir,st);const lift=o.lift?.(t,root),d=sh.at(...p),need=lift??.01;if(d<need){p=add(p,sh.out(...p),(need-d)*(lift==null?1:.9))}else if(lift!=null){const hold=o.hold??.5;p=add(p,sh.out(...p),(lift-d)*hold)}pts.push(p)}return pts}
 // Clumps: some strands lead, the others lean towards the nearest leader as they go.
 const lead=[],hat=ctx.covers.length>0;if(o.clump)for(let i=0;i<(o.clumps||Math.round(n/60));i++){const q=rootAt();lead.push({q,pts:grow(q,r),ph:r()*6.28})}
 for(let i=0;i<n;i++){const root=rootAt(),pts=grow(root,r);let L0=null;if(lead.length){let bd=1e9;for(const l of lead){const e=(l.q.at[0]-root.at[0])**2+(l.q.at[1]-root.at[1])**2+(l.q.at[2]-root.at[2])**2;if(e<bd){bd=e;L0=l}}}
  const ph=L0?L0.ph:r()*6.28,own=r()*6.28,fz=(o.frizz||0)*normal(r)*.5,fy=(o.frizz||0)*normal(r)*.5,w=(o.width||.0045)*(.75+.5*r()),short=o.vary?1-o.vary*r():1;let ok=true,end=0,gone=false;for(let k=0;k<K;k++){const t=k/(K-1)*short,kk=t*(K-1),a=Math.min(K-2,Math.floor(kk)),f=kk-a;let p=lerp(pts[a],pts[a+1],f);if(L0){const l=lerp(L0.pts[a],L0.pts[a+1],f);p=lerp(p,l,(o.clump||0)*smooth(0,.8,t)*.85)}const T=unit(sub(pts[a+1],pts[a])),A=unit(cross(T,Math.abs(T[1])<.95?[0,1,0]:[1,0,0])),Bn=cross(T,A);if(o.wave){const s=t*(o.length?.call?1:(o.length||1))/(o.waveSize||.35)*6.28;p=add(p,A,Math.sin(s+ph)*o.wave*.09*smooth(0,.3,t))}if(o.curl){const s=t*(typeof o.length==='function'?o.length(root):o.length||1)/(o.curlSize||.22)*6.28,q=o.curl*.10*smooth(0,.35,t);p=add(add(p,A,Math.cos(s+ph+own*.12)*q),Bn,Math.sin(s+ph+own*.12)*q)}if(o.frizz){p=add(add(p,A,fz*t*.3+Math.sin(t*9+own)*fz*.03),Bn,fy*t*.3)}const o4=(m*K+k)*4;P[o4]=p[0];P[o4+1]=p[1];P[o4+2]=p[2];P[o4+3]=w*(1-(o.taper??.6)*smooth(.55,1,k/(K-1)));if(hat&&!o.under){/* what grows inside a crown or above a band ends where it goes under it; what grows under a hat is left out */if(!k)gone=ctx.covered(add(p,root.n,.03))>.0;else if(k>1&&!end&&ctx.covered(p)>.0){end=o4-4;ok=ok&&!gone}if(end){for(let c=0;c<3;c++)P[o4+c]=P[end+c];P[o4+3]=0}}if(k&&o.keep&&!o.keep(p,t,root))ok=false}
  if(!ok)continue;SI.ink.note(I,m,normal(r),normal(r),L0?L0.ph/3.14-1:0,.5+.5*r(),len(sub(pts[K-1],pts[0])),SI.ink.across(root.rest[0],root.rest[1]-7.6,root.rest[2]-.5));m++}
 return{P:P.subarray(0,m*K*4),K,ink:I.subarray(0,m*SI.ink.size),mat:{kind:'hair',id:o.id||3,hair:o.hair||{kids:3,fan:[.010,.012,.008,.25],thin:.6,swell:.004}}}}
/* Strands along a curve. points: the middle of the lock; radius dm or fn(t) (flat: [a,b] squash); twist turns over the length; ring: a hollow ringlet that winds this many times.
   plait: number of crossings gives a three-part plait. */
SI.lock=(ctx,points,o={})=>{const r=ctx.rnd('lock'+(o.name||'')+points[0].map(v=>v.toFixed(2))),K=o.K||24,n=o.count||500,path=SI.resample(points,K*2),P=new Float32Array(n*K*4),I=SI.ink.book(n),rad=typeof o.radius==='function'?o.radius:()=>o.radius||.1,F=[];let up=o.up||[0,0,1];for(let i=0;i<path.length;i++){const T=unit(sub(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)]));let A=sub(up,mul(T,dot(up,T)));A=unit(len(A)<1e-4?cross(T,[1,0,0]):A);up=A;F.push([T,A,cross(T,A)])}
 const sq=o.flat||[1,1];for(let i=0;i<n;i++){const a0=r()*6.2832,rr=Math.sqrt(r()),part=i%3,w=(o.width||.0045)*(.75+.5*r()),j0=normal(r)*.03,e=normal(r)*(o.frizz||0)*.05,endT=1-(o.ragged??.05)*r();for(let k=0;k<K;k++){const t=k/(K-1)*endT,x=t*(path.length-1),q=Math.min(path.length-2,Math.floor(x)),c=lerp(path[q],path[q+1],x-q),[T,A,B]=F[q],R=rad(t);let u,v;if(o.ring){const s=t*o.ring*6.2832+(i/n)*1.9,g=R*(.86+.14*rr);u=Math.cos(s)*g;v=Math.sin(s)*g}else if(o.plait){const s=t*o.plait*3.1416+part*2.0944,cx=Math.sin(s)*R*.62,cy=Math.sin(2*s)*R*.36,b=R*.52*rr;u=cx+Math.cos(a0)*b;v=cy+Math.sin(a0)*b}else{const s=a0+(o.twist||0)*t*6.2832;u=Math.cos(s)*R*rr;v=Math.sin(s)*R*rr}const p=add(add(c,A,u*sq[0]+j0*R+e*t),B,v*sq[1]+e*t),z=(i*K+k)*4;P[z]=p[0];P[z+1]=p[1];P[z+2]=p[2];P[z+3]=w*(1-(o.taper??.4)*smooth(.8,1,t))}SI.ink.note(I,i,normal(r),normal(r),(part-1)*.5,.45+.55*rr,1,part*.3)}const set=SI.ink.done({P,K,ink:I,mat:{kind:'hair',id:o.id||3}},o.tint||{});return SI.asRopes?SI.asRopes(set,[{pts:points,w:t=>2*rad(t)*(o.plait?1.1:1),kind:o.plait?'plait':o.ring?'ring':'rope',turns:o.plait?o.plait/2:o.ring||o.twist||0}]):set}
/* Where hair grows on the standard head. line(x) is the front hairline: high 0..1 raises it, temples 0..1 recedes at the sides. */
SI.scalp=({high=0,temples=0,nape=6.62}={})=>([x,y,z])=>{const ax=Math.abs(x),ear=z>.32&&z<.74&&y<7.45&&y>6.8&&ax>.62;if(ear)return 0;const front=7.93+high*.35-ax*ax*.28+temples*.30*smooth(.18,.45,ax);
 if(z>.62){const side=smooth(.52,.70,ax);const edge=mix(front,7.05+.55*smooth(.62,1.05,z),side*(z<1.12?1:smooth(1.36,1.12,z)));return smooth(edge-.03,edge+.06,y)}
 const back=mix(nape,6.95,smooth(.1,.5,z));return smooth(back-.05,back+.08,y)}
/* What is set into dressed hair (combs, pins, flowers, rings at the temples) is worn before the hair exists, so its makers leave a function in ctx.inHair. Each is called once, when the hair is made,
   with {strands, meshes} of the hair, and returns {strands, meshes} of its own (see `later` in wear-world-jewels.js). */
/* 1 on the head, 0 on the ear, soft between them: what is laid on the skin along the hair fades out before the ear. A place on the standard head. */
const clearOfEar=SI.clearOfEar=(x,y,z)=>1-smooth(.56,.70,Math.abs(x))*smooth(6.60,6.74,y)*smooth(7.58,7.42,y)*smooth(.02,.18,z)*smooth(1.0,.80,z)
/* No hair begins like the edge of a cap: before the first long hairs come short soft ones, and the skin there lies in their shade. So the skin darkens a little on the last centimetre towards wherever hairs are rooted, whatever the style.
   Points of the skin with a root close by are marked, the marks counted in a coarse net over the standard head and smoothed, and every point asks that net: so neither pose nor shape has a say in it. */
const NEAR=.045,CELL=.055,AT=[-1.6,5.4,-1.3],SIZE=[60,64,64],hairline=(ctx,made,low=6.7,k=1)=>{const m=ctx.skin,sets=(Array.isArray(made)?[]:made?.strands||[]).filter(s=>s?.P&&s.K&&!s.inBand&&!s.sparseRoots&&s.mat?.kind==='hair');if(!m?.c||!m.rest||!sets.length)return;const R=m.rest,p=m.p,n=R.length/3,Q=SI.quick?.(n);if(Q){const q=[];for(const s of sets){const w=s.K*4,c=s.P.length/w,by=Math.max(1,Math.floor(c/9000));for(let i=0;i<c;i+=by)if(s.P[i*w+3]>0)q.push(s.P[i*w],s.P[i*w+1],s.P[i*w+2])}const all=SIZE[0]*SIZE[1]*SIZE[2],nr=q.length/3;Q.open();const c=Q.in(m.c);if(Q.x.hairline(Q.in(R),Q.in(p),n,c,Q.in(new Float32Array(q)),nr,low,k,Q.get(65536),Q.get(nr),Q.get(n,1),Q.get(all),Q.get(all),Q.get(all,2)))Q.out(c,n*3,m.c);return}
 const at=new Map(),key=(a,b,c)=>(a+512)*1048576+(b+512)*1024+c+512,f=Math.floor;
 for(const s of sets){const w=s.K*4,c=s.P.length/w,by=Math.max(1,f(c/9000));for(let i=0;i<c;i+=by){const o=i*w;if(!(s.P[o+3]>0))continue;const h=key(f(s.P[o]/NEAR),f(s.P[o+1]/NEAR),f(s.P[o+2]/NEAR)),l=at.get(h);l?l.push(o,s):at.set(h,[o,s])}}
 const[X,Y,Z]=SIZE,XY=X*Y;let g=new Float32Array(XY*Z),any=false;const cell=i=>{const a=f((R[i*3]-AT[0])/CELL),b=f((R[i*3+1]-AT[1])/CELL),c=f((R[i*3+2]-AT[2])/CELL);return a<2||b<2||c<2||a>X-3||b>Y-3||c>Z-3?-1:a+b*X+c*XY},rooted=i=>{const x=p[i*3],y=p[i*3+1],z=p[i*3+2],a=f(x/NEAR),b=f(y/NEAR),c=f(z/NEAR);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(let w=-1;w<2;w++){const l=at.get(key(a+u,b+v,c+w));if(l)for(let q=0;q<l.length;q+=2){const o=l[q],P=l[q+1].P;if((P[o]-x)**2+(P[o+1]-y)**2+(P[o+2]-z)**2<NEAR*NEAR)return true}}return false}
 const all=new Uint16Array(g.length),ear=i=>Math.abs(R[i*3])>.68&&R[i*3+1]>6.70&&R[i*3+1]<7.44&&R[i*3+2]>.14&&R[i*3+2]<.84/* it only stands beside them */;for(let i=0;i<n;i++){if(R[i*3+1]<low-.2||ear(i))continue;const o=cell(i);if(o<0)continue;all[o]++;if(rooted(i)){g[o]++;any=true}}if(!any)return;for(let o=0;o<g.length;o++)if(g[o])g[o]/=all[o]
 for(const d of[1,X,XY,1,X,XY]){const h=new Float32Array(g.length);for(let i=d;i<g.length-d;i++)h[i]=(g[i-d]+g[i]+g[i+d])/3;g=h}
 // Let the shade of the roots die away over the last two centimetres.
 for(let i=0;i<n;i++){const aside=clearOfEar(R[i*3],R[i*3+1],R[i*3+2]);if(R[i*3+1]<low-.045||aside<.01)continue;const x=(R[i*3]-AT[0])/CELL-.5,y=(R[i*3+1]-AT[1])/CELL-.5,z=(R[i*3+2]-AT[2])/CELL-.5,a=f(x),b=f(y),q=f(z);if(a<0||b<0||q<0||a>X-2||b>Y-2||q>Z-2)continue;const e=x-a,h=y-b,t=z-q,o=a+b*X+q*XY,v=clamp(((((g[o]*(1-e)+g[o+1]*e)*(1-h)+(g[o+X]*(1-e)+g[o+X+1]*e)*h)*(1-t))+((g[o+XY]*(1-e)+g[o+XY+1]*e)*(1-h)+(g[o+XY+X]*(1-e)+g[o+XY+X+1]*e)*h)*t)*3.2)*aside*smooth(low-.045,low+.155,R[i*3+1]);if(v>.01){m.c[i*3]*=1-.26*k*v;m.c[i*3+1]*=1-.33*k*v;m.c[i*3+2]*=1-.36*k*v}}}
/* Under a hood nothing sticks out through the cloth or lies on top of it: every hair ends where it would come through. */
const underHood=(hoods,g)=>{if(!g?.P||!g.K)return g;const{K}=g,P=Float32Array.from(g.P),n=P.length/4/K;for(let i=0;i<n;i++){let cut=-1;for(let k=0;k<K;k++){const j=(i*K+k)*4;if(hoods.some(f=>f([P[j],P[j+1],P[j+2]])>0)){cut=k;break}}if(cut<0)continue;const e=(i*K+Math.max(0,cut-1))*4;for(let k=cut;k<K;k++){const j=(i*K+k)*4;P[j]=P[e];P[j+1]=P[e+1];P[j+2]=P[e+2];P[j+3]=0}if(cut<2)P[e+3]=0}return{...g,P}}
/* Hair by measure: how far its outline stands off the skull, in mm, whatever the style: above_mm on the crown, beside_mm at the temples, behind_mm at the back of the head. The whole mass is drawn in or let out in proportion, so locks, partings and curls stay what
   they are, only flatter or fuller, and hair that lies on the skull is lifted soon after its root; from the lobes of the ears down it hangs as it did. Not under a hat: there the hat says it. */
const PLACES=['above_mm','beside_mm','behind_mm'],massed=(ctx,h,made)=>{const want=PLACES.map(k=>h[k]>0?clamp(+h[k],1,140)/100:null);
 // Where the two sides are specified, measure each side separately.
 const split=h.beside_l_mm>0||h.beside_r_mm>0
 if(split){
  want[3]=h.beside_r_mm>0?clamp(+h.beside_r_mm,1,140)*.01:want[1]
  if(h.beside_l_mm>0)want[1]=clamp(+h.beside_l_mm,1,140)*.01
 }
 const flare=[h.flare_l_mm,h.flare_r_mm].map(v=>clamp(+v||0,0,45)*.01)
 const hi=[h.high_l_mm,h.high_r_mm].map(v=>clamp(+v||0,-25,40)*.01),raised=hi.some(Boolean)||flare.some(Boolean)
 if((want.every(v=>v==null)&&!raised)||ctx.covers.length||!made)return made
 const S=ctx.bare,H=ctx.fig.head,e=ctx.fig.eyes,O=[0,1,2].map(i=>(e[0].c[i]+e[1].c[i])/2-H.front[i]*1.05+H.up[i]*.12),sets=(Array.isArray(made)?[]:made.strands||[]).filter(s=>s?.P&&s.K&&!s.inBand&&!s.sparseRoots&&s.mat?.kind==='hair'),of=(x,y,z)=>{const a=x-O[0],b=y-O[1],c=z-O[2],l=Math.hypot(a,b,c)||1,u=(a*H.up[0]+b*H.up[1]+c*H.up[2])/l,side=a*H.right[0]+b*H.right[1]+c*H.right[2],r=Math.abs(side)/l,f=(a*H.front[0]+b*H.front[1]+c*H.front[2])/l,t=smooth(.18,.72,u),k=smooth(.25,.75,-f)*(1-t);return[t,(1-t-k)*smooth(.30,.68,r),k,b*H.up[1]+a*H.up[0]+c*H.up[2],side]}
 // A few hairs left on a receding crown cannot support a full
 // layer. Keep reductions in volume but fade the extra lift.
 const thinning=made.thinning||0
 const loose=/^now-(bob|lob|layers|long|shag|curtain)$/.test(h.style)
 // what it is now: nearly the outermost hairs of each place
 const D=want.map(()=>[]);for(const s of sets){const n=s.P.length/4,by=Math.max(1,Math.floor(n/24000));for(let i=0;i<n;i+=by){const o=i*4;if(!(s.P[o+3]>0))continue;const w=of(s.P[o],s.P[o+1],s.P[o+2]);if(w[3]<-.35)continue;const k=w[0]>.8?0:w[1]>.8?(split&&w[4]<0?3:1):w[2]>.8?2:-1;if(k>=0){const d=S.at(s.P[o],s.P[o+1],s.P[o+2]);if(d>0)D[k].push(d)}}}
 const up=[],f=D.map((L,k)=>{
  up[k]=0
  if(want[k]==null||L.length<40)return 1
  L.sort((a,b)=>a-b)
  const p=Math.max(.02,L[Math.floor(L.length*.985)]),g=clamp(want[k]/p,.08,1.8)
  up[k]=(1-thinning)*Math.max(0,want[k]-p*g)
  return g>1?mix(g,1,thinning):g
 })
 if(!raised&&f.every((v,k)=>v===1&&!up[k]))return made
 const move=(P,st,K)=>{const Q=Float32Array.from(P);for(let o=0;o<Q.length;o+=st){const x=P[o],y=P[o+1],z=P[o+2],w=of(x,y,z),low=h.style==='now-buzz'?smooth(.07,.46,w[3]):smooth(-.62,-.12,w[3]);if(low<=0)continue;const side=split&&w[4]<0?3:1,g=1+(w[0]*(f[0]-1)+w[1]*(f[side]-1)+w[2]*(f[2]-1))*low;const o0=K?o-(o/st%K)*st:0,root=K?smooth(0,.11,Math.hypot(x-P[o0],y-P[o0+1],z-P[o0+2])):0,a=(w[0]*up[0]+w[1]*up[side]+w[2]*up[2])*low*root;if(raised&&root){
    // Widen above the ear only, with the largest change 5 cm
    // above the eye. Do not lift the hair on top of the head.
    const j=w[4]<0?1:0,r=Math.abs(w[4])
    const top=flare[j]*smooth(.55,1.02,w[3])*smooth(.15,.55,r)
    // A loose section carries the turn down past the ear.
    const curve=loose?.58*smooth(-.62,.42,w[3])*smooth(1,.26,w[3]):smooth(.02,.38,w[3])*smooth(.90,.38,w[3])
    const high=hi[j]*smooth(.28,.65,r)*curve
    // A close cut cannot go below the scalp, even when both the
    // temple and the hair over the ear are brought in together.
    let m=(high+top)*root*(h.style==='now-buzz'?low:1)
    if(m>0)m*=1-thinning
    if(m<0)m=Math.max(m,-Math.max(0,S.at(x,y,z)-.009)*Math.min(1,g))
    for(let i=0;i<3;i++)Q[o+i]+=H.right[i]*Math.sign(w[4])*m
   }
   if(Math.abs(g-1)<.01&&a<.001)continue;const d=S.at(x,y,z);if(!(d>(a?-.03:.004)))continue;const n=S.out(x,y,z),m=Math.max(.004,d*g+a)-d;Q[o]+=n[0]*m;Q[o+1]+=n[1]*m;Q[o+2]+=n[2]*m}return Q}
 // Free tips follow the lock when its height changes. Exclude
 // them from the width measurement so they cannot flatten it.
 return{...made,strands:made.strands.map(s=>s?.followCut||sets.includes(s)?{...s,P:move(s.P,4,s.K)}:s),...(made.meshes?{meshes:made.meshes.map(m=>m?.mat?.kind==='hair'&&m.p?{...m,p:move(m.p,3)}:m)}:{})}}
// The comb follows a smoothed skull. Above and in front of the ear
// the skin can stand several millimetres out from it. Let each shaft
// rise over that curve, including after a cut is pressed in at the sides.
function aboveEar(ctx,sets,cut,h){
 const short=cut==='short',tied=cut==='tied'
 const {fig,bare}=ctx,H=fig.head,R=H.right,F=H.front,U=H.up
 const ears=[-1,1].map(s=>fig.near([s*.79,7.35,.49]).at)
 const middle=.5*dot(R,sub(ears[1],ears[0]))
 // The front outlines of tied hair in the London Set are broadest
 // about 3 to 5 cm above the eyes. Scale this turn with the head.
 const S=fig.height/2.185,tension=smooth(.28,.72,h.ear_tight??.72)
 const sides=tied&&[-1,1].map(s=>{
  const side=(s<0?h.beside_r_mm:h.beside_l_mm)||h.beside_mm||10
  const high=(s<0?h.high_r_mm:h.high_l_mm)??0
  return clamp(+side+.47*high,4,36)*.01
 })
 for(const {P,K,mat,inBand} of sets){
  if(!P||!K||mat?.id!==3)continue
  const swept=tied&&K>=20&&!inBand
  for(let i=0;i<P.length;i+=4*K){
   if(!P[i+3])continue
   const x=P[i]-ears[0][0],y=P[i+1]-ears[0][1],z=P[i+2]-ears[0][2]
   const side=x*R[0]+y*R[1]+z*R[2]>middle?1:0,c=ears[side]
   const a=P[i]-c[0],b=P[i+1]-c[1],d=P[i+2]-c[2]
   if(!tied&&a*a+b*b+d*d>.36)continue
   const dir=side?1:-1,offset=clamp(bare.at(P[i],P[i+1],P[i+2]),0,.055)
   for(let j=i+4;j<i+4*K;j+=4){
    if(!P[j+3])continue
    const l=P[j]-c[0],m=P[j+1]-c[1],n=P[j+2]-c[2]
    const v=l*U[0]+m*U[1]+n*U[2],u=l*F[0]+m*F[1]+n*F[2]
    const t=smooth(-.32,-.07,u)*smooth(.49,.31,u)*smooth(.52,.21,v)*smooth(-.23,-.04,v)
    const fan=swept&&tension?tension*smooth(-.88,-.41,u/S)*smooth(.79,.34,u/S)*smooth(.05,.24,v/S)*smooth(.94,.59,v/S):0
    if(!t&&!fan)continue
    const distance=Math.hypot(P[j]-P[i],P[j+1]-P[i+1],P[j+2]-P[i+2])
    const gap=bare.at(P[j],P[j+1],P[j+2])-offset*smooth(.32,.08,distance)
    const ease=smooth(0,.020,distance)
    const rise=short?.025-.013*smooth(.18,.02,v):!tied?.024:.028+.035*smooth(.02,.19,u)*smooth(.40,.27,u)*smooth(-.06,.04,v)
    let reach=clamp(rise-gap,0,.077)*ease
    if(swept){
     // A thick layer of hair drawn to a knot lies close above
     // the ear. Taper the extra volume towards the bottom.
     const spare=gap-.065-.09*smooth(.0,.37,v)
     if(spare>0)reach-=(spare-.028*(1-Math.exp(-spare/.028)))*ease
    }
    let lift=t*reach*dir
    if(fan){
     // The comb lays the side close just above the ear. The outer
     // strands turn out very gradually before they join the crown.
     const x=dir*(l*R[0]+m*R[1]+n*R[2])+middle
     const w=sides[side],level=v/S
     const edge=.642*S+.89*w-.029*S*smooth(.28,.11,level)
     const extra=Math.max(0,x+lift*dir-edge)
     const press=extra-.043*S*(1-Math.exp(-extra/(.043*S)))
     const turn=.37*w*smooth(.28,.75,level)*smooth(.53,.73,x/S)
     lift+=dir*fan*ease*Math.max(turn-press,-Math.max(0,gap+lift*dir-.032))
    }
    for(let k=0;k<3;k++)P[j+k]+=lift*R[k]
   }
  }
 }
}
// Centimetre stations on a finished cut. Monotone cubic arcs keep a
// hollow between two locks without overshooting either measurement.
function hairCurve(a,n){
 if(!Array.isArray(a)||!a.length)return null
 const v=Array.from({length:n},(_,i)=>.01*clamp(+a[Math.min(i,a.length-1)]||0,-25,25))
 if(!v.some(Boolean))return null
 const m=v.map((b,i)=>{
  const l=b-v[i-1],r=v[i+1]-b
  return l*r>0?2*l*r/(l+r):0
 })
 return x=>{
  const t=clamp(x,0,n-1),i=Math.min(t|0,n-2),f=t-i,g=1-f
  return mix(v[i],v[i+1],f*f*(3-2*f))+f*g*(g*m[i]-f*m[i+1])
 }
}
// A raised clip needs the shorter hairs beneath its tips too. Restrict
// these to hair-bearing skin, leaving clear the rim cut round the ear.
function fillClip(ctx,h,sets,left,right){
 if(!SI.stubble||!SI.mane||!/(^h_coily$|^now-(buzz|coils|afro|mohawk|crew|crop|quiff|side-part|undercut|slick)$)/.test(h.style))return
 const o=SI.mane.settled(ctx,h),line=SI.mane.hairline(o,ctx.noise)
 const region=([x,y,z])=>{
  const curve=x<0?right:left
  if(!curve||y<7.24||y>8.09||z<-.22||z>1.10||Math.abs(x)<.41)return 0
  const lift=curve(1+10*(y-7.45))
  if(lift<.015)return 0
  const rim=Math.hypot(z-.49,Math.max(0,y-7.17))-.17
  return smooth(.015,.095,lift)*smooth(.02,.13,rim)*smooth(7.24,7.44,y)*smooth(8.09,7.86,y)*
   smooth(.41,.61,Math.abs(x))*smooth(-.22,.14,z)*smooth(1.10,.86,z)*line(x,y,z)
 }
 const s=SI.stubble(ctx,{name:'temple undercoat',region,len:()=>.029,
  flow:([x])=>[.1*x,-.9,-.35],stand:.54,coil:h.wave??h.coil??0,
  width:.00055,even:true,kids:2,count:11000,tint:SI.mane.tintOf(o)})
 if(s)sets.push(s)
}
function outline(ctx,h,made){
 if(!made||ctx.covers.length)return
 const l=hairCurve(h.outline_l_mm,13),r=hairCurve(h.outline_r_mm,13),
  back=hairCurve(h.outline_back_mm,13),top=hairCurve(h.outline_top_mm,13),
  ridge=hairCurve(h.outline_profile_mm,19)
 if(!(l||r||back||top||ridge))return
 // Centred on the eyes in the upright head. Undo the reference mesh's
 // resting nod (figure.js), so a change of pose takes the cut with it.
 const {fig,bare}=ctx,H=fig.head,R=H.right,E=lerp(fig.eyes[0].c,fig.eyes[1].c,.5)
 const a=mix(.105,.065,clamp(ctx.spec.female??(ctx.spec.sex==='F'?1:0)))
 const U=add(mul(H.up,Math.cos(a)),H.front,Math.sin(a)),F=cross(R,U)
 const clipped=/^(h_coily|now-(buzz|coils|afro|mohawk))$/.test(h.style)
 const move=(P,K)=>{
  const Q=Float32Array.from(P),step=K?4:3
  for(let i=0;i<P.length;i+=step){
   const k=K?i/4%K:0
   if(K&&!k)continue
   const x=P[i],y=P[i+1],z=P[i+2],u=x-E[0],v=y-E[1],w=z-E[2]
   const height=u*U[0]+v*U[1]+w*U[2]
   if(height<=-.48)continue
   const side=u*R[0]+v*R[1]+w*R[2],depth=-(u*F[0]+v*F[1]+w*F[2])
   const curve=side<0?r:l,t=height*10+1,low=smooth(-.48,-.10,height)
   // The short hairs pointing at the eye lie closer to the skin
   // than those above the ear. Fan the latter out at slightly
   // different lengths, keeping the variation fixed along a shaft.
   let dx=curve?Math.sign(side)*low*smooth(.16,.61,Math.abs(side))*curve(t):0
   // Swept strands at the forehead corners hold the hairline.
   // Keep the first few centimetres behind the brow in place.
   const brow=1-smooth(.53,.12,depth)*smooth(.99,.74,height)
   dx*=brow
   if(clipped&&K&&side*dx>0){
    const j=i-4*k,seed=Math.imul(j+71,0x9e3779b1)>>>0
    const fan=.83+.25*(seed/4294967296)
    dx*=mix(1,fan*mix(.19,1,smooth(.27,.79,depth)),smooth(.94,.56,height))
   }
   const dz=back?-low*smooth(1.12,1.71,depth)*back(t):0
   const dy=(top||ridge)?brow*smooth(.49,.96,height)*((top?top(6+10*side):0)+(ridge?ridge(10*depth):0)):0
   if(!(dx||dy||dz))continue
   // Carry the lock along gradually. Even the shortest clip reaches
   // full height at the tip, long hair reaches it near the scalp.
   const j=i-4*k,d=K?Math.sqrt((x-P[j])**2+(y-P[j+1])**2+(z-P[j+2])**2):0
   const gain=K?Math.max(smooth(0,.14,d),k/(K-1)):1
   const X=gain*(dx*R[0]+dy*U[0]+dz*F[0]),Y=gain*(dx*R[1]+dy*U[1]+dz*F[1]),Z=gain*(dx*R[2]+dy*U[2]+dz*F[2])
   // Stop at the skin. A root already set in the skin must not sink
   // farther. Bisection also handles a lock sliding along a temple.
   let f=1
   const coat=clipped?.021:.005
   if(bare.at(x+X,y+Y,z+Z)<coat){
    const limit=Math.min(coat,bare.at(x,y,z))
    let hi=1;f=0
    for(let n=0;n<5;n++){
     const m=(f+hi)*.5
     if(bare.at(x+m*X,y+m*Y,z+m*Z)>=limit)f=m
     else hi=m
    }
   }
   Q[i]=x+f*X;Q[i+1]=y+f*Y;Q[i+2]=z+f*Z
  }
  return Q
 }
 if(made.strands){
  if(l||r)fillClip(ctx,h,made.strands,l,r)
  made.strands=made.strands.map(s=>s?.P&&s.K&&!s.sparseRoots&&s.mat?.kind==='hair'?{...s,P:move(s.P,s.K)}:s)
 }
 const meshes=Array.isArray(made)?made:made.meshes
 if(meshes)for(const m of meshes)if(m?.mat?.kind==='hair'&&m.p)m.p=move(m.p,0)
}
/* The colour of the roots on the scalp is laid by the line of the cut, which runs ahead of the hairs themselves on a receding or a brushed front. There it stood as a brown patch with an edge like a stencil. It may only lie where roots are, and thins out with them. */
const byRoots=(ctx,h,was,made)=>{
 const m=ctx.skin,c=m?.c
 if(!c||!m.rest||h.style==='shaved'||h.fade&&h.fade!=='none'||h.line==='sharp')return
 const sets=(Array.isArray(made)?[]:made?.strands||[]).filter(s=>s?.P&&s.K&&!s.inBand&&!s.sparseRoots&&s.mat?.kind==='hair'&&!s.mat.hair?.vellus)
 const at=new Map(),cell=.06*(ctx.scale||1),far=cell*cell,f=Math.floor,key=(a,b,d)=>(a+512)*1048576+(b+512)*1024+d+512
 for(const s of sets){const w=s.K*4;for(let o=0;o<s.P.length;o+=w){let widest=0;for(let k=3;k<w;k+=4)widest=Math.max(widest,s.P[o+k]);if(!(widest>0))continue;const q=key(f(s.P[o]/cell),f(s.P[o+1]/cell),f(s.P[o+2]/cell)),l=at.get(q);if(l)l.push(s.P[o],s.P[o+1],s.P[o+2]);else at.set(q,[s.P[o],s.P[o+1],s.P[o+2]])}}
 if(!at.size)return
 const some=[],p=m.p
 for(let i=0;i<c.length;i+=3){
  if(m.rest[i+1]<6.6)continue
  const d=Math.abs(c[i]-(was?was[i]:1))+Math.abs(c[i+1]-(was?was[i+1]:1))+Math.abs(c[i+2]-(was?was[i+2]:1))
  if(d<.004)continue
  const x=p[i],y=p[i+1],z=p[i+2],a=f(x/cell),b=f(y/cell),e=f(z/cell);let n=0
  for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(let w=-1;w<2;w++){const l=at.get(key(a+u,b+v,e+w));if(l)for(let j=0;j<l.length;j+=3){const r=(l[j]-x)**2+(l[j+1]-y)**2+(l[j+2]-z)**2;if(r<far)n+=1-r/far}}
  some.push(i,n)
 }
 if(some.length<20)return
 const usual=some.filter((_,i)=>i&1).sort((a,b)=>a-b)[some.length>>2]||1
 for(let j=0;j<some.length;j+=2){const i=some[j],t=smooth(.30,1.05,some[j+1]/usual);if(t<1)for(let k=0;k<3;k++)c[i+k]=mix(was?was[i+k]:1,c[i+k],t)}
}
SI.hair=(ctx,h)=>{const was=ctx.skin?.c?.slice();let f=SI.hairstyles[h.style];if(f){const g=f;f=(c,q)=>SI.grown?.as(c,q)||g(c,q)/* most loose hair of today grows (hair-grown.js) */}else{console.log('missing hair',h.style);f=SI.hairstyles.plain}const laid=Number.isFinite(+h.fringe_mm)&&h.fringe_mm!==null&&h.fringe_mm!==''&&!ctx.covers.length&&SI.women.fringeAt/* a fringe by measure instead of the one the style brings */,made=massed(ctx,h,f(ctx,laid?{...h,fringe:'none'}:h));if(made?.combSides){made.combSides(made.strands);delete made.combSides}if(made?.atTemples&&!ctx.covers.length){aboveEar(ctx,made.strands,made.atTemples,h);delete made.atTemples}if(made?.strands&&!ctx.covers.length)SI.grown?.temples?.(ctx,h,made.strands);if(laid&&made?.strands){const s=SI.women.fringeAt(ctx,h);if(s)made.strands.push(s)}const hoods=ctx.covers.filter(c=>c.over);if(hoods.length&&made?.strands)made.strands=made.strands.map(g=>underHood(hoods,g));if(!Array.isArray(made)&&made?.strands?.some(s=>s?.more))made.strands=made.strands.flatMap(s=>s?.more?[s,s.more]:s);outline(ctx,h,made);
 byRoots(ctx,h,was,made)
 // Fine roots already cast their own shadows. A second wash over
 // the root positions leaves a grey band on the temple.
 if(!ctx.fineRoots)hairline(ctx,made)
 const sets=[...ctx.inHair||[],...SI.skinArt?.inHair?.(ctx)||[]];if(!sets.length)return made;const got=Array.isArray(made)?{meshes:made,strands:[]}:{meshes:[],strands:[],...made},own=sets.map(g=>g(got)).filter(Boolean);return{...got,meshes:[...got.meshes||[],...own.flatMap(o=>o.meshes||[])],strands:[...got.strands||[],...own.flatMap(o=>o.strands||[])]}}
SI.beard=(ctx,b)=>{const f=SI.beardstyles[b.style];if(!f){console.log('missing beard',b.style);return null}const made=f(ctx,b),shade=made?.rootShadow??1
 if(shade)hairline(ctx,made,5.95,.8*shade)
 return made}
// A plain combed crop, so that there is always something: comb direction from a side parting.
SI.hairstyles.plain=(ctx,h)=>{if(ctx.covers?.length&&SI.hairstyles.side1900)return SI.hairstyles.side1900(ctx,h)/* this one does not know of hats */;const side=h.part??1,reg=SI.scalp(h);return{strands:[SI.groom(ctx,{name:'plain',count:26000,K:12,length:q=>mix(.42,.85,smooth(.1,.9,q.el))*(h.length||1),width:.0045,region:reg,flow:({root,up,front,right})=>{const x=dot(sub(root.at,ctx.skullCentre),right),s=x>-.22*side===side>0?side:-side;return add(add(mul(right,s*.9),front,-.35),up,-.75*smooth(1.2,.2,root.el)-.1)},lift:(t,q)=>.05+.10*Math.sin(Math.min(1,t*1.4)*2.4)*smooth(-.1,.7,q.el),hold:.6,clump:.55,wave:h.wave||.15,curl:h.curl||0,frizz:.25,tint:h})]}}
}
