/* Men's clothes, made the way a tailor makes them: chest_shirt, chest_waistcoat, chest_doublet, chest_buttoned_jersey,
   outer_early_coat, outer_lapel_coat, outer_tunic, outer_long_gown.

   How it works
   1. `dummy(ctx, ...)` takes the sitter with everything already worn and stretches a smooth form over him, the way canvas and pressing
      do: hollows are bridged, muscles vanish, the cloth hangs from the chest. The form is a chart: at(x, v) gives the point and the
      normal for x dm across (sitter's left is +) and v dm of cloth length (equal to the height up to the chest, then measured along
      the cloth over the shoulder and down the back). So every seam and edge below is drawn in real cloth measures.
   2. Fronts, lapels, collars, sleeves, welts and buttons are cut as separate pieces on that chart and laid on each other.
   Measures in the vocabulary are cm on an adult; T.k turns them into dm on this sitter (children are smaller). */
{
const {clamp,mix,smooth,add,sub,mul,dot,cross,unit,len,lerp,curve,resample}=SI
const PI=Math.PI,num=(v,d)=>v!==null&&v!==''&&v!==undefined&&Number.isFinite(+v)?+v:d
const range=(n,f)=>Array.from({length:n},(_,i)=>f(n>1?i/(n-1):0,i))
// Cloth gets its thickness on the inside. A coat over it only needs the outer skin to rest on (that is quicker): it is remembered here.
// See also rest() below.
const skins=new WeakMap(),thicken=(m,t)=>{const q=SI.thicken(m,t);skins.set(q,m);return q},skin=list=>list.flat().filter(Boolean).map(m=>skins.get(m)||m)

/* ------------------------------------------------------------------ landmarks of this sitter, in his own axes: x to his left, y up, z forward */
const marks=ctx=>ctx.menMarks??=(()=>{const f=ctx.fig,C=f.chest,N=f.joints.neck,O=[N[0],0,N[2]],R=C.right,F=C.front
 const loc=p=>{const d=sub(p,O);return[dot(d,R),d[1],dot(d,F)]},world=q=>[O[0]+R[0]*q[0]+F[0]*q[2],q[1],O[2]+R[2]*q[0]+F[2]*q[2]],turn=q=>[R[0]*q[0]+F[0]*q[2],q[1],R[2]*q[0]+F[2]*q[2]]
 const both=(x,y,z)=>{const a=loc(f.near([x,y,z]).at),b=loc(f.near([-x,y,z]).at);return[(a[0]-b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]},mid=(y,z)=>{const a=loc(f.near([0,y,z]).at);return[0,a[1],a[2]]}
 const J=k=>{const a=loc(f.joints['l-'+k]),b=loc(f.joints['r-'+k]);return[(a[0]-b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]}
 const m={loc,world,turn,axes:[Float64Array.from(O),Float64Array.from(R)],pit:mid(5.25,1),side:both(.6,5.75,.1),tip:both(1.68,5.4,.1),under:both(1.45,4.6,.2),fold:both(1.46,4.72,.72)/* where the arm lies on the chest in front */,nape:mid(5.75,-.4),shoulder:J('shoulder'),elbow:J('elbow')}
 m.stout=smooth(24,36,SI.flesh.bmiOf(ctx.spec.body?.weight??.5));m.k=f.height/2.366;m.s=m.tip[0]/1.76;{const c=(f._||f).coarse;let y=1e9;for(let i=0;i<c.rest.length;i+=3)if(Math.abs(c.rest[i])<1.3&&c.p[i+1]<y)y=c.p[i+1];m.ends=y/* how far down the net of the body goes */}
 // How wide the trunk is at each height, without the arms: they nearly touch it and would be taken for it.
 {const trunk=(x,y)=>y<6.3&&Math.abs(x)<=1.45+Math.max(0,y-4.6)*.3,c=SI.figureOf(ctx,trunk).coarse,wd=new Float32Array(60);for(let i=0;i<c.p.length;i+=3){const x=c.rest[i],y=c.rest[i+1];if(!trunk(x,y))continue;const q=loc([c.p[i],c.p[i+1],c.p[i+2]]),b=Math.round((m.pit[1]+.5-q[1])/.1);if(b>=0&&b<60)wd[b]=Math.max(wd[b],Math.abs(q[0]))}/* below the end of the trunk it goes on as it was there */{let q=59;while(q>0&&wd[q]<.6*Math.max(...wd))q--;wd.fill(wd[q],q+1)}for(let t=0;t<3;t++)for(let b=0;b<60;b++)wd[b]=Math.max(wd[b],(wd[Math.max(0,b-1)]+wd[Math.min(59,b+1)])/2);m.wide=y=>{const b=clamp((m.pit[1]+.5-y)/.1,0,58.99),i=b|0;return mix(wd[i],wd[i+1],b-i)}}
 // The lower end of every garment: just below the edge of the portrait sheet. The wide card shows less of the sitter, but it gets the
 // very same clothes: the line is taken from the portrait frame (compose.js: head 38.5% of the height, .155 above it), never from the card.
 const tall=f.height/.385,cam=ctx.camera;/* under tall headgear the picture is a longer one (compose.js, fitLook) */const usual=f.crown[1]-tall*(1-.155),low=SI.ask(()=>{const high=Math.max(0,...(ctx.spec.wear||[]).filter(w=>/^head_/.test(w.id)).map(w=>(+w.height_cm||0)+(+w.cap_h_cm||0)*.8+(+w.feather_cm||0)+(+w.plume_cm||0)*.6))*.1*m.k;return Math.min(usual,f.crown[1]+high-.925*(f.crown[1]+high-f.chin[1])/.50)});m.floor=Math.min(low,cam.tall<tall*.98?1e9:cam.at[1]-cam.tall/2)-.95*m.k;m.cuts=ctx.spec.stance?/* a whole figure (stance.js) is seen to the wrist */m.elbow[1]+unit(sub(m.elbow,m.shoulder))[1]*SI.forearm(ctx):Math.min(m.floor,m.elbow[1]-.22*m.k)/* so far down sleeves are cut, past the elbow in any case: what they have there is drawn out to the wrist when he moves (pose.js) */;return m})()

/* ------------------------------------------------------------------ the form
   ease: how far the cloth stands off, dm. cover(x, v): false where this garment has no cloth, so that a cravat in the open front does not
   lift the coat. pad: height of shoulder padding. hang 0..1: how straight it falls from the chest. fold(x, v): folds, dm outwards. */
// A bow at the throat lies in front of lapels and collar; it must not push them away.
const bowed=ctx=>(ctx.spec.wear||[]).some(w=>w.id==='neck_tie'&&w.kind==='bow'||w.id==='neck_cloth'&&w.knot==='bow')
/* The chart runs in cloth length: v is the height up to the chest, goes on over the shoulder and then down the back to the hem.
   Round the neck the form is a dressmaker's stand: it follows the trapezius with the thickness that the clothes below have further out on
   the shoulder, and never climbs onto a collar, a frill or the neck itself. */
function dummy(ctx,{ease=.05,cover=null,pad=0,hang=.8,fold=null,taut=80,solid=ctx.solid,out=0,plumb=0,high=0,down=false}={}){
 const M=marks(ctx),{s,k}=M,XM=2.28*s,NC=84,W=NC+1,Yc=M.pit[1]-.70*s,Zc=.10*s,XS=.95*s,ARM=M.under[1],dy=.06*k,dyB=.10*k,R0=Math.ceil((Yc-M.floor)/dy),R1=60,dp=PI/R1,R2=Math.ceil((Yc-M.floor)/dyB),RB=R0+R1,R=RB+R2+1,far=2.7*Math.max(s,k)
 const base=new Float32Array(R*W*3),dir=new Float32Array(R*W*3),low=new Float32Array(R*W).fill(-9),h=new Float32Array(R*W),bare=ctx.bare
 const bow=bowed(ctx),free=(x,Y)=>bow&&Math.abs(x)<.85*k&&Y>M.pit[1]-.30*k&&Y<M.pit[1]+.62*k;
 const neckY=x=>M.pit[1]+(M.side[1]-M.pit[1])*(Math.min(1,Math.abs(x)/M.side[0]))**1.8
 const xOf=c=>(c/NC*2-1)*XM,cOf=x=>clamp(Math.round((x/XM+1)/2*NC),0,NC),near0=M.side[0]+.36*s
 /* Beside the neck the thickness of what is worn is read from the open shoulder. Round the neck the skin decides, not the collars and frills on it: the form is held below the nape and free above, rises beside the neck no steeper than a shoulder does, and lies closer the nearer it comes to the neck seam, as a fitted neckline does. The rays themselves: stand in sewing.js. */
 {const rows=new Float64Array(R*6),ask=new Uint8Array(R*W),Ys=new Float64Array(R*W),[O,X]=M.axes,Z=ctx.fig.chest.front;for(let r=0;r<R;r++){const back=r>RB,ph=back?PI:r>R0?(r-R0)*dp:0,y=back?Yc-(r-RB)*dyB:r<=R0?Yc-(R0-r)*dy:Yc,sp=Math.sin(ph);rows.set([y,sp,back?-1:Math.cos(ph),ph,M.wide(y),Math.max(0,sp)**2],r*6)}
  SI.sew.stand(solid,bare,rows,Float64Array.from({length:W},(_,c)=>neckY(xOf(c))),Float64Array.of(s,k,XM,XS,ARM,Yc,Zc,far,near0,ease,pad,out,M.side[0],M.side[1],M.nape[1],M.nape[2],M.pit[1],O[0],O[2],X[0],X[2],Z[0],Z[2],...[-1,1].flatMap(e=>[near0,near0+.30*s].map(x=>xOf(cOf(e*x))))),bow?1:0,R,W,R0,RB,base,dir,h,low,ask,Ys)
  for(let i=0;i<R*W;i++)if(!ask[i]||ask[i]===2&&cover&&!cover(xOf(i%W),Ys[i]))low[i]=-9}
 /* plumb (how much wider than the ribs a long robe is, dm; a wide trunk pushes the side out): below the armhole its sides hang down between arm and ribs and do not go out over the elbow, and where the things below it end it hangs on, straight */
 if(plumb)for(let r=0;r<R;r++){if(r>R0&&r<=RB)continue;for(let c=0;c<W;c++){const i=r*W+c,y=base[i*3+1],on=smooth(ARM+.15*k+high,ARM-.35*k+high,y),q=Math.abs(dir[i*3]);if(on>0&&q>.25){const lim=(Math.max(1.52*s+plumb,M.wide(y)+ease+.3*plumb)+.012*(ARM-y)-Math.abs(base[i*3]))/q;if(low[i]>lim)low[i]=mix(low[i],Math.max(.05,lim),on)}if(h[i]<.09&&on>0)low[i]=-9}}
 /* down: the body ends somewhere under the skirts of a coat. From there on the cloth hangs straight down, and is not sucked in under it. How far it stands off there is what the last rows say that still lie on him. */
 const last=down?M.ends+.15*k:-1e9,loose=[];for(let r=0;r<R;r++)if((r<=R0||r>RB)&&base[r*W*3+1]<last){loose.push(r);for(let c=0;c<W;c++)low[r*W+c]=-9}
 const fall=()=>{if(!loose.length)return;const go=(from,to,e)=>{for(let r=from+e;e<0?r>=to:r<=to;r+=e)for(let c=0;c<W;c++)h[r*W+c]=h[from*W+c]},f=loose.filter(r=>r<=R0),b=loose.filter(r=>r>RB);if(f.length&&f.at(-1)<R0)go(f.at(-1)+1,0,-1);if(b.length&&b[0]>RB+1)go(b[0]-1,R-1,1)};
 // Where nothing holds the cloth, begin from the nearest place that does.
 for(let r=0;r<R;r++){let last=-1;for(let c=0;c<W;c++){const i=r*W+c;if(low[i]>-1){if(last<0)for(let q=0;q<c;q++)h[r*W+q]=low[i];else for(let q=last+1;q<c;q++)h[r*W+q]=mix(low[r*W+last],low[i],(q-last)/(c-last));h[i]=low[i];last=c}}if(last>=0)for(let q=last+1;q<W;q++)h[r*W+q]=low[r*W+last]}
 fall();
 // A cloth pulled over the form: every point goes to the middle of its neighbours unless the body is in the way.
 const kernel=SI.kernel?.();if(kernel){const[a,b]=kernel.put([Float32Array,h],[Float32Array,low]);kernel.taut(a.byteOffset,b.byteOffset,R,W,taut);h.set(a)}else for(let t=0;t<taut;t++){for(let q=0;q<R*W;q++){const i=t&1?R*W-1-q:q,r=(i/W)|0,c=i-r*W,L=c?h[i-1]:h[i+1],Q=c<NC?h[i+1]:h[i-1],D=r?h[i-W]:h[i],U=r<R-1?h[i+W]:h[i],a=(L+Q+D+U)/4;h[i]=a>low[i]?a:low[i]}}
 const mid=c=>plumb?1:1-smooth(.75*s,1.1*s,Math.abs(xOf(c)));SI.sew.hang(h,low,Float64Array.from({length:W},(_,c)=>hang*mid(c)),R,W,R0,RB,dy,dyB,R*W)
 /* A stout body has corners (where the chest begins under the shoulder, where the belly begins under the chest) that no lined cloth goes round: it is pressed in one curve, lies on the body where that holds it, and stands off beside it. */
 if(M.stout>.05){const n=Math.round(22*M.stout),pull=(a,b,t)=>{if(kernel){const[x,y]=kernel.put([Float32Array,a],[Float32Array,b]);kernel.taut(x.byteOffset,y.byteOffset,R,W,t);a.set(x)}else for(let e=0;e<t;e++)for(let q=0;q<R*W;q++){const i=e&1?R*W-1-q:q,r=(i/W)|0,c=i-r*W,v=((c?a[i-1]:a[i+1])+(c<NC?a[i+1]:a[i-1])+(r?a[i-W]:a[i])+(r<R-1?a[i+W]:a[i]))/4;a[i]=v>b[i]?v:b[i]}},H=h.slice(),D=new Float32Array(R*W);SI.sew.press(H,base,dir,R,W,n,R*W*3)
  for(let r=0;r<R;r++){const over=r>R0&&r<=RB?smooth(.25,1.0,Math.sin((r-R0)*dp)):0;for(let c=0;c<W;c++){const i=r*W+c,free=over*smooth(near0+.35*s,near0,Math.abs(xOf(c)));H[i]=mix(H[i],h[i],free);if(low[i]>-1)D[i]=Math.max(0,low[i]-.75*ease-H[i])}}
  pull(D,D.slice(),n);pull(D,new Float32Array(R*W).fill(-9),Math.ceil(n/3));for(let i=0;i<R*W;i++)h[i]=H[i]+D[i]*1.12}
 fall();
 // The points, and how far along the cloth each one lies.
 const P=new Float32Array(R*W*3),V=new Float32Array(R*W),vmax=SI.sew.along(base,dir,h,R,W,R0,P,V)
 // The same, evenly spaced along the cloth. Ph tells how far round a point lies: 0 on the chest, PI on the shoulder blades, then on by the dm down the back.
 const dv=.05,v0=M.floor,NV=Math.ceil((vmax-v0)/dv)+2,G=new Float32Array(NV*W*3),Ph=new Float32Array(NV*W);SI.sew.evenly(P,V,v0,dv,dp,dyB,R,W,R0,RB,NV,G,Ph)
 /* at the height where the form is no longer measured straight from the front but round the shoulder, the cloth had an edge right across the chest: the rows there are made one curve */
 {const jc=(Yc-v0)/dv,j0=Math.max(1,Math.round(jc-9)),j1=Math.min(NV-2,Math.round(jc+9));for(let t=0;t<24;t++){let a=G.slice((j0-1)*W*3,j0*W*3);for(let j=j0;j<=j1;j++){const g=.5*Math.exp(-(((j-jc)/5)**2)),o=j*W*3,b=G.slice(o,o+W*3);for(let i=0;i<W*3;i++)G[o+i]=mix(b[i],.5*(a[i]+G[o+W*3+i]),g);a=b}}}
 const Nn=new Float32Array(NV*W*3),frame=()=>SI.sew.facing(G,W,NV,Nn)
 frame();if(fold){for(let j=0;j<NV;j++)for(let c=0;c<W;c++){const o=(j*W+c)*3,q=fold((c/NC*2-1)*XM,v0+j*dv);for(let e=0;e<3;e++)G[o+e]+=Nn[o+e]*q}frame()}
 const cubic=(a,b,c,d,f)=>.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f)
 const T={M,k,s,cm:k*.1,XM,ease,last:last+.45*k,up:()=>0,bow,free}
 if(plumb){let end=-9;if(!Object.keys(ctx.parts||{}).some(q=>/^(chest|outer)_/.test(q)))for(let i=1,p=ctx.shift?.p||[],lo=1e9;i<p.length;i+=3)if(p[i]<lo)end=lo=p[i];/* what hangs by itself is not lifted by the arm beside it, nor by the end of the shift */T.hangs=q=>q[1]<ARM-.3*k+high&&Math.abs(q[0])>1.30*s||q[1]<end+1.1*k}
 // at(x, v, lift): local point and normal
 const over4=(q,y,a,b,c,d,f)=>{const o=y*W;return cubic(G[(o+a)*3+q],G[(o+b)*3+q],G[(o+c)*3+q],G[(o+d)*3+q],f)},lean4=(q,o,b,c,f,g)=>mix(mix(Nn[(o+b)*3+q],Nn[(o+c)*3+q],f),mix(Nn[(o+W+b)*3+q],Nn[(o+W+c)*3+q],f),g)
 T.at=(x,v,lift=0)=>{const a=clamp((x/XM+1)/2*NC,0,NC-.001),b=clamp((v-v0)/dv,0,NV-1.001),i=a|0,j=b|0,f=a-i,g=b-j,i0=Math.max(0,i-1),i2=i+1,i3=Math.min(NC,i+2),j0=Math.max(0,j-1),j3=Math.min(NV-1,j+2),o=j*W,nx=lean4(0,o,i,i2,f,g),ny=lean4(1,o,i,i2,f,g),nz=lean4(2,o,i,i2,f,g),l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1,m=[nx/l,ny/l,nz/l],p=[0,0,0];for(let q=0;q<3;q++)p[q]=cubic(over4(q,j0,i0,i,i2,i3,f),over4(q,j,i0,i,i2,i3,f),over4(q,j+1,i0,i,i2,i3,f),over4(q,j3,i0,i,i2,i3,f),g)+m[q]*lift;return{p,n:m}}
 const col=(x,f)=>{const a=clamp((x/XM+1)/2*NC,0,NC-.001),i=a|0;return mix(f(i),f(i+1),a-i)}
 const ridge=range(W,(_,c)=>{let b=0,m=-1e9;for(let j=0;j<NV;j++){const y=G[(j*W+c)*3+1];if(y>m){m=y;b=j}}return v0+b*dv}),sm=ridge.map((_,c)=>{let t=0,w=0;for(let q=-3;q<=3;q++){const i=clamp(c+q,0,NC);t+=ridge[i];w++}return t/w})
 T.ridge=x=>col(x,c=>sm[c]);T.vAt=(x,Y)=>col(x,c=>{for(let j=1;j<NV;j++){const y=G[(j*W+c)*3+1];if(y>=Y){const z=G[((j-1)*W+c)*3+1];return v0+(j-1+clamp((Y-z)/((y-z)||1)))*dv}}return ridge[c]})
 // Down the back: the cloth length at which the back is at height Y; and where the back ends.
 T.vBack=(x,Y)=>col(x,c=>{let j0=Math.round((ridge[c]-v0)/dv);for(let j=j0+1;j<NV;j++){const y=G[(j*W+c)*3+1];if(y<=Y){const z=G[((j-1)*W+c)*3+1];return v0+(j-1+clamp((z-Y)/((z-y)||1)))*dv}}return v0+(NV-1)*dv})
 // The cloth length on the back half at which column x comes nearest to the height y and depth z.
 T.vNear=(x,y,z)=>{const a=clamp((x/XM+1)/2*NC,0,NC-.001),i=a|0,f=a-i,pt=(j,q)=>mix(G[(j*W+i)*3+q],G[(j*W+i+1)*3+q],f),j0=Math.max(1,Math.round((mix(ridge[i],ridge[i+1],f)-v0)/dv)-5);let best=1e9,v=v0+j0*dv;for(let j=j0;j<Math.min(NV-1,j0+60);j++){const y0=pt(j,1),z0=pt(j,2),dy=pt(j+1,1)-y0,dz=pt(j+1,2)-z0,t=clamp(((y-y0)*dy+(z-z0)*dz)/(dy*dy+dz*dz||1)),e=(y0+dy*t-y)**2+(z0+dz*t-z)**2;if(e<best){best=e;v=v0+(j+t)*dv}}return v}
 T.phi=(x,ph)=>col(x,c=>{for(let j=1;j<NV;j++)if(Ph[j*W+c]>=ph){const a=Ph[(j-1)*W+c];return v0+(j-1+(ph-a)/((Ph[j*W+c]-a)||1))*dv}return v0+NV*dv})
 // lengths across the chest, for the cloth's own pattern
 const jc=Math.round((M.pit[1]-.45*k-v0)/dv),ul=new Float32Array(W);for(let c=1;c<W;c++){const a=(jc*W+c)*3,b=a-3;ul[c]=ul[c-1]+Math.hypot(G[a]-G[b],G[a+1]-G[b+1],G[a+2]-G[b+2])}T.u=x=>col(x,c=>ul[c]-ul[NC/2])
 // How much higher than the form the fronts of this garment lie, because something below lifts them: buttons, braid and lapels rest on that.
 const RC=.09*s,RN=Math.ceil(2*XM/RC)+2,RM=Math.ceil((vmax-v0)/RC)+2;let sum=null,wt=null
 T.lifted=(at,h)=>{if(!sum){sum=new Float32Array(RN*RM);wt=new Float32Array(RN*RM)}at.forEach(([x,v],i)=>{const a=clamp((x+XM)/RC,0,RN-1.01),b=clamp((v-v0)/RC,0,RM-1.01),c=a|0,d=b|0;for(const[e,f]of[[0,0],[1,0],[0,1],[1,1]]){const w=(e?a-c:1-a+c)*(f?b-d:1-b+d),q=(d+f)*RN+c+e;sum[q]+=h[i]*w;wt[q]+=w}})}
 T.extra=(x,v)=>{if(!sum)return 0;const a=clamp((x+XM)/RC,0,RN-1.01),b=clamp((v-v0)/RC,0,RM-1.01),c=a|0,d=b|0;let t=0,n=0;for(const[e,f]of[[0,0],[1,0],[0,1],[1,1]]){const q=(d+f)*RN+c+e;if(wt[q]>.02){const w=(e?a-c:1-a+c)*(f?b-d:1-b+d);t+=sum[q]/wt[q]*w;n+=w}}return n>.02?t/n:0}
 T.on=(x,v,lift=0)=>T.at(x,v,lift+T.extra(x,v))
 return T}

/* ------------------------------------------------------------------ pieces */
// rows of local points -> mesh in the world, with cloth coordinates of our own if given
const sheet=(T,rows,{mat,uv,closed=false}={})=>{const m=SI.grid(rows.map(r=>r.map(p=>T.M.world(p))),{mat,closed});if(uv){const C=rows[0].length,Wd=closed?C+1:C;for(let r=0;r<rows.length;r++)for(let c=0;c<Wd;c++){const q=uv(r,c%C);m.uv[(r*Wd+c)*2]=q[0];m.uv[(r*Wd+c)*2+1]=q[1]}}return m}
// The lower front of a turned-down shirt collar that is already on, as local points: the foremost one in every small square.
const collarTips=(T,ctx)=>{const o=ctx.parts?.neck_turned_collar;if(!o)return null;if(T.tips)return T.tips;const M=T.M,best=new Map();for(const m of(Array.isArray(o)?o:o.meshes||[]).flat())if(m?.p)for(let i=0;i<m.p.length;i+=3){if(m.p[i+1]>M.pit[1]+.30*T.k)continue;const q=M.loc([m.p[i],m.p[i+1],m.p[i+2]]),c=Math.round(q[0]/.03)*1000+Math.round((q[1]-M.pit[1])/.03),b=best.get(c);if(q[2]>M.side[2]&&(!b||q[2]>b[2]))best.set(c,q)}const a=[...best.values()];a.z=M.side[2];a.y=Math.min(...a.map(q=>q[1]));a.y1=Math.max(...a.map(q=>q[1]));return T.tips=a}
// The nearest of the points [number, [x, y, z]] as seen from the front (less than .22 off; depth counts a little; of two alike the first): they stand in a row from left to right, and the search goes out from the place asked about.
const nearestOf=L=>{L.sort((a,b)=>a[1][0]-b[1][0]);const n=L.length,I=Int32Array.from(L,l=>l[0]),X=Float64Array.from(L,l=>l[1][0]),Y=Float64Array.from(L,l=>l[1][1]),Z=Float64Array.from(L,l=>l[1][2]);return e=>{const ex=e[0],ey=e[1],ez=e[2];let lo=0,hi=n,b=.05,at=-1;while(lo<hi){const m=(lo+hi)>>1;if(X[m]<ex)lo=m+1;else hi=m}
 for(const s of[1,-1])for(let j=s>0?lo:lo-1;j>=0&&j<n;j+=s){const x=X[j]-ex,xx=x*x;if(xx>b)break;const y=Y[j]-ey,q=xx+y*y;if(q<=b){const z=Z[j]-ez,d=q+z*z*.1;if(d<b||d===b&&I[j]<at){b=d;at=I[j]}}}return at}}
// What is lifted takes its neighbours along (twice) and is then smoothed (twice): a[row * C + column].
const eased=(a,C,R)=>{let b=new Float64Array(a.length);for(let t=0;t<4;t++){for(let r=0,i=0;r<R;r++)for(let c=0;c<C;c++,i++){const v=a[i],l=c?a[i-1]:v,q=c<C-1?a[i+1]:v,u=r?a[i-C]:v,d=r<R-1?a[i+C]:v;b[i]=t<2?Math.max(v,l*.8,q*.8,u*.8,d*.8):(v*2+l+q+u+d)/6}const o=a;a=b;b=o}return a}
/* A piece of the body of a garment. x0(v), x1(v): its left and right edge as seen from the front (x grows to the right of the picture's
   mirror: the sitter's left). top(w): cloth length of the upper edge at w 0..1 across. */
const panel=(T,{x0,x1,v0=T.M.floor,top,lift=()=>0,mat,nu=44,nv=64,thick=.035,turnU=0,ws=null,vs=null,solid=null,gap=.02,clear=null,place=null,note=null,tips=null})=>{const Wn=ws||range(nu+1,w=>w),Vn=vs||range(nv+1,t=>t),pts=[],q=[],q0=[],free=[],ns=[];/* at the end of an armhole the side leaps out within a row or two. The cloth beside the seam follows it, and the rest of the row stays where it was: a whole row pulled aside showed as a line across the chest */const calm=v=>{let a=0;for(let i=-4;i<=4;i++)a+=x1(Math.max(v0,v+i*.16*T.k));return a/9};for(const t of Vn){const row=[],qq=[];for(const w of Wn){let x,v;if(place)[x,v]=place(w,t);else{v=mix(v0,top(w),t);const a=x0(v),b=x1(v),c=calm(v);x=mix(a,c,w)+(b-c)*w**4}const e=T.at(x,v,lift(x,v,w,t));row.push(e.p);q0.push([x,v]);ns.push(e.n);free.push(solid?clear?clear(x,v):1:0);qq.push([T.u(x)+turnU,v])}pts.push(row);q.push(qq)}
 if(solid){// Where what is worn below comes too near, the cloth is lifted over it as a whole, not point by point; a second look finds what still sticks out.
  const C=Wn.length,Rr=Vn.length,all=new Float32Array(C*Rr);for(let turn=0;turn<2;turn++){let any=false,a=free.map((w,i)=>{if(w<=.01)return 0;if(T.hangs?.(pts[(i/C)|0][i%C])||pts[(i/C)|0][i%C][1]<T.last/* the rim of what is under it is no body */)return 0;const d=solid.at(...T.M.world(pts[(i/C)|0][i%C]));if(d>=(turn?gap*.3:gap)||d<=-.25)return 0;any=true;return(turn?Math.max(w,.7):w)*(T.last>-1e8?smooth(T.last,T.last+.5*T.k,pts[(i/C)|0][i%C][1]):1)/* and not from one row to the next: that was a line across the chest */*Math.min(.16,gap-d)});
   // The thin points of a shirt collar slip through the grid of the solid; they are looked at one by one.
   if(tips&&tips.length){const near=[];for(let i=0;i<free.length;i++){const o=pts[(i/C)|0][i%C];if(free[i]>.01&&o[2]>tips.z&&o[1]>tips.y-.2&&o[1]<tips.y1+.2)near.push([i,o])}const close=nearestOf(near);for(const e of tips){const at=close(e);if(at<0)continue;const o=pts[(at/C)|0][at%C],h=dot(sub(e,o),ns[at])+.030;if(h>0&&h<.3){a[at]=Math.max(a[at],h*1.25);any=true}}}
   if(!any)break
   a=eased(a,C,Rr);for(let r=0;r<Rr;r++)for(let c=0;c<C;c++){const i=r*C+c,h=a[i];if(h>.001){pts[r][c]=add(pts[r][c],ns[i],h);all[i]+=h}}}
  if(note)note(q0,all)}
 const m=sheet(T,pts,{mat,uv:(r,c)=>q[r][c]});return thick?thicken(m,thick):m}
/* Where the sleeve is set in: x on the sitter's side at cloth length v, in front and (past the shoulder line vr) down the back, where the
   armhole is flatter. low: how much deeper than the armpit it reaches; q: how round the bottom is. */
const armhole=(T,wide=0,midAt=1.53,low=0,under=false,round=.46)=>{const{M,s,k}=T,more=clamp((M.fold[0]-1.54*s)/(.14*s),0,1.4)/* on a stout body the chest reaches further out before the arm: the seam goes where the fold is, and its lower end lies under the arm */,va=M.under[1]-(.06+low+.16*more)*k,tip=Math.min(M.tip[0]+(under?-.04:.14)*s+(under?0:wide),2.06*s),vr=T.ridge(tip),q=(round+.16*more)*k,mid=s*midAt+.16*s*more,midB=Math.min(tip-.04*s,mid+.12*s),vb=Math.max(vr+.6*k,T.vBack(midB,va)),lim=under?1.36*s:99,low1=Math.min(lim,T.XM*.95);// under: a coat comes over it; then it ends before the arm, out of sight
 return Object.assign(v=>{const back=v>vr;if(back?v>vb:v<va)return under?low1:mix(Math.min(low1,T.XM*.84),low1,smooth(0,.5*k,back?v-vb:va-v));const t=back?clamp((vb-v)/(vb-vr)):clamp((v-va)/(vr-va)),m=back?midB:mid,x=m+(tip-m)*t**(back?1.8:2.4),b=clamp(back?(v-vb+q)/q:(va+q-v)/q);return Math.min(lim+(t>.5?(t-.5)*2*(tip-lim):0),x+(T.XM*.84-x)*(1-Math.sqrt(1-b*b)))},{va,vr,vb,tip,round:q})}

/* A set-in sleeve: it starts exactly on the armhole seam, rolls over the shoulder (head: how full the sleeve head is) and falls as a tube
   round the arm. Extra length and width make real folds when the cloth is let fall (drape). */
const sleeve=(T,ctx,side,hole,{ease=.10,head=.05,mat,wide=0,slack=.05,steps=26,bend=.35,seed=1,fine=true,thick=.03,rows=22,cols=22,lay=0,solid=ctx.solid}={})=>{
 const{M,s,k}=T,A2=cols,MC=A2*2,rnd=ctx.rnd('sleeve'+side+seed),flip=q=>[q[0]*side,q[1],q[2]],W=q=>M.world(flip(q))
 const seam=back=>{const end=back?hole.vb:hole.va,r=(back?-1:1)*hole.round*.92,cut=q=>{const v=q<.72?mix(hole.vr,end+r,q/.72):end+r*(1-Math.sin((q-.72)/.28*PI/2));return[hole(back?Math.max(v,hole.vr+1e-4):v),v]};return resample(range(48,q=>{const[x,v]=cut(q),e=T.at(side*(x-.05*s),v,-.032*k);return[...flip(e.p),...flip(e.n)]}),A2+1)},F=seam(false),K=seam(true),A=range(MC,(_,i)=>i===A2?lerp(F[A2],K[A2],.5):i<A2?F[i]:K[MC-i])
 const S0=M.shoulder,E=M.elbow,d=unit(sub(E,S0)),o=unit(sub([1,0,0],mul(d,d[0]))),f=[0,0,1],a0=S0[1]-M.under[1]+.16*k,/* to the lower edge of the picture, but no further than to the wrist */a1=Math.min((S0[1]-M.cuts)/-d[1],len(sub(E,S0))*2.0),J=Math.round(rows*clamp((a1-a0)/(3.9*k),1,1.4)),H=12
 // The arm with what it already wears, measured from its axis.
 const rad=range(J,t=>{const a=mix(a0,a1,t),c=add(S0,d,a);return range(MC,(_,i)=>{const q=i/MC*2*PI,w=add(mul(o,Math.cos(q)),f,Math.sin(q));let r=.12*s;for(;r<.95*s;r+=.035){const p=W(add(c,w,r));if(solid.at(...p)>0)break}return Math.min(r,s*mix(.95,.58,smooth(.1,-.8,Math.cos(q))))})})
 for(let t=0;t<6;t++)for(let j=0;j<J;j++){const r=rad[j].slice();for(let i=0;i<MC;i++){const v=(r[(i+MC-1)%MC]+r[(i+1)%MC]+r[i]*2)/4,u=rad[Math.max(0,j-1)][i],w=rad[Math.min(J-1,j+1)][i];rad[j][i]=v*.6+(u+w)*.2}}
 /* from the elbow on it narrows: what a ray meets there further out is no arm but the hip beside it */
 for(let j=1;j<J;j++){const w=(a1-a0)/J,low=mix(a0,a1,j/(J-1))>len(sub(E,S0))*1.02;for(let i=0;i<MC;i++)rad[j][i]=low?Math.max(rad[j][i]>rad[j-1][i]?0:rad[j][i],rad[j-1][i]-.07*w):Math.max(rad[j][i],rad[j-1][i]-.05*w)}
 const ring=(a,j)=>{const c=add(S0,d,a);return range(MC,(_,i)=>{const q=i/MC*2*PI,r=rad[j][i]+ease+wide*smooth(0,.6,(a-a0)/(a1-a0));return add(c,add(mul(o,Math.cos(q)),f,Math.sin(q)),r)})}
 const B=ring(a0,0),pts=[];for(let j=0;j<H;j++){const t=j/H,t2=t*t,t3=t2*t,h0=2*t3-3*t2+1,h1=t3-2*t2+t,h2=3*t2-2*t3,h3=t3-t2;pts.push(range(MC,(_,i)=>{const q=i/MC*2*PI,D=len(sub(B[i],A[i])),up=Math.max(0,Math.cos(q)),an=A[i].slice(3),n=unit(lerp([.80+an[0]*.3,an[1]*(.02+head*4)*up-.25*Math.max(0,-Math.cos(q)),an[2]*.75],d,lay*up));return range(3,(_,e)=>h0*A[i][e]+h1*n[e]*D*(.42+.30*up+head*2*up)+h2*B[i][e]+h3*d[e]*D*(1.15))}))}
 for(let j=0;j<J;j++)pts.push(ring(mix(a0,a1,j/(J-1)),j))
 const turned=pts.map(r=>[...r.slice(A2),...r.slice(0,A2)]);let m=SI.grid((side>0?turned:turned.map(r=>[r[0],...r.slice(1).reverse()])).map(r=>r.map(W)).reverse(),{closed:true,mat})
 // The rows run from the wrist up, so the triangles are turned round: a cloth faces outwards, or everything laid over it would keep far off.
 for(let i=0;i<m.idx.length;i+=3){const q=m.idx[i+1];m.idx[i+1]=m.idx[i+2];m.idx[i+2]=q}m.n=null
 const C=m.cols,Rw=m.rows,L=new Float32Array(Rw);for(let r=1;r<Rw;r++)L[r]=L[r-1]+len(sub(pts[Rw-1-r][0],pts[Rw-r][0]));for(let r=0;r<Rw;r++)for(let c=0;c<C;c++){m.uv[(r*C+c)*2]=c/MC*3.3*s;m.uv[(r*C+c)*2+1]=L[r]}
 if(steps){const pins={};for(let c=0;c<C;c++){pins[(Rw-1)*C+c]=true;pins[(Rw-2)*C+c]=true;const b=c*3;pins[c]=[m.p[b],m.p[b+1]+slack,m.p[b+2]]}
  const n=ctx.noise3;for(let i=0;i<m.p.length/3;i++){const b=i*3,q=(n(m.p[b]*3+7*side,m.p[b+1]*3,m.p[b+2]*3+seed)-.5)*.05;for(let e=0;e<3;e++)m.p[b+e]+=q*(e?1:side)}
  m=SI.drape(ctx,m,{pins,steps,bend,gravity:.006,gap:.05,solid,shrink:()=>1+slack*.5,iterations:5});
  /* the net is coarse, and cloth that is pushed together both ways stands up in every second row and column: that chequer is smoothed away, the folds across the arm stay */{const q=m.p,ring=c=>(c+MC)%MC;for(let t=0;t<5;t++){const b=q.slice();for(let r=1;r<Rw-2;r++)for(let c=0;c<C;c++){const o=(r*C+c)*3,l=(r*C+ring((c%MC)-1))*3,h=(r*C+ring((c%MC)+1))*3,u=o-C*3,w=o+C*3,g=t<2?.25:0;for(let e=0;e<3;e++)q[o+e]=b[o+e]*(.5-g*.5)+.25*(b[l+e]+b[h+e])+g*.25*(b[u+e]+b[w+e])}}m.n=null}}
 if(head<=.04&&!lay)flatHead(T,m,solid,H,hole);
 if(fine)m=weldRefine(m);
 /* where the seam turns in under the arm the cloth has no room and crumples: there it is pressed flat, before and after it is moved off what lies below. The seam itself stays where it was sewn. */let pit=null;if(fine){const R=SI.rim(m),turns=[[hole(hole.va+hole.round*.8),hole.va+hole.round*.8,1],[hole(hole.vb-hole.round*.8),0,-1]];turns[1][1]=T.at(side*turns[1][0],hole.vb-hole.round*.8).p[1];pit=Float32Array.from({length:m.p.length/3},(_,i)=>{if(R[i])return 0;const l=M.loc([m.p[i*3],m.p[i*3+1],m.p[i*3+2]]);let t=0;for(const[x,y,e]of turns)if(l[2]*e>-.2*k)t=Math.max(t,1-smooth(.25*k,.75*k,Math.hypot(Math.abs(l[0])-x,l[1]-y)));return t});flatPit(m,pit,16)}
 if(thick){m=offSkin(T,solid,m);if(pit)flatPit(m,pit,8)}
 return thick?lined(m,thick):m}
/* In the armpit a sleeve has no room: quilting or folds would run through themselves there. Where tight[i] > 0 the cloth is pressed flat. A tube is closed by a second row of the same points: they stay together. */
const flatPit=(m,tight,times=14)=>{const p=m.p,at=new Map(),pair=new Map(),ids=[];for(let i=0;i<tight.length;i++){if(!(tight[i]>.3))continue;ids.push(i);const o=i*3,q=Math.round(p[o]*4e3)*7+Math.round(p[o+1]*4e3)*7e5+Math.round(p[o+2]*4e3)*7e10;if(at.has(q)){pair.set(i,at.get(q));pair.set(at.get(q),i)}else at.set(q,i)}if(!ids.length)return m
 const{at:s,to}=SI.around(m.idx,p.length/3),R=SI.rim(m),from=[0],near=[];for(const i of ids){const j=pair.get(i);for(const a of j===undefined?[i]:[i,j])for(let h=s[a];h<s[a+1];h++)if(j!==undefined||!R[i]||R[to[h]])near.push(to[h]*3);from.push(near.length)}
 const T=new Float32Array(ids.length*3);for(let t=0;t<times;t++){for(let n=0;n<ids.length;n++){const o=ids[n]*3,a=from[n],b=from[n+1],c=b-a;let x=0,y=0,z=0;for(let h=a;h<b;h++){const q=near[h];x+=p[q];y+=p[q+1];z+=p[q+2]}const k=c>1?.6:0,d=c||1;T[n*3]=p[o]+(x/d-p[o])*k;T[n*3+1]=p[o+1]+(y/d-p[o+1])*k;T[n*3+2]=p[o+2]+(z/d-p[o+2])*k}for(let n=0;n<ids.length;n++)p.set(T.subarray(n*3,n*3+3),ids[n]*3)}m.n=null;return m}
/* A plain set-in sleeve goes on from the shoulder line. On top of the shoulder it may lie no further off the body than its seam does, nor above
   the line on which the shoulder comes down to the seam, or it would stand up beside the seam like a small puff.
   m: the draped tube, rows from the wrist up to the seam, columns beginning under the arm. */
const flatHead=(T,m,solid,H,hole)=>{const{k,s,M}=T,C=m.cols,R=m.rows,N=H+4,p=m.p,x1=hole.tip-.55*s,down=clamp((T.at(x1,T.ridge(x1)).p[1]-T.at(hole.tip,T.ridge(hole.tip)).p[1])/(hole.tip-x1),.25,.7),pt=(j,c)=>{const o=((R-1-j)*C+c)*3;return[p[o],p[o+1],p[o+2]]},side=q=>Math.abs(M.loc(q)[0]),off=range(N,(_,j)=>range(C,(_,c)=>solid.at(...pt(j,c))))
 let E=range(N,(_,j)=>range(C,(_,c)=>{if(!j)return 0;const q=pt(j,c),q0=pt(0,c),d=off[j][c],d0=clamp(off[0][c],.02*k,.18*k),line=q[1]-(q0[1]-down*Math.max(0,side(q)-side(q0)));return Math.max(0,d-mix(d0,Math.min(d0,.055*k),smooth(0,.55,j/H)),Math.min(line*.9,d-.035*k)*(line<.25*k?1:0))*smooth(.15,.75,-Math.cos(c/(C-1)*2*PI))*(1-smooth(H*.55,N-1,j))}))
 for(let t=0;t<2;t++)E=E.map((r,j)=>r.map((v,c)=>j?(v*3+E[j-1][c]*(j>1)+(E[j+1]?.[c]??0)+r[(c+C-2)%(C-1)]+r[(c+1)%(C-1)])/(j>1?7:6):0))
 for(let j=1;j<N;j++)for(let c=0;c<C;c++){const h=Math.min(.18*k,E[j][c]),o=((R-1-j)*C+c)*3;if(h<.001)continue;const n=solid.out(p[o],p[o+1],p[o+2]);for(let e=0;e<3;e++)p[o+e]-=n[e]*h}m.n=null}
// A sleeve gets its thickness on the outside: the inner side is what was laid over the arm.
const lined=(m,t)=>{const n=m.n||SI.meshNormals(m),p=m.p.slice();for(let i=0;i<p.length;i++)p[i]+=n[i]*t;return thicken({...m,p,n},t)}
// Moves a sleeve off whatever is worn below it, up to the shoulder.
const offSkin=(T,solid,m,gap=.028,times=3)=>{for(let q=0;q<times;q++)m=offOnce(T,solid,m,gap);return m}
const offOnce=(T,solid,m,gap)=>{const n=m.p.length/3,M=T.M;SI.sew.off(solid,m.p,m.idx,M.axes[0],M.axes[1],gap,M.under[1]+.95*T.k,T.k,T.s,M.tip[1],n,n*3,n*3,n);return m}
// Subdivision for closed tubes: weld the seam first, keep separate cloth coordinates is not needed because the seam sits under the arm.
const weldRefine=m=>{const C=m.cols,R=m.rows,map=new Int32Array(R*C),p=[],uv=[];let n=0;for(let r=0;r<R;r++)for(let c=0;c<C;c++){const i=r*C+c;if(c===C-1){map[i]=map[r*C];continue}map[i]=n++;p.push(m.p[i*3],m.p[i*3+1],m.p[i*3+2]);uv.push(m.uv[i*2],m.uv[i*2+1])}
 // refine the welded shape for smooth points, and the unwelded one for the pattern
 const a=SI.refine({p:new Float32Array(p),uv:new Float32Array(uv),idx:m.idx.map(i=>map[i]),mat:m.mat}),b=SI.refine({p:m.p,uv:m.uv,idx:m.idx,mat:m.mat}),N=b.p.length/3,q=new Float32Array(N*3),nn=new Float32Array(N*3),na=SI.normals(a.p,a.idx);for(let i=0;i<b.idx.length;i++)for(let e=0;e<3;e++){q[b.idx[i]*3+e]=a.p[a.idx[i]*3+e];nn[b.idx[i]*3+e]=na[a.idx[i]*3+e]}return{p:q,n:nn,uv:b.uv,idx:b.idx,mat:m.mat}}


/* The neckline of a coat or waistcoat: half of it, from the pit of the neck over the shoulder to the nape, in chart coordinates.
   kx: where it crosses the shoulder. It moves outwards until it clears collar and neckcloth. */
const clearNeck=(T,ctx,extra=.03)=>{const{M,k,s}=T;let x=M.side[0]+extra*k;for(;x<M.side[0]+.22*s;x+=.02){let ok=true;for(const sd of[1,-1])for(const z of[-.15,0,.15]){const q=T.at(sd*x,T.ridge(x)+z*s);if(ctx.solid.at(...M.world(add(q.p,[0,.07*k,0])))<.012)ok=false}if(ok)break}return x}
const neckline=(T,kx,drop=0,nape=.20)=>{const{M,k,s}=T,vp=T.vAt(0,M.pit[1])-drop,vr=T.ridge(kx),A=T.at(kx,vr).p,Z=T.at(0,T.vBack(0,M.nape[1]+nape*k)).p,B=range(25,q=>{const a=q*PI/2,x=kx*Math.cos(a)**.95,t=Math.sin(a);return[x,q<=0?vr:T.vNear(x,mix(A[1],Z[1],t),mix(A[2],Z[2],t))]})
 // Behind, in chart coordinates: q 0 at the shoulder, 1 at the nape. away(q, d): the place d dm further out from the neck, along the cloth.
 const back=q=>{const i=Math.min(23,Math.floor(clamp(q)*24));return lerp(B[i],B[i+1],clamp(q)*24-i)},step=([x,v],d,q)=>{const p=T.at(x,v).p,e=.03,X=sub(T.at(x+e,v).p,p).map(c=>c/e),V=sub(T.at(x,v+e).p,p).map(c=>c/e),D=unit([p[0],0,p[2]-M.side[2]*.5]),a=dot(X,X),b=dot(X,V),c=dot(V,V),f=dot(D,X),g=dot(D,V),h=a*c-b*b||1;let m=(f*c-g*b)/h,n=(g*a-f*b)/h;m*=1-smooth(.93,1,q);n=mix(n,Math.max(.2,n),q);const l=len(add(mul(X,m),V,n))||1;return[x+m*d/l,v+n*d/l]}
 const away=(q,d)=>{let p=back(q);for(let i=0;i<3;i++)p=step(p,d/3,q);return p}
 // the upper edge of the back: the neck seam, then the shoulder seam a little behind the ridge
 const topBack=x=>{x=Math.abs(x);if(x>=kx)return T.ridge(x)+.10*k*smooth(kx,kx+.3*s,x);let i=0;while(i<23&&B[i+1][0]>x)i++;return mix(B[i][1],B[i+1][1],clamp((B[i][0]-x)/((B[i][0]-B[i+1][0])||1)))}
 return{kx,vp,vr,vn:B[24][1],back,away,topBack,front:q=>[kx*Math.sin(q*PI/2)**.95,mix(vp,vr,(1-Math.cos(q*PI/2))**1.05)],
  // x of the neck edge in front at cloth length v
  x:v=>{if(v<=vp)return 0;if(v>=vr)return kx;const c=1-((v-vp)/(vr-vp))**(1/1.05);return kx*Math.sqrt(Math.max(0,1-c*c))**.95}}}

/* The side seam. Front and back are laid on the body by themselves, and on a narrow waist or over a waistcoat one of them stands further out: the slit between them would show what is under it. Both edges go to the outer of the two places, and the cloth beside them goes along, less and less. */
const joined=({loc,turn,under,k},front,back,sd)=>{const reach=.55*k,top=under[1]-.10*k,side=m=>sd>0?m.cols-1:0,line=m=>range(m.rows,(_,r)=>{const o=(r*m.cols+side(m))*3;return loc([m.p[o],m.p[o+1],m.p[o+2]])}),at=(E,y)=>{let near=null;for(let i=0;i<E.length;i++){const b=E[i],a=E[i-1]||b;if((a[1]-y)*(b[1]-y)<0)return lerp(a,b,(y-a[1])/(b[1]-a[1]));if(Math.abs(b[1]-y)<Math.abs((near?.[1]??1e9)-y))near=b}return Math.abs(near[1]-y)<.3*k?near:null},A=line(front),B=line(back);
 for(const[m,E,O]of[[front,A,B],[back,B,A]]){const h=m.rows*m.cols,in_=sd>0?1:-1;E.forEach((e,r)=>{const o=at(O,e[1]),w=o?smooth(top,top-.35*k,e[1]):0;if(!w)return;const lap=m===back?1:-1/* the front lies over the back by a finger's breadth */,d=turn([(sd*Math.max(sd*e[0],sd*o[0])-sd*.012*k*(lap+1)-e[0])*w,0,((o[2]-e[2])/2+lap*.07*k)*w]);let l=0;for(let i=0;i<m.cols;i++){const j=(r*m.cols+side(m)-in_*i)*3;if(i){const q=j+in_*3;l+=Math.hypot(m.p[j]-m.p[q],m.p[j+1]-m.p[q+1],m.p[j+2]-m.p[q+2])}const g=smooth(reach,0,l);if(!g)break;for(let t=j;t<m.p.length;t+=h*3/* the lining goes along */)for(let a=0;a<3;a++)m.p[t+a]+=d[a]*g}});m.n=null}}
/* The body of a garment: two fronts, from the edge to the side and up to the shoulder, and the back in two halves.
   edge(v): x of the front edge and the neck edge on each side. lap: how much the left front lies above the right one. */
const fronts=(T,ctx,{N,hole,edge,edgeR=edge,over=0,lap=0,mat,thick=.035,nu=46,nv=70,lift=null,seam=0,bare=false,room=0}={})=>[1,-1].flatMap(sd=>{const{M,k,s}=T,L0=sd>0?edge:edgeR,L=v=>v>N.vr?N.kx:L0(v),ws=range(nu+1,w=>w),r=bare?0:.10*s,sunk=v=>smooth(hole.va+.45*k,hole.va+.95*k,v)*smooth(hole.vb-.45*k,hole.vb-.95*k,v),X=v=>hole(v)+r*(.12+.88*sunk(v)),up=x=>sd>0?lap*smooth(over+.55*k,over+.10*k,x):0;if(sd>0)T.up=x=>x>-over-.02?up(x):0;
 const tips=collarTips(T,ctx),how={mat,thick,solid:ctx.solid,gap:.028*k+thick*.5+room,tips,clear:(x,v)=>{const u=Math.abs(x);if(u>=hole(v)-.03*k||T.free(x,v))return 0;
   // Near the neck the form already leaves room; there the cloth must stay smooth.
   const neck=smooth(N.kx+.55*s,N.kx+.15*s,u)*smooth(.75*k,.35*k,Math.abs(v-N.vr));return Math.max(smooth(1.55*s,1.25*s,u),smooth(hole.va-.05*k,hole.va-.45*k,v),smooth(hole.vb+.05*k,hole.vb+.45*k,v))*(1-.85*neck)},
  lift:(x,v)=>up(sd*x)*smooth(N.vr+.1*k,N.vr-.2*k,v)-(bare?0:.14)*k*smooth(-.012,.06*s,sd*x-hole(v))*smooth(hole.va-.03*k,hole.va+.05*k,v)*smooth(hole.vb+.05*k,hole.vb-.05*k,v)+(lift?lift(sd*x,v,sd):0)-(seam?seam*Math.exp(-(((v-T.ridge(x)-.02)/.03)**2)):0)}
 // The front lies on level rows up to the pit of the neck and on close rows round the neckline; only the columns next to an edge follow it.
 const knot=N.vp-.02*k,xm=Math.max(.95*s,N.kx+.10*s),xr=Math.max(1.42*s,xm+.32*s),cut=.55,across=(w,a,b)=>{const u=(w-cut)/(1-cut),m=Math.max(xm,a+.08*s)/* a front that stands far open */,r=m>xm?Math.min(Math.max(xr,m+.2*s),Math.max(m,b-.02*s)):xr;return w<cut?mix(a,m,w/cut):m+(r-m)*u+(b-r)*u**2.3},rowsTo=(a,b,d)=>{const n=Math.max(1,Math.ceil((b-a)/d*nv/70));return range(n,(_,i)=>mix(a,b,i/n))},v1=hole.va-.05*k,v2=Math.min(knot-.1*k,hole.va+hole.round),low=[...rowsTo(M.floor,v1,.085*k),...rowsTo(v1,v2,.036*k),...rowsTo(v2,knot,.085*k)],high=22
 const front=panel(T,{ws,vs:range(low.length+high+1,(_,i)=>i),note:T.lifted,place:(w0,i)=>{const w=sd>0?w0:1-w0,v=i<low.length?low[i]:mix(knot,N.topBack(across(w,N.kx,hole.tip+r))+.05*k,((i-low.length)/high)**1.5);return[sd*across(w,L(v),X(v)),v]},...how})
 // The back: from the neck and shoulder seam down to level rows, close together where the armhole turns under the arm.
 const vq=Math.max(hole.vb-hole.round,N.vn+.12*k),vw=Math.max(vq+.05*k,hole.vb+.06*k),turn=rowsTo(vq,vw,.036*k),na=10,nc=13
 const back=panel(T,{ws:range(Math.round(nu*.75)+1,w=>w),vs:range(na+turn.length+nc+1,(_,i)=>i),place:(w0,i)=>{const w=sd>0?w0:1-w0,xt=across(w,0,hole.tip+r),v=i<na?mix(N.topBack(xt),vq,i/na):i<na+turn.length?turn[i-na]:mix(vw,Math.max(vw+.1*k,T.vBack(Math.min(xt,s),M.floor+.02)),((i-na-turn.length)/nc)**1.15);return[sd*across(w,0,X(Math.max(v,hole.vr+.001))),v]},...how})
 joined(M,front,back,sd);return[front,back]})

/* ------------------------------------------------------------------ buttons
   Flat sewn buttons have a rim, a dished middle and four holes with thread; metal ones are domes with a turned edge; covered ones carry the cloth. */
const button=(T,x,v,r,{kind='flat',mat,lift=.03,thread,holes=4,tilt=0,seed=0})=>{const q=T.on(x,v,lift),n=T.M.turn(q.n),at=T.M.world(q.p),a=unit(cross([0,1,0],n)),b=cross(n,a),out=[],ring=(R,H,m=22)=>range(m,(_,j)=>{const g=j/m*2*PI;return add(add(add(at,a,R*r*Math.cos(g)),b,R*r*Math.sin(g)),n,H*r)})
 const prof=kind==='dome'?[[1,0],[1.02,.08],[1,.17],[.93,.21],[.90,.22],[.80,.40],[.62,.54],[.38,.63],[.16,.665],[.001,.67]]:kind==='ball'?[[.55,0],[.86,.28],[1,.66],[.94,1.02],[.74,1.36],[.45,1.56],[.2,1.65],[.001,1.67]]:kind==='cloth'?[[.94,0],[1.01,.10],[.99,.22],[.88,.35],[.66,.46],[.38,.53],[.16,.555],[.001,.56]]:[[.95,0],[1,.05],[1,.17],[.95,.24],[.86,.26],[.78,.23],[.70,.17],[.45,.15],[.2,.145],[.001,.145]]
 const m=SI.grid(prof.map(([R,H])=>ring(R,H)),{closed:true,mat});for(let i=0,w=m.cols;i<m.uv.length/2;i++){const[R]=prof[Math.floor(i/w)],g=(i%w)/(w-1)*2*PI;m.uv[i*2]=x+R*r*Math.cos(g)+seed*.37;m.uv[i*2+1]=v+R*r*Math.sin(g)+seed*.21}m.fine=true;out.push(m)
 if(kind==='flat'&&r>.045&&holes){const h=[[1,1],[1,-1],[-1,1],[-1,-1]].slice(0,holes).map(([c,d])=>add(add(add(at,a,c*r*.21),b,d*r*.21),n,r*.17)),th={kind:'linen',col:SI.linear(thread||'#1c1a19'),shine:.1,rough:.9,id:mat.id};for(const[i,j]of holes===4?[[0,3],[1,2]]:[[0,1]])out.push(SI.tube([add(h[i],n,-r*.05),add(lerp(h[i],h[j],.3),n,r*.035),add(lerp(h[i],h[j],.7),n,r*.035),add(h[j],n,-r*.05)],r*.055,{sides:5,mat:th}))}
 return out}
/* A worked buttonhole: a narrow ring of stitches round a dark slit. dir: angle of the slit on the cloth. */
const buttonhole=(T,x,v,L,{col='#1a1918',lift=.012,dir=0,wide=.020})=>{const c=Math.cos(dir),d=Math.sin(dir),P=range(26,(_,i)=>{const g=i/26*2*PI,a=Math.cos(g),e=Math.sin(g),u=(Math.sign(a)*Math.abs(a)**.45)*L/2,w=Math.sign(e)*Math.abs(e)**.7*wide*.62;return[x+u*c-w*d,v+u*d+w*c]}),W=([a,b],l)=>T.M.world(T.on(a,b,l).p),ring=SI.tube([...P,P[0]].map(q=>W(q,lift)),wide*.42,{sides:6,mat:{kind:'silk',col:SI.linear(col),shine:.25,rough:.6,id:39}}),slit=SI.grid([-1,1].map(e=>range(8,t=>{const u=(t-.5)*L*.92,w=e*wide*.25;return W([x+u*c-w*d,v+u*d+w*c],lift)})),{mat:{kind:'wool',col:[.006,.006,.006],shine:0,rough:1,id:39}});ring.fine=slit.fine=true;return[ring,slit]}
const shade=(hex,f)=>{const q=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));return'#'+q.map(v=>clamp(Math.round(f<1?v*f:v+(255-v)*(f-1)),0,255).toString(16).padStart(2,'0')).join('')}

