const test=require('node:test'),assert=require('node:assert/strict')
const S=require('../tools/still.cjs').engine()
const shadow={mm:.46,of:.48,lip:.78,chin:.87,jaw:.46},camera={id:'camera'}
test('shaved roots respect the sitter and never change the source',()=>{
 for(const a of [{age:17},{body:{age:15}},{female:1},{body:{female:1}},{sex:'F'}]){
  for(const medium of [camera,{id:'oil'}]){
   const spec={medium,age:30,beard:{style:'now-short-regions'},skin:{shadow,stubble:.5},...a}
   const face=S.seen(spec)
   assert.equal(face.beard,undefined)
   assert.equal(face.skin.shadow,undefined)
   assert.equal(face.skin.stubble,0)
   assert.equal(spec.skin.stubble,.5)
   assert.equal(spec.skin.shadow,shadow)
   assert.equal(spec.beard.style,'now-short-regions')
  }
 }
})
test('camera keeps the strength of the shaved shadow and leaves other cuts alone',()=>{
 const s={age:18,medium:camera,skin:{shadow,stubble:.24}}
 assert.equal(S.seen(s).beard.mm,.23)
 assert.equal(S.seen(s).skin.stubble,.24)
 assert.equal(S.seen({...s,skin:{shadow,stubble:0}}).beard,undefined)
 const beard={style:'handlebar'}
 assert.equal(S.seen({...s,beard}).beard,beard)
 assert.equal(S.seen({...s,medium:{id:'oil'}}).beard,undefined)
})
test('pigment follows partings, density and grey hairs',()=>{
 const pigment=b=>S.beardShadow({spec:{beard:{style:'now-short-regions',jaw:0,cheek:0,throat:0,chin:1,lip:0,...b}},noise:()=>.5})([0,6.32,1.44])
 const full=pigment({})
 assert.ok(full>0)
 assert.equal(pigment({chin_part_mm:10}),0)
 assert.ok(pigment({density:.25})<full)
 assert.ok(pigment({chin_grey:1})<full*.25)
})
test('the last fifth of stubble thins the hairs and their root tint together',()=>{
 const saved=S.stubble
 try{
  S.stubble=(ctx,opts)=>opts
  const get=thick=>S.mane.beards['now-stubble']({rnd:()=>()=>.45,spec:{hair:{col:'#342619'}},age:32},{style:'now-stubble',mm:.4,thick}).strands[0]
  assert.equal(get(0),undefined)
  const sparse=get(.04),normal=get(.2)
  assert.ok(sparse.count>0&&sparse.count<.12*normal.count)
  assert.ok(Math.abs(sparse.tintSkin/normal.tintSkin-.104)<1e-6)
  assert.equal(normal.tintSkin,get(.6).tintSkin)
 }finally{S.stubble=saved}
})
test('clipped roots stop at both lip margins and show where the hairs are trimmed clear',()=>{
 const make=(lip_gap_mm,chin=0)=>S.beardShadow({
  spec:{beard:{style:'now-short-regions',jaw:0,cheek:0,throat:0,chin,lip:1,lip_gap_mm,neat:0,patchy:0}},
  noise:()=>.5
 })
 const edge=make(0),part=make(1.5),full=make(0,1)
 for(const x of [0,.03,.065,.095,.15,.20]){
  const top=S.faceparts.lipTop(x),low=S.faceparts.lipBottom(x)
  assert.ok(edge([x,top+.005,1.52])>0)
  // Hairs trimmed clear of the red still leave their roots in the skin.
  assert.ok(part([x,top+.005,1.52])>0)
  assert.ok(part([x,top+.027,1.52])>0)
  for(const y of [low,low+.002,(top+low)/2,top-.002,top])assert.equal(full([x,y,1.52]),0)
 }
 assert.ok(full([0,S.faceparts.lipBottom(0)-.02,1.52])>0)
})
test('a dark cropped jaw shades gradually into a sparse cheek',()=>{
 const beard={style:'now-short-regions',jaw:1.2,mm:.45,cheek:.29,chin:1,lip:0,patchy:0,neat:.5,jaw_band_mm:24}
 const shade=S.beardShadow({spec:{beard},noise:()=>.5})
 for(const x of [.30,.41,.50]){
  const values=Array.from({length:5601},(_,i)=>shade([x,6.22+.0001*i,1.08]))
  assert.ok(Math.max(...values)>.5)
  for(let i=1;i<values.length;i++)assert.ok(Math.abs(values[i]-values[i-1])<.01)
 }
})
test('a clipped beard can reach down the throat and fade without moving the lip or cheek',()=>{
 const saved=S.stubble
 try{
  S.stubble=(ctx,opts)=>opts
  const get=(throat_down_mm,throat=1)=>{
   const beard={style:'now-short-regions',throat,throat_down_mm,mm:2,neat:0,patchy:0}
   const ctx={rnd:()=>()=>.45,noise:()=>.5,spec:{hair:{col:'#342619'},beard},age:32}
   const [s]=S.mane.beards[beard.style](ctx,beard).strands
   return [s.region,S.beardShadow(ctx)]
  }
  const short=get(4),long=get(40),bare=get(40,0)
  for(const [i,d] of long.entries()){
   const p=[0,5.94,.72]
   assert.equal(short[i](p),0)
   assert.equal(bare[i](p),0)
   assert.ok(d(p)>.2)
   assert.ok(d([0,5.81,.70])<d(p))
   assert.equal(d([0,5.7,.7]),0)
   assert.equal(d([0,5.95,.28]),0)
   for(const r of [[.06,6.76,1.52],[.47,6.72,.92]])assert.equal(d(r),short[i](r))
  }
 }finally{S.stubble=saved}
})
test('flat crafts set clipped hairs aside for the wash without changing the sitter',()=>{
 const head={mat:{id:3}},chin={mat:{id:4}},built={strands:[head,chin]}
 const spec={age:31,skin:{stubble:.1},beard:{style:'stubble'}}
 assert.deepEqual(S.study.flatBeard(built,spec).strands,[head])
 assert.equal(S.study.flatBeard(built,{...spec,beard:{style:'short',mm:12}}),built)
 assert.equal(built.strands.length,2)
 const mask=s=>S.study.shaving({w:3,h:1,ctx:{},spec:s,things:[null,{box:[0,0,2,0]}],thing:[1,1,1],B:{rest:[0,6.36,1.46, 0,6.61,1.46, .22,7.36,1.32]}})
 const wash=mask(spec)
 assert.ok(wash[0]>mask({...spec,beard:null})[0])
 assert.equal(wash[1]+wash[2],0)
 assert.equal(mask({...spec,age:12}),null)
})
test('a craft that sees too little hair to measure still knows that it is grey',()=>{
 const grey=S.study.hairSeen({hair:{col:'#342619',grey:1}}),brown=S.study.hairSeen({hair:{col:'#342619',grey:0}})
 const l=h=>parseInt(h.slice(3,5),16)
 assert.ok(l(grey)>150&&l(brown)<60,grey+' '+brown)
 assert.ok(l(S.study.hairSeen({hair:{col:'#342619',grey:0},beard:{grey:.9}},true))>140)
})
test('a cheek fringe tapers above a short beard and a neat trim removes it',()=>{
 const saved=S.stubble
 try{
  S.stubble=(ctx,opts)=>opts
  const side=(neat,cheek=1)=>{
   const beard={style:'now-short-regions',jaw:.6,chin:0,throat:0,lip:0,mm:5,cheek,neat,line:.3,patchy:0,grey:0}
   const ctx={rnd:()=>()=>.45,noise:()=>.5,spec:{hair:{col:'#342619'},beard},age:32}
   const [s]=S.mane.beards[beard.style](ctx,beard).strands
   return y=>s.region([.46,y,1.08],[0,0,1])
  }
  const grown=side(0),trimmed=side(1),bare=side(0,0)
  assert.ok(grown(6.57)>grown(6.76)&&grown(6.76)>0)
  assert.equal(grown(6.92),0)
  assert.ok(trimmed(6.57)>0)
  assert.equal(trimmed(6.76),0)
  assert.equal(bare(6.76),0)
 }finally{S.stubble=saved}
})

