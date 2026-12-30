/* The years of things: reads the table in world/when.cjs and holds a planned sitter to it.

   who = {c: culture, y, sex, age, rank: 'r' townspeople and people of rank | 'f' country people, work, west: wears town dress of the European kind, medium, R: a source of lots by name}
   settle(d, who): the outfit as lib/world.cjs has it ({wear, hair, beard, stubble}) with everything outside its years changed, and what was compulsory added. Same request, same sitter: only who.R is used for lots.
   outside(d, who): what is still outside, as sentences; empty after settle(). The tests ask it of thousands.
   always(who): is the headgear of this dress never left off? */
const T=require('../world/when.cjs'),inside=(L,y)=>L!==0&&(!L||L.some(([a,b])=>y>=a&&y<=b)),sets=Object.fromEntries(Object.entries(T.circles).map(([k,l])=>[k,new Set(l)]))
const circle=w=>w.circle??=w.west?'EU':['PL','JEW'].find(k=>sets[k].has(w.c.id))||(w.best||sets.EU.has(w.c.id)?'EU':'W')/* best: in dress out of world/cultures/europe-best.json, as the great families of Lima and Mexico were too */
/* The years a style has for this sitter: the countryside of the north keeps some longer. */
const years=(t,w)=>{const k=circle(w);return k==='EU'&&t.NORTH&&w.c.north?t.NORTH:t[k]!==undefined?t[k]:k==='W'?undefined:t.EU}
const pick=(r,l,w)=>{let s=0;for(const x of l)s+=w(x);let t=r()*s;for(const x of l){t-=w(x);if(t<=0)return x}return l[l.length-1]}
const draw=(l,w,name)=>{const f=l.filter(e=>!e[3]||w.age>=e[3][0]&&w.age<=e[3][1]),[,style,o]=pick(w.R(name),f.length?f:l,e=>e[0]);return{style,...o}}
const step=y=>T.steps.find(s=>y>=s.from&&y<s.to)
const hairOk=(h,w)=>{const t=h&&T.hair[h.style];return!t||t.sex&&t.sex!==w.sex||t.to&&w.age<t.to||w.honour&&t.office&&inside(t.office,w.y)||t.work?.[w.work]&&inside(t.work[w.work],w.y)||inside(years(t,w),w.y)},beardOk=(b,w)=>{const t=b&&T.beard[b.style];return!t||t.work?.[w.work]&&inside(t.work[w.work],w.y)||inside(years(t,w),w.y)}
/* The compulsory rules that hold for this sitter. */
const rules=w=>w.rules??=T.must.filter(m=>w.y>=m.from&&w.y<=m.to&&m.sex===w.sex&&w.age>=m.ages[0]&&w.age<=m.ages[1]&&!w.west&&!w.honour&&!(w.work&&m.not?.test(w.work))&&m.in.some(i=>i[0]==='@'?sets[i.slice(1)].has(w.c.id):i===w.c.id))
/* Men of rank in Europe between the periwig and the Revolution: one of the styles of their step, by age or not. Children, clergy, Jews and the men of Poland and Hungary apart. */
const must=w=>{const s=circle(w)==='EU'&&w.sex==='M'&&w.age>=16&&w.rank==='r'&&w.work!=='clergy'&&step(w.y);return s&&s.must?s:null}
const dressed=(h,w)=>{const s=must(w);return!s||h?.wig||h?.style==='h_drawn_curls'||s.M.r.some(e=>e[1]===h?.style)}
const fits=(m,h)=>m.hair.some(e=>e[1]===h?.style)||m.any?.test(h?.style||'')||m.keep?.test(h?.style||''),shorn=(m,b)=>m.beard.some(e=>e[1]===(b?.style||'none'))||(m.any&&m.beard[0][1]!=='none'?m.any.test(b?.style||''):false)||m.keep?.test(b?.style||'')
exports.always=w=>rules(w).find(m=>m.head)
const give=w=>{const s=step(w.y);if(!s)return null;return draw(w.age<14?s[w.sex].k:s[w.sex][w.rank]||s[w.sex].f,w,'when hair')}
/* The piece as the table wants it: itself, another one, or null (dropped). */
const wrong=(t,p,w)=>t.id===p.id&&(!t.sex||t.sex===w.sex)&&(!t.ages||w.age>=t.ages[0]&&w.age<=t.ages[1])&&(!t.opt||(t.over!=null?p[t.opt]>t.over:p[t.opt]===t.is))&&!(t.unless&&w.work===t.unless)&&!inside(t.years,w.y)
const wearsCap=(p,w)=>/^head_(soft_cap|frill|lace_cap)/.test(p.id)&&w.sex==='F'&&w.y>=1800&&w.west&&!w.c.north&&w.work!=='servant'&&w.work!=='clergy'&&T.caps.some(([a,b,k])=>w.y>=a&&w.y<b&&w.age<k)
exports.settle=(d,w)=>{let{wear,hair,beard,stubble}=d,bared=false;const eu=circle(w)==='EU'
 if(eu){const had=wear.some(p=>/^neck_/.test(p.id));wear=wear.flatMap(p=>{if(wearsCap(p,w)){bared=true;return[]}for(const t of T.pieces)if(!t.soft&&wrong(t,p,w)){if(t.then==='drop'){if(/^head_/.test(p.id))bared=true;return[]}p={...p,...t.then}}return[p]})
  if(had&&!wear.some(p=>/^neck_/.test(p.id))&&w.sex==='M'&&w.y<1850)wear=[{id:'neck_linen_band',cloth:{name:'linen',col:'#d9cfb9'},linen:{name:'linen',col:'#d9cfb9'}},...wear]
  /* Before 1660 there is no coat with a waist and a row of buttons: a boy or a man of 1640 wears a doublet, buttoned close, with a plain collar. Cuts in the breast went out about 1630. Under a collar that lies on the shoulders the dress is closed, and no pearls lie on the linen. */
  if(w.y>=1590&&w.y<1660&&wear.some(p=>p.id==='outer_early_coat'))wear=wear.some(p=>p.id==='chest_doublet')?wear.filter(p=>p.id!=='outer_early_coat'):wear.filter(p=>p.id!=='chest_shirt').flatMap(p=>p.id==='outer_early_coat'?[{id:'chest_doublet',buttons:14,button_d:.8,spacing_cm:2.1,collar_cm:2.5,wings:true,slashes:false,cloth:{...p.cloth,name:/linen/.test(p.cloth?.name)?'broadcloth':p.cloth?.name||'broadcloth'}},...(wear.some(q=>/^neck_/.test(q.id))?[]:[{id:'neck_falling_collar',depth_cm:7,corners:'square',edge:'hem',gap_cm:.3,cloth:{name:'linen',col:'#e4decf'}}])]:[p])
  if(w.y>=1630&&w.y<1700)wear=wear.map(p=>p.id==='chest_doublet'&&p.slashes?{...p,slashes:false}:p)
  if(w.y>=1600&&w.y<1700&&wear.some(p=>p.id==='neck_falling_collar'&&!p.standing))wear=wear.filter(p=>!(p.id==='extra_necklace'&&p.kind==='pearls')).map(p=>/^chest_/.test(p.id)&&(p.neck_cm>3.5||p.bow||p.neck==='off_shoulder')?{...p,...(p.neck==='off_shoulder'?{neck:'round'}:{}),neck_cm:Math.min(p.neck_cm??3.5,3.5),...(p.bow?{bow:false}:{})}:p)
  // small girls went capped
  const[g0,g1,a0,a1,share]=T.girls;if(w.sex==='F'&&w.y>=g0&&w.y<g1&&w.age>=a0&&w.age<=a1&&!w.honour&&!wear.some(p=>/^head_/.test(p.id))&&w.R('when girl capped')()<share){const late=w.y>1690;wear=[...wear,{id:'head_soft_cap',coverage:w.R('when girl cap')()<.5?'half':'back',crown_h:late?2:2.6,frill_cm:late?1.8:0,frill_rows:late?1:0,lace:w.rank==='r'&&late,ribbon_cm:w.rank==='r'&&w.y>1715?2:0,cloth:{name:w.rank==='r'?'lawn':'linen',col:'#ebe5d8'},trim:{name:'ribbon',col:['#b98a86','#6f8fae','#c9c1ae'][Math.floor(w.R('when girl ribbon')()*3)]}}];if(!/^(w-hidden|w-cap)$/.test(hair?.style||''))hair={style:'w-country',part:false,ears:.05}}}
 const hides=/hidden|w-cap$|h_shaved/.test(hair?.style||''),covered=wear.some(p=>/^head_/.test(p.id))
 if(bared&&hides&&!covered)hair=give(w)||hair
 for(const m of rules(w)){if(m.head&&m.cap&&!covered&&!wear.some(p=>/^head_/.test(p.id)))wear=[...wear,structuredClone(m.cap)]
  if(m.hair&&!fits(m,hair)&&!(covered&&hides))hair=draw(m.hair,w,'when hair');if(m.beard&&!shorn(m,beard)&&!(m.free&&w.R('when beard kept')()<m.free)){const b=draw(m.beard,w,'when beard');beard=b.style==='none'?null:b;if(!beard)stubble=Math.min(stubble??.2,w.rank==='f'?.35:.18)}
  if(m.sash){const least=m.sash.reduce((v,[y,cm])=>w.y>=y?cm:v,0);wear=wear.map(p=>p.sash_cm>0&&p.sash_cm<least&&/robe_cross/.test(p.id)?{...p,sash_cm:Math.round(least+w.R('when sash')()*5)}:p)}}
 if(!hairOk(hair,w))hair=give(w)||{style:w.sex==='F'?'w-country':'plain'};if(!dressed(hair,w)&&!(covered&&hides&&wear.some(p=>/^head_(hood|turban|cap_world|fur)/.test(p.id))))hair=give(w)
 // Ladies of the middle of the century mostly powdered, those of America seldom.
 if(eu&&w.sex==='F'&&w.rank==='r'&&w.age>=15&&w.y>=1745&&w.y<1788&&/^w-(1750|1780|hedgehog)$/.test(hair?.style||'')&&hair.powder===undefined&&!/^(usa|canada)$/.test(w.c.id)&&w.R('when powder')()<.62)hair={...hair,powder:true}
 if(beard&&!beardOk(beard,w)){const s=eu&&step(w.y)?.beard,b=s?draw(s,w,'when beard'):{style:'none'};beard=b.style==='none'||w.age<21?null:b.style==='moustache'||beardOk(b,w)?b:null;if(!beard)stubble=Math.min(stubble??.2,.25)}
 return{...d,wear,hair,beard,stubble}}
