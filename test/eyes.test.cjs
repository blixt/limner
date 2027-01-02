/* Eyes, lids, lashes and the corners of the mouth on the finished face (engine/eyes.js, face.js, shade-eye.js). In node, nothing is drawn. */
const test=require('node:test'),assert=require('node:assert/strict'),H=require('../tools/heads.cjs'),SI=require('../tools/clay.cjs').engine(),{dot,sub,len,unit}=SI
const who=(age,f,more)=>{const s=H.ordinary(age,f,0),q={...s,...more};return H.sit(q)},eyes=s=>s.ctx.face.eyes,mm=100
/* the edges of both lids over the breadth of the opening, as seen from before */
const seen=(s,o)=>{const h=s.fig.head,P=(t,e)=>SI.eyes.spot(o,h,o.X(t),e,SI.eyes.shell(o,h,o.X(t),e)),up=p=>dot(sub(p,o.e.c),h.up)*mm,at=o.T(Math.sin(o.x)*o.out),mid=up(SI.add(o.e.c,o.gaze,o.e.r)),a=P(0,o.eU(0)),b=P(1,o.eU(1));return{wide:len(sub(a,b))*mm,over:up(P(at,o.eU(at)))-mid,under:mid-up(P(at,o.eL(at))),iris:2*Math.sin(o.iris)*o.e.r*mm,x:[a,b].map(p=>dot(p,h.right)*mm)}}
test('an eye is as long and as open as people have it, at every age',()=>{// The ordinary sitter may squint. Measure the neutral opening here.
 const of=(a,f)=>{const s=who(a,f,{eyes:{lid:.5,squint:0}});return seen(s,eyes(s)[0])},M=[[3,1],[9,1],[28,0],[28,1],[60,0],[82,1]].map(([a,f])=>[a,f,of(a,f)])
 for(const[a,f,m]of M){const w=a<5?[22.5,26]:a<12?[25,28.5]:a<50?[27,31.5]:[24,29];assert.ok(m.wide>w[0]&&m.wide<w[1],`${a}: ${m.wide.toFixed(1)} mm long`);assert.ok(m.over>(a>75?2.2:3.4)&&m.over<5.6,`${a}: the upper lid ${m.over.toFixed(1)} mm over the pupil`);assert.ok(m.over<m.iris/2-.4,`${a}: it lies over the top of the iris`);// The lower lid is measured from the pupil. It covers some of the enlarged iris.
  assert.ok(m.under>4.65&&m.under<5.85&&m.under<=m.iris/2,`${a}: lower lid ${m.under.toFixed(2)} mm below pupil`)}
 const share=m=>m.iris/m.wide;assert.ok(share(M[0][2])>1.08*share(M[3][2])&&M[0][2].iris<M[3][2].iris,'a child has a large iris in a short eye')
 const s=who(28,1),[l,r]=eyes(s).map(o=>seen(s,o)),inner=Math.abs(l.x[0]-r.x[0]),outer=Math.abs(l.x[1]-r.x[1]);assert.ok(inner>30&&inner<36,'between the eyes '+inner.toFixed(1));assert.ok(outer>84&&outer<95,'over both '+outer.toFixed(1))})
test('both eyes look at one point, and the window lies on the iris wherever they look',()=>{for(const x of[-.45,-.2,0,.2,.45])for(const side of[-1,1]){const s=who(30,1,{gaze:[x,0]}),E=eyes(s),h=s.fig.head;SI.eyes.balls(s.ctx,E);const key=unit([side*.75,.62,.8])
 for(const o of E){const L=SI.eyeLamp(key,o.up,o.top,o.both),half=unit([L[0],L[1],L[2]+1]),on=Math.hypot(...[o.up,unit(SI.cross(h.up,o.gaze))].map(a=>dot(half,a)*1.32));assert.ok(on<.95,`gaze ${x}, lamp ${side}: ${on.toFixed(2)} from the middle of the iris`);assert.ok(dot(half,o.up)*1.5<o.top-.2,'under the lid')}
 const[a,b]=E,d=sub(b.e.c,a.e.c),w=unit(d),miss=Math.abs(dot(SI.cross(a.gaze,b.gaze),w)/(len(SI.cross(a.gaze,b.gaze))||1));assert.ok(miss<.25||len(SI.cross(a.gaze,b.gaze))<.2,'one look')}})
