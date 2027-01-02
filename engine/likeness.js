/* Likeness: from a handful of inherited numbers to a head, a skin and a pair of eyes. No picture, no DOM: it runs in the browser (SI.likeness)
   and in Node (require('./likeness.js')).

   likeness(genes, {age, female, child, weather 0..1, sun 0..1 (a life in the open: browns, does not age), year?, rank?}) ->
     {body:{weight,muscle,shapes:{...}}, skin:{col,ruddy,weather,freckles,stubble,veins,moles}, eyes:{iris,lid}, brows:{...}, lipTone,
      hairline:{high,temples}, hair:{col,grey,curl}}
   Put body, skin, eyes, brows and lipTone straight into the spec; hairline and hair are for spec.hair (hair colour is a suggestion).

   genes: every number is roughly standard-normal; what is missing counts as 0 (an average person). A child gets, gene by gene, something between
   its parents plus a little of its own (see likeness.child), and since everything here is smooth, relatives look related.

   HOW FACES MEASURE. Read by eye off about 38 painted, drawn and photographed northern European portraits, 1635-1942, seen from the front or nearly so
   (good to about .02). PC = the distance from pupil to chin, the one ruler that works on portraits and figures alike. Range, then the middle one:
     brow above the pupil        men .08-.21 (.15), women .10-.25 (.165), children about .20 of PC
     inner end of the brow       0-.08 PC BELOW its highest point (.035). In 38 portraits only one, of a visibly worried man, had raised inner ends
     outer end of the brow       .02-.10 PC below the highest point (.045), which lies 55-70 % of the way out
     thickness of the brow       men .04-.075 PC, women .02-.04; in fair people hardly to be seen
     where it starts and ends    men .9-1.5 cm from the middle of the face, women 1.2-1.7 (over the inner corner of the eye); it ends about .9 cm beyond the outer corner
     hairline above the pupil    .51-.92 PC, mostly .55-.80 (.69); the forehead (hairline to brow) is .25-.35 of hairline to chin (.31)
     shape of the hairline       women: a round arch that falls to the temples; men: slight corners, deeper with the years
     nose base below the pupil   .375-.50 PC (.43); the mouth .575-.70 (.625)
     width at the cheeks         1.14-1.38 PC; width at the mouth as a share of it: men .82-.90, women .75-.88 (.81)
     width of the mouth          women .70-.94 of the distance between the pupils (.78), men about .8; height of both lips .065-.135 PC (women .11, two fifths of it the upper)
     width of the nose           .42-.60 of the distance between the pupils (.53)
   The brows are held to these by face.js (browPlan), the hairlines by hair-men.js and hair-women.js, the rest by the numbers below.
   So the everyday face is calm and strong features are rare: every gene is squeezed (1.55 tanh(g/2): 1 gives .72, 3 gives 1.40), and features that would
   make a box, a mask or a scowl together (broad + square + heavy, low + thick + slanting) do not simply add up. */
{
const GENES={w:'face width',len:'face length',jaw:'broad jaw',chin:'long, forward chin',cheek:'full cheeks',brow:'heavy eyebrows',noseL:'long nose',noseW:'wide nose',noseP:'nose stands out',hump:'hump (+) or hollow (-) of the nose',tip:'nose tip up',eye:'large eyes',gap:'eyes and brows far apart',tilt:'outer eye corners up',mouth:'wide mouth',lip:'full lips',ear:'large ears',build:'heavy build',hairline:'high hairline',curl:'curly hair',dark:'0 fair .. 1 black hair',red:'0..1 red in the hair',eyes:'-1 blue, .4 green, 1.4 brown',skin:'-1 pale .. 5 very dark',freckle:'freckles',face:'round (+) or oval (-) face',
 // fourteen more
 deep:'deep-set eyes',fold:'heavy upper lids',browS:'eyebrows rising outwards',browH:'high eyebrows',bridge:'wide nose bridge',nostril:'flared nostrils',philt:'long upper lip',lipS:'upper lip fuller than the lower',cleft:'cleft chin',angle:'square jaw corner',templ:'full temples',bone:'high cheekbones',skull:'long back of the head',askew:'which side of the face is the larger',
 // the undertone, added last and never drawn by lot in stranger and child. Gold alone changes nothing for those who have none; the deep end of the skin (above 1.5) and brown irises (above 1.4) were refitted on 25 December 2026 and do change
 gold:'undertone of the skin: rosy (-) or golden, olive (+)'},OLD=Object.keys(GENES).filter(k=>k!=='gold')
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},pos=v=>v>0?v:0
const lin=h=>[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}),hex=c=>'#'+c.map(v=>{v=clamp(v);v=v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;return Math.round(255*v).toString(16).padStart(2,'0')}).join('')
// A colour along a scale of [value, '#hex'], blended as light.
const at=c=>typeof c==='string'?lin(c):c,scale=(K,v)=>{let i=1;while(i<K.length-1&&K[i][0]<v)i++;const a=at(K[i-1][1]),b=at(K[i][1]),t=clamp((v-K[i-1][0])/(K[i][0]-K[i-1][0]));return a.map((x,k)=>mix(x,b[k],t))},blend=(a,b,t)=>a.map((x,k)=>mix(x,b[k],t))
const SKIN=[[-1.5,'#e2c3b2'],[-.6,'#dab6a1'],[.1,'#d1a993'],[1,'#be9075'],[1.5,blend(lin('#be9075'),lin('#a87350'),.5)],[2,'#a47457'],[2.5,'#92654c'],[3,'#815844'],[3.5,'#6e4a39'],[4,'#5d3e31'],[5,'#442d24'],[6,'#36221b']/* a few of the darkest people of the upper Nile; before this everybody beyond 5 had one and the same colour */],IRIS=[[-1.6,'#8f9ca4'],[-1,'#6f818e'],[-.45,'#77858a'],[0,'#76806f'],[.4,'#737550'],[.8,'#7a6238'],[1.4,'#65442b'],[1.8,'#543425'],[2.2,'#462920'],[2.8,'#36201b']],HAIR=[[-.1,'#c8b086'],[.12,'#b0966a'],[.30,'#957349'],[.50,'#6b4e34'],[.72,'#453225'],[1,'#231b18']],RED=[[0,'#cb965f'],[.4,'#9c5a34'],[.8,'#60341f'],[1,'#351f19']]
/* How the deep end of SKIN was set on 25 December 2026: up to 1.5 it is as it always was, above 1.5 every colour changed a little (4.2 was #643d28, now #5f3f32, less orange). Measured faces: forehead and cheeks of 143 to 147 people of African descent and about 1,950 others, spectrophotometer, D65 (Lu, Xiao, Wuerger and
   others 2025, The International Skin Spectra Archive, Scientific Data 12, doi 10.1038/s41597-025-04857-5; averages worked out here from the open table). Chroma is highest in mid-brown skin (L* 50: a* 12, b* 19) and falls
   towards the dark (L* 42: 11, 17; L* 34: 9, 10.5; L* 30: 6.5, 7), and the hue turns from golden to red. Those readings include the sheen of the surface, which the studio adds by itself: half of it (2 of about 4 per cent) is
   taken off, and everybody gets the same exposure, 1.6 times, that brings measured pale faces to the pale end here. Then L* 53: 15, 23.5; L* 41: 14, 18; L* 30: 9 to 10.5, 10 to 12 (drawn at 11.5, 13.5: a painter's darks are a little warmer). How sure: good down to 3.5, fair below (34 readings).
   IRIS: up to 1.4, a mid brown, as it always was, above it refitted the same day; most of the world's eyes lie at 1.6 to 2.4. Photographed brown irises average L* 21 to 27, a* 12 to 14, b* 5 to 9, so the dark ones are red-brown, not yellow (Edwards and others 2016,
   Pigment Cell & Melanoma Research 29, 141-162, doi 10.1111/pcmr.12435).
   GOLD: at one and the same lightness people of one group differ in undertone: b* by about 2.1 (SD of the means of forehead and cheeks of 2,102 people), 1.7 among people of African descent; in pale skin a* falls by a quarter
   of what b* gains, in mid and deep skin it hardly does (same archive, reckoned here). With the exposure of the studio that SD is 1.9 to 2.9, and one step of gold is 2.4. The step between peoples is mostly smaller than that:
   at equal lightness the archive's Chinese faces lie .4 gold above its European ones, Pakistani .3, Iraqi -.1, Japanese 1.0, Thai 1.2, Arabian 1.5 (each measured in a laboratory of its own, so good to about .3). */
