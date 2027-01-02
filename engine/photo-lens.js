/* THE CAMERA, the part that is arithmetic: what a lens sees from where, how far out of focus a place is, and which lamps stand round the sitter. No graphics card is asked here (test/photo-lens.test.cjs).
   The picture itself is taken in photo.js; what becomes of the light afterwards is told in photo-digital.js (sensors) and photo-film.js (film and plates).

   shot {focal   mm, as for 35 mm film (by the diagonal of the picture, as cameras write it): 85 a portrait lens, 24 to 28 the main lens of a phone
         dist    dm from the lens to the eyes: what makes a nose large or small. A selfie 4 to 5, a portrait 15 to 25. Without it as far off as the picture needs: tall, dm of him from the upper to the lower edge
                    (without that as much as the studio would show)
         f       aperture of the real lens          sensor   mm, its long side (36 full frame, 23.5, 9.8 a large phone, 5.6 the small camera in front)
         focus   'eyes' (the nearer one) or dm      at       [x, y] where the eyes lie on the sheet, shares from the left and the top; without y as much air over the hair as a photographer leaves
         from    [side, height] degrees: where the camera stands, + to the sitter's left, + above his eyes           roll degrees
         light   a name out of SI.photo.lights or an object of the same words      side -1 | 1 (-1: the light comes from the left of the picture)
         back    a name out of SI.photo.backs or an object       ev  stops more or less than a white card at 1     look [x, y] dm beside the lens where he looks (a phone: at its screen)
         passes  how many times the sitter is seen, each time from another point of the lens and in the light of other lamps    window [x, y, w, h] only this part of the picture, on the whole sheet}

   LIGHTS. A light is a list of things that shine and a room. Places in dm from the eyes: x to the right of the picture, y up, z to the camera.
     em    [{at [x,y,z] | lens [x,y] (on the camera, dm beside the lens), size [w,h] whole, kind 'rect' | 'round' | 'ring' (hole 0..1), K kelvin | col [r,g,b], amount (light it throws on a white card at the eyes, the key is 1), bars [columns, rows] of a window, soft 0..1}]
     dome  {up, side, down: [r,g,b] how bright the room is above, round about and below; amount; from [x,y,z] the side it mostly comes from, lean 0..1}
   Colours are relative to daylight of 5500 kelvin, for which film was made: a bulb comes out orange, and it is the camera that takes it out again (X.white). */
{
const{add,sub,mul,dot,cross,unit,len,clamp,mix}=SI,PH=SI.photo??={},RAD=Math.PI/180,DIAG=43.2666
// ---------------------------------------------------------------- the lens
/* How large the picture is at a distance, how wide the lens is open, how much a place is out of focus.
   tall(z): dm of the frame z dm from the lens; blur(z): how many pixels wide a point there becomes; mm: how many mm one pixel is in the plane of focus. */
PH.lens=({focal=85,dist=20,f=1.8,sensor=36,ratio,focus},w=820,h=1025)=>{const diag=sensor*(ratio?Math.hypot(1,ratio):sensor>30&&sensor<40?1.2019:1.25),real=focal*diag/DIAG,open=real/f/100/* dm across */,k=DIAG/focal*h/Math.hypot(w,h),D=typeof focus==='number'?focus:dist,tall=z=>k*z
 return{real,open,half:open/2,focus:D,tall,unit:h/tall(D),mm:tall(D)/h*100,blur:z=>open*Math.abs(z-D)/z*h/tall(D)}}
/* Where the camera stands and how it is held so that the eyes come to lie at `at`. eyes: a place in the world. */
PH.stand=(shot,eyes,w,h,at)=>{const[a,b]=(shot.from||[0,0]).map(v=>v*RAD),d=shot.dist,dir=[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)],pos=add(eyes,dir,d),k=DIAG/shot.focal/Math.hypot(w,h)/2,X=(at[0]*2-1)*k*w,Y=(1-at[1]*2)*k*h;let yaw=Math.atan2(dir[0],dir[2]),pitch=-Math.asin(dir[1]),F,R,U
 for(let i=0;i<6;i++){F=[-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];R=unit(cross(F,[0,1,0]));U=cross(R,F);const v=mul(dir,-1),z=dot(v,F),x=dot(v,R)/z,y=dot(v,U)/z;yaw+=Math.atan(X)-Math.atan(x);pitch+=Math.atan(y)-Math.atan(Y)}
 if(shot.roll){const c=Math.cos(shot.roll*RAD),s=Math.sin(shot.roll*RAD),r=add(mul(R,c),U,s);U=add(mul(U,c),R,-s);R=r}
 return{pos,F,R,U,deep:-dot(mul(dir,1),F)*d}}
