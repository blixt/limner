/* Wrapped heads of the world: head_turban, head_wrap, head_drape. Everything here is one length of cloth and the way it is put on.

   HOW IT WORKS
   Winding (turbans, wraps, the veil of the desert). First a plain body is made on the head: a lying roll with an edge on the brow, a widest place and a top (`block`).
   Round that body goes a long band, turn after turn (`class Winding`). A map keeps how thick the cloth already lies at every spot, and each new stretch rests on what was wound before it.
   So turns cross, press on each other and end under each other because they were wound that way. The folds run along the band (`runs`: great folds that are gathered and let go, and fine creases;
   `steps`: layers folded beforehand, with a crisp edge), and the weave runs with it, so that a stripe follows the winding.
   Laying over (drapes). The cloth is a net, planned on the standard head and moved to the sitter (`sit`). The great folds are laid in by hand, then the net falls for a moment on everything that is worn (`fall`
   from wear-caps.js), is made fine and takes its small creases (`draped`). Over a comb or a tall cap it is first drawn tight, as a membrane.
   Between arm and chest a cloth does not sink in: it hangs from what caps.mantle makes of the sitter, cleaned of false spots beside open sleeves (`clean`).

   head_turban  form round|loose|tight|bulbous|flat_wide|ribbed|tall_cone|peaked. width_cm and height_cm: when not given 26x13, 29x14, 20x8, 33x21, 32x9, 22x8, 21x26, 22x13 in that order, children less.
                wraps 6 6 5 6 9 6 9 4 turns. brow_gap_cm 2.5 (peaked 2). cap none|flat|cone|ribbed|baton|embroidered with cap_h_cm 2.5 9 5 15 3.5; its cloth is lining or trim. tail none|back|shoulder|front with
                tail_cm 45 38 36. chin_wrap none|under_chin|lower_face. jewel none|brooch|aigrette|plume, in metal (col2 is the stone). trim: the band across a flat_wide turban; lining: the under-cloth of a peaked one.
   head_wrap    form fan|tall_round|close|front_knot|side_knot|two_points|back_knot. height x width in cm when not given: 17x33, 19x24, 4x18, 7x19, 7x20, 10.5x20, 3x18. stiff .8 for the fan, .55 tall_round,
                .35 else; above .6 the folds are pressed layers with a crisp edge. folds 7 for the fan, else 5. brow_gap_cm 2.5. ear covered|half|free: half for fan and back_knot, else covered. end up|down (fan): the flat end stands up behind like a wing, or is turned down over the side of the head.
                two_points wider than 21 cm becomes the broad bow of black ribbon of the Sorbs and of the Black Forest and Alsace.
   head_drape   form open|two_ends_front|triangular|over_shoulder (laid on, hair may show) or wrapped_close|pinned (closed under the chin; wrapped_close goes round a second time and is pinned at the temple).
                brow_gap_cm 4 for open, 2.5 for the other laid ones, 2 for the closed. fall shoulder|chest|long. sheer 0..1 is drawn in four steps (0 .25 .5 .75). border_cm: 1 with a trim, 6 for a lace edging, 9 over a comb.
                under_band_cm: a close band of linen under it. over_tall none|cap|comb|bun. cord none|agal|circlet|band; with a cord, trim is the cloth of the cord. lower_face none|cloth|sheer.
                A cloth named after a lace edging (bobbin-lace, point-lace ...) becomes a dotted net bordered with that lace: that is a mantilla.
   Square kerchiefs and shawls (cloths with `square`) show their middle when they are wound and their border along the face and the hem when they are laid.

   WITH OTHER PIECES
   Caps, kerchiefs and jewelled bands are put on first: a low cap is wound over, a tall one stands out of the turban, and a drape goes over whatever is there. Brimmed hats, cones and hoods are put on afterwards: under
   them the cloth is pressed to the head (`press`). Beads and ruffs under a drape are felt by it (`beads`).
   Hair under wound cloth is covered (`hides`). Hair is made after the clothes and would fall over a drape, so once it is there, what bulges out a little is pressed in under the cloth and what hangs far outside ends at it (`tuck`, through ctx.inHair);
   under clear cloth and lace the hair is pressed flat but stays to be seen. */
{
const {add,sub,mul,dot,cross,unit,len,lerp,clamp,mix,smooth}=SI
const PI=Math.PI,TAU=2*PI,{Sheet,pleats,fit,seat,onHead,blockAt,covers,hang,wrap,tails,mantle,fall,dome,scarfFinish}=SI.caps
const rad=v=>v*PI/180
// A smooth line through [az, value] pairs. One-sided pairs (0..180) are the same left and right; pairs that run from -180 to 180 may differ.
const around=pairs=>{const two=pairs[0][0]<0,f=SI.curve(pairs),T=[...Array(361).keys()].map(i=>f(i/360));return az=>{const a=two?az:Math.min(179.999,Math.abs(az));let i=0;while(i<359&&T[i+1][0]<=a)i++;const u=clamp((a-T[i][0])/((T[i+1][0]-T[i][0])||1));return mix(T[i][1],T[i+1][1],u)}}
const wrapDeg=d=>((d+180)%360+360)%360-180
/* ------------------------------------------------------------------ the body on which a cloth is wound */
/* A lying roll round the head: from its edge on the brow out to its widest place, over the top and in to the crown. az runs from -180 to 180, 0 is the face.
   edge(az) height of the lower edge on the standard head; side, front, back: how far it stands off the head; high: how high its top lies; share: where between edge and top it is widest;
   hole: radius of the opening at the top; boxy 1 cone .. 2 round .. 3 square; lean: how far the top lies back. */
function block(ctx,{edge,side,front,back,high,share=.42,tilt=0,hole=.3,dip=.12,boxy=2,lean=.08,lift=.045,R=64,under=32,bare=false,snug=false}){const F=fit(ctx),D=F.D,A=48,cols=[],lenOf=(p,n)=>{let s=0;for(let i=1;i<Math.min(n,p.length);i++)s+=len(sub(p[i],p[i-1]));return s};let rims=0,whole=0
 for(let j=0;j<A;j++){const az=j/A*360-180,a=rad(az),c=Math.cos(a),s=Math.sin(a),e0=edge(az),/* over the top of an ear the cloth stands off */E=onHead(D,az,e0,lift+.10*smooth(7.38,7.14,e0)*smooth(28,10,Math.abs(Math.abs(az)-93))),rE=Math.hypot(E[0],E[2]-.55),yT=high+tilt*c,yB=mix(E[1],yT,share),q=onHead(D,az,Math.min(yB,8.1),lift),rH=Math.hypot(q[0],q[2]-.55),off=side*s*s+(c>0?front:back)*c*c,rB=Math.max(rE+.02,rH+off),pts=[],u0=rad(under)
  const put=(r,y)=>pts.push([s*r,y,.55+c*r-lean*smooth(E[1],yT,y)])
  for(let i=0;i<7;i++){const q=u0+(PI/2-u0)*i/6,k0=Math.sin(u0),c0=Math.cos(u0);put(rE+(rB-rE)*(Math.sin(q)-k0)/(1-k0),yB-(yB-E[1])*Math.cos(q)/c0)}
  for(let i=1;i<=10;i++){const q=i/10*PI/2;put(hole+(rB-hole)*Math.pow(Math.max(0,Math.cos(q)),2/boxy),yB+(yT-yB)*Math.pow(Math.sin(q),2/boxy))}
  rims+=lenOf(pts,17)/A;/* all sides meet in one point also when the top lies aslant */put(hole*.72,high+tilt*c*.72-dip*.55);put(hole*.36,high+tilt*c*.36-dip*.92);put(.012,high-dip);whole+=lenOf(pts,99)/A;cols.push(SI.resample(pts,26))}
 const rest=[...Array(26).keys()].map(i=>cols.map(c=>c[i])),world=seat(bare?SI.aside(ctx,{solid:ctx.bare,parts:{}}):ctx,rest,{gap:.02,soft:1,closed:true}),m=Sheet.from(world,rest,R,181,{closed:true});m.about=ctx.skullCentre;if(snug){m.clear(ctx.solid,.060);m.soften(5,.6);m.clear(ctx.solid,.040);m.soften(2,.5)}m.k=F.size;m.rim=rims/whole/* how far up the sheet its highest ring lies */;m.normals();return m}
/* ------------------------------------------------------------------ winding */
/* The cloth is one long band. It is laid on the body turn after turn; every stretch rests on what was wound before it, so that turns cross, press on each other and end under each other as they do in life.
   H is the thickness of everything wound so far, over the grid of the body. */
class Winding{
 constructor(ctx,body){this.ctx=ctx;this.b=body;this.R=body.R;this.A=body.C-1;this.k=body.k;this.H=new Float32Array(this.R*this.A);this.n=body.n||body.normals();const C=body.C,p=body.p;this.L=[...Array(this.A).keys()].map(j=>{let s=0;for(let i=1;i<this.R;i++){const a=((i-1)*C+j)*3,c=(i*C+j)*3;s+=Math.hypot(p[a]-p[c],p[a+1]-p[c+1],p[a+2]-p[c+2])}return s})}
 // How high the middle of a band must lie so that its lower edge just hides the edge of the body.
 foot(deg,half,over=.03){return(half-over)*this.k/this.L[Math.round((wrapDeg(deg)+180)/360*this.A)%this.A]}
 h(x,y){const{A,R,H}=this;x=((x%A)+A)%A;y=clamp(y,0,R-1.001);const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,i2=(i+1)%A;return mix(mix(H[j*A+i],H[j*A+i2],u),mix(H[(j+1)*A+i],H[(j+1)*A+i2],u),v)}
 // The place at column x, row y of the body and h dm off it. Rows below 0 go on behind the edge.
 at(x,y,h){const{A,R,b,n}=this,C=b.C,p=b.p;x=((x%A)+A)%A;const yy=clamp(y,0,R-1.001),i=Math.floor(x),j=Math.floor(yy),u=x-i,v=yy-j,o=[0,0,0],m=[0,0,0],k=(j*C+i)*3,w=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v],q=[k,k+3,k+C*3,k+C*3+3];for(let c=0;c<3;c++){for(let z=0;z<4;z++){o[c]+=p[q[z]+c]*w[z];m[c]+=n[q[z]+c]*w[z]}if(y<0)o[c]+=(p[k+c]-p[k+C*3+c])*-y}return add(o,m,h)}
 /* from, to in degrees along the way (0, 360, 720 lie over the brow, + goes to the sitter's left); mid(deg) the middle of the band, 0 the edge on the brow .. 1 the top; half(deg) half its width in dm;
    high its thickness in dm; shape(v) its cross-section and fold(v,deg) the folds in it, v -1 lower edge .. 1 upper edge; sink(deg) presses it down where it is tucked in. */
 lay({from,to,mid,half,high=.12,shape=v=>Math.sqrt(Math.max(0,1-Math.abs(v)**2.6)),fold=()=>0,sink=()=>0,lag=150,rows=21,step=2,soft=3}){const{R,A,k}=this,b=this.b,C=Math.round((to-from)/step)+1,N=C*rows,X=new Float32Array(N),Y=new Float32Array(N),raw=new Float32Array(N),base=new Float32Array(N),top=new Float32Array(N),V=[...Array(rows).keys()].map(i=>{const q=clamp((i-1)/(rows-3),0,1)*2-1,v=Math.sign(q)*(1-Math.pow(1-Math.abs(q),1.35))*.97;return i===0||i===rows-1?v*.955:v}),lagC=Math.round(lag/step),hi=typeof high==='function'?high:()=>high
  const d3=(a,c)=>Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2]),H=this.H
  const stamp=c=>{for(let r=0;r<rows;r++){const o=c*rows+r,h=top[o],y=Y[o];if(y<-1||y>R)continue;const x=((X[o]%A)+A)%A,i=Math.floor(x),j=clamp(Math.floor(y),0,R-2),i2=(i+1)%A;for(const q of[j*A+i,j*A+i2,(j+1)*A+i,(j+1)*A+i2])if(h>H[q])H[q]=h}}
  const cell=step*A/360;for(let c=0;c<C;c++){const deg=from+c*step,x=(deg+180)/360*A,y=mid(deg)*(R-1),q=this.at(x,y,0),du=d3(this.at(x+1,y,0),q)||.01,y2=y>R-2?y-1:y+1,dv=d3(this.at(x,y2,0),q)||.01,tx=du,ty=(mid(deg+4)-mid(deg-4))*(R-1)*dv*(360/A)/8,l=Math.hypot(tx,ty)||1,ex=-ty/l,ey=tx/l,w=half(deg)*k
   for(let r=0;r<rows;r++){const o=c*rows+r,v=V[r];X[o]=x+clamp(v*w*ex/du,-14,14);Y[o]=clamp(y+v*w*ey/dv,-3,R+2)/* where the rows of the block lie close together the edge would shoot out of it */}}
  // where the band turns sharply its inner edge would run back over itself: there the edge is drawn together
  for(let n=0;n<40;n++){let bad=0;for(let r=0;r<rows;r++)for(let c=1;c<C-1;c++){const o=c*rows+r;if(X[o+rows]-X[o-rows]>cell*.9)continue;bad++;X[o]=(X[o-rows]+X[o+rows])/2;Y[o]=(Y[o-rows]+Y[o+rows])/2;for(const q of[o-rows,o+rows])if(q>=rows&&q<N-rows){X[q]=X[q]*.5+(X[q-rows]+X[q+rows])*.25;Y[q]=Y[q]*.5+(Y[q-rows]+Y[q+rows])*.25}}if(!bad)break}
  for(let c=0;c<C;c++){if(c>=lagC)stamp(c-lagC);const deg=from+c*step;for(let r=0;r<rows;r++){const o=c*rows+r,v=V[r],xx=X[o],yy=Y[o];let s=0,W=0,m=0;for(let a=-2;a<=2;a++)for(let e=Math.abs(a)-2;e<=2-Math.abs(a);e++){const g=this.h(xx+a*1.6,yy+e*1.3),z=1-.12*(a*a+e*e);s+=g*z;W+=z;if(g>m)m=g}raw[o]=this.h(xx,yy);base[o]=mix(s/W,m,.55*(1-Math.abs(v)**6));top[o]=Math.max(raw[o],base[o]+sink(deg))+hi(deg)*k*shape(v)*(.45+.55*smooth(0,R*.10,yy))}}
  for(let c=Math.max(0,C-lagC);c<C;c++)stamp(c)
  // the edges run in a clean line over what lies under them
  for(const r of[0,1,rows-2,rows-1])for(let n=0;n<8;n++){let last=raw[r];for(let c=1;c<C-1;c++){const o=c*rows+r,v=raw[o];raw[o]=v*.5+(last+raw[o+rows])*.25;last=v}}
  let B=base;for(let n=0;n<soft;n++){const o=B.slice();for(let c=0;c<C;c++)for(let r=0;r<rows;r++){const i=c*rows+r,a=B[Math.max(0,c-1)*rows+r],d=B[Math.min(C-1,c+1)*rows+r],u=B[c*rows+Math.max(0,r-1)],z=B[c*rows+Math.min(rows-1,r+1)];o[i]=B[i]*.3+(a+d)*.22+(u+z)*.13}B=o}
  const m=new Sheet(rows,C,false);m.about=b.about
  for(let c=0;c<C;c++){const deg=from+c*step;for(let r=0;r<rows;r++){const i=c*rows+r,v=V[r],e=1-Math.abs(v)**8,s=sink(deg),h=r===0||r===rows-1?raw[i]-.035*k+Math.min(0,s*1.5):Math.max(raw[i]+.004+Math.min(0,s*1.5),B[i]+s)+(hi(deg)*shape(v)*(.45+.55*smooth(0,R*.10,Y[i]))+fold(v,deg)*e)*k,p=this.at(X[i],Y[i],h),o=(r*C+c)*3;m.p[o]=p[0];m.p[o+1]=p[1];m.p[o+2]=p[2]}}
  for(let c=0;c<C;c++)m.S[c]=c/(C-1);for(let r=0;r<rows;r++)m.T[r]=r/(rows-1)
  // the weave runs along the band, so that a stripe follows the winding instead of climbing over every fold
  const uv=new Float32Array(N*2),mr=rows>>1;let run=0;for(let c=0;c<C;c++){if(c){const a=(mr*C+c)*3,e=a-3;run+=Math.hypot(m.p[a]-m.p[e],m.p[a+1]-m.p[e+1],m.p[a+2]-m.p[e+2])}const w=half(from+c*step)*k*1.15;for(let r=0;r<rows;r++){uv[(r*C+c)*2]=V[r]*w;uv[(r*C+c)*2+1]=run}}m.uv=uv
  m.normals();return m}
}
/* Folds that run along a band: n great ones, drawn together and let go again on the way, and the fine creases of thin cloth pulled tight: long ridges that branch and run into each other. */
function runs(ctx,name,n,deep,{twist=0,crease=.03,drift=.16}={}){const a=[0,1,2].map(i=>pleats(ctx.rnd(name+i),n,{uneven:.55,low:.25,sharp:.8})),N=ctx.noise3,s=ctx.rnd(name)()*60,ridge=q=>{const u=1-Math.abs(2*q-1);return u*u}
 return(v,deg)=>{const q=deg/100,w=smooth(.35,.65,N(q*.9+s,1.5,2.5)),z=smooth(.35,.65,N(q*.7+s,7.5,2.5)),d=drift*(N(q*1.1+s,v*.8+4,9.5)-.5)*2;let x=(v+1)/2;x=twist?((x*.5+twist*deg/360+d*.3)%1+1)%1:clamp(x+d);const A=mix(mix(a[0](x),a[1](x),w),a[2](x),z),g=(twist?x*2:x+d)*n;return deep*(A-.45)+(crease?crease*(ridge(N(g*1.1+s,q*1.6,s))+.55*ridge(N(g*2.3+s,q*2.6,s+7))-.55):0)}}
