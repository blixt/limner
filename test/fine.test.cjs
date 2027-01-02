/* The small forms of the face (engine/fine.js). */
const test=require('node:test'),assert=require('node:assert/strict')
const SI=require('../tools/clay.cjs').engine()
const make=(age,pose={})=>SI.figure.make({age,seed:3,female:1,weight:.5,muscle:.5,shapes:{},pose})
/* The face carries the forms; what moved by more than this stays within its bounds. */
const moved=(age,fine,pose)=>{
 const f=make(age,pose),n=f.rest.length/3,s={of:f.rest,idx:f.idx,inside:new Float32Array(n),ear:Float32Array.from({length:n},(_,i)=>Math.abs(f.rest[i*3])>.72?1:0)},ctx={fig:f,age,spec:{body:{fine}},rnd:()=>SI.random(8)},P=f.p.slice()
 SI.fineForm(ctx,s)
 return {f,s,by:Array.from({length:P.length/3},(_,i)=>100*Math.hypot(f.p[i*3]-P[i*3],f.p[i*3+1]-P[i*3+1],f.p[i*3+2]-P[i*3+2]))}
}
const most=(m,ok)=>m.by.reduce((a,v,i)=>ok(m.s.of[i*3],m.s.of[i*3+1],m.s.of[i*3+2])?Math.max(a,v):a,0)
test('the common form shapes cheek and mouth by a few millimetres, hardly the nose, whose form comes from the scans, and leaves ears, neck and the back of the head alone',()=>{
 const m=moved(30,0)
 const nose=most(m,(x,y,z)=>Math.abs(x)<.25&&y>6.8&&y<7.2&&z>1.1)
 assert.ok(nose<.8,'nose '+nose)
 const cheek=most(m,(x,y,z)=>Math.abs(x)>.3&&Math.abs(x)<.6&&y>6.6&&y<7.15&&z>.6),mouth=most(m,(x,y,z)=>Math.abs(x)<.3&&y>6.3&&y<6.7&&z>1)
 assert.ok(cheek>.5&&cheek<5,'cheek '+cheek)
 assert.ok(mouth>.5&&mouth<5,'mouth '+mouth)
 assert.ok(most(m,(x,y,z)=>z<-.1)===0)
 assert.ok(most(m,(x,y)=>y<5.5)===0)
 m.by.forEach((v,i)=>assert.ok(m.s.ear[i]<.01||v===0,'ear'))
})
test('a child has half of it',()=>{
 const at=(x,y,z)=>Math.abs(x)<.25&&y>6.8&&y<7.2&&z>1.1
 const a=most(moved(30,0),at),b=most(moved(5,0),at)
 assert.ok(Math.abs(b/a-.5)<.05,b/a)
})
test('amounts change the face, nobody is the same by chance, and false leaves it out',()=>{
 const sum=m=>m.by.reduce((a,b)=>a+b,0)
 const base=moved(30,0),own=moved(30,[2,-1,1]),chance=moved(30,undefined),off=moved(30,false)
 assert.ok(Math.abs(sum(base)-sum(own))>1)
 assert.ok(Math.abs(sum(base)-sum(chance))>1)
 assert.equal(sum(off),0)
})
test('a turned head takes its forms along',()=>{
 const a=moved(30,[1,1]),b=moved(30,[1,1],{yaw:.6,pitch:.2})
 a.by.forEach((v,i)=>assert.ok(Math.abs(v-b.by[i])<.02))
})
