/* The colours belong to the medium (engine/pots.js): what a rock painter had not, his sitter does not wear. Without a browser the mixing and the dealing out; with one, finished pictures against the chest of each technique that names one (PART=1/4, MEDIA=a,b, SKIP_DRAW=1). */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),T=require('../tools/same-person.cjs')
const S=require('../tools/still.cjs').engine(path.join(__dirname,'..')),{lab}=S.support,far=S.pots.far
const rock=S.pots.chest({pots:['white_clay','charcoal','yellow_ochre','red_ochre','prussian_blue'],mix:[['white_clay','charcoal'],['white_clay','yellow_ochre','red_ochre'],['yellow_ochre','charcoal','white_clay'],['red_ochre','charcoal','white_clay']],year:-3000})
test('a pigment that is not known yet is not in the chest',()=>assert.ok(!rock.pots.includes('prussian_blue')&&rock.pots.length===4))
test('no blue out of earths: a blue coat turns grey and stays as deep as it was',()=>{const l=lab('#2f4d86'),c=rock.near(l);assert.ok(c.lab[2]>-4&&Math.abs(c.lab[0]-l[0])<9,c.hex)})
test('cloths that differ stay apart and in their order',()=>{const L=['#2f4d86','#3d6b45','#8fb0d8','#efe9dd','#6a4a86','#17181c','#d98aa0','#b5282f'].map(h=>({lab:lab(h),n:1})),D=rock.deal(L);for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){assert.ok(far(D[i].lab,D[j].lab)>4,`${i} ${j} ${D[i].hex} ${D[j].hex}`);const d=L[i].lab[0]-L[j].lab[0];if(Math.abs(d)>14)assert.ok((D[i].lab[0]-D[j].lab[0])*d>0,`${i} ${j} changed places`)}})
test('no more colours than bowls',()=>{const L=['#2f4d86','#3d6b45','#8fb0d8','#efe9dd','#6a4a86','#17181c','#d98aa0','#b5282f'].map((h,i)=>({lab:lab(h),n:9-i}));for(const most of[1,3,5])assert.ok(new Set(rock.deal(L,{most})).size<=most)})
test('skin is mixed until it is as deep as it is',()=>{for(const h of['#e8c4a8','#d9a47e','#a9734c','#7a4a30','#4a2c20']){const l=lab(h),c=rock.skin(l);assert.ok(Math.abs(c.lab[0]-l[0])<3.5&&far(c.lab,l)<16,h+' '+c.hex)}})
test('the painted book and wall keep navy apart from black with the blue of their time',()=>{
 const chest=(id,year,school)=>S.pots.for({medium:{id,school},year})
 for(const c of [chest('wall_egypt',-1350),...Object.keys(S.codex.BOX).map(k=>chest('codex',1500,k))]){
  const [navy,black]=c.deal(['#1f2a44','#171717'].map(h=>({lab:lab(h),n:1})))
  const names=navy.of.map(([k])=>k)
  assert.ok(names.some(k=>k.endsWith('blue'))&&names.some(k=>/black$|soot$/.test(k)),names.join(', '))
  assert.ok(navy.rgb[2]>navy.rgb[0]+.03&&navy.lab[0]<32,navy.hex)
  assert.ok(!black.of.some(([k])=>k.endsWith('blue')),black.hex)
 }
 const early=chest('wall_egypt',-3100)
 assert.ok(!early.cells.some(c=>c.of.some(([k])=>k.includes('blue'))))
})
test('gold is in the chest, but no yellow cloth is dealt it',()=>{S.pots.add({leaf:{name:'leaf',hex:'#c0a261',metal:true}});const c=S.pots.chest({pots:['lead_white','soot','leaf','yellow_ochre'],mix:[['lead_white','yellow_ochre']]}),l=lab('#c0a261');assert.ok(c.cells.some(x=>x.hex==='#c0a261'));for(const x of[c.near(l),c.deal([{lab:l,n:1}])[0]])assert.ok(!x.of.some(p=>p[0]==='leaf'),x.hex)})
test('undyed cloth is white that saw a pinch of ochre, and not pink',()=>{const c=S.pots.chest({pots:['chalk','soot','vermilion','yellow_ochre'],mix:[['chalk','vermilion','soot'],['chalk','yellow_ochre','soot']],steps:6});for(const h of['#e4dccb','#d8ccb4','#c9b896']){const l=lab(h),x=c.deal([{lab:l,n:1}])[0];assert.ok(far(x.lab,l)<4,h+' '+x.hex)}})
/* What all the cloths of one sitter ask for at once, with fewer bowls than cloths: large dull ones, and small things that carry the dress. */
const C=l=>Math.hypot(l[1],l[2]),H=l=>Math.atan2(l[2],l[1])*180/Math.PI,turn=(a,b)=>((H(a)-H(b)+540)%360)-180,cloths=(...L)=>L.map(([h,n])=>({lab:lab(h),n}))
const book=S.pots.chest({pots:['lead_white','soot','vermilion','yellow_ochre','red_ochre','indigo','malachite'],mix:[['lead_white','soot'],['lead_white','yellow_ochre','soot'],['lead_white','red_ochre','soot'],['lead_white','indigo','soot']],flesh:[['lead_white','red_ochre','yellow_ochre','soot']]})
test('a small red stays red when the large cloths use up the bowls',()=>{const L=cloths(['#6d6456',.46],['#8f8672',.22],['#3b3731',.18],['#b7ad97',.09],['#e6dfcf',.045],['#b0382c',.004],['#2f4a70',.001]);for(const most of[4,5,6]){const x=book.deal(L,{most})[5].lab;assert.ok(C(x)>.5*C(L[5].lab)&&Math.abs(turn(x,L[5].lab))<20,`${most} bowls: ${x.map(Math.round)}`)}})
test('two garments that are plainly two are not dealt one colour, in the first place by hue',()=>{const L=cloths(['#7c2a2c',.5],['#3f3a36',.3],['#2c3a55',.15],['#efe9dd',.05]);for(const chest of[book,rock])for(const most of[3,4]){const D=chest.deal(L,{most});for(let i=0;i<4;i++)for(let j=0;j<i;j++)if(most===4||i===3)assert.ok(far(D[i].lab,D[j].lab)>7,`${most} bowls: ${D[i].hex} ${D[j].hex}`)}const D=book.deal(L,{most:4});assert.ok(D[0].lab[1]>12&&D[2].lab[2]<-6,D.map(d=>d.hex).join(' '))
 /* a crimson cardigan and the red ribbons that lie on it, in four paints on rock */const R=S.pots.for({year:1900,medium:{id:'earth_wall'}}).deal([[76,3,21,.08],[56,2,16,.02],[34,40,27,.04],[29,28,-3,.71],[87,0,11,.1],[34,36,22,.005],[19,7,3,.02]].map(([a,b,c,n])=>({lab:[a,b,c],n})),{most:4});assert.ok(far(R[2].lab,R[3].lab)>12&&C(R[2].lab)>25,R.map(d=>d.hex).join(' '))})