/* ------------------------------------------------------------------ lapels and the turned collar of a tailored coat
   Everything is drawn flat on the chart for the sitter's left side and mirrored. The break line is the fold; the lapel is the front turned
   back over it, the collar a separate piece sewn to it along the gorge.
   q: {close: length from the throat to the fold's end, over: how far the edge passes the middle (negative: hangs open), W lapel width,
       notch: height of the notch above the throat, slope: how steeply the gorge falls outwards, kind, step: length of the lapel's top edge,
       nose: length of the collar's front edge, fall: depth of the collar's leaf, stand: height of the fold above the neck seam, roll} */
const turnback=(T,N,q)=>{const{k}=T,vb=N.vp-q.close,BP=[-q.over,vb],top=[N.kx,N.vr],bx=v=>{const t=clamp((v-vb)/(N.vr-vb),0,1.2);return mix(BP[0],top[0],t<1?1-(1-t)**(q.bow||1.18):1)}
 const vn=Math.max(N.vp+q.notch,vb+(q.least||.50)*(N.vr-vb)),m=unit([top[0]-BP[0],(N.vr-vb)*.92,0]),out=[m[1],-m[0]],g=[Math.cos(q.slope),-Math.sin(q.slope)],peak=q.kind==='peak',tipA=peak?.62-q.slope*.3:-q.slope,td=[Math.cos(tipA),Math.sin(tipA)],step=peak?.56*k:q.step,Wn=Math.max(.35*q.W,q.W-step*(td[0]*out[0]+td[1]*out[1])),N0=[bx(vn)+Wn*(1+.25*m[0]*m[0]),vn],T0=add2(N0,td,step)
 // The gorge seam runs inwards from the notch until it meets the fold.
 let G=N0.slice();for(let i=0;i<400&&G[0]>bx(G[1]);i++)G=[G[0]-g[0]*.01,G[1]-g[1]*.01]
 if(G[1]>N.vr-.12*k)G=[bx(N.vr-.12*k),N.vr-.12*k]
 // The upper edge of the lapel, from the fold to the tip, as a line with corners.
 const u=[-g[1],g[0]],path=q.kind==='M_notch'?[G,N0,add2(add2(N0,g,step*.30),u,.02*k),add2(add2(N0,g,step*.52),u,-.17*k),T0]:[G,N0,T0],L=[0];for(let i=1;i<path.length;i++)L.push(L[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));const Ls=L.map(l=>l/L[L.length-1]),edge=w=>{let i=0;while(i<Ls.length-2&&w>Ls[i+1])i++;return lerp(path[i],path[i+1],clamp((w-Ls[i])/((Ls[i+1]-Ls[i])||1)))}
 return{vb,BP,bx,N:N0,T:T0,G,g,out,m,vn,slopeA:q.slope,edge,corners:Ls.slice(1,-1),peak}}
