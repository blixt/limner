/* The sitter: an anatomical bust built from adjustable shapes (MakeHuman base mesh and targets, CC0).
   SI.figure.load(arrayBuffer) once, then SI.figure.make(spec) -> figure. Units are decimetres, y up, the sitter faces +z before the pose. */
{
const {clamp,mix,smooth,add,sub,mul,dot,cross,len,unit,normals,rotate}=SI
let H,BUF,rest0,faces0,level=[],restFine,uvFine,trisFine,restMid,uvMid,trisMid
// Catmull-Clark: quads -> finer quads, as a table of weights so that each person only costs a multiply.
function refine(quads,N){const Q=SI.quick?.(1);if(Q){/* the same in the kernel (start.c) */const F=quads.length/4,M=F*4;Q.open();const most=8*M+N/* old points in all rows together: 3 M + N at the points, 2 a side and 2 for each of its faces, M in the middles */,q=Q.in(quads),start=Q.get(N+5*F+1),ix=Q.get(most),wt=Q.get(most),add=Q.get(most,8),to=Q.get(4*M),info=Q.get(3);Q.x.finer(q,F,N,start,ix,wt,add,to,info,Q.get(41*F+7*N+6));const[n,m,w]=new Int32Array(Q.buffer,info,3),u=(o,n)=>Q.out(o,n,new Uint32Array(n));return{start:u(start,n+1),ix:u(ix,w),wt:Q.out(wt,w),quads:u(to,m*4),n}}
 const F=quads.length/4,fs=new Int32Array(F+1),fv=new Int32Array(F*4);let M=0;for(let f=0;f<F;f++){for(let k=f*4;k<f*4+4;k++)if(quads[k]!==0xffffffff)fv[M++]=quads[k];fs[f+1]=M}
 // The edges in the order in which the faces name them: a to b as first named, the faces on both sides; and for every corner of a face the edge that starts there (of).
 const a=new Int32Array(M),b=new Int32Array(M),of=new Int32Array(M),head=new Int32Array(N).fill(-1),next=new Int32Array(M),many=new Int32Array(M+1);let E=0;for(let f=0;f<F;f++)for(let c=fs[f];c<fs[f+1];c++){const u=fv[c],v=fv[c+1<fs[f+1]?c+1:fs[f]],lo=u<v?u:v;let e=head[lo];while(e>=0&&!(a[e]===u&&b[e]===v||a[e]===v&&b[e]===u))e=next[e];if(e<0){e=E++;a[e]=u;b[e]=v;next[e]=head[lo];head[lo]=e}of[c]=e;many[e]++}
 // Lists: the faces and the edges at every point, the faces at every edge, in the order of their numbers.
 const lists=(n,each)=>{const at=new Int32Array(n+1);each(i=>at[i+1]++);for(let i=0;i<n;i++)at[i+1]+=at[i];const to=new Int32Array(at[n]),w=at.slice();each((i,v)=>{to[w[i]++]=v});return[at,to]},byFace=g=>{for(let f=0;f<F;f++)for(let c=fs[f];c<fs[f+1];c++)g(c,f)}
 const[va,vf]=lists(N,put=>byFace((c,f)=>put(fv[c],f))),[wa,ve]=lists(N,put=>{for(let e=0;e<E;e++){put(a[e],e);put(b[e],e)}}),[ea,ef]=lists(E,put=>byFace((c,f)=>put(of[c],f)))
 // A row says of which points of the coarse net a new point is made, and with which share of each; a point that is named again adds to its share.
 const n=N+E+F,start=new Uint32Array(n+1),ix=new Uint32Array(9*M+6*E+N),wt=new Float64Array(ix.length),slot=new Int32Array(N).fill(-1);let w=0,r=0,from=0;const put=(i,k)=>{const o=slot[i];if(o>=from&&ix[o]===i)wt[o]+=k;else{slot[i]=w;ix[w]=i;wt[w++]=k}},end=()=>{start[++r]=from=w}
 for(let v=0;v<N;v++){const m=va[v+1]-va[v];let rim=0;for(let k=wa[v];k<wa[v+1];k++)if(many[ve[k]]<2)rim++;if(!m)put(v,1);else if(rim){put(v,.75);for(let k=wa[v];k<wa[v+1];k++){const e=ve[k];if(many[e]<2)put(a[e]===v?b[e]:a[e],.25/rim)}}else{for(let k=va[v];k<va[v+1];k++){const f=vf[k],l=fs[f+1]-fs[f];for(let c=fs[f];c<fs[f+1];c++)put(fv[c],1/(m*m*l))}for(let k=wa[v];k<wa[v+1];k++){put(a[ve[k]],1/(m*m));put(b[ve[k]],1/(m*m))}put(v,(m-3)/m)}end()}
 for(let e=0;e<E;e++){if(many[e]<2){put(a[e],.5);put(b[e],.5)}else{put(a[e],.25);put(b[e],.25);for(let k=ea[e];k<ea[e+1];k++){const f=ef[k],l=fs[f+1]-fs[f];for(let c=fs[f];c<fs[f+1];c++)put(fv[c],.25/l)}}end()}
 for(let f=0;f<F;f++){for(let c=fs[f];c<fs[f+1];c++)put(fv[c],1/(fs[f+1]-fs[f]));end()}
 const out=new Uint32Array(M*4);for(let f=0,o=0;f<F;f++)for(let c=fs[f];c<fs[f+1];c++){out[o++]=fv[c];out[o++]=N+of[c];out[o++]=N+E+f;out[o++]=N+of[c>fs[f]?c-1:fs[f+1]-1]}
 return{start,ix:ix.slice(0,w),wt:Float32Array.from(wt.subarray(0,w)),quads:out,n}}
const apply=(s,a,d=3)=>{const{n,start,ix,wt}=s,o=new Float32Array(n*d),f=Math.fround;if(d===3){const K=SI.kernel?.();if(K){const[S,I,W]=s.pin??=K.pin([Uint32Array,start],[Uint32Array,ix],[Float32Array,wt]),[A,O]=K.put([Float32Array,a],[Float32Array,n*3]);K.spread(n,S,I,W,A.byteOffset,O.byteOffset);o.set(O);return o}for(let i=0,k=0,t=0;i<n;i++,t+=3){let x=f(0),y=f(0),z=f(0);for(const e=start[i+1];k<e;k++){const j=ix[k]*3,w=wt[k];x=f(x+a[j]*w);y=f(y+a[j+1]*w);z=f(z+a[j+2]*w)}o[t]=x;o[t+1]=y;o[t+2]=z}return o}
 for(let i=0;i<n;i++)for(let k=start[i];k<start[i+1];k++){const j=ix[k]*d,w=wt[k];for(let q=0;q<d;q++)o[i*d+q]+=a[j+q]*w}return o}
function load(buffer){views.clear();places.clear();low=null;lowIx.clear();const n=new DataView(buffer).getUint32(0,true);H=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,n)));BUF=[buffer,4+n];rest0=new Float32Array(buffer.slice(4+n+H.position,4+n+H.position+H.vertices*12))
 const q=new Uint16Array(buffer.slice(4+n+H.quads,4+n+H.quads+H.faces*8)),quads=new Uint32Array(q.length);for(let i=0;i<q.length;i++)quads[i]=q[i]===65535?0xffffffff:q[i]
 faces0=q;const one=refine(quads,H.body),two=refine(one.quads,one.n);level=[one,two];const u=new Float32Array(buffer.slice(4+n+H.uv,4+n+H.uv+H.vertices*8));restFine=apply(two,apply(one,rest0));uvFine=apply(two,apply(one,u,2),2);const Q=two.quads,split=Q=>{const t=new Uint32Array(Q.length/4*6);for(let q=0,o=0;q<Q.length;q+=4){t[o++]=Q[q];t[o++]=Q[q+1];t[o++]=Q[q+2];t[o++]=Q[q];t[o++]=Q[q+2];t[o++]=Q[q+3]}return t};trisFine=split(Q);restMid=apply(one,rest0);uvMid=apply(one,u,2);trisMid=split(one.quads)}
/* The body from the hips to above the ankles and the forearms to the wrist (tools/build-figure-low.py): only a sitter whose chest is bare has them (SI.bareChest), as fig.long, one net with trunk and arms. Its points stand behind all those of
   the bust in P; pick takes out the ones that are skin. The bust itself stays what it is for everybody: clothes are cut from it, and it ends where it always did. */
let low=null;const lowIx=new Map(),lowKit=()=>{if(low!==null)return low;const L=H.low;if(!L)return low=false;const[b,o]=BUF,N=H.vertices,B=H.body,rest=new Float32Array((N+L.vertices)*3);rest.set(rest0);rest.set(new Float32Array(b.slice(o+L.position,o+L.position+L.vertices*12)),N*3)
 const q0=new Uint16Array(b.slice(o+H.quads,o+H.quads+H.faces*8)),q1=new Uint16Array(b.slice(o+L.quads,o+L.quads+L.faces*8)),quads=new Uint32Array(q0.length+q1.length);let M=0;for(const v of q1)if(v!==65535&&v>=N)M=Math.max(M,v+1-N);q0.forEach((v,i)=>quads[i]=v===65535?0xffffffff:v);q1.forEach((v,i)=>quads[q0.length+i]=v===65535?0xffffffff:v<N?v:v-N+B)
 const pick=P=>{const a=new Float32Array((B+M)*3);a.set(P.subarray(0,B*3));a.set(P.subarray(N*3,(N+M)*3),B*3);return a},one=refine(quads,B+M),two=refine(one.quads,one.n),flat=r=>{const u=new Float32Array(r.length/3*2);for(let i=0,k=0;i<r.length;i+=3){u[k++]=r[i];u[k++]=r[i+1]}return u},restMid=apply(one,pick(rest)),restFine=apply(two,restMid),tris=Q=>{const t=new Uint32Array(Q.length/4*6);for(let q=0,o=0;q<Q.length;q+=4){t[o++]=Q[q];t[o++]=Q[q+1];t[o++]=Q[q+2];t[o++]=Q[q];t[o++]=Q[q+2];t[o++]=Q[q+3]}return t}
 /* the hands are pieces of their own, with nails and the colours of a palm; they lie on this same net, edge to edge (hand.js). Nobody sees his feet */const hands=SI.hand?.net?.({faces:quads,level:[one,two]})||null,off=hands?hands.gone:new Uint8Array(two.quads.length/4);for(let f=0;f<quads.length/4;f++){let y=9;for(let k=f*4;k<f*4+4;k++){const v=quads[k];if(v!==0xffffffff)y=Math.min(y,v<B?rest[v*3+1]:rest[(v-B+N)*3+1])}if(y<-6.7)for(let k=0;k<16;k++)off[f*16+k]=1}
 /* the coarse net by itself, as pick gives it; and where a point of the bust, refined twice, lies on this one */const cage={rest:pick(rest),faces:quads},bust=new Uint32Array(level[1].n);for(let i=0,a=level[1].quads,b=two.quads;i<a.length;i++)bust[a[i]]=b[i];
 return low={cage,bust,rest,faces:Uint16Array.from([...q0,...q1]),pick,level:[one,two],mid:{rest:restMid,uv:flat(restMid),idx:tris(one.quads.filter((_,i)=>{const f=(i>>2)*4;return!(off[f]&&off[f+1]&&off[f+2]&&off[f+3])})),whole:tris(one.quads)},fine:{rest:restFine,uv:flat(restFine),idx:tris(two.quads.filter((_,i)=>!off[i>>2])),whole:tris(two.quads)},joints:L.joints,faces4:quads,hands}}
