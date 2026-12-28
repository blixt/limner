/* What goes through lips, noses, ears and cheeks as one people wore it, and what they did to their teeth: ready to put on (M.cat().through, lib/body-things.cjs, docs/BODY.md). In the jewels these lie first, by where they sit, and only those of the sitter's own people, years, sex and age (all, once the settings mix all times); whoever wants another one finds the pieces themselves below, or it by its name in the search. Filed and black teeth are with the mouth. Once on, each piece is a piece like any other: its colours, its measures, taken off by itself. */
const M=require('./model.js'),FEW=require('./short-marks.js')
const known=()=>M.cat()?.through||[],PLACES=[['Lips',/^lip$/],['Nose',/^nose$/],['Ears',/^ear$/],['Cheeks and brows',/^face$/]]
const allowed=(d,s)=>s.age>=Math.max(18,d.age?.[0]??18),suits=(d,s)=>s.year>=d.from&&s.year<=d.to&&(d.for==='any'||(d.for==='F')===(s.female>.5)),home=(d,about)=>!!about?.cultureId&&d.people.includes(about.cultureId)
/* Those of these years, the own people's first. The settings can mix all times, but nobody under eighteen has any. */
const offered=(s,about,anyTime)=>known().filter(d=>d.wear?.length&&allowed(d,s)&&(anyTime||suits(d,s))).map(d=>({d,n:(home(d,about)?2:0)+(suits(d,s)?1:0)})).sort((a,b)=>b.n-a.n).map(x=>x.d)
const item=(d,s)=>{const{era}=require('./controls.js');return{id:'through/'+d.id,name:d.name,short:FEW[d.id]||require('./skinart.js').short(d.name),note:[d.name,`${era(d.from)} to ${d.to>=2026?'today':era(d.to)}`,d.what].filter(Boolean).join('\n'),thumb:'through/'+d.id,dim:!suits(d,s),thing:d}}
/* The groups of the jewels page: [name, items]. */
const groups=(s,about,anyTime)=>{const L=offered(s,about,anyTime).filter(d=>anyTime||home(d,about));return PLACES.map(([name,re])=>[name,L.filter(d=>re.test(d.on[0])).map(d=>item(d,s))]).filter(g=>g[1].length)}
/* Has the sitter this one on? Every piece of it, of the same kind. */
const on=(s,d)=>d.wear.length?d.wear.every(p=>(s.wear||[]).some(w=>w.id===p.id&&w.kind===p.kind&&(p.lip==null||w.lip===p.lip)&&(p.d_cm==null||Math.abs((w.d_cm??p.d_cm)-p.d_cm)<.01))):!!d.teeth&&Object.entries(d.teeth).every(([k,v])=>JSON.stringify(s.teeth?.[k])===JSON.stringify(v))
/* On in place of what hangs in the same holes; a stud in the wing of the nose stays beside a bone through its wall. */
const off=(s,d)=>(s.wear||[]).filter(w=>!d.wear.some(p=>!p.beside&&(p.id===w.id&&!(p.id==='extra_nose_ring'&&/^(stud|flower)$/.test(w.kind)&&!/^(stud|flower|wing)/.test(p.kind))||p.id==='extra_ear_world'&&/^extra_ear_(drop|hoop|stud)$/.test(w.id))))
const put=(s,d)=>({...s,...(d.wear.length?{wear:[...off(s,d),...d.wear.map(({beside,...p})=>p)]}:{}),...(d.teeth?{teeth:{...s.teeth,...d.teeth}}:{})})
/* For the teeth page: ready-made ones, first among the forms there. */
const teeth=()=>known().filter(d=>!d.wear?.length&&d.teeth).map(d=>({id:'through/'+d.id,name:d.name,short:FEW[d.id],note:d.name+'\n'+d.what,thumb:'through/'+d.id,when:s=>allowed(d,s)&&suits(d,s)&&home(d,require('./store.js').get()?.about),on:s=>on(s,d),apply:s=>put(s,d)}))
module.exports={known,allowed,suits,home,offered,groups,on,put,teeth}
