/* HAIR THAT GROWS. Loose hair of any length and cut, made the way it comes about and not as a shape:
     1. every hair leaves the scalp the way it was combed, bends over, and from there on rises only by what lies under it. So hair is flat at a parting and at the crown, and gets its body from the hairs that were rooted on the way;
     2. where the head turns away under it, it hangs: down, whatever the pose, as stiff as hair is, and rests on ears, neck, shoulders and clothes;
     3. it is cut there, as a hairdresser cuts it.
   Some 700 leading hairs are worked out like this (lead, settle). Between them lie wisps, and in the wisps the hairs (spread): each of the three goes its own way a little, more towards the ends, so nothing is a sheet.
   Before the edge of the hair come short fine ones.

     SI.grown(ctx, h, cut) -> {strands, meshes}        h: the words of spec.hair (colours, thick, mess, wave ..)      cut:
       way(x, y, z, q, V)   the way of the comb at a place of the head (head axes, a direction of length 1), into V
       part                 a parting (hair-women.js) or null
       len(q) dm            how long a hair is that is rooted at q {x, y, z (head axes), rest, edge (dm inside the hairline), side}
       floor(q)             or null: cut off at this height (head axes, dm on a grown head)
       up(q)                how steep hair leaves the skin, radians      bend dm: within what length it bends over       body: how much it rises over what lies under it, dm for a dm
       top dm               no hair lies further off than this           hold dm: so long it keeps to the comb after its root (for ever: 99)
       ends                 {r, turn, out}: how the ends are turned      wave {size, wide, tight}                        ragged 0..1
       weight(rest, edge)   how dense hair is there                      name                                            */
{
const {clamp,mix,smooth,normal,linear,add,sub,mul,dot,cross,unit,len}=SI,PI=Math.PI
const V=[0,0,0]
/* ---------- the leading hairs ---------- */
/* One hair from its root on: along the comb over the head as long as the head carries it, then down. HD is the head as hair-women.js has it. */
function lead(ctx,HD,o,q,P,H,at,K){const S=HD.S,L=q.L,st=L/(K-1),B=ctx.solid,{c,R:X,U:Y,F:Z,skin,over}=HD,up=q.up,bend=q.bend*S,body=o.body*q.fluff,top=o.top*S,hold=(o.hold??99)*S
 const high=s=>{const h=up*bend*(1-Math.exp(-s/bend))+body*s;return top*(1-Math.exp(-h/top))}
 let gone=0,x=q.x,y=q.y,z=q.z,px=q.at[0],py=q.at[1],pz=q.at[2],dx=0,dy=0,dz=0,free=0,w=at*3;P[w]=px;P[w+1]=py;P[w+2]=pz;H[at]=0;q.from=K
 for(let k=1;k<K;k++){const s=k*st,h=gone?gone*mix(1,.72,smooth(0,1.2*S,s-free*st)):high(s)
  if(!free){V[0]=V[1]=V[2]=0;o.way(x,y,z,q,V,s/S);let vx=V[0],vy=V[1],vz=V[2],d=vx*x+vy*y+vz*z;vx-=x*d;vy-=y*d;vz-=z*d;let l=Math.hypot(vx,vy,vz)||1;vx/=l;vy/=l;vz/=l
   const a=(HD.wobble(x,y,z)*o.wander+(q.swing||0)*smooth(.94,.26,k/K))*(1-.86*(q.clipped||0)),ca=Math.cos(a),sa=Math.sin(a),ux=y*vz-z*vy,uy=z*vx-x*vz,uz=x*vy-y*vx;vx=vx*ca+ux*sa;vy=vy*ca+uy*sa;vz=vz*ca+uz*sa
   if(!o.face&&z>.35){/* nobody wears it over an eye: from the hairline down it goes to its own side */const t=smooth(.76,.46,x*q.side)*smooth(.40,.70,z)*smooth(.52,.16,y)*o.clear;if(t>0){vx+=q.side*2.2*t;vz-=.5*t;vy*=1-.45*t;const d=vx*x+vy*y+vz*z;vx-=x*d;vy-=y*d;vz-=z*d;const l=Math.hypot(vx,vy,vz)||1;vx/=l;vy/=l;vz/=l}}
   const r0=Math.hypot(px-c[0],py-c[1],pz-c[2]),f=st*Math.cos(Math.min(1.2,up*Math.exp(-s/bend)))/r0;let nx=x+vx*f,ny=y+vy*f,nz=z+vz*f;l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l
   const on=smooth(.0,.16*S,s),r=mix(mix(q.r0,skin(nx,ny,nz),smooth(0,.05*S,s)),over(nx,ny,nz),on)+h,ax=nx*r,ay=ny*r,az=nz*r,ox=px,oy=py,oz=pz
   const qx=c[0]+X[0]*ax+Y[0]*ay+Z[0]*az,qy=c[1]+X[1]*ax+Y[1]*ay+Z[1]*az,qz=c[2]+X[2]*ax+Y[2]*ay+Z[2]*az
   /* does the head still carry it? where the skin looks down, a hair that wants to go down falls */const wy=X[1]*nx+Y[1]*ny+Z[1]*nz,go=(qy-oy)/st
   if(s>.05*S&&L>.18*S/* a stub stands as it grows */&&(wy<o.leave&&go<-.25||s>hold)){free=k;q.from=k;gone=Math.max(.02,h);dx=px-P[w-3+0];l=1;const b=w-0;/* the way it had */const i=(at+k-2)*3;if(k>1){dx=px-P[i];dy=py-P[i+1];dz=pz-P[i+2]}else{dx=qx-ox;dy=qy-oy;dz=qz-oz}l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;/* what has just climbed over an ear does not go on flying outwards */const a0=px-c[0],a1=py-c[1],a2=pz-c[2],al=Math.hypot(a0,a1,a2)||1,fly=Math.max(0,(dx*a0+dy*a1+dz*a2)/al-.12);dx-=a0/al*fly;dy-=a1/al*fly;dz-=a2/al*fly;l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l}
   else{x=nx;y=ny;z=nz;px=qx;py=qy;pz=qz;w+=3;P[w]=px;P[w+1]=py;P[w+2]=pz;H[at+k]=h;continue}}
  /* it hangs */
  {const rx=(px-c[0]),ry=(py-c[1]),rz=(pz-c[2]),lx=(rx*X[0]+ry*X[1]+rz*X[2])/S,ly=(rx*Y[0]+ry*Y[1]+rz*Y[2])/S,lz=(rx*Z[0]+ry*Z[1]+rz*Z[2])/S;let gx=0,gy=-1,gz=0
   if(!o.face){/* not across the face */const sd=o.clear?q.side:lx>0?1:-1,t=smooth(.80,.52,lx*sd)*smooth(.05,.40,lz)*mix(1.6,3.0,o.clear);gx+=(X[0]*sd-Z[0]*.6)*t;gy+=(X[1]*sd-Z[1]*.6)*t;gz+=(X[2]*sd-Z[2]*.6)*t}
   if(o.fall){V[0]=V[1]=V[2]=0;o.fall(rx,ry,rz,q,V);gx+=V[0];gy+=V[1];gz+=V[2]}
   const k0=1-Math.exp(-st/(o.limp*S));dx+=(gx-dx)*k0;dy+=(gy-dy)*k0;dz+=(gz-dz)*k0;let l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l
   const ox=px,oy=py,oz=pz;px+=dx*st;py+=dy*st;pz+=dz*st
   for(let e=0;e<2;e++){const ux=px-c[0],uy=py-c[1],uz=pz-c[2],ur=Math.hypot(ux,uy,uz),hy=(ux*Y[0]+uy*Y[1]+uz*Y[2])/ur;const hx=(ux*X[0]+uy*X[1]+uz*X[2])/ur;let g,n;if(hy>-.22||hy>-.50&&Math.abs(hx)>.80/* over the ear as over a cloth */){g=ur-over(hx,hy,(ux*Z[0]+uy*Z[1]+uz*Z[2])/ur);n=[ux/ur,uy/ur,uz/ur]}else{g=B.at(px,py,pz);if(g<-.18*S)g=ctx.bare.at(px,py,pz);if(g<h)n=B.out(px,py,pz)}
    if(g>=h)break;px+=n[0]*(h-g);py+=n[1]*(h-g);pz+=n[2]*(h-g);const m=Math.hypot(px-ox,py-oy,pz-oz)||1;px=ox+(px-ox)*st/m;py=oy+(py-oy)*st/m;pz=oz+(pz-oz)*st/m}
   dx=(px-ox)/st;dy=(py-oy)/st;dz=(pz-oz)/st;w+=3;P[w]=px;P[w+1]=py;P[w+2]=pz;H[at+k]=h}}}
/* What was laid step by step comes to rest: every hanging hair keeps its length, bends no more than hair bends, falls, and gives way to what is under it. H: how far off it lies there; from: where it begins to hang. */
const settle=SI.loop('hairSettle',{S:'solid',P:'f32 inout',H:'f32',L:'f32',from:'i32',K:'int',n:'int',times:'int',limp:'num'},(S,P,H,L,from,K,n,times,limp)=>{for(let g=0;g<n;g++){const st=L[g],a=g*K*3,k0=from[g]>2?from[g]-2:2,fall=st*st/limp*.9,stiff=.22;if(k0>=K)continue
  for(let t=0;t<times;t++)for(let k=k0<2?2:k0;k<K;k++){const i=a+k*3;let x=P[i],y=P[i+1],z=P[i+2];const e=k<from[g]+1?.5:1
   x+=(2*P[i-3]-P[i-6]-x)*stiff*e;y+=(2*P[i-2]-P[i-5]-y)*stiff*e-fall*e;z+=(2*P[i-1]-P[i-4]-z)*stiff*e
   if(k<K-1){x+=((P[i-3]+P[i+3])*.5-x)*.25;y+=((P[i-2]+P[i+4])*.5-y)*.25;z+=((P[i-1]+P[i+5])*.5-z)*.25}
   const h=H[g*K+k],d=S.at(x,y,z);if(d<h&&d>-.2){/* it rubs: what lies on a shoulder does not slide down over it */x+=(P[i]-x)*.85;y+=(P[i+1]-y)*.85;z+=(P[i+2]-z)*.85;const m=S.out(x,y,z);x+=m[0]*(h-d);y+=m[1]*(h-d);z+=m[2]*(h-d)}
   const u=x-P[i-3],v=y-P[i-2],w=z-P[i-1],l=Math.sqrt(u*u+v*v+w*w)||1;P[i]=P[i-3]+u*st/l;P[i+1]=P[i-2]+v*st/l;P[i+2]=P[i-1]+w*st/l}}return 0})
/* Cut: a leading hair ends where it reaches the height it was cut to, and its points are laid out anew over what is left. With ends that were dried round a brush the last piece bends in or out. */
const own=new Float64Array(300),crop=(HD,o,q,P,at,K,st)=>{const S=HD.S,{c,U,F}=HD,a=at*3,fl=(o.floor(q)+(o.uneven??.03)*(q.a-.5))*S,E=o.ends,tail=E?Math.min(E.r*E.turn*S,(K-1)*st*.5):0,hy=k=>(P[a+k*3]-c[0])*U[0]+(P[a+k*3+1]-c[1])*U[1]+(P[a+k*3+2]-c[2])*U[2];let end=K-1,lw=fl+(E?tail*.55:0);for(let k=1;k<K;k++){const y1=hy(k);if(y1<lw){const y0=hy(k-1);end=k-1+clamp((y0-lw)/((y0-y1)||1));break}}
 const L=end*st+tail;for(let k=0;k<K*3;k++)own[k]=P[a+k];const put=(f,w)=>{const j=Math.min(K-2,f|0),b=f-j;for(let d=0;d<3;d++)P[w+d]=own[j*3+d]+(own[j*3+3+d]-own[j*3+d])*b}
 let b0=-1,T=null,N=null;for(let k=1;k<K;k++){const s=k/(K-1)*L,w=a+k*3;if(s<=end*st||!E){put(Math.min(K-1,s/st),w);continue}
  if(b0<0){b0=end*st;const j=Math.max(0,Math.min(K-2,Math.ceil(end)-1)),e=[0,0,0];put(end,w);for(let d=0;d<3;d++){own[200+d]=P[w+d];e[d]=own[j*3+3+d]-own[j*3+d]}T=unit(e);const i=[c[0]-F[0]*.2*S-own[200],0,c[2]-F[2]*.2*S-own[202]],m=i[0]*T[0]+i[2]*T[2];N=unit([i[0]-T[0]*m,-T[1]*m,i[2]-T[2]*m]);if(E.out)N=mul(N,-1)}
  const R0=E.r*S*(.8+.4*q.r),g=(s-b0)/R0;for(let d=0;d<3;d++)P[w+d]=own[200+d]+T[d]*R0*Math.sin(g)+N[d]*R0*(1-Math.cos(g))}
 q.L=L}
/* ---------- wisps and hairs ---------- */
/* n threads, each between the (up to four) of G it lies next to. A: 4 places in G for each, -1 for none; W: their shares; Q: its own root; E 9 for each: [length as a share, sideways, outwards, when, how many bends, how far it is drawn to the first of A, and its wave: when, how long dm, how wide dm];
   c: the middle of the head. draw 0: it keeps its place beside them, 1: it runs into them at the end. */
const between=SI.loop('hairBetween',{G:'f32',KG:'int',A:'i32',W:'f32',Q:'f32',E:'f32',c:'f64',K:'int',n:'int',away:'num',P:'f32 out'},(G,KG,A,W,Q,E,c,K,n,away,P)=>{const swing=x=>{const f=x-Math.floor(x);return f<.5?16*f*(.5-f):-16*(f-.5)*(1-f)}/* a sine, x in turns, out of two parabolas */;for(let i=0;i<n;i++){const o=i*4,e=i*9,cut=E[e],lw=E[e+7],aw=E[e+8],r0=Q[i*3],r1=Q[i*3+1],r2=Q[i*3+2],dr=E[e+5];let px=0,py=0,pz=0
  for(let k=0;k<K;k++){const t=k/(K-1),f=t*cut*(KG-1),j=Math.min(KG-2,Math.floor(f)),b=f-j;let x=0,y=0,z=0,tx=0,ty=0,tz=0
   for(let q=0;q<4;q++){const g=A[o+q],w=W[o+q];if(g<0||w<=0)continue;const m=(g*KG+j)*3,r=g*KG*3,ax=G[m],ay=G[m+1],az=G[m+2],bx=G[m+3]-ax,by=G[m+4]-ay,bz=G[m+5]-az;x+=w*(ax+bx*b-G[r]);y+=w*(ay+by*b-G[r+1]);z+=w*(az+bz*b-G[r+2]);tx+=w*bx;ty+=w*by;tz+=w*bz}
   x+=r0;y+=r1;z+=r2;if(dr>0){const g=A[o],m=(g*KG+j)*3,d=dr*smooth(.05,1,t);x+=(G[m]+(G[m+3]-G[m])*b-x)*d;y+=(G[m+1]+(G[m+4]-G[m+1])*b-y)*d;z+=(G[m+2]+(G[m+5]-G[m+2])*b-z)*d}
   /* its own way: sideways and outwards, more towards the end */const l=Math.sqrt(tx*tx+ty*ty+tz*tz)||1;tx/=l;ty/=l;tz/=l;let nx=x-c[0],ny=(y-c[1])*(y<c[1]?.25:1),nz=z-c[2];const d=nx*tx+ny*ty+nz*tz;nx-=tx*d;ny-=ty*d;nz-=tz*d;const h=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=h;ny/=h;nz/=h;const sx=ty*nz-tz*ny,sy=tz*nx-tx*nz,sz=tx*ny-ty*nx,arc=l*(KG-1)*cut*t,g=away*arc/(1+.35*arc*arc)*(.35+.65*t),p=E[e+3]+Math.min(t,arc*1.3)*E[e+4]/* a short hair has no room for bends */,u1=(E[e+1]+.45*swing(p))*g,v1=(E[e+2]+.35*swing(p*.81+.16))*g*(E[e+2]<0?.4:1),th=lw>0?arc/lw+E[e+6]:0,am=lw>0?aw*smooth(.06,.45,arc):0,u=u1+am*swing(th),v=v1+am*.45*swing(th+.25)
   const m=(i*K+k)*4;P[m]=x+sx*u+nx*v;P[m+1]=y+sy*u+ny*v;P[m+2]=z+sz*u+nz*v;P[m+3]=arc}}return 0})
/* The four of n places Q (x y z, and a side) that lie next to each of m places, by a net of boxes. Their shares fall off with the distance. */
const nextTo=SI.loop('hairBeside',{Q:'f32',sQ:'i32',n:'int',R:'f32',sR:'i32',m:'int',far:'num',most:'int',H:'int',head:'i32 raw',next:'i32 raw',A:'i32 out',W:'f32 out'},(Q,sQ,n,R,sR,m,far,most,H,head,next,A,W)=>{const D=[0,0,0,0],I=[0,0,0,0],key=(a,b,c)=>(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))&(H-1)
 for(let i=0;i<H;i++)head[i]=-1;for(let i=n-1;i>=0;i--){const k=key(Math.floor(Q[i*3]/far),Math.floor(Q[i*3+1]/far),Math.floor(Q[i*3+2]/far));next[i]=head[k];head[k]=i}
 for(let i=0;i<m;i++){const x=R[i*3],y=R[i*3+1],z=R[i*3+2],a=Math.floor(x/far),b=Math.floor(y/far),c=Math.floor(z/far),si=sR[i];let got=0;for(let reach=1;reach<5&&got<1;reach++)for(let u=-reach;u<=reach;u++)for(let v=-reach;v<=reach;v++)for(let w=-reach;w<=reach;w++)for(let j=head[key(a+u,b+v,c+w)];j>=0;j=next[j]){if(sQ[j]!==si)continue;const dx=Q[j*3]-x,dy=Q[j*3+1]-y,dz=Q[j*3+2]-z,d=dx*dx+dy*dy+dz*dz;if(d>3*(reach+1)*(reach+1)*far*far)continue;/* a drawer holds boxes from elsewhere too */if(got===most&&d>=D[got-1])continue;let had=0;for(let k=0;k<got;k++)if(I[k]===j)had=1;/* two boxes may share a drawer */if(had)continue;let k=got<most?got:got-1;if(got<most)got++;while(k>0){if(D[k-1]<=d)break;D[k]=D[k-1];I[k]=I[k-1];k--}D[k]=d;I[k]=j}
  for(let k=0;k<4;k++){A[i*4+k]=-1;W[i*4+k]=0}if(got<1)continue;let s=0;const lim=Math.sqrt(D[got-1])*1.05+1e-6;for(let k=0;k<got;k++){const d=Math.sqrt(D[k]),q=(1-d/lim)/(d+far*.12),w=most<2?1:q*Math.sqrt(q);W[i*4+k]=w;s+=w;A[i*4+k]=I[k]}for(let k=0;k<got;k++)W[i*4+k]/=s}return 0})
const beside=(Q,sQ,n,R,sR,m,far,most)=>{const A=new Int32Array(m*4),W=new Float32Array(m*4);nextTo(Q,sQ,n,R,sR,m,far,most,n>1500?8192:2048,n>1500?8192:2048,n,A,W);return{A,W}}
/* Chance that belongs to one hair: the numbers of hair i are the same whatever became of the others. A row of numbers that all hairs share is moved on by every place that is tried twice, and then each later hair, and each lock, is another one: that is how a new nose, which moves the scalp by less than an atom, once dealt the whole head of hair anew. */
const ownChance=salt=>{let s=0;const r=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};r.of=i=>{s=Math.imul(i+1,0x9E3779B1)^salt;s=Math.imul(s^s>>>16,0x85EBCA6B);s^=s>>>13;return r};return r}
/* Places for roots, strewn over the scalp as densely as weight(rest, edge) says; edge(x, y, z): how far inside the edge of the hair a place of the standard head lies, dm. */
const edges=(ctx,edge)=>{if(edge.all)return edge.all;const R=ctx.fig.rest,N=R.length/3,E=edge.all=new Float32Array(N).fill(-9);for(let i=0;i<N;i++){const y=R[i*3+1];if(y<6.35)continue;const x=R[i*3],z=R[i*3+2];if(Math.abs(x)>1.3||z<-1.4||z>.95&&y<7.4/* the face */)continue;E[i]=edge(x,y,z)}return E}
const strewn=(ctx,HD,o,weight,r)=>{const f=ctx.fig,R=f.rest,p=f.p,idx=f.idx,N=R.length/3,E=edges(ctx,o.edge),W=new Float32Array(N),area=[],tri=[];for(let i=0;i<N;i++)if(E[i]>-.2)W[i]=weight([R[i*3],R[i*3+1],R[i*3+2]],E[i]);
 let sum=0;for(let i=0;i<idx.length;i+=3){const u=idx[i],v=idx[i+1],t=idx[i+2],w=(W[u]+W[v]+W[t])/3;if(!(w>.001)||Math.min(E[u],E[v],E[t])<-8)continue;const a=u*3,b=v*3,c=t*3,x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],k=p[c]-p[a],l=p[c+1]-p[a+1],m=p[c+2]-p[a+2];sum+=w*Math.hypot(y*m-z*l,z*k-x*m,x*l-y*k);area.push(sum);tri.push(i)}
 if(!tri.length)return null;const{c,R:X,U:Y,F:Z}=HD,first=r,again=ownChance(r()*4294967296|0);let hair=0;return()=>{let r=first;hair++;for(let n=0;;n++){if(n===1)r=again.of(hair)/* the first place takes four numbers of the row, always */;const s=r()*sum;let lo=0,hi=area.length-1;while(lo<hi){const q=(lo+hi)>>1;if(area[q]<s)lo=q+1;else hi=q}const i=tri[lo],a=idx[i],b=idx[i+1],t=idx[i+2];let u=r(),v=r();if(u+v>1){u=1-u;v=1-v}const w=1-u-v,wt=W[a]*w+W[b]*u+W[t]*v;if(n<6&&r()*Math.max(W[a],W[b],W[t])>wt)continue
  const at=[p[a*3]*w+p[b*3]*u+p[t*3]*v,p[a*3+1]*w+p[b*3+1]*u+p[t*3+1]*v,p[a*3+2]*w+p[b*3+2]*u+p[t*3+2]*v],d0=at[0]-c[0],d1=at[1]-c[1],d2=at[2]-c[2],L=Math.hypot(d0,d1,d2);return{at,x:(d0*X[0]+d1*X[1]+d2*X[2])/L,y:(d0*Y[0]+d1*Y[1]+d2*Y[2])/L,z:(d0*Z[0]+d1*Z[1]+d2*Z[2])/L,r0:L,edge:E[a]*w+E[b]*u+E[t]*v,rest:[R[a*3]*w+R[b*3]*u+R[t*3]*v,R[a*3+1]*w+R[b*3+1]*u+R[t*3+1]*v,R[a*3+2]*w+R[b*3+2]*u+R[t*3+2]*v]}}}}
/* Choose the hairs that lead their neighbours in root order. Keep the unrounded positions until this choice is made: moving one across the spacing limit changes every later lock. */
const leaders=SI.loop('hairLeaders',{R:'f64',side:'i32',far:'num',head:'i32 room',next:'i32 raw',G:'i32 raw'},(R,side,far,head,next,G)=>{
 const key=(a,b,c)=>(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))&(head.length-1)
 let g=0
 for(let i=0;i<side.length;i++){const x=R[i*3],y=R[i*3+1],z=R[i*3+2],a=Math.floor(x/far),b=Math.floor(y/far),c=Math.floor(z/far);let ok=1
  for(let u=-1;u<=1&&ok;u++)for(let v=-1;v<=1&&ok;v++)for(let w=-1;w<=1&&ok;w++)for(let j=head[key(a+u,b+v,c+w)]-1;j>=0;j=next[j]){
   if(side[j]!==side[i])continue;const dx=R[j*3]-x,dy=R[j*3+1]-y,dz=R[j*3+2]-z
   if(Math.sqrt(dx*dx+dy*dy+dz*dz)<far){ok=0;break}}
  if(!ok)continue;const k=key(a,b,c);next[i]=head[k]-1;head[k]=i+1;G[g]=i;g++}
 return g})
/* A short cut shows the transition from fine, short hairs to the
   full locks. Thin individual stems after the comb has found its
   guides, so the parting and the big locks stay where they were. */
const brow=(x,y,z)=>smooth(.58,.91,z)*smooth(7.38,7.61,y)
function growth(ctx,h,raked){
 const r=ctx.rnd('hairline width'),noise=ctx.noise
 // The photographed transition is usually 5 to 12 mm deep.
 const fine=.01*clamp(h.fine_mm??(5+7*r()),0,18)
 const tufts=.01*clamp(h.tufts_mm??(2.4+5.6*r())*(.62+.72*(h.tousle??.4)),0,14)
 const scale=clamp(fine/.07)
 const rough=(x,y,z)=>noise(20*x+73,19*(z+.37*y)+9)-.5
 const depth=(x,y,z,e)=>{
  const w=smooth(.6,.81,z)*smooth(7.32,7.60,y)
  // At the front, groups of finer stems share a shallow bay
  // or point. Let their neighbours reach full width a little
  // farther into the hair, before the scalp itself darkens.
  if(!w||!fine||e>.24)return 0
  const span=(.058+fine)*(1+.44*smooth(.3,.61,Math.abs(x)))
  const bay=noise(8*x+27,8*(z-.35*y)+19)-.5
  return Math.sqrt(scale)*w*smooth(span,.006,e+span*(.60*rough(x,y,z)+.52*bay))
 }
 const [rng,thin]=['short tips','thin stems'].map(k=>ownChance(ctx.rnd(k)()*4294967296|0))
 // Wisps and their followers share an outward bend. The occasional
 // longer stem ends beyond the group. Preserve the rooted end and
 // limit the bend to a fraction of each hair's own length.
 const tips=(list,nw,near,E,part)=>{
  const lift=new Float32Array(nw)
  for(let i=0;i<nw;i++){
   const q=list[i]
   const tuft=noise(q.x*13+2,q.z*13+8)
   lift[i]=tufts*((tuft-.53)*1.6+rng.of(-i-2)()**4-.195)*smooth(.28,.74,q.y)
  }
  for(let i=0;i<list.length;i++){
   const q=list[i],[x,y,z]=q.rest,e=i*9
   rng.of(i);thin.of(i)
   // The roots on either bank already lie sparsely where the
   // comb divides. A second thinning here opens a bare triangle.
   const bank=part?smooth(.14,.02,Math.abs(part.side(q.x,q.z)))*smooth(.36,.63,q.z):0
   const weak=depth(x,y,z,q.edge)*(h.comb==='up'?.94:raked?1:.95)*(1-.69*bank)
   if(weak){
    const small=smooth(.56*weak+.24,.56*weak-.18,thin())
    // At the leading edge the bare intervals between roots matter
    // as much as the width of a single shaft. Keep the same guides.
    q.fine=thin()<weak*weak*.90?1:weak*(.69+.29*small)
    q.rootFade=weak
    E[e]*=1-.83*weak*small
   }
   if(!tufts||q.y<.28)continue
   const w=lift[near[i*4]]||0
   q.lift=w+tufts*(rng()**15-.06)*.51*smooth(.28,.74,q.y)
   E[e+5]=mix(E[e+5],.86,smooth(0,.023,Math.max(0,w))*.94)
  }
 }
 // The ends of neighbouring locks meet at the comb. Draw some
 // into small points, wherever they started on the scalp. Work
 // in the frame of the head so a turn cannot change the haircut.
 const end=(HD,q,T,O,K,L)=>{
  const j=O+(K-1)*4,{R,F,c,S}=HD
  const x=T[j]-c[0],y=T[j+1]-c[1],z=T[j+2]-c[2]
  const u=(x*R[0]+y*R[1]+z*R[2])/S,v=(x*F[0]+y*F[1]+z*F[2])/S
  const patch=noise(6*u+13,5*v+27)
  const a=u*9+v*1.8+1.4*patch,b=a-Math.round(a)
  const k=tufts*S*smooth(.28,.78,q.y)*(.24+.95*noise(10*u+7,11*v+13))
  const lift=clamp(q.lift*S+k*(.57-1.95*Math.abs(b)),-.1*L,.26*L)*(h.style==='now-side-part'?.37:1)
  const gather=-b*(1-4*b*b)*Math.min(.098,k*1.8,L*.45)
  for(let i=1;i<K;i++){
   const j=O+i*4,t=(i/(K-1))**2
   for(let d=0;d<3;d++)T[j+d]+=t*(lift*(q.at[d]-c[d])/q.r0+gather*R[d])
  }
 }
 return {tips,depth,scale,fine,end}
}
// The short regrowth has not yet reached the dyed tips.
function regrowth(h){
 return h.tips||h.streaks?.where==='top'?{...h,tips:null,streaks:h.streaks?.where==='top'?null:h.streaks}:h
}
function fineInk(set,h,options){
 // Exposed down is translucent. Its shadow is much fainter
 // than the shadow of a lock of the same apparent width.
 if(set?.mat?.hair?.vellus){set.mat.hair.down=true;set.mat.hair.shadowLimit=.29}
 SI.ink.done(set,regrowth(h),options)
 const dye=set.recolour
 set.recolour=function(h2){return dye.call(this,regrowth(h2))}
 return set
}
/* The first few millimetres. Pick roots in the skin itself, some a
   little ahead of the long locks. A small group leans the same way
   but its members do not all end together. */
