/* Age the resting anatomy of a planned adult. The engine already moves
   landmarks (born.js). Here we vary the soft tissue left between them.
   See docs/GROWTH.md. */
const {clamp,mix,normal,round,along}=require('./chance.cjs')
const forms=require('../world/shapes.cjs')

function choices(look){
 const ids=new Set(Object.keys(look?.shapes||{}).map(k=>k.split('@')[0]))
 for(const p of look?.presets||[]){
  const [g,n]=String(p.id||p).split('/')
  const preset=forms.groups.find(q=>q.id===g)?.presets?.find(q=>q.id===n)
  for(const k of Object.keys(preset?.values||{}))ids.add(k.split('@')[0])
 }
 return ids
}

const ages=[20,35,50,65,85]
const course=(years,...v)=>along(v.map((y,i)=>[ages[i],y]),years)
exports.adult=(s,r,{age,sex,look})=>{
 const own=choices(look)
 const fixed=(path,id)=>own.has(id)||look?.faceWords?.[path]!=null||[look,look?.set].some(o=>path.split('.').reduce((a,k)=>a?.[k],o)!=null)
 // One shared pace, then small differences between the change in
 // the cheek and in the lids. A full cheek retains more volume.
 const z=()=>clamp(normal(r),-2,2),years=age+3*z()
 const tissue=years+2*z(),lid=years+3*z()
 const loss=course(tissue,0,.19,.68,.86,1),late=course(tissue,0,0,.08,.54,1)
 const relief=loss*(1+.16*z()-.32*clamp(((s.body.weight??.42)-.42)*2))
 const hood=course(lid,0,.35,.72,.84,1)*(1+.18*z())
 const lower=course(lid,0,.21,.70,.84,1)*(1+.20*z())
 const settled=course(tissue,0,0,.20,.78,1)
 // Soft tissue starts to settle before the cheek loses much volume.
 const middle=course(tissue,0,.46,.88,.62,0)
 const shapes=s.body.shapes
 function move(obj,k,id,path,change,lo,hi,base=0){
  if(!fixed(path+'.'+k,id))obj[k]=round(clamp(change(obj[k]??base),lo,hi))
 }
 const shape=(k,id,f,lo=0,hi=1.5)=>move(shapes,k,id,'body.shapes',f,lo,hi)
 shape('chin-jaw-drop','jaw/jowls',v=>Math.min(v,v*loss)+.23*loss,-1,1)
 shape('mouth-laugh-lines-in','cheeks/folds',v=>v*(.50+.33*loss)+.53*loss+.12*middle,0,1)
 shape('age-skull','head/sag',v=>v+relief*(.75-.36*late))
 shape('age-jowl','jaw/jowls',v=>v+loss*(.49-.25*late))
 shape('age-sunken','head/sag',v=>v+.15*loss)
 move(s.cheeks,'hollow_mm','cheeks/depth','cheeks',v=>v+2.55*relief*(1-.59*middle),-4,7)
 // The pad fills in behind the jaw at a higher weight. As the
 // skin loosens it hangs farther below the edge of the chin.
 move(s.jaw,'softness','jaw/softness','jaw',v=>mix(v,1,.32*middle),0,1,.5)
 const fullness=clamp(((s.body.weight??.42)-.43)/.40)
 const pad=fullness*(7+1.5*late)+1.9*late+1.65*middle
 move(s.jaw,'pad_mm','jaw/pad','jaw',v=>v+pad*(1-v/20),0,20)
 move(s.jaw,'under_fold_mm','jaw/under-fold','jaw',
  v=>v*(.37+.63*loss)+(3.7*fullness+1.5*late)*(1-v/7),0,6)
 // The tip and lobe already descend on the average skull. Move a
 // little farther along their own paths, keeping the variation in pace.
 if(settled){
  move(shapes,'ear-lobe-long','ears/lobe-long','body.shapes',v=>v+.21*settled,-.3,1,course(age,0,0,.01,.05,.13))
  move(shapes,'age-droop','head/sag','body.shapes',v=>v+.28*settled,0,1.5,course(age,0,0,.05,.24,.79))
 }
 // born.js already lengthens the upper lip. Reduce the exposed red
 // from its fitted value, with the upper lip catching up later.
 if(!own.has('mouth/height')){
  for(const [name,n,thin,lo] of [['upper',.55,1.05,-3],['lower',.85,.76,-4]]){
   if(!own.has('mouth/'+name))
    move(s.lips,name+'_mm','mouth/'+name+'-edge','lips',v=>v+n*(.25-loss)-thin*settled,lo,4)
  }
 }
 // The outer brow descends both on the skull and in browPlan.
 const b=s.brows,matureWoman=sex==='F'?late:0
 if(b&&!b.painted&&!b.shaved&&late>0){
  move(b,'up_mm',null,'brows',v=>v+late*(.8+.35*Math.max(0,-v))+2.25*matureWoman,-6,8)
  move(b,'outer_mm',null,'brows',v=>v-.95*late,-6,8)
 }
 if(matureWoman){
  // The planner used to supply a taper that born.unyear removes
  // before laying down the older skull. A joint draw has no taper.
  // Apply it to the lower jaw only, retaining the breadth above it.
  shape('jaw-taper','jaw/width',v=>v+.66*late)
  shape('forehead-temple','forehead/temples',v=>v-.28*late,-1,1)
  shape('chin-height','jaw/chin-height',v=>v-.16*late,-1,1)
  const fine=late*(1-.4*clamp(((s.body.weight??.42)-.42)*2))
  move(s.body,'temple_mm','forehead/temple-width','body',v=>v-2.2*fine,-6,7)
  shape('eyebrows-trans-forward','forehead/ridge',v=>v*(1-.72*late),-.8,.45)
  shape('eyebrows-trans-backward','forehead/ridge',v=>v+.28*late,-.45,.8)
  shape('chin-bones','jaw/corner',v=>v-.28*late,-1,1)
  shape('chin-width','jaw/chin-width',v=>v-.22*late,-1,1)
  for(const side of ['l','r'])
   shape(side+'-jaw-width','jaw/width',v=>v-.34*late,-.8,.9)
  if(b&&!b.painted&&!b.shaved){
   move(b,'density',null,'brows',v=>v*(1-.08*late),.2,1.6)
  }
 }
 // Keep both draws in the same order at every age. The colour
 // of the skin below should keep its pace as the brows go grey.
 const silver=settled*clamp(.24+.14*z()),sparse=settled*clamp(.17+.08*z())
 if(settled&&b&&!b.painted&&!b.shaved){
  move(b,'density',null,'brows',v=>v*(1-sparse),.2,1.6,1)
  move(b,'grey',null,'brows',v=>mix(v,1,silver),0,1)
 }
 // The same islands of colour start showing more clearly before
 // the fine lines deepen. Leave room in an already ruddy face.
 if(s.skin&&age>25){
  const onset=clamp((age-25)/10)
  const weather=clamp(.32+.20*(s.skin.weather??.2)+.10*z())
  const pigment=onset*course(years,0,.39,.72,.9,1)*weather
  move(s.skin,'mottle',null,'skin',v=>mix(v,1,pigment),-1,1)
  move(s.skin,'wrinkles','lines/all','skin',v=>v*(1-.31*middle*onset),0,2,1)
 }
 for(const side of ['l','r']){
  const eye=s.eyes[side]
  const adjust=(k,id,f,lo=0,hi=1,base=0)=>{
   if(!fixed('eyes.'+k))move(eye,k,'eyes/'+id,'eyes.'+side,f,lo,hi,s.eyes[k]??base)
  }
  adjust('bag','bags',v=>mix(v*.72,.87-.16*matureWoman,clamp(.84*lower)))
  adjust('sag','sag',v=>mix(v,.84,clamp(.78*hood)))
  adjust('fold','fold-full',v=>mix(v,.68,clamp(.76*hood)))
  adjust('hood_mm','hood',v=>v+(2.1+1.55*settled)*hood,0,5)
  if(settled)adjust('overhang_mm','overhang',v=>v+.84*settled*hood,0,3.5,2.05)
  adjust('dip_mm','dip',v=>v+(sex==='M'?.8:.45)*late,-2,3)
  adjust('pad_mm','pad',v=>.73*v+(2.7-1.10*matureWoman)*lower,-2,5)
  adjust('pad_down_mm','pad-down',v=>v+3.1*relief,-4,12)
 }
}
