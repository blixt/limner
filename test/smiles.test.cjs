const test=require('node:test'),assert=require('node:assert/strict')
const smiles=require('../lib/smiles.cjs'),{random}=require('../lib/chance.cjs')
const S=require('../world/shapes.cjs')
const apply=v=>S.apply({age:30,body:{shapes:{}}},Object.fromEntries(Object.entries(v).map(([k,x])=>['expression/'+k,x])))

test('a closed smile stays closed and either cheek or lower lid can move alone',()=>{
 const a={width:6,lift:4},f=smiles.pose(a),s=apply(f)
 assert.ok(!s.body.shapes['x-mouth-open']&&!s.body.shapes['x-lip-lift']&&!s.body.shapes['x-mouth-depression-retraction'])
 const lid=smiles.pose({...a,lids:1,lidTilt:1}),cheek=smiles.pose({...a,cheek:1,cheekTilt:-1})
 assert.ok(lid['lower-lid@l']>0&&!lid['lower-lid@r'])
 assert.ok(cheek['cheeks@r']>0&&!cheek['cheeks@l'])
 assert.equal(lid.smile,cheek.smile)
 assert.equal(apply(lid).body.shapes['l-lower-lid-rise'],+lid['lower-lid@l'].toFixed(4))
 const lean=smiles.pose({...a,tilt:1}),other=smiles.pose({...a,tilt:-1})
 assert.ok(lean['corner@l']>lean['corner@r'])
 assert.equal(lean['corner@l'],other['corner@r'])
})
test('paired movements retain the spread of both kinds of smile and the jaw opens less than the lips',()=>{
 const r=random(84),again=random(84)
 for(const teeth of [false,true]){
  const values=[]
  for(let i=0;i<1000;i++){
   const m=smiles.roll(r,{teeth}),f=smiles.pose(m)
   assert.deepEqual(f,smiles.one(again,{teeth}))
   assert.ok(f.smile>0&&f.smile<=.85&&f.wide>=0&&f.wide<=.9)
   if(teeth)assert.ok(f.open<=.10&&f['lip-up']+f['lip-down']>0)
   else assert.equal(m.opening,0)
   values.push(m)
  }
  const span=k=>{const a=values.map(q=>q[k]).sort((a,b)=>a-b);return a[900]-a[100]}
  assert.ok(span('width')>(teeth?9:6)&&span('lift')>3&&span('cheek')>1&&span('lids')>1)
  if(teeth)assert.ok(span('opening')>6)
  assert.ok(values.filter(v=>v.tilt>0).length>420&&values.filter(v=>v.tilt<0).length>420)
 }
})

test('both eyes and cheeks follow the pull, including on closed smiles',()=>{
 const r=random(129)
 for(const teeth of [false,true])for(let i=0;i<80;i++){
  const f=smiles.one(r,{teeth})
  for(const side of ['l','r']){
   assert.ok(f['cheeks@'+side]>0&&f['lower-lid@'+side]>0)
   assert.ok(!f['frown@'+side])
  }
  if(!teeth)assert.ok(f.wide<=.90&&!f.open)
 }
 const soft=smiles.pose({width:4,lift:2}),broad=smiles.pose({width:10,lift:6})
 for(const k of ['cheeks@l','lower-lid@r','smile','squint'])assert.ok(broad[k]>soft[k])
})

test('the smile presets lift the eyes and clear again at rest',()=>{
 for(const id of ['faint-smile','smile','broad-smile','half-smile','laughing','closed-teeth']){
  const face=S.preset({age:40,body:{shapes:{}}},'expression/'+id)
  const v=face.body.shapes
  for(const side of ['l','r'])for(const k of ['cheek-raise','lower-lid-rise'])assert.ok(v[k]>0||v[side+'-'+k]>0)
  const neutral=S.preset(face,'expression/calm').body.shapes
  assert.ok(!Object.keys(neutral).some(k=>/cheek-raise|lower-lid-rise/.test(k)&&neutral[k]))
 }
})

test('a planned resting face relaxes the brows and mouth without overriding a chosen expression',()=>{
 const {plan}=require('../lib/world.cjs')
 const ask={year:2026,place:'London',age:30,seed:'sitting',sex:'F',medium:'passport'}
 const resting=plan(ask).spec.body.shapes
 assert.ok(!resting['x-mouth-open']&&!resting['x-mouth-depression']&&!resting['x-mouth-compression'])
 assert.ok(!resting['x-eyebrows-left-down']&&!resting['x-eyebrows-right-down'])
 const draw=look=>plan({...ask,medium:'camera',look}).spec.body.shapes
 const stern=draw({presets:['expression/stern']})
 assert.equal(stern['x-eyebrows-left-down'],.45)
 assert.equal(stern['x-mouth-compression'],.55)
 assert.equal(draw({shapes:{'expression/sad':.6}})['x-mouth-depression'],.6)
})

