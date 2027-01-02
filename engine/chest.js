/* The bare chest of a grown person (spec.bare 'chest'; SI.bareChest in compose.js says whose may be bare). What nobody needs under clothes (the form of the body itself is in figure-body.js):

     SI.chest.skin(ctx)          the skin below the neck as a mesh of its own, ctx.trunk. Its colour goes on where the face's ends (y 5.0 on the standard body); its picture is the front of the body as seen from in front, 6.6 dm wide,
                                 with the navel and the marks somebody placed there. Areolas, moles, spots and freckles: skin-base.js; hair: skin-down.js.

   skin.chestHair 0..1: how much hair grows on the chest; without the word it follows from age and seed (SI.chest.hairOf). */
{
const {clamp,mix,smooth,linear,normal}=SI,PI=Math.PI
const TRUNK=5.0/* below this the face's own colours end */,X0=-3.3,WIDE=6.6,TOP=5.3,LOW=.7/* as far as anything is seen above the cloth; what lies further down is plain skin */,N=1536,PER=N/WIDE,TALL=Math.ceil((TOP-LOW)*PER)
/* Split at the lowest point of each triangle in the standard figure. Both pieces keep the same points along the join. Keep vertices in order of first use. */
const split=SI.loop('chestPart',{R:'f32',I:'u32',top:'int',line:'num',hidden:'u8',at:'i32 room',of:'i32 raw',idx:'u32 raw',sizes:'i32 out'},(R,I,top,line,hidden,at,of,idx,sizes)=>{
 let n=0,m=0
 for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],low=Math.min(R[a*3+1],R[b*3+1],R[c*3+1])
  if(top?low<line:low>=line)continue
  if(hidden.length&&hidden[a]&&hidden[b]&&hidden[c])continue
  for(let k=0;k<3;k++){const v=I[t+k];if(!at[v]){of[n]=v;n++;at[v]=n}idx[m]=at[v]-1;m++}}
 sizes[0]=n;sizes[1]=m;return 0})
const gather=SI.loop('chestGather',{of:'i32',p:'f32',n:'f32',R:'f32',uv:'f32',P:'f32 out',N:'f32 out',rest:'f32 out',U:'f32 out'},(of,p,n,R,uv,P,N,rest,U)=>{
 for(let i=0;i<of.length;i++){const j=of[i]
  for(let k=0;k<3;k++){const a=i*3+k,b=j*3+k;P[a]=p[b];N[a]=n[b];rest[a]=R[b]}
  for(let k=0;k<2;k++)U[i*2+k]=uv[j*2+k]}return 0})
const part=(fig,top,off)=>{const{p,n,uv,rest:R,idx:I}=fig,size=R.length/3,hidden=off?new Uint8Array(size):null,sizes=new Int32Array(2)
 if(off)for(let i=0;i<size;i++)if(off(Math.abs(R[i*3]),R[i*3+1],R[i*3+2]))hidden[i]=1
 split(R,I,top,TRUNK,hidden,size,size,I.length,sizes)
 const count=sizes[0],net=split.take('of',count),idx=split.take('idx',sizes[1]),P=new Float32Array(count*3),N=new Float32Array(count*3),rest=new Float32Array(count*3),U=new Float32Array(count*2)
 gather(net,p,n,R,uv,P,N,rest,U);return{p:P,n:N,uv:U,rest,idx,net}}
