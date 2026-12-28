/* The part of the library that knows people and dress, for a worker without the engine: requests to sitters, the catalogue of parts, names of places. */
const world=require('../lib/world.cjs'),places=require('../lib/places.cjs'),parts=require('limner:parts'),CLOTH=require('../lib/wardrobe-data.json'),{surprise}=require('./surprise.cjs')
const span=c=>[Math.min(...c.periods.map(p=>p.from)),Math.max(...c.periods.map(p=>p.to))]
exports.plan=q=>world.plan(q)
/* Whose dress of honour could be asked for in a place and a year, for a woman, a man or either: titles. None where the name asks for it already ("Jaguar warrior"). */
exports.honours=({place,year,sex}={})=>place?[...new Set(world.honours({place,year}).filter(x=>!x.named&&(!sex||x.sex==='any'||x.sex===sex)).map(x=>x.title))]:[]
exports.catalogue=()=>parts.catalogue()
/* What is worn, piece by piece: the names of its colours, and what makes no sense together. */
exports.dress=wear=>({named:(wear||[]).map(w=>({id:w.id,colours:parts.coloursOf?.(w)||[]})),odd:parts.clashes?.(wear)||[]})
exports.media=()=>world.media()
exports.attests=world.attests
/* Somebody nobody asked for (editor/surprise.cjs): {ask, mark}. trail: the marks of those who came before. */
exports.surprise=trail=>surprise(world,trail)
/* What a name in the field for the place says: its year, its years, whose dress of honour it means; or that it is on no map, and which names look like it. */
exports.heard=text=>{const h=world.heard(text);if(h.lost==='UNKNOWN_PLACE'){const more=exports.suggest(h.text).map(x=>x.say||x.name);h.near=[...new Set([...more,...h.near])].slice(0,3)}return h}
/* Reads the long lists before anybody types. */
exports.ready=()=>{exports.suggest('vik');world.heard('Purmerand');return true}
const years=(a,b)=>`${a<0?a<0&&b<0?-a:-a+' BC':a} to ${b>=2026?'today':b<0?-b+' BC':b}`
/* Names that begin like what is typed, the best known first: peoples and dress of honour with their years, the cultures' own places, countries, towns of the world by their size. [{name, note, say}]
   note: only years or a country. say: what has to stand in the field for exactly this one (Paris, United States). */
let own,titles;exports.suggest=(text,year)=>{const w=places.plain(text),C=world.cultures();if(w.length<2)return[];const out=new Map(),put=(id,o)=>{const x=out.get(id);if(!x||x.score<o.score)out.set(id,{...x,...o})},fit=k=>k===w?95:k.startsWith(w)?60:k.includes(' '+w)?30:0
 own??=(()=>{const T=new Map(),size={};for(const t of places.towns()){(T.get(t.key)||T.set(t.key,[]).get(t.key)).push(t);size[t.country]=(size[t.country]||0)+t.k}/* where most of a people live, not where they are most of the people */return C.flatMap(c=>{const[a,b]=span(c),land=Object.entries(c.countries||{}).sort((x,y)=>y[1]*(size[y[0]]||1)-x[1]*(size[x[0]]||1))[0]?.[0];return(c.places||[]).filter(n=>!/[(:,]/.test(n)&&places.alone(n)===n).map(name=>{const key=places.plain(name),t=T.get(key)?.find(t=>c.countries?.[t.country]);return{name,key,a,b,country:t?.country||land,k:t?.k||0}})})})()
 titles??=[...new Map(world.honours().map(h=>[h.title,h])).values()].filter(h=>h.title.length<30).map(h=>({name:h.title.replace(/ \([^)]*\)/,''),key:places.plain(h.title),from:h.from,to:h.to}))
 for(const p of places.like(text,year,C))if(!p.none)put('p'+places.plain(p.name),{name:p.name,note:years(p.from,p.to),score:p.score+4})
 for(const t of titles){const s=fit(t.key);if(s)put('p'+t.key,{name:t.name,note:years(t.from,t.to),score:s+6-t.name.length*.2})}
 for(const p of own){const s=fit(p.key);if(s)put('t'+p.key,{name:p.name,note:places.countryName(p.country),country:p.country,k:p.k,score:s+(year==null||year>=p.a&&year<=p.b?10:0)+Math.log10(p.k+1)*6-p.name.length*.2})}
 for(const[key,c]of places.countries()){const s=fit(key);if(s)put('c'+key,{name:places.countryName(c),note:'',score:s+16})}
 let n=0;for(const t of places.towns()){if(n>40)break;const s=fit(t.key);if(!s)continue;n++;const had=out.get('t'+t.key),other=had&&had.country!==t.country;if(had&&!other&&had.country)continue;if(other&&t.k>(had.k||0))had.say=`${had.name}, ${places.countryName(had.country)}`;put('t'+t.key+(other?t.country:''),{name:t.name,note:places.countryName(t.country),country:t.country,...(other||out.has('p'+t.key)?{say:`${t.name}, ${places.countryName(t.country)}`}:{}),score:s-14+Math.log10(t.k+1)*10-t.name.length*.2-(other?12:0)})}
 return[...out.values()].sort((a,b)=>b.score-a.score).slice(0,7).map(({name,note,say})=>({name,note,...(say?{say}:{})}))}
/* The dated dyes of the wardrobe: [hex, name, family, from, to]. */
exports.dyes=()=>Object.entries(CLOTH.palette).map(([hex,v])=>[hex,...v])