const LAB=[[.4124564,.3575761,.1804375],[.2126729,.7151522,.0721750],[.0193339,.1191920,.9503041]],RGB=[[3.2404542,-1.5371385,-.4985314],[-.9692660,1.8760108,.0415560],[.0556434,-.2040259,1.0572252]],D65=[.95047,1,1.08883],times=(M,v)=>M.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]),
 lab=c=>{const[x,y,z]=times(LAB,c).map((v,i)=>(v/=D65[i])>216/24389?Math.cbrt(v):(24389/27*v+16)/116);return[116*y-16,500*(x-y),200*(y-z)]},unlab=([L,a,b])=>{const y=(L+16)/116;return times(RGB,[y+a/500,y,y-b/200].map((t,i)=>D65[i]*(t>6/29?t**3:(t-4/29)*108/841)))}
/* The sun. SKIN is read from people of our own time, who live indoors, and the averages by place mostly from the inside of the arm. Who works or lives out of doors is darker in the face: nothing up to weather .3, then up to about 8 of L* in
   mid-brown skin, half of that in pale skin, which reddens instead, and little in very dark skin. The step is an estimate (how sure: fair), its direction and its order between peoples are not. */
const tan=(sk,w,all)=>2.6*Math.max(0,w-.30)*(sk<1?mix(all?.72:.25,1,smooth(-1,1.2,sk)):mix(1,.3,smooth(2.2,4.5,sk)))
/* The same skin with another undertone: b* moves, in pale skin a* a little the other way, lightness stays. */
const undertone=(c,gold)=>{if(!gold)return c;const[L,a,b]=lab(c),t=1.55*Math.tanh(gold/2)*mix(.45,1,smooth(22,58,L));return unlab([L,a-.9*t*smooth(58,76,L),b+3.1*t])}
/* The figure's own average face is not quite ours. Measured with the same instrument (Apple's face landmarks) on invented faces and on real portraits,
   women's noses came out too short and their jaws too broad, everybody's mouth too narrow and upper lip too long. These shifts bring the averages together. */
const USUAL={female:{jaw:.2,chin:-.3,cheek:-.12,noseL:.20,noseW:.30,eye:-.10,gap:1.3,mouth:.42,lip:.62,build:-.35,face:-.28,browS:.2,philt:.2,lipS:-.12,angle:-.48,bridge:-.1},male:{w:.2,jaw:.2,noseL:.15,noseW:.5,eye:-.35,gap:1.0,mouth:.6,lip:.66,build:-.12,face:-.1,browH:-.36,angle:-.3}}
/* Single features that make one face unlike the next get more room; the middle of each stays where the portraits put it. */
const WIDER={noseL:1.05,noseP:.72,noseW:.72,nostril:.8,bridge:1.1,hump:1.1,lip:1.05,gap:1.0,jaw:1.2,len:1.35,w:1.05,build:1.35,cheek:1.1,bone:1.1,mouth:.72,chin:.85,tilt:1.1,browH:1.15,face:1.0}
/* What the years have done to a face, 0..1, as portraits show it: the first traces at thirty, half of it at fifty, and sooner in people who worked out of doors
   all year before our own time. face.js uses the same measure for the lines. */
const TOLL=[[24,0],[30,.045],[35,.14],[40,.28],[45,.42],[50,.54],[58,.68],[69,.82],[84,1]],toll=(age,weather=.3,year=1900)=>{const a=age<25?age:age+smooth(25,40,age)*11*pos(weather-.15)*(year<1910?1:.45);let i=1;while(i<TOLL.length-1&&TOLL[i][0]<a)i++;const[p,q]=[TOLL[i-1],TOLL[i]];return mix(p[1],q[1],clamp((a-p[0])/(q[0]-p[0])))}
/* The look of the moment, not inherited: a number that belongs to exactly these genes. */
const chance=(o,salt)=>{let h=salt*2654435761>>>0;for(const k of OLD)h=Math.imul(h^Math.round((+o[k]||0)*1e4),16777619)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;return(h^h>>>13)>>>0}
/* How heavy people were: the middle of the body mass index and how far one goes from another (as the logarithm; who is above the middle goes further). Before about 1950 grown people measured 21 to 23 almost everywhere, with a spread of 2 to 2.5
   (recruits and prisoners of the 19th century; Fogel 2004); since then it rose to about 26 with a spread of 4.5 (NCD-RisC 2016, the world's middle 24.5, Europe and America 26 to 29). A house with plenty on the table was a little heavier, and only after thirty.
   AT: the words of body.weight (figure-body.js). */
