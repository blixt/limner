/* Hair on the body, one by one: chest and belly line, forearms, backs of hands and fingers, shins. It is sown on the standard body, once for each sitter: every hair has its root on a triangle and lies the way hair lies at that
   place (streams of the chest to the breast bone, of the forearm to the side of the little finger, of the shin outwards and down). It stands on the finished sitter, after pose and folds, out of the skin that is there.
   Tight hair grows in small tufts, and each lies close in an open ring. Nobody else hears of any of it: the sitter that is kept (B.built) has none.

     SI.dermis.hair(b) -> [strands]     for the studio and the live view; the same list as long as it is the same sitter         SI.dermis.hairOf(ctx) -> 0..1     how much grows on him beside the chest (SI.chest.hairOf)

   skin.chestHair 0..1 the chest, skin.bodyHair 0..1 all the rest; without the words both follow from age, sex and seed. A woman has light down on her forearms (at the end of the slider the hair of a man), a child none that is seen.
   The colour is drawn into the skin (mat.lies, scene.js: drawHair; how much gloss such a hair adds): place, direction and material of a pixel stay those of the skin under it, so that no craft takes a hair on an arm for the hair of a
   head. Crafts that count tones get the chest alone. */
{
const{clamp,mix,smooth,linear,normal}=SI,PI2=Math.PI*2
const hairOf=ctx=>{const v=ctx.spec.skin?.bodyHair,age=ctx.age??30,r=ctx.rnd('body-hair')(),her=!!ctx.female;if(v!=null)return clamp(v)*smooth(9,13,age);return her?.16*(.5+r)*smooth(12,20,age):(.30+.55*r)*smooth(13,27,age)*mix(1,.72,smooth(58,86,age))}
/* Sown over a mesh. field(i): how many in a square dm at point i, and a triangle gets as many as its size on the standard body says; way(place): where they lie; look(place): length and width, how far it stands up, how far beside the
   way it goes and how it bends, its colour. tuft: so many share a root. -> for each hair its triangle, where in it, its way as shares of two sides, and the rest */
const NUM=12,sow=(I,R,field,most,rnd,way,look,tuft=1)=>{const n=R.length/3,F=new Float32Array(n);let any=0;for(let i=0;i<n;i++){const f=field(i);if(f>0){F[i]=f;any++}}if(!any)return null
 const T=[],W=[];let sum=0;for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],f=F[a]+F[b]+F[c];if(!f)continue;const i=a*3,j=b*3,k=c*3,ux=R[j]-R[i],uy=R[j+1]-R[i+1],uz=R[j+2]-R[i+2],vx=R[k]-R[i],vy=R[k+1]-R[i+1],vz=R[k+2]-R[i+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,s=Math.sqrt(x*x+y*y+z*z)*f/6;if(!(s>0))continue;sum+=s;T.push(t);W.push(sum)}
 const count=Math.min(most,Math.round(sum));if(!count)return null;const root=new Uint32Array(count),A=new Float32Array(count*NUM),C=new Float32Array(count*4);let at=0,made=0,t=0,u=0,v=0,e=0,f=0,L=1,r=null,here=false
 for(let q=0;q<count;q++){const first=q%tuft===0;if(first){here=false;const g=(q+tuft*rnd())/count*sum;while(at<W.length-1&&W[at]<g)at++;u=rnd();v=rnd();if(u+v>1){u=1-u;v=1-v}t=T[at];const w=1-u-v,a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;r=[R[a]*w+R[b]*u+R[c]*v,R[a+1]*w+R[b+1]*u+R[c+1]*v,R[a+2]*w+R[b+2]*u+R[c+2]*v];const l=way(r)
   const ux=R[b]-R[a],uy=R[b+1]-R[a+1],uz=R[b+2]-R[a+2],vx=R[c]-R[a],vy=R[c+1]-R[a+1],vz=R[c+2]-R[a+2],uu=ux*ux+uy*uy+uz*uz,vv=vx*vx+vy*vy+vz*vz,uv=ux*vx+uy*vy+uz*vz,du=ux*l[0]+uy*l[1]+uz*l[2],dv=vx*l[0]+vy*l[1]+vz*l[2],D=uu*vv-uv*uv;if(D<1e-14)continue;e=(du*vv-dv*uv)/D;f=(dv*uu-du*uv)/D;L=Math.sqrt(l[0]*l[0]+l[1]*l[1]+l[2]*l[2]);here=true}
  if(!here)continue;const h=look(r),o=made*NUM;root[made]=t;A[o]=u;A[o+1]=v;A[o+2]=e;A[o+3]=f;A[o+4]=h.long;A[o+5]=h.wide;A[o+6]=h.up;A[o+7]=h.off;A[o+8]=h.bend;A[o+9]=L;if(!first){A[o+10]=.016*normal(rnd);A[o+11]=.016*normal(rnd)}C.set(h.col,made*4);C[made*4+3]=.10;made++}
 return made?{n:made,root,A,C}:null}
