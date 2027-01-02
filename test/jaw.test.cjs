/* The jaw moves with the face. The throat belongs to the chest. */
const test=require('node:test'),assert=require('node:assert/strict')
const shapes=require('../world/shapes.cjs'),SI=require('../tools/still.cjs').engine()
const base={seed:37,year:2020,age:30,female:0,body:{weight:.45,muscle:.5,shapes:{}},jaw:{blend:.72,softness:.72},pose:{turn:.58},wear:[],hair:null,skin:{col:'#965942'}}
const fig=(values,neck={},pitch=0)=>{
 const spec=SI.faceless(shapes.apply({...base,neck,pose:{...base.pose,pitch}},values)),f=SI.order.figure({...spec,...spec.body}),ctx=SI.order.open(spec,f)
 ctx.camera=SI.order.camera(spec,f)
 for(const q of SI.order.steps(ctx,spec)){q.run(q.w);if(q.id==='face')break}
 return f
}
function change(a,b,p,axis){
 const v=a.near(p).at,w=b.near(p).at
 return axis.reduce((s,d,i)=>s+d*(w[i]-v[i]),0)*100
}
test('the sides of the neck and its depth can be set independently of the chin',()=>{
 const a=fig({}),b=fig({'neck/column':4}),c=fig({'neck/setback':5})
 for(const sign of [-1,1]){
  const side=change(a,b,[sign*.48,5.97,.25],a.chest.right)*sign
  assert.ok(side>2.6&&side<4.2,String(side))
 }
 const back=change(a,c,[0,5.89,.71],a.chest.front)
 assert.ok(back< -4.7&&back> -5.3,String(back))
 for(const f of [b,c])assert.ok(Math.abs(change(a,f,[0,6.27,1.48],a.head.front))<.1)
})
test('the raised cartilage and both tendons survive a softened jaw',()=>{
 const a=fig({}),b=fig({'neck/larynx':.95,'neck/larynx-up':14}),c=fig({'neck/tendon':2,'jaw/edge':1.5})
 let peak=0
 for(let k=0;k<a.p.length;k+=3){
  if(Math.abs(a.rest[k])>.07||a.rest[k+1]>6.15||a.rest[k+2]<.52)continue
  peak=Math.max(peak,a.chest.front.reduce((s,d,i)=>s+d*(b.p[k+i]-a.p[k+i]),0)*100)
 }
 assert.ok(peak>7&&peak<10,String(peak))
 for(const sign of [-1,1]){
  assert.ok(change(a,c,[sign*.31,5.91,.6],a.chest.front)>1.1)
  assert.ok(change(a,c,[sign*.23,6.24,1.30],a.head.up)<-.65)
 }
})
test('the neck stays joined on the whole figure and the adult taper leaves children alone',()=>{
 for(const age of [8,34]){
  const body=column_mm=>SI.figure.make({...base,...base.body,age,limbs:{},neck:{column_mm}})
  const a=body(0).long,b=body(-6).long
  assert.equal(a.p.length,b.p.length)
  let edges=0,largest=0,change=0
  for(let i=0;i<a.whole.length;i+=3)for(let k=0;k<3;k++){
   const j=3*a.whole[i+k],h=3*a.whole[i+(k+1)%3]
   if(a.rest[j+1]<5.37||a.rest[j+1]>6.38||Math.abs(a.rest[j])>.76)continue
   largest=Math.max(largest,Math.hypot(b.p[j]-b.p[h],b.p[j+1]-b.p[h+1],b.p[j+2]-b.p[h+2]))
   change=Math.max(change,Math.abs(b.p[j]-a.p[j]))
   edges++
  }
  assert.ok(edges>3000&&largest<.23,`${age} years, ${edges} edges, longest ${largest*100} mm`)
  if(age<14)assert.equal(change,0)
  else assert.ok(change>.035)
 }
})

