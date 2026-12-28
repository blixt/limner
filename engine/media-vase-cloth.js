/* CLOTH ON THE POTS OF ATHENS: how a cloak falls.   (owner: vase; media-vase-dress.js has the limbs and the ways of standing; any load order)
   Nothing here is a stored drawing. A cloak hangs from one or two points that hold it (a shoulder, a hand, a hip) and ends at a hem laid in corners. The painter pulls one stroke from where the cloth is held to every corner, and lets the leg that carries no weight press through.
     SI.vase.zig(H, n, W, r, o)      a border laid in n folds along the line H: {edge, q, mids, front, back}. W[1]: how deep a fold hangs. The corners q are where the strokes of the folds end.
     SI.vase.falls(s, G, E, r, o)    strokes from the line G, where the cloth is held, to the corners E
     SI.vase.swags(s, A, B, n, r)    hanging bows from A to B
     SI.vase.cloak(s, k, r, b, way)  the cloak of a grown man, a youth or a woman: under | both | shawl
     SI.vase.sleeve                  the sleeve of a shirt, with the shoulder in it
   Lengths are heads, as everywhere in these files. */
{
const V=SI.vase||={},{clamp,mix,smooth}=SI,PI=Math.PI,hyp=Math.hypot
const cr=(...a)=>V.cr(...a),ring=(...a)=>V.ring(...a),along=(...a)=>V.along(...a),beside=(...a)=>V.beside(...a),pull=(...a)=>V.pull(...a),even=(...a)=>V.even(...a),rev=P=>P.slice().reverse(),C=(...p)=>cr(p,false,6)
const skin=k=>V.skinOf(k),mid=(a,b,t=.5)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)],add=(a,x,y)=>[a[0]+x,a[1]+y]
// ================================================================ borders
/* The border along H (left to right) laid in n folds. Every fold is a tongue between two strokes of the folds: its lower edge leaves the one high up and runs down to a corner at the foot of the other; there the cloth turns over and goes back, seen from behind, until the next tongue hides it. Left of the pivot the corners look to the left, right of it to the right.
   The second line of the border is the same line, d higher: between the same two strokes, so nothing crosses and nothing runs past a corner.
   -> {edge: the outline, left to right, q: the corners, where the strokes of the folds end, mids: places in the wide folds where a stroke may die above the border, front, back} */
function zig(H,n,W,r,{rough=.28,sag=.035,dbl=.06,deep=1,pivot}={}){const c=[0],drop=clamp(Math.abs(W[1])*.55+.055,.05,.15)*deep;let run=0;
 /* folds come in groups: two or three narrow ones, then a wide one */for(let i=0;i<n;i++){const wide=run>0&&r()<.35+.3*run;run=wide?0:run+1;c.push(c[i]+(wide?mix(1.35,2.0,r()):mix(.55,.95,r()))*(1+(r()-.5)*rough))}
 const N=c[n],L=V.lenOf(H),h=t=>along(H,clamp(t/N)),piv=pivot===undefined?(r()<.5?-1:Math.round(n*mix(.2,.7,r()))):Math.round(n*pivot),front=[],q=[],back=[],edge=[],mids=[],dir=i=>i<piv?-1:1,D=[];
 for(let i=0;i<n;i++){const w=(c[i+1]-c[i])/N*L,e=dir(i),end=e>0?i===n-1:i===0,d=D[i]=Math.min(drop*(.72+.5*r()),w*.62)*(end?.5:1),F=[];for(let j=0;j<=10;j++){const t=j/10,u=e>0?t:1-t,p=h(mix(c[i],c[i+1],t)),s=u*u*(3-2*u);F.push([p[0],p[1]-d*mix(u,s,.75)-sag*(.5+w)*Math.sin(u*PI)*.8])}front.push(F);const k=e>0?F[10]:F[0];q.push([k[0],k[1]]);if(w>.30)for(const u of w>.5?[.36,.68]:[.5])mids.push(add(h(mix(c[i],c[i+1],u+.10*(r()-.5))),0,mix(.10,.55,r())))}
 /* where the cloth comes back from the corner of one tongue to the next, and how far the next one hides it */
 const meet=i=>{const e=dir(i),F=front[i];return e>0?{j:3+(D[i]>.09?1:0)}:{j:7-(D[i]>.09?1:0)}},turn=(k,m,e)=>{const x=m[0]-k[0],y=m[1]-k[1];return cr([k,[k[0]+x*.16,k[1]-Math.abs(x)*.10-.006],[k[0]+x*.52,k[1]+y*.10-Math.abs(x)*.03],m],false,4)};
 let from=0;for(let i=0;i<n;i++){const F=front[i],e=dir(i),nx=i<n-1?dir(i+1):0;if(e>0){edge.push(...F.slice(from));from=0;if(nx>0){const m=meet(i+1).j,B=turn(F[10],front[i+1][m],1);back.push(B);edge.push(...B.slice(1,-1));from=m}}else{if(nx<0){const m=meet(i).j,B=turn(front[i+1][0],F[m],-1);back.push(B);edge.push(...F.slice(from,m+1),...rev(B).slice(1,-1));from=0}else{edge.push(...F.slice(from));from=0}}}
 q.sort((a,b)=>a[0]-b[0]);return{edge,front,back,q,mids,dbl,H}}