/* A shape for the points of the lower body: from the file, or worked out from their place (MADE). */
const lowShape=name=>{if(PART[name])return null/* it is all in the face */;let t=lowIx.get(name);if(t!==undefined)return t;const K=lowKit(),q=H.low.targets[name],o=BUF[1],N=H.vertices;if(q){const view=(T,at,n)=>at%2?new T(BUF[0].slice(at,at+n*2)):new T(BUF[0],at,n);t=[view(Uint16Array,o+q[1],q[0]),view(Int16Array,o+q[2],q[0]*3)]}else if(H.targets[name]||!made_(name))t=null;else{const ix=[],d=[];for(let i=N;i<K.rest.length/3;i++){const x=K.rest[i*3],s=x<0?-1:1,v=made_(name)(Math.abs(x),K.rest[i*3+1],K.rest[i*3+2]);if(Math.abs(v[0])+Math.abs(v[1])+Math.abs(v[2])<2e-5)continue;ix.push(i);d.push(v[0]*1000*(ONEWAY.has(name)?1:s),v[1]*1000,v[2]*1000)}t=ix.length?[ix,d]:null}lowIx.set(name,t);return t}
// The shapes are read where they lie in the file. What a point of the standard head is called (near) is the same for every sitter, so answers are kept.
/* The kit's square, long, pear and diamond heads are boxes and onions above the temples. A face has these forms, a braincase hardly: there only this much of them is left. */
const ROOF={'head-square':.25,'head-rectangular':.25,'head-triangular':.25,'head-diamond':.25,'head-invertedtriangular':.6,'head-oval':.7},views=new Map(),places=new Map(),target=name=>{let v=views.get(name);if(v)return v;const t=H.targets[name];if(!t)return null;const o=BUF[1],view=(T,at,n)=>at%2?new T(BUF[0].slice(at,at+n*2)):new T(BUF[0],at,n);v=[view(Uint16Array,o+t[1],t[0]),view(Int16Array,o+t[2],t[0]*3)];const q=ROOF[name];if(q){const d=Float32Array.from(v[1]);for(let i=0;i<v[0].length;i++){const w=mix(1,q,smooth(7.50,7.95,rest0[v[0][i]*3+1]));d[i*3]*=w;d[i*3+1]*=w;d[i*3+2]*=w}v[1]=d}views.set(name,v);return v}
const placeOf=q=>{const k=q[0]+','+q[1]+','+q[2];let b=places.get(k);if(b!==undefined)return b;const[x,y,z]=q,R=restFine;let d=1e9;b=0;for(let i=0;i<R.length;i+=3){const u=R[i]-x,v=R[i+1]-y,w=R[i+2]-z,e=u*u+v*v+w*w;if(e<d){d=e;b=i}}if(places.size>5000)places.clear();places.set(k,b);return b}
/* Shapes the base figure has no targets for, worked out from the place of a point on the standard head and trunk: builds, carriage, ears and noses of every kind. Each is written for the left side
   ([x,y,z] -> how far the point moves, in dm, at 1), mirrored for the right, and mixed like any other target; 'l-' and 'r-' in front of a name in SIDED mean one side only. -1 is the opposite. */