test('in the flat crafts a cropped beard is one closed skin of hair that leaves the lips free, and stubble is left out',()=>{
 const p=new Float32Array(Array.from({length:41*61},(_,i)=>[(i%41-20)*.02,6.0+(i/41|0)*.02,1.5]).flat()),idx=[]
 for(let y=0;y<60;y++)for(let x=0;x<40;x++){const a=y*41+x;idx.push(a,a+1,a+41,a+1,a+42,a+41)}
 const n=new Float32Array(p.map((_,i)=>i%3===2?1:0)),head={p,n,rest:p,idx:new Uint32Array(idx),mat:{id:1,kind:'skin'}}
 const hair=id=>({ink:{},mat:{id,kind:'hair'}}),lash={K:6,mat:{id:4,kind:'hair'}}
 const man=beard=>({ctx:{age:40,rnd:()=>()=>.5,spec:{hair:{col:'#342619'},beard},skinLin:[.5,.3,.2]},meshes:[head],strands:[hair(3),hair(4),lash]})
 const seen=beard=>{const b=man(beard),q=S.study.plainBeard(b,b.ctx.spec);assert.equal(b.strands.length,3);return q}
 const stubble=seen({style:'now-stubble',mm:1.5}),short=seen({style:'now-short',mm:4.2}),long=seen({style:'now-short',mm:12})
 assert.deepEqual([stubble.meshes.length,stubble.strands.length],[1,2])
 assert.ok(stubble.strands.includes(lash))
 assert.equal(short.meshes.length,2)
 assert.equal(seen({style:'now-short',mm:9}).meshes.length,2)
 assert.equal(long.strands.length,3)
 const R=short.meshes[1].rest,at=(x,y)=>{for(let i=0;i<R.length;i+=3)if(Math.hypot(R[i]-x,R[i+1]-y)<.03)return true;return false}
 assert.ok(at(0,6.3)&&at(.1,6.76)&&at(-.3,6.3))
 assert.ok(!at(0,6.61)&&!at(.15,6.61)&&!at(0,7.1))
})