/* the border as it is drawn: every tongue with its second line, and the turn behind it */
function zigLines(s,Z,w=1){for(const B of Z.back)s.line(B,'line',.85*w,{edge:1});for(const F of Z.front){s.line(F,'line',w,{edge:1});s.line(F.map(([x,y])=>[x,y+Z.dbl]),'line',.70*w)}}
/* small waves of thin linen: the lower edge of a shirt or a sleeve, with its second line */
function waves(s,H,r,{d=.115,h=.045,fill='cloth',dbl=.05}={}){const E=even(H,d),w=[],v=[];E.forEach((p,i)=>{if(!i)return;const o=E[i-1],dx=p[0]-o[0],dy=p[1]-o[1],l=hyp(dx,dy)||1,nx=dy/l,ny=-dx/l,z=h*(.75+.5*r()),m=[(o[0]+p[0])/2+nx*z,(o[1]+p[1])/2+ny*z];const q=cr([o,m,p],false,4);w.push(...(i>1?q.slice(1):q))});s.fill([...w,...rev(H)],fill);s.line(w,'line',1,{edge:1});if(dbl)s.line(beside(w,dbl),'line',.7);return w}
// ================================================================ strokes of the folds
/* one stroke from a to the corner e: it leaves with the pull of the holder and falls more and more straight; body(x, y): how far a limb under it pushes it aside */
const fall=(a,e,{drop=.35,body,n=9}={})=>{const P=[];for(let i=0;i<=n;i++){const t=i/n,u=mix(t,1-(1-t)**1.7,drop),x=mix(a[0],e[0],u),y=mix(a[1],e[1],t);P.push([x+(body?body(x,y)*Math.sin(t*PI):0),y])}return P}
function falls(s,G,E,r,{w=1,drop=.35,body,on,fine=.22,part=.25,t0=0,t1=1,order=1}={}){const n=E.length,L=[];for(let i=0;i<n;i++){const u=n>1?i/(n-1):.5,a=along(G,mix(t0,t1,clamp(u+(r()-.5)*.5/n))),e=E[order>0?i:n-1-i];let P=fall(a,e,{drop:drop*(.6+.8*r()),body});/* now and then a fold springs from its neighbour and not from the holder */if(i&&L.length&&r()<part){const Q=L[L.length-1],f=.18+.30*r(),b=along(Q,f);P=fall(b,e,{drop:drop*.5,body})}const thin=r()<fine;s.line(P,thin?'fine':'line',thin?w*.95:w*(.88+.14*r()),on?{on}:{});L.push(P)}return L}
/* bows that hang from A to B: they leave A downwards and reach B from below */
const swag=(a,e,k=1.6,n=9)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return[mix(a[0],e[0],t**k),mix(a[1],e[1],1-(1-t)**k)]})
function swags(s,A,B,n,r,{w=1,fine=.2,k=1.6}={}){const L=[];for(let i=0;i<n;i++){const t=clamp((i+.5+(r()-.5)*.5)/n),P=swag(along(A,t),along(B,t),k*(.88+.24*r())),thin=r()<fine;s.line(P,thin?'fine':'line',thin?w*.95:w*(.9+.12*r()));L.push(P)}return L}
/* The leg that carries nothing presses through the cloth. Its front is the outline of the figure; its back is one long pull from the groin h over the hollow of the knee kn and the swell of the calf to the heel f. Before it the cloth lies smooth: only a few thin bows go round the thigh, from the outline F to that line. */
const limb=V.limb=(s,h,kn,f,F,r,w=.95,m=2)=>{const e=Math.sign(f[0]-h[0]||1),L=cr([h,add(mid(h,kn,.52),e*.035,0),kn,add(mid(kn,f,.34),-e*.055,0),add(mid(kn,f,.72),-e*.015,0),add(f,0,.02)],false,6);s.line(L,'line',w);const near=(P,y)=>P.reduce((a,p)=>Math.abs(p[1]-y)<Math.abs(a[1]-y)?p:a);
 for(let i=0;i<m;i++){const y=mix(h[1]-.05,kn[1]+.35,(i+.3+.5*r())/m),a=near(F,y+.18),b=near(L,y);s.line(cr([[mix(a[0],b[0],.10),a[1]],[mix(a[0],b[0],.45),y-.10],[mix(a[0],b[0],.88),y-.03]],false,5),'fine',.75)}return L}