/* where the red of the lips ends on the standard head, above and below (face.js: LIP_TOP, LIP_LOW) */
const RED=[[[0,6.684],[.03,6.688],[.065,6.700],[.095,6.702],[.15,6.686],[.20,6.655],[.235,6.625],[.262,6.609]],[[0,6.498],[.06,6.500],[.11,6.509],[.15,6.521],[.19,6.543],[.22,6.566],[.243,6.588],[.264,6.607]]],span_=(K,x)=>{let i=1;while(i<K.length-1&&K[i][0]<x)i++;const[a,b]=[K[i-1],K[i]];return a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])))}
const bell=d=>Math.exp(-d*d),off3=(p,c,rx,ry=rx,rz=rx)=>Math.hypot((p[0]-c[0])/rx,(p[1]-c[1])/ry,(p[2]-c[2])/rz)
// 1 on the arm as it stands out in the modelling pose, 0 on the trunk; 1 at the shoulder's tip, 0 at the neck.
const armOf=(x,y)=>smooth(0,.40,x-1.38-Math.max(0,4.6-y)*.62),tipOf=x=>smooth(.32,1.62,x),earOf=(x,y,z)=>smooth(.675,.735,x)*smooth(6.76,6.84,y)*smooth(7.42,7.34,y)*smooth(.26,.34,z)*smooth(.74,.62,z)
const blunt=(y,z)=>smooth(6.38,6.22,y)*smooth(.95,1.2,z)/* the chin itself keeps its breadth when the jaw beside it narrows */
/* What the base figure lacks beside people as they stand (the outlines of 100 photographed from the front, Face Research Lab London Set, CC BY 4.0; the army's callipers say the same: eyes 190 mm over the tips of the shoulders): a man's neck is 15 mm shorter and the muscle from nape to shoulder rises beside it, a woman's neck is broader. */
const stands=(age,fem)=>{const g=smooth(13,20,age),m=g*(1-fem),f=g*fem;return[['neck-scale-vert-decr',.5*m],['neck-strong',.95*m],['neck-scale-horiz-incr',.40*f]].filter(q=>q[1]>.01)}
const MADE={
 // Trunk. Wide: the shoulder blades and arms move out, the waist less.
 'shoulder-width':(x,y)=>{const a=armOf(x,y);return[.35*Math.max(a,tipOf(x)*mix(.40,1,smooth(2.8,4.7,y))*smooth(6.05,5.70,y)),0,0]},
 // The same towards narrow: the chest goes along all the way down, or the arms would sink into it. (Less far than towards broad: the two joints of grown people of one height seldom stand a seventh closer than usual, and the neck stays as it is.)
 'shoulder-width<':(x,y)=>[.28*Math.max(armOf(x,y),smooth(.45,1.55,x)*smooth(6.05,5.70,y)),0,0],
 // Sloping: the line from the neck to the arm falls more steeply.
 'shoulder-slope':(x,y)=>[-.05*armOf(x,y),-.34*Math.max(armOf(x,y),clamp((x-.42)/1.2)*smooth(4.0,5.0,y))*smooth(6.10,5.80,y),0],
 'shoulder-forward':(x,y)=>[-.07*tipOf(x),-.02*tipOf(x),.34*Math.max(armOf(x,y),smooth(.55,1.6,x))*smooth(3.2,4.6,y+armOf(x,y)*2)*smooth(6.0,5.7,y)],
 /* One curve from the loins to the skull, highest at the lower tips of the shoulder blades (T7 or T8): ribs and shoulders lean forward over the belly, the front falls in, and the neck goes on from there. */
 'back-round':(x,y,z)=>{const a=armOf(x,y),h=smooth(5.25,6.50,y),t=Math.max(a,smooth(3.7,5.6,y)),b=(1-a)*bell((y-4.45)/(y>4.45?1.0:1.35))*smooth(.50,-.20,z)*smooth(1.75,.45,x);return[0,-.17*h-.05*b-.06*t-.05*t*(1-h)*(z-.1),.30*h+.30*t-.36*b]},
 'neck-forward':(x,y,z)=>{const h=smooth(5.45,6.55,y+.30*smooth(.3,-.3,z));return[0,-.07*h,.40*h]},
 // The body beside the head: + a larger one. The head keeps its size, the neck passes from one to the other.
 'body-size':(x,y,z)=>{const w=.18*smooth(6.35,5.75,y);return[x*w,(Math.max(y,2.2)-5.95)*w,(z-.25)*w]},
 'neck-larynx':(x,y,z)=>{const w=bell(x/.115)*bell((y-5.80)/(y>5.80?.085:.15))*smooth(.45,.75,z);return[0,.015*w,.105*w]},
 'neck-throat':(x,y,z)=>{const w=bell(x/.38)*bell((y-5.74)/.27)*smooth(.30,.72,z);return[x*.30*w,-.03*w,.25*w]},
 /* What the weight of the base figure leaves out: it hardly touches the head. Full: the cheeks go down over the jaw, the hollow under the chin fills. (Neck, trunk and arms: figure-body.js.)
    Spare: hollow cheeks and temples. The lids and the eyes stay where they are. */
 'flesh-full':(x,y,z)=>{const neck=bell((y-6.05)/.46)*smooth(.08,.45,x)*smooth(1.35,.8,x),jowl=bell(off3([x,y,z],[.52,6.50,.90],.30,.44,.62)),side=bell(off3([x,y,z],[.66,7.02,.62],.30,.46,.70))*smooth(.34,.54,x)/* one oval: the side of the face fills from temple to cheek, the corner of the jaw comes in, or fat hangs in two pouches wider than the skull */,corner=bell(off3([x,y,z],[.62,6.44,.72],.34,.36,.62)),sub=bell(off3([x,y,z],[0,6.05,.98],.56,.25,.46)),nape=bell((y-6.30)/.28)*smooth(.10,-.25,z)*smooth(.7,.3,x),ch=bell(off3([x,y,z],[.40,6.72,1.22],.20,.24,.4));
  return[.06*neck*(1-.55*jowl)+.03*jowl+.04*side-.02*corner+.012*ch,-.02*jowl-.14*sub,.04*neck*smooth(.1,.7,z)+.06*jowl+.34*sub+.055*ch-.17*nape]},
 'flesh-spare':(x,y,z)=>{const neck=bell((y-5.98)/.34)*smooth(.16,.42,x)*smooth(1.1,.7,x),hol=bell(off3([x,y,z],[.50,6.78,1.02],.17,.26,.42)),tem=bell(off3([x,y,z],[.64,7.52,.98],.14,.20,.28)),eye=smooth(.21,.30,Math.hypot(x-.31,y-7.28)),sock=bell(off3([x,y,z],[.32,7.16,1.36],.20,.12,.3))*eye,jaw=bell(off3([x,y,z],[.42,6.22,.95],.26,.14,.42));
  return[-.02*neck-.012*hol-.010*tem-.006*jaw,.007*jaw,-.008*hol-.004*tem-.022*sock-.01*neck*smooth(.2,.7,z)]},
 // Strong: the muscle from nape to shoulder rises, the neck broadens towards its base.
 'neck-strong':(x,y,z)=>{const t=bell((x-.78)/.46)*bell((y-5.72)/.30)*smooth(1.0,.4,z),n=bell((y-5.95)/.40)*smooth(.16,.42,x)*smooth(1.1,.7,x);return[.10*n,.20*t,-.03*t+.05*n*smooth(.2,.7,z)]},
 // Jaw and skull.
 'jaw-width':(x,y,z)=>{const w=bell((y-6.52)/.24)*smooth(.26,.52,x)*smooth(-.05,.35,z)*smooth(1.35,1.0,z)*smooth(5.95,6.20,y);return[.115*w,0,0]},
 'jaw-angle':(x,y,z)=>{const w=bell(off3([x,y,z],[.56,6.48,.62],.16,.16,.26));return[.035*w,-.10*w,-.03*w]},
 /* The front of the jaw draws in towards the chin, and beside the chin there is no corner. It holds under the mouth only: from the eyes to the corner of the jaw a face keeps nearly all of its breadth (mean outline in shares of the breadth at the eyes: .91 half way to the chin,
    .76 at the lower lip, .62 a fifth above the chin, .43 a tenth above it); drawn in higher up, with wide cheek bones over it, it is a wedge. */
 'jaw-taper':(x,y,z)=>{const w=smooth(6.70,6.22,y)*mix(.26,1,smooth(.66,1.18,z))*smooth(5.88,6.12,y+.22*smooth(1.0,.4,z))*smooth(.30,.60,z)*(1-.50*blunt(y,z));return[-.33*Math.max(0,x-.05)*w,.030*w*bell(Math.hypot((x-.30)/.13,(z-1.22)/.2)),0]},
 // The ear lies at the head: what stands off comes in, most at the rim.
 'ear-close':(x,y,z)=>{const w=earOf(x,y,z);return[-.36*Math.max(0,x-.700)*w,0,-.05*Math.max(0,x-.70)*w]},
 'skull-crown':(x,y,z)=>{const w=smooth(7.75,8.45,y);return[0,.26*w,0]},
 'skull-point':(x,y,z)=>{const w=smooth(7.60,8.40,y);return[-.26*w*x,.10*w*bell(Math.hypot(x,z-.25)/.55),-.22*w*(z-.25)]},
 'forehead-round':(x,y,z)=>{const w=bell(off3([x,y,z],[0,7.80,1.22],.52,.25,.50));return[.02*x*w,.015*w,.115*w]},
 'skull-back-high':(x,y,z)=>{const w=smooth(.45,-.35,z);return[0,.05*w*smooth(7.2,8.0,y),-.20*w*bell((y-7.85)/.42)+.12*w*bell((y-7.05)/.36)]},
 // Nose: only what stands out from the cheeks moves.
 'nose-bulb':(x,y,z)=>{const c=[0,6.945,1.53],r=off3([x,y,z],c,1),w=smooth(.27,.11,r)*smooth(1.40,1.52,z);return[x/(r||1)*.062*w,(y-c[1])/(r||1)*.045*w,Math.max(0,z-c[2])/(r||1)*.055*w]},
 'nose-crook':(x,y,z)=>{const w=smooth(.17,.05,x)*smooth(1.30,1.44,z);return[w*(.052*bell((y-7.10)/.085)-.036*bell((y-6.93)/.085)),0,0]},
 'nose-lean':(x,y,z)=>{const w=smooth(.24,.10,x)*smooth(1.26,1.46,z);return[.085*w*smooth(7.30,6.90,y)*smooth(6.78,6.86,y),0,0]},
 'nose-saddle':(x,y,z)=>{const w=smooth(.17,.03,x)*bell((y-7.15)/(y>7.15?.16:.105))*smooth(1.25,1.42,z);return[0,0,-.075*w]},
 // Ears.
 'ear-lobe-long':(x,y,z)=>{const w=earOf(x,y+.05,z)*smooth(7.00,6.86,y);return[0,-.17*w,0]},
 'ear-lobe-joined':(x,y,z)=>{const w=earOf(x,y+.06,z)*smooth(7.00,6.88,y);return[-.045*w,.050*w*smooth(.52,.44,z)+.012*w,.030*w]},
 'ear-tubercle':(x,y,z)=>{const w=bell(off3([x,y,z],[.875,7.225,.375],.030,.036,.034));return[.030*w,.008*w,-.062*w]},
 'ear-lumps':(x,y,z)=>{const e=earOf(x,y,z),inner=bell(off3([x,y,z],[.745,7.15,.53],.075,.115,.085)),rim=smooth(.80,.84,x),a=Math.sin(y*27+z*9),b=Math.sin(y*19-z*21+1.1);return[e*(.066*inner+rim*(.022*a-.006)),e*(-.026*rim*b-.014*inner),e*(rim*(.030+.034*b)+.018*inner)]},
 // Missing: a low trace of skin is left where the ear would be.
 'ear-gone':(x,y,z)=>{const e=earOf(x,y,z);return[(.700-x)*.945*e,(7.05-y)*.36*e,(.55-z)*.40*e]},
 // Folded: the free part of the rim turns outwards and down about a line through the upper third.
 'ear-fold':(x,y,z)=>{const e=earOf(x,y,z)*smooth(.765,.815,x),a=2.6*smooth(7.17,7.29,y)*e,hx=.835,hy=7.20,u=x-hx,v=y-hy;return[hx+u*Math.cos(a)+v*Math.sin(a)-x,hy-u*Math.sin(a)+v*Math.cos(a)-y,.045*smooth(7.2,7.35,y)*e]},
 // One half of the face without strength: brow, lower lid, cheek and corner of the mouth hang.
 'face-droop':(x,y,z)=>{const f=smooth(.75,1.15,z)*smooth(.03,.20,x),m=bell(off3([x,y,z],[.25,6.61,1.40],.17,.13,.4)),c=bell(off3([x,y,z],[.40,6.80,1.2],.20,.24,.5)),b=bell(off3([x,y,z],[.36,7.50,1.4],.26,.13,.5));return[f*(-.018*m+.006*c),f*(-.062*m-.040*c-.050*b),f*(-.020*c)]},
 /* What growing up and growing old do to a head beyond the shapes of the kit, measured on 16 real children and 16 real old people (docs/compared/heads-2.md).
    Taper: below the ears the face narrows towards the chin (- broadens). Low and apple: the full cheek of a child beside the mouth and under the eye. */
 'face-taper':(x,y,z)=>{const w=smooth(6.84,6.34,y)*smooth(5.95,6.2,y+.3*smooth(.9,.2,z))*smooth(.02,.45,z)*smooth(1.0,.74,x)*(1-.60*blunt(y,z));return[-.17*x*w,0,0]},
 'cheek-low':(x,y,z)=>{const w=bell(off3([x,y,z],[.40,6.70,1.12],.19,.19,.36));return[.035*w,-.012*w,.045*w]},
 'cheek-apple':(x,y,z)=>{const w=bell(off3([x,y,z],[.35,6.97,1.28],.17,.13,.35))*smooth(7.24,7.12,y);return[.012*w,0,.036*w]},
 'eyes-apart':(x,y,z)=>[.05*smooth(.36,.15,Math.hypot(x-.31,(y-7.29)*.9))*smooth(.85,1.05,z),0,0],
 /* How full the lips of West Africa are beside those of the north: 10.3, 11.3, 9.8, 5.8 mm of red above (in the middle and at an eighth, a quarter and three eighths of the width) against 6.0, 6.6, 5.3, 3.0; below 13.8, 14.1, 12.6, 8.5 against 9.8, 9.9, 8.2, 4.9. Measured on photographs of a hundred people. */
 'lips-full':(x,y,z)=>{const a=Math.abs(x);if(a>.32||y<6.36||y>6.80||z<1.24)return[0,0,0];const wide=smooth(.262,.15,a)*(1-.12*smooth(.1,0,a)),top=span_(RED[0],a),low=span_(RED[1],a),k=y>6.609?(y<top?(y-6.609)/Math.max(.004,top-6.609):smooth(6.80,top,y)):y>low?(6.609-y)/Math.max(.004,6.609-low):smooth(6.36,low,y);return[0,(y>6.609?.030:-.022)*wide*k,.026*wide*smooth(0,.7,k)]},
 /* At 1 the mouth is 4 mm narrower: 45 and 50 mm in young Chinese women and men, 48 and 51 in 1,693 of European descent (3D photographs); without it the mean head has 50 and 54. */
 'mouth-narrow':(x,y,z)=>{const w=smooth(.52,.26,x)*bell((y-6.60)/.15)*smooth(1.0,1.25,z);return[-.020*w*Math.min(1,x/.262),0,0]},
 'lips-forward':(x,y,z)=>{const w=bell(off3([x,y,z],[0,6.625,1.52],.17,.095,.34));return[0,0,.036*w]},
 /* Skull: the temple sinks in, the edge of the brow and the cheek bone stand out, the cheek under it is hollow. Jowl: the cheek hangs over the jaw, with a dent beside the chin. Dewlap: loose skin from the chin to the pit of the neck, with two cords in it.
    Droop: the tip of the nose sinks and its wings broaden. Sunken: lips drawn in over lost teeth, the chin coming up to them. Hood: the skin under the brow comes down, most towards the ear. */
 'age-skull':(x,y,z)=>{const p=[x,y,z],t=bell(off3(p,[.65,7.58,.95],.15,.24,.32)),r=bell(off3(p,[.30,7.475,1.42],.26,.060,.34)),b=bell(off3(p,[.53,7.06,1.12],.13,.085,.35)),h=bell(off3(p,[.50,6.77,1.05],.16,.19,.36)),s=bell(off3(p,[.30,7.385,1.38],.19,.040,.28));return[-.060*t+.014*b-.045*h,-.008*r,-.030*t+.034*r+.012*b-.050*h-.026*s]},
 'age-jowl':(x,y,z)=>{const p=[x,y,z],j=bell(off3(p,[.45,6.43,1.04],.16,.14,.36)),d=bell(off3(p,[.285,6.33,1.28],.095,.13,.28));return[.030*j-.016*d,-.050*j+.020*d,.030*j-.020*d]},
 'age-dewlap':(x,y,z)=>{const w=smooth(5.36,5.62,y)*smooth(6.26,6.02,y)*smooth(.50,.92,z),m=bell(x/.17),c=bell((x-.13)/.042);return[0,-.030*w*m,w*(.115*m+.040*c-.018*bell(x/.05))]},
 'age-droop':(x,y,z)=>{const t=bell(off3([x,y,z],[0,6.93,1.66],.11,.10,.17)),w=bell(off3([x,y,z],[.145,6.90,1.50],.060,.070,.15));return[.018*w,-.050*t,.008*t]},
 'age-sunken':(x,y,z)=>{const m=bell(Math.hypot(x/.25,(y-6.615)/.14))*smooth(1.0,1.25,z),c=bell(off3([x,y,z],[0,6.27,1.48],.17,.11,.32));return[0,.030*c-.010*m*Math.sign(y-6.61),-.055*m+.030*c]},
 'age-hood':(x,y,z)=>{const w=bell(off3([x,y,z],[.40,7.40,1.30],.16,.060,.34));return[.006*w,-.046*w,.012*w]},
 /* What the skulls of one people have beside those of another, and the kit has no shape for (tools/looks/skull.cjs measures them on every look). At 1: skull-wide 12 mm more breadth above the ears, cheek-wide 11 mm more at the arches of the cheek bones
    (the ears go along), cheek-front the bone under the eye 6 mm further forward, face-flat the outer rims of the eyes 5 mm forward.
    head-slope: the crown of the high-born Maya, shaped with boards in the cradle: brow and nose one line that leans back some 38 degrees, the skull long and high behind. */
 'skull-wide':(x,y,z)=>{const w=Math.max(smooth(7.16,7.60,y)*mix(1,.62,smooth(1.0,1.40,z)),.62*smooth(6.55,7.05,y)*smooth(.34,.12,z));return[.084*x*w,0,0]},
 'cheek-wide':(x,y,z)=>{const w=bell((y-7.05)/(y>7.05?.34:.33))*smooth(.28,.64,x)*smooth(-.05,.40,z)*smooth(1.46,1.16,z);return[.056*Math.max(w,earOf(x,y,z)),0,0]},
 'cheek-front':(x,y,z)=>{const w=bell(off3([x,y,z],[.50,7.01,1.26],.17,.15,.40))*smooth(7.25,7.13,y);return[.016*w,-.004*w,.062*w]},
 'face-flat':(x,y,z)=>{const w=bell((y-7.42)/.24)*smooth(.80,1.05,z);return[.010*w*smooth(.35,.6,x),0,w*.052*smooth(.20,.56,x)]},
 'head-slope':(x,y,z)=>{const t=Math.max(0,y-7.26),q=t*t/(t+.30),b=bell(off3([x,y,z],[0,7.31,1.5],.12,.20,.40));return[-.06*x*q,.20*q*smooth(1.30,.30,z),-.74*q*mix(.62,1,smooth(.0,1.2,z))+.085*b]},
 // One corner of the mouth a little higher and further out: half a smile.
 'mouth-lift':(x,y,z)=>{const w=bell(off3([x,y,z],[.255,6.612,1.36],.105,.085,.30))*smooth(.02,.14,x);return[.020*w,.048*w,-.008*w]},
 /* What a smile does and the kit's own shape for it leaves out (that one lifts the corners by 4 mm and hardly more). On scans of faces the corner travels 9 mm in the faintest and 16 in the broadest smile, on its way as far outwards as back round the teeth, and up by a third of it
    (Binghamton scans, four strengths; 7 to 22 mm in other studies). So at 1, together with the kit's shape: 7 mm outwards, 8 up, 7 back. The lips are stretched for it: they grow thinner and lie flatter on the teeth. */
 'x-mouth-smile':(x,y,z)=>{const r=Math.min(1,x/.262),ex=Math.max(0,x-.255)/.19,ey=(y>6.607?Math.max(0,y-6.665)/.115:Math.max(0,6.55-y)/.135),w=bell(Math.hypot(ex,ey))*smooth(.80,1.0,z),lip=bell((y-6.605)/.062)*smooth(1.25,1.4,z);return w<.004?[0,0,0]:[.062*r*w,w*(.036*r*r-.15*(y-6.607)*lip),-w*(.058*r*r+.012*(1-r*r)*lip)]},
 // The cheeks as they rise in a smile.
 'cheek-smile':(x,y,z)=>{const w=bell(off3([x,y,z],[.40,6.93,1.25],.16,.13,.35));return[.018*w,.045*w,.050*w]},
 // The ring muscle of the eye pushes the cheek up against the lower lid: what tells a smile that is meant from one that is made.
 'lower-lid-rise':(x,y,z)=>{const w=bell(off3([x,y,z],[.325,7.105,1.34],.155,.083,.32));return[0,.021*w,.009*w]},
 'cheek-raise':(x,y,z)=>{const w=bell(off3([x,y,z],[.37,7.05,1.28],.20,.105,.35))*smooth(7.27,7.15,y);return[.004*w,.060*w,.034*w]}}