const bez=(a,b,c,d)=>t=>{const u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]}
// Columns across a turned leaf: close together on the fold.
const FOLD=[0,.012,.03,.055,.09,.14,.21,.30,.40,.50,.60,.70,.80,.89,.96,1]
/* rows: [{R:[x,v] on the fold, E:[x,v] at the edge, h: how far the fold stands off, D: direction of that (local), r: radius of the fold, line?: w->[x,v]}] -> local points.
   The first columns go round the fold itself, from the inside of the coat to the outside. */
const colsWith=c=>[...new Set([...FOLD.filter(w=>c.every(q=>Math.abs(q-w)>.022)),...c])].sort((a,b)=>a-b)
const leaf=(T,sd,rows,{edge=.045,bulge=.02,cols=FOLD,inner=0,p=1.3,press=null}={})=>rows.map(o=>{const pts=[],W=Math.hypot(o.E[0]-o.R[0],o.E[1]-o.R[1])||.001,fx=q=>[q[0]*sd,q[1],q[2]],base=T.on(sd*o.R[0],o.R[1]),h=o.h||0,pr=press||(()=>1),p0=pr(o.R[0],o.R[1]),Ds=o.D?unit(add(mul(base.n,1-o.up),fx(o.D),o.up)):base.n,ux=o.fold?unit(sub(T.on(sd*(o.R[0]+o.fold[0]*.06),o.R[1]+o.fold[1]*.06).p,base.p)):unit(sub(T.on(sd*mix(o.R[0],o.E[0],.12),mix(o.R[1],o.E[1],.12)).p,base.p))
 // F: where the fold lies, if the collar has been fitted to what is inside it (fit, below); else straight up along Ds.
 const S=o.F?sub(o.F,base.p):mul(Ds,h),q0=o.F?1:0
 for(let i=0;i<inner;i++){const t=i/inner;pts.push(add(add(base.p,S,t*.97),ux,-o.r*.6*t))}
 for(let i=0;i<5;i++){const a=i/5*PI;pts.push(add(add(add(base.p,S),Ds,((o.lift||0)+o.r*(1-Math.cos(a))*.9)*p0),ux,-o.r*(.55+.9*Math.sin(a))+o.r*.9*i/5))}
 for(const w of cols){if(w<.02)continue;const[x,v]=o.line?o.line(w):[mix(o.R[0],o.E[0],w),mix(o.R[1],o.E[1],w)],q=T.on(sd*x,v),pq=pr(x,v),eg=edge*(o.z??1),l=(q0?0:h*(1-w)**p)+((o.r*1.8-eg)*Math.max(0,1-w*1.15)**1.4+eg+(o.lift||0)+bulge*Math.sin(w*PI)*Math.min(1,W*2))*pq,c=clamp(h*3)*(1-w);pts.push(add(add(add(q.p,q.n,l*(1-c)),Ds,l*c),S,q0*(1-w)**(o.p||p)))}return pts})
/* Fits the fold of a collar, or the top of a standing one, to what is inside it. rows: {b: point on the neck seam, h: wanted height}. The fold
   leans in until it nearly touches the shirt collar or the neck (gap), is pushed out where something is in the way, and stays below the top of
   the linen (show dm of it remain visible). Returns {F, h, d} for every row, evened out along the collar. */
const fit=(T,ctx,rows,{gap=.045,most=.30,out=.16,show=null,least=.45}={})=>{const S=ctx.solid,B=ctx.bare,W=T.M.world,k=T.k,n=rows.length,zc=T.M.side[2]-.06*T.s,ins=rows.map(o=>unit([-o.b[0],0,zc-o.b[2]]))
 let H=rows.map(o=>o.h),d=rows.map(()=>0);const blur=(a,t)=>{for(let q=0;q<t;q++)a=a.map((v,i)=>(v*2+(a[i-1]??v)+(a[i+1]??v))/4);return a}
 if(show!==null)H=blur(rows.map((o,i)=>{if(o.h<.05)return o.h;for(let y=o.b[1]+.85*k;y>o.b[1]+.12*k;y-=.035*k){let p=[o.b[0],y,o.b[2]];p=add(p,ins[i],-.12*k);for(let q=0;q<16;q++){const e=S.at(...W(p));if(e<.012){if(B.at(...W(p))>.028*k)return clamp(y-(typeof show==='function'?show(o):show)-o.b[1],o.h*least,o.h);break}p=add(p,ins[i],Math.max(.012,e*.9))}}return o.h}),5)
 rows.forEach((o,i)=>{if(H[i]<.03){d[i]=0;return}const ok=e=>{for(const s of[.35,.7,1]){const p=[o.b[0]+ins[i][0]*e*s**1.2,o.b[1]+H[i]*s,o.b[2]+ins[i][2]*e*s**1.2];if(S.at(...W(p))<gap*(.4+.6*s))return false}return true};let e=most;while(e>-out&&!ok(e))e-=.02*k;d[i]=e*smooth(.02,.16,H[i])})
 for(let t=0;t<3;t++)d=d.map((v,i)=>Math.min(v,((d[i-1]??v)+(d[i+1]??v))/2+.004));d=blur(d,6)
 return rows.map((o,i)=>({h:H[i],d:d[i],in:ins[i],F:[o.b[0]+ins[i][0]*d[i],o.b[1]+H[i],o.b[2]+ins[i][2]*d[i]]}))}


// Evens out rows of points between the pairs of row numbers given, so that parts drawn in two ways run into each other.
const even=(rows,span,times)=>{for(let t=0;t<times;t++){const o=rows.map(r=>r.slice());for(let e=0;e<span.length;e+=2)for(let i=Math.max(1,span[e]);i<=Math.min(rows.length-2,span[e+1]);i++)for(let c=0;c<rows[i].length;c++)rows[i][c]=range(3,(_,q)=>o[i][c][q]*.5+(o[i-1][c][q]+o[i+1][c][q])*.25)}return rows}

/* ------------------------------------------------------------------ outer_lapel_coat */
const ERA=y=>{const P=[[1795,.02,.60,.42],[1815,.05,.60,.42],[1830,.0,.62,.42],[1845,.02,.62,.40],[1860,.18,.52,.40],[1880,.26,.44,.38],[1900,.10,.42,.38],[1915,-.02,.40,.40],[1930,.05,.38,.42],[1945,.0,.36,.42],[1955,-.02,.34,.42],[1965,.10,.36,.38],[1975,.0,.36,.42],[1985,-.36,.32,.42],[1995,.12,.42,.40],[2010,.30,.50,.36],[2026,.26,.48,.36]];let i=0;while(i<P.length-2&&P[i+1][0]<y)i++;const a=P[i],b=P[i+1],t=clamp((y-a[0])/(b[0]-a[0]));return{notch:mix(a[1],b[1],t),slope:mix(a[2],b[2],t),step:mix(a[3],b[3],t)}}
const add2=(a,b,l)=>[a[0]+b[0]*l,a[1]+b[1]*l]
// The lapel leaves the front edge at the mirror image of that edge.
const refl=g=>{const b=2*Math.atan2(g.m[0],g.m[1]);return[Math.sin(b),Math.cos(b)]}
// On a lapel the stripes of the cloth run along its outer edge.
const uvFlat=(T,m,g,sd)=>{const M=T.M,a=Math.atan2(g.T[0]-g.BP[0],g.T[1]-g.BP[1]),c=Math.cos(a),s=Math.sin(a);for(let i=0;i<m.p.length/3;i++){const q=M.loc([m.p[i*3],m.p[i*3+1],m.p[i*3+2]]),u=q[0]*sd-g.T[0],y=q[1]-g.T[1];m.uv[i*2]=sd*(u*c-y*s);m.uv[i*2+1]=u*s+y*c}return m}
/* Pushes rows of a collar away from the neck where a shirt collar or neckcloth is in the way. The whole row moves, most at the fold. */
const clearRing=(T,solid,rows,gap,{a=0,b=rows.length,free=0,most=.34}={})=>{const zc=T.M.side[2],sum=rows.map(()=>0);for(let t=0;t<3;t++){let need=rows.map((r,i)=>{if(i<a||i>=b)return 0;let d=0;for(let c=0;c<r.length-free;c++){const e=solid.at(...T.M.world(r[c]));if(gap-e>d)d=gap-e}return Math.min(d,T.bow?mix(.03,.18,smooth(12,26,Math.min(i,rows.length-1-i))):.18)*smooth(-1,7,i-a)*smooth(-1,7,b-1-i)});for(let q=0;q<3;q++)need=need.map((v,i)=>Math.max(v,(((need[i-1]??v)+(need[i+1]??v))/2)*.96));for(let q=0;q<2;q++)need=need.map((v,i)=>(v*2+(need[i-1]??v)+(need[i+1]??v))/4)
 rows.forEach((r,i)=>{need[i]=Math.min(need[i],most-sum[i]);if(need[i]<.002)return;sum[i]+=need[i];for(let c=0;c<r.length;c++){const p=r[c],e=unit([p[0],0,p[2]-zc]),w=1-.55*c/(r.length-1);r[c]=[p[0]+e[0]*need[i]*w,p[1]+need[i]*.25*w,p[2]+e[2]*need[i]*w]}})}return rows}
