/* Each line is a continuum. The last column names measurements in the
   joint face. A star means both sides, a minus reverses the direction. */
const axes={
 Face:[
  ['long face|oblong face','short face','average face length','head-scale-vert'],
  ['broad face|wide face','narrow face','average face width','head-scale-horiz cheek-wide'],
  ['round face','oval face','average face','head-round -head-scale-vert'],
  ['square face','heart shaped face|heart face','neutral face shape','chin-bones *-jaw-width'],
  ['high forehead|tall forehead','low forehead|short forehead','average forehead','forehead-scale-vert'],
  ['broad forehead|wide forehead','narrow forehead','average forehead width','body.temple_mm body.forehead_mm'],
  ['rounded forehead','flat forehead','average forehead curve','forehead-round'],
  ['strong brow ridge','smooth brow ridge','average brow ridge','eyebrows-trans-forward -eyebrows-trans-backward']
 ],
 Brows:[
  ['thick brows|bushy brows|thick eyebrows','thin brows|sparse brows|thin eyebrows','average brows','brows.density brows.tall_mm'],
  ['arched brows|arched eyebrows','straight brows|flat brows','average brow arch','brows.arch'],
  ['high brows|high eyebrows','low brows|low eyebrows','average brow height','brows.up_mm'],
  ['wide spaced brows','close brows','average brow gap','brows.gap']
 ],
 Eyes:[
  ['large eyes|big eyes','small eyes','average eyes','*-eye-scale eyes.*.tall'],
  ['round eyes|wide open eyes','almond eyes|almond shaped eyes|narrow eyes','average eye shape','eyes.*.tall eyes.arch_mm'],
  ['wide set eyes','close set eyes','average eye spacing','eye-trans-out -eye-trans-in'],
  ['prominent eyes|protruding eyes','deep set eyes','average eye depth','eyes.*.bulge'],
  ['upturned eyes|rising eyes','downturned eyes|drooping eyes','level eyes','*-eye-corner2 -*-eye-corner1'],
  ['hooded eyes|heavy lids','high eye folds|unhooded eyes','average lids','-eyes.*.fold_mm eyes.*.lid'],
  ['strong lid crease','monolids|no lid crease','average lid crease','eyes.*.crease'],
  ['eye bags|bags under eyes','smooth lower lids','average lower lids','eyes.*.bag']
 ],
 Nose:[
  ['broad nose|wide nose','narrow nose|slim nose','average nose width|average nose','nose-scale-horiz nose-width3'],
  ['long nose','short nose','average nose length','nose-scale-vert'],
  ['large nose|big nose','small nose','average nose size','nose-scale-depth nose-volume'],
  ['high bridge|high nose bridge','low bridge|flat nose','average bridge','nose-greek nose-scale-depth'],
  ['broad bridge','narrow bridge','average bridge width','nose-width1 nose-width2'],
  ['hooked nose|aquiline nose|humped nose','snub nose|button nose','straight nose','nose-hump -nose-point'],
  ['upturned nose','drooping nose|downturned nose','level nose','nose-point nose-septumangle'],
  ['bulbous nose|round nose tip','pointed nose|fine nose tip','average nose tip','nose-bulb nose-point-width'],
  ['flared nostrils|wide nostrils','small nostrils','average nostrils','nose-flaring nose-nostrils-width']
 ],
 Mouth:[
  ['wide mouth|large mouth','small mouth|narrow mouth','average mouth','mouth-scale-horiz'],
  ['full lips|thick lips','thin lips','average lips','lips.upper_mm lips.lower_mm'],
  ['full upper lip','thin upper lip','average upper lip','lips.upper_mm mouth-upperlip-height'],
  ['full lower lip','thin lower lip','average lower lip','lips.lower_mm mouth-lowerlip-height'],
  ["cupid's bow|bow lips",'straight lips','average lip bow','mouth-cupidsbow lips.bow_mm'],
  ['upturned mouth','downturned mouth','level mouth','mouth-angles']
 ],
 Jaw:[
  ['square jaw|strong jaw|broad jaw|wide jaw','narrow jaw|tapered jaw','average jaw','*-jaw-width chin-bones'],
  ['broad chin|wide chin','pointed chin|narrow chin','average chin','chin-width -chin-triangle'],
  ['long chin','short chin','average chin length','chin-height'],
  ['prominent chin|strong chin','receding chin|weak chin','average chin projection','chin-prominent chin-prognathism'],
  ['cleft chin','smooth chin','average chin cleft','chin-cleft']
 ],
 Cheeks:[
  ['high cheekbones','low cheekbones','average cheekbones','*-cheek-trans *-cheek-bones'],
  ['prominent cheekbones','flat cheekbones','average cheekbone width','cheek-wide *-cheek-bones'],
  ['full cheeks|round cheeks','hollow cheeks|sunken cheeks','average cheeks','*-cheek-volume *-cheek-inner']
 ],
 Ears:[
  ['large ears|big ears','small ears','average ears','*-ear-scale ears.height_mm'],
  ['prominent ears|ears sticking out|protruding ears','close ears|flat ears','average ear angle','*-ear-wing ears.stand_deg'],
  ['attached earlobes','free earlobes','average earlobes','*-ear-lobe-joined'],
  ['long earlobes','short earlobes','average lobe length','*-ear-lobe-long']
 ]
}
// Some visible edges also depend on sliders outside the measured axis.
// For example, a high forehead needs the hairline to reveal it. These
// are small additions to the joint draw, in existing editor units.
const accents={
 'high forehead':{'forehead/height':.23},
 'square jaw':{'jaw/chin-width':.26},
 'wide set eyes':{'eyes/apart':.24},
 'prominent eyes':{'eyes/hollow':.38},
 'long nose':{'nose/length':.33},
 'large nose':{'nose/size':.25,'nose/stand':.21},
 'hooked nose':{'nose/hump':.31,'nose/curve':.38,'nose/tip':-.39},
 'flared nostrils':{'nose/flare':.27},
 'wide mouth':{'mouth/width':.23},
 'full lips':{'mouth/upper-roll':.32,'mouth/lower-roll':.32},
 'full upper lip':{'mouth/upper-roll':.32},
 'full lower lip':{'mouth/lower-roll':.32},
 'long chin':{'jaw/chin-height':.26},
 'prominent chin':{'jaw/chin-forward':.24},
 'high cheekbones':{'cheeks/height':.42,'cheeks/bones':.18},
 'prominent ears':{'ears/out':.26}
}
module.exports=add=>{
 for(const [group,lines] of Object.entries(axes))for(const [a,b,neutral,keys] of lines){
  for(const [names,direction] of [[a,1],[b,-1],[neutral,0]])add(group,names,({look,adjust,hair},strength)=>{
   const z=direction*strength
   for(const name of keys.split(' ')){
    const path=(name.includes('.')?'':'body.shapes.')+name.replace(/^-/,'')
    for(const side of path.includes('*')?['l','r']:['']){
     look.faceWords[path.replace('*',side)]=name.startsWith('-')?-z:z
    }
   }
   const axis=a.split('|')[0]
   for(const [slider,amount] of Object.entries(accents[axis]||{}))adjust[slider]=amount*z/1.5
   if(axis==='high forehead')hair.line_mm=5+z*6
   if(a.startsWith('hooded'))look.shapes['eyes/hood']=Math.max(0,1.55*z)
  },!!direction)
 }
}
