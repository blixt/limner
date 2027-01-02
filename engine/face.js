/* The face: colour, age, closed lips, lids that fit the eyes, eyes, lashes and brows.

   SI.face(ctx, skinMesh) -> {meshes, strands}. It changes skinMesh in place (shape, normals, colour per vertex, a fine colour map and a fine relief map),
   moves the same points of ctx.fig so that beards and spectacles sit right, and sets ctx.eyesDone (the eyes are made here).

   Everything is optional in the spec; what is missing follows from age, sex, year and the seed:
     skin  {col:'#hex' base colour, ruddy 0..1 blood in the cheeks and nose, weather 0..1 sun and wind, freckles 0..1, spots 0..1 age spots,
            veins 0..1 broken veins, stubble 0..1 shaved-beard shadow, moles 0..3, wrinkles 0..2 (1 = as usual for the age), hatline bool pale brow above it}
     eyes  {iris:'#hex', pupil .25...6 of the iris, lid 0 wide..1 heavy (.5), size of the iris 1, crease 0..1 the line above the upper lid (.85; 0 a smooth lid), inner 0..1 a fold over the inner corner (0), and much more: docs/ENGINE.md}
     brows {col, density .2..1.6, thick .5..1.8, len .6..1.8, arch -1..1, slope -1..1, high -1..1, gap -1..1 (+ apart), wild 0..1, shaved: true (none at all; what is painted in their place is a design of the skin), join 0..1 brows that meet over the nose, grey 0..1, plucked 0..1 the thin arch of c. 1927-1945}
            1 or 0 is the usual for the sex and age: women's and children's are finer by themselves, fair ones fainter. Whatever the numbers, the brow keeps within
            the heights measured on portraits (see likeness.js) and its inner end never lies above its highest point. ctx.face.brows tells where they run.
            Or by measure, for one certain person, and then without those heights: tall_mm 2..12 how high the hair is where it is fullest, up_mm -6..8 the whole brow higher, inner_mm -4..6 its inner end and outer_mm -6..8 its outer end lower,
            uneven_mm -6..6 the sitter's left one so much higher than the right one (left out: a little, by chance), out_mm -10..8 how much further out it ends, full 0..1 how far it keeps its height before it thins out (0 a third of the way, 1 three quarters)
     lips  {col:'#hex', amount 0..1, gloss 0..1 (camera, dry to wet)} paint, only from c. 1925; natural lips need nothing. lipTone -1 pale..1 full
     more  skin.marks, skin.lines, skin.patches, makeup and others: see skin.js
     warm  -1..1 the corners of the closed mouth (.10 by itself: composed and calm; .35 from 1930)
   Eyes, lids and lashes are built by eyes.js and lit by shade-eye.js (all their fields: docs/ENGINE.md, Eyes); here are the crease of the lid, the bag under the eye and the brows.
   For other makers: ctx.face.at(x,y) gives {at,n} on the front of the finished face for a point x,y of the standard head (fast), e.g. at(.09,6.75) for a moustache.

   All places are drawn on the standard head (rest coordinates, see standard-head.png). */
{
const {clamp,mix,smooth,add,sub,mul,dot,cross,unit,len,normal,linear,normals}=SI
const PI=Math.PI,gauss=d=>Math.exp(-d*d)
/* ---- The unrolled face: u runs round the head (an angle about a post in the middle of it), finer in front; v is height. ---- */
const TURN=1.9,BEND=.8*PI/2,LOW=5.0,TOP=8.5,FINE=1024,WIDE=512,AXIS=.35
// The sheet under the jaw reaches round to the nape. Keep the finer
// spacing over the eyes and mouth, blending the two maps under the chin.
const neckShare=y=>smooth(6.51,6.17,y),uOf=(s,y=TOP)=>{
 const face=.5+.5*Math.sin(clamp(s/TURN,-1,1)*BEND)/Math.sin(BEND)
 return y>=6.51?face:mix(face,.5+.5*clamp(s/PI,-1,1),neckShare(y))
},vOf=y=>(y-LOW)/(TOP-LOW)
/* ---- Things that are the same for everybody: worked out once on the standard head. ---- */
/* SI.eyes.even (eyes.js) so many times over: every point of a piece of skin goes a part w of the way to the middle of its neighbours, all at once. */
const evening=SI.loop('faceEven',{P:'f32 inout',of:'i32',near:'i32',w:'f32',times:'int',Q:'f32 raw'},(P,of,near,w,times,Q)=>{
 const n=of.length
 for(let t=0;t<times;t++){
  for(let i=0;i<n;i++){
   let x=0,y=0,z=0,m=0
   for(let k=i*8;k<i*8+8&&near[k]>=0;k++){const q=near[k]*3;x+=P[q];y+=P[q+1];z+=P[q+2];m++}
   Q[i*3]=x/m;Q[i*3+1]=y/m;Q[i*3+2]=z/m
  }
  for(let i=0;i<n;i++){const o=of[i]*3,k=w[i];for(let a=0;a<3;a++)P[o+a]+=(Q[i*3+a]-P[o+a])*k}
 }
 return 0
})
SI.evenSkin=(P,of,near,w,times)=>{if(times>0)evening(P,of,near,w,times,of.length*3)}
/* The colour of every point of the head as a change of the base colour (tint, below). M: what is known of the point on the standard head, 20 numbers each; W: the sine of four times its place across; at: its number on the figure; q: what this sitter is like. */
const complexion=SI.loop('faceTint',{M:'f32',W:'f64',at:'i32',fold:'f32',N3:'noise',q:'f64',c:'f32 inout'},(M,W,at,fold,N3,q,c)=>{
 const wind=q[0],late=q[1],ruddy=q[2],old=q[3],lean=q[4],formed=q[5],bs=q[6],dark=q[7],lipBlood=q[8],ajar=q[9],child=q[10],girl=q[11],hat=q[12],paint=q[13],pa=q[17]
 const C=[1,1,1],by=(R,G,B,k)=>{if(k>0){C[0]*=1+(R-1)*k;C[1]*=1+(G-1)*k;C[2]*=1+(B-1)*k}}
 for(let e=0;e<at.length;e++){const m=e*20,o=at[e]*3,x=M[m],y=M[m+1],z=M[m+2],cheek=M[m+3],nose=M[m+4],ear=M[m+5],chin=M[m+6],fore=M[m+7],temple=M[m+8],socket=M[m+9],lid=M[m+10],rim=M[m+11],tear=M[m+12],neck=M[m+13],beard=M[m+14],lip=M[m+15],lowr=M[m+16],seam=M[m+17],inside=M[m+18],hole=M[m+19],ax=Math.abs(x),f=fold[at[e]];C[0]=1;C[1]=1;C[2]=1
  const n1=N3(x*3.1+9,y*3.1,z*3.1),n2=N3(x*9+3,y*9,z*9),n3=N3(x*26,y*26+5,z*26),patch=.65+.7*n1
  by(1.07,1.05,1.0,(n1-.5)*.8);by(1.0,.90,.88,(n2-.45)*.55);by(.95,.93,.93,(n3-.5)*(.25+.5*wind+.4*late))
  by(1.03,.76,.73,cheek*(.18+.76*ruddy)*patch);by(1.03,.80,.77,nose*(.18+.55*ruddy+.28*wind)*(child>0?.45:.8));by(1.02,.70,.66,ear*(.07+.33*ruddy));by(1.02,.82,.80,chin*(.20+.45*ruddy))
  by(1.03,1.04,1.01,fore*.5);by(.93,.95,1.0,temple*.55);by(.86,.77,.78,socket*(.16+.46*old+.14*lean));by(.95,.82,.80,lid*(.18+.3*old));by(.62,.46,.42,rim*(y>7.275?.72:.36));by(.93,.58,.53,tear*.75)
  if(wind>.02){const face=smooth(5.7,6.0,y)*(1-.6*smooth(7.60,7.88,y+.02*W[e])*(hat>0?1.5:.3));by(.90,.80,.72,wind*clamp(face,0,1)*.7);by(.94,.76,.68,wind*neck*.45)}
  if(hat>0)by(1.08,1.12,1.16,smooth(7.62,7.90,y+.02*W[e])*wind*.7)
  /* The neck lies in the shade of the jaw and sees less sun than the face: it is paler, as every photograph with a light shirt shows. */
  by(1.13,1.12,1.10,neck*(girl>0?.9:1))
  if(bs>0&&beard>0){const w=beard*bs;by(.52,.585,.64,w*(1.05+.30*n2)*dark)}
  if(lip>0){/* The red pales towards the corners: the upper lip from the middle on, the lower one from half way. */const t=Math.min(1,ax/.265),k=lipBlood*(.62+.55*n1+.25*n2)*mix(1-.24*t,1-.56*Math.max(0,t-.5),lowr);by(mix(.77,.87,lowr),mix(.58,.58,lowr),mix(.66,.68,lowr),lip*k*.9);if(paint>0){const a=lip*pa;for(let i=0;i<3;i++)C[i]=mix(C[i],q[14+i],a)}}
  if(seam>0||inside>0){const end=smooth(.235,.165,ax);by(.42,.26,.24,seam*mix(.16,.80,end)*(1-.9*ajar));if(ajar>0)by(.80,.46,.42,inside*ajar);by(mix(.62,.30,end),mix(.44,.12,end),mix(.42,.10,end),inside*(1-ajar))}
  by(.20,.085,.07,hole*formed);if(f<0)by(.90,.82,.80,clamp(-f/.016,0,1)*.6)
  c[o]=C[0];c[o+1]=C[1];c[o+2]=C[2]}
 return 0})
const S=new Map()/* by the points of the standard head: children's arms are longer (compose.js) */
const span=(K,x)=>{let i=1;while(i<K.length-1&&K[i][0]<x)i++;const[a,b]=[K[i-1],K[i]];return mix(a[1],b[1],clamp((x-a[0])/(b[0]-a[0])))}
const LIP_TOP=[[0,6.684],[.03,6.688],[.065,6.700],[.095,6.702],[.15,6.686],[.20,6.655],[.235,6.625],[.262,6.609]],LIP_LOW=[[0,6.498],[.06,6.500],[.11,6.509],[.15,6.521],[.19,6.543],[.22,6.566],[.243,6.588],[.264,6.607]],SHAVED=[[0,6.499],[.06,6.499],[.11,6.506],[.15,6.519],[.20,6.546],[.235,6.578],[.262,6.606]]
const LID_UP=[[.165,7.262],[.18,7.281],[.20,7.297],[.22,7.308],[.25,7.320],[.30,7.329],[.33,7.331],[.37,7.328],[.40,7.322],[.42,7.312],[.435,7.301],[.443,7.290]],LID_LOW=[[.165,7.262],[.18,7.257],[.20,7.253],[.25,7.244],[.30,7.241],[.33,7.241],[.37,7.246],[.40,7.255],[.42,7.267],[.435,7.281],[.443,7.290]]
const BROW=[[.085,7.466],[.15,7.480],[.25,7.494],[.36,7.500],[.46,7.488],[.55,7.458],[.60,7.432]],EYE=[.3078,7.2841,1.2454],EYE_R=.1496
/* The points of the head inside a box of the standard head (|x| up to x, y from y0 to y1, z from z on), in their own order: each maker of a form asks once for its part and then walks only over that. Rather a hair too large: the maker still says itself where it ends. */
const within=(s,x,y0,y1,z)=>{const L=s.within??={},R=s.of;return L[x+' '+y0+' '+y1+' '+z]??=s.head.filter(i=>Math.abs(R[i*3])<=x+1e-3&&R[i*3+1]>=y0-1e-3&&R[i*3+1]<=y1+1e-3&&R[i*3+2]>=z-1e-3)}
function standard(fig){const had=S.get(fig.rest);if(had)return had;const R=fig.rest,idx=fig.idx,N=R.length/3,s={of:fig.rest,idx,N}
 // How far forward the front of the standard head lies, by x and y.
 const step=.0125,GX=161,GY=281,zf=new Float32Array(GX*GY).fill(-9);for(let t=0;t<idx.length;t+=3){const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3,ax=(R[a]+1)/step,ay=(R[a+1]-LOW)/step,bx=(R[b]+1)/step,by=(R[b+1]-LOW)/step,cx=(R[c]+1)/step,cy=(R[c+1]-LOW)/step,d=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(d<=1e-9||ay<-1||R[a+2]<0||Math.abs(R[a])>1)continue;const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(GX-1,Math.floor(Math.max(ax,bx,cx))),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(GY-1,Math.floor(Math.max(ay,by,cy)));for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const v=((i-ax)*(cy-ay)-(cx-ax)*(j-ay))/d,w=((bx-ax)*(j-ay)-(i-ax)*(by-ay))/d;if(v<-.01||w<-.01||v+w>1.01)continue;const z=R[a+2]*(1-v-w)+R[b+2]*v+R[c+2]*w,g=j*GX+i;if(z>zf[g])zf[g]=z}}
 for(let t=0;t<6;t++){const q=zf.slice();for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const g=j*GX+i;if(q[g]>-9)continue;let a=0,n=0;for(const[u,v]of[[-1,0],[1,0],[0,-1],[0,1]]){if(i+u<0||j+v<0||i+u>=GX||j+v>=GY)continue;const w=q[g+u+v*GX];if(w>-9){a+=w;n++}}if(n)zf[g]=a/n}}
 // Slits and holes (lips, nostrils, between the lids) are bridged, so that nothing drawn across them falls in.
 const sweep=(pick,sx,sy)=>{const q=zf.slice();for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){let v=q[j*GX+i];for(let k=-4;k<=4;k++){const a=clamp(i+k*sx,0,GX-1),b=clamp(j+k*sy,0,GY-1);v=pick(v,q[b*GX+a])}zf[j*GX+i]=v}};sweep(Math.max,1,0);sweep(Math.max,0,1);sweep(Math.min,1,0);sweep(Math.min,0,1)
 s.z=(x,y)=>{const a=clamp((x+1)/step,0,GX-1.01),b=clamp((y-LOW)/step,0,GY-1.01),i=a|0,j=b|0,u=a-i,v=b-j,f=(k,l)=>Math.max(-9,zf[k+l*GX]);return mix(mix(f(i,j),f(i+1,j),u),mix(f(i,j+1),f(i+1,j+1),u),v)}
 s.uv=(x,y)=>[uOf(Math.atan2(x,s.z(x,y)-AXIS),y),vOf(y)]
 // How much wider or narrower than high the unrolled picture is at a place.
 s.wide=(x,y)=>{const e=.03,a=s.uv(x-e,y)[0],b=s.uv(x+e,y)[0],dz=s.z(x+e,y)-s.z(x-e,y);return clamp((b-a)*(TOP-LOW)/Math.hypot(2*e,dz),.2,1.6)}
 // The same for the side of the head: an angle about the post, + to the sitter's left. What skin.js needs to draw in the unrolled picture.
 const perX=u=>.5*Math.cos(s.angle(u)/TURN*BEND)*BEND/TURN/Math.sin(BEND)/1.08;Object.assign(s,{y0:LOW,y1:TOP,angle:u=>Math.asin((u*2-1)*Math.sin(BEND))/BEND*TURN,perX,perY:1/(TOP-LOW),round:(a,y)=>[uOf(a,y),vOf(y)],roundWide:(a,y=TOP)=>mix(perX(uOf(a))*1.08/mix(1.05,.72,Math.abs(Math.sin(a))),.5/PI/.56,neckShare(y))*(TOP-LOW)});
 // The front triangles by place, so that a hair can be rooted or a point found quickly.
 const cell=.02,CX=80,CY=180,box=Array.from({length:CX*CY},()=>[]);for(let t=0;t<idx.length;t+=3){const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3,y=R[a+1];if(y<LOW||y>8.5||R[a+2]<.55||Math.abs(R[a])>.78)continue;const area=(R[b]-R[a])*(R[c+1]-R[a+1])-(R[c]-R[a])*(R[b+1]-R[a+1]);if(area<=0)continue;const x0=Math.floor((Math.min(R[a],R[b],R[c])+.8)/cell),x1=Math.floor((Math.max(R[a],R[b],R[c])+.8)/cell),y0=Math.floor((Math.min(R[a+1],R[b+1],R[c+1])-LOW)/cell),y1=Math.floor((Math.max(R[a+1],R[b+1],R[c+1])-LOW)/cell);for(let j=Math.max(0,y0);j<=Math.min(CY-1,y1);j++)for(let i=Math.max(0,x0);i<=Math.min(CX-1,x1);i++)box[j*CX+i].push(t)}
 s.find=(x,y)=>{const i=Math.floor((x+.8)/cell),j=Math.floor((y-LOW)/cell);if(i<0||j<0||i>=CX||j>=CY)return null;let best=null,bz=-9;for(const t of box[j*CX+i]){const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3,d=(R[b]-R[a])*(R[c+1]-R[a+1])-(R[c]-R[a])*(R[b+1]-R[a+1]),v=((x-R[a])*(R[c+1]-R[a+1])-(R[c]-R[a])*(y-R[a+1]))/d,w=((R[b]-R[a])*(y-R[a+1])-(x-R[a])*(R[b+1]-R[a+1]))/d;if(v<-.001||w<-.001||v+w>1.001)continue;const z=R[a+2]*(1-v-w)+R[b+2]*v+R[c+2]*w;if(z>bz){bz=z;best=[a,b,c,1-v-w,v,w]}}return best}
 // Which point of the figure lies at a place of the standard body (a whole number of steps of 1/8192 dm each way), so that the cut skin mesh finds its points again: a table looked up by what the three numbers are hashed to. -1: none.
 {let room=1;while(room<N*2)room*=2;const table=new Int32Array(room).fill(-1),own=new Int32Array(N*3),find=(a,b,c)=>{let h=Math.imul(a,0x9e3779b1)^Math.imul(b,0x85ebca6b)^Math.imul(c,0xc2b2ae35);h=(h^h>>>15)&room-1;for(;;h=h+1&room-1){const i=table[h];if(i<0)return~h;if(own[i*3]===a&&own[i*3+1]===b&&own[i*3+2]===c)return i}};for(let i=0;i<N;i++)if(R[i*3+1]>4.8){const a=Math.round(R[i*3]*8192),b=Math.round(R[i*3+1]*8192),c=Math.round(R[i*3+2]*8192),h=find(a,b,c);if(h<0){table[~h]=i;own[i*3]=a;own[i*3+1]=b;own[i*3+2]=c}}s.where=(x,y,z)=>{const i=find(Math.round(x*8192),Math.round(y*8192),Math.round(z*8192));return i<0?-1:i}}
 // Masks.
 const F=()=>new Float32Array(N);Object.assign(s,{lidUp:LID_UP,lidLow:LID_LOW,uv2:new Float32Array(N*2),head:[],lip:F(),vermilion:F(),low:F(),seam:F(),inside:F(),beard:F(),cheek:F(),nose:F(),ear:F(),chin:F(),socket:F(),lid:F(),rim:F(),neck:F(),fore:F(),temple:F(),tear:F(),mouth:F(),hole:F()})
 const blob=(x,y,z,a,b,c,p,q,r)=>gauss(Math.hypot((x-a)/p,(y-b)/q,(z-c)/r))
 for(let i=0;i<N;i++){const x=R[i*3],y=R[i*3+1],z=R[i*3+2],ax=Math.abs(x);if(y<LOW)continue;s.head.push(i);const a=Math.atan2(x,z-AXIS);s.uv2[i*2]=clamp(uOf(a,y),.0015,.9985);s.uv2[i*2+1]=clamp(vOf(y),.001,.999);const deep=s.z(x,y)-z
  /* Blood shows as a breath over the whole middle of the face, not as a disc on the cheek: half as strong there as it once was, drawn out towards the ear and down beside the mouth, and as much again on nose, lids, ears, chin and lower lip. */
  s.cheek[i]=.30*blob(ax,y,z,.29,6.98,1.31,.19,.16,.43)+.055*blob(ax,y,z,.43,7.02,1.15,.18,.13,.35)+.05*blob(ax,y,z,.31,6.79,1.29,.15,.16,.36)
  // The wing shares the flush of the inner cheek. Keep the
  // bridge translucent without a separate red cap on the tip.
  s.nose[i]=.44*blob(ax,y,z,0,7.002,1.57,.196,.181,.36)+.24*blob(ax,y,z,.141,6.93,1.48,.152,.108,.29)
  // The scalp just behind the rim shares its height, but lies
  // well behind the plane of the cartilage. Only the ear flushes.
  const cartilage=.832*(ax-.80)+.555*(z-.50)
  s.ear[i]=smooth(.66,.742,ax)*smooth(6.81,6.87,y)*smooth(7.36,7.325,y)*smooth(-.108,-.038,cartilage)*smooth(.656,.576,z);s.chin[i]=blob(ax,y,z,0,6.30,1.50,.20,.13,.3);s.fore[i]=smooth(7.50,7.66,y)*smooth(.55,.9,z);s.temple[i]=blob(ax,y,z,.64,7.48,1.0,.16,.20,.3)
  if(ax<.27&&y>6.45&&y<6.75&&z>1.25){
   const up=span(LIP_TOP,ax),lo=span(LIP_LOW,ax),far=smooth(.08,.24,ax)
   const a=mix(.011,.026,far),b=mix(.018,.034,far)
   // Keep the full surface for modelling and beard exclusion.
   s.lip[i]=smooth(-a,a,up-y)*smooth(-b,b*.8,y-lo)*smooth(.274,.254,ax)
   // The red of both lips narrows to a point and reaches the corner.
   const taper=smooth(.200,.262,ax),soft=.005+.006*far*(1-taper)/* living lips have no drawn edge, but their two reds meet in a point */
   s.vermilion[i]=smooth(-.004-soft,.011+soft,up-y+.005*taper)
      *smooth(-.026+.016*taper,.012,y-lo+.004*taper)*smooth(.268,.246,ax)
  }
  s.low[i]=ax<.27?smooth(6.614,6.604,y):0;s.seam[i]=ax<.275&&z>1.2?gauss((y-6.608)/.009)*smooth(.274,.236,ax)*mix(.70,.55,smooth(.13,.221,ax))/* a line that ends where the lips end: the small hollow behind it has its shade from the lamp */:0
  if(ax<.40&&y>6.35&&y<6.90&&z>.9)s.mouth[i]=1;if(deep>.05&&ax<.30&&y>6.45&&y<6.78&&z>.8)s.inside[i]=smooth(.05,.10,deep);{const e=NOSTRIL(ax,y,z)[0];if(e<1.22)s.hole[i]=smooth(1.22,.70,e)}
  // Where a beard would grow: upper lip, chin, jaw, down to the throat.
  {const jaw=mix(6.80,7.05,smooth(.45,.66,ax)),t=smooth(jaw+.14,jaw-.10,y)*Math.max(smooth(6.12,6.42,y),SI.beardParts?.throatHair(x,y,z,{})??0)*(SI.beardParts?.shaved(x,y,z)??1),lipz=smooth(6.84,6.78,y)*smooth(.34,.24,ax)*smooth(6.60,6.66,y),cheekfree=smooth(.24,.36,ax)*smooth(6.60+.5*(ax-.24),6.76+.5*(ax-.24),y);const red=ax<.27&&y>6.45&&y<6.75&&z>1.25?smooth(-.011,.011,span(LIP_TOP,ax)-y)*smooth(-.011,.011,y-span(SHAVED,ax))*smooth(.262,.235,ax):0/* told by a line of its own, so that every root and mole keeps its place when the lips are drawn anew */;s.beard[i]=clamp(Math.max(t*(1-cheekfree*.85),lipz))*(1-red)*smooth(.24,.66,z)*(1-s.ear[i])}
  {const e=Math.hypot((ax-.31)/.24,(y-7.29)/.15);s.socket[i]=z>1.0?gauss(e):0;const up=span(LID_UP,clamp(ax,.165,.443)),lo=span(LID_LOW,clamp(ax,.165,.443)),w=smooth(.14,.19,ax)*smooth(.50,.44,ax)*(z>1.05?1:0);s.lid[i]=1.35*w*smooth(up-.004,up+.004,y)*smooth(up+.055,up+.035,y);s.rim[i]=w*Math.max(gauss((y-up)/.008),gauss((y-lo)/.008));s.tear[i]=z>1.2?gauss(Math.hypot((ax-.186)/.022,(y-7.266)/.018)):0}
  s.neck[i]=smooth(6.12,5.95,y)}
 // Lids: every point near an eye, how much it follows the upper or the lower lid.
 s.lids=[1,-1].map(side=>{const list=[],up=[],lo=[];for(const i of s.head){const x=R[i*3]*side,y=R[i*3+1],z=R[i*3+2];if(x<.12||x>.50||y<7.10||y>7.46||z<1.16)continue;const e=Math.atan2(y-EYE[1],z-EYE[2]),r=Math.hypot(x-EYE[0],y-EYE[1],z-EYE[2])/EYE_R,q=clamp(x,.165,.443),u=span(LID_UP,q),l=span(LID_LOW,q),wu=y>=(u+l)/2?(r<1.06&&y>u?smooth(1.15,.6,e):smooth(u+.110,u+.006,y)):0,wl=y<(u+l)/2?(r<1.06&&y<l?smooth(-1.15,-.6,e):smooth(l-.10,l-.006,y)):0;if(wu>.002||wl>.002)list.push(i,wu,wl)}
  // The edge of each lid as a row of points, corner to corner.
  const close=s.head.filter(i=>R[i*3]*side>0&&R[i*3]*side<.65&&R[i*3+1]>7&&R[i*3+1]<7.6&&R[i*3+2]>.9)/* all others are further off than the nearest can be */,row=(K,dir)=>Array.from({length:27},(_,k)=>{const x=mix(.172,.440,k/26),y=span(K,x),z=s.z(x,y+dir*.012);let b=0,d=1e9;for(const i of close){const u=R[i*3]*side-x,v=R[i*3+1]-y-dir*.0005,w=R[i*3+2]-z,e=u*u+v*v+w*w*.6;if(e<d){d=e;b=i}}return b});const guard=[];for(const i of s.head){const x=R[i*3]*side,y=R[i*3+1],z=R[i*3+2],r=Math.hypot(x-EYE[0],y-EYE[1],z-EYE[2])/EYE_R;if(r>1.085&&r<2&&z>1.15&&s.z(x*side,y)-z<.05)guard.push(i)}return{side,guard,list:new Float32Array(list),up:row(LID_UP,1),lo:row(LID_LOW,-1)}})
 s.redLid=[1,-1].map(d=>[...s.head].flatMap(i=>R[i*3]*d>0&&R[i*3+1]>7.275&&s.rim[i]>.02?[i,s.rim[i]]:[]));
 // The hollow of the mouth behind the cheeks, which must never show through a sunken face.
 s.hollow=[];s.wall=[];for(const i of s.head){const x=Math.abs(R[i*3]),y=R[i*3+1],z=R[i*3+2];if(x>.42||y<6.36+.45*Math.max(0,x-.15)||y>6.90||z<.5)continue;const d=s.z(R[i*3],y)-z,m=y>6.80?smooth(6.90,6.80,y)*(x>.17?1:0):1,w=smooth(.055,.13,d)*m,v=smooth(.045,.085,d)*m*smooth(.17,.24,x)*smooth(.012,.040,Math.abs(y-6.609))/* not the corner itself */;if(w>.01)s.hollow.push(i,w);if(v>.01)s.wall.push(i,R[i*3]<0?v:-v)}
 // Lips: the edges that must meet, in 21 places from corner to corner.
 s.lips={up:[],lo:[],list:[]};const mouth=s.head.filter(i=>R[i*3+1]>=6.55&&R[i*3+1]<=6.68&&R[i*3+2]>=1.30);for(let k=0;k<21;k++){const x=mix(-.25,.25,k/20);let bu=0,bl=0,du=1e9,dl=1e9;for(const i of mouth){const X=R[i*3],Y=R[i*3+1],Z=R[i*3+2];if(Math.abs(X-x)>.02||Y<6.55||Y>6.68||Z<1.30)continue;const e=Math.abs(X-x)*.25;if(Y>6.6087){const q=Y+e;if(q<du){du=q;bu=i}}else{const q=-Y+e;if(q<dl){dl=q;bl=i}}}s.lips.up.push(bu);s.lips.lo.push(bl)}
 for(const i of s.head){const x=Math.abs(R[i*3]),y=R[i*3+1],z=R[i*3+2];if(x>.30||z<.8||y<6.47||y>6.76)continue;const up=y>6.6087,w=(up?smooth(6.75,6.63,y):smooth(6.48,6.585,y))*smooth(.30,.255,x);if(w>.002)s.lips.list.push(i,up?w:-w)}s.lips.list=new Float32Array(s.lips.list)
 S.set(fig.rest,s);return s}
