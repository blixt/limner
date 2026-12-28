/* Peoples by the names people use for them (world/names.json, lib/places.cjs). Nothing is drawn here. */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path')
const L=require('../lib/index.cjs'),P=require('../lib/places.cjs'),W=require('../lib/world.cjs'),J=require('../world/names.json'),C=W.cultures(),by=new Map(C.map(c=>[c.id,c]))
const plan=q=>L.plan({seed:'n',...q}).about,to=q=>plan(q).cultureId,span=c=>[Math.min(...c.periods.map(p=>p.from)),Math.max(...c.periods.map(p=>p.to))],bare=s=>s.replace(/[ıŋłø]/g,c=>({ı:'i',ŋ:'n',ł:'l',ø:'o'})[c]).normalize('NFD').replace(/[\u0300-\u036f]/g,'')
/* Lands that may still come (huns, saka ...) stand beside those that are here now. name | year, or nothing where the time follows from the name | the cultures it may lead to */
const LIST=`Vikings||norse
Viking|900|norse
Viking Age||norse
Norsemen|950|norse
Varangians||norse
Huns||steppe-west huns
Hun||steppe-west huns
Vandals||germanic vandals
Vandals|480|maghreb-ancient vandals
Goths||germanic
Visigoths||goths-lombards
Franks|600|franks
Anglo-Saxons|700|anglo-saxons
Barbarians||germanic celts scythian thracians steppe-west
Pict||scotland-medieval celts
Picts|600|scotland-medieval
Gauls||celts
Celts|-200|celts
Ancient Britons||celts
Dacians||thracians
Getae||thracians
Sarmatians||scythian sarmatian
Alans||steppe-west scythian
Alans|100|scythian
Scythians||scythian
Saka||scythian saka
Amazons||scythian
Spartans||greek
Athenians||greek
Hoplite||greek
Trojans||anatolia-ancient
Carthaginians||maghreb-ancient
Phoenicians||levant-ancient
Philistines||levant-ancient philistines
Hittites||anatolia-ancient
Sumerians||mesopotamia-south
Babylonians||mesopotamia-south
Minoans||minoan
Mycenaeans||mycenaean
Etruscans||etruscan
Romans||rome
Ancient Rome||rome
Legionary||rome
Gladiator||rome
Pharaoh's Egypt||egypt-ancient
Ancient Egyptians||egypt-ancient
Cleopatra's Egypt||egypt-greco-roman
Kushites||nubia
Numidians||maghreb-ancient
Persians|1650|iran
Persians|-450|persia-ancient
Parthians||persia-ancient
Medes||persia-ancient
Moors|1100|al-andalus
Moors|1900|bidan
Moors, 12th century||al-andalus
Saracens||syria iraq egypt palestine
Crusaders||france-medieval england-medieval germany-medieval italy-medieval low-countries-medieval
Knights||france-medieval england-medieval germany-medieval
Knights Templar||france-medieval england-medieval germany-medieval italy-medieval low-countries-medieval
Conquistadors||castile
Pirates||england
Cowboys||usa
Cossacks|1880|cossack
Zaporozhian Cossacks|1650|ukraine
Mongols|1250|mongol
Mongol|1900|mongol
Khazars||steppe-west
Tartars|1850|tatar
Gypsies|1900|roma-east roma-west
Romani|1900|roma-east roma-west
Eskimo|1900|inuit kalaallit yupik-unangan
Inuit|1900|inuit
Aleuts|1850|yupik-unangan
Lapps|1850|sapmi
Lapp|1200|sapmi-medieval
Sami|1850|sapmi
Bushmen|1900|khoisan
San|1900|khoisan
Hottentots|1800|khoisan
Zulus|1850|zulu
a Zulu warrior|1880|zulu
Ashanti|1900|akan
Masai|1900|maasai
Berbers|1900|amazigh-morocco kabyle-chaoui
Tuaregs|1900|tuareg
Abyssinians|1880|habesha
Hopi|1900|pueblo
the Hopis|1900|pueblo
Navajo|1900|dine
Apaches|1880|apache
Sioux|1870|plains
Blackfeet|1880|plains
Cheyennes|1870|plains
Iroquois|1750|haudenosaunee
Mohawk|1750|haudenosaunee
Cherokees|1830|southeast
Seminole|1850|seminole
Mohicans|1700|eastern-algonquian
Red Indians|1870|plains plateau pueblo dine apache southeast anishinaabe haudenosaunee eastern-algonquian northwest-coast california great-basin colorado-river subarctic seminole
Aztec||nahua-central-mexico
Aztecs|1500|nahua-central-mexico
Mexica||nahua-central-mexico
Toltecs||nahua-central-mexico
Olmecs||nahua-central-mexico
Mayans|700|maya
Incas||andes-highland
Mapuche|1880|mapuche
Fuegians|1880|patagonia selknam yahgan-kawesqar
Hawaiians|1850|hawaii
Samoans|1880|samoa
Tongans|1880|tonga
Maoris|1850|maori
Tahitians|1800|tahiti-marquesas
Easter Islanders|1880|rapa-nui
Papuans|1930|papua-new-guinea
Aboriginal Australians|1880|aboriginal-australia aboriginal-southeast
Aborigines|1880|aboriginal-australia aboriginal-southeast
Tasmanian Aborigines|1830|aboriginal-southeast palawa
Torres Strait Islanders|1900|torres-strait
Samurai||japan
Samurai|1700|japan
Ninja||japan
Ainu|1880|ainu
Terracotta Army||china-north
Gurkhas|1900|nepal-hills
Pathans|1880|pashtun
Sikhs|1850|punjab
Rajputs|1750|rajasthan
Veddas|1880|sinhala vedda
Igorots|1900|cordillera
Dyaks|1880|dayak
Hmong|1950|viet-highlands-north
Padaung|1930|karen
cavemen||ice-age-europe
Stone Age||first-farmers old-europe
Frenchwoman|1780|france
Dutchmen|1650|holland`.split('\n').map(l=>{const[name,year,ids]=l.split('|');return{name,year:year?+year:undefined,ids:ids.split(' ')}})
test(`${LIST.length} names lead where they should, as a people and as a place`,()=>{for(const{name,year,ids}of LIST)for(const k of['people','place']){const a=plan({[k]:name,year});assert.ok(ids.includes(a.cultureId),`${k} ${name} ${year??''}: ${a.cultureId}`);assert.ok(Number.isFinite(a.year));if(year!=null)assert.equal(a.year,year,name)}})
test('capitals, accents, "the" and the plural do not matter',()=>{for(const{name,year,ids}of LIST)for(const n of new Set([name.toLowerCase(),name.toUpperCase(),bare(name),'the '+name.replace(/^the /,''),` ${name} `]))for(const k of['people','place']){const id=to({[k]:n,year});assert.ok(ids.includes(id),`${k} "${n}": ${id}`)}
 for(const[a,b]of[['Māori','Maori'],['Sámi','Samis'],['Diné','Dine'],['Wixárika','Wixarika'],['Purépecha','Purepechas'],['Gypsy','Gypsies'],['Norseman','Norsemen'],['Apache','Apaches'],['Kwakwaka\'wakw','Kwakwakawakw'],['!Kung','Kung'],['Hopi','Hopis'],['Swiss','swiss']])assert.equal(P.who(a,C)?.name,P.who(b,C)?.name,a+' / '+b)})