/* and stood on the sitter as he is. K points a hair; coiled: it curls tighter towards its end; least: what lies lower is below the edge of the picture */
const stand=(m,S,K,coiled,least)=>{if(!S)return null;const I=m.idx,p=m.p,N=m.n||SI.meshNormals(m),{n,root,A,C}=S,P=new Float32Array(n*K*4),col=new Float32Array(n*4),turnOf=Array.from({length:K},(_,i)=>coiled?(.25+1.5*i/(K-1))/(K-1):1/(K-1)),upOf=Array.from({length:K},(_,i)=>{const f=i/(K-1);return f*(1-.45*f)}),wideOf=Array.from({length:K},(_,i)=>{const f=i/(K-1);return i===K-1?.3:1-.45*f*f});let made=0
 for(let q=0;q<n;q++){const o=q*NUM,t=root[q],a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,u=A[o],v=A[o+1],w=1-u-v;let y=p[a+1]*w+p[b+1]*u+p[c+1]*v;if(y<least)continue;let x=p[a]*w+p[b]*u+p[c]*v,z=p[a+2]*w+p[b+2]*u+p[c+2]*v;const e=A[o+2],f=A[o+3];let dx=e*(p[b]-p[a])+f*(p[c]-p[a]),dy=e*(p[b+1]-p[a+1])+f*(p[c+1]-p[a+1]),dz=e*(p[b+2]-p[a+2])+f*(p[c+2]-p[a+2]);const s=Math.sqrt(dx*dx+dy*dy+dz*dz);if(!(s>1e-4))continue;dx/=s;dy/=s;dz/=s
  let nx=N[a]*w+N[b]*u+N[c]*v,ny=N[a+1]*w+N[b+1]*u+N[c+1]*v,nz=N[a+2]*w+N[b+2]*u+N[c+2]*v;const nl=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=nl;ny/=nl;nz/=nl
  const ex=ny*dz-nz*dy,ey=nz*dx-nx*dz,ez=nx*dy-ny*dx,L=A[o+4]*clamp(s/A[o+9],.5,1.4),step=L/(K-1),bend=A[o+8],lift=L*A[o+6],wide=A[o+5],ox=A[o+10],oy=A[o+11];let turn=A[o+7];x+=dx*ox+ex*oy;y+=dy*ox+ey*oy;z+=dz*ox+ez*oy
  for(let i=0,k=made*K*4;i<K;i++,k+=4){const up=.0012+lift*upOf[i],c1=Math.cos(turn)*step,s1=Math.sin(turn)*step;P[k]=x+nx*up;P[k+1]=y+ny*up;P[k+2]=z+nz*up;P[k+3]=wide*wideOf[i];x+=dx*c1+ex*s1;y+=dy*c1+ey*s1;z+=dz*c1+ez*s1;turn+=bend*turnOf[i]*(1+.55*Math.sin(i*1.9+4*A[o+7]))}
  for(let k=0;k<4;k++)col[made*4+k]=C[q*4+k];made++}
 return made?{P:made<n?P.slice(0,made*K*4):P,col:made<n?col.slice(0,made*4):col,K,shadow:false,growth:'skin'}:null}
