/* From the two files of evidence (research/looks/pigment.json, form.json) to the looks of world/looks.json. Hand decisions are in LOOKS below; everything else is worked out.
   node tools/looks/build.cjs [-v] && node tools/looks/assemble.cjs. In between lies looks-part.json; memo.json remembers the slow part (faces fitted to the published means). Both are written next to this file and may be thrown away.
   LIMNER=folder uses the engine and the world folder of another copy. */
const fs=require('fs'),path=require('path'),D=__dirname,R=path.join(D,'../../research/looks'),P=JSON.parse(fs.readFileSync(R+'/pigment.json')),F=JSON.parse(fs.readFileSync(R+'/form.json')),X=require('./solve.cjs')
const LIDS=fs.readFileSync(path.join(process.env.LIMNER||path.join(D,'../..'),'engine/face.js'),'utf8').includes('eyes?.crease')/* can the engine draw a smooth lid? */
const by=L=>Object.fromEntries((Array.isArray(L)?L:Object.values(L)).map(r=>[r.id,r])),PR=by(P.regions),FR=by(F.regions),r2=v=>Math.round(v*100)/100,clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const along=(K,v)=>{let i=1;while(i<K.length-1&&K[i][0]<v)i++;const[a,b]=[K[i-1],K[i]];return a[1]+(b[1]-a[1])*(v-a[0])/(b[0]-a[0])}
/* L* of the inner arm -> L* of a painted face (one exposure for all, see likeness.js) -> the skin gene. The way from the arm to the face is in this step already: in the ISSA table the face is 3 to 4 L* darker than
   the inner arm of the same person (1,688 people of 8 groups), and the exposure was set on measured faces. Checked on the 2,102 measured faces turned into this gene: Thai .71 (the look says .69), Chinese .30 (.28),
   Pakistani 1.02 (.7 to 1.1), Iraqi .64 (.49), Japanese -.27 (.33 before, now .21). So nothing more is added for sun on the face; the wind and sun of work out of doors are painted by face.js (skin.weather).
   The spread: painted faces spread 1.2 times as wide in L* as the arms do (same table: 1.0 to 1.3). Where a people's faces were not measured the pale side gets 1.0, so that nobody is stretched towards Europe. */
