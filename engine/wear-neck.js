/* Neckwear: neck_linen_band, neck_turned_collar, neck_falling_collar, neck_ruff, neck_clergy_tabs, neck_cloth, neck_tie,
   neck_shoulder_kerchief, neck_dress_stand, neck_sailor_collar.
   Measures come in cm for a grown head of 23 cm (as in vocabulary.json) and shrink with a child's head; inside, everything is dm.

   How it works. The neck is mapped once per sitter (neckOf): a vertical axis, an angle round it (0 the front, + to the sitter's left)
   and the seam where a collar is set on. Collars are drawn as patterns: a stand that follows the seam, and a fall that hangs from the
   fold line and comes to rest on whatever is worn below it (hang). Front edges, points and corners are lines in that pattern. */
{
const {clamp,mix,smooth,add,sub,mul,dot,cross,unit,len,lerp,curve,resample,grid}=SI
const TAU=Math.PI*2,CM=.1
const num=(v,d)=>v!==undefined&&v!==null&&v!==''&&Number.isFinite(+v)?+v:d
const wrap=a=>a-TAU*Math.round(a/TAU)

/* ------------------------------------------------------------------ the neck of this sitter */
// Where a collar is sewn on, on the standard head: x, y, z for the sitter's left half, front to back.
const SEAM=[[0,5.45,.89],[.24,5.49,.85],[.46,5.61,.70],[.58,5.79,.50],[.58,5.93,.24],[.48,6.02,0],[.26,6.06,-.18],[0,6.07,-.24]]
const NA=120
// Values round the neck, one per 3 degrees; read with tab(list, angle).
const tab=(T,a)=>{let q=a/TAU*NA;q-=Math.floor(q/NA)*NA;const i=Math.floor(q),f=q-i;return T[i%NA]*(1-f)+T[(i+1)%NA]*f}
const round=fn=>Array.from({length:NA},(_,i)=>fn(wrap(i/NA*TAU),i))
// A sewn line round the neck: even, and resting on the highest places of what is below it.
const evenly=(T,n,slip=.03)=>{const flat=soften(T,n),up=T.map((v,i)=>{let m=0;for(let d=-4;d<=4;d++){const j=(i+d+NA)%NA;m=Math.max(m,T[j]-flat[j]-slip)}return m}),lift=soften(up,14);return flat.map((v,i)=>v+lift[i])}
const soften=(T,n)=>{for(let t=0;t<n;t++)T=T.map((v,i)=>.5*v+.25*(T[(i+1)%NA]+T[(i+NA-1)%NA]));return T}
function neckOf(ctx){
 let N=ctx.neckRound;if(N)return N
 const f=ctx.fig,K=f.height/2.32,C=f.chest,fr=unit([C.front[0],0,C.front[2]]),ri=cross([0,1,0],fr)
 const pts=[];for(const[x,y,z]of SEAM)for(const s of x?[1,-1]:[1])pts.push(f.near([x*s,y,z]).at)
 const F=pts[0],B=pts[pts.length-1],mid=lerp(F,B,.5),side=(()=>{let lo=9,hi=-9;for(const p of pts){const v=dot(sub(p,mid),ri);lo=Math.min(lo,v);hi=Math.max(hi,v)}return(lo+hi)/2})()
 const c=add([mid[0],0,mid[2]],ri,side)
 const dir=a=>add(mul(fr,Math.cos(a)),ri,Math.sin(a)),at=(a,r,y)=>{const d=dir(a);return[c[0]+d[0]*r,y,c[2]+d[2]*r]}
 // The seam as a height for every angle.
 const S=pts.map(p=>{const v=sub(p,c);return[Math.atan2(dot(v,ri),dot(v,fr)),p[1]]}).sort((p,q)=>p[0]-q[0])
 const seam=soften(round(a=>{let i=0;while(i<S.length&&S[i][0]<a)i++;const p=S[(i+S.length-1)%S.length],q=S[i%S.length],p0=i===0?p[0]-TAU:p[0],q0=i===S.length?q[0]+TAU:q[0];return mix(p[1],q[1],clamp((a-p0)/((q0-p0)||1)))}),6)
 // How far the skin or the cloth is from the axis: the first way out, seen from inside.
 const wall=(a,y,solid=ctx.solid,from=.12)=>{const d=dir(a);let r=from,v=solid.at(c[0]+d[0]*r,y,c[2]+d[2]*r);if(v>0)return r;for(let i=0;i<90;i++){const step=clamp(-v*.8,.012,.12),w=solid.at(c[0]+d[0]*(r+step),y,c[2]+d[2]*(r+step));if(w>0)return r+step*(-v/(w-v));r+=step;v=w}return r}
 // Under the chin and the jaw a collar must stop: the highest free height at every angle.
 const jaw=soften(round(a=>{const s=tab(seam,a);let y=s+.10*K,r=wall(a,y,ctx.bare),low=r;for(let i=0;i<34;i++){const q=wall(a,y+.03*K,ctx.bare);if(q>r+.06*K||q>low+.16*K)break;y+=.03*K;r=q;low=Math.min(low,q)}return y}),2)
 N={ctx,K,c,fr,ri,dir,at,seam,wall,jaw,polar:p=>{const v=sub(p,c);return{a:Math.atan2(dot(v,ri),dot(v,fr)),r:Math.hypot(dot(v,ri),dot(v,fr)),y:p[1]}}}
 // Top of whatever stands round the neck by now (coat collars, bands): height above the seam at every angle.
 // A collar may stand clear of the skin, so it is looked for from the top down, at every distance.
 N.rimOf=()=>{if(N.rimC&&N.rimC.of===ctx.solid&&N.rimC.n===Object.keys(ctx.parts||{}).length)return N.rimC;const top=[],r=[];for(let i=0;i<NA;i++){const a=wrap(i/NA*TAU),y0=seam[i];let t=y0,rr=0;for(let h=1.05*K;h>0&&!rr;h-=.035*K){const y=y0+h;if(y>jaw[i]+.1*K)continue;const b=wall(a,y,ctx.bare);for(let q=.05;q<.36*K;q+=.03){const p=at(a,b+q,y);if(ctx.solid.at(p[0],p[1],p[2])<.012&&ctx.bare.at(p[0],p[1],p[2])>.035){t=y;rr=b+q}}}top.push(t);r.push(rr)}
  // single gaps and spikes go
  const med=T=>T.map((v,i)=>[T[(i+NA-2)%NA],T[(i+NA-1)%NA],v,T[(i+1)%NA],T[(i+2)%NA]].sort((p,q)=>p-q)[2]);return N.rimC={of:ctx.solid,n:Object.keys(ctx.parts||{}).length,top:med(top),r:med(r)}}
 N.worn=()=>N.rimOf().top.slice()
 ctx.neckRound=N;return N}

/* ------------------------------------------------------------------ making cloth of points */
// Rows of points -> a mesh that faces away from the body, with thickness. Gives [thick mesh, thin mesh for the solid].
function cloth(N,rows,mat,t=.02,{closed=false,flip=null,keep=false}={}){
 const m=grid(rows,{closed,mat});let s=flip;if(s===null){let v=0;const o=[N.c[0],tab(N.seam,0)-1.2*N.K,N.c[2]],p=m.p;for(let i=0;i<m.idx.length;i+=3){const[a,b,c]=[m.idx[i]*3,m.idx[i+1]*3,m.idx[i+2]*3],u=[p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],w=[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]];v+=dot(cross(u,w),[p[a]-o[0],p[a+1]-o[1],p[a+2]-o[2]])}s=v<0}
 if(s)turnOver(m);const thin={...m};if(keep||!t)return[m,thin];const n=SI.meshNormals(m),q=SI.thicken({...m,n},t);return[q,thin]}
const turnOver=m=>{for(let i=0;i<m.idx.length;i+=3){const q=m.idx[i+1];m.idx[i+1]=m.idx[i+2];m.idx[i+2]=q}return m}
// The cloth of a collar runs the same way from both front edges; the join lies at the nape.
function fromBothEnds(thick,R,C){const u=thick.uv,n=R*C;for(let r=0;r<R;r++){const end=u[(r*C+C-1)*2];for(let c=(C>>1)+1;c<C;c++)u[(r*C+c)*2]-=end}for(let i=0;i*2+n*2<u.length&&i<n;i++)u[(n+i)*2]=u[i*2];return thick}
// Move the points of a grid along its own normals: folds, gathers, stitching. fn(row, column) in dm.
function ripple(rows,fn,sign=1){const R=rows.length,C=rows[0].length;return rows.map((row,r)=>row.map((p,c)=>{const h=fn(r,c);if(!h)return p;const u=sub(rows[r][Math.min(C-1,c+1)],rows[r][Math.max(0,c-1)]),v=sub(rows[Math.min(R-1,r+1)][c],rows[Math.max(0,r-1)][c]),n=unit(cross(u,v));return add(p,n,h*sign)}))}
const flat=x=>x.flat(9).filter(Boolean)

/* hang: cloth that falls from a line round the neck. from(a) -> {r,y} is where it starts; it leaves with the slope `flare`
   (radians from straight down) and is turned outwards by whatever is in the way, but never upwards: cloth has weight.
   look: how far ahead it feels, that is, its stiffness in dm. Returns at(a, d, h): the point d along the cloth, h above it. */
const UPMOST=1.72
function hang(N,from,D,{solid=N.ctx.solid,flare=.2,look=.25,gap=.03,ds=.05,turn=3.2,soft=3,low=null}={}){
 const steps=Math.max(3,Math.ceil(D/ds)+1),R=[],Y=[];for(let k=0;k<=steps;k++){R.push(new Array(NA));Y.push(new Array(NA))}
 for(let i=0;i<NA;i++){const a=i/NA*TAU,d=N.dir(a),s=from(wrap(a));let r=s.r,y=s.y,phi=typeof flare==='function'?flare(wrap(a)):flare;const least=low??phi,S=(q,z)=>solid.at(N.c[0]+d[0]*q,z,N.c[2]+d[2]*q)
  // a start inside the cloth below would turn the whole piece upwards: step out of it first
  for(let q=0;q<12&&S(r,y)<gap*.5;q++)r+=.015;R[0][i]=r;Y[0][i]=y
  for(let k=1;k<=steps;k++){phi=Math.max(least,phi-turn*ds);const clear=p=>{const sr=Math.sin(p),cy=Math.cos(p);for(const t of[ds,look*.5,look])if(S(r+sr*t,y-cy*t)<gap*Math.min(1,.5+t*4))return false;return true};while(phi<UPMOST&&!clear(phi))phi+=.06;r+=Math.sin(phi)*ds;y-=Math.cos(phi)*ds;R[k][i]=r;Y[k][i]=y}}
 for(let k=0;k<=steps;k++){R[k]=soften(R[k],soft);Y[k]=soften(Y[k],soft)}
 const read=(T,a,d)=>{const q=clamp(d/ds,0,steps-1e-4),k=Math.floor(q),f=q-k;return tab(T[k],a)*(1-f)+tab(T[k+1],a)*f}
 const at=(a,d,h=0)=>{let r=read(R,a,d),y=read(Y,a,d);const e=ds*.6,tr=read(R,a,d+e)-read(R,a,d-e),ty=read(Y,a,d+e)-read(Y,a,d-e),l=Math.hypot(tr,ty)||1;r+=-ty/l*h;y+=tr/l*h;return N.at(a,r,y)}
 return{at,r:(a,d)=>read(R,a,d),y:(a,d)=>read(Y,a,d)}}
// Nothing may sink into what is under it.
const clearOf=(N,p,gap)=>{const s=N.ctx.solid,d=s.at(p[0],p[1],p[2]);if(d>=gap)return p;return add(p,s.out(p[0],p[1],p[2]),gap-d)}

/* ------------------------------------------------------------------ the usual cloth of the time */
const linenOf=(ctx,o,{starch=.2,id=22,key='cloth'}={})=>{const c=o[key]||(key!=='cloth'?null:o.linen)||{},y=ctx.year,name=c.name||(starch>.6?'starched':y>=1840?'shirting':'linen'),q={...(name==='linen'?{col:ctx.spec.shift||'#e4ddcc'}:{}),...c};delete q.name;if(name==='linen'&&starch>.5)q.starched??=1;return ctx.fabric(name,{...q,id})}
const clothOf=(ctx,o,name,opt,id=23)=>{const c={...opt,...(o.cloth||{})},n=c.name||name;delete c.name;return ctx.fabric(n,{year:ctx.year,...c,id})}

/* ------------------------------------------------------------------ turned collars
   Columns run from the sitter's left front edge round the back to the right front edge. */
// Distances from the front edge (dm) where the columns lie: dense at the edge, for stitching and corners.
const INSET=[0,.006,.02,.034,.045,.056,.075,.105,.145,.20,.27,.36,.47,.60,.75,.92,1.12]
function columns(half,step=.16){const l=[];for(const x of INSET)if(x<half-.08&&(!l.length||x-l[l.length-1]<=step+1e-9))l.push(x);const last=l[l.length-1],n=Math.max(2,Math.round((half-last)/step));for(let i=1;i<=n;i++)l.push(last+(half-last)*i/n);return l}

/* Stand: rows from the seam to the top. a0 half the opening at the seam, a1 at the top (radians; below 0 the ends lap over). */
function stand(N,{H,a0=0,a1=a0,ease=.05,top=.05,stiff=1,crush=0,rows=8,mat,t=.02,solid=N.ctx.solid,corner=0,dip=0,rise=0,open=0,tops=null,spin=0,wing=null,foot=0,down=null/* how much lower than the seam it reaches, by angle */,name='stand'}){
 const{ctx,K}=N,rnd=ctx.noise,seed=ctx.rnd(name)()*50,near=a=>Math.exp(-((Math.max(0,Math.abs(wrap(a))-a0)/.55)**2)),want=a=>H*(1+rise*Math.cos(a))*(1-.45*open*near(a))-dip*Math.exp(-((a/.6)**2))
 const Hs=tops?soften(round(tops),3):soften(round(a=>Math.min(want(a),Math.max(tab(N.jaw,a)-.04*K-tab(N.seam,a),H*.5))),4)
 // The ring at the seam is taken a little above it, where the neck has left the slope of the shoulder.
 let lowR=soften(round(a=>Math.min(N.wall(a,tab(N.seam,a),solid),N.wall(a,tab(N.seam,a)+.18*K,solid)+.05*K)+ease+.10*open*near(a)),4);const r1=soften(round((a,i)=>N.wall(a,tab(N.seam,a)+Hs[i],solid)),stiff>.5?8:4)
 // A sewn ring does not follow every rise and hollow of the neckline below it: it runs evenly, and lies on the highest places.
 if(foot)lowR=evenly(lowR,foot)
 // Starch keeps the ring nearly round, and wide enough for a finger.
 const hr=soften(round((a,i)=>Math.max(r1[i]+top,stiff>.5?lowR[i]-(.05+.05*Math.cos(a))*K*Hs[i]/.45:0)+.16*open*near(a)),stiff>.5?6:2)
 // One smooth surface, creases included: angle, share of the height, distance off it -> radius and height.
 const face=(a,v)=>{const h=tab(Hs,a);let y=tab(N.seam,a)+h*v,r=mix(tab(lowR,a),tab(hr,a),v);if(crush){const n=(rnd(a*3.1+seed,v*3.5+seed)-.5)+.6*(rnd(a*7+seed,v*6.1)-.5);r+=crush*n*.09;y+=crush*(rnd(a*2.3,seed)-.5)*.07*v}if(down){const d=down(a)*(1-v);if(d>.001){y-=d;r=Math.max(r,N.wall(a,y,solid)+ease*.5)}}if(stiff<.5)r=Math.max(r,N.wall(a,y,solid)+ease*.6)
  // The cut edge of a wing may reach the slope of the shoulder.
  if(wing)r=Math.max(r,N.wall(a,y,ctx.bare)+.06*K)
  return[r,y]}
 const cols=columns(1.9*K,wing?.052*K:.16),half=cols[cols.length-1],A=(c,v,side)=>{const e=mix(a0,a1,v),q=e+cols[c]/half*(Math.PI-e);return spin+(side>0?q:TAU-q)}
 const list=[...cols.keys()].map(c=>[c,1]).concat([...cols.keys()].reverse().slice(1).map(c=>[c,-1]))
 const V=Array.from({length:rows},(_,i)=>i/(rows-1)),out=V.map(v=>list.map(([c,side])=>{const a=A(c,v,side),h=tab(Hs,a),cutAt=wing&&cols[c]<wing[0]?wing[1]*(1-cols[c]/wing[0]):0;let[r,y]=face(a,v*(1-cutAt/h))
   // round off the upper front corners of a plain stand
   if(corner){const x=cols[c],z=(1-v)*h;if(x<corner&&z<corner){const k=corner-Math.sqrt(Math.max(0,corner**2-(corner-x)**2));y-=Math.max(0,k-z)}}
   // one end laps over the other
   const lap=clamp((.35-Math.abs(wrap(a-spin)))/.35);r+=side*lap*(a0<0?.012:0)
   return N.at(a,r,y)})),extra=[]
 // Wings: the corners turned down, a triangle folded over the line from the top edge to the front edge.
 if(wing)for(const side of[1,-1]){const[px,qz,lift]=wing,D2=px*px+qz*qz,C=[2*px*qz*qz/D2,2*px*px*qz/D2],R=[];for(let i=0;i<=9;i++){const u=i/9;R.push(Array.from({length:13},(_,j)=>{const s=j/12,x=mix(px*(1-s),C[0],u),z=mix(qz*s,C[1],u),a=a1+x/half*(Math.PI-a1),b=side>0?a:TAU-a,[r,y]=face(b,1-z/tab(Hs,a));return N.at(b,r+.004+lift*Math.sin(Math.min(1,u*1.2)*1.5708)*(1-.25*u),y+.010*Math.sin(Math.min(1,u*4)*Math.PI))}))}const[k,q]=cloth(N,R,mat,t*.9);extra.push({thick:k,thin:q})}
 const[thick,thin]=cloth(N,out,mat,t);return{thick,thin,extra,face,H:a=>tab(Hs,a),r:a=>tab(hr,a),rlow:a=>tab(lowR,a),y:a=>tab(N.seam,a)+tab(Hs,a),at:(a,v,h=0)=>{const[r,y]=face(a,v);return N.at(a,r+h,y)},rows:out}}

/* The fall of a collar.
   phi: how far the front edge leans away from the centre (radians); front: its length; back: depth behind; blend: dm over which one becomes the other;
   rounding: radius of the corner; outline(a) -> depth, for big collars; wave: softness; inset: where the stitching runs */
function fallOf(N,st,{phi=.3,front,back,blend=.9,rounding=0,outline=null,a0=0,flare=.16,roll=.03,look=.22,wave=0,inset=.05,mat,t=.02,solid,gap=.03,bow=0,edge=null,D=null,name='fall',curl=0,clear=0,low=null,exact=0,turn=3.2}){
 const{ctx,K}=N,Dmax=D||Math.max(front,back)*1.05+.05,start=a=>({r:st.r(a)+roll*2,y:st.y(a)}),hg=hang(N,start,Dmax,{flare,look,gap,solid,low,turn})
 // the further a collar reaches, the closer its columns stand at the neck, so that no welt or button comes up between them
 const cols=columns(1.9*K,exact?clamp(.075*.5/(.5+Dmax*.75)*2,.035,.10):.16),nz=ctx.noise,seed=ctx.rnd(name)()*60,list=[...cols.keys()].map(c=>[c,1]).concat([...cols.keys()].reverse().slice(1).map(c=>[c,-1])),half=cols[cols.length-1]
 const rf=st.r(0)+roll,edgeA=d=>a0+Math.atan2(d*Math.tan(phi)+bow*Math.sin(clamp(d/front)*Math.PI),Math.max(rf,hg.r(.3,d)*.96))
 const depth=x=>{let q;if(outline)q=outline(x,hg,d=>{const e=edgeA(d);return e+(x/half)*(Math.PI-e)});else q=mix(back,front,Math.pow(1-clamp(x/blend),1.5));if(rounding&&x<rounding)q-=rounding-Math.sqrt(Math.max(0,rounding**2-(rounding-x)**2));return q}
 let depths=cols.map(depth);if(outline)for(let t=0;t<2;t++)depths=depths.map((v,i)=>i<2||i>depths.length-3?v:mix(v,(depths[i-1]+depths[i+1])/2,.4));const nF=Math.max(9,Math.ceil(Dmax/.075)),F=exact?Array.from({length:nF+1},(_,i)=>Math.pow(i/nF,1.15)*.93):[0,.05,.12,.22,.34,.47,.60,.72,.82,.90],R=[];
 const place=(c,side,d,x)=>{const e=edgeA(d),q=e+(x/half)*(Math.PI-e);return side>0?q:TAU-q}
 // over the fold, a small half round
 for(let i=0;i<4;i++){const g=Math.PI*(1-i/4);R.push(list.map(([c,side])=>{const a=place(c,side,0,cols[c]);return N.at(a,st.r(a)+roll+Math.cos(g)*roll,st.y(a)+Math.sin(g)*roll*1.15)}))}
 const rowsD=dd=>[...F.map(f=>f*(dd-.075)),dd-.066,dd-.056,dd-.047,dd-.036,dd-.018,dd-.005,dd];const nr=F.length+7
 for(let k=0;k<nr;k++)R.push(list.map(([c,side])=>{const x=cols[c],dd=depths[c],d=Math.max(0,rowsD(dd)[k]),a=place(c,side,d,x);let h=0
   const e=Math.min(dd-d,x<.5?x*1.0:9);if(inset)h-=.005*Math.exp(-(((e-inset)/.011)**2))
   h-=.006*smooth(.016,0,e)
   if(wave){const u=clamp(d/dd);h+=wave*((nz(side*x*2.6+seed,d*2.2+seed)-.45)*.11*u+(nz(side*x*6+seed*2,d*4)-.5)*.03*u);h+=wave*curl*.10*u*u*Math.exp(-((x/.35)**2))}
   const p=hg.at(a,d,h);return(wave||clear)&&!exact?clearOf(N,p,Math.max(.018,clear)):p}))
 if(exact){const q=clearRows(N,R.slice(3),exact,{reach:Dmax>.9?6:3});for(let i=0;i<q.length;i++)R[3+i]=q[i]}
 const[thick,thin]=cloth(N,R,mat,t);fromBothEnds(thick,R.length,list.length);return{thick,thin,rows:R,hang:hg,edgeA,cols,list,depth,depths}}