// The front of the body as a sheet to draw on: what skin.js asks of an unrolled head.
const SHEET={trunk:true,uv:(x,y)=>[(x-X0)/WIDE,1-(TOP-y)/WIDE],wide:()=>1}
// The hand that draws on that sheet: r its chances, told: a list of what it sets down (marks.js).
const handOf=(x,r,px,ground,told)=>{const dot=(a,y,rad,rgb,al,soft=.5)=>{told?.push([a,y,rad,rgb,al,soft]);const[X,Y]=px(a,y),R=rad*PER,g=x.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,`rgba(${rgb},${al})`);g.addColorStop(1-soft,`rgba(${rgb},${al*.8})`);g.addColorStop(1,`rgba(${rgb},0)`);x.save();x.translate(X,Y);x.rotate(r()*3);x.scale(1+.3*r(),.7+.3*r());x.fillStyle=g;x.fillRect(-R,-R,2*R,2*R);x.restore()},line=(P,w,rgb,al)=>{x.strokeStyle=`rgba(${rgb},${al})`;x.lineWidth=w*PER;x.beginPath();P.forEach((p,i)=>{const[X,Y]=px(...p);i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke()};return{x,n:N,per:PER,px,line,dot,ground}}
/* The tone of the skin from place to place, in the same words as for the neck in face.js, so that one goes over into the other. */
const shade=SI.loop('chestShade',{R:'f32',N3:'noise',wind:'num',late:'num',ground:'num',out:'f32 out'},(R,N3,wind,late,ground,out)=>{
 const C=[1,1,1],by=(r,g,b,k)=>{if(k>0){C[0]*=1+(r-1)*k;C[1]*=1+(g-1)*k;C[2]*=1+(b-1)*k}}
 for(let o=0;o<R.length;o+=3){const x=R[o],y=R[o+1],z=R[o+2];C[0]=1;C[1]=1;C[2]=1;const n1=N3(x*3.1+9,y*3.1,z*3.1),n2=N3(x*9+3,y*9,z*9),n3=N3(x*26,y*26+5,z*26);by(1.07,1.05,1.0,(n1-.5)*.8);by(1.0,.90,.88,(n2-.45)*.55);by(.95,.93,.93,(n3-.5)*(.25+.5*wind+.4*late));by(.94,.76,.68,wind*.45);by(.97,.93,.90,.4);for(let j=0;j<3;j++)out[o+j]=C[j]/ground}
 return 0})
/* The sun sees less of the trunk than of the face: it is as pale as the neck (NECK: face.js says by(1.13,1.12,1.10), nine tenths of it for women and children), or a line runs across back, breast and upper arm where the face's colours end.
   The loop above still has the words the neck had once (ONCE); tone() puts the one in the place of the other. */
const NECK=[1.13,1.12,1.10],ONCE=[.97,.93,.90].map(v=>1+(v-1)*.4)
SI.chest={
 // The skin of the head and neck, for the step that makes the bust.
 head:(fig,off)=>{const m=part(fig,1,off),L=fig.long
  if(L){const of=m.net,b=L.bust,net=m.net=b&&new Uint32Array(of.length)/* in the net of the whole body (bare.js) */;if(b)for(let i=0;i<of.length;i++)net[i]=b[of[i]]}
  else delete m.net;return m},
 /* Coats, jackets, shirts and gowns are cut to lie on linen. Over a bare chest they are made as if a thin shirt were there, or they would dip into the shoulder beside the neck and come out again in rags. Nobody sees that shirt. */
 sewn:id=>/^chest_/.test(id)&&!/^chest_(wrap|halter|breast|top)/.test(id)||/^outer_/.test(id)&&!/^outer_(draped|mantle|natural_cape|carry_cloth|poncho|felt_cloak|shawl|cloak)/.test(id),
 lined(ctx,make){const was=ctx.solid,c=SI.aside(ctx,{solid:was.clone()}),neck=([x,y,z])=>5.42+.51*smooth(.10,.80,Math.abs(x)+Math.max(0,.55-z)*.6);SI.wearOn(c,SI.shell(ctx,q=>neck(q)-q[1],{ease:.045,smooth:14}));ctx.solid=c.solid;try{return make()}finally{if(ctx.solid===c.solid)ctx.solid=was}},
 /* What the solid of the body asks for: at the very tip of a woman's breast the base figure has a tiny fold whose normals look inwards, and as those points are the nearest of all, the air before them would count as body. They
    take the direction of the skin around them. */
 outward(p,n,R){const N=n.slice();for(const u of[1,-1]){const ring=[],tip=[];let a=[0,0,0];for(let i=0;i<R.length;i+=3){if(R[i+2]<1)continue;const e=Math.hypot(R[i]*u-.83,R[i+1]-3.82);if(e<.11)tip.push(i);else if(e<.24)ring.push(i)}for(const i of ring)for(let k=0;k<3;k++)a[k]+=n[i+k];const l=Math.hypot(...a);if(l>1e-6)for(const i of tip)for(let k=0;k<3;k++)N[i+k]=a[k]/l}return N},
 /* How much hair grows on this chest: none before eighteen, most by forty, on some men hardly any at all their lives. */
 hairOf(ctx){if(ctx.female)return 0;const h=ctx.spec.skin?.chestHair;if(h!=null)return clamp(h);const r=ctx.rnd('chest-hair')();return clamp(1.25*r-.30)*mix(.25,1,smooth(18,36,ctx.age))},
 tone(ctx,R,ground=1){const c=new Float32Array(R.length);shade(R,ctx.noise3,ctx.traits?.wind??.2,ctx.traits?.late??0,ground,c);const k=ctx.female||ctx.child?.9:1,more=NECK.map((v,j)=>(1+(v-1)*k)/ONCE[j]);for(let i=0;i<c.length;i++)c[i]*=more[i%3];return c},
 skin(ctx){const{spec}=ctx,q=ctx.traits,F=SI.figureOf(ctx,(x,y)=>y<TRUNK+.4,true),shut=F.long&&(SI.waist?.swimming(spec)||SI.waist?.closed),cut=SI.rolled(spec)&&SI.tops?.hides(spec,F.long)/* a top cut to its pattern (wear-cut.js): the skin ends well under its edge */,arms=cut||ctx.female&&SI.rolled(spec)&&((x,y)=>x<1.12&&y<4.62)/* a woman who turned up her sleeves: under the shirt there is nothing */,m=part(F.long||F,0,arms?(x,y,z)=>arms(x,y,z)||!!shut&&shut(x,y,z):shut/* there is no skin where the cloth between the legs lies (wear-waist.js): whatever happens to the cloth, nothing is seen */),R=m.rest,n=R.length/3,G=q?.ground??1,c=this.tone(ctx,R,G),uv=new Float32Array(n*2)
  for(let i=0;i<n;i++){uv[i*2]=clamp((R[i*3]-X0)/WIDE,.001,.999);uv[i*2+1]=clamp(1-(TOP-R[i*3+1])/(TALL/PER),.001,.999)}
  const s=ctx.skin.mat;m.c=c;m.uv=uv;m.limb=!!F.long/* the arms go on to the wrist: pose.js */;if(!F.long)delete m.net;m.mat={kind:'skin',col:linear(spec.skin?.col||'#d8a98e'),shine:s.shine,rough:s.rough,id:1,map:ctx.trunkMap||(SI.sketch||!q?null:this.paint(ctx,q)),tile:[1,1]};return ctx.trunk=m},
 /* ---- The picture of the skin: only darker or, for what is laid on it, any colour. ---- */
 paint(ctx,q){const{spec}=ctx,G=q.ground,base=linear(spec.skin?.col||'#d8a98e'),c=new OffscreenCanvas(N,TALL),x=c.getContext('2d',{willReadFrequently:true}),g8=Math.round(255*SI.toSRGB(G)),r=ctx.rnd('chest'),px=(a,y)=>[(a-X0)*PER,(TOP-y)*PER],css=(rgb,a)=>`rgba(${rgb.map(v=>Math.round(255*SI.toSRGB(clamp(v)))).join()},${a})`,ink=(col,a)=>css(col.map((v,i)=>G*v/base[i]),a),dark=smooth(.30,.05,base[1]);x.fillStyle=`rgb(${g8},${g8},${g8})`;x.fillRect(0,0,N,TALL);x.lineCap='round'
  const{dot,line}=handOf(x,r,px,G)
  x.globalCompositeOperation='multiply'
  const tone=[mix(.86,.72,dark),mix(.68,.66,dark),mix(.64,.66,dark)]
  /* The navel lies in its own shade; skin that is stretched over a belly or bent under a breast keeps a darker line there. */
  {const w=clamp(spec.body?.weight??.5,0,1.3),fat=clamp((w-.55)*1.5+.35*smooth(45,82,ctx.age)),T=tone.map(v=>Math.round(255*SI.toSRGB(v*mix(.80,.66,dark)))).join(),a=.11*fat+.055;for(let i=0;i<9;i++){const t=i/4-1;dot(t*a*.62,1.895-.022*fat*(1-t*t),mix(.052,.036,fat)*(1-.35*t*t),T,.42,.75)}}
  x.globalCompositeOperation='multiply';SI.skinwork?.over(ctx,SHEET,q,{x,n:N,per:PER,px,line,dot,ground:G});c.marks={s:SHEET,q,chosen:[],size:N,tall:TALL,x0:X0,wide:WIDE,top:TOP,deep:TALL/PER,kit:(x,told)=>handOf(x,ctx.rnd('chest again'),px,G,told)};return c},
 /* The few lines a hand draws on a chest where a face would get its features: collar bones, the edge of the chest muscle, the breast bone, nipples, and where the arm lies on the trunk. For media that hold a form by lines, not by shade.
    B: the drawn pictures of the sitter. Returns [{p:[x,y,..] in pixels, w 0..1 how heavy, name}], only what can be seen; nothing for a chest that is covered. */
 lines(B){const ctx=B.ctx;if(!ctx?.trunk)return[];if(B.chestLines)return B.chestLines;const{w,h,rest:R,kind,mask}=B,K=B.KIND.skin,C=.05,GW=112,GH=100,Y0=.75/* down to the cloth at the waist */,X=new Float32Array(GW*GH),Y=new Float32Array(GW*GH),T=new Uint16Array(GW*GH),veil=B.veil,arms=[[],[]],b=ctx.spec.body||{},her=ctx.female,m=clamp(b.muscle??.5)*(her?.6:1),fat=clamp(b.weight??.5),out=[]
  for(let y=0;y<h;y++)for(let x=1,i=y*w+1;x<w;x++,i++){if(kind[i]!==K||mask[i]<.5)continue;const o=i*3,b=R[o+1];if(b>5.75||b<Y0-.05)continue;if(veil&&veil[i]>.55)continue;const a=R[o],g=Math.floor((a+2.8)/C),j=Math.floor((b-Y0)/C);if(g>=0&&g<GW&&j>=0&&j<GH&&T[j*GW+g]<60000){const q=j*GW+g;X[q]+=x;Y[q]+=y;T[q]++}
   if(b<5.0&&kind[i-1]===K&&mask[i-1]>.5&&Math.hypot(R[o]-R[o-3],b-R[o-2])>.30){const e=a+R[o-3]>0?1:0,L=arms[e];if(L.length&&L[L.length-1]===y)L[L.length-2]=x;else L.push(x,y)}}
  const at=(x,y)=>{const g=Math.floor((x+2.8)/C),j=Math.floor((y-Y0)/C);let a=0,b=0,n=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const q=(j+v)*GW+g+u;if(g+u<0||g+u>=GW||j+v<0||j+v>=GH||!T[q])continue;const k=(u||v?1:3)/T[q];a+=X[q]*k;b+=Y[q]*k;n+=u||v?1:3}return n>=7?[a/n,b/n]:null},even=(P,k=5)=>{for(let t=0;t<k;t++){const Q=P.slice();for(let i=2;i<P.length-2;i++)P[i]=(Q[i-2]+2*Q[i]+Q[i+2])/4}return P}
  const draw=(name,L,w,n=30)=>{const f=SI.curve(L);let run=[];const put=()=>{if(run.length>=10)out.push({name,w,p:even(run)});run=[]};for(let i=0;i<=n;i++){const q=at(...f(i/n));if(q)run.push(q[0],q[1]);else put()}put()}
  for(const e of[1,-1]){const s=L=>L.map(([x,y])=>[x*e,y]);draw('bone',s([[.22,5.29],[.52,5.345],[.82,5.395],[1.12,5.50]]),.62-.25*fat);if(her)draw('fold',s([[.44,3.52],[.70,3.38],[.98,3.42],[1.22,3.66]]),.62);else draw('fold',s([[.26,3.56],[.46,3.43],[.72,3.38],[1.00,3.46],[1.22,3.74]]),clamp(.38+.4*m+.35*Math.max(0,fat-.5),.4,.85));draw('nipple',s([[.72,3.80],[.76,3.745],[.82,3.735],[.88,3.78]]),.55,12)}
  if(!her)draw('middle',[[0,4.75],[.01,4.4],[0,4.0],[.01,3.62]],.22+.25*m*(1-.5*fat));
  if(ctx.trunk.limb){/* the belly: its middle line, the navel, and the line from the hip bone inwards */draw('navel',[[-.10,1.96],[-.04,1.85],[.04,1.85],[.10,1.95]],.55,14);if(!her&&fat<.75)draw('belly',[[.01,3.1],[0,2.7],[.01,2.35],[0,2.12]],.14+.22*m*(1-fat));for(const e of[1,-1])draw('hip',[[1.30*e,1.62],[1.08*e,1.24],[.84*e,.96]],.22+.25*m)}
  for(const L of arms){let run=[];const put=()=>{if(run.length>=h*.05)out.push({name:'arm',w:1,p:even(run,14).filter((v,i)=>(i>>1)%3===0)});run=[]};for(let i=0;i<L.length;i+=2){const n=run.length;if(n&&(L[i+1]-run[n-1]>5||Math.abs(L[i]-run[n-2])>7+2*(L[i+1]-run[n-1])))put();run.push(L[i],L[i+1])}put()}
  return B.chestLines=out}
}
}
