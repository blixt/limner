/* Beards, whiskers and moustaches, 1450-2026. Uses SI.comb from hair-men.js. Places are on the standard head (see standard-head.png).

   spec.beard = {style, ...}: col '#hex' (the hair, a little redder), grey 0..1 (a little ahead of the hair), greyCol, thick 0..1 (.5), length: times the usual (1), wave 0..1, curl 0..1, shine (.06),
      lip: 'none' (upper lip shaved), 'thin' or 'curled' (ends turned up): the moustache that belongs to a full, trimmed, spade, pointed or patriarch beard; whiskers have none unless it says 'full', 'thin' or 'curled', wide 0..1 (wreath: higher on the jaw), broad 0..1 (patriarch: as wide below as the face, cut round)

   STYLES: spade 1500-1625 (clergy to 1690), pointed 1565-1650, vandyke 1600-1655, small1660 1650-1692, patriarch: old men 1500-1920, full 1450-1500 and 1840-2026,
      trimmed 1850-2026, wreath = chinstrap 1825-1915 (lip and chin shaved), whiskers 1812-1865, chops 1830-1890, burnsides 1845-1890, walrus 1865-1925,
      moustache = chevron 1790-1946 (soldiers first, everybody from 1865), handlebar 1885-1920, goatee 1890-1915, toothbrush and pencil 1925-1940 only, moustache1975 1968-1990,
      short and stubble 1990-2026. The shadow of a shaved beard is made by face.js.

   A beard is up to four growths, each combed its own way: the moustache (from the groove under the nose down and outwards), the cheeks and side whiskers
   (down and a little back), the chin (down and forward) and the throat under the jaw. A style says where the razor went, how long the hair is, and how the outline is trimmed. */
{
const {clamp,mix,smooth,linear}=SI,$=SI.small
const line=(...p)=>{const A=Float64Array.from(p,q=>q[0]),Y=Float64Array.from(p,q=>q[1]),N=p.length;return $('num.beard line',{N,A,Y},x=>{let i=0;while(i<N-2&&A[i+1]<x)i++;const f=clamp((x-A[i])/(A[i+1]-A[i]));return mix(Y[i],Y[i+1],f)})}
/* ---- where it grows ---- */
// Edge of the upper lip, and the slope from the wing of the nose to outside the corner of the mouth.
const LIP=line([0,6.695],[.06,6.71],[.10,6.708],[.16,6.690],[.21,6.655],[.26,6.612],[.36,6.56]),NOSE=line([0,6.83],[.05,6.825],[.10,6.80],[.17,6.765],[.24,6.725],[.33,6.655],[.42,6.59])
const lipHair=(x,y,z,n,o={},top=null)=>{const ax=Math.abs(x),edge=top??LIP(ax);if(z<1.15||y>6.87||(n&&n[1]<-.55))return 0;return(n?smooth(.30,.60,n[2]+.8*Math.max(0,ax-.15)):1)*(top==null?smooth(-.004,.016,y-edge-(o.gap||0)):smooth(0,.009,y-edge-(o.gap||0)))*smooth(.012,-.062,y-NOSE(ax))*smooth((o.out??.36)+.03,(o.out??.36)-.05,ax)*(o.strip?smooth(o.strip+.014,o.strip-.010,y-edge-(o.gap||0)):1)*mix(1,.55,smooth(.022,.0,ax)*smooth(6.74,6.80,y))}
// Upper edge of the beard on the cheek, by how far forward the point lies. low 0 = high and full, 1 = cut well down.
// Lower edge on the side: the hair stops soon below the bone of the jaw.
const JAW=line([.50,6.55],[.70,6.34],[.90,6.14],[1.05,6.0],[1.3,5.95])
const CHEEK=line([.55,7.12],[.76,7.02],[.92,6.86],[1.08,6.71],[1.22,6.645],[1.36,6.62]),cheekHair=(x,y,z,o,noise)=>{const ax=Math.abs(x);if(ax<.16||z<.50)return 0;const top=CHEEK(z)-(o.low||0)*.22*smooth(.75,1.1,z)+(noise(z*17+5,y*13+(x>0?40:0))-.5)*(o.low>.3?.05:.09)+(noise(z*6+11,x>0?40:0)-.5)*(o.low>.3?.02:.10),ear=smooth(.60,.70,z+.22*smooth(6.86,6.55,y)),low=smooth(-.03,.10,y-JAW(z));return smooth(.07,-.20,y-top)**1.4*ear*low*smooth(.20,.30,ax)}
// Chin with its bare patches on both sides of the tuft under the lip. full: a grown beard closes them with short hair, right up to the lower lip and round the corners of the mouth.
const ROUND=line([0,6.505],[.12,6.50],[.22,6.525],[.29,6.60],[.36,6.66],[.42,6.68]),chinHair=(x,y,z,full)=>{const ax=Math.abs(x);if(ax>.56||z<.95)return 0;const wide=mix(.50,.355,smooth(6.38,6.66,y));const tuft=smooth(.085,.045,ax)*smooth(6.505,6.475,y),body=smooth(6.44,6.36,y+.10*smooth(.10,.20,ax)*smooth(.34,.24,ax)-.06*smooth(.24,.34,ax)),round=full?smooth(.03,-.04,y-ROUND(ax))*mix(.72,1,smooth(6.50,6.40,y)):0;return Math.max(Math.max(tuft,body)*smooth(.42,.30,ax),round*smooth(wide+.04,wide-.05,ax)/* beside the mouth its edge runs from the end of the moustache outwards to the cheek, not straight down */)}
/* Unroll the standard head in sagittal strips. The shelf under the jaw
   turns through a quarter circle onto the throat, higher and farther
   back on either side. Measure the fade in dm along that bend. */
const throatHair=(x,y,z,o)=>{
 const ax=Math.abs(x)
 if(y>6.54||z<.35||ax>.48)return 0
 const side=x*x,r=.15,u=.86-1.30*side-z,v=y-6.005-1.3*side
 const arc=r*Math.atan2(Math.max(0,u),Math.max(0,v))+Math.min(0,u)-Math.min(0,v)
 const end=.35-(o.throat??6.02)+6.02-.09*smooth(.18,.44,ax)
 return smooth(end+.10,end-.14,arc)*smooth(.35,.55,z)*smooth(.48,.33,ax)*smooth(6.53,6.32,y)
}
/* Shaved roots are dense to the rim of the jaw. On the flat underside
   they thin to a third, then disappear round the bend of the neck.
   Both the colour in the skin and the short hairs follow this fade. */
const shaved=(x,y,z)=>{
 if(y>6.58||z>1.45)return 1
 const side=x*x,behind=1.43-1.72*side-z
 const rim=smooth(.01,.29,behind)*smooth(6.40,6.17,y-1.26*side)
 return 1-rim*(1-.33*throatHair(x,y,z,{throat:6.115}))
}
/* The hair of the temple that was not cut comes down before the ear and joins every beard to the head: FORE and AFT, how far forward and back that strip reaches at a height; lower down it is the whisker on the cheek. */
const FORE=line([6.40,.66],[6.52,.80],[6.66,.925],[6.84,.965],[7.02,.905],[7.20,.835],[7.5,.80]),AFT=line([6.40,.62],[6.60,.585],[6.80,.56],[6.90,.60],[7.0,.625],[7.5,.63])
const templeHair=(x,y,z,noise)=>y<6.62||y>7.60||z<.55||z>1?0:2.4*smooth(-.03,.07,mix(.80,FORE(y),.35)+(noise(y*13+(x>0?40:0),3.3)-.5)*.05-z)*smooth(-.01,.035,z-AFT(y))*smooth(6.62,6.82,y)*smooth(7.60,7.48,y)
/* Every painter takes hair with the beard's number at the height of the eyes for a brow and lifts it off. The strip before the ear is hair of the head, and goes by that number (3). */
const parted=(J,set)=>{const{P,K,ink,mat}=set,n=P.length/4/K|0,I=SI.ink.size,up=[],low=[];for(let i=0;i<n;i++){const o=i*K*4,r=J.rest(P[o],P[o+1],P[o+2]);(r[1]>7.0&&r[2]<1?up:low).push(i)}if(!up.length||!ink)return[set]
 const some=(l,id)=>{const p=new Float32Array(l.length*K*4),q=new ink.constructor(l.length*I);l.forEach((i,j)=>{p.set(P.subarray(i*K*4,(i+1)*K*4),j*K*4);q.set(ink.subarray(i*I,(i+1)*I),j*I)});return{...set,P:p,ink:q,mat:{...mat,id}}};return[some(low,4),some(up,3)]}
/* ---- one growth ---- */
const DOWN=[0,-1,0]
const colour=(ctx,b)=>{const h=ctx.spec.hair||{},own=!b.col,c=SI.mane.settled(ctx,h),grey=b.grey??(g=>clamp(g*(.70+.45*clamp((g-.15)/.30))/* a few white hairs in dark hair do not make a grey beard */))(h.grey??c.grey);let lin=linear(b.col||h.col||'#5b4632');if(own&&lin[0]>.02/* black hair has a black beard */){const m=(lin[0]+lin[1]+lin[2])/3;lin=[mix(lin[0],m*1.55,.35)*1.04,mix(lin[1],m*.88,.30),mix(lin[2],m*.55,.25)]}return{lin,col:b.col||h.col||'#5b4632',grey,greyCol:b.greyCol||h.greyCol||'#cbc8c1',shine:b.shine??.06,vary:1.15}}
/* full(ctx, b, q): q {lip, cheek, chin, throat: each false or options; len(rest) dm; high dm; shape(rest,g) > 0 inside the trimmed outline; curl, wave, stand, lock, sag} */
const grow=(ctx,b,q0)=>{let q=q0;if(q.lip&&b.lip==='none')q={...q,lip:null};else if(q.lip&&b.lip==='thin')q={...q,lip:{...q.lip,len:q.lip.len*.7,count:2200,wisps:420,high:.035}};else if(b.lip==='curled')q={...q,lip:{len:.40,side:1.9,trim:-.02,high:.07,out:.275,wrap:0,lift:.15,count:7000,wisps:720,lock:.75,locks:30,clump:.8,frizz:.1,grow:.2,tip:{from:.24,path:[[.36,6.62,1.44],[.46,6.62,1.38],[.53,6.68,1.32],[.54,6.76,1.31]]}}};
 const n=ctx.noise,tint=colour(ctx,b),thick=mix(.7,1.3,b.thick??.5),L=(b.length||1),out=[],H=SI.mane.headOf(ctx)
 // On a grown beard the weight hangs from the chin. The same
 // length on the back of the jaw would leave a second skirt at the neck.
 const full=(b.style==='full'||b.style==='trimmed')&&!!q.chin&&!!q.cheek
 const region=q.region||$('region.beard',{q,n,CHEEK,JAW,FORE,AFT,ROUND,full},(r,nn)=>{const[x,y,z]=r;if(y<5.75||y>7.6)return 0;let d=0;if(q.cheek)d=Math.max(d,cheekHair(x,y,z,q.cheek===true?{}:q.cheek,n),templeHair(x,y,z,n));if(q.chin)d=Math.max(d,chinHair(x,y,z,q.cheek&&q.chin)*(q.chinWide?smooth(q.chinWide+.05,q.chinWide-.05,Math.abs(x))*smooth(1.22,1.34,z):1));if(q.throat)d=Math.max(d,throatHair(x,y,z,q.throat===true?{}:q.throat)*(q.chinWide?smooth(q.chinWide+.05,q.chinWide-.05,Math.abs(x))*smooth(1.20,1.32,z):1));if(q.mask)d*=q.mask(x,y,z)
  if(full){
   // A scattering of shorter roots continues up the cheek, in front
   // of the longer whiskers that hang from the sideburn.
   if(y>6.36&&y<6.98&&z>.78){
    const fringe=cheekHair(x,y-.12,z,q.cheek===true?{}:q.cheek,n)
    d=Math.max(d,fringe*(.29+.27*n(x*21+1,z*19)))
   }
   // Fade across the underside of the jaw before the throat turns down.
   const below=smooth(6.39,6.14,y-1.08*x*x)
   const back=smooth(.055,.43,1.4-1.70*x*x-z)
   const patch=smooth(.22,.77,n(x*13+2,y*15+z*4))
   const edge=1-smooth(.16,.67,d)
   d*=mix(1,.018,below*back)*smooth(5.96,6.16,y-.58*x*x)*mix(1,.50+patch*.78,edge)
  }
  return d*(q.even?1:mix(.72,1,n(x*9+20,y*9+z*5)))})
 if(q.cheek||q.chin||q.throat||q.region){SI.mane.tintScalp(ctx,region,tint,q.scalp??(full?.37:.45),true)
  const u1=ctx.rnd('beard outline'),own=[u1(),u1(),u1()],rough=q.rough??(q.ragged>.4?1:.35),outline=$('place.outline',{rough,n,own},r=>{const x=r[0]*2.6;return rough*((n(x+own[0]*20,3.3)-.5)*.62+(own[1]-.5)*.34*r[0]/.5-(own[2]<.22?.34*Math.exp(-((r[0]/.13)**2)):own[2]>.72?-.30*Math.exp(-((r[0]/.2)**2)):0)+(n(r[0]*11+40,r[2]*9)-.5)*.40)*smooth(6.45,6.0,r[1])})
  const flow=q.flow||$('flow.beard',{q,full},(r,g,t)=>{const[x,y,z]=r,s=Math.sign(x)||1,under=smooth(6.24,6.12,y),front=smooth(.95,1.3,z),mouth=smooth(6.38,6.52,y)*front;
   // The side growth follows the cheek inward on its way down.
   const jaw=full?.47*smooth(6.96,6.34,y)*smooth(.31,.53,Math.abs(x)):0
   return[-s*(q.side??.10)*(1-front)-s*jaw+x*(q.fan??-.12)*front*(1-mouth)-x*.9*mouth*smooth(.10,.25,Math.abs(x)),-1,mix(.12,.35,front)*(1-under)+under*(q.jut??.75)]})
  const growth=full?$('high.beard length',{},(r,g)=>{
   const x=r[0],y=r[1],z=r[2]
   const chin=smooth(.94,1.38,z)*smooth(6.51,6.28,y)
   const under=smooth(6.38,6.13,y-1.01*x*x)*smooth(.09,.43,1.40-1.78*x*x-z)
   const border=smooth(.04,.69,g.den)
   return (.83+.16*chin)*mix(1,.23,under)*mix(.66,1,border)
  }):null
  out.push(...parted(H.jaw,SI.comb(ctx,{name:'beard',jaw:true,tint,area:q.area,count:Math.round((q.count||(full?17600:23000))*mix(.75,1.15,b.thick??.5)),wisps:q.wisps||2000,K:q.K||14,region,flow,
   high:typeof q.high==='function'?$('high.beard own',{thick,q,growth},(r,g)=>thick*q.high(r,g)*(growth?growth(g.rest,g)*mix(.33,1,smooth(.90,1.30,g.rest[2])):1)):$('high.beard',{thick,q},(r,g)=>thick*(q.high||.12)),
   fall:q.fall===undefined?$('fall.beard',{},r=>smooth(6.42,6.10,r[1])*.9):q.fall,
   len:$('len.beard',{q,L,growth},g=>Math.max(g.rest[1]>6.78&&g.rest[2]<.95&&q.len(g.rest,g)>.07?.17:0,L*q.len(g.rest,g)*(growth?growth(g.rest,g):1)*(.80+.35*g.c)*(q.cheek&&q.chin&&!q.region?mix(.42,1,smooth(7.10,6.62,g.rest[1]))*mix(1,.55,smooth(6.40,6.50,g.rest[1])*smooth(1.15,1.3,g.rest[2])):1))),
   cut:q.shape?$('high.beard cut',{q,outline},(r,g)=>q.shape(r,g)+outline(r)+(g.rest[1]>6.76&&g.rest[2]<.95?2*smooth(6.76,6.92,g.rest[1]):0)):null,
   stand:q.stand??(full?.14:.45),stiff:q.stiff??.55,rise:q.rise??.12,sag:q.sag??.1,lock:q.lock??.5,locks:q.locks||150,clump:q.clump??.55,spread:q.spread??(full?.028:.040),deep:.6,frizz:q.frizz??.45,wave:(b.wave??q.wave??.4)*.05,waveSize:q.waveSize||.32,curl:(b.curl??q.curl??.25)*.06,curlSize:q.curlSize||.26,ragged:(q.ragged??.35)*(rough>.5?1.25:1),width:q.width||(full?.00128:.0025),taper:rough>.5?.85:.7,loose:rough>.5?.10:0,...(full?{fly:.004,stray:.004}:{}),id:4})))}
 const strands=out.map(even)
 if(q.lip){
  // The wide stubble fan crosses the part and sends hairs across the lips.
  const row=lip(ctx,b,q.lip,tint,L)
  strands.push(freeLip(b,q.lip)?row:even(row))
 }
 return{strands}}
/* The hairs that are drawn beside each of these stand in its gaps, not in a tuft round it: stubble is strewn, and does not grow in little combs. */
const even=s=>{const{P,K,mat}=s||{},h=mat?.hair;if(!h?.fan)return s;const n=P.length/4/K|0;if(!n)return s;let l=0,m=0;for(let i=0;i<n;i+=Math.max(1,n>>7)){const a=i*K*4,b=a+(K-1)*4;l+=Math.hypot(P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]);m++}l/=m;const f=mix(.024,.013,smooth(.06,.40,l));return{...s,mat:{...mat,hair:{...h,fan:[Math.max(h.fan[0],f),Math.max(h.fan[1],f),Math.max(h.fan[2],f*mix(1,.7,smooth(.1,.5,l))),Math.max(h.fan[3],.35)],wander:(h.wander||0)*mix(.4,1,smooth(.05,.3,l))}}}}
/* The moustache. m {len dm, out: how far it reaches to the side, gap: bare strip above the lip, strip: height of the hair above that (a pencil line), trim: height above the edge of the lip where it is cut (negative = hangs over), side: 0 straight down .. 2 combed outwards, tip: [[x,y,z],...] a path that the ends follow, high, middle: density in the groove, kids: hairs sharing one guide} */
const freeLip=(b,m)=>!m.tip&&!m.strip&&!m.split&&b.style!=='toothbrush'
const lip=(ctx,b,m,tint,L=1)=>{const tip=m.tip,thick=mix(.75,1.25,b.thick??.5)
 // A natural moustache has a part at the philtrum. The upper and
 // outer ranks are sparse, with short, fine tips at the mouth corners.
 // Leave the barber's lines and trained curls on their own comb.
 const natural=freeLip(b,m)
 const own=ctx.rnd('moustache growth'),mass=b.thick??(.23+.52*own()),part=.009+.025*own()
 const n=ctx.noise
 const roots=natural?$('region.lip growth',{m,LIP,NOSE,part,n,mass},(r,nn)=>{
  const x=r[0],y=r[1],ax=Math.abs(x)
  const groove=mix((m.middle??.22)+.39*mass,1,smooth(.002,part,ax))
  const edge=smooth(.008,-.064,y-NOSE(ax))*smooth((m.out??.36)+.012,(m.out??.36)-.09,ax)
  return lipHair(x,y,r[2],nn,m)*groove*mix(.47,1,edge)*(.55+.78*n(x*23,y*19))
 }):m.split?(r,n)=>lipHair(...r,n,m)*smooth(m.split-.008,m.split+.018,Math.abs(r[0])):$('region.lip',{m,LIP,NOSE},(r,n)=>lipHair(r[0],r[1],r[2],n,m))
 // Hair that strays above the upper outline is brought down again, so that the edge under the cheek stays tidy.
 const TX=tip&&Float64Array.from(tip.path,p=>p[0]),TY=tip&&Float64Array.from(tip.path,p=>p[1]),TZ=tip&&Float64Array.from(tip.path,p=>p[2]),comb=$('flow.lip comb',{tip,TX,TY,TZ,m},(r,g,t)=>{const[x,y,z]=r,s=g.side,ax=Math.abs(x);if(tip&&ax>tip.from){let i=0;while(i<TX.length-1&&TX[i]<ax+.02)i++;const d=[s*(TX[i]-ax)+s*.02,TY[i]-y,TZ[i]-z],l=Math.hypot(...d)||1;return[d[0]/l,d[1]/l,d[2]/l]}const o=(m.side??.9)*(.25+Math.min(ax,.2)*3.2)*(1-(m.wrap??.5)*smooth(.22,.36,ax));return[s*o,-1+(m.lift||0)*smooth(.05,.25,ax),.12-ax*1.1]})
 const flow=$('flow.lip',{comb,NOSE,natural},(r,g,t)=>{const q=comb(r,g,t),ax=Math.abs(r[0]),up=clamp((r[1]-NOSE(ax)+.02)/.05)*smooth(.36,.27,ax);if(natural){
  const turn=.38+.49*g.b+.27*smooth(.035,.18,ax)
  return [q[0]*turn,q[1]-.58*up,q[2]]
 }return up?[q[0],q[1]-up*1.4,q[2]]:q})
 // Young men have less of it. reach: how far to the side it goes, just past the corner of the mouth when it stands alone.
 const lad=tip?1:mix(.62,1,smooth(19,34,ctx.age)),reach=m.reach??.355
 const count=natural?Math.min(m.count||5200,1640+(m.len>.2?520:0))*mix(.64,1.31,mass):(m.count||5200)*mix(.75,1.2,b.thick??.5)
 const wisps=natural?Math.round(Math.min(m.wisps||620,count*.46,640)):m.wisps||620
 return SI.comb(ctx,{name:'moustache',jaw:true,tint,kids:m.kids,count:Math.round(count*mix(.7,1,lad)),wisps,K:14,region:roots,
  side:$('side.lip',{},r=>r[0]>0?1:-1),flow,
  high:$('high.lip',{thick,lad,m,tip,natural},(r,g)=>{const ax=Math.abs(r[0]);return thick*lad*(natural?Math.min(.032,m.high||.06)*mix(.35,1,g.den):m.high||.06)*(tip?1:.86)*mix(1,tip?.55:.36,smooth(.08,.33,ax))*(1-.30*smooth(.045,.0,ax))}),
  fall:tip?$('fall.lip tip',{tip},r=>smooth(tip.from-.02,tip.from+.06,Math.abs(r[0]))):$('fall.lip',{},r=>smooth(6.66,6.60,r[1])*.7),
  len:$('len.lip',{L,lad,m,tip,reach,natural},g=>L*lad*m.len*(1+(m.grow??.6)*Math.abs(g.rest[0])*2)*(natural?.76+.58*g.c:.82+.3*g.c)*(tip||reach>.42?1:1-.34*smooth(.19,.35,Math.abs(g.rest[0])))),
  cut:$('high.lip cut',{tip,LIP,m,reach,lad,natural},(r,g)=>{const ax=Math.abs(r[0]);if(tip)return ax<tip.from-.06?r[1]-LIP(ax)-(m.trim??-.03)+.03*g.a:1;return Math.min(reach+(natural?.12:reach>.42?.03:.085)*(g.b-.5)-ax,r[1]-(ax<.30?LIP(ax):LIP(.30)-(ax-.30)*1.2)-(m.trim??-.03)*mix(.6,1,lad)+(reach>.42?.034*smooth(.11,.03,ax):0)/* a grown beard leaves no gap under the nose */+(natural?.031:.030)*g.a+(m.drop||0)*smooth(.18,.30,ax))}),
  stand:natural?.10:.20,stiff:.5,rise:.06,sag:0,rootSpread:.2,lock:m.lock??(natural?.15:.45),locks:m.locks||70,clump:m.clump??(natural?.22:.5),spread:natural?.018:.030,deep:.6,frizz:m.frizz??(natural?.12:.22),wave:(b.wave??.2)*.02,waveSize:.25,ragged:natural?.35:.3,
  width:m.width??(natural?.00074:.0027),taper:natural?.92:.7,id:4,
  ...(natural?{stray:0,fly:0,life:.15,wander:.0012,along:.8}:{})})}
