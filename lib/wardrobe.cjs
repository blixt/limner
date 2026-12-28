/* The dresser: what somebody wore for their portrait, 1450-2026. Plain Node, no dependencies.

   dress({year, region, sex, age, married, class, rnd, avoid}) -> {
     wear: [{id, ...measurements, cloth, trim, lining, linen, metal}]   ready for spec.wear, inner to outer
     hair: {style, ...}, beard: {style, ...} | null                      ready for spec.hair and spec.beard; colour, grey and hairline (high, temples, bald) are never set here
     stubble 0..1                                                       shaved-beard shadow for spec.skin.stubble (men only)
     neckline                                                           for spec.neckline, only when the garment is cut low or worn open
     hatOff, hat                                                        true when the headwear of the outfit was taken off for the portrait; hat is that piece
     outfit, set, region, class, year, evidence, note, colours }         which entry of the wardrobe it is, and why it may be believed

   year    of the picture. region 'smaland' | 'sweden' | 'norway' | 'faroe' | 'any'. sex 'M' | 'F'. age in years. married true | false | null (not known: from 25).
   class   'rural' | 'prosperous' | 'town' | 'gentry' | 'clergy' | 'soldier' | 'uniform' | 'sea' | 'smith' | 'maid'
   rnd     a function returning 0..1. It is the only source of chance: the same numbers give the same clothes.
   avoid   optional list of garment sets (the "set" of earlier answers): relatives in one year should not all wear the same thing.

   Where it comes from: research/nordic/wardrobe.json.gz, packed by research/nordic/build-wardrobe.cjs into wardrobe-data.json. That file says what was worn, how large, and in which
   colours. This file chooses among it, picks cloth that existed in the year (fabric.js), and turns the wardrobe's words for hair into the styles that exist. */
const D=require('./wardrobe-data.json')
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,r2=v=>Math.round(v*100)/100
const REGION=D.regions,CLASS=D.classes,SLOT=D.colourSlots

/* ------------------------------------------------------------------ colour */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('')
const blend=(a,b,t)=>{const p=rgb(a),q=rgb(b);return hex(p.map((v,i)=>v+(q[i]-v)*t))}
// OKLab: how light, how strong, and which hue, as the eye sees it.
const seen=new Map(),lab=h=>{let v=seen.get(h);if(!v){const[r,g,b]=rgb(h).map(c=>(c/=255)<=.04045?c/12.92:((c+.055)/1.055)**2.4),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b),A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s;v={L:.2104542553*l+.793617785*m-.0040720468*s,C:Math.hypot(A,B),h:Math.atan2(B,A)*57.296};seen.set(h,v)}return v}
const nameOf=h=>D.palette[h]?.[0]||'',groupOf=h=>D.palette[h]?.[1]||'cloth',strong=h=>{const g=groupOf(h);return g==='accent'||g==='modern'},white=h=>groupOf(h)==='linen'
const UNDYED=/^(white_wool|grey_|sheep_|uni_grey|fo_rusty)/,SILK=/^(silk_|ivory_silk|black_silk|velvet_)/

/* ------------------------------------------------------------------ choosing the outfit */
const unpack=row=>({id:D.ids[row[1]],o:{...D.params[row[2]]},over:row.length>3?{id:D.ids[row[3]],o:{...D.params[row[4]]}}:null})
const E=D.entries.map(e=>({id:e[0],set:e[0].split('__')[0],from:e[1],to:e[2],reg:e[3]&15,all:e[3]>>4&1,sex:e[4]?'F':'M',a0:e[5],a1:e[6],married:e[7]<0?null:!!e[7],w:D.weights[e[8]],head:e[9],hair:e[10],beard:e[11],neck:e[12],chest:e[13],outer:e[14],extra:e[15],col:D.lists[e[16]].slice(1),pat:e[17]<0?[]:D.lists[e[17]].slice(1),ev:D.evidence[e[18]],note:D.notes[e[19]],area:e[20]===undefined?null:D.lists[e[20]].slice(1)}))
const YEARS=[1450,2026],BY=[];for(const e of E)for(let d=Math.floor(e.from/10);d<=Math.floor(e.to/10);d++)(BY[d]??=[]).push(e)
// Where to look next when a place has nothing of its own.
const NEAR={smaland:['smaland','sweden'],sweden:['sweden','smaland'],norway:['norway','sweden'],faroe:['faroe','norway'],any:['sweden','smaland']}
// These dress by office: one right outfit is better than two of another trade.
const OFFICE=new Set(['clergy','soldier','uniform','sea'])
const draw=(R,list,w=x=>x[0])=>{let s=0;for(const x of list)s+=w(x);let t=R()*s;for(const x of list){t-=w(x);if(t<0)return x}return list[list.length-1]}

/* In the towns of the north a cut stayed for a generation or two, and the entries run on accordingly. A sitter in Paris, London or New York (`away`) wears what was new there: nothing that is more than so many years older than the year its set is named after, or else the latest there is. */
const BASE=new Map(),base=set=>{let b=BASE.get(set);if(b===undefined)BASE.set(set,b=+(/_(?:[a-z]+)?(1[4-9]\d\d|20\d\d)/.exec(set)?.[1]||0));return b},lag=y=>y<1700?36:y<1790?28:y<1900?22:14,TOWN=/^(tw|ge|mo|wk)_/
const latest=(L,y)=>{const old=e=>base(e.set)?y-base(e.set):0,l=L.filter(e=>old(e)<=lag(y));if(l.length)return l;const m=Math.min(...L.map(old));return L.filter(e=>old(e)<=m+6)}
function candidates({away,hot,...q}){let L=inYears(q);if(away)L=L.filter(e=>!FOLK.test(e.set));if(hot){const l=L.filter(e=>!WOOL.test(e.set)&&!(hot>1&&COATS.test(e.set)));if(l.length)L=l}return away&&L.length?latest(L,q.y):L}
/* nor a jumper in the heat */const WOOL=/knit|velour|cardi|jersey|twin|jumper|sweater|crew|f_1970polo|g_1970polo|f_1966rib/,/* nor a coat, a scarf or a second shirt over the first where the coldest month is above twenty degrees */COATS=/trench|_20(14|20)over|cape|shawl|scarf|hood|cord$|denim|casual/
/* How warm it is at [latitude, longitude]: 2 the coldest month above 20 degrees C, 1 the warm lands round it, 0 elsewhere. High country is left out by its box: Mexico, the Andes, Ethiopia, the lakes of East Africa, the plateau of Zimbabwe and Angola, Madagascar; so is southern China, where winter comes. */
const HIGH=[[17.5,30,-106,-97],[-24,11.2,-79.4,-65],[14,16,-92,-90],[5.5,15.5,35.5,41],[-4,2,28.8,37.9],[-20.5,-15,28,33],[-16,-11,14,21],[-21,-17.5,46,48],[20,27,99,122]]
exports.warmth=s=>{if(!s)return 0;const[a,o]=s,b=Math.abs(a);if(b>=27)return 0;return b>23.3||HIGH.some(h=>a>=h[0]&&a<=h[1]&&o>=h[2]&&o<=h[3])?1:2}
/* the costume of a valley at home is worn by nobody in Paris */const FOLK=/swcost|hardanger|bunad|marius|bohus|lusekofte|national|_fo(_h\d)?$/
function inYears({y,region,sex,age,married,cls,area}){
 const ci=CLASS.indexOf(cls),bit=1<<REGION.indexOf(region),live=(BY[Math.floor(y/10)]||[]).filter(e=>e.from<=y&&e.to>=y&&e.sex===sex)
 return live.filter(e=>age>=e.a0&&age<=e.a1&&e.w[ci]>0&&(e.all||e.reg&bit)&&(e.married===null||e.married===married)&&(!area||!e.area||e.area.includes(area)))}
/* First the class itself, then the classes it dressed like, at home and then next door; a trade with a dress of its own is content with one outfit, others want a choice of two.
   After that the marriage rule gives way, and last the age, but never from child to grown-up, and never the years. */
const garments=L=>new Set(L.map(e=>e.set.replace(/_h\d+$/,''))).size // hat variants are one set of clothes
function search(q){let best=null
 if(q.away)for(const region of NEAR[q.region])for(const cls of[q.cls,...(D.fallback[q.cls]||[])]){const L=candidates({...q,region,cls}).filter(e=>TOWN.test(e.set));if(L.length)return{list:L,cls,region}}
 for(const loose of[0,1,2])for(const region of loose?[...new Set([...NEAR[q.region],'sweden','norway'])]:NEAR[q.region]){
  for(const cls of[q.cls,...(D.fallback[q.cls]||[])]){let L=candidates({...q,region,cls})
   if(loose&&!L.length)L=[...candidates({...q,region,cls,married:true}),...candidates({...q,region,cls,married:false})]
   if(loose>1&&!L.length)for(let d=1;d<40&&!L.length;d++)for(const a of[q.age+d,q.age-d])if(a>=0&&(a<14)===(q.age<14))L.push(...candidates({...q,region,cls,age:a}))
   if(garments(L)>=(OFFICE.has(cls)&&cls===q.cls?1:2))return{list:L,cls,region};if(L.length&&(!best||L.length>best.list.length))best={list:L,cls,region}}
  if(best)return best}
 return best}

/* ------------------------------------------------------------------ colours that belong together */
// The colours a piece may take from the outfit's list. A slot's list serves all its alternatives, so linen collars must not take the colour meant for a silk neckcloth.
const LINEN=/^(neck_linen_band|neck_falling_collar|neck_ruff|neck_clergy_tabs|neck_dress_stand)$/
function wearable(id,o,list,y){const only=f=>{const l=list.filter(f);return l.length?l:list}
 if(LINEN.test(id))return only(h=>white(h)||nameOf(h)==='blue_check')
 if(id==='neck_turned_collar')return y<1922?only(h=>white(h)||nameOf(h)==='blue_check'):only(h=>!/black_silk|black_tannin|blue_deep|madder/.test(nameOf(h)))
 if(id==='neck_sailor_collar')return only(h=>!white(h)||y>=1880)
 if(id==='neck_cloth'&&o.knot==='clasped_behind')return only(h=>white(h)||/black/.test(nameOf(h)))
 return list}
// Which figures suit which kind of garment: checks and upright stripes are woven, knitted figures knitted.
const KNIT=/^(chest_knit|outer_cardigan|chest_buttoned_jersey)$/
const suits=(id,o,p)=>p[1]==='plain'||(KNIT.test(id)||o.knit?p[1]==='knit_figure'||p[1]==='dots'||p[1]==='border'||p[1]==='stripe'&&p[2].dir==='h'||(p[1]==='floral'||p[1]==='sprig')&&(o.gauge_st_cm||0)>=10:p[1]!=='knit_figure'||id==='chest_laced_bodice')
 &&!(id==='neck_turned_collar'&&/border|sprig|floral|dots/.test(p[1]))&&!(LINEN.test(id)&&/border|dots|floral|sprig/.test(p[1]))
/* Several draws are laid side by side, as on a bed, and the one that hangs together best is worn: one strong colour at most, no two figured cloths beside each other,
   no reds that fight, and a waistcoat that can be told from the coat unless it is a suit. */
function choose(R,e,on,y,sex){let best=null,low=1e9
 for(let t=0;t<5;t++){const col={},pat={};let bad=0,accents=0,figured=0
  for(const s of['outer','chest','neck','head','tie','trim','metal']){const i=SLOT.indexOf(s),l=e.col[i];if(l===undefined||l<0)continue;const p=on[s];if(s!=='trim'&&s!=='metal'&&!p)continue
   const list=D.lists[l].map(k=>D.colours[k]);col[s]=draw(R,p?wearable(p.id,p.o,list,y):list,()=>1)
   let k=-2;for(let j=0;j<e.pat.length;j+=2)if(e.pat[j]===i)k=j;if(p&&k>=0){const L=D.patterns[e.pat[k+1]].filter(q=>suits(p.id,p.o,q)),q=L.length?draw(R,L):null;if(q&&q[1]!=='plain'){const f=[...new Set((q[3]||[]).map(c=>D.colours[c]))].filter(c=>c!==col[s]);{const a=f.length?f[Math.floor(R()*f.length)]:blend(col[s],'#8a8378',.3);pat[s]={type:q[1],...q[2],col:a,more:f.filter(c=>c!==a)};if(s!=='tie')figured++}}}}
  for(const s of['outer','chest','neck','head'])if(col[s]&&strong(col[s]))accents++
  if(accents>1)bad+=(accents-1)*(y<1900?3:2);if(figured>1)bad+=figured-1
  // Two colours of the same family that miss each other: crimson against brick, violet against orange-red.
  const big=['outer','chest','neck','head'].filter(s=>col[s]).map(s=>lab(col[s])).filter(c=>c.C>.055);for(let i=0;i<big.length;i++)for(let j=i+1;j<big.length;j++){const d=Math.abs((big[i].h-big[j].h+540)%360-180);if(d>16&&d<62)bad+=1.2}
  if(col.outer&&col.chest&&y<1865&&sex==='M'){const a=lab(col.outer),b=lab(col.chest);if(Math.abs(a.L-b.L)<.05&&Math.abs(a.C-b.C)<.03)bad+=1}
  if(col.neck&&col.chest&&on.neck&&/cloth|kerchief/.test(on.neck.id)&&!on.outer){const a=lab(col.neck),b=lab(col.chest);if(Math.abs(a.L-b.L)<.06)bad+=.8}
  bad+=t*.05;if(bad<low){low=bad;best={col,pat}}}
 return best}

/* ------------------------------------------------------------------ cloth
   Everything below answers one question: which bolt on the shelf of fabric.js is this? A cloth is only taken in the years it existed. */
