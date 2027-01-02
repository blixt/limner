const test=require('node:test'),assert=require('node:assert/strict')
const {plan}=require('../lib/world.cjs'),{lifelike}=require('../lib/habits.cjs')
const {random}=require('../lib/chance.cjs'),S=require('../world/shapes.cjs')
const request={place:'Accra',year:2026,sex:'F',medium:'passport',seed:'adult years'}

test('an explicit head skips both the joint draw and its adult age changes',()=>{
 for(const age of [20,48,80]){
  const body={born:Array(100).fill(0),shapes:{'age-jowl':.32}},cheeks={hollow_mm:-.84}
  const out=lifelike({body,cheeks,age,skin:{col:'#cca793'}},()=>random(19),{...request,age})
  assert.deepEqual(out.body,body)
  assert.deepEqual(out.cheeks,cheeks)
  assert.equal(out.eyes?.l?.hood_mm,undefined)
 }
})
test('resting tissue ages independently of expression and leaves measured controls alone',()=>{
 for(const sex of ['F','M']){
  const shapes={'eyes/hood@l':1.4,'eyes/pad':-.6,'cheeks/depth':1.1,'jaw/jowls':.06,'jaw/under-fold':2,'jaw/pad':3,'mouth/upper-edge':.55}
  const q={...request,sex,age:75,look:{shapes}}
  const a=plan(q).spec,b=plan({...q,look:{shapes:{...shapes,'expression/smile':.5}}}).spec
  for(const [k,x] of Object.entries(shapes))assert.equal(S.read(a)[k],x,k)
  assert.equal(a.eyes.r.hood_mm,b.eyes.r.hood_mm)
  assert.deepEqual(a.cheeks,b.cheeks)
  assert.deepEqual(a.jaw,b.jaw)
 }
})
test('fuller tissue sits behind the chin and a deliberate smooth throat stays smooth',()=>{
 const {adult}=require('../lib/age.cjs')
 const at=(weight,look)=>{
  const s={body:{weight,shapes:{}},eyes:{l:{},r:{}},brows:{},cheeks:{},jaw:{pad_mm:0,under_fold_mm:0},lips:{}}
  adult(s,random(314),{age:40,sex:'M',look})
  return s.jaw
 }
 const lean=at(.32),full=at(.78)
 assert.ok(full.pad_mm>lean.pad_mm&&full.under_fold_mm>lean.under_fold_mm)
 const set=at(.78,{set:{jaw:{pad_mm:0,under_fold_mm:0}}})
 assert.equal(set.pad_mm,0)
 assert.equal(set.under_fold_mm,0)
})
test('adult plans keep the changes finite and a child retains the growth model',()=>{
 for(const age of [6,12,17,18,20,35,50,65,85]){
  const s=plan({...request,age}).spec
  if(age<18){assert.equal(s.eyes.l?.hood_mm,undefined);continue}
  for(const side of ['l','r']){
   const e=s.eyes[side]
   assert.ok(e.hood_mm>=0&&e.hood_mm<=5)
   assert.ok(e.pad_mm>=-2&&e.pad_mm<=5)
   assert.ok(e.sag>=0&&e.sag<=1)
  }
  assert.ok(Number.isFinite(s.cheeks.hollow_mm))
 }
})
test('a single adult keeps the asymmetry of the lids as the pads settle and lips thin',()=>{
 const {adult}=require('../lib/age.cjs')
 const at=age=>{
  const s={body:{weight:.45,shapes:{'chin-jaw-drop':.5}},eyes:{l:{hood_mm:.3},r:{hood_mm:.8}},brows:{},cheeks:{},jaw:{},lips:{}}
  adult(s,random(314),{age,sex:'F'})
  return s
 }
 const young=at(20),old=at(80)
 for(const side of ['l','r']){
  assert.ok(old.eyes[side].hood_mm>young.eyes[side].hood_mm)
  assert.ok(old.eyes[side].pad_down_mm>young.eyes[side].pad_down_mm)
 }
 assert.ok(old.eyes.r.hood_mm>old.eyes.l.hood_mm)
 assert.ok(old.lips.lower_mm<young.lips.lower_mm)
 assert.ok(old.body.shapes['chin-jaw-drop']>young.body.shapes['chin-jaw-drop'])
})

