/* The study: what a good draughtsman would set down about this sitter, before any style begins. Lines that are true curves, tones that are planned, locks, folds and fingers with a front and a back.
     const S=SI.study(B)            one study for each sitter (B from SI.sitter), kept with B; nothing is worked out before it is asked for
     S.outline  S.face  S.tones(n)  S.form  S.hair  S.cloth  S.hands
   The contract (types, units, order, names) is in docs/ENGINE.md, "The study". The parts live in study-face.js, study-hair.js, study-cloth.js and study-hands.js; here are the types, the things, the outline, the tones, the form and the tools.
   Units: pixels of B, x to the right, y down. S.u is a hundredth of the head (crown to chin), S.mm a millimetre at life size. */
{
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},hyp=(x,y)=>Math.sqrt(x*x+y*y)
const PARTS={},kept=new WeakMap()
/* What the pixels belong to. */
const SKIN=1,HAIR=2,BEARD=3,CLOTH=4,HARD=5,HAND=6,KINDS=['','skin','hair','beard','cloth','hard','hand','hand']
/* lazy(o, {name: make}): a value that is made when it is first asked for, and what it cost by itself goes into S.ms. */
const lazy=(o,list,S,pre='')=>{for(const k in list)Object.defineProperty(o,k,{configurable:true,enumerable:true,get(){const t=performance.now(),had=S?S.inner:0;if(S)S.inner=0;const v=list[k]();Object.defineProperty(o,k,{value:v,writable:true,enumerable:true,configurable:true});if(S){const all=performance.now()-t;S.ms[pre+k]=all-S.inner;S.inner=had+all}return v}});return o}

/* ------------------------------------------------------------------ curves */
/* Whittaker's smoother: the curve that bends least and stays near the points; W says how much each point is trusted, lam how much bending costs. X, Y are changed. */
const solve=(X,Y,W,a,n,lam)=>{if(n<4)return;const d=new Float64Array(n),c=new Float64Array(n),e=new Float64Array(n);let d1=0,d2=0,c1=0,c2=0,e1=0,e2=0;
 for(let i=0;i<n;i++){const j=a+i,w=W[j],A=i===0||i===n-1?1:i===1||i===n-2?5:6,b=i===n-1?0:i===0||i===n-2?-2:-4,f=i<n-2?1:0,D=w+lam*A-c1*c1*d1-e2*e2*d2,C=(lam*b-d1*c1*e1)/D,E=lam*f/D;let x=w*X[j],y=w*Y[j];if(i){x-=c1*X[j-1];y-=c1*Y[j-1]}if(i>1){x-=e2*X[j-2];y-=e2*Y[j-2]}X[j]=x;Y[j]=y;d[i]=D;c[i]=C;e[i]=E;d2=d1;d1=D;c1=C;e2=e1;e1=E}
 for(let i=n-1;i>=0;i--){const j=a+i;let x=X[j]/d[i],y=Y[j]/d[i];if(i<n-1){x-=c[i]*X[j+1];y-=c[i]*Y[j+1]}if(i<n-2){x-=e[i]*X[j+2];y-=e[i]*Y[j+2]}X[j]=x;Y[j]=y}}
/* Where a line has a corner: it turns by more than `turn` within a short way, and just as much within half of that way. */
const cornersOf=(X,Y,n,closed,span,turn)=>{const out=[],m=Math.max(2,Math.round(span)),h=Math.max(1,m>>1),at=(i,k)=>closed?((i+k)%(n-1)+(n-1))%(n-1):clamp(i+k,0,n-1),bend=(i,m)=>{const a=at(i,-m),b=at(i,m),ux=X[i]-X[a],uy=Y[i]-Y[a],vx=X[b]-X[i],vy=Y[b]-Y[i];return Math.abs(Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy))},i0=closed?0:m,i1=closed?n-1:n-m;let best=0,bi=-1
 for(let i=i0;i<i1;i++){const t=bend(i,m);if(t>turn&&bend(i,h)>.72*t){if(bi>=0&&i-bi>m){out.push(bi);best=0}if(t>best){best=t;bi=i}}else if(bi>=0&&i-bi>m){out.push(bi);bi=-1;best=0}}if(bi>=0)out.push(bi);return out}
/* fit(X, Y, {closed, u, tol, long, corner, step}) -> {P, n, corners, at}: a smooth curve through steps of pixels. It may leave the points by `tol` pixels at no cost and no further than it must, so an edge of steps becomes one bow, while an ear keeps its form.
   corner: the turn (degrees) that counts as a corner, 0 none; long: the length of the waves that go; at: for each point of the curve, where it was in the list that came in. */
const fit=(X0,Y0,{closed=false,u=4,tol=.62,long=8,corner=62,step,slack}={})=>{let n=X0.length;if(n<3){const P=new Float32Array(n*2);for(let i=0;i<n;i++){P[i*2]=X0[i];P[i*2+1]=Y0[i]}return{P,n,corners:[],at:Float32Array.from({length:n},(_,i)=>i)}}
 let C=corner?cornersOf(X0,Y0,n,closed,Math.max(5,2.4*u),corner*Math.PI/180).filter(i=>!slack||slack(X0[i],Y0[i])<1.6):[],X,Y,off=0,pad=0
 if(closed&&C.length){/* begin at a corner */const s=C[0],m=n-1;X=new Float64Array(n);Y=new Float64Array(n);for(let i=0;i<n;i++){X[i]=X0[(s+i)%m];Y[i]=Y0[(s+i)%m]}C=C.map(c=>c-s);off=s}
 else if(closed){const m=n-1;pad=Math.min(m,Math.ceil(long*u*1.5));X=new Float64Array(m+2*pad+1);Y=new Float64Array(X.length);for(let i=0;i<X.length;i++){const j=((i-pad)%m+m)%m;X[i]=X0[j];Y[i]=Y0[j]}}else{X=Float64Array.from(X0);Y=Float64Array.from(Y0)}
 const N=X.length,ox=X.slice(),oy=Y.slice(),W=new Float64Array(N).fill(1),lam=(long*u/6.2832)**4,cuts=[0,...C.filter(c=>c>2&&c<N-3),N-1];const G=slack?ox.map((x,i)=>slack(x,oy[i])):null;if(G)for(let i=0;i<N;i++)W[i]=1/(G[i]*G[i]);if(!pad)for(const c of cuts)W[c]=1e5
 for(let t=0;t<4;t++){if(t){X.set(ox);Y.set(oy)}for(let k=0;k+1<cuts.length;k++)solve(X,Y,W,cuts[k],cuts[k+1]-cuts[k]+1,lam);if(t===3)break;let far=0;for(let i=0;i<N;i++){const e=hyp(X[i]-ox[i],Y[i]-oy[i])/tol/(G?G[i]:1);if(e>1&&W[i]<9e4){W[i]=Math.min(400,W[i]*e*e*(e>2?4:1.5));far=1}}if(!far)break}
 const a=pad,b=pad?pad+n-1:N-1,st=step||clamp(.5*u,1.25,2.6),keep=(pad?[a,b]:cuts),px=[],py=[],at=[],corners=[]
 for(let k=0;k+1<keep.length;k++){const i0=keep[k],i1=keep[k+1];let L=0;for(let i=i0;i<i1;i++)L+=hyp(X[i+1]-X[i],Y[i+1]-Y[i]);const m=Math.max(1,Math.round(L/st)),d=L/m;if(k)corners.push(px.length);let i=i0,s=0;for(let j=0;j<m;j++){const t=j*d;let l=hyp(X[i+1]-X[i],Y[i+1]-Y[i]);while(s+l<t&&i<i1-1){s+=l;i++;l=hyp(X[i+1]-X[i],Y[i+1]-Y[i])}const f=l?clamp((t-s)/l):0;px.push(X[i]+(X[i+1]-X[i])*f);py.push(Y[i]+(Y[i+1]-Y[i])*f);at.push(i+f-pad+off)}}
 px.push(closed?px[0]:X[b]);py.push(closed?py[0]:Y[b]);at.push(b-pad+off);const m=px.length,P=new Float32Array(m*2),m0=n-1;for(let i=0;i<m;i++){P[i*2]=px[i];P[i*2+1]=py[i]}return{P,n:m,corners:closed&&C.length?[0,...corners]:corners,at:Float32Array.from(at,v=>closed?v%m0:v)}}

/* ------------------------------------------------------------------ paths */
/* path({name, P, ...}) -> Path, with everything that was not said filled in. P: Float32Array x,y,... or a list of [x, y]; W a number or one for each point (half width, px), K how strongly it is seen, D how dark its owner is beside it. */
const path=o=>{const P=o.P instanceof Float32Array?o.P:Float32Array.from(o.P.flat()),n=P.length/2,each=(v,d)=>v==null?new Float32Array(n).fill(d):typeof v==='number'?new Float32Array(n).fill(v):v instanceof Float32Array?v:Float32Array.from(v),q={name:'',part:'',kind:'edge',of:0,layer:0,rank:.5,closed:false,corners:[],spans:[],...o,P,n,W:each(o.W,1),K:each(o.K,1),D:each(o.D,.5)};let L=0;for(let i=1;i<n;i++)L+=hyp(P[i*2]-P[i*2-2],P[i*2+1]-P[i*2-1]);q.len=L;return q}
/* A piece of a path, from point a to point b. */
const slice=(p,a,b,o={})=>{a=Math.max(0,a|0);b=Math.min(p.n-1,b|0);const cut=V=>V&&V.subarray?V.slice(a,b+1):V;return path({...p,closed:false,P:p.P.slice(a*2,b*2+2),W:cut(p.W),K:cut(p.K),D:cut(p.D),back:cut(p.back),corners:p.corners.filter(c=>c>a&&c<b).map(c=>c-a),...(p.joints?{joints:p.joints.filter(c=>c>a&&c<b).map(c=>c-a)}:{}),spans:p.spans.filter(s=>s.b>a&&s.a<b).map(s=>({...s,a:Math.max(0,s.a-a),b:Math.min(b,s.b)-a})),...o})}
const reverse=p=>{const n=p.n,P=new Float32Array(n*2),f=V=>V&&V.subarray?V.slice().reverse():V;for(let i=0;i<n;i++){P[i*2]=p.P[(n-1-i)*2];P[i*2+1]=p.P[(n-1-i)*2+1]}return{...p,P,W:f(p.W),K:f(p.K),D:f(p.D),back:f(p.back),corners:p.corners.map(c=>n-1-c).reverse(),...(p.joints?{joints:p.joints.map(c=>n-1-c).reverse()}:{}),spans:p.spans.map(s=>({...s,a:n-1-s.b,b:n-1-s.a})).reverse()}}
/* ease(V, k): a row of numbers without jumps (k rounds). */
const ease=(V,k=3,closed)=>{const n=V.length;for(let t=0;t<k;t++){let p=closed?V[n-2]:V[0];const f=V[0];for(let i=0;i<n;i++){const o=V[i],q=i<n-1?V[i+1]:closed?f:o;V[i]=.25*p+.5*o+.25*q;p=o}}return V}
/* The pulls of the hand: a path is not one endless wire. Cut at corners, at the path's `joints` (where one form stops and the next begins: brow, socket, hollow of the cheek, chin), where the line is lost, and after `long` millimetres (at life size); the next pull starts a little before the last one ended and beside it.
   o: {long: [30, 80], over: [2, 7], drift: [.1, .5] (mm beside the true edge, slowly to and fro, never so quick that it trembles), least: .06 (K below which nothing is drawn), taper: [.25, .35] (share of a pull over which it swells and runs out), swell: .25, seed}
   -> [{P, W, K, D, n, len, of: the path, a, b, first, last}] W already has the swelling in it. The same for the same path, whatever else is drawn. */
const pulls=(S,p,o={})=>{const{long=[30,80],over=[2,7],drift=[.1,.5],least=.06,taper=[.25,.35],swell=.25}=o,r=SI.random(SI.support.hash(S.seed,'pull '+p.name+' '+p.of+' '+(p.id??0)+' '+(o.seed||0))),mm=S.mm,out=[],n=p.n;let i=0
 /* a firm line has its own breadth to its ends: it is one pull, neither cut nor run out, for it may end in full strength where something lies over it */if(p.firm){while(i<n){while(i<n&&p.K[i]<least)i++;let j=i;while(j<n&&p.K[j]>=least)j++;if(j-i>1)out.push({P:p.P.subarray(i*2,j*2),W:p.W.subarray(i,j),K:p.K.subarray(i,j),D:p.D.subarray(i,j),n:j-i,len:p.len*(j-i)/n,of:p,a:i,b:j-1,first:true,last:true});i=j}return out}
 const cuts=new Set(p.corners),ofHand=(p.thing==='hand'||p.part==='hands'),joints=new Set(ofHand?[]:p.joints||[]),bones=new Set(ofHand?p.joints||[]:[])/* a finger is drawn from joint to joint, each pull a little over the last */;while(i<n-1){while(i<n&&p.K[i]<least)i++;let j=i;while(j<n-1&&p.K[j+1]>=least&&!(cuts.has(j)&&j>i))j++;if(j-i<2){i=Math.max(j,i+1);continue}
  let a=i,back_=-1;const first=a;while(a<j){let L=mix(long[0],long[1],r())*mm,b=a,l=0;let bone=false;while(b<j&&l<L){l+=hyp(p.P[b*2+2]-p.P[b*2],p.P[b*2+3]-p.P[b*2+1]);b++;if(l>7*mm&&bones.has(b)){bone=true;break}}let rest=0;for(let k=b;k<j&&rest<L;k++)rest+=hyp(p.P[k*2+2]-p.P[k*2],p.P[k*2+3]-p.P[k*2+1]);if(!bone&&rest<.45*L)b=j;/* where one form stops and the next begins the hand sets down anew */let at=false;if(joints.size)for(let k=a+4;k<=Math.min(b,j-4);k++)if(joints.has(k)){b=k;at=true;break}
   const m=b-a+1,P=new Float32Array(m*2),W=new Float32Array(m),K=p.K.slice(a,b+1),D=p.D.slice(a,b+1),am=mix(drift[0],drift[1],r())*mm*(p.steady??1)*(r()<.5?-1:1),ph=r()*6.28,fr=.35+r()*.6,t0=taper[0]*(.6+.8*r()),t1=taper[1]*(.6+.8*r()),off=i=>mm*Math.min(1,1.8*p.W[i]/mm,((b-a)*p.len/n)/(26*mm)),aside=[a!==first&&joints.has(back_)?-.45*off(a):0,at?.75*off(b):0];let len=0
   for(let k=0;k<m;k++){const q=a+k,q0=Math.max(a,q-1),q1=Math.min(b,q+1),tx=p.P[q1*2]-p.P[q0*2],ty=p.P[q1*2+1]-p.P[q0*2+1],tl=hyp(tx,ty)||1,t=k/(m-1||1),d=am*Math.sin(ph+t*6.28*fr)*Math.min(1,4*t,4*(1-t)),e=smooth(0,t0,t)*smooth(0,t1,1-t),dd=d+aside[0]*Math.max(0,1-t/.3)**2+aside[1]*Math.max(0,1-(1-t)/.3)**2;P[k*2]=p.P[q*2]-ty/tl*dd;P[k*2+1]=p.P[q*2+1]+tx/tl*dd;W[k]=p.W[q]*mix(.22,1+swell*Math.sin(t*3.1416),e);if(k)len+=hyp(P[k*2]-P[k*2-2],P[k*2+1]-P[k*2-1])}
   out.push({P,W,K,D,n:m,len,of:p,a,b,first:a===first,last:b===j});if(b>=j)break;back_=b;let back=mix(over[0],over[1],r())*mm,c=b;while(c>a+2&&back>0){back-=hyp(p.P[c*2]-p.P[c*2-2],p.P[c*2+1]-p.P[c*2-1]);c--}a=c}
  i=j}return out}
