const test=require('node:test'),assert=require('node:assert/strict')
const clay=require('../tools/clay.cjs'),{check}=require('../lib/settings.cjs')
const skin=outline=>clay.sitter({seed:11,age:32,year:2024,female:1,body:{weight:.45,muscle:.5,shapes:{}},outline},{face:false}).skin
test('a cheek moves with its outline, leaving the other side and the centre alone',()=>{
 const l_mm=Array(9).fill(3),zero=Array(9).fill(0)
 assert.deepEqual(check({outline:{l_mm,r_mm:zero}}),[])
 const {rest,p}=skin(),base=skin({l_mm:zero}).p,moved=skin({l_mm}).p
 assert.deepEqual(base,p)
 let count=0,left=0,right=0,front=0
 for(let i=0;i<rest.length;i+=3){
  const x=rest[i],y=rest[i+1],z=rest[i+2]
  const dx=100*(moved[i]-p[i]),dz=100*(moved[i+2]-p[i+2])
  if(x<.06)right=Math.max(right,Math.abs(dx),Math.abs(dz))
  if(y>6.80&&y<6.95&&x>.57&&z>.94&&z<1.14){count++;left+=dx}
  if(y>6.80&&y<6.95&&x>.40&&x<.54&&z>1.23)front=Math.max(front,dz)
 }
 assert.ok(count>0&&left/count>2.6&&left/count<3.1,'left cheek displacement '+left/count)
 assert.ok(front>.5,'the slope comes forward with the outline')
 assert.ok(right<.02,'opposite side displacement '+right)
})
test('the jaw turns out beside the chin without changing the centre or advancing the profile',()=>{
 const make=outline=>clay.sitter({seed:11,age:32,year:2024,female:1,body:{weight:.45,muscle:.5,shapes:{}},outline})
 const spec={jaw_l_mm:[3,3,3]},a=make(),b=make(spec)
 assert.deepEqual(check({outline:spec}),[])
 const axis=b.fig.head,{rest,p}=a.skin,q=b.skin.p
 let moved=0,front=0,centre=0
 for(let i=0;i<rest.length;i+=3){
  const shift=v=>100*((q[i]-p[i])*v[0]+(q[i+1]-p[i+1])*v[1]+(q[i+2]-p[i+2])*v[2])
  front=Math.max(front,Math.abs(shift(axis.front)))
  if(rest[i]<.015)centre=Math.max(centre,Math.abs(shift(axis.up)),Math.abs(shift(axis.right)))
  else if(shift(axis.right)>2&&shift(axis.up)<-.5)moved++
 }
 assert.ok(moved>20,'the jaw moves out and down')
 assert.ok(centre<.01,'the middle and opposite side stay put')
 assert.ok(front<.01,'no forward shift')
})