/* the outline of P, a closed ring, at the height y: [left, right] */
const across=(P,y)=>{let a=9,b=-9;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];if((p[1]>y)!==(q[1]>y)){const x=mix(p[0],q[0],(y-p[1])/(q[1]-p[1]));a=Math.min(a,x);b=Math.max(b,x)}}return a<b?[a,b]:[-.6,.6]}
/* A belt round the body whose outline is P, at the height y, h wide. It ends where the body ends and turns round it there. way: purple2 | cloth */
V.girdle=(s,P,y,h,fill,w=.95)=>{const row=v=>{const e=across(P,v+.05),m=(e[0]+e[1])/2,x=(e[1]-e[0])/2;return cr([[e[0]+.004,v+.058],[m-x*.82,v+.022],[m-x*.42,v-.004],[m,v-.012],[m+x*.42,v-.004],[m+x*.82,v+.022],[e[1]-.004,v+.058]],false,5)},A=row(y),B=row(y-h);s.fill([...A,...rev(B)],fill);s.line(A,'line',w);s.line(B,'line',w);return[A,B]}
Object.assign(V,{across,zig,zigLines,waves,fall,falls,swag,swags})
// ================================================================ the sleeve of a shirt
/* From the side of the neck N over the round of the shoulder to a share t of the upper arm A - E: one piece, so that shoulder and arm are one line. n: strokes from the shoulder to its edge */
V.sleeve=(s,k,r,N,A,E,{t=.46,w=.30,n=6,fill='cloth',fine='fine',flare=.06,seam=0,but=0,plain=0,out=1}={})=>{if(k.sleeve===0&&k.fem){/* pinned on the shoulders, not sewn: the arm is bare */t=.17;but=0;w*=.94}const dx=E[0]-A[0],dy=E[1]-A[1],l=hyp(dx,dy),u=[dx/l,dy/l],d=Math.sign(E[0]-N[0])||1,o=[u[1]*-d,u[0]*d],O=o[0]*d>0?o:[-o[0],-o[1]],q=(a,b)=>[A[0]+u[0]*a*l+O[0]*b,A[1]+u[1]*a*l+O[1]*b]
 const top=cr([N,mid(N,q(-.10,w*.74),.55),q(-.02,w*.80),q(t*.55,w*.94),q(t,w+flare)],false,6),pit=q(t*.98,-w*.98),in_=q(-.02,-w*1.05),H=[q(t,w+flare),q(t*1.06,0),pit];s.fill([...top,...cr(H,false,4).slice(1),in_],fill);if(out)s.line(top,'line',1,{edge:1})
 for(let i=0;i<n;i++){const f=(i+.35+.5*r())/n,a=along([q(-.06,w*.55),mid(N,q(0,0),.35),q(-.02,-w*.6)],f),e=along(H,f);s.line(pull(a,mid(a,e,.90+.08*r()),.03*(f-.5)*d),fine,fine==='fine'?.75:.8)}
 /* The seam with its buttons runs along the arm; from each button long strokes sweep over the sleeve to its lower side. */
 for(let i=0;i<but;i++){const f=mix(-.04,t*.84,(i+.35)/but),b0=w*(.34+.05*(i%2)),p=q(f,b0),z=-w*.80*(.80+.25*r()),a=Math.min(f+.20/l,t*.97);/* from each button one long soft stroke sweeps over the sleeve, all bent the same way */s.line(cr([p,q(mix(f,a,.30),mix(b0,z,.30)),q(mix(f,a,.72),mix(b0,z,.66)),q(a,z)],false,5),'fine',.75);s.fill(ring(p[0],p[1],.020,8),'dot')}
 const E0=d>0?rev(cr(H,false,5)):cr(H,false,5),Wv=plain?null:waves(s,E0,r,{d:.11,h:.03,dbl:.045,fill});if(plain)s.line(E0,'line',1);if(seam)s.line([pit,in_],'line',.9);return{top,H:E0,pit,in_,Wv}}
