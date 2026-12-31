/* Every form a sitter can take, as sliders with plain names and as starting points. Data and two small functions; runs in Node (require) and in a page (SI.shapes).

   groups   [{id, name, controls:[...], presets:[...]}]
     control {id:'nose/width', name:'Width', lo, hi, at (the middle: nothing changed), ends:['Narrow','Wide'], pair (true: 'ear/size@l' and '@r' move one side only, l = the sitter's left),
              set:{shape: factor} (what is mixed, see SI.figure.names(); the first one is the one that is read back) or path:'skin.ruddy' (a word of the spec),
              kind: 'range' (none written) | 'switch' | 'choice' (values [[value, name]...]) | 'colour' | 'marks' (a list, see MARKS), from/to: age, sex:'F'|'M', bare: only where the chest is bare, for nothing of it is seen under clothes,
              young:[lo,hi]: how far chance goes with a child under fourteen, usual: from what age chance gives it at all (gentle); a hand may go to both ends, as with everybody,
              her: the middle for a woman, where it is another,
              mid: 0..1, where on the slider the middle lies when one half has more to give than the other, so that the same way of the hand is about the same change,
              part: where it stands on the page of the body ('belly', 'hands' ...), when its name does not say it (editor/app/model.js, page)}
     preset  {id, name, values:{'nose/width':.4}, from/to/sex, spec: words of the spec to set beside them}
   apply(spec, {'nose/width':.4, 'ear/size@l':.2}) -> spec     a new spec; what is not named stays exactly as it was, also shapes no slider knows. Values are kept within limits(id, spec).
                                                               {gentle:true}: kept within gentle(id, spec), for whoever asks by chance or for a whole people and not for this one person
   read(spec) -> values                                        everything that differs from the middle. apply(spec, read(spec)) is the same spec.
   add(spec, {'nose/root':-.2}) -> spec                       moves sliders from where the sitter has them, a child's never beyond gentle
   preset(spec, 'nose/button', {side:'l'}) -> spec             the whole group goes back to the middle first (keep:true: it does not); side: only that ear or eye
   limits(id, spec) -> {lo, hi, at} | null                     null: not for this age, sex or dress. The same ends for a child as for everybody: a child may be fat, thin, small, strong
   gentle(id, spec) -> {lo, hi, at} | null                     the same, but narrower for a child: where chance keeps to
   control(id), preset names: groups.find(...).presets, random(rnd, spec, {strength, groups}) -> values   a face by chance that holds together

   Names describe a form and never a people, a class or a character. Children get nothing that belongs to grown people. */
{
const clamp=(v,a,b)=>v<a?a:v>b?b:v,round=v=>Math.round(v*1e4)/1e4
const groups=[],byId=new Map()
/* c(id, name, [end, end], set or path, {options}) */
const c=(id,name,ends,to,o={})=>({id,name,lo:-1,hi:1,at:0,ends,pair:false,...(typeof to==='string'?{path:to}:to?{set:to}:{}),...o})
const one=(id,name,ends,to,o={})=>c(id,name,ends,to,{lo:0,...o})
const group=(id,name,controls,presets=[])=>{const g={id,name,controls:controls.map(k=>({...k,id:id+'/'+k.id})),presets:presets.map(([pid,pname,values,more])=>({id:pid,name:pname,values:Object.fromEntries(Object.entries(values).map(([k,v])=>[k.includes('/')?k:id+'/'+k,v])),...more}))};groups.push(g);for(const k of g.controls)byId.set(k.id,k);return g}
const P={pair:true},YOUNG=[-.5,.5]

group('build','Body',[
 c('weight','Weight',['Very thin','Very heavy'],'body.weight',{lo:-.1,hi:1.3,at:.5,also:{'flesh-spare':[1,0],'flesh-full':[0,1],'neck-double-incr':[0,.45],'shoulder-slope':[0,.25]},young:[.15,.9]}),
 c('muscle','Muscle',['Slack','Strong'],'body.muscle',{lo:0,hi:1,at:.5,also:{'neck-strong':[0,.8]},young:[.3,.65]}),
 c('size','Size of the body beside the head',['Small body','Large body'],{'body-size':1},{young:YOUNG}),
 c('shoulders','Width of the shoulders',['Narrow','Broad'],{'shoulder-width':1},{lo:-.9,young:YOUNG}),
 c('slope','Line of the shoulders',['Square','Sloping'],{'shoulder-slope':1},{lo:-.9,young:YOUNG}),
 c('forward','Set of the shoulders',['Drawn back','Rolled forward'],{'shoulder-forward':1},{lo:-.8,hi:.9,young:[-.4,.4]}),
 c('uneven','One shoulder higher',['Right','Left'],{'asymm-trunk-1':1},{lo:-.8,hi:.8,young:YOUNG}),
 c('back','Back',['Very straight','Bent'],{'back-round':1},{lo:-.45,hi:1,young:[-.3,.35]}),
 c('chest','Depth of the chest',['Flat','Deep'],{'torso-scale-depth':1},{lo:-.6,hi:.7,young:[-.3,.3]}),
 c('breadth','Breadth of the chest',['Narrow','Broad'],{'chest-breadth':1},{lo:-.8,hi:.9,young:[-.4,.4]}),
 c('taper','From shoulder to waist',['Straight','Tapering'],{'torso-vshape':1},{lo:-.7,hi:.8,young:[-.2,.2]}),
 c('trunk','Length of the trunk',['Short','Long'],{'trunk-length':1},{lo:-.8,hi:.8,young:[-.4,.4]}),
 c('waist','Waist',['Slim','Thick'],{'waist-size':1},{lo:-.8,hi:1,young:[-.4,.5]}),
 c('belly','Belly',['Flat','Round'],{'belly-size':1},{young:[-.4,.5]}),
 c('hips','Hips',['Narrow','Broad'],{'hip-size':1},{lo:-.7,hi:.9,young:[-.3,.3]}),
 c('thighs','Thighs',['Slender','Full'],{'thigh-size':1},{lo:-.8,hi:.9,from:18,bare:true}),
 c('bust','Bust under the clothes',['Small','Full'],'body.bust',{from:18,sex:'F'}),
 one('bones','Collar bones',['Hidden','Clear'],'skin.collar',{from:14})],
[['average','Average',{}],
 ['very-thin','Very thin',{weight:-.1,muscle:.2,shoulders:-.2,bones:.9}],
 ['thin','Thin',{weight:.14,muscle:.35,shoulders:-.12,bones:.6}],
 ['slight','Slight',{weight:.28,muscle:.35,shoulders:-.45,slope:.3,size:-.2}],
 ['lean','Lean and strong',{weight:.26,muscle:.85,shoulders:.2,taper:.35,bones:.5}],
 ['muscular','Muscular',{weight:.66,muscle:1,shoulders:.45,slope:.25,taper:.55,chest:.2}],
 ['stocky','Stocky',{weight:.82,muscle:.75,shoulders:.35,slope:-.15,size:-.1,chest:.35,'neck/length':-.45,'neck/width':.35}],
 ['full','Full',{weight:.72,muscle:.45}],
 ['belly','With a belly',{weight:.74,muscle:.4,belly:.6,waist:.25}],
 ['broad-hips','Broad hips',{weight:.6,muscle:.45,hips:.65,waist:-.2,shoulders:-.15}],
 ['heavy','Heavy',{weight:.95,muscle:.45,shoulders:.1,slope:.2}],
 ['very-heavy','Very heavy',{weight:1.3,muscle:.4,shoulders:.15,slope:.25,chest:.3,'neck/length':-.3}],
 ['broad','Broad shoulders',{shoulders:.8,slope:-.25}],
 ['narrow','Narrow shoulders',{shoulders:-.75}],
 ['sloping','Sloping shoulders',{slope:.9,shoulders:-.15}],
 ['square','Square shoulders',{slope:-.8,shoulders:.2}],
 ['long-neck','Long neck, small shoulders',{shoulders:-.3,slope:.45,'neck/length':.8,'neck/width':-.3,'neck/depth':-.2}],
 ['bent','Bent',{back:.85,forward:.55,weight:.32,muscle:.25,shoulders:-.2,'neck/forward':.2}],
 ['thin-old','Thin with age',{weight:.14,muscle:.15,back:.35,forward:.25},{from:62}],
 ['heavy-old','Heavy with age',{weight:.92,muscle:.3,belly:.35,forward:.2},{from:55}],
 ['upright','Very upright',{back:-.45,forward:-.6}],
 ['small','Small in all',{size:-.6,shoulders:-.15}],
 ['short-stature','Short stature, large head',{size:-1,shoulders:.25,muscle:.6,weight:.62,'neck/length':-.45,'forehead/round':.55,'nose/root':-.4,'nose/saddle':.5}],
 ['tall','Tall and long',{size:.7,weight:.38,'neck/length':.35}],
 ['full-bust','Full bust',{bust:.9,weight:.62},{from:18,sex:'F'}],
 ['small-bust','Small bust',{bust:-.8,weight:.4},{from:18,sex:'F'}],
 ['growing','Growing fast',{weight:.24,muscle:.35,shoulders:-.3,forward:.3,'neck/length':.3,'neck/width':-.25},{from:12,to:19}],
 ['sturdy-child','Sturdy child',{weight:.75},{to:13}],['heavy-child','Heavy child',{weight:.9,belly:.2},{to:13}],['thin-child','Thin child',{weight:.25},{to:13}],['lanky','Long and lanky',{weight:.22,trunk:.35,shoulders:-.2,'neck/length':.3},{from:8,to:17}]])

group('neck','Neck',[
 c('length','Length',['Short','Long'],{'neck-scale-vert':1},{young:YOUNG}),
 c('width','Width',['Narrow','Wide'],{'neck-scale-horiz':1},{lo:-1.1,hi:1.7,young:[-.6,.7]}),
 c('depth','Depth from front to back',['Shallow','Deep'],{'neck-scale-depth':1},{lo:-1,hi:1.4,young:YOUNG}),
 c('forward','Carriage of the head',['Drawn back','Forward'],{'neck-forward':1},{lo:-.6,hi:.9,young:[-.3,.4]}),
 c('nape','Nape',['Hollow','Full'],{'neck-back-scale-depth':1},{young:YOUNG}),
 c('under-chin','Under the chin',['Taut','Double chin'],{'neck-double':1},{lo:-.8,hi:1.1,young:[-.2,.5]}),
 one('larynx','Adam\'s apple',['Smooth','Strong'],{'neck-larynx':1},{from:14}),
 one('cords','Cords and loose skin',['None','Strong'],{'x-neck-platysma':1},{hi:.55,from:18,usual:30}),
 one('throat','Swelling at the throat',['None','Large'],{'neck-throat':1}),
],
[['average','Average',{}],['long','Long',{length:.85,width:-.15}],['long-slender','Long and slender',{length:.9,width:-.7,depth:-.5}],['short','Short',{length:-.8}],
 ['short-thick','Short and thick',{length:-.85,width:1.3,depth:.8}],['thick','Thick',{width:1.4,depth:.9,nape:.4}],['thin','Thin',{width:-1,depth:-.7}],
 ['strong','Strong nape',{nape:.8,width:.8,depth:.5}],['double-chin','Double chin',{'under-chin':1,width:.2}],['taut','Taut under the chin',{'under-chin':-.7}],
 ['apple','Clear Adam\'s apple',{larynx:.85,width:-.2},{from:16}],['forward','Carried forward',{forward:.75}],['drawn-back','Drawn back',{forward:-.55,'under-chin':.35}],
 ['corded','Corded, of old age',{cords:.5,width:-.45,'under-chin':.3},{from:30}],['throat','Swollen throat',{throat:.8}]])

/* The arms beside what is ordinary for this body: its weight, strength, age and height say that already (engine/figure-arms.js). */
group('arms','Arms',[
 c('upper','Length of the upper arm',['Short','Long'],'body.arms.upper',{young:YOUNG}),
 c('lower','Length of the forearm',['Short','Long'],'body.arms.lower',{young:YOUNG}),
 c('girth','Girth of the upper arm',['Thin','Thick'],'body.arms.girth',{young:YOUNG}),
 c('forearm','Girth of the forearm',['Thin','Thick'],'body.arms.foregirth',{young:YOUNG}),
 c('strength','Strength of the arms',['Slack','Strong'],'body.arms.strength',{young:[-.4,.3]}),
 c('wrists','Wrists',['Fine','Broad'],'body.arms.wrists',{young:YOUNG})],
[['average','Average',{}],['long','Long',{upper:.8,lower:.8}],['short','Short',{upper:-.8,lower:-.8}],['thin','Thin',{girth:-.9,forearm:-.8,wrists:-.6}],['full','Full',{girth:.9,forearm:.5}],
 ['worked','Strong from work',{strength:.9,forearm:.7,wrists:.5}],['slack','Slack',{strength:-.9,girth:.2}],['fine','Fine wrists',{wrists:-.9,forearm:-.3}]])

group('hands','Hands',[
 c('size','Size of the hands',['Small','Large'],'body.hands',{lo:.84,hi:1.18,at:1,young:[.92,1.08]}),
 c('fingers','Length of the fingers',['Short','Long'],'body.fingers.long',{young:YOUNG}),
 c('thick','Thickness of the fingers',['Thin','Thick'],'body.fingers.thick',{young:YOUNG})],
[['average','Average',{}],['large','Large',{size:1.12,thick:.3}],['small','Small',{size:.89}],['slender','Long and slender',{fingers:.8,thick:-.7}],['broad','Broad, with short fingers',{fingers:-.7,thick:.8}]])

group('head','Head',[
 c('width','Width',['Narrow','Wide'],{'head-scale-horiz':1},{lo:-.8,hi:.8,young:YOUNG}),
 c('height','Height',['Low','High'],{'head-scale-vert':1},{lo:-.8,hi:.8,young:YOUNG}),
 c('depth','Length from front to back',['Short','Long'],{'head-scale-depth':1},{lo:-.8,hi:.8,young:YOUNG}),
 c('back','Back of the head',['Flat','Full'],{'head-back-scale-depth':1},{young:YOUNG}),
 c('crown','Crown',['Flat','High'],{'skull-crown':1},{lo:-.5,hi:.7,young:YOUNG}),
 c('broad','Breadth above the ears',['Narrow','Broad'],{'skull-wide':1},{lo:-1.2,hi:1.9,young:[-.8,1.9]}),one('leant','Crown shaped in the cradle',['Not','Leaning far back'],{'head-slope':1}),
 c('taper','Top of the head',['Broad','Pointed'],{'skull-point':1},{lo:-.35,hi:.6,young:[-.35,.5]}),
 c('back-high','Where the back is fullest',['Low','High'],{'skull-back-high':1},{lo:-.5,hi:.7,young:YOUNG}),
 c('drawn','Skull drawn up and back',['Low','Drawn out'],{'forehead-nubian':1},{lo:-.25,hi:.4,young:[-.15,.2]}),
 one('oval','Oval',['Not','Oval'],{'head-oval':1}),
 one('round','Round',['Not','Round'],{'head-round':1}),
 one('square','Square',['Not','Square'],{'head-square':1},{hi:.9,young:[0,.4]}),
 one('oblong','Oblong',['Not','Oblong'],{'head-rectangular':1},{hi:.9,young:[0,.4]}),
 one('heart','Broad brow, narrow chin',['Not','Heart-shaped'],{'head-invertedtriangular':1},{young:[0,.6]}),
 one('pear','Narrow brow, broad jaw',['Not','Pear-shaped'],{'head-triangular':1},{hi:.9,young:[0,.4]}),
 one('diamond','Broad cheekbones, narrow brow and chin',['Not','Diamond-shaped'],{'head-diamond':1},{young:[0,.5]}),
 c('flesh','Flesh on the face',['Lean','Fleshy'],{'head-fat':1},{young:YOUNG}),
 c('sag','Firmness',['Firm','Sagging'],{'head-age':1},{lo:-.6,hi:1,from:14}),
 one('base-a','First base head',['None','All'],'body.bones.0'),one('base-b','Second base head',['None','All'],'body.bones.1'),one('base-c','Third base head',['None','All'],'body.bones.2',{at:1})],
[['average','Average',{}],['oval','Oval',{oval:.8}],['round','Round',{round:.85,width:.15,height:-.15}],['long','Long',{height:.45,width:-.35,oval:.3}],['broad','Broad',{width:.55,height:-.2}],
 ['narrow','Narrow',{width:-.6}],['square','Square',{square:.75,width:.15}],['oblong','Oblong',{oblong:.75,height:.25}],['heart','Heart-shaped',{heart:.8}],['pear','Pear-shaped',{pear:.75}],
 ['diamond','Diamond-shaped',{diamond:.85}],['small','Small',{width:-.5,height:-.5,depth:-.5}],['large','Large',{width:.5,height:.5,depth:.5}],['high-crown','High crown',{crown:.65}],['flat-crown','Flat crown',{crown:-.45,taper:-.2}],
 ['pointed','High and narrow at the top',{crown:.45,taper:.5}],['long-skull','Long from front to back',{depth:.55,back:.7,width:-.2}],['flat-back','Flat at the back',{back:-.9,depth:-.3,width:.2}],['leant','Shaped in the cradle, leaning back',{leant:.6}]])

group('forehead','Forehead and hairline',[
 c('height','Height of the forehead',['Low','High'],{'forehead-scale-vert':1},{lo:-.5,hi:.5,young:[-.3,.4]}),
 c('slope','Slope',['Upright','Sloping back'],{'forehead-trans-forward/backward':1},{lo:-.8,hi:1,young:YOUNG}),
 c('round','Bulge',['Flat','Rounded'],{'forehead-round':1},{lo:-.6,hi:1,young:[-.4,.8]}),
 c('temples','Temples',['Hollow','Full'],{'forehead-temple':1},{young:YOUNG}),
 c('ridge','Ridge of the brows',['Smooth','Strong'],{'eyebrows-trans-backward/forward':1},{lo:-.8,hi:.45,young:[-.5,.3]}),
 c('brow-height','Height of the brows',['Low','High'],{'eyebrows-trans-down/up':1},{young:YOUNG}),
 c('brow-angle','Bone over the eyes',['Falling outwards','Rising outwards'],{'eyebrows-angle':1},{lo:-.8,hi:.8,young:YOUNG}),
 one('hairline','Hairline',['Low','High'],'hair.high',{at:.06,young:[0,.18]}),
 one('hair-temples','Hair at the temples',['Full','Receding'],'hair.temples',{at:.07,from:16})],
[['average','Average',{}],['high','High',{height:.4,hairline:.3}],['low','Low',{height:-.4,hairline:0}],['broad','Broad and upright',{temples:.7,slope:-.5}],['narrow','Narrow',{temples:-.8}],
 ['round','Rounded',{round:.8,slope:-.4}],['flat','Flat',{round:-.55}],['sloping','Sloping back',{slope:.85,ridge:.3}],['ridge','Strong ridge over the eyes',{ridge:.45,'brow-height':-.3}],['smooth','Smooth, without a ridge',{ridge:-.8}],
 ['low-hairline','Low hairline',{hairline:0,'hair-temples':0}],['high-hairline','High hairline',{hairline:.5}],['receding','Receding at the temples',{hairline:.22,'hair-temples':.75},{from:18}],['far-receding','Far back',{hairline:.75,'hair-temples':1},{from:18}]])

group('cheeks','Cheeks',[
 c('bones','Cheekbones',['Flat','Strong'],{'cheek-bones':1},{pair:true,young:YOUNG}),
 c('arch','Breadth at the cheekbones',['Narrow','Broad'],{'cheek-wide':1},{lo:-.9,hi:1.2,young:YOUNG}),c('front','Bone under the eyes',['Set back','Forward'],{'cheek-front':1},{lo:-.8,young:YOUNG}),
 c('height','Height of the cheekbones',['Low','High'],{'cheek-trans':1},{pair:true,lo:-.8,hi:1,young:YOUNG}),
 c('fullness','Fullness',['Lean','Full'],{'cheek-volume':1},{pair:true,young:[-.4,1]}),
 c('hollow','Beside the mouth',['Hollow','Full'],{'cheek-inner':1},{pair:true,young:[-.3,.8]}),
 one('folds','Folds from nose to mouth',['Smooth','Marked'],{'mouth-laugh-lines-in':1},{young:[0,.2]}),
 one('dimples','Dimples',['None','Deep'],'skin.dimples')],
[['average','Average',{}],['high','High cheekbones',{bones:.75,height:.7}],['strong','Broad, strong cheekbones',{bones:1}],['flat','Flat',{bones:-.7,fullness:-.2}],['full','Full',{fullness:.8,hollow:.5}],['round','Round as apples',{fullness:1,height:.35,hollow:.6}],
 ['lean','Lean',{fullness:-.7,hollow:-.5}],['hollow','Hollow',{fullness:-1,hollow:-1,bones:.5}],['low','Low and heavy',{height:-.7,fullness:.5}],['dimpled','Dimpled',{dimples:.8,fullness:.25}]])

group('jaw','Jaw and chin',[
 c('width','Width of the jaw',['Narrow','Broad'],{'jaw-width':1},{pair:true,lo:-.8,hi:.9,young:YOUNG}),
 c('corner','Corner of the jaw',['Soft','Square'],{'chin-bones':1},{young:[-1,.3]}),
 c('corner-height','Where the corner lies',['High','Low'],{'jaw-angle':1},{pair:true,lo:-.8,hi:.8,young:YOUNG}),
 c('chin-height','Height of the chin',['Short','Long'],{'chin-height':1},{hi:.85,young:[-.8,.4]}),
 c('chin-width','Width of the chin',['Narrow','Broad'],{'chin-width':1},{young:[-.8,.4]}),
 c('chin-forward','Chin seen from the side',['Set back','Forward'],{'chin-prominent':1},{young:[-.7,.4]}),
 c('bite','Lower jaw',['Set back','Forward'],{'chin-prognathism':1},{lo:-.7,hi:.9,young:YOUNG}),
 one('point','Point of the chin',['Rounded','Pointed'],{'chin-triangle':1}),
 c('cleft','Middle of the chin',['Full','Cleft'],{'chin-cleft':1},{lo:-.6,hi:1}),
 one('dimple','Dimple in the chin',['None','Deep'],'skin.chinDimple'),
 c('jowls','Line of the jaw',['Clean','Jowls'],{'chin-jaw-drop':1},{lo:-.7,hi:1,from:14})],
[['average','Average',{}],['strong','Strong jaw',{width:.45,corner:.6,'chin-width':.3}],['square','Square',{width:.6,corner:.9,'chin-width':.7}],['narrow','Narrow',{width:-.6,corner:-.5,'chin-width':-.4}],['pointed','Pointed chin',{point:.9,'chin-width':-.6,width:-.2}],
 ['round','Round chin',{corner:-.6,'chin-width':.25,'chin-height':-.3}],['long','Long chin',{'chin-height':.75}],['short','Short chin',{'chin-height':-.8}],['receding','Receding chin',{'chin-forward':-.9,bite:-.4}],['forward','Forward chin',{'chin-forward':.85}],
 ['lower-jaw','Forward lower jaw',{bite:.8,'chin-forward':.3}],['cleft','Cleft chin',{cleft:.95,'chin-width':.2}],['dimple','Dimpled chin',{dimple:.85}],['broad','Broad chin',{'chin-width':.9}],['jowls','Jowls',{jowls:.95,width:.25,'neck/under-chin':.5},{from:18}],['soft','Soft line',{corner:-.7,jowls:.25,'neck/under-chin':.35}]])

group('nose','Nose',[
 c('length','Length',['Short','Long'],{'nose-scale-vert':1},{young:[-.6,.4]}),
 c('width','Width',['Narrow','Wide'],{'nose-scale-horiz':1},{lo:-.7,hi:.9,young:YOUNG}),
 c('stand','How far it stands out',['Flat','Prominent'],{'nose-scale-depth':1},{lo:-.9,hi:1,young:[-.6,.4]}),
 c('size','Fullness',['Fine','Fleshy'],{'nose-volume':1},{lo:-.5,young:YOUNG}),
 c('bridge','Width of the bridge',['Narrow','Broad'],{'nose-width1':1},{young:YOUNG}),
 c('back','Width of the back of the nose',['Narrow','Broad'],{'nose-width2':1},{young:YOUNG}),
 c('wings','Width across the wings',['Narrow','Broad'],{'nose-width3':1},{lo:-.7,hi:1,young:[-.6,.6]}),
 c('root','Root of the nose',['Deep-set','High'],{'nose-greek':1},{lo:-.9,hi:1.6,young:[-.8,.5]}),
 c('hump','Hump',['Hollow','Humped'],{'nose-hump':1},{lo:-1,hi:1,mid:.25,young:[-.8,.3]}),
 c('curve','Line of the back',['Curving in','Arched'],{'nose-curve':1},{young:[-1,.4]}),
 one('saddle','Sunken bridge',['None','Deep'],{'nose-saddle':1},{young:[0,.7]}),
 c('tip','Tip',['Drooping','Turned up'],{'nose-point':1},{hi:1.5,mid:.72,young:[-.3,1.2]}),
 c('tip-width','Width of the tip',['Fine','Broad'],{'nose-point-width':1},{lo:-.7,young:YOUNG}),
 one('bulb','Bulb at the tip',['None','Round'],{'nose-bulb':1},{young:[0,.5]}),
 c('base','Base of the nose',['Low','High'],{'nose-base':1},{lo:-.8,hi:.8,young:[-.3,.8]}),
 c('nostrils','Nostrils',['Narrow','Wide'],{'nose-nostrils-width':1},{lo:-.9,hi:1,young:YOUNG}),
 c('nostril-angle','Slant of the nostrils',['Down','Up'],{'nose-nostrils-angle':1},{lo:-.7,hi:.9,young:YOUNG}),
 c('flare','Flare of the wings',['Close','Flared'],{'nose-flaring':1},{lo:-.8,hi:1,young:YOUNG}),
 c('partition','Skin between the nostrils',['Hidden','Showing'],{'nose-septumangle':1},{young:YOUNG}),
 c('place','Place on the face',['Low','High'],{'nose-trans-down/up':1},{lo:-.6,hi:.6,young:[-.3,.3]}),
 c('crook','Bend to one side',['Right','Left'],{'nose-crook':1},{young:[-.4,.4]}),
 c('lean','Leaning to one side',['Right','Left'],{'nose-lean':1},{lo:-.8,hi:.8,young:[-.3,.3]})],
[['average','Average',{}],
 ['straight','Straight',{hump:.1,root:.35,curve:0,length:.15}],['high-bridge','High bridge',{root:1.2,stand:.4,bridge:-.1}],['low-bridge','Low bridge',{root:-.6,stand:-.55,saddle:.35,width:.2}],['broad','Broad',{width:.55,wings:.6,'tip-width':.4,back:.3}],
 ['narrow','Narrow',{width:-.55,wings:-.55,bridge:-.5,back:-.5}],['button','Button',{length:-.75,stand:-.35,tip:.55,'tip-width':.4,bulb:.35,saddle:.3,wings:-.2}],['snub','Snub',{length:-.5,tip:1.3,curve:-.6,partition:.3,base:.35}],['long','Long',{length:.9,base:-.15}],
 ['long-fine','Long and fine',{length:.75,width:-.45,wings:-.5,'tip-width':-.5,size:-.4}],['hooked','Hooked',{hump:.7,curve:.7,tip:-.9,length:.35,stand:.4}],['humped','Humped',{hump:.95,stand:.25}],['arched','Arched',{curve:.95,hump:.3,stand:.4,root:.5}],
 ['bulbous','Bulbous',{bulb:1,'tip-width':.6,size:.5,wings:.25}],['flared','Flared',{flare:.95,nostrils:.6,wings:.35}],['hollow','Hollow back',{hump:-.8,curve:-.7,tip:.35}],['saddle','Sunken bridge',{saddle:1,root:-.3}],['pointed','Pointed',{'tip-width':-.7,stand:.55,size:-.45}],
 ['drooping','Drooping tip',{tip:-1,length:.4,partition:.4}],['large','Large',{length:.55,width:.3,stand:.75,size:.5,hump:.3}],['small','Small',{length:-.5,width:-.35,stand:-.4,size:-.3}],['fleshy','Fleshy',{size:1,'tip-width':.6,wings:.45,bulb:.4}],
 ['wide-flat','Wide and flat',{width:.75,wings:.75,stand:-.8,root:-.5,'tip-width':.5}],['wide-high','Wide and prominent',{width:.5,wings:.6,stand:.6,root:.4}],['broken','Broken once',{crook:.9,hump:.45,lean:-.25,back:.35}],['crooked','Crooked',{crook:-.7,lean:.4}],['leaning','Leaning',{lean:.7}]])

group('mouth','Mouth',[
 c('width','Width',['Small','Wide'],{'mouth-scale-horiz':1},{lo:-.9,hi:1,young:YOUNG}),
 c('height','Height of both lips',['Thin','Full'],{'mouth-scale-vert':1},{lo:-.8,hi:.9,young:YOUNG}),
 c('stand','How far it stands out',['Set back','Forward'],{'mouth-scale-depth':1},{lo:-.8,hi:.9,young:YOUNG}),
 c('upper','Upper lip',['Thin','Full'],{'mouth-upperlip-height':1},{young:[-.6,.7]}),
 c('lower','Lower lip',['Thin','Full'],{'mouth-lowerlip-height':1},{young:[-.6,.7]}),
 c('upper-roll','Swell of the upper lip',['Flat','Swelling'],{'mouth-upperlip-volume':1},{young:[-.6,.7]}),
 c('lower-roll','Swell of the lower lip',['Flat','Swelling'],{'mouth-lowerlip-volume':1},{mid:.3,young:[-.6,.7]}),
 c('upper-width','Width of the upper lip',['Short','Long'],{'mouth-upperlip-width':1},{lo:-.8,hi:.8,young:YOUNG}),
 c('lower-width','Width of the lower lip',['Short','Long'],{'mouth-lowerlip-width':1},{lo:-.8,hi:.8,young:YOUNG}),
 c('bow','Bow of the upper lip',['Straight','Bowed'],{'mouth-cupidsbow':1},{mid:.3}),
 c('bow-width','Width of the bow',['Narrow','Wide'],{'mouth-cupidsbow-width':1},{lo:-.8,hi:.8}),
 c('groove','Groove under the nose',['Shallow','Deep'],{'mouth-philtrum-volume':1}),
 c('corners','Corners',['Down','Up'],{'mouth-angles':1},{lo:-.8,hi:.8}),
 c('place','Place between nose and chin',['Low','High'],{'mouth-trans-down/up':1},{lo:-.6,hi:.6,young:[-.3,.3]}),
 c('shift','To one side',['Right','Left'],{'asym-mouth-2':1})],
[['average','Average',{}],['small','Small',{width:-.7}],['wide','Wide',{width:.8}],['full','Full lips',{upper:.6,lower:.6,'upper-roll':.55,'lower-roll':.55,height:.3}],['very-full','Very full lips',{upper:.85,lower:.85,'upper-roll':.85,'lower-roll':.85,height:.55,stand:.3}],
 ['thin','Thin lips',{upper:-.7,lower:-.7,'upper-roll':-.5,'lower-roll':-.5,height:-.4}],['narrow-line','A narrow line',{upper:-1,lower:-1,'upper-roll':-.8,'lower-roll':-.8,height:-.7}],['bow','Deep bow',{bow:.95,upper:.35,'bow-width':-.3}],
 ['straight','Straight upper edge',{bow:-.9}],['full-lower','Full lower lip',{lower:.75,'lower-roll':.7,upper:-.35}],['full-upper','Full upper lip',{upper:.75,'upper-roll':.75,lower:-.3}],['corners-up','Corners up',{corners:.7}],['corners-down','Corners down',{corners:-.7}],
 ['forward','Forward',{stand:.85,'upper-roll':.3,'lower-roll':.3}],['set-back','Set back',{stand:-.7}],['heart','Short and curved',{width:-.55,bow:.8,upper:.45,lower:.5,'lower-width':-.5}]])

group('eyes','Eyes',[
 c('size','Size',['Small','Large'],{'eye-scale':1},{pair:true,lo:-.8,hi:1}),
 c('apart','Distance between the eyes',['Close','Wide apart'],{'eye-trans-in/out':1},{lo:-.9,hi:.9,young:YOUNG}),
 c('rims','Outer rims of the eyes',['Set back','Forward'],{'face-flat':1},{lo:-.8,young:YOUNG}),
 c('height','Height on the face',['Low','High'],{'eye-trans-down/up':1},{pair:true,lo:-.6,hi:.6,young:[-.3,.3]}),
 c('open','Height of the opening',['Narrow','Tall'],'eyes.tall',P),
 one('lid','How far the lids open',['Wide','Heavy'],'eyes.lid',{at:.5,pair:true}),
 c('outer','Outer corner',['Down','Up'],{'eye-corner2':1.5},P),
 c('inner','Inner corner',['Down','Up'],{'eye-corner1':1},{pair:true,lo:-.8,hi:.8}),
 one('sag','Outer end of the lid sinks',['Level','Sunk'],'eyes.sag',P),
 c('deep','Depth of the eye',['Deep-set','Standing out'],'eyes.bulge',{pair:true,also:{'eye-push1':[-.6,.5]},young:[-.4,.5]}),
 one('crease','Fold line of the upper lid',['None','Deep'],'eyes.crease',{at:.85,pair:true}),
 c('fold','Height of the fold line',['Low','High'],'eyes.creaseHigh',P),
 one('fold-full','Skin hanging over the lid',['None','Heavy'],'eyes.fold',P),
 c('hollow','Between lid and brow',['Hollow','Full'],{'eye-eyefold-concave/convex':1},{pair:true,young:[-.3,1]}),
 c('fold-slant','Slant of the upper lid',['Down outside','Up outside'],{'eye-eyefold-angle':1},{pair:true,young:[-.4,1]}),
 one('inner-fold','Fold over the inner corner',['Open','Covered'],'eyes.inner',P),
 one('bags','Fullness under the eye',['Smooth','Heavy'],'eyes.bag',{pair:true,also:{'eye-bag-decr/incr':[0,.6]},young:[0,.3]}),
 one('iris','Size of the iris',['Small','Large'],'eyes.size',{lo:.85,hi:1.15,at:1,pair:true})],
[['average','Average',{}],['almond','Almond',{outer:.45,inner:-.2,open:-.15}],['round','Round',{open:.85,size:.2,lid:.4}],['narrow','Narrow',{open:-.75,lid:.6}],['large','Large',{size:.9,open:.25}],['small','Small',{size:-.75}],
 ['wide-set','Wide apart',{apart:.8}],['close-set','Close together',{apart:-.75}],['deep-set','Deep-set',{deep:-.9,hollow:-.6}],['prominent','Standing out',{deep:.9,size:.35,lid:.35}],['rising','Outer corners up',{outer:.9,inner:-.25}],['falling','Outer corners down',{outer:-.8,sag:.6,'fold-slant':-.6}],
 ['hooded','Skin over the lid',{'fold-full':.9,fold:-.4,lid:.6}],['no-crease','Smooth upper lid',{crease:0,hollow:.7}],['inner-fold','Covered inner corner',{'inner-fold':1,crease:.4,fold:-.5,hollow:.5}],['heavy','Heavy lids',{lid:.92}],['wide-open','Wide open',{lid:.05,open:.2}],
 ['high-fold','High fold line',{fold:.9,crease:1,hollow:-.4}],['bags','With bags',{bags:.9,lid:.6}],['long','Long and level',{size:.35,open:-.5,outer:.15}]])

group('ears','Ears',[
 c('size','Size',['Small','Large'],{'ear-scale':1},P),
 c('height','Height',['Short','Tall'],{'ear-scale-vert':1},{...P,lo:-.8,hi:1}),
 c('depth','Width',['Narrow','Wide'],{'ear-scale-depth':1},{...P,lo:-.8,hi:1}),
 c('out','How far they stand out',['Close','Standing out'],{'ear-wing':1},{...P,lo:-.85}),
 c('rim','Rim',['Flat','Standing up'],{'ear-flap':1},{...P,lo:-.8,hi:.6}),
 c('lobe','Lobe',['Small','Large'],{'ear-lobe':1},P),
 one('lobe-long','Length of the lobe',['Short','Long'],{'ear-lobe-long':1},{...P,lo:-.3,young:[-.3,.4]}),
 one('lobe-joined','Edge of the lobe',['Free','Joined to the cheek'],{'ear-lobe-joined':1},P),
 c('tilt','Tilt',['Backward','Forward'],{'ear-rot':1},{...P,lo:-.9,hi:.9}),
 c('place','Height on the head',['Low','High'],{'ear-trans-down/up':1},{...P,lo:-.5,hi:.6}),
 c('back','Place',['Further back','Further forward'],{'ear-trans-backward/forward':1},{...P,lo:-.7,hi:.7}),
 one('pointed','Pointed at the top',['Round','Pointed'],{'ear-shape-pointed':1},{...P,hi:.6}),
 one('round','Round outline',['Not','Round'],{'ear-shape-round':1},P),
 one('square','Square outline',['Not','Square'],{'ear-shape-square':1},P),
 one('triangle','Narrowing downwards',['Not','Triangular'],{'ear-shape-triangle':1},{...P,hi:.8}),
 one('tubercle','Small point on the rim',['None','Clear'],{'ear-tubercle':1},P),
 one('folded','Folded over at the top',['Upright','Folded'],{'ear-fold':1},P),
 one('swollen','Thickened and lumpy',['Smooth','Lumpy'],{'ear-lumps':1},{...P,from:14}),
 one('missing','Missing',['Whole','Missing'],{'ear-gone':1},P)],
[['average','Average',{}],['free-lobe','Free lobe',{lobe:.6}],['joined-lobe','Joined lobe',{'lobe-joined':.95,lobe:-.5}],['long-lobe','Long lobe',{'lobe-long':.9,lobe:.8}],['large','Large',{size:.9,height:.2}],['small','Small',{size:-.8}],['out','Standing out',{out:.95}],['close','Close to the head',{out:-.8}],
 ['tubercle','Small point on the rim',{tubercle:1}],['pointed','Pointed',{pointed:.55}],['round','Round',{round:.9,lobe:.2}],['square','Square',{square:.9}],['triangle','Narrow at the lobe',{triangle:.75,lobe:-.6}],['long','Long and narrow',{height:.85,depth:-.5,lobe:.4}],['folded','Folded over',{folded:.85}],
 ['swollen','Thickened by blows',{swollen:.9},{from:14}],['one-missing','One missing',{'missing@l':1}]])

group('expression','Expression',[
 c('smile','Smile',['None','Broad'],{'x-mouth-corner-puller':1},{lo:0,hi:.85,also:{'cheek-smile':[0,.9],'x-eye-left-slit':[0,.12],'x-eye-right-slit':[0,.12]}}),
 c('corners','Corners of the mouth',['Firm','Light'],'warm',{at:.2}),
 c('corner','One corner higher',['Lower','Higher'],{'mouth-lift':1},{pair:true,lo:-.6}),
 one('lip-up','Upper lip lifted',['Easy','Teeth showing'],{'x-lip-lift':1}),
 one('wide','Mouth drawn wide',['Easy','Wide'],{'x-mouth-retraction':1},{hi:.9}),
 one('lip-down','Lower lip drawn down',['Easy','Lower teeth showing'],{'x-mouth-depression-retraction':1},{hi:.8}),
 one('cheeks','Cheeks raised',['Easy','Raised'],{'cheek-raise':1},{pair:true}),
 one('pressed','Lips pressed together',['Easy','Pressed'],{'x-mouth-compression':1},{hi:.9}),
 one('pursed','Lips pursed',['Easy','Pursed'],{'x-mouth-pursing':1},{hi:.6}),
 one('forward','Lips pushed out',['Easy','Pouting'],{'x-mouth-protusion':1},{hi:.6}),
 one('sad','Mouth drawn down',['Easy','Drawn down'],{'x-mouth-depression':1},{hi:.7}),
 one('open','Mouth open',['Closed','Open'],{'x-mouth-open':1},{hi:.6}),
 one('frown','Brows drawn down',['Easy','Drawn down'],{'x-eyebrows-*-down':1},{pair:true}),
 one('raise','Brows raised',['Easy','Raised'],{'x-eyebrows-*-up':1},{pair:true}),
 one('worry','Inner ends of the brows raised',['Easy','Raised'],{'x-eyebrows-*-inner-up':1},{pair:true}),
 one('raise-outer','Outer ends of the brows raised',['Easy','Raised'],{'x-eyebrows-*-extern-up':1},{pair:true}),
 one('squint','Eyes narrowed',['Easy','Narrowed'],'eyes.squint',{pair:true,also:{'x-eye-*-slit':[0,.5]}}),
 one('close','Eyes closing',['Open','Closed'],'eyes.shut',{pair:true}),
 one('wrinkle','Nose wrinkled',['Easy','Wrinkled'],{'x-nose-compression':1},{hi:.8}),
 one('flare','Nostrils spread',['Easy','Spread'],{'x-nose-*-dilatation':1},{pair:true}),
 one('sneer','Upper lip raised',['Easy','Raised'],{'x-nose-*-elevation':1},{pair:true,hi:.6})],
[['calm','Calm',{}],['faint-smile','Faint smile',{smile:.28,corners:.3,cheeks:.12}],['smile','Smile',{smile:.55,corners:.3,cheeks:.35}],['broad-smile','Broad smile',{smile:.85,corners:.3,cheeks:.6}],['laughing','Smile with teeth',{smile:.8,corners:.4,open:.20,'lip-up':.10,'lip-down':.30,cheeks:.7}],['closed-teeth','Smile with closed teeth',{smile:.75,corners:.3,'lip-up':.10,'lip-down':.38,open:.05,cheeks:.55}],['half-smile','Half a smile',{smile:.25,corners:.5,'corner@l':.8,'cheeks@l':.4}],['stern','Stern',{pressed:.55,frown:.45,corners:-.5}],['severe','Severe',{pressed:.8,frown:.85,sad:.2,corners:-.8}],
 ['raised-brow','One brow raised',{'raise@l':.9,'raise-outer@l':.4}],['surprised','Surprised',{raise:.9,open:.4}],['worried','Worried',{worry:.8,sad:.25}],['sad','Sad',{worry:.55,sad:.45,corners:-.5}],['doubting','Doubting',{'raise@r':.6,'frown@l':.4,pressed:.35}],
 ['pouting','Pouting',{forward:.45,sad:.2}],['tired','Tired',{close:.28,sad:.12}],['squinting','Eyes narrowed',{squint:.55,frown:.25}],['speaking','About to speak',{open:.22}]])

group('teeth','Teeth',[
 c('size','Size',['Small','Large'],'teeth.size',{lo:.75,hi:1.25,at:1}),
 c('show','Upper teeth below the lip',['Hidden','Long'],'teeth.show_mm',{lo:-3,hi:8,at:2.5}),c('tall','Height of the front teeth',['Short','Tall'],'teeth.tall_mm',{lo:7,hi:13,at:10}),c('wide','Width of the front teeth',['Narrow','Broad'],'teeth.wide_mm',{lo:6.5,hi:11,at:8.6}),
 one('gap','Gap between the front teeth',['Closed','Wide'],'teeth.gap'),
 one('spaced','Spaces between all teeth',['Closed','Wide'],'teeth.spaced'),
 one('crooked','Crooked',['Even','Crooked'],'teeth.crooked'),
 c('worn','Age of the teeth',['White','Worn and yellow'],'teeth.worn',{lo:0,at:.25}),
 one('forward','Upper teeth forward',['Straight','Forward'],'teeth.forward'),
 {id:'missing',name:'Missing teeth',kind:'teeth',path:'teeth.missing',at:[]},{id:'gold',name:'Gold teeth',kind:'teeth',path:'teeth.gold',at:[]},
 one('black','Blackened',['Own colour','Black and bright'],'teeth.black',{from:18}),
 {id:'filed',name:'Filed',kind:'choice',path:'teeth.filed',at:null,from:18,values:[[null,'Not filed'],['points','To points'],['notch','A notch in the middle'],['double','Two notches'],['corner','One corner away'],['flat','Straight and short'],['furrows','Furrows across']]},
 one('filed-deep','How deep filed',['A little','Deep'],'teeth.filed_deep',{at:.5,from:18}),{id:'filed-teeth',name:'Which are filed',kind:'teeth',path:'teeth.filed_teeth',at:[],from:18},
 {id:'inlay',name:'Stones in the teeth',kind:'choice',path:'teeth.inlay',at:null,from:18,values:[[null,'None'],['jade','Jade'],['turquoise','Turquoise'],['pyrite','Pyrite'],['hematite','Hematite'],['gold','Gold']]},{id:'inlaid',name:'Which have a stone',kind:'teeth',path:'teeth.inlaid',at:[],from:18}],
[['even','Even',{size:1,worn:.1}],['gap','Gap in the middle',{gap:.7}],['crooked','Crooked',{crooked:.8}],['worn','Worn',{worn:.8,crooked:.35,size:.9},{from:14}],['spaced','Spaced',{spaced:.7}],['forward','Forward',{forward:.8,size:1.12}],['one-missing','One missing',{missing:[12]}],['milk','Milk teeth going',{size:.78,spaced:.45,missing:[11]},{from:5,to:12}],['gold','One of gold',{gold:[12]},{from:18}],['few-left','Few left',{missing:[12,14,22,23,31,33,42],worn:.9},{from:18}],['black','Blackened',{black:1},{from:18}],['filed-points','Filed to points',{filed:'points','filed-deep':.6},{from:18}],['filed-notch','Notched',{filed:'notch','filed-deep':.5},{from:18}],['inlaid-jade','Set with jade',{inlay:'jade'},{from:18}]])

group('sides','Left and right',[
 c('mouth','Mouth higher on one side',['Right','Left'],{'asym-mouth-1':1}),
 c('brows','Brow higher on one side',['Right','Left'],{'asym-brown-1':1}),
 c('eyes','Eye higher on one side',['Right','Left'],{'asym-eye-2':1}),
 c('eyes-shift','Both eyes to one side',['Right','Left'],{'asym-eye-1':1}),
 c('lids','Outer corner of the eye higher',['Right','Left'],{'asym-eye-4':1}),
 c('nose-tip','Tip of the nose to one side',['Right','Left'],{'asym-nose-1':1}),
 c('nose-root','Root of the nose to one side',['Right','Left'],{'asym-nose-4':1}),
 c('nostrils','Wing of the nose lower',['Left','Right'],{'asym-nose-2':1}),
 c('cheeks','Cheek higher on one side',['Right','Left'],{'asym-cheek-2':1}),
 c('chin','Chin to one side',['Right','Left'],{'asym-jaw-3':1}),
 c('jaw','Corners of the jaw to one side',['Right','Left'],{'asym-jaw-1':1}),
 c('ears','Ear higher on one side',['Right','Left'],{'asym-ear-1':1}),
 c('crown','Crown to one side',['Right','Left'],{'asym-top-1':1}),
 one('droop','One half of the face without strength',['None','Full'],{'face-droop':1},{pair:true,alone:true})],
[['even','Even',{}],['slight','Slightly uneven',{mouth:.35,brows:-.3,cheeks:.25,'nose-tip':-.3}],['uneven','Uneven',{mouth:.8,brows:-.7,cheeks:.6,chin:.45,eyes:-.5,'nose-tip':.6}],['mouth','Crooked mouth',{mouth:-1,chin:-.4}],['chin','Chin to one side',{chin:.95}],['palsy-left','Left half without strength',{'droop@l':1}],['palsy-right','Right half without strength',{'droop@r':1}]])

/* ---- Skin. These sliders are words of the spec (skin, makeup), drawn by engine/skin.js and engine/face.js. ---- */
group('skin','Skin',[
 {id:'colour',name:'Colour',kind:'colour',path:'skin.col',at:'#d8a98e'},
 c('light','Lightness',['Very dark','Very pale'],null,{lo:14,hi:88,at:73,tone:0,path:'skin.col'}),
 c('strength','Strength of the colour',['Greyish','Strong'],null,{lo:2,hi:40,at:25,tone:1,path:'skin.col'}),
 c('undertone','Undertone',['Rosy','Golden'],null,{lo:15,hi:85,at:52,tone:2,path:'skin.col'}),
 one('ruddy','Blood in the cheeks',['Pale','Ruddy'],'skin.ruddy',{at:.45}),
 c('nose-red','Nose',['Pale','Red'],'skin.noseRed'),
 c('ear-red','Ears',['Pale','Red'],'skin.earRed'),
 one('weather','Sun and wind',['Sheltered','Weathered'],'skin.weather',{at:.2,young:[0,.4]}),
 one('burn','Sunburn',['None','Strong'],'skin.sunburn'),
 one('freckles','Freckles',['None','Many'],'skin.freckles'),
 c('freckle-size','Size of the freckles',['Fine','Large'],'skin.freckleSize'),
 {id:'freckle-place',name:'Where the freckles are',kind:'choice',path:'skin.freckleAt',at:'face',values:[['face','Nose, cheeks and brow'],['nose','Only over the nose'],['cheeks','Cheeks'],['all','Face, neck and shoulders']]},
 c('lips','Lips',['Pale','Deep'],'lipTone'),
 one('circles','Dark circles',['None','Strong'],'skin.circles'),
 one('veins','Broken veins',['None','Many'],'skin.veins',{from:14}),
 one('spots','Age spots',['None','Many'],'skin.spots',{from:18}),
 one('acne','Pimples',['None','Many'],'skin.acne',{from:11}),
 one('pits','Pitted skin',['Smooth','Pitted'],'skin.pits'),
 c('shine','Shine',['Dry','Shining'],'skin.shine'),
 one('pores','Pores',['Fine','Large'],'skin.pores',{at:.5}),
 one('nevi','Moles and beauty marks',['None','Many'],'skin.nevi',{at:.5}),
 one('blood','Blood in ears, hands and elbows',['Pale','Red'],'skin.blood',{at:.5}),
 one('vessels','Veins that shine through',['None','Clear'],'skin.vessels',{at:.2}),
 one('sun','Paler where clothes were',['Even','Clear edge'],'skin.sun',{from:18,bare:true}),
 one('body-hair','Hair on arms, hands and legs',['None','Thick'],'skin.bodyHair',{at:.55,her:.16,from:13}),
 c('areola-tone','Colour of the areolas',['Light','Dark'],'skin.areolaTone',{from:18,bare:true}),
 c('areola-size','Size of the areolas',['Small','Large'],'skin.areolaSize',{from:18,bare:true}),
 c('areola-form','Form of the areolas',['Flat','Raised'],'skin.areolaForm',{from:18,bare:true}),
 one('stubble','Shadow of a shaved beard',['None','Strong'],'skin.stubble',{at:.4,her:0,from:17}),
 one('patches','Patches without colour',['None','Large'],'skin.patches'),
 one('patches-even','The patches on both sides',['Uneven','Mirrored'],'skin.patchesEven',{at:.7})],
[['average','As the colour is',{}],['clear','Clear',{freckles:0,veins:0,spots:0,acne:0,pits:0,weather:0,ruddy:.35,pores:.2,nevi:.1,vessels:.05}],['freckled','Freckled',{freckles:.75}],['freckled-all','Freckled all over',{freckles:1,'freckle-place':'all','freckle-size':.3}],['ruddy','Ruddy',{ruddy:.95,'nose-red':.3,'ear-red':.3}],['pale','Pale',{ruddy:.05,lips:-.6}],
 ['weathered','Weathered',{weather:.9,veins:.4}],['sunburnt','Sunburnt',{burn:.8}],['tired','Tired',{circles:.8,ruddy:.15}],['pitted','Pitted',{pits:.8}],['pimpled','Pimpled',{acne:.7},{from:11}],['patches','Patches without colour',{patches:.55}],['patches-large','Large patches without colour',{patches:.95,'patches-even':.9}],
 ['albinism','Without pigment',{colour:'#efd3c6',ruddy:.55,freckles:0,spots:0,lips:-.1},{spec:{'hair.col':'#efe6d2','brows.col':'#e9dcc4','eyes.iris':'#a9b3bd'}}]])

const LINES=[['brow','Across the forehead'],['frown','Between the brows'],['eyes','Beside the eyes'],['under','Under the eyes'],['nose','From nose to mouth'],['mouth','From mouth to chin'],['lips','Above the lips'],['cheeks','Down the cheeks'],['jowls','Along the jaw'],['neck','Round the neck'],['net','Fine net all over']]
group('lines','Lines and wrinkles',[
 c('all','All together, beside the age',['None','Twice'],'skin.wrinkles',{lo:0,hi:2,at:1,from:18}),
 ...LINES.map(([id,name])=>c(id,name,['Smoother','Deeper'],'skin.lines.'+id,{from:14}))],
[['average','As the age',{}],['smooth','Smoother than the age',{all:.35},{from:18}],['deep','Deeper than the age',{all:1.7},{from:18}],['laughing','Lines of laughter',{eyes:.9,nose:.5},{from:18}],['thinking','Lines of thought',{brow:.9,frown:.7},{from:18}],['furrowed','Furrowed',{brow:.8,frown:.6,eyes:.6,nose:.8,mouth:.6,cheeks:.6,under:.5},{from:18}]])

/* Marks one places oneself: spec.skin.marks = [{kind, at:[x, y], ...}] on the standard head as seen from the front (x + to the sitter's left -.70...70, y 5.1..8.3; PLACES has the usual ones; on a bare chest also lower: x -2.6..2.6, y 3.2..5.1),
   or {around: angle from the front in radians, + to the left, y} for the side of the head and the nape. Sizes in cm. */
const PLACES=[['forehead','Forehead',[.0,7.78]],['temple-l','Left temple',[.56,7.50]],['temple-r','Right temple',[-.56,7.50]],['brow-l','Over the left brow',[.34,7.60]],['brow-r','Over the right brow',[-.34,7.60]],['cheek-l','Left cheek',[.44,6.92]],['cheek-r','Right cheek',[-.44,6.92]],['cheekbone-l','Left cheekbone',[.50,7.10]],['cheekbone-r','Right cheekbone',[-.50,7.10]],
 ['nose','Nose',[.0,7.02]],['nose-l','Left of the nose',[.17,6.98]],['nose-r','Right of the nose',[-.17,6.98]],['lip-l','Over the lip, left',[.17,6.76]],['lip-r','Over the lip, right',[-.17,6.76]],['mouth-l','Beside the mouth, left',[.33,6.58]],['mouth-r','Beside the mouth, right',[-.33,6.58]],
 ['chin','Chin',[.0,6.36]],['jaw-l','Left side of the jaw',[.46,6.46]],['jaw-r','Right side of the jaw',[-.46,6.46]],['neck','Throat',[.0,5.72]],['neck-l','Left side of the neck',[.40,5.86]],['neck-r','Right side of the neck',[-.40,5.86]],['chest-l','Under the left collar bone',[.55,5.18]],['chest-r','Under the right collar bone',[-.55,5.18]],
 /* seen on a bare chest only */['breast','Breast bone',[.0,4.6],1],['side-l','Left side of the chest',[.85,4.35],1],['side-r','Right side of the chest',[-.85,4.35],1],['arm-l','Left upper arm',[2.4,4.65],1],['arm-r','Right upper arm',[-2.4,4.65],1]].map(([id,name,at,bare])=>({id,name,at,...(bare?{bare:true}:{})}))
const SHAPE=[['line','Line'],['lines','Three lines'],['dot','Dot'],['dots','Row of dots'],['ring','Ring'],['triangle','Triangle'],['square','Square'],['cross','Cross'],['wave','Wave'],['zigzag','Zigzag'],['band','Band']]
const ANGLE={key:'angle',name:'Turned',lo:-90,hi:90,at:0},SIZE=(lo,hi,at)=>({key:'size',name:'Size in cm',lo,hi,at})
const MARKS=[{kind:'mole',name:'Mole',fields:[SIZE(.15,1.2,.35),{key:'raised',name:'Raised',lo:0,hi:1,at:.4},{key:'col',name:'Colour',kind:'colour'}]},{kind:'beauty',name:'Beauty mark',fields:[SIZE(.12,.45,.24)]},
 {kind:'birthmark',name:'Birthmark',fields:[SIZE(.6,9,2.5),{key:'tone',name:'Colour',kind:'choice',at:'brown',values:[['brown','Brown'],['wine','Wine red'],['pink','Pink'],['pale','Pale'],['blue','Blue grey']]},{key:'amount',name:'Strength',lo:.1,hi:1,at:.7}]},
 {kind:'scar',name:'Scar',fields:[{key:'length',name:'Length in cm',lo:.5,hi:12,at:3},ANGLE,{key:'bend',name:'Bend',lo:-1,hi:1,at:.1},{key:'width',name:'Width',lo:.05,hi:.6,at:.16},{key:'old',name:'Age',lo:0,hi:1,at:.7},{key:'sewn',name:'Sewn',kind:'switch',at:false}]},
 {kind:'lip-scar',name:'Scar of a mended lip',fields:[{key:'side',name:'Side',kind:'choice',at:'l',values:[['l','Left'],['r','Right'],['both','Both']]},{key:'amount',name:'How clear',lo:.2,hi:1,at:.6}]},
 {kind:'burn',name:'Healed burn',fields:[SIZE(1.5,12,5),{key:'old',name:'Age',lo:0,hi:1,at:.8},{key:'amount',name:'Strength',lo:.2,hi:1,at:.7}]},{kind:'bruise',name:'Bruise',fields:[SIZE(1,6,2.5),{key:'old',name:'Age',lo:0,hi:1,at:.3}]},
 {kind:'tattoo',name:'Tattoo',from:18,fields:[{key:'shape',name:'Shape',kind:'choice',at:'line',values:SHAPE},SIZE(.3,14,2),ANGLE,{key:'width',name:'Thickness in mm',lo:.6,hi:12,at:2},{key:'col',name:'Colour',kind:'colour',at:'#2f3a44'},{key:'mirror',name:'On both sides',kind:'switch',at:false}]},
 {kind:'paint',name:'Face paint',fields:[{key:'shape',name:'Shape',kind:'choice',at:'line',values:SHAPE},SIZE(.3,14,2.5),ANGLE,{key:'width',name:'Thickness in mm',lo:.6,hi:20,at:4},{key:'col',name:'Colour',kind:'colour',at:'#b3392b'},{key:'mirror',name:'On both sides',kind:'switch',at:false}]}]
group('marks','Marks',[{id:'list',name:'Marks',kind:'marks',path:'skin.marks',at:[]},{id:'moles',name:'Moles by chance',lo:0,hi:12,at:0,step:1,ends:['None','Twelve'],path:'skin.moles'}],
[['none','None',{}],['beauty-cheek','Beauty mark on the cheek',{list:[{kind:'beauty',at:[.36,6.86]}]}],['beauty-lip','Beauty mark over the lip',{list:[{kind:'beauty',at:[-.19,6.76]}]}],['scar-cheek','Scar on the cheek',{list:[{kind:'scar',at:[.44,6.90],length:4,angle:-60,old:.75}]}],['scar-brow','Scar through the brow',{list:[{kind:'scar',at:[-.38,7.47],length:2.6,angle:70,old:.85}]}],
 ['wine-mark','Wine-red birthmark',{list:[{kind:'birthmark',at:[-.46,7.05],size:7,tone:'wine',amount:.7}]}],['brown-mark','Brown birthmark',{list:[{kind:'birthmark',at:[.40,6.72],size:2.2,tone:'brown'}]}],['mended-lip','Mended lip',{list:[{kind:'lip-scar',side:'l',amount:.6}]}],['burn','Healed burn',{list:[{kind:'burn',at:[.50,6.70],size:7}]}]])

group('makeup','Make-up',[
 {id:'lips',name:'Colour of the lips',kind:'colour',path:'lips.col',from:14},one('lips-amount','Strength on the lips',['Sheer','Full'],'lips.amount',{at:.8,from:14}),one('lips-small','How much of the mouth is painted',['All of it','Only the middle'],'lips.small',{from:14}),
 {id:'cheeks',name:'Colour of the cheeks',kind:'colour',path:'makeup.cheeks.col',from:14},one('cheeks-amount','Strength on the cheeks',['None','Strong'],'makeup.cheeks.amount',{at:.5,from:14}),c('cheeks-place','Place on the cheeks',['Low and round','High and long'],'makeup.cheeks.place',{from:14}),
 {id:'lids',name:'Colour of the lids',kind:'colour',path:'makeup.lids.col',from:14},one('lids-amount','Strength on the lids',['None','Strong'],'makeup.lids.amount',{at:.5,from:14}),one('lids-high','How far up',['Only the lid','To the brow'],'makeup.lids.high',{at:.35,from:14}),
 {id:'liner',name:'Colour of the line round the eye',kind:'colour',path:'makeup.liner.col',from:14},one('liner-amount','Line round the eye',['None','Heavy'],'makeup.liner.amount',{from:14}),one('liner-wing','Drawn out at the corner',['Ends there','Long'],'makeup.liner.wing',{from:14}),
 {id:'powder',name:'Colour of the powder',kind:'colour',path:'makeup.powder.col',from:14},one('powder-amount','Powder',['None','Opaque'],'makeup.powder.amount',{from:14})],
[['none','None',{}],['faint','Hardly there',{lips:'#b5645c','lips-amount':.45,cheeks:'#d58a7c','cheeks-amount':.3}],['red-lips','Red lips',{lips:'#a81e26','lips-amount':.95}],['evening','For the evening',{lips:'#7c1f2b','lips-amount':.95,cheeks:'#c56a62','cheeks-amount':.4,lids:'#5a4a52','lids-amount':.6,'lids-high':.5,liner:'#1d1a1c','liner-amount':.6,'liner-wing':.4}],
 ['round-cheeks','Round red cheeks',{cheeks:'#c8443c','cheeks-amount':.75,'cheeks-place':-.8,powder:'#f4e9e0','powder-amount':.5}],['white','White powder',{powder:'#f6f1ea','powder-amount':.85,lips:'#b32a30','lips-amount':.8}],['dark-line','Dark line round the eyes',{liner:'#16130f','liner-amount':1,'liner-wing':.7}],['blue-lids','Blue lids',{lids:'#5f86b3','lids-amount':.7,'lids-high':.7}]].map(p=>[p[0],p[1],p[2],{from:p[0]==='none'?undefined:14}]))
/* ---- What a slider reads and writes. ---- */
const PAIRS=[['r','l'],['decr','incr'],['down','up'],['in','out'],['backward','forward'],['concave','convex'],['compress','uncompress']]
/* The names under which one shape may stand in a spec: [name, sign]. 'eye-trans-down/up' names its two ends; any other name is taken with every pair of ends (figure.js does the same). */
const names=key=>{const m=key.match(/^(.*)-([a-z]+)\/([a-z]+)$/);if(m)return{write:v=>[m[1]+'-'+(v<0?m[2]:m[3]),Math.abs(v)],all:[[m[1]+'-'+m[2],-1],[m[1]+'-'+m[3],1],...(/^(down|decr)$/.test(m[2])?[[m[1],1]]:[])]};return{write:v=>[key,v],all:[[key,1],...PAIRS.flatMap(([a,b])=>[[key+'-'+a,-1],[key+'-'+b,1]])]}}
/* How much of a shape there is: both sides together, and what each side has of its own. */
const amount=(S,key)=>{const sum=(k,pre)=>names(k).all.reduce((t,[n,sg])=>t+(+S[pre+n]||0)*sg,0);if(key.includes('*'))return[0,sum(key.replace('*','left'),''),sum(key.replace('*','right'),'')];return[sum(key,''),sum(key,'l-'),sum(key,'r-')]}
const put=(S,key,[both,l,r])=>{const one=(k,pre,v)=>{const n=names(k);for(const[a]of n.all)delete S[pre+a];v=round(v);if(Math.abs(v)>1e-4){const[a,b]=n.write(v);S[pre+a]=b}};if(key.includes('*')){one(key.replace('*','left'),'',both+l);one(key.replace('*','right'),'',both+r)}else{one(key,'',both);one(key,'l-',l);one(key,'r-',r)}}
/* What a value adds to a second shape: also:{shape:[at the low end, at the high end]}, nothing in the middle. */
const more=(k,v,[a,b])=>v<k.at?(k.at-v)/((k.at-k.lo)||1)*a:(v-k.at)/((k.hi-k.at)||1)*b
const get=(o,path)=>path.split('.').reduce((a,k)=>a==null?undefined:a[k],o)
const FRESH={'body.bones':()=>[0,0,1]},set=(o,path,v)=>{const K=path.split('.');let a=o;K.slice(0,-1).forEach((k,i)=>{const at=K.slice(0,i+1).join('.');a[k]=a[k]==null?FRESH[at]?.()??{}:Array.isArray(a[k])?[...a[k]]:{...a[k]};a=a[k]});const k=K[K.length-1];if(v===undefined)delete a[k];else a[k]=v}
/* Skin by lightness, strength and undertone (CIE L*, C*, h). */
const lin=h=>[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4})
const lch=hex=>{const[r,g,b]=lin(hex),f=v=>v>216/24389?Math.cbrt(v):(24389/27*v+16)/116,x=f((.4124564*r+.3575761*g+.1804375*b)/.95047),y=f(.2126729*r+.7151522*g+.0721750*b),z=f((.0193339*r+.1191920*g+.9503041*b)/1.08883),a=500*(x-y),q=200*(y-z);return[116*y-16,Math.hypot(a,q),(Math.atan2(q,a)*180/Math.PI+360)%360]}
const unlch=([L,C,h])=>{for(let k=0;k<60;k++){const a=C*Math.cos(h*Math.PI/180),q=C*Math.sin(h*Math.PI/180),y=(L+16)/116,f=t=>t>6/29?t**3:(t-4/29)*108/841,X=.95047*f(y+a/500),Y=f(y),Z=1.08883*f(y-q/200),c=[3.2404542*X-1.5371385*Y-.4985314*Z,-.9692660*X+1.8760108*Y+.0415560*Z,.0556434*X-.2040259*Y+1.0572252*Z];if(k===59||c.every(v=>v>-.002&&v<1.002))return'#'+c.map(v=>{v=clamp(v,0,1);v=v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;return Math.round(255*v).toString(16).padStart(2,'0')}).join('');C*=.95/* as strong as a screen can show at this lightness */}}
const control=id=>{const k=byId.get(String(id).split('@')[0]);if(!k)throw Error(`There is no slider "${id}".`);return k}
const who=spec=>[spec?.age??30,(spec?.female??.5)>.5?'F':'M'],mid=(k,spec)=>k.her!=null&&who(spec)[1]==='F'?k.her:k.at,limits=(id,spec)=>{const k=control(id),[age,sex]=who(spec);return age<(k.from||0)||k.to!=null&&age>k.to||k.sex&&k.sex!==sex||k.bare&&spec?.bare!=='chest'?null:{lo:k.lo,hi:k.hi,at:mid(k,spec)}},gentle=(id,spec)=>{const L=limits(id,spec),{young:y,usual}=control(id),[age]=who(spec);return age<usual?null:L&&y&&age<14?{...L,lo:y[0],hi:y[1]}:L}
const suits=(p,spec)=>{const[age,sex]=who(spec);return age>=(p.from||0)&&(p.to==null||age<=p.to)&&(!p.sex||p.sex===sex)}
/* now(control, spec) -> [left, right] or [value]: exactly what the spec says. */
/* Takes a word out again, and the side it stood in when nothing else is left there. */
const drop=(o,path)=>{if(get(o,path)===undefined)return;set(o,path,undefined);const up=path.split('.').slice(0,-1).join('.');if(/\.[lr]$|^body\.(arms|fingers)$/.test(up)&&!Object.keys(get(o,up)).length)set(o,up,undefined)}
const own=(path,side)=>path.replace(/\.([^.]*)$/,`.${side}.$1`)/* eyes.lid -> eyes.l.lid */
const SKIN='#d8a98e',now=(k,spec)=>{if(k.tone!=null)return[lch(spec.skin?.col||SKIN)[k.tone]];if(k.path)return k.pair?['l','r'].map(q=>get(spec,own(k.path,q))??get(spec,k.path)??k.at):[get(spec,k.path)??mid(k,spec)];const[[key,f]]=Object.entries(k.set),[b,l,r]=amount(spec.body?.shapes||{},key);return k.pair?[(b+l)/f,(b+r)/f]:[b/f]}
const same=(a,b)=>typeof a==='number'&&typeof b==='number'?Math.abs(a-b)<=6e-5:a===b||typeof a==='object'&&JSON.stringify(a)===JSON.stringify(b)
const HEX=/^#[0-9a-f]{6}$/i
/* Marks as they may be drawn: known kinds, numbers within their limits, no tattoo before eighteen. */
const tidyMarks=(list,age=30)=>(Array.isArray(list)?list:[]).slice(0,24).flatMap(m=>{const K=MARKS.find(q=>q.kind===m?.kind);if(!K||age<(K.from||0))return[];const o={kind:m.kind};if(Array.isArray(m.at)){const y=clamp(+m.at[1]||7,3.2,8.3),w=y<5.1?2.6:.72;o.at=[round(clamp(+m.at[0]||0,-w,w)),round(y)]}if(m.around!=null){o.around=round(clamp(+m.around||0,-3.1,3.1));o.y=round(clamp(+m.y||6.9,5.1,8.3))}if(!o.at&&o.around==null&&m.kind!=='lip-scar')o.at=[.42,6.92];if(m.seed!=null)o.seed=m.seed>>>0
 for(const f of K.fields){const v=m[f.key];if(v==null)continue;if(f.kind==='colour'){if(HEX.test(v))o[f.key]=v}else if(f.kind==='choice'){if(f.values.some(q=>q[0]===v))o[f.key]=v}else if(f.kind==='switch')o[f.key]=!!v;else if(Number.isFinite(+v))o[f.key]=round(clamp(+v,f.lo,f.hi))}return[o]})
