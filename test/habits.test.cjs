/* Adult draws and the limits inherited from the plan. No browser. */
const test=require('node:test'),assert=require('node:assert/strict')
const T=require('../world/faces.json'),S=require('../world/shapes.cjs'),{plan}=require('../lib/world.cjs')
const request={place:'London',year:2012,medium:'passport',sex:'M',age:30,seed:'a face'}
test('deep browns keep their lightness and an explicit complexion stays as given',()=>{
 const {skinColour}=require('../lib/habits.cjs')
 const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
 const light=c=>rgb(c).reduce((y,v,i)=>y+[.2126,.7152,.0722][i]*((v/255+.055)/1.055)**2.4,0)
 for(const col of ['#54352a','#714532','#96624b']){
  const drawn=skinColour(col),[r,,b]=rgb(drawn),[a,,z]=rgb(col)
  assert.ok(r-b<a-z&&r>b)
  assert.ok(Math.abs(light(drawn)-light(col))<.003)
 }
 const look={shapes:{'skin/colour':'#714532'}}
 assert.equal(plan({...request,look}).spec.skin.col,'#714532')
 assert.equal(plan({...request,look}).spec.skin.faceTan,undefined)
 const skin=shapes=>plan({...request,look:{shapes}}).spec.skin
 const a=skin({})
 assert.ok(a.faceTan>0&&a.faceTan<=1)
 assert.equal(a.faceTan,skin({}).faceTan)
 assert.equal(plan({...request,age:10}).spec.skin.faceTan,undefined)
 for(const t of [0,.8]){
  const chosen=skin({...look.shapes,'skin/face-tan':t})
  assert.equal(chosen.col,'#714532')
  assert.equal(chosen.faceTan??S.control('skin/face-tan').at,t)
 }
})
test('the adult table describes whole directions with a common layout',()=>{
 assert.equal(new Set(T.paths).size,T.paths.length)
 assert.deepEqual(T.groups,['black','east_asian','west_asian','white'])
 assert.equal(T.offsets.length,T.groups.length)
 for(const sex of ['M','F']){
  const {mean,sd,given,slope,mix,modes}=T[sex]
  assert.equal(given.length,3)
  assert.equal(slope.length,given.length)
  assert.equal(mix.length,T.groups.length)
  assert.equal(modes.length,28)
  for(const a of [mean,sd,...T.offsets,...slope,...modes]){
   assert.equal(a.length,T.paths.length)
   assert.ok(a.every(Number.isFinite))
  }
  for(const group of ['body.born','body.shapes','body.fine','body.ear','brows.l','brows.r','eyes.l','eyes.r','nose','lips','jaw','neck','ears','outline','cheeks']){
   const ix=T.paths.flatMap((p,i)=>p.startsWith(group+'.')?[i]:[])
   assert.ok(modes.every(row=>ix.some(i=>row[i]!==0)),group)
  }
 }
})
test('only adults aged 18 through 54 draw the measured ears and throat',()=>{
 for(const age of [7,17,18,54,55,80]){
  const {spec:s}=plan({...request,age})
  if(age<18||age>54){assert.equal(s.body.ear,undefined);continue}
  assert.equal(s.body.ear.length,16)
  assert.ok([...s.body.ear,...s.body.born].every(Number.isFinite))
  assert.ok(Number.isFinite(s.neck.setback_mm))
 }
})
test('specific settings, one side, and the choice of a preset survive a roll',()=>{
 const shapes={'build/slope':.2,'forehead/corners':-1.4,'nose/cap-width':-1.1,'nose/tip-round':.4,'nose/columella':1.55,'jaw/width@l':.26,'eyes/roll@r':.6,'mouth/upper-edge':1.3}
 const q={...request,look:{shapes,presets:['neck/forward']}}
 const s=plan(q).spec,read=S.read(s)
 assert.deepEqual(s,plan(q).spec)
 for(const [k,w] of Object.entries(shapes))assert.equal(read[k],w,k)
 assert.equal(read['neck/forward'],.75)
})
test('the lower face keeps an explicit cheek breadth and a single jaw side through growth',()=>{
 const {head}=require('../lib/faces.cjs'),{random}=require('../lib/chance.cjs')
 for(const age of [4,12,25,60]){
  const draw=shapes=>head({body:{weight:.45}},()=>random(19),{
   age,sex:'F',look:{set:{body:{shapes}}}
  }).body.shapes
  const natural=draw({}),given={'cheek-wide':.35,'l-jaw-width':.18,'jaw-taper':.16}
  assert.equal(draw({'jaw-taper':0})['jaw-taper'],0)
  const out=draw(given)
  for(const [k,v] of Object.entries(given))assert.equal(out[k],v)
  assert.ok(Number.isFinite(out['r-jaw-width']))
  assert.equal(out['r-jaw-width'],natural['r-jaw-width'])
 }
})
test('the same adult draw repeats and produces varied, bounded faces across seeds',()=>{
 const rolls=Array.from({length:24},(_,i)=>plan({...request,seed:'adult'+i}).spec)
 for(const k of ['forehead/temple-width','forehead/corners','nose/cap-width','nose/tip-round','nose/columella','jaw/edge','neck/column','eyes/roll','mouth/taper']){
  const v=rolls.map(s=>{const a=S.read(s),c=S.control(k);return a[k]??a[k+'@l']??c.at})
  assert.ok(new Set(v).size>4,k)
  for(const x of v){const {lo,hi}=S.limits(k,rolls[0]);assert.ok(x>=lo&&x<=hi,k)}
 }
 for(const s of rolls)assert.ok(!s.neck?.larynx_down_mm||s.neck.larynx_down_mm>=12)
})
test('a range containing zero still limits both sides of an asymmetric face',()=>{
 const {within}=require('../lib/persons.cjs')
 const s=S.apply({age:30},{'jaw/width@l':-.65,'jaw/width@r':.6})
 const e={within:{'jaw/width':[-.1,.2]}}
 const read=S.read(within(s,e,{},true))
 for(const side of ['@l','@r'])assert.ok(read['jaw/width'+side]>=-.1&&read['jaw/width'+side]<=.2)
 const own=S.read(within(s,e,{shapes:{'jaw/width@l':-.65}},true))
 assert.equal(own['jaw/width@l'],-.65)
 assert.ok(own['jaw/width@r']<=.2)
})
test('a full cut leaves the forehead clear of a random scalp reflection',()=>{
 const {lifelike}=require('../lib/habits.cjs'),{random}=require('../lib/chance.cjs')
 const draw=(style,skin={})=>lifelike({skin:{col:'#cca793',...skin},hair:{style}},()=>random(19),request).skin
 assert.equal(draw('now-side-part').scalpShine,undefined)
 assert.equal(draw('now-side-part',{scalpShine:.8}).scalpShine,.8)
 assert.ok(Number.isFinite(draw('now-buzz').scalpShine))
})
test('sun on loose hair keeps the same roots for a seed and leaves chosen pigments alone',()=>{
 const {lifelike}=require('../lib/habits.cjs'),{random}=require('../lib/chance.cjs')
 const draw=(h={},look)=>lifelike({skin:{col:'#cca793'},hair:{style:'now-lob',col:'#be954b',...h},brows:{col:'#68513a'}},()=>random(19),{year:2024,age:26,sex:'F',look})
 const a=draw()
 assert.ok(a.hair.roots.cm>0&&a.hair.sun>0)
 assert.notEqual(a.hair.roots.col,a.hair.col)
 assert.deepEqual(a.hair,draw().hair)
 assert.equal(a.brows.col,'#68513a')
 assert.equal(draw({style:'now-crop'}).hair.roots,undefined)
 assert.equal(draw({sun:0}).hair.roots,undefined)
 assert.equal(draw({tips:'#fefefe'}).hair.roots,undefined)
 assert.equal(draw({roots:false}).hair.roots,false)
 assert.equal(draw({},{hair:{col:'#be954b'}}).hair.roots,undefined)
})
test('a measured hairline leaves a specified edge or course alone',()=>{
 const {cut}=require('../lib/habits.cjs'),{random}=require('../lib/chance.cjs')
 const roll=(age,h={})=>cut({style:'now-crew',...h},random(57),'M',age)
 const a=roll(30)
 assert.equal(a.course.length,4)
 assert.ok(a.course.every(x=>Number.isFinite(x)&&Math.abs(x)<=2.2))
 assert.equal(roll(17).course,undefined)
 assert.equal(roll(55).course,undefined)
 assert.equal(roll(30,{line_mm:8}).line_mm,8)
 assert.equal(roll(30,{line_mm:8}).course,undefined)
 assert.deepEqual(roll(30,{course:[0,1,-1,0]}).course,[0,1,-1,0])
})
test('temple draws cover short and tied styles and preserve a specified hairline',()=>{
 const {lifelike}=require('../lib/habits.cjs'),{random}=require('../lib/chance.cjs')
 const draw=(sex,style,opts={},age=30,look)=>lifelike({skin:{col:'#cca793'},hair:{style,...opts}},()=>random(19),{year:2024,age,sex,west:true,look}).hair.temple_mm
 for(const [sex,style] of [['M','now-crew'],['F','now-ponytail']]){
  const a=draw(sex,style)
  assert.equal(a.length,5)
  assert.ok(a.every(x=>Number.isFinite(x)&&Math.abs(x)<=18))
  assert.deepEqual(draw(sex,style),a)
  assert.deepEqual(draw(sex,style,{temple_mm:[4]}),[4])
  assert.equal(draw(sex,style,{},17),undefined)
  assert.equal(draw(sex,style,{},30,{hair:{line_mm:3}}),undefined)
 }
})
test('build conditions the same adult draw and expression stays independent',()=>{
 for(const sex of ['M','F']){
  const roll=(weight,smile=0)=>plan({...request,sex,weight,look:{shapes:{'expression/smile':smile}}}).spec
  const thin=roll(.25),full=roll(.86),happy=roll(.25,.65)
  assert.equal(thin.body.weight,.25)
  assert.equal(full.body.weight,.86)
  assert.notDeepEqual(full.body.born,thin.body.born)
  assert.deepEqual(thin.body.born,happy.body.born)
  assert.equal(S.read(happy)['expression/smile'],.65)
  for(const k of ['ears','outline','brows','nose','lips','jaw','neck'])assert.deepEqual(thin[k],happy[k],k)
 }
})
test('the turn from neck to shoulder respects an explicit build, including a level shoulder',()=>{
 const shapes={'neck-strong':.64,'neck-scale-vert':-.45,'neck-scale-horiz':.32,'shoulder-slope':0}
 for(const look of [{body:{shapes}},{set:{body:{shapes}}}]){
  const {body}=plan({...request,weight:.85,look}).spec
  for(const [key,value] of Object.entries(shapes))assert.equal(body.shapes[key],value,key)
 }
})
test('an explicit head or inherited face bypasses the adult draw',()=>{
 const {lifelike}=require('../lib/habits.cjs'),{random}=require('../lib/chance.cjs')
 const body={born:Array(100).fill(.25),shapes:{'chin-width':.62}}
 const result=lifelike({skin:{col:'#cca793'},body},()=>random(19),request)
 assert.deepEqual(result.body,body)
 assert.equal(plan({...request,genes:{dark:.55}}).spec.body.born,undefined)
 const look={eyes:{l:{bag:.33}},brows:{density:.45},set:{neck:{sides_mm:[0,1,.5,-1]}}}
 const {spec}=plan({...request,look})
 assert.equal(spec.eyes.l.bag,.33)
 assert.equal(spec.brows.density,.45)
 assert.deepEqual(spec.neck.sides_mm,look.set.neck.sides_mm)
})
test('adult brow curves use the measured stations and respect a supplied five-point side',()=>{
 const curve_mm=[.5,.5,.75,.75,.25]
 const {lifelike}=require('../lib/habits.cjs'),{random}=require('../lib/chance.cjs')
 const input={skin:{col:'#cca793'},age:30,body:{shapes:{}},brows:{l:{curve_mm}}}
 const s=lifelike(input,()=>random(19),request)
 assert.deepEqual(input.brows,{l:{curve_mm}})
 assert.deepEqual(s.brows.l.curve_mm,curve_mm)
 for(const [k,min,max] of [['curve_mm',-4,4],['width_scale',.45,1.8],['density_scale',.15,2]]){
  const a=s.brows.r[k]
  assert.equal(a.length,T.paths.filter(path=>path.startsWith('brows.r.'+k+'.')).length)
  assert.ok([5,8].includes(a.length))
  assert.ok(a.every(x=>x>=min&&x<=max))
 }
})
test('a pulled back style follows the temples without a hump on one side',()=>{
 const {cut}=require('../lib/habits.cjs'),{random}=require('../lib/chance.cjs')
 const draw=(seed,options={})=>cut({style:'now-messy-bun',...options},random(seed),'F',30)
 for(let i=1;i<=128;i++){
  const {high_l_mm:a=0,high_r_mm:b=0}=draw(i)
  assert.ok(Math.max(Math.abs(a),Math.abs(b))<=8&&Math.abs(a-b)<5.001)
 }
 assert.equal(draw(3,{high_l_mm:18}).high_l_mm,18)
})
test('a short quiff gets a lower crown unless the height is specified',()=>{
 const {cut}=require('../lib/habits.cjs'),{random}=require('../lib/chance.cjs')
 const draw=(seed,front_cm,opts={})=>cut({style:'now-quiff',front_cm,...opts},random(seed),'M',30)
 let tall=0
 for(let i=1;i<=32;i++){
  const short=draw(i,4.4),long=draw(i,8)
  assert.ok(short.above_mm>0&&short.above_mm<=19.8)
  assert.equal(short.forward_mm,long.forward_mm)
  if(long.above_mm>30)tall++
 }
 assert.ok(tall>0)
 assert.equal(draw(1,4.4,{above_mm:34}).above_mm,34)
})
test('the two rims vary in size and height and keep explicit measurements',()=>{
 for(const sex of ['M','F']){
  const rolls=Array.from({length:12},(_,i)=>plan({...request,sex,seed:'rim'+i}).spec)
  for(const key of ['aperture_mm','span_mm','wing_mm']){
   const shifts=rolls.map(({nose:n})=>(n.l?.[key]??n[key]??0)-(n.r?.[key]??n[key]??0))
   assert.ok(shifts.some(x=>x>0)&&shifts.some(x=>x<0),sex+' '+key)
  }
  const shapes={'nose/aperture@l':.5,'nose/span@r':-1.6,'nose/wing-drop':2.1}
  const read=S.read(plan({...request,sex,look:{shapes}}).spec)
  for(const [k,v] of Object.entries(shapes))assert.equal(read[k],v,k)
 }
})
test('adult hairlines share a centre and vary at the temples without replacing an explicit curve',()=>{
 const {lifelike}=require('../lib/habits.cjs'),{random}=require('../lib/chance.cjs')
 const draw=(sex,style,seed,h={},look)=>lifelike({skin:{col:'#cca793'},hair:{style,...h}},()=>random(seed),{year:2024,age:30,sex,west:true,look}).hair
 for(const [sex,style] of [['M','now-crew'],['F','now-ponytail']]){
  const h=draw(sex,style,1)
  assert.deepEqual(draw(sex,style,1),h)
  assert.notDeepEqual(draw(sex,style,2).roots_l_mm,h.roots_l_mm)
  assert.equal(h.roots_l_mm.length,10)
  assert.equal(h.roots_l_mm[0],h.roots_r_mm[0])
  assert.notDeepEqual(h.roots_l_mm,h.roots_r_mm)
  assert.ok([...h.roots_l_mm,...h.roots_r_mm].every(v=>v>=35&&v<=130))
  assert.ok(h.burn_length_l_mm>0&&h.burn_length_r_mm>0)
  assert.ok(Math.abs(h.burn_length_r_mm-h.burn_length_l_mm)<=4)
  assert.ok(h.burn_tip_mm<=h.burn_width_mm&&h.burn_width_mm<=36)
  assert.equal(draw(sex,style,1,{burn_length_mm:17}).burn_length_r_mm,undefined)
  assert.equal(draw(sex,style,1,{burn_width_l_mm:9}).burn_width_mm,undefined)
  assert.equal(draw(sex,style,1,{roots_l_mm:h.roots_l_mm}).roots_r_mm,undefined)
  assert.equal(draw(sex,style,2,{}, {hair:{course:[.5]}}).roots_l_mm,undefined)
  assert.equal(draw(sex,style,2,{bald:2}).roots_l_mm,undefined)
 }
})
test('density around the ear follows the cut and preserves explicit choices',()=>{
 const {lifelike}=require('../lib/habits.cjs'),{random}=require('../lib/chance.cjs')
 const draw=(style,seed,h={},look)=>lifelike({skin:{col:'#cca793'},hair:{style,...h}},()=>random(seed),{year:2024,age:30,sex:'F',west:true,look}).hair.ear_under
 for(const [style,lo,hi] of [['now-buzz',.05,.58],['now-crew',.03,.24],['w-bun',.20,.68]]){
  const values=Array.from({length:16},(_,i)=>draw(style,i))
  assert.ok(new Set(values).size>3&&values.every(v=>lo<=v&&v<=hi),style)
  assert.equal(draw(style,4),values[4])
  for(const ear_under of [0,1])assert.equal(draw(style,4,{ear_under}),ear_under)
  for(const h of [{sides_mm:0},{old:true},{line:'sharp'},{bald:2}])assert.equal(draw(style,4,h),undefined)
  assert.equal(draw(style,4,{}, {hair:{line_mm:3}}),undefined)
 }
 for(const style of ['now-shaved','now-bob','now-flow'])assert.equal(draw(style,4),undefined)
})
test('thinning behind the ear varies under a tie without changing a short cut',()=>{
 const {lifelike}=require('../lib/habits.cjs'),{random}=require('../lib/chance.cjs')
 const draw=(style,seed,h={})=>lifelike({skin:{col:'#cca793'},hair:{style,...h}},()=>random(seed),{year:2024,age:30,sex:'F',west:true}).hair.ear_clear_mm
 const gaps=Array.from({length:32},(_,i)=>draw('now-ponytail',i))
 assert.ok(gaps.includes(0)&&gaps.some(g=>g>8)&&gaps.every(g=>g>=0&&g<=12))
 assert.equal(draw('now-ponytail',4,{ear_under:0}),gaps[4])
 for(const ear_clear_mm of [0,12])assert.equal(draw('w-bun',4,{ear_clear_mm}),ear_clear_mm)
 assert.equal(draw('now-quiff',4),undefined)
})
test('adult chest tones and collarbones vary together and preserve an explicit choice',()=>{
 for(const sex of ['M','F']){
  const rows=Array.from({length:16},(_,i)=>plan({...request,sex,seed:'chest'+i}).spec)
  for(const key of ['chestTone','chestRed','collar']){
   const values=rows.map(s=>s.skin[key])
   assert.ok(new Set(values).size>4,key)
   assert.ok(values.every(x=>Number.isFinite(x)&&x<=1&&x>=(key==='collar'?0:-1)),key)
   // The old build estimate caps at .9 and hides the upper quartile.
   if(key==='collar'&&sex==='F')assert.ok(Math.max(...values)>.9)
  }
  const chosen=plan({...request,sex,look:{shapes:{'build/bones':.72,'neck/shade':-.25}}}).spec
  assert.equal(chosen.skin.collar,.72)
  assert.equal(chosen.neck.shade,-.25)
 }
 for(const age of [10,17,55,80]){
  const s=plan({...request,age}).spec
  assert.equal(s.skin.chestRed,undefined)
  assert.equal(s.skin.chestTone,undefined)
 }
})

