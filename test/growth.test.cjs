const test=require('node:test'),assert=require('node:assert/strict')
const {ages,measures}=require('../tools/born/growth.json')
const SI=require('../tools/still.cjs').engine()

// Use the very marks fitted by tools/born/grow.py, on the finished head.
// A correct rate of growth can still leave the whole series too large.
test('childhood proportions on the finished head',()=>{
 for(const sex of ['F','M']){
  let last=0,lastWidth=0
  for(const age of [3,6,9,12,15]){
   const f=SI.figure.make({age,female:+(sex==='F'),born:[],pose:{},weight:.5})
   const ix=SI.born.kit().ix,point=i=>f.p.subarray(3*ix[i],3*ix[i]+3)
   const span=i=>Math.abs(point(i)[0])*200
   const gap=(i,j)=>100*Math.hypot(...point(i).map((v,k)=>v-point(j)[k]))
   const close=(k,value,tolerance)=>{
    const a=measures[k].smooth[sex],i=ages.findIndex(x=>x>=age)
    const target=ages[i]===age?a[i]:(a[i]+a[i-1])/2
    assert.ok(Math.abs(value-target)<tolerance,`${sex} ${age} ${k} was ${value.toFixed(1)} mm, expected about ${target}`)
   }
   close('zy_zy',span(2551),6)
   close('go_go',span(2996),age===15?11:6)
   close('n_sn',gap(169,343),4)
   const eye=(f.eyes[0].c[1]+f.eyes[1].c[1])/2
   const below=eye-f.chin[1],above=f.crown[1]-eye
   assert.ok(below>last&&below<above)
   last=below
   // The eye grows much less than the lower face. The shoulders
   // broaden even when the lens keeps the head nearly the same size.
   const width=f.joints['l-shoulder'][0]-f.joints['r-shoulder'][0]
   const target=SI.flesh.table({age,fem:+(sex==='F'),weight:.5,muscle:.5}).joints
   assert.ok(width>lastWidth+.20&&Math.abs(width-target)<.05)
   lastWidth=width
   assert.ok(f.eyes[0].r>.135&&f.eyes[0].r<.16)
  }
 }
})

test('raising a child in the studio keeps the same crop and shoulder folds',()=>{
 const photo=SI.photo,spec={seed:4,age:6,medium:{id:'phone'},frame:{cut:'bust'}}
 const from=y=>{
  const eyes=[-.26,.26].map(x=>({c:[x,y+1.6,1]}))
  const joints={'spine-2':[0,y-1.6,0],'l-shoulder':[1.15,y,0],'r-shoulder':[-1.15,y,0]}
  const fig={age:6,eyes,joints,height:1.9},b={ctx:{fig,topY:y+2.7}}
  const {shot}=photo.digitalShot(spec,b,600,600)
  const {trunk_,wide}=photo.trunkOf(b)
  assert.ok(Math.abs((y-trunk_[13])*wide[1]-5.62)<1e-5)
  return [shot.dist,wide[1]]
 }
 assert.deepEqual(from(0),from(5))
 assert.deepEqual(from(0),from(-.1))
})

test('the joint draw keeps the eye centres and nose tip close to the midline',()=>{
 const {plan}=require('../lib/world.cjs')
 for(const [place,age,sex,seed] of [['Lagos',90,'F','course13'],['Naples, Italy',33,'M','styles--1441796292-3']]){
  const {spec}=plan({place,age,sex,seed,year:2026,medium:'camera'})
  const f=SI.figure.make({...spec,...spec.body,pose:{}})
  const [l,r]=f.eyes.map(e=>e.c)
  const tip=f.p[3*SI.born.kit().ix[1554]]
  assert.ok(100*Math.abs(tip-(l[0]+r[0])/2)<2,place)
  assert.ok(100*Math.abs(l[1]-r[1])<2,place)
 }
})
