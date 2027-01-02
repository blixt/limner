/* Knitwear, casual clothes and small things: chest_knit, outer_cardigan, outer_casual,
   extra_brooch, extra_necklace, extra_watch_chain, extra_glasses, extra_earrings.
   Measures come in cm (as in vocabulary.json); inside, everything is dm. */
{
const {clamp,mix,smooth,add,sub,mul,dot,cross,unit,len,lerp,curve,resample}=SI
const CM=.1,TAU=Math.PI*2
const num=(v,d)=>Number.isFinite(+v)&&v!==null&&v!==''&&v!==undefined?+v:d
const at3=(a,i)=>[a[i*3],a[i*3+1],a[i*3+2]]
const lengthOf=P=>{let L=0;for(let i=1;i<P.length;i++)L+=len(sub(P[i],P[i-1]));return L}
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i,n>1?i/(n-1):0))

/* ================================================================== the neckline, drawn on the standard body
   RING is where a round neck sits when it is cut to the base of the neck. ringAt(rest) -> {d: distance below that ring along
   the body in dm (negative up the neck), a: angle round the neck, 0 in front, + to the sitter's left}. */
const RING=(()=>{const half=[[0,5.50,.86],[.24,5.53,.82],[.46,5.62,.68],[.59,5.74,.50],[.62,5.85,.26],[.54,5.93,.02],[.30,5.98,-.18],[0,6.00,-.25]];return resample([...half,...half.slice(1,-1).reverse().map(p=>[-p[0],p[1],p[2]])],240,true)})()
// Outside the collar the quick estimate puts every point at front centre.
// A scoop can reach below that collar, so follow the ring all the way down its opening.
const ringAt=(p,deep=false)=>{if(deep===true?(p[1]<3.85||Math.abs(p[0])>1.55):(p[1]<4.75||Math.abs(p[0])>1.5))return{d:Math.max(deep===true?1.65:1,5.5-p[1]),a:0};let b=1e9,k=0;const n=RING.length;for(let i=0;i<n;i+=3){const q=RING[i],d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<b){b=d;k=i}}for(let j=k-2;j<=k+2;j++){const i=(j+n)%n,q=RING[i],d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<b){b=d;k=i}}
 const q=RING[k],a=RING[(k+n-1)%n],c=RING[(k+1)%n],e=unit(sub(c,a)),v=sub(p,q),s=dot(v,e),d=Math.sqrt(Math.max(0,b-s*s)),below=(Math.hypot(p[0],p[2]-.3)-Math.hypot(q[0],q[2]-.3))-(p[1]-q[1]);const f=(k+s/(len(sub(c,a))||1)*2+n)%n/n;return{d:below>=0?d:-d,a:(f>.5?f-1:f)*TAU}}

/* The measure of a yoke knitted in the round: rings about the base of the neck. {d: dm below the neck seam, a: angle, 0 in front}. */
const yokeAt=p=>{const x=p[0],y=p[1]-5.85,z=p[2]-.25,a=Math.atan2(x,z-y*.35),c=Math.cos(a);return{d:Math.hypot(x,y,z)-(.625+.09*c+.0*c*c),a}}
/* Seen from the front of the chest, in dm on this sitter: across (+ to the sitter's left), up from the neck joint, and how far forward
   (.28 is level with the side of the neck; more is in front of it, whatever the size of the sitter). */
const facing=ctx=>{const J=ctx.fig.joints.neck,C=ctx.fig.chest,z0=dot(sub(ctx.fig.near([.60,5.78,.42]).at,J),C.front),k=1/size(ctx);return p=>{const v=sub(p,J);return[dot(v,C.right),v[1],(dot(v,C.front)-z0)*k+.28]}}
const size=ctx=>clamp(ctx.fig.height/2.2,.62,1.06)
/* The straight line of a V neck or an open front, for SI.cut: from the side of the neck down to `depth` dm under the pit of the neck, where the opening
   is `half` wide on each side. Returns the distance outside the line, which is negative in the opening. */
function vLine(ctx,m,depth,{half=0,wide=0,bow=0,rise=0,shut=null,top=null}={}){const F=facing(ctx),pit=F(ctx.fig.near([0,5.50,.86]).at),sd=F(ctx.fig.near([.60,5.78,.42]).at),tip=pit[1]-depth,H=sd[1]+rise-tip,sx=top===null?Math.abs(sd[0])+wide:half+(top-half)*H/depth,tan=(sx-half)/H,cos=1/Math.hypot(1,tan);
 return(i)=>{const p=F(at3(m.p,i));if(p[2]<sd[2]-.05)return 9;const y=p[1]-tip,k=clamp(y/H);return(Math.abs(p[0])-(y>0?half+tan*Math.min(y,H*1.3)+bow*Math.sin(k*Math.PI):half))*cos+(shut!==null?Math.max(0,-y-shut)*1.2:half?0:Math.max(0,-y)*1.2)}}

/* ================================================================== edges and strips
   The open edges of a mesh, as chains of vertex numbers with the cloth on their left (seen from outside). */
function edges(m){const E=SI.openEdges(m.idx,m.p.length/3),next=new Map(),into=new Set();for(let i=0;i<E.length;i+=2){next.set(E[i],E[i+1]);into.add(E[i+1])}
 const seen=new Set(),out=[],walk=s=>{const c=[s];seen.add(s);let v=next.get(s);while(v!==undefined&&!seen.has(v)){c.push(v);seen.add(v);v=next.get(v)}c.closed=v===s;return c}
 for(const s of next.keys())if(!into.has(s)&&!seen.has(s))out.push(walk(s));for(const s of next.keys())if(!seen.has(s))out.push(walk(s));return out}
/* Make a cut edge a clean, even curve. Returns the curve as points `step` apart. pick(rest) says which edge is meant. */
function trim(m,pick,o={}){const all=edges(m).filter(c=>c.length>6),score=c=>c.reduce((s,i)=>s+(pick(at3(m.rest,i))?1:0),0),c=all.sort((a,b)=>score(b)-score(a))[0];return c?trimmed(m,c,o):null}
function trimmed(m,c,{step=.045,soft=3,lay=null}={}){
 const P=c.map(i=>at3(m.p,i)),closed=c.closed,Q=closed?[...P,P[0]]:P,S=[0];for(let i=1;i<Q.length;i++)S.push(S[i-1]+len(sub(Q[i],Q[i-1])));const L=S[S.length-1],n=Math.max(8,Math.round(L/step)),pts=[];let j=0;
 for(let i=0;i<(closed?n:n+1);i++){const s=L*i/n;while(j<S.length-2&&S[j+1]<s)j++;pts.push(lerp(Q[j],Q[j+1],clamp((s-S[j])/((S[j+1]-S[j])||1))))}
 let R=pts;for(let t=0;t<soft*3;t++)R=R.map((q,i)=>{const a=R[closed?(i+R.length-1)%R.length:i-1],b=R[closed?(i+1)%R.length:i+1];return a&&b?q.map((v,k)=>v*.5+(a[k]+b[k])*.25):q})
 if(lay)R=R.map(lay)
 c.forEach((v,i)=>{const s=S[i]/L*n,k=Math.floor(s),f=s-k,a=R[closed?k%R.length:Math.min(k,R.length-1)],b=R[closed?(k+1)%R.length:Math.min(k+1,R.length-1)];for(let q=0;q<3;q++)m.p[v*3+q]=a[q]+(b[q]-a[q])*f});m.n=null
 const mid=c.map(i=>at3(m.rest,i));R.closed=closed;R.length_=L;R.rest=R.map((_,i)=>mid[Math.min(mid.length-1,Math.round(i/(closed?R.length:R.length-1)*(mid.length-(closed?0:1))))%mid.length]);return R}
/* Walk over the solid from a point. want(q,n,k) is the wished direction; the path hugs the surface at `gap(k)`. */
function crawl(solid,q,want,steps,step,gap,skip=null){const out=[];for(let k=1;k<=steps;k++){const n=solid.out(...q),w=want(q,n,k/steps);let t=skip?.(n,k/steps)?w:sub(w,mul(n,dot(w,n)));t=len(t)>1e-3?unit(t):unit(w);q=add(q,t,step);const g=gap(k/steps),d=solid.at(...q),m=solid.out(...q);if(!skip?.(m,k/steps))q=add(q,m,(g-d)*(d<g?1:.7));out.push(q)}return out}
// Smooth a table of points [row][column] along the columns (round the neck) and keep the first row.
function even(rows,closed,times=2,from=1){const C=rows[0].length;for(let t=0;t<times;t++)for(let r=from;r<rows.length;r++){const q=rows[r];rows[r]=q.map((p,c)=>{const a=q[closed?(c+C-1)%C:c-1],b=q[closed?(c+1)%C:c+1];return a&&b?p.map((v,k)=>v*.5+(a[k]+b[k])*.25):p})}return rows}
// Rows of points -> mesh whose front looks along `out` (a function of the first row's middle point). u is even over the columns.
function strip(rows,{closed=false,mat,out,u=null}={}){const m=SI.grid(rows,{closed,mat}),W=m.cols,R=m.rows;if(u!==null)for(let r=0;r<R;r++)for(let c=0;c<W;c++)m.uv[(r*W+c)*2]=u*c/(W-1);if(out){const n=SI.meshNormals(m);let s=0;for(let c=0;c<W;c++){const i=c+(R>2?W:0),o=out(at3(m.p,i),c);s+=dot(at3(n,i),o)}if(s<0){for(let i=0;i<m.idx.length;i+=3){const t=m.idx[i+1];m.idx[i+1]=m.idx[i+2];m.idx[i+2]=t}}}m.n=null;return m}

/* ================================================================== the cloth of a knit */
const knitName=g=>g>=13?'jersey':g>=7?'knit-machine':g>=5?'knit-fine':'knit'
const OWNGAUGE=/^(knit|knit-fine|knit-chart|faroe-knit|islender|knit-stripe)$/
// What a knit is made of when the outfit does not say: undyed and indigo wool first, then the shop colours of each time.
const YARNS=[[1900,['#2b3550','#5a4b3c','#7a7267','#23242a']],[1930,['#2b3550','#4c4842','#6d6a63','#7a3230','#3f5141']],[1960,['#4c5a78','#8a6a42','#5f6f5c','#7a3230','#8c8f92','#2f3848']],[1983,['#a9622f','#6d4a2f','#6f7d3f','#7a3230','#c9a24a','#2f3848']],[2001,['#7d3f63','#2f6f6a','#1f2a44','#8c8f92','#9a3536']],[9999,['#1f2a44','#5d6166','#d0cabe','#2b2b2e','#5e6b5a']]]
const yarnCol=ctx=>{const L=YARNS.find(q=>ctx.year<q[0])[1];return L[Math.floor(ctx.rnd('yarn')()*L.length)]}
function knitCloth(ctx,o,extra={}){const g=num(o.gauge_st_cm,3),c={...(o.cloth||{})};if(!c.col&&!c.name)c.col=(o.cloth=c).col=yarnCol(ctx);const name=c.name||knitName(g);if(!c.gauge&&OWNGAUGE.test(name))c.gauge=[Math.round(g*10),Math.round(g*12.4)];return ctx.fabric(name,{...c,...extra})}
/* Ribbing in the colour of the garment. n knit, n purl; the cloth and the true relief of the ribs agree. */
function ribbing(ctx,o,{n=2,dense=1.2,col,id=25}={}){const g=clamp(num(o.gauge_st_cm,3)*dense,2,11),fine=g>9;const gx=Math.round(g*10),mat=ctx.fabric('rib',{rib:[n,n],gauge:[gx,Math.round(g*12)],col:col||o.trim?.col||o.cloth?.col||SI.fabrics?.[o.cloth?.name]?.col||'sheep grey',id});const P=2*n/gx;if(num(o.gauge_st_cm,3)>=4.5)return{mat:ctx.fabric(num(o.gauge_st_cm,3)>=7?'knit-machine':'knit-fine',{gauge:[gx,Math.round(g*12)],col:col||o.trim?.col||o.cloth?.col||SI.fabrics?.[o.cloth?.name]?.col||'sheep grey',id}),period:P,n,rise:clamp(P*.26,.004,.012)};return{mat,period:P,n,rise:fine?.004:clamp(.045/g*3,.006,.022)}}
const ribWave=(u,P)=>{const p=u/P-Math.floor(u/P);return p<.70?Math.sin(p/.70*Math.PI)**.6:-.55*Math.sin((p-.70)/.30*Math.PI)}

/* ================================================================== the body of a garment: the sitter's own shape, with room, weight and folds */
/* Move the cloth clear of what is under it, along the cloth's own smooth normals: between arm and body the solid has no clear outside, so there the
   cloth is left where it is. The push is spread over the neighbours, so that nothing spikes. */
function clear(ctx,m,gap){const n=SI.meshNormals(m),p=m.p,N=p.length/3,K=new Float32Array(N);SI.sew.clear(ctx.solid,p,n,m.rest||null,gap,N,K);if(m.own&&m.rest)for(let i=0;i<N;i++)if(alongArm(m.rest,i)>1.2)K[i]=0/* his forearms are in no solid */
 const B=spread(m,K,1);for(let i=0;i<N;i++){const k=Math.max(K[i]*.85,B[i]);for(let q=0;q<3;q++)p[i*3+q]+=n[i*3+q]*k}m.n=null;return m}
// Average with the neighbours, triangle by triangle. D numbers per vertex.
function spread(m,a,D){const s=new Float32Array(a.length),N=a.length/D;SI.sew.spread(a,m.idx,D,N,N,s);return s}
// Smooth where weight (one number per vertex) says so.
function iron(m,weight,times){const N=m.p.length/3;SI.sew.iron(m.p,m.idx,weight,times,N,N,N*3);m.n=null;return m}
/* Where a shirt is sewn together: round the armhole, and over the shoulder from there to the neck. The cloth is drawn in a little along the seam, and the seam itself is a fine line. */
// A set-in sleeve has a little step where the allowances turn
// towards the arm. Keep it in the cloth so that it follows every fold.
const sewnIn=(m,K)=>{
 const n=m.n||SI.meshNormals(m),R=m.rest,P=m.p
 const c=(m.c??=new Float32Array(P.length).fill(1))
 for(let i=0;i<R.length;i+=3){
  const x=Math.abs(R[i]),y=R[i+1],z=R[i+2]
  if(y<4.1)continue
  // Same cut as clothUV. The grain on the sleeve turns down
  // the arm. It returns less light than the front of the shirt.
  const arm=x-1.45-Math.max(0,y-4.6)*.30,top=z-mix(.02,.16,clamp(x/1.5))
  const sleeve=smooth(-.015,.057,arm)*smooth(4.1,4.52,y)
  const seam=.09*Math.exp(-((arm/.018)**2))*smooth(4.1,4.52,y)
  c[i]*=1-.078*sleeve-seam
  c[i+1]*=1-.06*sleeve-seam
  c[i+2]*=1-.029*sleeve-seam
  const roll=d=>.006*Math.exp(-(((d-.048)/.063)**2))-.004*Math.exp(-((d/.034)**2))
  // Spare cloth just outside the seam falls down the sleeve.
  const along=(x-1.68)*.636+(5.25-y)*.772
  const d=(x-1.68)*.772+(y-5.25)*.636-.14+.13*along
  const fluting=(.021*Math.exp(-((d/.145)**2))-.013*Math.exp(-(((d+.16)/.092)**2)))
    *smooth(-.1,.38,along)*smooth(.08,.47,z)*smooth(.01,.17,arm)
  const k=K*smooth(4.1,4.4,y)*(roll(arm)+roll(top)*smooth(5,5.22,y)*smooth(.05,-.09,arm)+fluting)
  for(let e=0;e<3;e++)P[i+e]+=n[i+e]*k
 }
 m.n=null
}
function bodice(ctx,{ease=.12,room=.10,smoothing=9,folds=1,soft=1,mat,slack=1,low=null/* where it ends, if the garment has its own length */,net=null,free=-99/* the height where a short sleeve ends, and the long one under it comes out */,cut=null/* {lift, girth, sleeve}: it has the measures of its cut, not of the skin (hang.js) */,plumb=null/* {girth, sleeve, t1, folds, K}: how the cloth of a whole garment hangs (SI.tops.hung) */}){let flat=0;if(Object.keys(ctx.parts).length){tuck(ctx,.05,free>8);/* a sleeve that was full is pressed flat under a knitted one */flat=SI.robes.pushIn(ctx,SI.men.marks(ctx),.075*size(ctx),free,true)}
 /* Cloth hangs from the shoulders: on top of them it lies on the body whatever its size, and what it has too much gathers further down, before the belly, at the sides and at the elbow. */
 const K=size(ctx),loose=q=>{const x=Math.abs(q[0]),t=(x-1.68)*.636+(5.25-q[1])*.772,arm=smooth(1.35,1.75,x)*smooth(-.1,1.9,t),chest=smooth(5.0,3.6,q[1])*smooth(1.6,1.2,x),top=smooth(4.5,5.1,q[1])*(1-arm);return ease*(1-.45*top)+room*(chest*.8+arm*.7)+(q[2]>.1?smooth(4.0,2.6,q[1])*smooth(1.7,1.1,x)*(.06*K+room*.7):0)}
 const hem=low!=null?low-.22:/half|lap|thigh/.test(ctx.spec.frame?.cut||'')?1.08/* it is worn over the belt, and one sees where it ends */:ctx.child?1.45:2.2;/* more of a small child is in the picture */let m=SI.shell(ctx,q=>Math.min(6.14-q[1],net&&Math.abs(q[0])>1.6+Math.max(0,4.4-q[1])*.45?6.1-((Math.abs(q[0])-1.68)*.636+(5.25-q[1])*.772):q[1]-(Math.abs(q[0])>1.9&&!net?.5:hem)),{ease:loose,smooth:smoothing,mat,push:false,bend:3.2,net});if(net)m.own=true;if(ctx.child)SI.bridge(ctx,m);clear(ctx,m,.03);if(net&&plumb)SI.tops.hung(ctx,net,m,plumb);if(cut)m=SI.hung(ctx,SI.refine(m),{...cut,...(net?{gap:Math.max(.085,cut.gap||0),held:true}:{})});else if(folds)m=hang(ctx,m,folds,soft,slack,!!net)
 if(cut){if(net)m.own=true;return m}
 // Between arm and body cloth crumples in a simulation: iron it there, and only there.
 {const c=crevice(ctx,m),R=m.rest;for(let i=0;i<c.length;i++){const y=R[i*3+1],x=Math.abs(R[i*3]);if(y<5.0&&x<1.7)c[i]=Math.max(c[i],mix(.30,.10,soft)*smooth(5.0,4.2,y)+.4*smooth(.55,.85,x)*smooth(4.3,3.8,y)*(1-soft*.4))}iron(m,c,16)}iron(m,crevice(ctx,m),16);clear(ctx,m,.035);iron(m,crevice(ctx,m),10);m=SI.refine(m);if(net)m.own=true;clear(ctx,m,.032);iron(m,crevice(ctx,m),5);clear(ctx,m,.030);const R=m.rest,side=new Float32Array(R.length/3);for(let i=0;i<side.length;i++){const x=Math.abs(R[i*3]);side[i]=.7*smooth(.9,1.08,x)*smooth(1.9,1.7,x)*smooth(4.75,4.35,R[i*3+1])}iron(m,side,12);SI.span.fill(ctx,m,{bend:3.2,down:true,over:[ctx.shift,...Object.entries(ctx.parts).filter(([k])=>/^chest_/.test(k)||k==='outer_hoodie').flatMap(([,o])=>(Array.isArray(o)?o:o.meshes||[]).flat())]})/* ironed, it has gone in under the breast again */;if(flat)iron(m,Float32Array.from({length:R.length/3},(_,i)=>.8*Math.exp(-(((Math.abs(R[i*3])-1.45)/.30)**2)-((R[i*3+1]-4.55)/.42)**2)),16)/* at the pit of the arm, where the pressed sleeve bunches */;
 // The arms of the figure stop above the wrist, which shows on the smallest children: let their sleeves run on out of the picture.
 if(ctx.age<8)for(const s of[1,-1]){const along=i=>(R[i]*s-1.68)*.636+(5.25-R[i+1])*.772,mean=(lo,hi)=>{const c=[0,0,0,0];for(let i=0;i<R.length;i+=3)if(R[i]*s>1.9){const t=along(i);if(t>lo&&t<hi){for(let q=0;q<3;q++)c[q]+=m.p[i+q];c[3]++}}return c[3]?c.slice(0,3).map(v=>v/c[3]):null};let far=0;for(let i=0;i<R.length;i+=3)if(R[i]*s>1.9)far=Math.max(far,along(i));const A=mean(far-.95,far-.65),B=mean(far-.4,far-.1);if(!A||!B)continue;const d=unit(add(mul(unit(sub(B,A)),.35),[0,-1,0]));for(let i=0;i<R.length;i+=3)if(R[i]*s>1.9){const k=.6*smooth(far-.75,far-.12,along(i));for(let q=0;q<3;q++)m.p[i+q]+=d[q]*k}}return m}
// 0..1: how much a point of the cloth faces another part of the body close by (arm against breast), looking along its normal.
function crevice(ctx,m){const n=SI.meshNormals(m),N=m.p.length/3,w=new Float32Array(N);SI.sew.crevice(ctx.solid,m.p,n,m.rest,N,w)
 for(let t=0;t<3;t++){const b=spread(m,w,1);for(let i=0;i<N;i++)w[i]=Math.max(w[i]*.9,b[i])}for(let i=0;i<N;i++)w[i]=Math.min(.8,w[i]);return w}
/* Real folds: the cloth gets more width than the body and falls. First a few faint creases where a garment always has them (rays out of the armpits,
   long falls down the front, slack over the elbow), then a short simulation that lets the extra cloth find its own way.
   soft 1 = thick wool (broad and shallow), 0 = thin jersey or cotton (narrow, sharper). */
function hang(ctx,m,amount,soft,slack,own=false/* cut on a whole body: its forearms are in no solid, and a sleeve would fall off them */){const n=SI.meshNormals(m),R=m.rest,N=R.length/3,r=ctx.rnd('folds'),w=ctx.noise,P=range(2,()=>({turn:r()*TAU,lift:.8+.5*r(),a:r()*40})),k=mix(.045,.055,soft)*amount,sharp=mix(3.2,2.2,soft)
 const crease=(v,s)=>.25-Math.pow(.5+.5*Math.cos(v),s)
 for(let i=0;i<N;i++){const x=R[i*3],y=R[i*3+1],z=R[i*3+2],q=P[x>=0?0:1],ax=Math.abs(x),back=z<.15,dx=1.50-ax,dy=y-4.55;let h=0
  // One oblique pull from the armhole, broadening into the body.
  const inward=dy+dx*(.52+.16*Math.sin(q.turn))+.18*dx*dx
  const u=inward/(.063+.11*Math.max(0,dx))
  h+=(.22*Math.exp(-((u-1.42)**2))-.56*Math.exp(-u*u))*smooth(-.06,.22,dx)*smooth(.96,.24,dx)*q.lift
  h+=(w(x*mix(2.0,1.25,soft)+q.a*.1+(back?9:0),y*.38+3)-.5)*1.1*smooth(5.2,4.2,y)*smooth(1.55,1.1,ax)
  if(ax>1.5){const t=(ax-1.68)*.636+(5.25-y)*.772,c=Math.atan2(z-.2,(ax-1.68)*.772+(y-5.25)*.636);h+=crease(t*mix(8.5,5.5,soft)+Math.sin(c+q.turn)*1.6+w(c*1.3+q.a,t*1.4)*2.4,sharp)*.7*smooth(.45,1.1,t)*(.55+.45*Math.sin(c+q.turn*.7))}
  h*=k;for(let c=0;c<3;c++)m.p[i*3+c]+=n[i*3+c]*h}
 if(!slack||ctx.child)return SI.relax(m,1)
 const pins={};for(let i=0;i<N;i++)if(R[i*3+1]>5.70||own&&alongArm(R,i)>1.7)pins[i]=true
 const wide=mix(.050,.055,soft)*slack*amount,p0=m.p;const fell=SI.drape(ctx,m,{steps:15,iterations:4,gravity:.007,gap:.035,stretch:.95,bend:mix(.06,.22,soft),friction:.45,pins,shrink:(i,j)=>{const y=R[i*3+1],up=Math.abs(p0[i*3+1]-p0[j*3+1]),along=Math.hypot(p0[i*3]-p0[j*3],p0[i*3+2]-p0[j*3+2]);return up<along?1+wide*smooth(5.4,4.6,y):1}});if(own){const q=fell.p;for(let i=0;i<N;i++){const w=smooth(.45,1.65,alongArm(R,i));if(w>0)for(let e=0;e<3;e++)q[i*3+e]=mix(q[i*3+e],p0[i*3+e],w)}fell.n=null}return fell}
/* how far down the arm a point of the standard body lies (dm), -9 on the trunk */
function alongArm(R,i){const x=Math.abs(R[i*3]);return x<1.6+Math.max(0,4.4-R[i*3+1])*.45?-9:(x-1.68)*.636+(5.25-R[i*3+1])*.772}
// Wear it now, so that the bands, collars and pockets of the same garment rest on it.
// (A small triangle folded over at a cut corner would turn the solid inside out in front of the neck: there the direction of the body is used.)
const onto=(ctx,m)=>{const n=(m.n||SI.meshNormals(m)).slice(),R=m.rest;if(R)for(let i=0;i<n.length;i+=3)if(R[i+1]>4.6&&Math.abs(R[i])<1){const b=ctx.bare.out(m.p[i],m.p[i+1],m.p[i+2]);if(n[i]*b[0]+n[i+1]*b[1]+n[i+2]*b[2]<.45){n[i]=b[0];n[i+1]=b[1];n[i+2]=b[2]}}SI.wearOn(ctx,{...m,n});return m}
/* The outer side only of a band or collar, for the solid. The inner faces look towards the neck or the arm, and the solid would take everything in
   front of them for the inside of a body: the next garment would be blown up there. */
function outerSide(ctx,m){const n=m.n||SI.meshNormals(m),p=m.p,x=m.idx,to=new Int32Array(p.length/3).fill(-1),keep=[],idx=[];for(let t=0;t<x.length;t+=3){const i=x[t]*3,j=x[t+1]*3,k=x[t+2]*3,b=ctx.bare.out((p[i]+p[j]+p[k])/3,(p[i+1]+p[j+1]+p[k+1])/3,(p[i+2]+p[j+2]+p[k+2])/3);let s=0;for(let q=0;q<3;q++)s+=(n[i+q]+n[j+q]+n[k+q])/3*b[q];if(s<.12)continue;for(const v of[x[t],x[t+1],x[t+2]]){if(to[v]<0){to[v]=keep.length;keep.push(v)}idx.push(to[v])}}
 const P=new Float32Array(keep.length*3),M=new Float32Array(keep.length*3);keep.forEach((v,i)=>{for(let q=0;q<3;q++){P[i*3+q]=p[v*3+q];M[i*3+q]=n[v*3+q]}});return{p:P,n:M,idx:new Uint32Array(idx),uv:new Float32Array(keep.length*2)}}
