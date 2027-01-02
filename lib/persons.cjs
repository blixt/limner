/* Who wore it. An outfit says what was worn; world/persons.json says what kind of person the pictures and the written records show in it: how old, how heavy, what the years, the work or the custom of the house did to the body. Data and three small functions; no browser.

   One entry: {for: ['zulu/zu_h_king*', 'tonga'], from?, to?, sex?: 'M'|'F', aged?, ages?, reigns?, seat?, weight?, muscle?, heavier?, stronger?, shapes?, beard?, keeps?, whitens?, tan?, note?, sources?}
     for      'culture/outfit', 'culture/begins with*', or a culture alone: everybody of it. from, to: only in these years. Of several that fit, the more exact one goes first, piece by piece.
     aged     [youngest, oldest]: only for sitters of that age (how the painters of a time drew the young, for one)
     ages     [[year from, year to, youngest, oldest], ...]: how old who held that office in those years was; used when nobody asked for an age
     looks    [youngest, oldest]: how old the pictures make him, whatever his years: a king of Egypt is a young man on every wall. Who is older gets a face, a neck and hands of that age; his years stay in what is told of him
     reigns   [[year from, year to, year of birth], ...]: the same for an office held by one man at a time: the sitter is as old as its holder was, two years more or less, and never under 18, unless a fourth number says how young he may be: a child king of whom there are portraits in state (always covered to the throat)
     weight   [least, most] of the body, .5 usual, 1 very heavy, -.1 to 1.3        muscle [least, most] 0..1, .5 usual
     heavier, stronger   added to the weight and the muscle the genes give: the build of a whole people beside the mean of all; everybody stays different
     beard    a list as in an outfit (style, w, from, to, stubble): when the fashion of beards went by the holder of the office and not by the dress
     shapes   {slider of world/shapes.cjs: how far from where the genes leave it, a number or [least, most]}: a skull shaped in the cradle, a jaw one family had
     keeps    {grey, temples, till, hair}: like keeps_hair of a culture: how much of the usual grey they had, and up to what age that holds (62 when nothing is said)
     whitens  [from, to] years of age in which a beard turns white, the brows and the hair behind it
     tan      added to the number of the skin (likeness.js, genes.skin; + is darker)
     gold     added to the undertone of the skin (genes.gold; + is golden, - rosy)
     skin     [palest, darkest] number of the skin with the tan in it: who would lie outside is folded back inside, so nobody stands at the edge. For peoples measured in our own time, whose forebears of long ago had fewer from far away among them
     eyes     [least, most] number of the eyes (genes.eyes; + is darker), folded back in the same way: a people whose bones or pictures show brown eyes as the rule
     within   {slider: [least, most]} the same for a form, after everything else was added (null: no end on that side): the broad face of a people or an office that every record shows
     forms    {form of the engine that has no slider: [least, most]}: `jaw-taper`, how far a face draws in from the cheekbones to the chin (grown Europeans .5 to .9), `chin-triangle`, `ear-close`
     eyes     or a list of colours: the colour of the eyes where a likeness of that very office is dated        hands   [least, most] how large the hands are drawn, 1 as grown: walls and tombs gave great ladies small ones
     seat     [[year from, year to, 'Town, land'], ...] or one name: where the holder of the office lived, for whoever asks for him without a town
     note, sources   why; the sources are written out here: {title, holder, date, url}
   Make-up: {for, from?, to?, sex?, makeup: [{p, ages?: [youngest, oldest], rank?: ['elite'], set: {'makeup/powder': '#f4ece0', 'makeup/powder-amount': .78}, brows?: {thick: .5}}], note, sources}. 'for' as above, or 'west' for the dress of the towns ('nordic/mo_f_1924*' for one cut of it), or 'any/outfit' whatever the culture.
     p        how many of them were made up so; what is left of 1 wore none        set   sliders of world/shapes.cjs, brows: words of spec.brows. Nobody under eighteen, and never where the request says how the face is made up
   of(cultureId, outfitId, year, sex, age?) -> one entry with everything that fits, or null
   age(entry, year, r) -> years or undefined         build(spec, entry, R, forms, asked) -> spec, the same person with that body         makeup(spec, {c, o, west, year, sex, age, rank}, R, look) -> spec, painted as was usual */
