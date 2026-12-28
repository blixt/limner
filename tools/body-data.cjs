/* The designs of the skin are data (world/body/<region>.json, docs/BODY.md). The engine runs in a page and in a worker, where nothing can be read from a disk: so each region also stands beside it as engine/designs-<region>.js.
   node tools/body-data.cjs [--check]      writes what has changed; --check only says whether the two agree (test/body-art.test.cjs asks). What is wrong in the data is said first, and then nothing is written. Never edit the written files. */
const fs=require('node:fs'),path=require('node:path'),ROOT=path.join(__dirname,'..'),FROM=path.join(ROOT,'world/body'),TO=path.join(ROOT,'engine')
/* What the pictures need of a design; who wore it, why and who says so stays in world/body for the planner. */
const KEEP=['id','name','make','age','sets','shake_mm','colours','parts']
const text=(region,L)=>`/* Written by tools/body-data.cjs from world/body/${region}.json: change it there. */\n;(SI.designs??=[]).push(\n${L.map(d=>JSON.stringify(Object.fromEntries(KEEP.filter(k=>d[k]!=null).map(k=>[k,d[k]])))).join(',\n')});\n`
exports.regions=()=>fs.existsSync(FROM)?fs.readdirSync(FROM).filter(f=>f.endsWith('.json')).sort().map(f=>f.slice(0,-5)):[]
exports.wanted=()=>new Map(exports.regions().map(r=>['designs-'+r+'.js',text(r,JSON.parse(fs.readFileSync(path.join(FROM,r+'.json'),'utf8')))]))
/* -> the files that differ from the data (written unless check) */
exports.write=({check=false}={})=>{const want=exports.wanted(),off=[];for(const f of fs.readdirSync(TO))if(/^designs-.*\.js$/.test(f)&&!want.has(f)){off.push(f);if(!check)fs.unlinkSync(path.join(TO,f))}for(const[f,s]of want){const p=path.join(TO,f);if(!fs.existsSync(p)||fs.readFileSync(p,'utf8')!==s){off.push(f);if(!check)fs.writeFileSync(p,s)}}return off}
/* What is amiss in the data: [`id: what`]. */
exports.wrong=()=>{const B=require('../lib/body-art.cjs'),C=new Set(require('../lib/world.cjs').cultures().map(c=>c.id)),ids=new Set(),out=[];for(const d of B.all()){if(ids.has(d.id))out.push(d.id+': twice');ids.add(d.id);for(const w of B.wrong(d,C))out.push(d.id+': '+w)}return out}
if(require.main===module){const bad=exports.wrong();for(const w of bad)console.log(w);if(bad.length)process.exit(1);const check=process.argv.includes('--check'),off=exports.write({check});console.log(off.length?(check?'differ: ':'written: ')+off.join(', '):'nothing changed');if(check&&off.length)process.exit(1)}
