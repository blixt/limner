/* Eyes, lids and lashes on the finished face. face.js calls these in turn; what an eye looks like is said in shade-eye.js (SI.eyeLook), how it answers light in the shader there.

   SI.eyes.looks(ctx)            -> [left, right] descriptions, each with gaze: both eyes look at the same point, unless one has a cast or is made of glass
   SI.eyes.aim(ctx, eye)         -> where one of ctx.fig.eyes looks, a direction
   SI.eyes.open(ctx, s, q, E)    sets the lids: moves the skin round the eyes so that the opening is a well drawn line, as open or heavy as asked
   SI.eyes.rims(ctx, s, q, E, colour, base) -> more skin: the thickness of both lids, with the dark line where the lashes stand, the wet lower edge, the pink corner by the nose
   SI.eyes.balls(ctx, E)         -> the two eyeballs with a clear front that stands out
   SI.eyes.lashes(ctx, q, E)     -> the lashes, real curved hairs in little tufts

   spec.eyes, beside the words in shade-eye.js, all optional and all allowed for one eye alone in r:{} or l:{}:
     lid 0 wide .. 1 heavy (.5)      size of the iris 1            crease 0..1 the fold line of the upper lid (0 none: a smooth lid)      creaseHigh -1..1 how high it runs, or fold_mm 1.5..9 over the pupil
     fold 0..1 skin that hangs over the lid        sag 0..1 the outer end of the lid sinks        inner 0..1 a fold over the corner by the nose       bag 0..1 fullness under the eye
     upper_curve_mm, lower_curve_mm, fold_curve_mm: nine vertical offsets (-2..2 mm, positive up) at tenths from inner to outer corner
     temple_shade: strength of the shade over the outer white in photographs (.6..1.5)
     inner_pink_mm: length of the tear lake at the inner corner (2.5..6.5 mm)
     lower_clearance_mm: optional, keep one low point and show at most this much white below the iris (0..2 mm)
     outer_mm -1.5..2 move the outer corner towards the temple, leaving the tear lake in place
     peak_mm -3..3 shift the upper arc towards the ear, plate_mm 0..1.2 fullness over the lashes, pleat_mm 0..2.5 distance to the smaller fold
     hood_mm 0..5 extra descent of the skin towards the lashes on a hooded lid
     overhang_mm 0..3.5 drop of skin over the upper lid crease
     arch_mm -2..3 drop both corners around the pupil, roll_mm 0..1.6 projection just below the lower lashes, roll_height_mm 2..7 down to its crease
     dip_mm -2..3 lower the middle of the lower lid in millimetres
     tall -1 a narrow opening .. 1 a high one, whatever the lids do       shut 0..1 the upper lid comes down to the lower one (a wink, a sleeper)       squint 0..1 both lids drawn together, the lower one most
     bulge -1 deep set .. 1 standing out           lash {col '#hex', len, thick 0..2 (1 as usual)}
   Places on the lids are told in two numbers: X, the share of the ball's radius towards the ear, and e, the angle up from straight ahead of the head. */
{
// Half-angle at the centre of the globe. Calibrated to 11.7 mm
// between the two side edges in neutral adult portraits, including
// refraction and the soft transition from the limbus to the white.
const {clamp,mix,smooth,add,sub,mul,dot,cross,unit,len,normal,linear}=SI,IRIS=.399,LIDS=Math.sin(.385)/* what the lids are measured by: an iris of another size does not open the eye */,PI=Math.PI
const span=(K,x)=>{let i=1;while(i<K.length-1&&K[i][0]<x)i++;const[a,b]=[K[i-1],K[i]];return mix(a[1],b[1],clamp((x-a[0])/((b[0]-a[0])||1)))}
/* The cornea has a radius of 7.8 mm across an iris 11.8 mm wide.
   The centre lies sqrt(1.32²-1) iris radii behind the rim. Round
   the join to the white over about 1.4 mm, as in shade-eye.js.
   a measures the angle from the gaze, i the angle to the rim. */
const dome=(a,i)=>{
 if(i<=0||a>i*1.18)return 1
 const R=Math.sin(i),c=1.32*R,z=Math.cos(i)-.86162637*R,q=z*Math.sin(a)
 const gap=z*Math.cos(a)+Math.sqrt(Math.max(0,c*c-q*q))-1
 const w=.051*R,round=Math.max(0,w-Math.abs(gap))
 return 1+Math.max(0,gap)+round*round/(4*w)
}
/* THE BALL IS SMALLER THAN THE LIDS SAY. Everything about the lids is told on a ball of 16 mm, as wide as the opening; a human eye has a radius of 12.4. On the big one the corners lay too far forward and
   the white stood like a plate: half turned, a face had doll's eyes. So what is told on the big ball is at last set back, straight away from who stands before him, onto the small one, which touches it in front.
   Beside the small ball, where the white ends and the corners lie, the ground runs on as steeply as it arrives there. sinks(u): how far, in radii of the big one, at u radii beside its middle. */
const BALL=.78,sinks=u=>{const k=Math.min(Math.abs(u),.75),on=.62,z=1-BALL+(k<on?Math.sqrt(BALL*BALL-k*k):Math.sqrt(BALL*BALL-on*on)-(k-on)*on/Math.sqrt(BALL*BALL-on*on));return Math.sqrt(1-k*k)-z}
/* The skin about one eye, moved with it: lids and corners wholly, the socket, the brow and the side of the nose not at all. */
const settle=(ctx,s,o)=>{const P=ctx.fig.p,R=ctx.fig.rest,H=ctx.fig.head,r=o.e.r;for(const i of s.head){if(R[i*3]*o.out<.02||R[i*3+2]<.9||Math.abs(R[i*3+1]-7.28)>.24)continue;const[a,b,z]=seen(o,H,[P[i*3],P[i*3+1],P[i*3+2]]);if(z<-.9)continue;const u=Math.hypot(a,b*.8),w=(a>0?smooth(2.45,1.0,a):smooth(1.62,1.0,-a))/* on the side of the ear the whole rim lies back, or the corner would sit in a pit */*smooth(1.0,.5,Math.abs(b));if(w<=0)continue;const d=sinks(u)*w*r;for(let k=0;k<3;k++)P[i*3+k]-=H.front[k]*d}}
const sunk=(o,H,p)=>{const[a,b]=seen(o,H,p),d=sinks(Math.hypot(a,b*.8))*o.e.r;return[0,1,2].map(k=>p[k]-H.front[k]*d)}
/* Where the eyes look: at the painter (plus spec.gaze). A head that is turned away takes the eyes with it: they follow all the way for small turns, about two thirds beyond a quarter of a radian, never so far that
   the iris slips into the corner; the look then passes a little beside the viewer. It is one look: both eyes meet in one point.
   APART: nobody looks through the middle of the pupil. An eye that looks at a point has its pupil some four or five degrees further out (children a little more); eyes aimed exactly at the painter look like a squint. */
const EASY=.16,FAR=.15,APART=.078,soft=(v,k,m)=>Math.abs(v)<k?v:Math.sign(v)*(k+m*Math.tanh((Math.abs(v)-k)/m))
/* Where an eye of ctx.fig.eyes looks, for media that draw it themselves. */
const aim=(ctx,e)=>{const g=ctx.face?.eyes?.[ctx.fig.eyes.indexOf(e)]?.gaze;if(g)return g;if(ctx.spec.eyes?.follow&&ctx.traits?.look)return looks(ctx)[ctx.fig.eyes.indexOf(e)]?.gaze||ctx.fig.head.front;const cam=ctx.camera,l=ctx.spec.gaze||[0,0],d=unit(sub(add(SI.lensEye(cam),[0,ctx.fig.height*.05,0]),e.c));return unit(add(add(d,unit(cross([0,1,0],d)),Math.tan(l[0])),[0,1,0],Math.tan(l[1])))}
/* What the face does with the lids: in a smile the cheek lifts the lower one, by a seventh of the eye in a friendly smile and by a third in a broad one, and the upper one hardly comes down (102 people photographed calm and smiling: docs/EXPRESSIONS.md). */
const smiling=spec=>smooth(.18,.62,spec.body?.shapes?.['x-mouth-corner-puller']||0)
const narrowed=(spec,k)=>{const S=spec.body?.shapes;if(!S)return 0;const v=n=>+S[n]||0,me=k?'r-':'l-',side=k?'right':'left',glad=Math.max(0,v('x-mouth-corner-puller')+.44*v(me+'mouth-lift'));return clamp(.58*(v('lower-lid-rise')+v(me+'lower-lid-rise'))+.30*glad*glad+.16*glad+.90*v(`x-eye-${side}-slit`)+.14*(v('cheek-raise')+v(me+'cheek-raise')),0,.8)}
const words=(spec,k)=>{const own=spec.eyes?.[k?'r':'l']||{};return(n,v)=>own[n]??spec.eyes?.[n]??v}
/* Where the lens itself is: opposite the place it looks at, or higher (tilt, degrees: compose.js). */
SI.lensEye=c=>{const d=c.dist||24,t=(c.tilt||0)*Math.PI/180;return[c.at[0],c.at[1]+d*Math.sin(t),d*Math.cos(t)]}
/* The same eyes for the next part of the face: `of` asks this spec, and what is added stays off the ones before. */
const again=(spec,E,look)=>E.map(o=>({...o,of:words(spec,o.k),...(look?{look:SI.eyeLook(spec,o.k?'r':'l')}:{})}))
function looks(ctx){const{fig,spec}=ctx,H=fig.head,cam=ctx.camera,g=spec.gaze||[0,0],[a,b]=fig.eyes,mid=mul(add(a.c,b.c),.5),to=sub(add(SI.lensEye(cam),[0,fig.height*.05,0]),mid),far=len(to),d=unit(to),side=unit(cross([0,1,0],d)),w=unit(add(add(d,side,Math.tan(g[0])),[0,1,0],Math.tan(g[1])))
 const turn=(x,y)=>{const c=Math.cos(y);return unit(add(add(mul(H.right,Math.sin(x)*c),H.front,Math.cos(x)*c),H.up,Math.sin(y)))},ax=Math.atan2(dot(w,H.right),dot(w,H.front)),x0=soft(ax,EASY,FAR)*smooth(1.46,1.16,Math.abs(ax))/* who is seen from the side looks before him, not out of the corner of his eye */,y0=soft(Math.asin(clamp(dot(w,H.up),-1,1)),.10,.10),follow=clamp(+spec.eyes?.follow||0)
 // A sitter looking straight ahead turns the point of regard with the
 // head. Keep the same viewing distance and the individual casts.
 const point=add(mid,turn(mix(x0,clamp(g[0],-.60,.60),follow),mix(y0,clamp(g[1],-.40,.40),follow)),far)
 return fig.eyes.map((e,k)=>{const out=k?-1:1,L=ctx.traits.look[k],v=unit(sub(point,e.c));let x=Math.atan2(dot(v,H.right),dot(v,H.front)),y=Math.asin(clamp(dot(v,H.up),-1,1));if(L.made){x*=.35;y*=.5}x=clamp(x-out*(L.cast[0]||0),-.62,.62);y=clamp(y+(L.cast[1]||0),-.40,.40);x+=out*(APART+.017*smooth(12,3,ctx.age))
  const sight=turn(x,y);/* the smaller ball carries the iris less far to the side */x=Math.asin(BALL*Math.sin(x));y=Math.asin(BALL*Math.sin(y))
  return{look:L,e,k,out,gaze:turn(x,y),sight,x,y,iris:IRIS*L.size*mix(.98,1,smooth(5,15,spec.age??35)),of:words(spec,k),rx:mul(H.right,out)}})}
/* A lid as it is usually drawn, corner by the nose = 0, corner by the ear = 1: the upper one climbs steeply and is highest a little towards the nose, the lower one hangs lowest towards the ear. */
const UP=[[0,0],[.04,.20],[.10,.42],[.18,.66],[.28,.87],[.38,.98],[.46,1],[.56,.97],[.70,.83],[.82,.60],[.91,.32],[.97,.11],[1,0]],LOW=[[0,0],[.04,.13],[.12,.28],[.22,.48],[.36,.76],[.50,.94],[.62,1],[.74,.93],[.85,.71],[.93,.43],[1,0]]
/* By the nose the two edges run together in a narrow lake, whatever line a lid has further out: no higher than this, in shares of the height. */
const LAKE=[[0,0],[.03,.15],[.07,.31],[.12,.47],[.20,.70],[.30,.93],[.40,1.3]],PUT=.035,meet=(v,t,on)=>{if(on<=0||t>.4)return v;const c=span(LAKE,clamp(t));return mix(v,v-PUT*Math.log(1+Math.exp((v-c)/PUT))+PUT*Math.log(1+Math.exp(-c/PUT))*(1-clamp(t/.05)),on)}
/* The fold line of the upper lid on the standard head. The lids are told as seen from straight before the head: a = how far towards the ear, b = how far up, z = how far forward, from the middle of the ball, in its radii. */
/* How high the fold runs: on measured faces 5 mm over the edge of the lid at the pupil, from 3 to 7. creaseHigh -1..1 about that, or fold_mm said outright. */
const foldHigh=SI.foldHigh=c=>1.27+.46*clamp(c,(1.5/FOLD0-1.27)/.46,2.2),FOLDED=.8,FOLD0=4.5/* mm, what 1 stands for */
// Through the measured heights of the lid margin and the upper
// crease on the standard head. The narrow end turns in by the nose.
// The flesh, the pigment in the fold and the occlusion share this arc.
const foldY=(x,high)=>{
 const u=clamp((x-.322)/.14,-1.23,1.22),v=u*u
 return 7.330+.007*u-v*(.042+.012*v)+high*(.046-.001*u-v*(.011-.007*v))
}
const seen=(o,H,p)=>{const v=sub(p,o.e.c),r=o.e.r;return[dot(v,o.rx)/r,dot(v,H.up)/r,dot(v,H.front)/r]},put=(o,H,[a,b,z])=>{const r=o.e.r;return[0,1,2].map(k=>o.e.c[k]+(o.rx[k]*a+H.up[k]*b+H.front[k]*z)*r)}
// A smooth offset through nine measured heights. Clamp the two
// end tangents and keep each interval between its own samples so
// that even a sharp turn at a corner cannot overshoot the lid.
const contour=a=>{
 if(!Array.isArray(a)||a.length!==9)return null
 return interpolate([0,...a.map(x=>.01*clamp(+x||0,-2,2)),0])
}
const interpolate=v=>{
 const n=v.length-1
 const m=v.map((b,i)=>{const u=b-v[i-1],w=v[i+1]-b;return u*w>0?2*u*w/(u+w):0})
 return t=>{
  const x=clamp(t)*n,i=Math.min(n-1,x|0),u=x-i
  return mix(v[i],v[i+1],u*u*(3-2*u))+u*(1-u)*((1-u)*m[i]-u*m[i+1])
 }
}
// The lower lid follows the ball in one shallow bow. Work on the
// assembled margin, including the tilt of the corners and the gaze.
// The iris ends at the intersection of its plane with the ball.
function lowerBow(o,limit,still){
 const raw=o.bL,n=20
 let v=Array.from({length:n+1},(_,j)=>raw(j/n))
 for(let pass=0;pass<3;pass++)v=v.map((b,j)=>j&&j<n?(v[j-1]+2*b+v[j+1])*.25:b)
 let mid=9
 for(let j=10;j<=14;j++)if(v[j]<v[mid])mid=j
 // At zero clearance let the moist rim overlap the soft limbus.
 // At the lower margin the lid sits in front of the sphere. Allow
 // about .7 mm for that ledge and the translucent edge of the iris.
 const level=Math.sin(o.y-o.iris+.051)-.01*clamp(limit,0,2)/o.e.r
 const floor=Math.min(level,v[0]-.008,v[n]-.008)
 const shift=Math.max(0,floor-v[mid])
 v[mid]+=shift
 for(const sign of [-1,1]){
  const end=sign<0?0:n
  for(let j=mid+sign;j!==end;j+=sign){
   const w=(j-mid)/(end-mid)
   v[j]=clamp(v[j]+shift*(1-w*w),v[j-sign]+.00035,v[end]-.00035*Math.abs(end-j))
  }
 }
 const bow=interpolate(v)
 return t=>mix(bow(t),raw(t),still)
}
function open(ctx,s,q,E){const{fig}=ctx,H=fig.head,P=fig.p,R=fig.rest
 for(const o of E){const l=s.lids[o.k],e=o.e
  {// Eyes that stand out or lie deep: the ball and everything round it, dying away over the socket.
   const b=clamp(+o.of('bulge',0),-1.5,1.5)*.034;if(b){e.c=add(e.c,H.front,b);for(const i of s.head){const x=R[i*3]*o.out-.3078,y=R[i*3+1]-7.2841,z=R[i*3+2]-1.2454;if(z<-.12)continue;const w=smooth(.34,.15,Math.hypot(x,y*1.25));if(w>0)for(let a=0;a<3;a++)P[i*3+a]+=H.front[a]*b*w}}}
  {// The figure's openings are too short for their irises, a doll's eyes, most of all in children: in a real one lie a little more than two and a half irises (31 mm by 11.7), not two. The corners go apart, the outer one more, and take the skin beside them along.
   const kid=smooth(16,6,ctx.age),hand=mix(.5,1,q.hand??1)
   // The outer corner is 13.5 mm from the centre on the reference head.
   const reach=clamp(+o.of('outer_mm',0),-1.5,2)/13.5
   const O=(.115+.085*kid)*hand+reach,I=(.055+.040*kid)*hand
   for(const i of s.head){const x=R[i*3]*o.out-.3078,y=R[i*3+1]-7.2841;if(R[i*3+2]<1.02||R[i*3]*o.out<.02)continue;const w=smooth(.36,.15,Math.hypot(x,y*1.25))*smooth(.02,.11,R[i*3]*o.out)/* none on the ridge of the nose, or it folds */;if(w>0)for(let a=0;a<3;a++)P[i*3+a]+=o.rx[a]*x*(x>0?O:I)*w}}
  const row=A=>A.map(i=>[...seen(o,H,[P[i*3],P[i*3+1],P[i*3+2]]),Math.abs(R[i*3])]).sort((a,b)=>a[0]-b[0]),U=row(l.up),D=row(l.lo),n=U.length-1
  /* The white reaches almost as far as the skin is open; by the nose lies the small lake with its red body, by the ear the lids meet on the ball. */
  const Xi=clamp((U[0][0]+D[0][0])/2+.03,(q.hand??1)>.5?-.92:-1.16,-.5),Xo=clamp((U[n][0]+D[n][0])/2-.035,.5,.93),bi=(U[0][1]+D[0][1])/2,bo=(U[n][1]+D[n][1])/2,T=a=>(a-Xi)/(Xo-Xi),X=t=>mix(Xi,Xo,t),base=t=>mix(bi,bo,clamp(t)),N=40
  // What the bones and the flesh give, evened out, in shares of the height.
  const own=(A,sg)=>{let h=Array.from({length:N+1},(_,j)=>sg*(span(A,X(j/N))-base(j/N)));h[0]=h[N]=0;for(let k=0;k<4;k++)h=h.map((v,j)=>j&&j<N?(h[j-1]+2*v+h[j+1])/4:v);const m=Math.max(.02,...h);return t=>{const a=clamp(t)*N,i=Math.min(N-1,a|0);return clamp(mix(h[i],h[i+1],a-i)/m)}},oU=own(U,1),oL=own(D,-1)
  const byHand=mix(.25,.66,q.hand??1)/* measured lids have a line of their own */,late=q.late,sag=clamp(+o.of('sag',.45*late)),inner=clamp(+o.of('inner',0)),lid=clamp((o.of('lid',.5))+(o.look.veiled?.12:0)+(o.look.made?.08:0)+(ctx.rnd('lid'+o.k)()-.5)*.05),Ri=LIDS,b0=Math.sin(o.y),tg=clamp(T(Math.sin(o.x)*o.out),.16,.84),lean=(tg-.47)*.30,bend=t=>clamp(t-lean*4*t*(1-t)*.5),t0=.12*inner,cut=t=>clamp((t-t0)/(1-t0))
  // Shift only the summit. The warp has fixed ends and stays
  // monotone even at the shortest span in a child's face.
  const shift=clamp(.01*clamp(+o.of('peak_mm',-.55),-3,3)/(e.r*(Xo-Xi)),-.19,.19)
  const upper=t=>{const z=t-4*t*(1-t)*shift;return mix(oU(z),span(UP,bend(cut(z))),byHand)}
  const soft_=1-(q.hand??1),up1=t=>Math.max(0,meet(upper(t),cut(t),soft_))*smooth(t0-.001,t0+.04,t)*(1-.30*sag*smooth(.45,.95,t)),still=smooth(.35,1,clamp(+o.of('shut',0))),lo1=t=>mix(Math.max(0,meet(mix(oL(t),span(LOW,bend(cut(t))),byHand),cut(t),soft_))*smooth(t0-.001,t0+.04,t),.86*Math.sin(PI*clamp(Math.pow(clamp(t),1.12))),still)/* the seam of a closed eye is one calm bow */
  /* Measured on people: the edge of the upper lid stands 4 to 4.5 mm over the middle of the pupil (a millimetre less at eighty), the lower one 5 to 5.5 under it, where the iris ends. */
  // The cheek raises the lower lid in a smile. Ease the resting
  // upper lid back as the cheek rises. Keep deliberate squints,
  // blinks and the weight of an older hooded lid.
  const smile=smiling(ctx.spec),pull=ctx.spec.body?.shapes?.['x-mouth-corner-puller']||0
  const rest=clamp(+o.of('shut',0)),slit=clamp(+o.of('squint',0)),lift=narrowed(ctx.spec,o.k)
  const heavy=smooth(55,68,ctx.age)*smooth(.45,.65,lid)
  const ease=smooth(.08,.22,pull)*smooth(15,18,ctx.age)*(1-heavy)*smooth(.32,.17,rest)*smooth(.42,.18,slit)
  const kid=smooth(14,4,ctx.age),shut=rest*(1-.44*ease*lift)
  const squint=clamp(slit+lift*(1-.48*kid)*mix(1,.19+.53*smile,ease))
  const tall=clamp(+o.of('tall',0)+.38*(ctx.fig.slit?.[o.out>0?0:1]||0)/* a large eye is a higher one */,-1.2,1.2),at=clamp(tg,.30,.70)
  const hU=clamp((b0+Ri*(mix(.99,.30,lid)+.145*kid-.08*late)-base(tg))/up1(at),.07,.62)*(1+.36*tall)*(1-(.34-.258*smile)*squint*(1-.8*ease)),hL=clamp((base(tg)-b0*.7+Ri*(mix(1.02,.84,lid)+.05*late))/lo1(at),.05,.44)*(1+.24*tall)*(1-(.62+.20*smile)*squint)
  // Curve the lower lid through its middle without moving the corners
  // or its meeting with the tear duct. Ease back to the seam for a blink.
  const dip=clamp(+o.of('dip_mm',0),-2,3)*.01/o.e.r*(1-still)
  // The corners of a domed opening sit lower relative to the pupil.
  // Both margins move together, so its vertical span stays the same.
  const arch=clamp(+o.of('arch_mm',0),-2,3)*.01*(1-still),peak=clamp(tg,.38,.62)
  // The medial canthus lies slightly higher than the lowest
  // point of the lake. Lift both banks together, preserving
  // their separation and the opening at the pupil.
  const rise=.0078*smooth(4,17,ctx.age)*(1-still)
  const drop=t=>arch*clamp((t-peak)/(t<peak?-peak:1-peak))**2-rise*smooth(.285,.034,t),arc=t=>base(t)-drop(t)/e.r
  const upCurve=contour(o.of('upper_curve_mm')),loCurve=contour(o.of('lower_curve_mm'))
  const adjust=(f,t)=>f?f(t)/e.r*(1-still)*smooth(t0,.08+t0,t):0
  o.bL=t=>arc(t)-hL*lo1(t)-dip*smooth(0,.54,cut(t))*smooth(1,.54,cut(t))+adjust(loCurve,t)
  const clearance=o.of('lower_clearance_mm',null)
  if(clearance!=null&&still<1)o.bL=lowerBow(o,+clearance,still)
  const top=t=>arc(t)+hU*up1(t)+adjust(upCurve,t)
  // At the pupil, 7 mm is the middle of the narrowest third of
  // smiling openings. Keep the two corners where the face put them.
  const liftTop=ease?ease*Math.max(0,.070/e.r/(1-shut)+o.bL(at)-top(at))/up1(at):0
  o.bU=t=>{
   const high=top(t)+(liftTop?liftTop*up1(t):0)
   if(!shut&&!upCurve&&!loCurve)return high
   const low=o.bL(t)
   return shut===1?low:mix(Math.max(low,high),low,shut)
  }
  const angle=f=>t=>{const x=X(clamp(t));return Math.asin(clamp(f(t)/Math.max(.35,round(x)),-.97,.97))}
  Object.assign(o,{byHand:(q.hand??1)>.5,eU:angle(o.bU),eL:angle(o.bL),T,X,t0,tg,cut,wide:t=>mix(.34,1,smooth(0,.16,mix(t,cut(t),soft_))*smooth(1,.90,t)),h:[hU,hL]})
  // The same line as places on the standard head, to find the skin beside it.
  const rx=U.map((u,i)=>[(u[0]+D[i][0])/2,(u[3]+D[i][3])/2]);o.rest=t=>clamp(span(rx,X(t)),.166,.445)
  /* The skin goes along, turned about the ball: by how much at each place of the lid. */
  const hands=(q.hand??1)>.5,near=hands?.05:mix(.24,.05,shut)/* beside its corners a measured lid keeps the line it has: led there too, it lifted the corner by the nose, and the eyes hung at their outer ends */,turn=(A,x,b)=>{const y=span(A,x),z=span(A.map(v=>[v[0],v[2]]),x),l=Math.hypot(y,z)||1;return Math.asin(clamp(b/l,-.95,.95))-Math.atan2(y,z)},dU=[],dL=[];for(let j=0;j<=N;j++){const t=j/N,w=smooth(0,near,t)*smooth(1,1-near*.7,t);dU.push(clamp(turn(U,X(t),o.bU(t)+(hands?.036:.014)*o.wide(t)),-.42,mix(.42,1.05,shut))*w);dL.push(clamp(turn(D,X(t),o.bL(t)-(hands?.105:.080)*o.wide(t)),-.32,.32)*w)}
  if(arch||rise)for(const i of s.head){
   const x=o.out*R[i*3],y=R[i*3+1]
   if(x<.08||x>.56||Math.abs(y-7.28)>.17||R[i*3+2]<1.05)continue
   const t=T(dot(sub(P.subarray(i*3,i*3+3),e.c),o.rx)/e.r)
   const z=drop(t)*(1-smooth(0,near,t)*smooth(1,1-near*.7,t))*smooth(.08,.16,x)*smooth(.56,.46,x)*smooth(.17,.05,Math.abs(y-7.28))*smooth(1.05,1.23,R[i*3+2])
   for(let a=0;a<3;a++)P[i*3+a]-=H.up[a]*z
  }
  const take=(A,t)=>{if(t<=0||t>=1)return 0;const k=t*N,i=Math.min(N-1,k|0);return mix(A[i],A[i+1],k-i)},L=l.list,ax=H.right
  for(let i=0;i<L.length;i+=3){const v0=L[i]*3,v=[P[v0]-e.c[0],P[v0+1]-e.c[1],P[v0+2]-e.c[2]],t=T(dot(v,o.rx)/e.r),a=take(dU,t)*L[i+1]+take(dL,t)*L[i+2];if(!a)continue;const c=Math.cos(-a),z=Math.sin(-a),m=dot(ax,v)*(1-c),w=cross(ax,v);for(let k=0;k<3;k++)P[v0+k]=e.c[k]+v[k]*c+w[k]*z+ax[k]*m}}}
/* The form of the lids. The plate of the upper lid lies on the ball and shows its curve, and the small swelling of the clear front in it; at the fold line the skin turns in, and what lies above comes forward and hangs over it by a millimetre or two:
   more with the years and towards the ear, far down where a lid is hooded, not at all where a lid has no fold. The lower lid hugs the ball too. Called when all other folds have been pressed. */
const foldSection=x=>{const u=Math.min(3,Math.abs(x));return (3-u)**2*(u-1)/9}
function mould(ctx,s,q,E){const P=ctx.fig.p,H=ctx.fig.head
 for(const o of E){const{c,r}=o.e,k=q.crease[o.k],shut=clamp(+o.of('shut',0)),on=smooth(.02,.70,k)*(1-.80*shut)*mix(FOLDED,1,q.hand??1)/* a closed lid is drawn smooth over the ball */,deep=mix(.55,1.15,smooth(.4,1,k)),high=foldHigh(q.creaseHigh[o.k]),hood=clamp(+o.of('fold',0)),late=q.late,kid=smooth(12,3,ctx.age),L=formOf(s,o),made=q.hand??1
  // The strip of orbicularis against the lower tarsus is distinct
  // from the fat pad beneath. Its lower border forks near the nose.
  const smile=smiling(ctx.spec)
  const roll=(clamp(+o.of('roll_mm',.42+.45*q.bag[o.k]),0,1.6)+.75*smile)*mix(1,.15,kid)*(1-.55*shut)
  const height=clamp(+o.of('roll_height_mm',4.4),2,7)*.01
  const foldCurve=contour(o.of('fold_curve_mm'))
  // The cheek can rise with a smile years before the skin
  // develops a crease under the lower lashes.
  o.roll=[roll*smooth(7,16,ctx.age),height]
  // The upper flap projects forward as it descends. Control its
  // drop separately from the height or depth of the groove.
  const drape=.01*clamp(+o.of('hood_mm',0),0,5)*(1-shut)
  const hang=.01*clamp(+o.of('overhang_mm',2.05),0,3.5)*mix(1,.48,kid)
  const plate=.01*clamp(+o.of('plate_mm',.52),0,1.2)*(1-.9*shut)
  // A very low fold disappears into the lashes along the
  // outer lid. Do not leave a second crease above that hood.
  const covered=smooth(3.55,2.15,high*FOLD0)
  o.pleat=.01*clamp(+o.of('pleat_mm',.78+.6*late+.55*hood),0,2.5)*(1-.84*covered)
  for(let j=0;j<L.length;j+=5){const i=L[j]*3,x=L[j+1],y=L[j+2],u=L[j+3],lo=L[j+4],p=[P[i]-c[0],P[i+1]-c[1],P[i+2]-c[2]],d=len(p),n=p.map(v=>v/d),X=dot(n,o.rx),e=Math.atan2(dot(n,H.up),dot(n,H.front)),ball=dome(Math.acos(clamp(dot(n,o.gaze),-1,1)),o.iris),mid=smooth(.165,.235,x)*(y>(u+lo)/2?smooth(mix(.462,.505,made),mix(.375,.455,made),x)*mix(.6,1,made):smooth(mix(.462,.505,made),mix(.428,.455,made),x)),tuck=smooth(.148,.170,x)*smooth(mix(.453,.480,made),mix(.440,.462,made),x)/* a measured lid ends at its corner: carried on past it, this pressed a line into the skin that nobody has */,out=.17*smooth(.36,.47,x)*mix(.55,1,made)/* by the ear the ball falls away, and the skin not so far */;let R=d/r,dy=0,dz=0
   if(y>(u+lo)/2){const yc=foldY(x,high),g=y-yc,h=y-u,c0=Math.max(.012,yc-u),w=smooth(1.35,.55,h/c0)*mid*mix(.55,.9,on);if(w>0)R=mix(R,ball+out+.120+.035*smooth(0,1,h/c0),w)
    const far=smooth(.24,.43,x),side=smooth(.17,.254,x)*smooth(mix(mix(.468,.545,clamp(late*1.4)),.545,made),mix(.436,.45,made),x),lap=on*hang*mix(.22,1.1,smooth(.171,.296,x))+late*mix(.006,.024,far)+hood*mix(.020,.034,far),most=Math.max(.004,c0+.010-mix(.004,-.004,far)),fall=Math.min(lap,most)*side,full=(on*(.006+.45*hang)*mix(.24,1.15,smooth(.18,.32,x))+.010*Math.max(hood,.7*late))*side
    // A sharp valley between soft banks, deepest over the pupil.
    const crown=gauss((x-.313)/.091),visible=1-covered*smooth(.255,.371,x)
    R+=visible*on*deep*side*(.0036+.0047*crown+.005*late)/r*foldSection((g+.0015)/(.0054+.0014*crown))
    // The underside turns sharply into the groove. The top
    // rolls back over a few millimetres towards the brow.
    const rise=smooth(.001,.022,g)
    dy=-fall*rise*(1-smooth(.022,.20,g))-(1-visible)*on*.009*smooth(.001,.017,h)*smooth(.047,.021,h)
    dz=rise*(full*(1-smooth(.012,.15,g))+hang*.30*side*on*gauss((g-.026)/.022))
    R=Math.max(R,ball+.075+.12*smooth(.001,.012,g)*side*clamp(fall/.02))-.040*smooth(.011,.005,h)*tuck/* under the strip that makes the edge */;
    // A convex tarsal plate rolls under the fold. At the outer
    // corner it narrows and the overhanging skin falls across it.
    const cap=smooth(.178,.247,x)*smooth(.451,.38,x)*smooth(.012,.036,c0)
    dz+=plate*cap*gauss((h/c0-.5)/.37)*smooth(0,.009,h)
    const apron=smooth(.351,.427,x)*smooth(.503,.442,x)*smooth(.003,.019,h)*smooth(.090,.039,h)
    dy-=.009*apron*on
    dz+=.006*apron*on
    // Carry the crease with its bank and all the shadows mapped
    // onto it. A low fold has less room to move towards the lashes.
    if(foldCurve&&h>0){
     const delta=Math.max(-.42*c0,foldCurve((x-.17)/.28))
     dy+=delta*on*smooth(0,c0,h)*smooth(.095,.006,g)
    }
    /* However it hangs, the skin comes to lie on the edge of the lid and not over the pupil; only by the ear it may come lower. */
    const t=o.T(X*R),room=smooth(1.35,1.05,t)*smooth(-.35,-.05,t);if(room>0){const b=R*Math.sin(e)*Math.sqrt(1-X*X)+dy/r,low=o.bU(clamp(t))+(t>1?(1-t)*.5:0)+mix(.030,mix(.026,-.020,smooth(.25,.7,Math.max(hood,late))),smooth(.60,1,t))+.6*Math.min(h,.06)/r*(1-smooth(.5,1,t)),w=(b-low)/.018;if(w<5)dy+=(low+.018*Math.log(1+Math.exp(w))-b)*r*room}
    if(drape>0&&h>0){
     // The skin falls in front of the plate, coming to rest just
     // above the lashes. It must not move the lid opening itself.
     const yNow=R*Math.sin(e)*round(X)*r+dy
     const roomAbove=Math.max(0,yNow-o.bU(clamp(t))*r-.004)
     const veil=smooth(.08,.47,t)*smooth(1.09,.86,t)*smooth(.004,.032,h)*smooth(.165,.050,g)
     const descent=veil*drape
     dy-=roomAbove*(1-Math.exp(-descent/Math.max(.001,roomAbove)))
     dz+=.27*descent*gauss((g-.012)/.035)
    }}
   else{const h=lo-y,w=smooth(.105,.010,h)*mid*.80;if(w>0)R=mix(R,ball+out+.095+.05*smooth(0,.08,h),w);R=Math.max(R,ball+.070)-.040*smooth(.011,.005,h)*tuck}
   if(y<lo&&roll&&x>.174&&x<.437){
    const t=(x-.31)/.13,depth=height*(1+.12*t-.28*t*t)
    const h=lo-y,band=smooth(.174,.249,x)*smooth(.437,.36,x)*smooth(0,.015,h)*smooth(.09,.071,h)
    dz+=.01*roll*band*(gauss((h-.56*depth)/(.43*depth))-.36*gauss((h-depth)/.009))
   }
   /* by the ear the skin is lifted forwards off the ball and not outwards, or the eyes would grow apart */const side=.85*smooth(.33,.43,x),R0=d/r,rise=(R-R0)*side;R-=rise;dz+=1.25*rise*r;
   for(let a=0;a<3;a++)P[i+a]=c[a]+n[a]*R*r+H.up[a]*dy+H.front[a]*dz}
  /* and all of it evened out a little, or the turn of the fold would show the net it is made of */
  const{of,near,k:w}=L.net??=netOf(s,L);SI.evenSkin(P,of,near,w,3)}
 // When a smile brings the cheek up to the lower lid, the skin
 // gathers near the opening. Let the raised fold die out before
 // it meets the temple. Keep the lid margins and lashes fixed.
 const lift=smiling(ctx.spec)
 if(lift&&SI.born?.grows(ctx.spec)){
  const R=s.of,turn=s.lateralLid??=net(s,s.head.flatMap(i=>{
   const j=i*3,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
   if(y<6.97||y>7.44||x<.206||x>.74||z<.64||s.inside[i])return[]
   const away=smooth(.420,.507,x)
   const top=smooth(7.227+.213*away,7.18+.115*away,y)
   const w=smooth(.206,.42,x)*smooth(.74,.616,x)*smooth(.64,1.08,z)
     *smooth(6.97,7.14,y)*top
   return w>.006?[[i,.72*w]]:[]
  }))
  SI.evenSkin(P,turn.of,turn.near,turn.k,Math.round(112*lift))
 }
}
const even=(P,of,near,w)=>{const n=of.length,Q=even.room?.length>=n*3?even.room:even.room=new Float32Array(n*3);for(let i=0;i<n;i++){let x=0,y=0,z=0,m=0;for(let k=i*8;k<i*8+8&&near[k]>=0;k++){const q=near[k]*3;x+=P[q];y+=P[q+1];z+=P[q+2];m++}Q[i*3]=x/m;Q[i*3+1]=y/m;Q[i*3+2]=z/m}for(let i=0;i<n;i++){const o=of[i]*3,k=w[i];for(let a=0;a<3;a++)P[o+a]+=(Q[i*3+a]-P[o+a])*k}}
/* The neighbours of those points, for evening them out: up to eight each, -1 where there are fewer. Nothing moves at the rim of the piece nor at the edge of the lid. */
const netOf=(s,L)=>{const of=[];for(let j=0;j<L.length;j+=5){const x=L[j+1],y=L[j+2],h=y>(L[j+3]+L[j+4])/2?y-L[j+3]:L[j+4]-y,w=.62*smooth(.006,.016,h)*smooth(.24,.17,h)*smooth(.140,.165,x)*smooth(.555,.53,x)*(y<L[j+4]?smooth(.09,.06,h):1);if(w>.01)of.push([L[j],w])}return net(s,of)}
const net=(s,list)=>{const at=new Map(),of=[],k=[];for(const[i,w]of list){at.set(i,of.length);of.push(i);k.push(w)}
 const near=new Int32Array(of.length*8).fill(-1),add=(a,b)=>{const i=at.get(a);if(i===undefined)return;for(let q=i*8;q<i*8+8;q++){if(near[q]===b)return;if(near[q]<0){near[q]=b;return}}},T=s.idx;for(let t=0;t<T.length;t+=3){const[a,b,c]=[T[t],T[t+1],T[t+2]];if(at.has(a)||at.has(b)||at.has(c)){add(a,b);add(a,c);add(b,a);add(b,c);add(c,a);add(c,b)}}return{of:Int32Array.from(of),near,k:Float32Array.from(k)}}
const gauss=d=>Math.exp(-d*d)
/* The skin of both lids up to the brow, once for the standard head: point, place, and the height of both edges there. */
const formOf=(s,o)=>(s.lidForm??=[])[o.k]??=(()=>{const R=s.of,L=[];for(const i of s.head){const x=R[i*3]*o.out,y=R[i*3+1],z=R[i*3+2];if(x<.135||x>.56||y<7.15||y>7.60||z<1.0||s.z(R[i*3],y)-z>.05||Math.hypot(x-.3078,y-7.2841,z-1.2454)/.1496<1.04)continue;const q=clamp(x,.165,.443);L.push(i,x,y,span(s.lidUp,q),span(s.lidLow,q))}return Float32Array.from(L)})()
/* A point of the ball's neighbourhood from X, e and the distance in radii. */
const spot=(o,H,X,e,r)=>{const c=round(X),d=Math.cos(e)*c,R=r*o.e.r;return[0,1,2].map(k=>o.e.c[k]+(o.rx[k]*X+H.up[k]*Math.sin(e)*c+H.front[k]*d)*R)}
const round=X=>Math.sqrt(Math.max(0,1-X*X))
const shell=(o,H,X,e)=>{const c=round(X),d=o.rx.map((v,k)=>v*X+(H.up[k]*Math.sin(e)+H.front[k]*Math.cos(e))*c);return dome(Math.acos(clamp(dot(d,o.gaze),-1,1)),o.iris)}
const lashCol=(ctx,q,o)=>{
 const l=o.of('lash',{})||{}
 if(l.col)return linear(l.col)
 // Brown brows still have nearly black lashes. Only the lightest
 // natural lashes show much of the warm brow colour.
 const fair=smooth(.07,.22,q.browCol[1])
 const child=smooth(16,6,ctx.age)
 return q.browCol.map((v,i)=>{
  const dark=mix([.0045,.0033,.003][i],Math.min(v*.34,[.066,.045,.032][i]),fair)
  return mix(dark,.022+.48*Math.min(v,.34),child)
 })
}
/* Whatever of the figure's own lids still stands in the opening goes behind the ball: the strips below are the edge that one sees. */
const clear=(ctx,s,o)=>{const P=ctx.fig.p,R=ctx.fig.rest,H=ctx.fig.head,c=o.e.c,r=o.e.r;for(const i of s.head){const x=R[i*3]*o.out,y=R[i*3+1];if(x<.12||x>.50||y<7.10||y>7.46||R[i*3+2]<1.16)continue;const q=clamp(x,.165,.443);if(y>span(s.lidUp,q)+.012||y<span(s.lidLow,q)-.012)continue/* a fold that hangs into it may stay */;const v=[P[i*3]-c[0],P[i*3+1]-c[1],P[i*3+2]-c[2]],d=len(v);if(d>r*1.6)continue;const t=o.T(dot(v,o.rx)/r);if(t<.012||t>.988)continue;const b=dot(v,H.up)/r,w=o.wide(t);if(b>o.bU(t)+.020*w||b<o.bL(t)-.095*w)continue;const g=(shell(o,H,dot(v,o.rx)/d,Math.atan2(dot(v,H.up),dot(v,H.front)))-.06)*r/d;for(let k=0;k<3;k++)P[i*3+k]=c[k]+v[k]*g}}
/* THE LIDS OF A MEASURED HEAD ARE ITS OWN SKIN. The net goes over the line of the lashes, across the edge of the lid and into the sack behind it in one piece, so nothing is laid over it: its rows are led to the ball.
   rowsOf: [rows][around] points of the finest net, four steps for each of the net's own: LINE the lashes, WET the inner edge, which lies on the ball, behind it the sack. AROUND: from the middle of the upper lid by the ear, along the lower lid, back by the nose. */
const LINE=24,WET=32,ROWS=41,AROUND=112,rowsOf=(ctx,s,o)=>(s.lidRows??=[])[o.k]??=(()=>{const f=ctx.fig,R=f.rest,C=f.coarse,quads=T=>{const nb=new Map(),put=(a,b)=>{let l=nb.get(a);if(!l)nb.set(a,l=new Set());l.add(b)};for(let i=0;i<T.length;i+=6){const q=[T[i],T[i+1],T[i+2],T[i+5]];for(let k=0;k<4;k++){const a=q[k],b=q[k+1&3];put(a,b);put(b,a)}}return nb};
 const near=T=>{const o_=[];for(let i=0;i<T.length;i+=6){const v=T[i]*3;if(Math.abs(R[v])<.7&&R[v+1]>6.9&&R[v+1]<7.6&&R[v+2]>.9)for(let k=0;k<6;k++)o_.push(T[i+k])}return o_},A=SI.born.kit().lids.rows;let G=Array.from({length:11},(_,r)=>Array.from({length:28},(_,j)=>A[r*28+j]));
 if(o.k){const L=[];for(let i=0;i<C.rest.length/3;i++)if(C.rest[i*3]<0&&C.rest[i*3+1]>6.8&&C.rest[i*3+1]<7.7&&C.rest[i*3+2]>.8)L.push(i);G=G.map(r=>r.map(v=>{let b=-1,d=9;for(const i of L){const e=(C.rest[i*3]+C.rest[v*3])**2+(C.rest[i*3+1]-C.rest[v*3+1])**2+(C.rest[i*3+2]-C.rest[v*3+2])**2;if(e<d){d=e;b=i}}return b}))}
 for(const T of[C.idx,f.idx]){const nb=quads(near(T)),both=(a,b)=>{for(const x of nb.get(a)||[])if(nb.get(b)?.has(x))return x;return-1},n=G[0].length,wide=G.map(r=>r.flatMap((v,j)=>[v,both(v,r[(j+1)%n])])),out=[];wide.forEach((r,i)=>{out.push(r);if(i<wide.length-1){const up=wide[i+1],e=r.map((v,j)=>j&1?-1:both(v,up[j]));for(let j=1;j<e.length;j+=2)e[j]=both(e[j-1],e[(j+1)%e.length])/* the middle of a face lies between its edges; the point over there would be shared too */;out.push(e)}});G=out}
 if(G.some(r=>r.some(v=>v<0)))throw Error('eyes.js: the rows of the lids do not fit this net');return G.map(r=>Int32Array.from(r))})()
function wrap(ctx,s,o){const P=ctx.fig.p,R=ctx.fig.rest,H=ctx.fig.head,G=rowsOf(ctx,s,o),c=o.e.c,r=o.e.r,N=AROUND,at=(k,j)=>{const i=G[k][j]*3;return[P[i],P[i+1],P[i+2]]};
 /* where each place of the inner edge comes to lie on the ball */
 const lake=(o.bU(.06)+o.bL(.06))/2;let wet=[],first=[];for(let j=0;j<N;j++){const L=seen(o,H,at(LINE,j)),I=seen(o,H,at(WET,j)),up=R[G[LINE][j]*3+1]>span(MIDDLE,R[G[LINE][j]*3]*o.out)?1:-1,t=o.T(L[0]),lid=smooth(.02,.16,t)*smooth(1.0,.95,t)/* 0 at both corners, where the edge goes from one lid to the other */;let X=clamp(I[0],-.82,.92),b=I[1];const over=clamp(o.T(X)),want=(up>0?o.bU(over)+.004:o.bL(over)-.004);b=mix(b,want,lid);X=mix(Math.max(X,-.73-.75*(b-lake)**2/.06),X,smooth(0,.8,lid))/* the white ends in a crescent, hollow towards the iris */;first.push({t,up,lid,L});wet.push([X,b])}
 for(let k=0;k<6;k++)wet=wet.map((v,j)=>{const a=wet[(j+N-1)%N],b=wet[(j+1)%N];return[0,1].map(i=>v[i]*.5+(a[i]+b[i])*.25)});
 // The wet margin turns around the globe before the lash roots do.
 // Let both banks arrive at one point on that margin. Carry the upper
 // bank a little past the join, in front of the lower one.
 const open=1-clamp(+o.of('shut',0)),end=.966
 const meet=mix(o.bL(end),o.bU(end),.46)
 const height=Math.max(.063,(o.bU(.13)-o.bL(.13))*.55)
 for(let j=0;j<N;j++){
  const {up,L,lid}=first[j],v=wet[j],u=o.T(v[0])
  // The plica bows towards the nose at mid-height. Let the white
  // tuck under its two ends instead of cutting it with a vertical edge.
  if(u<.23&&open){
   const h=(v[1]-lake)/height
   v[0]+=open*smooth(.22,.107,u)*(.056*clamp(h*h)-.029)
  }
  const turn=smooth(.73,.95,u)*open
  if(turn){
   const f=up>0?o.bU:o.bL,h=.77
   const target=mix(f(h),meet,clamp((u-h)/(end-h)))-up*.003
   v[1]=mix(v[1],target,turn)
  }
  // The skin rises to the lower shelf, softening towards the temple.
  if(up<0&&u>0&&u<1){
   // Narrow over the iris. Seen obliquely it widens towards
   // the outer third, then vanishes under the upper margin.
   const breadth=.061+.022*smooth(.30,.70,u)
   const gap=v[1]-.004-L[1]
   // Looking across the globe, the lash roots stand farther out
   // than the wet edge. Let the skin follow that last rising curve.
   const last=smooth(.68,.885,u)*smooth(.995,.91,u)
   const lift=clamp(gap-breadth+.027*last,-.057,.107)*smooth(.04,.18,u)*smooth(.998,.925,u)*open*r
   for(let k=LINE-14;k<=LINE;k++){
    const i=G[k][j]*3,w=lift*smooth(LINE-15,LINE,k)
    for(let a=0;a<3;a++)P[i+a]+=H.up[a]*w+H.front[a]*w*.25
   }
  }
  first[j].contact=mix(lid,smooth(end+.032,end-.008,u),smooth(.72,.88,u)*open)
 }
 const put_=(k,j,v)=>{const i=G[k][j]*3;P[i]=v[0];P[i+1]=v[1];P[i+2]=v[2]},Xc=first.reduce((m,v)=>Math.min(m,v.L[0]),9);
 for(let j=0;j<N;j++){const[X,b]=wet[j],e=Math.asin(clamp(b/Math.max(.2,round(X)),-.97,.97)),g=shell(o,H,X,e)+mix(-.022,.006,smooth(.0,.8,first[j].contact))/* in the corners the skin closes on the ball: a slit there showed as a black line */,q=[0,1,2].map(k=>c[k]+(o.rx[k]*X+H.up[k]*Math.sin(e)*round(X)+H.front[k]*Math.cos(e)*round(X))*r*g),p=at(LINE,j),{lid,up}=first[j];
  for(let k=LINE+1;k<=WET;k++){const u=(k-LINE)/(WET-LINE),v=SI.lerp(p,q,u),y=seen(o,H,v),lump=(1-lid)*smooth(-.55,-.80,y[0]),ridge=lump*(.13*gauss((y[0]-Xc-.15)/.075)*gauss((y[1]-lake)/.085)+.035*gauss((u-.80)/.12)),round_=(up>0?.10:.14)*lid*u*(1-u)/* the edge of a lid is a little round */;put_(k,j,v.map((w,i)=>w+(H.front[i]*(ridge+round_*.35)+H.up[i]*up*round_*.0)*r))}
  for(let k=WET+1;k<ROWS;k++)put_(k,j,[0,1,2].map(i=>c[i]+(q[i]-c[i])*(1-.035*(k-WET))))}}
const MIDDLE=[[.150,7.264],[.177,7.267],[.21,7.270],[.31,7.284],[.40,7.288],[.45,7.289]]
/* The colours of that edge: the dark line where the lashes stand, the moist shelf of the lower lid, the red body in the corner by the nose. Said for every point of the skin, as a change of its base colour. */
const pinkOf=(base,light)=>[.52,.255,.215].map((v,i)=>
 v*mix([.18,.15,.15][i],1,light)/base[i])
function dye(ctx,s,q,E,c,base){const P=ctx.fig.p,R=ctx.fig.rest,H=ctx.fig.head,light=smooth(.03,.34,base[1]),pink=pinkOf(base,light),mixed=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));for(const o of E){const G=rowsOf(ctx,s,o),r=ctx.rnd('corner'+o.k),lash=lashCol(ctx,q,o).map((v,i)=>v/base[i]),fair=smooth(.02,.16,lash[1]*base[1]),thin=clamp(+(o.of('lash',{})?.thick??1),0,2)*mix(1,.62,q.late),down=clamp(+o.of('shut',0))**2;
 for(let j=0;j<AROUND;j++){const l=G[LINE][j]*3,L=seen(o,H,[P[l],P[l+1],P[l+2]]),t=o.T(L[0]),up=R[l+1]>span(MIDDLE,R[l]*o.out)?1:-1,k0=G[LINE-3][j]*3,skin=[c[k0],c[k0+1],c[k0+2]],nose=smooth(.17,.03,t),ear=smooth(.766,.975,t),ink=1-.92*smooth(.55,.20,(skin[0]+skin[1]+skin[2])/3);
  // The upper shelf is in the shade of crossing roots. At the
  // inner end and past the last fan the exposed corner is pink.
  const row=smooth(.08,.31,t)*smooth(.975,.88,t)*(1-.36*fair)*smooth(0,1.10,thin)
  const cover=row*mix(.64,.88,smooth(.25,.81,t))
  const line=mixed(skin.map((v,i)=>v*[.60,.56,.58][i]),lash,cover)
  const under=mixed(skin.map((v,i)=>v*[.42,.40,.41][i]),lash,cover*.88)
  const pale=skin.map((v,i)=>mix(v*mix([1.11,.94,.98][i],[.66,.52,.48][i],down),pink[i],.15*ink*(1-down))),wet=mixed(pale,pink,.26*ink*(1-down)),red=pink.map((v,i)=>v*[1.28,1.32,1.34][i]);
  for(let k=LINE-2;k<ROWS;k++){const i=G[k][j]*3,u=(k-LINE)/(WET-LINE);let v,a=1;if(up>0){v=u<.3?mixed(line,line,1):mixed(line,under,smooth(.25,.7,u));a=k<LINE?(.72+.38*row)*(k-LINE+3)/3:1}else{v=u<.25?mixed(skin,pale,smooth(-.1,.25,u)):mixed(pale,wet,smooth(.45,1,u));a=k<LINE?.25:1}
   if(nose>0){const n=.94+.12*r(),rim=mixed(skin,red,smooth(-.1,.35,u)).map(w=>w*n);v=mixed(v,rim,nose*(up>0?smooth(.0,.3,u):1))}if(ear>0){
    // At the last follicles the dark upper shelf and the pink
    // lower shelf turn back into the same patch of skin.
    const seam=skin.map((w,m)=>w*[.88,.80,.78][m])
    v=mixed(v,mixed(seam,under,.24*smooth(.3,1,u)),ear*(up>0?1-row:1))
    if(up<0)v=mixed(v,skin,ear*(1-smooth(.34,.88,u)))
   }if(k>WET-2)v=mixed(v,up>0&&t>.12?under:pink,Math.min(.85,(up>0?.42:.15)*(k-WET+2)))/* what lies between lid and ball is moist and red, not a hole */;for(let m=0;m<3;m++)c[i+m]=mix(c[i+m],v[m],clamp(a))}}
  /* the red body itself lies before that edge, in the corner */for(let k=LINE-10;k<LINE;k++)for(let j=0;j<AROUND;j++){const v=G[k][j]*3,x=R[v]*o.out,y=R[v+1],w=smooth(.166,.174,x)*smooth(.23,.20,x)*smooth(.011,.005,Math.abs(y-7.2665));if(w>.02)for(let m=0;m<3;m++)c[v+m]=mix(c[v+m],pink[m]*[1.06,1.03,.98][m],w*.92)}}}