const fit=(k,v,spec,within=limits)=>{if(k.kind==='colour')return HEX.test(v)?v.toLowerCase():undefined;if(k.kind==='choice')return k.values.some(q=>q[0]===v)?v:undefined;if(k.kind==='switch')return!!v;if(k.kind==='marks')return tidyMarks(v,spec.age);if(k.kind==='teeth')return(Array.isArray(v)?v:[]).map(Number).filter(n=>n>=11&&n<=47&&n%10>=1&&n%10<=7).slice(0,28);const L=within(k.id,spec);return Number.isFinite(+v)?clamp(+v,L.lo,L.hi):undefined}
function apply(spec,values,{gentle:soft=false}={}){const within=soft?gentle:limits,out={...spec,body:{...spec.body,shapes:{...spec.body?.shapes}}},S=out.body.shapes;let shaped=false,col=null,tone=null
 // Both sides first, then one side alone. A value that already stands in the spec changes nothing, whatever else is asked.
 const list=Object.entries(values||{}).map(([id,v])=>{const[a,b='']=id.split('@');return[a,b,v]}).sort((a,b)=>a[1].length-b[1].length)
 for(const[id,side,want]of list){const k=control(id);if(side&&(!k.pair||!/^[lr]$/.test(side)))throw Error(`"${id}" has no side "${side}".`);if(want==null||!within(id,spec))continue
  const was=now(k,spec),whole=side&&list.some(q=>q[0]===id&&!q[1]);if(!whole&&(side?same(want,was[side==='r'?1:0]):was.every(v=>same(want,v))))continue
  const v=fit(k,want,spec,within);if(v===undefined)continue
  if(k.tone!=null){(tone??=[])[k.tone]=v;continue}if(k.path==='skin.col'){col=v;continue}
  if(k.path){const val=typeof v==='number'?round(v):v,cur=now(k,out);for(const[key,w]of Object.entries(k.also||{})){const[b,l,r]=amount(S,key),d=q=>more(k,v,w)-more(k,cur[q],w);put(S,key,side?[b,l+(side==='l'?d(0):0),r+(side==='r'?d(1):0)]:k.pair&&!same(cur[0],cur[1])?[b,l+d(0),r+d(1)]:[b+d(0),l,r]);shaped=true}
   if(side)set(out,own(k.path,side),val);else{set(out,k.path,val);if(k.pair)for(const q of['l','r'])drop(out,own(k.path,q))}continue}
  shaped=true;const cur=now(k,out);Object.entries(k.set).forEach(([key,f],i)=>{const[b,l,r]=amount(S,key);if(side)put(S,key,side==='l'?[b,v*f-b,r]:[b,l,v*f-b]);else if(i)put(S,key,[b+(v-cur[0])*f,l,r]);else put(S,key,[v*f,k.pair?0:l,k.pair?0:r])})
  for(const[key,w]of Object.entries(k.also||{})){const[b,l,r]=amount(S,key);put(S,key,[b+more(k,v,w)-more(k,cur[0],w),l,r])}}
 if(tone||col){if(tone){const t=lch(col||spec.skin?.col||SKIN);tone.forEach((v,i)=>t[i]=v);col=unlch(t)}out.skin={...out.skin,col}}
 if(!shaped){if(!spec.body&&Object.keys(out.body).length<2)delete out.body;else if(spec.body?.shapes)out.body.shapes=spec.body.shapes;else delete out.body.shapes}return out}