const AT=[[15.5,-.1],[18.5,.15],[23.5,.5],[29,.8],[35,1],[46,1.3]],heavy=(z,{age,year,rank})=>{const plenty=year==null?0:smooth(1950,2005,year)*mix(.55,1,smooth(8,25,age)),mid=22.4+2.7*plenty+(rank==='elite'?1:rank==='common'?-.4:0)*(1-plenty)*smooth(24,44,age),b=Math.min(44,mid*Math.exp(z*mix(.095,.150,plenty)*(z>0?1.15:1.25)));let i=1;while(i<AT.length-1&&AT[i][0]<b)i++;const[p,q]=[AT[i-1],AT[i]];return mix(p[1],q[1],(b-p[0])/(q[0]-p[0]))}
function likeness(genes,{age=35,female=false,child,weather=.3,sun=0,year,rank}={}){child??=age<14;
 // Between eight and fourteen a face grows faster than the figure's own children do: ten of theirs is seven of ours. at: the age its shapes are taken from.
 const at=age+2.1*smooth(6,9.5,age)*smooth(16.5,11.5,age),usual=USUAL[female?'female':'male'],ripe=smooth(8,17,at),early=mix(.45,1,smooth(8,16,age))/* a long face, nose or chin only comes with the years */,g=new Proxy(genes||{},{get:(o,k)=>{const v=+o[k]||0;return 1.55*Math.tanh(v/2.0)*(WIDER[k]||1)*(early<1&&(k==='len'||k==='noseL'||k==='chin')&&v>0?early:1)+(usual[k]||0)*ripe}}),raw=genes||{},luck=n=>chance(raw,n)/4294967296
 // Features of the face come out while growing up; age then works on them.
 // The lower third of a child's face stays short and round until about twelve; jaw, chin and nose lengthen after that, and only then do boys and girls part ways.
 const grown=smooth(3,19,at),late0=smooth(10.5,18,at),k=mix(.68,1,grown),old=toll(age,clamp(weather),year),late=smooth(54,86,age),man=!female,m=man?mix(grown*.35,1,late0):0,f=female?mix(grown*.6,1,late0):0,kj=k*mix(.38,1,late0),young=1-late0,tween=.85*smooth(5.5,10.2,age)*smooth(18.5,13,age)/* what the figure's child of ten still lacks: a longer middle of the face, smaller eyes, a flatter brow, a neck */,firm=smooth(23,46,age)/* before this the bones lie under a soft cheek, however thin the body */,mid=.78*young*smooth(4,8.5,age)*mix(1,.45,tween)/* what is wrong between eight and fourteen if a child is only a small adult */,S={},put=(name,v)=>{if(Math.abs(v)>.004)S[name]=Math.round((S[name]||0)*1e4+v*1e4)/1e4},two=(a,b,v)=>put(v<0?a:b,Math.abs(v)),plus=(n,v)=>put(n,pos(v))
 // Broad, square and heavy jaws do not add up to a box, and a woman's face tapers more than a man's.
 const bone=g.bone>0?g.bone*mix(.50,1,firm):g.bone,box=pos(g.jaw)*.8+pos(g.angle)*.6+pos(g.build)*.4+pos(g.face)*.3,ease=(1.15*Math.tanh(box/1.15)||1)/(box||1)*(box?1:1),jaw=(g.jaw>0?g.jaw*ease*(1-.62*f):g.jaw)-.40*f,angle=(g.angle>0?g.angle*ease*(1-.70*f):g.angle)-.28*f
 // Side to side: one gene chooses, the others vary how it shows.
 const turn=(n,...w)=>{const s=Math.sin(w.reduce((t,x)=>t+x,.7)),v=.55*g.askew/1.4+.75*s;return v*n},side=(name,v)=>put(name+(v<0?'-r':'-l'),Math.abs(v))
 const build=g.build+(.35*smooth(30,55,age)-.55*late),thin=pos(-build),stout=pos(build-.2)
 // The head as a whole.
 two('head-scale-horiz-decr','head-scale-horiz-incr',k*.27*g.w-.20*m-.20*f+.06*(1-grown));two('head-scale-vert-decr','head-scale-vert-incr',k*.17*g.len+.10*m+.08*f);two('head-scale-depth-decr','head-scale-depth-incr',.22*g.skull);two('head-back-scale-depth-decr','head-back-scale-depth-incr',.24*g.skull+.05)
 plus('head-oval',k*.42*-g.face);plus('head-round',k*(.40*g.face-.12*g.len)+.22*mid+.10*stout);plus('head-square',kj*(.20*angle+.09*jaw));plus('head-rectangular',kj*.24*(g.len*.7+angle*.3));plus('head-invertedtriangular',k*.55*-jaw);plus('head-triangular',kj*.34*(jaw*.8+build*.3-g.templ*.4));plus('head-diamond',k*.36*(bone*.8-g.templ*.6)*mix(.7,1,firm))
 two('forehead-temple-decr','forehead-temple-incr',.45*g.templ-.55*late*(1+.3*thin));two('forehead-scale-vert-decr','forehead-scale-vert-incr',k*.13*(g.hairline*.6+g.len*.5));two('forehead-trans-backward','forehead-trans-forward',k*(-.22*g.skull-.10*g.deep)-.16*m+.12*f-.16*tween);two('forehead-nubian-decr','forehead-nubian-incr',.045*(g.templ-g.browH*.5)-.05*tween)
 // Jaw and chin.
 two('chin-height-decr','chin-height-incr',kj*(.24*g.chin+.11*g.len)+.27*m-.12*late-.20*(1-grown)-.22*mid+.24*tween);two('chin-width-decr','chin-width-incr',kj*(.32*jaw+.12*angle)+.08*m-.06*f-.04*late-.05*old-.26*mid);two('chin-prominent-decr','chin-prominent-incr',mix(kj,k,grown)*(.34*g.chin-.12*g.noseP)+.06*m-(.06+.30*f)*late/* lips and teeth go, and a chin that also came forward would make a witch of every old woman */-.10*(1-grown)-.10*mid);two('chin-bones-decr','chin-bones-incr',kj*.34*angle+.05*m-.04*f-.15*late-.28*mid);two('chin-prognathism-decr','chin-prognathism-incr',k*.20*(g.chin*.6-g.lipS*.5));plus('chin-cleft-incr',k*(.55*g.cleft-.35)+.08*m);plus('chin-triangle',k*(-.16*angle-.13*jaw));put('jaw-width',-.26*m-.34*f);{const T=[[2,0],[5,.04],[12,.10],[18,.62],[30,.88],[60,1.12],[84,1.05]];let i=1;while(i<T.length-1&&T[i][0]<age)i++;const[p,q]=[T[i-1],T[i]];put('jaw-taper',mix(p[1],q[1],clamp((age-p[0])/(q[0]-p[0])))*(man?.84+.42*old:.50)-.42*late0*Math.tanh(.45*g.jaw+.35*g.angle+.25*g.build+.2*g.face)+.36*late0*(luck(41)-.5))}put('ear-close',.50+.50*luck(42));two('chin-jaw-drop-decr','chin-jaw-drop-incr',.36*old*(1+.4*pos(build))-.10)
 // Cheeks.
 const full=v=>v<0?v*mix(.20,1,firm):v,round=v=>v>0?v*mix(1,.45,tween):v;two('cheek-bones-decr','cheek-bones-incr',k*.52*bone+.10*old);two('cheek-trans-down','cheek-trans-up',k*.36*bone-.30*old);two('cheek-volume-decr','cheek-volume-incr',round(full(k*.40*g.cheek+.05*build)+(1-grown)*.15+.22*mid)+.10*smooth(24,17,age)*(1-tween)+.14*thin*(1-firm)-.12*thin*old-.55*late*(1+.4*thin));two('cheek-inner-decr','cheek-inner-incr',round(full(.32*g.cheek-.05*thin)+.03*stout)-.30*old*(1-.3*build));plus('head-age-incr',.80*old+.10*late);plus('head-fat-incr',(.05*pos(build)+.07*stout+.07*pos(g.cheek))*(1-.45*tween)*mix(.35,1,smooth(3,11,age))/* a small child's cheeks are round already */);/* what weight does to a face is in figure-head.js; here only how this one carries it */plus('head-fat-decr',.16*thin*mix(.22,1,firm)+.22*late-.2*(1-grown))
 // Nose. It goes on growing a little, and the tip sinks.
 two('nose-scale-vert-decr','nose-scale-vert-incr',mix(kj,k,late0)*.58*g.noseL+.08*m+.10*f-.12*(1-grown)-.26*mid+.10*old+.34*tween);two('nose-scale-depth-decr','nose-scale-depth-incr',kj*.46*g.noseP-.14*m-.16*f-.16*(1-grown)-.10*mid+.10*old+.12*tween);two('nose-width1-decr','nose-width1-incr',k*.72*g.bridge-.10*f);two('nose-width2-decr','nose-width2-incr',k*(.40*g.bridge+.30*g.noseW));two('nose-width3-decr','nose-width3-incr',k*.50*g.noseW-.34*m-.44*f-.28*(1-grown)+.30*smooth(7,2,age)+.18*old);two('nose-hump-decr','nose-hump-incr',kj*.80*g.hump*(1-.35*f)/* a high back of the nose is a man's more often */+.05*m-.15*f);two('nose-curve-concave','nose-curve-convex',kj*(.34*g.hump*(1-.35*f)-.16*g.tip)-.10*f);two('nose-greek-decr','nose-greek-incr',k*.45*(g.deep*-.5+g.bridge*.4));two('nose-base-down','nose-base-up',k*.30*g.tip-.05*f-.13*old-.45*(1-grown));plus('nose-point-up',k*.32*g.tip-.10*f-.3*old-.5*(1-grown));plus('nose-point-down',k*.22*-g.tip+.05*grown+.08*f+.12*old);two('nose-point-width-decr','nose-point-width-incr',k*.70*(g.noseW*.6+g.nostril*.4)-.25+.2*old+.22*(1-grown)+.25*smooth(7,2,age));two('nose-volume-decr','nose-volume-incr',k*(.22*g.noseW+.14*g.noseP)-.18*m-.30*f-.16*(1-grown)+.10*old);two('nose-scale-horiz-decr','nose-scale-horiz-incr',-.22*(1-grown));two('nose-flaring-decr','nose-flaring-incr',k*.55*g.nostril);two('nose-nostrils-width-decr','nose-nostrils-width-incr',k*.42*g.nostril);two('nose-nostrils-angle-down','nose-nostrils-angle-up',k*.45*(g.nostril*.5-g.tip*.3));two('nose-septumangle-decr','nose-septumangle-incr',k*.45*(g.tip*.6-g.philt*.4))
 // Eyes and brows. How far the lids open is settled in face.js (eyes.lid).
 two('eye-scale-decr','eye-scale-incr',k*.50*g.eye+.25*f+.08*m-.16*old-.10*late+.16*mid-.14*(1-smooth(2,8,age))-.24*tween);two('eye-trans-in','eye-trans-out',k*.42*g.gap);two('eye-trans-down','eye-trans-up',.22*(g.browH*.4-g.len*.4));two('eye-corner2-down','eye-corner2-up',.62*g.tilt-.40*old);two('eye-corner1-down','eye-corner1-up',-.26*g.tilt);two('eye-push1-in','eye-push1-out',-.45*g.deep-.45*old);two('eye-push2-in','eye-push2-out',-.35*g.deep-.25*old);two('eye-eyefold-down','eye-eyefold-up',-.42*g.fold-.75*old);plus('eye-eyefold-convex',.7*g.fold+.5*old);plus('eye-eyefold-concave',.20*g.deep+.25*thin*old);two('eye-eyefold-angle-down','eye-eyefold-angle-up',.38*g.tilt-.50*old);plus('eye-bag-incr',.70*old+.20*g.fold);two('eye-bag-height-decr','eye-bag-height-incr',.4*old+.2*g.cheek)
 two('eyebrows-trans-down','eyebrows-trans-up',k*.30*g.browH-.02*m+.06*f-.08*old);two('eyebrows-trans-backward','eyebrows-trans-forward',k*(.17*g.deep+.05*g.brow)+.13*m-.30*f);two('eyebrows-angle-down','eyebrows-angle-up',-.11*k*g.browS+.05*old)
 // Mouth. Lips thin with the years, corners sink, and lost teeth let the mouth fall in.
 const teeth=late*(year?mix(1,.25,smooth(1915,1965,year)):.7)*(.6+.4*Math.sin(2*g.tip+3*g.philt)),lip=k*k*(g.lip>0?g.lip*(1-.26*f):g.lip)-(man?.24:.17)*grown-.82*(1-grown);two('mouth-scale-horiz-decr','mouth-scale-horiz-incr',k*.62*g.mouth+.06*m+.20*f+.08*old+.26*young*smooth(2,4,age));two('mouth-upperlip-height-decr','mouth-upperlip-height-incr',.50*lip+.32*k*g.lipS-.38*old);two('mouth-lowerlip-height-decr','mouth-lowerlip-height-incr',.42*lip-.22*k*g.lipS-.22*old-.10*grown);two('mouth-upperlip-volume-decr','mouth-upperlip-volume-incr',.45*lip+.2*g.lipS-.38*old-.22*f-.05*m);two('mouth-lowerlip-volume-decr','mouth-lowerlip-volume-incr',.42*lip-.2*g.lipS-.16*old+.10*grown-.04*f);two('mouth-cupidsbow-decr','mouth-cupidsbow-incr',.55*(g.lipS*.6+g.tip*.4)-.5*old);two('mouth-cupidsbow-width-decr','mouth-cupidsbow-width-incr',.5*(g.mouth*.5-g.philt*.5));two('mouth-philtrum-volume-decr','mouth-philtrum-volume-incr',.55*g.philt-.4*old);two('mouth-trans-down','mouth-trans-up',-.30*k*g.philt-.26*k*(g.noseL-(usual.noseL||0)*ripe)/* a longer nose carries the mouth down with it */-.10*old+.05*f-.12*m);two('mouth-trans-backward','mouth-trans-forward',k*.14*(g.lip*.5+g.chin*-.3)-.62*teeth);two('mouth-angles-down','mouth-angles-up',(man?.23:.15)+.10*(g.tilt*.4+g.cheek*.4)+(man?.04:-.02)*old/* old mouths sag by themselves: enough here to keep them from looking sour */);plus('mouth-laugh-lines-in',.28*old+.1*pos(g.cheek));plus('mouth-dimples-in',.25*pos(g.cheek+g.mouth-1));two('mouth-lowerlip-middle-down','mouth-lowerlip-middle-up',.16*(g.lipS-g.chin*.5)-.10);two('mouth-lowerlip-width-decr','mouth-lowerlip-width-incr',.4*(g.jaw*.5-g.lipS*.5))
 // Ears.
 two('ear-scale-decr','ear-scale-incr',k*(.19*g.ear-.14)+.06*m-.14*f+.12*old);two('ear-scale-vert-decr','ear-scale-vert-incr',.20*(g.ear*.5+g.len*.4)+.02*old+.34*grown-.50*f*old/* the kit's old women have long ears of themselves */);put('ear-trans-up',.34+.10*(1-grown)+.06*Math.sin(2*g.ear+g.skull));two('ear-wing-decr','ear-wing-incr',.30*(g.ear*.5+g.askew*.5-g.skull*.4)-.20);two('ear-lobe-decr','ear-lobe-incr',.40*(g.cheek*.5+g.philt*.5)-.10+.22*old*(1-.8*f));plus('ear-shape-square',.35*g.angle);plus('ear-shape-round',.35*-g.angle);two('ear-rot-backward','ear-rot-forward',.25*(g.tip-g.browS)*.7)
 // Neck and shoulders. They tell people apart from across a street: how the line falls from ear to arm, how the head is carried. (Smooth in the genes, for this is what a face in the shadow still shows.)
 {const s=(a,b,c)=>Math.sin(1.9*(raw[a]||0)+1.3*(raw[b]||0)+2.3*(raw[c]||0)),lean=s('len','skull','ear');const small=smooth(2,4.5,age)*smooth(14,8,age);put('shoulder-slope',grown*(.34*s('w','philt','len')+.06*f-.10*m)+.10*small);put('shoulder-width',grown*(.24*s('build','angle','templ')-.04*late)-.05*small);put('shoulder-forward',.16*grown*s('cheek','tip','skull'));put('neck-forward',.10*lean*grown+.06*old);plus('back-round',.05*old+(.10+.16*late)*lean)/* what the years do to everybody's back is in figure-body.js */;plus('neck-larynx',m*(.30+.30*s('noseP','chin','jaw'))*(1-.6*clamp(stout)));plus('neck-strong',m*grown*(.16+.22*s('angle','build','jaw'))*(1-late))}
 /* how thick a neck of that weight and age is says figure-body.js; here is what one has beside another */{const own=Math.sin(1.7*(raw.jaw||0)+1.1*(raw.len||0)+2.1*(raw.skull||0));two('neck-scale-horiz-decr','neck-scale-horiz-incr',.34*grown*own);two('neck-scale-depth-decr','neck-scale-depth-incr',.12*grown*own)}two('neck-scale-vert-decr','neck-scale-vert-incr',.07*g.len+.05*f-.05*m-.06*pos(build));plus('neck-double-incr',.20*build*smooth(20,50,age)+.10*stout*mix(.3,1,grown)+.45*old*(1-.5*thin));plus('x-neck-platysma',.18*old*(1+.5*thin)+.32*late*(1+.3*thin))
/* A sitting takes hours and nobody grins, but every mouth and brow settles its own way: corners a little up or firm, a slight frown, lids more or less open. */
 {const c=luck(3),d=luck(4),e=luck(5),b=luck(6),kid=1-ripe;plus('x-mouth-corner-puller',(.13-.02*kid)*smooth(.30,1,c)+.03*(1-kid));plus('x-mouth-compression',.20*smooth(.72,1,d)*(1-.7*kid));{/* one brow that stands higher, one corner that knows more than the other */const u=luck(43)*2-1,v=luck(44)*2-1,up=.26*Math.sign(u)*smooth(.25,1,Math.abs(u))*mix(.4,1,ripe),half=.17*Math.sign(v)*smooth(.35,1,Math.abs(v));if(Math.abs(up)>.01)S[up>0?'x-eyebrows-left-up':'x-eyebrows-right-up']=Math.round(Math.abs(up)*1e4)/1e4;if(Math.abs(half)>.01){S[(half>0?'l':'r')+'-cheek-smile']=Math.round(Math.abs(half)*.5*1e4)/1e4;S[half>0?'l-mouth-lift':'r-mouth-lift']=Math.round(Math.abs(half)*1e4)/1e4}}plus('x-mouth-depression',.10*smooth(.75,1,1-c)*(1-kid));const fr=.30*smooth(.60,1,e)*(1-kid);if(fr>.01){S['x-eyebrows-left-down']=S['x-eyebrows-right-down']=Math.round(fr*1e4)/1e4}else if(b>.80){const v=.16*smooth(.8,1,b);S['x-eyebrows-left-extern-up']=S['x-eyebrows-right-extern-up']=Math.round(v*1e4)/1e4}}
 /* A child beside the averages of growth(): the round brow and crown over a small face, full low cheeks, a face that narrows to a small chin from about five on, lips that stand forward. How much of each is the child's own, or all children would be one child. */
 {const t=(K,v=age)=>{let i=1;while(i<K.length-1&&K[i][0]<v)i++;const[a,b]=[K[i-1],K[i]];return mix(a[1],b[1],clamp((v-a[0])/(b[0]-a[0])))},own=n=>.55+.9*luck(n),full=Math.tanh(.45*g.cheek+.35*g.build);put('face-taper',t([[2,0],[4,.18],[7,.46],[11,.56],[14,.44],[19,0]])+(.30*smooth(3,8,age))*Math.tanh(-.55*g.face-.35*g.jaw-.25*g.build)*(age>18?.8:1)+.10*smooth(19,30,age)*(luck(11)-.5));
  if(age<17){put('cheek-low',t([[2,.40],[4,.34],[7,.25],[11,.17],[14,.10],[17,0]])*own(12)+.20*full*smooth(17,12,age));put('cheek-apple',t([[2,.60],[5,.60],[8,.42],[12,.16],[16,0]])*own(13));put('forehead-round',t([[2,.62],[5,.48],[8,.36],[12,.15],[16,0]])*own(14));put('skull-crown',t([[2,.12],[5,.30],[8,.34],[12,.20],[16,0]])*own(15));
   put('lips-forward',t([[2,.40],[5,.36],[8,.26],[12,.10],[16,0]])*own(16));put('eyes-apart',t([[2,.05],[5,.20],[12,.24],[16,.08],[18,0]])+.22*(luck(17)-.5))}}
 /* Growing old. Which way a face goes is its own: on some the skull comes through, on others the cheeks grow heavy and hang, most have something of both. */
 if(age>42){const a1=smooth(44,72,age),a2=smooth(58,86,age),v=n=>.45+1.1*luck(n),heavy=clamp(.5+.26*build+.55*(luck(21)-.5)),lean1=1-heavy;
  plus('age-skull',(.66*a1+.62*a2)*mix(.45,1.15,lean1)*v(22));plus('age-jowl',(.52*a1+.34*a2)*mix(.45,1.2,heavy)*v(23));plus('age-dewlap',(.30*a1+.72*a2)*v(24)*mix(1.1,.9,heavy));plus('age-droop',(.22*a1+.36*a2)*v(25));plus('age-hood',(.62*a1+.62*a2)*v(26));
  plus('age-sunken',(.10*a1+.62*a2)*(year?mix(1,.45,smooth(1915,1965,year)):.8)*v(27)*mix(1.1,.75,heavy));plus('flesh-spare',.55*a2*pos(lean1-.45)*1.8*v(28));plus('flesh-full',.34*a1*pos(heavy-.55)*2*(1-.4*a2));plus('ear-lobe-long',(.04*a1+.08*a2)*v(29))
  /* Past seventy-five it goes on: temples and the cheeks under the bone fall in, the lips are drawn in over the gums and thin, the cords of the neck stand out where it was full before, the jaw line hangs in folds. */
  const a3=smooth(70,88,age);if(a3){plus('age-skull',.30*a3*mix(.7,1.1,lean1));plus('age-sunken',.34*a3*(year?mix(1,.55,smooth(1915,1965,year)):.8)*v(27));plus('age-jowl',.26*a3*mix(.8,1.1,heavy));plus('age-dewlap',.16*a3);plus('age-droop',.24*a3);plus('age-hood',.20*a3);plus('x-neck-platysma',.34*a3);plus('forehead-temple-decr',.34*a3);plus('cheek-volume-decr',.26*a3);plus('head-fat-decr',.16*a3);plus('mouth-upperlip-height-decr',.22*a3);plus('mouth-lowerlip-height-decr',.16*a3);if(S['neck-double-incr'])put('neck-double-incr',-.45*a3*S['neck-double-incr'])}}
 // No face is the same on both sides.
 const a=.80*k*(1+.5*old);side('asym-brown-1',a*turn(.40,g.browS,2*g.brow));side('asym-brown-2',a*turn(.30,3*g.browH,g.w));side('asym-cheek-1',a*turn(.38,2*g.cheek,g.jaw));side('asym-cheek-2',a*turn(.24,3*g.bone,g.len));side('asym-eye-1',a*turn(.30,3*g.eye,g.gap));side('asym-eye-4',a*turn(.40,2*g.tilt,g.fold));side('asym-eye-8',a*turn(.40,2*g.fold,g.deep));side('asym-jaw-1',a*turn(.34,2*g.jaw,g.chin));side('asym-jaw-3',a*turn(.20,3*g.angle,g.chin));side('asym-mouth-1',a*turn(.48,3*g.mouth,g.lip));side('asym-mouth-2',a*turn(.34,2*g.lipS,g.philt));side('asym-nose-1',a*turn(.40,3*g.noseL,g.bridge));side('asym-nose-3',a*turn(.42,2*g.noseP,g.hump));side('asym-nose-4',a*turn(.30,3*g.tip,g.nostril));side('asym-ear-1',.7*turn(.45,3*g.ear,g.skull));side('asym-ear-4',turn(.30,2*g.ear,g.templ));side('asym-top-1',a*turn(.16,2*g.skull,g.templ));side('asym-temple-2',a*turn(.22,2*g.templ,g.w))
 // Colours.
 const red=clamp(raw.red||0),dark=clamp((raw.dark??.35)-(age<16?.20*smooth(16,3,age):0)-.02,-.1,1),sk=(raw.skin||0)-.35*red-(child?.25:0),w=clamp(weather),late1=6*smooth(.88,.97,raw.dark||0)/* where hair is black it greys later: under a third of it at 45 to 65 in Asia and Africa (Panhard and others 2012, Br J Dermatol 167, 865) */,
 // A few scattered grey hairs can precede the broader change.
 firstGrey=5*smooth(25,36,age)*smooth(55,38,age),
 greying=age>16?smooth(33+3*g.hairline-3*g.fold+late1,79+4*g.hairline-3*g.fold+late1*1.5,age+firstGrey+4*pos(w-.2)):0,hair=blend(scale(HAIR,dark),scale(RED,dark),smooth(.15,.8,red)),fr=clamp((.26*g.freckle-.16+.55*red+.20*pos(-sk-.4)-.7*pos((raw.dark||0)-.38))*mix(.75,1,w))*mix(1,.45,old)*mix(.15,1,smooth(2,11,age))
 const out={body:{weight:Math.round(1e4*clamp(heavy((build-(usual.build||0)*ripe)*mix(.7,1,smooth(8,20,age))/.95,{age,year,rank}),.02,1.2))/1e4,muscle:clamp((man?.53:.49)+.05*g.angle+.35*pos(w-.25)-(child?.04:0),.2,.88),shapes:S},
  skin:{...(at>12?{collar:Math.round(100*clamp((.22+.38*thin+.22*old*(1+thin)-.35*stout)*grown,0,.9))/100}:{}),col:hex(undertone(scale(SKIN,sk+tan(sk,Math.max(w,sun),sun>w)),+raw.gold||0)),ruddy:clamp(.44+.17*Math.tanh(.5*g.freckle-.6*g.skin+.5*build+.8*red)+.18*w-.08*late),weather:child?w*.4:w,freckles:fr,stubble:man&&age>=18?clamp(.16+.55*(raw.dark??.35)):0},
  eyes:{iris:hex(scale(IRIS,raw.eyes??-.6)),/* The upper lid stands 3.5 mm (spread .8) above the middle of the pupil in 760 eyes with a mean age of 58, alike in men and women, and higher in the young (Rana and others 2023, Int Ophthalmol 43). In 102 adults of 18 to 54 it is 3.8 mm (spread .6). Here .33 is 4.3 mm and .5 is 3.7 mm; under 2 mm (.80) a physician calls it a drooping lid. */lid:clamp(.52+.03*ripe+.10*g.fold-.07*g.eye+.15*old+(luck(7)-.5)*.34-.05*(1-smooth(5,13,age))-.03*smooth(8.5,7,age)-.12*f,.05,.85),...(age<15?{size:Math.round(1e3*(1+.02*smooth(15,9,age)))/1e3}:{}),
   // Old lids: the skin above hangs over the fold, the outer end sinks, bags fill, the opening narrows; hardly two people alike in how much.
   ...(age>46?(a1=>({fold:clamp((.22+.55*late)*a1*(.35+1.2*luck(31))+.10*g.fold*a1,0,.95),sag:clamp((.25+.50*late)*a1*(.4+1.2*luck(32)),0,.95),bag:clamp((.12+.40*late)*a1*(.2+1.6*luck(33)),0,.9),squint:clamp(.34*late*(.3+1.2*luck(34)),0,.45)}))(smooth(46,66,age)):{})},
  // Brows: 1 is the usual for the sex and age (face.js makes women's and children's finer and fair ones fainter). Heavy ones stay rare.
  brows:{density:clamp(1+.24*g.brow-.22*old*(man?0:1)+.20*((raw.dark??.35)-.40),.55,1.45),thick:clamp(1+.20*g.brow-.08*old*(man?0:1)+(man?.22*late*(luck(35)+.3):0),.62,1.55),len:clamp(1+.10*g.brow+.12*old*m,.75,1.35),arch:clamp((female?.30:.14)+.34*g.browS-.12*g.brow,-.7,.9),slope:clamp(.30*g.browS+.10*g.tilt-.12*old,-.7,.7),high:clamp(.35*g.browH,-.6,.6),gap:clamp(.38*g.gap-.18*g.brow,-.7,.8),wild:man?clamp(.05+.50*old*(.6+.3*g.brow)):.03,grey:clamp(greying*.8-.1)},
  lipTone:clamp(.25*g.lip+.2*(f?1:0)-.3*old,-1,1),
  /* the young have low foreheads; they rise with the years */hairline:{high:clamp(man?mix(.045,.13,smooth(20,42,age))+mix(.04,.13,smooth(20,42,age))*g.hairline+.26*old*clamp(.6+.4*g.hairline,0,1.4)-.03*young:mix(.02,.05,smooth(18,34,age))+mix(.045,.09,smooth(18,34,age))*g.hairline+.10*old-.03*young),temples:clamp((man?mix(.07,.13,smooth(20,36,age))+mix(.06,.13,smooth(20,36,age))*g.hairline:.03+.04*g.hairline)*smooth(20,25,age)+(man?.80*smooth(23,72,age)*clamp(.55+.52*g.hairline,.03,1.5):.10*old))},
  hair:{col:hex(blend(hair,lin('#8f877b'),.55*clamp(greying)*smooth(.02,.22,hair[1]))),grey:clamp(greying),curl:clamp(.12+.18*g.curl)}}
 // Use the same small variations at every sitting. Dedicated salts leave
 // the other draws, including the colour of the whole skin, undisturbed.
 if(age>=18&&Object.keys(raw).length){
  let salt=101
  const next=()=>luck(salt++)
  for(const key of ['foreheadTint','socketTint','underEyeTint','noseTint','cheekTint','mouthTint','jawTint','earTint'])
   out.skin[key]=+clamp(1.04*normal(next),-2.5,2.5).toFixed(2)
  // The face and neck tend to show similar grain. Oil changes
  // separately and has a smaller spread. Keep the same draw with age.
  const fine=normal(next),oil=normal(next),throat=normal(next)
  const amount=v=>+clamp(v,-.88,.90).toFixed(2)
  out.skin.fineGrain=amount((female?.07:-.21)+.38*fine)
  out.skin.oilBreakup=amount((female?.06:-.07)+.26*oil)
  out.skin.throatGrain=amount((female?.19:-.27)+.10*fine+.07*oil+.33*throat)
  // Diffuse tone, after removing highlights and the sitter's
  // overall complexion. The nose and chin tend to vary oppositely.
  const tone=x=>+clamp(x,-2.5,2.5).toFixed(2)
  const forehead=normal(next),nose=normal(next),cheek=normal(next)
  out.skin.foreheadTone=tone(-.36+.73*forehead)
  out.skin.noseTone=tone(-.29-.15*forehead+.35*nose)
  out.skin.cheekTone=tone(.08-.06*forehead+.25*cheek)
  out.skin.chinTone=tone(.21-.78*nose-.22*cheek+.88*normal(next))
  out.skin.fields=complexion(next)
  // The turn of the forehead and the hair cast their own shade.
  // Keep the variation in pigment slight, and centred on the
  // complexion. Draw after the fields to keep older seeds stable.
  out.skin.outerForeheadTone=tone(.16*Math.tanh(normal(next)))
  // Some complexions are almost clear, others show the small
  // islands of colour beneath the surface. Keep pore size separate.
  // Too much of the broad pigment competes with the warmer
  // patches on a pale forehead. Leave more room at the clear end.
  const mottle=amount(.42*normal(next))
  out.skin.mottle=mottle>0?amount(.27*Math.tanh(mottle/.39)):mottle
  // Light freckles can show even with dark hair. Keep the existing
  // family tendency and give the more freckled faces a wider range.
  const summer=clamp(.65*g.freckle-.12+.27*red+.15*pos(-sk-.4)-.21*pos(sk))
  out.skin.freckles=Math.max(fr,summer*mix(.68,1,Math.max(w,clamp(sun))))
 }
 return out}
