/* What every skin has when one comes near: colour in it (pigment and blood, each with its own places), pores and the net of fine lines, light that goes in and comes out again, two kinds of gloss, moles, spots, veins, and the skin
   of the areolas. All of it is laid on while the sitter is drawn, on his place on the standard body: nothing is kept for him, and his mean colour stays spec.skin.col. Numbers and sources: docs/SKIN.md. Hairs: skin-down.js.

     SI.dermis.of(ctx, light, b) -> what this skin is like, for the studio (light.derm) and the live view; b the sitter as he stands            SI.dermis.fine(medium) 0 | 1: does this craft want it?

   Crafts that count tones or keep to flat colours (prints, mosaics, vases ..) get fine 0: the plain skin as it always was, or a pore would be a line to them and a mole a shadow. Far away nothing of it is left by itself:
   the relief lies in tiles with smaller and smaller copies, and in the smallest it is level.

   skin {pores 0..1 (.5 as people have them), nevi 0..1 beauty marks and moles (.5), spots 0..1 spots of age, vessels 0..1 veins that shine through, sun 0..1 where cloth ends a paler skin begins, blood 0..1 (.5) at knuckles,
         elbows, ears and nose, areolaTone -1..1, areolaSize -1..1 only where the chest is bare}      What is not said follows from age, sex, skin, weather and seed.

   Lengths are dm on the standard body, as everywhere. Places on the hand are told in its own frame (x to the thumb, y along it, z out of its back); HAND turns them into places on the body, so that the wrist has no seam. */
{
const{clamp,mix,smooth,linear,normal}=SI
SI.shade??={}
/* Who paints with averages gains from it; everybody else keeps the plain skin. */
const NEAR=new Set(['','oil','panel','miniature','encaustic','fresco','pastel','chalks','charcoal','crayon','pencil','redchalk','gouache','wash','camera','phone'])
const fine=id=>+NEAR.has(id||'')
/* OPTICS: how the logarithm of red, green and blue falls when a skin gets one step more of pigment or of blood, on the fairest and on the darkest skin: tools/skin-optics.cjs, held against the measured Lab of Xiao et al. 2017. */
const OPTICS={mel:[[.62,1.12,1.70],[.85,1.07,1.20]],blood:[[.22,1.32,1.15],[.60,1.40,1.30]]}
/* Moles on a whole body by age (MacKie 1985 and others) */
const MOLES=[[0,0],[2,.5],[10,6],[15,14],[20,22],[30,27],[45,20],[60,12],[80,6],[120,3]]
const along=(T,x)=>{for(let i=1;i<T.length;i++)if(x<=T[i][0])return mix(T[i-1][1],T[i][1],(x-T[i-1][0])/(T[i][0]-T[i-1][0]));return T.at(-1)[1]}
const darkOf=spec=>{const c=linear(spec.skin?.col||'#d8a98e');return smooth(.30,.05,.2126*c[0]+.7152*c[1]+.0722*c[2])}
/* a slider that stands in the middle for what is usual: none at 0, `top` times as much at 1 */
const dial=(v,top)=>v==null?1:v<=.5?v*2:mix(1,top,(v-.5)*2)
const known=new WeakMap()
/* How much higher than wide the skin of the chest is drawn out against the standard body: a broad or an old chest must not turn clouds into stripes. */
const drawn=m=>{const p=m?.p,R=m?.rest;if(!p||!R||R.length!==p.length)return 1;let n=0,x0=0,y0=0;const q=[0,0,0],L=[];for(let i=0;i<R.length;i+=3){const x=Math.abs(R[i]),y=R[i+1];if(R[i]>0&&R[i+2]>.5&&Math.hypot(x-.80,y-3.80)<.30){L.push(i);x0+=x;y0+=y;for(let k=0;k<3;k++)q[k]+=p[i+k];n++}}if(n<12)return 1;x0/=n;y0/=n
 let a=0,b=0,c=0;const U=[0,0,0],V=[0,0,0];for(const i of L){const x=R[i]-x0,y=R[i+1]-y0;a+=x*x;b+=x*y;c+=y*y;for(let k=0;k<3;k++){const d=p[i+k]-q[k]/n;U[k]+=x*d;V[k]+=y*d}}const D=a*c-b*b;if(!(D>1e-9))return 1;const u=U.map((v,k)=>(c*v-b*V[k])/D),v=V.map((w,k)=>(a*w-b*U[k])/D),dot=(s,t)=>s[0]*t[0]+s[1]*t[1]+s[2]*t[2]
 return clamp(Math.sqrt(clamp(dot(v,v),.25,2.4)/clamp(dot(u,u),.4,2.4)),.45,1.4)}
/* Where the nipples of this sitter are, as he stands: from there the areola is measured out in true millimetres. A sagging chest folds just below, and a place on the standard body would be drawn out there into a tail. */
const places=new WeakMap(),FAR=[99,99,99]
const nipples=b=>{for(const m of b?.meshes||[]){if(m.mat?.kind!=='skin'||m.hand||!m.rest||m.rest.length!==m.p.length)continue;let at=places.get(m.p);if(!at){at=[1,-1].map(e=>{const R=m.rest,I=m.idx,x=.80*e,y=3.80;let best=null,bz=.4;for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;if(R[a+2]<.4||Math.abs(R[a]-x)>.3||Math.abs(R[a+1]-y)>.3)continue;const ux=R[b]-R[a],uy=R[b+1]-R[a+1],vx=R[c]-R[a],vy=R[c+1]-R[a+1],d=ux*vy-vx*uy;if(!d)continue;const u=((x-R[a])*vy-vx*(y-R[a+1]))/d,v=(ux*(y-R[a+1])-(x-R[a])*uy)/d;if(u<-.001||v<-.001||u+v>1.001)continue;const z=R[a+2]*(1-u-v)+R[b+2]*u+R[c+2]*v;if(z>bz){bz=z;best=[0,1,2].map(k=>m.p[a+k]*(1-u-v)+m.p[b+k]*u+m.p[c+k]*v)}}return best});places.set(m.p,at)}if(at[0]||at[1])return at.map(q=>q||FAR)}return[FAR,FAR]}
/* b: the sitter as he stands, for what is measured on him */
const of=(ctx,light={},b)=>{const d=like(ctx,light);if(b&&d.box[20]>0){const[l,r]=nipples(b);d.box.set(l,32);d.box.set(r,36)}return d}
const like=(ctx,light)=>{const spec=ctx.spec,k=spec.skin||{},at=known.get(ctx);if(at&&at.spec===spec&&at.hide===!!light.hide)return at.derm
 const age=ctx.age??spec.age??30,her=!!ctx.female,q=ctx.traits||{},dark=darkOf(spec),fair=1-dark,on=fine(spec.medium?.id),wind=q.wind??.2,late=smooth(48,84,age),grown=smooth(9,19,age),r=ctx.rnd('dermis'),bare=!!(ctx.trunk&&SI.bareChest?.(spec))
 const chance=Math.exp(.55*normal(r)),reds=Math.exp(.5*normal(r)),born=her?smooth(22,44,age)*(r()<.7?1:.2):0,round=.92+.18*r(),fat=clamp((spec.body?.weight??.5)-.5,-.4,.8)
 const pores=dial(k.pores,2.4)*mix(.22,1,grown)*(1+.25*smooth(35,70,age))*(her?.94:1.05),net=mix(.30,mix(.75,1.55,smooth(28,82,age)),grown)*mix(1,1.15,wind)
 const nevi=k.nevi==null?along(MOLES,age)*mix(1,.22,dark)*chance*(her?1.1:1):(q=>q<=.5?q*2*Math.max(4,along(MOLES,age)):mix(Math.max(6,along(MOLES,age)),130,((q-.5)*2)**1.5))(k.nevi)
 const spots=(k.spots??(q.spots??0)*mix(1,.35,dark)),freckles=q.freckles??k.freckles??0,cherry=smooth(28,75,age)*reds*mix(1,.4,dark)*dial(k.nevi,1.6)
 const vessels=k.vessels??clamp(fair*(.16+.10*r()+.42*smooth(55,85,age)+.12*smooth(.45,.1,spec.body?.weight??.5)+.06*(1-grown))),sun=k.sun??(bare?0:.30*smooth(.3,.9,wind)*grown),blood=k.blood==null?0:(k.blood-.5)*(k.blood<.5?1.2:2)/* without any a skin looks green */
 const M=OPTICS.mel[0].map((v,i)=>mix(v,OPTICS.mel[1][i],dark)),B=OPTICS.blood[0].map((v,i)=>mix(v,OPTICS.blood[1][i],dark))
 /* the areola: 27 mm across on a man, some 38 on a woman (docs/SKIN.md); how deep its colour is above the skin round it */
 const tone=clamp(k.areolaTone??0,-1,1),wide=(her?.180:.128)*round*(1+.22*fat)*(1+.35*clamp(k.areolaSize??0,-1,1)),own=mix(.15,.40,dark)*(her?1.1:1)+.22*born,deep=tone<0?own*(1+.6*tone):own+.30*tone,rose=mix(her?.17:.19,.08,dark)+.02*tone
 const face=light.hide?0:1/* a face that is withheld tells nothing, not even its moles */
 const derm={fine:on,age,dark,seed:((ctx.seed??spec.seed??1)>>>0)%8191,box:new Float32Array([/* four numbers a line, dk[0] to dk[9] in the shader */
  on,1,((ctx.seed??spec.seed??1)>>>0)%8191,face,
  pores,net,smooth(46,84,age)/* the skin has grown loose and lies in small crossing folds */,1-grown,
  ...B,(.017+.005*reds)*mix(1,.8,dark),
  ...M,(.017+.016*wind+.014*late),
  on*Math.min(.5,nevi/325),on*.62*spots,on*Math.min(.3,.16*cherry),freckles>.25?.55*(freckles-.2):0,
  bare?wide:0,deep,rose,her?.058:.034,
  sun,vessels,blood,dark,
  her?1:0,late,wind,fair,
  ...FAR,bare?drawn(ctx.trunk):1,
  ...FAR,0]),
  /* the two glosses: on a dark skin the same oil throws back more than all that comes out of the skin, so there it must have its full strength (docs/SKIN.md) */flesh:[on,.020*mix(1.3,.8,grown)*(her?1.25:1)*mix(1,.55,dark),mix(.80,1.2,dark),mix(.24,.75,dark)*mix(.5,1,grown)],seep:on?[.000300,.000060,.000028]:null}
 known.set(ctx,{spec,hide:!!light.hide,derm});return derm}