test('a child carries the same joint directions at a smaller scale',()=>{
 const at=(age,seed=33)=>lifelike({
  age,body:{weight:.4,muscle:.45,bones:[0,0,1]},skin:{col:'#cca793'}
 },()=>random(seed),{...request,age})
 const adult=at(18).body.born
 let previous=0
 for(const age of [2,4,10,15]){
  const s=at(age),v=s.body.born,share=Math.hypot(...v)/Math.hypot(...adult)
  assert.ok(share>previous&&share<1)
  assert.ok(v.every((x,i)=>Math.abs(x-share*adult[i])<.001))
  assert.notDeepEqual(v,at(age,47).body.born)
  assert.equal(s.neck?.folds_mm,undefined)
  assert.equal(s.eyes.l?.pad_mm,undefined)
  previous=share
 }
})
test('growth and late changes respect the drawn forehead, eye and jaw',()=>{
 const shapes={'forehead/round':.3,'forehead/temple-width':.5,'forehead/temples':.3,
  'forehead/ridge':.2,'jaw/width@l':.3,'jaw/corner':.3,'jaw/chin-width':.2,
  'jaw/chin-height':.2,'eyes/height@l':.1}
 for(const age of [4,15,72,90]){
  const got=S.read(plan({...request,age,look:{shapes}}).spec)
  for(const [k,v] of Object.entries(shapes))assert.equal(got[k],v,k)
 }
})

test('late changes hollow a lean temple more while keeping the cheekbone',()=>{
 const {adult}=require('../lib/age.cjs')
 const at=(age,weight)=>{
  const body={weight,shapes:{'cheek-wide':.35}},brows={density:1}
  adult({body,brows,eyes:{l:{},r:{}},cheeks:{},jaw:{},lips:{}},random(314),{age,sex:'F'})
  return {body,brows}
 }
 const young=at(25,.3),lean=at(90,.3),full=at(90,.8)
 assert.ok(lean.body.temple_mm<full.body.temple_mm&&full.body.temple_mm<0)
 assert.ok(lean.body.shapes['l-jaw-width']<0)
 assert.equal(lean.body.shapes['cheek-wide'],young.body.shapes['cheek-wide'])
 assert.ok(lean.brows.density<young.brows.density)
})

test('later changes start from the resting lid and respect individual choices',()=>{
 const {adult}=require('../lib/age.cjs')
 const at=(age,look)=>{
  const s={body:{weight:.45,shapes:{}},eyes:{l:{},r:{}},cheeks:{},jaw:{},lips:{},
   brows:{density:.9,grey:.25},skin:{mottle:-.3}}
  adult(s,random(314),{age,sex:'M',look})
  return s
 }
 const young=at(20),old=at(75)
 assert.equal(young.eyes.l.overhang_mm,undefined)
 assert.equal(young.body.shapes['ear-lobe-long'],undefined)
 assert.equal(young.skin.mottle,-.3)
 assert.ok(old.eyes.l.overhang_mm>2.05&&old.eyes.l.overhang_mm<=3.5)
 assert.ok(old.body.shapes['ear-lobe-long']>.13)
 assert.ok(old.brows.density<young.brows.density&&old.brows.grey>young.brows.grey)
 assert.ok(old.skin.mottle>young.skin.mottle)
 const custom=at(75,{shapes:{'eyes/overhang':1,'ears/lobe-long':0},
  set:{brows:young.brows,skin:young.skin}})
 assert.equal(custom.eyes.l.overhang_mm,undefined)
 assert.equal(custom.body.shapes['ear-lobe-long'],undefined)
 assert.equal(custom.brows.density,.9)
 assert.equal(custom.brows.grey,.25)
 assert.equal(custom.skin.mottle,-.3)
})

test('midlife colour, lid weight and jaw softness build without cutting deeper lines',()=>{
 const {adult}=require('../lib/age.cjs')
 const at=(age,look)=>{
  const s={body:{weight:.4,shapes:{}},eyes:{l:{},r:{}},cheeks:{},jaw:{softness:.3},
   lips:{},skin:{mottle:-.3,weather:.2,wrinkles:1}}
  adult(s,random(314),{age,sex:'M',look})
  return s
 }
 const a=at(25),b=at(35),c=at(45)
 assert.ok(a.skin.mottle<b.skin.mottle&&b.skin.mottle<c.skin.mottle)
 assert.ok(a.eyes.r.hood_mm<b.eyes.r.hood_mm&&b.eyes.r.hood_mm<c.eyes.r.hood_mm)
 assert.ok(c.jaw.softness>b.jaw.softness)
 assert.ok(c.body.shapes['mouth-laugh-lines-in']>b.body.shapes['mouth-laugh-lines-in'])
 assert.ok(c.skin.wrinkles<1)
 const chosen=at(45,{shapes:{'lines/all':1,'jaw/softness':.3},set:{skin:{mottle:-.3}}})
 assert.deepEqual(chosen.skin,a.skin)
 assert.equal(chosen.jaw.softness,.3)
})
