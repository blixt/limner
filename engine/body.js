/* The body as something cloth can rest on, and the ways of cutting and laying garments. */
{
const {clamp,mix,smooth,add,sub,mul,dot,cross,unit,len,normals,grid}=SI
/* A solid: distance to the outside of the sitter and of everything already worn, on a grid. */
// One pass over the grid: every cell asks the six neighbours it has already passed whether their nearest point is nearer to it than its own.
function sweep(near,best,p,t,A,B,C,s,gx,gy,gz){const A2=A+2,AB=A2*(B+2),o0=t,o1=t*A2,o2=t*AB,o3=o0+o1,o4=o0+o2,o5=o1+o2;let v,dx,dy,dz,e
 for(let k=t>0?0:C-1;t>0?k<C:k>=0;k+=t){const z=gz+k*s;for(let j=t>0?0:B-1;t>0?j<B:j>=0;j+=t){const y=gy+j*s;for(let i=t>0?0:A-1,n=0,q=i+1+A2*(j+1)+AB*(k+1);n<A;n++,i+=t,q+=t){const x=gx+i*s;let b=best[q],w=near[q]
  v=near[q-o0];if(v>=0&&v!==w){dx=x-p[v*3];dy=y-p[v*3+1];dz=z-p[v*3+2];e=dx*dx+dy*dy+dz*dz;if(e<b){b=e;w=v}}
  v=near[q-o1];if(v>=0&&v!==w){dx=x-p[v*3];dy=y-p[v*3+1];dz=z-p[v*3+2];e=dx*dx+dy*dy+dz*dz;if(e<b){b=e;w=v}}
  v=near[q-o2];if(v>=0&&v!==w){dx=x-p[v*3];dy=y-p[v*3+1];dz=z-p[v*3+2];e=dx*dx+dy*dy+dz*dz;if(e<b){b=e;w=v}}
  v=near[q-o3];if(v>=0&&v!==w){dx=x-p[v*3];dy=y-p[v*3+1];dz=z-p[v*3+2];e=dx*dx+dy*dy+dz*dz;if(e<b){b=e;w=v}}
  v=near[q-o4];if(v>=0&&v!==w){dx=x-p[v*3];dy=y-p[v*3+1];dz=z-p[v*3+2];e=dx*dx+dy*dy+dz*dz;if(e<b){b=e;w=v}}
  v=near[q-o5];if(v>=0&&v!==w){dx=x-p[v*3];dy=y-p[v*3+1];dz=z-p[v*3+2];e=dx*dx+dy*dy+dz*dz;if(e<b){b=e;w=v}}
  best[q]=b;near[q]=w}}}}
// The cells that an open cloth can change, from (three) and to (three, not included); null where it lies outside. more: so many cells wider.
const boxOf=({o,s,d},p,more=0)=>{const b=[0,0,0,0,0,0];for(let k=0;k<3;k++){let u=1e9,v=-1e9;for(let i=k;i<p.length;i+=3){const x=p[i];if(x<u)u=x;if(x>v)v=x}b[k]=clamp(Math.floor((u-o[k])/s)-6-more,0,d[k]);b[k+3]=clamp(Math.ceil((v-o[k])/s)+7+more,0,d[k]);if(b[k+3]-b[k]<1)return null}return b}
/* The fields that were asked last lie in the memory of the loops too, for one is three megabytes and a sitter's loops ask it some thirty times. lend(S, K) -> where, with nothing copied if the numbers are still the same; 0 where it has no place. Who takes the
   numbers of a solid (F, f, rows) may write into them, so after that they are copied again. To be asked for before anything else is laid down there (K.put, Q.open and Q.in), and good until the next one is asked for or a cloth is laid: so ask again after calling somebody. */
const CELLS=1.3e6;let places=null;const lend=(S,K)=>{let t=S.lent;if(t!==null&&t.at){places.splice(places.indexOf(t),1);places.push(t);return t.at}const n=S.raw.length;if(n>CELLS)return 0;if(places===null)try{places=Array.from({length:SI.thrift?2:3},()=>({at:K.pin([Float32Array,CELLS])[0]}))}catch{places=[]}if(!places.length)return 0;const old=places.shift(),at=old.at;old.at=0;S.lent=t={at};places.push(t);new Float32Array(K.memory.buffer,at,n).set(S.raw);return at}
const free=S=>{const t=S.lent;S.lent=null;if(t.at){places.splice(places.indexOf(t),1);places.unshift(t)}}
/* A closed form or an open cloth laid into the field that lies at `at`. b: the cells in question. */
const press=(S,K,at,b,p,n,open,edge,deep)=>{const{o,s,d}=S,[X,Y,Z]=d,A=b[3]-b[0],B=b[4]-b[1],C=b[5]-b[2],F32=Float32Array,buffer=K.memory.buffer,own=a=>!a||a.buffer===buffer?0:a/* what lies there already needs no copy */,[P,Q,E,room]=K.put([F32,own(p)],[F32,own(n)],[F32,own(edge)],[F32,Math.max(open?0:X*Y*Z,5*((A+2)*(B+2)*(C+2)+8)+A+8+2*C+1)]);K.wrap(at,X,Y,b[0],b[1],b[2],A,B,C,s,o[0]+b[0]*s,o[1]+b[1]*s,o[2]+b[2]*s,own(p)?P.byteOffset:p.byteOffset,own(n)?Q.byteOffset:n.byteOffset,edge?own(edge)?E.byteOffset:edge.byteOffset:0,Math.floor(p.length/3),open?1:0,deep,room.byteOffset);if(!open)K.sound(at,X,Y,Z,s,room.byteOffset)}
/* aired in the memory of the loops. */
const airy=({s,d:[X,Y,Z],o},at,low)=>{const Q=SI.quick(1),n=X*Y*Z;Q.open();Q.x.aired(at,X,Y,Z,clamp(Math.ceil((low-o[1])/s),0,Y-1),2*s,Q.get(n,1),Q.get(n))}
/* What wrap and wear do, now. Without room in the memory of the loops, or without WebAssembly, in JavaScript. */
function laid(S,p,n,open,edge,deep){const{o,s,d}=S,[X,Y,Z]=d,box=open?boxOf(S,p):[0,0,0,X,Y,Z],K=SI.kernel?.(),at=box&&K?lend(S,K):0;if(box===null)return S;const[i0,j0,k0,i1,j1,k1]=box;
 if(at){press(S,K,at,box,p,n,open,edge,deep);const F=new Float32Array(K.memory.buffer,at,S.raw.length);for(let k=k0;k<k1;k++){const a=X*(j0+Y*k);S.raw.set(F.subarray(a,a+X*(j1-j0)),a)}return S}
 if(S.lent!==null)free(S);
 // The box has a border of one empty cell, so that no sweep has to ask whether a neighbour exists.
 const A=i1-i0,B=j1-j0,C=k1-k0,gx=o[0]+i0*s,gy=o[1]+j0*s,gz=o[2]+k0*s,cells=(A+2)*(B+2)*(C+2),N=Math.floor(p.length/3),f=S.raw,A2=A+2,AB=A2*(B+2),near=new Int32Array(cells).fill(-1),best=new Float32Array(cells).fill(1e9)
 for(let v=0;v<N;v++){const x=p[v*3]-gx,y=p[v*3+1]-gy,z=p[v*3+2]-gz,i=Math.floor(x/s),j=Math.floor(y/s),k=Math.floor(z/s);for(let c=0;c<2;c++)for(let b=0;b<2;b++)for(let a=0;a<2;a++){const I=i+a,J=j+b,K=k+c;if(I<0||J<0||K<0||I>=A||J>=B||K>=C)continue;const q=I+1+A2*(J+1)+AB*(K+1),dx=I*s-x,dy=J*s-y,dz=K*s-z,e=dx*dx+dy*dy+dz*dz;if(e<best[q]){best[q]=e;near[q]=v}}}
 for(const t of open?[1,-1]:[1,-1,1])sweep(near,best,p,t,A,B,C,s,gx,gy,gz)
 for(let k=0;k<C;k++)for(let j=0;j<B;j++)for(let i=0,q=1+A2*(j+1)+AB*(k+1),F=i0+X*(j+j0+Y*(k+k0));i<A;i++,q++,F++){const v=near[q];if(v<0)continue;const e=Math.sqrt(best[q]),dx=gx+i*s-p[v*3],dy=gy+j*s-p[v*3+1],dz=gz+k*s-p[v*3+2],c=dx*n[v*3]+dy*n[v*3+1]+dz*n[v*3+2];
  // Close to the surface the plane of the nearest point is smoother than the point itself.
  let r=c<0?-e:e;if(e<.4&&Math.abs(c)>.55*e)r=c;
  // Beside a cloth, not in front of or behind it (its nearest point is on a rim or a fold): that is free air.
  if(open){if(e>.1&&c<0&&c>-.45*e)r=e;else if(edge&&dx*edge[v*3]+dy*edge[v*3+1]+dz*edge[v*3+2]>0)r=c>=0||e>deep?e:Math.sqrt(Math.max(0,e*e-c*c));else if(c<0&&e>deep*.85)r=e<deep?-deep*.85+(e-deep*.85)*17/3:e-deep}
  if(r<f[F])f[F]=r}return open?S:S.sound()}
class Solid{
 constructor(box,step=.075){this.o=box[0];this.s=step;this.d=[0,1,2].map(k=>Math.ceil((box[1][k]-box[0][k])/step)+1);this.raw=new Float32Array(this.d[0]*this.d[1]*this.d[2]).fill(9);this.seen=this.late=this.lent=null;this.flat()}
 /* F: the distances themselves, all of them, with everything that is worn. raw: the same without what still waits (late, below). Whoever takes F may write into it. */
 get F(){if(this.late!==null)this.settle();if(this.lent!==null)free(this);return this.raw}
 set F(v){if(v!==this.raw){this.raw=v;this.late=null}if(this.lent!==null)free(this)}
 // f: the same. While steps.js watches, whoever takes them all counts as having read them all; at() only marks the block it reads: 4 x 1 x 4 cells, one row high, and the last place when it asks beyond the walls.
 get f(){this.seen?.fill(1);return this.F}
 // The distances of the rows j0 .. j1 only (rows run upwards), for work that needs no others.
 rows(j0,j1){const s=this.seen;if(s!==null){const{bx,by}=this,a=Math.max(0,j0),b=Math.min(by-1,j1),n=Math.floor((s.length-1)/(bx*by));for(let k=0;k<n;k++)s.fill(1,bx*(a+by*k),bx*(b+1+by*k))}if(this.late!==null)this.ask(0,Math.max(0,j0),0,this.d[0],Math.min(this.d[1]-1,j1),this.d[2]);if(this.lent!==null)free(this);return this.raw}
 set f(v){this.F=v;SI.steps?.wrapped(this)}
 // The numbers every question needs, as plain fields.
 flat(){const{o,d}=this;this.x0=o[0];this.y0=o[1];this.z0=o[2];this.X=d[0];this.XY=d[0]*d[1];this.ax=d[0]-1.001;this.ay=d[1]-1.001;this.az=d[2]-1.001;this.bx=(d[0]+3)>>2;this.by=d[1]}
 /* mesh: closed (the body) or open (a garment). Distances are negative inside. Behind an open garment counts as inside, up to deep dm; the
    slab ends in a wall under the garment's edge. edge: for points on an open edge the direction out of the cloth (xyz each, 0 elsewhere). */
 wrap(p,n,{open=false,edge=null,deep=.45}={}){SI.steps?.wrapped(this,p,n,open,edge,deep);if(!open){this.settle();return laid(this,p,n,false,edge,deep)}
  if(!this.waits(p,()=>{p=p.slice();n=n.slice();edge=edge&&edge.slice();return S=>laid(S,p,n,true,edge,deep)}))laid(this,p,n,true,edge,deep);return this}
 /* A cloth waits until somebody asks a cell that it could change, for the last things that are put on are never felt by anybody. A cloth only ever lowers distances, so it does not matter which of two is laid first, nor when.
    p: all its points, or those between which all others lie. job() -> what is to be done then, S => ..., with copies of whatever may change until then. Answers false where it has to be done at once: while steps.js writes down who asks what. */
 waits(p,job){if(this.seen!==null||SI.steps?.writing())return false;const b=boxOf(this,p,1);if(b===null)return true;this.late=[...this.late||[],{b,run:job()}];return true}
 // Somebody asks the cells i .. i1, j .. j1, k .. k1: whatever waits there is laid now.
 ask(i,j,k,i1=i+1,j1=j+1,k1=k+1){const L=this.late;for(let e=0;e<L.length;e++){const b=L[e].b;if(i1<b[0]||i>=b[3]||j1<b[1]||j>=b[4]||k1<b[2]||k>=b[5])continue;const hit=L.filter(g=>g===L[e]||!(i1<g.b[0]||i>=g.b[3]||j1<g.b[1]||j>=g.b[4]||k1<g.b[2]||k>=g.b[5])),rest=L.filter(g=>!hit.includes(g));this.late=rest.length?rest:null;this.run(hit);return}}
 settle(){const L=this.late;if(L===null)return this;this.late=null;this.run(L);return this}
 run(L){const f=()=>{for(const g of L)g.run(this)},K=SI.kernel?.();K?K.aside(f):f()}
 /* For a loop that asks in C. lend() -> where the numbers lie in the memory of the loops, 0 where there is no place. With two corners (dm) only what waits between them is laid first: for a loop that asks nowhere else.
    A loop that knows its places only roughly marks what it reads (seen, as in at) and says so afterwards: met(marks) lays what waits there, and answers true if there was something: then the loop has to run again. */
 lend(lo,hi){if(this.late!==null)lo?this.near(lo,hi):this.settle();const K=SI.kernel?.();return K?lend(this,K):0}
 near(lo,hi){const{o,s,d}=this,c=lo.map((v,k)=>clamp(Math.floor((v-o[k])/s),0,d[k]-2)),e=hi.map((v,k)=>clamp(Math.floor((v-o[k])/s),0,d[k]-2)+1);if(this.late!==null)this.ask(...c,...e)}
 met(marks){const L=this.late;if(L===null)return false;const{bx,by}=this,hit=L.filter(({b})=>{const i0=Math.max(0,b[0]-1)>>2,i1=b[3]-1>>2,k1=b[5]-1>>2;for(let k=Math.max(0,b[2]-1)>>2;k<=k1;k++)for(let j=Math.max(0,b[1]-1);j<b[4];j++)for(let i=i0,q=i0+bx*(j+by*k);i<=i1;i++,q++)if(marks[q])return true;return false});if(!hit.length)return false;const rest=L.filter(g=>!hit.includes(g));this.late=rest.length?rest:null;this.run(hit);return true}
 marks(){return this.bx*this.by*((this.d[2]+3)>>2)+1}
 // Far from the body, where two parts of it are equally near, a thin sheet of cells can get the wrong sign. Nothing can be deep inside with free air
 // a cell or two away on both sides: such cells are air.
 sound(){const{s,d,raw:f}=this,[X,Y,Z]=d,bad=[];for(let k=2,q;k<Z-2;k++)for(let j=2;j<Y-2;j++){q=2+X*(j+Y*k);for(let i=2;i<X-2;i++,q++)if(f[q]<-1.8*s)for(const t of[1,X,X*Y])if((f[q-t]>0||f[q-2*t]>0)&&(f[q+t]>0||f[q+2*t]>0)){bad.push(q);break}}for(const q of bad)f[q]=-f[q];return this}
 /* A fold with its inner side out (an ear laid close to the head) gives the wrong sign to whole lumps of air beside it, and a coat would then climb over a hump beside the jaw. So the air is walked
    through from above: a step between two cells that both lie two cells or more from every point of the skin cannot go through it, so whatever is reached that way is air. low: no lower than this, for further down the figure is cut off and open. */
 aired(low){const at=SI.kernel?.()?lend(this,SI.kernel()):0;if(at){airy(this,at,low);this.raw.set(new Float32Array(SI.kernel().memory.buffer,at,this.raw.length));return this}
  const{s,d}=this,f=this.F,[X,Y,Z]=d,J=clamp(Math.ceil((low-this.o[1])/s),0,Y-1),XY=X*Y,n=f.length,was=new Uint8Array(n),st=new Int32Array(n),least=2*s;let top=0;for(let k=0;k<Z;k++)for(let i=0;i<X;i++){const q=i+X*(Y-1)+XY*k;if(f[q]>least){was[q]=1;st[top++]=q}}
  while(top){const q=st[--top],v=f[q];if(v<0)f[q]=-v;const i=q%X,j=((q-i)/X)%Y,k=(q/XY)|0;let e;if(i>0&&!was[e=q-1]&&(f[e]>least||f[e]<-least)){was[e]=1;st[top++]=e}if(i<X-1&&!was[e=q+1]&&(f[e]>least||f[e]<-least)){was[e]=1;st[top++]=e}if(j>J&&!was[e=q-X]&&(f[e]>least||f[e]<-least)){was[e]=1;st[top++]=e}if(j<Y-1&&!was[e=q+X]&&(f[e]>least||f[e]<-least)){was[e]=1;st[top++]=e}if(k>0&&!was[e=q-XY]&&(f[e]>least||f[e]<-least)){was[e]=1;st[top++]=e}if(k<Z-1&&!was[e=q+XY]&&(f[e]>least||f[e]<-least)){was[e]=1;st[top++]=e}}return this}
 clone(){const c=Object.create(Solid.prototype);c.o=this.o;c.s=this.s;c.d=this.d;c.raw=this.raw.slice();c.late=this.late;c.lent=c.seen=null;c.flat();SI.steps?.cloned(this,c);return c}
 at(x,y,z){const f=this.raw,s=this.s,a=(x-this.x0)/s,b=(y-this.y0)/s,c=(z-this.z0)/s;if(!(a>=0&&b>=0&&c>=0&&a<=this.ax&&b<=this.ay&&c<=this.az))return this.off(x,y,z);const i=a|0,j=b|0,k=c|0;if(this.late!==null)this.ask(i,j,k);if(this.seen!==null)this.seen[(i>>2)+this.bx*(j+this.by*(k>>2))]=1;const u=a-i,v=b-j,w=c-k,A=this.X,B=this.XY,q=i+A*j+B*k
  const p=f[q],r=f[q+A],g=f[q+B],h=f[q+A+B],l=p+(f[q+1]-p)*u,m=g+(f[q+B+1]-g)*u,n=l+(r+(f[q+A+1]-r)*u-l)*v;return n+(m+(h+(f[q+A+B+1]-h)*u-m)*v-n)*w}
 // The same at and beyond the walls of the box.
 off(x,y,z){const{o,s,d,raw:f}=this,[X,Y,Z]=d,ex=Math.max(o[0]-x,x-o[0]-(X-1)*s,0),ey=Math.max(o[1]-y,y-o[1]-(Y-1)*s,0),ez=Math.max(o[2]-z,z-o[2]-(Z-1)*s,0),e=Math.max(ex,ey,ez);if(e>0){if(this.seen)this.seen[this.seen.length-1]=1;const q=this.off(clamp(x,o[0],o[0]+(X-1.01)*s),clamp(y,o[1],o[1]+(Y-1.01)*s),clamp(z,o[2],o[2]+(Z-1.01)*s));return ey>0&&ex===0&&ez===0?q:Math.max(q,.02)+e*.8}
  const a=clamp((x-o[0])/s,0,X-1.001),b=clamp((y-o[1])/s,0,Y-1.001),c=clamp((z-o[2])/s,0,Z-1.001),i=a|0,j=b|0,k=c|0;if(this.late!==null)this.ask(i,j,k);if(this.seen)this.seen[(i>>2)+this.bx*(j+this.by*(k>>2))]=1;const u=a-i,v=b-j,w=c-k,q=i+X*(j+Y*k),A=X,B=X*Y,m=(a,b,t)=>a+(b-a)*t;return m(m(m(f[q],f[q+1],u),m(f[q+A],f[q+A+1],u),v),m(m(f[q+B],f[q+B+1],u),m(f[q+A+B],f[q+A+B+1],u),v),w)}
 out(x,y,z){const e=this.s*.75,a=this.at(x+e,y,z)-this.at(x-e,y,z),b=this.at(x,y+e,z)-this.at(x,y-e,z),c=this.at(x,y,z+e)-this.at(x,y,z-e),l=Math.sqrt(a*a+b*b+c*c)||1;return[a/l,b/l,c/l]}
 // First point where a ray from outside meets the solid. dir points inwards.
 hit(from,dir,far=12){const[a,b,c]=from,[u,v,w]=dir;let t=0;for(let i=0;i<90;i++){const d=this.at(a+u*t,b+v*t,c+w*t);if(d<.004)break;t+=Math.max(.012,d*.85);if(t>far)return null}const x=a+u*t,y=b+v*t,z=c+w*t;return{at:[x,y,z],n:this.out(x,y,z)}}
}
// The box is wider than the body by the better part of a decimetre, so its two outermost layers are air whatever the nearest point says. sound() has no neighbours to ask there, and one false cell in front of the chest pulls a whole coat out to it.
const walls=(f,[X,Y,Z])=>{const XY=X*Y,air=(q)=>{if(f[q]<0)f[q]=-f[q]};for(let j=0;j<Y;j++){for(const k of[0,1,Z-2,Z-1])for(let i=0,q=X*j+XY*k;i<X;i++)air(q+i);for(let k=0;k<Z;k++)for(const i of[0,1,X-2,X-1])air(i+X*j+XY*k)}}
function solidOf(f){const p=f.p;let a=1e9,b=1e9,c=1e9,A=-1e9,B=-1e9,C=-1e9;for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1],z=p[i+2];if(x<a)a=x;if(x>A)A=x;if(y<b)b=y;if(y>B)B=y;if(z<c)c=z;if(z>C)C=z}const S=new Solid([[a-.9,b,c-.8],[A+.9,B+1.4,C+1.1]]),n=f.outward||f.n,low=f.joints?.neck?f.joints.neck[1]-.6:b+(B-b)*.6,K=SI.kernel?.(),at=K?lend(S,K):0;if(at){press(S,K,at,[0,0,0,...S.d],p,n,false,null,.45);const v=new Float32Array(K.memory.buffer,at,S.raw.length);walls(v,S.d);airy(S,at,low);S.raw.set(v);return S}S.wrap(p,n);walls(S.F,S.d);return S.aired(low)}
/* Keep the part of a mesh where value(rest or p, i) > 0, with a clean edge. Carries p, uv, rest, c. twice: the result can say how the same cut goes through that mesh in another shape: r.again({p, n}) -> {p, n}. */
const SIZE={p:3,n:3,uv:2,rest:3,c:3,home:3}
function cut(m,value,twice){const I=m.idx,N=m.p.length/3,v=new Float32Array(N),src=m.rest||m.p;for(let i=0;i<N;i++)v[i]=value([src[i*3],src[i*3+1],src[i*3+2]],i)
const K=I.length>600&&SI.quick?.(I.length);if(K){/* the same in the kernel */K.open();const M=I.length,i=K.in(I),q=K.in(v),o=K.get(4);K.x.cutting(i,M,q,N,o);const[whole,crossed,kept]=new Int32Array(K.buffer,o,3),cap=kept+2*crossed,A=K.get(cap),B=K.get(cap),T=K.get(cap,8),J=K.get(whole*3+crossed*6),nn=K.x.cut(i,M,q,N,A,B,T,J,K.get(N),K.get(N),K.get(cap),o),w=new Int32Array(K.buffer,o,1)[0],r={mat:m.mat,idx:K.out(J,w,new Uint32Array(w))};
  for(const k in SIZE){const s=m[k],d=SIZE[k];if(!s)continue;const a=K.get(nn*d);K.x.between(K.in(s),a,nn,d,A,B,T);r[k]=K.out(a,nn*d)}
  if(twice){const a=K.out(A,nn,new Int32Array(nn)),b=K.out(B,nn,new Int32Array(nn)),t=K.out(T,nn,new Float64Array(nn));r.again=m=>{const r={};K.open();const A=K.in(a),B=K.in(b),T=K.in(t);for(const k of['p','n']){const o=K.get(nn*3);K.x.between(K.in(m[k]),o,nn,3,A,B,T);r[k]=K.out(o,nn*3)}return r}}return r}
 // How much is left, so that every list is made once in the right size.
 let whole=0,crossed=0;for(let f=0;f<I.length;f+=3){const k=(v[I[f]]>0)+(v[I[f+1]]>0)+(v[I[f+2]]>0);if(k===3)whole++;else if(k)crossed++}
 let kept=0;for(let i=0;i<N;i++)if(v[i]>0)kept++;const cap=kept+2*crossed,A=new Int32Array(cap),B=new Int32Array(cap),T=new Float64Array(cap),idx=new Uint32Array(whole*3+crossed*6),at=new Int32Array(N).fill(-1),head=new Int32Array(N).fill(-1),next=new Int32Array(cap);let nn=0,w=0
 const own=a=>{let i=at[a];if(i<0){i=at[a]=nn++;A[i]=a;B[i]=-1}return i},between=(a,b)=>{const lo=a<b?a:b,hi=a<b?b:a;for(let e=head[lo];e>=0;e=next[e])if((A[e]===hi||B[e]===hi))return e;const i=nn++;A[i]=a;B[i]=b;T[i]=v[a]/(v[a]-v[b]);next[i]=head[lo];head[lo]=i;return i},P=new Int32Array(6)
 for(let f=0;f<I.length;f+=3){const a=I[f],b=I[f+1],c=I[f+2],x=v[a]>0,y=v[b]>0,z=v[c]>0;if(x&&y&&z){idx[w]=own(a);idx[w+1]=own(b);idx[w+2]=own(c);w+=3;continue}if(!x&&!y&&!z)continue;let k=0;if(x)P[k++]=own(a);if(x!==y)P[k++]=between(a,b);if(y)P[k++]=own(b);if(y!==z)P[k++]=between(b,c);if(z)P[k++]=own(c);if(z!==x)P[k++]=between(c,a);for(let i=1;i+1<k;i++){idx[w]=P[0];idx[w+1]=P[i];idx[w+2]=P[i+1];w+=3}}
 const r={mat:m.mat,idx:w===idx.length?idx:idx.slice(0,w)};for(const q in SIZE){const s=m[q];if(!s)continue;const d=SIZE[q],o=new Float32Array(nn*d);for(let i=0,k=0;i<nn;i++){const a=A[i]*d,b=B[i]*d;if(b<0)for(let j=0;j<d;j++)o[k++]=s[a+j];else{const t=T[i];for(let j=0;j<d;j++)o[k++]=s[a+j]+(s[b+j]-s[a+j])*t}}r[q]=o}if(twice)r.again=m=>{const r={};for(const q of['p','n']){const s=m[q],o=new Float32Array(nn*3);for(let i=0,k=0;i<nn;i++,k+=3){const a=A[i]*3,b=B[i]*3;if(b<0){o[k]=s[a];o[k+1]=s[a+1];o[k+2]=s[a+2]}else{const t=T[i];for(let j=0;j<3;j++)o[k+j]=s[a+j]+(s[b+j]-s[a+j])*t}}r[q]=o}return r};return r}