test('a name says who sits there, where the request leaves it open',()=>{const q=o=>P.asked({...o},C);assert.equal(q({place:'a Viking woman'}).sex,'F');assert.equal(q({place:'a Viking woman',sex:'M'}).sex,'M');assert.equal(q({people:'Frenchwoman',year:1800}).sex,'F');assert.equal(q({people:'Samurai'}).work,'soldier');assert.equal(q({people:'Samurai'}).sex,'M');assert.equal(q({people:'Samurai',sex:'F'}).sex,'F');assert.equal(q({people:'Legionary',work:'craft'}).work,'craft');{const w=q({place:'a Zulu warrior',year:1880});assert.deepEqual([w.work,w.sex],['soldier','M']);assert.ok(w.age>=18&&w.age<50)}assert.equal(q({people:'a Scythian woman warrior'}).sex,'F');assert.equal(q({people:'Vikings'}).sex,undefined);assert.ok(q({place:'Viking boy'}).age<14)
 for(const y of[1300,1700])assert.match(plan({people:'Samurai',year:y}).outfit,/^japan\/jp_(samurai|edo_sam|w_oyoroi|w_oyoroi_cap|w_domaru|w_tosei)$/);assert.equal(plan({people:'Cowboys',sex:'M'}).outfit,'usa/us_m_cowboy');assert.match(plan({people:'Cowboys',sex:'M',year:1920}).outfit,/^usa\/us_m_(cowboy|western)$/)})