/* Where a place of the world is seen: pixels from the left and the top, and dm in front of the lens. */
PH.seen=(C,L,w,h,p)=>{const v=sub(p,C.pos),z=dot(v,C.F),k=h/L.tall(1)/z;return[w/2+dot(v,C.R)*k,h/2-dot(v,C.U)*k,z]}
/* The i-th of n points of the lens, all of them together an even disc, one after the other far apart. */
PH.iris=(i,n)=>{const j=(i*(n>7?[37,29,23,19].find(p=>n%p):1))%n,r=Math.sqrt((j+.5)/n),a=j*2.399963;return[r*Math.cos(a),r*Math.sin(a)]}
const r2=PH.r2=(i,s=0)=>[(.5+(i+1)*.7548776662466927+s*.31)%1,(.5+(i+1)*.5698402909980532+s*.17)%1]
/* The inside of a pixel, a little wider than itself, as a lens and a sensor see it: a bell */
PH.dot=(i,sigma=.46)=>{const[u,v]=r2(i,3),r=sigma*Math.sqrt(-2*Math.log(1-u*.985)),a=v*2*Math.PI;return[r*Math.cos(a),r*Math.sin(a)]}
// ---------------------------------------------------------------- the colour of light
/* xy of a glowing body (Kim and others 2002) or of daylight (CIE D), as linear sRGB beside daylight of 5500 kelvin, brightness 1. */
const xyOf=T=>{const p=T=>{const t=1e3/T,x=T<=4000?-.2661239*t**3-.2343589*t*t+.8776956*t+.179910:-3.0258469*t**3+2.1070379*t*t+.2226347*t+.240390,y=T<=2222?-1.1063814*x**3-1.34811020*x*x+2.18555832*x-.20219683:T<=4000?-.9549476*x**3-1.37418593*x*x+2.09137015*x-.16748867:3.0817580*x**3-5.87338670*x*x+3.75112997*x-.37001483;return[x,y]},d=T=>{const t=1e3/T,x=T<=7000?-4.6070*t**3+2.9678*t*t+.09911*t+.244063:-2.0064*t**3+1.9018*t*t+.24748*t+.237040;return[x,-3*x*x+2.870*x-.275]},k=SI.smooth(4000,5400,T);if(k<=0)return p(T);const a=d(Math.max(4000,T));if(k>=1)return a;const b=p(T);return[mix(b[0],a[0],k),mix(b[1],a[1],k)]}
const raw=T=>{const[x,y]=xyOf(clamp(T,1700,20000)),X=x/y,Z=(1-x-y)/y;return[3.2406*X-1.5372-.4986*Z,-.9689*X+1.8758+.0415*Z,.0557*X-.2040+1.0570*Z]},day=raw(5500)
const kelvin=PH.kelvin=T=>{const c=raw(T).map((v,i)=>Math.max(.004,v/day[i])),l=.2126*c[0]+.7152*c[1]+.0722*c[2];return c.map(v=>v/l)}
// ---------------------------------------------------------------- lights
const polar=(side,up,far)=>[Math.sin(side*RAD)*Math.cos(up*RAD)*far,Math.sin(up*RAD)*far,Math.cos(side*RAD)*Math.cos(up*RAD)*far]
const LIGHTS=PH.lights={
 /* a tall window at one side of him, an ordinary room behind and round about */
 window:s=>({em:[{at:polar(43*s,16,15),size:[11,15],kind:'rect',K:6300,amount:1,bars:[2,2]}],dome:{up:[.94,.94,.92],side:[.71,.70,.67],down:[.46,.43,.39],amount:.46,from:[-.3*s,.1,.8],lean:.3}}),
 /* the same window nearly in front: hardly a shadow */
 bright:s=>({em:[{at:polar(24*s,14,15),size:[18,15],kind:'rect',K:6000,amount:1,bars:[3,1]}],dome:{up:[1,.98,.94],side:[.85,.82,.78],down:[.55,.49,.42],amount:.38}}),
 /* a studio: a large box of cloth high at one side, a white board opposite, a strip behind him for the hair */
 softbox:s=>({em:[{at:polar(36*s,30,12),size:[8.5,11],kind:'rect',K:5500,amount:1},{at:polar(-62*s,-4,9),size:[8,14],kind:'rect',K:5450,amount:.15,soft:1},{at:polar(-150*s,34,14),size:[2.6,11],kind:'rect',K:5500,amount:.5}],dome:{up:[.5,.5,.5],side:[.4,.4,.4],down:[.3,.29,.28],amount:.045}}),
 /* a ring round the lens, close: no shadow but the thin one all round him on the wall */
 ring:()=>({em:[{lens:[0,0],size:[4.6,4.6],kind:'ring',hole:.80,K:5600,amount:1}],dome:{up:[.6,.6,.6],side:[.5,.5,.5],down:[.4,.38,.36],amount:.08}}),
 /* the small flash on the camera, bare */
 flash:s=>({em:[{lens:[.12*s,1.05],size:[.42,.24],kind:'rect',K:5700,amount:1}],dome:{up:[1.25,.86,.52],side:[1.15,.80,.50],down:[.8,.5,.3],amount:.055}}),
 /* the lamp beside the lens of a phone */
 led:s=>({em:[{lens:[.10*s,.12],size:[.06,.06],kind:'round',K:5000,amount:1}],dome:{up:[1.2,.86,.55],side:[1.1,.80,.52],down:[.7,.5,.3],amount:.07}}),
 /* under a tree or on the shaded side of a street: the whole sky before him, houses and leaves behind */
 shade:s=>({em:[{at:polar(18*s,38,60),size:[90,46],kind:'rect',K:6900,amount:.72,soft:1}],dome:{up:[.86,.98,1.16],side:[.80,.86,.88],down:[.52,.50,.45],amount:.48,from:[.2*s,.3,.9],lean:.45}}),
 overcast:s=>({em:[],dome:{up:[1,1.04,1.10],side:[.62,.64,.66],down:[.24,.23,.21],amount:1,from:[.3*s,.3,.6],lean:.25}}),
 /* open sun, high at one side */
 sun:s=>({em:[{at:polar(44*s,46,1e4),size:[93,93],kind:'round',K:5300,amount:1}],dome:{up:[.62,.86,1.38],side:[.80,.92,1.05],down:[.95,.86,.70],amount:.24}}),
 /* low sun behind him, the bright sky before him */
 golden:s=>({em:[{at:polar(148*s,20,1e4),size:[100,100],kind:'round',K:3900,amount:2.2},{at:polar(-14*s,34,60),size:[90,40],kind:'rect',K:6100,amount:.5,soft:1}],dome:{up:[.74,.90,1.2],side:[1.02,.94,.84],down:[.72,.62,.46],amount:.5,from:[0,.2,1],lean:.2},key:1}),
 /* a lamp with a shade in the evening, a second one at the far side */
 tungsten:s=>({em:[{at:polar(40*s,34,13),size:[3.2,2.4],kind:'round',K:2800,amount:1},{at:polar(-112*s,12,22),size:[3,3],kind:'round',K:2700,amount:.28}],dome:{up:[1.45,.88,.42],side:[1.25,.80,.40],down:[.8,.46,.22],amount:.20}}),
 /* a face before a telephone in the dark */
 screen:()=>({em:[{lens:[0,-.75],size:[.66,1.4],kind:'rect',K:7200,amount:1}],dome:{up:[1.3,.8,.4],side:[1.2,.8,.45],down:[.6,.4,.25],amount:.07}}),
 /* a street at night: a shop window at one side, a street lamp above, signs */
 night:s=>({em:[{at:polar(48*s,6,26),size:[24,20],kind:'rect',K:4000,amount:1,bars:[3,1]},{at:polar(-70*s,48,50),size:[4,2],kind:'round',K:2300,amount:.38},{at:polar(-128*s,14,34),size:[9,3],kind:'rect',col:[1.45,.42,.66],amount:.17}],dome:{up:[.30,.36,.6],side:[.9,.68,.5],down:[.4,.3,.24],amount:.10}}),
 /* daylight at one side and a warm lamp at the other */
 mixed:s=>({em:[{at:polar(58*s,14,16),size:[10,14],kind:'rect',K:6800,amount:1,bars:[2,2]},{at:polar(-48*s,26,16),size:[2.8,2.2],kind:'round',K:2800,amount:.42}],dome:{up:[1.05,.92,.74],side:[.85,.74,.6],down:[.5,.38,.26],amount:.18}})}