// The shirt itself just below the seam, so that no skin shows between the collar and the shirt. Its outer edge dives under what is worn.
// close: over this depth the two sides run together in a V.
function yoke(N,st,{a0=0,D=.42,front,mat,gather=0,solid=N.ctx.bare,close=0,tuck=null}){
 const{ctx,K}=N;D*=K;if(tuck)solid=tuck.solid;const line=round(a=>{const y=tab(N.seam,a);for(let v=0;v<.9;v+=.08){const r=st.r?mix(st.rlow(a),st.r(a),v):0,h=y+st.H(a)*v;if(N.wall(a,h,solid)<r-.012)return[r-.006,h+.02*K]}return[st.rlow(a),y+.05*K]}),R=soften(line.map(q=>q[0]),2),Y=soften(line.map(q=>q[1]),2)
 const hg=hang(N,a=>({r:tab(R,a),y:tab(Y,a)}),D+.1,{flare:.12,look:.1,gap:.014,solid,soft:2}),n=gather?240:96,nz=ctx.noise,rows=[];for(let i=0;i<=8;i++){const v=i/8;rows.push(Array.from({length:n+1},(_,j)=>{const f0=close?a0*(1-smooth(0,1,v*D*(front??.30)/close)):a0,a=f0+(TAU-2*f0)*j/n,Da=D*(front??mix(.30,1,smooth(.2,1.3,Math.abs(wrap(a)))));let h=mix(.008,.016,smooth(0,.3,v))-.05*smooth(.72,1,v);if(gather)h+=gather*(nz(a*17,v*1.3)-.4)*.05*smooth(0,.12,v)*(1-.6*v);return hg.at(a,v*Da,h)}))}
 if(tuck&&!tuck.none){const q=tuck.slip(rows),[m]=cloth(N,q.rows,mat,0),t=trimTo(m,q.deep,.16*K);return{thick:t,thin:t}}
 const[m,thin]=cloth(N,rows,mat,0);return{thick:m,thin}}
// A plain linen front from the band down into the clothes, all round, with soft gathers under the band. E: the edge of the clothes.
function fillIn(N,st,{mat,a0=0,E,plain=false}){
 const{ctx,K}=N,tk=tuckedIn(N),nz=ctx.noise,seed=ctx.rnd('fill')()*40;E??=edgeOf(N,garments(ctx,/^neck_/,{shift:false}));const deepest=E?Math.max(...E.y.map((v,i)=>st.y(i/NA*TAU)-v)):.6*K,D=clamp(deepest*1.25+.35*K,.5*K,1.9*K),hg=hang(N,a=>({r:st.r(a)-.004,y:st.y(a)-.03*K}),D,{flare:.25,low:.05,look:.12,gap:.018,solid:tk.solid,soft:3}),n=200,rows=[]
 for(let i=0;i<=22;i++){const v=i/22;rows.push(Array.from({length:n+1},(_,j)=>{const a=TAU*j/n,d=v*D,g=(plain?.35:1)*smooth(0,.06,v)*Math.pow(1-v*.8,1.3)*smooth(2.4,1.2,Math.abs(wrap(a)));return hg.at(a,d,.008+g*K*(.030*(.5+.5*Math.sin(wrap(a)*46+7*nz(wrap(a)*4+seed,v*1.1)))*(.4+nz(wrap(a)*11+seed,1.5))+.02*(nz(wrap(a)*5+seed,v*3)-.4)-.012*Math.exp(-((wrap(a)/.02)**2))))}))}
 const q=tk.slip(rows),[m]=cloth(N,q.rows,mat,0),t=trimTo(m,q.deep,.20*K);return[{thick:t,thin:t}]}
/* The upper edge of the clothes round the neck, read from the garments themselves: for every angle the innermost, highest cloth.
   Standing collars give their top, low necklines the line where the cloth begins. Nothing at the height of the ears counts.
   Returns {y, r, has}: height, distance from the axis, and whether there was cloth at all. */
const garments=(ctx,skip=null,{shift=true}={})=>Object.entries(ctx.parts||{}).filter(([k])=>/^(chest|outer|neck)_/.test(k)&&!skip?.test(k)).flatMap(([,o])=>{const l=(Array.isArray(o)?o:o.meshes||[]).flat().filter(m=>m?.idx);
 // material 21 is the shift that a bodice brings along (a shirt or a blouse consists of nothing else)
 return shift||!l.some(m=>m.mat?.id!==21&&m.p.length>6000)?l:l.filter(m=>m.mat?.id!==21)})
// All of them as one net: a loop (sewing.js) is asked once and not for every button.
const joined=ms=>{if(ms.length===1)return ms[0];let n=0,t=0;for(const m of ms){n+=m.p.length;t+=m.idx.length}const p=new Float32Array(n),idx=new Uint32Array(t);n=t=0;for(const m of ms){p.set(m.p,n);const x=m.idx,k=n/3;for(let i=0;i<x.length;i++)idx[t+i]=x[i]+k;n+=m.p.length;t+=x.length}return{p,idx}}
function edgeOf(N,ms){
 const{K,c,ri,fr}=N,best=new Float32Array(NA).fill(-1e9),y=new Array(NA).fill(0),r=new Array(NA).fill(0),roof=(()=>{const e=Math.min(...[1,-1].map(s=>N.ctx.fig.near([.80*s,6.84,.5]).at[1]));return round((a,i)=>Math.min(N.seam[i]+.84*K,e-.06*K))})(),floor=tab(N.seam,0)-1.7*K
 {const axes=Float64Array.of(c[0],c[2],ri[0],ri[2],fr[0],fr[2]),H=Float64Array.from(roof),Y=new Float64Array(NA),Q=new Float64Array(NA);const{p,idx}=joined(ms),n=p.length/3;SI.sew.neckline(p,idx,axes,1.6*K,floor,H,TAU,NA,n,best,Y,Q,n,n);for(let i=0;i<NA;i++){y[i]=Y[i];r[i]=Q[i]}}
 const has=[...best].map(v=>v>-1e8),any=has.filter(Boolean).length;if(any<NA*.5)return null
 for(let t=0;t<NA;t++)for(let i=0;i<NA;i++)if(best[i]<-1e8){const j=(i+NA-1)%NA;if(best[j]>-1e8){best[i]=best[j];y[i]=y[j];r[i]=r[j]}}
 const med=T=>T.map((v,i)=>[-2,-1,0,1,2].map(q=>T[(i+NA+q)%NA]).sort((p,q)=>p-q)[2]);return{y:soften(med(y),2),r:soften(med(r),2),has}}
/* The exact outside of what is worn, buttons, welts and plackets too: the solid is too coarse for those. Two maps with 2 to 3 mm to a cell:
   the depth of the chest seen from the front, and the height of the shoulders seen from above. */
function depthMap(N,ms,{s=.022,x0=-1.7,W=156,y0=tab(N.seam,0)-4.6,Hh=Math.ceil(5.9/.022),above=false}={}){
 const f=new Float32Array(W*Hh).fill(-9),{c,ri,fr}=N,roof=above?tab(N.seam,Math.PI*.55)+.62*N.K:1e9
 const axes=Float64Array.of(c[0],c[2],ri[0],ri[2],fr[0],fr[2]),least=above?tab(N.seam,0)-1.6*N.K:0;{const{p,idx}=joined(ms.filter(m=>m?.idx)),n=p.length/3;SI.sew.raster(p,idx,axes,x0,y0,s,least,roof,above?1:0,W,Hh,n,f,n*3)}
 const grow=(g,n)=>{const h=new Float32Array(g.length);SI.sew.swell(g,W,Hh,n,h,g.length);return h}
 return{f,s,x0,y0,W,Hh,grow}}
// Cloth bridges what it lies on: the highest point near by, then smoothed. Returns a reader at(x, y); on: the map it reads.
function bridged({f,s,x0,y0,W,Hh},wide=2){const g=new Float32Array(f.length);SI.sew.bridge(f,W,Hh,wide,g,f.length)
 const at=(x,y)=>{const i=clamp((x-x0)/s,0,W-1.01),j=clamp((y-y0)/s,0,Hh-1.01),I=i|0,J=j|0,k=J*W+I;return mix(mix(g[k],g[k+1],i-I),mix(g[k+W],g[k+W+1],i-I),j-J)};at.on={g,s,x0,y0,W,Hh};return at}
const wornCount=ctx=>Object.keys(ctx.parts||{}).length
// Collars are left out, because a tie passes between their points. The map is made anew when something more has been put on.
function relief(N,skip=/^neck_turned|^neck_dress_stand/){
 const key=wornCount(N.ctx)+String(skip);if(N.map?.key===key)return N.map;const{c,ri,fr,ctx}=N,at=bridged(depthMap(N,[ctx.shift,...garments(ctx,skip)]))
 return N.map={key,at,over:(p,gap)=>{const q=sub(p,c),x=dot(q,ri),z=dot(q,fr),r=at(x,p[1])+gap;return r>z&&r<z+.5?add(p,fr,r-z):p}}}
const NOSKIP=/^$/
/* Lift a grid of points clear of seams, welts and buttons. What one point needs its neighbours follow, so that no dent or tear shows where. */
function clearRows(N,rows,gap=.03,{reach=3}={}){
 const{ctx,c,ri,fr,K}=N,key=wornCount(ctx),front=(N.frontMap?.key===key?N.frontMap:N.frontMap={key,at:bridged(depthMap(N,[ctx.shift,...garments(ctx)]),1)}).at,top=(N.topMap?.key===key?N.topMap:N.topMap={key,at:bridged(depthMap(N,[ctx.shift,...garments(ctx)],{s:.03,x0:-2.4,W:160,y0:-1.7,Hh:116,above:true}),1)}).at,S=ctx.solid,R=rows.length,C=rows[0].length
 // Which way is out: the sheet's own direction, calmer than that of the solid where a seam or a welt stands up. A map says nothing beside a wall (a standing collar, the side of an arm). One point alone that asks for much more than all its neighbours stands in a crack of the map: it goes with them. All of it: lift in sewing.js.
 const mid=add(c,[0,tab(N.seam,0)-1.4*K,0]),n=R*C,P=new Float64Array(n*3),Q=new Float64Array(n*3),L=new Float32Array(n),f=front.on,t=top.on;for(let i=0,o=0;i<R;i++)for(let j=0;j<C;j++,o+=3){const p=rows[i][j];P[o]=p[0];P[o+1]=p[1];P[o+2]=p[2]}
 SI.sew.lift(S,P,f.g,t.g,Float64Array.of(f.x0,f.y0,f.s,t.x0,t.y0,t.s),Int32Array.of(f.W,f.Hh,t.W,t.Hh),Float64Array.of(...c,...ri,...fr,...mid),gap,reach,R,C,L,Q,n*3,n,n);return rows.map((row,i)=>row.map((p,j)=>{const k=i*C+j;return L[k]<1e-4?p:[Q[k*3],Q[k*3+1],Q[k*3+2]]}))}
/* What is tucked in lies on the linen alone (the shift, a shirt, a band; material 21 is the shift that a bodice brings along) and goes in under the
   edge of everything else. solid: what it rests on. in(rows): the same points, slipped between the linen and the garment wherever a garment covers them,
   with, for every point, how deep it is inside. What is deeper inside than the margin is cut away, so nothing can come out anywhere else. */
// Only the part of a garment near the neck, to keep the reckoning short.
function nearNeck(N,m,down){const y0=tab(N.seam,0)-down*N.K,R2=(2.0*N.K)**2,p=m.p,map=new Int32Array(p.length/3).fill(-1),P=[],idx=[];let n=0;for(let i=0;i<m.idx.length;i+=3){let ok=false;for(let k=0;k<3;k++){const j=m.idx[i+k]*3;if(p[j+1]>y0&&(p[j]-N.c[0])**2+(p[j+2]-N.c[2])**2<R2)ok=true}if(!ok)continue;for(let k=0;k<3;k++){const j=m.idx[i+k];if(map[j]<0){map[j]=n++;P.push(p[j*3],p[j*3+1],p[j*3+2])}idx.push(map[j])}}return n?{p:new Float32Array(P),idx:new Uint32Array(idx),mat:m.mat}:null}
// Distance (in cells) from the open part of a map to its covered part: how far inside the garment a point is.
const inside=({f,W,Hh})=>{const d=new Float32Array(W*Hh);SI.sew.sunk(f,W,Hh,d);return d}
// Lace and frills sewn along a neckline (material 22) are neither linen below nor garment above.
const trimming=m=>m.mat?.id===22
// The slit where a bodice is laced or hooked together counts as closed: a gap up to n cells wide with cloth on both sides is filled.
function closeGaps(A,n){const{f,W,Hh}=A;for(let j=0;j<Hh;j++)for(let i=1,last=-1;i<W;i++){const k=j*W+i;if(f[k]>-5){if(last>0&&i-last>1&&i-last<=n+1){const a=f[j*W+last],b=f[k];for(let q=last+1;q<i;q++)f[j*W+q]=a+(b-a)*(q-last)/(i-last)}last=i}}return A}
function tuckedIn(N){const key=wornCount(N.ctx);if(N.tk?.key===key)return N.tk;const{ctx,c,ri,fr,K}=N,parts=Object.entries(ctx.parts||{}).map(([k,o])=>[k,(Array.isArray(o)?o:o.meshes||[]).flat().filter(m=>m?.idx&&m.loose!==true)]),outside=new Set(garments(ctx,/^neck_|^chest_shirt/,{shift:false})),isLinen=(k,m)=>!outside.has(m),all=parts.filter(([k])=>/^(chest|outer|neck)_/.test(k)).flatMap(([k,ms])=>ms.map(m=>[k,m])),linen=[ctx.shift,...all.filter(q=>isLinen(...q)).map(q=>q[1])],over=all.filter(q=>!isLinen(...q)&&/^chest_|^outer_/.test(q[0])&&!trimming(q[1])).map(q=>q[1]),keep=ctx.solid,solid=ctx.bare.clone()
 ctx.solid=solid;// narrow bindings have no clear inside and outside; the maps know them well enough
 SI.wearOn(ctx,...linen.filter(m=>m.p.length>6000).map(m=>nearNeck(N,m,2.4)));ctx.solid=keep
 if(!over.length)return N.tk={key,solid,none:true,slip:rows=>({rows,deep:rows.map(r=>r.map(()=>0))})}
 const up={s:.03,x0:-2.4,W:160,y0:-1.7,Hh:116,above:true},A=depthMap(N,over),B=depthMap(N,over,up),At=bridged(depthMap(N,linen),1),shut=closeGaps(A,7),Bt=bridged(depthMap(N,linen,up),1),dA=inside(A),dB=inside(B),read=(m,T,x,y)=>{const i=clamp((x-m.x0)/m.s,0,m.W-1.01),j=clamp((y-m.y0)/m.s,0,m.Hh-1.01),I=i|0,J=j|0,k=J*m.W+I;return mix(mix(T[k],T[k+1],i-I),mix(T[k+m.W],T[k+m.W+1],i-I),j-J)},wA=A.grow(A.f,2),wB=B.grow(B.f,2),E=edgeOf(N,over),
  // where seen from the front a cell holds cloth, its value; beside the edge the nearest cloth
  fA=A.f.map((v,k)=>v>-5?v:wA[k]),fB=B.f.map((v,k)=>v>-5?v:wB[k])
 /* Last touch for finished folds. However high they puff out, they come down to the edge they are tucked under, at a slope, and stay below it: within reach of the edge
    no thread may lie higher than the slope allows. Seen from the front (A) and, on the shoulders, from above (B).
    under(i,j): how much lower still a point stays, so that the layers of a fold keep their order. */
 let slope=null;const press=(rows,under=()=>0)=>{slope??=[A,B].map(m=>({g:m.grow(m.f,3),out:inside({f:m.f.map(v=>v>-5?-9:0),W:m.W,Hh:m.Hh})}));const lim=(m,q,d,lin,x,y,w)=>{const g=read(m,q.g,x,y);if(g<-3)return 9;const o=read(m,q.out,x,y)*m.s,l=g-.013+4*o-w;return o>.035?9:o>.012&&lin>-5?Math.max(l,lin+.006):l}
  // Neighbours go down together: a thread pressed alone would tear the cloth into teeth.
  const R=rows.length,C=rows[0].length,go=(o,d,a,b)=>o>0?o*smooth(.32,.18,o)*smooth(a,b,d):0;let L=rows.map((r,i)=>r.map((p,j)=>{const q=sub(p,c),x=dot(q,ri),z=dot(q,fr),n=solid.out(p[0],p[1],p[2]),w=under(i,j),f=dot(n,fr);return[f>.3?go(z-lim(A,slope[0],dA,At(x,p[1]),x,p[1],w),f,.30,.45):0,n[1]>.45?go(p[1]-lim(B,slope[1],dB,Bt(x,z),x,z,w),n[1],.45,.6):0]}))
  for(let t=0;t<4;t++)L=L.map((r,i)=>r.map((v,j)=>[0,1].map(k=>(2*v[k]+L[Math.max(0,i-1)][j][k]+L[Math.min(R-1,i+1)][j][k]+r[Math.max(0,j-2)][k]+r[Math.min(C-1,j+2)][k]+r[Math.max(0,j-1)][k]+r[Math.min(C-1,j+1)][k])/8)))
  return rows.map((r,i)=>r.map((p,j)=>{const[a,b]=L[i][j];return a+b>1e-4?sub(p,add(mul(fr,a),[0,b,0])):p}))}
 return N.tk={key,solid,E,press,slip:(rows,{gap=.014,along='rows',rise=9}={})=>{const R=rows.length,C=rows[0].length,L=new Float32Array(R*C),deep=rows.map(r=>r.map(()=>0)),dirs=[];
  rows.forEach((row,i)=>{dirs.push([]);row.forEach((p,j)=>{const n=solid.out(p[0],p[1],p[2]),f=dot(n,fr),u=n[1],q=sub(p,c),x=dot(q,ri),z=dot(q,fr);dirs[i].push([f,u,n]);let l=0,w=0,in_=0
    // from the front: z runs out of the chest
    if(f>.3){const k=smooth(.3,.6,f),d=read(A,dA,x,p[1])*A.s,lin=At(x,p[1]),low=lin+gap;let t=z;if(d>0){const g=read(A,fA,x,p[1]);if(g>-5)t=Math.min(Math.max(lin+.008,Math.min(t,g-.055)),g-.026-.007*smooth(.03,.09,d))}else t=Math.max(t,low);l+=(t-z)*f*k;w+=k;in_=Math.max(in_,d*k)}
    // from above: the shoulders
    if(u>.3){const k=smooth(.3,.6,u),d=read(B,dB,x,z)*B.s,lin=Bt(x,z),low=lin+gap;let t=p[1];if(d>0){const g=read(B,fB,x,z);if(g>-5)t=Math.min(Math.max(lin>-5?lin+.008:-9,Math.min(t,g-.055)),g-.026-.007*smooth(.03,.09,d))}else if(lin>-5)t=Math.max(t,low);if(Math.abs(t-p[1])<.5){l+=(t-p[1])*u*k;w+=k}in_=Math.max(in_,d*k)}
    // behind there is no map: there the depth is reckoned from the edge of the garment itself
    if(f<-.05&&u<.6){const a=Math.atan2(x,z);in_=Math.max(in_,E?smooth(-.05,-.35,f)*Math.max(0,tab(E.y,a)-p[1]):smooth(-.2,-.5,f)*2*K)}
    // at the side of the arm neither map says anything
    if(E&&w<1){const a=Math.atan2(x,z),dy=tab(E.y,a)-p[1],dr=Math.hypot(x,z)-tab(E.r,a);if(dy>0&&dr>0)in_=Math.max(in_,(1-w)*Math.hypot(dy,dr))}
    L[i*C+j]=w?Math.min(rise,l/w):0;deep[i][j]=in_})})
  // once well inside, it never comes out again further along (through an armhole, say)
  const by=along==='rows';for(let a=0;a<(by?C:R);a++){let gone=0;for(let b=0;b<(by?R:C);b++){const i=by?b:a,j=by?a:b;if(gone)deep[i][j]=Math.max(deep[i][j],gone);if(deep[i][j]>.13*K)gone=Math.max(gone,deep[i][j])+.05*K}}
  // the neighbours follow, so that the cloth dips under the edge and does not break there
  let M=L.slice();if(rise<1)for(let i=0;i<R;i++)for(let j=0;j<C;j++){const v=L[i*C+j]*.85;if(v>.002)for(const k of[i?i*C-C+j:-1,i<R-1?i*C+C+j:-1,j?i*C+j-1:-1,j<C-1?i*C+j+1:-1])if(k>=0&&L[k]>-.002&&M[k]<v)M[k]=v}
  for(let t=0;t<3;t++){const Q=M.slice();for(let i=0;i<R;i++)for(let j=0;j<C;j++){const v=(M[Math.max(0,i-1)*C+j]+M[Math.min(R-1,i+1)*C+j]+M[i*C+Math.max(0,j-1)]+M[i*C+Math.min(C-1,j+1)]+2*M[i*C+j])/6,o=L[i*C+j];Q[i*C+j]=o<-.002?Math.min(v,o):o>.002&&rise>1?Math.max(v,o):v}M=Q}
  return{deep,rows:rows.map((row,i)=>row.map((p,j)=>{const l=M[i*C+j],[f,u,n]=dirs[i][j];return Math.abs(l)<1e-4?p:add(p,f>.2||u>.2?unit(add(mul(fr,Math.max(0,f)),[0,Math.max(0,u),0])):n,l)}))}}}}
// Cut a sheet made of rows where it is deeper inside the clothes than the margin.
const trimTo=(m,deep,margin)=>{const C=deep[0].length,D=deep.flat(),n=D.length,out=SI.cut(m,(q,i)=>margin-D[i%n]);out.mat=m.mat;return out}
// A point on the front of the clothes: x in dm from the middle, y in world height, h above the cloth.
function chestAt(N,x,y,h,solid=N.ctx.solid){const o=add(add([N.c[0],y,N.c[2]],N.ri,x),N.fr,3.2),q=solid.hit(o,mul(N.fr,-1),4.2);return q?add(q.at,q.n,h):add(o,N.fr,-2.6)}