/* Every edge of a triangle mesh once, in the order in which the triangles name them: a, b (as first named), how many triangles share it (n), the points across from it in the first two (c, d), and for
   every corner of every triangle the number of the edge that starts there (of). */
/* The lists of edgesOf in the memory of the kernel: addresses, good until its next open(). */
const edgesIn=(K,i,M,N)=>{const a=K.get(M),b=K.get(M),n=K.get(M,1),c=K.get(M),d=K.get(M),of=K.get(M);return{E:K.x.edges(i,M,N,K.get(N),K.get(M),a,b,n,c,d,of),a,b,n,c,d,of}}
function edgesOf(I,N){const Q=I.length>600&&SI.quick?.(I.length);if(Q){Q.open();const M=I.length,L=edgesIn(Q,Q.in(I),M,N),of=T=>Q.out(L[T],M,T==='n'?new Uint8Array(M):new Int32Array(M));return{E:L.E,a:of('a'),b:of('b'),n:of('n'),c:of('c'),d:of('d'),of:of('of')}}const M=I.length,head=new Int32Array(N).fill(-1),next=new Int32Array(M),a=new Int32Array(M),b=new Int32Array(M),n=new Uint8Array(M),c=new Int32Array(M),d=new Int32Array(M),of=new Int32Array(M);let E=0;for(let f=0;f<M;f+=3)for(let k=0;k<3;k++){const u=I[f+k],v=I[f+(k===2?0:k+1)],w=I[f+(k===0?2:k-1)],lo=u<v?u:v;let e=head[lo];while(e>=0&&!(a[e]===u&&b[e]===v||a[e]===v&&b[e]===u))e=next[e];if(e<0){e=E++;a[e]=u;b[e]=v;c[e]=w;n[e]=1;next[e]=head[lo];head[lo]=e}else if(n[e]===1){d[e]=w;n[e]=2}else if(n[e]<9)n[e]++;of[f+k]=e}return{E,a,b,n,c,d,of}}
/* Loop subdivision for any triangle mesh: drape something coarse, then refine it once or twice for soft folds. Open edges stay crisp lines. */
function refine(m,times=1){for(let t=0;t<times;t++){const N=m.p.length/3,I=m.idx,K=I.length>600&&SI.quick?.(I.length);if(K){K.open();const M=I.length,i=K.in(I),{E,a,b,n,c,d,of}=edgesIn(K,i,M,N),J=K.get(M*4),out={mat:m.mat};K.x.four(i,M,N,of,J);out.idx=K.out(J,M*4,new Uint32Array(M*4));for(const q in SIZE){const s=m[q];if(!s||q==='n')continue;const D=SIZE[q],o=K.get((N+E)*D),z=K.in(s.length===N*D?s:s.subarray(0,N*D));if(q==='p')K.x.soft(z,o,N,E,a,b,n,c,d,K.get(N*3,8),K.get(N),K.get(N),K.get(N),K.get(N));else K.x.half(z,o,N,E,D,a,b);out[q]=K.out(o,(N+E)*D)}m=out;continue}const{E,a,b,n,c,d,of}=edgesOf(I,N),out={mat:m.mat,idx:new Uint32Array(I.length*4)}
 for(const q in SIZE){const s=m[q];if(!s||q==='n')continue;const D=SIZE[q],o=new Float32Array((N+E)*D);o.set(s.length===N*D?s:s.subarray(0,N*D))
  if(q==='p'){const deg=new Int32Array(N),sum=new Float64Array(N*3),rim=new Int32Array(N),r0=new Int32Array(N),r1=new Int32Array(N);for(let e=0;e<E;e++){const u=a[e],v=b[e],U=u*3,V=v*3;deg[u]++;deg[v]++;for(let k=0;k<3;k++){sum[U+k]+=s[V+k];sum[V+k]+=s[U+k]}if(n[e]<2){if(rim[u]===0)r0[u]=v;else if(rim[u]===1)r1[u]=v;rim[u]++;if(rim[v]===0)r0[v]=u;else if(rim[v]===1)r1[v]=u;rim[v]++}}
   for(let i=0;i<N;i++){if(rim[i]===2){const x=r0[i]*3,y=r1[i]*3;for(let k=0;k<3;k++)o[i*3+k]=.75*s[i*3+k]+.125*(s[x+k]+s[y+k])}else if(!rim[i]){const q=deg[i],w=q>3?3/(8*q):3/16;for(let k=0;k<3;k++)o[i*3+k]=s[i*3+k]*(1-q*w)+sum[i*3+k]*w}}
   for(let e=0,k=N*3;e<E;e++){const u=a[e]*3,v=b[e]*3;if(n[e]===2){const x=c[e]*3,y=d[e]*3;for(let j=0;j<3;j++)o[k++]=.375*(s[u+j]+s[v+j])+.125*(s[x+j]+s[y+j])}else for(let j=0;j<3;j++)o[k++]=.5*(s[u+j]+s[v+j])}}
  else for(let e=0,k=N*D;e<E;e++){const u=a[e]*D,v=b[e]*D;for(let j=0;j<D;j++)o[k++]=.5*(s[u+j]+s[v+j])}out[q]=o}
 const J=out.idx;for(let f=0,w=0;f<I.length;f+=3,w+=12){const A=I[f],B=I[f+1],C=I[f+2],x=N+of[f],y=N+of[f+1],z=N+of[f+2];J[w]=A;J[w+1]=x;J[w+2]=z;J[w+3]=x;J[w+4]=B;J[w+5]=y;J[w+6]=z;J[w+7]=y;J[w+8]=C;J[w+9]=x;J[w+10]=y;J[w+11]=z}m=out}return m}