test('linen, straw and buckskin do not take the colour of the cheek they lie beside',()=>{const skin=lab('#d8ab8c'),beside=[{lab:skin,got:book.skin(skin).lab}];for(const h of['#d6c7a6','#cdb98f','#d9cdb4','#c4ad84'])for(const most of[2,4]){const l=lab(h),x=book.deal([{lab:l,n:.6},...cloths(['#4a4640',.3],['#8c3a2e',.1])],{most,beside})[0].lab;assert.ok(turn(x,l)>-12&&far(x,beside[0].got)>Math.min(6,.5*far(l,skin)),`${h} ${most}: ${x.map(Math.round)}`)}
 /* white linen beside a fair skin, in cream slip */const Q=S.pots.for({year:1850,medium:{id:'vase',style:'wari'}}),fair=lab('#dbb195'),got=Q.skin(fair).lab,x=Q.deal([{lab:[86,0,11],n:.94},{lab:[57,28,51],n:.06}],{most:6,beside:[{lab:fair,got}]})[0].lab;assert.ok(far(x,got)>8,x.map(Math.round)+' beside '+got.map(Math.round))})
/* Skin in every chest that says what it had for it: as light as it is, and near his own in hue and strength. [degrees, times] where the pots allow no better:
   ink_wash          thin ochre, a breath of rouge and ink, no white: a deep skin is yellower
   hide_painting     coloured pencils of 1870 to 1890, each as it comes: the palest skin is a little stronger
   mosaic            glass and stone in the pieces there are
   yamatoe           chalk or shell white with iron red, lac and ink: a brown skin is a little yellower
   illumination      northern red ochre and gypsum
   wall_egypt        soot is the only black there is, and a deep brown loses a little colour in it
   vase:*            cream, red, orange and dark slip, or white coat, ochre and black glaze: no second red */