const foldsOver=ctx=>{const W=ctx.spec.wear||[],c=W.find(w=>w.id==='neck_turned_collar'&&!w.outside);return c&&!/^(stand|wing)$/.test(c.style)&&W.some(w=>w.id==='neck_cloth')?c:null}
// What a collar of this style looks like when nothing is said.
const COLLAR={soft_fold:{lean:.42,flare:.30,roll:.05,starch:.1},stiff_fold:{lean:.17,flare:.10,roll:.02,starch:.9},stand:{starch:.9},wing:{starch:.95},pointed:{lean:.24,flare:.14,roll:.03,starch:.4},spread:{lean:.62,flare:.16,roll:.03,starch:.3},button_down:{lean:.36,flare:.24,roll:.06,starch:.1},flat_wide:{lean:.75,flare:.55,roll:.05,starch:.2}}
SI.wear.neck_turned_collar=(ctx,o)=>{
 const N=neckOf(ctx),K=N.K,style=o.style in COLLAR?o.style:'soft_fold',S=COLLAR[style],cm=v=>v*CM*K,starch=num(o.starch,S.starch),wall=style==='stand'||style==='wing'
 const H=cm(clamp(num(o.height_cm,4),2,8)),pt=cm(clamp(num(o.point_cm,wall?(style==='wing'?2.2:0):5),0,12)),mat=linenOf(ctx,o,{starch}),shirt=ctx.parts?.chest_shirt,dressed=Object.keys(ctx.parts||{}).some(k=>/^chest_/.test(k)),old=!ctx.female&&ctx.year<1915,tie=(ctx.spec.wear||[]).some(w=>w.id==='neck_tie')
 const meshes=[],solid=[],put=p=>{meshes.push(p.thick);solid.push(p.thin)}
 const soft=clamp(1-starch*1.25),t=mix(.016,.024,starch),r=ctx.rnd('collar'),skew=(r()-.5)*.05*soft
 const info={style,H},strands=[]
 /* How far the throat is open. A shirt brings its own slit. Any other garment is open as far as its own neckline goes and no further; an old farmer's collar is closed with
    a button for the portrait, as was usual. */
 let open=cm(clamp(num(o.open_cm,0),0,14));const E=dressed&&!shirt?edgeOf(N,garments(ctx,/^neck_/,{shift:false})):null;if(open>.02&&!shirt){if(old)open=0;else{if(E)open=Math.min(open,Math.max(0,N.seam[0]-E.y[0]-.02*K))}}
 const upTo=ctx.female&&!!E&&open>.02&&open<.28*K;if(upTo)open=0;// the blouse itself is done up to the throat: then its collar is closed as well, edge to edge over the top button
 const slit=shirt&&(ctx.spec.wear||[]).some(w=>w.id==='chest_shirt'&&(w.placket==='slit'||!w.placket&&ctx.year<1840))
 const button=(old||upTo)&&!shirt&&!tie&&!foldsOver(ctx)&&!wall&&num(o.open_cm,0)>.2
 if(wall){
  const st=stand(N,{H,a0:open>.02?.05+open*.4:-.05,a1:open>.02?.10+open*.9:pt>=.04?(tie?.012:.035):(starch>.7?.0:-.03),ease:.05,top:starch>.6?.06:.045,stiff:starch>.6?1:.4,crush:soft*.5,mat,t,corner:style==='stand'&&pt<.04?cm(starch>.7?.9:.5):0,rise:starch>.6?.10:0,rows:10,wing:pt>=.04?(style==='wing'?[pt*1.45,Math.min(pt*1.15,H*.62),.050*K]:[pt*1.5,Math.min(pt*1.2,H*.5),.035*K]):null})
  put(st);st.extra.forEach(put);info.stand=st
  // A closed shirt already reaches the stand on both sides.
  if(!shirt||slit||open>.02)put(yoke(N,st,{a0:open>.02?.05+open*.4:0,mat,solid:ctx.solid}))
 }else{
  // The stand is lower than the fall is deep, so that the seam is covered behind.
  // worn under a jersey or a dress, the band goes inside its neck and only the leaves come out over it
  const blouse=ctx.year>=1900&&ctx.parts.chest_blouse&&soft>.45&&!tie,plain=ctx.year>=1900&&(shirt||blouse)
  // A tie needs room under the fold, even at the sides.
  const pointed=plain&&style!=='flat_wide',tailored=pointed&&!tie
  const tk=dressed&&!shirt?tuckedIn(N):null,op=clamp(open/.6)
  const sH=tailored?H:style==='flat_wide'?H*.55:H*(style==='stiff_fold'?.97:.88),vee=open>.02&&!shirt
  const g0=vee?.05+Math.min(.14,open*.35):open>.02?.08+Math.min(.42,open*.5):(tailored&&shirt?-.065:tie||button?-.03:.015)
  const g1=vee?g0+.08+Math.min(.22,open*.55):open>.02?g0+Math.min(.16,open*.3)-(style==='spread'&&ctx.year>=1950?.22*op:0):(tailored&&shirt?-.008:tie||button?.008:.02)
  const above=E?Math.max(...E.y.map((v,i)=>v-N.seam[i]))+.05*K:0,st=stand(N,{H:sH,tops:tk&&above>sH*.9?a=>Math.max(sH*(op?1-.35*op*Math.exp(-((a/.6)**2)):1),Math.min(tab(E.y,a)-tab(N.seam,a)+.055*K,tab(N.jaw,a)-tab(N.seam,a)-.05*K)):null,a0:g0,a1:g1,ease:.045,top:mix(.05,.07,starch),stiff:starch>.6?1:.3,crush:soft*.8,mat,t:t*.9,open:op,solid:foldsOver(ctx)?ctx.bare:tk?tk.solid:ctx.solid,rise:starch>.6?.10:0,dip:cm(style==='stiff_fold'?.1:.3),down:upTo?a=>clamp(tab(N.seam,a)-tab(E.y,a)+.05*K,0,.35*K):null})
  // The leaves part at the throat by about half the width of the knot, so that its upper corners lie under them.
  const lt=(ctx.spec.wear||[]).find(w=>w.id==='neck_tie'&&(w.kind||'long')==='long'),gT=lt&&open<.02?Math.max(g1,Math.asin(clamp(cm(clamp(num(lt.knot_cm,4),1.5,6))*.21/st.r(0),0,.4))):g1
  // The shirt front already parts at the throat. A second full
  // spread here would send both points behind the shoulder.
  const spread=style==='spread'&&shirt&&ctx.year>=1950?op:0
  // The dimension of a shirt point is taken along its cut edge.
  // Leave about a centimetre of leaf beyond the stand at the nape.
  const lean=mix(S.lean+Math.min(.22,open*.4),.16,spread)+skew-(blouse?.085:0)
  const tip=Math.max(.10*K,pt*Math.cos(lean)*1.07),side=sH+cm(1.05),corner=Math.min(tip,side*(tie?.77:.60))
  const cut=x=>mix(tip,corner,clamp(x/(.49*K)))+(side-corner)*smooth(.60*K,1.14*K,x)
  const fl=fallOf(N,st,{
   phi:lean,outline:pointed?cut:null,low:tailored?.06:blouse?.05:null,
   front:pointed?tip:pt/Math.cos(S.lean)*(1-.12*spread)*(blouse?.95:1),back:pointed?side:style==='flat_wide'?pt*.95:sH+cm(.7),
   a0:gT,flare:a=>S.flare+op*(.9-.55*spread)*Math.exp(-((Math.max(0,Math.abs(a)-g0)/.7)**2)),
   roll:tailored?.017*K:S.roll*K+(tie?.022:0),look:blouse?.07:mix(.10,.26,starch),
   wave:soft*(tailored?.38:blouse?.61:.9),mat,t:plain?.009*K:t,gap:plain?.016*K:.03,
   inset:plain?.04*K:style==='soft_fold'&&ctx.year<1840?0:(starch>.6?.035:.05)*K,curl:soft*(blouse?.18:1-.65*spread),
   blend:(.95+.25*spread)*K,clear:(ctx.spec.wear||[]).some(w=>/knit|jersey/.test(w.id))?.045:0,
   exact:tk&&ctx.female?(blouse?.008:.020):0/* the seams on the shoulder of a dress stand up */})
  // the shirt front under it: only a man's old collar has no garment of its own for that
  // A collar over a jumper brings the front of the shirt with it.
  // Let it continue below the point of the V before tucking it in.
  const inset=!shirt&&open<.28*K&&(ctx.spec.wear||[]).some(w=>w.id==='chest_knit'&&w.neck==='V')
  if(inset)fillIn(N,{r:a=>st.rlow(a)-.004,y:a=>tab(N.seam,a)+.10*K},{mat,E,plain:true}).forEach(put)
  else if(old&&!shirt&&!foldsOver(ctx))fillIn(N,{r:a=>st.rlow(a)-.004,y:a=>tab(N.seam,a)+.10*K},{mat,E:null,plain:false}).forEach(put);else if(!shirt||open<.02){// at the open throat of a shirt dress it is the dress itself that shows between the leaves, not the white of the collar
   const own=ctx.female&&vee&&ctx.year>1915&&garments(ctx,/^(neck|outer)_/,{shift:false}).filter(m=>m.mat?.id!==22&&m.mat?.id!==21).sort((a,b)=>b.p.length-a.p.length)[0]?.mat;if(!upTo&&(!shirt||slit||!tailored))put(yoke(N,st,{a0:g0,mat:own||mat,close:vee?open:0,tuck:tk,...(tie&&!shirt&&!ctx.female?{D:1.0,front:.9}:{})/* behind the tie the shirt goes on down into the pullover */}))}
  put(st);put(fl)
  if(plain&&pt>.08*K){const seam=SI.straight.collarStitch(fl.rows.slice(4),mat,K);if(seam)strands.push(seam)}
  info.stand=st;info.fall=fl;info.gap=gT
  // The shirt uses material 24 for both the buttons and the linen
  // thread through them. Match the top button to the rest of the set.
  const matching=tailored&&shirt&&open<.02&&(shirt.meshes||shirt).find(m=>m?.mat?.id===24&&m.mat.kind!=='linen')?.mat
  if(button||matching){
   const P=st.at(0,button?.45:.40,button?.016:.025)
   const m=SI.button(P,N.fr,.050*K,matching?.22:.42,matching||ctx.fabric(ctx.year>1870?'mother-of-pearl':'linen',{id:26,...(ctx.year>1870?{}:{col:o.cloth?.col||'#e4dccb'})}))
   put({thick:m,thin:m})
  }
 }
 ctx.collar=info;return{meshes,solid,info,strands}}
// Turned down over a neckerchief, it is put on after it.
SI.wear.neck_turned_collar.layer=(o,ctx)=>o.outside?50:foldsOver(ctx)?36:30

/* ------------------------------------------------------------------ knots, bows and hanging ends
   A small workbench in front of the throat: x to the sitter's left, y up, z out of the chest, in dm. */
function bench(N,y,{x=0,h=0,solid=N.ctx.solid}={}){const r=Math.max(...[-.32,-.2,-.1,0,.1,.2,.32].map(q=>N.wall(q+Math.atan2(x,.6),y,solid)*Math.cos(q))),o=add(N.at(0,r+h,y),N.ri,x);return{o,r,y,at:(px,py,pz)=>add(add([o[0],o[1]+py,o[2]],N.ri,px),N.fr,pz)}}
// Closed body from cross-sections: ring(v) -> {x,y,z,w,d}: middle, half width, half depth. A little squarer than an ellipse.
function lump(B,n,sec,mat,{m=28,crease=null,p=2.5}={}){const rows=[];for(let i=0;i<=n;i++){const v=i/n,s=sec(v);rows.push(Array.from({length:m},(_,j)=>{const q=j/m*TAU,c=Math.cos(q),z=Math.sin(q),k=Math.pow(Math.pow(Math.abs(c),p)+Math.pow(Math.abs(z),p),-1/p);let h=0;if(crease)h=crease(v,q);return B.at(s.x+c*k*(s.w+h),s.y+(s.ty||0)*c*k*s.w,s.z+z*k*(s.d+h))}))}const g=grid(rows,{closed:true,mat});return volumeOut(g)}
// Turn a closed mesh so that it faces outwards.
const volumeOut=m=>{let V=0;const p=m.p;let o=[0,0,0];for(let i=0;i<p.length;i++)o[i%3]+=p[i]/(p.length/3);for(let i=0;i<m.idx.length;i+=3){const q=[0,1,2].map(k=>{const j=m.idx[i+k]*3;return[p[j]-o[0],p[j+1]-o[1],p[j+2]-o[2]]});V+=dot(cross(q[0],q[1]),q[2])}return V<0?turnOver(m):m}
/* A strip that starts at a knot and comes to rest on the chest. path(s) -> [x,y] from the bench, s 0..1; width(s) half width in dm;
   z0: how far the knot stands out; pleat: depth of the folds that spread from the knot; tip: 'square' | 'point' | 'slant'. */
function strip(N,B,{path,width,L,z0=.08,lift=.03,pleat=.02,folds=2,tip='square',mat,t=.012,n=22,m=18,seed=1,dimple=0,round:bulge=0,flutter=.02,taut=5,hide=null}){
 const nz=N.ctx.noise,RL=relief(N),need=[],rows=[],yB=B.y,fall=Math.max(.16,z0*2.2)/L
 // hide: the height (from the bench) of the knot's lower edge. Above it the strip stays inside the knot; the rows lie closer there.
 const S=i=>hide===null?i/n:Math.pow(i/n,1.7),free=i=>hide===null?1:smooth(hide+.03,hide-.05,path(S(i))[1])
 for(let i=0;i<=n;i++){const s=S(i),[x,y]=path(s),[xa,ya]=path(Math.min(1,s+.02)),[xb,yb]=path(Math.max(0,s-.02)),tx=xa-xb,ty=ya-yb,l=Math.hypot(tx,ty)||1,nx=-ty/l,ny=tx/l,w=width(s)
  rows.push(Array.from({length:m+1},(_,j)=>{const u=j/m*2-1;let e=0;if(tip==='point')e=-Math.abs(u)*w*1.0*smooth(.72,1,s);else if(tip==='slant')e=u*w*.38*Math.pow(s,3);
   const px=x+nx*u*w+tx/l*e,py=y+ny*u*w+ty/l*e,k=Math.exp(-s/.38);let h=lift+pleat*k*(Math.cos(u*folds*Math.PI+seed)*.8)+flutter*smooth(.1,.8,s)*(nz(u*1.7+seed*7,s*2.2+seed*3)-.5)*2+bulge*(1-u*u)-dimple*Math.exp(-((u/.34)**2))*Math.exp(-s*L/.55)
   const g=chestAt(N,px,yB+py,h),q=B.at(px,py,z0+pleat*Math.cos(u*folds*Math.PI+seed)*.7+(h-lift)*.3),a=smooth(0,fall,s)
   // leave the knot, then come down to the cloth
   const out=dot(sub(g,q),N.fr),pt=add(q,N.fr,mix(Math.max(0,out),out,a)),up=dot(sub(RL.over(pt,(.012+.02*Math.max(0,h))*smooth(0,.2,s)),pt),N.fr);if(up>(need[i]||0))need[i]=up;return pt}))}
 // Lined cloth does not follow every button: a whole row is lifted, and the rows next to it with it.
 {let q=Array.from({length:n+1},(_,i)=>need[i]||0);q=q.map((v,i)=>Math.max(v,q[i-1]||0,q[i+1]||0));for(let t=0;t<3;t++)q=q.map((v,i)=>Math.max(need[i]||0,((q[i-1]??v)+v+(q[i+1]??v))/3));rows.forEach((r,i)=>{const e=q[i]*free(i);if(e)rows[i]=r.map(p=>add(p,N.fr,e))})
  // It hangs from the knot and bridges the hollows.
  if(taut){let Z=rows.map(r=>r.map(p=>dot(p,N.fr)));const Z0=Z;for(let t=0;t<taut;t++)Z=Z.map((r,i)=>i<2||i>=n?r:r.map((z,j)=>Math.max(z,(Z[i-1][j]+Z[i+1][j])/2)));if(taut>20)for(let t=0;t<14;t++)Z=Z.map((r,i)=>r.map((z,j)=>mix(z,j<1?(z*2+r[1])/3:j>=m?(z*2+r[m-1])/3:(r[j-1]+z*2+r[j+1])/4,smooth(1,5,i))));for(let t=0;t<2;t++)Z=Z.map((r,i)=>i<2||i>=n?r:r.map((z,j)=>(Z[i-1][j]+2*z+Z[i+1][j])/4));rows.forEach((r,i)=>{const e=free(i);rows[i]=r.map((p,j)=>add(p,N.fr,(Z[i][j]-Z0[i][j])*e))})}}
 return cloth(N,rows,mat,t)}
/* Bow: two loops, a tie-over in the middle and, behind them, the flat ends. w half width, h half height at the wings, k half height at the knot. */
function bowOf(N,B,{w,h,k,mid=.055,deep=.07,droop=0,tilt=0,pleat=.02,ends=true,soft=0,mat,seed=1,z=.05}){
 const K=N.K,nz=N.ctx.noise,out=[],r=N.ctx.rnd('bow'+seed),turnBy=(x,y,q)=>[x*Math.cos(q)-y*Math.sin(q),x*Math.sin(q)+y*Math.cos(q)]
 const safe=(p,g)=>clearOf(N,p,g)
 for(const s of[1,-1]){const W=w*(1+(r()-.5)*.10),q0=tilt+s*(r()-.5)*.10,rows=[],n=34,m=16
  if(ends){const wE=W*(1.0+soft*.05),hE=h*(.96),qE=q0+s*(.09+r()*.06),er=[];for(let i=0;i<=16;i++){const f=i/16,x=mid*.3+(wE-mid*.3)*f,hh=mix(k*.9,hE,smooth(0,.62,f));er.push(Array.from({length:m+1},(_,j)=>{const v=j/m*2-1,[a,b]=turnBy(x+v*v*.02*f,v*hh-droop*(x/W)**2*W*1.2,qE*s);return safe(B.at(a*s,b,z-deep*.75+pleat*.6*Math.cos(v*7+seed)*Math.exp(-f*3)),.02)}))}const[a,b]=cloth(N,er,mat,.012);out.push({thick:a,thin:b})}
  for(let i=0;i<=n;i++){const ph=i/n*TAU,f=(1-Math.cos(ph))/2,x=mid*.35+(W-mid*.35)*Math.pow(f,.92),hh=mix(k,h*(1-.05*soft),smooth(0,.55,f))*(1-.05*smooth(.8,1,f)),front=Math.sin(ph);
   rows.push(Array.from({length:m+1},(_,j)=>{const v=j/m*2-1;let zz=z+front*deep*(.55+.65*Math.sin(Math.PI*Math.min(1,f*1.15)))*(1-.35*v*v)+(front>0?1:.3)*pleat*Math.cos(v*(6+2*soft)+seed*2+f*1.2)*Math.exp(-f*2.6);if(soft)zz+=soft*.03*(nz(x*4+seed,v*1.6+front)-.5);
    const sag=droop*(x/W)**2*W,[a,b]=turnBy(x,v*hh-sag+soft*.02*(nz(f*3+seed,s*5)-.5),q0*s);return safe(B.at(a*s,b,zz),.03)}))}
  const[a,b]=cloth(N,rows,mat,.010);out.push({thick:a,thin:b})}
 const c=lump(B,12,v=>{const e=Math.sin(Math.PI*clamp(v*.94+.03));return{x:0,y:(v*2-1)*k*1.12,z:z+deep*.45,w:mid*(.82+.22*e)*(v<.04||v>.96?.6:1),d:deep*.72*(.35+.65*Math.pow(e,.6))}},mat,{crease:(v,q)=>Math.sin(q)>0?-.007*Math.exp(-(((Math.cos(q)-.25)/.12)**2))-.005*Math.exp(-(((Math.cos(q)+.4)/.10)**2)):0});c.piece='knot';out.push({thick:c,thin:c});return out}

