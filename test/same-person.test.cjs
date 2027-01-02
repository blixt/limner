/* A technique decides how somebody is drawn, never who it is or what they wear (docs/ENGINE.md, "Who it is belongs to the sitter").
   Without a browser: a request with another technique is the same person in the same dress, and no technique gives the builder other features. With one (about two minutes for all): four people who are far apart are drawn in every technique, and tools/same-person.cjs
   measures in the pictures whether skin, hair and clothes are still their own. Where colours are dealt out of few pots two more are drawn, whose small red things and near neighbours were lost there once. SKIP_DRAW=1 leaves the pictures out, PART=1/4 draws a quarter of the techniques, MEDIA=oil,etching only these. */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),L=require('../lib/index.cjs'),T=require('../tools/same-person.cjs')
const ALL=Object.keys(T.TECHNIQUES),[k,n]=(process.env.PART||'1/1').split('/').map(Number),only=process.env.MEDIA?.split(','),MEDIA=ALL.filter((m,i)=>only?only.includes(m):i%n===k-1)
test('every technique of the engine is measured',()=>assert.deepEqual([...L.media()].sort(),ALL.filter(m=>!m.includes(':')/* a way of one of them */).sort()))
/* What a technique may choose: how he sits, how much of him is seen, in which light and before what. All the rest is the person. */
const person=({medium,pose,frame,gaze,hands,with:w,background,seat,light,...who})=>JSON.stringify(who),ASK=[['Kyoto',1795,'F',24],['Edo',1850,'M',40],['Uppsala',1750,'M',52],['Florence',1460,'F',22],['Novgorod',1467,'M',45],['Lalibela',1500,'M',60],['Thebes, Egypt',-1400,'M',35],['Athens',-480,'M',30],['Rome',120,'F',30],['Isfahan',1640,'M',25],['Udaipur',1750,'F',28],['Mexico City',1530,'M',33],['Pine Ridge',1875,'F',40],['Chartres',1210,'M',50],['Seoul',1780,'M',44],['Cusco',1950,'F',8]]
/* Nobody smiles into a camera for a passport: that is the one rule a technique has for a face, and it takes the smile away and nothing else. */
const FORMS=require('../world/shapes.cjs'),MOVED=new Set()
// A calm portrait stores one lift for both sides. A smile can instead
// set each side separately. Read both spellings from the controls.
for(const c of FORMS.groups.find(g=>g.id==='expression').controls){
 for(const id of c.pair?[c.id,c.id+'@l',c.id+'@r']:[c.id]){
  for(const v of [c.lo,c.hi]){
   const posed=FORMS.apply({body:{shapes:{}}},{[id]:v})
   for(const key of Object.keys(posed.body.shapes))MOVED.add(key)
  }
 }
}
// The squint slider also writes to eyes. Keep the rest of the eye,
// including the iris, the resting aperture and both eyelid shapes.
const sober=({warm,eyes,body,...s})=>{
 const {squint,...rest}=eyes||{}
 const shapes=Object.fromEntries(Object.entries(body.shapes||{}).filter(([k])=>!MOVED.has(k)).sort())
 return {...s,eyes:rest,body:{...body,shapes}}
}
test('the passport exception removes a smile but preserves the eye and mouth shapes',()=>{
 const s={eyes:{iris:'#a7794a',tall:.2},body:{shapes:{'mouth-angles':.25}}}
 const smile=FORMS.apply(s,{'expression/squint':.2,'expression/lower-lid@l':.3,'expression/corner@r':.1})
 const calm=FORMS.apply(s,{'expression/lower-lid':.1,'expression/corner':.04})
 assert.deepEqual(sober(smile),sober(calm))
 assert.deepEqual(sober(smile),s)
})
test('another technique, the same person in the same dress',()=>{for(const[i,[place,year,sex,age]]of ASK.entries()){const q={place,year,sex,age,seed:'same'+i},own=L.plan(q).spec;for(const[j,medium]of L.media().entries())if((i+j)%2===0){const is=medium==='passport'?s=>person(sober(s)):person;assert.equal(is(L.plan({...q,medium}).spec),is(own),`${place} ${year} in ${medium}`)}}})
/* What a technique does to a request on its way to the builder (SI.build is wrapped by several files) is caught at the last door: nothing is built. A workshop that draws the body itself may leave coat and belt to its own pen, but what the builder gets is the sitter's, and nothing on the head is missing. */
test('no technique builds another head or dress',()=>{const S=require('../tools/still.cjs').engine(path.join(__dirname,'..')),steps=S.steps,bad=[],face=s=>JSON.stringify([s.age,s.female,s.skin,s.hair,s.beard,s.eyes,s.brows,s.lipTone,s.body]),dress=s=>(s.wear||[]).map(w=>[w.id,w.kind,w.cloth?.name,w.cloth?.col].filter(Boolean).join(' '));S.steps=spec=>spec
 try{for(const{id:who,spec}of T.people)for(const key of ALL){const[id,style]=key.split(':'),s=S.build({...spec,medium:{id,...(style?{style}:{})}},{last:null}),has=dress(s),own=dress(spec);if(face(s)!==face(spec))bad.push(`${id}: ${who} has another head`);for(const p of has)if(!own.includes(p))bad.push(`${id}: ${who} wears ${p}, not in the request`);for(const p of own)if(/^(head|extra_hair|extra_glass|extra_veil)/.test(p)&&!has.includes(p))bad.push(`${id}: ${who} is without ${p}`)}}finally{S.steps=steps}assert.deepEqual(bad,[])})
