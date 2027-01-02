/* Painted marks on the face. Work in the skin map without a browser. */
const test=require('node:test'),assert=require('node:assert/strict')
const SI=require('../tools/clay.cjs').engine()

test('a cheek spot stays round where the mouth shares the skin coordinates',()=>{
 // Two triangles cover the same area on the map. The outer one is
 // skewed, with one map unit spanning 3 dm across and 4 dm up.
 const tri=[.4,.4,.5,.4,.4,.5]
 const p=[0,6,.6,.1,6,.6,0,6.1,.6,0,6,1.3,.3,6,1.3,.2,6.4,1.3]
 const s={of:p,uv2:[...tri,...tri],uv:()=>[.43,.43],wide:()=>1}
 const ctx={fig:{p},seed:3,rnd:()=>()=>.2,spec:{skin:{marks:[{at:[0,6.12],kind:'mole',size:.35,feather_mm:1}]}}}
 for(const idx of [[0,1,2,3,4,5],[3,4,5,0,1,2]]){
  let map
  const x={save(){},restore(){},translate(){},rotate(){},fillRect(){},createRadialGradient:()=>({addColorStop(){}}),transform(...m){map=m}}
  SI.skinwork.over(ctx,{...s,idx},{},{n:1200,ground:1,x})
  const [a,b,c,d]=map
  // Apply the triangle's two tangents to a unit step in either
  // direction on the canvas. Both give one decimetre on the cheek.
  assert.ok(Math.abs((3*a-2*b)/1200-1)<1e-6&&b===0)
  assert.ok(Math.abs((3*c-2*d)/1200)<1e-6&&Math.abs(-4*d/1200-1)<1e-6)
 }
})

test('a chosen patch without pigment shows on both sides under the brows',()=>{
 const shape=require('../world/shapes.cjs')
 const mark={kind:'birthmark',tone:'bare',mirror:true,size:4,height_cm:2,at:[.35,7.25]}
 const marks=shape.tidyMarks([mark])
 assert.deepEqual(marks,[mark])
 const ctx={seed:2,spec:{skin:{col:'#744332',marks}}},scales=[],positions=[]
 const x={save(){},restore(){},translate(...v){positions.push(v)},scale(...v){scales.push(v)},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}}
 SI.skinwork.under(ctx,{uv:(x,y)=>[.5+x,y/10],wide:()=>1},{},{n:1000,per:100,ground:SI.skinwork.ground(ctx,1),x})
 assert.deepEqual(scales,[[20,-10],[-20,-10]])
 assert.equal(positions[0][0]+positions[1][0],1000)
})

test('freckles gather in patches and repeat in a second medium',()=>{
 const ctx={noise3:SI.noise3(78)},dots=[]
 const put=(...d)=>dots.push(d)
 const sheet=()=>{
  for(let i=0;i<80;i++)for(let j=0;j<20;j++)
   SI.skinwork.freckle(ctx,put,(i-40)*.014,6.83+j*.014,.01,.5)
  return dots.splice(0)
 }
 const a=sheet()
 assert.deepEqual(sheet(),a)
 assert.ok(a.some(d=>d[4]===0)&&a.some(d=>d[4]>.6))
 let near=0,far=0
 for(let i=0;i<a.length-200;i++){
  near+=Math.abs(a[i][4]-a[i+20][4])
  far+=Math.abs(a[i][4]-a[i+200][4])
 }
 assert.ok(near<far*.85)
})

test('sun clusters have a stable centre, mixed sizes and a gentle child draw',()=>{
 const marks=(age,amount=.65,size=1)=>{
  const dots=[],ctx={age,rnd:()=>SI.random(536)}
  SI.skinwork.clusters(ctx,(...args)=>dots.push(args),amount,size)
  return dots
 }
 const a=marks(25),b=marks(25,.8),c=marks(7)
 assert.deepEqual(a,marks(25))
 const large=marks(25,.65,1.5)
 assert.deepEqual(a.map(d=>d.slice(0,2)),large.map(d=>d.slice(0,2)))
 assert.ok(large.every((d,i)=>Math.abs(d[2]-1.5*a[i][2])<1e-10))
 assert.deepEqual(a.map(d=>d.slice(0,4)),b.slice(0,a.length).map(d=>d.slice(0,4)))
 assert.ok(a.every(([x,y])=>Math.abs(x)<.69&&y>6.72))
 assert.ok(a.some(d=>d[2]<.007)&&a.some(d=>d[2]>.016))
 assert.ok(new Set(a.map(d=>d[3])).size>1)
 assert.ok(c.length<a.length&&Math.max(...c.map(d=>d[4]))<Math.max(...a.map(d=>d[4])))
 assert.deepEqual(marks(32,0),[])
})
