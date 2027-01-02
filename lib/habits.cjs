/* What the planner adds so that somebody made by chance has the small things living faces have: brows that are not level, a fold over the lid of so many millimetres, shine on the nose and none on the cheek, darker skin under the eyes, lips that fade into the skin, a shaved man's stubble, a hairline that starts where hairlines start.
   The head, including both sides, comes from faces.cjs. Pigment,
   cosmetics, clothing and hair use the distributions in world/habits.json.
   lifelike(spec, R, {year, sex, age, west, look}) -> spec. What the plan or the request has said already stays. */
const{normal,clamp}=require('./chance.cjs'),T=require('../world/habits.json')
const lineOf=(P,x)=>{let i=1;while(i<P.length-1&&x>P[i][0])i++;const[a,b]=[P[i-1],P[i]],t=clamp((x-a[0])/(b[0]-a[0]),0,1.3);return a.slice(1).map((v,j)=>v+(b[j+1]-v)*t)}
/* Colours. Hair in daylight is far less golden than one remembers it: brown hair is a quiet brown and fair hair a dull straw. [lightness: red-green, yellow-blue] as the plan had them and as they are on people (the same portraits); whoever is redder than others stays so. */
const HAIR={was:[[8,2.4,.9],[15,4.5,6.7],[29,7.6,15.9],[38,10.6,22.7],[46,9.9,26.4],[58,5.3,27.2]],is:[[7,2.1,-.6],[13,2.3,.9],[20,3.4,3.4],[31,4.4,7.6],[47,4.2,11.2],[60,3.6,13.5]]}
exports.hairColour=c=>{const[L,a,b]=toLab(c),l=L<20?L:20+(L-20)*.84,[wa,wb]=lineOf(HAIR.was,L),[ia,ib]=lineOf(HAIR.is,l),red=clamp((a-wa-3)/8);return fromLab([l,ia+(a-wa)*(.45+.45*red),ib+(b-wb)*(.35+.4*red)+red*6])}
// Keep the undertone of each draw. Deep brown skin picks up
// warmth a second time from the light scattered in the skin.
exports.skinColour=c=>{
 const [L,a,b]=toLab(c),fair=clamp((L-52)/16),deep=clamp((56-L)/22)
 // Between the two ends of the palette the same ochre shows
 // more strongly through the skin, especially on the forehead.
 const middle=clamp((L-37)/15)*clamp((76-L)/13)
 return fromLab([L,a*(1-.08*fair-.12*deep),b*(1-.20*fair-.02*deep-.11*middle)])
}
const AT=[-1.881,-.674,0,.674,1.881],through=(Q,z)=>{z=clamp(z,-2.1,2.1);let i=1;while(i<4&&z>AT[i])i++;return Q[i-1]+(Q[i]-Q[i-1])*(z-AT[i-1])/(AT[i]-AT[i-1])},back=(Q,v)=>{let i=1;while(i<4&&v>Q[i])i++;return clamp(AT[i-1]+(v-Q[i-1])*(AT[i]-AT[i-1])/Math.max(Q[i]-Q[i-1],1e-6),-2.2,2.2)}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),hex=c=>'#'+c.map(v=>Math.round(clamp(v)*255).toString(16).padStart(2,'0')).join(''),lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,gam=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055,f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,g=t=>t>.2069?t**3:(t-16/116)/7.787
const toLab=h=>{const[r,G,b]=rgb(h).map(lin),x=f((.4124*r+.3576*G+.1805*b)/.95047),y=f(.2126*r+.7152*G+.0722*b),z=f((.0193*r+.1192*G+.9505*b)/1.08883);return[116*y-16,500*(x-y),200*(y-z)]},fromLab=([L,a,b])=>{const y=(L+16)/116,x=g(y+a/500)*.95047,Y=g(y),z=g(y-b/200)*1.08883;return hex([3.2406*x-1.5372*Y-.4986*z,-.9689*x+1.8758*Y+.0415*z,.0557*x-.204*Y+1.057*z].map(v=>gam(Math.max(0,v))))}
/* one person's draw from a table; the same causes for all tables of one person */
// Skip old shape columns when drawing a joint head. Keep the stream
// positions of later pigment, beard and makeup values for this seed.
const geometry=/^(?:brows\.(?!col\|)|eyes\.(?:[lr]\.|size$|bag$))/
const draw=(t,r,cause,a,s,wide=.85,joint=false)=>{const o={};for(const k in t){
 if(joint&&geometry.test(k)){normal(r);continue}
 const q=t[k];let m=q[5]*a+q[6]*s,v=q[5]**2+q[6]**2;for(let i=0;i<7;i++){m+=q[7+i]*cause[i];v+=q[7+i]**2}o[k]=through(q,(k.includes('|')?.6*wide:wide)*(m+Math.sqrt(Math.max(0,1-v))*normal(r)))/* colours stay nearer to the middle */}return o}