let backs;const handBack=()=>backs??=(()=>{const h=SI.hand.load(),N=SI.meshNormals({p:h.shape[0],idx:h.idx});return Float32Array.from({length:h.n},(_,i)=>smooth(.30,.70,N[i*3+2]))})()
const made=new WeakMap(),seeds=new WeakMap()
const grow=(b,only)=>{const ctx=b.ctx,spec=ctx?.spec;if(!spec)return[];const bib=!ctx.female&&ctx.age>=18&&spec.skin?.chestHair>0&&spec.wear?.some(w=>w.id==='chest_tshirt'&&w.neck==='V')?clamp(+spec.skin.chestHair):0
 const all=!only,v=all?hairOf(ctx):0,c=ctx.trunk&&SI.bareChest?.(spec)&&!ctx.female?SI.chest.hairOf(ctx):0;if(v<.02&&c<.02&&!bib)return[];
 const q=ctx.traits||{},her=!!ctx.female,late=q.late??0,base=q.beardCol||linear(spec.hair?.col||'#4a3728'),head=linear(spec.hair?.col||'#4a3728'),grey=linear('#c2bcb0'),coil=clamp(spec.hair?.coil||0),skin=linear(spec.skin?.col||'#d8a98e'),light=.3*head[0]+.6*head[1]+.1*head[2],dark=SI.dermis.dark(spec),out=[]
 /* the body goes grey ten to fifteen years after head and beard; a white hair is clear, and takes the tone of the skin under it */const gr=clamp(1.15*((spec.hair?.grey||0)-.24))*.82+.18*late*smooth(.3,.8,spec.hair?.grey||0)
 /* k: how near her hair comes to a man's */const like=her?smooth(.35,1,v):1,pale=mix(.45,mix(.05,.22,smooth(.02,.2,light)),like),lies=mix(.03,.30,dark)
 const mat=coiled=>({kind:'skin',id:1,lies,hair:{vary:.1,...(coiled>.35?{segs:24}:{})}}),least=b.camera?b.camera.at[1]-b.camera.tall/2-.3:-1e9,wide=mix(.16,.62,c),ring=(spec.skin?.areolaSize||0)*.045+.135
 /* sown once: the roots of a sitter do not ask how he stands, and his place on the standard body (m.rest) is the same array in every pose. sign: all they hang on */
 const sign=[ctx.rnd('down')(),v,c,bib,her,coil,gr,like,pale,dark,ring,...base,...skin].join();const bed=(name,m,R,coiled,make)=>{let beds=seeds.get(m.rest);if(!beds)seeds.set(m.rest,beds=new Map());const was=beds.get(name);let S=was&&was.sign===sign&&was.I===m.idx?was.S:undefined;if(S===undefined){const rnd=ctx.rnd('down '+name),colour=(k,fade)=>{const w=rnd()<k,s=.75+.55*rnd();return(w?grey:base).map((x,i)=>mix(x*(w?1:s),skin[i]*.9,w?mix(.25,.66,dark):fade))},curl=L=>(rnd()<.5?-1:1)*L/(mix(.010,.028,rnd())*mix(2.8,1,coiled));const[field,most,way,look]=make(rnd,colour,curl);S=sow(m.idx,R,field,most,rnd,way,look,coiled>.6?4:1);beds.set(name,{sign,I:m.idx,S})}const s=stand(m,S,coiled>.35?13:5,coiled>.35,least);if(s){s.mat=mat(coiled);out.push(s)}}
 for(const m of b.meshes){if(m.mat?.kind!=='skin'||!m.rest||m.p.length<900)continue;
  if(m.hand){if(!all||v<.05)continue;const h=SI.hand.load();if(m.rest.length!==h.n*3)continue;const S=h.shape[0],k=v*mix(.15,mix(1,1.5,v),like);bed('hand '+m.hand,m,S,0,(rnd,colour)=>{const back=handBack();return[i=>{const x=S[i*3],y=S[i*3+1];if(!back[i]||x>.40)return 0;const f=smooth(-.75,-.35,y)*smooth(.86,.55,y)*mix(.18,1,smooth(.25,-.42,x))+.85*smooth(1.0+.3*Math.min(0,x+.25),1.07+.3*Math.min(0,x+.25),y)*smooth(1.27+.5*Math.min(0,x+.25),1.18+.5*Math.min(0,x+.25),y);return f>.02?back[i]*f*560*k:0},1500,r=>r[1]>.93?[-.25,.95,0]:[-.60,.75,0],r=>({long:(r[1]>.93?.055:.085)*(.6+.8*rnd())*mix(.7,1.1,v),wide:mix(.00012,mix(.00022,.00032,v),like),up:.20,off:.7*(rnd()-.5),bend:.9*(rnd()-.3),col:colour(gr*.6,pale+.1)})]});continue}
  if(m.p.length<3000||m.rest.length!==m.p.length)continue;const R=m.rest;let low=9;for(let i=1;i<R.length;i+=30)if(R[i]<low)low=R[i];// A tuft can reach the pit of the neck above the shirt. Sow on
  // the exposed skin so the binding covers its lower ends.
  if(bib&&low<5.68)bed('sternum '+m.p.length,m,R,coil,(rnd,colour,curl)=>[
   i=>{
    const j=i*3,x=R[j],y=R[j+1]
    if(R[j+2]<.47||Math.abs(x)>.56||y>5.7||y<4.6)return 0
    const width=mix(.13,.33,bib)*mix(1,.58,smooth(4.85,5.55,y))
    return 1900*bib*Math.exp(-((x/width)**2))*smooth(5.43+.23*bib,4.87,y)*smooth(4.60,4.83,y)
   },650,r=>[-r[0]*2,-1,0],()=>{
    const L=mix(.07,.22,rnd())*mix(.7,1.12,bib)
    return{long:L,wide:.00042+.00018*rnd(),up:.085,off:2.1*(rnd()-.5),bend:coil>.35?curl(L):(rnd()-.5)*5,col:colour(gr,.08)}
   }])
  if(low>4.95)continue
  if(c>.02)bed('chest '+m.p.length,m,R,coil,(rnd,colour,curl)=>[i=>{const x=R[i*3],y=R[i*3+1],z=R[i*3+2],a=Math.abs(x);if(z<.55||y>4.95||y<1.25||a>1.45)return 0;const mid=Math.exp(-((x/(wide*.95))**2)-((y-4.22)/(y>4.22?.36+.18*c:.60))**2),side=Math.exp(-(((a-.66)/(wide*.80))**2)-((y-3.92)/(.26+.26*c))**2),line=.8*Math.exp(-((x/(.07+.10*c))**2))*smooth(1.2,1.6,y)*smooth(3.9,3.4,y)*smooth(.06,.35,c),round=smooth(ring*.8,ring*1.15,Math.hypot(a-.80,y-3.80));const f=Math.max(mid,.95*side,line)*round*smooth(4.98,4.55,y);return f>.015?f*mix(500,1500,c)*Math.min(1,c*4)*mix(1,1.5,coil):0},9000,
   r=>{const x=r[0],e=x<0?-1:1,a=Math.abs(x);return r[1]>3.3?[-e*(.15+.75*smooth(.05,.9,a)),-.85+.35*smooth(4.3,4.9,r[1]),0]:[-e*.95*smooth(.02,.25,a),-.75,0]},r=>{const L=mix(.13,.33,rnd())*mix(.75,1.15,c)*mix(1,.66,coil)*(r[1]<3.3?.75:1);return{long:L,wide:(.00036+.00016*rnd())*mix(1,1.15,coil),up:mix(.16,.05,coil),off:coil>.35?PI2*rnd():1.1*(rnd()-.5),bend:coil>.35?curl(L):(rnd()<.5?-1:1)*mix(.6,2.4,rnd()*rnd()),col:colour(gr,pale*.6)}}])
  if(v>.02&&all){const cr=coil*.8,far=mix(260,1250,v**1.35);
   bed('arms '+m.p.length,m,R,cr,(rnd,colour,curl)=>[i=>{const x=Math.abs(R[i*3]),y=R[i*3+1];if(x<1.7||y<1.95)return 0;const o=((x-3.05)*.64+(y-3.55)*.77)/.42,f=smooth(2.95,3.45,x),u=.13*smooth(1.7,2.2,x)*(1-f);return(f*mix(.10,1,smooth(-.35,.35,o))+u*smooth(-.2,.6,o)*smooth(.25,.7,v))*smooth(4.75,4.25,x)*far*mix(.55,1,like)*Math.min(1,v*4)},9000,
    r=>{const e=r[0]<0?-1:1,f=smooth(2.7,3.2,Math.abs(r[0]));return f>.5?[e*.72,-.60,-.07]:[e*.55,-.80,-.30]},r=>{const L=mix(.075,mix(.10,.185,v),like)*(.55+.75*rnd());return{long:L,wide:mix(.00013,mix(.00022,.00036,v)+.00008*rnd(),like),up:mix(.17,.06,cr),off:cr>.35?.6*PI2*(rnd()-.5):.75*(rnd()-.5),bend:cr>.35?curl(L):1.3*(rnd()-.35),col:colour(gr*.5,pale+mix(.15,.05,like))}}])
   if(low<-1.5&&like>0){let seen=false;for(let i=0;i<R.length&&!seen;i+=3)seen=R[i+1]<-.5&&m.p[i+1]>least;if(seen)bed('legs '+m.p.length,m,R,cr,(rnd,colour,curl)=>[i=>{const y=R[i*3+1];if(y>-.5||y<-6||Math.abs(R[i*3])>2.3)return 0;return(smooth(-2.9,-3.5,y)*smooth(-6,-5.3,y)+.35*smooth(-.5,-1.4,y)*smooth(-2.9,-2.3,y))*mix(200,800,v)*like},7000,r=>[(r[0]<0?-1:1)*.35,-.93,.05],r=>{const L=mix(.12,.20,v)*(.55+.75*rnd());return{long:L,wide:.00028+.0001*rnd(),up:mix(.18,.06,cr),off:.7*(rnd()-.5),bend:cr>.35?curl(L):1.0*(rnd()-.4),col:colour(gr*.3,pale)}}])}}}
 return out}