/* The band of a stroke as a closed ring, for whoever fills polygons. */
const ribbon=(P,W,n=P.length/2)=>{const R=new Float32Array(n*4);for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1),x=P[b*2]-P[a*2],y=P[b*2+1]-P[a*2+1],l=hyp(x,y)||1,w=W.length?W[i]:W;R[i*2]=P[i*2]-y/l*w;R[i*2+1]=P[i*2+1]+x/l*w;const j=(2*n-1-i)*2;R[j]=P[i*2]+y/l*w;R[j+1]=P[i*2+1]-x/l*w}return R}

/* ------------------------------------------------------------------ the walk round the pixels */
/* trace(T, {w, h, box, front(a, b), crease(q, p, step), ground}) -> [{X, Y, own, back, closed, a, b}] T: a label for each pixel. The cracks between unlike pixels, from one meeting of three to the next; `own` is the label in front and lies on the right hand all along,
   back the label behind it at each point. At a meeting the outline of the one in front runs on. crease says whether there is an edge between two pixels of the same label (1 yes, 2 if it carries on one); soft: the same as numbers for each label, for study.c: how deep a step is an edge, and how deep if it only carries one on. */
const trace=(T,{w,h,box=[1,1,w-1,h-1],front=(a,b)=>a>b?a:b,crease,soft,deep,slight=0,nearer,skip})=>{const n=w*h,Q=soft&&SI.quick?.(n),x0=Math.max(1,box[0]),y0=Math.max(1,box[1]),x1=Math.min(w-2,box[2]),y1=Math.min(h-2,box[3]),arms=[],ends=new Map();let E,meet,all,tips,na=0;
 /* a whole sheet with steps in it: study.c, the same as below */if(Q){Q.open();const S=new Float64Array(512).fill(1e30);soft.forEach((v,i)=>{if(v)S.set(v,i*2)});const a=[Q.in(T),Q.in(deep),w,h,x0,y0,x1,y1,slight,Q.copy(S),Q.get(n,1),Q.get(n),Q.get(n),Q.get(1)];na=Q.x.s_cracks(...a);const B=Q.buffer;E=new Uint8Array(B,a[10],n);all=new Int32Array(B,a[11],na);tips=new Int32Array(B,a[12],new Int32Array(B,a[13],1)[0]);meet=Q.bytes(Q.zero(Q.get(n,1),n),n)}
 else{E=new Uint8Array(n);meet=new Uint8Array(n);all=new Int32Array(1<<14);tips=[]}
 const put=v=>{if(na===all.length){const N=new Int32Array(na*2);N.set(all);all=N}all[na++]=v}
 /* most places lie beside their like at the same depth: only the others are asked */if(Q);else if(crease)for(let y=y0;y<=y1;y++)for(let q=y*w+x0,e1=y*w+x1;q<=e1;q++){const t=T[q],l=T[q-1],u=T[q-w];let e=0;if(t!==l)e=1;else if(t){const v=deep[q]-deep[q-1];if(v>slight||v<-slight){const c=crease(q,q-1,1);e=c===1?1:c===2?4:0}}if(t!==u)e|=2;else if(t){const v=deep[q]-deep[q-w];if(v>slight||v<-slight){const c=crease(q,q-w,w);e|=c===1?2:c===2?8:0}}if(e)E[q]=e}
 else{/* four at a time where all is alike */const F=w%4||T.byteOffset%4||T.BYTES_PER_ELEMENT>1?null:new Uint32Array(T.buffer,T.byteOffset,T.length>>2),w4=w>>2;for(let y=y0;y<=y1;y++)for(let q=y*w+x0,e1=y*w+x1;q<=e1;){const t=T[q],l=T[q-1],u=T[q-w];if(t===l&&t===u){q++;if(F&&!(q&3)){const v=t*0x1010101;let k=q>>2;while((k<<2)+3<=e1&&F[k]===v&&F[k-w4]===v)k++;q=k<<2}continue}let e=0;if(t!==l&&(!skip||!skip(t,l)))e=1;if(t!==u&&(!skip||!skip(t,u)))e|=2;E[q++]=e}}
 const deg=v=>(E[v]&1)+(E[v]>>1&1)+(E[v-w]&1)+(E[v-1]>>1&1)
 if(!Q){const E4=w%4?null:new Uint32Array(E.buffer,0,n>>2);for(let y=y0;y<=y1+1;y++)for(let q=y*w+x0,e1=y*w+x1+1;q<=e1;q++){if(!((E[q]&3)|(E[q-1]&2)|(E[q-w]&1))){if(E4&&(q&3)===3&&!E[q]){let k=q+1>>2;while((k<<2)+3<=e1&&!E4[k]&&!E4[k-(w>>2)])k++;q=(k<<2)-1}continue}put(q);if(crease&&deg(q)===1)tips.push(q)}all=all.subarray(0,na)}
 for(const q of tips){let v=q;const cut=[];while(cut.length<4&&deg(v)===1){const c=E[v]&1?[v,1,v+w]:E[v]&2?[v,2,v+1]:E[v-w]&1?[v-w,1,v-w]:[v-1,2,v-1];E[c[0]]&=~c[1];cut.push(c);v=c[2]}if(deg(v)<2)for(const c of cut)E[c[0]]|=c[1]}
 for(const q of all){const k=deg(q);if(k>2)meet[q]=1}
 /* m: the way it goes; 0 right 1 down 2 left 3 up. R: the pixel on the right hand, L on the left */
 const LONG=40000,Vs=new Int32Array(LONG+2),As=new Int32Array(LONG+2),Bs=new Int32Array(LONG+2),go=(v,m)=>{const v0=v;let c=0,R=As,L=Bs;Vs[0]=v;for(;c<LONG;){let t=-1;for(let bit=0;bit<3;bit+=2){if(bit&&(c<5||meet[v]))break;const b1=1<<bit,b2=2<<bit;if(m!==2&&E[v]&b2){E[v]&=~b2;t=v+1;R[c]=v;L[c]=v-w;m=0}else if(m!==3&&E[v]&b1){E[v]&=~b1;t=v+w;R[c]=v-1;L[c]=v;m=1}else if(m!==0&&E[v-1]&b2){E[v-1]&=~b2;t=v-1;R[c]=v-1-w;L[c]=v-1;m=2}else if(m!==1&&E[v-w]&b1){E[v-w]&=~b1;t=v-w;R[c]=v-w;L[c]=v-w-1;m=3}if(t>=0)break}if(t<0)break;v=t;Vs[++c]=v;if(meet[v]||v===v0)break}
  if(!c)return;let s=0;for(let i=0;i<c;i+=Math.max(1,c>>4)){const a=T[R[i]],b=T[L[i]];s+=(a===b?(nearer?nearer(R[i],L[i]):true):front(a,b)===a)?1:-1}const flip=s<0,V=Vs;if(flip){V.subarray(0,c+1).reverse();R=Bs;L=As;R.subarray(0,c).reverse();L.subarray(0,c).reverse()}
  const closed=V[0]===V[c],X=new Float32Array(c+2),Y=new Float32Array(c+2),back=new Uint8Array(c+2),q=new Int32Array(c+2);let ya=V[0]/w|0,xa=V[0]-ya*w;X[0]=xa;Y[0]=ya;for(let i=0;i<c;i++){const d=V[i+1]-V[i];let x=xa,y=ya;if(d===1)x++;else if(d===-1)x--;else if(d===w)y++;else y--;X[i+1]=(xa+x)/2;Y[i+1]=(ya+y)/2;xa=x;ya=y;back[i+1]=T[L[i]];q[i+1]=R[i]}X[c+1]=xa;Y[c+1]=ya;back[0]=back[1];back[c+1]=back[c];q[0]=q[1];q[c+1]=q[c]
  const e={X,Y,q,back,own:T[R[c>>1]],closed,v0:V[0],v1:V[c],a:meet[V[0]],b:meet[V[c]]};arms.push(e);if(!closed)for(const v of[e.v0,e.v1])if(meet[v]){if(!ends.has(v))ends.set(v,[]);ends.get(v).push(e)}}
 for(const v of all){const k=deg(v);if(k&&k!==2)while(deg(v)>0)go(v,-1)}for(const v of all)while(E[v]&3)go(v,-1)
 const dir=(e,first)=>{const m=e.X.length,i=first?0:m-1,j=first?Math.min(m-1,9):Math.max(0,m-10),x=e.X[j]-e.X[i],y=e.Y[j]-e.Y[i],l=hyp(x,y)||1;return[x/l,y/l]}
 /* the outline of the one in front always runs on; an edge inside one thing only if it goes the same way */for(const[v,L]of ends)for(;;){let best=-9,p=null;for(let i=0;i<L.length;i++)for(let j=0;j<L.length;j++){const e=L[i],f=L[j];if(i===j||e===f||e.own!==f.own||e.v1!==v||f.v0!==v||e.gone||f.gone)continue;const a=dir(e,false),b=dir(f,true),c=-(a[0]*b[0]+a[1]*b[1]);if(c<.25&&(e.back[e.back.length-1]===e.own||f.back[0]===f.own))continue;if(c>best){best=c;p=[e,f]}}if(!p)break;const[e,f]=p,cat=(A,B)=>{const C=new A.constructor(A.length+B.length-1);C.set(A.subarray(0,A.length-1));C.set(B,A.length-1);return C},g={X:cat(e.X,f.X),Y:cat(e.Y,f.Y),q:cat(e.q,f.q),back:cat(e.back,f.back),own:e.own,v0:e.v0,v1:f.v1,a:e.a,b:f.b};g.closed=g.v0===g.v1;e.gone=f.gone=1;arms.push(g)
  for(const u of[g.v0,g.v1]){const M=ends.get(u);if(M)for(let i=0;i<M.length;i++)if(M[i]===e||M[i]===f)M[i]=g}for(let i=L.length-1;i>=0;i--)if(L[i].gone||(L[i]===g&&g.closed)||L.indexOf(L[i])!==i)L.splice(i,1)}
 return arms.filter(e=>!e.gone)}
/* The same picture of labels, four places at a time: over an even stretch the passes below leap in fours. (Null where the array does not begin on a word.) */
const fours=m=>m&&m.BYTES_PER_ELEMENT===1&&!(m.byteOffset&3)?new Uint32Array(m.buffer,m.byteOffset,m.length>>2):null,ALL4=0x01010101;
/* tidy(m, z, w, h, least): spots of fewer than `least` places in a picture of labels take the label beside them, inside one thing (z) at a time. Runs along the rows, joined where they touch. m itself is changed. */
const tidy=(m,z,w,h,least,only,where)=>{/* study.c, the same as below */const K=m.BYTES_PER_ELEMENT===1&&(!z||z.BYTES_PER_ELEMENT===1)?SI.quick?.(w*h):null;if(K){K.open();const a=[K.in(m),z?K.in(z):0,w,h,least,K.get(w*h,16),K.get(h+1),K.zero(K.get(256,1),256),K.zero(K.get(256,1),256)],vs=K.bytes(a[7],256),zs=K.bytes(a[8],256);K.x.s_tidy(...a);let any=0;for(let i=0;i<256;i++){if(vs[i]&&only&&!only(i))vs[i]=0;if(zs[i]&&where&&!where(i))zs[i]=0;any|=vs[i]}if(!any)return 0;any=K.x.s_tidied(...a);if(any)K.out(a[0],w*h,m);return any}
 let cap=4096,A=new Int32Array(cap),V=new Uint8Array(cap),Z=new Uint8Array(cap),up=new Int32Array(cap),size=new Int32Array(cap),n=0,p0=0,p1=0;const top=i=>{while(up[i]!==i){up[i]=up[up[i]];i=up[i]}return i},rows=new Int32Array(h+1),z4=fours(z),m4=z&&!z4?null:fours(m)
 for(let y=0;y<h;y++){rows[y]=n;const o=y*w;let x=0,k=p0;while(x<w){const v=m[o+x],c=z?z[o+x]:0,s=x;while(x<w&&m[o+x]===v&&(!z||z[o+x]===c)){x++;if(m4&&!(o+x&3))while(x+4<=w&&m4[o+x>>2]===v*ALL4&&(!z4||z4[o+x>>2]===c*ALL4))x+=4}if(n===cap){cap*=2;const g=(T,C)=>{const N=new C(cap);N.set(T);return N};A=g(A,Int32Array);V=g(V,Uint8Array);Z=g(Z,Uint8Array);up=g(up,Int32Array);size=g(size,Int32Array)}A[n]=o+s;V[n]=v;Z[n]=c;up[n]=n;size[n]=x-s;
   while(k<p1){const ks=A[k]-(o-w),ke=k+1<p1?A[k+1]-(o-w):w;if(ks>=x)break;if(ke>s&&V[k]===v&&Z[k]===c){const a=top(k),b=top(n);if(a!==b){const r=a<b?a:b,t=a<b?b:a;up[t]=r;size[r]+=size[t]}}if(ke<=x)k++;else break}n++}p0=rows[y];p1=n}rows[h]=n
 const to=new Int16Array(n).fill(-1);let any=0;for(let y=0;y<h;y++)for(let i=rows[y];i<rows[y+1];i++){const r=top(i);if(size[r]>=least||(only&&!only(V[r]))||(where&&!where(Z[r])))continue;if(to[r]<0){let v=-1;if(i>rows[y]&&Z[i-1]===Z[i]){const l=top(i-1);v=to[l]>=0?to[l]:V[i-1]}else if(i+1<rows[y+1]&&Z[i+1]===Z[i])v=V[i+1];else if(y){const q=A[i]-w;if(!z||z[q]===Z[i])v=m[q]}if(v<0)continue;to[r]=v}const e=i+1<n?A[i+1]:w*h;m.fill(to[r],A[i],e);any++}return any}

/* ------------------------------------------------------------------ who is who */
/* The hand, drawn into the sheet by itself: which pixels show it, and which finger. */
const handMask=(S,m,mark)=>{const{B,w,h}=S,cam=B.camera,dist=cam.dist||24,D=B.depth,part=B.part,p=m.p,N=p.length/3,X=new Float32Array(N),Y=new Float32Array(N),idx=m.idx;let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let i=0;i<N;i++){const k=dist/(dist-p[i*3+2])*B.unit,x=w/2+(p[i*3]-cam.at[0])*k,y=h/2-(p[i*3+1]-cam.at[1])*k;X[i]=x;Y[i]=y;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<0||y1<0||x0>w||y0>h)return null;const nail=SI.hand?.load?.().nail,R=m.rest,box=[Math.max(0,x0|0),Math.max(0,y0|0),Math.min(w-1,x1+1|0),Math.min(h-1,y1+1|0)];let seen=0
 for(let t=0;t<idx.length;t+=3){const a=idx[t],b=idx[t+1],c=idx[t+2],ax=X[a],ay=Y[a],bx=X[b],by=Y[b],cx=X[c],cy=Y[c],ar=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(ar>=0||ar>-1e-6)continue;const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),r=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)-.5)),o=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),u=Math.min(h-1,Math.floor(Math.max(ay,by,cy)-.5)),za=p[a*3+2],zb=p[b*3+2],zc=p[c*3+2],/* at the edge of a finger the depth falls steeply from one pixel to the next */tol=.03+Math.min(.13,.8*(Math.abs(((zb-za)*(cy-ay)-(zc-za)*(by-ay))/ar)+Math.abs(((zc-za)*(bx-ax)-(zb-za)*(cx-ax))/ar)))
  for(let y=o;y<=u;y++)for(let x=l;x<=r;x++){const X_=x+.5,Y_=y+.5,e0=((bx-X_)*(cy-Y_)-(by-Y_)*(cx-X_))/ar,e1=((cx-X_)*(ay-Y_)-(cy-Y_)*(ax-X_))/ar,e2=1-e0-e1;if(e0<-.02||e1<-.02||e2<-.02)continue;const q=y*w+x;if(part[q]!==1)continue;if(Math.abs(e0*za+e1*zb+e2*zc-D[q])<tol&&mark(q,e0*R[a*3+1]+e1*R[b*3+1]+e2*R[c*3+1],a))seen++}}
 return{box,seen}}
