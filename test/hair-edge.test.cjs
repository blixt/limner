/* Growth at the brow and at the crown share the comb. Neither is
   allowed to move the roots, the parting or the sideburns. */
const test=require('node:test'),assert=require('node:assert/strict')
const SI=require('../tools/still.cjs').engine()
const cut=(fine_mm,tufts_mm,opts={})=>{
 const hair={style:'now-quiff',fine_mm,tufts_mm,length_cm:6,col:'#604121',count:3600,...opts}
 const b=SI.build({seed:71,age:30,year:2024,female:0,body:{weight:.5,muscle:.5,shapes:{}},skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},hair,wear:[]})
 const groups=b.strands.filter(s=>s.mat?.id===3)
 const {P,K}=groups[0]
 assert.ok(P.every(Number.isFinite))
 return {P:P.slice(),K,groups,ctx:b.ctx}
}
test('fine front hairs taper and neighbouring crown ends part above fixed roots',()=>{
 const {P:a,K}=cut(0,0),b=cut(12,0).P,c=cut(0,9).P
 assert.equal(a.length,b.length)
 assert.equal(a.length,c.length)
 let fine=0,raised=0,seated=0
 for(let i=0;i<a.length;i+=K*4){
  for(let d=0;d<3;d++){
   assert.equal(a[i+d],b[i+d])
   assert.equal(a[i+d],c[i+d])
  }
  assert.equal(a[i+3],c[i+3])
  if(b[i+3]<.85*a[i+3])fine++
  const j=i+(K-1)*4
  if(c[j+1]-a[j+1]>.005)raised++
  if(c[j+1]===a[j+1])seated++
 }
 assert.ok(fine>10&&raised>10&&seated>30,String([fine,raised,seated]))
})
test('the first fine hairs have tapering ends even in a close crew cut',()=>{
 const opts={old:true,style:'now-crew',length_cm:1.6,sides_mm:5}
 const plain=cut(0,0,opts),soft=cut(10,0,opts)
 assert.equal(soft.groups.length,plain.groups.length+1)
 const {P,K}=soft.groups.at(-1)
 assert.ok(P.every(Number.isFinite)&&P.length>100*K*4)
 for(let j=0;j<P.length;j+=4*K){
  assert.ok(P[j+3]>0&&P[j+4*K-1]<.2*P[j+3])
 }
})
test('a measured hairline turns at the temple and keeps the sideburn and nape independent',()=>{
 const line=(course,changes={})=>SI.mane.hairline({course,...changes},()=>.5)
 const at=(f,s,v)=>f(.84*Math.sin(s/90),7.37+v/100,.50+.84*Math.cos(s/90))
 const base=line([])
 assert.ok(at(base,0,66)>at(line([1]),0,66))
 assert.ok(at(base,54,68)>at(line([0,1]),54,68))
 assert.ok(at(base,72,37)>at(line([0,0,1]),72,37))
 assert.ok(at(base,87,1)>at(line([0,0,0,1]),87,1))
 assert.ok(at(line([],{peak_mm:6}),0,62)>at(base,0,62))
 for(const o of [[-2,-2,-2,-2],[2,2,2,2],[0,-1,2,-1]]){
  const f=line(o)
  for(let i=0;i<110;i+=2)for(let y=-20;y<100;y+=2){
   const d=at(f,i,y)
   assert.ok(d>=0&&d<=1)
  }
  assert.equal(f(.7,7,.1),line(null)(.7,7,.1))
 }
})
test('new short hair gets a stable contour unless the sitter supplies one',()=>{
 const style='now-quiff'
 const pick=(seed,options={})=>SI.mane.settled({age:30,spec:{},rnd:()=>SI.random(seed)},{style,...options}).course
 assert.deepEqual(pick(123),pick(123))
 assert.notDeepEqual(pick(123),pick(444))
 assert.deepEqual(pick(444,{course:[1]}),[1])
 assert.equal(pick(123,{style:'now-flow'}),undefined)
})
test('five temple offsets leave the middle, sideburns and nape in place',()=>{
 const line=(n)=>SI.mane.hairline({course:[0,0,0,0],line_mm:2,temple_mm:n},()=>.5)
 const base=line(),wide=line([8,8,8,8,8]),close=line([-8,-8,-8,-8,-8])
 for(const p of [[0,8.04,1.3],[.7,7.24,.79],[.5,7.6,-.32]]){
  assert.equal(base(...p),wide(...p))
  assert.equal(base(...p),close(...p))
 }
 for(const sign of [-1,1]){
  const p=[sign*.84*Math.sin(.67),8.08,.50+.84*Math.cos(.67)]
  assert.ok(close(...p)>base(...p)&&base(...p)>wide(...p))
  assert.equal(line([0,0,0,0,0])(...p),base(...p))
  assert.equal(line([18,10,2,-6,-14])(...p),line([90,-50,-50,-50,-50])(...p))
 }
})
test('pulled back and coiled hair share the same temple adjustment',()=>{
 const ctx={age:31,female:1,noise:()=>.5,spec:{},fig:{rest:Float32Array.of(.5,7.83,1.17)}}
 for(const make of [h=>SI.women.hairline(ctx,{own:h})[0],h=>SI.coily.scalp(ctx,h).at(.5,7.83,1.17)]){
  assert.equal(make({}),make({temple_mm:[]}))
  assert.ok(make({temple_mm:[7,7,7,7,7]})<make({}))
  assert.ok(make({temple_mm:[-7,-7,-7,-7,-7]})>make({}))
 }
})
test('the sweep can leave short curls in front of both ears without moving their roots',()=>{
 const h={style:'now-ponytail',temple_fade_mm:21,burn_length_mm:39}
 const a=cut(8,0,{...h,temple_curl:0}),b=cut(8,0,{...h,temple_curl:1})
 const none=cut(8,0,{...h,burn_length_mm:0})
 assert.equal(a.groups.length,none.groups.length+1)
 const {P,K}=a.groups.at(-1),Q=b.groups.at(-1).P
 assert.ok(P.every(Number.isFinite)&&Q.every(Number.isFinite))
 let bent=0,left=0,right=0,swept=0
 for(let j=0;j<P.length;j+=4*K){
  assert.deepEqual(P.slice(j,j+4),Q.slice(j,j+4))
  assert.ok(P[j+4*K-1]<.2*P[j+3])
  if(P[j]<0)left++
  else right++
  const end=j+4*(K-1)
  if(P[j+2]-P[end+2]>Math.abs(P[j+1]-P[end+1]))swept++
  if(Math.abs(P[j+14]-Q[j+14])>.001)bent++
 }
 assert.ok(left>200&&right>200&&bent>200,String([left,right,bent]))
 assert.ok(swept>.75*(left+right),'most temple hairs follow the tie back over the ear')
})
test('the short hairs of a tied sweep start above and on both sides of each ear',()=>{
 const {groups,ctx}=cut(8,0,{style:'now-ponytail'})
 const {P,K}=groups.find(g=>g.sparseRoots&&g.K===10)
 const H=SI.women.headOf(ctx)
 for(const side of [-1,1]){
  const ear=H.local(ctx.fig.near([side*.79,7.35,.49]).at)
  let above=false,front=false,back=false
  for(let i=0;i<P.length;i+=4*K){
   const [x,y,z]=H.local(P.subarray(i,i+3))
   if(side*x<.45||!P[i+3])continue
   const u=(z-ear[2])/H.S,v=(y-ear[1])/H.S
   if(Math.abs(u)<.09&&Math.abs(v)<.12)above=true
   if(v<0&&v>-.22){
    if(u>.12&&u<.36)front=true
    if(u<-.11&&u>-.36)back=true
   }
  }
  assert.ok(above&&front&&back,JSON.stringify({side,above,front,back}))
 }
})
test('the first scattered roots also thin a tied sweep, keeping its part in place',()=>{
 const h={style:'now-ponytail',temple_wisps_mm:0}
 const a=cut(0,0,h),b=cut(10,0,h)
 assert.equal(b.groups.length,a.groups.length+1)
 let lost=0,thin=0
 for(let i=0;i<a.P.length;i+=4*a.K){
  assert.deepEqual(b.P.subarray(i,i+3),a.P.subarray(i,i+3))
  if(a.P[i+3]>0&&b.P[i+3]===0)lost++
  else if(b.P[i+3]<a.P[i+3])thin++
 }
 assert.ok(lost>10&&thin>10,String([lost,thin]))
})
test('top highlights spare the fine wisps below the temples',()=>{
 const base={style:'now-pixie',sides_mm:33,temple_wisps_mm:21}
 const a=cut(9,4,base).groups,b=cut(9,4,{...base,streaks:{where:'top',col:'#f7dfb0',amount:.8,width:.6}}).groups
 const side=groups=>groups.find(s=>s.sparseRoots&&s.K===10).col
 const down=a.filter(s=>s.sparseRoots&&s.mat.hair?.vellus)
 assert.ok(down.length>0&&down.every(s=>s.mat.hair.down&&s.mat.hair.shadowLimit<1),'fine roots pass light and cast weaker shadows')
 assert.ok(!a[0].mat.hair.down,'the main locks stay opaque')
 assert.ok(side(a).length>100)
 assert.deepEqual(side(a),side(b))
 assert.notDeepEqual(a[0].col,b[0].col)
})
test('free roots follow the same scalp arc for straight, tied and coiled hair',()=>{
 const ctx={age:31,female:1,noise:()=>.5,spec:{},fig:{rest:Float32Array.of(.5,7.83,1.17)}}
 const p=[.5,7.83,1.17],q=[-.5,7.83,1.17]
 const edge=h=>SI.mane.hairline(h,ctx.noise)
 const a=Array(10).fill(55),b=Array(10).fill(97)
 const h={roots_l_mm:b,roots_r_mm:a}
 for(const make of [x=>edge(x)(...p),x=>SI.women.hairline(ctx,{own:x})[0],x=>SI.coily.scalp(ctx,x).at(...p)]){
  assert.ok(make(h)<make({roots_l_mm:a}))
  assert.equal(make({roots_r_mm:a}),make({}))
  assert.equal(make({roots_l_mm:[1,2]}),make({}))
 }
 assert.ok(edge(h)(...p)<edge(h)(...q))
 for(const v of [[.7,7.25,.78],[.4,7.8,.22],[.1,6.6,-.22]]){
  assert.equal(edge(h)(...v),edge({})(...v))
 }
 assert.equal(edge({...h,bald:3})(...p),edge({bald:3})(...p))
})
test('the two root curves meet at the centre, with no change under a covered side',()=>{
 const noise=()=>.5
 const a={roots_l_mm:Array(10).fill(60),roots_r_mm:Array(10).fill(80)}
 const at=SI.mane.hairline(a,noise)
 assert.ok(Math.abs(at(-.0001,8,1.2)-at(.0001,8,1.2))<1e-5)
 const old={line_mm:12,temple_mm:[4,3,7,5,4],course:[.5,.4]}
 const before=SI.mane.hairline(old,noise),after=SI.mane.hairline({...old,roots_l_mm:a.roots_l_mm},noise)
 for(const x of [0,-.2,-.4,-.6])for(const y of [7.4,7.6,7.8,8,8.2])assert.equal(after(x,y,1.2),before(x,y,1.2))
})
test('a tied sweep can stand higher on one side while making a gradual turn over the ear',()=>{
 const hair={style:'now-ponytail',length_cm:45,part:'centre',count:3600,col:'#644426',sweep_l_mm:15,sweep_r_mm:15,beside_r_mm:7,beside_l_mm:19,high_l_mm:12,temple_wisps_mm:0}
 const b=SI.build({seed:71,age:30,year:2024,female:1,body:{weight:.5,muscle:.5,shapes:{}},skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},hair,wear:[]})
 const {P}=b.strands.find(s=>s.mat?.id===3),{HD}=SI.women.start(b.ctx,hair,{tint:false})
 const rows=[[],[],[]]
 for(let i=0;i<P.length;i+=4){
  const [x,y,z]=HD.local(P.subarray(i,i+3)),row=Math.round(10*y)
  if(Math.abs(x)<.4||Math.abs(z)>.55||P[i+3]<.0001)continue
  if(x>0&&row===3)rows[0].push(x)
  if(row===6)rows[x>0?1:2].push(Math.abs(x))
 }
 const [lower,upper,other]=rows.map(xs=>xs.sort((a,b)=>a-b)[Math.floor(.99*xs.length)])
 assert.ok(upper>other+.04,'left lift')
 assert.ok(lower-upper<.12,'the side runs on up into the crown')
})
test('the left and right sideburns can stop at different heights and widths',()=>{
 const line=SI.grown.burnsOf({burn_length_l_mm:42,burn_length_r_mm:19,burn_width_l_mm:24,burn_width_r_mm:10,burn_tip_mm:6},()=>-.2)
 assert.ok(line(.72,7.16,.77)>0&&line(-.72,7.16,.77)<0)
 assert.ok(line(.72,7.47,.85)>0&&line(-.72,7.47,.85)<0)
 const shifted=SI.grown.burnsOf({burn_length_mm:42,burn_width_mm:10,burn_tip_mm:8,burn_forward_mm:10},()=>-.2)
 assert.ok(shifted(.72,7.16,.87)>0&&shifted(.72,7.16,.77)<0)
})
test('tied hair can thicken along the ear without moving the main sweep',()=>{
 const sweep=ear_under=>cut(8,0,{style:'now-ponytail',length_cm:32,ear_under})
 const low=sweep(0),high=sweep(1)
 const fine=hair=>hair.groups.find(g=>g.sparseRoots&&g.K===10).P
 assert.ok(fine(high).every(Number.isFinite))
 assert.ok(fine(high).length>2*fine(low).length)
 assert.deepEqual(high.P,low.P)
})
test('a tie can reveal some skin behind the ear while keeping its comb and roots',()=>{
 const sweep=ear_clear_mm=>cut(8,0,{style:'now-ponytail',length_cm:32,ear_clear_mm})
 const {P,K}=sweep(0),Q=sweep(12).P
 assert.equal(P.length,Q.length)
 let fine=0,unchanged=0
 for(let i=0;i<P.length;i+=4*K){
  for(let d=0;d<3;d++)assert.equal(P[i+d],Q[i+d])
  if(Q[i+3]<P[i+3]*.5)fine++
  if(Q[i+3]===P[i+3])unchanged++
 }
 assert.ok(fine>10&&unchanged*4*K>.85*P.length,String([fine,unchanged]))
})
test('a close clip shades the scalp on three sides of the ear and leaves the rim clear',()=>{
 const sample=(sides_mm,ear_under)=>{
  const hair={style:'now-buzz',mm:5,sides_mm,ear_under,fade:'mid',col:'#241b19',count:3600}
  const b=SI.build({seed:71,age:30,year:2024,female:0,body:{weight:.5,muscle:.5,shapes:{}},skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},hair,wear:[]})
  if(b.ctx.clippedHair){
   const cut=b.strands.filter(s=>s.mat?.id===3&&s.K===4)
   assert.ok(cut.some(s=>s.mat.hair.crown&&!s.mat.hair.vellus))
   assert.ok(cut.some(s=>!s.mat.hair.crown&&s.mat.hair.vellus))
  }
  const {c,rest}=b.ctx.skin
  const rim=[],front=[],back=[]
  let total=0,n=0
  for(let i=0;i<rest.length;i+=3){
   const x=Math.abs(rest[i]),y=rest[i+1],z=rest[i+2]
   if(x>.56&&x<.717&&y>7.23&&y<7.4){
    if(z>.68&&z<.77)front.push(c[i])
    if(z>.18&&z<.30)back.push(c[i])
   }
   if(z<.38||z>.58)continue
   if(x>.63&&y>7.47&&y<7.54){total+=c[i];n++}
   if(x>.79&&y>7.1&&y<7.29)rim.push(c[i])
  }
  assert.ok(rim.length&&n)
  const mean=a=>a.reduce((u,v)=>u+v,0)/a.length
  return {rim,arch:total/n,front:mean(front),back:mean(back),clip:!!b.ctx.clippedHair}
 }
 const short=sample(3),long=sample(11),bare=sample(3,0)
 assert.ok(short.clip&&!long.clip)
 assert.ok(short.arch<long.arch)
 assert.deepEqual(short.rim,long.rim)
 for(const region of ['arch','front','back'])assert.ok(short[region]<bare[region],region)
 assert.deepEqual(short.rim,bare.rim)
})
test('a receding hairline leaves no scalp down rooted just above the eyebrows',()=>{
 const hair={style:'now-crew',length_cm:2,bald:4,thick:.7,grey:1,col:'#604121',count:3600}
 const b=SI.build({seed:71,age:81,year:2024,female:0,body:{weight:.5,muscle:.5,shapes:{}},skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},hair,wear:[]})
 const hd=SI.women.start(b.ctx,hair,{tint:false}).HD
 let roots=0
 for(const {P,K,mat} of b.strands){
  if(mat?.id!==3||!mat.hair?.vellus||K!==6)continue
  for(let j=0;j<P.length;j+=4*K){
   const [x,y,z]=hd.local(P.subarray(j,j+3))
   roots++
   assert.ok(!(Math.abs(x)<.33*hd.S&&y<.65*hd.S&&z>.5*hd.S),'scalp root on the bare forehead')
  }
 }
 assert.ok(roots>0,'fine hairs remain at the edge')
})
test('a bare crown leaves the remaining side hairs in place when the top is raised',()=>{
 const cutSide={style:'now-side-part',bald:4,count:320,split_mm:-30,sides_mm:12}
 const plain=cut(0,0,cutSide),raised=cut(0,0,{...cutSide,above_mm:40})
 assert.ok(plain.P.length)
 assert.equal(raised.P.length,plain.P.length)
 assert.ok(plain.P.every((v,i)=>v===raised.P[i]),'top volume lifts the side hairs')
})