const pick=(ctx,ask,names,o={})=>{const X=SI.loomKit?.X,has=n=>!X||X[n],name=ask?.name||names.find(has)||names[names.length-1],{col,col2,...rest}=o;/* a cloth asked for by name brings its own colours */return ctx.fabric(name,{...(ask?.name&&!ask.col?rest:o),...ask})}
const solid=m=>m.kind==='lace'?m:{...m,sheer:0,shadow:true}
/* Square cloths (checked and flowered kerchiefs, shawls) are kept as one quarter, hem and border first. Wound or laid in folds we see their middle; where `edge` is given the border runs along that edge. */
const spread=(m,mat,edge=false)=>{if(!mat.square)return m;const h=mat.square/2,q=mat.tile[0]/h,fold=(v,a)=>{const P=2*(h-a);v=((v%P)+P)%P;return h-.006-(v>h-a?P-v:v)*.985};for(let i=0;i<m.uv.length;i+=2){m.uv[i]=fold(m.uv[i],h*.45)*q;const v=Math.abs(m.uv[i+1]);m.uv[i+1]=(edge?(v<h?Math.max(.004,v):fold(v-h,h*.45)):fold(v,h*.45))*q}return m}
const EDGING=/^(point|flemish|bobbin|tulle|machine)-lace$|^lace$/
// Layers folded beforehand, each edge a finger's breadth above the last: steps with a crisp lower edge.
function steps(ctx,name,n,deep){const r=ctx.rnd(name),w=[...Array(n)].map(()=>1+.35*(r()-.5)),sum=w.reduce((a,b)=>a+b,0),e=[0];for(const x of w)e.push(e[e.length-1]+x/sum);const N=ctx.noise3,s=r()*50,h=w.map(()=>.75+.4*r())
 return(v,deg)=>{const x=clamp((v+1)/2+.05*(N(deg/60+s,v*.6,2)-.5));let i=0;while(i<n-1&&x>=e[i+1])i++;const u=(x-e[i])/(e[i+1]-e[i]);return deep*h[i]*(smooth(0,.10,u)*(1-.85*u)-.4)}}
/* ------------------------------------------------------------------ with other head-dress */
/* A cap, a kerchief or a jewelled band is put on first and the cloth goes over it; a brimmed hat, a hood or a cone of bamboo goes on over the cloth. */
const has=(ctx,re)=>(ctx.spec.wear||[]).some(w=>re.test(w.id)),HATS=/^head_(brimmed_hat|cone|hood|helmet|straw)/,CAPS=/^head_(cap_world|flap_cap|soft_cap|smoking_cap|kokoshnik|crown_world)$/
// How far what is worn already stands up over the crown, in dm on the standard head.
const crest=ctx=>{const F=fit(ctx),up=ctx.fig.head.up,a=F.map([0,8.50,.10]);let h=0,wide=0;for(const id in ctx.parts)if(/^head_/.test(id)){const o=ctx.parts[id],L=[Array.isArray(o.solid)&&o.solid.length?o.solid:o.meshes||o].flat(2);for(const m of L)if(m?.p)for(let i=0;i<m.p.length;i+=3){const v=[m.p[i]-a[0],m.p[i+1]-a[1],m.p[i+2]-a[2]],u=dot(v,up);if(u>h&&len(sub(v,mul(up,u)))<1.25*F.size)h=u;if(u>-.75*F.size)wide=Math.max(wide,Math.abs(dot(v,ctx.fig.head.right)))}}return{up:h/F.size,wide:clamp(wide/F.size-.86,0,.9)}}
/* Under a hat, and where a band goes round it, wound cloth is pressed to the head: from lo to hi (heights on the standard head) it lies no more than `most` off the skin. */
function press(ctx,meshes,lo,hi,most){const F=fit(ctx),U=ctx.fig.head.up,a=dot(F.map([0,lo,.55]),U),b=dot(F.map([0,Math.min(hi,8.4),.55]),U)+(hi>8.4?9:0),e=.20*F.size;for(const m of meshes.flat()){const p=m.p;for(let i=0;i<p.length;i+=3){const y=p[i]*U[0]+p[i+1]*U[1]+p[i+2]*U[2],w=smooth(a-e,a+e*.4,y)*smooth(b+e,b-e*.4,y);if(!w)continue;for(let n=0;n<3;n++){const d=ctx.bare.at(p[i],p[i+1],p[i+2]),to=most*(.75+.25*clamp(d/.3));if(d<=to)break;const o=ctx.bare.out(p[i],p[i+1],p[i+2]);for(let c=0;c<3;c++)p[i+c]-=o[c]*(d-to)*w;if(w<1)break}}m.n=null}}
const pressed=(ctx,meshes)=>{if(has(ctx,/^head_(brimmed_hat|cone|helmet|straw)/))press(ctx,meshes,7.80,99,.045);else if(has(ctx,/^head_hood/))press(ctx,meshes,6.45,99,.030);else if(has(ctx,/^head_band/))press(ctx,meshes,7.62,8.15,.045)}
/* Hair is made after the clothes and falls over whatever is worn. What would hang outside this cloth (a plait, a long lock, the bow at its end) is inside it in truth, so it is pressed in or ended there once the hair is made.
   Two maps tell how far out the cloth lies: round the skull, and round the upright through the neck. */
function tuck(ctx,m,open,clear,shut){const F=fit(ctx),A=150,E=75,H=90,c=ctx.skullCentre,O=F.map([0,6.2,.28]),split=F.map([0,6.9,.3])[1],ball=new Float32Array(A*E),post=new Float32Array(A*H),dy=.055*F.size,top=split+.5
 const round=(p,o)=>((Math.atan2(p[0]-o[0],p[2]-o[2])/TAU%1+1)%1)*A,cell=p=>{if(p[1]>split){const v=sub(p,c),l=len(v)||1;return[ball,(Math.asin(clamp(v[1]/l,-1,1))/PI+.5)*(E-1),round(p,c),l]}const j=(top-p[1])/dy;return j<0||j>=H?null:[post,j,round(p,O),Math.hypot(p[0]-O[0],p[2]-O[2])]}
 const each=f=>{for(let i=0;i<m.p.length;i+=3){const q=cell([m.p[i],m.p[i+1],m.p[i+2]]);if(q)f(q[0],Math.floor(q[1])*A+Math.floor(q[2])%A,q[3])}},mean=(G,g)=>{const n=new Uint16Array(G.length),s=new Float32Array(G.length);each((B,k,r)=>{if(B===G&&r>G[k]-.09){n[k]++;s[k]+=r}});for(let k=0;k<G.length;k++)g[k]=n[k]?s[k]/n[k]:0;return g}
 each((G,k,r)=>{if(r>G[k])G[k]=r});ball.set(mean(ball,ball.slice()));post.set(mean(post,post.slice()))
 // near the crown the cells grow narrow and many stay empty: a short gap in a ring is closed from both its ends
 for(let j=0;j<E;j++){const w=Math.cos((j/(E-1)-.5)*PI)*360/A,row=ball.subarray(j*A,j*A+A);let a=row.findIndex(v=>v>0);if(a<0)continue;const first=a;for(let i=first+1;i<=first+A;i++){const v=row[i%A];if(!v)continue;const L=i-a;if(L>1&&L*w<9)for(let z=1;z<L;z++)row[(a+z)%A]=mix(row[a%A],v,z/L);a=i}}
 for(const[G,N]of[[ball,E],[post,H]])for(let n=0;n<2;n++){const g=G.slice();for(let j=0;j<N;j++)for(let i=0;i<A;i++)if(!g[j*A+i]){const a=g[j*A+(i+1)%A],b=g[j*A+(i+A-1)%A],d=j?g[(j-1)*A+i]:0,e=j<N-1?g[(j+1)*A+i]:0;if(a&&b||d&&e)G[j*A+i]=Math.max(a&&b?(a+b)/2:0,d&&e?(d+e)/2:0)}}
 // the four cells round a point, so that a sloping cloth is no staircase
 const out=(x,y,z)=>{const q=cell([x,y,z]);if(!q||open&&y<split&&dot([x-O[0],0,z-O[2]],ctx.fig.chest.front)>.42*q[3])return-9;const[G,J,I,r]=q;if(!G[Math.floor(J)*A+Math.floor(I)%A])return-9;const j0=Math.floor(J-.5),i0=Math.floor(I-.5),v=J-.5-j0,u=I-.5-i0;let s=0,w=0;for(const[a,b,k]of[[0,0,(1-u)*(1-v)],[1,0,u*(1-v)],[0,1,(1-u)*v],[1,1,u*v]]){const j=j0+b;if(j<0||j*A>=G.length)continue;const g=G[j*A+(i0+a+A)%A];if(g){s+=g*k;w+=k}}return w>0?r-s/w:-9}
 // where the cloth lies flat on the shoulders the way out is up: how high it lies there, seen from above
 const T=104,jaw=F.map([0,6.35,.3])[1],flat=new Float32Array(T*T).fill(-99),spot=(x,z)=>{const i=Math.floor((x-O[0])/.07+T/2),j=Math.floor((z-O[2])/.07+T/2);return i<0||j<0||i>=T||j>=T?-1:j*T+i};{const up=m.n||m.normals();for(let i=0;i<m.p.length;i+=3)if(m.p[i+1]<jaw&&up[i+1]>.75){const q=spot(m.p[i],m.p[i+2]);if(q>=0&&m.p[i+1]>flat[q])flat[q]=m.p[i+1]}
  const g=flat.slice();for(let q=T+1;q<T*T-T-1;q++)if(g[q]<-9){const a=[g[q-1],g[q+1],g[q-T],g[q+T]].filter(v=>v>-9);if(a.length>1)flat[q]=a.reduce((x,y)=>x+y)/a.length}}
 const above=(x,y,z)=>{if(y>jaw||open&&dot([x-O[0],0,z-O[2]],ctx.fig.chest.front)>.42*Math.hypot(x-O[0],z-O[2]))return-9;const q=spot(x,z);return q<0||flat[q]<-9?-9:y-flat[q]},low=F.map([0,5.6,.3])[1],off=(x,y,z)=>out(x,y,z)>.004||above(x,y,z)>.004||!open&&y<low/* and nothing of it comes out again below the hem */
 // where a hair must end: far outside; under a closed cloth, below the ears, already shortly before it reaches the cloth, for between two folds that lies deeper than the map knows
 const lost=(x,y,z)=>{const e=out(x,y,z);return y>split?e>1.5:open?e>.4||above(x,y,z)>.5:y<low||e>mix(-.12,.02,smooth(split-.75,split-.35,y))||above(x,y,z)>-.10}
 // what stays, but bulges out in one place, is pressed in under the cloth there
 const room=clear?.03:open?.13:.02,under=(P,o)=>{const x=P[o],y=P[o+1],z=P[o+2],head=y>split;if(shut&&y>split-.25&&out(x,y,z)<-1){/* before the edge of a closed cloth the hair is drawn flat, no tufts beside the face */const d=ctx.bare.at(x,y,z);if(d>.05&&d<.6){const v=ctx.bare.out(x,y,z);for(let n=0;n<3;n++)P[o+n]-=v[n]*(d-.05)*.85}return}
  const fr=[x-O[0],0,z-O[2]],w=open&&!head?smooth(.42,.32,dot(fr,ctx.fig.chest.front)/(len(fr)||1)):1,u=above(x,y,z);if(u>-room&&u<.5)P[o+1]-=(u+room+.02)*w;const e=out(x,y,z);if(e<(head?-.03:-room)||e>(head?1.5:.4))return;const C=head?c:O,v=[x-C[0],head?y-C[1]:0,z-C[2]],l=len(v)||1;let t=(e+(head?.06:room+.02))*w;if(head)t=Math.min(t,Math.max(0,ctx.bare.at(x,y,z)-.010));for(let n=0;n<3;n++)P[o+n]-=v[n]/l*t}
 ;(ctx.inHair??=[]).unshift(got=>{got.strands=(got.strands||[]).map(s=>{const{P,K,col}=s,N=P.length/4/K,keep=[];for(let i=0;i<N;i++){/* a hair ends where it would come out far from the cloth; the rest of it is drawn in to its last good point */let good=-1,first=-1,high=0;for(let k=0;k<K;k+=2){const o=(i*K+k)*4;if(P[o+1]>split&&out(P[o],P[o+1],P[o+2])>.06)high+=2}if(high>K*.2)continue/* a curl that stands up through the cloth on the head goes: bent under, it would be straw */;for(let k=0;k<K;k++){const o=(i*K+k)*4,x=P[o],y=P[o+1],z=P[o+2],bad=lost(x,y,z);if(!bad){if(first<0)first=k;good=k}else if(good>=0){for(let l=k;l<K;l++){const q=(i*K+l)*4;for(let c=0;c<3;c++)P[q+c]=P[(i*K+good)*4+c]}break}}if(first<0)continue;for(let k=0;k<first;k++)for(let c=0;c<3;c++)P[(i*K+k)*4+c]=P[(i*K+first)*4+c];keep.push(i)}const P2=new Float32Array(keep.length*K*4),c2=new Float32Array(keep.length*4);keep.forEach((i,n)=>{P2.set(P.subarray(i*K*4,(i+1)*K*4),n*K*4);if(col)c2.set(col.subarray(i*4,i*4+4),n*4)});for(let i=0;i<P2.length;i+=4)under(P2,i);return{...s,P:P2,col:col?c2:col}}).filter(s=>s.P.length)
  // a bow or a pin goes as a whole, a long body of hair only where it is lost
  if(!open)got.meshes=(got.meshes||[]).flat().filter(q=>{if(!q?.p)return false;let n=0,b=0;const lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];for(let i=0;i<q.p.length;i+=9){n++;if(off(q.p[i],q.p[i+1],q.p[i+2]))b++;for(let c=0;c<3;c++){lo[c]=Math.min(lo[c],q.p[i+c]);hi[c]=Math.max(hi[c],q.p[i+c])}}if(Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])<.9||!q.idx)return b<n*.35;if(!b)return true;const gone=new Uint8Array(q.p.length/3);for(let i=0;i<gone.length;i++)gone[i]=lost(q.p[i*3],q.p[i*3+1],q.p[i*3+2])?1:0;const T=[];for(let i=0;i<q.idx.length;i+=3)if(!(gone[q.idx[i]]||gone[q.idx[i+1]]||gone[q.idx[i+2]]))T.push(q.idx[i],q.idx[i+1],q.idx[i+2]);q.idx=new Uint32Array(T);return T.length>0});for(const q of(got.meshes||[]).flat())if(q?.p)for(let i=0;i<q.p.length;i+=3)under(q.p,i);return null})}
/* ================================================================== TURBAN */
/* What is usual for each way of winding. w, h: width and height in cm; n turns; wide: half the width of the band in dm; amp: how steeply a turn slants (share of the way up); how: 'cross' every turn slants the other
   way and crosses the last over the brow, 'slant' all lie side by side; hi: thickness of a turn; folds: how many and how deep; from, to: where the middle of the first and of the last turn lies (0 brow, 1 top). */
const FORMS={
 round:{w:26,h:13,n:6,wide:.27,amp:.14,how:'cross',hi:.13,folds:5,deep:.050,from:.84,to:.17,side:1,front:.62,back:.85,share:.42,boxy:2.1,hole:.34},
 loose:{w:29,h:14,n:6,wide:.36,amp:.17,how:'cross',hi:.16,folds:5,deep:.085,crease:.050,from:.80,to:.22,side:1,front:.62,back:.9,share:.36,boxy:2.1,hole:.38,wild:1},
 tight:{w:20,h:8,n:5,wide:.30,amp:.11,how:'cross',hi:.075,folds:5,deep:.030,crease:.024,from:.72,to:.20,side:1,front:.7,back:.8,share:.40,boxy:2.1,hole:.34},
 bulbous:{w:33,h:21,n:6,wide:.50,amp:.27,how:'cross',hi:.09,folds:9,deep:.034,crease:.020,from:.76,to:.30,side:1,front:.80,back:.95,share:.56,boxy:2.35,hole:.34,even:1},
 flat_wide:{w:32,h:9,n:9,wide:.17,amp:.05,how:'slant',hi:.12,folds:3,deep:.040,from:.12,to:.86,side:1,front:.55,back:1.05,share:.52,boxy:2.7,hole:.40,twist:2.2,sash:1},
 ribbed:{w:22,h:8,n:6,wide:.16,amp:.012,how:'slant',hi:.11,folds:2,deep:.012,crease:.010,from:.09,to:.80,side:1,front:.9,back:.9,share:.45,boxy:2.6,hole:.50,even:1},
 tall_cone:{w:21,h:26,n:9,wide:.26,amp:.05,how:'slant',hi:.12,folds:3,deep:.040,from:.10,to:.93,side:1,front:.8,back:.9,share:.16,boxy:1.32,hole:.12,twist:.5},
 peaked:{w:22,h:13,n:4,wide:.44,amp:0,how:'peak',hi:.075,folds:7,deep:.055,from:.5,to:.5,side:1,front:.95,back:.85,share:.46,boxy:2.0,hole:.22,even:1,step:1}}