function read(spec){const out={};for(const k of byId.values()){if(k.path&&k.tone==null&&k.pair&&['l','r'].some(q=>get(spec,own(k.path,q))!==undefined)){const v=now(k,spec);if(same(v[0],v[1])){if(!same(v[0],k.at))out[k.id]=round(v[0])}else{out[k.id+'@l']=round(v[0]);out[k.id+'@r']=round(v[1])}continue}
 if(k.path&&k.tone==null){const v=get(spec,k.path);if(v!==undefined&&(k.kind==='colour'||!same(v,mid(k,spec))))out[k.id]=typeof v==='number'?round(v):v;continue}const v=now(k,spec);if(k.tone!=null){if(spec.skin?.col)out[k.id]=round(v[0])}else if(v.length>1&&!same(v[0],v[1])){out[k.id+'@l']=round(v[0]);out[k.id+'@r']=round(v[1])}else if(!same(v[0],k.at))out[k.id]=round(v[0])}return out}
/* On top of what a sitter has already: add(spec, {'nose/root':-.2}) moves each slider by so much, within its limits, both sides alike. */
const add=(spec,more)=>{const has=read(spec),v={};for(const[id,d]of Object.entries(more)){const k=byId.get(id);if(!k)throw Error(`There is no slider "${id}".`);if(!d)continue;if(has[id+'@l']!==undefined||has[id+'@r']!==undefined)for(const q of['@l','@r'])v[id+q]=(has[id+q]??k.at)+d;else v[id]=(has[id]??k.at)+d}return Object.keys(v).length?apply(spec,v,{gentle:true}):spec}
/* The middle of a group: shapes at nothing, words of the spec taken out, so that the engine decides again. The colour of the skin stays. */
const clear=(spec,g)=>{const back={};for(const k of g.controls)if(k.set&&now(k,spec).some(v=>!same(v,0))||k.also&&k.path&&now(k,spec).some(v=>!same(v,k.at)))back[k.id]=k.at;const out={...apply(spec,back)};for(const k of g.controls)if(k.path&&k.path!=='skin.col')for(const w of k.pair?[k.path,own(k.path,'l'),own(k.path,'r')]:[k.path])drop(out,w);return out}
function preset(spec,id,{side,keep=false}={}){const[g,p]=String(id).split('/'),G=groups.find(q=>q.id===g),T=G?.presets.find(q=>q.id===p);if(!T)throw Error(`There is no "${id}".`);if(!suits(T,spec))return spec;if(side){const v={};for(const k of G.controls)if(k.pair)v[k.id+'@'+side]=T.values[k.id]??T.values[k.id+'@l']??0;return apply(spec,v)}let out=apply(keep?spec:clear(spec,G),T.values);for(const[k,v]of Object.entries(T.spec||{}))if(out[k.split('.')[0]]!==null){out={...out};set(out,k,v)}return out}
/* A face by chance: every slider of the groups drawn round the middle, so that strong features stay few. rnd: () -> 0..1. The same rnd gives the same face. */
const random=(rnd,spec={},{strength=.5,groups:only=['build','neck','head','forehead','cheeks','jaw','nose','mouth','eyes','ears','sides']}={})=>{const out={},n=()=>{let s=0;for(let i=0;i<6;i++)s+=rnd();return(s-3)/.707};for(const g of groups)if(only.includes(g.id))for(const k of g.controls){const a=n(),b=rnd(),L=gentle(k.id,spec);if(!L||k.kind||k.alone||k.path&&!/^body\.(?!bust|bones)/.test(k.path)||/missing|swollen|throat|folded/.test(k.id))continue;if(k.lo===0&&!k.path){if(b<.22*strength+.05)out[k.id]=round(clamp(Math.abs(a)*.72*strength,L.lo,L.hi*.8));continue}const t=clamp(a*.42*strength,-.85,.85);out[k.id]=round(clamp(k.at+(t<0?t*(k.at-L.lo):t*(L.hi-k.at)),L.lo,L.hi))}return out}
const defaults=spec=>Object.fromEntries([...byId.values()].filter(k=>limits(k.id,spec)).map(k=>[k.id,k.at]))
const api={groups,apply,add,read,preset,limits,gentle,control,random,defaults,suits,marks:MARKS,places:PLACES,tidyMarks}
if(typeof module!=='undefined'&&module.exports)Object.assign(module.exports,api);if(typeof SI!=='undefined')SI.shapes=api
}