/* Who is next to whom, as one list: the neighbours of i are to[at[i]] .. to[at[i+1]-1], in the order in which the triangles name them. */
function around(I,N){const K=I.length>600&&SI.quick?.(I.length);if(K){K.open();const at=K.get(N+1),to=K.get(I.length*2),w=K.x.around(K.in(I),I.length,N,at,to,K.get(N));return{at:K.out(at,N+1,new Int32Array(N+1)),to:K.out(to,w,new Int32Array(w))}}const room=new Int32Array(N+1);for(let i=0;i<I.length;i++)room[I[i]+1]+=2;for(let i=0;i<N;i++)room[i+1]+=room[i];const got=new Int32Array(N),to=new Int32Array(room[N]),add=(i,j)=>{const o=room[i],e=o+got[i];for(let k=o;k<e;k++)if(to[k]===j)return;to[e]=j;got[i]++};for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],c=I[i+2];add(a,b);add(a,c);add(b,a);add(b,c);add(c,a);add(c,b)}
 const at=new Int32Array(N+1);let w=0;for(let i=0;i<N;i++){at[i]=w;for(let k=room[i],e=k+got[i];k<e;k++)to[w++]=to[k]}at[N]=w;return{at,to:to.subarray(0,w)}}
const neighbours=m=>{const N=m.p.length/3,{at,to}=around(m.idx,N);return Array.from({length:N},(_,i)=>Array.from(to.subarray(at[i],at[i+1])))}
// Which vertices lie on an open edge.
const rimOf=(N,{E,a,b,n})=>{const r=new Uint8Array(N);for(let e=0;e<E;e++)if(n[e]===1)r[a[e]]=r[b[e]]=1;return r},rim=m=>{const N=m.p.length/3;return rimOf(N,edgesOf(m.idx,N))}
// The same with, for every such vertex, the direction in which the cloth would go on (in its plane, at right angles to the edge), and how wide the cloth is.
const edges=m=>{let area=0,round=0;const p=m.p,I=m.idx,N=p.length/3,K=I.length>600&&SI.quick?.(I.length);if(K){K.open();const i=K.in(I),M=I.length,{E,a,b,n,c}=edgesIn(K,i,M,N),on=K.get(N,1),out=K.get(N*3),wide=K.x.hems(K.in(p),i,M,N,E,a,b,n,c,on,out);return{on:K.out(on,N,new Uint8Array(N)),out:K.out(out,N*3),wide}}const T=edgesOf(I,N),on=rimOf(N,T),out=new Float32Array(p.length);for(let i=0;i<I.length;i+=3){const A=I[i]*3,B=I[i+1]*3,C=I[i+2]*3,x1=p[B]-p[A],y1=p[B+1]-p[A+1],z1=p[B+2]-p[A+2],x2=p[C]-p[A],y2=p[C+1]-p[A+1],z2=p[C+2]-p[A+2],nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2;area+=Math.sqrt(nx*nx+ny*ny+nz*nz)/2}
 for(let e=0;e<T.E;e++){if(T.n[e]!==1)continue;const a=T.a[e]*3,b=T.b[e]*3,c=T.c[e]*3,dx=p[b]-p[a],dy=p[b+1]-p[a+1],dz=p[b+2]-p[a+2],ux=p[a]-p[c],uy=p[a+1]-p[c+1],uz=p[a+2]-p[c+2],dd=dx*dx+dy*dy+dz*dz,q=(ux*dx+uy*dy+uz*dz)/(dd||1),x=ux-dx*q,y=uy-dy*q,z=uz-dz*q,l=Math.sqrt(x*x+y*y+z*z)||1;round+=Math.sqrt(dd);out[a]+=x/l;out[a+1]+=y/l;out[a+2]+=z/l;out[b]+=x/l;out[b+1]+=y/l;out[b+2]+=z/l}return{on,out,wide:round?2*area/round:0}}
