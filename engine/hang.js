/* A SHIRT AS IT WAS CUT. The shell of a garment (SI.shell) follows the skin, and a cloth with the measures of the skin has nothing to fold. Here it gets the measures of its cut instead: the trunk is a straight tube, as wide at the
   waist as at the chest, and the sleeve was sewn in for an arm that is held away from the body. Then the arm hangs down, and the cloth finds its own place: it is drawn over the corner of the shoulder, hangs free below the breast
   and the belly, and what the cut has too much gathers in front of the arm and runs from there over the chest.

     SI.hung(ctx, m, {lift, girth, sleeve, gap, stiff}) -> m     m: one net over trunk and arms, with rest coordinates, close to the body. lift: degrees between the sleeve as it was sewn and the arm as it hangs; girth, sleeve: how much wider than
                                                                 the body, dm all round; gap: how far off what is under it, dm; held: from the elbow down the sleeve stays as it is; stiff: how it resists being folded, .02 thin jersey .. .2 heavy wool

   How: the shell is laid on the cut (Y), and in two rounds, a coarse one and a finer one, a cloth of points at equal distances is let go from there. The fine net goes along with it. */
{const{clamp,mix,smooth}=SI
/* Every place of the shell on the cut. hull: how far out the tube of the trunk reaches, in 64 directions; A: the middle of the tube, where its top begins and ends, room round the arm, size, and of both arms shoulder and direction */
const onCut=SI.loop('hangCut',{p:'f32',R:'f32',hull:'f64',A:'f64',N:'int',Y:'f64 out',w:'f64 out'},(p,R,hull,A,N,Y,w)=>{const cx=A[0],cz=A[1],yS=A[2],yC=A[3],g=A[4],sleeve=A[5],K=A[6]
 for(let i=0;i<N;i++){const o=i*3,rx=R[o],ry=R[o+1],s=smooth(-.30,.35,Math.abs(rx)-1.45-Math.max(0,ry-4.6)*.30-Math.max(0,4.4-ry)*.45),f=smooth(yS-.15*K,yC,p[o+1])*(1-s);let x=p[o],y=p[o+1],z=p[o+2];w[i]=s
  if(f>0){const X=x-cx,Z=z-cz,a=(Math.atan2(Z,X)/6.283185307+1)*64,k=Math.floor(a)|0,t=a-k,r=mix(hull[k%64],hull[(k+1)%64],t)+g,l=Math.max(1e-6,Math.sqrt(X*X+Z*Z));x=mix(x,cx+X/l*r,f);z=mix(z,cz+Z/l*r,f)}
  if(s>0){const b=rx>0?8:14,X=p[o]-A[b],Q=p[o+1]-A[b+1],Z=p[o+2]-A[b+2],h=X*A[b+3]+Q*A[b+4]+Z*A[b+5],k=sleeve*smooth(.3,1.2,h/K)*s;x+=(X-A[b+3]*h)*k;y+=(Q-A[b+4]*h)*k;z+=(Z-A[b+5]*h)*k}
  Y[o]=x;Y[o+1]=y;Y[o+2]=z}return 0})
/* The small bumps of the skin leave no print on it, and where the skin turns under (below a breast, a belly) the rows are spread again. */
const even=SI.loop('hangEven',{Y:'f64 inout',at:'i32',to:'i32',edge:'u8',N:'int',top:'num',times:'int'},(Y,at,to,edge,N,top,times)=>{for(let t=0;t<times;t++)for(let i=0;i<N;i++){const o=i*3,c=at[i+1]-at[i];if(edge[i]>0||c<1||Y[o+1]>top)continue;let a=0,b=0,d=0;for(let k=at[i];k<at[i+1];k++){const u=to[k]*3;a+=Y[u];b+=Y[u+1];d+=Y[u+2]}Y[o]+=(a/c-Y[o])*.7;Y[o+1]+=(b/c-Y[o+1])*.7;Y[o+2]+=(d/c-Y[o+2])*.7}return 0})
/* Points at equal distances: all that lie in one cell, as the cut lies with its sleeves held out, are one. C: for each of them where it lies on the cut (3), how far it has come (3), on the standard body (3), sleeve, side, how many. -> how many points */
const cells=SI.loop('hangCells',{Y:'f64',q:'f64',R:'f32',w:'f64',A:'f64',size:'num',N:'int',H:'int',key:'i32 room',who:'i32 raw',id:'i32 out',C:'f64 out'},(Y,q,R,w,A,size,N,H,key,who,id,C)=>{let n=0
 for(let i=0;i<N;i++){const o=i*3;let x=Y[o],y=Y[o+1];if(w[i]>0){const b=R[o]>0?8:14,a=A[7]*w[i]*(R[o]>0?1:-1),c=Math.cos(a),d=Math.sin(a),X=x-A[b],Z=y-A[b+1];x=A[b]+X*c-Z*d;y=A[b+1]+X*d+Z*c}
  const k=(Math.round(x/size)+512|0)*1048576+(Math.round(y/size)+512|0)*1024+(Math.round(Y[o+2]/size)+512|0)+1;let h=(Math.imul(k,-1640531535)>>>12)%H;while(key[h]!==0&&key[h]!==k)h=(h+1)%H
  if(key[h]===0){key[h]=k;who[h]=n;for(let e=0;e<12;e++)C[n*12+e]=0;n++}const j=who[h],c=j*12;id[i]=j;for(let e=0;e<3;e++){C[c+e]+=Y[o+e];C[c+3+e]+=q[o+e];C[c+6+e]+=R[o+e]}C[c+9]+=w[i];C[c+11]+=1}
 for(let j=0;j<n;j++)for(let e=0;e<10;e++)C[j*12+e]/=C[j*12+11];return n})
/* Its edges, each once, with the points across from it on both sides. -> how many */
const edges=SI.loop('hangEdges',{X:'u32',id:'i32',T:'int',H:'int',n:'int',key:'i32 room',who:'i32 raw',E:'i32 out'},(X,id,T,H,n,key,who,E)=>{let m=0
 for(let t=0;t<T;t+=3){const q=[0,0,0];q[0]=id[X[t]];q[1]=id[X[t+1]];q[2]=id[X[t+2]];if(q[0]===q[1]||q[1]===q[2]||q[0]===q[2])continue;for(let e=0;e<3;e++){const a=Math.min(q[e],q[(e+1)%3]),b=Math.max(q[e],q[(e+1)%3]),o=q[(e+2)%3],k=a*n+b+1;let h=(Math.imul(k,-1640531535)>>>12)%H;while(key[h]!==0&&key[h]!==k)h=(h+1)%H
   if(key[h]===0){key[h]=k;who[h]=m;E[m*4]=a;E[m*4+1]=b;E[m*4+2]=o;E[m*4+3]=-1;m++}else{const u=who[h]*4;if(E[u+2]!==o&&E[u+3]<0)E[u+3]=o}}}return m})
/* Put independent threads beside each other so several lengths can be worked out at once.
   At either end a thread comes after every earlier one that moved the point. Reading the list backwards preserves that order in reverse too.
   A negative second end marks a bend across the seam. */
const ordered=SI.loop('hangOrder',{ab:'i32',L:'f64',M:'int',last:'i32 room',level:'i32 raw',at:'i32 room',ends:'i32 out',lengths:'f64 out'},(ab,L,M,last,level,at,ends,lengths)=>{
 let high=0
 for(let i=0;i<M;i++){const a=ab[i*2],q=ab[i*2+1],b=q<0?-1-q:q,j=Math.max(last[a],last[b]);last[a]=j+1;last[b]=j+1;level[i]=j;at[j+1]+=1;high=Math.max(high,j)}
 for(let i=1;i<=high;i++)at[i]+=at[i-1]
 for(let i=0;i<M;i++){const j=level[i],k=at[j];at[j]+=1;ends[k*2]=ab[i*2];ends[k*2+1]=ab[i*2+1];lengths[k]=L[i]}return 0})
/* The cloth is let go. Z: where it starts, L: how long each thread is, F: how firmly a point is held, S: all that is under it, B: the same without the arms, for what hangs round the trunk knows nothing of the arm beside it */
const fall=SI.loop('hangFall',{S:'solid',B:'solid',O:'f64 inout',Q:'f64',ab:'i32',L:'f64',arm:'f64',F:'f64',n:'int',M:'int',steps:'int',rounds:'int',g:'num',gap:'num',stiff:'num',V:'f64 room',P:'f64 raw'},(S,B,O,Q,ab,L,arm,F,n,M,steps,rounds,g,gap,stiff,V,P)=>{for(let t=0;t<steps;t++){for(let i=0;i<n*3;i++){P[i]=O[i];O[i]+=V[i]*.95}for(let i=0;i<n;i++)O[i*3+1]-=g*(1-F[i])
  for(let r=0;r<rounds;r++){for(let z=0;z<M;z++){const i=r%2===1?M-1-z:z,a=ab[i*2]*3,b0=ab[i*2+1],soft=b0<0,b=(soft?-1-b0:b0)*3,x=O[a]-O[b],y=O[a+1]-O[b+1],w=O[a+2]-O[b+2],l=Math.max(1e-6,Math.sqrt(x*x+y*y+w*w)),d=l-L[i],f=(soft?(d<0?stiff:.02):d>0?.9:.3)*d/l*.5;O[a]-=x*f;O[a+1]-=y*f;O[a+2]-=w*f;O[b]+=x*f;O[b+1]+=y*f;O[b+2]+=w*f}
   for(let i=0;i<n;i++){const o=i*3;if(F[i]>0)for(let e=0;e<3;e++)O[o+e]+=(Q[o+e]-O[o+e])*F[i]
    if(arm[i]<.35){const d=B.at(O[o],O[o+1],O[o+2]);if(d<gap){const u=B.out(O[o],O[o+1],O[o+2]),k=Math.min(gap-d,.12);for(let e=0;e<3;e++){O[o+e]+=u[e]*k;O[o+e]+=(P[o+e]+u[e]*k-O[o+e])*.12}}}
    else{const d=S.at(O[o],O[o+1],O[o+2]);if(d<gap){const u=S.out(O[o],O[o+1],O[o+2]),k=Math.min(gap-d,.12);for(let e=0;e<3;e++){O[o+e]+=u[e]*k;O[o+e]+=(P[o+e]+u[e]*k-O[o+e])*.12}}}}}
  for(let i=0;i<n*3;i++)V[i]=clamp(O[i]-P[i],-.08,.08)}return 0})
/* The fine net goes along: every place with the points round its own one, by how near they are on the cut. D: how far each point has come from there */
const along=SI.loop('hangAlong',{Y:'f64',Z:'f64',D:'f64',id:'i32',at:'i32',to:'i32',N:'int',n:'int',q:'f64 out',wide:'f64 raw',seen:'i32 raw'},(Y,Z,D,id,at,to,N,n,q,wide,seen)=>{for(let j=0;j<n;j++){let s=0;for(let k=at[j];k<at[j+1];k++){const c=to[k]*3,x=Z[c]-Z[j*3],y=Z[c+1]-Z[j*3+1],z=Z[c+2]-Z[j*3+2];s+=Math.sqrt(x*x+y*y+z*z)}wide[j]=at[j+1]>at[j]?s/(at[j+1]-at[j]):.1;seen[j]=-1}
 for(let i=0;i<N;i++){const j=id[i],o=i*3;let r=wide[j],c=1;for(let k=at[j];k<at[j+1];k++){r+=wide[to[k]];c++}r=4*(r/c)*(r/c);let W=0,x=0,y=0,z=0;
  for(let k=at[j]-1;k<at[j+1];k++){const a=k<at[j]?j:to[k];for(let e=at[a];e<at[a+1];e++){const b=to[e];if(seen[b]===i)continue;seen[b]=i;const u=b*3,dx=Z[u]-Y[o],dy=Z[u+1]-Y[o+1],dz=Z[u+2]-Y[o+2],v=Math.max(0,1-(dx*dx+dy*dy+dz*dz)/r),h=v*v*v+1e-7;W+=h;x+=h*D[u];y+=h*D[u+1];z+=h*D[u+2]}}
  if(W<=0){W=1;x=D[j*3];y=D[j*3+1];z=D[j*3+2]}q[o]=Y[o]+x/W;q[o+1]=Y[o+1]+y/W;q[o+2]=Y[o+2]+z/W}return 0})
/* What is under it, without the arms. */
const trunk=SI.loop('hangTrunk',{R:'f32',p:'f32',n:'f32',P:'f32 raw',M:'f32 raw'},(R,p,n,P,M)=>{let j=0
 for(let i=0;i<R.length;i+=3){const y=R[i+1];if(Math.abs(R[i])-1.45-Math.max(0,y-4.6)*.30-Math.max(0,4.4-y)*.45<-.05)for(let k=0;k<3;k++){P[j]=p[i+k];M[j]=n[i+k];j++}}return j})
const trunkOf=ctx=>{const parts=[ctx.shift,ctx.fig].filter(m=>m?.rest),size=parts.reduce((s,m)=>s+m.rest.length,0),P=new Float32Array(size),M=new Float32Array(size);let at=0
 for(const m of parts){const l=m.rest.length,n=trunk(m.rest,m.p,m.outward||m.n||SI.meshNormals(m),l,l);P.set(trunk.take('P',n),at);M.set(trunk.take('M',n),at);at+=n}
 const p=P.subarray(0,at),S=SI.solidOf({p,n:M.subarray(0,at),joints:ctx.fig.joints});return{S,skin:p}}
/* Project only the samples between chest and hem, once each, onto the directions of the cut. */
const width=SI.loop('hangWidth',{skin:'f32',low:'num',high:'num',cx:'num',cz:'num',rad:'f64 inout',X:'f64 raw',Z:'f64 raw'},(skin,low,high,cx,cz,rad,X,Z)=>{
 for(let a=0;a<rad.length;a++){X[a]=Math.cos(a/rad.length*6.28318);Z[a]=Math.sin(a/rad.length*6.28318)}
 for(let i=0;i<skin.length;i+=9)if(skin[i+1]<high&&skin[i+1]>low){const x=skin[i]-cx,z=skin[i+2]-cz;for(let a=0;a<rad.length;a++)rad[a]=Math.max(rad[a],x*X[a]+z*Z[a])}return 0})
SI.hung=(ctx,m,{lift=45,girth=.9,sleeve=.5,stiff=.06,gap=.035,held=false}={})=>{const R=m.rest,p=m.p,N=p.length/3,J=ctx.fig.joints,K=ctx.scale||1,X=m.idx,{S:body,skin}=trunkOf(ctx)
 /* the tube of the trunk: one section from the chest to the hem, as far out all round as anything of the trunk there, and nowhere hollow */
 const yS=(J['l-shoulder'][1]+J['r-shoulder'][1])/2,yC=yS-1.05*K,AN=64,rad=new Float64Array(AN),hull=new Float64Array(AN);let x0=9,x1=-9,z0=9,z1=-9,low=99;for(let i=1;i<p.length;i+=3)if(p[i]<low)low=p[i];for(let i=0;i<skin.length;i+=3)if(Math.abs(skin[i+1]-yC)<.3*K){x0=Math.min(x0,skin[i]);x1=Math.max(x1,skin[i]);z0=Math.min(z0,skin[i+2]);z1=Math.max(z1,skin[i+2])}const cx=(x0+x1)/2,cz=(z0+z1)/2
 width(skin,low,yC+.55*K,cx,cz,rad,AN,AN);for(let a=0;a<AN;a++){let r=9;for(let b=0;b<AN;b++){const c=Math.cos((a-b)/AN*6.28318);if(c>.15)r=Math.min(r,rad[b]/c)}hull[a]=r}
 const A=new Float64Array(20);A.set([cx,cz,yS,yC,girth/6.283*K,sleeve/3.4,K,lift*Math.PI/180]);['l','r'].forEach((s,b)=>{const O=J[s+'-shoulder'],L=J[s+'-elbow'],u=[0,1,2].map(e=>L[e]-O[e]),l=Math.hypot(...u);A.set([...O,...u.map(v=>v/l)],8+b*6)})
 const Y=new Float64Array(N*3),w=new Float64Array(N);onCut(p,R,hull,A,N,Y,w)
 const near=SI.around(X,N),edge=new Uint8Array(N),by=Int32Array.from(near.at),be=Int32Array.from(near.to);for(const v of SI.openEdges(X,N))edge[v]=1;even(Y,by,be,edge,N,yS+.45*K,16)
 let q=Y.slice();for(const[size,steps,rounds]of[[.24,54,8],[.12,10,7]]){const sz=size*K,H=1<<Math.ceil(Math.log2(N*.6)),id=new Int32Array(N),C=new Float64Array(N*12),n=cells(Y,q,R,w,A,sz,N,H,H,H,id,C),E=new Int32Array(n*16),me=edges(X,id,X.length,H*2,n,H*2,H*2,E)
  const Z=new Float64Array(n*3),O=new Float64Array(n*3),arm=new Float64Array(n),F=new Float64Array(n),T=new Float64Array(n*3);for(let j=0;j<n;j++){const c=j*12,o=j*3,a=arm[j]=C[c+9];for(let e=0;e<3;e++){Z[o+e]=T[o+e]=C[c+e];O[o+e]=C[c+3+e]}if(a>0){const b=C[c+6]>0?8:14,v=A[7]*a*(b===8?1:-1),x=Z[o]-A[b],y=Z[o+1]-A[b+1];T[o]=A[b]+x*Math.cos(v)-y*Math.sin(v);T[o+1]=A[b+1]+x*Math.sin(v)+y*Math.cos(v)}F[j]=smooth(5.95,6.1,C[c+7]);if(held&&a>.5)/* the forearms of a whole body are in no solid */F[j]=Math.max(F[j],smooth(1.2,2.4,(Math.abs(C[c+6])-1.68)*.636+(5.25-C[c+7])*.772))}
  const ab=new Int32Array(me*4),L=new Float64Array(me*2);let M=0;const far=(a,b)=>Math.hypot(T[a*3]-T[b*3],T[a*3+1]-T[b*3+1],T[a*3+2]-T[b*3+2]),cnt=new Int32Array(n+1);for(let i=0;i<me;i++){const a=E[i*4],b=E[i*4+1],u=E[i*4+2],v=E[i*4+3];cnt[a]++;cnt[b]++;ab[M*2]=a;ab[M*2+1]=b;L[M++]=far(a,b);if(v>=0){ab[M*2]=u;ab[M*2+1]=-1-v;L[M++]=far(u,v)}}
  /* where arm and chest press on each other it lies as it was laid */const Q=new Float64Array(n*3);{const c=new Float64Array(n);for(let i=0;i<N;i++){const j=id[i];c[j]++;for(let e=0;e<3;e++)Q[j*3+e]+=p[i*3+e]}for(let j=0;j<n;j++){for(let e=0;e<3;e++)Q[j*3+e]/=c[j];const x=Math.abs(C[j*12+6]),y=C[j*12+7];if(x>1.25&&y>4.35&&ctx.solid.at(Q[j*3],Q[j*3+1],Q[j*3+2])<-.01)F[j]=Math.max(F[j],.5*smooth(4.35,4.75,y)*smooth(1.25,1.4,x));if(F[j]>0&&size>.2)for(let e=0;e<3;e++)O[j*3+e]=Q[j*3+e]}}
  const ends=new Int32Array(M*2),lengths=new Float64Array(M);ordered(ab,L,M,n,M,M+1,ends,lengths)
  fall(ctx.solid,body,O,Q,ends,lengths,arm,F,n,M,steps,rounds,size>.2?.003:.0014,gap,stiff,n*3,n*3)
  /* what is no wider than one step of it is no fold */const at=new Int32Array(n+1);for(let j=0;j<n;j++)at[j+1]=at[j]+cnt[j];const to=new Int32Array(me*2),put=at.slice();for(let i=0;i<me;i++){const a=E[i*4],b=E[i*4+1];to[put[a]++]=b;to[put[b]++]=a}const D=new Float64Array(n*3);for(let j=0;j<n;j++)for(let e=0;e<3;e++){let v=0;for(let k=at[j];k<at[j+1];k++)v+=O[to[k]*3+e]-Z[to[k]*3+e];const d=O[j*3+e]-Z[j*3+e],c=at[j+1]-at[j];D[j*3+e]=c?mix(d,v/c,.5):d}
  const o=new Float64Array(N*3);along(Y,Z,D,id,at,to,N,n,o,n,n);q=o;SI.hung.last={n,M}}
 /* the net is uneven, the cloth is not */even(q,by,be,edge,N,yS+.45*K,5)
 return{...m,p:Float32Array.from(q),n:null}}
}
