/* What lies on a skin and in it, beside its colour and its age: lines by kind, marks one chooses the place of, patches without pigment, scars, freckles by place, dimples, collar bones, make-up and paint.
   face.js calls these at the right moments; regional colour is applied before individual marks and cosmetics. The catalogue with names and limits is world/shapes.cjs.

     skin {noseRed, earRed -1..1, sunburn 0..1, freckleSize -1..1, freckleAt 'clusters'|'face'|'nose'|'cheeks'|'all', circles 0..1 dark rings under the eyes, acne 0..1, pits 0..1, shine -1..1, dimples 0..1, chinDimple 0..1, collar 0..1,
           patches 0..1 without pigment, patchesEven 0..1 the same on both sides, lines {brow frown eyes under nose mouth lips cheeks jowls neck net: -1 none .. 1 deep, apart from age},
           marks [{kind, at:[x,y] on the front of the standard head | around: angle, y, ...}]}     kinds and fields: MARKS in world/shapes.cjs; sizes in cm
     makeup {cheeks:{col, amount, place -1 low and round .. 1 high and long}, lids:{col, amount, high 0..1}, liner:{col, amount, wing 0..1}, powder:{col, amount}}      lips stay in spec.lips {col, amount}

   s is the unrolled standard head of face.js: s.uv(x,y) and s.round(angle,y) give a place in the picture, s.wide(x,y) how much wider than high it is there. */
{
const {clamp,mix,smooth,normal,linear}=SI,PI=Math.PI,gauss=d=>Math.exp(-d*d)
// A mark below the collar bones of a man with a bare chest is drawn on the skin of his trunk (chest.js), all others on that of the head: sheet is the one being drawn.
const low=m=>m.around==null&&m.at?.[1]<5.12,kinds=(ctx,sheet)=>{
 const L=ctx.spec.skin?.marks||[]
 if(!sheet||!L.length)return L
 if(sheet.trunk)return SI.bareChest?.(ctx.spec)?L.filter(low):[]
 return L.filter(m=>!low(m))
},spot=(s,m)=>m.around!=null?{uv:s.round(m.around,m.y??6.9),wide:s.roundWide(m.around,m.y??6.9),x:Math.sin(m.around)*.7,y:m.y??6.9,front:false}:{uv:s.uv(m.at[0],m.at[1]),wide:s.wide(m.at[0],m.at[1]),x:m.at[0],y:m.at[1],front:true}
// The two sides of a mark that is wanted on both.
const both=m=>m.mirror?[m,{...m,...(m.at?{at:[-m.at[0],m.at[1]]}:{around:-m.around}),angle:-(m.angle||0),flip:true}]:[m]
// A circle on the skin can be an oblique ellipse on the unrolled
// neck. Measure the two map directions on the triangle under the
// centre of the mark. Return their components in an orthogonal
// frame on the skin, in decimetres per unit of the map.
function onSkin(ctx,s,[u,v]){
 if(s.trunk||!s.uv2||!s.idx||!ctx.fig)return null
 const T=s.idx,U=s.uv2,P=ctx.fig.p,R=s.of
 // The angle around the head may also land on a tooth or the
 // inner wall of the mouth. The skin is the outermost crossing.
 let best=0,frame=null
 for(let j=0;j<T.length;j+=3){
  const a=T[j],b=T[j+1],c=T[j+2],x=U[2*a],y=U[2*a+1]
  if(Math.abs(v-y)>.11||Math.abs(u-x)>.16)continue
  const p=U[2*b]-x,q=U[2*b+1]-y,r=U[2*c]-x,t=U[2*c+1]-y,d=p*t-q*r
  if(d<1e-10||Math.abs(p)>.25||Math.abs(r)>.25)continue
  const h=((u-x)*t-(v-y)*r)/d,k=((v-y)*p-(u-x)*q)/d
  if(h<-.001||k<-.001||h+k>1.001)continue
  const place=i=>R[3*a+i]*(1-h-k)+R[3*b+i]*h+R[3*c+i]*k
  const radius=Math.hypot(place(0),place(2)-.35)
  if(radius<=best)continue
  let xx=0,xy=0,yy=0
  for(let i=0;i<3;i++){
   const B=P[3*b+i]-P[3*a+i],C=P[3*c+i]-P[3*a+i]
   const X=(B*t-C*q)/d,Y=(C*p-B*r)/d
   xx+=X*X;xy+=X*Y;yy+=Y*Y
  }
  const along=Math.sqrt(xx),lean=xy/along,up=Math.sqrt(yy-lean*lean)
  if(along>.45&&along<22&&up>.45&&up<18&&Math.abs(lean)<24){best=radius;frame={along,lean,up}}
 }
 return frame
}
function raisedSpot(ctx,s,fine,p,w,depth){
 const m=onSkin(ctx,s,p.uv),round=t=>t<1?Math.sqrt(1-t*t):0
 if(!m)return dent(fine,s,p.uv,w,w,depth,round)
 const {along,lean,up}=m,n=fine.n,X=n*p.uv[0],Y=n*p.uv[1]
 const rx=n*w*Math.hypot(1,lean/up)/along,ry=n*w/up
 const x0=Math.max(0,Math.floor(X-rx)),x1=Math.min(n-1,Math.ceil(X+rx))
 const y0=Math.max(0,Math.floor(Y-ry)),y1=Math.min(n-1,Math.ceil(Y+ry))
 fine.mark(x0,x1,y0,y1)
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
  const d=Math.hypot((i-X)*along+(j-Y)*lean,(j-Y)*up)
  fine.f[j*n+i]-=depth*round(d/(n*w))
 }
}
/* A dent (+) or a swelling (-) in a height field, by its own profile. */
const dent=(R,s,uv,rx,ry,depth,shape=gauss)=>{const n=R.n,X=uv[0]*n,Y=uv[1]*n,dx=n*s.perX(uv[0]),dy=n*s.perY,x0=Math.max(0,Math.floor(X-rx*dx*2.6)),x1=Math.min(n-1,Math.ceil(X+rx*dx*2.6)),y0=Math.max(0,Math.floor(Y-ry*dy*2.6)),y1=Math.min(n-1,Math.ceil(Y+ry*dy*2.6));R.mark(x0,x1,y0,y1);for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)R.f[j*n+i]-=depth*shape(Math.hypot((i-X)/dx/rx,(j-Y)/dy/ry),(i-X)/dx,(j-Y)/dy)}
/* The points of a scar, on the plan of the head. */
const scarLine=(s,m)=>{const L=(m.length??3)/10,a=(m.angle??0)*PI/180,b=(m.bend??.1)*L*.35,c=Math.cos(a),q=Math.sin(a),[x,y]=m.at||[.44,6.9];return[-.5,-.25,0,.25,.5].map(t=>{const u=t*L,v=b*(1-4*t*t);return[x+c*u-q*v,y+q*u+c*v]})}
const LIPSCAR=e=>[[.062*e,6.846],[.070*e,6.80],[.076*e,6.75],[.080*e,6.705]]
/* Broad colour changes on the resting skin, in CIELAB. Each row gives the
   centre in mm (up from 7 dm) and two radii, then four (a*,b*) pairs:
   mean, female minus male, deep minus light and one local standard deviation.
   The last chromatic pair follows the leading variation in each region.
   Some broad regions carry a separate diffuse tone and its weight. Those
   values come from differences that persist across views after taking out
   neutral highlights and each sitter's overall complexion. */