const put=(o,path,v)=>{const p=path.split('.');for(const k of p.slice(0,-1))o=o[k]=o[k]&&typeof o[k]==='object'?{...o[k]}:{};o[p.at(-1)]??=typeof v==='number'?+v.toFixed(3):v}
const SHORT=/^now-(buzz|crew|crop|quiff|side-part|slick|undercut|flow|receding|pixie|coils|afro|shaved)$/,TIED=/^(now-(ponytail|messy-bun|claw-clip)|w-(ponytail|bun))$/,EDGE=/^(line|corner|corner_l|corner_r|high_l|high_r|peak)_mm$/,BURN=/^burn/,HOLD=/^(shine|thick|flyaways|flyaway_mm|nape_wisps_mm|part_fill)$/
const lastMeasured=54,measuredAdult=age=>age>=18&&age<=lastMeasured
const faces=require('./faces.cjs')
// The dressed hair starts below the scalp boundary. At the temples the
// gap on short cuts is about 3 mm, or a quarter of the second mode.
function hairline(o,t,r,age,corner){
 if(!t.course||o.course!==undefined||Object.keys(o).some(k=>EDGE.test(k)&&o[k]!=null))return
 const modes=draw(t.course,r,Array.from({length:7},()=>normal(r)),back(t.age,age),0,1)
 modes[1]+=corner
 o.course=Object.values(modes).map(v=>+clamp(v,-2.2,2.2).toFixed(3))
}
// Loose cuts are rare in the measured wardrobe. Pool their lock
// settings across cuts, keeping the planned length, wave and part.
// Draw relative lift separately so the part does not form two banks.
function fall(o,h,r){
 const pick=(key,values)=>{const v=through(values,clamp(normal(r),AT[0],AT[4]));if(h[key]==null)o[key]=+v.toFixed(2)}
 if(h.style==='now-ponytail'){
  pick('clumping',[.12,.22,.37,.54,.8])
  pick('tail_split',[.37,.62,.80,.82,1])
  return
 }
 if(!/^now-(flow|bob|lob|long|layers|shag|curtain)$/.test(h.style))return
 pick('lock_mm',[6.2,7.5,8.5,10,12.6])
 pick('lock_variety',[.29,.75,.94,.96,1])
 pick('crossing',[.59,.68,.85,.85,.85])
 pick('tip_spread_mm',[18,19.4,22,26,29.5])
 pick('clumping',[.42,.52,.60,.64,.91])
 pick('wave_start_mm',[.3,2.8,8,10,10.5])
 pick('flyaways',[.26,.33,.39,.51,.66])
 pick('flyaway_mm',[14.3,16.4,17.9,19.1,20.4])
 pick('nape_taper',[.03,.19,.51,.51,.94])
 if(h.style!=='now-shag')pick('layers',[.30,.46,.50,.50,.59])
 const side=r()<.5?'l':'r'
 pick('thick',[.25,.34,.7,.82,.92])
 if(h.style!=='now-flow'&&h.roll_mm==null){
  pick('roll_'+side+'_mm',[7.3,9.4,11.1,13,15.6])
  pick('roll_'+(side==='l'?'r':'l')+'_mm',[10.9,16,19,21.8,26.4])
 }
}
// A young scalp has a continuous, rounded front. Keep some of
// the variation in height, without inheriting the recession in a cut.
function youngEdge(o,hair,age,z){
 if(hair.course||hair.roots_l_mm||hair.roots_r_mm)return
 const teen=clamp((age-10)/10)
 const set=(key,v)=>{if(hair[key]==null)o[key]=+v.toFixed(2)}
 set('line_mm',-8+5*teen+clamp(2.4*z[0],-5,5))
 set('peak_mm',clamp(.65+.9*z[1],-1,2))
 for(const [i,side] of ['l','r'].entries()){
  if(hair.corner_mm==null)set('corner_'+side+'_mm',-4+2*teen+clamp(z[2]+z[3+i],-3,2))
  else if(hair['corner_'+side+'_mm']==null)delete o['corner_'+side+'_mm']
  set('high_'+side+'_mm',clamp(z[3+i],-2,2))
 }
 set('fine_mm',clamp(10+2*z[5],7,14))
 set('tufts_mm',clamp(3+z[6],1.5,5))
}
exports.cut=(hair,r,sex,age)=>{/* the edges and the bulk of a cut of today, as people wear it */const st=hair?.style||'',short=SHORT.test(st),tied=TIED.test(st);if(!hair||hair.bald||!/^(now|w)-/.test(st))return hair
 const t=(measuredAdult(age)?T.adult:T)[sex],o={...hair},own=t.cuts[st]?.set||{},all=t.hair,cause=Array.from({length:7},()=>normal(r)),z=draw(Object.fromEntries(Object.entries(all).filter(([k])=>EDGE.test(k)||HOLD.test(k)||(short||tied)&&BURN.test(k))),r,cause,t.age?back(t.age,age):0,0,t.age?1:.8);for(const k in z)o[k]??=+z[k].toFixed(2)
 for(const k in own){const q=own[k];if(hair[k]!==undefined)continue;if(Array.isArray(q)){const bulk=/^(above|beside|behind|roll|forward)/.test(k)?.6:1,v=clamp(normal(r),-1.1,1.1),t=v/1.175*bulk/* the bulk of a head of hair stays near the middle */;o[k]=+(t<0?q[1]+(q[1]-q[0])*t:q[1]+(q[2]-q[1])*t).toFixed(2)}else{let t=r()*Object.values(q).reduce((a,b)=>a+b,0);for(const w in q)if((t-=q[w])<0){o[k]=w;break}}}
 // Hair combed back into a tie lies close to the head.
 if(tied)for(const [k,part] of [['above_mm',.45],['beside_mm',.35],['beside_l_mm',.35],['beside_r_mm',.35]])if(hair[k]==null&&o[k]>0)o[k]=+Math.max(1,part*o[k]).toFixed(2)
 // The long sections sweep away from the face. Keep the roots
 // low across the forehead and bring the corners forward.
 if(t.age&&sex==='F'&&hair.line_mm==null&&o.line_mm!=null){
  o.line_mm=+clamp(o.line_mm*.54-3,-15,45).toFixed(2)
  for(const k of ['corner_l_mm','corner_r_mm'])if(hair[k]==null&&o[k]!=null)o[k]=+clamp(o[k]*.65-4,-15,45).toFixed(2)
 }
 // Short hair stands at every angle, so its gloss is a dull bloom and no
 // band: the highlight of long hair reads there as frost or grey stubble.
 if(t.age&&short&&st!=='now-flow'&&hair.shine==null&&o.shine!=null)o.shine=st==='now-buzz'?clamp(o.shine*.3,0,.24):+clamp(o.shine*.34,0,.26).toFixed(3)
 // The short hairline has its own four measured curves. Explicit edges take priority.
 if(age>=20&&t.age&&sex==='M'&&/^now-(quiff|crop|slick|side-part|crew|buzz|undercut|coils|pixie)$/.test(st)){
  for(const k in o)if(EDGE.test(k)&&hair[k]==null)delete o[k]
  hairline(o,t,r,age,.26)
 }
 // The front length and the lift used to be drawn independently.
 // The shortest measured quiffs rise about 20 mm for 44 mm of hair.
 // A longer forelock can carry the full range of heights.
 if(t.age&&st==='now-quiff'&&hair.above_mm==null&&o.above_mm>0&&o.front_cm>0){
  const limit=4.5*o.front_cm+1.5*Math.max(0,o.front_cm-4.5)
  o.above_mm=Math.min(o.above_mm,+limit.toFixed(2))
 }
 // Hair drawn back follows the two temples closely. Bound only the
 // sampled heights. A specified side remains fixed.
 if(t.age&&tied){
  const l='high_l_mm',r='high_r_mm'
  for(const k of [l,r])if(hair[k]==null&&o[k]!=null)o[k]=clamp(o[k],-8,8)
  const a=o[l]??0,b=o[r]??0
  if(Math.abs(a-b)>5){
   const fixed=k=>hair[k]!=null||o[k]==null
   const near=(v,w)=>+clamp(clamp(v,w-5,w+5),-8,8).toFixed(2)
   if(!fixed(l)&&(fixed(r)||Math.abs(a)>=Math.abs(b)))o[l]=near(a,b)
   else if(!fixed(r))o[r]=near(b,a)
  }
 }
 if(age>=18)fall(o,hair,r)
 if(age>=18&&/^now-(side-part|quiff|crop)$/.test(st)){
  // Leave groups of uneven tips where the longer top turns
  // into the short sides. A neat side part has fewer of them.
  const loose=1-(o.tidy??.5)
  o.separate??=+((st==='now-side-part'?.05:.29)+.30*loose).toFixed(2)
  o.tufts_mm??=+(5.2+6*loose).toFixed(1)
  o.lock_variety??=+(.72+.24*loose).toFixed(2)
  if(st!=='now-side-part')o.layered??=+(.28+.33*loose).toFixed(2)
  if(st==='now-quiff'){
   if(hair.sides_mm==null&&o.sides_mm>0)o.sides_mm=+(.66*o.sides_mm).toFixed(2)
   if(hair.front_cm==null&&hair.above_mm==null&&o.above_mm>0)o.above_mm=+(.85*o.above_mm).toFixed(2)
   if(hair.forward_mm==null&&o.forward_mm>0)o.forward_mm=+(.63*o.forward_mm).toFixed(2)
  }
 }
 if(age>=2&&age<20)youngEdge(o,hair,age,cause)
 if(o.corner_l_mm!=null&&hair.corner_mm==null)delete o.corner_mm;/* said in mm, the older words for the same would count twice */delete o.high;delete o.temples;return o}
