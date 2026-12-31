/* Which files the engine is made of, in the order they load: the core first, then every maker (clothes, hair, media) by name, the plain cloths last. */
const fs=require('node:fs'),path=require('node:path')
const ENGINE=exports.ENGINE=path.join(__dirname,'../engine')
const CORE=exports.CORE=['base.js','progress.js','quick-bytes.js','quick.js','kernel.js','small.js','loops.js','sewing.js','file.js','fields.js','figure.js','figure-body.js','skeleton.js','gpu.js','pixels.js','kit.js','oil.js','oil-face.js','oil-hair.js','oil-cloth.js','shade-eye.js','shade-hair.js','skin-base.js','scene.js','body.js','cloth.js','cloth-span.js','cloth-under.js','light.js','ground.js','compose.js','study.js','hand.js','bare.js','seat.js','seat-stand.js','turn.js','drawn.js','pose.js','steps.js','live.js','pots.js'],LAST=exports.LAST='fabric-basic.js'
/* files(only): the core with only these makers, or with all of them. */
exports.files=only=>[...CORE,...(only||fs.readdirSync(ENGINE).filter(f=>f.endsWith('.js')&&!CORE.includes(f)&&f!==LAST).sort()),LAST]
/* program(): the same engine for whoever wants to load only what a sitter needs: {start: [[name, text], ...], parts: {id: text}}. `start` runs in this order; every part is one text and comes when it is asked for (later.js), or ahead, by SI.later.bring(id).
   text(file): how a file is read, for a page without comments (tools/bundle.cjs). */
exports.program=(text=f=>fs.readFileSync(path.join(ENGINE,f),'utf8'))=>{const T=require('./engine-later.json'),of=new Map(T.parts.flatMap(p=>p.files.map(f=>[f,p.id]))),start=[],all=exports.files(),know=new Set(all);for(const f of of.keys())if(!know.has(f))throw Error(`lib/engine-later.json knows ${f}, which is gone: node tools/later.cjs`)
 for(const f of all){const id=of.get(f);if(id){start.push(['later '+f,`SI.later(${JSON.stringify(id)},${JSON.stringify(T.names[f])});`]);continue}start.push([f,text(f)]);if(f==='base.js')start.push(['later.js',fs.readFileSync(path.join(__dirname,'later.js'),'utf8')+`\nSI.later.layers=${JSON.stringify(T.layers)}\n`])}
 return{start,parts:Object.fromEntries(T.parts.map(p=>[p.id,p.files.map(text).join('\n')]))}}