/* The end of a tie, the corner of a pocket that comes through from below: nearly all of the thing is hidden, and what shows is a crumb. It is left out. */
const crumbs=(S,T,D,w,h,list,u)=>{for(const o of list){if(!o||o.kind!=='cloth'||o.rough||S.strung.has(o.id)||o.n>90*u*u||!o.n)continue;let seen=0,all=0;if(o.n>6*u*u)for(const m of S.B.built.meshes||[]){if(m.mat?.id!==o.part)continue;const n=m.p.length/3,st=Math.max(1,n/220|0);for(let i=0;i<n;i+=st){const z=m.p[i*3+2],[x,y]=S.px([m.p[i*3],m.p[i*3+1],z]);if(x<1||y<1||x>w-2||y>h-2)continue;all++;if(D[(y|0)*w+(x|0)]-z<.03)seen++}}if(all&&seen>.17*all)continue;const b=o.box;for(let y=Math.max(1,b[1]);y<=Math.min(h-2,b[3]);y++){let was=0;for(let q=y*w+Math.max(1,b[0])-1,e=y*w+Math.min(w-2,b[2]);q<=e;q++){if(T[q]!==o.id){was=T[q];continue}let k=q;while(k<=e&&T[k]===o.id)k++;const next=T[k],to=was&&next?(list[was].kind==='cloth'?was:next):was||next;for(;q<k;q++){T[q]=to;o.n--;if(to)list[to].n++}q--;was=to}}}}
/* Where one cloth sinks into another (a sleeve into the toga it presses against) the line between them is torn by the two nets. It is drawn as the hand would draw it: each place near it goes to the cloth that has the most of its neighbourhood. Only broad pieces, and only where neither stands before the other. */
let BAND=null,LEAP=null;/* (small, and by themselves, so that they are compiled after the first few hundred calls) */const counted=(T,O,q,a,b)=>{let m=0;for(let j=0;j<O.length;j++){const c=T[q+O[j]];if(c===a)m++;else if(c===b)m--}return m},carried=(T,I,U,q,a,b,m)=>{for(let j=0;j<I.length;j++){const c=T[q+I[j]],d=T[q+U[j]];if(c===a)m++;else if(c===b)m--;if(d===a)m--;else if(d===b)m++}return m};
const ironed=(T,D,w,h,list,u,strung)=>{const r=Math.round(2.6*u),big=Uint8Array.from(list,o=>o&&o.kind==='cloth'&&!o.rough&&!strung.has(o.id)&&o.n>1500*u&&!/^(22|23|24)$/.test(o.part)?1:0);if(big.reduce((a,b)=>a+b,0)<2)return;/* study.c, the same as below */const Q_=SI.quick?.(w*h);if(Q_){Q_.open();const N=w*h,all=new Uint8Array(256);all.set(big);const n=Q_.zero(Q_.get(256),1024),t=Q_.in(T);Q_.x.s_iron(t,Q_.in(D),w,h,r,Q_.copy(all),n,Q_.get(N,12),Q_.get(N,2),Q_.get(N,1),Q_.get(N),Q_.get(N,1),Q_.get(3*16384));Q_.out(t,N,T);new Int32Array(Q_.buffer,n,256).forEach((d,i)=>{if(d)list[i].n+=d});return}
 /* a clean overlay (a ribbon on a cap) has one of the two in front all along; where the nets have torn each other now this one is in front and now that one */const at=[],tile=new Map(),see=(q,a,b,d)=>{if(d>=.11||d<=-.11)return;const k=(((q/w|0)>>6)*64+(q%w>>6))*65536+(a<b?a<<8|b:b<<8|a),t=tile.get(k)||tile.set(k,[0,0]).get(k);if(d>.003||d<-.003)t[(d>0)===(a<b)?0:1]++;at.push(q,a,b,t)};
 const T4=w&3?null:fours(T);for(let y=r+1;y<h-r-1;y+=2)for(let q=y*w+r+1,e=y*w+w-r-1,b=T[q-1];q<e;q++){if(T4&&!(q&3)&&T4[q>>2]===b*ALL4&&T4[q-w>>2]===b*ALL4){q+=3;continue}const a=T[q],o=b;b=a;if(a!==o&&big[a]&&big[o])see(q,a,o,D[q]-D[q-1]);if(q&1){const c=T[q-w];if(a!==c&&big[a]&&big[c])see(q,a,c,D[q]-D[q-w])}}
 /* K: the band of r round those edges, and which two meet there. The last edge that covers a place has it: they are gone through from the last to the first, and what is taken is leapt over. */const N=w*h,K=BAND&&BAND.length===N?BAND:BAND=new Uint16Array(N),J=LEAP&&LEAP.length===N?LEAP:LEAP=new Uint8Array(N),half=Int32Array.from({length:2*r+1},(_,j)=>Math.sqrt(r*r-(j-r)**2)|0);let y0=h,y1=-1;
 for(let i=at.length-4;i>=0;i-=4){const[x,y]=at[i+3];if(Math.min(x,y)<=.06*(x+y))continue;const q=at[i],a=at[i+1],b=at[i+2],k=a<b?a<<8|b:b<<8|a,v=q/w|0;if(v<y0)y0=v;if(v>y1)y1=v;for(let j=-r;j<=r;j++){const o=q+j*w,e=o+half[j+r];for(let p=o-half[j+r];p<=e;){if(K[p]){p+=J[p];continue}let z=p;while(z<=e&&!K[z])K[z++]=k;for(let i=p;i<z;i++)J[i]=Math.min(255,z-i);p=z}}}if(y1<0)return;
 let Q=new Int32Array(1<<14),n=0;for(let q=Math.max(0,y0-r)*w,e=Math.min(h,y1+r+1)*w;q<e;q++)if(K[q]){if(n===Q.length){const G=new Int32Array(n*2);G.set(Q);Q=G}Q[n++]=q}
 /* each place in the band asks every second one round it; the count of the place two before it is carried on */const F=[],on=[],off=[];for(let j=-(r&~1);j<=r;j+=2){const e=half[j+r]&~1;for(let i=-e;i<=e;i+=2)F.push(j*w+i);on.push(j*w+e);off.push(j*w-e-2)}const O=Int32Array.from(F),I=Int32Array.from(on),U=Int32Array.from(off),was=[-9,-9],sum=[0,0],from=new Int32Array(h).fill(w),till=new Int32Array(h).fill(-1);
 /* (the second time only what has a changed place in its round is asked: beyond that the answer is the same) */for(let t=0;t<2;t++){const to=new Uint8Array(n);was[0]=was[1]=-9;let end=0,lo=0,hi=0;for(let i=0;i<n;i++){const q=Q[i];if(t){if(q>=end){const y=q/w|0;end=y*w+w;lo=w;hi=-1;for(let j=Math.max(0,y-r),e=Math.min(h-1,y+r);j<=e;j++){if(from[j]<lo)lo=from[j];if(till[j]>hi)hi=till[j]}lo+=y*w-r;hi=hi<0?-1:hi+y*w+r}if(q<lo||q>hi)continue}const k=K[q],a=k>>8,b=k&255,v=T[q],s=q&1;if(v!==a&&v!==b)continue;const m=was[s]===q-2&&K[q-2]===k?carried(T,I,U,q,a,b,sum[s]):counted(T,O,q,a,b);was[s]=q;sum[s]=m;const c=m>0?a:m<0?b:v;if(c!==v)to[i]=c}for(let i=0;i<n;i++)if(to[i]){if(!t){const y=Q[i]/w|0,x=Q[i]-y*w;if(x<from[y])from[y]=x;if(x>till[y])till[y]=x}list[T[Q[i]]].n--;T[Q[i]]=to[i];list[to[i]].n++}}
 for(let i=0;i<n;i++)K[Q[i]]=0}
