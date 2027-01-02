/* A SITTER CARRIED ALONG, while a hand still moves something: between two exact builds the live view needs the next sight in the time of a few pictures.

     let b = SI.build(spec, {last: b})                       exact, as always (steps.js)
     const c = SI.build(changed, {last: b, carry: true})     nearly the same as SI.build(changed), some 15 times sooner; null when it cannot be had this way (another garment, another neckline): build exactly then
     c.late: the skin or its folds are still those of a sight before this one; the same with fine: true has everything as it should be, for a hand that has stopped but not let go
     SI.carry.forget()                                       lets go of b, for whoever has no room for two sitters
     SI.carry.ready(b)                                       what the first sight would have to prepare, done while nobody waits

   c is good for the live view until the next one is made (its arrays are used again) and for nothing else: never paint from it, never build from it. b stays what it was.

   How. The figure, the face, the eyes and the brows are really made, by the same makers. Clothes, hair, beard, hat and jewels are those of b, or, where the hand moves one of their own words, that piece alone is made again
   (SI.steps.loose). When the figure is another one they go along with it: a net of places, a finger's breadth apart, says how far everything near a place moves. First the head as a whole, turned on its neck as figure.js turns it; then what
   the skin nearby has moved beyond that; places without skin take the mean of what is around them. Nothing is cut, laid or grown again until the hand rests. The loops are in kernel.c (stiff, strew, melt, carry, trail, lean), on a memory of
   their own that is used again and again. */
{
const F4=Float32Array,I4=Int32Array,GAP=.12,MOST=260000,POSE=['turn','yaw','pitch','roll']
// held: what lies in the memory. lately: the clothes and hair of the last sight, on the figure of b.
let K,held=null,lately=null
/* ------------------------------------------------------------------ the memory: laid out anew for every b, never given back, so that it stays as large as the largest sitter needed it */
const lay=list=>{let n=(K.low()+79)&~15;const at=list.map(bytes=>{const o=n;n=(n+bytes+31)&~15;return o}),have=K.memory.buffer.byteLength;if(n>have)K.memory.grow(Math.ceil((n-have)/65536)+16);return at},f4=(at,n)=>new F4(K.memory.buffer,at,n)
/* Takes in everything of b that may have to go along: the net round all of it, the skin it hangs on, every mesh and every strand as it lies. */
const bind=(b,base,first)=>{const fig=base.ctx.fig,pieces=[],lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],reach=(p,s,st)=>{for(let i=0;i<p.length;i+=s*st)for(let k=0;k<3;k++){const v=p[i+k];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v}}
 b.meshes.forEach((m,i)=>{if(i===1||i===2&&b.ctx.vest||i>=first.meshes)pieces.push({m,i,n:m.p.length/3,s:3})});b.strands.forEach((m,i)=>{if(i>=first.strands)pieces.push({m,i,n:m.P.length/4,s:4,lock:true})});for(const q of pieces)reach(q.lock?q.m.P:q.m.p,q.s,5);reach(fig.p,3,3)
 let h=GAP,d;for(;;h*=1.1){d=[0,1,2].map(k=>Math.max(3,Math.ceil((hi[k]-lo[k])/h)+3));if(d[0]*d[1]*d[2]<=MOST)break}const[X,Y,Z]=d,all=X*Y*Z,o=lo.map(v=>v-h),N=fig.p.length/3
 const sizes=[32,all*4,65*64,all*16,all*16+(all>>2)*16+4096,N*12,N*12];for(const q of pieces)sizes.push(...(q.lock?[q.n*16,q.n*16]:[q.n*12,q.n*12,q.n*12,q.n*12,q.n*12,q.m.idx.length*4]));const at=lay(sizes),[net,w,T,D,R,p,q2]=at;let j=7
 new I4(K.memory.buffer,net,3).set(d);f4(net+12,4).set([...o,1/h]);f4(p,N*3).set(fig.p)
 for(const q of pieces){if(q.lock){[q.p,q.o]=at.slice(j,j+=2);f4(q.p,q.n*4).set(q.m.P)}else{[q.p,q.nn,q.plain,q.o,q.no,q.idx]=at.slice(j,j+=6);f4(q.p,q.n*3).set(q.m.p);f4(q.nn,q.n*3).set(q.m.n||SI.meshNormals(q.m));new I4(K.memory.buffer,q.idx,q.m.idx.length).set(q.m.idx)}}
 weigh(f4(w,all),fig.seat,d,o,h);return{b,N,net,w,T,D,R,p,q:q2,d,pieces}}
