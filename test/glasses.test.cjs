/* Spectacles laid on the finished head. No drawing or browser needed. */
const test=require('node:test'),assert=require('node:assert/strict')
const SI=require('../tools/still.cjs').engine()
function glasses(o={},year=2026){
 const spec=SI.faceless({seed:43,year,age:40,female:0,body:{shapes:{}},hair:null,
  skin:{col:'#945742'},wear:[{id:'extra_glasses',...o}],pose:{turn:.33,yaw:-.21}})
 const fig=SI.order.figure({...spec,...spec.body}),ctx=SI.order.open(spec,fig)
 ctx.camera=SI.order.camera(spec,fig)
 for(const q of SI.order.steps(ctx,spec)){
  const r=q.run(q.w)
  if(q.id==='extra_glasses')return {...r.o,head:fig.head}
 }
 throw Error('missing glasses')
}
test('the clear lens follows the drawn frame and leaves the painted highlights for the artists',()=>{
 const g=glasses({shape:'rectangle',rim:'acetate',metal:{name:'plastic',col:'#37507d'}})
 const {edge,offset,fit,properties}=g.optics
 assert.equal(edge.length,144)
 assert.ok([...edge,...offset,...fit,...properties].every(Number.isFinite))
 assert.equal(properties[3],0)
 assert.equal(g.meshes.filter(m=>m.mat.paintedLens).length,2)
 assert.ok(g.meshes.some(m=>m.mat.id===54&&m.mat.name==='plastic'))
 assert.equal(g.meshes.filter(m=>m.mat.id===55).length,2)
})
test('modern frames sit a little higher unless given a position on the nose',()=>{
 const offset=(year,up_mm)=>glasses({shape:'rectangle',rim:'acetate',up_mm},year).optics.offset[0]
 assert.equal(offset(2026),offset(2026,1.5))
 assert.ok(Math.abs(offset(2026)-offset(2026,0)-.015)<1e-6)
 assert.equal(offset(1970),offset(1970,0))
})
test('modern metal rims have two nose pads and arms that turn down behind the ears',()=>{
 const g=glasses({shape:'oval',rim:'wire',tint:.7})
 assert.equal(g.optics.properties[3],.7)
 assert.equal(g.meshes.filter(m=>m.mat.id===57).length,2)
 const arms=g.meshes.filter(m=>m.mat.id===55)
 assert.equal(arms.length,2)
 for(const {p} of arms){
  const along=d=>Array.from({length:p.length/3},(_,i)=>SI.dot(p.subarray(i*3,i*3+3),d))
  const y=along(g.head.up),z=along(g.head.front)
  assert.ok(y.at(-1)<Math.max(...y)-.12)
  assert.ok(z.at(-1)<z[0]-.55)
 }
})
test('an armless pince-nez stays armless in front of the camera too',()=>{
 const g=glasses({shape:'octagon',rim:'wire',bridge:'pince_nez'},1900)
 assert.ok(g.optics.edge.every(Number.isFinite))
 assert.ok(!g.meshes.some(m=>m.mat.id===55))
})