/* ------------------------------------------------------------------ shop ties */
SI.wear.neck_tie=(ctx,o)=>{
 const N=neckOf(ctx),K=N.K,kind=['long','bow','soft_bow','string'].includes(o.kind)?o.kind:'long',cm=v=>v*CM*K,y=ctx.year,C=ctx.collar,def={long:[y<1915?5:y<1945?6.5:y<1957?8:y<1967?5:y<1981?9.5:y<1992?7:y<2008?9:6.5,4,34],bow:[8,2.5,5],soft_bow:[11,3,14],string:[5,2.5,8]}[kind]
 const W=cm(clamp(num(o.width_cm,def[0]),2.5,13)),kn=cm(clamp(num(o.knot_cm,def[1]),1.5,6)),L=cm(clamp(num(o.length_cm,def[2]),4,40)),mat=clothOf(ctx,o,kind==='long'?'tie':y>1880||kind==='string'?'black-silk':'silk',kind==='long'?{}:{},24)
 const parts=[],put=p=>parts.push(p),st=C?.stand,wall=C&&(C.style==='stand'||C.style==='wing'),H=st?st.H(0):cm(3),base=tab(N.seam,0),r=ctx.rnd('tie'),nz=ctx.noise
 const rs=a=>st?mix(st.rlow(a),st.r(a),.5):N.wall(a,tab(N.seam,a)+.2*K)+.03
 // the part that goes round the neck: under the fall of a turned collar, in full view on a stand
 {const hB=kind==='long'?cm(wall?1.1:1.0):cm(kind==='soft_bow'?1.0:.8),yB=a=>tab(N.seam,a)+(wall?mix(.30,.42,.5-.5*Math.cos(a))*(st?st.H(a):H):(st?st.H(a)*.52:H*.6)),half=wall||!C?Math.PI:1.25,rows=[];for(let i=0;i<=6;i++){const v=i/6*2-1;rows.push(Array.from({length:61},(_,j)=>{const a=(j/60*2-1)*half,R=Math.max(rs(a),st?mix(st.rlow(a),st.r(a),(yB(a)-tab(N.seam,a))/Math.max(.05,st.H(a))):0);return N.at(a,R+.020+.014*(1-v*v)+.004*Math.sin(v*7+a*2),yB(a)+v*hB)}))}const[a,b]=cloth(N,rows,mat,.012);put({thick:a,thin:b})}
 if(kind==='long'){
  // knot: it closes the collar, so its top lies where the two leaves meet (on a stand: just under the points)
  const kw=kn*.50,kh=kn*(y<1920?.95:.90),yT=base+(wall?H*(C.style==='wing'?.66:.62):H+(C?.fall?.045*K:C?.stand?.012*K:0)),B=bench(N,yT-kh*.5,{solid:ctx.bare,h:0}),dp=.075*K+kn*.10,under=Math.max(...[-.6,0,.6].flatMap(u=>[-.4,0,.35,.6].map(v=>relief(N).at(u*kw,yT-kh*.5-v*kh)))),leaves=Math.max(...[-.75,.75].flatMap(u=>[.45,.7].map(v=>dot(sub(chestAt(N,u*kw,yT-kh*.5-v*kh,0),N.c),N.fr)))),tucks=!!C?.fall&&C.gap>.05,/* the knot sits between the leaves of a turned collar, leans back with the throat, and only its middle stands out; on a stand it lies in front */lf=v=>Math.max(...[-.75,.75].map(u=>dot(sub(chestAt(N,u*kw,yT-v*kh,0),N.c),N.fr))),z1=tucks?Math.max(Math.max(...[-.6,0,.6].flatMap(u=>[.7,1.1].map(v=>relief(N).at(u*kw,yT-v*kh))))+.07*K,lf(.8)+.01*K,lf(.5)+.025*K,rs(0)+.10*K):0,z2=tucks?clamp(Math.max(rs(0)+.06*K,lf(.25)+.015*K),z1-.30*kh,z1):0,rr=tucks?z1-1.35*dp:Math.max(B.r+.02,rs(0)+.03,under+.10*K-1.35*dp,leaves+.055*K-.35*dp),z0=rr-B.r,lean=(r()-.5)*.10+.05
  const sec=v=>{const e=clamp(Math.sin(Math.PI*clamp(v*.86+.07))*1.25),w=mix(kw,kw*.70,smooth(0,1,v))*(1+.06*Math.sin(v*3.1));return{x:lean*(v-.4)*kh*.6,y:(.5-v)*kh,z:z0-(z1-z2)*(1-v)+dp*(.35-1.15*Math.pow(clamp(1-v/.22),2)),w:w*(1-.10*Math.pow(clamp(1-v/.10),2))*(v===1?.86:1),d:dp*(.30+.70*Math.pow(e,.7)),ty:-lean*.7*(1-v)}}
  const kb=lump(B,20,sec,mat,{p:2.5,crease:(v,q)=>{const x=Math.cos(q);if(Math.sin(q)<0)return 0;return-.012*Math.exp(-(((x-.55+v*.5)/.10)**2))*smooth(1,.2,v)+.007*Math.sin(v*5.5+x*3.2)*(1-Math.abs(x))}});
  // cloth of the knot runs across: patterns turn with it
  for(let i=0;i<kb.uv.length;i+=2){const u=kb.uv[i],v=kb.uv[i+1];kb.uv[i]=v*.8+u*.35+.31;kb.uv[i+1]=u*.9-v*.35+.17}
  kb.piece='knot';put({thick:kb,thin:kb})
  const w0=kw*.50,wide=s=>mix(w0,W/2,Math.pow(smooth(0,.95,s*.98),.8))*(1+.0*s),x1=(r()-.5)*.10*K
  const[a,b]=strip(N,B,{path:s=>[lean*kh*.35+x1*s*s,-kh*.22-s*L],width:wide,L,hide:-kh*.5,z0:z0+dp*.30,lift:.035,pleat:.012,folds:1.5,mat,t:.022,n:30,m:18,dimple:y>1915?.085*K:.015,round:.022,flutter:.012,taut:60,seed:r()*6,tip:'point'});put({thick:a,thin:b})
 }else{
  const hang_=kind==='soft_bow',yB=base+(wall?H*.42:H*(hang_?.45:C?.fall?.82:.62)),B=bench(N,yB,{}),k=kn*(hang_?.36:.30),h=kind==='bow'?Math.min(L*.5,W*.30):kind==='string'?cm(y<1880?.75:.65):W*.23,z=.03
  /* a bow lies in front of both leaves of a turned collar, whichever way he sits: the wall found from the neck outwards ends before them */if(C?.fall){const d=Math.max(...[-.3,-.2,-.1,.1,.2,.3].map(u=>dot(sub(chestAt(N,u*K,yB,0),N.c),N.fr)))-B.r;if(d>0)for(let j=0;j<3;j++)B.o[j]+=N.fr[j]*d}
  if(hang_){// silk or crepe, tied loosely: two soft loops that hang and two long ends
   const X=N.ri,Y=[0,1,0],Z=N.fr,P=B.at(0,0,.05*K);return{meshes:[...parts.map(p=>p.thick),...SI.caps.tails(ctx,P,X,Y,Z,mat,{long:L*.92,wide:W*.36,neck:kn*.62,k:K,name:'softbow'}),...SI.caps.bow(ctx,add(P,Z,.035*K),X,Y,Z,mat,{size:W*.46,wide:W*.42,droop:.42,flat:.30,knot:.10*K,name:'softbow'})],solid:parts.map(p=>p.thin)}}
  if(kind!=='bow'||y<1880)for(const s of[1,-1]){const l=kind==='bow'?W*.55:L*(1+(r()-.5)*.2),q=(kind==='bow'?1.0:hang_?.24:.42)+(r()-.5)*.14,w1=kind==='string'?h*.95:kind==='bow'?h*.8:W*.20,[a,b]=strip(N,B,{path:f=>[s*(.02*K+Math.sin(q)*l*f*(1-.18*f)),-k*.5-Math.cos(q)*l*f*(1+.05*f)],width:f=>mix(k*.55,w1,smooth(0,.6,f)),L:l,z0:z+.03,lift:hang_?.05:.03,pleat:hang_?.03:.014,folds:hang_?2.5:1.5,mat,t:.010,seed:s*2+r()*3,tip:kind==='string'?'slant':hang_?'slant':'square',flutter:hang_?.05:.02});put({thick:a,thin:b})}
  for(const p of bowOf(N,B,{w:W/2,h,k,mid:hang_?.10*K:kind==='string'?.055*K:.062*K,deep:hang_?.12*K:.075*K,droop:hang_?.34:kind==='string'?.16:y<1890?.10:.02,tilt:(r()-.5)*.07,pleat:hang_?.03:.016,ends:kind==='bow'&&y>=1880,soft:hang_?1:kind==='string'?.5:.15,mat,seed:1+Math.floor(r()*5),z}))put(p)}
 return{meshes:parts.map(p=>p.thick),solid:parts.map(p=>p.thin)}}
// A tie belongs under a waistcoat. If the waistcoat is put on later it covers the tie by itself.
// The big soft bow of 1890-1915 lies outside, on the lapels.
SI.wear.neck_tie.layer=o=>o.kind==='soft_bow'?45:35
/* ------------------------------------------------------------------ edges, frills, lace */
// A gathered or pleated strip that starts on a line and stands out from it. line(a) -> {r,y}, up(a) -> [dr,dy] the way it grows; n folds round.
function frill(N,{line,up,h,n=90,amp=.03,mat,t=.006,a0=-Math.PI,a1=Math.PI,rows=6,crisp=.5,wild=.25,flop=0,uvLace=0}){
 const nz=N.ctx.noise,M=Math.round(n*(a1-a0)/TAU)*8,out=[];for(let i=0;i<=rows;i++){const v=i/rows;out.push(Array.from({length:M+1},(_,j)=>{const a=mix(a0,a1,j/M),b=line(a),[ur,uy]=up(a),l=Math.hypot(ur,uy)||1;let q=Math.sin((a-a0)*n+wild*4*nz(a*5,1.7));q=Math.sign(q)*Math.pow(Math.abs(q),1-crisp*.6);const w=amp*(.25+.75*Math.pow(v,.7))*(1+wild*(nz(a*9,v*2+4)-.5)*2),hh=h*(1+wild*.35*(nz(a*7+9,2.2)-.5)),dr=ur/l,dy=uy/l,f=flop*v*v*h;return N.at(a+q*.006*v,b.r+dr*hh*v-dy*q*w*-1+f,b.y+dy*hh*v+dr*q*w-f*.6)}))}
 const[m,thin]=cloth(N,out,mat,t);if(uvLace){const lace=x=>{const c=x.length/2};for(const q of[m]){const L=q.uv.length/2,W=(M+1),R=rows+1;for(let i=0;i<L;i++){const r=Math.floor((i%(W*R))/W);q.uv[i*2+1]=uvLace*(1-r/rows)*.985}}}
 return{thick:m,thin}}
const topOf=(st,a,dr,dy)=>{const[r,y]=st.face(a,1);return{r:r+dr,y:y+dy}}
// A narrow strip lying on a stand: binding, ribbon, bones. at: height as a share of the stand, over: also turn over the top edge.
function strap(N,st,{y0,y1,mat,raise=.012,a0=-Math.PI,a1=Math.PI,n=96,over=false,t=0}){const rows=[],k=over?4:0;for(let i=0;i<=5+k;i++){const v=Math.min(1,i/5),b=Math.max(0,i-5)/4*Math.PI;rows.push(Array.from({length:n+1},(_,j)=>{const a=mix(a0,a1,j/n),h=st.H(a),yy=over?h-(1-v)*y1:mix(y0,y1,v),[r,y]=st.face(a,clamp(yy/h));return N.at(a,r+(over&&b?Math.cos(b)*(raise+.014)-.014:raise*(.5+.5*Math.sin(Math.PI*clamp(v*.8+.2)))),y+(over?Math.sin(b)*.014:0))}))}const[m,thin]=cloth(N,rows,mat,t);return{thick:m,thin}}
// Small stitched figures on white linen: a real little pattern, drawn once.
const stitched={};function embroidery(ctx,ground,thread){const key=ground+thread,W=256,H=64;if(!stitched[key]){const c=new OffscreenCanvas(W,H),g=c.getContext('2d');g.fillStyle=ground;g.fillRect(0,0,W,H);g.strokeStyle=thread;g.lineWidth=2.6;g.lineCap='round';for(let i=0;i<8;i++){const x=16+i*32,y=32;g.beginPath();if(i%2){for(const[a,b]of[[-8,-8],[8,-8],[8,8],[-8,8]]){g.moveTo(x,y);g.lineTo(x+a,y+b)}g.moveTo(x-12,y);g.lineTo(x+12,y);g.moveTo(x,y-14);g.lineTo(x,y+14)}else{g.moveTo(x,y-13);g.lineTo(x+10,y);g.lineTo(x,y+13);g.lineTo(x-10,y);g.closePath();g.moveTo(x-3,y);g.lineTo(x+3,y)}g.stroke()}g.beginPath();for(const y of[6,58]){for(let x=0;x<W;x+=8){g.moveTo(x,y);g.lineTo(x+4,y)}}g.stroke();stitched[key]=c}return{kind:'linen',col:[1,1,1],map:stitched[key],tile:[1.0,.25],shine:.06,rough:.7,id:22}}

/* ------------------------------------------------------------------ the shirt front under the band: gathers and the slit */
// calm: how far from the middle (dm) the gathers under the band lie flat, for a brooch.
function shirtFront(N,st,{slit,gather=.6,mat,D=2.3,half=1.15,gapMax=.05,calm=0}){
 const{ctx,K}=N,nz=ctx.noise,y0=tab(N.seam,0),seed=ctx.rnd('front')()*40,out=[];for(const s of[1,-1]){const rows=[],n=26,m=48;for(let i=0;i<=n;i++){const v=i/n,dn=v*D*K,g=dn<slit?gapMax*K*Math.sin(Math.PI*clamp((dn+.01)/(slit+.02))):0,w=Math.min(half*K*mix(.52,1,smooth(0,.4,v)),mix(.86*st.rlow(0),half*K,smooth(0,.35,v)));let last=null;rows.push(Array.from({length:m+1},(_,j)=>{const u=j/m,x=s*(g+.004+u*(w-g)),e=u*(w-g),a=Math.asin(clamp(x/Math.max(.45*K,st.rlow(0)+.12*K),-1,1)),y=mix(tab(N.seam,a)+.035*K,y0-D*K,v),side=1-smooth(.45,.95,u);
    let h=.018+gather*.042*Math.pow(clamp(1-v*.62),1.2)*side*(calm?mix(1,smooth(calm*.7,calm*1.5,e),smooth(.9*K,.6*K,dn)):1)*(Math.sin(u*40+nz(u*6+seed,s+v*1.3)*9)*.5+.35*(nz(u*21+seed*s,v*3)-.5))*smooth(0,.06,v);h+=.03*gather*(nz(u*3+seed,v*4+s*3)-.5)*v*side;if(dn<slit+.12*K)h+=.010*smooth(.10*K,.07*K,e)+.004*Math.exp(-(((e-.085*K)/.010)**2));h-=.055*smooth(.6,1,u)+.04*smooth(.93,1,v);const p=chestAt(N,x,y,Math.max(h,-.035));/* beside the neck there may be nothing in front: stay with the point before */if(last&&dot(sub(p,last),N.fr)<-.22*K)return last;return last=p}))}const[a,b]=cloth(N,rows,mat,.006);out.push({thick:a,thin:b})}return out}

/* ------------------------------------------------------------------ the shirt or shift edge */
SI.wear.neck_linen_band=(ctx,o)=>{
 const N=neckOf(ctx),K=N.K,cm=v=>v*CM*K,y=ctx.year,mat=linenOf(ctx,o,{starch:.1}),low=clamp(num(o.low_cm,0),0,14),H=cm(clamp(num(o.height_cm,3),0,6)),fr=cm(clamp(num(o.frill_cm,0),0,2.5)),slit=cm(clamp(num(o.slit_cm,5),0,16)),edge=o.edge||'plain',/* a brooch of its own sits at the throat: then the band has no second one */pinned=(ctx.spec.wear||[]).some(w=>w.id==='extra_brooch'&&!/kerchief|breast|lapel|chest/.test(w.place||'')),meshes=[],solid=[],put=p=>{if(!p)return;meshes.push(p.thick);solid.push(p.thin)}
 if(low>0){// the drawn edge of a low shift: it follows the neckline that the engine gives this sitter, never lower
  const line=ctx.shift&&ctx.bareTop==null/* over a bare neck the gown brings the edge of its shift itself */?lowLine(ctx,N):null;if(line){const w=cm(edge==='lace'?2.4:1.0),lace=edge==='lace'?ctx.fabric(o.trim?.name||'bobbin-lace',{col:o.trim?.col||o.cloth?.col||'#e4dccb',id:22}):null;put(shiftEdge(N,line,{w,mat:lace||mat,lace:!!lace,drawn:edge!=='plain'&&edge!=='lace'}))}
  return{meshes,solid}}
 const st=stand(N,{H:Math.max(H,.05),a0:-.03,a1:.02+ctx.rnd('open')()*.05,ease:.03,top:.035,stiff:.2,crush:.9,rows:9,mat,t:.018,dip:cm(.35)})
 put(yoke(N,st,{a0:0,mat,gather:1,D:1.05,solid:ctx.solid}));put(st)
 if(!(ctx.spec.wear||[]).some(w=>w.id==='chest_shirt'))shirtFront(N,st,{slit:pinned?0:Math.min(slit,1.5*K),mat,gather:y<1860?.8:.5,calm:pinned?.24*K:0}).forEach(put)
 if(fr>.01)put(frill(N,{line:a=>topOf(st,a,-.006,-.012),up:()=>[.55,1],h:fr,n:88,amp:.030*K,mat:ctx.fabric(o.trim?.name||(y>1500?'lawn':'linen'),{col:o.cloth?.col||'#e6dfcf',id:22,sheer:0,...(o.trim||{})}),a0:-Math.PI,a1:Math.PI,wild:.35}))
 if(edge==='blue')put(strap(N,st,{y0:0,y1:cm(.45),over:true,mat:ctx.fabric(o.trim?.name||'braid',{metal:false,col:o.trim?.col||'#27364B',id:22}),raise:.026,a0:.02,a1:TAU-.02}))
 if(edge==='embroidered')put(strap(N,st,{y0:H*.30,y1:H*.30+cm(1.2),mat:embroidery(ctx,o.cloth?.col||'#e4dccb',SI.dyeCol?SI.dyeCol(o.trim?.col||(y>1750?'#8c3a34':'#2b2725')):'#2b2725'),raise:.014,a0:.02,a1:TAU-.02}))
 if(edge==='lace')put(frill(N,{line:a=>topOf(st,a,-.004,-.010),up:()=>[.9,.55],h:cm(1.8),n:46,amp:.022*K,mat:ctx.fabric('bobbin-lace',{col:o.trim?.col||'#e6dfcf',id:22}),uvLace:.28,crisp:.1,flop:.5}))
 if(edge==='drawn')put(frill(N,{line:a=>topOf(st,a,-.004,-.012),up:()=>[.35,1],h:cm(.55),n:64,amp:.018*K,mat,crisp:.1,wild:.5}))
 // how it is closed
 const c=pinned&&/brooch|silver_link/.test(o.closure||'')?'thread_button':o.closure||'thread_button',vB=clamp(1-Math.min(H*.42,.12*K)/Math.max(.05,st.H(0))),yB=st.face(0,vB)[1],P=st.at(0,vB,.022),n=N.fr,metal=k=>ctx.fabric(o.metal?.name||k,{...(o.metal||{}),name:undefined,id:26})
 if(H>.06){
  if(c==='thread_button'){const m=SI.button(P,n,.052*K,.42,ctx.fabric(y>1870?'mother-of-pearl':'linen',{id:26,...(y>1870?{}:{col:o.cloth?.col||'#e4dccb'})}));put({thick:m,thin:m})}
  if(c==='pin'){const m=SI.button(P,unit(add(n,[0,.4,0])),.022*K,.9,metal('brass'));put({thick:m,thin:m})}
  if(c==='brooch'){const R=.085*K,ring=[...Array(26).keys()].map(i=>{const q=i/26*TAU;return add(add(add(P,N.ri,Math.cos(q)*R),[0,1,0],Math.sin(q)*R),n,.012)}),m=SI.tube(ring,.013*K,{closed:true,mat:metal('silver')});ring.push(ring[0]);const m2=SI.tube(ring,.013*K,{mat:metal('silver')}),pin=SI.tube([add(add(P,N.ri,-R*1.05),n,.026),add(add(P,N.ri,R*1.02),n,.020)],.006*K,{mat:metal('silver')});put({thick:m2,thin:m2});put({thick:pin,thin:pin})}
  if(c==='silver_link')for(const s of[1,-1]){const q=add(P,N.ri,s*.050*K),m=SI.button(add(q,[0,-s*.006,0]),unit(add(n,N.ri,s*.25)),.050*K,.7,metal('silver'));put({thick:m,thin:m})}
  if(c==='tape')tapes(N,yB,{mat,L:.62*K}).forEach(put)}
 ctx.collar={style:'band',stand:st,H};return{meshes,solid,info:ctx.collar}}
// The edge of a low shift is seen above the gown, which brings its own shift: it is sewn on after that.
SI.wear.neck_linen_band.layer=(o,ctx)=>o.low_cm>0&&(ctx.spec.wear||[]).some(w=>/^chest_(gown|laced|dress)/.test(w.id))?25:10
// Two narrow tapes, tied once, ends hanging.
function tapes(N,y,{mat,L=.6,w=.022}){const B=bench(N,y,{}),K=N.K,out=[],r=N.ctx.rnd('tape');for(const s of[1,-1]){const q=.16+r()*.22,[a,b]=strip(N,B,{path:f=>[s*Math.sin(q)*L*f+s*.02*Math.sin(f*5),-Math.cos(q)*L*f],width:()=>w*K,L,z0:.03,lift:.028,pleat:.002,folds:.5,mat,t:.006,n:20,m:4,seed:s,flutter:.02});out.push({thick:a,thin:b})}const kn=lump(B,8,v=>({x:0,y:(.5-v)*.055*K,z:.028,w:.030*K*(.55+.45*Math.sin(Math.PI*v)),d:.024*K*(.4+.6*Math.sin(Math.PI*v))}),mat,{m:14});out.push({thick:kn,thin:kn});return out}
// The upper edge of the engine's own shift, as points from the right shoulder over the front to the left.
function lowLine(ctx,N){let m=ctx.shift;for(const o of Object.values(ctx.parts||{}))for(const q of(Array.isArray(o)?o:o.meshes||[]).flat())if(q?.mat?.id===21&&q.p.length>m.p.length*.3&&(m===ctx.shift||q.p.length>m.p.length))m=q
 // the highest point at every angle is the edge
 const Y=new Array(NA).fill(-99),r=new Array(NA).fill(0),y0=tab(N.seam,0)-1.2*N.K;for(let i=0;i<m.p.length;i+=3){if(m.p[i+1]<y0)continue;const q=N.polar([m.p[i],m.p[i+1],m.p[i+2]]);if(q.r>1.3*N.K)continue;const b=((Math.round(q.a/TAU*NA)%NA)+NA)%NA;if(q.y>Y[b]){Y[b]=q.y;r[b]=q.r}}
 if(Y.filter(v=>v>-90).length<NA*.6)return null;for(let i=0;i<NA*2;i++){const k=i%NA;if(Y[k]<-90&&Y[(k+NA-1)%NA]>-90){Y[k]=Y[(k+NA-1)%NA];r[k]=r[(k+NA-1)%NA]}}return{y:soften(Y,3),r:soften(r,3)}}
const near=(P,a)=>{let w=0,y=0,r=0;for(const[q]of P){const d=wrap(q.a-a),k=Math.exp(-((d/.09)**2))+1e-9;w+=k;y+=k*q.y;r+=k*q.r}return[a,y/w,r/w]}
function shiftEdge(N,line,{w,mat,lace,drawn}){const n=drawn?70:44
 if(!lace)return frill(N,{line:a=>({r:tab(line.r,a)+.012,y:tab(line.y,a)-.015}),up:()=>[-.12,1],h:w*.6,n,amp:.020,mat,crisp:.1,wild:.4,a0:-2.2,a1:2.2})
 // lace falls from the edge over the linen
 const M=360,R=7,rows=[],nz=N.ctx.noise,S=N.ctx.solid;for(let i=0;i<=R;i++){const v=i/R;rows.push(Array.from({length:M+1},(_,j)=>{const a=mix(-2.2,2.2,j/M),gap=.020+.012*v*(1+Math.sin(a*30+3*nz(a*3,4))),d=N.dir(a);let r=tab(line.r,a)-.01,y=tab(line.y,a)+.012,p=N.at(a,r,y);for(let k=0;k<i;k++){const n=S.out(p[0],p[1],p[2]),t=dot(n,d),l=Math.hypot(t,n[1])||1;/* down along the cloth */const dr=n[1]/l,dy=-Math.abs(t)/l;p=add([p[0],p[1]+dy*w/R,p[2]],d,Math.max(0,dr)*w/R)}return clearOf(N,p,gap)}))}
 const[m,thin]=cloth(N,rows,mat,0),T=mat.tile?.[1]||.28;for(let i=0;i<m.uv.length/2;i++){const k=Math.floor(i/(M+1));m.uv[i*2]=m.uv[(4*(M+1)+i%(M+1))*2];m.uv[i*2+1]=(1-k/R)*T*.985}return{thick:m,thin}}

