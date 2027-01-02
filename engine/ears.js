/* AN EAR IS SEEN. On a head of close cropped hair the ear lies in the shade of the hair and of the head itself, and on dark skin that shade is as deep as the hair: whoever paints with a broad brush, or draws with one chalk, lost the
   ear altogether, and the rings and discs in it hung in the air. A painter turns a lock aside and gives the ear the light the cheek beside it has; then its rim catches the light and its hollows stay dark. So does this, once, in the
   studio's own picture, before anybody paints: nothing moves, only the light on it. Dark skin only; a fair ear shows by itself.
     SI.ears(B)        changes B.tex.lit and B.tex.light, once for a sitter; B.eared is then how dark the skin is, 0 (a fair one, nothing done) .. 1
     SI.ears.glsl      float earOn(vec3 rest): 0..1, how much of a point of the standard body is the ear; for the painters (small brushes there) and draughtsmen */
{
const {clamp,mix,smooth,linear}=SI
const EAR=`float earOn(vec3 R){vec2 a=vec2(abs(R.x),R.z);if(a.x<.64||a.x>1.4||R.y<6.74||R.y>7.50||a.y<.16||a.y>.74)return 0.;return smoothstep(.655,.735,a.x)*smoothstep(6.76,6.88,R.y)*smoothstep(7.48,7.38,R.y)*smoothstep(.20,.30,a.y)*smoothstep(.70,.58,a.y);}
`
/* mean: how near the ear lies round a place, and how light it is; the cheek before it says how light it may be. */
const LIFT=EAR+`uniform float unit,K,face;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
bool skin(ivec2 q){return texelFetch(lit,q,0).w>.2&&int(texelFetch(alb,q,0).w+.5)==1;}
void main(){ivec2 q=ivec2(gl_FragCoord.xy),S=textureSize(lit,0)-1;o0=texelFetch(lit,q,0);o1=texelFetch(light,q,0);if(!skin(q))return;vec4 R=texelFetch(rest,q,0);float w=earOn(R.xyz);if(w<=.002)return;
 float n=1e-4,d=0.,e=0.,d2=0.,n2=1e-4;for(int i=0;i<28;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/28.)*.15*unit;ivec2 z=clamp(q+ivec2(vec2(cos(a),sin(a))*r),ivec2(0),S);if(!skin(z))continue;vec4 Z=texelFetch(rest,z,0);float k=earOn(Z.xyz);if(k<=0.)continue;n+=k;d+=k*Z.w;e+=k*lum(texelFetch(light,z,0).rgb);if(i<9){n2+=k;d2+=k*Z.w;}}
 d/=n;e/=n;d2/=n2;
 // the cheek: beside it, towards the face
 float dir=sign(face-float(q.x)),c=0.,m=0.;for(int i=0;i<18;i++){ivec2 z=clamp(q+ivec2(dir*unit*(.16+.022*float(i)),unit*.05*float(i%3)),ivec2(0),S);if(!skin(z))continue;vec3 r=texelFetch(rest,z,0).xyz;if(r.z<.66||r.z>1.15)continue;c+=lum(texelFetch(light,z,0).rgb);m+=1.;}
 if(m<1.)return;c/=m;float up=mix(1.,clamp(c*.86/max(e,1e-4),1.,2.4),smoothstep(.64,.54,R.z)),h=clamp((d-R.w)/.055,-1.,1.)*.75+clamp((d2-R.w)/.022,-1.,1.)*.45,f=mix(1.,up,.9)*(h>0.?1.-.52*min(1.,h):1.-.36*max(-1.,h)*smoothstep(.60,.48,R.z)/* the rim; the cheek just before the ear stays as it is */);f=mix(1.,f,w*K);o0.rgb*=f;o1.rgb*=f;}`
SI.ears=B=>{const c=B.ctx,spec=c?.spec;if(!B.tex||B.eared!=null||c.hidden||!spec||!SI.px)return B;B.eared=0;const l=linear(spec.skin?.col||'#d8a98e'),K=smooth(.30,.13,l[0]*.21+l[1]*.72+l[2]*.07);if(K<=.02)return B;B.eared=K
 const X=SI.px,GPU=SI.gpu,f=c.face?.at?.(0,6.95),x=f?B.project(f.at)[0]:B.w/2;X.work(()=>{const{w,h}=B,m=X.measures(B),o={lit:X.tmp(w,h),light:X.tmp(w,h)},t=B.tex;GPU.pass(X.glsl.base+X.glsl.colour+'uniform sampler2D lit,light,alb,rest;'+LIFT,{to:[o.lit,o.light],in:{lit:m.lit,light:m.light,alb:m.alb,rest:m.rest},set:{unit:B.unit,K,face:x}});
  GPU.pass('uniform sampler2D a,b;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;void main(){ivec2 q=ivec2(gl_FragCoord.xy);o0=texelFetch(a,q,0);o1=texelFetch(b,q,0);}',{to:[t.lit,t.light],in:{a:o.lit,b:o.light}});for(const g of['lit','light'])t[g].whole=false;/* where nobody is there is nothing as before: scene.js reads only where somebody is */B.drop('lit','mask','light','key')});return B}
SI.ears.glsl=EAR
/* Cartilage. In the plane of the standard ear (roughly 34 degrees
   from the side of the head), forward and up in mm. At each station
   the last two numbers are the radius of the section and its strength.
   Follow the whole curve before taking a section. In particular the
   upper arm ends UNDER the rim, not on it. */
const curves={
 roll:[[4,-7,2.4,.15],[-3,-3,2.6,.41],[-9,3,2.65,.58],[-12.65,11,3.15,.88],[-14.3,20,3.1,1],[-12,26,3.2,.9],[-8,30,3.7,.83],[-1,32,3.8,.72],[5,31,3.25,.78],[9,26,2.8,.45]],
 groove:[[5,-5,1.4,.18],[-1,-2,1.6,.42],[-7,3,1.55,.54],[-9.2,11,1.42,.84],[-10,19,1.5,1],[-8,25,1.58,.88],[-3,28,1.7,.82],[4,28,1.6,.6],[7,25,1.4,.32]],
 ridge:[[5,-1,2.2,.36],[0,.4,2.4,.62],[-3.5,4,3.2,.64],[-5.6,10,3.9,.94],[-5,16,4.1,.96],[-4.5,20,3.55,.97],[-3.2,25,2.85,.88]],
 branch:[[-5,15,3.6,.8],[-1.8,18.9,3.45,.98],[3.3,21.2,3,1],[7.5,24.6,2.45,.65]],
 root:[[10.5,17.4,1.9,.26],[7.5,14.4,2.25,.78],[4,12.5,2.05,1],[.3,10.6,1.8,.74],[-2,8,1.6,.05]],
}
const segments=L=>{
 const out=[]
 let prev=L[0]
 for(let i=1;i<L.length;i++)for(let j=1;j<=4;j++){
  const t=j/4,a=L[i-2]||L[0],b=L[i-1],c=L[i],d=L[i+1]||c
  const p=b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k]))))
  const u=p[0]-prev[0],v=p[1]-prev[1]
  out.push({u,v,q:1/(u*u+v*v),a:prev,b:p})
  prev=p
 }
 return out
}
const section=(L,x,y)=>{
 let best=64,g=0
 for(const {a,b,u,v,q} of L){
  const r=x-a[0],s=y-a[1],t=clamp((r*u+s*v)*q),dx=r-u*t,dy=s-v*t,h=dx*dx+dy*dy
  if(h<best){best=h;const w=mix(a[2],b[2],t);g=mix(a[3],b[3],t)*Math.exp(-h/(w*w))}
 }
 return g
}
const bell=(x,y)=>Math.exp(-x*x-y*y)
const table=f=>{
 const R=f.rest,I=f.idx,out=[],at=new Array(R.length/3)
 for(let i=0;i<at.length;i++){
  const s=Math.sign(R[i*3]),x=Math.abs(R[i*3])*100,y=(R[i*3+1]-7)*100,z=R[i*3+2]*100
  if(x<64||y< -21||y>39||z<26||z>73)continue
  const u=.832*(z-50)-.555*(x-80),h=.832*(x-80)+.555*(z-50)
  if(u< -24||u>20||h< -15)continue
  at[i]={i:i*3,s,x,y,u,h,nx:0,ny:0,nz:0};out.push(at[i])
 }
 for(let t=0;t<I.length;t+=3){
  if(!at[I[t]]&&!at[I[t+1]]&&!at[I[t+2]])continue
  const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3
  const n=SI.cross([R[b]-R[a],R[b+1]-R[a+1],R[b+2]-R[a+2]],[R[c]-R[a],R[c+1]-R[a+1],R[c+2]-R[a+2]])
  for(let k=0;k<3;k++){
   const p=at[I[t+k]]
   if(p){p.nx+=n[0];p.ny+=n[1];p.nz+=n[2]}
  }
 }
 const paths=Object.entries(curves).map(([k,L])=>[k,segments(L)])
 for(const p of out){
  const {s,x,y,u,h,nx,ny,nz}=p
  const face=(.832*s*nx+.555*nz)/(Math.hypot(nx,ny,nz)||1)
  const ear=smooth(-15,-8,h)*smooth(20,14,u)*smooth(39,34,y)*smooth(-21,-16,y)
  p.front=ear*smooth(-.32,.42,face)
  p.outer=ear*smooth(69,78,x)
  // Unroll the short, steep wall in front of the ear canal.
  // Across it the forward coordinate on its own doubles back.
  const t=u+.40*h
  p.shell=ear*smooth(-9,-5,t)*smooth(17,12,t)*smooth(-5,1.8,y)*smooth(20,15,y)*smooth(-12,-7.8,h)
  p.floor=bell((t-1.6)/8.8,(y-9.75)/8.3)
  // The tragus grows from a broad root in front of the opening.
  // Its free edge turns back towards the canal, the lower end
  // stops short of the antitragus.
  const ledge=t-12+.16*(y-7)
  p.cap=bell(ledge/(ledge<0?2.45:5.8),(y-7)/5)
  p.cheek=ear*bell((t-14)/6,(y-5)/10)*smooth(-11,-6,h)
  p.opposite=bell((t-3.1)/4.3,(y-.4+.21*(t-3.1))/2.18)
  p.join=ear*bell((t-11.45-.055*(y+8)**2)/2.15,(y+8)/6.7)
  // Carry the turn at the attachment past the border of the
  // scan. The front and the back of the lobe move together.
  const pad=smooth(63.9,73,x)*smooth(-21,-16,y)*smooth(-2,-11,y)*smooth(18,9,t)*smooth(-13,-3,t)
  // The scanned junction compresses several mm of the front
  // wall into a narrow shelf. Open that turn over the soft lobe,
  // falling lower at the outer end, and leave the canal fixed.
  const dip=y+.9-.35*(t-4)
  const bridge=ear*bell((t-3.5)/7.6,dip/6.4)*smooth(-11,-5,h)
  // The antitragus rises toward the back, then rounds into the
  // free rim. Keep the notch in front of it a little lower.
  p.release=bridge*(1.55*Math.tanh(dip/2.65)-1.46*Math.tanh((t-4)/4.3))
  p.bulb=pad*bell((t-4)/9,(y+12)/8.5)
  // Rotate the free edge progressively about the root. The upper
  // cartilage and the soft lobe turn in opposite directions. The
  // two faces of the rim move together, right through the fold.
  const flap=smooth(64,76,x)*smooth(-21,-16,y)*smooth(39,33,y)*smooth(20,9,t)*smooth(-15,-8,h)
  p.twist=flap*clamp((y-9)/20,-1,1)*clamp(14-u,7,23)
  // The head already carries the broad movement of the lobe.
  // Restore the remaining fraction across the full pad. A local
  // push at its tip alone would leave a point below the earring.
  p.pad=flap*smooth(5,-9,y)
  p.turn=pad*smooth(.5,11,t)*smooth(-6,-15,y)
  // Seen head on, the skin turns back up under the free lobe.
  // Carry that return around its underside into the attachment,
  // stopping before the plane of the jaw.
  p.returning=smooth(64,68,x)*smooth(75,70,x)*smooth(-6,-15,y)*smooth(-21,-18,y)
    *smooth(-15,-10,h)*smooth(20,14,u)*smooth(-7,1,u)
  p.middle=bell((u+12)/12,(y-18)/11)
  p.low=smooth(2,-13,y)*smooth(65,74,x)*smooth(-21,-18,y)*smooth(19,13,u)*smooth(-15,-8,h)
  for(const [k,L] of paths)p[k]=section(L,u,y)
 }
 out.byId=at
 return out
}
/* A profile gives the middle of the pinna, its size and its slant.
   Work on the coarse head before it turns, so the scalp behind the
   ear and the support for jewellery move with it. Measure about the
   middle of the ear rather than the origin of the skeleton. */