/* How far every place of the net goes along with the head. follows() knows it for a sitter who looks straight ahead, so each place is first turned back; every fourth place is asked, the others lie between. */
const weigh=(w,seat,[X,Y,Z],o,h)=>{const S=4,a=Math.ceil((X-1)/S)+1,b=Math.ceil((Y-1)/S)+1,c=Math.ceil((Z-1)/S)+1,W=new F4(a*b*c),B=back(seat);let i=0;for(let z=0;z<c;z++)for(let y=0;y<b;y++)for(let x=0;x<a;x++){const q=[o[0]+x*S*h,o[1]+y*S*h,o[2]+z*S*h];let g=SI.figure.follows(seat,q);for(let k=0;k<3;k++)g=SI.figure.follows(seat,B(q,g));W[i++]=g}
 i=0;for(let z=0;z<Z;z++){const k=Math.min(c-2,z/S|0),r=z/S-k;for(let y=0;y<Y;y++){const j=Math.min(b-2,y/S|0),v=y/S-j;for(let x=0;x<X;x++){const e=Math.min(a-2,x/S|0),u=x/S-e,at=e+a*(j+b*k),m=q=>(W[q]*(1-u)+W[q+1]*u)*(1-v)+(W[q+a]*(1-u)+W[q+a+1]*u)*v;w[i++]=m(at)*(1-r)+m(at+a*b)*r}}}}
/* A turning as a table: what becomes of the origin and of the three directions. */
const turnOf=(seat,w)=>{const f=q=>SI.figure.turned(seat,q,w),o=f([0,0,0]);return[...[[1,0,0],[0,1,0],[0,0,1]].map(e=>f(e).map((v,k)=>v-o[k])),o]},back=seat=>(q,w)=>{const[x,y,z,o]=turnOf(seat,w),v=q.map((a,k)=>a-o[k]);return[x,y,z].map(e=>e[0]*v[0]+e[1]*v[1]+e[2]*v[2])}
/* 65 steps from the chest to the head: from how he was turned to how he is, less the place itself. */
const table=(T,was,is)=>{for(let i=0;i<65;i++){const A=turnOf(was,i/64),B=turnOf(is,i/64),M=[0,1,2].map(c=>[0,1,2].map(r=>B[0][r]*A[0][c]+B[1][r]*A[1][c]+B[2][r]*A[2][c])),o=[0,1,2].map(r=>B[3][r]-M[0][r]*A[3][0]-M[1][r]*A[3][1]-M[2][r]*A[3][2]);[...M.map((c,k)=>c.map((v,r)=>v-(k===r))),o].forEach((c,k)=>T.set([...c,0],i*16+k*4))}}
/* Everything that hangs on the figure, moved to where it belongs on another one. */
const along=(H,was,fig)=>{const{net,R,D,T,d}=H,turned=POSE.some(k=>was.seat.pose[k]!==fig.seat.pose[k]);f4(H.q,H.N*3).set(fig.p);if(turned){table(f4(T,65*16),was.seat,fig.seat);K.stiff(net,H.w,T,D)}K.strew(net,H.N,H.p,H.q,turned?D:0,R);K.melt(d[0],d[1],d[2],R,turned?D:0);const meshes=new Map(),strands=new Map()
 for(const q of H.pieces){const far=K.carry(net,q.n,q.s,q.p,R,q.o);if(far<1e-6){(q.lock?strands:meshes).set(q.i,q.m);continue}if(q.lock){if(turned)K.trail(q.n/q.m.K,q.m.K,1.6,T+64*64,q.p,q.o);strands.set(q.i,{...q.m,P:f4(q.o,q.n*4)});continue}
  const ni=q.m.idx.length;if(!q.known){K.norm(q.p,q.n*3,q.idx,ni,q.plain);q.known=true}/* the directions of the net as it lies now, less those from before */K.norm(q.o,q.n*3,q.idx,ni,q.no);K.lean(q.n*3,q.nn,q.plain,q.no,q.no);meshes.set(q.i,{...q.m,p:f4(q.o,q.n*3),n:f4(q.no,q.n*3)})}return{meshes,strands}}
