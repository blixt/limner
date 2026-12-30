/* WHAT NOBODY SEES. A cloth that lies wholly under another is left out of the picture: the plain shift under a robe, a waistcoat under the closed part of a coat. Two layers are a few millimetres apart, and when the sitter turns, bends an arm or is seen at the armpit, the lower one would look out through the upper one or beside it.

     SI.unseenPile(meshes, strands)    -> the pile of a fur under a coat is taken out of the list
     SI.unseen(ctx, meshes)            -> the same list; what is covered has lost its triangles (its points stay: hands and seats still rest on them)

   Below the arms' pits the trunk is read as a map: for every height and every direction, how far out each garment reaches. A piece of the lower cloth goes where an upper one lies outside it there and in the places all round, so an open coat, a neckline and the end of a short jacket keep a broad margin. Above the pits, where the shoulders slope and one looks into every neck from above, only the shift goes, and only where a cloth lies right on it. */
{
const {mix}=SI,N=128,STEP=.10,CLOTH=/^(wool|linen|silk|velvet|leather|hide)$/,LOOSE=/cloak|cape|mantle|shawl|wrap|poncho|blanket|draped|stole|scarf|pelt/
/* On the shoulders the plain shift goes where a cloth lies close on it, or a hair's breadth in it, all round: on a heavy shoulder the two cross. Where the cloth stands off one looks in under it, and the shift stays. */
const shoulders=(ctx,L,low)=>{const[m]=L[0].ms[0];if(L[0].id||L.length<2)return null;const p=m.p,n=p.length/3,c=.13,G=new Map(),key=(x,y,z)=>(Math.floor(x/c)*73856093^Math.floor(y/c)*19349663^Math.floor(z/c)*83492791)|0;let any=0;for(let g=1;g<L.length;g++)for(const[u]of L[g].ms){if(!closed(u))continue;const q=u.p,un=u.n||SI.meshNormals(u);for(let i=0;i<q.length;i+=3)if(q[i+1]>low){const k=key(q[i],q[i+1],q[i+2]),l=G.get(k);l?l.push(q,un,i):G.set(k,[q,un,i]);any++}}
 if(!any)return null;const N0=m.n||SI.meshNormals(m),on=new Uint8Array(n);for(let i=0;i<n;i++){const o=i*3,x=p[o],y=p[o+1],z=p[o+2];if(y<low)continue;const a=N0[o],b=N0[o+1],e=N0[o+2];for(const h of[0,.10]){let hit=false;const X=x+a*h,Y=y+b*h,Z=z+e*h;for(let u=-1;u<2&&!hit;u++)for(let v=-1;v<2&&!hit;v++)for(let w=-1;w<2&&!hit;w++){const l=G.get(key(X+u*c,Y+v*c,Z+w*c));if(l)for(let j=0;j<l.length;j+=3){const q=l[j],f=l[j+1],r=l[j+2],dx=q[r]-x,dy=q[r+1]-y,dz=q[r+2]-z,al=dx*a+dy*b+dz*e;if(al<-.07||al>.13)continue;if(dx*dx+dy*dy+dz*dz-al*al>.0052||f[r]*a+f[r+1]*b+f[r+2]*e<.4)continue;hit=true;break}}if(hit){on[i]=1;break}}}
 const{at,to}=SI.around(m.whole||m.idx,n);let F=on;for(let t=0;t<3;t++){const g=F;F=g.slice();for(let i=0;i<n;i++)if(g[i])for(let j=at[i];j<at[i+1];j++)if(!g[to[j]]&&p[to[j]*3+1]>low){F[i]=0;break}}return F}
/* Three loops (loops.js). M, the trunk: its middle x, y, z, the direction to the right (x, z) and to the front (x, z), how far behind the middle one stands, and the height of the lowest row.
   turn: which of the N directions; an angle by a short sum, wrong by less than a thousandth, is enough wherever it does not end beside the border of two. */
const reach=SI.loop('underReach',{p:'f32',x:'u32',M:'f64',H:'int',own:'f32 inout',q:'f32 raw'},(p,x,M,H,own,q)=>{const N=128,STEP=.10
 const turn=(u,v)=>{const a=Math.abs(u),b=Math.abs(v),big=Math.max(a,b),t=big>0?Math.min(a,b)/big:0,s=t*t;let w=(((-.0464964749*s+.15931422)*s-.327622764)*s+1)*t;if(b>a)w=1.5707963-w;if(u<0)w=3.1415927-w;if(v<0)w=-w;const f0=w/6.2831853+1,f=(f0-Math.floor(f0))*N;let k=Math.floor(f)|0;if(f-k<.02||f-k>.98){const g=Math.atan2(v,u)/Math.PI/2+1;k=Math.floor((g-Math.floor(g))*N)|0}return k%N}
 const see=(a,b,c)=>{const r=Math.floor((b-M[8])/STEP)|0;if(b>=M[8]&&r<H){const dx=a-M[0],dz=c-M[2],u=dx*M[3]+dz*M[4],v=dx*M[5]+dz*M[6]-M[7],k=r*N+turn(u,v),had=own[k];if((u*u+v*v)*1.000001>=had*had){const R=Math.hypot(u,v);if(R>had)own[k]=R}}return 0}
 for(let o=0,d=p.length>60000?6:3;o<p.length;o+=d)see(p[o],p[o+1],p[o+2])
 if(p.length<18000)for(let t=0;t<x.length;t+=3)for(let e=0;e<3;e++){const a=x[t+e]*3,b=x[t+(e+1)%3]*3;for(let k=0;k<3;k++)q[k]=(p[a+k]+p[b+k])/2;see(q[0],q[1],q[2])}})
const narrow=SI.loop('underNarrow',{over:'f32',H:'int',F:'f32 out',o:'f32 raw'},(over,H,F,o)=>{const N=128;for(let i=0;i<H*N;i++)F[i]=over[i]
 for(let t=0;t<6;t++){for(let i=0;i<H*N;i++)o[i]=F[i];for(let r=0;r<H;r++)for(let k=0;k<N;k++){const i=r*N+k;if(!o[i]||!o[r*N+(k+1)%N]||!o[r*N+(k+N-1)%N]||t<5&&(r===0||!o[i-N]||r<H-1&&!o[i+N]))F[i]=0}}})
const hide=SI.loop('underHide',{p:'f32',rest:'f32',x:'u32',M:'f64',H:'int',top:'num',wide:'num',bare:'num',on:'u8',F:'f32',hid:'u8 room',K:'u32 out'},(p,rest,x,M,H,top,wide,bare,on,F,hid,K)=>{const N=128,STEP=.10;let any=0
 const turn=(u,v)=>{const a=Math.abs(u),b=Math.abs(v),big=Math.max(a,b),t=big>0?Math.min(a,b)/big:0,s=t*t;let w=(((-.0464964749*s+.15931422)*s-.327622764)*s+1)*t;if(b>a)w=1.5707963-w;if(u<0)w=3.1415927-w;if(v<0)w=-w;const f0=w/6.2831853+1,f=(f0-Math.floor(f0))*N;let k=Math.floor(f)|0;if(f-k<.02||f-k>.98){const g=Math.atan2(v,u)/Math.PI/2+1;k=Math.floor((g-Math.floor(g))*N)|0}return k%N}
 for(let v=0;v<on.length;v++){hid[v]=on[v];any=1}
 for(let v=0;v<hid.length;v++){const o=v*3,y=p[o+1];if(y>top)continue;const dx=p[o]-M[0],dz=p[o+2]-M[2],u=dx*M[3]+dz*M[4]
  /* the arms have their own order (wear-world-robes.js, pushIn) */if(rest.length){if(Math.abs(rest[o])>1.45+Math.max(0,rest[o+1]-4.6)*.24)continue}else if(Math.abs(u)>wide)continue
  const r=Math.floor((y-M[8])/STEP)|0;if(y<M[8]||r>=H)continue;const w=dx*M[5]+dz*M[6]-M[7],f=F[r*N+turn(u,w)];if(f!==0&&f>Math.hypot(u,w)-.12){/* bare: how far to each side one looks in past the edges of an open coat */if(bare>0&&Math.abs(u)<bare&&dx*M[5]+dz*M[6]>0)continue;hid[v]=1;any=1}}
 if(!any)return -1;let w=0;for(let t=0;t<x.length;t+=3)if(!(hid[x[t]]&&hid[x[t+1]]&&hid[x[t+2]])){K[w]=x[t];K[w+1]=x[t+1];K[w+2]=x[t+2];w+=3}return w})
const closed=m=>CLOTH.test(m.mat?.kind)&&!m.mat.sheer&&!m.mat.holes&&!m.onHead&&!m.falls,had=new WeakMap()
SI.unseen=(ctx,meshes)=>{const C=ctx.fig.chest,J=ctx.fig.joints,S=ctx.scale||1,L=[];meshes.forEach((m,i)=>{if(!m?.p||!m.idx)return;if(i===1)L.push({id:'',ms:[[m,i]]});else if(i>1&&/^(chest|outer)_/.test(m.of||'')&&!LOOSE.test(m.of)&&m.p.length>2400&&CLOTH.test(m.mat?.kind)){const id=m.of+'|'+(m.nth??''),g=L.at(-1);if(g?.id===id)g.ms.push([m,i]);else L.push({id,ms:[[m,i]]})}});if(L.length<2)return meshes
 const key=L.flatMap(g=>g.ms.flatMap(([m])=>[m.p,closed(m)])),first=meshes[1],was=had.get(first?.p);if(was&&was.key.length===key.length&&was.key.every((k,i)=>k===key[i])&&was.idx===first.idx)return put(meshes,was.out)
 /* the middle of the trunk: a hand's breadth before the spine */const O=J.neck,cz=-.05*S,y0=J['l-elbow'][1]-3.2*S,top=O[1]-1.2*S,H=Math.ceil((top+.35-y0)/STEP),M=Float64Array.of(...O,C.right[0],C.right[2],C.front[0],C.front[2],cz,y0)
 const over=new Float32Array(H*N),out=[]
 /* an open coat over nothing but the shift: down the middle one looks in past its edges, however narrow it stands open */const bareFront=L.every(g=>!g.id||/^outer_/.test(g.id)),top2=shoulders(ctx,L,top-.12*S)
 for(let g=L.length-1;g>=0;g--){const own=new Float32Array(H*N);
  if(g<L.length-1){/* half a hand's breadth is left up and down, a little less sideways: one looks down into a neckline and past the edge of a coat */const F=new Float32Array(H*N);narrow(over,H,F,H*N)
   for(const[m,i]of L[g].ms){const I=m.idx,K=new Uint32Array(I.length),w=hide(m.p,m.rest||null,I,M,H,top,1.62*S,bareFront&&g===0?.5*S:0,g===0?top2:null,F,m.p.length/3,K);if(w>=0&&w<I.length)out.push([i,{...m,idx:K.slice(0,w),whole:m.whole||I,source:m.source||m/* whoever changes the colour of the garment knows it by this (paint.js) */}])}}
  for(const[m]of L[g].ms)if(closed(m))reach(m.p,m.idx,M,H,own,3)
  for(let i=0;i<own.length;i++)if(own[i]>over[i])over[i]=own[i]}
 had.set(first.p,{key,idx:first.idx,out});return put(meshes,out)}
/* The hair of a fur shirt does not stick out through the coat over it: a hair whose root has an outer cloth within a finger's breadth is left out. */
SI.unseenPile=(meshes,strands)=>{const c=.14,piles=strands.map((t,i)=>[t,i]).filter(([t])=>t?.mat?.kind==='fur'&&/^chest_/.test(t.of||'')&&t.K);if(!piles.length)return;const G=new Set(),key=(x,y,z)=>x*73856093^y*19349663^z*83492791;let any=false;for(const m of meshes)if(/^outer_/.test(m?.of||'')&&m.p&&m.p.length>2400&&closed(m)){any=true;for(let o=0;o<m.p.length;o+=3)G.add(key(Math.round(m.p[o]/c),Math.round(m.p[o+1]/c),Math.round(m.p[o+2]/c)))}if(!any)return
 for(const[t,i]of piles){const W=t.K*4,n=t.P.length/W,C=t.col&&t.col.length/n,P=new Float32Array(t.P.length),col=t.col&&new Float32Array(t.col.length);let w=0;for(let j=0;j<n;j++){const o=j*W,x=Math.round(t.P[o]/c),y=Math.round(t.P[o+1]/c),z=Math.round(t.P[o+2]/c);let hit=false;for(let u=-1;u<2&&!hit;u++)for(let v=-1;v<2&&!hit;v++)for(let e=-1;e<2&&!hit;e++)hit=G.has(key(x+u,y+v,z+e));if(hit)continue;P.set(t.P.subarray(o,o+W),w*W);col?.set(t.col.subarray(j*C,j*C+C),w*C);w++}
  if(w<n)strands[i]={...t,source:t.source||t,P:P.slice(0,w*W),...(col?{col:col.slice(0,w*C)}:{})}}}
const put=(meshes,out)=>{if(!out.length)return meshes;const a=meshes.slice();for(const[i,m]of out)a[i]=m;return a}
}