const SIDED=new Set(['jaw-width','jaw-angle','ear-close','ear-lobe-long','ear-lobe-joined','ear-tubercle','ear-lumps','ear-gone','ear-fold','face-droop','cheek-smile','cheek-raise','lower-lid-rise','mouth-lift','x-lip-lift']),ONEWAY=new Set(['nose-crook','nose-lean'])/* + to the sitter's left */
/* Part of a shape of the kit: [its name, how much of it at a place].
   The lip alone goes up, off the teeth, as in a smile; the kit's own shape lifts the wings of the nose still more than the lip, and that is a snarl. */
const PART={'x-lip-lift':['x-mouth-elevation',(x,y)=>mix(.10,1,smooth(6.85,6.665,y))*(1-.22*bell(x/.075))]}
const MORE=()=>SI.flesh?.MADE||{}/* figure-body.js has the trunk's own */,made_=n=>MADE[n]||MORE()[n]||PART[n],madeIx=new Map(),made=name=>{const side=/^[lr]-/.test(name)&&SIDED.has(name.slice(2))?name[0]:'',id=side?name.slice(2):name,f=made_(id);if(!f)return null;let t=madeIx.get(name);if(t)return t;const ix=[],d=[];if(PART[id]){const[from,w]=PART[id],[jx,e]=target(from);for(let k=0;k<jx.length;k++){const i=jx[k]*3;if(side&&(side==='l')!==(rest0[i]>0))continue;const v=w(Math.abs(rest0[i]),rest0[i+1],rest0[i+2]);ix.push(jx[k]);d.push(e[k*3]*v,e[k*3+1]*v,e[k*3+2]*v)}madeIx.set(name,t=[ix,d]);return t}for(let i=0;i<H.vertices;i++){const x=rest0[i*3],s=x<0?-1:1;if(side&&(side==='l')!==(x>0))continue;const v=f(Math.abs(x),rest0[i*3+1],rest0[i*3+2]);if(Math.abs(v[0])+Math.abs(v[1])+Math.abs(v[2])<2e-5)continue;ix.push(i);d.push(v[0]*1000*(ONEWAY.has(id)?1:s),v[1]*1000,v[2]*1000)}madeIx.set(name,t=[ix,d]);return t}
const known=n=>H.targets[n]||made_(n)||/^[lr]-/.test(n)&&SIDED.has(n.slice(2))
/* spec: {female 0..1, age years, weight 0..1 (.5 average; -.1 and 1.3 are the ends of world/shapes.cjs), muscle 0..1, shapes:{'nose-hump-incr':.4,'mouth-angles':-.3 (signed: -decr/down/in/backward/concave/compress, +incr/up/out/forward/convex)}, 
          bones:[a,b,c] shares of MakeHuman's three base heads (default the third), bust -1..1 (grown women: the even curve of the dress, smaller or fuller),
          pose:{turn: torso yaw, yaw: head yaw on top of it, pitch, roll} in radians, gaze:[x,y] in radians off the viewer}
   A name without l-/r- moves both sides. */
const PAIRS=[['r','l'],['decr','incr'],['down','up'],['in','out'],['backward','forward'],['concave','convex'],['compress','uncompress']]
function shapes(list){const out=[];for(const[k,v]of Object.entries(list||{})){if(!v)continue;const names=[k,'l-'+k,'r-'+k];let hit=false;for(const n of names){if(n===k?known(n):H.targets[n]){out.push([n,v]);if(n==='x-mouth-corner-puller'&&v>0)out.push(['x-mouth-smile',v]);hit=true;continue}for(const[a,b]of PAIRS){const t=n+'-'+(v<0?a:b);if(H.targets[t]){out.push([t,Math.abs(v)]);hit=true;break}}}if(!hit)throw Error('No such shape: '+k)}return out}
const tri=(v,names)=>v<.5?[[names[0],1-2*v],[names[1],2*v]]:[[names[1],2-2*v],[names[2],2*v-1]]
/* How a sitter {pose, neck, head: where those joints are before he is posed} turns: how far a place goes along with the head, 0..1; the head by that share; the whole body on its stool. */
const follows=({neck:N,head:H},q)=>smooth(N[1]-.10,mix(N[1],H[1],.66),q[1]+.42*(q[2]-N[2])),nod=({pose,neck:N,head:H},q,w)=>{if(w>0){q=rotate(q,[0,1,0],pose.yaw*w,[N[0],0,mix(N[2],H[2],.5)]);const o=add(N,sub(H,N),.45),c=Math.cos(pose.yaw),z=Math.sin(pose.yaw);q=rotate(q,[c,0,-z],pose.pitch*w,o);q=rotate(q,[z,0,c],pose.roll*w,o)}return q},sway=({pose},q)=>rotate(q,[0,1,0],pose.turn,[0,0,.2])
let mids;const mouthPoints=()=>mids??=[[0,6.612,1.55]/* the lower edge of the upper lip */,[0,6.24,1.46]].map(q=>{let b=0,d=9;for(let i=0;i<H.body;i++){const e=(rest0[i*3]-q[0])**2+(rest0[i*3+1]-q[1])**2+(rest0[i*3+2]-q[2])**2;if(e<d){d=e;b=i}}return b})
/* How far the lips stand before the line from the tip of the nose to the chin. The three base heads have that about right (measured here: 3 and 5 mm before it on the African head, 2 and 3 on the Asian, 2 and 2.5 behind it on the
   European; orthodontists give 4 and 2 behind for Europeans). But a dozen single shapes move it, each a little, and where they all pull one way a mouth became a muzzle in every head seen from the side. So their sum is held: mm of the
   upper and the lower lip for one whole shape, on a head 225 mm high. */