/* What stands, and why. */
const COLLAR=[/^telemark: (the hue of )?body/]/* she shows no skin below the chin but a white collar in warm light */,KNOWN={ukiyoe:[/^kyoto: linen, red went grey/]/* the tied and dyed cloth in her hair: its dots are finer than a block can be cut */,autochrome:COLLAR,slide:COLLAR,camera:COLLAR,phone:COLLAR,fresco:[/^lakota: leather, (red|yellow) went grey/],/* single beads, finer than a brush on plaster */codex:[/^lakota: leather, (red|yellow) went grey/],/* and finer than the painter's pen */daguerreotype:[/^lalibela: the hair is hardly darker than that of telemark/],/* the plate is blind to yellow, so that fair hair goes dark on it, and light from the roof lies on his plaited rows with the scalp between them */ink_wash:[/^telemark: wool, blue and wool, black are one/],/* the wash lets go towards the foot of the sheet, and that is where the black skirt is */hide_painting:[/^cusco: hair and wool, crimson are one/]/* the pencils of a ledger have no crimson and no purple: it is laid in black, and the white of the paper between the strokes parts it from the hair */}
const DEALT=['tempera_gold','illumination','court_miniature','cloth_painting','silk_portrait','yamatoe','ukiyoe','codex','hide_painting','wall_egypt','fresco','encaustic','mosaic']
test('in every technique the people are who they are',{skip:!!process.env.SKIP_DRAW||!MEDIA.length},async t=>{const B=await require('../lib/browser.cjs').open({log:()=>{}});let rows;const who=L=>L.map(id=>T.people.find(p=>p.id===id)),dealt=MEDIA.filter(m=>DEALT.includes(m));try{const page=await B.page();rows=await T.measure(page,{media:MEDIA,people:who(T.FEW)});if(dealt.length)rows.push(...await T.measure(page,{media:dealt,people:who(['kyoto','cusco'])}))}finally{await B.close()}
 const F=T.faults(rows);for(const id of MEDIA)await t.test(id,()=>assert.deepEqual(F.filter(f=>f.id===id).map(f=>f.who+': '+f.what).filter(f=>!KNOWN[id]?.some(k=>k.test(f))),[]))})