// ================================================================ the cloak
/* how somebody stands: which leg is free, how far the feet are apart, how long the cloak is */
const stance=(k,r,b={})=>{const f=r()<.55?1:0,wide=r(),q={f,x1:mix(.46,.92,wide),x0:-mix(.42,.80,r()*.6+wide*.4),up:!f&&r()<.65?mix(.16,.40,r()):0,hem:mix(.50,.88,r()),style:k.edge%4,n:4+(r()*3|0)};if(b.hem)q.hem=b.hem;if(b.cross){/* he leans: one leg carries, the other foot rests on its toes behind it */const y=r();q.f=1;q.x1=mix(.10,.34,y);q.x0=-mix(.42,.72,r());q.up=mix(.45,.8,r())}return q}
const feet=(s,k,q)=>{const h=q.hem+.22;if(h>1.02&&!k.fem){V.leg(s,k,q.x0*.62,2.0,q.x0,0,{up:q.up});V.leg(s,k,q.x1*.8,2.0,q.x1,0,{});return}V.foot(s,k,q.x1,0,{h});V.foot(s,k,q.x0,0,{up:q.up,h})}
/* the lower border: 0 few wide folds, 1 many, 2 deep ones, 3 many with a row of dots between the two lines */
const under_=(H,q,r)=>{const L=V.lenOf(H),n=q.style===0?3+(r()*2|0):q.style===2?q.n+3:q.n+2,Z=zig(H,n,[0,-.12],r,{deep:q.style===2?1.45:q.style===0?.85:1,sag:.05,dbl:q.style===3?.072:.054}),E=[...Z.q,...Z.mids.filter(()=>r()<.6)].sort((a,b)=>a[0]-b[0]);
 return{edge:Z.edge,corners:E,draw:s=>{zigLines(s,Z);if(q.style===3)for(const F of Z.front)for(const p of even(F.map(([x,y])=>[x,y+.036]),.078).slice(0,-1))s.fill(ring(p[0],p[1],.0125,7),'dot')}}}
