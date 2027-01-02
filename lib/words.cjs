/* A description is a list of phrases, never a guess at a sentence.
   Keep the grammar and the list printed by the tool in one place. */
const world=require('./world.cjs'),places=require('./places.cjs'),forms=require('../world/shapes.cjs')
const {random,seedOf}=require('./chance.cjs'),smiles=require('./smiles.cjs')
const normalize=s=>s.toLowerCase().trim().replace(/’/g,"'").replace(/[-_\s]+/g,' ')
const vocabulary=new Map()
function add(group,names,apply,degree=false){
 for(const phrase of names.split('|')){
  const name=normalize(phrase)
  if(vocabulary.has(name))throw Error('Repeated phrase '+name)
  vocabulary.set(name,{group,apply,degree})
 }
}
require('./face-words.cjs')(add)
const dress=require('./dress-words.cjs')
const hairPhrase=dress.register(add)
for(const [name,col] of Object.entries({blue:'#5783a2',green:'#63764d',grey:'#768695',gray:'#768695',hazel:'#80613a',brown:'#623b22','dark brown':'#37221d','light brown':'#91613c',black:'#2b1c16',amber:'#9b6227'})){
 add('Eye colour',name+' eyes',s=>{s.iris=col})
}
for(const [name,col] of Object.entries({pale:'#f0cbb6',fair:'#e7b599',light:'#daab8c',olive:'#bd8e64',tan:'#bc825d',medium:'#b77e5e',brown:'#946044',dark:'#674330','dark brown':'#553526','very dark':'#412b24'})){
 add('Complexion',name+' skin',({look})=>{look.shapes['skin/colour']=col;look.skin={col}})
}
for(const [sex,names] of [['F','woman|female|girl'],['M','man|male|boy']]){
 for(const name of names.split('|'))add('Person',name,({q})=>{
  q.sex=sex
  if(name==='girl'||name==='boy')q.age??=9
 })
}
for(const [name,age] of [['child',9],['teenager',15],['young adult',22],['middle aged',48],['elderly',77]]){
 add('Person',name,({q})=>{q.age??=age})
}
for(const [field,names] of Object.entries({
 weight:'thin|slim|usual|stout|heavy|very heavy',muscle:'strong|weak',height:'short|tall'
}))for(const name of names.split('|'))add('Build',name,({q})=>{q[field]=name})
function presets(group,prefix,table){
 for(const [id,names] of Object.entries(table))add(group,names,({look})=>{
  if(prefix!=='marks')return look.presets.push(prefix+'/'+id)
  const key='marks/list'
  const marks=forms.groups.find(g=>g.id===prefix).presets.find(p=>p.id===id).values[key]
  look.shapes[key]=marks?[...(look.shapes[key]||[]),...structuredClone(marks)]:[]
 })
}
presets('Skin','skin',{freckled:'freckles|freckled','freckled-all':'many freckles',clear:'clear skin',ruddy:'ruddy skin',weathered:'weathered skin',pimpled:'acne'})
presets('Skin','marks',{'beauty-cheek':'mole|cheek mole|beauty mark','beauty-lip':'lip mole','scar-cheek':'scar|cheek scar','scar-brow':'brow scar',none:'no marks|no scars'})
presets('Skin','lines',{smooth:'smooth skin|few wrinkles',deep:'wrinkles|deep wrinkles',laughing:'laugh lines',average:'average wrinkles'})
add('Skin','moles',({look})=>{look.shapes['marks/moles']=4})
add('Skin','no freckles',({look})=>{look.shapes['skin/freckles']=0})
presets('Teeth','teeth',{even:'even teeth|straight teeth',gap:'gap teeth|gap between teeth',crooked:'crooked teeth',spaced:'spaced teeth',worn:'worn teeth','one-missing':'missing tooth',forward:'protruding teeth'})
presets('Build','build',{average:'average build',lean:'lean',muscular:'muscular',stocky:'stocky',broad:'broad shoulders',narrow:'narrow shoulders'})
presets('Expression','expression',{calm:'calm|neutral|neutral expression',stern:'stern|frowning',sad:'sad',worried:'worried',surprised:'surprised',tired:'tired',laughing:'laughing','raised-brow':'raised eyebrow',squinting:'squinting'})
for(const [names,much,teeth] of [['small smile|slight smile|faint smile',.52,false],['smile|smiling',1,false],['broad smile|big smile|grin|toothy smile',1.14,true]]){
 add('Expression',names,({q,look})=>{
  const r=random(seedOf(q.seed+' smile'))
  const pose=teeth?smiles.one(r,{teeth,much}):smiles.sitting(r,()=>much<1?.52:1,false)
  // A requested smile must stay distinct from a faint one even
  // on a sitter whose resting mouth turns down.
  if(!teeth&&much===1)pose.smile=Math.max(.56,pose.smile)
  for(const [k,v] of Object.entries(pose))look.shapes['expression/'+k]=v
 })
}
for(const [name,angle] of [['front|facing forward|front view',0],['three quarters|three quarter|three quarter view|three quarters view',.73],['profile|side view',1.52],['left profile',-1.52],['right profile',1.52]]){
 add('Pose',name,({q})=>{q.pose={turn:.65*angle,yaw:.35*angle,pitch:0,roll:0}})
}
add('Style','studio|studio portrait|studio photo|studio photograph|photograph|photo',({q})=>{q.medium={id:'camera',style:'headshot'}})
for(const id of world.media())add('Style',id,({q})=>{q.medium=id})
for(const id of require('./index.cjs').lights()){
 const names=[id+' light']
 if(id!=='split'&&!vocabulary.has(id))names.push(id)
 if(id==='candle')names.push('candlelight')
 if(id==='sun')names.push('sunlight')
 add('Light',names.join('|'),({q})=>{q.light=id})
}
for(const [id,names] of [['oil','oil painting'],['wash','watercolour|watercolor'],['bw_studio','black and white photo|black and white photograph']]){
 add('Style',names,({q})=>{q.medium=id})
}
add('Style','pencil drawing',({q})=>{q.medium='pencil'})
add('Expression','serious|unsmiling',vocabulary.get('stern').apply)
add('Expression','closed mouth|no smile',vocabulary.get('calm').apply)

