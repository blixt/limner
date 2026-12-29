/* What somebody else gets who installs this library: the package as npm makes it (package.json, "files"), unpacked in another place and used there. No browser and no network. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process'),ROOT=path.join(__dirname,'..')
test('the packed library is whole: it plans, and the editor can be put together and served from it',t=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'limner-pack-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 execFileSync('npm',['pack','--pack-destination',dir,'--ignore-scripts','--silent'],{cwd:ROOT,env:{...process.env,npm_config_cache:path.join(dir,'npm'),npm_config_offline:'true',npm_config_update_notifier:'false'},stdio:'pipe'})
 const file=fs.readdirSync(dir).find(f=>f.endsWith('.tgz'));assert.ok(file,'npm pack made nothing');execFileSync('tar',['-xzf',path.join(dir,file),'-C',dir]);const home=path.join(dir,'package'),run=(...a)=>execFileSync(process.execPath,a,{cwd:home,encoding:'utf8',maxBuffer:1e8})
 // Every file of the package can be read by itself: whatever it asks for came along. (playwright-core, the one dependency, is only asked for when a browser is opened.)
 run('-e',`for(const f of require('fs').readdirSync('lib'))if(f.endsWith('.cjs'))require('./lib/'+f)`)
 assert.match(run('bin/limner.cjs','plan','--place','Kyoto','--year','1780'),/Japan/)
 const got=JSON.parse(run('-e',`const p=require('./tools/bundle.cjs').parts();console.log(JSON.stringify(Object.fromEntries(Object.entries({html:p.html,css:p.css,app:p.app,...p.assets}).map(([k,v])=>[k,v.length]))))`));for(const k of['html','css','app','engine','figure','mind','world','worker','thumbs'])assert.ok(got[k]>500,k+': '+got[k])
 // as `limner edit` does
 assert.equal(run('-e',`(async()=>{const s=await require('./editor/server.cjs').serve({port:0}),r=await fetch(s.url),t=await r.text();await s.close();process.stdout.write(r.status+(r.ok?'':' '+t))})()`),'200')})