SI.ears.place=(e,R,P)=>{
 for(const sign of [-1,1]){
  const side=sign<0?e.r:e.l
  const get=(k,limit)=>clamp(+(side?.[k]??e[k])||0,-limit,limit)
  const dy=get('lift_mm',12),dz=get('forward_mm',12),angle=get('pitch_deg',18)*Math.PI/180
  const addY=get('height_mm',12),addZ=get('width_mm',9),stand=get('stand_deg',18)*Math.PI/180
  const rise=get('lobe_lift_mm',5),swing=get('lobe_forward_mm',7)
  if(!(dy||dz||angle||addY||addZ||rise||swing||stand))continue
  let top=-Infinity,low=Infinity,back=Infinity,front=-Infinity,near=Infinity,hinge=0
  const region=[]
  for(let i=0;i<R.length;i+=3){
   const x=sign*R[i],y=R[i+1]-7.09,z=R[i+2]-.51
   if(x<.40||Math.abs(y)>.64||Math.abs(z)>.49)continue
   const gap=Math.hypot(Math.max(0,Math.abs(y)-.27)/.37,Math.max(0,Math.abs(z)-.16)/.33)
   const w=smooth(1,0,gap)*smooth(.40,.68,x)
   if(w<=0)continue
   region.push([i,w])
   const d=(x-.73)**2+(y+.015)**2+(z-.075)**2
   if(d<near){near=d;hinge=i}
   if(x<.71||Math.abs(y)>.27||Math.abs(z)>.16)continue
   const v=P[i+1],u=P[i+2]
   top=Math.max(top,v);low=Math.min(low,v);front=Math.max(front,u);back=Math.min(back,u)
  }
  if(!(top>low&&front>back))continue
  const cy=(top+low)/2,cz=(front+back)/2,c=Math.cos(angle),s=Math.sin(angle)
  const sy=.01*addY/Math.max(.32,top-low),sz=.01*addZ/Math.max(.22,front-back)
  const ax=sign*P[hinge],az=P[hinge+2],cs=Math.cos(stand)-1,sn=Math.sin(stand)
  for(const [i,w] of region){
   // Pivot at the root beside the canal. Carry both surfaces of the
   // rim around it and leave the scalp in the groove behind it.
   if(stand){
    const x=sign*R[i],z=R[i+2],y=R[i+1]
    const b=w*smooth(.65,.756,x)*smooth(.69,.56,z)*smooth(.23,.36,z)*smooth(6.75,6.88,y)*smooth(7.46,7.33,y)
    const u=sign*P[i]-ax,v=P[i+2]-az
    P[i]+=sign*b*(cs*u-sn*v)
    P[i+2]+=b*(cs*v+sn*u)
   }
   const y=P[i+1]-cy,z=P[i+2]-cz
   // Carry the translation farther than the change of scale. On the
   // temple the skin slides but the skull keeps its contour.
   const v=y*smooth(.65,.27,Math.abs(y)),u=z*smooth(.50,.17,Math.abs(z))
   // Shorten the soft part from the notch down, feathering the pull
   // across the cheek at the attachment. Its slope is independent
   // of the angle of the cartilage above it.
   const lobe=smooth(7.025,6.865,R[i+1])*smooth(6.63,6.82,R[i+1])*smooth(.57,.735,sign*R[i])*smooth(.79,.60,R[i+2])*smooth(.28,.44,R[i+2])
   P[i+1]+=w*(.01*(dy+rise*lobe)+v*((1+sy)*c-1)-u*(1+sz)*s)
   P[i+2]+=w*(.01*(dz+swing*lobe)+u*((1+sz)*c-1)+v*(1+sy)*s)
  }
 }
}
let cached
/* Bisect only edges along the underside of the roll and the fork.
   A shared edge has one midpoint even at the boundary. Keep all the
   original point numbers, including those used for studs. */
