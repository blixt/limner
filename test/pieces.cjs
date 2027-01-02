/* Every piece of clothing, every hairstyle with and without a parting, and every beard can be put on without failing, and nobody is ever without a shift.
   Nor may anyone's clothes write over the tables that all sitters share.
   node test/pieces.cjs [part of parts, e.g. 1/10] [north|world]   ONLY=head_helmet,...: these pieces alone.   Nothing is drawn. Run two or three parts at a time; a tenth takes about a minute. DUMP=file keeps the sitters that failed. */
const assert=require('node:assert/strict'),fs=require('node:fs'),L=require('../lib/index.cjs'),V=require('../lib/wardrobe-data.json').pieces,W=require('../world/pieces.cjs').pieces,{random}=L.chance
const[part,parts]=(process.argv[2]||'1/1').split('/').map(Number),which=process.argv[3]||'',r=random(77),REG=['smaland','sweden','norway','faroe'],CLS=['rural','prosperous','town','gentry','clergy','soldier','uniform','sea','smith','maid'],jobs=[],seen={},only=process.env.ONLY?.split(',')
const face=Object.fromEntries([['f','F'],['m','M']].map(([k,sex])=>[k,L.plan({place:'Uppsala',year:1800,sex,age:40,seed:'pieces'}).spec]))
if(which!=='world'){
 // Enough random outfits for every piece the wardrobe uses to come by, then as few of them as show every piece twice.
 for(let i=0;i<14000;i++){const y=1450+Math.floor(r()*577),sex=i%2?'F':'M',age=r()<.25?3+Math.floor(r()*12):15+Math.floor(r()*65),d=L.nordic.dress({year:y,region:REG[Math.floor(r()*4)],sex,age,class:CLS[Math.floor(r()*10)],married:r()<.5,rnd:r}),ids=[...d.wear.map(w=>w.id),'hair:'+d.hair.style,...(d.beard?['beard:'+d.beard.style]:[])]
  if(ids.some(k=>(seen[k]||0)<2)){ids.forEach(k=>seen[k]=(seen[k]||0)+1);const b=face[sex==='F'?'f':'m'];jobs.push({...b,year:y,age,wear:d.wear,hair:{...b.hair,...d.hair},beard:d.beard,neckline:d.neckline,note:`${y} ${sex}${age} ${d.set} ${d.hair.style}`})}}}
if(which!=='north'){
 // The same for the world: sitters of every culture until each piece, hairstyle and beard was worn three times, by grown people and by children.
 const C=L.cultures().filter(c=>c.outfits);for(let round=0;round<(C.length?24:0);round++)for(const c of C){const y=Math.round(c.from+(c.to-c.from)*r()),sex=r()<.5?'F':'M',age=r()<.2?3+Math.floor(r()*12):16+Math.floor(r()*62);let s;try{s=L.plan({place:c.name,year:y,sex,age,seed:'pieces'+round}).spec}catch{continue}const ids=[...s.wear.map(w=>w.id+(age<14?' child':'')),'hair:'+s.hair?.style,...(s.beard?['beard:'+s.beard.style]:[])];if(ids.some(k=>(seen[k]||0)<3)){ids.forEach(k=>seen[k]=(seen[k]||0)+1);jobs.push({...s,note:`${c.id} ${y} ${sex}${age}`})}}
 // And every piece as its description allows, at the ends of its measures.
 for(const[id,q]of Object.entries(W)){if(/^[hb]_/.test(id))continue;for(const end of[0,1])for(const sex of['f','m']){const o={id};for(const[k,v]of Object.entries(q.params||{}))if(Array.isArray(v)&&typeof v[0]==='number')o[k]=v[end];else if(typeof v==='string'&&v.includes('|')){const L=v.split('|');o[k]=L[end?L.length-1:0]}else if(typeof v==='boolean')o[k]=!!end;jobs.push({...face[sex],year:1700,wear:[o],hair:{...face[sex].hair,style:sex==='f'?'h_low_bun':'plain'},beard:null,neckline:undefined,note:`${id} ${end?'largest':'smallest'} ${sex}`})}}
 // And every make of a piece that has several.
 for(const[id,q]of Object.entries(W))String(q.params?.make||'').split('|').filter(Boolean).forEach((make,i)=>jobs.push({...face[i%2?'f':'m'],year:1700,wear:[{id,make}],beard:null,neckline:undefined,note:`${id} ${make}`}))}
