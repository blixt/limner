const test=require('node:test'),assert=require('node:assert/strict')
const {cut,lifelike}=require('../lib/habits.cjs')
const {random,seedOf}=require('../lib/chance.cjs')
const hair=(seed,h={},age=30)=>cut({style:'now-lob',...h},random(seed),'F',age)

test('loose locks cross and taper without changing an explicit setting',()=>{
 const rolls=Array.from({length:48},(_,i)=>hair(i+1))
 for(const h of rolls){
  assert.ok(h.tip_spread_mm>=18&&h.tip_spread_mm<=30)
  assert.ok(h.crossing>=0&&h.crossing<=1)
  assert.ok(h.lock_variety>=0&&h.lock_variety<=1)
  assert.ok(h.lock_mm>=6&&h.lock_mm<=13)
 }
 assert.ok(rolls.some(h=>h.roll_l_mm>h.roll_r_mm))
 assert.ok(rolls.some(h=>h.roll_r_mm>h.roll_l_mm))
 assert.deepEqual(rolls[0],hair(1))
 const given={roll_mm:2,lock_mm:4,thick:0,tip_spread_mm:0,flyaways:0}
 const h=hair(7,given)
 for(const k in given)assert.equal(h[k],given[k])
 assert.equal(h.roll_l_mm,undefined)
 assert.equal(hair(7,{style:'now-flow'}).roll_r_mm,undefined)
 for(const a of [hair(7,{},12),hair(7,{style:'now-coils'}),hair(7,{style:'now-crew'})])assert.equal(a.tip_spread_mm,undefined)
 const tail=hair(7,{style:'now-ponytail',tail_split:0})
 assert.equal(tail.tail_split,0)
 assert.ok(tail.clumping>=0&&tail.clumping<=1)
})
test('trim and camera shadow carry the measured beard reach only on adult men',()=>{
 const draw=(seed,beard,sex='M',age=30,skin={})=>lifelike({age,beard,skin:{col:'#ba9573',stubble:.45,...skin}},k=>random(seedOf(seed+' '+k)),{sex,age,year:2026,west:true})
 const short={style:'short',mm:6}
 const a=draw(1,short)
 assert.deepEqual(a,draw(1,short))
 assert.equal(a.beard.mm,6)
 assert.ok(a.beard.throat_down_mm>=4&&a.beard.throat_down_mm<=23)
 assert.equal(draw(1,{...short,throat_down_mm:0}).beard.throat_down_mm,0)
 assert.equal(draw(1,{style:'full'}).beard.throat_down_mm,undefined)
 const s=Array.from({length:30},(_,i)=>draw(i,{style:'stubble'}).skin.shadow)
 assert.ok(new Set(s.map(b=>b.throat_down_mm)).size>10)
 assert.ok(s.every(b=>b.throat<=0||b.throat_back_mm>=0&&b.throat_back_mm<=12))
 const shadow={of:.3,mm:.4,throat_down_mm:0}
 assert.deepEqual(draw(2,null,'M',30,{shadow}).skin.shadow,shadow)
 assert.equal(draw(2,null,'M',16).skin.shadow,undefined)
 assert.equal(draw(2,null,'F').skin.shadow,undefined)
})

test('a short beard takes curl from the scalp unless specified',()=>{
 const draw=(curl,beard)=>lifelike({age:30,beard:{style:'short',...beard},hair:{style:'now-coils',curl},skin:{col:'#ba9573'}},k=>random(seedOf('curl '+k)),{sex:'M',age:30,year:2026,west:true}).beard
 assert.ok(draw(.8).curl>draw(0).curl)
 assert.equal(draw(.8,{curl:0}).curl,0)
})

test('modern makeup leaves explicit shades and the no-makeup preset alone',()=>{
 const draw=(sex,look,makeup)=>lifelike({age:31,skin:{col:'#ba9573'},makeup},k=>random(seedOf('powder '+k)),{sex,age:31,year:2026,west:true,look})
 const own={cheeks:{col:'#b33629',amount:.72},liner:{col:'#1e141a',amount:.91,wrap:.55}}
 assert.deepEqual(draw('F',{makeup:own},own).makeup,own)
 assert.equal(draw('F',{presets:['makeup/none']}).makeup,undefined)
 assert.equal(draw('M').makeup,undefined)
 assert.deepEqual(draw('F'),draw('F'))
})

test('adult mascara does not carry over to children or replace specified lash lengths',()=>{
 const draw=(sex,age,lash)=>lifelike({age,skin:{col:'#ba9573'},eyes:{lash}},k=>random(seedOf('fringe '+k)),{sex,age,year:2026,west:true}).eyes.lash
 const girl=draw('F',7),man=draw('M',32)
 assert.equal(girl.flare_mm??0,0)
 assert.ok(girl.thick<=1 && girl.lower_len<=1)
 assert.ok(man.lower_thick<=1.45,String(man.lower_thick))
 const own={len:1.75,lower_len:1.4,thick:1.94,flare_mm:5}
 const chosen=draw('F',27,own)
 for(const k in own)assert.equal(chosen[k],own[k])
})

test('young cuts leave the temples full unless a hairline was specified',()=>{
 for(const [style,sex] of [['now-bob','F'],['now-buzz','M'],['now-quiff','M']]){
  for(const age of [3,7,11,15,17,19]){
   const h=cut({style},random(age),sex,age)
   assert.ok(h.line_mm<=2&&h.corner_l_mm<=0&&h.corner_r_mm<=0)
   assert.ok(h.fine_mm>0)
   assert.equal(h.course,undefined)
   const own=cut({style,line_mm:3,corner_mm:7,fine_mm:0},random(age),sex,age)
   assert.equal(own.line_mm,3)
   assert.equal(own.corner_mm,7)
   assert.equal(own.corner_l_mm,undefined)
   assert.equal(own.fine_mm,0)
  }
 }
})

test('young bare lips have a dry rim and retain a specified finish',()=>{
 const draw=lips=>lifelike({age:5,skin:{col:'#986349'},lips},k=>random(seedOf('young '+k)),{sex:'F',age:5,year:2026,west:true}).lips
 const lips=draw({})
 assert.ok(lips.gloss>=0&&lips.gloss<=.02)
 assert.ok(lips.fade_mm>=1.6&&lips.fade_mm<=5)
 assert.equal(draw({gloss:.2}).gloss,.2)
 assert.equal(draw({fade_mm:1}).fade_mm,1)
})