/* ---- Relief drawn by hand: every fold is a line on the unrolled face, pressed into a height field. ---- */
const HOT=64,sheets={},rooms=new Map(),roomFor=n=>{let r=rooms.get(n);if(!r)rooms.set(n,r={best:new Float32Array(n*n).fill(9),t:new Float32Array(n*n)});return r}
class Relief{constructor(n){this.n=n;this.hot=new Uint8Array(HOT*HOT);const Q=SI.quick?.(n*n);if(Q){/* pressed in the kernel (quick.c), in one sheet for all sitters: whoever asks for f gets it as it is by then, and the next sitter's first takes it out */const w=sheets[n]??={o:Q.pin('relief '+n,()=>new Float32Array(n*n)),best:Q.pin('best '+n,()=>new Float32Array(n*n).fill(9)),t:Q.pin('way '+n,()=>new Float32Array(n*n))};w.of?.f;w.of=this;Q.zero(w.o,n*n*4);this.Q=Q;this.w=w;return}this.F=new Float32Array(n*n);Object.assign(this,roomFor(n))/* room to work in, the same for every sitter: press leaves it as it found it */}
 get f(){if(this.w){this.F=this.Q.out(this.w.o,this.n*this.n);this.w.of=this.w=null}return this.F}set f(v){this.w=null;this.F=v}
 // Remembers which of 64 x 64 tiles have any relief (and two pixels round it): most of the sheet stays flat, and nobody need look at it again.
 mark(x0,x1,y0,y1){const s=this.n/HOT,a=Math.max(0,Math.floor((x0-2)/s)),b=Math.min(HOT-1,Math.floor((x1+2)/s)),c=Math.max(0,Math.floor((y0-2)/s)),d=Math.min(HOT-1,Math.floor((y1+2)/s));for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)this.hot[j*HOT+i]=1}
 // P: points [x,y] on the standard head. depth and width in dm. puff raises the skin beside the line: + above/outside, - on the other side.
 press(s,P,{depth,width,puff=0,ends=[.25,.35],wobble=null,rough=.35}){const ph=P[0][0]*91+P[0][1]*57;const n=this.n,Q=SI.resample(P,Math.max(6,Math.round(P.length*4))).map((p,i,A)=>{const w=wobble?wobble(i/(A.length-1)):[0,0];const[u,v]=s.uv(p[0]+w[0],p[1]+w[1]);return[u*n,v*n]}),dy=n/(TOP-LOW),mid=Q[Q.length>>1],a=Math.asin((mid[0]/n*2-1)*Math.sin(BEND))/BEND*TURN,dx=n*.5*Math.cos(a/TURN*BEND)*BEND/TURN/Math.sin(BEND)/1.08,kx=1/dx,ky=1/dy,reach=width*(puff?4.2:2.6),rx=reach*dx,ry=reach*dy
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[a,b]of Q){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}x0=Math.max(0,Math.floor(x0-rx));x1=Math.min(n-1,Math.ceil(x1+rx));y0=Math.max(0,Math.floor(y0-ry));y1=Math.min(n-1,Math.ceil(y1+ry));this.mark(x0,x1,y0,y1);const M=Q.length-1;if(this.w){const K=this.Q,w=this.w;K.open();K.x.press(w.o,w.best,w.t,n,K.doubles(Q.flat()),M,kx,ky,rx,ry,x0,x1,y0,y1,width,puff,depth,ends[0],ends[1],rough,ph);return}const{best,t}=this.best?this:Object.assign(this,roomFor(n)),f=this.f
  for(let k=0;k<M;k++){const[ax,ay]=Q[k],[bx,by]=Q[k+1],ex=(bx-ax)*kx,ey=(by-ay)*ky,L=ex*ex+ey*ey||1e-9,j0=Math.max(y0,Math.floor(Math.min(ay,by)-ry)),j1=Math.min(y1,Math.ceil(Math.max(ay,by)+ry)),i0=Math.max(x0,Math.floor(Math.min(ax,bx)-rx)),i1=Math.min(x1,Math.ceil(Math.max(ax,bx)+rx));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=(i-ax)*kx,py=(j-ay)*ky,h=clamp((px*ex+py*ey)/L),d=Math.hypot(px-ex*h,py-ey*h),o=j*n+i;if(d<Math.abs(best[o])){const side=ex*py-ey*px>=0?1:-1;best[o]=d*side||1e-6;t[o]=(k+h)/M}}}
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const o=j*n+i,d=best[o];if(d===9)continue;best[o]=9;const q=t[o],e=smooth(0,ends[0],q)*smooth(1,1-ends[1],q)*(1-rough*(.5+.5*Math.sin(q*9+ph)*Math.cos(q*5.3+ph*.7)));if(e<=0)continue;let h=-gauss(d/width);if(puff){const g=d*Math.sign(puff)/width;h+=Math.abs(puff)*gauss((g-1.9)/1.15)}f[o]+=h*depth*e}}
 at(u,v){const n=this.n,a=clamp(u*n,0,n-1.01),b=clamp(v*n,0,n-1.01),i=a|0,j=b|0,x=a-i,y=b-j,o=j*n+i,f=this.f;return(f[o]*(1-x)+f[o+1]*x)*(1-y)+(f[o+n]*(1-x)+f[o+n+1]*x)*y}}
/* The fold of the upper lid runs higher or lower as asked (eyes.creaseHigh), never into the lashes. */
const foldLine=(q,k,P)=>P.map(x=>[x,SI.eyes.foldY(x,SI.foldHigh(q.creaseHigh[k]))])
/* The lines of a face, by age, weather, sex and habit. Left and right are never the same. */
function lines(ctx,s,q){const r=ctx.rnd('lines'),broad=new Relief(WIDE),fine=new Relief(FINE),{old,late,wind,lean,aged}=q,dark=()=>{const c=linear(ctx.spec.skin?.col||'#d8a98e');return smooth(.24,.05,.3*c[0]+.6*c[1]+.1*c[2])},glad=smooth(.115,.56,ctx.spec.body?.shapes?.['x-mouth-corner-puller']||0)*mix(.19,.88,smooth(10,46,ctx.age)),k=q.wrinkles*(ctx.female?.74:.88)*(aged?1+.40*aged*dark():1)/* on dark skin a furrow has less light round it to be seen by; only an old face asks for the colour, so that another one makes no young face again */ /* age lies in the form of a head first, and its lines only follow */,own=(id,v)=>q.line?SI.skinwork.line(q,id,v):v/* less or more of one kind by choice */,j=(a=.3)=>1+(r()*2-1)*a
 const wob=a=>{const f=.8+r()*1.2,p=r()*6.28,g=1+r()*1.6,o=r()*6.28;return t=>[Math.sin(t*f*3.1+p)*a*.5,Math.sin(t*g*3.1+o)*a]},told=[]/* what the years have cut, for hands that draw in lines (SI.marks.years) */,press=(P,o)=>{if(o.depth<4e-4)return;if(o.depth>.003&&told.on!==false)told.push({p:P,depth:o.depth,width:o.width});(o.width<.016?fine:broad).press(s,P,o)}
 // The frontalis lifts on either side of the centre. The skin
 // gathers in a broad bank over a short valley. Only part of
 // the valley pinches shut. Follow that path for the fine relief
 // too, so no second set of lines crosses the first in the light.
 const creaseRand=ctx.rnd('folds'),bend=ctx.rnd('brow arches')
 const gather=ctx.rnd('gathered skin')
 const fh=k*own('brow',clamp(old+wind*.25-.12)+.54*aged)*(.45+.82*q.habit[0])
 const n=3+Math.floor(r()*2.6),tilt=(r()-.5)*.05
 const main=Math.floor(creaseRand()*(n-1)),lift=.019*(creaseRand()-.5),part=creaseRand()-.5
 const sit=7.558+.081*bend(),pitch=(.262+.044*bend())/n
 for(let i=0;i<n;i++){
  const y=sit+i*pitch+r()*.012+.025*creaseRand()
  const d=.0084*fh*j(.35)*(i===main?1:.24+.56*creaseRand())
  const c=(r()-.5)*.11,w=.26+r()*.24+.05*aged,dip=.003+.023*r()
  const short=i!==main&&bend()<.63,shift=short?(bend()<.5?-.174:.174):0
  const span=w*(short?.51:.96),sag=.024*(bend()-.5)
  // Either brow may lift farther. Let a crease follow the two
  // arches, dying away earlier on the less active side.
  const west=.58+.55*gather(),east=.58+.55*gather(),rise=.014+.023*gather()
  const P=Array.from({length:7},(_,h)=>{
   const t=h/3-1,x=c+shift+span*t*(t<0?west:east),u=(x-.08*part)/.4
   return [x,y+u*(tilt+lift)-.048*u*u-dip*gauss(u/.36)+rise*gauss((Math.abs(u)-.54)/.38)
      +sag*Math.sin(5*u)+.012*(creaseRand()-.5)]
  })
  const depth=.0095*Math.tanh(d*j(.3)/.010),width=.019+.011*r(),wobble=wob(.008),ends=[.15+.22*r(),.15+.22*r()]
  press(P,{depth,width,puff:.65,wobble,ends,rough:.49})
  const side=creaseRand()<.5?0:2
  const bed=P.slice(side,side+5)
  press(bed,{depth:.35*depth,width:.008+.004*bend(),puff:.59,ends:[.26,.41],rough:.47})
  if(!short){
   const temple=P.slice(2-side,7-side)
   press(temple,{depth:.36*depth,width:.008,puff:.51,ends:[.42,.39],rough:.64})
  }
  if(!short&&aged>.05){
   // A narrow tributary separates from the tucked-in edge as
   // the skin stretches towards the temple.
   const lip=side?bed:bed.slice().reverse(),turn=bend()<.5?-.031:.039
   const fork=lip.slice(1).map(([x,y],j)=>[x,y+turn*(j/3)**1.55])
   press(fork,{depth:.45*depth*aged,width:.008,ends:[.24,.6],rough:.44})
  }
  if(r()<.35){
   const e=r()<.5?-1:1,x=e*(.14+r()*.16),h=y+.030*(r()<.5?1:-1)
   press([[x-.09,h],[x,h+.010],[x+.09,h-.004]],{depth:d*.37*j(.3),width:.012+.004*r(),wobble:wob(.005),ends:[.4,.4]})
  }
 }
 // Frown: one or two uprights between the brows, and a crossing line at the root of the nose.
 const fr=k*own('frown',clamp(old*.80+wind*.25-.08))*(ctx.female?.7:1.1)*(.30+.80*q.habit[1])*(1+.30*aged)/* worn in by the years, not a scowl */;/* fine and long, each with its own lean, and one of them deeper than the other */{const main=r()<.5?1:-1;for(const[x,h]of[[-.047,.17],[.054,.15]]){if(fr*j(.8)<.12)continue;const a=j(.30),lean=x*(.75+.75*r());press([[x*1.10,7.425],[x*j(.12),7.425+h*.42],[lean,7.425+h*a]],{depth:(.0056+.0036*aged)*fr*j(.22)*(Math.sign(x)===main?1:.62),width:.017+.0045*r(),puff:.57*Math.sign(x),wobble:wob(.006),ends:[.30,.55]})}}
 press([[-.070,7.350],[-.02,7.338],[.03,7.336],[.075,7.352]],{depth:.0034*fr*j(.4),width:.011,wobble:wob(.005),ends:[.45,.45]})
 for(const e of[1,-1]){const X=P=>P.map(([x,y])=>[x*e,y]),a=j(.22)
  // Crow's feet.
  const cf=k*own('eyes',clamp(old*.95+wind*.55-.22+glad*(.54+.43*old)))*(.5+.7*q.habit[2])*(1+.75*aged)
  const m=3+Math.floor(r()*3)
  for(let i=0;i<m;i++){
   const g=mix(-.95,.55,(i+.5)/m)+(r()-.5)*.16,L=.062+r()*.13,x=.466+r()*.021,y=7.288+.015*(i-m/2)
   const dx=Math.cos(g)*L,dy=Math.sin(g)*L,arc=.006+.009*bend()
   const P=[[x,y],[x+dx*.42,y+dy*.39-arc],[x+dx,y+dy]]
   const depth=.0059*cf*j(.58),width=.008+.006*r()
   press(X(P),{depth,width,puff:e*.45,ends:[.24,.51],wobble:wob(.004)})
   if(aged>.05){
    const [u,v]=P[1]
    press(X([[u-.021,v-.2*dy],[u+.18*dx,v+.17*dy],[u+.69*dx,v+.61*dy-.023]]),
     {depth:depth*aged*.47,width:.0072,ends:[.29,.53]})
   }
  }
  // Under the eye: the lid's own fold, the bag, and the hollow that runs down to the cheek.
  const bag=k*own('under',clamp(.10+old*.75+late*.2))*(.45+q.habit[3]*.9)*(1+.30*aged)+1.15*(q.bag[e>0?0:1]);press(X([[.185,7.232],[.24,7.205],[.32,7.192],[.40,7.203],[.455,7.232]]),{depth:.0045*(.14+bag)*a*smooth(7,16,ctx.age),width:.014,ends:[.3,.45],wobble:wob(.003)})
  press(X([[.165,7.222],[.21,7.163],[.30,7.128],[.39,7.138],[.47,7.178]]),{depth:.0160*bag*j(.25)*mix(.62,1,q.hand)*(1-.32*aged),width:mix(.030,.024,q.hand),puff:e*.7,ends:[mix(.42,.18,q.hand),.5],wobble:wob(.004)});press(X([[.158,7.215],[.20,7.13],[.27,7.07],[.36,7.035]]),{depth:.0130*k*own('under',clamp(old*.9-.03))*j(.3)*mix(.55,1,q.hand),width:mix(.040,.030,q.hand),ends:[mix(.45,.2,q.hand),.6]})/* a measured head has the hollow by the nose in its own form: the two lines begin softly there, or they add up to a hole */
  for(let i=0;i<3;i++)press(X([[.24+r()*.04,7.218-i*.021],[.32,7.206-i*.024],[.41+r()*.03,7.216-i*.02]]),{depth:.0032*k*own('under',clamp(old*1.2-.30))*(1-.23*aged)*j(.65),width:.0075+.004*aged,wobble:wob(.004),ends:[.4,.4]})
  // Upper lid: a second soft fold when it grows heavy.
  press(X([[.20,7.352],[.27,7.392],[.35,7.400],[.43,7.378],[.485,7.330]]),{depth:.0036*k*clamp(late*.8+old*.4-.1)*j(.4),width:.017,puff:-e*.5,wobble:wob(.003)})
  // Nose to mouth, mouth to chin, and the long cheek crease of lean faces.
  // The crease from the wing and the turn of the cheek follow
  // the same path. A smile rounds its outer bank. Age lets a
  // little of the hollow remain when the muscles relax.
  const nl=k*own('nose',clamp(.02+old*1.05+wind*.06))*(.62+.62*q.habit[4])*a*(1+.22*aged)
  const gl=glad*smooth(7,17,ctx.age)*(.75+.5*q.habit[4])*Math.max(.3,1-.5*nl)
  const out=(r()-.5)*.030
  const depth=.010*nl+.008*gl*mix(.33,1,smooth(20,47,ctx.age))
  press(X([[.172,6.964],[.229,6.916],[.291+out*.5,6.838],[.344+out,6.735],[.370+out,6.640],[.363+out,6.56]]),
   {depth,width:.060+.014*r(),puff:-e*.57,ends:[.22,.64],wobble:wob(.006),rough:.16})
  // The short crease below the corner turns out onto the cheek.
  // Leave room for the soft notch by the chin to turn the other way.
  const mr=k*own('mouth',clamp(old*1.05-.22))*(.5+.8*q.habit[5])*j(.3)
  press(X([[.275,6.585],[.300,6.551],[.322,6.50],[.331,6.453]]),
   {depth:.0068*mr,width:.036,puff:-e*.22,ends:[.30,.65],wobble:wob(.006)})
  const jl=k*own('jowls',clamp(old*1.15-.30))*(.55+.7*q.habit[(e>0?3:5)])*(1.15-.35*lean)
  press(X([[.35,6.54],[.42,6.445],[.50,6.45]]),{depth:-.013*jl,width:.085,ends:[.3,.4],rough:.1})
  press(X([[.324,6.45],[.297,6.37],[.264,6.31]]),{depth:.004*jl,width:.055,ends:[.4,.45],rough:.1})
  press(X([[.248,6.612],[.272,6.598],[.290,6.572]]),{depth:.0045*k*(.35+.65*old)*j(.3),width:.014,ends:[.2,.6]})
  // The cheek rounds over the jowl. Let short pleats converge
  // on the mouth fold instead of cutting vertical channels.
  press(X([[.51,6.83],[.46,6.72],[.41,6.62],[.35,6.56]]),
   {depth:.004*k*own('cheeks',clamp(lean*(old*.9+wind*.2)-.12))*j(.35),width:.056,ends:[.41,.56],wobble:wob(.01)})
  if(aged>.05){
   const pc=k*own('cheeks',aged)*(.45+.75*q.habit[e>0?1:4])
   for(let i=0;i<4;i++){
    const t=(i+.3+.5*r())/4,x=mix(.405,.63,t),y=mix(6.78,6.98,t)-.09*r(),L=mix(.08,.22,r())
    press(X([[x+.03,y],[x,y-L*.58],[x-.05,y-L]]),
     {depth:.0019*pc*j(.68),width:.022+.008*r(),puff:-e*.22,ends:[.42,.49],rough:.58,wobble:wob(.009)})
   }
  }
  for(let i=0;i<4;i++){
   const c=k*own('cheeks',late*clamp(wind*.8+lean*.5+.1))
   press(X([[.34+i*.033+r()*.02,6.81-r()*.09],[.39+i*.024,6.72],[.41+i*.028+r()*.02,6.64+r()*.05]]),
    {depth:.0016*c*j(.6),width:.015+.004*r(),wobble:wob(.008),ends:[.43,.5]})
  }
 }
 // Under the lower lip; fine uprights that pull the lips together in old age.
 press([[-.135,6.455],[-.06,6.438],[0,6.432],[.07,6.440],[.14,6.458]],{depth:.0055*k*(.35+.9*old)*j(.2),width:.019,wobble:wob(.003)});const pu=k*own('lips',clamp(late*1.1+old*.25-.22))*(ctx.female?1.15:.6);for(let i=0;i<13;i++){const x=mix(-.20,.20,(i+r()*.8)/13),t=span(LIP_TOP,Math.abs(x));press([[x*1.04,t+.012+r()*.05],[x*1.01,t-.004],[x,t-.03]],{depth:.0023*pu*j(.78),width:.0115,wobble:wob(.002)});if(i%2)press([[x,6.532],[x*1.03,6.505],[x*1.08,6.472-r()*.02]],{depth:.0024*pu*j(.7),width:.0075})}
 told.on=false
 /* Lips: uprights at every age, but no two alike and never in ranks: a few run from the seam to the edge, most fade half way, and they stand in groups. A child's lips are nearly smooth. */
 for(let i=0;i<180;i++)r()/* as much chance as the lips once took from this row: what comes after them stays the same person's */;{const r=ctx.rnd('lips'),dry=(.6+.8*old+q.dry*.5)*mix(.35,1,smooth(3,16,ctx.age));for(const[n,K,e,w]of[[19,LIP_LOW,1.09,.215],[17,LIP_TOP,1,.205]]){const g=Array.from({length:n+1},()=>.30+1.7*r()*r()),all=g.reduce((a,b)=>a+b);let t=0;for(let i=0;i<n;i++){t+=g[i];const x=mix(-w,w,t/all),a=Math.abs(x),m=span(K,a),k=2.5*r()**1.8*(1-.45*smooth(.10,.21,a)),from=.05+.18*r(),to=mix(.33,.86,r()**.68),lean=(r()-.5)*.014;press([[x*mix(1,e,.2),mix(6.61,m,from)],[x*mix(1,e,.6)+lean,mix(6.61,m,(from+to)/2)],[x*e+lean*1.7,mix(6.61,m,to)]],{depth:(e>1?.00105:.00092)*dry*k,width:.0044+.0036*r(),ends:[.25,.55],wobble:wob(.002)})}}}
 // What every face has: the groove round the wing of the nose, the two ridges under it, the fold of the lid, the rim of the lips.
 for(const e of[1,-1]){const X=P=>P.map(([x,y])=>[x*e,y]);press(X([[.110,6.984],[.143,6.962],[.163,6.922],[.164,6.880],[.150,6.850]]),{depth:.0085*j(.2)*q.formed*mix(.06,1,q.hand),width:.0125,puff:e*.12,ends:[.35,.25],rough:.1});press(X([[.034,6.812],[.040,6.765],[.052,6.712]]),{depth:-.0030*j(.3)*mix(.4,1,q.formed)*mix(.1,1,q.hand),width:.017,ends:[.35,.3],rough:.1});{const k=e>0?0:1;press(X(foldLine(q,k,[.185,.22,.28,.34,.41,.462])),{depth:.0022*mix(.20,1,q.hand)*Math.pow(q.crease[k],1.3)*(ctx.child?.60:1)*j(.2),width:.0095,puff:-e*.35*q.hand/* a modelled lid needs the raised edge; on a measured one it was a pale line round the eye */,ends:[.2,.35],rough:.1}/* the fold itself is made in eyes.js (mould) */);if(q.crease[k]<.7)press(X([[.20,7.318],[.25,7.342],[.31,7.354],[.37,7.350],[.43,7.324]]),{depth:-.0042*(1-q.crease[k]/.7),width:.017,ends:[.3,.35],rough:.1})}press(X([[.012,6.698],[.062,6.714],[.095,6.717],[.15,6.702],[.21,6.664]]),{depth:-.0034*mix(1,.4,late)*mix(.4,1,q.hand),width:.0100,ends:[.2,.45],rough:.1});press(X([[.03,6.484],[.10,6.490],[.155,6.512],[.21,6.553]]),{depth:-.0016*mix(1,.4,late)*mix(.4,1,q.hand),width:.0110,ends:[.3,.45],rough:.1})/* the edge of the lips is a small soft roll that catches light, and no line */}
 press([[0,6.80],[0,6.755],[0,6.705]],{depth:.0018*mix(.3,1,q.formed)*mix(.1,1,q.hand),width:.024,ends:[.3,.2],rough:0});press([[-.17,6.520],[-.09,6.492],[0,6.488],[.09,6.492],[.17,6.520]],{depth:.0030*mix(.3,1,q.hand),width:.011,ends:[.3,.3],rough:.2})
 told.on=true
 // The neck bends into a broad soft fold. It can stop at a
 // tendon on one side. Only the compressed part has a fine seam.
 const nk=k*own('neck',clamp(.15+old*.94+wind*.2))
 const sites=ctx.throatFolds,leaning=ctx.throatSlope
 const deep=creaseRand()<.65||!sites[1]?0:1
 const creased=clamp(+(ctx.spec.neck?.fold_depth??.38),0,1.5)
 for(let i=0;i<3;i++){
  const y=6.18-sites[i],w=.34+r()*.12,o=(r()-.5)*.098
  const depth=.0074*Math.tanh(nk)*Math.sqrt(creased)*j(.28)*(i===deep?1:.29+.37*creaseRand())
  const width=.025+.014*r(),wobble=wob(.005)
  if(!sites[i])continue
  const curve=t=>{
   const x=o+t*w
   return [x,y+.54*x*x-leaning*x+.005*Math.sin(5*t+i)]
  }
  const P=[-1,-.69,-.38,0,.33,.72,1].map(curve)
  press(P,{depth,width,puff:.67,ends:[.26+.2*creaseRand(),.21+.18*creaseRand()],wobble,rough:.49})
  const from=creaseRand()<.5?0:2
  press(P.slice(from,from+5),{depth:depth*.31,width:.012,ends:[.35,.43],rough:.68})
 }
 // A slack pleat runs down the inner side of a cord and turns
 // toward the pit, ending as the skin stretches over the collar.
 for(const e of[1,-1]){
  const x=.116*e*j(.29),foot=.088*e*j(.28)
  const loose=.0118*aged*Math.tanh(nk)*(.62+.52*lean)*j(.43)
  press([[x*1.16,6.13],[x,5.96],[foot,5.76],[foot*.94,5.58]],
   {depth:loose,width:.038,puff:e*.85,ends:[.27,.45],rough:.43})
 }
 if(aged>.05)for(const e of[1,-1])for(let i=0;i<5;i++){
  const x=.08+.085*i+r()*.03,y=6.05-.03*i-r()*.05
  const P=[[x*e,y],[(x-.012-.02*r())*e,y-.16],[(x-.05-.03*r())*e,y-.34-.10*r()]]
  press(P,{depth:.0026*aged*Math.tanh(nk)*j(.7),width:.020+.014*r(),puff:e*.44,ends:[.35,.45],rough:.63,wobble:wob(.010)})
 }
 // The skin itself loosens: very fine crossing lines on cheeks and neck.
 const net=k*own('net',clamp(late*.9+wind*old*.5-.12));if(net>.03)for(let i=0;i<190;i++){const e=r()<.5?-1:1,x=(.24+r()*.26)*e,y=6.62+r()*.55,g=(r()<.5?.5:-.9)+(r()-.5)*.5,L=.022+r()*.03;press([[x,y],[x+Math.cos(g)*L*e,y+Math.sin(g)*L]],{depth:.0008*net*(1+1.1*aged)*j(.7),width:.006,ends:[.4,.4]})}
 return{broad,fine,told}}
