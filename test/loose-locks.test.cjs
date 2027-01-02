const SI=require('../tools/still.cjs').engine()
const test=require('node:test'),assert=require('node:assert/strict')
const locks=opts=>{
 const hair={style:'now-lob',part:'left',length_cm:39,col:'#604121',wave:.25,tidy:.7,cut:{count:3200},crossing:0,tip_spread_mm:0,flyaways:0,...opts}
 const b=SI.build({seed:71,age:30,year:2024,female:1,body:{weight:.5,muscle:.5,shapes:{}},skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},hair,wear:[]})
 const groups=b.strands.filter(s=>s.mat?.id===3)
 for(const {P} of groups)assert.ok(P.every(Number.isFinite))
 return groups
}
test('locks can cross or hang unevenly without moving the roots',()=>{
 const [{P,K}]=locks({})
 for(const options of [{crossing:1},{tip_spread_mm:40},{lock_mm:5}]){
  const [{P:B}]=locks(options)
  assert.equal(P.length,B.length)
  let moved=0,longer=0
  for(let i=0;i<P.length;i+=4*K){
   for(let j=i;j<i+3;j++)assert.equal(B[j],P[j])
   const k=i+4*(K-1)
   if(Math.hypot(B[k]-P[k],B[k+1]-P[k+1],B[k+2]-P[k+2])>.015)moved++
   if(B[k+1]<P[k+1]-.06)longer++
  }
  assert.ok(moved>P.length/(4*K)*.1,JSON.stringify(options))
  if(options.tip_spread_mm)assert.ok(longer>P.length/(4*K)*.04)
 }
})
test('the part can move and carry a separate layer of fine stray hairs',()=>{
 const a=locks({}),b=locks({split_mm:-22,roll_l_mm:25,roll_r_mm:3,flyaways:.4})
 assert.equal(b.length,a.length+1)
 const {P,K}=b.find(({P,K})=>P.length===500*K*4)
 // Even a stray that starts beside the ear shares its root with the lock.
 const parent=b[0],anchors=new Set()
 for(let i=0;i<parent.P.length;i+=parent.K*4)anchors.add(parent.P.subarray(i,i+3).join())
 // Neighbouring strays can leave one tuft but diverge at the tips.
 const roots=new Set(),tips=new Set(),widths=[]
 for(let i=0;i<P.length;i+=K*4){
  roots.add(P.subarray(i,i+3).join())
  assert.ok(anchors.has(P.subarray(i,i+3).join()))
  tips.add(P.subarray(i+4*K-4,i+4*K-1).join())
  widths.push(P[i+3])
  assert.ok(P[i+4*K-1]<P[i+3])
 }
 assert.ok(roots.size>1&&roots.size<tips.size)
 assert.ok(Math.max(...widths)>2*Math.min(...widths))
 assert.notDeepEqual(a[0].P.subarray(0,32),b[0].P.subarray(0,32))
})
test('a sparse measured fringe leaves the rest of the hair alone',()=>{
 const make=fringe_density=>locks({fringe_mm:41,fringe_density,fringe_points:.95})
 const none=make(0),thin=make(.15),full=make(1)
 assert.equal(none.length+1,thin.length)
 assert.deepEqual(full[0].P,thin[0].P)
 assert.ok(Math.abs(thin.at(-1).P.length/full.at(-1).P.length-.15)<.01)
})
test('a straight ponytail keeps its length when the roots have a tight wave',()=>{
 const tail=opts=>locks({style:'now-ponytail',tail_curl:0,fan_mm:72,tail_split:.8,...opts}).filter(s=>s.inBand).at(-1)
 const a=tail({tail_depth_mm:32}),b=tail({tail_depth_mm:32,wave_pitch_mm:17,wave_diameter_mm:3}),c=tail({tail_depth_mm:97})
 assert.equal(a.K,b.K)
 assert.ok(a.P.every((v,i)=>v===b.P[i]))
 const span=({P,K},d)=>{
  const values=[]
  for(let i=4*Math.floor(K*.6)+d;i<P.length;i+=4*K)values.push(P[i])
  values.sort((a,b)=>a-b)
  return values[Math.floor(.95*values.length)]-values[Math.floor(.05*values.length)]
 }
 assert.ok(span(c,2)>span(a,2)+.18)
 assert.ok(Math.abs(span(a,0)-span(c,0))<.06)
})
test('folded loops can spread and flatten without moving the tie',()=>{
 const loops=(bun_width_mm,bun_flat)=>locks({style:'now-messy-bun',bun_width_mm,bun_flat,bun_height_mm:80}).find(g=>g.inBand&&g.K===32)
 const range=({P},d)=>{
  let min=Infinity,max=-Infinity
  for(let i=d;i<P.length;i+=4){min=Math.min(min,P[i]);max=Math.max(max,P[i])}
  return max-min
 }
 const a=loops(110,0),b=loops(180,0),c=loops(180,.9)
 assert.ok(range(b,0)>range(a,0)+.23)
 assert.ok(range(c,1)<range(b,1)-.10)
})
test('a combed part opens a narrow strip at the roots on tied hair',()=>{
 const make=part_width_mm=>locks({style:'now-ponytail',part:'centre',part_fill:.65,wave:.1,part_width_mm})[0]
 const {P,K}=make(0),{P:B}=make(1.6)
 assert.equal(P.length,B.length)
 let moved=0
 for(let i=0;i<P.length;i+=4*K){
  if(Math.hypot(B[i]-P[i],B[i+1]-P[i+1],B[i+2]-P[i+2])>.0001)moved++
 }
 assert.ok(moved>.03*P.length/(4*K)&&moved<.3*P.length/(4*K),String(moved))
})
test('a front section of tied hair can sweep low on either side of the part',()=>{
 const make=extra=>locks({style:'now-ponytail',part:'centre',wave:0,...extra})[0]
 const {P,K}=make({})
 for(const setting of ['brow_drop_l_mm','brow_drop_r_mm']){
  const {P:B}=make({[setting]:42})
  assert.equal(P.length,B.length)
  let down=0,average=0
  for(let i=0;i<P.length;i+=4*K){
   for(let j=i;j<i+3;j++)assert.equal(B[j],P[j])
   const y=i+4*Math.floor(K*.23)+1
   if(P[y]-B[y]>.10){down++;average+=P[i]}
  }
  assert.ok(down>.01*P.length/(4*K),'enough hair crosses the brow')
  assert.ok(setting==='brow_drop_l_mm'?average>0:average<0)
 }
})
