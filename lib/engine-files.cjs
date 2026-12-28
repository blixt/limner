/* Which files the engine is made of, in the order they load: the core first, then every maker (clothes, hair, media) by name, the plain cloths last. */
const fs=require('node:fs'),path=require('node:path')
const ENGINE=exports.ENGINE=path.join(__dirname,'../engine')
const CORE=exports.CORE=['base.js','progress.js','quick-bytes.js','quick.js','kernel.js','file.js','fields.js','figure.js','gpu.js','pixels.js','kit.js','oil.js','oil-face.js','oil-hair.js','oil-cloth.js','shade-eye.js','shade-hair.js','scene.js','body.js','cloth.js','light.js','ground.js','compose.js','study.js','hand-shape.js','hand.js','seat.js','pose.js','steps.js','live.js'],LAST=exports.LAST='fabric-basic.js'
/* files(only): the core with only these makers, or with all of them. */
exports.files=only=>[...CORE,...(only||fs.readdirSync(ENGINE).filter(f=>f.endsWith('.js')&&!CORE.includes(f)&&f!==LAST).sort()),LAST]
