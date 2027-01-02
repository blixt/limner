/* Measure in the frame of the head, including when it has turned. */
const test=require('node:test'),assert=require('node:assert/strict')
const SI=require('../tools/clay.cjs').engine()
const head=(age,ears)=>SI.figure.make({age,seed:3,female:0,weight:.5,muscle:.5,shapes:{},pose:{yaw:.41,pitch:.08},ears})
const delta=(a,b,q)=>{
 const u=SI.sub(b.near(q).at,a.near(q).at)
 return [a.head.right,a.head.up,a.head.front].map(v=>100*SI.dot(v,u))
}
test('profile adjustments follow one ear and leave the far ear and nose alone',()=>{
 for(const age of [6,35,78]){
  const a=head(age),b=head(age,{l:{lift_mm:5,forward_mm:-3}})
  const [,y,z]=delta(a,b,[.83,7.16,.41])
  assert.ok(Math.abs(y-5)<.2&&Math.abs(z+3)<.2,String([age,y,z]))
  for(const q of [[-.83,7.16,.41],[0,6.97,1.58]])assert.ok(Math.hypot(...delta(a,b,q))<.01)
 }
})
test('the rim, fork and concha are separate on each side of the same mesh',()=>{
 const f=head(31),ctx={fig:f,rnd:()=>SI.random(3)}
 const carve=ears=>{
  const P=f.p.slice()
  SI.ears.carve({...ctx,spec:{ears}},null,P)
  return P
 }
 const a=carve({})
 for(const k of ['roll_mm','fork_mm','root_mm','tragus_mm','antitragus_mm','middle_mm']){
  const b=carve({r:{[k]:1}})
  let rise=0,count=0
  for(let i=0;i<a.length;i+=3)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]){
   assert.ok(f.rest[i]<-.63&&f.rest[i+2]<.74,k)
   rise=Math.max(rise,100*Math.hypot(a[i]-b[i],a[i+1]-b[i+1],a[i+2]-b[i+2]))
   count++
  }
  assert.ok(rise>.65&&count>20,k+' '+rise+' mm over '+count+' points')
 }
})
test('the lobe can swing and shorten without tilting the upper rim',()=>{
 const a=head(40),b=head(40,{r:{lobe_forward_mm:4,lobe_lift_mm:3}})
 const [,y,z]=delta(a,b,[-.76,6.875,.54])
 assert.ok(y>2&&y<=3.1&&z>2.7&&z<=4.1,String([y,z]))
 for(const q of [[.76,6.875,.54],[-.83,7.16,.41],[-.82,7.31,.45]])assert.ok(Math.hypot(...delta(a,b,q))<.01)
})
test('the split along the rim leaves no open edges or reversed faces',()=>{
 const f=head(32),count=f.rest.length/3,of=Int32Array.from({length:count},(_,i)=>i)
 const ctx={fig:f,spec:{},rnd:()=>SI.random(3),relief:{of}}
 const skin={rest:f.rest,idx:f.idx,p:f.p.slice(),n:f.n,uv:new Float32Array(count*2)}
 SI.ears.carve(ctx,null,skin.p)
 SI.ears.dense(ctx,skin)
 const size=skin.rest.length/3
 assert.ok(size>count&&size<count*1.1)
 assert.equal(skin.p.length,3*size)
 assert.equal(skin.n.length,3*size)
 assert.equal(skin.uv.length,2*size)
 assert.equal(ctx.relief.of.length,size)
 assert.deepEqual(skin.rest.subarray(0,count*3),f.rest)
 const edges=new Set(),I=skin.idx
 for(let t=0;t<I.length;t+=3)for(let k=0;k<3;k++){
  const a=I[t+k],b=I[t+(k+1)%3]
  if(a<count&&b<count)continue
  assert.ok(a<size&&b<size&&a!==b)
  if(!edges.delete(a*size+b))edges.add(b*size+a)
 }
 assert.equal(edges.size,0)
 for(let i=count;i<size;i++){
  const j=i*3
  assert.ok(Math.abs(skin.rest[j])>.63&&skin.rest[j+2]<.74)
  assert.ok(Math.abs(Math.hypot(skin.n[j],skin.n[j+1],skin.n[j+2])-1)<1e-4)
 }
})
test('the ear swings away from the skull around its attachment',()=>{
 const a=head(30),b=head(30,{l:{stand_deg:10}})
 const [x,,z]=delta(a,b,[.86,7.16,.41])
 assert.ok(x>1&&z>0,String([x,z]))
 assert.ok(Math.hypot(...delta(a,b,[-.86,7.16,.41]))<.01)
})
test('measured components follow the two local frames and fade to the attachment',()=>{
 // Two mirrored cubes with a single mode raising one edge by
 // one millimetre. No dependence on the particular trained mean.
 const n=8,P=new Float32Array(2*n*3),mean=new Int16Array(n*3)
 // The last vertex shares the displacements of the first two.
 const count=n-1,pairs=new Uint16Array([0,1])
 const mode=new Int8Array(count*3*16),blend=new Uint8Array(n).fill(255)
 const ids=Uint32Array.from({length:2*n},(_,i)=>i),scale=new Array(16).fill(.01)
 for(let i=0;i<n;i++){
  const x=i&1?1:-1,y=i&2?1:-1,z=i&4?1:-1
  mean.set([100*x,100*y,100*z],i*3)
  for(const s of [-1,1])P.set([s*(.7+.01*z),7+.01*y,.5-.01*x],3*(s===1?i:i+n))
  if(i<count)mode[i*3+1]=i===0?80:i===1?120:100
 }
 blend[0]=0;blend[1]=128
 const data=Buffer.concat([ids,mean,pairs,blend,mode].map(a=>Buffer.from(a.buffer))).toString('base64')
 const net=SI.earNet
 try{
  SI.earNet={data,n,count,scale,corr:scale.map(()=>.75)}
  const run=ear=>{
   const out=P.slice()
   SI.earShape({rnd:()=>SI.random(17),spec:{body:{ear}}},out,[{strength:1},{strength:1}])
   return out
  }
  const a=run([]),b=run([1])
  for(let i=0;i<P.length;i++){
   assert.ok(Math.abs(a[i]-P[i])<1e-5)
   const j=Math.floor(i/3)%n
   const want=i%3===1?.01*blend[j]/255*(j===1?1.2:1):0
   assert.ok(Math.abs(b[i]-a[i]-want)<1e-5)
  }
  assert.deepEqual(run([3]),run([2.5]))
  assert.deepEqual(run(),run())
  assert.notDeepEqual(run(),a)
 }finally{if(net)SI.earNet=net;else delete SI.earNet}
})
test('the packed mean and all sixteen variations fit a turned head',()=>{
 const f=head(31),{n,count,corr,scale,data}=SI.earNet
 assert.equal(corr.length,16)
 assert.ok(corr.every(r=>r>=-1&&r<=1))
 assert.equal(scale.length,16)
 assert.ok(count>0&&count<n)
 const bytes=Buffer.from(data,"base64")
 const ids=Uint32Array.from({length:2*n},(_,i)=>bytes.readUInt32LE(4*i))
 const form=[{strength:1},{strength:1}]
 const run=ear=>{
  const out=f.p.slice()
  SI.earShape({rnd:()=>SI.random(6),spec:{body:{ear}}},out,form)
  return out
 }
 const mean=run([])
 for(let k=0;k<16;k++){
  const out=run(Array.from({length:16},(_,i)=>i===k?1:0))
  const peak=[0,0]
  for(let i=0;i<ids.length;i++){
   const j=3*ids[i],s=i<n?0:1
   const mm=100*Math.hypot(out[j]-mean[j],out[j+1]-mean[j+1],out[j+2]-mean[j+2])
   peak[s]=Math.max(peak[s],mm)
  }
  assert.ok(peak.every(mm=>mm>.05&&mm<10),String([k,peak]))
 }
})
test('a free attachment raises the front end of just one lobe',()=>{
 const f=head(32),body={ear:[]}
 const run=attachment_mm=>{
  const P=f.p.slice(),ears={l:{attachment_mm}}
  SI.ears.carve({fig:f,spec:{body,ears},rnd:()=>SI.random(6)},null,P)
  return P
 }
 const a=run(0),b=run(11)
 let high=0,count=0
 for(let i=0;i<a.length;i+=3){
  const u=[b[i]-a[i],b[i+1]-a[i+1],b[i+2]-a[i+2]]
  if(!Math.hypot(...u))continue
  assert.ok(f.rest[i]>.63&&f.rest[i+1]<7.02)
  high=Math.max(high,100*SI.dot(u,f.head.up))
  count++
 }
 assert.ok(count>60&&high>2&&high<6,String([count,high]))
 assert.deepEqual(run(12),b)
})
test('the five widths and the bend move the helix on the chosen side only',()=>{
 const f=head(32),body={ear:[]}
 const run=l=>{
  const P=f.p.slice()
  SI.ears.carve({fig:f,spec:{body,ears:{corner:0,uneven:0,l}},rnd:()=>SI.random(9)},null,P)
  return P
 }
 const a=run({})
 const range=(b,side)=>{
  let high=0,total=0
  for(let i=0;i<b.length;i+=3)if(side*f.rest[i]>0){
   const d=Math.hypot(b[i]-a[i],b[i+1]-a[i+1],b[i+2]-a[i+2])
   high=Math.max(high,d)
   if(d>.0001)total++
  }
  return [high*100,total]
 }
 for(const change of [{corner:1},{uneven:1},...Array.from({length:5},(_,i)=>{
  const rim_mm=[7.2,5.7,4.9,4.7,6.1];rim_mm[i]+=2
  return {rim_mm}
 })]){
  const b=run(change),[d,n]=range(b,1)
  assert.ok(d>.04&&d<4&&n>8,JSON.stringify({change,d,n}))
  assert.deepEqual(range(b,-1),[0,0])
 }
})
test('ear marks are bounded, independent and optional',()=>{
 const marks=l=>SI.ears.marks({age:70,spec:{ears:{marks:[],l:{marks:l}}},rnd:()=>SI.random(5)})
 const a=marks([{kind:'hole'},{kind:'crease'},{kind:'bump'},{kind:'dent',width_mm:0},{kind:'hole'}])
 assert.equal(a.length,64)
 assert.ok(a.every(Number.isFinite))
 assert.deepEqual([a[7],a[15],a[23],a[31]],[2,1,3,4])
 assert.ok(a.slice(32).every(v=>v===0))
 assert.ok(marks([]).every(v=>v===0))
})
test('turning the rim out draws the lower ear in on just that side of a turned head',()=>{
 const f=head(32)
 const turn=twist_deg=>{
  const P=f.p.slice(),spec={ears:{l:{twist_deg}},body:{ear:[]}}
  SI.ears.carve({fig:f,spec,rnd:()=>SI.random(9)},null,P)
  return P
 }
 const a=turn(0),b=turn(18)
 let upper=0,lower=0
 for(let i=0;i<a.length;i+=3){
  const u=[b[i]-a[i],b[i+1]-a[i+1],b[i+2]-a[i+2]]
  if(!Math.hypot(...u))continue
  assert.ok(f.rest[i]>.63&&f.rest[i+2]<.74)
  assert.ok(Math.abs(SI.dot(u,f.head.front))<1e-5)
  const d=100*SI.dot(u,f.head.right)
  if(f.rest[i+1]>7.2)upper=Math.max(upper,d)
  if(f.rest[i+1]<6.98)lower=Math.min(lower,d)
 }
 assert.ok(upper>1.5&&lower<-.7,[upper,lower].join(','))
 assert.deepEqual(turn(25),b)
})
test('rounding the lobe stays local and leaves a missing ear alone',()=>{
 const f=head(32),ctx={fig:f,spec:{body:{shapes:{'l-ear-gone':1}}},rnd:()=>SI.random(3)}
 const a=f.p.slice(),b=f.p.slice()
 SI.ears.carve(ctx,null,a)
 SI.ears.carve(ctx,{idx:f.idx},b)
 let moved=0
 for(let i=0;i<b.length;i+=3){
  if(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2])continue
  assert.ok(Number.isFinite(b[i]+b[i+1]+b[i+2]))
  assert.ok(f.rest[i]<-.63&&f.rest[i+1]<7&&f.rest[i+1]>6.78)
  moved++
 }
 assert.ok(moved>25)
})
test('the cheek turns into the ear without moving the helix or a missing ear',()=>{
 const f=head(32),ctx={fig:f,spec:{body:{shapes:{'r-ear-gone':1}}},rnd:()=>SI.random(3)}
 const a=f.p.slice(),b=f.p.slice()
 SI.ears.carve(ctx,{idx:f.idx},a)
 SI.ears.carve(ctx,{idx:f.idx,head:[...new Set(f.idx)]},b)
 let moved=0
 for(let i=0;i<b.length;i+=3){
  if(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2])continue
  assert.ok(Number.isFinite(b[i]+b[i+1]+b[i+2]))
  assert.ok(f.rest[i]>.57&&f.rest[i]<.8&&f.rest[i+2]>.6&&f.rest[i+2]<.82)
  moved++
 }
 assert.ok(moved>25)
})