test('the time of a people: the middle where no year is given, the nearest date where it does not fit',()=>{const a=plan({people:'Vikings'});assert.ok(a.year>793&&a.year<1066);assert.match(a.notes[0],/No year was given, so this is 930/);const b=plan({place:'Vikings',year:1926});assert.equal(b.year,1066);assert.equal(b.cultureId,'norse');assert.match(b.notes[0],/793 to 1066, not in 1926/);assert.equal(plan({place:'Viking, 900'}).year,900);assert.equal(plan({place:'Celts, 300 BC'}).year,-300);assert.equal(plan({place:'Kyoto, 1780'}).year,1780);assert.equal(plan({people:'Apache',place:'Arizona, 1880'}).year,1880)
 assert.throws(()=>L.plan({people:'Mongols'}),e=>e.code==='NO_YEAR'&&/1100 to today/.test(e.message));assert.throws(()=>L.plan({place:'Kyoto'}),e=>e.code==='NO_YEAR')
 for(const e of P.peoples(C))if(e.past)assert.ok(e.year>=e.from&&e.year<=e.to&&e.cultures.some(t=>e.year>=t.from&&e.year<=t.to),e.name+' '+e.year)})
test('people and place together',()=>{assert.ok(plan({people:'Vandals',place:'Carthage'}).year>430);for(const[q,id]of[[{people:'Romans',place:'Britain'},'roman-northwest'],[{place:'Roman Britain'},'roman-northwest'],[{place:'Viking age Denmark'},'norse'],[{people:'Knights',place:'France'},'france-medieval'],[{people:'Celts',place:'Wales',year:1900},'wales'],[{place:'Vikings, Dublin'},'norse'],[{people:'Berbers',place:'Algeria',year:1900},'kabyle-chaoui'],[{place:'Roma',year:1900},'italy'],[{people:'Kom',place:'Cameroon',year:1900},'grassfields']])assert.equal(to(q),id,JSON.stringify(q))
 assert.equal(plan({place:'Vikings, Dublin'}).place,'Vikings, Dublin');assert.ok(plan({people:'Knights',place:'Japan',year:1300}).notes.some(n=>/what they wore elsewhere/.test(n)));assert.ok(plan({people:'Vikings',place:'Atlantis'}).notes.some(n=>/not a place this library knows/.test(n)));assert.equal(to({people:'Vikings',place:'Paris',year:900}),'norse')})
test('old and hurtful words: understood, said so, and the people get their own name',()=>{for(const[old,own,year]of[['Lapps','Sámi',1850],['Eskimo','Inuit',1900],['Gypsies','Roma',1900]]){const a=plan({people:old,year});assert.ok(a.place.startsWith(own),a.place);assert.ok(a.notes.some(n=>n.includes('“')),old)}for(const w of['Red Indians','Bushmen','Hottentots','Aborigines','Moors','Saracens','Barbarians','Tartars'])assert.ok(plan({people:w,year:P.who(w,C).past?undefined:1880}).notes.some(n=>n.includes('“')),w)
 for(const w of['Savages','Primitives','Natives','Half-breeds','Heathens'])assert.throws(()=>L.plan({people:w,year:1900}),e=>e.code==='UNKNOWN_PLACE',w)})