test('when asked to follow the head the eyes look along the nose at any turn',()=>{
 for(const yaw of [-.68,0,.68]){
  const s=who(30,0,{pose:{yaw},eyes:{follow:1},gaze:[0,0]}),[a,b]=eyes(s)
  assert.ok(Math.abs(a.x+b.x)<.01&&Math.abs(a.y+b.y)<.01)
  assert.ok(a.x>b.x,'the angle between the two pupils remains')
 }
})
test('the inner lashes lie flat and the outer fan turns down with a sleeping lid',()=>{
 const tips=shut=>{
  const s=who(30,1,{eyes:{shut,lash:{lower_thick:0}}}),up=s.fig.head.up
  const fan=age=>SI.eyes.lashes({...s.ctx,age},s.ctx.traits,[eyes(s)[0]])
  const hairs=fan(30)
  assert.ok(fan(75).length<hairs.length)
  for(const h of hairs)for(const p of h.pts)assert.ok(p.every(Number.isFinite))
  // The long shafts come first in order from the nose to the temple.
  const shafts=hairs.filter(h=>h.col[3]===.012)
  assert.ok(shafts.length>90)
  const third=Math.floor(shafts.length/3)
  const median=(a,f)=>a.map(h=>f(sub(h.pts.at(-1),h.pts[0]))*mm).sort((a,b)=>a-b)[Math.floor(a.length/2)]
  const inner=shafts.slice(0,third),outer=shafts.slice(-third)
  assert.ok(median(inner,len)<median(outer,len))
  const height=d=>dot(d,up)
  if(!shut)assert.ok(median(inner,height)<median(outer,height))
  return median(outer,height)
 }
 const open=tips(0),closed=tips(1)
 assert.ok(open>.7,'open '+open.toFixed(1))
 assert.ok(closed<-1.2,'shut '+closed.toFixed(1))
})
test('a closed eye is closed, and its seam is one calm bow',()=>{const s=who(30,0,{eyes:{shut:1}});for(const o of eyes(s)){let turn=0,last=0;for(let i=1;i<20;i++){const t=i/20;assert.ok(Math.abs(o.bU(t)-o.bL(t))<1e-6);const d=o.bU(t+.05)-2*o.bU(t)+o.bU(t-.05);if(i>2&&i<18&&d<-.004)turn++}assert.equal(turn,0,'no wave in it')}})
/* What stands before what, from three sides: the wall of the mouth lies behind the cheeks and may never come through them, however thin they are. */
test('no wall of the mouth comes through a thin cheek, and an open mouth has its colours',()=>{for(const[age,open]of[[80,0],[80,.5],[30,0]]){const base=H.ordinary(age,0,0),s=H.sit({...base,body:{...base.body,weight:-.05,shapes:{...base.body.shapes,'x-mouth-open':open}}}),f=s.fig,P=f.p,R=f.rest,h=f.head,T=f.idx,out=SI.eyes&&new Map()
 const cell=(x,y)=>Math.round(x*50)*1000+Math.round(y*50);for(let i=0;i<R.length;i+=3)if(R[i+1]>6.3&&R[i+1]<7&&R[i+2]>.5&&Math.abs(R[i])<.5){const k=cell(R[i],R[i+1]);out.set(k,Math.max(out.get(k)??-9,R[i+2]))}
 const wall=new Set();for(let i=0;i<R.length;i+=3)if(Math.abs(R[i])>.22&&Math.abs(R[i])<.40&&R[i+1]>6.63&&R[i+1]<6.85&&R[i+2]>.5&&out.get(cell(R[i],R[i+1]))-R[i+2]>.075)wall.add(i/3);assert.ok(wall.size>200)
 for(const yaw of[-.5,0,.5]){const G=150,z=new Float32Array(G*G).fill(-9),w=new Int32Array(G*G).fill(-1),c=Math.cos(yaw),q=Math.sin(yaw),at=i=>{const v=sub([P[i*3],P[i*3+1],P[i*3+2]],h.c||f.eyes[0].c),x=dot(v,h.right),y=dot(v,h.up),d=dot(v,h.front);return[(x*c-d*q)*80+G/2,y*80+G,x*q+d*c]}
  for(let t=0;t<T.length;t+=3){if(R[T[t]*3+1]<6.4||R[T[t]*3+1]>7.1||R[T[t]*3+2]<.4)continue;const[A,B,C]=[at(T[t]),at(T[t+1]),at(T[t+2])],D=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);if(!D)continue;for(let y=Math.max(0,Math.ceil(Math.min(A[1],B[1],C[1])));y<=Math.min(G-1,Math.max(A[1],B[1],C[1]));y++)for(let x=Math.max(0,Math.ceil(Math.min(A[0],B[0],C[0])));x<=Math.min(G-1,Math.max(A[0],B[0],C[0]));x++){const v=((x-A[0])*(C[1]-A[1])-(C[0]-A[0])*(y-A[1]))/D,u=((B[0]-A[0])*(y-A[1])-(x-A[0])*(B[1]-A[1]))/D;if(u<0||v<0||u+v>1)continue;const d=A[2]*(1-u-v)+B[2]*v+C[2]*u,o=y*G+x;if(d>z[o]){z[o]=d;w[o]=T[t]}}}
  let n=0;for(const i of w)if(i>=0&&wall.has(i)&&!open)n++;assert.equal(n,0,`${age}, turned ${yaw}: ${n} places`)}
 assert.ok(s.skin.c.every(Number.isFinite),'every point has a colour')}})

