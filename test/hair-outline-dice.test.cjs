const test=require('node:test'),assert=require('node:assert/strict')
const {lifelike}=require('../lib/habits.cjs'),{random}=require('../lib/chance.cjs')
const {adult}=require('../world/habits.json')
const draw=(style,sex,seed,h={},look)=>lifelike({skin:{col:'#cca793'},hair:{style,...h}},()=>random(seed),{year:2024,age:30,sex,west:true,look}).hair
test('adult outlines share a draw across both sides and both views of the crown',()=>{
 for(const [style,sex] of [['now-crew','M'],['now-buzz','M'],['now-ponytail','F'],['now-flow','F']]){
  for(const q of Object.values(adult[sex].outline)){
   assert.ok(q.n>=6)
   for(const a of [q.median,q.sd,...q.modes]){
    assert.equal(a.length,71)
    assert.ok(a.every(Number.isFinite))
   }
  }
  const h=draw(style,sex,89)
  assert.deepEqual(draw(style,sex,89),h)
  assert.notDeepEqual(draw(style,sex,35).outline_l_mm,h.outline_l_mm)
  for(const k of ['l','r','top','back','profile']){
   const v=h['outline_'+k+'_mm']
   assert.equal(v.length,k==='profile'?19:13)
   assert.ok(v.every(t=>t>=-6&&t<=8))
  }
 }
})
test('leave an explicit curve, requested hair and shaved head untouched',()=>{
 const h=draw('now-quiff','M',1,{outline_l_mm:[3,2,1]})
 assert.deepEqual(h.outline_l_mm,[3,2,1])
 assert.equal(h.outline_r_mm,undefined)
 assert.equal(draw('now-crew','M',1,{},{hair:{style:'now-crew'}}).outline_l_mm,undefined)
 assert.equal(draw('now-shaved','M',1).outline_top_mm,undefined)
})
test('a short cut keeps its chosen shape and permits completely even tips',()=>{
 const {cut}=require('../lib/habits.cjs')
 const chosen={sides_mm:13,above_mm:24,forward_mm:11,tufts_mm:0,layered:0,separate:0,lock_variety:0}
 for(const style of ['now-side-part','now-crop','now-quiff']){
  const draw=h=>cut({style,...h},random(29),'M',35)
  const neat=draw({tidy:1}),loose=draw({tidy:0}),fixed=draw(chosen)
  assert.ok(neat.tufts_mm<loose.tufts_mm&&neat.separate<loose.separate)
  for(const key in chosen)assert.equal(fixed[key],chosen[key])
 }
})
