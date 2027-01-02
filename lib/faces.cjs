/* One vector of resting measurements per head. The conditional mean
   depends on build and age. Every part, including both sides of each
   curve, then moves along the same 28 directions. */
const {clamp,round,normal,mix}=require('./chance.cjs')
const T=require('../world/faces.json'),forms=require('../world/shapes.cjs')
const paths=new Map(forms.groups.flatMap(g=>g.controls.filter(c=>c.path).map(c=>[c.path,c])))
const at=(s,p)=>p.reduce((o,k)=>o?.[k],s)
// Observe a few measurements in standard deviations from this sitter's
// expected face. Update the same draw along the shared directions. Keep
// variance outside the retained modes local, so a nearly independent
// measurement cannot pull the whole head out of shape.
function condition(t,weights,v,asked){
 const n=weights.length,dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
 const P=weights.map((_,i)=>weights.map((_,j)=>+(i===j))),fixed=new Map()
 for(const key of Object.keys(asked).sort()){
  const i=T.paths.indexOf(key),z=asked[key]
  if(i<0||!Number.isFinite(z))throw Error('Invalid face measurement '+key)
  const sd=t.sd[i]
  if(!sd)continue
  const a=t.modes.map(row=>row[i]/sd),gain=P.map(row=>dot(row,a))
  const variance=dot(a,gain)+Math.max(.05,1-dot(a,a))
  const delta=(z-dot(a,weights))/variance
  for(let j=0;j<n;j++){
   weights[j]+=gain[j]*delta
   for(let k=0;k<n;k++)P[j][k]-=gain[j]*gain[k]/variance
  }
  fixed.set(i,v[i]+z*sd)
 }
 return fixed
}
function draw(body,r,age,sex,westAsian,asked){
 const t=T[sex],x=[body.weight,body.muscle,age]
 // The body already gives a heavy sitter fullness. Avoid extrapolating
 // the much smaller effect on head proportions beyond the fitted builds.
 const given=x.map((v,i)=>{
  const z=((v??t.given[i])-t.given[i])/T.scale[i]
  return i===0?Math.tanh(z):clamp(z,-1.6,1.6)
 })
 const [a,b,c]=body.bones||[0,0,1],sum=a+b+c||1
 const group=[a/sum,b/sum,c/sum*westAsian,c/sum*(1-westAsian)]
 const weights=[...given,...group.map((x,i)=>x-t.mix[i])]
 const modes=t.modes.map(()=>clamp(normal(r),-2.4,2.4)*.75)
 const v=t.mean.slice()
 const add=(row,w)=>{for(let i=0;i<v.length;i++)v[i]+=w*row[i]}
 ;[...t.slope,...T.offsets].forEach((row,j)=>add(row,weights[j]))
 const fixed=asked&&condition(t,modes,v,asked)
 t.modes.forEach((row,j)=>add(row,modes[j]))
 if(fixed)for(const [i,x] of fixed)v[i]=x
 return v.map((x,i)=>round(clamp(x,t.mean[i]-2.65*t.sd[i],t.mean[i]+2.65*t.sd[i])))
}
// Scalar sliders supply their own limits. The remaining records are
// distances, station arrays or multipliers (see docs/SETTINGS.md).
const bounds={
 born:[-3,3],fine:[-2.5,2.5],ear:[-2,2],
 width_scale:[.45,1.8],density_scale:[.15,2],curve_mm:[-4,4],
 arch:[-1,1],gap:[-1,1],peak:[.35,.85],density:[.2,1.6],thick:[.5,1.8],
 tall_mm:[2,12],up_mm:[-6,8],full:[0,1],fill:[0,1],wild:[0,1],
 inner_mm:[-4,6],outer_mm:[-6,8],out_mm:[-10,8],uneven_mm:[-6,6],upright_mm:[0,24],
 fold_mm:[1.5,9],lower_clearance_mm:[0,2],fold_curve_mm:[-2,2],
 upper_curve_mm:[-2,2],lower_curve_mm:[-2,2],
 'lips.upper_curve_mm':[-3,3],'lips.lower_curve_mm':[-3,3],seam_curve_mm:[-3,3],lower_roll_mm:[-2,2],
 l_mm:[-8,8],r_mm:[-8,8],cheek_mm:[-8,8],jaw_l_mm:[-6,6],jaw_r_mm:[-6,6],
 skew_mm:[-6,6],cords_mm:[-3,3],pipe_mm:[-3,3],sides_mm:[-1.5,1.5],
 collar_relief:[-.5,1],fold_depth:[0,1.5],fold_slope:[-.12,.12],rim:[0,2]
}
// Compile the column map once, keeping the indices of a curve in
// numeric order even when its columns were stored alphabetically.
const fields=new Map()
T.paths.forEach((path,i)=>{
 const base=path.replace(/\.\d+$/,''),whole=base.replace(/\.[lr]\./,'.')
 if(!fields.has(base)){
  const p=base.split('.'),c=paths.get(whole),key=p.at(-1)
  const limit=c?[c.lo,c.hi]:bounds[whole]??bounds[key]
  fields.set(base,{p,common:whole.split('.'),key,limit,indices:[]})
 }
 const f=fields.get(base)
 if(path===base)f.index=i
 else f.indices[Number(path.split('.').at(-1))]=i
})
// Pairs share their midline. Avoid adding the full spread of a
// shifted eye, an uneven lid curve and a tilted brow on the same side.
const pairs=[]
for(const [i,path] of T.paths.entries()){
 const mirror=path.replace('.l.','.r.').replace('.l-eye-','.r-eye-')
 if(mirror===path||!/^(eyes|brows|nose|body\.shapes\.l-eye)/.test(path))continue
 const j=T.paths.indexOf(mirror)
 if(j>=0)pairs.push([i,j])
}
function balance(v,adult){
 for(const [i,j] of pairs){
  const mid=(v[i]+v[j])*.5,d=(v[i]-v[j])*.5
  const w=(adult ? .88 : .54)*d
  v[i]=round(mid+w)
  v[j]=round(mid-w)
 }
}

