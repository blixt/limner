/* LITTLE FIGURES ON A CLOTH, as a broad tool says them: a cross of a kasuri, a sprig on a blouse, a dot.   (owner: antique; used by the mosaic and by the painters on walls and boards, SI.dyer; any load order)
   A stone of a centimetre or a brush of four millimetres cannot follow the threads of a pattern, but who worked with them did not leave the pattern out: he set a cross of five cubes, a touch, a short stroke, and fewer of them than the weaver.

     SI.sprigs.find(M, W, H, {ground, reach, most}) -> [{v, at, x, y, wide, way, a}, ..]     M: a grid of W x H that says which colour of the cloth each place has (0: not of it); ground: the colour that is the cloth itself; what is not wider than `most` and hangs together over gaps of `reach` places is a figure.
          v its colour; at: its places; x, y: its middle and wide: how wide it is, in places; way: dot | stroke | cross | patch (as good as filled); a: where a stroke runs, or where the arms of a cross point
     SI.sprigs.apart(list, far) -> the same, without those whose middle is nearer than `far` to that of a larger one */
{
const find=(M,W,H,{ground=1,reach=2,most=1e9,dot=0}={})=>{const N=W*H,seen=new Uint8Array(N),Q=new Int32Array(N),out=[];for(let q0=0;q0<N;q0++){const v=M[q0];if(!v||v===ground||seen[q0])continue;let a=0,b=1;Q[0]=q0;seen[q0]=1;while(a<b){const q=Q[a++],x=q%W;for(let j=-reach;j<=reach;j++)for(let i=-reach;i<=reach;i++){const u=q+j*W+i;if(x+i>=0&&x+i<W&&u>=0&&u<N&&!seen[u]&&M[u]===v){seen[u]=1;Q[b++]=u}}}
  let x0=1e9,x1=0,y0=1e9,y1=0,X=0,Y=0;for(let i=0;i<b;i++){const x=Q[i]%W,y=Q[i]/W|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;X+=x;Y+=y}const wide=Math.max(x1-x0,y1-y0)+1;if(wide>most)continue;X/=b;Y/=b;
  /* how it lies: a long one along its length; one that is as wide as it is long where its arms are, four to a turn */let xx=0,xy=0,yy=0,C=0,S=0,mid=0;const hub=(.11*wide+.5)**2;for(let i=0;i<b;i++){const u=Q[i]%W-X,w=(Q[i]/W|0)-Y,p=u*u-w*w,o=2*u*w;if(u*u+w*w<hub)mid++;xx+=u*u;xy+=u*w;yy+=w*w;C+=p*p-o*o;S+=2*p*o}const long=Math.sqrt((xx-yy)**2+4*xy*xy)/(xx+yy||1),way=wide<=dot?'dot':long>.62?'stroke':b>.62*wide*wide?'patch':'cross';out.push({v,at:Int32Array.from(Q.subarray(0,b)),x:X,y:Y,wide,way,a:way==='stroke'?.5*Math.atan2(2*xy,xx-yy):Math.atan2(S,C)/4+(mid<.35*Math.PI*hub?Math.PI/4/* open in the middle: a frame, whose corners stand out and not its arms */:0)})}return out}
const apart=(L,far)=>{const T=[];for(const m of[...L].sort((a,b)=>b.at.length-a.at.length))if(T.every(t=>Math.hypot(t.x-m.x,t.y-m.y)>=far))T.push(m);return T}
SI.sprigs={find,apart}
}
