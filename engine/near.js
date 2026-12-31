/* WHAT IS NEXT TO A PLACE: the points of a cloud nearest to other points, for whatever has to go along with something beside it (stance.js, stance-cloth.js).

     const G = SI.near.grid(P, {cell, on(i)})        the cloud, sorted into boxes of `cell` dm
     SI.near.find(G, Q, {K, reach, who, may})        for each point of Q the K nearest within `reach` dm, the nearest first
       who: a byte for each point of the cloud, may: one for each of Q: only those are asked that share a bit
       -> {at: K places for each point, -1 where there is none, by: how much each counts, the nearer the more, together 1, K}
     SI.near.first(G, Q, reach)                      only the next one: its place, or -1 */
{
const nearest=SI.loop('nearest',{P:'f32',who:'u8',start:'i32',list:'i32',lo:'f64',X:'int',Y:'int',Z:'int',cell:'num',reach:'num',Q:'f32',may:'u8',all:'int',K:'int',N:'int',at:'i32 out',by:'f32 out',d:'f64 raw'},(P,who,start,list,lo,X,Y,Z,cell,reach,Q,may,all,K,N,at,by,d)=>{const R=Math.ceil(reach/cell),most=all===2?reach*reach:1e9;for(let i=0;i<N;i++){const x=Q[i*3],y=Q[i*3+1],z=Q[i*3+2],a=Math.floor((x-lo[0])/cell),b=Math.floor((y-lo[1])/cell),c=Math.floor((z-lo[2])/cell),o=i*K,bits=all?255:may[i];let m=0;for(let j=0;j<K;j++){d[j]=most;at[o+j]=-1;by[o+j]=0}
 for(let r=0;r<=R;r++){for(let w=-r;w<=r;w++){const C=c+w;if(C<0||C>=Z)continue;for(let v=-r;v<=r;v++){const B=b+v;if(B<0||B>=Y)continue;const step=r===0||Math.abs(w)===r||Math.abs(v)===r?1:2*r;for(let u=-r;u<=r;u+=step){const A=a+u;if(A<0||A>=X)continue;const g=(C*Y+B)*X+A;for(let q=start[g];q<start[g+1];q++){const s=list[q];if(!all&&!(who[s]&bits))continue;const e0=P[s*3]-x,e1=P[s*3+1]-y,e2=P[s*3+2]-z,e=e0*e0+e1*e1+e2*e2;if(e>=d[K-1])continue;let j=K-1;while(j>0&&d[j-1]>e){d[j]=d[j-1];at[o+j]=at[o+j-1];j--}d[j]=e;at[o+j]=s;m++}}}}
  if(m>=K&&d[K-1]<=r*cell*r*cell)break}
 if(K===1){by[o]=at[o]<0?0:1;continue}
 const far=m>=K?Math.sqrt(d[K-1])*1.001:9;let sum=0;for(let j=0;j<K;j++){if(d[j]>1e8)continue;const e=1-Math.sqrt(d[j])/far,w=e*e/(d[j]+.02)+1e-7;by[o+j]=w;sum+=w}if(sum)for(let j=0;j<K;j++)by[o+j]/=sum}})
const NONE=new Uint8Array(0)
const grid=(P,{cell=.17,on=null}={})=>{const n=P.length/3,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];let any=0;for(let i=0;i<n;i++){if(on&&!on(i))continue;any++;for(let e=0;e<3;e++){const v=P[i*3+e];if(v<lo[e])lo[e]=v;if(v>hi[e])hi[e]=v}}if(!any){lo.fill(0);hi.fill(0)}const D=[0,1,2].map(e=>Math.floor((hi[e]-lo[e])/cell)+1),start=new Int32Array(D[0]*D[1]*D[2]+1),of=new Int32Array(n).fill(-1);for(let i=0;i<n;i++){if(on&&!on(i))continue;const g=(Math.floor((P[i*3+2]-lo[2])/cell)*D[1]+Math.floor((P[i*3+1]-lo[1])/cell))*D[0]+Math.floor((P[i*3]-lo[0])/cell);of[i]=g;start[g+1]++}for(let g=1;g<start.length;g++)start[g]+=start[g-1];const next=start.slice(),list=new Int32Array(any);for(let i=0;i<n;i++)if(of[i]>=0)list[next[of[i]]++]=i;return{P:P.constructor===Float32Array?P:Float32Array.from(P),lo:Float64Array.from(lo),D,start,list,cell}}
const find=(G,Q,{K=14,reach=2.72,who=null,may=null,within=false}={})=>{if(Q.constructor!==Float32Array)Q=Float32Array.from(Q);const N=Q.length/3,at=new Int32Array(N*K),by=new Float32Array(N*K);nearest(G.P,who||NONE,G.start,G.list,G.lo,...G.D,G.cell,reach,Q,may||NONE,who?0:within?2:1,K,N,at,by,K);return{at,by,K}}
SI.near={grid,find,first:(G,Q,reach=1)=>find(G,Q,{K:1,reach,within:true}).at}
}