// Open edges are smoothed along themselves only, so hems and necklines stay clean curves and do not creep back.
const relax=(m,times,{keep=null,k=.6}={})=>{const N=m.p.length/3,K=m.idx.length>600&&SI.quick?.(m.idx.length);if(K){K.open();const M=m.idx.length,a=K.in(m.p.buffer===K.buffer?m.p.slice():m.p),b=K.get(N*3);m.p=K.out(K.x.relax(a,b,N,K.in(m.idx),M,keep?K.in(Uint8Array.from({length:N},(_,i)=>keep[i]?1:0)):0,times,k,K.get(N+1),K.get(M*2),K.get(N+8*M),K.get(N,1),K.get(N,1)),N*3);m.n=null;return m}const R=rim(m),{at,to}=around(m.idx,N),live=new Uint8Array(N);
 {let w=0;for(let i=0;i<N;i++){const s=at[i],e=at[i+1];at[i]=w;for(let q=s;q<e;q++)if(!R[i]||R[to[q]])to[w++]=to[q];const n=w-at[i];live[i]=!keep?.[i]&&n&&!(R[i]&&n<2)?1:0}at[N]=w}
 let p=m.p,q=p.slice();for(let t=0;t<times;t++){for(let i=0;i<N;i++){const o=i*3;if(!live[i]){q[o]=p[o];q[o+1]=p[o+1];q[o+2]=p[o+2];continue}const s=at[i],e=at[i+1],n=e-s;let x=0,y=0,z=0;for(let h=s;h<e;h++){const j=to[h]*3;x+=p[j];y+=p[j+1];z+=p[j+2]}q[o]=p[o]+(x/n-p[o])*k;q[o+1]=p[o+1]+(y/n-p[o+1])*k;q[o+2]=p[o+2]+(z/n-p[o+2])*k}const old=p;p=q;q=t?old:new Float32Array(old.length)}m.p=p;m.n=null;return m}