const finish=(ctx,m,{thick=.03,worn}={})=>solidify(SI.worn(m,worn),thick)
/* Thickness for a garment that clothUV has cut into sleeves and body: like SI.thicken, but it keeps the normals of the whole garment and builds no
   wall where two pieces are sewn together, so the seams close. */
function solidify(m,t){const n=m.n||SI.meshNormals(m),N=m.p.length/3,x=m.idx,p=new Float32Array(N*6),nn=new Float32Array(N*6),uv=new Float32Array(N*4),key=i=>Math.round(m.p[i*3]*2e3)+','+Math.round(m.p[i*3+1]*2e3)+','+Math.round(m.p[i*3+2]*2e3);p.set(m.p);nn.set(n);uv.set(m.uv);uv.set(m.uv,N*2);for(let i=0;i<N*3;i++){p[N*3+i]=m.p[i]-n[i]*t;nn[N*3+i]=-n[i]}
 const E=SI.openEdges(x,N),seen=new Map(),walls=[];for(let i=0;i<E.length;i+=2){const q=key(E[i]);seen.set(q,(seen.get(q)||0)+1)}for(let i=0;i<E.length;i+=2){const a=E[i],b=E[i+1];if(!(seen.get(key(a))>1&&seen.get(key(b))>1))walls.push(a,a+N,b+N,a,b+N,b)}
 const idx=new Uint32Array(x.length*2+walls.length);idx.set(x);for(let i=0;i<x.length;i+=3){idx[x.length+i]=x[i]+N;idx[x.length+i+1]=x[i+2]+N;idx[x.length+i+2]=x[i+1]+N}idx.set(walls,x.length*2);const out={mat:m.mat,p,uv,idx,n:nn};for(const k of['c','rest'])if(m[k]){out[k]=new Float32Array(N*6);out[k].set(m[k]);out[k].set(m[k],N*3)}return out}
/* What is worn underneath is pulled in a little at the sides and arms, where an outer garment covers it for certain. */
function tuck(ctx,by=.05,vest=false/* a vest covers no arm */){for(const m of[ctx.shift,...Object.values(ctx.parts).flatMap(o=>(Array.isArray(o)?o:o.meshes||[]).flat())]){if(!m?.rest||m.mat?.kind==='skin'||m.close&&m.hips/* trousers: a shirt may end above their band */)continue;const n=m.n||SI.meshNormals(m),R=m.rest,p=m.p,H=p.length/2;let thick=H%3===0;for(let t=0;thick&&t<9;t++){const i=Math.floor(H/3*t/9)*3;if(Math.hypot(p[i]-p[i+H],p[i+1]-p[i+1+H],p[i+2]-p[i+2+H])>.12)thick=false}
 // the inner face of a thick cloth moves with its outer face
 for(let i=0;i<p.length;i+=3){const x=Math.abs(R[i]),k=by*smooth(1.02,1.22,x)*smooth(5.4,5.1,R[i+1])*(vest?smooth(1.75,1.5,x):1),j=thick&&i>=H?i-H:i;if(k)for(let q=0;q<3;q++)p[i+q]-=n[j+q]*k}}}

// Nothing worn below may come through (see tuckUnder in wear-women.js). Sleeves and body are one mesh here: they are told apart by the rest position.
const covers=(ctx,m,vest)=>{if(!ctx.child&&!vest/* beside a vest the sleeves are seen */)sunk(ctx);let idx=m.idx;if(vest){/* only what stays of it lies over anything: its sleeves are cut off later */const R=m.rest,arm=v=>Math.abs(R[v*3])>1.42+Math.max(0,R[v*3+1]-4.6)*.24;idx=[];for(let t=0;t<m.idx.length;t+=3)if(!(arm(m.idx[t])||arm(m.idx[t+1])||arm(m.idx[t+2])))idx.push(m.idx[t],m.idx[t+1],m.idx[t+2]);idx=Uint32Array.from(idx)}return SI.tuckUnder?.(ctx,[{...m,idx,whole:true}])}
/* In the pit of the arm a sleeve that comes down draws the cloth of the breast in with it, by more than there is between two layers of a stout sitter. Nobody sees what is worn below there: it is put well inside him. */
const sunk=ctx=>{const S=ctx.bare;for(const m of[ctx.shift,...Object.entries(ctx.parts).filter(([k])=>/^chest_/.test(k)||k==='outer_hoodie').flatMap(([,o])=>(Array.isArray(o)?o:o.meshes||[]).flat())]){if(!m?.rest||m.sunk||m.mat?.kind==='skin')continue;m.sunk=true;const p=m.p,R=m.rest;let any=false;for(let i=0;i<p.length;i+=3){const x=Math.abs(R[i]),y=R[i+1],w=smooth(.92,1.09,x)*smooth(2.25,1.95,x)*smooth(5.20,4.94,y)*smooth(3.2,3.8,y);if(w<=0)continue;const h=(S.at(p[i],p[i+1],p[i+2])+.17)*w;if(h<=0)continue;const n=S.out(p[i],p[i+1],p[i+2]);for(let c=0;c<3;c++)p[i+c]-=n[c]*h;any=true}if(any&&m.n)m.n=null}}

/* ================================================================== bands and collars
   A Table is a sheet of points: rows from the seam to the free edge, columns along the seam. It is made coarse, smoothed, and then
   given thickness, lips and ribs by sweep(). */
const outward=ctx=>{const J=ctx.fig.joints,up=unit(sub(J.head,J.neck));return p=>{const v=sub(p,J.neck);return unit(sub(v,mul(up,dot(v,up))))}}
// Which way is up along the neck from here: towards the head and in towards the neck.
const neckwards=ctx=>{const J=ctx.fig.joints,up=unit(sub(J.head,J.neck));return(q,lean=.85)=>{const t=dot(sub(q,J.neck),up),inw=sub(add(J.neck,up,t),q),l=len(inw)||1;return unit(add(up,inw,lean/l))}}
/* The outside of what is worn, with the smooth directions of the body: at the open edge of a shirt or shift the solid's own direction points
   away from that edge, and a collar that followed it would buckle. */
const calm=(ctx,S=ctx.solid)=>({at:(x,y,z)=>S.at(x,y,z),out:(x,y,z)=>{const a=ctx.bare.out(x,y,z),b=S.out(x,y,z);return unit(add(a,b,dot(a,b)>.8?.6:.12))}})
/* How far a collar can climb from each point of the seam before it meets the jaw. */
function headroom(ctx,E,cols,closed,up,most){const base=resample(E,cols,closed),U=ctx.fig.head.up;let a=base.map(p=>{let q=p,l=0;for(;l<most;l+=.05){const x=crawl(ctx.bare,q,z=>up(z,.35),1,.05,()=>.03)[0],n=ctx.bare.out(...x);if(dot(n,U)<-.52)break;q=x}return Math.max(.12,l-.05)});const mid=[...a].sort((x,y)=>x-y)[cols>>1];a=a.map(v=>Math.max(v,mid*.85));for(let t=0;t<14;t++)a=a.map((v,i)=>(v*2+a[closed?(i+cols-1)%cols:Math.max(0,i-1)]+a[closed?(i+1)%cols:Math.min(cols-1,i+1)])/4);return s=>{const x=s*(closed?cols:cols-1),i=Math.floor(x)%cols,j=closed?(i+1)%cols:Math.min(cols-1,i+1);return mix(a[i],a[j],x-Math.floor(x))}}
function table(ctx,E,{h,closed=!!E.closed,cols=closed?84:72,want,gap=()=>.03,step=.045,solid=calm(ctx),evenly=3,skip=null}){const base=resample(E,cols,closed),H=typeof h==='function'?h:()=>h,most=Math.max(...range(cols,(c,s)=>H(s))),n=Math.max(4,Math.round(most/step)),rows=[base,...range(n,()=>[])]
 base.forEach((p,c)=>{const s=c/(closed?cols:cols-1),a=base[closed?(c+cols-1)%cols:Math.max(0,c-1)],b=base[closed?(c+1)%cols:Math.min(cols-1,c+1)],t=unit(sub(b,a));crawl(solid,p,(q,m,k)=>want(q,m,k,s,t),n,H(s)/n,k=>gap(k,s),skip).forEach((q,i)=>rows[i+1].push(q))})
 even(rows,closed,evenly);return{rows,closed,n,cols,h:most,L:lengthOf(closed?[...base,base[0]]:base)}}
const tableAt=(T,s,v)=>{const N=T.rows.length-1,V=clamp(v)*N,i=Math.min(N-1,Math.floor(V)),C=T.cols,x=T.closed?s*C:s*(C-1),j=Math.floor(x),f=x-j,g=(r,k)=>T.rows[r][T.closed?((k%C)+C)%C:clamp(k,0,C-1)],line=r=>{const a=g(r,j-1),b=g(r,j),c=g(r,j+1),d=g(r,j+2);return b.map((w,k)=>.5*(2*w+(c[k]-a[k])*f+(2*a[k]-5*w+4*c[k]-d[k])*f*f+(3*w-a[k]-3*c[k]+d[k])*f*f*f))};return lerp(line(i),line(i+1),V-i)}
/* prof: the cross-section, from the seam over the outside and the lip to the inside: [place on the table 0..1 (over 1: beyond its edge), lift, share of the ribs]. */
function sweep(ctx,T,prof,{rib=null,mat=rib?.mat,per=6,slack=0,name='slack',cols,face=outward(ctx),caps=true}={}){const U0=T.L,count=rib?Math.max(8,Math.round(U0/rib.period)):0,U=rib?count*rib.period:U0,C=cols||(rib?count*per:Math.max(48,Math.round(U0/.05))),nz=ctx.noise,ph=ctx.rnd(name)()*50,S=c=>T.closed?c/C:c/(C-1),K=8
 const nor=range(C,c=>{const s=S(c),d=.6/T.cols;return range(K+1,k=>{const v=k/K,a=sub(tableAt(T,T.closed?s+d:Math.min(1,s+d),v),tableAt(T,T.closed?s-d:Math.max(0,s-d),v)),b=sub(tableAt(T,s,Math.min(1,v+.12)),tableAt(T,s,Math.max(0,v-.12))),n=unit(cross(a,b)),p=tableAt(T,s,v);return dot(n,face(p))+n[1]*.5<0?mul(n,-1):n})})
 const rows=prof.map(([v,lift,ribs=1])=>range(C,c=>{const s=S(c),x=clamp(v)*K,i=Math.min(K-1,Math.floor(x)),n=unit(lerp(nor[c][i],nor[c][i+1],x-i)),over=v-1;let p=tableAt(T,s,v);if(over>0)p=add(p,unit(sub(tableAt(T,s,1),tableAt(T,s,.88))),over*T.h);else if(v<0)p=add(p,unit(sub(p,tableAt(T,s,.12))),-v*T.h);const a=T.closed?s*TAU:s*5,z=slack?slack*(nz(2.2*Math.cos(a)+ph,2.2*Math.sin(a)+clamp(v)*1.6)-.5)*2*Math.min(1,v*2):0;return add(p,n,lift+z+(rib?ribs*rib.rise*ribWave(c/C*U,rib.period):0))}))
 const m=strip(rows,{closed:T.closed,mat,out:face,u:U});if(T.closed||!caps)return m
 // close the two ends, so that a band which stops is solid
 return SI.join(m,...[0,C-1].map(c=>{const ring=rows.map(r=>r[c]),mid=ring.reduce((a,p)=>add(a,p,1/ring.length),[0,0,0]),e=unit(sub(ring[0],rows[0][c?C-4:3]));return orient(SI.grid([ring,ring.map(()=>mid)],{mat}),[0,1],()=>e)}))}
/* A collar that stands up and falls over: shirt, polo, windcheater, knitted turn-down, shawl collar, a hood lying on the back.
   E runs from one front end round the back to the other. shape(e, side) may change stand and fall along the edge (e: 0 at the ends, .5 at the nape). */
const orient=(m,rows,face)=>{const n=SI.meshNormals(m),W=m.cols;let s=0;for(let r=rows[0];r<rows[1];r++)for(let c=0;c<W;c++){const i=r*W+c;s+=dot(at3(n,i),face(at3(m.p,i)))}if(s<0)for(let i=0;i<m.idx.length;i+=3){const t=m.idx[i+1];m.idx[i+1]=m.idx[i+2];m.idx[i+2]=t}m.n=null;return m}
function foldCollar(ctx,E,{stand=.28,fall=.42,point=.62,spread=.55,mat,thick=.03,rib=null,gap=.035,cols=90,roll=.03,flare=0,ends=.62,taper=0,slack=0,nf=9,soften=5}){const C=ctx.fig.chest,up=neckwards(ctx),out=outward(ctx),solid=calm(ctx),base=resample(E,cols,false),ns=4,rows=range(1+ns+2+nf,()=>[]),mid=base[cols>>1],sgn=dot(sub(base[0],mid),C.right)<dot(sub(base[cols-1],mid),C.right)?-1:1,nz=ctx.noise,ph=ctx.rnd('collar')()*40
 base.forEach((p,c)=>{const s=c/(cols-1),e=Math.min(s,1-s),side=(s<.5?1:-1)*sgn,front=smooth(.24,.02,e),st=stand*mix(1,ends,smooth(.18,0,e)),fl=(taper?mix(taper,fall,smooth(0,.30,e)):mix(fall,point,front**1.3))*(1+slack*3*(nz(s*9+ph,1)-.5)),tan=unit(sub(base[Math.min(cols-1,c+1)],base[Math.max(0,c-1)]));let k=0;rows[k++].push(p);let q=p;
  // The collar turns at the neck. Use the actual neck seam as the
  // guide, even above a coat where the inner shirt has its own roll.
  const lift=slack?slack*(nz(s*13+ph,4)-.35):0
  const support=ctx.bare.at(...p),U=up(p,0)
  // Over the shoulder the surface of an open coat ends abruptly.
  // Stop a projection at the edge from lifting the leaf back up.
  const clearance=Math.max(.08,support+.018),seat={out:solid.out,at:(...x)=>Math.max(solid.at(...x),ctx.bare.at(...x)-clearance)}
  for(const x of crawl(seat,q,(z,n)=>taper&&e<.3?unit(add(mul(beyond(z,n,tan),1-e/.3),up(z,.35),.3+e/.3)):up(z,.35),ns,st/ns,k=>gap+lift*k)){rows[k++].push(x);q=x}
  const o=out(q),t1=add(add(q,o,roll*.7),U,roll*.9),t2=add(add(q,o,roll*2+thick),U,roll*.5);rows[k++].push(t1);rows[k++].push(t2);
  crawl(seat,t2,(z,n)=>{const w=add(mul(up(z,0),-1),out(z),.55);if(taper&&e<.3)return unit(add(mul(beyond(z,n,tan),-(1-e/.3)),w,e/.3));return unit(add(w,C.right,side*spread*front))},nf,fl/nf,v=>gap*(1-.65*v)+thick+roll*.8*(1-v)+flare*v+lift*(1.5-v)+(slack?slack*.9*(nz(s*22+ph,v*2.2)-.5):0)).forEach(x=>rows[k++].push(x))})
 even(rows,false,soften);const m=orient(strip(rows,{mat,u:rib?Math.max(1,Math.round(lengthOf(base)/rib.period))*rib.period:null}),[ns+4,rows.length-1],p=>add(out(p),[0,1,0],.6))
 if(rib)ribs(m,rib);return{mesh:SI.thicken(m,thick),sheet:m,rows}}
// Ribs in the cloth itself, for a sheet whose u runs along the seam.
const ribs=(m,rib)=>{const n=SI.meshNormals(m);for(let i=0;i<n.length/3;i++){const h=rib.rise*ribWave(m.uv[i*2],rib.period);for(let c=0;c<3;c++)m.p[i*3+c]+=n[i*3+c]*h}m.n=null;return m}
/* Which way a flat band grows from a cut edge: in the cloth, at right angles to the edge, away from the garment. (Edges run with the cloth on their left.) */
const beyond=(q,n,t)=>cross(t,n)

/* ================================================================== small parts: stitches, buttons, zips, pockets */
const thread=(lines,{col='#ddd6c4',w=.0035,shine=.1,kind='linen',id=27,shadow=false}={})=>{const K=2,all=lines.flatMap(P=>range(P.length-1,i=>[P[i],P[i+1]])),P=new Float32Array(all.length*K*4),C=new Float32Array(all.length*4),c=SI.linear(SI.dyeCol?SI.dyeCol(col):col);all.forEach((s,i)=>{P.set([...s[0],w,...s[1],w],i*8);C.set([...c,shine],i*4)});return{P,K,col:C,mat:{kind,id},shadow}}
// A row of stitches along points, `lift` dm off the cloth.
function stitches(ctx,pts,{col='#ddd6c4',every=.036,share=.68,w=.0038,lift=.006}={}){const L=lengthOf(pts),n=Math.max(2,Math.round(L/every)),R=resample(pts,n+1),out=[];for(let i=0;i<n;i++){const a=R[i],b=lerp(R[i],R[i+1],share);out.push([a,b].map(q=>{const d=ctx.solid.at(...q);return d<lift+.004?add(q,ctx.solid.out(...q),lift+.004-d):q}))}return thread(out,{col,w})}
/* A sewn button: a turned disc with a rim, four holes and the thread, or a domed one (metal, cloth-covered, leather). */
function knob(at,n,up,r,mat,{dome=0,holes=4,threadCol='#2a2420',thick=.32}={}){const a=unit(sub(up,mul(n,dot(up,n)))),b=cross(n,a),P=dome?[[0,.95],[.35,.90],[.62,.74],[.85,.45],[1,.10],[.96,-.25]]:[[0,.52],[.42,.52],[.60,.62],[.74,.92],[.88,1],[.97,.78],[1,.30],[.96,-.2]],T=thick*r*(dome?1.5*dome:1),rows=P.map(([x,h])=>range(24,j=>{const q=j/24*TAU;return add(add(add(at,a,r*x*Math.cos(q)),b,r*x*Math.sin(q)),n,T*h)})),m=SI.grid(rows,{closed:true,mat}),N=SI.meshNormals(m);if(dot(at3(N,m.cols*2),n)<0)for(let i=0;i<m.idx.length;i+=3){const t=m.idx[i+1];m.idx[i+1]=m.idx[i+2];m.idx[i+2]=t}
 const out={mesh:m,lines:[],holes:[]};if(!dome&&holes){const o=r*.20,H=T*.60;for(const[x,y]of holes===2?[[1,0],[-1,0]]:[[1,1],[-1,1],[-1,-1],[1,-1]])out.holes.push(SI.button(add(add(add(at,a,x*o),b,y*o),n,H-.002),n,r*.085,.15,{kind:'linen',col:[.012,.010,.009],shine:0,rough:1,id:28,solid:false}));const q=(x,y)=>add(add(add(at,a,x*o),b,y*o),n,H+.006);out.lines.push([q(1,1),q(-1,-1)],[q(-1,1),q(1,-1)])}
 return out}
const metalOf=(ctx,o,d='horn',id=29)=>{const c={...(o.metal||{})};let name=c.name;if(!name&&c.col){const[r,g,b]=[1,3,5].map(i=>parseInt(c.col.slice(i,i+2),16)),l=(r+g+b)/3,sat=Math.max(r,g,b)-Math.min(r,g,b);name=sat>45&&l>110&&r>g&&g>b?'gilt':l>185?'mother-of-pearl':sat<26&&l>95?'silver':d}return ctx.fabric(name||d,{...c,id})}
/* A zip along points (top to bottom): tapes, teeth, slider and pull. apart(k) is half the gap between the two rows of teeth. */
let ZIPMAP=null
function zipMaps(col){const w=64,h=32,k=new OffscreenCanvas(w,h),x=k.getContext('2d'),b=new OffscreenCanvas(w,h),y=b.getContext('2d');x.fillStyle='#1b1a19';x.fillRect(0,0,w,h);y.fillStyle='#000';y.fillRect(0,0,w,h);x.fillStyle=col;y.fillStyle='#fff';x.fillRect(4,3,36,11);x.fillRect(24,19,36,11);y.fillRect(4,3,36,11);y.fillRect(24,19,36,11);return{map:k,bump:b}}
function zip(ctx,pts,side,{open=0,metal='#a9a69c',tape,wide=.042}={}){const out=[],mats=zipMaps(metal),teeth={kind:'metal',col:[1,1,1],...mats,tile:[wide*2,.036],depth:.008,shine:.8,rough:.35,id:30},n=p=>ctx.solid.out(...p);let rest=pts.filter((_,i)=>i>=open);
 // The tape is stiff: it runs as one smooth line on the highest points of the two edges and does not follow the gap between them.
 const even=(A,times)=>{for(let t=0;t<times;t++)A=A.map((a,i)=>i&&i<A.length-1?a.map((v,c)=>.5*v+.25*(A[i-1][c]+A[i+1][c])):a);return A};rest=even(rest,8);const out1=even(rest.map(p=>unit(add(n(p),ctx.fig.chest.front,.6))),12).map(unit),need=rest.map((p,i)=>Math.max(...[-1.5,-.8,0,.8,1.5].map(x=>-ctx.solid.at(...add(p,side(p),x*wide)))));let up=need.slice();for(let t=0;t<8;t++)up=up.map((v,i)=>Math.max(t<6?need[i]*.97:-9,(up[Math.max(0,i-1)]+2*v+up[Math.min(up.length-1,i+1)])/4));
 const lay=(p,x,l)=>{const i=rest.indexOf(p);return add(add(p,side(p),x),out1[i],up[i]+l)};out.push(orient(SI.grid(rest.map(p=>[-1,-.4,.4,1].map((x,i)=>lay(p,x*wide,i%3?.026:.018))),{mat:teeth}),[0,rest.length],n))
 const top=rest[0],N=n(lay(top,0,.03)),D=unit(sub(rest[Math.min(rest.length-1,4)],top)),X=unit(cross(D,N)),M={kind:'metal',col:SI.linear(metal),shine:.9,rough:.3,id:30},c=lay(top,0,.045),box=(o,w,h,t)=>{const P=[[-w,-h],[w,-h],[w*1.0,h],[-w*1.0,h]].map(([x,y])=>add(add(o,X,x),D,y));const f=SI.grid([[P[0],P[1]],[P[3],P[2]]],{mat:M});return SI.thicken(orient(f,[0,2],()=>N),t)};out.push(box(c,.034,.045,.035),box(add(add(c,D,.115),N,.012),.016,.075,.012));return out}
// One row of teeth along an open edge. The points run along the edge of the cloth; the teeth stand on the open side.
function zipSide(ctx,P,col){if(P.length<3)return null;const R=resample(P,Math.max(6,Math.round(lengthOf(P)/.05))),F=facing(ctx),n=p=>ctx.solid.out(...p),s=-Math.sign(F(R[R.length>>1])[0])||1,X=ctx.fig.chest.right,mat={kind:'metal',col:[1,1,1],...zipMaps(col),tile:[.05,.034],depth:.008,shine:.8,rough:.35,id:30};return orient(SI.grid(R.map(p=>[-.010,.008,.026].map(x=>{const q=add(p,X,x*s),d=ctx.solid.at(...q);return add(q,n(q),Math.max(.018-d,0))})),{mat}),[0,R.length],n)}
// A flat patch sewn on the chest: corners in standard chest coordinates (x across, y height).
function patch(ctx,rows,{mat,lift=.012,thick=.018}){const L=SI.lay(ctx,rows,{lift:()=>lift,mat}),W=L.cols,m=orient(L,[0,rows.length],()=>ctx.fig.chest.front);for(let r=0;r<m.rows;r++)for(let c=0;c<W;c++){m.uv[(r*W+c)*2]=rows[r][c][0];m.uv[(r*W+c)*2+1]=rows[r][c][1]}return SI.thicken(m,thick)}

