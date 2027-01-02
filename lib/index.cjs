/* Limner: a drawn or painted portrait of an invented person of any time and place. Everything is code: no image model, no network.

     const limner = require('limner')
     const {image, about} = await limner.draw({place: 'Kyoto', year: 1780, sex: 'F', age: 24, light: 'shroud'})   // image: a PNG Buffer
     const studio = await limner.open({pages: 3})          // keep the browser open for many
     for (const q of requests) await studio.draw(q)
     await studio.close()
     await limner.draw(q, {progress: f => meter(f)})       // f: how much is done, 0..1, for a meter
     const desk = await limner.open({pages: 1, keep: true}) // for trying things out on one person: only what changed is made again

   limner.plan(request) -> {spec, about}      the drawing instructions and the evidence, without drawing (world.cjs says what a request may hold)
   limner.marks({people}) -> list             the paint, tattoos, scars and things through the skin there are; plan({marks: id}) asks for one, plan({marks: false}) for none
   limner.honours({place, year}) -> list      the dress of honour there was, whose it was and what it meant; plan({honours: true}) or a title asks for it
   limner.sitter({...}) -> spec               one sitter from your own numbers and outfit (person.cjs)
   limner.shaded(spec), limner.alike(a, b)    what is left of a sitter in shadow, and whether a picture you have can stay (shade.cjs)
   limner.words(description, {seed})          a plain spec from comma-separated phrases (docs/FROM-WORDS.md)
   limner.nordic: {dress, describe, mediumFor}  the wardrobe of Sweden, Norway and the Faroes 1450-2026
   limner.version                             changes whenever anything that touches a picture changes: use it in the names of kept drawings */
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto')
const world=require('./world.cjs'),wardrobe=require('./wardrobe.cjs'),MADE=require('./made.cjs'),{ENGINE,files:scripts}=require('./engine-files.cjs')
const read=f=>fs.readFileSync(path.join(ENGINE,f)),sha=t=>createHash('sha256').update(t).digest('hex')
let digest;exports.engineFiles=scripts
Object.defineProperty(exports,'version',{enumerable:true,get:()=>digest??=sha(scripts().map(f=>sha(read(f))).join('')+sha(read('figure.bin'))).slice(0,16)})
exports.plan=world.plan;exports.honours=world.honours;exports.marks=q=>require('./body-ask.cjs').list(q);exports.cultures=()=>world.cultures().map(c=>({id:c.id,name:c.name,places:c.places,peoples:c.peoples||[],countries:c.countries,from:Math.min(...c.periods.map(p=>p.from)),to:Math.max(...c.periods.map(p=>p.to)),outfits:c.outfits.length,honours:c.honours.length}))
/* What a name of a people means here, and all such names (world/names.json). */
exports.who=text=>require('./places.cjs').who(text,world.cultures());exports.peoples=()=>require('./places.cjs').peoples(world.cultures())
exports.sitter=require('./person.cjs').sitter;exports.likeness=require('../engine/likeness.js');exports.chance=require('./chance.cjs');Object.assign(exports,require('./shade.cjs'))
exports.nordic={dress:wardrobe.dress,describe:require('./wardrobe-words.cjs').describe,mediumFor:require('./nordic-media.cjs').mediumFor,MEDIA:require('./nordic-media.cjs').MEDIA,sources:()=>require('./wardrobe-sources.json')}
exports.media=world.media
const listOf=(file,re)=>[...read(file).toString('utf8').match(re)[1].matchAll(/(?:^|[,{\n])\s*(\w+):/g)].map(m=>m[1])
exports.lights=()=>{const s=read('light.js').toString('utf8'),a=s.indexOf('const PRESETS={'),b=s.indexOf('SI.lights=PRESETS');return[...s.slice(a,b).matchAll(/^ (\w+):/gm)].map(m=>m[1])}
exports.backgrounds=()=>['none',...listOf('ground.js',/const WALL=\{([^}]*)\}/)]
/* The sizes a picture can be asked in. sheet: the whole paper or canvas, 1024 x 1280. square: head and shoulders. wide: the same sitter with more room at the sides, 2156 x 813. */
const SHAPE={sheet:[1024,1280],square:[512,512],wide:[2156,813]}
const TYPE={png:'image/png',webp:'image/webp',jpg:'image/jpeg',jpeg:'image/jpeg'}
/* keep: every page keeps its last sitter, and the next picture starts from him: the same person in another technique or light, or in another coat, costs only what differs, and is the same picture to the last bit. For an interface where
   somebody tries things out; a first sitter takes about a tenth longer to build, and a page some more memory. */
