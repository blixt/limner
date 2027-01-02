const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const L=require('..')
test('reference matches the menus',()=>{
 const expected=require('../tools/settings.cjs')().split('\n')
 const actual=fs.readFileSync(require.resolve('../docs/SETTINGS.md'),'utf8').split('\n')
 for(let i=0;i<Math.max(expected.length,actual.length);i++)
  assert.equal(actual[i],expected[i],`Regenerate docs/SETTINGS.md with node tools/settings.cjs --write (first difference at line ${i+1})`)
})
test('a saved plan can also have direct settings and slider changes',()=>{
 const {checkFile}=require('../tools/settings.cjs')
 const spec={eyes:{size:1}}
 assert.deepEqual(checkFile({spec,about:{},image:'',hair:{style:'now-crew'}}),[])
 assert.deepEqual(checkFile({shape:{'jaw/flat':24},...spec}),[])
 const warnings=checkFile({shape:{'jaw/flt':24},hair:{style:'now-cre'},spec:{eyes:{sze:1}}})
 assert.equal(warnings.length,3)
 for(const name of ['jaw/flat','style=now-crew','eyes.size'])assert.ok(warnings.some(w=>w.includes(name)),name)
})
test('unknown names include the side, item or group and a near spelling',()=>{
 const s={eyes:{l:{fold_m:2}},hair:{style:'now-corp',sides_m:2},wear:[{id:'chest_tshirt',nek:'V'}]}
 const before=JSON.stringify(s),a=L.check(s)
 assert.equal(a.length,4)
 for(const k of ['eyes.l.fold_mm','hair.style=now-crop','hair.sides_mm','wear[0].neck'])assert.ok(a.some(q=>q.includes(k)),k)
 assert.equal(JSON.stringify(s),before)
})
test('measures, sliders, style options and marks can be mixed',()=>{
 const s=L.shapes.apply({eyes:{r:{fold_mm:3}},hair:{style:'now-side-part',sides_mm:5,streaks:{width:.2}},skin:{marks:[{kind:'mole',size:.4}]},wear:[{id:'chest_tshirt',neck:'V'}]},{'nose/root':.2})
 assert.deepEqual(L.check(s),[])
 assert.equal(L.shapes.read(s)['nose/root'],.2)
})
test('a freehand mark keeps its strokes and the limits of its kind',()=>{
 const mark={kind:'tattoo',around:1,y:6,strokes:[[[0,0],[1,1]],[[2,0],[0,-3]],[]]}
 assert.deepEqual(L.shapes.tidyMarks([mark],17),[])
 const marks=L.shapes.tidyMarks([mark],30)
 assert.deepEqual(marks[0].strokes,[[[0,0],[1,1]],[[1,0],[0,-1]]])
 assert.deepEqual(L.check({skin:{marks}}),[])
})
test('a change in nostril height can be made on just one side',()=>{
 const s=L.shapes.apply({age:30},{'nose/aperture@r':-1.5,'nose/span@l':1,'nose/columella':2})
 assert.deepEqual(s.nose,{r:{aperture_mm:-1.5},l:{span_mm:1},columella_mm:2})
 assert.deepEqual(L.check(s),[])
})
test('the nasal arch, outer corner and wing can be set independently of the jaw',()=>{
 const s=L.shapes.apply({age:31},{'nose/arch@l':1.4,'nose/outer@r':-1.6,'nose/wing-drop':2.2,'jaw/throat':4,'jaw/run':5,'jaw/tilt':3})
 assert.deepEqual(s.nose,{l:{arch_mm:1.4},r:{outer_mm:-1.6},wing_mm:2.2})
 assert.deepEqual(s.jaw,{throat_mm:4,run_mm:5,tilt_deg:3})
 assert.deepEqual(L.check(s),[])
})
test('the public reference and checker know paired sliders and further locks',()=>{
 assert.equal(L.settings.slider['jaw/flat'].path,'jaw.flat_mm')
 assert.equal(L.settings.fields['jaw.flat_mm'].values,'0…52 mm')
 assert.ok(L.settings.pieces.wear.extra_hair_lock.options.pin_mm)
 const spec={wear:[{id:'extra_hair_lock',kind:'knot',more:[{pin_mm:12},{pin_angel_deg:15}]}]}
 const a=L.check(spec,{'eyes/dip@r':1,'jaw/flat@l':22,'jaw/cleft-deph':1})
 assert.equal(a.length,3)
 for(const key of ['wear[0].more[1].pin_angle_deg','shape.jaw/flat','shape.jaw/cleft-depth'])assert.ok(a.some(q=>q.includes('try '+key)),key)
})
test('a shaved shadow accepts regional measurements and checks their spelling',()=>{
 const {check}=require('../lib/settings.cjs')
 const shadow={of:.5,mm:.4,throat_down_mm:8,throat_back_mm:4,curl:.1,col:'#553322'}
 assert.deepEqual(check({skin:{shadow}}),[])
 assert.match(check({skin:{shadow:{...shadow,throat_dwn_mm:8}}})[0],/skin.shadow.throat_dwn_mm.*throat_down_mm/)
})
test('lid skin can be varied separately from the depth of the fine folds',()=>{
 assert.equal(L.settings.fields['skin.lidDetail'].values,'0…2')
 assert.deepEqual(L.check({skin:{lidDetail:0},eyes:{lid_lines_mm:.08}}),[])
})
test('the checker accepts the planner’s own dress, hair and skin fields',()=>{
 const warnings=new Set()
 const visit=q=>L.check(L.plan(q).spec).forEach(w=>warnings.add(w))
 for(const c of L.cultures()){
  const year=Math.round((c.from+c.to)/2)
  for(const sex of ['F','M'])visit({place:c.name,sex,age:40,year,seed:c.id})
 }
 for(const c of require('../lib/world.cjs').cultures())for(const o of c.honours){
  visit({place:o.places?.[0]||c.name,year:Math.round((o.from+Math.min(o.to,2026))/2),honours:o.id,seed:c.id+'/'+o.id})
 }
 for(const [place,year,sex,age] of [['Kyoto',1780,'F',40],['Paris',100,'M',17],['Paris',1945,'F',9]])visit({place,year,sex,age})
 assert.deepEqual([...warnings],[])
 assert.deepEqual(L.check({hair:{slide:'#999999',bands:['#999999'],flat:1,gloss:.5,bowAt:'top',bowLift:.1,low:1,lift:.3},beard:{broad:.2},skin:{paste:.8},wear:[{sash_cloth:{},back_cloth:{},under_cloth:{},field:{},feather:{},feather2:{},feather3:{},feather4:{},petal:{},pearl:{},bone:{},wood:{},y_cm:1}]}),[])
 assert.match(L.check({hair:{flaat:1}})[0],/hair.flat/)
})