test('throat measurements are adult, paired and repeatable and leave requested values alone',()=>{
 for(const sex of ['F','M']){
  for(const age of [12,17,55])assert.equal(plan({...request,age,sex}).spec.neck?.cords_mm,undefined)
  const examples=new Set()
  for(let i=0;i<12;i++){
   const ask={...request,sex,age:18+3*i,seed:'neck'+i},a=plan(ask).spec.neck
   assert.deepEqual(a,plan(ask).spec.neck)
   examples.add(a.skew_mm)
   assert.ok(Math.abs(a.skew_mm)<=6)
   for(const [k,n] of [['cords_mm',2],['collar_relief',2],['sides_mm',4],['folds_mm',3]]){
    assert.equal(a[k].length,n)
    assert.ok(a[k].every(Number.isFinite))
   }
   const f=a.folds_mm.filter(Boolean)
   assert.ok(f.every((x,j)=>x>0&&x<=75&&(!j||x-f[j-1]>=10)))
  }
  assert.ok(examples.size>3)
 }
})
test('a specified neck contour takes precedence over adult draws',()=>{
 const {lifelike}=require('../lib/habits.cjs'),{random}=require('../lib/chance.cjs')
 const neck={cords_mm:[.12,-.2],folds_mm:[0,0,0],rim:0}
 const s=lifelike({skin:{col:'#cca793'},body:{},neck},()=>random(19),{year:2024,age:30,sex:'M',west:true})
 for(const k of Object.keys(neck))assert.deepEqual(s.neck[k],neck[k])
 assert.equal(Object.keys(neck).length,3)
})