test('a gentler sitting keeps the same smile engaged, with or without teeth',()=>{
 for(const teeth of [false,true]){
  const ease=value=>smiles.sitting(random(129),()=>value,teeth)
  const small=ease(0),typical=ease(.5),broad=ease(1)
  assert.deepEqual(broad,smiles.one(random(129),{teeth}))
  assert.ok(small.smile>0&&small.smile<broad.smile)
  assert.ok(small.wide<=broad.wide)
  for(const s of ['l','r']){
   assert.ok(small['cheeks@'+s]>0)
   assert.ok(small['lower-lid@'+s]>0)
  }
  if(teeth){
   // Keep the middle of the draw closer to a glimpse than a grin.
   const gap=f=>f['lip-up']+f['lip-down']
   assert.ok(gap(small)>0&&gap(typical)>=gap(small))
   assert.ok(gap(typical)<(gap(small)+gap(broad))/2)
   assert.ok(typical.open<broad.open&&typical.wide<broad.wide)
  }else for(const f of [small,typical,broad]){
   assert.ok(!f.open&&!f['lip-up']&&!f['lip-down'])
  }
 }
})

test('the leading corner brings up its cheek and lid on either side',()=>{
 const tilted=side=>{
  const draws=[.8,side,.5]
  return smiles.calm(()=>draws.shift(),false)
 }
 const a=tilted(.9),b=tilted(.1)
 for(const k of ['corner','cheeks','lower-lid']){
  assert.ok(a[k+'@l']>a[k+'@r'])
  assert.ok(b[k+'@r']>b[k+'@l'])
  assert.equal(a[k+'@l'],b[k+'@r'])
 }
})

test('a slight parting keeps the jaw near rest and lifts both cheeks',()=>{
 const draw=()=>smiles.sitting(random(74),()=>.45,false,1,true)
 const f=draw()
 assert.deepEqual(f,draw())
 assert.equal(f.wide,0)
 assert.equal(f['corner@l'],f['corner@r'])
 assert.ok(f.open>0&&f.open<.03&&f['lip-up']>0&&f['lip-down']>0)
 for(const s of ['l','r']){
  assert.ok(f['cheeks@'+s]>0&&f['lower-lid@'+s]>0)
 }
})

test('a narrow pull keeps the lips together even in an informal sitting',()=>{
 const f=smiles.sitting(random(4),()=>.35,true)
 assert.ok(f.smile>0&&!f.open&&!f['lip-up']&&!f['lip-down'])
})

test('a late closed smile keeps the cheeks engaged as the lips turn in',()=>{
 const {plan}=require('../lib/world.cjs')
 const draw=(age,look)=>plan({year:2026,place:'London',age,seed:'ages-1-10',sex:'F',medium:'camera',look}).spec.body.shapes
 const younger=draw(65),older=draw(86)
 const pull='x-mouth-corner-puller'
 assert.ok(!younger['x-mouth-open']&&!older['x-mouth-open'])
 assert.ok(older[pull]>0&&older[pull]<younger[pull])
 for(const side of ['l','r'])assert.equal(older[side+'-cheek-raise'],younger[side+'-cheek-raise'])
 assert.equal(draw(86,{shapes:{'expression/smile':.72}})[pull],.72)
})

test('a customary smile joins the same cheek and lid movement without doubling the corner pull',()=>{
 const {build}=require('../lib/persons.cjs')
 const wear=(smile,look)=>{
  const s=apply({smile})
  s.female=1
  s.body.weight=.5
  return build(s,{shapes:{'expression/smile':.5}},()=>random('sitting'),look).body.shapes
 }
 const strong=wear(.6),gentle=wear(.2)
 assert.equal(strong['x-mouth-corner-puller'],.6)
 assert.equal(gentle['x-mouth-corner-puller'],.5)
 assert.ok(gentle['cheek-raise']>0&&gentle['lower-lid-rise']>0)
 assert.equal(wear(.2,{shapes:{'expression/smile':.2}})['x-mouth-corner-puller'],.2)
 assert.equal(wear(.28,{presets:['expression/faint-smile']})['x-mouth-corner-puller'],.28)
})
