/* Broad colour on the resting skin, before marks, paint or light. */
const test=require('node:test'),assert=require('node:assert/strict')
const SI=require('../tools/clay.cjs').engine(),like=SI.likeness
const keys=['foreheadTint','socketTint','underEyeTint','noseTint','cheekTint','mouthTint','jawTint','earTint']
test('regional skin colours have their own bounded, repeatable spread',()=>{
 for(const age of [7,17]){
  const skin=like({noseL:1},{age}).skin
  for(const key of keys)assert.equal(skin[key],undefined)
 }
 const r=SI.random(719),rows=[]
 for(let i=0;i<256;i++){
  const g=like.stranger(r),a=like(g,{age:24}).skin,b=like(g,{age:52}).skin
  for(const k of keys){
   assert.equal(a[k],b[k])
   assert.ok(Math.abs(a[k])<=2.5)
  }
  rows.push(a)
 }
 for(const k of keys){
  const rms=Math.sqrt(rows.reduce((t,s)=>t+s[k]**2,0)/rows.length)
  assert.ok(.7<rms&&rms<1.1,k+' '+rms)
 }
})
test('colour varies smoothly across the face and leaves lightness, lips and throat alone',()=>{
 const points=[[0,72,142],[31,39,132],[32,19,130],[0,8,157],[48,11,125],[0,-27,152],[44,-53,120],[80,10,50],[0,-39,149],[0,-120,92]]
 for(let i=0;i<=200;i++)points.push([i*.35,14,135])
 const n=points.length,of=points.flatMap(([x,y,z])=>[x/100,7+y/100,z/100]),mask=()=>new Float32Array(n)
 const s={of,head:points.map((_,i)=>i),inside:mask(),hole:mask(),lip:mask(),ear:mask()}
 s.ear[7]=s.lip[8]=1
 const hidden=new Float32Array(n*3).fill(1)
 SI.skinwork.colour({spec:{light:{id:'shroud'},skin:{noseTint:2}},fig:{rest:of}},s,{},hidden)
 assert.ok(hidden.every(v=>v===1))
 for(const col of ['#512f1b','#d9a286','#edd8c0']){
  const base=SI.linear(col),read=t=>{
   const c=new Float32Array(n*3).fill(1),skin={col,...Object.fromEntries(keys.map(k=>[k,t]))}
   SI.skinwork.colour({spec:{skin},fig:{rest:of}},s,{},c)
   return points.map((_,i)=>Array.from(c.subarray(3*i,3*i+3)))
  }
  const a=read(-2.5),b=read(2.5)
  for(const row of [a,b]){
   for(const p of row){
    assert.ok(p.every(v=>v>=.759&&v<=1.241))
    const y=p.reduce((t,v,k)=>t+(v-1)*base[k]*[.2126,.7152,.0722][k],0)
    assert.ok(Math.abs(y)<.0001)
   }
   for(let i=11;i<n;i++)assert.ok(row[i].every((v,k)=>Math.abs(v-row[i-1][k])<.025))
   assert.deepEqual(row[8],[1,1,1])
   assert.deepEqual(row[9],[1,1,1])
  }
  for(let i=0;i<8;i++)assert.notDeepEqual(a[i],b[i],keys[i])
 }
})

test('skin grain and oil keep their spread and follow the sitter through adult life',()=>{
 const keys=['fineGrain','oilBreakup','throatGrain']
 const r=SI.random(371),rows=[]
 for(const age of [7,17]){
  const skin=like({noseL:1},{age}).skin
  for(const key of keys)assert.equal(skin[key],undefined)
 }
 for(let i=0;i<256;i++){
  const g=like.stranger(r),female=i%2===1
  const a=like(g,{age:18,female}).skin,b=like(g,{age:54,female}).skin
  for(const k of keys){
   assert.equal(a[k],b[k])
   assert.ok(Math.abs(a[k])<=1)
  }
  rows.push(a)
 }
 for(const k of keys){
  const rms=Math.sqrt(rows.reduce((t,s)=>t+s[k]**2,0)/rows.length)
  assert.ok(.19<rms&&rms<.52,k+' '+rms)
 }
})