// Broad changes of hue left after the regional tints. Mean shifts in
// a* and b*, outside to midline, from the forehead down to the chin.
// Pool both sides so that no direction of light is built into a face.
const fieldMeans=[
 [-1.1,-.1, 0,.8, .7,.7, .9,.9],
 [.2,1.2, -.3,.3, 0,-.1, 1,1],
 [.1,.8, 0,0, -.5,0, .3,1],
 [.2,-.1, -.7,1.2, .6,-.1, -.3,.3],
 [.7,-.1, -.9,-.5, .3,1.1, .9,1.2],
 [-.6,-.1, .3,0, 1.2,.4, -1.1,-.9],
 [-.3,-.1, -.5,-.1, -.1,0, 0,.6],
 [0,-.3, 0,.2, .9,1.2, .6,.1],
 [-.1,-.1, -.7,-.7, -.4,-.2, -1.9,-.4]
]
// The first three principal components of the symmetric part of
// the colour fields on 102 faces. Each row runs from the temple
// to the midline, in tenths of a Lab unit per standard deviation.
const fieldModes=[
 [
  [-3,-9, -7,-13, -3,-10, -4,-10],
  [-5,-9, -7,-9, -3,-5, -2,-5],
  [-4,-4, -3,-3, -5,-7, -4,-6],
  [-7,-6, -1,-6, -5,-6, 1,-3],
  [-6,-4, 3,5, -4,-7, -2,-4],
  [-6,-9, 0,-2, -4,-7, -3,-3],
  [-3,-7, -3,-5, -3,-5, -1,-2],
  [-1,-4, -2,-7, -1,-7, -3,-2],
  [0,0, -3,-10, -1,-9, 3,-4]
 ],
 [
  [-3,3, -5,6, -8,5, -8,5],
  [-5,2, -4,6, -6,3, -8,2],
  [-5,0, -2,1, -4,1, -8,0],
  [-3,3, -4,5, -6,2, -7,0],
  [2,0, 2,1, -5,4, -1,5],
  [-2,-2, 0,0, -8,2, -9,2],
  [-4,-1, -7,4, -9,4, -8,1],
  [-3,0, -8,4, -10,8, -7,3],
  [0,-1, -7,-1, -7,0, -5,1]
 ],
 [
  [-1,-2, -7,-6, -8,-5, -4,-3],
  [-2,-3, -3,-4, -5,-1, -7,-4],
  [1,4, 1,1, 2,3, 2,1],
  [1,4, 2,4, -2,-1, -5,-1],
  [2,4, -1,0, -4,0, -2,3],
  [6,2, 4,-1, -2,3, 5,8],
  [4,1, 7,2, 0,2, -2,1],
  [2,0, 6,2, -1,1, -2,5],
  [0,0, 4,2, 7,4, 8,1]
 ]
]
function complexion(next){
 // A shared draw for broad changes across the head. Only a
 // quarter of the remaining variation survives as local noise.
 const modes=fieldModes.map(()=>clamp(normal(next),-2,2))
 const fields=[],step=x=>+clamp(x,-5,5).toFixed(1)
 for(const [row,mean] of fieldMeans.entries()){
  const first=fields.length
  const base=mean.map((x,j)=>x+modes.reduce((t,v,k)=>t+v*fieldModes[k][row][j]*.1,0))
  for(let i=0;i<4;i++){
   const a=normal(next),b=.12*a+.993*normal(next)
   const pair=(x,y)=>[step(base[2*i]+.28*x),step(base[2*i+1]+.32*y)]
   fields[first+i]=pair(a,b)
   if(i<3){
    const c=normal(next),d=.12*c+.993*normal(next)
    fields[first+6-i]=pair(.46*a+.888*c,.46*b+.888*d)
   }
  }
 }
 return fields
}
/* How a head grows. The figure this library stands on is a stylised child: at four its face is a quarter too short under a jaw as broad as a boy's of thirteen, its eyes stand too close and too long, its ears are a doll's.
   What the average head lacks of the lengths measured on real people of that age (young adults and children of North America, from the tables of Farkas; pupils from surveys of soldiers; jaws of grown people after frontal portraits, where the outline below the lip is .76 to .81 of the cheeks), as shapes: [age, boys and men, girls and women], fitted by least squares.
   The last two are the braincase, which was too small for everybody and most of all for the young: breadth and length of the head after soldiers (tools/looks, skull.json: 154 x 200 mm men, 147 x 189 women) and, rounded, after children of the United States (Snyder and others 1977: 140 x 177 at four, 145 x 187 at ten, boys). */
