/* The opening moves as a unit in the axes of a turned head. */
const test=require('node:test'),assert=require('node:assert/strict')
const shapes=require('../world/shapes.cjs'),clay=require('../tools/clay.cjs')
const sitter={seed:37,year:2020,age:30,female:1,body:{weight:.5,muscle:.5,shapes:{}},pose:{turn:28,pitch:-7,roll:6}}
test('the nostril floor follows the rim in millimetres, leaving the other side and the ridge in place',()=>{
 const a=clay.sitter(sitter).fig
 const b=clay.sitter(shapes.apply(sitter,{'nose/nostril-up@l':1.4,'nose/nostril-out@l':.8})).fig
 assert.equal(a.p.length,b.p.length)
 const R=a.rest
 let rim=0,sill=0
 for(let j=0;j<R.length;j+=3){
  const x=R[j],y=R[j+1],z=R[j+2]
  if(z<1.46||y<6.78||y>7.23||Math.abs(x)>.21)continue
  const delta=v=>100*v.reduce((t,k,c)=>t+k*(b.p[j+c]-a.p[j+c]),0)
  if(x<=0||y>7.01){
   assert.ok(Math.hypot(delta(a.head.up),delta(a.head.right),delta(a.head.front))<.005)
  }else if(x>.07&&x<.12&&y>6.83&&y<6.89&&z>1.52){
   assert.ok(Math.abs(delta(a.head.up)-1.4)<.005)
   assert.ok(Math.abs(delta(a.head.right)-.8)<.005)
   assert.ok(Math.abs(delta(a.head.front))<.005)
   if(z>1.59)rim++
   if(z<1.55)sill++
  }
 }
 assert.ok(rim>0&&sill>0)
})
test('the two halves of the tip meet without a groove unless a cleft is requested',()=>{
 function crest(spec){
  const {p,rest,head}=clay.sitter(spec).fig
  const peak=[-Infinity,-Infinity,-Infinity]
  for(let j=0;j<p.length;j+=3){
   if(rest[j+1]<6.88||rest[j+1]>7||rest[j+2]<1.63)continue
   const x=rest[j]*100,i=Math.round(x/2)
   if(Math.abs(i)>1||Math.abs(x-i*2)>.55)continue
   const z=head.front.reduce((t,k,c)=>t+k*p[j+c],0)*100
   peak[i+1]=Math.max(peak[i+1],z)
  }
  assert.ok(peak.every(Number.isFinite))
  return peak[1]-(peak[0]+peak[2])*.5
 }
 const natural=crest(sitter),split=crest(shapes.apply(sitter,{'nose/cleft':.7}))
 assert.ok(natural>-.1,'centre recessed by '+(-natural)+' mm')
 assert.ok(split<natural-.12,'cleft changes the section')
})
test('the dip above the tip recedes in the direction of the face without moving the tip or cheek',()=>{
 const straight=clay.sitter(shapes.apply(sitter,{'nose/supratip':0})).fig
 const curved=clay.sitter(shapes.apply(sitter,{'nose/supratip':2})).fig
 let centre=0,wall=0
 for(let j=0;j<straight.rest.length;j+=3){
  const x=Math.abs(straight.rest[j]),y=straight.rest[j+1],z=straight.rest[j+2]
  if(z<1.38||y<6.78||y>7.23||x>.35)continue
  const delta=v=>100*v.reduce((t,k,c)=>t+k*(curved.p[j+c]-straight.p[j+c]),0)
  assert.ok(Math.abs(delta(straight.head.up))<.005)
  assert.ok(Math.abs(delta(straight.head.right))<.005)
  const d=-delta(straight.head.front)
  if(x>.17||y<6.92||y>7.17)assert.ok(Math.abs(d)<.005)
  else if(x>.15){assert.ok(d>=-.005&&d<.27);if(d>.01)wall++}
  else if(x<.04&&Math.abs(y-7.04)<.008&&z>1.55){
   assert.ok(d>1.92&&d<2.01)
   centre++
  }
 }
 assert.ok(centre>0)
 assert.ok(wall>0)
})
test('the shoulders of the rounded tip widen independently of the wings and the openings',()=>{
 const a=clay.sitter(sitter).fig
 const b=clay.sitter(shapes.apply(sitter,{'nose/cap-width':2})).fig
 const sides=[0,0]
 for(let j=0;j<a.rest.length;j+=3){
  const x=Math.abs(a.rest[j]),y=a.rest[j+1],z=a.rest[j+2]
  if(z<1.38||y<6.78||y>7.23||x>.35)continue
  const dx=100*a.head.right.reduce((t,k,c)=>t+k*(b.p[j+c]-a.p[j+c]),0)
  if(x>.15||z<1.55)assert.ok(Math.abs(dx)<.005)
  if(x>.079&&x<.09&&Math.abs(y-6.935)<.008&&z>1.61){
   assert.ok(Math.abs(Math.sign(a.rest[j])*dx-1)<.04)
   sides[+(a.rest[j]>0)]++
  }
 }
 assert.ok(sides.every(n=>n>0))
})
test('the underside rounds continuously without spreading the wings',()=>{
 const tip=v=>clay.sitter(shapes.apply(sitter,{'nose/tip-round':v})).fig
 const a=clay.sitter(sitter).fig,b=tip(0),d=tip(1)
 let broad=0
 for(let j=0;j<a.rest.length;j+=3){
  const x=Math.abs(a.rest[j]),y=a.rest[j+1],z=a.rest[j+2]
  if(x>.21||y<6.79||y>7.06||z<1.46)continue
  const shift=f=>100*Math.hypot(...[0,1,2].map(c=>f.p[j+c]-b.p[j+c]))
  assert.ok(shift(a)<.005)
  if(x>.105||y>6.99||z<1.52)assert.ok(shift(a)+shift(d)<.005)
  if(x<.035&&y<6.91&&z>1.61){
   broad=Math.max(broad,shift(d))
  }
 }
 assert.ok(broad>.1,broad+' mm')
})

test('a small opening turns up at its outer end without moving the other wing',()=>{
 const a=clay.sitter(sitter).fig
 const b=clay.sitter(shapes.apply(sitter,{'nose/aperture@l':-1.6})).fig
 const R=a.rest
 let count=0,rise=0,other=0
 for(let j=0;j<R.length;j+=3){
  const x=R[j],y=R[j+1],z=R[j+2]
  if(Math.abs(x)<.14||Math.abs(x)>.182||y<6.809||y>6.849||z<1.435||z>1.536)continue
  const dy=100*a.head.up.reduce((s,v,c)=>s+v*(b.p[j+c]-a.p[j+c]),0)
  if(x>0){rise+=dy;count++}
  else other=Math.max(other,Math.abs(dy))
 }
 assert.ok(count>0&&rise/count>.50&&rise/count<3.5,JSON.stringify({count,rise}))
 assert.ok(other<.005,String(other))
})
