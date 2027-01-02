const test=require('node:test'),assert=require('node:assert/strict')
const SI=require('../tools/still.cjs').engine(),S=require('../world/shapes.cjs')
const lips={'mouth/taper':1.4,'mouth/pads':1,'mouth/pocket':1,'mouth/columns':1,'mouth/roll':1,'mouth/bead':.8}
function mouth(words,detail={}) {
 const base={lips:detail,seed:11,year:2024,age:38,female:0,body:{weight:.5,muscle:.5,shapes:{},born:Array(100).fill(0)},skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},hair:null,wear:[]}
 const f=SI.build(S.apply(base,words)).ctx.fig, at=SI.faceparts.seat(f)
 const read=(x,y,n=f.head.front)=>100*SI.dot(at(x,y).at,n)
 return [read(.15,6.534,f.head.up),read(.08,6.551),read(.26,6.600),read(.046,6.75),
         read(0,6.65),read(.001,6.628,f.head.up),read(.001,6.588,f.head.up)]
}
test('both lip edges follow the centre dip while the outer lip narrows and the two pads rise',()=>{
 const a=mouth({}),d=mouth(lips).map((v,i)=>v-a[i])
 assert.ok(d[0]>.4 && d[1]>.6 && d[2]<-.5 && d[3]>.55 && d[4]>.6,d.join(', '))
 assert.ok(d[5]<-.38 && d[6]<-.38 && Math.abs(d[5]-d[6])<.18,d.join(', '))
})
test('resting lip relief releases in a broad smile or when the jaw opens',()=>{
 for(const exp of [{'expression/smile':.8},{'expression/open':.25}])assert.deepEqual(mouth(exp),mouth({...exp,...lips}))
})
test('a plan keeps the requested lip heights and relief',()=>{
 const plan=require('../lib/index.cjs').plan
 const shapes={'mouth/upper-edge':.55,'mouth/pads':-.35,'mouth/lower-edge':-.25}
 const s=plan({place:'London',age:30,year:2024,sex:'M',seed:'birch',look:{shapes}}).spec
 for(const [name,value] of Object.entries(shapes))assert.equal(S.read(s)[name],value)
})
test('a raised contact line cannot swallow the upper lip when its border is lowered',()=>{
 const s=S.apply({seed:11,year:2024,age:38,female:0,body:{weight:.5,muscle:.5,shapes:{},born:Array(100).fill(0)},skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},hair:null,wear:[]},
   {'mouth/upper':-.55,'mouth/height':-.48,'mouth/upper-edge':-1.6,'mouth/seam':2.8,'mouth/straight':.65})
 const f=SI.build(s).ctx.fig, at=SI.faceparts.seat(f),h=y=>100*SI.dot(at(0,y).at,f.head.up)
 assert.ok(h(6.684)-Math.max(h(6.620),h(6.598))>1.5)
 assert.ok(Math.min(h(6.620),h(6.598))-h(6.498)>2)
})
test('the two contours are independent and both banks follow the same seam',()=>{
 const sample=(lips,words={})=>{
  const base={seed:18,year:2024,age:32,female:1,body:{weight:.5,muscle:.5,shapes:{},born:Array(100).fill(0)},skin:{col:'#ac715c'},eyes:{iris:'#6f8290'},hair:null,wear:[],lips}
  const f=SI.build(S.apply(base,words)).ctx.fig,at=SI.faceparts.seat(f)
  return [-.094,0,.094].flatMap(x=>[6.70,6.619,6.597,6.504].map(y=>100*SI.dot(at(x,y).at,f.head.up)))
 }
 const left=Array.from({length:15},(_,i)=>i>=9?1:0)
 const change={upper_curve_mm:left,lower_curve_mm:left.map(x=>-x),seam_curve_mm:left.map((_,i)=>i>=6&&i<=8?.7:0)}
 const a=sample({}),delta=sample(change).map((v,i)=>v-a[i])
 assert.ok(delta.slice(0,4).every(v=>Math.abs(v)<.02),delta.join(', '))
 assert.ok(delta[8]>.75&&delta[11]<-.75,delta.join(', '))
 assert.ok(delta[5]>.55&&Math.abs(delta[5]-delta[6])<.03,delta.join(', '))
 const open={'expression/open':.25}
 assert.deepEqual(sample(change,open),sample({},open))
})

test('lower lip projection keeps the upper roll and contact in place',()=>{
 const a=mouth({}),b=mouth({},{lower_roll_mm:1.6})
 assert.ok(b[1]-a[1]>.8)
 for(const i of [3,4,5,6])assert.ok(Math.abs(a[i]-b[i])<.01)
})
test('the upper rim stays above the opening of a small smile on a thin mouth',()=>{
 const s=S.apply({seed:11,year:2024,age:58,female:0,body:{weight:.5,muscle:.5,shapes:{},born:Array(100).fill(0)},skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},hair:null,wear:[]},
   {'mouth/upper':-.55,'mouth/height':-.48,'mouth/upper-edge':-1.6,'mouth/seam':2.8,'mouth/straight':.65,
    'expression/smile':.56,'expression/lip-up':.22,'expression/lip-down':.5,'expression/open':.034})
 const f=SI.build(s).ctx.fig, at=SI.faceparts.seat(f),h=y=>SI.dot(at(0,y).at,f.head.up)
 assert.ok(h(6.684)>h(6.620) && h(6.620)>h(6.598))
})
test('a thin lower lip keeps its rim in a closed smile and still responds to both height controls',()=>{
 const base={seed:11,year:2024,age:58,female:0,body:{weight:.5,muscle:.5,shapes:{},born:Array(100).fill(0)},skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},hair:null,wear:[]}
 const height=(lower,edge)=>{
  const s=S.apply(base,{'mouth/lower':lower,'mouth/lower-edge':edge,'expression/smile':.43})
  const f=SI.build(s).ctx.fig,at=SI.faceparts.seat(f),h=y=>SI.dot(at(0,y).at,f.head.up)
  return Math.min(h(6.620),h(6.598))-h(6.498)
 }
 const thin=height(-.4,-1.5)
 assert.ok(thin>0)
 assert.ok(height(-.1,-1.5)>thin)
 assert.ok(height(-.4,0)>thin)
})