exports.outside=(d,w)=>{const L=[],eu=circle(w)==='EU',at=` in ${w.y} (${w.c.id}, ${w.sex} ${w.age})`,say=(t,id)=>(t?.say||id)+at
 if(!hairOk(d.hair,w))L.push(say(T.hair[d.hair.style],d.hair.style));if(!beardOk(d.beard,w))L.push(say(T.beard[d.beard.style],d.beard.style))
 const covered=d.wear.some(p=>/^head_/.test(p.id)),hides=/hidden|w-cap$|h_shaved/.test(d.hair?.style||'')
 if(!dressed(d.hair,w)&&!(covered&&hides))L.push(`no wig or queue but ${d.hair?.style}${at}`)
 if(eu)for(const p of d.wear){if(wearsCap(p,w))L.push('a day cap'+at);for(const t of T.pieces)if(!t.soft&&wrong(t,p,w))L.push(say(t,p.id+(t.is?' '+t.is:'')))}
 for(const m of rules(w)){if(m.head&&!covered)L.push('bareheaded'+at);if(m.hair&&!fits(m,d.hair)&&!(covered&&hides))L.push(`${d.hair?.style}, not ${m.say}${at}`);if(m.beard&&!m.free&&!shorn(m,d.beard))L.push(`${d.beard?.style||'no beard'}, not ${m.say}${at}`)}
 return L}
/* What was compulsory for whom, and until when a style was worn, in words: for the documents and for a tool that asks. */
exports.table=T;exports.circle=circle;exports.rules=rules