/* ================================================================== knitted garments */
const LIP=t=>[[0,-.03,0],[.01,t*.45,.6],[.12,t],[.35,t*1.15],[.6,t*1.12],[.85,t],[.97,t*.75],[1.03,t*.3,.6],[1.04,-.005,.2],[.95,-.03,0],[.7,-.035,0]]
// A scoop bends in as soon as it leaves the shoulder. The chest
// spreads below the clavicles, so an oval cut on the standard body
// straightens as it stretches over a real one. Take the tuck in
// chest coordinates and let it run out over the next handbreadth.
function roundScoop(ctx,m,K,drop){
 const C=ctx.fig.chest,J=ctx.fig.joints.neck,R=m.rest,P=m.p
 const crown=[-1,1].map(s=>ctx.fig.near([s*.94,5.75,.24]).at[1])
 for(let i=0;i<P.length;i+=3){
  if(R[i+1]<3.8||R[i+2]<.08||Math.abs(R[i])>1.55)continue
  const p=at3(P,i/3),x=dot(sub(p,J),C.right),a=Math.abs(x)/K
  const u=clamp((crown[x>0?1:0]-p[1])/K+.09)
  const w=smooth(.08,.51,R[i+2])*smooth(3.8,4.35,R[i+1])*smooth(.26,.8,a)*smooth(1.48,1,a)
  if(!w)continue
  const q=add(p,C.right,-Math.sign(x)*K*drop*w*u*u)
  const d=ctx.bare.at(...q)
  P.set(d<.021?add(q,ctx.bare.out(...q),.021-d):q,i)
 }
 m.n=null
}
// A strip cut from the same jersey, folded over the cut and sewn
// through both layers. The small trough follows the row of stitches.
// The outer 2 mm lie on the shirt. The inside turns back under it.
function binding(ctx,E,h,K,mat,V){
 const F=facing(ctx),face=p=>ctx.bare.out(...p),right=ctx.fig.chest.right
 const T=table(ctx,E,{h,cols:192,evenly:10,solid:calm(ctx,ctx.bare),gap:u=>mix(.021,.012,u),want:(q,n,k,s,t)=>beyond(q,n,t)})
 // The turn is continuous across the collarbone. The two legs of a
 // V meet on the centre line rather than crossing one another.
 even(T.rows,T.closed,12)
 // The strip is sewn down at its outside edge. At the turn of
 // the neck the free edge rolls up and away from the shoulder.
 const roll=ctx.rnd('binding roll'),lift=[.012+.023*roll(),.012+.023*roll()]
 const phase=roll()*TAU
 for(let c=0;c<T.cols;c++){
  const a=T.rows[0][c],[x,,z]=F(a),s=x>0?1:0
  const side=smooth(.3,.62,Math.abs(x)/K)*smooth(.94,.38,z)*smooth(-.14,.28,z)
  const pull=Math.sin(phase+4*z+2*x/K)
  const out=face(a)
  for(let i=1;i<=T.n;i++){
   const k=i/T.n,b=T.rows[i][c]
   const p=lerp(a,b,1+.16*pull+.04*side)
   const rise=(.011+.006*pull+side*lift[s])*K*k*k
   T.rows[i][c]=add(p,out,rise)
  }
 }
 even(T.rows,T.closed,4)
 if(V)for(let i=1;i<=T.n;i++)T.rows[i]=T.rows[i].map((p,c)=>{
  const b=F(T.rows[0][c])[0],q=F(p)
  if(q[2]<.4||Math.abs(b)>.48||q[0]*Math.sign(b)>.003)return p
  return add(p,right,.003*Math.sign(b)-q[0])
 })
 const mm=.01*K/h
 const lip=[[-2*mm,-2],[-2*mm,.35],[-1.4*mm,.92],[-.65*mm,.97],[0,.69],[.65*mm,1.02],[.32,1.52],[.68,1.9],[1-1.6*mm,1.75],[1-.45*mm,1.26],[1,.38],[1,-.58],[1-.6*mm,-1.35],[1-1.7*mm,-1.65],[.4,-1.35],[-mm,-1.65]]
 return sweep(ctx,T,lip.map(([u,d])=>[u,d*.01*K]),{mat,face,cols:Math.max(192,Math.round(T.L/.018))})
}
// Stretch the crew band over the whole throat. Following the cut
// mesh into each hollow can put the lip behind the skin. Smooth
// along the band and distribute the lift over neighbouring stitches.
/* how far the skin around stands out before a place at the neck: X has it in threes */
const proud=SI.loop('crewProud',{X:'f64',x:'num',y:'num',z:'num',K:'num'},(X,x,y,z,K)=>{let d=0;for(let j=0;j<X.length;j+=3){const a=x-X[j],b=y-X[j+1];if(Math.abs(a)<.14&&Math.abs(b)<.10)d=Math.max(d,X[j+2]-z-(a*a+b*b)*12/K)}return d})
function crew(ctx,E,h,K,th,rib){
 const S=ctx.bare,up=neckwards(ctx),gap=(rib.plain?.027:.040)*K
 const T=table(ctx,E,{h,cols:128,solid:S,want:q=>up(q,.85),gap:()=>gap,evenly:24})
 // The final throat can stand proud of the volume the pattern was
 // fitted on. Bridge the two tendons with the band. The envelope
 // of the skin points falls off quadratically with distance.
 const C=ctx.fig.chest,J=ctx.fig.joints.neck,skin=ctx.skin,near=[]
 if(skin?.rest)for(let i=0;i<skin.p.length;i+=3){
  if(skin.rest[i+1]<4.9||skin.rest[i+1]>6.15||skin.rest[i+2]<.2||Math.abs(skin.rest[i])>1.05)continue
  const v=sub(at3(skin.p,i/3),J)
  near.push(dot(v,C.right),v[1],dot(v,C.front))
 }
 const X=Float64Array.from(near)
 for(let i=1;i<=T.n;i++){
  const row=T.rows[i],w=smooth(0,.52,i/T.n)
  const lift=[row.map(p=>{
   const v=sub(p,J),x=dot(v,C.right),z=dot(v,C.front)
   const d=z>.14*K?proud(X,x,v[1],z,K):0
   const out=S.out(...p),l=Math.max(0,gap-S.at(...p))
   return add(mul(out,l),C.front,smooth(.14,.41,z/K)*clamp(d+.014*K-l*dot(out,C.front),0,.115*K))
  })]
  even(lift,T.closed,9,0)
  T.rows[i]=row.map((p,j)=>add(p,lift[0][j],w*1.22))
 }
 // Even on plain jersey the neckband is a denser rib knit.
 // Let the turned seam darken its lower edge between the ridges.
 const lip=LIP(rib.plain?.011*K:th)
 if(!rib.plain)lip.splice(0,2,[-.12,-.008,0],[-.08,th*.54,.5],[-.02,th*.95,.8])
 const m=sweep(ctx,T,lip,{rib:rib.plain?{...rib,period:.026*K,rise:.0016*K}:rib,face:p=>S.out(...p)})
 if(rib.plain){
  m.c=new Float32Array(m.p.length)
  for(let i=0;i<m.p.length;i+=3){
   const row=Math.floor(i/(3*m.cols)),u=m.uv[2*i/3]
   const light=(row<2?.65:row===2?.82:.933)+.06*ribWave(u,.026*K)
   m.c.fill(light,i,i+3)
  }
 }
 return m
}
// Keep the normals of the whole garment over a cut, so that two pieces meet without a crease.
const finish2=solidify
/* The Bohus round yoke: soft bands of small figures in shaded colours, narrower towards the neck. Rows from the neck down; '.' ground, x o v the three yarns. */
const YOKE=(()=>{const W=12,out=[],put=(...r)=>r.forEach(q=>out.push(q.repeat(Math.ceil(W/q.length)).slice(0,W)));
 const dots=(a,b)=>put(`${b}${b}${a}${b}`,`${b}${b}${b}${b}`),waves=(a,b)=>put(...['0..0..','.0.0..','..0...'].map(r=>r.replace(/0/g,a).replace(/\./g,b))),dia=(a,b,c)=>put(...['0.........0.','.0...1...0..','..0.111.0...','...01110....','..0.111.0...','.0...1...0..','0.........0.'].map(r=>r.replace(/0/g,a).replace(/\./g,b).replace(/1/g,c))),flat=(a,n)=>{for(let i=0;i<n;i++)put(a)},tooth=(a,b)=>put(...['0...','00.0','0000'].map(r=>r.replace(/0/g,a).replace(/\./g,b)))
 flat('x',3);dots('o','x');dots('o','x');tooth('o','x');flat('o',1);dots('v','o');waves('x','o');flat('o',1);dia('v','o','x');flat('o',1);tooth('v','o');flat('v',1);dots('x','v');waves('o','v');dots('x','v');flat('v',1);dia('x','v','o');flat('v',1);dots('.','v');tooth('.','v');flat('.',2);dots('v','.');flat('.',1);waves('x','.');flat('.',2);dots('o','.');flat('.',3);dots('v','.');flat('.',4);return out})()
function yokeCloth(ctx,o,g){const c=o.cloth||{},cols=[c.col||'#67625a',c.col2||'#d6cab0',c.col3||'#7c8fa6',c.col4||'#a9766c'];return ctx.fabric('knit-chart',{chart:YOKE.join(' '),gauge:[g*10,g*12.4],col:cols[0],col2:cols[1],col3:cols[2],col4:cols[3],id:24})}

/* Thin jersey hangs from the neck and the shoulders: its edge lies on the skin there all the way round, and only from a hand's breadth on does the cloth go its own way. */
const jersey=SI.loop('jerseyNeck',{S:'solid',p:'f32 inout',pts:'f64',tx:'num',ty:'num',tz:'num',K:'num',reach:'num',gap:'num'},(S,p,pts,tx,ty,tz,K,reach,gap)=>{
 for(let i=0;i<p.length;i+=3){const a=p[i],b=p[i+1],c=p[i+2];if(Math.hypot(a-tx,b-ty,c-tz)>3*K)continue
  let d=1e9;for(let j=0;j<pts.length;j+=3){const x=pts[j]-a,y=pts[j+1]-b,z=pts[j+2]-c,v=x*x+y*y+z*z;if(v<d)d=v}
  const w=smooth(reach*K,.06*K,Math.sqrt(d));if(!w)continue;const f=S.at(a,b,c);if(f<=gap||f>.9*K)continue
  const n=S.out(a,b,c),k=-(f-gap)*w;p[i]+=n[0]*k;p[i+1]+=n[1]*k;p[i+2]+=n[2]*k}
 return 0})
const settle=(ctx,m,E,{K=1,reach=.85,gap=.022}={})=>{if(!E?.length)return;const T=ctx.fig.joints.neck,pts=new Float64Array(3*Math.ceil(E.length/2))
 for(let i=0;i<E.length;i+=2)pts.set(E[i],3*i/2)
 jersey(ctx.solid,m.p,pts,T[0],T[1],T[2],K,reach,gap);m.n=null}
function fall(ctx,o,K,E,meshes,strands,bodiceLayer,m,wideBy,weight){
 // The gathers run from the seam over the collarbone. Move the
 // binding, its stitches and both faces of the jersey together.
 // Spare cloth falls in folds from the neck binding and the seam of
 // the sleeve. The wider the shirt, the deeper those folds can be.
 const right=ctx.fig.chest.right
 const drape=weight*clamp(num(o.drape_mm,5),0,15)*.01*K*smooth(-.29,1,wideBy)
 const straight=!o.scoop&&o.neck!=='V'
 const cap=[o.shoulder_r_mm,o.shoulder_l_mm].map(v=>clamp(num(v,straight?8*weight:0),0,20)*.01)
 if(o.gather_mm>0||drape||cap[0]||cap[1]){
  const high=clamp(num(o.gather_mm,0),0,35)*.01,front=ctx.fig.chest.front
  const J=ctx.fig.joints.neck,shoulder=[-1,1].map(s=>ctx.fig.near([s*1.1,5.70,.14]).at)
  const edge=[-1,1].map(s=>Math.max(.5,...E.map(p=>s*dot(sub(p,J),right)/K)))
  // The sleeve head carries the load. One diagonal falls inwards
  // from it, another runs in from the collar along the binding.
  // Keep the cloth smooth where its weight bears on the shoulder.
  const roll=ctx.rnd('jersey folds'),sides=edge.map((e,i)=>{
   const arm=Math.max(e+.41,Math.abs(dot(sub(ctx.fig.near([(i?1:-1)*1.69,5.51,.21]).at,J),right))/K)
   const neck=.17+.32*roll(),pull=.12+.31*roll()
   const hand=roll()<.5?1:-1,load=.77+.39*roll()
   const stand=weight===1&&(o.scoop||o.neck==='V')?K*(.05+.096*roll()):0
   return {arm,neck,pull,hand,load,stand,top:new Float32Array(60).fill(-3)}
  })
  // Sample the garment before forming the folds, in 5 mm columns
  // across the chest. Bridge gaps between neighbouring vertices.
  const cloth=bodiceLayer.p
  for(let i=0;i<cloth.length;i+=3){
   if(cloth[i+1]<J[1]-2.4*K)continue
   const x=dot(sub(at3(cloth,i/3),J),right)/K,s=x>0?1:0,c=Math.round(Math.abs(x)*20)
   if(c<60)sides[s].top[c]=Math.max(sides[s].top[c],(cloth[i+1]-shoulder[s][1])/K)
  }
  for(const {top} of sides)for(let pass=0;pass<3;pass++){
   const was=top.slice()
   for(let j=1;j<59;j++)top[j]=Math.max(was[j],(was[j-1]+was[j+1])*.5)
  }
  // Stretch the yoke between two supports. Interpolate the
  // measured heights with the collar and sleeve allowances on,
  // then carry that correction down the front and back.
  for(const [i,side] of sides.entries()){
   const {top,arm,stand}=side,inside=edge[i],span=arm-inside
   const at=x=>top[Math.min(58,Math.round(20*x))]
   const neck=at(inside)+stand/K,tip=at(arm)+cap[i]/K
   side.rise=top.map((h,j)=>{
    const x=j*.05,t=clamp((x-inside)/span)
    const line=mix(neck,tip,t)
    const correction=stand?clamp(line-h,-.035,.21):clamp(line-h,-.052,.075)
    const up=mix(stand/K,correction,smooth(inside-.12,inside+.06,x))
    return mix(up,cap[i]/K,smooth(arm-.10,arm+.025,x))*smooth(.28,.02,x-arm)
   })
  }
  // Between the two shoulder points the uppermost cloth is
  // the cut of the collar. Continue the shoulder line over the
  // opening so it can fold below the neck as well.
  for(const {top} of sides)for(let j=25;j>=0;j--)
   top[j]=Math.max(top[j],top[j+1])
  // Cotton turns sharply into a crease and opens out gradually
  // across the other side. The two sides meet on a round crest.
  const ridge=(d,width)=>Math.exp(-((d/(width*(d<0?.54:1.31)))**2))
  const raise=(p,step)=>{
   for(let i=0;i<p.length;i+=step){
    if(p[i+1]<J[1]-2.4*K)continue
    const P=[p[i],p[i+1],p[i+2]],side=dot(sub(P,J),right),s=side>0?1:0
    const v=sub(P,shoulder[s]),x=Math.abs(side)/K,y=v[1]/K,z=dot(v,front)/K
    if(x>=2.6||y<=-1.65)continue
    const {arm,top,neck,pull,hand,load,rise}=sides[s],u=x-arm
    const j=Math.floor(x*20),f=x*20-j,below=mix(top[j],top[j+1],f)-y
    const height=smooth(-.93,-.03,y)*smooth(.96,.26,Math.abs(z))*smooth(.24,.54,x)
     *mix(.31,1,smooth(-.34,.14,z))
    p[i+1]+=K*height*mix(rise[j],rise[j+1],f)
    if(below*K<=.15||z<-.04)continue
    const held=smooth(.15,.265,below*K)*smooth(-.04,.28,z)*smooth(-1.65,-.79,y)
    const down=Math.max(0,.08-y+.13*z)
    // A broad fold runs down and out from the collar. The
    // shorter pull from the armhole ends where the two meet.
    const run=down-.18,collar=x-edge[s]-.04
    const fromNeck=ridge((collar-neck*run)*hand,.224)*smooth(.11,.43,x)
    const fromArm=ridge(u+.13+pull*run,.17)*smooth(.97,.44,down)
    // A crew neck holds its shape. The spare cloth falls from
    // the sleeve seam towards the chest, fanning out as it goes.
    const inset=u+.08+(.27+pull)*run
    const diagonal=ridge(inset*hand,.245+.075*down)*smooth(.04,.44,down)
    const fold=straight?load*diagonal:1.65*load*fromNeck+1.06*fromArm
    // As the sleeve comes down against the ribs the loose cloth
    // buckles at the front of the armhole. The fold broadens and
    // dies away across the chest. Let its angle follow the sleeve.
    const inside=.03-u,span=Math.max(0,inside)
    const crease=down-1.08+(.62+pull)*inside-.26*span*span+.045*hand
    const gather=ridge(crease*hand,.14+.15*span)
     +(.60+.25*hand)*ridge((crease-.19-.57*span)*hand,.11+.14*span)
    const pinch=gather*load*smooth(-.10,.19,inside)*smooth(1.07,.23,span)
    // The slack at the tip of the shoulder hangs in a softer
    // lengthwise roll. End it where the arm crowds the chest.
    const fall=ridge((inside-.19-.21*down-.35*pull)*hand,.17+.09*down)
     *smooth(.06,.64,down)*smooth(1.59,1.03,down)
    const spare=straight?.72*fall:0
    const depth=held*(smooth(.28,-.04,u)*(drape*fold+high*.32*fromNeck)
     +drape*(1.30*pinch+spare)*smooth(15,22,ctx.age))
    // A ridge stands away from the top of the shoulder as well
    // as from the chest. Let it fall vertical below the yoke.
    p[i+1]+=.24*depth*smooth(.84,.24,down)
    for(let k=0;k<3;k++)p[i+k]+=front[k]*depth
   }
  }
  for(const q of meshes)if(q?.p&&q.idx){
   raise(q.p,3)
   // As in solidify, keep the normals of the front and back faces
   // independent of the tiny walls that close the cut edges.
   q.n=SI.meshNormals(q===bodiceLayer?{p:q.p,idx:q.idx.subarray(0,m.idx.length*2)}:q)
  }
  for(const q of strands)if(q?.P)raise(q.P,4)
 }
}
SI.wear.chest_knit=(ctx,o)=>{o={...o};const g=num(o.gauge_st_cm,3),fit=clamp(num(o.fit,.4)),K=size(ctx),thick=clamp(.11/g,.012,.045)*K,soft=clamp((8-g)/4),style=o.neck||'crew',neck=num(o.neck_cm,{V:14,crew:2.5,roll:5,polo:5,zip:4,collar:4}[style]??3)*CM*K,mat=knitCloth(ctx,o,{id:24}),plain=g>=13,rib=plain?{mat,period:.06,rise:0,plain}:ribbing(ctx,o,{n:2,dense:g>=4.5?.92:1.2}),t=thick*1.6+.012,up=neckwards(ctx),band=clamp(num(o.rib_cm,plain?1.1:2.6),.8,5)*CM*K,right=ctx.fig.chest.right,slit=style==='zip'||style==='collar',U=ctx.fig.head.up,jaw=(n,k)=>k>.3&&dot(n,U)<-.12
 const seam=(style==='crew'?Math.max(.08,neck*.85-.10*K):style==='V'?band*.75:slit?.06*K:.09*K)/K
 /* somebody with a body of their own wears it down to the hips and the wrists, with ribs at the ends */const own=SI.tops&&!ctx.child&&(SI.bareChest(ctx.spec)||ctx.spec.stance)?SI.figureOf(ctx,(x,y)=>y<5.99/* a change counts for its neighbours too: up to 6.3 */,true).long:null,hemR=own&&(ctx.spec.stance?Math.max(-.12/* where the legs part a shirt has no net any more */,SI.tops.knitHem(o,true)):SI.tops.knitHem(o,false)),slR=own&&SI.tops.knitSleeve(o),hR=own&&(o.hem_cm===0?.12:clamp(num(o.hem_cm,g>=7?5:6),1,14)*CM),cR=own&&(o.sleeve==='short'?.18:clamp(num(o.cuff_cm,g>=7?5:6),1,16)*CM),extra=o.ease_cm!=null?clamp(num(o.ease_cm,12),-6,50)*CM/6.283:null,wideBy=o.ease_cm!=null?clamp(num(o.ease_cm,12),0,50)*CM:mix(2.0,.4,fit),sewn=o.sewn===true/* a shirt of jersey: hem and sleeves are turned up, not ribbed */
 const plumbHem=0;let m=bodice(ctx,{low:own?hemR-plumbHem:null,net:own,mat,ease:(mix(.10,.05,fit)+thick*.8)*K,room:(own?0:extra!=null?Math.max(0,extra-.08):mix(.20,.02,fit))*K,folds:mix(1.35,.8,fit)*K,soft,cut:o.sleeveless||o.round_yoke?null:{girth:.5+.5*wideBy,sleeve:.23+.18*wideBy,...(sewn?{lift:28}:{stiff:mix(.06,.2,soft),gap:.038+thick,lift:26})},plumb:own?{girth:Math.max(0,wideBy-.45)*K,sleeve:(sewn?.05+.065*wideBy:.03+.05*wideBy)*K,t1:slR<3?slR:1.8,folds:sewn?1:mix(.75,.35,soft),K}:null})
 if(own){m=SI.cut(m,q=>SI.tops.armOf(q)>0?slR-SI.tops.down(q):q[1]-hemR+plumbHem);if(plumbHem)m=SI.tops.level(m,hemR);if(slR===3.95){if(sewn)SI.tops.taper(own,m,K);SI.tops.wrists(ctx,own,m,K)}}
 if(style==='V'){
  const mitre=Math.atan(.62/(neck+.25)),out=clamp(num(o.out_cm,0),0,4)*CM*K
  const lift=clamp(num(o.v_raise_mm,0),0,34)*.01,rise=clamp(num(o.v_side_mm,0),0,36)*.01
  // Extend both legs of the V towards the nape. The point at the
  // centre stays put. At the back the neck net ends just above the ring.
  const depth=Math.max(-.075,neck+band*.9/Math.sin(mitre)-lift),wide=band*.45+out*.85
  const line=vLine(ctx,m,depth,{wide,rise})
  // For a straight binding, cut across the collarbone in the
  // wearer's chest frame. Continue round the neck at that height.
  const straight=clamp(num(o.v_straight,0)),F=facing(ctx)
  const tip=F(ctx.fig.near([0,5.50,.86]).at)[1]-depth
  const sd=F(ctx.fig.near([.60,5.78,.42]).at),height=Math.max(.08,sd[1]+rise-tip)
  const span=Math.abs(sd[0])+wide,grade=height/span
  m=SI.cut(m,(q,i)=>{
   const r=ringAt(q),cos=Math.cos(r.a),front=smooth(-.04,.34,cos)
   const side=Math.min(rise,mix(.19,.35,smooth(-1,0,cos)))
   const extra=out*mix(.45,1,smooth(-.9,.1,cos))*smooth(.75,.05,cos)
   const round=Math.min(r.d-seam+front*lift+side*(1-front)-extra,line(i))
   if(!straight||q[1]<4.5||Math.abs(q[0])>1.5)return round
   const [x,y,z]=F(at3(m.p,i))
   const leg=(tip+Math.min(height,Math.abs(x)*grade)-y)/Math.hypot(1,grade)
   const nape=tip+height-y-.34*clamp(z+.27)
   // Stop the two legs at the shoulder. Continuing the cutting
   // plane past the neckline slices an open slit across each arm.
   const opening=Math.max(Math.abs(x)-span,mix(nape,leg,smooth(-.04,.34,z)))
   return mix(round,opening,straight)
  })
 }
 else if(slit){const line=style==='zip'?vLine(ctx,m,.62*K,{half:.032,top:.15*K,shut:.75*K}):vLine(ctx,m,.54*K,{half:.009*K,top:.132*K,shut:0});m=SI.cut(m,(q,i)=>Math.min(ringAt(q).d-seam,line(i)))}
 else{/* low_cm: how far the neckline lies below the base of the neck in front; at the shoulders a third of that */const low=clamp(num(o.low_cm,0),0,13)*CM*K;m=SI.cut(m,low?q=>{const r=ringAt(q,low+seam>.70);const k=Math.cos(r.a);if(o.scoop){/* a wide round line, deep in front, a little way out on the shoulders, high behind */const out=clamp(num(o.out_cm,0),0,4)*CM*K,s=Math.min(.36*low,.26*K)+out*.30
   const old=r.d-seam-(k>0?s+(low-s)*k**2.2:s*(1+.45*k))
   // A deep scoop follows an oval on the front of the bodice.
   // Keep the bottom of the binding just above the shift, which
   // ends under the arms. Blend into the back over the shoulders.
   const deep=smooth(.42,.95,low)
   if(!deep)return old
   // One arc continues across the clavicle. The binding is sewn
   // inside the cut edge and takes up its own width on either side.
   const width=o.scoop_width_cm>0?Math.min(1.34,clamp(o.scoop_width_cm,13,24)*.05+band):.78+out*.44+.12*smooth(.66,1.3,low)
   // The vest ends at 4.9 in front. Raise a deep scoop enough to
   // hide its edge under the binding, allowing for the ease of
   // the two layers. Keep the sides full as the arc gets shorter.
   const drop=smooth(.56,1.30,low)
   const lift=ctx.vest?Math.max(0,1.075-(.82+.55*band))*drop:0
   const depth=mix(.81,1.075,drop)-lift
   const z=(q[1]-5.82)/depth
   // Turn in behind the shoulder, keeping the opening broad
   // over the collarbone. A low opening rounds off more slowly.
   const back=Math.min(0,(q[2]+.16)/.56)
   const power=1.86+1.6*lift
   const arc=Math.pow(Math.abs(q[0]/width)**power+Math.max(0,-z)**power,1/power)
   return mix(old,(Math.hypot(arc,back)-1)*width,deep)}return r.d-seam-low*mix(.30,1,smooth(-.6,1,k))}:q=>ringAt(q).d-seam)}
 if(o.scoop&&ctx.age>=18)roundScoop(ctx,m,K,.105*smooth(.6,1.15,o.low_cm*CM))
 // A slipover ends at the armhole.
 if(o.sleeveless)m=SI.cut(m,q=>(1.40+smooth(4.9,5.5,q[1])*.02-Math.abs(q[0]))-smooth(4.75,4.35,q[1])*.0)
 // Short sleeves end half way down the upper arm: only where the arms are then skin (SI.wear.chest_tshirt.under; for the young: short, in compose.js).
 const short=!own&&!o.sleeveless&&o.sleeve==='short'&&(ctx.age>=18||ctx.bareArms);if(short){const long=clamp(num(o.sleeve_cm,12),6,20)*CM;m=SI.cut(m,q=>{const x=Math.abs(q[0]),y=q[1];return x-1.45-Math.max(0,y-4.55)*.55-Math.max(0,4.4-y)*.45<=0?9:long-((x-1.68)*.636-(y-5.25)*.772)})}
 const hole=o.scoop||o.out_cm?q=>Math.abs(q[0])<1.42&&q[1]>3.5:q=>q[1]>5.2||Math.abs(q[0])<.6&&q[1]>3.4&&q[2]>.4;if(plain&&(style==='crew'||style==='V'))settle(ctx,m,trim(m,hole,{soft:1}),{K,...(o.scoop?{gap:.012,reach:.64}:{})});
 // Smoothing pulls a curve inside a convex shoulder. Move both
 // sides of the seam out together, before growing the binding.
 const lay=p=>{const d=ctx.bare.at(...p);return add(p,ctx.bare.out(...p),clamp(.020-d,-.05,.10))}
 const E=trim(m,hole,o.scoop?{soft:11,lay}:plain&&style==='V'?{soft:3,lay}:{soft:style==='V'||slit?1:3}),arms=o.sleeveless||short?[1,-1].map(s=>trim(m,q=>q[0]*s>(short?1.9:1.2)&&q[1]>(short?2:4),{soft:3})):[]
 if(plain&&(o.scoop||style==='V')){
  // The cut vertices follow a smooth curve but the neighbouring
  // triangles still follow the old folds. Ease the next three rows
  // into the sewn edge without shifting the edge itself.
  const fixed=new Float32Array(m.p.length/3)
  for(const i of SI.openEdges(m.idx,fixed.length))if(hole(at3(m.rest,i)))fixed[i]=1
  const w=fixed.slice()
  for(let pass=0;pass<3;pass++){
   const prev=w.slice()
   for(let i=0;i<m.idx.length;i+=3){
    const a=m.idx[i],b=m.idx[i+1],c=m.idx[i+2]
    const v=.77*Math.max(prev[a],prev[b],prev[c])
    if(v>0){w[a]=Math.max(w[a],v);w[b]=Math.max(w[b],v);w[c]=Math.max(w[c],v)}
   }
  }
  for(let i=0;i<w.length;i++)w[i]-=fixed[i]
  iron(m,w,7)
 }
 const meshes=[],wear=[],strands=[],push=(...x)=>{for(const q of x){meshes.push(q);wear.push(q)}};let ends=null,bodiceLayer=null;if(own&&sewn){strands.push(...SI.tops.sewn(ctx,own,m,o,{hem:hemR,K}))}else if(own){const q=SI.tops.banded(ctx,own,m,{hem:hemR,sl:o.sleeveless?-9:slR,h:hR,cuff:cR,rib:ribbing(ctx,{...o,gauge_st_cm:Math.min(g,3.6)},{n:g>=5?1:2,id:27}),K,loose:extra||.05});if(o.sleeveless||o.round_yoke){SI.tops.past(ctx,own,q.body);SI.tops.past(ctx,own,q.band)}m=q.body;ends=q.band}const cloth0=m;
 if(o.round_yoke){// The ring of pattern over the shoulders is knitted in the round: its rows run round the neck.
  m.n=SI.meshNormals(m);SI.worn(m);const G=yokeCloth(ctx,o,g),depth=YOKE.length/(g*12.4)-.03,unitW=12/(g*10),half=Math.max(4,Math.round(4.4*K/unitW))*unitW,body=SI.cut(m,q=>yokeAt(q).d-depth),y=SI.cut(m,q=>depth-yokeAt(q).d);for(let i=0;i<y.uv.length/2;i++){const r=yokeAt(at3(y.rest,i));y.uv[i*2]=Math.abs(r.a)/Math.PI*half;y.uv[i*2+1]=depth-r.d+.012}
  y.mat=G;onto(ctx,m);meshes.push(finish2(SI.clothUV(ctx,body),thick),finish2(y,thick))}
 else{if(o.raglan&&!o.sleeveless)m.raglan=true;const slant=m.raglan?armholes(ctx,m,true):[];m=onto(ctx,SI.clothUV(ctx,m));if(!o.sleeveless&&!own&&!sewn)covers(ctx,m);if(!o.sleeveless&&!m.raglan)sewnIn(m,K);bodiceLayer=finish(ctx,m,{thick,worn:sewn?{rub:.035,dust:.025,fade:.018}:undefined});meshes.push(bodiceLayer);if(slant.length&&!(ctx.spec.wear||[]).some(w=>/^outer_/.test(w.id)))meshes.push(...pairedStitches(ctx,slant,{mat,g,lift:thick}))}
 const coat=(ctx.spec.wear||[]).some(w=>/^outer_(?!shawl|apron|braces)/.test(w.id));if(!coat)for(const A of arms)if(A)meshes.push(sweep(ctx,table(ctx,A,{h:band*.8,cols:60,want:(q,n,k,s,tn)=>beyond(q,n,tn)}),LIP(t*.9),{rib,face:p=>unit(sub(p,ctx.fig.joints.neck))}))
 /* the band of thin jersey lies on the skin, not on the shirt */const flat=plain?{solid:calm(ctx,ctx.bare),gap:k=>mix((o.scoop||style==='V')?.029:.055,.014,smooth(0,.75,k))}:{},th=plain?t*.55:t;
 // The neck is picked up on smaller needles. A coarse jumper
 // takes a finer single rib here than at the cuffs and waist.
 const neckRib=!plain&&g<4.5&&(style==='crew'||style==='V')
  ?{...ribbing(ctx,o,{n:1,dense:1.42}),rise:.008*K}:rib
 if(plain&&(o.scoop||style==='V'))push(binding(ctx,E,band,K,mat,style==='V'))
 else if(style==='crew'&&o.scoop)push(sweep(ctx,table(ctx,E,{h:band,cols:160,want:(q,n,k,s,t)=>beyond(q,n,t)}),LIP(th),{rib}))
 else if(style==='crew')push(crew(ctx,E,Math.max(neck,.17*K),K,Math.min(th,.044*K),neckRib))
 else if(style==='V'){const F=facing(ctx),x0=E.map(p=>F(p)[0]),T=table(ctx,E,{h:band,cols:120,evenly:7,...flat,want:(q,n,k,s,tn)=>{const f=clamp(F(q)[2]-.35);return unit(add(mul(beyond(q,n,tn),.4+f),up(q,.85),.9-.8*clamp(f*2)))}})
  // the two sides meet in a mitre on the middle line
  T.rows=T.rows.map((r,i)=>r.map((p,c)=>{const b=F(T.rows[0][c])[0],q=F(p);return i&&q[2]>.4&&Math.abs(b)<.5&&q[0]*Math.sign(b)<.004?add(p,right,.004*Math.sign(b)-q[0]):p}))
  push(sweep(ctx,T,LIP(Math.min(th*.9,.042*K)),{rib:neckRib,per:8}))}
 else if(style==='roll'){const room=headroom(ctx,E,60,true,up,neck),T=table(ctx,E,{h:s=>Math.min(neck,room(s)),want:(q,n,k)=>up(q,mix(.8,.05,smooth(0,.4,k))),gap:k=>.035+.03*k,skip:jaw});push(sweep(ctx,T,[[0,-.03,0],[.01,t*.6,.6],[.10,t*1.7],[.3,t*2.3],[.55,t*2.5],[.8,t*2.3],[.95,t*1.7],[1.02,t*.8,.7],[1.03,t*.1,.3],[.95,-.02,0],[.75,-.02,0]],{rib,slack:.035*K}))}
 else if(style==='polo'){const room=headroom(ctx,E,60,true,up,neck+.1*K),T=table(ctx,E,{h:s=>Math.min(neck+.10*K,room(s)),want:(q,n,k)=>up(q,mix(.8,.0,smooth(0,.4,k))),gap:k=>.03+.02*k,skip:jaw});push(sweep(ctx,T,[[0,-.03,0],[.01,t*.6,.6],[.10,t],[.35,t]],{rib,slack:.02*K}),sweep(ctx,T,[[.72,-.018,0],[.9,-.012,.3],[1.0,t*.35,.7],[1.03,t*1.2],[1.0,t*2.1],[.88,t*2.7],[.65,t*3.0],[.42,t*3.4],[.24,t*4.0],[.17,t*3.9],[.15,t*3.1,.6],[.20,t*2.1,.2],[.3,t*1.8,0]],{rib,slack:.05*K}))}
 else if(slit){// zip neck of the 1970s, or the collar and short buttoned placket of a tennis shirt
  const F=facing(ctx),pit=F(ctx.fig.near([0,5.50,.86]).at)[1],part=splitEdge(E,q=>F(q)[2]<.35||F(q)[1]>pit-.10*K),c=foldCollar(ctx,part.top,{stand:.21*K,fall:neck*.93,point:neck*1.3+.10*K,spread:.51,ends:.50,slack:.021*K,roll:.023*K,gap:.030*K,thick:Math.max(.013,thick),mat});push(c.mesh)
  const mid=range(26,(i,k)=>{const y=mix(pit-.02,pit-(style==='zip'?1.42:1.05)*K,k),q=ctx.solid.hit(add(add(add(ctx.fig.joints.neck,right,0),[0,1,0],y),ctx.fig.chest.front,4),mul(ctx.fig.chest.front,-1),8);return q?add(q.at,q.n,.0):null}).filter(Boolean)
  if(style==='zip'){const M=o.metal?.col||'#b9b6ac',yz=pit-.60*K;meshes.push(...zip(ctx,mid.filter(p=>F(p)[1]<yz),()=>right,{metal:M}),...[part.first,part.last].map(P=>zipSide(ctx,P.filter(p=>F(p)[1]>yz-.02&&F(p)[1]<pit-.06*K),M)))}
  else if(mid.length>1){
   // The two edges of the placket part above the first fastened
   // button. Continue the fold into the front ends of the collar.
   const w=.145*K,front=ctx.fig.chest.front,b=metalOf(ctx,o,'mother-of-pearl')
   for(const side of [-1,1]){
    const rows=mid.map((p,i)=>{
     const v=i/(mid.length-1),open=smooth(.43,-.08,v)
     return range(6,(j,u)=>{
      const x=side*mix(mix(-w,.123*K,open),w+.055*K*open,u),q=add(p,right,x)
      const n=ctx.solid.out(...q),d=ctx.solid.at(...q)
      return add(q,n,clamp(((side>0?.037:.019)-open*(.007+.042*u))*K-d,-.038,.052))
     })
    })
    push(SI.thicken(orient(SI.grid(rows,{mat}),[0,mid.length],()=>front),.014*K))
   }
   for(const k of[.46,.86]){
    const p=mid[Math.round(k*(mid.length-1))],n=ctx.solid.out(...p),B=knob(add(p,n,.052*K),n,[0,1,0],.055*K,b)
    meshes.push(B.mesh,...B.holes);strands.push(thread(B.lines))
   }
  }}
 const jerseyTop=sewn&&plain&&(style==='crew'||style==='V')
 if(jerseyTop||sewn&&o.gather_mm>0||!sewn&&!coat&&!o.round_yoke&&!o.sleeveless&&['crew','V'].includes(style))
  fall(ctx,o,K,E,meshes,strands,bodiceLayer,m,wideBy,jerseyTop?1:sewn?0:.45)
 if(own){if(ends)meshes.push(finish(ctx,ends,{thick:thick*1.1}));const c={p:cloth0.p,rest:cloth0.rest};for(const q of meshes)if(q?.idx?.length){if(q.rest&&q.rest.length===q.p.length)q.close=true;else SI.tops.bound(q,c)}for(const s of strands)SI.tops.bound(s,c,4)}
 return{meshes,strands,solid:wear.length?wear.map(q=>outerSide(ctx,q)):false}}