const regions=[
 ['foreheadTint',0,72,48,30,-1.83,0.94,-0.31,-0.41,-0.11,-1.96,0.53,1.25,'foreheadTone',1], // forehead
 ['foreheadTint',60,49,21,32,-0.96,-0.06,-0.59,-0.07,0.52,0.36,0.21,0.55,'foreheadTone',0.35], // temple
 // The temples tan gradually, leaving the oily centre lighter.
 // As the tone deepens a little more blue is absorbed.
 ['outerForeheadTone',40,69,21,17,0,0,0,0,0,0,-.12,-.79,'outerForeheadTone',1.64], // turn above the temple
 ['foreheadTint',0,45,17,14,0.42,-1.27,0.26,0.43,0.36,2.34,0.01,-0.35,'foreheadTone',0.34], // brow
 ['socketTint',31,39,23,13,-0.81,-1.75,0.12,0.64,0.09,1.47,0.33,0.91], // socket
 ['socketTint',32,33,16,5.4,0.89,1.49,-0.2,-0.45,-0.58,-1.85,0.06,-0.18], // lid
 ['underEyeTint',32,19,21,9,-0.41,3.04,-0.46,-1.39,0.57,-1.61,-0.14,1.41], // underEye
 ['underEyeTint',10,25,9,13,-0.25,2.13,-0.4,-0.48,0.33,-0.79,0.01,0.24], // root
 ['noseTint',0,8,9,20,0.96,0.16,-2.28,-0.23,0.28,2.5,0.13,0.57,'noseTone',0.78], // bridge
 ['noseTint',0,-6,11,11,-1.91,-3.69,1.67,0.53,0.21,1.86,0.77,1,'noseTone',0.78], // tip
 ['noseTint',14,-10,8,9,1.86,-0.45,-0.44,0.39,-1.46,-0.68,0.08,1.03,'noseTone',0.42], // wing
 ['cheekTint',48,11,20,13,1.23,0.47,0.5,1.01,-1.18,0.98,0.19,0.77,'cheekTone',0.72], // cheekbone
 ['cheekTint',37,-3,21,21,0.57,0.27,-1.15,-0.46,0.63,1.23,0.11,0.09,'cheekTone',0.6], // cheek
 ['cheekTint',50,-22,19,18,0.06,-1.02,1.49,0.6,-0.63,0.85,0.49,1.12,'cheekTone',0.48], // lowerCheek
 ['mouthTint',0,-27,23,11,0.85,-3.28,1.38,1.04,0.18,0.88,0.6,0.88], // lipRing
 ['mouthTint',26,-40,15,16,1.33,1.77,-0.16,-0.36,0.16,-0.88,0.52,0.99], // sideMouth
 ['jawTint',0,-66,23,17,-2.06,-3,1.47,0.22,1.02,-0.45,0.56,0.81,'chinTone',1], // chin
 ['jawTint',44,-53,24,21,0.01,0.11,2.05,0.86,0.11,-3.21,0.77,1.33,'chinTone',0.44], // jaw
 ['earTint',0,0,0,0,1.73,-0.7,-0.29,1.78,-1.1,1.07,1.1,1.5], // ear
]
// Signed x matters here. Seven stations across the resting face, nine
// down, spaced 18 mm apart. A compact cubic gives continuous slopes
// even at its centre and dies away 27 mm from each station.
function fieldWeights(weights,x,y,face){
 const u=x/18+3,v=4-y/18,start=weights.length
 let sum=0
 const i0=Math.max(0,Math.ceil(u-1.5)),j0=Math.max(0,Math.ceil(v-1.5))
 for(let j=j0;j<=8&&j<=v+1.5;j++)for(let i=i0;i<=6&&i<=u+1.5;i++){
  const t=Math.sqrt((i-u)**2+(j-v)**2)/1.5
  if(t>=1)continue
  const w=(1-t)**3*(1+3*t)
  weights.push(regions.length+7*j+i,w)
  sum+=w
 }
 // Fade outside the stations instead of extending the last colour.
 const scale=face/Math.max(.35,sum)
 for(let i=start+1;i<weights.length;i+=2)weights[i]*=scale
}
function colourWeights(s,fields){
 const R=s.of,sites=[],weights=[]
 for(const i of s.head){
  const o=3*i,x=Math.abs(R[o])*100,y=R[o+1]*100-700,z=R[o+2]*100
  const face=smooth(52,101,z)*smooth(-90,-76,y)*smooth(108,86,y)*(1-s.lip[i])*(1-s.inside[i])*(1-s.hole[i])
  if(!face&&!s.ear[i])continue
  const start=weights.length
  for(let j=0;j<regions.length;j++){
   const r=regions[j]
   let w=s.ear[i]
   if(r[3]){
    const u=(x-r[1])/r[3],v=(y-r[2])/r[4],d=u*u+v*v
    if(d>6.22)continue
    w=face*Math.exp(-d)
    if(r[0]==='outerForeheadTone')w*=smooth(0,18,x)
   }
   if(w>=.002)weights.push(j,w)
  }
  if(fields&&face)fieldWeights(weights,R[o]*100,y,face)
  if(weights.length>start)sites.push(o,weights.length)
 }
 return {sites:Uint32Array.from(sites),weights:Float32Array.from(weights)}
}
function skinTints(spec,s,base,c){
 if(SI.lightOf?.(spec).hide)return
 const k=spec.skin||{},sex=(spec.female??.5)-.5
 const [r,g,b]=base,dark=smooth(165,95,SI.toSRGB(g)*255)
 const strength=mix(.4,1,smooth(7,18,spec.age??35))
 // Differential of inverse Lab at the base colour, D65. At fixed Y
 // only X and Z move. Apply to the underlying pigment before cosmetics.
 const X=(.41246*r+.35758*g+.18044*b)/.95047,Z=(.01933*r+.11919*g+.95030*b)/1.08883
 const dx=3*.95047/500*Math.max(.008856,X)**(2/3),dz=-3*1.08883/200*Math.max(.008856,Z)**(2/3)
 // The forehead and temple overlap. Give the outer tone
 // room to darken the skin there even when both are deep.
 const limit=.25-.060*clamp(+k.outerForeheadTone||0,-2.5,0)
 const spread=mix(1,.28,smooth(.25,.50,g))
 const colours=regions.map(([key,,,,,a,h,fa,fh,da,dh,sa,sh,tone,weight])=>{
  const t=clamp(+k[key]||0,-2.5,2.5)
  // A cool shift on the chin or nose tip used to add blue
  // even where little ochre remained in the base complexion.
  // Leave the sitter's own tints independent of this shared layer.
  const yellow=h+sex*fh+dark*dh
  // The sheltered jaw loses some flush, but a cool tint on
  // fair skin must not remove the last of the underlying ochre.
  const tint=key==='jawTint'&&t<0?t*mix(1,.32,smooth(.20,.42,g)):t
  // Keep part of the underlying warmth when the forehead
  // is both darker and cooler than the rest of the face.
  const brow=key==='foreheadTint',local=brow ? .49 : key==='cheekTint' ? .72 : 1
  const warmth=spread*yellow+(brow&&tint<0 ? .36 : 1)*tint*sh
  const depth=tone?weight*clamp(+k[tone]||0,-2.5,2.5):0
  return [dx*(local*(a+sex*fa+dark*da)+tint*sa),dz*warmth,brow ? .66*depth : depth]
 })
 const fields=Array.isArray(k.fields)&&k.fields.length>0
 if(fields)for(let i=0;i<63;i++){
  const pair=k.fields[i]
  colours.push([dx*clamp(+pair?.[0]||0,-5,5),dz*clamp(+pair?.[1]||0,-5,5),0])
 }
 const cache=fields?'withFields':'colourWeights'
 const {sites,weights}=s[cache]??=colourWeights(s,fields)
 const red=1/Math.max(.025,r),green=1/Math.max(.018,g),blue=1/Math.max(.015,b)
 for(let p=0,j=0;p<sites.length;p+=2){
  const o=sites[p],end=sites[p+1]
  let u=0,v=0,light=0
  for(;j<end;j+=2){
   const q=colours[weights[j]],w=weights[j+1]
   u+=w*q[0];v+=w*q[1];light+=w*q[2]
  }
  const dr=(3.24045*u-.49853*v)*red,dg=(-.96927*u+.04156*v)*green,db=(.05564*u+1.05723*v)*blue
  const amount=strength*.24/Math.max(.24,Math.abs(dr),Math.abs(dg),Math.abs(db))
  // About three L* per step on mid-tone skin. Vary the pigment
  // before lighting and leave the specular return alone.
  const low=limit>.25?mix(.25,limit,smooth(7.23,7.53,s.of[o+1])*smooth(0,.18,Math.abs(s.of[o]))):.25
  const level=1+strength*clamp(.127*light,-low,.25)
  c[o]*=level*(1+amount*dr);c[o+1]*=level*(1+amount*dg);c[o+2]*=level*(1+amount*db)
 }
}
SI.skinwork={
 // A few patches catch the sun, with clear skin between them. The
 // patch supplies a common pigment. Individual marks vary in size
 // and some merge into a neighbour, particularly over the bridge.
 clusters(ctx,draw,amount,scale){
  const r=ctx.rnd('sun freckles'),child=smooth(5,18,ctx.age??30)
  const count=Math.round(132*amount*(.68+.32*child)),strength=(.52+.48*child)*(.63+.32*amount)
  for(let i=0;i<count;i++){
   const where=r(),e=r()<.5?-1:1,bridge=where<.26,brow=where>.93
   const x=e*(bridge ? .15*r() : brow ? .46*r() : .16+.42*r())
   const y=bridge?7.065+.075*normal(r):brow?7.63+.08*normal(r):7.007+.18*(Math.abs(x)-.27)+.082*normal(r)
   const pigment=r(),tone=pigment<.30?'170,115,87':pigment<.73?'184,133,91':'151,94,69'
   const width=.018+.06*r(),ink=(.10+.47*r()**1.45)*strength
   const places=2+Math.floor(10*r()**1.4)
   for(let j=0;j<places;j++){
    const a=x+width*normal(r),b=y+.69*width*normal(r),u=Math.abs(a)
    const fade=smooth(6.72,7.01,b)*smooth(.69,.49,u)*smooth(.55,1.08,Math.hypot((u-.31)/.22,(b-7.28)/.17))
    if(fade<.04||u<.18&&b<6.935||b>7.94)continue
    // Choose neighbours before scaling so the size slider only
    // grows the spots already on this face.
    const radius=.0045+.0185*r()**2,edge=.56+.43*r()
    const density=clamp(ink*(.38+.96*r())*fade*(brow ? .62 : 1),0,.62)
    draw(a,b,scale*radius,tone,density,edge)
    if(radius>.012&&r()<.50)
     draw(a+radius*(r()-.5)*1.8,b+radius*(r()-.5),scale*radius*.74,tone,.62*density,.95)
   }
  }
 },
 // A freckle may share a patch of sun-exposed skin with its
 // neighbours. Keep the same candidates and brush draws so the
 // positions of the other marks are independent of this grouping.
 freckle(ctx,draw,a,y,rad,alpha){
  const n=ctx.noise3,patch=.71*n(a*7,y*7,4.7)+.29*n(a*24,y*24,9.3)
  const density=smooth(.30,.63,patch),grain=n(a*131,y*131,15.2)
  // Larger, diffuse spots mingle with sharper pinpoints.
  // Vary the feathering independently of the pigment.
  const blur=n(a*103,y*103,18.3)
  const size=rad*(.46+.97*blur+.22*density)
  const ink=Math.min(.83,alpha*density*(.55+1.40*grain))
  const colour=grain>.7?'175,111,74':grain<.29?'201,149,100':'186,120,78'
  draw(a,y,size,colour,ink,.50+.49*blur)
 },

 /* How bright the brightest thing on this skin is beside the skin itself: the picture of the skin can only darken, so its ground is chosen low enough for that. */
 ground(ctx,normalGround){const k=ctx.spec.skin||{},m=ctx.spec.makeup||{},base=linear(k.col||'#d8a98e'),want=[];if(k.patches>.02||k.marks?.some(m=>m.kind==='birthmark'&&m.tone==='bare'))want.push(this.bare(base));for(const q of kinds(ctx)){if(q.kind==='paint'||q.kind==='tattoo')want.push(linear(q.col||'#ffffff'));if(q.kind==='birthmark'&&q.tone==='pale'||q.kind==='scar'||q.kind==='burn'||q.kind==='lip-scar')want.push(base.map(v=>v*1.45))}if(m.lids?.col&&(m.lids.amount??.5)>0)want.push(linear(m.lids.col));if(!want.length)return normalGround;return Math.max(.055,Math.min(normalGround,.93/Math.max(...want.map(c=>Math.max(...c.map((v,i)=>v/Math.max(.003,base[i])))))))},
 /* Skin without pigment: what is left is blood and light. */
 bare:base=>{const l=.3*base[0]+.59*base[1]+.11*base[2],t=smooth(.02,.45,l);return[mix(.66,.78,t),mix(.44,.57,t),mix(.36,.47,t)]},
 /* Depth of one kind of line: as the years have it (base), less or more by choice. */
 line:(q,id,base)=>{const v=q.line?.[id];return v?v<0?base*(1+v):base*(1+.35*v)+.80*v:base},
 traits(ctx,q){const k=ctx.spec.skin||{};q.line=k.lines||null;q.ownFreckles=!!(k.freckleSize||k.freckleAt&&k.freckleAt!=='face')},
 /* ---- Relief: pressed into the two height fields before the skin is moved. ---- */
 relief(ctx,s,q,broad,fine){const k=ctx.spec.skin||{},r=ctx.rnd('marks-relief')
  if(k.dimples>0){const d=k.dimples;for(const e of[1,-1]){const w=.8+.4*r();dent(broad,s,s.uv(.345*e,6.665+.02*(r()-.5)),.036,.066,.0085*d*w,t=>gauss(t)-.18*gauss((t-1.6)/.5));broad.press(s,[[.318*e,6.73],[.338*e,6.665],[.334*e,6.59]],{depth:.0050*d*w,width:.026,ends:[.4,.4],rough:.1})}}
  if(k.chinDimple>0)dent(broad,s,s.uv(.004,6.292),.044,.048,.0085*k.chinDimple,t=>gauss(t)-.16*gauss((t-1.7)/.5))
  if(k.pits>.03){const N=Math.round(230*k.pits);q.pitted=[];for(let i=0;i<N;i++){const e=r()<.5?-1:1,top=r()<.18,x=top?(r()-.5)*.6:e*(.40+normal(r)*.10),y=top?7.70+r()*.15:6.86+normal(r)*.17;if(Math.abs(x)<.27&&y>6.45&&y<6.76||Math.hypot((Math.abs(x)-.31)/.17,(y-7.28)/.12)<1)continue;const w=.007+.009*r(),h=w*(.8+.5*r()),d=.0035+.0045*r();q.pitted.push([x,y,w,h,d]);dent(fine,s,s.uv(x,y),w,h,d*k.pits,t=>t<1?1-t*t*.4:.6*gauss((t-1)*2.2))}}
  if(k.acne>.03){const N=Math.round(46*k.acne);q.pimples=[];for(let i=0;i<N;i++){const z=r(),e=r()<.5?-1:1,x=z<.35?(r()-.5)*.70:z<.55?(r()-.5)*.30:e*(.42+normal(r)*.10),y=z<.35?7.62+r()*.24:z<.55?6.28+r()*.12:6.74+normal(r)*.14,w=.008+.010*r()*r();if(Math.hypot((Math.abs(x)-.31)/.17,(y-7.28)/.12)<1||Math.abs(x)<.27&&y>6.45&&y<6.76)continue;q.pimples.push([x,y,w,r()]);dent(fine,s,s.uv(x,y),w,w,-.0050)}}
  for(const m0 of kinds(ctx,s))for(const m of both(m0)){if(m.kind==='mole'&&(m.raised??.4)>0){const p=spot(s,m),w=(m.size??.35)/20;raisedSpot(ctx,s,fine,p,w,-.020*(m.raised??.4)*Math.sqrt(w/.0175))}
   if(m.kind==='scar'&&m.at){const old=m.old??.7,w=Math.max(.010,(m.width??.16)/20),P=scarLine(s,m);fine.press(s,P,{depth:mix(-.0045,.0060,smooth(.2,.75,old)),width:w,puff:.35,ends:[.12,.12],rough:.35});if(m.sewn)for(let i=1;i<9;i++){const t=i/9,C=SI.curve(P),a=C(t),b=C(t+.02),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*.022,ny=(b[0]-a[0])/l*.022;fine.press(s,[[a[0]-nx,a[1]-ny],a,[a[0]+nx,a[1]+ny]],{depth:.0028,width:.0065,ends:[.2,.2],rough:.2})}}
   if(m.kind==='lip-scar')for(const e of m.side==='both'?[1,-1]:[m.side==='r'?-1:1]){const a=m.amount??.6;fine.press(s,LIPSCAR(e),{depth:.0075*a,width:.013,puff:.5,ends:[.1,.1],rough:.2});broad.press(s,[[.100*e,6.83],[.106*e,6.76],[.110*e,6.71]],{depth:-.007*a,width:.024,ends:[.3,.2],rough:.1})}
   if(m.kind==='burn'){const p=spot(s,m),R=(m.size??5)/20,a=(m.amount??.7),n=ctx.noise;dent(fine,s,p.uv,R,R,.0062*a,(t,u,v)=>{const e=smooth(1.25,.75,t+.35*(n(u*9+p.x*7+40,v*9+40)-.5));return e*(n(u*13+9,v*8+3)+.35*n(u*30+9,v*22+3)-.67)})}}},
 /* The upper lip rises a little where a cleft was closed. Called while the points of the face are still being moved. */
 move(ctx,s){for(const m of kinds(ctx))if(m.kind==='lip-scar')for(const e of m.side==='both'?[1,-1]:[m.side==='r'?-1:1]){const{p}=ctx.fig,R=ctx.fig.rest,H=ctx.fig.head,a=m.amount??.6;for(const i of s.head){const x=R[i*3]*e,y=R[i*3+1],z=R[i*3+2];if(z<1.2||y<6.58||y>6.86)continue;const w=gauss(Math.hypot((x-.082)/.050,(y-6.685)/.052));if(w<.02)continue;for(let c=0;c<3;c++)p[i*3+c]+=H.up[c]*.018*a*w-H.front[c]*.012*a*w}}},
 /* ---- Colour of every point, after face.js has given it: soft things only. c is a change of the base colour, linear. ---- */
 colour(ctx,s,q,c){const k=ctx.spec.skin||{},m=ctx.spec.makeup||{},R=ctx.fig.rest,base=linear(k.col||'#d8a98e'),nr=k.noseRed||0,er=k.earRed||0,sun=k.sunburn||0,ring=k.circles||0,rouge=m.cheeks?.col&&(m.cheeks.amount??.5)>0?linear(m.cheeks.col):null,pow=m.powder?.col&&m.powder.amount>0?linear(m.powder.col):null
  skinTints(ctx.spec,s,base,c)
  if(SI.mouthOpen?.(ctx.spec)>.02)for(let i=0;i<s.hollow.length;i+=2){const o=s.hollow[i]*3,w=clamp(s.hollow[i+1]*1.6);c[o]*=mix(1,.30,w);c[o+1]*=mix(1,.10,w);c[o+2]*=mix(1,.10,w)}
  // A summer's exposure changes the absorption of the exposed
  // skin. The base complexion under clothes and in shade stays put.
  const tan=SI.lightOf?.(ctx.spec).hide?0:clamp(+k.faceTan||0)
  if(!nr&&!er&&!sun&&!ring&&!rouge&&!pow&&!tan)return
  const gold=tan?(ctx.rnd('summer colour')()-.5)*2:0
  // The blood vessels below the lashes usually read as plain
  // shade. A few older faces retain a deeper broad hollow.
  const strongRing=ring&&smooth(50,65,ctx.age??ctx.spec.age??30)*smooth(.74,.97,ctx.rnd?.('lower lid colour')()??0)
  const pl=clamp(m.cheeks?.place??0,-1,1),n=ctx.noise3,dark=smooth(.30,.06,base[1]);for(const i of s.head){const o=i*3,x=R[o],y=R[o+1],z=R[o+2],ax=Math.abs(x),by=(r,g,b,w)=>{if(w>0){c[o]*=1+(r-1)*w;c[o+1]*=1+(g-1)*w;c[o+2]*=1+(b-1)*w}},to=(t,w)=>{for(let a=0;a<3;a++)c[o+a]=mix(c[o+a],t[a]/base[a],clamp(w))}
   if(tan&&y>5.04&&y<8.36&&ax<1.38){
    const face=smooth(.42,.98,z)*smooth(6.04,6.41,y)*smooth(8.36,8.04,y)
    const high=gauss(Math.hypot((ax-.38)/.32,(y-7.03)/.183))
    const eye=gauss(Math.hypot((ax-.32)/.24,(y-7.27)/.117))
    const bridge=gauss(Math.hypot(ax/.16,(y-7.14)/.25))
    const brow=gauss(Math.hypot(ax/.74,(y-7.76)/.36))
    // The jaw shelters the upper throat, especially in the
    // middle. The sides of the neck still see the sun. Fade
    // towards the collar and keep the same hue as the face.
    const neck=smooth(5.04,5.63,y)*smooth(6.54,5.98,y)*smooth(-.38,.29,z)*smooth(1.38,.75,ax)
    const shade=smooth(5.65,6.12,y)*smooth(.46,.13,ax)
    const exposed=face*(.44+.36*brow+.28*high+.20*bridge+.25*s.nose[i])+neck*(.51-.22*shade)
    const dose=tan*(1-.64*dark)*(.83+.34*n(x*5,y*5,z*5))*
     (exposed*(1-.70*eye)*(1-s.lip[i])*(1-s.inside[i])*(1-s.hole[i])+.65*s.ear[i])
    c[o]*=Math.exp(-dose*(.254+.090*gold))
    c[o+1]*=Math.exp(-dose*.409)
    c[o+2]*=Math.exp(-dose*(.528+.108*gold))
   }
   if(nr){if(nr>0)by(1.02,.66,.62,s.nose[i]*nr);else by(1.0,1.14,1.16,-s.nose[i]*nr)}if(er){if(er>0)by(1.04,.62,.56,s.ear[i]*er);else by(.98,1.18,1.22,-s.ear[i]*er)}
   if(sun){const f=smooth(5.35,5.75,y)*.55+.45*smooth(6.2,6.6,y),out=Math.max(s.nose[i],s.cheek[i]*.95,s.fore[i]*.75,smooth(7.3,6.9,y)*.30,s.ear[i]*.8,.35),eye=gauss(Math.hypot((ax-.31)/.17,(y-7.29)/.09));by(mix(1.02,.90,dark),mix(.62,.72,dark),mix(.56,.70,dark),sun*clamp(f*out*(1-.75*eye)*(.8+.4*n(x*5,y*5,z*5))))}
   if(ring&&z>.95){const w=gauss(Math.hypot((ax-.285)/.155,(y-7.185-.05*(ax-.29))/.052))+.35*gauss(Math.hypot((ax-.20)/.05,(y-7.27)/.06));const deep=smooth(.52,1,ring),u=ax-.31,d=y-7.15-1.6*u*u;
    const spread=gauss(Math.hypot(u/.191,d/.079))*smooth(.91,1.15,z)*smooth(7.31,7.22,y)
    const amount=.51+.49*strongRing
    by(.66,.60,.57,ring*clamp(w)*.85*amount);by(.68,.66,.64,deep*spread*amount)}
   if(pow){const f=smooth(5.9,6.25,y+.25*smooth(1.0,.4,z))*smooth(.15,.55,z)*(1-s.ear[i]*.6)*smooth(8.25,7.95,y),a=m.powder.amount*f*(1-s.lip[i]*(ctx.spec.lips?.col?1:.55))*(1-.55*s.rim[i]);to(pow,a*.90)}
   if(rouge&&z>.5){
    // Brush outwards along the cheekbone. Preserve the skin's
    // variation under a thin wash and keep a full coat opaque.
    const u=ax-mix(.40,.50,(pl+1)/2),v=y-mix(6.88,7.04,(pl+1)/2)
    const t=.62*Math.max(0,pl),a=u*Math.cos(t)+v*Math.sin(t),b=-u*Math.sin(t)+v*Math.cos(t)
    const amount=m.cheeks.amount??.5,light=1-smooth(.22,.72,amount)
    const grain=light&&Math.abs(u)<.55&&Math.abs(v)<.45?light*(n(x*12,y*17,z*14)-.5):0
    const radius=(a/(mix(.135,.20,(pl+1)/2)+light*.047))**2+
     ((b+.042*grain-.024*light*smooth(-.1,.2,u))/(mix(.125,.085,(pl+1)/2)+light*.013))**2
    const w=Math.exp(-Math.pow(radius,mix(1.3,1,(pl+1)/2)))*(.80-.27*light+.35*grain)
    to(rouge.map((v,j)=>v*mix(1,c[o+j],.25+.51*light)),w*amount)
   }}},
 /* ---- The picture of the skin. t: {x canvas, n, per (pixels a dm), px, line, dot, ground}. under: before the brows; over: after everything else that belongs to the skin. ---- */
 under(ctx,s,q,t){const k=ctx.spec.skin||{},{x,n}=t
  // Local loss of pigment uses the same flesh colour as scattered
  // patches. Apply it under the brows, beard and freckles.
  for(const mark of kinds(ctx,s))if(mark.kind==='birthmark'&&mark.tone==='bare'){
   const base=linear(k.col||'#d8a98e')
   const rgb=this.bare(base).map((b,i)=>Math.round(255*SI.toSRGB(clamp(t.ground*b/Math.max(.003,base[i])))))
   const w=(mark.size??2.5)/20,h=mark.height_cm>0?mark.height_cm/20:w
   const rr=SI.random(ctx.seed^(mark.seed||0)),phase=rr()*PI*2
   for(const m of both(mark)){
    const p=spot(s,m)
    x.save();x.globalCompositeOperation='source-over'
    x.translate(p.uv[0]*n,(1-p.uv[1])*n)
    x.scale((m.flip?-1:1)*t.per*p.wide*w,-t.per*h)
    x.fillStyle='rgba('+rgb.join()+','+clamp(m.amount??.7)+')'
    x.beginPath()
    for(let i=0;i<96;i++){
     const a=i/96*PI*2,d=1+.088*Math.sin(5*a+phase)+.055*Math.cos(9*a+phase)+.024*Math.sin(19*a)
     x[i?'lineTo':'moveTo'](d*Math.cos(a),d*Math.sin(a))
    }
    x.closePath();x.fill();x.restore()
   }
  }
  if(!(k.patches>.02))return
  /* Pigment goes in patches with clear, bayed edges, most often round eyes, mouth, chin, brow and neck, and often on both sides alike. */
  const base=linear(k.col||'#d8a98e'),bare=this.bare(base),v=k.patches,even=k.patchesEven??.7,r=ctx.rnd('patches'),f=SI.noise2((ctx.seed^0x71a7)>>>0),o1=r()*50,o2=r()*50,C=[[.31,7.26,.17,.12],[.0,6.60,.24,.13],[.0,7.92,.30,.16],[.55,6.55,.15,.22],[.30,5.75,.26,.24],[.72,7.1,.10,.22],[.45,7.0,.12,.12],[0,6.95,.08,.09],[.70,5.35,.35,.16]].map(([a,b,w,h])=>[a,b,w,h,.35+.9*r(),.35+.9*r()]),d=x.getImageData(0,0,n,n),D=d.data,G=t.ground,rgb=bare.map((b,i)=>G*b/base[i])
  const T=s.table??=(()=>{const X=new Float32Array(n);for(let i=0;i<n;i++)X[i]=s.angle(i/n);return X})(),lin=Float32Array.from({length:256},(_,i)=>SI.linear([i/255,0,0])[0]);for(let j=0;j<n;j++){const y=s.y0+(1-j/n)*(s.y1-s.y0);for(let i=0;i<n;i++){const a=T[i],X=Math.sin(a)*(Math.abs(a)<1.2?.86:.75),aX=Math.abs(X),side=X<0?1:0,mx=mix(X,aX,even),big=f(mx*2.3+o1+9,y*2.3+o2)*.55+f(mx*5.1+o1,y*5.1+o2)*.30+f(mx*13+o1,y*13+3)*.15+.05*(f(X*42+70,y*42)-.5);let pull=0;for(const[cx,cy,w,h,l0,l1]of C)pull=Math.max(pull,(side?mix(l1,l0,even):l0)*Math.exp(-(((aX-cx)/w)**2+((y-cy)/h)**2)*.7));if(Math.abs(a)>1.7)pull=.15
    const e=big*.72+pull*.62-mix(.86,.30,Math.pow(v,.8)),w=smooth(-.010,.012,e);if(w<=0)continue;const p=(j*n+i)*4,fr=.96+.08*f(X*60,y*60);for(let c=0;c<3;c++)D[p+c]=255*SI.toSRGB(mix(lin[D[p+c]],rgb[c]*fr,w*.94))}}x.putImageData(d,0,0)},
 over(ctx,s,q,t){const k=ctx.spec.skin||{},mk=ctx.spec.makeup||{},{x,n,per,ground:G}=t,base=linear(k.col||'#d8a98e'),css=(rgb,a=1)=>`rgba(${rgb.map(v=>Math.round(255*SI.toSRGB(clamp(v)))).join()},${a})`,ink=(col,a=1)=>css((typeof col==='string'?linear(col):col).map((v,i)=>G*v/base[i]),a),r=ctx.rnd('marks')
  // A place to draw in: the origin at the mark, 1 = 1 dm, y up.
  const at=(p,fn,turn=0,flip=false)=>{x.save();if(p.front===false){x.beginPath();x.rect(5,0,n-10,n);x.clip()}x.translate(p.uv[0]*n,(1-p.uv[1])*n);if(p.frame){
   const {along,lean,up}=p.frame
   x.transform(n/along,0,-n*lean/(up*along),-n/up,0,0)
  }else x.scale(per*p.wide*(flip?-1:1),-per)
  x.rotate((flip?-turn:turn)*PI/180);fn();x.restore()}
  // An uneven round shape, like a map of an island.
  const island=(R,rr,rough=.3)=>{const N=72,ph=[rr()*6.28,rr()*6.28,rr()*6.28,rr()*6.28],st=.75+.5*rr(),P=[];for(let i=0;i<N;i++){const a=i/N*2*PI,q=1+rough*(.50*Math.sin(2*a+ph[0])+.34*Math.sin(3*a+ph[1])+.26*Math.sin(5*a+ph[2])+.20*Math.sin(9*a+ph[3])+.14*(rr()-.5));P.push([Math.cos(a)*R*q*Math.sqrt(st),Math.sin(a)*R*q/Math.sqrt(st)])}return P},trace=P=>{x.beginPath();P.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath()},soft=(P,fill,edge,steps=5)=>{for(let i=0;i<steps;i++){const q=1+edge*(steps/2-i)/steps;trace(P.map(([a,b])=>[a*q,b*q]));x.fillStyle=fill(1/steps);x.fill()}}
  x.save();x.globalCompositeOperation='multiply'
  if(!s.trunk&&q.ownFreckles&&q.freckles>.03&&k.freckleAt!=='clusters'){const w=k.freckleAt||'face',size=1+.55*(k.freckleSize||0),N=Math.round(620*q.freckles*(w==='all'?2.3:w==='nose'?.45:.8)*mix(1.3,.75,clamp(.5+.5*(k.freckleSize||0))));for(let i=0;i<N;i++){const z=r();let a,y;if(w==='nose'){a=normal(r)*.15;y=7.02+normal(r)*.07}else if(w==='cheeks'){a=(r()<.5?-1:1)*(.40+normal(r)*.12);y=6.98+normal(r)*.12}else if(w==='all'&&z<.55){a=(r()*2-1)*.72;y=z<.18?7.45+r()*.45:z<.36?5.55+r()*.75:5.05+r()*.55}else{a=normal(r)*.30;y=7.03+normal(r)*.17}
    if(y<5.05||y>7.98||Math.abs(a)>.8||Math.abs(Math.abs(a)-.31)<.15&&Math.abs(y-7.285)<.06||Math.abs(a)<.25&&y<6.74&&y>6.47||Math.abs(a)<.17&&y<6.93&&y>6.7)continue;SI.skinwork.freckle(ctx,t.dot,a,y,(.006+.011*r()*r()+.004*q.freckles)*size,.16+.42*r()*(.4+.6*q.freckles))}}
  for(const[a,y,w,z]of!s.trunk&&q.pimples||[]){t.dot(a,y,w*2.6,'214,118,104',.42,.9);t.dot(a,y,w*1.3,'190,80,70',.45,.7);if(z>.75){x.globalCompositeOperation='source-over';at({uv:s.uv(a,y),wide:s.wide(a,y)},()=>{x.fillStyle=ink([.86,.74,.56],.55);x.beginPath();x.arc(0,0,w*.45,0,7);x.fill()});x.globalCompositeOperation='multiply'}}
  for(const m0 of kinds(ctx,s))for(const m of both(m0)){const rr=SI.random((ctx.seed^((m.seed||0)*7919+Math.round((m.at?.[0]??m.around??0)*400)*31+Math.round((m.at?.[1]??m.y??0)*400)))>>>0),p=m.kind==='lip-scar'?null:spot(s,m)
   if(m.kind==='mole'||m.kind==='beauty'){const R=(m.size??(m.kind==='mole'?.35:.24))/20,c=m.col?linear(m.col).map((v,i)=>clamp(v/base[i],.03,1)):m.kind==='mole'?[.30,.17,.12]:[.20,.11,.09];p.frame=onSkin(ctx,s,p.uv);at(p,()=>{
    if(m.feather_mm==null&&m.amount==null)return soft(island(R,rr,.12),()=>css(c,m.kind==='mole'?.42:.5),.55)
    // Spread the colour once from the edge in both directions. A very small spot stays round and keeps the requested opacity in the middle.
    const edge=clamp(m.feather_mm??0,0,5)/200,inside=Math.max(0,R-edge),outside=Math.max(R+edge,.0001),amount=clamp(m.amount??.9)
    if(edge>0){const g=x.createRadialGradient(0,0,inside,0,0,outside);for(let i=0;i<=6;i++)g.addColorStop(i/6,css(c,amount*(1-smooth(0,1,i/6))));x.fillStyle=g;x.fillRect(-outside,-outside,2*outside,2*outside)}
    else{trace(island(R,rr,.12));x.fillStyle=css(c,amount);x.fill()}})}
   else if(m.kind==='birthmark'&&m.tone!=='bare'){const R=(m.size??2.5)/20,a=m.amount??.7,tone={brown:[.50,.33,.24],wine:[.62,.24,.30],pink:[.95,.62,.60],blue:[.58,.62,.72]}[m.tone||'brown'],P=island(R,rr,m.tone==='brown'?.28:.42);at(p,()=>{if(m.height_cm>0)x.scale(1,m.height_cm/(R*20));if(m.tone==='pale'){x.globalCompositeOperation='source-over';soft(P,()=>ink(base.map((v,i)=>Math.min(.9,v*[1.30,1.38,1.42][i])),.30*a),.10)}else{soft(P,()=>css(tone,.34*a),.07);if(m.tone==='wine')for(let i=0;i<26;i++){const u=rr()*6.28,d=R*Math.sqrt(rr())*.9,w=R*(.06+.12*rr());x.fillStyle=css([.72,.40,.44],.30*a);x.beginPath();x.ellipse(Math.cos(u)*d,Math.sin(u)*d,w,w*(.5+rr()),rr()*3,0,7);x.fill()}}});x.globalCompositeOperation='multiply'}
   else if(m.kind==='bruise'){const R=(m.size??2.5)/20,o=m.old??.3,c=o<.5?[mix(.62,.60,o*2),mix(.42,.56,o*2),mix(.60,.50,o*2)]:[mix(.60,.90,o*2-1),mix(.56,.84,o*2-1),mix(.50,.52,o*2-1)];at(p,()=>{soft(island(R,rr,.22),()=>css(c,.20),1.0,7);soft(island(R*.55,rr,.3),()=>css([.62,.50,.62],.16*(1-o)),1.0,6)})}
   else if(m.kind==='scar'&&m.at){const old=m.old??.7,w=(m.width??.16)/10,C=SI.curve(scarLine(s,m)),N=40,taper=u=>Math.pow(Math.sin(PI*clamp(u,.02,.98)),.55),stroke=(k0,style)=>{x.fillStyle=style;x.beginPath();for(const e of[1,-1])for(let i=0;i<=N;i++){const u=e>0?i/N:1-i/N,a=C(u),b=C(Math.min(1,u+.01)),z=C(Math.max(0,u-.01)),l=Math.hypot(b[0]-z[0],b[1]-z[1])||1,h=e*w*k0*.5*taper(u)*(.85+.3*Math.sin(u*31+w*90)),[X,Y]=t.px(a[0]-(b[1]-z[1])/l*h,a[1]+(b[0]-z[0])/l*h);i||e<0?x.lineTo(X,Y):x.moveTo(X,Y)}x.closePath();x.fill()}
    const fresh=smooth(.55,.05,old);x.globalCompositeOperation='source-over';stroke(1.25,ink(base,.8))/* no brow, no stubble in it */;x.globalCompositeOperation='multiply';if(fresh>0){stroke(3.2,css([.95,.62,.58],.40*fresh));stroke(1.7,css([.80,.34,.32],.60*fresh))}x.globalCompositeOperation='source-over';stroke(1.5,ink(base.map((v,i)=>Math.min(.92,v*[1.16,1.15,1.17][i])),.45*(1-fresh)));stroke(.95,ink(base.map((v,i)=>Math.min(.94,v*[1.30,1.27,1.30][i]+.01)),.75*(1-fresh)));x.globalCompositeOperation='multiply'
    if(m.sewn)for(let i=1;i<9;i++)for(const e of[1,-1]){const u=i/9,a=C(u),b=C(u+.02),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;t.dot(a[0]-(b[1]-a[1])/l*.026*e,a[1]+(b[0]-a[0])/l*.026*e,.0055,fresh>.5?'150,60,54':'176,120,104',.5,.6)}}
   else if(m.kind==='lip-scar'){const a=m.amount??.6;for(const e of m.side==='both'?[1,-1]:[m.side==='r'?-1:1]){const L=LIPSCAR(e);x.globalCompositeOperation='source-over';x.lineCap='round';for(const[w,al]of[[.020,.22],[.011,.42]])t.line(L.map(([a,b])=>[a,b]),w,base.map((v,i)=>Math.round(255*SI.toSRGB(clamp(G*Math.min(.92,v*[1.24,1.18,1.20][i])/base[i])))).join(),al*a);x.globalCompositeOperation='multiply'}}
   else if(m.kind==='burn'){const R=(m.size??5)/20,a=m.amount??.7,old=m.old??.8;at(p,()=>{const P=island(R,rr,.40);soft(P,()=>css([1.0,mix(.55,.86,old),mix(.52,.85,old)],.24*a),.16);x.save();trace(P);x.clip();x.globalCompositeOperation='source-over';for(let i=0;i<70;i++){const u=rr()*6.28,d=R*1.15*Math.sqrt(rr()),w=R*(.05+.16*rr());x.fillStyle=ink(base.map((v,j)=>Math.min(.9,v*[1.30,1.16,1.16][j])),.13*a);x.beginPath();x.ellipse(Math.cos(u)*d,Math.sin(u)*d,w*(1+2*rr()),w*.5,rr()*3,0,7);x.fill()}x.restore()});x.globalCompositeOperation='multiply'}
   else if(m.kind==='tattoo'||m.kind==='paint'){const paint=m.kind==='paint',R=(m.size??2)/20,w=(m.width??2)/100,col=m.col||(paint?'#b3392b':'#2f3a44'),al=paint?.90:.78;at(p,()=>{x.globalCompositeOperation=paint?'source-over':'multiply';/* ink lies under the skin, paint on it */const style=paint?ink(col,al):css(linear(col).map((v,i)=>clamp(v/base[i]+.10*(1-smooth(0,.3,base[1])),.02,1)),al);x.strokeStyle=x.fillStyle=style;x.lineWidth=w;x.lineCap=paint?'round':'butt';x.lineJoin='round';const L=(...P)=>{x.beginPath();P.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke()},sh=m.shape||'line'
     // Freehand strokes use fractions of the half width. A pen lift starts another line.
     if(Array.isArray(m.strokes)){x.lineCap='round';for(const line of m.strokes.slice(0,32)){
      if(!Array.isArray(line))continue
      const points=line.slice(0,128).filter(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])).map(([a,b])=>[R*clamp(a,-1,1),R*clamp(b,-1,1)])
      if(points.length>=2)L(...points)
     }}else if(sh==='line')L([-R,0],[R,0]);else if(sh==='lines')for(const y of[-1,0,1])L([-R,y*w*2.1],[R,y*w*2.1]);else if(sh==='dot'){x.beginPath();x.arc(0,0,R,0,7);x.fill()}else if(sh==='dots'){const N=Math.max(2,Math.round(2*R/(w*2.3)));for(let i=0;i<=N;i++){x.beginPath();x.arc(-R+2*R*i/N,0,w*.62,0,7);x.fill()}}else if(sh==='ring'){x.beginPath();x.arc(0,0,R,0,7);x.stroke()}else if(sh==='triangle'){x.beginPath();for(let i=0;i<3;i++){const a=PI/2+i*2*PI/3;x[i?'lineTo':'moveTo'](R*Math.cos(a),R*Math.sin(a))}x.closePath();x.stroke()}else if(sh==='square')x.strokeRect(-R,-R,2*R,2*R);else if(sh==='cross'){L([-R,0],[R,0]);L([0,-R],[0,R])}
     else if(sh==='wave'){x.beginPath();for(let i=0;i<=60;i++){const a=-R+2*R*i/60;x[i?'lineTo':'moveTo'](a,Math.sin(i/60*6*PI)*R*.16)}x.stroke()}else if(sh==='zigzag'){x.beginPath();for(let i=0;i<=8;i++)x[i?'lineTo':'moveTo'](-R+2*R*i/8,(i%2?1:-1)*R*.16);x.stroke()}else if(sh==='band')x.fillRect(-R,-Math.max(w*1.5,.02),2*R,Math.max(w*3,.04))},m.angle||0,m.flip);x.globalCompositeOperation='multiply'}}
  // Lids: colour thins out towards the brow and the outer end.
  const lid=!s.trunk&&mk.lids?.col&&(mk.lids.amount??.5)>0?mk.lids:null;if(lid){const a=lid.amount??.5,h=mix(.045,.150,clamp(lid.high??.35)),K=SI.curve([[.185,7.292],[.22,7.322],[.28,7.338],[.33,7.340],[.39,7.332],[.44,7.304],[.475,7.290]]);x.globalCompositeOperation='source-over';for(const e of[1,-1])for(let i=0;i<44;i++){const u=(i+.5)/44,[X,Y]=K(u),fade=smooth(0,.18,u);for(let j=0;j<7;j++){const v=(j+.4)/7;at({uv:s.uv((X+.02*u*v)*e,Y+h*v),wide:s.wide(X*e,Y)},()=>{const R=.026,g=x.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,ink(lid.col,.16*a*fade*(1-v*.92)));g.addColorStop(1,ink(lid.col,0));x.fillStyle=g;x.fillRect(-R,-R,2*R,2*R)})}}x.globalCompositeOperation='multiply'}
  const lin=!s.trunk&&mk.liner?.col&&mk.liner.amount>0?mk.liner:null;if(lin){const a=lin.amount,c=linear(lin.col).map((v,i)=>clamp(v/base[i],.02,1)),wing=clamp(lin.wing||0)
   // With no wing, taper the pigment into the last follicles.
   // Keep the extension of a painted wing past the junction.
   for(const e of[1,-1]){
    const U=SI.curve([...s.lidUp.slice(2).map(([x,y])=>[x,y+.004-.006*smooth(.388,.43,x)]),[.445,7.290+.002*wing],[.445+.069*wing,7.290+.043*wing*wing]]),D=SI.curve(s.lidLow.slice(2))
    const rgb=c.map(v=>Math.round(255*SI.toSRGB(v))).join()
    for(let i=0;i<46;i++){
     const u=i/45,p0=U(u),p1=U(Math.min(1,u+.03))
     const tail=mix(1-smooth(.364,.428,p0[0]),1,smooth(.21,.88,wing))
     if(!tail)continue
     // The brush catches on individual lash roots.
     const catchAt=ctx.noise(p0[0]*130,e*17)
     const w=mix(.003+.007*a,.006+.012*a,smooth(.50,.90,a))*(.74+.5*catchAt)*mix(.22,1,smooth(0,.6,u))*mix(1,mix(.08,.30,wing),smooth(.72,1,u))
     t.line([[p0[0]*e,p0[1]],[p1[0]*e,p1[1]]],w,rgb,.68*a*(1.12-.32*a)*smooth(-.02,.16,u)*tail)
    }
    // A lower line is a separate choice. Keep the traditional heavy
    // outline. The camera already draws the requested wrap.
    const lower=lin.wrap==null?smooth(.44,.8,a):clamp(lin.wrap)
    if(lower)for(let i=0;i<30;i++){const u=i/29,p0=D(u),p1=D(Math.min(1,u+.045));t.line([[p0[0]*e,p0[1]],[p1[0]*e,p1[1]]],.004+.007*a,rgb,(.30*a*lower)*smooth(0,.4,u)*smooth(1,.72,u)/* gone before the corner */)}}}
  x.restore();if(G<.6){/* few steps of brightness are left on so dark a ground: a grain hides them */const d=x.getImageData(0,0,n,n),D=d.data,g=ctx.rnd('grain');for(let i=0;i<D.length;i+=4){const v=g()*1.6-.8;D[i]+=v;D[i+1]+=v;D[i+2]+=v}x.putImageData(d,0,0)}},
 /* For whoever draws in line: scars, and the cut of a lip, as chains of points on the plan of the head with their width in dm and how firmly they show; moles and beauty spots as round points. */
 lines(ctx,s){const L=[];for(const m0 of kinds(ctx,s))for(const m of both(m0)){if(m.kind==='scar'&&m.at)L.push({p:scarLine(s,m),w:Math.max(.012,(m.width??.16)/10),k:mix(1,.8,m.old??.7)});if(m.kind==='lip-scar')for(const e of m.side==='both'?[1,-1]:[m.side==='r'?-1:1])L.push({p:LIPSCAR(e),w:.014,k:m.amount??.6})}return L},
 points(ctx,s){const L=[];for(const m0 of kinds(ctx,s))for(const m of both(m0))if((m.kind==='mole'||m.kind==='beauty')&&m.at)L.push({x:m.at[0],y:m.at[1],r:(m.size??(m.kind==='mole'?.35:.24))/20});return L},
 /* Brow hairs do not grow where a scar runs through. */
 brow(ctx,s,set){if(!set)return set;const L=kinds(ctx).filter(m=>(m.kind==='scar'||m.kind==='burn')&&m.at);if(!L.length)return set;const pts=[];for(const m of L){if(m.kind==='burn'){const R=(m.size??5)/20,f=ctx.face.at(...m.at);if(f)pts.push([f.at,R*.9]);continue}const C=SI.curve(scarLine(s,m));for(let i=0;i<=24;i++){const f=ctx.face.at(...C(i/24));if(f)pts.push([f.at,Math.max(.012,(m.width??.16)/14)])}}const n=set.P.length/4/set.K;for(let i=0;i<n;i++){const o=i*set.K*4;if(pts.some(([p,r])=>Math.hypot(p[0]-set.P[o],p[1]-set.P[o+1],p[2]-set.P[o+2])<r))for(let k=0;k<set.K;k++)set.P[o+k*4+3]=0}return set},
 finish(ctx,q,mat){const v=ctx.spec.skin?.shine;if(v)mat.shine=clamp(mat.shine*(1+(v>0?1.3:.8)*v),0,1.4),mat.rough=clamp(mat.rough-.12*v,.3,.8)}}
}
