/* What always holds, whoever asks: people under eighteen wear ordinary clothes that cover them to the throat. The engine sees to it as well (the shift cannot be taken off, necklines of children are high);
   here the editor never even asks for anything else. clean(spec) is run on every change and on everything that is opened. */
const GROWN=new Set(['chest_halter']),OPEN={neck_cm:3,open_cm:3,slit_cm:3,depth_cm:3,skin_v_cm:0,low_cm:0,gap_cm:8,gap_top_cm:0,sheer:0},HIGH={V:'round',deep_v:'round',off_shoulder:'round',round_low:'high',square_low:'high',square:'round',cowl:'round',wrap:'round',boat:'round'}
let parts=null;exports.setParts=byId=>{parts=byId}
exports.grownOnly=(id,age=0)=>age<18&&GROWN.has(id)||age<(parts?.get(id)?.grown||0)
/* The catalogue says from what age a cut may be chosen, and how open a child's collar may be. */
const fit=(w,age)=>{const p=parts?.get(w.id);if(!p||age>=18)return w;let n=w;for(const o of p.options||[]){const v=w[o.key];if(o.kind==='choice'){const now=v??o.at,x=o.values.find(q=>q.id===now);if(x?.grown>age){const y=o.values.find(q=>!q.grown);if(y)n={...n,[o.key]:y.id}}}else if(o.childMost!=null&&age<14&&(v??o.at)>o.childMost)n={...n,[o.key]:Math.max(o.lo,o.childMost)}}return n}
/* ---- the bare chest ----
   The same rule as SI.bareChest in engine/compose.js. A man from eighteen, when he is meant to be. A woman from twenty-one, and only in the very dress that is known to have been worn so: `attested` names the outfit and its pieces, and no other word lets her be.
   There is no control for women anywhere. "Keep everybody covered" (coverAll) goes before all of it. */
let coverAll=false;exports.coverAll=v=>v===undefined?coverAll:(coverAll=!!v)
const facts=s=>{const b=s.body||{};return{ages:[s.age,b.age??s.age],sex:[s.female,b.female??s.female]}},grownMan=s=>{const{ages,sex}=facts(s);return ages.every(a=>a>=18)&&sex.every(f=>f<=.5)}
const attested=s=>typeof s.attested==='string'&&s.attested.includes(': ')&&s.attested.slice(s.attested.indexOf(': ')+2)===(s.wear||[]).map(w=>w.id).join(' ')
/* Trousers, a skirt or swimwear can be seen under this: a chest that is bare, or one top of today that ends at the hips (SI.rolled in engine/compose.js). */
exports.showsWaist=s=>{const W=s?.wear||[],on=W.filter(w=>/^chest_/.test(w.id));return s?.bare==='chest'||(s?.age??30)>=18&&!W.some(w=>/^outer_/.test(w.id))&&(on.some(w=>w.id==='chest_top')||on.length===1&&(/^chest_(knit|sweatshirt)$/.test(on[0].id)||/^chest_(tshirt|polo)$/.test(on[0].id)&&on[0].sleeve==='short'))}
exports.mayBare=s=>!!s&&!coverAll&&grownMan(s)
exports.bareOk=s=>{if(s.bare!=='chest'||coverAll)return false;const{ages,sex}=facts(s);return grownMan(s)||sex.every(f=>f>.5)&&ages.every(a=>a>=21)&&attested(s)}
/* A woman whose chest is bare, in the very dress that is known to have been worn so. All of her figure can be set as with everybody; only for the breast there is no control (model.js, BREAST). */
exports.herDress=s=>s?.bare==='chest'&&s.female>.5
const cover=exports.cover=s=>{const{bare,attested,...r}=s;return r}
/* What lies on the skin of a bare chest and what would cover it: shirts, coats and collars come off; a cloth, a cloak or a chain stays. */
const SEWN=/^chest_(?!wrap|halter|breast)|^outer_(?!draped|mantle|natural_cape|carry_cloth|poncho|felt_cloak|shawl|cloak)|^neck_(?!torc|bead_collar|breast_ornament|garland|yoke_chains)/,off=new WeakMap()
exports.covers=id=>/^chest_/.test(id)&&SEWN.test(id)
exports.setBare=(s,on)=>{if(on){const old=s.wear||[],wear=old.filter(w=>!SEWN.test(w.id));if(wear.length<old.length)off.set(wear,old);return{...s,bare:'chest',wear:wear.length<old.length?wear:old}}/* and on again what was taken off for it */const wear=off.get(s.wear)||s.wear;return{...cover(s),wear}}
/* Another year: her dress is known for its own years, not for that one. */
exports.dated=(s,year)=>exports.herDress(s)&&year!==s.year?{...cover(s),year}:{...s,year}
exports.clean=spec=>{const age=+spec.age;let s=spec;if(!(age>=2&&age<=120))s={...s,age:Math.min(120,Math.max(2,age||35))}
 if((s.bare!=null||s.attested!=null)&&(!exports.bareOk(s)||s.attested!=null&&!(s.female>.5)))s=cover(s)
 if(s.age<18){let wear=s.wear||[],touched=false;wear=wear.filter(w=>!exports.grownOnly(w.id,s.age)||(touched=true,false)).map(w=>{let n=fit(w,s.age);for(const k in OPEN)if(typeof w[k]==='number'&&w[k]>OPEN[k]&&/^(chest|neck|outer)_/.test(w.id))n={...n,[k]:OPEN[k]};if(HIGH[w.neck]&&/^chest_/.test(w.id))n={...n,neck:HIGH[w.neck]};if(n!==w)touched=true;return n});if(touched)s={...s,wear};if(s.neckline!=null){const{neckline,...rest}=s;s=rest}}
 if(s.age<18&&s.beard)s={...s,beard:null}
 /* The paint of a shop is for grown people. What a people wears for a feast (lips.bare, body_art) is no cosmetics. */
 if(s.age<18&&s.makeup){const{makeup,...rest}=s;s=rest;if(s.lips?.col){const{col,amount,...lips}=s.lips;s={...s,lips}}}
 return s}
