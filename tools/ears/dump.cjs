/* Capture the unmodified head that the four landmark curves refer to.
   The result must not depend on the ear data we are rebuilding. */
const path=require('node:path'),fs=require('node:fs')
const output=path.resolve(process.argv[2]||'.')
process.chdir(path.join(__dirname,'../..'))
const SI=require('../still.cjs').engine(),L=require('../../lib/index.cjs')
const q=L.plan({medium:'passport',seed:'ear',place:'London',year:2015,sex:'F',age:30}).spec
q.body={...q.body,shapes:{},born:Array(100).fill(0),typical:true}
delete q.ears
q.pose={yaw:0,pitch:0,roll:0}
let template
SI.ears.carve=({fig},s,P)=>{
 if(!template&&fig.rest.length>3e5)template={
  before:Float32Array.from(P),rest:Float32Array.from(fig.rest),idx:Uint32Array.from(fig.idx)
 }
}
SI.build(SI.faceless(q))
if(!template)throw Error('Missing template')
fs.mkdirSync(output,{recursive:true})
for(const [key,a] of Object.entries(template))
 fs.writeFileSync(path.join(output,key+'.bin'),Buffer.from(a.buffer))