const GROW=['head-scale-horiz','head-scale-vert','head-scale-depth','jaw-width',['eye-trans-in','eye-trans-out'],'eye-scale','mouth-scale-horiz','ear-scale-vert','nose-width3','chin-height','skull-wide','head-back-scale-depth'],GROWN=[
 [2,[0.35,0.6,0.55,-0.6,0.3,-0.6,0.15,0.45,0,0.15,1.55,0.6],[0.25,0.55,0.45,-0.55,0.3,-0.6,0.15,0.45,0,0.15,1.45,0.6]],
 [4,[0.2,0.55,0.4,-0.5,0.3,-0.5,0.2,0.55,0.05,0.15,1.35,0.5],[0.2,0.55,0.4,-0.5,0.3,-0.55,0.2,0.55,0.05,0.1,1.25,0.45]],
 [7,[0,0.4,0.25,-0.4,0.45,-0.35,0.4,0.6,0.15,0.1,1,0.32],[0.05,0.5,0.2,-0.35,0.4,-0.45,0.4,0.55,0.15,0.1,0.9,0.33]],
 [10,[-0.15,0.2,0.05,-0.3,0.4,-0.1,0.45,0.55,0.05,0.05,0.8,0.13],[0,0.3,0.1,-0.2,0.3,-0.25,0.4,0.6,0.1,0,0.7,0.15]],
 [13,[-0.05,0.2,0,-0.2,0.35,0.1,0.3,0.4,0,0,0.75,0.06],[0.15,0.45,0.1,-0.1,0.2,-0.2,0.3,0.45,0.05,-0.05,0.6,0.2]],
 [16,[0.05,0.3,0,-0.05,0.35,0.15,0.35,0.3,0.05,0.05,0.7,0.06],[0.25,0.5,0.1,-0.05,0.25,-0.2,0.25,0.4,-0.05,0,0.45,0.2]],
 [20,[0.05,0.3,-0.1,0.05,0.3,0.15,0.2,0.25,0.05,0.05,0.9,0.08],[0.15,0.4,0.05,0.05,0.25,-0.2,0.15,0.3,-0.1,-0.05,0.6,0.15]],
 [28,[0.05,0.15,-0.15,0.1,0.3,0.2,-0.1,0.2,0.05,0,0.93,-0.06],[0,0.2,-0.05,0.05,0.35,-0.15,-0.05,0.2,-0.1,-0.05,0.72,0.07]]]
