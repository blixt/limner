/* The fine form of the face: what nose, lids, cheeks and mouth have
   between a wrinkle and a feature, as it was measured on photographs
   of grown people (fine-net.js says how). Small pushes on the skin,
   each a soft round one along the normal of the standard head.
     body.fine   amounts of the ways in which people differ, in
                 standard deviations (-2.5 to 2.5). Without it they
                 are drawn by chance. 0 or [] leaves the common form.
   Under them lies one broad, smooth shift of the face (nose, lips and
   chin a little back, the cheek beside the nose a little forward),
   measured the same way: where the skin of the photographed people lay
   beside ours, in three views. It keeps clear of the eyes.
   Both go in with age: a child has half of them. */
{
const {clamp,smooth,normal}=SI
let saved
const unpack=net=>{
 const B=Uint8Array.from(atob(net.data),c=>c.charCodeAt(0)).buffer,n=net.n,all=n+net.pairs
 const at=new Int16Array(B,0,n*6),size=new Uint8Array(B,n*12,n),off=new Uint16Array(B.slice(n*13+(n&1),n*13+(n&1)+net.pairs*2))
 const o=n*13+(n&1)+net.pairs*2,mean=new Int8Array(B,o,all),ways=new Int8Array(B,o+all,all*net.ways)
 const list=[]
 for(let k=0;k<all;k++){
  const i=k<n?k:off[k-n],s=k<n?1:-1,q=i*6
  list.push({p:[s*at[q]*.0005,at[q+1]*.0005+7,at[q+2]*.0005],d:[s*at[q+3]/32767,at[q+4]/32767,at[q+5]/32767],r:size[i]*.001})
 }
 const M=Uint8Array.from(atob(net.shift),c=>c.charCodeAt(0)).buffer,m=net.nodes,p=new Int16Array(M,0,m*3),q=new Int8Array(M,m*6,m*3),shift=[]
 for(let i=0;i<m;i++){
  const o=i*3,x=p[o]*.0005
  for(const s of x<.003?[1]:[1,-1])shift.push({p:[s*x,p[o+1]*.0005+7,p[o+2]*.0005],v:[s*q[o]*net.by*.01,q[o+1]*net.by*.01,q[o+2]*net.by*.01]})
 }
 return {net,all,list,shift,r:net.breadth*.01,mean:Float32Array.from(mean,v=>v*net.step),ways,on:new WeakMap()}
}
/* Which points of a net each push moves, and how much: once for a net. */
const reach=(S,rest,idx,ear)=>{
 let got=S.on.get(rest)
 if(got)return got
 const N=new Float32Array(rest.length),R=rest
 for(let t=0;t<idx.length;t+=3){
  const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3
  const ux=R[b]-R[a],uy=R[b+1]-R[a+1],uz=R[b+2]-R[a+2],vx=R[c]-R[a],vy=R[c+1]-R[a+1],vz=R[c+2]-R[a+2]
  const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
  for(const k of [a,b,c]){N[k]+=x;N[k+1]+=y;N[k+2]+=z}
 }
 const cell=.1,box=new Map()
 for(let i=0;i<R.length;i+=3){
  if(R[i+2]<.1||R[i+1]<5.6||R[i+1]>8.4||ear[i/3]>.01)continue
  const l=Math.hypot(N[i],N[i+1],N[i+2])||1
  N[i]/=l;N[i+1]/=l;N[i+2]/=l
  const k=Math.floor(R[i]/cell)*1000+Math.floor(R[i+1]/cell),q=box.get(k)
  if(q)q.push(i);else box.set(k,[i])
 }
 const near=function*(p,far){
  for(let u=Math.floor((p[0]-far)/cell);u<=Math.floor((p[0]+far)/cell);u++)for(let v=Math.floor((p[1]-far)/cell);v<=Math.floor((p[1]+far)/cell);v++)yield*box.get(u*1000+v)||[]
 }
 const at=[],w=[],from=[0]
 for(const {p,d,r} of S.list){
  for(const i of near(p,3*r)){
   const e=((R[i]-p[0])**2+(R[i+1]-p[1])**2+(R[i+2]-p[2])**2)/(r*r)
   if(e>9)continue
   const g=Math.exp(-e/2)*smooth(-.25,.35,N[i]*d[0]+N[i+1]*d[1]+N[i+2]*d[2])
   if(g>.004){
    // Around the underside of the tip the surface turns through 90°
    // in a few mm. Preserve the broad translation here. Independent
    // normal offsets on the two banks otherwise pinch it to a point.
    const tip=R[i+2]>1.53?smooth(1.53,1.623,R[i+2])*smooth(.102,.022,Math.abs(R[i]))*smooth(6.99,6.913,R[i+1]):0
    // Beside the face the front light says nothing about small forms: there
    // they only made ripples from the temple to the jaw.
    // Leave the scanned nose and its junction with the cheek intact.
    const side=smooth(.44,.28,Math.abs(R[i]))*(1-smooth(.30,.20,Math.abs(R[i]))*smooth(7.34,7.18,R[i+1])*smooth(6.70,6.78,R[i+1]))
    if(side)at.push(i),w.push(g*.01*side*(1-.96*tip))
   }
  }
  from.push(at.length)
 }
 // The broad shift, added up once for every point; calm round the eyes, whose lids were fitted to the balls.
 const V=new Float32Array(rest.length),moved=[]
 for(const {p,v} of S.shift)for(const i of near(p,3*S.r)){
  const e=((R[i]-p[0])**2+(R[i+1]-p[1])**2+(R[i+2]-p[2])**2)/(S.r*S.r)
  if(e>9)continue
  const g=Math.exp(-e/2)
  V[i]+=g*v[0];V[i+1]+=g*v[1];V[i+2]+=g*v[2]
 }
 for(let i=0;i<V.length;i+=3){
  if(!V[i]&&!V[i+1]&&!V[i+2])continue
  let k=R[i+2]>.6?smooth(1.05,2.1,Math.hypot((Math.abs(R[i])-.305)/.185,(R[i+1]-7.287)/.095)):1
  k*=smooth(.52,.30,Math.abs(R[i]))
  k*=1-smooth(.36,.24,Math.abs(R[i]))*smooth(7.40,7.24,R[i+1])*smooth(6.66,6.74,R[i+1])
  V[i]*=k;V[i+1]*=k;V[i+2]*=k
  moved.push(i)
 }
 got={at:Uint32Array.from(at),w:Float32Array.from(w),from,V,moved:Uint32Array.from(moved)}
 S.on.set(rest,got)
 return got
}
SI.fineForm=(ctx,s)=>{
 const net=SI.fineNet,said=ctx.spec.body?.fine
 if(!net||said===false)return
 if(saved?.net!==net)saved=unpack(net)
 const S=saved,r=ctx.rnd('fine form'),grown=.5+.5*smooth(6,18,ctx.age??30),h=S.mean.map(v=>v*grown)
 for(let k=0;k<net.ways;k++){
  const own=clamp(normal(r),-2,2)*.8,a=Array.isArray(said)?clamp(+said[k]||0,-2.5,2.5):said===0?0:own
  if(!a)continue
  const g=a*net.scale[k]*grown,W=S.ways,o=k*S.all
  for(let i=0;i<S.all;i++)h[i]+=g*W[o+i]
 }
 const {at,w,from,V,moved}=reach(S,s.of,s.idx,s.ear),P=ctx.fig.p,H=ctx.fig.head,I=s.inside
 for(const i of moved)for(let c=0;c<3;c++)P[i+c]+=grown*(H.right[c]*V[i]+H.up[c]*V[i+1]+H.front[c]*V[i+2])
 for(let k=0;k<S.all;k++){
  const v=h[k]
  if(Math.abs(v)<.01)continue
  const d=S.list[k].d,x=v*(H.right[0]*d[0]+H.up[0]*d[1]+H.front[0]*d[2]),y=v*(H.right[1]*d[0]+H.up[1]*d[1]+H.front[1]*d[2]),z=v*(H.right[2]*d[0]+H.up[2]*d[1]+H.front[2]*d[2])
  for(let j=from[k];j<from[k+1];j++){
   const i=at[j],g=w[j]*(1-I[i/3])
   P[i]+=g*x;P[i+1]+=g*y;P[i+2]+=g*z
  }
 }
}
}