/* shell: a garment cut from the shape of the body. inside(rest)>0 keeps cloth there; ease(rest) is how far it stands off, in dm. 
   smooth steps bridge the hollows as cloth does. The rest position (standard body) is where you draw your cutting lines:
   neck base y 5.75, shoulder tip x 1.68 y 5.4, armpit x 1.45 y 4.6, nipple line y 4.35, waist y 2.2, collarbones meet x 0 y 5.25 z 1.0, elbow x 3.13 y 3.49. */
function shell(ctx,inside,{ease=()=>.05,smooth:st=6,push=true,fine=false,bend=0/* over which hollows it goes straight: cloth-span.js */,mat,net=null/* the net of the whole body, for what goes on between the legs */}={}){const F=net||SI.figureOf(ctx),f=fine?F:F.coarse,E=typeof ease==='function'?ease:()=>ease,m=cut({p:f.p,n:f.n,uv:f.uv,rest:f.rest,idx:f.idx,mat},inside);SI.see(ctx,m.rest);const n=m.n;for(let i=0;i<n.length/3;i++){const e=E([m.rest[i*3],m.rest[i*3+1],m.rest[i*3+2]]);for(let k=0;k<3;k++)m.p[i*3+k]+=n[i*3+k]*e}const was=!ctx.child&&SI.bridge?m.p.slice():null;relax(m,st);if(was)bend&&SI.span?SI.span(ctx,m,{bend}):SI.bridge(ctx,m,was);if(push)settle(ctx.solid,m,.02);
 for(let i=0;i<m.uv.length/2;i++){const[x,y,z]=[m.rest[i*3],m.rest[i*3+1],m.rest[i*3+2]],s=Math.sign(x)||1,ax=Math.abs(x),arm=ax>1.45&&y-4.6<(ax-1.45)*1.1;if(arm){const dx=.636,dy=-.772,t=(ax-1.68)*dx+(y-5.25)*dy,u=(ax-1.68)*dy*-1+(y-5.25)*dx;m.uv[i*2]=s*(1.9+Math.atan2(z-.2,u)*.55);m.uv[i*2+1]=5.25-t}else{m.uv[i*2]=Math.atan2(x,z-.1+.6)*1.55;m.uv[i*2+1]=y}}m.n=null;return m}