/* ---- outlines ---- */
const egg=(cx,cy,cz,rx,ry,rz)=>$('high.egg',{cx,rx,cy,ry,cz,rz},(r,g)=>1-(r[0]-cx)**2/rx**2-(r[1]-cy)**2/ry**2-(r[2]-cz)**2/rz**2+(g.a-.62)*.30)
// A chin beard cut to a point: narrow from the front and from the side. deep: how thick it is from front to back at the top; a big number leaves the sides alone.
const point=(bottom,w,tip=.05,deep=.30)=>$('high.point',{bottom,tip,w,deep},(r,g)=>{const y=r[1],k=clamp((y-bottom)/(6.45-bottom))**.8,fwd=1.44+.10*(1-k);return Math.min((y-bottom)*4,mix(tip,w,k)-Math.abs(r[0]),mix(tip*1.6,deep,k)-Math.abs(r[2]-fwd))+(g.a-.6)*.06})
const S={},style=(names,make)=>names.split(' ').forEach(n=>S[n]=make)
// 1500-1610: the full beard of the Reformation, and a shorter one squared off.
style('spade',(c,b)=>grow(c,b,{lip:{len:.24,trim:-.03,high:.055,side:.8,out:.37,wrap:.9,grow:.3,reach:.44},cheek:{low:.15},chin:true,throat:true,len:$('high.beard spade len',{},r=>mix(.30,1.15,smooth(1.0,1.35,r[2]))),high:$('high.beard spade',{},(r)=>mix(.13,.24,smooth(1.0,1.35,r[2]))),shape:$('high.beard spade shape',{egg},(r,g)=>Math.min(egg(0,6.35,.95,.68,.98,.88)(r,g),(r[1]-5.62-.5*r[0]**2)*3+(g.b-.5)*.7)),wave:.6,waveSize:.45,lock:.5,locks:210,ragged:.5}))
// 1600-1650: pointed chin beard and moustache brushed out and up.
style('vandyke',(c,b)=>grow(c,b,{lip:{len:.27,side:1.5,trim:.0,out:.26,wrap:0,high:.05,tip:{from:.23,path:[[.34,6.655,1.44],[.42,6.71,1.38],[.47,6.78,1.35]]}},chin:true,chinWide:.17,throat:{throat:6.12},len:$('high.beard vandyke len',{},()=>.78),high:.16,shape:point(5.82,.20,.045),wave:.35,lock:.7,locks:60,count:6500,wisps:700,jut:.6}))
// Short trimmed pointed beard with whiskers, 1570-1640 (as worn with a ruff).
style('pointed',(c,b)=>grow(c,b,{lip:{len:.20,side:1.0,trim:-.02,out:.34,high:.050,wrap:.6,grow:.3,reach:.42},cheek:{low:.35},chin:true,throat:true,len:$('high.beard pointed len',{},r=>mix(.10,.62,smooth(1.02,1.38,r[2]))),high:$('high.beard pointed',{},r=>mix(.05,.16,smooth(1.0,1.38,r[2]))),shape:$('high.beard pointed shape',{point},(r,g)=>r[2]>1.0?point(5.82,.40,.06,.62)(r,g):1),wave:.4,lock:.55}))
// 1650-1690: a thin line on the upper lip.
style('small1660',(c,b)=>grow(c,b,{lip:{len:.13,side:1.6,out:.27,gap:.045,trim:.03,high:.03,count:1500,wisps:260}}))
// 1840-1900: the seaman's wreath, from ear to ear under the jaw; lip and chin shaved. Very common among fishermen, farmers and clergymen.
const WREATH=line([.55,7.4],[.80,7.10],[.94,6.80],[1.06,6.48],[1.18,6.33],[1.32,6.255],[1.6,6.22])
// Short thin hairs with skin between them along the upper edge, longer and closer under the jaw, and an outline that follows the round of the chin.
const wreathTop=(b,z)=>WREATH(z)+(b.wide||0)*.10,wreathIn=(b,r)=>smooth(.0,.24,wreathTop(b,r[2])-r[1])
style('wreath chinstrap',(c,b)=>grow(c,b,{cheek:{},chin:true,throat:{throat:5.98},region:$('region.beard wreath',{b,WREATH,c,FORE,AFT},(r)=>{const[x,y,z]=r;if(y>7.6||y<5.8)return 0;const q=x>0?3:9,top=wreathTop(b,z)+(c.noise(z*13,q)-.5)*.07+(c.noise(z*41,q+y*20)-.5)*.05,ear=smooth(.58,.68,z+.24*smooth(6.86,6.55,y));return Math.max(templeHair(x,y,z,c.noise),smooth(.05,-.17,y-top)**1.2*ear*smooth(5.96,6.10,y-.16*smooth(1.0,.7,z)))}),shape:egg(0,6.45,.86,.80,.66,.80),ragged:.55,flow:$('flow.beard wreath',{},(r,g)=>{const[x,y,z]=r,s=Math.sign(x)||1,low=smooth(6.75,6.35,y),under=smooth(6.26,6.14,y);return[s*(.14+.20*low)*(1-under*.4),-1+.35*under,.10+low*.25+under*.70]}),len:$('high.beard wreath len',{b,WREATH},r=>mix(.10,.36,smooth(6.95,6.35,r[1]))*mix(.32,1,wreathIn(b,r))),high:$('high.beard wreath',{b,WREATH},r=>mix(.05,.19,smooth(6.95,6.35,r[1]))*mix(.3,1,wreathIn(b,r))),stand:.40,stiff:.62,sag:.15,fall:$('fall.beard wreath',{},r=>smooth(6.35,6.12,r[1])*.8),count:19000,wisps:1900,lock:.55,wave:.5,curl:.35}))
// 1830-1890: side whiskers. burnsides joins them to the moustache, chops leaves the lip bare.
const sideMask=front=>$('spot.side mask',{front},(x,y,z)=>smooth(front+.05,front-.06,z)*smooth(6.20,6.32,y))
/* Whiskers are the hair of the temple that was not cut: they come down before the ear as a narrow strip, widen over the hinge of the jaw and run out in a point on the cheek. FORE and AFT say how wide. lip 'full', 'thin', 'curled': worn with a moustache, as at the Mughal and Rajput courts; the chin is shaved. */
style('whiskers',(c,b)=>grow(c,b,{lip:b.lip&&b.lip!=='none'?{len:.17,side:.95,trim:-.018,high:.050,drop:.015,out:.32,wrap:.5,grow:.3,count:6400,wisps:760}:null,cheek:{},region:$('region.beard whiskers',{c,FORE,AFT},r=>{const[x,y,z]=r;if(y>7.72||y<6.40||Math.abs(x)<.3)return 0;const o=x>0?40:0,w=(c.noise(z*15+5,y*11+o)-.5)*.06;return smooth(-.03,.13,FORE(y)+w-z)*smooth(-.02,.035,z-AFT(y))*smooth(6.40,6.76,y)*smooth(7.72,7.60,y)*mix(1,1.8,smooth(6.9,7.1,y))}),
 flow:$('flow.beard whiskers',{},(r,g)=>{const s=Math.sign(r[0])||1,low=smooth(7.0,6.6,r[1]);return[-s*.10,-1,mix(-.05,.42,low)]}),len:$('high.beard whiskers len',{},r=>mix(.10,.20,smooth(7.15,6.85,r[1]))*mix(1,.62,smooth(6.72,6.50,r[1]))*mix(1,.65,smooth(.80,.95,r[2]))),high:$('high.beard whiskers',{},r=>mix(.018,.044,smooth(7.2,6.85,r[1]))*mix(1,.55,smooth(6.75,6.5,r[1]))),fall:null,count:9000,wisps:2100,stand:.24,lock:.35,locks:110,clump:.45,spread:.026,sag:.05,wave:.35,ragged:.5,shape:$('high.beard whiskers shape',{FORE},(r,g)=>Math.min(FORE(r[1])+.03-r[2]+(g.a-.5)*.07,r[1]-6.36-.05*g.b))}))