function firstHairs(ctx,h,o,HD){
 const {fine,scale}=o.growth
 if(!fine||o.downs===0)return
 const rand=ctx.rnd('forehead hairs'),noise=ctx.noise
 // The edge is the visible centre of the transition. A measured
 // line leaves room for more of the outer half on a high forehead.
 const left=h.roots_l_mm,right=h.roots_r_mm
 const measured=(o.tied||o.name==='short')&&h.line!=='sharp'&&!(h.bald>=1||o.bald>=1)
 const heights=[left,right].filter(a=>Array.isArray(a)&&a.length===10&&a.every(Number.isFinite))
 const level=heights.length===2?(left[0]+right[0])*.5:heights[0]?.[0]
 const front=measured&&level?smooth(58,72,level):0
 const weight=(p,e)=>{
  const [x,y,z]=p,w=smooth(.52,.78,z)*smooth(7.26,7.55,y)
  if(!w)return 0
  // At the front end of the parting, loose roots splay to
  // either side along the scalp before the main locks lift.
  const bank=o.part?smooth(.09,.01,Math.abs(o.part.side(x*1.05,(z-.43)/.95))):0
  if(e>.075)return bank*w*smooth(.28,.075,e)*.88
  // The density field of a short cut is flat outside its
  // edge. Sample just inside the arc to locate the first row.
  if(front&&o.name==='short'){
   const rise=.115*smooth(7.43,7.69,y)
   const arc=rise*smooth(.18,.57,Math.abs(x))
   const sn=Math.sin(arc),cs=Math.cos(arc)
   const inside=o.edge(x*cs+Math.sign(x)*(z-.5)*sn,y+rise*smooth(.69,.31,Math.abs(x)),.5+(z-.5)*cs-Math.abs(x)*sn)
   e=Math.max(e,inside-rise)
  }
  if(e<=-.108){
   if(o.name!=='short'||y<7.59||o.thinning>.5)return 0
   e=Math.min(-.031,o.edge(x,y+.142,z-.073)-.116)
   if(e<=-.092)return 0
  }
  const atPart=o.name==='loose'?bank*smooth(.05,-.015,e):0
  const side=smooth(.24,.57,Math.abs(x))
  const extra=fine*(o.name==='short'?1.04:.46)*((h.style==='now-slick'?.65:o.name==='short'?.51:.37)+.53*side+.43*(noise(x*17+8,z*13)-.5))
  // Give each small group its own starting depth. Sparse roots
  // reach in front of the sweep even on the shorter foreheads.
  const scatter=.65+.65*noise(13*x+5,11*y-6*z)
  const d=e+(extra+scale*(o.tied?.007:o.name==='short'?.011:.036)*(1-.82*front))*scatter+.035*front*smooth(7.48,7.8,y)
  // Gaps follow small groups of neighbouring follicles.
  const patch=noise(x*37+6,z*22-y*18)
  return w*(1-atPart)*smooth(-.022,.031,d)*smooth(.075,.014,e)*(.60+.20*front+.45*smooth(.37,.68,patch)*(1-.9*front))
 }
 const root=strewn(ctx,HD,o,weight,rand)
 if(!root)return
 // Keep the remaining hairs sparse where a receding front meets
 // the temples. The whole brow count would collect in two tufts.
 const n=Math.ceil((o.name==='short'?3470:3000)*(1+.84*front)*scale*(1-.945*(o.thinning||0))),K=6,P=new Float32Array(4*n*K),I=SI.ink.book(n)
 const V=[0,0,0]
 for(let i=0;i<n;i++){
  const q=root(),p=q.at,[x,y,z]=q.rest,N=unit(sub(p,HD.c))
  const side=smooth(.30,.62,Math.abs(x)),drift=o.part?.side(q.x,q.z)??x
  q.side=drift<0?-1:1
  q.r=rand();q.a=rand()
  // The short comb reads the crown weight set by up(), including
  // which bank of a deep part carries the shorter hair.
  if(o.name==='short'){
   q.L=o.len(q)*HD.S
   q.up=typeof o.up==='function'?o.up(q):o.up
  }
  // Start with the same comb as the full-length locks, including
  // its turn off the part. Keep the first arc low over the skin.
  if(o.way)o.way(q.x,q.y,q.z,q,V,0)
  else {V[0]=x;V[1]=-.6;V[2]=-.4}
  if(o.name==='short'&&h.comb!=='forward'&&h.comb!=='down'){
   const turn=side*(.4+.5*rand())
   V[0]=mix(V[0],Math.sign(x)*.68,turn)
   V[1]=mix(V[1],.54,turn)
   V[2]=mix(V[2],-.72,turn)
  }
  const crossingPart=o.part&&Math.abs(drift)<.09&&q.edge>0
  if(crossingPart){
   V[0]=q.side*(rand()<.22?-1:1)
   V[1]=.42*rand()
   V[2]=-.49
  }
  const grow=front*smooth(7.49,7.77,y)*smooth(.16,.05,q.edge)*smooth(-.16,.024,q.edge)
  if(grow&&(o.tied||o.name==='short')){
   V[0]=mix(V[0],x*.8,grow*.72)
   V[1]=mix(V[1],1,grow)
   V[2]=mix(V[2],-.62,grow)
  }
  const axis=HD.dir(...V),along=unit(sub(axis,mul(N,dot(axis,N)))),across=cross(N,along)
  const bay=noise(17*x+12,13*z)-.5
  const bundle=smooth(-.025,.068,q.edge+fine*bay)
  const spread=1.22*bay+.39*normal(rand)+.65*(noise(x*5,y*6)-.5)
  const stray=rand()<.032
  const L=(.82+.26*bundle+1.03*grow)*HD.S*(.033+.139*rand()**1.45+.096*bundle)*(crossingPart?.62:stray?1.34:1)*(1-.19*side)
  // Taper at the exposed end of the temple. The lower fringe
  // otherwise emerges as a separate patch on the skin.
  const wispy=1-.90*side*smooth(.074,-.005,q.edge)
  const width=wispy*(.00030+rand()*.00046)*((o.tied?.41:.58)+.49*bundle)*(crossingPart?.58:.85+.23*side)*(1+.48*grow)
  const curl=.24*normal(rand)+.56*bay+(stray?.65*Math.sign(spread):0)
  const up=.075+.112*rand()+(stray?.08:0)
  for(let k=0;k<K;k++){
   const j=4*(i*K+k),t=k/(K-1)
   for(let d=0;d<3;d++)P[j+d]=p[d]+L*t*(along[d]+(spread+curl*t)*across[d]+N[d]*(up-.44*L*t/HD.S))
   P[j+3]=width*(1-.989*t*t)*(.21+.79*smooth(0,.51,t))
  }
  SI.ink.note(I,i,normal(rand),normal(rand),0,.76,L,q.x,.1,.20-.14*bundle-.05*grow)
 }
 // Like the down below, the first fine hairs at the edge take
 // neither the polish of the combed locks nor the flash of cut ends.
 const set={P,K,ink:I,masses:[],mat:{id:3,kind:'hair',hair:{kids:1,fan:[0,0,0,0],thin:1,deep:.55,shadowLimit:1,fly:0,vellus:true}}}
 set.sparseRoots=true
 return fineInk(set,h,{shine:.05,skin:ctx.skinLin||linear(ctx.spec.skin?.col||'#d8a98e')})
}
/* Where a brushed curl hangs free at the nape, the last turn can
   double back. Spend the remaining length on that turn. */
function turnEnds(HD,P,off,K,q,r,amount){
 const k=K-1,j=off+3*k,y=dot(sub(P.subarray(j,j+3),HD.c),HD.U)/HD.S
 const bend=smooth(-.21,-.67,y)*amount*(.54+.46*q.r)
 if(!bend)return
 const reach=(3.4+1.6*q.a)*r
 let arc=0,start=k
 while(start>1&&arc<reach){
  const u=off+3*start
  start--
  arc+=len(sub(P.subarray(u,u+3),P.subarray(u-3,u)))
 }
 if(arc<1.6*r||k-start<4)return
 const f=off+start*3,p=P.slice(f,f+3),side=dot(sub(p,HD.c),HD.R)<0?-1:1
 const a=(q.a-.4)*2.1,back=add(mul(HD.F,-Math.cos(a)),HD.R,side*Math.sin(a))
 for(let i=start+1;i<=k;i++){
  const t=(i-start)/(k-start),theta=t*arc/r,w=bend*smooth(0,.35,t)
  const d=r*(1-Math.cos(theta)),down=r*(Math.sin(theta)+.40*theta)
  const u=off+3*i
  for(let m=0;m<3;m++)P[u+m]=mix(P[u+m],p[m]+d*back[m]-down*HD.U[m]+t*r*side*HD.R[m],w)
 }
}
/* Bend the centre of each lock once. Measure along the combed line.
   Project the previous normal into the new tangent plane
   so a lock does not reverse its hand where it clears the head. */
function waveLocks(ctx,h,o,HD,list,G,P,K,count){
 const long=o.name==='loose',w=o.wave,S=HD.S
 const rad=h.wave_diameter_mm==null?w.wide*(long?1.14:.88):.005*clamp(h.wave_diameter_mm,2,42)
 const pitch=h.wave_pitch_mm==null?w.size:.01*clamp(h.wave_pitch_mm,10,150)
 const start=.01*clamp(h.wave_start_mm??(long?18:4),0,75)
 const gather=clamp(h.clumping??(long?.84-.48*o.silver:.43)),frizz=clamp(h.curl_frizz??(.21+.47*(o.mess??.3)))
 const raw=new Float32Array(3*K)
 for(let i=0;i<count;i++){
  const q=list[G[i]],off=3*i*K
  raw.set(P.subarray(off,off+3*K))
  const field=ctx.noise(q.x*3+9*q.side,(q.y+q.z)*3+32)
  const phi=2*PI*(field*1.6+(.55-.38*gather)*(q.a-.5))
  const r=Math.min(rad,long?.24:.26*q.L/S)*S*(.56+.86*q.r)*(1-.91*(q.clipped||0)),on=start*S*(.7+.6*q.a)
  // Allow at least five intervals to describe each turn.
  const turn=2*PI/Math.max(5.5*q.L/(K-1),pitch*S*(.8+.28*field+.14*q.a+.55*q.swing))
  let normal=unit(sub(q.at,HD.c)),arc=0
  for(let k=1;k<K;k++){
   const j=3*k,m=Math.min(j+3,3*K-3),p=raw.subarray(j,j+3),prev=raw.subarray(j-3,j)
   arc+=len(sub(p,prev))
   const tangent=unit(sub(raw.subarray(m,m+3),prev))
   const across=unit(cross(tangent,normal))
   if(len(across)<.5)continue
   normal=cross(across,tangent)
   // Keep the first wave shallow on the scalp. A full turn starts
   // farther back, where the brush releases the section.
   const tension=o.brushBack?1-.84*o.brushBack*smooth(.17,.56,q.y)*smooth(1.35,.27,arc/S):long?.24+.76*smooth(.12,.83,arc/S):1
   const theta=phi+turn*(arc-on),a=r*tension*smooth(on,on+S*(long?.38:.23),arc)*(1-.36*smooth(.79,1,k/(K-1)))
   if(!a)continue
   const x=a*Math.sin(theta),z=a*(long?.83:.55)*Math.cos(theta)
   for(let d=0;d<3;d++)P[off+j+d]+=x*across[d]+z*normal[d]
   const gap=ctx.solid.at(P[off+j],P[off+j+1],P[off+j+2])
   if(gap<.012&&gap>-.23){
    const out=ctx.solid.out(P[off+j],P[off+j+1],P[off+j+2])
    for(let d=0;d<3;d++)P[off+j+d]+=out[d]*Math.min(a,.012-gap)
   }
  }
  if(h.brushed&&h.wave>.48)turnEnds(HD,P,off,K,q,clamp(r,.056,.146),smooth(.48,.82,h.wave)*smooth(on,on+.19*S,arc))
 }
 return {gather,frizz}
}
// A comb picks up uneven sections. A broad drift on the scalp
// turns whole groups alike, with smaller differences inside each.
// Work in head coordinates so the same locks survive a change of pose.
function sectionOf(ctx,q,amount){
 const n=ctx.noise,x=q.x+.37*q.z,y=q.y-.51*q.z
 const lift=2*n(4*x+11,4*y+9)-1
 const slant=2*n(5*x+23,5*y-8)-1
 q.swing=amount*(.54*slant+.53*(q.a-.5))
 const loft=amount*(.64*lift+.37*(q.r-.5))
 q.up*=1+loft
 q.fluff*=1+.76*loft
 q.share=Math.exp(amount*(4.8*(q.a-.5)+2.4*lift))
}
// A larger lock draws in more of its neighbours. Keep the root
// fixed and change the share of the four guides as the hair bends.
function gatherLocks(a,list,G,n){
 for(let i=0;i<4*n;i+=4){
  let sum=0,best=i
  for(let j=i;j<i+4&&a.A[j]>=0;j++){
   a.W[j]*=list[G[a.A[j]]].share
   if(a.W[j]>a.W[best])best=j
   sum+=a.W[j]
  }
  if(!sum)continue
  if(best!==i)for(const v of [a.A,a.W]){
   const w=v[i];v[i]=v[best];v[best]=w
  }
  for(let j=i;j<i+4;j++)a.W[j]/=sum
 }
}
const templeFade=(x,y,z)=>smooth(.47,.63,Math.abs(x))*smooth(7.99,7.63,y)*smooth(.50,.74,z)*smooth(1.19,1.03,z)
// The first full locks can sweep down over roots farther forward
// than their own. Follow the front of the planted area in the head's
// axes so those locks thin out too, even on a turned head.
function frontBorder(list,HD){
 const border=new Float32Array(41),weights=new Float32Array(41)
 for(const q of list){
  if(q.z<.28||q.y<.25||Math.abs(q.edge)>.12)continue
  const i=Math.round(20+32*q.x*q.r0/HD.S)
  const height=q.y*q.r0/HD.S-.74*q.edge
  for(let j=Math.max(i-2,0);j<=Math.min(i+2,40);j++){
   const w=(3-Math.abs(j-i))*(.13-Math.abs(q.edge))
   border[j]+=w*height
   weights[j]+=w
  }
 }
 for(let i=0;i<41;i++)border[i]/=weights[i]||1
 return border
}
const made=(ctx,h,o)=>{const M=SI.women,HD=M.headOf(ctx),S=HD.S,r=ctx.rnd('grown:'+(o.name||'')),root=strewn(ctx,HD,o,o.weight||dense(o),r),n=o.count||12000,part=o.part,KG=o.K||22
 // Along an indistinct parting neighbouring roots can be combed across
 // each other. A separate stream keeps the rest of the cut unchanged.
 const width=part&&o.name!=='short'?clamp(h.part_width_mm??.72,0,6)*.005:0
 // Even an open part tails off as the banks meet at each end.
 const fill=clamp(h.part_fill??.46)*(1-.69*smooth(0,.013,width))
 const across=part&&fill>0?ownChance(ctx.rnd('hair across part')()*4294967296|0):null,spread=fill*(o.name==='loose'?.094:.054)
 if(across){
  // Shade the scalp between crossings. As in dense(), convert rest
  // coordinates to the parting's frame on the scalp.
  const region=p=>smooth(.16,.035,Math.abs(part.side(p[0]*1.05,(p[2]-.43)/.95)))*smooth(7.7,7.94,p[1])*smooth(-.04,.10,o.edge(...p))
  SI.mane.tintScalp(ctx,Object.assign(region,{here:true}),SI.mane.settled(ctx,h),(o.name==='loose'?.52:.24)*fill)
 }

 const roots=new Float64Array(n*3),side=new Int32Array(n),list=[]
 for(let i=0;i<n;i++){
  const q=root(),zone=part?part.zone(q.y,q.z):0
  let cross=across&&zone>.2?(across.of(i)()*2-1)*spread:0
  if(o.name==='loose'&&across&&spread<.071&&width<.01&&zone>.2){
   const off=part.side(q.x,q.z)
   if(Math.abs(off)<.105){
    const opening=smooth(-.32,.42,q.z)*smooth(.9,.57,q.z)
    const irregular=ctx.noise(10*q.z+12,8*q.x)
    const reach=.060*(1-.31*opening+.56*irregular)*smooth(.010,.004,width)*smooth(0,.05,fill)
    if(reach>spread)cross*=reach/spread
   }
  }
  q.side=zone>.2?(part.side(q.x,q.z)+cross>=0?1:-1):q.x>=0?1:-1
  if(width&&zone>0&&q.y>.16){
   // Move the roots to either edge of a visible part. Let a few
   // hairs cross it, and narrow the gap towards the crown.
   const off=part.side(q.x,q.z),w=zone*smooth(.14,.02,Math.abs(off))
   if(w){
    const shift=w*width*q.side*(.22+.57*ctx.noise(6,23*q.z))*smooth(-.46,.42,q.z)
    const v=unit([q.x+shift,q.y,q.z])
    q.at=HD.world(...v,q.r0)
    q.x=v[0];q.y=v[1];q.z=v[2]
   }
  }
  q.kind=o.kind?o.kind(q):0
  // Only group hairs that go in the same direction.
  side[i]=(q.kind+1)*(zone>.2?q.side:1)
  list.push(q)
  roots.set(q.at,i*3)
 }
 const variety=clamp(h.lock_variety??(.86-.33*(h.tidy??.5)))
 const far=(o.apart||.085)*S,g=leaders(roots,side,far,8192,n,n),G=leaders.take('G',g),R=new Float32Array(roots),lead_=ownChance(r()*4294967296|0),tone_=ownChance(r()*4294967296|0)
 const P=new Float32Array(g*KG*3),H=new Float32Array(g*KG),L=new Float32Array(g),from=new Int32Array(g),GR=new Float32Array(g*3),GS=new Int32Array(g),out=[]
 for(let i=0;i<g;i++){const q=list[G[i]],r=lead_.of(G[i]);q.r=r();q.a=r();q.L=Math.max(.02,o.len(q))*S;q.up=typeof o.up==='function'?o.up(q):o.up;q.bend=typeof o.bend==='function'?o.bend(q):o.bend;q.fluff=.8+.4*r();sectionOf(ctx,q,variety*(o.name==='loose'?.53:1));if(o.path)o.path(HD,q,P,H,i*KG,KG);else lead(ctx,HD,o,q,P,H,i*KG,KG);L[i]=q.L/(KG-1);from[i]=q.from;GR.set(q.at,i*3)}
 for(let i=0;i<g;i++)GS[i]=side[G[i]]
 settle(ctx.solid,P,H,L,from,KG,g,o.times??14,o.limp*S)
 // A straight piece between two points on the skull dips under it
 // by the square of its length. Lift the points by that much, so
 // the first hand's breadth beside a part keeps its cover.
 if(o.name==='loose')for(let i=0;i<g;i++){
  const dip=1.3*L[i]*L[i]/(8*S)
  for(let j=1;j<KG;j++){
   const a=3*(i*KG+j),v=[P[a]-HD.c[0],P[a+1]-HD.c[1],P[a+2]-HD.c[2]],r=Math.hypot(...v)||1
   const on=smooth(-.05,.40,v[1]/r)*smooth(1.35*S,1.12*S,r)
   if(!on&&j>3)break
   for(let d=0;d<3;d++)P[a+d]+=v[d]/r*dip*on
  }
 }
 if(o.lay)for(let i=0;i<g;i++)o.lay(list[G[i]],P,i*KG,KG)
 if(o.floor)for(let i=0;i<g;i++)crop(HD,o,list[G[i]],P,i*KG,KG,L[i])
 if(o.fall&&o.name==='loose'){
  // Guide a front section over the clothed shoulder. A push along
  // the nearest normal can otherwise put the end under a collar.
  const front=ctx.fig.chest.front,back=mul(front,-1)
  for(let i=0;i<g;i++){
   const q=list[G[i]]
   if(!q.kind)continue
   let shoulder=0
   for(let j=1;j<KG;j++){
    const a=3*(i*KG+j),p=P.subarray(a,a+3)
    const drop=(HD.c[1]-p[1])/S
    if(drop<.86)continue
    // Once a section reaches one shoulder it stays on that
    // side, even when a guide started at the centre of the nape.
    if(o.softEnds){
     const R=ctx.fig.chest.right,x=dot(sub(p,HD.c),R)/S
     if(!shoulder)shoulder=Math.sign(x)||q.side
     const loose=q.a>.83
     const inset=loose?.31*smooth(.88,1.48,drop):0
     const move=shoulder*S*(Math.max(0,.60-shoulder*x)-inset)*smooth(.86,1.18,drop)
     for(let k=0;k<3;k++)p[k]+=R[k]*move
    }
    const depth=dot(sub(p,HD.c),front)/S
    const hit=ctx.solid.hit(add(p,front,(1.72-depth)*S),back,2.14*S)
    const cloth=hit?dot(sub(hit.at,HD.c),front)/S:0
    // A raised collar reaches behind the ear. Cross its upper
    // fold before lowering the lock onto the shirt.
    const over=Math.max(cloth,(o.collar?.86:.51)*smooth(2.94,1.87,drop))
    // Loose sections settle on the shirt once they pass the shoulder.
    // Leaving an air gap here casts a second fringe below the ends.
    const rest=!hit?0:o.collar?smooth(1.35,1.85,drop):h.style==='h_long'?smooth(1.20,1.64,drop):0
    const push=mix(clamp(over-depth+.085+.12*q.r,0,1.88),cloth-depth+.05+.085*q.r,rest)*S*smooth(.86,o.collar?1.16:1.66,drop)
    for(let d=0;d<3;d++)P[a+d]+=front[d]*push
   }
  }
 }
 const curl=o.wave&&(o.name==='short'||o.name==='loose')?waveLocks(ctx,h,o,HD,list,G,P,KG,g):null
 /* wisps between them, hairs between the wisps */
 const nw=Math.round(n/(o.per||7)),WR=R.slice(0,nw*3),WS=side.slice(0,nw),a=beside(GR,GS,g,WR,WS,nw,far*1.3,4),EW=new Float32Array(nw*9),KW=KG,c=Float64Array.from(HD.c),mess=o.mess??.3,tone=new Float32Array(nw),gt=new Float32Array(g);for(let i=0;i<g;i++)gt[i]=normal(tone_.of(G[i]))
 if(variety)gatherLocks(a,list,G,nw)
 for(let i=0;i<nw;i++){const e=i*9;EW[e]=1-o.ragged*r()*.7;EW[e+1]=clamp(normal(r),-2,2);EW[e+2]=clamp(normal(r)*.7+.15,-1.3,1.6);EW[e+3]=r();EW[e+4]=.4+1.2*r();EW[e+5]=clamp(o.lock*(.5+r()))*(o.tuft?o.tuft(list[i]):1);tone[i]=gt[a.A[i*4]]*.55+normal(r)*.6;if(o.wave){const q=R.subarray(i*3,i*3+3),w=o.wave,f=1.3/S;/* neighbours wave nearly together */EW[e+6]=ctx.noise(q[0]*f+side[i]*7+40,(q[1]+q[2])*f+9)*1.6+normal(r)*.12*(w.loose??.3);EW[e+7]=w.size*S*(.9+.2*ctx.noise(q[0]*f*2+3,q[2]*f*2+side[i]*5)+.05*normal(r)*(w.loose??.3));EW[e+8]=w.wide*S*(.7+.6*r())}}
 // Several wisps share a leading hair. Some gather close to it,
 // while their neighbours fan out and cross on their way down.
 if(o.crossing)for(let i=0;i<nw;i++){
  const j=a.A[i*4],e=i*9,t=o.crossing
  if(j<0)continue
  const q=list[G[j]],draw=smooth(.03,.6,q.r)
  EW[e+5]=mix(EW[e+5],.08+.91*draw,t)
  EW[e+1]+=t*(q.a-.5)*1.6
  if(o.wave){
   EW[e+6]+=(q.r-.5)*.51*t
   EW[e+7]*=1+(q.a-.5)*.52*t
  }
 }
 // Smaller groups peel away from a guide and cross the next
 // lock. Keep the roots together and avoid moving the clipped sides.
 if(variety&&o.name!=='loose')for(let i=0;i<nw;i++){
  const j=a.A[i*4],e=9*i
  if(j<0)continue
  const q=list[G[j]],t=variety*smooth(.17,.61,q.L/S)
  const turn=EW[e+3]-.5,free=smooth(.15,.43,Math.abs(turn))
  EW[e+1]+=t*(turn*2.7+.66*(q.r-.5))
  EW[e+2]+=t*(free-.48)*.82
  EW[e+5]=mix(EW[e+5],(.14+.80*q.r)*(1-.9*free),t)
 }
 if(curl)for(let i=0;i<nw;i++){
  const j=a.A[i*4],e=9*i
  if(j<0)continue
  // Blending opposite turns at the nape straightens both locks.
  if(h.brushed){
   const keep=1-curl.gather*smooth(.28,.86,h.wave)
   for(let k=0;k<4;k++)a.W[4*i+k]=mix(k===0?1:0,a.W[4*i+k],keep)
  }
  const q=list[G[j]]
  EW[e+5]=mix(EW[e+5],.56+.25*q.r,curl.gather*.45)
 }
 const stray=(curl ? .19+curl.frizz*1.18 : 1)*(o.stray??1)
 const PW=new Float32Array(nw*KW*4);between(P,KG,a.A,a.W,WR,o.wave?EW.map((v,i)=>i%9===7?0:v):EW,c,KW,nw,(.030+.085*mess)*stray,PW)
 // Some wisps turn across the crown of the next lock. Move a
 // group together, across its own path and slightly above it,
 // leaving the short roots and the combed ends in place.
 const weave=variety*(1-.46*clamp(h.tidy??.5)**3)
 if(weave&&o.name==='short'&&KW>=3)for(let i=0;i<nw;i++){
  const g=a.A[4*i],start=4*i*KW
  if(g<0)continue
  const q=list[G[g]],weight=weave*smooth(.28,.65,q.L/S)*smooth(.08,.51,q.y)
  if(!weight)continue
  const peak=.36+.39*q.r,side=.73*(2*q.a-1)+.68*(2*EW[9*i+3]-1)
  const lift=weight*(.65+.70*EW[9*i+3])*S
  // A loose wisp can ride over a neighbour halfway across a side part.
  const skew=h.comb==='side'?smooth(.19,.76,Math.abs(side))*.87/(.55+side*side):0
  const across=lift*(.122+.109*skew)*side,above=lift*(.045+.036*skew)*side*side
  const middle=start+4*Math.max(1,Math.floor(peak*(KW-1)))
  const vector=unit(sub(PW.subarray(middle+4,middle+7),PW.subarray(middle-4,middle-1)))
  const up=unit(sub(PW.subarray(middle,middle+3),HD.c))
  const shift=add(mul(cross(vector,up),across),up,above)
  const left=Math.max(.02,peak-.43),right=Math.min(1,peak+.51)
  for(let k=1;k<KW-1;k++){
   const t=k/(KW-1),f=smooth(left,peak,t)*smooth(right,peak,t)
   for(let d=0;d<3;d++)PW[start+4*k+d]+=f*shift[d]
  }
 }
 const w3=new Float32Array(nw*KW*3);for(let i=0,j=0;i<PW.length;i+=4,j+=3){w3[j]=PW[i];w3[j+1]=PW[i+1];w3[j+2]=PW[i+2]}
 // A loose fibre in the brushed section can lie between four wisps.
 const short=o.name==='short',loose=o.name==='loose'
 const neighbours=o.swept||o.brushBack>.35||short||loose?4:o.wave?1:2
 const K=o.K||22,b=beside(WR,WS,nw,R,side,n,.045*S,neighbours),E=new Float32Array(n*9);for(let i=0;i<n;i++){const e=i*9,wild=r()<.02+.05*mess?1.8:1;E[e]=1-o.ragged*r()*.5;E[e+1]=clamp(normal(r)*wild,-2.2,2.2);E[e+2]=clamp(normal(r)*wild+(wild>1?.8:.1),-2.2,2.4)/* not one of them stands a hand's breadth off */;E[e+3]=r();E[e+4]=.5+1.5*r();E[e+5]=clamp(o.wisp*(.4+1.2*r()))/(wild>1?3:1)*(o.tuft?o.tuft(list[i]):1);if(o.wave){const j=b.A[i*4];E[e+6]=EW[j*9+6]+normal(r)*.10*(o.wave.loose??.3);E[e+7]=EW[j*9+7];E[e+8]=EW[j*9+8]*(.85+.3*r())}}
 // The comb has already wound these locks. Keep the same random
 // variation for the fibres without winding each one a second time.
 if(curl)for(let i=0;i<n;i++){
  const e=9*i
  E[e+5]=mix(E[e+5],.72,curl.gather*.38)*(o.silver&&h.clumping==null?1-.53*o.silver:1)
  E[e+7]=0
 }
 // Short hairs cannot stray as far from the comb as the long
 // hair over them. Let fine fibres share the wave without all
 // pulling towards the same guide.
 const thinning=o.thinning||0
 if(short||loose)for(let i=0;i<n;i++){
  const q=list[i],e=9*i
  const side=short?smooth(.43,.73,Math.abs(q.x))*smooth(.69,.24,q.y):0
  E[e+5]*=loose?.40:1-.85*side
  E[e+1]*=loose?.63:1-.78*side
  E[e+2]*=loose?.50:1-.79*side
  if(thinning)E[e]*=1-thinning*(.38+.32*smooth(.16,.01,q.edge))
 }
 o.growth?.tips(list,nw,b.A,E,part)
 // A side part leaves short hairs on the outside of the comb.
 // Shorten whole wisps and let a few fine fibres cross them.
 const partedTop=short&&h.comb==='side'&&variety
 if(partedTop)for(let i=0;i<n;i++){
  const j=b.A[4*i],e=i*9
  if(j<0)continue
  const peak=smooth(.2,.62,list[i].y)*variety
  const pick=EW[9*j+3]
  const slip=smooth(.58,.98,pick)
  E[e]*=1-peak*(.53*slip+.29*E[e+3]**5)
  E[e+5]*=1-.78*peak*slip
  E[e+1]+=peak*slip*2.7*(EW[9*j+4]-1)
  E[e+2]+=peak*slip*(1.1+E[e+3])
 }
 const T=new Float32Array(n*K*4);between(w3,KW,b.A,b.W,R,E,c,K,n,(.022+.05*mess)*stray,T)
 /* cut, and how wide it is along its way */
 const I=SI.ink.book(n),wide=(o.width||.0011)*mix(.8,1.2,clamp(h.thick??.4)),U=HD.U,W1=new Float32Array(K)
 // Tied hair and cropped hair both taper above the ear.
 // Use a separate stream so the part and locks stay in place.
 const fringe=ctx.rnd('above the ear')
 const quiff=h.style==='now-quiff'
 const measured=SI.freeRoots(h)&&!(o.bald>=1||h.bald>=1)
 const swept=loose&&part&&!h.fringe&&!h.brushed
 const border=o.growth?.fine&&h.line!=='sharp'&&(o.tied||quiff||swept)?frontBorder(list,HD):null
 // Give loose silver hairs a range of widths within each lock.
 const silver=o.silver||0
 /* The same taper along every hair, gentler where cut blunt. */
 const base=new Float64Array(K),blunt=new Float64Array(K),tip=new Float64Array(K)
 for(let k=0;k<K;k++){const t=k/(K-1),end=smooth(.7,1,t);base[k]=mix(.62,1,smooth(0,.08,t));blunt[k]=1-.35*end;tip[k]=loose&&!o.blunt?1-.92*smooth(.67,1,t):1-(o.name==='short'?.93:.65)*end}
 for(let i=0;i<n;i++){const q=list[i],O=i*K*4,wd=wide*(1+(.60+1.01*variety)*(r()-.5))*mix(.5,1,smooth(-.02,.10,q.edge));let end=1;if(o.floor&&o.blunt){const fl=(o.floor(q)+(r()-.5)*(o.uneven??.03))*S;for(let k=1;k<K;k++){const y1=(T[O+k*4]-c[0])*U[0]+(T[O+k*4+1]-c[1])*U[1]+(T[O+k*4+2]-c[2])*U[2];if(y1<fl){const y0=(T[O+k*4-4]-c[0])*U[0]+(T[O+k*4-3]-c[1])*U[1]+(T[O+k*4-2]-c[2])*U[2];end=(k-1+clamp((y0-fl)/((y0-y1)||1)))/(K-1);break}}}
  let Lq=T[O+(K-1)*4+3]*end;if(end<1){for(let k=1;k<K;k++){const x=k/(K-1)*end*(K-1),j=Math.min(K-2,x|0),u=x-j,s=O+j*4;for(let e=0;e<3;e++)W1[e]=T[s+e]+(T[s+4+e]-T[s+e])*u;T[O+k*4+3]=0;/* from the root on every place is read before it is written over, because end < 1 only looks back at what lies further on */V[0]=W1[0];V[1]=W1[1];V[2]=W1[2];(out[k]||=[0,0,0]);out[k][0]=V[0];out[k][1]=V[1];out[k][2]=V[2]}for(let k=1;k<K;k++){T[O+k*4]=out[k][0];T[O+k*4+1]=out[k][1];T[O+k*4+2]=out[k][2]}}
  const [rx,ry,rz]=q.rest
  // The long hairs taper at the temple, but above the ear they
  // still run at full width into the tie.
  const overEar=o.tied?smooth(.28,.44,rz)*smooth(.93,.73,rz)*smooth(7.13,7.35,ry):0
  const rim=o.name==='short'?smooth(.24,.43,rz)*smooth(.91,.78,rz)*smooth(7.10,7.36,ry):overEar
  const soft=(1-.84*rim)*smooth(.52,.67,Math.abs(rx))*smooth(7.71,7.44,ry)*smooth(.02,.31,rz)*smooth(1.02,.87,rz)*smooth(.208,.022,q.edge)
  // At the temple small groups begin at different distances
  // inside the hairline. A sharp line-up keeps its straight edge.
  const blend=o.feather?(1-rim)*templeFade(rx,ry,rz):0
  const fine=blend*smooth((o.fade??.17)*.40,-.006,q.edge+.013*Math.sin(71*ry+33*rz)+.01*(E[i*9+3]-.5))
  // Lower temple roots produce down and short swept hairs. The
  // long locks become finer as they meet them, especially on a tie.
  const low=(1-overEar)*templeFade(rx,ry,rz)*(o.fade||o.brushBack?smooth(7.77,7.41,ry):smooth(7.49,7.16,ry))
  const clip=short?smooth(.43,.09,Lq/S):0
  const forehead=thinning*smooth(.50,.90,rz+.35*(ry-7.45))
  const sparse=thinning*(1-.63*smooth(.018,.155,q.edge))
  const taperWidth=(loose?.59:1-.65*clip)*(1-.73*sparse)*(1-.73*forehead)
  // Fine hairs continue over the temple below the main sweep.
  const corner=(o.tied||h.style==='now-flow')&&o.feather?(1-overEar)*smooth(.45,.63,Math.abs(rx))*smooth(.41,.70,rz)*smooth(7.78,7.36,ry):0
  const width=(1-.99*corner)*(o.leading?o.leading(q):1)*taperWidth*(1-low*(o.fade||o.brushBack ? .94 : .51))*(1-silver*(.29+.48*E[i*9+3]))*(1-.83*fine)*(soft>0?wd*mix(1,(o.swept?.125:.016)+.14*fringe()**3,soft):wd)*(1-(q.fine||0))
  if(q.lift)o.growth.end(HD,q,T,O,K,Lq)
  const taper=end<1?blunt:tip
  const first=o.growth?.fine&&o.name!=='loose'?smooth(7.38,7.70,ry)*smooth(.56,.85,rz)*smooth(.13,.009,q.edge):0
  const rootWidth=width*(o.behindEar?o.behindEar(rx,ry,rz,E[i*9+3]):1)*(1-.69*first)
  for(let k=0;k<K;k++)T[O+k*4+3]=rootWidth*base[k]*taper[k]
  // The full lock is many hairs across. Near the edge, they
  // emerge at different distances from the front. Let each
  // lock build up its width over the first few millimetres.
  if(o.growth?.fine&&width>0&&rz>.61&&ry>7.38&&q.edge<.36){
   // The first centimetre follows the scalp before the lock rises.
   const seat=brow(rx,ry,rz)*smooth(.36,.09,q.edge)*(h.comb==='up'?.45+.5*E[i*9+3]:1)
   for(let k=1;k<K;k++){
    const j=O+k*4,arc=Lq*k/((K-1)*S)
    if(arc>.39)break
    const lift=ctx.bare.at(T[j],T[j+1],T[j+2])
    if(lift<.007)continue
    const out=ctx.bare.out(T[j],T[j+1],T[j+2])
    // The brush raises adjacent sections at slightly different
    // distances from the hairline, avoiding a continuous rim.
    const outAt=short?.26+.22*E[i*9+3]:.39
    const lower=(lift-.007)*seat*smooth(outAt,.095,arc)*.97
    for(let d=0;d<3;d++)T[j+d]-=out[d]*lower
   }
  }
  if(q.rootFade&&width>0){
   const fade=1-(1-q.rootFade)**3
   const reach=(.042+o.growth.fine)*((short?.45:1)+.85*E[i*9+3])*S
   for(let k=0;k<K;k++){
    const d=Lq*k/(K-1)
    if(d>=reach)break
    T[O+k*4+3]*=1-.93*fade*smooth(reach,0,d)
   }
  }
  if(border&&width>0&&q.z>-.4){
   // The fine layer keeps its own width. Between these single
   // hairs the denser comb starts at different depths.
   const rise=(quiff?-.021:-.047)+.144*E[i*9+3]-(measured?.057*smooth(7.86,8.0,ry)*brow(rx,ry,rz):0)
   for(let k=0;k<K;k++){
    const j=O+k*4,dx=T[j]-c[0],dy=T[j+1]-c[1],dz=T[j+2]-c[2]
    const z=(dx*HD.F[0]+dy*HD.F[1]+dz*HD.F[2])/S
    if(z<=.12)continue
    const x=(dx*HD.R[0]+dy*HD.R[1]+dz*HD.R[2])/S,y=(dx*U[0]+dy*U[1]+dz*U[2])/S
    const weight=swept?smooth(.61,.46,Math.abs(x))*smooth(.25,.55,z):smooth(quiff?.32:.50,quiff?.15:.31,Math.abs(x))
    if(!weight)continue
    const pos=20+32*x,b=pos|0
    const edge=mix(border[b],border[b+1],pos-b)
    const gap=y-edge-rise+(swept?.028:0)-.115*(ctx.noise(12*x+38,5*edge)-.48)
    T[j+3]*=1-weight*o.growth.scale*smooth(quiff?.21:.187,-.019,gap)*smooth(.12,.49,z)
   }
  }
  if(o.softEnds&&q.kind&&width>0){
   // Locks overlap at the shoulder. A few finer ones continue
   // over the collar rather than ending with the dense sheet.
   const fade=.25+.70*E[i*9+3]
   for(let k=1;k<K;k++){
    const j=O+k*4,drop=(HD.c[1]-T[j+1])/S
    T[j+3]*=1-fade*smooth(.90,1.48,drop)*smooth(.46,.93,k/(K-1))
   }
  }
  if(o.frontTips)Lq=o.frontTips(T,O,K,Lq)
  let grey=o.name==='short'&&h.style==='now-crew'?smooth(.16,.84,Math.abs(q.x))*.44*smooth(-.44,.2,q.z):
    smooth(.35,.6,Math.abs(q.x))*smooth(0,.3,q.z)
  // Grey is scattered shaft by shaft. Let the chance rise towards
  // the temples without colouring the entire wisp the same.
  const toneOf=(tone[b.A[i*4]]??0)*(short?.53:loose?.52:.83)
  grey*=(loose||short?.48:.38)+(loose||short?.52:.62)*clamp(h.greyAt||0)
  // The first silver appears above and in front of the ear, on
  // the short hair at the temple and down through the sideburn.
  if(short){
   const temple=smooth(.42,.76,Math.abs(q.x))*smooth(-.35,.20,q.z)*smooth(.75,.29,q.y)
   grey=Math.max(grey,temple)
  }
  // The clipper takes off the dyed tips at the ear and nape.
  // Keep the colour of the regrowth where only a short shaft remains.
  const cropped=short&&Lq<S*(.25+.29*E[i*9+3])&&smooth(8.13,7.77,ry)>E[i*9+3]
  SI.ink.note(I,i,normal(r),normal(r),toneOf,(.45+.55*r())*(cropped?mix(.43,.88,smooth(.24,.91,h.grey||0)*smooth(7.21,7.88,ry)):1),Lq,SI.ink.across(q.x,q.y,q.z),grey,clamp(.10*smooth(.024,-.04,q.edge)+soft*.12+.15*(q.fine||0)+.10*low))
  if(cropped)I[i*SI.ink.size+10]=1
 }
 return{P:T,K,masses:[],ink:I,mat:{kind:'hair',id:3,hair:{kids:o.kids||5,fan:curl?(o.fan||[.011,.012,.013,.18]).map((v,j)=>j<3?v*(.46+.76*curl.frizz):v):o.fan||[.011,.012,.013,.18],thin:.9,shadowLimit:9,deep:o.deep??.75,fly:stray*(.03+.06*mess)*(o.still??1),wander:stray*(.003+.006*mess)*(o.still??1),vary:.24,swell:(o.swell??.0042)*(1-.77*thinning)}}}}