/* a word, an object, or an object that begins from a word ({id: 'window', ...}) */
PH.lightOf=(l,side=-1)=>{const o=typeof l==='string'?{id:l}:l||{},b=(LIGHTS[o.id]||(o.em?null:LIGHTS.window))?.(o.side??side)||{em:[],dome:{up:[1,1,1],side:[1,1,1],down:[1,1,1],amount:0}},q={...b,...o,dome:{...b.dome,...o.dome}};if(o.fill!=null)q.dome.amount*=o.fill;if(o.size!=null&&b.em)q.em=q.em.map(e=>e.lens?e:{...e,size:e.size.map(v=>v*o.size)});return q}
/* The lights as they stand in the world. C: the camera, E: the eyes. Each thing that shines gets its place, its two half axes, the side it looks to, how large it is seen from the eyes, and how bright its surface is, so that it throws
   `amount` on a white card that looks at it. Then everything is made so bright that a white card in the key light is 1. */
PH.rig=(light,C,E,ev=0)=>{const em=light.em.map(e=>{const p=e.lens?add(add(C.pos,C.R,e.lens[0]),C.U,e.lens[1]):add(E,e.at),v=sub(p,E),d=len(v),n=e.lens?mul(C.F,1):mul(unit(v),-1),u=e.lens?C.R:unit(cross([0,1,0],mul(n,-1))),w=e.lens?C.U:cross(mul(n,-1),u),[a,b]=e.size.map(s=>s/2),full=4*a*b*(e.kind==='round'?Math.PI/4:e.kind==='ring'?Math.PI/4*(1-(e.hole??.8)**2):1),col=e.col?(l=>e.col.map(c=>c/l))(.2126*e.col[0]+.7152*e.col[1]+.0722*e.col[2]):kelvin(e.K||5500)
  /* what a card at the eyes gets from it, for a brightness of 1 (in the measure in which a white card that is lit shows 1) */const card=full/(d*d+full/Math.PI)/Math.PI
  return{...e,p,n,u,w,a,b,d,full,col,card,amount:e.amount??1,glow:col.map(c=>c*(e.amount??1)/card)}})
 const D=light.dome,k=(D.amount||0)/PH.domeCard(D,[0,0,1]),dome={up:D.up.map(v=>v*k),side:D.side.map(v=>v*k),down:D.down.map(v=>v*k),from:unit(D.from||[0,0,1]),lean:D.lean||0},R={em,dome}
 const key=em[light.key??0],face=key&&!key.lens?unit(sub(key.p,E)):unit(sub(C.pos,E)),white=PH.card(R,E,face),l=.2126*white[0]+.7152*white[1]+.0722*white[2],gain=2**ev/Math.max(1e-6,l)
 for(const e of em)e.glow=e.glow.map(v=>v*gain);for(const s of['up','side','down'])dome[s]=dome[s].map(v=>v*gain);R.white=white.map(v=>v/l);R.key=face;R.at=E;return R}