test('who wants to be left alone is left alone; what is not written yet is said',()=>{for(const w of['Sentinelese','Jarawa','Shompen','Mashco Piro','uncontacted tribes'])for(const k of['people','place'])assert.throws(()=>L.plan({[k]:w,year:1950}),e=>e.code==='LEFT_ALONE'&&/left alone|no contact|without contact|forbidden/.test(e.message),w)
 for(const e of P.peoples(C))if(!e.land&&!e.alone&&!e.cultures.length)assert.throws(()=>L.plan({people:e.name,year:1900}),x=>x.code==='UNKNOWN_PLACE'&&x.message.includes(e.name),e.name)
 const v=P.peoples(C).find(e=>e.beside&&!e.past);assert.ok(plan({people:v.name,year:1900}).notes.some(n=>n.includes('themselves; dressed after')),v.name)})
/* Soldiers' outfits that are being written while this is. */
const COMING=new Set('ea_ro_m_legmail ea_ro_m_legseg ea_ro_m_lateinf ea_ro_m_latecap ea_ro_m_centurion ea_gr_m_bell ea_gr_m_lino ea_gr_m_pilos ea_gr_m_muscle mn_tk_m_janissary mn_eg_m_mamluk de_m_landsk de_m_double en_m_redcoat es_m_conquest es_m_corslet fr_m_poilu fr_m_adrian eua_scy_f_bow eua_sar_f_bow'.split(' '))
test('the list holds together: cultures and peoples exist, no name twice',()=>{const seen=new Map(),key=s=>P.plain(s.replace(/[ǀǁǂǃ!~]/g,''));for(const x of J.names){assert.ok(!!x.n!==!!x.each,JSON.stringify(x).slice(0,80));for(const t of[...(x.to||[]),...(x.beside||[])]){const m=/^\??([\w-]+)(?:@-?\d*\.\.-?\d*)?(?:\*[\d.]+)?(?:\/(.+))?$/.exec(t);assert.ok(m&&by.has(m[1]),t);const c=by.get(m[1]);if(m[2])assert.ok([...(c.peoples||[]),...c.outfits.map(o=>o.people)].includes(m[2]),t)}for(const id of x.wear||[])assert.ok(COMING.has(id)||C.some(c=>[...c.outfits,...c.honours].some(o=>o.id===id)),id)
  for(const g of x.each||[x.n.join('|')])for(const n of g.split('|')){const k=key(n);assert.ok(k,n);assert.ok(!seen.has(k)||seen.get(k)===g,`${n} is there twice: ${seen.get(k)}, ${g}`);seen.set(k,g)}}for(const[l]of J.lands)for(const n of l.split('|'))assert.ok(!seen.has(key(n)),n)})
