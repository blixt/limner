/* HOW A THING IS HELD: the ways (wear-held-0.js says what a way is), the two hands together, and how the thing comes into the hand that was found for it.

   A way is a function of (e, T) -> {G, Y, Z, at, elbow, turn, fix}: e tells of the sitter {s: +1 the left hand, -1 the right one; Z(x, y): how far his clothes stand out there; lap: how high his lap lies, or null; k: the size of the hand; turn; v: three lots}, T is the thing;
   G is the middle of the hand, Y where the upper end points, Z what is shown, at which place of the thing's own y the hand is (else T.at). All in the frame of the body. */
{
const {clamp,mix,smooth,add,sub,mul,dot,cross,len,unit}=SI,H=SI.held,{perp,grip,reach,WAYS}=H
const GROUND=-14.1/* how far under the shoulders the ground is, for a grown body */
/* where on a thing that stands on the ground the hand is, when it is y high on the body */
/* a short sword on a strap high at that side: a thing in the same hand would lie over its hilt */
const sword=(e,s)=>(e.b?.ctx?.spec?.wear||[]).some(o=>o.id==='extra_side_arm'&&o.belt==='baldric'&&/^(gladius|xiphos)$/.test(o.kind)&&((o.side||(o.kind==='gladius'?'right':'left'))==='left'?1:-1)===s)
const stands=(T,y,e)=>(T.bottom||0)+(y-GROUND)*e.U
Object.assign(WAYS,{
 /* it stands on the ground beside him, the hand about as high as his breast; a short one is held under its head */
 upright:({s,v,U,...e},T)=>{const top=T.top-(T.bottom||0),most=GROUND+top/U-(T.head||0)/U-.75,y=Math.min(-1.30-.25*v[0]+(T.lift||0),most),x=T.x??(sword(e,s)?3.25:2.36)/* the hilt at that side is to be seen */;return{G:[s*(x+.1*v[1]),y,Math.min(2.0,1.75+.2*v[2])],Y:[s*.035,1,-.035],Z:[-s*(T.look??.30),0,1],at:stands(T,y,{U}),elbow:.45}},
 /* held free before the shoulder, almost upright: a sceptre */
 raised:({s,v},T)=>({G:[s*(1.88+.12*v[0]),-1.55-.2*v[1],2.02],Y:[s*(.13+.08*v[2]),1,.03],Z:[-s*.25,0,1],elbow:.4}),
 /* the forearm stretched forward: from the side the thing stands well before him, from the front it goes out to his side */
 forth:({s,v,turn=0},T)=>{const k=smooth(.25,.85,turn);return{G:[s*(mix(2.35,1.35,k)+.1*v[0]),-1.45-.2*v[1],mix(2.05,3.45,k)],Y:[s*mix(.10,0,k),1,mix(.02,.12,k)],Z:[-s*.25,0,1],elbow:.35}},
 /* crook and flail: the fists meet before the breast, the forearms lie across it and the elbows stand out to the sides, so that each arm can be followed */
 crossed:({s,Z,bare},T)=>({G:[s*.40,-1.58,Math.max(Z(s*.3,-1.5),Z(s*.8,-1.6),Z(s*1.1,-1.8),Z(s*.5,-1.9))+(bare?.40:.55)],Y:[s*.36,.93,.02],Z:[0,0,1],elbow:.9,fix:(a,b,x,E)=>7*Math.max(0,.25-E[2])**2+5*Math.max(0,2.20-E[0]*s)**2+4*Math.max(0,a[2]-.40)**2}),
 /* leant on his own shoulder */
 shoulder:({s,v},T)=>({G:[s*(1.30+.1*v[0]),-2.05,1.95],Y:[s*.20,.86,-.52],Z:[-s*.3,.4,.9],elbow:.3}),
 /* aslant before the breast, to the other shoulder */
 across:({s,Z,v},T)=>({G:[s*.72,-2.05-.15*v[0],Math.max(Z(s*.6,-2),Z(0,-1.5))+.42],Y:[-s*.60,.78,.10],Z:[0,-.1,1],elbow:.45}),
 /* upright before the middle of the breast */
 breast:({s,Z,v},T)=>({G:[s*.26,-1.75-.15*v[0],Math.max(Z(0,-1.6),Z(s*.4,-1.9))+.50],Y:[-s*.02,1,.03],Z:[0,0,1],elbow:.5}),
 /* the arm hangs and the thing points forward and down */
 low:({s,v},T)=>({G:[s*(2.18+.1*v[0]),-3.55,1.15],Y:[s*.10,-.35,.92],Z:[s*.9,.3,.1],elbow:.12,turn:1}),
 /* the arm hangs, the thing goes on upwards behind it, along the arm and shoulder */
 carried:({s,v},T)=>({G:[s*2.30,-3.62,.75],Y:[s*.08,.97,-.20],Z:[s*.95,0,.3],elbow:.12}),
 /* near the face: a fan, a flower */
 face:({s,v},T)=>({G:[s*(1.75+.15*v[0]),-.95-.2*v[1],2.0],Y:[-s*.10,.97,.16],Z:[-s*.12,-.08,1],elbow:.35}),
 /* before the waist, a little forward: a cup, a flower that is offered */
 waist:({s,Z,v},T)=>({G:[s*(.55+.2*v[0]),-1.95-.15*v[1],Math.max(Z(s*.5,-2),1)+.95],Y:[0,1,.02],Z:[0,0,1],elbow:.35}),
 /* held out to the side for everybody to see */
 out:({s,v},T)=>({G:[s*2.75,-1.35-.2*v[0],2.05],Y:[s*.05,1,.04],Z:[-s*.25,0,1],elbow:.55}),
 /* on the thigh of one who sits */
 lap:({s,lap,Z,v},T)=>{const y=lap!=null?lap+.55:-2.35;return{G:[s*(1.05+.2*v[0]),y,lap!=null?2.7:1.7],Y:[-s*.18,.98,.10],Z:[0,-.1,1],elbow:.3}},
 /* the point on the ground, the hand on its upper end */
 rest:({s,v,U},T)=>{const top=GROUND+(T.top-(T.bottom||0))/U,y=clamp(top,-3.4,-1.3);return{G:[s*(T.x??.95),y,2.15],Y:[0,1,-.04],Z:[0,0,1],at:T.top,elbow:.5}}})
/* the shoulder of an arm, on the body */
const shoulder=(e,s)=>{const d=sub(e.fig.joints[(s>0?'l':'r')+'-shoulder'],e.O);return[dot(d,e.C.right)/e.U,d[1]/e.U,dot(d,e.C.front)/e.U]}
/* the end of the hilt of a sword that hangs at that side, or null */
const hilt=(e,s)=>{const m0=e.b.meshes.find(m=>m?.hung&&!m.hung.stuck&&!m.hung.high);if(!m0)return null;const h=m0.hung;let low=9,P=null;for(const m of e.b.meshes)if(m?.hung===h)for(let i=0;i<m.p.length;i+=3){const q=[m.p[i],m.p[i+1],m.p[i+2]],d=dot(sub(q,h.O),h.Y);if(d<low){low=d;P=q}}if(!P)return null;const d=sub(add(h.O,h.Y,low),e.O),G=[dot(d,e.C.right)/e.U,d[1]/e.U,dot(d,e.C.front)/e.U];return G[0]*s>.5?{G:add(G,h.n,.10)}:G[0]*s>-.95&&G[1]>-4.2?{G:add(G,h.n,.10),over:true}/* it stands before him, for the hand of the other side */:null}
/* what the hands do: {l, r} as hand.js wants it. word: what the other hand does (spec.hands), DO: the deeds of hand.js */
const deed=(e,DO)=>{const L0=H.of(e.b),L=L0.some(T=>T.shield)?[...L0].sort((a,b)=>!!b.shield-!!a.shield)/* the shield first: the other hand is to be seen beside it */:L0,SH=L.find(T=>T.shield),out={},room=q=>unit(add(add(mul(e.C.right,q[0]),[0,1,0],q[1]),e.C.front,q[2])),free=(k)=>!out[k],child=e.b.ctx.child
 const put=(k,T,w,g,extra={})=>{const s=k==='l'?1:-1,ask=turn=>reach({s,S:shoulder(e,s),k:e.k,G:w.G,Y:w.bar==='across'?cross(unit(w.Y),perp(w.Z,unit(w.Y))):w.Y,g,turn,elbow:w.elbow,fix:w.fix,ribs:w.ribs??T.ribs}),t=w.turn??T.turn??1/* 0: whichever end the thumb likes better */,one=ask(t||1),two=t?null:ask(-1),r=two&&two.cost<one.cost?two:one;if(extra.frame){extra.frame.turn=r===two?-1:t||1;extra.frame.bar=w.bar}out[k]={to:r.to,pole:r.pole,along:r.along,back:r.back,...g,stiff:1.25,thing:'held',cost:r.cost,...extra};return r}
 for(const T of L){const both=T.hand==='both';let k=T.hand==='left'?'l':T.hand==='right'||both?'r':e.near>0?'l':'r';if(!free(k))k=k==='l'?'r':'l';if(!free(k))continue;const s=k==='l'?1:-1,env={...e,s,v:e.v},own=T.ways?.[T.way],way=typeof own==='function'?own:WAYS[own?.like||T.way]||WAYS.upright,w={at:T.at||0,...way(env,T)};if(own&&typeof own==='object')for(const[q,v]of Object.entries(own))if(q!=='like')w[q]=typeof v==='function'?v(w[q],env):v
  /* gloves with a badge on the back of the hand: he shows it */if(!w.fix&&T.way==='upright'&&T.top-(T.bottom||0)>8&&(e.b?.ctx?.spec?.wear||[]).some(o=>o.id==='extra_gloves'&&o.plaque&&(!o.side||o.side==='both'||(o.side==='left')===(k==='l')))){const q=unit([e.C.right[2],.05,e.C.front[2]]);w.fix=(a,b)=>5*(1-dot(b,q))}const g=typeof T.grip==='object'?T.grip:grip(w.grip||T.grip||'bar',w.r??T.r??.12);if(w.at==null)w.at=T.at||0;if(!T.shield&&T.id!=='held_gesture'){if(T.broad&&!/^(lap|side|point|rest)$/.test(T.way))H.place.broad(w,env,T);const c=H.place.clear(w,env,T);/* it would have to go so far that he had better let the arm hang */if(c.far>1.1&&T.ways?.low&&/^(shoulder|raised)$/.test(T.way)){const o=T.ways.low,b2=(typeof o==='function'?o:WAYS.low)(env,T);Object.assign(w,{at:T.at||0,r:undefined,turn:undefined,fix:undefined},b2);if(T.broad)H.place.broad(w,env,T);T.below=T.below??2.4}else Object.assign(w,c);if(SH&&!both){const g=H.place.beside(w.G,SH,env,s);if(g&&g!==w.G){if(/^(upright|carried)$/.test(T.way))w.at+=(g[1]-w.G[1])*e.U;w.G=g}}}
  const frame={Y:room(w.Y),Z:room(w.Z),at:w.at,off:w.off||null};put(k,T,w,g,{item:T,frame});T.placed=null
  if(both||w.other){const q=typeof w.other==='function'?w.other(env,T,w):w.other||T.other2;const k2=k==='l'?'r':'l';if(q&&free(k2)&&(both||!L.some(o=>o!==T&&!o.placed&&o.hand===(k2==='l'?'left':'right'))/* another thing waits for it */)){const w2={G:add(w.G,mul(unit(w.Y),1/e.U),q.dy||0),Y:w.Y,Z:w.Z,elbow:w.elbow,...q};put(k2,T,w2,typeof q.grip==='object'?q.grip:grip(q.grip||'bar',q.r??T.r??.12),{item:null})}}}
 const left=free('l')?'l':free('r')?'r':null,word=e.word;if(left&&word&&word!=='held'&&DO[word]&&Object.keys(out).length){const q=DO[word]({...e,s:left==='l'?1:-1});if(q[left])out[left]=q[left]}
 /* Who carries a shield does not hide both his hands: the one that is free lies on the hilt of the sword at that side, is laid on the breast, or is closed before it. */
 const idle=free('l')?'l':free('r')?'r':null;if(idle&&L.some(T=>T.shield)){const s=idle==='l'?1:-1,env={...e,s},hung_=hilt(e,s),at=hung_&&!SH.covers?.(hung_.G)?hung_:null;if(at)put(idle,{},{G:at.G,Y:[0,1,0],Z:[0,0,1],elbow:.55,turn:1,fix:(a,b,x)=>2.2*Math.max(0,.9-b[1])+1.2*(1-dot(a,unit([-s*.25,-.25,.93])))},grip('knob'),{item:null});
  else if(e.v[2]<.45&&!SH.covers?.([s*.55,-1.35,1.6])&&!e.b.meshes.some(m=>m?.hung?.high))out[idle]={...DO.heart({...env,v:[...e.v]})[idle],thing:'held',item:null};else {const high=e.b.meshes.some(m=>m?.hung?.high)?1:0/* the forearm passes before a sheath at his ribs */;const G0=[s*(.72+.12*e.v[0]+.10*high),-1.50-.12*e.v[1],.42*high+Math.max(e.Z(s*.5,-1.6),e.Z(s*.9,-1.8),e.Z(0,-1.5))+.30];put(idle,{},{G:H.place.beside(G0,SH,e,s)||G0,Y:[s*.10,1,.12],Z:[0,0,1],elbow:.42+.35*high,turn:1,fix:a=>1.6*(1-dot(a,unit([-s*.86,.30,.40])))},grip('bar',.05),{item:null})}}
 return Object.keys(out).length?out:null}
/* The thing in the hand that came of it. c, d: where that hand really has it and where its thumb side points. What was to stand upright stands upright, unless the hand could not follow. */
const turnBy=(v,k,a)=>SI.rotate(v,k,a),placed=({c,d,h,sway,ctx,ink,size})=>{const T=h.item;if(!T)return[];let Y=sway(h.frame.Y),Z=sway(h.frame.Z);const g=h.held.dir,up=Math.abs(g[2])>.9&&g[2]*1>0,want=mul(h.frame.bar==='across'?unit(cross(Y,Z)):Y,h.frame.turn??T.turn??1),off=Math.acos(clamp(dot(want,d),-1,1)),most=T.loose??.22;if(off>most){const k=cross(want,d);if(len(k)>1e-4){Y=turnBy(Y,unit(k),off-most);Z=turnBy(Z,unit(k),off-most)}}
 Z=perp(Z,Y);const X=cross(Y,Z),o=add(c,Y,-h.frame.at),O=h.frame.off?add(add(add(o,X,h.frame.off[0]),Y,h.frame.off[1]),Z,h.frame.off[2]):o,at=(p,q)=>{const n=p.length,r=new Float32Array(n);for(let i=0;i<n;i+=q){const x=p[i],y=p[i+1],z=p[i+2];for(let k=0;k<3;k++)r[i+k]=O[k]+X[k]*x+Y[k]*y+Z[k]*z;if(q>3)r[i+3]=p[i+3]}return r},dir=n=>{const r=new Float32Array(n.length);for(let i=0;i<n.length;i+=3)for(let k=0;k<3;k++)r[i+k]=X[k]*n[i]+Y[k]*n[i+1]+Z[k]*n[i+2];return r},my=m=>ink?.get(m)||m,out=[];
 T.frame={O,X,Y,Z,at:h.frame.at};for(const m0 of T.meshes){const m=my(m0);out.push({...m,p:at(m.p,3),n:dir(m.n),held:T})}for(const s0 of T.strands){const s=my(s0);out.push({...s,P:at(s.P,4),held:T,strand:true})}
 return out}
/* The picture has room for it: how high and how far out it goes, as far as the piece wants to be seen (T.seen: dm above the crown, T.aside: dm beside the shoulder), and the hands and forearms are in it whole. What is held is nearer to the painter than the face, and so looks larger and farther out: D is how far away he stands. */
const D=24,room=(list,fig,arms)=>{let top=-1e9,l=0,r=0,low=1e9;const J=fig.joints,x0=(J['l-shoulder'][0]+J['r-shoulder'][0])/2,y1=fig.chin[1],near=z=>D/Math.max(12,D-z),cap=fig.crown[1],floor=y1-3.2*fig.height;for(const m of list){const T=m.held,p=m.p||m.P,st=m.p?3:4,F=T.frame,want=T.below&&F?F.O[1]+F.Y[1]*(F.at||0)-T.below:1e9/* so much of it below the hand belongs in the picture */;let under=1e9;const most=cap+(T.seen??1.2),wide=1.7+(T.aside??2.9);for(let i=0;i<p.length;i+=st*3){const k=near(p[i+2]),y=y1+(p[i+1]-y1)*k;if(p[i+1]<under)under=p[i+1];if(y>top)top=Math.min(y,most);if(y<floor)continue;const x=(p[i]-x0)*k;if(x>r)r=Math.min(x,wide);else if(-x>l)l=Math.min(-x,wide)}if(want<1e8)low=Math.min(low,y1+(Math.max(under,want)-y1)*1.08)}
 for(const p of arms){const k=near(p[2]),y=y1+(p[1]-y1)*k,x=(p[0]-x0)*k;if(y<low)low=y;if(x+.2>r)r=x+.2/* the joints lie inside the fist */;if(.2-x>l)l=.2-x}return{top,l,r,low:low<1e8?low-.30:null}}
const frame=ctx=>{const fig=ctx.fig,g=fig?.grasp;if(!g)return;ctx.topY=Math.max(ctx.topY,g.top);const[a,b]=ctx.sideX||[0,0];ctx.sideX=[Math.max(a,g.l,2.0),Math.max(b,g.r,2.0)];ctx.wideX=Math.max(ctx.wideX||0,(ctx.sideX[0]+ctx.sideX[1])/2);if(g.low!=null&&fig.floor>g.low){fig.floor=g.low;fig.low=Math.min(fig.low,g.low-.1)}}
Object.assign(H,{deed,placed,room,frame,GROUND})
}