/* denser at a parting, where all roots are seen, and thinner towards the edge */
const dense=o=>(p,e)=>smooth(-.05,.09,e)*(1+.8*smooth(.22,.04,e))*(p[2]>.55?mix(.35,1,smooth(7.22,7.40,p[1])):1)*(1+2.2*Math.exp(-((p[0]-.05)**2+(p[2]+.22)**2)/.035)*smooth(7.8,8.1,p[1]))*(o.part?1+1.6*Math.exp(-((o.part.side(p[0]*1.05,(p[2]-.43)/.95)/.06)**2))*smooth(7.5,7.9,p[1]):1)
/* the short fine hairs before the edge */
// A bare scalp has edge −.12 in lineOf. The weight must already
// be zero there or grey hairs take root all the way down to the brows.
const down=(ctx,h,o)=>{const M=SI.women,HD=M.headOf(ctx),S=HD.S,r=ctx.rnd('down:'+(o.name||'')),root=strewn(ctx,HD,o,(p,e)=>smooth(-.11,-.02,e)*smooth(.09,.01,e)*(p[2]>.2||p[1]<7?1:0)*(p[2]>.6&&p[1]<7.4?.8:1),r),count=root?(o.downs??2200):0,
 // Short undergrowth above the ear. Some bend backward, others
 // fall across the temple. Keep the existing roots on the brow.
 fringe=count&&strewn(ctx,HD,o,(p,e)=>smooth(.53,.66,Math.abs(p[0]))*smooth(1.,.80,Math.abs(p[0]))*smooth(o.feather?7.90:7.71,7.44,p[1])*
   smooth(o.swept?.08:.24,o.swept?.26:.51,p[2])*smooth(.99,.88,p[2])*smooth(-.121,-.005,e)*smooth(.156,.046,e),r),
 n=count+(fringe?1310:0),K=6,P=new Float32Array(n*K*4),I=SI.ink.book(n);for(let i=0;i<n;i++){const baby=i>=count,q=baby?fringe():root(),n3=unit(sub(q.at,HD.c)),L=(.05+.20*r()*smooth(-.12,.03,q.edge)*(baby?.55:(o.baby||1)))*S;q.side=q.x>=0?1:-1;q.r=r();q.a=r();if(typeof o.up==='function')o.up(q);V[0]=V[1]=V[2]=0
  if(o.name==='loose'&&o.part&&q.z>.32){
   const side=o.part.side(q.x,q.z)<0?-1:1
   V[0]=1.64*side;V[1]=-.12-.88*Math.abs(q.x);V[2]=-.35-.53*Math.abs(q.x)
  }
  else if(baby&&!o.swept){V[1]=-.74+.88*q.a;V[2]=-.91+.82*q.r}
  else o.way(q.x,q.y,q.z,q,V,0)
  // The down grows in the same direction as the long locks. Only
  // these fine hairs end in the first centimetre above the ear.
  const swept=o.swept&&Math.abs(q.x)>.59&&q.y<.34&&q.z>-.58
  // Fine temple hairs break up the upright edge. The shortest
  // lean forward a little across the line.
  const short=swept&&o.feather
  const side=short&&!o.fade?smooth(.66,.88,q.rest[2])*smooth(1.17,1.02,q.rest[2])*smooth(.12,.01,q.edge):0
  if(side){
   V[1]=mix(V[1],-1,side)
   V[2]=mix(V[2],.59*q.r-.17,side)
  }
  const thin=o.fade||o.brushBack?templeFade(...q.rest)*smooth(7.87,7.55,q.rest[1]):0
  if(thin){
   V[1]=mix(V[1],.38,thin)
   V[2]=mix(V[2],-1,thin)
  }
  const grade=(o.grade?o.grade(q.rest):1)*(o.name==='short'?1-(h.style==='now-slick'?.88:.51)*brow(...q.rest):1)
  // The comb supplies the fine roots here. A second layer of
  // independent down leaves a row of dark strokes below them.
  const browWeight=brow(...q.rest)
  const width=grade*(o.growth?.fine?smooth(.91,.18,browWeight):1-.78*browWeight)*(1-.68*(o.thinning||0))*(1-.93*thin)*(swept?.00041+.00052*side:baby?.00036:.00062),scatter=swept?.12:.35
  const t=HD.dir(V[0]+normal(r)*scatter,V[1]+normal(r)*scatter-(swept?0:.15),V[2]+normal(r)*scatter)
  const s=unit(cross(t,n3)),b=normal(r)*(swept?.16:.5),up=(.18+.25*r())*(swept?.57:1)
  const span=swept?mix(.11,1,grade)*mix(1,.32+.44*q.r,side)*clamp(h.temple_wisps_mm??15,0,55)*.01*S*(.54+.46*q.a):L
  for(let k=0;k<K;k++){const e=k/(K-1),l=span*e,j=(i*K+k)*4;for(let d=0;d<3;d++)P[j+d]=q.at[d]+(t[d]*(1-up*.3)+n3[d]*(up*(1-.55*e)))*l+s[d]*b*l*e;P[j+3]=(span?width:0)*(.7+.6*r())*(1-.7*e)}
  // A root on the skin picks up its colour. Through the body of
  // a lock the same amount of skin colour leaves a pale dotted line.
  SI.ink.note(I,i,normal(r),normal(r),0,.8,span,q.x,.3,(swept?.03:baby?.05:.14)+.12*smooth(0,-.1,q.edge))}
 return{sparseRoots:true,P,K,ink:I,masses:[],mat:{kind:'hair',id:3,hair:{kids:1,fan:[0,0,0,0],thin:1,shadowLimit:1,deep:.5,fly:0,vellus:true}}}}
SI.grown=(ctx,h,o)=>{if(o.growth?.fine)ctx.fineRoots=true;o={clear:1,wander:.45,bend:.16,body:.060,up:.30,top:.42,limp:.24,leave:.02,ragged:.12,lock:.22,wisp:.45,...o};const sk=ctx.skinLin||(ctx.skinLin=linear(ctx.spec.skin?.col||'#d8a98e')),strands=[SI.ink.done(SI.again(()=>made(ctx,h,o)),h,{shine:o.shine??.24,skin:sk}),fineInk(SI.again(()=>down(ctx,h,o)),h,{shine:.05,skin:sk})];return{strands,meshes:[]}}
/* Under short hair one sees down between the locks: there lies a ground of hair, not bare skin in the dark. */
const ground=(ctx,h,o,least,part)=>{const f=ctx.fig,R=f.rest,N=f.n,P=f.p,to=new Map(),p=[],uv=[],idx=[],b=linear(h.col||'#5b4632'),g=linear(h.greyCol||'#bdb8ae'),k=clamp(h.grey||0)*(1-.9*clamp(h.greyAt||0)),inside=[],on=new Float32Array(R.length/3).fill(-1);const E=edges(ctx,o.edge);for(let i=0;i<on.length;i++)if(E[i]>0)on[i]=least(R[i*3],R[i*3+1],R[i*3+2],E[i],i);
 for(let i=0;i<f.idx.length;i+=3){const T=[f.idx[i],f.idx[i+1],f.idx[i+2]];if(T.some(v=>on[v]<=0))continue;for(const v of T){let m=to.get(v);if(m===undefined){m=p.length/3;to.set(v,m);const e=mix(-.012,.012,smooth(0,.10,on[v]));p.push(P[v*3]+N[v*3]*e,P[v*3+1]+N[v*3+1]*e,P[v*3+2]+N[v*3+2]*e);uv.push(R[v*3+1],R[v*3]);inside.push(on[v])}idx.push(m)}}
 return idx.length?[{p:new Float32Array(p),uv:new Float32Array(uv),idx:new Uint32Array(idx),mat:{kind:'hair',col:b.map((v,i)=>Math.max(.002,mix(v,g[i]*.8,k)*.75)),shine:0,rough:1,id:3,inside}}]:[]}
/* ---------- ways to comb ---------- */
/* Off a parting to both sides and down; without one: from the crown outwards. back: how much the front hair is led off the face. */
const parted=({part,apart=false,away=1.4,fade=.5,back=.42,down=.5,crown=[.05,.80,-.58]})=>{const C=unit(crown);return(x,y,z,q,V)=>{const d=x*C[0]+y*C[1]+z*C[2];let a=x*d-C[0],b=y*d-C[1],c=z*d-C[2];const l0=Math.hypot(a,b,c),l=l0||1;a/=l;b/=l;c/=l;const near=smooth(.55,.05,l0);if(near>0){/* the whorl */const t=.9*near,u=C[1]*z-C[2]*y,v=C[2]*x-C[0]*z,w=C[0]*y-C[1]*x,m=Math.hypot(u,v,w)||1;a+=u/m*t;b+=v/m*t;c+=w/m*t}const g=part?part.zone(y,z):0;if(part){const s=q.side||(x>=0?1:-1),e=Math.exp(-Math.abs(part.side(x,z))/fade)*g;a+=s*away*e;c-=(back+.25*e)*smooth(-.1,.6,z)*g}else if(apart){/* no line, but what grows in front of the crown goes to its own side all the same */const s=x>=0?1:-1,g=smooth(-.15,.45,z)*smooth(.1,.4,y);a+=s*away*g*mix(1.5,.6,smooth(0,.5,Math.abs(x)));c-=back*1.2*g}c-=back*smooth(.25,.85,z)*smooth(.10,.45,Math.abs(x));c-=2.0*smooth(.50,.80,z)*smooth(.62,.34,y)*smooth(.05,.3,Math.abs(x));b-=down*smooth(.6,-.1,y);V[0]=a;V[1]=b;V[2]=c}}
// Distances on the rest scalp. The profile fixes depth and a frontal
// view can place the two ends independently. Positive z is forward.
function sideburns(h,length,width){
 const pair=[-1,1].map(side=>({
  length:.01*clamp((side<0?h.burn_length_r_mm:h.burn_length_l_mm)??h.burn_length_mm??length,0,66),
  wide:.005*clamp((side<0?h.burn_width_r_mm:h.burn_width_l_mm)??h.burn_width_mm??width,3,36),
  forward:.01*clamp(h.burn_forward_mm??0,-10,16)
 }))
 return x=>pair[x>0?1:0]
}
// The long hair clears the helix. The clippers can reach the scalp
// underneath it. Trace the arch in rest coordinates and continue down
// either side, leaving the raised cartilage itself bare.
function clippedArch(ctx,h,sets,tied,short){
 const buzz=h.style==='now-buzz',coils=/^(h_coily|now-(afro|coils|mohawk))$/.test(h.style)
 if(!buzz&&!coils&&!tied&&!short)return
 const cut=clamp(h.sides_mm??(h.style==='undercut'?4:h.style==='textured'?7:buzz?h.mm??4:coils?10*(h.length_cm??3):12),0,20)
 if(!cut||h.line==='sharp'||h.old||!SI.stubble)return
 const cropped=!tied&&cut<=8
 const under=clamp(h.ear_under??(tied?.48:coils?.36:buzz&&cropped?.43:cropped?.39:.18))
 const burns=sideburns(h,32,17),thick=clamp(h.thick??.5)
 const gap=tied?0:.01*clamp(h.ear_clear_mm??0,0,12)
 const arch=([x,y,z])=>{
  const dx=Math.abs(x)
  if(y<6.78||y>7.72||dx<.52||z<-.15||z>.97)return 0
  const side=burns(x),front=smooth(.59,.72,z),rear=smooth(.38,.23,z)
  // Follow the sides of the helix. The front follows the length
  // of the sideburn, the back continues towards the nape.
  const edge=.77+side.forward+side.wide
  const end=mix(6.88,7.49-side.length,front)
  const bottom=smooth(end-.02,end+.14,y)*smooth(edge+.025,edge-.09,z)
  const top=7.344-.32*rear-.24*front
  const clear=Math.max(smooth(.739,.716,dx),smooth(7.35,7.383,y))
  const room=Math.hypot(z-.49,Math.max(0,y-7.17))-.155-gap
  return bottom*clear*smooth(-.04,.024,room)*Math.max(rear,front,smooth(top-.045,top+.036,y))*
   smooth(7.60,7.41,y)*smooth(-.15,.18,z)*smooth(.52,.63,dx)
 }
 if(cropped){
  ctx.clippedHair=true
  for(const g of sets)if(g?.K===4&&g.mat?.hair&&!g.mat.hair.crown)g.mat.hair.vellus=true
 }
 if(!under)return
 const thin=tied?0:thinningSides(SI.mane.settled(ctx,h).bald)
 const coverage=(1-.58*thin)*under*(tied?.68:buzz?(.18+.82*smooth(.5,2.9,cut))*(.55+.45*clamp(h.side_density??1))*(1-.7*clamp(h.thin||0)):1)
 const tint=SI.mane.settled(ctx,h)
 SI.mane.tintScalp(ctx,Object.assign(arch,{here:true}),tint,(.47+.13*thick)*coverage)
 // The tied layer below follows the bend of the skull. Only
 // the clip needs stubble that ends right here.
 if(tied)return
 const roots=SI.stubble(ctx,{name:'clipped arch',region:arch,
  len:([x,y,z])=>.006+.01*clamp(cut,0,4)*smooth(7.05,7.56,y+.13*smooth(.42,.10,z)),
  flow:([x,y,z])=>[.07*x,-.88,-.41+.30*smooth(.53,.20,z)],
  stand:.56,coil:h.wave??h.coil??0,
  width:.00044,even:true,kids:1,count:17800*coverage*(.78+.34*thick),tint:SI.mane.tintOf(h)})
 if(roots){roots.mat.hair.vellus=true;sets.push(roots)}
}
const thinningSides=bald=>smooth(1.7,3.2,bald||0)
/* The sideburn seen edge on. Neighbouring hairs gather into small
   locks, then separate a little towards the tips. On tied styles
   the comb leads the locks back over the ear. */
