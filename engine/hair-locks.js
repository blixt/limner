/* The big locks. A comb lays thousands of strands that all know their neighbours, and the sum of that is a shell: one even skin of threads with a hard rim. Hair that is looked at, and hair that is painted, is first
   six to twelve large locks on the side one sees, of unequal width, that lie over each other: each has a root, a turn and an end, is round, carries one band of light and has a dark pocket under the edge its neighbour throws over it.
   This is laid over the finished strands of any comb (hair-men.js, hair-women.js, beards), because it is the same for all of them. It moves strands a few millimetres and tells the ink where the pockets are; it makes no strand and no surface.

   SI.masses(P, I, K, m, {r, c, size, count, body, turn, draw, pocket, loose, rim, knot, face})      the first m strands of P (x y z width, K points each) and their ink I (SI.ink.book) are changed in place
     r      chance (ctx.rnd(..))                       c      the middle of the head, dm                      size   against a grown head
     count  locks round the whole head (15: about eight are seen from the front)
     body   dm: how round and how much over each other (.055)      turn   dm: how far they swing aside (.05)       draw   0..1 how much a lock draws together towards its end (.30)
     pocket 0..2 how dark it is between them (1)       loose  locks that leave the outline (3)                rim    share of strands that stand off a little, so that the outline is soft (.05)
     knot   the ends are held (plaited, pinned, tied): the locks lie flat there, and only bow a little on the way
   -> [{c: Float32Array(K x 3) the middle line, w: half its width dm, tone, n: strands}] for a draughtsman who wants the locks and not the hairs; also kept as set.masses by the combs. */
{
const {clamp,mix,smooth,normal}=SI,PI=Math.PI
SI.masses=(P,I,K,m,{r,c,size=1,count=15,body=.055,turn=.05,draw=.30,pocket=1,loose=3,rim=.05,knot=false}={})=>{
 if(m<300||!(body||pocket))return[];const S=SI.ink.size,a1=Math.round((K-1)*.45),W=K*4,mid=i=>i*W+a1*4,dirOf=(i,o)=>{const a=i*W+Math.round((K-1)*.12)*4,b=i*W+Math.round((K-1)*.80)*4,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],l=Math.hypot(x,y,z)||1;o[0]=x/l;o[1]=y/l;o[2]=z/l;o[3]=l;return o}
 // How unlike a lock a strand is: the way across counts whole, the way along little, and another direction much. So locks are long, and none lies across a parting.
 const D=[0,0,0,0],far=(i,s)=>{const a=mid(i),x=P[a]-s.x,y=P[a+1]-s.y,z=P[a+2]-s.z,al=x*s.t[0]+y*s.t[1]+z*s.t[2];return(x*x+y*y+z*z-al*al*.86+.55*size*size*Math.max(0,.92-D[0]*s.t[0]-D[1]*s.t[1]-D[2]*s.t[2]))/s.k}
 const seed=i=>{const a=mid(i);dirOf(i,D);return{x:P[a],y:P[a+1],z:P[a+2],t:D.slice(0,3),len:D[3],k:mix(.40,1.9,r())**2}}
 const some=[];for(let i=0;i<260;i++)some.push(Math.floor(r()*m));let long=0;for(const i of some)long+=dirOf(i,D)[3]/some.length;const can=smooth(.10,.45,long/size);if(can<.03)return[]
 const seeds=[seed(some[0])],near=some.map(()=>1e9);while(seeds.length<count){const s=seeds[seeds.length-1];let best=-1,at=0;some.forEach((i,j)=>{dirOf(i,D);near[j]=Math.min(near[j],far(i,s));const v=near[j]*(.6+.8*r());if(v>best){best=v;at=i}});seeds.push(seed(at))}
 // Whose lock each strand is, and the middle line of every lock.
 const own=new Uint8Array(m),L=seeds.map(()=>({c:new Float32Array(K*3),n:0,w:0,tone:normal(r)*1.0,level:r(),gloss:mix(-.55,.45,r()),dark:mix(.15,1.25,r()),tilt:r()<.5?-1:1,ph:r()*6.28,f:mix(2.2,4.2,r()),a:mix(.5,1.3,r())*(r()<.5?-1:1),free:0}))
 /* In WebAssembly where it can be had (quick.c: whose, wide, lay), with the same numbers. */const Q=SI.quick?.(m*K),NS=L.length,held={},pack=k=>{const a=new Float32Array(NS*K*3);L.forEach((l,j)=>{if(l[k])a.set(l[k],j*K*3)});return Q.in(a)}
 if(Q){Q.open();const p=held.P=Q.in(P.subarray(0,m*W)),o=held.own=Q.get(m,1),n=Q.get(NS),C=Q.zero(Q.get(NS*K*3),NS*K*12);Q.x.whose(p,m,K,a1,Math.round((K-1)*.12),Math.round((K-1)*.80),Q.doubles(seeds.flatMap(s=>[s.x,s.y,s.z,...s.t,s.k])),NS,size,o,n,C);const N=new Int32Array(Q.buffer,n,NS),c=Q.f(C,NS*K*3);L.forEach((l,j)=>{l.n=N[j];l.c.set(c.subarray(j*K*3,(j+1)*K*3))})}
 else for(let i=0;i<m;i++){dirOf(i,D);let bd=1e9,b=0;for(let j=0;j<seeds.length;j++){const d=far(i,seeds[j]);if(d<bd){bd=d;b=j}}own[i]=b;const l=L[b],a=i*W;l.n++;for(let k=0;k<K;k++)for(let d=0;d<3;d++)l.c[k*3+d]+=P[a+k*4+d]}
 for(const l of L){if(!l.n)continue;for(let k=0;k<K*3;k++)l.c[k]/=l.n;l.T=new Float32Array(K*3);l.B=new Float32Array(K*3);l.N=new Float32Array(K*3);l.len=0
  for(let k=0;k<K;k++){const a=Math.max(0,k-1)*3,b=Math.min(K-1,k+1)*3,q=k*3;let tx=l.c[b]-l.c[a],ty=l.c[b+1]-l.c[a+1],tz=l.c[b+2]-l.c[a+2],e=Math.hypot(tx,ty,tz)||1;l.len+=k?Math.hypot(l.c[q]-l.c[q-3],l.c[q+1]-l.c[q-2],l.c[q+2]-l.c[q-1]):0;tx/=e;ty/=e;tz/=e
   let nx=l.c[q]-c[0],ny=(l.c[q+1]-c[1])*(l.c[q+1]<c[1]?.3:1),nz=l.c[q+2]-c[2];e=nx*tx+ny*ty+nz*tz;nx-=tx*e;ny-=ty*e;nz-=tz*e;e=Math.hypot(nx,ny,nz)||1;nx/=e;ny/=e;nz/=e;l.T.set([tx,ty,tz],q);l.N.set([nx,ny,nz],q);l.B.set([ty*nz-tz*ny,tz*nx-tx*nz,tx*ny-ty*nx],q)}}
 if(Q){const w=Q.zero(Q.get(NS,8),NS*8);held.c=pack('c');held.B=pack('B');Q.x.wide(held.P,m,K,a1,held.own,held.c,held.B,w);const v=new Float64Array(Q.buffer,w,NS);L.forEach((l,j)=>{l.w=v[j]})}
 else for(let i=0;i<m;i++){const l=L[own[i]],a=mid(i),q=a1*3;l.w+=Math.abs((P[a]-l.c[q])*l.B[q]+(P[a+1]-l.c[q+1])*l.B[q+1]+(P[a+2]-l.c[q+2])*l.B[q+2])}for(const l of L)l.w=Math.max(.02,l.w/Math.max(1,l.n)*2)
 // Two or three of those that make the outline leave it.
 if(!knot&&loose){const e=(K-1)*3,at=l=>Math.hypot(l.c[e]-c[0],(l.c[e+1]-c[1])*.6)*(.55+.9*l.level)*(l.c[e+2]>c[2]-.9*size?1:.3);[...L].filter(l=>l.n>m/count*.15).sort((a,b)=>at(b)-at(a)).slice(0,loose).forEach((l,i)=>{l.free=[1,.75,.55][i]??.5})}
 const big=can*size;if(Q){const R=new Float64Array(m*2);for(let i=0;i<m;i++){const off=R[i*2]=r()<rim?size*can*(.012+.050*r()**2):0;R[i*2+1]=(r()-.5)*.05*size*can*(off?2:.5)}const n=m*S,ip=Q.in(I.subarray(0,n));Q.x.lay(held.P,ip,m,K,S,a1,held.own,held.c,pack('T'),held.B,pack('N'),Q.doubles(L.flatMap(l=>[l.w,l.len||0,l.level,l.tilt,l.a,l.ph,l.f,l.free,l.dark,l.tone,l.gloss])),Q.in(R),Q.doubles([can,size,body,turn,pocket,draw,knot?1:0,c[1]]));Q.out(held.P,m*W,P.subarray(0,m*W));Q.out(ip,n,I.subarray(0,n))}
 else for(let i=0;i<m;i++){const l=L[own[i]],a=i*W,half=l.w,q0=a+a1*4,q=a1*3,ex=P[q0]-l.c[q],ey=P[q0+1]-l.c[q+1],ez=P[q0+2]-l.c[q+2],v0=clamp((ex*l.B[q]+ey*l.B[q+1]+ez*l.B[q+2])/half,-1.6,1.6),shift=(ex*l.T[q]+ey*l.T[q+1]+ez*l.T[q+2])/(l.len||1),
   round=Math.max(0,1-v0*v0),lift=body*big*(.75*l.level+.70*round+.42*l.tilt*clamp(v0,-1.2,1.2)),off=r()<rim?size*can*(.012+.050*r()**2):0,lean=(r()-.5)*.05*size*can*(off?2:.5)
  for(let k=1;k<K;k++){const t=k/(K-1),s=clamp(t+shift*.8,0,1.3),o=a+k*4,b=k*3,Bx=l.B[b],By=l.B[b+1],Bz=l.B[b+2],up=smooth(.03,knot?.35:.48,t)*(knot?smooth(1,.72,t):1)*mix(1,.10,smooth(.50,.88,(P[o+1]-c[1])/size))/* no knob on the crown */,
    x=P[o]-l.c[b],y=P[o+1]-l.c[b+1],z=P[o+2]-l.c[b+2],v=x*Bx+y*By+z*Bz,pull=knot?0:draw*can*smooth(.40,1.05,s),
    side=(knot?turn*big*l.a*Math.sin(PI*Math.min(1,t))**2*.9:turn*big*l.a*(Math.sin(l.ph+s*l.f)-Math.sin(l.ph))*smooth(0,.4,t)+l.free*.10*big*l.a*smooth(.45,1.1,s)**1.6)-v*pull+lean*t*t,out=(lift+off)*up+l.free*.085*big*smooth(.40,1.1,s)**1.5
   P[o]+=Bx*side+l.N[b]*out;P[o+1]+=By*side+l.N[b+1]*out;P[o+2]+=Bz*side+l.N[b+2]*out}
  if(off)for(let k=0;k<K;k++)P[a+k*4+3]*=.75
  // The ink: a pocket at the edge that lies under, a thin seam at the one that lies over, light on the back.
  const under=smooth(.40,.95,-v0*l.tilt),over=smooth(.80,1.15,v0*l.tilt),p=pocket*can*l.dark*clamp(under+.45*over),z=i*S;I[z]*=mix(1,.72,can);I[z+2]=I[z+2]*mix(1,.7,can)+can*(l.tone+.9*round-.3)*pocket-3.6*p;I[z+3]*=1-.85*Math.min(1,p);I[z+8]+=can*(l.gloss+.9*round-.6)*Math.min(1,pocket)-.45*p}
 return L.filter(l=>l.n>m/count*.12).map(l=>({c:l.c,w:l.w,tone:l.tone,n:l.n}))}