// Move every point out of the solid, leaving a gap.
function settle(solid,m,gap=.02){const p=m.p;for(let i=0;i<p.length;i+=3){const d=solid.at(p[i],p[i+1],p[i+2]);if(d<gap){const n=solid.out(p[i],p[i+1],p[i+2]);p[i]+=n[0]*(gap-d);p[i+1]+=n[1]*(gap-d);p[i+2]+=n[2]*(gap-d)}}m.n=null;return m}
/* Coordinates that follow the sitter. 
   front(ctx,x,y,h): the point on the outside of the clothes seen from the front of the chest, x across in dm (sitter's left is +x), y the standard height, h how far off.
   round(ctx,angle,y,h): around the neck; angle 0 is the front, + to the sitter's left. y is the standard height (chin 6.14, neck base 5.75 at the sides, 5.3 at the front).
   skull(ctx,az,el,h): around the head; az 0 is the face, el 0 the ear level, PI/2 the crown. */
function frames(ctx){const f=ctx.fig,J=f.joints,C=f.chest,H=f.head,S=ctx.solid,body=ctx.bare,sh=J['l-shoulder'][1]*.5+J['r-shoulder'][1]*.5,ne=J.neck,scale=len(sub(J['l-shoulder'],J['r-shoulder']))/3.36,vy=(ne[1]-J['spine-1'][1])/(5.89-4.33);ctx.scale=scale;ctx.vy=vy
 const Y=y=>ne[1]+(y-5.89)*vy
 ctx.height=Y
 const[rx,ry,rz]=C.right,[fx,fy,fz]=C.front,back=mul(C.front,-1)
 ctx.front=(x,y,h=0,solid=ctx.solid)=>{const k=x*scale,from=[ne[0]+rx*k+fx*4,Y(y)+ry*k+fy*4,ne[2]+rz*k+fz*4],q=solid.hit(from,back,7.5);return q?{at:add(q.at,q.n,h),n:q.n}:{at:add(from,C.front,-3.6),n:C.front}}
 const N0=ne,N1=J.head;ctx.neckAxis=t=>add(N0,sub(N1,N0),t)
 ctx.round=(a,y,h=0,solid=ctx.solid)=>{const t=(y-5.89)/(6.97-5.89),c=add([N0[0],Y(y),N0[2]],[N1[0]-N0[0],0,N1[2]-N0[2]],clamp(t,-.3,1)),k=clamp((y-5.75)/.6),fr=unit(SI.lerp(C.front,H.front,k*.7)),ri=unit(cross([0,1,0],fr)),d=add(mul(fr,Math.cos(a)),ri,Math.sin(a)),from=add(c,d,.02);
  // outwards from the axis until the skin or cloth ends
  let t0=0;const[cx,cy,cz]=c,[dx,dy,dz]=d;for(let i=0;i<120;i++){if(solid.at(cx+dx*t0,cy+dy*t0,cz+dz*t0)>.0)break;t0+=.02}const at=add(c,d,t0);return{at:add(at,d,h),n:d}}
 const c=add(J.head,H.up,.42);ctx.skullCentre=c;ctx.skull=(az,el,h=0,solid=ctx.bare)=>{const d=add(add(mul(H.front,Math.cos(az)*Math.cos(el)),H.right,Math.sin(az)*Math.cos(el)),H.up,Math.sin(el)),q=solid.hit(add(c,d,3),mul(d,-1),3);const at=q?q.at:add(c,d,.8);return{at:add(at,d,h),n:d,smooth:q?q.n:d}}}