// Cloth that lies on other cloth comes to rest on it: where a row stands further off than gap(i, share of the row) it sinks, and its neighbours with it.
const settle=(T,solid,rows,gap,most=.5)=>{const A=[[1,0,0],[0,1,0],[0,0,1]].map(T.M.turn),R=rows.length,C=rows[0].length;for(let t=0;t<3;t++){let D=rows.map((r,i)=>r.map((p,c)=>clamp(solid.at(...T.M.world(p))-gap(i,c/(C-1)),0,most)));for(let q=0;q<3;q++)D=D.map((r,i)=>r.map((v,c)=>(2*v+(D[i-1]??r)[c]+(D[i+1]??r)[c]+(r[c-1]??v)+(r[c+1]??v))/6))
  rows.forEach((r,i)=>r.forEach((p,c)=>{const d=D[i][c];if(d<.003)return;const n=solid.out(...T.M.world(p));r[c]=add(p,A.map(a=>dot(n,a)),-d*.8)}))}return rows}
// A row of folds pressed into a made piece, drawn in its cloth coordinates: [u0,v0,u1,v1,width,depth].
const crease=(m,list,calm=null)=>{const n=m.n||SI.meshNormals(m),p=m.p.slice(),N=p.length/3,H=new Float64Array(N);SI.sew.creased(m.uv,Float64Array.from(list.flat()),N,H);for(let i=0;i<N;i++){let h=H[i];if(h&&calm)h*=calm(p[i*3],p[i*3+1],p[i*3+2]);if(h)for(let e=0;e<3;e++)p[i*3+e]+=n[i*3+e]*h}return{...m,p,n:null}}

/* ------------------------------------------------------------------ the collar and lapels of a coat or waistcoat, as meshes
   q: {kind, g (turnback), N, over, lap, open, fall, stand, matF, matL} */
const revers=(T,ctx,q)=>{const{k}=T,{N,g,over=0,lap=0,open=false,fall,stand,matF,matL,thin=1,slim=1,suit=false}=q,out=[],shawl=q.kind==='shawl',cols=colsWith(shawl?[]:g.corners),fb=fall*.98,n0=22,n1=16,RR=.046*k*thin
 const liftAt=(sd,x)=>sd>0&&!open?lap*smooth(over+.55*k,over+.10*k,x):0,lowAt=(sd,x)=>sd>0||open?1:smooth(over*.2,over*1.3+.05*k,x+over*1.1)
 // Where the left front crosses over, the right lapel lies flat under it.
 const pressed2=(x,v)=>.10+.90*smooth(-.015*k,.13*k,x+g.bx(v));
 let LR=null;for(const sd of[1,-1]){if(shawl)break
  // The lapel. The under one stays flat where the other front lies on it.
  const H=g.G[1]-g.vb,E=bez(g.BP,add2(g.BP,refl(g),.30*H),g.peak?[g.T[0]-g.m[0]*.10*H-.02*k,g.T[1]-.36*H]:[g.T[0]-g.m[0]*.42*H+g.out[0]*.03,g.T[1]-g.m[1]*.42*H],g.T),rows=range(44,t0=>{const t=t0**1.25,v=mix(g.vb,g.G[1],t),R=[g.bx(v),v],low=lowAt(sd,R[0]),e=E(t),u=t**(g.peak?7:14),z=mix(.12,1,smooth(0,.13,t));return{R,E:e,h:0,z,fold:g.out,r:(.35+.65*smooth(0,.35,t))*RR*(.35+.65*low)*z,lift:liftAt(sd,R[0])+(low-1)*.03*k,line:t>.5?w=>{const b=lerp(R,e,w),a=g.edge(w);return[mix(b[0],a[0],u),mix(b[1],a[1],u)]}:null}})
  if(sd>0)LR=rows;const lr=leaf(T,sd,rows,{edge:(suit?.043:.045)*k*thin,bulge:(suit?.035:.025)*k*thin,cols,press:sd<0&&!open?pressed2:null});out.push(thicken(uvFlat(T,sheet(T,sd>0?lr:lr.map(r=>[...r].reverse()),{mat:matF}),g,sd),.03*k*thin))}
 // The collar, in one piece from notch to notch round the neck. With a shawl it is one with the lapels.
 const W=q.W,nose=(g.peak?.42:.36)*k*(W/(.7*k))**.5*(q.nose||1),ang=g.peak?.80:1.22-g.slopeA*.6,C=[g.N[0]+Math.cos(ang)*nose,g.N[1]+Math.sin(ang)*nose],P=(t,w)=>{const v=mix(g.vb,N.vr,t);return[g.bx(v)+g.out[0]*w,v+g.out[1]*w,0]},ns=shawl?46:n0,wide=(t,w)=>{const p=P(t,w),lim=q.limit?q.limit(p[1]):9;return[Math.min(p[0],lim),p[1],0]}
/* A suit collar (suit) has a stand of 2.5-3.5 cm that hugs the shirt collar; the leaf falls down close outside it, covers the seam and lies
    flat on the shoulder for the last two centimetres. The big rolled collars of 1795-1860 stand higher and in one wider curve, but what goes up comes down again: a leaf
    of 8 cm on a stand of 5 ends a hand's narrow breadth from the neck, not half way to the shoulder. */
 const hAt=t=>stand*smooth(.06,.62,t)*(suit?mix(.80,1.08,smooth(.45,1,t)):1),dAt=t=>suit?Math.max(.17*k,fb-hAt(t)*.86):shawl?fb:Math.max(.26*k,fb-hAt(t)*.82),dS=dAt(.55),Rf=shawl?range(ns,t=>P(t,0)):resample([...range(6,t=>{const v=mix(g.G[1],N.vr,t);return[g.bx(v),v,0]})],n0),Ef=shawl?(()=>{const c=curve([[...g.BP,0],wide(.22,W*.52),wide(.45,W*mix(1,slim,.4)*.93),wide(.64,W*mix(1,slim,.75)),wide(.82,W*.86*slim),[N.kx+fb,N.vr,0]]);return range(ns,t=>c(t))})():resample([[...C,0],suit?[mix(C[0],N.kx+dS,.62)+.01*k,mix(C[1],N.vr,.5),0]:[mix(C[0],N.kx+dS,.5)+.02*k,mix(C[1],N.vr,.5),0],[N.kx+dS,N.vr,0]],n0)
 const halfOf=sd=>[...range(ns,(t,i)=>{const u=shawl?smooth(.45,1,t)*.55:t*.55,low=shawl?lowAt(sd,Rf[i][0]):1;return{R:Rf[i],E:Ef[i],t:u,r:shawl?(.35+.65*smooth(0,.3,t))*RR*(.35+.65*low):RR,lift:shawl?liftAt(sd,Rf[i][0])+(low-1)*.03*k:0,fold:unit([...lerp(g.out,[Ef[i][0]-Rf[i][0],Ef[i][1]-Rf[i][1]],smooth(0,.8,t)),0]),line:!shawl&&i<6?w=>{const wn=.62,a=w<wn?lerp(g.G,g.N,w/wn):lerp(g.N,C,(w-wn)/(1-wn)),b=lerp(Rf[i],Ef[i],w),z=(1-i/6)**1.5;return[mix(b[0],a[0],z),mix(b[1],a[1],z)]}:null}}),...range(n1,z=>{const q=(z*n1+1)/(n1+1),t=.55+.45*z,R=N.back(q),E=N.away(q,dAt(t));return{R,E,t,r:RR,fold:unit([E[0]-R[0],E[1]-R[1],0])}})].map(r=>({...r,h:hAt(r.t),D:[-.10*smooth(.3,.6,r.t),1,.05],up:smooth(.1,.55,r.t)}))
 const hl=halfOf(1),hr=halfOf(-1),a=ns+n1;
 if(suit){const at=(o,sd)=>({b:T.at(sd*o.R[0],o.R[1]).p,h:o.h,t:o.t}),ring=[...hl.map(o=>at(o,1)),...hr.map(o=>at(o,-1)).reverse().slice(1)],ft=fit(T,ctx,ring,{gap:.05*k,show:o=>mix(.13,.15,smooth(.5,1,o.t))*k,most:.26*k});hl.forEach((o,i)=>{o.F=ft[i].F;o.h=ft[i].h;o.p=mix(1.3,2.3,smooth(.06,.22,o.h))});hr.forEach((o,i)=>{const e=ft[Math.min(ft.length-1,ft.length-1-i)];o.F=e.F;o.h=e.h;o.p=hl[i].p})}
 const l=leaf(T,1,hl,{inner:3,edge:(suit?.043:.05)*k*thin,bulge:.02*k}),r=leaf(T,-1,hr,{inner:3,edge:(suit?.043:.05)*k*thin,bulge:.02*k,press:shawl&&!open?pressed2:null}),all=[...l,...r.reverse().slice(1)],sp=[ns-12,a-1,a,all.length-ns+11];even(all,sp,suit?3:6);if(!suit)clearRing(T,ctx.solid,all,.035*k,{a:shawl?20:0,b:shawl?all.length-20:all.length,free:9});even(all,sp,suit?1:3)
 const col=sheet(T,all.map(q=>[...q].reverse()).reverse(),{mat:matL});out.push(thicken(col,.03*k*thin));return{meshes:out,LR}}

const buttonStyle=(ctx,o,kind,cloth,hex,id=45)=>{const m=o.metal,metal=m&&(m.name||'brass'),cl=kind==='cloth',bone=kind==='bone',horn=kind==='horn'||(kind==='flat'&&!metal),mat=cl?ctx.fabric(cloth.name,{...cloth,id}):bone?ctx.fabric('bone',{...(m?.name==='bone'?m:{}),id}):horn?ctx.fabric('horn',{col:shade(hex,.7),id}):ctx.fabric(metal||'pewter',{...m,id});return{kind:kind==='flatmetal'||bone||horn?'flat':kind,holes:horn?4:bone?2:0,mat,thread:shade(hex,.6)}}
const finish=(ctx,meshes,solid)=>{meshes=meshes.flat().filter(Boolean);if(ctx.spec.debug){const c={41:[.5,.15,.1],42:[.1,.4,.15],43:[.1,.2,.6],44:[.6,.5,.1]};for(const m of meshes)m.mat={kind:'wool',col:c[m.mat.id]||[.5,.5,.5],rough:.8,id:m.mat.id}}return{meshes,solid:rest(ctx,solid)}}
// What the next layer rests on. A wide falling collar lies on the shoulders: it gets a slightly fuller form, so that no cloth shows through it.
const rest=(ctx,solid)=>{const on=id=>(ctx.spec.wear||[]).some(q=>q.id===id),ruff=on('neck_ruff');if(ruff||on('neck_falling_collar')){const e=(ruff?.03:.055)*marks(ctx).k;return skin(solid).map(m=>{if(m.fine)return m;const n=m.n||SI.meshNormals(m),p=m.p.slice();for(let i=0;i<p.length;i++)p[i]+=n[i]*e;return{...m,p,n}})}return on('neck_clergy_tabs')?solid.flat().filter(Boolean):skin(solid)}
/* A flat piece laid on the garment: corners [x,v] in the order lower inner, lower outer, upper outer, upper inner. */
const patch=(T,sd,c,{mat,lift=.02,nu=14,nv=6,thick=.025,puff=0,uv}={})=>{const rows=range(nv+1,t=>range(nu+1,w=>{const q=sd>0?w:1-w,a=lerp(c[0],c[1],q),b=lerp(c[3],c[2],q),[x,v]=lerp(a,b,t);return T.on(sd*x,v,lift+puff*Math.sin(q*PI)*Math.sin(t*PI)).p}));return thicken(sheet(T,rows,{mat,uv:(r,cc)=>{const q=sd>0?cc/nu:1-cc/nu,[x,v]=lerp(lerp(c[0],c[1],q),lerp(c[3],c[2],q),r/nv);return uv?uv(x,v):[sd*T.u(x),v]}}),thick)}
/* Quiet folds of a pressed wool front: a soft drape before the armhole, strain at the closing button, and what a day's wear leaves. */
const pressed=(ctx,{vb=null,strain=.02,drape=.03,rumple=.016,seed=1}={})=>{const M=marks(ctx),{k,s}=M,n=ctx.noise3,rd=ctx.rnd('folds'+seed),a=[rd(),rd(),rd(),rd()],line=(x,v,p,q,w)=>{const d=[q[0]-p[0],q[1]-p[1]],L=Math.hypot(...d),t=((x-p[0])*d[0]+(v-p[1])*d[1])/L/L,e=((x-p[0])*d[1]-(v-p[1])*d[0])/L;return Math.exp(-((e/w)**2))*smooth(0,.25,t)*smooth(1.05,.6,t)},va=M.under[1]
 return(x,v)=>{const sd=x<0?-1:1,u=Math.abs(x),j=sd>0?0:2;let h=rumple*2*((n(x*1.5+seed*9,v*1.2,3)-.5)*1.3+(n(x*3.1,v*2.3+seed*5,8)-.5)*.6)*smooth(M.pit[1]+.5*k,M.pit[1]-.1*k,v)
  h+=drape*(line(u,v,[1.42*s,va+.75*k],[(1.20+.12*a[j])*s,va-1.6*k],.19*k)-.6*line(u,v,[1.28*s,va+.55*k],[(1.03+.1*a[j+1])*s,va-1.4*k],.17*k))
  if(vb!==null)h+=strain*(line(u,v,[.05*k,vb-.05*k],[1.15*s,vb+(.5+.3*a[j])*k],.05*k)-.8*line(u,v,[.06*k,vb-.12*k],[1.2*s,vb+(.12+.2*a[j+1])*k],.05*k)+.8*line(u,v,[.05*k,vb-.18*k],[1.1*s,vb-(.45+.2*a[j])*k],.055*k))
  return h*k}}
SI.wear.outer_lapel_coat=(ctx,o)=>{if(ctx.spec.stance&&!ctx.child)/* a whole figure: a coat that goes along in any pose, cut like every other jacket (wear-more.js) */return SI.wear.outer_casual(ctx,{make:'tailored',collar:'lapel',closure:'buttons',buttons:num(o.rows,1)===2?4:3,open_cm:clamp(num(o.close_cm,20),8,34),lapel_cm:num(o.lapel_cm,8),length:o.length,overcoat:o.overcoat,pockets:false,cloth:o.cloth||{name:ctx.year<1870?'broadcloth':'worsted',col:'#23262c'}});const M=marks(ctx),{k,s}=M,cm=.1*k,y=ctx.year,era=ERA(y),kind=o.gorge||'notch',rows=num(o.rows,1),fall=num(o.collar_cm,5)*cm,close=num(o.close_cm,20)*cm,open=!!o.worn_open,early=y<1860,rnd=ctx.rnd('lapelcoat')
 const cloth=o.cloth||{name:y<1870?'broadcloth':'worsted',col:'#23262c'},hex=SI.dyeCol(cloth.col||'#23262c'),fab=(id,c=cloth)=>ctx.fabric(c.name,{...c,id}),mat=fab(41),shawl=kind==='shawl',matL=o.velvet?ctx.fabric('velvet',{col:shade(hex,.7),id:43}):fab(43)
 const pad=o.shoulder==='padded'?.13*k:o.shoulder==='sloped'||y<1890?0:.03*k,over=open?-(.40+.14*rnd())*k:rows===2?(early?.52:.62)*k:.19*k,off=(o.overcoat?.14:.09)*k,lap=.085*k
 const T=dummy(ctx,{down:true,ease:off,pad,cover:(x,Y)=>Math.abs(x)>mix(open?.45*k:-over,M.side[0],clamp((Y-M.pit[1]+close)/(M.side[1]-M.pit[1]+close)))*.88,fold:pressed(ctx,{vb:open?null:M.pit[1]-close,seed:4,...(y<1890?{rumple:.024,drape:.038}:{})})})
 const hole=armhole(T,(o.shoulder==='padded'?.12:o.shoulder==='sloped'?.06:0)*k),N=neckline(T,clearNeck(T,ctx,.05),0,y>=1860?.28:.22),out=[],solid=[],small=[]
 // The lapel never runs into the sleeve.
 let W=num(o.lapel_cm,7)*cm,g;for(let i=0;i<14;i++){g=turnback(T,N,{close,over,W,notch:era.notch*k,slope:era.slope,step:Math.min(era.step*k,W*.55),kind});if(g.T[0]<hole(g.T[1])-.10*s)break;W*=.95}
 const stand=(o.collar_cm>6?.42:.30)*k*(y<1850?1.15:1),edgeX=v=>g.BP[0]+(open?.10*k*smooth(g.vb,g.vb-1.2*k,v):0),L=v=>v<g.vb?edgeX(v):v<N.vr?g.bx(v):N.x(v),front=fronts(T,ctx,{N,hole,edge:L,over,lap:open?0:lap,mat});solid.push(...front)
 /* no arm hangs in a sleeve without breaking it: at the bend of the elbow, below the armhole, and more in cloth that was worn every day for years than in a pressed suit */for(const sd of[1,-1])solid.push(sleeveFolds(T,ctx,sd,sleeve(T,ctx,sd,hole,{mat:fab(42),ease:(o.overcoat?.15:y>1922&&y<1946?.075/* cut close to the arm, built at the shoulder */:.11)*k,head:y>1824&&y<1846?.10:y<1890?.02:o.shoulder==='padded'?.045:.013}),{deep:y<1890?.040:y<1945?.032:.026,more:y<1890?5:3}))
 const suit=y>=1860&&!shawl,rv=revers(T,ctx,{kind,g,N,over,lap,open,fall,stand:suit?.30*k:stand,suit,W,matF:shawl&&o.velvet?matL:fab(44),matL,limit:v=>hole(v)-.10*s});solid.push(...rv.meshes);out.push(...solid)
 if(rv.LR&&y>1855&&!o.tunic){const c=lerp(g.G,g.T,.80);small.push(...buttonhole(T,c[0]-g.m[0]*.15*k,c[1]-g.m[1]*.15*k,.20*k,{col:shade(hex,.72),wide:.012*k,lift:.065*k,dir:Math.atan2(g.g[1],g.g[0])}))}
 // Buttons and holes.
 const bd=num(o.button_d,2)*cm/2,nb=num(o.buttons,3),bk=o.button_kind||(o.metal?(y<1845?'flatmetal':'dome'):y<1870?'cloth':'flat'),bt=buttonStyle(ctx,o,bk,cloth,hex,45),gap=(y<1850?.95:y<1900?.98:y<1935?1.02:1.10)*k*(nb>4?.85:1),th=shade(hex,.55)
 for(let i=0;i<Math.max(nb,rows===2?3:2)+2;i++){const v=g.vb-.10*k-i*gap;if(v<M.floor+.1||(i>=nb&&!(y<1900&&i<5)))break;const sep=rows===2?Math.abs(over)-.17*k+(early?.10*k*(v-g.vb):0):0
  if(!open){if(rows===2)for(const sd of[1,-1]){small.push(...button(T,sd*sep,v,bd,{...bt,lift:lap*(sd<0?1:.75)+.045*k,seed:i}));if(sd<0)small.push(...buttonhole(T,-sep+.09*k,v,.22*k,{col:th,lift:lap+.008}))}else small.push(...buttonhole(T,.055*k,v,.23*k,{col:th,lift:lap+.008}),...button(T,0,v,bd,{...bt,lift:lap+.045*k,seed:i}))}
  else{const e=edgeX(v);small.push(...button(T,-(e+.17*k),v,bd,{...bt,lift:.02*k,seed:i}),...buttonhole(T,e+.18*k,v,.23*k,{col:th,lift:.010}));if(rows===2)for(const sd of[1,-1])small.push(...button(T,sd*(e+(.95+(early?.1*(v-g.vb):0))*k),v,bd,{...bt,lift:.02*k,seed:i+7}))}}
 // The breast pocket with its welt, from about 1890; a folded handkerchief if asked for.
 if(o.tunic){// uniform with an open collar: patch pockets with flaps, straps on the shoulders
  if(o.pockets)for(const sd of[1,-1])out.push(...pocketFlap(T,sd,.60,N.vp-1.42*k,{mat:fab(47),btn:(x,v,l)=>button(T,x,v,bd*.8,{...bt,lift:l})}));straps(T,ctx,{o,N,hole,out,small,mat:fab(48),bt,tm:o.piping?ctx.fabric(o.trim?.name||'broadcloth',{col:'#c0953f',...o.trim,id:49}):null,bd,metal:o.metal})}
 else if(y>=1890&&(!o.overcoat||y>1920)){const x=.62*s,v=N.vp-1.42*k,w=Math.min(1.02*k,hole(N.vp-1.42*k)-.16*k-.62*s)/* it ends a finger before the armhole */,t=.085,h=.235*k,at=[[x,v],[x+w,v+w*t],[x+w-.01,v+w*t+h],[x-.01,v+h]];small.push(patch(T,1,at,{mat:fab(46),lift:.036*k,thick:.03*k}))
  if(o.pocket_square){const lin=ctx.fabric('linen',{col:'#ece7da',id:47}),R2=range(9,q=>range(29,u=>{const p=lerp(at[3],at[2],.10+.78*u),peaks=.10+.17*Math.max(1-Math.abs(u-.22)/.24,1-Math.abs(u-.52)/.26,(1-Math.abs(u-.83)/.22)*.8,0);return T.at(p[0],p[1]-.12*k+q*(peaks+.12)*k,(.004+.030*Math.sin(q*2.6)+.012*Math.sin(u*19)*q)*k).p}));small.push(thicken(sheet(T,R2,{mat:lin}),.010))}}
 return{...finish(ctx,[...out,...small],solid),strands:small.strands||[]}}

/* ------------------------------------------------------------------ standing collars, falling collars, edges, belts */
// q of the front neckline where it is x wide
const qAt=(N,x)=>x<=0?0:Math.asin(clamp((x/N.kx)**(1/.95)))/(PI/2)
/* The neck seam from the left front round the back to the right front, evenly spaced. gap: half the opening in front.
   Each point: b (local), n (off the cloth), out (away from the neck), t (0 at the front edge, 1 at the nape), sd, c (chart place, front only). */
