const test=require('node:test'),assert=require('node:assert/strict')
const {plan}=require('../lib/index.cjs')

test('a named measurement conditions the same joint draw, independently of word order',()=>{
 const nose='body.shapes.nose-scale-horiz',mouth='body.shapes.mouth-scale-horiz'
 const draw=faceWords=>plan({place:'London',age:37,year:2026,sex:'M',seed:25,look:{faceWords}}).spec
 const a=draw({[nose]:1.5,[mouth]:-.8}),b=draw({[nose]:-1.5,[mouth]:-.8})
 assert.deepEqual(a,draw({[mouth]:-.8,[nose]:1.5}))
 assert.deepEqual(draw({}),draw())
 const others=s=>{
  const {'nose-scale-horiz':width,...rest}=s.body.shapes
  return {width,rest}
 }
 assert.ok(others(a).width>others(b).width)
 assert.notDeepEqual(others(a).rest,others(b).rest)
 assert.deepEqual(a.wear,b.wear)
 assert.deepEqual(a.hair,b.hair)
 assert.throws(()=>draw({imaginary:1}),/Invalid face measurement/)
})

test('named clothes pass through the usual wardrobe and grooming rules',()=>{
 const look={clothes:{top:{id:'shirt'},coat:{id:'denim',col:'#557799'}},beard:0,stubble:.76}
 for(const [sex,age] of [['M',7],['F',24],['M',24]]){
  const {spec:s}=plan({age,sex,year:2026,place:'Nairobi',seed:25,dress:'plain',look})
  assert.equal(s.wear.find(w=>w.id==='outer_denim_jacket').cloth.col,'#557799')
  assert.ok(s.wear.some(w=>w.id.startsWith('chest_')))
  assert.equal(s.skin.stubble,age===24&&sex==='M'?.76:0)
 }
})

test('resting eyelids vary between adults and respect an explicit opening',()=>{
 const eyes=(seed,look,age=37)=>plan({place:'London',age,year:2026,sex:'M',seed,look}).spec.eyes
 const seeds=Array.from({length:24},(_,i)=>i)
 const openings=seeds.map(i=>eyes(i).shut)
 const rested=seeds.find(i=>openings[i]>0)
 assert.notEqual(rested,undefined)
 assert.ok(openings.some(x=>!x))
 assert.equal(eyes(rested).shut,openings[rested])
 assert.equal(eyes(rested,{shapes:{'expression/close':.7}}).shut,.7)
 assert.ok(!eyes(rested,{shapes:{'eyes/open':.1}}).shut)
 assert.ok(!eyes(rested,{shapes:{'eyes/lid@l':.2}}).shut)
 assert.ok(!eyes(rested,{},9).shut)
})
test('adult eye reach leaves children and explicit sizes alone',()=>{
 const eyes=(look,age=32)=>plan({place:'London',age,year:2026,sex:'F',seed:12,look}).spec.eyes
 assert.ok(eyes({}).outer_mm>0)
 assert.equal(eyes({},13).outer_mm,undefined)
 assert.equal(eyes({shapes:{'eyes/size':-.4}}).outer_mm,undefined)
 assert.equal(eyes({shapes:{'eyes/reach':-.65}}).outer_mm,-.65)
 assert.equal(eyes({set:{eyes:{outer_mm:0}}}).outer_mm,0)
 assert.equal(eyes({eyes:{r:{outer_mm:-.5}}}).r.outer_mm,-.5)
})
test('a fractional age below 18 permits neither a beard nor stubble',()=>{
 const make=age=>plan({place:'London',year:2026,sex:'M',age,look:{stubble:.8,stache:true,beard:0}}).spec
 for(const age of [16,17,17.5,17.99]){
  const s=make(age)
  assert.ok(!s.beard)
  assert.equal(s.skin.stubble,0)
 }
 assert.equal(make(18).skin.stubble,.8)
})

test('adult faces can lean either way and keep a chosen side or an even pair',()=>{
 const draw=(seed,look)=>plan({place:'London',age:34,year:2026,sex:'F',seed,look}).spec
 const heads=Array.from({length:16},(_,i)=>draw(i))
 for(const key of ['asym-mouth-2','asym-eye-2','nose-lean']){
  const values=heads.map(s=>s.body.shapes[key])
  assert.ok(values.some(x=>x<0)&&values.some(x=>x>0),key)
 }
 const fixed=draw(0,{shapes:{'sides/chin':.24,'sides/mouth':0,'nose/lean':-.2,
   'nose/nostril-up@l':.8},set:{brows:{uneven_mm:0}}})
 assert.equal(fixed.body.shapes['asym-jaw-3'],.24)
 assert.equal(fixed.body.shapes['asym-mouth-1']??0,0)
 assert.equal(fixed.body.shapes['nose-lean'],-.2)
 assert.equal(fixed.nose.l.up_mm,.8)
 assert.equal(fixed.nose.r.up_mm,heads[0].nose.r.up_mm)
 assert.equal(fixed.brows.uneven_mm,0)
})

test('the nose keeps a chosen bridge, wing contact and nostril shade',()=>{
 const draw=look=>plan({place:'London',age:30,year:2026,sex:'M',seed:4,look}).spec
 const raw=draw({set:{skin:{wingShade:0},nose:{socketFill:.41,l:{socketFill:.28}}}})
 assert.equal(raw.skin.wingShade,0)
 assert.equal(raw.nose.socketFill,.41)
 assert.equal(raw.nose.l.socketFill,.28)
 assert.equal(raw.nose.r.socketFill,undefined)
 const named=draw({shapes:{'nose/socket-fill':-.25,'skin/nostril-shade':.27,'nose/sill':.4}})
 assert.equal(named.nose.socketFill,-.25)
 assert.equal(named.nose.l.socketFill,undefined)
 assert.equal(named.skin.nostrilShade,.27)
 assert.equal(named.nose.sill_mm,.4)
})