/* Lay a flat pattern piece on the chest: rows of [x,y] (y standard height) -> cloth following what is under it. lift(r,c) in dm. */
const lay=(ctx,rows,{lift=()=>.03,mat,solid}={})=>grid(rows.map((r,i)=>r.map(([x,y],j)=>ctx.front(x,y,lift(i/(rows.length-1),j/(r.length-1)),solid).at)),{mat})
// Everything worn becomes part of the solid, so that the next layer rests on it.
const wear=(ctx,...ms)=>{for(const m of ms.flat().filter(Boolean)){const n=m.n||SI.meshNormals(m),top=ctx.height?ctx.height(5.86):1e9,S=ctx.solid,is=(p,n)=>({p,n,idx:m.idx,fine:m.fine});
 if(!S.waits(m.p,()=>{const q=is(m.p.slice(),n.slice());return S=>laid(S,...slab(q,top))})){const[p,n1,open,edge,deep]=slab(is(m.p,n),top);S.wrap(p,n1,{open,edge,deep})}}}
/* One cloth as the solid takes it: points, normals, open, edge, deep. */
const slab=(m,top)=>{const n=m.n,N=m.p.length/3,I=m.idx;let P=m.p,Nn=n,R=edges(m);
 // Long triangles get points in between, so that the solid has no holes.
 if(!m.fine){const p=P,T=I.length/3,parts=new Uint8Array(T),K=I.length>600&&SI.quick?.(I.length);let extra=0;if(K){K.open();const o=K.get(T,1);extra=K.x.parts(K.in(p),K.in(I),I.length,o);K.out(o,T,parts)}else for(let t=0;t<T;t++){const a=I[t*3]*3,b=I[t*3+1]*3,c=I[t*3+2]*3,l=(u,v)=>{const x=p[u]-p[v],y=p[u+1]-p[v+1],z=p[u+2]-p[v+2];return x*x+y*y+z*z},s=Math.min(8,Math.ceil(Math.sqrt(Math.max(l(a,b),l(b,c),l(c,a)))/.07));if(s<2)continue;parts[t]=s;extra+=(s+1)*(s+2)/2}
  if(extra){const Q=SI.quick?.(P.length+extra*3);if(Q){const all=N*3+extra*3,put=u=>{const o=Q.get(all);new Float32Array(Q.buffer,o,N*3).set(u.length===N*3?u:u.subarray(0,N*3));return o};Q.open();const a=put(p),b=put(n),c=put(R.out);Q.x.filled(Q.in(I),I.length,N,Q.in(parts),Q.in(R.on),a,b,c);/* they stay where they are: wrap takes them from there */P=Q.f(a,all);Nn=Q.f(b,all);R={...R,out:Q.f(c,all)}}else{const grow=u=>{const o=new Float32Array(N*3+extra*3);o.set(u.length===N*3?u:u.subarray(0,N*3));return o},on=R.on,rim=R.out,P2=grow(p),N2=grow(n),R2=grow(rim);let o=N*3;for(let t=0;t<T;t++){const s=parts[t];if(!s)continue;const A=I[t*3],B=I[t*3+1],C=I[t*3+2],a=A*3,b=B*3,c=C*3,ra=on[A],rb=on[B],rc=on[C],some=ra+rb+rc;for(let q=0;q<=s;q++)for(let w=0;q+w<=s;w++){const x=q/s,y=w/s,z=1-(q+w)/s;for(let k=0;k<3;k++){P2[o+k]=p[a+k]*x+p[b+k]*y+p[c+k]*z;N2[o+k]=n[a+k]*x+n[b+k]*y+n[c+k]*z}if(some&&(!x||ra)&&(!y||rb)&&(!z||rc))for(let k=0;k<3;k++)R2[o+k]=rim[a+k]*x+rim[b+k]*y+rim[c+k]*z;o+=3}}
   P=P2;Nn=N2;R={...R,out:R2}}}}
 // A piece cut out of a larger one still carries all points of that shape, and some garments hand over their form that way. But a dress ends
 // at the neck: points above it (at throat, jaw and ears) are left out, or collars would climb over them.
 let whole=false;{const on=new Uint8Array(N);let left=N;for(let k=0;k<I.length;k++)if(!on[I[k]]){on[I[k]]=1;left--}if(left>N*.2){whole=true;const keep=new Uint8Array(P.length/3).fill(1);let n0=keep.length;for(let i=0;i<N;i++)if(!on[i]&&P[i*3+1]>top){keep[i]=0;n0--}
  if(n0<keep.length){const pick=a=>{const o=new Float32Array(n0*3);let w=0;for(let i=0;i<keep.length;i++)if(keep[i])for(let k=0;k<3;k++)o[w++]=a[i*3+k];return o};Nn=pick(Nn);R={...R,out:pick(R.out)};P=pick(P)}}}
 // A cloth hides what is behind it about as deep as it is wide: a coat front fills the hollow under it, a frill or a tape does not.
 return[P,Nn,true,R.out,R.wide&&!whole?clamp(R.wide*1.2,.05,.45):.45]}
Object.assign(SI,{Solid,solidOf,cut,shell,refine,settle,relax,neighbours,around,edgesOf,rim,frames,lay,wearOn:wear})
}