const neckPath=(T,N,{gap=0,n=46}={})=>{const q0=qAt(N,gap),half=[],put=([x,v],q)=>{const e=T.at(x,v);half.push([...e.p,...e.n,x,v,q])};for(let i=0;i<=26;i++)put(N.front(mix(q0,1,i/26)),0);for(let i=1;i<=18;i++)put(N.back(i/18),i/18)
 const L=[0];for(let i=1;i<half.length;i++)L.push(L[i-1]+Math.hypot(half[i][0]-half[i-1][0],half[i][1]-half[i-1][1],half[i][2]-half[i-1][2]));const total=L[L.length-1],H=[];let j=0;for(let i=0;i<n;i++){const d=total*i/(n-1);while(j<L.length-2&&L[j+1]<d)j++;const f=clamp((d-L[j])/((L[j+1]-L[j])||1)),p=half[j].map((v,q)=>v+(half[j+1][q]-v)*f);H.push({b:p.slice(0,3),n:unit(p.slice(3,6)),c:[p[6],p[7]],q:p[8],d,t:d/total})}
 const mir=(o,sd)=>{const e=sd<0?T.at(-o.c[0],o.c[1]):null;return e?{...o,sd,b:e.p,n:e.n}:{...o,sd}};H[n-1].b[0]=0;return{total,half:H,all:[...H.map(o=>mir(o,1)),...H.slice(0,-1).reverse().map(o=>mir(o,-1))]}}
// The direction in which a collar stands, at share t from the front to the nape.
const upAt=t=>unit([0,1,mix(-.16,.22,smooth(0,1,t))])
/* A standing collar. h: height (dm); round: radius of the front corners; lean: how far it falls away from the neck at the top;
   slant: the front edges lean apart; front: only high in front, under a ruff; quilt: rows of stitching. Returns the mesh and its upper edge as local points. */
const stand=(T,ctx,N,{h=.4,gap=0,round=.05,lean=.02,slant=0,quilt=0,mat,thick=.035,sink=.03,lift=.0,off=.02,front=false,room=.05,most=.22}={})=>{const{k}=T,P=neckPath(T,N,{gap,n:50}),J=7,hs=P.all.map(o=>h*(round&&o.d<round?.62+.38*Math.sqrt(1-(1-o.d/round)**2):1)*(front?mix(1,.12,smooth(.08,.34,o.t)):1)),
 // The band rises from the seam and follows the neck and what lies on it, a finger's breadth or less away; its front corners may fall open.
 ft=fit(T,ctx,P.all.map((o,i)=>({b:o.b,h:hs[i]})),{gap:room*k+Math.max(0,off)*.5,most:Math.min(most*k,h*.55)}),rows=P.all.map((o,i)=>{const F=ft[i],e=mul(F.in,-1),near=o.d,d=F.d*(1-.5*smooth(.5*k,0,near)*(slant?1:0));return range(J+1,t=>{let p=[o.b[0]+F.in[0]*d*t**1.25,o.b[1]-sink*(1-t)+hs[i]*t,o.b[2]+F.in[2]*d*t**1.25];p=add(p,e,off+thick*.6+lift+lean*t*t);if(slant)p=add(p,[o.sd,0,0],slant*t*smooth(.7,0,near));return p})});even(rows,[1,rows.length-2],2)
 // Whatever still pokes through (the points of a shirt collar) pushes the band out as a whole there.
 {let nd=rows.map(r=>Math.max(0,...r.slice(1).map((p,j)=>{const q=ctx.solid.at(...T.M.world(p));return q>-.2?(.030*k-q)*(j?1:.6):0})));
  const tips=collarTips(T,ctx);if(tips)for(const e of tips){let b=.03,at=-1,z=null;rows.forEach((r,i)=>r.forEach(q=>{const x=q[0]-e[0],y=q[1]-e[1],w=q[2]-e[2],d=x*x+y*y+w*w*.1;if(d<b){b=d;at=i;z=q}}));if(at>=0){const h=.030*k-dot(sub(e,z),ft[at].in);if(h>0&&h<.3)nd[at]=Math.max(nd[at],h)}}
  for(let t=0;t<2;t++)nd=nd.map((v,i)=>Math.max(v,(nd[i-1]??0)*.86,(nd[i+1]??0)*.86));for(let t=0;t<3;t++)nd=nd.map((v,i)=>(v*2+(nd[i-1]??v)+(nd[i+1]??v))/4);rows.forEach((r,i)=>{const e=mul(ft[i].in,-1);for(let j=0;j<=J;j++)if(j||tips)r[j]=add(r[j],e,Math.min(.16*k,nd[i])*mix(tips?.6:0,1,smooth(0,.35,j/J)))})}
 {const at=P.all.findIndex(o=>o.q>0);if(at>0)even(rows,[at-2,rows.length-at+1],8)}
 if(quilt)rows.forEach((r,i)=>{const e=mul(ft[i].in,-1);for(let j=1;j<J;j++)r[j]=add(r[j],e,.010*k*(i%2?1:-1))})
 const Q=range(J+1,(_,j)=>rows.map(r=>r[j])),m=sheet(T,Q,{mat,uv:(r,c)=>[c/(P.all.length-1)*P.total*2,r/J*h]});return{mesh:thicken(m,thick),path:P,top:rows.map(r=>r[J]),rows}}
/* A turned-down collar on a neck closed to the throat. fall: depth of the leaf; h: height of the stand under it; gap: half the opening;
   point: how far the front corners reach beyond the seam, sideways and down. */
const fallCollar=(T,ctx,N,{fall=.45,h=.22,gap=.02,point=[.16,.06],mat,thick=.03,r=.036,lift=0,edge=.04}={})=>{const{k}=T,P=neckPath(T,N,{gap,n:40}),H=P.half,nf=H.filter(o=>!o.q).length,E0=[H[0].c[0]+point[0],H[0].c[1]-fall-point[1]],rows=H.map((o,i)=>{const hh=h*mix(.75,1,smooth(0,.4,o.t)),len=Math.max(.6*fall,fall-hh*.62),base={h:hh,r:r*k,D:[0,1,mix(-.05,.12,o.t)],up:1,lift,p:1.8,R:o.c,t:o.t};
  if(o.q){const E=N.away(o.q,len);return{...base,E,fold:unit([E[0]-o.c[0],E[1]-o.c[1],0])}}
  const a=H[Math.max(0,i-1)].c,b=H[Math.min(nf-1,i+1)].c,t=unit([b[0]-a[0],b[1]-a[1],0]),q=i/(nf-1),nn=q>.96?[1,0]:unit([t[1],-t[0],0]),w=smooth(0,.42,q),E=[mix(E0[0]+q*.75*fall,o.c[0]+nn[0]*len,w),mix(E0[1]+q*.30*fall,o.c[1]+nn[1]*len,w)];return{...base,E,fold:unit([...lerp([nn[0],nn[1]],[0,-1],smooth(.5,0,q)),0])}})
 const ring=[...rows.map(o=>({b:T.at(o.R[0],o.R[1]).p,h:o.h})),...rows.map(o=>({b:T.at(-o.R[0],o.R[1]).p,h:o.h})).reverse().slice(1)],ft=fit(T,ctx,ring,{gap:.045*k,most:.18*k}),side=sd=>rows.map((o,i)=>({...o,F:ft[sd>0?i:ft.length-1-i].F}))
 const l=leaf(T,1,side(1),{inner:3,edge:edge*k}),rr=leaf(T,-1,side(-1),{inner:3,edge:edge*k}),all=[...l,...rr.reverse().slice(1)];even(all,[nf-8,all.length-nf+7],2);const C=all[0].length
 return{mesh:thicken(sheet(T,all.map(q=>[...q].reverse()).reverse(),{mat}),thick*k),outer:all.map(q=>q[C-1]),path:P}}
/* Tape, braid, lace or a belt along a line of [x, v] on the garment: w wide, slightly domed. */
/* way: a band whose drawing runs along it (galloon, embroidery) lies with its length along the line; 1 or -1 says which side is its lower edge */
const tape=(T,line,w,{mat,lift=.012,dome=.006,n=null,cols=5,thick=0,ends=false,way=0}={})=>{const N=n||Math.max(6,Math.ceil(line.reduce((s,p,i)=>i?s+Math.hypot(p[0]-line[i-1][0],p[1]-line[i-1][1]):0,0)/.06)),P=resample(line.map(p=>[...p,0]),N),L=typeof lift==='function'?lift:()=>lift;let run=0;const rows=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)],t=unit([b[0]-a[0],b[1]-a[1],0]);if(i)run+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);return range(cols,q=>{const e=(q-.5)*w;return[p[0]+t[1]*e,p[1]-t[0]*e,L(p[0],p[1])+dome*(1-(2*q-1)**2),q*w,run]})});const m=sheet(T,rows.map(r=>r.map(p=>T.on(p[0],p[1],p[2]).p)),{mat,uv:(r,c)=>way?[rows[r][c][4],way>0?rows[r][c][3]:w-rows[r][c][3]]:[rows[r][c][3],rows[r][c][4]]});m.fine=true;return thick?thicken(m,thick):m}
const cord=(T,pts,r,mat,sides=7)=>{const m=SI.tube(pts.map(p=>T.M.world(p)),r,{sides,mat});m.fine=true;return m}
// Trim along the front edge and neck edge of one side. L: edge(v).
const edgeLine=(L,v0,v1,inset,n=70)=>range(n,t=>{const v=mix(v0,v1,t);return[L(v)+inset,v]})
// Is this place under the crossbelt?
const underBelt=(T,o,x,v,r,from=1.16,to=-1.35,w=.56)=>{if(!o.crossbelt)return false;const{k,s}=T,y0=T.ridge(from*s),t=(v-T.M.floor)/(y0-T.M.floor),d=(to-from)*s,h=T.M.floor-y0;return Math.abs(x-mix(to*s,from*s,t))*Math.abs(h)/Math.hypot(d,h)<w*k/2+r}
const belt=(T,o,{lift=.05,from=1.16,to=-1.35,w=.56,col='#ddd6c4',id=52}={})=>{const{k,s}=T,a=[from*s,T.ridge(from*s)+.5*k],b=[from*s*.99,T.ridge(from*s)-.12*k],c=[to*s,T.M.floor],mat={kind:'leather',col:SI.linear(col),shine:.18,rough:.75,id};const line=[a,b,...range(8,t=>[mix(b[0],c[0],(t+.08)/1.08),mix(b[1],c[1],(t+.08)/1.08)])];const L=(x,v)=>lift+.02;const m=tape(T,line,w*k,{mat,lift:L,dome:.012,cols:7,n:60,thick:.022});const st={kind:'linen',col:SI.linear(shade(col,.72)),shine:0,rough:1,id};return[m,...[-1,1].map(e=>tape(T,line.map((p,i)=>{const q=line[Math.min(line.length-1,i+1)],r=line[Math.max(0,i-1)],t=unit([q[0]-r[0],q[1]-r[1],0]);return[p[0]+t[1]*e*w*k*.42,p[1]-t[0]*e*w*k*.42]}),.012*k,{mat:st,lift:lift+.028,dome:.004,cols:3,n:60}))]}
// Folds of a sleeve, in its cloth coordinates (u round the arm with the seam under it, v from the wrist end upwards).
const sleeveFolds=(T,ctx,sd,m,{deep=.03,more=0,seed=0}={})=>{const r=ctx.rnd('folds'+sd+seed),s=T.s,U=3.3*s;let top=0;for(let i=1;i<m.uv.length;i+=2)top=Math.max(top,m.uv[i]);
 // around: 0 the outer line, .25 the front, .5 under the arm; mirrored for the other side
 const at=(a,d)=>[(sd>0?.5+a:.5-a)*U,top-d*T.k],J=()=>(r()-.5),list=[[.40,1.42,.16,.70,.07],[.43,1.58,.10,1.30,.075],[.42,1.78,.10,2.02,.07],[.40,2.10,.06,2.45,.06],[.40,2.62,.02,2.48,.055],[.42,2.88,.04,2.86,.055],[.42,3.12,.02,3.25,.05]];for(let i=0;i<more;i++){/* the small ones run beside the large ones */const q=list[Math.floor(r()*7)],b=(r()-.5)*.5,e=.25*(r()-.5);list.push([.44-.1*r(),q[1]+b,.02+.12*r(),q[3]+b+e,.035+.03*r()])}
 return offSkin(T,ctx.solid,crease(m,list.map(([a,b,c,d,w])=>[...at(a+.05*J(),b+.22*J()),...at(c+.08*J(),d+.30*J()),w*(1+.4*J())*T.k,deep*(.75+.7*r())*T.k]),(x,y,z)=>{const q=T.M.loc([x,y,z]),w=T.M.wide(y);return Math.max(smooth(w-.05*s,w+.30*s,Math.abs(q[0])),smooth(T.M.under[1]-.1*T.k,T.M.under[1]+.3*T.k,y))}))}

/* The sleeve of a linen shirt before about 1870 is a plain rectangle of cloth, a good deal wider than the arm. It is gathered into a seam that
   lies off the shoulder, on the upper arm, and again at the wrist. So small pleats start at the seam, run together into fewer, deeper folds
   that fall straight down, and the cloth hangs loose round the elbow and bags a little on the outside. */
const fullSleeve=(T,ctx,sd,hole,{mat,deep=1,seed=3}={})=>{const{k,s}=T,small=mix(.55,1,smooth(.70,.98,s)),n=ctx.noise3,q=ctx.rnd('full'+sd+seed)()*40,U=3.3*s,m=sleeve(T,ctx,sd,hole,{mat,ease:.24*k*small,wide:.12*k*small,head:.012,slack:.11,steps:22,bend:.08,seed,thick:0,cols:40,rows:20,lay:.62});let top=0;for(let i=1;i<m.uv.length;i+=2)top=Math.max(top,m.uv[i])
 const nn=m.n||SI.meshNormals(m),p=m.p.slice(),fold=(x,c)=>{const a=x-Math.floor(x);return(1-Math.abs(2*a-1)**c)-.62};
 for(let i=0;i<p.length/3;i++){const u=m.uv[i*2]/k,d=(top-m.uv[i*2+1])/k;if(d>4.6)continue;const w=(n(u*1.3+q,d*.45,sd*3)-.5),w2=(n(u*.8,d*.7+q,5+sd)-.5),
   // pleats at the seam; long folds that take over from them; slack across the arm at the elbow
   fine=fold(u/.125+1.4*w,1.7)*.040*smooth(-.03,.07,d)*smooth(1.15,.25,d),long=fold(u/.34+1.5*w+.22*d*w2,2.1)*.058*smooth(.12,.75,d)*(.55+.9*n(u*.9,q,sd))*smooth(4.4,2.6,d),
   slack=(n(d*1.9+u*.55*sd,u*.35+q,9)-.5)*.13*smooth(.9,1.9,d),h=(fine+long+slack)*deep*small*k;for(let e=0;e<3;e++)p[i*3+e]+=nn[i*3+e]*h}
 return lined(offSkin(T,ctx.solid,{...m,p,n:null}),.012*k)}

// Under a coat the sleeves of what is below are out of sight: leaving them out saves time, and nothing can poke through.
const coated=ctx=>(ctx.spec.wear||[]).some(w=>/^outer_(early_coat|lapel_coat|tunic|long_gown|cardigan|casual|puffer|denim_jacket)$/.test(w.id)&&w.sleeve!=='none'&&!w.sleeveless)
/* Under a robe with long close sleeves nothing is seen of the sleeves of the shirt: at a bent elbow they came through. */
const robed=ctx=>(ctx.spec.wear||[]).some(w=>/^chest_robe_(side|cross)$/.test(w.id)&&/^(long|narrow)$/.test(w.sleeve||'long'))

// Is this place of a waistcoat still seen in the opening of the coat over it? Buttons that are not are left off.
const inView=(ctx,M)=>{const w=(ctx.spec.wear||[]).find(q=>/^outer_(early_coat|lapel_coat|tunic)$/.test(q.id));if(!w||w.worn_open||w.closure==='open'||w.id==='outer_early_coat'&&num(w.open_cm,3)>5)return()=>true;const lap=w.id==='outer_lapel_coat'||w.collar==='lapel';if(!lap)return()=>false;const vb=M.pit[1]-num(w.close_cm,w.id==='outer_tunic'?16:20)*.1*M.k,ov=num(w.rows,1)===2?.55*M.k:.19*M.k;return(x,v)=>Math.abs(x)+.05*M.k<mix(-ov,M.side[0],clamp((v-vb)/(M.side[1]-vb)))}

/* A waistcoat worn without a coat shows the shirt: its shoulders and full sleeves. The rest of it is out of sight. */
const shirtUnder=(ctx,o)=>{const M=marks(ctx),{k,s}=M,l=o.linen||{name:'linen'},id=q=>ctx.fabric(l.name||'linen',{...l,col:l.col||ctx.spec.shift||'#ddd4c0',id:q}),T=dummy(ctx,{down:true,ease:.05*k,hang:.6,taut:50}),old=ctx.year<1870,hole=armhole(T,(old?mix(.12,.30,smooth(.70,.98,s)):.08)*s,old?1.62:1.56,0),N=neckline(T,.98*s,0),out=[...fronts(T,ctx,{N,hole,edge:()=>.98*s,mat:id(21),thick:.012*k,nu:30})]
 for(const sd of[1,-1])out.push(old?fullSleeve(T,ctx,sd,hole,{mat:id(22)}):lined(sleeveFolds(T,ctx,sd,sleeve(T,ctx,sd,hole,{mat:id(22),ease:.13*k,wide:.03*k,head:.02,slack:.12,steps:34,bend:.12,seed:3,thick:0}),{deep:.034,more:5}),.012*k))
 return out}

/* ------------------------------------------------------------------ chest_waistcoat */
// It goes on after shirt, collar and neckcloth, so that these lie inside it.
SI.wear.chest_waistcoat=(ctx,o)=>{const M=marks(ctx),{k,s}=M,cm=.1*k,y=ctx.year,cloth=o.cloth||{name:y<1790?'broadcloth':y<1870?'waistcoat-spots':'worsted',col:y<1870?'#8e3428':'#26262a'},hex=SI.dyeCol(cloth.col||'#5a4636'),fab=(id,c=cloth)=>ctx.fabric(c.name,{...c,id}),mat=fab(31)
 const rows=num(o.rows,1),nb=num(o.buttons,8),bd=num(o.button_d,1.4)*cm/2,sp=num(o.spacing_cm,3)*cm,col=o.collar||'none',knot=(ctx.spec.wear||[]).some(w=>w.id==='neck_cloth'||w.id==='neck_tie'),top=Math.max(num(o.top_cm,1)*cm,col==='stand'&&knot?.62*k:0),ch=num(o.collar_cm,col==='none'?0:3)*cm,deep=o.neckline==='V'||top>.45*k,turned=col==='turned'||col==='shawl'||col==='notched',shawl=col==='shawl'||col==='turned'&&y<1890
 const under=coated(ctx),own=under||(ctx.spec.wear||[]).some(w=>/^chest_(?!waistcoat)/.test(w.id))?[]:shirtUnder(ctx,o)
 const over=(rows===2?.50:.13)*k,lap=(turned?.085:.05)*k,T=dummy(ctx,{down:true,ease:(own.length?.085:.045)*k,cover:(x,Y)=>!deep||Math.abs(x)>M.side[0]*clamp((Y-M.pit[1]+top)/(M.side[1]-M.pit[1]+top))*.85,fold:pressed(ctx,{vb:M.pit[1]-top,strain:.012,drape:0,rumple:.010,seed:2}),hang:.55}),hole=under?armhole(T,-.34*k,1.30,.30,true):armhole(T,-.36*k,1.36,.10,false,.62),kx=clearNeck(T,ctx,.02),N=neckline(T,Math.min(kx,M.side[0]+.16*s),deep?.28*k:Math.max(0,top-.12*k)),vb=N.vp+(deep?.28*k:Math.max(0,top-.12*k))-top,out=[],solid=[],small=[]
 let L,g=null,xe=0;if(turned){let W=ch*(shawl?1.15:1.25);for(let i=0;i<12;i++){g=turnback(T,N,{close:N.vp-vb,over,W,notch:(y<1870?-.05:.05)*k,slope:.5,step:W*.5,kind:shawl?'shawl':'notch',bow:1.22,least:.62});if(g.T[0]<hole(g.T[1])-.08*s)break;W*=.94}g.Wd=W;L=v=>v<g.vb?-over:v<N.vr?g.bx(v):N.x(v)}
 else if(deep){// straight edges from the top button to the side of the neck; with a standing collar they stop at its front corner
  const st=col==='stand',q=st?.36:1,[ex,ev]=st?N.front(q):[N.kx,N.vr];xe=st?ex:0;L=v=>v<vb?-over:v<ev?mix(-over,ex,(st?1-(1-clamp((v-vb)/(ev-vb)))**1.35:1-(1-clamp((v-vb)/(ev-vb)))**1.22)):N.x(v)}
 else L=v=>{const e=-over,x=N.x(v);if(v<=vb)return e;const t=smooth(N.vp-.02*k,N.vp+.05*k,v);return v<N.vp?mix(e,0,smooth(vb,N.vp,v)):mix(Math.max(0,e),x,t)}
 // A second waistcoat under this one: its edge shows as a stripe of another colour.
 if(o.layered){const c2=o.trim||{name:'broadcloth',col:'#8e3428'},m2=ctx.fabric(c2.name||'broadcloth',{...c2,id:33}),e=.13*k,wd=e+.14*k,pts=[];if(deep||turned)for(let i=0;i<=24;i++){const v=mix(vb-.1*k,N.vr-.02*k,i/24);pts.push([Math.max(-.02,L(v)),v])}else for(let i=0;i<=24;i++)pts.push(N.front(i/24*.985));for(const sd of[1,-1])out.push(tape(T,pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(24,i+1)],t=unit([b[0]-a[0],b[1]-a[1],0]),h=e-wd/2;return[sd*Math.max(0,p[0]-t[1]*h),p[1]+t[0]*h]}),wd,{mat:m2,lift:-.026*k,dome:0,cols:5,n:44,thick:.006*k}))}
 solid.push(...fronts(T,ctx,{N,hole,edge:L,over,lap,mat,bare:true,thick:.03*k,room:col==='stand'||(ctx.spec.wear||[]).some(w=>w.id==='neck_turned_collar')?.035*k:0,lift:o.layered?()=>.012*k:null}))
 // needlework or gold lace down both fronts, beside the buttons
 const ed=num(o.edging_cm,0)*cm;if(ed>.02&&o.trim&&!turned&&rows!==2){const own2=/embroid/.test(o.trim.name||''),em=ctx.fabric(o.trim.name||'braid',{...o.trim,...(own2&&!o.trim.col?{col:hex}:{}),width:ed,id:37}),v1=deep?ev2():N.vp-.02*k;function ev2(){let v=N.vr-.05*k;while(v>vb&&L(v)+ed*.5>hole(v)-.1*s)v-=.03;return v}for(const sd of[1,-1])small.push(tape(T,range(70,t=>{const v=mix(M.floor,v1,t);return[sd*Math.max(bd+.05*k+ed*.5,L(v)+ed*.55),v]}),ed,{mat:em,way:sd,cols:7,lift:()=>(sd>0?lap:0)+.007,dome:.005}))}
 if(turned)(under?out:solid).push(...revers(T,ctx,{kind:shawl?'shawl':'notch',g,N,over,lap,open:false,fall:ch*(under?.35:.8),stand:(under?.05:.16)*k,W:g.Wd,matF:fab(34),matL:fab(35),thin:under?.42:.62,slim:under?.30:1,limit:v=>hole(v)-.08*s}).meshes)
 if(col==='stand'){const S=stand(T,ctx,N,{h:Math.max(.12*k,ch),gap:deep?xe:.03*k,round:.10*k,...(under?{lean:0,room:.012,off:0,most:.32,slant:0}:{lean:.02*k,slant:.02*k}),mat:fab(35),thick:.03*k,quilt:y<1850&&ch>.32*k?1:0});solid.push(S.mesh)}
 // buttons: metal in the country, covered or glass in town
 const kind=o.metal?'dome':y>=1870?'flat':'cloth',bt=buttonStyle(ctx,o,kind,cloth,hex,36),th=shade(hex,.6),dv=v=>rows===2?(over-.16*k)*(1+.16*smooth(vb-1.6*k,vb,v)):0,v1=vb-(deep||turned?.07*k:.10*k)
 const seen=inView(ctx,M);for(let i=0;i<nb+6;i++){const v=v1-i*sp;if(v<M.floor+.05)break;if(!seen(rows===2?dv(v):0,v))continue;if(rows===2){for(const sd of[1,-1])small.push(...button(T,sd*dv(v),v,bd,{...bt,lift:lap+.035*k,seed:i}));small.push(...buttonhole(T,-dv(v)+.05*k,v,bd*2.3,{col:th,lift:lap+.008}))}else small.push(...buttonhole(T,.03*k,v,bd*2.5,{col:th,lift:lap+.008}),...button(T,0,v,bd,{...bt,lift:lap+.035*k,seed:i}))}
 return finish(ctx,[...own,...solid,...out,...small],[...own,...solid])}