// The broad modes know the shape of the whole head much better than
// the differences between its sides. Let the lower midline drift as a
// unit. A higher socket often carries its cheek and ear with it, but
// the arch of that brow and the resting lid still have their own draw.
function differences(r){
 const signed=()=>Math.tanh(.72*normal(r))
 const lean=signed(),level=signed(),corner=.55*level+.62*signed()
 const cheek=.16*signed()+.085*lean,ear=1.55*level+1.36*signed()
 const bend=.15*lean+.095*signed(),rim=.32*corner+.32*signed()
 const brow=2.3*signed(),aperture=.42*signed(),span=.36*signed()
 const shifts={
  'asym-jaw-3':.32*lean,'asym-jaw-1':.30*lean,
  'asym-mouth-2':.43*lean,'asym-mouth-1':-.67*corner,
  'asym-cheek-2':.36*level,'l-cheek-volume':cheek,'r-cheek-volume':-cheek,
  'asym-eye-2':-.39*level,'asym-brown-1':-.24*level,
  'nose-lean':bend,'nose-crook':.24*signed(),
  'asym-nose-1':.14*lean+.14*signed(),'asym-nose-2':.18*corner
 }
 return {
  ...Object.fromEntries(Object.entries(shifts).map(([k,x])=>['body.shapes.'+k,x])),
  'ears.l.lift_mm':ear,'ears.r.lift_mm':-ear,
  'nose.l.up_mm':rim,'nose.r.up_mm':-rim,
  'nose.l.aperture_mm':aperture,'nose.r.aperture_mm':-aperture,
  'nose.l.span_mm':span,'nose.r.span_mm':-span,
  'brows.uneven_mm':brow
 }
}

