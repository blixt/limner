/* Hair and beards combed in WebAssembly (hair.c, asked by hair-loops.js) and in JavaScript are the same hair. What a style says comes in as small functions with a name (small.js): one that has none, or one the kernel does not know, only means that its comb runs
   in JavaScript, so the list below also says which styles must not fall back.
   The two ways ask different sines: WebAssembly brings its own (sums.h), the browser has his, and they are apart by one in the last digit now and then. So where they are compared a point may lie as far away as nobody can see, and one hair in many thousands may have
   taken the other side of a yes or no. Two runs of the same way, and any number of hands, must agree to the last bit. */
const test=require('node:test'),assert=require('node:assert/strict'),still=require('../tools/still.cjs');process.env.LIST='all'
const all=require('../tools/specs-hair.cjs'),SI=still.engine(),named=(...l)=>l.map(n=>all.find(s=>s.name===n||s.name.endsWith(' '+n))||assert.fail('no such sitter: '+n)).map(SI.faceless)
const MEN=named('longwig','queue','side1900','textured','under a cap long1650','now undercut','h_topknot'),WOMEN=named('w-1890','w-bob','w-long','under a cap w-plaits','h_low_bun','h_long','now layers'),COILS=named('h_coily','now afro','h_shaved'),BEARDS=named('beard full','beard patriarch','now beard goatee')
const LIST=[...MEN,...WOMEN,...COILS,...BEARDS]
/* Every bundle of hair of a sitter, built from nothing. */
const hair=s=>SI.build(s).strands.filter(q=>q.mat.kind==='hair').map(q=>({K:q.K,P:q.P.slice(),ink:q.ink?.slice(),masses:(q.masses||[]).flatMap(m=>[m.n,...m.c])})),plain=f=>{const L=SI.hairLoops;SI.hairLoops=undefined;try{return f()}finally{SI.hairLoops=L}}
const same=(a,b,what)=>{assert.equal(a.length,b.length,what);a.forEach((q,i)=>{const o=b[i];for(const k of['P','ink','masses'])if(q[k]){assert.equal(q[k].length,o[k].length,`${what}, bundle ${i}`);let n=0;q[k].forEach((v,j)=>{if(!Object.is(v,o[k][j])&&v!==o[k][j])n++});assert.equal(n,0,`${what}, bundle ${i}: ${n} of ${q[k].length} numbers of ${k} differ`)}})}
const near=(a,b,what)=>{assert.equal(a.length,b.length,what);let hairs=0,off=0;a.forEach((q,i)=>{const p=b[i].P,W=q.K*4;assert.equal(q.P.length,p.length,`${what}: as many hairs in bundle ${i}`);for(let o=0;o<p.length;o+=W){hairs++;for(let j=o;j<o+W;j++)if(Math.abs(p[j]-q.P[j])>.0005){off++;break}}});assert.ok(off<=2+hairs*2e-4,`${what}: ${off} of ${hairs} hairs lie elsewhere`)}
/* What a build hands over that the kernel does not know: none of these sitters may ask for such a thing. */
const watched=f=>{const desk=SI.small.desk,gone=new Set();SI.small.desk=n=>{const D=desk(n);return D&&{...D,lay:(fn,role)=>{try{return D.lay(fn,role)}catch(e){gone.add(SI.small.NONE.of?.small||String(SI.small.NONE.of).slice(0,90));throw e}}}};try{return[f(),[...gone]]}finally{SI.small.desk=desk}}
test('hair by WebAssembly and by JavaScript',async t=>{const made=new Map(),some=LIST.filter((s,i)=>i%4===1)
 for(const s of LIST)await t.test(s.name,()=>{const[a,gone]=watched(()=>hair(s));made.set(s,a);assert.deepEqual(gone,[],'small functions the kernel does not know');near(a,plain(()=>hair(s)),s.name)})
 await t.test('the same again',()=>{for(const s of some)same(hair(s),made.get(s),s.name)})
 const staff=await still.hands(3);try{await t.test('with three more hands',()=>{for(const s of some)same(hair(s),made.get(s),s.name)})}finally{await staff.close()}
 await t.test('without WebAssembly',()=>{SI.kernel.off=true;try{for(const s of[MEN[1],WOMEN[1],BEARDS[0]])near(made.get(s),hair(s),s.name)}finally{SI.kernel.off=false}})})
test('a function without a name is combed in JavaScript, and a wrong list of what it holds is found',()=>{const D=SI.small.desk(1e5);assert.ok(D);try{assert.throws(()=>D.lay(x=>x),e=>e===SI.small.NONE);assert.throws(()=>D.lay(SI.small('num.nobody has written this',{},x=>x)),e=>e===SI.small.NONE)}finally{D.close()}assert.equal(SI.small.at(1e5,D=>D.lay(x=>x)),null)
 const fs=require('node:fs'),path=require('node:path'),dir=path.join(__dirname,'../engine'),files=fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&f!=='quick-bytes.js').sort().map(f=>path.join(dir,f)).filter(f=>/\$=SI\.small\b/.test(fs.readFileSync(f,'utf8')))
 const{bad,c}=JSON.parse(require('node:child_process').execFileSync(process.execPath,['--expose-internals',path.join(__dirname,'../tools/small-c.cjs'),'--json',...files],{maxBuffer:1<<28,encoding:'utf8'}));assert.deepEqual(bad,[],'functions with a name that cannot be put into C')
 assert.equal(require('node:crypto').createHash('sha1').update(c).digest('hex').slice(0,12),SI.smallText,'a small function was changed: node tools/build-kernel.cjs')})
test('a haircut shorter than the regrowth leaves no dyed ends',()=>{
 const colour=length=>{
  const ink=SI.ink.book(1)
  SI.ink.note(ink,0,0,0,0,.7,length,0)
  return SI.ink.fill({ink,mat:{}},{col:'#f7d097',roots:{cm:3,col:'#231915'},sun:0},{}).col
 }
 for(const length of [.08,.24,.8]){
  const packed=colour(length)
  assert.deepEqual(packed,plain(()=>colour(length)))
  const root=packed[0]>>>16,middle=(packed[0]>>>8)&255
  if(length===.08)assert.equal(root,middle)
  else assert.ok(middle>root)
 }
})
test('fine roots keep some reflected light without picking up the full skin colour',()=>{
 const skin=[.64,.34,.19],ink=SI.ink.book(1)
 const dye=(id,col,pale)=>{
  SI.ink.note(ink,0,0,0,0,.7,1,0,0,pale)
  return SI.ink.fill({ink,mat:{id}},{col,sun:0},{skin}).col
 }
 const hair='#131828',fine=dye(3,hair,.45)
 assert.deepEqual(fine,plain(()=>dye(3,hair,.45)))
 const red=c=>c[0]>>>16,blue=c=>c[2]>>>16
 assert.ok(blue(fine)>blue(dye(3,hair,0)))
 assert.ok(red(fine)<red(dye(4,hair,.45)))
 assert.deepEqual(dye(3,hair,0),dye(4,hair,0))
 assert.deepEqual(dye(3,'#ead88a',.45),dye(4,'#ead88a',.45))
 assert.deepEqual(skin,[.64,.34,.19])
})
