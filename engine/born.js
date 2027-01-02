/* A head as people have them. The kit's head is one modelled face with some 270 swellings and hollows that a hand made, and whatever they are mixed to, the mixture looks modelled. Here is what heads have in common and how they differ, measured:
   the mean head and the hundred ways of differing (principal components) of the ICT Face Model Light of the University of Southern California (MIT licence), laid on the points of this library's own net by tools/build-born.py.

   figure.js makes its head as before, with every word of spec.body, and hands it over: SI.born.head(P, R0, who, net). That head is read as a wish ("so much broader than the usual, a nose so much longer"), and the wish is granted in shapes that heads have:
     what can be said in them is said in them (ridge regression: a slider asks, the hundred shapes answer together), a part of the rest is kept as it is (REST);
     and what nobody asked for is chance: everybody has his own hundred numbers from the seed, but for the few directions in which peoples and the sexes differ, where the wish alone counts (QUIET).
   The measured heads are those of grown people. A child is made as the grown person it will be (big: the kit's head with the same words at 25), and that head is taken back to its age: the mean head of girls and of boys at 1, 2, 3, 4, 6 ... 18 years, from published measures of growing heads
   (55 of them, each with its source, in docs/GROWTH.md), and what is this person's own goes along, as much smaller as the face is. So the same seed is the same person at four, at fourteen and at forty.
   spec.body.born: a list of numbers (standard deviations) instead of chance, for one certain person; or false: the kit's own head. spec.body.unlike 0..1.5 (.8): how far from the usual chance may take somebody.

   What the coarse net cannot hold of the mean head (.17 mm in the mean, .8 at the wings of the nose) comes back on the net refined once: SI.born.fine(pm, axes). */
{
const {clamp,mix,smooth,random,normal}=SI
const LAMBDA=.0143,REST=.30,WILD=.8,CHILD=.80
let B=null
/* The file: where its points are, the mean, the hundred shapes, and the sums that a reading needs. */
/* An eye is one thing (tools/born/lids.py): the ways in which lids lie about their ball, for the region of the eye alone, each as large as one standard deviation. */
const lidsOf=(Y,at)=>{const{n,K}=Y,m=Float32Array.from(at(Uint8Array,Y.m,n),v=>v/255),v=at(Int8Array,Y.at,K*n*3),P=new Float32Array(K*n*3),G=new Float64Array(K*K);for(let k=0,o=0;k<K;k++)for(let i=0;i<n*3;i++,o++)P[o]=v[o]*Y.size[k];let sum=0;const w=m.map(x=>Math.max(.15,x));for(const x of w)sum+=x;
 for(let a=0;a<K;a++)for(let b=0;b<=a;b++){let t=0;for(let i=0;i<n;i++){const p=(a*n+i)*3,q=(b*n+i)*3;t+=w[i]*(P[p]*P[q]+P[p+1]*P[q+1]+P[p+2]*P[q+2])}G[a*K+b]=t}/* they are at right angles to one another: the diagonal is enough */const d=Float64Array.from({length:K},(_,k)=>1/(G[k*K+k]+LIDS.doubt**2*sum));return{n,K,rows:at(Uint16Array,Y.rows,11*28),sides:[at(Uint16Array,Y.l,n),at(Uint16Array,Y.r,n)],m,w,P,d}}
const LIDS={doubt:.0012/* dm: what is less than this is no reason to call an eye rare */,far:2.1/* no way goes further than so many standard deviations */,all:1.12/* nor all together further than the most unusual tenth of people */}
const kit=()=>{if(B!==null)return B;const{buffer,from,born:J,vertices}=SI.figure.bones();if(!J)return B=false;const at=(T,o,n)=>new T(buffer.slice(from+o,from+o+n*T.BYTES_PER_ELEMENT)),n=J.n,K=J.K,wide=([o,s],n)=>Float32Array.from(at(Int16Array,o,n),v=>v*s/32767),w=Float32Array.from(at(Uint8Array,J.w,n),v=>v/200),G=at(Float32Array,J.gram,K*K)
 const M=at(Int8Array,J.modes,n*K*3),size=Float32Array.from(J.size)
 /* (G + lambda)^-1 by Cholesky, once */const L=new Float64Array(K*K);for(let i=0;i<K;i++)for(let j=0;j<=i;j++){let v=G[i*K+j]+(i===j?LAMBDA:0);for(let k=0;k<j;k++)v-=L[i*K+k]*L[j*K+k];L[i*K+j]=i===j?Math.sqrt(v):v/L[j*K+j]}
 const solve=y=>{const x=Float64Array.from(y);for(let i=0;i<K;i++){for(let k=0;k<i;k++)x[i]-=L[i*K+k]*x[k];x[i]/=L[i*K+i]}for(let i=K-1;i>=0;i--){for(let k=i+1;k<K;k++)x[i]-=L[k*K+i]*x[k];x[i]/=L[i*K+i]}return x}
 const F=J.fine,E=J.moods,W=J.grow,Y=J.lids;return B={quiet:J.quiet,common:J.common,lids:Y&&lidsOf(Y,at),grow:W&&{ages:W.ages,K:W.K,size:W.size,f:W.f,mean:wide(W.mean,n*3),woman:W.woman&&wide(W.woman,n*3),v:at(Int8Array,W.at,W.K*n*3)},moods:E&&{at:new Map(E.names.map((x,i)=>[x,i])),size:E.size,v:at(Int8Array,E.at,n*3*E.names.length)},n,skin:J.skin,K,ix:at(Uint16Array,J.ix,n),mean:wide(J.mean,n*3),ref:wide(J.ref,n*3),M,size,w,solve,fine:{ix:at(Uint16Array,F.ix,F.n),v:at(Int8Array,F.v,F.n*3),s:F.s},vertices}}
/* How much of each shape is in a displacement of the points (their order: B.ix). */
const shares=SI.loop('bornRead',{M:'i8',W:'f32',size:'f64',K:'int',L:'int',N:'int',y:'f64 out'},(M,W,size,K,L,N,y)=>{/* L: from shape to shape; N: the same, or up to three less, a multiple of four */for(let m=0;m<K;m++){const o=m*L;let a=0,b=0,c=0,d=0;for(let k=0;k<N;k+=4){a+=M[o+k]*W[k];b+=M[o+k+1]*W[k+1];c+=M[o+k+2]*W[k+2];d+=M[o+k+3]*W[k+3]}y[m]=(a+b+(c+d))*size[m]}return 0})
const laid=SI.loop('bornLay',{D:'f32 inout',M:'i8',s:'f64',K:'int',L:'int'},(D,M,s,K,L)=>{for(let m=0;m<K;m++){const o=m*L,v=s[m];if(Math.abs(v)<1e-9)continue;for(let k=0;k<L;k++)D[k]+=M[o+k]*v}return 0})
const read=D=>{const{n,K,M,size,w}=B,y=new Float64Array(K),W=new Float32Array(n*3);for(let i=0,k=0;i<n;i++)for(let c=0;c<3;c++,k++)W[k]=D[k]*w[i];shares(M,W,B.size64??=Float64Array.from(size),K,n*3,n*3&~3,y);return B.solve(y)}
const lay=(D,x,by=1)=>{const{n,K,M,size}=B,s=new Float64Array(K);for(let m=0;m<K;m++)s[m]=Math.abs(x[m])<1e-4?0:x[m]*size[m]*by;laid(D,M,s,K,n*3)}
/* WHAT IS ASKED OF ONE PART OF THE FACE STAYS THERE. A longer nose is said in the hundred shapes like anything else, but they are shapes of whole heads, and a hair's breadth of the answer would be found at the nape: that is not what a slider means, and a collar would be made anew for it.
   So the words for the parts are heard part by part, each with a border on the standard head: |x|, y and z from .. to, and how softly it ends (last: below). */
const ZONES={asym:[/^asym-/,[-1,9],[4,9],[-9,9],.2]/* one side against the other: the hundred shapes hardly know that, so it is taken as it is said */,nose:[/^nose/,[-1,.30],[6.85,7.44],[1.20,9],.24,.10],eye:[/^(eye|x-eye)/,[-1,.72],[7.04,7.60],[.80,9],.24],mouth:[/^(mouth|x-mouth|x-lip|lip)/,[-1,.42],[6.47,6.84],[1.10,9],.22,.16],chin:[/^(chin|jaw)/,[-1,.80],[6.22,6.70],[.45,9],.20],cheek:[/^cheek/,[.12,.85],[6.52,7.30],[.60,9],.24,.20],brow:[/^(forehead|temple)/,[-1,.85],[7.35,8.2],[.40,9],.30],ear:[/^ear/,[.62,9],[6.85,7.45],[-.05,.72],.14]}
const zone=n=>{n=n.replace(/^[lr]-/,'').replace(/<$/,'');for(const z in ZONES)if(ZONES[z][0].test(n))return z;return null}
const kept=new Map(),edges=z=>(B.edges??={})[z]??=(()=>{const[,X,Y,Z,s,under=s]=ZONES[z],R=SI.figure.rest0(),m=new Float32Array(B.n),in_=(v,[a,b],u=s)=>smooth(a-u,a,v)*smooth(b+s,b,v);for(let i=0;i<B.n;i++){const o=B.ix[i]*3;m[i]=in_(Math.abs(R[o]),X)*in_(R[o+1],Y,under)*in_(R[o+2],Z)*(z==='nose'?mix(1,smooth(.24,.11,Math.abs(R[o])),smooth(7.03,7.20,R[o+1]))/* between the eyes the nose is narrow: no word about it opens a lid */:1)}return m})()
/* An ear is taken as it is said too: how ears are made is hardly in the hundred shapes. */
const plainly=z=>z==='asym'||z==='ear',put=(T,at,name,w)=>{const t=SI.figure.shape(name,w);if(t)for(let i=0;i<t[0].length;i++){const o=at[t[0][i]]*3;if(o>=0)for(let c=0;c<3;c++)T[o+c]+=t[1][i*3+c]*w/1000}}
/* A SLIDER GOES AS FAR AS IT SAYS. Of what a word asks the hundred shapes and the rest give back a third to two thirds: for the small words of chance that is right, the shapes have a chance of their own. But who pushes a slider to its end wants all of it.
   So the further a word goes from the usual the more of what is missing is added, in the same forms: from a quarter on, all of it at nine tenths (at most twice). */
const GAIN={chin:1.4,brow:1.5}/* whole jaws and foreheads go far enough */,gains=new Map(),strong=(z,at,name,w)=>{const far=smooth(.25,.9,Math.abs(w));if(!far)return w;const key=name+(w<0?'<':'>');let g=gains.get(key);if(g===undefined){const{n}=B,T=new Float32Array(n*3),A=new Float32Array(n*3),m=edges(z),rest=z==='mouth'?REST*.4:REST;put(T,at,name,Math.sign(w));lay(A,read(T));let a=0,b=0,top=0;for(let k=0;k<n*3;k+=3)top=Math.max(top,T[k]**2+T[k+1]**2+T[k+2]**2);/* there where it does most */for(let i=0,k=0;i<n;i++,k+=3)if(T[k]**2+T[k+1]**2+T[k+2]**2>top*.4)for(let c=k;c<k+3;c++){a+=T[c]*(rest*T[c]+A[c]*m[i]*(1-rest));b+=T[c]*T[c]}g=b?clamp(.95*b/Math.max(a,1e-9),1,GAIN[z]||2):1;gains.set(key,g)}return w*mix(1,g,far)}
const MEASURED=new Set(['lips-full','mouth-narrow'])/* what figure.js says of the lips of peoples, in measured millimetres */;const placesOf=()=>B.at??=(()=>{const a=new Int32Array(B.vertices).fill(-1);B.ix.forEach((v,i)=>a[v]=i);return a})();
const answer=(z,list)=>{const key=JSON.stringify(list);let v=kept.get(key);if(v){kept.delete(key);kept.set(key,v);return v}const{n,ix}=B,at=placesOf(),T=new Float32Array(n*3);for(const[name,w]of list)put(T,at,name,plainly(z)?w:strong(z,at,name,w));
 const x=read(T),A=new Float32Array(n*3),m=edges(z),R0=SI.figure.rest0();lay(A,x);v=T;const far=z==='eye'?n:B.skin/* the ball of the eye is no part of the nose */;const rest=z==='mouth'?REST*.4/* round the lips the kit's own form shows as lumps */:REST;const deep=z==='nose'?i=>smooth(1.05,1.28,R0[ix[i]*3+2])*smooth(7.62,7.48,R0[ix[i]*3+1])/* not the throat behind it, nor the brow over it (the hair is laid from there) */:()=>1;for(let i=0,k=0;i<n;i++){const w=deep(i);for(let c=0;c<3;c++,k++)v[k]=plainly(z)?T[k]:w*(rest*T[k]+(i<far?A[k]*m[i]*(1-rest):0))}kept.set(key,v);if(kept.size>24)kept.delete(kept.keys().next().value);return v}
/* The directions in which the three base heads and the sexes differ, as shapes, each at right angles to the ones before; then those of the words that likeness.js throws for every people with the spread that was measured there (how broad a nose is, how far it stands out, how full the lips are): of these chance keeps half.
   In each the last number says how much of it is taken away. */
let ways=null;const quiet=()=>{if(ways||B.quiet)return ways||B.quiet/* worked out once, by tools/build-born.py */;const list=[];for(const[bones,female]of[[[1,0,0],0],[[0,1,0],0],[[0,0,1],0],[[1,0,0],1],[[0,1,0],1],[[0,0,1],1]]){let D=null;tell=d=>{D=d};SI.figure.make({age:25,female,bones,weight:.5,muscle:.5,shapes:{},pose:{}});tell=null;list.push(read(D))}
 const K=B.K,mean=new Float64Array(K),out=[];for(const v of list)for(let i=0;i<K;i++)mean[i]+=v[i]/6;for(const v of list){const u=v.map((x,i)=>x-mean[i]);for(const o of out){let d=0;for(let i=0;i<K;i++)d+=u[i]*o[i];for(let i=0;i<K;i++)u[i]-=d*o[i]}let l=0;for(const x of u)l+=x*x;l=Math.sqrt(l);if(l>.6)out.push([...u].map(x=>x/l))}const own=(v,by)=>{const u=Float64Array.from(v);for(const o of out){let d=0;for(let i=0;i<K;i++)d+=u[i]*o[i];for(let i=0;i<K;i++)u[i]-=d*o[i]}const l=Math.hypot(...u);if(l>.3){const w=[...u].map(x=>x/l);w[K]=by;out.push(w)}};for(const o of out)o[K]=.85;if(B.grow?.woman)own(read(B.grow.woman),.85);const at=placesOf();for(const l of LOUD){const T=new Float32Array(B.n*3);for(const name of l)put(T,at,name,1);own(read(T),.5)}return ways=out};let tell=null
const LOUD=[['nose-width3-incr','nose-volume-incr'],['nose-scale-depth-incr'],['mouth-upperlip-height-incr','mouth-upperlip-volume-incr'],['mouth-lowerlip-height-incr','mouth-lowerlip-volume-incr'],['lips-forward'],['nose-scale-vert-incr']]
const chance=(seed,wild)=>{const r=random((seed>>>0^0x51ed270b)>>>0),x=new Float64Array(B.K);for(let i=0;i<B.K;i++)x[i]=clamp(normal(r),-2.2,2.2)*wild*mix(.55,1.05,smooth(0,24,i))/* the first shapes are the whole build of a head, and that likeness.js has thrown already: with both, faces came out half as different again as people are (tables of Farkas) */;for(const o of quiet()){let d=0;for(let i=0;i<B.K;i++)d+=x[i]*o[i];for(let i=0;i<B.K;i++)x[i]-=(o[B.K]??.85)*d*o[i]}return x}
/* His seat: how the head lies against the measured one (nod and place; heads are true to size). */
const seatOf=(P,R0,ref=B.ref)=>{const{ix,w,skin}=B;let W=0,ay=0,az=0,by=0,bz=0;for(let i=0;i<skin;i++){if(w[i]<.5)continue;const o=ix[i]*3;W++;ay+=P[o+1];az+=P[o+2];by+=R0[o+1]+ref[i*3+1];bz+=R0[o+2]+ref[i*3+2]}ay/=W;az/=W;by/=W;bz/=W;let c=0,s=0;for(let i=0;i<skin;i++){if(w[i]<.5)continue;const o=ix[i]*3,y=P[o+1]-ay,z=P[o+2]-az,Y=R0[o+1]+ref[i*3+1]-by,Z=R0[o+2]+ref[i*3+2]-bz;c+=y*Y+z*Z;s+=y*Z-z*Y}const a=Math.atan2(s,c);return{ay,az,by,bz,c:Math.cos(a),s:Math.sin(a)}}
/* What a face does, by the names it has always had here, in the measured expressions of the same model (their names are those of the usual blend shapes, .L and .R together where a name has no side). At 1 each goes as far as the old one did:
   a full smile takes the corner of the mouth 7 mm outwards, 11 up and 8 back. */
const DO={'lower-lid-rise':{eyeSquint:.36},'x-mouth-smile':{}/* the kit's second half of a smile, which goes with the first there: here it is in the measured one */,'x-mouth-corner-puller':{mouthSmile:.95,cheekSquint:.30,mouthDimple:.10},'x-lip-lift':{lipAlone:.66},'cheek-smile':{cheekRaiser:.55},'cheek-raise':{cheekRaiser:.50,eyeSquint:.45},'mouth-lift':{mouthSmile:.42},'x-eye-slit':{eyeSquint:1},'x-eye-opened-up':{eyeWide:.4},'x-eye-closure':{eyeSquint:.3},
 'x-eyebrows-down':{browDown:1},'x-eyebrows-extern-up':{browOuterUp:.75},'x-eyebrows-inner-up':{browInnerUp:.7},'x-eyebrows-up':{browOuterUp:.55,browInnerUp:.15},'x-mouth-compression':{mouthPress:.8,mouthRollUpper:.15,mouthRollLower:.2},'x-mouth-depression':{mouthFrown:1},'x-mouth-depression-retraction':{mouthLowerDown:1},
 'x-mouth-elevation':{mouthUpperUp:1,noseSneer:.3},'x-mouth-eversion':{mouthFunnel:.5,mouthShrugLower:.3},'x-mouth-open':{jawOpen:1},'x-mouth-parling':{mouthUpperUp:.55,mouthLowerDown:.45},'x-mouth-part-later':{jawOpen:.1,mouthUpperUp:.9,mouthLowerDown:.9},'x-mouth-protusion':{mouthFunnel:1},'x-mouth-pursing':{mouthPucker:1},
 'x-mouth-retraction':{mouthStretch:.3,mouthDimple:.5},'x-mouth-upward-retraction':{mouthSmile:.6,mouthUpperUp:.45,mouthLowerDown:.45},'x-nose-elevation':{noseSneer:.5}}
const plain=n=>{const m=/^([lr])-(.*)$/.exec(n)||/^(x-(?:eye|eyebrows|nose))-(left|right)-(.*)$/.exec(n);return!m?[n,'']:m.length===3?[m[2],m[1]==='l'?'_L':'_R']:[m[1]+'-'+m[3],m[2]==='left'?'_L':'_R']},mood=n=>DO[plain(n)[0]]
const moods=s=>s.spec?.born!==false&&s.born!==false&&s.body?.born!==false&&!!kit()?.moods
/* -> their sum on the points (dm) */
const moved=list=>{const{n,moods:J}=B,W=new Map(),D=new Float32Array(n*3);for(const[name,w]of list){const[id,side]=plain(name),to=DO[id];for(const k in to)for(const e of J.at.has(k)?[k]:side?[k+side]:[k+'_L',k+'_R'])W.set(e,(W.get(e)||0)+w*to[k])}for(const[e,w]of W){const alone=e.startsWith('lipAlone'),i=J.at.get(alone?'mouthUpperUp'+e.slice(8):e),s=w*J.size[i];if(i===undefined||Math.abs(w)<1e-3)continue;const o=i*n*3;if(alone){/* the lip alone: the wings of the nose, which go up with it in life, stay where they are */const m=B.under??=(()=>{const R=SI.figure.rest0();return Float32Array.from(B.ix,v=>smooth(6.93,6.70,R[v*3+1]))})();for(let j=0;j<n;j++){const a=s*m[j];if(a)for(let k=j*3;k<j*3+3;k++)D[k]+=J.v[o+k]*a}}else for(let k=0;k<n*3;k++)D[k]+=J.v[o+k]*s}
 smileStretch(list,D)
 return D}
// The pull of a smile and the stretch across the teeth are separate.
// Follow the corners back around the arch and let the middle of the
// lips lag behind. As the lips part, the upper rim clears the crowns
// and the lower lip follows the curve of their cutting edges.
function smileStretch(list,D){
 const shape=Object.fromEntries(list),pull=shape['x-mouth-corner-puller']||0
 if(pull<=.15)return
 const active=smooth(.15,.36,pull),wide=clamp(shape['x-mouth-retraction']||0)
 const lift=clamp((shape['x-lip-lift']||0)+.5*((shape['l-x-lip-lift']||0)+(shape['r-x-lip-lift']||0)))
 const lower=clamp(shape['x-mouth-depression-retraction']||0),R=SI.figure.rest0()
 const sides=['r-','l-'].map(side=>clamp((shape['cheek-raise']||0)+(shape[side+'cheek-raise']||0)))
 const soft=t=>Math.exp(-t*t),mouth=clamp(.65*lift+.72*lower)
 const grin=clamp(pull+.35*wide),shut=1-smooth(.025,.38,mouth)
 for(let i=0;i<B.skin;i++){
  const r=B.ix[i]*3,x=Math.abs(R[r]),y=R[r+1],z=R[r+2],sign=Math.sign(R[r])
  if(x>.56||y<6.13||y>7.12||z<.96)continue
  const w=active*smooth(.96,1.22,z),u=y-6.61,t=clamp(x/.25)
  const lips=soft(u/.134)*smooth(.46,.25,x),edge=soft((x-.245)/.13)*soft(u/.135)
  const cheek=sides[sign>0?1:0]*soft((x-.355)/.14)*soft((y-6.92)/.135)
  const part=mouth*smooth(.28,.11,x)*smooth(6.45,6.575,y)*smooth(6.765,6.645,y)
  const top=smooth(6.597,6.627,y)
  const wing=soft((x-.198)/.056)*soft((y-6.608)/.065)
  // Tension gathers just outside the commissure, even with the
  // lips closed. Spread the soft chin pad without widening the jaw.
  const pad=soft((y-6.335)/.121)*smooth(.31,.14,x)*smooth(6.13,6.25,y)
  const dimple=soft((x-.278)/.046)*soft((u-.008)/.065)
  // A closed corner tucks in. As the lips part, let it travel
  // out and around the dental arch with the lifted cheek.
  const rim=shut*grin*soft(x/.22)*soft(u/.10)
  const shoulder=mouth*soft((x-.133)/.086)*soft((u-.028)/.064)
  // Parted lips leave each other right at the corner. The lower one
  // hangs in a bow between the two corners, drawn thin over the teeth,
  // and the upper one lies almost straight.
  const along=x/.245,under=smooth(6.622,6.598,y)
  const bow=mouth*smooth(.30,.72,along)*smooth(.98,.76,along)
  const hang=under*smooth(6.33,6.56,y),thin=under*mouth*smooth(6.26,6.44,y)*smooth(.34,.20,x)
  const j=i*3
  const turn=edge*smooth(.074,.21,x)
  D[j+2]-=Math.min(0,D[j+2])*(.19+.21*shut)*turn*w
  D[j]+=w*sign*((.012-.016*shut)*wide*lips*t+(.028-.070*shut)*pull*edge*t+.014*grin*pad*clamp(x/.16)+.008*cheek)
  D[j+1]+=w*(.041*cheek+(.046+.059*shut)*grin*edge*t*t-.009*shoulder*top-.39*rim*u+.006*grin*pad
             -(.009+.006*shut)*pull*lips*(1-t*t)+part*(.019+.004*top)-.014*wing*mouth*(2*top-1)
             -.040*bow*hang+.010*bow*top*smooth(6.80,6.66,y)+.34*thin*clamp(6.604-y,0,.13))
  D[j+2]+=w*(.008*cheek+.006*grin*turn-.008*part-.017*rim-(.007+.014*shut)*grin*dimple-.014*grin*pad*soft(x/.15))
 }
}
/* The mean head at an age, and that of the grown: [where its points are against the standard net, how big its face is against a grown one] */
const FACE=[.71,.745,.775,.80,.84,.87,.905,.94,.97,.99,1,1]
const mean=(age,fem)=>{const{ages:A,K,size,f,mean,v}=B.grow,L=A.length;let i=0;while(i<L-2&&age>A[i+1])i++;const t=clamp((age-A[i])/(A[i+1]-A[i])),D=mean.slice();for(let k=0,o=0;k<K;k++,o+=D.length){const at=s=>mix(f[s*L+i][k],f[s*L+i+1][k],t),w=mix(at(0),at(1),fem)*size[k];for(let j=0;j<D.length;j++)D[j]+=v[o+j]*w}return[D,mix(FACE[i],FACE[i+1],t)]}
/* THE HAIR UNDER THE CAP. Who is scanned wears a cap, and the hair under it is measured with the head: the mean of the scans is 158 mm broad and its crown stands 115 mm (women) to 118 (men) over the eyes, where the callipers of the American army find 154 and 148 of breadth and 232 and 219
   from the crown to the chin (ANSUR II; for children AnthroKids). But the skull is a dome that keeps its breadth far up: seventy millimetres over the eyes it still has nine tenths of it. So the hair is taken off like a shell, as thick above as at the sides, and what is left is laid on the skull of the scans: wide, by how high over the eyes
   (dm), how much broader a skull is than this library's mean has it; top and back: how much lower the crown, and how much shorter the back. Men, women, boys, girls. */
const CAP={at:[.10,.25,.40,.55,.70,.80,.90],wide:[[0,0,0,.006,.02,.037,.06],[.006,.014,.018,.03,.05,.075,.11]],top:[.03,-.065,-.01,-.045],back:[.05,.02]},caps=[],cap=(fem,kid=0)=>caps[fem+kid*2]??=(()=>{const R=SI.figure.rest0(),{ix,skin,n,mean}=B,D=new Float32Array(n*3),W=CAP.wide[fem],A=CAP.at;for(let i=0;i<skin;i++){const o=ix[i]*3,x=R[o]+mean[i*3],y=R[o+1]+mean[i*3+1],z=R[o+2]+mean[i*3+2],back=smooth(.55,-.45,z),e=y-7.27;
 D[i*3+1]=-CAP.top[fem+kid*2]*smooth(7.62,8.62,y)*mix(.85,1,smooth(1.35,.55,z));let j=0;while(j<A.length-2&&e>A[j+1])j++;const t=smooth(A[j],A[j+1],e),w=smooth(mix(7.15,6.85,back),mix(8.05,7.75,back),y);D[i*3]=x*mix(W[j],W[j+1],t)*smooth(A[0]-.25,A[0],e)*smooth(1.2,.4,z);D[i*3+2]=CAP.back[fem]*w*back;corners(D,i,x,y,z,fem,kid)}return D})()
/* THE CORNERS OF THE FOREHEAD. Taking the hair off like a shell also took bone from the temples and the upper corners of the forehead,
   where nobody wore hair or cap: seen from above the brow ran back like an egg. The hairline of 102 people, marked from the front, in
   three quarters and in profile (Face Research Lab London Set, CC BY 4.0), says where the skin really is: on the surface of the scans
   up to 55 degrees from straight ahead, and back on this head at the ear. CORNER: mm outwards from an axis 60 mm behind the eyes, rows
   from 10 mm under the eyes to 110 above, columns from 0 to 90 degrees; men, women. Read as a smooth net, so that no crease shows. */
const CORNER=[[0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,.2,.2,0,0,0],[0,0,0,.2,.7,1.1,.9,.2,0,0],[0,0,0,1,2.4,2.8,1.9,.5,0,0],[0,0,0,1.5,3.8,4.7,3.3,1,0,0],[0,0,0,1.7,5.9,7.4,5.2,2,.1,0],[0,0,.3,3.3,8,9,6.3,2.5,.2,0],[0,0,1,4.5,8.9,9.4,6.2,2.6,.3,0],[0,0,1.4,4.5,7.7,7.5,5.1,2.2,.2,0],[0,0,1.3,3.3,5.1,5,3.3,1.4,.1,0],[0,0,.6,1.7,2.6,2.4,1.6,.7,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0]]
const cornerAt=(h,a)=>{const B3=t=>{const u=1-t;return[u*u*u/6,(3*t*t*t-6*t*t+4)/6,(3*u*u*u-6*u*u+4)/6,t*t*t/6]},i=Math.floor(h),j=Math.floor(a),p=B3(h-i),q=B3(a-j);let s=0;for(let y=0;y<4;y++){const R=CORNER[i-1+y];if(R)for(let x=0;x<4;x++)s+=p[y]*q[x]*(R[Math.min(9,Math.abs(j-1+x))]||0)}return s}
/* rest is the head upright and as large as the figure's own: lean and scale lead from there to the one that stood before the camera */
function corners(D,i,x,y,z,fem,kid){const t=[.0496,.0959][fem],k=[1.105,1.011][fem],u=y-7.285,v=z-1.267,h=(u+v*t)*k,Z=(v-u*t)*k+.6,X=Math.abs(x)*k,a=Math.atan2(X,Z)*18/Math.PI;if(h<-.3||h>1.2||a>10)return;const d=cornerAt(h*10+1,a)*[1,.95][fem]*(kid?.75:1)*.01/k,r=Math.hypot(X,Z);if(!d)return;const o=Z/r*d;D[i*3]+=Math.sign(x)*X/r*d;D[i*3+1]+=-o*t;D[i*3+2]+=o}
/* The side of the forehead keeps its breadth well above the brow. At the
   temples the orbit and ear hold it still below. Above, the same arc runs
   round to the parietal bones and dies out before the crown. Distances are
   per side in mm. Use the mean as a map, so both arcs meet smoothly even
   on a tilted or unusually high head. */
function forehead(N,R,who,size,young){
 const s=who.spec,{mean:M,ix,skin}=B,amount=k=>clamp(s[k]??s.body?.[k]??0,-6,7)
 const low=amount('temple_mm')+1.25*(1-young),high=amount('forehead_mm')+2.35*(1-young)
 const breadth=clamp(s.cap_mm??s.body?.cap_mm??0,-12,10)
 const turn=amount('brow_turn_mm')
 if(!low&&!high&&!breadth&&!turn)return
 for(let i=0,k=0;i<skin;i++,k+=3){
  const o=ix[i]*3,y=R[o+1]+M[k+1]
  // The whole dome narrows together above the forehead. Ease through
  // the midline so the top remains round even with a large change.
  if(breadth&&y>7.93)N[k]+=.01*size*breadth*(2*smooth(-.54,.54,R[o]+M[k])-1)*smooth(7.93,8.29,y)
  if(y<=7.29||y>=8.43)continue
  const x=R[o]+M[k],z=R[o+2]+M[k+2],a=Math.abs(x)
  const w=smooth(.14,.6,a)*smooth(-.36,.54,z)*smooth(7.29,7.56,y)*smooth(8.43,8.05,y)
  N[k]+=Math.sign(x)*.01*size*w*mix(low,high,smooth(7.54,7.93,y))
  // Start turning the brow back well before the temple. The
  // centre stays still, as do the orbits and the side of the skull.
  if(turn)N[k+2]-=.01*size*turn*smooth(.02,.61,a)*smooth(.55,1.05,z)*
   smooth(7.30,7.58,y)*smooth(8.42,8.03,y)
 }
}
/* WHERE THE EARS SIT. Under that cap the ears of the scans were pressed down: their middle lies 30 mm under the eyes, and in the profiles of 27 people photographed upright (Face Research Lab London Set, CC BY 4.0) it is 13 (men) and 20 (women), and 4 mm further back; the army's callipers say the same of the notch before the ear.
   So they are lifted with the skin round them: up, back (dm), men and women. */
const EAR=[[.165,.045],[.10,.045]],ears=fem=>ears[fem]??=(()=>{const R=SI.figure.rest0(),{ix,skin,n}=B,D=new Float32Array(n*3),[u,b]=EAR[fem];for(let i=0;i<skin;i++){const o=ix[i]*3,x=Math.abs(R[o]),y=R[o+1]-7.12,z=R[o+2]-.38;if(x<.35)continue;const far=Math.hypot(Math.max(0,Math.abs(y)-.30)/(y>0?.62:.50),Math.max(0,Math.abs(z)-.27)/.46),w=smooth(1,0,far)*smooth(.40,.66,x);D[i*3+1]=u*w;D[i*3+2]=-b*w}return D})()
/* WHAT THE YEARS DO. Between twenty-five and eighty-five no place of a face moves more than some eight millimetres, and the skull not at all; but the lips sink back and their red gets low, the lip above gets long, the tip of the nose hangs while its wings go back, the edge of the
   jaw breaks where the jowl comes forward of it, the ears grow, and temples and cheek bones come out. MARKS: places on the standard head (the left side); YEARS: how far each has moved at 45, 65 and 85 against twenty-five, [out, up, forward] in millimetres, women first, then men.
   From the studies in docs/GROWTH.md, where each number has its source and how far it can be trusted. Between the marks the skin goes along (radial basis functions, the broad quiet kind); places without a number hold it: neck, crown and the back of the head.
   Nobody ages by the table: each part has its own pace, which the words age-skull, age-jowl, age-droop, age-sunken and head-age tell. */
const MARKS={bridge:[0,7.323,1.506],glabella:[0,7.427,1.517],mid:[0,7.066,1.608],tip:[0,6.938,1.68],base:[0,6.80,1.55],seam:[0,6.609,1.58],red:[0,6.70,1.597],low:[0,6.52,1.566],step:[0,6.42,1.48],chin:[0,6.271,1.483],under:[0,6.16,1.38],corner:[.266,6.605,1.43],wing:[.158,6.88,1.50],inner:[.158,7.266,1.398],outer:[.439,7.275,1.355],
 brow1:[.162,7.457,1.489],brow2:[.34,7.464,1.42],brow3:[.477,7.419,1.334],lid:[.31,7.165,1.43],trough:[.283,7.013,1.449],bone:[.616,6.949,1.129],cheek:[.556,6.724,1.122],back:[.538,6.526,.909],beside:[.388,6.45,1.24],jowl:[.339,6.291,1.053],notch:[.262,6.235,1.21],edge:[.44,6.413,.89],angle:[.607,6.70,.697],temple:[.60,7.45,1.10],
 ear:[.704,7.05,.692],earTop:[.80,7.36,.52],earLobe:[.70,6.83,.62],earBack:[.86,7.15,.40],fore:[0,7.661,1.526],fore2:[.354,7.668,1.403],top:[0,8.014,1.395]}
const YEARS={bridge:[[0,.3,.2],[0,.6,.5],[0,.7,.6]],glabella:[[0,.2,0],[0,.5,.2],[0,.7,.2]],mid:[[0,-.3,.9],[0,-.8,1.0],[0,-1.5,1.5]],tip:[[0,-1.5,.5],[0,-3.1,.1],[0,-4.4,0],[0,-1.3,.9],[0,-2.4,.9],[0,-3.3,1.1]],base:[[0,-1.2,-1.1],[0,-2.3,-2.7],[0,-3.0,-3.7],[0,-1.6,-.6],[0,-2.8,-1.8],[0,-3.4,-2.7]],
 seam:[[0,-2.4,-1.8],[0,-4.4,-4.0],[0,-5.6,-5.8],[0,-2.8,-1.0],[0,-4.9,-2.9],[0,-6.0,-4.5]],red:[[0,-3.2,-1.9],[0,-5.9,-4.2],[0,-7.8,-6.0],[0,-3.8,-1.1],[0,-6.8,-3.0],[0,-8.7,-4.8]],low:[[0,-1.6,-1.8],[0,-2.9,-4.0],[0,-3.6,-5.6],[0,-1.9,-.7],[0,-3.2,-2.5],[0,-3.7,-4.0]],step:[[0,-1.4,-1.2],[0,-2.5,-3.2],[0,-3.0,-4.3],[0,-1.8,-.3],[0,-3.0,-1.2],[0,-3.3,-1.8]],
 chin:[[0,-1.3,-.7],[0,-2.4,-2.5],[0,-2.6,-3.3],[0,-1.8,0],[0,-3.0,0],[0,-3.2,0]],under:[[0,-1.3,-.5],[0,-2.4,-1.8],[0,-2.6,-2.4],[0,-1.8,0],[0,-3.0,0],[0,-3.2,0]],corner:[[.8,-2.3,-2.5],[1.15,-4.3,-5.1],[1.0,-5.5,-6.6],[.9,-2.7,-1.6],[1.3,-5.0,-4.0],[1.15,-6.6,-5.4]],wing:[[.55,-1.0,-1.1],[1.2,-2.0,-2.7],[1.75,-3.0,-3.7],[.7,-1.0,-.6],[1.3,-1.4,-1.8],[1.85,-2.0,-2.7]],
 inner:[[.15,0,0],[.6,0,-.2],[1.1,0,-.2]],outer:[[-.45,-.1,.2],[-1.0,-.6,.4],[-1.6,-1.1,.6]],brow1:[[0,.4,.2],[0,1.2,.6],[0,1.7,1.0],[0,.2,.1],[0,.7,.2],[0,1.0,.4]],brow2:[[-.2,.1,.3],[-.3,.2,.6],[-.3,.3,.8]],brow3:[[-.4,-.5,.4],[-.6,-1.0,.8],[-.6,-1.4,.9]],lid:[[0,-.1,.2],[0,-.4,1.4],[0,-.6,1.8]],trough:[[.1,-.5,-.6],[.4,-1.4,-1.2],[.6,-1.9,-1.7],[.2,-.1,-.2],[.4,-.3,-.7],[.5,-.5,-1.2]],
 bone:[[-.5,-.5,-.85],[-1.0,-1.0,-1.7],[-1.2,-1.3,-2.0],[-.1,-.4,-.2],[-.4,-.7,-.7],[-.75,-.8,-1.3]],cheek:[[-.3,-.9,-1.2],[-.6,-1.7,-2.6],[-.6,-1.9,-3.0],[.6,-1.0,-.6],[.6,-1.4,-1.8],[.3,-1.6,-2.4]],back:[[0,-1.2,-1.1],[-.1,-2.6,-2.6],[0,-3.0,-3.0],[.7,-1.8,-1.0],[.8,-2.6,-2.2],[.5,-3.0,-2.6]],beside:[[.6,-1.5,-.8],[1.1,-2.7,-2.2],[1.5,-3.1,-2.7],[1.5,-1.8,0],[2.5,-2.0,-.8],[2.7,-2.4,-1.1]],
 jowl:[[1.4,-1.5,-.7],[3.0,-2.2,-1.6],[3.9,-2.6,-1.9],[1.9,-1.4,.1],[3.0,-1.7,-.4],[3.4,-2.0,-.6]],notch:[[.4,-1.0,-.9],[.2,-1.3,-2.4],[.3,-1.3,-2.9],[.7,-1.0,-.1],[.4,-.8,-.8],[.3,-.8,-1.0]],edge:[[.3,-1.4,-1.1],[.7,-2.6,-2.6],[1.0,-3.1,-2.9],[1.0,-1.9,-.8],[1.3,-2.5,-1.8],[1.2,-2.8,-2.1]],angle:[[.25,-1.0,-.8],[.9,-2.2,-1.8],[1.4,-2.7,-2.0],[.35,-1.6,-1.0],[1.0,-2.2,-1.9],[1.3,-2.6,-2.0]],
 temple:[[-1.2,-.1,.1],[-2.1,-.2,.2],[-2.6,-.2,.2],[-.7,-.2,.2],[-1.7,-.4,.3],[-2.4,-.6,.3]],ear:[[.4,-.1,-.3],[.8,-.2,-.6],[1.0,-.2,-.7]],earTop:[[.4,.6,-.6],[.8,1.2,-1.1],[1.1,1.8,-1.6]],earLobe:[[.4,-2.6,-.2],[.8,-5.3,-.4],[1.1,-7.9,-.5],[.4,-3.0,-.2],[.8,-5.9,-.4],[1.1,-8.9,-.5]],earBack:[[.5,-.4,-1.5],[1.0,-.9,-2.9],[1.4,-1.3,-4.3]],fore:[[0,0,.1],[0,0,.2],[0,0,.1]],fore2:[[-.2,0,.2],[-.4,0,.3],[-.5,0,.2]],top:[[0,0,0],[0,0,0],[0,0,0]]}
const PART={age_sunken:['base','seam','red','low','step','corner'],age_jowl:['beside','jowl','notch','edge','angle','cheek','back'],age_skull:['temple','bone','trough'],age_droop:['brow1','brow2','brow3','tip','wing','lid','outer'],ear_lobe_long:['earLobe','earTop','earBack']},STILL=[[0,8.35,.5],[0,7.9,-.7],[0,7.1,-.72],[0,6.45,-.40],[0,5.95,.98],[.5,5.95,.45],[.44,6.05,.78],[.62,8.05,.3],[.80,7.5,.0],[.62,6.75,-.25],[.35,8.05,1.05],[.30,5.75,.7]]
/* What a word for age is at most ages in people as they are drawn from chance (likeness.js). */
const PLAN={age_skull:[[46,0],[65,.45],[85,1.2]],age_jowl:[[46,0],[65,.43],[85,.93]],age_droop:[[46,0],[65,.24],[85,.79]],age_sunken:[[46,0],[65,.08],[85,.47]],ear_lobe_long:[[46,0],[65,.05],[85,.13]],head_age:[[24,0],[45,.34],[65,.65],[85,.90]]},line=(K,x)=>{let i=1;while(i<K.length-1&&K[i][0]<x)i++;const[a,b]=[K[i-1],K[i]];return mix(a[1],b[1],clamp((x-a[0])/(b[0]-a[0])))}
/* and what the years add there, in the mean, to the words for the parts of a head at 45, 65 and 85, women, then men (tools/years.cjs): said here in millimetres instead, so it is taken out of the words; what is one person's own stays in. */
const WORDS={'forehead-temple-incr':[0,-.05,-.1,0,-.05,-.1],'chin-prominent-decr':[0,.05,.09,0,0,-.01],'chin-bones-decr':[0,.03,.1,0,.02,.09],'jaw-taper':[.12,.19,.14,.37,.66,.65],'chin-jaw-drop-decr':[-.1,-.1,-.1,-.1,-.1,-.1],'cheek-volume-incr':[-.02,-.05,-.06,-.01,-.04,-.07],'cheek-inner-incr':[-.03,-.04,-.04,-.03,-.05,-.06],'nose-scale-vert-incr':[.01,.02,.05,.01,.02,.02],'nose-base-down':[.02,.05,.07,.02,.04,.05],'nose-volume-decr':[-.03,-.06,-.07,-.02,-.03,-.04],'eye-corner2-up':[-.04,-.07,-.08,-.04,-.07,-.08],'eye-push1-in':[.09,.17,.23,.09,.17,.23],'eye-push2-in':[.05,.1,.13,.05,.1,.13],'eye-eyefold-up':[-.09,-.11,-.11,-.09,-.11,-.11],'eye-eyefold-concave':[.02,.03,.07,.01,.02,.05],'eye-eyefold-angle-up':[-.06,-.08,-.09,-.06,-.08,-.09],'eye-bag-height-incr':[.09,.2,.28,.1,.21,.29],'mouth-upperlip-height-incr':[-.07,-.1,-.13,-.06,-.1,-.13],'mouth-lowerlip-height-incr':[-.02,-.04,-.07,-.02,-.04,-.05],'mouth-upperlip-volume-incr':[-.05,-.07,-.08,-.06,-.11,-.14],'mouth-lowerlip-volume-incr':[-.04,-.07,-.08,-.03,-.06,-.08],'mouth-cupidsbow-decr':[.12,.23,.3,.12,.23,.3],'mouth-philtrum-volume-incr':[-.06,-.11,-.13,-.05,-.09,-.11],'mouth-trans-down':[.02,.04,.02,.02,.04,.06],'mouth-trans-forward':[0,-.02,-.05,0,-.02,-.04],'mouth-laugh-lines-in':[.12,.2,.26,.12,.2,.26],'ear-scale-decr':[-.05,-.09,-.12,-.03,-.05,-.06],'head-scale-vert-incr':[-.07,-.07,-.06,-.05,-.05,-.03],'eye-scale-decr':[.01,.04,.08,.01,.02,.05],'ear-scale-vert-incr':[-.23,-.4,-.49,-.01,0,0],'chin-jaw-drop-incr':[.07,.21,.26,.08,.22,.28],'cheek-inner-decr':[.18,.25,.32,.16,.22,.29],'eye-eyefold-down':[.17,.33,.42,.17,.33,.42],'eye-eyefold-convex':[.07,.13,.17,.07,.13,.17],'eye-bag-incr':[.22,.39,.47,.22,.39,.47],'mouth-upperlip-volume-decr':[.08,.15,.2,.06,.11,.15],'forehead-temple-decr':[0,.07,.32,0,.06,.32],'cheek-volume-decr':[.06,.11,.26,.05,.09,.26],'eye-eyefold-angle-down':[.12,.23,.31,.12,.23,.31],'mouth-upperlip-height-decr':[.05,.1,.24,.04,.08,.23],'mouth-lowerlip-height-decr':[.01,.03,.09,.01,.02,.09],'cheek-trans-down':[.07,.13,.17,.07,.13,.17],'eye-corner2-down':[.06,.11,.15,.06,.11,.15],'eye-bag-height-decr':[-.07,-.09,-.09,-.06,-.07,-.07],'mouth-trans-backward':[0,.01,.04,0,.01,.05],'eye-scale-incr':[-.01,-.03,-.05,-.02,-.05,-.1],'eyebrows-trans-down':[.01,.03,.04,.02,.04,.05],'mouth-lowerlip-volume-decr':[.02,.03,.05,.02,.03,.04],'mouth-cupidsbow-incr':[-.05,-.06,-.06,-.06,-.08,-.08],'mouth-philtrum-volume-decr':[.07,.13,.18,.08,.14,.19],'eye-push1-out':[-.07,-.11,-.12,-.07,-.11,-.12],'eye-push2-out':[-.04,-.07,-.08,-.04,-.07,-.08],'mouth-scale-horiz-decr':[.03,.03,.03,.06,.06,.06],'ear-scale-incr':[0,0,0,.02,.04,.06],'chin-height-incr':[0,-.01,-.02,-.02,-.04,-.1],'nose-volume-incr':[0,.01,.01,.02,.04,.05],'cheek-bones':[.05,.07,.09,.05,.07,.09],'ear-lobe':[.01,.03,.03,.07,.13,.17],'nose-scale-depth':[.01,.03,.08,.01,.02,.02],'nose-point':[-.05,-.08,-.09,-.06,-.09,-.11],'nose-point-width':[.04,.07,.08,.03,.06,.07],'nose-width3':[.03,.05,.07,.03,.06,.08],'mouth-lowerlip-height':[-.04,-.07,-.14,-.04,-.07,-.14],'cheek-volume':[-.11,-.2,-.42,-.09,-.17,-.4],'mouth-upperlip-height':[-.02,-.04,-.06,-.02,-.03,-.07],'eye-corner2':[-.02,-.04,-.06,-.02,-.05,-.06]}
/* WHAT EVERYBODY HAS. Among the words that say who somebody is (likeness.js) are some that everybody gets, because they bring the modelled head to the measures of real people. This head has those measures by itself: eyes set apart twice stand at the temples. So it hears only what is said more or less than usual
   (B.common, tools/born/common.cjs). A list says that it was thrown in that way (body.typical, lib/person.cjs); any other is taken as it stands, and an empty one is the mean head. */
const WAYS=[['decr','incr'],['down','up'],['in','out'],['backward','forward'],['concave','convex'],['compress','uncompress']],turned=(k,to)=>{for(const w of WAYS)if(k.endsWith('-'+w[1-to]))return k.slice(0,-w[1-to].length)+w[to];return null}
const full=new Map(),whole=k=>{let n=full.get(k);if(n===undefined){n=k;if(!SI.figure.shape(k,1))for(const w of WAYS)if(SI.figure.shape(k+'-'+w[1],1)){n=k+'-'+w[1];break}full.set(k,n)}return n}/* 'nose-hump' is 'nose-hump-incr' */,HEAD=/^(head-(?!fat|age)|skull-|face-)/,ours=k=>HEAD.test(k)||zone(k)&&!/^asym/.test(k),signed=(shapes={})=>{const o={};for(const k in shapes){if(!ours(k))continue;const n=turned(k,1),q=n||whole(k);o[q]=(o[q]||0)+(n?-shapes[k]:shapes[k])}return o}/* two words for the two ways of one thing are one number, under the name of the way up, out, forward */
const typical=(shapes,s,age,fem)=>{const C=kit().common;if(!C||!(s.typical??s.body?.typical??s.spec?.body?.typical))return shapes;const o=signed(shapes),A=C.ages;let i=1;while(i<A.length-1&&A[i]<age)i++;const t=clamp((age-A[i-1])/(A[i]-A[i-1]));for(const k in C.words){const[m,f]=C.words[k];o[k]=(o[k]||0)-mix(mix(m[i-1],m[i],t),mix(f[i-1],f[i],t),fem)}const r={};for(const k in shapes)if(!ours(k))r[k]=shapes[k];for(const k in o){const v=o[k];let n=v<0&&turned(k,0);if(n&&!SI.figure.shape(n,1))n=null;if(Math.abs(v)>.002)r[n||k]=n?-v:v}return r}
const unyear=(shapes={},age,fem)=>{if(age<=25)return shapes;const o={...shapes};for(const k in WORDS){const v=WORDS[k],f=a=>age<45?v[a]*(age-25)/20:age<65?mix(v[a],v[a+1],(age-45)/20):mix(v[a+1],v[a+2],clamp((age-65)/20)),w=mix(f(3),f(0),fem);if(Math.abs(w)>.004)o[k]=(o[k]||0)-w}return o}
const stays=n=>/^(age-(skull|jowl|droop|sunken)|head-age-incr|ear-lobe-long)$/.test(n)?0:n==='age-hood'?.6:1
const web=()=>B.web??=(()=>{const R=SI.figure.rest0(),{ix,skin}=B,C=[],id=[];for(const k in MARKS)for(const e of[1,-1]){const[x,y,z]=MARKS[k];if(e<0&&!x)continue;C.push([x*e,y,z]);id.push([k,e])}for(const[x,y,z]of STILL)for(const e of x?[1,-1]:[1])C.push([x*e,y,z]);const L=C.length,phi=(a,b,c,q)=>Math.sqrt((a-q[0])**2+(b-q[1])**2+(c-q[2])**2+.0144),A=C.map((p,i)=>[...C.map(q=>phi(...p,q)),...C.map((_,j)=>i===j?1:0)])
 for(let i=0;i<L;i++){let m=i;for(let r=i+1;r<L;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];const d=A[i][i];for(let c=i;c<2*L;c++)A[i][c]/=d;for(let r=0;r<L;r++)if(r!==i){const f=A[r][i];if(f)for(let c=i;c<2*L;c++)A[r][c]-=f*A[i][c]}}
 const F=new Float32Array(skin*L),hold=new Float32Array(skin);for(let i=0;i<skin;i++){const o=ix[i]*3,x=R[o],y=R[o+1],z=R[o+2];for(let l=0;l<L;l++)F[i*L+l]=phi(x,y,z,C[l]);hold[i]=smooth(5.80,6.10,y+.30*(z<.4?.4-z:0))*smooth(8.3,7.9,y)*smooth(-.55,-.1,z)}return{id,L,inv:A.map(r=>Float64Array.from(r.slice(L))),F,hold}})()
let aged=null
const years=(age,fem,who)=>{const S=who.spec.shapes||who.spec.body?.shapes||{},word=k=>{const n=k.replace(/_/g,'-'),v=S[k==='head_age'?'head-age-incr':n];return v===undefined?0:v-line(PLAN[k],age)};const at=clamp(Math.max(25,age)+clamp(word('head_age')*55,-12,40),25,97);const pace={};for(const k in PART){const w=word(k);pace[k]=k==='ear_lobe_long'?w*2.2:w*.75/PLAN[k][2][1]}
 if(at<25.5&&Object.values(pace).every(v=>v<.02))return null;const key=[at,fem,...Object.values(pace)].join();if(aged?.key===key)return aged.D;const{id,L,inv,F,hold}=web(),{n,skin}=B,D=new Float32Array(n*3),T=new Float64Array(L*3),part={};for(const k in PART)for(const m of PART[k])part[m]=k;
 const f=v=>at<45?v[0]*(at-25)/20:at<65?mix(v[0],v[1],(at-45)/20):v[1]+(v[2]-v[1])*(at<85?(at-65)/20:1+(at-85)/40);id.forEach(([k,e],l)=>{const Y=YEARS[k],w=pace[part[k]]||0;for(let a=0;a<3;a++){const c=q=>{const o=Y.length>3&&q?3:0,v=[Y[o][a],Y[o+1][a],Y[o+2][a]];return f(v)*Math.max(.35,1+Math.min(0,w))+Math.max(0,w)*.75*mix(v[1],v[2],.5)};T[l*3+a]=mix(c(1),c(0),fem)*(a||e>0?1:-1)/100}})
 const W=new Float64Array(L*3);for(let i=0;i<L;i++)for(let j=0;j<L;j++){const v=inv[i][j];for(let a=0;a<3;a++)W[i*3+a]+=v*T[j*3+a]}for(let i=0;i<skin;i++){const h=hold[i];if(h<=0)continue;let x=0,y=0,z=0;for(let l=0,o=i*L;l<L;l++){const p=F[o+l];x+=p*W[l*3];y+=p*W[l*3+1];z+=p*W[l*3+2]}D[i*3]=x*h;D[i*3+1]=y*h;D[i*3+2]=z*h}aged={key,D};return D}
let last=null
/* -> how far the two places `mid` (the edge of the upper lip, the chin) were moved by what the face does: [up, forward], for the teeth */
let base=null
/* big: the head by everything but the words for its parts (near: [[name, weight] ...]); a child's is that of the grown person it will be */
/* The lips meet. In the mean of the scans they stand half a millimetre apart (some opened them a little), and no head of the hundred shapes knows that lips touch. LIP: the points where they do, from the middle to the corner, the upper lip and the lower. */
const LIP=[[474,3774,3773,3772,3771,6055,3770,3724,3723,3738,5311,3736],[493,3787,3781,3775,3742,3749,5286]],lips=()=>B.lips??=(()=>{const R=SI.figure.rest0(),{ix,skin}=B,at=new Map();for(let i=0;i<skin;i++)at.set(ix[i],i);const twin=v=>{let b=v,d=9;for(let i=0;i<skin;i++){const o=ix[i]*3,e=(R[o]+R[v*3])**2+(R[o+1]-R[v*3+1])**2+(R[o+2]-R[v*3+2])**2;if(e<d){d=e;b=ix[i]}}return b}
 const rows=[1,-1].map(s=>LIP.map(l=>l.map(v=>{const u=s>0?v:twin(v);return[Math.abs(R[v*3]),at.get(u)*3,R[v*3+1]]}))),move=[];for(let i=0;i<skin;i++){const o=ix[i]*3,x=R[o],a=Math.abs(x),y=R[o+1],z=R[o+2];if(a>.30||z<1.15||y<6.30||y>6.80)continue;const r=rows[x<0?1:0],line=(run(r[0],a,2)+run(r[1],a,2))/2,d=y-line,w=(d>0?smooth(.17,.01,d):smooth(.24,.01,-d))*smooth(1.15,1.34,z)*smooth(.30,.235,a);if(w>.003)move.push([i*3,x,x<0?1:0,(d>0?-1:1)*w/2])}return{rows,move}})(),run=(l,a,c,f=q=>q[c])=>{let i=1;while(i<l.length-1&&l[i][0]<a)i++;const p=l[i-1],q=l[i];return mix(f(p),f(q),clamp((a-p[0])/(q[0]-p[0]||1)))}
const shut=N=>{const{rows,move}=lips(),R=SI.figure.rest0(),{ix}=B,at=(q,c)=>R[ix[q[1]/3]*3+c]+N[q[1]+c],gap=rows.map(r=>{const[u,l]=r.map(l=>l.map(q=>[Math.abs(at(q,0)),0,at(q,1)])),end=Math.min(u[u.length-1][0],l[l.length-1][0]);return Array.from({length:31},(_,k)=>k/100<end?(run(u,k/100,2)-run(l,k/100,2))*smooth(end,end-.05,k/100):0)});for(const[k,x,s,w]of move){const t=clamp(Math.abs(x+N[k])*100,0,29.9),i=t|0;N[k+1]+=mix(gap[s][i],gap[s][i+1],t-i)*w}}
/* THE CHEEK BETWEEN FRONT AND SIDE. Heads fitted to faces from the front and from the side stand right in both outlines, but in three quarters
   the far edge of a hundred portraits runs half a millimetre further out below the eye and up to 2.6 mm further in beside the mouth and chin: the
   cheekbone stands over a cheek that falls in, where the mean of the scans is round. Rows every 10 mm from the height of the eyes down, women and men,
   mm outwards, strongest 35 degrees from straight ahead. Children keep their round cheeks. outline.cheek_mm: six more such moves, 10 to 100 mm under the eyes. */
const FAR=[[0,.4,.45,-.05,-1,-1.9,-2.3,-2.45,-2.1,-1.5,-.2,0],[0,.5,.6,.2,-.9,-1.9,-2.2,-2.65,-3.5,-2.6,-.4,0]]
function cheeks(N,R,who,size,young){
 const own=who.spec.outline?.cheek_mm,p=Array.isArray(own)?[0,1,2,3,4,5].map(i=>clamp(+own[i]||0,-8,8)):null,f=clamp(who.fem),grown=1-young
 if(!grown&&!p)return
 const{mean:M,ix,skin}=B,t=mix(.0496,.0959,f),s=mix(1.105,1.011,f)
 for(let i=0,k=0;i<skin;i++,k+=3){
  const o=ix[i]*3,u=R[o+1]+M[k+1]-7.285,v=R[o+2]+M[k+2]-1.267,x=R[o]+M[k],h=-(u+v*t)*s*10
  if(h<=0||h>=11||v<-1)continue
  const Z=(v-u*t)*s+.6,X=Math.abs(x)*s,r=Math.hypot(X,Z),a=Math.atan2(X,Z)*57.3
  // At 10 and 15 mm below the eyes the mean dropped 4.8 and
  // 7.4 mm between x=16 and 28 mm. The scans drop 1 and 5.
  // Ease the upper wall back and lift the cheek beside it.
  // The surface pass below spreads both offsets across the join.
  if(grown&&h<4.2&&X<.52&&Z>.53){
   const cheek=(X-.308-.023*(h-1.6))/.114,b=(h-1.52)/1.68
   const wall=(X-.146-.052*(h-.89))/.078,d=(h-1.08)/.59
   const rise=2.09*Math.exp(-cheek*cheek-b*b)-4.21*Math.exp(-wall*wall-d*d)
   const pad=rise*smooth(.32,.87,h)*smooth(4.2,3.3,h)*
     smooth(.53,.67,Z)*smooth(.52,.43,X)*smooth(.02,.087,X)
   const lift=.01*pad*size*grown/s
   N[k+1]-=lift*t;N[k+2]+=lift
  }
  const w=smooth(9,31,a)*smooth(68,39,a)*smooth(.60,.70,r)
  if(!w)continue
  const j=Math.floor(h),l=h-j,q=l*l*(3-2*l)
  let d=mix(mix(FAR[1][j],FAR[1][j+1],q),mix(FAR[0][j],FAR[0][j+1],q),f)*grown
  if(p){const e=clamp((h-1)/1.8,0,5),m=Math.min(4,Math.floor(e));d+=mix(p[m],p[m+1],smooth(0,1,e-m))*smooth(0,1,h)*smooth(11,10,h)}
  d*=.01*size*w/s/r;N[k]+=Math.sign(x)*X*d;N[k+1]-=Z*t*d;N[k+2]+=Z*d
 }
}
/* THE EYES STAND IN THE MIDDLE OF THEIR LIDS, or nearly: from the corner by the nose it is .51 of the way in grown people. In the hundred shapes the eyes and the lids go their own ways, up to .46 and .55, and a small child has .41 to .44 (the corners by the nose are nearly as far apart as they will ever be): then the iris stands in the corner as soon as he looks aside,
   and he seems to squint, as many small children do in photographs though they do not. So two thirds of what is out of the way is put right: a millimetre, at most two. */
/* slips: what a nose or a cheek that was asked for did to those corners: no reason for an eye to move, nor for all that asks where the joints are to be made anew */
const eyesOf=()=>B.eyes??=(()=>{const R=SI.figure.rest0(),{ix,skin}=B,to=new Map();ix.forEach((v,i)=>to.set(v,i));const twin=j=>{const v=ix[j];let b=0,d=9;for(let i=0;i<skin;i++){const o=ix[i]*3,e=(R[o]+R[v*3])**2+(R[o+1]-R[v*3+1])**2+(R[o+2]-R[v*3+2])**2;if(e<d){d=e;b=i}}return b};
 const own=l=>[...new Set(l.map(v=>to.get(v)).filter(i=>i!==undefined))];return SI.figure.balls().map(([ball,with_],k)=>({side:R[ix[own(ball)[0]]*3]>0?0:1,ball:own(ball),corners:[2362,2317]/* places in B.ix */.map(v=>k?twin(v):v),all:own(with_)}))})()
/* AN EYE THAT SOMEBODY COULD HAVE. usual: how the mean eye lies (dm against the standard head). Everything that was asked of the head and all chance has left its little in the lids; of that sum each eye takes what the ways of eyes can say, none of them further than people go. */
/* A WORD FOR THE EYE SAYS HOW MANY MILLIMETRES. How wide an opening is and how high its corners stand are measures of people, so these words are no push at the skin: said is, for each eye, how much wider it is to be, and how much higher each corner is to stand by the ball, in dm;
   and of all eyes that are so, he gets the likeliest (the ways are at right angles and each as large as its spread: the smallest sum of them that gives the measures). A larger eye opens higher too (slit, for eyes.js). The mean opening is 26.5 mm wide and 9.9 high, spreads 1.5 and 1.1; the outer corner stands 1.7 higher than the inner, spread 1. */
const SAID={'eye-scale':[0,.029],'eye-corner1':[1,.015],'eye-corner2':[2,.015]},spoken=n=>/^(?:([lr])-)?(eye-scale|eye-corner[12])-(incr|decr|up|down)$/.exec(n);
const slits=near=>{const o=[[0,0,0],[0,0,0]];for(const[n,w]of near){const m=spoken(n);if(!m)continue;const[k,mm]=SAID[m[2]],v=w*mm*(/^d/.test(m[3])?-1:1);for(const e of[0,1])if(m[1]!=='lr'[1-e])o[e][k]+=v}return o};
const likeliest=(Y,said)=>{if(said.every(v=>Math.abs(v)<1e-5))return null;const{n,K,P}=Y,[a,b]=Y.ends??=[2362,2317].map(v=>Y.sides[0].indexOf(v)),F=Y.says??=[0,1,2].map(j=>Float64Array.from({length:K},(_,k)=>{const q=k*n*3;return j?P[q+(j===1?a:b)*3+1]:P[q+b*3]-P[q+a*3]})),A=F.map((u,i)=>[...F.map(v=>{let t=0;for(let k=0;k<K;k++)t+=u[k]*v[k];return t}),said[i]]);
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(j!==i){const t=A[j][i]/A[i][i];for(let c=i;c<4;c++)A[j][c]-=t*A[i][c]}const y=A.map((r,i)=>r[3]/r[i]);return Float64Array.from({length:K},(_,k)=>F[0][k]*y[0]+F[1][k]*y[1]+F[2][k]*y[2])}
const lids=(N,usual,said)=>{const Y=B.lids;if(!Y)return;const{n,K,m,w,P,d}=Y,D=new Float32Array(n*3),c=new Float64Array(K);for(const{side,ball}of eyesOf()){const s=side?-1:1,I=Y.sides[side],o=[0,0,0];for(const i of ball)for(let a=0;a<3;a++)o[a]+=(N[i*3+a]-usual(i*3+a))/ball.length;
  for(let i=0;i<n;i++)for(let a=0;a<3;a++){const k=I[i]*3+a;D[i*3+a]=(N[k]-usual(k)-o[a])*(a?1:s)}let l=0;for(let k=0;k<K;k++){let t=0;for(let i=0,q=k*n*3;i<n;i++,q+=3)t+=w[i]*(P[q]*D[i*3]+P[q+1]*D[i*3+1]+P[q+2]*D[i*3+2]);t*=d[k];c[k]=LIDS.far*Math.tanh(t/LIDS.far);l+=c[k]**2}const by=Math.min(1,LIDS.all*Math.sqrt(K)/Math.sqrt(l||1));LIDS.last?.push([side,Math.sqrt(l),...c]);const own=said&&likeliest(Y,said[side]);for(let k=0;k<K;k++)c[k]=c[k]*by+(own?own[k]:0);
  for(let i=0;i<n;i++)if(m[i]>.002){const g=[0,0,0];for(let k=0,q=i*3;k<K;k++,q+=n*3)for(let a=0;a<3;a++)g[a]+=P[q+a]*c[k];for(let a=0;a<3;a++)N[I[i]*3+a]+=m[i]*(g[a]-D[i*3+a])*(a?1:s)}}}
const middle=(N,age,slips,by)=>{const R=SI.figure.rest0(),{ix,skin}=B,at=eyesOf(),want=mix(.51,.46,smooth(14,2,age));
 for(const{ball,corners,all}of at){const x=i=>R[ix[i]*3]+N[i*3],[a,b]=corners.map(i=>x(i)-slips.reduce((s,v)=>s+v[i*3],0)*by),c=ball.reduce((s,i)=>s+x(i),0)/ball.length,d=Math.round((a+(b-a)*want-c)*.67*1e5)/1e5/* or the last digit would tell that something was asked elsewhere */;for(const i of all)N[i*3]+=d}}
/* Soften the line running on from the outer corner of each eye. */
const hollow=N=>{const R=SI.figure.rest0(),{ix,skin}=B,t=B.hollow??=(()=>{const at=new Map(),nb=new Map(),F=SI.figure.quads(),zone=(x,y,z)=>smooth(.458,.480,x)*smooth(.68,.58,x)*smooth(7.17,7.225,y)*smooth(7.36,7.31,y)*smooth(.8,.95,z)/* and the line that ran on from the outer corner */;
 for(let i=0;i<skin;i++)at.set(ix[i],i);const join=(a,b)=>{const i=at.get(a),j=at.get(b);if(i===undefined||j===undefined)return;let l=nb.get(i);if(!l)nb.set(i,l=new Set());l.add(j)};for(let q=0;q<F.length;q+=4)for(let k=0;k<4;k++){join(F[q+k],F[q+(k+1&3)]);join(F[q+(k+1&3)],F[q+k])}
 const out=[];for(let i=0;i<skin;i++){const o=ix[i]*3,w=zone(Math.abs(R[o]),R[o+1],R[o+2]);if(w>.02&&nb.has(i))out.push([i,w,[...nb.get(i)]])}return out})(),P=(i,c)=>R[ix[i]*3+c]+N[i*3+c];
 for(let k=0;k<16;k++){const to=t.map(([,,L])=>[0,1,2].map(c=>L.reduce((a,j)=>a+P(j,c),0)/L.length));t.forEach(([i,w],q)=>{for(let c=0;c<3;c++)N[i*3+c]+=(to[q][c]-P(i,c))*w*(c===1?.25:.55)})}}
/* UNDER THE CHIN. The scans were made of people lying their chins low, and under that mean chin hung a bag: in the profiles of 102 people (Face Research Lab London Set, CC BY 4.0) the line from the chin back to the throat runs up to 14 mm (men) and 7 mm (women) higher. So the floor of the mouth is lifted there, and the throat goes up with it.
   CHIN gives the lift in mm every 8 mm behind the front of the chin, men and women.
   The front stays low. Smoothing rounds this edge up into the throat, so start lifting behind the chin pad. */
const CHIN=[[-.5,1,6.5,11,14.5,18,18,13,9],[-1.5,.4,2.4,5,7,8.2,10,9,7]],chins=fem=>chins[fem]??=(()=>{const R=SI.figure.rest0(),{ix,skin,n,mean}=B,D=new Float32Array(n),T=CHIN[fem];for(let i=0;i<skin;i++){const o=ix[i]*3,x=Math.abs(R[o]+mean[i*3]),y=R[o+1]+mean[i*3+1],z=R[o+2]+mean[i*3+2],low=6.12+1.5*x*x,d=Math.max(0,1.47-1.8*x*x-z)/.08,k=Math.min(T.length-2,d|0);if(x>.85||z<.3)continue;
  D[i]=.01*mix(T[k],T[k+1],Math.min(1,d-k))*mix(1,smooth(.38,.12,x),smooth(2,0,d))*mix(1,.35,smooth(.34,.62,x))*smooth(.85,.66,x)*smooth(low+.24,low+.05,y)*smooth(5.35,5.95,y)*smooth(.3,.6,z)}return D})(),
 chin=(N,fem,size)=>{const a=chins(0),b=chins(1);for(let i=0;i<a.length;i++){const d=mix(a[i],b[i],fem);if(d)N[i*3+1]+=d*size}};
// One region from the nose across the cheeks. Run out gradually
// over about two centimetres. Keep the mean surface intact and
// let only differences from it spread to the neighbouring points.
const midFace=(x,y)=>smooth(1,.52,Math.hypot(x/.50,(y-7.06)/.55))
function surface(N){
 const {mean,ix,skin,held}=B,R=SI.figure.rest0()
 const rows=B.surface??=(()=>{
  const at=placesOf(),F=SI.figure.quads(),neighbours=new Map()
  for(let i=0;i<skin;i++){
   const j=ix[i]*3,x=R[j],y=R[j+1],z=R[j+2]
   const w=midFace(x,y)*smooth(.9,1.25,z)*smooth(6.65,6.83,y)*(1-(held?.[i]||0))
   if(w>.001)neighbours.set(i,[i*3,w,new Set()])
  }
  for(let t=0;t<F.length;t+=4)for(let k=0;k<4;k++){
   const a=at[F[t+k]],b=at[F[t+((k+1)%4)]]
   if(!(a>=0&&a<skin&&b>=0&&b<skin))continue
   neighbours.get(a)?.[2].add(3*b);neighbours.get(b)?.[2].add(3*a)
  }
  return [...neighbours.values()].filter(q=>q[2].size).map(([i,w,L])=>[i,w,[...L]])
 })()
 const D=new Float32Array(rows.length*3)
 for(let t=0;t<7;t++){
  let k=0
  for(const [i,w,L] of rows)for(let c=0;c<3;c++){
   let sum=0
   for(const j of L)sum+=N[j+c]-mean[j+c]
   D[k++]=w*.55*(sum/L.length-(N[i+c]-mean[i+c]))
  }
  k=0
  for(const [i] of rows)for(let c=0;c<3;c++)N[i+c]+=D[k++]
 }
}
function head(P,R0,who,mid,big,near=[],plain=P/* as he is, but for those words: where the neck begins, that is what goes on */){last=null;const born=who.spec.born??who.spec.body?.born;if(born===false||!kit())return;const{ix,n,skin,mean:M,ref}=B,G=big||P,young=smooth(18,7,who.age),D=new Float32Array(n*3),Q=new Float32Array(n*3)
 const seen=(P,q,f)=>{for(let i=0,k=0;i<n;i++,k+=3){const o=ix[i]*3,y=P[o+1]-q.ay,z=P[o+2]-q.az;f(k,o,P[o],y*q.c-z*q.s+q.by,y*q.s+z*q.c+q.bz)}}
 let q=seatOf(G,R0);seen(G,q,(k,o,X,Y,Z)=>{Q[k]=X;Q[k+1]=Y;Q[k+2]=Z;D[k]=X-R0[o]-ref[k];D[k+1]=Y-R0[o+1]-ref[k+1];D[k+2]=Z-R0[o+2]-ref[k+2]})
 if(tell)return tell(D);/* the same head as last time, and only its nose is another? */let own=base&&base.D.length===D.length&&base.D.every((v,i)=>v===D[i])?base:null;if(!own){const x=read(D),N=M.slice(),d=D.slice();lay(d,x,-1);for(let k=0;k<N.length;k++)N[k]+=d[k]*REST;own=base={D,x,N}}const x=own.x.slice(),N=own.N.slice(),asked=own.x
 /* what makes the mean of women hers (tools/born/woman.py): the kit's own difference is a third of it */if(B.grow?.woman&&who.fem>0)for(let k=0;k<N.length;k++)N[k]+=B.grow.woman[k]*who.fem;const slips=[];let by=1;for(const[n_,w]of near)if(MEASURED.has(n_))put(N,placesOf(),n_,w)/* measured, and so laid on as it is */;const said=B.lids?slits(near):null;for(const z in ZONES){const l=near.filter(q=>zone(q[0])===z&&!MEASURED.has(q[0])&&!(said&&spoken(q[0])));if(l.length){const a=answer(z,l);if(z==='eye')for(let k=0;k<N.length;k++)N[k]+=a[k];else slips.push(a)}}
 const free=Array.isArray(born)?born:chance(who.spec.seed??1,(who.spec.unlike??who.spec.body?.unlike??WILD)*mix(1,.85,young));for(let i=0;i<x.length;i++)x[i]+=free[i]||0;lay(N,x);{const w=B.grow?.woman&&who.fem>0?B.grow.woman:null;lids(N,w?k=>M[k]+w[k]*who.fem:k=>M[k],said);/* a nose, a cheek: laid on after the lids, which hear no word about them */const Y=B.lids,held=Y?B.held??=(()=>{const h=new Float32Array(n);for(const I of Y.sides)for(let i=0;i<Y.n;i++)h[I[i]]=Math.max(h[I[i]],Y.m[i]);return h})():null;for(const a of slips)for(let i=0,k=0;i<n;i++){const u=held?1-held[i]:1;for(let c=0;c<3;c++,k++)if(a[k])N[k]+=a[k]*u}}
 let size=1;if(who.age<25&&B.grow){const[A]=mean(25,who.fem),[C,k]=mean(who.age,who.fem);size=k;const own_=mix(1,CHILD,young)*mix(1,.65,smooth(8,2,who.age))/* what is his own shows less in a child, and least in a small one: a broad jaw or a long lip comes with the years */;by=k*own_;for(let i=0;i<N.length;i++)N[i]=C[i]+(N[i]-A[i])*by+(i%3===1?.07*young:0)/* a measured chin hangs lower than the kit's: some neck has to be seen under it */;q=seatOf(plain,R0,C);seen(plain,q,(k,o,X,Y,Z)=>{Q[k]=X;Q[k+1]=Y;Q[k+2]=Z})}
 let old=null;if(who.age>=25){old=years(who.age,who.fem,who);if(old)for(let i=0;i<old.length;i++)N[i]+=old[i];if(G!==P){/* the neck is his own as it is now */q=seatOf(plain,R0);seen(plain,q,(k,o,X,Y,Z)=>{Q[k]=X;Q[k+1]=Y;Q[k+2]=Z})}}
 {const f=clamp(who.fem),[a,b,c,e]=[cap(0),cap(1),cap(0,1),cap(1,1)];for(let k=0;k<a.length;k++){const d=mix(mix(a[k],b[k],f),mix(c[k],e[k],f),young);if(d)N[k]+=d*size}const E=ears(0),W=ears(1);for(let k=0;k<E.length;k++){const d=mix(E[k],W[k],Math.max(f,young));if(d)N[k]+=d*size}}
 forehead(N,R0,who,size,young)
 cheeks(N,R0,who,size,young)
 middle(N,who.age,B.lids?[]:slips,by);shut(N);surface(N);hollow(N);chin(N,who.fem,size*mix(1,.4,young));let go=null;if(who.moods){/* a small head has small muscles */const D=moved(who.moods),k=size;for(let i=0;i<N.length;i++)N[i]+=D[i]*k;go=mid?.map(v=>{const i=ix.indexOf(v)*3;return i<0?[0,0]:[D[i+1]*k,D[i+2]*k]})}
 if(old&&mid){/* the teeth stand further back too, two thirds of the way of the lips before them; up and down they stay */const t=mid.map(v=>{const i=ix.indexOf(v)*3;return i<0?[0,0]:[0,old[i+2]*.66]});go=go?go.map((v,i)=>[v[0]+t[i][0],v[1]+t[i][1]]):t}
 /* back to his own seat; at the root of the neck the kit's own neck goes on */
 for(let i=0,k=0;i<n;i++,k+=3){const o=ix[i]*3,m=smooth(5.93+.20*young,6.45+.10*young,R0[o+1]+.38*(R0[o+2]-.4)/* square to the neck, which leans forward: the neck is the body's own, thick or thin or a child's; that of a small child is short and goes on right up to the skull */);if(m<=0)continue;const X=R0[o]+N[k],Y=R0[o+1]+N[k+1],Z=R0[o+2]+N[k+2],a=mix(Q[k],X,m),b=mix(Q[k+1],Y,m)-q.by,c=mix(Q[k+2],Z,m)-q.bz;P[o]=a;P[o+1]=b*q.c+c*q.s+q.ay;P[o+2]=-b*q.s+c*q.c+q.az}
 last={slit:said?.map(v=>v[0]/.029),q,x,asked,young,N,Q,size,keep:who.age<25?size*(1-.9*young):1};return go}
/* The rest of the mean head on the net refined once. H: the axes of the head as he now holds it (fig.head). to: where a point of the bust lies on another such net. */
const fine=(pm,H,to)=>{if(!last)return;const{ix,v,s}=B.fine,{c,s:sn}=last.q;for(let i=0;i<ix.length;i++){const o=(to?to[ix[i]]:ix[i])*3,x=v[i*3]*s*last.keep,y0=v[i*3+1]*s*last.keep,z0=v[i*3+2]*s*last.keep,y=y0*c+z0*sn,z=-y0*sn+z0*c;for(let k=0;k<3;k++)pm[o+k]+=H.right[k]*x+H.up[k]*y+H.front[k]*z}}
SI.born={head,midFace,LIDS,zone,signed,typical,stays,unyear,cap,get quiet(){return kit()&&quiet()},grows:s=>s.spec?.born!==false&&s.born!==false&&s.body?.born!==false&&!!kit()?.grow,fine,moods,mood,get on(){return!!last},get last(){return last},read,kit}
}
