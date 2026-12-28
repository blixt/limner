/* FIELDS: loops over a whole sheet or its half grid that many techniques need, in WebAssembly on several threads (quick.c), each with the same loop in JavaScript for where that is off. To the last bit alike.

     SI.fields.within(v, z, w, h, R, only?)   the mean of v(i) round every place, about R places wide, counted inside one thing at a time: z[i] is the number of the thing, 0 for none; only(k): things worth the trouble. -> Float32Array
     SI.fields.swept(m, z, w, least)          islands of fewer than `least` places in a picture of 0 and 1 (Uint8Array) take the other value, inside one thing at a time. m itself is changed
     SI.fields.over(rgb, v, colour)           a colour over the paper: rgb += (colour - rgb) * v, v a Float32Array of 0..1

   Others of the kind, for whoever paints: SI.support.field / slow / blur / smooth (noise and blurs), SI.printLab.mist / haze / corners (blurs of the half grid, borders), P.pool and P.pen of the old painters (media-antique.js: means in things, strokes with bristles),
   SI.px (pixels.js: whole pictures on the graphics card), SI.sheet (strokes laid by the card). docs/ENGINE.md, "How to stay fast", says when to take which. */
{
const quick=n=>SI.quick?.(n)
function within(v,z,w,h,R,only){const n=w*h,out=new Float32Array(n),box=new Map;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const k=z[i];if(!k)continue;let b=box.get(k);if(b===undefined)box.set(k,b=only&&!only(k)?null:[x,y,x,y]);if(!b)continue;if(x<b[0])b[0]=x;if(x>b[2])b[2]=x;b[3]=y}
 for(const[k,b]of box)if(!b)box.delete(k);const s=R>4?2:1,pad=2*R+2,Q=quick(n);if(Q){let sum=0;const B=[],at=[];for(const[k,b]of box){B.push(...b,k);at.push(sum);sum+=4*Math.ceil((Math.min(w,b[2]+pad+1)-Math.max(0,b[0]-pad))/s)*Math.ceil((Math.min(h,b[3]+pad+1)-Math.max(0,b[1]-pad))/s)+64}
  if(sum<48e6&&at.length){Q.open();const f=Q.get(n,8),F=new Float64Array(Q.buffer,f,n);for(let i=0;i<n;i++){const k=z[i];if(k&&box.has(k))F[i]=v(i)}const o=Q.zero(Q.get(n),n*4);Q.x.within(f,Q.in(new Uint16Array(z)),w,h,R,Q.in(Int32Array.from(B)),at.length,Q.in(Int32Array.from(at)),Q.get(sum),o);return Q.out(o,n,out)}}
 const r=Math.max(1,Math.round(1.22*R/s)),mist=SI.printLab.mist;for(const[k,b]of box){const x0=Math.max(0,b[0]-pad),y0=Math.max(0,b[1]-pad),W=Math.ceil((Math.min(w,b[2]+pad+1)-x0)/s),H=Math.ceil((Math.min(h,b[3]+pad+1)-y0)/s),a=new Float32Array(W*H),c=new Float32Array(W*H);for(let y=b[1];y<=b[3];y++)for(let x=b[0],i=y*w+x,o=((y-y0)/s|0)*W;x<=b[2];x++,i++)if(z[i]===k){const q=o+((x-x0)/s|0);a[q]+=v(i);c[q]++}
  const A=mist(a,W,H,r),C=mist(c,W,H,r);for(let y=b[1];y<=b[3];y++)for(let x=b[0],i=y*w+x;x<=b[2];x++,i++)if(z[i]===k){if(s===1){const q=(y-y0)*W+x-x0;out[i]=A[q]/(C[q]+1e-6)}else{const u=Math.max(0,(x-x0)/2-.25),t=Math.max(0,(y-y0)/2-.25),X=Math.min(W-2,u|0),Y=Math.min(H-2,t|0),e=u-X,g=t-Y,q=Y*W+X,m=M=>(M[q]*(1-e)+M[q+1]*e)*(1-g)+(M[q+W]*(1-e)+M[q+W+1]*e)*g;out[i]=m(A)/(m(C)+1e-6)}}}return out}
function swept(m,z,w,least){const n=m.length,Q=quick(n);if(Q){Q.open();const a=Q.in(m);Q.x.swept(a,Q.in(new Uint16Array(z)),w,n,least,Q.get(n,1),Q.get(n));return Q.out(a,n,m)}
 const seen=new Uint8Array(n),st=new Int32Array(n);for(let s=0;s<n;s++){if(seen[s]||!z[s])continue;const v=m[s],k=z[s];let a=0,b=0;st[b++]=s;seen[s]=1;while(a<b){const q=st[a++],x=q%w;let t=q-1;if(x&&!seen[t]&&z[t]===k&&m[t]===v){seen[t]=1;st[b++]=t}t=q+1;if(x<w-1&&!seen[t]&&z[t]===k&&m[t]===v){seen[t]=1;st[b++]=t}t=q-w;if(t>=0&&!seen[t]&&z[t]===k&&m[t]===v){seen[t]=1;st[b++]=t}t=q+w;if(t<n&&!seen[t]&&z[t]===k&&m[t]===v){seen[t]=1;st[b++]=t}}if(b<least)for(let i=0;i<b;i++)m[st[i]]=1-v}return m}
function over(rgb,v,c){const n=v.length,Q=quick(n);if(Q){Q.open();const a=Q.in(rgb);Q.x.over(a,Q.in(v),c[0],c[1],c[2],n);return Q.out(a,n*3,rgb)}for(let i=0,q=0;i<n;i++,q+=3)if(v[i]>0)for(let j=0;j<3;j++)rgb[q+j]+=(c[j]-rgb[q+j])*v[i];return rgb}
SI.fields={within,swept,over}
}