test('a drawn head wears no loose hairs of the camera, and the sitter keeps them',()=>{
 const b={strands:[{P:1},{P:2,loose:true}]}
 assert.equal(S.study.combed(b,{medium:{id:'pencil'}}).strands.length,1)
 assert.equal(S.study.combed(b,{medium:{id:'camera'}}),b)
 assert.equal(b.strands.length,2)
})

test('curl bends the tips of a clipped beard and leaves the roots in place',()=>{
 const make=curl=>S.build({
  seed:11,year:2024,age:38,female:0,body:{weight:.5,muscle:.5,shapes:{}},
  skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},hair:null,wear:[],
  beard:{style:'now-short-regions',mm:6,grey:0,curl}
 }).strands.find(s=>s.mat?.id===4&&s.K===4)
 const straight=make(0),coiled=make(.7)
 assert.ok(straight.P.length>0)
 assert.equal(straight.P.length,coiled.P.length)
 let changed=false
 for(let i=0;i<straight.P.length;i+=straight.K*4){
  const k=i+(straight.K-1)*4
  for(let a=0;a<3;a++){
   assert.equal(straight.P[i+a],coiled.P[i+a])
   assert.ok(Number.isFinite(coiled.P[k+a]))
   changed ||= straight.P[k+a]!==coiled.P[k+a]
  }
 }
 assert.ok(changed)
})

test('natural short cuts join the sideburn across the cheek and fade before the nose',()=>{
 const saved=S.stubble
 try{
  S.stubble=(_,opts)=>opts
  for(const style of ['short','stubble']){
   const beard={style,mm:style==='short'?4:2}
   const ctx={rnd:()=>()=>.45,noise:()=>.5,spec:{hair:{col:'#342619'},beard},age:32}
   const [s]=S.beardParts.styles[style](ctx,beard).strands
   const roots=(x,y,z)=>s.region([x,y,z],[0,0,1])
   const jaw=roots(.59,6.44,1.08),cheek=roots(.52,6.60,1.08),edge=roots(.52,6.78,1.08)
   assert.ok(jaw>0&&cheek>.5*jaw)
   assert.ok(roots(.67,6.83,.891)>.5*jaw)
   assert.ok(cheek>edge&&edge>0)
   assert.equal(roots(.52,7.02,1.08),0)
   assert.equal(roots(.19,6.85,1.40),0)
  }
 }finally{S.stubble=saved}
})