const LIST=require('../world/persons.json').persons,forms=require('../world/shapes.cjs'),{hold}=require('./head-hold.cjs'),{round}=require('./chance.cjs')
const fits=(k,c,o)=>k===c?1:k===`${c}/${o}`?1e4:k.endsWith('*')&&`${c}/${o}`.startsWith(k.slice(0,-1))?1+k.length:0
exports.all=()=>LIST
exports.of=(c,o,y,sex,age)=>{const L=LIST.map(e=>[Math.max(...e.for.map(k=>fits(k,c,o))),e]).filter(([w,e])=>w&&(e.from??-1e9)<=y&&(e.to??1e9)>=y&&(!e.sex||e.sex===sex)&&(!e.aged||age>=e.aged[0]&&age<=e.aged[1])).sort((a,b)=>a[0]-b[0]);if(!L.length)return null;const out={};for(const[,e]of L)for(const k in e)if(!/^(for|from|to|sex|aged)$/.test(k))out[k]=k==='shapes'||k==='within'||k==='forms'?{...out[k],...e[k]}:k==='sources'?[...out.sources||[],...e.sources]:e[k];return out}
exports.seat=(e,y)=>{const s=e?.seat;return!s?null:typeof s==='string'?s:(s.find(([f,t])=>y>=f&&y<=t)||[])[2]||null}
exports.age=(e,y,r)=>{const g=e?.reigns?.find(([f,t])=>y>=f&&y<=t);if(g)return Math.min(90,Math.max(g[3]??18,Math.round(y-g[2]+(4*r()-2)*(g[3]?.25:1))));const a=e?.ages?.find(([f,t])=>y>=f&&y<=t);return a?Math.round(a[2]+(a[3]-a[2])*r()):undefined}
/* Which holder of the office it was, for the lot of his face: '' where nobody knows. */exports.reign=(e,y)=>{const g=e?.reigns?.find(([f,t])=>y>=f&&y<=t);return g?' '+g[2]:''}
/* x inside [a, b]: who falls outside comes back in, the further out the further in, up to a third of the way: so all stay different. */
const fold=exports.fold=(x,[a,b])=>{const d=a!=null&&b!=null?(b-a)*.34:.25;return a!=null&&x<a?a+d*Math.tanh((a-x)/d):b!=null&&x>b?b-d*Math.tanh((x-b)/d):x}
exports.looks=(e,age,r)=>e?.looks&&age>e.looks[1]?Math.round(e.looks[0]+(e.looks[1]-e.looks[0])*r()):age
const some=(v,r)=>Array.isArray(v)?v[0]+(v[1]-v[0])*r():v
/* The limits of a form that every record shows; asked again when something was laid on top later (lib/world.cjs, after the dice of living faces). */
exports.within=(s,e,look,paired=false)=>{
 if(!e?.within)return s
 const now=forms.read(s),to={},own=look?.shapes||{}
 for(const k in e.within){
  if(k in own)continue
  const range=e.within[k],left=k+'@l',right=k+'@r'
  const limit=(id,v)=>{const w=round(fold(v,range));if(w!==round(v))to[id]=w}
  // The adult draw can split a single measure into two sides. read then
  // omits the common value. A zero in its place could hide either extreme.
  if(paired&&now[left]!=null&&now[right]!=null){
   if(left in own||right in own||fold(0,range)===0){
    for(const id of [left,right])if(!(id in own))limit(id,now[id])
   }else to[k]=round(fold((now[left]+now[right])/2,range))
  }else limit(k,now[k]??0)
 }
 return Object.keys(to).length?forms.apply(s,to,{gentle:true}):s
}
exports.build=(spec,e,R,look,face)=>{if(!e)return spec;const own=look?.presets?.some(p=>/^build/.test(p.id||p)),add={},set={};if(!own){const b=spec.body;if(e.heavier)set['build/weight']=round(Math.min(1.1,Math.max(.04,(b.weight??.5)+e.heavier)));if(e.stronger)set['build/muscle']=round(Math.min(.95,Math.max(.1,(b.muscle??.5)+e.stronger)));if(e.weight)set['build/weight']=round(some(e.weight,R('weight of who wore it')));if(e.muscle)set['build/muscle']=round(some(e.muscle,R('strength of who wore it')))}
 /* who is heavy is heavy in the face too, and who is thin is hollow: engine/figure-head.js sees to it */
 for(const k of Object.keys(e.shapes||{}).sort())add[k]=(add[k]||0)+some(e.shapes[k],R('form '+k));for(const k in look?.shapes||{}){delete add[k];delete set[k]}for(const k in add)add[k]=round(add[k])
 // A customary smile and the sitter's spontaneous smile are the same
 // movement. Keep the stronger one. Carry only the extra lift up to
 // the cheek and lid, leaving a chosen expression alone.
 const smile='expression/smile'
 if(add[smile]>0){
  const chosen=look?.presets?.some(p=>/^expression\//.test(p.id||p))||Object.keys(look?.shapes||{}).some(k=>/^expression\//.test(k))
  const extra=add[smile]-(spec.body.shapes?.['x-mouth-corner-puller']||0)
  if(chosen||extra<=0)delete add[smile]
  else{
   add[smile]=round(extra)
   add['expression/cheeks']=round(.84*extra)
   add['expression/lower-lid']=round(.45*extra)
  }
 }
 let s=spec;if(Object.keys(set).length)s=forms.apply(s,set,{gentle:true});if(Object.keys(add).length)s=forms.add(s,add);s=exports.within(s,e,look);if([].concat(e.eyes||[]).some(x=>typeof x==='string')&&!look?.set?.eyes&&!look?.eyes){const l=[].concat(e.eyes);s={...s,eyes:{...s.eyes,iris:l[Math.floor(R('eyes of who wore it')()*l.length)]}}}if(e.hands)s={...s,body:{...s.body,hands:round(some(e.hands,R('hands of who wore it')))}};if(e.forms&&!own&&!Object.keys(look?.shapes||{}).some(k=>/^(jaw|ears|head)\//.test(k))){const S={...s.body.shapes};for(const k in e.forms){const w=round(fold(S[k]||0,e.forms[k]));if(w)S[k]=w;else delete S[k]}s={...s,body:{...s.body,shapes:S}}}
 /* what a people is known for goes on top of what this one has of himself, and both together may be too much for a head */if(!own&&!look?.presets?.length&&!Object.keys(look?.shapes||{}).length)s={...s,body:{...s.body,shapes:hold(s.body.shapes||{},{age:s.age,female:s.female,bones:s.body.bones,weight:s.body.weight,face,keep:Object.keys(e.within||{}).flatMap(k=>Object.keys(forms.control(k).set||{})).map(k=>k.replace(/(-(up|down|forward|backward|in|out))?\/(up|down|forward|backward|in|out)$/,''))/* what every record of them shows */})}}
 if(e.whitens&&spec.age>e.whitens[0]){const g=Math.min(1,(spec.age-e.whitens[0])/(e.whitens[1]-e.whitens[0])),up=(o,x)=>({...o,grey:round(Math.max(o.grey||0,x))});s={...s,...(s.beard?{beard:{greyCol:'#e9e4da',...up(s.beard,.96*g)}}:{}),...(s.brows?{brows:up(s.brows,.8*g)}:{}),...(s.hair?{hair:up(s.hair,.6*g)}:{})}}return s}
const FACES=require('../world/persons.json').makeup||[];exports.allMakeup=()=>FACES
exports.makeup=(spec,{c,o,west,year:y,sex,age,rank},R,look)=>{if(age<18||Object.keys(look?.shapes||{}).some(k=>/^makeup/.test(k))||[].concat(look?.presets||[]).some(p=>/^makeup/.test(p.id||p)))return spec
 const id=String(o||'').split('/').pop(),own=west?'nordic':c,L=FACES.map(e=>[Math.max(...e.for.map(k=>k==='west'?+!!west:k.startsWith('any/')?fits(own+k.slice(3),own,id):fits(k,own,id)||(west&&k===c+'/west'?2:0))),e]).filter(([w,e])=>w&&(e.from??-1e9)<=y&&(e.to??1e9)>=y&&(!e.sex||e.sex===sex)),top=Math.max(0,...L.map(x=>x[0]))
 let t=R('make-up')();for(const[w,e]of L)if(w===top)for(const m of e.makeup){if(m.ages&&(age<m.ages[0]||age>m.ages[1])||m.rank&&!m.rank.includes(rank))continue;t-=m.p??1;if(t<0){const s=forms.apply(spec,m.set||{});return m.brows?{...s,brows:{...s.brows,...m.brows}}:s}}
 return spec}