/* how bright the room is in a direction */
const domeAt=PH.domeAt=(D,d)=>{const y=d[1],t=y>0?Math.pow(y,.6):Math.pow(-y,.5),o=y>0?D.up:D.down,k=1+(D.lean||0)*dot(d,D.from||[0,0,1]);return[0,1,2].map(i=>mix(D.side[i],o[i],t)*k)}
/* n directions, evenly over the whole ball */
const ball=(i,n)=>{const y=1-2*(i+.5)/n,q=Math.sqrt(1-y*y),a=i*2.399963;return[q*Math.cos(a),y,q*Math.sin(a)]}
/* What a white card that looks to n gets from the room alone (its brightness), and from everything. */
PH.domeCard=(D,n)=>{let s=0;const N=600,d0={...D,from:unit(D.from||[0,0,1])};for(let i=0;i<N;i++){const d=ball(i,N),c=dot(d,n);if(c>0){const v=domeAt(d0,d);s+=c*(.2126*v[0]+.7152*v[1]+.0722*v[2])}}return s*4/N}
PH.card=(R,E,n)=>{const o=[0,0,0],N=600;for(let i=0;i<N;i++){const d=ball(i,N),c=dot(d,n);if(c>0){const v=domeAt(R.dome,d);for(let k=0;k<3;k++)o[k]+=v[k]*c*4/N}}for(const e of R.em){const d=unit(sub(e.p,E)),c=Math.max(0,dot(d,n));for(let k=0;k<3;k++)o[k]+=e.glow[k]*e.card*c}return o}
/* THE LAMPS OF ONE PASS: a few points of everything that shines and a few directions of the room, others in every pass; all passes together are the whole light, whatever their number.
   -> [{p | d, c: what a card at the eyes that looks there gets, near}]   i of n passes; most: how many lamps one pass may have */