/* Where two cloths lie on each other the lower one can stand through the upper in crumbs: a small spot, wholly inside one other thing and no deeper or higher than it. It belongs to what lies round it. Of the same stuff (one length of cloth laid twice) it may be three times as large. */
const poked=(T,D,w,h,list,u,strung)=>{const wide=[Math.ceil(7*u),Math.ceil(17*u)],most=[Math.ceil(46*u*u),Math.ceil(150*u*u)],cloth=list.map(o=>!!o&&o.kind==='cloth'&&!o.rough&&!strung.has(o.id)),seen=new Uint8Array(w*h),T4=fours(T),Q=new Int32Array(most[1]+8),soft=list.map(o=>!!o&&(o.kind==='cloth'||o.kind==='skin')&&!o.rough&&!strung.has(o.id));let any=0;for(let y=2;y<h-2;y+=2)for(let q=y*w+1,e=y*w+w-1;q<e;q++){const v=T[q],c=T[q-1];if(v===c){if(T4&&(q&3)===3)while(q+4<e&&T4[q+1>>2]===v*ALL4)q+=4;continue}if(!soft[v]||!c||list[c].kind!=='cloth'&&list[c].kind!=='hard'||seen[q])continue;const like=cloth[v]&&cloth[c]&&list[v].stuff===list[c].stuff?1:0;let r=q;while(r<e&&T[r]===v&&r-q<=wide[like])r++;if(T[r]!==c&&!(cloth[T[r]]&&cloth[c])||Math.abs(D[q]-D[q-1])>.06){q=r-1;continue}let n=1,ok=true,far=0;Q[0]=q;seen[q]=1;for(let i=0;i<n&&ok;i++){const p=Q[i];for(const d of[1,-1,w,-w]){const a=p+d,t=T[a];if(t===v){if(!seen[a]){if(n>=most[like]||a<w||a>=w*h-w){ok=false;break}seen[a]=1;Q[n++]=a}}else if(t!==c&&!(cloth[t]&&cloth[c])||Math.abs(D[a]-D[p])>.09){ok=false;break}else if(t!==c)far=Math.max(far,Math.abs(a%w-q%w),Math.abs((a/w|0)-(q/w|0)))}}if(far>[11,20][like]*u)ok=false;/* a small one that lies between two cloths, not a cord that runs between them */if(ok){any++;for(let i=0;i<n;i++)T[Q[i]]=c;/* the greater part of it to the one it was found in */list[v].n-=n;list[c].n+=n}}return any}
const things=S=>{const{B,w,h,n,ctx}=S,kind=B.kind,part=B.part,D=B.depth,K=B.KIND,Q=SI.quick?.(n),T=Q?SI.quick.lend(B,Uint8Array,n):new Uint8Array(n),list=[null],hand={},lut=new Uint8Array(16*256),G=new Uint8Array(256);G[K.skin]=G[K.eye]=SKIN;G[K.hair]=HAIR;for(const k of['wool','linen','silk','velvet','leather','lace','fur'])G[K[k]]=CLOTH;G[K.metal]=G[K.glass]=G[K.horn]=HARD
 const eye=ctx.face?.eyes?.[0]?S.px(ctx.fig.eyes[0].c):null,low=eye?eye[1]+.10*S.F:1e9,made=new Map()/* what a part is: the garment and its stuff; rough: fur and the like, which has no line of its own */,add=(kind,part,o={})=>{const m=made.get(part);list.push({id:list.length,kind:KINDS[kind],code:kind,part,name:kind===SKIN?'skin':kind===HAIR?'hair':kind===BEARD?'beard':m?.garment||m?.stuff||KINDS[kind],stuff:kind>=CLOTH?m?.stuff||'':'',rough:kind===HAIR||kind===BEARD||!!m?.rough,inHand:kind>=CLOTH&&m?.inHand||'',n:0,z:0,box:[w,h,-1,-1],layer:0,...o});return list.length-1},of=(g,p)=>{const k=g<<8|p;return lut[k]||(lut[k]=list.length<250?add(g,p):list.length-1)};for(const m of[...B.built.meshes||[],...B.built.strands||[]]){const i=m.mat?.id;if(!(i>5))continue;const o=made.get(i)||made.set(i,{stuff:m.mat.kind}).get(i);o.garment||=m.garment;if(m.inHand)o.inHand=m.inHand;const dressed=m.mat.kind==='hair'&&(!m.K||m.growth);if(dressed)o.hair=true/* a knot or a roll, or curls set by the hairdresser */;if(m.mat.kind==='fur'||m.K&&m.mat.kind==='hair'&&!dressed){o.rough=true;o.stuff='fur'}if(m.mat.sheer>0&&m.mat.kind!=='lace')o.sheer=true}of(SKIN,1)
 /* the thing for a kind and a part, in the upper half (over) or below the eyes */const which=(k,p,over)=>{let g=G[k]||CLOTH,pp=p;if(g===SKIN||p===56)g=SKIN,pp=1;else if(g===HAIR){if(p===5||(p===4&&over))g=SKIN,pp=1;else if(p===4)g=BEARD;else if(p>5&&!made.get(p)?.hair)g=CLOTH/* fur */;else pp=3}return of(g,pp)};
 if(Q){/* study.c, the same as below: it stands still at what has no number yet */Q.open();const ls=Q.get(1<<14,2),ns=Q.zero(Q.get(256),1024),zs=Q.zero(Q.get(256,8),2048),bs=Q.get(1024),at=Q.zero(Q.get(2),8),l=new Int16Array(Q.buffer,ls,1<<14).fill(-1),b=new Int32Array(Q.buffer,bs,1024),a=[Q.in(kind),Q.in(part),Q.in(D),Q.in(T),w,h,low,ls,ns,zs,bs,at];for(let i=0;i<256;i++)b.set([w,h,-1,-1],i*4);for(let k;(k=Q.x.s_label(...a))>=0;)l[k]=which(k>>8&31,k&255,k>>13);Q.out(a[3],n,T)/* no room left for one that lives there: it was a copy */;const N=new Int32Array(Q.buffer,ns,256),Z=new Float64Array(Q.buffer,zs,256);for(let i=1;i<list.length;i++){const o=list[i];o.n=N[i];o.z=Z[i];o.box=[...b.subarray(i*4,i*4+4)]}}
 else{const n_=new Int32Array(256),z_=new Float64Array(256),r_=new Int32Array(256).fill(-1);for(let y=0,l=0;y<h;y++,l+=w){const over=y<low;let t=0;for(let x=0;x<w;){const k=kind[l+x];if(!k){x++;continue}const p=part[l+x],x0=x;{t=which(k,p,over);const o=list[t];if(x<o.box[0])o.box[0]=x;if(y<o.box[1])o.box[1]=y;if(y>o.box[3])o.box[3]=y}/* one thing runs on */do T[l+x]=t;while(++x<w&&kind[l+x]===k&&part[l+x]===p);n_[t]+=x-x0;for(let j=x0+3&-4;j<x;j+=4)z_[t]+=4*D[l+j];if(x>r_[t]+1)r_[t]=x-1}}for(let i=1;i<list.length;i++){list[i].n=n_[i];list[i].z=z_[i];list[i].box[2]=r_[i]}}
 /* hands are things of their own: what they hide and what hides them is seen at their edge */for(const m of B.built.meshes||[])if(m.hand&&m.mat?.id===1){const id=add(HAND,1,{name:'hand '+m.hand,hand:m.hand}),o=list[id],r=handMask(S,m,(q,y)=>{if(y<-.55||T[q]!==1&&T[q]!==id)return 0;if(T[q]!==id){T[q]=id;o.n++;o.z+=D[q];list[1].n--;list[1].z-=D[q]}return 1});hand[m.hand]={id,mesh:m,box:r?.box,seen:o.n};if(r)o.box=r.box}
 /* beadwork, quills and the like that cover a whole part of a garment move as its cloth does: they fold and are laid in as cloth, only a button or a clasp is a hard thing */for(const o of list)if(o&&o.kind==='hard'&&o.n>600*S.u*S.u&&list.some(q=>q&&q!==o&&q.kind==='cloth'&&q.part===o.part)){o.kind='cloth';o.code=CLOTH}/* the holes of lace are lace */S.strips=SI.study.trims?.strips(S)||[];S.beads=SI.study.trims?.beads(S)||[];S.strung=new Set();for(const o of list)/* fringes and stitches are drawn thread by thread */if(o&&o.kind==='cloth'&&!o.rough&&!(B.built.meshes||[]).some(m=>m.mat?.id===o.part)&&(B.built.strands||[]).some(s=>s.mat?.id===o.part))S.strung.add(o.id);if(S.strips.length)SI.study.trims.paint(S,T,list,D);S.fringes=S.strung.size?SI.study.trims?.thongs(S,T,list,D)||[]:[];S.frills=SI.study.trims?.gathers(S,T,list)||[];S.pipes=SI.study.trims?.pipes(S,T,list,D)||[];S.slashes=SI.study.trims?.cuts(S,T,list,D)||[];S.sprigs=SI.study.trims?.sprigs(S,T,list,D)||[];const strings=new Map();for(const b of S.beads){const t=T[(b.y|0)*w+(b.x|0)];if(b.K&&list[t]&&(list[t].kind==='hard'||list[t].kind==='cloth')&&list[t].part===b.part){b.of=t;if(b.kind==='bead'){if(!strings.has(t))strings.set(t,[]);strings.get(t).push(b)}}}/* a few pearls on a crown do not make it a string of beads: it keeps its outline */for(const[t,L]of strings){let area=0,pale=0;for(const b of L){area+=Math.PI*(b.rx||b.r)*(b.ry||b.r);if(B.alb){const q=((b.y|0)*w+(b.x|0))*3;pale+=.2126*B.alb[q]+.7152*B.alb[q+1]+.0722*B.alb[q+2]}}if(area<.22*list[t].n)continue;S.strung.add(t);/* white flowers on a string: every one has a line round it and a shade under it, and all together they would make the white thing a black one */const k=mix(1,.42,smooth(.35,.60,pale/L.length)*smooth(16,40,L.length));if(k<1)for(const b of L)b.K*=k}
 /* lashes and brows that stand out past the skin are no part of its outline: from the edge inwards they are given to what lies behind them */if(eye){const reach=[0,0,0,0,Math.ceil(.028*S.unitOf),Math.ceil(.14*S.unitOf)],y0=Math.max(1,eye[1]-.30*S.F|0),y1=Math.min(h-2,eye[1]+.14*S.F|0);let A=[];const hairy=q=>T[q]===1&&kind[q]===K.hair&&(part[q]===4||part[q]===5);for(let y=y0;y<=y1;y++)for(let q=y*w+1,e=y*w+w-1;q<e;q++)if(hairy(q))for(const o of[-1,1,-w,w])if(T[q+o]!==1){A.push([q,T[q+o],1]);break}for(let i=0;i<A.length;i++){const[q,t,d]=A[i];if(T[q]!==1||d>reach[part[q]])continue;T[q]=t;for(const o of[-1,1,-w,w])if(hairy(q+o))A.push([q+o,t,d+1])}
  /* The edge of a turned face as an artist sees it. On the figure lids and ball of the far eye stand out past brow and cheek bone; no face has that: the bone lies outside the eye. So what juts out beyond one calm bow is not the face's. And the bow has a form: it steps in at the socket, out over the cheek bone, in at the hollow above the muzzle and once more
     between lip and chin; a figure says that too faintly to be read, so each step is told about half as deep again (mm at life size), less on a child and on a full face */const fx=S.head.front[0],way=fx>0?1:-1,afx=Math.abs(fx),R=B.rest;if(afx>.17&&afx<.93){const E=ctx.fig.eyes.map(e=>S.px(e.c)).sort((a,b)=>way*(b[0]-a[0]))[0],a=Math.max(1,E[1]-.17*S.F|0),b=Math.min(h-2,E[1]+.62*S.F|0),m=b-a+1,V=new Float64Array(m).fill(-1e9),U=new Float32Array(m),x0=E[0]-way*.04*S.F|0,g=v=>Math.exp(-v*v),k_=smooth(.17,.40,afx)*smooth(.93,.80,afx)*S.mm*(S.child?.6:1),full=clamp(S.spec.body?.weight??.5);let ok=0;
   for(let j=0;j<m;j++){const o=(a+j)*w;let x=clamp(x0-way*Math.round(.10*S.F*smooth(.3,.62,j/m)),2,w-3),k=0;if(T[o+x]!==1)continue;while(x>1&&x<w-2&&k<.45*S.F&&(T[o+x]===1||list[T[o+x]]?.kind==='hard'/* a stud in the nose, the rim of glasses: the cheek goes on behind it */)){x+=way;k++}while(k>0&&T[o+x-way]!==1){x-=way;k--}let q=o+x-way*3,n=0;while(kind[q]!==K.skin&&n++<9)q-=way*2;/* a lash knows no place on the head: its row lies between its neighbours */const y=kind[q]===K.skin?R[q*3+1]:j&&U[j-1]?U[j-1]:7.3;if(y<6.27||kind[q]===K.skin&&R[q*3+2]<.75||list[T[o+x]]?.kind==='beard'){if(ok&&y<6.27)break;continue}V[j]=x*way;U[j]=y;ok++}
   if(ok>.25*m){/* gaps are bridged, and round the eye the edge is one bow */const B_=V.slice();let p=-1;for(let j=0;j<m;j++)if(V[j]>-1e8){if(p>=0&&j-p>1)for(let i=p+1;i<j;i++)B_[i]=V[p]+(V[j]-V[p])*(i-p)/(j-p);p=j}let j0=0,j1=m-1;while(B_[j0]<-1e8)j0++;while(B_[j1]<-1e8)j1--;const eye1=Math.round(E[1]+.15*S.F)-a,it=Math.min(1500,Math.round(2*(.040*S.F)**2));for(let k=0;k<it;k++){let p=B_[j0];const z=k%8?Math.min(j1,eye1):j1;for(let j=j0+1;j<z;j++){const v=B_[j];B_[j]=.25*p+.5*v+.25*B_[j+1];p=v}}
    for(let j=j0;j<=j1;j++){if(V[j]<-1e8)continue;const y=U[j],o=(a+j)*w,t=T[o+V[j]*way],e_=Math.min(1,(j-j0)/6,(j1-j)/6),dent=k_*e_*(2.3*g((y-7.29)/.105)+1.9*mix(1.15,.35,full)*g((y-6.80)/.125)+.9*g((y-6.44)/.055)*smooth(.35,.6,afx)),e=Math.ceil(Math.min(B_[j],y>7.0?1e9:V[j])-dent+.3);for(let x=e;x<V[j]&&x-e<.08*S.F;x++)if(T[o+x*way]===1)T[o+x*way]=t;/* and where a lash was taken away the skin under it is given back */for(let x=V[j];x<=B_[j]-dent;x++){const q=o+x*way;if(D[q]>-90&&T[q]===t&&y>7.1)T[q]=1;else break}}}}
  /* An ear of which hair or cap leave only a scrap is no ear: the scrap is given to what lies over it */if(!S.hidden)for(const e of[1,-1]){const P=[[.58,7.33],[.45,7.35],[.36,7.27],[.35,7.12],[.42,6.97],[.52,6.87],[.60,6.86],[.60,7.10]].map(([z,y])=>S.px(ctx.fig.near([.80*e,y,z]).at));let area=0,x0=1e9,y0=1e9,x1=-1,y1=-1;P.forEach((p,i)=>{const q=P[(i+1)%P.length];area+=p[0]*q[1]-q[0]*p[1];x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});area=Math.abs(area)/2;const m=.03*S.F,L=[],near=new Map();x0=Math.max(1,x0-m|0);y0=Math.max(1,y0-m|0);x1=Math.min(w-2,x1+m|0);y1=Math.min(h-2,y1+m|0);for(let y=y0;y<=y1;y++)for(let q=y*w+x0,z=y*w+x1;q<=z;q++){if(T[q]!==1)continue;const X=R[q*3]*e,Y=R[q*3+1],Z=R[q*3+2];if(X<.655||Y<6.80||Y>7.40||Z<.30||Z>.655)continue;L.push(q);for(const o of[-1,1,-w,w]){const t=T[q+o];if(t>1&&t!==1&&list[t]?.kind!=='hand')near.set(t,(near.get(t)||0)+1)}}
   let best=0,n=0;for(const[t,c]of near)if(c>n){n=c;best=t}const share=L.length/Math.max(1,area);(S.earSeen||(S.earSeen={}))[e]=best?share:1;if(best&&share<.42)for(const q of L)T[q]=best}}
 // In a study the clipped ends of several hairs describe one patch of
 // stubble. Count the visible ends before isolated specks are tidied
 // away. Fill only skin on the same surface, never a hand or collar.
 const beard=list.find(o=>o?.kind==='beard')
 if(beard&&/^(?:stubble|now-stubble|now-short-regions)$/.test(S.spec.beard?.style)&&
    (S.spec.beard.mm??0)<=5&&beard.n>12*S.u){
  const [x0,y0,x1,y1]=beard.box,r=Math.ceil(1.45*S.u),id=beard.id
  const W=x1-x0+1,H=y1-y0+1,count=new Uint16Array(W*H)
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const q=y*w+x
   if(T[q]!==id)continue
   for(let j=Math.max(y0,y-r);j<=Math.min(y1,y+r);j++){
    const dx=Math.floor(Math.sqrt(r*r-(y-j)**2))
    for(let i=Math.max(x0,x-dx);i<=Math.min(x1,x+dx);i++)
     if(T[j*w+i]===1&&Math.abs(D[j*w+i]-D[q])<.08)count[(j-y0)*W+i-x0]++
   }
  }
  const least=Math.max(2,Math.round(.26*r*r))
  for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(count[j*W+i]>=least)T[(j+y0)*w+i+x0]=id
 }
 /* single hairs and specks do not make an outline */const least=Math.max(12,4*S.u*S.u);tidy(T,null,w,h,least,v=>v&&(list[v].rough||list[v].n<least*3||list[v].part===1));crumbs(S,T,D,w,h,list,S.u);poked(T,D,w,h,list,S.u,S.strung);ironed(T,D,w,h,list,S.u,S.strung);/* Beside temple, cheek and ear no hand follows every hair: the border between skin and hair is made calm there */if(eye&&!S.hidden){const R=B.rest,r=Math.max(2,Math.round(1.5*S.u)),y0=Math.max(r+1,eye[1]-.12*S.F|0),y1=Math.min(h-r-2,eye[1]+.95*S.F|0),bx=list[1].box,x0=Math.max(r+1,bx[0]-r),x1=Math.min(w-r-2,bx[2]+r),W=x1-x0+1+2*r+1,H=y1-y0+1+2*r+1;if(W>9&&H>9){const A=new Int32Array(W*H),C=new Int32Array(W*H),hair=new Uint8Array(256);for(const o of list)if(o&&(o.kind==='hair'))hair[o.id]=1;/* only what lies near that border is asked: squares of r with their neighbours */const bw=Math.ceil(w/r)+2,near=new Uint8Array(bw*(Math.ceil(h/r)+2)),say=(x,y)=>{const i=x/r|0,j=y/r|0;for(let b=Math.max(0,j-1);b<=j+1;b++)for(let a=Math.max(0,i-1);a<=i+1;a++)near[b*bw+a]=1};for(let j=1;j<H;j++){let a=0,c=0,was=0;const o=(y0-r+j-1)*w+x0-r-1,J=j*W,I=J-W;for(let i=1;i<W;i++){const t=T[o+i],k=t===1?1:hair[t]?2:0;if(k){c++;if(k===1)a++;const u=T[o+i-w];if(k+was===3||(k===1?hair[u]:u===1))say(x0-r+i-1,y0-r+j-1)}was=k;A[J+i]=A[I+i]+a;C[J+i]=C[I+i]+c}}const N=new Uint8Array(T.subarray(y0*w,(y1+1)*w)),n=2*r+1,sum=(V,i,j)=>V[(j+n)*W+i+n]-V[j*W+i+n]-V[(j+n)*W+i]+V[j*W+i];for(let y=y0;y<y1;y++)for(let x=x0,o=(y/r|0)*bw;x<x1;x++){if(!near[o+(x/r|0)]){x=((x/r|0)+1)*r-1;continue}const q=y*w+x,t=T[q];if(t!==1&&!hair[t])continue;const i=x-x0,j=y-y0;if(i+n>=W||j+n>=H)continue;const a=sum(A,i,j),c=sum(C,i,j);if(!a||a===c)continue;if(t===1&&a<.46*c){let k=0;for(let d=1;d<=r&&!k;d++)for(const o of[d,-d,d*w,-d*w])if(hair[T[q+o]]){k=T[q+o];break}if(k)N[(y-y0)*w+x]=k}else if(t!==1&&a>.54*c&&kind[q]&&D[q]>-90&&R[q*3+1]>5)N[(y-y0)*w+x]=1}T.set(N,y0*w)}}/* skin that peeps through hair in spots smaller than a lip is hair */tidy(T,null,w,h,(S.hidden?420:13)*S.u*S.u,v=>v===1);for(const o of list)if(o)o.z/=o.n||1
 /* A thin cloth is laid in as threads with gaps, and what lies behind shows in the gaps. For the lines its own surface counts: of the pixels round about the nearest one. */S.depth=D;S.pick=null;const beside=[1,-1,w,-w,w+1,w-1,1-w,-1-w,2,-2,2*w,-2*w];for(const o of list)if(o&&o.n&&o.kind==='cloth'&&(made.get(o.part)?.sheer||o.stuff==='lace'&&!S.strips.some(s=>s.part===o.part&&!s.frill)/* a cap of net */)){o.sheer=true;if(!S.pick){S.depth=D.slice();S.pick=new Int32Array(n)}const[x0,y0,x1,y1]=o.box,id=o.id,near=S.depth,pick=S.pick;for(let y=Math.max(2,y0);y<=Math.min(h-3,y1);y++)for(let q=y*w+Math.max(2,x0),e=y*w+Math.min(w-3,x1);q<=e;q++){if(T[q]!==id)continue;let b=q,m=D[q]+.012;for(let k=0;k<12;k++){const p=q+beside[k];if(T[p]===id&&D[p]>m)m=D[p],b=p}pick[q]=b;near[q]=D[b]}}
 /* who is in front of whom: asked where they meet */const m=list.length,A=new Int32Array(m*m);if(Q){Q.open();const a=Q.zero(Q.get(m*m),m*m*4);Q.x.s_front(Q.in(T),Q.in(D),w,h,m,a);Q.out(a,m*m,A)}else for(let y=1;y<h;y+=2){let q=y*w+1;for(let x=1;x<w;x++,q++){const t=T[q],l=T[q-1],u=T[q-w];if(t===l&&t===u)continue;if(t!==l&&t&&l){if(D[q]>D[q-1])A[t*m+l]++;else A[l*m+t]++}if(t!==u&&t&&u){if(D[q]>D[q-w])A[t*m+u]++;else A[u*m+t]++}}}
 const front=(a,b)=>{if(!a||!b)return a||b;const x=A[a*m+b],y=A[b*m+a];return x!==y?(x>y?a:b):list[a].z>list[b].z?a:b}
 const row=list.slice(1).filter(o=>o.n>0).sort((a,b)=>a.z-b.z);for(let k=0;k<3;k++)for(let i=1;i<row.length;i++){let j=i;while(j>0){const a=row[j].id,b=row[j-1].id;if(A[b*m+a]>1.2*A[a*m+b]+4){[row[j],row[j-1]]=[row[j-1],row[j]];j--}else break}}row.forEach((o,i)=>o.layer=(i+1)*10)
 return{thing:T,things:list,hand,front}}