// Growth already scales the scan components on the mesh. Keep those
// components distinct even in small children. Introduce the adult
// surface detail later than the head itself.
function childShare(base,grown){
 if(base==='body.born')return .61+.39*grown
 if(base.startsWith('body.shapes.')){
  if(/neck-|jaw-drop|laugh-lines|eye-bag|face-droop/.test(base))return grown*grown
  return .34+.66*grown
 }
 if(/^(body\.(ear|fine)|neck\.|ears\.|jaw\.|outline\.|cheeks\.|eyes\..*(pad|bag|dip|roll|sag|lid_lines)|lips\.profile)/.test(base))return 0
 if(base==='eyes.l.fold_mm'||base==='eyes.r.fold_mm')return .83+.17*grown
 if(base==='brows.tall_mm')return .80+.20*grown
 if(/^(brows|eyes)\./.test(base)&&!base.endsWith('_mm'))return 1
 if(base==='nose.round'||base==='nose.tipRound'||base==='lips.straight')return 1
 return .17+.83*grown
}
// The lip profile continues around the chin. Most of the fitted
// jaws already sit back, so avoid adding a second recession there.
// Six millimetres per station, from below the nose to the throat.
const support=[2.2,1.3,-.6,-1.7,-1.7,-.7,.45,1.4,2.2,2.8,2.7,2,1,0,0,0,0]
// Six heights on the turn of the cheek, from just below the eye
// down to the chin. Keep a little flesh over the jaw muscle.
const side=[-.25,-.85,.1,.65,.3,0]
// From the cheekbone to the jaw, broaden a round cheek, carry a
// square one further back, or turn in earlier on a heart-shaped face.
// Both sides keep their measured differences.
function contour(v,t,relief){
 const trait=name=>{
  const i=fields.get('body.shapes.head-'+name).index
  return clamp((v[i]-t.mean[i])/Math.max(.035,t.sd[i])-.2)
 }
 const round=trait('round'),square=trait('square')
 const narrow=trait('oval')+.85*trait('invertedtriangular')
 const high=2.7*round-1.6*narrow,low=2*square-3*narrow
 // The zygomatic arch stands out below the eye. Between there
 // and the masseter the side turns in, then out to the jaw angle.
 const arch=[.8,3.25,2.1,1.10,.23,.17,1.25,-.6,-1.1]
 return [0,.25*high,.65*high,high,high,.7*high+.45*low,low,.75*low,.25*low].map((x,i)=>x+relief*arch[i])
}
function resting(path,x,i,mouth){
 switch(path){
  // Let the tips tuck in behind the crest. Short ears gain
  // most of their length below the hinge of the glasses.
  case 'ears.l.stand_deg':
  case 'ears.r.stand_deg':return x-4.5*clamp((x+10)/9)
  case 'ears.l.height_mm':
  case 'ears.r.height_mm':return x+2.7*clamp((5-x)/6)
  case 'ears.l.lift_mm':
  case 'ears.r.lift_mm':return x-1.6*clamp((x+4)/6)
  case 'ears.l.lobe_mm':
  case 'ears.r.lobe_mm':return x-1.5
  // Let the temple hollow a little before the forehead turns back.
  case 'body.temple_mm':return x-1.6*clamp((x+5)/4)
  case 'body.forehead_mm':return x-2.8*clamp((x+5)/4)
  case 'body.shapes.forehead-round':return x+.12
  case 'body.shapes.forehead-temple':return x-.19
  case 'body.shapes.chin-prominent':return x+.10+.26*clamp(-x*2)
  case 'body.shapes.chin-prognathism':return x+.11
  // The mouth spreads as the head is posed. Start with a shorter
  // span. Let the upper bow and the two edges vary independently.
  case 'body.shapes.mouth-scale-horiz':return clamp(x-.31-.26*clamp(x),-.9,1)
  case 'body.shapes.mouth-angles':return clamp(.65*x-.08,-.8,.8)
  case 'body.shapes.mouth-scale-vert':return x-.31*mouth.tall
  case 'body.shapes.mouth-upperlip-height':return x-.21*mouth.tall-.28*mouth.highUpper
  case 'lips.upper_mm':return x+1.05+.54*mouth.full-1.10*mouth.tall-1.42*mouth.highUpper
  case 'lips.roll_mm':return x-.66*mouth.highUpper
  case 'lips.lower_mm':{
   // Fullness from the base head and the drawn lip can stack.
   // Keep the thin end of the range and ease the fullest edges.
   const h=mouth.lower
   // The word already constrains the lip in the joint draw. Damping
   // it a second time by the correlated mouth height can reverse it.
   if(mouth.askedLower)return h-.65*Math.max(0,h-.32)
   return h-.65*Math.max(0,h-.32)-.32*Math.max(0,h+1.6)*mouth.high
  }
  case 'lips.bow_mm':return x+.42+.37*mouth.crest-.18*mouth.full
  case 'lips.seam_mm':return .58*x+.38
  case 'lips.straight':return .77*x
  case 'lips.pocket_mm':return x+.41
  case 'lips.bead_mm':return x+.09*mouth.crest
  case 'lips.profile_mm':return x+support[i]
  case 'body.shapes.nose-greek':return x-.36
  case 'body.shapes.nose-scale-depth':return x-.32*clamp(x+.90)
  case 'body.shapes.mouth-philtrum-volume':return x-.22
  case 'jaw.run_mm':return x+2.6
  case 'jaw.throat_mm':return x+2.2
  case 'outline.cheek_mm':return x+side[i]
  case 'cheeks.hollow_mm':return x+.63-.36*clamp(x)
  case 'body.shapes.l-cheek-bones':
  case 'body.shapes.r-cheek-bones':return x+.04
  case 'jaw.edge_mm':return x+.18
  // The head is already carried forward over the shoulders on
  // the base figure. Let the nape support the back of the skull.
  case 'body.shapes.neck-forward':return clamp(.80*x-.25,-.6,.9)
  case 'body.shapes.neck-back-scale-depth':return clamp(x+.28,-1,1)
  case 'neck.nape_mm':return x+5.5*clamp(1-x/16)
  case 'neck.setback_mm':return x-2.8*clamp(x/7)-4
  case 'jaw.softness':return x*.72
  // A high column and two dropped wings can level the entire
  // underside. Keep a little arch even on a narrow opening.
  case 'body.shapes.nose-point':return x-.14*clamp((x+.45)*2)
  case 'nose.sill_mm':return x+.51*clamp(1.30-x)+.8
  case 'nose.columella_mm':return .55*x+.95+.16*clamp(.9-.6*x)
  case 'nose.l.wing_mm':
  case 'nose.r.wing_mm':
  case 'nose.wing_mm':return x-.41*Math.max(0,x)+1.25
  case 'nose.l.aperture_mm':
  case 'nose.r.aperture_mm':
  case 'nose.aperture_mm':return x+.53*Math.max(0,-x-.65)-.30
  case 'body.shapes.nose-scale-horiz':return x-.15*clamp((x+.38)*1.8)
  case 'body.shapes.nose-nostrils-width':return x-.32*Math.max(0,x)
  case 'body.shapes.nose-width3':return x-.56*Math.max(0,x)
  case 'body.shapes.nose-point-width':return x-.44*Math.max(0,x)
  case 'nose.tipRound':return x+.22*(1-x)
 }
 return x
}
function profile(a){
 // One factor preserves the continuous turn from the lower lip to
 // the chin even when several directions reinforce the same bend.
 let scale=1
 for(let i=0;i<a.length;i++){
  scale=Math.max(scale,Math.abs(a[i])/4)
  if(i)scale=Math.max(scale,Math.abs(a[i]-a[i-1])/2.7)
 }
 return a.map(x=>round(x/scale))
}
function folds(a){
 let last=0
 return a.map(x=>x>=7&&last<=65?(last=clamp(Math.round(x*2)/2,last+10,75)):0)
}
const head=/^(?:[lr]-)?(?:head-|skull-|forehead-|eyebrows-|eye-|eyes-|ear-|cheek-|chin-|jaw-|nose-|mouth-|asym-|face-|neck-|flesh-)/
const keep=/^x-|^head-age|smile|raise|rise|retraction|lift|depress|compress|squint|frown|mouth-open/
function restore(s,look){
 for(const p of look?.presets||[])s=forms.preset(s,p)
 return look?.shapes?forms.apply(s,look.shapes):s
}
// Bring the upper lid down a little at rest. Both sides share the
// movement, leaving their own contours, lower margins and gaze intact.
function settleLids(eyes,age,r){
 const mean=(k,d)=>((eyes.l?.[k]??eyes[k]??d)+(eyes.r?.[k]??eyes[k]??d))*.5
 const tall=mean('tall',0),heavy=mean('lid',.5)
 const open=clamp(.65+.48*tall-.93*(heavy-.33))
 const ease=r()*(1-.38*clamp((age-37)/26))
 if(ease>.86)return
 eyes.shut=round(.26*(.048+.106*open)*(.68+.46*r())*clamp((.86-ease)*8))
}
exports.head=(s,R,{age,sex,look,regional,westAsian=0})=>{
 const young=age<18,grown=clamp((age-3)/15)
 const fixedLid=e=>e&&[e,e.l,e.r].some(x=>x&&['shut','lid','tall','upper_curve_mm'].some(k=>x[k]!=null))
 const rest=!young&&!fixedLid(look?.eyes)&&!fixedLid(look?.set?.eyes)&&
  ![s.eyes,s.eyes?.l,s.eyes?.r].some(x=>x?.shut!=null)&&
  !Object.keys(look?.shapes||{}).some(k=>/^(eyes\/(open|lid)|expression\/close)(@|$)/.test(k))&&
  !Object.keys(look?.faceWords||{}).some(k=>/^eyes\.(?:[lr]\.)?(?:lid|tall|upper_curve_mm)/.test(k))
 const v=draw(s.body,R('the whole face'),Math.max(18,age),sex,westAsian,look?.faceWords)
 balance(v,!young)
 const delta=young?null:differences(R('facial asymmetry'))
 // persons.build has already applied the named wearer's under-chin
 // setting. It is an absolute control, separate from ordinary weight.
 const hollow=look?.set?.cheeks?.hollow_mm??look?.cheeks?.hollow_mm??s.cheeks?.hollow_mm
 const throat=s.body.shapes?.['neck-double']
 const shapes=s.body.shapes={...s.body.shapes}
 // Fitted shapes are absolute. Keep the pose, expression and body.
 delete s.body.typical
 for(const k in shapes)if(head.test(k)&&!keep.test(k))delete shapes[k]
 // The fitted oval runs wide below the cheekbone.
 // Shift the mean inwards on both sides, keeping individual breadth
 // and asymmetry. Fuller faces need less of this correction.
 const weight=s.body.weight??.45
 const plump=clamp((weight-.40)/.44)
 const lean=clamp((.69-weight)/.42)
 // A light build already narrows the neck and brings the tendons
 // to the surface. Ease off the extra taper on the lightest builds.
 const spare=.58*clamp((.36-weight)/.19)
 const taper=sex==='F' ? .69+.26*lean+.32*clamp((52-age)/22) : .56+.59*lean
 // Give a lean head more relief. Jaw and cheek follow the same
 // underlying draw, with the natural differences between sides.
 const prominence=side=>{
  const i=fields.get('body.shapes.'+side+'-cheek-bones').index
  return (v[i]-T[sex].mean[i])/Math.max(.05,T[sex].sd[i])
 }
 const arch=(prominence('l')+prominence('r'))/2
 const relief=young?0:clamp(.85+.33*arch,.20,1.35)*(sex==='M'?1.29:.66)*(.38+.62*clamp((.76-weight)/.25))
 // Keep room for the arch above the jaw even on a broad face.
 const fullness=young?0:clamp((weight-.53)/.22)
 const edge=young?null:contour(v,T[sex],relief)
 const lower=sex==='F' ? .29+.54*fullness : 0
 if(edge)for(let i=0;i<edge.length;i++)edge[i]+=lower*[.5,1.9,1.4,-.3,-1.7,-2.5,-3.3,-2.3,-.6][i]
 // Both sides follow the same turn. Let an already tapering jaw
 // keep its outline, especially on a lean face.
 const turnAt=side=>v[fields.get('outline.jaw_'+side+'_mm').indices[1]]
 const turn=young?0:clamp(1+.25*(turnAt('l')+turnAt('r')))
 // The angle behind the jaw and the front of the chin need not
 // be equally broad. Keep the naturally square tail of the draw.
 const square=fields.get('body.shapes.head-square').index
 const block=(v[square]-T[sex].mean[square])/Math.max(.035,T[sex].sd[square])
 const inward=young?0:sex==='M'?clamp(1.23-.30*block,.30,1.18):.23
 if(edge)for(let i=0;i<edge.length;i++)edge[i]+=inward*[0,.65,.38,0,-.55,-1.7,-2.5,-2.4,-1.8][i]
 const lip=R('resting lips')
 const mouth={full:clamp(normal(lip),-1.6,1.8),crest:clamp(normal(lip),-1.5,1.5)}
 // Avoid adding the tallest pair of margins to a naturally high mouth.
 const height=v[fields.get('body.shapes.mouth-scale-vert').index]
 mouth.askedLower=look?.faceWords?.['lips.lower_mm']!=null
 mouth.lower=v[fields.get('lips.lower_mm').index]+.83+.67*mouth.full
 mouth.high=clamp(2.6*height+.35*Math.max(0,mouth.full)+.2)
 mouth.tall=mouth.high*clamp((mouth.lower+.2)/1.8)
 // The upper roll projects under the bow. Ease the extra red when
 // a tall upper lip, a full roll and the local draw come together.
 const landmarkShare=.62
 const upper=v[fields.get('body.shapes.mouth-upperlip-height').index]+landmarkShare*(regional?.['mouth/upper']??0)
 const roll=v[fields.get('lips.roll_mm').index]
 mouth.highUpper=clamp(2.8*(upper-.19))*clamp(.34+roll)
 const natural=!s.brows?.shaved&&!s.brows?.painted
 for(const [base,{p,common,key,limit,index,indices}] of fields){
  if(p[0]==='brows'&&!natural)continue
  if(age>54&&/^(body\.ear|neck\.(cords_mm|folds_mm|sides_mm|collar_relief))$/.test(base))continue
  const own=at(look?.set,p)??at(look,p)??at(look?.set,common)??at(look,common)
  // The planner has already chosen the general lid type for the
  // region. A supplied side or measured curve takes precedence.
  if(own==null&&look?.faceWords?.[base]==null&&p[1]!=='shapes'&&at(s,p)!=null&&!/^(brows|eyes)\.[^.]+$/.test(base))continue
  const factor=young?childShare(base,grown):1
  if(!factor&&own==null)continue
  let o=s
  for(const k of p.slice(0,-1))o=o[k]??={}
  if(own!=null){o[key]=structuredClone(own);continue}
  const read=(i,station)=>{
   let x=young?round(v[i]*factor):round(resting(base,v[i],station,mouth))
   if(young){
    if(base==='eyes.size')x=round(mix(x,1,.78*(1-grown)))
    if(base==='eyes.l.tall'||base==='eyes.r.tall')x=round(x*(.58+.42*grown**4))
    if(base==='brows.thick')x=round(x*(.86+.14*grown))
   }
   // The fitted photographs are of younger people than the draw, with lids a
   // hair higher. More than that and a resting face looks startled.
   else if(base==='eyes.l.tall'||base==='eyes.r.tall')x=round(x+.10*clamp((84-age)/28))
   // Beside photographs a man's neck is nearly as wide as his jaw,
   // and a woman's only a little narrower: a thinner one makes the
   // head look like a balloon on a string.
   if(!young&&base==='neck.column_mm')x=round(.55*x+(s.female?-2.6:1.4)-1.3*lean+3.2*fullness)
   // As the cheek fills, keep the temple and high side plane
   // quiet. Move the extra volume forward beside the mouth.
   if(edge&&(base==='outline.l_mm'||base==='outline.r_mm')){
    x+=edge[station]+plump*[-.5,-.8,-1.8,-1.3,-1.6,-1.7,-2.6,-3.1,-.6][station]
    // When the lower outline already stands out, let it meet
    // the jaw muscle gradually, without a second corner below it.
    x=round(x-[0,0,0,0,0,.15,.52,.33,0][station]*Math.max(0,x+3.4))
    // The side of the face runs down into the jaw in one line: the
    // fullness of a jaw lies on its lower border, not at its corners,
    // which stood out like cheeks blown up.
    x=round(x+[-.9,-3.4,-3.8,-3.9,-3.4,-1,-.8,-1,-1][station])
   }
   if(!young&&base==='outline.cheek_mm')x=round(x+relief*[.35,.76,.35,.42,.50,0][station]+plump*[-.2,-.55,-.25,.84,-.38,0][station])
   if(!young&&base==='cheeks.hollow_mm')x=round(x+.42*relief-.70+.52*lean+.66*clamp((age-44)/30))
   if(!young&&(base==='outline.jaw_l_mm'||base==='outline.jaw_r_mm')&&station===2)x=round(x+2.80-.45*lean+1.85*relief-2.6*lower-1.6*plump-2.6*inward)
   if(!young&&(key==='head-scale-vert'||key==='head-scale-horiz'))x=round(x+.34*(v[i]-T[sex].mean[i])-(key==='head-scale-horiz'?.12:.18))
   // The features were a little small for the face around them.
   if(!young&&key==='eye-trans-in')x=round(x-.16)
   if(!young&&/^(l-eye-scale|r-eye-scale|mouth-scale-horiz)$/.test(key))x=round(x+.16)
   // An outward step at the chin also lowers both sides of the
   // jaw. Keep that fullness nearer the ear and ease the turn in
   // towards the chin. Preserve the differences between sides.
   if(turn&&(base==='outline.jaw_l_mm'||base==='outline.jaw_r_mm')){
    x=round(x-turn*([2.4,2.2,.7][station]*(.75+.25*lean)+.35*Math.max(0,x)))
   }
   if(!young&&(base==='outline.jaw_l_mm'||base==='outline.jaw_r_mm'))x=round(x+(sex==='F'?[2.2,2.3,.2]:[4.2,4.8,1.5])[station])
   // The floor of the mouth descends into a fuller throat. Let
   // tissue behind the chin interrupt the rim before the neck.
   if(!young&&base==='jaw.fill_mm')x=round(x+.35+plump*(5.2-.36*clamp(x,0,6)))
   if(!young&&base==='jaw.throat_mm')x=round(x-1.6*plump)
   if(!young&&base==='jaw.run_mm')x=round(x-1.5*plump)
   if(!young&&base==='jaw.blend')x=round(x+.15*plump)
   if(!young&&base==='jaw.flat_mm')x=round(x*(1-.40*turn)-.95*inward)
   if(!young&&key==='chin-width')x=round(x-turn*(.17+.34*Math.max(0,x))-.15*clamp(1.28+x)-.32*Math.max(0,x)+.2)
   if(fullness&&(key==='l-cheek-volume'||key==='r-cheek-volume'))x=round(x-fullness*.72*Math.max(0,x))
   if(fullness&&key==='mouth-laugh-lines-in')x=round(x+fullness*.76*(1-clamp(x)))
   if(key==='cheek-wide')x=round(x-.25*taper-(young?0:.32*plump*clamp((x+.45)*2)))
   if(key==='l-jaw-width'||key==='r-jaw-width'){
    // The angle of the jaw emerges late.
    if(young)x=(.64+.36*grown**4)*x+.095*(1-grown)
    // A narrow jaw on a light build has already turned inward.
    const retain=young?0:.68*clamp(-x*2)*lean
    x=round(x-(.22*taper+.14*inward)*(1-retain))
   }
   if(/^body\.shapes\.(asym-eye|asym-nose|nose-lean|nose-crook)/.test(base))x=round(.55*x)
   // A low inner end and a steep arch together can read as a
   // frown at rest. Leave individually requested heights alone.
   if(!young&&base==='brows.up_mm')x=round(x+1.7)
   if(!young&&base==='lips.lower_mm')x=round(x+.8)
   if(!young&&sex==='F'&&base==='body.shapes.mouth-scale-horiz')x=round(x-.13)
   if(!young&&sex==='F'&&base==='body.shapes.chin-height')x=round(x-.18)
   if(!young&&base==='brows.inner_mm')x=round(x>.4?.4+.95*Math.tanh((x-.4)/2.2):x)
   if(base==='brows.uneven_mm')x=round(1.35*Math.tanh(x/2.5))
   if(delta?.[base]!=null&&look?.faceWords?.[base]==null){
    // The chin control alone moves the point by nearly a centimetre.
    if(key==='asym-jaw-3')x*=.62
    x+=delta[base]
    x=round(p[1]==='shapes'?clamp(x,-1,1):x)
   }
   return limit?clamp(x,...limit):x
  }
  let x=index==null?indices.map(read):read(index)
  if(base==='lips.profile_mm')x=profile(x)
  if(base==='neck.folds_mm')x=folds(x)
  if(base==='neck.larynx_down_mm'&&x<12)continue
  if(base==='neck.larynx_out_mm'&&s.neck.larynx_down_mm==null)continue
  if(p[0]==='eyes'&&p.length===3&&s.eyes[key]!=null&&['inner','crease','fold','bag','sag'].includes(key)){
   const share=(key==='inner'||key==='crease') ? .55 : .25
   x=round(mix(x,s.eyes[key],share))
  }
  // Side density multiplies the common density, so a sparse brow
  // must not lose the same hairs a second time.
  if(base==='brows.density')x=round(clamp(.32+.76*x,.46,1.55))
  else if(p[0]==='brows'&&key==='density')x=clamp(x,.7,1.5)
  o[key]=x
 }
 if(young){
  // The mesh supplies the soft cheek and the short lower face.
  // Leave the bridge low.
  const child=1-grown
  shapes['head-scale-horiz']=round(shapes['head-scale-horiz']*(.62+.38*grown**4)+.13*child)
  shapes['nose-scale-depth']=round(shapes['nose-scale-depth']*(.68+.32*grown**4))
  shapes['forehead-round']=round(shapes['forehead-round']+.31*child)
  shapes['nose-saddle']=round(shapes['nose-saddle']+.22*child)
 }else{
  // Light from the upper lip reaches the sill. The crease behind
  // the wing can still be deep on a nose with a shallow opening.
  const bank=R('banks of the nose')
  const slant=.38*(2*bank()-1)
  const chosen=(...path)=>at(look?.set,path)??at(look,path)??at(s,path)
  const contact=round(.27+.48*bank()),lining=round(-.54+.53*bank())
  s.skin={...s.skin,wingShade:chosen('skin','wingShade')??contact,
   nostrilShade:chosen('skin','nostrilShade')??lining}
  const both=chosen('nose','socketFill')
  if(both!=null)s.nose.socketFill=both
  for(const [side,d] of [['l',1],['r',-1]]){
   const fill=chosen('nose',side,'socketFill')
   if(fill!=null||both==null)s.nose[side].socketFill=fill??round(d*slant)
  }
  // Keep the chewing muscle over the rear angle even on a face
  // with a narrow chin. Retain the variation in jaw breadth.
  const power=clamp(s.body.muscle??.45)
  const width=((shapes['l-jaw-width']||0)+(shapes['r-jaw-width']||0))*.5
  const broad=clamp(.65*block+.45*fullness,0,1)
  s.jaw.masseter_mm=look?.set?.jaw?.masseter_mm??look?.jaw?.masseter_mm??s.jaw.masseter_mm??
   round((sex==='F'?4.2:5.8)+2*power+2.6*clamp(-width)-1.4*broad)
  s.jaw.border_mm=look?.set?.jaw?.border_mm??look?.jaw?.border_mm??s.jaw.border_mm??
   round(3.5+.45*power+.41*fullness)
  s.body.brow_turn_mm=look?.set?.body?.brow_turn_mm??look?.body?.brow_turn_mm??s.body.brow_turn_mm??
   round(clamp(4.7+6*(shapes['forehead-round']??0),1,7))
  // The build already rounds the neck. Give a short, thick neck
  // a little more room between the jaw and the shoulders.
  const short=clamp(-shapes['neck-scale-vert']*1.6)
  const full=clamp(((s.body.weight??.4)-.42)*4)
  const neck=shapes['neck-scale-horiz']
  const ease=short*full*clamp((neck+.2)*2)
  // Leave room beside the jaw, then spread into the shoulders.
  // Keep the trapezius stronger on muscular builds and preserve
  // the extra breadth of a heavy neck.
  const set=(k,x)=>{shapes[k]=look?.set?.body?.shapes?.[k]??look?.body?.shapes?.[k]??round(x)}
  const narrow=((sex==='F' ? .44 : .30)+.07*lean)*(1-.83*spare)
  set('neck-scale-vert',shapes['neck-scale-vert']+.31*ease+.12*short+(sex==='F' ? -.10 : .12))
  const collar=neck-.27*ease-narrow*clamp(1+.85*neck-.36*full)
  set('neck-scale-horiz',collar-(.26-.10*full)*(1-spare)*clamp((collar+.79)*1.8)+.23*fullness)
  const slope=shapes['shoulder-slope']??0
  // The two shoulders seldom settle at exactly the same height.
  const carriage=R('shoulder carriage')
  // Shoulders hang. Set at the height of the pattern they press
  // every collar up against the jaw.
  set('shoulder-slope',Math.min(1.05,(sex==='F' ? .58 : .88)+(slope<0 ? .36 : .60)*slope))
  if(shapes['asymm-trunk-1']==null)set('asymm-trunk-1',.42*(carriage()-carriage()))
  set('neck-strong',.10+.17*(s.body.muscle??.45))
 }
 const asked=look?.set?.body?.shapes?.['jaw-taper']??look?.body?.shapes?.['jaw-taper']
 if(asked!=null)shapes['jaw-taper']=asked
 else if(turn){
  const width=clamp(.65+(shapes['chin-width']||0))
  shapes['jaw-taper']=round(turn*(.27+.16*width)*(.89-.38*lean)+.11*inward)
 }
 if(throat!=null)shapes['neck-double']=throat
 // A four-way mixture cannot describe regional cheekbones and nose
 // wings. Carry more of the local draw at those landmarks.
 if(regional){
  const local={}
  for(const [k,x] of Object.entries(regional)){
   const landmark=/^(cheeks\/(arch|bones)|nose\/(wings|flare|nostrils|tip-width)|mouth\/(upper|lower))$/.test(k)
   local[k]=x*(.58+.42*grown)*(landmark ? landmarkShare : .2)
  }
  s=forms.add(s,local)
 }
 // The local arch and the fitted breadth can both narrow the
 // same face. Ease their combined effect and the hollow below
 // them together. Keep the extra hollow that comes with age.
 if(!young){
  const sh=s.body.shapes,w=sh['cheek-wide']
  // A full cheek still shows the arch, even on a narrow skull.
  const free=(look?.set?.body?.shapes?.['cheek-wide']??look?.body?.shapes?.['cheek-wide'])==null
  if(fullness&&free)
   sh['cheek-wide']=round(w+fullness*(.35*clamp(-w*1.8)-.25*clamp(w*1.7)))
  const ease=clamp((.55-(s.body.weight??.45))/.32)*clamp((-.30-w)/.60)
  if(ease){
   if(free)
    sh['cheek-wide']=round(w+.21*ease)
   if(hollow==null&&s.cheeks?.hollow_mm!=null)
    s.cheeks.hollow_mm=round(s.cheeks.hollow_mm-1.08*ease)
  }
 }
 if(s.eyes){
  const outer=look?.set?.eyes?.outer_mm??look?.eyes?.outer_mm
  if(outer!=null)s.eyes.outer_mm=outer
  for(const k of ['l','r']){
   const side=look?.set?.eyes?.[k]?.outer_mm??look?.eyes?.[k]?.outer_mm
   if(side!=null)(s.eyes[k]??={}).outer_mm=side
  }
  // The shorter openings can show a little more white on the
  // temple side. Keep the pupils, tear lakes and lid heights.
  const fixed=look?.presets?.some(p=>p.startsWith('eyes/'))||
   Object.keys(look?.shapes||{}).some(k=>/^eyes\/(size|reach)(@|$)/.test(k))||
   Object.keys(look?.faceWords||{}).some(k=>k.endsWith('-eye-scale'))
  if(rest&&!fixed&&s.eyes.outer_mm==null){
   const sh=s.body.shapes,size=((sh['l-eye-scale']||0)+(sh['r-eye-scale']||0))*.5
   const reach=(sex==='F'?1.55:.85)*clamp((.28-size)/.36)
   if(reach>0)s.eyes.outer_mm=round(reach)
  }
 }
 if(rest&&s.eyes){
  settleLids(s.eyes,age,R('resting eyelids'))
  // One upper lid often rests a fraction lower. Its crease has a
  // separate height. Keep the same mean opening across the pair.
  const r=R('uneven lids'),fall=.16*(r()-r()),fold=.50*(r()-r())
  for(const [side,sign] of [['l',1],['r',-1]]){
   const e=s.eyes[side]
   if(e?.lid!=null)e.lid=round(clamp(e.lid+sign*fall))
   if(e?.fold_mm!=null)e.fold_mm=round(Math.min(9,Math.max(1.5,e.fold_mm+sign*fold)))
  }
 }
 return restore(s,look)
}
