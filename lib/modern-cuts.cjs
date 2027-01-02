/* The same menus the page receives from its worker. Read only the
   registrations, without building a sitter or opening a browser. */
const SI={small:(id,env,fn)=>fn,mane:{styles:{}},beardParts:{styles:{}}}
require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../engine/hair-modern.js'),'utf8'),{SI})
module.exports={hair:SI.hairlist,beard:SI.beardlist}
