const test=require('node:test'),assert=require('node:assert/strict')
const SI=require('../tools/still.cjs').engine()

test('a shallow wave brushed back rises from the forehead before spreading sideways',()=>{
 const hair={style:'now-flow',col:'#604121',wave:.25,length_cm:24,tuck:.85}
 const head=SI.build({seed:71,age:30,year:2024,female:0,body:{weight:.5,muscle:.5,shapes:{}},skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},hair,wear:[]})
 const {P,K}=head.strands.find(s=>s.mat?.id===3)
 assert.ok(P.every(Number.isFinite))
 let front=0,rising=0
 for(let i=0;i<P.length;i+=K*4){
  if(Math.abs(P[i])>.32||P[i+2]<.84)continue
  front++
  // Two segments out from a central root, the main motion is up.
  if(P[i+9]-P[i+1]>Math.abs(P[i+8]-P[i]))rising++
 }
 assert.ok(front>100&&rising>.75*front,`${rising} of ${front} rising`)
})

test('the top knot stands clear of the swept hair in profile',()=>{
 const hair={style:'now-topknot',col:'#604121',size:1}
 const b=SI.build({seed:71,age:30,year:2024,female:0,body:{weight:.5,muscle:.5,shapes:{}},skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},hair,pose:{turn:Math.PI/2},wear:[]})
 const H=SI.women.headOf(b.ctx),K=SI.unit([0,.86,-.50]),N=H.dir(...K),c=H.world(...K,H.skin(...K))
 // Count separate hairs that reach the outside of the knot. A few
 // flyaways and the height of the forehead do not make a bun.
 let seen=0
 for(const {P,K:n,mat} of b.strands){
  if(mat?.kind!=='hair')continue
  for(let i=0;i<P.length;i+=4*n){
   for(let j=i;j<i+4*n;j+=4){
    const d=SI.sub(P.subarray(j,j+3),c),h=SI.dot(d,N)
    if(P[j+3]>0&&h>.35*H.S&&SI.dot(d,d)-h*h<(.2*H.S)**2){seen++;break}
   }
  }
 }
 assert.ok(seen>300,'hairs outside the gather: '+seen)
})

test('flat profiles keep short hair over the ear, leaving the ear and shaved sides bare',()=>{
 // The cleaned outline contains only the crown. Individual hairs lower
 // down still won one in six samples before isolated marks were removed.
 const w=80,h=80,n=w*h,thing=new Uint8Array(n).fill(1),kind=thing.slice(),part=thing.slice(),rest=new Float32Array(3*n)
 for(let y=10;y<70;y++)for(let x=10;x<70;x++){
  const p=y*w+x
  rest[p*3+1]=y<52?7.46:7.18
  rest[p*3+2]=.50
  if(y<26)thing[p]=2
  if(y<26||y<52&&x%3===0&&y%2===0){kind[p]=2;part[p]=3}
 }
 const crown=new Float32Array([10,10,70,10,70,26,10,26])
 function edge(clippedSides){
  const B={kind,part,rest,KIND:{hair:2},alb:new Float32Array(3*n),built:{strands:[{clippedSides}]}}
  const S={w,h,u:1,B,thing,things:[null,null,{id:2,kind:'hair',box:[10,10,69,69]}],
   cloth:{figured:{},fringes:[],laces:[],ruffs:[],frills:[]},outline:{shape:()=>({rings:[{P:crown,n:4}]})}}
  const rings=SI.flats(S).of(2).rings
  assert.equal(rings.length,1)
  return Math.max(...rings[0].filter((_,i)=>i%2))
 }
 const side=edge(.06)
 assert.ok(side>46&&side<57,'ends above the ear')
 assert.ok(edge(0)<30,'shaved')
})