/* A loose end of the cloak that hangs in swallow tails. a, b: its upper corners, inner and outer; y: how low its longest corner reaches; out: how far it swings outwards. The cloth is folded to and fro: each front has a level edge with a round corner, and from its other corner the back of the cloth runs down to the next front, which lies behind and lower. Painted from the last to the first, so the nearer one covers what is behind it. */
function end(s,a,b,y,r,{n=3,out=.10,fill='cloak',lines=3}={}){const e=Math.sign(b[0]-a[0])||1,wd=Math.abs(b[0]-a[0])*1.12+out,m=Math.min(n,Math.max(2,Math.round(wd/.21))),inn=r()<.62/* the long corner hangs at the body, or on the outer side */,x0=a[0]-e*.02,step=wd/(m+.35),wf=step*mix(1.5,1.95,r()),top=Math.min(a[1],b[1]),hi=mix(top,y,mix(.55,.74,r())),X=t=>x0+e*t/* along the lower end */,U=x=>{const t=clamp((x-x0)*e/wd);return[mix(a[0],b[0],t),mix(a[1],b[1],t)]},F=[];
 for(let k=0;k<m;k++){const u=k*step*(1+.12*(r()-.5)),v=Math.min(wd,u+wf*(.9+.2*r())),t=m>1?k/(m-1):1,yk=mix(hi,y,Math.pow(t,.9))+(k&&k<m-1?(r()-.5)*.12:0);F.push(inn?{l:wd-u,r:Math.max(0,wd-v),y:yk}:{l:u,r:v,y:yk})}
 /* l: the round corner, r: the corner where the cloth turns */const dbl=.055,side=(p,q,bow)=>{const o=[];for(let i=0;i<=6;i++){const t=i/6;o.push([mix(p[0],q[0],t*.7+t*t*.3)+e*bow*Math.sin(t*PI),mix(p[1],q[1],t)])}return o};
 for(let k=m-1;k>=0;k--){const f=F[k],xl=X(f.l),xr=X(f.r),g=Math.sign(xr-xl)||1,w=Math.abs(xr-xl),low=cr([[xl,f.y+.13],[xl+g*w*.05,f.y+.050],[xl+g*w*.24,f.y+.004],[xl+g*w*.62,f.y-.012],[xr,f.y+.028]],false,5),A=side(U(xl),[xl,f.y+.13],inn?.02:-.01),B=side(U(xr),[xr,f.y+.028],0);
  if(k<m-1){const h=F[k+1],xn=X(h.l),dy=f.y-h.y,T=cr([[xr,f.y+.028],[mix(xr,xn,.10),f.y-dy*.22],[mix(xr,xn,.62),mix(f.y,h.y+.13,.62)],[xn,h.y+.13]],false,5),P=[U(xr),[xr,f.y+.028],...T.slice(1),U(xn)];s.fill(P,s.st==='black'?'purple':fill);s.line(T,'line',.95,{edge:1});s.line(T.map(([x,v])=>[x,v+dbl]),'line',.68)}
  s.fill([...A,...low.slice(1),...rev(B)],fill);s.line(low,'line',1,{edge:1});s.line(low.slice(4).map(([x,v])=>[x,v+dbl]),'line',.70);s.line(A,'line',.95,{edge:1});s.line(B,'line',.92,{edge:1});
  if(w>.16)for(let i=0;i<lines-1;i++){const t=(i+.4+.4*r())/(lines-.6),x=mix(xl,xr,t);s.line(pull(U(x),[x,mix(top,f.y,mix(.45,.85,r()))],.012*(r()-.5)),i%2?'fine':'line',.8)}}
 return{q:F.map(f=>[X(f.r),f.y])}}
