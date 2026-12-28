/* What a picture costs: processor seconds, memory and time, through the same door everybody uses (limner.open().pictures).
   node tools/cost.cjs [SPECS.cjs] [--base REF|DIR] [--n 4] [--want sheet,square,wide:480x181] [--pages 1] [--type png] [--each] [--json]
   Processor seconds are what Chrome used in all its processes (the page and the graphics process), so they say the same on a busy and on an idle computer; the time on the clock does not.
   Every sitter is drawn twice: the first time shaders compile and cloths are woven, so that round is told apart; the second is what one of many costs. Nothing is written. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync,execSync}=require('node:child_process')
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:process.argv[i+1]},ROOT=path.join(__dirname,'..'),EACH=process.argv.includes('--each')
const wants=arg('want','square:512x512,wide:480x181,sheet').split(',').map(t=>{const[shape,z]=t.split(':');return{shape,...(z?{size:z.split('x').map(Number)}:{}),type:arg('type','webp'),quality:.88}})
/* All processes this program started: gigabytes now, and processor seconds so far of the page, the graphics process and the rest. */
const mine=()=>{const rows=execSync('ps -axwwo pid=,ppid=,rss=,time=,command=',{encoding:'utf8',maxBuffer:1<<26}).split('\n').map(l=>l.match(/^\s*(\d+)\s+(\d+)\s+(\d+)\s+(\S+)\s+(.*)$/)).filter(Boolean),own=new Set([process.pid]);for(let more=true;more;){more=false;for(const[,p,q]of rows)if(own.has(+q)&&!own.has(+p)){own.add(+p);more=true}}
 const o={memory:0,page:0,gpu:0,rest:0};for(const[,p,,m,t,c]of rows)if(own.has(+p)&&+p!==process.pid){o.memory+=m/1048576;o[/--type=renderer/.test(c)?'page':/--type=gpu/.test(c)?'gpu':'rest']+=t.split(':').reduce((a,v)=>a*60+ +v,0)}return o}
const measure=async(dir,specs)=>{const L=require(path.join(dir,'lib/index.cjs')),pages=+arg('pages',1),S=await L.open({pages})
 try{const less=(a,b)=>Object.fromEntries(['page','gpu','rest'].map(k=>[k,a[k]-b[k]])),n=specs.length
  /* (Reading the list of processes takes seconds on a busy computer: it is done three times in all, or between all sitters with --each.) */
  const round=async a=>{const t=Date.now(),each=[];let last=a;if(pages>1)await Promise.all(specs.map(s=>S.pictures(s,wants)));else for(const s of specs){const t=Date.now();await S.pictures(s,wants);const e={name:s.medium.id,ms:Date.now()-t};if(EACH){const z=mine();Object.assign(e,less(z,last));last=z}each.push(e)}const ms=(Date.now()-t)/n,z=mine(),d=less(z,a);return{z,cpu:(d.page+d.gpu+d.rest)/n,page:d.page/n,gpu:d.gpu/n,ms,each,gigabytes:z.memory}}
  const first=await round(mine()),warm=await round(first.z);return{...warm,first,gigabytes:Math.max(first.gigabytes,warm.gigabytes)}}finally{await S.close()}}
module.exports={measure}
if(require.main===module)(async()=>{const specs=require(path.resolve(process.argv[2]&&!process.argv[2].startsWith('--')?process.argv[2]:path.join(__dirname,'cost-specs.cjs'))).map(s=>s.spec||s).slice(0,+arg('n',4)),base=arg('base');let dir=base,made
 try{if(base&&!fs.existsSync(path.join(base,'engine'))){dir=made=fs.mkdtempSync(path.join(os.tmpdir(),'limner-base-'));execFileSync('sh',['-c','git -C "$1" archive "$2" engine lib world | tar -x -C "$3" && ln -s "$1/node_modules" "$3/node_modules"','sh',ROOT,base,dir])}
  const out=[];for(const[name,d]of[...(base?[['before',path.resolve(dir)]]:[]),['now',ROOT]])out.push({name,...await measure(d,specs)})
  if(process.argv.includes('--json'))return console.log(JSON.stringify(out))
  for(const o of out){console.log(`${o.name.padEnd(7)} ${o.cpu.toFixed(2)} processor seconds per sitter (page ${o.page.toFixed(2)}, graphics process ${o.gpu.toFixed(2)}), ${Math.round(o.ms)} ms on the clock, ${o.gigabytes.toFixed(1)} GB; first round ${o.first.cpu.toFixed(2)} s, ${Math.round(o.first.ms)} ms`);for(const e of o.each)console.log('   ',e.name.padEnd(12),EACH?`page ${e.page.toFixed(2)}  graphics ${e.gpu.toFixed(2)}  `:'','clock',e.ms)}
  if(base)console.log(`${(out[0].cpu/out[1].cpu).toFixed(1)} times less processor time; load ${os.loadavg()[0].toFixed(0)}`)}finally{if(made)fs.rmSync(made,{recursive:true,force:true})}})().catch(e=>{console.error(e.stack);process.exit(1)})
