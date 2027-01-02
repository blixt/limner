/* One sitter: from inherited numbers, an age and an outfit to the full instructions for the engine (the spec of engine/compose.js).

   sitter({seed, rnd, year, age, sex 'M'|'F', genes, outfit, medium, light, background, look, outdoors, pose, hands, cut, things, bones, coil, growth, eyelids, shapes, chest, attested, plucks, keeps}) -> spec
     rnd     name -> a function returning 0..1, the only source of chance      genes   see engine/likeness.js
     outfit  {wear, hair, beard, stubble, neckline, linen, ownShift, ochre {col, share, shine}: a paste rubbed into skin and hair}                     look    what a description says and must be kept: {bald, beard, stache, glasses, medium}
             look may also name forms of world/shapes.cjs: {presets:['nose/hooked', 'build/stocky'], shapes:{'ears/size':.6, 'jaw/dimple':1}}
     cut     how much of the sitter is seen: 'head' | 'bust' | 'half' | 'thigh' (who has a bare chest) | 'lap'; left out, as the pictures of that technique and time did (stand.cjs)
     bones   shares of the three base heads (figure.js)                        coil    0 straight hair .. 1 tightly coiled
      shapes  {slider of world/shapes.cjs: how far from where the genes leave it}, see likeness.local, forms
      chest   'bare': a bare chest, for a man of 18 or more; for a woman of 21 or more only together with attested, the name of the outfit that is known to have been worn so. Without the word everybody is covered.
      growth  how full a grown beard gets on him, 0..1 (left out: as in the north)   eyelids {crease 0..1, inner 0..1}: the crease of the upper lid and the fold over the inner corner */
