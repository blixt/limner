const test=require('node:test'),assert=require('node:assert/strict')
const SI=require('../tools/still.cjs').engine()

function sweep(hair){
 const b=SI.build({seed:82,age:30,year:2024,female:1,body:{weight:.5,muscle:.5,shapes:{}},
  skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},wear:[],hair:{col:'#613d32',count:3600,...hair}})
 const sets=b.strands.filter(s=>s.mat?.id===3)
 assert.ok(sets.length)
 for(const s of sets)assert.ok(s.P.every(Number.isFinite),'including fine hairs without a leading lock')
 return sets[0]
}

test('varying the first bend of a tied sweep keeps the same roots',()=>{
 const cut={style:'now-ponytail',length_cm:45,part:'left',part_width_mm:2,sweep_r_mm:22,wave:.23}
 const a=sweep({...cut,lock_variety:0}),b=sweep({...cut,lock_variety:1})
 assert.equal(a.K,b.K)
 assert.equal(a.P.length,b.P.length)
 let moved=0
 for(let j=0;j<a.P.length;j+=4*a.K){
  for(let d=0;d<3;d++)assert.equal(a.P[j+d],b.P[j+d])
  if(Math.abs(a.P[j+12]-b.P[j+12])>.005)moved++
 }
 assert.ok(moved>10)
})

test('straight hair tucked behind the ears grows from both sides of the crown and hangs free',()=>{
 const {P,K}=sweep({style:'h_long',part:'right',length_cm:40,tucked:true,in_front:'none',curl:.08})
 let left=0,right=0,down=0
 for(let i=0;i<P.length;i+=4*K){
  const end=i+4*(K-1)
  if(P[end+1]<P[i+1]-1)down++
  if(P[i+1]>7.8){
   if(P[i]>.15)left++
   if(P[i]<-.15)right++
  }
 }
 assert.ok(left>50&&right>50&&down>100)
})

test('loose front sections reach both shoulders and cast fine shadows at the tips',()=>{
 const {P,K,mat}=sweep({style:'h_long',part:'centre',length_cm:36,in_front:'both',curl:.2})
 let left=0,right=0
 for(let i=0;i<P.length;i+=4*K){
  const end=i+4*(K-1)
  if(P[end+1]>6.2||P[end+2]<.45)continue
  if(P[end]<-.2)left++
  if(P[end]>.2)right++
 }
 assert.ok(left>10&&right>10,`front locks at the shoulders: ${left} left and ${right} right`)
 assert.ok(mat.hair.shadowLimit>0&&mat.hair.shadowLimit<=1)
})
