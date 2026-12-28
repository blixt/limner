/* Building in steps (engine/steps.js): is a changed sitter the same as a new one, and what does each kind of change cost? In node, without a browser (tools/still.cjs).
   node tools/steps.cjs [SPECS.cjs (specs-mixed)] [--only name] [--change nose] [--n 4] [--list]
   One sitter after another gets every kind of change in CHANGES, each on the sitter as he was; after each the stepped build is compared with a fresh one bit for bit, and both are timed (milliseconds this thread ran on a processor).
   --list says which steps were made again and why. Clothes, hats and hair to change into come from the other sitters of the list. Everybody is invented.
   --knobs 1/6: every control of the editor (a sixth of them) moved twice in steps, each time against a fresh build. A sixth takes about two minutes; run a few side by side.
   --walk 6 [--seed 3]: instead, six random changes one on top of the other and then all undone again, for every sitter. test/steps.test.cjs does the same with a few sitters. */
const path=require('node:path'),still=require('./still.cjs')
const near=(pool,s,pick)=>pool.filter(q=>q.name!==s.name&&(q.female>.5)===(s.female>.5)&&(q.age<14)===(s.age<14)).sort((a,b)=>Math.abs(a.year-s.year)-Math.abs(b.year-s.year)).map(pick).filter(Boolean)
const swap=(s,re,item)=>{const all=s.wear||[],wear=all.filter(w=>!re.test(w.id));if(item)wear.splice(wear.length===all.length?wear.length:all.findIndex(w=>re.test(w.id)),0,item);return{...s,wear}}
const shape=(s,q)=>({...s,body:{...s.body,shapes:{...s.body?.shapes,...q}}}),worn=(s,re)=>(s.wear||[]).some(w=>re.test(w.id)),other=(s,re)=>q=>q.wear?.find(w=>re.test(w.id)&&!worn(s,new RegExp('^'+w.id+'$')))
const one=(list,r)=>list.length?list[Math.floor(r()*Math.min(list.length,5))]:null,COLS=['#6b2f3a','#3d4f5e','#8a7a4c','#2f4a3a','#a8604a','#d8ccb1'],set=(s,i,q)=>({...s,wear:s.wear.map((w,j)=>j===i?{...w,...q}:w)}),slide=(r,k=.5)=>+((r()*2-1)*k).toFixed(2)
/* name -> (spec, pool, r) => the changed spec, or null where it makes no sense. r: chance. */
const CHANGES=exports.CHANGES={
 'paint a garment':(s,_,r)=>{const i=Math.floor(r()*(s.wear||[]).length);return s.wear?.length?set(s,i,{paint:{...s.wear[i].paint,cloth:one(COLS,r)}}):null},
 'light':(s,_,r)=>({...s,light:{id:one(['window','overcast','candle','sun'],r)}}),
 'medium':s=>({...s,medium:{...s.medium,id:s.medium?.id==='pencil'?'charcoal':'pencil'}}),
 'colour of the hair':(s,_,r)=>s.hair&&{...s,hair:{...s.hair,col:one(['#8a5a30','#3b2a1e','#b08a50'],r),grey:+r().toFixed(2)}},
 'colour of the skin':(s,_,r)=>({...s,skin:{...s.skin,col:one(['#c98f72','#b57a58','#8a5a40'],r)}}),
 'freckles':(s,_,r)=>({...s,skin:{...s.skin,freckles:+r().toFixed(2)}}),
 'colour of the eyes':(s,_,r)=>({...s,eyes:{...s.eyes,iris:one(['#5d7a4a','#4a3626','#6f8290'],r)}}),
 'lids':(s,_,r)=>({...s,eyes:{...s.eyes,lid:+r().toFixed(2)}}),
 'brows':(s,_,r)=>({...s,brows:{...s.brows,thick:+(.6+r()).toFixed(2)}}),
 'cloth in another colour':(s,_,r)=>{const L=(s.wear||[]).map((w,i)=>w.cloth?i:-1).filter(i=>i>=0);if(!L.length)return null;const i=one(L,r);return set(s,i,{cloth:{...s.wear[i].cloth,col:one(COLS,r)}})},
 'cut of a garment':(s,_,r)=>{const L=(s.wear||[]).flatMap((w,i)=>Object.keys(w).filter(k=>typeof w[k]==='number'&&/_cm$/.test(k)).map(k=>[i,k]));if(!L.length)return null;const[i,k]=L[Math.floor(r()*L.length)];return set(s,i,{[k]:+(s.wear[i][k]*(.8+.35*r())).toFixed(1)})},
 'another hair style':(s,pool,r)=>{const h=one(near(pool,s,q=>q.hair&&q.hair.style!==s.hair?.style&&q.hair),r);return h&&{...s,hair:{...h,col:s.hair?.col||h.col}}},
 'nose':(s,_,r)=>shape(s,{'nose-hump-incr':+r().toFixed(2),'nose-scale-horiz':slide(r)}),
 'ears':(s,_,r)=>shape(s,{'ear-scale':slide(r)}),
 'mouth':(s,_,r)=>shape(s,{'mouth-scale-horiz':slide(r)}),
 'chin':(s,_,r)=>shape(s,{'chin-prominent':slide(r)}),
 'another hat':(s,pool,r)=>{const h=one(near(pool,s,other(s,/^head_/)),r);return h&&swap(s,/^head_/,h)},
 'another coat':(s,pool,r)=>{const h=one(near(pool,s,other(s,/^outer_/)),r);return h&&swap(s,/^outer_/,h)},
 'another collar':(s,pool,r)=>{const h=one(near(pool,s,other(s,/^neck_/)),r);return h&&swap(s,/^neck_/,h)},
 'no hat':s=>worn(s,/^head_/)?swap(s,/^head_/):null,
 'no coat':s=>worn(s,/^outer_/)?swap(s,/^outer_/):null,
 'no hair':s=>s.hair?{...s,hair:null}:null,
 'gaze':(s,_,r)=>({...s,gaze:[slide(r,.2),slide(r,.1)]}),
 'weight':(s,_,r)=>({...s,body:{...s.body,weight:+(.2+.7*r()).toFixed(2)}}),
 'turn of the head':(s,_,r)=>({...s,pose:{...s.pose,yaw:slide(r,.3)}}),
 'age':(s,_,r)=>({...s,age:s.age+(s.age<14?1:6)})}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
