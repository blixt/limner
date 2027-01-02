/* Smile movements in millimetres. Paired neutral and smiling photographs
   of 102 adults, Face Research Lab London Set, L. DeBruine and B. Jones,
   figshare 5047666, CC BY 4.0. Group means and lower triangular factors
   of covariance only. The last four rows are half the difference between
   sides, balanced by reflection. See docs/EXPRESSIONS.md. */
const {clamp,mix,normal}=require('./chance.cjs')
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
const MOVES=['width','lift','opening','upper','drop','cheek','lids','brow','tilt','cheekTilt','lidTilt','browTilt']
const GROUPS={
 closed:{mean:[5.133,3.457,0,0,0,1.112,0.674,-0.483,0,0,0,0],
  factors:[
   [3.072],
   [1.702,1.214],
   [0,0,0],
   [0,0,0,0],
   [0,0,0,0,0],
   [0.54,0.588,0,0,0,0.382],
   [0.082,0.064,0,0,0,0.079,0.492],
   [-0.219,0.296,0,0,0,0.331,-0.077,0.685],
   [0,0,0,0,0,0,0,0,0.455],
   [0,0,0,0,0,0,0,0,0.154,0.141],
   [0,0,0,0,0,0,0,0,0.053,-0.005,0.13],
   [0,0,0,0,0,0,0,0,-0.073,0.07,-0.12,0.24]]},
 teeth:{mean:[8.976,4.963,7.754,3.591,2.091,1.931,1.223,-0.708,0,0,0,0],
  factors:[
   [4.394],
   [1.676,1.485],
   [1.266,-0.172,2.868],
   [0.716,0.695,1.064,0.987],
   [0.535,-0.533,0.534,0.022,1.153],
   [0.691,0.379,0.041,0.23,0.005,0.375],
   [0.451,-0.076,-0.091,0.152,0.068,0.312,0.605],
   [-0.07,0.034,-0.008,0.206,-0.069,-0.062,-0.301,0.753],
   [0,0,0,0,0,0,0,0,0.617],
   [0,0,0,0,0,0,0,0,0.149,0.161],
   [0,0,0,0,0,0,0,0,0.057,0,0.143],
   [0,0,0,0,0,0,0,0,-0.072,0.015,-0.046,0.174]]}}

