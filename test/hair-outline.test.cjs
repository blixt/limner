/* Each shaft ends at a known station in the head's own frame. */
const test=require('node:test'),assert=require('node:assert/strict')
const SI=require('../tools/still.cjs').engine()
const a=.105,c=Math.cos(a),s=Math.sin(a)
const head={up:[0,c,-s],front:[0,s,c],right:[1,0,0]}
const eyes=[{c:[-.32,0,0]},{c:[.32,0,0]}]
const strands=[[.8,.2,-.8],[-.8,.2,-.8],[0,1,-.8],[0,.2,-1.9],[.8,.25,-.8]]
const P=Float32Array.from(strands.flatMap(([x,y,z])=>[.9*x,.9*y,.9*z,.002,x,y,z,.002]))
const original=P.slice()
SI.hairstyles.testOutline=()=>({strands:[{K:2,P,mat:{kind:'hair'}}]})
const draw=(config,hat=false)=>{
 const ctx={spec:{female:0},fig:{eyes,head},fineRoots:true,covers:hat?[{}]:[],
  bare:{at:(x,y,z)=>Math.max(Math.abs(x)-.74,y-.94,-z-1.82)}}
 return SI.hair(ctx,{style:'testOutline',...config}).strands[0].P
}
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-5,x+' vs '+y)
test('measured cut follows the sitter’s axes, with fixed roots and no change under a hat',()=>{
 const h={outline_l_mm:[0,0,0,10,0],outline_r_mm:[4],outline_top_mm:[5],outline_profile_mm:[0,0,0,0,0,0,0,0,7],outline_back_mm:[8]}
 const q=draw(h)
 for(let i=0;i<q.length;i+=8)assert.deepEqual(q.slice(i,i+4),P.slice(i,i+4))
 near(q[4],.9);near(q[12],-.84);near(q[21],1.12);near(q[30],-1.98)
 near(q[36],.85)
 assert.deepEqual(P,original)
 assert.deepEqual(draw(h,true),original)
 assert.deepEqual(draw({outline_l_mm:Array(13).fill(0)}),original)
})
test('pulling in a cut stops at the scalp and leaves the other side alone',()=>{
 const q=draw({outline_l_mm:[-25]})
 assert.ok(q[4]>=.745&&q[4]<.755)
 near(q[12],-.8)
})