/* ---- What the kit's head leaves out, and what every painter looks for: the line between the lips bends down in the middle and rises on both sides of it, the corners of the mouth lie in small pits, the two ridges under the nose, the pillows of the lips,
   the step under the lower lip, the hollow between eye and nose, the edge of the cheek bone. Each is a push along the axes of the head (right, up, front), written for the left side of the standard head at full strength;
   how strong is the sitter's own (q.form, from chance: no two mouths are the same). ---- */
/* Where a place lies in the opening of the nose: how far from its middle (1 = the rim), along it and across it. */
const NOSTRIL=(x,y,z)=>{if(z<1.42||y<6.80||y>6.97)return[9,0,0];const u=x-.094,v=(y-6.864)*.6+(z-1.583)*.8,c=.8961,s=-.4439,a=u*c+v*s,b=-u*s+v*c;return[Math.hypot(a/.047,b/.0195),a,b]}
/* Work on the fine mesh after the bridge and wings have taken their places.
   Measure from the lower rim of each opening in the axes of the seated head.
   The dark inner wall follows the rim. A millimetre of width moves each edge
   half a millimetre and fades into the cheek and the tip. */
function openings(fig,s,nose){
 if(!nose)return
 const {p:P,head:H}=fig,R=s.of,up=H.up,out=H.right
 const points=s.nares??=s.head.filter(i=>{const o=3*i;return Math.abs(R[o])<.29&&R[o+1]>6.69&&R[o+1]<7.08&&R[o+2]>1.26})
 const along=(o,v)=>P[o]*v[0]+P[o+1]*v[1]+P[o+2]*v[2],raise=clamp(+nose.columella_mm||0,-3,4)*.01
 for(const sign of [-1,1]){
  const own=sign<0?nose.r:nose.l
  const height=clamp(+(own?.aperture_mm??nose.aperture_mm)||0,-3,3),width=clamp(+(own?.span_mm??nose.span_mm)||0,-4,4)
  const round=clamp(+(own?.round??nose.round??0))
  const arch=clamp(+(own?.arch_mm??nose.arch_mm)||0,-2,3)*.01
  const rim=clamp(+(own?.outer_mm??nose.outer_mm)||0,-4,4)*.01
  const wing=clamp(+(own?.wing_mm??nose.wing_mm)||0,-4,6)*.01
  const sill=clamp(+(own?.sill_mm??nose.sill_mm)||0,-2,5)*.01
  const septum=clamp(+nose.septum_mm||0,-3,6)*.005
  if(!height&&!width&&!raise&&!round&&!arch&&!rim&&!wing&&!sill&&!septum)continue
  let base=Infinity,centre=0,weight=0
  for(const i of points){
   const o=3*i
   if((R[o]<0?-1:1)!==sign||s.hole[i]<.15)continue
   base=Math.min(base,along(o,up))
   centre+=s.hole[i]*along(o,out);weight+=s.hole[i]
  }
  if(!weight)continue
  centre/=weight
  for(const i of points){
   const o=3*i,x=Math.abs(R[o]),y=R[o+1],z=R[o+2]
   if((R[o]<0?-1:1)!==sign)continue
   const a=smooth(1.43,1.53,z)*smooth(1.73,1.63,z)*smooth(6.72,6.83,y)*smooth(7.03,6.91,y)
   const w=a*smooth(.002,.059,x)*smooth(.218,.147,x),t=along(o,up)-base-.021
   // The top and bottom turn together in an arch around the opening.
   // The wing continues out into the cheek beyond its outer corner.
   const bow=arch*gauss((x-.090)/.031),outer=rim*smooth(.068,.135,x)*smooth(.18,.145,x)
   const drop=wing*smooth(.112,.172,x)*smooth(.265,.175,x)*smooth(1.27,1.455,z)*gauss((y-6.871)/.105)
   // The sill turns up and forward to meet the floor of the passage.
   // In the plane of the opening b is negative towards the upper lip.
   const b=.4439*(x-.094)+.8961*((y-6.864)*.6+(z-1.583)*.8)
   const ledge=sill*smooth(.018,.064,x)*smooth(.162,.124,x)*smooth(.002,-.018,b)*smooth(-.100,-.039,b)*smooth(6.76,6.83,y)*smooth(6.94,6.87,y)
   const spread=sign*septum*smooth(0,.046,x)*smooth(.126,.050,x)*smooth(6.958,6.880,y)*a
   const dy=ledge+a*(bow+outer)-drop+w*height*.005*Math.tanh(t/.022)+raise*gauss(x/.063)*smooth(1.43,1.54,z)*smooth(1.79,1.59,z)*smooth(6.72,6.83,y)*smooth(6.97,6.87,y)
   const dx=spread+w*width*.005*Math.tanh((along(o,out)-centre)/.038)
   for(let c=0;c<3;c++)P[o+c]+=up[c]*dy+out[c]*dx+H.front[c]*ledge*.60
  }
  // In a narrow nostril the free wall wraps back onto the lip.
  // Lift only the outer corner and turn the lower bank inwards.
  // Moving the whole wing up would hide the opening.
  const small=smooth(0,-1.42,height)
  if(small){
   for(const i of points){
    const j=i*3,x=R[j]*sign,y=R[j+1],z=R[j+2]
    if(x<.06||x>.22||y<6.74||y>6.93||z<1.38)continue
    const base=small*gauss((y-6.833)/.048)*smooth(1.38,1.48,z)*smooth(1.59,1.53,z)
    const corner=base*smooth(.096,.173,x)*smooth(.218,.176,x)
    const foot=base*gauss((x-.124)/.042)*smooth(6.874,6.827,y)
    for(let c=0;c<3;c++)P[j+c]+=.01*(up[c]*(2.25*corner-.27*foot)-out[c]*sign*.72*corner+H.front[c]*(.76*foot-1.10*corner))
   }
  }
  // Soften the transition from the angled rim into the septum. Keep
  // the depth of the passage and the free edge of the wing.
  const n=(s.rimNets??={})[sign]??=SI.eyes.net(s,points.flatMap(i=>{
   const o=i*3,x=R[o]*sign,y=R[o+1],z=R[o+2]
   if(x<0)return[]
   const [e]=NOSTRIL(x,y,z),k=.66*smooth(.137,.075,x)*smooth(2.5,1.15,e)*smooth(.18,.65,e)
   return k>.005?[[i,k]]:[]
  }))
  const rounds=clamp(Math.round(Math.abs(raise)*750+Math.abs(height)*4+Math.abs(width)*2),0,17)+Math.round(28*round)
  SI.evenSkin(P,n.of,n.near,n.k,rounds)
 }
}
// Keep the scanned wing and sill intact. Collect individual offsets
// in the axes of the seated head and apply them after smoothing.
function nasalForm(ctx,s){
 const {fig,spec,traits:q}=ctx,{head:H}=fig,R=s.of,nose=spec.nose
 const settings=['r','l'].map(side=>[
  clamp(+(nose?.[side]?.out_mm??nose?.out_mm)||0,-2.5,2.5),
  clamp(+(nose?.[side]?.up_mm??nose?.up_mm)||0,-3,3)
 ])
 const scale=.01*q.formed
 const cleft=clamp(+nose?.cleft_mm||0,0,.7)
 const capWidth=clamp(+nose?.capWidth_mm||0,-4,4)
 const supratip=clamp(+(nose?.supratip_mm??1.5)||0,0,3)
 const patch=s.alar??=s.head.filter(i=>{
  const j=3*i
  return Math.abs(R[j])<.24&&R[j+1]>6.74&&R[j+1]<7.19&&R[j+2]>1.39
 })
 const finish=s.noseOffsets??=new Float32Array(patch.length*3)
 let k=0
 for(const i of patch){
  const j=i*3,sign=R[j]<0?-1:1,x=Math.abs(R[j])*100,y=(R[j+1]-6.86)*100,z=(R[j+2]-1.5)*100
  const [out,up]=settings[sign<0?0:1]
  // The sides follow the dip of the bridge. Dropping only the
  // central strip leaves the outer slopes too shallow, especially
  // where the top plane widens into the paired cartilages.
  const dip=smooth(6,18,y)*smooth(31,18,y)*smooth(17,8,x)*smooth(-7,1,z)
  const side=smooth(3.5,11,x)*smooth(19,14,x)*smooth(-10,-3,z)
  const wall=side*smooth(4,12,y)*smooth(32,17,y)*(.35+.16*Math.max(0,capWidth))
  const crown=smooth(11.5,16,z)*gauss((y-7.5)/(y>7.5?3.5:5.5))
  const split=crown*gauss(x/2.1)*smooth(13,6,y)
  const round=smooth(.6,7.9,x)*smooth(15,9,x)*smooth(5,10,z)*gauss((y-7.5)/6.6)
  // Carry both banks of the opening together, fading towards
  // the cheek and the middle of the septum.
  const move=smooth(0,5,x)*smooth(22,13,x)*smooth(-11,-3,y)*smooth(13,3,y)*smooth(-6,2,z)
  const widen=.5*capWidth*round*smooth(-.2,5.6,y)+out*move
  // The column hangs below the rims. Carry the turn up into the
  // underside of the tip, leaving the floor of each passage clear.
  const column=gauss(x/6.1)*smooth(-11,-3,y)*smooth(9,0,y)*smooth(-3,6,z)
  // Two soft shoulders on the tip. They meet in a single crest and
  // recede into the hollows above the free edges of the wings.
  const lobe=(gauss((x-2.7)/4.1)+gauss((x+2.7)/4.1))*gauss((y-6.1)/3.4)*smooth(11,16,z)
  const flank=gauss((x-8.6-.14*(y-7))/3.1)*gauss((y-7.5)/6.7)*smooth(6,13,z)
  // Follow the turn of the wing into the cheek. The broad raised
  // bank on the inside curls down into a narrow groove.
  const arc=Math.hypot((x-11.4)/6.1,(y-3.15)/6.4)
  const root=smooth(9,14,x)*smooth(-10,-3,z)*smooth(11,6,z)*smooth(-4,1,y)
  const curl=root*(.83*gauss((arc-.58)/.32)-1.12*gauss((arc-1)/.21))
  const bow=gauss((x-8.5)/3.3)*gauss((y-.9)/5.7)*smooth(0,7,z)
  // Let the side plane of the bridge narrow into the tip.
  const slope=smooth(2,7,x)*smooth(15,9,x)*gauss((y-16)/8)*smooth(2,10,z)
  const depth=supratip*dip+wall+cleft*split+1.08*flank+.59*slope-.46*lobe-curl
  for(let c=0;c<3;c++){
   finish[k++]=scale*(H.up[c]*(up*move-.30*column+.72*bow)+H.right[c]*widen*sign-H.front[c]*depth)
  }
 }
}
const FEATURES={
 line:(x,y)=>{const w=smooth(6.50,6.57,y)*smooth(6.72,6.65,y)*smooth(.285,.235,x);return[0,w*(-.0072*gauss(x/.052)+.0040*gauss((x-.105)/.055)-.0010*gauss((x-.19)/.05)),.006*gauss(x/.05)*gauss((y-6.645)/.028)]},
 /* no more than a shade: a deep pit with a thin rim makes a mouth pout. Beside it lies the knot where the small muscles of the mouth meet */
 corner:(x,y)=>{const p=gauss(Math.hypot((x-.272)/.034,(y-6.600)/.030));return[0,.002*p,-.0062*p+.0085*gauss(Math.hypot((x-.336)/.052,(y-6.585)/.075))]},
 philtrum:(x,y)=>{/* its two crests stand 10 mm apart on the lip and 7 under the nose */const u=smooth(6.70,6.82,y),w=smooth(6.695,6.715,y)*smooth(6.845,6.80,y);return[0,0,w*(-.0050*gauss(x/mix(.026,.019,u))+.0040*gauss((x-mix(.050,.036,u))/mix(.029,.023,u)))+.0030*gauss(x/.05)*gauss((y-6.69)/.024)]},
 pillow:(x,y)=>[0,0,.0085*gauss((x-.088)/.062)*gauss((y-6.553)/.034)-.0050*gauss(x/.024)*gauss((y-6.55)/.034)-.0045*gauss((x-.10)/.05)*gauss((y-6.655)/.022)],
 step:(x,y)=>[0,0,-.0135*gauss((y-6.448)/.040)*gauss(x/.160)+.0060*gauss((y-6.33)/.07)*gauss(x/.13)],
 socket:(x,y)=>[0,0,-.0150*gauss(Math.hypot((x-.160)/.042,(y-7.345)/.048))-.0110*gauss(Math.hypot((x-.36)/.16,(y-7.405)/.030))],
 nose:(x,y,z)=>{const w=smooth(1.40,1.50,z);return[-.0085*w*gauss(Math.hypot((x-.095)/.035,(y-7.030)/.060)),0,-.0070*w*gauss(Math.hypot((x-.088)/.028,(y-7.005)/.035))]},
 /* The figure has a dimple where a nostril is. A real one is a hole: an oval of five by ten millimetres that runs from beside the tip out to the wing, with a rim all round, and goes up and back into the dark. */
 nostril:(x,y,z)=>{
  const[e,a,b]=NOSTRIL(x,y,z)
  if(e>4)return[0,0,0]
  const w=.075*smooth(1.12,.55,e),f=.006*smooth(1.9,1,e)*smooth(.2,.9,e)
  const c=Math.cos(.46),s=-Math.sin(.46),p=c*a/.0022-s*b/.00038,q=s*a/.0022+c*b/.00038,l=Math.hypot(p,q)||1
  // Turn the wall inwards under the free rim. Keep the low sill
  // where it joins the upper lip and let the arch pass over it.
  const u=(x-.094)/.050,entrance=smooth(1.38,.46,Math.hypot(u,(b+.020)/.029))*smooth(6.810,6.847,y)
  const arch=.016*entrance
  return[f*p/l,.8*w+.6*f*q/l+arch,-.6*w+.8*f*q/l-.82*arch]
 },
 /* wing and tip are two bodies: the wing a small round cushion, the tip two domes side by side, and a shallow valley between tip and wing that runs down to the rim of the nostril */
 wing:(x,y,z)=>{const a=gauss(Math.hypot((x-.134)/.032,(y-6.905)/.042))*smooth(1.36,1.46,z),v=gauss((x-(.078+.10*(y-6.90)))/.017)*gauss((y-6.925)/.055)*smooth(1.46,1.54,z),t=smooth(1.56,1.62,z);return[.0060*a-.0020*v,0,.0055*a-.0072*v+t*(.0050*gauss(Math.hypot((x-.034)/.026,(y-6.962)/.040))-.0022*gauss(x/.014)*gauss((y-6.955)/.045))]},
 // The wing is a small round cushion of its own: a groove runs over
 // it from the cheek to the tip, and the flesh below swells out.
 alar:(x,y,z)=>{
  const u=x-.146,v=y-6.920,r=Math.hypot(u/1.02,v),front=smooth(1.22,1.36,z)
  const arc=gauss((r-.060)/mix(.027,.017,smooth(-.040,.020,u)))*smooth(.000,.030,v+.25*Math.abs(u))*smooth(.072,.140,x)
  const swell=gauss(Math.hypot(u/.034,(v+.002)/.036))
  return[front*(.0075*swell-.0065*arc),0,front*(.0060*swell-.0100*arc)]
 },
 // Lift the cheekbone on a broad sloping pad. The narrow, level
 // ridge caught the whole window in a line beneath the outer lid.
 bone:(x,y,z)=>{
  const w=smooth(.55,.80,z),slope=y-7.036-.19*(x-.45)
  return [w*(-.016*gauss(Math.hypot((x-.56)/.12,(y-6.83)/.13))
     +.007*gauss(slope/.142)*smooth(.33,.51,x)*smooth(.76,.64,x)),0,
   w*(-.020*gauss(Math.hypot((x-.50)/.12,(y-6.80)/.14))
     +.007*gauss(Math.hypot((x-.45)/.15,slope/.13)))]},
 temple:(x,y,z)=>{const w=smooth(.45,.75,z);return[-.020*w*gauss(Math.hypot((x-.64)/.11,(y-7.62)/.17)),0,0]}}
// Fifteen offsets between the corners, from the sitter's right to
// left. Share a little of each offset with the neighbouring stations
// before cubic interpolation so even a short peak has rounded flanks.
function lipCurve(values,carry=false){
 if(!Array.isArray(values))return null
 const v=Array.from({length:17},(_,i)=>i&&i<16?clamp(+values[i-1]||0,-3,3):0)
 if(carry){v[0]=v[1];v[16]=v[15]}
 const c=v.map((a,i)=>i&&i<16?.78*a+.11*(v[i-1]+v[i+1]):a)
 return x=>{
  const u=clamp(x*32+8,0,16),i=Math.min(15,Math.floor(u)),t=u-i
  const a=c[i],b=c[i+1],m=i?.5*(b-c[i-1]):0,n=i<15?.5*(c[i+2]-a):0
  return mix(a,b,t*t*(3-2*t))+t*(1-t)*((1-t)*m-t*n)
 }
}
// Distance down the resting profile, then back under the chin. Offsets
// follow the front of the face at the lips and turn with the chin pad.
// Keep both sides of the contact line together. The jaw and nose have
// their own controls beyond the ends of this strip.
function lowerProfile(ctx,s){
 const {spec,fig,traits:q}=ctx,{p:P,head:H}=fig,R=s.of
 const age=smooth(7,19,ctx.age)*(1-q.hand)
 const extra=Array.isArray(spec.lips?.profile_mm)?spec.lips.profile_mm:null
 if(!age&&!extra)return
 const ease=(1-smooth(.015,.16,SI.mouthOpen?.(spec)||0))*(1-smooth(.12,.65,spec.body?.shapes?.['x-mouth-corner-puller']||0))
 if(!ease)return
 const male=[-.52,-.72,-.83,-.80,-.92,-.16,.22,.02,-.40,-.66,-1.02,-1.19,-.80,-.38,-.20,-.33,-.57]
 const female=[-.41,-.49,-.29,-.16,-.37,-.13,.19,.09,-.18,-.44,-.85,-1.34,-1.31,-.71,-.34,-.29,-.51]
 const v=male.map((m,i)=>age*mix(m,female[i],spec.female??.5)+clamp(+extra?.[i]||0,-5,5))
 // Skin that comes forward much more than the lip above it folds
 // over the edge of the lip and leaves a hard little line there.
 for(let k=7;k>1;k--)v[k-1]=Math.max(v[k-1],v[k]-.9*mix(1,3,1-ease))
 // When the chin is drawn back, spread the turn over a longer arc
 // so two neighbouring strips cannot bunch up at the point.
 const blend=smooth(2,5,-Math.min(v[9],v[10],v[11],v[12],v[13]))
 for(const i of within(s,.49,5.94,6.85,.77)){
  const j=i*3,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
  if(x>.49||y<5.94||y>6.85||z<.77||s.inside[i])continue
  const d=z+1.23*x*x
  // Round off the change from measuring downwards to measuring
  // back so that the tangent is continuous across the chin.
  const back=d>=1.51?0:d<=1.45?1.48-d:(1.51-d)**2/.12
  const t=(6.608-y+back)/.06+3
  if(t<=-1||t>=18)continue
  const turn=smooth(9.3-2.2*blend,13.2+1.1*blend,t),chin=smooth(5.3,9.3,t)
  const side=smooth(.36+.13*chin,.075+(.035+.086*blend)*chin,x)
  const w=side*smooth(.77,1.03,z)*smooth(5.94,6.12,y)*smooth(6.85,6.775,y)
    *smooth(-1,0,t)*smooth(18,16,t)*smooth(1.17,1.34,d+chin*.44)
  if(!w)continue
  const u=clamp(t,0,16),k=Math.min(15,Math.floor(u)),f=u-k
  const a=v[k],b=v[k+1],l=k?.5*(b-v[k-1]):0,r=k<15?.5*(v[k+2]-a):0
  const offset=mix(a,b,f*f*(3-2*f))+f*(1-f)*((1-f)*l-f*r)
  const angle=turn*Math.PI*.5,scale=.01*ease*w,amount=scale*offset
  // The underside is seen against the neck from the front. Broaden
  // the pad on each side as it turns away from the profile.
  const pad=age*mix(.45,1.18,spec.female??.5)*smooth(8.7,12.1,t)*smooth(17,14.4,t)
  const span=smooth(.03,.24,x)*smooth(6.43,6.27,y)*smooth(6.115,6.195,y)
  const wide=age*2.7*span*Math.sign(R[j])
  const forward=amount*Math.cos(angle),down=amount*Math.sin(angle)+scale*pad
  for(let c=0;c<3;c++)P[j+c]+=forward*H.front[c]-down*H.up[c]+scale*wide*H.right[c]
 }
 // Bringing the chin back compresses the skin round its lower edge.
 // Ease the tightest part of that turn into the existing jaw pad.
 const net=s.underJaw
 if(blend&&net&&(spec.age??25)>14&&SI.born?.grows(spec)){
  const weights=s.chinTurn??=net.k.map((v,k)=>v*smooth(.42,.14,Math.abs(R[3*net.of[k]])))
  SI.evenSkin(P,net.of,net.near,weights,Math.round(11*blend*blend*ease))
 }
}
// Move the skin either side of the border with it, leaving the chin
// and nose in place. The seam carries both margins together, so its
// small waves cannot open a crack between the lips.
function lipMargins(ctx,s){
 const {fig,spec,traits:q}=ctx,{p:P,head:H}=fig,R=s.of,l=spec.lips||{}
 const ease=(1-smooth(.015,.11,SI.mouthOpen?.(spec)||0))*(1-smooth(.12,.62,spec.body?.shapes?.['x-mouth-corner-puller']||0))
 if(!ease)return
 const top=lipCurve(l.upper_curve_mm),base=lipCurve(l.lower_curve_mm),line=lipCurve(l.seam_curve_mm,true)
 const grown=(1-q.hand)*smooth(4,17,ctx.age)
 if(!(top||base||line||grown))return
 for(const i of within(s,.34,6.358,6.818,1.17)){
  const j=i*3,x=R[j],a=Math.abs(x),d=R[j+1]-6.608,z=R[j+2]
  if(a>=.34||d<-.25||d>.21||z<1.17)continue
  const upper=d>0,rim=upper?span(LIP_TOP,a)-6.608:6.608-span(LIP_LOW,a)
  const reach=clamp((Math.abs(d)-.009)/Math.max(.024,rim-.009))
  // The bow dips between two crests, then falls away under the wings.
  // The fleshy pads sit inside one arc, highest at its outer thirds.
  const bow=.34*gauss((a-.061)/.032)-.20*gauss(a/.028)-.51*gauss((a-.151)/.046)
  const arc=.30*gauss((a-.105)/.060)-.15*gauss(a/.068)
  const offset=(upper?top?.(x):base?.(x))||0
  const edge=offset+grown*(upper?bow:arc)*smooth(.24,.18,a)
  const move=(line?.(x)||0)*smooth(.34,.235,a)+reach*edge
  const shift=.01*move*ease*smooth(1.17,1.30,z)*smooth(upper?.21:.25,rim,Math.abs(d))
  for(let k=0;k<3;k++)P[j+k]+=shift*H.up[k]
 }
}
// Coordinates in the closed, neutral mouth. Both lips must take the
// same turn at contact. Only the free margins can move independently.
function restingLips(ctx,s){
 const {fig,spec,traits:q}=ctx,{p:P,head:H}=fig,R=s.of,l=spec.lips||{}
 const pull=spec.body?.shapes?.['x-mouth-corner-puller']||0
 const ease=(1-smooth(.015,.11,SI.mouthOpen?.(spec)||0))*(1-smooth(.12,.62,pull))
 const grown=(1-q.hand)*smooth(4,17,ctx.age)
 const corner=ctx.rnd('lip corner')
 const turns=[corner(),corner()]
 const bead=clamp(+l.bead_mm||0,-1.2,1.5)
 const pads=clamp(+l.pads_mm||0,-.7,1.2)+grown*.36
 const hollow=clamp(+l.pocket_mm||0,-.8,1.6)
 const columns=clamp(+l.columns_mm||0,-.65,1)+grown*.24
 const roll=clamp(+l.roll_mm||0,-1.5,2)+grown*.55
 const lowerRoll=clamp(+l.lower_roll_mm||0,-2,2)
 const taper=clamp(+l.taper_mm||0,-1.8,2.4)+grown*.98
 if(!ease||!(grown||bead||pads||hollow||columns||roll||lowerRoll||taper))return
 for(const i of within(s,.46,6.32,6.835,1.005)){
  const j=3*i,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
  if(x>.46||z<1.005||y<6.32||y>6.835)continue
  const w=.01*ease*smooth(1.005,1.21,z)*smooth(.46,.395,x)
  const d=y-6.608,t=span(LIP_TOP,x)-6.608,b=6.608-span(LIP_LOW,x)
  const upper=smooth(.008,Math.max(.034,t),d)*smooth(.205,t,d)
  const lower=smooth(.008,Math.max(.035,b),-d)*smooth(.24,b,-d)
  const lobes=gauss((x-.082)/.057),centre=gauss(x/.045)
  const seam=(.31*lobes-centre)*gauss(d/.056)
  // The central tubercle rests in the cleft between the lower pads.
  // Carry both banks through the same shallow dip and side rises.
  const wave=grown*(.72+.60*turns[0])*(seam+.34*lobes*gauss(d/.068))
  const dy=wave+bead*seam+grown*(1.04+.14*ctx.female)*upper*smooth(.25,.105,x)
    +taper*lower*gauss((x-.177)/.057)*smooth(.244,.20,x)
  // The tubercle swells beneath the bow. At the two peaks a narrow
  // roll continues up into the pillars on either side of the groove.
  const bow=gauss((d-t-.005)/.018)*smooth(.192,.082,x)
  const pillar=mix(.064,.036,smooth(.091,.20,d))
  const phil=(gauss((x-pillar)/.025)-.7*gauss(x/.032))*smooth(.066,.099,d)*smooth(.220,.17,d)
  // Set projection independently of the two pads. The lower roll
  // reaches the chin gradually but stops short of the contact notch.
  // The crease fades into a small bank on its lower, outer side.
  // Its angle and reach are independent at the two corners.
  const turn=turns[R[j]>0?1:0]-.5
  const side=x-.254,v=d+side*(.35+.64*turn)
  const crease=gauss(side/(.039+.024*turn))*gauss(v/.016)
  const cheek=gauss((side-.023)/.040)*gauss((v+.023)/.027)
  // The depth control seats a broader hollow below the crease.
  // Leave its centre clear of the raised bank beside the mouth.
  const pocket=hollow*(.50*gauss((x-.306)/.043)*gauss((d+.019)/.056)
    -gauss((x-.26)/.032)*gauss((d+.006)/.029))
  const dz=roll*gauss((d-.047)/.043)*gauss(x/.133)
    +lowerRoll*gauss((d+.061)/.059)*gauss(x/.137)*smooth(.006,.036,-d)
    +grown*(.27*bow+.36*gauss((d+.161)/.067)*gauss(x/.17))
    +columns*phil+pads*(lobes-.45*centre)*gauss((d+.057)/.044)
    +grown*.66*(.66*cheek-(.67+.40*turn)*crease)+pocket
  for(let k=0;k<3;k++)P[j+k]+=w*(dy*H.up[k]+dz*H.front[k])
 }
}
function stretchLips(ctx,s){
 const {fig,spec}=ctx,{p:P,head:H}=fig,R=s.of
 const grown=(1-ctx.traits.hand)*smooth(4,17,ctx.age)
 if(!grown)return
 const shape=spec.body?.shapes||{},pull=shape['x-mouth-corner-puller']||0
 const smile=smooth(.19,.67,pull+.2*(shape['x-mouth-retraction']||0))
 const shut=1-smooth(.012,.095,SI.mouthOpen?.(spec)||0)
 const late=ctx.traits.late
 // A relaxed mouth tucks in at the corners, with less projection
 // through the centre of the lower lip. Release it for a smile.
 const rest=shut*(1-smooth(.16,.42,pull))
 // The lower lip spreads over the teeth on a closed smile. Let
 // the upper lip keep its bow as the lower pad flattens.
 const held=shut*smile
 // Keep the body of the lip in an easy closed smile. Let it
 // flatten only once the corners pull tightly back.
 const easy=shut*smooth(.14,.34,pull)*(1-smooth(.53,.73,pull))
 const stretch=smile*(1-.78*easy)
 // A thin lower lip rolls out a little as it presses against
 // the upper lip. A tall upper lip rolls in at the sides.
 const thin=easy*clamp(.24-.24*(spec.lips?.lower_mm||0))
 const full=smooth(.14,.46,shape['mouth-upperlip-height']||0)*smooth(.1,1.9,spec.lips?.upper_mm||0)
 for(const i of within(s,.4,6.358,6.798,1.1)){
  const j=i*3,x=R[j],a=Math.abs(x),d=R[j+1]-6.608,z=R[j+2]
  if(a>.40||d<-.25||d>.19||z<1.10)continue
  const w=grown*smooth(1.10,1.30,z)*smooth(.40,.26,a)*smooth(.19,.11,d)*smooth(-.25,-.13,d)
  const edge=smooth(.015,.099,Math.abs(d)),pad=smooth(.227,.05,a)
  // Pull the coloured surface out over the sides. The middle thins
  // as the lip unfurls, without separating the two banks of the seam.
  const right=x*(.041+.105*smooth(.273,.128,a)+(-.026-.012*shut)*smile*smooth(.12,.22,a))*gauss(d/.125)
  const flat=pad*edge*(d<0?.009+(.015+.014*shut)*stretch:.002+(.009+.001*shut)*stretch)
  const corner=gauss((a-.247)/.065)*gauss(d/.068)
  // The pillars rise from the peaks even when the lip stretches.
  const peak=gauss((a-.070)/.050)
  const pillars=gauss((a-.061+.21*(d-.092))/.029)-.72*gauss(a/.034)
  const groove=pillars*smooth(.051,.098,d)
  const contour=((.004+.005*easy)*peak-.001*gauss(a/.040))*(1-.5*(1-shut)*smile)*smooth(.012,.076,d)
  const turn=(.010-.006*easy)*gauss((a-.163)/.062)*smooth(-.015,-.076,d)
  const fold=(.007*held+.031*full)*gauss((a-.151)/.076)+.012*full*gauss(a/.041)
  const up=contour+turn-.035*thin*pad*smooth(.008,.088,-d)-fold*smooth(.003,.084,d)+(d<0?flat:-flat)-(.004+.009*smile+.009*held+.009*easy)*corner+.004*held*pad*gauss(d/.090)
   +shut*edge*pad*(d<0?.009:-.004)
   +(.007*shut-.001*rest)*gauss(a/.047)*gauss(d/.048)
   +rest*(.010*gauss((a-.238)/.090)-.001*pad)*gauss(d/.112)
   -.002*gauss((a-.159)/.044)*smooth(-.02,-.06,d)
   // Round the corners of the lower pad. As the red thins with
   // age, bring both margins towards the same contact line.
   +edge*(d<0?.009*gauss((a-.135)/.073):-.002*gauss((a-.14)/.064))
   +late*edge*pad*(d<0?.019:-.012)
  // Tuck the corner into a short oblique pit with a soft bank.
  const pit=gauss((a-.229+.11*d)/.026)*gauss((d-.003)/.032)
  const bank=gauss((a-.296+.38*d)/.054)*gauss((d-.010)/.062)
  // Let the lower lip turn in at its base. The soft pads sit
  // either side of the centre and the turn fades into each corner.
  const tuck=shut*gauss(a/.209)*gauss((d+.096)/.069)
  const back=-.018*thin*pad*gauss((d+.057)/.060)-.005*groove+.003*pit-.002*bank+.012*tuck+pad*gauss(d/.10)*(.006+.010*smile+.010*late)+smile*(.001*corner+.004*pit-.008*bank)
   +(rest+.86*held)*.014*gauss((d+.047)/.097)*gauss(a/.17)+rest*(.006*pit-.005*bank)
  for(let k=0;k<3;k++)P[j+k]+=w*(H.right[k]*right+H.up[k]*up-H.front[k]*back)
 }
}
// When several thinning controls act together the upper rim can
// sink below the contact line. Make room on both sides of that line
// and let the correction die out towards the corners and the nose.
function clearLipEdges(ctx,s){
 const {fig,spec}=ctx,{p:P,head:H}=fig,R=s.of
 const pull=spec.body?.shapes?.['x-mouth-corner-puller']||0
 // Keep some of the upper rim visible as the mouth opens.
 // Once the lips part, keep both edges of the gap in place.
 const gap=SI.mouthOpen?.(spec)||0
 const quiet=(1-smooth(.56,.82,pull))*(1-smooth(.19,.36,gap))
 const contact=1-smooth(.01,.09,gap)
 if(!quiet||ctx.traits.hand)return
 const at=SI.faceparts.seat(fig),height=(x,y)=>SI.dot(at(x,y).at,H.up)
 // Stay on the outer surface. The narrow opening in the rest mesh
 // between the two inside edges has no skin to sample.
 const red=smooth(7,18,ctx.age)*(1-.28*ctx.traits.late)
 const easy=contact*smooth(.13,.33,pull)
 const deficit=x=>{
  const u=height(x,6.620),l=height(x,6.598)
  const top=height(x,span(LIP_TOP,Math.abs(x)))
  const bottom=height(x,span(LIP_LOW,Math.abs(x)))
  const crown=.019+red*((x ? .019 : .018)+.008*easy)
  const base=.024+red*((x ? .014 : .026)+.024*easy)
  return [Math.max(0,crown+Math.max(u,l)-top),contact*Math.max(0,base+bottom-Math.min(u,l))]
 }
 const mid=deficit(0),left=deficit(.094),right=deficit(-.094)
 if(!mid[0]&&!mid[1]&&!left[0]&&!left[1]&&!right[0]&&!right[1])return
 for(const i of within(s,.246,6.352,6.824,1.17)){
  const j=i*3,x=R[j],a=Math.abs(x),d=R[j+1]-6.608,z=R[j+2]
  if(a>.246||d<-.256||d>.216||z<1.17)continue
  const side=x>0?left:right,t=smooth(0,.094,a)
  const u=mix(mid[0],side[0],t),l=mix(mid[1],side[1],t)
  const w=quiet*smooth(.246,.125,a)*smooth(1.17,1.3,z)
  const up=smooth(.012,span(LIP_TOP,a)-6.608,d)
  const down=smooth(.012,6.608-span(LIP_LOW,a),-d)
  const shift=w*(u*(up-.21*contact)+l*(.21*contact-down))*smooth(.216,.11,d)*smooth(-.256,-.11,d)
  for(let k=0;k<3;k++)P[j+k]+=shift*H.up[k]
 }
}
const BORN={alar:1,line:.25,corner:.10,philtrum:.32,pillow:.20,step:.15,socket:.12,nose:.05,bone:.4,wing:.08,nostril:.35,temple:0}
const features=s=>s.features??=Object.entries(FEATURES).map(([id,f])=>{const L=[];for(const i of s.head){const x=s.of[i*3],v=f(Math.abs(x),s.of[i*3+1],s.of[i*3+2]);if(s.of[i*3+2]<.4||s.of[i*3+1]<6.1||Math.abs(v[0])+Math.abs(v[1])+Math.abs(v[2])<1.5e-4)continue;const e=id==='nostril'?1:1-Math.max(s.hole[i],s.lid[i],s.rim[i]);if(e>.02)L.push(i,(x<0?-1:1)*v[0]*e,v[1]*e,v[2]*(id==='line'||id==='corner'?e:e*(1-s.inside[i])))}return[id,Float32Array.from(L)]})
function sculpt(ctx,s,q){const P=ctx.fig.p,H=ctx.fig.head;for(const[id,L]of features(s)){const k=q.form[id];if(!k)continue;for(let j=0;j<L.length;j+=4){const o=L[j]*3,a=L[j+1]*k,b=L[j+2]*k,c=L[j+3]*k;for(let n=0;n<3;n++)P[o+n]+=H.right[n]*a+H.up[n]*b+H.front[n]*c}}}
/* ---- Paint for what is finer than the mesh: freckles, spots, veins, shaved beard, moles, the lines of the lips. The empty sheet is a light grey (PLAIN, linear):
   that means no change, so the folds can also catch light and not only lose it. The skin's own colour is divided by it at the end. ---- */