test('every name of the list reaches its people',()=>{for(const e of P.peoples(C)){if(e.land||e.alone||!e.cultures.length)continue;const ids=new Set(e.cultures.map(c=>c.id)),y=e.past?undefined:Math.max(e.from,Math.min(e.to,1700));for(const n of e.names){const q=P.asked({people:n,year:y},C);const h=P.find(q,C).hits;assert.ok(q.called?h.every(h=>ids.has(h.culture.id)):h.some(x=>x.w>=h[0].w&&ids.has(x.culture.id)),n)}}})
test('every culture is reached by the name of a people',()=>{const L=new Set(P.peoples(C).flatMap(e=>e.cultures.map(c=>c.id)));assert.deepEqual(C.filter(c=>!L.has(c.id)).map(c=>c.id),[])})
/* At one time in two lands far apart: said in the notes, or one of these, who really were. */
const WIDE=new Set(['Ilkhanids','Turkmens','Mizrahi Jews','Qing dynasty','Pilgrims','Avar','Syrian Christians'])
test('no name leads to two lands far apart by chance',()=>{for(const e of P.peoples(C)){const T=e.cultures.filter(t=>!t.there);for(const a of T)for(const b of T)if(a.id<b.id&&a.from<=b.to&&b.from<=a.to)assert.ok(e.say||WIDE.has(e.name)||P.apart(by.get(a.id),by.get(b.id))<1500,`${e.name}: ${a.id}, ${b.id}`)}})
/* These led to another people's land by chance before there was a list: Moor to Sri Lanka, Bodø to Assam. And Santiago, once it is there, is the one in Chile, not the island of Cape Verde. */
const MOVED=new Set(['moor','kati','balti','bodo','miri','hamar','tucano','santiago'])
test('what the cultures themselves call their places and peoples still leads where it did',()=>{const{asked,folk}=P,want=[];for(const c of C){const[a,b]=span(c),y=Math.round((a+b)/2);for(const p of[c.name,...c.places])want.push({place:p,year:y});for(const p of c.peoples||[])want.push({people:p,year:y},{place:p,year:y})}
 const run=()=>want.map(q=>{const r={...q,seed:'o'};P.asked(r,C);let h;try{h=P.find(r,C).hits}catch{h=[]}const alive=h.filter(x=>{const[a,b]=span(x.culture);return q.year>=a&&q.year<=b}),m=Math.max(0,...alive.map(x=>x.w));return alive.filter(x=>x.w>=m-1e-9).map(x=>x.culture.id).sort()}),now=run();P.asked=q=>q;let old;try{old=run()}finally{P.asked=asked}
 const odd=want.map((q,i)=>[q.place||q.people,q.year,old[i],now[i]]).filter(([n,,a,b])=>!(b.every(id=>a.includes(id))&&!b.length===!a.length)&&!MOVED.has(P.plain(n)));assert.deepEqual(odd,[])})
test('the field in the editor and the words in a list',()=>{const like=(t,y)=>P.like(t,y,C).sort((a,b)=>b.score-a.score).map(x=>x.name);assert.equal(like('vik',1926)[0],'Vikings');assert.equal(like('hun',1926)[0],'Huns');assert.equal(like('hopis',1900)[0],'Hopi');assert.ok(like('lapp',1900).includes('Sámi')&&!like('lapp',1900).includes('Lapps'));const v=P.like('viking',1926,C).find(x=>x.name==='Vikings');assert.deepEqual([v.from,v.to,v.past],[793,1066,true]);assert.match(v.note,/793 to 1066/)
 const h=t=>P.heard(t,C);assert.deepEqual([h('Viking, 900').text,h('Viking, 900').year],['Viking',900]);assert.deepEqual([h('Vikings').from,h('Vikings').to],[793,1066]);assert.deepEqual(h('Kyoto, 1780'),{text:'Kyoto',year:1780});assert.deepEqual(h('Omaha'),{text:'Omaha',year:null});assert.equal(h('Samurai').sex,'M');assert.equal(h('a Viking woman').sex,'F');assert.equal(h('Hopi').sex,undefined)})