test('diffuse tones keep their own spread and change neither the lips nor the neck',()=>{
 const keys=['foreheadTone','noseTone','cheekTone','chinTone','outerForeheadTone'],r=SI.random(147)
 for(const age of [7,17])for(const key of keys)assert.equal(like({noseL:1},{age}).skin[key],undefined)
 for(let i=0;i<80;i++){
  const g=like.stranger(r),a=like(g,{age:24}).skin,b=like(g,{age:52}).skin
  for(const key of keys){
   assert.equal(a[key],b[key])
   assert.ok(Math.abs(a[key])<=(key==='outerForeheadTone' ? .16 : 2.5))
  }
 }
 const of=[0,7.72,1.42, 0,7.08,1.57, .37,6.97,1.25, 0,6.34,1.2, 0,6.60,1.4, 0,5.8,.92]
 const mask=()=>new Float32Array(6),s={of,head:[0,1,2,3,4,5],inside:mask(),hole:mask(),lip:mask(),ear:mask()}
 s.lip[4]=1
 const read=(key,t)=>{
  const c=new Float32Array(of.length).fill(1)
  SI.skinwork.colour({spec:{skin:{col:'#ac8264',[key]:t}},fig:{rest:of}},s,{},c)
  return c
 }
 keys.slice(0,4).forEach((key,i)=>{
  const a=read(key,-2),b=read(key,2)
  for(let k=0;k<3;k++)assert.ok(a[i*3+k]<b[i*3+k],key)
  assert.deepEqual(a.slice(12),b.slice(12))
 })
})

test('soft colour fields follow signed resting positions at constant luminance',()=>{
 const of=[-.36,7,1.3, .36,7,1.3, .36,6.99,1.3, .36,6.98,1.3, .36,6.97,1.3, .36,5.9,1.2]
 const mask=()=>new Float32Array(6),s={of,head:[0,1,2,3,4,5],inside:mask(),hole:mask(),lip:mask(),ear:mask()}
 s.lip[3]=s.inside[4]=1
 const col='#d8a98e',base=SI.linear(col)
 function read(fields){
  const c=new Float32Array(of.length).fill(1)
  SI.skinwork.colour({spec:{skin:{col,fields}},fig:{rest:of}},s,{},c)
  return c
 }
 const a=read(),fields=[]
 fields[4*7+5]=[3,-2]
 const b=read(fields)
 assert.deepEqual(read([]),a)
 assert.deepEqual(read([null]),a)
 assert.deepEqual(a.slice(0,3),b.slice(0,3))
 assert.deepEqual(a.slice(9),b.slice(9))
 assert.ok(b[3]>a[3]&&b[4]<a[4]&&b[5]>a[5])
 let y=0
 for(let k=0;k<3;k++){
  assert.ok(Math.abs((b[3+k]-a[3+k])-(b[6+k]-a[6+k]))<.005)
  y+=(b[3+k]-a[3+k])*base[k]*[.2126,.7152,.0722][k]
 }
 assert.ok(Math.abs(y)<.0001)
})

test('broad complexion is repeatable and partly shared between sides',()=>{
 for(const age of [7,17])assert.equal(like({noseL:1},{age}).skin.fields,undefined)
 const r=SI.random(309),cheek=[],sides=[],forehead=[],rows=[]
 for(let i=0;i<80;i++){
  const g=like.stranger(r),a=like(g,{age:19}).skin.fields
  assert.deepEqual(like(g,{age:52}).skin.fields,a)
  assert.equal(a.length,63)
  for(const p of a)assert.ok(p.length===2&&p.every(x=>Math.abs(x)<=5))
  cheek.push(a[29][0]);sides.push(a[29][0]-a[33][0])
  forehead.push(a[1][1]);rows.push(a[1][1]-a[8][1])
 }
 const sd=a=>Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length-(a.reduce((s,v)=>s+v,0)/a.length)**2)
 // Yellow and blue tend to change together across the forehead.
 // Keep small, independent differences between the cheeks.
 assert.ok(sd(forehead)>1&&sd(forehead)<2&&sd(rows)<.65*sd(forehead))
 assert.ok(sd(cheek)>.3&&sd(cheek)<.7)
 assert.ok(sd(sides)>.15&&sd(sides)<sd(cheek))
})