/* the edge, for the lashes: from corner to corner */
const edgesOf=(ctx,s,o,colour)=>{const P=ctx.fig.p,R=ctx.fig.rest,H=ctx.fig.head,G=rowsOf(ctx,s,o)[LINE],L=[[],[]];for(const v of G){const i=v*3,p=[P[i],P[i+1],P[i+2]],z=seen(o,H,p),t=o.T(z[0]);if(t<-.02||t>1.03)continue;const up=R[i+1]>span(MIDDLE,R[i]*o.out);L[up?0:1].push({t,X:z[0],p,d:unit(sub(p,o.e.c)),w:o.wide(clamp(t)),c:colour(v)})}return L.map(l=>l.sort((a,b)=>a.t-b.t))}
/* More skin. Two strips from corner to corner, each from the skin beside the lid over its edge to the ball. colour(f) -> the colour change of a place found with s.find; base: the skin's own colour; map: value of an unpainted place.
   The edge of a lid is two millimetres thick. The upper one looks down and is hidden from who stands before it: one sees the line of the lashes. The lower one looks up: a pale moist shelf between skin and ball. */
const NS=52
function rims(ctx,s,q,E,colour,base){const{fig}=ctx,H=fig.head,at=ctx.face.at,p=[],n=[],c=[],uv=[],rest=[],idx=[],push=(P,N,C,x,y)=>{p.push(...P);n.push(...N);c.push(...C);uv.push(...s.uv(x,y));rest.push(x,y,s.z(x,y))},tint=(C,to,k)=>C.map((v,i)=>mix(v,to[i],k)),light=smooth(.03,.34,base[1])
 for(const o of E){if(!o.byHand){o.edge=edgesOf(ctx,s,o,()=>base.map(()=>1));continue}const lash=lashCol(ctx,q,o).map((v,i)=>v/base[i]),fair=smooth(.02,.16,lash[1]*base[1]),thin=clamp(+(o.of('lash',{})?.thick??1),0,2)*mix(1,.62,q.late)
  /* the moist lining, as a colour and not as a share of the skin's: rose on the fair, a warm brown rose on the dark */const pink=pinkOf(base,light);o.edge=[]
  // The lateral canthus closes on the globe about a millimetre
  // before the end of the skin slit. Both edges share a short seam
  // there, including its depth when viewed across the face.
  const start=.796,end=1-clamp(.012/(o.e.r*(o.X(1)-o.X(0))),.024,.055)
  const open=1-smooth(.22,.96,+o.of('shut',0))
  const corner=(up,t)=>{
   const f=up>0?o.bU:o.bL
   if(t<=start||!open)return up>0?o.eU(t):o.eL(t)
   const tip=mix(o.bL(.9),o.bU(.9),.43),centre=mix(o.bL(1),tip,.33)
   const y=mix(f(start),centre,clamp((t-start)/(end-start)))
   return Math.asin(clamp(mix(f(t),y,open*smooth(start,.919,t))/Math.max(.35,round(o.X(t))),-.97,.97))
  }
  for(const up of[1,-1]){const S=[],K=up>0?s.lidUp:s.lidLow;for(let j=0;j<=NS;j++){const u=j/NS,t=mix(u,.5-.5*Math.cos(PI*u),.45),x=o.rest(t)*o.out,y=span(K,Math.abs(x)),X=o.X(t),e=corner(up,t),w=o.wide(t),a0=at(x,y+up*.021*w),a1=at(x,y+up*.011*w);if(!a0||!a1)continue;const f0=s.find(x,y+up*.021*w),f1=s.find(x,y+up*.011*w);S.push({t,x,y,X,e,w,a0,a1,c0:colour(f0),c1:colour(f1),z:seen(o,H,a1.at)[2]})}
   if(S.length<9)continue;for(let k=0;k<5;k++){const Q=S.map(z=>[z.a0.at,z.a1.at,z.z]);for(let j=1;j<S.length-1;j++){for(const[m,key]of[[0,'a0'],[1,'a1']])S[j][key].at=Q[j][m].map((v,i)=>v*.5+(Q[j-1][m][i]+Q[j+1][m][i])*.25);S[j].z=Q[j][2]*.5+(Q[j-1][2]+Q[j+1][2])*.25}}
   /* Beyond both corners the skin itself is open a little further: one more column at each end, laid flat on it, closes the slit. */
   for(const[i,x,y0]of[[0,.156,7.2615],[S.length-1,.4545,7.2895]]){const A=at(x*o.out,y0+up*.007),B=at(x*o.out,y0);if(!A||!B)continue;const hue=v=>{const f=s.find(x*o.out,v);return f?colour(f):S[i].c0},z={...S[i],a0:A,a1:A,flat:B,c0:hue(y0+up*.007),c1:hue(y0)};i?S.push(z):S.unshift(z)}
   const from=p.length/3,rows=7,edge=[];for(const z of S){if(z.flat){for(let k=0;k<rows;k++)push(add(SI.lerp(z.a0.at,z.flat.at,Math.min(1,k/4)),z.a0.n,.0012),z.a0.n,z.c0.map((v,i)=>mix(v,z.c1[i],Math.min(1,k/4))),z.x,z.y);continue}const g=shell(o,H,z.X,z.e),[a,b,zb]=seen(o,H,spot(o,H,z.X,z.e,g)),loose=Math.max(smooth(.24,.02,z.t),smooth(.90,1,z.t)),w=z.w,near=smooth(.20,.03,z.t),sk=z.c1,P=(b1,z1,a1=a)=>put(o,H,[a1,b1,z1]);let R,ys,front;
     if(up>0){const zf=clamp(z.z-.012,zb+.085,zb+mix(.150,.75,loose)),dk=clamp((.86+.14*smooth(.2,.8,z.t))*Math.min(1,thin**.63)*(1-.34*fair)*smooth(.08,.31,q.hand===undefined||q.hand>=1?z.t:o.cut(z.t))*mix(1,.8,smooth(.9,1,z.t))),line=tint(sk.map((v,i)=>v*[.67,.66,.72][i]),lash,dk*.92),under=tint(sk.map((v,i)=>v*[.41,.4,.45][i]*mix(1,.62,smooth(.80,.95,z.t))),lash,.72*dk);
      front=P(b+.006*w,zf);R=[[add(z.a0.at,z.a0.n,.0012),z.c0],[add(z.a1.at,z.a1.n,.0028),tint(z.c1,line,.59*dk)],[P(b+.036*w,zf-.005),tint(sk,line,.89)],[front,line],[P(b-.002*w,zf-.026),line],[P(b+.004*w,mix(zf,zb,.62)),under],[P(b+.030*w,zb-.03),under]];ys=[.021,.011,.006,.002,0,0,0]}
     else{const down=clamp(+o.of('shut',0))**2,sh=mix(.033+.014*z.t+.007*Math.sin(z.t*56+o.k),.009,down)*w,zf=clamp(z.z-.008,zb+.050,zb+mix(.110,.75,loose)),ink=1-.92*smooth(.55,.20,(sk[0]+sk[1]+sk[2])/3)/* kohl and paint lie on the edge too */,pale=sk.map((v,i)=>mix(v*mix([.83,1.0,1.24][i],[.66,.52,.48][i],down)/* a closed eye shows no edge: what is left of it lies under the upper lid */,pink[i],.06*ink*(1-down))),wet=tint(pale,pink,(.08+.45*near)*ink*(1-down));
      front=P(b-sh-.003*w,zf);R=[[add(z.a0.at,z.a0.n,.0012),z.c0],[add(z.a1.at,z.a1.n,.0028),z.c1],[P(b-sh-.034*w,zf-.006),tint(sk,sk.map((v,i)=>v*[.97,.88,.85][i]),.4)],[front,tint(tint(sk,pale,.45),lash,.16*thin*(1-.5*fair)*smooth(.15,.5,z.t))],[P(b-sh*.52,mix(zf,zb,.30)+.010),pale],[P(b-.012*w,mix(zf,zb,.84)+.008),wet],[P(b+.016*w,zb-.03),wet]];ys=[-.021,-.011,-.006,-.003,-.001,0,0]}
     if(z.t>start&&open){
      const close=open*smooth(.845,end,z.t),shade=open*smooth(start,end,z.t)
      const dark=tint(sk.map((v,i)=>v*[.90,.80,.76][i]),lash,.032*thin)
      // Let the lower margin rise into the overhanging upper
      // margin. Taking both backwards would uncover the ball.
      const upper=up>0?front:o.edge[0]?.[edge.length]?.p
      const depth=upper?seen(o,H,upper)[2]:zb+.15
      for(let k=2;k<rows;k++){
       const row=k===2?P(b+up*.039,depth-.011):P(b,mix(depth,zb-.026,(k-3)/3))
       R[k][0]=SI.lerp(R[k][0],row,close)
       R[k][1]=tint(R[k][1],dark,shade*(k===2?.64:.97))
      }
      front=R[3][0]
     }
     edge.push({t:z.t,X:z.X,p:front,d:unit(sub(front,o.e.c)),w,c:sk});R.forEach(([P,C],k)=>push(P,k===0?z.a0.n:k===1?z.a1.n:[0,0,0],C,z.x,z.y+ys[k]*z.w))}
   const J=S.length,flip=(up>0?1:-1)*o.out,tris=(from,out)=>{for(let j=0;j<J-1;j++)for(let k=0;k<rows-1;k++){const a=from+j*rows+k,b=a+rows;flip>0?out.push(a,a+1,b+1,a,b+1,b):out.push(a,b+1,a+1,a,b,b+1)}};tris(from,idx)
   // Normals of the strip itself; its outer rows keep those of the skin, so that no seam shows.
   const P=new Float32Array(p.slice(from*3)),I=[];tris(0,I);const nn=SI.normals(P,I);
   for(let j=0;j<J;j++)for(let k=1;k<rows&&!S[j].flat;k++){const a=(j*rows+k)*3,b=(from*3)+a;let v=[nn[a],nn[a+1],nn[a+2]];const out=unit(sub([P[a],P[a+1],P[a+2]],o.e.c));if(k<4&&dot(v,out)<0)v=mul(v,-1);// Both ledges run flat into one patch of skin at the temple.
    const blend=open*smooth(.82,.962,S[j].t)
    if(k===1||blend>0)v=unit(SI.lerp(v,S[j].a1.n,k===1?.75:blend*.91))
    for(let m=0;m<3;m++)n[b+m]=v[m]}
   o.edge.push(edge)}
  /* The corner by the nose: a small lake, in it the red body, a soft pink lump as big as a grain of rice, and before the white an upright fold of the same moist skin. */
  {const bare=1-clamp(+o.of('inner',0))*.9,I=14,J=9,from=p.length/3,r=ctx.rnd('corner'+o.k),x=.180*o.out,y=7.2655;if(bare>.2){const V=[];for(let i=0;i<=I;i++)for(let j=0;j<=J;j++){const v=j/J,way=tearLake(o)+.055*(2*v-1)**2/* a crescent, hollow towards the iris */,tilt=way*Math.min(1,i/(I-1)),t=o.t0+tilt,X=o.X(t),room=.016+.07*smooth(.05,0,tilt),bu=o.bU(t)+room,bl=o.bL(t)-room,near=tilt/way,e0=Math.asin(clamp(mix(bl,bu,v)/round(X),-.97,.97)),[a,b,zb]=seen(o,H,spot(o,H,X,e0,shell(o,H,X,e0))),g=gauss(Math.hypot((tilt-.058)/.036,(v-.44)/.36)),f=gauss((near-.86)/.13)*Math.sin(PI*clamp(v,.04,.96)),lake=smooth(.150,.02,tilt);
     V.push({p:put(o,H,[a,b,zb+lake*.30*smooth(-.01,.035,tilt)+.085*g+.016*f+(i===I?-.05:.004)-.05*lake*(2*v-1)**2+.004*(r()-.5)*g]),c:pink.map((q,m)=>mix(q*mix(mix([1.02,.98,.96][m],[.80,.62,.60][m],lake*(1-g)),[1.05,1.0,.92][m],g)*(.94+.12*r()),[.56,.40,.36][m]*mix(.8,1,light)/base[m],smooth(.45,1,near)*.75))})}
     const P=new Float32Array(V.flatMap(v=>v.p)),T=[];for(let i=0;i<I;i++)for(let j=0;j<J;j++){const a=i*(J+1)+j,b=a+J+1;o.out>0?T.push(a,b,b+1,a,b+1,a+1):T.push(a,b+1,b,a,a+1,b+1)}const nn=SI.normals(P,T);V.forEach((v,i)=>{let m=[nn[i*3],nn[i*3+1],nn[i*3+2]];if(dot(m,H.front)<0)m=mul(m,-1);push(v.p,m,v.c,x,y)});idx.push(...T.map(i=>i+from))}}}
 return{p,n,c,uv,rest,idx}}
