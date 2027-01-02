const SI=require('../tools/still.cjs').engine()
const test=require('node:test'),assert=require('node:assert/strict')
test('short sides lie back and down above the ears, even under a high quiff',()=>{
const hair={style:'now-quiff',length_cm:6,col:'#604121',count:5600,volume:.85,sides_mm:22,tousle:.7,beside_mm:13,high_l_mm:7}
const b=SI.build({seed:71,age:30,year:2024,female:0,body:{weight:.5,muscle:.5,shapes:{}},skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},hair,wear:[]})
const {P,K}=b.strands.find(s=>s.mat?.id===3),hd=SI.women.start(b.ctx,hair,{tint:false}).HD
// The corner above the temple must survive combing down the sides.
const upper=[]
for(let j=0;j<P.length;j+=4){
 const [x,y,z]=hd.local(P.subarray(j,j+3))
 if(Math.abs(y/hd.S-.60)<.05&&z>=-.20&&P[j+3]>.00015)upper.push(Math.abs(x)/hd.S)
}
upper.sort((a,b)=>a-b)
const width=upper[Math.floor(upper.length*.98)]
assert.ok(width>.66&&width<.80,'width at the turn into the crown')
const a=[]
for(let j=0;j<P.length;j+=4*K){
 const [x,y,z]=hd.local(P.subarray(j,j+3)),r=Math.hypot(x,y,z),k=j+4*(K-1)
 if(Math.abs(x)/r<.79||y/r>.51||y/r<.19||z/r<-.21||z/r>.43||P[k+3]<=0)continue
 const q=hd.local(P.subarray(k,k+3))
 a.push([b.ctx.bare.at(...P.subarray(k,k+3)),q[1]-y,q[2]-z])
}
const at=(k,t)=>a.map(v=>v[k]).sort((a,b)=>a-b)[Math.floor(t*a.length)]
assert.ok(a.length>100)
assert.ok(at(0,.98)<.15 && at(0,.9)>.06,'fine tips stay close to the requested outline')
assert.ok(at(1,.9)<-.04 && at(2,.9)<-.04,'most of them fall and run back')
})
test('a crew cut grows fine groups through the crown and accepts a custom fan',()=>{
 const make=(cut={})=>{
  const hair={style:'now-crew',length_cm:2,sides_mm:5,col:'#ac9461',grey:.23,cut,count:4000}
  const b=SI.build({seed:54,age:32,year:2024,female:0,body:{weight:.5,muscle:.5,shapes:{}},skin:{col:'#b69280'},eyes:{iris:'#596742'},hair,wear:[]})
  return b.strands.find(s=>s.mat?.id===3)
 }
 const {mat,P}=make()
 assert.ok(P.every(Number.isFinite))
 assert.ok(Math.max(...mat.hair.fan.slice(0,3))<=.016)
 const custom=make({fan:[.02,.024,.022,.15],kids:6})
 assert.equal(custom.mat.hair.kids,6)
 assert.equal(custom.mat.hair.fan[3],.15)
})
test('the side comb on a buzz cut leaves the crown at full length',()=>{
 const make=sides_mm=>{
  const hair={style:'now-buzz',mm:8,sides_mm,fade:'none',density:.5,col:'#51372f',cluster:1}
  const b=SI.build({seed:63,age:30,year:2024,body:{weight:.5,muscle:.5,shapes:{}},skin:{col:'#b69280'},eyes:{iris:'#596742'},hair,wear:[]})
  const hd=SI.women.start(b.ctx,hair,{tint:false}).HD
  const side=[],top=[]
  // The bevel on the crown and the matte sides are separate batches.
  for(const {P,K} of b.strands.filter(s=>s.mat?.id===3&&s.K===4))for(let i=0;i<P.length;i+=K*4){
   const [x,y,z]=hd.local(P.subarray(i,i+3)),j=i+4*(K-1)
   const length=100*Math.hypot(P[j]-P[i],P[j+1]-P[i+1],P[j+2]-P[i+2])
   if(y>.83)top.push(length)
   if(Math.abs(x)>.60&&Math.abs(z)<.18&&Math.abs(y)<.17)side.push(length)
  }
  return [side,top].map(a=>{assert.ok(a.length>20);return a.sort((a,b)=>a-b)[a.length>>1]})
 }
 const [short,top]=make(3),[full,crown]=make(8)
 assert.ok(full>short+2)
 assert.ok(Math.abs(top-crown)<.1)
})
test('a deep part draws the small side in above the ear, keeping the fine hairs',()=>{
 const make=(style,split_mm)=>{
  const hair={style,split_mm,part:'left',part_fill:.85,front_cm:10,sides_mm:33,beside_mm:25,col:'#604121',count:4200}
  const b=SI.build({seed:71,age:30,year:2024,female:0,body:{weight:.5,muscle:.5,shapes:{}},skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},hair,wear:[]})
  const locks=b.strands.filter(s=>s.mat?.id===3)
  for(const s of locks)assert.ok(s.P.every(Number.isFinite))
  return {locks,ctx:b.ctx}
 }
 make('now-quiff',7)
 const {locks,ctx}=make('now-pixie',37)
 const [{P}]=locks,ear=ctx.fig.near([.79,7.35,.49]).at
 const gaps=[]
 for(let i=0;i<P.length;i+=4){
  if(P[i+3]<.00015||P[i]<.50||Math.abs(P[i+2]-ear[2])>.25)continue
  if(P[i+1]-ear[1]<.04||P[i+1]-ear[1]>.19)continue
  gaps.push(ctx.bare.at(...P.subarray(i,i+3)))
 }
 gaps.sort((a,b)=>a-b)
 assert.ok(gaps.length>30)
 assert.ok(gaps[Math.floor(.98*gaps.length)]<.12)
})
test('feathering the front thins groups of tips without moving the roots or cutting the back',()=>{
 const make=front_feather=>{
  const hair={style:'now-crop',length_cm:5,sides_mm:12,comb:'forward',count:4200,col:'#765547',front_feather}
  const b=SI.build({seed:63,age:30,year:2024,body:{weight:.5,muscle:.5,shapes:{}},skin:{col:'#b69280'},eyes:{iris:'#596742'},hair,wear:[]})
  const {P,K}=b.strands.find(s=>s.mat?.id===3)
  return {P,K,hd:SI.women.start(b.ctx,hair,{tint:false}).HD}
 }
 const {P,K,hd}=make(0),{P:Q}=make(1)
 assert.equal(P.length,Q.length)
 assert.ok(Q.every(Number.isFinite))
 let fine=0,back=0
 for(let i=0;i<P.length;i+=4*K){
  const j=i+(K-1)*4
  for(let k=i;k<i+4;k++)assert.equal(P[k],Q[k])
  if(P[j+3]>Q[j+3]*1.3)fine++
  if(hd.local(P.subarray(i,i+3))[2]<0&&hd.local(P.subarray(j,j+3))[2]<0){
   for(let k=j;k<j+4;k++)assert.equal(P[k],Q[k])
   back++
  }
 }
 assert.ok(fine>25&&back>300,`${fine} thinner tips, ${back} at the back`)
})
