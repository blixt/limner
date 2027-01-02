/* HAIR OF TODAY, 1960 to 2026, for all kinds of hair and for everybody: bobs, long hair, fringes, short cuts with clipped sides, afros, braids, locs, shaved heads; stubble and modern beards.
   Most of them put the makers of the other hair files to work with other settings; what is new here: hair clipped so short that every single one is seen (SI.stubble), sides that fade into the skin,
   twists that stand off the head, puffs.

   Every style is asked for in the same words, all optional:
     length_cm      how long the longest hair is, measured from its root (on the crown)
     volume 0..1    how far it stands off the head (.5)
     wave 0..1      0 straight, .3 waves, .5 loose curls, .75 curls, 1 tight coils
     part           'left' | 'right' | 'centre' | 'none'      the parting (left: the sitter's left)
     fringe         'none' | 'blunt' | 'wispy' | 'curtain' | 'side' | 'micro'
     ends           'in' | 'straight' | 'out'                 how the ends are blown dry (not tips: that is a colour)
     tidy 0..1      0 just out of bed, 1 just from the hairdresser (.6)
     fade           'none' | 'taper' | 'low' | 'mid' | 'high'    clipped sides: how high the clipper went; sides_mm 0..25: the length at the top of the fade (6), it ends in skin
     tie            'none' | 'low' | 'mid' | 'high' | 'half_up' | 'topknot'      for long hair, braids and locs
     bald 0..4      as in hair-men.js; thick 0..1; and all colours of shade-hair.js (col, roots, tips, streaks, grey, greyCol, sun)

   SI.hairlist = [{id, name, for 'any'|'women'|'men', from, to, set {name: [low, high] | [names]}, start {…}}]: what a menu may offer, with what each style starts from. SI.beardlist likewise.
   The styles themselves: SI.hairstyles['now-…'], SI.beardstyles['now-…'].

   SI.allRound = true: hair also where he is turned away from the painter; for whoever takes one build to other views (SI.carry). false: what nobody sees is not grown
   SI.stubble(ctx, s) -> strands     single short hairs, cut blunt. s {name, region(rest, n) 0..1 how dense, len(rest) dm, flow(rest) the way they lie (on the standard head), stand 0..1, count for each dm2, width dm,
                                     tint {col, grey ...}, jaw true for beards, id, tintSkin 0..1: how much the roots darken the skin} */
{
const {add,sub,mul,dot,cross,unit,len,clamp,mix,smooth,normal,linear}=SI,$=SI.small
const TAU=Math.PI*2,styles={},beards={}
const table=(...rows)=>{const p=rows.flat(),n=rows.length-2;return $('num.now table',{n,p},x=>{let i=0;while(i<n&&p[i*2+2]<x)i++;const f=clamp((x-p[i*2])/(p[i*2+2]-p[i*2]));return mix(p[i*2+1],p[i*2+3],f*f*(3-2*f))})}
/* ------------------------------------------------------------ hair by hair: stubble ------------------------------------------------------------ */
SI.stubble=(ctx,s)=>{const M=SI.mane,H=s.jaw?M.headOf(ctx).jaw:M.headOf(ctx),f=ctx.fig,R=f.rest,N=f.n,p=f.p,I=f.idx,r=ctx.rnd('stubble'+(s.name||'')),K=4,den=new Map(),D=v=>{let d=den.get(v);if(d===undefined){d=s.region([R[v*3],R[v*3+1],R[v*3+2]],[N[v*3],N[v*3+1],N[v*3+2]]);den.set(v,d)}return d},sums=[],from=[];let A=0
 for(const i of H.tri){const a=I[i],b=I[i+1],c=I[i+2],d=Math.max(D(a),D(b),D(c));if(d<=.02||N[a*3+2]<-.55&&!SI.allRound)continue;const x=[p[b*3]-p[a*3],p[b*3+1]-p[a*3+1],p[b*3+2]-p[a*3+2]],y=[p[c*3]-p[a*3],p[c*3+1]-p[a*3+1],p[c*3+2]-p[a*3+2]];A+=len(cross(x,y))*.5*d;sums.push(A);from.push([i,d])}
 if(!A)return null
 if(s.tintSkin)M.tintScalp(ctx,s.clip?
  // Each emerging shaft casts shadow on the upper lip already.
  // Keep the diffuse stain between the follicles most on the jaw.
  q=>s.region(q)*(1-.66*smooth(6.56,6.69,q[1])*smooth(.35,.22,Math.abs(q[0]))):
  s.region.length<2?s.region:q=>s.region(q),{...s.tint},s.tintSkin,s.jaw)
 const down=s.clip&&s.jaw?H.dir(0,-1,0):null
 const grain=down?ctx.rnd('beard grain'+s.name):null
 // Stubble on a freshly shaved scalp starts almost flush with
 // the skin. A few shafts have grown farther than their neighbours.
 const shaved=s.name==='shaved'
 const kids=s.kids||4,n=Math.round(A*(s.count||7000)),P=new Float32Array(n*K*4),ink=SI.ink.book(n),sk=linear(ctx.spec.skin?.col||'#d8a98e'),size=clamp(f.height/2.185,.6,1.1),coil=s.coil||0;let m=0
 // One draw per equal area of clipped scalp keeps single hairs
 // scattered even on a nearly bare crown.
 for(let e=0;e<n;e++){const w=(s.even?(e+r())/n:r())*A;let lo=0,hi=sums.length-1;while(lo<hi){const q=(lo+hi)>>1;if(sums[q]<w)lo=q+1;else hi=q}const[i,top]=from[lo],a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;let u=r(),v=r();if(u+v>1){u=1-u;v=1-v}const k=1-u-v,g=(B,j)=>B[a+j]*k+B[b+j]*u+B[c+j]*v,rest=[g(R,0),g(R,1),g(R,2)],nn=unit([g(N,0),g(N,1),g(N,2)]),d=s.region(rest,nn);if(r()*top>d)continue
  const cut=s.len(rest)
  // After shaving the shafts emerge at different times. Most
  // ends sit close to the skin, a few stand above their neighbours.
  const L=cut*(shaved?.28+1.01*r()**1.5:s.clip?mix(.39+1.51*r()**1.68,.29+1.27*r()**1.24,smooth(.006,.038,cut)):.72+.55*r())*size;if(L<(s.jaw||shaved?.0013:.0035))continue;const x=g(p,0),y=g(p,1),z=g(p,2);if(H.hat&&H.under(x,y,z)>-.02)continue
  const fl=s.flow(rest),q=H.dir(fl[0]+normal(r)*.22,fl[1]+normal(r)*.22,fl[2]+normal(r)*.22),o=q[0]*nn[0]+q[1]*nn[1]+q[2]*nn[2];let tx=q[0]-nn[0]*o,ty=q[1]-nn[1]*o,tz=q[2]-nn[2]*o;const l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;
  // Along the turn under the jaw the roots overlap in projection.
  // Leave more space between them and let the tips hang down
  // past the edge. Use the jaw frame so this follows a tilted head.
  const bend=down?smooth(6.51,6.25,rest[1]-.92*rest[0]**2)*smooth(.33,.90,dot(nn,down)):0
  const grown=grain?smooth(.012,.065,L):0
  // Once past the turn of the chin a longer hair hangs below it.
  // Vary the overhang in groups to break up the jaw silhouette.
  const hang=grown*bend
  const drape=hang?hang*ctx.noise(21*rest[0]+4,18*rest[2]):0
  const st=clamp((s.stand??.5)+normal(r)*(.10+.17*bend)+.16*bend+.54*drape,.08,.95)
  const al=Math.sqrt(1-st*st),B=cross(nn,[tx,ty,tz])
  const bow=normal(r)*(s.clip?.16+coil*.48*grown:.12+coil*.8)*L
  // Vellus hairs and terminal hairs grow side by side. Keep a few
  // full shafts and let the finer hairs catch only part of the light.
  const moustache=s.clip?smooth(6.56,6.69,rest[1])*smooth(.35,.22,Math.abs(rest[0])):0
  // A fresh cut shows the thick base of the shaft before it
  // has grown far enough to bend and taper toward the skin.
  const close=s.clip?1-smooth(.002,.016,cut):0
  const wi=(s.width||.0016)*(s.clip?.43+1.11*r()**1.60:.75+.5*r())*(1-.24*bend)*(1-.31*moustache)*(1+close*.08)
  // Bend a clipped beard along a circular arc in its local tangent
  // plane. Let stubble grow straight until the shaft is long enough
  // to turn. A separate seed keeps the roots still as it curls.
  const turn=grain?grown*coil*(grain()-.5)*6.8:0
  const arc=smooth(0,.32,Math.abs(turn))
  for(let j=0;j<K;j++){
   const t=j/(K-1),h=j?st*L*(t-.30*t*t)*1.2+(s.clip||shaved?.00038:.002):s.clip||shaved?-.00055:-.004
   const s1=al*L*(arc?mix(t*(.85+.15*t),Math.sin(turn*t)/turn,arc):t*(.85+.15*t))
   const y1=arc?mix(bow*t*t,al*L*(1-Math.cos(turn*t))/turn+.28*bow*t*t,arc):bow*t*t
   const O=(m*K+j)*4
   P[O]=x+nn[0]*h+tx*s1+B[0]*y1
   P[O+1]=y+nn[1]*h+ty*s1+B[1]*y1
   P[O+2]=z+nn[2]*h+tz*s1+B[2]*y1
   P[O+3]=wi*(s.clip?1-.34*t*t+close*(j<=1?.33:.05):1)
  }
  const tone=grain?(grain()-.44)*grown:0
  SI.ink.note(ink,m,normal(r),normal(r),tone*3,.45+.5*r(),L,x*.6,s.jaw?.3:.5*smooth(7.9,7.3,rest[1]),.10+.25*smooth(.03,.008,L)+.24*Math.max(0,tone));m++}
 const tint={...s.tint,col:SI.ink.grown(s.tint||{}),roots:null,tips:null,streaks:null},set=SI.ink.done({P:P.subarray(0,m*K*4),K,ink:ink.subarray(0,m*SI.ink.size),mat:{kind:'hair',id:s.id||3,hair:{kids,fan:s.fan||[.020,.021,.022,.35],thin:1,deep:.35,fly:0,vary:s.clip?.61:.32,swell:s.even?(s.width||.0016)*1.25:(s.swell??.004)}}},tint,{shine:.05,skin:sk.map(v=>v*.8),base:tint.base})
 return m?set:null}
/* ------------------------------------------------------------ clipped sides ------------------------------------------------------------ */
/* The clipper's lines, as heights on the standard head by angle (0 brow, 90 ear, 180 nape): below lo skin, above hi the full length of the clipped sides. */
const FADES={taper:[7.02,7.30,6.62,6.95],low:[7.12,7.46,6.75,7.10],mid:[7.32,7.72,7.05,7.55],high:[7.52,7.90,7.35,7.88]}
const fadeOf=name=>{const f=FADES[name];if(!f)return null;const at=(a,b)=>$('place.now fade',{a,b},([x,y,z])=>{const az=Math.atan2(Math.abs(x),z-.5),k=smooth(1.6,2.7,az),up=.20*smooth(1.15,.55,az);return mix(a,b,k)+up});return{lo:at(f[0],f[2]),hi:at(f[1],f[3])}}
const flowSide=$('flow.now side',{},([x,y,z])=>[x*.10,-.85,smooth(-.3,.4,z)*(y>7.7?.8:-.15)])
const coilOf=h=>h.wave??h.coil??0
/* A cut in two parts: the sides, clipped, and the top, made by top(line, edge). Returns {meshes, strands}. */
const cutOf=(ctx,h,top,{burns=7.14,nape=6.72,fade='none',mm=6}={})=>{const M=SI.mane,o=M.settled(ctx,{burns:ctx.female?7.24:burns,nape,...h}),line=M.hairline(o,ctx.noise),F=fadeOf(h.fade??fade),out={meshes:[],strands:[]},T=M.tintOf(o)
 if(!F){const t=top(line,o,null);out.strands.push(...[t.strands||t].flat());out.meshes.push(...t.meshes||[]);return out}
 const L=clamp(h.sides_mm??mm,0,25)/100,n=ctx.noise,edge=$('place.now edge',{F,n},r=>F.hi(r)+.02*(n(r[0]*9+3,r[2]*9)-.5)),len_=$('high.now sides',{L,F,edge},r=>L*Math.pow(smooth(F.lo(r)-.06,edge(r)+.03,r[1]),1.35))
 const side=SI.stubble(ctx,{name:'sides',region:$('region.now-cutOf',{line,edge,F},r=>line(...r)*smooth(edge(r)+.10,edge(r)-.01,r[1])*smooth(F.lo(r)-.10,F.lo(r)+.10,r[1])),len:len_,flow:flowSide,stand:mix(.72,.42,smooth(.02,.2,L)),coil:smooth(.6,1,coilOf(h)),count:6800,tint:T})
 M.tintScalp(ctx,$('region.now sides',{line,F,edge},r=>line(...r)*smooth(F.lo(r)-.05,edge(r),r[1])),o,.62);if(side)out.strands.push(side)
 const t=top(r3=>0,o,{line:$('spot.now top',{line,edge},(x,y,z)=>{const r=[x,y,z],d=line(x,y,z);return d?d*smooth(edge(r)-.10,edge(r)+.05,y):d}),edge});out.strands.push(...[t.strands||t].flat().filter(Boolean));out.meshes.push(...(t.meshes||[]));return out}
const lineOf=(line,F)=>F?F.line:line
/* The scissors above the ears when there is no fade. */
const scissor=(ears=7.38,burns=7.10,nape=6.70)=>$('high.now here',{burns,ears,nape},(r,g)=>{const az=Math.atan2(Math.abs(r[0]),r[2]-.5),lo=az<1.36?mix(7.0,burns-.03,smooth(.8,1.05,az)):az<1.95?ears:mix(ears,nape,smooth(1.95,2.3,az));return r[1]-lo-(g.a-.5)*.05-(g.rest[1]-lo)*g.b**1.5*.6})
const sideOf=p=>p==='right'?-1:p==='centre'||p==='center'?0:1
const words=(h,d)=>{const q={...d,...h};q.tidy=clamp(q.tidy??.6);q.mess=h.mess??mix(.75,.05,q.tidy);q.volume=clamp(q.volume??.5);q.wave=clamp(q.wave??0);return q}
/* Short curly and coily tops: springs, in the volume the scissors left. */
const springTop=(ctx,h,line,{L,edge,shape=1,name='top'})=>{const C=SI.coily,HD=C.head(ctx),S=HD.S,w=h.wave,coil=smooth(.45,1,w),at=$('spot.now here',{line},(x,y,z)=>(line(x,y,z)-.10)*.22),reg=C.region(ctx,at,6.6,.010),n=ctx.noise;
 // Beyond the hairline, at is -.022. Even a narrow crest must not
 // carry the dark base mesh across the rest of the face.
 const taper=clamp(+h.taper||0),back=clamp(+h.back_taper||0)
 // The band of a cap holds the long top down. A short cut
 // shows only the clipped ends below it, even with tight curls.
 const capped=ctx.covers.length&&/^now-(quiff|crop|side-part|undercut|crew)$/.test(h.style)
 const brim=capped?clamp(.01*(h.sides_mm??9)/Math.max(.01,L),.10,.40):1
 const scale=q=>{
  const side=Math.abs(q.rest[0])/(.62*(h.width||.35))
  const edge=h.style==='now-mohawk'?smooth(-.005,.086,q.d):1
  return edge*brim*mix(1,smooth(1.05,.10,side),taper)*mix(1,smooth(-.23,.20,q.rest[2])*smooth(6.76,7.44,q.rest[1]),back)
 }
 const inset=h.style==='now-mohawk'?q=>.06*smooth(.109,.015,q.H):null
 const b=C.mass(ctx,{...h,coil},{name,reg,inset,coil:mix(.35,1,coil),fine:mix(.075,.018,Math.pow(coil,.6)),len:q=>L*S*scale(q)*mix(.55,1,smooth(-.05,.18,q.d))*(1+(n(q.x*6+4,q.z*6)-.5)*.35),grow:q=>unit(HD.dir(q.x*.8+(sideOf(h.part)*.25)*smooth(.2,.8,q.z),q.y+.25*shape,q.z*.85)),clump:.8,loose:mix(.8,.62,coil),fluff:.07,stray:.07,cover:mix(1.5,2.1,coil),layer:mix(.16,.09,coil),reach:mix(.20,.125,coil),turns:mix(1.0,2.4,coil),shine:mix(.12,.05,coil),lift:1});return b}
/* ------------------------------------------------------------ the list ------------------------------------------------------------ */
const LIST=[],COMMON={volume:[0,1],wave:[0,1],tidy:[0,1],thick:[0,1]},FRINGES=['none','blunt','wispy','curtain','side','micro'],PARTS=['none','left','centre','right'],FADE=['none','taper','low','mid','high']
const WAVES={lock_variety:[0,1],wave_diameter_mm:[2,42],wave_pitch_mm:[10,150],wave_start_mm:[0,75],clumping:[0,1],curl_frizz:[0,1]}
const FALL={...WAVES,lock_mm:[4,14],crossing:[0,1],tip_spread_mm:[0,40],flyaways:[0,1],flyaway_mm:[1,55],roll_l_mm:[0,30],roll_r_mm:[0,30]}
const now=(id,name,who,from,to,start,set,make)=>{const k='now-'+id;if(['flow','bob','lob','long','layers','shag','curtain'].includes(id))set={...set,...FALL}
 else if(['crew','crop','pixie','quiff','slick','undercut','side-part','receding','ponytail','coils','twist-out'].includes(id))set={...set,...WAVES}
 else if(['messy-bun','bun','claw-clip'].includes(id))set={...set,lock_variety:[0,1]}
 if(['quiff','crop','side-part','pixie'].includes(id))set={...set,front_feather:[0,1]}
 if(['ponytail','messy-bun','bun','claw-clip'].includes(id))set={...set,part_width_mm:[0,6],brow_drop_l_mm:[0,55],brow_drop_r_mm:[0,55]}
 LIST.push({id:k,name,for:who,from,to,start,set:{...set,...Object.fromEntries(Object.entries(COMMON).filter(([q])=>set[q]!==null))}});styles[k]=(ctx,h)=>make(ctx,words(h,start))}
const asWomen=(ctx,h,style,o)=>SI.hairstyles[style](ctx,{...h,style,part:sideOf(h.part)*.62,mess:h.mess,...o})
const FR=h=>h.fringe&&h.fringe!=='none'?{fringe:true,fringeKind:h.fringe}:{fringe:false}
const below=(h,min=-.1)=>Math.max(min,h.length_cm/10-2.45)
/* Curly hair that hangs: corkscrews from the long hair of the world file. */
const curly=(ctx,h,o={})=>SI.hairstyles.h_long(ctx,{...h,style:'h_long',curl:h.wave,length_cm:h.length_cm*mix(1,.80,smooth(.5,1,h.wave)),part:h.part==='none'?'centre':h.part,fringe_cm:h.fringe&&h.fringe!=='none'?({blunt:7,wispy:7,curtain:10,side:9,micro:4}[h.fringe]):0,...o})
const CURL=.47
now('bob','Bob','any',1964,2026,{length_cm:29,part:'left',fringe:'none',ends:'in',tidy:.75},{length_cm:[20,34],part:PARTS,fringe:FRINGES,ends:['in','straight','out'],slant:[0,1]},(ctx,h)=>h.wave>CURL?curly(ctx,h):asWomen(ctx,h,'w-bob',{length:below(h),wave:h.wave*1.7,volume:h.volume,slant:(h.slant||0)*.6,...FR(h)}))
now('lob','Long bob','any',2008,2026,{length_cm:38,part:'left',fringe:'none',wave:.22,ends:'straight',tidy:.5},{length_cm:[33,44],part:PARTS,fringe:FRINGES,ends:['in','straight','out']},(ctx,h)=>h.wave>CURL?curly(ctx,h):asWomen(ctx,h,'w-long',{length:below(h),wave:h.wave*1.9,waveSize:.8,volume:h.volume,front:.65,layers:.10,even:.07,...FR(h)}))
now('long','Long and loose','any',1966,2026,{length_cm:58,part:'centre',fringe:'none',wave:.15,tidy:.6},{length_cm:[40,90],part:PARTS,fringe:FRINGES,layers:[0,1],behind:[0,1]},(ctx,h)=>h.wave>CURL?curly(ctx,h,{in_front:(h.behind||0)>.6?'none':'both'}):asWomen(ctx,h,'w-long',{length:below(h),wave:h.wave*1.9,volume:h.volume,layers:(h.layers??.3)*1.0,front:mix(.7,0,h.behind||0),...FR(h)}))
now('layers','Layered','any',1974,2026,{length_cm:48,part:'left',fringe:'curtain',wave:.18,layers:.8,tidy:.55},{length_cm:[34,70],part:PARTS,fringe:FRINGES,layers:[.3,1]},(ctx,h)=>h.wave>CURL?curly(ctx,h):asWomen(ctx,h,'w-long',{length:below(h),wave:h.wave*1.9,volume:.35+h.volume*.7,layers:h.layers*2.1,front:.6,ends:'out',even:.30,...FR(h)}))
now('shag','Shag','any',1970,2026,{length_cm:36,part:'centre',fringe:'wispy',wave:.28,tidy:.2,layers:1},{length_cm:[28,48],part:PARTS,fringe:FRINGES},(ctx,h)=>h.wave>CURL?curly(ctx,h):asWomen(ctx,h,'w-long',{length:below(h),wave:h.wave*2,waveSize:.6,volume:.5+h.volume*.8,layers:1.6,front:.55,even:.38,ends:'out',...FR(h)}))
now('curtain','Curtains, chin length','any',1990,2026,{length_cm:24,part:'centre',wave:.15,tidy:.5},{length_cm:[16,32],part:['left','centre','right']},(ctx,h)=>{if(h.wave>CURL)return curly(ctx,h);if(h.length_cm>25)return asWomen(ctx,h,'w-long',{length:below(h,-.35),wave:h.wave*1.9,volume:h.volume,front:.7,even:.12,fringe:false});const M=SI.mane,o=M.settled(ctx,{...h,part:sideOf(h.part)});const low=(24-h.length_cm)*.045;return{strands:[M.kit.long(ctx,o,{px:.10*sideOf(h.part),partEnd:.3,over:.10+.12*h.volume,sides:.08+.05*h.volume,back:.12,open:.05,sideBack:.30,ends:table([0,7.30+low],[.6,7.18+low],[.85,7.0+low],[1.1,6.92+low],[1.4,6.98+low],[1.9,6.85+low*.7],[2.4,6.66],[3.1,6.58]),len:2.0,K:20,wave:h.wave*2.2,waveSize:.7,rough:.14+.2*h.mess,taper:.7,lock:.55,locks:180,burns:7.1,nape:6.62,frizz:.08+.2*h.mess})]}})
now('pixie','Pixie','any',1960,2026,{length_cm:7,sides_mm:20,part:'left',tidy:.45,sweep:.6},{length_cm:[3,12],sides_mm:[3,50],part:['left','right','none'],sweep:[0,1],ears:[0,1]},(ctx,h)=>h.wave>CURL?cutOf(ctx,h,(line,o)=>springTop(ctx,h,line,{L:h.length_cm*.05})):asWomen(ctx,h,'w-pixie',{part:h.part==='none'?false:sideOf(h.part)*.7,length:h.length_cm*.095,nape:.10+h.length_cm*.018,sweep:(h.sweep??.6)*(h.part==='right'?-1:1),volume:h.volume*.8,wave:h.wave*2,ears:(h.ears||0)>.5}))
now('ponytail','Ponytail','any',1955,2026,{length_cm:45,at:'high',part:'none',fringe:'none',wave:.1,tidy:.7},{length_cm:[28,75],at:['nape','low','mid','high','top'],part:PARTS,fringe:FRINGES,swing_mm:[-120,120],throw_mm:[0,85],return_mm:[0,90],fan_mm:[24,240],tail_depth_mm:[15,160],fan_drop_mm:[45,250],tie_height_mm:[-50,95],tie_out_mm:[4,36],tie_width_mm:[1,24],tail_shine:[0,1],tail_start_cm:[0,55],tail_natural:[0,1],tail_scatter:[0,1],tail_split:[0,1],tail_wisps:[0,1],tail_curl:[0,1],tail_layers:[0,1],strands:[0,1]},(ctx,h)=>h.wave>.85&&[h.fan_mm,h.tail_depth_mm,h.throw_mm,h.return_mm,h.swing_mm,h.tail_curl,h.tail_layers,h.fan_drop_mm,h.tail_wisps,h.tail_scatter,h.tail_split,h.tail_col,h.tail_shine,h.tail_hook_mm,h.clip_length_mm,h.wave_diameter_mm,h.wave_pitch_mm,h.wave_start_mm,h.clumping,h.curl_frizz].every(v=>v==null)?puff(ctx,h):asWomen(ctx,h,'w-ponytail',{at:h.at,part:h.part==='none'?false:sideOf(h.part)*.62,length:Math.max(.5,h.length_cm/10-1.6),wave:h.wave*1.6,tie:h.tie||h.tieCol||h.paint?.band,...FR(h)}))
// A twist held with a sprung clip. Measure up from the eyes, solve
// for the tie on the scalp, wind up and fold the loose ends back down.
now('claw-clip','Twist with a claw clip','any',1988,2026,{clip_height_mm:25,ends_mm:65,part:'none',fringe:'none',wave:.2,tidy:.6},{clip_height_mm:[-30,65],ends_mm:[0,180],part:PARTS,fringe:FRINGES},(ctx,h)=>{
 const W=SI.women,w=W.start(ctx,h),HD=w.HD,S=w.S,p=h.part==='none'?false:sideOf(h.part)*.62
 if(ctx.covers.length||!SI.grown?.tied)return asWomen(ctx,h,'w-bun',{at:'mid',part:p,size:.2,...FR(h)})
 const K=W.tieSpot(ctx,HD,clamp(h.clip_height_mm,-30,65),.075*S)
 const part=p===false?null:W.parting(ctx,p),b=SI.grown.tied(ctx,{...h,...FR(h)},{w,K,part,gather:.14,loose:w.mess,name:'clip'})
 const r=ctx.rnd('clip'),twist=[],tails=[],back=mul(HD.F,-1),at=(x,y,z)=>add(add(add(b.at,HD.R,x*S),HD.U,y*S),back,z*S)
 const drop=clamp(h.twist_down_mm||0,0,85)*.01
 const height=.18+h.volume*.15,L=clamp(h.ends_mm,0,180)*.01
 for(let i=0;i<10;i++){
  const u=(i+.5)/5-1,a=i*TAU/10,y=height+.075*r(),pts=[]
  for(let k=0;k<=20;k++){
   const t=k/20,d=a+4*t,turn=t*Math.PI
   if(drop){
    const sway=.126*Math.sin(d),u=drop*Math.sin(turn)
    // Follow the skull down from a high clip towards the nape.
    const side=unit(cross(HD.R,b.out)),p=add(add(b.at,side,-u),HD.R,sway)
    const v=unit(HD.local(p))
    pts.push(HD.world(...v,HD.skin(...v)+(.123+.061*Math.cos(d))*S))
   }else pts.push(at(.10*Math.sin(d),y*Math.sin(turn)+.038*Math.cos(d),.05+.12*Math.sin(turn-.65)+.08*t+.058*Math.cos(d)))
  }
  twist.push({pts,r:.088+.03*r(),n:720,twist:.5,frizz:.06+.1*w.mess,taper:.3})
  if(L>.005){
   const f=.67+.47*r(),drift=(r()-.5)*.24,start=pts[20],down=[0,-1,0],ends=[start]
   for(let j=1;j<=14;j++){
    const t=j/14
    let v=add(add(add(start,down,L*f*t),HD.R,(u*.14+drift)*t),back,L*t*(.26+.2*r()*.06)+.025*Math.sin(t*5+a))
    const gap=ctx.solid.at(...v)
    if(gap<.04)v=add(v,ctx.solid.out(...v),.04-gap)
    ends.push(v)
   }
   tails.push({pts:ends,r:t=>.039*smooth(1.1,.38,t),n:145,ragged:.32,taper:.94,frizz:.26+.4*w.mess})
  }
 }
 b.strands.push(W.ropes(ctx,h,twist,{name:'twist',K:22,width:.0018}))
 if(tails.length)b.strands.push(W.ropes(ctx,h,tails,{name:'tips',K:16,width:.0011}))
 if(h.clip_length_mm>0||h.clip_angle_deg!=null||h.clip_width_mm!=null){
  W.claw(ctx,h,HD,b,K)
  return b
 }
 const mat=ctx.fabric('plastic',{col:h.clip_col||h.paint?.band||'#181519',id:31})
 const bar=(P,d)=>b.meshes.push(SI.tube(P,d*S,{sides:9,mat}))
 bar([at(-.09,0,.26),at(.09,0,.26)],.044)
 for(const s of [-1,1]){
  const spine=[]
  for(let j=0;j<=8;j++){
   const t=j/8,x=s*(.025+.26*t),d=.265-.16*t*t
   spine.push(at(x,0,d))
   if(j%2===0)bar([at(x,0,d),at(x,.022,d-.08),at(x,.07,d-.19)],.016)
  }
  bar(spine,.05)
  bar([at(.02*s,0,.25),at(.05*s,.02,.31),at(.10*s,.02,.36)],.038)
 }
 return b
})
now('messy-bun','Loose bun','any',1998,2026,{length_cm:45,at:'high',part:'none',fringe:'none',wave:.2,tidy:.2},{at:['low','mid','high','top'],size:[.6,1.5],part:PARTS,fringe:FRINGES,strands:[0,1]},(ctx,h)=>{const b=asWomen(ctx,h,'w-bun',{onGather:true,at:h.at,part:h.part==='none'?false:sideOf(h.part)*.62,size:.31*(h.size||1),...FR(h)}),k=h.strands??mix(.9,.1,h.tidy);if(k>.05&&!ctx.fineRoots)b.strands.push(wisps(ctx,h,k));return b})
now('half-up','Half up','any',1965,2026,{length_cm:52,part:'none',wave:.2,tidy:.55,fringe:'none'},{length_cm:[34,80],fringe:FRINGES,knot:[0,1]},(ctx,h)=>{const b=asWomen(ctx,h,'w-girl-loose',{ribbon:false,length:below(h),wave:h.wave*1.8,front:.35,fringe:h.fringe!=='none',fringeKind:h.fringe,part:false}),W=SI.women,HD=W.headOf(ctx),K=unit([0,.52,-.85]),h0=W.tieDepth(HD,K,b.strands),c=HD.world(...K,HD.skin(...K)+h0*HD.S);if(!(ctx.covers.length&&ctx.covered(c)>-.02)){const w={HD,S:HD.S,thick:1,mess:h.mess};if(h.knot>.5)b.strands.push(W.ropes(ctx,h,W.bun(ctx,w,K,.22,{mess:.6,h0}),{name:'half',K:20}));b.meshes.push(band(ctx,h,c,HD.dir(...K),.10*HD.S,.022*HD.S))}return b})
now('mullet','Mullet','any',1972,2026,{length_cm:22,tidy:.4,wave:.2,volume:.55},{length_cm:[14,34],part:PARTS,fade:['none','taper','low','mid']},(ctx,h)=>{const k=SI.mane.kit,drop=table([0,7.4],[1.5,7.3],[1.9,7.05],[2.3,6.3-(h.length_cm-14)*.04],[3.1,6.2-(h.length_cm-14)*.045]);const tail=(line,o,F)=>{const L=$('spot.now tail',{line},(x,y,z)=>line(x,y,z)*smooth(.42,.05,z)*smooth(8.35,7.9,y));return k.long(ctx,o,{line:L,px:0,partEnd:9,name:'tail',over:.10,sides:.09,back:.55,ends:drop,len:2.4,K:20,wave:h.wave*2,waveSize:.6,rough:.30,taper:.85,lock:.7,locks:120,count:22000,frizz:.1+.2*h.mess,flare:.15})};const base=SI.mane.hairline(SI.mane.settled(ctx,{burns:7.14,nape:6.6,...h}),ctx.noise);
 const b=cutOf(ctx,h,(line,o,F)=>k.natural(ctx,o,{line:lineOf(line,F),high:$('high.now-mullet',{h},([x,y,z])=>mix(.045,.10+.14*h.volume,smooth(7.65,8.1,y))),stand:.6,swirl:.3,down:.8,forward:.15,sweep:.45,tousle:.2+.5*h.mess,tousleTop:true,cut:null,len:$('high.now-mullet len',{},r=>mix(.16,.50,smooth(7.6,8.1,r[1]))),lock:.7,locks:230,clump:.6,wave:h.wave*2,waveSize:.45,scalp:.6,cutAt:F?null:table([0,7.62],[.8,7.55],[1.05,7.2],[1.36,7.40],[1.9,7.35],[2.3,6.9],[3.1,6.7])}),{fade:'none'});b.strands.push(tail(base,SI.mane.settled(ctx,h)));return b})
// A clipped head shows single roots. Keep the same total number
// of hairs when several grow together from the same place.
const clipOptions={cluster:[1,4],shaft_mm:[0,.22],density:[.2,2],front_density:[0,1.5],side_density:[0,1.5],edge_mm:[0,36]}
// The same gradual fade for the clipped shafts and the roots visible
// under the skin. A broad transition starts at the old hairline.
// The scissor line is a distance on the rest scalp. Only the
// clipped hairs use a density field, so convert at their boundary.
function clippedBurns(h,edge){
 if(!SI.grown?.burnsOf)return edge
 const base=(x,y,z)=>(edge(x,y,z)-.5)*.12
 const at=SI.grown.burnsOf(h,base)
 if(at===base)return edge
 return(x,y,z)=>y<7.6&&z>.48&&z<1.18&&Math.abs(x)>.52?clamp(.5+at(x,y,z)/.12):edge(x,y,z)
}
// Ease the cut down to half a millimetre where it meets the ear.
// Keep the long strip up the middle and the nape separate.
function earFade(h){
 const depth=clamp(h.temple_fade_mm??(h.style==='now-mohawk'?32:15),0,38)*.01
 return ([x,y,z])=>{
  if(!depth)return 1
  const side=smooth(.41,.64,Math.abs(x))*smooth(.08,.38,z)*smooth(1.13,.94,z)
  const rim=Math.hypot(z-.49,Math.max(0,y-7.17))-.19
  const up=Math.min(rim,.52*(y-7.22))
  return mix(1,smooth(-.04,depth,up),side)
 }
}
const clippedLine=(ctx,h,o)=>{
 const edge=SI.mane.hairline(o,ctx.noise),reach=clamp(h.edge_mm||0,0,36)*.01
 // Clip round the top of the helix. The fade starts here, following
 // the curve down behind the ear and into the sideburn.
 const rim=clamp(h.ear_clear_mm??4,0,12)*.01
 const rimLine=h.style!=='now-buzz'?edge:(x,y,z)=>{
  const was=edge(x,y,z),ax=Math.abs(x)
  if(y>7.72||y<6.87||z<.1||z>.90||ax<.47)return was
  const rear=.30+.135*smooth(7.14,7.36,y)
  if(ax>.70&&y<7.35&&z>rear&&z<.68)return 0
  const w=smooth(.47,.60,ax)*smooth(.05,.25,z)*smooth(.91,.78,z)*smooth(7.82,7.62,y)*smooth(6.95,7.21,y)
  const d=Math.hypot(z-.49,Math.max(0,y-7.17))-.16-rim
  return mix(was,smooth(-.003,.084,d),w)
 }
 // On a receding clip the crown and the bays at the temples
 // meet first at the forehead. Thin the remaining central
 // follicles together with the ones behind them.
 const loss=smooth(1.08,1.93,o.bald||0)
 const base=clippedBurns(h,rimLine)
 const burn=!loss||h.line==='sharp'?base:(x,y,z)=>{
  const top=smooth(7.56,7.99,y+.08*(ctx.noise(x*12+3,z*11)-.5))
  const centre=smooth(.63,.26,Math.abs(x))*smooth(-.23,.36,z)
  return base(x,y,z)*(1-loss*centre*top)
 }
 const silver=h.old||h.fine_mm===0?0:smooth(.25,.68,o.grey||0)
 const line=h.style!=='now-buzz'||h.line==='sharp'?burn:(x,y,z)=>{
  const taper=smooth(.50,.68,Math.abs(x))*smooth(.55,.70,z)*smooth(1.04,.84,z)*smooth(7.63,7.23,y)
  const d=burn(x,y,z)
  const grey=silver*smooth(.32,.68,z)*smooth(7.23,7.53,y)
  if(!grey||d>.95)return d*(1-.92*taper)
  // Silver tips over the forehead let the skin show through
  // a broader scattering of roots, including at the corners.
  const inside=burn(x,y+.105,z-.078)
  const fraction=.12+.22*ctx.noise(x*21+3,y*16-z*11)
  return mix(d,Math.max(d*(.73+.27*smooth(.36,.95,d)),inside*fraction),grey)*(1-.92*taper)
 }
 const front=clamp(h.front_density??1,0,1.5),side=clamp(h.side_density??1,0,1.5)
 if(!reach&&front===1&&side===1)return line
 return(x,y,z)=>{
  const d=line(x,y,z)
  if(d<=0)return 0
  const crown=(h.style==='now-buzz'?smooth(7.22,7.92,y)*smooth(.78,.44,Math.abs(x)):smooth(7.50,8.05,y))*smooth(-.36,.63,z)
  let roots=d
  if(reach){
   const below=line(x,y-reach*.5,z)
   roots=Math.min(d,.22*d+.51*below+.27*line(x,y-reach,z))
  }
  return roots*mix(side,front,crown)
 }
}
const clipRoots=(h,n,width)=>{
 const kids=Math.round(clamp(h.cluster??4,1,4))
 return{kids,even:kids===1,swell:width*1.95,width:h.shaft_mm>0?.005*clamp(h.shaft_mm,.04,.22):width,count:4*n/kids*clamp(h.density??1,.2,2)}
}
now('buzz','Buzz cut','any',1960,2026,{mm:6,fade:'none'},{mm:[1,15],sides_mm:[0,15],...clipOptions,fade:FADE,wave:null,volume:null,tidy:null},(ctx,h)=>{
 const M=SI.mane,o=M.settled(ctx,{burns:ctx.female?7.24:7.14,nape:6.68,...h}),line=clippedLine(ctx,h,o)
 const F=fadeOf(h.fade),L=clamp(h.mm,.5,20)/100,coil=smooth(.6,1,coilOf(h))
 // The tint already follows every root, including those next to the ear.
 ctx.fineRoots=true
 const side=h.sides_mm==null?L:clamp(h.sides_mm,0,15)*.01
 // The comb leaves a little stubble under even a high fade.
 const gradient=r=>F?smooth(Math.min(7.24,F.lo(r)-.09),F.hi(r)+.03,r[1]):1
 const along=earFade(h)
 // The clippers lie flatter around the ear and low on the nape.
 const close=h.sides_mm==null?.64*side:side
 const soft=h.line==='sharp'||h.old?0:smooth(0,9,h.fine_mm??9)
 const silver=soft?smooth(.28,.78,o.grey||0):0
 const lane=r=>ctx.noise(10*r[0]+5*r[2],13*r[1]-3*r[2])-.5
 const bevel=r=>soft*smooth(.38,.81,r[2])*smooth(7.28,7.66,r[1])*(1-smooth(.08,.98,line(...r)+.32*lane(r)))
 const edgeFade=r=>silver&&silver*smooth(.36,.74,r[2])*smooth(7.21,7.58,r[1])*(1-smooth(.16,.97,line(...r)))
 // The last passes of the clipper lie flatter on the nape
 // and taper towards it, even where no fade was requested.
 const nape=r=>soft*smooth(.31,-.15,r[2])*smooth(7.46,6.69,r[1])
 const cut=r=>(1+silver*.93*lane(r))*(1-.53*bevel(r))*(1-.51*nape(r))*mix(close,L,smooth(7.45,8.17,r[1]))*(.12+.88*gradient(r))*(.18+.82*along(r))
 M.tintScalp(ctx,r=>line(...r)*(1-.94*silver*bevel(r))*(1-.60*nape(r))*(.32+.68*gradient(r))*(.35+.65*along(r)),o,mix(.29,.64,smooth(.01,.08,L)))
 // The bevel on the crown catches the lamp. Separate the short
 // undercut so its shaved ends stay matte above the ears.
 // A tight curl exposes gaps between clusters on a short clip.
 // Keep the same number of hairs, each with its own follicle.
 const roots=h.cluster==null&&coil>.6?{...h,cluster:1}:h
 const buzz={name:'buzz',region:r=>line(...r)*(1-.46*edgeFade(r))*(1-.42*nape(r))*(.56+.44*gradient(r))*(.42+.58*along(r)),len:cut,flow:r=>{const w=M.whorl(r,.10,1.35),d=smooth(8.06,7.57,r[1])
  const bend=ctx.noise(r[0]*5,r[2]*4+r[1]*2)-.5
  return[w[0]+bend*.72+.84*silver*lane(r),w[1]-d*.9,w[2]+.16*(1-d)]
 },stand:mix(.55,.38,smooth(.03,.12,L)),coil,...clipRoots(roots,h.cluster===1?7600:6000,.00080-.00024*silver),tint:M.tintOf(o)}
 const region=buzz.region
 if(!side||side>.08||h.line==='sharp'||h.old)return{strands:[SI.stubble(ctx,buzz)].filter(Boolean)}
 const top=r=>smooth(7.71,7.91,r[1])
 const cap=SI.stubble(ctx,{...buzz,region:r=>region(r)*top(r)})
 const sides=SI.stubble(ctx,{...buzz,name:'buzz sides',region:r=>region(r)*(1-top(r))})
 if(cap)cap.mat.hair.crown=true
 return{strands:[cap,sides].filter(Boolean)}
})
now('crew','Crew cut','any',1960,2026,{length_cm:2.2,fade:'low',sides_mm:6,tidy:.7},{length_cm:[1,4],fade:FADE,sides_mm:[0,15]},(ctx,h)=>cutOf(ctx,h,(line,o,F)=>h.wave>CURL?springTop(ctx,h,lineOf(line,F),{L:h.length_cm*.07}):SI.mane.kit.natural(ctx,o,{line:lineOf(line,F),high:$('high.now-crew',{h},([x,y,z])=>mix(.03,h.length_cm*.075,smooth(7.72,8.12,y))),stand:.82,swirl:.4,down:.8,forward:.10,sweep:.25*sideOf(h.part),tousle:.10+.3*h.mess,tousleTop:true,len:$('high.now-crew len',{h},r=>h.length_cm*.1*mix(.45,1,smooth(7.65,8.05,r[1]))*mix(1,1.25,smooth(.95,1.25,r[2]))),K:8,lock:.35,locks:420,clump:.4,along:2.2,wisps:5200,count:46000,wave:h.wave,scalp:.75,stiff:.7,cut:null,cutAt:null})))
now('crop','Textured crop','any',2014,2026,{length_cm:5,fringe:'blunt',fade:'mid',sides_mm:5,tidy:.45},{length_cm:[3,8],fade:FADE,sides_mm:[0,40],fringe:['blunt','side','none']},(ctx,h)=>cutOf(ctx,h,(line,o,F)=>h.wave>CURL?springTop(ctx,h,lineOf(line,F),{L:h.length_cm*.055,shape:.6}):SI.mane.kit.natural(ctx,o,{line:lineOf(line,F),high:$('high.now-crop',{h},([x,y,z])=>mix(.04,.07+h.volume*.16,smooth(7.70,8.10,y))),stand:.55,swirl:.3,down:.7,forward:h.fringe==='none'?.1:.95,sweep:(h.fringe==='side'?.7:.18)*sideOf(h.part||'left'),tousle:.35+.4*h.mess,tousleTop:true,len:$('high.now-crop len',{h},r=>h.length_cm*.1*mix(.55,1,smooth(7.7,8.05,r[1]))),K:11,lock:.75,locks:260,clump:.68,along:1.8,wave:.25+h.wave*1.5,waveSize:.35,scalp:.7,stiff:.45,cutAt:table([0,7.72],[.55,7.70],[.9,7.55],[1.1,7.2],[1.36,7.38],[1.9,7.3],[2.4,6.8],[3.1,6.7]),rough:.10})))
now('side-part','Side parting','any',1960,2026,{length_cm:9,part:'left',fade:'taper',sides_mm:10,tidy:.8},{length_cm:[5,14],part:['left','right'],fade:FADE,sides_mm:[3,40]},(ctx,h)=>cutOf(ctx,h,(line,o,F)=>h.wave>CURL?springTop(ctx,h,lineOf(line,F),{L:h.length_cm*.045}):SI.mane.kit.parted(ctx,{...o,part:sideOf(h.part)},{line:lineOf(line,F),over:.07+.13*h.volume,sides:.04,back:.40,backSmall:.45,sideBack:.4,open:.7,wave:h.wave*1.8+.1,quiff:.05+.07*h.volume,len:$('high.now-side-part len',{h},r=>mix(.16,h.length_cm*.1,smooth(7.6,8.0,r[1]))),lock:.45,locks:250,clump:.5,frizz:.04+.2*h.mess,shine:.12,scalp:.6,taper:.7,cut:F?null:undefined,weight:7.15})))
now('quiff','Quiff','any',1960,2026,{length_cm:9,fade:'low',sides_mm:9,volume:.6,tidy:.65},{length_cm:[6,14],fade:FADE,sides_mm:[0,40]},(ctx,h)=>cutOf(ctx,h,(line,o,F)=>h.wave>CURL?springTop(ctx,h,lineOf(line,F),{L:h.length_cm*.06,shape:1.6}):SI.mane.kit.brushed(ctx,o,{line:lineOf(line,F),over:.08+.10*h.volume,sides:.04,quiff:.12+.30*h.volume,fan:.15,drop:.12,rise:.10,stand:.82,stiff:.62,len:$('high.now-quiff len',{h},r=>mix(.20,h.length_cm*.1,smooth(7.65,8.0,r[1]))*mix(.75,1.1,smooth(.4,1.2,r[2]))),lock:.6,locks:180,clump:.6,wave:.25+h.wave*1.8,waveSize:.6,frizz:.05+.2*h.mess,scalp:.6,cut:F?undefined:scissor()})))
now('slick','Slicked back','any',1960,2026,{length_cm:12,fade:'taper',sides_mm:12,volume:.25,tidy:.9,shine:.22},{length_cm:[7,18],fade:FADE,sides_mm:[0,20]},(ctx,h)=>cutOf(ctx,h,(line,o,F)=>SI.mane.kit.brushed(ctx,o,{line:lineOf(line,F),over:.05+.16*h.volume,sides:.035,quiff:.10*h.volume,drop:.05,len:$('high.now-slick len',{h},r=>mix(.25,h.length_cm*.1,smooth(7.6,7.95,r[1]))),lock:.35,locks:200,clump:.45,wave:.1+h.wave*1.8,frizz:.02+.2*h.mess,scalp:.6,cut:F?$('high.now-slick cut',{F},(r,g)=>r[1]-F.edge(r)+.10-.06*g.a):scissor(7.36,7.12,6.62)})))
now('undercut','Undercut','any',1985,2026,{length_cm:13,part:'left',fade:'high',sides_mm:3,volume:.5,tidy:.7},{length_cm:[8,20],part:['left','right','none'],fade:['mid','high'],sides_mm:[0,12]},(ctx,h)=>cutOf(ctx,h,(line,o,F)=>h.wave>CURL?springTop(ctx,h,lineOf(line,F),{L:h.length_cm*.05}):h.part==='none'?SI.mane.kit.brushed(ctx,o,{line:lineOf(line,F),over:.09+.12*h.volume,sides:.05,quiff:.12*h.volume,drop:.05,len:$('high.now-undercut len',{h},()=>h.length_cm*.1),lock:.5,wave:.2+h.wave*2,frizz:.04+.2*h.mess,cut:$('high.now-undercut cut',{F},(r,g)=>r[1]-F.edge(r)+.16-.12*g.a)}):SI.mane.kit.parted(ctx,{...o,part:sideOf(h.part)},{line:lineOf(line,F),over:.09+.15*h.volume,sides:.06,back:.30,backSmall:.5,open:.6,quiff:.06+.08*h.volume,len:$('high.now-undercut len 2',{h},r=>h.length_cm*.1),wave:.2+h.wave*2,lock:.6,locks:200,clump:.6,frizz:.05+.2*h.mess,cut:$('high.now-undercut cut 2',{F},(r,g)=>r[1]-F.edge(r)+(g.side===1?.24:.10)-.14*g.a)})))
now('mohawk','Mohawk','any',1977,2026,{length_cm:9,width:.35,fade:'high',sides_mm:2,tidy:.7},{length_cm:[1,22],width:[.15,.6],sides_mm:[0,8],spikes:[0,1],taper:[0,1],back_taper:[0,1]},(ctx,h)=>{const M=SI.mane,o=M.settled(ctx,{burns:7.2,nape:6.7,...h}),line=clippedBurns(h,M.hairline(o,ctx.noise)),wd=h.width*.62,strip=$('place.now strip',{wd},r=>smooth(wd+.05,wd-.03,Math.abs(r[0]))*(r[1]>6.7?1:0)),L=clamp(h.sides_mm,0,20)/100,H=h.length_cm*.1,n=ctx.noise
 const along=earFade(h)
 const out=[SI.stubble(ctx,{name:'mohawk',region:r=>line(...r)*(1-strip(r))*(.21+.79*along(r)),
  len:r=>mix(Math.min(.005,L),L,along(r))*smooth(6.75,7.4,r[1]),flow:flowSide,width:.00064,kids:2,count:12800,tint:M.tintOf(o)})]
 M.tintScalp(ctx,r=>line(...r)*(1-strip(r)*.4)*(.28+.72*along(r)),o,mix(.19,.42,smooth(0,.05,L)))
 if(h.wave>CURL){const b=springTop(ctx,h,$('spot.now here 2',{line,strip},(x,y,z)=>line(x,y,z)*strip([x,y,z])),{L:H*.6,shape:2});return{meshes:b.meshes,strands:[...out,...b.strands].filter(Boolean)}}
 out.push(SI.comb(ctx,{name:'crest',tint:M.tintOf(o),count:26000,wisps:1900,K:14,region:$('region.now-mohawk 2',{line,strip},r=>line(...r)*strip(r)),flow:$('flow.now-mohawk',{},(r,g)=>{const l=unit([r[0]*-1.1,r[1]-7.35,(r[2]-.45)*.95]);return[l[0],l[1]+.2,l[2]]}),high:$('high.now-mohawk',{H},()=>H*1.2),stand:.97,stiff:.96,rise:.05,len:$('len.now-mohawk',{H},g=>H*mix(.55,1,smooth(6.8,7.7,g.rest[1]))*(.88+.2*g.a)),lock:mix(.55,.95,h.spikes||0),locks:mix(120,34,h.spikes||0),clump:mix(.5,.9,h.spikes||0),spread:.05,sag:.1*smooth(1,2.2,H),wave:h.wave,frizz:.03+.15*h.mess,ragged:.12,taper:.5,width:.0022}));return{strands:out.filter(Boolean)}})
now('flow','Grown out, brushed back','any',1968,2026,{length_cm:24,wave:.3,volume:.5,tidy:.45},{length_cm:[15,38]},(ctx,h)=>{if(h.wave>CURL)return curly(ctx,h,{part:'centre'});const M=SI.mane,o=M.settled(ctx,h),e=(h.length_cm-15)*.05;return{strands:[M.kit.brushed(ctx,o,{over:.07+.14*h.volume,sides:.07+.08*h.volume,quiff:.03+.08*h.volume,ends:table([0,7.05-e],[1.2,6.95-e],[1.9,6.75-e],[3.1,6.55-e]),drop:.3,len:$('high.now-flow len',{},()=>3),wave:.2+h.wave*2,waveSize:.75,rough:.32,taper:.85,lock:.7,locks:140,frizz:.06+.35*h.mess})]}})
now('topknot','Top knot','any',2010,2026,{length_cm:30,fade:'none',tidy:.6,size:1},{size:[.6,1.4],fade:['none','low','mid','high'],sides_mm:[0,12]},(ctx,h)=>{const W=SI.women,HD=W.headOf(ctx),S=HD.S,K=unit([0,.86,-.50]),tie=[0,8.42,.02],b=cutOf(ctx,h,(line,o,F)=>SI.mane.kit.brushed(ctx,o,{line:lineOf(line,F),tie,over:.05+.06*h.volume,sides:.045,fan:0,drop:0,len:$('high.now-topknot len',{},()=>2.4),K:20,lock:.35,locks:170,clump:.35,wave:h.wave*1.5,frizz:.03+.25*h.mess,scalp:.55}),{fade:'none'}),h0=W.tieDepth(HD,K,b.strands),c=HD.world(...K,HD.skin(...K)+h0*S);if(ctx.covers.length&&ctx.covered(c)>-.05)return b;const w={HD,S,thick:1,mess:h.mess};if(h.wave>.8)b.strands.push(...ball(ctx,h,c,HD.dir(...K),.24*S*(h.size||1)));else b.strands.push(W.ropes(ctx,h,W.bun(ctx,w,K,.24*(h.size||1),{h0,mess:.3+h.mess*.5}),{name:'topknot',K:20}));b.meshes.push(band(ctx,h,c,HD.dir(...K),.105*S,.022*S));return b})
now('receding','Receding, short sides','men',1960,2026,{length_cm:4,bald:2.2,fade:'taper',sides_mm:8,tidy:.7},{length_cm:[1,7],bald:[1,4],fade:FADE,sides_mm:[1,15]},(ctx,h)=>cutOf(ctx,h,(line,o,F)=>SI.mane.kit.natural(ctx,o,{line:lineOf(line,F),high:$('high.now-receding',{h},([x,y,z])=>mix(.035,.04+.09*h.volume,smooth(7.7,8.1,y))),stand:.5,swirl:.4,down:.8,forward:.35,sweep:.4,tousle:.15,len:$('high.now-receding len',{h},r=>h.length_cm*.1*mix(.4,1,smooth(7.6,8.05,r[1]))),K:9,lock:.4,locks:380,clump:.45,along:2,wave:h.wave,scalp:.45,count:44000,wisps:4600,cutAt:F?null:table([0,7.4],[1.05,7.1],[1.36,7.38],[1.9,7.3],[2.4,6.75],[3.1,6.66])})))
now('shaved','Shaved head','any',1960,2026,{mm:.4},{mm:[0,3],...clipOptions,wave:null,volume:null,tidy:null},(ctx,h)=>{const M=SI.mane,o=M.settled(ctx,{burns:ctx.female?7.24:7.14,nape:6.68,...h}),line=clippedLine(ctx,h,o),b=linear(o.col||'#5b4632'),dark=1-smooth(.02,.35,(b[0]+b[1]+b[2])/3)*(1-(o.grey||0))-.6*(o.grey||0),mm=clamp(h.mm,0,4);M.tintScalp(ctx,$('region.now bare',{line},r=>line(...r)),{...o,col:'#77757a',grey:0},.16+.34*dark+.08*mm);const s=mm>.15?SI.stubble(ctx,{name:'shaved',fan:[.004,.004,.004,.22],region:$('region.now-shaved',{line},r=>line(...r)*.9),len:$('high.now-shaved len',{mm},()=>mm/100),flow:r=>SI.mane.whorl(r,.1,.4),stand:.7,...clipRoots({...h,cluster:h.cluster??1},4200,.00032+.00017*smooth(.3,1.8,mm)),tint:M.tintOf(o)}):null;return{strands:s?[s]:[]}})
/* Tightly coiled and curly hair. */
const coils=h=>({...h,coil:h.wave<.35?1:mix(.55,1,smooth(.5,1,h.wave))})
now('afro','Afro','any',1960,2026,{length_cm:9,wave:1,shape:'round',fade:'none',line:'natural'},{length_cm:[1,22],shape:['round','picked_out','high','flat_top','tapered','parted'],fade:FADE,sides_mm:[0,15],line:['natural','sharp']},(ctx,h)=>{const F=fadeOf(h.fade),b=SI.hairstyles.h_coily(ctx,{...coils(h),style:'h_coily',part:h.shape==='parted'?h.part:undefined,...(F?{above:$('spot.now above',{F},(x,y,z)=>y-F.hi([x,y,z]))}:{})});if(F){const s=sidesOnly(ctx,h,F);if(s)b.strands.push(s)}return b})
now('twist-out','Twist-out','any',1995,2026,{length_cm:20,wave:.8,part:'none',volume:.5},{length_cm:[8,40],part:PARTS},(ctx,h)=>twistOut(ctx,h))
now('coils','Finger coils, short','any',1995,2026,{length_cm:6,wave:.9,fade:'none',volume:.5},{length_cm:[3,12],fade:FADE,sides_mm:[0,12],upright:[0,1],taper:[0,1],line:['natural','sharp','clipped'],front_strip_mm:[0,20]},(ctx,h)=>twistOut(ctx,h,{short:true}))
now('puff','Afro puff','any',1965,2026,{length_cm:14,wave:1,at:'high',two:'one'},{length_cm:[6,22],at:['mid','high'],two:['one','two']},(ctx,h)=>puff(ctx,h))
const TIES={none:'loose',low:'tied_back',mid:'tied_back',high:'topknot',topknot:'topknot',half_up:'half_up'}
const many=(kind,ctx,h,o={})=>{const F=fadeOf(h.fade),b=SI.hairstyles.h_braids_many(ctx,{...coils(h),coil:1,style:'h_braids_many',kind,n:h.n,length_cm:h.length_cm,part:h.part==='none'||!h.part?'none':h.part,gather:TIES[h.tie]||'loose',fringe_cm:h.fringe&&h.fringe!=='none'?8:0,...(F?{above:$('spot.now above 2',{F},(x,y,z)=>y-F.hi([x,y,z]))}:{}),...o});if(F){const s=sidesOnly(ctx,h,F);if(s)b.strands.push(s)}return b}
now('box-braids','Box braids','any',1980,2026,{length_cm:45,n:64,part:'centre',tie:'none',wave:1},{length_cm:[12,80],n:[24,90],part:PARTS,tie:['none','low','high','half_up'],beads:['none','ends','along'],fade:FADE},(ctx,h)=>many('plaits',ctx,h))
now('twists','Two-strand twists','any',1990,2026,{length_cm:12,n:70,part:'none',tie:'none',wave:1},{length_cm:[5,45],n:[30,90],part:PARTS,tie:['none','low','high','half_up'],fade:FADE},(ctx,h)=>many('twists',ctx,h))
now('locs','Locs','any',1970,2026,{length_cm:30,n:56,part:'none',tie:'none',wave:1},{length_cm:[6,85],n:[24,90],part:PARTS,tie:['none','low','high','half_up'],beads:['none','ends','along'],fade:FADE},(ctx,h)=>many('locs',ctx,h))
now('cornrows','Cornrows','any',1970,2026,{rows:9,way:'back',ends:'nape',length_cm:18,wave:1},{rows:[4,20],way:['back','up','side','forward_and_back'],ends:['nape','hanging','bun'],length_cm:[5,50],fade:['none','low','mid'],beads:['none','ends']},(ctx,h)=>SI.hairstyles.h_cornrows(ctx,{...coils(h),coil:1,style:'h_cornrows',ends_cm:h.length_cm}))
/* ------------------------------------------------------------ pieces ------------------------------------------------------------ */
const sidesOnly=(ctx,h,F)=>{
 const M=SI.mane,o=M.settled(ctx,{burns:ctx.female?7.24:7.14,nape:6.72,...h})
 const line=clippedBurns(h,M.hairline(o,ctx.noise)),L=clamp(h.sides_mm??5,0,20)/100,along=earFade(h)
 M.tintScalp(ctx,r=>line(...r)*smooth(F.lo(r)-.05,F.hi(r),r[1])*(.21+.79*along(r)),o,.55)
 return SI.stubble(ctx,{name:'sides',region:r=>line(...r)*smooth(F.hi(r)+.10,F.hi(r)-.01,r[1])*smooth(F.lo(r)-.10,F.lo(r)+.10,r[1])*(.38+.62*along(r)),
  len:r=>L*Math.pow(smooth(F.lo(r)-.06,F.hi(r)+.03,r[1]),1.35)*(.18+.82*along(r)),flow:flowSide,stand:.55,coil:1,width:.00076,kids:2,count:13200,tint:M.tintOf(o)})
}
/* What holds a tail: a band of cloth or elastic. */
const band=(ctx,h,at,out,R,r0)=>{const X=unit(cross(out,Math.abs(out[1])<.9?[0,1,0]:[1,0,0])),Y=cross(out,X),ring=[];for(let i=0;i<22;i++){const a=i/22*TAU;ring.push(add(add(at,X,Math.cos(a)*R),Y,Math.sin(a)*R))}return SI.tube(ring,r0,{closed:true,sides:8,mat:ctx.fabric('wool',{col:h.tieCol||h.tie_col||'#2c2a30',id:31})})}
/* A few long loose hairs that slipped out in front of the ears and at the nape. */
const wisps=(ctx,h,k)=>{const W=SI.women,HD=W.headOf(ctx);ctx.womanTris=null;return W.comb(ctx,h,{name:'slipped',count:260*k,K:14,kids:4,fan:[.008,.02,.05,.4],face:true,clump:.55,clumps:14,width:.0018,wave:.05+.08*h.wave,waveSize:.5,frizz:.3,stray:0,weight:$('weight.modern wisps',{},(p,e)=>smooth(-.02,.02,e)*smooth(.14,.03,e)*(p[1]<7.65&&Math.abs(p[0])>.45&&p[2]>.55||p[1]<6.8?1:0)),layer:$('layer.modern wisps',{},()=>1),len:$('hair.modern wisps len',{HD},q=>(.55+.8*q.r)*HD.S*(q.z>.2?1.15:.6)),field:$('field.modern wisps',{},(x,y,z,q,V)=>{V[0]=x*.3;V[1]=-1;V[2]=.05}),height:$('height.modern wisps',{},()=>.05),release:$('height.modern wisps release',{},(x,y,z)=>y<.05),stiff:.4,taper:.8,shift:null})}
/* A ball of springs round a point: puffs and knots of coily hair. */
const ball=(ctx,h,c,out,R,o={})=>{const r=ctx.rnd('ball'+(o.name||'')),list=[],n=o.n||620,B=ctx.bare,tight=smooth(.6,1,h.wave);for(let i=0;i<n;i++){let d=unit([normal(r),normal(r),normal(r)]);const f=dot(d,out);if(f<-.35)d=unit(add(d,out,.9));const l=R*(.80+.32*r()),from=.30*R,p0=add(c,d,from),bend=unit([normal(r),normal(r)-.3,normal(r)]),pts=[];for(let k=0;k<=5;k++){const t=k/5;pts.push(add(add(p0,d,(l-from)*t),bend,.16*R*t*t))}if(B.at(...pts[5])<.02)continue;list.push({pts,R:t=>mix(.034,.016,tight)*(.7+.6*((i*7919%97)/97))*smooth(-.1,.25,t),turns:(l/mix(.10,.045,tight))*(i%2?1:-1),hairs:18,tone:normal(r)*.7})}
 const set=SI.wound(r,list,{K:6,kids:18,width:.0014,loose:.34,u:()=>.35+.65*r(),fan:[.006,.010,.014,.35]});set.mat.hair.segs=Math.min(120,set.mat.hair.segs);return[SI.ink.done(set,{...h,col:h.col||'#1c1512',sun:h.sun??0},{deep:[.42,1.22],vary:1.25,shine:.05,lift:1,blend:.35})]}
const puff=(ctx,h)=>{const W=SI.women,HD=W.headOf(ctx),S=HD.S,two=h.two==='two',Ks=two?[[.55,.62,-.56],[-.55,.62,-.56]]:[h.at==='mid'?[0,.42,-.90]:[0,.80,-.60]],o={...h,style:'w-ponytail',part:two?0:false},b={meshes:[],strands:[]};
 const w0=SI.hairstyles.h_coily;ctx.womanTris=null;const C=SI.coily,sc=C.scalp(ctx,h),reg=C.region(ctx,sc.at,6.35,.13);ctx.womanLine=reg.D;const part=two?W.parting(ctx,0,{end:-.9}):null,to=Ks.map(K=>W.toKnot(K,{part,free:true,away:1.0,fade:.25,up:.2})),unitK=Ks.map(unit);
 b.strands.push(W.comb(ctx,{...h,shine:h.shine??.06},{name:'puff',K:16,count:15000,part,setup:$('setup.modern puff',{part,two},q=>{q.side=part?(q.x>=0?1:-1):undefined;q.w=two?(q.x>=0?0:1):0}),field:$('field.modern puff',{to},(x,y,z,q,V)=>to[q.w](x,y,z,q,V)),len:$('hair.modern puff len',{unitK,S},q=>{const K=unitK[q.w];return(Math.acos(clamp(q.x*K[0]+q.y*K[1]+q.z*K[2],-1,1))+.14)*.92*S}),stop:$('height.modern puff stop',{unitK},(x,y,z,q)=>{const K=unitK[q.w];return x*K[0]+y*K[1]+z*K[2]>.982}),height:$('height.modern puff',{},(x,y,z)=>.045*(1-.8*Math.exp(-2*(1-(Math.abs(x)*.955+y*.10+z*.28))/.13))),clump:.25,wander:.35,curl:.012,curlSize:.10,frizz:.45,stray:.05,taper:.5}));
 b.meshes.push(W.under(ctx,h,{height:$('height.modern puff 2',{},()=>.045),rise:.12,partAt:part?$('spot.modern puff partAt',{part},(x,y,z)=>mix(1,Math.abs(part.side(x,z)),part.zone(y,z))):null}));b.strands.push(C.edges(ctx,h,sc.at,{coil:1,L:.12,count:1800,combed:.9}));
 unitK.forEach((K,i)=>{const R=clamp(.16+h.length_cm*.030,.24,.85)*(two?.78:1)*S,N=HD.dir(...K),c=HD.world(...K,HD.skin(...K)+R*.72);if(ctx.covers.length&&ctx.covered(c)>-.05)return;b.strands.push(...ball(ctx,h,c,N,R,{name:'p'+i,n:Math.round(900*(R/S/.5)**1.6)}));b.meshes.push(dark(ctx,h,c,R*.62));b.meshes.push(band(ctx,h,HD.world(...K,HD.skin(...K)+.06*S),N,.13*S,.026*S))});b.strands=b.strands.filter(Boolean);return b}
/* What is inside: a dark ball, so that nothing shows through. */
const dark=(ctx,h,c,R)=>{const rows=[];for(let j=0;j<=8;j++){const a=j/8*Math.PI;rows.push([...Array(14).keys()].map(i=>{const b=i/14*TAU;return add(c,[Math.sin(a)*Math.cos(b)*R,Math.cos(a)*R,Math.sin(a)*Math.sin(b)*R])}))}return SI.grid(rows,{closed:true,mat:{kind:'hair',col:SI.ink.mean({...h,col:h.col||'#1c1512'},.55),shine:0,rough:1,id:3}})}
/* Springs that stand off the head in every direction and bend under their own weight: twist-outs, wash-and-go, finger coils. */
const twistOut=(ctx,h,o={})=>{const upright=clamp(h.upright??0),taper=clamp(h.taper??0),C=SI.coily,HD=C.head(ctx),S=HD.S,F=fadeOf(h.fade),L=clamp(h.length_cm*.1*mix(.62,.46,smooth(.5,1,h.wave)),.15,2.6),q0=coils(h),r=ctx.rnd('twistout'),part=h.part&&h.part!=='none'?SI.women.parting(ctx,sideOf(h.part)*.62,{end:-.5}):null,G=HD,tight=smooth(.45,1,h.wave),vol=mix(.45,1.15,h.volume);
 // The barber clips a strip below the long curls. Both layers
 // use the same hairline, including a squared corner at the temple.
 const strip=clamp(h.front_strip_mm||0,0,20)*.01
 const sc=C.scalp(ctx,h,{sharp:h.line==='sharp',clipped:h.line==='clipped'})
 sc.at=SI.grown?.burnsOf?.(h,sc.at)||sc.at
 const brow=(x,y,z)=>smooth(.87,1.14,z)*smooth(7.43,7.77,y)
 const fade=F?$('spot.now above 3',{F},(x,y,z)=>y-F.hi([x,y,z])):null
 // Once the crown meets the receding forehead, the front edge of
 // the bald patch can leave an isolated row of coils. Join the two
 // over the centre, in both the backing and the individual curls.
 const gap=o.short&&!strip&&!sc.sharp?smooth(2.12,2.50,sc.bald):0
 const fringe=gap?(x,y,z)=>Math.min(fade?fade(x,y,z):9,
  Math.max(Math.abs(x)+.10-.56*gap,.49-z,7.53-y)):fade
 const above=strip?(x,y,z)=>Math.min(fade?fade(x,y,z):9,sc.at(x,y,z)-strip*brow(x,y,z)):fringe
 const rows=strip?above:gap?(x,y,z)=>Math.min(sc.at(x,y,z),fringe(x,y,z)):
  $('spot.now rows',{sc,F},(x,y,z)=>Math.min(sc.at(x,y,z),F?y-F.hi([x,y,z]):9))
 // When only a short fringe remains, a backing of solid hair
 // fills the gaps all the way up to the bare crown. Grow individual
 // curled hairs on the skin instead, tapering into the receding edge.
 if(o.short&&!strip&&!sc.sharp&&sc.bald>2.6&&L<.25){
  const growth=SI.mane.hairline(SI.mane.settled(ctx,h),ctx.noise)
  const density=p=>{
   const crown=smooth(7.44,7.85,p[1]+.28*(p[2]-.42))
   const temple=smooth(.41,.89,p[2])
   return growth(...p)*(1-.97*crown)*(1-.74*temple)*(F?smooth(F.lo(p)-.09,F.hi(p),p[1]):1)
  }
  const side=clamp(h.sides_mm??7,0,16)/100
  // The last coils at the temples should be short enough to
  // show the thinning roots instead of hanging over them.
  const length=p=>{
   const cover=density(p),full=smooth(.03,.61,cover)
   return mix(side,L*.54,smooth(7.43,7.83,p[1]))*(.22+.78*full)*(.77+.46*ctx.noise(p[0]*15+p[1]*9,p[2]*18))
  }
  const stubble=SI.stubble(ctx,{name:'clipped coils',region:density,
   len:length,
   flow:flowSide,stand:.42,coil:1,width:.00068,kids:2,even:true,count:6500,
   tint:SI.mane.tintOf(h),tintSkin:.23})
  return{strands:stubble?[stubble]:[]}
 }
 // The short backing and the larger curls grow together. Leave
 // the outer follicles for fine individual coils and keep a
 // barber's line or clipped strip intact.
 const soft=o.short&&!strip&&!sc.sharp?.01*clamp(h.fine_mm??9,0,18):0
 const depth=soft?([x,y,z])=>{
  const w=smooth(.56,.91,z)*smooth(7.21,7.63,y)
  if(!w)return 1
  const d=sc.at(x,y,z)+.041*(ctx.noise(x*22+5,18*(y-z))-.5)
  return mix(1,smooth(.006,.062+soft,d),w)
 }:null
 const b=SI.hairstyles.h_coily(ctx,{...q0,style:'h_coily',length_cm:Math.min(L*10*mix(.55,.30,smooth(.4,1.4,L))*vol,8),coil:mix(.45,.9,tight),shape:'round',clipAbove:taper,edgeGrowth:depth,...(above?{above}:{})}),reg=C.region(ctx,rows,6.4,strip?.002:.02),f=ctx.fig,I=f.idx,sums=[],from=[];let A=0
 if(strip){
  const region=([x,y,z])=>{
   const d=sc.at(x,y,z),w=brow(x,y,z)
   return w*smooth(-.004,.012,d)*smooth(strip+.065,strip,d)*(F?smooth(-.02,.04,fade(x,y,z)):1)
  }
  const short=SI.stubble(ctx,{name:'temple strip',region,len:()=>.023,flow:()=>[0,.64,-1],stand:.58,kids:2,count:16500,width:.00082,tint:SI.mane.tintOf(h),tintSkin:.52})
  if(short)b.strands.push(short)
 }
 const Rc0=(h.wave_diameter_mm==null?mix(.070,.026,tight)*(o.short?.85:1):.005*clamp(h.wave_diameter_mm,2,42))*S
 for(const i of reg.tris){const a=I[i]*3,b1=I[i+1]*3,c=I[i+2]*3;if(f.n[a+2]<-.6)continue;A+=len(cross(sub([f.p[b1],f.p[b1+1],f.p[b1+2]],[f.p[a],f.p[a+1],f.p[a+2]]),sub([f.p[c],f.p[c+1],f.p[c+2]],[f.p[a],f.p[a+1],f.p[a+2]])))*.5;sums.push(A);from.push(i)}
 const n=Math.round((o.short?182:125)*A/S/S*mix(.8,1.2,h.thick??.5)),list=[],hat=ctx.covers.length>0,B=ctx.solid;for(let e=0;e<n;e++){const w=(e+r())/n*A;let lo=0,hi=sums.length-1;while(lo<hi){const k=(lo+hi)>>1;if(sums[k]<w)lo=k+1;else hi=k}const i=from[lo],a=I[i]*3,b1=I[i+1]*3,c=I[i+2]*3;let u=r(),v=r();if(u+v>1){u=1-u;v=1-v}const k=1-u-v,at=[0,1,2].map(j=>f.p[a+j]*k+f.p[b1+j]*u+f.p[c+j]*v),l=HD.local(at),R=len(l),d=[l[0]/R,l[1]/R,l[2]/R];if(hat&&ctx.covered(at)>-.05)continue
  // A barber can leave the coils above a fade short without moving the fade itself.
  const rest=[0,1,2].map(j=>f.rest[a+j]*k+f.rest[b1+j]*u+f.rest[c+j]*v),edge=F?F.hi(rest):7.52
  const crown=smooth(edge-.04,8.24-.24*smooth(.65,1.25,rest[2]),rest[1]),lift=upright*mix(.75,1,crown),scale=mix(1,.10+.90*crown,taper)*(soft?.05+.95*depth(rest):1)
  // Small groups of coils lean together, lifting irregularly
  // between the temples and the crown.
  const varied=clamp(h.lock_variety??(.86-.33*(h.tidy??.5)))
  const lean=varied*(ctx.noise(d[0]*4+6,d[1]*4+d[2]*2)-.5)
  const loft=varied*(ctx.noise(d[0]*5+8,d[1]*5-d[2]*2)-.5)
  const s=part?(part.side(d[0],d[2])>=0?1:-1):0,near=part?Math.exp(-Math.abs(part.side(d[0],d[2]))/.22)*part.zone(d[1],d[2]):0,face=smooth(.55,.95,d[2])*smooth(-.1,.5,d[1]);let v1=unit(HD.dir(d[0]*1.05+(o.short?1.67:1.13)*lean+s*near*1.6+normal(r)*.16,d[1]*.95+.12+loft+normal(r)*.16+2.25*lift,d[2]*(1-.35*face)+normal(r)*.16)),p=at,le=L*S*scale*(1+(o.short?.78:.56)*loft*smooth(.16,.33,L))*(o.short?.62+.53*r():.75+.4*r())*(o.short?1:mix(.55,1,1-face)),m=9,st=le/m,pts=[p];const sag=mix(.10,.62,smooth(.35,1.3,L))*mix(1.35,.62,h.volume)*(1-.9*lift);
  for(let k2=0;k2<m;k2++){
   v1=unit(add(v1,[0,-1,0],sag*(k2/m)*1.4))
   let next=add(p,v1,st)
   // Near the forehead, turn the curl up before it falls over
   // the eyes. Only a lock from the temple turns to the side.
   const q=HD.local(next)
   if(q[2]>.80*S&&q[1]<.42*S&&Math.abs(q[0])<.62*S){
    const temple=smooth(.20,.61,Math.abs(l[0])/S)
    next=add(next,HD.U,(1-temple)*Math.min(st,.42*S-q[1]))
    next=add(next,HD.R,temple*Math.sign(l[0])*Math.min(st,.62*S-Math.abs(q[0])))
   }
   const g=B.at(...next)
   if(g<.06*S)next=add(next,B.out(...next),.06*S-g)
   // Clearing the scalp must not stretch a short coil.
   const delta=sub(next,p)
   p=add(p,delta,Math.min(1,st/(len(delta)||st)))
   pts.push(p)
  }
  // A few loose rings wind around groups of tighter, finer ones.
  const roll=r(),open=o.short&&h.wave_diameter_mm==null
  const Rc=Rc0*(soft?smooth(.006,Math.min(.064,L*.36),le/S):1)*(open?.47+1.02*roll**1.55:.7+.6*roll)*(1+.52*lean)
  const pitch=h.wave_pitch_mm==null?Rc*mix(3.4,2.3,tight):.01*clamp(h.wave_pitch_mm,10,150)
  const start=h.wave_start_mm==null?-.12:.01*clamp(h.wave_start_mm,0,75)/le
  const gather=clamp(h.clumping??0)
  list.push({pts,R:t=>Rc*smooth(start,start+.37,t)*mix(1,.72-.33*gather,smooth(.7,1,t)),turns:le/pitch*(r()<.5?-1:1),hairs:mix(30,24,tight),tone:normal(r)*(o.short?.46:.8),ragged:.2-.16*gather})}
 if(list.length){const set=SI.wound(r,list,{K:12,kids:o.short?14:mix(28,22,tight)|0,width:o.short?.00095:mix(.0018,.0016,tight),loose:.11+.5*clamp(h.curl_frizz??(o.short?.72:.5)),u:()=>.45+.55*r(),fan:o.short?[.005,.009,.014,.43]:[.006,.011,.016,.35]})
  // Pitch is shared by the springs. A late start on one short
  // curl must not change the rate at which the whole head winds.
  if(h.wave_pitch_mm!=null||h.wave_start_mm!=null)set.mat.hair.spring[1]=Math.max(.4,clamp(h.wave_pitch_mm??(Rc0*mix(3.4,2.3,tight)*100),10,150)*.01/Rc0)
  // Give the exposed loops twice the samples of the soft growth
  // beneath them, including the fastest part of each turn.
  if(o.short)set.mat.hair.segs=Math.min(300,Math.round(set.mat.hair.segs*1.85))
  b.strands.push(SI.ink.done(set,{...q0,col:h.col||'#1c1512',sun:h.sun??.1},{deep:[.42,1.22],vary:1.2,shine:mix(.12,.06,tight),lift:o.short?.82:1,blend:.35}))}
 if(F){const s=sidesOnly(ctx,h,F);if(s)b.strands.push(s)}return b}
/* ------------------------------------------------------------ beards ------------------------------------------------------------ */
const BLIST=[],nowB=(id,name,from,to,start,set,make)=>{const k='now-'+id;BLIST.push({id:k,name,for:'men',from,to,start,set});beards[k]=(ctx,b)=>make(ctx,{...start,...b})}
const tintB=(ctx,b)=>SI.beardParts.tint(ctx,b),down=r=>{const x=r[0],z=r[2],u=smooth(6.24,6.10,r[1]);return[-x*.15,-1+.5*u,.15+.8*u]}
/* Where a beard grows when nobody shaves; parts 0..1 for lip, cheek, chin and throat. low 0..1: how far down the cheek the line lies. */
const field=(ctx,b,{lip=1,cheek=1,chin=1,throat=1,low=.3,neat=0,soul=0}={})=>{const P=SI.beardParts,n=ctx.noise;return(r,nn)=>{const[x,y,z]=r;if(y>7.3||y<5.8)return 0;let d=0;if(cheek)d=Math.max(d,P.cheekHair(x,y,z,{low},n)*cheek);if(chin)d=Math.max(d,P.chinHair(x,y,z,cheek>0||lip>0)*chin);if(throat)d=Math.max(d,P.throatHair(x,y,z,{throat:mix(5.96,6.14,neat)})*throat);if(lip)d=Math.max(d,P.lipHair(x,y,z,nn,lip)*(lip.split?smooth(lip.split-.008,lip.split+.018,Math.abs(x)):1)*lip);if(soul)d=Math.max(d,smooth(.075,.045,Math.abs(x))*smooth(6.36,6.40,y)*smooth(6.51,6.48,y)*(z>1.2?1:0));if(neat)d=mix(d,smooth(.18,.34,d),neat);return d*mix(1,mix(.62,1,n(x*8+20,y*8+z*5)),(1-neat))}}
const short=(ctx,b,region,mm,o={})=>{
 // Below a fifth of the usual density both visible stubble and
 // the tint at its roots fade out. Skin stubble is independent.
 const cover=b.style==='now-stubble'?smooth(0,.2,b.thick??.5):1
 if(!cover)return null
 return SI.stubble(ctx,{name:'jaw',jaw:true,id:4,region:(r,n)=>{const d=region(r,n);return d>0&&!o.clip?d*mix(SI.beardParts.shaved(...r),1,smooth(1.5,6,mm)):d},len:$('high.now-short len',{mm},()=>clamp(mm,.2,14)/100),flow:down,stand:mix(.62,.42,smooth(1,8,mm)),count:cover*mix(5200,7600,smooth(1,6,mm))*mix(.6,1.3,b.thick??.5),width:mix(.0012,.0017,smooth(1,5,mm)),tint:tintB(ctx,b),tintSkin:cover*mix(.26,.62,smooth(.3,5,mm))*(o.skin??1),coil:b.curl??0,...o})
}
nowB('stubble','Stubble',1984,2026,{mm:1.6,neat:.2},{mm:[.4,5],neat:[0,1],thick:[0,1]},(ctx,b)=>({strands:[short(ctx,b,field(ctx,b,{low:mix(.25,.75,b.neat),neat:b.neat*.6}),b.mm)].filter(Boolean)}))
nowB('short','Short beard, trimmed',1990,2026,{mm:7,neat:.6},{mm:[4,14],neat:[0,1],thick:[0,1],curl:[0,1]},(ctx,b)=>{const L=b.mm/100,g=SI.beardParts.grow(ctx,{...b,style:'short'},{lip:{len:L*1.1,side:.8,trim:.0,high:.035,out:.37,wrap:.8,count:5200,wisps:1100},cheek:{low:mix(.25,.7,b.neat)},chin:true,throat:{throat:mix(6.0,6.14,b.neat)},len:$('high.now-short len 2',{L},r=>L),high:Math.max(.04,L*.55),count:26000,wisps:5200,K:7,fall:null,stand:.45,lock:.15,clump:.25,wave:.2,curl:b.curl||0,curlSize:.10,frizz:.35,scalp:.62,ragged:.25,sag:0,width:.0019});const s=short(ctx,b,field(ctx,b,{low:mix(.25,.7,b.neat),neat:b.neat}),2.5,{count:4200,skin:.6});return{strands:[...g.strands,s].filter(Boolean)}})
/* A beard as it grew on one certain man: every region has its own density, length and grey, and it may have holes. Moustache, chin (with the tuft under the lip), jaw (along the bone, with the whisker before the ear), cheeks and throat;
   lip, chin, jaw, cheek, throat: how dense, 0 none .. 1 full; lip_mm ...: how long (left out: mm); lip_grey ...: the share of white hairs there (left out: grey, else as the hair is); patchy 0..1: bare places, first on the cheeks and between lip and chin;
   line 0..1: how far down the cheek it is shaved; neat 0..1: how clear its edges are. Up to 5 mm every hair stands by itself, beyond that it is combed. */
const mean1=(V,W)=>{let a=0,s=0;for(let i=0;i<V.length;i++){a+=V[i]*W[i];s+=W[i]}return s?a/s:0}
const ZONES=['lip','chin','jaw','cheek','throat','burns','soul','connector'],PART_START={lip:.9,chin:1,jaw:.85,cheek:.6,throat:.5}
const regions=(ctx,b,rootsOnly=false,natural=false)=>{const P=SI.beardParts,n=ctx.noise,num=(v,d)=>v==null||v===''||!Number.isFinite(+v)?d:+v,line=clamp(num(b.line,.3)),neat=clamp(num(b.neat,.3)),holes=clamp(num(b.patchy,.15)),all=rootsOnly?{grey:b.grey??ctx.spec.hair?.grey??0}:tintB(ctx,b),D=ZONES.map(k=>clamp(num(b[k],PART_START[k]??0),0,1.4)),L=ZONES.map(k=>clamp(num(b[k+'_mm'],num(b.mm,2.5)),.2,60)/100),G=ZONES.map(k=>clamp(num(b[k+'_grey'],all.grey))),bone=table([.5,6.74],[.7,6.60],[.9,6.46],[1.1,6.36],[1.3,6.28],[1.6,6.24])
 // The width is the entire span of the roots, the part is a bare strip in the middle.
 const lip={gap:clamp(num(b.lip_gap_mm,0),0,8)*.01,out:clamp(num(b.lip_width_mm,76),20,84)/200,strip:clamp(num(b.lip_height_mm,0),0,16)/100,split:clamp(num(b.lip_part_mm,0),0,18)/200}
 // How much of each region a place belongs to.
 // The short shafts catch the light individually. Spread them
 // over independent roots, even at a fraction of a millimetre.
 const kids=Math.round(clamp(num(b.cluster,1),1,3)),density=clamp(num(b.density,1),.2,2)
 const shaft=clamp(num(b.shaft_mm,0),0,.22)*.005
 const sweep=clamp(num(b.sweep,0),-1,1)
 const whorlX=.52*(n(2,34)-.5),spin=clamp((n(37,13)-.5)*6,-1,1)
 // The hair on the outer cheek grows down and stays
 // shorter than the beard at the chin. Blend across the jaw.
 const onSide=([x,y,z])=>smooth(.25,.46,Math.abs(x))*smooth(1.41,1.18,z)*smooth(6.11,6.56,y)
 // The sparse roots above the cheek line emerge as short tips.
 // Follow the moustache itself to keep the long hairs on the lip.
 const fringeCut=(r,w)=>smooth(.19,.36,Math.abs(r[0]))*smooth(6.36,6.70,r[1])*
  (1-smooth(.015,.42,w?.[0]||0))
 const groom=r=>{
  const [x,y,z]=r,a=Math.abs(x),side=Math.sign(x)
  // The moustache opens out from the philtrum. Adjacent hairs
  // share a slant. Under the chin growth turns towards the neck.
  const upper=smooth(6.58,6.72,y)*smooth(.39,.25,a)*smooth(1.14,1.34,z)
  const neck=smooth(6.36,6.18,y-.48*x*x)*smooth(1.48,1.08,z)
  const lane=n(x*14+z*4,y*13-z*8)*2-1
  // Hairs converge in loose tufts as they grow over the lip.
  const roots=at(r,null),length=len(r,roots),grown=smooth(.016,.052,length)
  const tuft=(n(x*35+z*13,y*31-z*23)-.5)*grown
  // At the turn onto the neck the grain changes sides around
  // a whorl. Its position and direction follow the sitter.
  const dx=x-whorlX,dy=y-6.09-.48*x*x+.48*(z-.74)
  const turn=neck*spin*Math.exp(-32*(dx*dx+dy*dy))
  // Outside the corner of the mouth a short beard hangs down.
  // Swing forward only once it rounds the chin.
  const down=natural?Math.max(onSide(r),fringeCut(r,roots)):0
  // The clipped hair fans in towards the chin as it leaves
  // the sideburn. Adjacent clusters lean at different angles.
  const slant=down*smooth(.016,.049,L[2])*smooth(7.08,6.65,y)
  const sideburn=(1-down)*smooth(.32,.54,a)*smooth(1.37,.97,z)*smooth(.030,.052,length)
  // Only the upper lip opens into two distinct halves. Short
  // chin hairs cross the midline, especially in the first few days.
  const cropped=natural?(1-smooth(.043,.079,length))*(1-upper)*(1-neck):0
  const spread=smooth(.008,.165,a)*(.24*(1-cropped)+.62*upper)
  return [side*(spread-.32*smooth(.28,.50,a))+1.4*sweep+(.76-.48*down-.24*cropped)*lane-(.72+1.21*cropped)*tuft-.78*neck*side+14*turn*dy-slant*(.47*side-.40*lane),
   -1+.69*neck+.29*sideburn-14*turn*dx,mix(.07-.84*neck+.42*lane+sideburn*(.95+lane),.10+.28*lane+slant*(.26+.26*lane),down)]
 }
 const chinWidth=clamp(num(b.chin_width_mm,0),0,100)*.005
 const chinHeight=clamp(num(b.chin_height_mm,0),0,48)*.01
 const rise=clamp(num(b.chin_rise_mm,0),-12,30)*.01,split=clamp(num(b.chin_part_mm,0),0,40)*.005
 const join=clamp(num(b.connector_width_mm,8),2,18)*.005
 const high=clamp(num(b.cheek_up_mm,0),-12,22)*.01
 const back=clamp(num(b.throat_back_mm,0),0,30)*.01
 // Distance down the front of the resting throat from the fold.
 // A soft edge follows the jaw up at each side. Its depth is
 // independent of how far back towards the ear the beard grows.
 const reach=clamp(num(b.throat_down_mm,mix(29,6,neat)),0,44)*.01
 const width=clamp(num(b.jaw_band_mm,0),0,36)/100
 // The shadow of a close shave diffuses under the skin even at
 // a newly trimmed edge. An explicit feather still sets its width.
 const shaved=1-smooth(.007,.023,L[2])
 const feather=clamp(num(b.jaw_feather_mm,11*shaved),0,24)*.005
 const taper=clamp(num(b.jaw_taper,0))
 const tuft=clamp(num(b.soul_width_mm,14),3,32)/200,down=clamp(num(b.soul_height_mm,9),2,18)/100
 // Above the cheek line sparse individual roots extend past the
 // dense growth. Clipping a deliberate edge removes the fringe.
 const fringe=D[3]?(1-neat)*smooth(.011,.034,L[3]):0
 const cheekLine={low:line-high/.22}
 const at=(r,nn)=>{
  const [x,y,z]=r
  if(y>7.3||y<5.70)return null
  const base=bone(z)
  let side=P.cheekHair(x,y,z,cheekLine,n)
  if(fringe&&y>base&&Math.abs(x)>.20&&z>.5){
   const highRoots=P.cheekHair(x,y-.154,z,cheekLine,n)
   side+=Math.max(0,highRoots-side)*fringe*(.29+.48*n(21*x,19*z))
  }
  if(natural){
   // Below the temple the front edge bends out over the cheek.
   // Keep the high fringe sparse and taper it well before the nose.
   const a=Math.abs(x)
   const ripple=.081*(n(x*9,y*10)-.5)+.055*(n(24*z,19*y)-.5)
   const upper=7.20-.38*smooth(.85,1.30,z)+ripple
   const cheek=smooth(upper+.11,upper-.18,y)*smooth(.28,.50,a)
   const temple=smooth(.56,.73,z)*smooth(7.30,7.17,y)*smooth(6.35,6.65,y)
   const rim=smooth(1.075,.92,z)+smooth(7.02,6.57,y)*smooth(.92,1.075,z)
   side=Math.max(side*smooth(.248,.38,a),cheek*temple*rim)
  }
  const low=smooth(base+.16+.095*fringe,base+.02,y),before=smooth(.92,.80,z)*smooth(6.55,6.75,y)
  // Only the clipped regional beard uses the same boundary
  // as the skin. A long moustache can still hang over the lip.
  const inside=z>1.15&&Math.abs(x)<.262&&y>6.45&&y<6.87
  const top=inside?SI.faceparts.lipTop(Math.abs(x)):null
  if(inside&&y<=top&&y>=SI.faceparts.lipBottom(Math.abs(x)))return null
  const under=P.chinHair(x,y,z,true)
  const a=Math.abs(x),edge=chinWidth||.35
  let throat=0
  if(y<6.56&&a<.59&&z>.35){
   const ripple=(n(8*x+13,7*z)-.5)*.11+(n(23*x,22*z)-.5)*.045
   const rear=smooth(.39,.66,z+back*.47+ripple)*smooth(.58,.36,a)
   const bottom=6.16-reach+1.46*x*x+ripple*(1-.64*neat)
   const neck=smooth(6.26,6.01,y-.56*x*x)*smooth(1.33,.94,z)
   const pockets=smooth(.19,.75,n(16*x+30,14*y+8*z))
   const underJaw=smooth(6.54,6.27,y-.22*x*x)*smooth(1.41,1.10,z)
   // Fewer follicles and finer tips below the turn of the chin.
   // Loose, often bare pockets appear first on the throat. The
   // sparse ends follow the underside of the jaw into the neck.
   const fade=smooth(bottom-.060,bottom+.21,y)*(1-neck*(.87-.69*pockets)*(1-shaved)*smooth(.44,.24,reach))
   throat=rear*underJaw*fade*mix(.44,1,smooth(5.86,6.17,y))*smooth(5.70,5.78,y)
  }
  // The upper corners of a chin tuft round into its sides.
  // Comb both edges through the same irregular fringe of roots.
  const height=chinHeight+rise*smooth(edge*.19,edge*.94,a)
  const fuzz=mix(.055,.016,neat)+.036*shaved
  const drift=(n(x*18+10,y*17+z*9)-.5)*fuzz
  const topEdge=y-6.193-.36*x*x-height
  const corner=chinWidth&&chinHeight?Math.min(.075,edge*.42,chinHeight*.44):0
  const dx=chinWidth?a-edge:-1,dy=chinHeight||rise?topEdge:-1
  const outside=Math.min(0,Math.max(dx,dy)+corner)+Math.hypot(Math.max(0,dx+corner),Math.max(0,dy+corner))-corner
  const chin=under*smooth(1.00,1.27,z)*smooth(fuzz,-fuzz,outside+drift)*(split?smooth(split-.012,split+.016,a):1)*
   (chinHeight||rise?smooth(1.11,1.32,z):1)
  // Follow the outside of the mouth from the last hairs of the
  // moustache down to the chin tuft, slightly bowed at mid-height.
  let connector=0
  if(D[7]&&z>1.10&&y>6.18&&y<6.70){
   const bottom=6.193+clamp(chinHeight||.24,.08,.28),u=clamp((y-bottom)/(6.63-bottom))
   const centre=mix(Math.max(.07,edge-join),clamp(lip.out-join,.264,.345),u)+.018*Math.sin(Math.PI*u)
   connector=smooth(.018,-.012,Math.abs(a-centre)-join)*smooth(1.10,1.27,z)*smooth(bottom-.07,bottom+.01,y)*smooth(6.68,6.615,y)
  }
  let jaw=side*low
  if(width){
   // Continue along the lowest edge of the chin. The hinge below the
   // ear is higher, and the band rises with it.
   const edge=base-mix(.16,.055,smooth(.75,1.3,z))
   const band=smooth(-.04-feather,.018+feather,y-edge)*smooth(width+.035+feather,width-.02-feather,y-edge)
   jaw=Math.max(side,under,throat)*band
  }
  if(back&&width)jaw=Math.max(jaw,side*smooth(base+.10,base-.045,y)*smooth(.28,.11,y-base+width)*smooth(0,.1,back))
  // The beard thins at the hinge, before it joins the sideburn.
  if(taper)jaw*=1-taper*smooth(1.02,.58,z)
  if(b.burns==null)jaw=Math.max(jaw,side*before)
  else jaw*=1-before
  // Taper into the bare patch behind the angle, including
  // the lower end of the sideburn where it meets the jaw.
  const hinge=mix(smooth(.50,.79,z+.33*(6.61-y)+.3*back),1,smooth(6.65,6.90,y))
  jaw*=hinge
  const cheek=side*hinge*(1-Math.max(low,before)),burns=b.burns==null?0:side*before*hinge
  const soul=D[6]&&z>1.28?smooth(.021,-.026,Math.abs(x)-tuft*mix(.39,1,smooth(6.50-down,6.49,y))+drift*.54)*smooth(6.509,6.477,y)*smooth(6.50-down-.027,6.50-down+.020,y):0
  // The roots darken the skin right up to the red, also where the
  // hairs themselves are trimmed clear of it.
  return [P.lipHair(x,y,z,nn,rootsOnly?{...lip,gap:Math.min(0,lip.gap||0)-.008}:lip,top)*(lip.split?smooth(lip.split-.008,lip.split+.018,Math.abs(x)):1),chin,jaw,cheek,throat,burns,soul,connector]
 }
 const mean=(w,V)=>{let a=0,s=0;for(let i=0;i<w.length;i++){if(!D[i])continue;a+=w[i]*w[i]*V[i];s+=w[i]*w[i]}return s?a/s:V[0]}
 const bare=(x,y,z)=>{const loose=Math.max(smooth(.20,.34,Math.abs(x)),smooth(.05,.12,Math.abs(x))*smooth(.36,.24,Math.abs(x))*smooth(6.42,6.50,y)*smooth(6.62,6.56,y));return 1-clamp(holes*1.3)*mix(.25,1,loose)*smooth(.42,.62,n(x*6.5+(x>0?31:7),y*6.5+z*4)*.62+n(x*15+3,y*15+z*9)*.38)}
 // The denser part of a clipped beard must enter an adjoining
 // region gradually. A threshold here leaves a stripe on the cheek.
 const dens=(r,nn)=>{
  const w=at(r,nn)
  if(!w)return 0
  let d=0,full=0
  for(let i=0;i<w.length;i++){
   d=Math.max(d,w[i]*D[i])
   if(neat)full=Math.max(full,smooth(0,.35,w[i])*D[i])
  }
  if(natural){
   // Blend across the cheek rather than taking the stronger of two
   // fading patches. Thin the underside where the tips overlap.
   const bend=smooth(.19,-.015,r[1]-bone(r[2]))*smooth(.19,.42,Math.abs(r[0]))
   const cheek=onSide(r)
   d=Math.max(d,w[2]*D[2]+w[3]*D[3])*(1-.12*bend)*(1-.24*cheek)
  }
  if(d<.01)return 0
  // Isolated hairs must not fall through the cut-off or darken
  // the skin like a continuous layer of roots.
  const stray=fringe*D[3]*w[3]
  if(neat)d=mix(d,smooth(.18,.34,d)*full,neat)
  if(stray&&!rootsOnly&&nn)d=Math.max(d,.38*Math.sqrt(stray))
  const [x,y,z]=r
  const gap=smooth(.12,.22,Math.abs(x))*smooth(.36,.25,Math.abs(x))*smooth(6.36,6.5,y)*smooth(6.67,6.57,y)
  const group=n(x*12+20,y*11+z*7)*.64+n(x*30+13,y*24+z*18)*.36
  // Short roots come up in islands on cheeks and throat. Keep the
  // upper lip and centre of the chin more continuous.
  const dense=smooth(.34,.18,Math.abs(x))*smooth(1.11,1.33,z)
  const patch=mix(.47-.35*shaved*(1-dense),1.19+.13*shaved,smooth(.22,.74,group))
  return d*bare(...r)*mix(patch,1,neat*.64)*(1-gap*(1-D[7]*.6)*.68)
 }
 /* Stubble beneath the skin follows exactly the same partings, gaps
    and patches as the hairs. No comb or tint is needed for this pass. */
 if(rootsOnly)return r=>{
  const d=dens(r,null)
  if(d<=0)return 0
  const w=at(r,null)
  return clamp(d*density**.48)*(1-.84*clamp(mean(w,G)))*mix(.64,1,P.shaved(...r))
 }
 const len=(r,w=at(r,null))=>{
  const length=w?mean(w,L):L[0]
  if(!natural||b.cheek_mm!=null||b.burns_mm!=null)return length
  const upper=smooth(6.54,6.94,r[1])
  const side=onSide(r)
  const cheek=fringeCut(r,w)
  return mix(length,Math.min(length,.017+.086*length-.010*upper),Math.max(side,cheek))
 }
 const grey=r=>{const w=at(r,null);return w?mean(w,G):G[0]},most=Math.max(...L.filter((_,i)=>D[i]>.05),.002),out=[]
 for(const white of G.some((v,i)=>v>.02&&D[i]>.05)?[false,true]:[false]){const tint=white?{...all,col:all.greyCol,lin:linear(all.greyCol),grey:0}:{...all,grey:0},part=(r,nn)=>{const d=dens(r,nn);if(!d)return 0;const g=grey(r);return d*(white?g:1-g)};if(!white&&G.every((v,i)=>v>.98||D[i]<.05))continue
  // About 20 to 60 visible roots per square centimetre on a
  // clipped beard. Short leaders cast only their own narrow shadow.
  const long=smooth(.012,.049,most)
  const count=mix(11200,24600,long)*density*mix(.68,1.25,b.thick??.5)/kids
  out.push(short(ctx,b,part,2.5,{name:white?'jawwhite':'jaw',tint,
   len:r=>Math.min(len(r),.084)*mix(.32,1,smooth(5.92,6.27,r[1]-.58*r[0]**2)),stand:clamp(num(b.stand,mix(.45,.32,long)),.08,.95),
   flow:groom,kids,clip:true,even:true,width:shaft||mix(.00039,.00048,long)*(natural?.89+.11*smooth(.046,.082,most):1),
   count:count*(white?mix(.35,1,smooth(.004,.02,most)):1),
   tintSkin:white?.008:mix(.018,.33,long)}))
  // A small change in clip length must not add a whole beard to a
  // narrow strip. Bring in combed locks by length and by covered area.
  if(most>.080){
   const lipAmount=smooth(.080,.136,L[0])*D[0]*(white?G[0]:1-G[0])
   const g=P.grow(ctx,{...b,col:tint.col,grey:0,length:1,style:'short'},{cheek:false,chin:false,throat:false,area:.78,lip:lipAmount>.01?{len:L[0]*1.05,side:.8,trim:lip.gap?lip.gap+.012:-.01,high:Math.min(.06,.02+L[0]*.3),...lip,reach:b.lip_width_mm==null?.355:lip.out,wrap:.8,count:5200*lipAmount,wisps:900*lipAmount,...(white?{lock:0,clump:0}:{})}:null,region:(r,nn)=>{const w=at(r,nn);return w&&len(r)>.080?part(r,nn)*smooth(.080,.136,len(r))*(1-smooth(.2,.6,w[0])*(w[1]<.2?1:0)):0},len:r=>len(r),high:(r)=>Math.max(.03,Math.min(.24,len(r)*.45)),count:23000*(white?mean1(G,D):1-mean1(G,D)),wisps:4200*(white?mean1(G,D):1-mean1(G,D)),K:most>.4?14:8,fall:most>.14?undefined:null,stand:.42,lock:white?0:mix(.15,.5,smooth(.1,.5,most)),clump:white?0:.3/* white hairs come one by one among the dark ones, not in tufts */,curl:b.curl??.1,wave:b.wave??.25,frizz:.35,scalp:white?.05:.5,ragged:.3,sag:most>.14?.2:0,width:.0012});out.push(...g.strands)}}
 // The regional tint takes over as the hair grows. A second full
 // shadow across the neck would fill the gaps between throat hairs.
 return{strands:out.filter(Boolean),rootShadow:1-smooth(.015,.038,most)}}
SI.beardShadow=ctx=>ctx.spec.beard?.style==='now-short-regions'?regions(ctx,ctx.spec.beard,true):null
{const share=Object.fromEntries(ZONES.flatMap(k=>[[k,[0,1.2]],[k+'_mm',[.2,40]],[k+'_grey',[0,1]]]));nowB('short-regions','Beard by regions',1960,2026,{mm:2.5,...PART_START,patchy:.15,line:.3,neat:.3},{mm:[.2,40],...share,cluster:[1,3],shaft_mm:[0,.22],density:[.2,2],stand:[.08,.95],sweep:[-1,1],lip_gap_mm:[0,8],cheek_up_mm:[-12,22],chin_width_mm:[0,100],chin_height_mm:[0,48],chin_rise_mm:[-12,30],chin_part_mm:[0,40],connector_width_mm:[2,18],jaw_band_mm:[0,36],jaw_feather_mm:[0,24],jaw_taper:[0,1],throat_back_mm:[0,30],throat_down_mm:[0,44],soul_width_mm:[3,32],soul_height_mm:[2,18],lip_width_mm:[20,84],lip_height_mm:[0,16],lip_part_mm:[0,18],patchy:[0,1],line:[0,1],neat:[0,1],thick:[0,1],curl:[0,1]},regions)}
/* The words an old list has for these ('stubble', 'short') mean the same beards: how patchy, how long and how far up the cheek is the man's own, from chance. */
{
 const own=mm=>(ctx,b)=>{
  const r=ctx.rnd('his own beard'),grown=smooth(17,30,ctx.age||30),k=.35+.65*grown*(.5+.5*r())
  const length=mix(mm[0],mm[1],r()),jaw=mix(.45,.95,k*mix(.8,1,r()))
  // The cheek and sideburn share the strength of the growth along
  // the jaw. Scatter the highest roots up towards the ear.
  const cheek=jaw*mix(.79,1.13,r()),throat=mix(.3,.6,r())
  const o={mm:length,lip:mix(.65,1,k),chin:mix(.7,1.05,k),jaw,cheek,throat,
   patchy:mix(.36,.05,k),line:mix(.03,.37,r()),neat:mix(.05,.4,r()),cheek_up_mm:mix(9,16,r())}
  return regions(ctx,{...o,...b,style:'now-short-regions'},false,true)
 }
 Object.assign(SI.beardParts.styles,{stubble:own([1.4,3.4]),short:own([5.5,10])})
}
nowB('full','Full beard',1960,2026,{length_cm:4,shape:'round',neat:.5},{length_cm:[2,8],shape:['round','square','natural'],neat:[0,1],thick:[0,1],wave:[0,1],curl:[0,1]},(ctx,b)=>long(ctx,b))
nowB('long','Long beard',2010,2026,{length_cm:11,shape:'natural',neat:.3},{length_cm:[7,24],shape:['round','square','natural'],neat:[0,1],thick:[0,1],wave:[0,1],curl:[0,1]},(ctx,b)=>long(ctx,b))
const long=(ctx,b)=>{const L=b.length_cm*.1,sq=b.shape==='square',low=6.38-.52-L*.62,shape=b.shape==='natural'?$('high.now here 2',{low},(r,g)=>Math.min((r[1]-low+.1)*2+(g.a-.7)*.9,(mix(.26,.80,smooth(low,6.3,r[1]))-Math.abs(r[0]))*3+(g.b-.5)*.35)):$('high.now here 3',{sq,low,b},(r,g)=>{const w=sq?mix(.50,.76,smooth(low,6.4,r[1])):.80*Math.sqrt(Math.max(.02,1-((6.40-r[1])/(6.42-low))**2*(r[1]<6.4?1:0)));return Math.min((r[1]-low-(sq?0:.35*r[0]**2))*3,(w-Math.abs(r[0]))*3)+(g.b-.5)*mix(.4,.12,b.neat)})
 return SI.beardParts.grow(ctx,{...b,style:'full'},{lip:{len:.16+.05*L,trim:-.02,high:.05,side:.8,out:.38,wrap:.9,grow:.35,reach:.44,wisps:820},cheek:{low:mix(.02,.40,b.neat)},chin:true,throat:{throat:6.02},len:$('high.now-long len',{L},r=>mix(.16+.10*L,.22+L,smooth(.95,1.35,r[2]))),high:$('high.now-long',{L},r=>mix(.07,.13+.05*L,smooth(.95,1.35,r[2]))),shape,wisps:2600,K:L>.7?18:14,lock:mix(.55,.35,b.neat),locks:200,ragged:mix(.5,.25,b.neat),wave:b.wave??.45,curl:b.curl??.2,sag:.25})}
nowB('goatee','Goatee',1990,2026,{length_cm:1.6,moustache:'none'},{length_cm:[.4,6],moustache:['none','thin','full'],thick:[0,1]},(ctx,b)=>{const L=b.length_cm*.1;return SI.beardParts.grow(ctx,{...b,style:'goatee'},{lip:b.moustache==='none'?null:{len:b.moustache==='thin'?.10:.17,side:1.0,trim:-.0,high:.045,out:.33,grow:.4},chin:true,chinWide:.24,throat:{throat:6.14},len:$('high.now-goatee len',{L},()=>L*1.05),high:.05+L*.35,shape:L>.25?$('high.now-goatee shape',{L},(r,g)=>Math.min((r[1]-(6.12-L*.62))*4,(mix(.06,.27,clamp((r[1]-(6.12-L*.62))/(.33+L*.62))**.7)-Math.abs(r[0]))*2)+(g.a-.6)*.06):null,count:9000,wisps:1300,wave:.35,lock:.4,scalp:.5})})
nowB('circle','Circle beard',1994,2026,{mm:7},{mm:[2,12],thick:[0,1]},(ctx,b)=>{const L=b.mm/100;return SI.beardParts.grow(ctx,{...b,style:'short'},{lip:{len:L*1.4,side:1.1,trim:.0,high:.04,out:.39,wrap:.95,reach:.42,drop:.03,count:5600,wisps:1100},chin:true,chinWide:.36,cheek:null,region:$('region.now-circle',{SI},(r,n)=>{const[x,y,z]=r,P=SI.beardParts,ax=Math.abs(x);const side=smooth(.50,.44,ax)*smooth(.30,.36,ax)*smooth(6.30,6.40,y)*smooth(6.72,6.62,y)*(z>1.0?1:0);return Math.max(P.chinHair(x,y,z,true)*smooth(.42,.36,ax),side,P.throatHair(x,y,z,{throat:6.18})*smooth(.36,.30,ax))}),throat:true,len:$('high.now-circle len',{L},()=>L),high:Math.max(.035,L*.6),count:12000,wisps:2600,K:8,fall:null,stand:.4,lock:.2,clump:.3,frizz:.3,scalp:.6,ragged:.2,sag:0,width:.0019})})
nowB('chin-strap','Chin strap',1995,2015,{mm:3},{mm:[1,8],thick:[0,1]},(ctx,b)=>({strands:[short(ctx,b,(r)=>{const[x,y,z]=r,top=[[.55,7.4],[.80,7.02],[.94,6.68],[1.06,6.42],[1.18,6.30],[1.32,6.27],[1.6,6.26]],t=table(...top)(z);if(y>7.3||y<5.9||z<.5)return 0;return smooth(t,t-.03,y)*smooth(t-.20,t-.16,y)*smooth(.60,.68,z+.24*smooth(6.86,6.55,y))},b.mm)].filter(Boolean)}))
nowB('soul-patch','Soul patch',1960,2026,{mm:6},{mm:[2,12]},(ctx,b)=>({strands:[short(ctx,b,field(ctx,b,{lip:0,cheek:0,chin:0,throat:0,soul:1}),b.mm,{count:9000})].filter(Boolean)}))
nowB('moustache','Moustache',1960,2026,{form:'chevron',length:1},{form:['chevron','natural','thin','handlebar','horseshoe','walrus'],length:[.7,1.4],thick:[0,1],stubble:[0,3]},(ctx,b)=>{const form=b.form,G=SI.beardParts.grow,LIPS={
 chevron:{len:.17,side:1.40,trim:-.014,high:.033,drop:.015,out:.28,reach:.357,wrap:.55,grow:.3,count:1710,wisps:530,width:.00083,lock:.18,clump:.22,frizz:.11},
 natural:{len:.14,side:1.33,trim:-.005,high:.025,out:.255,reach:.328,wrap:.61,grow:.25,count:1220,wisps:460,width:.00073,lock:.12,clump:.16,frizz:.12},
 thin:{len:.06,side:1.5,out:.31,trim:.004,gap:.012,strip:.055,high:.02,count:980,wisps:360,width:.00076,lock:0,clump:.2,frizz:.05},
 walrus:{len:.25,side:.65,trim:-.046,high:.066,drop:.045,out:.33,reach:.368,wrap:.6,grow:.30,count:8000,wisps:950,lock:.45,clump:.6}};
 let out;if(form==='handlebar')out=SI.beardstyles.handlebar(ctx,b);else if(form==='horseshoe'){out=G(ctx,b,{lip:{len:.17,side:.9,trim:-.020,high:.050,drop:.015,out:.32,wrap:.5,grow:.3,count:6800,wisps:900},region:$('region.now-moustache',{},([x,y,z])=>{const ax=Math.abs(x);return smooth(.47,.42,ax)*smooth(.29,.35,ax)*smooth(6.16,6.24,y)*smooth(6.74,6.64,y)*(z>.95?1:0)}),len:$('high.now-moustache len',{},()=>.17),high:.055,count:7600,wisps:1300,K:9,fall:null,stand:.35,lock:.3,scalp:.55,flow:$('flow.now-moustache',{},([x])=>[x*.1,-1,.15]),jut:.2})}else out=G(ctx,b,{lip:LIPS[form]||LIPS.chevron});if(b.stubble>.2){const s=short(ctx,b,field(ctx,b,{lip:.3,low:.4,neat:.2}),b.stubble);if(s)out.strands.push(s)}return out})
nowB('mutton','Side whiskers',1966,2026,{mm:14},{mm:[5,30],join:['no','moustache'],thick:[0,1]},(ctx,b)=>SI.beardstyles[b.join==='moustache'?'burnsides':'chops'](ctx,{...b,length:b.mm/22}))
nowB('coily','Coily beard',1960,2026,{length_cm:1.5,shape:'trimmed'},{length_cm:[.5,8],shape:['natural','trimmed','sharp_line','full'],thick:[0,1]},(ctx,b)=>SI.beardstyles.b_coily(ctx,{...b,style:'b_coily'}))
SI.hairlist=LIST;SI.beardlist=BLIST;SI.fades={of:fadeOf,sides:sidesOnly}
Object.assign(SI.mane.styles,styles);SI.mane.beards={...SI.mane.beards,...beards}
}