PH.lamps=(R,E,i,n,most=8)=>{const out=[],E2=R.em.filter(e=>e.amount>0),W=E2.map(e=>e.amount*Math.sqrt(clamp(e.full/(e.d*e.d)*6,.25,1))),room=lum(R.dome)>1e-6?Math.max(1,Math.round(most*clamp(.42-.05*E2.length,.25,1))):0,own=Math.max(E2.length,most-room);let sum=W.reduce((a,b)=>a+b,0)
 const share=W.map(w=>Math.max(1,Math.floor(own*w/sum)));/* what is left over goes to the first, the key */if(share.length)share[0]+=Math.max(0,own-share.reduce((a,b)=>a+b,0))
 for(let over=share.reduce((a,b)=>a+b,0)-own;over>0;over--){/* weak lamps have one each all the same: the strong ones give them up, or a pass had more than it holds */const j=share.indexOf(Math.max(...share));if(share[j]<2)break;share[j]--}
 E2.forEach((e,j)=>{const m=e.d>500||e.lens&&e.full<.02?1:share[j];for(let k=0;k<m;k++){let[u,v]=r2(i*m+k,j*5+1),x=u*2-1,y=v*2-1;if(e.kind==='round'||e.kind==='ring'){const h=e.kind==='ring'?e.hole??.8:0,r=Math.sqrt(mix(h*h,1,u)),a=v*2*Math.PI;x=r*Math.cos(a);y=r*Math.sin(a)}
  const p=add(add(e.p,e.u,x*e.a),e.w,y*e.b),q=sub(p,E),d=len(q);out.push({d:unit(q),far:d,near:d<400,p,c:e.glow.map(g=>g*e.card/m),em:R.em.indexOf(e),wide:e.lens&&e.full<.02?0:Math.sqrt(e.full/Math.PI/m)/d/* half as wide as the piece of the light it stands for, seen from him */})}})
 for(let k=0;k<room;k++){const[u,v]=r2(i*room+k,2),y=1-2*u,q=Math.sqrt(1-y*y),a=v*2*Math.PI,d=[q*Math.cos(a),y,q*Math.sin(a)];out.push({d,far:12,near:false,c:domeAt(R.dome,d).map(g=>g*4/room),em:-1,wide:Math.min(.6,1.6/Math.sqrt(room))})}
 return out}
const lum=D=>D.up[1]+D.side[1]+D.down[1]
}