SI.grown.temples=(ctx,h,sets)=>{
 const tied=/^(now-(ponytail|bun|messy-bun|claw-clip|half-up)|w-(ponytail|bun))$/.test(h.style)||
  h.style==='now-topknot'&&(!h.fade||h.fade==='none')&&h.sides_mm==null
 const short=/^(textured|undercut)$/.test(h.style)||/^now-(crew|crop|pixie|side-part|slick|undercut|quiff|receding|buzz)$/.test(h.style)
 clippedArch(ctx,h,sets,tied,short)
 if(!tied&&!short&&h.style!=='h_long'&&!/^now-(flow|long|lob|layers|shag|bob|curtain)$/.test(h.style))return
 const burn=sideburns(h,h.burns!=null?100*(7.49-h.burns):short?37:33,14)
 const span=.5*(burn(-1).length+burn(1).length)
 const length=clamp(h.temple_wisps_mm??15,0,55)*.01
 if(!span||!length||h.line==='sharp'||h.old)return
 const HD=SI.women.headOf(ctx),r=ctx.rnd('cheek hairs'),noise=ctx.noise
 const mean=.5*(burn(-1).wide+burn(1).wide),tip=.005*clamp(h.burn_tip_mm??5,0,32)
 const tilt=Math.tan(clamp(h.burn_angle_deg??0,-45,45)*PI/180)
 const fade=.01*clamp(h.temple_fade_mm??(tied?18:12),0,38)
 const curl=clamp(h.temple_curl??(.23+.42*(h.coil||0)))
 const clip=short?clamp(h.sides_mm??(h.style==='undercut'?4:h.style==='textured'?7:h.style==='now-buzz'?h.mm??4:12),0,18):18
 if(!clip)return
 const o={edge:(x,y,z)=>{
  if(Math.abs(x)<.57||z<(tied?.18:.675)||z>1.08||y<6.82||y>7.93)return -9
  // The shorter hairs underneath the tie start on the scalp
  // around the ear and run back into the longer sweep.
  let arch=-9
  if(tied){
   if(Math.abs(x)>.70&&y<7.38&&z>.34&&z<.72)return -9
   const rear=smooth(.52,.30,z)
   const gap=.01*clamp(h.ear_clear_mm??0,0,12)*rear
   arch=Math.min(.79-z,z-.24,7.56-y,y-7.24+.20*rear,
    Math.hypot(z-.49,Math.max(0,y-7.17))-.155-gap)
  }
  const {length:L,wide:width,forward}=burn(x)
  if(!L||z<.675)return arch
  z-=forward*smooth(7.67,7.39,y)
  const high=smooth(7.43,7.77,y)
  const base=y-7.49+L-(z-.80)*tilt-(tied?.55:0)*Math.abs(z-.78)
  const band=mix(tip,width,clamp(base/L))+.025+(tied?1.40:.54)*fade*high
  const drift=.035*(noise(18*y,11*x)-.5)
  return Math.max(arch,Math.min(base,7.67+.55*fade-y,band-Math.abs(z-.763-.108*high-drift)))
 }}
 const root=strewn(ctx,HD,o,([x,y,z],e)=>smooth(-.025,.046,e)*(.45+noise(x*21+3,y*23))*
   smooth(7.83,7.55,y)*(tied?1:smooth(.674,.73,z)),r)
 if(!root)return
 // The hairs just in front of the ear thin with the cut above it.
 const under=clamp(h.ear_under??(tied?.48:.18))
 const density=tied?.96+1.80*under:h.style==='now-buzz'?(.24+.76*clamp(h.side_density??1))*(1-.64*clamp(h.thin||0)):1
 const bare=short?thinningSides(SI.mane.settled(ctx,h).bald):0
 const n=Math.round((1-.76*bare)*density*(short?1450:tied?1960:1350)*clamp((span+.15)/.51,.35,1.42)*clamp((mean+tip+.04)/.135,.5,1.5))
 const K=10,P=new Float32Array(4*n*K),I=SI.ink.book(n),locks=new Map()
 for(let i=0;i<n;i++){
  const q=root(),[x,y,z]=q.rest,s=Math.sign(x),p=q.at
  const group=noise(19*y+3,18*z+7*s)
  const full=smooth(-.036,.093,q.edge+.068*(group-.5)),wave=curl*(.65+.65*group)
  const fall=smooth(short?7.49:7.41,short?7.25:7.16,y+.14*(group-.5))
  // Long wisps are occasional. Along the sweep most ends still
  // lie near the skin, even with a long strand over the cheek.
  const extent=short?Math.min(length,(clip+.8)*.01):Math.min(.164,length)+Math.max(0,length-.164)*r()**6
  const reach=(1-.51*bare)*HD.S*extent*(.4+.6*r())*(.38+.62*full)*(short?1-.40*fall:1)
  const breadth=(h.style==='now-buzz'&&h.line!=='sharp'?1-.84*fall:1)*(1-.55*bare)*(short?.83:tied?.66:.68)*(short?.00077+.00043*r():.00065+.00046*r())*(.44+.56*full)*(.70+.30*smooth(0,7,clip))
  if(tied||(h.style==='h_long'&&h.tucked)||h.tuck>.4){
   // The roots turn under the main sweep. Change azimuth on the
   // skull instead of driving a straight segment through the head.
   // The fine hairs by the ear curl into the sweep at different
   // heights. Keep the low roots translucent down to the tip.
   const angle=Math.atan2(q.x,q.z)
   // A low sideburn ends beside the ear, before its hairs reach
   // the rim. Higher roots can run all the way over it.
   const rim=tied?smooth(.92,.77,z)*smooth(7.11,7.27,y+.24*smooth(.51,.28,z)):0
   const slope=(tied?-.10+.30*group+.07*normal(r):-.25+.61*group+.21*normal(r))+.30*rim*smooth(.59,.79,z)
   const low=smooth(7.49,7.21,y)*(1-rim)
   // The sideburn ends beside the tragus. Comb the longer wisps
   // over the helix, with only loose ends crossing the cartilage.
   const clear=tied?smooth(7.16,7.31,y)*(1-rim):0
   const arc=extent*HD.S*(1.54+1.38*r()+1.28*under)*(.66+.34*full)*(1-low*(tied?.91:.62))
   // A few hairs slip out of a loose bun, but still start
   // tangent to the comb. Give them room to curl at the end.
   const loose=h.style==='now-messy-bun'&&r()<.23?smooth(7.30,7.51,y)*(.24+.44*group):0
   const lift=.008+.041*r()+.029*under+(loose?loose*(.018+.046*r()):0),phase=1.3*normal(r),shade=(.50-.22*full)*(1-.96*rim)
   for(let k=0;k<K;k++){
    const j=4*(i*K+k),t=k/(K-1),d=t*arc/q.r0
    const a=angle+s*(d+.018*wave*Math.sin(PI*t)*Math.sin(phase+t*6))
    const v=clamp(q.y+d*(slope+.41*t-.72*low-.89*loose+clear*(.44+.77*low))+.027*wave*Math.sin(PI*t)*Math.cos(phase+t*6),-.96,.96)
    const w=Math.sqrt(1-v*v),u=w*Math.sin(a),z=w*Math.cos(a)
    const radius=mix(q.r0,HD.skin(u,v,z),smooth(0,.082,d))+HD.S*lift*smooth(0,.14,d)*(1-.66*loose*t*t)
    for(let l=0;l<3;l++)P[j+l]=HD.c[l]+radius*(u*HD.R[l]+v*HD.U[l]+z*HD.F[l])
    P[j+3]=breadth*(.21+.50*full+.25*under+.51*rim)*(.52+.48*smooth(0,.12-.08*low,d))*mix(.32,1,Math.max(rim,smooth(7.23,7.53,y)))*(1-.985*t*t)
   }
   SI.ink.note(I,i,normal(r),normal(r),0,.76,arc,q.x,.1,shade)
   continue
  }
  const back=mix(-1.14,-.25,fall)+.48*(group-.5)+.11*normal(r)
  const down=mix(-.36,-1,fall)+.57*(group-.5)
  const outward=(short?.095+.22*r():.055+.15*r())*(.68+.32*full)
  const phase=group*6.28+.45*normal(r),turn=4.8+3*r()
  const A=unit(HD.dir(s*(outward-(short?.20:.09)*back),down,back)),B=unit(cross(HD.R,A))
  // Stagger the groups. Short clipped hairs may only gather with
  // their immediate neighbours, never reach across a bare patch.
  const cell=Math.min(.042,extent*.32),row=Math.floor((y-7+.03*group)/cell)
  const key=s*1000000+row*1000+Math.floor((z-.8)/cell+.5*(row&1))
  const guide=locks.get(key)
  if(guide==null)locks.set(key,i)
  const pull=guide==null?0:(.16+.19*group)*(.35+.65*full)
  for(let k=0;k<K;k++){
   const j=4*(i*K+k),t=k/(K-1)
   const bend=.16*wave*(Math.sin(phase+t*turn)-Math.sin(phase))+.72*(group-.5)*t*(1-t)
   const rise=s*t*(.16*(1-t)-.17*t*outward+.061*wave*Math.sin(t*turn))
   const join=pull*smooth(0,.58,t)*(1-.32*smooth(.71,1,t))
   for(let d=0;d<3;d++){
    const v=p[d]+reach*(t*A[d]+rise*HD.R[d]+bend*B[d])
    P[j+d]=join?mix(v,P[4*(guide*K+k)+d],join):v
   }
   P[j+3]=breadth*(1+.22*full)*(1-.91*t*t)
  }
  SI.ink.note(I,i,normal(r),normal(r),0,.76,reach,q.x,short?1:.1,.025+.14*(1-full))
 }
 const set={P,K,ink:I,masses:[],mat:{id:3,kind:'hair',hair:{kids:1,fan:[0,0,0,0],thin:1,deep:.55,shadowLimit:1,fly:0,vellus:true}}}
 set.sparseRoots=true
 if(h.clip)clipLine(ctx,HD,h.clip).trim({strands:[set]})
 fineInk(set,h,{shine:.05,skin:ctx.skinLin||linear(ctx.spec.skin?.col||'#d8a98e')})
 sets.push(set)
}
SI.grown.parted=parted
// The ends separate into flat locks where they pass the ear.
// Use the order of the hairs around the head at that height so
// neighbours share the turn, wherever they started on the scalp.
/* Long loose hair beside the face and the neck. One: how far each side is gathered behind the ear (left, right: of x above and below 0). Two: is the hair long enough to cross the chin? */
const besideNeck=SI.loop('hairBesideNeck',{P:'f32 inout',H:'f64',bare:'solid',K:'int',S:'num',one:'int',left:'num',right:'num',two:'int'},(P,H,bare,K,S,one,left,right,two)=>{
 // Draw the gathered side behind the ear, then follow the neck
 // until the ends spread over the shoulder. The free side
 // bows out farther. Do not push an inside lock through skin.
 if(one)for(let i=0;i<P.length;i+=4*K){
  for(let j=i+4;j<i+4*K;j+=4){
   const dx=P[j]-H[0],dy=P[j+1]-H[1],dz=P[j+2]-H[2]
   const y=(dx*H[6]+dy*H[7]+dz*H[8])/S
   if(y>.56||y<-1.65)continue
   const x=(dx*H[3]+dy*H[4]+dz*H[5])/S
   if(Math.abs(x)<.51)continue
   const side=Math.sign(x),hold=side>0?left:right
   const a=smooth(.56,.07,y)*smooth(-1.65,-.68,y)*smooth(.51,.92,Math.abs(x))*smooth(0,4,(j-i)/4)
   const push=(.023+.085*hold)*S*a
   if(!push)continue
   const gap=bare.at(P[j],P[j+1],P[j+2])
   const inward=Math.min(Math.max(0,gap-.035)*.72,push)
   for(let d=0;d<3;d++)P[j+d]-=side*H[3+d]*inward
  }
 }
 // Hair interpolated between locks on opposite shoulders can pass
 // through the chin. Guide that hair past the temple on its own side.
 if(two)for(let i=0;i<P.length;i+=4*K){
  let side=0
  for(let j=i+4;j<i+4*K;j+=4){
   const dx=P[j]-H[0],dy=P[j+1]-H[1],dz=P[j+2]-H[2]
   const y=(dx*H[6]+dy*H[7]+dz*H[8])/S
   if(y>.40||y<-1.92)continue
   const z=(dx*H[9]+dy*H[10]+dz*H[11])/S
   if(z<.18)continue
   const x=(dx*H[3]+dy*H[4]+dz*H[5])/S
   if(!side)side=x<0?-1:1
   if(x*side>.72)continue
   const a=smooth(.40,-.12,y)*smooth(-1.92,-1.05,y)*smooth(.18,.57,z)
   const push=(.72-side*x)*a*S*side*smooth(.72,.49,side*x)
   for(let d=0;d<3;d++)P[j+d]+=H[3+d]*push
  }
 }
})
const axes=HD=>Float64Array.of(...HD.c,...HD.R,...HD.U,...HD.F)
/* H: the middle of the head, then its directions to the right, up and forward. */
const freeEnds=SI.loop('hairFreeEnds',{P:'f32 inout',H:'f64',solid:'solid',noise:'noise',K:'int',S:'num',amount:'num',bend:'num',covered:'int'},(P,H,solid,noise,K,S,amount,bend,covered)=>{
 const PI=Math.PI,TAU=2*PI
 const along_=(j,d)=>((P[j]-H[0])*H[d]+(P[j+1]-H[1])*H[d+1]+(P[j+2]-H[2])*H[d+2])/S
 for(let i=0;i<P.length;i+=4*K){
  const end=i+4*(K-1)
  let ear=i
  while(ear<end&&along_(ear,6)>-.26)ear+=4
  if(ear>=end)continue
  const x=along_(ear,3),z=along_(ear,9),s=x<0?-1:1
  const side=smooth(.41,.78,Math.abs(x))
  if(!side)continue
  const band=3.4*Math.atan2(z,Math.abs(x))+.75*noise(4*x,3*z)
  const lock=band-Math.round(band)
  const phase=TAU*(noise(.65*band+8,7*s+3)+.19*band)
  const loose=noise(9*x+5,9*z+2)
  const strength=amount*side*(.70+.6*loose)
  const angle=.76*(noise(1.46*band,2*s)-.5)
  // Group by where the lock clears the cheek. The whole lock
  // shares one motion towards its centre while its ends turn.
  let mid=ear
  while(mid<end&&along_(mid,6)>-.83)mid+=4
  const mx=s*along_(mid,3),mz=along_(mid,9)
  const offset=.10*noise(4*mz,2*s)
  const position=mx+.20*mz-offset
  const centre=Math.round(position*5)/5
  const drift=centre-position
  const curl=TAU*noise(centre*4+s,2*s+4)
  const split=smooth(.08,.38,loose)*side*amount*S
  const gather=-.060*Math.sin(TAU*lock)
  for(let j=ear+4;j<=end;j+=4){
   const y=-along_(j,6),fall=smooth(.28,1.12,y)
   if(!fall)continue
   const t=(j-ear)/(end-ear),a=phase+3.4*y+angle*t*t
   const along=fall*strength*S
   const sweep=bend*(.102*Math.sin(2.85*y+curl)+.065*Math.sin(4*curl))
   const ease=smooth(.46,.93,y)*split*(1-.74*(1-bend)*smooth(1.6,2.4,y))
   const gatherEnd=clamp(centre+offset-s*along_(j,3)-.20*along_(j,9),-.18,.18)
   const across=covered?
     along*(.14*Math.sin(a)+.11*Math.sin(phase)+2.5*gather+.16*(loose-.5)*t):
     along*(bend*.055*Math.sin(a)+.07*Math.sin(phase)+gather+.085*(loose-.5)*t)+
      ease*(.85*mix(drift,gatherEnd,t)+sweep)
   const turn=bend*(along*(.068*Math.cos(a)-.045*Math.sin(a+.6*t))+.094*ease*Math.cos(2.85*y+curl))
   for(let d=0;d<3;d++)P[j+d]+=s*H[3+d]*across+H[9+d]*turn
   const gap=solid.at(P[j],P[j+1],P[j+2])
   if(gap<.012&&gap>-.23){
    const o=solid.out(P[j],P[j+1],P[j+2])
    for(let d=0;d<3;d++)P[j+d]+=o[d]*(.012-gap)
   }
   P[j+3]*=1-.68*clamp(strength)*smooth(.66,1,t)
  }
 }
})
function looseEnds(ctx,b,HD,amount,wave,covered=false){
 const set=b?.strands?.[0]
 if(!set?.P||!amount||set.K<12||set.mat?.hair?.coil)return
 freeEnds(set.P,axes(HD),ctx.solid,ctx.noise,set.K,HD.S,amount,.34+.66*smooth(.0,.32,wave),+covered)
}
/* Long hair lies behind the shoulders or before them, never on top: front 0..1, how much of it comes forward. */
const shoulders=(ctx,HD,reach=1)=>{
 const S=HD.S,C=ctx.fig.chest
 return(rx,ry,rz,q,V)=>{
  const dy=-ry/S
  if(dy<.25)return
  const lx=(rx*C.right[0]+rz*C.right[2])/S,lz=(rx*C.front[0]+rz*C.front[2])/S
  const sd=lx>0?1:-1,g=reach*smooth(.25,.75,dy)*smooth(2.6,1.9,dy)
  const ff=q.kind?1.56*smooth(q.aim,q.aim-.43,lz):-1.2*smooth(-.75,-.35,lz)
  // Each lock has its own resting place across the shoulder.
  const li=-1.44*smooth(q.kind?(q.fall??.72):.53,q.kind?1.13:1.04,Math.abs(lx))
  for(let k=0;k<3;k++)V[k]=(C.front[k]*ff+C.right[k]*sd*li)*g
 }
}
/* From the lobe of the ear to the chest, one length or in layers, with or without a fringe, straight or in waves.
   length dm below the lobe (0 lobe, .35 jaw, .9 shoulder, 1.6 chest), part -1..1 | false, fringe, fringeKind, sweep, volume 0..1, wave 0..1, layers 0..1.6, front 0..1, behind +-1, ends 'in' | 'out' | 'straight', slant, mess 0..1 */
SI.grown.loose=(ctx,h)=>{const M=SI.women,w=M.start(ctx,h),HD=w.HD,S=w.S,n=ctx.noise,part=h.split_mm!=null?M.parting(ctx,clamp(h.split_mm,-38,38)/36):h.part===false?null:M.parting(ctx,+(h.part??.7)),below=h.length??.25,low=-.60-below,young=smooth(13,5,ctx.age)/* a child's hair is finer, and there is less of it */,vol=(h.volume??.45)*(1-.45*young),wv=clamp(h.wave||0),lay=h.layers||0,fr=h.front??.5,turn=h.ends||(typeof h.tips==='string'&&h.tips[0]!=='#'?h.tips:below<.75?'in':'straight')
 // A lock has a cut of its own. Vary that length independently
 // of the fine ends within it. Some hang further than the rest.
 const crossing=clamp(h.crossing??(.47+.25*wv+.21*w.mess))
 const spread=.01*clamp(h.tip_spread_mm??(12+13*wv+8*w.mess),0,40)
 const drift=q=>{
  // The cut follows a section. Shorter hairs break away before
  // the last turn, and the long points end at different levels.
  if(!spread)return 0
  const length=n(4*q.z+12,3*q.y+q.x)
  return spread*(.83-2.7*length+1.21*(q.a??.5)**3)
 }
 const zone=h.fringe?q=>q.rest[2]>1.0&&q.y>.45&&Math.abs(q.x)<.48:null,floor=q=>low+drift(q)+lay*(.42*smooth(.1,.85,q.z)+.22*smooth(.2,.95,q.y))+(h.slant||0)*q.z*.5
 const toShoulder=h.style==='h_long'&&fr>0||h.style==='long2015'?smooth(.34,.75,below):smooth(.82,1.25,below)
 // On one side more hair can slip over the shoulder, and
 // on the other the front locks may fall behind the collar.
 const over=ctx.rnd('hair over shoulder')
 const forward=(over()<.5?-1:1)*(.28+.73*over())*crossing*4*fr*(1-fr)
 const overCollar=h.style==='now-long'||h.style==='now-lob'
 const collar=ctx.spec.wear?.some(item=>item?.id==='outer_hoodie'&&item.hood!=='up'||item?.collar==='hood')
 const kind=toShoulder?q=>{
  if(fr<=0||h.behind&&q.x*h.behind>-.05)return 0
  const side=q.x<0?-1:1
  const bias=forward*side
  // The shoulder behind the lighter section shows through.
  // Leave the explicit all-back and all-forward styles alone.
  const shift=overCollar&&bias>0?(collar?.93:1.86)*bias:
    overCollar&&!collar?1.18*bias:.54*bias
  const line=mix(.50,-.45,fr)+shift
  return q.z>line+(n(q.x*3+9,q.z*3+q.y*2)-.5)*.5?1:0
 }:null
 const o={name:'loose',softEnds:overCollar,collar,silver:smooth(.07,.46,h.grey||0),part,crossing,apart:clamp(h.lock_mm??8.5,4,14)*.01,edge:w.edge,way:parted({part,apart:!part,back:h.fringe?.22:.42}),kind,mess:w.mess,body:mix(.021,.070,vol),up:mix(.10,.36,vol),bend:mix(.11,.18,vol),fall:toShoulder?shoulders(ctx,HD,toShoulder):null,floor,blunt:!wv&&turn==='straight'&&!lay,uneven:mix(.02,.10,clamp(lay+w.mess*.5)),ragged:.078+.10*lay+.09*w.mess,
  ends:turn==='in'?{r:.55,turn:.85}:turn==='out'?{r:.24,turn:1.35,out:true}:null,wave:wv>.03||h.wave_diameter_mm?{size:mix(1.25,.55,wv),wide:.006+.105*Math.pow(wv,.85),loose:.3+.5*w.mess}:null,/* A long shaft still has to follow the skull beside the part: points
   more than 25 mm apart would cut through the scalp and leave it bare. */
  K:Math.max(wv>.03||h.wave_diameter_mm?32:22,Math.min(42,Math.ceil((2.9+below)*4))),width:.0011*(1-.16*young),
  len:q=>{
   q.aim=mix(.42,1.14,smooth(mix(.45,-.35,fr)-.1,.75,q.z))
   q.fall=(h.style==='now-long'?.65:.50)+.27*(1-q.aim)+.25*(n(4*q.z+12,3*q.y+q.x)-.5)-.20*smooth(1.8,3,below)
   return(Math.max(0,Math.asin(clamp(q.y,-1,1)))*.98+Math.abs(q.z)*.12+.5-floor(q)+Math.min(0,q.y)*.9)*1.06+.15},...h.cut}
 // Keep the roots of a short brushed cut above its hem, including
 // the fine down below the main locks. Round the corners at the nape.
 o.edge=h.brushed||h.tuck>0?sideLine(h,o.edge,false):burnsOf(h,o.edge)
 if(h.brushed&&below<.28){
  const edge=o.edge,level=7.42+low+.055
  o.edge=(x,y,z)=>Math.min(edge(x,y,z),y-level-.13*x*x+smooth(.04,.44,z))
 }
 if(h.ringlets>0)o.still=0
 // A comb runs over the temple, then back over the ear. The
 // loose length can only fall once it has passed behind the rim.
 const tuck=clamp(+h.tuck||0),drop=clamp(+h.tuck_drop_mm||0,0,45)*.01,roll=clamp(+h.roll_mm||0,0,30)*.01
 // A loose section may have been pushed behind an ear. Keep a
 // few pieces free on the heavy side, especially near the face.
 const casual=h.tuck==null&&!h.brushed&&/^now-(bob|lob|layers|long|shag|curtain)$/.test(h.style)
 const hand=ctx.rnd('ear sweep')
 const sweep=hand()<.5?1:-1,near=.84+.16*hand(),far=hand()<.22?.60+.20*hand():.08+.22*hand()
 const behind=q=>{
  if(!casual)return tuck
  const side=(q.side||Math.sign(q.x))===sweep?near:far
  const free=smooth(.12,.79,q.z)*(.43+.52*(q.a??.5))
  return side*(1-.47*free**2)*(1-.19*smooth(.3,.72,q.z))
 }
 if(tuck||casual){
  o.leave=.02-.42*(casual?.27:tuck)
  o.lay=(q,P,at,K)=>{
   // Lead the hanging lengths behind the ear even if the last
   // turn of a curl would otherwise carry them over the rim.
   for(let i=1;i<K;i++){
    const j=(at+i)*3,p=HD.localAt(P,j),x=Math.abs(p[0])/S,y=p[1]/S,z=p[2]/S
    if(x<.38||z<-.65||y>.38||y< -1.65)continue
    const through=smooth(.38,.73,x)*smooth(.38,.02,y)*smooth(-1.65,-.80,y)*smooth(-.65,-.15,z)
    // The free length still comes forward over the shoulder.
    // Turn the middle over the ear, releasing it below the jaw.
    const release=casual&&q.kind?smooth(-1.56,-.88,y):1
    const a=through*behind(q)*release*smooth(0,.35,i*q.L/(K-1))
    if(a<=0)continue
    const back=Math.max(0,z+(casual?.44:.45))*S*a
    for(let d=0;d<3;d++)P[j+d]-=HD.F[d]*back
   }
  }
 }
 if(tuck||h.brushed||casual){
  o.swept=!casual
  // A brush turns the low roots straight back. The locks spread
  // as they climb the round corner above the temples.
  const comb=h.brushed?smooth(.58,.26,wv):0
  if(comb){
   o.clear=1-.94*comb
   o.wander=.45-.23*comb
   o.apart*=1-.31*comb
   o.brushBack=comb
  }
  const usual=o.way
  o.way=(x,y,z,q,V)=>{
   usual(x,y,z,q,V)
   const crown=h.brushed?smooth(-.65,.05,z)*smooth(.26-.24*comb,.65-.29*comb,y):0
   const top=part?crown*smooth(.0,.48,Math.abs(part.side(x,z))):crown
   // A strand caught behind the ear turns down gradually.
   // Change the point of that turn from one section to the next.
   const ear=behind(q)*(casual&&q.kind?1-.75*smooth(-.10,-.44,y):1)*smooth(.24,.71,Math.abs(x))*smooth(-.65,-.13,z+.09*(q.swing||0))*smooth(-.60,-.18,y)
   const back=Math.max(top,ear)
   // A brush opens into a fan. Spread out from the middle
   // gradually so the rolled section joins the hair at the sides.
   // The brush first lifts the central roots straight back.
   // The fan opens farther up, beyond the bend in the forehead.
   const fan=top*(.43+.75*comb+.45*(q.swing||0))*(1-comb*smooth(.90,.47,y))
   V[0]=mix(V[0],(.22+fan)*x,back)
   const lower=drop*smooth(-.32,.22,z)*smooth(.04,.46,y)*smooth(.24,.57,Math.abs(x))
   const side=ear*(1-top)
   const fall=side*smooth(.31,-.27,z)*smooth(-.28,.25,y)
   V[1]=mix(V[1],mix(.36,-.30,smooth(.08,-.42,z))-4.6*lower-.52*fall,back)
   V[2]=mix(V[2],-1.6,back)
   if(h.style==='now-flow'){
    const front=smooth(.41,.78,z)*smooth(.50,.18,Math.abs(x))*comb
    V[0]*=1-.81*front
    V[1]+=front*.72
   }
  }
 }
 if(roll||tuck||h.brushed||part||h.roll_l_mm||h.roll_r_mm){
  const up=o.up,bend=o.bend,rise=q=>smooth(.12,.72,q.z)*smooth(.14,.58,q.y)*(1-drop*1.9*smooth(.12,.5,Math.abs(q.x)))
  // Hair on either side of a part can leave the scalp at different angles.
  const lift=q=>{
   const mm=q.side>0?h.roll_l_mm:h.roll_r_mm
   if(mm!=null)return clamp(mm,0,30)*.01
   const near=part?smooth(.52,.05,Math.abs(part.side(q.x,q.z))):0
   return h.roll_mm==null?.061*near:roll
  }
  o.up=q=>(typeof up==='function'?up(q):up)*(1-.63*tuck*smooth(.40,.85,Math.abs(q.x)))+rise(q)*(lift(q)*(casual?.72:1.25)+(h.brushed?.35-.26*(o.brushBack||0):0))
  o.bend=q=>(typeof bend==='function'?bend(q):bend)+.46*rise(q)*lift(q)
 }
 if(crossing){
  const comb=o.lay
  o.lay=(q,P,at,K)=>{
   if(comb)comb(q,P,at,K)
   // Bend the free length across neighbouring locks, keeping the
   // turn tangent to the head and the hair clear of the shoulder.
   // Locks from adjacent roots follow one broad bend. The
   // finer wave is added later along the length of each lock.
   const band=3.1*q.z+.71*q.y+.64*n(q.x*4+10,q.z*2+10)
   const phase=2*PI*(band*.45+.09*q.a),freq=(.28+.32*q.r)*2*PI
   const amp=crossing*(.066+.12*wv)*S
   const side=q.x<0?-1:1,lean=2*n(band+5,side*3+9)-1
   for(let i=Math.max(2,q.from);i<K;i++){
    const j=(at+i)*3,p=HD.localAt(P,j),r=Math.hypot(p[0],p[2])
    if(r<.44*S)continue
    const l=(i-q.from)*q.L/(S*(K-1))
    const release=smooth(0,.64,l)*smooth(.32,.68,r/S)
    if(!release)continue
    const a=amp*release*Math.sin(l*freq+phase)
    // A free sheet can fan out again below the shoulder.
    const fan=h.style==='now-long'?smooth(.28,1.30,l)*(.054+.43*(n(4*q.z+9,q.x*4)-.5)):0
    const sway=.067*lean+.078*Math.sin(phase+.6*l*freq)+.074*(q.r-.5)
    const flare=release*crossing*(fan+(h.style==='now-long'?1.15:1)*sway)*S
    for(let k=0;k<3;k++)P[j+k]+=a*(HD.R[k]*p[2]-HD.F[k]*p[0])/r+flare*side*HD.R[k]
    const d=ctx.solid.at(P[j],P[j+1],P[j+2])
    if(d<.012&&d>-.18){
     const n=ctx.solid.out(P[j],P[j+1],P[j+2])
     for(let k=0;k<3;k++)P[j+k]+=n[k]*(.012-d)
    }
   }
  }
 }
 const ww=dense(o);if(zone)o.weight=(p,e)=>ww(p,e)*(1-section(p,e+.10)*.97)/* the long hair reaches a little into it, so that no bare line parts the two */
 o.growth=growth(ctx,{...h,tufts_mm:0},true)
 const b=SI.grown(ctx,h,o)
 if(collar||h.style==='now-long')b.strands[0].mat.hair.shadowLimit=1
 function seatPart({P,K}){
  if(!part||!casual)return
  // Let the first bend lie on the scalp. The hair stands
  // progressively farther off it towards the sides of the head.
  const {c,R,F,U}=HD
  for(let j=0;j<P.length;j+=4*K){
   for(let i=j+4;i<j+4*K;i+=4){
    const dx=P[i]-c[0],dy=P[i+1]-c[1],dz=P[i+2]-c[2]
    const v=(dx*U[0]+dy*U[1]+dz*U[2])/S
    if(v<.29)break
    const radius=Math.hypot(dx,dy,dz)
    const x=(dx*R[0]+dy*R[1]+dz*R[2])/radius
    const z=(dx*F[0]+dy*F[1]+dz*F[2])/radius
    const d=Math.abs(part.side(x,z))
    const w=smooth(.83,.37,d)*smooth(.29,.69,v)*smooth(-.75,-.13,z)
    if(!w)continue
    const lift=ctx.bare.at(P[i],P[i+1],P[i+2])
    if(lift<.018)continue
    const rate=.88*w*(1-.40*smooth(.26,.65,d))
    const press=(lift-.018)*rate
    for(let k=0;k<3;k++)P[i+k]-=(P[i+k]-c[k])*press/radius
   }
  }
 }
 seatPart(b.strands[0])
 if(casual||below>.55&&!tuck)besideNeck(b.strands[0].P,axes(HD),ctx.bare,b.strands[0].K,S,+casual,sweep>0?near:far,sweep>0?far:near,+(below>.55&&!tuck))
 const taper=clamp(h.nape_taper??(h.brushed?.45*smooth(.28,-.20,below):0))
 const width=[h.low_r_mm,h.low_l_mm].map(v=>clamp(+v||0,-25,55)*.01)
 if(taper||width.some(Boolean)){
  // Taper against the nape, or turn the lower part of a bob out
  // under the ears and back towards the shoulder. Keep roots fixed.
  const {P,K}=b.strands[0],{c,R,U,F}=HD
  for(let i=4;i<P.length;i+=4){
   const k=i/4%K
   if(!k)continue
   const x=P[i]-c[0],y=P[i+1]-c[1],z=P[i+2]-c[2]
   const v=(x*U[0]+y*U[1]+z*U[2])/S
   if(v>.12||v< -1.96)continue
   const a=(x*R[0]+y*R[1]+z*R[2])/S,f=(x*F[0]+y*F[1]+z*F[2])/S
   const w=smooth(0,.24,k/(K-1))
   const out=width[a>0?1:0]*Math.sign(a)*w*smooth(.20,.63,Math.abs(a))*smooth(-.20,-.94,v)*smooth(-1.96,-1.13,v)
   const tight=taper*w*smooth(.10,-.62,v)*smooth(-1.7,-.85,v)*smooth(-.24,-.63,f)
   if(out)for(let j=0;j<3;j++)P[i+j]+=out*R[j]
   if(tight){
    const d=ctx.solid.at(P[i],P[i+1],P[i+2])
    if(d>.034){
     const n=ctx.solid.out(P[i],P[i+1],P[i+2])
     for(let j=0;j<3;j++)P[i+j]-=n[j]*Math.min(.33,d-.034)*tight*.91
    }
   }
  }
 }
 if(tuck&&h.brushed){
  // The comb passes above the roll of the ear. Tuck the short ends
  // under that roll too, including the fine hairs between locks.
  const sides=[-1,1].map(side=>HD.local(ctx.fig.near([side*.85,7.30,.46]).at))
  for(const {P} of b.strands)for(let i=0;i<P.length;i+=4){
   const dx=P[i]-HD.c[0],dy=P[i+1]-HD.c[1],dz=P[i+2]-HD.c[2]
   const x=dx*HD.R[0]+dy*HD.R[1]+dz*HD.R[2]
   if(Math.abs(x)<.46*S)continue
   const ref=sides[x>0?1:0],y=(dx*HD.U[0]+dy*HD.U[1]+dz*HD.U[2]-ref[1])/S
   if(y>.16||y<-.49)continue
   const z=(dx*HD.F[0]+dy*HD.F[1]+dz*HD.F[2]-ref[2])/S
   const a=smooth(-.32,-.13,z)*smooth(.27,.12,z)*smooth(-.49,-.25,y)*smooth(.16,.02,y)
   const shift=clamp(Math.abs(x)-Math.abs(ref[0])+.14*S,0,.24*S)*a*smooth(.10,.82,tuck)
   if(shift)for(let k=0;k<3;k++)P[i+k]-=Math.sign(x)*HD.R[k]*shift
  }
 }
 const newRoots=firstHairs(ctx,h,o,HD)
 if(newRoots)b.strands.push(newRoots)
 if(h.burn_angle_deg!=null&&h.brushed)trimBurns(ctx,h,HD,b)
 if(h.ringlets>0&&SI.coily){
  // Use locks from the comb as the centres of spring curls. Space
  // the sample across the head so the same sweep survives underneath.
  const {P,K}=b.strands[0],stride=K*4,total=P.length/stride
  const count=Math.min(total,Math.round(460*clamp(h.ringlets)))
  const guides=new Float32Array(count*stride)
  for(let i=0;i<count;i++){
   const j=Math.floor((i+.5)*total/count)*stride
   guides.set(P.subarray(j,j+stride),i*stride)
  }
  const rad=clamp(h.ring_mm??17,5,32)*.005
  if(count)b.strands.push(SI.coily.corkscrews(ctx,h,{P:guides,K},{rad,pitch:rad*3.1,puff:rad*.92,combed:true,name:'combed curls'}))
 }
 if(part&&!ctx.covers.length){
  // At the part the comb leaves some roots just across the line.
  // Follow the skull for a few millimetres before rising into
  // either bank. Thin the crossings when a wide part is requested.
  const fill=clamp(h.part_fill??.46)*smooth(4,.3,h.part_width_mm??.72)
  const {P:A,K:L}=b.strands[0],source=[]
  for(let j=0;j<A.length;j+=4*L){
   const v=HD.localAt(A,j),r=Math.hypot(...v),[x,y,z]=v.map(t=>t/r)
   if(y<.37||part.zone(y,z)<.32)continue
   const off=part.side(x,z)
   if(Math.abs(off)<.082)source.push({x,y,z,r,off})
  }
  if(fill&&source.length){
   const r=ctx.rnd('short part roots'),K=6,m=Math.ceil(fill*1600)
   const P=new Float32Array(m*K*4),ink=SI.ink.book(m)
   for(let i=0;i<m;i++){
    const q=source[Math.floor(source.length*r())]
    const across=r()<.084+.26*smooth(.28,-.35,q.z)
    const side=(q.off<0?-1:1)*(across?-1:1)
    const stem=.05+.092*r(),reach=side*stem,comb=(r()-.84)*.09
    const width=(.00029+.00036*r())*(across?.51:1)
    const up=.006+.024*r()
    for(let k=0;k<K;k++){
     const t=k/(K-1),j=(i*K+k)*4
     const v=unit([q.x+reach*t,q.y,q.z+comb*t])
     const rad=mix(q.r,HD.skin(...v),smooth(0,.63,t))+S*up*t
     P.set(HD.world(...v,rad),j)
     P[j+3]=width*(1-.98*t*t)
    }
    SI.ink.note(ink,i,normal(r),normal(r),0,.76,stem*S,q.x,.1,.11)
   }
   const set={P,K,ink,sparseRoots:true,masses:[],mat:{id:3,kind:'hair',hair:{kids:1,thin:1,fan:[0,0,0,0],deep:.48,shadowLimit:1,fly:0}}}
   b.strands.push(fineInk(set,h,{shine:.07}))
  }
 }
 if(!tuck&&below>.12)looseEnds(ctx,b,HD,crossing,wv)
 if(h.style==='now-flow'||h.style==='long2015'){
  const long=h.style==='long2015'
  // Keep the brushed ends against the nape, where the head
  // curves in sharply underneath the ear.
  const {P,K}=b.strands[0],{c,R,U}=HD
  for(let i=0;i<P.length;i+=K*4)for(let j=i+4;j<i+K*4;j+=4){
   const dx=P[j]-c[0],dy=P[j+1]-c[1],dz=P[j+2]-c[2]
   const y=(dx*U[0]+dy*U[1]+dz*U[2])/S
   if(y>0)continue
   const x=(dx*R[0]+dy*R[1]+dz*R[2])/S
   // When a guide flips over the rim of the ear, followers
   // diverge into a fan. Leave those tips at the ear.
   if(!long&&Math.abs(x)>.94&&y<-.18){
    const from=Math.max(i,j-20)
    for(let k=from;k<i+K*4;k+=4)P[k+3]*=smooth(j,from,k)
    break
   }
   const over=Math.abs(x)-(long?.89-.26*smooth(-.13,-1.13,y):.81-.26*smooth(-.12,-.60,y))
   if(over<=0)continue
   const ease=smooth(0,-.25,y)*smooth(0,3,(j-i)/4)
   const inward=(over-.074*(1-Math.exp(-over/.074)))*ease*S
   for(let d=0;d<3;d++)P[j+d]-=Math.sign(x)*inward*R[d]
  }
 }
 if(h.style==='now-bob'||h.style==='long2015'){
  // Turn short hanging ends in around the cheek and neck.
  const {P,K}=b.strands[0],{c,R,U}=HD
  for(let i=0;i<P.length;i+=4*K){
   for(let k=1;k<K;k++){
    const j=i+k*4,dx=P[j]-c[0],dy=P[j+1]-c[1],dz=P[j+2]-c[2]
    const y=(dx*U[0]+dy*U[1]+dz*U[2])/S
    if(y>0)continue
    const x=(dx*R[0]+dy*R[1]+dz*R[2])/S,t=k/(K-1)
    const a=smooth(0,-.8,y)*smooth(.59,.98,Math.abs(x))*smooth(.28,.88,t)
    if(a){
     const gap=ctx.solid.at(P[j],P[j+1],P[j+2])
     const shift=Math.min(.18*S,Math.max(0,(gap-.064)*.62))*a
     for(let d=0;d<3;d++)P[j+d]-=Math.sign(x)*shift*R[d]
    }
    P[j+3]*=1-.77*smooth(.75,1,t)
   }
  }
 }
 // Colour follows the finished cut. A bent guide can be longer
 // than a fibre that cuts across the turn or stops at the shoulder.
 const main=b.strands[0],{P,K,ink}=main
 if(casual){
  // When two locks pass opposite ears, a fibre between their
  // paths can double back through the skull. Omit just that fibre.
  const {c,R,U}=HD
  for(let i=0;i<P.length;i+=4*K){
   for(let j=i+4;j<i+4*K;j+=4){
    const dx=P[j]-c[0],dy=P[j+1]-c[1],dz=P[j+2]-c[2]
    const y=dx*U[0]+dy*U[1]+dz*U[2]
    if(y<-.32*S)break
    if(y>.56*S||Math.abs(dx*R[0]+dy*R[1]+dz*R[2])>.36*S)continue
    if(ctx.bare.at(P[j],P[j+1],P[j+2])<-.18*S){
     for(let k=i+3;k<i+4*K;k+=4)P[k]=0
     break
    }
   }
  }
 }
 for(let i=0,k=0;i<P.length;i+=4*K,k+=SI.ink.size){
  let span=0
  for(let j=i+4;j<i+4*K;j+=4){
   const x=P[j]-P[j-4],y=P[j+1]-P[j-3],z=P[j+2]-P[j-2]
   span+=Math.sqrt(x*x+y*y+z*z)
  }
  ink[k+4]=span
 }
 if(h.tips||h.roots||h.sun!==0)main.recolour(h)
 const fine=clamp(h.flyaways??(.24+.27*w.mess))
 if(fine>0)b.strands.push(flyaways(ctx,{flyaway_mm:18,...h,flyaways:fine},HD,b.strands[0],false,!tuck&&below>.12))
 if(h.fringe){
  const front=fringe(ctx,h,w,part)
  if(h.fringeKind==='curtain'){
   seatPart(front[0])
   // Let the fringe curve around the brow and onto the side locks.
   const {P,K}=front[0],{c,R,U}=HD
   for(let i=0;i<P.length;i+=4*K)for(let k=1;k<K;k++){
    const j=i+k*4,dx=P[j]-c[0],dy=P[j+1]-c[1],dz=P[j+2]-c[2]
    const x=(dx*R[0]+dy*R[1]+dz*R[2])/S,y=(dx*U[0]+dy*U[1]+dz*U[2])/S
    const a=smooth(.41,.78,Math.abs(x))*smooth(.8,.14,y)
    if(!a)continue
    const gap=ctx.bare.at(P[j],P[j+1],P[j+2])
    const shift=a*Math.max(0,Math.min((gap-.043)*.90,(Math.abs(x)-.73)*S))
    for(let d=0;d<3;d++)P[j+d]-=Math.sign(x)*shift*R[d]
    P[j+3]*=1-.93*smooth(.5,1,k/(K-1))
   }
  }
  b.strands.push(...front)
 }
 return b}