const lives=(name,y)=>{const c=D.cloth[name];return!!c&&c[0]<=y&&c[1]>=y}
const mm=cm=>Math.round(cm*100)/10
function tailor(R,q){const{y,rank,region,child}=q,far=region==='faroe'
 const pick=list=>{const l=list.filter(([w,n])=>w>0&&lives(typeof n==='string'?n:n.name,y));if(!l.length)return null;const n=draw(R,l)[1];return typeof n==='string'?{name:n}:{...n}}
 const plain=(list,col,last='twill')=>({...(pick(list)||{name:last}),col})
 const wool=(col,suit)=>{const n=nameOf(col),raw=UNDYED.test(n),black=/black/.test(n),rough=/tweed|brown|grey|m70|m_green|m_sage/.test(n)
  if(n==='chamois'||n==='buff'&&y<1720)return plain([[1,'suede']],col)
  if(y<1880||y<1905&&far)return plain(raw?[[8,'vadmal'],[rank<3?2:0,'homespun'],[rank>2?6:0,'broadcloth']]:far&&rank<3?[[7,'vadmal'],[black?2:1,'broadcloth']]:rank<2?[[7,'vadmal'],[y<1700?.6:2,'broadcloth'],[1,'twill']]:rank<3?[[6,'broadcloth'],[4,'vadmal']]:[[1,'broadcloth']],col)
  if(y<1950)return plain(raw&&!suit?[[6,'vadmal'],[2,'twill'],[2,'homespun']]:[[rank<2?3:1,rank<2&&!suit?'vadmal':'serge'],[y<1916?(black?3:1.5):.4,'broadcloth'],[5,'worsted'],[2.5,'serge'],[rough?4:0,'tweed']],col)
  return plain([[6,'worsted'],[2,'serge'],[/grey|charcoal/.test(n)?3:0,'flannel'],[rough?4:0,{name:'tweed',herring:R()<.35?1:undefined}]],col)}
 const silk=(col,o={})=>{const n=nameOf(col);if(/^velvet/.test(n)||o.velvet)return plain([[1,'velvet']],col);if(/black/.test(n))return plain([[4,'black-silk'],[1,'satin'],[1,'taffeta']],col);return plain([[4,'taffeta'],[2.5,'satin'],[2,'silk-plain']],col)}
 // Shirts, shifts, caps, collars. fine: thin enough for a cap or a neckerchief of quality; stiff: starched.
 const linen=(col,o={})=>{const n=nameOf(col),st=o.stiff||0
  if(/white_wool/.test(n))return plain([[3,'flannel'],[1,y<1750?'twill':'flannel']],col,'twill')
  if(!white(col))return plain(y<1850?[[1,'linen']]:[[3,'shirting'],[y>=1960?4:0,'poplin'],[y>=1950?1:0,'linen']],col,'linen')
  if(st>=.55)return y<=1960?{name:'starched',col}:{name:'poplin',col}
  if(n==='tow')return{name:'linen',col,coarse:1,crumpled:.8}
  if(/linen_(half|worn)/.test(n))return{name:'linen',col,crumpled:o.smooth?.35:.7}
  if(o.sheer||o.fine&&R()<.5*(rank>1?1:.4))return{name:'lawn',col}
  if(y>=1890&&/^(m_|pastel|rayon|cotton)/.test(n))return plain([[4,'shirting'],[y>=1950?5:1,'poplin']],col)
  if(n==='cotton_white'||n==='starched')return plain([[1,'shirting']],col,'linen')
  return{name:'linen',col,crumpled:o.smooth?.25:.45,...(st>.25?{starched:1}:{})}}
 /* Stripes and checks are woven to the measure in the wardrobe: sett gives the threads in mm, colour 0 the ground. Now and then the stripe is a small group, as in life. */
 const sett=(p,rich,name)=>{const a=Math.max(.6,mm(p.line_cm||.3)),rep=Math.max(a*1.7,mm(p.repeat_cm||p.size_cm||1.5)),g=rep-a,two=p.more?.length&&(D.yarns[name]||2)>2,f=v=>r2(v)
  if(rich&&a>=2&&g>a*2.2){const h=Math.max(.6,a*.22);return two?`0:${f(g/2)} 1:${f(a)} 0:${f(g/2)} 2:${f(a*.6)}`:`0:${f(g-4*h)} 1:${f(h)} 0:${f(h)} 1:${f(a)} 0:${f(h)} 1:${f(h)}`}
  return two&&rep<24?`0:${f(g)} 1:${f(a)} 0:${f(g)} 2:${f(a)}`:`0:${f(g)} 1:${f(a)}`}
 const inks=(p,col)=>{const a=p.col,b=p.more?.[0]||blend(a,col,.38),c=p.more?.[1]||blend(a,'#5c574f',.42);return{col,col2:a,col3:b,col4:c}}
 const stripe=(p,col,kind)=>{const table={wool:[[y<1800?3:1,'calamanco'],[2,'bodice-stripe'],[4,'halvylle-dark'],[2,'halvylle-brown'],[1,'norway-valley']],suit:[[4,'pin-stripe'],[1,'chalk-stripe'],[1,'halvylle-dark']],silk:[[1,'silk-stripe']],linen:[[y<1860?3:1,'blue-white'],[y<1900?2:0,'bolster'],[3,'work-shirt'],[y>1889?2:0,'shirt-fine']],dress:[[4,'dress-stripe-1880'],[4,'hairline-1930'],[2,'halvylle-dark'],[1,'pin-stripe']],knit:[[1,'knit-stripe']]},L=table[kind]||table[y<1900?'linen':'dress']
  const c=pick(L);if(!c)return null;if(kind==='knit')return{...c,col,col2:p.col,stripe:[Math.max(2,Math.round(((p.repeat_cm||4)-(p.line_cm||1.5))*4)),Math.max(1,Math.round((p.line_cm||1.5)*4))]}
  return{...c,...inks(p,col),sett:sett(p,(kind==='wool'||kind==='linen')&&R()<.45,c.name),...(p.dir==='h'?{cross:true}:{})}}
 const check=(p,col,kind)=>{const c=pick({suit:[[2,'shepherd'],[2,'windowpane'],[1,'dress-plaid']],wool:[[3,'dress-plaid'],[2,'shepherd'],[1,'country-check']],silk:[[3,'plaid-waistcoat'],[1,'silk-tartan']],linen:[[3,'country-check'],[2,'small-check'],[2,'gingham']],shirt:[[3,'flannel-check'],[y<1985?1:.5,'lumber'],[2,'gingham'],[1,'small-check']]}[kind]||[[2,'gingham'],[2,'small-check'],[1,'country-check']]);if(!c)return null
  // The great checked waistcoats of the 1850s keep their own large sett.
  if(c.name==='plaid-waistcoat')return{...c,col};return{...c,...inks(p,col),sett:sett({...p,repeat_cm:p.size_cm},R()<.3,c.name)}}
 // Scattered flowers: the design by year, its colours always from the wardrobe.
 const print=(p,col,kind)=>{const dark=lab(col).L<.55,big=(p.motif_cm||1)>=2.5,blue=/navy|indigo|blue/.test(nameOf(col))
  const c=pick(kind==='silk'?[[big?5:0,'brocade-rococo'],[3,'brocade-sprig'],[y>1774?0:3,'flowered-worsted'],[4,'waistcoat-rows'],[2,'waistcoat-spots']]:kind==='wool'&&y<1816?[[1,'flowered-worsted'],[y>1789?1:0,'dark-ground']]:[[dark?0:3,'block-sprig'],[dark?3:0,'dark-ground'],[blue&&dark?5:0,'indigo-resist'],[dark?0:2,'stripe-sprig'],[dark?4:1,'madder-small'],[dark&&/grey|black/.test(nameOf(p.col)+nameOf(col))?3:0,'mourning-print'],[y>1905?3:0,'calico-dot'],[big?1:4,'spray'],[big?5:0,'large-spray'],[big?2:.6,'deco'],[4,'floral-1930'],[4,'floral-1940'],[big?0:1.5,'squiggle'],[big?4:0,'roses-1950'],[big&&y>1959?4:0,'geo-1960'],[big?3:0,'daisies-1970'],[big?2:0,{name:'ditsy',scale:1.2}]/* no photograph of a street in the seventies shows the great medallions on a blouse */,[big?2:1,'dashes-1980'],[big?1.5:4,big?{name:'ditsy',scale:1.7}:'ditsy'],[big?3:0,'flamme']])
  if(!c)return null;const k=inks(p,col);return{...c,...k,col5:blend(k.col3,col,.3)}}
 const dots=(p,col)=>{const c=pick([[y<1870?1:0,'indigo-resist'],[3,'pin-dot'],[2,'calico-dot'],[(p.d_cm||.3)>=.4?5:0,'polka']]);if(!c)return null;return{...c,col,col2:p.col,...(/pin-dot|polka/.test(c.name)?{gap:mm(p.repeat_cm||1.2),dot:mm(p.d_cm||.3)}:{})}}
 // Wound neckcloths and small squares of the 1800s: whole printed or woven squares with a border of their own.
 const square=(p,col,o={})=>{const n=nameOf(col),t=p?.type,c=pick(o.head?
   [[/yellow/.test(n)?9:0,'rose-lattice'],[t==='check'?6:0,'check-kerchief'],[/turkey|red|rust/.test(n)?4:0,'turkey-red'],[/blue/.test(n)&&!SILK.test(n)&&y<1900?4:0,'blue-kerchief'],[t==='damask'||/black/.test(n)?6:0,'figured-kerchief'],[/plum/.test(n)?4:0,'checked-silk'],[t==='floral'&&white(col)?4:0,'scallop-kerchief'],[t==='floral'?2:0,'rose-lattice'],[y>1946?4:0,'scarf-1950'],[y>1966?4:0,'scarf-1970']]:
   [[t==='paisley'?6:0,'paisley-shawl'],[t==='paisley'?2:0,'rose-shawl'],[t==='check'?5:0,'check-kerchief'],[/turkey/.test(n)?4:0,'turkey-red'],[/yellow_print/.test(n)?6:0,'rose-lattice'],[/blue/.test(n)?4:0,'blue-kerchief'],[/black_silk/.test(n)?3:0,'figured-kerchief'],[t==='floral'||t==='sprig'?4:0,'scallop-kerchief'],[t==='border'&&white(col)&&/black|plum/.test(nameOf(p.col))?5:0,'scallop-kerchief'],[/madder|red|crimson|wine/.test(n)?3:0,'neckerchief'],[/madder|brown|green/.test(n)?2:0,'silk-kerchief'],[white(col)&&y<1866&&t!=='border'?1.5:0,'white-kerchief']])
  if(!c)return null;if(c.name==='white-kerchief')return{...c,col};if(!p)return{...c,col};return{...c,...inks(p,col)}}
 // Knitting: stitches to the centimetre tell hand from machine.
 const knit=(col,g=3,p)=>{const G=[Math.round(g*10),Math.round(g*13)],n=nameOf(col)
  if(p?.type==='knit_figure'){const f={col,col2:p.col,...(p.more?.length?{col3:p.more[0]}:{})};if(far&&y<1990)return{name:'faroe-knit',...f}
   if((p.repeat_cm||3)>=7&&y>=1935)return{name:'nordic-yoke',...f,bandAt:4.9,...(R()<.4?{lice:true}:{})}
   if(region==='norway'&&y>=1885&&(p.repeat_cm||3)>=2.5&&R()<.6)return{name:'lusekofte',...f,bandAt:4.9}
   if(y>=1922&&y<1960&&R()<.3)return{name:'fair-isle',...f}
   const small=(p.repeat_cm||3)<2;return{name:'knit-chart',...f,chart:draw(R,small?[[2,'dots'],[2,'lice'],[1,'seed'],[1,'pins'],[1,'peerie']]:[[2,'eye'],[2,'zigzag'],[2,'cross'],[1,'lozenge'],[1,'tooth'],[1,'waves']])[1],...((p.repeat_cm||0)>=5?{gauge:[18,24]}:{})}}
  if(p?.type==='dots')return{name:'knit-chart',col,col2:p.col,chart:R()<.5?'lice':'dots'}
  if(p?.type==='stripe'){if(g>=10&&y>=1965)return pick([[3,{name:'tee-1970',...inks(p,col)}],[2,{name:'sailor-tee',...inks(p,col)}]])||{name:'jersey',col};const s=stripe(p,col,'knit');if(s)return s}
  if((p?.type==='floral'||p?.type==='sprig')&&y>=1968)return print(p,col)||{name:'jersey',col}
  if(g>=11&&y>=1920)return{name:'jersey',col};if(g>=6.5&&y>=1890)return{name:'knit-machine',col};if(g>=4)return{name:'knit-fine',col,gauge:G}
  if(q.cls==='sea'&&/white_wool/.test(n)&&lives('islender',y))return{name:'islender',col};if(y>=1950&&g<=2.4&&white(col)&&R()<.3)return{name:'cable',col}
  return{name:'knit',col,gauge:G}}
 // Edgings, linings, ribbons, facings: by the colour's own name.
 const trim=(col,o={})=>{if(!col)return undefined;const n=nameOf(col),g=groupOf(col);if(/^fur/.test(n))return{name:'fur',col};if(g==='metal')return lives('braid',y)?{name:'braid',col}:{name:'satin',col:blend(col,'#8a7a50',.5)};if(/^silk_|ivory_silk|black_silk/.test(n)||o.ribbon)return{name:y>=1850&&/black/.test(n)?'grosgrain':'ribbon',col};if(/^velvet/.test(n))return{name:'velvet',col};if(white(col))return linen(col,{smooth:1});return{name:o.edge&&lives('braid',y)?'braid':y<1950?'broadcloth':'worsted',col,...(o.edge&&lives('braid',y)?{metal:false}:{})}}
 // Buttons, brooches, buckles.
 const METAL={tin:'pewter',silver:'silver',brass:'brass',gilt:'gilt',bone:'bone',horn:'horn',jet:'jet',pearl_shell:'mother-of-pearl',coral:'glass',steel:'steel',black_silk:'grosgrain',ivory_silk:'ribbon'}
 const metal=(col,o={})=>{if(!col)return undefined;let name=METAL[nameOf(col)]||'pewter';if(name==='pewter'&&y>1900)name='steel';if(name==='horn'&&y>=1935&&R()<.55)name='plastic';if(name==='grosgrain'&&y<1800)name='black-silk';if(!lives(name,y))name=y<1750?'pewter':'horn';return{name,col}}
 return{pick,plain,inks,wool,silk,linen,stripe,check,print,dots,square,knit,trim,metal}}

/* ------------------------------------------------------------------ one piece after the other */
const LAYER={neck_linen_band:10,neck_turned_collar:30,neck_dress_stand:30,neck_cloth:35,neck_tie:35,neck_clergy_tabs:52,chest_pinafore:45,outer_shawl:60,outer_cloak:62},FIRST={neck:50,chest:20,outer:40,extra:70,head:80}
const layerOf=w=>w.id==='neck_shoulder_kerchief'&&w.arrange==='tucked'?18:LAYER[w.id]??FIRST[w.id.split('_')[0]]
const LACE=y=>y<1600?'point-lace':y<1640?'point-lace':y<1690?'flemish-lace':'bobbin-lace'