/* ------------------------------------------------------------------ the study */
const make=B=>{const{w,h,n,unit,ctx}=B,fig=ctx.fig,spec=ctx.spec,px=p=>B.project(p),crown=px(fig.crown),chin=px(fig.chin),F=hyp(chin[0]-crown[0],chin[1]-crown[1]),light=SI.lightOf(spec),l0=hyp(light.key[0],light.key[1])||1
 const S={B,w,h,n,ctx,spec,F,u:F/100,mm:unit/100,unitOf:unit,seed:spec.seed>>>0,px,crown,chin,hidden:!!ctx.hidden,child:(fig.age??40)<14,age:fig.age??40,female:!!fig.female,head:fig.head,side:light.key[0]>0?1:-1/* where the light comes from: -1 left */,lamp:[light.key[0]/l0,-light.key[1]/l0]/* towards the light, on the sheet */,near:fig.head.right[2]>0?1:-1/* which side of the head is nearer: the sign of its own x */,ms:{},inner:0,
  /* a stream of numbers for one purpose: a change of the nose does not move the folds */rnd:name=>SI.random(SI.support.hash(spec.seed>>>0,'study '+name)),
  value(x,y){const q=(clamp(y|0,0,h-1)*w+clamp(x|0,0,w-1))*3,L=B.lit;return Math.sqrt(clamp(.2126*L[q]+.7152*L[q+1]+.0722*L[q+2]))},
  at(x,y){return x<0||y<0||x>=w||y>=h?0:S.thing[(y|0)*w+(x|0)]},name(id){return S.things[id]?.name||'ground'},
  /* is this point of the figure seen? p in the world; of: the thing (or a list) that may lie there. 0..1 */sees(p,of,slack=.05){const[x,y]=px(p),i=x|0,j=y|0;if(i<1||j<1||i>=w-1||j>=h-1)return 0;const q=j*w+i,t=S.thing[q];if(!t)return 0;if(of!=null&&t!==of&&!(of.includes&&of.includes(t)))return 0;const d=B.depth[q]-p[2];return d>slack?clamp(1-(d-slack)/slack):d<-6*slack?0:1},
  /* line(name, points in the world, {of, slack, W, K, ...}) -> Path: laid on the sheet, smooth, and lost where something hides it */line(name,pts,o={}){const m0=pts.length;if(m0<3)return null;let any=0;const Q=pts.map((p,i)=>{const at=p.length?p:p.at,q=px(at),v=(p.seen??S.sees(at,o.of,o.slack))*(o.K==null?1:o.K.length?o.K[i]:o.K);any=Math.max(any,v);return[q[0],q[1],v,o.W==null?.5*S.mm:o.W.length?o.W[i]:o.W]});if(any<.05)return null;
   /* few points become many on the curve through them */const s=Math.max(1,Math.ceil(40/m0)),m=(m0-1)*s+1,X=new Float32Array(m),Y=new Float32Array(m),A=[new Float32Array(m),new Float32Array(m)];for(let i=0;i<m;i++){const j=Math.min(m0-2,i/s|0),t=i/s-j,b=Q[j],c=Q[j+1],a=Q[j-1]||[2*b[0]-c[0],2*b[1]-c[1]],d=Q[j+2]||[2*c[0]-b[0],2*c[1]-b[1]],f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);X[i]=f(0);Y[i]=f(1);A[0][i]=b[2]+(c[2]-b[2])*t;A[1][i]=b[3]+(c[3]-b[3])*t}
   const f=fit(X,Y,{u:S.u,tol:o.tol??.25,long:o.long??3,corner:o.corner??0}),each=A=>Float32Array.from({length:f.n},(_,i)=>{const t=f.at[i],a=Math.min(m-1,t|0),b=Math.min(m-1,a+1);return A[a]+(A[b]-A[a])*(t-a)});return path({...o,name,P:f.P,corners:f.corners,K:ease(each(A[0]),1),W:each(A[1])})},
  /* face(x, y): a point of the finished face from the coordinates of the standard head -> {at, n, seen} */face_(x,y,lift=0){const f=ctx.face?.at?.(x,y);if(!f)return null;const at=lift?SI.add(f.at,f.n,lift):f.at,d=B.camera.dist||24,v=SI.unit(SI.sub([B.camera.at[0],B.camera.at[1],d],at)),t=SI.dot(f.n,v);return{at,n:f.n,turn:t,seen:t<.02?0:S.sees(at,1,.045)*smooth(.02,.16,t)}},
  /* the shade of skin laid in strokes (study-shade.js) */shade:o=>{const t=performance.now(),q=PARTS.shade(S,o);S.ms.shade=performance.now()-t;return q},find:(name,where=S.outline.paths)=>where.filter(p=>p.name===name||p.spans.some(s=>s.name===name)),pulls:(p,o)=>pulls(S,p,o)}
 lazy(S,{who:()=>things(S)},S);lazy(S,{thing:()=>S.who.thing,things:()=>S.who.things,hand:()=>S.who.hand,front:()=>S.who.front})
 lazy(S,{outline:()=>outline(S),form:()=>form(S),face:()=>PARTS.face(S),hair:()=>PARTS.hair(S),cloth:()=>PARTS.cloth(S),hands:()=>PARTS.hands(S)},S);const T=new Map();S.tones=(n=4,o={})=>{const k=n+JSON.stringify(o);let t=T.get(k);if(!t){const t0=performance.now();t=tones(S,n,o);S.ms['tones '+n]=performance.now()-t0;T.set(k,t)}return t}
 /* every path of the parts that are asked for, from the back to the front */S.paths=(...names)=>(names.length?names:['outline','cloth','hair','face','hands']).flatMap(k=>S[k].paths||[]).sort((a,b)=>a.layer-b.layer)
 return S}