/* Hair drawn back to a tie. Every hair goes the shortest way over the head from its root to the knot, as a comb and a band leave it: what grows before the ear goes up over it, with a parting the front sweeps to its side first. It lies close to the skull, a few mm, and grows thicker only towards the knot, where all of it meets; loosely tied it stands off a little at the crown.
   K direction of the knot on the head, part, gather dm round the knot, loose 0..1 how slack it is, zone(q): what is left out (a fringe)   -> {strands, meshes, at: the knot in the world, out: the way it points, thick: how thick all of it is there, dm} */
// Taper the roots in the gap between temple and ear. Azimuth along
// an 80 mm radius gives the width in the same frame as the hairline.
const burnsOf=(h,edge)=>{
 if(h.burn_length_mm==null&&h.burn_width_mm==null&&h.burn_tip_mm==null&&h.burn_angle_deg==null&&
    h.burn_length_l_mm==null&&h.burn_length_r_mm==null&&h.burn_width_l_mm==null&&h.burn_width_r_mm==null&&h.burn_forward_mm==null)return edge
 const top=7.49,burn=sideburns(h,38,21),tip=clamp(h.burn_tip_mm??6,0,32)/200
 return (x,y,z)=>{
  const was=edge(x,y,z),ax=Math.abs(x)
  if(y>7.60||y<6.70||z<.48||z>1.18||ax<.52)return was
  const az=Math.atan2(ax,z-.50),a=smooth(.82,1.04,az)*smooth(1.50,1.34,az)*smooth(7.59,top,y)*smooth(.52,.64,ax)
  if(!a)return was
  const {length,wide,forward}=burn(x),bottom=top-length
  const t=clamp((y-bottom)/Math.max(.001,length)),d=Math.abs(.80*(az-mix(1.23,1.19,t))+forward)
  const cut=h.burn_angle_deg==null?0:(z-.76)*Math.tan(clamp(h.burn_angle_deg,-45,45)*PI/180)
  return mix(was,Math.min(y-bottom-cut,(mix(tip,wide,t)-d)*2.5),a)
 }
}
SI.grown.burnsOf=burnsOf
// Short sideburns are trimmed after combing. Intersect the last
// segment with the scissor line and leave a blunt end there.
function trimBurns(ctx,h,HD,b,radius=.19){
 const burn=sideburns(h,34,12),slope=Math.tan(clamp(h.burn_angle_deg??0,-45,45)*PI/180)
 const level=[-1,1].map(s=>HD.local(ctx.fig.near([s*.78,7.49-burn(s).length,.76+burn(s).forward]).at))
 const rim=[-1,1].map(s=>HD.local(ctx.fig.near([s*.79,7.35,.49]).at))
 const clear=clamp(h.ear_clear_mm??4,0,12)*.01
 const tip=clamp(h.burn_tip_mm??3,0,32)*.005
 const splay=h.burn_angle_deg==null?.92:0
 for(const set of b.strands){
  if(!set?.P)continue
  const {P,K}=set
  for(let i=0;i<P.length;i+=K*4){
   const p=HD.localAt(P,i),side=p[0]>0?1:0,ref=level[side],ear=rim[side]
   if(Math.abs(p[0])<.41||p[2]<ear[2]-.54||p[2]>ref[2]+.43||p[1]>ear[1]+.57)continue
   let last=0
   for(let j=i;j<i+K*4;j+=4){
    const q=HD.localAt(P,j),z=q[2]-ref[2]
    // Round the cut over the helix and narrow the hair in front of it.
    const u=q[2]-ear[2],v=q[1]-ear[1]+radius*HD.S
    const arc=Math.hypot(u,Math.max(0,v))-radius*HD.S-clear
    const chin=z>-.135&&z<.35?q[1]-ref[1]-slope*z-splay*Math.max(0,z-tip):1
    const d=Math.min(arc,chin)
    if(d>=0){last=d;continue}
    if(j>i)for(let k=0;k<3;k++)P[j+k]=mix(P[j-4+k],P[j+k],last/(last-d))
    for(let k=j;k<i+K*4;k+=4){P[k]=P[j];P[k+1]=P[j+1];P[k+2]=P[j+2];P[k+3]=0}
    break
   }
  }
 }
}
// Two curves meet at the temple. The taper is measured along the
// scalp, and the rim turns back under it, leaving the pinna bare.
// Keep the original line on the forehead and at the nape.
function sideLine(h,edge,short,course=false){
 const burn=sideburns(h,short?34:27,short?12:13)
 const tip=clamp(h.burn_tip_mm??3,0,32)*.005
 const tilt=Math.tan(clamp(h.burn_angle_deg??0,-45,45)*PI/180)
 const clear=short?clamp(h.ear_clear_mm??4,0,12)*.01:0
 return (x,y,z)=>{
  const was=edge(x,y,z),ax=Math.abs(x)
  if(y>7.72||y<6.73||z<.08||z>1.08||ax<.52)return was
  // The upper helix curves forward. A rectangular exclusion also
  // removes the patch of scalp immediately behind it.
  const rear=.30+.135*smooth(7.14,7.36,y)
  if(ax>.70&&y<7.35&&y>6.80&&z>rear&&z<.68)return -9
  const az=Math.atan2(ax,z-.50)
  const amount=smooth(.78,1.01,az)*smooth(2.08,1.86,az)*smooth(7.71,7.49,y)*smooth(.52,.63,ax)*smooth(6.73,6.91,y)
  if(!amount)return was
  const {length,wide,forward}=burn(x),level=7.49-length
  const t=clamp((y-level)/Math.max(.001,length))
  const d=.80*(az-mix(1.23,1.19,t))+forward*smooth(7.67,7.39,y)
  const taper=Math.min(y-level-(z-.76)*tilt,(mix(tip,wide,t)-Math.abs(d))*1.6)
  const top=7.355+clear+.17*smooth(.65,.94,z)-.46*smooth(.53,.19,z)
  const rim=y-top
  // Let the temple flow into the upper part of the sideburn. The
  // cut still decides the tip and keeps the strip above the ear clear.
  const join=course?Math.min(was,y-level-.38*(7.49-level),(.98-z)*1.5,(z-.676)*2):-9
  // Meet the sideburn around the upper front of the ear. Leave
  // its trimmed tip and the cut at the back of the head alone.
  const link=short?Math.min(
   Math.hypot(z-.49,Math.max(0,y-7.17))-.16-clear,
   y-level-.065*smooth(.70,.86,z),.87-z,(z-.46)*2
  ):-9
  const cut=Math.max(taper,rim,join,link)
  return mix(Math.max(-.24,was),cut,amount)
 }
}
// A few hairs escape the comb. Some come back to the lock in an
// arch, others fall free at the temple or turn down at the nape.
function flyaways(ctx,h,HD,roots,cropped=false,loose=false){
 const r=ctx.rnd('loose ends'),wind=ctx.rnd('free tips'),{P:A,K:L}=roots,N=A.length/(L*4)
 const n=Math.ceil((cropped?1300:1250)*clamp(h.flyaways)),K=30,P=new Float32Array(n*K*4),ink=SI.ink.book(n)
 const reach=clamp(h.flyaway_mm??22,1,55)*.01,nape=clamp(h.nape_wisps_mm??28,0,100)*.01
 // Select strays by where their lock passes the ear. Following
 // only the first few points of a long guide hides them in the crown.
 const edge=[],S=HD.S
 if(loose)for(let j=0;j<A.length;j+=4*L*5){
  if(A[j+3]<=0)continue
  for(let k=1;k<L-3;k++){
   const a=j+4*k,[x,y,z]=HD.localAt(A,a)
   if(y>S*.21)continue
   if(Math.abs(x)>.59*S&&y>-.34*S&&z>-.12*S)edge.push({j,k,x,z})
   break
  }
 }
 const spill=loose&&ctx.rnd('ends past the ear')
 // The comb misses an occasional small tuft. Its hairs share the
 // same path at first, then diverge by a few millimetres and cross.
 for(let i=0;i<n;){
  if(edge.length&&i<.15*n){
   const inward=spill()<.18
   let guide=edge[Math.floor(spill()*edge.length)]
   if(inward)for(let a=0;a<15;a++){
    const q=edge[Math.floor(spill()*edge.length)]
    if(q.z>guide.z)guide=q
   }
   const {j,k,x}=guide,s=Math.sign(x),start=Math.max(0,k-2)
   const group=Math.min(n,i+1+Math.floor(6*spill()**2))
   const length=.46+.53*spill(),sway=reach*(.54+.81*spill()),arch=.5+.36*spill()
   const front=inward?.64+.16*spill():.11*(spill()-.5)
   for(;i<group;i++){
    const end=k+(L-1-k)*Math.min(1,length*(.8+.35*spill()))
    const w=.00029+.00036*spill(),spread=(spill()-.5)*.084
    for(let m=0;m<K;m++){
     const f=end*m/(K-1),idx=Math.min(L-2,Math.floor(f)),a=j+4*idx,o=4*(i*K+m)
     const t=clamp((f-start)/(end-start))
     const bow=smooth(0,arch,t)*(1-.68*smooth(arch,1,t))
     const side=s*(sway*(inward?-.95:1.26)+spread)*bow
     for(let d=0;d<3;d++)P[o+d]=mix(A[a+d],A[a+d+4],f-idx)+
       side*HD.R[d]+(inward?0:front)*bow*HD.F[d]-.09*t*t*HD.U[d]
     if(t>0&&inward){
      // A few shorter hairs fall in front of the ear before the
      // rest of the lock turns back. Keep the bend above the skin.
      const [,,rz]=HD.localAt(P,o)
      const pull=smooth(0,.55,t)*(1-.86*smooth(.73,1,t))
      const dz=(front*S-rz)*pull
      for(let d=0;d<3;d++)P[o+d]+=dz*HD.F[d]
      const gap=ctx.solid.at(P[o],P[o+1],P[o+2])
      if(gap<.012){
       const outward=ctx.solid.out(P[o],P[o+1],P[o+2])
       for(let d=0;d<3;d++)P[o+d]+=(.012-gap)*outward[d]
      }
     }
     P[o+3]=w*(1-.95*smooth(.68,1,m/(K-1)))
    }
    // Ease the change of direction at the cheek and collar.
    for(let pass=0;pass<(inward?2:4);pass++)for(let m=1;m<K-1;m++){
     const a=4*(i*K+m)
     for(let d=a;d<a+3;d++)P[d]=.5*P[d]+.25*(P[d-4]+P[d+4])
    }
    SI.ink.note(ink,i,normal(spill),normal(spill),0,.64,1.3,x,.26,.02)
   }
   continue
  }
  const j=Math.floor(N*r())*L*4,p=[A[j],A[j+1],A[j+2]],u=unit(sub(p,HD.c)),x=dot(u,HD.R),y=dot(u,HD.U)
  const hanging=y<-.19||Math.abs(x)>.69&&y<.38&&r()<.56
  const side=unit(cross(u,Math.abs(y)>.92?HD.R:HD.U)),rise=reach*(.16+.84*r()**1.5)
  const back=smooth(.23,-.21,dot(u,HD.F)),length=hanging?.025+.10*r():.20+.57*r()
  // A short loop lies close to the lock. Limit the rise of its sine
  // arc to keep the slope at the root below about one in one.
  const last=j+4*Math.max(1,Math.floor(length*(L-1)))
  const span=Math.hypot(A[last]-p[0],A[last+1]-p[1],A[last+2]-p[2])
  const height=(hanging?rise:Math.min(rise,.26*span))*(1-.63*clamp(h.tidy??0)**4)
  const fall=hanging?mix(Math.min(nape,reach),nape,back)*(.35+.90*r()):0
  const phase=2*PI*r(),turns=1.5+r()*2,elbow=.25+.52*r(),bend=height*(r()-.5)*.49
  // Most departures are single hairs, a few are small tufts.
  const bunch=r(),stop=Math.min(n,i+(bunch<.52?1:2+Math.floor(10*r()**2)))
  const fan=.09+.31*wind(),curl=.28+.94*wind()
  // Some tips never bend back to the lock. Start on its tangent
  // plane, with a different departure angle for each little tuft.
  // The short free fibres usually start along the outer turn,
  // clear of the dense hair beneath it.
  let split=Math.floor((cropped?.38+.59*wind():.04+.36*wind())*(L-1))
  if((!cropped||h.comb==='side')&&y>.52){
   // A stray near the part clears the surface at the high point
   // of the lock. Avoid starting it down among the darker roots.
   let high=-Infinity,splitAt=split
   for(let k=1;k<=split;k++){
    const a=j+4*k
    const v=A[a]*HD.U[0]+A[a+1]*HD.U[1]+A[a+2]*HD.U[2]
    if(v>high){high=v;splitAt=k}
   }
   split=splitAt
  }
  const at=j+split*4
  const base=A.subarray(at,at+3),up=unit(sub(base,HD.c)),guide=sub(A.subarray(at+4,at+7),base)
  const tangent=unit(add(guide,up,-dot(up,guide))),across=cross(up,tangent)
  const free=!hanging&&wind()<.89&&dot(tangent,tangent)>.5
  const parted=cropped&&h.comb==='side'
  const turn=(wind()-.5)*(parted?1.69:1.12),size=cropped?.076+(parted?.22:.17)*wind():.13+.39*wind()
  const slope=cropped?.16+1.05*wind()**1.7:.21+.53*wind()
  for(;i<stop;i++){
   const end=length*(.81+.36*r()),width=(cropped?smooth(.14,.66,y):1)*(.00020+.00032*r()**1.4)
   const drop=fall*(.8+.4*r()),drift=.066*(r()-.5),lift=height*(.84+.32*r())
   if(free&&wind()<.84){
    // A few centimetres of free hair, following a single arc.
    // The head curves away beneath it even at zero departure angle.
    const run=size*(.78+.34*wind())*smooth(0,.085,reach)**.5
    const angle=turn+fan*(wind()-.5),dir=add(mul(tangent,Math.cos(angle)),across,Math.sin(angle))
    const out=slope*(.72+.57*wind())*Math.min(1,reach/.12)*(1-.35*clamp(h.tidy??0)**3)
    const curve=run*(wind()-.5)*.36
    const start=unit(guide),hook=run*(wind()-.5)*.09
    // Keep the root and follow the guide until the hair breaks free.
    const join=Math.min(split,12),thick=width*(.82+.78*wind())
    for(let k=0;k<join;k++){
     const f=k*split/join,b=j+4*Math.floor(f),o=(i*K+k)*4
     for(let c=0;c<3;c++)P[o+c]=mix(A[b+c],A[b+4+c],f%1)
     P[o+3]=thick
    }
    for(let k=join;k<K;k++){
     const t=(k-join)/(K-join-1),o=(i*K+k)*4,d=run*t
     // Leave the comb tangent to the parent lock. Neighbours
     // share the first bend and fan apart at the last one.
     const open=smooth(0,.39,t)
     const arc=d*(out-d*curl*(cropped?.17+.28*elbow:1.04+.63*elbow))
     const offset=curve*t*t+hook*(smooth(elbow-.21,elbow+.21,t)-t)
     for(let c=0;c<3;c++)P[o+c]=base[c]+mix(d*start[c],d*dir[c]+arc*up[c]+offset*across[c],open)-.24*d*d*HD.U[c]
     P[o+3]=thick*(1-.96*smooth(.65,1,t))
    }
    SI.ink.note(ink,i,normal(r),normal(r),.08,.43,run,x,.3,.02)
    continue
   }
   for(let k=0;k<K;k++){
    const t=k/(K-1),o=(i*K+k)*4,f=t*(L-1)*end,b=j+4*Math.floor(f)
    const wiggle=Math.sin(phase+t*PI*turns),arc=hanging?Math.sin(2*t):Math.sin(PI*t)
    const kink=smooth(elbow-.13,elbow+.10,t)-t
    const a=lift*arc*(1+.15*wiggle),d=t*t*drop,s=t*(.028*wiggle+drift*t)+bend*kink
    // Smooth the sampled guide with a cubic, keeping the root on it.
    for(let c=0;c<3;c++){
     const l=A[Math.max(j,b-4)+c],m=A[b+c],n=A[b+4+c],q=A[Math.min(j+4*(L-1),b+8)+c],g=f%1
     const p=m+.5*g*(n-l+g*(2*l-5*m+4*n-q+g*(3*(m-n)+q-l)))
     P[o+c]=p+a*u[c]+s*side[c]-d*HD.U[c]
    }
    P[o+3]=width*(1-.98*smooth(.42+.21*Math.cos(phase),1,t))
   }
   SI.ink.note(ink,i,normal(r),normal(r),.08,.43,drop+end*1.6,x,.3,.02)
  }
 }
 return fineInk({P,K,ink,loose:true,followCut:cropped,inBand:true,masses:[],mat:{kind:'hair',id:3,hair:{kids:1,fan:[0,0,0,0],thin:1,deep:.4,fly:0}}},h,{shine:.09})
}
// Shorter locks slip out of the tie: before the ear, behind it and at
// the nape. Each leaves with the comb, falls, and waves as it hangs. Its
// hairs keep together at first and fray towards the tip.
function slipped(ctx,h,HD,roots,amount){
 const r=ctx.rnd('slipped locks'),{P:A,K:L}=roots,S=HD.S,temple=[],nape=[]
 for(let j=0;j<A.length;j+=4*L){
  if(!(A[j+3]>0))continue
  const [x,y,z]=HD.local(A.subarray(j,j+3)).map(v=>v/S),side=x<0?0:1
  if(Math.abs(x)<.45)continue
  if(z>.16&&y<.30&&y>-.42)temple.push({j,side,e:z+.35*Math.abs(x)-.25*y})
  else if(z<-.02&&y<-.18&&Math.abs(x)>.56)nape.push({j,side,e:-y+.25*Math.abs(x)})
 }
 // Only roots at the very edge of the hair can fall free of it.
 const edge=list=>list.sort((a,b)=>b.e-a.e||a.j-b.j).slice(0,Math.max(40,list.length>>4))
 const front=[0,1].map(v=>edge(temple.filter(q=>q.side===v))),back=[0,1].map(v=>edge(nape.filter(q=>q.side===v)))
 const wave=clamp(Math.max(h.wave||0,h.curl||0,.6*(h.coil||0))),lean=.28+.44*r()
 const count=Math.round(2+20*amount),K=34,locks=[],down=[0,-1,0]
 for(let i=0;i<count;i++){
  const side=r()<lean?0:1,low=r()<.42,pool=(low?back:front)[side]
  if(!pool.length)continue
  const {j}=pool[Math.floor(pool.length*r())]
  const long=(low?.40+1.10*r():.34+1.45*r()**1.4)*mix(.72,1.12,amount)*S,step=long/(K-1)
  const size=Math.round(mix(3,14+95*r()**2.2,r()**.6)),sag=.06+.13*r(),out=(.05+.20*r())*(1-.4*r())
  const ahead=low?-.10+.16*r():.10*(r()-.35),turn=6.2832*r(),period=(.30+.42*r())*mix(1.25,.72,wave),wide=(.004+.012*r()+.050*wave*(.5+r()))
  let at=[A[j],A[j+1],A[j+2]],to=unit(sub([A[j+8],A[j+9],A[j+10]],at));const path=[at]
  const aside=mul(HD.R,side?1:-1)
  for(let k=1;k<K;k++){
   const t=k/(K-1),hang=sag*smooth(0,.16,t)+.012
   to=unit(add(add(add(mul(to,1-hang),down,hang),aside,out*hang*(1-.9*smooth(.10,.55,t))),HD.F,ahead*hang))
   at=add(at,to,step)
   const gap=ctx.solid.at(...at),clear=.010+.022*smooth(0,.25,t)
   if(gap<clear)at=add(at,ctx.solid.out(...at),clear-gap)
   path.push(at)
  }
  for(let pass=0;pass<3;pass++)for(let k=1;k<K-1;k++)path[k]=path[k].map((v,d)=>.5*v+.25*(path[k-1][d]+path[k+1][d]))
  locks.push({path,long,size,turn,period,wide,aside})
 }
 const n=locks.reduce((a,l)=>a+l.size,0)
 if(!n)return null
 const P=new Float32Array(n*K*4),ink=SI.ink.book(n)
 let i=0
 for(const l of locks)for(let m=0;m<l.size;m++,i++){
  const part=m?.55+.45*r():1,w=.00042+.00040*r(),thick=mix(.6,1.5,clamp(l.size/70)),a=.014*thick*normal(r),b=.014*thick*normal(r),fray=.034*thick*normal(r),off=.55*normal(r),x=dot(l.aside,HD.R)
  for(let k=0;k<K;k++){
   const f=part*k,q=Math.min(K-2,Math.floor(f)),u=f-q,t=f/(K-1),e=k/(K-1),o=4*(i*K+k)
   const ph=l.turn+off*t+6.2832*l.long*t/l.period,grow=l.wide*smooth(.02,.45,t)
   const keep=mix(1,.35,smooth(0,.35,t)),su=Math.cos(ph)*grow+a*keep+fray*t*t,sv=Math.sin(ph)*grow*.7+b*keep+.4*fray*t*t
   for(let d=0;d<3;d++)P[o+d]=mix(l.path[q][d],l.path[q+1][d],u)+l.aside[d]*su+HD.F[d]*sv
   P[o+3]=w*(1-.9*smooth(.72,1,e))
  }
  SI.ink.note(ink,i,normal(r),normal(r),.10,.55,l.long*part,x,.3,.02)
 }
 return fineInk({P,K,ink,loose:true,inBand:true,masses:[],mat:{kind:'hair',id:3,hair:{kids:1,fan:[0,0,0,0],thin:1,deep:.4,fly:0}}},h,{shine:.12})
}
// A single braid takes in hair along the leading edge, from the part
// to the far temple. Several follow the locks already swept to the tie.
function tiedPlaits(ctx,h,HD,part,{P,K}){
 const count=clamp(Math.round(h.plaits),1,36),width=clamp(h.plait_mm??(count===1?12:3),2,18)*.01
 const reach=clamp(h.plait_length_mm??95,30,200)*.01,roots=[],list=[],r=ctx.rnd('front plaits')
 for(let j=0;j<P.length;j+=K*4){
  const [x,y,z]=HD.localAt(P,j),az=Math.atan2(x,z)
  if(y>HD.S*.16&&Math.abs(az)<1.76)roots.push({az,el:Math.atan2(y,Math.hypot(x,z)),j})
 }
 if(!roots.length)return
 function braid(path){
  const p=[path[0]]
  let length=0
  for(let i=1;i<path.length;i++){
   const v=sub(path[i],path[i-1]),d=len(v)
   if(d<.0001)continue
   p.push(add(path[i-1],v,Math.min(1,(reach-length)/d)))
   length+=d
   if(length>=reach)break
  }
  if(length<.12)return
  const pts=SI.resample(p,48),out=unit(sub(pts[0],HD.c))
  for(let i=0;i<pts.length;i++){
   const t=i/(pts.length-1),lift=smooth(0,.15,t)*smooth(1,.76,t)
   pts[i]=add(pts[i],unit(sub(pts[i],HD.c)),(count===1?.036+width*.16:.047+width*.24)*lift)
  }
  const span=t=>width*(.32+.68*smooth(0,.19,t))*smooth(1.03,.82,t)
  list.push(...SI.women.plait(pts,span,{out,n:Math.round(330+width*6400),phase:r()*6.28,lengthPer:count===1?1.08:1.9,twistTone:.72}))
 }
 if(count===1){
  const start=clamp((part?.line(.78)??0)*1.48,-.64,.64),side=start>0?-1:1,path=[]
  for(let i=0;i<=24;i++){
   const az=mix(start,side*1.65,i/24),e=roots.filter(q=>Math.abs(q.az-az)<.095).map(q=>q.el).sort((a,b)=>a-b)
   if(e.length)path.push(HD.on(az,e[Math.floor(e.length*.17)]+width*.44/HD.S))
  }
  if(path.length>2)braid(path.map((p,i)=>i&&i<path.length-1?mul(add(add(path[i-1],p,2),path[i+1]),.25):p))
 }else{
  for(let i=0;i<count;i++){
   const az=mix(-1.22,1.22,(i+.5)/count)
   let best=Infinity,at=-1
   for(const q of roots){
    const d=Math.abs(az-q.az)*2.5+q.el
    if(d<best){best=d;at=q.j}
   }
   braid(Array.from({length:K},(_,k)=>Array.from(P.subarray(at+k*4,at+k*4+3))))
  }
 }
 if(list.length)return SI.women.ropes(ctx,{...h,streaks:null},list,{name:'front plaits',K:32,width:.0021})
}
function crownStreaks(ctx,h,HD,b,low=.48){
 const S=HD.S
 // A top streak follows roots on the crown. Hair on the outside
 // of a lock at the nape is still side hair.
 if(h.streaks?.where==='top'&&h.streaks.col){
  const r=ctx.rnd('ends of streaks')
  for(const set of b.strands){
   const {P,K,col}=set
   const plain=SI.ink.fill({...set,col:null},{...h,streaks:null},{shine:.24}).col
   for(let i=0;i<col.length;i+=4){
    const j=i*K,up=((P[j]-HD.c[0])*HD.U[0]+(P[j+1]-HD.c[1])*HD.U[1]+(P[j+2]-HD.c[2])*HD.U[2])/S
    if(r()>smooth(low,.84,up))for(let k=0;k<4;k++)col[i+k]=plain[i+k]
   }
  }
 }
}
SI.grown.tied=(ctx,h,{w,K,part,gather=.16,loose:slack=.3,skip,name='tied',cut}={})=>{const HD=w.HD,S=w.S,{c,R:X,U:Y,F:Z,skin}=HD,T=unit(K),wv=clamp(h.wave||0),vol=clamp(h.volume??.4),n=ctx.noise,C=[0,0,0]
 const pony=name==="pony"
 const fill=clamp(+h.crown_fill||0),ear=clamp(h.ear_fill_mm??13,0,20)*.01,tight=clamp(h.ear_tight??.72)
 const rollAt=q=>{
  const side=q.side>0?h.roll_l_mm:h.roll_r_mm
  return clamp(+(side??h.roll_mm)||0,0,30)/100
 }
 if(part&&(h.part_length_mm!=null||h.part_slant_mm!=null||h.split_mm!=null)){
  const limit=clamp(h.part_length_mm??105,0,155)*.01
  const start=h.split_mm==null?part.line(.78):clamp(h.split_mm,-38,38)*.01
  const drift=clamp(+h.part_slant_mm||0,-45,45)*.01
  const d=z=>.85*(Math.asin(.78)-Math.asin(clamp(z,-1,1)))
  const line=z=>start+drift*clamp(d(z)/Math.max(.01,limit))
  part={...part,line,side:(x,z)=>x-line(z),zone:(y,z)=>smooth(-.1,.25,y)*smooth(limit+.06,limit-.03,d(z))}
 }
 const crown=clamp(+h.crown_mm||0,0,40)*.01,crop=clamp(+h.roll_cm||0,0,16)*.1
 const across=clamp(+h.roll_across||0,-1,1),span=clamp(h.roll_width_mm??85,24,155)*.005
 const offset=clamp(+h.roll_center_mm||0,-48,48)*.01/S,feather=clamp(h.roll_blend_mm??13,1,25)*.01/S
 const tuft=x=>smooth(span+feather*.6,Math.max(0,span-feather*.65),Math.abs(x-offset))
 const drape=[h.sweep_r_mm,h.sweep_l_mm].map(v=>clamp(+v||0,0,45)/100)
 const ride=(x,y,z)=>{/* no shelf over the ear: it lies in the fold behind it and on the bone above it */const e=smooth(.80,.97,Math.abs(x))*smooth(.40,.10,y)*smooth(-.55,-.30,y),r=skin(x,y,z);return e>0?Math.min(r,mix(r,skin(Math.sign(x)*.80,Math.max(y,.42),z*.8),e*.8)):r}
 /* seen from the front tied hair is widest over the ears, where it bridges from the temple to the back of the head and lies on the ears: 9 mm more than at the corners above (the outlines of 45 women, Face Research Lab London Set) */
 const puff=(x,y,z)=>(.052+.05*slack+.03*vol)*smooth(.60,.90,Math.abs(x))*smooth(.60,.10,y)*smooth(-.56,-.30,y)*smooth(-.9,-.45,z)*smooth(.62,.25,z);
 /* over the brow it stands up out of the skin before it turns back: that steep first centimetre is what shines in the light from in front */const rise=q=>smooth(.10,.55,q.z)*smooth(.35,.62,q.y)*smooth(.62,.36,Math.abs(q.x));
 const over=q=>{/* the point that draws the path aside */const s=q.side,low=smooth(.57,.13,q.y)*smooth(-.43,-.07,q.z)*smooth(.45,.75,Math.abs(q.x)),d=q.x*T[0]+q.y*T[1]+q.z*T[2];let a=q.x+T[0],b=q.y+T[1],e=q.z+T[2];if(Math.hypot(a,b,e)<.35){/* straight opposite: over the top */b+=1}let l=Math.hypot(a,b,e)||1;a/=l;b/=l;e/=l
  if(part){
   // The front turns out of the part. Behind it each successive
   // section goes more directly towards the band. Turning them all
   // across the head leaves two peaks and a ridge over the ear.
   const g=part.zone(q.y,q.z)*smooth(-.35,.35,q.z)
   const near=Math.exp(-Math.abs(part.side(q.x,q.z))/.75)
   const comb=g*mix(.35,1,near)*(1-.91*fill*near)
   const brow=smooth(.15,.74,q.z)
   // The back of a part closes unevenly. Leave an explicit
   // scalp line open and let a few locks cross a filled part.
   const meeting=smooth(.66,.30,q.z)*smooth(.62,.95,near)
   const soft=meeting*(1-smooth(0,2,h.part_width_mm||0))
   const bank=comb*mix(.75,1,brow)*(1-soft*(.13+.30*q.a))
   a+=s*1.07*bank
   b-=.14*bank
   e+=.29*bank*smooth(.1,.7,q.z)
  }else{/* the side hair hangs a little in its way, the top goes straight back */b-=.10*slack*smooth(.2,.7,Math.abs(q.x))}
  // For a deep side part and a low tie the shorter route can pass
  // below the ear. Take the section above the brow over the skull.
  if(q.z>0&&q.y>0){
   const lowTie=smooth(-.04,-.48,T[1]),front=smooth(.04,.40,q.y)*smooth(0,.55,q.z)
   b=Math.max(b,(.39+.32*lowTie)*front)
  }
  // Keep the first bend behind the ear even for a high tie. The
  // second bend takes the hair uphill from there to the band.
  if(low>0){
   const sweep=smooth(.43,.02,q.y)
   const height=.18+.39*Math.max(0,q.y)+(.215-1.6*ear-.12*T[1]-.23*smooth(.23,-.16,q.z))*sweep
   l=Math.hypot(a,b,e)||1
   a=mix(a/l,s*.84,low);b=mix(b/l,height,low);e=mix(e/l,-.45-.14*tight,low)
  }
  a+=(n(q.x*2.2+4,q.z*2.2+q.y+7)-.5)*.09*slack;b+=(n(q.x*2.2+14,q.z*2.2+q.y+3)-.5)*.09*slack;l=Math.hypot(a,b,e)||1;C[0]=a/l;C[1]=b/l;C[2]=e/l;return C}
 // Some sections stay together and others spread out after the
 // first bend. A tight pull leaves less room between the locks.
 const crossing=clamp(h.lock_variety??(.86-.33*(h.tidy??.5)))*(.24+.44*w.mess)
 const o={name,part,tied:true,crossing,swept:true,edge:sideLine(h,w.edge,false),mess:w.mess*.38,face:true,count:21000,shine:.32,K:wv>.05?30:24,KG:24,apart:.059,per:6,lock:.52,wisp:.52,ragged:.02,wander:.16,width:.0010,up:.30,bend:.12,deep:.72,downs:900,baby:1.0,fan:[.009,.010,.011,.16],
  way:(x,y,z,q,V)=>{const k=over(q),d=k[0]*x+k[1]*y+k[2]*z;V[0]=k[0]-x*d;V[1]=k[1]-y*d;V[2]=k[2]-z*d},
  len:()=>1,
  path:(HD,q,P,H,at,KG)=>{
   if(q.kind===1&&crop){
    // Leave the forelock short in front of a transverse part.
    q.L=crop*(.8+.35*q.r)*S
    const comb={...o,way:(x,y,z,q,V)=>{V[0]=across;V[1]=.16;V[2]=-.96+.50*Math.abs(across)},wander:.20,body:.045,top:.54,leave:-.2}
    const lift=rollAt(q)*tuft(q.x);q.up=.4+lift*3.2;q.bend=.16+lift
    return lead(ctx,HD,comb,q,P,H,at,KG)
   }
   const k=over(q),k0=k[0],k1=k[1],k2=k[2],ang=Math.acos(clamp(q.x*T[0]+q.y*T[1]+q.z*T[2],-1,1)),off=gather/(.9)*(.35+.65*Math.sqrt(q.a))*(ang>gather?1:.3);/* it comes in from its own side */let px=0,py=0,pz=0,s=0
   // Let the front section fall across the temple before the pins draw
   // it back above the ear. The roots and the tie stay where they were.
   // A comb turns the locks out of the part at different angles.
   // Their first bend matters most, before the tie pulls them taut.
   const centre=part?smooth(.49,.05,Math.abs(part.side(q.x,q.z))):0
   const turn=part?part.zone(q.y,q.z)*rise(q)*centre*(1-.79*fill):0
   const late=clamp(h.sweep_back||0),drop=drape[q.side>0?1:0]*(1-fill*centre)*smooth(-.1,.65,q.z)*smooth(.12,.48,q.y)*(.85+.3*q.r)
   // Draw a section diagonally across the brow. Follow the skull
   // in azimuth, turning back into the original path above the ear.
   const fall=clamp((q.side>0?h.brow_drop_l_mm:h.brow_drop_r_mm)||0,0,55)*.01/S
   const section=fall&&smooth(.34,.69,q.z)*smooth(.13,.41,q.y)*smooth(.78,.32,Math.abs(q.x))
   // A diagonal sweep lies nearer the forehead than a lock
   // brushed back from the same root. Let the lift return
   // gradually towards the crown and the far side of the part.
   const flat=section*smooth(.06,.32,fall)
   // Neighbours share the turn but lift at slightly different
   // distances from the hairline. Keep a swept corner close.
   const turnOut=rise(q)*(1-.8*flat)
   const loose=crossing*turnOut
   const loft=loose*(.62*(q.r-.5)+.72*q.swing)
   const frontLift=rollAt(q)*(1-.70*flat)*(1+loft)
   // Each group starts to rise and turn at a different point.
   // Preserve the actual root, the last run into the tie and any
   // deliberate drape over the ear.
   const ridge=crossing*smooth(.28,.65,q.y)*smooth(-.1,.58,q.z)*(1-flat)
   const group=n(q.x*8+9,q.z*3+12)-.5
   const bend=n(q.x*6+3,q.z*2+9)-.5
   const pull=!part&&!h.brushed&&h.sweep_l_mm==null&&h.sweep_r_mm==null?
    ridge*(n(4,6)>.5?-1:1)*(.36+.23*slack)*smooth(.65,.25,Math.abs(q.x)):0
   const start=section&&Math.atan2(q.x,q.z)
   for(let i=0;i<KG;i++){const t=i/(KG-1),u=(1-t)*(1-t),v=2*t*(1-t)*mix(.9,1.25,smooth(.6,2.2,ang)),g=t*t;let x=q.x*u+k0*v+T[0]*g,y=q.y*u+k1*v+T[1]*g,z=q.z*u+k2*v+T[2]*g;
    if(turn){
     const roll=turn*smooth(0,.085,t)*smooth(.44,.16,t)
     y+=roll*(.087*(q.r-.40)+.022*Math.sin(t*37+q.a*6.28))
     z+=roll*(.112*(q.a-.53)+.020*Math.sin(t*49+q.r*6.28))
    }
    const drift=q.swing*smooth(0,.29,t)*smooth(.72,.20,t)
    if(loose){
     const roll=loose*smooth(0,.12,t)*smooth(.56,.19,t)
     x+=roll*.14*(q.a-.5)
     y+=roll*.10*q.swing
    }
    x+=.24*drift;y+=q.x*.18*drift
    if(ridge)x+=(ridge*.65*bend+pull)*smooth(.0,.20,t)*smooth(.58,.24,t)
    if(drop){
     // The front section turns around the ear as it descends. Stagger
     // the turns so neighbouring locks overlap along the lower edge.
     const arrival=.32+.12*late+(.08+.08*loose)*(q.r-.5)
     const g=drop*smooth(0,arrival,t)*smooth(.80,arrival,t)
     const curl=smooth(.03,arrival,t)
     y-=g*(.90+.32*q.a)
     z+=g*(.78-.74*late-.76*curl)
     x+=q.side*g*(.25+.36*late)
    }
    if(section&&t>0&&t<.67){
     const u=smooth(0,.245+.085*q.r,t)*smooth(.54,.24,t)
     const a=mix(start,q.side*(1.46+.16*q.a),t*(2.47-.43*t))
     const height=Math.max(.07,q.y-fall*(.93+.14*q.r)*u)
     const radius=Math.sqrt(1-height*height)
     const w=section*smooth(0,.075,t)*smooth(.67,.24,t)
     x=mix(x,radius*Math.sin(a),w)
     y=mix(y,height,w)
     z=mix(z,radius*Math.cos(a),w)
    }
    // A front lock can drape at the temple but cannot fall through
    // the face when the tie is lower than the ear.
    if(drop&&z>0){
     const floor=.27*z*smooth(.02,.42,z)*smooth(.05,.46,q.y)
     y=.5*(y+floor+Math.hypot(y-floor,.11*smooth(0,.15,t)*smooth(.70,.40,t)))
    }
    // A low root on the temple has to climb first, even for
    // a low tie. Turn around the top rim and then descend behind it.
    if(q.z>.23&&q.y<.46){
     const u=z/(Math.hypot(x,y,z)||1)
     const w=smooth(.23,.48,q.z)*smooth(.46,.20,q.y)*smooth(0,.14,t)*smooth(.83,.58,t)
     const floor=.046-.70*u*u
     y+=w*.5*(floor-y+Math.hypot(y-floor,.046))
    }
    const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;
    const near=smooth(.30,0,Math.acos(clamp(x*T[0]+y*T[1]+z*T[2],-1,1))),lift=.085*loft*smooth(0,.14,t)*smooth(.53,.19,t)+crown*smooth(.72-.10*fill,.97,y)*smooth(0,.22-.15*fill,s)*smooth(1,.50,t)+frontLift*rise(q)*mix(tuft(q.x),1,fill*centre)*smooth(0,.14-.035*fill,t)*smooth(.53,.19,t)*(.8+.2*q.r)+drop*(.032+.10*q.r)*smooth(0,.30,t)*smooth(.74,.36,t)+(.022*(1-Math.exp(-s/.10))+(.030+.050*vol)*rise(q)*(1-Math.exp(-s/.14))*(.5+.5*q.r)*(1-.6*t)+(.006+.020*vol)*s)*q.fluff+(.25+slack)*vol*.16*Math.sin(Math.PI*t)*smooth(.74,.98,y)*smooth(.75,-.1,z)+near*near*.055*(.3+q.r)+puff(x,y,z)*(1-.83*tight)*smooth(0,.45,s)*(1-near)*(.35+.65*Math.sqrt(q.r))
    const roll=ridge*smooth(0,.17+.18*bend,t)*smooth(.52,.21,t)
    // Where layers overlap, turn them around the same ridges.
    // Use the point on the head here, so even a short hair
    // rooted under a long one follows the bend above it.
    const top=crossing*smooth(.37,.79,y)*smooth(-.36,.27,z)*smooth(0,.15,s)
    const lane=top?x+.089*Math.sin(z*5.2+x*4+7):0
    const fold=top*(n(10*lane+7,2*z+8)-.51)
    const raised=Math.max(lift*.24,lift*(1-.64*top)+roll*(.24*group+.063*Math.sin(t*23+7*bend)-.052)+.25*fold)
    const r=(i?mix(q.r0,ride(x,y,z),smooth(0,.06,t)):q.r0)+(pony?mix(raised,.045,near*smooth(.65,1,t)):raised)*S,ax=x*r,ay=y*r,az=z*r,w3=(at+i)*3;P[w3]=c[0]+X[0]*ax+Y[0]*ay+Z[0]*az;P[w3+1]=c[1]+X[1]*ax+Y[1]*ay+Z[1]*az;P[w3+2]=c[2]+X[2]*ax+Y[2]*ay+Z[2]*az;H[at+i]=raised*S;if(i)s+=Math.hypot(P[w3]-px,P[w3+1]-py,P[w3+2]-pz)/S;px=P[w3];py=P[w3+1];pz=P[w3+2]}
   q.L=Math.max(.02,s)*S;q.from=KG+2},
  wave:wv>.05?{size:mix(1.1,.45,wv),wide:.004+.045*wv,loose:.3+.5*w.mess}:null,...cut}
 if(crop){
  // Let tied and short strands share a strip of roots at the parting.
  const scatter=ctx.rnd('forelock ends')
  o.kind=q=>scatter()<tuft(q.x)*smooth(.08,.26,q.z)*smooth(.19,.42,q.y)*.87?1:0
 }
 const ww0=dense(o),ww=(p,e)=>ww0(p,e)*(1+4*smooth(-.04,.02,e)*smooth(.24,.05,e)*(p[2]>.2?1:.3))/* drawn back, the line of the brow is bare to the light: it stands closest there */;if(h.fringe){/* where the fringe is parted off, hair stands close, so that the line is not bare */o.weight=(p,e)=>{const g=section(p,e+.06);return ww(p,e)*(1-g*.97)*(1+6*g*(1-g))}}else if(skip)o.weight=(p,e)=>ww(p,e)*(1-skip(p,e))
 o.feather=h.line!=='sharp'&&(h.temple_fade_mm??18)>0
 o.fade=.01*clamp(h.temple_fade_mm??18,0,38)
 o.growth=growth(ctx,{...h,tufts_mm:0},true)
 // The roots behind the ear follow the curve of its attachment.
 // Thin them before they climb into the sweep towards the tie.
 const clear=clamp(h.ear_clear_mm??0,0,12)*.01
 if(clear)o.behindEar=(x,y,z,jitter)=>{
  if(y>7.50||y<6.82||z>.62||z<.02||Math.abs(x)<.46)return 1
  const u=y-7.16,v=z-.343-.33*u
  const d=Math.hypot(v/(.094+clear),u/(.147+.62*clear))
  const fade=smooth(1.35,.72,d+.18*(jitter-.5))
  return 1-smooth(.46,.59,Math.abs(x))*fade*smooth(0,.055,clear)*.98
 }
 // The last centimetre in front of the ear is too short to reach
 // the tie. Let the separate sweep of fine hairs fill that space.
 if(o.feather&&h.temple_wisps_mm!==0){
  const density=o.weight||dense(o)
  o.weight=(p,e)=>density(p,e)*(1-.76*templeFade(...p)*smooth(7.62,7.29,p[1]))
 }
 const b=SI.grown(ctx,h,o),N=HD.dir(...T);b.atTemples='tied';b.at=add(HD.world(...T,skin(...T)),N,.075*S);b.out=N
 const newRoots=firstHairs(ctx,h,o,HD)
 if(newRoots)b.strands.push(newRoots)
 crownStreaks(ctx,h,HD,b,.32)
 if(h.plaits>0){
  const plaits=tiedPlaits(ctx,h,HD,part,b.strands[0])
  if(plaits)b.strands.push(plaits)
 }
 if(h.flyaways>0)b.strands.push(flyaways(ctx,h,HD,b.strands[0]))
 if(h.strands>.02){const fallen=slipped(ctx,h,HD,b.strands[0],clamp(h.strands));if(fallen)b.strands.push(fallen)}
 if(h.fringe)b.strands.push(...fringe(ctx,h,w,part));return b}