test('tone above the temples keeps the forehead centre and cheek clear',()=>{
 const of=[-.40,7.69,1.22, .40,7.69,1.22, 0,7.69,1.42, .40,6.97,1.25]
 const mask=()=>new Float32Array(4),s={of,head:[0,1,2,3],inside:mask(),hole:mask(),lip:mask(),ear:mask()}
 const read=outerForeheadTone=>{
  const c=new Float32Array(of.length).fill(1)
  SI.skinwork.colour({spec:{skin:{col:'#ac8264',outerForeheadTone}},fig:{rest:of}},s,{},c)
  return c
 }
 const a=read(-1),b=read(1)
 for(let i=0;i<6;i++)assert.ok(a[i]<b[i])
 for(let i=6;i<9;i++)assert.ok(Math.abs(a[i]-b[i])<.005)
 assert.deepEqual(a.slice(9),b.slice(9))
})

test('adult patches and freckles keep their pattern while sun brings out freckles',()=>{
 const r=SI.random(211),skin=g=>like(g,{age:26}).skin
 for(let i=0;i<32;i++){
  const g=like.stranger(r),a=skin(g),b=skin(g)
  assert.equal(a.mottle,b.mottle)
  assert.equal(a.freckles,b.freckles)
  assert.ok(a.freckles>=0&&a.freckles<=1)
  assert.ok(a.mottle>=-1&&a.mottle<=1)
  const sunny=like(g,{age:26,sun:1}).skin
  assert.ok(sunny.freckles>=a.freckles)
  assert.equal(sunny.mottle,a.mottle)
 }
 assert.equal(skin({}).mottle,undefined)
 assert.equal(like({freckle:2},{age:9}).skin.mottle,undefined)
 assert.ok(skin({freckle:2,dark:1}).freckles>skin({freckle:-1,dark:1}).freckles)
})

test('summer exposure follows resting skin and spares sheltered areas',()=>{
 const of=[0,7.77,1.3, .39,7.05,1.3, .31,7.27,1.3, .82,7.1,.42, .04,6.6,1.4, 0,5.92,.98, .36,5.92,.78, 0,5.04,.98]
 const s={of,head:[0,1,2,3,4,5,6,7],lip:[0,0,0,0,1,0,0,0],ear:[0,0,0,1,0,0,0,0],nose:[],inside:[],hole:[]}
 for(const k of ['nose','inside','hole'])s[k]=new Float32Array(s.head.length)
 const read=(faceTan,id='window')=>{
  const c=new Float32Array(of.length).fill(1)
  SI.skinwork.colour({spec:{skin:{faceTan},light:{id}},fig:{rest:of},rnd:()=>SI.random(9),noise3:SI.noise3(9)},s,{},c)
  return c
 }
 const a=read(0),b=read(.8)
 assert.deepEqual(b,read(.8))
 assert.deepEqual(a,read(undefined))
 assert.deepEqual(read(0,'shroud'),read(1,'shroud'))
 for(const i of [0,3,9]){
  assert.ok(b[i+2]/a[i+2]<b[i]/a[i])
  assert.ok(b[i]/a[i]<b[6]/a[6])
 }
 // The lips and skin under the collar stay unchanged. There is
 // less exposure under the jaw than on the neck beside it.
 assert.deepEqual(a.slice(12,15),b.slice(12,15))
 assert.deepEqual(a.slice(21),b.slice(21))
 for(let i=0;i<3;i++){
  assert.ok(b[15+i]<a[15+i])
  assert.ok(b[18+i]<b[15+i])
  assert.ok(b[3+i]<b[18+i])
 }
})

test('a birthday keeps the same complexion after the last measured age',()=>{
 const {plan}=require('../lib/world.cjs')
 for(const sex of ['F','M']){
  const skin=age=>plan({place:'Accra',year:2026,sex,age,medium:'passport',seed:'adult years'}).spec.skin
  const base=skin(54)
  for(const age of [55,80]){
   const later=skin(age)
   for(const k of [...keys,'fields','fineGrain','oilBreakup','throatGrain',
    'cheekTone','foreheadTone','circles','pores','noseRed','lines']){
    assert.notEqual(base[k],undefined,k)
    assert.deepEqual(later[k],base[k],k)
   }
  }
 }
})
