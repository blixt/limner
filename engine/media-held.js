/* WHAT SOMEBODY HOLDS, IN LOW RELIEF.   (owner: held; any load order)
   A chisel follows no cords and ties about the head, and media-stone.js takes them off; a staff in the hand is as thin and has to stay.
     SI.heldWays.keep(M)     marks what belongs to a thing in the hand and gives back a function that puts it where it was. */
{
const keep=M=>{const{B,w,h,zone}=M,L=(B.built?.meshes||[]).filter(m=>m.held&&m.idx),on=new Uint8Array(w*h),at=[],A=[zone,B.kind,B.part,B.mask,B.depth];if(!L.length||!B.project)return()=>{};for(const m of L){const n=m.p.length/3,X=new Float32Array(n*3);for(let i=0;i<n;i++){const z=m.p[i*3+2],q=B.project([m.p[i*3],m.p[i*3+1],z]);X[i*3]=q[0];X[i*3+1]=q[1];X[i*3+2]=z}for(let t=0;t<m.idx.length;t+=3){const a=m.idx[t]*3,b=m.idx[t+1]*3,c=m.idx[t+2]*3,x0=Math.max(0,Math.floor(Math.min(X[a],X[b],X[c]))),x1=Math.min(w-1,Math.ceil(Math.max(X[a],X[b],X[c]))),y0=Math.max(0,Math.floor(Math.min(X[a+1],X[b+1],X[c+1]))),y1=Math.min(h-1,Math.ceil(Math.max(X[a+1],X[b+1],X[c+1])));if(x1-x0>w/2||y1-y0>h/2)continue;const ar=(X[b]-X[a])*(X[c+1]-X[a+1])-(X[c]-X[a])*(X[b+1]-X[a+1]);if(!ar)continue;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*w+x;if(on[i]||!zone[i])continue;const u=((X[b]-x)*(X[c+1]-y)-(X[c]-x)*(X[b+1]-y))/ar,v=((X[c]-x)*(X[a+1]-y)-(X[a]-x)*(X[c+1]-y))/ar,q=1-u-v;if(u<-.1||v<-.1||q<-.1)continue;if(Math.abs(u*X[a+2]+v*X[b+2]+q*X[c+2]-B.depth[i])<.10){on[i]=1;at.push(i)}}}}
 const had=A.map(a=>a&&at.map(i=>a[i]));return()=>{A.forEach((a,k)=>{if(a)for(let j=0;j<at.length;j++)a[at[j]]=had[k][j]})}}
SI.heldWays={keep}
}