SI.wear.chest_knit.layer=20
// The seam where the sleeve is set in, over the shoulder: one line for each side, on the outside of the cloth.
function armholes(ctx,m,raglan=false){const R=m.rest,X=m.idx,out=[],F=facing(ctx),h=(i,s)=>R[i*3]*s-1.45-Math.max(0,R[i*3+1]-4.6)*(raglan?-.70:.24);for(const s of[1,-1]){const P=[];for(let t=0;t<X.length;t+=3)for(let k=0;k<3;k++){const i=X[t+k],j=X[t+(k+1)%3];if(i>j)continue;const a=h(i,s),b=h(j,s);if(a>0===b>0)continue;const f=a/(a-b),y=mix(R[i*3+1],R[j*3+1],f),z=mix(R[i*3+2],R[j*3+2],f);if(y<4.66||R[i*3]*s<(raglan?.3:1))continue;P.push([Math.atan2(y-4.6,z-.15),lerp(at3(m.p,i),at3(m.p,j),f)])}P.sort((a,b)=>a[0]-b[0]);/* a raglan seam is two lines, in front and behind: the neck lies between them */const cut=[0];if(raglan)for(let i=1;i<P.length;i++)if(P[i][0]-P[i-1][0]>.14)cut.push(i);for(let c=0;c<cut.length;c++){const Q=P.slice(cut[c],cut[c+1]??P.length).map(p=>p[1]).filter((p,i,A)=>i%3===0);if(Q.length<10)continue;let L=resample(Q,60);for(let t=0;t<12;t++)L=L.map((p,i)=>i&&i<59?p.map((v,k)=>v*.5+(L[i-1][k]+L[i+1][k])*.25):p);out.push(L.map(p=>{const d=ctx.solid.at(...p);return add(p,ctx.solid.out(...p),.008-Math.min(0,d))}))}}return out}
/* Beside the seam of a raglan sleeve stand two whole stitches, all the way from the armpit to the neck: that is where the knitter takes in. A narrow strip of the same knitting, its stitches running along the seam. */
function pairedStitches(ctx,lines,{mat,g,lift}){const w=2/Math.round(g*10),n=ctx.fig.chest.front;return lines.map(L=>{let run=0;const P=resample(L,70),rows=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],o=ctx.solid.out(...p),t=unit(sub(b,a)),x=unit(cross(t,o));if(i)run+=Math.hypot(...sub(p,P[i-1]));return[-.5,-.25,0,.25,.5].map(e=>{const q=add(p,x,e*w),h=(Math.abs(e)>.4?-.004:e?.010:.004)+lift*.6-ctx.solid.at(...q)+.004;return[...add(q,o,h),(e+.5)*w,run]})}),m=SI.grid(rows.map(r=>r.map(q=>q.slice(0,3))),{mat});for(let r=0;r<rows.length;r++)for(let c=0;c<5;c++){const o=(r*5+c)*2;m.uv[o]=rows[r][c][3];m.uv[o+1]=rows[r][c][4]}return orient(m,[0,rows.length],i=>ctx.solid.out(...at3(m.p,i)))})}
// Divide an open edge into the part that satisfies `top` (round the neck) and the two front edges.
function splitEdge(E,top){const n=E.length;let P=E;if(E.closed){let j=0;for(let i=0;i<n;i++)if(!top(E[i]))j=i;P=[...E.slice(j),...E.slice(0,j)]}let a=0;while(a<P.length&&!top(P[a]))a++;let b=P.length-1;while(b>a&&!top(P[b]))b--;return{top:P.slice(a,b+1),first:P.slice(0,a+1),last:P.slice(b),all:P}}
/* ------------------------------------------------------------------ open fronts
   The seam of a V that shows `depth` dm of what is under it, measured on the inside of a band `band` wide. half0: half the gap below the V. */
function frontLine(ctx,m,{depth,band,half0,wide=band*.5,bow=0}){const F=facing(ctx),pit=F(ctx.fig.near([0,5.50,.86]).at),sd=F(ctx.fig.near([.60,5.78,.42]).at),sx=Math.abs(sd[0])+wide,yi=pit[1]-depth,tan=(sx-Math.max(half0,band*1.05))/(sd[1]-yi),tip=yi-Math.max(0,band*1.05-half0)/tan;return{line:vLine(ctx,m,pit[1]-tip,{half:half0,wide,bow}),tip,yi,pit:pit[1]}}
/* Points down one front edge: from the chain E (right hem, round the neck, left hem), the side s (+1 the sitter's left), at heights ys (above the neck joint). */
function onEdge(ctx,T,s,y,v){const F=facing(ctx),n=T.cols;let best=null,b=1e9;for(let c=0;c<n;c++){const q=T.rows[0][c],f=F(q);if(f[0]*s<=-.02||f[2]<.3)continue;const d=Math.abs(f[1]-y);if(d<b){b=d;best=c}}return best===null?null:tableAt(T,best/(n-1),v)}
// The part of an open edge above the hem: up one front, round the neck, down the other.
const frontEdge=(E,F,K=1)=>{const n=E.length,at=i=>E[((i%n)+n)%n];let top=0;for(let i=0;i<n;i++)if(F(E[i])[1]>F(E[top])[1])top=i;const walk=s=>{const out=[];let low=9;for(let i=1;i<n;i++){const q=at(top+s*i),f=F(q),x=Math.abs(f[0]);if(f[2]>.5&&(x>.95*K&&f[1]<-1.2*K||f[1]>low+.10))break;if(f[2]>.5)low=Math.min(low,f[1]);if(f[2]>.5&&f[1]<-.9*K&&out.length>8){const g=F(out[out.length-6]);if(x-Math.abs(g[0])>1.1*Math.abs(f[1]-g[1])&&x-Math.abs(g[0])>.03){out.length-=5;break}}out.push(q)}
 // the hem turns away from the front: leave it out
 while(out.length>8){const a=F(out[out.length-1]),b=F(out[out.length-4]);if(Math.abs(a[0]-b[0])>Math.abs(a[1]-b[1])*.8)out.pop();else break}return out};return[...walk(-1).reverse(),at(top),...walk(1)]}
const tableRow=(E,s)=>E[clamp(Math.round(s*(E.length-1)),0,E.length-1)]

// The sweatshirt is under the jacket or cardigan. Its hood, hem
// and stitching turn out over the opening and sit on the shoulders.
function belowHood(ctx){
 const h=ctx.parts.outer_hoodie,below=q=>!q?.overCollar
 const bodice=Array.isArray(h)?h.filter(below):{...h,meshes:h.meshes?.filter(below),strands:h.strands?.filter(below)}
 return SI.aside(ctx,{parts:{...ctx.parts,outer_hoodie:bodice}})
}
SI.wear.outer_cardigan=(ctx,o)=>{o={...o};const g=num(o.gauge_st_cm,3),K=size(ctx),thick=clamp(.12/g,.016,.05)*K,soft=clamp((8.5-g)/4),style=o.neck||'V',open=o.worn_open!==false,neck=clamp(num(o.neck_cm,style==='V'||style==='shawl'?16:style==='collar'?10:4),2,24)*CM*K,buttons=Math.round(num(o.buttons,5)),bd=num(o.button_d,2)*CM*.5*Math.max(.8,K),gapB=num(o.spacing_cm,7)*CM*K,band=(style==='round'&&g>=4?.24:.30)*K,mat=knitCloth(ctx,o,{id:32}),rib=ribbing(ctx,o,{n:g>=4?1:2,id:33}),t=thick*1.5+.012,up=neckwards(ctx),F=facing(ctx),right=ctx.fig.chest.right,front=ctx.fig.chest.front,r=ctx.rnd('cardigan'),over=ctx.female?-1:1
 const whole=ctx.spec.stance&&!ctx.child?SI.figureOf(ctx,(x,y)=>y<5.99/* a change counts for its neighbours too: up to 6.3 */,true).long:null;let m=bodice(ctx,{mat,ease:(.11+thick)*K,room:.17*K,folds:1.25*K,soft,...(whole?{net:whole,low:({crop:1.5,waist:1.1}[o.length]??.35)+.22}:{})})
 const hooded=ctx.parts?.outer_hoodie&&(ctx.spec.wear||[]).some(w=>w.id==='outer_hoodie'&&w.hood!=='up')
 // The front bands can only close below the point of the hood.
 const high=(!hooded||open)&&(style==='round'||style==='collar'&&neck<.5)
 const deep=high?.02:hooded&&!open?Math.max(neck,1.48*K):neck,half0=open?(.34+.22*r())*K:band*.5,L=open?{line:vLine(ctx,m,3.6*K,high?{half:half0+band*.6,top:hooded?.55*K:band*.9+.04,bow:.05}:{half:half0+band*.6,wide:band*.55,bow:.05}),yi:null}:high?{line:vLine(ctx,m,K,{half:half0,top:half0})}:frontLine(ctx,m,{depth:deep,band,half0,wide:band*(hooded?1.05:.5)}),pit=F(ctx.fig.near([0,5.50,.86]).at)[1]
 // The depth belongs at centre front. A deep opening must not cut
 // through the shoulders or enter ringAt's estimate outside the neck.
 const depth=Math.max(hooded?.39:0,high?(neck+band)*.5/K:.7*band/K),side=Math.min(.35,depth)
 m=SI.cut(m,(q,i)=>{
  const ring=ringAt(q,depth>.68)
  const front=smooth(.03,.86,q[2])*smooth(1.05,.14,Math.abs(q[0]))
  return Math.min(ring.d-mix(side,depth,front),L.line(i))
 })
 const E0=trim(m,q=>Math.abs(q[0])<1&&q[1]>3,{soft:2}),E=frontEdge(E0,F,K);m=onto(ctx,SI.clothUV(ctx,m));covers(hooded?belowHood(ctx):ctx,m);const meshes=[finish(ctx,m,{thick})],wear=[],strands=[],push=(...x)=>{for(const q of x){meshes.push(q);wear.push(q)}}
 const under=ctx.solid.clone();
 // Ribbed bands. A V neck has one long band: up one front, round the neck and down the other. On a high buttoned neck a separate neckband overlaps the front bands.
 const firstSide=Math.sign(F(E[0])[0])||1,face=p=>unit(add(outward(ctx)(p),front,.5)),flat=(P,cols,gap)=>table(ctx,P,{h:band,cols,closed:false,want:(q,n,k,s,tn)=>{const f=clamp((F(q)[2]-.30)*1.6);return unit(add(mul(beyond(q,n,tn),.4+f),up(q,.85),.9*(1-f)))},gap});let T
 const worn=q=>{meshes.push(q);SI.wearOn(ctx,outerSide(ctx,q))}
 // On an open cardigan the band can run in one piece all
 // the way round. Separate overlapping plackets when buttoned.
 if(high&&!open&&!hooded&&depth<=.55){
  const M=resample(E,260),peak=s=>{let b=-Infinity,k=s?M.length-1:0;M.forEach((p,i)=>{const f=F(p);if((i<130)!==(s===0)||f[2]<.3)return;const v=f[1]-Math.abs(f[0])*1.15;if(v>b){b=v;k=i}});return k},i0=peak(0),i1=peak(1)
  const corner=[0,1].map(j=>Math.max(...[i0,i1].map(i=>F(M[i])[0]).filter(x=>(x>0?1:0)===j).map(Math.abs),0)),ringPart=M.slice(i0,i1+1).filter(p=>{const f=F(p);return f[2]<.3||Math.abs(f[0])>corner[f[0]>0?1:0]+.05*K})
  // At a deep round opening the front corners can meet, or one
  // can be hidden under the garment below. With no separate arc
  // left, carry one continuous band from hem to hem as on a V.
  if(i0>0&&i1<M.length-1&&ringPart.length>=2){
   const sides=[M.slice(0,i0+1),M.slice(i1)],TT=sides.map((P,j)=>{const mine=j?-firstSide:firstSide,vertical=P.map(p=>p);return{side:mine,T:table(ctx,vertical,{h:band,cols:90,closed:false,solid:calm(ctx,under),want:(q,n,k,s,tn)=>unit(sub(mul(right,-mine),mul(n,-dot(right,mine>0?n:mul(n,-1))*0))),gap:()=>.03+(mine===over?t*1.35+.02:0)})}});
   for(const q of TT.sort((x,y)=>(x.side===over)-(y.side===over)))worn(sweep(ctx,q.T,LIP(t*.95),{rib,per:7,face:()=>front}))
   const byFirst=TT.find(q=>q.side===firstSide).T,byLast=TT.find(q=>q.side!==firstSide).T,
   // the neckband runs on over the tops of the front bands: past the middle on the upper side
   on=(p,sd)=>{const f=F(p),x1=sd===over?-sd*band*.5:0,n=Math.max(3,Math.round(Math.abs(f[0]-x1)/.05));return range(n,i=>{const q=under.hit(add(add(add(ctx.fig.joints.neck,right,mix(f[0],x1,(i+1)/n)),[0,1,0],f[1]-.015*K*(i+1)/n),front,4),mul(front,-1),8);return q?q.at:p})},N=[...on(ringPart[0],firstSide).reverse(),...ringPart,...on(ringPart[ringPart.length-1],-firstSide)],nb=table(ctx,N,{h:band*.95,cols:110,closed:false,solid:calm(ctx,under),want:(q,n,k,s)=>up(q,.85),gap:(k,s)=>.04+(t*1.35+.02)*smooth(.12,.0,(firstSide===over?s:1-s))});worn(sweep(ctx,nb,LIP(t*.95),{rib,per:7,face}))
   T={rows:range(byFirst.rows.length,i=>[...byFirst.rows[i],...byLast.rows[i]]),cols:byFirst.cols+byLast.cols,closed:false,h:band}}
 }
 if(!T){const topSide=s=>!open&&(s<.5?firstSide:-firstSide)===over;T=flat(E,150,(k,s)=>.03+(topSide(s)?t*1.3*smooth(pit-deep+.5,pit-deep-.05,F(tableRow(E,s))[1]):0));worn(sweep(ctx,T,LIP(t*.95),{rib,per:7,face}))}
 const topOf=(points,level)=>{
  const arc=splitEdge(points,q=>F(q)[2]<.35||F(q)[1]>level).top
  return arc.length>1?arc:points
 }
 if(style==='collar'){const top=topOf(resample(E,220),pit-.12*K);worn(foldCollar(ctx,top,{thick:thick*1.2,mat:rib.mat,rib,cols:Math.max(90,Math.round(lengthOf(top)/rib.period*5)),soften:4,stand:(hooded?.06:.30)*K,fall:(hooded?.16:.52)*K,point:(hooded?.30:.72)*K,spread:.45,roll:.04*K,gap:hooded?.012:.045}).mesh)}
 // A shawl collar is one long flap that folds outwards over the edge of the band, broad at the nape and running out in the V.
 if(style==='shawl'){const low=pit-(open?2.1*K:deep*.93),fold=topOf(range(200,(i,k)=>tableAt(T,k,1)),low).map((p,i,A)=>{const e=Math.min(i,A.length-1-i)/(A.length-1);return add(p,up(p,.1),.10*K*smooth(.18,.42,e))}),
  // A hood presses the shawl flat at the nape.
  room=s=>hooded?smooth(pit-.20*K,pit-1.10*K,F(tableRow(fold,s))[1]):1,
  S=table(ctx,fold,{h:s=>mix(band/K,.56,smooth(.0,.46,Math.min(s,1-s)))*K*mix(.08,1,room(s))/* broad at the nape, narrower all the way down the front */,cols:120,closed:false,evenly:5,want:(q,n,k,s,tn)=>{const f=clamp((F(q)[2]-.25)*1.7),o=outward(ctx)(q);return unit(add(mul(beyond(q,n,tn),-(.2+f)),add(mul(up(q,0),-1),o,.7),1-f))},gap:(k,s)=>mix(-.12*K,.05+.02*k,room(s))*mix(.1,1,smooth(.0,.10,Math.min(s,1-s)))});worn(sweep(ctx,S,[[0,-.06,0],[0,.0,0],[.04,t*.8],[.2,t*1.15],[.55,t*1.15],[.85,t],[.97,t*.75],[1.02,t*.3,.6],[1.03,-.005,.2],[.9,-.03,0]],{rib,per:6,face:p=>unit(add(outward(ctx)(p),[0,1,0],.5))}))}
 // Buttons on the lower side of the front, holes on the upper; done up, only the buttons show.
 const horn=metalOf(ctx,o,'horn',34)
 let low=pit-(open?(high?.06*K:neck):high?.02:deep+.02)
 // On a deep buttoned scoop the two front bands only meet
 // well below the throat. Start at the top of their overlap.
 if(high&&!open){
  let meet=-Infinity
  for(const p of T.rows[0]){
   const [x,y,z]=F(p)
   if(z>.3&&Math.abs(x)<band*.75)meet=Math.max(meet,y)
  }
  if(Number.isFinite(meet))low=Math.min(low,meet)
 }
 for(let i=0;i<buttons;i++){const y=low-.10*K-i*gapB;if(y<pit-3)break;const sideB=open?-over:over,q=onEdge(ctx,T,sideB,y,.5);if(q){const n=unit(add(under.out(...q),front,.35)),B=knob(add(q,n,t*1.12+rib.rise),n,[0,1,0],bd,horn,horn.kind==='metal'?{dome:.8,holes:0}:{});meshes.push(B.mesh,...B.holes);if(B.lines.length)strands.push(thread(B.lines,{col:o.cloth?.col||'#3a342c',w:.005}))}
  if(open){const h=onEdge(ctx,T,over,y,.5);if(h){const n=unit(add(under.out(...h),front,.35)),c=add(h,n,t*1.15+rib.rise+.006),a=unit(sub(right,mul(n,dot(right,n))));strands.push(thread([range(5,(j,k)=>add(c,a,(k-.5)*bd*1.9))],{col:'#0c0a09',w:.008}))}}}
 return{meshes,strands,solid:false}}
SI.wear.outer_cardigan.layer=40

/* ------------------------------------------------------------------ outer_casual
   What it is follows from the cloth, the collar and the year: denim and field jackets, windcheaters, fleeces, hooded sweatshirts, blousons with a
   knitted collar, overshirts, anoraks. closure 'none': pulled over the head, with a short slit. make: 'denim'|'windcheater'|'fleece'|'hoodie'|'blouson'|'overshirt'|'field' may be given to insist. */