const cuts=new WeakMap()
const cutLip=(skin,of,points)=>{
 const I=skin.idx,N=of.length,ear=new Map(),edges=new Map(),pairs=[],faces=[],near=[]
 for(let i=0;i<N;i++){
  const p=points[of[i]]
  if(!p||p.y<1||p.y>37||p.u>12)continue
  ear.set(i,p)
 }
 const half=(i,j)=>{
  const a=ear.get(i),b=ear.get(j)
  if(!a||!b||Math.max(a.front,b.front)<.04||Math.max(a.groove,b.groove)<.02&&Math.max(a.branch,b.branch)<.16)return -1
  const key=Math.min(i,j)*N+Math.max(i,j)
  if(edges.has(key))return edges.get(key)
  const h=N+pairs.length
  pairs.push([i,j]);edges.set(key,h)
  return h
 }
 for(let t=0;t<I.length;t+=3){
  const a=I[t],b=I[t+1],c=I[t+2]
  if(!ear.has(a)&&!ear.has(b)&&!ear.has(c)){faces.push(a,b,c);continue}
  const i=half(a,b),j=half(b,c),k=half(c,a),first=faces.length
  if(i>=0&&j>=0&&k>=0)faces.push(a,i,k,i,b,j,k,j,c,i,j,k)
  else if(i>=0&&j>=0)faces.push(a,i,c,i,b,j,i,j,c)
  else if(j>=0&&k>=0)faces.push(b,j,a,j,c,k,j,k,a)
  else if(k>=0&&i>=0)faces.push(c,k,b,k,a,i,k,i,b)
  else if(i>=0)faces.push(a,i,c,i,b,c)
  else if(j>=0)faces.push(b,j,a,j,c,a)
  else if(k>=0)faces.push(c,k,b,k,a,b)
  else faces.push(a,b,c)
  for(let m=first;m<faces.length;m++)near.push(faces[m])
 }
 const more=(a,n)=>{
  const out=new a.constructor((N+pairs.length)*n)
  out.set(a)
  let t=N*n
  for(const [i,j] of pairs)for(let k=0;k<n;k++)out[t++]=(a[i*n+k]+a[j*n+k])/2
  return out
 }
 const map=new Int32Array(N+pairs.length)
 map.set(of);pairs.forEach(([i],j)=>map[N+j]=of[i])
 return {more,near,pairs,of:map,idx:new I.constructor(faces),rest:more(skin.rest,3),uv:more(skin.uv,2)}
}
SI.ears.dense=(ctx,skin)=>{
 const r=ctx.relief
 if(!ctx.earDetail||cached?.rest!==ctx.fig.rest)return
 let q=cuts.get(r.of)
 if(!q){q=cutLip(skin,r.of,cached.points.byId);cuts.set(r.of,q)}
 ctx.earCut={idx:skin.idx,rest:skin.rest};r.of=q.of
 const P=q.more(skin.p,3),N=q.more(skin.n,3)
 {
  // The scanned surface already turns under the rim. Take the
  // midpoint of a cubic with the tangent plane at each end.
  let t=skin.p.length
  for(const [a,b] of q.pairs){
   const i=a*3,j=b*3
   let x=0,y=0
   for(let d=0;d<3;d++){
    const v=P[j+d]-P[i+d]
    x+=v*N[i+d];y+=v*N[j+d]
   }
   for(let d=0;d<3;d++)P[t++]+=(y*N[j+d]-x*N[i+d])*.125
  }
 }
 // Only normals of the small patch change. Include all incident
 // triangles, and leave the normals on the seam as they were.
 const changed=new Set()
 for(let i=skin.p.length/3;i<P.length/3;i++)changed.add(i)
 for(const i of changed)N.fill(0,i*3,i*3+3)
 const I=q.near
 for(let t=0;t<I.length;t+=3){
  const a=3*I[t],b=3*I[t+1],c=3*I[t+2]
  const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2]
  for(let j=t;j<t+3;j++)if(changed.has(I[j])){
   const i=3*I[j]
   N[i]+=y*w-z*v;N[i+1]+=z*u-x*w;N[i+2]+=x*v-y*u
  }
 }
 for(const i of changed){
  const j=3*i,d=Math.hypot(N[j],N[j+1],N[j+2])||1
  N[j]/=d;N[j+1]/=d;N[j+2]/=d
 }
 Object.assign(skin,{idx:q.idx,p:P,n:N,rest:q.rest,uv:q.uv})
}
SI.ears.carve=(ctx,s,P)=>{
 const f=ctx.fig
 if(!f?.rest||f.rest.length<3e5)return
 if(cached?.rest!==f.rest)cached={rest:f.rest,points:table(f)}
 const e=ctx.spec.ears,b=ctx.spec.body?.shapes||{},H=f.head
 const forms=['l','r'].map(key=>{
  const side=e?.[key],get=(name,lo,hi)=>clamp(+(side?.[name]??e?.[name])||0,lo,hi)
  const shape=n=>clamp(b[key+'-ear-'+n]??b['ear-'+n]??0)
  const strength=clamp(1-.75*shape('lumps')-shape('gone'))
  const attachment=clamp(side?.attachment_mm??e?.attachment_mm??6*(1-shape('lobe-joined')),0,11)
  const out=clamp(side?.lobe_mm??e?.lobe_mm??4,-8,12)*.43
  return{strength,attachment,out,twist:Math.sin(get('twist_deg',-18,18)*Math.PI/360),joined:shape('lobe-joined'),lift:get('lobe_lift_mm',-5,5),swing:get('lobe_forward_mm',-7,7),height:get('ridge_mm',-2,4),tilt:Math.tan(get('ridge_deg',-28,28)*Math.PI/180),
   root:get('root_mm',-1.5,2.5),tragus:get('tragus_mm',-1,2),lower:get('antitragus_mm',-1.5,2.5),
   depth:get('bowl_mm',-2,4),middle:get('middle_mm',-5,8),roll:get('roll_mm',-1.5,2.5),branch:get('fork_mm',-2,3)}
 })
 ctx.earDetail=true
 const measured=SI.earShape?.(ctx,P,forms)
 // The broad frame already carries the position, pitch, standing
 // angle and size. Keep local requests on top of the measured form.
 for(const p of cached.points){
  const {i,s,front,outer}=p,a=forms[s>0?0:1]
  const lift=(a.height+1.04)*Math.max(p.ridge,p.branch*.55)+(a.branch+1.05)*p.branch+(a.roll+.64)*p.roll
  const bowl=a.root*p.root-(a.depth+1.93)*p.floor*p.shell+(a.tragus+1.87)*p.cap+(a.lower+.69)*p.opposite
  const lean=(p.y-14)*a.tilt*bell((p.u+3)/8,(p.y-14)/11)
  const shift=.01*a.strength*(front*(lift+bowl+lean)+outer*p.middle*a.middle)
  // Restore the local part of the lobe adjustment lost in the
  // similarity fit. The coarse head still carries the attachment.
  const pad=measured ? .007*a.strength*p.low : 0
  const lobe=measured ? .01*a.strength : 0
  const tuck=p.returning*(.81+.19*smooth(0,6,a.attachment))*(1-.65*a.joined)
  const spread=lobe*(p.pad*a.out-1.10*tuck+p.twist*a.twist-p.join*a.attachment*.10*smooth(0,-6,p.y))
  const rise=lobe*(p.turn*(.85+.48*a.attachment)+3.6*tuck-.64*p.bulb+p.release)
  const back=lobe*(p.turn*1.65+p.bulb*.7+1.5*tuck+.67*p.cap*front-.68*p.cheek)
  for(let d=0;d<3;d++)P[i+d]+=s*H.right[d]*(shift+.011*a.strength*p.join*a.joined+spread)+H.up[d]*(pad*a.lift+rise)+H.front[d]*(pad*a.swing-back)
 }
 // The soft pad curves around the end of the rim and into the
 // cheek. Remove the ledge where the scan ends across that pad.
 if(measured&&s?.idx&&SI.eyes?.net){
  const ring=s.earPad??=SI.eyes.net(s,cached.points.flatMap(p=>{
   const w=smooth(-2,-10,p.y)*smooth(-21,-17,p.y)*smooth(64,72,p.x)*smooth(20,12,p.u)*smooth(-18,-8,p.u)
   return w>.01&&p.nx*p.nx+p.ny*p.ny+p.nz*p.nz>0?[[p.i/3,w*.73]]:[]
  }))
  const weights=ring.k.map((w,i)=>w*forms[f.rest[3*ring.of[i]]>0?0:1].strength)
  SI.evenSkin(P,ring.of,ring.near,weights,16)
  if(s.head){
   // Let the skin in front of the tragus turn slowly into the
   // cheek. With a narrow jaw the last few rows of the scan would
   // otherwise step straight forward and catch the entire key light.
   const root=s.earRoot??=SI.eyes.net(s,s.head.flatMap(i=>{
    const j=3*i,x=Math.abs(f.rest[j]),y=f.rest[j+1],z=f.rest[j+2]
    if(x<.57||x>.80||z<.60||z>.82||y<6.70||y>7.38)return[]
    const w=smooth(.57,.67,x)*smooth(.80,.73,x)*smooth(6.70,6.89,y)*smooth(7.38,7.19,y)
      *smooth(.605,.655,z)*smooth(.82,.714,z)
    return w>.01?[[i,.74*w]]:[]
   }))
   const turn=root.k.map((w,i)=>w*forms[f.rest[3*root.of[i]]>0?0:1].strength)
   SI.evenSkin(P,root.of,root.near,turn,36)
  }
 }
}
/* A few features smaller than the scanned surface can hold. The
   signed offsets are forward and up on the same mm chart as the
   ear sections. Preserve the seed when a mark is set on one side. */