SI.wear.head_turban=(ctx,o)=>{/* the ways of winding at one court or in one land: wear-hats-turbans.js */if(SI.turbanWays?.[o.form])return SI.turbanWays[o.form](ctx,o);const F=fit(ctx),k=F.size,D=F.D,form=FORMS[o.form]?o.form:'round',f=FORMS[form],H=ctx.fig.head,r=ctx.rnd('turban'),N=ctx.noise3,young=ctx.child?.86:1,W=(o.width_cm??f.w*mix(1,young,.6))*.1,T=(o.height_cm??f.h*young)*.1,G=(o.brow_gap_cm??(form==='peaked'?2:2.5))*.1,n=clamp(Math.round(o.wraps??f.n),1,16),hand=r()<.65?1:-1,meshes=[],strands=[]
 const own=has(ctx,CAPS)?crest(ctx).up:0,put=own>.50/* a cap that is on already is the cap of this turban: a tall one stands out of it, a low one is wound over */,cap=own<.04&&o.cap&&o.cap!=='none'?(o.cap==='boss'?'flat':o.cap):null,mat=solid(pick(ctx,o.cloth,['cotton-plain','lawn'],{col:'#e9e3d4'})),lay=(m,e)=>spread(m.mesh(mat,e),mat),band=!cap&&o.trim&&!/felt/.test(o.trim.name||'')?o.trim:null,capH=(o.cap_h_cm||{flat:2.5,cone:9,ribbed:5,baton:15,embroidered:3.5}[cap]||0)*.1
 // the lower edge: over the brow, above or over the tops of the ears, low behind
 const y0=7.5+G+.05,edge=form==='peaked'?around([[0,y0],[25,y0-.03],[48,mix(y0,7.35,.55)],[68,7.08],[88,6.86],[110,6.80],[145,6.72],[180,6.70]]):form==='ribbed'||form==='flat_wide'?around([[0,y0],[28,y0-.02],[55,mix(y0,7.50,.35)],[80,7.44],[105,7.36],[140,7.20],[180,7.14]]):around([[0,y0],[28,y0-.03],[55,mix(y0,7.42,.45)],[80,7.36],[105,7.24],[140,7.06],[180,7.0]])
 const side=Math.max(own>.04?.20:.05,(W/2-.80)*.92-f.hi*.6),hole=put?.50:cap?{flat:.52,cone:.46,ribbed:.54,baton:.40,embroidered:.58}[cap]*mix(1,1.25,clamp((W-2.4)/1.4)):f.hole,high=put?clamp(y0+T-f.hi*.7,8.40,8.50+own-.30):Math.max(cap?8.42:own>.04?8.56+own:8.56,y0+T-f.hi*.7)
 const b=block(ctx,{edge,side:side*f.side,front:side*f.front,back:side*f.back,high,share:f.share,tilt:form==='peaked'?.10:form==='flat_wide'?.10:.04,hole,dip:.10,bare:put,snug:own>.04&&!put,boxy:f.boxy,lean:form==='flat_wide'?.16:form==='tall_cone'?.10:.07}),w=new Winding(ctx,b)
 // the way of the band
 const J=[...Array(n+2)].map(()=>r()-.5),wild=f.wild?1:.45,from=-180,to=360*n-180-(f.how==='slant'?0:24),turn=deg=>clamp((deg+180)/360,0,n-.001),per=(A,deg)=>{const t=turn(deg),i=Math.floor(t),u=t-i;return u<.14&&i>0?mix(A[i-1],A[i],.5+.5*smooth(0,.14,u)):u>.86&&i<n-1?mix(A[i],A[i+1],.5*smooth(.86,1,u)):A[i]}
 const amps=J.map((q,i)=>(f.how==='cross'&&i%2?-1:1)*hand*f.amp*(1+.5*q*wild*2)),narrow=f.how==='slant'?clamp(f.n/n,.55,1.7):clamp(Math.sqrt(f.n/n),.7,1.35),wide=f.wide*narrow
 let mid,half
 if(f.how==='peak'){// each turn starts low behind one ear, climbs over the temple to the middle of the front and goes on over the crown; the next comes from the other side and crosses it there
  const way=SI.curve([[.33],[.27],[.235],[.27],[.41],[.66],[.78],[.60],[.33]]),wd=SI.curve([[.44],[.54],[.60],[.48],[.34],[.38],[.42],[.44],[.44]]),x=deg=>{const t=turn(deg),i=Math.floor(t);return clamp(((i%2?-1:1)*hand*(t-i-.5)*2+1)/2)}
  mid=deg=>way(x(deg))[0]+(turn(deg)-n+1)*-.012;half=deg=>wd(x(deg))[0]*wide/.44}
 else{const lin=deg=>mix(f.from,f.to,clamp((deg+180-(f.how==='slant'?0:180))/Math.max(1,360*(n-1)+(f.how==='slant'?360:0)))),s=r()*40
  half=deg=>wide*(1+.10*Math.abs(Math.sin(rad(deg)))+(N(deg/95+s,3,4)-.5)*(f.wild?.6:f.even?.12:.3))
  mid=deg=>{const q=lin(deg)+per(J,deg)*(f.how==='cross'?.05:.0)*wild+per(amps,deg)*Math.sin(rad(deg))+(f.wild?.05*(N(deg/70+s,8,4)-.5):0),m=w.foot(deg,half(deg));return q>m+.08?q:m+.08*Math.exp((q-m-.08)/.08)}}
 const nf=f.folds,fold=f.step?steps(ctx,'turban',nf,f.deep,hand):runs(ctx,'turban',nf,f.deep,{twist:f.twist||0,crease:f.crease??.034,drift:f.even?.06:.18})
 const cloth=w.lay({from,to,mid,half,high:f.hi,fold,step:n>8?3:2,shape:f.step?(v=>Math.pow(Math.max(0,1-Math.abs(v)**6),.5)*mix(1,.6,(v+1)/2)):undefined,rows:f.step?43:Math.min(45,9+nf*6),sink:deg=>-f.hi*.9*smooth(from+30,from,deg)-f.hi*1.1*smooth(to-(f.how==='slant'?40:26),to,deg)})
 if(f.how==='peak'){const c0=66,C2=181-2*c0,R2=Math.round(b.R*.62),q=new Sheet(R2,C2,false),nn=b.n;for(let i=0;i<R2;i++)for(let j=0;j<C2;j++)for(let c=0;c<3;c++)q.p[(i*C2+j)*3+c]=b.p[(i*b.C+j+c0)*3+c]+nn[(i*b.C+j+c0)*3+c]*.010*k*Math.sin(Math.PI*clamp(j/(C2-1)))**.3;q.about=b.about;meshes.push(q.mesh(solid(pick(ctx,o.lining||band||(cap?o.cloth:null),['cotton-plain','lawn'],{col:'#2b2a30'})),{first:{r:.012*k,deep:.10}}))}
 meshes.push(lay(b,{first:{r:.010*k,deep:.10}}),lay(cloth))
 // a band drawn over the whole, from low in front to high behind: the sarband of Mughal and Rajput turbans
 if(f.sash){const sm=band?solid(pick(ctx,band,['satin'],{})):mat,s=w.lay({from:-180,to:180,mid:deg=>.50-hand*.36*Math.sin(rad(deg))+.04*Math.cos(rad(deg)),half:()=>.24,high:.05,fold:runs(ctx,'sash',4,.022,{crease:.012,drift:.05}),rows:17,sink:deg=>-.05*smooth(150,180,Math.abs(deg))});meshes.push(spread(s.mesh(sm),sm))}
 if(cap)meshes.push(...crownCap(ctx,b,cap,capH,f.hi+.10,hole,pick(ctx,cap==='embroidered'?o.lining:o.lining||o.trim,cap==='embroidered'?['felt-applique','velvet']:['felt'],{col:cap==='cone'?'#8a6a2c':cap==='embroidered'?o.trim?.col||'#6d2a33':o.trim?.col||'#7d2622'}),k))
 hides(ctx,b)
 // what hangs from it, passes under the chin, or is pinned on
 const chin=o.chin_wrap&&o.chin_wrap!=='none'?o.chin_wrap:null;if(chin==='under_chin')meshes.push(spread(chinBand(ctx,mat,k),mat));if(chin==='lower_face'){const v=faceWrap(ctx,mat);meshes.push(...v.meshes.map(m=>spread(m,mat)))}
 const tail=o.tail&&o.tail!=='none'?o.tail:null;if(tail){const c={solid:clean(ctx).clone(),height:ctx.height};SI.wearOn(c,b.mesh(mat));const az=hand*({back:158,shoulder:122,front:74}[tail]),x=(az+180)/2,y=(tail==='front'?.16:.22)*b.R,at=w.at(x,y,w.h(x,y)*.7),out=unit(sub(w.at(x,y,1),w.at(x,y,0))),L=(o.tail_cm||{back:45,shoulder:38,front:36}[tail])*.1*k,far=SI.aside(ctx,{solid:c.solid}),wd=clamp(.42+L*.22,.50,1.15)*k
  const hung=hang(far,{at,dir:add(mul(out,.8),[0,-1,0],.6),len:L,wide:wd,neck:.34*k,tip:1,folds:4,deep:.07*k,name:'turbantail',lean:tail==='front'?-hand*.06:hand*.10,face:tail==='back'?mul(ctx.fig.chest.front,-1):tail==='shoulder'?unit(add(mul(ctx.fig.chest.right,hand*.8),ctx.fig.chest.front,.75)):null,open:.35,stiff:.72,C:49});loosen(ctx,hung,k);meshes.push(lay(hung,{last:{r:.008*k,deep:.03}}))}
 if(o.jewel&&o.jewel!=='none'){const j=jewel(ctx,w,o,o.jewel,hand,k,f.how==='peak'?.60:form==='tall_cone'?.30:form==='flat_wide'?.46:.40,form==='tall_cone');meshes.push(...j.meshes);strands.push(...j.strands)}
 pressed(ctx,meshes);return{meshes,strands,solid:[meshes[f.how==='peak'?1:0]]}}
/* Rows of points from ribs drawn on one half of the head, front to back (or from the middle line outwards), mirrored so that the cloth runs on smoothly over the middle.
   ringed: closed round the head, cols columns with the face in the middle and the seam at the nape; halves: an open sheet with per columns between two ribs. */
const mirrored=(ribs,rows)=>{const flip=r=>r.map(q=>[-q[0],q[1],q[2]]),L=ribs.map(r=>SI.resample(r,rows));return[...L.slice(1).reverse().map(flip),...L]}
function ringed(ribs,rows,cols){const all=mirrored(ribs,rows).slice(1),n=all.length,m=ribs.length-1,out=[];/* the nape is one rib, not two */for(let i=0;i<rows;i++){const f=SI.curve(all.map(l=>l[i]),true),line=[];for(let j=0;j<cols;j++){const t=((j/cols*n-1)/n%1+1)%1;line.push(f(t))}out.push(line)}return out}
function halves(ribs,rows,per){return spreadRibs(mirrored(ribs,rows),rows,per)}
function spreadRibs(ribs,rows,per){const all=ribs.map(r=>r.length===rows?r:SI.resample(r,rows)),n=all.length,out=[];for(let i=0;i<rows;i++){const f=SI.curve(all.map(l=>l[i]));out.push([...Array((n-1)*per+1).keys()].map(j=>f(j/((n-1)*per))))}return out}
/* A turn of the cloth passed under the chin, from one side of the turban to the other. */
function chinBand(ctx,mat,k){const N=ctx.noise3,s0=ctx.rnd('chinband')()*40,rest=halves([
  [[0,6.27,1.53],[0,6.14,1.46],[0,6.02,1.24],[0,5.88,1.08],[0,5.74,1.06]],[[.26,6.33,1.45],[.27,6.18,1.36],[.27,6.05,1.14],[.28,5.90,1.0],[.30,5.74,1.0]],[[.50,6.60,1.19],[.50,6.42,1.10],[.48,6.22,.97],[.49,6.0,.84],[.55,5.82,.82]],
  [[.75,7.06,.98],[.70,6.72,.84],[.62,6.38,.66],[.60,6.10,.55],[.66,5.90,.50]],[[.85,7.50,.86],[.84,7.08,.60],[.76,6.66,.38],[.68,6.26,.27],[.70,6.0,.20]],[[.84,7.90,.72],[.88,7.50,.42],[.82,7.0,.16],[.72,6.5,.04],[.70,6.18,-.02]]],11,3),
 m=Sheet.from(seat(ctx,rest,{gap:.03,soft:2}),rest,46,181),run=runs(ctx,'chin',4,.055,{crease:.026,drift:.12});m.carve((s,t,q)=>.05*Math.sqrt(Math.max(0,1-(t*2-1)**4))+run(t*2-1,(s-.5)*220)*smooth(0,.08,t)*smooth(1,.92,t),k);m.clear(ctx.solid,.02);m.about=fit(ctx).map([0,6.6,.4]);covers(ctx,[m.mesh(mat)],{reach:.35});return m.mesh(mat,{first:{r:.012*k,deep:.06},last:{r:.012*k,deep:.06}})}
/* The veil of the desert: the same cloth wound over nose, mouth and throat, its lower turns hanging in soft loops on the breast. */
function faceWrap(ctx,mat,{turns=3,sheer=false}={}){const F=fit(ctx),k=F.size,N=ctx.noise3,s0=ctx.rnd('facewrap')()*40,rest=ringed([
  [[0,5.22,1.42],[0,5.50,1.40],[0,5.80,1.52],[0,6.12,1.68],[0,6.48,1.76],[0,6.80,1.84],[0,7.03,1.72]],[[.36,5.24,1.30],[.36,5.52,1.26],[.36,5.80,1.34],[.35,6.12,1.45],[.34,6.48,1.56],[.33,6.80,1.56],[.33,7.00,1.47]],
  [[.74,5.34,1.02],[.68,5.56,.98],[.64,5.80,.98],[.63,6.12,1.05],[.65,6.48,1.12],[.68,6.82,1.16],[.68,7.08,1.10]],[[1.05,5.52,.56],[.92,5.68,.54],[.82,5.86,.54],[.80,6.14,.60],[.85,6.52,.66],[.90,6.92,.72],[.91,7.28,.74]],
  [[1.06,5.62,-.02],[.92,5.76,-.02],[.80,5.92,.02],[.78,6.20,.04],[.84,6.56,.08],[.92,6.96,.14],[.94,7.36,.18]],[[.62,5.60,-.56],[.56,5.78,-.44],[.50,5.98,-.34],[.50,6.26,-.32],[.56,6.60,-.34],[.62,7.0,-.36],[.62,7.36,-.34]],
  [[0,5.60,-.72],[0,5.80,-.56],[0,6.0,-.46],[0,6.28,-.44],[0,6.62,-.48],[0,7.0,-.56],[0,7.36,-.58]]],15,48)
 const b=Sheet.from(seat(ctx,rest,{gap:.03,soft:2,closed:true,near:.12}),rest,56,181,{closed:true});b.k=k;b.about=F.map([0,6.4,.45]);b.normals();const w=new Winding(ctx,b),n=turns,s=ctx.rnd('fw')()<.5?1:-1
 const cloth=w.lay({from:-180,to:360*n-190,rows:35,high:.07,mid:deg=>{const t=(deg+180)/360,a=wrapDeg(deg),f=Math.exp(-((a/62)**2)),u=clamp(t/(n-.4));return mix(.77,.24,u)-f*.09*u+s*.05*Math.sin(rad(a))*(Math.floor(t)%2?1:-1)},half:deg=>.46+.06*(N(deg/80+s0,2,3)-.5),fold:runs(ctx,'fwrap',5,.060,{crease:.034}),sink:deg=>-.07*smooth(-150,-180,deg)-.08*smooth(360*n-220,360*n-190,deg)})
 hides(ctx,b,.3);return{meshes:[b.mesh(mat,{first:{r:.010*k,deep:.04},last:{r:.012*k,deep:.06}}),cloth.mesh(mat)]}}