test('a dip in one lower lid leaves both corners, upper lids and the other eye alone',()=>{
 const at=dip_mm=>eyes(who(28,1,{eyes:{l:{dip_mm}}})),A=at(0),B=at(2)
 for(let k=0;k<2;k++){
  const a=A[k],b=B[k]
  for(const t of [0,.54,1]){
   assert.equal(a.bU(t),b.bU(t))
   const delta=(a.bL(t)-b.bL(t))*b.e.r*mm
   assert.ok(Math.abs(delta-(k===0&&t===.54?2:0))<.001)
  }
 }
})
test('the arch lowers both corners together and leaves the vertical opening and gaze alone',()=>{
 const at=arch_mm=>eyes(who(28,1,{eyes:{l:{arch_mm}}})),A=at(0),B=at(2)
 for(let k=0;k<2;k++){
  const a=A[k],b=B[k]
  assert.deepEqual(a.gaze,b.gaze)
  for(const t of [0,.15,.4,.5,.75,.9,1]){
   const u=a.bU(t)-b.bU(t),l=a.bL(t)-b.bL(t)
   assert.ok(Math.abs(u-l)<1e-8)
   if(t===0||t===1)assert.ok(Math.abs(u*b.e.r*mm-(k?0:2))<.001)
   if(k)assert.equal(u,0)
  }
 }
})
test('the outer corner moves independently of the opposite eye and both tear lakes',()=>{
 const at=outer_mm=>eyes(who(28,1,{eyes:{l:{outer_mm}}})),A=at(-1.5),B=at(2)
 assert.ok(A[0].X(1)<B[0].X(1))
 assert.equal(A[1].X(1),B[1].X(1))
 for(const k of [0,1]){
  assert.equal(A[k].X(0),B[k].X(0))
  assert.deepEqual(A[k].gaze,B[k].gaze)
 }
})
test('the peak changes the upper contour between the corners, independently of the lower lid',()=>{
 const at=peak_mm=>eyes(who(28,1,{eyes:{l:{peak_mm}}})),A=at(-3),B=at(3)
 assert.ok(A[0].bU(.33)>B[0].bU(.33))
 assert.ok(A[0].bU(.73)<B[0].bU(.73))
 for(const t of [0,.15,.4,.5,.75,.9,1]){
  assert.equal(A[0].bL(t),B[0].bL(t))
  assert.equal(A[1].bU(t),B[1].bU(t))
  if(t===0||t===1)assert.equal(A[0].bU(t),B[0].bU(t))
 }
})
test('lid offsets in millimetres keep both corners and fade into a closed seam',()=>{
 const curve=[0,0,.4,.7,1,.6,0,-.4,-.2]
 const at=(shut,data)=>eyes(who(30,0,{eyes:{shut,l:data}}))
 const A=at(0,{}),B=at(0,{upper_curve_mm:curve,lower_curve_mm:curve.map(x=>-x),fold_curve_mm:curve})
 for(let i=0;i<=10;i++){
  const t=i/10,z=curve[i-1]??0
  assert.ok(Math.abs((B[0].bU(t)-A[0].bU(t))*A[0].e.r*mm-z)<.001)
  assert.ok(Math.abs((A[0].bL(t)-B[0].bL(t))*A[0].e.r*mm-z)<.001)
  assert.equal(A[1].bU(t),B[1].bU(t))
 }
 const [closed]=at(1,{upper_curve_mm:curve,lower_curve_mm:curve})
 for(let i=0;i<=40;i++)assert.equal(closed.bU(i/40),closed.bL(i/40))
})
test('a guarded lower lid has one low point and covers the bottom of the iris',()=>{
 const w=[.6,-.5,.8,.2,-1,.12,-.9,.4,-.7]
 const [o,f]=eyes(who(36,1,{eyes:{l:{lower_clearance_mm:0,lower_curve_mm:w},r:{lower_clearance_mm:1.6,lower_curve_mm:w}}}))
 for(const eye of [o,f]){
  const a=Array.from({length:201},(_,i)=>eye.bL(i/200))
  const k=a.indexOf(Math.min(...a))
  assert.ok(k>=90&&k<=140)
  for(let i=1;i<=200;i++)assert.ok(i<=k?a[i]<=a[i-1]:a[i]>=a[i-1])
 }
 assert.ok(o.bL(.5)>=Math.sin(o.y-o.iris))
 assert.ok(f.bL(.5)<o.bL(.5))
})
test('the clear front meets the white without a sharp edge',()=>{
 const d=SI.eyes.dome
 for(const i of [.31,.42,.49]){
  // A 7.8 mm cornea over a 5.9 mm iris radius, with the rim
  // rounded over the last fraction of a millimetre.
  const h=5.9*(d(0,i)-Math.cos(i))/Math.sin(i)
  assert.ok(h>2.6&&h<2.8)
  for(let j=1;j<=140;j++){
   const a=j*i/100,b=(j-1)*i/100
   assert.ok(d(a,i)>=1&&d(a,i)<=d(b,i)+1e-8)
  }
  const step=.0001
  assert.ok(Math.abs((d(i+step,i)-2*d(i,i)+d(i-step,i))/step)<.01)
 }
 assert.equal(d(0,0),1)
})
test('the overhang moves the upper skin independently of the lid opening',()=>{
 const at=overhang_mm=>who(28,1,{eyes:{l:{overhang_mm}}})
 const A=at(0),B=at(3.5),R=A.fig.rest,p=A.fig.p,q=B.fig.p
 let rise=0
 for(let i=0;i<R.length;i+=3){
  const d=mm*Math.hypot(p[i]-q[i],p[i+1]-q[i+1],p[i+2]-q[i+2])
  assert.ok(d<5)
  if(R[i]<0)assert.equal(d,0)
  if(R[i+1]>7.31)rise=Math.max(rise,d)
 }
 assert.ok(rise>1)
 const [a]=eyes(A),[b]=eyes(B)
 for(let i=0;i<=10;i++){
  assert.equal(a.bU(i/10),b.bU(i/10))
  assert.equal(a.bL(i/10),b.bL(i/10))
 }
})
test('a change to lower mascara leaves the upper lashes and the other eye alone',()=>{
 const at=(lower_clump,lower_thick=1.7)=>{
  const lash={lower_clump,lower_len:1.55,lower_thick}
  const s=who(28,1,{eyes:{l:{lash}}})
  return SI.eyes.lashes(s.ctx,s.ctx.traits,eyes(s))
 }
 const a=at(0),b=at(.85)
 assert.equal(a.length,b.length)
 // Suppress just this lower row to locate the following eye.
 const bare=at(0,0),end=104+a.length-bare.length
 assert.ok(end>104)
 assert.deepEqual(a.slice(end),bare.slice(104))
 assert.deepEqual(a.slice(0,104),b.slice(0,104))
 assert.notDeepEqual(a.slice(104,end),b.slice(104,end))
 assert.deepEqual(a.slice(end),b.slice(end))
})
test('the outer white has its own shade on either side and folds can reach 1.5 mm',()=>{
 const s={eyes:{temple_shade:.9,r:{temple_shade:2}}}
 assert.equal(SI.eyeLook(s,'l').templeShade,.9)
 assert.equal(SI.eyeLook(s,'r').templeShade,1.5)
 assert.equal(SI.eyeLook({eyes:{temple_shade:0}}).templeShade,.6)
 for(const mm of [1.5,2.1,3.8,6,9]){
  const h=SI.eyes.foldOf({of:k=>k==='fold_mm'?mm:null})
  assert.ok(Math.abs(SI.foldHigh(h)*4.5-mm)<1e-6)
 }
})
test('the shadow on the white follows each upper fringe separately',()=>{
 const shadow=(lash,side='l')=>SI.eyeLook({age:30,eyes:{l:{lash}}},side).lashScreen
 assert.equal(shadow({thick:0}),0)
 assert.equal(shadow({len:0}),0)
 assert.equal(shadow({lower_thick:2}),shadow({}))
 assert.equal(shadow({thick:0},'r'),shadow({}))
 assert.ok(shadow({clump:1})>shadow({clump:0}))
})
test('the two edges share a short outer seam in space, including depth',()=>{
 const s=who(34,1,{eyes:{l:{arch_mm:1.5},r:{dip_mm:1}}})
 for(const o of eyes(s)){
  const [upper,lower]=o.edge
  const gap=i=>len(sub(upper.at(i).p,lower.at(i).p))*mm
  assert.ok(gap(-10)>1)
  for(const i of [-1,-2,-3])assert.ok(gap(i)<1e-6)
 }
})
test('a hood descends on the chosen lid without changing the opening or the other side',()=>{
 const at=hood_mm=>who(35,0,{eyes:{l:{hood_mm}}})
 const A=at(0),B=at(4),C=at(5),D=at(7)
 assert.deepEqual(C.fig.p,D.fig.p)
 const P=A.fig.p,Q=B.fig.p,R=A.fig.rest
 let moved=0
 for(let i=0;i<P.length;i+=3){
  if(R[i]<0)assert.equal(P[i+1],Q[i+1])
  if(P[i+1]>Q[i+1]+.006)moved++
 }
 assert.ok(moved>10)
 for(const t of [.1,.3,.5,.7,.9])assert.equal(eyes(A)[0].bU(t),eyes(B)[0].bU(t))
})
test('fair uncoated lashes keep their follicles, dye and mascara take precedence',()=>{
 const s=who(28,0),E=eyes(s)
 const hairs=(browCol,lash)=>SI.eyes.lashes(s.ctx,{...s.ctx.traits,browCol},E.map(o=>({...o,of:(key,d)=>key==='lash'?lash:o.of(key,d)})))
 const dark=[.02,.01,.01],light=[.29,.21,.16]
 const a=hairs(dark,{}),b=hairs(light,{})
 assert.ok(a.length>0)
 assert.deepEqual(a.map(h=>h.pts[0]),b.map(h=>h.pts[0]))
 assert.ok(b.every((h,i)=>h.w<a[i].w))
 const dye={col:'#604535'}
 assert.deepEqual(hairs(dark,dye),hairs(light,dye))
 const geometry=rows=>rows.map(({pts,w})=>({pts,w}))
 for(const lash of [{thick:2},{clump:.5,lower_clump:.5}]){
  assert.deepEqual(geometry(hairs(dark,lash)),geometry(hairs(light,lash)))
 }
})