const kindOf=(ctx,o,cloth)=>o.make||(cloth==='denim'?'denim':cloth==='fleece'?'fleece':o.collar==='hood'?(cloth==='shell'||cloth==='poplin'?'anorak':'hoodie'):o.collar==='rib'?'blouson':o.collar==='stand'?(o.closure==='zip'?(ctx.year>=1985?'fleece':'windcheater'):'field'):o.closure==='zip'?'windcheater':ctx.year<1985?'denim':'overshirt')
const CASUAL={tailored:{cloth:'worsted',col:'#23262c',metal:'horn'},denim:{cloth:'denim',col:'#4a5e78',stitch:'#c9893e',metal:'copper',seams:1},windcheater:{cloth:'poplin',col:'#9a8a6c',stitch:null,metal:'silver',seams:1},fleece:{cloth:'fleece',col:'#2e3338',metal:'plastic'},hoodie:{cloth:'jersey',col:'#8c8f92',metal:'silver'},blouson:{cloth:'shell',col:'#20283a',metal:'silver'},overshirt:{cloth:'twill',col:'#5e6b5a',stitch:null,metal:'horn',seams:1},field:{cloth:'twill',col:'#5e6b5a',stitch:null,metal:'plastic',seams:1},anorak:{cloth:'shell',col:'#9a3536',metal:'plastic',seams:1}}
const shade=(hex,k)=>'#'+[1,3,5].map(i=>clamp(Math.round(parseInt(hex.slice(i,i+2),16)*k),0,255).toString(16).padStart(2,'0')).join('')
SI.wear.outer_casual=(ctx,o)=>{const K=size(ctx),make=kindOf(ctx,o,o.cloth?.name),D=CASUAL[make],c={col:D.col,...(o.cloth?.name==='twill'||!o.cloth?.name&&D.cloth==='twill'?{scale:.62}:{}),...(o.cloth||{})},name=c.name||D.cloth,mat=ctx.fabric(name,{...c,id:36}),bulk=clamp(num(o.bulk,{tailored:.22,fleece:.45,hoodie:.4,anorak:.45,blouson:.45}[make]??.3)),/* the hood of a sweatshirt under it lies out over its collar, and hides it */hooded=!o.under&&make!=='hoodie'&&o.collar!=='hood'&&(ctx.parts?.outer_hoodie||null)&&(ctx.spec.wear||[]).some(w=>w.id==='outer_hoodie'&&w.hood!=='up'),collar=hooded?'none':o.collar||'shirt',closure=o.closure||'zip',open=Math.max(.15*K,num(o.open_cm,16)*CM*K)/* no depth at all would be a slit without a shape */,pockets=o.pockets??['denim','field','overshirt'].includes(make),stitch=o.stitch||D.stitch||shade(SI.dyeCol?SI.dyeCol(c.col):c.col,1.32),thick=mix(.016,.05,bulk)*(make==='fleece'?1.4:1),stiff={tailored:.5,denim:.45,windcheater:.25,overshirt:.4,field:.45,anorak:.2,blouson:.3,fleece:.9,hoodie:.75}[make],F=facing(ctx),right=ctx.fig.chest.right,front=ctx.fig.chest.front,up=neckwards(ctx),r=ctx.rnd('casual'),over=ctx.female?-1:1,plate=.16*K
 const whole=ctx.spec.stance&&!ctx.child?SI.figureOf(ctx,(x,y)=>y<5.99/* a change counts for its neighbours too: up to 6.3 */,true).long:null;let m=bodice(ctx,{mat,...(o.sleeveless?{free:9/* it is made into a vest: the sleeves under it stay as they are */}:{}),ease:mix(.10,.17,bulk)*K,room:mix(.14,.32,bulk)*K,folds:o.quilted?0:make==='anorak'?.62*K:1.12*K,soft:stiff,slack:make==='anorak'?0:.8,...(whole?{net:whole,low:({blouson:1.15,denim:1.0,windcheater:.6}[make]??.1)+.22}:{})});
 if(!o.quilted&&!o.sleeveless){
  const pressure=new Float32Array(m.p.length/3)
  for(let i=0;i<pressure.length;i++){
   const x=Math.abs(m.rest[i*3]),y=m.rest[i*3+1]
   pressure[i]=.79*smooth(.71,1.23,x)*smooth(2.44,2.01,x)*smooth(5.47,5.08,y)*smooth(3.38,4.26,y)
  }
  iron(m,pressure,make==='anorak'?35:17)
  if(make==='denim'||make==='overshirt'){
   // Take up the slack over the shoulder and carry a fold away
   // from the armhole before the yoke and pockets are placed.
   const n=SI.meshNormals(m),r=ctx.rnd('jacket sleeve'),angle=[.5+r()*.4,.5+r()*.4]
   for(let i=0;i<m.p.length;i+=3){
    const x=Math.abs(m.rest[i]),y=m.rest[i+1],z=m.rest[i+2]
    if(x<.6||y<3.6)continue
    const cap=smooth(1.54,1.93,x)*smooth(4.41,5.02,y)
    const p=at3(m.p,i/3),slack=clamp(ctx.solid.at(...p)-.035*K,0,.135*K)
    const t=1.48-x,u=(y-4.88+t*angle[m.rest[i]>0?1:0])/(.105+.15*Math.max(0,t))
    const fold=(Math.exp(-u*u)-.6*Math.exp(-((u-1.42)**2)))*smooth(-.06,.22,t)*smooth(.88,.52,t)*smooth(.25,.55,z)
    const sleeve=x-1.72+(y-5.22)*.35
    const dart=(y-4.81+.88*(x-1.56))/.115
    const drop=Math.exp(-dart*dart)*smooth(.05,.4,sleeve)*smooth(.91,.52,sleeve)*smooth(.13,.41,z)
    const h=(.066*fold+.055*drop)*K-cap*slack*.95
    for(let e=0;e<3;e++)m.p[i+e]+=n[i+e]*h
   }
   m.n=null
  }
 }
 const half0=closure==='zip'||closure==='none'?.030:plate*.5,top=(hooded?.61:mix(.20,.34,clamp(open/1.8)))*K+half0+r()*.05,pit=F(ctx.fig.near([0,5.50,.86]).at)[1];m=SI.cut(m,(()=>{const line=vLine(ctx,m,open,{half:half0,top,bow:.05*K,shut:closure==='none'?0:null});return(q,i)=>Math.min(ringAt(q).d-(hooded?.33:collar==='hood'?.10:.06),line(i))})())
 if(whole){/* and as long as it is */const to=o.length_cm?SI.skirts.at(ctx,o.length_cm):o.length==='long'?-2.9:make==='tailored'?-.75:make==='field'||make==='anorak'?-.45:.1;if(to<0)m=SI.skirts.grow(ctx,m,{to,flare:make==='tailored'?.05:.03,folds:to<-1.5?.4:.12})}
 const E0=trim(m,q=>Math.abs(q[0])<1&&q[1]>3,{soft:2}),E=frontEdge(E0,F,K);m=onto(ctx,SI.clothUV(ctx,m))
 covers(hooded?belowHood(ctx):ctx,m,o.sleeveless);const meshes=[finish(ctx,m,{thick,worn:make==='denim'?{rub:.26,dust:.10,fade:.09}:make==='fleece'?{rub:.06,dust:.10}:{rub:.08,dust:.06}})],strands=[],put=(...x)=>{for(const q of x.flat())if(q)meshes.push(q)},worn=(...x)=>{for(const q of x.flat())if(q){meshes.push(q);SI.wearOn(ctx,outerSide(ctx,q))}}
 const M=resample(E,300),parts=splitEdge(M,q=>F(q)[2]<.33||F(q)[1]>pit-.06*K),firstSide=Math.sign(F(M[0])[0])||1,edgeOf=s=>s===firstSide?parts.first:[...parts.last].reverse(),yOpen=pit-open
 const chest=(x,y,h=0)=>{const from=add(add(add(ctx.fig.joints.neck,right,x*K),[0,1,0],y),front,4),q=ctx.solid.hit(from,mul(front,-1),8);return q?add(q.at,q.n,h):null},line=(P,h=.010)=>resample(P,Math.max(4,Math.round(lengthOf(P.map(p=>[...p,0]))/.06))).map(([x,y])=>chest(x,y,h)).filter((p,i,A)=>p&&(!i||!A[i-1]||len(sub(p,A[i-1]))<.16)).filter(p=>{const f=F(p);if(f[1]<yOpen-.02)return true;const e=edgeOf(Math.sign(f[0])||1).reduce((a,q)=>{const d=Math.abs(F(q)[1]-f[1]);return d<a[0]?[d,F(q)[0]]:a},[9,0]);return Math.abs(f[0])>Math.abs(e[1])+(closure==='zip'?.03:.012)})
 const sewn=(P,o={})=>strands.push(stitches(ctx,P,{col:stitch,lift:.006,...o})),seam=P=>strands.push(thread([P],{col:shade(SI.dyeCol?SI.dyeCol(c.col):c.col,.42),w:.0045}))
 const holes=make==='fleece'?[]:armholes(ctx,m);for(const Q of holes){seam(Q);if(D.stitch)for(const d of[.022,.055])sewn(Q.map(p=>add(p,right,-Math.sign(F(p)[0])*d)))}
 /* the front edges */
 if(closure==='zip'){const tape=[1,-1].map(s=>edgeOf(s).filter(p=>F(p)[1]>yOpen-.02&&F(p)[1]<pit-.03*K)),metal=o.metal?.col||(ctx.year>=1985?'#4a4b4d':'#a9a69c');put(tape.map(P=>zipSide(ctx,P,metal)));const mid=range(34,(i,k)=>chest(0,mix(yOpen,yOpen-2.1*K,k))).filter(Boolean);if(mid.length>4)put(zip(ctx,mid,()=>right,{metal,wide:.036}));if(D.stitch||D.seams||make==='hoodie'||make==='anorak')for(const s of[1,-1])for(const d of make==='hoodie'?[.05]:[.045,.10]){const P=edgeOf(s).map(p=>add(p,right,s*d));sewn(P,{every:.045})}}
 else if(closure!=='none'){// a buttoned front: the upper side ends in a sewn-down placket, the lower one lies under it
  for(const s of[-over,over]){const edge=edgeOf(s).filter(p=>F(p)[1]<pit+.02);if(edge.length<2)continue/* the collar beneath leaves nothing of this side */;const P=resample(edge,64),rows=P.map(p=>[-.02,.33,.66,1].map((x,i)=>{const closed=F(p)[1]<yOpen,q=add(p,right,s*(closed?mix(-plate*.96,.02,x):mix(-.004,plate*.98,x))),d=ctx.solid.at(...q);return add(q,ctx.solid.out(...q),(s===over&&closed?.030:.014)-d)})),L=orient(SI.grid(rows,{mat}),[0,rows.length],()=>front);for(let i=0;i<L.uv.length/2;i++){L.uv[i*2]=[0,.05,.1,.15][i%4];L.uv[i*2+1]=F(at3(L.p,i))[1]}worn(SI.thicken(L,.022));if(D.stitch||D.seams)for(const x of[.14,.86])sewn(rows.map(q=>lerp(q[0],q[3],x)),{every:.04})}}
 /* seams, yoke, pockets */
 if(D.seams){const yokeY=pit-.62*K;for(const s of[1,-1]){const Y=line([[s*.16,yokeY-.02],[s*.8,yokeY+.02],[s*1.36,yokeY+.05]]).filter(p=>{const f=F(p);return holes.every(Q=>{const e=Q.reduce((b,q)=>{const g=F(q);return g[0]*s>0&&g[2]>.2&&Math.abs(g[1]-f[1])<b[0]?[Math.abs(g[1]-f[1]),Math.abs(g[0])]:b},[.2,9]);return Math.abs(f[0])<e[1]-.01})});if(make!=='overshirt'&&make!=='anorak'&&Y.length>3){seam(Y);sewn(Y.map(p=>add(p,[0,1,0],.022)));if(make==='denim')sewn(Y.map(p=>add(p,[0,1,0],.06)))}
   if(make==='denim')for(const x of[[.50,.66],[.98,.80]]){const V=line([[s*x[0],yokeY-.55*K],[s*x[1],yokeY-2.4*K]]);if(V.length>3){seam(V);sewn(V.map(p=>add(p,right,.02)));sewn(V.map(p=>add(p,right,-.02)))}}
   if(pockets){
    // Leave room for the open front and its button band. The
    // flap, stitching and button have to move out together.
    const extra=clamp((open/K-1.3)*.125,0,.19),px=s*(.76+extra),w=.38-.2*extra,y0=yokeY-(make==='denim'?.03:.42*K),std=y=>5.89+(y)/ctx.vy,sc=K/ctx.scale,point=make==='denim'?.12:make==='field'?.10:.0,rows=(h0,h1,p)=>range(7,(i,k)=>range(9,(j,u)=>{const x=(u*2-1)*w;return[(px+x)*sc,std(y0-(mix(h0,h1,k)+p*k*(1-Math.abs(u*2-1)))*K)]}));
    if(make!=='denim')put(patch(ctx,rows(.04,1.05,.06),{mat,lift:.016}));const flap=patch(ctx,rows(0,make==='overshirt'?.10:.30,point),{mat,lift:.034});worn(flap);const edge=(h,p,i=.035)=>line(range(9,(j,u)=>{const x=(u*2-1)*(w-i);return[px+x,y0-(h-i+p*(1-Math.abs(u*2-1)))*K]}),.044);if(make!=='overshirt'){sewn(edge(.30,point),{lift:.01});sewn(edge(.04,0,.0),{lift:.01});const q=chest(px,y0-(.30+point-.10)*K);if(q&&closure!=='zip'||q&&make==='denim'){const n=ctx.solid.out(...q),b=metalOf(ctx,o,closure==='snaps'?'silver':D.metal,37),B=knob(add(q,n,.006),n,[0,1,0],.07*K,b,b.kind==='metal'?{dome:.7,holes:0}:{thick:.3});put(B.mesh,B.holes);if(B.lines.length)strands.push(thread(B.lines,{col:stitch,w:.005}))}}else{const U=line([[px-w+.03,y0-.03*K],[px-w+.03,y0-1.0*K],[px+w-.03,y0-1.0*K],[px+w-.03,y0-.03*K]],.024);sewn(U)}}}}
  /* the buttons */
 if(closure!=='zip'&&closure!=='none'){const b=metalOf(ctx,o,make==='anorak'?'plastic':closure==='snaps'?'silver':D.metal,37),shank=b.kind==='metal',n0=Math.round(num(o.buttons,6)),gap=(make==='denim'?.85:.95)*K;for(let i=0;i<n0+2;i++){const y=pit-.14*K-i*gap;if(y<pit-3.2)break;const shut=y<yOpen-.05,e=edgeOf(shut?over:-over),q=e.reduce((a,p)=>Math.abs(F(p)[1]-y)<Math.abs(F(a)[1]-y)?p:a,e[0]),s=shut?over:-over,at=add(q,right,shut?-over*plate*.45:s*plate*.48),n=unit(add(ctx.solid.out(...at),front,.6)),d=ctx.solid.at(...at),B=knob(add(at,n,(shank?.008:.022)-Math.min(0,d)),n,[0,1,0],(shank?.085:.075)*Math.max(.8,K),b,shank?{dome:.7,holes:0}:{thick:.3});put(B.mesh,B.holes);if(B.lines.length)strands.push(thread(B.lines,{col:stitch,w:.005}))}}
 /* the collar */
 const T=resample(parts.top,200);
 if(collar==='shirt'){const f=foldCollar(ctx,T,{stand:(make==='windcheater'?.24:.28)*K,fall:(ctx.year>=1968&&ctx.year<1982?.58:.48)*K,point:(ctx.year>=1968&&ctx.year<1982?.95:make==='windcheater'?.74:.70)*K,spread:mix(.5,1.0,clamp(open/2)),thick:.018,mat,roll:.014,gap:.024,slack:.009,soften:ctx.child?9:6});worn(f.mesh);if(D.stitch||D.seams){
   // Put the thread directly on the turned-down leaf. Probing the
   // solid from here can find the inner shirt or the stand.
   const R=f.rows,n=R.length,C=R[0].length,normals=SI.meshNormals(f.sheet)
   const tip=(i,j)=>add(R[j][i],at3(normals,j*C+i),.005*K)
   const hem=range(C-2,i=>lerp(tip(i+1,n-1),tip(i+1,n-2),.75))
   const rim=[...range(n-8,k=>tip(1,7+k)),...hem,...range(n-8,k=>tip(C-2,n-2-k))]
   const count=Math.max(2,Math.round(lengthOf(rim)/(.036*K))),L=resample(rim,count+1)
   strands.push(thread(range(count,i=>[L[i],lerp(L[i],L[i+1],.68)]),{col:stitch,w:.0038*K}))
  }}
 else if(collar==='lapel'){/* the collar of a tailored coat as a whole figure shows it (stance.js): one flap turned over the edge, from the button up one side, round the neck and down the other, broad on the breast, with a notch where the collar ends */
  const L=resample(splitEdge(M,q=>F(q)[2]<.33||F(q)[1]>yOpen+.04*K).top,220),notch=pit-.42*K,wide=clamp(num(o.lapel_cm,8),4,13)*CM*K,h=p=>{const f=F(p),y=f[1];if(f[2]<.33||y>pit+.02)return .50*K;const up_=smooth(yOpen+.02,yOpen+.55*open,y),l=wide*up_,c=smooth(notch-.05*K,notch+.06*K,y);return mix(l,.52*K,c)*(1-.42*Math.exp(-(((y-notch)/(.05*K))**2)))},hs=L.map(h),TT=table(ctx,L,{h:s=>hs[clamp(Math.round(s*(hs.length-1)),0,hs.length-1)],cols:150,closed:false,want:(q,n,k,s,tn)=>{const f=clamp((F(q)[2]-.25)*1.7),o=outward(ctx)(q),x=Math.sign(F(q)[0])||1;return unit(add(add(mul(right,x*1.0*f),[0,1,0],.10*f),add(mul(up(q,0),-1),o,.7),1-f))},gap:(k,s)=>.04+.02*k});worn(orient(sweep(ctx,TT,[[0,-.05,0],[0,.0,0],[.03,.03],[.2,.05],[.55,.05],[.9,.045],[1.0,.03,.6],[1.02,-.005,.2],[.9,-.02,0]],{mat,caps:false}),[2,6],p=>unit(add(outward(ctx)(p),[0,1,0],.5))))}
 else if(collar==='rib'){const rib=ribbing(ctx,{gauge_st_cm:4,cloth:{col:o.trim?.col||shade(SI.dyeCol?SI.dyeCol(c.col):c.col,.9)}},{n:1,id:38}),TT=table(ctx,T,{h:.42*K,cols:100,closed:false,evenly:5,want:q=>up(q,.45),gap:k=>.035+.03*k});worn(sweep(ctx,TT,LIP(.05),{rib,per:6}))}
 else if(collar==='stand'){const TT=table(ctx,T,{h:.55*K,cols:100,closed:false,evenly:6,want:(q,n,k,s)=>{const e=Math.min(s,1-s),side=Math.sign(F(q)[0])||1;return unit(add(up(q,.22),right,side*.75*smooth(.16,.0,e)*clamp(open/1.2)))},gap:k=>.04+.05*k}),th=Math.max(.03,thick*1.1);worn(sweep(ctx,TT,[[0,-.03],[.02,th*.6],[.12,th],[.5,th*1.15],[.88,th],[.98,th*.7],[1.02,th*.1],[1.0,-th*.3],[.8,-th*.4],[.3,-th*.4]],{mat,slack:make==='fleece'?.03*K:.015*K}));if(closure==='zip'){const n=TT.rows.length,col=o.metal?.col||(ctx.year>=1985?'#4a4b4d':'#a9a69c');for(const j of[0,TT.cols-1]){const P=range(n,i=>add(TT.rows[i][j],outward(ctx)(TT.rows[i][j]),th*.6));put(zipSide(ctx,P,col))}}}
 else if(collar==='hood'){
  // A lowered hood hangs from its neck seam. The crown falls
  // behind the nape, the lining doubles back on the shoulders
  // and a narrow turned hem carries the drawstring.
  const jersey=make==='hoodie',shell=name==='shell',O=outward(ctx)
  const lapels=jersey&&o.under&&(ctx.spec.wear||[]).some(w=>w.id==='outer_lapel_coat'||w.id==='outer_leather_jacket'&&(w.make||'biker')==='biker')
  const rand=ctx.rnd('hood'),phase=rand()*TAU,tilt=(rand()-.5)*.16
  const C=151,B=resample(T,C),Y=[0,1,0],loft=jersey?.74:.81
  // Out from the seam and up, in dm. Only the free lip is rolled.
  // A lightweight hood collapses into a single roll. Keep the
  // separate folds of a padded hood.
  const section=jersey||make==='anorak'?[[0,0],[.07,.018],[.15,.026],[.22,.025],[.29,.032],[.335,.053],[.35,.087],[.34,.12],[.305,.146],[.24,.161],[.18,.167],[.126,.177],[.095,.197],[.073,.225],[.047,.232],[.029,.212],[.035,.188]]:[[0,0],[.09,.025],[.24,.05],[.34,.075],[.385,.12],[.36,.16],[.27,.18],[.16,.155],[.13,.185],[.19,.25],[.265,.28],[.29,.34],[.24,.39],[.16,.41],[.08,.40],[.055,.375],[.04,.36]]
  const rows=section.map(()=>[]),crossing=jersey&&closure==='none'?[1,-1].map(s=>chest(s*.062,yOpen-.084*K,.012*K)):null
  for(let i=0;i<C;i++){
   const p=B[i],s=i/(C-1),e=Math.min(s,1-s),side=s<.5?firstSide:-firstSide
   const rear=smooth(.21,.46,e),full=smooth(0,.23,e),dir=O(p)
   const loose=.93+.13*Math.sin(13*s+phase)+.12*Math.sin(22*s-phase)
   const bunch=Math.sin(21*s+phase)*.045+Math.sin(39*s+phase)*.02
   // The folded jersey settles back under its own weight. Leave
   // room at the jacket seam, then tuck the lip towards the nape.
   const cover=o.under?.16:0
   const settle=jersey ? (o.under ? 1 : .45)*smooth(.09,.24,e)*smooth(.5,.32,e) : 0
   for(let j=0;j<section.length;j++){
    const [x,y]=section[j],t=j/(section.length-1)
    const reach=K*(x*(.31+.78*full)*loose+.13*rear*t+.49*rear*Math.sin(Math.PI*t)+cover*smooth(.018,.12,e))
    const rise=K*(y*(.28+.61*full)*loft+t*((jersey?.54:1)*(tilt*side+bunch)*full+.063*(1-full))-.58*rear*Math.sin(Math.PI*t))
    let q=add(add(p,dir,reach),Y,rise+cover*K*smooth(.018,.12,e)*smooth(0,.35,t)*(1.12-.63*rear))
    if(lapels){
     // The nape is under the coat's collar. Let the hood run
     // down inside it before reaching the shoulder point.
     const tuck=K*smooth(ctx.parts.neck_scarf?.135:.18,.28,e)*smooth(0,.4,t)
     q=add(add(q,right,-side*.22*tuck),Y,-.185*tuck)
     const lap=smooth(.03,.13,e)*smooth(.33,.19,e)*smooth(0,.64,t)
     q=add(add(q,right,-side*.17*K*lap),front,.065*K*lap)
    }
    const weight=settle*smooth(0,.27,t)*.68
    q=add(add(add(q,right,-side*weight*K*(.11+.42*x)),Y,-weight*K*(.18+.40*y)),front,.065*weight*K)
    // A pullover's hood closes in a crossover at the foot of
    // the opening. On a jacket each end is sewn to a placket.
    const end=smooth(lapels?.185:.155,0,e)
    if(crossing){
     const base=crossing[side>0?1:0]
     if(base){
      // Tuck the two short ends into the neck seam, one over the other.
      const toe=add(add(base,Y,.045*K*t),front,K*(.016*t+(side===1?.026:0)))
      q=lerp(q,toe,end)
     }
    }else{
     q=add(q,right,side*end*.041*t*K)
     q=add(q,Y,-end*.058*K*t)
    }
    const d=ctx.solid.at(...q)
    if(d<.018)q=add(q,ctx.solid.out(...q),.018-d)
    rows[j].push(q)
   }
  }
  even(rows,false,4)
  const lining=orient(strip(rows,{mat}),[1,4],()=>Y)
  const hood=SI.thicken(lining,(shell?.011:.019)*K)
  const edge=rows[rows.length-1],cordRow=rows[12]
  const hem=SI.tube(edge,.013*K,{sides:7,mat})
  const line=stitches(ctx,cordRow,{col:shade(SI.dyeCol?SI.dyeCol(c.col):c.col,.81),lift:.003,w:.0027})
  if(o.under){
   hem.overCollar=line.overCollar=true
   put({...hood,sunk:true,overCollar:true})
  }else worn(hood)
  put(hem);strands.push(line)
  if(!o.under&&(make==='hoodie'||make==='anorak')){
   const col=SI.dyeCol?SI.dyeCol(c.col):c.col
   const cord=ctx.fabric('jersey',{col:o.trim?.col||shade(col,jersey?1.23:.73),id:39})
   const tip=ctx.fabric('jersey',{col:shade(col,.59),id:37,rough:.56})
   const hole=closure==='none'?13:5
   for(const i of [hole,C-1-hole]){
    const a=cordRow[i],side=Math.sign(F(a)[0])||1,n=unit(add(front,right,side*.35))
    const eye=add(a,n,.023),L=K*(.94+rand()*.46),bow=(rand()-.5)*.25
    // Let the cord hang across hollows. The chest only pushes
    // it forward where cloth actually touches it.
    const P=range(36,(j,t)=>{
     const x=side*(.10*t+bow*Math.sin(4*t)+.038*Math.sin(7*t))
     let q=add(add(add(eye,Y,-L*t),right,K*x),front,.065*Math.sin(t*Math.PI)-.14*t)
     const h=ctx.solid.hit(add(q,front,2),mul(front,-1),4)
     if(h)q=add(q,front,smooth(0,.14,t)*Math.max(0,dot(sub(h.at,q),front)+.025))
     return q
    })
    for(let k=0;k<10;k++)for(let j=1;j<P.length-1;j++){
     const d=dot(sub(lerp(P[j-1],P[j+1],.5),P[j]),front)
     P[j]=add(P[j],front,Math.max(-.0005,d*.83))
    }
    const w=K*(jersey?.018:.012)
    put(SI.tube(P,w,{sides:8,mat:cord}),SI.tube(P.slice(-4),w*1.1,{sides:8,mat:tip}))
    put(SI.button(eye,n,w*1.85,.32,tip))
   }
  }
 }
 return{meshes,strands,solid:false}}
SI.wear.outer_casual.layer=40

