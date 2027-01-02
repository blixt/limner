const {cut}=require('./habits.cjs')
const {random,seedOf}=require('./chance.cjs')
const {settings}=require('./settings.cjs')
const {optionsOf}=require('./parts.cjs')
const colours={
 white:'#f4f1eb',cream:'#ebdfc4',beige:'#bfa585',tan:'#aa8053',brown:'#604235',
 black:'#212022',grey:'#858383',gray:'#858383',charcoal:'#414046',navy:'#23324e',
 blue:'#365f94','light blue':'#a3c6df','dark blue':'#1f3554',teal:'#226268',green:'#486445',
 olive:'#727342',yellow:'#e9be47',orange:'#c56b30',red:'#a93235',burgundy:'#6b2733',
 pink:'#d599a8',purple:'#6d4777',lavender:'#b3a5cc'
}
const garments={
 top:{tee:'t-shirt|tee|tshirt',shirt:'shirt|button down shirt',blouse:'blouse',polo:'polo|polo shirt',knit:'sweater|jumper|pullover',
  sweat:'sweatshirt',hoodie:'hoodie',dress:'dress',kurti:'kurti',top:'tank top',vest:'vest'},
 coat:{denim:'denim jacket|jean jacket',leather:'leather jacket',bomber:'bomber jacket|jacket',rain:'raincoat',
  blazer:'blazer',puffer:'puffer jacket',coat:'coat|overcoat',cardigan:'cardigan',zip:'zip hoodie',fleece:'fleece',track:'track jacket'},
 neck:{scarf:'scarf'},
 bottom:{jeans:'jeans',cloth:'trousers|pants',jog:'joggers',tight:'leggings',skirt:'skirt',shorts:'shorts'}
}
const cuts={
 bob:'bob|bob cut',lob:'long bob',long:'long loose hair',layers:'layers|layered hair',shag:'shag',curtain:'curtains',
 pixie:'pixie cut|pixie',ponytail:'ponytail','claw-clip':'claw clip','messy-bun':'bun|messy bun','half-up':'half up',
 mullet:'mullet',buzz:'buzz cut',crew:'crew cut',crop:'crop|textured crop','side-part':'side part',quiff:'quiff',
 slick:'slicked back hair',undercut:'undercut',mohawk:'mohawk',flow:'brushed back hair',topknot:'top knot',
 receding:'receding hairline',shaved:'shaved head|bald',afro:'afro','twist-out':'twist out',coils:'finger coils',puff:'afro puff',
 'box-braids':'box braids|braids',twists:'twists',locs:'locs|dreadlocks',cornrows:'cornrows'
}
exports.colours=colours
exports.register=add=>{
 const modifiers=new Map(),styles=new Map()
 const describe=(name,apply)=>{
  modifiers.set(name,apply)
  add('Hair',name+' hair',apply)
 }
 for(const [slot,items] of Object.entries(garments))for(const [id,names] of Object.entries(items)){
  add('Clothing',names,({look},_,col)=>{
   const clothes=look.clothes??={}
   if(clothes[slot]&&clothes[slot].id!==id)throw Error('Choose one garment for each layer.')
   clothes[slot]={id,col}
  })
 }
 for(const [id,names] of Object.entries(cuts)){
  const apply=s=>{s.cut='now-'+id}
  add('Haircuts',names,apply)
  for(const name of names.split('|'))styles.set(name,apply)
 }
 for(const [name,id] of [['short','crop'],['medium length','bob'],['shoulder length','lob'],['long','long']]){
  describe(name,s=>{s.length=id})
 }
 for(const [name,curl,coil] of [['straight',0,0],['wavy',.35,0],['curly',.79,.16],['coily',.97,.94],['kinky',.97,.94]]){
  describe(name,s=>Object.assign(s.hair,{curl,coil}))
 }
 for(const part of ['left','centre','right','none']){
  add('Hair',part==='none'?'no parting':part==='centre'?'centre parting|center part|middle part':part+' parting|'+part+' part',s=>{s.hair.part=part})
 }
 for(const [name,col] of Object.entries({black:'#231d1c',brown:'#63412e','dark brown':'#372721','light brown':'#866146',blond:'#c09a65',blonde:'#c09a65',auburn:'#783f2a',red:'#a6592e',ginger:'#b3663c',silver:'#c5c6c7',white:'#e5ded2'})){
  describe(name,s=>{s.hair.col=col})
 }
 for(const [names,grey] of [['grey hair|gray hair',.84],['salt and pepper hair|greying hair',.43],['no grey hair',0]]){
  for(const word of names.split('|'))describe(word.slice(0,-5),s=>{s.hair.grey=grey})
 }
 // First naming a feature clears the random beard. Later phrases
 // can add a moustache to stubble in either order.
 const facial=(names,choice)=>add('Facial hair',names,({look})=>{
  look.beard??=0
  look.stubble??=0
  Object.assign(look,choice)
 })
 facial('beard|full beard|long beard',{beard:1})
 facial('trimmed beard|short beard',{beard:.4})
 facial('stubble',{stubble:.82})
 facial('light stubble',{stubble:.4})
 facial('moustache|mustache',{stache:true})
 facial('no beard|clean shaven',{beard:0,stubble:0,stache:false})
 add('Accessories','no glasses|without glasses',s=>{s.look.glasses=false})
 for(const [names,shape] of [['glasses|spectacles'],['round glasses','round'],['square glasses','square'],['oval glasses','oval'],['rectangular glasses','rectangle'],['cat eye glasses','cat']]){
  add('Accessories',names,s=>{s.look.glasses=true;s.glasses=shape})
 }
 for(const [id,kinds] of Object.entries({extra_earrings:{stud:'earrings|stud earrings|studs',hoop:'hoops|hoop earrings',drop:'drop earrings'},
   extra_necklace:{pearls:'pearls|pearl necklace',chain:'chain|necklace',pendant:'pendant'}})){
  for(const [kind,names] of Object.entries(kinds)){
   add('Accessories',names,s=>{s.jewels[id]={id,kind}})
   if(id==='extra_earrings')for(const [colour,name] of [['gold','gilt'],['silver','silver']]){
    add('Accessories',names.split('|').map(w=>colour+' '+w).join('|'),s=>{
     s.jewels[id]={id,kind,metal:{name},...(kind==='hoop'?{d_cm:2.2}:{})}
    })
   }
  }
 }
 // Match whole modifiers, longest first, so "dark brown" is one
 // colour and "long bob" stays a cut. Never apply a partial match.
 const longest=map=>[...map.keys()].sort((a,b)=>b.length-a.length)
 const choices=longest(modifiers),ends=longest(styles)
 return (phrase,state)=>{
  const tied=/^((?:.+ )?hair) in (?:an? )?(.+)$/.exec(phrase)
  if(tied&&!styles.has(tied[2]))return false
  if(tied?.[1]==='hair'){styles.get(tied[2])(state);return true}
  const head=tied?tied[1]:phrase
  const end=ends.find(w=>head.endsWith(' '+w))||(head.endsWith(' hair')?'hair':null)
  if(!end)return false
  let left=head.slice(0,-end.length-1)
  const actions=[]
  while(left){
   const key=choices.find(w=>left===w||left.startsWith(w+' '))
   if(!key)return false
   actions.push(modifiers.get(key))
   left=left.slice(key.length+1)
  }
  for(const apply of actions)apply(state)
  if(tied||end!=='hair')styles.get(tied?tied[2]:end)(state)
  return true
 }
}
exports.finish=(spec,{hair,cut:style,length,glasses,jewels})=>{
 const {age,female,seed}=spec
 // Optional hats would hide the cut or colour the sitter asked for.
 if(style||length||Object.keys(hair).length)spec.wear=spec.wear.filter(p=>!['head_beanie','head_baseball_cap'].includes(p.id))
 const parts=id=>settings.pieces.hair[id]?.options.part?.values.split(' / ')||[]
 const modern=spec.year>=1990||spec.hair.style.startsWith('now-')
 if(!modern&&(length||style))throw Error('Choose a year from 1990 for a modern haircut.')
 if(length&&!style)style='now-'+length
 // Show the requested texture even if the original draw hid it
 // under braids, a very close shave or a knot.
 if(modern&&!style&&hair.curl!==undefined){
  if(hair.coil>.8)style=female?'now-twist-out':'now-coils'
  else if(hair.curl>.65)style=female?'now-lob':'now-curtain'
  else if(!/^now-(bob|lob|long|layers|flow|quiff|crop|shag)$/.test(spec.hair.style))style=female?'now-lob':'now-flow'
 }
 if(hair.part&&!parts(style||spec.hair.style).includes(hair.part)){
  const part=!modern&&optionsOf('hair',spec.hair.style).find(o=>o.key==='part')
  if(part?.kind==='range'&&part.lo<0&&hair.part!=='none'){
   // Older cuts describe the parting by its signed position.
   hair.part={left:.8,centre:0,right:-.8}[hair.part]
  }else if(!modern||style)throw Error('This haircut does not support a '+hair.part+' parting.')
  else style=hair.part==='centre'||hair.part==='none'||female?'now-bob':'now-side-part'
 }
 if(style){
  const {col,grey,curl,coil}=spec.hair
  const h={style,col,grey,curl,coil,...hair}
  if(length&&settings.pieces.hair[style].options.length_cm){
   const range=settings.pieces.hair[style].options.length_cm.values.match(/[\d.]+/g).map(Number)
   h.length_cm=length==='crop'?range[0]:length==='long'?range[1]:Math.round((range[0]+range[1])/2)
  }
  spec.hair=cut(h,random(seedOf(seed+' named haircut')),female?'F':'M',age)
 }
 const h=spec.hair
 if(style==='now-bob'||style==='now-lob')h.tuck=0
 if(style==='now-bob'){
  // Keep the edge at the jaw even when a random layered cut
  // would leave only a few long strands in front of the ears.
  h.length_cm??=31
  h.layers=Math.min(h.layers??.12,.12)
  h.tip_spread_mm=Math.min(h.tip_spread_mm??13,13)
 }
 if(jewels.extra_earrings&&/^now-(box-braids|twists|locs)$/.test(h.style))h.tie='low'
 if(hair.part!=null)delete h.split_mm
 if(!female&&(style||hair.col||hair.grey>0)&&/^now-/.test(h.style)&&!/^now-(shaved|receding)$/.test(h.style)){
  // A random bald crown can hide a named cut or colour.
  h.bald=0
  h.temples=Math.min(h.temples??.3,.5)
 }
 if(hair.curl!==undefined){
  // The chosen cut has its own styling wave. Describe the path of a
  // lock too, so it actually turns even on cuts brushed straight.
  h.wave=hair.curl
  if(hair.curl===0){
   delete h.wave_diameter_mm
   h.ringlets=0
  }else if(modern&&hair.coil<.8){
   const curly=hair.curl>.65
   h.wave_diameter_mm=curly?20:30
   h.wave_pitch_mm=curly?32:88
   h.wave_start_mm=curly?5:12
   h.clumping=.8
   if(curly&&/^now-(lob|bob|curtain|long|layers|flow)$/.test(h.style))h.ringlets=.65
  }
 }
 if(hair.col){
  delete spec.hair.roots
  hair.grey??=0
 }
 Object.assign(spec.hair,hair)
 if(glasses){
  const g=spec.wear.find(w=>w.id==='extra_glasses')
  if(g){g.shape=glasses;delete g.lens_w;delete g.lens_h}
 }
 for(const jewel of Object.values(jewels)){
  spec.wear=spec.wear.filter(w=>w.id!==jewel.id)
  spec.wear.push(jewel)
 }
}