/* What a draughtsman must know and the single hairs do not tell: that these here lie in one plait, rope, roll or ringlet. SI.asRopes(set, list) keeps it with the set as set.ropes, and it goes along with the pose (pose.js).
   list {pts: the middle of the rope in the world, w: its whole breadth, dm or fn(0..1), kind 'rope' | 'plait' | 'twist' | 'loc' | 'thread' | 'ring' (hair wound round it: a ringlet) | 'roll' (a barber's roll), turns, hand}
   set.ropes {P: x y z and half breadth, K points each, of: [{kind, turns, hand}]}. No hair is changed by it. */
const KR=32
SI.asRopes=(set,list)=>{const L=(list||[]).filter(l=>l?.pts?.length>1);if(!set||!L.length)return set;const had=set.ropes,n0=had?had.P.length:0,P=new Float32Array(n0+L.length*KR*4);if(had)P.set(had.P);L.forEach((l,i)=>{const q=SI.resample(l.pts,KR),w=typeof l.w==='function'?l.w:()=>l.w;for(let k=0;k<KR;k++){const o=n0+(i*KR+k)*4;P[o]=q[k][0];P[o+1]=q[k][1];P[o+2]=q[k][2];P[o+3]=Math.max(.002,w(k/(KR-1))*.5)}});set.ropes={P,K:KR,of:[...had?.of||[],...L.map(l=>({kind:l.kind||'rope',turns:l.turns||0,hand:l.hand||1}))],mat:{kind:'hair'}};return set}
}