// Use the planner's own place names once the spelling is resolved.
const swedishCities=new Map(Object.entries({
 'köpenhamn':'Copenhagen',helsingfors:'Helsinki','åbo':'Turku',tammerfors:'Tampere',
 'borgå':'Porvoo',reval:'Tallinn',rom:'Rome',lissabon:'Lisbon',warszawa:'Warsaw',
 bryssel:'Brussels',wien:'Vienna',aten:'Athens',peking:'Beijing'
}))
let towns,swedish
function location(text){
 if(!towns){
  towns=new Set(places.towns().map(t=>t.key))
  const names=new Intl.DisplayNames(['sv'],{type:'region'})
  swedish=new Map(places.countries().map(([,id])=>[names.of(id).toLowerCase(),places.countryName(id)]))
 }
 const key=text.toLowerCase(),country=places.countryOf(text)?text:swedish.get(key)
 if(country)return {name:country,country:true}
 const name=swedishCities.get(key)||text
 if(towns.has(places.plain(name)))return {name}
}
// An introduction may combine an age, a person and a place. Accept it
// only if the entire phrase is understood, including the place.
function introduction(name,state){
 const m=/^(?:an? )?(?:(\d{1,2}|1[01]\d|120)(?: years? old)? )?(woman|man|girl|boy|male|female)(?: from (.+))?$/.exec(name)
 if(!m)return false
 const place=m[3]&&location(m[3])
 if(m[3]&&(!place||state.q.place))return false
 if(place)state.q.place=place.name
 if(m[1])state.q.age=Number(m[1])
 vocabulary.get(m[2]).apply(state)
 return true
}
const {distance}=require('./settings.cjs')
function nearest(text,q){
 const v=normalize(text).replace(/^(very|slightly) /,'').replace(/^(?:.* )?from /,'')
 // A suggested place must be one that this description still accepts.
 const nearby=[...swedishCities.keys(),...places.near(v,world.cultures())].filter(word=>{
  const p=location(word)
  return p&&(!q.place||p.country&&!q.place.includes(','))
 })
 const options=[...vocabulary.keys(),...nearby]
 const colour=Object.keys(dress.colours).find(c=>v.startsWith(c+' '))
 if(colour)for(const [name,term] of vocabulary)if(term.group==='Clothing')options.push(colour+' '+name)
 return [...new Set(options)].filter(name=>normalize(name)!==v).map(name=>[name,distance(v,normalize(name))]).sort((a,b)=>a[1]-b[1]).slice(0,3).map(x=>x[0])
}
function words(text,{seed=1}={}){
 if(typeof text!=='string'||!text.replace(/[,;\s]/g,''))throw new TypeError('Give a comma-separated description.')
 const look={faceWords:{},presets:[],shapes:{}},q={look,seed,year:2026,chest:'covered'}
 const state={q,look,adjust:{},hair:{},jewels:{}},unknown=[]
 for(const raw of text.split(/[,;\n]/).map(s=>s.trim()).filter(Boolean)){
  const name=normalize(raw),m=/^(very|slightly) (.+)$/.exec(name)
  const term=vocabulary.get(name)
  if(term){term.apply(state,1.5);continue}
  if(m&&vocabulary.get(m[2])?.degree){vocabulary.get(m[2]).apply(state,m[1]==='very'?2.3:.8);continue}
  if(introduction(name,state)||hairPhrase(name,state))continue
  const colour=Object.keys(dress.colours).find(c=>name.startsWith(c+' ')&&vocabulary.get(name.slice(c.length+1))?.group==='Clothing')
  if(colour){vocabulary.get(name.slice(colour.length+1)).apply(state,1.5,dress.colours[colour]);continue}
  const age=/^(?:aged? )?(\d{1,2}|1[01]\d|120)(?: years? old)?$/.exec(name)
  if(age){q.age=+age[1];continue}
  if(/^(?:year +-?\d{1,4}|-?\d{4}|-\d{1,3})$/i.test(raw)){q.year=Number(raw.split(' ').pop());continue}
  if(/^\d{3}$/.test(raw))throw new RangeError('For a three-digit year, write “year '+raw+'”. Ages go up to 120.')
  if(/^(?:aged? )?\d+ years? old$|^aged? \d+$/.test(name))throw new RangeError('Give an age up to 120.')
  const place=location(raw.replace(/^from\s+/i,''))
  if(!q.place&&place){q.place=place.name;continue}
  if(place?.country&&!q.place.includes(',')){q.place+=', '+place.name;continue}
  if(place)unknown.push({word:raw,near:[],reason:'Choose one place only. You already gave "'+q.place+'".'})
  else unknown.push({word:raw,near:nearest(raw,q)})
 }
 if(unknown.length)throw Object.assign(Error(unknown.map(({word,near,reason})=>reason||'Unknown "'+word+'". Try '+near.join(', ')+'.').join('\n')),{code:'UNKNOWN_WORDS',unknown})
 q.place??='London'
 q.age??=32
 if(!q.medium&&q.year>=1990)q.medium={id:'camera',style:'headshot'}
 // A single raised eyebrow is easily lost in a full-length painting.
 if(!look.clothes?.bottom&&look.presets.includes('expression/raised-brow'))q.cut='bust'
 if(look.presets.includes('expression/worried'))look.shapes['expression/corners']=-.4
 let {spec}=world.plan(q)
 if(Object.keys(state.adjust).length)spec=forms.add(spec,state.adjust)
 dress.finish(spec,state)
 if(state.iris)spec.eyes.iris=state.iris
 if(q.pose)spec.gaze=[0,0]
 return JSON.parse(JSON.stringify(spec))
}
words.list=()=>{
 const groups={}
 for(const [name,{group}] of vocabulary)(groups[group]??=[]).push(name)
 groups['Clothing colours']=Object.keys(dress.colours)
 return groups
}
module.exports=words