/* ------------------------------------------------------------------ standing collar of a dress */
SI.wear.neck_dress_stand=(ctx,o)=>{
 const N=neckOf(ctx),K=N.K,cm=v=>v*CM*K,y=ctx.year,boned=!!o.boned,H=cm(clamp(num(o.height_cm,y>1890&&y<1913?4.5:2.5),.5,8)),edge=o.edge||'white_frill',mat=clothOf(ctx,o,y<1920?'worsted':'silk',{col:'#3b3936'},21),meshes=[],solid=[],put=p=>{meshes.push(p.thick);solid.push(p.thin)},white=name=>ctx.fabric(o.linen?.name||name,{col:o.linen?.col||'#e9e4d8',id:22})
 const back=boned||y>1920,st=stand(N,{H,a0:back?-.03:.004,a1:back?-.02:.010,spin:back?Math.PI:0,ease:.035,top:boned?.035:.045,stiff:boned?1:.7,crush:boned?0:.22,rows:9,mat,t:.024,rise:boned?-.08:0,dip:boned?0:cm(.15),foot:50,name:'dress'})
 const dressed=(ctx.spec.wear||[]).some(w=>/^chest_(?!pinafore)|jacket/.test(w.id));/* the seam: where the bodice, rising towards the neck, meets the outside of the stand; an even line that lies on its highest places */
  const meet=dressed?evenly(round(a=>{const h=st.H(a);for(let v=.75;v>-.25;v-=.03){const q=st.at(a,Math.max(0,v),.004);if(ctx.solid.at(q[0],q[1]+Math.min(0,v)*h,q[2])<.018)return tab(N.seam,a)+v*h}return tab(N.seam,a)-.25*h}),40,-.012):null,inH=a=>clamp((tab(meet,a)-tab(N.seam,a))/st.H(a),0,.8),seamR=meet&&{at:(a,out)=>{const q=st.at(a,inH(a),out);q[1]=tab(meet,a);return q}}
 if(dressed){/* from the seam a narrow turning runs down behind the bodice, so that no gap opens where that stands off a little */
  const [p,q]=cloth(N,[0,.3,.6,1,1.5,2].map(t=>Array.from({length:121},(_,j)=>{const a=TAU*j/120,P=seamR.at(a,.004+.10*K*Math.min(1,t));P[1]-=.10*K*t;const d=ctx.solid.at(...P),w=.035*smooth(.2,1,t);return t>0&&d>-w?add(P,ctx.solid.out(...P),-Math.min(d+w,t>1?.2:.03)):P})),mat,0);put({thick:p,thin:q})}
 else put(yoke(N,st,{a0:0,mat,D:.35,solid:ctx.solid}));put(st)
 // piping at the seam and, on a boned collar, the bones: faint uprights at the sides
 const seamPipe=SI.tube(Array.from({length:97},(_,i)=>{const a=i/96*TAU;return seamR?seamR.at(a,.008):st.at(a,.03,.006)}),(seamR?.018:.012)*K,{mat,sides:7});put({thick:seamPipe,thin:seamPipe})
 if(boned)for(const a of[.72,-.72,1.75,-1.75]){const b=SI.tube(Array.from({length:9},(_,i)=>{const v=.06+i/8*.88;return st.at(a,v,-.004)}),.010*K,{mat,sides:7});put({thick:b,thin:b})}
 const top=a=>topOf(st,a,-.016,-.03*K)
 if(edge==='white_frill')put(frill(N,{line:top,up:()=>[.25,1],h:.03*K+cm(H<cm(2)?.7:.85),n:96,amp:.020*K,mat:white(y<1900?'lawn':'shirting'),crisp:.6,wild:.22,a0:.02,a1:TAU-.02}))
 // The white band is basted inside the stand and shows as an even line above it, so it is drawn on the inside of the very same surface.
 if(edge==='white_band'){const w=cm(.55),slit=.016,rows=[.72,.80,.88,.96,1,1.35,1.7,2].map((v,i)=>Array.from({length:121},(_,j)=>{const a=slit+(TAU-2*slit)*j/120;return v<=1?st.at(a,v,-.024):st.at(a,1+(v-1)*w/st.H(a),-.022+.004*(v-1))})),[p,q]=cloth(N,rows,white('starched'),.012);put({thick:p,thin:q})}
 if(edge==='lace')put(frill(N,{line:a=>topOf(st,a,.008,-.10*K),up:()=>[.12,1],h:.10*K+cm(.9),n:30,amp:.010*K,mat:ctx.fabric(o.linen?.name||'tulle-lace',{col:o.linen?.col||'#e6dfcf',id:22}),crisp:.1,wild:.2,uvLace:.32,a0:0,a1:TAU}))
 ctx.collar={style:'dress',stand:st,H};return{meshes,solid,info:ctx.collar}}
SI.wear.neck_dress_stand.layer=30

// A cape of state or of a prelate lies under the linen of the neck: the collar and the lace are laid out over it.
const overCape=ctx=>(ctx?.spec?.wear||[]).some(w=>w.id==='outer_cape'&&w.make!=='collar')
/* ------------------------------------------------------------------ falling collar */
SI.wear.neck_falling_collar=(ctx,o)=>{
 const N=neckOf(ctx),K=N.K,cm=v=>v*CM*K,y=ctx.year,F=ctx.female,D0=cm(clamp(num(o.depth_cm,y<1700?9:4),1,24)),corners=o.corners||(y<1700?'square':'round'),edge=o.edge||'none',gap=cm(clamp(num(o.gap_cm,.5),0,8)),sheer=clamp(num(o.sheer,0)),old=y<1740,starch=old?.45:y<1920?.55:.3
 const c={...(o.cloth||{})},nm=c.name||(sheer>.08?'lawn':old?'linen':y<1960?'shirting':'poplin');delete c.name;const mat=ctx.fabric(nm,{...c,...(sheer>.08?{sheer:sheer>.4?.5:.25}:{}),id:22}),meshes=[],solid=[],put=p=>{meshes.push(p.thick);if(p.thin)solid.push(p.thin)}
 const E=edgeOf(N,garments(ctx,/^neck_(tie|clergy)/,{shift:false})),/* a gown that leaves the shoulders free is a low one too: a collar sewn to its edge would break in two storeys there. It hangs from the neck and reaches over that edge */farE=E?Math.min(tab(E.r,1.5),tab(E.r,-1.5)):0,bareSh=F&&y>=1740&&farE>1.02*K,D=bareSh?Math.max(D0,Math.min((farE-.62*K)*1.12+.22*K,1.75*K)):D0
 const lace=()=>ctx.fabric(o.trim?.name||(y<1645?'point-lace':y<1720?'flemish-lace':y<1860?'bobbin-lace':D>cm(5)?'machine-lace':'crochet'),{col:o.trim?.col||c.col||'#e6dfcf',id:22})
 if(o.standing)return standingCollar(N,{D,mat,lace,put,meshes,solid})
 /* Where it is set on. A collar before 1740, and a man's or boy's at any time, is turned down over its own band at the neck. A later woman's collar is
    sewn to the neckline of the dress and lies flat from there; only above a low bodice it belongs to a little chemisette with a band. */
 const lowNeck=!E||bareSh||E.y[0]<N.seam[0]-.35*K,own=!E||old||!F||lowNeck&&(y<1915||y>1945),bandH=cm(old?2.4:F?1.5:2.2),roll=.024*K+.006
 const foldY=soften(round((a,i)=>own?Math.min(Math.max(N.seam[i]+bandH,E&&E.r[i]<.95*K?E.y[i]+.045*K:-99),N.jaw[i]-.02*K):E.y[i]+.030*K),7),neckR=round((a,i)=>N.wall(a,foldY[i],ctx.bare)+.035*K),wallR=soften(round((a,i)=>own&&old&&overCape(ctx)?neckR[i]+.02*K:own?Math.max(neckR[i],E&&E.y[i]>foldY[i]-.16*K&&E.r[i]<.95*K?E.r[i]+.012:0):Math.max(E.r[i]-.012,Math.min(neckR[i],E.r[i]+.05))),own?5:3)
 const a0=Math.max(.012,gap/2/Math.max(.3,tab(wallR,0))),st={r:a=>tab(wallR,a),y:a=>tab(foldY,a),H:a=>tab(foldY,a)-tab(N.seam,a),rlow:a=>tab(wallR,a)-.03}
 // the inside of the band, seen behind the neck
 {const h=own?Math.min(.35*K,bandH+.1*K):.05*K,rows=[];for(let i=0;i<=5;i++){const v=i/5;rows.push(Array.from({length:81},(_,j)=>{const a=a0+(TAU-2*a0)*j/80,R=tab(wallR,a);return N.at(a,mix(own?Math.max(N.wall(a,st.y(a)-h,ctx.bare)+.02,R-.10):R-.004,R,v),st.y(a)-h*(1-v))}))}const[m,t]=cloth(N,rows,mat,.012);put({thick:m,thin:t})}
 // no skin between the band and the edge of the clothes: a chemisette, its lower edge slipped inside the bodice
 if(own&&lowNeck&&!(ctx.spec.wear||[]).some(w=>w.id==='neck_linen_band'||w.id==='chest_shirt'))fillIn(N,st,{mat,a0,E,plain:!old}).forEach(put)
 const R0=tab(wallR,0),lw=edge==='lace'?cm(y<1740?Math.min(5,D/cm(1)*.45):D>cm(5)?3.2:1.8):edge==='frill'?cm(Math.min(2.5,1+D/cm(1)*.2)):0,Dc=Math.max(cm(.7),D-lw)
 // Big seventeenth-century collars are cut straight across the chest and over the shoulders; later ones follow the neck.
 const square=corners==='square'&&old,maxD=square?(R0+Dc)*1.6-R0:Dc*1.45,outline=(x,hg,ang)=>{if(!square)return corners==='pointed'?Dc*(1+.42*Math.pow(1-clamp(x/(.55*K)),1.3)):corners==='scalloped'?Dc-.05*K*(1-Math.abs(Math.sin(x/(.22*K)*1.5708+.8))):Dc;const yE=hg.y(a0,Dc)-.015*K,W=Math.min(R0+Dc*.98,1.36*K*clamp(ctx.scale/K,.85,1.15));for(let d=.06;d<maxD;d+=.03){const a=ang(d);if((Math.abs(wrap(a))<1.45&&hg.y(a,d)<yE)||hg.r(a,d)*Math.abs(Math.sin(a))>W||(Math.cos(a)<0&&-hg.r(a,d)*Math.cos(a)>W))return d}return maxD}
 const phi=square?.03:corners==='pointed'?.34:F||y>1740?.30:.12
 // It leaves the fold outwards and lies down on the shoulders under its own weight.
 const side=a=>smooth(.35,1.35,Math.abs(wrap(a))),fl=fallOf(N,st,{phi,front:Dc,back:Dc,outline:(x,h,g)=>Math.min(outline(x,h,g),maxD),rounding:corners==='round'?Math.min(Dc*(D>cm(4)?.62:.8),cm(4.5)):0,a0,flare:own?a=>mix(.42,.92,side(a)):a=>mix(.55,1.15,side(a)),low:.12,roll,look:mix(.08,.17,starch)+.02,turn:mix(9,5,starch),wave:mix(.55,.22,starch),mat,t:sheer>.08?0:old?.014:.018,gap:/* over a gorget it needs room for the rims of the plates */SI.ask(()=>(ctx.spec.wear||[]).some(w=>w.id==='outer_cuirass'))?.055:.024,inset:edge==='none'&&old?0:(edge==='hem'?(old?.085:.05):.04)*K,D:maxD+lw+.05,exact:.022,name:'falling'})
 put(fl)
 if(lw){const L=lace_(N,fl,lw,edge==='lace'?lace():ctx.fabric(o.trim?.name||nm,{...c,...(o.trim||{}),id:22}),edge);put(L)}
 if(old&&!F&&y>1615&&y<1690&&ctx.rnd('strings')()<.5)bandStrings(N,st,{mat}).forEach(put)
 ctx.collar={style:'falling',stand:st,H:D};return{meshes,solid,info:ctx.collar}}
// The falling band and the ruff of the seventeenth century are laid out over the cloak, never cut off by its edge.
const overCloak=(o,ctx)=>overCape(ctx)?67:ctx?.year<1720&&(ctx.spec?.wear||[]).some(w=>w.id==='outer_cloak'||w.id==='outer_mantle')?63:50
SI.wear.neck_falling_collar.layer=overCloak
// Lace or a gathered frill sewn round the edge of a fall, corners included.
function lace_(N,fl,w,mat,kind){const{hang:hg,edgeA,cols,list,depth}=fl,half=cols[cols.length-1],nz=N.ctx.noise,rows=[],fine=[];for(let i=0;i+1<list.length;i++)for(let k=0;k<(kind==='frill'?5:2);k++)fine.push(mix(i,i+1,k/(kind==='frill'?5:2)-0));fine.length=0;
 // walk along the outline: first down the front edge, then round
 const pts=[];const side=s=>{const out=[];for(let i=0;i<cols.length;i++)out.push([cols[i],fl.depths[i]]);return out.map(([x,d])=>[s,x,d])},L=side(1),Rr=side(-1).reverse().slice(1),line=resample([...L,...Rr].map(([s,x,d])=>{const e=edgeA(d),q=e+(x/half)*(Math.PI-e);return[s>0?q:TAU-q,d,0]}).map(([a,d])=>[a,d]),kind==='frill'?520:260)
 const n=line.length,A0=edgeA(0),W=j=>{const[a,d]=line[j],e=Math.min(...[a-A0,TAU-A0-a].map(q=>Math.abs(q)))*Math.max(.35,hg.r(a,d));return mix(.30,1,smooth(.02,.55*w+.10,e))}
 for(let i=0;i<=6;i++){const v=i/6;rows.push(line.map(([a,d],j)=>{const g=kind==='frill'?1:5/* the way out is taken over a finger's breadth: at a small kink of the outline the lace would fold over itself */,p=line[Math.max(0,j-g)],q=line[Math.min(n-1,j+g)],r=Math.max(.35,hg.r(a,d)),ta=(q[0]-p[0])*r,td=q[1]-p[1],l=Math.hypot(ta,td)||1,na=-td/l*-1*-1,nd=ta/l;const ph=j*(kind==='frill'?.62:.33),am=kind==='frill'?.030:.007,h=.004+am*v*Math.sin(ph+3*nz(j*.05,1)),k=1;return hg.at(a+(-td/l)*w*W(j)*v/r*k+(kind==='frill'?.012*Math.cos(ph)*v:0),d+nd*w*W(j)*v-.006,h+.012*v)}))}
 rows.splice(0,rows.length,...clearRows(N,rows,.026))
 const[m,thin]=cloth(N,rows,mat,kind==='frill'?.006:0);if(kind==='lace'){const W=n;let s=0;for(let i=0;i<m.uv.length/2;i++){const r=Math.floor(i/W);m.uv[i*2]=m.uv[(3*W+i%W)*2];m.uv[i*2+1]=(1-r/6)*(mat.tile?.[1]||.3)*.985}}return{thick:m,thin}}
function bandStrings(N,st,{mat}){const B=bench(N,st.y(0)-.10*N.K,{}),out=[],r=N.ctx.rnd('strings');for(const s of[1,-1]){const L=(.42+r()*.12)*N.K,q=s*(.10+r()*.08),pts=Array.from({length:12},(_,i)=>{const f=i/11;return chestAt(N,Math.sin(q)*L*f+s*.015,B.y-L*f,.04)}),m=SI.tube(pts,.008*N.K,{sides:6,mat}),e=pts[11],T=SI.tube([0,1,2,3,4].map(i=>add(e,[0,-1,0],i*.022*N.K)),v=>N.K*[.008,.026,.028,.024,.018][Math.round(v*4)],{sides:10,mat});out.push({thick:m,thin:m},{thick:T,thin:T})}return out}
// The standing half-circle of 1610-79: a stiff fan behind the head, open in front.
function standingCollar(N,{D,mat,lace,put,meshes,solid}){const K=N.K,rows=[],lw=Math.min(D*.35,.5*K),n=120,a0=.62;const pt=(a,d,h=0)=>{const u=smooth(a0,1.7,Math.abs(wrap(a)))*1,lift=mix(.15,.78,u);return N.at(a,N.wall(a,tab(N.seam,a)+.05*K)+.03+d*Math.cos(lift),tab(N.seam,a)+.05*K+d*Math.sin(lift)+.012*Math.sin(a*40)*d+h)};for(let i=0;i<=12;i++){const d=(D-lw)*i/12;rows.push(Array.from({length:n+1},(_,j)=>pt(mix(a0,TAU-a0,j/n),d)))}const[a,b]=cloth(N,rows,mat,.012);put({thick:a,thin:b});const R2=[];for(let i=0;i<=5;i++)R2.push(Array.from({length:n+1},(_,j)=>pt(mix(a0,TAU-a0,j/n),D-lw+lw*i/5-.005)));const[c,d]=cloth(N,R2,lace(),0),T=c.mat.tile?.[1]||.4;for(let i=0;i<c.uv.length/2;i++)c.uv[i*2+1]=(1-Math.floor(i/(n+1))/5)*T*.985;put({thick:c,thin:d});return{meshes,solid}}
/* ------------------------------------------------------------------ ruff: linen set in figure-of-eight pipes on a neck band */
SI.wear.neck_ruff=(ctx,o)=>{
 const N=neckOf(ctx),K=N.K,cm=v=>v*CM*K,y=ctx.year,Ro=cm(clamp(num(o.outer_d,y>1640?27:24),16,42))/2,depth=cm(clamp(num(o.depth_cm,6),1,12)),tiers=Math.round(clamp(num(o.tiers,2),1,3)),asked=Math.round(clamp(num(o.pipes,y>1640?89:60),30,100)),tilt=num(o.tilt_deg,y>1640?9:mix(12,19,smooth(26,34,num(o.outer_d,24))))*Math.PI/180/* it lies like a dish that is held towards us, lowest under the chin */,open=!!o.open_front,clergy=y>1640,mat=linenOf(ctx,{cloth:{name:'linen',starched:1,col:'#e2dccd',...(o.cloth||{})}},{starch:.4}),meshes=[],solid=[],put=p=>{meshes.push(p.thick);solid.push(p.thin)}
 // the shirt band inside it, with a pair of tie ends on the clergy's
 const worn=N.worn(),st=stand(N,{H:cm(clergy?4.2:3.2),a0:open?0:-.03,a1:open?.11:.03,ease:.03,top:.04,stiff:.5,crush:.35,mat,t:.014});put(yoke(N,st,{a0:0,mat,D:.34,tuck:tuckedIn(N)}));put(st)
 const wheel=clergy?0:smooth(30,36,num(o.outer_d,27))/* the great ruffs of 1600 to 1640 were as thick as a loaf */,T=cm(num(o.layer_cm,0)>0?clamp(num(o.layer_cm,0),1,8)/* told outright: one layer of deep open pipes */:tiers===1?Math.min(mix(2.6,4.8,wheel),Math.max(1.0,depth/K*mix(3.2,5.6,wheel))):clergy?1.25:mix(1.7,2.9,wheel)),half=T*tiers/2,/* a pipe is twice as high as it is broad (Delff's ruffs of 1610 to 1635: 2.0 to 2.5 times) */pipes=clergy?asked:Math.round(clamp(TAU*Ro/(T/1.95),asked,100))
 // The plate: a cone that hangs a little to the shoulders, lower in front; it rests on the coat where it would sink in.
 const plate=(ctx.spec.wear||[]).some(w=>w.id==='outer_cuirass'&&w.gorget&&w.gorget!=='none')/* it lies on the rim of the iron collar */,up=a=>Math.max(cm(plate?3.9:2.2),worn[Math.round((a/TAU+1)*NA)%NA]-tab(N.seam,a)+half*.7),ringY=soften(round(a=>tab(N.seam,a)+up(a)),6),mean=ringY.reduce((p,q)=>p+q)/NA,cosPart=ringY.reduce((p,q,i)=>p+q*Math.cos(i/NA*TAU),0)*2/NA
 const high=cm(num(o.up_cm,0))/* pushed up under the chin, as painters show it */,front=Math.min(tab(N.seam,0)+Math.max(up(0),cm(3.1))+high,tab(N.jaw,0)-half*.6+high*.35),slope=Math.min(-cosPart*.62,.17*K)+Math.sin(tilt)*.5*K,plane=(a,r)=>front+slope*(1-Math.cos(a))*(.5+.5*r/Ro)-(r-.6*K)*(clergy?.24+.26*Math.max(0,Math.cos(a)):.12)-(r-.6*K)*Math.sin(tilt)*Math.max(0,Math.cos(a))*.6
 const inner=soften(round((a,i)=>Math.max(N.wall(a,clamp(plane(a,.62*K),N.seam[i],tab(N.jaw,a)),ctx.bare)+.045,0)),5),Rout=a=>mix(tab(inner,a)+depth*.30,Math.max(Ro,tab(inner,a)+depth*.5),open?smooth(.02,.30,Math.abs(wrap(a))):1),Rin=a=>Math.min(Math.max(tab(inner,a),Rout(a)-depth),tab(inner,a)+.05*K)
 const rim=N.rimOf(),rimTop=rim.top.map((v,i)=>rim.r[i]?Math.max(v,...[-3,-2,-1,1,2,3].map(q=>rim.top[(i+NA+q)%NA])):-9),rowsN=7,lift=Array.from({length:rowsN},(_,k)=>{const L=round(a=>{const r=mix(Rin(a),Rout(a),k/(rowsN-1));let yy=plane(a,r);for(let q=0;q<26;q++){const p=N.at(a,r,yy-half*(.35+.65*k/(rowsN-1)));if(ctx.solid.at(p[0],p[1],p[2])>.02)break;yy+=.03*K}if(r<rim.r[Math.round((a/TAU+1)*NA)%NA]+.13)yy=Math.max(yy,rimTop[Math.round((a/TAU+1)*NA)%NA]+half*(.35+.65*k/(rowsN-1))+.02);/* close to the neck it never stands higher than on top of the collar below */if(r<.98*K&&!plate){const b=Math.round((a/TAU+1)*NA)%NA,most=Math.max(plane(a,r)+.05*K,(rim.r[b]?rimTop[b]:N.seam[b])+half*(.35+.65*k/(rowsN-1))+.03*K);yy=mix(Math.min(yy,most),yy,smooth(.86*K,.98*K,r))}return yy});let A=0,B=0;for(let i=0;i<NA;i++){A+=L[i]/NA;B+=L[i]*Math.cos(i/NA*TAU)*2/NA}const P=round(a=>A+B*Math.cos(a)),e=L.map((v,i)=>v-P[i]),up=Math.min(.40*Math.max(...e),.07*K);return soften(L.map((v,i)=>Math.max(P[i]+up,Math.min(v,P[i]+.14*K))),8)})
 const PP=16,nz=ctx.noise,M=pipes*PP,A0=open?.055:0,span=TAU-2*A0,seed=ctx.rnd('ruff')()*30
 for(let q=0;q<tiers;q++){const rows=[];for(let k=0;k<rowsN;k++){const v=k/(rowsN-1),g=.30+.70*Math.pow(v,.75);rows.push(Array.from({length:M+1},(_,j)=>{const t=j/PP,ph=t*TAU+(q%2?Math.PI:0),w=1+.24*(nz(t*1.7+q*9,seed)-.5),kap=1.72*Math.pow(v,.8)/* the figure of eight: at the edge the pipe is wide above and below and goes back on itself in the middle, so that the loops stand side by side */,a=A0+span*(t-(kap*Math.sin(2*ph))/TAU+.14*v*(nz(t*1.3+q*5,seed+4)-.5))/pipes,r=mix(Rin(a),Rout(a),v)+.016*K*v*(nz(t*.9,q+seed)-.5)-.008*K*v*Math.cos(2*ph),sn=Math.sin(ph);
   const yy=tab(lift[k],a)+(q-(tiers-1)/2)*T*g*1.0+Math.sign(sn)*Math.pow(Math.abs(sn),mix(1,.80,v))*T*.5*g*w;return N.at(a,r,yy)}))}
  const g=grid(rows,{mat});const m=SI.thicken(g,.007);/* for whoever draws it by the line (study-cloth.js): rows from the neck to the edge, points along one pipe */m.ruff={rows:rowsN,cols:M+1,per:PP,pipes,tier:q};meshes.push(m)}
 // what beard and hair rest on: the plain upper side
 {const rows=lift.map((L,k)=>Array.from({length:97},(_,j)=>{const a=A0+span*j/96;return N.at(a,mix(Rin(a),Rout(a),k/(rowsN-1)),tab(L,a)+half*(.4+.6*k/(rowsN-1)))}));const g=grid(rows,{mat});let up=0;const n=SI.meshNormals(g);for(let i=1;i<n.length;i+=3)up+=n[i];if(up<0)turnOver(g);solid.push(g);const low=grid(lift.map((L,k)=>Array.from({length:97},(_,j)=>{const a=A0+span*j/96;return N.at(a,mix(Rin(a),Rout(a),k/(rowsN-1)),tab(L,a)-half*(.4+.6*k/(rowsN-1)))})),{mat});if(up>=0)turnOver(low);solid.push(low)}
 if(clergy)tapes(N,st.face(0,.72)[1],{mat,L:.34*K,w:.018}).forEach(p=>meshes.push(p.thick))
 ctx.collar={style:'ruff',stand:st,H:depth};return{meshes,solid,info:ctx.collar}}