/* two corners of the cloak that show the reverse, purple bands on the black pots */
V.loose=end
const band=V.panel=(s,A,B)=>{if(s.st==='black')s.fill([...A,...rev(B)],'purple')}
const cloak=V.cloak={}
/* one shoulder and the breast free (or in a sleeve), the cloak from under that arm over the other shoulder. k.reach: the far hand: 0 under the cloth, 1 out of it with something, k.near: what the near arm does */
cloak.under=(s,k,r,b)=>{const q=stance(k,r,b),bl=.09*(k.build||0),dp=r()*r()*.55,eh=mix(4.62,5.08,r()),ex=mix(-.10,.08,r()),out=k.reach,kn=q.f?mix(.06,.20,r()):0,hx0=Math.min(-.66,q.x0-.12-.10*r()),hx1=Math.max(.92,q.x1+.30+.12*r())
 feet(s,k,q);b.under?.(q,hx0,hx1);b.behind?.()
 const back=cr([[-.82,5.14-dp*.5],[-.77,4.72],[-.80-bl*.5,4.30],[-.95-bl,3.86],[-.96-bl,3.45],[-.82-bl*.5,2.85],[-.68,2.30],[mix(-.74,hx0,.45),mix(2.30,q.hem+.10,.52)],[hx0,q.hem+.10]],false,5)
 const H=cr([[hx0,q.hem+.10],[mix(hx0,hx1,.28),q.hem-.03],[mix(hx0,hx1,.62),q.hem-.05],[hx1,q.hem+.06]],false,8),Z=under_(H,q,r)
 const chest=[[.215,6.29],[.33,6.10],[.39+bl*.3,5.80],[.45+bl*.5,5.50]],front=out?[...chest,[.60+bl,5.24],[.82,eh+.22],[1.10,eh+.24],[1.08,eh-.02],[.94+bl,eh-.24],[.86+bl,4.1],[.84+kn*.7,3.35],[.90+kn*1.5,2.62],[.84+kn*1.2,2.18],[mix(.80+kn,hx1,.40),mix(2.18,q.hem+.06,.52)],[hx1,q.hem+.06]]:[...chest,[.53+bl,eh+.44],[.70,eh+.32],[.88+ex*.8,eh+.17],[.965+ex*.8,eh-.02],[.955+ex*.7,eh-.17],[.90+ex*.5,eh-.32],[.89+bl,eh-.54],[.86+bl,3.92],[.85+kn*.7,3.35],[.90+kn*1.5,2.62],[.84+kn*1.2,2.18],[mix(.80+kn,hx1,.40),mix(2.18,q.hem+.06,.52)],[hx1,q.hem+.06]],F=cr(front,false,5)
 const U=cr([[-.82,5.14-dp*.5],[-.46+dp*.1,5.24-dp],[-.17+dp*.3,5.56-dp*.9],[-.01+dp*.25,5.88-dp*.5],[.10,6.24],[.215,6.29]],false,6)
 // the breast and the free shoulder
 b.breast(U,dp)
 const P=[...F,...rev(Z.edge),...rev(back),...U.slice(1,-1)];
 if(out)b.far([.60,4.84],[mix(1.42,1.62,r()),eh+mix(-.02,.42,r())])
 s.fill(P,'cloak');s.line(back,'line',1,{edge:1});s.line(F,'line',1,{edge:1});if(k.strewn)V.strewn(s,P,k.strewn,r,.40);
 // the border over the breast, rolled
 s.line(U.slice(0,-3),'line',1);const U2=U.map(([x,y],i)=>{const t=i/(U.length-1);return[x+.13*t,y-.13*(1-t*.5)]});if(r()<.75)s.line(U2.slice(0,-4),'line',.8);s.ops.push({t:'c',P:s.p(P)});band(s,U.slice(0,-3),U2.slice(0,-3));s.ops.push({t:'r',P:[]});s.line(U.slice(0,-3),'line',1)
 // bows from the shoulder round the waist to the back
 const nb=3+(r()*3|0),A=[[.17,6.12],[.30,5.86],[.42,5.52]],B=back.filter(p=>p[1]<5.0-dp*.5&&p[1]>3.55),SW=swags(s,A,B,nb,r,{k:1.35+.5*r()}),lowest=SW[SW.length-1]
 // strokes that fall to the hem: from the bow, from the shoulder, from the hidden elbow or the forearm
 const Q=Z.corners,G=[along(lowest,.62),along(lowest,.36),[.40,5.34],[.56+bl,5.08],[.78,eh+(out?.10:-.05)],[out?1.0:.93+ex*.7,eh-(out?.02:.20)]];if(s.st==='black'&&Q.length>3){const i=1+(r()*(Q.length-3)|0),a=along(G,i/(Q.length-1)),c=along(G,(i+1)/(Q.length-1));band(s,fall(a,Q[i],{drop:.3}),fall(c,Q[i+1],{drop:.3}))}
 const body=q.f?(x,y)=>.07*Math.exp(-(((y-2.6)/.8)**2)):null;const lx=q.x1-.16,smooth_=q.f?Q.filter(e=>e[0]<lx-.05||e[0]>hx1-.02||r()<.12):Q;falls(s,cr(G,false,4),smooth_.slice(0,-1),r,{body,on:P,part:.2,fine:s.st==='black'?0:.2,t1:q.f?.62:1});
 if(q.f)limb(s,[-.02,3.72],[b.cross?mix(-.02,lx,.5)+.10:.27+kn*.8,2.52],[lx,q.hem],F,r,.95,s.st==='black'?0:2);else s.line(cr([[-.30,3.35],[-.42,2.6],[-.40,1.95],[mix(-.45,q.x0,.5),1.35],[q.x0+.02,q.hem+.10]],false,5),r()<.5?'line':'fine',.9)
 if(!out){/* the hand under the cloth */for(const[y,l]of[[.20,.36],[.02,.26],[-.12,.20]])s.line(cr([[.86+ex-l,eh+y-.02],[.88+ex-l*.45,eh+y+.03],[.97+ex-(.1-y)*.12,eh+y-.07]],false,5),y>.1?'line':'fine',.85)}
 Z.draw(s);b.near(U)
 // the end over the forearm, or from the hidden hand
 if(out)end(s,[.62,eh+.14],[1.14,eh+.24],mix(2.2,3.1,r()),r,{n:3+(r()*2|0),out:.04+.10*r()});else if(r()<.55)end(s,[.72,eh-.18],[1.0+ex,eh-.12],q.hem-.10+r()*.5,r,{n:3+(r()*2|0),out:.24+.2*r(),lines:2})
 b.last?.()}
