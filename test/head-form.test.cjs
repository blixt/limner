/* The head itself (engine/figure-head.js, lib/head-hold.cjs), measured with tools/heads.cjs. In node, nothing is drawn. */
const test=require('node:test'),assert=require('node:assert/strict'),H=require('../tools/heads.cjs'),{hold,measures,EDGE}=require('../lib/head-hold.cjs'),likeness=require('../engine/likeness.js'),clay=require('../tools/clay.cjs')
const still={turn:0,yaw:0,pitch:0,roll:0},of=o=>H.measure(clay.engine().figure.make({seed:7,muscle:.5,weight:.5,bones:[0,0,1],shapes:{},pose:still,...o}))
test('the ordinary sitter has the measures people have, whatever the base head',()=>{const L=['zy','sechin','sesn','al','prn','ch','ipd','exex','ear','eu','len','snsto','stogn'];for(const f of[0,1]){const M=[0,1,2].map(b=>H.measure(H.sit(H.ordinary(28,f,b)).fig));for(const k of L){const[a,s]=H.norm(k,28,f),v=M.reduce((t,m)=>t+m[k],0)/3;assert.ok(Math.abs(v-a)<1.2*s,`${f?'women':'men'}: ${k} ${v.toFixed(1)}, people ${a.toFixed(1)}`);for(const m of M)assert.ok(Math.abs(m[k]-a)<2.5*s,`${k} of one base head: ${m[k].toFixed(1)}`)}}})
test('a child is no small grown person',()=>{const[a,b,c]=[4,10,28].map(age=>H.measure(H.sit(H.ordinary(age,0,2)).fig));for(const k of['zy','sechin','sesn','al','prn','ch','ipd'])assert.ok(a[k]<b[k]&&b[k]<c[k],`${k}: ${[a,b,c].map(m=>m[k].toFixed(1))}`);assert.ok(a.vse/a.sechin>1.12*c.vse/c.sechin,'the skull is large beside the face');assert.ok(a.enex/a.zy>.97*c.enex/c.zy,'the eyes keep their share of it')})
test('weight reaches the face, step by step',()=>{for(const female of[0,1]){const M=[-.1,.15,.5,.8,1,1.3].map(weight=>of({age:35,female,weight}));for(const k of['zy','go'])for(let i=1;i<M.length;i++)assert.ok(M[i][k]>M[i-1][k],`${k} ${M.map(m=>m[k].toFixed(1))}`);const d=M[4].zy-M[2].zy;assert.ok(d>5&&d<15,'35 against 23.5: '+d.toFixed(1)+' mm at the cheek bones')}})
test('chance is held where people are, and nobody else is touched',()=>{const who={age:30,female:0,bones:[.34,.33,.33]},S=likeness.calm(likeness({},{age:30,female:false,year:1880}).body.shapes,30,false);assert.equal(hold(S,who),S)
 const odd={...S,'mouth-scale-horiz-incr':(S['mouth-scale-horiz-incr']||0)+1.8,'cheek-wide':(S['cheek-wide']||0)+2.2},a=measures(odd,who),b=measures(hold(odd,who),who),far=o=>Math.max(...Object.values(o).map(Math.abs));assert.ok(far(a)>3);assert.ok(far(b)<EDGE+.35,'still '+far(b).toFixed(2));for(const k of['ch','zy'])assert.ok(b[k]>1,'held, not made ordinary: '+k)})
test('every slider at its middle is an ordinary head, and the names of a pair add up',()=>{const{usual}=clay.engine().head,o=usual({},30,0),a=usual({'eye-scale-decr':.3},30,0),b=usual({'eye-scale':-.3},30,0),v=s=>(s['eye-scale-incr']||0)-(s['eye-scale-decr']||0);assert.deepEqual(a,b);assert.ok(Math.abs(v(o)-v(a)-.3)<1e-9);assert.equal(usual({'nose-hump-incr':.2},30,1)['nose-hump-incr'],.2)})
test('the temples and the upper forehead widen separately above the eye sockets',()=>{
 const s=H.ordinary(30,0,2),measure=(temple_mm,forehead_mm)=>{
  const {p,rest}=require('../tools/still.cjs').engine().order.figure({...s,...s.body,temple_mm,forehead_mm,pose:still})
  return [7.17,7.53,7.97].map(y=>{
   let x=0
   for(let i=0;i<rest.length;i+=3)if(Math.abs(rest[i+1]-y)<.05&&rest[i+2]>.69)x=Math.max(x,p[i])
   return x*100
  })
 }
 const base=measure(0,0),change=(a,b)=>measure(a,b).map((w,i)=>w-base[i])
 const lo=change(4,0),hi=change(0,4)
 assert.ok(lo[1]>2&&lo[1]>lo[2]&&hi[2]>2&&hi[2]>hi[1])
 assert.ok(Math.abs(lo[0])+Math.abs(hi[0])<.05)
})
test('the outer forehead can turn back without moving the eyes or midline',()=>{
 const s=H.ordinary(30,0,2),make=brow_turn_mm=>require('../tools/still.cjs').engine().order.figure({...s,...s.body,brow_turn_mm,pose:still})
 const {p,rest}=make(0),q=make(5).p
 let turn=0,stillness=0
 for(let i=0;i<p.length;i+=3){
  const x=Math.abs(rest[i]),y=rest[i+1],z=rest[i+2],dz=p[i+2]-q[i+2]
  if(z<1.05)continue
  if(x>.42&&y>7.65&&y<7.97)turn=Math.max(turn,dz)
  if(x<.01||y<7.22)stillness=Math.max(stillness,Math.abs(dz))
 }
 assert.ok(turn>.04&&stillness<.002,String([turn,stillness]))
})
test('the upper crown can narrow or broaden without moving the temples',()=>{
 const s=H.ordinary(30,0,2),measure=cap_mm=>{
  const {p,rest}=require('../tools/still.cjs').engine().order.figure({...s,...s.body,cap_mm,pose:still})
  return [7.6,8.23].map(y=>{
   let x=0
   for(let i=0;i<rest.length;i+=3)if(Math.abs(rest[i+1]-y)<.05)x=Math.max(x,p[i])
   return x*100
  })
 }
 const base=measure(0)
 for(const mm of [-10,10]){
  const [low,high]=measure(mm)
  assert.ok(Math.abs(low-base[0])<.05)
  assert.ok((high-base[1])/mm>.6)
 }
})