exports.open=async({pages=2,chrome,keep=false,later=false,log=()=>{}}={})=>{const B=await require('./browser.cjs').open({chrome,log,pages}),src=later?require('./browser.cjs').sourceLater():require('./browser.cjs').source(),fresh=async()=>{const p=await B.page(src);if(keep)await p.evaluate(()=>{SI.keep={}});return{p,n:0}}
 const idle=[],waiting=[];let made=0
 const take=async()=>{if(idle.length)return idle.pop();if(made<pages){made++;try{return await fresh()}catch(e){made--;throw e}}return new Promise(r=>waiting.push(r))},give=q=>{const w=waiting.shift();w?w(q):idle.push(q)}
 /* pictures(spec, [{shape, size:[w,h] or px, type, quality}]) -> [Buffer]: any number of pictures of one sitter; the clothes are cut only once. */
 const inPage=async([s,wants,told])=>{if(told)SI.follow({spec:s,fn:f=>console.debug('limner: progress '+f),shape:wants.every(w=>w.shape==='wide')?' wide':'',draws:new Set(wants.map(w=>w.shape==='wide'?'wide':'sheet')).size,files:wants.length});try{const pack=(c,type,quality)=>SI.file(c,{type,quality,text:true})
  const fit=(c,x,y,w,h,W,H)=>x===0&&y===0&&W===c.width&&H===c.height&&w===W&&h===H?c:SI.shrink(c,x,y,w,h,W,H),clamp=(v,b)=>Math.max(0,Math.min(b,v)),out=[];let sheet,wide,close;const tall=()=>sheet??=SI.draw(s)
  if(wants.every(w=>w.shape==='wide')){for(const w of wants)wide??=SI.draw(s,{w:2156,h:813,wide:true})}
  for(const w of wants){const[W,H]=w.size;let c;if(w.shape==='wide'){wide??=SI.draw(s,{w:2156,h:813,wide:true,built:tall().built});c=fit(wide,0,0,wide.width,wide.height,W,H)}else if(w.shape==='square'){/* whoever is seen whole: the camera comes to his head */if(s.stance&&!close)close=SI.draw({...s,frame:{...s.frame,camera:undefined,close:true}},{w:1024,h:1280,...(sheet?{built:sheet.built}:{})});/* a picture that shows somebody small and whole (media-atelier-*.js) has a closer view of its own: the camera, not a crop *//* closer: true, or a function that says what is asked for instead (null: the sheet itself is close enough) */const nearer=SI.media[s.medium?.id]?.closer,q=typeof nearer==='function'?nearer(s):nearer||SI.atelier.take(SI.faceless(s))?s:null,t=s.stance?close:q?close??=SI.draw(q,{square:Math.round(clamp(Math.max(...wants.filter(w=>w.shape==='square').flatMap(w=>w.size))*1.25,1200))}):tall(),{x,top,chin}=t.head,side=Math.min(t.width,(chin-top)/.66);c=fit(t,clamp(x-side/2,t.width-side),clamp(top-side*.09,t.height-side),side,side,W,H)}else{const t=tall();c=fit(t,0,0,t.width,t.height,W,H)}SI.stage('file');out.push(await pack(c,w.type,w.quality))}SI.later?.whole();return out}finally{if(told)SI.follow()}}
 const want=o=>{const shape=o.shape||'sheet',S=SHAPE[shape];if(!S)throw Error(`There is no shape "${shape}": ${Object.keys(SHAPE).join(', ')}.`);const size=Array.isArray(o.size)?o.size:o.size?[+o.size,Math.round(o.size*S[1]/S[0])]:S,type=TYPE[o.type||'png'];if(!type)throw Error(`Pictures can be ${Object.keys(TYPE).join(', ')}.`);return{shape,size:size.map(v=>Math.max(16,Math.round(v))),type,quality:o.quality??.9}}
 const pictures=async(spec,list,{progress}={})=>{const wants=list.map(want);let q=await take(),fail;for(let go=0;go<2;go++)try{/* a fresh page now and then keeps the graphics memory small */if(++q.n>60){await q.p.close();q=await fresh()}q.p.progress=progress&&(f=>{try{progress(f)}catch{}});const r=await q.p.evaluate(inPage,[spec,wants,!!progress]);give(q);const as=MADE.photograph(spec.medium?.id)/* what looks like a photograph says in the file that it is none (made.cjs) */;return r.map(b=>{b=Buffer.from(b,'base64');return as?Buffer.from(MADE.sign(b)):b})}catch(e){fail=e;try{await q.p.close()}catch{}try{q=await fresh()}catch(e){made--;const w=waiting.shift();if(w)take().then(w,()=>{});throw e}}give(q);throw fail}
 const draw=async(request,o={})=>{const plan=request.spec?request:world.plan(request),[image]=await pictures(plan.spec,[o],o);return{image,...plan}}
 /* run(fn, arg): your own function inside a page with the engine (the global SI), for measuring and for tests. */
 const run=async(fn,arg)=>{const q=await take();try{return await q.p.evaluate(fn,arg)}finally{give(q)}}
 return{draw,pictures,run,close:B.close}}
/* One picture, and the browser is closed again. */
exports.draw=async(request,o={})=>{const s=await exports.open({pages:1,later:true/* only what this sitter needs is compiled */,...o});try{return await s.draw(request,o)}finally{await s.close()}}
// Look up and check the settings of a sitter without opening a browser.
exports.shapes=require('../world/shapes.cjs')
exports.check=(spec,changes)=>require('./settings.cjs').check(spec,changes)
Object.defineProperty(exports,'settings',{enumerable:true,get:()=>require('./settings.cjs').settings})
Object.defineProperty(exports,'words',{enumerable:true,get:()=>require('./words.cjs')})