const likeness=require('../engine/likeness.js'),forms=require('../world/shapes.cjs'),{hold}=require('./head-hold.cjs'),{clamp,mix,round,along}=require('./chance.cjs'),{photograph}=require('./made.cjs'),{hidesFace}=require('./shade.cjs'),smiles=require('./smiles.cjs'),{stand,placed,posed,HANDS}=require('./stand.cjs')
/* How far the schools of East Asia turn a head: prints and court painting never show it straight on (that was for icons), ink seldom, the portraits of Joseon a little; nobody looks out at the painter. */
const TURNED=(m,y)=>({ukiyoe:y>1885?[.30,.56]:[.52,.78],yamatoe:[.48,.72],ink_wash:[.42,.68]})[m.id]||(m.id==='silk_portrait'&&m.style==='joseon'?[.24,.44]:null)
exports.PROFILE=new Set(['silhouette','vase','wall_egypt','codex']) // these traditions show the head from the side
exports.HANDS=HANDS
const dark=h=>/^#/.test(h||'')&&lin(h)[1]<.045,lin=h=>[1,3,5].map(i=>(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)(parseInt(h.slice(i,i+2),16)/255)),hex=c=>'#'+c.map(v=>Math.round(255*clamp(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)).toString(16).padStart(2,'0')).join(''),paste=(skin,{col='#6a2c1c',share=.5,shine=.5})=>({...(skin?{col:hex(lin(skin).map((v,i)=>mix(v,lin(col)[i],share)))}:{}),shine,paste:+Math.min(1,Math.max(0,(t=>t*t*(3-2*t))(Math.min(1,Math.max(0,(shine-.3)/.25)))).toFixed(3))})
exports.sitter=({seed,rnd:R,year:y,age,sex,genes:g,outfit:d,medium,light,background,look:L={},outdoors=false,sun=0,pose:fixed,hands,cut,things,bones,coil=0,growth,eyelids,shapes,face,chest,attested,plucks,keeps,flat=false,seen=null,office=false,rank})=>{
 const fem=sex==='F',child=age<14,odds=R('odds'),look=likeness(g,{age,female:fem,child,year:y,rank,sun:sun?clamp(sun-(fem?.06:0)-(child?.08:0)+(R('sun')()-.5)*.20):0,weather:clamp((outdoors?.46:.20)-(fem?.12:0)+(odds()-.5)*.24)})
 // Recent sun on exposed skin is independent of ageing and
 // the inherited complexion. Leave an explicit skin choice alone.
 if(age>=18&&!L.skin&&!L.shapes?.['skin/colour'])look.skin.faceTan=round(clamp(.8*R('time in the sun')()**2+.15*look.skin.weather))
 if(age>=18&&y>=2008)look.body.weight=round(along([[0,0],[.25,.22],[.59,.45],[.93,.80],[1.2,1.1]],look.body.weight))
 /* Pose. How painters, draughtsmen and printers of the European studio placed their sitters says stand.cjs; the ancestor and court painters of Asia sat people almost square to the front; shadows and wall paintings show strict profile. */
 const p=R('pose'),side=p()<.62?1:-1,early=y<1865,apart=TURNED(medium,y),easel=posed(medium.id,{cut,hands,things}),given=typeof light==='string'?{id:light}:light||{},near=easel?null:(n=>n&&seen?.near?{...n,near:round(mix(...seen.near,R('how near for him')()))}:n)(placed({R,medium,side})),sits0=easel?stand({R,medium,year:y,age,fem,wear:d.wear,bare:chest==='bare'&&(fem?age>=21&&!!attested:age>=18),hidden:hidesFace({light:given}),cut,pose:fixed,hands,things,light:given,seen}):null,/* A ruler, a pope or a bishop on a wall or on gold is shown as in the studio: to the waist, his arms as they hold what he holds, the cloak cut long enough to hang out of the picture. */told=!easel&&!child&&office&&chest!=='bare'&&!seen?.sits&&(medium.id==='fresco'&&medium.style==='medieval'||medium.id==='tempera_gold'&&(medium.style||'italian')==='italian'&&y<1435)&&!hidesFace({light:given})?(q=>({pose:q.pose,gaze:q.gaze,hands:q.hands,frame:{...q.frame,head:round(clamp(q.frame.head*1.06,.27,.315)),top:round(clamp(q.frame.top,.10,.15))}}))(stand({R,medium:{id:'panel'},year:y,age,fem,wear:d.wear,cut:cut||'half',pose:fixed,hands,things:'none',light:given,seen})):null,sits=sits0||told,turned=seen?.flat&&!child&&!easel?mix(...seen.flat.map(v=>v*Math.PI/180),p()):apart?mix(...apart,p()):child?mix(.12,.40,p()):flat?mix(.0,.10,p()):early?mix(.32,.62,p()):y<1925?mix(.08,.44,p()):mix(.10,.54,p()),body=turned*mix(.55,1.15,p()),profile=exports.PROFILE.has(medium.id)
 const pose=sits?sits.pose:profile?{turn:1.15*side,yaw:.42*side,pitch:round((p()-.5)*.05),roll:0}:{turn:round(body*side),yaw:round((turned-body)*side),pitch:round((p()-.45)*.07),roll:round((p()-.5)*(flat?.02:y<1925?.05:.09))}
 /* What the clothes say of a boy's hair is its length. How it lay changed: from about 1760 boys of town and gentry wore it loose with a fringe, tied only with a uniform; from the 1790s it was cut short and left as it fell; from the 1840s it was wetted and parted, and still a third of them have curls or tufts on the brow (docs/compared/heads-2.md). */
 const boyish=h=>{if(!child||fem||!h||y<1760||y>1905)return h;const t=R('a boy\'s hair')(),s=h.style;if(y<1800&&(s==='tied'||s==='countryback'||s==='boybowl'&&t<.35))return t<.85?{...h,style:'boylong',length:s==='tied'?1.12:1}:h;if(y>=1796&&y<1846&&/^(boybowl|countryback|brutus)$/.test(s))return t<(s==='boybowl'?.6:.75)?{...h,style:'boytousled'}:h;if(y>=1846&&/^(boyside|countryback|back1870)$/.test(s))return t<.34?{...h,style:'boytousled'}:s==='boyside'?h:{...h,style:'boyside'};return h}
 // They look at the painter, nearly always. Eyes only turn so far before the iris slips into the corner: beyond that the look goes a little past the painter.
 const past=profile?1.4:apart?turned*.9:Math.max(0,turned-.40),aside=p()<.86||child?[0,0]:[(p()-.5)*.24,(p()-.5)*.08],gaze=sits?sits.gaze:[round(side*past+aside[0]),round(aside[1])],line=keeps&&keeps.line!==false&&look.hairline?{...look.hairline,...(fem?{}:{bald:0}),temples:Math.min(look.hairline.temples||0,.2),high:Math.min(look.hairline.high||0,.15)}:look.hairline,hair={...look.hair,...line,...boyish(d.hair)}
 /* Peoples whose men seldom go bald and who are grey late (`keeps_hair` of a culture). */if(keeps&&hair.grey){hair.grey=round(hair.grey*mix(keeps.grey??.5,1,clamp((age-(keeps.till??62))/26)));if(keeps.temples)hair.greyAt=round(keeps.temples*clamp((95-age)/20))}if(keeps?.black&&dark(hair.col))hair.col=typeof keeps.black==='string'?keeps.black:'#19130f';if(keeps?.hair){const all=[].concat(keeps.hair);hair.col=all[Math.floor(R('hair of the office')()*all.length)]}
 /* The set bob of the sixties was lower and closer to the head in East Asia, and from 1969 hair was worn long and straight with a full fringe, or short in layers. */if(typeof keeps?.black==='string'&&(hair.style==='h_teased_cap'||hair.style==='w-1950'&&age<34&&y>1968&&y<1974)){if(y<1969){hair.height_cm=round(hair.height_cm*.67);hair.length_cm=round(hair.length_cm*.8)}else{const long=R('hair of 1970')()<.68;for(const k of['height_cm','length_cm','fringe_cm','flip','tight'])delete hair[k];Object.assign(hair,long?{style:'w-long',length:1.7,part:0,fringe:true,wave:0,layers:.1,volume:.35,front:.5}:{style:'w-pixie',length:.7,sweep:.4,volume:.35})}}
 /* Twists and small plaits of today fall from a parting, and are seldom so short that they stand round the head like a fringe of cord. */if(hair.style==='h_braids_many'&&y>1985&&hair.fringe_cm){const r=R('twists of today');delete hair.fringe_cm;hair.part=r()<.6?'centre':r()<.5?'left':'right';hair.length_cm=round(Math.max(hair.length_cm||0,15+9*r()))}
 // Grey hair was dyed by many from the fifties on.
 if(fem&&y>1955&&age<68&&odds()<.55)hair.grey*=.25
 // Hair that the dress of the place colours (red ochre and fat): the grey is under it.
 if(d.hair?.col&&/^h_/.test(d.hair.style||'')&&hair.grey)hair.grey=round(hair.grey*.12);
 const ownHair=hair.own||{};delete hair.own;if(ownHair.high_max!=null)hair.high=Math.min(hair.high||0,ownHair.high_max);if(ownHair.temples_max!=null){hair.temples=Math.min(hair.temples||0,ownHair.temples_max);hair.bald=0}if(ownHair.coil!=null){coil=ownHair.coil;hair.curl=0}
 if(coil>0){hair.coil=round(coil);hair.curl=Math.max(hair.curl||0,coil*.6)}
 /* Schools with a habit of their own. The painters of mummy portraits turned most heads a little until about 250; in Italy sitters for tempera look to the side, and from about 1435 to 1485 women, and many men, were taken in strict profile (never where the light hides the face: a profile is a likeness). */
 const wall=medium.id==='fresco'&&medium.style==='roman',a0=medium.id==='encaustic'&&y<260?[.08,.36]:wall?[.05,.40]:null;if(!child&&a0){const t=R('pose of the school'),a=mix(...a0,t()),b=a*mix(.6,1.15,t());Object.assign(pose,{turn:round(b*side),yaw:round((a-b)*side)});gaze[0]=round(side*Math.max(0,a-.40)+aside[0])}
 /* Egg tempera (docs/craft/tempera_gold.md): in Italy and beyond the Alps every lay person painted on gold is seen strictly from the side; from about 1435 men begin to turn, women from about 1480. Never where the light hides the face: a profile is a likeness.
    Rus and Byzantium: turned by a quarter to a half, the look beyond the nose or at us, never square to the front, which is how holy figures stand.  Egypt and Ethiopia: a little turned, large eyes that look aside. */
 if(medium.id==='tempera_gold'&&!told/* a pope faces us: Urban V in Bologna, about 1375 */){const t=R('pose of the school'),k=medium.style||'italian',dark=hidesFace({light:given}),p0=y<1435?1:y<=1485?fem?.85:.5:fem?.06:.12,u=t(),lean=(t()-.5)*.05;
  if(k==='italian'&&u<p0&&!dark){Object.assign(pose,{turn:round(mix(.92,1.28,t())*side),pitch:round((t()-.5)*.10),roll:0});pose.yaw=round(1.565*side-pose.turn);gaze[0]=round(side*1.4);gaze[1]=round((t()-.4)*.05)}
  else{const T={italian:[.46,.76],rus:[.40,.70],byzantine:[.04,.34]/* officials and founders of Byzantium face us: the couples of the Lincoln College Typikon, Alexios Apokaukos (BnF grec 2144) */,coptic:fem||child?[.17,.52]:[.34,.60],ethiopian:hair.rays>0?[.08,.20]/* a ring of hair with pins round it is seen from the front, as at Narga Selassie */:[.30,.62]}[k]||[.4,.7],a=mix(...T,t())*(child&&k!=='italian'?.85:1),b=a*mix(.55,1.05,t()),us=t()<(k==='italian'?.6:k==='byzantine'?.75:.4);Object.assign(pose,{turn:round(b*side),yaw:round((a-b)*side),pitch:round(lean+(k==='italian'?0:.03)),roll:round((t()-.45)*(k==='italian'?.06:.10)*side)});gaze[0]=round(us?side*Math.max(0,a-.62)/* at us, as far as eyes go */:side*(a+mix(.06,.30,t())));gaze[1]=round((t()-.45)*.10)}}
 /* The caves of Ajanta: no sitter there faces the wall squarely. The head is bent on its neck and turned, and the look goes down and aside, to whoever stands beside; children less. */
 if(medium.id==='fresco'&&medium.style==='ajanta'){const t=R('pose at Ajanta'),k=child?.55:1,a=mix(.34,1.0,t()**1.4)*k,b=a*mix(.45,.8,t()),lean=(t()<.72?1:-1)*mix(.16,.42,t())*k;Object.assign(pose,{turn:round(b*side),yaw:round((a-b)*side),roll:round(lean*side),pitch:round(mix(.08,.26,t())*k)});gaze[0]=round(side*mix(.02,.24,t()));gaze[1]=round(-mix(.10,.30,t())*k)}
 /* Thick plaits that hang before the ears hide a face seen from the side: she turns to us. */
 if(medium.id==='fresco'&&medium.style==='aegean'){/* on the walls of Crete and Thera the head is seen from the side and the shoulders turn towards us */const all=pose.turn+pose.yaw;if(Math.abs(all)>1.1){const b=Math.sign(all)*mix(.45,.75,R('shoulders on the wall')());Object.assign(pose,{turn:round(b),yaw:round(all-b)})}}
 /* Who sat as the holder of an office wanted to be known: his likeness is not a side view, unless the tradition makes it one; where a rule says how he is shown (lib/seen.cjs), that holds. */if(office&&!seen?.turn&&sits&&!fixed){const all=Math.abs(pose.turn+pose.yaw),k=.66/all;if(all>1.1){Object.assign(pose,{turn:round(pose.turn*k),yaw:round(pose.yaw*k)});gaze[0]=round(gaze[0]*k)}}
 if(hair.style==='h_coated_plaits'){const all=Math.abs(pose.turn+pose.yaw),k=.65/all;if(k<1){Object.assign(pose,{turn:round(pose.turn*k),yaw:round(pose.yaw*k)});gaze[0]=round(gaze[0]*k)}}
 let beard=age<18?null:d.beard,stubble=fem||age<18?0:clamp((d.stubble??.35)*(growth==null?.55+1.0*(g.dark??.4):(.25+1.2*growth)*(.75+.35*(g.dark??.4)))),wear=d.wear;if(L.bald&&!fem)Object.assign(hair,{bald:3,temples:1})
 if(!fem&&age>=18&&L.stubble!=null)stubble=clamp(L.stubble)
 if(!fem&&age>=18){if(L.beard===0||L.beard===false)beard=L.stache?{style:'moustache'}:null;else if(L.beard)beard={style:L.beard>.6?'full':'trimmed',length:clamp(.5+L.beard,.6,1.4)};else if(L.stache&&!beard)beard={style:'moustache'}}if(beard&&!['moustache','pencil','toothbrush','moustache1975','handlebar','walrus','stubble'].includes(beard.style))stubble=0
 /* The beard under a bare chin and the long side whiskers were worn by some; most who grew that much let it close over the chin, and joined it to a moustache. */
 if(beard&&L.beard==null&&y>=1845&&y<1920&&/^(wreath|chinstrap|chops)$/.test(beard.style)){const g=R('over the chin')();if(g<.60)beard={...beard,style:g<.30?'full':g<.46?'trimmed':'burnsides'}}
 // Where little grows a full beard is not to be had: what there is stands on lip and chin, and shorter.
 if(beard&&growth!=null&&L.beard==null&&/^(full|trimmed|spade|patriarch|wreath|chinstrap|whiskers|chops|burnsides|short|b_full)$/.test(beard.style)){const g=R('growth')();if(growth<.15)beard=g<.5?{...beard,style:'moustache',length:.7}:null;else if(growth<.32)beard={...beard,style:g<.6?'goatee':'moustache',length:.75};else if(growth<.5)beard={...beard,length:(beard.length??1)*.8,thick:Math.min(beard.thick??.5,.35)}}
 /* A trimmed beard of today is as the man himself grows it: dense here, thin there, a few millimetres or a good centimetre. */if(beard?.style==='trimmed'&&y>1987){const{length,...b}=beard,g=R('his trim')();beard={...b,style:'short',mm:round(4+9*g*g*(length??1))}}
 if(L.glasses===true&&!wear.some(w=>w.id==='extra_glasses'))wear=[...wear,{id:'extra_glasses'}];if(L.glasses===false)wear=wear.filter(w=>w.id!=='extra_glasses')
 // Hair made to be hidden needs something over it.
 if(hair.style==='w-hidden'&&!wear.some(w=>w.id.startsWith('head_')))hair.style='w-cap'
 /* A paste of fat and ochre on the whole body: the skin takes its colour by the share that it covers, and shines. Brows stay as they grew. */
 const rubbed=d.ochre?paste(look.skin.col,d.ochre):{},grown0=d.hair?.col&&/^h_/.test(d.hair.style||'')&&look.hair.col?{col:look.hair.col}:{}
 const tidy=o=>JSON.parse(JSON.stringify(o,(k,v)=>typeof v==='number'?round(v):v)) // short numbers, no undefined: a drawing's name can be made from this text
 const formed=s=>{if(shapes)s=forms.add(s,shapes);s={...s,body:{...s.body,typical:1/* thrown by likeness.js, with the words that everybody has: engine/born.js */,shapes:hold(likeness.calm(s.body.shapes,s.age,s.female),{age:s.age,female:s.female,bones:s.body.bones,weight:s.body.weight,face})}};for(const p of L.presets||[])s=forms.preset(s,p);return L.shapes?forms.apply(s,L.shapes):s}
 /* Who smiled for a portrait. Hardly anybody while a plate took seconds and a sitting cost a day's wage; from the 1920s more every decade, women always more than men (37,921 American school portraits of 1905 to 2013: Ginosar and others, "A Century of Portraits", 2015); not in a passport. School portraits are asked for a smile, so the last decades stay below them here.
    Teeth are for a camera: whoever sits for a brush keeps his lips together. Each has a smile of his own, from hardly there to broad. */
 const pleased=s=>{
  if((L.presets||[]).some(p=>/^expression\//.test(p))||Object.keys({...L.shapes,...shapes}).some(k=>/^expression\//.test(k)))return s
  const formal=y<1900||medium?.id==='passport'||office
  const o=R('smile'),k=along([[1900,.02],[1920,.08],[1932,.30],[1950,.44],[1970,.47],[1990,.48],[2030,.46]],y)*(fem?1.06:.80)*(age<3?.7:1)
  const glad=!formal&&o()<k
  const teeth=glad&&o()<along([[1920,.08],[1950,.25],[1980,.45],[2030,.58]],y)*mix(1,.7,clamp((age-60)/25))
  const part=glad&&!teeth&&y>=1920&&R('lips just apart')()<.07
  const face=glad?smiles.sitting(o,R('smile strength'),teeth,mix(.72,1,clamp((age-5)/13)),part):smiles.calm(o,formal)
  // Scale the reach of a smile to a young mouth. A small
  // lift is enough to gather the lower lids over a full cheek.
  if(age<15&&glad){
   const small=clamp((15-age)/12)
   face.smile*=1-.48*small
   face.wide*=1-.40*small
   for(const k of ['open','lip-up','lip-down'])if(face[k])face[k]*=1-.36*small
   for(const side of ['l','r']){
    face['corner@'+side]*=1-.55*small
    face['lower-lid@'+side]*=1-.50*small
   }
  }
  // With the lips rolled in, a quiet closed smile shows more in
  // the cheeks and eyes. Keep the two corners moving independently.
  if(age>65&&glad&&!face.open){
   const t=clamp((age-65)/24),hold=t*t*(3-2*t)
   face.smile*=1-.42*hold
   face.wide*=1-.70*hold
   for(const side of ['l','r'])face['corner@'+side]*=1-.38*hold
  }
  return forms.apply(smiles.relax(s),Object.fromEntries(Object.entries(face).map(([k,v])=>['expression/'+k,v])))
 }
 const naked=chest==='bare'&&(fem?age>=21&&!!attested:age>=18),grown=t=>{const x=clamp((t-18)/18);return x*x*(3-2*x)}
 return pleased(formed(tidy({seed,year:y,age,female:+fem,body:{...look.body,...(bones?{bones}:{})},pose:{...pose,...fixed},...((h=>h&&h!=='none'?{hands:h}:{})(sits?sits.hands:hands)),...(sits?{frame:sits.frame,...(sits.with?{with:sits.with}:{})}:near?{frame:near}:{}),gaze,skin:{...look.skin,...rubbed,stubble,...(naked&&!fem&&growth!=null?{chestHair:plucks?0:clamp(1.25*R('chest hair')()-.30)*mix(.25,1,grown(age))*clamp(.12+1.1*growth)*clamp((growth-.05)/.35)/* where hardly a beard grows, hardly a hair grows here */}:{}),...(!fem&&age>=13&&growth!=null&&growth<.7?{bodyHair:(.30+.55*R('body hair')())*mix(.1,1,growth/.7)*clamp((age-13)/14)}:{})},eyes:{...look.eyes,...eyelids},brows:{...look.brows,...grown0,...(plucks?{plucked:plucks.brows}:{})},lipTone:look.lipTone,hair,beard:beard&&grown0.col&&!beard.col?{...beard,...grown0}/* who limes or ochres his hair leaves the beard as it grew */:beard,wear,...(naked?{bare:'chest',...(fem?{attested:attested+': '+wear.map(w=>w.id).join(' ')}:{})}:{}),
  ...(d.neckline?{neckline:d.neckline}:{}),...(d.ownShift?{shift:d.ownShift}:naked?{shift:'#6b4c34'}/* a hide or bark cloth about the hips, not a white towel */:(f=>f&&/^#/.test(f.cloth?.col||''))(wear.find(w=>w.id==='chest_dress'))?{shift:wear.find(w=>w.id==='chest_dress').cloth.col}/* what peeps out at the neck of a frock is a slip in its colour */:y>=1930?{shift:(k=>k&&!wear.some(w=>/^chest_(shirt|blouse)|^outer_.*shirt/.test(w.id))?k.cloth.col:'#f1efe8')(wear.find(w=>/^chest_(tshirt|dress|knit)$/.test(w.id)&&/^#/.test(w.cloth?.col||'')))/* no white cuff under a jumper or a dress */}:d.linen?{shift:d.linen}:{}),...(y>=1580&&y<1680&&wear.some(w=>/^neck_(ruff|falling_collar)$/.test(w.id))?{cuffs:'turned'}/* whoever has linen at the neck has it at the wrists */:{}),light:{side:odds()<.67?-1:1,...sits?.light,...given},...(background?{background}:sits?.background&&(!given.id||given.id==='window')?{background:sits.background}:{}),medium})))}
