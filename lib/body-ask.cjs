/* WHAT A REQUEST SAYS OF MARKS: what lies on the skin and what goes through it, in one word, and who it is that wears what was asked for by name.
     read(q, cultures)     q: a request, changed in place, before its names are looked up. `marks` stands for `art` and `pierced` together: false, true, an id or a name of either kind, or a list of them. Where one is asked for by name and
                           nobody said whose it is or when, that follows from it: a people that wore it, a year it was worn in
     open(q)               afterwards: whatever else was left open follows too: the sex, the ages (q.within), the rank, the trade, the faith; and a chest that lets it be seen, if it lies on trunk and limbs alone
     strange(q, k)         -> [sentences]     what was asked for by name but belongs to somebody else, or not to this age. k: the sitter, as for choose() of body-who.cjs
     list({people})        -> everything there is to ask for: [{id, name, make?, on, people, groups, for, from, to, age, sure, what, through?}] */
const art=require('./body-art.cjs'),things=require('./body-things.cjs'),who=require('./body-who.cjs'),{list,named,bornIn,DAY}=who,NOW=2026
const word=v=>typeof v!=='string'?v:/^(no|none|false|off)$/i.test(v.trim())?false:/^(yes|true|any)$/i.test(v.trim())?true:v,both=()=>[...art.all(),...things.all()]
const byName=v=>list(v).filter(w=>typeof w==='string'),asked=q=>[...byName(q.art).map(w=>named(art.all(),w)),...byName(q.pierced).map(w=>named(things.all(),w))].filter(Boolean)
exports.read=(q,cultures)=>{for(const k of['marks','art','pierced']){q[k]=word(q[k]);if(typeof q[k]==='string'&&!named(both(),q[k])&&q[k].includes(','))q[k]=q[k].split(',').map(s=>s.trim()).filter(Boolean)}
 if(q.marks===false||q.marks===true){q.art??=q.marks;q.pierced??=q.marks}
 else if(q.marks!=null){const A=[],T=[];for(const w of list(q.marks)){const id=w?.id||w,a=named(art.all(),id),t=named(things.all(),id);if(!a&&!t)throw Object.assign(Error(`There is no mark called ${JSON.stringify(id)}.`),{code:'NO_DESIGN'});(a?A:T).push((a||t).id)}q.art??=A;q.pierced??=T}
 const D=asked(q);if(!D.length)return q;const from=Math.max(...D.map(d=>d.from)),to=Math.min(NOW,...D.map(d=>d.to)),born=D.map(bornIn).filter(Boolean)
 if(!q.place&&!q.people&&q.lat==null){const id=list(D[0].people)[0],own=(D[0].groups||[]).find(g=>require('./places.cjs').who(g,cultures)?.cultures.some(c=>c.id===id));q.people=own||id}
 if(q.year==null&&from<=to&&!/\d{3}|centur/i.test([q.place,q.people].join(' '))/* "Moors, 1100" */){q.year=Math.round(Math.min(to,Math.max(from,Math.min(1905,to),from+(to-from)*.3)))/* from then on there are photographs and measured drawings */;if(born.length)q.year=Math.min(to,Math.max(q.year,Math.min(...born.map(b=>b[0]))+25))}
 return q}
exports.open=q=>{const D=asked(q);if(!D.length)return q;const first=k=>D.find(d=>d[k]!=null)?.[k],born=D.map(bornIn).filter(Boolean)
 if(!q.sex){const S=new Set(D.map(d=>d.sex).filter(s=>/^[FM]$/.test(s)));if(S.size===1)q.sex=[...S][0]}
 if(Number.isFinite(+q.year)&&q.age==null){const a=Math.max(18,...D.map(d=>d.age?.[0]??18),...born.map(b=>q.year-b[1])),b=Math.min(70,...D.map(d=>d.age?.[1]??95),...born.map(b=>q.year-b[0]));if(a<=b)q.within=[a,b]}
 q.rank??=list(first('rank')).at(-1);q.work??=list(first('work'))[0];q.faith??=list(first('faith'))[0];q.married??=first('married');const day=list(first('occasion'));if(day.length&&!day.some(x=>DAY.test(x)))q.occasion??=day.find(x=>/^(feast|office)$/.test(x))||day[0]
 const low=d=>(d.parts||[]).some(p=>/^(trunk|back|leg)$/.test(p.on))&&!d.parts.some(p=>/^(head|neck|hand|palm)$/.test(p.on||'head'));if(D.some(low)&&q.sex!=='F'&&q.dress!=='plain')q.chest??='bare';if(D.some(d=>(d.parts||[]).length&&d.parts.every(p=>p.on==='leg')))q.cut??='thigh'
 return q}
const era=y=>y<0?`${-y} BC`:String(y),years=d=>`${era(d.from)} to ${d.to>=NOW?'today':era(d.to)}`
exports.strange=(q,k,cultures)=>{const out=[];for(const[all,v,lets]of[[art.all(),q.art,art.allowed],[things.all(),q.pierced,(id,{age})=>age>=18||'Nothing goes through the skin of anybody under eighteen.']])for(const w of byName(v)){const d=named(all,w);if(!d)continue;const ok=lets(d.id,{age:k.age});if(ok!==true){out.push(`“${d.name}” was asked for and is not here. ${ok}`);continue}
  if(who.theirs(d,k))continue;const land=[...new Set(list(d.people).map(id=>cultures.find(c=>c.id===id)?.name).filter(Boolean))].slice(0,3),of=d.groups?.length?d.groups.slice(0,3):land;out.push(`“${d.name}” is here because it was asked for: ${/^[FM]$/.test(d.sex)?d.sex==='F'?'women':'men':'people'} of ${of.join(', ').replace(/, ([^,]*)$/,' and $1')} wore it, ${years(d)}.`)}return out}
exports.list=({people}={})=>[...art.catalogue().map(d=>({...d,groups:named(art.all(),d.id).groups||[],sure:named(art.all(),d.id).sure})),...things.catalogue().map(d=>({...d,groups:named(things.all(),d.id).groups||[],sure:named(things.all(),d.id).sure,through:true}))].filter(d=>!people||d.people.includes(people)).map(({colours,...d})=>d)
