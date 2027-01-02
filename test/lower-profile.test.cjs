const test=require('node:test'),assert=require('node:assert/strict')
const SI=require('../tools/still.cjs').engine(),{plan}=require('../lib/world.cjs')
const ask={place:'London',year:2012,medium:'passport',age:30,seed:'outline',sex:'M'}
function marks(profile_mm){
 const s=SI.faceless({seed:37,year:2020,age:30,female:0,body:{weight:.45,muscle:.5,shapes:{}},wear:[],hair:null,skin:{col:'#965942'},lips:{profile_mm}})
 const fig=SI.order.figure({...s,...s.body}),ctx=SI.order.open(s,fig)
 ctx.camera=SI.order.camera(s,fig)
 for(const q of SI.order.steps(ctx,s)){q.run(q.w);if(q.id==='face')break}
 const at=SI.faceparts.seat(fig)
 return [6.91,6.664,6.619,6.597,6.44,6.31].map(y=>100*SI.dot(at(0,y).at,fig.head.front))
   .concat(100*SI.dot(fig.near([0,6.16,1.22]).at,fig.head.up))
}
test('profile offsets move the upper lip, contact and chin floor in their local directions',()=>{
 const a=marks(),b=marks(Array(17).fill(1)),d=b.map((v,i)=>v-a[i])
 assert.ok(Math.abs(d[0])<.001,d.join(', '))
 for(const v of d.slice(1,6))assert.ok(v>.72&&v<1.17,d.join(', '))
 assert.ok(Math.abs(d[2]-d[3])<.08,d.join(', '))
 assert.ok(d[6]<-.68,d.join(', '))
})
test('resting profiles vary smoothly and repeat with the seed',()=>{
 for(const sex of ['M','F']){
  const rows=Array.from({length:24},(_,i)=>plan({...ask,sex,seed:'profile '+i}).spec.lips.profile_mm)
  assert.deepEqual(rows[0],plan({...ask,sex,seed:'profile 0'}).spec.lips.profile_mm)
  for(const a of rows){
   assert.equal(a.length,17)
   assert.ok(a.every((v,i)=>Math.abs(v)<=4&&(!i||Math.abs(v-a[i-1])<2.8)))
  }
  assert.ok(new Set(rows.map(a=>a[3])).size>20)
  assert.ok(new Set(rows.map(a=>a[12])).size>20)
 }
})
test('an explicit resting profile survives the adult draw',()=>{
 const {lifelike}=require('../lib/habits.cjs'),{random}=require('../lib/chance.cjs')
 const profile_mm=Array.from({length:17},(_,i)=>.1*i)
 const lips={profile_mm}
 const s=lifelike({skin:{col:'#cca793'},body:{},lips},()=>random(19),ask)
 assert.deepEqual(s.lips.profile_mm,profile_mm)
 assert.deepEqual(lips,{profile_mm})
})