// The married man's feast cap from Unnaryd: broad red bands, and small birds on the white between them.
const BIRD=['..............','.....xx.......','....xxxx......','.xxxxxxx......','..xxxxxxxxx...','....xxxxxxxxx.','......xxxx....','.......xx.....','......x..x....','..............']
const capChart=p=>{const band=Math.max(2,Math.round((p.line_cm||2)*3.6)),gap=Math.max(3,Math.round(((p.repeat_cm||5)-(p.line_cm||2))*3.6)),pad=Math.max(0,gap-BIRD.length),W=(p.line_cm||0)>=3&&gap>=BIRD.length?[...Array(pad>>1).fill('.'.repeat(14)),...BIRD,...Array(pad-(pad>>1)).fill('.'.repeat(14))]:Array(gap).fill('.'.repeat(14));return[...Array(band).fill('x'.repeat(14)),...W].join(' ')}
function furnish(R,q,e,on,C){const T=tailor(R,q),{y,rank,region,sex,child,cls}=q,{col,pat}=C,out=[],far=region==='faroe',P=s=>pat[s]
 let used=null;const metals=(e.col[SLOT.indexOf('metal')]??-1)>=0?D.lists[e.col[SLOT.indexOf('metal')]].map(k=>D.colours[k]):[],
 // One metal per person as a rule: the buttons of coat and waistcoat came from the same pedlar.
  mt=(want,other)=>{const l=metals.filter(h=>want.test(nameOf(h))),same=l.filter(h=>h===used),h=l.length?same.length&&R()<(cls==='soldier'||cls==='uniform'?1:.85)?used:draw(R,l,()=>1):used&&want.test(nameOf(used))?used:other;used=h;return h}
 const HEX={silver:'#a9a69c',gilt:'#ba9b52',brass:'#a88b4a',tin:'#9a9a94',horn:'#5e4633',bone:'#cdbf9d',jet:'#1f1e1f',steel:'#7e8084',shell:'#d3cdbd',coral:'#a5503f'}
 const trimCol=col.trim,put=(id,o,more)=>out.push({id,...o,...Object.fromEntries(Object.entries(more).filter(([,v])=>v!==undefined&&v!==null))})
 // Wool, silk, stripes ... for the coat, waistcoat, bodice or gown in slot s.
 const figured=(s,kind)=>{const p=P(s),c=col[s];if(!p)return null;switch(p.type){case'stripe':return T.stripe(p,c,kind);case'flame_stripe':return T.pick([[1,{name:'smaland-flame',col:c,col2:p.col,col3:p.more?.[0]||blend(p.col,'#33465a',.6)}]]);case'check':return T.check(p,c,kind==='dress'?(y<1920?'wool':'linen'):kind||'linen');case'sprig':case'floral':case'paisley':return T.print(p,c,kind==='suit'||kind==='linen'||kind==='shirt'?'':kind);case'dots':return T.dots(p,c);case'damask':return T.pick([[1,{name:'damask',col:c,year:y,...(p.motif_cm<=3?{figure:y<1800?'sprig':'small'}:{})}]]);case'knit_figure':return T.knit(c,3,p)}return null}
 const buttons=(o,cloth,want,other)=>o.button_kind==='cloth'?{...cloth}:o.button_kind==='bone'?T.metal(mt(/bone/,HEX.bone)):o.button_kind==='horn'?T.metal(mt(/horn|jet/,HEX.horn)):T.metal(mt(want,other))

 /* ---- outer ---- */
 let coat=null
 if(on.outer){const{id,o}=on.outer,c=col.outer||'#4c4842',n=nameOf(c);let cloth,m,t=T.trim(trimCol,{edge:(o.edging_cm||0)>0&&o.edging_cm<.8}),lining
  if(id==='outer_shawl'){const p=P('outer');cloth=o.knit?T.knit(c,2.6):p?.type==='floral'||p?.type==='paisley'?T.pick([[y<1940?5:0,{name:'rose-shawl',col:c,col2:p.col,col3:p.more?.[0]}],[p.type==='paisley'?5:0,{name:'paisley-shawl',col:c,col2:p.col}]])||{...T.print({...p,motif_cm:3},c),kind:'wool'}:SILK.test(n)?(/black|plum/.test(n)&&T.pick([[1,{name:'figured-kerchief',size:12,col:c}]]))||T.silk(c):white(c)?T.plain([[1,'wool-muslin']],c,'lawn'):T.plain([[3,'wool-muslin'],[2,'twill'],[y>1755?1:0,'flannel']],c)
   if(p?.type==='border'){t={...cloth,col:p.col};o.border_cm??=r2((p.inset_cm||3)+(p.line_cm||1))}m=T.metal(mt(/silver|gilt|brass/,HEX.silver))}
  else if(id==='outer_cardigan'){cloth=T.knit(c,o.gauge_st_cm||3,P('outer'));m=T.metal(mt(/horn|pearl|silver|tin|jet/,HEX.horn));t={name:'rib',col:c}}
  else if(id==='outer_casual'){cloth=/denim/.test(n)&&o.collar!=='hood'?T.plain([[1,'denim']],c):o.collar==='hood'?T.plain([[o.bulk>.5?1:3,'jersey'],[o.bulk>.45?3:.5,'shell']],c,'poplin'):o.collar==='stand'?T.plain([[3,'fleece'],[3,'shell'],[2,'poplin']],c,'poplin'):o.collar==='rib'?T.plain([[2,'poplin'],[1.5,'leather'],[1.5,'suede']],/navy|blue|green|grey/.test(n)?c:c,'poplin'):T.plain([[3,'corduroy'],[3,'poplin'],[1,'tweed']],c,'poplin');if(cloth.name==='leather'&&!/brown|tweed|ink|black/.test(n))cloth={name:'poplin',col:c};m=T.metal(mt(/steel|brass|horn/,HEX.steel));lining=o.collar==='hood'?undefined:{name:'jersey',col:blend(c,'#6e6c69',.5)};if(lining&&!q.lives('jersey'))lining=undefined}
  else if(id==='outer_lapel_coat'){cloth=figured('outer','suit')||(SILK.test(n)&&y<1860?T.silk(c):/^m80_ice|stone|m70_sand/.test(n)&&y>1960?T.plain([[2,'linen'],[2,'worsted'],[1,'corduroy']],c):y>=1966&&y<1984&&/brown|rust|olive|wine/.test(n)?T.plain([[3,'corduroy'],[1,'velvet'],[2,'tweed'],[2,'worsted']],c):T.wool(c,true))
   if(o.overcoat&&y>1880)cloth=T.plain([[3,'tweed'],[3,'vadmal'],[2,'broadcloth'],[2,'flannel']],c,'worsted');t=o.velvet?{name:'velvet',col:trimCol&&!white(trimCol)?trimCol:blend(c,'#1e1c1d',.55)}:t&&o.gorge==='shawl'?{name:'satin',col:trimCol}:y>1880&&rank>2&&/black/.test(n)&&o.gorge!=='notch'&&R()<.6?{name:'grosgrain',col:'#262321'}:t
   m=y<1850?T.metal(mt(/brass|gilt|tin|silver|horn|jet/,HEX.brass)):R()<(y<1900?.45:.12)?{...cloth}:T.metal(mt(/horn|jet/,HEX.horn));
   // Suit buttons were dyed to the cloth, a shade darker.
   if(y>=1885&&m&&/horn|plastic/.test(m.name)&&R()<.85)m.col=blend(blend(c,'#1b1918',.55),HEX.horn,.25);lining={name:y>1870?'satin':'linen',col:blend(c,'#3b3b3d',.4)}}
  else if(id==='outer_tunic'){cloth=T.plain(rank<2&&y<1860?[[2,'vadmal'],[2,'broadcloth']]:[[4,'broadcloth'],[y>1920?4:0,'serge'],[y>1950?5:0,'worsted']],c);m=T.metal(mt(/brass|gilt|tin|silver|steel/,HEX.brass));if(trimCol&&groupOf(trimCol)!=='metal')t={name:y<1950?'broadcloth':'worsted',col:trimCol}}
  else if(id==='outer_long_gown'){cloth=SILK.test(n)&&rank>3&&R()<.4?T.silk(c):T.plain([[6,'broadcloth'],[y>1880?3:0,'worsted'],[y>1700&&y<1900?1.5:0,'serge']],c,'worsted');m={...cloth};t=o.facing==='fur'?{name:'fur',col:/^fur/.test(nameOf(trimCol||''))?trimCol:'#5e4632'}:o.facing==='velvet'?{name:'velvet',col:trimCol||'#262321'}:o.facing==='stiff_wing'?{name:'satin',col:'#262321'}:t;if(o.cape)lining={name:'black-silk',col:'#2c2923'}}
  else if(id==='outer_cloak'){cloth=SILK.test(n)?T.silk(c):T.wool(c);t=o.collar==='ruched'?{name:'satin',col:'#262321'}:o.collar==='fur'?{name:'fur',col:'#5e4632'}:t;lining=o.lining_shows?T.silk(trimCol&&SILK.test(nameOf(trimCol))?trimCol:'#a39f92'):undefined;m=T.metal(mt(/gilt|silver|tin|brass/,HEX.silver))}
  else{cloth=figured('outer','wool')||(SILK.test(n)?rank>2||sex==='F'?T.silk(c):T.wool(c):n==='camlet'&&T.pick([[1,'camlet']])?{name:'camlet',col:c}:/print_|linen|stone|cotton/.test(n)?T.linen(c):id==='outer_womans_jacket'&&/black|blue_deep|green/.test(n)&&rank>1&&R()<.18?T.plain([[2,'damask'],[1,'camlet'],[y>1750?2:0,'worsted']],c,'broadcloth'):T.wool(c))
   m=o.button_kind==='cloth'?{...cloth}:buttons(o,cloth,/brass|tin|silver|gilt|bone|horn|jet|steel/,y<1700?HEX.tin:HEX.brass);if(sex==='F'&&o.closure==='bows')t=T.trim(trimCol||'#9a7577',{ribbon:1})
   if(cls==='soldier')cloth=T.plain([[1,'broadcloth'],[UNDYED.test(n)?6:0,'vadmal']],c);lining={name:'linen',col:'#c9bfa9',coarse:1}}
  coat={cloth,col:c,metal:m};put(id,o,{cloth,trim:t,lining,metal:m})}

 /* ---- chest ---- */
 let body=null,under=null
 if(on.chest){const{id,o}=on.chest;let c=col.chest||'#67625a',n=nameOf(c),cloth,m,t=T.trim(trimCol,{edge:(o.edging_cm||0)>0||id==='chest_buttoned_jersey'}),lin
  if(id==='chest_waistcoat'){
   // From about 1865 coat and waistcoat are mostly cut from one cloth.
   if(coat&&on.outer.id==='outer_lapel_coat'&&y>=1862&&!P('chest')&&R()<(y<1890?.5:.78)&&!white(c)){cloth={...coat.cloth};c=coat.col}
   else cloth=figured('chest',P('chest')?.type==='stripe'&&y<1795&&rank<3&&R()<.5?'wool':(SILK.test(n)||rank>1&&R()<.5)&&y>1769?'silk':'wool')||(SILK.test(n)?T.silk(c):white(c)&&!/white_wool|chamois/.test(n)?T.plain([[2,'linen'],[2,'shirting']],c):y>1759&&rank<3&&/buff|brown|tawny|green/.test(n)&&R()<.15?{name:'corduroy',col:c}:T.wool(c))
   if(cloth.name==='waistcoat-spots'||cloth.name==='waistcoat-rows')cloth.kind=SILK.test(n)||rank>1?'silk':'wool'
   if(far&&y>1905&&P('chest')?.type==='sprig')cloth={...cloth,kind:'wool'} // embroidered feast waistcoat
   m=y<1862?T.metal(mt(/brass|tin|silver|gilt|horn|bone|jet|steel/,HEX.brass)):R()<.35?{...cloth}:T.metal(mt(far?/silver|tin|brass|gilt/:/horn|jet|pearl/,far?HEX.silver:HEX.horn));if(coat&&cloth.name===coat.cloth.name&&c===coat.col&&y>=1885&&coat.metal)m={...coat.metal};lin=T.linen('#d2c6ac')}
  else if(id==='chest_laced_bodice'){const p=P('chest');cloth=o.knit||p?.type==='knit_figure'?(p?.type==='knit_figure'?{name:'faroe-knit',col:c,col2:p.col}:{name:'knit-fine',col:c}):p?.type==='floral'&&y>1940?{...T.print(p,c),kind:'wool'}:figured('chest',n==='camlet'||rank>2&&R()<.5?'silk':'wool')||(SILK.test(n)?T.silk(c):white(c)?T.linen(c,{smooth:1}):T.pick([[/madder|rust|pink|camlet|red/.test(n)&&y>1700?1.5:0,{name:'camlet',col:c}],[rank>1?1.5:.3,{name:'damask',col:c,figure:'sprig',year:y}]].concat([[5,{...T.wool(c)}]]))||T.wool(c))
   m=T.metal(o.closure==='lugs'||o.closure==='buttons'?mt(/silver|tin|gilt|brass/,HEX.silver):mt(/silver|tin|brass/,HEX.tin));lin=T.linen(white(col.neck||'')?col.neck:'#d2c6ac')}
  else if(id==='chest_gown'){cloth=figured('chest',SILK.test(n)?'silk':/stone|lilac|cotton|print|chintz/.test(n)?'linen':'wool')||(SILK.test(n)?T.silk(c):/stone|lilac_print|cotton|linen/.test(n)?T.linen(c,{smooth:1}):rank>2&&y>1619&&y<1800&&R()<(rank>3?.6:.3)?T.silk(c):rank>2?T.plain([[6,'broadcloth'],[y>1650?2:0,'camlet'],[y>1750?4:0,'worsted'],[y>1600&&rank>3?1.5:0,{name:'damask',year:y}]],c):T.wool(c))
   t=T.trim(trimCol,{ribbon:o.bow});const w=white(col.neck||'')?col.neck:'#e4dccb';lin={name:rank>2?'lawn':'linen',col:w,...(rank>2&&y>=1600?{lace:true}:{})}
   // The front of an open gown: the gown's own silk, a figured silk, or white linen; a stomacher is cut from trim, the filling of an open robe from linen.
   if(o.front==='stomacher'||o.front==='open_robe'){const own=R()<.5,alt=rank>2&&!own?T.plain([[y<1760&&y>1690?2:0,{name:'brocade-rococo'}],[2,'silk-plain'],[1,'satin']],'#ddd2bd'):own?{...cloth}:null;if(alt?.name==='brocade-rococo')Object.assign(alt,{col2:blend(c,'#a98f86',.5),col3:'#8b9079',col4:'#b59a6a'});if(o.front==='stomacher')t=alt||t;else if(alt)lin=alt}
   m=T.metal(mt(/silver|gilt|tin|brass/,HEX.silver))}
  else if(id==='chest_doublet'){cloth=/^velvet/.test(n)?T.silk(c):SILK.test(n)?T.plain([[2,'satin'],[2,'velvet'],[y>=1600?2:0,'damask'],[1,'taffeta']],c):T.wool(c);t=T.trim(trimCol);m=R()<(rank>2?.55:.25)?{...cloth}:T.metal(mt(/tin|horn|gilt|silver/,HEX.tin))}
  else if(id==='chest_buttoned_jersey'){const p=P('chest');cloth=p?.type==='knit_figure'?{name:'faroe-knit',col:c,col2:p.col}:{name:'knit-fine',col:c};t=T.trim(trimCol||blend(c,'#201e21',.4),{edge:1});m=T.metal(mt(/tin|brass|bone|silver/,HEX.tin))}
  else if(id==='chest_knit'){
   // A yoke knitted in the round: the figures sit on the shoulders only, in soft shades; the body is plain.
   if(o.round_yoke){const g=o.gauge_st_cm||5;cloth={name:'knit-fine',...T.inks(P('chest')||{col:lab(c).L>.7?'#5d6470':'#e1d9c8'},c),gauge:[Math.round(g*10),Math.round(g*13)]}}else cloth=T.knit(c,o.gauge_st_cm||3,P('chest'));t={name:(o.gauge_st_cm||3)>=10?cloth.name==='jersey'?'jersey':'knit-machine':'rib',col:c};m=T.metal(mt(/horn|pearl|silver/,HEX.horn))}
  else if(id==='chest_dress_bodice'){cloth=figured('chest',/silk/.test(n)?'silk':'dress')||(/silk/.test(n)?T.silk(c):/aniline/.test(n)?T.plain([[2,'halvylle'],[3,'worsted'],[2,'wool-muslin'],[rank>1?1.5:0,'taffeta']],c):T.plain(rank<2?[[y<1885?5:1.5,'halvylle'],[3,'worsted'],[y>1880?2:0,'serge'],[1,'wool-muslin']]:rank<3?[[2,'halvylle'],[4,'worsted'],[/black/.test(n)?1.5:0,'black-silk'],[1.5,'wool-muslin']]:[[5,'worsted'],[/black/.test(n)?2.5:0,'black-silk'],[1.5,'wool-muslin'],[y<1885?2:1,'taffeta']],c))
   const m0=mt(/jet|horn|black_silk|pearl/,null);m=!m0||R()<.4?{...cloth}:T.metal(m0);t=T.trim(trimCol)||(o.yoke&&o.yoke!=='none'||o.piping?(R()<.5?{...cloth}:{name:y<1930?'satin':'silk-plain',col:blend(c,'#262321',.5)}):undefined);lin=T.linen(white(col.neck||'')?col.neck:'#e4dccb',{fine:1})}
  else if(id==='chest_dress'){cloth=figured('chest',/^rayon|silk/.test(n)?'':y<1950&&!white(c)?'dress':'shirt')||(/^rayon|ivory/.test(n)?T.plain([[4,'silk-plain'],[2,'crepe'],[1,'satin']],c):/print|cotton/.test(n)||white(c)?T.linen(c,{smooth:1}):y<1960?T.plain([[4,'crepe'],[3,'worsted'],[2,'silk-plain'],[/black|navy|dark/.test(n)?1:0,'velvet']],c):y<1988?T.plain([[3,'crepe'],[3,'jersey'],[2,'poplin']],c):T.plain([[4,'jersey'],[2,'crepe'],[2,'poplin']],c))
   m=T.metal(mt(/pearl|horn|jet/,HEX.shell));t=T.trim(trimCol)}
  else if(id==='chest_blouse'){cloth=figured('chest',y<1950?'linen':'shirt')||(/silk/.test(n)?T.plain([[4,'silk-plain'],[1,'taffeta'],[1,'crepe']],c):/navy|uni_blue|blue_black|grey|black/.test(n)&&y<1962?T.plain([[3,'worsted'],[2,'serge'],[2,'wool-muslin']],c):y>1920&&!white(c)?T.plain([[3,'silk-plain'],[3,'poplin'],[2,'crepe']],c):T.linen(c,{smooth:1}))
   m=T.metal(mt(/pearl/,HEX.shell));t=T.trim(trimCol);lin={name:o.yoke==='lace'?(y<1865?'bobbin-lace':y<1936?'machine-lace':'bobbin-lace'):'lawn',col:white(c)?c:'#e9e4d8'}}
  else if(id==='chest_shirt'){const wild=P('chest');cloth=wild&&(wild.type==='check'&&(y>=1935)&&T.check(wild,c,'shirt')||figured('chest','linen'))||(o.placket==='starched_front'?T.linen(white(c)?c:'#ede8db',{stiff:.9}):/denim/.test(n)?{name:'denim',col:c}:/white_wool|^grey|grey_brown/.test(n)?T.plain([[3,'flannel'],[1,'twill']],c):/black_syn|navy|wine/.test(n)&&y<1965&&y>1850?T.plain([[2,'shirting'],[2,'flannel']],c):T.linen(c))
   if(cls==='clergy'&&/black/.test(n))cloth=T.plain([[1,'poplin'],[1,'shirting']],c);m=T.metal(y<1870?HEX.bone:mt(/pearl/,HEX.shell))}
  else if(id==='chest_pinafore'){cloth=o.material==='leather'?{name:'leather',col:/brown/.test(n)?c:'#4a3728'}:figured('chest','linen')||(nameOf(c)==='blue_check'?T.stripe({line_cm:.3,repeat_cm:.8,col:'#e9e4d8'},c,'linen')||T.linen(c):T.linen(c,{smooth:1,stiff:sex==='F'&&cls==='maid'?.4:0}));t=undefined;
   // An apron is worn over something: the dress (its colour stands in the trim list) or a small child's frock. The smith's shirt is the plain shift with its band.
   const uc=trimCol&&!white(trimCol)?trimCol:['#4c4842','#27364b','#4a3728'][Math.floor(R()*3)],uid=q.age<6?'chest_child_frock':y<1917?'chest_dress_bodice':'chest_dress';
   if(sex==='F'||child)under={id:uid,...(uid==='chest_child_frock'?{yoke_cm:5,gathers:.4,sleeve:'long'}:uid==='chest_dress'?{neck:'round',depth_cm:2,width_cm:14,shoulder:'natural'}:{closure:child?'back':'buttons',puff_cm:y>1891&&y<1899?6:y>1888&&y<1906?3:0}),cloth:T.plain([[y<1920?2:1,'worsted'],[y<1900?2:0,'halvylle'],[2,y<1915?'wool-muslin':'shirting']],uc),metal:T.metal(y<1930?HEX.jet:HEX.shell)};
   lin={name:y<1840?'bobbin-lace':y<1950?'broderie':'crochet',col:'#e9e4d8'}}
  else if(id==='chest_child_frock'){cloth=figured('chest','linen')||(white(c)&&!/wool/.test(n)?T.linen(c,{smooth:1}):y<1870?T.plain([[4,'twill'],[2,'homespun'],[2,'linen'],[1,'flannel']],c):y<1950?T.plain([[3,'worsted'],[3,'flannel'],[2,'shirting']],c):T.plain([[4,'shirting'],[2,'poplin'],[2,'corduroy']],c));m=T.metal(mt(/pearl|coral|tin|horn/,HEX.shell));lin=T.linen('#e4dccb',{fine:1})}
  else cloth=T.wool(c)
  if(under)out.push(under);body=under?{cloth:under.cloth,col:under.cloth.col,id:under.id}:{cloth,col:c,id};put(id,o,{cloth,trim:t,linen:lin,metal:m})}

 /* ---- neck ---- */
 if(on.neck){const{id,o,over}=on.neck,p=P('neck');let c=col.neck,n=nameOf(c||''),cloth,lin,t,m
  if(id==='neck_linen_band'){c=c||'#d2c6ac';cloth=body&&/chest_shirt|chest_blouse/.test(body.id)&&(white(body.col)||n===nameOf(body.col))?{...body.cloth}:n==='blue_check'?T.stripe({line_cm:.2,repeat_cm:.7,col:'#d2c6ac'},c,'linen')||T.linen(c):p&&(p.type==='stripe'?T.stripe(p,c,'linen'):p.type==='check'?T.check(p,c,'linen'):null)||rank>3&&y>1539&&white(c)&&R()<.7?{name:'lawn',col:c}:T.linen(c,{fine:(o.frill_cm||0)>0,stiff:rank>2?.3:0});lin=cloth
   t=o.edge==='blue'?{name:'broadcloth',col:/blue|indigo/.test(nameOf(trimCol||''))?trimCol:'#435b75'}:o.edge==='lace'?{name:LACE(y),col:'#e4dccb'}:o.edge==='embroidered'?{name:'braid',metal:false,col:trimCol&&!white(trimCol)?trimCol:far?'#2b2725':'#8f3f2e'}:undefined;if(t?.name==='braid'&&y<1600)t={name:'ribbon',col:t.col};m=T.metal(mt(/silver|tin|brass|bone/,HEX.tin))}
  else if(id==='neck_turned_collar'){
   // A soft collar is part of the shirt, or of the blouse; a stiff one was buttoned on and is white.
   const own=body&&/chest_shirt|chest_blouse|chest_dress$/.test(body.id)&&(o.starch||0)<.55&&(y>=1915||body.id!=='chest_shirt')&&(body.id!=='chest_dress'||!c||c===body.col);if(own){cloth={...body.cloth};c=body.col}
   else{c=c||'#e4dccb';const st=o.starch||0;cloth=p?.type==='stripe'&&(y>=1885||st<.5)&&T.stripe(p,c,'linen')||(n==='blue_check'?T.stripe({line_cm:.15,repeat_cm:.5,col:'#e9e4d8'},c,'linen'):null)||T.linen(c,{stiff:st,smooth:1})}
   lin=cloth;t=T.trim(trimCol&&!white(trimCol)?trimCol:undefined,{edge:1});m=T.metal(y<1870?mt(/silver|tin|brass/,HEX.silver):mt(/pearl|gilt|brass/,HEX.shell))}
  else if(id==='neck_falling_collar'){c=c||'#e4dccb';cloth=!white(c)?{name:y<1950?'velvet':'poplin',col:c}:o.edge==='lace'&&y>1865&&(o.depth_cm||0)<=4&&R()<.35?{name:'crochet',col:c}:T.linen(c,{sheer:(o.sheer||0)>.35,smooth:1,stiff:y>1590&&y<1690?.6:y>1870&&y<1930?.4:.2});lin=cloth;t=o.edge==='lace'?{name:y<1690?LACE(y):y<1840?'bobbin-lace':y<1870?'tulle-lace':y<1940?R()<.5?'machine-lace':'crochet':'bobbin-lace',col:c}:o.edge==='frill'?{name:'lawn',col:c}:undefined;m=T.metal(mt(/silver|tin|gilt/,HEX.silver))}
  else if(id==='neck_ruff'){c=c||'#e4dccb';cloth=y<=1960?{name:o.outer_d<24&&rank>3?'lawn':'starched',col:c}:{name:'linen',starched:1,col:c};lin=cloth;t=rank>3&&y<1640&&y>1569?{name:'point-lace',col:c}:undefined}
  else if(id==='neck_clergy_tabs'){c=c||'#ede8db';cloth=T.linen(c,{stiff:.8});lin=o.neckcloth?{name:'lawn',col:c}:cloth}
  else if(id==='neck_cloth'){c=c||'#d2c6ac';n=nameOf(c);const modern=y>=1925
   cloth=n==='blue_check'?T.check({size_cm:1.2,line_cm:.3,col:'#d2c6ac'},c,'linen')||T.linen(c):p&&(p.type==='dots'?T.dots(p,c):p.type==='sprig'||p.type==='floral'?T.print(p,c):p.type==='check'?T.check(p,c,SILK.test(n)?'silk':'linen'):p.type==='border'?T.square(p,c)||null:p.type==='stripe'?T.stripe(p,c,'silk')||T.stripe(p,c,'linen'):null)
    ||(white(c)?/white_wool/.test(n)?T.plain([[1,'flannel']],c,'twill'):T.linen(c,{fine:rank>1,smooth:1,stiff:y>1795&&y<1845&&rank>2?.3:0}):SILK.test(n)||rank>2||/black/.test(n)&&rank>1?modern?T.plain([[2,'silk-plain'],[1,'wool-muslin']],c,'silk-plain'):T.silk(c):modern?T.knit(c,4):T.plain(/black/.test(n)?[[y>1819?4:0,'wool-muslin'],[2,'black-silk'],[y<1820?2:.5,'silk-plain']]:[[2,'linen'],[y>1819?3:0,'wool-muslin'],[y>1849?2:0,'flannel'],[y>1799?1.5:0,'shirting'],[rank>1?2:0,'silk-plain']],c))
   if(p?.type==='border'){t={name:cloth.name,col:p.col};if(!D.cloth[cloth.name]||!('col2'in cloth))cloth.col2=undefined}
   if(o.lace)t={name:LACE(y),col:'#e4dccb'};lin=T.linen(white(c)?c:'#e4dccb',{fine:1});m=T.metal(mt(/silver|steel|tin|brass/,HEX.silver))}
  else if(id==='neck_shoulder_kerchief'){c=c||'#e4dccb';n=nameOf(c);const sh=(o.sheer||0)>.35
   cloth=p&&(/^(paisley|floral)$/.test(p.type)||p.type==='sprig'&&y>=1840||p.type==='border')&&T.square(p,c)||p&&(p.type==='check'?(R()<.5&&T.square(p,c))||T.check(p,c,'linen')||T.stripe({line_cm:p.line_cm,repeat_cm:p.size_cm,col:p.col,more:p.more},c,'linen'):p.type==='stripe'?T.pick([[1,'kerchief-stripe']])?{name:'kerchief-stripe',col:c,col2:p.col,col3:p.more?.[0]||blend(p.col,'#50647a',.6)}:T.stripe(p,c,'linen')||T.stripe(p,c,'silk'):p.type==='sprig'?T.print(p,c,SILK.test(n)?'silk':''):null)||(!p&&!sh&&(!white(c)||rank>0&&R()<.3)?T.square(null,c):null)
    ||(white(c)&&!/silk/.test(n)?/wool/.test(n)?T.plain([[2,'wool-muslin'],[1,'flannel']],c,'twill'):T.linen(c,{sheer:sh,fine:1,smooth:1}):SILK.test(n)?T.silk(c):T.plain(/black/.test(n)?[[y>1819?4:0,'wool-muslin'],[3,'silk-plain'],[1,'crepe']]:[[y>1819?3:0,'wool-muslin'],[2,'linen'],[rank>1?2:y>1739?1:0,'silk-plain'],[y<1820?.6:0,'camlet']],c))
   if(p?.type==='border'&&!cloth.col2){t={name:cloth.name,col:p.col};o.border_cm??=r2((p.inset_cm||2.5)+(p.line_cm||.5))}if(o.fringe_cm)t??={name:SILK.test(n)?'silk-plain':'wool-muslin',col:c};if(t&&!q.lives(t.name))t.name='linen';m=T.metal(mt(/silver|tin|gilt|brass/,HEX.silver))}
  else if(id==='neck_dress_stand'){const own=body?{...body.cloth}:T.plain([[1,'worsted']],'#26221f'),w=c&&white(c)?c:'#e9e4d8';cloth=own;lin={name:o.edge==='lace'?y<1865?'tulle-lace':y<1936?'machine-lace':'bobbin-lace':o.edge==='white_frill'?'lawn':'starched',col:w};if(lin.name==='starched'&&y>1960)lin.name='poplin';t=lin;m=T.metal(mt(/jet|gilt|silver|pearl/,HEX.gilt))}
  else if(id==='neck_sailor_collar'){c=c||'#1c2236';cloth=white(c)?T.linen(c,{smooth:1}):lab(c).L>.42?T.plain([[1,'shirting']],c):T.plain([[2,'serge'],[2,'worsted'],[y>1880?1:0,'shirting']],c);t={name:'ribbon',col:white(c)?'#28345c':'#e9e4d8'};lin=body?{...body.cloth}:T.linen('#e9e4d8');on.tieCloth={name:'black-silk',col:'#2c2923'}}
  else cloth=c?T.linen(c):undefined
  put(id,o,{cloth,linen:lin,trim:t,metal:m,...(on.tieCloth&&id==='neck_sailor_collar'?{tie:on.tieCloth}:{}),...(id==='head_brimmed_hat'&&typeof o.trim==='string'&&o.trim!=='none'?{ornament:o.trim}:{})})
  if(over){const c=col.tie||'#2c2923',p=P('tie'),w=over.o;let tie
   if(white(c))tie={name:y<1800?'lawn':'shirting',col:c};else if(!p||p.type==='plain')tie=/knit/.test(w.kind)?{name:'knit-fine',col:c}:y<1905&&/black/.test(nameOf(c))?T.plain([[3,'black-silk'],[2,'satin'],[2,'grosgrain']],c):{name:'tie',year:y,style:y>=2000?'grain':'plain',col:c}
   else{const style=p.type==='dots'?'dots':p.type==='floral'?y<1965?'panel':'paisley':p.dir==='h'?'narrow-stripe':y<1926?(p.line_cm||.2)<.25?'rep-small':'regimental':y<1948?'regimental':y<1968?R()<.5?'bars':'narrow-stripe':y<2004?'club':'fine-stripe';tie={name:'tie',year:y,style,col:c,col2:p.col,...(p.more?.[0]?{col3:p.more[0]}:{col3:blend(p.col,c,.35)})}}
   put(over.id,w,{cloth:tie})}}

 /* ---- jewellery, chains, glasses ---- */
 for(const{id,o}of on.extra){let m,cloth
  if(id==='extra_brooch'){m=T.metal(o.kind==='oval'?mt(/gilt|jet|silver/,HEX.gilt):mt(/silver|gilt|brass|tin|jet/,far?HEX.silver:y<1850?HEX.silver:HEX.gilt));if(o.kind==='sprig')cloth={name:'ribbon',col:'#4b5a3a'};else if(o.kind==='oval')cloth=draw(R,[[2,{name:'jet',col:'#1f1e1f'}],[1.5,{name:'glass',col:'#5b3036'}],[1,{name:'glass',col:'#8c7a5a'}],[1,{name:'mother-of-pearl',col:'#d3cdbd'}]])[1]}
  else if(id==='extra_necklace'){m=T.metal(mt(/gilt|silver|brass/,o.kind==='gold_loops'?HEX.gilt:HEX.silver));cloth=o.kind==='pearls'?{name:y<1700?'bone':'mother-of-pearl',col:'#d8d1c0'}:o.kind==='beads'?mt(/coral/)?{name:'glass',col:HEX.coral}:draw(R,[[3,{name:'glass',col:HEX.coral}],[2,{name:'glass',col:'#6b3a2c'}],[2,{name:'glass',col:'#33465a'}],[y>1850?2:0,{name:'jet',col:HEX.jet}]])[1]:o.kind==='cord'?{name:y<1900?'velvet':'ribbon',col:mt(/black_silk/)||'#2c2923'}:undefined}
  else if(id==='extra_watch_chain')m=T.metal(mt(/gilt|silver|steel/,rank>1?HEX.gilt:HEX.silver))
  else if(id==='extra_glasses'){const rim=o.rim;m=rim==='horn'?T.metal(HEX.horn):rim==='acetate'||rim==='half'?{name:y>=1930?'plastic':'celluloid',col:y>=1960&&R()<.55?'#26221f':'#4a3728'}:T.metal(mt(/silver|steel/,y<1750?HEX.horn:R()<.3?HEX.gilt:HEX.steel));if(m.name==='plastic'&&rim==='horn')m={name:'celluloid',col:'#5e4633'};if(m.name==='celluloid'&&!q.lives('celluloid'))m={name:'plastic',col:m.col}}
  else if(id==='extra_earrings')m=T.metal(mt(/gilt|silver|pearl|jet/,HEX.gilt))
  else m=T.metal(metals[0]||HEX.silver)
  put(id,o,{metal:m,cloth})}

 /* ---- head ---- */
 if(on.head){const{id,o}=on.head,p=P('head');let c=col.head||'#2b2725',n=nameOf(c),cloth,t=T.trim(trimCol),lin,m=T.metal(mt(/silver|tin|brass|gilt/,HEX.silver)),more={}
  switch(id){
   case'head_hood':cloth=T.wool(c);t=undefined;break
   case'head_brimmed_hat':cloth={name:/uni_|grey/.test(n)&&rank<2&&y<1500?'vadmal':'felt',col:c};t=o.band==='metal_lace'?{name:y<1600?'satin':'braid',col:mt(/brass|gilt|silver|tin/,HEX.brass)}:o.band==='none'?undefined:trimCol&&!white(trimCol)?{name:'ribbon',col:trimCol}:{name:y>=1800?'grosgrain':o.band==='cord'?'twill':'ribbon',col:blend(c,'#1f1c1a',.5)};break
   case'head_skullcap':cloth=o.material==='skin'?{name:/fur/.test(n)?'fur':'leather',col:c}:o.material==='fur'?{name:'fur',col:/fur/.test(n)?c:'#5e4632'}:o.material==='knit'?{name:'knit',col:c,gauge:[26,34]}:SILK.test(n)?T.silk(c):T.wool(c);t=(o.fur_cm||0)>0?{name:'fur',col:/fur/.test(nameOf(trimCol||''))?trimCol:'#5e4632'}:o.piping===false?undefined:t||{...cloth,col:blend(c,'#1f1c1a',.35)};break
   case'head_stocking_cap':cloth=p?.type==='stripe'?{name:'knit-chart',col:c,col2:p.col,gauge:[28,36],chart:capChart(p)}:{name:'knit',col:c,gauge:[28,36]};t=p?.type==='stripe'&&!trimCol?{name:'knit',col:p.col,gauge:[28,36]}:trimCol?{name:'knit',col:trimCol,gauge:[28,36]}:undefined;break
   case'head_huva':{const red=/madder|red|cochineal/.test(n)||p&&/madder|red/.test(nameOf(p.col));cloth=red?{name:'faroe-cap-red',col:/madder|red/.test(n)?(p&&!/madder/.test(nameOf(p.col))?blend(p.col,'#1f1c1a',.25):'#25262f'):c,col2:/madder|red/.test(n)?c:p.col}:{name:'faroe-cap-blue',col:'#201e22',col2:/indigo|blue/.test(n)?c:'#33445c'};break}
   case'head_peaked_cap':cloth=o.crown_shape==='eight_panel'||o.crown_shape==='soft'&&y>1885&&cls!=='uniform'&&cls!=='soldier'?T.wool(c):T.plain([[4,'broadcloth'],[y>1920?4:0,'serge'],[y>1950?4:0,'worsted']],c);if(o.badge==='ribbon_text')t={name:'ribbon',col:'#1c1b20'};else if(trimCol&&groupOf(trimCol)!=='metal')t={name:y<1950?'broadcloth':'worsted',col:trimCol};more.visor={name:'leather',col:'#1f1c1a'};m=T.metal(mt(/brass|gilt|silver|steel|tin/,HEX.brass));break
   case'head_veil':cloth=T.linen(c,{fine:1,smooth:1});if(rank>2&&cloth.name==='linen'&&R()<.6)cloth={name:'lawn',col:c};lin=T.linen(white(c)?c:'#e4dccb',{smooth:1});t=(o.lace_cm||0)>0?{name:y>=1600?LACE(y):'lawn',col:c}:undefined;break
   case'head_klut':cloth=p?.type==='check'&&(T.check(p,c,'linen')||T.stripe({line_cm:p.line_cm,repeat_cm:p.size_cm,col:p.col},c,'linen'))||T.linen(c,{smooth:1,stiff:(o.gloss||0)>.35?.6:0});break
   case'head_skaut':cloth=T.linen(c,{stiff:.8});lin=cloth;t=trimCol?{name:'ribbon',col:trimCol}:undefined;break
   case'head_soft_cap':cloth=p&&T.print(p,c)||(white(c)?T.linen(c,{fine:rank>1||y>1700,smooth:1}):T.wool(c));lin=o.lace?{name:y<1690?LACE(y):y>1815&&y<1935&&R()<.5?'tulle-lace':'bobbin-lace',col:white(c)?c:'#e4dccb'}:{name:'lawn',col:white(c)?c:'#e4dccb'};t=trimCol&&!white(trimCol)?{name:'ribbon',col:trimCol}:undefined;break
   case'head_bindmossa':cloth=p?.type==='floral'||o.work==='flowers_large'?T.pick([[1,{name:'cap-silk',style:'spray',col:c}]]):p?.type==='sprig'||o.work==='chain_small'?T.pick([[2,{name:'cap-silk',style:'small',col:c}],[y>1838?2:0,{name:'cap-silk',style:'tone',col:c}]]):o.work==='damask'?{name:'damask',col:c,figure:'small',year:y}:null;cloth=cloth||T.plain([[2,'black-silk'],[1,'satin'],[1,'taffeta']].map(([w,k])=>[k==='black-silk'&&!/black/.test(n)?0:w,k]),c);if(SILK.test(n)&&!/black/.test(n)&&/satin|taffeta/.test(cloth.name)&&R()<.4)cloth={name:'damask',col:c,figure:'small',year:y};lin=T.pick([[4,'stycke'],[1,'net'],[1,'bobbin-lace']]);lin.col='#e9e4d8';t={name:'ribbon',col:trimCol||c};break
   case'head_kysi':cloth=p?T.print(p,c,SILK.test(n)&&y>1769?'silk':y>=1780?'':'wool')||T.wool(c):SILK.test(n)?/black/.test(n)&&R()<.5?{name:'damask',col:c,figure:'small',year:y}:T.silk(c):T.plain([[2,'damask'],[2,'broadcloth'],[y>=1740&&y<1850?1:0,'camlet']],c);if(cloth.name==='damask'){cloth.figure='small';cloth.year=y}t={name:'ribbon',col:trimCol||'#33415a'};lin={name:y>=1820&&R()<.5?'tulle-lace':'lawn',col:'#e9e4d8'};if(lin.name==='tulle-lace'&&!q.lives('tulle-lace'))lin.name='bobbin-lace';break
   case'head_round_bonnet':cloth=rank>2&&R()<.4?{name:'velvet',col:c}:{name:far?'felt':R()<.5?'felt':'broadcloth',col:c};t=/^fur/.test(nameOf(trimCol||''))?{name:'fur',col:trimCol}:t;break
   case'head_band_cap':cloth=SILK.test(n)?R()<.35?{name:'velvet',col:c}:T.silk(c):T.wool(c);{const k=trimCol||p?.col||'#8f3f2e';t=p?.type==='check'&&(T.pick([[1,{name:'silk-tartan',col:k}]])||T.check({...p,col:'#d2c6ac'},k,'linen'))||T.plain([[rank>1?3:1,'silk-plain'],[2,'camlet'],[2,'wool-muslin']],k,'silk-plain')}lin=T.linen('#e4dccb',{fine:1,smooth:1});break
   case'head_kerchief':cloth=(p||!white(c)&&(SILK.test(n)||/yellow|rust|turkey|blue_check|red/.test(n))&&R()<.75)&&T.square(p||null,c,{head:1})||(n==='blue_check'?T.check({size_cm:1.2,line_cm:.3,col:'#d2c6ac'},c,'linen'):null)||(SILK.test(n)?T.silk(c):white(c)?/wool/.test(n)?T.plain([[1,'wool-muslin']],c,'flannel'):T.linen(c,{smooth:1}):y>=1946&&R()<.5?T.square(null,c,{head:1}):null)||T.plain([[4,'wool-muslin'],[2,'twill'],[1,'flannel'],[y>1938?3:0,'shirting']],c);t=(o.fringe_cm||0)>0?{name:SILK.test(n)?'black-silk':'wool-muslin',col:c}:o.border==='lace'?{name:y>=1865&&y<1936?'machine-lace':'bobbin-lace',col:SILK.test(n)||/black/.test(n)?'#262321':'#e4dccb'}:o.border==='dense_stripe'?{...cloth}:o.border&&o.border!=='none'?{name:cloth.name,col:p?.col||blend(c,white(c)?'#4c4842':'#d2c6ac',.4)}:undefined;if(t&&t.name==='wool-muslin'&&!q.lives('wool-muslin'))t.name='twill';break
   case'head_stavnhetta':cloth=T.plain([[3,'vadmal'],[2,'broadcloth']],c);t={name:'braid',metal:false,col:blend(c,'#1a1818',.55)};break
   default:cloth=T.wool(c)}
  put(id,o,{cloth,trim:t,linen:lin,metal:m,...more})}
 if(far)for(let i=0;i<out.length;i++){const w=out[i];if(w.id==='outer_shawl'&&w.arrange==='crossed')out[i]={id:'outer_wrap',make:'crossed',width_cm:20,border_cm:w.border_cm?3:0,fringe_cm:Math.max(6,w.fringe_cm||0),cloth:w.cloth,...(w.trim?{trim:w.trim}:{})}}/* Faroes: a folded shawl close round the neck, crossed on the breast, its ends under the apron band */
 return out.map((w,i)=>[layerOf(w),i,w]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2])}