test('adult shoulders can settle either way without changing a chosen build',()=>{
 const draw=(seed,look)=>plan({...request,seed,look}).spec.body
 const tilt='asymm-trunk-1',turns=Array.from({length:12},(_,i)=>draw(i).shapes[tilt])
 assert.ok(turns.some(t=>t<0)&&turns.some(t=>t>0))
 const a=draw(7),b=draw(7,{set:{body:{shapes:{[tilt]:0}}}})
 assert.equal(a.shapes[tilt],turns[7])
 assert.equal(b.shapes[tilt],0)
 assert.equal(b.weight,a.weight)
 const c=draw(7,{shapes:{'build/uneven':-.32,'build/slope':-.5,'build/size':.4}})
 assert.equal(c.shapes[tilt],-.32)
 assert.equal(c.shapes['shoulder-slope'],-.5)
 assert.equal(c.shapes['body-size'],.4)
})

test('adult jaws turn under the chin unless the setting was supplied',()=>{
 const {head}=require('../lib/faces.cjs'),{random}=require('../lib/chance.cjs')
 const draw=(age,jaw)=>head({body:{weight:.45}},()=>random(19),{
  age,sex:'F',look:{set:{jaw}}
 }).jaw?.border_mm
 assert.equal(draw(10),undefined)
 assert.ok(draw(35)>0)
 assert.equal(draw(35,{border_mm:0}),0)
 assert.equal(draw(35,{border_mm:2.5}),2.5)
})

