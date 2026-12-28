/* Embroidery that has its place, as the evidence may ask for it (engine/wear-patterns-placed.js): the names of the figures and of the whole sets, read from the engine itself, and what is wrong with an order. */
const fs=require('fs'),path=require('path'),E=path.join(__dirname,'../engine'),read=f=>fs.readFileSync(path.join(E,f),'utf8')
const all=re=>f=>[...read(f).matchAll(re)].map(m=>m[1])
exports.figures=[...fs.readdirSync(E).filter(f=>/^motif.*\.js$/.test(f)).flatMap(all(/^\s*(?:motif\.)?add\('(\w+)'/gm)),...all(/^sign\('(\w+)'/gm)('motif.js').map(n=>'sign_'+n)]
exports.whole=['festive','court']/* robes worked all over: wear-robes-qing.js draws these */
exports.sets=[...all(/^ (\w+):(?:ming\b|\(?\w*\)?=>)/gm)('wear-patterns-sets.js')]
exports.places=['breast','back','shoulders','shoulder_tops','skirt','skirt_sides','sleeves','breast_sides','mantle','arms','cuffs','hem']
const HEX=/^#[0-9a-f]{6}$/i,num=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b
exports.wrong=(k,v)=>{const bad=[];if(k==='worked'){for(const n of[].concat(v))if(n!=='none'&&!exports.sets.includes(n)&&!exports.whole.includes(n))bad.push(`no set ${n} (${[...exports.whole,...exports.sets].join(', ')})`);return bad}
 if(!Array.isArray(v))return['is a list of figures']
 v.forEach((q,i)=>{const say=m=>bad.push(`${i+1}: ${m}`);if(q.figure!=='band'&&!exports.figures.includes(q.figure))say('no figure '+q.figure);if(q.figure==='band'&&!(q.cloth&&require('./cloths.cjs')[q.cloth.name]))say('a band needs a cloth')
  if(typeof q.at==='object'?!num(q.at.x??0,-60,60)||!num(q.at.down??0,-30,120)||!/^(front|back|top)$/.test(q.at.side||'front'):q.at&&!exports.places.includes(q.at))say('at? '+JSON.stringify(q.at));if(q.figure==='band'&&!/^(arms|cuffs)$/.test(q.at))say('a band lies on arms or cuffs')
  if(!num(q.cm,.5,150))say('cm? '+q.cm);if(q.work&&!/^(silk|gold)$/.test(q.work))say('work? '+q.work);for(const c of Object.values(q.col||{}))if(c!=='none'&&!HEX.test(c))say(c+' is not a hex')});return bad}