/* ------------------------------------------------------------------ hair: the wardrobe's words -> the styles that exist
   Heads of hair are described by length, parting and combing direction; the makers have a style for every fashion. The year decides between styles that share a description. */
const SIDE={left:1,right:-1,centre:0}
function hairOf(R,h,q,head){const{y,age,sex,region,cls,rank}=q,{id,o}=h,far=region==='faroe',part=o.part in SIDE?SIDE[o.part]:undefined,wave=o.wave??o.curl,s=(style,x={})=>({style,...Object.fromEntries(Object.entries(x).filter(([,v])=>v!==undefined))}),n2=(v,a,b)=>r2(clamp(v,a,b))
 /* what an outfit says of the hair itself holds, whatever the cut is called in the end: its colours, how far it may have gone back from brow and temples, how much it curls */const own=v=>{if(o.col&&!v.col&&!/^h_/.test(id))v.col=o.col;const k=Object.fromEntries(['high_max','temples_max','coil'].filter(n=>o[n]!=null).map(n=>[n,o[n]]));return Object.keys(k).length?{...v,own:k}:v}
 return own(sex==='M'?men():women())
 function men(){
  if(age<3)return s('infant')
  const boy=age<14,len=o.length_cm??6
  if(id==='hair_plaits')return y<1855&&far?s('plaited',{front:q.married&&age>28?0:draw(R,[[3,0],[1,1],[1,-1]])[1]}):s(boy?'boybowl':'country')
  if(id==='hair_dressed_18c'){const powder=o.powder!==undefined?n2(o.powder,0,1):undefined
   if(o.kind==='full_bottom')return y>=1678&&y<1735?s('fullwig',{powder:powder??.1}):y>=1735?s('bobwig',{powder:powder??.3,neat:.2}):s('long1650',{length:1.12,curl:.35})
   if(o.kind==='bob_wig')return y>=1708?s('bobwig',{powder:powder??.4,rows:clamp((o.rolls||0)+(o.rolls>=3?0:1),2,4),neat:o.rolls>=3?.95:o.rolls>=2?.6:.15}):s('fullwig',{powder:powder??.2,length:.8})
   if(boy)return s(y>=1720?'tied':'country',{length:.9})
   if(!o.wig&&(!o.rolls||y<1735)||y>1805)return y>=1715&&y<=1815?s('tied',{ribbon:'#1d1b1d'}):s('countryback')
   return s('queue',{powder:powder??(o.wig?.5:.05),rows:clamp(o.rolls||1,1,3),own:o.wig?undefined:true,ribbon:'#1d1b1d'})}
  if(id==='hair_crop'){if(!q.old&&(boy||y<1995))return y<1840?s('boybowl',{length:.7}):s('cropped',{length:n2((o.length_cm||.6)/.6,.5,1.6)});return s(o.length_cm<=.5&&R()<.4&&age>30?'shaved':'buzz')}
  if(id==='hair_bob')return y<1925?s('boybowl'):y<1960?s('boyside'):y<1990?s('fringe1966',{length:.95}):s('crop1995',{length:1.2})
  if(id==='hair_long_loose'||id==='hair_under_cap'){
   if(y<1545&&q.full&&!boy&&len>=9)return o.fringe_cm>0?s('pageboy',{length:n2(.7+len*.025,.85,1.1),wave:wave??.5}):s(len<13&&R()<.45?'locks1830':'long1650',{length:n2(.38+len*.011,.42,.7),wave:wave??.5});
   if(y<1545)return s((o.fringe_cm||0)>0||part===undefined&&len<=5?boy?'boybowl':'bowl':'pageboy',{length:n2(.82+len*.035,.8,1.2)})
   if(y<1605)return s(boy&&len<6?'boybowl':'reformation',{length:n2(.9+(len-3)*.05,.9,1.3)})
   if(y<1690){if(boy&&(len<6||rank<3))return y<1650||len<6?s('boybowl',{length:n2(.85+len*.03,.9,1.15)}):s('country',{length:n2(.8+len*.02,.8,1.05)});const l=rank>2||wave>=.4?n2(.55+len*.042,.6,1.1):n2(.5+len*.035,.55,.9);return rank<3&&y>=1645&&wave<.4?s(part===undefined?'countryback':'country',{length:n2(.8+len*.03,.85,1.3),curl:wave?r2(wave*.6):undefined}):s('long1650',{length:l,curl:wave?r2(wave*.5):undefined})}
   if(y<1890||far&&y<1910){if(boy&&len<5&&o.part!=='left')return s('boybowl');if(o.part==='left'&&y>=1836)return s(boy?'boyside':'side1860',{length:1.1,curl:.2});if(part===undefined&&y>=(far?1880:1862))return s('back1870',{length:n2(.9+len*.04,1,1.3)});if(rank>2&&y<(wave>=.3?1792:1730)&&len>=8)return s('long1650',y<1730?{length:n2(.55+len*.04,.7,1.1)}:{length:n2(.3+len*.03,.55,.9),curl:r2(wave),wave:.8});return s(part===undefined?'countryback':'country',{length:n2(.74+len*.042,.8,1.3),curl:wave?r2(wave*.6):undefined,part})}
   if(y<1964)return s(boy?'boyside':'side1900',{length:1.2})
   if(y<1984)return y>=1967?s('long1975',{length:n2(.78+len*.045,.75,1.2),part:R()<.7?1:-1})/* the photographs of 1974 have a side parting and the hair swept over the brow */:s('fringe1966')
   if(y<1994)return s('eighties');if(y<2005)return s('curtains');return s(len>2?'long2015':'textured',{length:len>2?undefined:1.15,curl:o.curl})}
  // hair_short: by decade, then by the way it is combed.
  const c=o.comb||'side',top=o.top_cm||5,burns=o.sideburn_cm!==undefined?n2(7.25-o.sideburn_cm*.085,6.78,7.25):undefined,L=(base,k=.05)=>n2(1+(top-base)*k,.75,1.25),w=wave!==undefined?n2(wave,0,1):undefined
  if(boy){if(y<1838)return s(y>=1796&&(c==='forward'||c==='tousled')&&top<7?'brutus':'boybowl',{length:y>=1796&&c!=='up'?.9:undefined});if(y<1963)return s(c==='fringe'&&y<1930?'boybowl':c==='up'?'cropped':'boyside',{part:c==='fringe'||c==='up'?undefined:part,length:c==='up'?1.6:c==='fringe'&&y>=1930?1.1:undefined})
   if(y<1974)return c==='fringe'?s('fringe1966',{length:o.ear_cover>.5?1.12:.9}):c==='up'?s('cropped',{length:1.6}):s('boyside',{part});if(y<1985)return c==='fringe'?s(o.ear_cover>.5?'long1975':'fringe1966',{length:.9}):s('top1965',{length:.9});if(y<2000)return s(c==='curtains'?'curtains':c==='fringe'||c==='forward'?R()<.5?'crop1995':'fringe1966':'top1965',{length:c==='side'?.85:undefined});return s(c==='forward'||c==='fringe'?'crop1995':c==='up'||c==='tousled'?'textured':'short2010',{part:c==='side'?part:undefined})}
  if(q.old)return s('brutus',{length:n2(.62+top*.05,.78,1),flat:c==='forward'?n2(1.6-top*.2,0,1):undefined,lift:c==='up'?n2(.5+top*.12,0,1):undefined}) // cropped and combed forward, as Greeks and Romans wore it; the cut of 1800 was made after theirs
  if(y<1538)return q.full/* Italy and Constantinople: short, but full and waved, not a bowl */?s(R()<.6?'brutus':'reformation',{length:n2(.86+top*.05,.95,1.2),wave:w??n2(.25+R()*.45,0,1),gloss:o.gloss}):s('bowl',{length:n2(.62+top*.05,.7,.95)});if(y<1645)return s('reformation',{length:c==='up'?.8:n2(.72+top*.05,.8,1.1)});if(y<1788)return s('countryback',{length:.82})
  if(y<1822)return s(top>=8||o.ear_cover>.8&&rank<3?'country':'brutus',{length:o.ear_cover>.8&&rank<3?.86:n2(.8+(o.ear_cover||.3)*.3,.8,1.15),wave:c==='tousled'?.8:undefined})
  if(y<1846)return c==='forward'?s('brutus',{length:1.05}):s(R()<.7?'locks1830':'side1860',{part,length:L(8)});
  if(y<1886){if(c==='back')return s(y>=1862?'back1870':'side1860',{length:L(7),part});if(c==='up')return s(y>=1876?'cropped':'side1860',{length:y>=1876?2.2:.85});if(c==='forward')return s('brutus',{length:1.05});return s(part===0?'centre1860':'side1860',{part:part||undefined,length:n2(.8+(o.ear_cover??.4)*.35,.8,1.12),wave:w})}
  if(y<1922){if(c==='back')return y<1916||age>55?s('back1870',{length:.9}):s('back1930');if(c==='up')return s('cropped',{length:2.2});if(c==='fringe'||c==='forward')return s('cropped',{length:1.8});return s(part===0?'centre1900':'side1900',{part:part||undefined,wave:w,shine:o.gloss>.25?.2:undefined})}
  if(y<1943)return age>58&&c==='side'?s('side1900',{part}):s(c==='back'?'back1930':(o.gloss||0)>.3?'slick1930':'side1900',{part:c==='back'?undefined:part,wave:w})
  if(y<1966)return s(c==='back'?'back1930':'side1950',{part:c==='back'?undefined:part,wave:c==='quiff'?.5:w,length:c==='quiff'?1.12:undefined})
  if(y<1985){if(c==='fringe')return s('fringe1966',{length:n2(.9+(o.ear_cover||0)*.3,.9,1.1),burns});if((o.ear_cover||0)>=.45&&y>=1968)return s('long1975',{length:n2(.62+o.ear_cover*.45,.75,1),burns,part:part||1});return s(c==='back'&&age>50?'back1930':'top1965',{part:c==='back'?undefined:part,burns,wave:w})}
  if(y<1994){if(c==='curtains')return s('curtains');if(age>=55||top<7)return s('top1965',{part,burns});return s('eighties',{wave:w,part:c==='back'?undefined:part})}
  if(c==='curtains')return s('curtains');if(c==='fringe'||c==='forward')return s('crop1995');if((c==='up'||c==='tousled')&&y>=1998)return s('textured',{length:c==='up'?.9:1.05})
  return s((o.side_cm||2)<.8&&y>=2009?'undercut':'short2010',{part:c==='back'?undefined:part,length:c==='back'?.85:undefined})}

 function women(){const capped=!!head,len=o.length_cm,fr=(o.fringe_cm||0)>0||o.fringe===true||undefined,RIB=['#8f3f2e','#6e3327','#435b75','#2b2725','#4f6241','#8f7a45']
  // Hair ribbons came out of the same drawer as the trimming and the cap.
  const drawer=[q.col?.trim,q.col?.head,q.col?.neck].filter(c=>c&&!white(c)&&lab(c).L<.7),rib=()=>drawer.length&&R()<.8?drawer[Math.floor(R()*drawer.length)]:draw(R,RIB,()=>1)
  if(age<2.6)return s('w-wisps',{density:n2(.5+age*.2,.5,1)})
  // Small girls before our own time had their hair cut like their brothers'.
  if(age<6&&y<1920&&/loose|short|bob|crop/.test(id)&&(len??3)<6)return y<1650||fr?s('boybowl',{length:n2(.95+(len||0)*.03,.9,1.1)}):s('country',{length:n2(.84+(len||0)*.03,.84,1),curl:o.curl?r2(o.curl*.6):undefined})
  if(id==='hair_under_cap'){const f=o.front_cm||0,kysi=/kysi|round_bonnet|skullcap|stavnhetta/.test(head?.id||'')
   if(!capped)return s('w-country')
   if(kysi||f>3.5)return y<1860&&far&&age<30&&R()<.5?s('w-plaits',{front:0,length:n2(1.8+R(),1.8,2.8),part:0,ribbon:rib()}):s('w-country',{part:0,ears:.1});if(f<=.05)return s('w-hidden',{show:0});if(f<1.2)return s('w-hidden',{show:n2(f*.55,.15,.7)});if((o.roll||0)>.3&&y>=1712&&y<1790)return s('w-1750',{curls:false});return s('w-cap',{part:o.part==='none'?false:0})}
  if(id==='hair_crop')return y<1955?s('w-girl-bob',{length:-.05}):s('w-pixie',{length:.5})
  if(id==='hair_ribbon_ring'){const a=rib();return s('w-crown-plait',{bands:[a,R()<.6?'#d2c6ac':rib()],size:n2(.18+(o.ring_cm||2.5)*.04,.22,.34)})}
  if(id==='hair_plaits'){const l=n2((len||28)/10,1.2,3.6),band=o.band==='thin_black'?'#2b2725':o.bow_cm>6?draw(R,['#e4dfd2','#2b2b38','#d8d2c3'],()=>1):y<1870?rib():y<1930?draw(R,['#26262b','#26262b','#5b2b35','#33415a'],()=>1):y<1985?draw(R,['#a63a35','#3f5f86','#e6e2d8','#26262b'],()=>1):false
   if(o.arrange==='crown')return s('w-crown-plait',o.band==='ribbon'&&y<1870?{bands:[rib(),'#d2c6ac']}:{});if(o.arrange==='looped')return s('w-plaits',{looped:true,ribbon:band,length:2.6,part:0})
   if(o.arrange==='ponytail')return y<1946?s('w-girl-loose',{ribbon:'#26262b',length:1.4}):s('w-ponytail',{length:n2(l,1.4,2.4),fringe:fr,at:age<20&&y<1970?'high':y>=2010&&R()<.4?'low':'mid',part:o.part==='centre'?0:undefined})
   if(o.arrange==='top_knot')return y<1990?s('w-knot',{knot:'top'}):s('w-bun',{at:'high',mess:.6})
   return s('w-plaits',{front:o.plaits===1?0:draw(R,[[3,0],[3,1],[2,.5]])[1],length:l,ribbon:band,...(o.bow_cm>1?{bowSize:n2(o.bow_cm*.1,.42,1.2)}:{}),fringe:fr,part:o.part==='centre'?0:undefined})}
  if(id==='hair_side_curls'){if(y<1720)return s('w-1650',{curls:n2(.25+(o.drop_cm||7)*.05,.4,.85)});if(y<1824)return s('w-empire',{curls:true});return y<1843?s('w-1830',{side:'curls',tall:n2((o.topknot_cm||3)/12,.15,.7)}):s('w-1850',{loops:true})}
  if(id==='hair_piled'){const powder=(o.powder||0)>.2||undefined,orn=o.ornament==='ribbon'?{band:'#9a7577'}:{}
   if(y<1640)return y>=1560&&(o.height_cm||0)>=3?s('w-pompadour',{full:n2((o.height_cm-2)/14,.12,.5),wave:.12,part:false}):s('w-knot',{part:false,ears:0,knot:'low'});if(y<1715)return s('w-1700',{tall:n2((o.height_cm||3)/11,.2,.75),side:R()<.5?'right':'left'});if(y<1768)return s('w-1750',{curls:!!o.side_rolls,part:false,powder});if(y<1786)return s('w-1780',{tall:n2((o.height_cm||4)/13,.15,.75),rolls:clamp(o.side_rolls??1,0,3),powder});return s('w-hedgehog',{tall:n2((o.height_cm||4)/13,.2,.7),long:R()<.6,powder})}
  if(id==='hair_pinned_high'){const roll=o.roll_cm||2;if(y<1896&&o.fringe==='frizz'||y<1894)return s('w-1890',{curl:n2(.3+roll*.2,.3,.75),knot:o.knot==='nape'?'low':'high'});if(y<1915)return s('w-pompadour',{full:n2(.08+roll*.13,.15,.65),part:o.part==='centre'?0:o.part==='side'?.5:undefined,wave:n2(.35+(o.loose||.2)*.5,.3,.7)});return s('w-1915',{part:.5})}
  if(id==='hair_parted_bun'){const ears=n2(o.ear_cover??.4,0,1),p=o.part==='none'?false:part===undefined?0:part*.6,size=o.knot_cm?n2(.12+o.knot_cm*.022,.2,.36):undefined
   if(y<1796)return s('w-country',{part:p,ears});if(y<1840)return o.knot==='crown'?s('w-knot',{knot:'high',part:p,ears}):s('w-country',{ears,part:p})
   if(y<1867&&ears>=.55)return s('w-1850',{ears});if(y<1882&&(o.volume||0)>.2)return s('w-1870',{top:R()<.6?'plait':'coil',long:false})
   if(y>=1911&&y<(age<45?1929:1937)&&(o.wave||0)>=.3)return s('w-1915',{wave:n2(o.wave,0,1),part:p===false?undefined:p,ears});if(y>=1896&&y<1916&&(o.volume||0)>=.35&&age<55)return s('w-pompadour',{part:0,full:.28,knot:o.knot==='crown'?undefined:'low'})
   if(y>=1911)return s('w-knot',{knot:o.knot==='crown'?'high':o.knot==='nape'?'nape':'low',part:p,ears:n2(ears*.8,0,1),wave:o.wave,size});return s('w-country',{knot:o.knot==='crown'?'high':o.knot==='nape'?'nape':'low',ears:ears>.35&&y>1885?.3:ears,part:p,size,tight:o.volume>.2?.5:undefined})}
  const girl=age<14,wv=wave!==undefined?n2(wave,0,1):undefined,bl=len!==undefined?n2(len/10+.02,-.15,.75):undefined
  if(id==='hair_long_loose'){const L=n2((len||10)/10,.3,3)
   if(y<1967){const band=o.band&&o.band!=='none'?(o.band==='thin_black'?'#2b2725':rib()):undefined
    if(y>=1866&&y<1930&&L>1)return s('w-girl-loose',{ribbon:o.band==='ribbon'?draw(R,y<1896?['#26262b','#3a2a24','#5b2b2f','#2b2b38']:['#e4dfd2','#e4dfd2','#2b2b38','#8c3a34'],()=>1):false,length:n2(L*.65,1,1.7),bowSize:y<1896?n2(.36+R()*.14,.36,.50):n2(1.0+R()*.5,1,1.5),bowAt:R()<(y<1896?.12:.6)?'top':'side',...(y<1896?{bowLift:-.03,low:1,part:fr?undefined:0,wave:.28,fringeKind:fr?'straight':undefined}:{}),fringe:fr});if(L<.5)return s('w-girl-bob',{fringe:fr??false,length:n2(L*.4,-.05,.3)});return s('w-long',{length:L,part:0,front:girl||y>1550?.35:.55,wave:n2((o.curl??.2)*1.1,.1,.5),tips:'in',layers:.1,volume:.35,band})}
   if((o.layers||0)>=.55&&L<=1.3)return y<1980?R()<.45?s('w-feathered',{length:n2(L*.8,.5,1),part:(part||1)*.5}):s(R()<.5?'now-layers':'now-shag',{length_cm:n2(22+L*7,25,34)/* to the collar or the shoulder, so that neck and collar are seen */,part:part===-1?'right':part===0?'centre':'left',fringe:part===0?'curtain':R()<.7?'curtain':'wispy'})/* flicked back, or cut in layers with a parted fringe */:y<1995?s('w-1985',{length:n2(L*.9,.6,1),curl:.35,fringe:fr}):s(y<2000?'w-feathered':'w-long',{length:L,part:part===undefined?undefined:part*.5,layers:.5})
   return s('w-long',{length:L,part:part===undefined?false:part*.55,fringe:fr,sweep:fr&&y>=1998&&y<2015?.7:undefined,wave:n2(o.curl||0,0,.6),layers:o.layers??(y>=1962&&y<1976?.18:undefined),volume:y>=1962&&y<1976?.2:.4,...(y>=1962&&y<1976?{front:.14,behind:R()<.7?(R()<.5?1:-1):undefined}:{front:y<1976?.3:.5})})}
  if(id==='hair_set'){const lift=o.crown_lift_cm||0;if(age>=66&&y>=1953&&y<2000||age>=58&&y>=1955&&y<1998)return s('w-grey-perm',{tight:n2((o.curl||.7)*1.05,.5,.9)});if(y<1939)return s('w-1930',{wave:n2((o.curl||.5)*1.3,.4,.85),curls:o.length_cm>1?14:10,part:.7});if(y<1948&&(o.front_roll_cm||0)>=2)return s('w-1940',{roll:n2((o.front_roll_cm||2)*.16,.25,.75),length:n2(.15+(len||4)*.05,.25,.6),part:R()<.7?.75:-.75});if(lift>=5&&y<1970)return s('w-1960',{tall:n2(lift*.085,.35,.75),tips:R()<.4?'out':'in',length:n2((len||3)*.05,.05,.25)});if(y<1966)return s('w-1950',{tight:n2((o.curl||.5)*.45,.1,.4),part:R()<.7?.65:-.65});if(y<1983)return s('w-1950',{volume:n2(.45+lift*.05,.45,.65),tight:.12});if(y<1996)return s('w-1985',{curl:n2(o.curl??.7,.3,.9),fringe:fr??false,length:n2((len||6)*.09,.4,.85)});return s('w-short-grey',{wave:n2((o.curl||.5)*1.1,.3,.7),volume:n2(.45+lift*.08,.45,.7)})}
  if(id==='hair_short'){if(age>=56&&y>=1985)return s('w-short-grey',{volume:.5,wave:wv});if(y<1958)return s('w-girl-bob',{length:-.08,fringe:o.comb==='fringe',part:(part??1)*.6});if(girl)return s('w-girl-bob',{length:-.1,fringe:o.comb==='fringe',part:part===undefined?0:part*.6});if(o.comb==='up'&&y>=1976&&y<1993)/* made to stand: punk and after */return s('now-crew',{length_cm:4,fade:'none',sides_mm:12,tidy:0});return s('w-pixie',{length:n2((o.top_cm||6)*.1,.5,.75),sweep:part===undefined?.4:part*.7,volume:n2(.25+(wv||0)*.4,.2,.5)})}
  // hair_bob
  const clip=o.clip==='clip'?{slide:y<1960?'#2c2723':'#c9c3b4'}:o.clip==='bow'?{ribbon:draw(R,['#d9dde2','#e4dfd2','#8c3a34','#33415a'],()=>1),bowAt:'side'}:{},pp=part===undefined?0:part*.65
  if(girl||age<16&&y<1950)return s('w-girl-bob',{length:n2((len||1)/10*.7,-.1,.5),fringe:fr??false,part:fr?0:pp,...clip})
  if(y>=1923&&y<1932)return s('h_bob_1925',{cut:o.fringe_cm?'straight':o.shingle?'shingle':'waved',wave_deep_cm:o.fringe_cm||o.shingle?undefined:.75,part:o.fringe_cm?undefined:o.part==='centre'?'centre':(part||1)<0?'right':'left'})/* cut to the ear lobe, the three ways of the photographs and plates of 1924 to 1927 */
  if(y>=1960&&y<1972&&(o.volume||0)>=.6)return s('h_teased_cap',{height_cm:r2(4.5+1.5*R()),length_cm:r2(4+3*R()),fringe_cm:o.fringe_cm||6,flip:R()<.3||undefined})
  if(y<1931)return s('w-1920',{shingle:!!o.shingle,wave:n2(wv??.4,0,.9),part:o.fringe_cm?0:.75*(part||1),fringe:fr,length:n2((len||1)*.02,-.05,.12)})
  if(y<1939)return s('w-1930',{wave:n2(.35+(wv??.5)*.8,.3,.85),part:.7*(part||1)});if(y<1949)return s('w-1940',{roll:.25,wave:n2(.3+(wv??.4)*.8,.3,.8),length:n2((len||3)*.08,.2,.6),part:.75*(part||1),...clip});if(y<1964)return s('w-1950',{wave:wv,part:.65*(part||1)})
  return s('w-bob',{length:bl,fringe:fr,part:fr?0:pp,wave:wv,volume:n2(o.volume??.45,.3,.7)})}}

