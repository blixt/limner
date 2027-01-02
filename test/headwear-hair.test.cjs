const test=require('node:test'),assert=require('node:assert/strict')
const S=require('../tools/still.cjs').engine(),look=require('../tools/body-form.cjs')
const sitter=()=>S.build({...S.faceless(look.plain([])),hair:{style:'w-1985',fringe:true,length:.72,curl:.35,col:'#523023'}}).ctx

test('a bonnet contains loose ends even when they start outside the crown',()=>{
 const ctx=sitter()
 S.wear.head_brim_bonnet(ctx,{slot:'head',id:'head_brim_bonnet'})
 const hoods=ctx.covers.filter(c=>c.over)
 assert.ok(hoods.length)
 const {strands}=S.hair(ctx,ctx.spec.hair)
 let kept=0
 for(const {P} of strands)for(let i=0;i<P.length;i+=4)if(P[i+3]>0){
  assert.ok(hoods.every(f=>f(P.subarray(i,i+3))<=0))
  kept++
 }
 assert.ok(kept>100)
})

test('a loose lock passes under the diadem without changing its ends or width',()=>{
 const ctx=sitter(),S0=S.hatTools.headOf(ctx).S
 S.wear.head_diadem(ctx,{slot:'head',id:'head_diadem',make:'royal_band',height_cm:2})
 const {s}=S.headBand.bandSeat(ctx,{gap:.86,back:6.98,w:.2*S0})
 const P=new Float32Array([-.4,.1,.6].flatMap(h=>[...s.world(1.3*S0,h*S0,0),.001])),before=P.slice()
 for(const f of ctx.inHair||[])f({strands:[{P,K:3}]})
 assert.deepEqual(P.slice(0,4),before.slice(0,4))
 assert.deepEqual(P.slice(7),before.slice(7))
 const [x,y,z]=s.local(P.slice(4,7))
 assert.ok(x>.5*S0&&x<1.2*S0)
 assert.ok(Math.abs(y-.1*S0)<1e-5&&Math.abs(z)<1e-5)
})

test('a curved peak joins its band at both ends, including on turned caps',()=>{
 const ctx=S.build(S.faceless(look.plain([]))).ctx
 const cases=[{id:'head_helmet',make:'hard_hat'},
  ...['front','side','back'].map(turned=>({id:'head_baseball_cap',visor_bend:1,turned}))]
 for(const w of cases){
  const piece=S.wear[w.id](ctx,{slot:'head',...w})
  const m=piece.meshes.find(m=>m.mat.id===44)
  assert.ok(m.p.every(Number.isFinite)&&m.n.every(Number.isFinite))
  // Skip the rolled lip. At each end the outer edge meets the band,
  // while at the middle the two are the full length of the peak apart.
  const at=(i,j)=>m.p.subarray(3*(i*m.cols+j),3*(i*m.cols+j+1))
  const span=j=>{
   let length=0
   for(let i=4;i<m.rows;i++)length=Math.max(length,S.len(S.sub(at(3,j),at(i,j))))
   return length
  }
  for(const j of [0,m.cols-1])assert.ok(span(j)<.04,w.turned||w.make)
  assert.ok(span(m.cols>>1)>.40)
 }
})
