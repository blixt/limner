/* Every piece for chest and shoulders is whole: no point of it is lost, no part of it is empty, and what has sleeves reaches down the arm. Without a browser. (Four gowns and shirts of 0.7.0 stood there with bare arms: a height that nobody had set made every point of their sleeves no number.) */
const test=require('node:test'),assert=require('node:assert/strict'),{base}=require('../tools/specs-basic.cjs'),SI=require('../tools/still.cjs').engine()
const ids=Object.keys(SI.wear).filter(k=>/^(chest|outer)_/.test(k)),NONE=/^(chest_(halter|top|overalls|pinafore|peplos|wrap|waistcoat|strap_dress)|outer_(short_jacket|cuirass|cut_work|linothorax|safety_vest|scale|segmented|surcoat|carry_cloth|flame_wings|wing_sleeves|draped|stole|shawl|mantle|cape|cloak|pelt|poncho|wrap|chasuble|natural_cape|feather_cloak|felt_cloak|lemd|arm_wings))$/
for(const id of ids)test(id,()=>{const s={...base({}),year:1950,age:35,female:/kebaya|bodice|gown|dress|choli|blouse/.test(id)?1:0,wear:[{id}],pose:{turn:0,yaw:0,pitch:0,roll:0},hair:null,frame:{cut:'half',head:.3}},w=SI.wear[id];let got=null;SI.wear[id]=Object.assign((c,o)=>got=w(c,o),w)
 try{SI.build(SI.faceless(s))}finally{SI.wear[id]=w}
 let x=0;for(const m of got?.meshes||got||[]){if(!m?.p)continue;assert(m.idx.length,'an empty part');for(let i=0;i<m.p.length;i+=3){assert(Number.isFinite(m.p[i]+m.p[i+1]+m.p[i+2]),'a point that is no number');if(m.mat?.kind!=='skin'&&m.p[i+1]<4.6)x=Math.max(x,Math.abs(m.p[i]))}}
 if(!NONE.test(id))assert(x>2.1,`its sleeves end at ${x.toFixed(2)}`)})
test('camisole straps meet the bound edge at both ends',()=>{
 const s={...base({}),age:30,year:2026,female:1,pose:{turn:.68},wear:[{id:'chest_top',fit:.4,neck:'V',neck_cm:10,strap_cm:.8,back:'low',length:'hip',edge:'bind',cloth:{name:'satin'}}]}
 const meshes=SI.build(SI.faceless(s)).meshes.filter(m=>m.of==='chest_top')
 const straps=meshes.filter(m=>m.lies==='skin'),body=meshes.filter(m=>m.lies!=='skin')
 assert.equal(straps.length,2)
 const ends=straps.map(m=>m.p.slice(0,3))
 assert.ok(Math.hypot(...ends[0].map((x,i)=>x-ends[1][i]))>.5,'the two straps have separate anchors even on a turned torso')
 for(const m of straps)for(const row of [0,m.rows-1]){
  const i=3*(m.cols*row+Math.floor(m.cols/2))
  let d=Infinity
  for(const {p} of body)for(let k=0;k<p.length;k+=3)
   d=Math.min(d,Math.hypot(m.p[i]-p[k],m.p[i+1]-p[k+1],m.p[i+2]-p[k+2]))
  assert.ok(d<.055,'strap end sits at the seam')
 }
})
test('a sleeved square top keeps a continuous bound edge over the shoulders',()=>{
 const s={...base({}),age:30,year:2026,female:1,pose:{turn:.3},wear:[{id:'chest_top',fit:.6,neck:'square',neck_cm:6.4,sleeve:'long',edge:'bind',edge_cm:1,cloth:{name:'jersey'}}]}
 const meshes=SI.build(SI.faceless(s)).meshes.filter(m=>m.of==='chest_top'&&m.mat.id===26)
 assert.ok(meshes.length)
 for(const {p,idx} of meshes){
  assert.ok(p.every(Number.isFinite)&&idx.length)
  for(let i=0;i<idx.length;i+=3){
   for(let j=0;j<3;j++){
    const a=idx[i+j]*3,b=idx[i+(j+1)%3]*3
    assert.ok(Math.hypot(p[a]-p[b],p[a+1]-p[b+1],p[a+2]-p[b+2])<.20,'binding must not bridge a gap over 2 cm')
   }
  }
 }
})
