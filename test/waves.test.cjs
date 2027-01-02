const test=require('node:test'),assert=require('node:assert/strict')
const SI=require('../tools/still.cjs').engine()
function hair(style,opts={},age=30,female=1){
 const spec={seed:703,age,year:2024,female,body:{weight:.5,muscle:.5,shapes:{}},skin:{col:'#ac8164'},eyes:{iris:'#593721'},
  hair:{style,col:'#563023',wave:.58,tidy:.6,flyaways:0,...opts},wear:[{id:'chest_tshirt',neck:'crew',cloth:{name:'jersey',col:'#225555'}}]}
 const b=SI.build(SI.faceless(spec)),locks=b.strands.filter(s=>s.mat?.id===3)
 assert.ok(locks.length,style)
 for(const {P} of locks)assert.ok(P.every(Number.isFinite),style)
 return locks
}
test('waves change the bend but leave roots and the number of hairs alone',()=>{
 for(const style of ['now-crop','now-flow']){
  const opts={wave_diameter_mm:14,wave_pitch_mm:54,clumping:.7,curl_frizz:.3,cut:{count:2000}}
  const [{P,K}]=hair(style,opts)
  const [{P:B}]=hair(style,{...opts,wave_start_mm:70})
  assert.equal(P.length,B.length)
  let changed=0
  for(let i=0;i<P.length;i+=K*4){
   for(let j=0;j<3;j++)assert.equal(P[i+j],B[i+j])
   const k=i+(K-1)*4
   if(Math.hypot(P[k]-B[k],P[k+1]-B[k+1],P[k+2]-B[k+2])>.01)changed++
  }
  assert.ok(changed>P.length/(K*4)*.1,style)
 }
})
test('a ponytail shares its hairs between thick and fine curls',()=>{
 for(const clumping of [0,1]){
  const a=hair('now-ponytail',{clumping,tail_split:.8,tail_wisps:.7,wave_diameter_mm:19,wave_pitch_mm:65},9)
  const count=a.filter(s=>s.inBand&&s.K!==16).reduce((n,s)=>n+s.P.length*s.mat.hair.kids/(s.K*4),0)
  assert.ok(count>10000&&count<10700,count)
 }
})
test('coil diameter and pitch can be set independently',()=>{
 const spring=pitch=>hair('now-coils',{wave_diameter_mm:6,wave_pitch_mm:pitch,wave_start_mm:4}).findLast(s=>s.mat.hair?.spring).mat.hair.spring
 const a=spring(12),b=spring(24)
 assert.equal(a[0],b[0])
 assert.ok(Math.abs(2*a[1]-b[1])<1e-5)
})
test('turning away from the eyes does not stretch short coils',()=>{
 const {P,K}=hair('now-coils',{length_cm:1.5,wave:.91}).findLast(s=>s.mat.hair?.spring)
 for(let i=0;i<P.length;i+=4*K){
  let length=0
  for(let j=i+4;j<i+4*K;j+=4)length+=Math.hypot(P[j]-P[j-4],P[j+1]-P[j-3],P[j+2]-P[j-2])
  // 15 mm plus up to 15% lock variation and room for head scaling.
  assert.ok(length<.15*1.15*1.22,length)
 }
})
test('silver loose hair has finer strands and respects the chosen clumping',()=>{
 const make=grey=>hair('now-lob',{grey,clumping:.6,wave:.2,cut:{count:2000}})[0]
 const {P,K}=make(0),{P:B,col}=make(.6)
 assert.equal(P.length,B.length)
 let fine=0,crown=0,temples=0
 for(let i=0,n=0;i<P.length;i+=4*K,n+=4){
  for(const k of [i,i+(K-1)*4])for(let j=0;j<3;j++)assert.equal(P[k+j],B[k+j])
  if(B[i+3]<.7*P[i+3])fine++
  // The packed share is the probability of silver within a guide.
  // Even the darker crown carries both colours, with more at the temples.
  const share=(col[n+3]>>>14)&15
  if(share>0&&share<=9)crown++
  if(share>9&&share<15)temples++
 }
 assert.ok(fine>600&&temples>45&&crown>500,[fine,temples,crown].join(' '))
})
test('unequal locks change the fall and keep their roots in the same places',()=>{
 for(const style of ['now-quiff','now-flow','now-ponytail']){
  const make=lock_variety=>hair(style,{lock_variety,wave:.3,cut:{count:2700}})[0]
  const {P,K}=make(0),{P:B}=make(1)
  assert.equal(P.length,B.length)
  let changed=0
  for(let i=0;i<P.length;i+=4*K){
   for(let j=0;j<3;j++)assert.equal(P[i+j],B[i+j])
   const k=i+4*(K>>1)
   if(Math.hypot(P[k]-B[k],P[k+1]-B[k+1],P[k+2]-B[k+2])>.005)changed++
  }
  assert.ok(changed>.15*P.length/(4*K),style)
 }
})

test('short coils on a receding head leave no row across the bare crown',()=>{
 const locks=hair('now-coils',{length_cm:3.3,high:.37,temples:.79,bald:2.47,wave:.9},79,0)
 let sides=0
 for(const {P,K} of locks)for(let i=0;i<P.length;i+=K*4){
  if(P[i+1]<7.6||P[i+2]<.69)continue
  assert.ok(Math.abs(P[i])>.24)
  sides++
 }
 assert.ok(sides>0)
})