const FACE=[[24,24],[30,29.5],[35,35.5],[40,42],[46,49.5],[54,61.5],[59,66.5],[65,70.5],[70,74.3],[76,79]],GENE=[[21,5],[29.5,4],[35,3.5],[41.3,3],[47,2.5],[53,2],[58.3,1.5],[63.5,1],[72.3,.1],[76.6,-.6],[81,-1.5]]
const skinOf=(L,sd,seen)=>{const f=along(FACE,L),g=along(GENE,f);return[r2(g),r2(clamp(g-along(GENE,f+(seen?1.2:1)*sd),.3,seen?.62:.7)),r2(clamp(along(GENE,f-1.2*sd)-g,.3,1.05))]}/* [middle, sd to the pale side, sd to the dark side] */
const probit=p=>{let a=-6,b=6;for(let i=0;i<60;i++){const m=(a+b)/2,c=.5*(1+Math.sign(m)*Math.sqrt(1-Math.exp(-2*m*m/Math.PI)));c<p?a=m:b=m}return(a+b)/2}
/* Hair. Nine in ten black or more: black is black, and the brown few are a kind of their own. */
const darksOf=h=>{const t=h.black+h.brown+h.fair,f=h.fair/t,b=h.black/t;return b<.9?null:[[r2(b),1,.07],[r2(1-b-(f>=.01?f:0)),.8,.05],...(f>=.01?[[r2(f),.35,.1]]:[])].filter(x=>x[0]>0)}
const darkOf=h=>{const t=h.black+h.brown+h.fair,f=h.fair/t,b=h.black/t;if(f<.02){const sd=.09;return[r2(clamp(.8+probit(b)*sd,.8,.96)),sd]}const zf=probit(f),zb=probit(1-b),sd=clamp(.47/(zb-zf),.1,.22);return[r2(clamp((.8-zb*sd+.33-zf*sd)/2,0,1)),r2(sd)]}
/* tea: the middle class of the count is light brown there, not green (all looks outside GREEN) */
const eyesOf=(e,m,tea)=>[[e.brown,m,m>1.7?.25:.3],[e.intermediate,tea?1.2:.5,tea?.2:.3],[e.blue,-.7,.35]].filter(x=>x[0]>=.005).map(x=>[r2(x[0]),x[1],x[2]])
const mixOf=(ids,get)=>{const L=ids.map(get),k=L.length;return typeof L[0]==='number'?L.reduce((a,b)=>a+b)/k:L[0].map((_,i)=>L.reduce((a,b)=>a+b[i],0)/k)}
/* id: name, [lat, lon], regions of the evidence, bones [a, s], brown of the iris, gold, and what differs: L skin, coil, beard, set (shifts set by eye), spread, cap */
const LOOKS={
 'ice-age-europe':['Europe of the Ice Age and the forest hunters',[49,8],['northern-europe'],[.08,0],1.6,0,{L:[51,6],dark:[.86,.12],eyes:[[.45,1.6,.3],[.25,.5,.3],[.3,-.7,.35]],red:0,coil:[.32,.2],spread:.09,sure:'thin',cite:['olalde2014','brace2019','ju2021'],only:true,note:'Ancient DNA: many hunters of western Europe lacked the main light-skin variants of today and some had blue eyes; how dark they were is a guess with a wide spread.'}],
 'first-farmers':['First farmers of Europe and the Aegean',[42,20],['italy-balkans-greece','levant'],[.08,0],1.5,-0.05,{L:[62,5.5],dark:[.76,.15],eyes:[[.85,1.5,.3],[.1,.5,.3],[.05,-.7,.35]],red:.01,sure:'thin',cite:['ju2021','mathieson2015'],note:'They came from Anatolia and brought the main light-skin variant with them (Ju and Mathieson 2021); the numbers are set between the Levant and the Mediterranean.'}],
 'scandinavia':['Scandinavia, the Low Countries and northern Germany',[57,11],['northern-europe'],[0,0],1.25,-0.15],
 'britain-ireland':['Britain and Ireland',[54,-4],['atlantic'],[0,0],1.25,-0.15],
 'western-europe':['France, the Alps and southern Germany',[47,5],['northern-europe','iberia','italy-balkans-greece'],[0,0],1.3,-0.1],
 'baltic-finland':['Finland and the Baltic coast',[60,25],['baltic-finland'],[0,.04],1.2,-0.15,{spread:.08}],
 'sapmi':['Sápmi',[68.5,22],['sami'],[0,.06],1.3,-0.1,{spread:.09}],
 'east-europe':['Central and eastern Europe',[51,22],['east-central-europe'],[.03,.03],1.3,-0.1,{spread:.07}],
 'iberia':['Iberia',[40,-4],['iberia'],[.04,0],1.4,0.05],
 'central-mediterranean':['Italy, the Balkans and Greece',[41,18],['italy-balkans-greece'],[.05,0],1.4,0.05],
 'caucasus':['The Caucasus',[42,44.5],['caucasus'],[.08,.03],1.45,-0.05],
 'anatolia':['Anatolia and Kurdistan',[39,35],['anatolia'],[.10,.03],1.5,-0.05],
 'levant':['The Levant and Mesopotamia',[33.5,39],['levant'],[.14,0],1.55,-0.1],
 'arabia':['Arabia',[22,46],['arabia'],[.20,0],1.65,.9,{L:[60,6.2],note:'Skin: one older Saudi sample (arm L* 58) and 107 people measured in Jeddah (face and arm about 5 L* lighter, issa2025); the mean lies between. Undertone: the Jeddah group, eased, because it was measured in one laboratory only.'}],
 'iran':['Iran',[33,53],['iran'],[.10,.03],1.55,0,{eyes:[[.92,1.55,.3],[.055,.5,.3],[.025,-.7,.35]]}],
 'egypt':['Egypt',[28,31],['egypt-nubia'],[.24,0],1.75,0.2,{L:[55.5,6.5],coil:[.46,.23],spread:.14,sure:'thin'}],
 'nubia':['Nubia and the middle Nile',[19,31],['egypt-nubia','horn'],[0.5,0],1.95,0.05,{L:[44.5,6],coil:[.76,.19],spread:.16,sure:'thin'}],
 'maghreb':['The Maghreb: Arab and Amazigh families',[34,0],['maghreb-amazigh'],[.18,0],1.6,0.1,{spread:.13}],
 'sahara':['Sahara and Sahel: Kel Tamasheq (Tuareg), Fulbe, Bidan and Haratin',[19,2],['sahara-sahel'],[0.48,0],1.95,0.05,{L:[46,7],coil:[.66,.23],noseW:1.3,together:{skin:.5,coil:.45,noseW:.25,bones:[.5]},spread:.18,sure:'thin'}],
 'west-africa':['West Africa, from the forest to the Niger',[9,0],['west-africa-coast'],[0.8,0],2.1,-0.05,{spread:.15}],
 'central-africa':['Central Africa',[-2,18],['central-africa'],[0.8,0],2.1,-0.05,{spread:.15}],
 'horn':['The Horn: Ethiopia, Eritrea, Somalia',[9,42],['horn'],[0.48,0],2,0,{spread:.15}],
 'upper-nile':['Upper Nile and Rift Valley',[4,33],['nile'],[0.74,0],2.15,-0.05,{spread:.14}],
 'east-africa':['East Africa: Swahili coast, lakes and highlands',[-3,36],['swahili-coast'],[0.76,0],2.1,-0.05,{spread:.16}],
 'southern-africa':['Southern Africa: Nguni, Sotho-Tswana, Shona',[-25,28],['southern-africa-nguni-sotho-shona'],[0.77,0.02],2.1,-0.05,{spread:.15}],
 'khoe-san':['San and Khoekhoe country',[-24,20],['khoe-san'],[0.62,0.13],2,0.15,{set:{bone:.4},spread:.13}],
 'madagascar':['Madagascar',[-19,47],['madagascar'],[0.44,0.28],2,0.2,{together:{skin:.5,coil:.5,noseW:.2,bones:[.5,-.5]},spread:.24}],
 'indus':['Pakistan and north-west India',[31,72],['pakistan-nw-india'],[.16,.08],1.65,0.3,{spread:.11}],
 'north-india':['The Ganges plain and central India',[25,79],['north-india'],[.24,.12],1.8,0.3,{spread:.13}],
 'bengal':['Bengal, Odisha and Assam',[24,89],['bengal'],[0.24,0.22],1.85,0.4,{spread:.13}],
 'south-india-lanka':['South India and Sri Lanka',[11,78],['south-india-sri-lanka'],[.28,.12],1.85,0.3,{spread:.13}],
 'himalaya':['The Himalaya and Tibet',[29,88],['nepal-tibet'],[0.1,0.5],1.95,0.25,{L:[57.8,5.4],spread:.15,note:'Skin: 1.5 L* below the inner arm of the samples, for the sun of the high plateau: Tibetan hands were 22 units of melanin darker than the underarm, Han hands 11 (yang2022). How much of that the face has is a judgement.'}],
 'central-asia':['Oases of Central Asia: Uzbek, Tajik, Turkmen, Uyghur',[40,65],['central-asia'],[0.08,0.28],1.65,0.1,{fold:.22,beard:.55,together:{fold:.3,noseL:-.2,bones:[0,.5]},spread:.18}],
 'steppe':['Mongolia and the Kazakh and Kyrgyz steppe',[47,90],['mongolia','central-asia'],[0.06,0.56],1.9,0.1,{fold:.55,beard:.32,coil:[.07,.11],spread:.16}],
 'siberia':['Siberia and the Amur',[62,125],['siberia'],[0.06,0.56],1.95,0.1,{spread:.14}],
 'north-china':['North China and the Yellow River',[36,113],['north-china'],[0.08,0.62],2.05,0.25,{spread:.13}],
 'south-china':['South China',[26,111],['south-china'],[0.14,0.58],2.05,0.3,{spread:.14}],
 'korea':['Korea',[37,127.5],['korea'],[0.1,0.62],2.05,0.25,{spread:.13}],
 'japan':['Japan',[35,136],['japan'],[0.08,0.6],2.05,0.85,{L:[66,4.2],spread:.14,note:'Skin: the two modern samples (yamaguchi2012, issa2025) agree; three older ones read 5 L* darker and are left out of the mean.'}],
 'ainu':['Ainu Mosir',[43.5,143],['ainu'],[0.12,0.3],1.9,0.4,{spread:.13}],
 'mainland-southeast-asia':['Mainland South-East Asia',[16,102],['mainland-southeast-asia'],[0.2,0.55],2.05,1.05,{spread:.15}],
 'khmer-highlands':['Khmer, Mon, Wa and the highlands between Laos and Vietnam',[13,105],['mainland-southeast-asia'],[0.24,0.5],2.05,.9,{L:[54,5],spread:.15,only:true,cite:['yang2016','yang2022','aas2024','edwards2016','fry2017','issa2025','walsh2013'],note:'Split from Mainland South-East Asia for the skin: two modern Cambodian samples have an inner arm of L* 54, five less than Thai and Vietnamese ones. The face is that of the neighbours.'}],
 'island-southeast-asia':['Island South-East Asia: Indonesia, Malaysia, the Philippines',[2,115],['island-southeast-asia','philippines'],[0.25,0.51],2.05,0.9,{L:[57.5,5.8],spread:.15}],
 'eastern-indonesia':['Flores, Timor and the Moluccas',[-8,125],['island-southeast-asia','new-guinea-melanesia'],[0.44,0.28],2.05,0.4,{L:[48,6.5],coil:[.55,.26],together:{skin:.5,coil:.5,noseW:.2,bones:[.5,-.5]},spread:.2,sure:'thin'}],
 'aeta':['Aeta, Agta and Ati country in the Philippines',[16,121.5],['philippines','new-guinea-melanesia'],[0.52,0.21],2.05,0.2,{L:[43,5.5],coil:[.92,.08],beard:.42,spread:.15,sure:'thin'}],
 'new-guinea':['New Guinea',[-6,145],['new-guinea-melanesia'],[0.64,0.04],2.05,0.05,{dark:[.98,.07],darks:[[.03,.25,.08],[.04,.62,.1],[.93,.98,.07]],L:[43.5,5.5],set:{deep:.6,brow:.3,bridge:.3},spread:.15,note:'Also for the Bismarck Archipelago. Golden hair comes from one recessive gene (kenny2012): it is there or it is not. Its share here is a judgement from norton2014.',cite:['norton2014']}],
 'island-melanesia':['Solomon Islands, Vanuatu, Fiji and Kanaky',[-14,167],['new-guinea-melanesia'],[0.64,0.07],2.05,0.05,{dark:[.98,.07],darks:[[.07,.22,.07],[.06,.62,.1],[.87,.98,.07]],L:[41,6],set:{deep:.4,brow:.2},spread:.16,note:'Golden hair comes from one recessive gene and does not darken with age: 5 to 10 in 100 people of the Solomon Islands have it (kenny2012).'}],
 'aboriginal-north':['Aboriginal Australia: north, centre and west',[-22,130],['aboriginal-australia'],[0.6,0],2.1,0,{dark:[.88,.13],darksChild:[[.25,.42,.1],[.75,.88,.1]],L:[36,5.2],coil:[.40,.21],set:{deep:.6,brow:.4,bridge:.4},spread:.13,note:'Golden and light brown hair of children, darkening with the years, is described for the central desert (abbie1953, not opened). The share is a judgement.'}],
 'aboriginal-southeast':['Aboriginal Australia: south-east and lutruwita (Tasmania)',[-38,146],['aboriginal-australia'],[0.55,0],2,0,{dark:[.88,.13],darksChild:[[.25,.42,.1],[.75,.88,.1]],L:[42.5,6],coil:[.50,.24],set:{deep:.6,brow:.4,bridge:.4},spread:.14,sure:'thin',note:'Fair hair of children: a judgement after the central desert.'}],
 'polynesia':['Polynesia and Aotearoa',[-18,-165],['polynesia-maori'],[0.34,0.28],1.95,0.4,{set:{jaw:.2},spread:.15}],
 'micronesia':['Micronesia',[8,155],['micronesia'],[0.32,0.36],2,0.5,{spread:.15}],
 'arctic':['Arctic: Inuit, Yup\'ik, Sugpiaq, Unangan',[67,-90],['inuit-yupik'],[0.08,0.52],1.95,0.1,{set:{bone:.3},spread:.13}],
 'northwest-coast':['Northwest Coast',[53,-130],['northwest-coast'],[0.1,0.46],1.95,0.1,{set:{bone:.3},spread:.14}],
 'plains-woodlands':['Plains, woodlands and forest north of the Rio Grande',[46,-95],['woodland-plains'],[0.12,0.4],1.95,0.1,{set:{bone:.4},spread:.14}],
 'southwest':['North American Southwest',[35.5,-109],['southwest'],[0.12,0.4],1.95,0.15,{set:{bone:.3},spread:.13}],
 'mesoamerica':['Mesoamerica: Maya, Nahua, Zapotec and others',[18,-94],['mesoamerica'],[0.14,0.38],2,0.2,{set:{bone:.2},spread:.14}],
 'andes':['The Andes: Quechua, Aymara, Mapuche',[-15,-71],['andes'],[0.14,0.36],2,0.2,{L:[52.5,5.2],set:{bone:.2},spread:.13,note:'Skin: 1 L* below the inner arm of the samples, for the sun of the highlands, a judgement.'}],
 'amazonia':['Amazonia and the Brazilian plateau',[-5,-62],['amazonia'],[0.25,0.38],2.05,0.25,{spread:.14}],
 'patagonia':['Patagonia and Tierra del Fuego',[-50,-70],['patagonia'],[0.14,0.36],1.95,0.1,{set:{bone:.2},spread:.13}],
 'latin-america':['Mexico to Chile: families of many origins',[10,-84],['mexico','andean-republics'],[0.1,0.22],1.75,0.15,{together:{skin:.5,dark:.3,coil:-.3,noseW:.2,bones:[0,.5]},spread:.2}],
 'brazil':['Brazil: families of many origins',[-15,-46],['brazil'],[.18,.03],1.75,0.1,{together:{skin:.5,dark:.3,coil:.4,noseW:.25,lip:.2,bones:[.5]},spread:.24}],
 'caribbean':['The Caribbean',[17,-70],['caribbean'],[0.6,0],1.95,0,{together:{skin:.55,dark:.25,coil:.45,noseW:.25,lip:.2,bones:[.5]},spread:.24}],
 'african-american':['African American families',[35,-83],['african-american'],[0.74,0],2,-0.05,{together:{skin:.5,dark:.25,coil:.35,noseW:.25,lip:.2,bones:[.5]},spread:.18}],
}
/* Upper lids: share of grown people with a crease, and with a fold over the inner corner (form.json, epicanthicFold). Crease counted [men, women]: 59 and 81 of 100 Chinese in Malaysia (lu2017, who also print 67 and 83 for Chinese women elsewhere),
   68 of 100 people in their twenties in Hokkaido (ishikawa1995), 24 of 100 Korean men and 46 women (Song 2007, printed in lu2017), all of 103 Malays (lu2017). The rest are judgements between these. */