/* ------------------------------------------------------------------ the bust and the face, really made */
/* What was laid on the skin after it had its colour (hair darkens it at the roots), as shares. first.c: its colour before that. */
const roots=(like,c)=>{let k=shares.get(like.c);if(!k){k=new F4(c.length);for(let i=0;i<k.length;i++)k[i]=c[i]>1e-4?like.c[i]/c[i]:1;shares.set(like.c,k)}return k},shares=new WeakMap()
/* The part of the finished skin that was there before the edges of the lids were sewn on. The same objects every time: face.js knows its points by them. */
const cuts=new WeakMap(),cutOf=(like,M)=>{let q=cuts.get(like.rest);if(!q){let i=like.idx.length;while(i&&like.idx[i-1]>=M)i-=3;cuts.set(like.rest,q={idx:like.idx.subarray(0,i),rest:like.rest.subarray(0,M*3)})}return q}
/* Two things of a face are slow: its folds, and the fine picture of its skin. What the hand moves itself (a wrinkle, freckles, a colour) is made for every sight. What only follows (age, weight, the colour of the hair) makes do with
   the last one for two sights more, and never are both made for one sight; while hair or cloth is made again at every sight it waits altogether. The result says so (late), and with fine: true nothing is put off: for a hand that has stopped. */
let slow=null
const face=(b,on,first,spec,fig,moved,wide,fine)=>{const was=b.ctx,base=b.first.spec,like=on.meshes[0],told=(id,q)=>SI.steps.told(b,id,spec,q),f=SI.faceparts,keep=first.meshes,V=2+!!was.vest/* the shift, and under rolled sleeves the vest, lie before the skin of the chest */,M=first.relief.of.length,c={...was,spec,fig,camera:SI.order.camera(spec,fig,wide),age:spec.age,female:spec.female>.5,child:spec.age<14,shift:{},eyesDone:undefined}
 const skinOf=s=>JSON.stringify(s.skin),lipsOf=s=>JSON.stringify([s.skin,s.lips,s.lipTone,s.makeup,s.brows,SI.mouthOpen?.(s)]),foldsOf=(s,q)=>JSON.stringify([q,s.skin,s.age<14]),tintOf=(s,q)=>JSON.stringify([q,lipsOf(s),s.eyes?.lash,s.eyes?.inner,s.eyes?.l,s.eyes?.r,s.age<14,s.age>16])
 if(slow?.on!==on)slow={on,folds:first.relief,fold:foldsOf(base,first.traits),foldOwn:skinOf(base),f:1,skin:like,fine:first.relief.fine,tint:tintOf(base,first.traits),own:lipsOf(base),s:0,last:''}
 f.traits(c);const q=c.traits;for(const k of['crease','creaseHigh','bag'])q[k]=first.traits[k];const tone=told('tone'),form=moved||!told('face',q),meshes=on.meshes.slice(0,keep);let strands=on.strands.slice(0,first.strands),shift=null,pressed='',fresh=form,late=false
 if(!form){c.fig={...was.fig,carried:true};c.face={...first.face,at:f.seat(was.fig)};c.relief=first.relief;c.lids=first.lids;c.gaze=first.gaze}
 c.folds=()=>{const k=foldsOf(spec,q);if(k===slow.fold)return slow.folds;if(k===foldsOf(base,first.traits))return first.relief;if(!fine&&(slow.last==='folds'||skinOf(spec)===slow.foldOwn&&slow.f<2)){slow.f++;late=true;return slow.folds}pressed=k;return null}
 for(const st of SI.order.steps(c,spec)){
  if(st.id==='bust')c.skin=form?{...was.skin.again(fig),...cutOf(like,M)}:{...like,...cutOf(like,M),p:like.p.subarray(0,M*3),n:like.n.subarray(0,M*3),uv:like.uv.subarray(0,M*2),mat:{}}
  else if(st.id==='tone'){st.run();if(!tone)shift=c.shift.mat}
  else if(st.id==='face'){if(!form)continue;f.form(c,c.skin);if(pressed)Object.assign(slow,{folds:c.relief,fold:pressed,foldOwn:skinOf(spec),f:0,last:'folds'})}
  else if(st.id==='complexion'){const k=tintOf(spec,q),lit=c.relief.fine,use=x=>form?f.same(c,c.skin,x):x.p.length===like.p.length&&(c.skin={...like,c:x.c,mat:x.mat});if(k===slow.tint&&lit===slow.fine&&use(slow.skin))continue;if(tone&&told('complexion',q)&&lit===first.relief.fine&&use(like))continue
   if(!fine&&(pressed||lipsOf(spec)===slow.own&&slow.s<2)&&use(slow.skin)){slow.s++;late=true;continue}
   f.tint(c,c.skin);fresh=true;const a=c.skin.c,h=roots(like,first.c);if(h.length===a.length)for(let i=0;i<a.length;i++)a[i]*=h[i];Object.assign(slow,{skin:c.skin,fine:lit,tint:k,own:lipsOf(spec),s:0,last:'skin'})}
  else if(st.id==='chest'){if(form||!told('chest',q)){if(tone&&told('chest',q))c.trunkMap=on.meshes[V].mat.map;meshes[V]=st.run().meshes[0]}}
  else if(st.id==='eyes'){if(fresh||!told('eyes',q)){const e=st.run();/* (an open mouth has more in it than a closed one) */meshes.length=V+!!was.trunk;meshes.push(...e.meshes);strands=e.strands}break}}
 f.done(c);meshes[0]=c.skin;return{c,meshes,strands,shift,late}}