/* Hair cut to fall over the brow. kinds: blunt (one line above the eyes), wispy, curtain (parted, to the cheekbones), side, micro */
const FRINGE={blunt:{at:7.40,count:1500,up:.42,sweep:.05,body:.028,mess:.35,uneven:.06,arc:.42,lock:.55}/* cut in one line it still falls apart into strands, lets the brow be seen between them and comes lower at the temples */,wispy:{at:7.34,arc:.4,count:800,up:.45,sweep:.12,body:.03,ragged:.35,mess:.5},curtain:{at:7.15,count:2300,up:.29,sweep:1.31,body:.032,ragged:.26,open:true,slope:1.5},side:{at:7.28,count:2800,up:.6,sweep:1.1,body:.05,ragged:.15,slope:.5},micro:{at:7.55,count:2600,up:.5,sweep:.03,body:.04}}
/* the section a fringe is combed forward from: a triangle, its point behind the middle of the brow, running out at the temples. What is not in it stays with the long hair and frames the face */
const section=(p,e)=>{const x=Math.abs(p[0]),d=x<.56?mix(.50,.06,x/.56):0;return d?smooth(d+.07,d-.05,e):0}
const fringe=(ctx,h,w,part)=>{const HD=w.HD,S=w.S,dice=ctx.rnd('which fringe')(),k=h.fringeKind&&FRINGE[h.fringeKind]?h.fringeKind:h.sweep>.3||dice>.78?'side':dice>.50?'wispy':'blunt',f=FRINGE[k],to=(h.sweep||1)<0||(+h.part||0)<0?-1:1,y0=HD.local(ctx.fig.near([0,f.at-(h.fringeLength?0:0),1.45]).at)[1]/S,mid=(+h.part||0)*.1
 const way=(x,y,z,q,V)=>{const s=f.open?(x>=mid?1:-1):to;V[0]=s*f.sweep*(f.open?1.52:1)*smooth(1.0,.7,Math.abs(x))+x*.25;V[1]=f.open?mix(-.58,-1,smooth(.16,.57,Math.abs(x))):-1;V[2]=f.open?-.58-.64*smooth(.28,.65,Math.abs(x)):.15}
 const b=SI.grown(ctx,h,{name:'fringe',part:null,edge:w.edge,face:true,count:Math.round(f.count*mix(.8,1.2,w.thick*.6)*(1-.25*smooth(13,5,ctx.age))),apart:.06,per:6,K:14,kind:f.open?q=>q.x>=mid?1:0:null,weight:(p,e)=>smooth(-.03,.04,e)*section(p,e),way,up:f.up,bend:.20,body:f.body,limp:.20,leave:-.05,floor:q=>y0-(f.arc||0)*q.x*q.x-(f.slope?f.slope*(f.open?Math.abs(q.x-mid):Math.max(0,q.x*to+.3)):0),uneven:f.uneven??(f.ragged?.16:.02),ragged:f.ragged??.10,mess:Math.max(w.mess,f.mess||0),lock:f.lock??.35,wisp:.6,len:q=>f.open?.56+(q.y-y0)*1.52:.35+(q.y-y0)*1.35,wave:h.wave>.1?{size:.6,wide:.05*h.wave}:null})
 return[b.strands[0]]}