const NORDIC=new Set(['sweden','smaland','norway','faroe'])
/* Beards. Returns [beard | null, stubble]. */
function beardOf(R,b,q){const{y,age,region,cls}=q;if(!b||age<16)return[null,0];const{id,o}=b,s=(style,x={})=>[{style,...Object.fromEntries(Object.entries(x).filter(([,v])=>v!==undefined))},.12],L=(v,a=.55,b=1.5)=>r2(clamp(v,a,b)),thick=age<25?.32:undefined,cm=o.length_cm
 if(id==='beard_none'&&y>=1969&&y<1980&&age>=20&&age<56&&NORDIC.has(region)&&cls!=='soldier'&&cls!=='clergy'&&R()<.78){const v=R();return v<.45?s('now-mutton',{mm:Math.round(9+R()*8),join:R()<.3?'moustache':'no',thick:.6}):v<.75?s('moustache1975',{length:L(.85+R()*.3)}):s('trimmed',{length:L(.8+R()*.4)})}/* five of six men in the records of Stockholm, 1974 and 1975, have long whiskers, a moustache or a beard; the other towns of Europe that dress from this wardrobe share it */
 if(id==='beard_none')return y>=1998&&(o.stubble||0)>=.5?s('stubble'):[null,o.stubble??.2]
 // A moustache alone was for officers and men of the world; a parson of the time wore whiskers or shaved.
 if(id==='beard_moustache'&&cls==='clergy'&&y>1700&&y<1896)return R()<.5&&y>1820?s(y>=1862?'chops':'whiskers',{thick:thick??.42}):[null,.15]
 if(id==='beard_moustache'){const k=o.style||'natural',w=o.width_cm||7;if(y>=1968)return k==='clipped'?s('moustache',{length:.7}):s('moustache1975',{length:L(w/7,.8,1.15)});if(y<1700)return k==='thin'||k==='turned_up'?s('small1660',{thick}):s('moustache',{length:.85,thick});if(k==='walrus')return s('walrus',{length:L(w/9,.85,1.15)});if(k==='turned_up')return s(y>=1880?'handlebar':'moustache',{thick});if(k==='clipped')return y>1919&&y<1950&&R()<.65?s('pencil',{}):s('moustache',{length:.5,thick:Math.min(thick??.35,.35)})/* cut short above the lip */;if(k==='thin')return s('moustache',{thick:.3,length:.7});return s('moustache',{length:L(w/7,.8,1.2),thick})}
 if(id==='beard_whiskers'){const l=cm||3,lip=o.moustache&&o.moustache!=='none'?o.moustache:undefined;if(o.reach==='under_chin')return s('wreath',{length:L(l/3.3,.7,1.5),thick:thick??.42});if(o.reach==='jaw')return s(y>=1862?R()<.75&&!lip?'chops':'burnsides':'whiskers',{length:L(l/2.6,.7,1.35),thick:thick??.42,lip});return s('whiskers',{length:L(l/2,.6,1.2),thick:thick??.4,lip})}
 const l=cm||6,lip=o.moustache===false?'none':o.moustache_up?'curled':undefined
 if(o.cheeks===false)return y<1665?s('vandyke',{length:L(l/5,.7,1.3)}):y<1885?s('trimmed',{length:L(l/3,.8,1.4),lip}):s('goatee',{length:L(l/4,.4,1.1)})
 if(y<1500)return s('full',{length:L(l/7.5,o.curl?.32:.5,1.6),lip,thick,...(o.curl?{curl:o.curl,wave:o.curl}:{})});if(y<1632){if(l>=12)return s('patriarch',{length:L(l/16,.7,1.15)});return s(o.shape==='pointed'&&y>=1560?'pointed':l<=3?'full':'spade',{length:L(l/(l<=3?6:7.5),l<2.5?.28:.45,1.3),lip,thick})}
 if(y<1840)return l>=8?s('patriarch',{length:L(l/16,.55,1.15),lip,broad:o.shape==='square'?1:undefined}):s('full',{length:L(l/7.5,.5,1.3),lip,thick})
 if(y>=1988)return l<=1.2?s('short',{length:L(l,.7,1.2)}):l<=3?s('trimmed',{length:L(l/2.4,.7,1.3)}):s('full',{length:L(l/7)})
 if(l<=2.6)return s('trimmed',{length:L(l/2.4,.6,1.2),lip,thick});if(l>=11&&age>54&&y<1930)return s('patriarch',{length:L(l/16,.7,1.15),lip:lip||(R()<.2?'thin':undefined)});return s('full',{length:L(l/7.5,.5,1.45),lip:lip||(region==='faroe'&&R()<.35?'thin':undefined),thick})}

