/* SINGLE LOCKS, SCALP LOCKS AND CRESTS: hair worn as a sign, on top of any hairdo.
   extra_hair_lock   one lock or several, laid into whatever hairdo there is (it waits in ctx.inHair until the hair is made).
     kind     lock | plait | twist | wound | ringlet | curl (the flat curl before the ear) | strings (shell or bone tubes on strings) | raised (the forelock drawn up and back: pompadour) | knot
     place    temples | ears (before them) | behind_ears | forelock | brow | crown | crown_side | nape | back; side both | left | right; n on each side
     length_cm, thick_cm, end_cm, wave 0..1, falls front | back | side
     strands  for a see-through lock. bow_mm, curl_mm (radius), turns, phase_deg
     wrap     none | brass | silver | thread | cloth | fur | bone | beads, from..to 0..1 of its length;  end loose | tie | beads | shell | tassel | knob | curl
     more     [{...}]  further locks with the same settings, each with what differs
   h_crest           shaved head with a ridge of straight hair: width_cm, height_cm, ridge_from (brow 0 .. crown 1), ridge_to (.. nape 2), sides_mm, lock_cm, lock_place, lock_wrap, tint (red paint in the parting)
   SI.plaitDress     what h_two_plaits puts over its wrapping: cuff_cm of beads, thongs_cm of hide (Cheyenne, Lakota).
   SI.locks = {wound, bonded, over, lock} */
{
const {add,sub,mul,dot,cross,unit,len,lerp,clamp,mix,smooth,normal,linear}=SI,$=SI.small
const PI=Math.PI,TAU=PI*2,cm=(v,d)=>(v??d)*.1,K0=()=>SI.dressed.kit
/* ------------------------------------------------------------ what a lock is wound with ------------------------------------------------------------ */
/* Wire in close turns, thread, or a string of long tubes, round a line of radius R(t). */
const frames=(P,up)=>P.map((p,i)=>{const T=unit(sub(P[Math.min(P.length-1,i+1)],P[Math.max(0,i-1)]));let A=sub(up,mul(T,dot(up,T)));A=len(A)<.05?unit(cross(T,[.3,.9,.2])):unit(A);return[T,A,cross(T,A)]}),part=(P,a,b)=>{const Q=SI.resample(P,121),i=Math.round(a*120),j=Math.max(i+2,Math.round(b*120));return Q.slice(i,j+1)},long=P=>{let L=0;for(let i=1;i<P.length;i++)L+=len(sub(P[i],P[i-1]));return L}
function wound(ctx,P,R,kind,{from=0,to=1,col,col2,pitch,cloth,up=ctx.fig.chest.front}={}){const Q=part(P,from,to),L=long(Q);if(L<.05)return null;const wire=/brass|silver|gold|copper/.test(kind),pt=pitch||(wire?.024:.030),turns=Math.min(120,L/pt),M=Math.round(turns*6),PP=SI.resample(Q,M+1),F=frames(PP,up),rows=[],cc=[],mat=wire?ctx.fabric('metal',{col:col||({brass:'#b58a3c',silver:'#b9b4a8',gold:'#c79f45',copper:'#a8653f'})[kind],id:33}):ctx.fabric(cloth||'wool',{col:col||'#7d2620',id:33});for(let i=0;i<=M;i++){const t=from+(to-from)*i/M,row=[];for(let j=0;j<12;j++){const a=j/12*TAU,u=((i/6+j/12)%1+1)%1,b=Math.sin(u*PI),v=R(t)*1.02+pt*.45*b;row.push(add(add(PP[i],F[i][1],Math.cos(a)*v),F[i][2],Math.sin(a)*v));const s=mix(.40,1.05,b);cc.push(s,s,s)}rows.push(row)}const m=SI.grid(rows,{closed:true,mat});if(m.p.length===cc.length)m.c=new Float32Array(cc);return m}
/* Tubes of bone, dentalium shell or metal strung on a line, with a round bead between two. */
function bonded(ctx,P,{r=.022,tube=.24,col='#e2d8c2',bead='#1f3f7a',round=.026,name='horn',gap=0}={}){const J=SI.jewels,L=long(P),st=tube+round*1.8+gap,n=Math.max(1,Math.floor(L/st)),Q=SI.resample(P,n*2+1),T=[],B=[],rr=ctx.rnd('bonded'),up=ctx.fig.chest.front;for(let i=0;i<n;i++){const a=Q[i*2],b=Q[i*2+2],d=unit(sub(b,a)),l=len(sub(b,a)),v=.9+.2*rr();T.push(J.axes(add(a,d,(l-round*1.8)*.5),d,up,r,l-round*1.6,r,linear(col).map(c=>c*v)));if(bead!=='none')B.push(J.axes(add(a,d,l-round*.8),d,up,round,round*.8,round,linear(bead)))}return[J.stamp(J.FORM.tube,T,J.painted(name,33)),B.length&&J.stamp(J.FORM.ball,B,J.painted('glass',34))].filter(Boolean)}
/* ------------------------------------------------------------ a line over whatever hair there is ------------------------------------------------------------ */
function over(S,P,r,hold=2){if(!S?.has)return P;let Q=P.map((p,i)=>i<hold?p:S.clear(p,r*.45));for(let n=0;n<4;n++){const o=Q;Q=o.map((p,i)=>i<1||i===o.length-1?p:mul(add(add(o[i-1],o[i+1]),p,2),.25))}return Q}
const ROOT={temples:(s,u)=>[[s*(.67+.05*u),7.58-.16*u,.93-.13*u],[s*.55,-.55,.5]],ears:(s,u)=>[[s*(.81+.005*u),7.36-.10*u,.66-.05*u],[s*.35,-1,.18]],behind_ears:(s,u)=>[[s*(.80-.06*Math.abs(u)),7.08-.12*u,-.02-.16*u],[s*.4,-1,.10]],forelock:(s,u)=>[[u*.16+.0*s,7.98,1.20],[u*.1,.10,1]],brow:(s,u)=>[[u*.42,7.96-.06*u*u,1.22-.10*u*u],[u*.2,-.05,1]],crown:(s,u)=>[[u*.14,8.42,-.18],[u*.2,.6,-.8]],crown_side:(s,u)=>[[s*(.40+.1*u),8.28,-.05],[s*.9,.35,-.1]],nape:(s,u)=>[[u*.30,6.86,-.70+.1*u*u],[u*.2,-.8,-.6]],back:(s,u)=>[[u*.40,7.6,-.95+.2*u*u],[u*.3,-.5,-.8]]}
/* One lock. S: the outside of the hair (SI.jewels.hairFace). Returns nothing, puts into w and out */
function lock(ctx,w,S,o,s,u,k,out){if(o.cloth?.col&&!o.wrapCol||o.trim?.col&&!o.beadCol||o.metal?.col&&!o.wrapCol)o={...o,wrapCol:o.wrapCol||(/brass|silver|gold|copper/.test(o.wrap||'')?o.metal?.col:o.cloth?.col),wrapCol2:o.wrapCol2||o.cloth?.col2,beadCol:o.beadCol||o.trim?.col};const D=K0(),HD=w.HD,z=HD.S,f=ctx.fig,C=f.chest,r=w.r,place=o.place||'temples',mid=/^(forelock|brow|crown|nape|back)$/.test(place),kind=o.kind||'lock',L=cm(o.length_cm,20),R=cm(o.thick_cm,kind==='strings'?.5:1.2)*.5*z,R1=cm(o.end_cm??(o.thick_cm??1.2)*(kind==='strings'?1:.55),1)*.5*z,wv=o.wave??w.wave,falls=o.falls||(/^(crown|nape|back)$/.test(place)?'back':'front'),[p0,d0]=ROOT[place](s,u),id=11+k%5
 let q=f.near(p0)
 if(o.back_mm||o.up_mm||o.x_mm){
  const local=HD.local(q.at)
  local[0]+=clamp(+o.x_mm||0,-80,80)/100
  local[1]+=clamp(+o.up_mm||0,-50,50)/100
  local[2]-=clamp(+o.back_mm||0,-50,60)/100
  const d=unit(local)
  q={at:HD.world(...d,HD.skin(...d)),n:HD.dir(...d)}
 }
 if(ctx.covers.length&&ctx.covered(add(q.at,q.n,.01))>-.01&&!/^(ears|temples|behind_ears|nape)$/.test(place))return
 let from=add(q.at,q.n,R*.5);if(ctx.covers.length)for(let i=0;i<14&&ctx.covered(from)>-.015;i++)from=add(add(from,[0,-1,0],.05*z),q.n,.012*z);if(S?.has&&!o.under)from=S.clear(from,R*.4,q.n);const dir=unit(HD.dir(...d0))
 let P;const taper=t=>mix(R,R1,Math.pow(t,1.1))
 if(kind==='raised'){/* the hair above the brow, stiffened with grease or clay, combed up and laid back */const hi=cm(o.high_cm,3.6),wd=cm(o.wide_cm,9)*.5*z,a=(y,zz,x=0)=>HD.world(...unit([x,y,zz]),HD.skin(...unit([x,y,zz])));const b=w.at(0,0,0);const F=HD.F,U=HD.U,base=f.near([0,7.97,1.21]).at,top=f.near([0,8.44,.30]).at,line=[add(base,F,.015*z),add(add(base,U,hi*.45*z),F,(.10+.10*hi)*z),add(add(base,U,(hi*.98+.10)*z),F,-.02*z),add(add(top,U,hi*.62*z),F,.18*z),add(add(top,U,.10*z),F,-.30*z)],pt=SI.resample(line,30),nv=40,nu=22;const surf=(u1,v1)=>{const x=(v1*2-1),e=Math.pow(1-Math.pow(Math.abs(x),2.6),.5),i=u1*29,j=Math.min(28,i|0),c=lerp(pt[j],pt[j+1],i-j),fl=f.near([x*.52,7.95-.10*x*x,1.20-.22*x*x]).at,k1=smooth(0,.25,u1);const c2=add(add(c,HD.R,x*wd*mix(1.0,.72,u1)),U,-(1-e)*hi*.55*z*Math.sin(Math.min(1,u1*1.2)*PI)-.06*x*x*z);const l=HD.local(c2),rr=len(l),dd=l.map(v=>v/rr),sk=HD.over(...dd)+.03*z,e2=e*(1-smooth(.72,1,u1)*.85);return lerp(add(fl,HD.F,.012),HD.world(...dd,Math.max(sk,mix(sk,rr,e2))),k1)};D.sheet(w,surf,{nu,nv,n:5200,tone:-.6,lines:1.4,tooth:.03,tip:.6,fly:.16,deep:.03,width:.0021,rough:.012,id:11,drift:.03,gloss:.45,to:rr=>1-.22*rr()*rr(),mid:i=>w.at(0,.9,.2)});return}
 if(kind==='knot'){
  const flat=clamp(o.flat||0),a=clamp(o.angle_deg||0,-90,90)*PI/180
  const upright=add(mul(HD.U,Math.cos(a)),HD.F,Math.sin(a))
  D.knot(w,add(q.at,q.n,R*mix(.6,.32,flat)),q.n,R*1.5,{turns:2.1,n:1500,id,wide:clamp(o.aspect??1,.5,2),upright,rise:.5*(1-flat),thick:mix(.42,.30,flat)})
  if(o.pin_mm>0){
   const tilt=clamp(o.pin_angle_deg||0,-90,90)*PI/180,half=clamp(o.pin_mm,0,65)*.005
   const up=unit(cross(q.n,Math.abs(dot(q.n,HD.F))>.88?HD.R:HD.F))
   const axis=add(mul(cross(up,q.n),Math.cos(tilt)),up,(dot(up,HD.U)<0?-1:1)*Math.sin(tilt))
   const at=add(q.at,q.n,R*mix(1.70,.73,flat)),a=add(at,axis,-half),b=add(at,axis,half)
   // One arm lies along the roll. The return goes into the hair.
   const mat=ctx.fabric('metal',{col:o.metal?.col||'#c5c6c7',id:33})
   out.meshes.push(SI.tube([a,b,add(add(b,axis,.007),q.n,-.009),add(b,q.n,-.018),add(a,q.n,-.035)],.0055,{sides:8,mat}))
  }
  if(o.wrap&&o.wrap!=='none')D.cord(w,add(q.at,q.n,R*.2),q.n,R*.9,{turns:3,col:o.wrapCol||'#8a2a22',cloth:'wool'});return}
 if(kind==='curl'){/* before the ear, lying on the cheek: down, then turned forwards and up in a hook */const g=(y,zz,x=.82)=>{const e=f.near([s*x,y,zz]);return add(e.at,e.n,R*.55)},sk=o.hook??1,Z=.70;const LL=L/z;const y0=7.36,hr=Math.min(.13,LL*.20)*sk;P=[g(y0,Z-.05),g(y0-LL*.25,Z-.035),g(y0-LL*.5,Z+.0,.80),g(y0-LL*.74,Z+.03,.79),g(y0-LL*.90,Z+.06+hr*.6,.77),g(y0-LL*.95,Z+.07+hr*1.6,.74),g(y0-LL*.88,Z+.07+hr*2.3,.72),g(y0-LL*.78,Z+.07+hr*2.1,.73),g(y0-LL*.76,Z+.07+hr*1.4,.74)];P=SI.resample(P,30);D.tube(w,P,t=>taper(t)*Math.pow(clamp(t*10+.2),.5),{side:w.dir(0,0,1),flat:[1,.55],n:1100,nu:56,nv:10,tip:.75,tone:.3,width:.0016,rough:.0022,deep:.008,fly:.03,id,to:rr=>1-.08*rr()});return}
 if(falls==='back'){P=D.hang(w,from,{len:L,gap:.02+R/z*.8,front:-1,dir:dir,keep:.6,drift:mul(C.right,s*(o.spread??.05)+u*.10)})}
 else if(falls==='side')P=D.hang(w,from,{len:L,gap:.03+R/z,front:.15,side:s,dir,keep:.5});
 else if(/^behind_ears$/.test(place)&&L>2.0){const base=D.chestLine(w,s,{length:Math.max(.5,L-.05),gap:.03+R/z*1.05,x:(o.at_cm?o.at_cm*.1:.66+.16*(u+1)*.5*(o.n>1?1:0)),from:[.42,-.60,-.50]});P=base}
 else P=D.hang(w,from,{len:L,gap:.025+R/z*.9,front:/forelock|brow/.test(place)?.8:.9,side:s*.1,dir,keep:.5,drift:mul(C.right,s*(o.spread??.02)+(mid?u*.06:u*.03))});
 const lies=/^(temples|ears)$/.test(place)&&L<1.1&&falls==='front'&&kind!=='strings';/* a short lock before the ear lies on temple and cheek: hanging free beside a face that grows narrow it stood in the air */if(lies)P=Array.from({length:12},(_,i)=>{const t=i/11,e=f.near([s*(.80-.05*t*t+.02*(u||0)),7.42-L/z*t,.70+.10*t*t]);return add(e.at,e.n,taper(t)*.7)});else if(place==='temples'&&kind==='lock'&&falls==='front'){/* a long one keeps to the cheek as far as the jaw and hangs free only from there: straight down from the temple it stood in the air beside a face turned aside */const dn=.86,A=Array.from({length:9},(_,i)=>{const t=i/8,e=f.near([s*(.81-.05*t*t+.02*(u||0)),7.46-dn*t,.66+.06*t]);return add(e.at,e.n,taper(t*dn/(L/z))*.75)}),e=A[8],T=D.hang(w,add(e,[0,-1,0],.02*z),{len:Math.max(.2,L-dn*z),gap:.02+R/z*.9,front:.9,side:s*.1,dir:[0,-1,0],keep:.4});P=[...A,...T]}
 if(!o.under&&!lies&&!(place==='temples'&&kind==='lock'&&falls==='front')){P=over(S,P,R);if(S?.has&&!ctx.covers.length&&!/ears/.test(place)){const n0=q.n;P=[add(P[0],add(mul(n0,-1),HD.dir(-s*.3,1,-.35),.9),.10*z),lerp(P[0],P[1],.1),...P.slice(1)]}}if(ctx.covers.length){const c=P.findIndex(p=>ctx.covered(p)<.02);P=c<0?[]:P.slice(c)}if(P.length<4)return
 const mt=[],a=clamp(o.from??(o.wrap&&o.wrap!=='none'?.06:0)),b=clamp(o.to??(o.wrap&&o.wrap!=='none'?.94:1)),wrap=o.wrap||'none',Rw=wrap==='none'?taper:t=>taper(t)*.92
 if(kind==='strings'){const cols=o.cols||[],m=Math.max(1,Math.round(o.strings??1));for(let i=0;i<m;i++){const x=(i-(m-1)/2)*R*2.4,Q=P.map(p=>add(p,C.right,x));mt.push(...bonded(ctx,Q,{r:R*.8,round:R*.95,tube:cm(o.tube_cm,1.8),col:o.wrapCol||'#e4dcc8',bead:o.beadCol||'#1f3f7a'}))}}
 else if(kind==='plait')D.plaited(w,P,t=>2*Rw(t),{out:()=>falls==='back'?mul(C.front,-1):C.front,n:Math.round(mix(500,2600,smooth(.03,.2,R))),pitch:o.pitch??1.5,id,lines:.8})
 else if(kind==='twist'){for(const g of[0,PI]){const F=frames(P,C.front),N=P.length-1,tw=long(P)/(R*5.2);D.tube(w,SI.resample(P,Math.min(110,Math.round(tw*9)+12)).map((p,i,A)=>{const t=i/(A.length-1),x=Math.min(N,Math.round(t*N)),an=g+t*tw*TAU;return add(add(p,F[x][1],Math.cos(an)*Rw(t)*.52),F[x][2],Math.sin(an)*Rw(t)*.52)}),t=>Rw(t)*.62,{n:Math.round(420+3000*R),nv:8,nu:Math.min(110,Math.round(tw*9)+12),id:id+(g?1:0),tone:g?.3:-.2,cover:Math.min(1,2/tw),tip:.4})}}
 else if(kind==='ringlet'){const tw=Math.max(2,long(P)/(R*2.4)),M=Math.min(150,Math.round(tw*12)),Q=SI.resample(P,M+1),F=frames(Q,C.front),lead=[];for(let i=0;i<=M;i++){const t=i/M,an=s*t*tw*TAU,v=taper(t)*.62*smooth(-.04,.10,t);lead.push(add(add(Q[i],F[i][1],Math.cos(an)*v),F[i][2],Math.sin(an)*v))}D.tube(w,lead,t=>taper(t)*.42*smooth(1.03,.9,t),{side:mul(C.front,1),carry:true,flat:[1.35,.8],n:Math.round(900+5200*R),nu:M,nv:9,cover:Math.min(1,2.4/tw),id,tip:.3,lines:.9})}
 else if(kind==='lock'&&o.strands>0){
  // Keep the lock transparent. Split each wide stroke into fine
  // fibres. Sparse locks need more than two or three paths across
  // their width. The fibres part and then cross again.
  const bow=clamp(o.bow_mm||0,-10,28)*.01,curl=clamp(o.curl_mm||0,0,35)*.01
  const turns=clamp(o.turns??1,-5,5),phase=clamp(o.phase_deg||0,-360,360)*PI/180
  // The outside of a thick head of hair can stand well clear of
  // the scalp. A loose lock grows from inside that surface.
  const direction=[o.dx,o.dy,o.dz].map(x=>clamp(+x||0,-1,1)),straight=len(direction)>.001
  const radial=unit(HD.local(q.at)),anchor=HD.world(...radial,HD.skin(...radial)-.065-R*.36)
  const M=curl?Math.round(30+16*Math.abs(turns)):24
  if(straight){
   const d=HD.dir(...unit(direction))
   P=Array.from({length:16},(_,i)=>add(q.at,d,L*i/15))
  }
  const tilt=clamp(o.curl_tilt_deg||0,-180,180)*PI/180
  const drift=clamp(+o.drift_mm||0,-80,80)*.01,fan=clamp(+o.fan_mm||0,0,60)*.005
  const path=SI.resample(P,M),side=HD.R,front=add(mul(HD.F,Math.cos(tilt)),HD.U,Math.sin(tilt))
  // A broad section combed across the forehead follows the turn of
  // the head. Single wisps can still stand out in their own direction.
  const swept=straight&&place==='forelock'&&!ctx.covers.length?smooth(65,285,o.strands):0
  const fringe=straight&&place==='brow'?smooth(65,300,o.strands)*smooth(.03,.12,R):0
  const loop=place==='behind_ears'&&straight?smooth(.03,.09,curl)*smooth(1.05,.61,L)*smooth(.06,.018,R):0
  const pts=path.map((p,i)=>{
   const t=i/(M-1),angle=phase+TAU*turns*t
   let v=add(add(p,q.n,Math.sin(t*PI)*bow),side,drift*t*t)
   if(curl){
    const r=curl*smooth(0,.19,t)
    v=add(add(v,side,s*r*Math.cos(angle)),front,r*Math.sin(angle))
   }
   if(loop){
    // A curl behind the lobe turns back in towards the nape.
    const tuck=loop*smooth(.55,1,t)
    v=add(v,side,s*curl*(.62*loop*Math.sin(t*PI)-.54*tuck))
    v=add(v,HD.U,.56*curl*loop*smooth(.28,.65,t))
   }
   if(swept){
    const a=HD.local(v),dir=unit(a)
    const excess=Math.max(0,len(a)-HD.skin(...dir)-.122*z)
    const bend=(excess-.065*(1-Math.exp(-excess/.065)))*swept*smooth(.28,.62,Math.abs(a[0]))*smooth(0,.27,t)
    v=add(v,HD.dir(...dir),-bend)
    v=add(v,HD.F,-.34*bend)
   }
   const gap=ctx.solid.at(...v)
   if(gap<0)v=add(v,ctx.solid.out(...v),-gap)
   return ctx.covers.length?v:lerp(anchor,v,smooth(0,straight?.06:.16,t*L))
  })
  const count=clamp(o.strands,3,2000)
  const hair=SI.women.ropes(ctx,w.h,[{pts,r:t=>fan?mix(Rw(t),fan,smooth(.25,.78,t)):Rw(t)*(straight&&o.end_cm==null?smooth(1,.08,t):smooth(1.13,.62,t)),hairs:count+Math.min(count*2.6,28)*smooth(150,72,count),strand:true,ragged:straight?.22+.14*swept-.16*loop:.34,taper:.96,frizz:.06+.21*wv,twist:o.twist??.25}],{name:'stray'+k,width:.00041,K:Math.round(clamp(14+L*11+(curl?14*Math.abs(turns):0),20,84))})
  const {P:shafts,K:steps}=hair,random=ctx.rnd('lock bend '+k)
  const lift=Math.min(.088,L*.065,R*.90+.016)*(straight?.88:1)*(1-.68*loop)
  Object.assign(hair.mat.hair,{thin:.86,fan:[.003,.009,.014,.12],wander:.012,swell:.00068})
  for(let j=0;j<shafts.length;j+=4*steps){
   const start=random()*TAU,rate=TAU*(.56+.83*random()),bow=lift*(.21+1.23*random()**2)
   for(let i=1;i<steps;i++){
    const t=i/(steps-1),a=j+i*4,arc=bow*smooth(0,.27,t)
    const x=arc*.47*Math.sin(start+t*rate),z=arc*(.98*Math.cos(start+t*rate)+.55*Math.sin(t*5.2+start*.5))
    for(let d=0;d<3;d++)shafts[a+d]+=side[d]*x+front[d]*z
   }
  }
  if(fringe){
   // Fingers divide a broad fringe into smaller locks. Keep
   // adjacent hairs together through the first bend and let
   // them drift apart where the fine ends fall over the brow.
   const rnd=ctx.rnd('lock groups '+k)
   const phase=TAU*rnd(),sign=rnd()<.5?1:-1
   const wave=clamp(ctx.spec.hair?.wave??wv)
   const reach=Math.min(.115,.82*R,L*.17)*fringe
   for(let j=0;j<shafts.length;j+=4*steps){
    const u=dot(sub(shafts.subarray(j,j+3),pts[0]),side)/R
    const a=phase+u*(8+3*Math.sin(u*2+phase)),bend=reach*(.32+.68*wv)
    const drift=reach*(.77*Math.sin(a)+.33*Math.sin(2.4*a)+sign*.56)
    const period=TAU*(.56+.9*wave+.15*Math.cos(a))
    const length=.92+.13*Math.sin(a+1)+.14*(rnd()-.5)
    for(let i=1;i<steps;i++){
     const t=i/(steps-1),j1=j+i*4
     const w=smooth(.03,.56,t),swing=Math.sin(a+period*t)*bend
     const dx=w*(drift*t+swing-.68*reach*direction[0]),dz=w*bend*Math.cos(a*.5+period*t)
     for(let k=0;k<3;k++)shafts[j1+k]+=side[k]*dx+HD.F[k]*dz
     shafts[j1+3]*=1-.96*smooth(length-.26,length,t)
    }
   }
  }
  if(curl&&wv>0){
   // Share the first bend. Let the individual hairs turn through
   // slightly different radii and angles as they leave the lock.
   const {P:Q,K}=hair,rnd=ctx.rnd('lock curls '+k),variety=clamp(wv)
   for(let j=0;j<Q.length;j+=4*K){
    const phi=rnd()*TAU,drift=(rnd()-.5)*variety*(rnd()<.06?2.7:1)
    for(let i=1;i<K;i++){
     const a=j+4*i,t=i/(K-1),u=t*TAU*(Math.abs(turns)+.7)+phi
     const w=drift*smooth(0,.40,t),r=curl*w*(.5+.47*Math.sin(u*.87))
     const angle=phase+TAU*turns*t+w*Math.cos(u)
     const x=s*r*Math.cos(angle),z=r*Math.sin(angle)
     for(let d=0;d<3;d++)Q[a+d]+=side[d]*x+front[d]*z
    }
   }
  }
  // The cut opens out into smaller groups. Let some hairs end early
  // and others cross the centre of the lock before they taper away.
  const ends=ctx.rnd('lock ends '+k),width=Math.min(.052,R*.78+.005)*(1-.67*loop)
  for(let j=0;j<shafts.length;j+=4*steps){
   const angle=ends()*TAU,arc=width*ends()**1.5,tip=.37+.37*ends()
   // Only a few of the stray temple hairs reach the lobe.
   if(place==='temples'&&!straight){
    const stop=.45+.55*Math.sin(angle)**2
    for(let i=0;i<steps;i++){
     const a=j+4*i,t=i/(steps-1)
     shafts[a+3]*=.46*(1-smooth(stop*.54,stop,t))
     // Fall in front of the ear before the first turn.
     const push=smooth(.03,.29,t)*smooth(.91,.42,t)*Math.min(.11*z,.8*R)
     for(let d=0;d<3;d++)shafts[a+d]+=HD.F[d]*push
    }
   }
   for(let i=1;i<steps;i++){
    const t=i/(steps-1),a=j+i*4
    const u=arc*Math.sin(6*t+angle)*smooth(.09,.89,t)
    for(let d=0;d<3;d++)shafts[a+d]+=u*(side[d]*Math.cos(angle)+front[d]*Math.sin(angle))
    shafts[a+3]*=1-.78*smooth(tip,1,t)
   }
   // Ease the corners left by the skin clearance and coarse guides.
   for(let pass=0;pass<2;pass++)for(let d=0;d<3;d++){
    let last=shafts[j+d]
    for(let i=1;i<steps-1;i++){
     const a=j+i*4+d,v=shafts[a]
     shafts[a]=.25*(last+2*v+shafts[a+4])
     last=v
    }
   }
  }
  if(o.col){
   const keep={col:o.col,lin:null,roots:null,tips:null,streaks:null}
   SI.ink.done(hair,{...w.h,...keep},{shine:.14,keep})
  }
  hair.mat={...hair.mat,own:true,id:11};out.strands.push(hair)
 }
 else D.tube(w,P,t=>Rw(t)*(1+.05*Math.sin(t*9+k)),{side:C.right,flat:[1.12,.82],n:Math.round((1500+7000*R)*Math.max(.7,L/2)),nu:Math.min(90,Math.round(L*22)+16),nv:14,twist:o.twist??.5,wave:[(.004+.035*wv)*z,.42],width:.0019,rough:Math.min(.006,R*.05),deep:.010,tip:.75,fly:.05,id,to:rr=>1-.14*rr(),lines:.8})
 const wr=wrap==='none'?null:/brass|silver|gold|copper|thread/.test(wrap)?wound(ctx,P,taper,wrap,{from:a,to:b,col:o.wrapCol,pitch:wrap==='thread'?.02:undefined}):wrap==='bone'?bonded(ctx,part(P,a,b),{r:R*1.1,round:R*.9,tube:cm(o.tube_cm,3),col:o.wrapCol||'#ddd2ba',bead:o.beadCol||'#8a2a22'}):SI.coily.windRound(ctx,{wrapCol:o.wrapCol,wrapCol2:o.wrapCol2,wrapCloth:o.wrapCloth},P,t=>2*taper(t)*1.02,wrap,{from:a,to:b})
 if(wr)Array.isArray(wr)?mt.push(...wr):wr.meshes?(mt.push(...wr.meshes),out.strands.push(...wr.strands)):mt.push(wr)
 const e=P[P.length-1],T=unit(sub(e,P[P.length-4])),J=SI.jewels,end=o.end||(kind==='plait'?'tie':'loose'),c=o.endCol
 if(end==='tie'||end==='tassel'){D.cord(w,add(e,T,-.04*z),T,R1*1.05,{turns:3,thick:.010,col:c||'#7d2620',cloth:'wool'});D.tube(w,[add(e,T,-.03*z),add(e,T,.10*z),add(add(e,T,.12*z),[0,-1,0],.10*z)],t=>R1*(1+.5*t),{n:260,nu:12,nv:8,tip:.8,id,to:rr=>1-.3*rr()});if(end==='tassel')out.tassels.push([e,T,R1*3])}
 if(end==='beads'||end==='shell'||end==='knob'){const B=[],m=end==='beads'?Math.round(o.beads??3):1,rb=end==='knob'?R1*2.2:Math.max(.022*z,R1*1.15);for(let i=0;i<m;i++)B.push(J.axes(add(e,T,(i*1.7+.4)*rb),T,C.front,rb,rb*(end==='shell'?.25:.85),rb,linear(c||(end==='knob'?'#b9b2a4':'#e8e2d2'))));if(end==='shell')mt.push(J.stamp(J.FORM.disc,[J.axes(add(e,T,cm(o.shell_cm,2.6)*.5),C.front,C.front,cm(o.shell_cm,2.6)*.5,.02,cm(o.shell_cm,2.6)*.5,linear(c||'#e6dcc6'))],J.painted('pearl',34)));else mt.push(J.stamp(J.FORM.ball,B,end==='knob'?ctx.fabric('metal',{col:c||'#b9b2a4',id:34}):J.painted('glass',34)))}
 out.meshes.push(...mt.filter(Boolean))}
SI.wear.extra_hair_lock=(ctx,o)=>{const run=S=>{const w=K0().beardOf(ctx,{col:ctx.spec.hair?.col,grey:(ctx.spec.hair?.grey||0)*.8},.40);w.wave=clamp(((ctx.spec.hair?.coil||0)-.08)*1.7);w.id=11;const out={meshes:[],strands:[],tassels:[]};let k=0;for(const one of[o,...(o.more||[]).map(m=>({...o,more:null,...m}))]){const n=Math.max(1,Math.round(one.n??1)),mid=/^(forelock|brow|crown|nape|back)$/.test(one.place||'temples'),sides=mid?[1]:one.side==='left'?[1]:one.side==='right'?[-1]:[1,-1];for(const s of sides)for(let i=0;i<n;i++)lock(ctx,w,S,one,s,n>1?i/(n-1)*2-1:0,k++,out)}
  const own=w.done();for(const g of own.strands)g.mat={...g.mat,own:true,id:11/* hair of the head: marked as a beard, a lock over the forehead was taken for a brow and left out of every drawing on paper */};return{meshes:[...out.meshes,...own.meshes],strands:[...out.strands,...own.strands.filter(g=>g.P?.length)]}};const now=SI.jewels.later(ctx,run);return{meshes:now?.meshes||[],strands:now?.strands||[],solid:false}}
SI.wear.extra_hair_lock.layer=89
/* ------------------------------------------------------------ over the wrapping of a plait ------------------------------------------------------------ */
/* A cuff of beadwork where the fur begins, and strings of hide that hang over it. */
SI.plaitDress=(ctx,h,P,wAt)=>{const out=[],S=SI.women.headOf(ctx).S,J=SI.jewels,r=ctx.rnd('cuff'+P[0][0].toFixed(2)),C=ctx.fig.chest,cu=cm(h.cuff_cm,0)*S,th=cm(h.thongs_cm,0)*S,L=long(P);if(cu>.05){const a=(h.cuff_at??.20),b=Math.min(.98,a+cu/L),Q=part(P,a,b),d=.030*S,fur=h.wrap==='fur'?.075*S:0,n=Math.round(cu/d),PP=SI.resample(Q,n),F=frames(PP,C.front),cols=(h.cuffCols||colsOf(h.trim,['#e8e4d8','#2c5aa0','#a8281f'])).map(linear),it=[];for(let i=0;i<n;i++){const R=wAt(a+(b-a)*i/n)*.5*1.08+.012+fur,m=Math.max(10,Math.round(TAU*R/(d*1.02)));for(let j=0;j<m;j++){const g=j/m*TAU,o=add(mul(F[i][1],Math.cos(g)),F[i][2],Math.sin(g));if(o[2]<-.45)continue;const v=(i+.5)/n,/* a light ground with three narrow dark bars round it (Three Fingers and Hubble Big Horse, 1898) */c=Math.abs(v*3%1-.5)<.15?cols[v>.34&&v<.66&&cols.length>2&&h.cuff==='two'?2:1]:cols[0],q=.9+.2*r();it.push(J.axes(add(PP[i],o,R),F[i][0],o,d*.52,d*.50,d*.46,c.map(x=>x*q)))}}out.push(J.stamp(J.FORM.seed,it,J.painted('glass',34)))}
 if(th>.05){const n=Math.round(h.thongs??10),t0=(h.cuff_at??.16)+cu/L*.9,Q=SI.resample(P,61),i0=Math.round(clamp(t0)*60),R=wAt(t0)*.5*1.10+.02+(h.wrap==='fur'?.085*S:0),mat=ctx.fabric('leather',{col:h.thongCol||'#c9b48c',id:34});for(let k=0;k<n;k++){const g=(k/(n-1)-.5)*2.5,l=th*(.8+.35*r()),a=add(add(Q[i0],C.right,Math.sin(g)*R),C.front,Math.cos(g)*R),pts=[a];let p=a;for(let j=1;j<=12;j++){p=add(p,[0,-1,0],l/12);const ref=Q[Math.min(60,i0+Math.round(j*l/12/L*60))],R2=R+.02;let q=[ref[0]+C.right[0]*Math.sin(g)*R2+C.front[0]*Math.cos(g)*R2+(p[0]-a[0]),p[1],ref[2]+C.right[2]*Math.sin(g)*R2+C.front[2]*Math.cos(g)*R2+(r()-.5)*.008];const s=ctx.solid.at(...q);if(s<.012)q=add(q,ctx.solid.out(...q),.012-s);pts.push(q)}out.push(SI.tube(pts,.011*S,{sides:5,mat}))}}
 return out.filter(Boolean)}
/* ------------------------------------------------------------ the crest ------------------------------------------------------------ */
SI.hairstyles.h_crest=(ctx,h)=>{const D=K0(),half=cm(h.width_cm,4.5)*.5,hi=cm(h.height_cm,4),from=h.ridge_from??.1,to=h.ridge_to??1.75,s0=cm(h.sides_mm,0)*.1/* mm */,n=ctx.noise
 /* how far along the ridge a place lies: 0 the brow, 1 the crown, 2 the nape */
 const way=$('spot.locks here',{},(x,y,z)=>{const a=Math.atan2(y-7.35,z-.15);return a>PI*.5?1+(a-PI*.5)/(PI*.62):a<-PI*.5?1+(a+TAU-PI*.5)/(PI*.62):1-(PI*.5-a)/(PI*.30)}),bare=$('spot.locks here 2',{way,half,n,from,to},(x,y,z)=>{const u=way(x,y,z);return Math.min(half*mix(1,.72,smooth(1.1,2,u))+.02*(n(y*7,z*7)-.5)-Math.abs(x),(u-from)*.5,(to-u)*.6)})
 const w=D.start(ctx,h,{nape:.02,shine:.45,bare}),{HD,S}=w;D.shaved(ctx,w,bare,s0>.002?.05:.10);const strew=SI.wornBeards.strew,hair={...h,col:h.col},line=SI.mane.hairline(SI.mane.settled(ctx,{nape:6.7,...h}),n)
 if(s0>.002){const g=SI.stubble(ctx,{name:'crestsides',region:$('region.locks sides',{line,bare},r=>line(...r)*smooth(.02,-.03,bare(...r))),len:$('high.locks sides',{s0},()=>s0),flow:$('flow.locks sides',{},([x,y])=>[x*.1,-.8,-.1]),stand:.5,count:6000,tint:h});if(g)w.strands.push(g)}
 const g=strew(ctx,{name:'crest',scalp:true,hair,id:11,region:([x,y,z])=>line(x,y,z)*smooth(-.012,.03,bare(x,y,z)),hairs:Math.round((h.dense??1)*8200*clamp(half/.22,.5,1.6)),max:14000,len:([x,y,z],r)=>{const u=way(x,y,z);return hi*mix(.72,1,smooth(from,from+.5,u))*mix(.55,1,smooth(to,to-.55,u))*(.88+.14*r()+.10*(n(y*5,z*5)-.5))*(1-.35*Math.pow(Math.abs(x)/half,2.5))},dir:([x,y,z],nn)=>{const u=way(x,y,z);return[nn[0]*.55-x*.35,nn[1],nn[2]-.12*smooth(1.2,.4,u)]},to:([x,y,z],nn)=>[0,.6,-1],plumb:0,bend:.05,wave:.004,long:.5,locks:9,kids:4,fan:[.012,.014,.016,.2],width:.0027,taper:.5,thin:1,shine:.30,K:8,skinless:true});if(g)w.strands.push(g);{const C=SI.coily,reg=C.region(ctx,$('spot.locks here 3',{bare,line},(x,y,z)=>Math.min(bare(x,y,z),line(x,y,z)*.2-.02)*1.2),6.6,.03),m=C.mass(ctx,{...h,coil:.4},{name:'crestground',reg,id:11,max:300,len:q=>hi*S*.62*mix(1,.4,Math.pow(Math.abs(q.rest[0])/half,2)),coil:.4,cover:.05,ramp:.12,deep:.02});for(const x of m.meshes)x.mat={kind:'hair',col:w.core.map(v=>v*.8),shine:.03,rough:.9,id:11};w.meshes.push(...m.meshes)}
 if(h.lock_cm>0){const u0=h.lock_place==='nape'?[0,7.4,-.98]:[0,8.40,-.30],q=ctx.fig.near(u0),L=cm(h.lock_cm,30),side=h.lock_side==='right'?-1:1,R=cm(h.lock_thick_cm,1.4)*.5*S;if(!w.hides(q.at)){/* it falls beside the head to the shoulder, in front of it where it is long */const fr=h.lock_front!==false,P=[add(q.at,q.n,-.02*S),add(add(q.at,q.n,(hi*.35+.06)*S),HD.R,side*.05*S),...[[.42,.86,-.30],[.74,.62,-.26],[.92,.30,-.22],[.98,-.05,-.20],[.90,-.40,-.24]].map(([x,y,z])=>{const d=unit([x*side,y,z]);return HD.world(...d,HD.skin(...d)+(.05+R/S)*S)})],last=P[P.length-1],used=1.75,rest=Math.max(.3,L-used),down=fr?D.chestLine(w,side,{length:Math.max(.5,L-.95),gap:.03+R/S,x:.60}):D.hang(w,last,{len:rest,gap:.03+R/S,front:-.6,side});let pts;if(fr){const y1=last[1];pts=[...P.slice(0,-1),...down.filter(p=>p[1]<P[P.length-2][1]-.12*S)]}else pts=[...P,...down.slice(1)];pts=SI.resample(pts,60);let l=0,cut=[pts[0]];for(let i=1;i<60&&l<L*S;i++){l+=len(sub(pts[i],pts[i-1]));cut.push(pts[i])}D.plaited(w,cut,t=>2*R*mix(1,.55,t),{out:()=>w.dir(side*.6,0,1),n:1500,pitch:1.5,id:12});const e=cut[cut.length-1],T=unit(sub(e,cut[cut.length-3]));D.cord(w,add(e,T,-.05*S),T,R*.6,{turns:4,thick:.012,col:h.trim?.col||'#8a2a22',cloth:'wool'});D.tube(w,[add(e,T,-.02*S),add(e,T,.10*S),add(add(e,T,.14*S),[0,-1,0],.14*S)],t=>R*(.55+.4*t),{n:380,nu:12,nv:8,tip:.8,id:12,to:r=>1-.3*r()});if(h.lock_wrap&&h.lock_wrap!=='none'){const g1=SI.coily.windRound(ctx,{wrapCol:h.trim?.col},cut,t=>2*R*mix(1,.55,t),h.lock_wrap,{from:.35,to:.9});w.meshes.push(...g1.meshes);w.strands.push(...g1.strands)}}}
 return D.finish(w)}
/* Colours in the way of the wardrobe: cloth {col, col2, col3, col4}, what is left out as usual. */
const colsOf=(c,d)=>c?.col?d.map((x,i)=>c['col'+(i?i+1:'')]||x):d
SI.locks={colsOf,wound,bonded,over,lock,frames,part,long}
}