// Folds of a hanging end that are not ruled with a comb: some die out, some lean, and the hem is not cut to a line.
const loosen=(ctx,m,k,deep=.05)=>{const f=runs(ctx,'loosen',3,deep,{crease:.03,drift:.3}),N=ctx.noise3,s=ctx.rnd('loosen')()*30;m.carve((u,t)=>f(u*2-1,t*170)*smooth(0,.12,t)*smooth(0,.06,u)*smooth(1,.94,u),k);const{R,C,p}=m;for(let j=0;j<C;j++){const d=.05*k*(N(j/C*2.2+s,1,1)-.5)*2+.03*k*(j/C-.5);for(let i=Math.round(R*.6);i<R;i++)p[(i*C+j)*3+1]+=d*smooth(R*.6,R-1,i)}m.uv=null;return m}
/* A jewel on the front of the turban: a stone in a collet with pearls round it; the aigrette sets a tuft of heron's feathers in it, the plume one large bending feather. */
function jewel(ctx,w,o,kind,hand,k,high,steep=false){const metal=pick(ctx,o.metal,['gold','brass'],{col:'#c69a3f'}),stone={kind:'glass',col:SI.linear(o.metal?.col2||'#7a1424'),shine:1,rough:.12,id:46},pearl={kind:'horn',col:SI.linear('#e9e2d2'),shine:.8,rough:.3,id:47},az=-hand*(kind==='brooch'?6:12),x=(az+180)/2,y=high*w.R,p=w.at(x,y,w.h(x,y)+.03*k),n=unit(sub(w.at(x,y,1),w.at(x,y,0))),meshes=[],strands=[],up=unit(sub(ctx.fig.head.up,mul(n,dot(ctx.fig.head.up,n)))),ri=cross(up,n),R=(kind==='brooch'?.17:.13)*k
 meshes.push(SI.button(add(p,n,-.02*k),n,R*1.12,.30,metal),SI.button(add(p,n,.015*k),n,R*.62,.55,stone));for(let i=0;i<14;i++){const a=i/14*TAU;meshes.push(SI.button(add(add(add(p,ri,Math.cos(a)*R),up,Math.sin(a)*R),n,.008*k),n,.030*k,.9,pearl))}
 // a drop below it
 meshes.push(SI.button(add(add(p,up,-R*1.55),n,.0),n,.045*k,1,stone))
 if(kind!=='brooch'){const r=ctx.rnd('plume'),K=14,lean=-hand*.25,base=add(p,up,R*.8),tuft=kind==='aigrette',M=tuft?260:900,P=new Float32Array(M*K*4),col=new Float32Array(M*4),ink=SI.linear(o.trim?.col&&!o.cap?o.trim.col:tuft?'#d9d6cd':'#22201f'),L=(tuft?1.05:1.5)*k,bk=mul(ctx.fig.head.front,-1)
  const spine=t=>add(add(add(base,up,L*(tuft?t:Math.sin(t*2.1)/1.05*.80)),steep?n:bk,L*(steep?.25*t:tuft?.18*t*t:.50*t*t)),ri,L*lean*(tuft?.4*t:t*t))
  for(let i=0;i<M;i++){const t0=tuft?0:.10+.86*Math.pow(i/M,.8),sd=i%2?1:-1,sp=(r()-.5)*2,sq=(r()-.5),len=tuft?.72+.28*r():(.10+.34*Math.sin(PI*clamp(t0*.95)))*(.8+.4*r());for(let q=0;q<K;q++){const t=q/(K-1);let c;if(tuft){c=add(add(spine(t*len),ri,L*sp*.20*t*t+.02*k*sp),n,L*sq*.16*t*t+.015*k*sq);c[1]-=L*.08*t*t*t*Math.abs(sp)}else{const c0=spine(t0),T=unit(sub(spine(t0+.02),c0)),S=unit(cross(T,n));c=add(add(add(c0,S,sd*len*t*k*(1-.25*t)),T,len*k*.55*t),n,sq*.10*k*t);c[1]-=.22*k*len*t*t}const z=(i*K+q)*4;P[z]=c[0];P[z+1]=c[1];P[z+2]=c[2];P[z+3]=(tuft?.0045:.0060)*k*(1-.6*t)}const v=.75+.5*r();col.set([ink[0]*v,ink[1]*v,ink[2]*v,.5],i*4)}
  strands.push({P,K,col,mat:{kind:'hair',id:48}});meshes.push(SI.tube([...Array(9).keys()].map(i=>spine(i/8*(tuft?.22:.95))),t=>(tuft?.022:.014)*k*(1-.6*t),{sides:7,mat:tuft?metal:{kind:'horn',col:ink,shine:.3,rough:.5,id:48}}))}
 return{meshes:meshes.map(m=>facing(m,add(p,n,-.6))),strands}}
/* The cap in the opening: rows of rings standing on the crown. */
function crownCap(ctx,b,kind,shown,over,hole,mat,k){if(kind==='boss')kind='flat';const h=shown+over;const H=ctx.fig.head,R=b.R,c=[0,0,0],ring=Math.round(R*.90);for(let j=0;j<180;j++){const p=b.at(ring,j);for(let q=0;q<3;q++)c[q]+=p[q]/180}
 const up=unit(add(H.up,H.front,-.10)),fr=unit(sub(H.front,mul(up,dot(H.front,up)))),ri=cross(up,fr),r0=(hole+.015)*k,hh=h*k,sunk=.16*k,base=add(c,up,-sunk),gores=kind==='ribbed'?16:kind==='baton'?12:0
 const prof={flat:t=>t<.5?[1-.06*t,t/.5*.93]:[.97*Math.cos((t-.5)/.5*PI/2)**.45,.93+.07*Math.sin((t-.5)/.5*PI/2)],cone:t=>[Math.pow(1-t,.80)*.97+.03*Math.cos(t*PI/2),t],ribbed:t=>[Math.cos(t*PI/2)**.62*(1+.05*Math.sin(t*PI)),Math.sin(t*PI/2)**.9],baton:t=>[Math.cos(t*PI/2)**.7,Math.sin(t*PI/2)*((over+.14)/h)],embroidered:t=>[Math.cos(t*PI/2)**.60,Math.sin(t*PI/2)]}[kind],rows=[],RR=40,CC=145
 for(let i=0;i<RR;i++){const t=i/(RR-1),[x,y]=prof(t),line=[];for(let j=0;j<CC-1;j++){const a=j/(CC-1)*TAU,g=gores?.055*(Math.abs(Math.sin(a*gores/2))**.6-.6)*smooth(0,.25,x)*smooth(0,.1,1-t+.0):0,q=r0*(x+g*(x>.02?1:0));line.push(add(add(add(base,up,y*hh+(i?sunk:0)),fr,-Math.cos(a)*q),ri,-Math.sin(a)*q))}rows.push(line)}
 const m=SI.grid(rows,{closed:true,mat}),out=[facing(m,add(base,up,.1))]
 if(kind==='baton'){const at=add(base,up,sunk+(over+.10)*k),n=30,P=[...Array(n).keys()].map(i=>add(add(at,up,i/(n-1)*(shown*k)),fr,-.10*shown*k*(i/(n-1))**2));/* stiff felt as thick as two fingers, broad at the foot, round at the top */out.push(SI.tube(P,t=>(mix(.170,.120,t)+.16*Math.exp(-t*13))*Math.sqrt(Math.max(.01,1-Math.max(0,(t-.92)/.08)**2))*k,{sides:24,mat}))}
 return out}
// Hair under a wound cloth is gone wherever the cloth goes round it, however far the cloth stands off the head.
const hides=(ctx,b,by=.45)=>{const n=b.n||b.normals(),p=[...b.p.map((v,i)=>v+n[i]*by*b.k)];if(ctx.female&&ctx.age>=14){/* a grown woman's hair is drawn up under the cloth at the temples; else only a few long threads would hang there */const C=b.C;for(let j=0;j<C;j++)if(Math.abs(j/(C-1)*360-180)<130)for(const d of Math.abs(j/(C-1)*360-180)<100?[.08,.16,.24,.32,.40]:[.08,.16,.24])p.push(b.p[j*3],b.p[j*3+1]-d*b.k,b.p[j*3+2])}covers(ctx,[{p}],{reach:9,ease:.02})}
// Triangles outwards, seen from a point inside.
const facing=(m,c)=>{const n=SI.meshNormals(m);let s=0;for(let i=0;i<m.p.length;i+=3)s+=(m.p[i]-c[0])*n[i]+(m.p[i+1]-c[1])*n[i+1]+(m.p[i+2]-c[2])*n[i+2];if(s<0){const x=m.idx;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t}m.n=null}return m}
SI.wear.head_turban.layer=(o,ctx)=>has(ctx,HATS)?79:82
/* ================================================================== HEAD WRAP */
/* A stiff or soft end of cloth that stands away from a knot or a fold: at where it leaves, dir the way it goes, across the way it is broad. It opens from neck to wide over len, with folds running out from the knot. */
function wing(ctx,{at,dir,across,len:L,neck=.12,wide,folds=3,deep=.05,droop=.3,curl=.1,name='wing',slant=0,k=1,cut=0}){const r=ctx.rnd(name),R=29,C=33,m=new Sheet(R,C,false),d=unit(dir),a=unit(sub(across,mul(d,dot(across,d)))),n=cross(a,d),run=pleats(r,folds,{uneven:.5,low:.45,sharp:.85}),ph=r()*6
 for(let i=0;i<R;i++){const t=i/(R-1),w=mix(neck,wide,Math.pow(smooth(0,1,t*.62+.0)/smooth(0,1,.62),.9)),c=add(add(add(at,d,L*t),[0,-1,0],droop*L*t*t),n,curl*L*Math.sin(t*2.2));m.T[i]=t;for(let j=0;j<C;j++){const u=j/(C-1)*2-1,o=(i*C+j)*3,fan=slant*u*L*t*.5+cut*(1-u*u)*L*t*-.12,q=add(add(add(c,a,u*w*.5),d,fan),n,deep*(1.25-.75*t)*(run(j/(C-1))-.4)*Math.min(1,.3+t*3)+.05*L*Math.sin(t*3+ph+u*1.6)*t);m.S[j]=j/(C-1);m.p[o]=q[0];m.p[o+1]=q[1];m.p[o+2]=q[2]}}
 m.about=add(at,n,-3);m.normals();return m}
// A knot lying on the wound cloth: its middle and three directions, z off the head.
const seatOn=(ctx,w,az,t,off,k)=>{const x=(wrapDeg(az)+180)/2,y=t*w.R,p=w.at(x,y,w.h(x,y)+off*k),Z=unit(sub(w.at(x,y,1),w.at(x,y,0))),up=ctx.fig.head.up,Y=unit(sub(up,mul(Z,dot(up,Z)))),X=cross(Y,Z);return{K:p,X,Y,Z}}
SI.wear.head_wrap=(ctx,o)=>{const F=fit(ctx),k=F.size,form=o.form||'fan',r=ctx.rnd('headwrap'),N=ctx.noise3,hand=r()<.6?1:-1,def={fan:[17,33],tall_round:[19,24],close:[4,18],front_knot:[7,19],side_knot:[7,20],two_points:[10.5,20],back_knot:[3,18]}[form]||[12,24],T=(o.height_cm??def[0])*.1,W0=(o.width_cm??def[1])*.1,W=form==='two_points'?Math.min(W0,2.05):W0,wideP=form==='two_points'?smooth(2.1,3.4,W0):0,stiff=clamp(o.stiff??(form==='fan'?.8:form==='tall_round'?.55:.35)),nf=Math.round(clamp(o.folds??(form==='fan'?7:5),1,14)),G=(o.brow_gap_cm??2.5)*.1,ear=o.ear||(form==='fan'||form==='back_knot'?'half':'covered'),meshes=[],strands=[]
 const mat=solid(pick(ctx,o.cloth,form==='fan'?['strip-weave','damask']:['cotton-plain','shirting'],{col:form==='fan'?'#5d2747':'#8c3f2c'})),y0=7.5+G+.02,low={covered:6.98,half:7.16,free:7.40}[ear]
 const edge=around([[0,y0],[26,y0-.02],[48,mix(y0,low,.22)],[66,mix(y0,low,.56)],[82,mix(y0,low,.86)],[98,low],[120,Math.min(low,7.0)-.02],[150,6.84],[180,6.80]]),deep=mix(.040,.060,stiff)
 const big=form==='fan'||form==='tall_round',side=Math.max(.05,(W/2-.80)*.92-(big?.10:.08)),high=Math.max(big?8.62:8.54,y0+T-(form==='two_points'?T-.75:form.includes('knot')?Math.min(.35,T*.4):0)-(big?.08:0))
 const b=block(ctx,form==='fan'?{edge,side,front:Math.max(.12,side*.62),back:side*.35,high:high-.24,share:.70,tilt:.34,hole:Math.max(.46,W*.30),dip:.40,boxy:2.6,lean:.20,under:16,R:84}:form==='tall_round'?{edge,side,front:Math.max(.12,side*.9),back:side*.95,high,share:.62,tilt:.05,hole:.24,dip:.10,boxy:2.5,lean:.24,under:22,R:72}:{edge,side,front:side*.7,back:side*1.1,high,share:.42,tilt:.02,hole:.22,dip:.03,boxy:2.1,lean:.08,under:26}),w=new Winding(ctx,b)
 const soft=(name,n,d=deep)=>runs(ctx,name,n,d*1.1,{crease:mix(.034,.016,stiff),drift:mix(.18,.08,stiff)}),crisp=(name,n,d=deep)=>steps(ctx,name,n,d),folds=(name,n,d)=>stiff>.6?crisp(name,n,d):soft(name,n,d),put=l=>meshes.push(spread(l.mesh(mat),mat)),L=az=>w.L[Math.round((wrapDeg(az)+180)/2)%180]/k,draw=f=>(v,d)=>f(v,d)*mix(.5,1.35,smooth(15,95,Math.abs(wrapDeg(d)))),line=pairs=>around(hand>0?pairs:pairs.map(([a,v])=>[-a,v]).reverse())
 let hub=null
 if(form==='fan'){/* the broad first turn is pleated in the hand: the pleats start close together over one ear and open like a fan over the brow to the other side, their upper edge standing free */
  const rim=b.rim,m1=line([[-180,.44],[-135,.48],[-90,.52],[-45,.52],[0,.51],[45,.46],[80,.36],[115,.34],[180,.44]]),h1=line([[-180,.40],[-135,.46],[-90,.50],[-45,.51],[0,.50],[45,.46],[80,.34],[115,.30],[180,.36]])
  put(w.lay({from:-180,to:180,rows:9+nf*6,mid:d=>m1(wrapDeg(d))*rim,half:d=>h1(wrapDeg(d))*L(d)*rim,high:.06,fold:crisp('gele1',nf,deep*1.35),sink:d=>-.05*smooth(150,180,Math.abs(d))}))
  // the second comes back over it from the other side: a narrower band low on the brow, its end drawn up behind
  const m2=line([[-180,.60],[-120,.34],[-85,.20],[-40,.19],[0,.24],[40,.40],[75,.62],[110,.74],[180,.70]]),h2=line([[-180,.30],[-120,.28],[-85,.24],[-40,.24],[0,.25],[40,.31],[75,.40],[110,.44],[180,.36]]);const n2=Math.max(2,Math.round(nf*.5))
  put(w.lay({from:-176,to:176,rows:9+n2*6,mid:d=>Math.max(m2(d)*rim,w.foot(d,h2(d),.02)),half:h2,high:.07,fold:crisp('gele2',n2,deep*1.1),sink:d=>-.07*smooth(140,176,Math.abs(d))}))
  // the end of the cloth stands out behind like a wing
  const low=o.end==='down'/* the flat end turned down over the side of the head */,q=seatOn(ctx,w,hand*(low?84:112),(low?.74:.80)*b.rim,low?-.04:-.16,k),e=wing(ctx,low?{at:q.K,dir:add(add(mul(ctx.fig.head.right,hand*.40),ctx.fig.head.up,-.80),ctx.fig.head.front,.06),across:add(add(mul(ctx.fig.head.right,hand*.70),ctx.fig.head.up,.62),ctx.fig.head.front,.25),len:1.7*k,neck:.66*k,wide:.90*k,folds:2,deep:.045*k,droop:mix(.3,.06,stiff),curl:.05,name:'gelewing',slant:.12,cut:.4,k}:{at:q.K,dir:add(add(mul(ctx.fig.head.right,hand*.75),ctx.fig.head.up,.75),ctx.fig.head.front,-.10),across:add(mul(ctx.fig.head.right,-hand*.55),ctx.fig.head.up,.65),len:.30*W*k,neck:.75*k,wide:.36*W*k,folds:5,deep:.07*k,droop:mix(.3,.02,stiff),curl:.12,name:'gelewing',slant:.35,cut:.8,k});meshes.push(spread(SI.thicken(e.mesh(mat),.012*k),mat))}
 else if(form==='tall_round'){const n=Math.max(2,Math.round(nf*.6)),h=.60*(high-y0+.9)/n+.12,s=hand;put(w.lay({from:-180,to:360*n-190,rows:33,mid:d=>{const u=clamp((d+180)/(360*n)),h0=h;return Math.max(w.foot(d,h0),mix(.10,.80,u)+.055*s*Math.sin(rad(d))*(Math.floor((d+180)/360)%2?-1:1)*Math.min(1,Math.abs(wrapDeg(d)+180)/40,Math.abs(180-wrapDeg(d))/40))},half:d=>h*(1+.25*(N(d/85+4,2,1)-.5)),high:.10,fold:stiff>.75?crisp('tall',Math.max(3,nf-1),deep*1.1):soft('tall',Math.max(3,nf-1),deep*1.7),sink:d=>-.08*smooth(-150,-180,d)-.10*smooth(360*n-235,360*n-190,d)}))}
 else{/* close to the head: one turn low round the brow, the crown drawn smooth to the back; then the ends come forward again to their knot, or are tied behind */
  const wideB=form==='close'||form==='back_knot'?.46:.36,sway=.05*hand;put(w.lay({from:-180,to:200,rows:31,mid:d=>w.foot(d,wideB)+sway*Math.sin(rad(d))+.06*(1-Math.cos(rad(d)))/2,half:d=>wideB*(1-.45*smooth(80,180,Math.abs(wrapDeg(d)))),high:.055,fold:draw(soft('brow',Math.max(3,nf),deep*1.25)),sink:d=>-.05*smooth(-155,-180,d)-.06*smooth(165,200,d)}))
  if(form==='close')put(w.lay({from:-180,to:180,rows:27,mid:d=>.50-sway*2.4*Math.sin(rad(d))+.07*Math.cos(rad(d)),half:()=>.34,high:.05,fold:draw(soft('crown',Math.max(3,nf-1),deep*1.25)),sink:d=>-.06*smooth(140,180,Math.abs(d))}))
  if(form==='front_knot'||form==='side_knot'||form==='two_points'){const at=form==='side_knot'?hand*52:hand*(form==='two_points'?0:7),up=form==='side_knot'?.36:form==='two_points'?.40:.36,x=d=>Math.abs(wrapDeg(d-at)),nk=.15;put(w.lay({from:at-360+4,to:at-4,rows:29,mid:d=>mix(.30,up,smooth(150,12,x(d))),half:d=>mix(.34,nk,smooth(75,6,x(d))),high:.075,lag:200,fold:soft('ends',nf,deep),sink:d=>0}));hub=seatOn(ctx,w,at,up,.05,k)}}
 if(hub){const{K:c,X,Y,Z}=hub,sz=(form==='side_knot'?1.15:1)*k;meshes.push(spread(knot(ctx,c,X,Y,Z,mat,.36*sz,.34*sz,.17*sz),mat))
  if(form==='two_points')for(const sd of[-1,1]){const l=Math.max(.35,mix(T-.35,W0*.5-.05,wideP))*k*(1+.10*sd*hand);meshes.push(spread(SI.thicken(wing(ctx,{at:add(add(c,X,sd*.10*k),Y,.03*k),dir:add(add(mul(X,sd*mix(.55,1.5,wideP)),ctx.fig.head.up,mix(1,.42,wideP)),Z,mix(.10,-.12,wideP)),across:add(mul(X,mix(1,.25,wideP)),ctx.fig.head.up,-sd*mix(.55,1,wideP)),len:l,neck:.30*k,wide:mix(.60*Math.min(1.5,l/(.7*k)),Math.min(1.15,T*.9),wideP)*k,folds:4,deep:.055*k,droop:mix(.22,0,stiff),curl:.08,name:'point'+sd,slant:-sd*mix(.9,.22,wideP),k}).mesh(mat),.012*k),mat))}
  else{const l=Math.max(.25,Math.min(.75,T*.75))*k*(form==='side_knot'?1.15:1);for(const sd of[-1,1])meshes.push(spread(SI.thicken(wing(ctx,{at:add(add(c,X,sd*.10*k),Z,.0),dir:form==='side_knot'?add(add(mul(X,sd*.75+hand*.25),Y,sd*hand>0?-.55:.55),Z,.10):add(add(mul(X,sd),ctx.fig.head.up,mix(.05,.75,stiff)),Z,.16),across:ctx.fig.head.up,len:l*(1+.12*sd*hand),neck:.20*k,wide:.50*k*Math.min(1.3,l/(.45*k)),folds:3,deep:.05*k,droop:mix(.55,.1,stiff),curl:-.10,name:'end'+sd,slant:sd*.35,k}).mesh(mat),.010*k),mat))}}
 if(form==='back_knot'||form==='close'){const c={solid:clean(ctx).clone(),height:ctx.height};SI.wearOn(c,b.mesh(mat));const far=SI.aside(ctx,{solid:c.solid}),x=0,y=.10*w.R,Kn=w.at(x,y,w.h(x,y)+.04*k),Z=mul(ctx.fig.head.front,-1),X=mul(ctx.fig.head.right,-1),Y=ctx.fig.head.up;meshes.push(spread(knot(ctx,Kn,X,Y,Z,mat,.34*k,.32*k,.15*k),mat));if(form==='back_knot')for(const sd of[-1,1]){const e=hang(far,{at:add(add(Kn,X,sd*.06*k),Y,-.05*k),dir:add(add(mul(X,sd*1.0),Y,-.55),Z,.3),len:(1.5+.2*sd)*k,wide:.62*k,neck:.16*k,folds:4,deep:.055*k,tip:0,name:'backend'+sd,face:mul(ctx.fig.chest.front,-1),lean:sd*-.25,sideways:sd});meshes.push(spread(e.mesh(mat),mat))}}
 meshes.unshift(spread(b.mesh(mat,{first:{r:.012*k,deep:.10}}),mat));hides(ctx,b);pressed(ctx,meshes);return{meshes,strands,solid:[meshes[0]]}}