SI.wear.chest_waistcoat.layer=37

/* A shirt sleeve turned up over the elbow: the sleeve as it is cut, ended above the crook of the arm (so that the arm may bend as it likes), and round its end the cloth that was turned over, two or three times, each turn a little shorter than the last. */
const rolledUp=(T,ctx,sd,hole,{mat,old})=>{const{k,s,M}=T,r=ctx.rnd('rolled'+sd),S0=M.world([M.shoulder[0]*sd,M.shoulder[1],M.shoulder[2]]),E=M.world([M.elbow[0]*sd,M.elbow[1],M.elbow[2]]),d=unit(sub(E,S0)),L=len(sub(E,S0)),end=L*(.97+.03*r()),far=p=>dot(sub(p,S0),d)
 let m=sleeve(T,ctx,sd,hole,{mat,ease:(old?.17:.11)*k,wide:.02*k,head:old?.08:.02,slack:.12,steps:30,bend:.12,seed:3,thick:0});m=sleeveFolds(T,ctx,sd,m,{deep:.034,more:6});const c=SI.cut({p:m.p,n:m.n||SI.meshNormals(m),uv:m.uv,idx:m.idx,mat},p=>end-far(p));c.mat=mat
 // How wide the sleeve is all round where it ends.
 const o=unit(sub([sd,0,0],mul(d,d[0]*sd))),f=cross(d,o),A=36,R=new Float32Array(A),q=c.p;for(let i=0;i<q.length;i+=3){const v=sub([q[i],q[i+1],q[i+2]],S0),a=dot(v,d);if(a<end-.30*k)continue;const x=dot(v,o),z=dot(v,f),j=((Math.round(Math.atan2(z,x)/Math.PI/2*A)%A)+A)%A;R[j]=Math.max(R[j],Math.hypot(x,z))}
 let mean=0,n=0;for(const v of R)if(v){mean+=v;n++}if(n<A*.6)return[lined(c,.012*k)];mean/=n;for(let t=0;t<5;t++){const v=R.slice();for(let j=0;j<A;j++)R[j]=((v[(j+A-1)%A]||mean)+2*(v[j]||mean)+(v[(j+1)%A]||mean))/4}
 const turns=2+(r()<.5?1:0),wide=(.42+.12*r())*k,w1=r()*6,P=[[.10,-.012],[0,-.004],[-.015,.022]];for(let t=0;t<turns;t++){const a0=t/turns,a1=(t+1)/turns,h=.030+.022*(turns-t);P.push([mix(a0,a1,.04),h],[mix(a0,a1,.5),h+.012],[mix(a0,a1,.90),h+.004],[mix(a0,a1,.99),h-.016])}P.push([1.0,.004]);
 const nz=ctx.noise3,G=P.map(([a,h],i)=>range(A,(_,j)=>{const t=j/A*2*Math.PI,at=end-a*wide*(1+.10*Math.sin(t+w1))+.02*k,u=R[j]+h*k*1.5+(nz(j*.35+w1,i*.5,sd*4)-.5)*.026*k*(i>1);return add(S0,add(mul(d,at),add(mul(o,Math.cos(t)*u),f,Math.sin(t)*u)))})),g=SI.grid(G,{closed:true,mat});g.n=SI.meshNormals(g);{/* outwards */let v=0;for(let i=0;i<g.p.length;i+=3){const e=sub([g.p[i],g.p[i+1],g.p[i+2]],S0),a=dot(e,d);v+=dot(sub(e,mul(d,a)),[g.n[i],g.n[i+1],g.n[i+2]])}if(v<0){for(let i=0;i<g.idx.length;i+=3){const x=g.idx[i+1];g.idx[i+1]=g.idx[i+2];g.idx[i+2]=x}g.n=null}}
 return[lined(c,.012*k),SI.clothUV?.(ctx,g)||g]}
/* ------------------------------------------------------------------ chest_shirt */
SI.wear.chest_shirt=(ctx,o)=>{const M=marks(ctx),{k,s}=M,cm=.1*k,y=ctx.year,pl=o.placket||(y<1840?'slit':y<1915?'half':'full'),old=pl==='slit',cloth=o.cloth||o.linen||{name:old?'linen':'shirting',col:old?'#ddd4c0':'#e9e6de'},hex=SI.dyeCol(cloth.col||'#e4ddcc'),fab=(id,c=cloth)=>ctx.fabric(c.name,{...c,id}),mat=fab(21),G=num(o.gathers,old?.5:0),nz=ctx.noise3,rd=ctx.rnd('shirt'),stiff=pl==='starched_front'
 const oc=(ctx.spec.wear||[]).find(w=>w.id==='neck_turned_collar'),open=num(oc?.open_cm,0)*cm,n1=ctx.rnd('sh')()*50
 // Soft folds that run from the armhole down towards the front, different on each side.
 const pulls=[1,-1].flatMap(sd=>range(2,(t,i)=>[sd,(1.52-.07*i)*s,M.under[1]+(.64-.46*i+.18*(rd()-.5))*k,(.36+.28*rd()+.38*i)*s,M.under[1]-(.32+.54*i+.3*rd())*k,(.105+.035*rd())*k,(.031+.014*rd())])),drag=(x,v)=>{let h=0;const sg=x<0?-1:1,u=Math.abs(x);for(const[sd,a,b,c,d,w,amp]of pulls){if(sd!==sg)continue;const dx=c-a,dy=d-b,L=Math.hypot(dx,dy),t=((u-a)*dx+(v-b)*dy)/L/L;if(t<0||t>1)continue;const e=((u-a)*dy-(v-b)*dx)/L/w;if(Math.abs(e)<3)h+=amp*(Math.exp(-e*e)-.5*Math.exp(-((e-1.5)**2)))*smooth(0,.2,t)*smooth(1,.5,t)}return h}
 const folds=(x,v)=>{const u=Math.abs(x),low=smooth(M.pit[1]-.2*k,M.pit[1]-1.6*k,v),h=(nz(x*2.1+n1,v*.75,2)-.5)*(old?.11:.085)*low+(nz(x*4.6+n1,v*1.4,5)-.5)*(old?.055:.034)+(old?0:drag(x,v));return(stiff?h*smooth(.55,1.1,u):h)*k}
 const T=dummy(ctx,{down:true,ease:(old?.09:.055)*k,fold:folds,hang:.7,taut:60}),drop=old?.34*k:-.015*k,hole=armhole(T,drop,old?1.66:1.56,0,coated(ctx)),N=neckline(T,clearNeck(T,ctx,-.02),old?-.08*k:-.04*k),out=[],small=[],throat=[]
 const slitV=old?num(o.slit_cm,16)*cm:open,vs=N.vp-Math.max(slitV,.02),wide=old?.09*k:open*.42,overlap=old?0:.10*k
 /* The collar of an open shirt is sewn to its fronts: both edges go up to where the collar ends, and on along its seam (wear-neck.js, neckOf), on a thick neck as on a thin one. */
 const F=oc&&open>.02&&!old&&SI.neck?(()=>{const R=SI.neck.neckOf(ctx),g=.08+Math.min(.42,open*.5),P=range(19,t=>{const a=mix(g,1.15,t),y=SI.neck.tab(R.seam,a),[x]=M.loc(R.at(a,R.wall(a,y,ctx.bare),y));const v=T.vAt(x,y)+.015*k;return[v,mix(x,Math.max(x,N.x(v)),smooth(.7,1.15,a))]}).filter((p,i,A)=>!i||p[0]>A[i-1][0]);return{...N,vp:P[0][0],x:v=>{let i=1;while(i<P.length&&P[i][0]<v)i++;return i<P.length?Math.min(Math.max(N.x(v),P[0][1]),mix(P[i-1][1],P[i][1],clamp((v-P[i-1][0])/(P[i][0]-P[i-1][0])))):N.x(v)}}})():N,w1=F===N?wide:F.x(F.vp)
 const L=v=>v>=F.vp?Math.max(F.x(v),w1):v>vs?w1*((v-vs)/(F.vp-vs))**.9-overlap*(1-smooth(0,.3,(v-vs)/(F.vp-vs))):-overlap
 // Gathers run down from the neck band and die out on the chest.
 const pleat=(x,v,sd)=>{if(!G)return 0;const nx=N.x(Math.min(v,N.vr)),d=Math.hypot(Math.max(0,x-nx),Math.max(0,N.vp-v)*(x<nx?1:0)),a=Math.exp(-((d/(.95*k))**1.4)),f=Math.sin(T.u(x)*52/k+3*nz(x*3,v*.7+sd*9,1))*.5+Math.sin(T.u(x)*31/k+4*nz(x*2,v*.6,6+sd));return G*.020*k*a*f}
 const panels=fronts(T,ctx,{N:F,hole,edge:L,over:overlap,lap:old?.004:.018*k,mat,thick:.014*k,nu:G?84:46,lift:pleat})
 out.push(...panels)
 if(!coated(ctx)&&!(old&&robed(ctx)))for(const sd of[1,-1]){if(o.sleeve==='rolled'&&SI.rolled(ctx.spec)){out.push(...rolledUp(T,ctx,sd,hole,{mat:fab(22),old}));continue}if(old){out.push(fullSleeve(T,ctx,sd,hole,{mat:fab(22)}));continue}let m=sleeve(T,ctx,sd,hole,{mat:fab(22),ease:.06*k,wide:.03*k,head:0,slack:.032,steps:34,bend:.17,seed:3,thick:0});m=lined(sleeveFolds(T,ctx,sd,m,{deep:old?.050:.025,more:old?9:3}),.012*k);if(o.sleeve==='close')m.full=.70/* cut close: held up, it does not hang from the arm like a sack (wear-held-sleeves.js) */;out.push(m)}
 // The neck may lean well forward of the ridge of the shoulders.
 // Join the actual cut edges of both panels to the collar seam.
 if(oc){
  const R=SI.neck.neckOf(ctx)
  for(const sd of [1,-1]){
   const [f,b]=panels.slice(sd>0?0:2),at=(m,j,i)=>{
    const c=sd>0?i:m.cols-1-i,o=3*(j*m.cols+c)
    return{p:Array.from(m.p.subarray(o,o+3)),v:m.uv[(o/3)*2+1]}
   }
   const edge=[]
   for(let j=f.rows-1;j>=0;j--){
    const q=at(f,j,0),p=q.p
    if(sd*R.polar(p).a<.53||p[1]<M.pit[1]-.12*k)break
    edge.unshift(q)
   }
   let c=0
   while(c+1<b.cols&&sd*M.loc(at(b,0,c+1).p)[0]<=F.kx)c++
   for(;c>=0;c--)edge.push(at(b,0,c))
   if(edge.length<2)continue
   const join=edge.map(({p})=>{
    const a=R.polar(p).a,y=SI.neck.tab(R.seam,a)+.04*k
    return R.at(a,R.wall(a,y,ctx.bare)+.02*k,y)
   })
   const rows=range(7,t=>edge.map(({p},i)=>lerp(p,join[i],t)))
   // Continue the grain of the shirt over the shoulder.
   const [piece]=SI.neck.cloth(R,rows,mat,0)
   rows.forEach((row,j)=>row.forEach((p,i)=>{
    const [x,,z]=M.loc(p),o=(j*row.length+i)*2
    piece.uv[o]=T.u(x)
    piece.uv[o+1]=edge[i].v+M.loc(edge[i].p)[2]-z
   }))
   small.push(piece)
  }
 }
 // Carry the closed shirt front right under the stand. On a
 // sloping chest a fixed length can end short of the collar.
 if(oc&&!open&&!old){
  const R=SI.neck.neckOf(ctx),join=range(21,w=>{
   const x=(w-.5)*1.1*k,a=(w-.5)*1.7,y=SI.neck.tab(R.seam,a)+.06*k
   return[T.at(x,N.vp-.06*k,.004*k).p,M.loc(R.at(a,R.wall(a,y,ctx.bare)+.02*k,y))]
  })
  throat.push(sheet(T,range(7,t=>join.map(([p,q])=>lerp(p,q,t))),{mat}))
 }
 const thread=shade(hex,.80),line=(pts,w=.010,l=.010)=>tape(T,pts,w*k,{mat:{kind:'linen',col:SI.linear(thread),shine:0,rough:1,id:23},lift:l,dome:.002,cols:3}),bmat=ctx.fabric(y<1950?'mother-of-pearl':'plastic',{...(y<1950?{}:{col:shade(hex,1.3)}),id:24}),bt={kind:'flat',mat:bmat,holes:4,thread:hex}
 if(old){// the slit ends in a small worked bar; one thread button on the band belongs to the neck maker
  /* nothing round the neck but jewellery: then the shirt shows its own narrow band, into which it is gathered */if(!SI.ask(()=>(ctx.spec.wear||[]).some(w=>/^neck_/.test(w.id)&&!/bead|torc|breast|claws|garland|yoke|feather/.test(w.id))))out.push(stand(T,ctx,N,{h:.20*k,gap:wide,round:.05*k,lean:.02*k,off:.02*k,mat:fab(21),thick:.028*k}).mesh);
  small.push(tape(T,[[-.05*k,vs],[.05*k,vs]],.03*k,{mat:fab(23),lift:.02*k,dome:.01}))}
 else if(pl==='full'||pl==='half'||pl==='hidden'){const w=.17*k,l=.030*k,vEnd=pl==='half'?N.vp-2.35*k:M.floor,band=range(2,()=>0);const up=F!==N&&pl!=='hidden'&&F.vp-vs>.25*k,at=(sd,v)=>{const x=L(Math.min(v,F.vp))+w*.98;return sd*mix(0,x,sd>0?smooth(-.12*k,.42*k,v-vs):smooth(-.06*k,.26*k,v-vs))};
  if(pl!=='hidden'){/* Open, both strips run on up to the collar: the one with the buttonholes on his left, the one with the buttons on his right. */const P=(sd,from,to,e=0)=>range(70,t=>{const v=mix(from,to,t);return[at(sd,v)+e,v]}),ways=up?[[-1,vs-.06*k,F.vp+.05*k,l*.5],[1,vEnd,F.vp+.05*k,l]]:[[1,vEnd,vs+(open?.02:.02*k),l]];for(const[sd,a,b,h]of ways){const q=up?P:(s,a,b,e=0)=>[[e,b],[e,a]];out.push(tape(T,q(sd,a,b),w*2,{mat:fab(25),lift:h,dome:.004,cols:7,thick:.014*k,n:up?90:60}));for(const e of[-1,1])small.push(line(q(sd,a,b,e*(w-.055*k)),.010,h+.006))}
   if(pl==='half')small.push(line([[-w*.8,vEnd+.06],[w*.8,vEnd+.06]],.010,l+.006),line([[-w*.8,vEnd+.22*k],[w*.8,vEnd+.22*k]],.010,l+.006))}else small.push(line([[.15*k,vs],[.15*k,M.floor]],.010,.022*k))
  if(pl!=='hidden')for(let i=-1;i<8;i++){const v=N.vp-.62*k-i*.88*k;if(v<vEnd+.12*k)break;if(v>vs-.02){if(!up||v>F.vp-.12*k||v<vs+.10*k)continue;const x=at(1,v);small.push(tape(T,[[x,v-.085*k],[x,v+.085*k]],.020*k,{mat:{kind:'linen',col:SI.linear(shade(hex,.80)),shine:.1,rough:.9,id:24},lift:l+.006,dome:.006,cols:3}),...button(T,at(-1,v),v,.056*k,{...bt,lift:l*.55+.018*k}));continue}small.push(tape(T,[[0,v-.085*k],[0,v+.085*k]],.020*k,{mat:{kind:'linen',col:SI.linear(shade(hex,.86)),shine:.1,rough:.9,id:24},lift:l+.006,dome:.006,cols:3}),...button(T,0,v,.056*k,{...bt,lift:l+.018*k}))}}
 else if(stiff){// a starched bib: smooth, stiff, with two studs
  const m=ctx.fabric('starched',{col:hex,id:26}),bw=1.02*s,vq=N.vp-2.75*k,R2=range(34,t=>{const v=mix(vq,N.vp+.10*k,t),a=bw*Math.min(1,Math.sqrt(clamp((v-vq)/(.5*k)))),x0=v>N.vp?N.x(v)+.0:0;return range(37,w=>{const q=(w-.5)*2,sg=q<0?-1:1,x=sg*mix(x0,a,Math.abs(q));return T.at(x,v,.035*k).p})});out.push(thicken(sheet(T,R2,{mat:m,uv:(r,c)=>[(c/36-.5)*2*bw,r*.1]}),.018*k));small.push(tape(T,[[-.10*k,N.vp-.02],[-.10*k,vq+.3]],.012*k,{mat:{kind:'linen',col:SI.linear(shade(hex,.8)),shine:0,rough:1,id:27},lift:.040*k,dome:.002,cols:3}));for(let i=0;i<3;i++)small.push(...button(T,0,N.vp-(.62+.95*i)*k,.045*k,{kind:'dome',mat:ctx.fabric(o.metal?.name||'mother-of-pearl',{id:28}),lift:.045*k}))}
 if(num(o.frill_cm,0)>0){// a frill down both sides of the slit
  const f=num(o.frill_cm,0)*cm,len2=1.9*k,rows2=range(9,t=>range(90,q=>{const v=N.vp-.05*k-q*len2,wv=Math.sin(q*len2*22/k+1.3*Math.sin(q*9)),x=t*f*(.95+.1*Math.sin(q*31));return T.at(.02*k+x+.25*x*wv*.2,v-.10*f*t,(.035+.05*t+.050*wv*t)*k).p})),lm=ctx.fabric('lawn',{col:hex,sheer:0,id:29});for(const sd of[1,-1]){const r3=rows2.map(r=>r.map(p=>[p[0]*sd,p[1],p[2]]));out.push(thicken(sheet(T,(sd>0?r3.map(r=>[...r].reverse()):r3).map(r=>r),{mat:lm}),.006))}}
 if(o.pocket){const x0=.62*s,x1=x0+1.12*k,v1=N.vp-1.28*k,v0=v1-1.28*k,l=.020*k;out.push(patch(T,1,[[x0,v0],[x1,v0],[x1,v1],[x0,v1]],{mat:fab(27),lift:l,thick:.012*k,nu:16,nv:14}));const q=.05*k;small.push(line([[x0+q,v1-.02],[x0+q,v0+q],[x1-q,v0+q],[x1-q,v1-.02]].flatMap((p,i,a)=>i?[lerp(a[i-1],p,.5),p]:[p]),.010,l+.006),line([[x0,v1-.20*k],[x1,v1-.20*k]],.010,l+.006))}
 return finish(ctx,[...out,...small,...throat],[...out,...throat])}

// A modern button-front shirt has a lower undershirt beneath
// its open neck. Keep the ordinary high shift on children.
SI.wear.chest_shirt.neckline=(o,{year,age})=>age>=18&&year>=1900&&o.placket==='full'?5.21:undefined

// A ruff, falling collar or bands go over this garment: its own collar must stay low.
const covered=ctx=>(ctx.spec.wear||[]).some(w=>w.id==='neck_ruff'||w.id==='neck_falling_collar')?1:(ctx.spec.wear||[]).some(w=>w.id==='neck_clergy_tabs')?2:0

/* ------------------------------------------------------------------ chest_doublet */
// Small wings over the armhole seam: a stiffened crescent, widest on top of the shoulder.
const wings=(T,ctx,hole,{w=.30,mat,trimMat,lift=.05,down=0}={})=>[1,-1].flatMap(sd=>{const{k,s}=T,n=34,line=range(n,t=>{const a=(t-.5)*2,back=a<0,q=Math.abs(a);if(back){const x=hole.tip-.10*s*q*q;return[x,T.ridge(x)+q*.75*k]}const v=mix(hole.vr,hole.va+.62*k,q);return[hole(v),v]}),rows=range(7,j=>line.map(([x,v],i)=>{const a=Math.abs(i/(n-1)-.5)*2,wd=w*k*Math.sqrt(Math.max(0,1-a**2.6)),e=T.at(sd*(x-.03*k),v,(lift-.03)*k),o=unit([sd*(1-.35*a),-.16+.25*(1-a)-down,e.n[2]*.55*a+.05]);return add(add(e.p,o,wd*j),e.n,(.045*Math.sin(j*2.4)+.02*j)*k)}));
 const m=sheet(T,sd>0?rows:rows.map(r=>[...r].reverse()),{mat});const M2=thicken(m,.035*k);return[M2,...(trimMat?[cord(T,rows[6],.014*k,trimMat)]:[])]})