SI.wear.neck_ruff.layer=overCloak

/* ------------------------------------------------------------------ priest's bands */
SI.wear.neck_clergy_tabs=(ctx,o)=>{
 const N=neckOf(ctx),K=N.K,cm=v=>v*CM*K,y=ctx.year,tabs=Math.round(clamp(num(o.tabs,y<1732?1:2),1,2)),W=cm(clamp(num(o.tab_w,tabs===1?14:y<1800?6:3.5),2.5,14)),L=cm(clamp(num(o.tab_l,tabs===1?14:y<1800?11:5.5),4,15)),spl=num(o.splay_deg,tabs===1?0:3)*Math.PI/180,H=cm(clamp(num(o.band_cm,3.5),2,5)),col=o.cloth?.col||'#ebe6d9',mat=linenOf(ctx,{cloth:{name:'starched',col,...(o.cloth||{})}},{starch:.9}),meshes=[],solid=[],put=p=>{meshes.push(p.thick);if(p.thin)solid.push(p.thin)}
 const worn=N.worn(),h0=round((a,i)=>Math.max(H,worn[i]-N.seam[i]+cm(1.0)));let topY
 if(o.neckcloth){const q=SI.wear.neck_cloth(ctx,{turns:2,height_cm:clamp(H/K*10+1,4,7),knot:'tucked',cloth:{name:'lawn',sheer:0,shadow:true,col:'#e6e0d2'},plainFront:true});meshes.push(...q.meshes);solid.push(...q.solid);topY=tab(N.seam,0)+cm(1.4)}
 else{const st=stand(N,{H,tops:a=>Math.min(tab(h0,a),tab(N.jaw,a)-.04*K-tab(N.seam,a)),a0:tabs===1?.0:-.02,a1:.012,ease:.04,top:.05,stiff:1,rows:9,mat,t:.020,solid:ctx.bare,corner:y>=1820?cm(.35):0});put(st);put(yoke(N,st,{a0:0,mat,D:.2}))
  // before about 1820 the band is turned over: a narrow fold with the tabs hanging from under it
  if(y<1820&&tabs===2){const f=fallOf(N,st,{phi:.30,front:H*.62,back:H*.85,a0:.016,flare:.12,roll:.018,look:.2,mat,t:.016,inset:.03*K,gap:.03,name:'band'});put(f)}
  topY=st.y(0)-(y<1820&&tabs===2?H*.42:H*.55);ctx.collar={style:'tabs',stand:st,H}}
 // The tabs: stiff, flat, with a hem of double cloth that looks whiter than the middle.
 const RL=relief(N),tab1=(x0,wt,wb,q,s)=>{const n=26,m=26,zs=[];const X=(u,v)=>{const w=mix(wt,wb,v),lx=(u-.5)*w,ly=-v*L;return[x0+lx*Math.cos(q)-ly*Math.sin(q),lx*Math.sin(q)+ly*Math.cos(q)]}
  for(let i=0;i<=n;i++){let z=-9;for(const u of[0,.25,.5,.75,1]){const[x,yy]=X(u,i/n),p=chestAt(N,x,topY+yy,.0,solidNow);z=Math.max(z,dot(sub(p,N.c),N.fr))}for(let u=.04;u<1;u+=.115){const[x,yy]=X(u,i/n);z=Math.max(z,RL.at(x,topY+yy))}zs.push(z)}
  // a stiff strip bridges hollows: keep the outline convex, then smooth
  for(let i=1;i<=n;i++)zs[i]=Math.max(zs[i],zs[i-1]-.004);const Z=zs.slice();for(let t=0;t<4;t++)for(let i=1;i<n;i++)Z[i]=(Z[i-1]+2*Z[i]+Z[i+1])/4
  const hem=.055*K*(y<1800?1.3:.8),U=Array.from({length:m+1},(_,j)=>{const t=j/m;return t}),rows=[],c=[];for(let i=0;i<=n;i++){const v=i/n;rows.push(U.map(u=>{const[x,yy]=X(u,v),w=mix(wt,wb,v),e=Math.min(u*w,(1-u)*w,(1-v)*L*1.0),isHem=smooth(hem+.012,hem-.006,e);c.push(isHem);let h=.026+.016*Math.cos((u-.5)*2.2)+.006*isHem+(tabs===2&&y>=1800&&y<1846?.0045*Math.sin(u*Math.PI*14):0)+.02*v*(tabs===2?s*(u-.5):0);return add([N.c[0]+N.ri[0]*x,topY+yy,N.c[2]+N.ri[2]*x],N.fr,Z[i]+h)}))}
  const[thick,thin]=cloth(N,rows,mat,.014),k=thick.p.length/3,col=new Float32Array(k*3);for(let i=0;i<k;i++){const h=c[i%c.length],g=mix(tabs===1?.93:.84,1,h);col[i*3]=g;col[i*3+1]=g;col[i*3+2]=g*mix(1.02,1,h)}thick.c=col;return{thick,thin}}
 const solidNow=ctx.solid.clone();{const keep=ctx.solid;ctx.solid=solidNow;SI.wearOn(ctx,...solid.slice(0,3));ctx.solid=keep}
 if(tabs===1)put(tab1(0,cm(Math.min(10,W/cm(1)*.74)),W,0,0));else{const g=.012*K,wt=W*(y<1800?.80:.88);put(tab1(-(wt/2+g),wt,W,-spl-(W-wt)/2/L,-1));put(tab1(wt/2+g,wt,W,spl+(W-wt)/2/L,1))}
 return{meshes,solid,info:ctx.collar}}
SI.wear.neck_clergy_tabs.layer=(o,ctx)=>overCape(ctx)?66:52

/* ------------------------------------------------------------------ cloths wound round the throat */
/* A woman's bow at the throat of a closed jacket, about 1820-1910: a narrow silk ribbon round the neck of the jacket, over the edge of the linen, tied in a small soft bow
   that rests on the neck edge. It is put on after the jacket. Under a headscarf tied at the same place there is no bow, only the linen. */
const throatBow=(o,ctx)=>ctx.female&&o.knot==='bow'&&ctx.year>=1820
function ribbonBow(ctx,o){const N=neckOf(ctx),K=N.K,r=ctx.rnd('throat bow'),nz=ctx.noise,c=o.cloth||{},silk=/silk|taffeta|satin|ribbon|velvet/.test(c.name||''),linen=linenOf(ctx,o,{starch:.3,key:'linen',id:22}),E=edgeOf(N,garments(ctx,/^neck_/,{shift:false})),yE=round((a,i)=>Math.max(E?E.y[i]:-9,N.seam[i])),st=stand(N,{H:.30*K,tops:a=>clamp(tab(yE,a)-tab(N.seam,a)+.20*K,.22*K,tab(N.jaw,a)-tab(N.seam,a)-.04*K),a0:-.03,a1:.01,ease:.02,top:.025,stiff:.3,crush:.35,mat:linen,t:.014,solid:ctx.bare}),meshes=[st.thick],solid=[st.thin]
 if((ctx.spec.wear||[]).some(w=>w.id==='head_kerchief'&&(w.tie||'chin')==='chin'))return{meshes,solid}
 const mat=ctx.fabric(silk?c.name:'taffeta',{...(silk?c:{}),name:undefined,col:silk&&c.col?c.col:['#26221f','#26221f','#27303f','#4f2329'][Math.floor(r()*4)],id:23}),w=.17*K,sd=r()*30,M=160,rows=Array.from({length:7},(_,i)=>{const v=i/6;return Array.from({length:M+1},(_,j)=>{const a=-Math.PI+j/M*TAU,y=tab(yE,a)-.012*K+w*v*mix(1,.72,Math.exp(-((wrap(a)/.3)**2))),h=y-tab(N.seam,a),q=st.face(a,clamp(h/Math.max(.05,st.H(a))))[0],rr=Math.max(q+.020,E&&v<.35?mix(tab(E.r,a)+.022,q+.02,v/.35):0);return N.at(a,rr+.016*Math.sin(Math.PI*v)+.012*K*(nz(a*5+sd,v*2.6)-.5)*Math.sin(Math.PI*clamp(v*.9+.05)),y)})}),[b,t]=cloth(N,rows,mat,.008);meshes.push(b);solid.push(t)
 const y0=tab(yE,0)+w*.36,rr=Math.max(st.face(0,.5)[0],E?E.r[0]:0)+.05*K,P=N.at(0,rr,y0),X=N.ri,Y=[0,1,0],Z=N.fr,s=.94+.16*r();meshes.push(...SI.caps.tails(ctx,P,X,Y,Z,mat,{long:(.40+.10*r())*K,wide:.155*K,neck:.085*K,k:K,name:'throat'}),...SI.caps.bow(ctx,add(P,Z,.022*K),X,Y,Z,mat,{size:.31*K*s,wide:.235*K*s,droop:.34,flat:.26,knot:.062*K,name:'throat'}))
 return{meshes,solid}}
// A wool scarf goes over the shirt collar, even where the points
// stand clear of the skin. Bridge the space between the collar and
// the neck. For a loose knot the jacket is already on as well.
function scarfBase(N,top,low,tied){
 const {ctx,K}=N,rows=[]
 for(let k=0;k<=8;k++){
  const row=round((a,i)=>{
   const y=N.seam[i]+mix(low(a),top[i],k/8)
   const neck=N.wall(a,y,ctx.bare),dir=N.dir(a)
   const p=N.at(a,neck,y)
   let r=0
   for(let h=.02*K;h<(tied?.48:.23)*K;h+=.024*K){
    if(ctx.solid.at(p[0]+dir[0]*h,y,p[2]+dir[2]*h)<.02*K)r=h
   }
   return neck+r
  })
  const mean=soften(row,6)
  rows.push(soften(row.map((r,i)=>Math.max(r,mean[i])),3))
 }
 return (a,v)=>{
  const t=8*clamp(v),i=Math.min(7,Math.floor(t))
  return mix(tab(rows[i],a),tab(rows[i+1],a),t-i)+.054*K
 }
}
SI.wear.neck_cloth=(ctx,o)=>{
 if(throatBow(o,ctx))return ribbonBow(ctx,o)
 const scarf=o.id==='neck_scarf'
 const N=neckOf(ctx),K=N.K,cm=v=>v*CM*K,y=ctx.year,turns=Math.round(clamp(num(o.turns,1),1,3)),Hc=Math.min(clamp(num(o.height_cm,5),2,12),foldsOver(ctx)?clamp(num(foldsOver(ctx).height_cm,4),2,8)*.80:12),H=cm(Hc),knots=['tucked','small_knot','bow','hanging','clasped_behind','twisted','loose'],knot=o.knot==='loose'&&o.lace&&ctx.year<1760?'hanging':knots.includes(o.knot)?o.knot:'small_knot',L=cm(clamp(num(o.ends_cm,knot==='hanging'?16:knot==='loose'?20:5),0,35)),pts=foldsOver(ctx)?0:cm(clamp(num(o.points_cm,0),0,5)),frl=cm(clamp(num(o.frill_cm,0),0,8)),lace=!!o.lace,r=ctx.rnd('neckcloth'),nz=ctx.noise,seed=r()*40,fold=foldsOver(ctx),meshes=[],solid=[],put=p=>{if(!p)return;meshes.push(p.thick);if(p.thin)solid.push(p.thin)};if(fold)N.before=ctx.solid.clone()
 const mat=clothOf(ctx,o,y>1790&&Hc>=7?'lawn':'linen',{col:'#e4dccb',...(y>1790&&Hc>=7&&!o.cloth?{sheer:0,shadow:true}:{})},23),linen=linenOf(ctx,o,{starch:y>1800?.6:.2,key:'linen',id:22}),stock=knot==='clasped_behind',tied=!stock&&knot!=='tucked'
 // shirt points standing against the jaw
 const ptsIn=pts>.02?points(N,{H,pts,mat:linen,y}):null;if(ptsIn)ptsIn.forEach(put)
 /* the closed shirt under it, or bare skin would show beside the knot */
 if(!scarf&&!fold&&!(ctx.collar&&ctx.collar.stand)){const shirt=(ctx.spec.wear||[]).find(w=>w.id==='chest_shirt'),own=shirt?.cloth?ctx.fabric(shirt.cloth.name||'linen',{...shirt.cloth,name:undefined,id:22}):linen/* of the same piece as the shirt that shows below it */,st=stand(N,{H:Math.min(H*(ptsIn?.5:.7),cm(4)),a0:-.02,a1:.02,ease:.02,top:.02,stiff:.3,crush:.5,mat:own,t:.012});put(yoke(N,st,{a0:0,mat:own,D:.62,front:.9,solid:ctx.solid,tuck:Object.keys(ctx.parts||{}).some(k=>/^(chest|outer)_/.test(k))?tuckedIn(N):null}));if(ptsIn)put(st)/* its band closes the last gap under the cloth */}
 if(frl>.02)jabot(N,{w:frl,L:cm(y<1800?17:14),y0:tab(N.seam,0)+cm(.8),mat:lace?ctx.fabric(o.trim?.name||'bobbin-lace',{col:o.trim?.col||'#e2dac8',id:22}):ctx.fabric('lawn',{col:o.linen?.col||'#e6e0d2',id:22,sheer:0,shadow:true}),lace}).forEach(put)
 // the wound part
 const folds=scarf?3:stock?Math.max(4,Math.round(Hc*1.15)):clamp(Math.round(Hc*.62+turns*.6),2,7),amp=(stock?.012:knot==='loose'?.075:.034+.012*(turns-1))*K*(fold?.6:1),thick=(stock?.028:fold?.035:.035+.022*turns)*K,yk=knot==='hanging'&&y<1760?.42:stock||knot==='tucked'?.45:knot==='loose'?.18:.40,narrow=stock?1:knot==='tucked'?.86:Hc>=7?.74:.62
 const top=soften(round(a=>Math.min(H*(stock?1:1+.05*Math.sin(a*2+seed)),Math.max(tab(N.jaw,a)-tab(N.seam,a)+(Hc>=7?.02:-.05)*K,H*.55))),3),low=a=>scarf?(-.18-.056*Math.cos(2*a+seed))*K:(stock?.0:-.02+.03*Math.sin(a*1.5+seed))*K-.20*K*smooth(.5,1.2,Math.abs(wrap(a)))/* at the sides and behind it goes well down inside the coat: no skin between them */
 const base=scarf?scarfBase(N,top,low,tied):(()=>{const rows=[];for(let k=0;k<=6;k++)rows.push(soften(round((a,i)=>{const yy=N.seam[i]+low(a)+(top[i]-low(a))*k/6;const cs=ctx.collar?.stand,in_=cs&&!fold?(h=>h<cs.H(a)?cs.face(a,clamp(h/cs.H(a)))[0]+.022:0)(yy-N.seam[i]):0;return (fold?.075*K:0)+Math.max(in_,ptsIn?ptsIn.r(wrap(a),yy):0,Math.min(N.wall(a,yy+(k<3?.05*K:0)),N.wall(a,Math.max(yy,N.seam[i]+.20*K))+.055*K+(k<3?.14*K*smooth(.5,1.2,Math.abs(wrap(a))):0)))}),stock?7:5));return(a,v)=>{const q=clamp(v)*6,k=Math.min(5,Math.floor(q));return mix(tab(rows[k],a),tab(rows[k+1],a),q-k)+.012*K*smooth(.35,0,v)}})()
 const face=(a,v)=>{const aa=Math.abs(wrap(a)),nr=mix(narrow,1,smooth(.05,1.0,aa)),q=yk+(v-yk)*nr,h=tab(top,a),b=low(a),yy=tab(N.seam,a)+mix(b,h,q);return[base(a,q),yy]}
 const crease=(a,v)=>{const aa=Math.abs(wrap(a)),drift=(nz(a*1.15+seed,2.2+v*.9)-.5)*2.4*(stock?.10:1)+(nz(a*3.3+seed,7.7+v*2)-.5)*.8*(stock?.1:1)+(stock?0:.22*Math.sin(a+seed)),p=v*folds+drift,live=stock?1:.25+1.35*nz(a*1.9+seed,p*.9+.5),e=Math.sin(Math.PI*clamp(v*.96+.02));let h=amp*live*(Math.pow(Math.abs(Math.sin(Math.PI*p)),stock?.7:.55)-.45);if(!stock)h+=amp*.35*(nz(a*9+seed,v*9)-.5)+amp*.9*Math.exp(-((aa/.35)**2))*(tied?.6:0);if(scarf&&!tied){
   const u=v-.51-.28*Math.sin(a+seed)
   h+=.074*K*Math.exp(-((u/.17)**2))-.018*K*Math.exp(-(((u-.20)/.07)**2))
  }
  return h+thick*(.35+.65*Math.pow(e,stock?.35:.5))}
 /* The collar of a coat that stands round it holds it in: how far out there is room, by angle and height (it would come through the collar in patches). */
 const held=!scarf&&(()=>{const rim=N.rimOf();if(!rim.r.some(r=>r>0))return null;const L=8,lo=-.20*K,hi=.7*K,G=Array.from({length:L+1},(_,q)=>Array.from({length:NA},(_,i)=>{const a=wrap(i/NA*TAU);if(!rim.r[i]||Math.abs(a)<.45)return 9;const y=N.seam[i]+mix(lo,hi,q/L);if(y>rim.top[i]+.02*K)return 9;const b=N.wall(a,y,ctx.bare);for(let d=.02;d<.42*K;d+=.02){const p=N.at(a,b+d,y);if(ctx.solid.at(p[0],p[1],p[2])<.012&&ctx.bare.at(p[0],p[1],p[2])>.03)return Math.max(b+.05*K,b+d-.03*K)}return 9}));const least=G.map((row,q)=>row.map((_,i)=>{let m=9;for(let g=-1;g<=1;g++)for(let e=-2;e<=2;e++){const v=G[clamp(q+g,0,L)][(i+e+NA)%NA];if(v<m)m=v}return m}));return(a,y,i=Math.round((a+TAU)/TAU*NA)%NA)=>least[clamp(Math.round((y-N.seam[i]-lo)/(hi-lo)*L),0,L)][i]})()
 const M=200,R=stock?44:46,rows=[];for(let i=0;i<=R;i++){const v=i/R;rows.push(Array.from({length:M+1},(_,j)=>{const a=-Math.PI+j/M*TAU,[rr,yy]=face(a,v),roll=v<.06?-(1-v/.06):v>.94?(v-.94)/.06:0;const r1=rr+.012+crease(a,v)-Math.abs(roll)*thick*.55;return N.at(a,held&&yy<N.seam[Math.round((a+TAU)/TAU*NA)%NA]+.75*K?Math.min(r1,held(a,yy)):r1,yy)}))}
 {const[a,b]=cloth(N,rows,mat,0);put({thick:a,thin:b});
  // A loose knot sits outside the coat. Flatten its collar and
  // any loose hood fabric caught beneath the first turn.
  if(scarf&&tied)SI.tuckUnder?.(ctx,[b],.086*K)
  // the inner side, so that the upper edge is a fold and not a cut
  const inn=[];for(let i=0;i<=3;i++)inn.push(rows[R].map((p,j)=>{const a=-Math.PI+j/M*TAU,q=N.polar(p);return N.at(a,Math.max(q.r-thick*.5*i/3-.004*i,N.wall(a,q.y-.05*K*i,ctx.bare)+.006),q.y-(i?.012+.045*K*(i-1):-.004))}));const[c]=cloth(N,inn,mat,0,{keep:true});meshes.push(turnOver(c))}
 // knots
 const [rk,ykw]=face(0,yk),B=bench(N,ykw,{solid:ctx.solid}),z=rk+.012+thick+amp*.5-B.r,kw=cm(clamp(1.05+Hc*.08+turns*.12,1.0,2.0)),kh=kw*.86
 const barrel=(q,w,h,d,tilt)=>lump(B,14,v=>{const e=Math.sin(Math.PI*clamp(v*.9+.05));return{x:(v-.5)*tilt*h*2,y:(.5-v)*2*h,z:z+d*.35,w:w*(.70+.36*Math.pow(e,.8)),d:d*(.35+.65*Math.pow(e,.6)),ty:tilt*.8}},mat,{m:36,p:2.3,crease:(v,t)=>Math.sin(t)>0?-.011*K*Math.exp(-(((Math.cos(t)-.35+.5*(v-.5))/.13)**2))-.009*K*Math.exp(-(((Math.cos(t)+.35+.3*(v-.5))/.11)**2))+.004*K*Math.sin(v*9+q):0})
 const end=(s,ang,l,w0,w1,p={})=>{const bow_=(r()-.5)*.25;const[a,b]=strip(N,B,{path:f=>[s*(w0*.35)+Math.sin(ang+bow_*f)*l*f,-kh*.45-Math.cos(ang+bow_*f)*l*f],width:f=>mix(w0,w1,Math.pow(smooth(0,.8,f),.8)),L:l,z0:z+.02+(p.under?0:.03),lift:p.under?.03:.075,pleat:.026*K,folds:1.6,mat:p.mat||mat,t:.010,n:26,m:30,seed:r()*6,tip:p.tip||'slant',flutter:.028});return{thick:a,thin:b}}
 if(knot==='small_knot'){const sheet=y<1880,q=barrel(seed,kw,kh,.085*K,(r()-.5)*.35);if(L>.05){const k=r()<.5?1:-1;put(end(-k,-k*(.10+r()*.30),L*(.85+r()*.25),kw*.5,Math.min(L*.25,.19*K),{tip:sheet&&r()<.4?'point':'slant',under:1}));put(end(k,k*(.22+r()*.40),L*(.9+r()*.2),kw*.5,Math.min(L*.27,.21*K),{tip:sheet&&r()<.4?'point':'slant'}))}put({thick:q,thin:q})}
 if(knot==='bow'){// a tied neckcloth: soft loops and two ends that lie on the shirt front or the waistcoat
   const w=clamp(L*.95,.32*K,.85*K),X=N.ri,Y=[0,1,0],Z=N.fr,P=B.at(0,0,z);meshes.push(...SI.caps.tails(ctx,P,X,Y,Z,mat,{long:L*.80,wide:clamp(w*.36,.15*K,.27*K),neck:kw*.9,k:K,name:'cravat'}),...SI.caps.bow(ctx,add(P,Z,.030*K),X,Y,Z,mat,{size:w*.98,wide:w*.62,droop:.22,flat:.30,knot:kw*.52,name:'cravat'}))}
 if(knot==='hanging'){const old=y<1760,w1=old?.40*K:.17*K,lw=lace&&old?Math.min(.6*K,L*.36):0,q=barrel(seed,kw*(old?1.05:.95),kh*(old?.62:.9),.08*K,(r()-.5)*.2),lm=lw?ctx.fabric(o.trim?.name||(y<1720?'flemish-lace':'bobbin-lace'),{col:o.trim?.col||'#e2dac8',id:22}):null
  for(const s of[-1,1]){const ang=s*(old?.045:.16)+(r()-.5)*.05,l=L*(s>0?1:.92),A=l-lw,mk=(from,to,m2,t)=>strip(N,B,{path:f=>{const d=mix(from,to,f);return[s*w1*(old?.16:.3)+Math.sin(ang)*d,-kh*.3-Math.cos(ang)*d]},width:f=>{const d=mix(from,to,f);return mix(kw*.5,w1,Math.pow(smooth(0,Math.min(l*.8,1.1*K),d),.8))},L:to-from,z0:from?.05+.018*(s+1):z+.01+.02*(s+1),lift:.035+.020*(s+1),pleat:from?0:(old?.045:.032)*K,folds:old?3.5:1.6,mat:m2,t,n:from?8:30,m:40,seed:s*1.7+seed,tip:old||from?'square':'point',flutter:.045});const[a,b]=mk(0,A,mat,.010);put({thick:a,thin:b});if(lw){const[c,d]=mk(A-.02,l,lm,0),n=41,T=lm.tile?.[1]||.5;for(let i=0;i<c.uv.length/2;i++)c.uv[i*2+1]=(1-Math.floor(i/n)/8)*T*.985;put({thick:c,thin:d})}}
  put({thick:q,thin:q})}
 if(knot==='twisted'){const l=Math.max(L,1.2*K),P=Array.from({length:40},(_,i)=>{const f=i/39,x=.05*K+Math.sin(f*1.9)*.30*K*f,yy=-kh*.4-l*f;return[x,B.y+yy]}),RL=relief(N);{let Z=P.map(([x,yy],i)=>Math.max(RL.at(x-.06,yy),RL.at(x,yy),RL.at(x+.06,yy))+(.066+.045*Math.pow(i/39,3))*K);Z[0]=Math.max(Z[0],B.r+z);for(let t=0;t<30;t++)Z=Z.map((v,i)=>i<1||i>38?v:Math.max(v,(Z[i-1]+Z[i+1])/2));for(let t=0;t<4;t++)Z=Z.map((v,i)=>i<1||i>38?v:(Z[i-1]+2*v+Z[i+1])/4);P.forEach(([x,yy],i)=>{P[i]=add(add([N.c[0],yy,N.c[2]],N.ri,x),N.fr,Z[i])})}const rows2=P.map((p,i)=>{const t=unit(sub(P[Math.min(39,i+1)],P[Math.max(0,i-1)])),u=unit(sub(N.ri,mul(t,dot(N.ri,t)))),w=cross(t,u),f=i/39,R=(.060+.05*Math.pow(f,3))*K;return Array.from({length:30},(_,j)=>{const q=j/30*TAU,k=R*(1+.30*Math.cos(q*2+f*19)+.05*Math.cos(q*5-f*9));return add(add(p,u,Math.cos(q)*k),w,Math.sin(q)*k*.8)})}),g=volumeOut(grid(rows2,{closed:true,mat}));put({thick:g,thin:g});const q=barrel(seed,kw*.9,kh*.8,.075*K,.2);put({thick:q,thin:q})}
 if(knot==='loose'){const q=barrel(seed,kw*1.5,kh*1.4,.13*K,.35);for(const s of[-1,1])put(end(s,s*(.10+r()*.12),Math.max(L,.8*K)*(s>0?1:.85),kw*1.0,.42*K,{tip:'square',under:s<0}));put({thick:q,thin:q})}
 if(knot==='tucked'&&!scarf){// the last turn comes round, crosses the front and goes down inside the clothes
  const s=r()<.5?1:-1,rows3=[];for(let i=0;i<=14;i++){const v=i/14;rows3.push(Array.from({length:61},(_,j)=>{const f=j/60,a=s*mix(1.35,-.42,f),dip=smooth(.25,1,f),q=clamp(mix(v,v*.42-.10,dip)+.02,-.1,1),[rr,yy]=face(a,Math.max(0,q)),lift=thick*1.0+.014+.020*K*Math.sin(Math.PI*v)*(1-dip*.5)+amp*.6*Math.sin(v*9+f*3+seed)*(1-.4*dip)-.09*K*smooth(.78,1,f)-.06*K*smooth(.08,0,f);return N.at(a,rr+lift+crease(a,clamp(q))*.35,yy-(q<0?-q*H:0)-.05*K*dip)}))}const[a,b]=cloth(N,rows3,mat,.012);put({thick:a,thin:b})
  if(!o.plainFront&&y<1800&&!frl){const l=.75*K,[c,d]=strip(N,B,{path:f=>[s*-.05*K,-.05*K-l*f],width:f=>mix(.10*K,.20*K,smooth(0,.7,f)),L:l,z0:z*.4,lift:.030,pleat:.035*K,folds:3.5,mat,t:.010,seed,tip:'square',flutter:.02});if(!(ctx.spec.wear||[]).some(w=>w.id==='chest_waistcoat'&&!(num(w.top_cm,1)>5)))put({thick:c,thin:d})}}
 ctx.collar={...(ctx.collar||{}),cloth:{H,top,face}};return{meshes,solid,info:{H,knot}}}