SI.wear.head_wrap.layer=(o,ctx)=>has(ctx,HATS)||has(ctx,/^head_band/)?79:82
/* A knot: two short stretches of cloth, one drawn over the other. */
function knot(ctx,c,X,Y,Z,mat,wide,long,bulge){const a=wrap(ctx,c,X,Y,Z,{wide,long,bulge,name:'kn',folds:4}),y2=unit(add(mul(Y,.45),X,.9)),x2=cross(y2,Z),d=wrap(ctx,add(c,Z,-.02),x2,y2,Z,{wide:wide*.95,long:long*1.12,bulge:bulge*.72,name:'kn2',folds:4});return SI.join(facing(a.mesh(mat),add(c,Z,-1)),facing(d.mesh(mat),add(c,Z,-1)))}
/* ================================================================== HEAD DRAPE */
/* A cloth laid over the head. world: the net on the sitter, qs the same on the standard head; the great folds are laid in by hand, then it falls for a moment, is made fine, and takes its small creases. */
// From the standard head to the sitter, like seat() of the caps; but beside the arms the plain fit counts, or a lowered arm would take the hem with it.
/* The sitter as dressed so far, with no ghosts in it. Beside the open end of a sleeve or a hem the solid may take air for body: there the depth jumps from one cell to the next by more than the step between them,
   which no real distance does. Below the neck, coming in from the walls of the box, air goes on through such jumps and only stops where the depth runs through nought, or at the skin. */
const clean=ctx=>{const S0=ctx.solid;if(ctx.aired?.of===S0)return ctx.aired.S;const S=S0.clone(),f=S.f,skin=ctx.bare.f,[X,Y,Z]=S.d,XY=X*Y,N=X*Y*Z,seen=new Uint8Array(N),go=new Int32Array(N),jump=1.7*S.s;let top=0
 const wall=q=>{if(!seen[q]){seen[q]=1;if(f[q]<0&&skin[q]>.02)f[q]=-f[q];go[top++]=q}};for(let k=0;k<Z;k++)for(let j=Math.round(Y*.45);j<Y;j++){wall(X*j+XY*k);wall(X-1+X*j+XY*k)}
 const roof=Math.floor((fit(ctx).map([0,6.1,.3])[1]-S.o[1])/S.s),step=(v,r)=>{if(seen[r])return;if(f[r]<=0){if(v-f[r]<jump||skin[r]<.02||Math.floor(r/X)%Y>roof)return;f[r]=-f[r]}seen[r]=1;go[top++]=r}
 while(top){const q=go[--top],v=f[q],i=q%X,j=Math.floor(q/X)%Y,k=Math.floor(q/XY);if(i)step(v,q-1);if(i<X-1)step(v,q+1);if(j)step(v,q-X);if(j<Y-1)step(v,q+X);if(k)step(v,q-XY);if(k<Z-1)step(v,q+XY)}
 S.f=f;ctx.aired={of:S0,S};return S}
// Below the neck, a point that lies in the sitter or in what is worn goes straight out from the middle of the body, as its neighbours do; the nearest way out differs from point to point where an arm meets the chest.
const sweeper=(ctx,M)=>{const F=fit(ctx),O=F.plain([0,5.05,.12]),X=ctx.fig.chest.right,ruff=!!ctx.parts.neck_ruff,top=F.map([0,ruff?6.7:6.2,.3])[1];return(p,room)=>{let h=M.at(...p);if(h>=room||p[1]>top)return p;const v=sub(p,O),d=unit(add(add(mul(X,dot(v,X)*.5),[0,Math.max(.1,v[1]*(ruff&&v[1]>.7?.15:1)),0]),sub(v,add(mul(X,dot(v,X)),[0,v[1],0]))));for(let n=0;n<48&&h<room;n++){p=add(p,d,Math.max(.012,(room-h)*.8));h=M.at(...p)}return p}}
/* Full cheeks and a full throat stand further out than the face these cloths were measured on: there the cloth goes straight out from the middle of the neck, with its neighbours, and is not thrown to all sides. */
const fleshed=(ctx,rows,solid,put)=>{const F=fit(ctx),k=F.size,P=rows.map(r=>r.map(put)),D=rows.map((r,i)=>r.map((q,j)=>{const w=smooth(6.95,6.60,q[1])*smooth(5.3,5.6,q[1])*smooth(-.1,.3,q[2]);if(w<=0)return[0,null];const c=F.map([0,q[1],.15]),d=unit([P[i][j][0]-c[0],0,P[i][j][2]-c[2]]);let h=0;for(let e=0;e<.7;e+=.03)if(solid.at(...add(P[i][j],d,e*k))<.03)h=e+.03;return[h*w,d]}));if(!D.some(r=>r.some(d=>d[0]>.09)))return P;
 let H=D.map(r=>r.map(d=>d[0]));const at=(i,j)=>H[clamp(i,0,H.length-1)][clamp(j,0,H[0].length-1)];for(let t=0;t<5;t++)H=H.map((r,i)=>r.map((v,j)=>Math.max(v,(at(i-1,j)+at(i+1,j)+at(i,j-1)+at(i,j+1)+2*v)/6)));return P.map((r,i)=>r.map((p,j)=>{if(H[i][j]<.004)return p;const q=rows[i][j],c=F.map([0,q[1],.15]);return add(p,unit([p[0]-c[0],0,p[2]-c[2]]),H[i][j]*k)}))}
function sit(ctx,rows,{gap=.02,near=.55,cling=()=>1,solid}){const F=fit(ctx),S=F.D.S,k=F.size,out=sweeper(ctx,solid),ear=q=>.040*smooth(5,.2,((Math.abs(q[0])-.80)/.20)**2+((q[1]-7.02)/.40)**2+((q[2]-.50)/.30)**2);const base=fleshed(ctx,rows,solid,q=>{const a=smooth(1.05,1.40,Math.abs(q[0]))*smooth(5.75,5.40,q[1]);return a>=1?F.plain(q):a?lerp(F.map(q),F.plain(q),a):F.map(q)});return rows.map((r,i)=>r.map((q,j)=>{let p=base[i][j];if(q[1]<6.35)p=out(p,gap+ear(q));
 const want=S.at(q[0],q[1],q[2]),pull=(1-smooth(.12,near,want))*cling(q),room=gap+ear(q),aim=Math.max(room,want*k);for(let n=0;n<3;n++){const d=solid.at(...p);if(d<aim||pull>0){const w=d<room?1:pull;p=add(p,solid.out(...p),Math.max(room,mix(d,aim,w))-d)}}return p}))}
/* A few threads that caught behind the lobe or the rim of an ear hang on by a spike. They are let go:
   the net closes over the place as its surroundings lie, and is laid out over what is under it along its own face. */
function unsnag(m,sol,gap){const{R,C,closed}=m,W=closed?C-1:C,J=j=>closed?(j+W)%W:clamp(j,0,W-1),k=m.k||1
 // the mean of the four neighbours of a point of the net, one coordinate at a time
 const mid=(p,i,j,c)=>{const o=(i*C+j)*3+c;return(p[o-C*3]+p[o+C*3]+p[(i*C+J(j-1))*3+c]+p[(i*C+J(j+1))*3+c])/4}
 const near=(i,j)=>{const o=(i*C+j)*3,q=m.q;return((Math.abs(q[o])-.95)/.5)**2+((q[o+1]-6.85)/.75)**2+((q[o+2]-.25)/.8)**2<1}
 for(let pass=0;pass<4;pass++){
  const p=m.p,hit=new Uint8Array(R*C);let any=false
  for(let i=1;i<R-1;i++)for(let j=0;j<W;j++){
   if(!near(i,j))continue
   let e=0;for(let c=0;c<3;c++)e+=(p[(i*C+j)*3+c]-mid(p,i,j,c))**2
   if(e<(.014*k)**2)continue
   any=true;for(let a=-6;a<7;a++)for(let b=-6;b<7;b++)if(a*a+b*b<40&&i+a>0&&i+a<R-1)hit[(i+a)*C+J(j+b)]=1
  }
  if(!any)return m
  const close=()=>{if(closed)for(let i=0;i<R;i++)for(let c=0;c<3;c++)p[(i*C+C-1)*3+c]=p[i*C*3+c];m.n=null}
  const ease=(times,w)=>{for(let n=0;n<times;n++)for(let i=1;i<R-1;i++)for(let j=0;j<W;j++)if(hit[i*C+j]&&(closed||j&&j<W-1))for(let c=0;c<3;c++){const o=(i*C+j)*3+c;p[o]=mix(p[o],mid(p,i,j,c),w)}close()}
  ease(240,1)
  for(let n=0;n<3;n++){
   const out=m.normals()
   for(let i=1;i<R-1;i++)for(let j=0;j<W;j++)if(hit[i*C+j]){const o=(i*C+j)*3,h=Math.min(.02*k,gap-sol.at(p[o],p[o+1],p[o+2]));if(h>0)for(let c=0;c<3;c++)p[o+c]+=out[o+c]*h}
   ease(5,.6)
  }
 }
 return m}
function draped(ctx,rest,{M=ctx.solid,gap=.05,cr=36,cc=81,R=108,C=289,closed=false,cling=q=>smooth(6.2,6.7,q[1]),near=.45,big=()=>0,small=()=>0,held,steps:st=18,weight=.0035,crisp=.35,room=()=>0,tautAt=()=>0,taut=0,pin=null,edge=0}={}){const F=fit(ctx),k=F.size,out=sweeper(ctx,M),over=q=>smooth(7.0,7.5,q[1]+.35*(.55-q[2]))*smooth(1.32,1.05,Math.hypot(q[0],q[1]-7.45,q[2]-.55))
 const world=sit(ctx,rest,{solid:M,gap,near,cling}),net=Sheet.from(world,rest,cr,cc,{closed});net.about=F.map([0,6.9,.2]);net.carve(big,k)
 const W=closed?cc-1:cc,at=(i,j)=>net.at(i,j%W),rows=[...Array(cr).keys()].map(i=>[...Array(cc).keys()].map(j=>at(i,j))),qs=rows.map((l,i)=>l.map((_,j)=>{const z=(i*cc+j%W)*3;return[net.q[z],net.q[z+1],net.q[z+2]]})),gp=rows.map((l,i)=>l.map((_,j)=>gap+.050*k*over(qs[i][j])*smooth(0,2,i)+room(qs[i][j],j/(cc-1),i/(cr-1))*k))
 const fast=pin?rows.map((l,i)=>l.map((p,j)=>{const q=pin(i/(cr-1),j/(cc-1),1/(cr-1));if(q)l[j]=q;return!!q})):null
 // the free edge over a cap: no straighter than the cap allows, no more crooked than a cloth can be
 for(let n=0;n<edge;n++){const o=rows[0].slice();for(let j=1;j<cc-1;j++){const w=.8*smooth(.40,.30,Math.abs(j/(cc-1)-.5));if(!w)continue;let p=lerp(o[j],lerp(o[j-1],o[j+1],.5),w);const e=M.at(...p);if(e<gp[0][j])p=add(p,M.out(...p),gp[0][j]-e);rows[0][j]=p}}
 // drawn tight over what stands up under it: every point goes to the middle of its neighbours, and out again where something is in the way
 for(let n=0;n<taut;n++){const o=rows.map(l=>l.slice());for(let i=1;i<cr-1;i++)for(let j=0;j<cc;j++){const w=tautAt(qs[i][j],i/(cr-1));if(!w||fast&&fast[i][j])continue;const a=o[i-1][j],b=o[i+1][j],c=o[i][closed?(j+W-1)%W:Math.max(0,j-1)],d=o[i][closed?(j+1)%W:Math.min(cc-1,j+1)];let p=o[i][j].map((v,z)=>mix(v,(a[z]+b[z]+c[z]+d[z])/4,w));const e=M.at(...p);if(e<gp[i][j])p=add(p,M.out(...p),gp[i][j]-e);rows[i][j]=p}}
 const f=st?fall(ctx,rows,()=>[.001,.004],{name:'drape',solid:M,steps:st,inner:4,weight,crisp,rough:.004,gap:(i,j)=>gp[i][j],held:(i,j)=>fast&&fast[i][j]?1:held(j/(cc-1),i/(cr-1),qs[i][j])}):rows
 if(closed)for(const l of f)l[0]=l[cc-1]=lerp(l[0],l[cc-1],.5)
 for(let n=0;n<6;n++){const o=f.map(l=>l.slice()),J=j=>closed?(j+W)%W:clamp(j,0,cc-1),mean=(i,j)=>mul(add(add(o[Math.max(0,i-1)][j],o[Math.min(cr-1,i+1)][j]),add(o[i][J(j-1)],o[i][J(j+1)])),.25);for(let i=Math.round(cr*.35);i<cr-1;i++)for(let j=closed?0:1;j<(closed?W:cc-1);j++){const e=mean(i,j),d=len(sub(o[i][j],e));if(d>.035&&!(fast&&fast[i][j])){let p=lerp(o[i][j],e,.8*smooth(.035,.075,d));f[i][j]=p}}
  const E=(get,set,N,wrap)=>{const l=[...Array(N).keys()].map(get);for(let i=wrap?0:1;i<(wrap?N:N-1);i++)set(i,lerp(l[i],lerp(l[(i+N-1)%N],l[(i+1)%N],.5),.45))};E(j=>f[cr-1][j],(j,v)=>f[cr-1][j]=v,W,closed);if(!closed)for(const c of[0,cc-1])E(i=>f[i][c],(i,v)=>{if(i>cr*.2)f[i][c]=v},cr,false);if(closed)for(const l of f)l[cc-1]=l[0];for(let i=1;i<cr;i++)for(let j=0;j<cc;j++)if(!(fast&&fast[i][j]))f[i][j]=out(f[i][j],gap*.8)}
 const cutE=l=>closed?l.slice(0,W):l,m=Sheet.from(f.map(cutE),qs.map(cutE),R,C,{closed});m.about=net.about;m.k=k;m.carve(small,k);for(let i=0;i<m.p.length;i+=3){const p=[m.p[i],m.p[i+1],m.p[i+2]],q=out(p,gap*.7);if(q!==p){m.p[i]=q[0];m.p[i+1]=q[1];m.p[i+2]=q[2]}}m.n=null;m.clear(M,gap*.6);m.soften(6,.6,q=>smooth(1.4,.4,((Math.abs(q[0])-.95)/.35)**2+((q[1]-7.15)/.5)**2+((q[2]-.42)/.5)**2));unsnag(m,M,gap*.5);m.uv=null;return m}
