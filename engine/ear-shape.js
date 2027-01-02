/* Fit the mean ear to this head. Only the frame comes from the head,
   so the overhangs inside it survive a change of size or pose.
   body.ear is a list of sixteen amounts in standard deviations.
   Without it, the two draws follow the measured correlations. */
{
const {dot,cross,mul,add,clamp,normal,smooth}=SI
const bell=(x,y)=>Math.exp(-x*x-y*y)
let saved
const unpack=net=>{
 const {n,count,scale,data}=net,u=Uint8Array.from(atob(data),c=>c.charCodeAt(0)),B=u.buffer
 const ids=[new Uint32Array(B,0,n),new Uint32Array(B,4*n,n)]
 const mean=Float32Array.from(new Int16Array(B,n*8,n*3),v=>v*.01)
 const pairs=new Uint16Array(B,n*14,2*(n-count)),offset=n*14+pairs.byteLength
 const blend=Float32Array.from(new Uint8Array(B,offset,n),v=>v/255),modes=new Int8Array(B,offset+n)
 // Find the centre of the mean ear. Hold the cartilage,
 // letting the part just above the cheek slip to fit its attachment.
 let sum=0
 const centre=[0,0,0]
 for(let i=0;i<n;i++){
  sum+=blend[i]
  for(let k=0;k<3;k++)centre[k]+=blend[i]*mean[i*3+k]
 }
 for(let k=0;k<3;k++)centre[k]/=sum
 for(let j=0;j<mean.length;j++)mean[j]-=centre[j%3]
 const dual=mean.map((v,j)=>blend[Math.floor(j/3)]*v)
 const square=dual.reduce((v,t,j)=>v+t*mean[j],0)
 const base=mean.slice()
 lowerEar(mean,base,centre)
 return {net,n,count,pairs,scale,ids,mean,centre,base,blend,modes,dual,sum,square}
}
const frame=(B,k,P)=>{
 const {ids,dual,blend,n,sum,square}=B,mid=[0,0,0],a=[0,0,0],b=[0,0,0],c=[0,0,0]
 for(let i=0;i<n;i++){
  const p=3*ids[k][i]
  for(let d=0;d<3;d++)mid[d]+=P[p+d]*blend[i]
 }
 for(let d=0;d<3;d++)mid[d]/=sum
 for(let i=0;i<n;i++){
  const p=3*ids[k][i]
  for(let d=0;d<3;d++){
   const v=P[p+d]-mid[d]
   a[d]+=v*dual[i*3];b[d]+=v*dual[i*3+1];c[d]+=v*dual[i*3+2]
  }
 }
 // The polar factor of the cross covariance gives the nearest
 // orthogonal frame. It includes the reflection of the right ear.
 // Use one size for all axes so a flat template cannot crush a fold.
 const norm=Math.sqrt(dot(a,a)+dot(b,b)+dot(c,c))
 if(!(norm>0))return null
 let x=mul(a,1/norm),y=mul(b,1/norm),z=mul(c,1/norm)
 for(let j=0;j<12;j++){
  const u=cross(y,z),v=cross(z,x),t=cross(x,y),det=dot(x,u)
  if(Math.abs(det)<1e-10)return null
  x=mul(add(x,u,1/det),.5);y=mul(add(y,v,1/det),.5);z=mul(add(z,t,1/det),.5)
  if(Math.abs(Math.abs(det)-1)<1e-8)break
 }
 const size=clamp((dot(a,x)+dot(b,y)+dot(c,z))/square,.004,.016)
 return {mid,x:mul(x,size),y:mul(y,size),z:mul(z,size)}
}
/* Fold the lower end of the bowl back into the cheek. The scans end
   across this junction. Use their shared coordinates in millimetres,
   so the junction follows the pitch and spread of either ear.
   In the mean the canal lies 5.7 mm forward and 7.7 mm below centre. */
const lowerEar=(mean,shape,centre)=>{
 for(let j=0;j<mean.length;j+=3){
  const down=-mean[j+1]-centre[1]-7.65,z=mean[j+2]+centre[2]-5.65,x=mean[j]+centre[0]+12.7
  if(down< -2||down>16||z< -16||z>19)continue
  const lip=smooth(-2,3,down)*smooth(16,10,down)
  if(lip){
   // Between the two pads the notch is round at the foot.
   // Raise its floor into the lobe within a couple of millimetres.
   const wall=smooth(-1,4,x),rim=smooth(2,8,x)
   const pad=bell((z+1.05)/3.7,(down-7.55-.42*z)/3.45)
   const toe=bell((z-6.5)/4.25,(down-9.2-.24*z)/4.6)
   const arch=bell((z-5.3)/5.5,(down-7.4)/6.7)
   shape[j]+=lip*(.85*pad*rim+1.15*toe*wall+.55*arch)
   shape[j+1]+=lip*arch*1.18
   shape[j+2]-=lip*arch*1.48
  }
 }
}
/* Around the helix, in the inclined plane of the mean scan. Radius
   and height at the inside lip, in mm at half-hour intervals. Move
   both sides of the rolled edge together, so the turn under the rim
   survives changes of width. These are coordinates on the template,
   independent of which way this ear stands or which way it turns. */
const inner=[11.1,11.9,12.7,13.3,13.7,14,13.5,12.9,12.4,12.4,13.1,14.4]
const level=[6.1,7,7.7,7.5,6.6,5.1,3.8,2.9,2.3,1.8,1.6,1.6]
const widths=[6.5,6.8,6,5.4,5.7]
const read=(a,t)=>{
 t=clamp(t,0,a.length-1)
 const i=Math.min(t|0,a.length-2),p=t-i,l=a[i-1]??a[i],r=a[i+2]??a[i+1]
 return a[i]+.5*p*(a[i+1]-l+p*(2*l-5*a[i]+4*a[i+1]-r+p*(3*(a[i]-a[i+1])-l+r)))
}
const refine=(mean,shape,centre,ear,draw)=>{
 const width=widths.map((w,i)=>clamp(+ear.rim_mm?.[i]||[7.2,5.7,4.9,4.7,6.1][i],2,13))
 const corner=clamp(ear.corner??draw.corner),rough=clamp(ear.uneven??draw.rough)
 const bend=draw.bend,phase=draw.phase
 for(let j=0;j<mean.length;j+=3){
  const x=mean[j]+centre[0],y=mean[j+1]+centre[1],z=mean[j+2]+centre[2]
  if(y< -14||y>27||z>19)continue
  const u=.832*z-.555*x,h=.832*x+.555*z
  const r=Math.hypot(u,y-4),theta=Math.atan2(-u,y-4),hour=theta*6/Math.PI
  let du=0,dv=0,dh=0
  if(r>7&&hour> -1&&hour<4.5){
   const f=smooth(2.7,-1.7,u)*smooth(4.5,3.65,hour)
   const d=r-read(inner,2*hour+2),g=h-read(level,2*hour+2)
   const lip=bell(d/3.6,(g-.45)/3.2)
   const edge=bell((d-4.1)/3.2,(g+.35)/4.3)
   const turn=bell((hour-bend)/.38,0)*corner
   const wave=rough*(.41*Math.sin(5.5*hour+phase)+.24*Math.sin(3.2*hour-phase))
   const delta=clamp(read(width,hour)-read(widths,hour),-3.1,4.1)
   const dr=f*(lip*(1.21*turn-.4*delta+.63*wave)+edge*(.33*turn+.21*delta+.33*rough*Math.sin(4.3*hour+phase)))
   du+=u*dr/r;dv+=(y-4)*dr/r
   // Roll the outer flank away from the lamp. The lip slopes back
   // underneath, leaving a narrow gap above the floor of the scapha.
   dh+=f*(.65*lip-.84*edge*smooth(1.7,3.8,d)-.42*bell((d+1.6)/2,(g+2.9)/2))
  }
  // Round the upper arm and keep the hollow below the rim. Carry
  // the lower arm forward and tuck the end under the anterior rim.
  const front=smooth(-7,-3,h)
  dh+=front*smooth(6,3,h)*(.63*bell((u+3.4)/3.2,(y-9.4)/5.6)-.88*bell((u-2.8)/3.8,(y-11.35-.26*u)/2.7))
  dh+=front*(1.12*bell((u-3.2)/6.3,(y-5.3-.63*u)/2.5)-.84*bell((u-5)/4.8,(y-2.15-.62*u)/1.8))
  dh+=.96*bell((u-10.8)/3.8,(y-9.2)/6.2)*smooth(0,5,h)
  // Shape the root as a rounded ridge that dies into the bowl.
  const root=bell((u-6.8)/5.9,(y+4.55-.42*u)/3.15)
  dh+=root*smooth(-10,-5,h)*smooth(2,-3,h)*(.72+.42*(ear.root_mm||0))
  shape[j]+=.832*dh-.555*du
  shape[j+1]+=dv
  shape[j+2]+=.555*dh+.832*du
 }
}
SI.earShape=(ctx,P,forms)=>{
 const net=SI.earNet
 if(!net)return false
 if(saved?.net!==net)saved=unpack(net)
 const {scale,n,count,pairs,ids,mean,blend,modes}=saved
 const said=ctx.spec.body?.ear,r=ctx.rnd('ear shape')
 const explicit=Array.isArray(said)
 const values=scale.map((_,k)=>explicit?clamp(+said[k]||0,-2.5,2.5):clamp(normal(r),-2,2))
 const other=explicit?values:values.map((v,k)=>{
  const rho=net.corr[k]
  return clamp(rho*v+Math.sqrt(1-rho*rho)*normal(r),-2,2)
 })
 const rng=ctx.rnd('outer ear')
 const draw={corner:rng(),rough:.32+.62*rng(),bend:1.21+.56*rng(),phase:6.28*rng()}
 for(let k=0;k<2;k++){
  const a=forms[k],basis=frame(saved,k,P)
  if(!a.strength||!basis)continue
  const {mid,x,y,z}=basis,move=new Float32Array(count*3)
  for(let j=0;j<scale.length;j++){
   const amount=(k?other:values)[j]*scale[j]
   if(!amount)continue
   for(let i=0,o=j*move.length;i<move.length;i++)move[i]+=amount*modes[o+i]
  }
  // Store full precision means everywhere. Only the changes
  // on smooth stretches are shared between adjacent points.
  const shape=saved.base.slice()
  for(let i=0;i<move.length;i++)shape[i]+=move[i]
  for(let i=count,j=0;i<n;i++){
   const a=pairs[j++]*3,b=pairs[j++]*3
   for(let d=0;d<3;d++)shape[3*i+d]+=.5*(move[a+d]+move[b+d])
  }
  const ear=ctx.spec.ears||{}
  if(ctx.fig)refine(mean,shape,saved.centre,{...ear,...ear[k?'r':'l'],root_mm:a.root},draw)
  for(let i=0;i<n;i++){
   // Taper into the cheek before hitting the edge of the scan.
   // Preserve the free flap behind this strip.
   const front=mean[3*i+2]+saved.centre[2],up=mean[3*i+1]+saved.centre[1]
   const join=smooth(8,21,front)*smooth(-21,-10,up)*smooth(24,7,up)
   const p=3*ids[k][i],w=a.strength*blend[i]*(1-join),u=shape[i*3],v=shape[i*3+1],h=shape[i*3+2]
   for(let d=0;d<3;d++)P[p+d]+=w*(mid[d]+x[d]*u+y[d]*v+z[d]*h-P[p+d])
  }
 }
 return true
}
}