/* A random walk: `length` times one or two changes on top of what is there, then back the same way, and at the end a fresh sitter's paint and colours alone. Everything is compared with a fresh build of the same spec.
   -> [{change, off: names of what differs, kept, made}] */
exports.walk=(SI,first,pool,{seed=1,length=2,strict=true}={})=>{SI.steps.strict=strict;const r=SI.random(seed),names=Object.keys(CHANGES),specs=[SI.faceless(first)],what=['as he is'];while(specs.length<=length){let s=specs.at(-1);const did=[];for(let go=0;did.length<1+(r()<.6)&&go<40;go++){const n=names[Math.floor(r()*names.length)],z=CHANGES[n](s,pool,r);if(z&&!same(z,s)&&!did.includes(n)){s=z;did.push(n)}}specs.push(s);what.push(did.join(' + '))}
 const fresh=specs.map(s=>still.digest(SI.build(s))),out=[];let b=null;for(const[k,i]of[...specs.keys(),...[...specs.keys()].reverse().slice(1)].entries()){b=SI.build(specs[i],{last:b});out.push({change:(k>length?'undo ':'')+what[k>length?i+1:i],off:still.unlike(still.digest(b),fresh[i]),kept:b.kept.length,made:Object.keys(b.took).length-1-b.kept.length})}return out}