/* The few longer vellus hairs that stand clear of the cheek and
   neck against a bright background. The photograph resolves them
   as separate fibres, so they need their own depth and coverage. */
const fuzz=new WeakMap()
SI.dermis.faceDown=b=>{
 const {ctx,meshes}=b,spec=ctx.spec,k=spec.skin||{}
 const v=clamp(k.faceDown??.5)*smooth(9,18,ctx.age??spec.age??30)
 if(!v||SI.lightOf?.(spec).hide)return []
 const was=fuzz.get(meshes)
 if(was?.spec===spec)return was.list
 const list=[],rnd=ctx.rnd('vellus'),base=linear(k.col||'#d8a98e')
 for(const m of meshes){
  const R=m.rest
  if(!R||m.mat?.kind!=='skin'||m.hand||R.length!==m.p.length||R.length<3000)continue
  let top=0
  for(let i=1;i<R.length;i+=48)top=Math.max(top,R[i])
  if(top<5.5)continue
  const S=sow(m.idx,R,i=>{
   const y=R[3*i+1],x=Math.abs(R[3*i]),z=R[3*i+2]
   if(y<5.45||y>7.23||z<-.06||x<.25||x>.78)return 0
   const jaw=smooth(6.10,6.45,y),side=smooth(.27+.06*jaw,.39+.11*jaw,x)
   return 1140*v*side*smooth(5.45,5.75,y)*smooth(7.23,7,y)*smooth(-.06,.3,z)
  },3500,rnd,r=>[Math.sign(r[0])*.13,-.94,.27],()=>{
   // Only a small fraction of a translucent shaft hides the
   // skin underneath. Its effective width is diameter times
   // opacity, so the lens can still pick it up at the silhouette.
   const q=rnd(),s=.46+.22*rnd()
   return {long:.009+.023*q*q,wide:.085*(.00013+.000072*rnd()),up:.43+.42*rnd(),
    off:.9*(rnd()-.5),bend:1.55*(rnd()-.45),col:base.map(c=>s*c)}
  })
  const hair=stand(m,S,4,false,-Infinity)
  if(hair){hair.mat={kind:'hair',id:3,hair:{vellus:true,polish:0}};list.push(hair)}
 }
 fuzz.set(meshes,{spec,list})
 return list
}
SI.dermis.hairOf=hairOf
SI.dermis.hair=b=>{const spec=b?.ctx?.spec;if(!spec)return[];const only=!SI.dermis.on(spec.medium?.id),was=made.get(b.meshes);if(was&&was.spec===spec&&was.only===only)return was.list;const list=grow(b,only);made.set(b.meshes,{spec,only,list});return list}
}