/* The eyeballs: finer in front, each corner told how it lies under the lids: how far below the upper one, how far above the lower one, as seen from before, in radii; and how far from the red corner. */
// Position along the opening as a share of the distance between corners.
function tearLake(o){
 return clamp(.01*clamp(+o.of('inner_pink_mm',3.7),2.5,6.5)/(o.e.r*(o.X(1)-o.X(0))),.065,.27)
}
function balls(ctx,E){const H=ctx.fig.head,both=E.map(o=>unit(cross(H.up,o.gaze))),top=Math.min(...E.map(o=>(o.bU(clamp(o.T(Math.sin(o.x)*o.out),.2,.8))-Math.sin(o.y))/Math.sin(o.iris)));return E.map(o=>{const{e,gaze,iris}=o,A=unit(cross(H.up,gaze)),B=cross(gaze,A),lake=tearLake(o)+o.t0,I=46,J=56,A1=iris*1.2,n=(I+1)*(J+1),p=new Float32Array(n*3),nn=new Float32Array(n*3),c=new Float32Array(n*3),uv=new Float32Array(n*2),idx=new Uint32Array(I*J*6);let q=0,w=0;
  for(let i=0;i<=I;i++){const a=i<=18?i/18*A1:i<=40?mix(A1,1.12,(i-18)/22):mix(1.12,2.1,(i-40)/6),g=dome(a,iris),sa=Math.sin(a),ca=Math.cos(a);for(let j=0;j<=J;j++,q++){const b=j/J*2*PI,x=sa*Math.cos(b),y=sa*Math.sin(b);let X=0,U=0;for(let k=0;k<3;k++){const d=A[k]*x+B[k]*y+gaze[k]*ca;p[q*3+k]=e.c[k]+d*g*e.r;nn[q*3+k]=d;X+=d*o.rx[k];U+=d*H.up[k]}uv[q*2]=.5+x*.5;uv[q*2+1]=.5+y*.5;
    const t=o.T(X*g),off=t<0?t:t>1?1-t:0;c[q*3]=o.bU(clamp(t))-U*g+off;c[q*3+1]=U*g-o.bL(clamp(t))+off;// Up to one, how far the white has emerged from the tear lake.
    // Above one, how far it disappears into the pink outer corner.
    c[q*3+2]=smooth(lake-.076,lake+.217,t)+smooth(.734,.95,t);
    if(i<I&&j<J){const k=i*(J+1)+j;idx[w++]=k;idx[w++]=k+J+2;idx[w++]=k+1;idx[w++]=k;idx[w++]=k+J+1;idx[w++]=k+J+2}}}
  const own=!o.byHand,K=own?BALL:1;if(own)for(let i=0;i<n;i++){const v=sunk(o,H,[p[i*3],p[i*3+1],p[i*3+2]]);p[i*3]=v[0];p[i*3+1]=v[1];p[i*3+2]=v[2]}
  const G=own?o.sight||gaze:gaze,A_=unit(cross(H.up,G)),B_=cross(G,A_);
  o.up=B;o.top=top;o.both=both;return{p,n:nn,c,uv,idx,mat:{kind:'eye',centre:e.c,gaze,iris:o.look.iris,pupil:o.look.pupil,shine:1,rough:.2,id:2,eye:{look:o.look,c:add(e.c,H.front,(1-K)*e.r),r:K*e.r,gaze:G,up:B_,nose:-o.out,iris:Math.asin(Math.min(.95,Math.sin(iris)/K)),top,both}}}})}