// Before 1760 the long ends hang outside the coat; the breast frill of the 18th century spills out of the open waistcoat and coat.
SI.wear.neck_cloth.layer=(o,ctx)=>overCape(ctx)&&(o.frill_cm>0||o.lace||/hanging/.test(o.knot))?67:throatBow(o,ctx)?46:/hanging|loose/.test(o.knot)&&ctx.year<1760?50:o.frill_cm>0&&ctx.year<1800?50:35
// Shirt points: the two ends of a high collar, seen above the neckcloth against the cheeks.
// The collar is closed under the cloth, so the points come up close together and part to the sides of the chin.
function points(N,{H,pts,mat,y}){const K=N.K,out=[],all=[],a0=.25;for(const s of[1,-1]){
 // each upright line of the linen goes up along the neck and leans out over the jaw, as far as stiff cloth can
 const line=[...Array(29).keys()].map(j=>{const u=j/28,a=a0+u*1.75,y0=tab(N.seam,a)+H*.45,want=H*.55*(1-.12*u)+pts*1.25*(Math.pow(1-u,1.4)*.85+.15),q=[];let r=N.wall(s*a,y0,N.ctx.bare)+.026;for(let i=0;i<=24;i++){const yy=y0+want*i/24,w=N.wall(s*a,yy,N.ctx.bare)+.026,d=want/24;if((w>r+1.25*d||w>q[0]+.24*K)&&i>8)break;/* a full cheek hangs over it: the point ends below, or it would stand in the flesh */r=Math.max(r,Math.min(w,r+1.25*d))-(w<r-.03?.0:0);q.push(r)}return{a,u,y0,top:want*(q.length-1)/24,q,want}}),tops=line.map(l=>l.top);for(let t=0;t<2;t++)for(let j=1;j<28;j++)tops[j]=Math.min(line[j].top,(tops[j-1]+tops[j]*2+tops[j+1])/4)
 const rows=[];for(let i=0;i<=14;i++){const v=i/14;rows.push(line.map((l,j)=>{const h=tops[j]*v,k=clamp(h/l.want)*24,k0=Math.min(l.q.length-1,Math.floor(k)),r=mix(l.q[k0],l.q[Math.min(l.q.length-1,k0+1)],k-k0),a=l.a+(.16*v*v-.15*(1-v))*Math.pow(1-l.u,3);return N.at(s*a,r+.03*K*v*Math.pow(1-l.u,2),l.y0+h)}))}
 for(let t=0;t<2;t++)for(let i=1;i<14;i++)for(let j=1;j<28;j++)rows[i][j]=[0,1,2].map(k=>(rows[i][j][k]*2+rows[i][j-1][k]+rows[i][j+1][k])/4)
 for(const R of rows)for(let j=0;j<29;j++){const q=N.polar(R[j]),w=N.wall(q.a,q.y,N.ctx.bare)+.022;if(q.r<w)R[j]=N.at(q.a,w,q.y)}
 const[a,b]=cloth(N,rows,mat,.016);out.push({thick:a,thin:b});all.push(rows.map(r=>r.map(p=>N.polar(p))))}
 // How far out the points stand at an angle and height: the cloth is wound outside them.
 out.r=(a,y)=>{const R=all[a<0?1:0],u=(Math.abs(a)-a0)/1.75;if(u<-.12||u>1.1)return 0;const j=Math.round(clamp(u)*28);let r=0;for(const row of R)if(row[j].y<y+.12*K&&row[j].r>r)r=row[j].r;return r?r+.022:0};return out}
// The frill down the breast of the shirt: two gathered strips of fine linen or lace from the slit.
function jabot(N,{w,L,y0,mat,lace}){const K=N.K,RL=relief(N),nz=N.ctx.noise,seed=N.ctx.rnd('jabot')()*30,out=[],n=240,m=14,flute=.185*K;w=Math.min(w,.52*K);for(const layer of[0,1])for(const s of[1,-1]){const rows=[],W=w*(layer?.66:1);let ph=s*1.3+layer*2;for(let i=0;i<=n;i++){const f=i/n,taper=mix(.55,1,smooth(0,.14,f))*mix(1,.5,smooth(.45,1,f)),dens=.55+1.0*nz(f*6.5+seed,s*2+layer*3);ph+=TAU*L/n/flute*dens;const wv=Math.sin(ph),big=.45+1.1*nz(f*8+seed,s*7+layer),W1=W*taper*(.82+.40*nz(f*9+seed*2,s*5+layer));rows.push(Array.from({length:m+1},(_,j)=>{const u=j/m,x=s*(.004+W1*u*(1-.05*u*wv)),y=y0-L*f-(.05*u+.16*u*u)*K+.022*K*Math.pow(u,1.4)*Math.cos(ph)*big,h=.014+.030*layer*K+(.007+.036*Math.pow(u,.8)*big)*K*(1+wv)+.004*K*Math.sin(ph*4)*Math.exp(-u*5),z=RL.at(x,y);return[x,y,h,z]}))}
 // Where the map has a crack, or ends (at the throat), the frill keeps to the line it has next to it.
 for(let i=n-1;i>=0;i--)rows[i].forEach((q,j)=>{const b=rows[i+1][j][3];if(q[3]<b-.5)q[3]=b});for(let i=1;i<=n;i++)rows[i].forEach((q,j)=>{const b=rows[i-1][j][3];if(q[3]<b-.5)q[3]=b})
 const[a]=cloth(N,rows.map(r=>r.map(([x,y,h,z])=>add(add([N.c[0],y,N.c[2]],N.ri,x),N.fr,z+h))),mat,lace?0:.005);if(lace){const T=mat.tile?.[1]||.28;for(let i=0;i<a.uv.length/2;i++){const j=i%(m+1),r=Math.floor(i/(m+1));a.uv[i*2]=r/n*L*1.9;a.uv[i*2+1]=(1-j/m)*T*.985}}out.push({thick:a,thin:null})}return out}
/* ------------------------------------------------------------------ flat pieces over the shoulders, drawn as patterns
   A sheet of paper laid round the neck: X to the sitter's left, Z to the front, in dm from the axis; the neck is the circle of radius R0.
   chart(X, Z, h) finds where that point of the sheet comes to lie on the clothes. */
function chartOf(N,D,{look=.10,gap=.02,solid=N.ctx.solid,rise=.06,flare=.25,soft=3}={}){const{ctx,K}=N,start=soften(round(a=>N.wall(a,tab(N.seam,a)+rise*K,solid)+gap),4),hg=hang(N,a=>({r:tab(start,a),y:tab(N.seam,a)+rise*K}),D,{flare,look,gap,solid,soft,ds:.06}),R0=.60*K;return Object.assign((X,Z,h=0)=>{const a=Math.atan2(X,Z);return hg.at(a,Math.max(0,Math.hypot(X,Z)-R0),h)},{R0,hg})}