const LIPS={'mouth-trans-forward':[9.4,9.1],'mouth-trans-backward':[-6.5,-6.4],'mouth-upperlip-volume-incr':[1.6,0],'mouth-upperlip-volume-decr':[-2.4,0],'mouth-lowerlip-volume-incr':[0,3.2],'mouth-lowerlip-volume-decr':[0,-1.9],'mouth-upperlip-height-decr':[.8,0],'mouth-lowerlip-height-incr':[0,1.1],'chin-prognathism-incr':[-2.8,2.1],'chin-prognathism-decr':[2.7,-2],'chin-prominent-incr':[-4.3,-7.1],'chin-prominent-decr':[3.1,5],'chin-height-incr':[-1.3,-2.2],'chin-height-decr':[.8,1.3],'nose-scale-depth-incr':[-4.6,-2.5],'nose-scale-depth-decr':[6.6,3.5],'nose-volume-decr':[-4.2,-2.3],'nose-volume-incr':[-2.3,-1.3],'mouth-trans-up':[-1.3,-1],'mouth-trans-down':[2.3,2.1],'nose-point-down':[-6.5,-3.6],'mouth-scale-depth-incr':[2.6,1.6],'mouth-scale-depth-decr':[-3.9,-1.7]}
function lipped(list){let u=0,l=0;for(const[n,w]of list){const c=LIPS[n],q=Math.min(w,.5)/* more than half of one shape is somebody's wish, not chance: that part is given whole */;if(c){u+=c[0]*q;l+=c[1]*q}}const du=(u>1?1+(u-1)*.35:u<-2.5?-2.5+(u+2.5)*.5:u)-u,dl=(l>0?l*.45:l<-2.5?-2.5+(l+2.5)*.5:l)-l,b=Math.max(-.2,Math.min(.35,(du-dl)/2.8)),t=((du+4.3*b)+(dl+7.1*b))/2;return Math.abs(t)+Math.abs(b)<.02?list:[...list,...(Math.abs(b)>.01?[[b>0?'chin-prominent-incr':'chin-prominent-decr',Math.abs(b)]]:[]),...(Math.abs(t)>.05?[t<0?['mouth-trans-backward',-t/6.45]:['mouth-trans-forward',t/9.25]]:[])]}
// Growth in born.js is relative to the grown head. On the finished
// net the cheekbones still span about 8 mm more than zy-zy and the
// jaw about 10 mm more than go-go in the children's tables. The
// nasion sits high, making n-sn 6–7 mm long. Work in the standard
// head so that the ear, the neck and the collar follow the same bend.
function childhood(P,R,a,fem){
 const child=smooth(18,13.3,a),small=smooth(13,3,a),baby=smooth(8,3,a)
 const teen=smooth(6,12,a)*smooth(18,13,a)
 const cheek=mix(.062,.075,fem),jaw=mix(.086,.098,fem)
 for(let i=0;i<R.length;i+=3){
  const u=Math.abs(R[i]),y=R[i+1],z=R[i+2]
  if(y<5.35||u>1.16)continue
  const head=smooth(5.35,6.45,y+.27*(z-.4))*smooth(1.16,.85,u)
  const lower=smooth(7.43,6.40,y),front=smooth(.08,.94,z)
  const wide=mix(cheek,jaw,lower)*smooth(7.76,7.26,y)
  const side=smooth(.14,.55,u)+.18*smooth(.55,.14,u)
  const neck=smooth(.82,.43,z)*smooth(6.98,6.35,y)
  P[i]*=1-child*head*side*mix(wide,.039,neck)
  // Leave the eyes where they are on the skull. The bridge
  // starts lower and the nose base, lips and chin stand higher.
  const root=bell((y-7.40)/.15)*smooth(.19,.035,u)*smooth(1.12,1.43,z)
  const dome=smooth(7.40,8.35,y)
  const chin=smooth(6.61,6.19,y)*smooth(.63,1.30,z)
  const rise=.037+.014*small+.053*lower*front+.019*chin-.025*root+mix(.15,.089,fem)*dome
  P[i+1]+=child*head*rise
  P[i+2]+=child*head*front*(.037*bell((y-7.90)/.37)-.024*bell((y-6.32)/.21))
  // A continuous curve from the lower cheek to the lips. The
  // growth surface already supplies most of the fat pad.
  if(small){
   const side=bell((y-6.73)/.28)*bell((u-.39)/.22)*front
   const middle=bell((y-6.62)/.25)*bell(u/.215)*front
   // A soft cheek runs out over the sides of the lower jaw.
   // Taper only the front of the chin, keeping the jaw angles
   // and the spacing of the eyes where the growth table put them.
   const apple=bell((y-6.94)/.213)*bell((u-.39)/.218)*front
   const taper=bell((y-6.36)/.19)*bell((u-.32)/.21)*smooth(.92,1.35,z)
   const lips=bell((y-6.608)/.14)*smooth(.39,.20,u)*smooth(1.09,1.32,z)
   const tip=bell((y-6.97)/.14)*smooth(.19,.035,u)*smooth(1.3,1.51,z)
   P[i]+=small*(.014*apple*smooth(.16,.39,u)*Math.sign(R[i])-.095*taper*P[i]-.050*lips*P[i])
   P[i+1]+=small*(.027*taper+.016*chin-.019*tip-.17*Math.max(0,y-6.608)*lips)
   P[i+2]+=small*(.020*middle-.021*side+.024*apple-.017*tip)
  }
  if(teen){
   // The lower corners of the chin fill out later than the
   // jaw behind them. Soften the turn below the mouth.
   const pad=bell((y-6.31-.60*u*u)/.205)*smooth(.82,1.35,z)*smooth(.55,.32,u)
   P[i]-=teen*pad*.083*P[i]
   P[i+1]+=teen*pad*(.025+.021*smooth(.09,.24,u))
   P[i+2]-=teen*pad*.015
  }
  if(baby){
   // The fat pads sit low, beside the corners of the mouth. The
   // bridge is shallow and the neck still lies between the shoulders.
   const pad=bell((y-6.76)/.247)*bell((u-.39)/.194)*front
   const brow=bell((y-7.85)/.32)*front
   const bridge=bell((y-7.21)/.25)*bell(u/.121)*front
   P[i]+=baby*Math.sign(R[i])*(.007*pad*smooth(.12,.38,u)+.026*brow*smooth(.18,.59,u))
   P[i+1]+=baby*head*(-.108-.005*pad+.034*dome)
   P[i+2]+=baby*(.009*pad+.040*brow-.023*bridge)
  }
 }
}
// Signed outward distances on the sitter's left and right, every
// 12 mm from 4 to 100 mm below the eyes on the standard head. A cubic
// B-spline keeps both slope and curvature continuous through the knots.
// The rounded cheek travels with the edge. Leave the ear itself in place.
function outline(P,R,settings){
 if(!settings)return
 const curve=v=>Array.isArray(v)?Array.from({length:9},(_,i)=>clamp(+v[i]||0,-8,8)):null
 const l=curve(settings.l_mm),r=curve(settings.r_mm)
 if(!l&&!r)return
 for(let i=0;i<R.length;i+=3){
  const x=R[i],u=Math.abs(x),z=R[i+2],h=(7.284-R[i+1])*100
  const p=x<0?r:l
  if(!p||h<=-28||h>=119||u<.12||z<.26||u>1)continue
  const t=clamp((h-4)/12,0,8),j=Math.floor(t),a=t-j,b=1-a
  const d=(b*b*b*p[Math.max(0,j-1)]+(4-6*a*a+3*a*a*a)*p[j]+
    (4-6*b*b+3*b*b*b)*p[Math.min(8,j+1)]+a*a*a*p[Math.min(8,j+2)])/6
  const side=smooth(.12,.59-.19*smooth(62,107,h),u)
  const ear=smooth(.62,.735,u)*smooth(.725,.55,z)*smooth(53,38,h)
  const jaw=smooth(.26+.32*smooth(44,88,h),.78+.23*smooth(44,88,h),z)
  const move=.01*d*side*jaw*(1-ear)*smooth(-28,4,h)*smooth(119,96,h)
  P[i]+=Math.sign(x)*move
  P[i+2]+=.46*move*smooth(.70,1.30,z)*smooth(.16,.42,u)
 }
}
// Blend out the scan seam above the tail of the brow and the ridge
// where the cheek joins the side of the jaw. A short edge must move
// just as much as its longer neighbour. Weight by inverse length.
// Every second pass goes back out: the seam goes, but the corner of
// the forehead keeps its breadth instead of shrinking like a film.
const arcs=new WeakMap()
function roundSkin(P,R,F){
 let rows=arcs.get(R)
 if(!rows){
  const ring=new Map()
  for(let i=0;i<R.length;i+=3){
   const x=Math.abs(R[i]),y=R[i+1],z=R[i+2]
   if(x<.19||x>.80||z<.60||y<6.35||y>8.35)continue
   const temple=smooth(.26,.46,x)*smooth(7.31,7.51,y)*smooth(8.35,7.98,y)*smooth(.69,.99,z)
   const cheek=smooth(.23,.41,x)*smooth(6.38,6.65,y)*smooth(7.23,7.04,y)*smooth(.63,.98,z)
   const w=Math.max(.66*temple,.72*cheek)
   if(w>.001)ring.set(i,{i,w,list:new Set()})
  }
  for(let j=0;j<F.length;j+=4)for(let k=0;k<4;k++){
   const a=F[j+k],b=F[j+(k+1)%4]
   if(a>=65535||b>=65535)continue
   ring.get(3*a)?.list.add(3*b);ring.get(3*b)?.list.add(3*a)
  }
  rows=Array.from(ring.values()).filter(r=>r.list.size>=3)
  for(const r of rows)r.list=Array.from(r.list)
  arcs.set(R,rows)
 }
 const D=new Float32Array(rows.length*3)
 for(let pass=0;pass<28;pass++){
  let h=0
  for(const {i,w,list} of rows){
   let a=0,b=0,c=0,s=0
   for(const j of list){
    const x=P[j]-P[i],y=P[j+1]-P[i+1],z=P[j+2]-P[i+2],k=1/Math.sqrt(x*x+y*y+z*z+1e-8)
    a+=x*k;b+=y*k;c+=z*k;s+=k
   }
   const g=(pass&1?-1.04:1)*w/s;D[h++]=a*g;D[h++]=b*g;D[h++]=c*g
  }
  h=0
  for(const {i} of rows)for(let k=0;k<3;k++)P[i+k]+=D[h++]
 }
}
// The trapezius is covered by a continuous layer of flesh. Blend
// across it on the coarse rings, leaving the throat and jaw free.
const napes=new WeakMap()
function softenNeck(P,R,faces,strength,short){
 let rows=napes.get(R)
 if(!rows){
  const ring=new Map()
  for(let i=0;i<R.length;i+=3){
   const x=Math.abs(R[i]),y=R[i+1],z=R[i+2]
   if(y<5.04||y>6.58||z>1.08||x>1.09)continue
   const w=smooth(.14,.37,x)*smooth(1.09,.70,x)*smooth(5.48,5.86,y)*smooth(6.58,6.26,y)*smooth(.85,.53,z)
   // The rows below the throat bunch up when the head is carried
   // forward on a short neck. Spread the bend down to the chest.
   const base=smooth(5.04,5.46,y)*smooth(6.10,5.76,y)*smooth(.05,.46,z)*smooth(1.08,.82,z)*smooth(.90,.50,x)
   if(w>.01||base>.01)ring.set(i,{i,w,base,list:new Set()})
  }
  for(let j=0;j<faces.length;j+=4)for(let k=0;k<4;k++){
   const a=faces[j+k],b=faces[j+(k+1)%4]
   if(a>=65535||b>=65535)continue
   ring.get(3*a)?.list.add(3*b);ring.get(3*b)?.list.add(3*a)
  }
  rows=Array.from(ring.values()).filter(r=>r.list.size>=3)
  napes.set(R,rows)
 }
 const Q=new Float32Array(rows.length*3)
 for(let t=0;t<(short?10:5);t++){
  let j=0
  for(const {i,w,base,list} of rows)for(let k=0;k<3;k++){
   let x=0
   for(const a of list)x+=P[a+k]
   Q[j++]=mix(P[i+k],x/list.size,Math.max(t<5?w*strength:0,base*short*.72))
  }
  j=0
  for(const {i} of rows)for(let k=0;k<3;k++)P[i+k]=Q[j++]
 }
}
let grownHead=null/* the head of the last sitter at twenty-five, before what the years do to it (in make) */
function make(s){const bare=!s.limbs&&!!SI.bareChest?.(s)/* the trunk keeps its own form then: compose.js decides */,K=(bare||s.limbs/* made once more with its whole net, for the arms under short sleeves: bare.js */)&&lowKit(),R0=K?K.rest:rest0;let P=R0.slice();const put=(name,w,low=w)=>{if(Math.abs(w)<1e-3&&Math.abs(low)<1e-3)return
 if(name==='neck-larynx'&&(s.neck?.larynx_mm||s.neck?.larynx_down_mm||s.neck?.larynx_out_mm))return
 if(K){const t=lowShape(w<0&&made_(name+'<')?name+'<':name),v=low/1000;if(t){const[ix,d]=t;for(let i=0;i<ix.length;i++){const o=ix[i]*3;P[o]+=d[i*3]*v;P[o+1]+=d[i*3+1]*v;P[o+2]+=d[i*3+2]*v}}}const t=target(name)||made(w<0&&made_(name+'<')?name+'<':name);if(!t)return;const[ix,d]=t;const even=low===w;w/=1000;if(!even){for(let i=0;i<ix.length;i++){const o=ix[i]*3,v=mix(low/1000,w,smooth(5.5,5.95,rest0[o+1]));P[o]+=d[i*3]*v;P[o+1]+=d[i*3+1]*v;P[o+2]+=d[i*3+2]*v}return}for(let i=0;i<ix.length;i++){const o=ix[i]*3;P[o]+=d[i*3]*w;P[o+1]+=d[i*3+1]*w;P[o+2]+=d[i*3+2]*w}}
 // The three base heads of MakeHuman under their own names there. People are mixtures: bones [a, b, c] are shares of its African, Asian and European head, and the 472 single shapes make the person.
 const m3=(s.bones||[0,0,1]).map(v=>Math.max(0,v)),mt=m3[0]+m3[1]+m3[2],bones=[['african',mt?m3[0]/mt:0],['asian',mt?m3[1]/mt:0],['caucasian',mt?m3[2]/mt:1]].filter(b=>b[1]>.004);
 const agesOf=a=>a<10?(k=>[['baby',1-k],['child',k]])(Math.pow(clamp((a-1)/9),.8)/* the first years do the most: at four a face has more than half of what a child of ten has beyond a baby */):a<25?[['child',(25-a)/15],['young',(a-10)/15]]:[['young',clamp((90-a)/65)],['old',clamp((a-25)/65)]],a=s.age,fem=clamp(s.female??.5),build=(ages,fem,muscle,weight)=>{
  for(const[sex,sw]of[['female',fem],['male',1-fem]])for(const[age,aw]of ages){if(sw*aw<1e-3)continue;for(const[race,k]of bones)put(`${race}-${sex}-${age}`,sw*aw*k);for(const[m,mw]of tri(clamp(muscle),['minmuscle','averagemuscle','maxmuscle']))for(const[w,ww]of tri(clamp(weight,-.5,1.6)/* beyond 0 and 1: thinner and heavier than the base figure knows */,['minweight','averageweight','maxweight']))put(`universal-${sex}-${age}-${m}-${w}`,sw*aw*mw*ww)}}
 build(agesOf(a),mix(fem,.6,.5*smooth(15,10,a))/* before they are grown, boys and girls are built nearly alike */,s.muscle??.5,s.weight??.5)
 /* A bare trunk is always that of a grown person and of one sex, however soft or young the face: built by itself, moved so that it meets the head's at the root of the neck, and joined there. */
 const her=bare&&fem>.5;if(bare&&(fem>0&&fem<1||a<25)||a>=18&&a<25/* and so is every trunk from eighteen on: the kit's figure is part child up to twenty-five, which the net of arms and hips knows nothing of */){const head=P,at=[0,0,0];let n=0;P=R0.slice();build(agesOf(Math.max(25,a)),bare?(her?1:0):fem,s.muscle??.5,s.weight??.5);for(let i=0;i<H.body;i++)if(Math.abs(rest0[i*3+1]-5.78)<.09&&Math.abs(rest0[i*3])<.9){n++;for(let k=0;k<3;k++)at[k]+=head[i*3+k]-P[i*3+k]}
  for(let i=0;i<P.length;i+=3){const w=smooth(5.50,5.95,R0[i+1]);for(let k=0;k<3;k++)P[i+k]=mix(P[i+k]+at[k]/n,head[i+k],w)}}
 /* So broad, thick and long as people of this weight, strength and age are (figure-body.js), before anything that is this person's own. */
 const joint=(P,n)=>{const ids=who.joints[n],c=[0,0,0];for(const i of ids)for(let k=0;k<3;k++)c[k]+=P[i*3+k]/ids.length;return c},net={faces:K?K.faces:faces0,long:!!K,body:H.body,joint},who={spec:s,bare,fem:bare?+her:fem,age:a,weight:s.weight??.5,muscle:s.muscle??.5,body:H.body,armOf,/* the points round every joint */joints:{...Object.fromEntries(Object.keys(H.helpers).filter(k=>k.startsWith('joint-')).map(k=>[k.slice(6),H.helpers[k]])),...(K?K.joints:{})}};const{stature}=SI.flesh.fit(P,R0,who,net);const neck=SI.flesh.neckOf(P,R0,net),tips=SI.flesh.sides(P,R0,net);for(const[n,w]of SI.flesh.years(who))put(n,w)
 /* Expressions come last, so that the teeth know how far lip and chin were moved: mouth {lip, chin: [up, forward] in dm}. */
 const real=SI.born?.grows(s),said=o=>real?SI.born.typical(o,s,a,fem)/* without what everybody has: born.js */:o,own=said(s.shapes),all=shapes(SI.head?SI.head.usual(own,a,fem)/* the ordinary head of that age: figure-head.js */:own),mine=lipped(her?all.filter(q=>!/breast/.test(q[0])):all),mid=mouthPoints();let lift=mid.map(()=>[0,0]);if(SI.born?.moods?.(s))for(let i=0;i<mine.length;i++){/* what a face does comes last, from measured faces (born.js), and is no part of who he is */const[n,w]=mine[i];if(SI.born.mood(n)){(who.moods??=[]).push([n,w]);mine.splice(i--,1)}}const near=!real?[]/* what is said of the parts of the face beyond what everybody has; the ordinary head is the measured one */:lipped(shapes(said(SI.born.unyear(s.shapes,a,fem)))).filter(q=>SI.born.zone(q[0])&&!SI.born.mood(q[0]));if(real&&mt){if(m3[0]/mt>.02)near.push(['lips-full',m3[0]/mt]);near.push(['mouth-narrow',.4+.6*m3[1]/mt])}let big=null,plain=null;if(real){for(const[n,w]of[...stands(a,bare?+her:fem),...mine])if(!SI.born.zone(n))put(n,w);plain=P.slice()}/* the words for the parts of the face come after the rest: born.js hears them one by one */for(const[n,w]of real?near:mine){if(!/^(x-(mouth|nose|lip)|[lr]-mouth|cheek-(smile|raise))/.test(n)){put(n,w);continue}const b=mid.map(i=>[P[i*3+1],P[i*3+2]]);put(n,w);lift=lift.map((v,k)=>[v[0]+P[mid[k]*3+1]-b[k][0],v[1]+P[mid[k]*3+2]-b[k][1]])}
 SI.flesh.throat(P,R0,net,neck);SI.flesh.carried(P,R0,net,tips);SI.flesh.armpit(P,R0,net,stature);
 /* Under clothes the trunk is the sitter's own made plain, so that nothing of the skin can show through; the sleeves of a shirt turned up do not change that. */
 const clad=!bare||!!SI.rolled?.(s);if(clad)SI.flesh.cloth(P,R0,who,net,a>=18&&s.bust?(s.bust>0?1:.7)*clamp(s.bust,-1,1):0);
 /* Further shapes of flesh and bone, each in a file of its own (figure-*.js): f(P, R0, who) moves the points P of the coarse net, R0 is where they lie on the standard figure in the modelling pose; dm, before the arms come down. */
 if(SI.forms)for(const f of SI.forms)f(P,R0,who,net);{if(real){SI.flesh.throat(plain,R0,net,neck);SI.head?.form(plain,R0,who,net);big=plain;if(a!==25){/* who is younger: the grown head he will have (up to twenty-five the kit's own heads are part child); who is older: the head he had at twenty-five. Made with the same words, and kept while they are the same; what the years do to it is said by born.js */
  const young=said(SI.born.unyear(s.shapes,a,fem)),list=lipped([...stands(a,bare?+her:fem),...shapes(SI.head?SI.head.usual(young,25,fem):young)]).filter(q=>!SI.born.mood(q[0])&&!SI.born.zone(q[0])).map(([n,w])=>a>25?[n,w*SI.born.stays(n)]:[n,w]).filter(q=>q[1]),key=JSON.stringify([!!K,R0.length,fem,s.muscle,s.weight,s.bones,s.height,s.eyes?.size,list]);
  if(grownHead?.key!==key){const own=P;P=R0.slice();build(agesOf(25),fem,s.muscle??.5,s.weight??.5);for(const[n,w]of list)put(n,w);const head=P;P=own;SI.head?.form(head,R0,{...who,age:25},net);grownHead={key,P:head}}big=grownHead.P}}
 const go=SI.born?.head(P,R0,who,mid,big||P,near,plain||P);if(go)lift=lift.map((v,k)=>[v[0]+go[k][0],v[1]+go[k][1]])}/* the head as people have them: born.js */SI.flesh.laid(P,R0);
 // Front outlines in the London Set, aligned at the eyes. Through
 // the upper neck the missing half width peaks at 9 mm for women
 // and 4 for men. Lower the slope at the shoulder by about half
 // the excess width there, following the slope of the trapezius.
 // Work before the neck turns so that collars follow it too.
 if(real){
  if(a<18)childhood(P,R0,a,fem)
  const grown=smooth(7,19,a),shoulder=mix(.104,.151,fem)*grown
  // The trapezius falls into a shallow hollow inside the end of the
  // collarbone. The shoulder cap lifts the seam, then turns down
  // onto the arm. Keep the joint and the breadth of the arm in place.
  // Seen from the side both must stay small: together they take away
  // from the fall of the shoulder, and where it lies level from neck to
  // tip the arm begins behind an edge, as a tube of its own.
  const flesh=smooth(.23,.88,s.weight??.5),power=smooth(.48,.92,s.muscle??.5)
  const square=smooth(.23,-.27,s.shapes?.['shoulder-slope']??0)
  const hollow=grown*(.040-.017*flesh-.016*power)*(1-.31*square)
  const cap=grown*(.048-.020*flesh+.010*power)*(1-.42*square)
  const nape=grown*mix(.055,.007,fem)+.01*clamp(+s.neck?.nape_mm||0,-8,22)
  // The fat over the buccinator rounds the cheek below the arch.
  // Leave the hollow softer on younger faces and those with more fat.
  const adultCheek=smooth(14,19,a)
  const cushion=adultCheek*(1-.45*smooth(41,76,a))*(1-.35*smooth(.42,.17,s.weight??.5))
  const muscle=.01*clamp(+s.jaw?.masseter_mm||0,-4,12)
  const fold=.01*clamp(+s.neck?.crease_mm||0,0,9)
  for(let i=0;i<R0.length;i+=3){
   const x=R0[i],y=R0[i+1],z=R0[i+2],u=Math.abs(x)
   if(y>4.95&&y<6.12&&u>.44&&u<2.53){
    const ridge=smooth(4.95,5.55,y)*smooth(6.12,5.79,y)*smooth(.90,.23,Math.abs(z))
    const tip=smooth(1.02,1.83,u)*smooth(2.53,1.90,u)
    P[i+1]+=ridge*(cap*tip-hollow*bell((u-1.06)/.39)*smooth(.44,.76,u))
   }
   if(y<4.62||y>7.66||u>2.14)continue
   // Keep the continuous surface from the bridge to the cheek.
   // Fade the added brow and cheek relief together over roughly 2 cm.
   const middle=1-SI.born.midFace(u,y)
   if(y>7.23&&u<.44&&z>1.12){
    const ridge=bell((y-7.432-.11*u)/.096)*bell((u-.173)/.161)
    P[i+2]+=grown*middle*mix(.023,.014,fem)*ridge*smooth(1.12,1.34,z)
   }
   // Add a millimetre of height above the mouth and lose one
   // below it. Keep the line where the lips meet in place.
   if(y>6.32&&y<6.82&&u<.26&&z>1.20){
    const top=y>6.608,h=Math.abs(y-6.608),to=top?.085:.109
    const k=smooth(.008,to,h)*smooth(top?.205:.280,to,h)
    P[i+1]+=grown*(top?.0085:.011)*k*smooth(.26,.12,u)*smooth(1.20,1.37,z)
   }
   // The nape fills the hollow just below the skull. A short
   // neck may crease between the skull and this pad.
   if(y>5.50&&y<7.16&&u<.52&&z<.28){
    const band=smooth(.52,.16,u)*smooth(.28,-.04,z)
    const cushion=bell((y-6.605)/.364)*smooth(5.50,5.86,y)*smooth(7.16,6.80,y)
    const crease=bell((y-6.610-.33*x*x)/.071)
    P[i+2]-=band*(nape*cushion-fold*crease)
   }
   // The hollow outside the eye continues past the meeting of the
   // lids. Leave their inner ends and the centre of the ball alone.
   if(y>7.03&&z>.78&&u>.30&&u<.74){
    const socket=bell((y-7.315)/.137)*bell((u-.479)/.113)*smooth(.86,1.13,z)*smooth(.30,.39,u)
    P[i+2]-=.019*grown*socket
   }
   // In the London profiles the chin turns about three degrees
   // per millimetre below its foremost point. Round the pad in both
   // directions and separate it from the roll of the lower lip.
   if(y>6.03&&y<6.56&&z>1.17&&u<.46){
    const t=y-.56*x*x
    const pad=mix(.011,.026,fem)*bell((t-6.312)/.115)*bell(u/.186)
    const hollow=.012*bell((t-6.413)/.055)*bell(u/.181)
    const rim=mix(.001,.010,fem)*bell((t-6.203)/.073)*bell(u/.272)
    // In profile the point falls about 5 mm before turning
    // through the next 5 mm of the underside. Carry more
    // volume on the front and less on its lower corner.
    const roll=.014*bell((t-6.302)/.100)-.010*bell((t-6.205)/.054)
    P[i+2]+=grown*smooth(1.17,1.42,z)*(pad-hollow-rim+smooth(14,20,a)*roll*bell(u/.226))
   }
   // The apple of the cheek stands two centimetres under the eye.
   // Continue its curve out over the cheekbone.
   if(y>6.60&&y<7.32&&u>.08&&u<.76&&z>.70){
    const cheek=bell((y-7.048-.22*(u-.32))/.188)*bell((u-.35)/.213)
    const k=grown*middle*mix(.018,.029,fem)*cheek*smooth(.70,1.20,z)*smooth(.08,.22,u)*smooth(7.31,7.19,y)
    P[i+2]+=k;P[i]+=Math.sign(x)*k*(u-.26)*2
   }
   // The inner cheek sweeps back under the eye. A cheek that
   // comes forward again here hides the wing in profile.
   if(a>13&&u>.11&&u<.82&&y>6.42&&y<7.35&&z>.63){
    const t=smooth(.11,.41,u)*smooth(.82,.51,u)*smooth(.63,1.12,z)
    const v=smooth(6.42,6.93,y)*smooth(7.35,7.07,y)
    P[i+2]-=.048*t*v*smooth(13,18,a)
   }
   // The underside of the jaw turns up to meet the throat. The
   // outline in profile hangs 3 to 11 mm low at this bend.
   if(y>5.64&&y<6.55&&z>.49&&z<1.38&&u<.53){
    const k=grown*bell((y-6.135-.7*x*x)/.246)*bell((z+.94*x*x-.855)/.253)*smooth(.53,.19,u)
    P[i+1]+=mix(.067,.054,fem)*k
    P[i+2]-=.010*k
   }
   // Keep the fullness high on the cheekbone. Let the individual
   // outline and build set the width beside the mouth and jaw.
   if(y>6.30&&y<7.36&&u>.15&&z>.25){
    const arch=bell((y-6.986)/.212)*smooth(6.30,6.52,y)*smooth(7.36,7.15,y)
    const side=smooth(.15,.60,u)*smooth(.25,.68,z)*smooth(1.47,1.04,z)
    P[i]+=Math.sign(x)*grown*arch*side*mix(.030,.042,fem)
    P[i+2]+=grown*bell((y-6.89)/.235)*bell((u-.45)/.208)*smooth(.15,.32,u)*smooth(.65,1.18,z)*smooth(6.30,6.54,y)*smooth(7.36,7.09,y)*mix(.030,.039,fem)
   }
   // Carry the cheekbone into the hollow in a continuous arc.
   // A narrow bend here leaves a ridge on either side of the face.
   if(u>.19&&z>.52&&y>6.31&&y<7.32){
    const roll=smooth(.31,.72,u)*smooth(.52,1.02,z)
    const pad=cushion*bell((y-6.756-.50*(u-.43))/.302)*bell((u-.424)/.241)
      *smooth(.19,.39,u)*smooth(.55,1.05,z)*smooth(6.31,6.52,y)*smooth(7.32,7.04,y)
    // Continue the pad to the side over the front of the masseter.
    const arc=bell((y-6.645+.28*(z-.83))/.217)*smooth(.41,.59,u)
      *smooth(.52,.77,z)*smooth(1.31,1.02,z)*smooth(6.31,6.47,y)
    P[i]+=Math.sign(x)*(.036*pad+adultCheek*mix(.031,.020,fem)*arc)
    P[i+2]+=.059*pad
    P[i+2]-=(.034*grown-.016*adultCheek)*roll*smooth(6.35,6.85,y)*smooth(7.32,7.03,y)
   }
   if(y>7.06||u<.05)continue
   // The masseter runs down from the cheek arch to the angle
   // of the jaw. Give it room behind the taper towards the chin.
   if(muscle&&y>6.18){
    const side=smooth(.41,.55,u)*smooth(.33,.59,z)*smooth(1.16,.83,z)*smooth(.72,.65,u)
    const ramus=bell((y-6.664+.23*(z-.72))/.249)*side*smooth(7.06,6.91,y)*smooth(6.18,6.38,y)
    P[i]+=Math.sign(x)*grown*muscle*ramus
    P[i+1]-=grown*.33*muscle*ramus
   }
   const outer=smooth(.15,.43,u)*smooth(.84,.59,u)
   const neck=outer*smooth(.85,.45,z)*smooth(5.88,6.33,y)*smooth(6.70,6.37,y)
   // The side of a slender neck is nearly vertical for another
   // three centimetres below the jaw, then meets the trapezius.
   const slim=fem*smooth(.66,.27,s.weight??.5)
   const column=outer*smooth(.90,.53,z)*bell((y-5.988)/.188)
   const wide=mix(.040,.079+.021*slim,fem)*neck-.074*slim*column
   P[i]+=Math.sign(x)*grown*wide
   const slope=smooth(.41,.78,u)*smooth(2.12,1.19,u)*smooth(4.62,5.50,y)*smooth(6.20,5.80,y)*smooth(.80,.35,z)
   // The inner slope turns into the shoulder over 6–8 cm. Keep the
   // trapezius high near the neck and let it flatten at the deltoid.
   const rise=mix(.029*bell((u-.75)/.27)-.017*bell((u-1.42)/.30),.068*bell((u-.96)/.36),fem)
   P[i+1]-=slope*(mix(.074*grown,shoulder,smooth(.62,.95,u))-grown*rise)
  }
  const short=smooth(.08,.85,-(s.shapes?.['neck-scale-vert']||0)+.34*(s.shapes?.['neck-forward']||0))
  roundSkin(P,R0,net.faces)
  if(grown)softenNeck(P,R0,net.faces,grown*mix(.24,.62,fem),short*grown)
  // From the mouth down to the chin the breadth falls about a
  // centimetre. The neck stays narrow another 3 cm below that,
  // then turns out towards the shoulders. Leave the collar alone.
  const adult=smooth(14,20,a)
  const breadth=clamp(+s.neck?.column_mm||0,-8,8)*.01
  if(adult)for(let i=0;i<R0.length;i+=3){
   const x=R0[i],y=R0[i+1],z=R0[i+2],u=Math.abs(x)
   if(y<5.24||y>6.70||u>1.10)continue
   const outer=smooth(.15,.43,u)*smooth(1.10,.66,u)*smooth(.90,.47,z)
   const top=smooth(6.65,6.18,y),base=smooth(5.24,5.75,y)
   const flare=smooth(6.08,5.68,y)
   const inward=.014+.052*flare-breadth+.015*(1-fem)*bell((y-5.89)/.20)
   // As the neck narrows, carry the pull up behind the jaw.
   // Below the angle the muscle slopes in, then out to the clavicle.
   const notch=Math.min(0,breadth)*smooth(5.73,6.17,y)*smooth(6.78,6.35,y)*smooth(.80,.44,z)
   P[i]-=Math.sign(x)*adult*outer*base*(top*inward-.86*notch)
  }
 }
 outline(P,R0,s.outline)
 // The upper cartilage can flare out while the lobe stays against
 // the cheek. Measure from the edge and leave its root in place.
 if(s.ears){
  SI.ears?.place?.(s.ears,R0,P)
  for(let i=0;i<R0.length;i+=3){
   const x=R0[i],y=R0[i+1],z=R0[i+2],u=Math.abs(x)
   if(y<6.70||y>7.43||u<.68||z<.26||z>.74)continue
   const e=s.ears,side=x<0?e.r:e.l
   const upper=clamp(+(side?.upper_mm??e.upper_mm)||0,-8,14)
   const lobe=clamp(+(side?.lobe_mm??e.lobe_mm)||0,-8,12)
   const flap=upper*smooth(7.005,7.245,y)*smooth(.694,.846,u)
   const low=lobe*smooth(7.09,6.905,y)*smooth(.68,.796,u)
   P[i]+=.01*Math.sign(x)*(flap+low)*earOf(u,y,z)
  }
 }
 const nude=K?K.pick(P):null/* as the base figure stands, arms held out: from here the bones move him (skeleton.js) */;
 const J=Object.fromEntries(Object.keys(H.helpers).filter(k=>k.startsWith('joint-')).map(k=>[k.slice(6),joint(P,k.slice(6))])),held=K&&Object.fromEntries(['l-shoulder','l-elbow','r-shoulder','r-elbow'].map(k=>[k,J[k]]))/* where the joints of the clothes are in that pose */
 // Arms come down from the modelling pose; shoulders settle with them.
 const given=s.pose||{},pose={turn:given.turn??0,yaw:given.yaw??0,pitch:(given.pitch??0)-mix(.105,.065,clamp(s.female??(s.sex==='F'?1:0)))/* the net hangs its head: laid on the scanned heads by its face, it is bowed 6 degrees in men and 3.7 in women, and people who look straight ahead are not */,roll:given.roll??0,arms:given.arms??(s.stance ? .45 : .60)}/* the other words belong to pose.js: they move the finished sitter, and nothing is made again for them */
 // The base figure holds its elbow a little bent, and that pushed a shelf into every sleeve that was laid round it as a straight tube. Here the arm hangs straight: whoever sits with bent arms bends them in pose.js, clothes and all.
 const fore=(x,y)=>(Math.abs(x)-1.68)*.636-(y-5.25)*.772,even=Object.fromEntries([['l',1],['r',-1]].map(([side,sg])=>{const S=J[side+'-shoulder'],E=J[side+'-elbow'],c=[0,0,0];let n=0;for(let i=0;i<H.body;i++){const x=rest0[i*3]*sg,y=rest0[i*3+1];if(x<2.9)continue;const t=fore(x,y);if(t<2.75||t>3.3)continue;for(let k=0;k<3;k++)c[k]+=P[i*3+k];n++}if(!n)return[side,null];const a=unit(sub(mul(c,1/n),E)),b=unit(sub(E,S)),k=cross(a,b),l=len(k);return[side,l<1e-3?null:{E,axis:mul(k,1/l),by:Math.atan2(l,dot(a,b))}]})),straight=(q,x,y)=>{const e=even[x>0?'l':'r'];if(!e||Math.abs(x)<2||y<1.2/* a leg */)return q;const w=smooth(1.80,2.70,fore(x,y));return w>0?rotate(q,e.axis,e.by*w,e.E):q}
 /* How far a point goes along with the arm says its place on the standard body: however broad a chest is, it stays where it is. */
 let down=[pose.arms,pose.arms];const bend=(q,r)=>{for(const[side,sg]of[['l',1],['r',-1]]){const X=r[0]*sg-1.68;if(X<-1.0)continue;const Y=r[1]-5.25,s=.94*(X+.36)+.34*(Y+.68),w=smooth(-.10,.34,s)*smooth(-.62,.62,X*.636-Y*.772);if(w<=0)continue;q=rotate(q,[0,0,1],-sg*down[sg>0?0:1]*w,add(J[side+'-shoulder'],[-.12*sg,-.04,0]))}return q}
 // The head turns about the top of the spine, spread along the neck. The whole jaw belongs to the head: the bend runs from the pit of the neck up to the nape, never through the chin.
 const Hd=J.head,seat={pose,neck:J.neck,head:Hd},turnHead=q=>nod(seat,q,follows(seat,q)),turn=q=>sway(seat,q),place=(q,r)=>turn(turnHead(bend(q,r)))
 for(let i=0;i<P.length;i+=3){const x=R0[i],y=R0[i+1];if(Math.abs(x)<2||y<1.2)continue;const q=straight([P[i],P[i+1],P[i+2]],x,y);P[i]=q[0];P[i+1]=q[1];P[i+2]=q[2]}
 down=SI.flesh.hang(P,R0,net,J,pose.arms,who);let hung=null;const man=K&&SI.bones?.of(nude);
 if(man){/* a bare arm hangs by its bones, and the skin follows them (skeleton.js) */const to={};for(const k of['l','r']){const S0=held[k+'-shoulder'],S1=bend(S0,joint(R0,k+'-shoulder')),E1=bend(held[k+'-elbow'],joint(R0,k+'-elbow'));to[k]=SI.bones.arm(man,k,SI.bones.natural(man,k,{S:SI.bones.seat(man,k,sub(S1,S0),fem),u:unit(sub(E1,S1)),hinge:SI.bones.axis(k),her:fem}))}
  const O=SI.bones.skin(man,to);hung={to};for(let i=0;i<O.length;i++)P[i<H.body*3?i:i+(H.vertices-H.body)*3]=O[i];SI.flesh.laid(P,R0)}
 else for(let i=0;i<P.length;i+=3){const q=bend([P[i],P[i+1],P[i+2]],[R0[i],R0[i+1]]);P[i]=q[0];P[i+1]=q[1];P[i+2]=q[2]}
 {const now={};for(const k of['l-shoulder','l-elbow','r-shoulder','r-elbow'])now[k]=bend(J[k],joint(R0,k));SI.flesh.beside(P,R0,net,now,clad?1:.6*smooth(27,40,SI.flesh.bmiOf(who.weight)));if(hung)hung.p=K.pick(P)}
 for(let i=0;i<P.length;i+=3){const q=turn(turnHead([P[i],P[i+1],P[i+2]]));P[i]=q[0];P[i+1]=q[1];P[i+2]=q[2]}
 for(const k in J)J[k]=place(J[k],joint(R0,k));if(K)for(const k in K.joints){const c=[0,0,0],ids=K.joints[k];for(const i of ids)for(let e=0;e<3;e++)c[e]+=P[i*3+e]/ids.length;J[k]=c}
 const pm=apply(level[0],P);
 const headAxes={up:unit(sub(turn(turnHead(add(Hd,[0,1,0]))),turn(turnHead(Hd))))};headAxes.front=unit(sub(turn(turnHead(add(Hd,[0,1.2,1]))),turn(turnHead(add(Hd,[0,1.2,0])))));headAxes.right=cross(headAxes.up,headAxes.front)
 const chest={up:[0,1,0],front:turn(add([0,0,1],[0,0,0])).map((v,i)=>v-turn([0,0,0])[i])};chest.right=cross(chest.up,chest.front);SI.born?.fine(pm,headAxes);const p=apply(level[1],pm);let n=normals(p,trisFine),outward=null
 const arms=SI.arms?.of(P)/* figure-arms.js */,draw=(p,n,rest,idx)=>{n=SI.flesh.relief(p,n,rest,idx,who,clad);if(arms&&(bare||rest!==restMid&&rest!==restFine)){SI.arms.lines(p,n,rest,arms,J,chest);n=normals(p,idx)}return n},nm=draw(pm,normals(pm,trisMid),restMid,trisMid);n=draw(p,n,restFine,trisFine);if(bare&&fem>.5&&SI.chest)outward=SI.chest.outward(p,n,restFine)
 let long=null;if(K){const m=apply(K.level[0],K.pick(P));if(SI.born?.on)SI.born.fine(m,headAxes,K.bustMid??=(()=>{const to=new Uint32Array(level[0].n),a=level[0].quads,b=K.level[0].quads;for(let i=0;i<a.length;i++)to[a[i]]=b[i];return to})());const q=apply(K.level[1],m),{mid,fine}=K;const q0=q.slice(),n0=normals(q,fine.whole),nm=draw(m,normals(m,mid.whole),mid.rest,mid.whole),nq=draw(q,n0.slice(),fine.rest,fine.whole),high=new Float32Array(q.length/3);/* sinews, muscles, folds: how high they stand on the skin of the net */for(let i=0,o=0;o<q.length;i++,o+=3)high[i]=(q[o]-q0[o])*n0[o]+(q[o+1]-q0[o+1])*n0[o+1]+(q[o+2]-q0[o+2])*n0[o+2];long={p:q,n:nq,...fine,coarse:{p:m,n:nm,...mid},nude,held,hung,high,level:K.level,hands:K.hands,cage:K.cage,bust:K.bust}}
 const eyes=['l','r'].map(k=>{const ids=H.helpers[`helper-${k}-eye`],c=[0,0,0];for(const i of ids)for(let q=0;q<3;q++)c[q]+=P[i*3+q]/ids.length;let r=0;for(const i of ids)r=Math.max(r,Math.hypot(P[i*3]-c[0],P[i*3+1]-c[1],P[i*3+2]-c[2]));return{c,r,side:k}})
 const lash=Object.fromEntries(Object.entries(H.lash).map(([k,qs])=>[k,qs.map(q=>q.map(i=>[P[i*3],P[i*3+1],P[i*3+2]]))]))
 const f={spec:s,seat,mouth:{lip:lift[0],chin:lift[1],at:mid[0]/* on the coarse net */},p,n,...(outward?{outward}:{}),idx:trisFine,rest:restFine,uv:uvFine,coarse:{p:pm,n:nm,idx:trisMid,rest:restMid,uv:uvMid},...(long?{long}:{}),joints:J,...(arms?{arms,line:['l','r'].reduce((y,k)=>y+(J[k+'-shoulder'][1]*(1-arms.was)+J[k+'-elbow'][1]*arms.was)/2,0)/* about the waist: where the elbows of the base figure hang */}:{}),eyes,lash,head:headAxes,chest,age:a,female:fem,modelled:SI.born?.on?0:1/* how much of this head is the kit's own, modelled by hand; the rest was measured on people (born.js) */,slit:SI.born?.last?.slit/* how large each eye was asked to be, the one at +x first */}
 /* Landmarks. near(rest point) finds the skin where that point of the standard head went: near([0,7.05,1.75]) is the nose tip on everyone. */
 f.near=q=>{const b=placeOf(q);return{at:[p[b],p[b+1],p[b+2]],n:[n[b],n[b+1],n[b+2]],i:b/3}}
 let top=-1e9,low=1e9;for(let i=0;i<p.length;i+=3){if(restFine[i+1]<6)continue;const h=p[i]*headAxes.up[0]+p[i+1]*headAxes.up[1]+p[i+2]*headAxes.up[2];if(h>top){top=h;f.crown=[p[i],p[i+1],p[i+2]]}}f.chin=f.near([0,6.14,1.50]).at
 f.height=len(sub(f.crown,f.chin));return f}