/* A strip of another cloth lying on the edge of a sheet: side 'face' (first row), 'hem' (last row), 'left' and 'right' (first and last column). wide in dm; from: where it begins, measured in from the edge. */
function strip(m,side,wide,{rise=.007,from=0,rows=Math.max(7,Math.round(wide/.026))}={}){const n=m.n||m.normals(),{R,C}=m,vert=side==='face'||side==='hem',N=vert?C:R,L=vert?R:C,b=new Sheet(rows,N,false),id=(a,l)=>vert?(side==='hem'?R-1-l:l)*C+a:a*C+(side==='right'?C-1-l:l),P=i=>[m.p[i*3],m.p[i*3+1],m.p[i*3+2]],uv=new Float32Array(rows*N*2);let run=0,last=null
 for(let a=0;a<N;a++){let l=0,d=0,q=P(id(a,0)),nx=P(id(a,1)),e=len(sub(nx,q));for(let i=0;i<rows;i++){const v=i/(rows-1),t=from+wide*v;while(d+e<t&&l<L-2){d+=e;l++;q=nx;nx=P(id(a,l+1));e=len(sub(nx,q))}const f=clamp((t-d)/(e||1)),o=(i*N+a)*3,z=id(a,l)*3,z2=id(a,l+1)*3;for(let c=0;c<3;c++)b.p[o+c]=mix(m.p[z+c],m.p[z2+c],f)+mix(n[z+c],n[z2+c],f)*rise*(from?Math.sin(PI*clamp(v,.02,.98))**.4:v<.98?1:.4);if(i===0){const p=[b.p[o],b.p[o+1],b.p[o+2]];if(last)run+=len(sub(p,last));last=p}uv[(i*N+a)*2]=run;uv[(i*N+a)*2+1]=wide*v}}
 b.about=m.about;b.uv=uv;b.long=run;return b}
// The way from the brow up over the crown, in dm of skin, as an angle at the middle of the head.
const upTo=cm=>.055+cm*.1/.98
const LAID={open:1,two_ends_front:1,triangular:1,over_shoulder:1,wrapped_close:0,pinned:0}
SI.wear.head_drape=(ctx,o)=>{const F=fit(ctx),D=F.D,k=F.size,form=o.form in LAID?o.form:'open',r=ctx.rnd('drape'),N=ctx.noise3,seed=r()*50,hand=r()<.6?1:-1,gapCm=clamp(o.brow_gap_cm??(LAID[form]?form==='open'?4:2.5:2),0,9.5),fallTo=o.fall||'shoulder',worn0=has(ctx,/^head_/)&&!has(ctx,HATS)?crest(ctx):{up:0,wide:0},rise=worn0.up,stands=rise>.10,tall=stands?'worn':o.over_tall&&o.over_tall!=='none'?o.over_tall:null,sheer=o.sheer>.12?o.sheer<.4?.25:o.sheer<.72?.5:.75:0,meshes=[],strands=[]
 // A lace that is made as an edging is worn as the border of a net.
 const edging=EDGING.test(o.cloth?.name||'')||tall==='comb'&&!o.cloth,ask=edging?{...o.cloth,name:'net-dotted',col:o.cloth?.col||'#1b1918'}:o.cloth;let mat=scarfFinish(pick(ctx,ask,sheer?['muslin-fine','lawn']:['cotton-plain','shirting'],{col:'#d8cdb8'}),ask);mat=mat.kind==='lace'?mat:sheer?{...mat,sheer,shadow:false}:solid(mat)
 let ridge=null;const worn=clean(ctx),rest0={solid:worn.clone(),height:ctx.height};let under=null
 // under it: a close band or cap, a comb, a tall cap, a knot of hair
 if(o.under_band_cm>0){const w=o.under_band_cm*.1,ye=7.45+Math.sin(upTo(Math.max(.2,gapCm-o.under_band_cm)))*1.0,ed=LAID[form]?around([[0,ye],[28,ye-.03],[52,mix(ye,7.40,.4)],[70,7.34],[90,7.20],[130,7.0],[180,6.95]]):around([[0,ye],[28,ye-.03],[50,mix(ye,7.3,.45)],[64,7.18],[76,6.92],[95,6.75],[180,6.75]]),c=dome(ctx,{edge:ed,pole:[180,8.3],lift:()=>.04,R:44,C:161,gap:.020});c.carve((s,t,q)=>.018*(N(q[0]*3+3,q[1]*3,q[2]*3)-.5)*smooth(0,.2,t),k);under=c.mesh(solid(pick(ctx,o.linen||o.lining,['cotton-plain','linen'],{col:'#e4ddcc'})),{first:{r:.008*k,deep:.06}});meshes.push(under)}
 const H=ctx.fig.head;if(tall&&!stands){const t=raised(ctx,tall,o,k);meshes.push(...t.show);ridge=t.ridge;if(t.block)SI.wearOn(rest0,...t.block)}
 if(under)SI.wearOn(rest0,under)
 const veil=o.lower_face&&o.lower_face!=='none',shut=!LAID[form];if(veil&&!shut){const v=faceVeil(ctx,o,mat,k,o.lower_face==='sheer');meshes.push(v);SI.wearOn(rest0,v)}
 const inner=SI.aside(ctx,{solid:rest0.solid}),hem={shoulder:5.0,chest:3.9,long:2.3}[fallTo]??5,M=mantle({...inner,parts:{...ctx.parts}},.85)
 // A separate kerchief may sit just inside the outer scarf.
 // Include its rolled front edge in the surface the cloth hangs on.
 const kerchief=ctx.parts.head_kerchief?.meshes
 if(kerchief)SI.wearOn({solid:M,height:ctx.height},...kerchief)
 if(tall||under||veil&&!shut){/* the mantle is made from the pieces worn; add what was just put under the cloth */const a=M.f,b=rest0.solid.f;for(let i=0;i<a.length;i++)if(b[i]<a[i])a[i]=b[i]}
 beads(ctx,rest0.solid,M)
 const lay=(LAID[form]?laid:closedDrape)(inner,{o,form,gapCm:stands?mix(gapCm,Math.max(gapCm,7.5),smooth(.10,.22,rise)):gapCm,hem,M,mat,tall,rise:stands?rise+.05:{comb:1.15,cap:.55}[tall]||0,girth:stands?worn0.wide:0,hand,k,N,seed,fallTo,sheer,ridge});meshes.push(...lay.meshes)
 if(veil&&shut){/* over a closed scarf the veil is tied on last */const c={solid:rest0.solid.clone(),height:ctx.height};SI.wearOn(c,...lay.meshes);meshes.push(faceVeil(SI.aside(ctx,{solid:c.solid}),o,mat,k,o.lower_face==='sheer',true))}
 if(LAID[form]&&(ctx.spec.wear||[]).some(w=>w.id==='head_hood'&&w.state!=='down')){/* under a hood only what crosses the brow and the temples is there to be seen */const y=F.map([0,7.0,.6])[1];for(const x of lay.meshes){const q=[];for(let i=0;i<x.idx.length;i+=3){const a=x.idx[i],b=x.idx[i+1],c=x.idx[i+2];if(x.p[a*3+1]>y&&x.p[b*3+1]>y&&x.p[c*3+1]>y)q.push(a,b,c)}x.idx=new Uint32Array(q)}lay.edges=lay.edges.filter(e=>e==='face')}
 const m=lay.sheet,cord=o.cord&&o.cord!=='none'?o.cord:null,trim=cord?null:o.trim/* with a cord the trimming is the cord */,bw=(o.border_cm??(edging?tall==='comb'?9:6:trim?1:0))*.1*k
 // The turned face edge of an unbound scarf. A second thickness
 // catches a sliver of light above the shadow of the rolled lip.
 if(!shut&&!sheer&&mat.kind!=='lace'&&!mat.square&&!cord&&!(bw>.01&&(trim||o.cloth?.col2))){
  const turn=strip(m,'face',.097*k,{rise:.012*k,rows:9})
  turn.carve((s,t,q,i)=>.005*Math.sin(PI*i/8)-(i===6?.006:0),k)
  meshes.push(turn.mesh(mat,{first:{r:.015*k,deep:.057*k}}))
 }
 for(const x of lay.meshes)spread(x,mat,true)
 if(bw>.01&&(edging||trim||o.cloth?.col2||mat.kind!=='lace'&&!mat.square)){const at=edging&&!trim?{name:EDGING.test(o.cloth?.name||'')?o.cloth.name:ctx.year>=1865?'machine-lace':'bobbin-lace',col:o.cloth?.col||'#1b1918'}:trim||(o.cloth?.col2?{...o.cloth,name:mat.map&&/plain|muslin|gauze|silk|satin|linen|wool|lawn/.test(o.cloth.name)?o.cloth.name:'satin',col:o.cloth.col2}:null)
  if(at){const tm0=scarfFinish(pick(ctx,at,['satin'],{}),at),tm=tm0.kind==='lace'?tm0:sheer?{...tm0,sheer:0,shadow:false}:solid(tm0);const jewelled=o.border_on==='face'/* a French hood: the stiff edge goes over the head from ear to ear, the cloth behind it is plain */;for(const[on,side]of jewelled?[[m,'face']]:[...lay.edges.map(e=>[m,e]),...(lay.flap?[[lay.flap,'hem']]:[])]){const b=strip(on,side,bw,{rise:jewelled?.030:bw>.25*k?.013:.008});if(tm.kind==='lace')for(let i=0;i<b.uv.length;i+=2){b.uv[i]*=tm.tile[1]/bw*.9;b.uv[i+1]*=tm.tile[1]*.985/bw}const bind=form==='over_shoulder'&&!sheer&&tm.kind!=='lace'&&(side==='face'||side==='hem')
   const e=b.mesh(tm,bind?{first:{r:.014*k,deep:.048*k}}:{});if(jewelled){const y=F.map([0,6.75,.6])[1],q=[];for(let i=0;i<e.idx.length;i+=3)if([0,1,2].some(c=>e.p[e.idx[i+c]*3+1]>y))q.push(e.idx[i],e.idx[i+1],e.idx[i+2]);e.idx=new Uint32Array(q)}meshes.push(e)}}}
 if(cord)meshes.push(...headCord(ctx,m,cord,o,k,hand))
 {/* hair that would stand out through the cloth lies under it too */const n=m.n||m.normals(),p=m.p.map((v,i)=>v+n[i]*.30*k),q=[];for(let i=0;i<m.p.length;i+=3)if(ctx.bare.at(m.p[i],m.p[i+1],m.p[i+2])<(tall?9:.45))q.push(p[i],p[i+1],p[i+2]);/* under a clear cloth the hair is seen: it is pressed flat, never cut */const c=sheer||mat.kind==='lace'?SI.aside(ctx,{cover:f=>ctx.cover(p=>Math.min(.019,f(p)))}):ctx;covers(c,under?[{p:q},under]:[{p:q}],{reach:9})}
 // Soft layers on the shoulders give way under an opaque scarf.
 if(!sheer&&mat.kind!=='lace'){
  const soft=Object.entries(ctx.parts).filter(([id])=>
   (!LAID[form]&&/^neck_(shoulder_kerchief|cloth)/.test(id))||(ctx.year>=1950&&id==='chest_knit'))
  if(soft.length)SI.tuckUnder?.(SI.aside(ctx,{parts:Object.fromEntries(soft),shift:null}),[m.mesh(mat)],.05)
 }
 tuck(ctx,m,LAID[form]&&form!=='over_shoulder',!!sheer||mat.kind==='lace',!LAID[form]);pressed(ctx,meshes)
 const tucked=insideHood(o,ctx)
 if(tucked){
  // Gather the hanging cloth at the throat before the sweatshirt goes on.
  const centre=F.map([0,5.86,.24]),jaw=F.map([0,6.43,.58])[1]
  for(const g of meshes){
   const P=g.p
   for(let i=0;i<P.length;i+=3){
    const t=smooth(jaw,centre[1]-.34*k,P[i+1])
    if(!t)continue
    const x=P[i]-centre[0],z=P[i+2]-centre[2],r=Math.hypot(x,z)||1
    const draw=t*Math.max(0,1-.56*k/r)
    P[i]-=x*draw;P[i+2]-=z*draw
   }
   g.n=SI.normals(P,g.idx)
  }
 }
 return{meshes,strands,solid:tucked?[]:[m.mesh(mat)]}}
// A hood lying on the shoulders is outside an everyday scarf.
const insideHood=(o,ctx)=>ctx.year>=1950&&(ctx.spec.wear||[]).some(w=>w.id==='outer_hoodie'&&w.hood!=='up')&&(!o.over_tall||o.over_tall==='none')&&!has(ctx,HATS)
SI.wear.head_drape.layer=(o,ctx)=>has(ctx,HATS)?78:insideHood(o,ctx)?39:84
/* Beads, chains and ruffs do not count as solid for other clothes; a cloth that falls over them must know them, or they come through. */
const beads=(ctx,...solids)=>{for(const id in ctx.parts){if(!/^(neck|extra)_/.test(id)||/ear|nose|hair/.test(id))continue;const o=ctx.parts[id];if(!/bead|torc|necklace|pendant|ruff/.test(id))continue;for(const m of(Array.isArray(o)?o:o.meshes||[]).flat())if(m?.p){const step=3*Math.max(1,Math.floor(m.p.length/3/9000));for(const S of solids){const{f,s,o:O,d:[X,Y,Z]}=S,ax=id==='neck_ruff'&&fit(ctx).map([0,6.0,.35]);for(let i=0;i<m.p.length;i+=step){if(ax)/* a ruff is a full disc to whatever lies on it */for(let t=0;t<1;t+=.05){const x=Math.round((mix(ax[0],m.p[i],t)-O[0])/s),y=Math.round((mix(ax[1],m.p[i+1],t)-O[1])/s),z=Math.round((mix(ax[2],m.p[i+2],t)-O[2])/s);if(x<0||y<0||z<0||x>=X||y>=Y||z>=Z)continue;const q=x+X*(y+Y*z);f[q]=Math.min(f[q],-.05-.10*(1-t))}const a=(m.p[i]-O[0])/s,b=(m.p[i+1]-O[1])/s,c=(m.p[i+2]-O[2])/s,x0=Math.floor(a),y0=Math.floor(b),z0=Math.floor(c);if(x0<1||y0<1||z0<1||x0>X-3||y0>Y-3||z0>Z-3)continue;for(let z=z0-1;z<z0+3;z++)for(let y=y0-1;y<y0+3;y++)for(let x=x0-1;x<x0+3;x++){const q=x+X*(y+Y*z),h=Math.hypot(x-a,y-b,z-c)*s-.025;if(h<f[q])f[q]=h}}}}}}
/* Over a wide head-dress the net is widened, so that the cloth starts outside it. */
const roomy=(rows,girth)=>girth>.04?rows.map(r=>r.map(q=>{const e=girth*smooth(5.95,6.9,q[1]);return[q[0]*(1+e*1.05),q[1],.45+(q[2]-.45)*(1+e*.95)]})):rows
/* What stands under the cloth. show: what is seen of it; block: what the cloth rests on. */
function raised(ctx,kind,o,k){const F=fit(ctx),D=F.D,H=ctx.fig.head,up=H.up,X=H.right,Z=H.front
 if(kind==='cap'){const m=dome(ctx,{edge:around([[0,7.98],[40,7.86],[90,7.55],[180,7.35]]),lift:(az,t)=>.06+.52*smooth(.02,.75,t),pole:[180,8.35],R:44,C:121});const mesh=m.mesh(pick(ctx,o.lining,['velvet','felt'],{col:'#5a2430'}),{first:{r:.014*k,deep:.06}});return{show:[mesh],block:[mesh]}}
 if(kind==='bun'){const c=F.map([0,8.02,-.40]),rows=[];for(let i=0;i<=14;i++){const a=i/14*PI;rows.push([...Array(24).keys()].map(j=>{const q=j/24*TAU;return add(add(add(c,X,Math.sin(a)*Math.cos(q)*.40*k),up,Math.cos(a)*.34*k),Z,-Math.sin(a)*Math.sin(q)*.36*k)}))}return{show:[],block:[facing(SI.grid(rows,{closed:true}),c)]}}
 // the comb: a curved plate of tortoiseshell, cut through, standing up behind the crown on its teeth
 const c=F.map([0,8.32,.10]),T=1.12*k,tilt=unit(add(up,Z,-.10)),bk=unit(sub(Z,mul(tilt,dot(Z,tilt)))),R=25,C=49,rows=[];for(let i=0;i<R;i++){const v=i/(R-1);rows.push([...Array(C).keys()].map(j=>{const u=j/(C-1)*2-1,w=mix(.36,.66,Math.pow(v,.8))*k,arch=1-.26*u*u*v+.025*Math.cos(u*PI*7)*smooth(.8,1,v),x=u*w;return add(add(add(c,X,x),tilt,v*T*arch),bk,-.55*x*x/k)}))}
 const cv=new OffscreenCanvas(256,256),g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,256);g.globalCompositeOperation='destination-out';for(let y=0;y<4;y++)for(let x=0;x<7;x++){const a=(x+.5+(y%2?.5:0))*256/7,b=50+y*50;g.beginPath();g.ellipse(a%256,b,11,17,(x%2?1:-1)*.5,0,TAU);g.fill();g.beginPath();g.arc((a+18)%256,b+25,6,0,TAU);g.fill()}
 const plate=SI.grid(rows,{mat:{kind:'horn',col:SI.linear('#321708'),shine:.8,rough:.3,id:46,map:cv,tile:[1,1]}});for(let i=0;i<R;i++)for(let j=0;j<C;j++){plate.uv[(i*C+j)*2]=j/(C-1);plate.uv[(i*C+j)*2+1]=1-i/(R-1)}
 // for the cloth it is a thick wedge that leans on the back of the head
 const wedge=[...Array(13).keys()].map(i=>{const v=i/12,top=Math.sqrt(1-Math.max(0,(v-.8)/.2)**2*.98);return[...Array(28).keys()].map(j=>{const a=j/28*TAU,x=Math.cos(a)*mix(.38,.68,Math.pow(v,.8))*k*top,z=Math.sin(a);return add(add(add(c,X,x),tilt,(v*(1-.26*(x/k/.68)**2)*T+.0)),bk,(-.17+.17*z*top)*k-.55*x*x/k)})});return{ridge:x=>add(add(add(c,X,x*.70*k),tilt,T*(1-.24*x*x)+.05*k),bk,(-.03-.55*.41*x*x)*k),show:[SI.thicken(plate,.025*k)],block:[facing(SI.grid(wedge,{closed:true}),add(add(c,tilt,T*.5),bk,-.17*k))]}}