const growth=(S,age,female)=>{let i=1;while(i<GROWN.length-1&&GROWN[i][0]<age)i++;const a=GROWN[i-1],b=GROWN[i],t=smooth(a[0],b[0],age),k=female?2:1;GROW.forEach((n,j)=>{const v=mix(a[k][j],b[k][j],t),one=n==='jaw-width'||n==='skull-wide';if(one){S[n]=Math.round(((S[n]||0)+v)*1e4)/1e4;return}
 const[less,more]=Array.isArray(n)?n:[n+'-decr',n+'-incr'],w=(S[more]||0)-(S[less]||0)+v;delete S[more];delete S[less];if(Math.abs(w)>.004)S[w<0?less:more]=Math.round(Math.abs(w)*1e4)/1e4});return S}
/* However many numbers push the same way, a head stays a head: every shape goes on ever more slowly towards the bound of its kind. Numbers up to a third of it hardly change. The growth of the head comes on top. Used by lib/person.cjs once the genes and the forms of a place are added up,
   and never on what a description asks for by name. */
const BOUND=[[/^nose-(saddle|bulb)/,.30],[/^nose-width3/,.85/* of all measures of a face this one differs most between peoples */],[/^nose-(greek|scale-depth|width1|volume)/,.52],[/^nose-/,.62],[/^mouth-(upper|lower)lip-(height|volume)/,.72],[/^mouth-scale/,.95],[/^mouth-/,.62],[/^cheek-(wide|front)/,1.1],[/^cheek-/,.62],[/^chin-/,.62],[/^head-(scale|back)/,.50],[/^head-(?!age)/,.42],[/^forehead-/,.46],[/^eye-(scale|trans)/,.60],[/^eye/,.72]]
likeness.calm=(S,age=35,female=false)=>{const o={};for(const k in S){const l=BOUND.find(b=>b[0].test(k))?.[1];o[k]=l?Math.round(l*Math.tanh(S[k]/l)*1e4)/1e4:S[k]}growth(o,age,female);/* the lids of the kit tear at the outer corner when they alone go far apart: beyond that the eyes move with all that is round them */const w=o['eye-trans-out']-.38;if(w>0){o['eye-trans-out']=.38;o['eyes-apart']=Math.round(((o['eyes-apart']||0)+w*.95)*1e4)/1e4}return o}
likeness.GENES=Object.keys(GENES);likeness.about=GENES;likeness.toll=toll
const normal=r=>Math.sqrt(-2*Math.log(1-r()*.999999))*Math.cos(6.28318*r())
/* A stranger from the north, r is a seeded chance 0..1. o: {dark, red, eyes, skin} to lean the colours another way. */
likeness.stranger=(r,o={})=>{const g={};for(const k of OLD)g[k]=normal(r);g.dark=clamp((o.dark??.40)+.22*normal(r));g.red=r()<(o.red??.12)?.35+.6*r():0;g.eyes=r()<(o.eyes??.68)?-.75+.35*normal(r):r()<.55?.35+.3*normal(r):1.3+.3*normal(r);g.skin=(o.skin??-.3)+.4*normal(r);return g}
/* A child of two parents: each gene comes mostly from one side or the other, with a little of its own. */
likeness.child=(a,b,r)=>{const g={};let tone=.5;for(const k of OLD){const x=+a[k]||0,y=+b[k]||0,t=r()<.5?.12+.22*r():.88-.22*r(),own=k==='red'||k==='dark'?.05:k==='eyes'||k==='skin'?.12:.42;g[k]=mix(x,y,t)+own*normal(r);if(k==='skin')tone=t}/* the undertone comes with the skin, from the same side, and takes no chance of its own */if(a.gold||b.gold)g.gold=mix(+a.gold||0,+b.gold||0,tone);g.dark=clamp(g.dark);g.red=clamp(g.red);return g}
/* ---- People of a place: one person drawn from a look of world/looks.json, which says how each field was found. ----
   local(look, r, {age, female}) -> {genes, bones, coil, beard 0..1, eyelids? {crease, inner}, forms? {slider: value}, face? {measure: where the mean of this people lies, for lib/head-hold.cjs}}. r is a seeded chance 0..1; it is asked equally often whatever the look says (forms come last).
     genes.dark [mean, sd]; darks [[share, mean, sd], ...] is used instead where hair comes in two kinds (golden or black, nothing between), darksChild under fourteen.
     genes.skin [middle, sd towards pale, sd towards dark]; genes.eyes [[share, mean, sd], ...]
     together {skin, dark, coil, bones:[..], any gene}: how much of a trait (its square is the share of the variance) hangs on one number per person. Only where people's forebears came from far apart: there skin, hair and
     features go together, loosely. In 7,342 Latin Americans ancestry explained 19 per cent of the variance of skin colour within a country, 8 of hair shape, 5 of hair colour and 5 of eye colour (Ruiz-Linares and others 2014,
     PLoS Genetics 10, e1004572, table 2); a look spans several countries, so the numbers there are a little higher.
     eyelids {crease, inner}: shares of grown people with a crease in the upper lid (one number, or men and women), and with a fold over the inner corner. A crease comes with the years: 45 per cent under ten, 57 in the teens, 68 in the twenties, 81 in the
     sixties, of 1,844 people in Hokkaido (Ishikawa 1995, Hokkaido Igaku Zasshi 70, abstract). face.js and media-oil.js draw them (spec.eyes.crease, spec.eyes.inner).
     forms {slider of world/shapes.cjs: [mean of men, mean of women, sd]}: the finer forms of nose, lips, cheekbones and ears, moved so far from where the genes leave them (tools/looks/relief.cjs says how they were found).
       A child has half of them, they come with growing up. Nobody lies more than two sd out.
   Fair hair goes with blue eyes: among 382 Danes 83 per cent of the light-haired had blue or grey eyes and 58 per cent of the darker (Mengel-From and others 2009, BMC Genetics 10:88, table 2). TIE is set to that; the shares of a look stay as they are. */
