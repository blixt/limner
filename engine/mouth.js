/* What an open mouth shows: two rows of teeth, the gums and the tongue. Nothing is made while the lips are closed.

     body.shapes['x-mouth-open'] 0..1 opens the jaw; a lifted upper lip (x-lip-lift; with the wings of the nose: x-mouth-elevation) shows the upper row while the teeth stay closed, a lower lip drawn down (x-mouth-depression-retraction) the lower one
     teeth {show_mm -3..8 how far the upper front teeth reach below the lip at rest (left out: 3.4 in women and 1.9 in men, less with the years), tall_mm 7..13 and wide_mm 6.5..11 of the two in the middle, the others in step (usual 10.3 and 8.6), size .75..1.25, gap 0..1 between the upper front teeth, spaced 0..1 between all, crooked 0..1, worn 0..1 (white .. yellow and ground down), forward 0..1 (upper row), missing [numbers], gold [numbers]}
           and what is done to teeth, from eighteen on: black 0..1 (lacquered or stained: brown at a third, black and bright from two thirds), filed 'points'|'notch'|'double'|'corner'|'flat'|'furrows' (level grooves across the face of the tooth, one to four) with filed_deep 0..1 and filed_teeth [numbers], inlay 'jade'|'turquoise'|'pyrite'|'hematite'|'gold'|'#rrggbb' with inlaid [numbers]
     Numbers as dentists count them: 11..17 upper row from the middle to the sitter's right, 21..27 to the left, 31..37 lower row left, 41..47 lower row right.

   The upper row belongs to the skull, the lower one to the jaw: fig.mouth (figure.js) says how far the lip and the chin were moved by the expression. */
{
const {clamp,mix,smooth,add,mul,dot,linear}=SI,gauss=d=>Math.exp(-d*d)
const FILED={points:[11,12,13,21,22,23,31,32,41,42],notch:[11,12,21,22],double:[11,21],corner:[11,12,21,22],flat:[11,12,13,21,22,23],furrows:[11,12,21,22]},INLAY={jade:['#4f8f6a',1],turquoise:['#3f9f9a',.8],pyrite:['#8a7436',1.4],hematite:['#23242a',1.5],gold:['#c9a04a',1.6]}
const UP=[[.086,.104],[.066,.090],[.078,.102],[.070,.084],[.068,.080],[.100,.074],[.098,.070]],LOW=[[.054,.088],[.059,.090],[.068,.100],[.070,.086],[.070,.080],[.105,.074],[.100,.070]]
/* How far the lips stand apart, 0..1, in the measure of x-mouth-open: the jaw opens them, and with closed teeth so do the muscle that lifts the upper lip and the one that draws the lower lip down. */
SI.lipsApart=spec=>{const S=spec.body?.shapes||{},v=k=>Math.max(0,+S[k]||0);return clamp(Math.max(v('x-mouth-open'),.26*Math.max(v('x-mouth-elevation'),v('x-lip-lift')+(v('l-x-lip-lift')+v('r-x-lip-lift'))/2)+.22*v('x-mouth-depression-retraction')))}
SI.mouthOpen=spec=>Math.max(SI.lipsApart(spec),SI.pierced?.mouth?.(spec)||0)
const incisorShow=(ctx,T,child)=>(T.show_mm!=null?clamp(+T.show_mm||0,-3,8):child?2.6:clamp(mix(1.9,3.4,clamp(+(ctx.spec.female??ctx.female)))+.05*(38-ctx.age),0,4.4))/100
// The lower lip follows the incisal line while the teeth are almost
// together. Release it for speech, a dropped jaw or a deliberate
// display of the lower teeth. Work in head space, before projection.
SI.followIncisors=(ctx,s)=>{
 const {fig,spec}=ctx,H=fig.head,M=fig.mouth,P=fig.p,Q=spec.body?.shapes||{}
 const pull=Q['x-mouth-corner-puller']||0
 if(pull<=.15||fig.modelled||SI.pierced?.mouth?.(spec)>0)return
 const active=smooth(.15,.32,pull)*smooth(.075,.21,SI.lipsApart(spec))*smooth(.24,.12,Q['x-mouth-open']||0)*smooth(1,.8,Q['x-mouth-depression-retraction']||0)
 if(!active)return
 const {up:rim,lo,list}=s.lips,C=fig.coarse.p,j=M.at*3
 const cut=dot(C.subarray(j,j+3),H.up)+.016-M.lip[0]-incisorShow(ctx,spec.teeth||{},ctx.age<12)+.006
 const lip=lo.slice(8,13).reduce((a,i)=>a+dot(P.subarray(i*3,i*3+3),H.up),0)/5
 // An over-raised lip can cover the crowns and expose only gum.
 // Let the lower lip settle across the cutting edges in either direction.
 const shift=active*clamp(cut-lip+.003,-.018,.091)
 // At a high pull the upper lip can clear even the necks of the
 // teeth. Let it drape over the gum, especially beside the canines.
 const lifted=Math.min(0,shift)*.72+Math.max(0,shift-.025)*.69
 const high=rim.slice(8,13).reduce((a,i)=>a+dot(P.subarray(i*3,i*3+3),H.up),0)/5
 const tall=spec.teeth?.tall_mm!=null?clamp(+spec.teeth.tall_mm||10.3,7,13)*.01:.103*(spec.teeth?.size??1)
 const drape=active*clamp(high+lifted-cut-.83*tall,0,.052)
 // At each side take the upper lip to the corner in a single arc.
 // The teeth should still be seen over the outer lower lip.
 const corners=[0,20].map(k=>{
  const i=lo[k]*3,j=rim[k]*3
  const tip=(dot(P.subarray(i,i+3),H.up)+dot(P.subarray(j,j+3),H.up))*.5
  return active*clamp(cut+.097-tip,.017,.036)*smooth(.28,.62,pull)
 })
 const arc=rim.map((i,k)=>{
  const t=Math.abs(k-10)/10
  const side=rim[k<10?0:20]
  const end=dot(P.subarray(side*3,side*3+3),H.up)
  const target=mix(high+lifted-drape,end,t*t)
  const current=dot(P.subarray(i*3,i*3+3),H.up)+(lifted-drape)*smooth(.255,.18,.25*t)
  return active*smooth(.28,.65,t)*clamp(target-current,-.032,.023)
 })
 for(let k=0;k<list.length;k+=2){
  const upper=list[k+1]>=0
  const i=3*list[k],x=Math.abs(fig.rest[i]),y=fig.rest[i+1]
  // The cutting edges form a shallow cup. Let the cheeks carry
  // both ends up together, and taper the opening over the canines.
  const side=smooth(.03,.241,x)
  const corner=corners[fig.rest[i]>0?1:0]*side*smooth(.296,.21,x)
  const cup=active*(.003+.045*side-.013*gauss((x-.146)/.052))
  // Draw the upper lip almost straight across the incisors.
  // Both lips meet in the corners.
  const bow=active*(-.003*gauss(x/.105)+.003*gauss((x-.137)/.058))
  const q=clamp(10+40*fig.rest[i],0,19.999),j=Math.floor(q)
  const turn=.65*mix(arc[j],arc[j+1],q-j)-.011*active*gauss((x-.169)/.056)
  const w=smooth(.255,.18,x)
  const up=upper?((lifted-drape)*w+turn+.76*corner+bow)*smooth(6.75,6.65,y)
                 :((shift+cup)*w+.48*turn+corner)*smooth(6.48,6.57,y)
  for(let c=0;c<3;c++)P[i+c]+=H.up[c]*up
 }
}
SI.mouthInside=(ctx,s)=>{const open=SI.mouthOpen(ctx.spec);if(open<.02||SI.lightOf(ctx.spec).hide)return[];const{fig}=ctx,hand=fig.modelled??1/* 0: a measured head, whose lips meet where that point is */,M=fig.mouth,H=fig.head,T=ctx.spec.teeth||{},r=ctx.rnd('teeth'),child=ctx.age<12,size=(T.size??1)*mix(.80,1,smooth(4,13,ctx.age)),worn=T.worn??clamp(.10+.55*smooth(20,75,ctx.age))
 const lip=ctx.pierced?.lipAt||(C=>add([C[M.at*3],C[M.at*3+1],C[M.at*3+2]],add(mul(H.up,mix(.016,-.019,hand)),mul(H.front,-.004))))(fig.coarse.p)/* not the drawn edge of the lip, which a smile draws into a bow */,l=SI.unit(SI.sub(fig.eyes[0].c,fig.eyes[1].c)),k=clamp(SI.len(SI.sub(fig.eyes[0].c,fig.eyes[1].c))/.616,.8,1.2),at=(o,x,y,z)=>add(add(add(o,H.right,x),H.up,y),H.front,z)
 /* Where the edges of the front teeth stand: under the lip as it hangs at rest, a lip's thickness behind it; a smile lifts the lip and leaves the teeth where they are. How much of them shows at rest: 3.4 mm in women and 1.9 mm in men, half a millimetre less with every ten years (R. G. Vig and G. C. Brundo, "The kinetics of anterior tooth display", Journal of Prosthetic Dentistry 39, 1978, 502 to 504). */
 const show=incisorShow(ctx,T,child),TALL=T.tall_mm!=null?clamp(+T.tall_mm||10.3,7,13)/10.3:0,WIDE=T.wide_mm!=null?clamp(+T.wide_mm||8.6,6.5,11)/8.6:0
 // Pulling the lower lip down can move the skin of the chin
 // several millimetres with the teeth still in contact. Only the
 // jaw hinge separates the two rows in a smile.
 const shapes=ctx.spec.body?.shapes||{},smile=smooth(.15,.31,shapes['x-mouth-corner-puller']||0)
 const hinge=clamp(shapes['x-mouth-open']||0)
 const skull=at(lip,0,-M.lip[0]-show,-M.lip[1]-.090+.045*(T.forward||0)),jaw=at(skull,0,
  mix(.95*M.chin[0]+.030,.037-.175*hinge,smile)+Math.max(0,show-.046),
  mix(.5*M.chin[1]-.036,-.032-.095*hinge,smile))
 // Enamel faces the studio lights. Its rim transmits more light
 // than its centre, and the back teeth turn away from the lamps.
 const enamel=linear('#e6dfce')
 const ivory=linear('#e2d9c4').map((v,i)=>mix(v,enamel[i],smile)*mix(1,[.89,.81,.62][i],worn)),out=[],gone=new Set(T.missing||[]),gold=new Set(T.gold||[])
 // What people do to their teeth. Filed: how the cutting edge runs, x from -1 to 1 across the tooth: the share of its height that is gone there.
 const grown=ctx.spec.age>=18&&ctx.age>=18,black=grown?clamp(+T.black||0):0,deep=.18+.42*clamp(T.filed_deep??.5),filed=grown&&T.filed?new Set(T.filed_teeth?.length?T.filed_teeth:FILED[T.filed]||FILED.points):null,even=grown&&(T.filed==='points'||black>.6)?.75:0/* a filed row was made even, and lacquer closes the joints */,cutOf={points:x=>.98*deep*Math.abs(x)**1.05,notch:x=>deep*1.15*Math.max(0,1-Math.abs(x)/.52),double:x=>deep*.9*Math.max(0,1-Math.abs(Math.abs(x)-.42)/.24),corner:(x,s)=>deep*smooth(-.10,.12,x*s),flat:()=>.10+deep*.45}[T.filed],set=grown&&T.inlay?new Set(T.inlaid?.length?T.inlaid:[11,21,12,22,13,23]):null,inlay=set&&(INLAY[T.inlay]||(/^#[0-9a-f]{6}$/i.test(T.inlay)?[T.inlay,.9]:null))
 const dyed=c=>{if(!black)return c;const a=linear('#4b3728'),b=linear('#130e0d');return c.map((v,i)=>mix(mix(v,a[i],smooth(0,.38,black)),b[i],smooth(.30,.80,black)))}
 /* The row stands behind this sitter's own lips and cheeks: where a narrow face leaves less room than the arch asks for, it goes back, so that no tooth comes through. */
 const lanesOf=(Y,strict)=>Y.flatMap(y=>[1,-1].map(s=>Array.from({length:16},(_,i)=>{const x=i*.04,q=fig.near([s*x,y,1.56-1.15*x*x]);return strict&&Math.abs(fig.rest[q.i*3]-s*x)+Math.abs(fig.rest[q.i*3+1]-y)>.03?null/* that place lies inside the mouth */:q.at}).filter(Boolean))),lanes=hand<.5?null:lanesOf([6.30,6.36,6.42,6.48,6.54,6.58,6.64,6.69,6.74,6.80])
 const room=(o,y0,y1,upper)=>{const B=new Float64Array(28).fill(9);for(const L of lanes||lanesOf(upper?[6.69,6.73,6.77,6.81]:[6.40,6.45,6.50],true)){let p=null;for(const at of L){const v=SI.sub(at,o),q=[Math.abs(dot(v,H.right)),dot(v,H.up),dot(v,H.front)];if(p&&q[0]>p[0])for(let j=Math.ceil(p[0]/.02);j<28&&j*.02<=q[0];j++){const t=(j*.02-p[0])/(q[0]-p[0]),y=mix(p[1],q[1],t);if(y>=y0&&y<=y1)B[j]=Math.min(B[j],mix(p[2],q[2],t))}p=q}}for(let j=26;j>=0;j--)if(B[j]>8)B[j]=B[j+1];return x=>{const q=Math.min(26.99,x/.02),j=q|0;return mix(B[j],B[j+1],q-j)}}
 const row=(o,list,upper)=>{const necks=[],W=mix(.318,.276,hand)*k,D=mix(.411,.37,hand)*k/* a wider curve keeps the lateral incisors facing the light */,dir=upper?1:-1,bend=(()=>{/* half an ellipse, 53 mm broad at the molars, unrolled: how far along it each angle lies. (The teeth were once set out by how far they stand from the middle, and where the row turns back there was a hole before every one.) */const A=W*(upper?.99:.90),T=[0];for(let i=1;i<=60;i++){const a=(i-.5)/60*Math.PI*.55;T.push(T[i-1]+Math.hypot(A*Math.cos(a),D*Math.sin(a))*Math.PI*.55/60)}return{A,T}})(),arch=u=>{/* u: length along the row from the middle; the angle is the way the tooth faces */const{A,T}=bend;let i=1;while(i<60&&T[i]<u)i++;const t=(i-1+clamp((u-T[i-1])/(T[i]-T[i-1]),0,2))/60*Math.PI*.55;return[Math.sin(t)*A,-D*(1-Math.cos(t)),Math.atan2(D*Math.sin(t),A*Math.cos(t))]},wall=upper?room(o,lanes?-.005:-.02,lanes?.10:.20,true):room(o,lanes?-.10:-.22,.005,false),push=c=>{let v=0;for(const d of[-.045,-.02,0,.02,.045]){const[x,z,a]=arch(Math.abs(c)+d*k);v=Math.max(v,z+.041*k*Math.cos(a)-wall(Math.abs(x+.041*k*Math.sin(a)))+.012)}return v*smooth(.02,.12,Math.abs(c))*mix(.23,1,Math.max(hand,1-smile,smooth(.225,.335,Math.abs(c))))}
  for(const side of[1,-1]){let u=(upper?.5*.075*(T.gap||0):0);list.forEach(([w0,h0],n)=>{const id=(upper?(side>0?20:10):(side>0?30:40))+n+1,w=mix(w0,n<3?(upper?.077:.060):w0,even)*(WIDE||size)*k,h=mix(h0,n<3?(upper?.098:.088):h0,even)*((upper?TALL:Math.min(TALL,1.04)/* the chin has no more room */)||size*mix(1,.72,worn*(n<3?1:.6)))*k,step=w-.029*k*(arch(u+w)[2]-arch(u)[2])/* they touch in front, where one sees them: behind that the row is shorter by what it turns */,c=u+step/2;u+=step+.0015+.030*(T.spaced||0);const j=()=>(r()-.5)*2*(.05*(1-even)+(T.crooked||0)),tilt=j()*.16,twist=j()*.38,out1=j()*.026,down=j()*.018-dir*(even?0:(upper?[0,.007,.006,.010,.015,.020,.025]:[0,.007,.001,.008,.011,.013,.015])[n]*k)/* the row is a bow: the second tooth ends a little above the first, and behind the eye tooth all of them climb */;necks.push({c:side*c,w:w+.0025,h:h-dir*down,gone:gone.has(id)});if(gone.has(id))return
   const[x,z0_,a]=arch(c),z=z0_-push(c),turn=side*a*1.0+twist,ct=Math.cos(turn),st=Math.sin(turn),cut=filed?.has(id)?cutOf:null,w_=r()*2-1/* no tooth is quite as warm as the next, but they are of one colour */,rows=[],V=9,U=cut?30:16,point=n===2&&T.filed!=='flat'?.22*(1-even):0;for(let i=0;i<=V;i++){const v=i/V,narrow=mix(1,mix(.91,.97,even),smooth(.30,1,v))*(1-.035*(1-smooth(0,.30,v)))/* they touch a third of the way up */*mix(i===0?.89:i===1?.985:1,1,cut?0:even),thick=(i===0?.30:i===1?.7:1)*mix(.55,1.05,v);rows.push(Array.from({length:U},(_,q)=>{const b=q/U*2*Math.PI,cb=Math.cos(b),sb=Math.sin(b),X=Math.sign(cb)*Math.pow(Math.abs(cb),cut?.62:.63)*w*.5*narrow,Z=Math.sign(sb)*Math.pow(Math.abs(sb),cut?.8:.69)*.034*k*thick+(sb>0?.010*Math.sin(Math.PI*Math.min(1,v+.15)):0),Y=dir*((cut?(q=>q+v*(1-q))(Math.min(.86,Math.max(0,cut(X/(w*.5*narrow),side)))):v)*h+(i===0?.006:0)+(cut&&T.filed==='points'?0:point)*Math.abs(X)*(1-v))-dir*0;return at(o,side*x+X*ct+Z*st+tilt*v*h*side,Y-down,z+Z*ct-X*st+out1)}))}
   // Triangles must face outwards whichever way the row runs.
   const m=SI.grid(upper?rows:rows.reverse(),{closed:true,mat:{kind:gold.has(id)?'metal':'skin',col:gold.has(id)?linear('#c9a04a'):dyed((l=>ivory.map((v,q)=>v*l*[1,1-.012*w_,1-.05*w_][q]))(mix(1,.93,r())*mix(1,.72,smooth(1.5,5,n)))),shine:gold.has(id)?1:mix(1.1,1.5,black),rough:mix(.24,.14,black),id:1}});if(!black&&!gold.has(id))m.tooth={rows:V+1,upper,yellow:n===2?.35:.12+.05*n};out.push(m)
   if(T.filed==='furrows'&&filed?.has(id)&&upper)for(let q=0,m=1+Math.round(3*clamp(T.filed_deep??.5));q<m;q++){/* a groove as fine as the edge of the file, level, right across the face of a sound tooth, and a little darker than it */const v0=.66-q*.15,Q=[];for(let i=0;i<=8;i++){const b=(1-(.08+.84*i/8))*Math.PI;Q.push([0,.018,.040,.058].map((d,e)=>{const v=v0-.058+d,nr=mix(1,.80,Math.pow(v,1.2)),X=Math.sign(Math.cos(b))*Math.pow(Math.abs(Math.cos(b)),.62)*w*.5*nr,Z=Math.pow(Math.sin(b),.8)*.034*k*mix(.55,1.05,v)+.010*Math.sin(Math.PI*Math.min(1,v+.15))+(e%3?.0018:.0006);return at(o,side*x+X*ct+Z*st+tilt*v*h*side,v*h-down,z+Z*ct-X*st+out1)}))}out.push(SI.grid(Q,{mat:{kind:'skin',col:dyed(linear('#97795a')),shine:.35,rough:.5,id:1}}))}
   if(inlay&&set.has(id)){/* a small round stone let into the face of the tooth */const R=Math.min(w,h)*.235,v=.52,col=linear(inlay[0]),Q=[];for(const[q,e]of[[0,.010],[.55,.009],[.9,.005],[1,-.004]])Q.push(Array.from({length:14},(_,j)=>{const b=j/14*2*Math.PI,X=Math.cos(b)*R*q,Z=.034*k*mix(.55,1.05,v)+.010+e;return at(o,side*x+X*ct+Z*st+tilt*v*h*side,dir*v*h+Math.sin(b)*R*q-down,z+Z*ct-X*st+out1)}));out.push(SI.grid(Q,{closed:true,mat:{kind:'skin',col,shine:inlay[1],rough:.16,id:1}}))}})}
  /* Gums: they close round the neck of every tooth in an arch of its own and reach down between two of them; over a gap they have grown flat. */
  const sock=necks.sort((p,q)=>p.c-q.c),line=c=>{let i=0;while(i<sock.length-1&&c>sock[i].c+sock[i].w/2+.002)i++;const n=sock[i],t=(c-n.c)/(n.w/2),m=sock[i+Math.sign(t)]||n,j=.78*Math.min(n.h,m.h);return mix(n.gone?j*1.05:.99*n.h,j,Math.min(1,Math.abs(t))**2.9)},/* between two teeth the gum lies back, in the joint and not over it */back=c=>{let i=0;while(i<sock.length-1&&c>sock[i].c+sock[i].w/2+.002)i++;return sock[i].gone?0:Math.min(1,Math.abs(c-sock[i].c)/(sock[i].w/2))**4},end=Math.min(.52*k,sock.at(-1).c),N=168
  const G=[];for(let i=0;i<=7;i++){const v=i/7;G.push(Array.from({length:N+1},(_,q)=>{const c=mix(-end,end,q/N),[x,z0_,a]=arch(Math.abs(c)),z=z0_-push(c),Z=(v===0?.024:upper?mix(.041,.047,Math.sin(Math.min(1,v*2)*1.57))-.030*smooth(.15,1,v):.037-.125*smooth(.03,.70,v)/* the hollow over the chin lies close in front of it */)*k-.016*k*back(c)*(1-smooth(.25,.7,v));return at(o,Math.sign(c)*(x+Z*Math.sin(a)),dir*(line(c)+(v<.2?v*.06:.012+(v-.2)*(upper?.19:.12))*k),z+Z*Math.cos(a))}))}out.push(SI.grid(upper?G:G.reverse(),{mat:{kind:'skin',col:linear('#b0665f'),shine:.7,rough:.34,id:1}}))}
 row(skull,UP,true);row(jaw,LOW,false)
 {const t=[];for(let i=0;i<=12;i++){const v=i/12;t.push(Array.from({length:18},(_,q)=>{const b=q/18*2*Math.PI,R=Math.sin(Math.max(.02,Math.min(1,v*1.02))*Math.PI*.5+(v>.98?.0:0))*(v<.02?.05:1);return at(jaw,Math.cos(b)*.185*k*R,-.030+Math.sin(b)*(.075-.022*gauss(Math.cos(b)/.22)*(Math.sin(b)>0?1:0))*R+.05*v/* it lies in the floor of the mouth, a little higher than the lower teeth, with a furrow along the middle */,-.075-v*.50)}))}out.push(SI.grid(t,{closed:true,mat:{kind:'skin',col:linear('#a9524e'),shine:.9,rough:.38,id:1}}))}
 // The lip overhang casts more shade on a barely exposed row.
 const overhang=smile*(1-smooth(.09,.18,SI.lipsApart(ctx.spec)))
 // Lips and cheeks throw their shade over what lies further back.
 for(const m of out){
  const n=m.p.length/3,c=new Float32Array(n*3).fill(1)
  for(let i=0;i<n;i++){
   const p=SI.sub([m.p[i*3],m.p[i*3+1],m.p[i*3+2]],skull)
   const d=dot(p,H.front),x=Math.abs(dot(p,H.right))
   // The cheek screens the lateral teeth even when they face the
   // lamp. Grade the shade across the row, including between teeth.
   const e=mix(.35,1,smooth(-.37,-.052,d))*(1-.74*smile*smooth(.065,.236,x))*(1-.26*overhang)
   for(let q=0;q<3;q++)c[i*3+q]=e*(q?mix(.90,1,e):1)
  }
  /* A tooth is not one white: glassy and a little blue at its edge, yellow towards the gum, an eye tooth most of all, and dark where it turns to its neighbour. */if(m.tooth){const{rows,upper,yellow}=m.tooth,W=n/rows;for(let i=0;i<n;i++){const j=Math.floor(i/W),v=(upper?j:rows-1-j)/(rows-1),a=Math.abs(Math.cos((i%W)/W*2*Math.PI)),y=smooth(.25,1,v)*.48+yellow,t=smooth(.30,0,v)*(.21-.09*smile),s=(upper?1:1-.23*smile)*(1-(.42-.32*smile)*a**5);c[i*3]*=s*(1-t)*(1.047+.108*y)/* the studio treats a tooth as skin, and red light wanders furthest in it: from so small a thing it would be gone, and leave it green */;c[i*3+1]*=s*(1-.065*y-.93*t)*.995*mix(.94,1,s);c[i*3+2]*=s*(1.085-.19*y-.61*t)*mix(.90,1,s)}}m.c=c}
 return out}
/* What shows between the lips of an open mouth, for media that draw the mouth themselves. SI.mouthGap(B) -> null, or {x0, x1, y0, y1: px; top, low: its edges column by column; at(x, y): -1 outside, 0 the dark, 1 a tooth, 2 gold, 3 gum, 4 a blackened tooth, 5 a stone in a tooth}.
   SI.mouthLay(B, pic, {k, col}): painted flat over a picture whose own mouth was closed, a texture or an array as in SI.marks.lay. */
SI.mouthGap=B=>{if(B.gapSeen!==undefined)return B.gapSeen;B.gapSeen=null;const c=B.ctx,f=c.face?.at?.(0,6.61);if(c.hidden||!f||!(SI.mouthOpen(c.spec)>.05))return null;const{w,h,unit:u}=B,{black,inlay}=c.spec.age>=18&&c.spec.teeth||{},K=B.KIND,cy=B.project(f.at)[1],/* between the corners of the lips: the middle of an open mouth lies far back, and on a turned head beside its place */cx=c.fig?.near?[.23,-.23].reduce((t,x)=>t+B.project(c.fig.near([x,6.607,1.42]).at)[0]/2,0):B.project(f.at)[0],X0=Math.max(0,Math.round(cx-.34*u)),X1=Math.min(w-1,Math.round(cx+.34*u)),Y0=Math.max(0,Math.round(cy-.16*u)),Y1=Math.min(h-1,Math.round(cy+.30*u)),{mask,kind,rest,alb,light}=B,inside=o=>mask[o]>.5&&(kind[o]===K.skin||kind[o]===K.metal)&&rest[o*3+1]<1/* no place on the standard head */,cols=[]
 for(let i=X0;i<=X1;i++){let a=-1,b=-1;for(let j=Y0;j<=Y1;j++)if(inside(j*w+i)){if(a<0)a=j;b=j+1}else if(a>=0&&j-b>2)break;cols.push(b-a>1?[a,b]:null)}
 let x0=cols.findIndex(Boolean),x1=cols.length-1;while(x1>x0&&!cols[x1])x1--;if(x0<0||x1-x0<8)return null;const run=cols.slice(x0,x1+1);run.forEach((q,i)=>{if(!q)run[i]=run[i-1]});const calm=e=>run.map((_,i)=>{let s=0,n=0;for(let j=Math.max(0,i-4);j<=Math.min(run.length-1,i+4);j++){s+=run[j][e];n++}return s/n}),top=calm(0),low=calm(1);x0+=X0;x1+=X0
 return B.gapSeen={x0,x1,y0:Math.floor(Math.min(...top)),y1:Math.ceil(Math.max(...low)),top,low,at:(x,y)=>{const i=(x|0)-x0;if(i<0||i>x1-x0||y+1<top[i]||y>low[i])return-1;const o=(y|0)*w+(x|0);if(!inside(o))return-1;if(kind[o]===K.metal)return 2;const r=alb[o*3],g=alb[o*3+1],b=alb[o*3+2];if(black&&r<.09&&r<2.6*g)return 4;if(inlay&&(g>r*1.25||b>r*.95||r<.05&&g>r*.7))return 5;return r>2.2*g?(light[o]>.22?3:0):light[o]*g>.075?1:0}}}
/* What was done to teeth is why the lips are parted: a painter who has gone over the mouth with a broad brush sets the row in once more with a small one. So is a laugh; the mouth of everybody else stays as he made it. */
SI.mouthTeeth=(B,pic)=>{const T=B.ctx.spec.age>=18&&B.ctx.spec.teeth;return T&&(T.black>.3||T.filed||T.inlay)?SI.mouthLay(B,pic,{round:true,k:.92}):SI.lipsApart(B.ctx.spec)>.22?SI.mouthLay(B,pic,{round:true,k:.70}):pic}
/* the inside of the mouth, and of the lips: it has no place on the head, or it is far redder than any skin is; a dark skin is not wet because it is dark */
const wetAt=(B,o)=>B.kind[o]===B.KIND.skin&&(B.rest[o*3+1]<1||B.alb[o*3+1]<.05&&B.alb[o*3]>4.2*B.alb[o*3+1])
SI.mouthLay=(B,pic,o={})=>{const G=SI.mouthGap(B);if(!G)return pic;if(o.round&&!G.deep){/* below the row the wet inside of the lip goes on, dark as the rest */G.deep=true;const y1=Math.min(B.h-1,G.y1+Math.round(.05*B.unit));let last=G.y1;for(let x=G.x0;x<=G.x1;x++)for(let y=Math.max(0,Math.floor(G.low[x-G.x0]));y<=y1;y++){const q=y*B.w+x;if(wetAt(B,q)){if(y>last)last=y}else if(y>G.low[x-G.x0]+1)break}G.y1=last}
 const T=B.ctx.spec.teeth||{},C=o.col||[T.filed==='points'?[.30,.13,.10]:[.20,.08,.07],o.round?[.74,.67,.54]/* never as light as the light on the skin beside it */:[.88,.83,.72],[.78,.58,.22],[.58,.29,.26],[.13,.10,.11],null],k=o.k??.94,{w}=B,W=G.x1-G.x0+1,H=G.y1-G.y0+1,a=new Uint8Array(W*H*4),wet=(x,y)=>wetAt(B,y*w+x),soft=(x,y)=>clamp(Math.min(y+.5-G.top[x-G.x0],(o.round&&wet(x,Math.min(y+1,G.y1))?1:G.low[x-G.x0]-y-.5))+.5)
 /* o.round: teeth with a form of their own, for a painter who made the whole opening one dark touch: each is dark where it turns away, black ones are wet and carry a small light */const tall=G.low.reduce((t,v,i)=>Math.max(t,v-G.top[i]),1)/* one measure for the whole mouth, or the dark in it would have edges */,lacquer=o.round&&T.black>.6?mix(.4,1,smooth(.6,.95,T.black)):0,N=o.round&&B.nor,key=N&&SI.unit(SI.lightOf(B.ctx.spec).key),half=N&&SI.unit([key[0],key[1],key[2]+1])
 for(let y=G.y0;y<=G.y1;y++)for(let x=G.x0;x<=G.x1;x++){let v=G.at(x,y);if(v<0&&!(N&&y+.5>G.low[x-G.x0]&&wet(x,y)))continue;const o4=(y*w+x)*3;v=v<0?(B.rest[o4+1]<1&&B.alb[o4+1]>.12&&!T.black?1/* a lower tooth */:0):N&&v===0&&!T.black&&B.alb[o4+1]>.12&&B.alb[o4]<2.2*B.alb[o4+1]?1/* a tooth in the shade is a tooth */:v;const q=((y-G.y0)*W+x-G.x0)*4,l=v?mix(.62,1,smooth(.05,.45,B.light[y*w+x])):1;
  if(lacquer&&(v===4||v===0)){/* one closed, dark, wet form across the whole mouth, with one narrow light along it on the side of the lamp; brown at its edge where the lacquer is thin */const i=x-G.x0,ty=(y+.5-G.top[i])/Math.max(1,v===4?G.low[i]-G.top[i]:tall),tx=(i+.5)/W,side=.5-.17*Math.sign(half?half[0]*B.ctx.fig.head.right[0]+half[1]*B.ctx.fig.head.right[1]+half[2]*B.ctx.fig.head.right[2]:0)*-1,nz=N?Math.max(0,N[(y*w+x)*3+2]):.8,g=(v===4?.40:.12)*l*Math.exp(-(((ty-.34)/.11)**2))*Math.exp(-(((tx-side)/.20)**2)),e=v===4?smooth(.80,1,ty)*(1-.5*lacquer):smooth(.45,.70,ty)/* under the row the wet red of the mouth */,c=[mix(.105,.27,e),mix(.075,.095,e),mix(.075,.085,e)].map(q=>q*mix(1,1.35,1-lacquer)*(v===4?mix(.80,1.14,nz):1));for(let n=0;n<3;n++)a[q+n]=255*Math.min(1,c[n]+g*[1,.97,.96][n]);a[q+3]=255*k*soft(x,y);continue}
  if(N){const t=(y*w+x)*3,nz=Math.max(0,N[t+2]),sh=Math.pow(Math.max(0,N[t]*half[0]+N[t+1]*half[1]+N[t+2]*half[2]),v===4?22:40),c=v===4?[.115,.085,.085]:v===1?C[1]:v===5?[0,1,2].map(i=>SI.toSRGB(B.alb[t+i]))/* a stone in the tooth keeps its own colour */:C[v]||C[0],cutIn=v===1&&T.filed==='furrows'&&B.alb[t+2]<.42*B.alb[t]/* the bottom of a groove */,f=v===4?.55+.6*nz:cutIn?[.80,.68,.54]:v===1?mix(.50,1,nz*nz)*mix(.42,1,smooth(.02,.40,B.light[y*w+x])):l,g=v===4?.42*sh*l:v===5?.35*sh:v===1?.10*sh:0;for(let i=0;i<3;i++)a[q+i]=255*Math.min(1,c[i]*(cutIn?f[i]*mix(.60,1,smooth(.02,.40,B.light[y*w+x])):f)+g*[1,.98,1][i]);a[q+3]=255*k*soft(x,y);continue}
  const c=C[v]||(v===4?C[0]:[0,1,2].map(i=>SI.toSRGB(B.alb[(y*w+x)*3+i])));for(let i=0;i<3;i++)a[q+i]=255*c[i]*l;a[q+3]=255*k*soft(x,y)}
 if(pic.t){const P=SI.px,t=P.up(a,W,H,'rgba8');P.map(B.w,B.h,'uniform vec2 at0;vec4 at(ivec2 q){return texelFetch(t,q-ivec2(at0),0);}',{to:pic,in:{t},set:{at0:[G.x0,G.y0]},blend:'alpha',box:[G.x0,G.y0,W,H]});P.give(t);return pic}
 const n=pic.length/(w*B.h),m=pic instanceof Float32Array?1/255:1;for(let j=0,q=0;j<H;j++)for(let i=0;i<W;i++,q+=4){const e=a[q+3]/255;if(e)for(let c=0,p=((j+G.y0)*w+i+G.x0)*n;c<3;c++)pic[p+c]+=(a[q+c]*m-pic[p+c])*e}return pic}
}