SI.wear.chest_doublet=(ctx,o)=>{if(o.trim&&/fur|velvet/.test(o.trim.name||''))o={...o,trim:null};const M=marks(ctx),{k,s}=M,cm=.1*k,y=ctx.year,cloth=o.cloth||{name:'broadcloth',col:'#2b2621'},hex=SI.dyeCol(cloth.col||'#2b2621'),fab=(id,c=cloth)=>ctx.fabric(c.name,{...c,id}),mat=fab(31),pad=num(o.padding,.4),nb=num(o.buttons,14),bd=num(o.button_d,1)*cm/2,sp=num(o.spacing_cm,2.5)*cm,ruff=(ctx.spec.wear||[]).some(w=>w.id==='neck_ruff'),ch=ruff?.27*k:Math.min(num(o.collar_cm,4)*cm,covered(ctx)===1?.09*k:9),open=num(o.open_cm,0)*cm,soft=cloth.name==='vadmal'||cloth.name==='homespun',peas=y>1560&&y<1622?pad:pad*.25
 const press=pressed(ctx,{vb:null,drape:.012,rumple:soft?.020:.010,seed:6}),belly=(x,v)=>peas*.42*k*Math.exp(-(((v-(M.pit[1]-2.15*k))/(.95*k))**2))*Math.exp(-((x/(.85*s))**2))
 const T=dummy(ctx,{down:true,ease:(.055+.10*pad)*k,fold:(x,v)=>press(x,v)+belly(x,v),hang:.75}),hole=armhole(T,-.10*k,1.44,0,coated(ctx)),N=neckline(T,clearNeck(T,ctx,.0),0),out=[],small=[],lap=.04*k,over=.10*k,vo=N.vp-1.15*k
 const L=v=>v>=N.vp?N.x(v):open?mix(-over,open/2,smooth(vo,vo-1.3*k,v)):-over
 const front=fronts(T,ctx,{N,hole,edge:L,over,lap:open?.02*k:lap,mat});out.push(...front)
 if(!coated(ctx))for(const sd of[1,-1]){let m=sleeve(T,ctx,sd,hole,{mat:fab(32),ease:(.07+.05*pad)*k,head:.03,slack:.08,bend:.45,thick:0});out.push(lined(sleeveFolds(T,ctx,sd,m,{deep:soft?.036:.028,more:3}),.03*k))}
 if(ch>.02){const S=stand(T,ctx,N,{h:ch,front:ruff,gap:open?.05*k:.012*k,round:.04*k,lean:.03*k,mat:fab(33),thick:.05*k});(ruff?small:out).push(S.mesh);if(o.trim&&!covered(ctx))small.push(cord(T,S.top,.013*k,ctx.fabric(o.trim.name||'braid',{...o.trim,id:34})))}
 const tm=o.trim&&ctx.fabric(o.trim.name==='braid'||!o.trim.name?'braid':o.trim.name,{metal:false,...o.trim,id:34});if(o.wings!==false&&o.wings!==0&&!(y>1632&&covered(ctx)===1&&!ruff))out.push(...wings(T,ctx,hole,{w:covered(ctx)===1&&!ruff?.20:y<1600?.24:.29,down:covered(ctx)===1&&!ruff?.42:.26,mat:fab(35),trimMat:tm}))
 // Guards of braid down the front and in the panes.
 if(tm&&!soft){const vt=x=>{let v=N.vp;while(v<N.vr-.05&&N.x(v)<x+.04)v+=.03;return v-.02};for(const sd of[1,-1])for(const[a,b]of[[.13,.12],[.52,.36],[.94,.66]])small.push(tape(T,range(20,t=>{const v=mix(M.floor,vt(a*s),t);return[sd*mix(b*s,a*s,smooth(M.floor,M.pit[1],v)),v]}),.055*k,{mat:tm,lift:x=>T.up(x)+.014,dome:.012}))}
 // Slashes: short cuts in rows, the lining puffing through.
 if(o.slashes){const lc=o.lining||o.linen||{name:'taffeta',col:'#cfc4ae'},lm=ctx.fabric(lc.name||'taffeta',{...lc,id:36}),dark={kind:'wool',col:[.010,.008,.007],shine:0,rough:1,id:36},qs=ctx.rnd('slashes'),cutAt=(sd,x,v,l,a)=>{const open=.78+.44*qs()/* a cut gapes a quarter of its length or less, one more than the other */;l*=.94+.20*qs();a+=(qs()-.5)*.10;const W=(w,h)=>range(9,t=>range(5,q=>{const e=(q-.5)*2,z=Math.sin(t*PI),d=(t-.5)*l;const X=sd*(x+Math.sin(a)*d+e*w*z*Math.cos(a));return T.at(X,v+Math.cos(a)*d-e*w*z*Math.sin(a),h*(1-e*e)*z+.008+T.up(X)).p})),fix=r=>sd>0?r:r.map(q=>[...q].reverse()),b=sheet(T,fix(W(.036*k*open,.004)),{mat:dark}),c=sheet(T,fix(W(.026*k*open,.026*k)),{mat:lm});b.fine=c.fine=true;b.slash={rows:9,cols:5}/* for whoever draws it by the line: a cut with two lips */;c.slash={inner:true};return[b,c]};const cols=[[.325,.24],[.73,.51],[1.14,.84]];for(const sd of[1,-1])cols.forEach(([a,b],c)=>{for(let r=0;r<8;r++){const v=N.vp+.30*k-(.40*r+(c%2)*.20)*k,x=mix(b*s,a*s,smooth(M.floor,M.pit[1],v));if(x>hole(v)-.10*s||v<M.floor+.2||(v>N.vp-.2*k&&x<N.x(v+.1)+.12))continue;small.push(...cutAt(sd,x,v,.27*k,.22))}})}
 const kind=o.metal?'ball':'cloth',bt=buttonStyle(ctx,o,kind,cloth,hex,37),th=shade(hex,.6);if(kind==='cloth')bt.kind='ball';for(let i=0;i<nb+4;i++){const v=N.vp-.10*k-i*sp;if(v<M.floor+.04)break;const x=open?Math.max(0,L(v))*1+.07*k*smooth(vo,vo-.4*k,v):0;small.push(...button(T,-x,v,bd,{...bt,lift:(x>.02?0:lap)+.022*k,seed:i}));small.push(tape(T,[[x+.02*k,v],[x+.13*k,v]],.016*k,{mat:{kind:'silk',col:SI.linear(th),shine:.2,rough:.6,id:38},lift:lap+.008,dome:.006,cols:3,n:5}))}
 return finish(ctx,[...out,...small],out)}

/* ------------------------------------------------------------------ chest_buttoned_jersey: the Faroese knappatroyggja */
SI.wear.chest_buttoned_jersey=(ctx,o)=>{const M=marks(ctx),{k,s}=M,cm=.1*k,y=ctx.year,cloth=o.cloth||{name:'knit-fine',col:'#1e2a38'},hex=SI.dyeCol(cloth.col||'#1e2a38'),fab=(id,c=cloth)=>ctx.fabric(c.name,{...c,id}),mat=fab(31),nb=num(o.buttons_side,12),bd=num(o.button_d,1.3)*cm/2,sp=num(o.spacing_cm,3.5)*cm,band=num(o.band_cm,3.5)*cm,gapT=o.closed?0:num(o.gap_top_cm,12)*cm/2,tw=num(o.tape_cm,.8)*cm,tm=ctx.fabric(o.trim?.name||'braid',{metal:false,col:shade(hex,.62),...o.trim,id:34})
 const nz=ctx.noise3,T=dummy(ctx,{down:true,ease:.055*k,cover:(x,Y)=>Math.abs(x)>gapT*.8*clamp((Y-M.pit[1]+3.4*k)/(3.4*k)),fold:(x,v)=>((nz(x*2.2+9,v*2.6,4)-.5)*.050+(nz(x*5,v*4.5,7)-.5)*.022)*k*smooth(M.pit[1]+.2*k,M.pit[1]-.8*k,v),hang:.45}),hole=armhole(T,.10*k,1.54,0,coated(ctx)),N=neckline(T,clearNeck(T,ctx,.01),0),out=[],small=[],lap=.03*k,over=o.closed?.12*k:0
 // The edges lean together from the collarbones to the waist, and are bent a little by the body.
 const e0=v=>o.closed?-over:mix(.14*k,Math.max(gapT,.16*k),clamp((v-(N.vp-3.6*k))/(3.6*k))**1.15),L=v=>{if(v<=N.vp)return e0(v);const n=N.x(v);return Math.max(n,e0(N.vp)*(o.closed?0:1))},xb=Math.max(.012,L(N.vp+.001))
 out.push(...fronts(T,ctx,{N,hole,edge:L,over,lap:o.closed?lap:0,mat,thick:.03*k}))
 if(!coated(ctx))for(const sd of[1,-1]){let m=sleeve(T,ctx,sd,hole,{mat:fab(32),ease:.09*k,head:.0,slack:.16,bend:.22,steps:30,thick:0});out.push(lined(sleeveFolds(T,ctx,sd,m,{deep:.032,more:4}),.025*k))}
 const S=stand(T,ctx,N,{h:band,gap:xb,round:.03*k,lean:.015*k,mat:ctx.fabric(cloth.name,{...cloth,id:33}),thick:.035*k});out.push(S.mesh)
 // The tape runs up one edge, round the band and down the other.
 if(tw>.01){for(const sd of[1,-1]){const l2=(x)=>(sd>0&&o.closed?lap:0)+.014;small.push(tape(T,edgeLine(L,M.floor,qv(N,xb),tw*.45,60).map(p=>[p[0]*sd,p[1]]),tw,{mat:tm,lift:l2,dome:.012}))}small.push(cord(T,S.top.map(p=>add(p,[0,-.004,0])),.020*k,tm,8));for(const i of[0,S.rows.length-1])small.push(cord(T,S.rows[i],.022*k,tm,8))}
 const silver=o.metal||{name:y>1885&&o.chain?'silver':y<1840?'pewter':'brass'},bt=buttonStyle(ctx,{metal:silver},'dome',cloth,hex,37),big=ctx.fabric('silver',{id:38}),th=o.trim?.col||shade(hex,.55);for(let i=0;i<nb+3;i++){const v=N.vp-.16*k-i*sp;if(v<M.floor+.05)break;for(const sd of[1,-1]){const x=L(v)+tw+bd+.05*k,first=o.chain&&i===0,l=(sd>0&&o.closed?lap:0)+.022*k;if(o.closed){if(sd>0)small.push(...buttonhole(T,x+.05*k,v,Math.max(.2*k,bd*2.6),{col:th,lift:l-.006}),...button(T,x,v,bd,{...bt,lift:l+.012,seed:i}));continue}small.push(...button(T,sd*x,v,first?bd*1.75:bd,{...bt,...(first?{mat:big}:{}),lift:l,seed:i+(sd>0?0:20)}));if(!first)small.push(...buttonhole(T,sd*(L(v)+tw*.55),v,.15*k,{col:th,lift:l+.004}))}}
 if(o.chain&&!o.closed){const v=N.vp-.16*k,x=L(v)+tw+bd+.05*k,a=T.at(x,v,.09*k).p,b=T.at(-x,v,.09*k).p,nL=26;for(let i=0;i<=nL;i++){const t=i/nL,sag=.30*k*4*t*(1-t),c=[mix(a[0],b[0],t),mix(a[1],b[1],t)-sag,0],q=T.at(c[0],c[1],.02);c[2]=Math.max(mix(a[2],b[2],t)-.04*Math.sin(t*PI),q.p[2]);const t2=unit([b[0]-a[0],b[1]-a[1]-sag*0+(-.30*k*4*(1-2*t)),0]),u=i%2?[0,0,1]:[t2[1],-t2[0],0];small.push(cord(T,range(13,g=>{const w=g*2*PI;return add(add(c,t2,Math.cos(w)*.036*k),u,Math.sin(w)*.021*k)}),.0075*k,big,5))}}
 return finish(ctx,[...out,...small],out)}
SI.wear.chest_buttoned_jersey.layer=(o,ctx)=>(ctx.spec.wear||[]).some(w=>w.id==='chest_waistcoat')?38:20
// cloth length at which the front neckline is x wide
const qv=(N,x)=>N.front(qAt(N,x))[1]

/* ------------------------------------------------------------------ outer_early_coat: coats and jackets before lapels */
SI.wear.outer_early_coat=(ctx,o)=>{const M=marks(ctx),{k,s}=M,cm=.1*k,y=ctx.year,cloth=o.cloth||{name:'vadmal',col:'#5c574f'},hex=SI.dyeCol(cloth.col||'#5c574f'),fab=(id,c=cloth)=>ctx.fabric(c.name,{...c,id}),mat=fab(41),coarse=/vadmal|homespun|frieze/.test(cloth.name),kind=o.collar||'none',ch=kind==='none'?0:num(o.collar_cm,kind==='turned'?5:3)*cm,cl=o.closure||'hooks',nb=num(o.buttons,cl==='buttons'?9:0),bd=num(o.button_d,2)*cm/2,sp=num(o.spacing_cm,5)*cm,gap=num(o.open_cm,3)*cm/2,ed=num(o.edging_cm,0)*cm,far=cl==='open'||gap>.24*k,under1=covered(ctx)===1,welt=o.welt!==false&&!under1
 const needled=/embroid/.test(o.trim?.name||'')&&ed>0/* needlework on the coat's own cloth */,trim=needled?{...o.trim,col:o.trim.col||hex}:o.trim||(ed||o.laced_holes||o.chest_panel?{name:'broadcloth',col:'#98382b'}:null),tm=needled?fab(46):trim&&ctx.fabric(trim.name||'broadcloth',{...trim,id:46}),collarTrim=trim&&(o.chest_panel||(kind!=='none'&&!ed&&!o.laced_holes))
 const lapped=cl==='buttons'&&!far,over=lapped?.13*k:0,lap=lapped?.055*k:0,press=pressed(ctx,{vb:lapped?M.pit[1]-1*k:null,strain:.012,drape:.030,rumple:coarse?.026:/satin|taffeta|silk|damask/.test(cloth.name)?.024:.016,seed:4}),T=dummy(ctx,{down:true,ease:(under1?.045:coarse?.11:.085)*k,cover:(x,Y)=>Math.abs(x)>(far?gap*.8:0),fold:press,hang:.9}),drop=y<1700?.02:.0,hole=armhole(T,(y<1800?-.04:.06)*k+drop,1.50),high=(ctx.spec.wear||[]).some(w=>w.id==='chest_waistcoat'&&w.collar==='stand'),shut=kind==='none'&&!far&&gap<.12*k&&!under1/* closed to the throat: the neck edge runs round the base of the neck and only a thin line of linen shows */,N=neckline(T,shut?Math.max(M.side[0]*.80,clearNeck(T,ctx,-.18)):clearNeck(T,ctx,kind==='none'?.05:.03)+(high?.09*k:0),shut?-.23*k:kind==='none'?.10*k:high?.17*k:.0,shut?.30:.20),out=[],small=[]
 // The front edge. Closed: they meet, with a small opening at the throat. Open: they fall straight from the side of the neck.
 const wob=ctx.rnd('edge'),w1=(wob()-.5)*.10*k,hangs=v=>gap*(.86+.30*smooth(N.vp+.2*k,N.vp-2.2*k,v)),front=v=>lapped?mix(-over,Math.max(0,gap*.5),smooth(N.vp-.55*k,N.vp,v)*(gap>.06?1:0)):far?hangs(v):gap*(.35+.65*smooth(N.vp-1.4*k,N.vp,v)),mkL=(j)=>v=>{const e=front(v)+j*smooth(N.vp,N.vp-2*k,v);if(v<=N.vp)return e;const n=N.x(v),d=n-e,r=.09*k;return d>r?n:d<-r?e:(n+e)/2+Math.sqrt((d*d)/4+r*r*.18)},L=mkL(far?w1:0),LR=mkL(far?-w1:0)
 const body=fronts(T,ctx,{N,hole,edge:L,edgeR:LR,over,lap,mat,thick:(coarse?.045:.035)*k,seam:.010*k});out.push(...body)
 for(const sd of[1,-1]){let m=sleeve(T,ctx,sd,hole,{mat:fab(42),ease:(coarse?.13:.10)*k,head:under1?0:.03,slack:.09,thick:0});out.push(lined(sleeveFolds(T,ctx,sd,m,{deep:coarse?.046:.036,more:coarse?6:4}),.03*k))}
 const cmat=collarTrim?tm:fab(43),x0=Math.max(.012*k,(()=>{let v=N.vp;while(v<N.vr&&N.x(v)<L(v)-.012)v+=.02;return N.x(v)})());let S=null
 if(kind==='band'||kind==='stand'){S=stand(T,ctx,N,{h:Math.max(.10*k,ch),gap:x0,round:(ch>.35*k?.10:.05)*k,lean:(far?.05:.02)*k,slant:far&&ch>.3*k?.05*k:0,off:.02*k,quilt:kind==='stand'&&ch>=.7*k&&y>1795&&y<1855?1:0,mat:cmat,thick:(coarse?.05:.04)*k});out.push(S.mesh)}
 else if(kind==='turned'){S=fallCollar(T,ctx,N,{fall:Math.max(.22*k,ch-.15*k),h:.20*k,gap:x0,point:[far?.10*k:.12*k,.05*k],mat:cmat,thick:.035,r:.040,edge:.045});out.push(S.mesh)}
 // Contrasting edge.
 if(ed>.01&&tm){for(const sd of[1,-1]){const Q=sd>0?L:LR,top=S?qv(N,x0):N.vr;small.push(tape(T,edgeLine(Q,M.floor,top,ed*.42,S?64:90).map(p=>[p[0]*sd,p[1]]),ed,{mat:needled?ctx.fabric(trim.name,{...trim,width:ed,id:48}):tm,way:needled?sd:0,cols:needled?9:5,lift:()=>(sd>0?lap:0)+(needled?.006:.012),dome:needled?.005:.014}));/* and round the cut edge, so that no raw cloth or lining shows beside it */const th=(coarse?.045:.035)*k;small.push(cord(T,edgeLine(Q,M.floor,top,.004*k,S?64:90).map(p=>T.on(p[0]*sd,p[1],(sd>0?lap:0)-th*.5).p),th*.66,tm,8))}if(S?.top){small.push(cord(T,S.top,Math.min(.026*k,Math.min(.026*k,Math.max(.014*k,ed*.32)))/* a cord along the edge, not a rope: broad lace makes it no thicker */,tm,8));for(const i of[0,S.rows.length-1])small.push(cord(T,S.rows[i],Math.min(.026*k,Math.max(.014*k,ed*.32)),tm,8))}if(S?.outer)small.push(cord(T,S.outer,Math.min(.026*k,Math.max(.012*k,ed*.30)),tm,8))}
 // A raised welt where the sleeve is set in and along the shoulder.
 if(welt){const wm=ed>.35*cm&&tm&&!(cl==='open'&&y<1800)/* the lace of a court coat lies on its edges, only livery had it on the seams */?tm:fab(47);for(const sd of[1,-1]){/* where the sleeve turns in under the arm the cord sinks into the seam and is gone: it never ends on open cloth */const arm=range(44,t=>{const v=t<.28?hole.va+.25*k+.17*k*(1-Math.sin((1-t/.28)*PI/2)):mix(hole.va+.42*k,hole.vr,(t-.28)/.72);return T.at(sd*(hole(v)-.012*k),v,mix(-.05,.010,smooth(0,.36,t))*k).p});small.push(cord(T,arm,t=>.028*k*mix(.3,1,smooth(0,.40,t)),wm,8));const x1=N.kx+(kind==='turned'?ch*.5:.05*k)/* in under the collar */;small.push(cord(T,range(18,t=>{const x=mix(hole.tip-.01,x1,t);return T.at(sd*x,T.ridge(x)-.10*k,.008*k).p}),.028*k,wm,8))}}
 // Coloured chest panel of a soldier's jacket.
 const bk=o.button_kind||'dome',bt=buttonStyle(ctx,o.metal?o:{...o,metal:{name:y<1800?'pewter':'brass'}},bk,cloth,hex,45),th=o.laced_holes&&trim?SI.dyeCol(trim.col||'#ddd6c4'):shade(hex,.55);let up=0;if(o.chest_panel&&tm){up=.05*k;const wT=1.12*s,wB=.60*s,vB=Math.max(M.floor,N.vp-3.0*k),edge=v=>mix(wB,wT,smooth(vB,N.vp-.2*k,v)**.8),rows=range(44,t=>{const v=mix(vB,N.vp+.62*k,t);return range(31,w=>{const q=(w-.5)*2,sg=q<0?-1:1,nx=v>N.vp?N.x(v)+.015:0,x=Math.max(nx,edge(Math.min(v,N.vp))*(v>N.vp?1-.30*smooth(N.vp,N.vp+.62*k,v):1));return T.at(sg*mix(nx,x,Math.abs(q)),v,lap+up*.6).p})});out.push(thicken(sheet(T,rows,{mat:tm}),.03*k));for(let i=0;i<nb+4;i++){const v=N.vp-.05*k-i*sp;if(v<M.floor+.05)break;for(const sd of[1,-1])small.push(...button(T,sd*(edge(v)-.13*k),v,bd,{...bt,lift:lap+up,seed:i}))}}
 else if(nb&&cl!=='laces'){// Buttons on his right front, worked holes on the left; country jackets after 1795 carry them on both.
  const both=far&&y>=1795&&y<1945&&bk!=='bone',long=y>1690&&y<1795&&!coarse?.50*k:Math.max(.26*k,bd*2.5),n=far&&nb>2?nb:nb+4;for(let i=0;i<n;i++){const v=N.vp-(kind==='none'?.16:.14)*k-(far?.10*k:0)-i*sp;if(v<M.floor+.06)break;if(underBelt(T,o,0,v,bd))continue;
   if(lapped){small.push(...buttonhole(T,.04*k,v,Math.max(.22*k,bd*2.5),{col:th,lift:lap+.010}),...button(T,0,v,bd,{...bt,lift:lap+.040*k,seed:i}))}
   else{const a=LR(v)+bd+.07*k,b=L(v);small.push(...button(T,-a,v,bd,{...bt,lift:.018*k,seed:i}));if(both)small.push(...button(T,b+bd+.07*k,v,bd,{...bt,lift:.018*k,seed:i+30}));else if(!o.laced_holes)small.push(...buttonhole(T,b+.05*k+long/2+ed,v,long,{col:th,lift:.012,wide:.024}))}
   if(o.laced_holes&&tm)for(const sd of[1,-1]){const e=lapped?.12*k:(sd>0?L(v):LR(v)),l=.72*k,h=.050*k,x1=e+.05*k;small.push(tape(T,[[sd*x1,v+h],[sd*(x1+l*.6),v+h],[sd*(x1+l),v+h*.9],[sd*(x1+l+.07*k),v],[sd*(x1+l),v-h*.9],[sd*(x1+l*.6),v-h],[sd*x1,v-h]],.045*k,{mat:tm,lift:()=>(sd>0?lap:0)+.014,dome:.006,n:26,cols:3}))}}}
 // Hooks and eyes, or a lace.
 if(cl==='hooks'&&!far){const st={kind:'metal',col:SI.linear('#4a4642'),shine:.7,rough:.4,id:48};for(let i=0;i<9;i++){const v=N.vp-.12*k-i*.42*k;if(v<M.floor)break;const a=front(v);if(a>.02)small.push(cord(T,range(9,t=>T.at(mix(-a-.05*k,a+.05*k,t),v+.012*Math.sin(t*PI*2),.012).p),.008*k,st,5))}}
 if(cl==='laces'){const lm={kind:'leather',col:SI.linear('#4a3626'),shine:.15,rough:.8,id:48},st=.42*k;for(let i=0;i<10;i++){const v=N.vp-.10*k-i*st;if(v<M.floor+.1)break;const a=front(v)+.11*k,b=front(v-st)+.11*k;for(const sd of[1,-1]){small.push(cord(T,range(10,t=>T.at(sd*mix(a,-b,t),v-st*t,(.030+.012*sd*Math.cos(t*PI)+.02*Math.sin(t*PI))*k).p),.016*k,lm,6));small.push(...button(T,sd*a,v,.034*k,{kind:'flat',mat:{...lm,id:49},holes:0,lift:.006}))}}}
 if(o.crossbelt)small.push(...belt(T,o,{lift:lap+up+.045*k}))
 return finish(ctx,[...out,...small],out)}