const PLAIN=.80
/* How a round spot on this sitter lies in the unrolled picture: the way from his own skin (P, the points of the figure) to the sheet at one triangle, with the area as it is. Where the skin is drawn out, down the jaw or on the
   side of the nose, a spot painted round would come out as a spindle. -> [a, b, c, d] for transform, null where nothing is known */
const lie=(s,P,f)=>{if(!f)return null;const[a,b,c]=f,u=s.uv2,at=(i,k)=>u[i/3*2+k],e=[0,1,2].map(k=>P[b+k]-P[a+k]),g=[0,1,2].map(k=>P[c+k]-P[a+k]),l=Math.hypot(...e);if(!(l>1e-6))return null;const p=(e[0]*g[0]+e[1]*g[1]+e[2]*g[2])/l,q=Math.sqrt(Math.max(0,g[0]*g[0]+g[1]*g[1]+g[2]*g[2]-p*p));if(!(q>1e-6))return null
 const u1=at(b,0)-at(a,0),v1=at(a,1)-at(b,1),u2=at(c,0)-at(a,0),v2=at(a,1)-at(c,1),A=u1/l,B=v1/l,C=(u2-A*p)/q,D=(v2-B*p)/q,d=Math.abs(A*D-B*C);if(!(d>1e-9))return null;const k=1/Math.sqrt(d),m=[A*k,B*k,C*k,D*k];return Math.max(...m.map(Math.abs))<3.2?m:null}