/* The edge of short hair: a man's own line, with his temples, his crown and his sideburns, as a distance */
const lineOf=(ctx,h,w,burns,nape)=>{if(ctx.female||ctx.age<15)return{edge:w.edge,bald:null};const m=SI.mane,o=m.settled(ctx,{burns,nape,...h})
 // The early baldness inferred from a receding temple adds depth
 // at both corners. Do not add that depth a second time where
 // both corners have already been set back explicitly.
 if(h.bald==null&&h.temples>0&&o.bald>0&&o.bald<1.6){
  const recess=Math.min(h.corner_l_mm??h.corner_mm??0,h.corner_r_mm??h.corner_mm??0)
  const marked=smooth(0,12,recess)*smooth(1.6,.91,o.bald)
  o.bald*=1-marked
  o.temples*=1-.76*marked
 }
 const l=m.hairline(h.top_density!=null?{...o,bald:Math.min(o.bald||0,2.52)}:o,ctx.noise);return{edge:(x,y,z)=>{const v=l(x,y,z),e=v<=0?-.12:-.03+.19*Math.min(1,v),t=smooth(.42,.30,z)*smooth(.0,.18,z)*smooth(7.20,7.30,y)*smooth(7.75,7.60,y);return t>0?mix(e,Math.max(e,w.edge(x,y,z)-.015),t)/* round the ear it is cut close to the ear */:e},line:l,bald:o.bald||0,course:Array.isArray(o.course)&&o.bald<1}}
/* Short hair, for everybody: cut with scissors or clippers, combed or not.
   top_cm, front_cm (the hair over the brow), sides_mm, nape_mm, comb 'down' | 'forward' | 'side' | 'back' | 'up', part, volume, wave, tousle 0..1, layered 0..1, fade 'none' | 'taper' | 'low' | 'mid' | 'high' */
// A close clip in the plane of the temple. The two round ends
// belong to the stated length. Use one cut for the ground, the
// scalp tint and all hairs, including those rooted outside it.
function clipLine(ctx,HD,o){
 const side=o.side==='l'?1:-1,ref=HD.local(ctx.fig.near([side*.79,7.40,.43]).at)
 const y=ref[1]+clamp(o.up_mm??18,0,80)*.01,z=ref[2]+clamp(o.front_mm??0,-70,55)*.01
 const angle=clamp(o.tilt_deg??0,-90,90)*PI/180,c=Math.cos(angle),s=Math.sin(angle)
 const r=clamp(o.width_mm??3,1,14)*.005,h=Math.max(0,clamp(o.length_mm??12,2,90)*.005-r)
 const gap=(u,v)=>Math.hypot(u*s-v*c,Math.max(0,Math.abs(u*c+v*s)-h))-r
 const distance=(P,i)=>{
  const q=HD.localAt(P,i)
  return side*q[0]<.28?1:gap(q[1]-y,q[2]-z)
 }
 const trim=b=>{
  for(const set of b.strands){
   if(!set?.P)continue
   const {P,K}=set
   for(let i=0;i<P.length;i+=4*K){
    let u,v
    for(let j=i;j<i+4*K;j+=4){
     const q=HD.localAt(P,j),a=q[1]-y,d=q[2]-z
     if(side*q[0]>.28){
      // A single step of a long lock may span the whole line.
      const step=j===i?0:Math.hypot(a-u,d-v),m=Math.max(1,Math.ceil(step/r))
      let cut=false
      if(Math.abs(a)<r+h+step&&Math.abs(d)<r+h+step)for(let k=1;k<=m;k++){
       if((j===i?gap(a,d):gap(mix(u,a,k/m),mix(v,d,k/m)))>=0)continue
       if(j>i)for(let l=0;l<3;l++)P[j+l]=mix(P[j-4+l],P[j+l],(k-1)/m)
       for(let w=j;w<i+4*K;w+=4){P[w]=P[j];P[w+1]=P[j+1];P[w+2]=P[j+2];P[w+3]=0}
       cut=true;break
      }
      if(cut)break
     }
     u=a;v=d
    }
   }
  }
 }
 return{distance,trim}
}
// Cut the locks above the brow to small points. The outer hairs
// of each lock stop sooner and a few fine ones escape the comb.
const frontTips=(ctx,h,HD,comb,amount)=>{
 const {R,U,F,S,c}=HD,n=ctx.noise,r=ctx.rnd('ends at the brow')
 const fall=comb==='forward'&&h.fringe!=='none'
 const local=(P,i,A)=>((P[i]-c[0])*A[0]+(P[i+1]-c[1])*A[1]+(P[i+2]-c[2])*A[2])/S
 const lock=x=>{const t=x*11+1.6*n(5*x+12,3.8);return t-Math.round(t)}
 return (P,i,K,L)=>{
  const j=i+(K-1)*4
  if(!P[i+3]||L<.05*S||Math.max(local(P,i,F),local(P,j,F))<.39)return L
  if(fall){
   const x=local(P,i,R),y=local(P,i,U),z=local(P,i,F)
   const chance=amount*smooth(.42,.68,z)*smooth(.81,.59,y)*smooth(.63,.35,Math.abs(x))
   if(y>.28&&chance&&r()<.29*chance){
    const u=lock(x),point=1-4*u*u
    const drift=clamp((h.sideways_mm||0)/25+1.35*(n(7*x+8,3.6)-.5)+.56*Math.sign(+h.part||1),-1,1)
    const drop=Math.min(y-.21,.84*L/S,.08+.19*point**2+.095*r())*S
    const curl=.27+.16*r()
    for(let k=1;k<K;k++){
     const p=i+4*k,t=k/(K-1)
     for(let d=0;d<3;d++)P[p+d]=P[i+d]+drop*t*(R[d]*(drift-.4*u*point*t)-U[d]+F[d]*curl*(1.9-t))
     const gap=ctx.bare.at(P[p],P[p+1],P[p+2])
     if(gap<.012){
      const out=ctx.bare.out(P[p],P[p+1],P[p+2])
      for(let d=0;d<3;d++)P[p+d]+=out[d]*(.012-gap)
     }
     P[p+3]*=.62-.52*smooth(.35,.91,t)
    }
    return drop*Math.hypot(1,drift,curl)
   }
  }
  const x=local(P,j,R),y=local(P,j,U),z=local(P,j,F)
  const w=amount*smooth(.39,.66,z)*smooth(.81,.47,y)*smooth(.16,.33,y)*smooth(.68,.35,Math.abs(x))
  if(!w)return L
  const u=lock(x),point=1-4*u*u,a=r()
  const reach=Math.min(.18*S,.35*L)*w
  const drop=reach*(point**2*(.33+.94*a)-.5+.51*a**4)*(fall?1:.54)
  const drift=reach*(.87*(n(7*x+8,3.6)-.5)-u*point*.62)
  for(let k=1;k<K;k++){
   const p=i+4*k,t=k/(K-1),f=smooth(.42,1,t)
   if(!f)continue
   for(let d=0;d<3;d++)P[p+d]+=f*(drift*R[d]-drop*U[d])
   P[p+3]*=1-w*smooth(.40,.92,t)*(.95-.30*point)
  }
  return L
 }
}
const FADES={taper:[7.02,7.30,6.62,6.95],low:[7.12,7.46,6.75,7.10],mid:[7.32,7.72,7.05,7.55],high:[7.52,7.90,7.35,7.88]}
SI.grown.short=(ctx,h)=>{const M=SI.women,w=M.start(ctx,h,{tint:false}),HD=w.HD,S=w.S,n=ctx.noise,L0=lineOf(ctx,h,w,h.burns??7.10,h.nape??6.66),few=clamp((L0.bald||0)-.8)/* where little is left on top it is worn short */;if(few>0)h={...h,top_cm:h.front_cm!=null?h.top_cm:mix(h.top_cm??5,Math.min(h.top_cm??5,(h.sides_mm??14)*.13),few),tousle:mix(h.tousle??.4,.15,few)}
 L0.edge=sideLine(h,L0.edge,true,L0.course)
 if(h.style==='now-slick'&&L0.bald<1&&h.line!=='sharp'&&h.fine_mm!==0){
  // Let the first fine hairs break the combed line. A widow's
  // peak merges into the corners along a shallow curve.
  const base=L0.edge
  L0.edge=(x,y,z)=>{
   const w=brow(x,y,z),e=base(x,y,z)
   if(!w||e>=.16)return e
   const outer=smooth(.04,.31,Math.abs(x))*smooth(.68,.42,Math.abs(x))
   const shift=w*(.079*outer-.035+.035*(n(14*x+6,y*7+9)-.5))
   const ahead=base(x,y+.085+shift,z)
   return mix(e,Math.max(base(x,y+shift,z),ahead-.119),w)
  }
 }
 if(h.style==='now-pixie'){
  const base=L0.edge
  L0.edge=(x,y,z)=>Math.min(base(x,y,z),y-(h.nape??6.98)-.14*x*x+.48*smooth(.0,.50,z))
 }
 const split=h.split_mm!=null,lean=clamp(h.forward_mm||0,0,42)*.01
 const angle=clamp(+h.quiff_deg||0,-80,80)*PI/180,shift=clamp(+h.sideways_mm||0,-55,55)*.01
 const inward=clamp(+h.inward||0)
 const sides=clamp(+(h.sides_back??h.tuck)||0),density=clamp(h.top_density??1)
 const fade=clamp(h.crown_fade_mm??0,0,85)*.01
 const cover=y=>mix(1,density,smooth(7.50,7.97,y))
 // On a balding crown the roots thin gradually. Carry the brow
 // and temple line through the fade, so the part keeps its place.
 const crownDensity=(p,e)=>{
  const y=p[1]+.09*smooth(.28,-.38,p[2])
  const amount=smooth(7.83-fade*.72,7.83+fade*.48,y)
  const retain=Math.min(density,mix(1,.21,clamp((L0.bald-.65)/2.45)))
  return smooth(-.06,.06,e)*mix(1,retain,amount)
 }
 const top=(h.top_cm??5)/10,front=(h.front_cm??(h.top_cm??5)*1.15)/10,side=(h.sides_mm??14)/100,nape=(h.nape_mm??Math.min(h.sides_mm??14,9))/100,comb=h.comb||'forward',vol=h.volume??.5,wv=clamp(h.wave??.1),tou=h.tousle??.4,lay=clamp(h.layered??0)/* cut in layers, no two locks of one length: what makes short hair stand away from the head and end in tips */,F=FADES[h.fade],to=(+h.part||+h.sweep||1)<0?-1:1,part=split?M.parting(ctx,clamp(h.split_mm,-38,38)/36,{end:.06}):comb==='side'?M.parting(ctx,+(h.part||.8)*1.05,{end:-.30}):null,C=unit([.05,.80,-.58]),over=(h.over_cm??.6)/10/* how far the combed hair reaches past the edge of the head */
 const az=p=>Math.atan2(Math.abs(p[0]),p[2]-.5),edge=p=>{const k=smooth(1.6,2.7,az(p)),up=.20*smooth(1.15,.55,az(p));return[mix(F[0],F[2],k)+up,mix(F[1],F[3],k)+up]},high=p=>smooth(7.64,8.26,p[1]+.12*smooth(.7,1.2,p[2])*smooth(.62,.35,Math.abs(p[0]))-.16*smooth(.50,.78,Math.abs(p[0]))*smooth(.25,.8,p[2])-.20*smooth(.1,-.6,p[2]))
 /* on the small side of the parting it is cut like the sides */const small=p=>part&&!split?smooth(-.05,.02,part.side(p[0]*1.05,(p[2]-.43)/.95)*to)*smooth(-.80,-.55,p[2]):0
 const lenOf=p=>{const t=high(p),lo=mix(nape,side,smooth(6.66,7.15,p[1]-.25*smooth(.2,-.3,p[2])*0)),back=smooth(.35,-.35,p[2]);let l=mix(mix(lo,side*1.25,smooth(7.1,7.6,p[1])),mix(top*mix(comb==='back'?.9:.58,1,smooth(-.55,.50,p[2]))/* the crown is cut shorter than the front */,front,smooth(.75,1.25,p[2])),t*mix(.55,1,t)/* it gets longer little by little, so that there is no step */);if(part&&!split){l=mix(l,Math.min(l,side*1.1+.01),small(p));/* on the large side every hair is cut where it reaches the edge of the head, so that it lies on the sides and does not hang over them like a curtain */const go=(.72+to*p[0]/.95)*1.12+over;l=Math.min(l,mix(99,Math.max(side*1.2+.01,go),smooth(.0,.35,t)*smooth(-.75,-.45,p[2])))}if(!F)return l;const[a,b]=edge(p);return l*(.11+.89*smooth(a-.15,b+.025,p[1]))}
 const pitch=h.side_wave_mm?clamp(h.side_wave_mm,14,65)*.01:0
 const feather=front>.20&&['now-quiff','now-crop','now-side-part','now-pixie'].includes(h.style)?clamp(h.front_feather??(.84-.40*(h.tidy??.5))):0
 const tips=clamp(h.separate??0),apart=h.lock_mm==null?.072:clamp(h.lock_mm,4,14)*.01
 // The comb turns down the side of the skull before it reaches
 // the ear. Tilt the locks back more where they cross the rim.
 const close=smooth(.55,.28,side)
 const crop=split?smooth(21,33,Math.abs(h.split_mm)):1
 const flank=(x,y,z)=>smooth(.40,.74,Math.abs(x))*smooth(.86,.43,y)*smooth(-.71,-.25,z)
 const taper=!pitch&&!sides&&comb!=='back'&&h.style!=='now-crew'?close:0
 const across=comb==='side'&&!split
 const blendCut=(h.style==='now-side-part'||h.style==='short2010')&&!pitch&&!sides&&!split&&
  h.beside_mm==null&&h.beside_l_mm==null&&h.beside_r_mm==null
 const upperSide=q=>smooth(.38,.66,Math.abs(q.x))*smooth(.08,.58,q.y)*smooth(.94,.64,q.y)*smooth(-.53,.02,q.z)
 const clipSide=q=>taper*smooth(.97,.63,q.y)*Math.max(smooth(.26,.57,Math.abs(q.x)),smooth(-.32,-.69,q.z))
 const grain=parted({part,back:.2,away:1.5,fade:.8,down:.4}),way=(x,y,z,q,V,arc)=>{grain(x,y,z,q,V);const t=q.high,f=smooth(-.35,.25,z);let a=V[0],b=V[1],c=V[2];if(comb==='forward'){a=mix(a,to*.45+x*.5,t*f*.9);b=mix(b,-.1,t*f*.9);c=mix(c,1,t*f*.9)}else if(comb==='back'){const g=t*.95;a=mix(a,x*.15,g);b=mix(b,.25,g);c=mix(c,-1,g)}else if(comb==='up'){/* from the brow to the crown it goes up and back, and runs on down behind */const g=t*smooth(-.85,-.40,z)*.92;a=mix(a,to*.25*f,g);b=mix(b,mix(.1,.35,f),g);c=mix(c,mix(-1,-.55,f),g)}else if(comb==='side'){c-=(.12+.5*smooth(.8,1.2,top))*t*f;b+=.1*t}
  if(split)a=mix(a,q.side*.60,t*smooth(-.2,.65,q.z))
  if(feather&&comb==='up'&&h.style==='now-quiff'){
   // Show the roots of a swept-up lock before it bends to the side.
   const show=smooth(.42,.71,q.z)*smooth(.69,.33,Math.abs(q.x))*smooth(.91,.55,q.y)
   const f=show*feather*smooth(.19+.25*q.a,.03,arc)
   a*=1-.76*f
   b=mix(b,1.3,f)
   c=mix(c,-.35,f)
  }
  if(q.shortSide){a*=1-.78*q.shortSide;b-=1.4*q.shortSide;c-=.42*q.shortSide}
  if(angle){
   const turn=t*smooth(-.2,.65,q.z)
   a=mix(a,1.3*Math.sin(angle),turn);c=mix(c,-Math.cos(angle),turn)
  }
  if(inward){
   const toward=inward*smooth(-.50,.24,q.z)*smooth(.10,.82,t)
   a=mix(a,-1.7*clamp(x*6,-1,1),toward)
   b+=toward*.36
   c*=1-.62*toward
  }
  if(sides){
   const k=sides*(1-t)*smooth(.28,.65,Math.abs(q.x))*smooth(-.66,-.1,q.z)*smooth(-.45,-.08,q.y)
   a=mix(a,x*.14,k);b=mix(b,.12,k);c=mix(c,-1.7,k)
  }
  /* beside the face and round the ears it lies back and down */const s=(1-t)*smooth(-.3,.2,z);c-=.35*s;/* tousled: every lock has its own mind */const e=tou*mix(.55*lay,1,t)*1.1;a+=(n(x*2.6+5,z*2.6+y+2)-.5)*e+(q.r-.5)*e*.45;c+=(n(x*2.6+19,z*2.6+y+8)-.5)*e+(q.a-.5)*e*.45;
  if(tips){
   const f=tips*smooth(-.2,.46,q.z)
   const temple=f*smooth(.28,.62,Math.abs(q.x))
   a+=(q.a-.5)*t*f*.94
   b-=temple*.84
   c+=(q.r-.5)*f*t*.8
  }
  if(pitch&&q.L){
   // Bend the guides themselves. A short lock over the ear is
   // already ending where a long wave would just begin to turn.
   const k=smooth(.85,.12,t)*smooth(.035,.14,q.L/S)
   const turn=k*(.68+.98*wv)*Math.cos(2*PI*arc/pitch-q.phase)
   a-=turn*z*q.side;c+=turn*x*q.side
   b-=k*.42
  }
  const temple=Math.max(smooth(.50,.80,Math.abs(x))*smooth(.45,.02,y)*smooth(-.48,-.10,z),close*flank(x,y,z))
  if(temple){
   const back=comb==='back'||sides>.65
   const over=smooth(.51,.09,y)
   a=mix(a,.04*x,temple)
   b=mix(b,back?.16:mix(-1.48,-.51,over),temple)
   c=mix(c,back?-1.35:-.78-.38*over,temple)
  }
  if(h.style==='now-crew'&&comb==='down'&&!pitch&&!sides&&!split&&!angle){
   // Follow the fall from the crown through the temple.
   // Change direction through the vertical so adjacent rows
   // do not point away from one another over the ear.
   const k=smooth(-.62,-.13,z)
   const top=smooth(.82,.29,Math.abs(x))*smooth(.08,.56,y)
   const lean=n(q.x*8+9,4*q.z)-.5
   a=mix(a,(.72*to+1.23*lean)*top,k)
   b=mix(b,-1.34+.87*top,k)
   c=mix(c,-.61+1.55*top,k)
  }
  if(comb==='up'){
   // There is no part along the parietal ridge. Turn up into
   // the quiff through the upper temple instead of combing down
   // both sides of that line.
   const bank=(split?smooth(.44,.73,q.y):smooth(.23,.61,q.y))*smooth(-.5,.4,q.z)
   const meet=bank*smooth(.24,.69,Math.abs(q.x))
   a=mix(a,-x*.60,meet)
   b=mix(b,.72,meet)
   c=mix(c,-.85,meet)
   if(split){
    const fill=bank*.52*clamp(h.part_fill||0)
    a=mix(a,-x*.42+.54*(q.swing||0),fill)
    b=mix(b,.85,fill)
    c=mix(c,-.84,fill)
   }
  }
  if(h.style==='now-slick'){
   // Carry the short central forelock back along the scalp, even
   // when the comb has little to gather at a receding temple.
   const set=smooth(.03,.46,q.y)*smooth(-.35,.31,q.z)
   a=mix(a,.22*(h.sweep<0?-1:1),set)
   b=mix(b,.32*z,set)
   c=mix(c,-1.7,set)
  }
  if(q.clipped){
   // Below the ridge the teeth of the comb run in parallel,
   // turning slightly back above the ear and down at the nape.
   const k=q.clipped
   a=mix(a,.07*x,k)
   b=mix(b,-1+.65*smooth(.39,.75,y),k)
   c=mix(c,-.08-.72*smooth(-.36,.40,z),k)
  }
  const back=close*smooth(.05,-.51,z)*smooth(.91,.42,y)
  b=mix(b,-1,back)
  a=mix(a,.16*x,back)
  c=mix(c,-.27,back)
  if(across){
   // The front row goes across and back before it rolls over.
   const row=smooth(.20,.59,q.z)*smooth(.93,.57,q.y)*smooth(.13,.74,t)*smooth(.92,.44,Math.abs(x))
   a=mix(a,-1.31*to,row)
   b+=.74*row
   c-=.68*row
  }
  if(q.shortSide&&!split&&!pitch){
   // Turn the cut side away from the brow without a notch at the part.
   const f=q.shortSide*smooth(.22,.63,q.z)*smooth(.42,.75,q.y)
   a=mix(a,q.side*.60,f)
   b=mix(b,.22,f)
   c=mix(c,-1,f)
  }
  if(blendCut){
   // The upper side lies back underneath the first long locks.
   // Both sections turn together as they pass the temple.
   const join=Math.max(upperSide(q),smooth(.39,.66,Math.abs(x))*smooth(.94,.59,y)*smooth(-.54,.18,z))
   a=mix(a,.19*x,join)
   b=mix(b,-.78+.39*q.y,join)
   c=mix(c,-1.2,join)
  }
  V[0]=a;V[1]=b;V[2]=c}
 const o={name:'short',swept:true,fan:[.010,.012,.014,.18],still:.33,deep:.45,part,edge:L0.edge,face:true,count:h.count||15000,K:pitch?19:wv>.25?15:11,apart,per:2.6,way,body:.045,mess:mix(.15,.6,tou),lock:mix(.05,.28,tou),wisp:mix(.18,.50,tou),ragged:mix(.12,.45,tou),limp:.5,leave:-.25,times:8,wander:.3+.6*tou,top:.9,
  // A root may cross the parting as it is combed. Its length
  // follows the side where the comb lays it, even at a full part.
  len:q=>{
   const smallSide=part&&q.side===(split?Math.sign(h.split_mm):to)
   q.shortSide=smallSide?crop*smooth(.08,.22,part.zone(q.y,q.z)):0
   if(pitch)q.phase=6.28*(q.y/pitch+.63*n(6*q.x+8,5*q.z+9))
   // A few immature hairs at the front reach only part way
   // up the combed lock, scattered through the transition.
   const first=comb==='up'||comb==='side'?brow(...q.rest)*smooth(.16,.015,q.edge):
    h.style==='now-crew'&&h.line!=='sharp'&&h.fine_mm!==0?.86*brow(...q.rest)*smooth(.22,.038,q.edge):0
   const l=(1-.78*first*q.a*q.a)*lenOf(q.rest)*mix(1,.55+.75*q.r,lay)*mix(1,.62+.55*q.a,tips*high(q.rest))
   const blend=smooth(.14,.43,q.y)*smooth(.86,.61,q.y)*smooth(.42,-.33,q.z)
   let cut=mix(l,Math.min(l,side*1.12+.012),q.shortSide*(1-.74*blend))
   if(blendCut){
    const length=side+(.042+.088*q.r)*smooth(.21,.62,q.y)
    cut=mix(cut,length,upperSide(q)*.78)
   }
   // Stagger the low ends of the top over the clipper cut.
   const layer=close*smooth(.28,.65,top)*smooth(.36,-.28,q.z)*smooth(.86,.43,q.y)
   const level=layer*smooth(.03,.24,cut)
   const tail=(.105+.14*q.a)*level*smooth(.56,.19,cut)
   q.clipped=clipSide(q)*smooth(.60,.23,cut)
   return (cut*(1+layer*(q.r-.67)*.52)+tail)*(1-.28*q.clipped*smooth(7.84,7.36,q.rest[1]))
  },tuft:q=>mix(.22,1,high(q.rest)),up:q=>{if(q.shortSide===1){q.high=0;return .10}const t=q.high=high(q.rest)*(1-(q.shortSide||0))*(1-.85*small(q.rest)),l=lenOf(q.rest);return mix(mix(.72,.40,smooth(.05,.30,l)),comb==='up'?mix(.8,1.35,vol)*mix(.42,1,smooth(.0,.9,q.rest[2])):comb==='back'?mix(.35,1.0,vol)*mix(.6,1,smooth(.2,1.1,q.rest[2])):comb==='side'?mix(.3,.85,vol):mix(.45,1.05,vol),t*mix(comb==='back'?.8:.22,1,smooth(-.45,.45,q.rest[2])))*(.93+.14*q.r)},bend:q=>mix(.12,comb==='up'||comb==='back'?mix(.35,.8,vol):mix(.22,.5,vol),q.high),
  wave:wv>.12||h.wave_diameter_mm?{size:mix(1.1,.30,wv),wide:mix(.02,.058,wv),loose:.4+.6*tou}:null,width:.00115,...h.cut}
 // A clipper cut has many short, fine groups. Keep each fan
 // narrow and comb it against the scalp right up to the crown.
 if(h.style==='now-slick'){
  const rise=o.up
  o.up=q=>.31*rise(q)
 }
 if(h.style==='now-pixie'){
  // The long front is combed across the crown, close to the skin.
  const rise=o.up
  o.up=q=>.42*rise(q)
 }
 if(h.style==='now-crew'){
  Object.assign(o,{fan:[.008,.011,.013,.16],still:.25,apart:h.lock_mm==null?.038:apart,
   per:1.75,deep:.25,width:.00089,count:h.count||18500,wisp:.10,lock:.12,ragged:.32,kids:4,
   stray:.31,swell:.0017},h.cut)
  if(o.wave&&h.wave_diameter_mm==null&&!h.cut?.wave)o.wave.wide*=.38
 }
 if(tips||pitch){
  o.lock=mix(o.lock,.87,Math.max(tips,pitch?.66:0))
  o.wisp=mix(o.wisp,.86,tips)
  o.tuft=q=>mix(pitch?.84:.22,1,high(q.rest))
  const up=o.up
  o.up=q=>up(q)*(1-.56*tips*smooth(.34,.66,Math.abs(q.x))*smooth(-.25,.25,q.z))
 }
 const lift=o.up
 o.up=q=>{
  const rise=lift(q)*(h.style==='now-side-part'?1-.35*smooth(.28,.83,q.y):1)
  const front=across?smooth(.27,.64,q.z)*smooth(.96,.57,q.y):0
  return rise*(h.style==='now-crew'?.42:1)*(1-.34*close*flank(q.x,q.y,q.z))*(1-.64*front)
 }
 if(part&&!split)o.lay=(q,P,at,K)=>{
  // Just beyond the parting, the short ends lie close against the temple.
  for(let i=1;i<K;i++){
   const j=(at+i)*3,p=HD.localAt(P,j),r=Math.hypot(...p)||1
   const x=p[0]/r,y=p[1]/r,z=p[2]/r
   const first=blendCut?.075:.22
   if(x*to<first||z<-.45||y<0)continue
   const a=smooth(first,blendCut?.38:.55,x*to)*smooth(-.45,-.08,z)*smooth(0,.28,y)
   const gap=r-HD.skin(x,y,z),limit=.045+.52*side
   const k=Math.max(0,gap-limit)*a/r
   for(let d=0;d<3;d++)P[j+d]-=(P[j+d]-HD.c[d])*k
  }
 }
 if(lean||shift||inward)o.path=(HD,q,P,H,at,K)=>{
  lead(ctx,HD,o,q,P,H,at,K)
  const reach=smooth(.15,.83,q.z)*(q.high??0)
  for(let i=1;i<K;i++){
   const k=reach*smooth(.01,.92,i/(K-1))*(1-.65*taper*smooth(.67,.31,q.y))
   const j0=(at+i)*3
   const x=(P[j0]-HD.c[0])*HD.R[0]+(P[j0+1]-HD.c[1])*HD.R[1]+(P[j0+2]-HD.c[2])*HD.R[2]
   const lift=inward*smooth(-.49,.21,q.z)*(q.high??0)*smooth(.08,1,i/(K-1))
   const ridge=lift*clamp(x,-.34,.34)
   for(let j=0;j<3;j++)P[j0+j]+=(HD.F[j]*lean+HD.R[j]*shift)*k-HD.R[j]*ridge+HD.U[j]*Math.abs(ridge)*.23
  }
 }
 o.feather=h.line!=='sharp'
 o.growth=growth(ctx,h.style==='now-crew'?{tufts_mm:1.6,...h}:h.style==='now-slick'?{fine_mm:12,tufts_mm:3,...h}:h,comb!=='forward'&&comb!=='down')
 if(h.style==='now-crew'&&comb==='down'&&h.line!=='sharp'&&o.growth.fine){
  // The clips traverse the fringe obliquely. Neighbouring groups
  // finish at different heights and turn back together.
  const length=o.len
  o.len=q=>{
   const l=length(q)
   const [x,y,z]=q.rest,grain=n(10*x+7,5*y-8*z)-.5
   const face=brow(x,y,z)*smooth(.22,.04,q.edge+.18*grain)
   return l*(1-.67*face*(.45+.55*q.r))
  }
 }
 if(h.style==='now-side-part'&&h.line!=='sharp'&&o.growth.fine){
  // On the short side the ends of the first locks are visible
  // against skin. Let the fine roots carry the corner instead.
  o.leading=q=>{
   const [x,y,z]=q.rest
   const outer=smooth(.68,.92,z)*smooth(7.43,7.63,y)*smooth(.18,.36,Math.abs(x))
   return 1-.80*outer*smooth(.085,.022,q.edge)
  }
 }
 if(h.style==='now-slick'&&h.line!=='sharp'&&o.growth.fine){
  o.leading=q=>1-brow(...q.rest)*.86*smooth(.16,.015,q.edge)
 }
 if(F)o.grade=p=>{
  const [a,b]=edge(p)
  return smooth(a-.09,b+.08,p[1])
 }
 const ww=dense(o);o.weight=F?(p,e)=>{const[a,b]=edge(p);return ww(p,e)*smooth(a-.17,a+.04,p[1])}:ww
 if(fade){
  const roots=o.weight
  o.weight=(p,e)=>roots(p,Math.max(e,.105))*crownDensity(p,e)
 }else if(density<1){
  const roots=o.weight
  o.weight=(p,e)=>roots(p,e)*cover(p[1])
 }
 const m=SI.mane,t=m.settled(ctx,h)
 // As the crown recedes, avoid compressing a full head of roots
 // into the narrow strip that remains above the ears.
 o.thinning=thinningSides(L0.bald)
 if(o.thinning&&!h.count)o.count=Math.round(o.count*(1-.65*o.thinning))
 const sparse=fade>0||L0.bald>1.55||h.thin>.55
 const shade=p=>{
  const d=L0.edge(...p)
  const base=fade?crownDensity(p,d):cover(p[1])*(sparse&&L0.line?Math.min(L0.line(...p),smooth(-.045,.055,d)):smooth(-.04,.12,d))
  const light=o.feather?templeFade(...p):0
  const hairOnly=o.growth.fine?smooth(.61,.86,p[2])*smooth(7.23,7.53,p[1])*smooth(.095,.030,d):0
  const e=(1-.90*hairOnly)*(1-.64*o.thinning)*base*(1-brow(...p)*o.growth.scale*smooth(.036+.75*o.growth.fine,.015,d))*(1-.83*light*smooth(.09,0,d))
  if(!F)return e
  const [a,b]=edge(p)
  return e*smooth(a-.05,b,p[1])
 }
 const clip=h.clip&&clipLine(ctx,HD,h.clip),skin=ctx.skin
 const tint=clip&&skin.c?.slice()
 m.tintScalp(ctx,Object.assign(shade,{here:true}),t,mix(.62,.35,smooth(.1,.4,side)))
 if(clip&&skin.c)for(let i=0;i<skin.p.length;i+=3){
  const k=smooth(.024,0,clip.distance(skin.p,i))
  if(k)for(let a=i;a<i+3;a++)skin.c[a]=mix(skin.c[a],tint?.[a]??1,k)
 }
 if(feather&&!sparse)o.frontTips=frontTips(ctx,h,HD,comb,feather)
 else if(h.style==='now-crew'&&!sparse&&h.line!=='sharp'&&o.growth.fine)o.frontTips=frontTips(ctx,h,HD,comb,.94)
 const b=SI.grown(ctx,h,o)
 // A single comb with two lengths. Keep the distinction for paint and stone.
 if(h.style?.startsWith('now-'))b.strands[0].clippedSides=side
 if(o.thinning)b.thinning=o.thinning
 if((h.style==='now-undercut'||h.style==='now-crew'||h.style==='now-side-part')&&side>0&&side<.10&&SI.stubble&&h.line!=='sharp'&&!h.old){
  // Closely clipped sides show the lower layer of hair between
  // groups from the long comb. Plant individual shafts evenly.
  const blend=p=>{
   const [x,y,z]=p
   if(y<6.87||y>8.02||Math.abs(x)<.46||z>1.02)return 0
   const arch=Math.hypot(z-.49,Math.max(0,y-7.17))-.163-.01*(h.ear_clear_mm??0)
   const ear=Math.max(smooth(.744,.715,Math.abs(x)),smooth(7.35,7.40,y))
   const safe=ear*smooth(-.01,.056,arch)*smooth(.46,.61,Math.abs(x))*smooth(1.02,.82,z)
   const seam=smooth(-.055,.052,L0.edge(x,y,z))
   const grade=smooth(7.32,7.78,y+.13*smooth(.28,-.35,z))
   const behind=smooth(.74,.49,z)
   return safe*seam*(.035+.965*grade)*smooth(8.02,7.75,y)*(.73+.27*behind)
  }
  const cover=(1-.82*o.thinning)*(1-.84*clamp(h.thin||0))
  // The shaved design has already been cleared in the scalp tint.
  if(!clip)m.tintScalp(ctx,Object.assign(blend,{here:true}),t,.35*cover)
  const base=SI.stubble(ctx,{name:'temple fade',region:blend,even:true,kids:1,count:27400*cover,
   flow:([x])=>[.07*x,-.88,-.41],stand:.38,width:.00043,tint:m.tintOf(h),
   len:p=>.005+Math.min(side,.032)*smooth(7.38,7.91,p[1])})
  if(base){base.mat.hair.vellus=true;b.strands.push(base)}
 }
 if(F&&side>0&&side<.12&&SI.stubble){
  // Close to the nape, the ends of the locks pass into a dense
  // layer of separate shafts that get shorter towards the neck.
  const roots=SI.stubble(ctx,{name:'nape',region:p=>{
   const [x,y,z]=p
   if(z>.45||y>7.93||y<6.45)return 0
   const [a,b]=edge(p)
   return smooth(.45,-.03,z)*smooth(-.02,.08,L0.edge(x,y,z))*smooth(a-.04,b,y)*smooth(7.93,7.53,y)
  },len:p=>.008+Math.min(side,.036)*o.grade(p),
  flow:([x])=>[.15*x,-1,-.28],stand:.43,width:.00054,even:true,kids:1,count:8700,tint:m.tintOf(h)})
  if(roots){roots.mat.hair.vellus=true;b.strands.push(roots)}
 }
 // A loose end above the ear settles against the cut underneath.
 // Ease in the last few millimetres of lift, leaving the roots fixed.
 if(close||part)b.combSides=sets=>{
  // In front views the broad part of a quiff continues up the
  // temple. At 8 cm above the eyes the comb was taking off about
  // 11 mm on each side, half as much on the other short cuts.
  const e=ctx.fig.eyes
  const centre=HD.c.reduce((a,v,i)=>a+(v-(e[0].c[i]+e[1].c[i])*.5)*HD.U[i],0)
  const crew=h.style==='now-crew',pixie=h.style==='now-pixie'
  const widthFree=h.beside_mm==null&&h.beside_l_mm==null&&h.beside_r_mm==null
  const layeredSide=part&&(pixie||comb==='side'&&!crew)
  const lift=(crew?.070:pixie?.043:comb==='up'?.132:part?.083:.058)*smooth(.06,.41,top)*S
  const support=(1-o.thinning)*(part?1:smooth(0,.3,close))
  // A clipped side stands off only as far as the short ends can
  // reach. A longer layer bridges the hollow above the ear.
  const sideLift=(pixie?.067:layeredSide?.078:part?.063:.046)*S*smooth(0,.104,side)
  const ears=[-1,1].map(s=>ctx.fig.near([s*.79,7.35,.49]).at)
  for(const {P,K} of sets){
   if(!P||K<=6)continue
   for(let j=0;j<P.length;j+=4*K){
    // A long lock from the parting may cross the temple. The
    // comb catches the free end even if the root is on the crown.
    for(let k=1;k<K;k++){
     const i=j+4*k
     if(!P[i+3])continue
     const dx=P[i]-HD.c[0],dy=P[i+1]-HD.c[1],dz=P[i+2]-HD.c[2]
     const right=dx*HD.R[0]+dy*HD.R[1]+dz*HD.R[2]
     if(Math.abs(right)<.18*S&&!part&&h.style!=='now-slick'&&!blendCut)continue
     const r=Math.sqrt(dx*dx+dy*dy+dz*dz)||1,x=Math.abs(right)/r
     const y=(dx*HD.U[0]+dy*HD.U[1]+dz*HD.U[2])/r
     const z=(dx*HD.F[0]+dy*HD.F[1]+dz*HD.F[2])/r
     // A long tip on the clipped side must turn down before it
     // clears the crown, even if it started behind the part.
     const small=part&&!split?smooth(.10,.39,right*to/S)*smooth(.99,.74,y):0
     const rear=smooth(.03,-.52,z)*smooth(.98,.56,y)
     // The ends descending from a part turn towards the scalp
     // at the back too, even on the centre line of the nape.
     const finish=part?close*smooth(.34,-.38,z)*smooth(.91,.42,y)*smooth(.17,.79,k/(K-1)):0
     const narrow=Math.max(finish,taper*Math.max(small,rear)*smooth(.18,.33,Math.abs(right)/S))
     const edge=comb==='up'?smooth(.18,.58,Math.abs(right)/S)*smooth(.98,.70,y):
       part?smooth(.38,.75,x)*smooth(.95,.60,y):0
     const overhang=h.style==='now-side-part'?smooth(-.06,.40,z)*smooth(.08,.38,y)*smooth(1,.84,y)*smooth(.09,.61,k/(K-1)):0
     const ridge=blendCut?
      smooth(.19,.51,x)*smooth(1,.83,y)*smooth(.14,.41,y)*smooth(-.76,-.28,z):0
     const slick=h.style==='now-slick'&&h.above_mm==null&&widthFree?smooth(-.03,.39,y):0
     const crest=blendCut&&h.above_mm==null?smooth(.38,.84,y):0
     const amount=Math.max(crest,slick,ridge,pixie?smooth(.14,.58,y):0,overhang,narrow,(part?Math.max(close,.82):close)*Math.max(edge,smooth(.38,.657,x)*smooth(.97,.62,y))*smooth(-.74,-.29,z))
     const up=(centre+y*r)/S
     const turn=smooth(.29,.82,up)
     const low=sideLift*smooth(pixie?-.12:.085,.34,up)*(1-turn)
     const fullness=(low+lift*turn*smooth(1.23,.96,up))*(1-.68*taper*smooth(.72,.18,up))
     const bank=fullness*smooth(.18,.50,Math.abs(right)/S)*smooth(-.71,-.25,z)*support
     if(!amount&&!bank)continue
     const width=(right>0?h.beside_l_mm:h.beside_r_mm)??h.beside_mm
     const high=(right>0?h.high_l_mm:h.high_r_mm)||0
     const flare=(right>0?h.flare_l_mm:h.flare_r_mm)||0
     let height=(width>0?width*.01:clamp(.035+.38*side,.06,.15))*(comb==='up'?1-.18*smooth(.12,.42,y)*smooth(.86,.64,y):1)
       +.004*clamp(high,0,40)*smooth(.13,.5,y)+.01*clamp(flare,0,45)*smooth(.5,.91,y)
     // Let the broad upper side draw in as the tips pass the ear.
     const ear=ears[right>0?1:0]
     const a=P[i]-ear[0],b=P[i+1]-ear[1],c=P[i+2]-ear[2]
     const level=a*HD.U[0]+b*HD.U[1]+c*HD.U[2]
     const back=a*HD.F[0]+b*HD.F[1]+c*HD.F[2]
     const tuck=smooth(.30,.0,level)*smooth(.54,.18,Math.abs(back))*smooth(-.28,-.06,level)
     height=mix(height,Math.min(.085,height*.66),tuck)
     height=mix(height,.026+.24*side,narrow)
     if(overhang){
      // A section crossing a receding temple ends on the
      // forehead. Keep its unsupported tip close to the skin.
      height=mix(height,.013+.052*smooth(.52,.92,y),overhang)
      P[i+3]*=1-.77*overhang*smooth(.54,1,k/(K-1))
     }
     if(finish){
      height=mix(height,.013+.12*side,finish)
      P[i+3]*=1-.84*finish
     }
     const d=ctx.bare.at(P[i],P[i+1],P[i+2])
     if(d<height*.30&&!bank)continue
     if((h.style==='short2010'||h.style==='now-undercut')&&z>.25){
      // Turn the ends over the upper temple into the shorter side.
      const bend=smooth(.14,.46,Math.abs(right)/S)*smooth(.32,.68,z)*smooth(.91,.42,y)*smooth(.08,.58,k/(K-1))
      height*=1-.76*bend
      P[i+3]*=1-.86*bend*smooth(.31,.9,k/(K-1))
     }
     if(pixie){
      height=mix(height,.22*S,smooth(.24,.86,y))
     }
     if(ridge){
      const blend=.024+.067*smooth(.57,.98,y)+.18*side
      height=mix(height,blend,ridge)
      P[i+3]*=1-.80*ridge*smooth(.19,.99,k/(K-1))
     }
     if(slick)height=mix(height,.044+.058*vol*smooth(.42,.91,y),slick)
     if(crest){
      const loose=smooth(.08,.38,x)*smooth(.96,.75,y)
      height=mix(height,(.125+.09*vol)*(1-.42*loose),crest)
      // Taper the few ends which leave the crest unaccompanied.
      P[i+3]*=1-.96*crest*smooth(.075,.20,d)*smooth(.13,.74,k/(K-1))
     }
     if(crest&&part){
      // A few long locks from the crown cross the part near
      // their tips. Let them settle against the shorter side.
      const cross=smooth(.04,.31,right*to/S)*smooth(.12,.59,k/(K-1))
      height=mix(height,.027+.21*side,cross*crest)
      P[i+3]*=1-.92*cross*crest
     }
     const free=height*.70
     const press=d<=height*.30?0:(d-height*.30-free*(1-Math.exp(-(d-height*.30)/free)))*amount
     const n=ctx.bare.out(P[i],P[i+1],P[i+2])
     // The roots stay put. Long locks follow the bend through
     // the whole cut, including on the way down from the part.
     const travel=bank&&Math.sqrt((P[i]-P[j])**2+(P[i+1]-P[j+1])**2+(P[i+2]-P[j+2])**2)
     const reach=bank&&bank*smooth(0,.07+.14*turn,travel)*smooth(-.009,.025,d)
     // A part near the edge leaves the small side clipped.
     const covered=layeredSide?1-crop*smooth(.14,.37,Math.sign(h.split_mm||to)*right/S):0
     // An explicit width includes the lift of the locks at the
     // temple. Let the crown rise freely above that section.
     const raised=.108+.16*turn*turn+(pixie?.062:.069)*covered
     const room=width>0?Math.min(raised,height+.11*smooth(.43,.87,y)):raised
     const roll=reach*(1-.82*ridge)*(1-.9*slick)*(1-.77*crest)*((h.style==='short2010'||h.style==='now-undercut')?1-.86*smooth(.27,.75,z):1)*(1-.65*narrow)*smooth(room+.016,room-reach-.016,d-press)
     for(let l=0;l<3;l++)P[i+l]+=roll*(Math.sign(right)*HD.R[l]+.27*HD.U[l])-press*n[l]
    }
   }
  }
 }
 const frontRoots=firstHairs(ctx,h,o,HD)
 if(frontRoots)b.strands.push(frontRoots)
 if(!sparse&&(h.flyaways??.62)>0&&(comb==='side'||/^now-(quiff|crop|side-part|crew|undercut|slick)$|^(short2010|textured|undercut)$/.test(h.style))){
  b.strands.push(flyaways(ctx,{...h,flyaways:h.flyaways??.62,nape_wisps_mm:0},HD,b.strands[0],true))
 }
 crownStreaks(ctx,h,HD,b)
 b.atTemples='short'
 trimBurns(ctx,h,HD,b,.16)
 if(clip)clip.trim(b)
 // A solid underlayer would leave a band across thinning hair.
 if(density<.72||sparse||side<.15)return b
 // The comb and scissors leave some temple roots exposed. Stop
 // the solid underlayer inside the cut, letting the fine hairs
 // and tinted scalp carry the sideburn and the temple.
 const hem=sideburns(h,34,12)
 const tilt=Math.tan(clamp(h.burn_angle_deg??0,-45,45)*PI/180)
 b.meshes.push(...ground(ctx,h,o,(x,y,z,e0,i)=>{
  const d=e0-.03-.36*o.growth.fine*brow(x,y,z)
  const e=clip?Math.min(d,clip.distance(ctx.fig.p,3*i)-.012):d
  if(e<=0)return 0
  const side=smooth(.43,.58,Math.abs(x))*smooth(.32,.54,z)*smooth(1.26,1.08,z)
  const burn=y-Math.max(7.69,7.65-hem(x).length+tilt*(z-.76))
  const c=part?Math.hypot(x-.05,z+.22)*.5:9
  return Math.min(e,mix(e,burn,side),F?y-edge([x,y,z])[0]-.12:9,c,
   part&&z>-.2&&y>7.7?Math.abs(part.side(x*1.05,(z-.43)/.95))-.10:9)
 }))
 return b}
