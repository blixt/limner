const test=require('node:test'),assert=require('node:assert/strict')
const H=require('../tools/heads.cjs'),{check}=require('../lib/settings.cjs')
const plan=profile=>{
 const spec=H.ordinary(32,1,0)
 const brows={...spec.brows,uneven_mm:0,l:profile}
 return H.sit({...spec,brows}).ctx.face.brows
}
test('local brow shape and density can differ by side without shifting the other brow',()=>{
 const fields={curve_mm:[0,0,2,0,0],width_scale:[1,1,1.3,1,1],density_scale:[1,1,.6,1,1]}
 assert.deepEqual(check({brows:{l:fields}}),[])
 const a=plan({}),b=plan(fields)
 for(const t of [0,.25,.5,.75,1])assert.deepEqual(a[1].at(t),b[1].at(t))
 const p=a[0].at(.5),q=b[0].at(.5)
 assert.ok(q.y>p.y)
 assert.ok(Math.abs(q.half/p.half-1.3)<1e-8)
 assert.ok(Math.abs(q.k/p.k-.6)<1e-8)
 assert.equal(a[0].at(0).half,b[0].at(0).half)
})
test('unusable growth profiles leave a finite, bounded brow',()=>{
 const a=plan({}),b=plan({curve_mm:[4],width_scale:[1,null,1],density_scale:[1,1,NaN,1,1]})
 assert.deepEqual(a[0].at(.5),b[0].at(.5))
 const c=plan({width_scale:[1,1,0,1,1]})
 assert.ok(c[0].at(.5).half>0)
})
test('eight brow stations allow a local change near the tail without lifting the head',()=>{
 const curve_mm=[0,0,0,0,0,2,1,0],width_scale=[1,1,1,1,1,1.3,1,1],density_scale=[1,1,1,1,1,.6,1,1]
 const a=plan({})[0],b=plan({curve_mm,width_scale,density_scale})[0]
 assert.deepEqual(a.at(0),b.at(0))
 const p=a.at(5/7),q=b.at(5/7)
 assert.ok(q.y>p.y)
 assert.ok(Math.abs(q.half/p.half-1.3)<1e-8)
 assert.ok(Math.abs(q.k/p.k-.6)<1e-8)
 assert.ok(Number.isFinite(b.at(1).y))
})
test('a level width profile narrows over the arch and keeps a soft tail',()=>{
 const b=plan({width_scale:[1,1,1,1,1]})[0]
 const head=b.at(.22),arch=b.at(.55),tail=b.at(.95)
 assert.ok(arch.half<head.half*.9)
 assert.ok(tail.half<arch.half&&tail.half>head.half*.3)
 assert.ok(tail.k<arch.k)
})
const shafts=brows=>{
 const {ctx}=H.sit({...H.ordinary(32,1,0),brows})
 return require('../tools/clay.cjs').engine().faceparts.eyes(ctx).strands.find(s=>s.mat.id===4)
}
test('each brow keeps its hairs when the opposite side is thinned',()=>{
 const both=shafts({}),one=shafts({l:{density:0}})
 assert.ok(one.P.length>0&&one.P.length<both.P.length)
 assert.deepEqual(one.P,both.P.slice(-one.P.length))
 assert.deepEqual(one.col,both.col.slice(-one.col.length))
 assert.ok(one.P.every(Number.isFinite)&&one.col.every(Number.isFinite))
 for(let i=0;i<one.P.length;i+=4*one.K){
  const tip=one.P[i+4*one.K-1]
  assert.ok(tip>0&&tip<one.P[i+3])
 }
 assert.equal(shafts({shaved:true}),undefined)
})
test('greying lightens the shafts without changing their curve',()=>{
 const col='#221910',dark=shafts({col,grey:0}),grey=shafts({col,grey:1})
 assert.deepEqual(dark.P,grey.P)
 for(let i=1;i<grey.col.length;i+=4)assert.ok(grey.col[i]>dark.col[i])
})
test('sparse brows retain short hairs while a bare side has none',()=>{
 const sparse=shafts({density:.2,wild:0}),full=shafts({density:1,wild:0})
 const count=s=>s.P.length/(s.K*4)
 const length=s=>{
  const d=[]
  for(let i=0;i<s.P.length;i+=4*s.K){
   const j=i+(s.K-1)*4
   d.push(Math.hypot(s.P[j]-s.P[i],s.P[j+1]-s.P[i+1],s.P[j+2]-s.P[i+2]))
  }
  return d.sort((a,b)=>a-b)[Math.floor(d.length/2)]
 }
 assert.ok(count(sparse)>0&&count(sparse)<count(full))
 assert.ok(length(sparse)<length(full))
 assert.equal(shafts({l:{density:0},r:{density:0}}),undefined)
})
test('joining the brows adds fine bridge hairs without redrawing the arches',()=>{
 const base=shafts({join:0}),full=shafts({join:1})
 assert.ok(full.P.length>base.P.length)
 assert.deepEqual(full.P.slice(0,base.P.length),base.P)
 assert.deepEqual(full.col.slice(0,base.col.length),base.col)
 assert.ok(full.P.every(Number.isFinite))
})
