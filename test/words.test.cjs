const test=require('node:test'),assert=require('node:assert/strict')
const L=require('..'),{spawnSync}=require('node:child_process')
const example='woman, 34, Nairobi, 2026, broad nose, hooded eyes, high cheekbones, box braids, denim jacket, small smile'
const tool=require.resolve('../tools/person.cjs')
const cli=(...args)=>spawnSync(process.execPath,[tool,...args],{encoding:'utf8'})

test('words returns an ordinary, reproducible spec and the CLI returns the same JSON',()=>{
 const s=L.words(example,{seed:7})
 assert.deepEqual(L.check(s),[])
 assert.deepEqual(s,L.words(example,{seed:7}))
 assert.notDeepEqual(s.body.born,L.words(example,{seed:8}).body.born)
 assert.equal(s.medium.style,'headshot')
 assert.equal(L.words('studio').medium.style,'headshot')
 assert.equal(s.hair.style,'now-box-braids')
 assert.ok(s.wear.some(p=>p.id==='outer_denim_jacket'))
 assert.ok(s.eyes.hood_mm>0)
 const out=cli('--json',example,'--seed','7')
 assert.equal(out.status,0,out.stderr)
 assert.deepEqual(JSON.parse(out.stdout),s)
})
test('opposites and intensifiers order a measurement without changing the outfit',()=>{
 const words=['very narrow nose','narrow nose','average nose width','slightly broad nose','broad nose','very broad nose']
 const people=words.map(w=>L.words('man, 37, Oslo, 2026, deep-set eyes, '+w))
 const width=s=>s.body.shapes['nose-scale-horiz']
 for(let i=1;i<people.length;i++){
  assert.ok(width(people[i])>width(people[i-1]))
  assert.deepEqual(people[i].wear,people[0].wear)
 }
})
test('all unknown phrases are returned together before a drawing is attempted',()=>{
 const phrase='woman, 30, Nairobe, broad nise, blue eys'
 assert.throws(()=>L.words(phrase),e=>{
  assert.equal(e.code,'UNKNOWN_WORDS')
  assert.deepEqual(e.unknown.map(u=>u.near[0]),['Nairobi','broad nose','blue eyes'])
  return true
 })
 const result=cli(phrase,'invalid.webp')
 assert.equal(result.status,1)
 assert.match(result.stderr,/Nairobi[\s\S]*broad nose[\s\S]*blue eyes/)
 assert.ok(L.words.list().Eyes.includes('hooded eyes'))
})
test('complexion, marks and layers compose, and children keep the wardrobe rules',()=>{
 const s=L.words('man, 36, blue eyes, fair skin, cheek scar, mole, trimMed beard, white shirt, red denim jacket, green trousers, front, candlelight')
 assert.deepEqual(L.check(s),[])
 assert.deepEqual(s.skin.marks.map(m=>m.kind),['scar','beauty'])
 assert.equal(s.light.id,'candle')
 assert.equal(s.wear.find(w=>w.id==='outer_denim_jacket').cloth.col,'#a93235')
 assert.equal(s.wear.find(w=>w.id==='waist_trousers').cloth.col,'#486445')
 const child=L.words('boy, 7, full beard, dress')
 assert.ok(!child.beard&&!child.bare)
 assert.ok(child.wear.some(w=>w.id==='chest_tshirt'))
 assert.throws(()=>L.words('Kyoto, 1780, denim jacket'),/1990/)
 assert.equal(L.words('Kyoto, 1780, pencil, profile').medium.id,'pencil')
})

test('the published vocabulary is produced by --list',()=>{
 const list=cli('--list')
 assert.equal(list.status,0,list.stderr)
 assert.equal(list.stdout,require('node:fs').readFileSync(require.resolve('../docs/WORDS.md'),'utf8'))
})

test('age, place and hair can each be described in one phrase',()=>{
 const s=L.words('34-year-old woman from Göteborg, Sverige, short blonde hair, red sweater, small smile, studio photo')
 assert.deepEqual(s,L.words('woman, 34, Göteborg, Sweden, short hair, blonde hair, red sweater, small smile, studio'))
 for(const [a,b] of [['Helsingfors','Helsinki'],['Köpenhamn','Copenhagen'],['Åbo','Turku'],['Norge','Norway']]){
  assert.deepEqual(L.words('a man from '+a),L.words('man, '+b))
 }
 assert.deepEqual(L.words('long wavy dark brown hair'),L.words('long hair, wavy hair, dark brown hair'))
 assert.deepEqual(L.words('hair in a bun'),L.words('bun'))
 assert.deepEqual(L.words('red hair in a ponytail'),L.words('red hair, ponytail'))
 assert.throws(()=>L.words('blue spotted brown hair, woman from Oslow'),e=>e.code==='UNKNOWN_WORDS'&&e.unknown.length===2)
})