// ---------------------------------------------------------------- tiles, one of each for everybody
const DICE=`uvec3 stir_(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 dice(ivec3 c,uint s){return vec3(stir_(uvec3(c+8192)+uvec3(s,s*3u+7u,s*7u))>>8u)/16777216.;}
`
/* Slopes at random points instead of heights: such a noise shows no squares. n fields across the tile, spread about .25. */
const WAVES=DICE+`out vec4 o;
float gn(vec2 u,float n,int s){vec2 q=u*n,i=floor(q),f=q-i,w=f*f*f*(f*(f*6.-15.)+10.);float h[4];for(int k=0;k<4;k++){vec2 c=vec2(k&1,k>>1);float a=dice(ivec3(ivec2(mod(i+c,n)),s),7u).x*6.28319;h[k]=dot(vec2(cos(a),sin(a)),f-c);}return mix(mix(h[0],h[1],w.x),mix(h[2],h[3],w.x),w.y);}
`
const SLOPE=n=>`void main(){float e=S/${n}.;vec2 p=gl_FragCoord.xy*e;vec4 h=high(p),x=high(p+vec2(e,0)),y=high(p+vec2(0,e)),X=high(p-vec2(e,0)),Y=high(p-vec2(0,e));o=vec4((clamp(vec2(x.x-X.x,y.x-Y.x)/(2.*e),-1.,1.)*127.+128.)/255.,h.y,h.z);}`
/* Pores, 3.2 cm of skin: wide ones (up to 0.7 mm, most of them far smaller, some 60 in a square centimetre that one sees; Flament 2015), gathered in groups, among many fine mouths of hairs (some 300; Otberg 2004).
   rg the slope, b how deep in a wide pore, a in a fine one. */