/* The hand that draws on such a sheet: x its canvas, r its chances, told: a list that gets every dot and line set down through it (marks.js asks for them). */
const kitOf=(s,ground,x,r,told,P)=>{const n=FINE,per=n/(TOP-LOW),px=(a,y)=>{const[u,v]=s.uv(a,y);return[u*n,(1-v)*n]}
 const dot=(a,y,rad,rgb,al,soft=.5)=>{told?.push([a,y,rad,rgb,al,soft]);const[X,Y]=px(a,y),R=rad*per,kx=s.wide(a,y),g=x.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,`rgba(${rgb},${al})`);g.addColorStop(1-soft,`rgba(${rgb},${al*.8})`);g.addColorStop(1,`rgba(${rgb},0)`);x.save();x.translate(X,Y);const m=P&&rad<.034?lie(s,P,s.find(a,y)):null;if(m){const k=Math.sqrt(kx);x.transform(m[0]*k,m[1]*k,m[2]*k,m[3]*k,0,0)}else x.scale(kx,1);x.rotate(r()*3);x.scale(1+.3*r(),.7+.3*r());x.fillStyle=g;x.fillRect(-R,-R,2*R,2*R);x.restore()},line=(P,w,rgb,al)=>{x.strokeStyle=`rgba(${rgb},${al})`;x.lineWidth=w*per;x.beginPath();P.forEach((p,i)=>{const[X,Y]=px(...p);i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke()}
 return{x,n,per,px,line,dot,ground}}
function paint(ctx,s,q,fine,plan,broad,roots){const work=SI.skinwork,PLAIN8=Math.round(255*SI.toSRGB(q.ground)),c=new OffscreenCanvas(FINE,FINE),x=c.getContext('2d',{willReadFrequently:true}),r=ctx.rnd('paint'),n=FINE,per=n/(TOP-LOW);x.fillStyle=`rgb(${PLAIN8},${PLAIN8},${PLAIN8})`;x.fillRect(0,0,n,n);x.globalCompositeOperation='multiply';x.lineCap='round'
 const mark=(f,dx,dy,w,rgb,al)=>{const u=s.uv2,q=k=>u[f[0]/3*2+k]*f[3]+u[f[1]/3*2+k]*f[4]+u[f[2]/3*2+k]*f[5],X=q(0)*n,Y=(1-q(1))*n,m=lie(s,ctx.fig.p,f)||[1,0,0,1];x.save();x.translate(X,Y);x.transform(...m,0,0);x.strokeStyle=`rgba(${rgb},${al})`;x.lineWidth=w*per;x.beginPath();x.moveTo(0,0);x.lineTo(dx*per,-dy*per);x.stroke();x.restore()}
 const kit=kitOf(s,q.ground,x,r,null,ctx.fig.p),{dot,line}=kit,own=ctx.spec.skin||{},chosen=[],keep=(...a)=>{chosen.push(a);dot(...a)}/* what was asked for, and not left to chance, is told to the painters too (marks.js) */;work?.under(ctx,s,q,kit);x.globalCompositeOperation='multiply';
 // Faint marks left by old spots fade at different rates. A few
 // neighbouring follicles often share a warmer patch. Use a separate
 // brush so changing their number leaves every other mark in place.
 if(!s.trunk&&ctx.age>11&&!(own.pits===0&&own.acne===0)){
  const r=ctx.rnd('healed skin'),brush=kitOf(s,q.ground,x,r,null,ctx.fig.p)
  const amount=smooth(11,18,ctx.age)*clamp(1+(own.mottle??0),0,1.65)
  const groups=Math.floor(14*r()**1.6*amount)
  for(let i=0;i<groups;i++){
   const side=r()<.5?-1:1,site=r()
   const [a,y]=site<.38?[.27+.25*r(),6.83+.26*r()]:
    site<.59?[.32+.18*r(),6.50+.25*r()]:
    site<.84?[.03+.16*r(),6.25+.14*r()]:[.20+.29*r(),7.51+.21*r()]
   const ochre=r()<.32,opacity=(.11+.22*r())*Math.min(1,amount)
   brush.dot(side*a,y,.036+.032*r(),'223,138,111',opacity*.32,.97)
   const count=1+Math.floor(4*r()**1.4)
   for(let j=0;j<count;j++){
    const u=j?side*a+.093*(r()-.5):side*a,v=j?y+.074*(r()-.5):y
    const radius=.008+.019*r()**1.8
    brush.dot(u,v,radius,ochre?'166,115,78':'198,91,78',opacity*(.57+.56*r()),.52+.42*r())
   }
  }
 }
 // Contact shade and optional brow pencil.
 paintBrows(ctx,q,plan,{stroke:(a,y,b,z,w,rgb,al)=>line([[a,y],[b,z]],w,rgb,al),mist:(a,y,rad,rgb,al)=>dot(a,y,rad,rgb,al,.95)})
 // The fold of the upper lid and the shade beside the root of the nose: what gives a drawn eye its look.
 for(const e of[1,-1]){const side=e>0?0:1,F=foldLine(q,side,[.180,.205,.25,.31,.37,.42,.462]),C=SI.curve(F),k=(ctx.child?.16:.30)*mix(.55,1,q.hand)*mix(1,.8,q.late)*clamp(q.crease[side]*1.15);
  // The crease fades at both corners. Layer shorter strokes in the middle.
  const a0=clamp(q.crease[side]*1.15)*mix(1,.8,q.late),G=[]
  for(let i=0;i<=40;i++){const[a,y]=C(i/40);G.push([a*e,y-.0006])}
  for(const[f,t,w,al]of[[0,40,.0062,.16],[3,37,.0040,.26],[7,33,.0032,.26],[12,29,.0026,.18]])line(G.slice(f,t+1),w,'84,58,54',al*a0)
  for(let i=0;i<30;i++){const t=(i+.5)/30,[a,y]=C(t),w=smooth(.04,.30,t)*smooth(.98,.74,t);dot(a*e,y+.006,.011,'138,104,94',.13*a0*w,.95)}
  dot(.066*e,6.866,.034,'112,58,46',.34*mix(.5,1,q.hand)*q.formed,.9);dot(.150*e,6.862,.030,'150,86,72',.22*mix(.12,1,q.hand)*q.formed,.95);dot(.135*e,7.335,.055,'176,130,116',.16*k,.95);dot(.165*e,7.395,.06,'186,142,126',.13*k,.95)}
 // Shaved beard: short dark roots under the skin, densest on lip and chin.
 if(q.stubble>.02){
  const h=q.beardCol.map(v=>Math.round(255*SI.toSRGB(mix(v,.35,.10))))
  const N=Math.round(11000*clamp(q.stubble,0,1))
  const grey=roots?0:clamp(ctx.spec.beard?.grey??ctx.spec.hair?.grey??0)
  for(let i=0;i<N;i++){
   const a=(r()*2-1)*.62,y=5.98+r()*.98,f=s.find(a,y)
   if(!f)continue
   const m=s.beard[f[0]/3]*(.45+.55*Math.max(gauss(Math.hypot(a/.24,(y-6.33)/.22)),gauss(Math.hypot(a/.26,(y-6.76)/.07))))
   if(r()>m)continue
   // Cut tips lean out over the lip and drop down the cheeks.
   // Keep the grain coherent within a few mm but break it up at the jaw.
   const lip=smooth(6.56,6.70,y)*smooth(.33,.22,Math.abs(a))
   const lane=ctx.noise(15*a+9,13*y)-.5
   const L=(.0015+.0068*r()**1.65)*(.68+.74*q.stubble)
   const g=-1.57+Math.sign(a)*lip*smooth(0,.09,Math.abs(a))*.74+1.6*lane+(r()-.5)*1.24
   // The unrolled surface is nearly edge-on below the chin.
   // Let the shafts alone cover that turn and the throat.
   const fade=smooth(6.205,6.31,y-.67*a*a)
   // Under a close shave more of the pigment is beneath
   // the surface than on the exposed tips of the hairs.
   const patch=smooth(.23,.71,ctx.noise(9*a,10*y))
   const w=.00065+.00074*r()**1.7,weight=fade*(roots?roots[f[0]/3]:1-.82*grey)*mix(.34,1.14,patch)
   mark(f,L*Math.cos(g),L*Math.sin(g),w,h,(.17+.37*r())*weight)
  }
 }
 // Keep the sun patches on their own stream. A change of season
 // must leave scars, age spots and moles in the same places.
 if(work&&q.freckles>.03&&own.freckleAt==='clusters'){
  const brush=kitOf(s,q.ground,x,ctx.rnd('freckle brush'),chosen,ctx.fig.p)
  work.clusters(ctx,brush.dot,q.freckles,1+.55*(own.freckleSize||0))
 }
 // Freckles: over nose and cheeks first, then brow.
 if(q.freckles>.03&&!q.ownFreckles){const N=Math.round(620*q.freckles);for(let i=0;i<N;i++){const a=normal(r)*.30,y=7.03+normal(r)*.17;if(y<6.45||y>7.95||Math.abs(a)>.8)continue;if(Math.abs(Math.abs(a)-.31)<.15&&Math.abs(y-7.285)<.06||Math.abs(a)<.25&&y<6.74&&y>6.47||Math.abs(a)<.17&&y<6.93&&y>6.7/* none under the nose: there they would be drawn out into streaks */)continue;
  const rad=.006+.011*r()*r()+.004*q.freckles,alpha=.16+.42*r()*(.4+.6*q.freckles)
  if(work)work.freckle(ctx,keep,a,y,rad,alpha)
  else keep(a,y,rad,'186,120,78',alpha,.7)}}
 // Age spots on temples, brow and cheeks.
 /* Tone grows uneven first: broad pale and dark clouds, on dark skins as on fair ones. */
 if(q.aged>.05){const r=ctx.rnd('clouds');for(let i=0;i<22;i++){const e=r()<.5?-1:1,a=e*(.10+r()*.58),y=r()<.45?7.55+r()*.40:6.35+r()*.80;if(Math.abs(Math.abs(a)-.31)<.17&&Math.abs(y-7.27)<.10)continue;dot(a,y,.045+.075*r(),r()<.4?'214,150,132':'196,160,134',q.aged*(.04+.07*r()),.95)}}
 // Overlapping marks with lighter gaps at the edges.
 for(let i=0,N=Math.round(q.spots*30);i<N;i++){
  const e=r()<.5?-1:1,up=r()<.55,a=e*(up?.12+r()*.55:.36+r()*.32),y=up?7.62+r()*.42:6.72+r()*.45
  const R=.009+.031*r()*r()
  for(let k=0;k<4;k++)(own.spots>.3?keep:dot)(a+R*1.74*(r()-.5),y+R*1.28*(r()-.5),R*(.39+.72*r()),'172,127,99',(.09+.14*r())*(1+.6*q.aged),.56)
 }
 // Broken veins on the cheeks and beside the nose.
 if(q.veins>.03)for(let i=0;i<Math.round(90*q.veins);i++){const e=r()<.5?-1:1,nose=r()<.3;let a=nose?e*(.08+r()*.10):e*(.44+normal(r)*.10),y=nose?6.95+normal(r)*.05:6.98+normal(r)*.09,g=r()*6.28;const P=[[a,y]];for(let k=0;k<5;k++){g+=normal(r)*.7;a+=Math.cos(g)*.013;y+=Math.sin(g)*.011;P.push([a,y])}const w=.0024+.0014*r(),al=.06+.16*r()*q.veins;if(own.veins>.3)chosen.push([P,w,'200,104,94',al]);line(P,w,'200,104,94',al)}
 for(let i=0;i<q.moles;i++){const e=r()<.5?-1:1,p=[[e*(.34+r()*.20),6.72+r()*.3],[e*(.15+r()*.35),7.6+r()*.2],[e*(.12+r()*.2),6.35+r()*.05],[e*(.3+r()*.15),5.95+r()*.2]][Math.floor(r()*4)];(own.moles>0?keep:dot)(...p,.011+.007*r(),'124,82,64',.55,.6)}
 SI.pierced?.shade?.(ctx,dot);work?.over(ctx,s,q,kit);x.globalCompositeOperation='multiply'
 // Lips: faint darker uprights.
 for(let i=0;i<30;i++){const a=mix(-.22,.22,r()),b=span(LIP_LOW,Math.abs(a)),t=span(LIP_TOP,Math.abs(a));line([[a,6.606],[a*1.04,mix(6.606,b,.25+.6*r())]],.0030+.003*r(),'176,104,98',.02+.10*r()*r());line([[a,6.614],[a*1.02,mix(6.614,t,.2+.5*r())]],.0030+.002*r(),'176,104,98',.02+.08*r()*r())}
 /* Light and shade of every fold. Real light spreads under the skin and the studio blurs it, which swallows the lines a painter would look for first: here each slope
    that faces the window gets a little lighter, each that turns away darker, and the bottom of a line keeps some shadow. */
 x.globalCompositeOperation='source-over';const d=x.getImageData(0,0,n,n),D=d.data,f=fine.f,b=broad.f,B=broad.n,Q=SI.quick?.(n*n),H=Q?null:new Float32Array(n*n),hi=ctx.fig.head,L=unit(SI.lightOf(ctx.spec).key),Lr=SI.dot(L,hi.right),Lu=SI.dot(L,hi.up),Lf=SI.dot(L,hi.front),KX=new Float64Array(n),KS=new Float64Array(n),at=new Int32Array(n),part=new Float64Array(n),T=n/HOT,hot=fine.hot.map((v,i)=>v|broad.hot[i]);
 if(!Q)for(let i=0;i<n;i++){const u=Math.min(B-1.01,i*B/n);at[i]=u;part[i]=u-at[i]}
 if(!Q)for(let J=0;J<HOT;J++)for(let I=0;I<HOT;I++)if(hot[J*HOT+I])for(let j=J*T;j<J*T+T;j++){const y=at[j]*B,g=part[j];for(let i=I*T,o=j*n+i;i<I*T+T;i++,o++){const e=part[i],q=y+at[i],b0=b[q],b1=b[q+1],b2=b[q+B],b3=b[q+B+1],z=(b0||b1||b2||b3)?(b0*(1-e)+b1*e)*(1-g)+(b2*(1-e)+b3*e)*g:0;H[o]=f[o]+z}}
 for(let i=0;i<n;i++){const a=Math.asin((i/n*2-1)*Math.sin(BEND))/BEND*TURN,dx=n*.5*Math.cos(a/TURN*BEND)*BEND/TURN/Math.sin(BEND)/1.08,nl=Math.sin(a)*Lr+Math.cos(a)*Lf+.15*Lu;KX[i]=dx*.5*(Math.cos(a)*Lr-Math.sin(a)*Lf);KS[i]=.85*smooth(-.35,.35,nl)/(Math.max(0,nl)*.8+.42)}
 const dy=n/(TOP-LOW)*.5*Lu,G=.82;if(Q){Q.open();const a=Q.in(D);Q.x.folded(a,Q.in(f),Q.in(b),n,B,Q.in(hot),HOT,Q.in(KX),Q.in(KS),dy,Q.zero(Q.get(n*n),n*n*4),Q.get(n),Q.get(n,8));Q.out(a,n*n*4,D)}else for(let J=0;J<HOT;J++)for(let I=0;I<HOT;I++)if(hot[J*HOT+I])for(let j=Math.max(1,J*T);j<Math.min(n-1,J*T+T);j++)for(let i=Math.max(1,I*T),o=j*n+i;i<Math.min(n-1,I*T+T);i++,o++){const h=H[o],hx=H[o+1]-H[o-1],hy=H[o+n]-H[o-n];if(!h&&!hx&&!hy)continue;let s=-(hx*KX[i]+hy*dy)*KS[i]*G;s=s<0?-.42*Math.tanh(-s/.42):.20*Math.tanh(s/.20);const cv=h<0?-h/(.009-h):0,r1=1+s*.86-.25*cv,g1=1+s-.36*cv,b1=1+s*1.03-.37*cv,p=((n-1-j)*n+i)*4;D[p]*=Math.pow(r1,.44);D[p+1]*=Math.pow(g1,.44);D[p+2]*=Math.pow(b1,.44)}x.putImageData(d,0,0);c.marks={s,q,chosen,size:FINE,kit:(x,told)=>kitOf(s,q.ground,x,ctx.rnd('marks again'),told,ctx.fig.p)};return c}
const bumpOf=(fine,range)=>{const n=fine.n,c=new OffscreenCanvas(n,n),x=c.getContext('2d',{willReadFrequently:true}),d=x.createImageData(n,n),D=new Uint32Array(d.data.buffer),f=fine.f,T=n/HOT,Q=SI.quick?.(n*n);if(Q){Q.open();const a=Q.get(n*n);Q.x.bump(Q.in(f),a,n,Q.in(fine.hot),HOT,range);Q.out(a,n*n,D)}else D.fill(0xff808080);if(!Q)for(let J=0;J<HOT;J++)for(let I=0;I<HOT;I++)if(fine.hot[J*HOT+I])for(let j=J*T;j<J*T+T;j++){const row=(n-1-j)*n;for(let i=I*T,o=j*n+i;i<I*T+T;i++,o++)if(f[o]){const v=clamp(Math.round(128+f[o]/range*127),0,255);D[row+i]=0xff000000|v<<16|v<<8|v}}x.putImageData(d,0,0);return c}
/* ---- What this sitter is like. ---- */
function traits(ctx){const{spec}=ctx,a=ctx.age,r=ctx.rnd('traits'),k=spec.skin||{},w=k.weather??clamp(.12+.25*r()*(ctx.female?.6:1)),man=!ctx.female&&a>=17,hc=spec.hair?.col||'#5b4632';const b=spec.brows||{}
 const mood=ctx.rnd('mood'),q={formed:mix(.35,1,smooth(3,17,a)),old:SI.likeness?SI.likeness.toll(a,w,ctx.year):smooth(27,72,a),late:smooth(48,84,a),/* aged: what comes after fifty-five and makes sixty-five another face than fifty: deep furrows, pleats, loose skin, spots */aged:smooth(53,76,a+7*clamp(w-.25)*(ctx.year<1960?1:.7)),wind:a<13?0:w,lean:clamp(1.1-1.3*(spec.body?.weight??.5)),wrinkles:(k.wrinkles??1)*(a<18?0:1),habit:Array.from({length:6},r),dry:w,
  ruddy:k.ruddy??clamp(.30+.25*r()+.25*w),freckles:k.freckles??0,spots:k.spots??clamp(smooth(39,77,a)*(.18+.95*r()+.42*w)),veins:k.veins??clamp((w-.15)*1.1*smooth(30,60,a)*(.4+r())),moles:k.moles??(r()<.07?1:0),
  // Nobody shaved every day: some shade on lip, chin and jaw belongs to every grown man.
  stubble:!man||a<18||!SI.mayShave(spec)||k.stubble===0?0:(.12+.16*smooth(.22,.5,w)*(ctx.year<1910?1:0)/* a farmer shaved for Sunday, not every day */+.80*(k.stubble??.30+.35*r()))*smooth(16,23,a),beardCol:linear(spec.beard?.col||hc),hatline:k.hatline??(man&&w>.45),
  warm:spec.warm??(ctx.year>=1930?.35:.12)+(mood()-.45)*(ctx.child?.5:.7),lid:spec.eyes?.lid??.5,
  // How strongly each of the small forms of a face shows. A child's are soft; the years take the bow out of the lips and carve the bones out.
  form:(()=>{const f=ctx.rnd('form'),g=smooth(3,16,a),o=smooth(45,80,a),v=(m,d)=>m+d*(f()*2-1);return{alar:v(1,.5)*mix(.35,1,g),line:v(1.05,.55)*mix(.75,1,g)*(1-.45*o),corner:v(1,.35)*mix(.45,1,g),philtrum:v(.8,.42)*mix(.45,1,g)*(1-.5*o),pillow:v(1,.45)*(1-.4*o),step:v(1,.40)*mix(.6,1,g),socket:v(.9,.45)*mix(.25,1,g)*(1+.35*o),nose:v(.9,.5)*mix(.2,1,g),bone:v(.35,.35)*g,wing:v(1,.45)*mix(.35,1,g),nostril:mix(.7,1,g),temple:.15*g/* leanness shapes both in figure-head.js */}})(),
  /* A measured head (born.js) has all these forms already, and each person its own: what is drawn here on top is only a breath of difference. */hand:ctx.fig?.modelled??1,
  // A fold over the inner corner of the eye. world/looks.json says how common it and a smooth upper lid are.
  inner:clamp(spec.eyes?.inner??0)}
 q.browCol=linear(b.col||hc).map((v,i,A)=>b.col?v:mix(v,(A[0]+A[1]+A[2])/3,.10)*(mix(man?.95:1.15,man?.74:.78,smooth(.015,.10,v))-.10*smooth(.05,.5,v))*[1.04,.95,.90][i]);if(!b.col){/* red-haired people have lighter, foxy brows, never plum-coloured ones */const k=smooth(2.0,4.2,q.browCol[0]/q.browCol[1]);q.browCol=q.browCol.map((v,i)=>v*mix(1,[1.30,1.75,1.25][i],k))}q.brow={density:1,thick:1,len:1,arch:0,slope:0,high:0,gap:0,wild:0,grey:clamp((spec.hair?.grey||0)*.7),plucked:0,...b};const pl=q.brow.plucked;if(pl)Object.assign(q.brow,{thick:q.brow.thick*(1-.45*pl),arch:q.brow.arch+.7*pl,density:q.brow.density*(1-.1*pl),wild:q.brow.wild*(1-pl)});/* clay and paint over the brows take their hairs along */const over=SI.skinArt?.over?.(spec,[[16,-15],[32,-19],[48,-18]]);if(over){const k=.86*over.k;q.browCol=q.browCol.map((v,i)=>mix(v,over.col[i]*.82,k));q.brow.grey*=1-k;q.brow.density*=1-.72*k;q.brow.under=over.k>.6}q.ground=PLAIN;if(SI.skinwork){SI.skinwork.traits(ctx,q);q.ground=SI.skinwork.ground(ctx,PLAIN)}
 q.browForm={high:q.brow.high,arch:q.brow.arch,slope:q.brow.slope,gap:q.brow.gap,len:q.brow.len,thick:q.brow.thick,...Object.fromEntries(['tall_mm','up_mm','inner_mm','outer_mm','out_mm','full'].map(k=>[k,+b[k]||0])),uneven_mm:b.uneven_mm};q.look=[0,1].map(k=>{const{size,cast,veiled,made}=SI.eyeLook(spec,k?'r':'l');return{size,cast,veiled,made}});q.pimples=q.pitted=null;if(q.hand<1)for(const k in q.form)q.form[k]*=mix(BORN[k]??.2,1,q.hand);return q}
/* ---- Hairs of lash and brow. ---- */
const strands=(list,K,id,segs)=>{const n=list.length,P=new Float32Array(n*K*4),col=new Float32Array(n*4);list.forEach((h,i)=>{h.pts.forEach((p,k)=>P.set([p[0],p[1],p[2],h.w*(1-.75*(k/(K-1))**1.5)],(i*K+k)*4));col.set(h.col,i*4)});return{P,K,col,mat:{kind:'hair',id,...(segs?{hair:{segs}}:{})}}}
/* Where this sitter's brows run. They are laid out in proportions of the finished face, the way they were measured on portraits (see the top of likeness.js), and
   only then traced back to the standard head: so no combination of shapes can lift the inner ends into a worried slant or push the brows up the forehead.
   All heights are shares of the distance from pupil to chin. Returns per side at(t 0..1) -> {x,y (standard head), half (dm), k 0..1 how dense}. */
const manly=ctx=>ctx.female?0:smooth(12,21,ctx.age),calm=(v,mid,room)=>mid+room*Math.tanh((v-mid)/room)
// Five or eight stations from the inner end through the arch to the tail.
// Interpolate along the brow so a sparse patch need not change its outline.
function browProfile(side,brow,key,base,lo,hi){
 const values=side?.[key]??brow?.[key]
 if(!Array.isArray(values)||![5,8].includes(values.length))return()=>base
 const v=values.map(x=>Number.isFinite(x)?clamp(x,lo,hi):base)
 const n=v.length-1
 return t=>{const x=clamp(t)*n,i=Math.min(n-1,Math.floor(x));return mix(v[i],v[i+1],x-i)}
}
function browPlan(ctx,s,q){const{fig}=ctx,H=fig.head,b=q.browForm,r=ctx.rnd('browplan'),m=manly(ctx),kid=smooth(16,8,ctx.age),P=fig.p,up=p=>dot(p,H.up),pupil=(up(fig.eyes[0].c)+up(fig.eyes[1].c))/2,PC=pupil-up(fig.near([0,6.17,1.45]).at),old=q.late
 const h=(x,y)=>{const f=s.find(x,y);if(!f)return 0;let v=0;for(let k=0;k<3;k++)v+=H.up[k]*(P[f[0]+k]*f[3]+P[f[1]+k]*f[4]+P[f[2]+k]*f[5]);return(v-pupil)/PC}
 // Both sides start from the same height; a face is a little uneven, but never lopsided.
 const mm=.01/PC/* a millimetre as such a share */,own=(h(.36,7.47)+h(-.36,7.47))/2-.9*mm/* the ridge keeps its height now that rounding no longer shrinks it: the brow stays where portraits have it */,mid=mix(mix(.166,.172,kid),.150,m),peak=calm(own+b.high*.030,mid,.050)+clamp(b.up_mm,-6,8)*mm,arch=clamp(b.arch,-1,1),slope=clamp(b.slope,-1,1)
 const inDrop=Math.max(0,calm(.042+.012*slope+.016*arch-.012*old*mix(.4,1,m),.042,.024)+clamp(b.inner_mm,-4,6)*mm),outDrop=Math.max(-.01,calm(.056-.020*slope+.020*arch+.010*old,.056,.032)+clamp(b.outer_mm,-6,8)*mm),full=clamp(b.full),tpBase=clamp(.60+.05*slope,.5,.7),x0=clamp(mix(.097,.075,m)+b.gap*.022,.055,.170),x1=clamp(mix(.530,.545,m)*(1+.10*(clamp(b.len,.6,1.5)-1)),.49,.585)+clamp(b.out_mm,-10,8)*.01-mix(.014,.010,kid)/* the temples reach further out */,half=b.tall_mm>0?clamp(b.tall_mm,2,12)/212:mix(.0192,.0285,m)*calm(b.thick,1,.5)
 return[1,-1].map(e=>{
  const brow=ctx.spec.brows,side=brow?.[e>0?'l':'r'],fill=clamp(side?.fill??brow?.fill??0)
  // Sample the height twice per interval before smoothing it on the skin.
  const steps=(side?.curve_mm??brow?.curve_mm)?.length===8?14:8
  const curve=browProfile(side,brow,'curve_mm',0,-4,4)
  const span=browProfile(side,brow,'width_scale',1,.45,1.8)
  const growth=browProfile(side,brow,'density_scale',1,.15,2)
  const tp=clamp(side?.peak??brow?.peak??tpBase,.35,.85),dip=clamp(side?.dip_mm??brow?.dip_mm??0,-5,6)*mm
  const luck=[(r()-.5)*.022,(r()-.5)*.020],lift=b.uneven_mm==null?luck[0]:e*clamp(b.uneven_mm,-6,6)*.5*mm,tilt=b.uneven_mm==null?luck[1]:0,thick=1+(r()-.5)*.16,st=[],gaps=.10+.40*r()*r(),own1=9+9*r(),own2=r()*6.28,own3=r()*6.28/* worn thin here and there, on each side in places of its own */;for(let i=0;i<=steps;i++){const t=i/steps,x=mix(x0,x1,t),want=peak+mm*(curve(t)-.58*smooth(.06,.68,t))+lift+tilt*(t-.5)-dip*smooth(0,.25,t)*smooth(.62,.25,t)-mm*(mix(1.7,2.4,m)*smooth(.28,.8,t)+mix(1.25,1.85,m)*smooth(.83,.39,t))-(t<tp?inDrop*((tp-t)/tp)**1.35:outDrop*((t-tp)/(1-tp))**1.6);
   // Trace the height back: walk up the standard face until the finished one is that high.
   let y=7.40,h0=h(x*e,7.32);for(let k=1;k<=(b.up_mm>0?26:16);k++){const v=7.32+k*.02,h1=h(x*e,v);y=v;if(h1>=want){y=v-.02*clamp((h1-want)/Math.max(1e-4,h1-h0));break}h0=h1}st.push(y)}
  // One smooth line through the stations.
  for(let k=0;k<2;k++)for(let i=1;i<steps;i++)st[i]=st[i]*.5+(st[i-1]+st[i+1])*.25
  const upright=clamp(side?.upright_mm??brow?.upright_mm??0,0,24)*.01
  // The upper edge levels off first. The two streams of hairs converge
  // over the arch, then fan out a little as they thin towards the temple.
  const breadth=t=>1-.16*smooth(.26,.55,t)+.31*smooth(.72,.98,t)
  const density=clamp(side?.density??1,0,2)
  return{e,x0,x1,upright,density,fill,half:half*thick,many:b.tall_mm>0?clamp(half/mix(.0192,.0285,m),.5,3):1/* a broader brow has more hairs, not the same ones further apart */,at:t=>{const u=clamp(t)*steps,i=Math.min(steps-1,Math.floor(u));return{x:mix(x0,x1,t),y:mix(st[i],st[i+1],u-i),half:half*thick*span(t)*breadth(t)*mix(1.21,1.17,smooth(0,.26,t))/* the head of a brow is nearly as high as its middle, only thinner */*mix(1,mix(.32,.44,m),smooth(mix(.44,.74,full),1,t)),growth:growth(t),k:growth(t)*mix(.41,1,smooth(.0,mix(.26,.14,full),t))*smooth(-.05,.08,t)*mix(1,mix(.47,.57,m),smooth(mix(.42,.67,full),1,t))*smooth(1.03,.87,t)*(1-gaps*smooth(.35,.9,.5+.5*Math.sin(t*own1+own2)*Math.cos(t*own1*.43+own3)))}}}})}
/* Which way the hairs lie: at the nose they climb, then they turn along the ridge; those from below lean up, those from above lean down to meet them. */
const browLean=(t,w,p)=>{
 // Follow the person's own arch. At the head, spread the hairs
 // gradually into the rising and falling streams of the brow.
 const l=p.at(t-.065),r=p.at(t+.065)
 const slope=Math.atan2(r.y-l.y,r.x-l.x)
 // Lower hairs continue to climb as the upper row turns down.
 // At the outer tip both rows lie along the arch.
 const cross=mix(.43,.025,smooth(.26,.77,t))
 const a=mix(1.50-.18*w,slope+cross*(.23-w)-.07*smooth(.70,1,t),smooth(.035,.31,t))
 return p.upright?mix(a,1.43-.12*w,smooth(p.upright+.08,p.upright-.022,t*(p.x1-p.x0))):a
}
// Even a light coat of paint or clay sets under, false when the
// hairs still show. Keep the existing strokes beneath those finishes.
const naturalBrow=b=>!b.plucked&&!b.shaved&&!b.painted&&b.under==null
// A sparse brow loses its long hairs before the down underneath.
// Keep the strands fine and let their overlapping shadows carry the arch.
// Keep the measured stations. Small groups of follicles spread to
// either side of them. The last few mm have separate, shorter tips.
function browGrowth(ctx,p){
 const r=ctx.rnd('browGrowth'+p.e),phase=6.28*r(),tail=.80+.09*r()
 const groom=clamp(ctx.traits.brow.plucked),thin=smooth(.028,.014,p.half)
 const arch=p.at(.68).y
 return t=>{
  const c=p.at(t),end=smooth(tail,1,t),head=1-smooth(.09,.55,t)
  const lock=Math.sin(phase+t*25)*Math.sin(phase*.7+t*14)
  c.half*=1+thin*(.12+.32*head)+.12*lock
  // Thin tails turn gradually, even where the brow ridge drops away.
  const turn=smooth(.49,.77,t)*thin
  if(turn)c.y+=turn*(.33*(p.at(t-.12).y+p.at(t+.12).y-2*c.y)+.22*Math.max(0,arch-c.y))
  c.y+=(.0054*lock+.004*head*Math.sin(phase+t*11))*(1-.65*groom)
  c.k*=1-(.34+.42*thin)*end
  return c
 }
}
const browCover=d=>smooth(0,.20,d)*calm(d,1,.50)
// Soft down runs through a gap in the long hairs. Near the nose the
// exposed roots rise in little groups with bare skin between them.
const browDown=(t,c,natural)=>Math.min(1,c.k/Math.sqrt(c.growth))*(natural?mix(.21,1,smooth(.045,.25,t)):mix(.08,1,smooth(.09,.36,t)))*(1-.64*smooth(.62,.95,t))
function paintBrows(ctx,q,plan,{stroke,mist}){
 const b=q.brow,base=linear(ctx.spec.skin?.col||'#d8a98e'),grey=clamp(b.grey)
 const rgb=q.browCol.map((v,i)=>Math.round(255*SI.toSRGB(clamp(mix(v,.36,grey)/Math.max(.001,base[i]),.05,1))))
 // Cast shade beneath the roots also falls on dark skin under lighter hairs.
 const shadow=[97,97,97],man=manly(ctx),natural=naturalBrow(b)
 for(const p of plan){
  const at=browGrowth(ctx,p),thin=smooth(.028,.014,p.half)
  const n=Math.ceil((p.x1-p.x0)/.005),fill=p.fill*(.18+.82*smooth(.17,.85,p.fill))
  const r=ctx.rnd('browShade'+p.e),cover=browCover(b.density)*p.density*(ctx.child?.68:1)
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,c=at(t),x=c.x*p.e,h=c.half
   const d=clamp(browDown(t,c,natural)*cover)*(1-.31*thin)*(natural?1.30:1)
   if(d>0){
    // Leave the rising tips free, with the darkest band at the
    // foot of the arch. Space the shadows by the width of the brow.
    const soft=h*mix(1.14,.86,smooth(.7,1,t))
    mist(x,c.y-h*(.03+.18*r()),soft,shadow,mix(.061,.046,man)*d*(1-.85*grey)*clamp(.030/soft,.42,1.65))
   }
   if(fill>0){
    const height=h*mix(.89,.12,smooth(.60,1,t)),lean=p.e*(.002+.004*smooth(0,.16,t))
    const a=fill*clamp(p.density*c.growth)*smooth(.02,.19,t)*smooth(.97,.72,t)
    stroke(x-lean,c.y-height,x+lean,c.y+.86*height,.009,rgb,.63*a)
   }
  }
  // The finest short hairs and their penumbra merge at skin texture
  // resolution. Follow the same crossing streams as the long hairs.
  const short=Math.round(mix(1140,980,man)*cover*p.many)
  for(let i=0;i<short;i++){
   const t=(i+r())/short,c=at(t),w=clamp(normal(r)*.56,-1.28,1.28)
   if(r()>browDown(t,c,natural))continue
   const a=browLean(t,w,p)+(r()-.5)*.49,L=(.009+.011*r())*(1-.28*t*t)
   const x=c.x,y=c.y+c.half*(w-.12),dx=L*Math.cos(a),dy=L*Math.sin(a)
   const strength=mix(.101,.046,smooth(.28,.92,cover))*mix(1,.16,smooth(.52,1.28,Math.abs(w)))*(1-.86*grey)*(1-.24*thin)
   stroke((x-dx)*p.e,y-dy,(x+dx)*p.e,y+dy,.0026,shadow,strength)
  }
 }
}
// A few fine shafts over the bridge lean almost upright in the
// middle and turn gradually into the rising hairs at either side.
function joined(plan,b,r,put,n){
 const join=clamp(b.join||0)
 if(join<.02||!plan.length)return
 const P=plan.map(p=>p.at(.05)),x0=Math.max(P[0].x,P[1].x)+.02
 // Stray tufts come off the two inner ends at different levels.
 // Even a connected brow has fewer shafts across the bridge.
 const middle=(P[0].y+P[1].y)/2-.008,phase=r()*2*PI
 for(let i=0;i<n*join;i++){
  const u=r()*2-1,side=smooth(.04,.94,Math.abs(u))
  const group=.5+.5*Math.sin(16*u+phase)*Math.cos(6*u-phase)
  if(r()>mix(.04+.29*join**3,.50+.36*group,side))continue
  const c=P[u>0?0:1],y=mix(middle,c.y,side)+(.011*group-.005)+normal(r)*c.half*mix(.65,.53,side)
  const angle=PI/2-u*mix(.23,.77,r())+(r()-.5)*.49
  const length=.036*(.37+.96*r())*mix(.55,1,side)
  put(u*x0,y,angle,length,1-side)
 }
}
function browHairs(ctx,q,plan){
 const out=[],b=q.brow,m=manly(ctx),grey=linear('#b7b1a6'),fair=smooth(.03,.26,q.browCol[1])
 const skin=linear(ctx.spec.skin?.col||'#d8a98e'),L=unit(SI.lightOf(ctx.spec).key)
 const down=b.col?0:.22*smooth(15,5,ctx.age),natural=naturalBrow(b)
 if(!plan.length||b.density<=0)return null
 // Seat each shaft at three points on the curved brow ridge. Lift
 // the middle just clear of the skin, allowing more curl on wild brows.
 const hair=(r,x,y,e,a,Lh,wild,w,lift,tail=0)=>{
  const bow=.055+(natural?.08:.14)*smooth(.25,1.15,a)-.030*w+.045*normal(r)+.09*wild*(r()-.5)
  const A=ctx.face.at(x*e,y),M=ctx.face.at((x+Math.cos(a)*Lh*.5)*e,y+Math.sin(a)*Lh*.5)
  const Z=ctx.face.at((x+Math.cos(a-bow)*Lh*.97)*e,y+Math.sin(a-bow)*Lh*.97)
  if(!A||!M||!Z)return
  const K=6,pts=[],high=(lift*.055+.0022*r()+.35*Lh*wild*r()*r())*(ctx.child?.7:1)
  for(let k=0;k<K;k++){
   const t=k/(K-1),a0=(1-t)*(1-2*t),a1=4*t*(1-t),a2=t*(2*t-1)
   const h=.0004+high*(1.9*t-1.2*t*t)+.0011*t
   pts.push([0,1,2].map(j=>a0*A.at[j]+a1*M.at[j]+a2*Z.at[j]+A.n[j]*h))
  }
  // Upright hairs by the nose and fine edge hairs let more skin show.
  const fine=Math.max(smooth(.54,1.32,Math.abs(w)),.65*smooth(.85,1.45,a))
  const gauge=natural?.74+.05*smooth(.90,1.46,a)-.30*fine:1-.21*fine+.42*smooth(.90,1.46,a)
  const radius=mix(.00024,.00029,m)*(.41+1.14*r())*gauge*(1-.34*tail)*mix(.65,1,smooth(6,16,ctx.age))
  const gr=r()<mix(Math.sqrt(clamp(b.grey)),clamp(b.grey),.69+.14*fair),l=(.68+.54*r())*SI.eyes.evenly(dot(A.n,L),dot(unit(sub(pts[3],pts[0])),L))
  // Taper already exposes the skin. Lightening the colour as well
  // would put a pale fringe round the brow.
  const cc=(gr?grey:q.browCol).map((z,i)=>l*(gr?z*mix(mix(.84,1.52,clamp(b.grey)),1.09,fair):mix(Math.min(z,skin[i]*.80)*mix(.98,.91,m),skin[i],down)))
  out.push({pts,w:radius,col:[...cc,.05*clamp(cc[1]*4,.08,1)]})
 }
 const groom=clamp(b.plucked),adult=ctx.child?mix(.35,.8,smooth(3,14,ctx.age)):1
 // End a groomed arch in a point. Natural tails retain a few
 // staggered rows almost to the end, even on a fine brow.
 const taper=mix(mix(.36,.14,m),.66,groom)+.12*(.5-clamp(b.wild))
 const n=mix(ctx.child?561:852,967,m)*mix(browCover(b.density),clamp(b.density,0,2),.36)*adult*mix(1,.85,fair)*mix(1,.8,q.late)
 for(const p of plan){
  const at=browGrowth(ctx,p),thin=smooth(.028,.014,p.half)
  const r=ctx.rnd('brows'+p.e),c1=r()*6.28,c2=r()*6.28
  const sparse=1-smooth(.22,.62,b.density)
  const count=Math.round(n*(natural?1.12:1)*Math.pow(p.many,mix(.92,.69,m))*p.density*(1-.38*p.fill)*(1+.52*sparse)/(1+.28*smooth(.56,1.2,b.density)))
  for(let i=0;i<count;i++){
   const t=(i+r())/count,c=at(t)
   // Roots start in short runs along the lower edge. Upper hairs
   // turn down across the rising row and thin out towards the tips.
   const run=Math.sin(t*112+c1)*Math.cos(t*46+c2)
   const w=clamp(normal(r)*(.57+.075*thin)+(natural?.018:.085)*run,-1.23,1.38)
   // Fine upright hairs grow close together. The tail loses
   // the upper row first.
   const upright=1-smooth(.09,.30,t),outer=smooth(.56,.94,t)
   const row=1+upright*(natural?.22+.10*run:-.31+.64*run)-outer*(.07+.26*smooth(-.32,.66,w))
   if(r()>=c.k*row*mix(.79,1,smooth(.01,.23,t))*mix(1,.24,smooth(.74,1.25,Math.abs(w))))continue
   const wild=b.wild*(w>0?1:.4)*(1-p.fill)*(natural?.55-.42*outer:1)
   // Near the bridge leave separate, rising hairs curving out
   // of a rounded head. Merge both streams into a fine outer tail.
   const end=smooth(.52,1,t),start=1-smooth(0,.25,t)
   const breadth=mix(1,.96,m)*(1-start*.14)*(1-end*taper)*(1-.12*outer)
   const drift=.07*Math.sin(t*23+w*1.6+c1)+.04*Math.sin(t*51-w*2+c2)
   const lean=browLean(t,w,p)
   const a=(natural?mix(lean,1.52-.07*w,.68*upright):lean)+(drift+(r()-.5)*(.15+.46*wild))*(1-(.34+.3*groom)*end)
   const len=mix(.049,.058,m)*(1-.32*p.fill)*(.53+.82*r())*(1+wild*r()*r()*.47)*(ctx.child?.8:1)
   // The short upright hairs overlap in staggered rows. The
   // long hairs through the arch lie flat and shorten again at the tail.
   const border=smooth(.41,1.22,Math.abs(w))
   const reach=natural?(1.02-.20*upright-.27*end)*(1-.36*border):1+.48*upright-.09*end
   const Lh=len*reach*mix(.52,1,smooth(0,.62,r()))*(1-.31*sparse)
   const x=c.x-Math.cos(a)*Lh*.46
   // Only a plucked brow has a firm lower boundary. Let roots
   // along an untrimmed arch spread downwards in short runs.
   const edge=1-smooth(.06,.38,t),j=r(),span=c.half*breadth
   const loose=(1-.78*groom)*(1-.68*p.fill)*(1-end)
   const bottom=smooth(.08,-.83,w)*loose
   const low=c.y-span*(.68+.13*run+(.39+.47*edge)*j)
   const root=c.y+span*(w*(1-(natural?.09:.34)*upright)-.09)-Math.sin(a)*Lh*(.42+.07*upright)
   const y=root+Math.max(0,low-root)*(.71-.32*edge)*(1-.84*bottom)
   const short=edge*smooth(-.23,-.88,w)*(.11+.26*j)
   // Follow the grain back into the arch from below. Stagger
   // the upright first row on the bridge rather than cutting it flat.
   const rise=bottom*(.16+.21*j)*(1-edge)
   hair(r,x+edge*(j-.5)*(natural?.016:.061),y+bottom*(run*.004-.003),p.e,a+rise,Lh*(1-short),wild,w,.07,Math.max(end,bottom))
  }
  // Fine, short hairs emerge below the main row in small groups.
  const fine=ctx.rnd('browFoot'+p.e)
  const amount=clamp(b.density)*p.density*(1-.83*groom)*(1-p.fill)*adult
  for(let i=0;i<Math.round(mix(16,25,m)*amount);i++){
   const t=fine()*.69,c=at(t)
   if(fine()>=c.k)continue
   const a=browLean(t,-.6,p),L=(.016+.019*fine())*(natural?.72:1)
   for(let j=0;j<2;j++){
    const x=c.x+.014*(fine()-.5),y=c.y-c.half*(.78+.48*fine())
    hair(fine,x,y,p.e,a+.04+.47*fine(),L*(.7+.61*fine()),.16,-1,.045,.84)
   }
  }
  // A few separate hairs above the root of the nose or over the lid.
  const stray=ctx.rnd('browEdge'+p.e)
  for(let i=0;i<(natural?17:36);i++){
   const t=stray(),c=at(t),w=(stray()<.79?1:-1)*(.86+.54*stray())
   if(stray()>=c.k*mix(.47,.59,m)*(1-p.fill)*(1-groom)*p.density*clamp(b.density))continue
   const a=browLean(t,w*.42,p)+w*(.18+.25*stray())*(natural?.35:1)
   hair(stray,c.x,c.y+c.half*w,p.e,a,(.014+.023*stray())*(1-.5*t*t)*(natural?.70:1),.4,w,.05,t*t)
  }
 }
 const r=ctx.rnd('joinedBrows')
 // The down between nearly joined brows stays shorter than the
 // upright row it meets. Keep fully joined brows possible.
 joined(plan,b,r,(x,y,a,length,fine)=>{
  hair(r,x-Math.cos(a)*length*.42,y-Math.sin(a)*length*.42,1,a,length,0,.3,.07,fine)
 },mix(150,220,m))
 return out.length?strands(out,6,4):null}