test('the chin can recede without moving the lip, jaw angles or throat',()=>{
 const a=fig({}),b=fig({'jaw/recede':12})
 const along=p=>change(a,b,p,a.head.front)
 const point=along([0,6.225,1.44]),middle=along([0,6.34,1.47])
 assert.ok(point< -10&&point>=-12.1,String(point))
 assert.ok(middle>point&&middle< -3,String(middle))
 for(const p of [[0,6.52,1.49],[.57,6.5,.7],[0,5.84,.70]])assert.ok(Math.abs(along(p))<.1)
})

test('the two tendons and the sides of the neck can vary independently',()=>{
 const a=fig({}),b=fig({},{cords_mm:[2,0],sides_mm:[0,0,-1.2,0]}),c=fig({},{pipe_mm:1.75})
 const shift=(b,x,y,z)=>change(a,b,[x,y,z],a.chest.front)
 assert.ok(shift(b,.27,5.89,.61)>1.2)
 assert.ok(Math.abs(shift(b,-.27,5.89,.61))<.1)
 assert.ok(change(a,b,[-.48,5.98,.25],a.chest.right)>.85)
 assert.ok(Math.abs(change(a,b,[.48,5.98,.25],a.chest.right))<.1)
 assert.ok(shift(c,0,5.85,.7)>1.4)
 for(const f of [b,c])assert.ok(Math.abs(shift(f,0,6.27,1.48))<.01)
})

test('a broad smile gathers the cheek outside the fold and draws in the jaw on a turned head',()=>{
 const a=fig({}),b=fig({'expression/smile':.67,'expression/cheeks':.67})
 for(const sign of [-1,1]){
  const front=x=>change(a,b,[sign*x,6.77,1.36],a.head.front)
  assert.ok(front(.35)>front(.28)+2)
  assert.ok(change(a,b,[sign*.38,7.02,1.28],a.head.up)>0)
  assert.ok(sign*change(a,b,[sign*.14,6.93,1.51],a.head.right)>0)
  assert.ok(sign*change(a,b,[sign*.57,6.65,.91],a.head.right)<0)
 }
 assert.ok(change(a,b,[0,6.255,1.405],a.head.up)>0)
})

test('the jaw muscle turns out below the ear without moving the chin, lobe or neck',()=>{
 const a=fig({}),b=fig({'jaw/masseter':8})
 for(const sign of [-1,1]){
  const width=p=>change(a,b,p,a.head.right)*sign
  const side=width([sign*.58,6.65,.76])
  assert.ok(side>3.5&&side<8.5,String(side))
  for(const p of [[sign*.76,6.87,.46],[sign*.45,6.03,.41],[0,6.25,1.43]])
   assert.ok(Math.abs(width(p))<.2,String(p))
 }
})

test('when the head tips the thyroid cartilage stays on the throat',()=>{
 for(const pitch of [-.35,-.17,.17,.35]){
  const draw=out=>fig({'neck/larynx-down':22,'neck/larynx-out':out},{},pitch)
  const a=draw(0),b=draw(6)
  let peak=0,height
  for(let j=0;j<a.p.length;j+=3){
   const push=a.chest.front.reduce((v,d,k)=>v+d*(b.p[j+k]-a.p[j+k]),0)
   if(push>peak){peak=push;height=a.rest[j+1]}
  }
  assert.ok(peak>.04&&height>5.53&&height<6.15,`${pitch}: ${peak} at ${height}`)
 }
})

test('the chin pad rolls down in front of the rising underside of the jaw',()=>{
 const a=fig({}),b=fig({'jaw/border':5})
 const up=p=>change(a,b,p,a.head.up)
 const tip=up([0,6.18,1.395])
 assert.ok(tip< -1&&tip> -5,String(tip))
 for(const sign of [-1,1]){
  const floor=up([sign*.27,6.26,1.08])
  assert.ok(floor>1&&floor-tip>4,String(floor))
  for(const p of [[sign*.76,6.87,.46],[sign*.45,6.03,.41],[0,6.61,1.59]])
   assert.ok(Math.abs(up(p))<.2,String(p))
 }
})