test('the adult draw groups freckles unless the sitter chooses their place',()=>{
 const draw=(age,look)=>plan({...request,age,look}).spec.skin
 const want={shapes:{'skin/freckles':.45}}
 assert.equal(draw(32,want).freckleAt,'clusters')
 assert.notEqual(draw(9,want).freckleAt,'clusters')
 for(const where of ['nose','cheeks','all','face','clusters']){
  const skin=draw(32,{shapes:{...want.shapes,'skin/freckle-place':where}})
  assert.equal(skin.freckleAt,where)
 }
})

test('small marks keep their sites and yield to an explicit complexion',()=>{
 const draw=(age,look)=>plan({...request,age,seed:'skin 8',look}).spec.skin
 const a=draw(25),sites=s=>s.marks.map(m=>[m.kind,m.at])
 assert.ok(a.marks.some(m=>m.kind==='mole')&&a.marks.some(m=>m.kind==='scar'))
 assert.deepEqual(sites(draw(61)),sites(a))
 assert.deepEqual(S.tidyMarks(a.marks),a.marks)
 assert.ok(a.noseGrain>0&&a.noseWingShine>0)
 for(const s of [draw(15),draw(25,{presets:['skin/clear']})]){
  assert.ok(!s.acne&&!s.pits&&!s.marks&&!s.noseGrain&&!s.noseWingShine)
 }
 const only=[{kind:'beauty',at:[.41,6.81],size:.24}]
 const shapes={'skin/nose-red':0,'skin/nose-grain':0,'skin/nose-wing-shine':0,
  'skin/acne':0,'skin/pits':0,'marks/list':only}
 const b=draw(25,{shapes})
 assert.deepEqual(b.marks,only)
 assert.ok(!b.acne&&!b.pits&&!b.noseRed&&!b.noseGrain&&!b.noseWingShine)
 assert.deepEqual(b.fields.slice(56),a.fields.slice(56))
 assert.ok(!draw(25,{shapes:{'marks/list':[]}}).marks?.length)
})