/* Small things that must agree once every piece is chosen. */
const HUMBLE=/crofter|labourer|poorer|mended|workman|servant/i
function belong(wear,{y,sex,age,priest,set},R){const has=f=>wear.some(w=>f(w)),is=id=>w=>w.id===id
 // Nobody wore a coat on a bare neck: before collars were sewn on, the shirt band shows.
 if(sex==='M'&&age>=14&&y<1850&&!has(w=>w.id.startsWith('neck_')))wear=[{id:'neck_linen_band',cloth:{name:'linen',col:'#d2c6ac'},linen:{name:'linen',col:'#d2c6ac'}},...wear]
 // A priest out of his gown was still in black, with a stiff white collar; the plain round one from about 1920.
 if(priest&&sex==='M'&&age>=26&&y>=1870&&has(is('outer_lapel_coat'))){const black=y<1900?'#26221f':'#1e1c1d',round=y>=1920&&R()<.65,white={name:'starched',col:'#ede8db'};wear=wear.filter(w=>!(round&&/^neck_(tie|cloth)$/.test(w.id))&&w.id!=='extra_watch_chain');for(const w of wear){if(w.id==='outer_lapel_coat'||w.id==='chest_waistcoat')w.cloth={name:'broadcloth',col:black};if(w.id==='neck_tie'||w.id==='neck_cloth')w.cloth=R()<.5?{name:'silk-plain',col:black}:white;if(w.id==='neck_turned_collar'){w.style=round?'stand':'stiff_fold';w.point_cm=round?0:Math.max(w.point_cm||0,5);w.cloth=w.linen=white;delete w.open_cm}}}
 // One shirt: its band, front and sleeves are the same linen.
 const band=wear.find(is('neck_linen_band'));if(band?.cloth)for(const w of wear)if(w!==band&&w.linen&&/^(chest_(waistcoat|laced_bodice|doublet)|outer_early_coat)$/.test(w.id))w.linen={...band.cloth}
 // Yellow collar, and red only round the shoulder straps: the tunic of 1845.
 if(set==='so_se_1845')for(const w of wear)if(w.id==='outer_tunic'){w.collar_cloth={name:'broadcloth',col:'#b8923f'};w.trim={name:'broadcloth',col:'#8e382c'};w.piping='straps'}
 // A cravat does not go under a roll neck.
 if(has(w=>w.id==='chest_knit'&&/roll|polo/.test(w.neck||'')))wear=wear.filter(w=>w.id!=='neck_cloth')
 // The seventies wore the open shirt collar over the jacket.
 const collar=wear.find(is('neck_turned_collar'));if(collar&&y>=1966&&y<=1982&&(collar.open_cm||0)>0&&has(is('outer_lapel_coat'))&&!has(is('neck_tie'))&&R()<.6)collar.outside=true
 return wear}