const PORES=WAVES+`const float S=.32;
vec2 lot(vec2 p,float n,float share,float r0,float r1,float thick,uint s){float c=S/n,h=0.,k=0.;ivec2 g=ivec2(floor(p/c));for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ivec2 q=g+ivec2(i,j),w=ivec2(mod(vec2(q),n));vec3 a=dice(ivec3(w,0),s),b=dice(ivec3(w,1),s);if(b.x>share*(1.+1.5*gn((vec2(w)+.5)/n,6.,3)))continue;vec2 d=p-(vec2(q)+.15+.7*a.xy)*c;float t=a.z*6.2832,r=mix(r0,r1,b.y*b.y*b.y);d=vec2(d.x*cos(t)+d.y*sin(t),(d.y*cos(t)-d.x*sin(t))*(1.+.4*b.z));float l=length(d)/r,f=1.-smoothstep(0.,1.,l);h+=r*thick*(-f+.10*exp(-(l-1.3)*(l-1.3)*8.));k=max(k,f);}return vec2(h,k);}
vec4 high(vec2 p){vec2 a=lot(p,30.,.80,.0011,.0036,.66,3u),b=lot(p,60.,.92,.0005,.0011,.55,11u);return vec4(a.x+b.x,a.y,b.y,0);}
`+SLOPE(640)
/* Furrows run side by side in families that cross, so that lozenges and triangles lie between them; each wanders, grows shallow and ends. No rim: the skin between them is flat. k: how often a family crosses the tile each way. */
const FURROWS=WAVES+`float fam(vec2 u,vec2 k,float w,float wob,float ends,int s){float p=dot(u,k)+wob*(gn(u,5.,s)*1.6+gn(u,13.,s+1)*.7),d=abs(fract(p)-.5)*S/length(k);return exp(-d*d/(w*w))*smoothstep(-ends,.20,gn(u+.37,9.,s+2));}
`
/* The net of fine lines, 1.6 cm: furrows half a millimetre apart in three directions, wider ones every one to two millimetres. rg the slope, b how deep in a furrow, a how oil lies on it, in grains of about a millimetre. */
const LINES=FURROWS.replace('float fam','const float S=.16;\nfloat fam')+`vec4 high(vec2 p){vec2 u=p/S;float f=max(max(fam(u,vec2(27,17),.0010,1.1,.30,40),fam(u,vec2(-25,20),.0010,1.1,.30,44)),.8*fam(u,vec2(6,-32),.0009,1.1,.12,48)),g=max(fam(u,vec2(11,5),.0015,.9,.25,52),fam(u,vec2(-8,10),.0015,.9,.25,56));return vec4(-.00058*f-.00090*g,max(f*.7,g),clamp(.5+1.05*gn(u,11.,60)+.75*gn(u,25.,61),0.,1.),0);}
`+SLOPE(384)
/* What the years leave, 5.6 cm: long folds two to three millimetres apart that run across a limb (across the tile), crossed at a flat angle by a second family and here and there by a steep one. rg the slope, b how deep in a fold. */
const FOLDS=FURROWS.replace('float fam','const float S=.56;\nfloat fam')+`vec4 high(vec2 p){vec2 u=p/S;float a=fam(u,vec2(6,27),.0032,.75,.26,70),b=fam(u,vec2(-9,25),.0032,.75,.16,74),c=fam(u,vec2(23,9),.0028,.8,.02,78),d=fam(u,vec2(-17,31),.0024,.8,.05,82);return vec4(-.0026*(a+b)-.0017*(c+d),clamp(max(max(a,b),.7*max(c,d)),0.,1.),0,0);}
`+SLOPE(384)
/* Clouds, 1.6 dm: r blood in patches of a centimetre, g blood in patches of a few millimetres, b pigment in broad patches, a slow bends (veins run along its middle line). Mean .5, one step of spread .18. */
const CLOUDS=WAVES+`void main(){vec2 u=gl_FragCoord.xy/320.;u+=.020*vec2(gn(u,9.,20)+.5*gn(u,21.,22),gn(u,9.,21)+.5*gn(u,21.,23));o=vec4(gn(u,14.,1)*.70+gn(u,29.,2)*.45,gn(u,41.,3)*.70+gn(u,67.,4)*.40,gn(u,8.,5)*.55+gn(u,17.,6)*.50+gn(u,35.,7)*.30,gn(u,7.,8)*.80+gn(u,15.,9)*.42)*.88+.5;}`
const tiles=gpu=>[['skin pores',PORES,640],['skin lines',LINES,384],['skin clouds',CLOUDS,320],['skin folds',FOLDS,384]].map(([key,code,n])=>gpu.keep(key,()=>gpu.pass(code,{to:gpu.tex(n,n,'rgba8',null,{linear:true,repeat:true,mips:true})})))
// ---------------------------------------------------------------- the surface
/* The nails on the standard hand: the middle and half the width of each; the way to the tip and half the length. */
let nails;const nailsOf=()=>{if(nails)return nails;const h=SI.hand.load(),P=h.shape[0],a=new Float32Array(20),b=new Float32Array(20);for(let f=1;f<=5;f++){const L=[];for(let i=0;i<h.n;i++)if(h.nail[i]===f)L.push([P[i*3],P[i*3+1],P[i*3+2]]);const n=Math.max(1,L.length),c=[0,1,2].map(k=>L.reduce((s,p)=>s+p[k],0)/n),J=h.J[0][h.B(`finger${f}-3`)],d=SI.unit(SI.sub(J[1],J[0]));let l=0,w=0;for(const p of L){const q=SI.sub(p,c),t=SI.dot(q,d);l=Math.max(l,Math.abs(t));w=Math.max(w,Math.hypot(q[0]-t*d[0],q[1]-t*d[1],q[2]-t*d[2]))}a.set([...c,w||.05],f*4-4);b.set([...d,l||.05],f*4-4)}return nails=[a,b]}
/* before a frame is begun: the tiles must be there */
SI.shade.skinReady=(gpu,d)=>{if(d?.fine)tiles(gpu)}
const PLAIN=new Float32Array(40)
/* u: the places of the uniforms; m: {hand, still: no place on the body is known}; none: a white dot, for a sampler must have something */
SI.shade.skinSet=(gpu,u,m,d,none)=>{if(u.dk==null)return;const gl=gpu.gl(),box=(d&&!m.still)?d.box:PLAIN,T=d?.fine?tiles(gpu).map(t=>t.t):[none,none,none,none];if(box!==PLAIN){box[1]=m.hand==='l'?2:m.hand==='r'?3:1;if(m.hand&&u.dkn!=null){gl.uniform4fv(u.dkn,nailsOf()[0]);gl.uniform4fv(u.dkt,nailsOf()[1])}}gl.uniform4fv(u.dk,box);['dkP','dkL','dkC','dkF'].forEach((k,i)=>{gl.activeTexture(gl.TEXTURE5+i);gl.bindTexture(gl.TEXTURE_2D,T[i]);if(u[k]!=null)gl.uniform1i(u[k],5+i)})}
const HAND=`vec3(e*(dot(R,vec3(-.462,.602,.711))+4.287*k),dot(R,vec3(.399,-.381,.490))+2.429*k,dot(R,vec3(.584,.791,.147))+1.745*k)`
SI.shade.skin=`uniform vec4 dk[10];uniform vec4 dkn[5],dkt[5];uniform sampler2D dkP,dkL,dkC,dkF;
`+DICE+`
float bell(vec2 d){return exp(-dot(d,d));}
vec3 onBody(vec3 R,float e,float k){return ${HAND};}
vec4 look3(sampler2D t,vec3 q,vec3 w){return w.x*texture(t,q.zy)+w.y*texture(t,q.xz+.37)+w.z*texture(t,q.xy+.71);}
/* a tile of relief laid on from three sides: its slope as a direction on the body, and what else it holds */
/* A camera pass sees only part of the pixel. Other media and the
   live view keep the full pixel footprint (the uniform defaults to 0). */
uniform float tileBias_;
#ifdef PHOTO_PITS
float pit_=0.;
uniform float mottle_;
float pigmentScale_=1.;
#endif
vec3 rise(sampler2D t,vec3 q,vec3 w,out vec2 more){vec4 a=texture(t,q.zy,tileBias_),b=texture(t,q.xz+.37,tileBias_),c=texture(t,q.xy+.71,tileBias_);more=w.x*a.ba+w.y*b.ba+w.z*c.ba;vec2 A=(a.rg*255.-128.)/127.*w.x,B=(b.rg*255.-128.)/127.*w.y,C=(c.rg*255.-128.)/127.*w.z;return vec3(B.x+C.x,A.y+C.y,A.x+B.y);}
/* How far it is on the sitter, not on the standard body: a chest or a jaw that is drawn out would draw a round mole into a slit. Only the shape is put right, the size stays. */
vec3 sX,sY,sx,sy,sg_;vec4 sM;bool sM_;
float far_(vec3 d){if(!sM_){vec3 m=vec3(dot(sX,sX),dot(sX,sY),dot(sY,sY));float D=max(m.x*m.z-m.y*m.y,1e-32);sM=vec4(m/D,sqrt(length(sg_)/max(length(cross(sx,sy)),1e-16)));sM_=true;}float u=dot(d,sX),v=dot(d,sY);vec2 k=vec2(u*sM.z-v*sM.y,v*sM.x-u*sM.y);vec3 t=k.x*sX+k.y*sY,w=(k.x*sx+k.y*sy)*sM.w;t=d-t;return sqrt(dot(w,w)+dot(t,t));}
/* Spots: balls strewn through the space of the standard body, one at most in a cell; where the skin cuts one there is a spot. No two alike, none in rows, and the same in every pose. lump 0..1: how much they gather.
   -> how much, from the middle, chances */
float spot(vec3 q,float cell,float share,float r0,float r1,float soft,uint s,float foot,float lump,out vec3 d,out float r,out vec3 b){if(share<=0.)return 0.;ivec3 c=ivec3(floor(q/cell));b=dice(c,s+31u);if(lump>0.)share*=mix(1.,2.2*pow(dice(c>>2,s+57u).x,1.4),lump);if(b.x>=share)return 0.;vec3 a=dice(c,s);r=mix(r0,r1,b.y*b.y);d=q-(vec3(c)+mix(vec3(min(.45,1.3*r/cell)),vec3(1.-min(.45,1.3*r/cell)),a))*cell;return smoothstep(r+foot,max(0.,r*(1.-soft)-foot),far_(d));}
void dermis(vec3 R,vec3 X,vec3 Y,vec3 dx,vec3 dy,inout vec3 a,inout float sh,inout float rr,inout vec3 n){
 if(dk[0].y<.5)return;bool hand=dk[0].y>1.5;vec2 fold=vec2(0);/* a painted hand has other places (ART.hand): its own came along as uv */if(hand&&abs(R.x)>8.){float s=dk[0].y>2.5?-.12:.12;X=vec3(dFdx(U),s*X.z);Y=vec3(-dFdy(U),s*Y.z);R=vec3(U,s*R.z);}vec3 H=R;float e=1.,up=1.,palm=0.,own=0.,nail=0.,rim=0.,moon=0.;vec3 g=cross(X,Y);uint seed=uint(dk[0].z)*8u;if(dot(g,g)<1e-30)return;/* the hollow of the mouth has no place on the body */
 /* Where the hand lies over the end of the arm both must look the same: all places there are told by the body alone. What only a hand has begins beyond (own). */
 if(hand){e=dk[0].y>2.5?-1.:1.;up=normalize(g+vec3(0,0,1e-12)).z*e;own=smoothstep(.0,.32,H.y);palm=smoothstep(.20,-.30,up)*own;for(int i=0;i<5;i++){vec3 q=H-dkn[i].xyz;float t=dot(q,dkt[i].xyz),w=length(q-t*dkt[i].xyz)/dkn[i].w,l=t/dkt[i].w,k=smoothstep(1.16,.94,sqrt(sqrt(w*w*w*w+l*l*l*l)))*smoothstep(-.1,.2,up);nail=max(nail,k);rim=max(rim,k*smoothstep(.66,.76,l+.10*w*w));moon=max(moon,k*smoothstep(1.,.75,length(vec2(w/.62,(l+1.05)/.62)))*(i==0?1.:.55));}
  fold=vec2(X.y,Y.y);R=onBody(H,e,1.);X=onBody(X,e,0.);Y=onBody(Y,e,0.);g=cross(X,Y);}
 sX=X;sY=Y;sx=dx;sy=dy;sg_=g;sM_=false;
 float ax=abs(R.x),y=R.y,foot=.6*exp2(tileBias_)*max(length(X),length(Y)),M=0.,B=0.;vec2 F=vec2(ax,y);
 /* where on him. The arm bends at the elbow of the standard body: s how far down from there, along the forearm; out_ 1 on its outer side, -1 on the inner */
 float arm=smoothstep(1.5,1.85,ax)*max(smoothstep(1.9,2.3,y),smoothstep(2.2,2.8,ax)),out_=((ax-3.05)*.64+(y-3.55)*.77)/.42;vec3 el=vec3(ax,y,R.z)-vec3(3.02,3.34,.12);float s=dot(el,vec3(.572,-.475,.669));if(hand)arm=max(arm,own);
 float wrist=smoothstep(1.0,1.6,s)*arm,lap=smoothstep(1.15,1.5,s)*smoothstep(2.6,2.3,s)*arm*(1.-own),head=smoothstep(5.85,6.25,y),front=smoothstep(.55,1.,R.z)*head,trunk=(1.-arm)*(1.-head)*(hand?0.:1.),neck=exp(-pow((y-5.75)/.35,2.))*(1.-arm);
 float nose=front*bell((F-vec2(0,6.98))/vec2(.17,.19)),l2=dot((F-vec2(0,6.585))/vec2(.25,.085),(F-vec2(0,6.585))/vec2(.25,.085)),lips=front*exp(-l2*l2),lids=front*exp(-pow(dot((F-vec2(.31,7.285))/vec2(.17,.085),(F-vec2(.31,7.285))/vec2(.17,.085)),2.)),free_=(1.-lips)*(1.-lids);
 bool near=dk[0].x>.5;vec4 C=vec4(0);vec3 w=vec3(0,0,1);vec3 Q=vec3(R.x,y+(dk[8].w-1.)*(min(y,5.2)-5.2)*(hand?0.:1.-arm),R.z);/* the chest without its stretch */
 if(near){w=abs(g)/max(length(g),1e-12);w*=w;w*=w;w/=w.x+w.y+w.z+1e-9;C=(look3(dkC,Q/1.6+dk[0].z*.0137,w)-textureLod(dkC,vec2(.5),8.))/.18;C.xyz*=mix(1.,.5,max(dk[1].w,lap));
#ifdef PHOTO_PITS
  /* The broad vascular and pigment clouds vary independently of
     the surface grain. Keep their mean and the relief in C.w. */
  pigmentScale_=1.+head*(mottle_-1.);
  // On lightly pigmented skin the finer variations already show
  // through the grain. Keep mostly the broad vascular pattern.
  float paleCheek=dk[7].w*front*bell((F-vec2(.38,6.94))/vec2(.31,.28));
  // On the lower cheek and chin keep the clear areas of skin
  // between follicles. The lips and beard carry their own colour.
  float lowerFace=dk[7].w*head*smoothstep(.35,.76,R.z)*(1.-smoothstep(6.65,7.22,y));
  pigmentScale_*=1.-max(.60*paleCheek,.69*lowerFace);
  C.xyz*=pigmentScale_;
  C.y*=1.-.72*paleCheek;
#endif
 }
 /* the areola and the nipple: round on the chest as it is, whatever became of the skin about it, so their place is one on the sitter (nipples below) */
 float A=0.,tip=0.;vec3 at=vec3(0);
 if(dk[5].x>0.&&!hand&&R.z>.4&&max(abs(ax-.80),abs(y-3.80))<.6){at=P-(R.x>0.?dk[8].xyz:dk[9].xyz);float r=length(at),R0=dk[5].x*(1.+.035*sin(3.*atan(y-3.80,ax-.80)+dk[0].z+sign(R.x))+.04*clamp(C.x,-2.,2.)+.04*clamp(C.y,-2.,2.));A=smoothstep(1.22,.66,r/R0);tip=exp(-pow(r/dk[5].w,2.)*1.1)*A;M+=A*dk[5].y*(1.+.10*C.z)+tip*.20;B+=A*dk[5].z*(1.+.12*C.y)+tip*.10;}
 if(near){float D=dk[6].w,L=dk[7].w,cloth=(1.-head)*smoothstep(5.55,5.05,y)*(hand?0.:1.);
  /* pigment and blood in clouds, and the places that have more of either */
  float calm=(1.-.3*trunk);/* the skin of the trunk is more even than that of the face */M+=dk[3].w*calm*C.z*(1.-.5*palm);B+=dk[2].w*(1.-.35*trunk)*(C.x*.8+C.y*.6)*(1.+1.1*nose+.9*front*bell((F-vec2(.42,6.92))/vec2(.2,.2))+.8*smoothstep(.70,.80,ax)*head);
  float limb=arm*smoothstep(2.25,1.45,s),side=clamp(out_,-1.,1.);M+=.055*(side-.55)*limb;B+=.045*(side-.40)*limb;/* and what pores, lines and spots take is given back, so that he stays as light as he was told */M-=.006+.009*dk[7].y;B-=.005+.004*dk[7].y;
  /* what clothes cover has less blood than a face, and as much light (Xiao 2017: a* 11.8 on the cheek, 5.6 inside the arm; here only a quarter of that) */{float k=L*cloth*max(trunk,arm*max(smoothstep(.5,-.4,s),smoothstep(.2,-.6,out_)*smoothstep(1.6,1.,s)));B-=.043*k;M+=.0345*k;}
  float elbow=arm>0.?arm*exp(-dot((vec3(ax,y,R.z)-vec3(3.02,3.34,-.10))/vec3(.26),(vec3(ax,y,R.z)-vec3(3.02,3.34,-.10))/vec3(.26))):0.,pit=exp(-dot((vec3(ax,y,R.z)-vec3(1.45,4.35,0))/vec3(.20,.26,.34),(vec3(ax,y,R.z)-vec3(1.45,4.35,0))/vec3(.20,.26,.34))),knee=(trunk>0.&&y<=0.)?trunk*bell((F-vec2(1.36,-2.6))/vec2(.3,.3)):0.;
  M+=elbow*(.12+.22*D)+pit*(.10+.20*D)+knee*(.10+.20*D);B+=.16*elbow+.12*knee;
  float kn=0.,ends=0.;if(hand){float x=H.x;kn=smoothstep(-.60,-.45,x)*smoothstep(.34,.24,x)*(bell(vec2((H.y-.87-.15*min(0.,x))/.09,0))+.8*bell(vec2((H.y-1.30-.55*min(x+.3,0.))/.075,0))+.5*bell(vec2((H.y-1.60-.60*min(x+.2,0.))/.05,0)))*(1.-palm);ends=smoothstep(1.35,1.62,H.y)*(1.-nail);M+=kn*.24*D;
   /* there is hardly any pigment under a nail, whoever it is: rose on every hand, a paler half moon, a free edge like horn. On dark skin the light of the palm begins at the sides of the fingers and in the web of the thumb, with an uneven border */
   float edge=own*(1.-palm)*(1.-nail)*smoothstep(.50,.02,up+.13*C.x+.09*C.y);M-=D*(.62*nail+.34*edge);B+=D*(.10*nail+.05*edge);M-=.16*moon;B-=.22*moon;a=mix(a,mix(vec3(.60,.52,.42),a,.25),rim*.75);}
  // Thin skin on the free edge and lobe. The temple above the
  // ear takes its colour from the scalp, even on a broad head.
  float eu=83.2*(R.z-.50)-55.5*(ax-.80),ev=(R.y-7.)*100.;
  float arcEar=length((vec2(eu,ev)-vec2(-1.,17.))/vec2(12.,14.));
  float ear=smoothstep(.66,.78,ax)*head*max(bell((vec2(eu,ev)-vec2(5.,-9.))/vec2(8.,7.)),exp(-pow(abs(arcEar-1.08)/.31,2.)));B+=dk[6].z*(.30*nose+.28*ear+.34*elbow+.36*kn+.26*ends*(1.-.5*palm)+.12*front*bell((F-vec2(.279,6.987))/vec2(.16,.15))+.12*palm+.05);
  /* Where a fair face is rosy a dark one is darker and lighter by place: darker lids and rings under the eyes, temples, round the mouth, sides of the neck; lighter in the middle; lips brown at the edge and rose within */
  if(D>0.&&!hand){float eyes=front*bell((F-vec2(.31,7.24))/vec2(.24,.17)),mouth=front*bell((F-vec2(0,6.60))/vec2(.40,.24)),side_=head*smoothstep(.46,.72,ax)*(1.-ear),mid=front*(bell((F-vec2(0,7.12))/vec2(.14,.40))+.8*bell((F-vec2(.36,6.99))/vec2(.17,.12))+.08*bell((F-vec2(0,7.72))/vec2(.34,.17))),line=head*smoothstep(7.86,8.16,y);
   M+=D*(.24*eyes-.012*(1.-.5*lids)+.07*mouth*(1.-lips)+.075*side_+.14*line-.17*mid+.09*neck*smoothstep(.20,.62,ax)+.10*(1.-head)*smoothstep(.2,-.3,R.z)*(1.-arm));float in_=exp(-pow((y-6.607)/.030,2.))*smoothstep(.24,.14,ax)*front;M+=D*(.30*lips*smoothstep(.12,.7,l2)*(1.-in_)+.08*front*exp(-pow((l2-1.05)/.5,2.))-.42*in_);B+=D*.10*in_;}
  /* what the sun has seen, beside what a shirt has covered */
  if(dk[6].x>0.&&!hand&&head<1.){float open_=max(max(smoothstep(2.24,2.46,ax+.012*C.x)*arm,(1.-arm)*smoothstep(1.10,.90,ax/.62+(5.62-y)/.62+.02*C.x)*step(y,5.9)*step(0.,R.z)),smoothstep(5.40,5.62,y+.012*C.x-.9*max(0.,ax-.55)*(1.-head)));/* what was open keeps the colour of the face, or the throat would end at the jaw */M-=dk[6].x*.36*(1.-open_)*(1.-head)*mix(1.,.55,D);B-=dk[6].x*.07*(1.-open_)*(1.-head);}
  /* veins: where the skin is thin, along the middle lines of slow bends */
  if(dk[6].y>0.){float c=C.w+.18*C.x,th=.16+3.*foot,v=exp(-c*c/(th*th)),place=max(wrist*smoothstep(.2,-.5,out_)*smoothstep(2.5,2.1,s),.55*arm*smoothstep(3.0,3.5,ax)*(.35+.65*smoothstep(.1,-.5,out_))*(1.-own));place=max(place,(hand?1.-palm:0.)*own*smoothstep(1.,.75,H.y)*(.25+.20*dk[7].y));/* the raised ones of an old hand are drawn by hand.js */place=max(place,.55*bell((vec2(ax,y)-vec2(.62,7.55))/vec2(.10,.22))*head);place=max(place,.30*trunk*smoothstep(4.0,4.7,y)*step(0.,R.z));a*=exp(-v*place*dk[6].y*vec3(.30,.135,.045));}
  /* relief: pores by place, the net of lines by place, and with the years long folds that run across a limb and round the throat */
  float P=mix(mix(.24,.18,arm),.52+.95*nose+front*(.85*bell((F-vec2(.27,6.94))/vec2(.15,.17))+.70*bell((F-vec2(0,6.33))/vec2(.26,.14))+.60*bell((F-vec2(0,7.70))/vec2(.50,.22))+.12*bell((F-vec2(.5,6.9))/vec2(.2,.3))),head)*free_*(1.-palm)*(1.-nail)*(1.-A);
#ifdef PHOTO_PITS
  // The skin stretches across the forehead above the brow.
  // Pores are shallower in smooth patches between the fine lines.
  float taut=front*smoothstep(7.37,7.63,y)*(1.-smoothstep(7.94,8.13,y));
  P*=1.-taut*clamp(.30+.26*C.y,.17,.72);
  // From the oily strip beside the nose to the temples,
  // pockets of raised pores alternate with quiet stretches.
  float temple=front*smoothstep(.40,.66,ax)*smoothstep(6.97,7.36,y);
  P*=mix(1.,clamp(.86+.53*C.y+.33*C.x,.32,1.31),front)*(1.+.21*temple);
  // The thin mobile lid carries tiny lines but almost no pores.
  // Follicles start again in uneven groups over the cheekbone.
  if(y>6.98&&y<7.51&&ax>.10&&ax<.56&&R.z>.9){
   float u=ax-.31;
   float margin=7.241+u*u*mix(1.05,1.77,step(0.,u))+.010*smoothstep(.40,.44,ax);
   float below=margin-y+.013*C.x+.007*C.z;
   float arc=smoothstep(.10,.211,ax)*(1.-smoothstep(.418,.56,ax))*smoothstep(.9,1.23,R.z);
   float lower=1.-smoothstep(7.325,7.49,y);
   float tissue=1.-smoothstep(.055,.105,below);
   float bank=smoothstep(.069,.125,below)*(1.-smoothstep(.14,.211,below));
   P*=1.+arc*lower*(bank*clamp(.65+.32*C.y,.22,1.)-.90*tissue);
  }
  // On the convex tip oil fills the deepest pits. The reflection
  // follows the larger curve instead of breaking into bright points.
  P*=1.-.33*front*bell((F-vec2(0,6.94))/vec2(.105,.104));
#endif
  float N=mix(mix(.30,.45,arm),.21,head)+.07*neck+1.0*elbow+.45*wrist+.25*own+.6*kn+.55*A;N*=(1.-lips)*(1.-nail)*(1.-.60*palm);
  float loose=dk[1].z*(.16*trunk+.16*neck+.18*arm+.10*own+.13*wrist*(1.-own)+.30*elbow+.26*front*max(bell((F-vec2(.48,6.85))/vec2(.20,.35)),lids));loose=(loose+(1.-dk[1].w)*(.07*arm+.05*own+.22*kn+.12*wrist+.35*elbow+.10*neck))*(1.-lips)*(1.-nail)*(1.-palm);
#ifdef PHOTO_PITS
  // Oil fills the fine crossing lines over the nose and philtrum.
  // Leave the pore slopes independent of this shallow relief.
  float wetFace=front*(1.-smoothstep(.145,.245,ax))*smoothstep(6.65,6.78,y)*(1.-smoothstep(7.10,7.28,y));
  N*=1.-.91*wetFace-.27*taut;
  loose*=1.-.88*wetFace;
#endif
  /* the folds lie in the frame of the limb: along it, and round it; where trunk and arm meet there are none */
  vec3 U_=vec3(R.x,Q.y,R.z),UX=vec3(X.x,X.y,X.z),UY=Y;if(arm>.5){float k=smoothstep(-.40,.40,dot(el,vec3(.77,-.64,0)));vec3 b_=vec3(.64,.77,0),a_=mix(vec3(.77,-.64,0),vec3(.572,-.475,.669),k),c_=mix(vec3(0,0,1),vec3(-.515,.428,.744),k),m_=vec3(R.x<0.?-1.:1.,1,1);U_=vec3(dot(el,b_),dot(el,a_)+m_.x*1.7,dot(el,c_));UX=vec3(dot(X*m_,b_),dot(X*m_,a_),dot(X*m_,c_));UY=vec3(dot(Y*m_,b_),dot(Y*m_,a_),dot(Y*m_,c_));}
  loose*=smoothstep(.0,.42,abs(arm-.5));vec3 wu=abs(cross(UX,UY));wu*=wu;wu/=wu.x+wu.y+wu.z+1e-30;
  vec2 p1,p2,p3;vec3 q=Q,G=rise(dkP,q/.32,w,p1)*dk[1].x*P*.66,G2=rise(dkL,q/.16+.3,w,p2)*dk[1].y*N*1.05,G3=rise(dkF,U_/.56,wu,p3)*(loose+.10*A);G+=G2;
#ifdef PHOTO_PITS
  // Larger follicles straddle the inner cheek. Blend a second
  // spacing in rest space so going round the cheek never stretches
  // the grain. The floor and the reflective rim share one relief.
  float apple=front*smoothstep(.168,.222,ax)*(1.-smoothstep(.42,.59,ax))
     *smoothstep(6.65,6.85,y)*(1.-smoothstep(7.085,7.20,y))*(1.-lids);
  if(apple>.001){
   vec2 depth;
   vec3 slope=rise(dkP,q/.47+.69,w,depth);
   float coarse=apple*clamp(.65+.37*C.x+.28*C.z,.18,.96);
   G+=coarse*(slope*dk[1].x*P*.97-.51*(G-G2));
   p1+=coarse*(1.34*depth-.59*p1);
   float core=min(1.,(depth.x+.42*depth.y)*P*dk[1].x);
   M+=coarse*.052*core;
  }
  // Bring out the pore walls and fine crossing lines where they
  // are resolved. Fade the extra slope as a pixel covers several.
  float resolved=1.-smoothstep(.0037,.008,sqrt(length(g)));
  // The cheek keeps its fine relief as it turns towards the ear.
  // Fade by projected area, even where one axis is foreshortened.
  float sideCheek=front*smoothstep(.40,.59,ax)*smoothstep(6.34,6.65,y)*(1.-smoothstep(7.36,7.67,y));
  G*=1.+resolved*(.72*taut+.57*apple+.59*sideCheek);
#endif
  float cav=min(1.,(p1.x+.45*p1.y)*P*dk[1].x);M+=.022*cav*inversesqrt(max(1.,dk[1].x))+.055*p2.x*N*dk[1].y+.10*p3.x*loose;B+=.07*p3.x*loose;
  /* moles, flat and raised; spots of age; red points; freckles where no face is */
  vec3 d,b;float r,k,some=(1.-smoothstep(.2,.6,head))*(1.-A)*(hand?.35*(1.-palm)*(1.-nail):1.);vec3 z=vec3(R.x,y,R.z)+.0035*vec3(C.y,C.x,C.w),zr=vec3(R.x,y,R.z)+.0075*vec3(C.y,C.x*.7-C.y*.5,C.y*.6+C.w*.4);
  k=spot(z,.25,dk[4].x*some,.0065,.026,.45,seed+1u,foot,0.,d,r,b);float k2=0.;if(some<1.&&!hand&&head*(1.-dk[0].w)<.02){vec3 d2,b2;float r2;k2=spot(z+3.,.13,.64*dk[4].x*smoothstep(.2,.6,head)*free_,.0065,.018,.45,seed+9u,foot,0.,d2,r2,b2);if(k2>k){k=k2;d=d2;r=r2;b=b2;}}
  if(k>0.){float up=step(.62,b.z)*step(.012,r);M+=k*mix(mix(.55,1.25,b.z),.55,D*.6)*(1.-.35*up);B+=.15*k*up;G+=up*d*(-2.*.45/r)*step(length(d),r)*(1.-dk[1].w);sh*=1.-.3*k;}
  if(dk[4].y>0.&&head<1.){float sunny=(hand?(1.-palm)*(1.-nail):arm*smoothstep(-.2,.5,out_)*mix(.30,.62,smoothstep(2.6,3.4,ax))+trunk*.34*smoothstep(4.1,4.9,y+.25*smoothstep(1.,1.6,ax)))*(1.-head);
  /* the sun of a lifetime: many small faint ones, some larger ones with a ragged edge, in groups, from ochre to brown */
  if(sunny>0.){k=spot(zr+11.,.062,1.5*dk[4].y*sunny,.0045,.0150,.65,seed+10u,foot,.6,d,r,b);if(k>0.)M+=k*mix(.05,.15,b.z);k=spot(zr,.14,dk[4].y*sunny,.010,.046,.40,seed+2u,foot,.6,d,r,b);if(k>0.)M+=k*mix(.09,.34,b.z*b.z)*(1.+.30*C.y);k=spot(zr+7.,.11,1.2*dk[4].y*sunny,.006,.024,.45,seed+3u,foot,.6,d,r,b);if(k>0.)M+=k*mix(.10,.36,b.z);}}
  if(dk[4].z>0.&&trunk>0.){k=spot(z,.27,dk[4].z*trunk*(1.-A),.0032,.0105,.25,seed+4u,foot,0.,d,r,b);if(k>0.)a*=mix(vec3(1),vec3(.80,.27,.27),k*(1.-.5*D));}
  /* a few old, pale scars that everybody has on hands and arms */if(hand||arm>0.){vec3 z1=vec3(z.x+z.y*.6,z.y-z.x*.6,z.z);k=spot(vec3(z1.xy,z1.z)*vec3(1.,.22,1.),.40,.10*(1.-dk[1].w)*(hand?1.:arm),.004,.010,.6,seed+5u,foot,0.,d,r,b);M-=.16*k;}
  /* the skin of the areola has small bumps of its own (Montgomery's glands) */if(A>.05){k=spot(z,.052,.22,.0055,.0085,.6,seed+6u,foot,0.,d,r,b);if(k>0.)G+=A*(1.-tip)*k*d*(-1.1/r);}
  /* gloss: oil lies in grains between the pores and is broken by them and by every furrow */
  float oil=mix(.55,.9,head)*(1.-dk[1].w*.6);
#ifdef PHOTO_PITS
  pit_=.8*cav;
#else
  sh*=1.-.80*cav;
#endif
  sh*=(1.-.45*min(1.,p2.x*N))*(1.-.6*min(1.,p3.x*loose*1.6))*(1.+oil*mix(1.2,.8,head)*(p2.y-.5))*(1.+.10*C.y)*(1.-.45*A)*mix(1.,.72,palm);rr*=1.-.22*nail;sh*=1.+.5*nail;
  /* the slope, seen on the picture */float bx=dot(G,X)+dot(G3,UX),by=dot(G,Y)+dot(G3,UY);if(tip>0.){float h=-2.2*(.0062+.0045*dk[7].x)/(dk[5].w*dk[5].w)*tip;bx+=h*dot(at,dx);by+=h*dot(at,dy);}
  if(hand){/* folds across the joints of the fingers */float j=bell(vec2((H.y-1.30-.55*min(H.x+.3,0.))/.060,0))+.8*bell(vec2((H.y-1.59-.60*min(H.x+.2,0.))/.030,0));j*=(1.-palm)*(1.-nail)*smoothstep(.40,.36,H.x)*mix(.35,1.,1.-dk[1].w)*(1.+.7*dk[7].y)*smoothstep(.011,.004,foot);float w0=H.y*250.+1.5*C.y+1.1*C.x,c=cos(w0)*(.55+.45*sin(w0*.37+C.w));bx+=.19*j*c*fold.x;by+=.19*j*c*fold.y;}vec3 r1=cross(dy,n),r2=cross(n,dx);float D1=dot(dx,r1);n=normalize(abs(D1)*n-sign(D1)*(clamp(bx,-foot,foot)*r1+clamp(by,-foot,foot)*r2)+vec3(1e-12));
 }
 /* freckles go on where the face ends, also for crafts that take the skin plain */if(dk[4].w>0.&&y<5.5){vec3 d,b;float r,k,place=(hand?.8*(1.-palm)*(1.-nail):arm*mix(.45,1.,smoothstep(-.4,.4,out_))+(1.-arm)*smoothstep(3.6,4.7,y+.35*smoothstep(.9,1.5,ax)))*(1.-smoothstep(5.05,5.5,y));if(place>0.){k=spot(R,.052,dk[4].w*place,.005,.0125,.55,seed+7u,foot,0.,d,r,b);if(k>0.)M+=k*mix(.14,.42,b.z);k=spot(R+3.,.061,dk[4].w*place,.005,.014,.55,seed+8u,foot,0.,d,r,b);if(k>0.)M+=k*mix(.14,.42,b.z);}}
 a*=exp(-(M*dk[3].xyz+B*dk[2].xyz));}
`
/* What one small lamp does on it: light turns the corner in red further than in blue (the divisors are measured, tools/skin-mean.cjs: the lit cheek keeps its colour), and there are two glosses, the broad one of the skin (flesh.z) and a
   narrower one of the oil that lies on it (flesh.w). */
SI.shade.skinLight=`uniform vec4 flesh;
void skinLight(float nl,float nh,float a,float edge,inout vec3 dd,inout float G,inout float more){const vec3 w=vec3(.235,.165,.140);dd=max(vec3(0),(nl+w)/((1.+w)*(1.09+.5*w)));float b=a*.42;G=flesh.z*G+flesh.w*b*b/(3.14159*pow(nh*nh*(b*b-1.)+1.,2.));/* down on the edge of a cheek */float e2=edge*edge;more=flesh.y*e2*e2*max(0.,nl+.30);}
`
SI.dermis={fine,of,dark:darkOf,tiles,on:id=>NEAR.has(id||''),optics:OPTICS}
}