;(async()=>{const s=await L.open({pages:2}),t=Date.now(),bad=[];try{
 const styles=await s.run(()=>Object.keys(SI.hairstyles));for(const style of only?[]:styles)for(const[age,part]of[[9,false],[34,false],[34,.6]]){if(which&&(/^h_/.test(style)!==(which==='world')))continue;const b=face[/^w-/.test(style)?'f':'m'];for(const coil of/^h_/.test(style)?[0,.9]:[0])jobs.push({...b,year:1850,age,hair:{...b.hair,style,part,coil},note:`style ${style} at ${age}, parting ${part}, coil ${coil}`})}
 const list=jobs.filter(q=>!only||q.wear?.some(w=>only.includes(w.id))).filter((_,i)=>i%parts===part-1),n=list.length;await Promise.all([0,1].map(async()=>{let q;while(q=list.pop()){const e=await s.run(({note,...s})=>{const log=console.log,out=[];console.log=(...a)=>{if(/^missing/.test(a[0]))out.push(a.join(' '))};try{const b=SI.build(s)
   // The tables that every sitter shares lie in the kernel's memory for good: nobody's clothes may write there, or everyone after them in this window is a little wrong. The benches between them (the fields asked last, body.js) are written anew by everybody.
   const K=SI.kernel?.();if(K){const low=K.low()>>2,m=new Uint32Array(K.memory.buffer,0,low),sum=n=>{let h=0;const B=(K.benches||[]).map(b=>b.map(v=>v>>2));for(let i=(K.base()+64>>2)+131072;i<n;i++){const b=B.find(b=>b[0]===i);if(b){i=b[1]-1;continue}h=Math.imul(h^m[i],0x9e3779b1)+(h>>>15)|0}return h},was=self.pinned;if(was&&sum(was.low)!==was.sum)out.push('wrote over the shared tables');self.pinned={low,sum:sum(low)}}
   for(const m of b.meshes)for(let i=0;i<m.p.length;i++)if(!Number.isFinite(m.p[i])){const part=Object.entries(b.ctx.parts).find(([,o])=>(Array.isArray(o)?o:o.meshes||[]).flat().includes(m))?.[0]||m.mat?.kind;out.push('a point of '+part+' has no place');break}
   for(const q of b.strands)for(let i=0;i<q.P.length;i++)if(!Number.isFinite(q.P[i])){out.push('a hair has no place');break}
   if(!b.ctx.shift?.p.length)out.push('no shift');const skin=b.meshes[0],bare=s.age>=18&&s.wear.some(w=>SI.wear[w.id]?.under?.(w,{year:s.year,age:s.age,female:s.female>.5}));
   // A child's short sleeves leave the arms on the same mesh as the head.
   // In the rest pose they slope outwards. Still check the whole trunk, even at the waist.
   const arms=s.age<18&&b.ctx.bareArms
   let low=9
   for(let i=0;i<skin.rest.length;i+=3){
    const x=Math.abs(skin.rest[i]),y=skin.rest[i+1]
    if(bare&&x>=1.2)continue
    if(arms&&y<4.2&&x>1.3+.4*(4.2-y))continue
    low=Math.min(low,y)
   }
   if(low<4.2)out.push('skin reaches '+low.toFixed(2));return[...new Set(out)]}catch(e){return[e.message]}finally{console.log=log}},q).catch(e=>[e.message.split('\n')[0]])
  if(e.length){bad.push(q.note+': '+e.join(', '));if(process.env.DUMP)fs.appendFileSync(process.env.DUMP,JSON.stringify(q)+'\n')}}}))
 const never=only?[]:which==='world'?Object.keys(W).filter(k=>!seen[k]&&!seen['hair:'+k]&&!seen['beard:'+k]):Object.keys(V).filter(k=>!seen[k]&&!/^(hair|beard)_/.test(k));console.log(`${n} sitters built, ${Object.keys(seen).length} different pieces and styles${never.length?', never chosen: '+never.join(' '):''}, ${Math.round((Date.now()-t)/1e3)} s`)
}finally{await s.close()}bad.forEach(x=>console.log('  FAIL',x));assert.equal(bad.length,0,bad.length+' failed');console.log('  ok everything can be worn')})().catch(e=>{console.error(e.message.split('\n')[0]);process.exit(1)})