/* Which point of the figure each point of a cut skin is (-1: one on the cut), and its place in the unrolled picture: the same for every skin that was cut the same, and there are only a handful of necklines, so the last few are kept (2 MB each). */
const cuts=[],alike=(a,b)=>{if(a===b)return true;const n=a.length;if(b.length!==n)return false;for(let i=0;i<n;i++)if(a[i]!==b[i])return false;return true},onFigure=(s,sr)=>{let c=cuts.find(c=>c.s===s&&alike(c.sr,sr));if(c)return c;const M=sr.length/3,uv=s.uv2,su=new Float32Array(M*2),of=new Int32Array(M);for(let i=0;i<M;i++){const a=sr[i*3],y=sr[i*3+1],z=sr[i*3+2],k=s.where(a,y,z);if(k<0){of[i]=-1;su[i*2]=clamp(uOf(Math.atan2(a,z-AXIS),y),.0015,.9985);su[i*2+1]=clamp(vOf(y),.001,.999);continue}of[i]=k;su[i*2]=uv[k*2];su[i*2+1]=uv[k*2+1]}cuts.unshift(c={s,sr,of,su});if(cuts.length>(SI.thrift?1:5))cuts.pop();return c}
/* Where a face is darker than its own skin before any light falls on it: the inner corner of the socket, the lid under the brow, the thin skin beneath the eye, beside the wing of the nose, under the lower lip, the hollow of temple and cheek.
   Painters set these tones down first. The strength of each belongs to the sitter (q.form, q.lean, q.old); the places are worked out once for the standard head. */
const DUSK=[[.176,7.372,.060,.060],[.33,7.388,.145,.042],[.27,7.188,.120,.036],[.188,6.930,.036,.055],[0,6.448,.150,.034],[.615,7.42,.10,.17],[.50,6.74,.10,.14]],
/* The cool half tones that stand beside the red: temple, round the mouth, under the eye. Blood is thin there, and the skin goes grey-green in the light and grey in the shade. */
COOL=[[.63,7.50,.16,.22,1],[.18,6.76,.07,.07,.4],[.30,7.17,.13,.045,.5],[0,7.74,.34,.13,.35]],dusky=(s,q,c)=>{const R=s.of,L=s.dusk??=(()=>{const o=[];for(const i of s.head){const x=Math.abs(R[i*3]),y=R[i*3+1],z=R[i*3+2];{/* the ear lies back, in the half shade behind the cheek */const v=.24*s.ear[i]/* its own folds make the rest of its shade (ears.js) */;if(v>.03)o.push(i,8,v)}if(z<.55||y<6.2||y>7.9)continue;DUSK.forEach(([a,b,w,h],k)=>{const v=gauss(Math.hypot((x-a)/w,(y-b)/h))*(1-s.lip[i])*(1-s.ear[i]);if(v>.03)o.push(i,k,v)});let v=0;for(const[a,b,w,h,k]of COOL)v+=k*gauss(Math.hypot((x-a)/w,(y-b)/h));v*=(1-s.lip[i])*(1-s.ear[i])*smooth(.55,.75,z);if(v>.03)o.push(i,7,Math.min(1,v))}return Float32Array.from(o)})(),g=q.formed,k=q.form,W=[.38*k.socket*mix(.55,1,g),.26*k.socket*mix(.6,1,g),.22*mix(.5,1,g)+.16*q.old,.30*mix(.5,1,g)*mix(.35,1,q.hand)+.14*q.old,.56*mix(.6,1,g)*mix(.5,1,q.hand),.20*mix(.4,1,g)+.14*q.lean,.05+.30*q.old*q.lean+.10*clamp(q.lean)*g]
 const cool=mix(.6,1,g);for(let j=0;j<L.length;j+=3){const o=L[j]*3;if(L[j+1]===7){const v=L[j+2]*cool;c[o]*=1-.115*v;c[o+1]*=1-.030*v;c[o+2]*=1-.015*v;continue}if(L[j+1]===8){const v=L[j+2];c[o]*=1-.34*v;c[o+1]*=1-.27*v;c[o+2]*=1-.24*v;continue}const v=clamp(L[j+2]*W[L[j+1]],0,.8);c[o]*=1-.25*v;c[o+1]*=1-.37*v;c[o+2]*=1-.39*v}}
/* The skin just outside the red is a shade paler than the rest, and inside it the colour comes up slowly: pale at its edge, full where the lips meet, and it goes out towards the corners. painted: how much of a lipstick lies there. */
const roll=(s,q,c,painted)=>{const k=1-.8*painted,R=s.of,L=s.lipRoll??=(()=>{const o=[];for(const i of s.head){const x=Math.abs(R[i*3]),y=R[i*3+1];if(x>.29||y<6.44||y>6.75||R[i*3+2]<1.2)continue;const t=span(LIP_TOP,Math.min(x,.262)),b=span(LIP_LOW,Math.min(x,.264)),up=y>6.609,h=up?t-y:y-b/* how far inside the red */,out=gauss((h+.013)/.011)*smooth(.28,.20,x)*(up?.33:.7),deep=s.vermilion[i]*smooth(.6,.05,Math.abs(y-6.609)/Math.max(.012,up?t-6.609:6.609-b)),pit=.12*gauss(Math.hypot((x-.254)/.021,(y-6.604)/.011));if(out>.03||deep>.03||pit>.03)o.push(i,out,deep,pit)}return Float32Array.from(o)})();for(let j=0;j<L.length;j+=4){const o=L[j]*3,a=L[j+1]*k*mix(1,.4,q.late),b=L[j+2]*k,p=L[j+3];c[o]*=(1+.022*a)*(1-.07*b)*(1-.26*p);c[o+1]*=(1+.034*a)*(1-.17*b)*(1-.36*p);c[o+2]*=(1+.036*a)*(1-.15*b)*(1-.36*p)}}
// The cheek draws up over the outside of the nasolabial fold. Work
// in the unposed head's coordinates so the same fold follows a turn.
function gatherCheek(ctx,s){
 const {spec,fig}=ctx,R=s.of,P=fig.p,H=fig.head
 const a=spec.body?.shapes??spec.shapes??{},pull=clamp(a['x-mouth-corner-puller']||0)
 if(pull<=.12)return
 const wide=clamp(a['x-mouth-retraction']||0)
 const shut=(1-smooth(.015,.12,SI.mouthOpen?.(spec)||0))*smooth(.135,.34,pull)
 const young=smooth(16,5,ctx.age),older=smooth(22,67,ctx.age)
 // Showing the teeth draws the cheek well over the fold, in the young too.
 const teeth=smooth(.18,.44,pull)*smooth(.3,1,(a['x-lip-lift']||0)+(a['x-mouth-depression-retraction']||0))*(1-.55*young)
 const etched=clamp(a['mouth-laugh-lines-in']||0)
 const force=smooth(.12,.54,pull)*(.96+.12*wide)*(1-.94*young)
 // A small pull can lift a full cheek. Follow each side through the
 // lower lid, over the pad and into the fold beside the nose.
 const side=['r-','l-'].map(k=>{
  const lift=clamp((a['cheek-raise']||0)+(a[k+'cheek-raise']||0))
  const corner=(a['mouth-lift']||0)+(a[k+'mouth-lift']||0)
  return force*(.46+.45*lift)+smooth(.12,.35,pull)*(.60*lift+.22*corner)*(1-.94*young)
 })
 const closed=side.map(v=>shut*Math.sqrt(Math.max(0,v)))
 for(const i of within(s,9,5.96,7.23,.36)){
  const j=3*i,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
  if(z<.36||y<5.96||y>7.23||s.inside[i]||s.ear[i])continue
  const e=R[j]<0?-1:1,effort=side[e>0?1:0],front=smooth(.76,1.22,z)
  // Trace the inner edge of the pad from the wing past the
  // commissure. The skin tucks in on one side and rolls on the other.
  const t=clamp((6.95-y)/.38),d=x-(.167+t*(.362-.155*t))
  const outside=smooth(.225,.384,x),lip=smooth(6.650,6.836,y)
  const span=gauss((y-6.762)/.150)*smooth(6.47,6.62,y)*smooth(6.99,6.87,y)*front*(outside+(1-outside)*lip)
     *(1-.64*etched)*(1-.18*older)
  const roll=span*gauss((d-.101)/.157),crease=span*gauss(d/.060)*smooth(25,46,ctx.age)
  // Let the lift die away before it reaches the moving lower
  // lid. A straight boundary here catches light across the socket.
  const orbit=y-.53*(x-.30)*(x-.30)
  const pad=gauss((orbit-6.922)/.220)*gauss((x-.46)/.269)
    *smooth(7.23,7.03,y)*smooth(.13,.31,x)*smooth(6.45,6.74,y)*smooth(.53,1.06,z)
  // The lifted bank of the fold curves out below the wing.
  // Its inner edge fades before it reaches the mouth corner.
  const fold=front*gauss((y-6.819)/.145)*smooth(6.63,6.76,y)*smooth(6.98,6.86,y)
  // A deep resting crease already has a bank beside the nose.
  // Let the cheek gather over it instead of cutting a second groove.
  const bank=fold*(1-.52*etched)*(gauss((d-.083)/.123)-.57*gauss(d/.057))
  // Where the cheek presses on the lid the skin bunches into
  // a shallow roll, curving up towards the outer canthus.
  const below=y-7.128-1.42*(x-.302)*(x-.302)
  const lid=gauss((x-.358)/.145)*smooth(7.23,7.166,y)*front
  const bunch=lid*(gauss(below/.054)-.18*gauss((below+.059)/.045))
  // In a closed smile the lifted corner pushes a little mound up
  // beside the nose. Keep its curved lower edge outside the lips.
  const mound=gauss((x-.428)/.219)*gauss((y-6.785-.44*(x-.39))/.183)
    *smooth(6.48,6.67,y)*smooth(7.19,7.04,y)*smooth(.137,.39,x)*front
  const rim=gauss((y-6.745)/.113)*gauss((d+.032)/.088)*smooth(6.54,6.69,y)*front
  const curl=gauss((x-.349+.22*(y-6.66))/.091)*gauss((y-6.66)/.104)*front
  const gather=closed[e>0?1:0]
  const wing=gauss((x-.143)/.067)*gauss((y-6.93)/.092)*front*smooth(.018,.09,x)*smooth(6.77,6.875,y)
  const chin=smooth(6.445,6.28,y)*smooth(5.96,6.17,y)*smooth(.38,.12,x)*smooth(.62,1.18,z)
  // The line from the wing of the nose to just outside the corner: the
  // cheek stands over it in a soft bank and the lip is drawn flat below.
  let line=0
  if(teeth){
   const v=clamp((6.95-y)/.38,0,1.25),off=x-(.172+.165*v**.85)
   line=teeth*front*smooth(6.43,6.60,y)*smooth(6.985,6.90,y)
     *(.024*gauss((off-.085)/.088)-.016*gauss(off/.034)-.008*gauss((off+.05)/.06))
  }
  const flank=gauss((y-6.597)/.210)*smooth(.25,.67,x)*smooth(.36,.69,z)
  // Carry the cheek up as one rounded pad. Pull the lower jaw
  // inward in a broad smile without pinching the middle of the cheek.
  const dx=effort*(.010*wing-(.012+.022*force)*flank+.003*roll+.005*pad)+force*.014*chin*clamp(x/.16)
  const dy=effort*(.035*pad+.018*roll+.006*wing+.007*bunch)+force*.022*chin+gather*(.027*mound+.016*curl)
  const dz=effort*(.025*pad+.011*roll-(.008+.004*older)*crease
     +(.012+.009*older)*bank+(.008+.003*older)*bunch)-force*.007*chin+gather*(.038*mound-.004*rim+.012*curl)+line
  for(let c=0;c<3;c++)P[j+c]+=e*dx*H.right[c]+dy*H.up[c]+dz*H.front[c]
 }
}

// The cheek turns under the zygoma, then over the muscle on the
// rear of the mandible. The angle stays under the ear as the jaw opens.
function lowerPlanes(ctx,s){
 const {spec,fig}=ctx,H=fig.head,P=fig.p,R=s.of
 const weight=spec.body?.weight??.5,adult=smooth(14,22,ctx.age)
 if(!adult)return
 const lean=.47*adult*smooth(.69,.31,weight),full=adult*smooth(.47,.86,weight)
 // Build and the chosen hollow also narrow a lean face. Take
 // the lining with the small remaining pull beside the mouth.
 if(lean>0)for(let k=0;k<s.hollow.length;k+=2){
  const j=s.hollow[k]*3,x=R[j]
  const u=lean*s.hollow[k+1]*smooth(.17,.24,Math.abs(x))
  for(let c=0;c<3;c++)P[j+c]-=u*(.038*Math.sign(x)*H.right[c]+.012*H.front[c])
 }
 const pull=clamp(spec.body?.shapes?.['x-mouth-corner-puller']||0)
 const bone=1-.30*clamp(spec.jaw?.softness??.4)
 // The mentalis rounds the chin below the lip. A shallow hollow on
 // either side separates its pad from the tissue under the corner.
 const border=adult*clamp(+spec.jaw?.border_mm||0,0,6)*.01*(1-ctx.traits.hand)
 const width=.202+.040*full+.025*clamp(spec.body?.shapes?.['chin-width']||0,-2,2)
 // The mandibular ligament holds the skin near the chin. The cheek
 // behind it can settle past the jaw, leaving a hollow above the pad.
 const slack=smooth(39,77,ctx.age)*(1-.42*smooth(.38,.24,weight))*clamp(.72+1.15*(spec.body?.shapes?.['chin-jaw-drop']??0),0,1.35)
 const muscle=adult*(1-.35*full)*(1-.32*pull)*(1-ctx.traits.hand)
 for(const i of within(s,9,5.94,7.23,.34)){
  const j=3*i,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
  if(y<5.94||y>7.23||z<.34||s.inside[i]||s.ear[i])continue
  const side=smooth(.34,.62,z)*smooth(.28,.52,x)
  const turn=gauss((y-6.793-.16*(z-.86))/.233)*side
  const corner=gauss((y-6.510+.37*(z-.76))/.128)*gauss((z-.76)/.247)*side
  const hollow=gauss((y-6.74+.48*(z-1.10))/.128)*gauss((x-.51)/.15)*smooth(.68,1.04,z)
  const arch=gauss((y-7.03)/.119)*side*smooth(7.23,7.10,y)
  const rim=y-6.19-.86*x*x,depth=z+1.40*x*x
  const band=smooth(.56,.79,z)*smooth(.61,.39,x)
  const jowl=full*gauss((rim-.094)/.133)*gauss((depth-1.356)/.18)*band*smooth(.125,.289,x)
  // The fat behind the jaw meets the pad on a broad slope.
  // Leave the central crease to the individual under-chin fold.
  const fold=full*gauss((rim+.025)/.16)*gauss((depth-1.205)/.10)*band*(.26+.54*smooth(.12,.38,x))
  const under=full*gauss((rim+.112)/.185)*gauss((depth-1.077)/.179)*band
  const face=muscle*smooth(1.05,1.35,z+1.12*x*x)*(1-s.lip[i])
  let chin=0
  if(face&&y<6.88&&x<.68){
   const pad=gauss((y-6.306-.15*x*x)/.119)*gauss(x/width)
   const dip=gauss((y-6.444-.58*x*x)/.061)*gauss(x/.152)
   const u=x-.253+.24*(y-6.516)
   const furrow=gauss((y-6.424)/.105)*gauss(u/.073)
   const bank=gauss((y-6.425)/.13)*gauss((u-.086)/.104)
   chin=face*(.023*pad-.006*dip-.004*furrow+.005*bank)
  }
  let fall=0,loss=0
  if(slack&&band&&x>.14&&y<7){
   const cheek=slack*band*smooth(.14,.28,x)*smooth(7,6.85,y)
   fall=cheek*(.87+.25*full)*gauss((rim-.043)/.145)*gauss((depth-1.294)/.224)*gauss((x-.337)/.119)
   loss=cheek*(1-.64*full)*(1-.5*pull)*gauss((y-6.61-.40*(x-.42))/.133)*gauss((x-.441)/.127)*smooth(.92,1.14,z)
  }
  // Follow the lower border of the mandible from the mental
  // prominence to the angle. Take the floor up behind the bone,
  // leaving soft tissue below it on a full neck.
  if(border&&y<6.96){
   const back=smooth(.10,.56,x),h=rim-.11*back*back
   const d=depth-1.397+.16*back
   const along=border*(1-s.lip[i])*smooth(.68,.46,x)*smooth(.46,.75,z)*(1-.24*back)*gauss(h/.181)
   const edge=along*gauss(d/(.127+.049*back))
   const floor=along*gauss((d+.196)/.174)*(1-.57*full)*(1-.22*back)
   const tip=gauss(x/(width+.075)),flank=gauss((x-.39)/.17)
   const bank=along*flank*smooth(-.41,-.09,d)
   const rise=border*face*gauss(x/width)*(gauss((y-6.299)/.112)-.58*gauss((y-6.44)/.064))
   const ux=Math.sign(R[j])*(back*(.24*edge-.53*floor)-.40*bank)
   const uy=.75*floor+.39*bank-edge*(.21+(.56-.45*lean)*tip)
   const uz=.47*rise+.15*edge-.39*floor-.35*bank
   for(let c=0;c<3;c++)P[j+c]+=ux*H.right[c]+uy*H.up[c]+uz*H.front[c]
  }
  const dx=lean*(-.032*turn*(1-.64*pull)+bone*(.008*corner-.010*hollow+.007*arch))+.009*jowl+.017*fall-.011*loss
  const dy=lean*bone*(-.012*corner+.005*arch)-.042*jowl+.031*fold-.024*under-.052*fall
  const dz=lean*bone*(.011*arch-.014*hollow)+.018*jowl-.013*fold+.030*under+chin+.025*fall-.012*loss
  for(let c=0;c<3;c++)P[j+c]+=Math.sign(R[j])*dx*H.right[c]+dy*H.up[c]+dz*H.front[c]
 }
}

/* ---- All together, in four parts. SI.build makes each of them a step of its own (steps.js), so that another colour leaves the shape alone, and another iris the skin. What one part hands to the next lies in ctx:
   traits    ctx.traits   what this sitter is like, in small plain values (told by value: a later part starts again only when one it read has changed)
   form      ctx.face     the shape: lids, lips, folds, the way of the brows; ctx.relief = the folds as height fields, for the paint
   tint      ctx.lids     the colour of every point, the edges of the lids, the fine picture of the skin
   eyes                   balls, lashes, the single hairs of the brows, the inside of an open mouth ---- */