/* From about 1950 the everyday things have names and cuts of their own (engine/wear-modern.js): a fine cotton knit is a T-shirt, a hooded one a hoodie. The shape and the cloth stay as the evidence gave them;
   second colours, stripes and prints are as usual at the time, more for children. No words on them, and nothing on the head: people took their caps off for a portrait. */
const LIGHT='#e9e4d8',SECOND=['#26365a','#e9e4d8','#7a2f2b','#3f5141','#c9a24a'],SIGNS=['star','sun','waves','mountain','heart','bolt','smile']
function lately(wear,{y,age},R){if(y<1950)return wear;const kid=age<14,other=c=>lab(c||'#808080').L<.62?LIGHT:SECOND[[0,2,3][Math.floor(R()*3)]],extra=(w,most)=>{const k=R();/* one draw each, so that nobody's dress hangs on another's */if(w.cloth?.name!=='jersey'||w.cloth.col2)return{};const c={trim:{name:'jersey',col:other(w.cloth.col)}};return y>=1968&&k<(kid?.22:.07)*most?{...c,pattern:'raglan',neck_trim:true}:y>=1960&&k<(kid?.42:.12)*most?{...c,pattern:'hoops',stripe_cm:kid?2:3}:y>=1975&&k<(kid?.72:.24)*most?{picture:SIGNS[Math.floor(k*997)%SIGNS.length],picture_cm:kid?13:16,print:{col:other(w.cloth.col)}}:{}}
 return wear.map(w=>{const{gauge_st_cm:g,round_yoke,...o}=w,n=w.cloth?.name;if(w.id==='chest_knit'&&!w.sleeveless&&!round_yoke&&/^(jersey|sailor-tee|tee-1970|knit-machine)$/.test(n||'')){if(w.neck==='collar'&&y>=1965)return{...o,id:'chest_polo',collar_cm:4,neck_cm:undefined,cloth:n==='knit-machine'?{...w.cloth,name:'jersey'}:w.cloth};if(n==='knit-machine')return w;if(/^(crew|V)$/.test(w.neck||'crew')&&g>=11)return{...o,id:'chest_tshirt',...extra(w,1)};if((w.neck||'crew')==='crew'&&g>=5)return{...o,id:'chest_sweatshirt',...extra(w,.6)};return w}
  /* A thick jumper of these years is plain mixed wool, its sleeves mostly set in on the slant; small loose figures all over it had gone out. Whose is which hangs on the colour, so that no draw is taken from anybody else. */
  if(w.id==='chest_knit'&&y>=1955&&!w.sleeveless&&!round_yoke&&(g||3)<5&&/^(knit|knit-chart|knit-fine)$/.test(n||'')){const h=parseInt(String(w.cloth.col||'#3b302a').slice(1),16)%10,plain=n==='knit-chart'&&y>=1960&&!/^(waves|tooth|peerie)$/.test(w.cloth.chart||'')&&!String(w.cloth.chart||'').includes(' ');return{...w,...(h<7?{raglan:true}:{}),...(plain?{cloth:{name:'knit',col:w.cloth.col,heather:.5}}:n==='knit'?{cloth:{heather:[0,.3,.5][h%3],...w.cloth}}:{})}}
  if(w.id==='outer_casual'){if(w.collar==='hood'&&n==='jersey')return{...o,id:'outer_hoodie',closure:w.closure==='zip'||w.closure==='snaps'?'zip':'none'};if(n==='denim'&&(w.collar||'shirt')==='shirt'&&w.closure!=='zip')return{...o,id:'outer_denim_jacket'};if(n==='shell'&&w.collar==='stand'&&y>=1985&&R()<.5)return{...o,id:'outer_puffer',bulk:.6}}
  if(w.id==='neck_cloth'&&w.knot==='loose'&&/^(knit|knit-fine|jersey)$/.test(n||''))return{id:'neck_scarf',cloth:w.cloth,height_cm:Math.max(5,w.height_cm||6),...(w.ends_cm?{ends_cm:w.ends_cm}:{})};return w})}

