/* Eyes, lids and lashes on the finished face. face.js calls these in turn; what an eye looks like is said in shade-eye.js (SI.eyeLook), how it answers light in the shader there.

   SI.eyes.looks(ctx)            -> [left, right] descriptions, each with gaze: both eyes look at the same point, unless one has a cast or is made of glass
   SI.eyes.aim(ctx, eye)         -> where one of ctx.fig.eyes looks, a direction
   SI.eyes.open(ctx, s, q, E)    sets the lids: moves the skin round the eyes so that the opening is a well drawn line, as open or heavy as asked
   SI.eyes.rims(ctx, s, q, E, colour, base) -> more skin: the thickness of both lids, with the dark line where the lashes stand, the wet lower edge, the pink corner by the nose
   SI.eyes.balls(ctx, E)         -> the two eyeballs with a clear front that stands out
   SI.eyes.lashes(ctx, q, E)     -> the lashes, real curved hairs in little tufts

   spec.eyes, beside the words in shade-eye.js, all optional and all allowed for one eye alone in r:{} or l:{}:
     lid 0 wide .. 1 heavy (.5)      size of the iris 1            crease 0..1 the fold line of the upper lid (0 none: a smooth lid)      creaseHigh -1..1 how high it runs
     fold 0..1 skin that hangs over the lid        sag 0..1 the outer end of the lid sinks        inner 0..1 a fold over the corner by the nose       bag 0..1 fullness under the eye
     tall -1 a narrow opening .. 1 a high one, whatever the lids do       shut 0..1 the upper lid comes down to the lower one (a wink, a sleeper)       squint 0..1 both lids drawn together, the lower one most
     bulge -1 deep set .. 1 standing out           lash {col '#hex', len, thick 0..2 (1 as usual)}
   Places on the lids are told in two numbers: X, the share of the ball's radius towards the ear, and e, the angle up from straight ahead of the head. */
{
const {clamp,mix,smooth,add,sub,mul,dot,cross,unit,len,normal,linear}=SI,IRIS=.385,PI=Math.PI
const span=(K,x)=>{let i=1;while(i<K.length-1&&K[i][0]<x)i++;const[a,b]=[K[i-1],K[i]];return mix(a[1],b[1],clamp((x-a[0])/((b[0]-a[0])||1)))}
/* How far the surface of an eye lies from the middle of the ball, in radii, at an angle a from where it looks: a ball with a smaller, steeper ball standing out in front. The same numbers are in the shader. */
const dome=(a,i)=>{if(a>i*1.12)return 1;const R=Math.sin(i),c=1.5*R,z=Math.cos(i)-1.118034*R,q=z*Math.sin(a);return Math.max(1,z*Math.cos(a)+Math.sqrt(Math.max(0,c*c-q*q)))}
/* Where the eyes look: at the painter (plus spec.gaze). A head that is turned away takes the eyes with it: they follow all the way for small turns, about two thirds beyond a quarter of a radian, never so far that
   the iris slips into the corner; the look then passes a little beside the viewer. It is one look: both eyes meet in one point.
   APART: nobody looks through the middle of the pupil. An eye that looks at a point has its pupil some four or five degrees further out (children a little more); eyes aimed exactly at the painter look like a squint. */
const EASY=.16,FAR=.15,APART=.078,soft=(v,k,m)=>Math.abs(v)<k?v:Math.sign(v)*(k+m*Math.tanh((Math.abs(v)-k)/m))
/* Where an eye of ctx.fig.eyes looks, for media that draw it themselves. */
const aim=(ctx,e)=>{const g=ctx.face?.eyes?.[ctx.fig.eyes.indexOf(e)]?.gaze;if(g)return g;const cam=ctx.camera,l=ctx.spec.gaze||[0,0],d=unit(sub([cam.at[0],cam.at[1]+ctx.fig.height*.05,cam.dist||24],e.c));return unit(add(add(d,unit(cross([0,1,0],d)),Math.tan(l[0])),[0,1,0],Math.tan(l[1])))}
const words=(spec,k)=>{const own=spec.eyes?.[k?'r':'l']||{};return(n,v)=>own[n]??spec.eyes?.[n]??v}
/* The same eyes for the next part of the face: `of` asks this spec, and what is added stays off the ones before. */
const again=(spec,E,look)=>E.map(o=>({...o,of:words(spec,o.k),...(look?{look:SI.eyeLook(spec,o.k?'r':'l')}:{})}))
function looks(ctx){const{fig,spec}=ctx,H=fig.head,cam=ctx.camera,g=spec.gaze||[0,0],[a,b]=fig.eyes,mid=mul(add(a.c,b.c),.5),to=sub([cam.at[0],cam.at[1]+fig.height*.05,cam.dist],mid),far=len(to),d=unit(to),side=unit(cross([0,1,0],d)),w=unit(add(add(d,side,Math.tan(g[0])),[0,1,0],Math.tan(g[1])))
 const turn=(x,y)=>{const c=Math.cos(y);return unit(add(add(mul(H.right,Math.sin(x)*c),H.front,Math.cos(x)*c),H.up,Math.sin(y)))},ax=Math.atan2(dot(w,H.right),dot(w,H.front)),x0=soft(ax,EASY,FAR)*smooth(1.46,1.16,Math.abs(ax))/* who is seen from the side looks before him, not out of the corner of his eye */,y0=soft(Math.asin(clamp(dot(w,H.up),-1,1)),.10,.10),point=add(mid,turn(x0,y0),far)
 return fig.eyes.map((e,k)=>{const out=k?-1:1,L=ctx.traits.look[k],v=unit(sub(point,e.c));let x=Math.atan2(dot(v,H.right),dot(v,H.front)),y=Math.asin(clamp(dot(v,H.up),-1,1));if(L.made){x*=.35;y*=.5}x=clamp(x-out*(L.cast[0]||0),-.62,.62);y=clamp(y+(L.cast[1]||0),-.40,.40);x+=out*(APART+.017*smooth(12,3,ctx.age))
  return{look:L,e,k,out,gaze:turn(x,y),x,y,iris:IRIS*L.size,of:words(spec,k),rx:mul(H.right,out)}})}
/* A lid as it is usually drawn, corner by the nose = 0, corner by the ear = 1: the upper one climbs steeply and is highest a little towards the nose, the lower one hangs lowest towards the ear. */
const UP=[[0,0],[.05,.21],[.10,.38],[.18,.62],[.28,.85],[.38,.97],[.46,1],[.56,.97],[.70,.83],[.82,.60],[.91,.35],[1,0]],LOW=[[0,0],[.05,.11],[.12,.22],[.22,.45],[.36,.76],[.50,.94],[.62,1],[.74,.93],[.85,.71],[.93,.43],[1,0]]
function open(ctx,s,q,E){const{fig}=ctx,H=fig.head,P=fig.p,R=fig.rest
 for(const o of E){const l=s.lids[o.k],e=o.e,put=Math.sin(o.x)*o.out
  {// Eyes that stand out or lie deep: the ball and everything round it, dying away over the socket.
   const b=clamp(+o.of('bulge',0),-1.5,1.5)*.034;if(b){e.c=add(e.c,H.front,b);for(const i of s.head){const x=R[i*3]*o.out-.3078,y=R[i*3+1]-7.2841,z=R[i*3+2]-1.2454;if(z<-.12)continue;const w=smooth(.34,.15,Math.hypot(x,y*1.25));if(w>0)for(let a=0;a<3;a++)P[i*3+a]+=H.front[a]*b*w}}}
  {// The figure's openings are too short for their irises, a doll's eyes, most of all in children: in a real one lie two and a half irises, not two. The corners go apart, the outer one more, and take the skin beside them along.
   const kid=smooth(16,6,ctx.age),O=.215+.055*kid,I=.105+.045*kid;for(const i of s.head){const x=R[i*3]*o.out-.3078,y=R[i*3+1]-7.2841;if(R[i*3+2]<1.02||R[i*3]*o.out<.02)continue;const w=smooth(.36,.15,Math.hypot(x,y*1.25));if(w>0)for(let a=0;a<3;a++)P[i*3+a]+=o.rx[a]*x*(x>0?O:I)*w}}
  const of=i=>{const v=[P[i*3]-e.c[0],P[i*3+1]-e.c[1],P[i*3+2]-e.c[2]];return[dot(v,o.rx)/len(v),Math.atan2(dot(v,H.up),dot(v,H.front))]},row=A=>A.map(i=>[...of(i),Math.abs(R[i*3])]).sort((a,b)=>a[0]-b[0]),U=row(l.up),D=row(l.lo),n=U.length-1
  const Xi=(U[0][0]+D[0][0])/2-.012,Xo=(U[n][0]+D[n][0])/2+.012,ei=(U[0][1]+D[0][1])/2,eo=(U[n][1]+D[n][1])/2,T=X=>(X-Xi)/(Xo-Xi),X=t=>mix(Xi,Xo,t),base=t=>mix(ei,eo,clamp(t)),N=40
  // What the bones and the flesh give, evened out, in shares of the height.
  const own=(A,sg)=>{let h=Array.from({length:N+1},(_,j)=>sg*(span(A,X(j/N))-base(j/N)));h[0]=h[N]=0;for(let k=0;k<4;k++)h=h.map((v,j)=>j&&j<N?(h[j-1]+2*v+h[j+1])/4:v);const m=Math.max(.02,...h);return t=>clamp(h[Math.round(clamp(t)*N)]/m)},oU=own(U,1),oL=own(D,-1)
  const late=q.late,sag=clamp(+o.of('sag',.45*late)),inner=clamp(+o.of('inner',0)),lid=clamp((o.of('lid',.5))+(o.look.veiled?.12:0)+(o.look.made?.08:0)+(ctx.rnd('lid'+o.k)()-.5)*.05),tg=clamp(T(put),.16,.84),lean=(tg-.47)*.30,bend=t=>clamp(t-lean*4*t*(1-t)*.5),t0=.10*inner,cut=t=>clamp((t-t0)/(1-t0))
  const up1=t=>mix(oU(t),span(UP,bend(cut(t))),.62)*smooth(t0-.001,t0+.05,t)*(1-.30*sag*smooth(.45,.95,t)),lo1=t=>mix(oL(t),span(LOW,bend(cut(t))),.62)*smooth(t0-.001,t0+.05,t)
  const tall=clamp(+o.of('tall',0),-1.2,1.2),shut=clamp(+o.of('shut',0)),squint=clamp(+o.of('squint',0)),gy=o.y,at=clamp(tg,.30,.70),hU=clamp((gy+o.iris*mix(.92,.20,lid)-base(tg))/up1(at),.07,.62)*(1+.36*tall)*(1-.34*squint),hL=clamp((base(tg)-gy*.7+o.iris*mix(.99,.74,lid))/lo1(at),.05,.44)*(1+.24*tall)*(1-.62*squint)
  o.eU=shut?t=>base(t)+mix(hU*up1(t),-hL*lo1(t),shut):t=>base(t)+hU*up1(t);o.eL=t=>base(t)-hL*lo1(t);o.T=T;o.X=X;o.t0=t0;o.wide=t=>mix(.30,1,smooth(0,.14,t)*smooth(1,.90,t));o.h=[hU,hL]
  // The same line as places on the standard head, to find the skin beside it.
  const rx=U.map((u,i)=>[(u[0]+D[i][0])/2,(u[2]+D[i][2])/2]);o.rest=t=>clamp(span(rx,X(t)),.166,.445)
  const dU=[],dL=[];for(let j=0;j<=N;j++){const t=j/N,w=smooth(0,.05,t)*smooth(1,.95,t);dU.push(clamp(o.eU(t)+.030*o.wide(t)-span(U,X(t)),-.42,.42)*w);dL.push(clamp(o.eL(t)-.050*o.wide(t)-span(D,X(t)),-.32,.32)*w)}
  const take=(A,t)=>{if(t<=0||t>=1)return 0;const k=t*N,i=Math.min(N-1,k|0);return mix(A[i],A[i+1],k-i)},hood=clamp(+o.of('fold',0)),L=l.list,ax=H.right
  for(let i=0;i<L.length;i+=3){const v0=L[i]*3,v=[P[v0]-e.c[0],P[v0+1]-e.c[1],P[v0+2]-e.c[2]],t=T(dot(v,o.rx)/len(v)),a=take(dU,t)*L[i+1]+take(dL,t)*L[i+2];if(!a)continue;const c=Math.cos(-a),z=Math.sin(-a),m=dot(ax,v)*(1-c),w=cross(ax,v);for(let k=0;k<3;k++)P[v0+k]=e.c[k]+v[k]*c+w[k]*z+ax[k]*m}
  // Skin that hangs over the lid: what lies above the fold line comes forward and down, more towards the ear.
  if(hood>.01)for(let i=0;i<L.length;i+=3){const j=L[i]*3,x=R[j]*o.out,y=R[j+1];if(R[j+2]<1.2||x<.14||x>.52)continue;const b=y-span(s.lidUp,clamp(x,.165,.443)),w=smooth(.008,.045,b)*smooth(.17,.07,b)*smooth(.15,.24,x)*smooth(.53,.42,x)*mix(.65,1,smooth(.26,.42,x))*hood;if(w<=0)continue;for(let k=0;k<3;k++)P[j+k]+=(H.front[k]*.020-H.up[k]*.036)*w}}}
/* A point of the ball's neighbourhood from X, e and the distance in radii. */
const spot=(o,H,X,e,r)=>{const c=Math.sqrt(Math.max(0,1-X*X))*r*o.e.r;return[0,1,2].map(k=>o.e.c[k]+o.rx[k]*X*r*o.e.r+(H.up[k]*Math.sin(e)+H.front[k]*Math.cos(e))*c)}
const shell=(o,H,X,e)=>{const c=Math.sqrt(Math.max(0,1-X*X)),d=o.rx.map((v,k)=>v*X+(H.up[k]*Math.sin(e)+H.front[k]*Math.cos(e))*c);return dome(Math.acos(clamp(dot(d,o.gaze),-1,1)),o.iris)}
const lashCol=(ctx,q,o)=>{const l=o.of('lash',{})||{};return l.col?linear(l.col):q.browCol.map((v,i)=>Math.max([.010,.007,.006][i],v*mix(.42,.60,smooth(.05,.3,v))))}
/* Whatever of the figure's own lids still stands in the opening goes behind the ball: the strips below are the edge that one sees. */
const clear=(ctx,s,o)=>{const P=ctx.fig.p,R=ctx.fig.rest,H=ctx.fig.head,c=o.e.c,r=o.e.r;for(const i of s.head){const x=R[i*3]*o.out,y=R[i*3+1];if(x<.12||x>.50||y<7.10||y>7.46||R[i*3+2]<1.16)continue;const v=[P[i*3]-c[0],P[i*3+1]-c[1],P[i*3+2]-c[2]],d=len(v);if(d>r*1.6)continue;const X=dot(v,o.rx)/d,t=o.T(X);if(t<.012||t>.988)continue;const e=Math.atan2(dot(v,H.up),dot(v,H.front)),u=clamp(t),w=o.wide(u);if(e>o.eU(u)+.014*w||e<o.eL(u)-.034*w)continue;const g=(shell(o,H,X,e)-.05)*r/d;for(let k=0;k<3;k++)P[i*3+k]=c[k]+v[k]*g}}
/* More skin. Two strips from corner to corner, each from the skin beside the lid over its edge to the ball. colour(f) -> the colour change of a place found with s.find; base: the skin's own colour; map: value of an unpainted place. */
const NS=46
function rims(ctx,s,q,E,colour,base){const{fig}=ctx,H=fig.head,at=ctx.face.at,p=[],n=[],c=[],uv=[],rest=[],idx=[],push=(P,N,C,x,y)=>{p.push(...P);n.push(...N);c.push(...C);uv.push(...s.uv(x,y));rest.push(x,y,s.z(x,y))},tint=(C,to,k)=>C.map((v,i)=>mix(v,to[i],k))
 for(const o of E){const lash=lashCol(ctx,q,o).map((v,i)=>v/base[i]),fair=smooth(.02,.16,lash[1]*base[1]),thin=clamp(+(o.of('lash',{})?.thick??1),0,2)*mix(1,.62,q.late),pink=[.52,.265,.225].map((v,i)=>mix([1.18,.72,.70][i],v*mix(.46,1,smooth(.03,.30,base[1]))/base[i],smooth(.05,.30,base[1])))/* on brown skin the rim of the lid is a warm dark brown, not a pale rose */;o.edge=[]
  for(const up of[1,-1]){const S=[],K=up>0?s.lidUp:s.lidLow;for(let j=0;j<=NS;j++){const u=j/NS,t=mix(u,.5-.5*Math.cos(PI*u),.45),x=o.rest(t)*o.out,y=span(K,Math.abs(x)),X=o.X(t),e=up>0?o.eU(t):o.eL(t),w=o.wide(t),a0=at(x,y+up*.024*w),a1=at(x,y+up*.013*w);if(!a0||!a1)continue;const f0=s.find(x,y+up*.024*w),f1=s.find(x,y+up*.013*w);S.push({t,x,y,X,e,w,a0,a1,c0:colour(f0),c1:colour(f1),r:len(sub(a1.at,o.e.c))/o.e.r})}
   if(S.length<9)continue;for(let k=0;k<5;k++){const Q=S.map(z=>[z.a0.at,z.a1.at,z.r]);for(let j=1;j<S.length-1;j++){for(const[m,key]of[[0,'a0'],[1,'a1']])S[j][key].at=Q[j][m].map((v,i)=>v*.5+(Q[j-1][m][i]+Q[j+1][m][i])*.25);S[j].r=Q[j][2]*.5+(Q[j-1][2]+Q[j+1][2])*.25}}
   const from=p.length/3,rows=6,edge=[];for(const z of S){const g=shell(o,H,z.X,z.e),ro=clamp(z.r+.016,g+.080,g+.20),d=unit(sub(z.a1.at,o.e.c)),near=smooth(.20,.03,z.t),sk=z.c1,red=tint(sk,pink,.45+.5*near);
     let R;if(up>0){const dk=clamp(.94*thin*(1-.40*fair)*smooth(.02,.20,z.t)*mix(1,.8,smooth(.9,1,z.t))),line=tint(sk.map((v,i)=>v*[.80,.62,.56][i]),lash.map(v=>v*.75),dk),under=tint(sk.map((v,i)=>v*[.52,.35,.31][i]),lash,.45*dk);
      R=[[add(z.a0.at,z.a0.n,.0014),z.c0],[add(z.a1.at,z.a1.n,.0034),tint(sk,lash,.10*dk)],[spot(o,H,z.X,z.e+.050*z.w,ro),tint(sk,line,.55)],[spot(o,H,z.X,z.e+.020*z.w,ro+.004),line],[spot(o,H,z.X,z.e,mix(g,ro,.62)),under],[spot(o,H,z.X,z.e-.002,g-.012),under]];edge.push({t:z.t,X:z.X,p:spot(o,H,z.X,z.e+.026*z.w,ro+.002),d,w:z.w,c:sk})}
     else{const wet=tint(red,sk.map((v,i)=>v*[.86,.68,.62][i]),.50*(1-near));
      R=[[add(z.a0.at,z.a0.n,.0014),z.c0],[add(z.a1.at,z.a1.n,.0034),tint(sk,sk.map((v,i)=>v*[.97,.86,.82][i]),.5)],[spot(o,H,z.X,z.e-.062*z.w,ro),tint(tint(sk,wet,.30),lash,.12*thin*(1-.5*fair)*smooth(.15,.5,z.t))],[spot(o,H,z.X,z.e-.036*z.w,ro-.008),tint(sk,wet,.75)],[spot(o,H,z.X,z.e-.008*z.w,mix(g,ro,.42)),wet],[spot(o,H,z.X,z.e+.004,g-.012),red]];edge.push({t:z.t,X:z.X,p:spot(o,H,z.X,z.e-.058*z.w,ro+.001),d,w:z.w,c:sk})}
     const ys=up>0?[.024,.013,.006,.002,0,0]:[-.024,-.013,-.006,-.002,0,0];R.forEach(([P,C],k)=>push(P,k===0?z.a0.n:k===1?z.a1.n:[0,0,0],C,z.x,z.y+ys[k]*z.w))}
   const J=S.length,flip=(up>0?1:-1)*o.out;for(let j=0;j<J-1;j++)for(let k=0;k<rows-1;k++){const a=from+j*rows+k,b=a+rows;flip>0?idx.push(a,a+1,b+1,a,b+1,b):idx.push(a,b+1,a+1,a,b,b+1)}
   // Normals of the strip itself; its outer rows keep those of the skin, so that no seam shows.
   const P=new Float32Array(p.slice(from*3)),I=[];for(let j=0;j<J-1;j++)for(let k=0;k<rows-1;k++){const a=j*rows+k,b=a+rows;flip>0?I.push(a,a+1,b+1,a,b+1,b):I.push(a,b+1,a+1,a,b,b+1)}const nn=SI.normals(P,I);
   for(let j=0;j<J;j++)for(let k=1;k<rows;k++){const a=(j*rows+k)*3,b=(from*3)+a;let v=[nn[a],nn[a+1],nn[a+2]];const out=unit(sub([P[a],P[a+1],P[a+2]],o.e.c));if(k<4&&dot(v,out)<0)v=mul(v,-1);if(k===1)v=unit(add(mul(S[j].a1.n,.75),v,.25));for(let m=0;m<3;m++)n[b+m]=v[m]}
   o.edge.push(edge)}
  // The little red body in the corner by the nose.
  {const t=.036+o.t0,k=1-clamp(+o.of('inner',0))*.85,X=o.X(t),e=(o.eU(t)+o.eL(t))/2,g=shell(o,H,X,e),mid=spot(o,H,X,e,g-.010),d=unit(sub(mid,o.e.c)),a=unit(sub(spot(o,H,X+.02,e,g),mid)),A=unit(sub(a,mul(d,dot(a,d)))),B=cross(d,A),from=p.length/3,I=6,J=16,rr=o.e.r,r=ctx.rnd('corner'+o.k),x=.180*o.out,y=7.266;if(k>.2)for(let i=0;i<=I;i++)for(let j=0;j<J;j++){const u=i/I*PI/2,v=j/J*2*PI,b=1+(r()-.5)*.05,sx=Math.sin(u)*Math.cos(v)*.078*k*b,sy=Math.sin(u)*Math.sin(v)*.052*k*b,sz=Math.cos(u)*.024*b;push(add(add(add(mid,A,sx*rr),B,sy*rr),d,sz*rr),unit(add(add(mul(A,sx*3.2),B,sy*5),d,.55)),pink.map((v,m)=>v*[.90,.82,.82][m]*mix(.86,1.04,Math.cos(u))),x,y);if(i<I){const q=from+i*J+j,w=from+i*J+(j+1)%J;idx.push(q,q+J,w+J,q,w+J,w)}}}}
 return{p,n,c,uv,rest,idx}}
/* The eyeballs: finer in front, each corner told how it lies under the lids. */
function balls(ctx,E){const H=ctx.fig.head,top=Math.min(...E.map(o=>Math.sin(o.eU(clamp(o.T(Math.sin(o.x)*o.out),.2,.8))-o.y)/Math.sin(o.iris)));return E.map(o=>{const{e,gaze,iris}=o,A=unit(cross(H.up,gaze)),B=cross(gaze,A),I=46,J=56,A1=iris*1.2,n=(I+1)*(J+1),p=new Float32Array(n*3),nn=new Float32Array(n*3),c=new Float32Array(n*3),uv=new Float32Array(n*2),idx=new Uint32Array(I*J*6);let q=0,w=0;
  for(let i=0;i<=I;i++){const a=i<=18?i/18*A1:i<=40?mix(A1,1.12,(i-18)/22):mix(1.12,2.1,(i-40)/6),g=dome(a,iris),sa=Math.sin(a),ca=Math.cos(a);for(let j=0;j<=J;j++,q++){const b=j/J*2*PI,x=sa*Math.cos(b),y=sa*Math.sin(b);let X=0,U=0,F=0;for(let k=0;k<3;k++){const d=A[k]*x+B[k]*y+gaze[k]*ca;p[q*3+k]=e.c[k]+d*g*e.r;nn[q*3+k]=d;X+=d*o.rx[k];U+=d*H.up[k];F+=d*H.front[k]}uv[q*2]=.5+x*.5;uv[q*2+1]=.5+y*.5;
    const t=o.T(X),z=Math.atan2(U,F),cx=Math.sqrt(Math.max(0,1-X*X)),off=t<0?t:t>1?1-t:0;c[q*3]=(o.eU(clamp(t))-z)*cx+off;c[q*3+1]=(z-o.eL(clamp(t)))*cx+off;c[q*3+2]=smooth(.04+o.t0,.19+o.t0,t);
    if(i<I&&j<J){const k=i*(J+1)+j;idx[w++]=k;idx[w++]=k+J+2;idx[w++]=k+1;idx[w++]=k;idx[w++]=k+J+1;idx[w++]=k+J+2}}}
  o.up=B;o.top=top;return{p,n:nn,c,uv,idx,mat:{kind:'eye',centre:e.c,gaze,iris:o.look.iris,pupil:o.look.pupil,shine:1,rough:.2,id:2,eye:{look:o.look,c:e.c,r:e.r,gaze,up:B,nose:-o.out,iris,top}}}})}
/* Lashes stand on the outer edge of the lid, a few rows deep: they leave it forwards and a little down, then turn up; the lower ones are short, sparse and turn down. Neighbours lean together at the tips.
   Men's are as long as women's; children's look longer because the face is small; with the years they thin out, and on a lid without a fold they come out straighter.
   A hair takes light from the side where the skin behind it lies in shade; `even` keeps the two together. */
function lashes(ctx,q,E){const H=ctx.fig.head,list=[],r=ctx.rnd('lash'),K=6,key=unit(SI.lightOf(ctx.spec).key),ground=linear(ctx.spec.skin?.col||'#d8a98e');for(const o of E){const l=o.of('lash',{})||{},base=lashCol(ctx,q,o),thick=clamp(+(l.thick??1),0,2.5)*mix(1,.55,q.late),long=clamp(+(l.len??1),0,2.5)*mix(1,.80,q.late),grey=smooth(66,90,ctx.age)*.35,curl=mix(.55,1,clamp(+o.of('crease',.8)));if(!thick||!long)continue
  o.edge.forEach((edge,low)=>{const n=Math.round((low?22:56)*thick),at=t=>{let i=1;while(i<edge.length-1&&edge[i].t<t)i++;const a=edge[i-1],b=edge[i],k=clamp((t-a.t)/((b.t-a.t)||1));return{p:SI.lerp(a.p,b.p,k),d:unit(SI.lerp(a.d,b.d,k)),c:SI.lerp(a.c,b.c,k)}};let tuft=0,left=0
   for(let i=0;i<n;i++){const t=clamp((low?.20:.10)+(low?.76:.875)*(i+r()*.9)/n);if(!left){left=1+Math.floor(r()*3);tuft=t+.012*(r()-.3)}left--;const f=at(t),far=smooth(.15,.75,t),L=(low?.026:.050)*long*(low?.55+.6*r():mix(.55,.92,far*smooth(1.10,.80,t))*(.72+.42*r())),side=(tuft-t)*2.2+(t-.42)*(low?1.0:1.10)+normal(r)*.05,dir=unit(add(add(add(mul(f.d,.75),H.front,.55),o.rx,side),H.up,low?-.42:-.16)),turn=low?-.10:(.34+.20*r())*curl,pts=[];
    for(let k=0;k<K;k++){const z=k/(K-1);pts.push(add(add(add(f.p,dir,L*z*(1-.12*z)),H.up,L*turn*z*z*(1+.3*z)),o.rx,L*side*.18*z*z))}
    const cover=(low?.26:mix(.34,.52,far))*(.8+.4*r()),g=r()<grey?.5:0,nl=dot(f.d,key),tl=dot(unit(sub(pts[3],pts[0])),key),even=clamp((Math.max(0,(nl+.18)/1.39)+.22)/(.8*mix(Math.max(nl*.6+.4,0),Math.sqrt(Math.max(0,1-tl*tl)),.62)+.22),.40,1.05),skin=ground.map((v,m)=>v*f.c[m]*.8*even);list.push({pts,w:low?.0007:.0010,col:[...base.map((v,m)=>mix(skin[m]*[.92,.84,.80][m],mix(v,.42,g)*(.8+.4*r())*even,cover)),.03]})}})}
 return list}
SI.eyes={IRIS,dome,looks,aim,again,open,clear,rims,balls,lashes,spot,shell}
}
