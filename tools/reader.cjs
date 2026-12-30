/* What the two translators from JavaScript to C have in common (small-c.cjs: small functions that a loop in C asks; loops.cjs: whole loops; docs/ENGINE.md says when to take which): the files of the engine, and node's own reader of JavaScript.
   With that nothing has to be installed, but node only lends it when it is told so at the start: a program that translates begins with require('./reader.cjs').again(__filename) and is started once more with that word. */
const fs=require('node:fs'),path=require('node:path'),FLAG='--expose-internals',ENGINE=path.join(__dirname,'../engine')
exports.again=file=>{if(process.execArgv.includes(FLAG))return;process.exit(require('node:child_process').spawnSync(process.execPath,[...process.execArgv,FLAG,file,...process.argv.slice(2)],{stdio:'inherit'}).status)}
/* The text as a tree (ESTree), with lines and columns. */
exports.parse=src=>require('internal/deps/acorn/acorn/dist/acorn').parse(src,{ecmaVersion:'latest',locations:true})
/* [name, text, path] of every file of the engine that says something like `word`. What is only numbers is not looked at. */
exports.files=(word,dir=ENGINE)=>fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&!/^(quick-bytes|hand-|designs-)/.test(f)).sort().map(f=>[f,fs.readFileSync(path.join(dir,f),'utf8'),path.join(dir,f)]).filter(f=>word.test(f[1]))