/* ================================================================== small metalwork */
// Turned round an axis n: prof = [[radius, height], ...]; sx, sy stretch it across and up.
function lathe(at,n,up,prof,mat,{sx=1,sy=1,segs=28,old=0}={}){const b=unit(sub(up,mul(n,dot(up,n)))),a=cross(b,n),m=orient(SI.grid(prof.map(([r,h])=>range(segs,j=>{const q=j/segs*TAU;return add(add(add(at,a,r*sx*Math.cos(q)),b,r*sy*Math.sin(q)),n,h)})),{closed:true,mat}),[0,prof.length],p=>add(sub(p,at),n,.02));return old?patina(m,prof.map(p=>p[1]),old*prof[prof.length-2][0]):m}
// Old metal is dark in its hollows: it is what makes relief readable at the size of a brooch. h: height of each row, k: the depth that counts as deep.
function patina(m,h,k){m.c=new Float32Array(m.p.length);for(let r=0;r<m.rows;r++){const d=((h[Math.max(0,r-1)]+h[Math.min(h.length-1,r+1)])/2-h[r])/(k||1),v=r===0||r===m.rows-1?1:mix(1.06,.22,smooth(0,1,d));for(let c=0;c<m.cols;c++)m.c.fill(v,(r*m.cols+c)*3,(r*m.cols+c)*3+3)}return m}
const inFrame=(at,n,up)=>{const b=unit(sub(up,mul(n,dot(up,n)))),a=cross(b,n);return(x,y,z=0)=>add(add(add(at,a,x),b,y),n,z)}
// Many small balls or links as one mesh, for beads, granules and chains.
function many(shape,list,mat){const V=shape.p.length/3,p=new Float32Array(list.length*V*3),uv=new Float32Array(list.length*V*2),idx=new Uint32Array(list.length*shape.idx.length);list.forEach((f,k)=>{for(let i=0;i<V;i++){p.set(f(at3(shape.p,i)),(k*V+i)*3);uv[(k*V+i)*2]=shape.uv[i*2]+k*.37;uv[(k*V+i)*2+1]=shape.uv[i*2+1]}for(let i=0;i<shape.idx.length;i++)idx[k*shape.idx.length+i]=shape.idx[i]+k*V});return{p,uv,idx,mat}}
const BALL=(()=>{const rows=range(8,i=>{const q=i/7*Math.PI;return range(12,j=>[Math.sin(q)*Math.cos(j/12*TAU),Math.cos(q),Math.sin(q)*Math.sin(j/12*TAU)])});return orient(SI.grid(rows,{closed:true}),[1,6],p=>p)})()
const LINK=(()=>{const rows=range(6,i=>range(14,j=>{const q=j/14*TAU,w=i/6*TAU,r=1+.30*Math.cos(w);return[Math.cos(q)*r*.62,Math.sin(q)*r,.30*Math.sin(w)]}));rows.push(rows[0]);return orient(SI.grid(rows,{closed:true}),[0,1],p=>sub(p,mul(unit([p[0],p[1],0]),.9)))})()
const balls=(pts,r,mat)=>many(BALL,pts.map((c,i)=>q=>add(c,q,typeof r==='function'?r(i):r)),mat)
/* A chain along points: links of `len`, lying alternately turned, as a curb chain does. */
function chain(ctx,P,{len:l=.036,mat,turn=.62}){const L=lengthOf(P),n=Math.max(2,Math.round(L/(l*1.30))),R=resample(P,n+1);return many(LINK,range(n,i=>{const a=R[i],b=R[i+1],c=lerp(a,b,.5),t=unit(sub(b,a)),o=ctx.solid.out(...c),s=unit(cross(t,o)),nn=cross(s,t),k=i%2?turn:-turn,u=add(mul(s,Math.cos(k)),nn,Math.sin(k)),v=add(mul(s,-Math.sin(k)),nn,Math.cos(k));return q=>add(add(add(c,u,q[0]*l),t,q[1]*l),v,q[2]*l)}),mat)}
// A hanging leaf or spoon, slightly hollow. dir is where it hangs.
function leaf(top,dir,n,l,w,mat,hollow=.25){const s=unit(cross(dir,n)),out=unit(cross(s,dir)),rows=range(7,(i,k)=>{const h=Math.sin(Math.min(1,k*1.06)**.75*Math.PI)**.8*w*.5+.004;return range(5,(j,u)=>{const x=u*2-1;return add(add(add(top,dir,l*k),s,x*h),out,.008+w*hollow*(x*x-.5)*Math.sin(k*Math.PI))})});return SI.thicken(orient(SI.grid(rows,{mat}),[1,6],()=>out),.006)}
const metal=(ctx,o,d,id=45)=>{const c=o.metal||{};return ctx.fabric(c.name||(c.col?(()=>{const[r,g,b]=[1,3,5].map(i=>parseInt(c.col.slice(i,i+2),16));return r-b>30?'gilt':'silver'})():d),{...c,id})}
// The outside of everything worn, straight in front of the chest: x to the sitter's left and y up from the pit of the neck, in dm of an adult.
function onChest(ctx){const K=size(ctx),J=ctx.fig.joints.neck,C=ctx.fig.chest,pit=dot(sub(ctx.fig.near([0,5.50,.86]).at,J),[0,1,0]);return(x,y,h=0)=>{const from=add(add(add(J,C.right,x*K),[0,1,0],pit+y*K),C.front,4),q=ctx.solid.hit(from,mul(C.front,-1),8);if(!q)return null;const e=.07,f=(a,b)=>ctx.solid.hit(add(add(from,C.right,a),[0,1,0],b),mul(C.front,-1),8)?.at,l=f(-e,0),r=f(e,0),u=f(0,e),d=f(0,-e);let n=q.n;if(l&&r&&u&&d){n=unit(cross(sub(r,l),sub(u,d)));if(dot(n,C.front)<0)n=mul(n,-1)}return{at:add(q.at,n,h),n}}}

/* ------------------------------------------------------------------ extra_brooch */
// The highest place of a closed kerchief in the middle of the front, in the measure of onChest; null when there is none or it hangs open or knotted.
function kerchiefTop(ctx){const o=ctx.parts?.neck_shoulder_kerchief,w=(ctx.spec.wear||[]).find(q=>q.id==='neck_shoulder_kerchief');if(!o||/knotted|hanging|pinned/.test(o.held||w?.arrange||''))return null;const K=size(ctx),F=facing(ctx),pit=F(ctx.fig.near([0,5.50,.86]).at)[1];let top=-9;for(const m of(Array.isArray(o)?o:o.meshes||[]).flat())if(m)for(let i=0;i<m.p.length;i+=3){const f=F(at3(m.p,i));if(Math.abs(f[0])<.05*K&&f[2]>.40&&f[1]>top)top=f[1]}return top>-9?(top-pit)/K:null}
SI.wear.extra_brooch=(ctx,o)=>{const K=size(ctx),kind=o.kind||'disc',d=num(o.d_cm,3)*CM*Math.max(.8,K),R=d/2,place=o.place||'throat',rows=Math.round(clamp(num(o.row,1),1,3)),r=ctx.rnd('brooch'),up=[0,1,0],at=onChest(ctx),meshes=[],strands=[],drops=Math.round(num(o.drops,0)),region=String(ctx.spec.region||'')
 const[x0,y0]={throat:[0,-.06],collar:[0,-.10],kerchief:[0,-.55],lapel:[.82,-.98],breast:[.72,-.75]}[place]||[0,-.06],ker=/throat|collar|kerchief/.test(place)?kerchiefTop(ctx):null,/* a kerchief that closes at the throat covers the shirt: then the brooch holds the kerchief itself together */edge=ker??(/throat|collar/.test(place)?dressEdge(ctx):null),/* pinned on the cloth, a finger's breadth under the edge; under the small ring that already closes the shirt */y1=ker!==null?ker-.05-R*(kind==='bar'?.3:.95)/K:edge!==null?Math.min(y0,edge-.12-R*(kind==='bar'?.25:.85)/K):(ctx.spec.wear||[]).some(w=>w.id==='neck_linen_band'&&w.closure==='brooch')&&place==='throat'?y0-.20-R/K:y0,put=(...m)=>meshes.push(...m.flat().filter(Boolean))
 const M=metal(ctx,o,kind==='ring'&&!drops||kind==='heart'||kind==='disc'&&!drops&&ctx.year<1850?'silver':kind==='lozenge'||drops||kind==='oval'||kind==='bar'?'gilt':'silver',45)
 for(let k=0;k<rows;k++){const q=at(x0,y1-k*(d*1.22)/K);if(!q)continue;const n=unit(add(q.n,ctx.fig.chest.front,.35)),tilt=(r()-.5)*.14,/* never sunk in the folds: the real cloth decides, not the coarse measure of space */up2=ker!==null&&SI.neck?(f=>Math.max(...[[0,0],[-.6,0],[.6,0],[0,.6],[0,-.6]].map(([a,b])=>f(add(add(q.at,ctx.fig.chest.right,a*R),up,b*R),.006))))(SI.neck.over(ctx)):0,c=add(add(q.at,ctx.fig.chest.front,Math.max(0,up2)),n,up2>0?.012:.028),U=SI.rotate(up,n,tilt),P=inFrame(c,n,U)
  const hang=(count,rad,l,w,from=-.95,to=.95)=>{for(let i=0;i<count;i++){const a=-Math.PI/2+mix(from,to,count>1?i/(count-1):.5)*1.45,p=P(Math.cos(a)*rad,Math.sin(a)*rad,.012),s=at(0,0)&&ctx.solid.out(...p),dir=unit(add([0,-1,0],[r()-.5,0,r()-.5],.16)),t=sub(dir,mul(s,dot(dir,s))),ring=SI.tube(range(9,j=>add(add(p,unit(t),.012+.012*Math.cos(j/8*TAU)),cross(unit(t),s),.012*Math.sin(j/8*TAU))),.0035,{sides:5,mat:M});put(ring,leaf(add(add(p,unit(t),.022),s,.008),unit(add(unit(t),s,.10)),s,l,w,M))}}
  if(kind==='ring'){// an open ring, a little flattened, with the tongue across it and the cloth drawn up through the middle
   const w=R*.17;put(lathe(c,n,U,range(11,i=>{const a=i/10*TAU;return[R-w+w*Math.cos(a),w*.75*Math.sin(a)+w*.4]}),M,{segs:44}));const g=range(Math.round(R*70)&~1,j=>{const a=j/(Math.round(R*70)&~1)*TAU;return P(Math.cos(a)*(R-w),Math.sin(a)*(R-w),w*1.12)});if(d>.28)put(balls(g,w*.26,M));const e=R*1.02;put(SI.tube([P(-e,R*.05,w*1.3),P(-e*.4,R*.02,w*1.25),P(e*.5,-R*.02,w*1.35),P(e*1.03,-R*.04,w*1.5)],t=>mix(.013,.007,t)*Math.max(1,d/.3),{sides:7,mat:M}),balls([P(-e,R*.05,w*1.3)],w*.8,M));if(drops)hang(drops,R*.98,d*.36,d*.20)}
  else if(kind==='disc'){const dome=place==='kerchief'||drops||d>.33;if(dome){// filigree: a domed plate with a boss, rings of granules and small bosses round it
    const f=ctx.fabric(M.name==='silver'?'filigree':'filigree',{col:M.name==='silver'?'#b9b7ae':(o.metal?.col||'#c3a251'),id:45});put(lathe(c,n,U,[[0,.32],[.16,.31],[.24,.24],[.30,.15],[.52,.20],[.70,.15],[.80,.07],[.88,.10],[.96,.08],[1,.02],[.98,-.05]].map(([a,b])=>[a*R,b*R]),f,{segs:40,old:.07}));const seven=drops>6?8:6,ring=(cnt,rad,h,s)=>put(balls(range(cnt,i=>{const a=(i+.5)/cnt*TAU;return P(Math.cos(a)*rad*R,Math.sin(a)*rad*R,h*R)}),s*R,M));ring(seven,.55,.20,.11);ring(Math.round(22+d*20),.92,.10,.045);ring(12,.30,.18,.035);if(drops)hang(drops,R*.94,d*.34,d*.19)}
   else{const plain=ctx.year<1700;put(lathe(c,n,U,(plain?[[0,.30],[.5,.26],[.85,.12],[1,.02],[.97,-.06]]:[[0,.34],[.18,.32],[.27,.20],[.34,.17],[.62,.22],[.72,.17],[.76,.12],[.84,.16],[.95,.13],[1,.03],[.97,-.05]]).map(([a,b])=>[a*R,b*R]),M,{segs:36,old:.06}));if(!plain)put(balls(range(26,i=>{const a=i/26*TAU;return P(Math.cos(a)*R*.86,Math.sin(a)*R*.86,R*.15)}),R*.05,M),balls(range(7,i=>{const a=i/7*TAU;return P(Math.cos(a)*R*.50,Math.sin(a)*R*.50,R*.20)}),R*.085,M))}}
  else if(kind==='heart'){// heart-shaped band with a small crown and hanging leaves
   const H=range(48,j=>{const t=j/48*TAU,x=.92*Math.sin(t)**3,y=.78*Math.cos(t)-.30*Math.cos(2*t)-.12*Math.cos(3*t)-.05*Math.cos(4*t)+.05;return P(x*R*.86,y*R*.86+R*.05,.02)});put(SI.tube([...H,H[0]],R*.10,{sides:9,mat:M}),SI.tube([P(-R*.8,R*.18,.045),P(0,R*.14,.05),P(R*.8,R*.10,.05)],.009,{sides:6,mat:M}));for(const[x,h]of[[-.24,.30],[0,.42],[.24,.30]])put(leaf(P(x*R*.8,R*(.72+h),.03),unit(sub(P(0,0),P(0,1))),n,R*h*1.05,R*.26,M));put(balls([P(-R*.2,R*1.06,.035),P(0,R*1.18,.035),P(R*.2,R*1.06,.035)],R*.06,M));hang(drops||5,R*.80,d*.24,d*.16,-.62,.62)}
  else if(kind==='lozenge'){// the Faroese plate: a square on its corner, embossed, with leaves from three corners
   const g=ctx.fabric('gilt',{col:o.metal?.col||'#b8954a',id:45}),rowsL=[[0,.30],[.26,.27],[.31,.10],[.36,.10],[.42,.22],[.60,.22],[.66,.08],[.71,.08],[.78,.17],[.94,.15],[1,.02],[.98,-.05]],m=orient(SI.grid(rowsL.map(([a,h])=>range(48,j=>{const t=j/48*4,s=Math.floor(t),f=t-s,C4=[[1,0],[0,1.12],[-1,0],[0,-1.12]],p=lerp(C4[s%4],C4[(s+1)%4],f),bul=1+.05*Math.sin(f*Math.PI);return P(p[0]*a*R*bul,p[1]*a*R*bul,h*R)})),{closed:true,mat:g}),[0,rowsL.length],()=>n);patina(m,rowsL.map(q=>q[1]),.06);put(m,balls([[0,.62],[.52,0],[-.52,0],[0,-.62],[0,0],[.28,.33],[-.28,.33],[.28,-.33],[-.28,-.33]].map(([x,y])=>P(x*R,y*R,R*(x||y?.20:.30))),i=>R*(i<5?.13:.07),g));const N=drops||9,each=Math.max(1,Math.round(N/3));for(const[x,y]of[[-1,0],[1,0],[0,-1.12]])for(let i=0;i<each;i++){const p=P(x*R*.97+(i-(each-1)/2)*R*.20*(x?0:1),y*R-(x?Math.abs(i)*R*.10:0),.01),s=ctx.solid.out(...p),t=unit(sub([0,-1,0],mul(s,-s[1])));put(leaf(add(p,s,.012+.006*i),unit(add(t,s,.08+.05*i)),s,d*.24,d*.13,g))}}
  else if(kind==='oval'){// a framed oval: garnet glass, jet, a cameo or plaited hair under glass, by year and chance; wider than high
   const y=ctx.year,pick=r(),what=o.stone||(y<1860?(pick<.4?'hair':pick<.75?'garnet':'jet'):y<1900?(pick<.3?'jet':pick<.55?'cameo':pick<.8?'garnet':'onyx'):y<1940?(pick<.35?'cameo':pick<.6?'garnet':pick<.8?'blue':'gold'):pick<.4?'cameo':pick<.7?'blue':'gold'),sx=1,sy=.76,frame=what==='jet'||what==='onyx'?(r()<.5?M:ctx.fabric('jet',{id:45})):M;put(lathe(c,n,U,[[.70,.06],[.72,.15],[.78,.20],[.86,.20],[.93,.14],[1,.05],[.97,-.05]].map(([a,b])=>[a*R,b*R*1.1]),frame,{sx,sy,segs:44,old:.06}),balls(range(34,i=>{const a=i/34*TAU;return P(Math.cos(a)*R*.91,Math.sin(a)*R*sy*.91,R*.17)}),R*.045,frame));
    const stone={garnet:{kind:'glass',col:SI.linear('#6a1a24'),shine:1,rough:.16},jet:{kind:'glass',col:[.012,.011,.012],shine:1,rough:.14},onyx:{kind:'glass',col:[.02,.02,.025],shine:1,rough:.12},blue:{kind:'glass',col:SI.linear('#5f7d9c'),shine:1,rough:.16},gold:{...M},cameo:{kind:'horn',col:SI.linear('#b5705a'),shine:.4,rough:.4},hair:{kind:'silk',col:SI.linear('#6a4c30'),shine:.5,rough:.3}}[what];put(lathe(c,n,U,[[0,.27],[.25,.26],[.48,.21],[.64,.13],[.74,.05]].map(([a,b])=>[a*R,b*R]),{...stone,id:46},{sx,sy,segs:36}));
    if(what==='cameo'){const w={kind:'horn',col:SI.linear('#efe3d2'),shine:.3,rough:.5,id:47},z=.25*R;put(lathe(P(.02*R,.10*R,z*.92),n,U,[[0,.12],[.7,.08],[1,0]].map(([a,b])=>[a*R*.20,b*R]),w,{sx:.85,segs:16}),lathe(P(-.05*R,-.22*R,z*.80),n,U,[[0,.10],[.7,.07],[1,0]].map(([a,b])=>[a*R*.30,b*R]),w,{sx:1.05,sy:.62,segs:16}),lathe(P(-.12*R,.20*R,z*.85),n,U,[[0,.12],[.7,.08],[1,0]].map(([a,b])=>[a*R*.14,b*R]),w,{segs:14}))}
    if(what==='hair')put(...[-1,1].map(s=>SI.tube(range(26,(i,k)=>P((k*2-1)*R*.58,s*R*.12*Math.sin(k*18),R*(.25-.10*(k*2-1)**2))),R*.05,{sides:6,mat:{kind:'silk',col:SI.linear(s>0?'#7d5b3a':'#4d3622'),shine:.4,rough:.4,id:47}})))}
  else if(kind==='bar'){const L=d/2,h=.030*K;put(SI.tube(range(13,(i,k)=>P((k*2-1)*L,0,.012+.008*(1-(k*2-1)**2))),t=>h*(.55+.45*Math.sin(t*Math.PI)**.5),{sides:9,mat:M}),balls([P(-L,0,.012),P(L,0,.012)],h*.8,M));const st=r();put(lathe(P(0,0,.02),n,U,[[0,.045],[.6,.040],[1,.012],[1.12,.0]].map(([a,b])=>[a*.038,b]),{kind:'glass',col:SI.linear(st<.4?'#e8e0cf':st<.7?'#6a1a24':'#4f6a80'),shine:1,rough:.15,id:46},{segs:18}),balls(range(4,i=>P([-.62,-.34,.34,.62][i]*L,0,.03)),.016,st<.4?{kind:'horn',col:SI.linear('#efe7d6'),shine:.6,rough:.25,id:46}:M))}
  else if(kind==='badge'){const e=o.trim?.col||['#8c2f30','#28476a','#d8d4c6'][Math.floor(r()*3)];put(lathe(c,n,U,[[0,.10],[.80,.10],[.84,.16],[.94,.16],[1,.06],[.98,-.05]].map(([a,b])=>[a*R,b*R]),M,{segs:32}),lathe(P(0,0,.004),n,U,[[0,.12],[.5,.12],[.79,.10]].map(([a,b])=>[a*R,b*R]),{kind:'glass',col:SI.linear(e),shine:.8,rough:.25,id:46},{segs:30}))}
  else if(kind==='sprig'){// myrtle or a small flower: two or three twigs of paired leaves, buds, a pin's worth of ribbon
   const g=i=>({kind:'leather',col:SI.linear(['#3a4f35','#4a5f3f','#2f452b'][i%3]),shine:.35,rough:.45,id:46}),white={kind:'silk',col:SI.linear('#f1ece0'),shine:.15,rough:.6,id:47},twigs=3;for(let j=0;j<twigs;j++){const a0=Math.PI/2+(j-1)*.36+(r()-.5)*.15-.2,l=d*(j===1?1:.76),stem=range(8,(i,k)=>P(Math.cos(a0+k*.2*(j-1))*l*(k-.35),Math.sin(a0+k*.2*(j-1))*l*(k-.35),.02+.05*k+.012*j));put(SI.tube(stem,.0065,{sides:5,mat:g(2)}));for(let i=3;i<8;i++)for(const s of[1,-1]){if(r()<.12)continue;const p=stem[i],t=unit(sub(stem[Math.min(7,i+1)],stem[i-1])),side=unit(cross(n,t)),dir=unit(add(add(mul(t,.8),side,s*.9),n,.15+.3*r()));put(leaf(p,dir,n,d*(.165+.05*r()),d*.068,g(i+j),.35))}if(ctx.year<1965||j===1){const tip=stem[7];put(balls([tip,add(tip,n,.02)],d*.035,white));for(let q=0;q<5;q++){const a=q/5*TAU+j,f=inFrame(add(tip,n,.012),n,U);put(leaf(f(0,0,.0),unit(sub(f(Math.cos(a),Math.sin(a),.35),f(0,0,0))),n,d*.095,d*.075,white,.5))}}}}
 }return{meshes,strands,solid:false}}
SI.wear.extra_brooch.layer=70

/* ------------------------------------------------------------------ extra_necklace
   The string lies round the neck and hangs in front on whatever is worn. drop_cm is how far its lowest point lies below the pit of the neck. */
/* The measure of space is too coarse for the folds of a kerchief or the ribbon on a bodice: lift a line until it lies on the real cloth, evenly, so that it bridges the hollows. */
/* A string has weight: it is let go from where it was drawn, slides down from the neck over what is worn, and comes to rest. It is as long as it takes for its lowest point to come to low. */
const swings=SI.loop('necklaceHang',{S:'solid',P:'f64 inout',A:'f64',V:'f64 room',B:'f64 raw',n:'int',steps:'int',g:'num',h:'num'},(S,P,A,V,B,n,steps,g,h)=>{/* A: up (3), front (3), the neck behind (3), how low, how long each step */let l=A[10];for(let t=0;t<steps;t++){for(let i=0;i<n;i++)for(let e=0;e<3;e++){const o=i*3+e;B[o]=P[o];P[o]+=V[o]*.9-A[e]*g}
  for(let r=0;r<8;r++){for(let z=0;z<n;z++){const i=r%2===0?z:n-1-z,a=i*3,b=(i+1)%n*3,x=P[a]-P[b],y=P[a+1]-P[b+1],w=P[a+2]-P[b+2],d=Math.max(1e-6,Math.sqrt(x*x+y*y+w*w)),f=(d-l)/d*.5;P[a]-=x*f;P[a+1]-=y*f;P[a+2]-=w*f;P[b]+=x*f;P[b+1]+=y*f;P[b+2]+=w*f}
   for(let i=0;i<n;i++){const o=i*3,d=S.at(P[o],P[o+1],P[o+2]);if(d<h){const u=S.out(P[o],P[o+1],P[o+2]),k=Math.min(h-d,.1);for(let e=0;e<3;e++){P[o+e]+=u[e]*k;P[o+e]+=(B[o+e]+u[e]*k-P[o+e])*.05}}}
   /* behind, it lies in the nape */P[0]+=(A[6]-P[0])*.5;P[1]+=(A[7]-P[1])*.5;P[2]+=(A[8]-P[2])*.5}
  let low=99;for(let i=0;i<n;i++){const o=i*3;if((P[o]-A[6])*A[3]+(P[o+1]-A[7])*A[4]+(P[o+2]-A[8])*A[5]>.4)low=Math.min(low,P[o]*A[0]+P[o+1]*A[1]+P[o+2]*A[2])}
  l*=1+clamp((low-A[9])/(l*n)*.5,-.02,.02);for(let i=0;i<n*3;i++)V[i]=clamp(P[i]-B[i],-.05,.05)}return l})
const hangs=(ctx,P,F,low,h,nape)=>{const n=150,Q=resample([...P,P[0]],n+1).slice(0,-1);let k=0,b=9;Q.forEach((p,i)=>{const d=len(sub(p,nape));if(d<b){b=d;k=i}});const X=new Float64Array(n*3),o=F([0,0,0]),up=[0,1,2].map(e=>F([0,1,2].map(i=>+(i===e)))[1]-o[1]),front=[0,1,2].map(e=>F([0,1,2].map(i=>+(i===e)))[2]-o[2]);for(let i=0;i<n;i++)X.set(Q[(i+k)%n],i*3);const L=lengthOf([...Q,Q[0]])*.8;swings(ctx.solid,X,Float64Array.from([...up,...front,...nape,low-o[1],L/n]),n*3,n*3,n,140,.0035,h);return Array.from({length:n},(_,i)=>[X[i*3],X[i*3+1],X[i*3+2]])}
/* What it falls on is the cloth one sees: a knitted one stands out by its thickness. */
const seen=(ctx,low)=>{const S=ctx.solid.clone(),c=Object.create(ctx);c.solid=S;for(const[k,o]of Object.entries(ctx.parts))if(/^(chest|outer)_/.test(k))for(const m of(Array.isArray(o)?o:o.meshes||[]).flat())if(m?.idx&&m.rest){const R=m.rest,I=m.idx,n=m.n||=SI.meshNormals(m),idx=[];for(let t=0;t<I.length;t+=3){const a=I[t]*3;if(R[a+1]>low&&R[a+1]<6.3&&Math.abs(R[a])<1.3){const o=ctx.solid.out(m.p[a],m.p[a+1],m.p[a+2]);/* its outer side */if(o[0]*n[a]+o[1]*n[a+1]+o[2]*n[a+2]>.1)idx.push(I[t],I[t+1],I[t+2])}}if(idx.length)SI.wearOn(c,part(m,idx))}return c}
const part=(m,idx)=>{const n=m.n||SI.meshNormals(m),to=new Int32Array(m.p.length/3).fill(-1),p=[],q=[],I=new Uint32Array(idx.length);for(let k=0;k<idx.length;k++){const i=idx[k];if(to[i]<0){to[i]=p.length/3;p.push(m.p[i*3],m.p[i*3+1],m.p[i*3+2]);q.push(n[i*3],n[i*3+1],n[i*3+2])}I[k]=to[i]}return{p:new Float32Array(p),n:new Float32Array(q),idx:I,fine:true}}
/* The measure of space is coarse at the edge of a collar: there a bead would sink into the step. Each point is set on the cloth itself: straight down onto the triangles of what is worn, and up again by h. Neighbours rise with it, so that the string stays a string. */
const onCloth=(ctx,P,h)=>{const C=.14,key=(x,y,z)=>(Math.floor(x/C)+500)*1e6+(Math.floor(y/C)+500)*1e3+Math.floor(z/C)+500,want=new Set,cells=new Map;for(const p of P)for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)for(let c=-2;c<3;c++)want.add(key(p[0]+a*C,p[1]+b*C,p[2]+c*C));
 for(const[k,o]of Object.entries(ctx.parts))if(/^(chest|outer)_/.test(k))for(const m of(Array.isArray(o)?o:o.meshes||[]).flat())if(m?.idx)for(let t=0;t<m.idx.length;t+=3){const a=m.idx[t]*3,b=m.idx[t+1]*3,c=m.idx[t+2]*3,p=m.p,g=key((p[a]+p[b]+p[c])/3,(p[a+1]+p[b+1]+p[c+1])/3,(p[a+2]+p[b+2]+p[c+2])/3);if(want.has(g)){let l=cells.get(g);if(!l)cells.set(g,l=[]);l.push(m.p,a/3,b/3,c/3)}}
 const out=p=>(ctx.bare||ctx.solid).out(...p),R=.45,rise=p=>{const[u0,u1,u2]=out(p),p0=p[0],p1=p[1],p2=p[2],o0=p0+u0*R,o1=p1+u1*R,o2=p2+u2*R;let best=-9;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)for(let k=-2;k<3;k++){const l=cells.get(key(p0+i*C,p1+j*C,p2+k*C));if(l)for(let t=0;t<l.length;t+=4){/* a triangle A, A+e, A+f met by the line from o along u */const P=l[t],a=l[t+1]*3,A0=P[a],A1=P[a+1],A2=P[a+2],g0=A0-p0,g1=A1-p1,g2=A2-p2,v=g0*u0+g1*u1+g2*u2;if(g0*g0+g1*g1+g2*g2-v*v>.03)continue;
  const b=l[t+2]*3,c=l[t+3]*3,e0=P[b]-A0,e1=P[b+1]-A1,e2=P[b+2]-A2,f0=P[c]-A0,f1=P[c+1]-A1,f2=P[c+2]-A2,q0=u1*f2-u2*f1,q1=u2*f0-u0*f2,q2=u0*f1-u1*f0,d=e0*q0+e1*q1+e2*q2;if(Math.abs(d)<1e-9)continue;const s0=o0-A0,s1=o1-A1,s2=o2-A2,x=(s0*q0+s1*q1+s2*q2)/d;if(x<0||x>1)continue;const r0=s1*e2-s2*e1,r1=s2*e0-s0*e2,r2=s0*e1-s1*e0,y=(u0*r0+u1*r1+u2*r2)/d;if(y<0||x+y>1)continue;const w=(f0*r0+f1*r1+f2*r2)/d;if(w<=0&&w>-R-h)best=Math.max(best,R+w)}}return best+h},n=P.length,sunk=P.map(p=>rise(p)>h*.5);if(!sunk.some(v=>v))return P;
 let Q=P;for(let t=0;t<3;t++){Q=Q.map(p=>{const l=rise(p);return l>0?add(p,out(p),l):p});if(t<2)Q=Q.map((p,i)=>[-2,-1,0,1,2].some(k=>sunk[(i+k+n)%n])?p.map((v,e)=>v*.5+(Q[(i+1)%n][e]+Q[(i+n-1)%n][e])*.25):p)}return Q}