// A corner moves back and up together. A closed smile gathers at the
// corners early, with less sideways stretch than a smile showing teeth.
function pose({width=0,lift=0,opening=0,upper=0,drop=0,cheek,lids,brow=0,tilt=0,cheekTilt=0,lidTilt=0,browTilt=0}){
 const w=clamp(width,0,20),h=clamp(lift,0,10),g=clamp(opening,0,15)
 const joy=clamp(.065*h+.021*w+.035*g)
 // How far the corner is pulled up and back, and what of it the pull itself
 // gives on the head; the rest of the way out is the stretch across the teeth.
 const pull=g ? .36+.32*joy : .30+.40*joy
 const smile=pull*(g?.80:.60)
 const wide=g?clamp((w-8*pull)/20,0,.42):clamp((w-4*pull)/6,0,.90)
 const jaw=clamp(.026*drop+.002*g,0,Math.min(.093,.013*g))
 const up=g?clamp((.35*upper+.345*g-2*pull)/6):0
 const down=g?clamp((1.04*g+.48-18*jaw-6*up)/9.3,0,.74):0
 const corner=clamp((h-7.6*pull-2.1*up+.9*down+4*jaw)/5,-.05,.20)
 const face={smile,wide,corners:.39,squint:.07+(g?.10:.025)*joy}
 if(g){
  // Chosen beside smiling photographs. Once the teeth show, both lips have
  // left them all the way to the corners: a mouth parted in the middle only,
  // or with its corners hooked up past the opening, is no smile anybody has.
  // The corners go out more than up, and the lower lip hangs the lowest.
  const glad=smooth(3,11,g+.45*h)
  face.smile=mix(clamp(smile,.30,.50),.34+.13*glad,.5)
  face.wide=clamp(wide,.08,.50)
  face.open=clamp(jaw,.012,.05)
  face['lip-up']=clamp(.5*up+.26+.30*glad,.34,.88)
  face['lip-down']=clamp(.5*down+.30+.32*glad,.48,.92)
 }
 for(const s of ['l','r']){
  const side=s==='l'?1:-1
  const raised=cheek==null ? .12+joy*2 : cheek+side*cheekTilt
  const rise=lids==null ? .08+joy : lids+side*lidTilt
  face['corner@'+s]=clamp(g?.02+.25*corner+side*tilt/8:.10+.58*corner+side*tilt/6,-.07,g?.12:.26)
  face['cheeks@'+s]=raised<=0?0:clamp(.16+.48*joy+.085*raised+(g?.16:0),0,.90)
  face['lower-lid@'+s]=rise<=0?0:clamp(.15+.18*joy+.070*rise,0,.43)
  const b=brow+side*browTilt
  if(b<-.05)face['frown@'+s]=clamp(-b/10,0,.18)
  if(b>.05)face['raise-outer@'+s]=clamp(b/8,0,.18)
 }
 return face
}
// Relax the incidental expressions of the inherited head before posing
// it. Preserve its proportions and a little natural left/right difference.
function relax(s){
 const shapes={...s.body.shapes}
 delete shapes['x-mouth-depression']
 delete shapes['x-mouth-compression']
 delete shapes['x-mouth-corner-puller']
 for(const k of Object.keys(shapes)){
  if(/^x-eyebrows-.*-(down|inner-up)$/.test(k))delete shapes[k]
  else if(/^x-eyebrows-/.test(k))shapes[k]=+(shapes[k]*.12).toFixed(4)
  if(/^[lr]-(mouth-lift|cheek-smile)$/.test(k))shapes[k]=+(shapes[k]*.27).toFixed(4)
 }
 return {...s,body:{...s.body,shapes}}
}
// One corner often moves first. Carry some of that lift through
// the same cheek and lid, keeping the other side engaged.
function engage(face,tilt,energy,share=1){
 for(const s of ['l','r']){
  const read=k=>face[k+'@'+s]??face[k]
  const raise=(k,goal,max)=>read(k)+share*(clamp(goal,0,max)-read(k))
  const corner=clamp(read('corner')+(s==='l'?tilt:-tilt),-.30,.80)
  const lift=energy*clamp(2.4*face.smile+.60*corner)
  face['corner@'+s]=corner
  face['cheeks@'+s]=raise('cheeks',.65*read('cheeks')+.66*lift,.90)
  face['lower-lid@'+s]=raise('lower-lid',.64*read('lower-lid')+.35*lift,.47)
 }
 delete face.corner
 delete face.cheeks
 delete face['lower-lid']
 return face
}
function calm(chance,formal){
 // Most faces are wholly at rest, with open eyes. Only a few carry the
 // first hint of a smile: on everybody it looks put on.
 const warmth=formal?chance():chance()**2.6
 const lift=formal ? .03+.055*warmth : .012+.20*warmth
 const f={smile:lift,corners:formal ? .18 : .33,corner:formal ? .025 : .02+.092*warmth,
  cheeks:.02+.16*warmth,'lower-lid':.02+.16*warmth,squint:.046*warmth}
 return formal?f:engage(f,(chance()-.5)*(.21+.35*warmth),.58+.52*chance())
}
function roll(chance,{teeth=false,much=1}={}){
 const {mean,factors}=GROUPS[teeth?'teeth':'closed']
 const z=MOVES.map(()=>clamp(normal(chance),-2.3,2.3))
 const q={}
 MOVES.forEach((name,i)=>{
  q[name]=much*(mean[i]+factors[i].reduce((sum,v,j)=>sum+z[j]*v,0))
 })
 if(teeth)q.opening=Math.max(2.6*much,q.opening)
 // Even a small smile engages both sides. A lower resting brow
 // in the source portraits need not mean a frown.
 q.cheek=Math.max(.12+Math.abs(q.cheekTilt),q.cheek)
 q.lids=Math.max(.08+Math.abs(q.lidTilt),q.lids)
 q.brow=Math.max(0,.10*q.brow)
 q.browTilt=clamp(.20*q.browTilt,-q.brow,q.brow)
 return q
}
// A photographer usually catches an easy smile. Keep the broad
// laugh at the end of the range. Let the cheeks and eyes join in
// even when the lips barely part.
function sitting(chance,strength,teeth,growth=1,part=false){
 const ease=strength()**3
 const effort=teeth?.44+.56*ease:.56+.44*Math.sqrt(ease)
 const much=growth*effort
 const movement=roll(chance,{teeth,much})
 // The smile has to travel out to the sides before the lips
 // part. A narrow pull stays closed even in a camera sitting.
 if(teeth&&movement.width<8.5*much*(1-ease**4)){
  teeth=false
  movement.opening=movement.upper=movement.drop=0
 }
 if(!teeth)movement.width*=.62+.38*ease
 else{
  // The corners draw back before the centre opens. Let
  // the lower lip drop further than the upper one rises.
  const reach=(.75+.25*ease)/effort
  for(const key of ['width','opening','lift','drop','upper'])movement[key]*=reach
  const carry=growth*(1-ease*ease)
  movement.opening=Math.max(6.7*carry,movement.opening)
  movement.upper*=.66+.34*ease
  movement.drop*=.59+.41*ease
  movement.lift=Math.max(4.5*carry,movement.lift)
 }
 const f=pose(movement)
 if(!teeth){
  // Let the corner rise even when there is very little stretch.
  const tuck=1-much
  for(const side of ['l','r']){
   f['corner@'+side]+=.07*tuck
   f['cheeks@'+side]+=.18*tuck
   f['lower-lid@'+side]+=.083*tuck
  }
  f.wide*=.70+.30*ease
 }else{
  f.smile*=.95+.05*ease
  f.wide=Math.max(.12*growth*(1-ease),f.wide)
  for(const s of ['l','r'])f['corner@'+s]+=.05*(1-ease)
 }
 if(part&&!teeth){
  // A breath between the lips. The middle parts first and the
  // corners stay together, without drawing back on either side.
  const air=chance()
  f.open=growth*(.012+.012*air)
  f['lip-up']=growth*(.009+.016*air)
  f['lip-down']=growth*(.14+.065*air)
  f.wide=0
  f.smile=growth*(.19+.055*air)
  f['corner@l']=f['corner@r']=.05
  return engage(f,0,.68)
 }
 const tilt=(chance()-.5)*(teeth?.21:.67)*(1-ease)*growth
 return engage(f,tilt,.68+.56*chance(),1-ease*ease)
}
exports.sitting=sitting
exports.relax=relax
exports.calm=calm
exports.pose=pose
exports.roll=roll
exports.one=(chance,opts)=>pose(roll(chance,opts))