SI.faceparts={
 // Resting contours shared with the roots of a short beard.
 lipTop:x=>span(LIP_TOP,x),lipBottom:x=>span(LIP_LOW,x),
 traits:ctx=>{ctx.traits=traits(ctx)},
form(ctx,skin){const{fig,spec}=ctx,s=standard(fig),q=ctx.traits,P=fig.p,Nn=fig.n,H=fig.head,head=s.head
 // 1. Lids to the eyes (eyes.js). The gaze decides how far they open; the upper one always covers the top of the iris.
 const E=SI.eyes.looks(ctx);q.crease=E.map(o=>clamp(+o.of('crease',.85)));q.creaseHigh=E.map(SI.eyes.foldOf);q.bag=E.map(o=>clamp(+o.of('bag',0)));SI.eyes.open(ctx,s,q,E)
 // 2. Lips together, with a slight overlap, whatever the shape of the mouth.
 {const {up,lo,list}=s.lips,R=fig.rest,w0=q.warm,gapOf=SI.mouthOpen?.(spec)||0
  const h=i=>P[i*3]*H.up[0]+P[i*3+1]*H.up[1]+P[i*3+2]*H.up[2]
  // When the lips are together, let the banks overlap on the
  // outside of the smile where the corner turns into the cheek.
  const tuck=(1-smooth(.01,.08,gapOf))*smooth(.12,.33,spec.body?.shapes?.['x-mouth-corner-puller']||0)
  const gap=up.map((a,k)=>{
   const t=Math.abs(k-10)
   return Math.max(0,h(a)-h(lo[k])+.0045+.009*smooth(6,10,t)+.015*tuck*gauss((t-7)/1.8))
  })
  // At the first breath the middle parts while the corners still meet.
  const shut=1-smooth(0,.12,gapOf),ends=1-smooth(.09,.30,gapOf)
  // A smile draws the corners out over the row. Even a narrow
  // opening can show the lateral incisors beside the central pair.
  const spread=smooth(.19,.34,spec.body?.shapes?.['x-mouth-corner-puller']||0)
  const part=smooth(.08-.047*spread,.14-.044*spread,gapOf)
  const start=.038+.062*part,finish=.131+.089*part
  for(let i=0;i<list.length;i+=2){const o=list[i],x=R[o*3],k=clamp((x+.25)/.5*20,0,19.999),a=Math.floor(k),d=mix(gap[a],gap[a+1],k-a)*smooth(.285,.25,Math.abs(x))*mix(shut,ends,smooth(start,finish,Math.abs(x))),w=list[i+1],m=w>0?-.45*w*d:-.55*w*d;for(let c=0;c<3;c++)P[o*3+c]+=H.up[c]*m}
  sculpt(ctx,s,q)
  openings(fig,s,spec.nose)
  nasalForm(ctx,s)
  SI.fineForm?.(ctx,s)
  const bend=clamp(+spec.nose?.tipRound||0)
  if(bend){
   // Carry the curvature of the tip past the seam between the two
   // cartilages. Stop at the lip of the opening and keep its lining.
   const roll=s.tipNet??=SI.eyes.net(s,s.alar.flatMap(i=>{
    const j=3*i,x=Math.abs(s.of[j]),y=s.of[j+1],z=s.of[j+2]
    const w=smooth(.101,.044,x)*smooth(1.528,1.614,z)*smooth(6.982,6.905,y)*(1-s.hole[i])
    return w>.01?[[i,.48*w]]:[]
   }))
   // Turn the underside through a short or a broad arc. Blend the
   // final fractional pass so small changes of the slider are visible.
   const passes=34*bend,fraction=passes%1
   SI.evenSkin(P,roll.of,roll.near,roll.k,Math.floor(passes))
   if(fraction)SI.eyes.even(P,roll.of,roll.near,roll.k.map(w=>w*fraction))
  }
  // Roll the outer sill over the lower edge before the individual
  // offsets, never across the aperture or onto the column.
  for(const sign of [-1,1]){
   const nose=spec.nose,own=sign<0?nose?.r:nose?.l
   const small=smooth(0,-1.42,own?.aperture_mm??nose?.aperture_mm??0)
   if(!small)continue
   const net=(s.sillNets??={})[sign]??=SI.eyes.net(s,s.alar.flatMap(i=>{
    const j=3*i,x=sign*s.of[j],y=s.of[j+1],z=s.of[j+2]
    const bank=smooth(.063,.116,x)*smooth(.215,.170,x)*smooth(6.755,6.807,y)
            *smooth(6.918,6.845,y)*smooth(1.395,1.46,z)*smooth(1.605,1.541,z)*(1-s.hole[i])
    const medial=smooth(.026,.054,x)*smooth(.112,.078,x)*smooth(1.51,1.58,z)
                *smooth(1.66,1.615,z)*smooth(6.796,6.838,y)*smooth(6.922,6.883,y)
    const w=Math.max(bank,.50*medial*(1-.64*s.hole[i]))
    return w>.008?[[i,.64*w]]:[]
   }))
   SI.evenSkin(P,net.of,net.near,net.k,Math.round(19*small))
  }
  let offset=0
  for(const i of s.alar)for(let c=0;c<3;c++)P[3*i+c]+=s.noseOffsets[offset++]
  restingLips(ctx,s)
  /* Lips that part in a smile: their edges are two calm bows from corner to corner; the bead of the upper lip, which closes a shut mouth, would hang over the teeth as a peak. */
  {const apart=mix(.30,1,q.hand)*smooth(.02,.10,SI.lipsApart?.(spec)||0)*(SI.pierced?.mouth?.(spec)>0?0:1);if(apart){const{list}=s.lips,h=i=>P[i*3]*H.up[0]+P[i*3+1]*H.up[1]+P[i*3+2]*H.up[2],R=fig.rest,K=21,edge=[new Float64Array(K).fill(1e9),new Float64Array(K).fill(-1e9)]/* where the red ends towards the teeth, column by column, on the lip as it now lies */;for(let i=0;i<list.length;i+=2){const o=list[i],w=list[i+1],k=(R[o*3]+.25)/.5*20;if(Math.abs(w)<.55||R[o*3+2]<1.30)continue;for(const q of[Math.floor(k),Math.ceil(k)])if(q>=0&&q<K)if(w>0)edge[0][q]=Math.min(edge[0][q],h(o));else edge[1][q]=Math.max(edge[1][q],h(o))}
   const calm=(y,own)=>{const e=(y[2]+y[18])/2,tip=(y[18]-y[2])/2,m=[7,8,9,10,11,12,13].reduce((a,k)=>a+y[k],0)/7-e,bow=own?m*1.05:m>0?m:.45*m/* the corners rise, the middle goes half the way along: in most people this edge is all but straight in a smile, and the gum hardly shows */,d=Array.from(y,(v,k)=>{const t=(k-10)/8;return Math.abs(t)>=1||Math.abs(v)>1e8?0:(e+tip*t+bow*(1-t*t)-v)*(1-own)});return d.map((v,k)=>(v*2+(d[k-1]??0)+(d[k+1]??0))/4)},U=calm(edge[0],0),D=calm(edge[1],.3);for(let i=0;i<list.length;i+=2){const o=list[i],k=clamp((R[o*3]+.25)/.5*20,0,19.999),a=Math.floor(k),w=list[i+1],d=(w>0?mix(U[a],U[a+1],k-a):mix(D[a],D[a+1],k-a))*Math.abs(w)*apart;for(let c=0;c<3;c++)P[o*3+c]+=H.up[c]*d}}}
  // The mood of the corners.
  if(w0)for(const i of head){if(!s.mouth[i])continue;const x=R[i*3],y=R[i*3+1],e=gauss(Math.hypot((Math.abs(x)-.25)/.085,(y-6.612)/.075));if(e<.02)continue;for(let c=0;c<3;c++)P[i*3+c]+=(H.up[c]*.014+H.right[c]*Math.sign(x)*.006)*w0*e}
  /* The kit's head has an edge from each corner of the mouth down beside the chin, as if every sitter were cross. The flesh there is round: it is evened out, and only the years cut a line into it again (lines). */
  const n=s.beside??=SI.eyes.net(s,[...head].flatMap(i=>{const x=Math.abs(R[i*3]),y=R[i*3+1],w=smooth(1.35,.75,Math.hypot((x-.275)/.105,(y-6.425)/.125))*(1-smooth(.02,.12,s.lip[i]))*smooth(1.0,1.12,R[i*3+2])*(1-s.inside[i])*smooth(6.575,6.545,y);return w>.02?[[i,.75*w]]:[]})),soft=mix(1,.45,q.late),k=n.soft?.at===soft?n.soft.k:(n.soft={at:soft,k:n.k.map(v=>v*soft)}).k;SI.evenSkin(P,n.of,n.near,k,14)}
 // Both lips follow the same contact line. Measure the current seam
 // after posing, then straighten it between its ends or add an arch.
 const pull=spec.body?.shapes?.['x-mouth-corner-puller']||0
 const gather=smooth(.15,.55,pull)*(1-smooth(.015,.10,SI.lipsApart?.(spec)||0))
 const straight=clamp(+spec.lips?.straight||0),arch=clamp(+spec.lips?.seam_mm||0,-4,5)*.01-.012*gather
 if(straight||arch){
  const {up,lo,list}=s.lips,R=s.of,h=i=>P[i*3]*H.up[0]+P[i*3+1]*H.up[1]+P[i*3+2]*H.up[2]
  const seam=up.map((i,k)=>(h(i)+h(lo[k]))*.5)
  const offset=seam.map((v,k)=>(mix(seam[0],seam[20],k/20)-v)*straight)
  for(let i=0;i<list.length;i+=2){
   const j=list[i]*3,x=R[j],k=clamp(10+40*x,0,19.999),a=Math.floor(k)
   const d=(mix(offset[a],offset[a+1],k-a)+arch*Math.max(0,1-16*x*x))*Math.abs(list[i+1])*smooth(.264,.229,Math.abs(x))
   for(let c=0;c<3;c++)P[j+c]+=d*H.up[c]
  }
 }
 // Carry the coloured rim, its highlights and the skin beside it together.
 // Let the extra height run out at each corner and keep the seam closed.
 const upper=clamp(+spec.lips?.upper_mm||0,-3,4)*.01
 const lower=clamp(+spec.lips?.lower_mm||0,-4,4)*.01
 const bow=clamp(+spec.lips?.bow_mm||0,-2,3)*.01
 if(upper||lower||bow){
  const R=s.of
  for(const i of within(s,.26,6.32,6.818,1.17)){
   const j=i*3,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
   if(y<6.32||y>6.818||x>.26||z<1.17)continue
   const d=y-6.608,top=d>0,rim=top?span(LIP_TOP,x)-6.608:6.608-span(LIP_LOW,x)
   const change=top?upper+bow*(gauss((x-.078)/.044)-gauss(.078/.044)*gauss(x/.036)):-lower
   const w=smooth(.259,.108,x)*smooth(1.17,1.30,z)*clamp((Math.abs(d)-.008)/Math.max(.018,rim-.008))
   const shift=change*w*smooth(top?6.818:6.32,top?6.608+rim:6.608-rim,y)
   for(let a=0;a<3;a++)P[j+a]+=shift*H.up[a]
  }
 }
 lipMargins(ctx,s)
 stretchLips(ctx,s)
 SI.followIncisors?.(ctx,s)
 clearLipEdges(ctx,s)
 // A short dimple beside the lip softens into a single curved pad
 // underneath it. Preserve the contact itself and the cheek beyond.
 const join=s.lipJoin??=SI.eyes.net(s,head.flatMap(i=>{
  const R=s.of,x=Math.abs(R[3*i]),y=R[3*i+1],z=R[3*i+2]
  if(x>.40||y>6.755||y<6.36||z<1.10||s.inside[i])return []
  const lower=smooth(.151,.04,Math.hypot(x-.217,y-6.526))*smooth(6.594,6.53,y)*smooth(.09,.177,x)
  const corner=smooth(.132,.043,Math.hypot(x-.259,y-6.608))*smooth(.185,.243,x)
  const w=Math.max(.81*lower,corner)*smooth(1.10,1.22,z)
  return w>.002?[[i,.69*w]]:[]
 }))
 SI.evenSkin(P,join.of,join.near,join.k,22)
 // The groove below the cheekbone slopes from the ear to the mouth.
 // The lower eyelid can have a pad even when the skin is smooth.
 for(const side of [-1,1]){
  const own=side>0?'l':'r',c=spec.cheeks,e=spec.eyes
  const depth=clamp(+(c?.[own]?.hollow_mm??c?.hollow_mm)||0,-4,7)*.01
  const pad=clamp(+(e?.[own]?.pad_mm??e?.pad_mm)||0,-2,5)*.01
  if(!depth&&!pad)continue
  const drop=clamp(+(e?.[own]?.pad_down_mm??e?.pad_down_mm)||0,-4,12)*.01
  const R=s.of
  for(const i of within(s,.74,6.31,7.23,.38)){
   const j=i*3,x=side*R[j],y=R[j+1],z=R[j+2]
   if(y<6.31||y>7.23||x<.10||x>.74||z<.38||s.ear[i])continue
   const lateral=smooth(.29,.70,x)
   const band=gauss((y-6.705-.68*(x-.43)+.19*(z-1.18))/.213)*smooth(.245,.535,x)*smooth(.42,.91,z)
   const inset=depth*band,slope=(x-.325)/.165,v=y-7.15-.058*slope*slope+drop
   const roll=pad*gauss(slope)*smooth(7.23,7.184,y)*smooth(.107,.273,x)*smooth(.96,1.21,z)
     *(gauss(v/.104)-.21*gauss((v+.119)/.060))
   const front=roll-inset*(1-.65*lateral),across=.24*roll-inset*(.30+.68*lateral)
   for(let a=0;a<3;a++)P[j+a]+=front*H.front[a]+side*across*H.right[a]
  }
 }
 // Round the ridge from below the ear to the chin and the hollow where
 // it meets the neck. Leave the earlobes and the edge of the lips alone.
 // The skin between the tip of the chin and the collar stretches
 // when the head lifts. The pad spreads and its crease opens.
 const pitch=spec.pose?.pitch||0,stretch=smooth(0,.35,-pitch),bowed=smooth(0,.35,pitch)
 const roundJaw=clamp(+(spec.jaw?.softness??(SI.born?.grows(spec)?mix(.24,.34,spec.female??.5):0))),fill=clamp(+spec.jaw?.fill_mm||0,0,18)*.01*(1-.34*stretch)
 if(fill){
  // Let the floor of the mouth descend behind the chin, with the
  // tissue beside it. Fade to zero before the point of the chin.
  const R=s.of
  for(const i of within(s,.7,5.82,6.62,.45)){
   const j=i*3,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
   if(y<5.82||y>6.62||z<.45||z>1.46||x>.70)continue
   const d=z+1.18*x*x,low=6.17+.85*x*x
   const k=fill*smooth(.68,.27,x)*smooth(.50,.89,d)*smooth(1.43,1.10,d)*smooth(.31,.062,Math.abs(y-low))
   for(let a=0;a<3;a++)P[j+a]+=k*(-H.up[a]+.20*H.front[a]+.42*H.right[a]*R[j])
  }
 }
 const lift=clamp(+spec.jaw?.throat_mm||0,-10,15)*.01
 const run=clamp(+spec.jaw?.run_mm||0,-15,18)*.01
 const tilt=Math.tan(clamp(+spec.jaw?.tilt_deg||0,-15,15)*PI/180)
 if(lift||run||tilt){
  // The throat turns down behind the point of the chin. Move the
  // bend without carrying the tip of the chin or the collar with it.
  const R=s.of
  for(const i of within(s,.56,5.43,6.48,.38)){
   const j=i*3,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
   if(y<5.43||y>6.48||z<.38||z>1.45||x>.56)continue
   const d=z+1.12*x*x,low=y-.68*x*x
   const band=smooth(.56,.17,x)*smooth(.42,.78,d)*smooth(1.42,.97,d)*smooth(6.43,6.20,low)
   const height=band*smooth(5.52,6.10,low)*(lift+tilt*Math.min(.50,1.42-d))
   const length=band*smooth(5.43,5.94,low)*run
   for(let a=0;a<3;a++)P[j+a]+=height*H.up[a]-length*H.front[a]
  }
 }
 if(roundJaw||fill){
  const R=s.of,n=s.jawNet??=SI.eyes.net(s,head.flatMap(i=>{
   const x=Math.abs(R[i*3]),y=R[i*3+1],z=R[i*3+2]
   if(y<5.68||y>6.86||z<.22||z>1.55||x>.74||s.inside[i]||s.lip[i])return[]
   const edge=6.54-.37*smooth(.52,1.42,z)
   const band=smooth(.41,.14,Math.abs(y-edge))*smooth(.24,.58,z)*smooth(.74,.57,x)
   const w=band*smooth(1.54,1.30,z+.09*smooth(.33,.10,x))*(1-s.ear[i])
   return w>.02?[[i,.72*w]]:[]
  }))
  SI.evenSkin(P,n.of,n.near,n.k,Math.round(roundJaw*92+fill*170))
 }
 // A roll on the throat behind the jaw. Its leading edge fades
 // before the chin and its back runs into a slight crease.
 const pad=clamp(+spec.jaw?.pad_mm||0,0,20)*.01*(1-.54*stretch+.25*bowed)
 if(pad){
  const R=s.of
  for(const i of within(s,.58,5.7,6.56,.4)){
   const j=i*3,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
   if(y<5.70||y>6.56||z<.4||z>1.3||x>.58)continue
   const d=z+1.25*x*x,low=y-.78*x*x
   const w=pad*smooth(.55,.12,x)*smooth(.45,.76,d)*smooth(1.28,1.02,d)*smooth(5.77,6.05,low)*smooth(6.315,6.19,low)
   const down=w*smooth(.66,.93,d)*smooth(6.01,6.14,low)
   const forward=w*(.50*gauss((d-.80)/.20)-.28*gauss((low-5.94)/.074))
   for(let c=0;c<3;c++)P[j+c]+=forward*H.front[c]-down*H.up[c]+w*R[j]*.35*H.right[c]
  }
 }
 // The pad beneath the chin rolls into a curved crease, strongest
 // at the centre, about a finger's breadth behind the chin point.
 const beneath=clamp(+spec.jaw?.under_fold_mm||0,0,6)*.01*(1-.62*stretch-.22*bowed)
 if(beneath){
  const R=s.of
  for(const i of within(s,.46,5.96,6.48,.78)){
   const j=i*3,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
   if(y<5.96||y>6.48||z<.78||z>1.53||x>.46)continue
   const v=z+1.23*x*x-1.247
   const k=beneath*smooth(.42,.12,x)*smooth(.24,.065,Math.abs(y-6.16-.99*x*x))*(gauss(v/.064)-.10*gauss((v+.102)/.07))
   for(let a=0;a<3;a++)P[j+a]+=k*(.89*H.up[a]-.44*H.front[a])
  }
 }
 // Turn the lower edge of the chin into the floor of the jaw.
 // A short chin can meet a full throat almost at a right angle.
 // Round the combined result, including any fold cut into it.
 const tuck=clamp(+spec.jaw?.tuck_mm||0,-5,10)*.01
 const blend=clamp(+spec.jaw?.blend||0)
 if(tuck||blend){
  const R=s.of
  if(tuck)for(const i of within(s,.56,5.97,6.56,.74)){
   const j=i*3,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
   if(y<5.97||y>6.56||z<.74||x>.56)continue
   const d=z+1.23*x*x,low=y-.93*x*x
   const lift=tuck*smooth(.51,.19,x)*smooth(.88,1.31,d)*smooth(6.39,6.20,low)*smooth(5.96,6.10,low)
   for(let c=0;c<3;c++)P[j+c]+=lift*H.up[c]
  }
  if(blend){
   const n=s.chinNet??=SI.eyes.net(s,head.flatMap(i=>{
    const j=i*3,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
    if(x>.56||z<.49||y>6.63||y<5.72||s.inside[i]||s.lip[i])return[]
    const low=y-.78*x*x
    const w=smooth(.52,.20,x)*smooth(.53,.86,z)*smooth(5.73,6.03,low)*smooth(6.46,6.245,low)
    return w>.01?[[i,.68*w]]:[]
   }))
   SI.evenSkin(P,n.of,n.near,n.k,Math.round(155*blend))
  }
 }
 // The span is measured on the finished chin. Estimate the curve
 // of its lower edge from the low points on each side, then take
 // out that curvature over the chosen width. Keep the centre fixed.
 const flat=clamp(+spec.jaw?.flat_mm||0,0,52)*.005
 const cleft=clamp(+spec.jaw?.cleft_mm||0,0,4)*.01
 if(flat||cleft){
  const R=s.of,strip=[],low=new Float64Array(14).fill(Infinity)
  let centre=0,weight=0
  for(const i of within(s,.55,5.96,6.58,.91)){
   const j=i*3,x=R[j],y=R[j+1],z=R[j+2]
   if(y<5.96||y>6.58||z<.91||Math.abs(x)>.55||s.inside[i])continue
   const h=P[j]*H.up[0]+P[j+1]*H.up[1]+P[j+2]*H.up[2]
   const u=P[j]*H.right[0]+P[j+1]*H.right[1]+P[j+2]*H.right[2]
   const d=z+1.23*x*x
   strip.push({j,x,y,d,h,u})
   if(Math.abs(x)<.03&&d>1.26&&y<6.34){centre+=u;weight++}
  }
  centre/=weight||1
  for(const {u,d,h} of strip)if(d>1.17){
   const bin=Math.round(Math.abs(u-centre)/.025)
   if(bin<low.length)low[bin]=Math.min(h,low[bin])
  }
  let curve=0,count=0
  for(let i=4;i<11;i++)if(Number.isFinite(low[i])&&Number.isFinite(low[0])){
   curve+=(low[i]-low[0])/(.025*i)**2;count++
  }
  curve=clamp(curve/(count||1),0,1.65)
  for(const {j,x,y,d,u} of strip){
   const a=Math.abs(u-centre)
   // A rounded turn over the last few millimetres avoids a corner.
   const turn=Math.min(.06,flat),run=Math.min(flat,a)-(turn?Math.max(0,turn-Math.abs(a-flat))**2/(4*turn):0)
   const level=flat?run**2*curve*.96*smooth(flat+.19,flat,a)*smooth(.95,1.22,d)*smooth(6.415,6.21,y-.85*x*x)*smooth(5.99,6.13,y):0
   const split=cleft*gauss((y-6.292)/.079)*smooth(1.20,1.38,d)*(.38*gauss((Math.abs(x)-.064)/.052)-gauss(x/.023))
   for(let c=0;c<3;c++)P[j+c]+=H.front[c]*split-H.up[c]*level
  }
 }
 // The groove below the lip runs into the chin at either end.
 // Give its upper edge a slight roll and leave the lip itself in place.
 const notch=clamp(+spec.jaw?.fold_mm||0,-2,6)*.01
 if(notch){
  const R=s.of
  for(const i of within(s,.32,6.28,6.58,1.17)){
   const j=i*3,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
   if(y<6.28||y>6.58||z<1.17||x>.32||s.inside[i])continue
   const v=y-6.448-.026*(x/.20)**2
   const d=notch*gauss(x/.151)*smooth(1.17,1.35,z)*(1-s.lip[i])*(gauss(v/.046)-.15*gauss((v-.061)/.034))
   for(let a=0;a<3;a++)P[j+a]-=H.front[a]*d
  }
 }
 // Set the slope between the lower lip and chin independently of
 // the bite. Spread the movement back over the floor of the jaw.
 const recede=clamp(+spec.jaw?.recede_mm||0,-6,16)*.01
 if(recede){
  const R=s.of
  for(const i of within(s,.54,5.9,6.49,.6)){
   const j=i*3,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
   if(y<5.90||y>6.49||x>.54||z<.60||s.inside[i]||s.lip[i])continue
   const w=smooth(.54,.18,x)*smooth(.61,1.34,z)*smooth(5.90,6.12,y)
   const d=recede*w*smooth(6.488,6.196,y)
   for(let a=0;a<3;a++)P[j+a]-=d*H.front[a]
  }
 }
 // The edge turns inward just behind the chin, then rises and runs
 // back towards the ear. Round the bone, with a shallower hollow on
 // its throat side. The two sides join across the centre of the chin.
 const mature=smooth(14,20,spec.age??25),lean=smooth(.82,.24,spec.body?.weight??.5)
 // The front of the young jaw is already round. Its underside
 // needs the same continuous turn as an adult's, without the
 // adult throat folds, muscle or sharper side planes.
 const bend=smooth(6,11,spec.age??25)
 if(bend&&SI.born?.grows(spec)){
  const R=s.of
  // The earlier softening precedes the throat pad, folds and tuck.
  // Blend their junction along the underside, from chin to the ear.
  const rollNet=s.underJaw??=SI.eyes.net(s,head.flatMap(i=>{
   const j=i*3,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
   if(y<5.96||y>6.82||x>.74||z<.42||s.inside[i]||s.lip[i]||s.ear[i])return[]
   const h=y-6.186-.97*x*x,d=z+1.67*x*x
   const w=smooth(.74,.53,x)*smooth(.43,.67,z)*smooth(.93,1.22,d)
       *smooth(-.22,-.065,h)*smooth(.243,.042,h)*smooth(1.59,1.405,d)
   return w>.01?[[i,.62*w]]:[]
  }))
  SI.evenSkin(P,rollNet.of,rollNet.near,rollNet.k,Math.round(bend*(28-12*blend)))
  // A pair of low points under the chin can leave a short flat
  // between them. Measure the underside in head axes. Ease its even
  // part into a bow while keeping the tilt and left-right differences.
  if(flat<.12){
   const strip=s.chinBow??=head.filter(i=>{
    const j=i*3,x=R[j],y=R[j+1],z=R[j+2]
    return Math.abs(x)<.51&&y>5.96&&y<6.61&&z>.78&&z+1.23*x*x>1.01&&!s.inside[i]&&!s.lip[i]
   })
   const at=(i,axis)=>P[i]*axis[0]+P[i+1]*axis[1]+P[i+2]*axis[2]
   let centre=0,count=0
   for(const i of strip){
    const j=i*3
    if(Math.abs(R[j])<.03&&R[j+1]<6.34&&R[j+2]>1.26){centre+=at(j,H.right);count++}
   }
   centre/=count||1
   const low=new Float64Array(33).fill(Infinity)
   for(const i of strip){
    const j=i*3,x=R[j]
    if(R[j+2]+1.23*x*x<1.17)continue
    const b=16+Math.round((at(j,H.right)-centre)*40)
    if(b>=0&&b<=32)low[b]=Math.min(low[b],at(j,H.up))
   }
   // The natural span of this chin sets the bend. Do not copy
   // the sharp change of slope at either end of the level patch.
   const rise=b=>(low[16-b]+low[16+b])*.5-low[16]
   const curve=clamp((rise(9)+rise(10)+rise(11))/(.225**2+.25**2+.275**2),.75,1.3)
   if(Number.isFinite(low[16]+low[7]+low[25]+low[6]+low[26]+low[5]+low[27])){
    const delta=new Float64Array(17)
    for(let b=1;b<16;b++){
     const v=rise(b)
     if(Number.isFinite(v))delta[b]=clamp(curve*(b*.025)**2-v,-.004,.026)*smooth(13,7,b)
    }
    for(const i of strip){
     const j=i*3,x=R[j],h=R[j+1]-.88*x*x,d=R[j+2]+1.23*x*x
     const u=Math.abs(at(j,H.right)-centre)*40
     if(u>=14)continue
     const b=Math.floor(u),t=u-b
     const dy=(delta[Math.abs(b-1)]*(1-t)+delta[b]*(2-t)+delta[b+1]*(1+t)+delta[b+2]*t)*.25
     const w=bend*smooth(.12,0,flat)*smooth(1.02,1.30,d)*smooth(6.47,6.25,h)*smooth(5.96,6.12,h)
     for(let c=0;c<3;c++)P[j+c]+=dy*w*H.up[c]
    }
   }
  }
 }
 if(mature&&SI.born?.grows(spec)){
  const R=s.of,front=fig.chest.front,rollNet=s.underJaw
  // The soft pad hangs below the bony chin. Restore its leading
  // turn after smoothing the underside of the jaw. Follow the
  // floor as it rises on either side, leaving the angle alone.
  if(pad&&beneath){
   const load=mature*Math.min(.060,pad)*smooth(.003,.028,beneath)
   for(const i of within(s,.48,5.7,6.68,.54)){
    const j=i*3,x=R[j],y=R[j+1],z=R[j+2]
    if(Math.abs(x)>.48||y<5.7||y>6.68||z<.54||s.inside[i])continue
    const h=y-6.175-.89*x*x,d=z+1.23*x*x
    const w=load*smooth(.47,.096,Math.abs(x))*gauss(h/.19)
    const crease=gauss((d-1.306)/.070)
    const roll=gauss((d-1.08)/.21)
    const dy=w*(.28*crease-.31*roll)
    const dz=w*(.13*roll-.11*crease)
    for(let k=0;k<3;k++)P[j+k]+=dy*H.up[k]+dz*H.front[k]
   }
  }
  // A strong laugh line presses the cheek against the upper lip.
  // Let the flesh outside it turn softly. Keep the alar base, lip
  // corners and the short crease just beneath the wing.
  const laugh=clamp((spec.body?.shapes??spec.shapes)?.['mouth-laugh-lines-in']||0)
  // Even an unlined face gathers at the corner of a broad smile.
  // Relax the sharp change of slope just outside the red.
  const soften=Math.max(laugh,.74*smooth(.28,.65,pull))
  if(soften>.06){
   const foldNet=s.smileFold??=SI.eyes.net(s,head.flatMap(i=>{
    const j=i*3,x=Math.abs(R[j]),y=R[j+1],z=R[j+2]
    if(x<.15||x>.56||z<1.01||y<6.45||y>6.98||s.lip[i]||s.inside[i])return[]
    const t=clamp((6.975-y)/.38),side=x-(.185+t*(.255-.084*t))
    const w=smooth(1.04,1.23,z)*smooth(6.51,6.65,y)*smooth(6.95,6.84,y)
           *smooth(.155,.225,x)*smooth(.18,.046,Math.abs(side-.014))
    return w>.01?[[i,.68*w]]:[]
   }))
   SI.evenSkin(P,foldNet.of,foldNet.near,foldNet.k,Math.round(30*mature*soften))
   for(const i of foldNet.of){
    const j=i*3,x=R[j],y=R[j+1],t=clamp((6.975-y)/.38)
    const side=Math.abs(x)-(.185+t*(.255-.084*t))
    const pad=.017*mature*laugh*gauss((side-.091)/.078)*smooth(6.51,6.69,y)*smooth(6.95,6.83,y)
             *smooth(.18,.12,Math.abs(side-.014))*smooth(1.04,1.23,R[j+2])
    for(let a=0;a<3;a++)P[j+a]+=pad*(.90*H.front[a]+.39*Math.sign(x)*H.right[a])
   }
  }
  // Let the surface turn smoothly from the front into the throat,
  // especially beyond the middle third of the jaw.
  const sideWeights=s.jawSides??=rollNet.k.map((v,k)=>v*smooth(.135,.41,Math.abs(R[3*rollNet.of[k]])))
  SI.evenSkin(P,rollNet.of,rollNet.near,sideWeights,Math.round(36*mature))
  const rim=mature*clamp((.58+.67*lean)*(1-.63*roundJaw)+(+spec.jaw?.edge_mm||0),0,3.2)*.01
  // At the breastbone each muscle has a narrow head. It spreads
  // as it climbs towards the ear. The two sides can stand out by
  // different amounts, even when the head is facing forward.
  const neck=spec.neck||{}
  // Fat conceals the hollow either side of the windpipe. The
  // sternal heads stay round and separate lower down.
  // At rest the cords hardly show. They stand out in the lean.
  const cord=(.20+1.5*lean+(+neck.tendon_mm||0))*(1+.28*stretch)
  const cords=neck.cords_mm||[],left=clamp(cord+clamp(+cords[0]||0,-3,3),0,5),right=clamp(cord+clamp(+cords[1]||0,-3,3),0,5)
  const axis=clamp(+neck.skew_mm||0,-6,6)*.01
  const ridge=mature*clamp(.61+1.29*lean+.26*cord+clamp(+neck.pipe_mm||0,-3,3),0,4)*.01
  ctx.throatProfile=[mature*.01*left,mature*.01*right,axis,ridge]
  const sides=neck.sides_mm||[]
  // If the wide base of the neck meets a receding throat,
  // round the steep transition along either side. Do this before
  // raising the tendons so their narrower edges are preserved.
  const broad=smooth(.90,1.55,+spec.body?.shapes?.['neck-scale-horiz']||0)
  const rounding=mature*broad*smooth(.12,.24,lift+run)
  if(rounding){
   const slot=s.throatSides??=SI.eyes.net(s,head.flatMap(i=>{
    const j=i*3,u=Math.abs(R[j]),y=R[j+1],z=R[j+2]
    if(u<.045||u>.60||z<.22||z>1.02||y<5.24||y>6.36||s.inside[i])return[]
    const w=smooth(.045,.16,u)*smooth(.60,.42,u)*smooth(.22,.42,z)*smooth(1.02,.76,z)
           *smooth(5.24,5.57,y)*smooth(6.36,6.06,y)
    return w>.01?[[i,.70*w]]:[]
   }))
   SI.evenSkin(P,slot.of,slot.near,slot.k,Math.round(105*rounding))
  }
  const depth=mature*clamp(+spec.neck?.setback_mm||0,-12,12)*.01
  for(const i of within(s,.68,5.24,6.7,-9)){
   const j=i*3,x=R[j],u=Math.abs(x),y=R[j+1],z=R[j+2]
   if(y<5.24||y>6.70||u>.68||s.inside[i]||s.ear[i])continue
   if(sides.length&&y<6.25&&u>.26&&z>-.21&&z<.61){
    // Two shallow changes of contour per side, below the jaw.
    const k=x<0?2:0
    const w=clamp(+sides[k]||0,-1.5,1.5)*gauss((y-5.98)/.154)
           +clamp(+sides[k+1]||0,-1.5,1.5)*gauss((y-5.74)/.161)
    const shape=mature*.01*Math.sign(x)*w*smooth(.26,.46,u)*smooth(.68,.56,u)
                 *smooth(-.21,.085,z)*smooth(.61,.32,z)*smooth(6.25,6.11,y)*smooth(5.31,5.51,y)
    for(let a=0;a<3;a++)P[j+a]+=shape*fig.chest.right[a]
   }
   if(z<.22)continue
   if(y>5.99&&z>.45){
    const t=smooth(.23,.53,u),d=z+1.45*x*x+.14*t-1.383
    const across=smooth(.68,.47,u)*smooth(.45,.76,z)*smooth(5.99,6.14,y)*smooth(6.70,6.50,y)
    const v=y-6.19-.86*x*x
    const roll=rim*across*gauss(v/.140)*(gauss(d/.134)-.48*gauss((d+.21)/.159))
    for(let a=0;a<3;a++)P[j+a]+=roll*(.94*x*H.right[a]-.78*H.up[a]+.20*H.front[a])
   }
   if(y>6.30||z>1.04)continue
   // The two muscles slope up and apart. A shallow furrow on each
   // side of the windpipe gives way to the notch at the breastbone.
   const fade=smooth(5.24,5.51,y)*smooth(6.30,6.08,y)*smooth(.22,.58,z)*smooth(1.04,.80,z)*smooth(.68,.40,u)
   const t=clamp((y-5.32)/.90),mid=axis*smooth(.0,.48,t)*smooth(1.13,.77,t)
   const line=.087+.245*t+.124*t*t,span=.061+.055*t
   const offset=Math.abs(x-mid)-line
   const strength=mature*mix(right,left,smooth(-.065,.065,x-mid))*.01
   const band=gauss(offset/span)-.41*gauss((offset+span*1.12)/span)
              +.26*gauss((offset-.12*t)/(1.46*span))
   const wind=ridge*gauss((x-mid)/.088)*smooth(5.43,5.63,y)*smooth(6.12,5.93,y)
   // In profile the column recedes another 2–5 mm between the jaw
   // and the breastbone. Carry that slope around both sides, so it
   // does not leave a vertical cut behind the muscle.
   const slope=mature*mix(.019,.052,spec.female??.5)*smooth(6.21,5.61,y)*smooth(.106,.021,depth)
   const notch=(.025+.019*lean)*mature*gauss((x-mid)/.133)*gauss((y-5.454)/.106)
   const push=fade*(strength*band+wind-notch-(depth+slope)*smooth(.60,.105,u))
   // The two muscles turn round the sides towards the mastoid.
   const turn=.56*Math.sign(x)*smooth(.11,.40,u)
   for(let a=0;a<3;a++)P[j+a]+=push*front[a]+fade*strength*band*turn*fig.chest.right[a]
  }
 }
 // The lower edge against the neck. Use head axes so turning does
 // not change the angle of the jaw. Travel out and down round the
 // bend without advancing the chin or moving its central point.
 const lowerArc=spec.outline
 if(lowerArc&&(lowerArc.jaw_l_mm||lowerArc.jaw_r_mm)){
  const curve=v=>Array.isArray(v)?[0,1,2].map(k=>clamp(+v[k]||0,-6,6)):null
  const l=curve(lowerArc.jaw_l_mm),r=curve(lowerArc.jaw_r_mm),R=s.of
  for(const i of within(s,.71,5.91,6.96,.41)){
   const j=i*3,x=R[j],u=Math.abs(x),y=R[j+1],z=R[j+2],p=x<0?r:l
   if(!p||y<5.91||y>6.96||u>.71||z<.41||s.ear[i]||s.lip[i]||s.inside[i])continue
   const h=y-6.186-.97*x*x,d=z+1.67*x*x
   const band=smooth(.99,1.34,d)*smooth(.41,.70,z)*smooth(-.23,-.025,h)*smooth(.39,.115,h)
   const w=band*smooth(.015,.274,u)*smooth(.71,.55,u)*smooth(6.96,6.73,y)
   if(!w)continue
   const a=smooth(.14,.46,u),b=smooth(.30,.60,u)
   const delta=.01*w*(p[0]*(1-a)+p[1]*(a-b)+p[2]*b)
   const side=.89+.09*smooth(.27,.56,u),down=.45-.18*smooth(.35,.61,u)
   for(let c=0;c<3;c++)P[j+c]+=delta*(side*Math.sign(x)*H.right[c]-down*H.up[c])
  }
 }
 lowerProfile(ctx,s)
 // The jaw and the pad under it are soft. Place the cartilage
 // after smoothing them so its short upper edge stays distinct.
 const thyroid=(spec.body?.shapes??spec.shapes)?.['neck-larynx']
 const down=spec.neck?.larynx_down_mm
 const natural=thyroid==null?2.45*mature*(1-(spec.female??.5))*(.5+.7*lean):0
 const out=spec.neck?.larynx_out_mm??natural
 const raised=spec.neck?.larynx_mm,apple=clamp(thyroid||0)
 if(down||out||(raised&&apple)){
  const R=s.of,front=fig.chest.front
  const tip=fig.near([0,6.15,1.20]).at,chin=tip[1]
  // At rest measure from the chin. As the jaw swings away from
  // or down against the throat the cartilage stays on the windpipe.
  const gap=clamp(down||26,12,55)*.01
  const bed=fig.near([0,5.86,.70]).at[1]-.06*bowed-.5*(gap-.12)
  const pivot=SI.figure.turned(fig.seat,fig.seat.neck,1)
  const reach=dot(sub(tip,pivot),H.front)
  const level=chin-gap+Math.sin(pitch)*reach
  const height=down||out?mix(level,bed,stretch+bowed):
   Math.min(chin-.135,fig.near([0,5.80,.70]).at[1]+clamp(raised,-15,42)*.01)
  const size=spec.neck?.larynx_out_mm!=null||out?clamp(out,0,14)*.01:.101*apple
  for(const i of within(s,.36,5.24,6.2,.45)){
   const j=i*3,x=R[j],y=R[j+1],z=R[j+2]
   if(y<5.24||y>6.20||z<.45||z>1.08||Math.abs(x)>.36)continue
   const dy=P[j+1]-height,w=smooth(.45,.66,z)*smooth(1.08,.88,z)*smooth(6.20,6.14,y)*smooth(5.24,5.46,y)
   // Short upper face of the thyroid cartilage and a longer
   // descent into the windpipe.
   // The two plates meet in a shield. The flanks sweep
   // back and a shallow step above it separates the hyoid.
   const breadth=.089+.025*stretch+.034*smooth(.0,-.091,dy)
   const crest=gauss(x/breadth)*gauss(dy/(dy>0?.057:.116))
   const lip=gauss(x/.135)*gauss((dy-.086)/.047)
   const v=size*w*(1+.85*stretch*lean*(1-smooth(.04,.09,size)))*(crest-.21*lip)
   for(let c=0;c<3;c++)P[j+c]+=v*front[c]
  }
 }
 // Carry the bridge into the inner socket on the finished head.
 // Keep the ridge, eyelid margins and the wing of the nose fixed.
 if(SI.born?.grows(spec)){
  const R=s.of,net=s.bridgeNet??=SI.eyes.net(s,head.flatMap(i=>{
   const x=Math.abs(R[3*i]),y=R[3*i+1],z=R[3*i+2]
   if(y<6.58||y>7.52||x>.67||z<.81||s.inside[i]||s.lip[i])return[]
   const near=smooth(.008,.088,x)*smooth(.295,.153,x)*smooth(7.045,7.23,y)*smooth(7.52,7.35,y)
   const lid=smooth(.093,.155,x)*smooth(.108,.025,Math.abs(y-7.278))
   // Carry the cheek into the side of the nose below the inner
   // lid. The lower eyelid pad and the cheek turn inward together
   // here. Their join otherwise pinches into a vertical groove.
   const cheek=smooth(.67,.406,x)*smooth(7.23,7.10,y)
     *smooth(6.58,6.86,y)*smooth(.119,.188,x+.59*Math.min(0,y-7.02))
   const w=Math.max(near*(1-lid)*smooth(1.1,1.3,z),cheek*smooth(.81,1.18,z))
   return w>.002?[[i,.72*w]]:[]
  }))
  // The deepest part of the hollow is next to the eye. Carry
  // a little of the cheek pad up to the bridge on its inner side.
  const depth=['r','l'].map(side=>.034*(1+clamp(+(spec.nose?.[side]?.socketFill??spec.nose?.socketFill)||0,-1,1)))
  for(const i of net.of){
   const j=i*3,x=Math.abs(R[j]),y=R[j+1]
   const low=smooth(7.25,7.15,y)
   const w=gauss((y-7.242)/.123)*gauss((x-.119-.058*low)/.078)
   const pad=depth[R[j]>0?1:0]*w*smooth(.01,.064,x)*smooth(.154+.097*low,.104+.061*low,x)*smooth(7.06,7.17,y)*smooth(7.48,7.39,y)*smooth(1.13,1.3,R[j+2])
   for(let c=0;c<3;c++)P[j+c]+=pad*H.front[c]
  }
  SI.evenSkin(P,net.of,net.near,net.k,52)
 }
 gatherCheek(ctx,s)
 lowerPlanes(ctx,s)
 // 3. Folds.
 {
  // Without individual settings the skin gathers in one to three folds.
  // Share the centre and slope of each bend with the camera.
  const neck=spec.neck||{},roll=ctx.rnd('neck folds'),start=13+10*roll(),step=10+7*roll()
  const at=[start,start+step,start+step+10+8*roll()]
  const sites=neck.folds_mm??[at[0],roll()<.78?at[1]:0,roll()<.40?at[2]:0]
  ctx.throatFolds=Array.from({length:3},(_,i)=>.01*clamp(+sites[i]||0,0,75))
  ctx.throatSlope=clamp(+(neck.fold_slope??((roll()-.5)*.11))||0,-.12,.12)
 }
 const work=SI.skinwork,uv=s.uv2,press=()=>{const{broad,fine,told}=lines(ctx,s,q);work?.relief(ctx,s,q,broad,fine);const rise=new Float64Array(s.N);for(const i of head){const f=broad.at(uv[i*2],uv[i*2+1]);if(f)rise[i]=f*(1-s.inside[i])*(1-s.hole[i])}return{broad,fine,rise,told,fold:Float32Array.from(rise)}},{broad,fine,fold,told,rise=fold}=ctx.folds?.()||press();work?.move(ctx,s);for(const i of head){const f=rise[i];if(!f)continue;P[i*3]+=Nn[i*3]*f;P[i*3+1]+=Nn[i*3+1]*f;P[i*3+2]+=Nn[i*3+2]*f}SI.ears?.carve?.(ctx,s,P);
 /* back, and beside the corners inwards: there a thin cheek lies closest to it. In an open mouth no further than a thin cheek needs, or it stands in the opening */{const need=mix(1,Math.max(q.late,q.lean),smooth(.02,.10,SI.lipsApart?.(spec)||0));for(let k=0;k<s.hollow.length;k+=2)for(let a=0;a<3;a++)P[s.hollow[k]*3+a]-=H.front[a]*.16*s.hollow[k+1];for(let k=0;k<s.wall.length;k+=2)for(let a=0;a<3;a++)P[s.wall[k]*3+a]+=H.right[a]*.06*need*s.wall[k+1]-H.front[a]*.07*Math.abs(s.wall[k+1])}
 SI.pierced?.flesh?.(ctx,s)/* discs in the lips, bones in the nose: the flesh gives way (wear-world-piercings.js) */
 SI.eyes.mould(ctx,s,q,E)/* the plate of the upper lid, the fold above it, both lids round the ball */
 // The skin always lies outside the ball of the eye.
 s.lids.forEach((l,k)=>{const{e,gaze,iris}=E[k];for(const i of l.guard){const v=[P[i*3]-e.c[0],P[i*3+1]-e.c[1],P[i*3+2]-e.c[2]],d=len(v);if(d>e.r*1.2)continue;const lim=e.r*(SI.eyes.dome(Math.acos(clamp(dot(v,gaze)/d,-1,1)),iris)+.070);if(d<lim)for(let a=0;a<3;a++)P[i*3+a]=e.c[a]+v[a]*(lim/d)}if(E[k].byHand)SI.eyes.clear(ctx,s,E[k]);else{SI.eyes.wrap(ctx,s,E[k]);SI.eyes.settle(ctx,s,E[k])}})
 // On a young face carry the round cheek into the bridge
 // under the eye, stopping short of the eyelid itself.
 if(ctx.age<13){
  const R=s.of,round=s.youngBridge??=SI.eyes.net(s,head.flatMap(i=>{
   const x=Math.abs(R[3*i]),y=R[3*i+1],z=R[3*i+2]
   if(y<6.94||y>7.5||x>.56||z<1.04||s.inside[i])return[]
   const root=smooth(.15,.06,x)*smooth(.21,.08,Math.abs(y-7.29))
   const cheek=smooth(.56,.36,x)*smooth(7.211,7.162,y)*smooth(6.94,7.07,y)*smooth(.075,.16,x)
   const w=Math.max(root,cheek)*smooth(1.04,1.22,z)
   return w>.002?[[i,.67*w]]:[]
  }))
  const child=smooth(13,5,ctx.age)
  SI.evenSkin(P,round.of,round.near,round.k,Math.round(115*child))
  // Fill the shallow hollow as the cheek joins the lower lid.
  for(const i of round.of){
   const j=3*i,x=Math.abs(R[j]),y=R[j+1]
   const pad=.009*child*gauss((y-7.122-.47*(x-.3)**2)/.068)*gauss((x-.3)/.157)
    *smooth(7.21,7.17,y)*smooth(.08,.16,x)*smooth(.55,.45,x)*smooth(1.05,1.26,R[j+2])
   for(let c=0;c<3;c++)P[j+c]+=pad*H.front[c]
  }
 }
 fig.n=normals(P,fig.idx)
 {const at=SI.faceparts.seat(fig);ctx.face={eyes:E,at:SI.pierced?.seat?.(ctx,at)||at,lines:told}};ctx.face.brows=spec.brows?.shaved||q.brow.under/* a full coat lies over them: then no hair stands out of it */?[]:browPlan(ctx,s,q)
 // Hand the shape to the skin mesh, and where each of its points lies on the figure.
 // A carried head hands back the finished skin. Start with its cut
 // before adding the small triangles under the rim again.
 if(ctx.earCut&&skin.rest.length>skin.p.length)Object.assign(skin,ctx.earCut)
 const sp=skin.p,sn=skin.n,fn=fig.n,{of,su}=onFigure(s,skin.rest),M=of.length;for(let i=0,o=0;i<M;i++,o+=3){const k=of[i]*3;if(k<0)continue;sp[o]=P[k];sp[o+1]=P[k+1];sp[o+2]=P[k+2];sn[o]=fn[k];sn[o+1]=fn[k+1];sn[o+2]=fn[k+2]}
 skin.uv=su;ctx.relief={broad,fine,fold,of,told};SI.ears?.dense?.(ctx,skin);SI.pierced?.open?.(ctx,skin,ctx.relief.of)},
// {at,n} on the front of the finished face for a point x,y of the standard head.
seat:fig=>{const s=standard(fig);return(x,y)=>{const f=s.find(x,y);if(!f)return null;const mixed=A=>[0,1,2].map(k=>A[f[0]+k]*f[3]+A[f[1]+k]*f[4]+A[f[2]+k]*f[5]);return{at:mixed(fig.p),n:unit(mixed(fig.n))}}},
tint(ctx,skin){const{fig,spec}=ctx,s=standard(fig),q=ctx.traits,N3=ctx.noise3,head=s.head,work=SI.skinwork,{broad,fine,fold,of}=ctx.relief,plan=ctx.face.brows,E=ctx.lids=SI.eyes.again(spec,ctx.face.eyes)
 // 4. Colour of every point, as a change of the base colour.
 const ajar=smooth(0,.12,SI.mouthOpen?.(spec)||0)/* an open mouth is wet red inside, not a dark line */,c=new Float32Array(s.N*3).fill(1),R=fig.rest,base=linear(spec.skin?.col||'#d8a98e'),man=!ctx.female&&ctx.age>16,girl=ctx.female||ctx.child,lipBlood=clamp((ctx.child?.94:ctx.female?1.02:.94)*mix(1,.84,q.late)*(1-.20*q.wind)*(1+.35*(spec.lipTone||0))*(spec.lips?.gloss!=null?1:1-.7*SI.rubbed(spec)/* fat and ochre lie on the lips too unless they have their own finish */),.2,1.4),allLip=spec.lips?.col?linear(spec.lips.col).map((v,i)=>v/base[i]):null,small=allLip?clamp(spec.lips.small||0):0,paintLip=small?null:allLip,pa=spec.lips?.amount??.8,b=q.brow,ne=q.browCol.map((v,i)=>clamp(v/base[i],.12,1)),shade=q.stubble&&SI.beardShadow?.(ctx),bs=shade?0:q.stubble*(1-.80*clamp(spec.beard?.grey??spec.hair?.grey??0))*.82
 // What the loop must know of every point of the standard head never changes: it is packed once.
 if(!s.known){const L=head.length,known=[s.cheek,s.nose,s.ear,s.chin,s.fore,s.temple,s.socket,s.lid,s.rim,s.tear,s.neck,s.beard,s.vermilion,s.low,s.seam,s.inside,s.hole],m=new Float32Array(L*20),w=new Float64Array(L);head.forEach((i,k)=>{for(let c=0;c<3;c++)m[k*20+c]=R[i*3+c];known.forEach((a,c)=>{m[k*20+3+c]=a[i]});w[k]=Math.sin(R[i*3]*4)});s.known=[m,w,Int32Array.from(head)]}
 complexion(...s.known,fold,N3,Float64Array.of(q.wind,q.late,q.ruddy,q.old,q.lean,q.formed,bs,mix(.60,1,smooth(.35,.03,q.beardCol[1])),lipBlood,ajar,ctx.child?1:0,girl?1:0,q.hatline?1:0,paintLip?1:0,...(paintLip||[1,1,1]),pa),c)
 /* Only the standard beard is baked into the shared head. A regional
    shadow belongs to this sitter and follows the density of each part. */
 const roots=shade?new Float32Array(s.N):null
 if(roots){
  // A day's growth is short, but its roots show through at once: the
  // shade rises fast with the first stubble and then levels off.
  const k=(1-(1-clamp(q.stubble))**2.6)*mix(.60,1,smooth(.35,.03,q.beardCol[1]))*mix(.85,1,smooth(.6,3,spec.beard.mm??2.5))
  for(const i of head){
   const o=i*3,x=R[o],y=R[o+1],z=R[o+2]
   if(y<5.7||y>7.3||z<.35||s.inside[i]||s.lip[i]>.4)continue
   const d=roots[i]=shade([x,y,z])
   // The blue-grey of the roots lies under the skin. It shows most
   // on the chin where the hair grows close and the skin is stretched.
   const chin=smooth(6.52,6.36,y)*smooth(1.10,1.39,z)*smooth(.46,.22,Math.abs(x))
   const t=d*k*mix(.84,1.17,chin)
   c[o]*=1-.58*t;c[o+1]*=1-.385*t;c[o+2]*=1-.34*t
  }
 }
 dusky(s,q,c);SI.eyes.quiet(s,q,E,c,base);roll(s,q,c,allLip?pa:0);/* On dark skin the lips are not redder than the face but darker, the upper one most; the lower is warmer where it turns in, and a paler line runs along their border. */{const dk=smooth(.24,.07,.2126*base[0]+.7152*base[1]+.0722*base[2])*(allLip?1-pa:1);if(dk>.02)for(const i of s.lipSkin??=[...head].filter(i=>s.vermilion[i]>.04)){const v=s.vermilion[i],l=dk*smooth(.35,.85,v),e=1+.13*dk*smooth(.04,.22,v)*smooth(.60,.30,v),w=s.low[i],o=i*3;c[o]*=e*mix(1,mix(.90,1.10,w),l);c[o+1]*=e*mix(1,mix(.96,1.22,w),l);c[o+2]*=e*mix(1,mix(1.04,1.34,w),l)}}
 /* A mouth painted smaller than it is (lips.small): red in the middle only, the corners gone under the powder. */if(small)for(const i of s.lipSkin??=[...head].filter(i=>s.vermilion[i]>.04)){const x=Math.abs(R[i*3]),w=.015*s.low[i],k=smooth(mix(.29,.150,small)+w,mix(.23,.085,small)+w,x),a=s.vermilion[i]*pa,o=i*3;for(let q=0;q<3;q++)c[o+q]=mix(mix(c[o+q],1,a*.6*(1-k)),allLip[q],a*k)}
 work?.colour(ctx,s,q,c);if(!E[0].byHand)SI.eyes.dye(ctx,s,q,E,c,base)
 // 5. Hand it to the skin mesh.
 const M=of.length,sc=new Float32Array(M*3).fill(1);for(let i=0;i<M;i++){const k=of[i];if(k>=0)for(let q=0;q<3;q++)sc[i*3+q]=c[k*3+q]}
 // Whoever is dressed has shoulders and arms on this same skin. Below the face's
 // own colours they take the tone of the trunk, or the neck's ends in a line there.
 if(SI.chest){const at=skin.rest,low=[];for(let o=0;o<M*3;o+=3)if(at[o+1]<LOW)low.push(o);const q=new Float32Array(low.length*3);low.forEach((o,i)=>{for(let k=0;k<3;k++)q[i*3+k]=at[o+k]});const t=SI.chest.tone(ctx,q);low.forEach((o,i)=>{for(let k=0;k<3;k++)sc[o+k]=t[i*3+k]})}
 // The thickness of the lids is more of the same skin.
 const rim=SI.eyes.rims(ctx,s,q,E,f=>[0,1,2].map(k=>c[f[0]+k]*f[3]+c[f[1]+k]*f[4]+c[f[2]+k]*f[5]),base),more=(a,b)=>{const o=new a.constructor(a.length+b.length);o.set(a);o.set(b,a.length);return o};skin.idx=more(skin.idx,rim.idx.map(i=>i+M));for(const k of['p','n','rest'])skin[k]=more(skin[k],rim[k]);
 const lit=skin.c=more(sc,rim.c),dim=q.ground;for(let i=0;i<lit.length;i++)lit[i]/=dim;skin.uv=more(skin.uv,rim.uv);Object.assign(skin.mat,{map:SI.sketch?null:paint(ctx,s,q,fine,plan,broad,roots),tile:[1,1],bump:SI.sketch?null:bumpOf(fine,.0075),depth:.015,shine:mix(.42,.30,q.late)+.12*q.wind,rough:.52});work?.finish(ctx,q,skin.mat)},
/* The colour as it was, on a form that has only moved a little (carry.js). like: the finished skin of then; nothing but the edges of the lids is laid again. False when it does not fit. */
same(ctx,skin,like){const E=ctx.lids=SI.eyes.again(ctx.spec,ctx.face.eyes),one=[1,1,1],M=skin.p.length,rim=SI.eyes.rims(ctx,standard(ctx.fig),ctx.traits,E,()=>one,one);if(M+rim.p.length!==like.p.length)return false;for(const k of['p','n']){const o=new Float32Array(like.p.length);o.set(skin[k]);o.set(rim[k],M);skin[k]=o}for(const k of['idx','uv','rest','c','mat'])skin[k]=like[k];return true},
eyes(ctx){const s=standard(ctx.fig),q=ctx.traits,work=SI.skinwork,plan=ctx.face.brows,E=ctx.gaze=SI.eyes.again(ctx.spec,ctx.lids,true),balls=SI.eyes.balls(ctx,E),hairs=SI.eyes.lashes(ctx,q,E);ctx.eyesDone=true;return{meshes:[...balls,...(SI.mouthInside?.(ctx,s)||[])],strands:[hairs.length?strands(hairs,6,5,10):null,work?work.brow(ctx,s,browHairs(ctx,q,plan)):browHairs(ctx,q,plan)].filter(Boolean)}}
}
SI.face=(ctx,skin)=>{const f=SI.faceparts;f.traits(ctx);f.form(ctx,skin);f.tint(ctx,skin);const o=f.eyes(ctx);f.done(ctx);return o}
// What others find in ctx.face when all is made.
SI.faceparts.done=ctx=>{if(ctx.gaze)ctx.face={...ctx.face,traits:ctx.traits,eyes:ctx.gaze};delete ctx.relief}
}