function string(ctx0,drop,{sag=2,h=.02,n=120,narrow=1,gap=.012}={}){const ctx=seen(ctx0,5.2-drop/size(ctx0)*1.1);const F=facing(ctx),K=size(ctx),at=onChest(ctx),J=ctx.fig.joints.neck,back=range(41,(i,k)=>{const a=mix(1.25,TAU-1.25,k),y=5.97-.10*Math.abs(Math.cos(a))*(Math.cos(a)>0?1:0)-.02;return ctx.round(a>Math.PI?a-TAU:a,y,h).at}),pit=F(ctx.fig.near([0,5.50,.86]).at)[1],A=F(back[40]),B=F(back[0]),front=range(61,(i,k)=>{const x=mix(A[0],B[0],k),u=(k*2-1),top=mix(A[1],B[1],k),low=pit-drop,y=low+(top-low)*Math.abs(u)**sag,q=at(x/K*narrow+0*(1-narrow),(y-pit)/K,h);return q?q.at:null}).filter(Boolean);
 let P=hangs(ctx,[...back.slice(1,-1),...front.slice(1,-1)],F,pit-drop,h+gap,back[20]);const N=P.length,even=()=>{P=P.map((p,i)=>{const a=P[(i+N-1)%N],b=P[(i+1)%N];return p.map((v,k)=>v*.5+(a[k]+b[k])*.25)})};for(let t=0;t<12;t++){even();even();P=P.map(p=>{const d=ctx.solid.at(...p)-h-gap;return d<0?add(p,ctx.solid.out(...p),-d*.7):p})}const E=onCloth(ctx0,resample([...P,P[0]],n+1).slice(0,-1),h);let low=0,best=1e9;/* what hangs from it hangs in the middle, also from a string that runs level */E.forEach((p,i)=>{const v=p[1]+.3*Math.abs(F(p)[0]);if(v<best&&F(p)[2]>.3){best=v;low=i}});return{P:E,low,closed:[...E,E[0]]}}
/* Beads are chosen to be seen against the dress. When the given colour drowns in it, the nearest one of the same years that does not is taken. */
const BEADS=[[1700,['#7a2f2a','#c9a24a','#2f2a2a']],[1870,['#1d1a1c','#b06a2c','#8a2f2c','#3f5f82','#d9cdb4']],[1935,['#a8743a','#17151a','#9c4034','#2f5f5a','#cfc2a8']],[9999,['#e8e2d2','#2f4a6a','#8a2f2c','#c98a3a','#1d1a1c']]]
function standsOut(ctx,col,year){const c=SI.ask(()=>[...(ctx.spec.wear||[])].reverse().find(w=>/^(chest_|outer_)/.test(w.id)&&w.cloth?.col)?.cloth.col);if(!c||!/^#/.test(c))return col;const hex=v=>SI.dyeCol&&!/^#/.test(v)?SI.dyeCol(v):v,lab=h=>{const[r,g,b]=SI.linear(hex(h)),l=Math.cbrt(.4122*r+.5363*g+.0514*b),m=Math.cbrt(.2119*r+.6807*g+.1074*b),s=Math.cbrt(.0883*r+.2817*g+.63*b);return[.2105*l+.7936*m-.0041*s,1.978*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s]},d=(a,b)=>{const p=lab(a),q=lab(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};if(d(col,c)>=.15)return col;const L=BEADS.find(q=>year<q[0])[1];return L.filter(x=>d(x,c)>=.18).sort((a,b)=>d(a,col)-d(b,col))[0]||L.slice().sort((a,b)=>d(b,c)-d(a,c))[0]}
// The upper edge of the dress in the middle of the front, in the measure of onChest; null when linen, a collar or a tie closes the neck.
function dressEdge(ctx){if(Object.keys(ctx.parts).some(k=>/^neck_(?!clergy)/.test(k)&&k!=='neck_falling_collar'))return null;const K=size(ctx),F=facing(ctx),pit=F(ctx.fig.near([0,5.50,.86]).at)[1];let top=-9;for(const[k,o]of Object.entries(ctx.parts))if(/^chest_/.test(k))for(const m of(Array.isArray(o)?o:o.meshes||[]).flat())if(m)for(let i=0;i<m.p.length;i+=3){const f=F(at3(m.p,i));if(Math.abs(f[0])<.07*K&&f[2]>.45&&f[1]>top)top=f[1]}return top>-9?(top-pit)/K:null}
SI.wear.extra_necklace=(ctx,o)=>{const K=size(ctx),kind=o.kind||'beads',S=Math.round(clamp(num(o.strands,1),1,4)),drop=underKerchief(o,ctx)?-.30*K/* close round the neck, above the edge of the kerchief */:num(o.drop_cm,3)*CM*K,bd=num(o.bead_d,.7)*CM*Math.max(.8,K),r=ctx.rnd('necklace'),meshes=[],strands=[],year=ctx.year,gold=metal(ctx,o,year<1500||year>1990&&r()<.4?'silver':'gilt',48),put=(...m)=>meshes.push(...m.flat().filter(Boolean))
 const beadCol=o.cloth?.col||(year<1700?['#7a2f2a','#c9a24a','#2f2a2a']:year<1870?['#1d1a1c','#b06a2c','#8a2f2c','#3f5f82']:year<1920?['#17151a','#8a2f2c','#c98a3a']:year<1935?['#c98a3a','#2f6f6a','#17151a','#b04a3a']:['#8a2f2c','#e8e2d2','#2f4a6a'])[Math.floor(r()*(year<1920&&year>=1700?3:3))],glassy={kind:'glass',col:SI.linear(kind==='beads'&&o.cloth?.name==='jet'?'#3a3940'/* jet stays black, also on black: its polish shows it */:kind==='beads'?standsOut(ctx,beadCol,year):beadCol),shine:.9,rough:.22,id:48},pearl={kind:'horn',col:SI.linear(o.cloth?.col||'#ece4d4'),shine:.7,rough:.28,id:48}
 if(kind==='beads'||kind==='pearls'){for(let s=0;s<S;s++){const d=drop+s*bd*1.55+(S>1?0:0),L0=string(ctx,d,{sag:drop>.9?1.7:2.1,h:bd*.5+.004,n:200}),len0=lengthOf(L0.closed),n=Math.round(len0/(bd*1.04)),Q=resample(L0.closed,n+1).slice(0,-1),graded=kind==='pearls'?year<1990:r()<.5,ys=Q.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys);put(balls(Q,i=>bd*.5*(graded?mix(1.14,.80,(ys[i]-lo)/(hi-lo||1)):1)*(kind==='beads'?.97+.06*r():1),kind==='pearls'?pearl:glassy))}}
 else if(kind==='gold_loops'){for(let s=0;s<Math.max(1,S);s++){const L=string(ctx,drop*(.62+.38*(s+1)/Math.max(1,S)),{sag:1.8,h:.045});put(chain(ctx,L.closed,{len:.066*K,mat:gold}))}}
 else if(kind==='cord'){const L=string(ctx,drop,{sag:2,h:.012}),col=o.cloth?.col||'#1b181a';put(orient(SI.grid([0,1].map(v=>L.closed.map(p=>add(p,unit(sub([0,1,0],mul(ctx.solid.out(...p),ctx.solid.out(...p)[1]))),(v-.5)*Math.max(.035,bd*1.6)))),{mat:ctx.fabric('velvet',{col,id:48})}),[0,2],p=>ctx.solid.out(...p)));const p=L.P[L.low],n=unit(add(ctx.solid.out(...p),ctx.fig.chest.front,.5));if(year>1500)put(lathe(add(p,n,.008),n,[0,1,0],[[0,.030],[.018,.028],[.03,.014],[.036,.0]],gold,{segs:18}),leaf(add(add(p,[0,-1,0],.03),n,.012),[0,-1,0],n,.10*K,.055*K,gold))}
 else{// a fine chain with a cross, a locket or a pendant
  const width=o.width_mm>0?clamp(o.width_mm,.3,6)/100:0,long=drop>.9*K,L=string(ctx,drop,{sag:kind==='chain'?(long?1.7:2.1):long?1.25:1.55,h:width?width*.5+.003:.012,gap:width&&width<.017?.002:.012})
  // Fine links at this scale merge into a single wire. A full link
  // is 2 × .62 × 1.30 times the radius used in chain().
  if(width&&width<.017)put(SI.tube(L.closed.slice(0,-1),width*.5,{closed:true,mat:gold,sides:7}))
  else put(chain(ctx,L.closed,{len:width?width/1.612:kind==='chain'?Math.max(.024,bd*.75):Math.max(.020,Math.min(.03,bd*.62)),mat:gold}));const p=L.P[L.low],s=ctx.solid.out(...p),n=unit(add(s,ctx.fig.chest.front,.6)),P=inFrame(add(p,n,.012),n,[0,1,0]);
  if(kind!=='chain')put(SI.tube(range(11,i=>P(.014*Math.cos(i/10*TAU),-.016+.016*Math.sin(i/10*TAU),.004)),.004,{sides:5,mat:gold}));
  if(kind==='cross'){const h=.24*K,w=.15*K,t=.022*K;for(const[a,b]of[[[0,-.03],[0,-.03-h]],[[-w/2,-.03-h*.33],[w/2,-.03-h*.33]]])put(barOf([P(a[0],a[1],.008),P((a[0]+b[0])/2,(a[1]+b[1])/2,.012),P(b[0],b[1],.008)],t,t*.55,n,gold))}
  else if(kind==='pendant'){const y=ctx.year,big=long&&y>1960;if(big){const c=P(0,-.03-.20*K,.012),what=r();put(lathe(c,n,[0,1,0],(what<.5?[[0,.03],[.10,.03],[.13,.05],[.17,.05],[.20,.02],[.19,-.01]]:[[.09,.0],[.10,.03],[.15,.04],[.20,.02],[.19,-.01]]).map(([a,b])=>[a*K,b*K]),what<.75?gold:ctx.fabric('silver',{id:48}),{segs:36}));if(what<.5)put(lathe(P(0,-.03-.20*K,.03),n,[0,1,0],[[0,.03],[.07,.026],[.10,.0]].map(([a,b])=>[a*K,b*K]),{kind:'glass',col:SI.linear(['#b5562a','#6b5a24','#3f5f3a'][Math.floor(r()*3)]),shine:.9,rough:.25,id:49},{segs:24}))}
   else{const c=P(0,-.03-.085*K,.010),loc=y<1930;put(lathe(c,n,[0,1,0],[[0,.032],[.045,.030],[.066,.020],[.076,.004],[.072,-.008]].map(([a,b])=>[a*K,b*K]),gold,{sx:.82,sy:1.05,segs:28}));if(loc)put(lathe(P(0,-.03-.085*K,.034),n,[0,1,0],[[0,.012],[.018,.008],[.024,0]].map(([a,b])=>[a*K,b*K]),{kind:'glass',col:SI.linear(r()<.5?'#6a1a24':'#dfe3e0'),shine:1,rough:.15,id:49},{segs:14}))}}}
 return{meshes,strands,solid:false}}
// A short string lies on the blouse, under a jacket that is worn open.
const underJacket=ctx=>(ctx?.spec?.wear||[]).some(w=>/^outer_(casual|lapel_coat|early_coat|leather_jacket|puffer|raincoat|hoodie|denim_jacket|track_jacket)$/.test(w.id)||w.id==='outer_cardigan'&&(w.worn_open!==false||(w.neck||'V')!=='round')||w.id==='outer_robe_open'&&w.collar==='fur'&&ctx.year>1850/* an evening coat with a fur collar: the pearls lie on the frock */)
// A short one sits close round the bare neck and was put on before the kerchief, so it never runs in and out of the cloth. A long one hangs over the kerchief.
const underKerchief=(o,ctx)=>num(o.drop_cm,3)<6&&(ctx?.spec?.wear||[]).some(w=>w.id==='neck_shoulder_kerchief')
// The fine short chains worn inside a modern neckline sit on the
// skin. A longer one hangs over the top, still inside a jacket.
const closeChain=(o,ctx)=>ctx?.year>=1990&&o.kind==='chain'&&o.width_mm>0&&o.width_mm<1.7&&o.drop_cm<=3
SI.wear.extra_necklace.layer=(o,ctx)=>closeChain(o,ctx)?18:(ctx?.spec?.wear||[]).some(w=>w.id==='neck_ruff')?49/* it comes out from under the ruff, and never lies on its edge */:o.kind!=='gold_loops'&&(underJacket(ctx)||underKerchief(o,ctx))?39:70
/* A flat bar along points: `h` high (across the line, in the plane that faces `n`), `t` thick, both half measures or functions of 0..1. */
function barOf(P,h,t,n,mat,{sides=12,round=.55}={}){const f=(v,k)=>typeof v==='function'?v(k):v,rows=P.map((p,i)=>{const d=unit(sub(P[Math.min(P.length-1,i+1)],P[Math.max(0,i-1)])),N=typeof n==='function'?n(p,i):n,s=unit(cross(d,N)),m=unit(cross(s,d)),k=i/(P.length-1);return range(sides,j=>{const a=j/sides*TAU,c=Math.cos(a),q=Math.sin(a),e=x=>Math.sign(x)*Math.abs(x)**round;return add(add(p,s,e(c)*f(h,k)),m,e(q)*f(t,k))})}),cap=r=>{const c=r.reduce((a,p)=>add(a,p,1/r.length),[0,0,0]);return r.map(p=>lerp(p,c,.999))};const all=[cap(rows[0]),...rows,cap(rows[rows.length-1])],mid=all.map(r=>r.reduce((a,p)=>add(a,p,1/r.length),[0,0,0]));const m=SI.grid(all,{closed:true,mat}),N=SI.meshNormals(m);let s=0;for(let r=1;r<all.length-1;r++)for(let c=0;c<sides;c++)s+=dot(at3(N,r*m.cols+c),sub(all[r][c],mid[r]));if(s<0){for(let i=0;i<m.idx.length;i+=3){const q=m.idx[i+1];m.idx[i+1]=m.idx[i+2];m.idx[i+2]=q}}return m}

/* ------------------------------------------------------------------ extra_watch_chain */
SI.wear.extra_watch_chain=(ctx,o)=>{const K=size(ctx),style=o.style||'across_one',r=ctx.rnd('watch'),mat=metal(ctx,o,r()<.62?'gilt':'silver',50),meshes=[],put=(...m)=>meshes.push(...m.flat().filter(Boolean)),at=onChest(ctx)
 if(style==='long_neck'){const drop=num(o.drop_cm,26)*CM*K,L=string(ctx,Math.min(drop,3)*1.0,{sag:1.5,h:.016,n:200});put(chain(ctx,L.closed,{len:.024,mat}));const L2=string(ctx,Math.min(drop,3)*.985,{sag:1.62,h:.022,n:200});put(chain(ctx,L2.closed,{len:.024,mat}));
  // a small sliding clasp gathers the two strands on the breast
  const F=facing(ctx);return{meshes,solid:false}}
 const drop=num(o.drop_cm,4)*CM,y0=-1.52,span=(s,x1)=>range(40,(i,k)=>{const x=mix(.015,x1,k)*s,y=y0-.02-(drop*1.15)*4*k*(1-k)*.8-k*.10,q=at(x,y,.020);return q?q.at:null}).filter(Boolean);for(const s of style==='across_two'?[1,-1]:[1]){const P=span(s,.92);if(P.length>4){put(chain(ctx,P,{len:.034*K,mat}))}}
 // the bar through the buttonhole, and a small fob or key hanging from it
 const q=at(0,y0,.02);if(q){const P=inFrame(q.at,q.n,[0,1,0]);put(barOf([P(-.055,.012,.004),P(0,.0,.01),P(.055,-.012,.004)],.010,.010,q.n,mat));const l=.17*K,A=range(6,(i,k)=>P(.012*Math.sin(k*3),-l*k,.012));put(chain(ctx,A,{len:.028*K,mat}),r()<.55?lathe(P(.004,-l-.055,.016),q.n,[0,1,0],[[0,.022],[.03,.022],[.046,.012],[.05,0]],mat,{segs:22}):lathe(P(.004,-l-.05,.016),q.n,[0,1,0],[[0,.026],[.024,.024],[.036,.010],[.04,0]],{kind:'glass',col:SI.linear('#5a1f1a'),shine:.9,rough:.2,id:51},{sx:.8,sy:1.15,segs:18}))}
 return{meshes,solid:false}}
// It lies on the waistcoat, under the coat; a woman's long chain hangs over everything.
SI.wear.extra_watch_chain.layer=(o,ctx)=>(o.style||'across_one')==='long_neck'&&!underJacket(ctx)?70:39

/* ------------------------------------------------------------------ extra_earrings */
/* Whether close cloth lies over a place, seen from the front or from the side `out`: a cap, a hood, a closed veil. Sheer cloth does not count, hair does not either (it is drawn over the jewel by itself). */
SI.underCloth=(ctx,p,out)=>{const thin=m=>(m.mat?.sheer||0)>.2||m.mat?.map?.open;for(const id in ctx.parts){if(!/^(head|outer|neck)_/.test(id))continue;const o=ctx.parts[id];for(const m of(Array.isArray(o)?o:o.meshes||[]).flat(9)){if(!m?.p||!m.idx||thin(m))continue;for(const d of[[0,0,1],out])if(meets(m,p,d,3))return true}}return false}
const meets=(m,p,d,far)=>{const P=m.p,I=m.idx,[dx,dy,dz]=d;for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ax=P[a]-p[0],ay=P[a+1]-p[1],az=P[a+2]-p[2];if(ax*ax+ay*ay+az*az>far*far*1.5)continue;const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],hx=dy*vz-dz*vy,hy=dz*vx-dx*vz,hz=dx*vy-dy*vx,det=ux*hx+uy*hy+uz*hz;if(Math.abs(det)<1e-9)continue;const u=-(ax*hx+ay*hy+az*hz)/det;if(u<0||u>1)continue;const qx=-(ay*uz-az*uy),qy=-(az*ux-ax*uz),qz=-(ax*uy-ay*ux),v=(dx*qx+dy*qy+dz*qz)/det;if(v<0||u+v>1)continue;const w=(vx*qx+vy*qy+vz*qz)/det;if(w>.012&&w<far)return true}return false}
/* Whether close cloth is met on the way of `far` dm from p along d (a jewel on an arm under a mantle). */
SI.clothOver=(ctx,p,d,far)=>{for(const id in ctx.parts){if(!/^(outer|neck)_/.test(id))continue;const o=ctx.parts[id];for(const m of(Array.isArray(o)?o:o.meshes||[]).flat(9))if(m?.p&&m.idx&&!((m.mat?.sheer||0)>.2||m.mat?.map?.open)&&meets(m,p,d,far))return true}return false}
SI.wear.extra_earrings=(ctx,o)=>{const K=size(ctx),kind=o.kind||'ring',d=num(o.d_cm,.8)*CM*Math.max(.85,K),r=ctx.rnd('ears'),y=ctx.year,mat=metal(ctx,o,y>1980&&r()<.4?'silver':'gilt',52),H=ctx.fig.head,meshes=[],put=(...m)=>meshes.push(...m.flat().filter(Boolean)),stone=o.cloth?.col||(y<1900?['#17151a','#8a2f2c','#c98a3a']:y<1970?['#ece4d4','#d8bdbb','#28476a']:['#ece4d4','#b85579','#3b8b8b'])[Math.floor(r()*3)],gem={kind:'glass',col:SI.linear(stone),shine:.9,rough:.2,id:53}
 for(const s of[1,-1]){const e=ctx.fig.near([s*.795,6.895,.60]),out=unit(add(mul(H.right,s),H.front,.42)),lobe=add(e.at,out,.012),down=[0,-1,0]
  if(SI.underCloth(ctx,lobe,out))continue
  const torus=(c,R,w,ax,ay,m=mat)=>SI.tube(range(29,i=>{const a=i/28*TAU;return add(add(c,ax,R*Math.cos(a)),ay,R*Math.sin(a))}),w,{sides:8,mat:m}),swing=unit(add(H.front,H.right,s*.55))
  if(kind==='ring'||kind==='hoop'){const R=d/2,w=kind==='hoop'?Math.max(.009,d*(y<1990?.055:.045)):Math.max(.0065,d*.07);put(torus(add(lobe,down,R*.86),R,w,swing,down))}
  else if(kind==='stud'){put(d>.05&&y>1945&&r()<.5?balls([add(lobe,out,d*.25)],d*.42,{kind:'horn',col:SI.linear('#ece4d4'),shine:.7,rough:.25,id:53}):balls([add(lobe,out,d*.22)],d*.40,mat))}
  else if(kind==='clip'){const c=add(lobe,out,.018),u=y>=1980?gem:r()<.55?{kind:'horn',col:SI.linear(stone),shine:.6,rough:.28,id:53}:mat;put(lathe(c,out,[0,1,0],[[0,.42],[.3,.40],[.62,.28],[.86,.12],[1,0],[.94,-.08]].map(([a,b])=>[a*d/2,b*d/2]),u,{segs:26}),torus(c,d*.5,d*.05,unit(cross(out,[0,1,0])),unit(cross(unit(cross(out,[0,1,0])),out))))}
  else{// drop: a hook, a small boss, and a long drop below it
   const top=add(lobe,down,.02);put(balls([add(lobe,out,.012)],.024*K,mat),SI.tube([add(lobe,out,.01),add(top,out,.014),add(top,down,.05)],.005,{sides:6,mat}));const L=d,c0=add(top,down,.055);put(SI.grid(range(11,(i,k)=>{const w=L*.21*Math.sin(Math.PI*k**.62)**.9+.002;return range(14,j=>{const a=j/14*TAU;return add(add(add(c0,down,k*L),H.right,w*Math.cos(a)),H.front,w*Math.sin(a))})}).reverse(),{closed:true,mat:r()<.6?gem:mat}),balls([c0],.013,mat))}}
 return{meshes,solid:false}}
// After hats and veils: an ear under close cloth gets none.
SI.wear.extra_earrings.layer=90

/* ------------------------------------------------------------------ extra_glasses
   Everything is measured from the middle between the eyes: X towards the sitter's left, Y up, Z forward, all along the head. The bridge rests on the
   nose, the rims keep clear of brow and cheek, the arms run back over the ears. Painters show the edge and a glint of light.
   The camera uses the same inner contour to refract and reflect the scene. */
// The outline of one lens, from the temple side over the top; x is positive towards the temple. a, b: half width and height.
function lensShape(shape,a,b,year,n=72){const pt=q=>{let c=Math.cos(q),s=Math.sin(q),e=2,nose=0,lift=0,x,y;const up=s>0;
  if(shape==='octagon'){const r=Math.cos(Math.PI/8)/Math.cos(((q+Math.PI/8)%(Math.PI/4)+Math.PI/4)%(Math.PI/4)-Math.PI/8),k=mix(1,r*1.04,.85);return[a*c*k,b*s*k]}
  if(shape==='rectangle'){e=year<1980?(up?4.2:3.2):4.2;nose=.10}else if(shape==='square'){e=up?3.4:2.7;nose=.17}else if(shape==='cat'){e=up?3.0:2.3;nose=.12;lift=.36}
  else if(shape==='browline'){e=up?3.4:2.4;nose=.13}else if(shape==='aviator'){e=up?3:2.3;nose=.30}else if(shape==='oval'){e=year>1970?2.35:2;nose=year>1970?.07:0}else if(year>=1928&&a!==b){e=2.2;nose=.05}
  x=a*Math.sign(c)*Math.abs(c)**(2/e);y=b*Math.sign(s)*Math.abs(s)**(2/e);if(y<0){const k=-y/b;if(x<0)x*=1-nose*2*k;else if(shape==='round'&&nose)x*=1-.10*k;if(shape==='aviator'&&x>0)y*=1+.08*x/a}
  if(lift&&y>0)y+=b*lift*smooth(-.1,1,x/a)*(y/b)-b*.10*smooth(0,-1,x/a);return[x,y]};return resample(range(n*2,i=>pt(i/(n*2)*TAU)).map(p=>[...p,0]),n,true).map(p=>[p[0],p[1]])}