/* Longer lashes stand on the outer edge of the lid above the short roots, with a sparser row on the lower lid. They leave it forwards and a little down and then turn up, so that one who stands before the
   face sees them foreshortened: short dark strokes, longest towards the ear, where they sweep outwards. Damp draws neighbours together in points, two or three in one, never all of them and never at even steps: even ones look like a comb.
   With the years they thin out. On a lid without a fold they come out straighter and point down. */
function lashes(ctx,q,E){
 const H=ctx.fig.head,list=[],roots=[],upper=ctx.rnd('lash'),K=6,key=unit(SI.lightOf(ctx.spec).key)
 const age=smooth(36,70,ctx.age)
 for(const o of E){const l=o.of('lash',{})||{},base=lashCol(ctx,q,o),thick=clamp(+(l.thick??1),0,2.5)*mix(1,.55,q.late),long=clamp(+(l.len??1),0,2.5)*mix(1,.80,q.late),grey=smooth(66,90,ctx.age)*.35,curl=mix(.62,1,clamp(+o.of('crease',.85)))
  o.edge.forEach((edge,low)=>{const width=low&&l.lower_thick!=null?clamp(+l.lower_thick,0,2.5)*mix(1,.55,q.late):thick
   // Only the darker part of a fair lash shows against the skin.
   // Keep the follicles and their direction, including on the other
   // eye. A supplied colour or mascara takes precedence on each row.
   const bunch=clamp((low?l.lower_clump:l.clump)||0)
   // The pale tips of a bare fringe are almost transparent. The
   // lowest short hairs grow more nearly forwards than the long fans.
   const bare=l.col?0:(1-smooth(1.34,1.9,width))*(1-smooth(.06,.32,bunch))
   const fair=bare*smooth(.07,.22,q.browCol[1])
   const young=1-smooth(10,18,ctx.age)
   const soft=Math.max(fair,bare*young*.86)
   const length=(low&&l.lower_len!=null?clamp(+l.lower_len,0,2.5)*mix(1,.80,q.late):long)*(1-.29*soft)
   if(!width||!length)return
   // The two lower rows vary independently. Adding mascara to
   // either one leaves the other side and both upper rows alone.
   const r=low?ctx.rnd('lowerLash'+o.k):upper
   const flare=low?0:clamp(l.flare_mm||0,0,10)*.01,lift=low?0:clamp(l.curl||0)
   // The lower fringe grows in small, irregular fans. Colour and
   // mascara distinguish a dark bundle from the softer bare hairs.
   const coated=low?clamp(.65*smooth(1.05,1.95,thick)+.5*bunch):0
   // Mascara changes the width of existing shafts more than their count.
   const n=Math.round(low?66*width:104*(1-.27*age)*Math.min(1.25,width**.68)),at=t=>{let i=1;while(i<edge.length-1&&edge[i].t<t)i++;const a=edge[i-1],b=edge[i],k=clamp((t-a.t)/((b.t-a.t)||1));return{p:SI.lerp(a.p,b.p,k),d:unit(SI.lerp(a.d,b.d,k))}},t0=low?.20:.10,t1=low?.885:.942;
   const one=(t,L,lean,rise)=>{const f=at(t),sink=low?0:Math.min(0,dot(f.d,H.up)-.24)/* they are fixed to the lid: when it comes down they turn with it, and lie on the cheek of a sleeper */,dir=unit(add(add(add(mul(f.d,.45),H.front,.75),o.rx,lean),H.up,low?(-.49-.37*r())*(1-.30*soft):-.225+sink)),bend=low?-.16+.22*r():rise*(1-.40*soft)*Math.max(.10,1+1.5*sink)*mix(.48,1,smooth(.10,.76,t)),row=r()-.5,
     // The follicles occupy several staggered rows. Most of the
     // spread runs back across the rim, not up onto the plate.
     p=add(add(f.p,H.front,(low?.0022:-.002)+row*(low?.002:.009)),H.up,low?.0004+row*.002:.0005+row*.003),pts=[];for(let k=0;k<K;k++){const z=k/(K-1);pts.push(add(add(add(p,dir,L*(z-.20*z*z)),H.up,L*(bend+.48*lift*smooth(.12,.75,t))*z*z*(1+.31*(1-z))),o.rx,(L*lean*.22+flare*smooth(.42,.95,t)*mix(1,.65,smooth(.68,.95,t)))*z*z))}return{pts,d:f.d}}
   let left=0,tip=null,hold=0
   for(let i=0;i<n;i++){
    let t=mix(t0,t1,(i+r()*.95)/n)
    if(left--<=0){
     // The lower fringe alternates single hairs with sparse pairs.
     // The point where the tips meet can fall at either edge.
     const size=low?1.1+2.7*r()**1.6:1.65+(1.75+.75*bunch)*r()
     left=clamp(Math.round(size)-1,0,n-i-1)
     hold=mix((low?.22:.67)+.28*r(),.96,Math.sqrt(bunch))
     const centre=low?-.19+1.38*r():.22+.56*r()
     const c=clamp(t+(left+.5)*centre*(t1-t0)/n,t0,t1)
     tip={t:c,L:low?.47+.77*r():.62+.63*r(),lean:normal(r)*(low?.20:.168),rise:(low?.55+.36*r():.26+.34*r())*curl}}
    // Small groups share a direction at the root. Mascara binds
    // the tips more tightly, leaving gaps between the little fans.
    t=mix(t,tip.t,(low?.28+.41*r():.12+.31*r())-.15*bunch)
    // The outer fans sweep over one another as the lid descends.
    // Thicker lashes make a dark fringe over the last few mm.
    const outer=low?0:smooth(.57,.84,t)*smooth(.98,.89,t)
    const coat=outer*(.32+.68*smooth(1,1.8,width))
    // A flat inner fringe turns gradually into longer, rising
    // fans over the outer third. Older lids retain fewer long tips.
    const sweep=smooth(.15,.80,t)
    const grow=low?.39+.69*smooth(.20,.52,t)*smooth(.97,.8,t):mix(.39,1,sweep)*mix(1,.56,smooth(.78,1,t))*(1-.23*age)
    const L=(low?.040*length**.68:(.142-.037*smooth(.90,1.55,length))*length**.71)*mix(.84,1,smooth(3,14,ctx.age))*grow*tip.L*(low?.62+.48*r():.59+.39*r())
    const fan=u=>(u-.40)*(low?.95:.62)+(low?.29:.13+.16*coat)*smooth(.62,.92,u)+(low?.20:0)
    const stray=r()<.06*(1-.85*bunch)?normal(r)*.32:0
    const h=one(t,L,fan(tip.t)+tip.lean+normal(r)*(low?.15:.085)+stray,tip.rise+normal(r)*.05-.053*coat)
    const g=one(tip.t,L,fan(tip.t)+tip.lean,tip.rise);
    // Neighbouring shafts bend towards a common tip. A few
    // stray hairs cross the gaps between the little fans.
    const bow=normal(r)*(low?.0013:.0026)
    for(let k=1;k<K;k++){
     const u=k/(K-1),arc=4*u*(1-u)
     const draw=stray?0:hold*(.24+(.70+.06*bunch)*u+.29*arc)
     h.pts[k]=add(SI.lerp(h.pts[k],g.pts[k],draw),o.rx,arc*bow)
    }
    const old=r()<grey,nl=dot(h.d,key),tl=dot(unit(sub(h.pts[3],h.pts[0])),key)
    // A bare lash is a tenth of a millimetre thick, and mascara
    // more than doubles that: seen against the wall it is dark.
    const radius=(low?mix(.00046,.00068,coated):.00068*(1+.15*coat))*mix(.84,1.60,smooth(.85,2.2,width))
    // In a turned head the first few fans overlap in projection.
    // Fine, short shafts leave the tear duct open.
    const inner=low?1:mix(.26,1,smooth(.10,.31,t))
    const w=radius*inner*(1-soft*.40)*(1+.18*bunch)*(low?.47+.91*r():.50+.88*r())
    const light=evenly(nl,tl)*(.74+.52*r())
    list.push({pts:h.pts,w,col:[...base.map(v=>mix(v,.36,old?.33:0)*light),.012]})
   }
   if(low)return
   // A second, short row leaves the lid almost horizontally. Its
   // crossing shafts break the view of the shelf above the iris.
   const root=ctx.rnd('lash roots'+o.k)
   const count=Math.round(146*Math.min(1.22,width**.68))
   for(let i=0;i<count;i++){
    const t=mix(.105,.95,(i+root())/count),f=at(t)
    const outer=smooth(.28,.82,t),weight=smooth(.145,.345,t)*smooth(.96,.88,t)
    const p=add(add(f.p,H.front,.001+.005*root()),H.up,.0045+(root()-.5)*.010)
    const sink=Math.min(0,dot(f.d,H.up)-.26)
    const lean=(root()-.5)*1.12+outer*.31
    const dir=unit(add(add(add(mul(f.d,.32),H.front,.88),o.rx,lean),H.up,-.39+sink))
    const L=(.019+.022*root())*(.73+.27*outer)*Math.min(1,length)
    const pts=[]
    for(let k=0;k<K;k++){
     const u=k/(K-1)
     pts.push(add(add(p,dir,L*u),H.up,L*(.08+.07*lift)*u*u))
    }
    const w=(.00068+.00023*outer)*(.72+.56*root())*weight*(1-.38*soft)
    const light=.64+.46*root()
    if(w>0)roots.push({pts,w,col:[...base.map(v=>v*light),.008]})
   }
  })
 }
 return list.concat(roots)}