/* Something from outside: only what a spec may hold, in sensible measures. Never trusts a file. */
const KEEP=new Set(['seed','year','age','female','child','bones','body','pose','hands','with','seat','stance','limbs','barefoot','gaze','skin','eyes','brows','lashes','lids','lips','lipTone','cheeks','nose','ears','jaw','neck','outline','nails','teeth','marks','body_art','makeup','hair','beard','wear','neckline','shift','bare','attested','light','background','medium','frame','warm','look','face','asymmetry','coil','cuffs'])
exports.fromOutside=(o,more=[])=>{if(!o||typeof o!=='object'||Array.isArray(o))throw Error('This is not a Limner person.');const s={};for(const k in o)if(KEEP.has(k)||more.includes(k))s[k]=o[k];if(!Number.isFinite(+s.year)&&!Number.isFinite(+s.age))throw Error('This is not a Limner person.');const tame=(v,d=0)=>d>6?null:typeof v==='number'?Number.isFinite(v)?v:0:typeof v==='string'?v.slice(0,200):typeof v==='boolean'||v===null?v:Array.isArray(v)?v.slice(0,400).map(x=>tame(x,d+1)):typeof v==='object'&&v?Object.fromEntries(Object.entries(v).slice(0,400).map(([k,x])=>[k,tame(x,d+1)])):null
 const t=tame(s);t.year=Math.round(Math.max(-40000,Math.min(2026,+t.year||1900)));t.seed=(+t.seed||1)>>>0;t.female=Math.max(0,Math.min(1,+t.female||0));t.wear=(Array.isArray(t.wear)?t.wear:[]).filter(w=>w&&typeof w.id==='string');if(t.body_art!==undefined){const L=(Array.isArray(t.body_art)?t.body_art:[]).filter(w=>w&&typeof w.id==='string');if(L.length)t.body_art=L;else delete t.body_art}return exports.clean(t)}