/* Laid on the head and left to hang: open, with both ends in front, cornerwise, or with one end thrown over the shoulder. The sheet runs from the free edge at the face (row 0) back over the head to the hem. */
function laid(ctx,{o,form,gapCm,hem,M,mat,tall,rise,girth,hand,k,N,seed,fallTo,sheer,ridge}){const F=fit(ctx),D=F.D,e0=upTo(gapCm),b=smooth(2.8,8.5,gapCm),up=(d,x=0)=>blockAt(D,unit(d),.06+x),ray=(az,el)=>[Math.sin(rad(az))*Math.cos(el),Math.sin(el),Math.cos(rad(az))*Math.cos(el)]
 const inw=form==='open'?.25:1,bun=tall==='bun'?1:0,U=rise,tri=form==='triangular'
 const bk=Math.max(1.8,hem-.25),y=(v,a=5.9)=>mix(a,hem,v),fx=(a,b2)=>mix(a,b2,inw),low=tri?.55:0
 const on=tall==='worn'?smooth(.10,.22,rise)*rise:0/* over a tall cap the edge lies up on the cap */,lip=mix(.02,.075,b)/* drawn-back cloth lies on the hair */,sh=fallTo==='shoulder',ends=(v,a,b)=>v.concat(sh?a:b)
 const ribs=[
  [add(up(ray(0,e0),lip),[0,1,0],on*.80),add(up([0,1,mix(.25,0,b)],.02+lip*.5),[0,1,0],U),add(up([0,.80,-.6],.05+bun*.1),[0,1,-.1],U*.75),add(up([0,.35,-.93],.08),[0,.2,-.16],U),[0,7.05,-.60-.1*U],[0,6.4,-.76-.05*U],[0,mix(6.3,bk,.55),-.98],[0,bk,-1.2]],
  [add(up(ray(30,e0-.05),lip),[0,1,0],on*.66),add(up([.46,.90,mix(.18,-.02,b)],.03+lip*.5),[0,1,0],U*.85),add(up([.46,.70,-.50],.06+bun*.05),[0,1,-.1],U*.62),add(up([.50,.25,-.84],.09),[0,.2,-.12],U),[.56,6.95,-.52-.08*U],[.68,6.3,-.70],[.80,mix(6.3,bk,.55),-.88],[.90,bk,-1.05]],
  [up(ray(mix(58,72,b),mix(e0-.20,e0-.32,b)),.05),add(up([.86,.50,mix(.10,-.10,b)],.06),[0,1,0],U*.45),add(up([.84,.32,-.42],.10),[0,.7,-.1],U*.4),[.86,7.15,-.24],[.94,6.68,-.40],[1.10,6.12,-.54],...(sh?[[1.18,5.66,-.62],[1.24,5.22,-.70]]:[[1.30,mix(6.1,bk,.55),-.64],[1.42,bk+.05,-.72]])],
  [[mix(.87,1.0,b),7.18,mix(1.02,.60,b)],[1.02,7.20,mix(.82,.36,b)],[1.05,7.08,mix(.42,.10,b)],[1.02,6.86,.02],[1.08,6.46,-.18],[1.24,6.0,-.28],...(sh?[[1.34,5.74,-.34],[1.42,5.50,-.40]]:[[1.66,mix(5.95,bk,.55),-.34],[1.78,bk+.10+low*.3,-.36]])],
  [[mix(.86,1.0,b),6.62,mix(1.05,.72,b)],[1.06,6.62,mix(.92,.55,b)],[1.13,6.52,mix(.60,.35,b)],[1.12,6.34,.26],[1.18,6.12,.08],[1.34,5.86,.0],...(sh?[[1.46,5.74,-.02],[1.56,5.64,-.02]]:[[1.80,mix(5.75,hem,.55)+low*.5,-.04],[1.88,hem+.05+low,-.04]])],
  [[fx(.92,.80),6.05,1.05],[1.08,6.05,.98],[1.20,6.0,.76],[1.23,5.90,.50],[1.32,5.78,.32],...(sh?[[1.42,5.68,.26],[1.50,5.60,.26],[1.57,5.54,.26]]:[[1.50,5.60,.22],[1.84,mix(5.45,hem,.6)+low*.7,.18],[1.88,hem+.05+low,.16]])],
  sh?[[fx(.95,.66),5.62-low*.2,1.20],[fx(1.12,.86),5.60-low*.1,1.16],[1.24,5.58,1.0],[1.32,5.56,.82],[1.38,5.54,.68],[1.44,5.52,.60],[1.50,5.50,.56],[1.55,5.47,.53]]:
  [[fx(.95,.66),y(.45),1.22],[fx(1.12,.86),y(.45),1.20],[1.34,y(.46),1.02],[1.44,y(.48),.78],[1.56,y(.52),.58],[1.72,y(.60)+low*.3,.46],[1.84,y(.8)+low*.6,.40],[1.86,hem+low*.9,.36]],
  sh?[[fx(.98,.60),hem-low*.8,1.36],[fx(1.12,.80),hem-low*.55,1.32],[1.24,hem+.08-low*.2,1.18],[1.32,hem+.16,1.04],[1.39,hem+.24,.94],[1.45,hem+.31,.87],[1.50,hem+.36,.82],[1.54,hem+.40,.79]]:
  [[fx(.98,.60),hem-low*.6,1.34],[fx(1.16,.82),hem-low*.4,1.32],[1.35,hem-low*.1,1.14],[1.47,hem+low*.15,.92],[1.59,hem+low*.35,.74],[1.72,hem+low*.55,.66],[1.82,hem+low*.7,.56],[1.83,hem+low*.8,.48]]]
 // one end thrown over: on that side the edge leaves the cheek, sinks across the breast and climbs over the other shoulder, where it hangs down behind
 const thrown=form==='over_shoulder',d=sh?0:.45,far=[...ribs.slice(1,5),
  [[.70,6.02,1.10],[.84,5.94,1.10],[1.0,5.84,1.0],[1.14,5.72,.84],[1.27,5.62,.66],[1.40,5.56,.50],[1.50,5.50-d*.3,.42],[1.58,5.42-d*.7,.38]],
  [[.30,5.70,1.22],[.42,5.52,1.30],[.56,5.32,1.36],[.72,5.12,1.36],[.90,4.95-d*.2,1.30],[1.08,4.84-d*.5,1.20],[1.24,4.78-d*.8,1.10],[1.38,4.75-d,1.02]],
  [[-.20,5.60,1.22],[-.17,5.38,1.33],[-.12,5.14,1.46],[-.05,4.90,1.56],[.04,4.68-d*.2,1.60],[.14,4.50-d*.5,1.62],[.24,4.36-d*.8,1.62],[.34,4.24-d,1.62]],
  [[-.72,5.85,1.43],[-.77,5.62,1.44],[-.81,5.34,1.43],[-.84,5.10,1.42],[-.86,4.90-d*.2,1.42],[-.89,4.74-d*.5,1.45],[-.91,4.60-d*.8,1.46],[-.92,4.48-d,1.46]],
  [[-1.26,6.04,1.14],[-1.30,5.85,1.13],[-1.34,5.72,1.12],[-1.38,5.60,1.11],[-1.42,5.46-d*.1,1.10],[-1.46,5.32-d*.3,1.09],[-1.50,5.18-d*.5,1.08],[-1.54,5.05-d*.7,1.08]],
  [[-1.47,6.00,.14],[-1.50,5.83,.18],[-1.51,5.74,.22],[-1.54,5.66,.24],[-1.57,5.58,.26],[-1.60,5.50,.28],[-1.64,5.42,.30],[-1.68,5.34,.32]],
  [[-.92,5.50,-.62],[-1.05,5.46,-.60],[-1.18,5.42,-.56],[-1.30,5.38,-.50],[-1.41,5.34,-.44],[-1.50,5.30,-.38],[-1.57,5.26,-.33],[-1.62,5.22,-.30]]]
 /* the end that hangs lies under the one thrown over it */if(thrown)for(const i of[5,6,7])ribs[i]=ribs[i].map((q,j)=>{
  const tuck=smooth(6.36,5.78,q[1])*smooth(3,0,j)
  return [q[0]-.12*tuck,q[1],q[2]-.36*smooth(6.25,5.70,q[1])-.08*tuck]
 });
 const flip=l=>l.map(q=>[-q[0],q[1],q[2]]),all=thrown?(hand>0?[...ribs.slice(1).reverse().map(flip),ribs[0],...far]:[...far.slice().reverse().map(flip),ribs[0],...ribs.slice(1)]):null,rest=roomy(thrown?spreadRibs(all,15,2):halves(ribs,15,2),girth)
 // where along the sheet a rib lies: 0 in the middle .. 1 at the end of the ordinary side
 const mid=thrown?(hand>0?7:11)/18:.5,side=s=>(s-mid)/(7/(thrown?18:14)),g1=runs(ctx,'dr1',4,.26,{crease:.03,drift:.14}),g2=runs(ctx,'dr2',4,.26,{crease:.03,drift:.14}),m1=runs(ctx,'dm1',8,.043,{crease:.02,drift:.08}),m2=runs(ctx,'dm2',8,.043,{crease:.02,drift:.08}),f1=runs(ctx,'df1',13,.012,{crease:.024,drift:.05}),f2=runs(ctx,'df2',13,.012,{crease:.024,drift:.05})
 const m=draped(ctx,rest,{M,pin:ridge&&((t,s,dt)=>{const x=side(s)/.20;return Math.abs(t-1/7)<dt*.55&&Math.abs(x)<=1?ridge(x):null}),cc:thrown?95:81,C:thrown?337:289,gap:ctx.parts.head_kerchief ? .079 : .045,edge:tall==='worn'?40:0,taut:tall?70:14,tautAt:q=>smooth(6.7,7.3,q[1])*.8,cling:q=>tall&&q[1]>7.6?0:smooth(6.2,6.7,q[1]),room:thrown?(q,s)=>.19*smooth(.75,1.1,side(s)*hand)*smooth(1.35,1.6,side(s)*hand+.35):()=>0,
  big:(s,t,q)=>{const x=side(s),a=Math.abs(x)
   const free=thrown?smooth(.78,1.08,x*hand):0
   // A shallow diagonal fold over the hair becomes fuller near the temples.
   const crease=(t-.085-hand*x*.22)/.054
   const brow=ctx.year>=1950&&!tall?.046*Math.exp(-crease*crease)*smooth(.55,.20,a)*smooth(0,.05,t):0
   return brow+(x<0?g1:g2)(t*2-1+.10*Math.sin(a*5),a*160)*smooth(.26,.68,a)*(.55+.45*smooth(0,.12,t))*mix(1,.8,b)*(1-free*(.44+.48*smooth(.24,.02,Math.min(t,1-t))))*(sh?mix(1,.38,smooth(.35,.85,t)*smooth(.40,.65,a)):1)+.06*(N(q[0]*1.6+seed,q[1]*1.1,q[2]*1.6)-.5)*smooth(.35,.6,Math.max(t,a))},
  small:(s,t,q)=>{const x=side(s),a=Math.abs(x),free=smooth(.30,.62,a),w=mix(.10,1,Math.max(free,.7*smooth(.45,.7,t)))*smooth(0,.05,t)*(sh?mix(1,.45,smooth(.4,.9,t)*smooth(.35,.6,a)):1);return (thrown?1-.73*smooth(.88,1.14,x*hand):1)*((x<0?f1:f2)(t*2-1,a*200)+(x<0?m1:m2)(t*2-1,a*170)*smooth(.35,.8,a))*w},
  held:(s,t,q)=>{const a=Math.abs(side(s));if(a>1.45)return a>2.0?.9:.25;return a<.42&&t<.04?1:Math.max(.9*smooth(.55,.30,a)*smooth(.55,.25,t),.30*smooth(.6,.0,t)*smooth(1,.6,a))}})
 // The short upper edge is pulled taut where it turns the shoulder.
 if(thrown)m.soften(22,.74,q=>smooth(.4,.96,-hand*q[0])*smooth(5.34,5.78,q[1])*smooth(6.32,6.08,q[1]))
 // At the nape, the hanging cloth bridges the knot instead of
 // following each small turn of the folded cloth underneath.
 if(ctx.parts.head_kerchief)m.soften(50,.8,q=>smooth(.06,-.45,q[2])*smooth(7.23,6.85,q[1])*smooth(5.35,5.9,q[1]))
 const meshes=[m.mesh(mat,{first:{r:.008*k,deep:.04},last:{r:.008*k,deep:.04}})],edges=['face','hem','left','right']
 return{sheet:m,meshes,edges}}