const TIE=.47,under=z=>.5*(1+Math.sign(z)*Math.sqrt(1-Math.exp(-2*z*z/Math.PI))),CREASE=[[5,.66],[15,.84],[25,1],[45,1.12],[65,1.19]],
 one=(L,p)=>{let t=p*L.reduce((n,x)=>n+x[0],0);for(const x of L)if((t-=x[0])<0)return x;return L[L.length-1]},pair=(v,d)=>Array.isArray(v)&&typeof v[0]==='number'?v:d,crease=(L,female)=>L.crease[female?1:0]??L.crease
/* People of one place differ more than the genes made them: beside the measured spread of grown men and women (nose 6 per cent in length and width, mouth 5.5 to 7, eyes apart 5.8, face 4.5: Farkas, Anthropometry of the Head and Face, 1994)
   ours came to two thirds of it, so that sitters in a row shared a nose and a mouth. The middle of a place stays where it is. */
const ROOM={noseL:1.45,noseP:1.4,noseW:1.35,hump:1.25,tip:1.2,bridge:1.15,mouth:1.45,lip:1.15,gap:1.45,len:1.25,chin:1.2,jaw:1.15,deep:1.15,philt:.9},ROOMS={nose:1.3,mouth:1.3}
const COLOUR=new Set(['dark','skin','gold','curl','eyes','red','freckle'])
likeness.local=(l,r,{age=35,female=false}={})=>{const G=l.genes||{},T=l.together||{},g={},Z={};for(const k in GENES)Z[k]=normal(r);const u=normal(r),lean=(w,z)=>w?w*u+Math.sqrt(1-w*w)*z:z
 // A picture that stands for a place should not be its rarest face: beyond one and a half spreads a form goes on at half pace. Colours keep their whole range.
 for(const k in GENES){const q=pair(G[k]),z=lean(q?T[k]:0,Z[k]),t=(COLOUR.has(k)||Math.abs(z)<1.5?z:Math.sign(z)*(.75+Math.abs(z)*.5))*(ROOM[k]||1);g[k]=q?q[0]+q[1]*t:t}if(!G.gold)delete g.gold
 const zd=lean(T.dark,normal(r)),D=one(age<14&&G.darksChild||G.darks||[[1,...pair(G.dark,[.9,.06])]],r());g.dark=clamp(D[1]+D[2]*zd);const red=r(),how=r();g.red=red<(G.red||0)?.35+.6*how:0
 const E=[...(G.eyes||[[1,1.6,.25]])].sort((a,b)=>a[1]-b[1]),e=one(E,under(TIE*zd+Math.sqrt(1-TIE*TIE)*normal(r)));g.eyes=e[1]+e[2]*normal(r)
 const S=pair(G.skin,[0,.4]),z=clamp(lean(T.skin,normal(r)),-2.2,2.2);g.skin=S[0]+z*(z<0?S[1]:S[2]??S[1])
 const s=l.spread??.12,bones=(l.bones||[0,0,1]).map((v,i)=>pos(v+s*lean(T.bones?.[i],normal(r))*(v>.02?1:.35))),zc=lean(T.coil,normal(r)),coil=clamp((l.coil?.[0]??0)+(l.coil?.[1]??.05)*zc);if(pair(G.curl))g.curl=G.curl[0]+G.curl[1]*zc/* one head, one kind of hair */
 const beard=clamp((l.beard??.5)+.19*normal(r),.02,1),a=r(),b=r(),c=r(),d=r(),L=l.eyelids;let i=1;while(i<CREASE.length-1&&CREASE[i][0]<age)i++;const[p,q]=[CREASE[i-1],CREASE[i]],more=mix(p[1],q[1],clamp((age-p[0])/(q[0]-p[0])))
 const F=l.forms,forms=F&&{};if(F){const grown=mix(.5,1,smooth(8,18,age));for(const k of Object.keys(F).sort()){const[m,w,sd]=F[k];forms[k]=Math.round(grown*((female?w:m)+sd*(ROOMS[k.slice(0,k.indexOf('/'))]||1)*clamp(normal(r),-2,2))*1e3)/1e3}}
 const face=l.face&&{};if(face)for(const k in l.face)face[k]=mix(.5,1,smooth(8,18,age))*l.face[k][female?1:0]
 return{genes:g,bones,coil,beard,...(F?{forms}:{}),...(face?{face}:{}),...(L?{eyelids:{crease:a<(crease(L,female)>=1?1:crease(L,female)*more)?.75+.25*b:.25*b*b,inner:c<(L.inner||0)?.45+.55*d:0}}:{})}}