const CREASE={'north-china':[.59,.81],'south-china':[.59,.81],japan:.68,korea:[.24,.46],'island-southeast-asia':1,aeta:1,'eastern-indonesia':1},GUESS={'central-asia':.85,steppe:.55,siberia:.6,himalaya:.75,ainu:.9,'mainland-southeast-asia':.88,'khmer-highlands':.92,micronesia:1,polynesia:1,arctic:.65,'northwest-coast':.8,'plains-woodlands':.9,southwest:.88,mesoamerica:.88,andes:.88,amazonia:.88,patagonia:.88,'latin-america':.93,'khoe-san':.85,madagascar:.95}
/* Which published measure stands behind a gene; where every region of a look lacks it, the value comes from neighbours. */
const BEHIND={noseW:'noseBreadth',noseL:'noseHeight',w:'faceBreadth',len:'faceHeight',lip:'lipHeight',eye:'eyeLength',tilt:'eyeInclination'}
const GREEN=new Set(['scandinavia','britain-ireland','western-europe','baltic-finland','sapmi','east-europe','iberia','central-mediterranean','caucasus','anatolia','levant','arabia','iran','egypt','maghreb','indus','central-asia','latin-america','brazil','caribbean','african-american'])/* here the middle class of the count means green and hazel; elsewhere light brown */
const SEEN=new Set(['scandinavia','britain-ireland','western-europe','north-china','south-china','levant','japan','mainland-southeast-asia','indus','arabia','african-american'])/* faces measured in issa2025: skin colour spread and undertone */
let memo={};try{memo=JSON.parse(fs.readFileSync(D+'/memo.json'))}catch{}
const W={good:0,fair:1,thin:2},UNREAD=new Set([P,F].flatMap(E=>Object.entries(E.sources).filter(([,s])=>s.used===false).map(([k])=>k))),cited=new Set(),out={}
for(const[id,[name,at,ids,[a,s],brown,gold,o={}]]of Object.entries(LOOKS)){
 const Z=k=>mixOf(ids,i=>FR[i].face[k].z[0]),soft=(v,k)=>v>k?k+.6*(v-k):v/* the few very large steps are believed a little less */,fr=ids.map(i=>FR[i]),pr=ids.map(i=>PR[i]),G=k=>mixOf(ids,i=>FR[i].genes[k]),T={noseB:o.noseW??soft(Z('noseBreadth'),2.2),noseH:G('noseL')[0],faceB:G('w')[0],faceH:G('len')[0],lipH:soft(Z('lipHeight'),1.8),eyeL:G('eye')[0],eyeA:G('tilt')[0]},bones=[a,s,r2(1-a-s)]
 /* eye length was measured for a few regions only: elsewhere half of it is believed */if(!fr.some(r=>(r.face.eyeLength.sources||[]).length))T.eyeL*=.5
 const more=s>.25?{w:1,noseW:1}:undefined/* broad faces and noses, measured many times: the heads fall short of them */,fixed=s>.4?{deep:-.3,hump:-.5}:s>.15?{deep:r2(-.9*s)}:{}/* set by eye. The root of the nose lies lower: measured on the heads, a hollow ridge takes it down, a narrow bridge does not, and lifting the eyes out raises it */
 const key=JSON.stringify([T,bones,o.cap??.7,more,fixed]),g={...(memo[key]??=X.shifts(T,bones,o.cap??.7,more,fixed))},borrowed=Object.keys(BEHIND).filter(k=>!fr.some(r=>r.face[BEHIND[k]].published.length||r.face[BEHIND[k]].basis==='reference'));if(borrowed.includes('lip'))g.lip=Math.max(g.lip,-.35)/* nobody measured it there: a thinning of the lips goes half way */
 const sd=k=>r2(Math.min(1.2,G(k)[1])),L=o.L||mixOf(ids,i=>PR[i].skin.L),hair=Object.fromEntries(['black','brown','fair','red'].map(k=>[k,mixOf(ids,i=>PR[i].hair[k])])),eyes=Object.fromEntries(['brown','intermediate','blue'].map(k=>[k,mixOf(ids,i=>PR[i].eyes[k])]))
 const darks=o.darks||(o.dark?null:darksOf(hair)),genes={dark:o.dark||(darks?[1,.07]:darkOf(hair)),...(darks?{darks}:{}),...(o.darksChild?{darksChild:o.darksChild}:{}),skin:skinOf(...L,SEEN.has(id)),red:o.red??r2(hair.red),eyes:o.eyes||eyesOf(eyes,brown,!GREEN.has(id)),gold:[gold,.95]};for(const k of['noseW','noseL','w','len','lip','eye'])genes[k]=[r2(g[k]),sd(k)];if(Math.abs(g.noseW)>.25)genes.nostril=[r2(g.noseW*.5),1];/* tilt works the other way round than its name (see "about"): + brings the inner corner up */genes.tilt=[r2(g.tilt),1]
 const share=o.fold??mixOf(ids,i=>FR[i].face.epicanthicFold.share);if(share>.12)genes.fold=[r2(1.5*share),1];for(const k in fixed)genes[k]=[fixed[k],1]
 const cm=(o.coil||mixOf(ids,i=>FR[i].hairForm.curl)),cu=clamp((.6*cm[0]-.12)/.18/1.55,-.9,.9);genes.curl=[r2(clamp(Math.log((1+cu)/(1-cu)),-1.5,1.5)),r2(clamp(cm[1]*4.2,.3,1))]
 for(const[k,v]of Object.entries(o.set||{}))genes[k]=[v,1]
 const src=o.only?o.cite.slice():[...new Set([...(o.cite||[]),...pr.flatMap(r=>[...r.skin.sources,...r.hair.sources,...r.eyes.sources]),...fr.flatMap(r=>[...(r.hairForm.sources||[]),...(r.beard.sources||[]),...r.face.sources]),'issa2025',...(CREASE[id]!=null?['lu2017',...(id==='japan'?['ishikawa1995']:[])]:[])])].filter(x=>!UNREAD.has(x)).sort();src.forEach(x=>cited.add(x))
 const lids=CREASE[id]??GUESS[id],inner=r2(o.fold??mixOf(ids,i=>FR[i].face.epicanthicFold.share)),W3=L=>['good','fair','thin'][Math.max(...L.map(x=>W[x]))],sureOf={skin:W3(pr.map(r=>r.skin.sure)),hair:W3([...pr.map(r=>r.hair.sure),...fr.map(r=>r.hairForm.sure)]),eyes:W3(pr.map(r=>r.eyes.sure)),face:W3(fr.flatMap(r=>Object.values(BEHIND).map(m=>r.face[m].sure)))}
 const note=[o.note,!LIDS&&lids!=null&&(lids[0]??lids)<.8?'The eyes are not right yet: the engine gives everybody a crease in the upper lid and has no inner fold; eyelids says what is wanted.':''].filter(Boolean).join(' ')
 out[id]={name,at,genes,bones,spread:o.spread??.06,coil:(o.coil||mixOf(ids,i=>FR[i].hairForm.curl)).map(r2),beard:r2(o.beard??mixOf(ids,i=>FR[i].beard.density[0])),...(lids!=null?{eyelids:{crease:lids,inner,...(CREASE[id]!=null?{}:{borrowed:true})}}:{}),...(o.together?{together:o.together}:{}),sure:o.sure==='thin'?'thin':W3(Object.values(sureOf)),sureOf,...(borrowed.length?{borrowed}:{}),basis:ids,...(note?{note}:{}),sources:src}
 if(process.argv.includes('-v')){const now=X.z({...fixed,...g,nostril:g.noseW*.5},bones);console.log(id.padEnd(24),'skin',genes.skin.join('/'),'dark',genes.dark.join('/'),'eyes',JSON.stringify(genes.eyes),'| left over',Object.keys(T).map(k=>k+' '+(T[k]-now[k]).toFixed(1)).join(' '),'| g',JSON.stringify(g,(k,v)=>typeof v==='number'?r2(v):v))}
}
fs.writeFileSync(D+'/memo.json',JSON.stringify(memo))
fs.writeFileSync(D+'/looks-part.json',JSON.stringify(out,null,1));fs.writeFileSync(D+'/cited.json',JSON.stringify([...cited]));console.log(Object.keys(out).length,'looks',cited.size,'sources')