/* Closed round the face: a scarf whose edge runs from the brow past the cheeks to below the chin. The sheet is a ring round the face; its middle column runs down from the chin over the breast, its seam from the brow over the crown. */
function closedDrape(ctx,{o,form,gapCm,hem,M,mat,tall,rise,girth,hand,k,N,seed,fallTo,sheer}){const F=fit(ctx),D=F.D,e0=upTo(gapCm),up=(d,x=0)=>blockAt(D,unit(d),.05+x),ray=(az,el)=>[Math.sin(rad(az))*Math.cos(el),Math.sin(el),Math.cos(rad(az))*Math.cos(el)],mid=mix(4.85,hem,.5),U=rise,bun=tall==='bun'?1:0,wrapd=form==='wrapped_close',ease=wrapd?.05:.0
 const ribs=[
  [[0,wrapd?6.13:6.17,1.23],[0,6.03,1.19],[0,5.84,1.22+ease],[0,5.70,1.24+ease],[0,5.50,1.32+ease],[0,5.2,1.44],[0,4.85,1.54],[0,mid,1.62],[0,hem,1.66]],
  [[.295,6.24,1.13],[.39,6.11,1.08],[.46,5.95,1.10+ease],[.51,5.80,1.12+ease],[.58,5.60,1.18+ease],[.68,5.3,1.30],[.78,4.92,1.42],[.86,mid,1.5],[.92,hem,1.54]],
  [[.54,6.49,1.055],[.68,6.42,.86],[.79,6.22,.74],[.84,6.0,.71],[.95,5.76,.74],[1.14,5.5,.84],[1.34,5.12,.98],[1.48,mid+.1,1.06],[1.56,hem+.06,1.1]],
  [[.678,6.92,.98],[.85,6.90,.67],[.94,6.68,.43],[.96,6.36,.29],[1.04,6.04,.23],[1.30,5.76,.24],[1.60,5.42,.30],[1.80,mid+.2,.36],[1.90,hem+.1,.38]],
  [[.73,7.34,1.015],[.92,7.36,.58],[.99,7.18,.18],[.96,6.86,-.05],[.96,6.45,-.17],[1.12,6.02,-.27],[1.40,5.62,-.34],[1.64,mid+.25,-.38],[1.74,hem+.1,-.40]],
  [up(ray(56,e0-.17),.0),add(up([.86,.50,.10],.03),[0,1,0],U*.45),add(up([.84,.32,-.42],.05),[0,.7,-.1],U*.4),[.84,7.0,-.30],[.84,6.5,-.44],[.96,5.98,-.58],[1.10,5.50,-.72],[1.2,mid+.1,-.82],[1.25,hem,-.88]],
  [up(ray(29,e0-.04),.0),add(up([.46,.92,.16],.02),[0,1,0],U*.85),add(up([.46,.70,-.50],.05+bun*.05),[0,1,-.1],U*.62),[.52,7.10,-.50-.1*U],[.54,6.55,-.58],[.60,5.95,-.80],[.68,5.4,-.98],[.72,mid+.05,-1.08],[.74,hem,-1.12]],
  [up(ray(0,e0),.0),add(up([0,1,.22],.02),[0,1,0],U),add(up([0,.76,-.62],.05+bun*.1),[0,1,-.1],U*.75),[0,7.12,-.58-.1*U],[0,6.55,-.64],[0,5.95,-.90],[0,5.38,-1.08],[0,mid+.05,-1.18],[0,hem,-1.22]]]
 if(fallTo==='shoulder'){const e=(i,l)=>ribs[i].splice(6,3,...l);e(0,[[0,5.0,1.50],[0,4.78,1.56],[0,4.62,1.60]]);e(1,[[.76,5.05,1.38],[.84,4.86,1.44],[.90,4.72,1.48]]);e(2,[[1.28,5.28,.92],[1.38,5.14,.98],[1.46,5.02,1.02]]);e(3,[[1.46,5.64,.26],[1.58,5.54,.28],[1.66,5.44,.30]]);e(4,[[1.30,5.74,-.33],[1.42,5.54,-.38],[1.50,5.36,-.42]])}
 const rest=roomy(ringed(ribs,17,48),girth),g=runs(ctx,'cl1',7,wrapd?.17:.13,{crease:.02,drift:.22}),fine=runs(ctx,'cl2',17,.028,{crease:.024,drift:.07}),loose=pleats(ctx.rnd('cl3'),11,{uneven:.6,low:.2,sharp:1})
 // In the pinned square the surplus fabric leaves the fastening in
 // two unequal fans. The folds spread quickly and then hang almost
 // straight. A narrow hollow lies beside the soft roll of each fold.
 const pull=ctx.rnd('cl4'),slant=hand*(2+5*pull()),span=.87+.24*pull()
 const fan=(d,t)=>{
  if(t<.055||Math.abs(d)>102)return 0
  const u=clamp((t-.055)/.945),open=u*2.6/(1+1.6*u),x=d*hand-slant*u
  const fold=(start,end,width,depth,lean)=>{
   const w=width*(.42+.58*open),v=(x-mix(start,end*span,open))/w
   return depth*(Math.exp(-v*v)-.62*Math.exp(-(((v-lean)*2.1)**2)))
  }
  return smooth(.055,.31,t)*smooth(102,76,Math.abs(d))*(
   fold(-4,-15,7,.080,-.92)+fold(-10,-40,10,.126,.92)+
   fold(3,10,6,.067,.88)+fold(6,29,8,.112,-.94)+fold(24,56,12,.088,-.98))
 }
 const m=draped(ctx,rest,{M,closed:true,cc:73,C:301,gap:.029,near:.25,room:q=>.053*smooth(6.4,5.75,q[1]),taut:tall?60:10,tautAt:q=>smooth(6.8,7.4,q[1])*.8,
  big:(s,t,q)=>{const d=azs(s),a=Math.abs(d),neck=smooth(.06,.16,t)*smooth(150,95,a),low=smooth(.42,.62,t);
   // round the neck the folds run with the edge of the face; pinned, they run out from the pin instead; lower down they fall
   const ring=wrapd?g(t*2.6-1+.16*(d*hand)/90,d+200)*neck*smooth(.60,.40,t)*mix(.35,1,smooth(.24,.36,t)):.63*fan(d,t)+g(t*3.2-1,d+200)*.22*smooth(.05,.12,t)*smooth(.42,.25,t)*smooth(78,105,a)*smooth(150,125,a);
   // A bias fold sweeps from the temple across the brow. Let it
   // flatten into the edge, with the longer end high on one side.
   const bias=t+.082*hand*Math.sin(rad(d)),brow=smooth(65,145,a)
   const ridge=(c,w)=>Math.exp(-(((bias-c)/w)**2))
   const gather=brow*smooth(0,.045,t)*(.052*ridge(.094,.052)-.014*ridge(.145,.028)+.025*ridge(.188,.054))
   return ring+gather+(loose((((s+.02*(N(q[0]*1.3+seed,q[1]*1.1,q[2]*1.3)-.5)+(wrapd?.05*hand*(1-t):0))%1)+1)%1)-.4)*.22*low*(wrapd?1:smooth(62,95,a))+.06*(N(q[0]*1.6+seed,q[1]*1.3,q[2]*1.6)-.5)*smooth(.08,.25,t)*smooth(165,120,a)},
  small:(s,t,q)=>{const d=azs(s),a=Math.abs(d);const side=wrapd?.38:smooth(57,106,a)*smooth(.45,.2,t)
   return (wrapd?0:.46*fan(d,t))+side*fine(t*2-1,d+200)*smooth(0,.04,t)*mix(1,.15,smooth(120,165,a))*mix(1,.4,smooth(.5,.8,t))},
  held:(s,t)=>{const a=Math.abs(azs(s));return t<.04?1:Math.max(.85*smooth(80,125,a)*smooth(.62,.35,t),.5*smooth(.22,.05,t))}})
 m.normals();{/* the weave lies true at the chin and at the brow; what does not fit is lost at the sides */const uv=m.measure(),C=m.C,h=C>>1,L0=[0,C-1].map(j=>uv[(Math.round(m.R*.12)*C+j)*2]);for(let i=0;i<m.R;i++){const ends=[uv[i*C*2],uv[(i*C+C-1)*2]];for(let j=0;j<C;j++){const e=j<h?0:1,o=(i*C+j)*2;uv[o]+=(L0[e]-ends[e])*smooth(.30,.75,Math.abs(j-h)/h)}}}
 const meshes=[m.mesh(mat,{first:{r:.006*k,deep:.032},last:{r:.008*k,deep:.04}})],edges=['hem'];let flap=null
 if(wrapd){/* the long end goes once more round: from the crown past one cheek, loose under the chin, up the other side and over the head to the temple, where it is pinned */
  const calm=new Sheet(m.R,m.C,true);calm.p=m.p.slice();calm.q=m.q;calm.S=m.S;calm.T=m.T;calm.about=m.about;calm.k=k;blur(calm,5,3);calm.normals();const w=new Winding(ctx,calm);{/* what the smoothing took off the folds has to be covered all the same */const C=m.C;for(let i=0;i<m.R;i++)for(let j=0;j<w.A;j++){const o=(i*C+j)*3;w.H[i*w.A+j]=Math.max(0,(m.p[o]-calm.p[o])*calm.n[o]+(m.p[o+1]-calm.p[o+1])*calm.n[o+1]+(m.p[o+2]-calm.p[o+2])*calm.n[o+2])}}const L=d=>w.L[Math.round((wrapDeg(d*hand)+180)/360*w.A)%w.A]/k,under=d=>Math.exp(-((wrapDeg(d)/60)**2)),f=runs(ctx,'long',4,.064,{crease:.027,drift:.24}),hf=d=>(.27+.145*under(d)+.068*Math.sin(rad(d*2)))*smooth(262,205,d)+.10*smooth(205,262,d),off=d=>.065+.085*under(d)+.075*smooth(105,225,d)+.052*Math.sin(rad(d))
  // Start the hidden end below the temple. The second pass lies
  // over it, leaving the forehead free of a cut edge.
  const tuck=d=>smooth(-94,-124,d)*.12+smooth(230,256,d)*.046
  const lay=w.lay({from:hand>0?-124:-256,to:hand>0?256:124,rows:33,step:2,lag:150,
   mid:d=>(hf(d*hand)+off(d*hand))/L(d*hand),half:d=>hf(d*hand),
   high:d=>.029+.061*under(d*hand),
   // Switch bias as the long end crosses the short one at the throat.
   fold:(v,d)=>f(v+.28*(1-v*v)*Math.sin(rad(d*hand*2)),d)*mix(.44,1.35,under(d*hand)),
   sink:d=>-k*tuck(d*hand)});meshes.push(lay.mesh(mat))
  // The pin rests on the actual fold, just before the end tucks in.
  const j=hand>0?lay.C-10:9,i=lay.R>>1,z=3*(i*lay.C+j)
  const p=lay.at(i,j),n=lay.n.subarray(z,z+3)
  meshes.push(facing(SI.button(p,n,.030*k,.9,pick(ctx,o.metal,['silver'],{col:'#d8d4cc'})),add(p,n,-.5)))}
 else{/* one edge lies over the other from the pin down */
  const{R,C}=m,r0=Math.round(R*.07),n=m.n,W=Math.round(C*.17),j0=(C>>1)-(hand>0?3:W-3),lap=new Sheet(R-r0,W+1,false),wob=ctx.rnd('lap')()*9;for(let i=r0;i<R;i++)for(let j=0;j<=W;j++){const e=hand>0?j/W:1-j/W,shift=(ctx.noise(i/R*3+wob,2)-.5)*5*smooth(.1,.5,i/R)*(1-e)*(hand>0?1:1),x=clamp(j0+j+shift,0,C-1.01),a=Math.floor(x),u=x-a,o1=(i*C+a)*3,z=((i-r0)*(W+1)+j)*3,h=(.034*smooth(1,.72,e)*smooth(0,.10,(i-r0)/(R-r0))+.002-.02*smooth(.9,1,e))*k;for(let c=0;c<3;c++)lap.p[z+c]=mix(m.p[o1+c],m.p[o1+3+c],u)+mix(n[o1+c],n[o1+3+c],u)*h}
  lap.about=m.about;flap=lap;meshes.push(lap.mesh(mat,{last:{r:.007*k,deep:.03}}));const jp=C>>1,z=(r0*C+jp)*3,q=[n[z],n[z+1],n[z+2]],p=add(m.at(r0,jp),q,.03*k);meshes.push(facing(SI.button(p,q,.045*k,.8,pick(ctx,o.metal,['silver'],{col:'#d8d4cc'})),add(p,q,-.5)))}
 return{sheet:m,meshes,edges,flap}}
// A sheet without its folds: the mean over `rad` neighbours along and across, a few times. Closed sheets only.
function blur(m,rad,times){const{R,C,p}=m,W=C-1,n=2*rad+1,q=new Float32Array(Math.max(R,W));for(let t=0;t<times;t++)for(let c=0;c<3;c++){for(let i=1;i<R-1;i++){let s=0;const o=i*C;for(let j=-rad;j<=rad;j++)s+=p[(o+(j+W)%W)*3+c];for(let j=0;j<W;j++){q[j]=s/n;s+=p[(o+(j+rad+1)%W)*3+c]-p[(o+(j-rad+W)%W)*3+c]}for(let j=0;j<W;j++)p[(o+j)*3+c]=q[j];p[(o+W)*3+c]=q[0]}
 for(let j=0;j<C;j++){for(let i=1;i<R-1;i++){const r=Math.min(rad,i,R-1-i);let s=0;for(let z=-r;z<=r;z++)s+=p[((i+z)*C+j)*3+c];q[i]=s/(2*r+1)}for(let i=1;i<R-1;i++)p[(i*C+j)*3+c]=q[i]}}m.n=null}
const azs=s=>s*360-180
/* Round the head, over the cloth: the doubled black cord of the kufiya, a folded band, or a thin circlet of metal. */
function headCord(ctx,m,kind,o,k,hand){const c={solid:ctx.bare.clone(),height:ctx.height};SI.wearOn(c,m.mesh(m.mat||null));const e0=upTo(clamp(o.brow_gap_cm??2.5,0,7)),el=az=>{const a=Math.cos(rad(az));return mix(.46,e0+(kind==='agal'?.30:.20),(1+a)/2)},n=120,ring=(lift,h)=>{let P=[...Array(n).keys()].map(i=>ctx.skull(rad(i*3-180),el(i*3-180)+lift*(1-.0),h,c.solid).at);for(let t=0;t<5;t++)P=P.map((p,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n],q=p.map((v,z)=>v*.5+(a[z]+b[z])*.25);return q});return P}
 if(kind==='agal'){const mt=o.metal?.col?pick(ctx,o.metal,['gold'],{}):ctx.fabric('felt',{col:dark(o.trim?.col)||'#1a1613',id:46}),R=.052*k,twist=ctx.noise,out=[];for(const[l,h]of[[0,.030],[.108,.032]]){const P=ring(l,h*k),r=ctx.rnd('agal'+l)()*9;out.push(rope(P,j=>R*(1+.03*(twist(j*.25+r,1)-.5)),mt))}return out}
 if(kind==='circlet'){const mt=pick(ctx,o.metal,['gold','brass'],{col:'#c69a3f'}),P=ring(0,.012*k);return[flatBand(ctx,P,.10*k,.018*k,mt)]}
 return[flatBand(ctx,ring(0,.010*k),.26*k,.035*k,solid(pick(ctx,o.trim,['satin','cotton-plain'],{col:'#6d2230'})),true)]}
const dark=c=>{if(!c)return null;const l=SI.linear(c);return l[0]+l[1]+l[2]<.25?c:null}
const rope=(P,r,mat)=>{const n=P.length,c=P.reduce((a,p)=>add(a,p,1/n),[0,0,0]),rows=P.map((p,i)=>{const T=unit(sub(P[(i+1)%n],P[(i+n-1)%n])),A=unit(sub(p,c)),B=unit(cross(T,A)),N=cross(B,T),R=r(i);return[...Array(12).keys()].map(j=>{const q=j/12*TAU;return add(add(p,N,Math.cos(q)*R),B,Math.sin(q)*R)})});rows.push(rows[0].slice());return SI.grid(rows,{closed:true,mat})}
function flatBand(ctx,P,wide,thick,mat,soft=false){const n=P.length,c=P.reduce((a,p)=>add(a,p,1/n),[0,0,0]),up=ctx.fig.head.up,R=11,m=new Sheet(R,n+1,true),f=runs(ctx,'fband',3,.02);for(let j=0;j<=n;j++){const p=P[j%n],T=unit(sub(P[(j+1)%n],P[(j+n-1)%n])),A=unit(add(sub(p,c),up,.45)),N=unit(sub(A,mul(T,dot(A,T)))),B=cross(N,T),d=dot(B,up)<0?-1:1;for(let i=0;i<R;i++){const v=i/(R-1)*2-1,q=add(add(p,B,d*v*wide/2),N,thick*Math.sqrt(1-v*v*.96)+(soft?f(v,j*3)*(1-v**6)*Math.min(1,Math.abs(j-n/2)>n/2-3?0:1):0)-(Math.abs(v)>.99?.02:0)),o=(i*(n+1)+j)*3;m.p[o]=q[0];m.p[o+1]=q[1];m.p[o+2]=q[2]}}m.about=c;return m.mesh(mat)}
// A veil over nose and mouth, from the ears, hanging free.
function faceVeil(ctx,o,mat,k,sheer,over=false){const F=fit(ctx),mt=sheer?{...pick(ctx,o.lining||o.cloth,['muslin-fine','lawn'],{col:'#e9e4d8'}),sheer:.5,shadow:false}:mat,h=sheer?5.55:5.15,y=(v,a)=>mix(a,h,v),rest=halves([
  [[0,7.07,1.70],[0,6.88,1.90],[0,6.5,1.84],[0,y(.45,6.5),1.74],[0,y(.75,6.5),1.66],[0,h,1.62]],[[.34,7.0,1.49],[.35,6.8,1.62],[.38,6.45,1.62],[.42,y(.45,6.45),1.56],[.46,y(.75,6.45),1.52],[.5,h,1.52]],
  [[.66,7.05,1.18],[.71,6.80,1.23],[.74,6.42,1.23],[.78,y(.45,6.42),1.2],[.84,y(.75,6.42),1.2],[.88,h+.02,1.24]],[[.87,7.18,.74],[.93,6.90,.72],[.94,6.48,.74],[.96,y(.45,6.48),.78],[1.02,y(.75,6.48),.84],[1.06,h+.1,.92]],...(over?[[[.99,7.30,.24],[1.02,7.0,.18],[1.02,6.56,.22],[1.04,y(.45,6.56),.28],[1.10,y(.75,6.56),.36],[1.14,h+.2,.44]]]:[])],11,5),g=pleats(ctx.rnd('fv'),9,{uneven:.6,low:.2}),f=runs(ctx,'fvf',3,.02,{crease:.02})
 const m=draped(ctx,rest,{cr:20,cc:41,R:60,C:161,gap:.03,near:.1,cling:()=>0,big:(s,t)=>(g(s)-.35)*.10*smooth(.25,.8,t),small:(s,t)=>f(t*2-1,s*160)*smooth(0,.06,t),held:(s,t)=>t<.06?1:s<.04||s>.96?.9:over&&(s<.14||s>.86)?.5:.15,steps:16});return m.mesh(mt,{first:{r:.010*k,deep:.04},last:{r:.006*k,deep:.02}})}
/* for the turbans of courts and lands (wear-hats-turbans.js) and others who wind cloth */
SI.winding={block,Winding,runs,steps,around,wrapDeg,pick,solid,spread,hides,crownCap,get jewel(){return jewel},wing,seatOn,knot,loosen,clean,pressed,has,crest,facing,CAPS,HATS}
}