SI.ears.marks=ctx=>{
 const {spec}=ctx,ear=spec.ears||{},r=ctx.rnd?.('ear details')||SI.random(spec.seed||0),packed=new Float32Array(64)
 const pierced=spec.wear?.some(w=>/^extra_ear/.test(w.id))
 const old=smooth(34,80,ctx.age),crease=r()<old*.63,tilt=-27+14*r()
 const pit=pierced||ctx.age>=16&&spec.year>=1965&&r()<(ctx.female ? .41 : .07)
 const chance=[]
 if(crease)chance.push({kind:'crease',up_mm:-8,forward_mm:5,angle_deg:tilt})
 if(pit)chance.push({kind:'hole',up_mm:-10,forward_mm:4})
 for(const [side,index] of [['l',0],['r',1]]){
  const marks=ear[side]?.marks??ear.marks??chance
  if(!Array.isArray(marks))continue
  let k=index*32
  for(const a of marks.slice(0,4)){
   const kind=['crease','hole','bump','dent'].indexOf(a?.kind)
   if(kind<0)continue
   const angle=clamp(+a.angle_deg||0,-180,180)*Math.PI/180
   const mm=(key,fallback,lo,hi)=>clamp(Number.isFinite(a[key])?a[key]:fallback,lo,hi)
   packed.set([mm('forward_mm',4,-22,17),mm('up_mm',-8,-18,34),Math.cos(angle),Math.sin(angle),
    2/mm('length_mm',[7,1.8,4,5][kind],1,14),2/mm('width_mm',[1.1,.65,4,2][kind],.35,8),
    mm('depth_mm',[.42,.24,.68,.5][kind],0,1.2)*.01,kind+1],k)
   k+=8
  }
 }
 return packed
}
SI.ears.finish=`
 /* A little light has passed through the rolled rim. Small patches
    of oil catch the lamp on the crest of the antihelix.
    Coordinates in the same inclined plane as the ear sections. */
 float rim=earOn(R);
 if(rim>0.){
  float u=83.2*(R.z-.50)-55.5*(x-.80),v=(y-7.)*100.;
  vec2 p=vec2(u,v);
  float t=u+.40*(83.2*(x-.80)+55.5*(R.z-.5));
  float cup=bell((vec2(t,v)-vec2(3.,9.))/vec2(8.,7.));
  // The scan ends just inside the meatus. Its narrow opening
  // occupies only the deep, forward edge of the concha.
  float gap=R.x>0.?earOpening_.x:earOpening_.y;
  float canal=bell(vec2((t-10.56+.10*(v-5.3))/.86,(v-5.3)/1.82)/max(.08,gap));
  // The deep wall has little direct skylight. Use the distance
  // into the head as well as the position along the bowl so this
  // cannot colour the cheek or the outer face of the tragus.
  float deep=(1.-smoothstep(.684,.721,x))*smoothstep(.654,.673,x);
  float floorLight=bell(vec2((t-7.5)/6.7,(v-2.6)/6.1))*(1.-smoothstep(.714,.756,x));
  float bank=deep*bell(vec2((t-10.62+.10*(v-3.))/.60,(v-4.65)/2.46));
  float crest=bell(vec2((u+5.-.032*(v-13.)*(v-13.))/3.65,(v-13.)/12.5));
  float hollow=bell(vec2((u-2.45)/3.5,(v-24.65-.36*(u-2.45))/2.25));
  float flap=bell(vec2((t-13.25)/4.35,(v-7.6)/5.2));
  float root=bell(vec2((u-4.)/5.6,(v-12.6-.49*(u-4.))/1.85));
  float branch=bell(vec2((u-1.)/6.1,(v-20.1-.55*(u-1.))/2.65));
  float notch=bell(vec2((u-8.6)/3.3,(v-.3-.55*(u-8.6))/1.55));
  float under=bell(vec2((u-1.8)/6.7,(v-17.45-.55*(u-1.8))/1.35));
  float arc=length((p-vec2(-1.,17.))/vec2(12.,14.));
  float roll=exp(-pow(abs(arc-1.08)/.25,2.))*(1.-smoothstep(6.,12.,u));
  float lower=bell(vec2((u-4.)/4.7,(v-1.6+.12*(u-4.))/1.85));
  // The lobe is a continuation of the inferior helix. Let the
  // diffuse reflection of the soft pad meet that of the lower rim.
  float lobe=bell(vec2((u-3.1)/9.,(v+8.1)/8.6));
  float bright=.44*roll+.29*root+.39*crest+.43*branch+.16*lower*(1.-flap);
  float trough=bell(vec2((u+9.9-.034*(v-17.)*(v-17.))/1.18,(v-17.)/11.));
  float curl=bell(vec2((u-.8)/8.3,(v-27.9+.045*u*u)/1.21));
  float seam=bell(vec2((t-11.45-.055*(v+8.)*(v+8.))/1.85,(v+8.)/6.7));
  // Occlusion under the projecting cartilage falls off on the
  // exposed face of the ridge and at the edge of the opening.
  float well=bell(vec2((u+.58)/5.45,(v-8.)/8.35))*(1.-smoothstep(.76,.812,x));
  float shadow=min(.91,.19*seam+.37*trough+.095*notch+.36*under+.25*hollow+.16*curl+well*hiddenBy(.085,.061))*(1.-.65*root);
  // Light from the room dies away inside the opening. The skin
  // beyond the tragus turns inward, outside the general rim mask.
  float opening=min(1.,gap*3.)*canal*smoothstep(.64,.68,x);
  shade_+=rim*shadow*.62+opening*hiddenBy(.045,.072)+min(gap,1.)*bank*hiddenBy(.052,.014);
  // The lip of the bowl screens the upper recess. Let a little
  // indirect light reach the floor beside the opening.
  float recess=max(cup*(1.-flap),well);
  shade_+=rim*(.05*recess+.14*under+.13*trough);
  a*=1.+floorLight*vec3(.065,.057,.044)*(1.-opening);
  a*=1.+rim*lobe*vec3(.09,.07,.058);
  a*=1.-.73*opening*vec3(.91,1.,.98);
  // The free helix and soft lobe are translucent. Avoid a
  // second wash of blood colour over the thicker cartilage.
  float thin=max(roll*smoothstep(1.,16.,v),.84*lobe);
  a*=exp(rim*thin*(.72+.48*n1)*close_.y*vec3(.02,-.05,-.02));
  a*=1.+rim*(vec3(.042,.102,.119)+dark*vec3(.032,.19,.268)+thin*vec3(.010,-.028,-.008)*(1.-dark));
  a*=1.+bright*rim;
  // The skin of the hollows is thin and tight over the cartilage. Light
  // goes from wall to wall there and comes back rosy and nearly as bright
  // as from the cheek. Seen beside photographs, this is where an ear has
  // its blood: the free rim and the lobe are hardly redder than the jaw.
  float within=rim*max(max(cup,.9*floorLight),max(.8*hollow,.75*trough))*(1.-flap)*(1.-opening);
  a*=exp(within*mix(vec3(.62,.30,.36),vec3(.40,.20,.20),dark));
  float flushEar=R.x>0.?earOpening_.z:earOpening_.w;
  a*=exp(rim*flushEar*vec3(.118,-.138,-.105));
  // The sheltered floor returns diffuse light. Oil gathers in
  // patches on the exposed turns, with fine gaps between pores.
  float shelter=rim*max(cup,floorLight);
  float oil=rim*min(1.,.29*roll+.62*crest+.46*branch+.43*root+.26*lower)*(1.-flap);
  float flecks=smoothstep(.51,.78,.70*n3+.30*n2+.18*(n4-.5)+.12*tiny)*(1.-smoothstep(.006,.016,foot));
  float film=clamp(1.+.32*noseOil_.y+.18*noseOil_.z,.5,1.5);
  // The finest pits break up the normal without changing pigment.
  earRelief-=.00041*flecks*oil*texture_;
  int first=R.x>0.?0:8;
  for(int m=0;m<8;m+=2){
   vec4 place=earDetails_[first+m],size=earDetails_[first+m+1];
   if(size.w==0.)break;
   vec2 xy=(p-place.xy)*mat2(place.z,place.w,-place.w,place.z)*size.xy;
   float cut=bell(xy)*rim;
   if(size.w==1.){
    earRelief+=rim*fold(xy.y,size.z)*exp(-xy.x*xy.x);
    shade_+=cut*hiddenBy(.02/size.y,size.z);
   }else if(size.w==2.){
    earRelief-=cut*size.z;
    shade_+=cut*.78;
   }else earRelief+=cut*size.z*(size.w==3.?1.:-1.);
  }
  // Wax and oil stay in the bowl and under the fold, and shine in small
  // broken patches on every turn of the cartilage.
  float wax=rim*max(cup,.8*hollow)*(1.-flap)*(1.-opening);
  sh=mix(mix(sh*(1.-.30*shelter),(1.25+2.3*flecks)*film,.8*wax),(1.9+2.4*flecks)*film,oil)*(1.-rim*shadow*.7)*(1.-opening)*(1.-.67*flap);
  rr=mix(mix(mix(rr,.35,max(shelter,wax)),.31-.10*flecks,oil),.49,opening);}
`
SI.ears.on=(x,y,z)=>{x=Math.abs(x);return smooth(.655,.735,x)*smooth(6.76,6.88,y)*(1-smooth(7.38,7.48,y))*smooth(.20,.30,z)*(1-smooth(.58,.70,z))}
}