test('limner who',()=>{const run=(...a)=>require('node:child_process').spawnSync(process.execPath,[path.join(__dirname,'../bin/limner.cjs'),...a],{encoding:'utf8'});assert.match(run('who','Vikings').stdout,/793 to 1066[\s\S]*norse/);assert.match(run('who').stdout,/Hopi/);assert.equal(run('who','nobody at all').status,1);assert.match(run('plan','--people','Vikings').stdout,/930/)})
test('the last peoples answer for themselves, and an archaeological people without the word culture',()=>{const who=n=>P.who(n,C),ids=n=>who(n)?.cultures.map(c=>c.id)
 for(const[n,id]of Object.entries({Konso:'konso',Tsamai:'arbore-tsamai',Mlabri:'mlabri',Kubu:'orang-rimba',Hanunoo:'mangyan',Tagbanwa:'palawan-tagbanwa',Kogi:'sierra-nevada',Tairona:'tairona',Pemon:'guiana-highland','Wai-Wai':'waiwai',Warao:'guiana-coast',Wayana:'wayana-aparai',Piaroa:'panare-piaroa',Guahibo:'hiwi',Matis:'javari',Cashinahua:'huni-kuin',Bora:'witoto-bora',Yagua:'yagua',Cocama:'cocama',Secoya:'cofan-siekopai',Chimane:'tsimane',Pacahuara:'chacobo','Tapirapé':'karaja-tapirape',Munduruku:'munduruku',Paiter:'surui-paiter','Enawene Nawe':'enawene','Araweté':'arawete-asurini','Krahô':'timbira',Xokleng:'kaingang-xokleng',Krenak:'botocudo-pataxo',Terena:'terena','Pirahã':'piraha-mura',Chamacoco:'ishir','Abipón':'abipon-mocovi','Querandí':'charrua-querandi',Ekari:'mee',Eipo:'mek','Maká':'gran-chaco',Bodi:'mursi-suri',Mbenga:'baka-aka',Aucas:'waorani',Yamnaya:'yamnaya','Corded Ware':'corded-ware','Natufian culture':'natufian','Jōmon':'jomon','Hallstatt culture':'celts',Funnelbeaker:'nordic-bronze',Trypillia:'old-europe','Cliff Dwellers':'pueblo',Kurgan:'yamnaya'}))assert.ok(ids(n)?.includes(id),n+': '+ids(n))
 // who of whom nothing solid is known keeps the honest answer
 for(const n of['Nukak','Guajá']){assert.deepEqual(ids(n),[]);assert.ok(who(n).say)}
 assert.equal(who('Negritos').cultures.filter(c=>!c.there).map(c=>c.id).join(),'aeta')})
test('any town: with and without its accents, the large one first, and the country in plain words tells namesakes apart',()=>{const at=(place,year=1900)=>{const a=plan({place,year});return`${a.where} ${a.cultureId}`};for(const[t,where,c]of[['Purmerend','Purmerend',/holland|dutch|netherl/],['Ängelholm','Ängelholm',/swed|scan|dan/],['angelholm','Ängelholm',/swed|scan|dan/],['Ouagadougou','Ouagadougou',/mossi|volta/],['Austin','Austin',/./],['Bath, United Kingdom','Bath',/engl/],['Kyoto farmer','Kyoto',/japan/],['a girl from Oslo','Oslo',/norw/]]){const s=at(t);assert.ok(s.startsWith(where+' '),`${t}: ${s}`);assert.match(s.slice(where.length+1),c,`${t}: ${s}`)}
 assert.notEqual(plan({place:'Paris, United States',year:1900}).cultureId,plan({place:'Paris',year:1900}).cultureId);assert.match(to({place:'Santiago',year:1900}),/chile/);assert.match(to({place:'Santiago, Cape Verde',year:1900}),/cape-verde/);assert.equal(plan({place:'a girl from Oslo',year:1900}).sex,'F');assert.ok(plan({place:'a girl from Oslo',year:1900}).age<14)
 // Peoples and the library's own places go before a town of the same name.
 for(const[n,c]of[['Mandan',/./],['Vikings',/norse/],['Kyoto',/japan/],['Timbuktu',/./]])assert.match(to({place:n,...(n==='Vikings'?{}:{year:1700})}),c);
 // Every country a town can be in has a name, and that name leads back to it.
 const codes=new Set(Object.keys(require('../world/cities.json').towns));assert.ok(codes.size>200);for(const c of codes){const n=P.countryName(c);assert.ok(n&&!/^[A-Z]{2}$/.test(n),c);assert.equal(P.countryOf(n),c,n)}
 assert.ok(require('node:fs').statSync(path.join(__dirname,'../world/cities.json')).size<640e3)})
