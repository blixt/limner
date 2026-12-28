/* Every control the editor shows for a technique changes the picture (tools/controls.cjs says how it is tried). About five minutes for all; PART=1/4 .. 4/4 runs a quarter. */
const test=require('node:test'),assert=require('node:assert/strict'),{pairs,check}=require('../tools/controls.cjs')
const[k,n]=(process.env.PART||'1/1').split('/').map(Number)
test(`no control does nothing (part ${k} of ${n})`,{skip:!!process.env.SKIP_DRAW},async()=>{const L=pairs().filter((_,i)=>i%n===k-1);assert.ok(L.length>140/n-1);const dead=(await check(L)).filter(r=>!r.share);assert.equal(dead.length,0,'nothing changes: '+dead.map(d=>`${d.medium} ${d.key} (${d.a} against ${d.b})`).join('; '))})