/* The look of somebody whose forebears had two looks, t 0..1 of the second: everything lies between, eye colours keep their kinds. */
likeness.blend=(a,b,t)=>{const A=a.genes||{},B=b.genes||{},genes={},n=(x,y)=>Math.round(mix(x,y,t)*1e4)/1e4,row=(x,y)=>Array.from({length:Math.max(x.length,y.length)},(_,i)=>n(x[i]??x[x.length-1],y[i]??y[y.length-1]))
 for(const k of new Set([...Object.keys(A),...Object.keys(B)])){if(k==='darks'||k==='darksChild')continue;if(k==='red')genes.red=n(A.red||0,B.red||0);else if(k==='eyes')genes.eyes=[...(A.eyes||[]).map(([w,...x])=>[w*(1-t),...x]),...(B.eyes||[]).map(([w,...x])=>[w*t,...x])];else genes[k]=row(pair(A[k],[0,1]),pair(B[k],[0,1]))}
 const lid=x=>x.eyelids?{crease:[crease(x.eyelids),crease(x.eyelids,true)],inner:x.eyelids.inner||0}:{crease:[1,1],inner:0};return{name:`${a.name} / ${b.name}`,genes,bones:row(a.bones||[0,0,1],b.bones||[0,0,1]),spread:n(a.spread??.12,b.spread??.12),coil:row(a.coil||[0,.05],b.coil||[0,.05]),beard:n(a.beard??.5,b.beard??.5),together:{...a.together,...b.together},
  ...(a.forms||b.forms?{forms:Object.fromEntries([...new Set([...Object.keys(a.forms||{}),...Object.keys(b.forms||{})])].map(k=>[k,row(a.forms?.[k]||[0,0,b.forms[k][2]],b.forms?.[k]||[0,0,a.forms[k][2]])]))}:{}),
  ...(a.face||b.face?{face:Object.fromEntries([...new Set([...Object.keys(a.face||{}),...Object.keys(b.face||{})])].map(k=>[k,row(a.face?.[k]||[0,0],b.face?.[k]||[0,0])]))}:{}),
  ...(a.eyelids||b.eyelids?{eyelids:{crease:row(lid(a).crease,lid(b).crease),inner:n(lid(a).inner,lid(b).inner)}}:{})}}
if(typeof module!=='undefined'&&module.exports)module.exports=likeness;if(typeof SI!=='undefined')SI.likeness=likeness
}