/* A mask with a frayed edge (hair, fur) made whole: a pixel belongs to it if most of those around it, r wide, do. b: the box it lies in. */
const smoothed=(M,w,h,b,r)=>{const x0=Math.max(1,b[0]-1),x1=Math.min(w-3,b[2]+1),y0=Math.max(1,b[1]-1),y1=Math.min(h-3,b[3]+1),n=x1-x0+1,R=new Uint16Array(n*(y1-y0+1));for(let y=y0;y<=y1;y++){const o=y*w,k=(y-y0)*n;let s=0;for(let x=x0;x<x0+r&&x<=x1;x++)s+=M[o+x];for(let x=x0;x<=x1;x++){if(x+r<=x1)s+=M[o+x+r];if(x-r-1>=x0)s-=M[o+x-r-1];R[k+x-x0]=s}}const half=(2*r+1)**2/2;for(let x=0;x<n;x++){let s=0;for(let y=0;y<r&&y<=y1-y0;y++)s+=R[y*n+x];for(let y=0;y<=y1-y0;y++){if(y+r<=y1-y0)s+=R[(y+r)*n+x];if(y-r-1>=0)s-=R[(y-r-1)*n+x];M[(y+y0)*w+x+x0]=s>half?1:0}}}
/* ------------------------------------------------------------------ the outline: where one thing stops and another begins */
/* Names on the head and body, from the coordinates of the standard head. */
const NAMES=['','forehead','temple','cheek','jaw','chin','nose','neck','ear','shoulder','arm','crown'],nameAt=(x,y,z)=>{const a=Math.abs(x);if(y<4.9)return a>2.05?10:9;if(y<5.75)return 9;if(y<6.12||(y<6.45&&z<.75&&a<.6))return 7;if(a>.63&&y>6.76&&y<7.45&&z<.85)return 8;if(z>1.36&&a<.24&&y>6.80&&y<7.42)return 6;if(y<6.40)return a<.36?5:4;if(y<6.72)return a>.30&&z<1.25?4:a<.36?5:3;if(y<7.40)return 3;if(y>8.1)return 11;return a>.55?2:1}
const outline=S=>{const{B,w,h,u}=S,hidden_=S.hidden,T=S.thing,D=S.depth,R=B.rest,list=S.things,box=[w,h,0,0];for(const o of list)if(o&&o.n){box[0]=Math.min(box[0],o.box[0]);box[1]=Math.min(box[1],o.box[1]);box[2]=Math.max(box[2],o.box[2]);box[3]=Math.max(box[3],o.box[3])}
 /* an edge inside one thing: the nose before the cheek, the jaw before the neck, one fold before the next. Only the one step where it is deepest: a round form that turns away is no edge */
 const soft=list.map(o=>o?o.kind==='hand'?[.030,.013]:o.kind==='skin'?[.045,.022]:o.kind==='cloth'&&!o.rough?[.065,.038]:null:null),crease=(q,p,st)=>{const v=D[q]-D[p],e=v<0?-v:v,s=soft[T[q]];if(!s||e<s[1])return 0;const a=D[q+st],b=D[p-st];if(a<-90||b<-90||Math.abs(a-D[q])>e||Math.abs(D[p]-b)>=e)return 0;return e>s[0]?1:2}
 const arms=trace(T,{w,h,box:[box[0]-1,box[1]-1,box[2]+2,box[3]+2],front:S.front,crease,soft,deep:D,slight:.013,nearer:(a,b)=>D[a]>=D[b]}),paths=[];let id=0
 /* Hair lies over the forehead and behind the cheek, and is one thing all the same: where the face stands before it, the edge is the face's own */if(!hidden_)for(let n=arms.length,k=0;k<n;k++){const e=arms[k],o=list[e.own];if(!o||o.kind!=='hair')continue;const m=e.X.length,F=new Float32Array(m),O_=new Int32Array(m);let any=0;for(let i=0;i<m;i++){if(e.back[i]!==1)continue;const q=e.q[i],qx=q%w,qy=q/w|0,ox=Math.round(2*e.X[i]-qx-1),oy=Math.round(2*e.Y[i]-qy-1),p=O_[i]=clamp(oy,0,h-1)*w+clamp(ox,0,w-1);if(T[p]!==1)continue;const y=R[p*3+1];const z=R[p*3+2],x=Math.abs(R[p*3]);if((y<7.72&&y>6.15&&z>.55||x>.655&&y>6.8&&y<7.42&&z>.30)&&D[p]>D[q]+.02){F[i]=1;any++}}if(any<9*u)continue;ease(F,Math.round(6*u));const cuts=[];let a=0;for(let i=1;i<=m;i++)if(i===m||(F[i]>.5)!==(F[i-1]>.5)){cuts.push([a,i-1,F[a]>.5]);a=i}if(!cuts.some(c=>c[2]&&c[1]-c[0]>9*u))continue;const L=[];for(const c of cuts){const p=L[L.length-1];if(p&&(c[1]-c[0]<9*u||p[2]===c[2]))p[1]=c[1];else L.push(c)}
  for(const[a,b,mine]of L){if(b-a<3)continue;const cut=V=>V.slice(a,b+1),g={...e,X:cut(e.X),Y:cut(e.Y),q:cut(e.q),back:cut(e.back),closed:false,a:true,b:true};if(mine){for(const V of[g.X,g.Y])V.reverse();g.q=Int32Array.from({length:b-a+1},(_,i)=>{const j=b-i;return O_[j]&&T[O_[j]]===1?O_[j]:e.q[j]});g.back.fill(e.own);g.own=1;g.mine=true}arms.push(g)}e.gone=true}
 /* where a sleeve is set in, two nets press into each other and their edge is torn; a tailor's seam is one round line. The line may leave the nets there */const holes=['l','r'].map(k=>S.ctx.fig.joints?.[k+'-shoulder']).filter(Boolean).map(p=>{const q=S.px(p),d=S.B.unit;return[q[0],q[1]+.35*d,d]}),slack=holes.length?(x,y)=>{let m=0;for(const[a,b,d]of holes)m=Math.max(m,1-smooth(.75,1.15,hyp(x-a,(y-b)*.8)/d));return 1+4.5*m}:null;
 for(const e of arms){const o=list[e.own];if(!o||e.gone||o.kind==='hand')continue;const q_=list[e.back[e.back.length>>1]],set=o.kind==='cloth'&&q_?.kind==='cloth'&&!o.rough&&!q_.rough&&o.name===q_.name&&o.stuff===q_.stuff;/* a hand is drawn finger by finger: study-hands.js *//* skin that shows between hairs has no firm edge either */const rough=o.rough||!e.mine&&!!list[e.back[e.back.length>>1]]?.rough&&o.kind==='skin',m=e.X.length,least=(e.closed?rough?16:7:e.a||e.b?rough?5:2.2:5)*u;if(m<least)continue;const f=fit(e.X,e.Y,{closed:e.closed,u,tol:rough?1.1*u:e.mine?.8*u:.62,long:rough||e.mine?14:8,corner:rough||e.mine?0:62,slack:set?slack:null});if(f.n<4||o.code===SKIN&&o.part===1&&!e.closed&&(e.a||e.b)&&hyp(e.X[0]-e.X[m-1],e.Y[0]-e.Y[m-1])<8.5*u&&m<22*u&&R[e.q[m>>1]*3+1]>6.78/* from the cheek bone up: a scrap between it and the turned away eye */)continue
  const bowed=[];/* where the edge of the face passes a turned away eye it goes in one bow: brow, dip of the socket, cheek bone. Lids, ball and hairs make no teeth in it */if(o.code===SKIN&&o.part===1&&!hidden_){let a=-1;for(let i=0;i<=f.n;i++){let on=false;if(i<f.n){const q=e.q[Math.round(f.at[i])],y=R[q*3+1],x=R[q*3];on=y>7.06&&y<7.60&&Math.abs(x)<.62&&R[q*3+2]>.95||B.kind[q]===B.KIND.eye||B.kind[q]===B.KIND.hair&&y>6.9&&y<7.7&&R[q*3+2]>.95}if(on&&a<0)a=i;if(!on&&a>=0){const A=Math.max(0,a-5),Z=Math.min(f.n-1,i+4);if(Z-A>5)for(let k=0;k<10;k++){let px=f.P[A*2],py=f.P[A*2+1];for(let j=A+1;j<Z;j++){const x=f.P[j*2],y=f.P[j*2+1];f.P[j*2]=.25*px+.5*x+.25*f.P[j*2+2];f.P[j*2+1]=.25*py+.5*y+.25*f.P[j*2+3];px=x;py=y}}if(Z-A>5)bowed.push([A,Z]);a=-1}}f.corners=f.corners.filter(c=>{const q=e.q[Math.round(f.at[c])];return!(R[q*3+1]>7.0&&R[q*3+1]<7.65&&R[q*3+2]>.95)})}
  const N=f.n,K=new Float32Array(N),Q=new Float32Array(N),face_=o.code===SKIN&&o.part===1,Wf=face_?new Float32Array(N):null,joints=[],back=new Uint8Array(N),code=new Uint8Array(N),wt=new Float32Array(N).fill(1),q3=1.1*u;let inner=0;for(let i=0;i<N;i++){const j=Math.round(f.at[i]),q=e.q[j],a=Math.max(0,i-1),b=Math.min(N-1,i+1),x=f.P[i*2],y=f.P[i*2+1],tx=f.P[b*2]-f.P[a*2],ty=f.P[b*2+1]-f.P[a*2+1],l=hyp(tx,ty)||1,nx=-ty/l,ny=tx/l,v=S.value(x+nx*q3,y+ny*q3),g=back[i]=e.back[j];
   /* seen more where the values part, where the owner turns into the shade, and where he stands far before what lies behind; on the side of the light an edge may be lost */const away=-(nx*S.lamp[0]+ny*S.lamp[1])/* 1: the edge faces the light, -1: away from it */,vb=g?S.value(x-nx*q3,y-ny*q3):.93,part=Math.abs(v-vb),deep=g?clamp((D[q]-D[Math.max(0,(clamp(y-ny*q3,0,h-1)|0)*w+(clamp(x-nx*q3,0,w-1)|0))])*2.2):.5;
   Q[i]=1-v;/* the line of a garment is thin on the side of the light and heavy where it turns from it */if(o.kind==='cloth'||o.kind==='hard')wt[i]=mix(1.75,.42,.5+.5*clamp(away,-1,1))*mix(.75,1.25,clamp(1-v));K[i]=clamp(.30+.75*part+.25*deep-.22*clamp(away)+.10*clamp(-away)+(g===e.own?-.05:0));/* where hair grows out of the skin there is no edge */if(o.kind==='skin'&&list[g]?.rough)K[i]*=smooth(.15,.80,deep);if(o.part===1&&o.code===SKIN&&deep<.35&&list[g]?.kind==='hand')K[i]=0/* the arm goes on in the hand */;if(g===e.own)inner++;if(face_){const Y=R[q*3+1],Z=R[q*3+2],a=Math.abs(R[q*3]),c=code[i]=nameAt(R[q*3],Y,Z),G=v=>Math.exp(-v*v);/* how the hand leans on the edge of a head: lightly over skull and brow and where it dips, fully once under the cheek bone and once under the chin, more on the side of the shade */Wf[i]=(.40+.42*clamp(-away)+.50*clamp(-ny)*smooth(6.9,6.5,Y))*(g&&Y<6.02&&S.things[g].kind==='cloth'?.42/* a collar has an edge of its own */:1)*(c===8?.75:Y<6.12?.80:Z<.55?.85:mix(1,.62,smooth(7.35,7.65,Y))*(1-.45*G((Y-7.31)/.09))*(1+.55*G((Y-7.00)/.13))*(1-.35*G((Y-6.76)/.08))*(1-.25*G((Y-6.45)/.05))*(1+.55*smooth(6.34,6.20,Y)))}}
  /* between nose and chin the face tells its own lines (study-face.js): a lip that stands before the far cheek is no hook beside the mouth */if(o.code===SKIN&&o.part===1&&inner>N*.6){const q=e.q[m>>1]*3;if(R[q+1]>6.42&&R[q+1]<6.86&&Math.abs(R[q])<.36&&R[q+2]>1.15)continue}if(face_&&!hidden_){ease(Wf,8,e.closed);/* the places where the hand lifts: at the brow, in the socket, in the hollow, at the corner of the chin; and an ear is a stroke of its own */const at=i=>e.q[Math.round(f.at[i])]*3;let y0=null,last=-99;for(let i=1;i<N;i++){const q=at(i),p=at(i-1);if((code[i]===8)!==(code[i-1]===8)){if(i-last>4){joints.push(i);last=i}continue}if(R[q+2]<.70||code[i]===8||code[i]===6)continue;for(const y of S.child?[7.27]:[7.49,7.27,6.76,6.33])if((R[q+1]-y)*(R[p+1]-y)<=0&&R[q+1]!==R[p+1]&&(i-last)*f.P.length&&hyp(f.P[i*2]-f.P[Math.max(0,last)*2],f.P[i*2+1]-f.P[Math.max(0,last)*2+1])>3.2*u){joints.push(i);last=i}}}ease(K,6,e.closed);ease(Q,6,e.closed);/* nor does the dark of an eye behind it make the edge heavy there */for(const[A,Z]of bowed)for(let i=A+1;i<Z;i++)K[i]=Math.min(K[i],mix(K[A],K[Z],(i-A)/(Z-A)));ease(wt,9,e.closed);const isIn=inner>N*.6,hand=o.kind==='hand',ends=isIn&&o.code===SKIN&&o.part===1&&!e.closed;/* an edge inside the skin rises out of it and sinks into it again */if(ends)for(let i=0;i<N;i++){const t=i/(N-1);K[i]*=.08+.92*smooth(0,.22,Math.min(t,1-t))}const far=i=>{const q=e.q[Math.round(f.at[i])];return R[q*3]*S.near<0},spans=[];if(o.code===SKIN){let a=0;const say=i=>{const c=code[i];return NAMES[c]+(c===3||c===4||c===2?far(i)?' far':' near':'')};let cur=say(0);for(let i=1;i<=N;i++){const c=i<N?say(i):null;if(c!==cur){if(i-a>2.5*u/1.5||!spans.length)spans.push({name:cur,a,b:Math.min(N-1,i)});else spans[spans.length-1].b=Math.min(N-1,i);a=i;cur=c}}}
  /* of a withheld face no inner line is told, and its own edge only where it stands against the ground: against hair and hat the shade alone parts them */if(S.hidden&&o.code===SKIN&&o.part===1){if(isIn&&spans.some(s=>!/neck|shoulder|arm/.test(s.name)))continue;for(let i=0;i<N;i++)if(back[i])K[i]=0;ease(K,8,e.closed);for(let i=0;i<N;i++)K[i]*=.8;let any=0;for(let i=0;i<N;i++)if(K[i]>.12)any++;if(any<12)continue}/* a dark skin stands from the paper by its own tone: it needs less of a line */let thin=1;if(o.code===SKIN){const L=[];for(let j=0;j<m;j+=Math.max(1,m>>5)){const q=e.q[j]*3;if(B.alb)L.push(.2126*B.alb[q]+.7152*B.alb[q+1]+.0722*B.alb[q+2])}L.sort((a,b)=>a-b);if(L.length)thin=mix(1,.70,smooth(.27,.095,L[L.length>>1]))}/* nor a scrap of an edge that hangs loose inside a cloth: its folds are told by study-cloth.js */if(isIn&&o.kind==='cloth'&&!e.closed&&!e.a&&!e.b&&m<18*u)continue;const main=spans.length?spans.reduce((a,b)=>b.b-b.a>a.b-a.a?b:a).name:o.name;paths.push(path({id:id++,name:main,part:'outline',kind:isIn?'edge':'contour',of:e.own,thing:o.kind,loose:rough,layer:o.layer+(isIn?1:2),P:f.P,K,D:Q,back,W:Wf&&!isIn?Wf.map(v=>v*S.mm*.60*thin):wt.map(v=>v*S.mm*(isIn?.45:.6)*thin),joints,closed:e.closed,corners:f.corners,spans,...(o.code===SKIN&&o.part===1&&!isIn&&e.X.length<17*u?(()=>{for(let i=0;i<N;i++)K[i]*=.45;return{}})():{}),rank:isIn?hand?.8:.45:o.kind==='skin'||hand?1:e.back[m>>1]?.75:.9}))}
 /* a fold that runs close beside the edge of the skin says the edge twice */{const rim=paths.filter(p=>p.thing==='skin'&&p.kind==='contour'),far2=(3.2*u)**2;for(let k=paths.length-1;k>=0;k--){const p=paths[k];if(p.thing!=='skin'||p.kind!=='edge')continue;let n=0,m=0;for(let i=0;i<p.n;i+=2){m++;const x=p.P[i*2],y=p.P[i*2+1];if(rim.some(q=>{if(q.of!==p.of)return false;for(let j=0;j<q.n;j+=2)if((q.P[j*2]-x)**2+(q.P[j*2+1]-y)**2<far2)return true;return false}))n++}if(n>.7*m)paths.splice(k,1)}}

 /* what is no broader than a line (a cord, a seam, the sliver that shows beside something) is one line, not two: study-cloth.js draws it down the middle */const thin=[],slim=2.1*u;for(const p of paths){const o=list[p.of];if(o.rough||(p.thing!=='cloth'&&p.thing!=='hard'))continue;const N=p.n,wide=new Float32Array(N),M=new Float32Array(N*2),drop=S.strung.has(p.of);let a=-1;if(drop){p.K.fill(0);continue}for(let i=0;i<N;i++){const e=Math.max(0,i-2),f=Math.min(N-1,i+2),tx=p.P[f*2]-p.P[e*2],ty=p.P[f*2+1]-p.P[e*2+1],l=hyp(tx,ty)||1,nx=-ty/l,ny=tx/l,x=p.P[i*2],y=p.P[i*2+1];let d=.7;while(d<slim&&S.at(x+nx*d,y+ny*d)===p.of)d+=1;wide[i]=d;M[i*2]=x+nx*(d-.5)/2;M[i*2+1]=y+ny*(d-.5)/2}ease(wide,5)
  for(let i=0;i<=N;i++){const t=i<N&&wide[i]<slim;if(t&&a<0)a=i;if(!t&&a>=0){if((i-a>6*u/1.4||i-a>.7*N)&&i-a>6){thin.push(path({name:'seam',part:'cloth',kind:'seam',of:p.of,layer:p.layer,P:M.slice(a*2,i*2),K:p.K.slice(a,i),W:Float32Array.from(wide.subarray(a,i),v=>.5*v),D:p.D.slice(a,i)}));for(let j=a;j<i;j++)p.K[j]=0}a=-1}}}
 /* Fur has no line round it, its hairs say where it ends (cloth.furs reads `ends`); and where they lie over a sleeve they tear the sleeve's own edge. */{const furry=new Set((S.B.built.strands||[]).filter(s=>s.P&&/hair|fur/.test(s.mat?.kind)).map(s=>s.mat.id)),is=id=>id&&list[id]?.kind==='cloth'&&list[id].rough&&furry.has(list[id].part);if(furry.size)for(const p of paths){if(is(p.of)){p.ends=p.K.slice();p.K.fill(0);continue}if(p.thing!=='cloth')continue;for(let i=1;i<p.n-1;i++)if(p.K[i]&&is(p.back[i])){const tx=p.P[i*2+2]-p.P[i*2-2],ty=p.P[i*2+3]-p.P[i*2-1],l=hyp(tx,ty)||1,q=d=>D[clamp(p.P[i*2+1]+tx/l*d|0,0,h-1)*w+clamp(p.P[i*2]-ty/l*d|0,0,w-1)];if(q(2.5*u)-q(-2.5*u)<.30)p.K[i]=0}}}
 /* Two edges of cloth that run beside each other closer than a fiftieth of a head (the rims of a cuff, a lining along its opening) are one line to the eye: the one against the ground stays, then the longer one. */{const c=Math.max(1.5,.9*u),W=Math.ceil(w/c)+2,A=new Map(),me=paths.filter(p=>p.thing==='cloth'&&!list[p.of].rough&&!S.strung.has(p.of)&&p.n>6).map(p=>{let out=0;for(let i=0;i<p.n;i++)if(!p.back[i])out++;return{p,out:out>.5*p.n?1:0}}).sort((a,b)=>b.out-a.out||b.p.len-a.p.len);me.forEach(({p,out},id)=>{const N=p.n,beside=new Uint8Array(N),T_=new Float32Array(N);for(let i=0;i<N;i++){const e=Math.max(0,i-2),f=Math.min(N-1,i+2),t=Math.atan2(p.P[f*2+1]-p.P[e*2+1],p.P[f*2]-p.P[e*2]);T_[i]=t;if(out||p.K[i]<.05)continue;const X=p.P[i*2]/c|0,Y=p.P[i*2+1]/c|0;let hit=0;for(let b=-2;b<=2&&hit<2;b++)for(let a=-2;a<=2;a++){const v=A.get((Y+b)*W+X+a);if(v!=null&&v[1]!==id){if(Math.abs(Math.sin(v[0]-t))>.35){hit=2;break}hit=1}}beside[i]=hit===1?1:0}for(let i=0,a=-1;i<=N;i++){const on=i<N&&beside[i];if(on&&a<0)a=i;if(!on&&a>=0){if((i-a)*p.len/N>4.5*u)for(let j=a;j<i;j++)p.K[j]=0;a=-1}}for(let i=0;i<N;i++)if(p.K[i]>.05)A.set((p.P[i*2+1]/c|0)*W+(p.P[i*2]/c|0),[T_[i],id])})}
 /* White flowers on a string, shells in rows: every one of them has a line round it, and all the lines together would make the white thing a black one. The closer they lie the thinner is each. */if(S.B.alb){const ink=new Float64Array(list.length),pale=new Float64Array(list.length),many=new Float64Array(list.length),mine=paths.filter(p=>(p.thing==='cloth'||p.thing==='hard')&&p.kind==='edge'&&!list[p.of].rough&&p.len<60*u);for(const p of mine){for(let i=1;i<p.n;i++)if(p.K[i]>.1)ink[p.of]+=hyp(p.P[i*2]-p.P[i*2-2],p.P[i*2+1]-p.P[i*2-1])*2*p.W[i];const m=p.n>>1,q=(clamp(p.P[m*2+1]|0,0,h-1)*w+clamp(p.P[m*2]|0,0,w-1))*3;pale[p.of]+=.2126*S.B.alb[q]+.7152*S.B.alb[q+1]+.0722*S.B.alb[q+2];many[p.of]++}
  for(const p of mine){const o=p.of,room=.10;if(many[o]<24||!list[o].n)continue;const share=ink[o]/list[o].n,f=mix(1,Math.sqrt(room/Math.max(room,share)),smooth(.35,.60,pale[o]/many[o]));/* and between one and the next only some are told */if(f<.98){const inside=p.back[p.n>>1]===o&&(p.id*.618034)%1>f*1.3;for(let i=0;i<p.n;i++){p.K[i]*=inside?0:f;p.W[i]*=f}}}}
 for(const p of S.hands.lines)paths.push(Object.assign(p,{id:id++}));/* what is straight in a hand has its own two lines: study-hands.js */for(const g of S.hands.held){for(const p of paths)if(p.of===g.of)for(let i=0;i<p.n;i++)if(g.takes(p.P[i*2],p.P[i*2+1]))p.K[i]=0;for(const p of g.edges)paths.push(Object.assign(p,{id:id++}))}paths.sort((a,b)=>a.layer-b.layer);const shapes=new Map()
 return{paths,thin,of:id=>paths.filter(p=>p.of===id),
  /* the whole seen shape of one thing, as closed rings (holes run the other way round) */shape(id){let s=shapes.get(id);if(s)return s;const o=list[id],M=new Uint8Array(w*h),b=o.box;for(let y=b[1];y<=b[3];y++)for(let q=y*w+b[0],e=y*w+b[2];q<=e;q++)M[q]=T[q]===id?1:0;/* the sheet's own edge closes a shape that runs out of it */for(let x=0;x<w;x++)M[x]=M[(h-1)*w+x]=M[(h-2)*w+x]=0;for(let y=0;y<h;y++)M[y*w]=M[y*w+w-1]=M[y*w+w-2]=0;const rough=o.rough;if(rough)smoothed(M,w,h,b,Math.max(1,Math.round(.7*u)));/* pixels that touch at a corner only would cut the ring into pieces */for(let y=Math.max(1,b[1]-1);y<=Math.min(h-4,b[3]+1);y++)for(let q=y*w+Math.max(1,b[0]-1),e=y*w+Math.min(w-4,b[2]+1);q<=e;q++){if(M[q]&&M[q+w+1]&&!M[q+1]&&!M[q+w])M[q+1]=1;else if(!M[q]&&!M[q+w+1]&&M[q+1]&&M[q+w])M[q]=1}s={name:o.name,part:'outline',of:id,layer:o.layer,rings:trace(M,{w,h,box:[b[0]-1,b[1]-1,b[2]+1,b[3]+1]}).filter(e=>e.closed&&e.X.length>8*u).map((e,i)=>{const f=fit(e.X,e.Y,{closed:true,u,tol:rough?1.1*u:.62,long:rough?14:8,corner:rough?0:62});return path({name:o.name,part:'outline',kind:'contour',of:id,layer:o.layer,P:f.P,corners:f.corners,closed:true})})};shapes.set(id,s);return s}}}