/* ------------------------------------------------------------------ outer_tunic: uniforms */
const pocketFlap=(T,sd,x,v,{w=1.05,h=1.25,mat,lift=.03,btn,piping})=>{const{k,s}=T,a=x*s,b=a+w*k,l=lift*k,out=[patch(T,sd,[[a,v-h*k],[b,v-h*k],[b,v],[a,v]],{mat,lift:l,thick:.022*k,nu:14,nv:12,puff:.03*k})];out.push(tape(T,[[sd*(a+w*k/2),v-.12*k],[sd*(a+w*k/2),v-h*k+.02]],.24*k,{mat,lift:l+.030*k,dome:.004,cols:5,thick:.010}));const fl=range(9,t=>range(21,q0=>{const q=sd>0?q0:1-q0,d=.36*k+.12*k*(1-Math.abs(2*q-1)**1.4);return T.at(sd*mix(a-.02*k,b+.02*k,q),v+.05*k-(1-t)*d,l+(.052+.02*Math.sin(t*2))*k).p}));out.push(thicken(sheet(T,fl,{mat}),.024*k));if(btn)out.push(...btn(sd*(a+w*k/2),v-.33*k,l+.085*k));return out}
SI.wear.outer_tunic=(ctx,o)=>{const M=marks(ctx),{k,s}=M,cm=.1*k,y=ctx.year,cloth=o.cloth||{name:'broadcloth',col:y>1910?'#6b6a55':'#1c2236'},hex=SI.dyeCol(cloth.col||'#1c2236'),kind=o.collar||'stand',ch=num(o.collar_cm,4.5)*cm,rows=num(o.rows,1),nb=num(o.buttons,6),bd=num(o.button_d,2.2)*cm/2,sp=num(o.spacing_cm,5.7)*cm,metal=o.metal||{name:y>1912&&ctx.spec.class==='soldier'?'copper':'brass'},trim=o.trim,tm=ctx.fabric(trim?.name||'broadcloth',{col:'#c0953f',...trim,id:46}),fab=(id,c=cloth)=>ctx.fabric(c.name,{...c,id}),mat=fab(41)
 if(kind==='lapel'){// an open collar with shirt and tie: the coat maker does it, with metal buttons and patch pockets
  const r=SI.wear.outer_lapel_coat(ctx,{...o,gorge:rows===2?'peak':'notch',metal,button_kind:'dome',lapel_cm:num(o.lapel_cm,rows===2?8.5:7.5),collar_cm:ch/cm,rows,buttons:Math.min(nb,rows===2?3:4),close_cm:num(o.close_cm,rows===2?18:16),shoulder:'natural',tunic:true,cloth});return r}
 const lap=.055*k,sep=rows===2?(y<1870?.80:.62)*k:0,over=rows===2?sep+.10*k:.13*k,T=dummy(ctx,{down:true,ease:.085*k,pad:.03*k,fold:pressed(ctx,{vb:M.pit[1]-1.2*k,strain:.014,drape:.026,rumple:.014,seed:4}),hang:.7}),hole=armhole(T,.02*k,1.50),N=neckline(T,clearNeck(T,ctx,.02),0),out=[],small=[],slot=num(o.collar_gap_cm,0)*cm/2
 // Double-breasted fronts run in a slight curve; the upper button is set wide.
 const sepAt=v=>rows===2?mix(sep*(y<1900?.70:.92),sep,smooth(N.vp-2.6*k,N.vp-.2*k,v)):0,L=v=>v<=N.vp-.02*k?-(rows===2?sepAt(v)+.11*k:over)*(1-smooth(N.vp-.16*k,N.vp-.02*k,v)):v<N.vp?0:N.x(v)
 out.push(...fronts(T,ctx,{N,hole,edge:L,over:rows===2?over*.8:over,lap,mat,seam:.008*k}))
 for(const sd of[1,-1]){let m=sleeve(T,ctx,sd,hole,{mat:fab(42),ease:.10*k,head:.05,slack:.07,thick:0});out.push(lined(sleeveFolds(T,ctx,sd,m,{deep:.026}),.03*k))}
 const cloth2=o.collar_cloth||(trim&&!o.piping&&!num(o.bars,0)&&y<1870?trim:null),cmat=cloth2?ctx.fabric(cloth2.name||'broadcloth',{...cloth2,id:43}):fab(43)
 let S;if(kind==='stand'){S=stand(T,ctx,N,{h:ch,gap:Math.max(.012*k,slot),round:slot?.10*k:.03*k,lean:.02*k,slant:slot?.05*k:0,mat:cmat,thick:.045*k});out.push(S.mesh)
  if(slot){const dk=ctx.fabric('worsted',{col:'#1d1c1f',id:48}),S2=stand(T,ctx,N,{h:ch*.82,gap:.0,round:0,lean:0,mat:dk,thick:.02,off:-.03*k});small.push(S2.mesh)}
  const pm=tm;if(o.piping&&o.piping!=='straps'){small.push(cord(T,S.top,.014*k,pm,8));for(const i of[0,S.rows.length-1])small.push(cord(T,S.rows[i],.014*k,pm,8))}
  // Bars of lace on the collar, lying from the front edge backwards.
  const bars=num(o.bars,0);if(bars){const gold=ctx.fabric(trim?.name&&trim.name!=='broadcloth'?trim.name:'braid',{metal:true,col:'#c0953f',...trim,id:49});for(const sd of[1,-1])for(let b=0;b<bars;b++){const J=S.rows[0].length-1,idx=i=>sd>0?i:S.rows.length-1-i,f=bars===1?.5:.30+.40*b,line=range(9,t=>{const i=mix(.6,9.5,t),a=Math.floor(i),r0=S.rows[idx(a)],r1=S.rows[idx(a+1)],j=f*J,j0=Math.floor(j),pt=r=>lerp(r[j0],r[Math.min(J,j0+1)],j-j0),p=lerp(pt(r0),pt(r1),i-a),e=unit([p[0],0,p[2]-M.side[2]]);return{p,e}}),w=.085*k,rw=line.map(({p,e})=>range(4,q=>add(add(p,[0,1,0],(q-.5)*w),e,.052*k+.010*(1-(2*q-1)**2)))),m=sheet(T,sd>0?rw:rw.map(r=>[...r].reverse()),{mat:gold});m.fine=true;small.push(m)}}}
 else{S=fallCollar(T,ctx,N,{fall:Math.max(.25*k,ch-.17*k),h:.22*k,gap:.015*k,point:[.17*k,.07*k],mat:cmat,thick:.032,r:.036});out.push(S.mesh);if(o.piping&&o.piping!=='straps')small.push(cord(T,S.outer,.012*k,tm,8))}
 // Piping down the edge of the left front.
 if(o.piping&&o.piping!=='straps')small.push(cord(T,edgeLine(L,M.floor,N.vp-.03*k,0,60).map(p=>T.at(p[0],p[1],lap+.004).p),.014*k,tm,8))
 const bt=buttonStyle(ctx,{metal},'dome',cloth,hex,45),th=shade(hex,.55),v0=N.vp-(kind==='turned'?.36:.22)*k;for(let i=0;i<nb+3;i++){const v=v0-i*sp;if(v<M.floor+.05)break;if(rows!==2&&underBelt(T,o,0,v,bd,1.22))continue;if(rows===2){const a=sepAt(v);small.push(...buttonhole(T,-a+.10*k,v,.26*k,{col:th,lift:lap+.01}));for(const sd of[1,-1])if(!underBelt(T,o,sd*a,v,bd,1.22))small.push(...button(T,sd*a,v,bd,{...bt,lift:lap+.030*k,seed:i}))}else small.push(...buttonhole(T,.06*k,v,.27*k,{col:th,lift:lap+.01}),...button(T,0,v,bd,{...bt,lift:lap+.030*k,seed:i}))}
 if(o.pockets){const btn=(x,v,l)=>button(T,x,v,bd*.8,{...bt,lift:l});for(const sd of[1,-1])out.push(...pocketFlap(T,sd,.46,N.vp-1.12*k,{mat:fab(47),btn}))}
 straps(T,ctx,{o,N,hole,out,small,mat:fab(44),bt,tm:o.piping?tm:null,bd,metal})
 if(o.crossbelt)small.push(...belt(T,o,{lift:lap+.045*k,from:1.22,col:y<1850?'#ddd6c4':'#3a2a1e'}))
 return{...finish(ctx,[...out,...small],out),strands:small.strands||[]}}
/* Shoulder straps lie along the seam, buttoned near the collar; epaulettes add a crescent and a fringe. */
const straps=(T,ctx,{o,N,hole,out,small,mat,bt,tm,bd,metal})=>{const{k}=T,ep=o.epaulettes;if(!o.straps&&!ep)return[];const strands=[];for(const sd of[1,-1]){const x0=hole.tip-.015*k,x1=N.kx+.13*k,w=(ep?.60:.46)*k,gm=ep?ctx.fabric('braid',{width:1.2,metal:true,col:metal?.name==='silver'?'#b9b6ae':'#c0953f',id:49}):mat,pt=(a,b,l)=>{const x=mix(x0,x1,a),taper=mix(1,.80,a),tip=a>.88?Math.sqrt(1-((a-.88)/.12)**2)*.55+.45:1;return T.at(sd*x,T.ridge(x)-.06*k+(b-.5)*w*taper*tip,l)},rows=range(9,b=>range(25,a0=>{const a=sd>0?1-a0:a0;return pt(a,b,(.05+.02*(1-(2*b-1)**2))*k).p}));out.push(thicken(sheet(T,rows,{mat:gm}),.032*k));if(tm)small.push(cord(T,[...range(24,a=>pt(a,0,.052*k).p),...range(8,b=>pt(1,b,.052*k).p),...range(24,a=>pt(1-a,1,.052*k).p)],.013*k,tm,7));small.push(...button(T,sd*mix(x0,x1,.90),T.ridge(mix(x0,x1,.9))-.06*k,bd*.78,{...bt,lift:.085*k}))
  if(ep){const c=pt(0,.5,.06*k).p,E=range(33,t=>{const a=(t-.5)*PI*1.25;return[c[0]+sd*(.10+.36*Math.cos(a))*k,c[1]-(.02+.10*Math.cos(a))*k,c[2]+.46*Math.sin(a)*k]}),disc=range(7,r=>E.map(p=>add(lerp(c,p,.06+.94*r),[0,1,0],.05*k*(1-r*r))));out.push(thicken(sheet(T,sd>0?disc.map(r=>[...r]):disc.map(r=>[...r].reverse()),{mat:gm}),.05*k));small.push(cord(T,E,.045*k,gm,8));strands.push(SI.fringe(ctx,E.map(p=>T.M.world(p)),{len:.62*k,col:metal?.name==='silver'?'#b9b6ae':'#b98f3c',every:.05,threads:4,wide:.010,kind:'metal',stray:.10,shine:.7,id:49}))}}small.strands=strands;return strands}

/* ------------------------------------------------------------------ outer_long_gown */
SI.wear.outer_long_gown=(ctx,o)=>{const M=marks(ctx),{k,s}=M,cm=.1*k,y=ctx.year,cloth=o.cloth||{name:'broadcloth',col:'#1f1d1b'},hex=SI.dyeCol(cloth.col||'#1f1d1b'),fab=(id,c=cloth)=>ctx.fabric(c.name,{...c,id}),mat=fab(41),fc=o.facing||'none',fw=num(o.facing_cm,fc==='none'?0:fc==='stiff_wing'?4:8)*cm,nb=num(o.buttons,8),bd=num(o.button_d,2)*cm/2,sp=num(o.spacing_cm,4)*cm,cov=covered(ctx),ruff=(ctx.spec.wear||[]).some(w=>w.id==='neck_ruff'),ch=ruff?.27*k:Math.min(num(o.collar_cm,2)*cm,cov===1?.08*k:cov?.12*k:9),wide=num(o.wide,.5),out=[],small=[],strands=[],th=shade(hex,.6),nz=ctx.noise3
 // Long soft folds that start under the yoke and run down.
 const falls=(amp,f)=>(x,v)=>{const u=Math.abs(x),a=smooth(M.pit[1]+.1*k,M.pit[1]-1.5*k,v);return k*amp*a*((nz(x*f,v*.22,3)-.5)*1.7+(nz(x*f*2.1,v*.4,9)-.5)*.6)+(nz(x*1.4,v*1.1,5)-.5)*.03*k}
 const robeOver=fc!=='none',buttoned=nb>0
 // The closed gown or cassock.
 if(buttoned){const T=dummy(ctx,{down:true,ease:(cov===1&&robeOver?.045:.085)*k,fold:robeOver?pressed(ctx,{vb:null,rumple:.018,drape:.02,seed:3}):falls(.10*wide+.05,2.2),hang:.95}),hole=armhole(T,0,1.50),N=neckline(T,clearNeck(T,ctx,.0),0),lap=.045*k
  // Norwegian and Danish cassocks close on a curve left of the middle; Swedish kaftans down the middle.
  const curved=fc==='stiff_wing',cx=v=>curved?.46*k*Math.sin(clamp((N.vp+.55*k-v)/(3.4*k))*PI*.62+.25):0,L=v=>{const e=(curved?-1:0)*0+cx(v)-.12*k;return v<=N.vp?mix(e,curved?e:0,smooth(N.vp-.2*k,N.vp,v)):Math.max(N.x(v),curved?e:0)},R0=v=>v<=N.vp?-cx(v)-.12*k:N.x(v)
  out.push(...fronts(T,ctx,{N,hole,edge:L,edgeR:R0,over:curved?.8*k:.12*k,lap,mat,thick:.03*k}));const full=!robeOver;if(full)for(const sd of[1,-1]){let m=sleeve(T,ctx,sd,hole,{mat:fab(42),ease:(!full?.09:cov===1?.075:.13+.10*wide)*k,wide:(full?.16*wide:0)*k,head:full&&cov!==1?.05:0,slack:.12,bend:.22,thick:0});out.push(lined(sleeveFolds(T,ctx,sd,m,{deep:.042,more:full?6:4}),.025*k))}
  if(ch>.02)(ruff?small:out).push(stand(T,ctx,N,{h:ch,front:ruff,gap:.012*k,round:.03*k,lean:.02*k,mat:fab(43),thick:.035*k}).mesh)
  const bt=buttonStyle(ctx,{...o,metal:null},'cloth',cloth,hex,45);for(let i=0;i<nb+4;i++){const v=N.vp-.12*k-i*sp;if(v<M.floor+.05)break;if(cov===2&&!i)continue;const x=cx(v);small.push(...button(T,x,v,bd,{...bt,lift:lap+.030*k,seed:i}));small.push(tape(T,[[x-.10*k,v],[x-.02*k,v]],.02*k,{mat:{kind:'silk',col:SI.linear(th),shine:.15,rough:.7,id:38},lift:lap+.006,dome:.005,cols:3,n:4}))}
  SI.wearOn(ctx,...skin(out))}
 // The wide open robe with its facings; or, without buttons and facing, one closed wide gown.
 if(robeOver||!buttoned){const closed=!robeOver,T=dummy(ctx,{down:true,ease:cov===1?.05*k:(.10+.06*wide)*k,cover:(x,Y)=>closed||Math.abs(x)>.40*k,fold:falls(closed?.16+.10*wide:.12*wide+.05,closed?2.4:2.9),hang:1}),hole=armhole(T,(cov===1?.05:.16)*k,1.62),N=neckline(T,clearNeck(T,ctx,ruff?.46:cov===1?.16:.03),closed?0:.05*k),flat=cov===1,fur=fc==='fur',vel=fc==='velvet'
  const gapB=(fc==='stiff_wing'?.62:.42)*k,L=v=>closed?(v<=N.vp?.004:N.x(v)):Math.max(v<N.vr?mix(gapB,N.kx,clamp((v-(N.vp-1.2*k))/(N.vr-N.vp+1.2*k))**(fc==='stiff_wing'?1.0:1.35)):0,v>=N.vr?N.x(v):0)
  out.push(...fronts(T,ctx,{N,hole,edge:L,over:0,lap:0,mat:fab(51),thick:.04*k}))
  for(const sd of[1,-1]){let m=sleeve(T,ctx,sd,hole,{mat:fab(52),ease:(cov===1?.09:.20+.16*wide)*k,wide:(.18+.30*wide)*k,head:cov===1?0:.14,slack:.26,bend:.10,steps:36,thick:0,solid:ctx.solid});out.push(lined(sleeveFolds(T,ctx,sd,m,{deep:.055,more:6,seed:2}),.03*k))}
  if(!closed){const c=fur?{name:'fur',col:'#5b4636',...(o.trim||{})}:vel?{name:'velvet',col:'#201e21',...(o.trim||{})}:cloth,fm=ctx.fabric(c.name||(fur?'fur':vel?'velvet':cloth.name),{...c,id:53}),n0=52,n1=16,th0=fur?.13:vel?.05:.055
   // The facing is one long band: up the front edge, round the neck and down again, lying open on the breast.
   const back=fur||vel?fw*1.05:fw*.9,rows=[...range(n0,t=>{const v=mix(M.floor,N.vr,t),x=L(v),grow=fur||vel?1+.16*smooth(M.floor,N.vr,v):1;return{R:[x-.01,v],E:[x+fw*grow,v-.10*fw*smooth(N.vp,N.vr,v)],h:0,r:(fur?.085:.045)*k,lift:(fur?.05:flat?.0:.015)*k,fold:[1,0]}}),...range(n1,z=>{const q=(z*n1+1)/(n1+1),R=N.back(q),E=N.away(q,back);return{R,E,h:(flat?0:.05)*k,D:[0,1,0],up:flat?.3:.8,r:(fur?.085:.045)*k,lift:(fur?.05:flat?0:.015)*k,fold:unit([E[0]-R[0],E[1]-R[1],0])}})]
   const l=leaf(T,1,rows,{inner:1,edge:th0*k,bulge:(fur?.07:.012)*k}),r=leaf(T,-1,rows,{inner:1,edge:th0*k,bulge:(fur?.07:.012)*k}),all=[...l,...r.reverse().slice(1)],a=n0+n1;even(all,[n0-10,a-1,a,all.length-n0+9],5);clearRing(T,ctx.solid,all,.03*k,{a:n0-24,b:all.length-n0+24,free:9});even(all,[n0-14,all.length-n0+13],2)
   // On the shoulder the free edge lies down on the gown; it does not stand off like a wing.
   {const keep=ctx.solid,S=keep.clone();ctx.solid=S;SI.wearOn(ctx,...skin(out));ctx.solid=keep;settle(T,S,all,(i,w)=>i<n0-26||i>all.length-1-n0+26?9:th0*k*.8+.5*(1-smooth(.30,.80,w)))}
   if(fur){const r2=ctx.rnd('fur');for(const q of all)for(let c=0;c<q.length;c++)q[c]=add(q[c],[(r2()-.5),(r2()-.5),(r2()-.5)],.016*k)}
   const fm2=thicken(sheet(T,all.map(q=>[...q].reverse()).reverse(),{mat:fm}),(fur?.05:.035)*k);out.push(fm2);if(fur)strands.push(pile(ctx,T,all,{col:c.col||'#5b4636',tip:c.col2,len:.17*k}))}}
 // The narrow black silk cape of a Swedish priest: a gathered strip that leaves the neck and falls behind his right shoulder.
 if(o.cape){const T=dummy(ctx,{down:true,ease:.05*k,taut:30,solid:ctx.solid.clone()}),sm=ctx.fabric('silk',{col:'#1b191a',id:54}),x0=M.side[0]+.02*k,x1=x0+.74*k,rows=range(26,t=>range(41,w=>{const x=mix(x1,x0,w),v=mix(T.phi(x,2.4),T.ridge(x)-.34*k*(.5+.5*Math.sin(w*PI)),t),pl=.030*k*(.35+.65*Math.abs(Math.sin(w*20+.5*Math.sin(t*4))))*(1-.75*smooth(.55,1,t));/* the folds are stitched flat where it is sewn on */return T.at(-x,v,.05*k+pl).p}));{const S=ctx.solid;settle(T,S,rows,(i,w)=>.020*k+.026*k*(1-smooth(.55,1,i/25)))}out.push(thicken(sheet(T,rows,{mat:sm}),.012*k))}
 return{...finish(ctx,[...out,...small],out),strands}}
/* Fur is a coat of short hairs on its skin; they lie downwards and outwards. rows: local points. */
const pile=(ctx,T,rows,{col='#5b4636',tip,len:L=.16,per=15000}={})=>{const r=ctx.rnd('pile'),K=5,R=rows.length,C=rows[0].length,N=per,P=new Float32Array(N*K*4),Cc=new Float32Array(N*4),a=SI.linear(SI.dyeCol(col)),b=SI.linear(SI.dyeCol(tip||shade(SI.dyeCol(col),1.28))),dark=a.map(v=>v*.55),W=T.M.world,nz=ctx.noise3;for(let i=0;i<N;i++){const y=1+r()*(R-3),x=2+r()*(C-3.01),j=y|0,c=x|0,f=y-j,g=x-c,p=lerp(lerp(rows[j][c],rows[j][c+1],g),lerp(rows[j+1][c],rows[j+1][c+1],g),f),du=sub(rows[j][c+1],rows[j][c]),dv=sub(rows[j+1][c],rows[j][c]),sg=p[0]<0?1:-1,n0=unit(cross(du,dv)),n=dot(n0,[p[0]*.4,.5,p[2]+.2])<0?mul(n0,-1):n0,sw=(nz(p[0]*2.2,p[1]*2.2,4)-.5)*1.6,dir=unit([(p[0]<0?-1:1)*(.45+sw*.5),-.75+sw*.3,.1]),l=L*(.55+.7*r()),lay=.95+.45*r();let q=add(p,n,-.01);for(let e=0;e<K;e++){const t=e/(K-1);if(e){const d=unit(add(mul(n,(1-t*.8)*.85),dir,lay*(.35+t)));q=add(q,d,l/(K-1))}const w=W(q);P.set([w[0],w[1],w[2],.0044*(1-.72*t)],(i*K+e)*4)}const m=r(),tone=.80+.36*r(),cc=m<.22?dark:m>.80?b:a;Cc.set([cc[0]*tone,cc[1]*tone,cc[2]*tone,.35],i*4)}return{P,K,col:Cc,mat:{kind:'hair',id:53}}}
SI.men={marks,dummy,armhole,neckline,clearNeck,panel,fronts,sleeve,button,buttonhole,leaf,turnback,revers,stand,fallCollar,tape,cord,patch,belt,pressed,finish,flatPit}
}
