/* HANDS IN STONE.   (owner: held; any load order; media-stone.js calls both while it carves)
   A relief is nature pressed flat, and what is told in nature by shadow between the fingers is gone with it: a hand became a paddle and a fist a lump. A carver cuts it again. So the hand is laid over the stone once more from
   its own net, and every pixel knows its finger:
     SI.handCut.fingers(M, H, {low})   grooves between the fingers and where a finger lies on the palm, half a centimetre wide, four millimetres deep; each finger rounded between them; the bed of the nail with a fine line
     SI.handCut.pressed(M, H, {..})    the same for a hand that SI.mould presses into low relief
     SI.handCut.clear(M)               how far each second pixel is from a hand and what it holds, px (null: nothing held): there the stone breaks no nearer than 6 cm, or the picture ends in a broken fist
   Looked at: boundary stone of a king of Babylon, about 715 BC (Berlin VA 2663); Persepolis, relief of the king with the flower. */
{
const {smooth,clamp}=SI,PAD=.6
const handsOf=M=>M.B.project?(M.B.built?.meshes||[]).filter(m=>m.map?.fingers&&m.at&&m.rest&&m.idx):[]
/* every pixel that a net covers: X its corners on the picture and how far they stand to us; each(pixel, z, the corner nearest to it) */
const raster=(M,m,each,ok)=>{const{B,w,h}=M,n=m.p.length/3,X=new Float32Array(n*3);for(let i=0;i<n;i++){const z=m.p[i*3+2],q=B.project([m.p[i*3],m.p[i*3+1],z]);X[i*3]=q[0];X[i*3+1]=q[1];X[i*3+2]=z}cover(w,h,X,m.idx,each,ok)}
const cover=(w,h,X,idx,each,ok)=>{
 for(let t=0;t<idx.length;t+=3){const A=idx[t],G=idx[t+1],C=idx[t+2];if(ok&&!ok(A))continue;const a=A*3,b=G*3,c=C*3,x0=Math.max(0,Math.ceil(Math.min(X[a],X[b],X[c]))),x1=Math.min(w-1,Math.floor(Math.max(X[a],X[b],X[c]))),y0=Math.max(0,Math.ceil(Math.min(X[a+1],X[b+1],X[c+1]))),y1=Math.min(h-1,Math.floor(Math.max(X[a+1],X[b+1],X[c+1])));if(x1-x0>w/2)continue;const ar=(X[b]-X[a])*(X[c+1]-X[a+1])-(X[c]-X[a])*(X[b+1]-X[a+1]);if(!ar)continue;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((X[b]-x)*(X[c+1]-y)-(X[c]-x)*(X[b+1]-y))/ar,v=((X[c]-x)*(X[a+1]-y)-(X[a]-x)*(X[c+1]-y))/ar,q=1-u-v;if(u<-.02||v<-.02||q<-.02)continue;each(y*w+x,u*X[a+2]+v*X[b+2]+q*X[c+2],u>=v&&u>=q?A:v>=q?G:C)}}}
/* to which finger a point of the net belongs, once for all hands: 0 the palm, 1 the thumb .. 5; 8 more on a nail */
let OF=null;const fingerOf=()=>{if(OF)return OF;const h=SI.hand.load(),o=new Uint8Array(h.n);for(let i=0;i<h.n;i++){let b=.5;for(let e=h.of[i];e<h.of[i+1];e++){const w=e*6,s=h.who[w+1]*h.who[w+3];if(s>b){b=s;o[i]=h.who[w]+1}}if(h.nail[i])o[i]=h.nail[i]|8}return OF=o}
/* id: pixel -> finger, Z: how high it stands there; u: px per dm of the hand itself */
const groove=(w,h,H,id,Z,u,deep)=>{const r=.024*u,R=Math.max(2,Math.ceil(.085*u)),near=new Map(),nail=new Map(),mark=(to,i,q)=>{const x=i%w,y=i/w|0;for(let dy=-q;dy<=q;dy++)for(let dx=-q;dx<=q;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(!id.has(j))continue;const d=dx*dx+dy*dy,o=to.get(j);if(o===undefined||d<o)to.set(j,d)}},rn=Math.max(1,Math.ceil(.016*u));
 for(const[i,k]of id)for(const j of[i+1,i+w]){const q=id.get(j);if(q===undefined)continue;const a=k&7,b=q&7,dz=Math.abs(Z.get(i)-Z.get(j));if(a!==b?a&&b||dz>.035:dz>.09)mark(near,i,R);else if(u>60&&a===b&&(k^q)&8)mark(nail,i,rn)}
 for(const[i,k]of id){const d=near.get(i),D=d===undefined?R:Math.sqrt(d);/* the round of the finger, then the cut */if(k&7)H[i]+=deep*.42*Math.sin(Math.min(1,D/R)*Math.PI/2);H[i]-=deep*Math.exp(-((D/r)**2));const e=nail.get(i);if(e!==undefined)H[i]-=deep*.24*Math.exp(-e/((.009*u)**2+.3))}}