const NEAR=[5.5,1.14],WIDER={yamatoe:[6.5,1.14],codex:[5.5,1.36],ink_wash:[11.5,1.28],'hide_painting:ledger':[5.5,1.33],hide_painting:[5.5,1.33],mosaic:[5.5,1.17],illumination:[5.5,1.2],screenprint:[5.5,1.18],oil:[5.5,1.18],panel:[5.5,1.18],miniature:[5.5,1.18],wall_egypt:[5.5,1.16],'vase:maya':[19,1.75],'vase:wari':[12,1.35],'vase:white':[13,1.35]}
test('every chest can mix the skin of whoever comes',()=>{const bad=[];for(const key of['oil','panel','miniature','pastel','gouache','wash','tempera_gold','illumination','court_miniature','cloth_painting','fresco','encaustic','mosaic','wall_egypt','earth_wall','silk_portrait','yamatoe','ukiyoe','ink_wash','codex','hide_painting','hide_painting:ledger','screenprint','vase:maya','vase:wari','vase:white']){const[id,style]=key.split(':'),[deg,times]=WIDER[key]||NEAR;for(const{id:who,spec}of T.people.filter(p=>!p.home)){const Q=S.pots.for({...spec,medium:{id,...(style?{style}:{})}}),l=lab(spec.skin.col),x=Q.skin(l).lab,t=turn(x,l),k=C(x)/C(l),most=Math.max(C(l),18)/* skins as measured have less colour than these limits were found with, and a share of little is less than an eye can see */;if(Math.abs(x[0]-l[0])>1.2||C(l)*Math.sin(Math.min(90,Math.abs(t))*Math.PI/180)>most*Math.sin(deg*Math.PI/180)||(k>1?C(x)-C(l)>most*(times-1):1/k>times))bad.push(`${key}, ${who}: ${(x[0]-l[0]).toFixed(1)} steps, ${t.toFixed(0)} degrees, ${k.toFixed(2)} times`)}}assert.deepEqual(bad,[])})
test('no two files give one name to two colours',()=>{const fs=require('node:fs'),dir=path.join(__dirname,'../engine'),had={};for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js')))for(const[,id,hex]of fs.readFileSync(path.join(dir,f),'utf8').matchAll(/[{,\s/]([a-z]\w*):\{name:(?:'[^']*'|"[^"]*"),hex:'(#[0-9a-f]{6})'/g))(had[id]||=new Map).set(hex,f);assert.ok(Object.keys(had).length>80);assert.deepEqual(Object.entries(had).filter(([,m])=>m.size>1).map(([id,m])=>id+': '+[...m].join(' ')),[])})
const ALL=Object.keys(S.pots.of),[k,n]=(process.env.PART||'1/1').split('/').map(Number),only=process.env.MEDIA?.split(','),MEDIA=ALL.filter((m,i)=>only?only.includes(m):i%n===k-1)
test('nothing in a picture that its pots cannot give',{skip:!!process.env.SKIP_DRAW||!MEDIA.length},async t=>{const B=await require('../lib/browser.cjs').open({log:()=>{}});let rows;try{rows=await require('../tools/pots.cjs').measure(await B.page(),{media:MEDIA,people:['port','telemark','lakota','chicago'].map(id=>T.people.find(p=>p.id===id))})}finally{await B.close()}
 for(const id of MEDIA)await t.test(id,()=>assert.deepEqual(rows.filter(r=>r.id===id&&(r.error||r.share>.02)).map(r=>`${r.who}: ${r.error||(r.share*100).toFixed(1)+' % of the sheet, '+r.strangers.map(s=>s.hex).join(' ')}`),[]))})

test('ledger: grey and grey-brown hair is laid in brown and black, not in the sticks for flesh',()=>{
 const SI=require('../tools/still.cjs').engine(),Q=SI.pots.for({seed:5,year:1880,medium:{id:'hide_painting',style:'ledger'}})
 for(const lab of[[35,2,4],[46,6,8],[60,2,5]]){
  const got=Q.comb.skin(lab).lab
  assert.ok(Math.hypot(got[1]-lab[1],got[2]-lab[2])<9,`${lab} became ${got}`)
  assert.ok(Math.abs(got[0]-lab[0])<9)
 }
})