test('fair and red hair gets its lit colour in the flat styles, brown and black stay, a beard stays denser',()=>{
 const lab=S.support.lab,up=h=>lab(S.study.lit(h))[0]-lab(h)[0]
 for(const dark of['#17120f','#2a1d16','#483e38','#5b4632'])assert.equal(S.study.lit(dark),dark)
 assert.ok(up('#755e50')<4)
 for(const fair of['#8d7b69','#a58a66'])assert.ok(up(fair)>8&&up(fair)<14,fair)
 assert.ok(up('#dcc59a')<5)
 assert.ok(up('#7a3c20')>3&&up('#7a3c20')<8)
 const beard=S.study.lit('#8d7b69',.15,1)
 assert.ok(lab(beard)[0]-lab('#8d7b69')[0]<3&&lab(beard)[2]>lab('#8d7b69')[2])
 // Laying the lit colour on leaves the sitter at hand as he is.
 const set=S.ink.done({P:new Float32Array(16),K:4,ink:S.ink.book(1),mat:{kind:'hair',id:3,hair:{}}},{col:'#8d7b69'}),col=set.col.slice()
 const spec={hair:{col:'#8d7b69'},medium:{id:'yamatoe'}},b=S.study.sunlit({ctx:{},strands:[set]},spec)
 assert.notDeepEqual(b.strands[0].col,col)
 assert.deepEqual(set.col,col)
 assert.equal(S.study.sunlit({ctx:{},strands:[set]},{...spec,medium:{id:'oil'}}).strands[0],set)
})

test('a beard of a few millimetres keeps its own colour and a shaved jaw does not',()=>{
 const ctx={rnd:()=>()=>.5,noise:()=>.5,spec:{hair:{col:'#7a3c20'}},age:30},at=beard=>S.study.whisk({spec:{beard,hair:ctx.spec.hair},ctx})
 const short=at({style:'short',mm:4.9}),stubble=at({style:'stubble'})
 assert.ok(short[0]>2*short[2]&&short[3]>.8)
 assert.ok(stubble[3]<.5)
 assert.deepEqual(at({style:'none'}),[0,0,0,0])
 assert.deepEqual(at({style:'full'}),[0,0,0,0])
})

test('the flat styles end a short cut at the ear lobe and leave long hair and the camera alone',()=>{
 const set=ps=>({K:2,mat:{id:3},P:Float32Array.from(ps.flatMap(([x,y,z,L])=>[x,y,z,.01,x,y-L,z,.01]))})
 const saved=S.mane.headOf
 try{
  S.mane.headOf=()=>({rest:(x,y,z)=>[x,y,z]})
  const s=set([[.2,6.7,-.2,.1],[.2,6.7,-.2,1.5],[.2,7.4,-.2,.1],[.5,6.8,.8,.1]]),b={ctx:{skullCentre:[0,7.9,.1]},strands:[s]}
  const q=S.study.napes(b,{medium:{id:'ukiyoe'}}).strands[0].P
  assert.deepEqual([...q.slice(0,3)].map(v=>+v.toFixed(2)),[0,7.9,.1])
  assert.deepEqual(q.slice(8),s.P.slice(8))
  assert.ok(Math.abs(s.P[1]-6.7)<1e-5)
  assert.equal(S.study.napes(b,{medium:{id:'camera'}}),b)
 }finally{S.mane.headOf=saved}
})

test('a short beard lies down in front of the ear and keeps the longer chin',()=>{
 const saved=S.stubble
 try{
  S.stubble=(_,opts)=>opts
  const beard={style:'short',mm:6,grey:0}
  const ctx={rnd:()=>()=>.45,noise:()=>.5,spec:{hair:{col:'#342619'},beard},age:32}
  const [cut]=S.beardParts.styles.short(ctx,beard).strands
  for(const sign of [-1,1]){
   const temple=[sign*.66,6.97,.83],cheek=[sign*.59,6.85,1.02]
   const chin=[sign*.12,6.34,1.46]
   for(const p of [temple,cheek]){
    assert.ok(cut.region(p,[0,0,1])>0)
    assert.ok(cut.len(p)>0&&cut.len(p)<cut.len(chin))
    const [x,y,z]=cut.flow(p)
    assert.ok(-y>Math.hypot(x,z))
   }
  }
 }finally{S.stubble=saved}
})