/* wrapped in it, hands and all */
cloak.both=(s,k,r,b)=>{const q=stance(k,r),bl=.09*(k.build||0),kind=r()*3|0/* 0 the far hand pushes the cloth forward, 1 the near one on the hip as well, 2 a hand comes out at the breast and holds the border */,eh=mix(4.55,5.15,r()),ex=mix(-.12,.08,r()),hip=kind===1,w=mix(-.05,.12,r()),hy=mix(4.45,4.8,r()),kn=q.f?mix(.04,.14,r()):0,hx0=Math.min(-.84,q.x0-.30-.2*r())-w,hx1=Math.max(.98,q.x1+.32+.12*r())
 feet(s,k,q);b.under?.(q,hx0,hx1)
 const back=cr([[-.22,6.36],[-.50,6.16],[-.80-w,5.88],[-1.00-w,5.55],...(hip?[[-1.22-w,5.05],[-1.42-w,hy+.10],[-1.36-w,hy-.22],[-1.16-w,hy-.75],[-1.10-w-bl,3.5]]:[[-1.08-w,5.10],[-1.10-w,4.55],[-1.16-w-bl,3.9],[-1.14-w-bl,3.4]]),[-.98-w,2.6],[mix(-.90-w,hx0,.5),1.7],[hx0,q.hem+.12]],false,5)
 const H=cr([[hx0,q.hem+.12],[mix(hx0,hx1,.25),q.hem-.02],[mix(hx0,hx1,.62),q.hem-.06],[hx1,q.hem+.03]],false,8),Z=under_(H,{...q,n:q.n+3,style:q.style||(r()<.7?3:0)},r)
 const grip=kind===2,F=cr([[.40,6.05],[.55,6.02],[.70,5.92],[.80+bl*.4,5.62],[.84+bl*.6,5.32],...(grip?[[.90+bl,5.0],[1.0+bl,4.7],[1.02+bl,4.3]]:[[.90+bl*.5,eh+.36],[1.04+ex,eh+.22],[1.20+ex,eh+.08],[1.27+ex,eh-.14],[1.25+ex*.8,eh-.6]]),[1.04+bl,3.5],[1.02+kn*1.5,2.62],[.94+kn*1.2,2.15],[mix(.90+kn,hx1,.45),1.5],[hx1,q.hem+.03]],false,5)
 // what the open cloak lets see of the breast
 b.throat()
 const roll=cr([[-.22,6.36],[-.13,6.12],[.05,5.93],[.24,5.86],[.40,5.92],[.47,6.03]],false,5),P=[...F,...rev(Z.edge),...rev(back),...roll.slice(1)];s.fill(P,'cloak');s.line(back,'line',1,{edge:1});s.line(F,'line',1,{edge:1})
 // the bows of the collar: each lies on the far shoulder
 {const nc=2+(r()*3|0),A=[[-.27,6.34],[-.62,6.06]],B=[[.62,5.97],[.82+bl*.4,5.45]];s.line(roll,'line',1);let last=roll;for(let i=0;i<nc;i++){const t=(i+.4+.4*r())/nc,a=along(A,t),e=along(B,t),dp=mix(.38,.62,t)+.08*r(),L=cr([a,[mix(a[0],e[0],.22),a[1]-dp*.62],[mix(a[0],e[0],.52),Math.min(a[1],e[1])-dp*.52+.10],[mix(a[0],e[0],.80),e[1]-.10],e],false,5);if(s.st==='black'&&i===1)band(s,last,L);s.line(L,i&&r()<.25?'fine':'line',.95);last=L}}
 const Q=Z.corners,n=Q.length,cut=Math.round(n*(hip?.55:.45))
 if(s.st==='black'){const a=[-.98-w,5.3],c=[.9+ex*.5,eh-.1];band(s,fall(a,Q[0],{drop:.2}),fall(add(a,.08,.05),Q[1],{drop:.2}));if(n>5)band(s,fall(c,Q[n-3],{drop:.4}),fall(add(c,.07,.03),Q[n-2],{drop:.4}))}
 const fine=s.st==='black'?0:.16
 // from the near shoulder (or the elbow on the hip) down to the left half of the hem, one or two across the body
 const hd=grip?[.52,5.32]:[.95+ex*.7,eh-.02];let low=null;if(!hip&&(grip||r()<.75)){/* the hand draws the cloth across the body: long bows from the back to it, the strokes hang from the lowest */const nb=2+(r()*2.6|0),y1=mix(3.7,4.3,r()),e=grip?[.33,5.20]:add(hd,-.10,-.02);for(let i=0;i<nb;i++){const t=(i+.25+.4*r())/nb,y=mix(5.1,y1,t),a=back.reduce((m,p)=>Math.abs(p[1]-y)<Math.abs(m[1]-y)?p:m),c=add(e,-.05*i,-.07*i),g=.24+.30*t+.08*r();low=cr([a,[mix(a[0],c[0],.30),mix(a[1],c[1],.18)-g],[mix(a[0],c[0],.66),mix(a[1],c[1],.55)-g*.92],[mix(a[0],c[0],.92),mix(a[1],c[1],.88)-g*.22],c],false,6);s.line(low,r()<fine?'fine':'line',.95)}}
 const g1=low?[along(low,.02),along(low,.18),along(low,.44)]:hip?[[-1.33-w,hy-.12],[-1.20-w,hy+.02],[-1.05-w,hy+.18]]:[[-1.03-w,5.22],[-.94-w,5.42],[-.80-w,5.56]],body=q.f?(x,y)=>.05*Math.exp(-(((y-2.6)/.8)**2)):null
 falls(s,g1,Q.slice(0,cut),r,{part:.22,on:P,fine,drop:.25,body})
 if(hip){/* the elbow pulls bows across the body */const A=[[.46,5.62],[.72,5.36],[.84,5.0]],n2=2+(r()*2|0);for(let i=0;i<n2;i++){const t=(i+.5)/n2,a=along(A,t),e=[-1.20-w+.1*i,hy+.16-.13*i];s.line(cr([a,[mix(a[0],e[0],.35),mix(a[1],e[1],.75)-.06],[mix(a[0],e[0],.72),e[1]-.08],e],false,6),'line',.92)}s.line(C([-1.30-w,hy+.14],[-1.20-w,hy+.02],[-1.22-w,hy-.10]),'line',.8)}
 if(grip){/* four fingers over the border */const y0=5.52+.1*r(),x0=.42;s.within({x:x0,y:y0,a:-.35},()=>{for(let i=3;i>=0;i--){const L=cr([[.02,-.05-i*.075],[-.15,-.035-i*.075],[-.19,-.07-i*.075],[-.14,-.105-i*.075],[.03,-.115-i*.075]],false,4);s.fill(L,skin(k));s.line(L,'line',.75,{keep:1})}s.line(C([.02,-.02],[.09,-.15],[.05,-.38]),'line',.9)});s.pale=false}
 // from the hand to the right half
 const g2=[add(hd,-.10,-.14),hd,add(hd,.10,-.10),[1.12+ex*.6,eh-.14]];const lx=q.x1-.16;falls(s,g2,q.f?Q.slice(cut,-1).filter(e=>e[0]<lx-.05||e[0]>hx1-.12||r()<.12):Q.slice(cut,-1),r,{part:.2,on:P,fine,drop:.5,body})
 if(!grip){s.line(C(add(hd,-.02,.22),add(hd,-.12,.05),add(hd,-.05,-.10)),'line',.85);if(!low)s.line(cr([add(hd,-.10,-.04),[mix(hd[0],-.2,.5),hd[1]-.42],[-.30,hd[1]-.62],[-.62,hd[1]-.55]],false,6),r()<.5?'fine':'line',.9)}
 if(q.f)limb(s,[.06,3.52],[.36+kn*.8,2.46],[lx,q.hem],F,r,.92,s.st==='black'?0:2)
 Z.draw(s);if(grip&&r()<.7)/* the free border falls from the hand, folded back on itself */end(s,[.33,5.21],[.66,5.27],mix(q.hem+.25,2.7,r()),r,{n:3+(r()*2|0),out:.14+.16*r(),lines:3});if(r()<.7&&!grip)end(s,[.88+ex*.6,eh-.16],[1.22+ex,eh-.05],q.hem-.12+r()*.7,r,{n:3+(r()*2|0),out:.18+.2*r(),lines:3});b.last?.()}
}