style('chops',(c,b)=>grow(c,b,{cheek:{low:-.05},mask:sideMask(1.14),len:$('high.beard chops len',{},r=>mix(.16,.34,smooth(6.9,6.5,r[1]))),high:$('high.beard chops',{},r=>mix(.09,.20,smooth(6.9,6.5,r[1]))),fall:$('fall.beard chops',{},r=>smooth(6.45,6.2,r[1])*.7),count:14000,wisps:1500,stand:.55,lock:.55,wave:.5}))
style('burnsides',(c,b)=>grow(c,b,{lip:{len:.26,side:1.35,trim:-.04,high:.07,out:.40},cheek:{low:-.05},mask:sideMask(1.24),len:$('high.beard burnsides len',{},r=>mix(.16,.34,smooth(6.9,6.5,r[1]))),high:$('high.beard burnsides',{},r=>mix(.09,.20,smooth(6.9,6.5,r[1]))),fall:$('fall.beard burnsides',{},r=>smooth(6.45,6.2,r[1])*.7),count:15000,wisps:1600,stand:.55,lock:.55,wave:.5}))
// 1855-1910 and any old countryman: full beard, left to itself.
style('full',(c,b)=>grow(c,b,{lip:{len:.25,trim:-.045,high:.06,side:.75,out:.38,wrap:.9,grow:.3,reach:.45},cheek:{},chin:true,throat:true,len:$('high.beard full len',{},r=>mix(.24,.78,smooth(.95,1.35,r[2]))),high:$('high.beard full',{},r=>mix(.10,.22,smooth(.95,1.35,r[2]))),shape:egg(0,6.38,.90,.72,.78,.90),wisps:2400,lock:.45,locks:210,ragged:.5,wave:.55,curl:.35,sag:.2}))
// The same, kept short with scissors.
style('trimmed',(c,b)=>grow(c,b,{lip:{len:.17,trim:-.012,high:.045,side:.75,out:.37,wrap:.9,grow:.3,reach:.43},cheek:{low:.12},chin:true,throat:true,len:$('high.beard trimmed len',{},r=>mix(.13,.30,smooth(.95,1.35,r[2]))),high:$('high.beard trimmed',{},r=>mix(.06,.13,smooth(.95,1.35,r[2]))),shape:egg(0,6.45,.86,.70,.52,.84),wisps:2500,lock:.45,wave:.4,curl:.25,ragged:.25}))
// Old men, 1500-1920: down on the chest.
style('patriarch',(c,b)=>grow(c,b,{lip:{len:mix(.36,.50,b.broad||0),trim:-.07,high:mix(.07,.10,b.broad||0),side:mix(.75,1.05,b.broad||0),out:.40,wrap:.9,grow:.3,reach:.47},cheek:{},chin:true,throat:true,fall:$('fall.beard patriarch',{b},r=>smooth(6.42,6.10,r[1])*mix(.9,.6,b.broad||0)),side:mix(.10,-.30,b.broad||0),fan:mix(-.12,1.5,b.broad||0)/* cut round and combed out to the sides: it does not gather to a point */,len:$('high.beard patriarch len',{b},r=>mix(mix(.45,1.15,b.broad||0),2.0,smooth(.90,1.35,r[2]))),high:$('high.beard patriarch',{},r=>mix(.12,.23,smooth(.95,1.35,r[2]))),shape:$('high.beard patriarch shape',{b},(r,g)=>Math.min((r[1]-4.85-.8*(1-(b.length||1)))*2+(g.a-.7)*1.3,(mix(mix(.24,.66,b.broad||0),mix(.70,.98,b.broad||0),smooth(4.8,mix(6.2,5.5,b.broad||0),r[1]))-Math.abs(r[0]))*3+(g.b-.5)*.35)),wisps:2400,K:22,lock:.6,locks:150,wave:.55,waveSize:.62,curl:.25,sag:.35,ragged:.5,taper:.8}))
// Moustaches alone, 1840-1915. walrus hangs over the mouth; chevron is clipped at the lip; handlebar has waxed ends.
style('walrus',(c,b)=>grow(c,b,{lip:{len:.25,side:.65,trim:-.046,high:.066,drop:.045,out:.33,reach:.368,wrap:.6,grow:.30,count:8000,wisps:850,lock:.45,clump:.6}}))
style('moustache chevron',(c,b)=>grow(c,b,{lip:{len:.18,side:1.25,trim:-.014,high:.050,drop:0,out:.32,reach:.375,wrap:.3,grow:.3,count:6400,wisps:760}}))
style('handlebar',(c,b)=>grow(c,b,{lip:{len:.42,side:1.9,trim:-.01,high:.065,out:.275,wrap:0,lift:.2,count:7000,wisps:720,lock:.8,locks:26,clump:.85,frizz:.06,grow:.2,tip:{from:.24,path:[[.36,6.640,1.43],[.46,6.655,1.36],[.54,6.71,1.30],[.57,6.80,1.29]]}}}))
// 1890-1915: chin beard and moustache of the teacher, engineer and officer.
// The tuft starts close to the skin. Short outside hairs blend into
// the chin while the middle hangs freely below it.
style('goatee',(c,b)=>grow(c,b,{
 lip:{len:.20,side:1.0,trim:-.02,high:.06,out:.33,grow:.4},
 chin:true,chinWide:.252,throat:{throat:6.12},
 len:$('high.beard goatee len',{},(r,g)=>.345*mix(1,.60,smooth(.10,.266,Math.abs(r[0])))*mix(.42,1,smooth(.04,.70,g.den))),
 high:.056,stand:.15,fall:$('fall.goatee',{},r=>smooth(6.32,6.14,r[1])),
 fan:-.91,jut:.22,sag:.32,rise:.03,shape:point(5.97,.29,.095),
 count:2060,wisps:822,spread:.019,width:.00065,wave:.26,frizz:.22,lock:.22,clump:.24,ragged:.34
}))
// 1925-1945 only.
style('toothbrush',(c,b)=>grow(c,b,{lip:{len:.09,side:.15,out:.115,trim:.02,high:.05,count:2600,wisps:420,lock:.1}}))
style('pencil',(c,b)=>grow(c,b,{lip:{len:.055,side:1.7,out:.28,trim:-.004,gap:.012,strip:.038,high:.018,count:1500,wisps:420,lock:0,clump:.2,frizz:.05}}))
// 1968-1985.
style('moustache1975',(c,b)=>grow(c,b,{lip:{len:.160,side:1.24,trim:-.010,high:.024,drop:.014,out:.239,wrap:.54,grow:-.41,reach:.347,count:1250,wisps:627,width:.00046,kids:1,middle:.54,lock:.07,clump:.14,frizz:.196}}))
// 1995-2026.
style('short',(c,b)=>grow(c,b,{lip:{len:.075,side:.8,trim:.0,high:.03,out:.37,wrap:.8,count:4200,wisps:900},cheek:{low:.45},chin:true,throat:{throat:6.08},len:$('high.beard short len',{},r=>.065),high:.045,count:22000,wisps:3400,fall:null,stand:.45,lock:.2,clump:.4,wave:.15,curl:0,frizz:.2,scalp:.6,ragged:.2,sag:0}))
style('stubble',(c,b)=>grow(c,b,{lip:{len:.022,side:.7,trim:.0,high:.02,out:.38,drop:.04,count:1500,wisps:750,lock:0,clump:0},cheek:{low:.40},chin:true,throat:{throat:6.05},len:$('high.beard stubble len',{},()=>.024),high:.025,K:5,count:9000,wisps:4500,fall:null,stand:.55,lock:0,clump:0,wave:0,curl:0,frizz:.1,scalp:.34,ragged:.3,sag:0,width:.0021}))
const put=()=>{SI.beardstyles=Object.assign(SI.beardstyles||{},S)};put();const build=SI.build;SI.build=(...all)=>{put();return build(...all)};SI.beardParts={styles:S,tint:(ctx,b)=>colour(ctx,b),grow,lip,lipHair,cheekHair,templeHair,chinHair,throatHair,shaved}
}