/* ------------------------------------------------------------------ the clothes and the hair */
const own=s=>[s.wear,s.hair,s.beard,s.shift]
/* A garment that takes long (a laced bodice, a gown) and one number of it that is dragged to and fro: what was made for one length and for another gives every length between them, and a little beyond, as long as both have the same net.
   Every one that is really made joins the row; a hand that has stopped gets its own (fine). What changes the net (a button more, a neckline that cuts elsewhere) is made every time. */
const MANY=8;let row=null
const other=(a,b,at='')=>a===b?[]:a&&b&&typeof a==='object'&&typeof b==='object'?[...new Set([...Object.keys(a),...Object.keys(b)])].flatMap(k=>other(a[k],b[k],at+'/'+k)):[[at,a,b]]
const FORM=['p','n','uv','P'],size=m=>FORM.map(k=>m[k]?.length)+' '+m.idx?.length+' '+m.K,alike=(a,b)=>a.meshes.length===b.meshes.length&&a.strands.length===b.strands.length&&a.meshes.every((m,i)=>m===b.meshes[i]||size(m)===size(b.meshes[i]))&&a.strands.every((m,i)=>m===b.strands[i]||size(m)===size(b.strands[i]))
const mean=(a,b,t)=>{const of=(m,z)=>{if(m===z)return m;const o={...(t<.5?m:z)};for(const k of FORM)if(m[k]&&m[k]!==z[k]){const x=m[k],y=z[k],r=o[k]=new F4(x.length);for(let i=0;i<r.length;i++)r[i]=x[i]+(y[i]-x[i])*t}return o};return{...(t<.5?a:b),meshes:a.meshes.map((m,i)=>of(m,b.meshes[i])),strands:a.strands.map((m,i)=>of(m,b.strands[i]))}}
const worn=(b,spec,wide,fine)=>{const d=other(own(b.first.spec),own(spec)),one=d.length===1&&typeof d[0][2]==='number',v=one&&d[0][2];if(!one)row=null;else if(row?.b!==b||row.at!==d[0][0])row={b,at:d[0][0],ms:0,made:typeof d[0][1]==='number'?[{v:d[0][1],on:b}]:[]}
 const made=row?.made;if(one&&!fine&&row.ms>SI.carry.slow&&made.length>1){let i=made.findIndex(q=>q.v>v);i=Math.max(1,i<0?made.length-1:i);const x=made[i-1],y=made[i],t=(v-x.v)/(y.v-x.v);if(t>-.6&&t<1.6&&alike(x.on,y.on))return{on:mean(x.on,y.on,t),mean:true}}
 const t0=performance.now(),r=SI.steps.loose(b,spec,{wide});if(!r)return null;if(one&&r.b!==b&&(row.ms=performance.now()-t0)>SI.carry.slow){const i=made.findIndex(q=>q.v>=v);if(made[i]?.v!==v)made.splice(i<0?made.length:i,0,{v,on:r.b});if(made.length>MANY){let k=1;for(let j=2;j<made.length-1;j++)if(made[j+1].v-made[j-1].v<made[k+1].v-made[k-1].v)k=j;made.splice(k,1)}}return{on:r.b}}
