const test=require('node:test'),assert=require('node:assert/strict'),L=require('../lib/index.cjs')
// The chin once stayed behind with the chest when the head turned, which made it jut out sideways.
test('the whole head turns as one, from hairline to chin',{skip:!!process.env.SKIP_DRAW},async t=>{const s=await L.open({pages:1});t.after(()=>s.close());const off=await s.run(()=>{const out=[];for(const bones of[[0,0,1],[1,0,0],[0,1,0]])for(const age of[8,35,70])for(const female of[0,1]){const at=pose=>SI.figure.make({seed:3,age,female,weight:.5,muscle:.5,bones,shapes:{},pose}),a=at({turn:0,yaw:0}),b=at({turn:0,yaw:.6}),n=a.rest.length/3,pick=[];for(let i=0;i<n;i+=7){const y=a.rest[i*3+1],z=a.rest[i*3+2];if(z>1.0&&y>6.12&&y<7.9)pick.push(i)}
 // Distances between points of the face do not change when it turns as one piece.
 const d=(f,i,j)=>Math.hypot(f.p[i*3]-f.p[j*3],f.p[i*3+1]-f.p[j*3+1],f.p[i*3+2]-f.p[j*3+2]);let worst=0;const brow=pick.filter(i=>a.rest[i*3+1]>7.4).slice(0,12);for(const i of pick)for(const j of brow)worst=Math.max(worst,Math.abs(d(a,i,j)-d(b,i,j)));out.push(+worst.toFixed(3))}return out});assert.ok(Math.max(...off)<.12,off+'')})
test('a denim jacket whose edge lies wholly under the collar can still be sewn',()=>{const E=require('../tools/still.cjs').engine();for(const[seed,age,open_cm]of[['kidk11',6,16],['kidk1',5,12],['kidk148',8,18]]){const s=L.plan({place:'Oslo',year:1996,sex:'M',age,seed,medium:'oil',hands:'clasped'}).spec,b=E.build(E.faceless({...s,wear:[...s.wear.filter(w=>!/^outer_/.test(w.id)),{id:'outer_denim_jacket',open_cm}]})),m=b.meshes.filter(m=>m.of==='outer_denim_jacket');assert.ok(m.length&&m.every(q=>q.p.every(Number.isFinite)),seed)}})

test('the outside of a turned shirt collar faces the jacket, including on a narrow neck',()=>{
 const S=require('../tools/still.cjs').engine(),{plain}=require('../tools/body-form.cjs')
 const ctx=S.build(S.faceless(plain([],{year:2026,shapes:{'neck-scale-horiz':-.5}}))).ctx
 const shirt=S.wear.chest_panel_shirt(ctx,{slot:'chest',id:'chest_panel_shirt',collar:'turned',front:'plain'})
 const leaf=shirt.solid.at(-1),used=new Set(leaf.idx)
 // The solid also considers points with no triangles attached.
 // An inward-facing hem used to push a jacket up above the ears.
 assert.equal(used.size,leaf.p.length/3)
 let facing=0
 for(const i of used){
  const at=v=>v.subarray(3*i,3*i+3)
  facing+=S.dot(ctx.bare.out(...at(leaf.p)),at(leaf.n))
 }
 assert.ok(facing>0)
})

test('a deep round cardigan keeps its shoulders and bands over a roll neck',()=>{
 const S=require('../tools/still.cjs').engine(),{plain}=require('../tools/body-form.cjs')
 const ctx=S.build(S.faceless(plain([{id:'chest_knit',neck:'roll'}],{year:2026,female:1}))).ctx
 for(const neck_cm of [18,24]){
  const c=S.aside(ctx,{solid:ctx.solid.clone()})
  const {meshes}=S.wear.outer_cardigan(c,{id:'outer_cardigan',slot:'outer',neck:'round',neck_cm,gauge_st_cm:4.2})
  assert.ok(meshes.some(m=>m.mat.id===33))
  const body=meshes[0],F=S.casualTools.facing(ctx)
  // A cut wider than the shoulders used to leave only the armpits.
  const sides=new Set()
  for(const i of body.idx){
   const [x,y,z]=F(body.p.subarray(3*i,3*i+3))
   if(y>-.9&&z>.22&&Math.abs(x)<1.55)sides.add(Math.sign(x))
  }
  assert.ok(sides.has(-1)&&sides.has(1))
  assert.ok(meshes.every(m=>m.p.every(Number.isFinite)))
 }
})

test('the shirt yoke reaches the collar seam on both sides of a forward neck',()=>{
 const S=require('../tools/still.cjs').engine(),{plain}=require('../tools/body-form.cjs')
 const {ctx}=S.build(S.faceless(plain([{id:'chest_shirt',placket:'full'},{id:'neck_turned_collar',style:'spread',height_cm:3}],{age:84,year:2024})))
 const R=S.neck.neckOf(ctx),shirt=ctx.parts.chest_shirt
 for(const side of [-1,1])for(const angle of [1.46,1.8,2,2.4,2.75,3]){
  const a=side*angle,y=S.neck.tab(R.seam,a),q=R.at(a,R.wall(a,y,ctx.bare),y)
  let d=Infinity
  for(const {p} of shirt.meshes||shirt)for(let i=0;i<p.length;i+=3)d=Math.min(d,Math.hypot(p[i]-q[0],p[i+1]-q[1],p[i+2]-q[2]))
  assert.ok(d<.08,'the shirt must reach under the collar at '+a)
 }
})