/* ------------------------------------------------------------------ tones: the plan of light and dark */
/* A row of values made calm without crossing an edge: there and back along the rows and the columns. V changed; X, Y: 0 where nothing may pass to the left, upwards; a: how far a value reaches. */
const calm=(V,X,Y,w,h,a,rounds=1)=>{/* study.c, the same as below */const Q=w*h>400&&V instanceof Float32Array&&X.BYTES_PER_ELEMENT===1&&Y.BYTES_PER_ELEMENT===1?SI.quick?.(w*h):null;if(Q){Q.open();const v=Q.in(V);Q.x.s_calm(v,Q.in(X),Q.in(Y),w,h,a,rounds);Q.out(v,w*h,V);return V}
 /* A, Z: where in each row there is anything to do */const A=new Int32Array(h),Z=new Int32Array(h);for(let y=0;y<h;y++){let p=y*w,e=p+w-1;while(p<=e&&!X[p]&&!Y[p])p++;while(e>=p&&!X[e]&&!Y[e])e--;A[y]=p;Z[y]=e}for(let r=0;r<rounds;r++){for(let y=0;y<h;y++){const o=y*w,p=A[y],e=Z[y];for(let q=p>o?p:o+1;q<=e;q++)if(X[q])V[q]+=a*(V[q-1]-V[q]);for(let q=e-1,b=p>o?p-1:o;q>=b;q--)if(X[q+1])V[q]+=a*(V[q+1]-V[q])}for(let y=1;y<h;y++)for(let q=A[y],e=Z[y];q<=e;q++)if(Y[q])V[q]+=a*(V[q-w]-V[q]);for(let y=h-2;y>=0;y--)for(let q=Z[y+1]-w,b=A[y+1]-w;q>=b;q--)if(Y[q+w])V[q]+=a*(V[q+w]-V[q])}return V}
/* The grid the maps lie on, coarse enough for the size of the head: g pixels wide; z the thing at each place. */
const gridOf=(S,k=.95)=>(S._grid||(S._grid={}))[k]||(S._grid[k]=(()=>{const g=clamp(Math.round(k*S.u),2,9),w=Math.ceil(S.w/g),h=Math.ceil(S.h/g),z=new Uint8Array(w*h),q=new Int32Array(w*h),T=S.thing;for(let y=0,i=0;y<h;y++){const Y=Math.min(S.h-1,y*g+(g>>1))*S.w;for(let x=0;x<w;x++,i++){const p=Y+Math.min(S.w-1,x*g+(g>>1));q[i]=p;z[i]=T[p]}}return{g,w,h,n:w*h,z,q}})())
/* tones(n, {local: .3, reach: 2.6, cuts, least}) n: 2 to 8. local: how much of the colour of things goes into it (0 the light alone, 1 a black coat is black). skin (as local): how much of a tone of its own dark skin has in the plan of its light (study-head.js); who wants that and plain light on cloth says local 0, skin .3. plain: only the light as it is planned (raw), without steps, for whoever makes steps of his own; grid: how coarse, as for gridOf. */
const tones=(S,n,{local=.3,skin:own_=local,reach=2.6,cuts,least=9,plain,grid}={})=>{const G=gridOf(S,grid),{g,w,h,z,q}=G,N=G.n,B=S.B,L=B.light,K=B.key,A=B.alb,V=new Float32Array(N),X=new Uint8Array(N),Y=new Uint8Array(N);n=clamp(n|0,2,8)
 for(let i=0;i<N;i++){if(!z[i])continue;const p=q[i],a=.2126*A[p*3]+.7152*A[p*3+1]+.0722*A[p*3+2];V[i]=Math.sqrt(clamp(L[p]))*(1-local+local*Math.sqrt(clamp(a*1.25)))}
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){if(!z[i])continue;const k=K[q[i]];if(x&&z[i-1]===z[i]&&Math.abs(K[q[i-1]]-k)<.30)X[i]=1;if(y&&z[i-w]===z[i]&&Math.abs(K[q[i-w]]-k)<.30)Y[i]=1}
 /* skin is planned (study-head.js), not measured */const skin=PARTS.head?PARTS.head(S).plan(G,own_):null;if(skin)for(let i=0;i<N;i++)if(skin.ok[i]){X[i]=Y[i]=0;V[i]=skin.V[i]}
 if(plain)return{n,g,w,h,raw:V};const raw=V.slice();calm(V,X,Y,w,h,Math.exp(-g/(reach*S.u)),1)
 /* where the steps lie: between the darks and the lights this sitter really has */const H=new Uint32Array(256);let c=0;for(let i=0;i<N;i++)if(z[i]){H[clamp(V[i]*255,0,255)|0]++;c++}const at=f=>{let s=0;for(let i=0;i<256;i++){s+=H[i];if(s>=f*c)return i/255}return 1},lo=at(.03),hi=at(.97),level=cuts||Array.from({length:n-1},(_,i)=>mix(lo,hi,mix((i+1)/n,Math.sqrt((i+.8)/n),.35)));
 const own=skin&&skin.cuts(n)/* skin has steps of its own, and is then told on the scale of all the others */,map=new Uint8Array(N);for(let i=0;i<N;i++)if(z[i]){const c=own&&skin.ok[i]?own:level,v=V[i];let k=1;while(k<n&&v>=c[k-1])k++;map[i]=k;if(c!==level){const a=k>1?c[k-2]:0,b=k<n?c[k-1]:1,p=k>1?level[k-2]:0,q=k<n?level[k-1]:1;V[i]=p+(q-p)*(v-a)/(b-a||1);X[i]=skin.X[i];Y[i]=skin.Y[i]}}
 /* dark skin has its own tone in the light too: only where the light stands highest does the paper stay bare */if(!cuts&&!own&&n>2)S.things.forEach((o,t)=>{if(o?.kind!=='skin')return;let m=0,c=0;const lit=[];for(let i=0;i<N;i++)if(z[i]===t){if(map[i]===n)lit.push(V[i]);if(i%3)continue;const p=q[i]*3;m+=.2126*A[p]+.7152*A[p+1]+.0722*A[p+2];c++}const d=smooth(.52,.38,Math.sqrt(clamp(m/(c||1))));if(!d||!lit.length)return;const top=lit.sort((a,b)=>a-b)[Math.min(lit.length-1,lit.length*.82*d|0)];for(let i=0;i<N;i++)if(z[i]===t&&map[i]===n&&V[i]<top)map[i]=n-1})
 tidy(map,z,w,h,Math.max(6,least*S.u*S.u/(g*g)),v=>v>0);/* a lone patch of the lightest half tone on a cheek says nothing, and neither does a lone light in it */if(own&&n>2)tidy(map,z,w,h,Math.max(6,14*S.u*S.u/(g*g)),v=>v===n-1,k=>S.things[k]?.kind==='skin')
 /* the narrow shadow that hair throws on the skin beside it is one light tone, not a dark frame round the face */{const kd=S.things.map(o=>o?o.kind==='skin'?1:o.kind==='hair'||o.kind==='beard'?2:0:0),R=Math.max(2,Math.round(3.6*S.u/g)),lit=[];const has=(x,y,r,f)=>{for(let b=Math.max(0,y-r);b<=Math.min(h-1,y+r);b++)for(let a=Math.max(0,x-r);a<=Math.min(w-1,x+r);a++)if(f(b*w+a))return true;return false};if(!own/* a face with a plan of its own has seen to that */)for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)if(kd[z[i]]===1&&map[i]<n-1&&has(x,y,R,j=>kd[z[j]]===2)&&has(x,y,R-1,j=>kd[z[j]]===1&&map[j]>=n-1))lit.push(i);for(const i of lit)map[i]=n-1;
  /* and the skin that looks out between hairs (the lips in a beard, a parting, a scalp between plaits) is too small for crossed strokes */const k2=S.u*S.u/(g*g),hair=i=>i>=0&&i<N&&kd[z[i]]===2,pieces=(same,most,f)=>{/* only one that has hair beside it, and no further than it takes to know that it is too large (2) */const done=new Uint8Array(N);for(let i=0;i<N;i++){if(done[i]||!same(i,i))continue;const x=i%w;if(!(x&&hair(i-1)||x<w-1&&hair(i+1)||hair(i-w)||hair(i+w)))continue;const c=[i],full=most(i);done[i]=1;let hairy=0,rim=0,lips=0,large=false;for(let j=0;j<c.length&&!large;j++){if(c.length>full){large=true;break}const p=c[j],x=p%w;for(const e of[x?p-1:-1,x<w-1?p+1:-1,p-w,p+w<N?p+w:-1]){if(e<0)continue;if(same(i,e)){if(!done[e]){done[e]=1;c.push(e)}else if(done[e]===2)large=true}else{rim++;if(kd[z[e]]===2){hairy++;if(S.things[z[e]].kind==='beard')lips++}}}}if(large||c.length>full)for(const p of c)done[p]=2;else f(c,hairy,rim,lips)}};
  if(!own)pieces((i,e)=>kd[z[i]]===1&&z[e]===z[i]&&map[e]<n-1&&map[e]>0,()=>Math.ceil(60*k2)-1,c=>{for(const p of c)map[p]=n-1});
  pieces((i,e)=>z[i]&&kd[z[i]]!==2&&z[e]===z[i],i=>(kd[z[i]]===1?170:20)*k2,(c,hairy,rim,lips)=>{if(hairy<.45*rim)return;const v=c.length>14*k2&&(c.length>45*k2||lips<.5*hairy)?n-1:n;for(const p of c)if(map[p]<v)map[p]=v});/* what was raised beside hair leaves no crumbs behind */tidy(map,z,w,h,Math.max(6,least*S.u*S.u/(g*g)),v=>v>0)}
 return lazy({n,g,w,h,map/* 0 the ground, 1 the darkest .. n the light */,level/* values between them, dark to light */,value:V,raw,at:(x,y)=>map[clamp(y/g|0,0,h-1)*w+clamp(x/g|0,0,w-1)]},{borders:()=>{const list=trace(map,{w,h,box:[1,1,w-1,h-1],front:(a,b)=>a<b?a:b/* the darker one on the right hand */,skip:(a,b)=>!a||!b}),out=[];list.forEach((e,id)=>{if(e.X.length*g<4*S.u)return;const f=fit(e.X,e.Y,{closed:e.closed,u:S.u/g,tol:.7,long:9,corner:0,step:clamp(.5*S.u,1.25,2.6)/g}),m=f.n,soft=new Float32Array(m);let cross=0;for(let i=0;i<m;i++){const j=Math.round(f.at[i]),p=e.q[j],x=f.P[i*2]|0,y=f.P[i*2+1]|0,o=clamp(y,1,h-2)*w+clamp(x,1,w-2),dx=raw[o+1]-raw[o-1],dy=raw[o+w]-raw[o-w],k=e.back[j],hard=!X[o]||!Y[o]||!X[o+1]||!Y[o+w];if(z[p]!==z[o])cross++;soft[i]=hard?0:Math.min(6*S.u,.18/n*4/(hyp(dx,dy)/(2*g)+1e-4))}
   if(cross>.7*m)return;ease(soft,4,e.closed);for(let i=0;i<m*2;i++)f.P[i]*=g;const dark=map[e.q[e.q.length>>1]];out.push(path({id,name:'tone '+dark,part:'tones',kind:'border',of:z[e.q[e.q.length>>1]],P:f.P,closed:e.closed,W:.4*S.mm,soft,dark,rank:dark===1?.9:.5}))});return out}})}

/* ------------------------------------------------------------------ form: planes and the way lines go over them */
const PLANES=['','forehead','temple','nose','socket','chin','cheek','muzzle','jaw','neck','body','hair','cloth','hand','hard'],planeAt=(x,y,z)=>{const a=Math.abs(x);if(y<6.16||(y<6.45&&z<.78))return y<5.7?10:9;if(y>7.50)return a>.50?2:1;if(a>.48&&z<1.25)return y>7.12?2:y>6.82?6:8;if(a<.14&&y>6.85)return 3;if(y>7.13)return 4;if(y<6.44&&a<.34)return 5;if(y<6.84&&a<.29)return 7;return y<6.62?8:6}
/* The way over each plane, in the head's own directions (out from the middle, up, to the front): each its own, a quarter to a half turn from its neighbour. */
const WAYS=[null,[1,-.30,-.25],[.35,1,-.5],[.45,1,.35],[1,.22,-.2],[1,.10,-.3],[.75,-.95,-.35],[1,-.45,-.35],[.8,.55,-.7],[1,-.28,-.4],[1,-.42,-.2]]
const form=S=>{const G=gridOf(S,1.7),{g,w,h,z,q}=G,N=G.n,{B,things,head}=S,R=B.rest,plane=new Uint8Array(N),C=new Float32Array(N),D=new Float32Array(N),X=new Uint8Array(N),Y=new Uint8Array(N),dirs=[1,-1].map(s=>WAYS.map(v=>{if(!v)return null;const p=a=>v[0]*s*head.right[a]+v[1]*head.up[a]+v[2]*head.front[a],t=2*Math.atan2(-p(1),p(0));return[Math.cos(t),Math.sin(t)]})),tan=things.some(o=>o&&(o.kind==='hair'||o.kind==='beard'))?B.tan:null,panels=S.cloth.panels,skin=PARTS.head?PARTS.head(S).way(G):null
 for(let i=0;i<N;i++){const o=things[z[i]];if(!o)continue;const p=q[i];if(o.kind==='skin'){const x=R[p*3],k=plane[i]=planeAt(x,R[p*3+1],R[p*3+2]);if(skin?.ok[i]){C[i]=skin.C[i];D[i]=skin.D[i]}else{const d=dirs[x<0?1:0][k];C[i]=d[0];D[i]=d[1]}}else if(tan&&(o.kind==='hair'||o.kind==='beard')){plane[i]=11;const a=tan[p*2],b=tan[p*2+1],l=a*a+b*b||1;C[i]=(a*a-b*b)/l;D[i]=2*a*b/l}else{plane[i]=o.kind==='cloth'?12:o.kind==='hand'?13:14;const d=panels.way(p%S.w,p/S.w|0,o,p);C[i]=d[0];D[i]=d[1]}}
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){if(!z[i]||skin?.ok[i])continue;if(x&&z[i-1]===z[i])X[i]=1;if(y&&z[i-w]===z[i])Y[i]=1}const a=Math.exp(-g/(3.2*S.u));calm(C,X,Y,w,h,a);calm(D,X,Y,w,h,a)
 const F={g,w,h,plane,names:PLANES,c:C,s:D/* cos and sin of twice the angle */,at:(x,y)=>PLANES[plane[clamp(y/g|0,0,h-1)*w+clamp(x/g|0,0,w-1)]],
  /* the way of the lines at a place, as an angle (y down); a line has no front or back: turn it as you like */way(x,y){if(things[S.at(x,y)]?.kind==='hand'){const v=S.hands.way(x,y);if(v!=null)return v}const i=clamp(y/g|0,0,h-1)*w+clamp(x/g|0,0,w-1);return .5*Math.atan2(D[i],C[i])}}
 return lazy(F,{/* the turning of the form, made calm: x, y, z of the normal at each place of the grid */round:()=>{const n=[0,1,2].map(()=>new Float32Array(N)),O=B.nor;for(let i=0;i<N;i++)if(z[i])for(let k=0;k<3;k++)n[k][i]=O[q[i]*3+k];for(const V of n)calm(V,X,Y,w,h,Math.exp(-g/(1.6*S.u)));return n},
  borders:()=>trace(plane,{w,h,skip:(a,b)=>!a||!b||a>10||b>10,front:(a,b)=>a<b?a:b}).filter(e=>e.X.length*g>4*S.u).map((e,id)=>{const f=fit(e.X,e.Y,{closed:e.closed,u:S.u/g,tol:1,long:9,corner:0});for(let i=0;i<f.n*2;i++)f.P[i]*=g;return path({id,name:PLANES[plane[e.q[e.q.length>>1]]],part:'form',kind:'border',P:f.P,closed:e.closed,rank:.3})})})}