SI.figure={rest0:()=>rest0,quads:()=>faces0/* of that net, four points each */,shape:(n,w)=>target(n)||made(w<0&&made_(n+'<')?n+'<':n),load,make,refine,apply,bones:()=>({rig:H.rig,hand:H.hand,born:H.born,buffer:BUF[0],from:BUF[1],body:H.body,vertices:H.vertices,cage:low?low.cage.rest.length/3:0})/* skeleton.js */,follows,turned:(seat,q,w)=>sway(seat,nod(seat,q,w)),names:()=>[...Object.keys(H.targets),...[...Object.keys(MADE),...Object.keys(MORE())].filter(n=>!n.endsWith('<'))],sided:n=>!!H.targets['l-'+n]||PAIRS.some(([a])=>H.targets['l-'+n+'-'+a])||SIDED.has(n),knows:n=>{try{shapes({[n]:1});return true}catch{return false}},restOf:()=>restFine,ear:earOf,balls:()=>['l','r'].map(k=>[H.helpers[`helper-${k}-eye`],Object.keys(H.helpers).filter(n=>n.includes(`-${k}-`)&&/eye|lid/.test(n)).flatMap(n=>H.helpers[n])])/* the points of the two eyes, and all that goes with an eye: the hinges of the lids, the lashes */,get points(){return H.body},/* and so many of its points belong to the net refined once */get mid(){return restMid.length/3},facesOf:()=>trisFine/* its triangles; the first points of both are those of the coarse net */}
}