// The temple rests in the groove just behind the top of this ear.
// Use the actual rim on each side. The two ears may differ in height,
// stand or pitch. The hook turns in towards the scalp as it descends.
function templeSeat(ctx,L,s){
 const {rest,p}=ctx.fig
 let crest=null
 for(let i=0;i<rest.length;i+=3){
  const x=s*rest[i],y=rest[i+1],z=rest[i+2]
  if(x<.74||y<7.16||y>7.36||z<.32||z>.58||.832*(x-.80)+.555*(z-.50)<-.055)continue
  const q=L(at3(p,i/3))
  if(!crest||q[1]>crest[1])crest=q
 }
 const [x,y,z]=crest||L(ctx.fig.near([s*.775,7.3,.50]).at)
 // The modern arm rests against the inside of the roll. Its
 // centre line is just below the highest point of the cartilage.
 const modern=ctx.year>=1990,seat=Math.abs(x)-(modern?.033:.014)
 return {root:[seat,y+(modern?-.014:.010),z+(modern?.059:.035)],at:d=>[seat-.032-.065*d,y-d,z-.028-.23*d]}
}
SI.wear.extra_glasses=(ctx,o)=>{const fig=ctx.fig,H=fig.head,y=ctx.year,r=ctx.rnd('glasses'),pickOne=(...a)=>{let k=r()*a.reduce((s,q)=>s+q[0],0);for(const q of a){k-=q[0];if(k<=0)return q[1]}return a[a.length-1][1]}
 const eyes=[...fig.eyes].sort((a,b)=>dot(b.c,H.right)-dot(a.c,H.right)),O=lerp(eyes[0].c,eyes[1].c,.5),pd=dot(sub(eyes[0].c,eyes[1].c),H.right),k=clamp(pd/.64,.80,1.08),er=eyes[0].r
 const L=p=>{const v=sub(p,O);return[dot(v,H.right),dot(v,H.up),dot(v,H.front)]},W=(X,Y,Z)=>add(add(add(O,H.right,X),H.up,Y),H.front,Z)
 // How far forward the face comes at X, Y.
 const N=84,cell=.02,map=new Float32Array(N*N).fill(-9),from=new Float32Array(N*N*2),ix=v=>Math.round(v/cell)+N/2;for(let a=-.80;a<=.80;a+=.014)for(let b=6.70;b<7.85;b+=.014){const q=(ctx.face?.at?.(a,b)||(ctx.face?null:fig.near([a,b,1.3])))?.at;if(!q)continue;const[X,Y,Z]=L(q),i=ix(X),j=ix(Y);for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)if(i+u>=0&&i+u<N&&j+v>=0&&j+v<N){const t=(j+v)*N+i+u;if(Z>map[t]){map[t]=Z;from[t*2]=a;from[t*2+1]=b}}}
 const zf=(X,Y)=>{const i=clamp(ix(X),0,N-1),j=clamp(ix(Y),0,N-1);return map[j*N+i]}
 const shape=o.shape||(y<1808?'round':y<1918?'oval':y<1948?'round':y<1970?(ctx.female?'cat':'rectangle'):y<1984?'square':y<2000?'oval':'rectangle'),rim=o.rim||(y<1750?'horn':y<1948?'wire':y<1982?'acetate':y<2006?'wire':'acetate'),w=num(o.lens_w,{round:y<1900?3.6:4.4,oval:y<1900?3.4:4.8,octagon:4,cat:4.7,square:5.5,aviator:5.8,browline:4.6,rectangle:4.9}[shape])*CM*k,h=num(o.lens_h,{round:y<1900?3.6:4.2,oval:y<1900?2.4:4,octagon:3.4,cat:3.5,square:4.8,aviator:5,browline:3.8,rectangle:3.8}[shape])*CM*k,bridge=o.bridge||(rim==='acetate'&&y>1945?'keyhole':'wire'),pince=bridge==='pince_nez',arms=pince?false:o.arms!==false,tint=clamp(num(o.tint,0)),a=w/2,b=h/2
 const plastic=rim==='acetate'||rim==='horn'||shape==='browline',modern=y>=1930
 /* what it is made of */
 const M=shape==='browline'&&o.metal?.name==='plastic'?ctx.fabric('steel',{col:'#756456',id:54}):o.metal?.name||o.metal?.col?metal(ctx,o,'silver',54):ctx.fabric(y<1840?pickOne([.75,'steel'],[.25,'silver']):y<1918?pickOne([.6,'steel'],[.4,'gilt']):y<1948?pickOne([.55,'silver'],[.45,'gilt']):y<1970?pickOne([.6,'gilt'],[.4,'silver']):y<1999?pickOne([.55,'gilt'],[.45,'silver']):pickOne([.45,'iron'],[.4,'steel'],[.15,'gilt']),{id:54}),tone=o.cloth?.col||(o.metal?.name==='plastic'&&o.metal.col)||null
 // The optician's dark amber and russet acetates have a mottled core.
 // A colour chosen explicitly for the cloth stays solid.
 const mottled=!o.cloth?.col&&/^#[a-f\d]{6}$/i.test(tone)&&
  parseInt(tone.slice(1,3),16)>parseInt(tone.slice(5),16)+26&&parseInt(tone.slice(1,3),16)<150
 const tortoise=(c1,c2)=>({...ctx.fabric('celluloid',{col:c1,col2:c2,id:54})}),solidCol=c=>({...ctx.fabric('plastic',{col:c,id:54})}),P=rim==='horn'?ctx.fabric('horn',{col:tone||'#33211a',id:54}):mottled?tortoise(tone,'#271b17'):tone?solidCol(tone):!plastic?M:shape==='cat'?pickOne([.35,tortoise('#5a3018','#2a1610')],[.25,solidCol('#1d1a1c')],[.2,solidCol('#5b2a33')],[.2,solidCol('#66727f')]):shape==='browline'?pickOne([.55,solidCol('#1c191a')],[.45,tortoise('#4a2a18','#24140e')]):y<1974&&shape==='rectangle'?pickOne([.6,solidCol('#191718')],[.4,tortoise('#43261a','#22130e')]):y<1990?pickOne([.45,tortoise('#8a5a30','#5a3218')],[.30,solidCol('#6a4128')],[.25,solidCol('#3a2a22')]):pickOne([.45,solidCol('#17171a')],[.3,tortoise('#6a4022','#2a1812')],[.15,solidCol('#27344d')],[.10,solidCol('#6d5c56')])
 // The broad return across a polished bevel is still visible on a
 // thin wire. Hammered metal textures belong to larger ornaments.
 M.shine=Math.max(.5,M.shine)
 if(plastic){P.shine=.90;P.rough=.32;/* a front of clear or tinted, see-through sheet */if(o.clear>0){P.sheer=clamp(num(o.clear,0))*.72;P.shadow=false}}
 // How wide the front is round the lens (dm), at the angle q.
 const wide=plastic?(()=>{const[t,u,flick]=rim==='horn'?[.030,.028,0]:shape==='cat'?[.044,.020,.085]:shape==='browline'?[.042,.022,.009]:shape==='square'?[.034,.026,.006]:y<1974?[.056,.026,.010]:[.034,.021,.005],/* front_mm: how broad the front is round the glass, in the mean */fr=o.front_mm>0?clamp(num(o.front_mm),.8,9)/50/(t+u):1;return(x,v)=>fr*(mix(u*(rim==='acetate'&&modern?.77:1),t,smooth(-.45,.55,v/b))+flick*smooth(.45,1,x/a)*smooth(.35,1,v/b))*k})():()=>0,dep=(rim==='horn'?.020:shape==='browline'?.026:shape==='square'?.019:.018)*k,wire=(y<1812?.0088:y<1900?.0072:y<1948?.0078:.0074)*Math.max(.92,k),S=lensShape(shape,a,b,y)
 // where the lenses stand: the eyes a little above the middle, at least a finger's breadth between the two rims
 const gap=pince?.16:modern&&plastic?.117:.145,/* by measure: how much further apart than the eyes the lenses stand, and how much higher than usual */near_=clamp(num(o.apart_mm,0),-6,8)*.005,cx=Math.max(pd/2-(y<1920?.012:0)+near_,a+wide(-a,0)+(o.apart_mm?.10:gap)/2*k),yo=clamp(num(o.up_mm,y>=1990?1.5:0),-10,8)*.01+(shape==='square'||shape==='aviator'?(plastic?-.066:-.085):shape==='cat'?-.03:y<1808?-.055:y<1920?-.045:shape==='browline'?-.05:y<1982?-.045:plastic?-.040:-.055)*k,tilt=(y<1900?.03:.10),wrap=(X)=>.10*X*X*(y<1930?.35:1)
 let z0=er+(pince?.10:.12)*k;const need=[];for(const s of[1,-1])for(let i=0;i<S.length;i+=2){const X=s*(cx+S[i][0]*(1+wide(...S[i])/a*.6)),Y=yo+S[i][1];need.push(zf(X,Y)+.022-tilt*(Y-yo)*1+wrap(X))}need.sort((p,q)=>q-p);z0=clamp(Math.max(z0,need[Math.floor(need.length*.02)]),z0,z0+.23*k)
 const plane=(X,Y)=>z0+tilt*(Y-yo)-wrap(X),Q=(s,x,v,z=0)=>W(s*(cx+x),yo+v,plane(cx+x,yo+v)+z),meshes=[],strands=[],put=(...m)=>meshes.push(...m.flat().filter(Boolean)),bar=(pts,hh,t,m,oo)=>put(barOf(pts,hh,t,H.front,m,oo)),n=S.length
 // Outward direction of the outline at each point.
 const NN=S.map((p,i)=>{const p0=S[(i+n-1)%n],p1=S[(i+1)%n],e=[p1[0]-p0[0],p1[1]-p0[1]],l=Math.hypot(...e)||1,q=[e[1]/l,-e[0]/l];return q[0]*p[0]+q[1]*p[1]<0?[-q[0],-q[1]]:q})
 const closed=A=>[...A,A[0]],loop=(s,f,R,mat)=>orient(SI.tube([...closed(S.map((p,i)=>Q(s,p[0]+NN[i][0]*f,p[1]+NN[i][1]*f))),Q(s,S[1][0]+NN[1][0]*f,S[1][1]+NN[1][1]*f)],R,{sides:8,mat}),[0,1],p=>sub(p,W(s*cx,yo,z0)))
 const innerAt=v=>{let best=S[0],d=9;for(const p of S)if(p[0]<0&&Math.abs(p[1]-v)<d){d=Math.abs(p[1]-v);best=p}return best[0]}
 const outerAt=v=>{let best=S[0],d=9;S.forEach((p)=>{if(p[0]>0&&Math.abs(p[1]-v)<d){d=Math.abs(p[1]-v);best=p}});return best[0]}
 for(const s of[1,-1]){
  if(plastic&&shape!=='browline'){// a front cut from the sheet: flat, with softened edges
   const sec=[[0,-.55],[.05,-.86],[.17,-1],[.78,-1],[.94,-.90],[1,-.55],[1,.46],[.96,.77],[.86,.94],[.69,1.01],[.32,1.01],[.15,.94],[.04,.78],[0,.52]],rows=sec.map(([u,z])=>closed(S.map((p,i)=>{const g=wide(...p),f=-.004+u*g;return Q(s,p[0]+NN[i][0]*f,p[1]+NN[i][1]*f,z*dep)})));rows.push(rows[0]);put(orient(SI.grid(rows,{mat:P}),[8,12],p=>H.front))}
  else if(shape==='browline'||rim==='half'){// a brow above, thin metal or a nylon thread below
   const top=S.map((p,i)=>[p,i]).filter(([p])=>p[1]>b*(shape==='browline'?.16:-.05)).sort((p,q)=>p[0][0]-q[0][0]),row=top.map(([p,i])=>[p,i]);
   if(shape==='browline'){const sec=[[-.05,-1],[.5,-1.15],[.95,-1],[1,0],[.92,.9],[.5,1.1],[0,.95],[-.05,.2]],taper=(x,v)=>mix(.42,1,smooth(-1,-.45,x/a))*mix(.62,1,smooth(.15,.6,v/b)),rows=sec.map(([u,z])=>row.map(([p,i])=>{const f=u*wide(p[0],Math.max(p[1],b*.4))*taper(p[0],p[1]);return Q(s,p[0]+NN[i][0]*f,p[1]+NN[i][1]*f,z*dep)}));rows.push(rows[0]);const e=[0,row.length-1].map(j=>{const ring=rows.map(q=>q[j]),mid=ring.reduce((c,p)=>add(c,p,1/ring.length),[0,0,0]);return orient(SI.grid([ring,ring.map(()=>mid)],{mat:P}),[0,1],()=>mul(H.right,s*(j?1:-1)))});put(orient(SI.grid(rows,{mat:P}),[3,6],()=>H.front),e);put(loop(s,.001,.0062,M))}
   else{put(barOf(row.map(([p,i])=>Q(s,p[0]+NN[i][0]*.004,p[1]+NN[i][1]*.004)),.0095*k,.009*k,H.front,M));const low=S.map((p,i)=>[p,i]).filter(([p])=>p[1]<b*.02).sort((p,q)=>p[0][0]-q[0][0]);put({...SI.tube(low.map(([p])=>Q(s,p[0],p[1])),.0036,{sides:6,mat:{kind:'glass',col:[.50,.53,.54],shine:.5,rough:.3,id:56,shadow:false}})})}}
  else if(rim==='rimless')put(loop(s,0,.0042,{kind:'glass',col:[.46,.50,.50],shine:.6,rough:.25,id:56,shadow:false}));
  else put(loop(s,wire*.5,wire,modern?{...M,spectacleWire:true}:M));
  /* the glass: a tint when asked for, and one faint light near the rim on the side of the window */
  if(tint>0){// a light tint is darkest at the top and leaves the eye clear; sunglasses are dark all over
   const full=tint>=.3;for(const lowest of full?[0]:[.52]){const m=SI.grid(range(9,(i,q)=>range(21,(j,v)=>{const x=(v*2-1)*a*.985,edge=up=>S.reduce((d,p)=>p[1]>0===up&&Math.abs(p[0]-x)<d[0]?[Math.abs(p[0]-x),p[1]]:d,[9,0])[1],top=edge(true),low2=full?edge(false):Math.min(top,b*(lowest+.06*Math.sin(v*9)));return Q(s,x,mix(top,low2,q),-.004-lowest*.004)})),{mat:{kind:'glass',paintedLens:true,col:[.40,.27,.17].map(v=>v*mix(1.5,.25,tint)),shine:.1,rough:.6,sheer:full?mix(.75,.2,tint):.77,id:56,shadow:false}});put(orient(m,[1,8],()=>H.front))}}
  {const side=(SI.lightOf(ctx.spec).key[0]<0?-1:1),q0=side*s>0?.86:2.28,len2=.62,g=range(3,(i,u)=>range(11,(j,v)=>{const q=q0+(v-.5)*len2,t=Math.sin(v*Math.PI)*.022*k,p=S[Math.round(q/TAU*n)%n],l=Math.hypot(...p),f=1-(.030*k+u*t)/l,e=q/TAU*n,A=S[Math.floor(e)%n],B2=S[(Math.floor(e)+1)%n],z=e-Math.floor(e);return Q(s,mix(A[0],B2[0],z)*f,mix(A[1],B2[1],z)*f,.006)}));put(orient(SI.grid(g,{mat:{kind:'glass',paintedLens:true,col:[.80,.84,.86],shine:0,rough:.6,sheer:.76,id:56,shadow:false}}),[0,3],()=>H.front))}
   /* arms */

  if(arms){const hv=(shape==='browline'?.62:rim==='acetate'?(shape==='cat'?.94:y<1974?.62:y<1990?.34:.49):rim==='half'?.72:y>=1930&&y<1982?.52:y>=1982?.50:.06)*b,ox=outerAt(hv)+wide(outerAt(hv),hv)*.8,X0=cx+Math.max(ox+(plastic?.018:.032)*k,0),G=templeSeat(ctx,L,s),ear=G.root,behind=G.at(.13),low=G.at(.21),xe=Math.abs(ear[0]),ye=ear[1],X1=Math.max(X0,mix(X0,xe,.12)),z1=plane(X0,yo+hv)
   const flat=plastic?(shape==='square'?.022:shape==='cat'?.022:y<1974?.034:.021)*k:y<1812?.017:y<1900?.0105:y<1982?.0085:.0105,thin=plastic?.013:y<1812?.0065:.0062,mat={...(plastic?P:M),id:55},short=y>=1750&&y<1812
   const ends=short?.27:0,path=range(26,(i,t)=>[mix(X1,xe,t),mix(yo+hv,ye,t**1.45),mix(z1-.015,ear[2]+ends,t)]);/* Hair is made after this. Short hair is pressed by the arm, so that the arm lies on top of it as far as the ear; under a bob or loose hair the arm
      keeps close to the temple from the hinge on, and the hair falls over it. */
    const style=ctx.spec.hair?.style||'',under=/^w-(bob|girl-bob|girl-loose|long|feathered|grey-perm|19[1-8]\d)$/.test(style),thickHair=under||!style?0:/^w-(?!pixie|short-grey)/.test(style)?.025:.060;
   let push=path.map((p,i)=>{const t=i/25,q=W(s*p[0],p[1],p[2]),d=ctx.bare.at(...q),keep=.014+.42*thickHair*smooth(.22,.42,t)*(1-smooth(.60,.94,t));return d<keep?keep-d:under?-Math.max(0,d-.020)*smooth(.0,.26,t)*(1-smooth(.85,1,t)):0});for(let t=0;t<6;t++)push=push.map((v,i)=>under&&v<0?(v*2+(push[i-1]??v)+(push[i+1]??v))/4:Math.max(v*.98,(v*2+(push[i-1]??v)+(push[i+1]??v))/4));// The outside of the ear must not push the arm out of the
   // groove. Ease the last few millimetres inwards behind the helix.
   const pts=path.map((p,i)=>W(s*(p[0]+push[i]*(1-smooth(.74,.99,i/25))),p[1],p[2]));
   if(!short){const out=mix(Math.abs(behind[0]),xe,.35);if(y>=1880&&y<1950&&!plastic){for(const p of[[mix(xe,Math.abs(behind[0]),.4),ye-.025,ear[2]-.055],[Math.abs(behind[0]),behind[1],behind[2]],[Math.abs(low[0])-.01,low[1],low[2]],[Math.abs(low[0])-.012,low[1]-.09,low[2]+.03]])pts.push(W(s*p[0],p[1],p[2]))}else for(const p of[[mix(xe,Math.abs(behind[0]),.4),ye-.028,ear[2]-.055],[Math.abs(behind[0]),behind[1],behind[2]],[Math.abs(low[0])-.01,low[1],low[2]]])pts.push(W(s*p[0],p[1],p[2]))}
   for(let pass=0;pass<3;pass++)for(let i=22;i+1<pts.length;i++)
    pts[i]=lerp(pts[i],lerp(pts[i-1],pts[i+1],.5),.44)
   const run=resample(pts,54),taperA=t=>flat*mix(1.15,plastic?1:.72,smooth(0,.5,t));put(barOf(run,taperA,thin,p=>H.right,mat));
   // the corner and hinge
   if(plastic){const c0=Q(s,ox-.02,hv),c1=W(s*X1,yo+hv,z1-.005);bar([c0,lerp(c0,c1,.6),add(c1,H.right,s*.008)],flat*1.12,dep*.94,P)
    // The tiny head of a hinge rivet catches the light on the face.
    if(y>=1975&&rim==='acetate'){
     const stud=add(lerp(c0,c1,.68),H.front,dep*.88)
     put(balls([stud],.0065,{kind:'metal',col:[.53,.47,.39],shine:.63,rough:.36,id:54}))
    }
    if(shape!=='square'&&y<1975)for(const e of[-.35,.35])put(balls([add(add(lerp(c0,c1,.30),H.up,flat*e*1.3),H.front,dep*.98)],.0085,M))}
   else{const c0=Q(s,outerAt(hv)+wire*.3,hv),c1=W(s*X1,yo+hv,z1-.02);put(SI.tube([c0,lerp(c0,add(c1,H.front,.02),.55),c1],wire*1.15,{sides:8,mat:M}),balls([lerp(c0,c1,.8)],wire*1.7,M))}
   if(short){const c=run[run.length-1],R=.052*k;put(SI.tube(range(22,i=>{const q=i/21*TAU;return add(add(c,H.front,-R+R*Math.cos(q)),H.up,R*Math.sin(q))}),.0085,{sides:7,mat}))}}}
 /* the bridge */
 {const vb=(plastic&&rim!=='horn'?.42:pince?.34:rim==='half'?.36:y>=1930?.40:.16)*b,xi=cx+innerAt(vb)-(plastic?wide(innerAt(vb),vb)*.7:0),Yb=yo+vb,rise=pince?.13:plastic&&rim!=='horn'?.018:y>=1930?.045:.075*clamp(xi/.13,.6,1.3),span=range(19,(i,t)=>{const u=t*2-1,X=u*xi,Y=Yb+rise*k*(1-u*u)**(plastic?1:.75),z=Math.max(plane(Math.abs(X),Y)+(1-u*u)*(plastic?.010:.030),zf(X,Y)+(plastic?dep:wire)+.004);return[X,Y,z]});let zz=span.map(p=>p[2]);for(let t=0;t<4;t++)zz=zz.map((v,i)=>i&&i<18?Math.max(v,(zz[i-1]+zz[i+1])/2):v);const pts=span.map((p,i)=>W(p[0],p[1],zz[i]));
  if(plastic&&shape!=='browline'){bar(pts,(rim==='horn'?.020:y<1974?.038:y<1990?.024:.021)*k,dep*.9,P);if(rim!=='horn')for(const s of[1,-1]){const x0=cx+innerAt(-.05*b)-wide(innerAt(-.05*b),-.05*b),p=range(6,(i,t)=>{const Y=yo+mix(vb*.7,-.35*b,t),X=cx+innerAt(Y-yo)-wide(innerAt(Y-yo),Y-yo)*.9;return W(s*X,Y,plane(X,Y)-.018)});put(barOf(p,t=>.013*Math.sin(Math.PI*clamp(t*.9+.08)),.020,H.front,{...P}))}}
  else if(shape==='browline')put(barOf(pts,.0125*k,.009*k,H.front,M));
  else put(SI.tube(pts,wire*1.12,{sides:8,mat:M}));
  // little pads on the sides of the nose, on their own wires
  if(!plastic&&(y>=1922||pince)||shape==='browline')for(const s of[1,-1]){const Y=yo-.025*k,X=clamp(xi*.87,.098,.2),Z=Math.min(plane(X,Y)-.016,zf(s*X,Y)+.025),c=W(s*X,Y,Z),v0=.10*b,rimP=Q(s,innerAt(v0),v0),nrm=unit(add(mul(H.right,s),H.front,.9)),padM=y>1975||pince&&r()<.5?{kind:'horn',col:[.35,.31,.26],shine:.72,rough:.34,sheer:.42,id:57}:{...M,id:57};put(SI.tube([rimP,add(lerp(rimP,c,.5),H.front,-.015),c],.0048,{sides:10,mat:M}),balls([add(c,nrm,.015)],.011,M),lathe(c,nrm,H.up,[[0,.015],[.60,.013],[.94,.008],[1,0],[.94,-.008],[.54,-.011],[0,-.012]].map(([p,q])=>[p*.049*k,q]),padM,{sx:.65,sy:1.19,segs:20}))}}
 /* The thin shadow of the rims on brow and cheek. The window is broad and the rims are narrow, so the studio light alone would lose it. */
 if(ctx.face){const kd=unit(SI.lightOf(ctx.spec).key),dl=[dot(kd,H.right),dot(kd,H.up),dot(kd,H.front)],sk=ctx.skin?.mat?.col||[.6,.4,.3],drop=(X,Y,Z)=>{const Xa=X,Ya=Y;for(let i=0;i<60;i++){const z=zf(X,Y);if(z<-1)return null;if(Z<=z+.004){const eye=Math.hypot((Math.abs(X)-pd/2)/.17,(Y+.01)/.085);return Math.hypot(X-Xa,Y-Ya)>.30||eye<1?null:[X,Y,z]}const t=Math.min(.03,Math.max(.006,(Z-z)*.5));X-=dl[0]/dl[2]*t;Y-=dl[1]/dl[2]*t;Z-=t}return null},hw=plastic?.022*k:.0085;for(const s of[1,-1])for(const[ww,sh]of[[1.8,.80],[1,.80]]){const rows=closed(S.map((p,i)=>{const g=plastic?wide(...p)*.5:0,X=s*(cx+p[0]+NN[i][0]*g),Y=yo+p[1]+NN[i][1]*g;return drop(X,Y,plane(X,Y))})),runs=[[]];for(const q of rows){if(q)runs[runs.length-1].push(q);else if(runs[runs.length-1].length)runs.push([])}for(const A of runs){if(A.length<6)continue;const rr=[],G=A.map((p,i)=>{const fade=Math.sin(Math.PI*clamp((i+.3)/(A.length-.4)))**.5,e=sub(A[Math.min(A.length-1,i+1)],A[Math.max(0,i-1)]),l=Math.hypot(e[0],e[1])||1,nx=e[1]/l,ny=-e[0]/l;return[-1,0,1].map(u=>{const X=p[0]+nx*u*hw*ww*fade,Y=p[1]+ny*u*hw*ww*fade,t=clamp(ix(Y),0,N-1)*N+clamp(ix(X),0,N-1),z=zf(X,Y);rr.push(from[t*2],from[t*2+1],1.3);return W(X,Y,(z<p[2]-.06?p[2]:z)+.010)})}),m=SI.grid(G,{mat:{kind:'skin',col:sk.map((v,c)=>v*[.70,.60,.55][c]),shine:0,rough:.9,sheer:sh,id:1,shadow:false}});m.rest=new Float32Array(rr);put(orient(m,[0,G.length],()=>H.front))}}}
 /* a pince-nez hangs on a cord */
 if(pince){const s=-1,p0=Q(s,a+wire*2,-.12*b),C=ctx.fig.chest,at=onChest(ctx),e=at(s*.62,-.95,.02);put(SI.tube(range(17,i=>{const q=i/16*TAU;return add(add(p0,H.right,s*.016+.016*Math.cos(q)),H.up,.016*Math.sin(q))}),.0045,{sides:6,mat:M}));if(e){const A=add(p0,H.right,s*.03),B3=e.at,P3=range(48,(i,t)=>{const p=lerp(A,B3,t),sag=Math.sin(Math.PI*t);let q=add(add(add(p,[0,1,0],-.34*sag),C.front,.10*sag*(1-t)),H.right,-.10*sag*(1-t*.5));const d=ctx.solid.at(...q);if(d<.02)q=add(q,ctx.solid.out(...q),.02-d);return q});let Z=P3;for(let t=0;t<5;t++)Z=Z.map((p,i)=>i&&i<47?p.map((v,c)=>v*.5+(Z[i-1][c]+Z[i+1][c])*.25):p);put(SI.tube(Z,.0085,{sides:6,mat:{kind:'silk',col:SI.linear('#1a1718'),shine:.3,rough:.5,id:58}}),balls([B3],.022,M))}}
 // Keep the lens outline in head coordinates for the camera. The other
 // media use the tint and glint meshes above. A pair shares one power.
 const optics={offset:[yo,z0],
  edge:S.flat(),fit:[cx,tilt,wrap(1)],properties:[plastic?wide(0,b):wire*2,.10+.25*r(),1.08+.43*r(),tint]}
 return{meshes,strands,solid:false,optics}}
SI.wear.extra_glasses.layer=70

SI.more={edges,ringAt,RING,trim,crawl}
/* The tailor's tools of this file, for wear-modern.js and wear-props.js. Asked for when a piece is made, not when a file is loaded. */
SI.casualTools={fall,roundScoop,binding,size,facing,bodice,trim,trimmed,rims:edges,onto,covers,finish,table,sweep,foldCollar,frontEdge,splitEdge,outerSide,zip,zipSide,stitches,thread,knob,metalOf,metal,patch,armholes,ribbing,strip,orient,barOf,balls,lathe,onChest,vLine,ringAt,lengthOf,outward,neckwards,crawl,shade,LIP,many,BALL,inFrame,solidify,beyond}
}