/* ------------------------------------------------------------------ */
const study=B=>{let S=kept.get(B);if(!S)kept.set(B,S=make(B));return S}
/* A part from a file of its own: SI.study.part('face', S => ({paths, ...})). */
study.part=(name,f)=>{PARTS[name]=f}
/* fresh(B): the study made anew, for whoever measures. */
study.fresh=make
/* Lips that are painted (spec.lips): how thick the paint lies 0..1 and how dark it is. Every hand that draws in lines fills them by this. */
study.rouge=ctx=>{const t=ctx.hidden?null:ctx.spec?.lips;if(!t?.col)return{amount:0,dark:0};const[r,g,b]=SI.linear(t.col);return{amount:clamp(t.amount??.8)*(1-.6*(t.small||0)),dark:clamp(1.06-1.05*Math.sqrt(.2126*r+.7152*g+.0722*b),0,.95)}}
study.tools={solve,fit,path,slice,reverse,ease,pulls,ribbon,trace,tidy,calm,gridOf,lazy,clamp,mix,smooth,hyp}
// Keep the sitter intact. Only the flat crafts put aside clipped
// shafts before making their study, to lay one tone in their place.
const clip=beard=>beard&&(/^(now-)?stubble$/.test(beard.style)||/^(now-)?short$/.test(beard.style)&&beard.mm<=10)
study.flatBeard=(b,spec)=>clip(spec.beard)?{...b,strands:b.strands.filter(s=>s.mat?.id!==4)}:b
// A hair that stands off the head is thinner than any pencil or brush.
// Seen as part of the mass it makes a floating blob. In these crafts
// only the hand itself draws a stray hair, as a line from a lock.
const COMBED=/^(chalks|charcoal|crayon|pencil|redchalk|lithograph|etching|gouache|screenprint|codex|court_miniature|cloth_painting|ukiyoe|yamatoe|ink_wash|silk_portrait|vase|wall_egypt|earth_wall|hide_painting)$/
study.combed=(b,spec)=>COMBED.test(spec.medium?.id||'')&&b.strands?.some(s=>s.loose)?{...b,strands:b.strands.filter(s=>!s.loose)}:b
// Fair hair is a dull brownish pigment that lets light through: the eye
// takes its colour from the lit side, and calls it straw. A craft that
// lays hair as one flat tone never shows that side, so it is given the
// lit colour to begin with. Red gains a little, brown and black nothing.
const LIT=/^(silk_portrait|tempera_gold|yamatoe|screenprint|ukiyoe|ink_wash|gouache|court_miniature|cloth_painting|illumination|codex|earth_wall|wall_egypt)$/
// k: how much lighter, tone: how much more colour. A beard is denser and
// lies in the shade of the face: it gains its colour and little light.
const lit=(hex,k=1,tone=k)=>{
 if(!/^#[0-9a-f]{6}$/i.test(hex||''))return hex
 const {lab,fromLab}=SI.support,[l,a,b]=lab(hex),c=hyp(a,b),warm=a>-2&&b>0
 const fair=smooth(37,54,l)*smooth(90,60,l)*mix(1,.5,smooth(34,50,c))
 const red=warm&&a>.55*b?smooth(16,28,c)*(1-fair)*smooth(18,30,l):0
 const up=k*(12*fair+5*red),more=1+tone*(warm?.3*fair*smooth(4,9,c)*smooth(34,18,c):0)
 return up>.2||more>1.01?'#'+fromLab(l+up,a*more,b*more).map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join(''):hex
}
const litHair=(h,k=1)=>{
 const o={...h,col:lit(h.col||'#5b4632',k),greyCol:lit(h.greyCol||'#bdb8ae',k)}
 for(const p of['roots','tips','streaks']){const v=h[p];if(v)o[p]=typeof v==='string'?lit(v,k):v.col?{...v,col:lit(v.col,k)}:v}
 return o
}
// What colour hair is as the eye reads it, the grey ones counted in: for
// a craft that sees too little of it on the sheet to measure it.
study.hairSeen=(spec,beard)=>{
 const h=spec.hair||{},b=beard&&spec.beard||{},o=litHair({...h,col:b.col||h.col,greyCol:b.greyCol||h.greyCol})
 const a=SI.linear(o.col),c=SI.linear(o.greyCol),k=clamp(b.grey??h.grey??0)
 return'#'+a.map((v,i)=>{const x=mix(v,c[i],k);return Math.round(255*clamp(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055)).toString(16).padStart(2,'0')}).join('')
}
// The clipped hair below the ears thins out on the neck to single hairs.
// Laid as a flat tone it hung there as a lump with a torn edge. The flat
// styles end the hair of a short cut at the lobe, as a barber draws it.
const shorn=new WeakMap()
study.napes=(b,spec)=>{
 if(!study.flat(spec.medium?.id)&&!/^(hide_painting|vase)$/.test(spec.medium?.id||'')||b.ctx?.hidden||!b.ctx?.skullCentre)return b
 let HD
 const inside=b.ctx.skullCentre
 const strands=b.strands.map(s=>{
  if(s.mat?.id!==3||s.loose||!s.P||!s.K)return s
  if(shorn.has(s))return shorn.get(s)
  HD||=SI.mane.headOf(b.ctx)
  const K=s.K,P=s.P,wide=K*4
  let Q=null
  for(let o=0;o+wide<=P.length;o+=wide){
   const e=o+wide-4,r=HD.rest(P[o],P[o+1],P[o+2])
   if(r[1]>6.92||r[1]<6||r[2]>.35||Math.hypot(P[e]-P[o],P[e+1]-P[o+1],P[e+2]-P[o+2])>.3)continue
   Q||=P.slice()
   // Out of sight within the skull: every list keeps its order.
   for(let k=o;k<o+wide;k+=4){for(let j=0;j<3;j++)Q[k+j]=inside[j];Q[k+3]=0}
  }
  const set=Q?{...s,P:Q}:s
  shorn.set(s,set)
  return set
 })
 return{...b,strands}
}
study.lit=lit
study.flat=id=>LIT.test(id||'')
const sunny=new WeakMap()
study.sunlit=(b,spec)=>{
 const h=spec.hair
 if(!study.flat(spec.medium?.id)||!h||b.ctx?.hidden)return b
 const to=litHair(h)
 if(to.col===(h.col||'#5b4632')&&!(h.grey>.05)&&!h.tips&&!h.roots&&!h.streaks)return b
 const key=JSON.stringify(to)
 return{...b,strands:b.strands.map(s=>{
  if(s.mat?.id!==3||!s.recolour)return s
  const had=sunny.get(s)
  if(had?.key===key)return had.set
  const set={...s,col:null,mat:{...s.mat,hair:{...s.mat.hair}}}
  set.recolour(to);sunny.set(s,{key,set})
  return set
 })}
}
// A craft of few flat tones cannot draw a cropped beard hair by hair:
// it falls apart into spots. Stubble is left out there. Up to 5 mm,
// where each hair stands by itself, a beard becomes one closed skin of hair over the jaw, cut off clean at lips,
// cheek and throat. Lashes carry the beard's number too, and stay.
const cropped=b=>!!b&&/^(now-)?(short|short-regions)$/.test(b.style)&&(b.mm??7)>2.6&&(b.mm??7)<=10
const stubbly=b=>!!b&&(/^(now-)?stubble$/.test(b.style)||/^(now-)?(short|short-regions)$/.test(b.style)&&(b.mm??7)<=2.6)
const still=()=>.5
study.stubbly=stubbly
study.cropped=cropped
const grows=b=>{
 const P=SI.beardParts,part=k=>b[k]??1,bare=part('cheek')<.25,low=bare?.9:mix(.2,.6,b.line??.4)
 const sides=Math.max(part('jaw'),bare?0:part('cheek'))>=.25
 return(x,y,z,n)=>y>7.2||y<5.9||z<.35||Math.abs(x)>.80?0:Math.max(
  sides?P.cheekHair(x,y,z,{low},still):0,
  part('chin')<.25?0:P.chinHair(x,y,z,sides||part('lip')>=.25),
  part('throat')<.25?0:.8*P.throatHair(x,y,z,{throat:6.26})/* no further than round the edge of the jaw: on a flat tone hair on the throat reads as a long beard */,
  part('lip')<.25?0:P.lipHair(x,y,z,n,{}))
}
const shell=(b,spec)=>{
 const m=b.meshes.find(m=>m.mat?.id===1&&m.rest&&m.n&&!m.hand),T=SI.beardParts?.tint(b.ctx,spec.beard)
 if(!m||!T)return null
 const {p:P,n:N,rest:R,idx:I}=m,at=grows(spec.beard),D=new Float32Array(R.length/3),cut=.30
 for(let i=0;i<D.length;i++)D[i]=at(R[3*i],R[3*i+1],R[3*i+2],[N[3*i],N[3*i+1],N[3*i+2]])-cut
 const p=[],n=[],rest=[],uv=[],idx=[],made=new Map()
 // A corner lies on the head, or where the edge of the beard crosses
 // the side of a triangle: so the edge is a clean line.
 const corner=(i,j=i)=>{
  const key=Math.min(i,j)*D.length+Math.max(i,j)
  let k=made.get(key)
  if(k!==undefined)return k
  const t=i===j?0:D[i]/(D[i]-D[j]),out=i===j?mix(.004,.013,smooth(0,.35,D[i])):.004
  made.set(key,k=p.length/3)
  const v=(A,d)=>A[3*i+d]+(A[3*j+d]-A[3*i+d])*t
  for(let d=0;d<3;d++){n.push(v(N,d));p.push(v(P,d)+v(N,d)*out);rest.push(v(R,d))}
  uv.push(v(R,1),v(R,0))
  return k
 }
 for(let i=0;i<I.length;i+=3){
  const t=[I[i],I[i+1],I[i+2]],on=t.filter(v=>D[v]>0).length
  if(!on)continue
  const ring=[]
  for(let k=0;k<3;k++){
   const a=t[k],b=t[(k+1)%3]
   if(D[a]>0)ring.push(corner(a))
   if(D[a]>0!==D[b]>0)ring.push(D[a]>0?corner(a,b):corner(b,a))
  }
  for(let k=2;k<ring.length;k++)idx.push(ring[0],ring[k-1],ring[k])
 }
 if(!idx.length)return null
 // The shorter it is, the more of the skin shines through.
 const fair=SI.linear(lit(T.col,.15,1)).map((v,i)=>v/Math.max(.002,SI.linear(T.col)[i])),grey=SI.linear(T.greyCol),skin=b.ctx.skinLin||SI.linear(spec.skin?.col||'#d8a98e')
 const k=mix(.5,.9,smooth(2.5,6.5,spec.beard.mm??7)),col=T.lin.map((v,i)=>Math.max(.002,mix(skin[i],mix(v*fair[i],grey[i]*.75,clamp(T.grey)),k)))
 return{p:new Float32Array(p),n:new Float32Array(n),rest:new Float32Array(rest),uv:new Float32Array(uv),idx:new Uint32Array(idx),mat:{kind:'hair',col,shine:0,rough:1,id:4}}
}
// The roots had darkened the skin. Without them it is clean again, up
// to where the hair of the temple begins.
const washed=m=>{
 if(!m.c||!m.rest||m.mat?.id!==1||m.hand)return m
 const c=Float32Array.from(m.c),R=m.rest
 for(let i=0;i<c.length;i+=3){
  const y=R[i+1],k=y<5.7||R[i+2]<.35||Math.abs(R[i])>.8?0:smooth(7.10,6.95,y)*smooth(5.7,5.85,y)
  if(k)for(let d=0;d<3;d++)if(c[i+d]<1)c[i+d]=mix(c[i+d],1,k)
 }
 return{...m,c}
}
// bare: the craft draws its own lashes, and wants none put aside.
study.plainBeard=(b,spec,{bare=false}={})=>{
 const B=spec.beard,short=cropped(B)
 if(b.ctx?.hidden||!short&&!stubbly(B))return b
 const own=short?shell(b,spec):null
 const meshes=b.meshes.map(washed)
 return{...b,meshes:own?[...meshes,own]:meshes,strands:b.strands.filter(s=>s.mat?.id!==4||!bare&&!s.ink)}
}
// One skin wash for the flat crafts. Work in the head's own coordinates
// so it turns under the chin and stops at lips, ear and collar.
study.shaving=S=>{
 const {spec,hidden,w,h}=S,b=spec.beard
 if(hidden||!SI.mayShave(spec)||S.things.some(o=>o?.kind==='beard'&&o.n>40*S.u*S.u)||b&&b.style!=='none'&&!clip(b))return null
 const d=Math.max(spec.skin?.stubble??0,clip(b)?clamp(.24+.14*(b.mm??1.8))*clamp((b.thick??.5)*2):0)
 if(!d)return null
 const T=S.thing,R=S.B.rest,out=new Uint8Array(w*h),box=S.things[1]?.box
 if(!box)return null
 const strength=clamp(d)*mix(.55,1,smooth(.40,.04,S.ctx.face?.traits?.beardCol?.[1]??.04))
 for(let y=box[1];y<=box[3];y++)for(let q=y*w+box[0];q<=y*w+box[2];q++){
  if(T[q]!==1)continue
  const x=Math.abs(R[3*q]),v=R[3*q+1],z=R[3*q+2]
  if(v<5.96||v>7.12||z<.42||x>.71)continue
  const jaw=smooth(6.69,6.45,v-.42*smooth(.42,.66,x))*smooth(5.96,6.25,v)
  const lip=smooth(6.825,6.75,v-.11*x)*smooth(.32,.17,x)
  const clear=smooth(.03,.095,Math.abs(v-6.61)+Math.max(0,x-.205))
  out[q]=Math.round(255*strength*Math.max(jaw,.85*lip)*clear*smooth(.42,.74,z)*smooth(.71,.63,x)*(SI.beardParts?.shaved(x,v,z)??1))
 }
 return out
}
// A beard of a few millimetres has its own colour, the blue shade of a
// shaved jaw has not. Linear colour, and how much of it covers the skin.
study.whisk=S=>{
 const b=S.spec.beard,T=clip(b)&&!S.hidden&&SI.beardParts?.tint(S.ctx,b)
 if(!T)return[0,0,0,0]
 const own=SI.linear(T.col),fair=SI.linear(lit(T.col,.15,1)),grey=SI.linear(T.greyCol)
 const col=T.lin.map((v,i)=>mix(v*fair[i]/Math.max(.002,own[i]),grey[i]*.75,clamp(T.grey)))
 const mm=study.stubbly(b)?Math.min(2.6,b.mm??1.8):b.mm
 return[...col,mix(.35,.85,smooth(1.2,4.6,mm))]
}
study.shavingTex=S=>{
 const v=study.shaving(S)
 return v?SI.px.up(v,S.w,S.h,'r8'):SI.px.up(new Uint8Array(1),1,1,'r8')
}
SI.study=study
}