/* In a narrow fold the red of the skin is all that is left of the light, and a line drawn in rust is not what one sees: the skin there is a little browner than beside it. */
const BOUNCE=[-.02,.0,.02]
const quiet=(s,q,E,c,base=[.6,.4,.3])=>{const dark=smooth(.22,.05,base[1]);for(const o of E){
  /* the line of red over the edge belongs to an open lid; on a closed one it would stay behind at both corners */const down=clamp(+o.of('shut',0));if(down>.02)for(let k=0;k<s.redLid[o.k].length;k+=2){const i=s.redLid[o.k][k]*3,g=.72*s.redLid[o.k][k+1];for(let a=0;a<3;a++)c[i+a]*=mix(1,1/mix(1,[.62,.46,.42][a],g),down)}
  const on=(smooth(.02,.70,q.crease[o.k])+.4*q.late)*(1-.85*clamp(+o.of('shut',0))),high=foldHigh(q.creaseHigh[o.k]),L=formOf(s,o);if(on>.05)for(let j=0;j<L.length;j+=5){const x=L[j+1],y=L[j+2],u=L[j+3];if(y<u)continue;const g=on*(q.hand??1)/* on a measured lid that made the fold green */*gauss((y-foldY(x,high)-.001)/.0068)*smooth(.173,.252,x)*smooth(.461,.312,x);if(g<.02)continue;const i=L[j]*3;c[i]*=1-mix(.20,.28,dark)*g;c[i+1]*=1-mix(.06,.16,dark)*g;c[i+2]*=1-mix(.05,.13,dark)*g}
  /* The fold over the lid looks down, at a cheek in full light that lights it from below. No lamp of ours knows of that, and left to themselves lid and fold look as if they were painted brown. */if(down<.5)for(let j=0;j<L.length;j+=5){const x=L[j+1],h=L[j+2]-L[j+3],g=smooth(.0,.008,h)*smooth(.085,.05,h)*smooth(.150,.20,x)*smooth(.545,.46,x)*(1-.5*clamp(q.late))*mix(1,.5,dark);if(h<0||g<.02)continue;const i=L[j]*3;c[i]*=1+BOUNCE[0]*g;c[i+1]*=1+BOUNCE[1]*g;c[i+2]*=1+BOUNCE[2]*g}
  /* the skin of the lower lid is the thinnest there is: a little darker than the cheek under it, though it catches more light */for(let j=0;j<L.length;j+=5){const x=L[j+1],h=L[j+4]-L[j+2];if(h<-.004||h>.10)continue;const g=mix(.62,1,smooth(.1,.6,q.late))*smooth(.095,.025,h)*smooth(.150,.21,x)*smooth(.53,.44,x);if(g<.02)continue;const i=L[j]*3;c[i]*=1-.108*g;c[i+1]*=1-.079*g;c[i+2]*=1-.074*g}}}
/* A hair takes light from the side where the skin behind it lies in shade: how much darker it has to be for the two to stay together. nl, tl: how squarely the skin meets the lamp, how much the hair points at it. */
const evenly=(nl,tl)=>clamp((Math.max(0,(nl+.18)/1.39)+.22)/(.8*mix(Math.max(nl*.6+.4,0),Math.sqrt(Math.max(0,1-tl*tl)),.62)+.22),.35,1.1)
SI.eyes={foldY,foldOf:o=>{const mm=o.of('fold_mm',null);return mm==null?+o.of('creaseHigh',0):(clamp(+mm,1.5,9)/FOLD0-1.27)/.46},wrap,dye,rowsOf,net,even,evenly,quiet,IRIS,settle,dome,looks,aim,again,open,mould,clear,rims,balls,lashes,spot,shell}
}