if(require.main===module){const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:process.argv[i+1]},has=k=>process.argv.includes('--'+k),file=process.argv[2]&&!process.argv[2].startsWith('--')?path.resolve(process.argv[2]):path.join(__dirname,'specs-mixed.cjs'),pool=require(file).map(s=>s.spec||s),name=arg('only'),only=arg('change'),specs=pool.filter(s=>!name||s.name.includes(name)).slice(0,+arg('n',99))
 const SI=still.engine(),{ran}=still,r=SI.random(+arg('seed',1)),got=[]
 if(has('knobs')){/* Every slider, choice and colour of the editor, put somewhere and then somewhere else: is he as he was put last? */
  const M=require('node:module'),find=M._resolveFilename;M._resolveFilename=function(q,...a){return q==='limner:shapes'?path.join(__dirname,'../world/shapes.cjs'):find.call(this,q,...a)};const E=require('../editor/app/model.js'),[k,of]=String(arg('knobs')||'1/1').split('/').map(Number),s={...specs[0],beard:specs[0].beard||(specs[0].female>.5?null:pool.find(q=>q.beard)?.beard)}
  const list=E.SECTIONS.flatMap(x=>E.groupsOf(x.id)).flatMap(g=>g.controls).filter((c,i)=>i%(of||1)===(k||1)-1&&(!c.when||c.when(s)));let b=SI.build(s,{last:null}),n=0,bad=0,idle=[];for(const c of list){const L=c.limits?.(s)||c,v=c.kind==='colour'?['#6b2f3a','#8a7a4c']:c.kind==='choice'?[c.values.at(-1).id,c.values[0].id]:c.kind==='range'?[.2,.8].map(t=>L.lo+(L.hi-L.lo)*t):null;if(!v)continue;for(const side of c.pair?['l',undefined]:[undefined]){const x=SI.build(c.set(s,v[0],side),{last:b}),z=c.set(s,v[1],side);b=SI.build(z,{last:x});const d=still.digest(b),off=still.unlike(d,still.digest(SI.build(z)));n++;if(off.length){bad++;console.log(`${c.id}${side?', left':''} DIFFERS: ${off.slice(0,5).join(', ')}`)}else if(!still.unlike(d,still.digest(x)).length)idle.push(c.id)}}
  console.log(`${n} moves of ${list.length} controls, ${bad} not as they were put last; the build is the same either way (light, paint, or nothing): ${[...new Set(idle)].join(' ')}`);process.exit(bad?1:0)}
 if(has('walk')){let n=0,bad=0;for(const[i,q]of specs.entries()){const t=ran(),L=exports.walk(SI,q,pool,{seed:+arg('seed',1)*1000+i,length:+arg('walk')||4}),off=L.filter(x=>x.off.length);n+=L.length;bad+=off.length;console.log(`${q.name.slice(0,30).padEnd(30)} ${L.length} builds, ${off.length?'DIFFER: '+off.map(x=>x.change+' ['+x.off.slice(0,4)+']').join('; '):'all the same'}  ${Math.round(ran()-t)} ms   ${has('list')?L.map(x=>x.change+' '+x.kept+'/'+x.made).join(', '):''}`)}console.log(`${n} builds in steps, ${bad} not the same as fresh ones`);process.exit(bad?1:0)}
 const time=f=>{const t=ran(),v=f();return[v,ran()-t]};SI.steps.strict=!has('time')
 for(const q of specs){const s=SI.faceless(q),[first,whole]=time(()=>SI.build(s)),[b0,t0]=time(()=>SI.build(s,{last:null})),off0=still.unlike(still.digest(first),still.digest(b0));console.log(`${q.name.slice(0,30).padEnd(30)} ${off0.length?'DIFFERS '+off0.slice(0,5):'the same'}: fresh ${whole|0} ms, the first time in steps ${t0|0} ms`);let b=b0
  for(const[n,f]of Object.entries(CHANGES)){if(only&&!RegExp(only).test(n))continue;const z=f(s,pool,r);if(!z||same(z,s))continue;b=SI.build(s,{last:b});const[c,step]=time(()=>SI.build(z,{last:b})),[d,fresh]=time(()=>SI.build(z)),off=still.unlike(still.digest(c),still.digest(d)),made=Object.keys(c.took).filter(k=>k!=='build'&&k!=='figure'&&!c.kept.includes(k));b=c;got.push({change:n,step,fresh,off});console.log(`  ${n.padEnd(24)} ${fresh.toFixed(0).padStart(5)} -> ${step.toFixed(0).padStart(5)} ms  ${off.length?'DIFFERS: '+off.length+' things: '+off.slice(0,5).join(', '):'the same'}${has('list')?'   made: '+made.map(k=>k+' '+c.took[k]+(c.why[k]?' ('+c.why[k].replace(/\n/g,'/')+')':'')).join(', '):''}`)}}
 const by={};for(const g of got)(by[g.change]??=[]).push(g);console.log('\n'+'change'.padEnd(26)+' fresh   steps  (mean, ms of processor time)');for(const k in by){const m=f=>by[k].reduce((a,g)=>a+g[f],0)/by[k].length;console.log(k.padEnd(26)+m('fresh').toFixed(0).padStart(6)+m('step').toFixed(0).padStart(8))}
 const bad=got.filter(g=>g.off.length);console.log(`${got.length} changes, ${bad.length} not the same`);process.exitCode=bad.length?1:0}