/* ---------- the styles that are made this way ----------
   Their names and words stay what they are in hair-men.js, hair-women.js and hair-modern.js; under a hat, and for tight curls, those make them as before. SI.grown.as(ctx, h) -> {strands, meshes}, or null where it is not for this hair. */
const num=(v,d)=>v==null||!Number.isFinite(+v)?d:+v,side=p=>p==='right'?-1:p==='left'?1:p==='centre'||p==='center'?0:p==='none'||p===false?false:num(p,1)
const fringed=h=>typeof h.fringe==='string'?h.fringe==='none'?{fringe:false}:{fringe:true,fringeKind:h.fringe}:{}
// A style can translate a part or a length to another unit. Do not copy
// the old field back over the translation when it has been cleared.
const loose=(h,o)=>({to:'loose',...o,...h,part:h.part??o?.part,length:h.length??o?.length,...fringed(h)}),short=(h,o)=>({to:'short',...o,...h,part:h.part??o.part})
const cm=(h,d)=>Math.max(-.1,num(h.length_cm,d)/10-2.45),shortOf=(h,o)=>short({...h,part:undefined,length:undefined},{...o,top_cm:num(h.length_cm,o.top_cm),sides_mm:num(h.sides_mm,o.sides_mm),fade:h.fade,part:side(h.part)||.9,tousle:mix(.55,.1,num(h.tidy,.6)),volume:num(h.volume,.5)})
const AS={
 'w-bob':h=>loose(h,{length:.25,part:.7}),'w-girl-bob':h=>loose(h,{fringe:true,length:.06,part:0,volume:.35,mess:.2}),'w-long':h=>loose(h,{length:1.5,part:0,volume:.4,front:.6,ends:'straight'}),'w-feathered':h=>loose(h,{length:.75,part:.15,layers:1,ends:'out',volume:.9,front:.2}),
 'w-pixie':(h,r)=>short(h,{comb:'side',top_cm:num(h.length,.62)*10.5,sides_mm:20,nape_mm:12,part:num(h.sweep,.6)<0?-.9:.9,tousle:.3,volume:num(h.volume,.3)+.15}),'w-short-grey':(h,r)=>short({...h,part:undefined,volume:num(h.volume,.6)*.5+.6},{comb:r<.3?'side':'forward',top_cm:8*num(h.length,.72)/.72,front_cm:8.5*num(h.length,.72)/.72,sides_mm:54,nape_mm:46,part:r<.15||r>.65?.8:-.8,tousle:.75,layered:.8,wave:.4,cut:{ragged:.55,lock:.45,wisp:.65,still:1.3}}),
 short2010:(h,r)=>short({...h,part:undefined},{comb:r<.72?'side':'up',top_cm:(5+2.5*((r*7)%1))*num(h.length,1),sides_mm:mix(9,18,(r*13)%1),fade:r<.35?'taper':'none',part:h.part?h.part*.9:r<.5?.9:-.9,tousle:.12+.3*((r*17)%1),volume:.3+.4*((r*23)%1)}),
 textured:(h,r)=>short({...h,part:undefined},{comb:r<.60?'forward':'up',top_cm:(3.6+2.4*((r*7)%1))*num(h.length,1),sides_mm:mix(5,12,(r*13)%1),fade:['taper','low','taper','mid','none'][(r*29)%5|0],sweep:r<.3?-1:1,tousle:.3+.35*((r*17)%1),volume:.4+.4*((r*23)%1),wave:.22}),
 crop1995:(h,r)=>short({...h,part:undefined},{comb:'forward',top_cm:2.4*num(h.length,1),sides_mm:9,tousle:.15,volume:.4,wave:.05}),top1965:h=>short({...h,part:undefined},{comb:'side',top_cm:9,sides_mm:26,nape_mm:14,part:(h.part||1)*.9,tousle:.12,volume:.5}),
 eighties:h=>short({...h,part:undefined},{comb:'back',top_cm:11,sides_mm:42,nape_mm:60,tousle:.25,volume:.9,wave:.42}),undercut:h=>short({...h,part:undefined},{comb:'side',top_cm:12,sides_mm:4,fade:'high',part:(h.part||1)*.95,tousle:.1,volume:.4}),
 long2015:(h,r)=>loose({...h,part:undefined,length:undefined},{length:.61*num(h.length,1),part:h.part==null?(r<.5?-1:1)*(.28+.26*Math.abs(r-.5)):side(h.part),part_fill:.82,
   wave:.26,volume:.34,ends:'straight',front:.14,mess:.53,layers:.54,tuck:.63,nape_taper:.8,
   crossing:.74,tip_spread_mm:28,lock_mm:6.4}),
 long1975:h=>loose({...h,part:undefined,length:undefined},{length:.22*num(h.length,1),part:(h.part||.4)*.5,wave:.4,volume:.55,mess:.5,ends:'straight',layers:.4}),
 'now-flow':h=>loose({...h,part:false,brushed:true,tuck:h.tuck??.85,front:0,length:Math.max(-.25,num(h.length_cm,24)/10-2.0)},{ends:'straight'}),
 'now-bob':h=>loose({...h,length:cm(h,29),part:side(h.part)&&side(h.part)*.68}),'now-lob':h=>loose({...h,length:cm(h,38),part:side(h.part)&&side(h.part)*.68},{front:.65}),'now-long':h=>loose({...h,length:cm(h,58),part:side(h.part)&&side(h.part)*.68,front:mix(.7,0,num(h.behind,0)),tuck:h.tuck??h.behind,behind:0,layers:num(h.layers,.3)},{ends:'straight'}),
 'now-layers':h=>loose({...h,length:cm(h,48),part:side(h.part)&&side(h.part)*.68,layers:num(h.layers,.8)*1.3},{ends:'out'}),'now-shag':h=>loose({...h,length:cm(h,36),part:side(h.part)&&side(h.part)*.68,layers:1.6},{ends:'straight',mess:.6}),'now-curtain':h=>loose({...h,length:cm(h,24),part:side(h.part)*.3},{ends:'straight'}),
 'now-pixie':h=>shortOf(h,{comb:'side',top_cm:7,sides_mm:20,nape_mm:12}),'now-crew':h=>shortOf(h,{comb:'down',top_cm:2.2,sides_mm:6}),'now-crop':h=>shortOf(h,{comb:'forward',top_cm:5,sides_mm:5}),'now-side-part':h=>shortOf(h,{comb:'side',top_cm:9,sides_mm:10}),'now-quiff':h=>shortOf(h,{comb:'up',top_cm:9,sides_mm:9}),
 'now-slick':h=>shortOf(h,{comb:'back',top_cm:12,sides_mm:12}),'now-undercut':h=>({...shortOf(h,{comb:h.part==='none'?'back':'side',top_cm:13,sides_mm:3})}),'now-receding':h=>shortOf(h,{comb:'side',top_cm:4,sides_mm:8})}
SI.grown.as=(ctx,h)=>{
 if(ctx.covers?.length){
  // A hat has its own comb. Release the same ends below its rim.
  if(!/^now-(layers|long|lob)$/.test(h.style))return null
  const b=SI.hairstyles[h.style](ctx,h)
  looseEnds(ctx,b,SI.women.headOf(ctx),clamp(h.crossing??.67),h.wave??.22,true)
  return b
 }
 // The same loose comb carries a centre or side part down
 // to the collar on straight and softly waving long hair.
 if(h.style==='h_long'&&!h.tucked&&h.loose==null&&(!h.in_front||h.in_front==='both')&&(!h.tied||h.tied==='none')&&!h.fringe_cm&&
    (h.curl??h.coil??.1)<.42&&h.part!=='zigzag'&&h.length_cm>=27&&!h.old){
  const at=side(h.part??'centre')
  const b=SI.grown.loose(ctx,{...h,front:.64,wave:(h.curl??h.coil??.1)*.70,volume:h.volume??.29,part:at&&at*.68,
   length:cm(h,35)+.32,ends:'straight',part_fill:h.part_fill??.71,crossing:h.crossing??.42,tip_spread_mm:h.tip_spread_mm??14})
  // Fine ends over a pale shirt cast only a hair's width of shadow.
  b.strands[0].mat.hair.shadowLimit=1
  return b
 }
 // Straight hair tucked behind both ears can follow the same comb
 // as a loose bob. Keep the hanging length behind the shoulders.
 if(h.style==='h_long'&&h.tucked&&h.in_front==='none'&&(!h.tied||h.tied==='none')&&!h.fringe_cm&&
    (h.curl??h.coil??.1)<.20&&h.part!=='zigzag'&&h.length_cm>=27&&!h.old){
  const at=side(h.part??'centre')
  return SI.grown.loose(ctx,{...h,tuck:.84,front:0,brushed:true,tuck_drop_mm:h.tuck_drop_mm??19,wave:h.curl??h.coil??.1,volume:h.volume??.2,
   part:at&&at*.68,length:cm(h,35),ends:'straight'})
 }
 const f=AS[h.style];if(!f)return null
 if(h.old){
  if(h.style!=='now-crew'&&h.style!=='now-crop')return null
  const b=SI.hairstyles[h.style](ctx,h)
  if(!b?.strands)return b
  const HD=SI.women.headOf(ctx),line=SI.mane.hairline(SI.mane.settled(ctx,h),ctx.noise)
  const o={edge:(x,y,z)=>{const a=line(x,y,z);return a>0?-.03+.19*a:-.12}}
  o.growth=growth(ctx,h,false)
  const roots=firstHairs(ctx,{...h,comb:'down'},o,HD)
  if(roots)b.strands.push(roots)
  return b
 }
 const start=SI.hairlist?.find(l=>l.id===h.style)?.start,q=f({...start,...h},ctx.rnd('cut')());
 /* what his own hair does by itself, however it is worn */const natural=q.straight?0:.62*smooth(.12,.85,num(h.coil,0));q.wave=Math.max(num(q.wave,0),q.to==='short'?natural:natural*.8);if(q.wave>.68&&q.wave_diameter_mm==null&&!(q.to==='short'&&q.side_wave_mm)&&!['now-quiff','now-side-part','now-flow'].includes(h.style)&&!q.tuck)return null;if(h.tidy!=null)q.mess??=mix(.75,.05,clamp(h.tidy));return SI.grown[q.to](ctx,q)}
}