/* ------------------------------------------------------------------ all together */
const hides=s=>!!SI.lightOf(s).hide
SI.carry=(spec,{last:b,wide,fine}={})=>{K??=SI.kernel.own();if(!K||!b?.first)return null;spec=SI.seen(spec);const was=b.first.spec,t0=performance.now(),took={};
 if(['seed','year','child','bare','attested'].some(k=>was[k]!==spec[k])||!spec.hair!==!was.hair||!spec.beard!==!was.beard||SI.bareChest(was)!==SI.bareChest(spec)||hides(was)!==hides(spec))return null
 // The clothes and the hair, on the figure as it was.
 const key=JSON.stringify(own(spec));if(lately?.b!==b||lately.key!==key||fine&&lately.mean){const r=worn(b,spec,wide,fine);if(!r)return null;lately={b,key,...r}}const on=lately.on;took.worn=performance.now()-t0
 const merged=spec.body?{...spec,...spec.body}:spec,first=b.first,moved=SI.steps.moved(b,spec);let t=performance.now(),fig;if(moved){fig=SI.order.figure(merged,first.fig);if(fig.p.length!==first.fig.p.length)return null}else fig={...first.fig,p:first.fig.p.slice(),n:first.fig.n.slice(),eyes:first.fig.eyes.map(e=>({...e}))};fig.spec=merged;fig.carried=true/* pose.js: nothing found for him serves an exact sitter */;took.figure=performance.now()-t;t=performance.now()
 const F=face(b,on,first,spec,fig,moved,wide,fine);took.face=performance.now()-t;t=performance.now();let rest=on.meshes.slice(first.meshes),locks=on.strands.slice(first.strands),shift=on.meshes[1],vest=b.ctx.vest?on.meshes[2]:null
 if(moved){if(held?.b!==on){held=null;held=bind(on,b,first);took.bind=performance.now()-t;t=performance.now()}const g=along(held,b.ctx.fig,fig);shift=g.meshes.get(1);if(vest)vest=g.meshes.get(2);rest=rest.map((m,i)=>g.meshes.get(i+first.meshes));locks=locks.map((m,i)=>g.strands.get(i+first.strands));took.along=performance.now()-t;t=performance.now()}
 if(F.shift)shift={...shift,mat:F.shift};F.meshes[1]=shift;if(vest)F.meshes[2]=vest;const meshes=[...F.meshes,...rest],strands=[...F.strands,...locks],c={...on.ctx,...F.c,dress:undefined,parts:on.ctx.parts,covers:on.ctx.covers,skin:F.meshes[0],shift,...(vest?{vest}:{})},r=SI.order.close(spec,c,meshes,strands,took,{wide});took.close=performance.now()-t;took.build=performance.now()-t0;for(const k in took)took[k]=Math.round(took[k]*10)/10;r.carried=true;r.late=F.late||!!lately.mean;return r}
SI.carry.ready=(b,{wide}={})=>{K??=SI.kernel.own();if(!K||!b?.first||b.steps.broken)return;row=null;if(lately?.b!==b||lately.on!==b)lately={b,key:JSON.stringify(own(b.first.spec)),on:b};if(held?.b!==b)held=bind(b,b,b.first)}
/* Nobody of the last sitters is held any more. */
SI.carry.forget=()=>{held=lately=slow=row=null}
SI.carry.slow=45 // ms: what a garment may take and still be made for every sight
SI.carry.size=()=>K?K.memory.buffer.byteLength:0
}