test('a name on no list: near ones, one short line, and never the voice of a machine',()=>{assert.deepEqual(W.heard('Purmerendt').near.slice(0,1),['Purmerend']);assert.ok(W.heard('Ouagadougo').near.includes('Ouagadougou'));assert.throws(()=>plan({place:'Qwertzuiop',year:1900}),e=>/^Qwertzuiop is on no map here\. Try a country\.$/.test(e.message)&&e.code==='UNKNOWN_PLACE');assert.equal(W.heard('Kyoto').lost,undefined);assert.equal(W.heard('Kyoto 1780').year,1780)})
test('what the picture rests on is said once, without percentages',()=>{for(const[place,year]of[['Kyoto',1780],['Leiden',1650],['Lagos',1965],['Berlin',2020],['Ulundi',1850],['Istanbul',1720],['Cusco',1510]])for(const seed of['a','b','c']){const a=plan({place,year,seed}),all=[a.text,...a.notes];assert.equal(new Set(all).size,all.length);assert.ok(!all.some(t=>/\d ?%|of a hundred/.test(t)),all.find(t=>/%/.test(t)))}})
test('every small town has its place: four letters each, and the far east of the world too',()=>{const J=require('../world/cities.json').towns;for(const c in J)assert.equal(J[c][1].length,4*J[c][0].split('|').length,c);const at=place=>P.spot({place},C);for(const[n,lat,lon]of[['Mangere, New Zealand',-36.97,174.8],['Tavua, Fiji',-17.44,177.86],['Purmerend',52.5,4.96],['Kampung Bertam Ulu, Malaysia',2.25,102.2]]){const p=at(n);assert.ok(P.km(...p,lat,lon)<8,`${n}: ${p}`)}
 for(let i=0;i<20;i++)assert.equal(to({place:'Manukau City',year:1500,seed:i}),'maori')})
test('a town of newcomers before they came: whoever lived at that spot',()=>{for(const y of[1300,1500,1700,1780])for(const[id,L]of Object.entries({maori:['Auckland','Wellington','Christchurch','Dunedin','Wellington, New Zealand'],'aboriginal-southeast':['Sydney','Melbourne','Sydney, Australia'],palawa:['Hobart'],'aboriginal-australia':['Perth, Australia']}))for(const place of L)assert.equal(to({place,year:y}),id,`${place} ${y}`)
 assert.equal(to({place:'Auckland',year:1000}),'maori');assert.ok(plan({place:'Auckland',year:1000}).notes.some(n=>/newcomers had not come yet[\s\S]*nearest date with evidence/.test(n)));assert.equal(to({lat:-41.29,lon:174.78,year:1500}),'maori','Wellington, as a point on the map');assert.equal(to({place:'Boston',year:1500}),'eastern-algonquian');assert.equal(to({place:'Boston',year:1780}),'usa');assert.equal(to({place:'Sydney',year:1900}),'australia-nz')})
test('a town and its country without a comma are the same as with one',()=>{for(const[a,b,years]of[['Boston','USA',[1500,1750]],['Sydney','Australia',[1830]],['Montreal','Canada',[1780]],['Durban','South Africa',[1900]],['Honolulu','USA',[1850]],['Quebec','Canada',[1800]],['Constantinople','Turkey',[1400]],['Thebes','Egypt',[-1350]]])for(const year of years)for(let i=0;i<12;i++)assert.deepEqual(L.plan({place:`${a} ${b}`,year,seed:i}),L.plan({place:`${a}, ${b}`,year,seed:i}),`${a} ${b} ${year}`)
 for(const[n,year]of[['New Mexico',1700],['Guinea Bissau',1900],['East Timor',1900],['New Zealand',1850],['South Africa',1850]])assert.equal(plan({place:n,year}).place,n)})