const fingers=(M,H,{low=false}={})=>{const{B,w,h,u,zone}=M,L=handsOf(M);if(!L.length||u<26)return;const F=fingerOf();
 for(const m of L){const Z=new Map(),id=new Map();raster(M,m,(i,z,v)=>{const had=Z.get(i);if(had!==undefined&&had>=z)return;Z.set(i,z);id.set(i,F[v])},v=>m.rest[v*3+1]>.05);
  /* only what is seen: another thing may lie before it */for(const[i,z]of Z)if(!zone[i]||Math.abs(B.depth[i]-z)>.10)id.delete(i);if(id.size>40)groove(w,h,H,id,Z,u,low?.042:.050)}}
/* the same for a hand that is only laid into the stone (SI.mould.pressed): X, Y px, Z dm of the hand towards us, k px per dm */
const pressed=(M,H,{X,Y,Z,idx,k,deep,ok})=>{const{w,h}=M,F=fingerOf(),n=X.length,P=new Float32Array(n*3),z=new Map(),id=new Map();for(let i=0;i<n;i++){P[i*3]=X[i];P[i*3+1]=Y[i];P[i*3+2]=Z[i]}if(k<18)return;cover(w,h,P,idx,(i,q,v)=>{const had=z.get(i);if(had!==undefined&&had>=q)return;z.set(i,q);id.set(i,F[v])});for(const i of z.keys())if(!ok(i))id.delete(i);groove(w,h,H,id,z,k,deep)}
const clear=M=>{const{B,w,h,u}=M;if(!B.project)return null;const fg=B.own&&B.figure,L=fg?[]:[...handsOf(M),...(B.built?.meshes||[]).filter(m=>m.held&&m.idx)];if(!L.length&&!fg)return null;const W=w>>1,H=h>>1,far=Math.fround(PAD*u),D=new Float32Array(W*H).fill(far);if(fg)/* a figure of flats: what lies over everything else are its hands and what they hold */for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){const k=B.own[2*y*w+2*x];if(k&&fg.shapes[k-1]?.z===2)D[i]=0}
 for(const m of L)raster(M,m,i=>{const x=(i%w)>>1,y=(i/w|0)>>1;if(x<W&&y<H)D[y*W+x]=0},m.held?null:v=>m.rest[v*3+1]>-.1);
 const q=2*Math.SQRT2;for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){let d=D[i];if(!d)continue;if(x&&D[i-1]+2<d)d=D[i-1]+2;if(y){if(D[i-W]+2<d)d=D[i-W]+2;if(x&&D[i-W-1]+q<d)d=D[i-W-1]+q;if(x<W-1&&D[i-W+1]+q<d)d=D[i-W+1]+q}D[i]=d}for(let y=H-1,i=W*H-1;y>=0;y--)for(let x=W-1;x>=0;x--,i--){let d=D[i];if(!d)continue;if(x<W-1&&D[i+1]+2<d)d=D[i+1]+2;if(y<H-1){if(D[i+W]+2<d)d=D[i+W]+2;if(x<W-1&&D[i+W+1]+q<d)d=D[i+W+1]+q;if(x&&D[i+W-1]+q<d)d=D[i+W-1]+q}D[i]=d}
 return{D,far}}
SI.handCut={fingers,pressed,clear}
}