/* ------------------------------------------------------------------ dress */
exports.dress=({year=1850,region='any',sex='M',age=35,married=null,class:asked='rural',rnd,avoid=[],area,fan=false,office=false,mother=false,away=false,hot=false}={})=>{
 if(typeof rnd!=='function')throw new Error('dress: rnd must be a function returning 0..1');const R=()=>Math.min(.999999,Math.max(0,rnd()))
 sex=String(sex).toUpperCase()[0]==='F'?'F':'M';if(!NEAR[region])region='any';const y0=clamp(Math.round(year),...YEARS);age=clamp(Math.round(age),0,110);let cls=CLASS.includes(asked)?asked:'rural'
 // Soldiers were not always in uniform, sailors not always at sea; their wives and children never. A priest, though, always sat for his picture as a priest. office:true asks for the trade whenever it can be had.
 const sworn=sex==='M'&&(cls==='clergy'&&age>=26||office&&age>=18);if(!sworn)for(const rule of D.mix[cls]||[])if(rule.sex===sex&&age>=rule.age[0]&&age<=rule.age[1]){cls=draw(R,rule.mix,m=>m[1])[0];break}
 // Before 1900 an unmarried woman of forty covered her hair like a wife. When nobody knows: married from 25.
 // A mother who never married wore neither the maiden's bare hair nor the wife's cap (mother:true with married:false): a plain kerchief tied at the nape.
 const kerchief=mother&&sex==='F'&&!married&&age>=16&&y0<1860
 const wed=age<14?false:kerchief||sex==='F'&&age>=40&&y0<1900?true:married===null||married===undefined?age>=25:!!married
 // Old country people wear the cut of ten years ago.
 let y=y0;if(age>=58&&y0<1960&&(cls==='rural'||cls==='prosperous')&&R()<.35)y=Math.max(YEARS[0],y0-10)
 const found=search({y,region,sex,age,married:wed,cls,area,away,hot});if(!found)throw new Error(`dress: nothing for ${year} ${region} ${sex} ${age} ${cls}`)
 // A countryman's wife did not show herself bareheaded before about 1870; the few studio pictures that say otherwise stay few.
 const covered=sex==='F'&&wed&&y<1870&&CLASS.indexOf(found.cls)<4
 const ci=CLASS.indexOf(found.cls),wt=e=>e.w[ci]*(avoid.includes(e.set)?.03:1)*(covered&&e.head<0?.35:1)*(HUMBLE.test(e.note||'')&&/prosperous|town|gentry|clergy/.test(asked)?.04:1),e=draw(R,found.list,wt),q={y,year:y0,region:region==='any'?'sweden':region,cls:found.cls,sex,age,child:age<14,married:wed,priest:asked==='clergy',rank:{rural:1,maid:.5,smith:1,sea:1,soldier:1,prosperous:2,town:3,uniform:3,clergy:3,gentry:4}[found.cls]};q.lives=n=>lives(n,y)
 // Which piece in every place.
 const slot=i=>{if(i<0)return null;const row=draw(R,D.slots[i]);return row[1]<0?null:unpack(row)},on={head:slot(e.head),hair:slot(e.hair),beard:slot(e.beard),neck:slot(e.neck),chest:slot(e.chest),outer:slot(e.outer),extra:[]};if(hot>1&&y>=1960&&on.chest&&/^outer_(cardigan|casual|cloak|shawl)$/.test(on.outer?.id||''))on.outer=null
 if(e.extra>=0)for(const x of D.extras[e.extra])if(R()<x[0])on.extra.push(unpack(x))
 // The lists of the wardrobe are thrown independently; these belong together. A shirt or a shirt dress has its collar, a T-shirt has none.
 const collarless=!on.neck&&(on.chest?.id==='chest_shirt'&&y>=1885||on.chest?.id==='chest_dress'&&on.chest.o.neck==='shirt')
 if(collarless){const alt=e.neck>=0?D.slots[e.neck].find(r=>r[1]>=0&&D.ids[r[1]]==='neck_turned_collar'):null;on.neck=alt?unpack(alt):{id:'neck_turned_collar',o:{style:y<1905?'soft_fold':'spread',point_cm:6},over:null}}
 if(on.neck?.id==='neck_turned_collar'&&!on.neck.over&&on.chest?.id==='chest_knit'&&on.chest.o.neck==='crew'&&on.chest.o.gauge_st_cm>=13&&sex==='M'&&y>=1980)on.neck=null
 if(kerchief){on.head=y<1602?{id:'head_klut',o:{}}:{id:'head_kerchief',o:{tie:'nape',border:'none',size_cm:80,setback_cm:2}};if(on.hair)on.hair={id:'hair_under_cap',o:{front_cm:0}}}
 if(on.neck?.over)on.tie=on.neck.over
 // The starched pleated fan is the headdress of Hardanger wives. Elsewhere in Norway the puffed form inland, later a plain cloth.
 if(on.head?.id==='head_skaut'&&on.head.o.form==='pleated'&&!fan)on.head=y<1760?{id:'head_skaut',o:{form:'puffed'}}:{id:'head_klut',o:{}}
 // Plaits wound with bands were one fashion among several, or a row of sisters would look stamped.
 if(on.hair?.id==='hair_ribbon_ring'&&R()<(age<14?.65:.4))on.hair={id:'hair_plaits',o:{length_cm:24+Math.round(14*R()),band:'ribbon'}}
 // Children and half-grown girls are always covered to the throat, whatever the fashion of the grown-ups.
 if(age<16)for(const p of[on.neck,on.chest,on.outer])if(p){const o=p.o;if(o.neck_cm!==undefined)o.neck_cm=Math.min(o.neck_cm,3);if(/off_shoulder|deep_v|^V$|square_low/.test(o.neck||''))o.neck=/jacket/.test(p.id)?'round_low':p.id==='chest_knit'?'V':'round';for(const k of['depth_cm','open_cm','low_cm','slit_cm','skin_v_cm'])if(o[k]!==undefined&&(k!=='depth_cm'||p.id==='chest_dress'))o[k]=Math.min(o[k],2)}
 /* A man sat for his portrait with his hat in his hand. The share of hats among the outfits that fit him is kept, but not above what pictures show: about one in four,
    more for the Faroese cap and for men in uniform or at sea. Women keep theirs: it is the sign of a wife. */
 let hat=null;if(on.head&&sex==='M'){const all=found.list.reduce((s,x)=>s+wt(x),0),hats=found.list.reduce((s,x)=>s+(x.head>=0?wt(x):0),0)/all,most=age<4?1:q.cls==='soldier'?.45:q.cls==='sea'?.3:region==='faroe'&&y>=1750&&q.rank<3?.42:.22;if(R()>=Math.min(1,most/hats)){hat=on.head;on.head=null}}
 // The linen hood of the Agder coast was sewn close to the head. A big kerchief knotted under the chin is the 1800s.
 if(e.set.startsWith('no_f_1690coastwife')&&on.head?.id==='head_kerchief')on.head={id:'head_soft_cap',o:{frill_cm:0,frill_rows:0,crown_h:1.5,coverage:'full'}}
 const C=choose(R,e,on,y,sex)
 // The lists give one colour for the chest, waistcoat or shirt. Under a tie and a jacket the shirt was as light as its collar.
 if(on.tie&&on.chest?.id==='chest_shirt'&&on.outer?.id==='outer_lapel_coat'&&y<1960&&C.col.chest&&lab(C.col.chest).L<.6){C.col.chest=C.col.neck&&lab(C.col.neck).L>.55?C.col.neck:'#e9e4d8';delete C.pat.chest}
 // A flowered ribbon was chosen to stand out from the bodice it edged.
 if(on.chest?.id==='chest_laced_bodice'&&C.col.trim&&C.col.chest){const far=h=>{const a=lab(h),b=lab(C.col.chest);return Math.hypot((a.L-b.L)*1.5,a.C*Math.cos(a.h/57.3)-b.C*Math.cos(b.h/57.3),a.C*Math.sin(a.h/57.3)-b.C*Math.sin(b.h/57.3))},i=e.col[SLOT.indexOf('trim')];if(far(C.col.trim)<.13&&i>=0)C.col.trim=D.lists[i].map(k=>D.colours[k]).sort((a,b)=>far(b)-far(a))[0]}
 if(kerchief){C.col.head=R()<.75?'#d2c6ac':'#4c4842';delete C.pat.head}
 const wear=belong(furnish(R,q,e,on,C),{...q,set:e.set},R),[beard,stubble]=beardOf(R,sex==='M'?on.beard:null,q),hair=(q.col=C.col,hairOf(R,on.hair,q,on.head))
 // How low the plain shift under everything may be cut. Children stay high.
 let neckline;if(age>=16){const g=wear.find(w=>w.neck_cm!==undefined&&/gown|bodice|jacket|knit|dress$/.test(w.id)),d=wear.find(w=>w.id==='chest_dress')?.depth_cm,open=wear.find(w=>w.id==='neck_turned_collar')?.open_cm,low=Math.max(g&&!/crew|polo|roll|high/.test(g.neck)?g.neck_cm:0,d||0,open||0,wear.find(w=>w.id==='neck_linen_band')?.low_cm||0);if(low>3)neckline=r2(clamp(5.46-low*.03,5.08,5.4));
  // The makers of gowns and bodices ask for a shift that ends just inside their own edge.
  if(g?.id==='chest_gown'&&neckline)neckline=g.neck_cm>=10?5.05:Math.min(neckline,5.2);else if(g?.id==='chest_laced_bodice'&&neckline)neckline=g.neck_cm>=8?5.25:undefined}
 return{wear:JSON.parse(JSON.stringify(lately(wear,q,R))),hair,beard,...(sex==='M'?{stubble}:{}),...(neckline?{neckline}:{}),hatOff:!!hat,...(hat?{hat:{id:hat.id,...hat.o}}:{}),outfit:e.id,set:e.set,region,class:found.cls,year:y,evidence:e.ev,note:e.note,cites:(D.cites[e.set]||[]).map(i=>D.pages[i]).map(([title,holder,url])=>({title,holder,url})),colours:C.col}}

/* One line for people: what the sitter has on, from the skin outwards. */
const nice=h=>(nameOf(h)||h).replace(/_/g,' '),say=c=>c?`${c.col?nice(c.col)+' ':''}${c.name}${c.col2&&D.palette[c.col2]?' with '+nice(c.col2):''}`:''
exports.describe=d=>`${d.wear.map(w=>{const x=['style','arrange','tie','kind','crown_shape','collar','neck','knot','closure','form','state'].map(k=>w[k]).filter(v=>typeof v==='string'&&v!=='none').join(' ');return`${w.id.replace(/^(neck|chest|outer|extra|head)_/,'').replace(/_/g,' ')}${x?` (${x})`:''}: ${say(w.cloth)||say(w.metal)}`}).join(' | ')} || hair ${d.hair.style}${d.beard?', '+d.beard.style:''}${d.hatOff?', hat off ('+d.hat.id.slice(5)+')':''}`
exports.layerOf=layerOf
/* The words of research/nordic/vocabulary.json for hair and beards, as styles of the engine: for wardrobes from elsewhere that use them. q: {y, age, sex 'M'|'F', head} */
const asked=q=>({region:'any',cls:'town',rank:3,married:null,col:{},...q})
exports.hairStyle=(R,{id,style,w,p,...o},q)=>hairOf(R,{id:id||style,o},asked(q),q.head)
exports.beardStyle=(R,{id,style,w,p,...o},q)=>beardOf(R,{id:id||style,o:id&&style&&style!==id?{...o,style}/* its shape: clipped, walrus */:o},asked(q))