test('short crossing roots follow the upper row only and vanish with it',()=>{
 const s=who(30,0),E=eyes(s)
 const hairs=lash=>SI.eyes.lashes(s.ctx,{...s.ctx.traits,browCol:[.04,.02,.01]},E.map(o=>({...o,of:(key,d)=>key==='lash'?lash:o.of(key,d)})))
 const upper=hairs({lower_thick:0}),lower=hairs({thick:0,lower_thick:1})
 const length=h=>len(sub(h.pts.at(-1),h.pts[0]))*mm
 const mean=(a,f)=>a.reduce((v,h)=>v+f(h),0)/a.length
 assert.ok(upper.filter(h=>length(h)<4).length>lower.length)
 assert.ok(upper.some(h=>length(h)>6))
 assert.ok(lower.length>0&&mean(lower,length)<mean(upper,length))
 assert.ok(mean(lower,h=>h.w)<mean(upper,h=>h.w))
 assert.equal(hairs({len:0}).length,0)
 assert.equal(hairs({thick:0}).length,0)
})
test('a smile gathers the lower lid without adding a blink to a narrow eye',()=>{
 const measure=(pull,lid=.52,tall=0,shut=.1,age=35)=>{
  const s=H.ordinary(age,0,0)
  s.eyes={lid,shut,tall}
  Object.assign(s.body.shapes,{'x-mouth-corner-puller':pull,'lower-lid-rise':pull,'cheek-raise':pull})
  const o=eyes(H.sit(s))[0],t=o.T(Math.sin(o.x)*o.out)
  const top=o.bU(t)*o.e.r*mm,bottom=o.bL(t)*o.e.r*mm
  return {bottom,span:top-bottom}
 }
 const calm=measure(0),small=measure(.32),broad=measure(.68)
 assert.ok(Math.abs(small.span-calm.span)<.5)
 assert.ok(broad.bottom>small.bottom+.4&&broad.span<small.span)
 assert.ok(measure(.4,.8,-.25).span>=6.99)
 assert.ok(measure(.4,.8,-.25,.1,78).span<6.9)
 assert.equal(measure(.4,.8,-.25,1).span,0)
})