test('named hair stays visible and requested accessories use the wardrobe',()=>{
 const s=L.words('woman, 29, London, black hair in a bun, gold hoops, green jacket, red scarf, watercolour')
 assert.equal(s.medium.id,'wash')
 assert.equal(s.hair.style,'now-messy-bun')
 assert.equal(s.wear.find(w=>w.id==='neck_scarf').cloth.col,'#a93235')
 assert.equal(s.wear.find(w=>w.id==='extra_earrings').metal.name,'gilt')
 assert.deepEqual(L.check(s),[])
 const b=L.words('man, 48, London, side part, brown hair, round glasses, navy blazer, white shirt, raised eyebrow, oil',{seed:40})
 assert.ok(!b.wear.some(p=>/^head_(beanie|baseball_cap)$/.test(p.id)))
 assert.equal(L.words('black and white photo').medium.id,'bw_studio')
 assert.deepEqual(L.check({wear:[{id:'chest_tshirt',print:{col:'#fdfdfd'}}]}),[])
})

test('named hair controls the visible locks as well as their base colour',()=>{
 const curly=L.words('man, 33, New York, curly black hair, grey hoodie, grin, phone',{seed:32})
 const straight=L.words('man, 33, New York, straight black hair, grey hoodie, grin, phone',{seed:32})
 assert.ok(curly.hair.wave>straight.hair.wave)
 assert.ok(curly.hair.wave_pitch_mm>0&&curly.hair.ringlets>0)
 const grey=L.words('man, 67, Malmö, Sverige, grey hair, short beard, round glasses, navy jacket, smiling, photograph',{seed:24})
 assert.equal(grey.hair.bald,0)
 const bob=L.words('woman, 51, Helsingfors, dark brown bob, pearl necklace, white blouse, worried, studio')
 assert.equal(bob.hair.tuck,0)
 const braids=L.words('woman, 25, Nairobi, long box braids, gold hoops, denim jacket, laughing, photo')
 assert.equal(braids.hair.tie,'low')
 assert.deepEqual(L.check(braids),[])
})
test('a texture or parting keeps the historical cut',()=>{
 for(const person of ['woman, Kyoto, 1780','man, London, 1850','woman, Paris, 1850']){
  const style=L.words(person).hair.style
  for(const [texture,curl] of [['straight',0],['wavy',.35],['curly',.79]]){
   const h=L.words(person+', '+texture+' hair').hair
   assert.equal(h.style,style)
   assert.equal(h.curl,curl)
   assert.equal(h.wave,curl)
  }
 }
 assert.equal(L.words('woman, Kyoto, 1780, centre parting').hair.part,'centre')
 assert.equal(L.words('man, London, 1850, centre parting').hair.part,0)
 assert.throws(()=>L.words('woman, Paris, 1780, centre parting'),/parting/)
})
test('lower lid words still apply to both sides in old age',()=>{
 for(const age of [60,80,95]){
  const eyes=['very smooth lower lids','average lower lids','very eye bags'].map(w=>L.words('woman, London, '+age+', '+w).eyes)
  for(const side of ['l','r']){
   const [low,mid,high]=eyes.map(o=>o[side].bag)
   assert.ok(low<mid&&mid<high,age+' '+side)
  }
 }
})
test('suggestions are distinct from the rejected phrase and fit the given place',()=>{
 for(const [prefix,word] of [['man','Zulu'],['woman','Viking'],['Paris','Texas']]){
  assert.throws(()=>L.words(prefix+', '+word),e=>{
   const [u]=e.unknown
   assert.equal(u.word,word)
   assert.ok(u.near.length)
   for(const name of u.near){
    assert.notEqual(name.toLowerCase(),word.toLowerCase())
    assert.doesNotThrow(()=>L.words(prefix+', '+name))
   }
   return true
  })
 }
 assert.throws(()=>L.words('man, Paris, London'),/one place only/i)
})
test('centenarians and years of antiquity are distinct',()=>{
 for(const age of [100,101,105,120]){
  const spec=L.words('man, '+age)
  assert.equal(spec.age,age)
  assert.equal(spec.year,2026)
  assert.equal(L.words('woman, aged '+age).age,age)
  assert.equal(L.words(age+'-year-old woman').age,age)
  assert.equal(L.words('man, '+age+' years old').age,age)
  assert.equal(require('../editor/app/rules.js').clean(spec).age,age)
 }
 assert.equal(L.words('man, 30, year 105').year,105)
 assert.throws(()=>L.words('man, 121'),/year 121/)
 assert.throws(()=>L.words('man, 121 years old'),/up to 120/)
})
test('Split is a city and split light still works',()=>{
 assert.deepEqual(L.words('man, Split, Croatia'),L.words('man from Split, Croatia'))
 assert.equal(L.words('man, Split, Croatia, split light').light.id,'split')
})
test('moustache and stubble can be combined in either order and cleared',()=>{
 const s=L.words('man, 30, moustache, light stubble')
 assert.equal(s.beard.style,'moustache')
 assert.equal(s.skin.stubble,.4)
 assert.deepEqual(s,L.words('man, 30, light stubble, moustache'))
 for(const phrase of ['no beard','clean shaven']){
  const smooth=L.words('man, 30, moustache, light stubble, '+phrase)
  assert.ok(!smooth.beard&&!smooth.skin.stubble)
 }
})
test('very full lower lips stay fuller at the same seed',()=>{
 for(const who of ['man','woman'])for(let seed=1;seed<=30;seed++){
  const lower=how=>L.words(who+', 30, '+how+' lower lip',{seed}).lips.lower_mm
  assert.ok(lower('very full')>lower('full'),who+' '+seed)
 }
})