/* ------------------------------------------------------------------ sailor collar */
SI.wear.neck_sailor_collar=(ctx,o)=>{
 const N=neckOf(ctx),K=N.K,cm=v=>v*CM*K,y=ctx.year,back=cm(clamp(num(o.back_cm,18),12,22)),nT=Math.round(clamp(num(o.tapes,3),0,3)),V=cm(clamp(num(o.v_cm,12),6,18))*(ctx.child?.85:1),tie=o.tie!==false,insert=o.insert!==false,cl=o.cloth||{col:nT?'#22304c':'#e9e4d8'},mat=clothOf(ctx,{cloth:cl},y<1880?'serge':'shirting',{},22),meshes=[],solid=[],put=p=>{meshes.push(p.thick);if(p.thin)solid.push(p.thin)}
 const dark=SI.dyeCol?((c)=>{const q=parseInt(c.slice(1),16);return(q>>16&255)+(q>>8&255)+(q&255)<330})(SI.dyeCol(cl.col||'#22304c')):true,tapeMat=ctx.fabric(o.trim?.name||'braid',{metal:false,col:o.trim?.col||(dark?'#e9e4d8':'#2b3a5a'),id:23})
 // the piece that fills the opening, closed round the throat
 if(insert){const st=stand(N,{H:cm(1.6),a0:0,a1:0,spin:Math.PI,ease:.03,top:.03,stiff:.4,rows:5,mat:ctx.fabric(o.linen?.name||'shirting',{col:o.linen?.col||'#e9e4d8',id:22}),t:.012});put(yoke(N,st,{a0:0,mat:st.thick.mat,D:.75,front:.6,solid:ctx.solid}));put(st)
  const im=ctx.fabric(o.linen?.name||(dark&&y>1858?'sailor-tee':'shirting'),{...(o.linen||{}),name:undefined,id:21}),RI=relief(N),y0=tab(N.seam,0),R=[];for(let i=0;i<=16;i++){const v=i/16;R.push(Array.from({length:25},(_,j)=>{const u=j/12-1,x=u*mix(.62,.10,Math.pow(v,.9))*K,a=Math.asin(clamp(x/(.62*K),-1,1));return chestAt(N,x,mix(tab(N.seam,a)+.03*K,y0-V-.12*K,v),.014)}).map(p=>RI.over(p,.012)))}const[a,b]=cloth(N,R,im,0);put({thick:a,thin:b});{const m=a;let k=0;for(let i=0;i<=16;i++)for(let j=0;j<25;j++,k++){m.uv[k*2]=(j/12-1)*.6;m.uv[k*2+1]=R[i][j][1]-y0}}}
 const local=ctx.solid,mine=local.clone();ctx.solid=mine;SI.wearOn(ctx,...solid);
 const W=Math.min(1.42*K*clamp(ctx.scale/K,.8,1.1),1.62*K),ch=chartOf(N,Math.max(V+.5,W*1.6),{look:.20,gap:.03,soft:7}),R0=ch.R0,vz=R0+V,side=.95
 // inner edge: from the point on the breast up beside the throat and round the nape. outer edge: straight over the shoulders and square behind.
 const inner=t=>{if(t<.62){const f=t/.62,p=curve([[.015,vz],[.17*K,vz-(vz-R0)*.33],[.38*K,mix(vz,R0,.72)],[R0*Math.sin(side),R0*Math.cos(side)]])(f);return p}const a=mix(side,Math.PI,(t-.62)/.38);return[R0*Math.sin(a),R0*Math.cos(a)]}
 const Bk=-(R0+back),outer=(()=>{const P=[[.06*K,vz+.10*K],[.34*K,vz-.10*K],[.82*K,R0+V*.42],[W*.94,.55*K],[W,.10*K],[W,-.35*K]],A=resample(P,40),Q=resample([[W,-.35*K],[W,Bk*.5],[W,Bk+.02]],10),S=resample([[W,Bk],[W*.5,Bk],[0,Bk]],14);return[...A,...Q.slice(1),...S]})()
 const oAt=(()=>{const L=[0];for(let i=1;i<outer.length;i++)L.push(L[i-1]+Math.hypot(outer[i][0]-outer[i-1][0],outer[i][1]-outer[i-1][1]));return t=>{const s=t*L[L.length-1];let i=1;while(i<L.length-1&&L[i]<s)i++;const f=clamp((s-L[i-1])/((L[i]-L[i-1])||1));return outer[i-1].map((v,k)=>v+(outer[i][k]-v)*f)}})()
 const T=Array.from({length:90},(_,i)=>i/89),ws=[0,.015,.05,.12,.22,.34,.46,.58,.70,.80,.88,.94,.975,1],nz=ctx.noise,sd=ctx.rnd('sailor')()*20
 for(const s of[1,-1]){const at=(t,w,h)=>{const p=inner(t),q=oAt(Math.pow(t,.92)),l=Math.hypot(q[0]-p[0],q[1]-p[1]);return ch(s*mix(p[0],q[0],w),mix(p[1],q[1],w),h+.018*(nz(t*7+sd,w*2+s)-.5)*w)}
  const rows=clearRows(N,ws.map(w=>T.map(t=>at(t,w,.030+.028*K*Math.pow(1-w,5)*smooth(0,.25,t)))),.024);const[a,b]=cloth(N,rows,mat,.016);put({thick:a,thin:b})
  // tapes run parallel to the outer edge
  const O=T.map(t=>oAt(Math.pow(t,.92))),nrm=O.map((_,i)=>{const p=O[Math.max(0,i-1)],q=O[Math.min(O.length-1,i+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[(q[1]-p[1])/l,-(q[0]-p[0])/l]}),sg=nrm[20][0]*(0-O[20][0])+nrm[20][1]*(R0*.2-O[20][1])>0?1:-1
  // They are sewn on the collar itself: each point is looked up on its surface, so that they rise and fall with every fold.
  const on=(i,d,h)=>{const p=inner(T[i]),q=O[i],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,c=Math.max(.45,Math.abs(((q[0]-p[0])*nrm[i][0]+(q[1]-p[1])*nrm[i][1])/l)),w=clamp(1-d/c/l,.02,1);let k=1;while(k<ws.length-1&&ws[k]<w)k++;const f=(w-ws[k-1])/(ws[k]-ws[k-1]),P=lerp(rows[k-1][i],rows[k][i],f),e=sub(rows[k][i],rows[k-1][i]),g=sub(rows[k][Math.min(T.length-1,i+1)],rows[k][Math.max(0,i-1)]);let n=unit(cross(e,g));if(dot(n,sub(P,[N.c[0],tab(N.seam,0)-1.4*K,N.c[2]]))<0)n=mul(n,-1);return add(P,n,h)}
  for(let k=0;k<nT;k++){const d0=(.085+k*.075)*K,tw=.034*K;const R=[0,.33,.67,1].map((f,fi)=>O.map((_,i)=>on(i,(d0+tw*f)*smooth(0,.05,T[i]),.013+(fi%3?.005:0))));const[c]=cloth(N,R,tapeMat,0);put({thick:c})}}
 if(tie){const tm=ctx.fabric(o.tie?.name||(typeof o.tie==='object'&&o.tie.name)||'black-silk',{col:(o.tie&&o.tie.col)||'#1f1c1d',id:24}),yV=(()=>{const p=ch(0,vz-.02,0);return p[1]})(),B=bench(N,yV,{}),r=ctx.rnd('silk'),z=.045,kn=lump(B,12,v=>{const e=Math.sin(Math.PI*clamp(v*.9+.05));return{x:0,y:(.5-v)*.24*K,z:z+.03,w:.115*K*(.7+.35*e),d:.07*K*(.35+.65*e)}},tm,{crease:(v,q)=>Math.sin(q)>0?-.008*Math.exp(-(((Math.cos(q)-.2)/.13)**2))-.006*Math.exp(-(((Math.cos(q)+.45)/.11)**2)):0})
  for(const s of[1,-1]){const q=s*(.13+r()*.14),l=(.95+r()*.2)*K;const[a,b]=strip(N,B,{path:f=>[s*.03+Math.sin(q)*l*f,-.09*K-Math.cos(q)*l*f],width:f=>mix(.06,.155,smooth(0,.5,f))*K,L:l,z0:z+.02+(s>0?.03:0),lift:s>0?.075:.035,pleat:.020*K,folds:1.8,mat:tm,t:.008,seed:r()*5,tip:'slant',flutter:.03});put({thick:a,thin:b})}put({thick:kn,thin:kn})}
 ctx.solid=local;return{meshes,solid,info:{V,W}}}
SI.wear.neck_sailor_collar.layer=50

/* ------------------------------------------------------------------ kerchief over the shoulders
   A square folded to a triangle: the long folded side lies round the neck, the corner behind on the back, the two ends come forward.
   Half the pattern is drawn, t 0 at the nape to 1 at the end in front, w 0 at the neck to 1 at the outer edge; then real cloth is let fall into it. */
// How the ends are held. From 1760 to 1820 they were mostly crossed and pinned, or tucked into the bodice; a knot in front was the exception.
const kerchiefWay=(o,ctx)=>{const w=['tucked','crossed','knotted','pinned','hanging'].includes(o.arrange)?o.arrange:'tucked';if(w!=='knotted'||ctx.year<1760||ctx.year>1820)return w;const q=ctx.rnd('kerchief way')();return q<.72?'crossed':q<.86&&(ctx.spec.wear||[]).some(v=>/^chest_(gown|laced)/.test(v.id))?'tucked':'knotted'}
// Lay one sheet over another: its points are brought in front of the other, and their neighbours follow.
function layOver(N,rows,mesh,gap){const at=bridged(depthMap(N,[mesh]),3),{c,ri,fr}=N,R=rows.length,C=rows[0].length;let L=rows.map(r=>r.map(p=>{const q=sub(p,c),x=dot(q,ri),h=at(x,p[1])+gap-dot(q,fr);return h>0&&h<.4?h:0}));const need=L
 for(let k=0;k<4;k++)L=L.map((r,i)=>r.map((v,j)=>Math.max(need[i][j],(L[Math.max(0,i-1)][j]+L[Math.min(R-1,i+1)][j]+r[Math.max(0,j-1)]+r[Math.min(C-1,j+1)]+2*v)/6)))
 return rows.map((r,i)=>r.map((p,j)=>L[i][j]>1e-4?add(p,fr,L[i][j]):p))}
/* The edge of the shift, a frill or lace sewn along the neckline, lies under a kerchief that is tucked in: near the neck it is taken away. */
function coverFrill(N,E){if(!E)return;const{c,K}=N,low=Math.min(...E.y)-.25*K;for(const[k,o]of Object.entries(N.ctx.parts||{})){if(!/^chest_/.test(k))continue;for(const m of(Array.isArray(o)?o:o.meshes||[]).flat()){if(!m?.idx||!trimming(m))continue;const hid=i=>m.p[i*3+1]>low&&Math.hypot(m.p[i*3]-c[0],m.p[i*3+2]-c[2])<1.8*K,q=[];for(let t=0;t<m.idx.length;t+=3)if(!hid(m.idx[t]))q.push(m.idx[t],m.idx[t+1],m.idx[t+2]);if(q.length<m.idx.length)m.idx=new m.idx.constructor(q)}}}
/* Take away the part of one sheet that lies hidden behind another, seen from the front, further in than the margin. */
function underCut(N,m,top,margin){const A=depthMap(N,[top]),d=inside(A),{c,ri,fr}=N,cut=i=>{const p=[m.p[i*3]-c[0],m.p[i*3+1],m.p[i*3+2]-c[2]];if(p[0]*fr[0]+p[2]*fr[2]<0)return false;const x=Math.round((p[0]*ri[0]+p[2]*ri[2]-A.x0)/A.s),y=Math.round((p[1]-A.y0)/A.s);return x>0&&y>0&&x<A.W-1&&y<A.Hh-1&&d[y*A.W+x]*A.s>margin},q=[]
 for(let t=0;t<m.idx.length;t+=3)if(!(cut(m.idx[t])&&cut(m.idx[t+1])&&cut(m.idx[t+2])))q.push(m.idx[t],m.idx[t+1],m.idx[t+2]);m.idx=new m.idx.constructor(q)}
/* The bows down the front of a jacket. A kerchief hangs over them: while it is laid they are out of the way, and afterwards only those come back
   that lie whole below its ends. away(): takes them off. back(meshes): puts the free ones on again. */
function frontBows(N){const L=[];for(const o of Object.values(N.ctx.parts||{}))for(const m of(Array.isArray(o)?o:o.meshes||[]).flat())if(m?.bow)L.push({m,p:m.p,idx:m.idx});const none=new Uint32Array(0);
 return{any:L.length>0,away:()=>{for(const q of L)q.m.idx=none},back:meshes=>{let low=1e9;const{c,ri,fr,K}=N;for(const m of meshes)for(let i=0;i<m.p.length;i+=3){const x=m.p[i]-c[0],z=m.p[i+2]-c[2];if(Math.abs(x*ri[0]+z*ri[2])<.42*K&&x*fr[0]+z*fr[2]>.3*K)low=Math.min(low,m.p[i+1])}
  const top={};for(const q of L){let y=-1e9;for(let i=1;i<q.p.length;i+=3)y=Math.max(y,q.p[i]);top[q.m.bow]=Math.max(top[q.m.bow]??-1e9,y)}for(const q of L)if(top[q.m.bow]<low-.02*K)q.m.idx=q.idx}}}
SI.wear.neck_shoulder_kerchief=(ctx,o)=>{
 const N=neckOf(ctx),K=N.K,cm=v=>v*CM*K,y=ctx.year,arr=kerchiefWay(o,ctx),cover=clamp(num(o.shoulder,.6)),nf=Math.round(clamp(num(o.folds,3),1,3)),skinV=cm(clamp(num(o.skin_v_cm,2),0,8))*(ctx.child?.4:1),fringe=cm(clamp(num(o.fringe_cm,0),0,14)),border=cm(clamp(num(o.border_cm,0),0,14)),sheer=clamp(num(o.sheer,0)),r=ctx.rnd('kerchief'),nz=ctx.noise,sd=r()*30,meshes=[],solid=[],strands=[]
 const c={...(o.cloth||{})},nm=c.name||(sheer>.08?'lawn':y<1800?'linen':'neckerchief');delete c.name;const mat=ctx.fabric(nm,{...(nm==='linen'?{col:'#dfd6c3'}:{}),...c,...(sheer>.08?{sheer:sheer>.38?.5:.25}:{}),id:23})
 const sc=clamp(ctx.scale/K,.85,1.15),W=mix(.95,1.75,cover)*K*sc,R0=.60*K,tk=arr==='tucked'?tuckedIn(N):null,ch=chartOf(N,3.9*K,{look:.16,gap:.018,rise:.10,flare:.35,...(tk?{solid:tk.solid}:{})}),edge_=(()=>{let d=0;if(tk?.E)while(d<2.6*K&&ch.hg.y(0,d)>tk.E.y[0])d+=.04;return d})(),// how far down the edge of the bodice is in front
  // tucked in, it closes well above that edge
  M=edge_?Math.min(R0+skinV+.10*K,Math.max(R0+.05*K,R0+edge_-.32*K)):R0+skinV+.10*K,far=R0+(arr==='hanging'?2.75:1.55)*K,Zk=M+(.50+.22*r())*K
 // A dress that closes at the throat leaves no room to tuck anything in: there the kerchief lies over it, with the ends crossed.
 if(tk?.E&&edge_<.36*K)return SI.wear.neck_shoulder_kerchief(ctx,{...o,arrange:'crossed'})
 const bows=tk?null:frontBows(N);bows?.away()
 // Edges of the left half on the flat pattern: round the nape the same for all, then as the ends are held.
 const back=[[0,-R0*.98],[R0*.72,-R0*.68],[R0*.99,.05],[R0*.82,R0*.62]],shoulder=[[0,-(R0+1.7*K)],[W*.75,-(R0+.75*K)],[W*1.05,-.25*K],[W,.42*K]],taut=(f,b)=>[mix(W,.12*K,f)+b*K,mix(.42*K,Zk+.07*K,f)+b*K*.6]
 const F={crossed:s=>{const x=(s>0?-.86:-.70)*K,z=M+(s>0?1.42:1.62)*K;return[[[.27*K,mix(R0,M,.45)],[0,M],[x*.52,mix(M,z,.50)],[x,z]],[[W*.80,R0+.52*K],[W*.52,R0+1.05*K],[.12*K,mix(M,z,.90)],[x+.03*K,z+.03*K]]]},
  tucked:()=>{const z=Math.max(M+1.25*K,R0+edge_+.45*K);return[[[.27*K,mix(R0,M,.45)],[0,M],[-.24*K,mix(M,z,.48)],[-.44*K,z]],[[W*.96,R0+.50*K],[W*.92,R0+1.10*K],[W*.80,mix(R0+1.1*K,z+.6*K,.55)],[.45*K,z+.6*K]]]},
  knotted:()=>[[[.34*K,mix(.37*K,Zk,.32)],[.17*K,mix(.37*K,Zk,.66)],[.05*K,mix(.37*K,Zk,.92)],[.01*K,Zk]],[taut(.30,.05),taut(.60,.06),taut(.86,.03),taut(1,0)]],
  pinned:()=>[[[.27*K,mix(R0,M,.45)],[0,M],[-.03*K,mix(M,far,.5)],[-.01*K,far]],[[W*.80,R0+.42*K],[W*.60,R0+.85*K],[.50*K,R0+1.25*K],[.40*K,far]]],
  hanging:()=>[[[.25*K,mix(R0,M,.55)],[.13*K,M+.50*K],[.12*K,mix(M,far,.6)],[.12*K,far]],[[W*.90,R0+.55*K],[.80*K,R0+1.30*K],[.66*K,mix(M,far,.72)],[.62*K,far]]]}[arr]
 /* The folds. The long side was folded over two or three times before the kerchief was put on: every fold is a layer that ends in a soft edge and lies on the next.
    section(t) gives the cloth across, from under the rolled edge at the neck to the hem: [share of the width, height]. */
 const places=[.17+.07*r(),.37+.09*r(),.62+.10*r()].slice(0,nf),thick=[.020+.010*r(),.016+.010*r(),.012+.008*r()].map(v=>v*K*(sheer>.08||tk?.75:1)),strong=[r(),r(),r()].map(v=>.55+.9*v)
 const section=(t,s,wide,flat=()=>0)=>{const q=Math.min(1,wide/(.95*K)),u=v=>v*K*q/wide,go=smooth(0,.16,t),conv=smooth(.42,.9,t),P=[],hem=border>.02&&!mat.square?Math.max(.16,1-border/wide-.06):.95,E=places.map((v,k)=>Math.min(hem/.95,1)*clamp(v+go*(.15*(nz(t*2.3+sd+k*9,s*4+k)-.5)+.03*s*(k-1)),.10+k*.17,.30+k*.27)),A=thick.slice(0,nf).map((v,k)=>smooth(.12,.50,hem)*v*mix(1,strong[k],go)*mix(.55,1,q)),sum=A.reduce((a,b)=>a+b,0),roll=.030*K*mix(.6,1,q),base=.006*K
  let h=base+sum;P.push([u(.07),h*.25],[u(.022),h*.35],[0,(h+roll)*.55],[u(.010),(h+roll)*.86],[u(.034),h+roll],[u(.075),h+roll*.72]);let from=u(.075)
  E.forEach((e,k)=>{const a=A[k],d=Math.min(u(.055),e*.4),n=6;for(let i=1;i<=n;i++){const f=i/n;P.push([mix(from,e-u(.012),f),h+(k?0:roll*.72*(1-smooth(0,.5,f)))+a*.55*Math.pow(Math.sin(Math.PI*Math.pow(f,1.6)),2)*mix(1,strong[k],go)])}
   // over the edge of the fold, back beneath it, and out again as the next layer
   // (where it is pressed flat under an edge the layers no longer lie back under each other: only the step stays)
   const g=flat(e),b=u(.004);P.push([e+b*(1+g*.2),h-a*.22],[e+b*mix(.5,2,g),h-a*.66],[mix(e-d,e+b*3,g),h-a*.92]);h-=a;from=mix(e-d,e+b*3,g)})
  const n=11;for(let i=1;i<=n;i++){const f=i/n;P.push([mix(from,1-u(.075),f),h])}P.push([1-u(.050),h],[1-u(.040),h-.004],[1-u(.030),h],[1,h])
  // Cloth on a body: slow swellings on the shoulder, and long soft folds that run together where the ends are held.
  return P.map(([w,z],j)=>{const o_=smooth(.05,.40,w)*(1-.5*smooth(.93,1,w)),far_=nz(w*2.3+t*.8+sd,t*2.6+s*7)-.5,long=nz(w*(6.5-1.5*t)+sd*2+s*3,t*1.3+s)-.5;return[w,z+o_*K*mix(.55,1,q)*(.050*far_*go+(.030+.055*conv)*long*(.35*go+.65*smooth(.15,.6,t))+.012)*(sheer>.08?.8:1)]})}
 const NS=68,halves=[];let lower=[];const low_=tk?.016:.006;// on the shift, clear of its seams and stitches
 // the sitter's right half first, the left one over it
 for(const s of[-1,1]){const[fi,fo]=F(s),I=curve([...back,...fi]),O=curve([...shoulder,...fo]);const lines=Array.from({length:NS+1},(_,i)=>[I(i/NS),O(i/NS)]),NB=26
  // First the cloth without its folds, brought clear of what is below or slipped under the bodice; the folds ride on that sheet, so that no layer can come through another.
  const sheet=lines.map(([p,q])=>Array.from({length:NB+1},(_,j)=>ch(s*mix(p[0],q[0],j/NB),mix(p[1],q[1],j/NB),low_)));let laid=sheet,deep=null
  if(tk&&halves.length)laid=layOver(N,laid,halves[0],.014);if(tk&&!tk.none){const q=tk.slip(laid,{gap:.010,along:'cols',rise:.045});laid=q.rows;deep=q.deep}else if(!tk)laid=clearRows(N,sheet,.024,{reach:4});if(!tk&&halves.length&&arr!=='hanging')laid=layOver(N,laid,halves[0],.014)
  const move=sheet.map((r,i)=>r.map((p,j)=>sub(laid[i][j],p))),at=(T,w)=>{const x=clamp(w,0,1)*NB,j=Math.min(NB-1,x|0);return[T[j],T[j+1],x-j]},dip=deep&&deep.map((r,i)=>r.map((_,j)=>{let m=0;for(let a=-2;a<=2;a++)for(let b=-1;b<=1;b++)m=Math.max(m,deep[clamp(i+a,0,NS)][clamp(j+b,0,NB)]*(1-.22*Math.abs(a)-.2*Math.abs(b)));return m}))
  // the folded edge at the neck runs calmly
  for(let n=0;n<3;n++)for(let j=0;j<4;j++){const q=move.map(r=>r[j]);for(let i=1;i<NS;i++)move[i][j]=lerp(q[i],lerp(q[i-1],q[i+1],.5),.6*(dip?1-smooth(0,.04,dip[i][j]):1))}
  // how near every place is to the edge it goes in under: 1 from there on
  const near=deep&&tk.E?sheet.map((r,i)=>r.map((p,j)=>{const x=dot(sub(p,N.c),N.ri),z=dot(sub(p,N.c),N.fr);return Math.max(smooth(0,.03,dip[i][j]),smooth(.42*K,.16*K,p[1]-tab(tk.E.y,Math.atan2(x,z))))})):null
  const deeps=[],high=[],folded=lines.map(([p,q],i)=>{const t=i/NS,wide=Math.max(.05*K,Math.hypot(q[0]-p[0],q[1]-p[1])),tip=arr==='crossed'?1-.5*smooth(.86,1,t):1,dd=[];const S_=section(t,s,wide,near?w=>{const[a,b,f]=at(near[i],w);return mix(a,b,f)}:undefined);high.push(S_.map(q=>q[1]));const R=S_.map(([w,h])=>{let k=1;if(deep){const[a,b,f]=at(deep[i],w),[a2,b2]=at(dip[i],w);dd.push(mix(a,b,f));k=(1-.48*smooth(.0,.05,mix(a2,b2,f)))*(1-.85*smooth(-.004,.026,dd[dd.length-1]))}const[a,b,f]=at(move[i],w);return add(ch(s*mix(p[0],q[0],w),mix(p[1],q[1],w),low_+h*tip*k),lerp(a,b,f))});deeps.push(dd);return R}),peak=high.map(q=>Math.max(...q)),rows=deep&&tk.press?tk.press(folded,(i,j)=>Math.min(.018,(peak[i]-high[i][j])*.45)+(halves.length?0:.008)):folded;if(deep)deep=deeps
  const NW=rows[0].length-1
  // A sewn border is its own cloth: the sheet is divided where it begins, so that folds run through both.
  let main=rows,edgeRows=null;const sq=mat.square;if(border>.02&&!sq){main=[];edgeRows=[];const Ls=rows.map(R=>{const L=[0];for(let j=NW;j>0;j--)L.push(L[L.length-1]+len(sub(R[j],R[j-1])));return L});let bs=Ls.map(L=>Math.min(border,L[NW]*.55));for(let n=0;n<4;n++)bs=bs.map((v,i)=>Math.min(v,(bs[Math.max(0,i-1)]+v+bs[Math.min(NS,i+1)])/3));for(const[i,R]of rows.entries()){const L=Ls[i],b=bs[i],pt=e=>{let k=1;while(k<NW&&L[k]<e)k++;return lerp(R[NW-k+1],R[NW-k],clamp((e-L[k-1])/((L[k]-L[k-1])||1)))},B=pt(b);main.push(R.map((p,j)=>L[NW-j]>b?p:B));edgeRows.push(R.map((p,j)=>L[NW-j]<b?p:B))}}
  let[m]=cloth(N,main,mat,0,{keep:true})
  if(sq){const W1=NW+1;// place the square: the corner behind, the border along the outer edge
   let along=0;for(let i=0;i<=NS;i++){if(i)along+=len(sub(rows[i][NW],rows[i-1][NW]));let e=0;for(let j=NW;j>=0;j--){if(j<NW)e+=len(sub(rows[i][j],rows[i][j+1]));const u=Math.min(sq-.05,.12+along),v=.012+Math.min(sq*.9,e);m.uv[(i*W1+j)*2]=s>0?u:v;m.uv[(i*W1+j)*2+1]=s>0?v:u}}SI.squareUV(m,mat)}
  if(deep)m=trimTo(m,deep,.18*K);halves.push(m);meshes.push(SI.thicken(m,tk?.005:.008));solid.push(m)
  const edge=rows.map(R=>R[NW]);
  if(edgeRows){const bm=ctx.fabric(o.trim?.name||(y>1850?'black-silk':'ribbon'),{...(o.trim||{}),name:undefined,col:o.trim?.col||'#2b2725',id:24});let[b]=cloth(N,edgeRows,bm,0,{keep:true});if(deep)b=trimTo(b,deep.map(d=>edgeRows[0].map(()=>d[NW])),.18*K);meshes.push(SI.thicken(b,.011));solid.push(b)}
  if(fringe>.02&&SI.fringe){const E=resample(edge.slice(Math.floor(NS*.12)),90);strands.push(SI.fringe(ctx,E,{len:fringe,col:o.trim?.col||'#2c2923',seed:ctx.seed+s,kind:'silk',every:.045}))}
  if(s<0)lower=meshes.slice()}
 // Where the ends cross, pressed flat under the edge of the bodice, the lower half stops a little way in under the upper one: it cannot come up through it.
 if(tk&&!tk.none&&halves.length>1)for(const m of lower)underCut(N,m,halves[1],.07*K)
 // how the ends are held
 if(arr==='pinned'||arr==='hanging'){const p=chestAt(N,0,ch(0,M,0)[1]-.03*K,.10*K),m=SI.button(p,N.fr,.035*K,.7,ctx.fabric(o.metal?.name||'silver',{...(o.metal||{}),name:undefined,id:26}));meshes.push(m)}
 // the head of a brass pin where the ends cross
 if(arr==='crossed'){const q=ch(.02*K,M+.34*K,0),x=dot(sub(q,N.c),N.ri),z=bridged(depthMap(N,halves),1)(x,q[1]);if(z>-5){const m=SI.button(add(add([N.c[0],q[1],N.c[2]],N.ri,x),N.fr,z+.010),N.fr,.016*K,.8,ctx.fabric('brass',{id:26}));meshes.push(m)}}
 if(tk)coverFrill(N,tk.E)
 if(arr==='knotted'){const p=ch(0,Zk+.02*K,0),B2=bench(N,p[1],{}),z=.055*K,k=lump(B2,14,v=>{const e=Math.sin(Math.PI*clamp(v*.9+.05));return{x:(v-.5)*.07*K,y:(.5-v)*.24*K,z,w:.135*K*(.70+.36*e),d:.075*K*(.35+.65*e),ty:.35}},mat,{crease:(v,q)=>Math.sin(q)>0?-.012*K*Math.exp(-(((Math.cos(q)-.3+.6*v)/.13)**2))-.008*K*Math.exp(-(((Math.cos(q)+.45-.3*v)/.11)**2)):0})
  // The two ends are corners of the square: they widen from the knot, run out in a point and hang as they like.
  for(const s of[1,-1]){const q=s>0?.30+r()*.30:-(.08+r()*.26),l=(s>0?.85+r()*.35:1.10+r()*.45)*K*(bows?.any?.62:1)/* shorter over a row of bows, so that some are still seen */,bend=.25+.35*r(),wide=(.17+.06*r())*K,[a,b]=strip(N,B2,{path:f=>[s*.05*K+Math.sin(q)*l*f*(1-bend*f),-.05*K-Math.cos(q*(1-bend*.6*f))*l*f],width:f=>mix(.055*K,wide,smooth(0,.50,f))*(f<.5?1:1-.97*(f-.5)/.5),L:l,z0:z+(s>0?.02:0),lift:s>0?.060*K:.030*K,pleat:.030*K,folds:1.6,mat,t:.009,seed:r()*6,flutter:.035,hide:-.10*K});if(mat.square)SI.squareUV(a,mat);meshes.push(a);solid.push(b)}meshes.push(k);solid.push(k)}
 bows?.back(meshes)
 return{meshes,strands,solid,held:arr}}
// Always put on last: tucked in, it is slipped under the edge of the bodice or the jacket that is there already.
SI.wear.neck_shoulder_kerchief.layer=(o,ctx)=>kerchiefWay(o,ctx)==='tucked'?45.5:50
SI.neck={/* for ribbons and ends that hang over the neckwear: (p, gap) -> how far the point p must come forward to lie on it */
 over:ctx=>{const N=neckOf(ctx),m=relief(N,NOSKIP);return(p,gap)=>dot(sub(m.over(p,gap),p),N.fr)},neckOf,hang,cloth,stand,fallOf,tab,round,soften}
}