// Five positions on the temple move together. The second component
// changes the turn above the brow relative to the hair farther down.
// Measured in the front views of the London Set (see NOTICES.md).
const templeSpread={
 M:[[4.6,4,2.3,-.1,-.9],[-7.2,-6.3,-4,-1.6,.5],[2.9,-.5,-3.2,-4.3,-3.5]],
 F:[[-2.5,-.1,1.6,1.2,.2],[-1.9,-3.1,-4.6,-5.7,-5.7],[5.6,2.8,-.5,-1.6,-1.3]]
}
function templeCorners(sex,r){
 const [mean,a,b]=templeSpread[sex],x=clamp(normal(r),-2,2),y=clamp(normal(r),-2,2)
 return mean.map((v,i)=>+clamp(v+a[i]*x+b[i]*y,-18,18).toFixed(2))
}
// Unrolled root arcs, from the centre to the sideburn. The first
// three modes describe the two sides together. The final two move
// the sides in opposite directions and vanish at the centre.
const rootArcs={
 M:[[67.1,72.8,79.8,87.6,91.7,87.7,81.2,80.5,83.8,87.9],
    [-5.9,-6.6,-7.9,-9.3,-9.8,-8.0,-5.8,-4.3,-2.7,-1.0],
    [5.3,5.4,5.1,2.8,-1.7,-5.7,-6.0,-5.4,-4.3,-1.2],
    [-0.9,-1.1,-0.9,0.2,2.1,2.7,-0.1,-2.9,-3.5,-1.5],
    [0.0,-0.4,-1.0,-2.5,-4.3,-4.8,-3.1,-1.6,-0.8,-0.3],
    [0.0,-0.6,-1.3,-2.0,-2.0,0.2,2.4,3.1,2.6,0.6]],
 F:[[65.5,67.0,69.0,71.5,73.8,74.5,74.4,77.4,83.9,90.5],
    [-5.2,-5.5,-6.1,-7.4,-8.6,-8.0,-6.2,-4.6,-3.3,-1.2],
    [4.0,3.7,3.0,1.3,-0.9,-2.5,-3.0,-2.9,-2.7,-0.8],
    [-1.4,-1.0,-0.4,0.8,2.0,1.8,0.0,-2.0,-3.1,-2.5],
    [0.0,-0.3,-0.7,-1.8,-3.3,-3.6,-2.8,-3.3,-4.2,-1.9],
    [0.0,0.3,1.0,1.8,2.0,1.2,-0.2,-1.3,-1.9,-0.9]]
}
function rootPair(h,sex,r){
 if(h.roots_l_mm!=null||h.roots_r_mm!=null)return
 const [mean,a,b,c,d,e]=rootArcs[sex],z=Array.from({length:5},()=>clamp(normal(r),-2,2))
 // Keep the sideburn stations fixed as the forehead comes down.
 // The change is largest near the corners of tall foreheads.
 const ease=sex==='M'?[.56,.60,.63,.64,.59,.42,.25,.10,0,0]:[.30,.35,.4,.4,.38,.30,.15,.06,0,0]
 const target=sex==='M'?[57,58,60,66,73,74,73,75,82,88]:[56,57,58,60,63,66,71,77,84,90]
 // A small peak can fall to either side of the centre. Above
 // either eyebrow the edge can dip or recede independently.
 const peak=clamp(normal(r),-1.6,1.6)*2.1,at=r()-.5
 const point=.55+.5*(z[3]+2)/4+.35*(z[4]+2)/4
 const turns=[normal(r),normal(r)].map(q=>clamp(q,-1.7,1.7)*2.35)
 // Lower an especially high frontal arc as a unit. Keep the
 // peak and the recesses on each side, fading out at the temple.
 const centre=mean[0]+a[0]*z[0]+b[0]*z[1]+c[0]*z[2]
 const drop=clamp(.65*(centre+ease[0]*(target[0]-centre)-56),0,7)
 const arc=side=>mean.map((v,i)=>{
  const common=v+a[i]*z[0]+b[i]*z[1]+c[i]*z[2]
  const wave=peak*Math.exp(-((i*side-at)**2))+
   turns[side<0?0:1]*i*.48*Math.exp(-(((i-2.1)/1.18)**2))
  // Above the end of the brow the hair comes forward in a blunt point
  // and draws back again below it, before it runs down to the sideburn.
  const round=sex==='M'?[0,0,.7,3.4,3.9,2.1,0,0,0,0][i]+point*[0,0,0,0,0,2.6,7,7.4,4,0][i]:point*[0,0,0,0,0,.8,2.4,2.8,1.4,0][i]
  return +clamp(common+ease[i]*(target[i]-common)+side*(d[i]*z[3]+e[i]*z[4])+wave-round-drop*[1,1,1,.88,.62,.27,0,0,0,0][i],45,125).toFixed(1)
 })
 h.roots_l_mm=arc(1)
 h.roots_r_mm=arc(-1)
 const kind=r()
 h.fine_mm??=kind<(sex==='M'?.277:.125)?5:kind>(sex==='M'?.936:.958)?15:10
}
// The lengths, widths, tips and forward reach of the two sideburns
// largely agree. Use the profile ranks together, then vary the ends
// by the smaller amount visible from the front.
function sideburnPair(h,sex,r){
 if(h.burns!=null||h.burn_length_mm!=null||h.burn_width_mm!=null||
    h.burn_length_l_mm!=null||h.burn_length_r_mm!=null||h.burn_width_l_mm!=null||h.burn_width_r_mm!=null)return
 const m=sex==='M',a=normal(r),b=normal(r),c=normal(r),d=normal(r)
 const length=through(m?[24,30,33,41,53]:[25,29,30,34,44.2],a)
 const width=through(m?[15.4,18,20,22,24]:[16,22,23,24,25.6],m?.43*a+.9*b:.30*a+.95*b)
 const tip=through(m?[3.4,5,8,9,17]:[4.4,7,8.5,10,11.6],m?.49*a+.46*b+.74*c:.29*a+.51*b+.81*c)
 const ahead=through(m?[-1.6,2.8,5,7,10.6]:[-2,0,1,3,10.6],m?.59*a+.45*b-.21*c+.63*d:.47*a+.36*b-.06*c+.80*d)
 const offset=clamp(normal(r),-2,2)*(m?.78:.71)
 h.burn_length_l_mm=Math.round(length+offset)
 h.burn_length_r_mm=Math.round(length-offset)
 h.burn_width_mm=Math.round(width)
 h.burn_tip_mm??=Math.round(tip)
 h.burn_forward_mm??=Math.round(ahead)
}
// Contrast beside the ear, measured separately from the outer hair.
// In a tied cut the lower hairs follow the longer sweep.
function earCover(h,r){
 if(h.old||h.line==='sharp'||h.sides_mm===0)return
 const st=h.style,tied=TIED.test(st)||st==='now-bun'
 const q=/^(h_coily|now-(buzz|coils|afro|mohawk))$/.test(st)?[.05,.18,.32,.37,.58]:
  tied?[.20,.36,.49,.54,.68]:
  /^now-(crew|crop|pixie|side-part|slick|undercut|quiff|receding)$/.test(st)?[.03,.06,.09,.15,.24]:null
 if(!q)return
 const amount=through(q,clamp(normal(r),AT[0],AT[4]))
 h.ear_under??=+amount.toFixed(2)
 // In about two of five tied styles the hair covers the full nape.
 if(tied&&h.ear_clear_mm==null){
  const gap=through([0,0,5,9.5,11.6],clamp(normal(r),AT[0],AT[4]))
  h.ear_clear_mm=gap<2.5?0:Math.round(gap)
 }
}
// The outline belongs to the whole cut. One draw of each principal
// component supplies both temples, the crown and the back together.
// The cut already varies in bulk, so draw a fraction of the residual
// spread and ease the shortest clips towards their original length.
// How far short hair stands off the skull: [crown, sides] in mm.
// Without it the locks lie on the bone and the head narrows upwards.
const BODY={'now-side-part':[24,18],'now-crop':[21,16],short2010:[20,16],textured:[23,16]}
function cutBody(hair,r){
 const own=BODY[hair.style],crew=hair.style==='now-crew'
 if(!own&&!crew||hair.above_mm!=null||hair.beside_mm!=null||hair.beside_l_mm!=null||hair.beside_r_mm!=null)return
 const bulk=.7+.6*clamp(hair.thick??.6),a=clamp(normal(r),-1.6,1.6),b=clamp(.5*a+.85*normal(r),-1.6,1.6)
 const above=crew?6.2*clamp(hair.length_cm??2.2,1,4):own[0]*bulk,beside=crew?1.15*clamp(hair.sides_mm??6,3,12):own[1]
 hair.above_mm=+(above*(1+.19*a)).toFixed(2)
 hair.beside_mm=+(beside*(1+.21*b)).toFixed(2)
 if(!crew&&(hair.sides_mm??14)<hair.beside_mm*1.1)hair.sides_mm=+(hair.beside_mm*1.1).toFixed(2)
}
function hairOutline(h,table,r){
 if(!table||Object.keys(h).some(k=>k.startsWith('outline_')))return
 const st=h.style,clip=/^(h_coily|now-(buzz|coils|afro|mohawk))$/.test(st)
 const family=clip?'clipped':TIED.test(st)?'tied':/^(h_long|now-(flow|bob))$/.test(st)?'loose':SHORT.test(st)?'short':null
 if(!family||st==='now-shaved')return
 const q=table[st]||table[family]||table.all
 if(!q)return
 const z=q.modes.map(()=>clamp(normal(r),-1.8,1.8))
 const v=q.median.map((m,i)=>{
  const d=q.modes.reduce((s,axis,j)=>s+z[j]*axis[i],0)
  const scale=st==='now-buzz'?.25:i>=39?.4:.65
  return clamp((m+.7*d)*scale,-6,8)
 })
 // Adjacent stations share locks. Remove abrupt corners from a
 // combination of modes before interpolating each of the five arcs.
 for(const [key,a,b] of [['r',0,13],['l',13,26],['top',26,39],['back',39,52],['profile',52,71]]){
  const u=v.slice(a,b)
  h['outline_'+key+'_mm']=u.map((x,i)=>+(.25*(u[i-1]??x)+.5*x+.25*(u[i+1]??x)).toFixed(1))
 }
}
// Keep the paired arches. The follicles they carry can be sparse
// on a broad brow or crowd into a narrow one. A thin spot near the
// temple usually belongs to one side only.
function browGrowth(b,r,male){
 const set=(x,lo,hi)=>+clamp(x,lo,hi).toFixed(4)
 const weight=clamp(normal(r),-1.8,1.8)
 const breadth=clamp(normal(r),-1.8,1.8)
 // A living brow is dense and soft, and a man's stands broad. With
 // fewer hairs every one of them reads as a scratch.
 if(b.density!=null)b.density=set(b.density*Math.exp(male?.62+.26*weight:.27+.12*weight)+(male?.2:.1),.35,1.6)
 if(b.thick!=null&&!b.plucked)b.thick=set(b.thick+(male?.25:.10),.5,1.8)
 if(b.tall_mm!=null)b.tall_mm=set(b.tall_mm*(male?.94+.12*breadth:1+.05*breadth),2,12)
 if(b.join==null&&r()<(male?.16:.035)*(1-(b.plucked||0))){
  b.join=set((male?.33:.20)+.57*r()+.10*weight,.14,male?1:.36)
 }
 if(r()<(male?.22:.11)){
  const side=b[r()<.5?'l':'r'],d=side?.density_scale
  if(d?.length===8){
   const i=r()<.65?5:6
   d[i]=set(.16*d[i],.15,2)
  }
 }
}
// The chin fold and the reach towards the ear are separate measurements.
// Use the fitted ranks for the beard's reach, leaving the regional
// length tied to mm so that a lighter shave scales the whole beard.
function underJaw(r,curl){
 const sample=values=>+through(values,clamp(normal(r),AT[0],AT[4])).toFixed(2)
 return {
  throat_down_mm:sample([4,7,12,15,23]),
  throat_back_mm:sample([0,0,0,7,12]),
  // Shares the curl of the hair on his head, with some extra turn.
  curl:+(1-(1-sample([0,0,.14,.20,.4]))*(1-.85*clamp(curl??0))).toFixed(3)
 }
}
// Some adults have almost clear skin. On others a few spots are fresh
// and several more have healed. Keep the permanent marks in their own
// streams so a birthday or changing a pore setting cannot move them.
function surface(s,look,R,age,F){
 const skin=s.skin,keys=look?.shapes||{}
 if([].concat(look?.presets||[]).some(p=>(p?.id||p)==='skin/clear'))return
 const r=R('small marks'),load=r(),oil=r(),warmth=r(),fresh=r(),spots=r(),pits=r(),depth=r()
 const asked=key=>look?.set?.skin?.[key]!=null||look?.skin?.[key]!=null
 const free=(key,id)=>skin[key]==null&&!asked(key)&&keys['skin/'+id]==null
 if(keys['skin/nose-red']===0)F['skin.noseRed']=0
 if(load>.24){
  if(free('acne','acne')&&fresh<.68-.45*clamp((age-27)/28))F['skin.acne']=.035+.055*load*spots
  if(free('pits','pits')&&pits<.59)F['skin.pits']=.04+.095*load*depth
 }
 if(free('noseGrain','nose-grain'))F['skin.noseGrain']=.08+.68*oil
 if(free('noseWingShine','nose-wing-shine'))F['skin.noseWingShine']=.10+.47*oil
 if(skin.chinShine==null&&!asked('chinShine'))F['skin.chinShine']=clamp((F['skin.chinShine']||0)+.10+.31*oil,-1,1)
 // The two wings and the pad of the chin catch colour independently
 // of the bridge and jaw. These are the 18 mm skinTints stations.
 if(skin.fields?.length===63&&!asked('fields')){
  const tone=R('under the nose'),left=tone(),right=tone()
  skin.fields=skin.fields.slice()
  const blush=(row,col,d)=>{
   const i=row*7+col,[a,b]=skin.fields[i]
   skin.fields[i]=[+clamp(a+d,-5,5).toFixed(1),b]
  }
  if(free('noseRed','nose-red')){
   blush(5,2,.4+2*warmth+left)
   blush(5,4,.4+2*warmth+right)
  }
  if(!asked('jawTint')){
   blush(8,3,.8+1.9*tone()+.6*warmth)
   blush(8,tone()<.5?2:4,.42+tone())
  }
 }
 // The editor can move or remove each mark in the usual way.
 if(skin.marks||asked('marks')||keys['marks/list'])return
 const marks=[],m=R('small moles'),round=x=>+x.toFixed(3)
 if(free('nevi','nevi')&&!asked('moles')&&skin.moles==null&&keys['marks/moles']==null){
  const count=Math.floor(3.2*m()**1.55)
  for(let i=0;i<count;i++){
   const side=m()<.5?-1:1,site=m()
   const [x,y]=site<.53?[.25+.29*m(),6.83+.28*m()]:
    site<.79?[.34+.16*m(),6.50+.32*m()]:
    site<.9?[.08+.18*m(),6.26+.14*m()]:[.42*m(),7.59+.20*m()]
   const size=round(.15+.18*m()**2),raised=round(.04+.19*m())
   const amount=round((i?.14:.24)+.34*m()),feather_mm=round(1.1+1.3*m())
   // The larger patches use the uneven outline with a soft edge.
   // Their brown depends on the surrounding skin.
   const tint=size>.24&&amount>.35
    ? {col:hex(rgb(skin.col).map((v,j)=>v*(1-amount*[.32,.54,.61][j])))}
    : {amount,feather_mm}
   marks.push({kind:'mole',at:[round(side*x),round(y)],size,raised,...tint})
  }
 }
 if(load>.4&&r()<.32&&free('pits','pits')){
  const side=r()<.5?-1:1
  marks.push({kind:'scar',at:[round(side*(.33+.18*r())),round(6.78+.29*r())],
   length:round(.5+.48*r()),angle:Math.round(-side*(13+63*r())),bend:round(r()-.5),
   width:round(.05+.03*r()),old:round(.45+.07*r())})
 }
 if(marks.length)skin.marks=marks
}

