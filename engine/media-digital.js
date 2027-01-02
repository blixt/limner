/* PHOTOGRAPHS OF TODAY. The camera is photo.js, what stands behind him photo-back.js, what a sensor and the small computer behind it make of the light photo-digital.js. Sources and what was looked at: docs/craft/camera.md.

     spec.medium = {id: 'camera' | 'phone', style, light, back, f, focal, dist, from: [side, height], look: 'lens' | 'away', lighter -1..1 (stops), passes}      whatever is missing the style decides

   camera   a camera with a large sensor.     window     85 mm wide open beside a window: the eyes sharp, the ears no more          softbox  a studio, one large soft lamp, grey paper          headshot  a plain research or casting portrait, lamp over the lens, bright wall          ring  a ring of light round the lens, a white wall
                                              flash      the bare flash on the camera, his shadow on the wall behind him           garden   open shade, leaves far out of focus               street  a grey day in town          night  the lights of a town
   phone    a telephone.                      main       the lens everybody uses, wide, from near: hardly anything out of focus     portrait  the long lens and arithmetic: he is cut out and the rest is smeared
                                              selfie     at arm's length, by a window: a large nose and small ears                  night     little light, much rubbing out

   Who sits there and what he wears stays as it is. A light that hides the face (shroud, silhouette) puts him against a bright wall with nothing in front of him. */
{
const{clamp,mix}=SI,PH=SI.photo??={},hash=(a,b)=>SI.support.hash(a,b)
const pick=(s,n,list)=>list[Math.abs(hash(s.seed||1,n))%list.length]
const WALLS=['wall','grey','green','blue','ochre','rose']
/* shot as in photo-lens.js; tall: dm of him from the upper to the lower edge; look: a name out of SI.photo.looks and what differs */
const CAMERA={
 window:{light:'window',back:s=>pick(s,31,['wall','room','wall','room','rose','green']),shot:{focal:85,f:1.8,tall:5.3},look:{ev:.45}},
 /* the plain studio of a research portrait: a lamp just left of the lens, broad fill from below and the left, a tall bright wall far behind that wraps round the edges of the sitter; worked out from 102 photographs of volunteers taken in one such room (docs/craft/camera.md). Lamps in dm from the point between the eyes, he looks at +z */
 headshot:{light:{em:[{at:[-1.353,5.172,17.188],size:[3.85,3.85],kind:'round',K:5500,amount:1.5,haze:.014},{at:[11.7,5.3,10.9],size:[2.3,2.3],kind:'round',K:5500,amount:.03,glint:2.6},{at:[-11.7,5.3,10.9],size:[2.3,2.3],kind:'round',K:5500,amount:.03,glint:3.4},{at:[0,-6.359,10.177],size:[20,9],kind:'rect',K:5500,amount:.68,unseen:true},{at:[0,11.6,-8.4],size:[6,6],kind:'round',K:5500,amount:10},{at:[-13.172,-1.568,7.003],size:[11,14],kind:'rect',K:5500,amount:.13,unseen:true}],dome:{up:[1,1,1],side:[0,0,0],down:[0,0,0],amount:.05}},back:{wall:{col:'#f7fffd',kind:'paper',dist:20,lit:{at:[0,-3.55],wide:[9.4,9.68],amount:1.021,rest:0}}},shot:{focal:130,f:11,tall:4.6},look:{hand:true,ev:-.25,sharp:{amount:2.2,radius:1.1,most:.3},curve:{contrast:1.3,white:2.2,mid:.247},levels:0,sat:1,warm:0,cool:.045,local:0,wb:1,iso:100,calm:.1}},
 softbox:{light:'softbox',back:s=>pick(s,33,['paper','paper','paperwhite','black']),shot:{focal:85,f:7.1,tall:5.6},look:{sharp:{amount:.8,radius:.9,most:.12}}},
 ring:{light:'ring',back:'white',shot:{focal:70,f:8,tall:5.0},look:{curve:{contrast:1.34,white:2.4,mid:.20}}},
 flash:{light:'flash',back:'white',shot:{focal:50,f:8,tall:5.8},look:{curve:{contrast:1.42,white:2.2,mid:.19}}},
 garden:{light:'shade',back:'garden',shot:{focal:85,f:2,tall:5.6}},
 street:{light:'overcast',back:'street',shot:{focal:85,f:2,tall:5.8}},
 night:{light:'night',back:'night',shot:{focal:50,f:1.6,tall:5.6},look:{iso:3200,calm:.35,wb:.80}}}
const PHONE={
 main:{light:s=>pick(s,35,['window','bright','window','overcast']),back:s=>pick(s,37,['wall','plaster','brick','white','wall']),shot:{focal:26,f:1.78,sensor:9.8,tall:7.0}},
 portrait:{light:s=>pick(s,39,['window','shade','overcast','window']),back:(s,l)=>/shade|overcast|sun|golden/.test(l)?pick(s,41,['garden','street']):pick(s,43,['room','cafe']),shot:{focal:52,f:1.78,sensor:4.9,tall:5.4},look:{cut:{blur:.040,soft:.0045}}},
 selfie:{light:s=>pick(s,45,['window','bright','window','mixed']),back:s=>pick(s,47,['wall','white','wall','blue','plaster']),shot:{focal:24,f:1.9,sensor:5.6,dist:4.1,from:[0,7],look:[0,-.42],at:[.5,.42]},look:{pixels:3600,calm:.75,sharp:{amount:1.5,radius:1.5,most:.22}}},
 night:{light:'night',back:s=>pick(s,53,['brick','plaster','blue','brick']),shot:{focal:26,f:1.78,sensor:9.8,tall:6.6},look:{iso:1600,calm:1,local:.75,wb:.86,ev:.35}}}
const SETS={camera:CAMERA,phone:PHONE},FIRST={camera:'window',phone:'portrait'}
PH.digitalStyles={camera:Object.keys(CAMERA),phone:Object.keys(PHONE)}
/* the lights of the painters, said in lamps */
const LIKE={window:'window',flat:'bright',overcast:'overcast',sun:'sun',evening:'golden',candle:'tungsten',fire:'tungsten',lamp:'tungsten',skylight:'softbox',spotlight:'flash',split:'window',backlit:'golden',dusk:'screen'},BEHIND={landscape:'garden',sky:'sky',studio:'paper',dark:'black',light:'white',screen:'paperwhite'}
PH.digitalShot=(spec,b,w,h)=>{const m=spec.medium,T=SETS[m.id],t=T[m.style]||T[FIRST[m.id]],l=spec.light||{},kept=PH.withheld(spec),hides=!!kept,light=hides?kept.light():m.light||(l.id&&LIKE[l.id])||(typeof t.light==='function'?t.light(spec):t.light),bg=SI.backgroundOf?.(spec),of=typeof t.back==='function'?t.back(spec,light):t.back
 const back=hides?{wall:{col:'#4b4a48',kind:'paper',dist:12}}:m.back||(bg?.id==='plain'&&bg.col?{wall:{col:bg.col,kind:'paint',dist:9}}:bg&&BEHIND[bg.id])||of,o={sensor:36,...t.shot,light,back,side:l.side??-1,backSeed:Math.abs(hash(spec.seed||1,49))%97}
 for(const k of['f','focal','dist','from','passes','at'])if(m[k]!=null)o[k]=m[k];if(m.still&&m.dist&&m.focal)delete o.tall/* who says both has said how much is seen */;if(m.look==='away')o.look=[2.2,-.3];else if(m.look==='lens')o.look=[0,0]
 /* how much of him: as asked for, else as this photographer does; what stands on his head gets its room */
 const L=PH.lens({...o,dist:1},w,h),eyes=PH.eyesOf(b).mid,up=b.ctx.topY-eyes[1],cut=spec.frame?.cut;const free=!!spec.stance/* a whole person, anywhere in the picture (stance.js): the camera stands where it was told */;let tall=o.tall||o.dist*L.tall(1);if(!m.still&&cut&&cut!=='bust'&&!o.dist/* an arm is as long as it is */)tall*=cut==='head'?.88:1.25;if(!m.still&&spec.age<14)tall*=clamp(b.ctx.fig.height/2.3,.75,1);if(free){const c=b.camera;tall=c.tall;o.dist=0;o.at=[.5+(eyes[0]-c.at[0])/(tall*w/h),(c.at[1]+tall/2-eyes[1])/tall]}const y=o.at?.[1]??.37;if(!free&&!m.still/* the camera stays where it is, whoever sits there: a row of people in one studio */&&up/tall>y-.04)tall=up/(y-.04);const wide=(b.ctx.wideX||0)*2.15;if(!free&&!m.still&&wide>tall*w/h)tall=wide*h/w
 /* he is cut off below the ribs: no lens may see that */const ribs=spec.age<18?b.ctx.fig.joints?.['spine-2']?.[1]??2:2,low=(eyes[1]-ribs)/(1-y);if(!free&&!m.still&&!b.ctx.fig.long)tall=Math.min(tall,Math.max(low,up/(y-.02)));if(!o.dist||tall>o.dist*L.tall(1)*1.001)o.dist=tall/L.tall(1);delete o.tall;const look={...PH.looks[m.id],...t.look,...m.develop/* set by whoever asks: ev, hand, curve, sat, levels … */,id:m.id};
 /* a place far behind him is a sketch: where the lens would show it sharp the telephone cuts him out and smears the rest, as it does by itself for most pictures of people */
 const far=PH.backOf(back);if(far.place!=null&&!look.cut){const have=PH.lens(o,w,h).blur(o.dist+(far.far||100))/2/h;if(have<.016)look.cut={blur:far.place===4?.036:.028,soft:.0035}}
 if(far.place!=null&&look.cut)o.smear=look.cut.blur/* what he leaves uncovered at his edge has no sharp lamp in it */;
 if(m.id==='phone'&&!m.dist&&!t.shot.dist&&o.dist<7.5){/* nobody holds a telephone nearer than that before another; for a small face he takes the longer lens */const k=7.5/o.dist;o.focal*=k;o.dist*=k}
 return{shot:o,look,style:t}}
const take=(spec,o={})=>{const m=spec.medium,w=o.w||1024,h=o.h||1280,t0=performance.now(),kept=PH.withheld(spec);let b=SI.sitting(spec,o);if(kept){spec=kept.spec;b=kept.sitter(b)}const{shot,look}=PH.digitalShot(spec,b,w,h);if(m.lighter)look.ev+=m.lighter;SI.stage('studio');const X=PH.expose(b,spec,shot,{w,h});try{SI.stage('medium');const c=PH.digital(X,look,hash(spec.seed||1,51)),f=b.ctx.fig,p=X.seen(f.chin),q=X.seen([f.crown[0],b.ctx.topY,f.crown[2]]);c.head={x:(p[0]+q[0])/2,top:Math.max(0,q[1]),chin:p[1]};const least=.30*Math.min(w,h);if(c.head.chin-c.head.top<least){c.face=c.head;c.head={...c.head,chin:c.head.top+least}}
 c.built=b;c.took={...b.took,photo:Math.round(performance.now()-t0)};c.photograph=m.id;return c}finally{X.free()}}
const way=when=>Object.assign((B,spec)=>take(spec,{w:B.w,h:B.h,built:B.built}),{shoot:take,when,frame:{head:.38}})
SI.media??={};SI.media.camera=way([2000,2026]);SI.media.phone=way([2009,2026])
}