exports.lifelike=(spec,R,{year:y,sex,age,west,look,regional,westAsian,genes})=>{if(!spec.skin?.col)return spec;spec={...spec};if(!look?.skin)spec.skin={...spec.skin,col:exports.skinColour(spec.skin.col)};if(!look?.hair?.col)for(const k of['hair','beard'])if(/^#[0-9a-f]{6}$/i.test(spec[k]?.col||''))spec[k]={...spec[k],col:exports.hairColour(spec[k].col)};const faceSeed='the small things of a face',r=R(faceSeed),table=measuredAdult(age)?T.adult:T,t=table[sex],col=spec.skin.col,a=back(t.age||table.age,age),li=back(table.light,toLab(col)[0]),cause=Array.from({length:7},()=>normal(r)),young=clamp((age-6)/12),b=spec.brows||{}
 const joint=age>=2&&spec.body&&spec.body.born===undefined&&!genes
 // Keep the adult's pigment, pores and lashes as the skin ages.
 // At the last measured age hold the underlying draw still. The
 // older tables for dress, hair and beard keep their stream positions.
 const older=joint&&age>lastMeasured
 const pigment=older?R(faceSeed):r
 if(older){
  for(const _ of cause)normal(pigment)
  for(const k in t.face)normal(r)
 }
 const F=older
  ?draw(T.adult[sex].face,pigment,cause,back(T.adult[sex].age,lastMeasured),back(T.adult.light,toLab(col)[0]),.85,true)
  :draw(t.face,r,cause,a,li,.85,joint)
 // The adult draws include mascara, particularly on the lower lid.
 // Scale only what chance supplies. put() preserves a specified lash.
 if(age<18||y>=1996){
  const child=age<18,bare=child||sex==='M'
  for(const [key,factor,limit] of [
   ['len',child?.86:bare?.98:1.40,child?1.06:bare?1.18:2.1],
   ['thick',child?.75:bare?.92:1.18,child?1:bare?1.15:2.4],
   ['lower_len',child?.81:bare?1.10:1.20,child?1:bare?1.4:1.9],
   ['lower_thick',child?.78:bare?1.15:1.20,child?1.04:bare?1.45:1.9],
   ['clump',bare?.12:1,bare?.05:1],['flare_mm',bare?0:.62,bare?0:4]
  ]){
   const path='eyes.lash.'+key
   if(F[path]!=null)F[path]=Math.min(limit,F[path]*factor)
  }
 }
 let s=structuredClone(spec)
 // Clothing has its own draw. Both sleeve seams share the overall
 // fit but each side can settle a little higher or lower.
 if(table.jersey&&!look?.wear)for(const w of s.wear||[])if(w.id==='chest_tshirt'){
  const rnd=R('how the jersey hangs'),rise=normal(rnd)
  for(const [key,q] of Object.entries(table.jersey)){
   if(w[key]!=null||key==='rib_cm'&&w.neck!=='V'&&w.neck!=='scoop')continue
   const z=key.startsWith('shoulder_')?.8*rise+.6*normal(rnd):normal(rnd)
   w[key]=+through(q,clamp(z,AT[0],AT[4])).toFixed(2)
  }
 }
 // The band of a worn T-shirt lies out on the slope of the neck and
 // on the collarbones in front. Only a child's stays at the throat.
 if(age>=18&&!look?.wear)for(const w of s.wear||[])if(/^chest_(tshirt|sweatshirt|knit)$/.test(w.id)&&(w.neck??'crew')==='crew'&&w.out_cm==null&&w.low_cm==null){
  const rnd=R('how low the collar lies'),u=rnd(),thin=w.id==='chest_tshirt'
  w.out_cm=+(thin?2.4+1.5*u:.9+1.3*u).toFixed(1)
  w.low_cm=+(thin?1.3+1.3*(.6*u+.4*rnd()):.5+.9*u).toFixed(1)
 }
 // Earlier names for modern short cuts use the same scalp with more overhang.
 if(age>=20&&t.age&&sex==='M'&&y>=1995&&!look?.hair&&!s.hair?.bald&&/^(short2010|buzz|textured|undercut)$/.test(s.hair?.style))hairline(s.hair,t,R('the course of the hairline'),age,.55)
 const style=s.hair?.style||''
 if(style&&t.age&&y>=1995&&!look?.hair&&!s.hair.bald){
  if(sex==='M'&&age>=14)cutBody(s.hair,R('the body of the cut'))
  if(t.outline)hairOutline(s.hair,t.outline,R('the outline of the cut'))
  earCover(s.hair,R('fine hair around the ear'))
  // Few knots and tails hold every hair. In four women of five some
  // locks fall before or behind the ear, and single hairs stand off.
  if(/^now-(ponytail|messy-bun|bun|claw-clip)$/.test(style)){
   const u=R('locks out of the tie'),none=u()<.2,k=u()
   s.hair.strands=none?0:+(.14+.80*k**1.3).toFixed(2)
   // A roll of hair over the brow hides a part. Hair parted for a tie
   // is combed down flat from it, and hair without one rolls up little.
   const flat=u()
   if(['left','right','centre'].includes(s.hair.part)){
    if(s.hair.roll_mm)s.hair.roll_mm=0
    delete s.hair.roll_cm
    if(s.hair.part==='centre')delete s.hair.split_mm
   }else if(s.hair.roll_mm>0&&flat<.75){s.hair.roll_mm=+(s.hair.roll_mm*flat).toFixed(2);delete s.hair.roll_cm}
   if(s.hair.flyaway_mm!=null)s.hair.flyaway_mm=+Math.min(48,s.hair.flyaway_mm*(1.2+.6*u())).toFixed(1)
  }
 }
 if(age>=20&&t.age&&y>=1995&&!look?.hair&&!s.hair?.bald&&s.hair?.temple_mm===undefined&&
   (TIED.test(style)||/^now-(quiff|crop|slick|side-part|crew|buzz|undercut|coils|pixie|afro|flow|bob|mohawk)$/.test(style)||/^(short2010|buzz|textured|undercut)$/.test(style))){
  s.hair.temple_mm=templeCorners(sex,R('temple corners'))
  rootPair(s.hair,sex,R('hairline on the scalp'))
  sideburnPair(s.hair,sex,R('short hair before the ears'))
 }
 if(!joint&&!b.shaved&&!b.painted){/* what his people and his years give the brows stays as a leaning */const B=structuredClone(b);for(const k of['arch','density','thick','gap','wild'])delete B[k];s.brows=B;F['brows.density']*=clamp(b.density??1,.6,1.4);F['brows.thick']*=clamp(b.thick??1,.7,1.4);F['brows.arch']=clamp(F['brows.arch']+((b.arch??.2)-.2)*.5,-1,1);F['brows.gap']=clamp(F['brows.gap']+((b.gap??.45)-.45)*.5,-1,1);F['brows.wild']=clamp(Math.max(F['brows.wild'],(b.wild||0)-.05));if(young<1)F['brows.tall_mm']*=.72+.28*young}else if(b.shaved||b.painted)for(const k in F)if(/^brows/.test(k))delete F[k]
 if(joint){
  if(t.throat&&age>=18){
   const u=R('neck and collarbones'),chest=draw(t.throat,u,Array.from({length:7},()=>normal(u)),a,li,1)
   for(const k of ['chestTone','chestRed'])if(chest[k]!=null)put(s,'skin.'+k,clamp(chest[k],-1,1))
   if(chest.collar!=null)s.skin.collar=clamp(chest.collar)
  }
  s=faces.head(s,R,{age,sex,look,regional,westAsian})
  if(age>=18)surface(s,look,R,age,F)
  // A named default ('face') can be absent in the restored spec.
  if(age>=18&&s.skin.freckles>.03){
   const place=look?.set?.skin?.freckleAt??look?.skin?.freckleAt??s.skin.freckleAt
   s.skin.freckleAt=place??(look?.shapes?.['skin/freckle-place']==='face'?'face':'clusters')
  }
  if(age>=18&&s.brows&&!b.shaved&&!b.painted&&!look?.set?.brows&&
     !Object.keys(look?.brows||{}).length&&!Object.keys(look?.faceWords||{}).some(k=>k.startsWith('brows.'))){
   browGrowth(s.brows,R('brow follicles'),sex==='M')
  }
 }
 const own=['fold','crease','inner','fold_mm'].some(k=>spec.eyes?.[k]!=null);if(own)for(const k in F)if(/^eyes\.[lr]\./.test(k))delete F[k]
 for(const k in F)if(/^skin\.(lines|circles|pores)|^eyes\.(bag|red)/.test(k))F[k]*=F[k]>0?young**2:1;else if(/Shine$|^skin\.shine/.test(k))F[k]*=.4+.6*young
 delete s.skin.ruddy;if(s.lips?.col||s.makeup?.lips)for(const k in F)if(/^lips\.(col|amount)/.test(k))delete F[k];
 // The dry rim of a young mouth merges into the cheek. Keep
 // some colour on the seam without the gloss of the adult draw.
 if(age<18&&!s.lips?.col&&!s.makeup?.lips){
  const child=clamp((18-age)/9)
  for(const [key,fraction] of Object.entries({
   gloss:.98,upperTone:.62,lowerTone:.64,cornerTone:.68,
   'col|0':.30,'col|1':.64,'col|2':.54
  })){
   const k='lips.'+key
   if(F[k]!=null)F[k]*=1-child*fraction
  }
  if(F['lips.fade_mm']!=null)F['lips.fade_mm']=Math.min(5,F['lips.fade_mm']+1.6*child)
 }
 // Both lips share their blood supply. The upper one is already
 // shaded by its slope. Keep only a little independent darkening.
 if(joint&&age>=18){
  const upper=F['lips.upperTone'],lower=F['lips.lowerTone']
  if(upper!=null&&lower!=null){
   F['lips.upperTone']=.35*upper+.38*lower
   F['lips.lowerTone']=.16*upper+.65*lower
  }
 }
 // The red of an unpainted mouth depends on the surrounding skin.
 // More melanin subdues the flush and leaves a deeper brown instead.
 if(joint&&age>=18&&F['lips.col|0']!=null){
  const r=R('lip pigment'),blood=clamp(normal(r),-1.6,1.7)
  const L=toLab(col)[0],pale=clamp((L-32)/26)
  F['lips.col|0']-=1.9+.9*blood
  F['lips.col|1']=pale*(F['lips.col|1']+3.7+4.0*blood)+(1-pale)*(2.2+1.85*blood)
  F['lips.col|2']-=1.35*pale
  if(F['lips.gloss']!=null){
   const damp=R('lip moisture')()
   const film=sex==='M' ? .07+.59*damp*damp : .24+.76*damp
   F['lips.gloss']=clamp(F['lips.gloss'])*film
  }
  F['lips.amount']=clamp(.18+.73*F['lips.amount']+.065*blood,.19,.95)
 }
 const tint=(c,base)=>{const d=[0,1,2].map(i=>F[c+'|'+i]);if(d.some(v=>v==null))return null;if(c==='eyes.white')d[0]=Math.max(d[0],-13);if(c==='lips.col')d[0]=Math.max(d[0],-16);const q=toLab(base),o=q.map((v,i)=>v+d[i]*(i?1:Math.min(1,.45+q[0]/110)));if(c==='lips.col')o[2]=Math.max(o[2],.22*o[1])/* red, not violet */;return fromLab(o)}
 // A bare scalp can catch the lamp above the head. Under a full
 // cut let the forehead continue up to the roots. Keep a shine
 // chosen by the sitter, and the draw for exposed scalps.
 if(s.hair?.style&&!s.hair.bald&&!/^(bald|buzz|shaved|now-(buzz|shaved|receding))$/.test(s.hair.style))delete F['skin.scalpShine']
 for(const k in F)if(!k.includes('|'))put(s,k==='lips.amount'?'lips.bare.amount':k,F[k])
 if(!s.lips?.col){const c=tint('lips.col',col);if(c)put(s,'lips.bare.col',c)}if(!s.eyes?.white){const c=tint('eyes.white','#ffffff');if(c)put(s,'eyes.white',c)}
 const hair=s.hair
 if(/^#[0-9a-f]{6}$/i.test(hair?.col||'')){
  const [light,a,b]=toLab(hair.col)
  // Brows have the colour of the new growth. The lengths receive
  // more sun and can range from ash to honey on a fair head.
  const fair=clamp((light-40)/13)
  if(s.brows&&!s.brows.col&&!s.brows.shaved&&!look?.brows?.col){
   const c=tint('brows.col',hair.col)
   if(c){
    const [l,x,y]=toLab(c)
    // Skin shows between the hairs of a brow. Laid close they come
    // out darker and browner than the shaft is.
    s.brows={...s.brows,col:fromLab([l-fair*(7+.50*Math.max(0,l-light+5))+6*clamp((l-9)/14),.78*x,.80*y*(1-.18*fair)])}
   }
  }
  const treated=h=>h?.roots!=null||h?.streaks||h?.tips?.col||h?.tips?.[0]==='#'||h?.sun!=null
  if(!look?.hair?.col&&!treated(look?.hair)&&!treated(hair)&&
     /^(now-(flow|long|bob|lob|layers|shag|curtain)|h_long|long2015|long1975)$/.test(hair.style)){
   const gold=clamp((light-23)/16)*clamp(b/8)*(1-clamp((hair.grey||0)*2))
   if(gold>0){
    const sun=R('sun on long hair')()
    hair.col=fromLab([light-2*gold,a+.5*gold,b+gold*(.5+5*sun)])
    hair.sun=+(.30+gold*(.35+.26*sun)).toFixed(2)
    hair.roots={cm:+(3.2+3.1*sun).toFixed(1),col:fromLab([light-gold*(11+7*sun),a,b*.8])}
   }
  }
 }
 if(west&&y>=1965&&age>=16){
  const P=draw(t.paint,r,cause,a,li)
  const modern=y>=1996
  const asked=look?.makeup||Object.keys(look?.shapes||{}).some(k=>k.startsWith('makeup/'))||
   [].concat(look?.presets||[]).some(p=>String(p?.id||p).startsWith('makeup/'))
  // Keep the measured brow grooming even on a face with no cosmetics.
  if(sex!=='F'||age<18||modern&&asked){
   for(const k in P)if(k.startsWith('makeup.'))delete P[k]
  }else if(modern){
   const evening=(s.lips?.amount??0)>.5&&s.lips?.col
   const scale=(name,k)=>{if(P['makeup.'+name]!=null)P['makeup.'+name]*=k}
   scale('cheeks.amount',evening?.47:.19)
   scale('lower.amount',evening?.43:.13)
   scale('lower.width_mm',.50)
   scale('lower.extend_mm',.28)
   scale('lids.amount',evening?.68:.39)
   scale('lids.high',.76)
   scale('lids.shimmer',evening?.72:.22)
   scale('liner.amount',evening?.87:.65)
   scale('liner.wrap',evening?.55:.10)
   scale('liner.wing',evening?1:.33)
   // Day powder softens highlights without bleaching the complexion.
   if(!s.makeup?.powder&&!look?.skin){
    const matte=R('powder')()
    if(matte>.56)for(const k of ['foreheadShine','noseShine','chinShine']){
     if(spec.skin[k]==null&&s.skin[k]>0)s.skin[k]*=1-(matte-.56)*.86
    }
   }
  }
  for(const [k,c] of [['lids','makeup.lids'],['lower','makeup.lower'],['cheeks','makeup.cheeks'],['concealer','makeup.concealer']]){
   if(!(P[c+'.amount']>.04)||s.makeup?.[k]){
    for(const q in P)if(q.startsWith(c))delete P[q]
    continue
   }
   const d=sex==='F'&&tint(c+'.col',col)
   put(s,c+'.col',d||(k==='lids'||k==='lower'?fromLab(toLab(col).map((v,i)=>v+[-26,4,-4][i])):col))
  }
  if(s.makeup?.liner||P['makeup.liner.amount']<.04)for(const q in P)if(/liner/.test(q))delete P[q]
  if(P['makeup.liner.amount'])put(s,'makeup.liner.col','#1f1917')
  for(const k in P)put(s,k,P[k])
 }
 /* The shadow of a shaved beard, or some days of it, lies where beards grow: not one grey mask. It is no beard, and the red of bare lips is no paint: both are kept apart (skin.shadow, lips.bare), a camera sees them (SI.seen, engine/compose.js) and the crafts that draw a shaven man go on with skin.stubble and lipTone. A chin that is plucked, or where hardly a hair grows, has none. */if(sex==='M'&&age>=19&&!spec.skin.shadow&&(spec.beard?spec.beard.style==='stubble':(s.skin.stubble||0)>.1)){const Q=draw(t.beard,r,cause,a,li),hair=spec.beard?.col||spec.hair?.col,grey=spec.beard?.grey??spec.hair?.grey,o={...(hair?{col:hair}:{}),...(grey!=null?{grey}:{})};for(const k in Q)o[k]=+Q[k].toFixed(3);o.mm=+Math.max(.3,Q.mm*(spec.beard?1:.55)).toFixed(2);if(!spec.beard)for(const k of['burns','cheek','chin','jaw','lip','soul','throat'])o[k]=+(o[k]*.7).toFixed(3);if(!spec.beard)o.of=s.skin.stubble/* how strong the shadow was when these were drawn: who moves skin.stubble moves them along */;s.skin.shadow=o}
 if(sex==='M'&&age>=19){
  const reach=()=>underJaw(R('beard below the jaw'),hair?.curl)
  if(spec.beard?.style==='short')s.beard={...reach(),...s.beard}
  else if(!spec.skin.shadow&&s.skin.shadow?.throat>0)Object.assign(s.skin.shadow,reach())
  // The razor leaves the roots everywhere a beard would grow. The draw
  // for each region says where it is thickest, not where there is none:
  // a shaven man has no grey lip above a bare jaw.
  const left=s.skin.shadow
  if(left&&!spec.skin.shadow&&left.mm<1.3){
   const u=R('how close the beard grows'),full=clamp(((s.skin.stubble||0)-.05)/.09)*(.55+.45*u())*(age<24?.7:1)
   for(const [k,v] of [['lip',.70],['chin',.95],['jaw',.90],['soul',.60],['burns',.55],['cheek',.34],['throat',.48]])
    left[k]=+Math.max(left[k]||0,v*full).toFixed(3)
  }
 }
 if(joint&&age>=18)require('./age.cjs').adult(s,R('how the face ages'),{age,sex,look})
 return s}
