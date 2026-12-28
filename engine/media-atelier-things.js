/* THE ATELIER: what goes through lips, nose, cheeks and ears, for the workshops that draw a face by pattern and never build a sitter.   (needs media-atelier-1.js; the sizes come from wear-world-piercings.js)

   SI.pierced.outlines(spec, face) -> [shape], back to front, in the frame of a head as the workshops have it: 1 high from chin to crown, 0,0 its middle, x the way it looks, y down (one is 227 mm). face: a name of SI.pierced.FACES, or an object of that form.
     a shape is one of   {area: [[x, y], ..], col, ink: 0..1}      a flat, with a line round it that is ink times the pen of the workshop
                         {line: [[x, y], ..], w, col}              a stroke, w wide
                         {dot: [x, y, r], col, ink}                a round spot
     which is how SI.skinArt gives what is ON the skin (area, line, dot), only in the place of the picture instead of the sheet of the skin.
   SI.pierced.lines({spec, up, head: {view, at: {mouth: [x, y], chin, 'nose tip', 'lip corner', '-lip corner', 'ear front', '-ear front'}}})   the same in the maker's own units, asked and answered exactly as SI.skinArt.lines does (docs/BODY.md):
     mouth and chin are needed, the rest is better given; view: degrees, 0 from the front, 90 from the side looking to your right, -90 to your left; up: true where y grows upwards. -> [{make: 'thing', ink: '#hex', the flat colour, edge: 0..1 how strong a line goes round it, area: [[x, y, x, y ..]] | line: [x, y ..], w: [breadth ..] | dot: [x, y, r]}]
   A workshop does nothing: its call of A.spots says where the face lies, and when its head is done (Sheet.within) the things are laid over it. The lip is drawn out round its disc here too, in the colour of the skin. */
{
const A=SI.atelier
if(A?.spots){
const {clamp,mix,smooth,unit,cross,add,mul,sub,dot}=SI,{hex,blend}=A,PI=Math.PI,DM=.44,range=(n,f)=>Array.from({length:n},(_,i)=>f(i,n>1?i/(n-1):0))
/* The faces of the workshops. yaw: how far round it looks to +x; up: how far it is seen from above; side: 1 when +x of the standard head lies towards +x of the picture; then the places: low and top: the holes under and over the lips, corners of the mouth, wall and wings of the nose,
   lobes of the ears; hang: what hangs in the nose is shown from the front all the same, as the books of Mexico do; pen: the width of the line. */
const FACES={
 front:{yaw:0,up:.30,side:-1,low:[0,.342],top:[0,.262],corners:[[-.086,.294],[.086,.294]],septum:[0,.212],wings:[[.070,.180],[-.070,.180]],ears:[[-.318,.150],[.318,.150]],pen:.0125},
 three:{yaw:.72,up:.26,side:1,low:[.142,.338],top:[.148,.258],corners:[[.060,.292],[.194,.288]],septum:[.168,.204],wings:[null,[.098,.172]],ears:[null,[-.285,.158]],pen:.0125},
 court:{yaw:1.5,up:.10,side:1,low:[.302,.292],top:[.318,.196],corners:[[.222,.238]],septum:[.336,.158],wings:[null,[.288,.136]],ears:[null,[-.158,.135]],pen:.011},
 codex:{yaw:1.5,up:.12,side:1,low:[.342,.322],top:[.356,.190],corners:[[.240,.252]],septum:[.372,.152],wings:[null,[.302,.134]],ears:[null,[-.105,.150]],hang:.012,pen:.020},
 hide:{yaw:1.5,up:.12,side:1,low:[.318,.316],top:[.328,.172],corners:[[.205,.242]],septum:[.345,.142],wings:[null,[.292,.118]],ears:[null,[-.130,.125]],pen:.018}}
/* Which of them a workshop draws is read from where it puts two places of the standard head. */
const faceOf=map=>{const a=map(0,7),b=map(-.1,7);if(!a||!b)return null;const w=(a[0]-b[0])*10;return w<0?FACES.front:w>.3?FACES.three:w<.21?FACES.court:null}
const hull=Q=>{const S=Q.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),half=L=>{const o=[];for(const p of L){while(o.length>1&&(o.at(-1)[0]-o.at(-2)[0])*(p[1]-o.at(-2)[1])-(o.at(-1)[1]-o.at(-2)[1])*(p[0]-o.at(-2)[0])<=1e-9)o.pop();o.push(p)}o.pop();return o};return[...half(S),...half(S.reverse())]}
const deep=(c,k)=>blend(hex(c),'#120c08',k)
const colours=(o,d)=>{const J=SI.jewels||{},c=o.cloth||{},m=o.metal||{},n=J.stoneName?.(c.name)||J.stoneName?.(m.name),metal=!n&&J.METALS?.[String(m.name||'').toLowerCase()],col=J.hexOf?.(metal?m.col:c.col||m.col,metal?metal[1]:J.STONES?.[n||d]?.[0]||J.METALS?.[d]?.[1])||'#7a5230',t=o.trim||{},tn=J.stoneName?.(t.name);
 return{col,trim:t.col||tn?J.hexOf?.(t.col,J.STONES?.[tn]?.[0]||'#a8321c'):null}}
const outlines=(spec,face)=>{const P=SI.pierced?.plan(spec),F=typeof face==='string'?FACES[face]:face;if(!P||!F)return null;const out=[],skin=hex(spec.skin?.col||'#c99b7a'),lip=blend(skin,'#8a4438',.32)
 const view=yaw=>{const c=Math.cos(yaw),s=Math.sin(yaw),e=Math.cos(F.up),u=Math.sin(F.up);return{at:(o,v)=>{const x=v[0]*F.side,z=v[2]*c-x*s;return[o[0]+(x*c+v[2]*s)*DM,o[1]-(v[1]*e-z*u)*DM]},to:v=>v[1]*u+(v[2]*c-v[0]*F.side*s)*e}},V=view(F.yaw),side=F.yaw>1.2
 const area=(a,col,ink=1)=>out.push({area:a,col,ink}),line=(l,w,col)=>out.push({line:l,w,col}),spot=(p,r,col,ink=1)=>out.push({dot:[p[0],p[1],Math.max(.006,r)],col,ink})
 /* a wheel about the axis n: its rim, then the face that is turned to us */
 const wheel=(o,c,X,Y,n,rx,ry,t,col,trim,E=V)=>{const R=(k,h)=>range(28,i=>{const a=i/28*2*PI;return E.at(o,add(add(add(c,X,Math.cos(a)*rx*k),Y,Math.sin(a)*ry*k),n,h))}),h=E.to(n)>=0?t/2:-t/2;area(hull([...R(1,t/2),...R(1,-t/2)]),deep(col,.28));area(R(.97,h),col,.6);if(trim)area(R(.46,h),trim,.5);return R}
 const frame=n=>{const X=unit(Math.abs(n[1])>.9?cross([0,0,1],n):cross([0,1,0],n));return[X,cross(n,X)]},tube=(o,a,b,r0,r1,col,E=V)=>{const p=E.at(o,a),q=E.at(o,b),d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<.012)return spot(p,Math.max(r0,r1)*DM,col);const nx=-(q[1]-p[1])/d*DM,ny=(q[0]-p[0])/d*DM;area([[p[0]+nx*r0,p[1]+ny*r0,1],[q[0]+nx*r1,q[1]+ny*r1,r1>.004?1:0],[q[0]-nx*r1,q[1]-ny*r1,r1>.004?1:0],[p[0]-nx*r0,p[1]-ny*r0,1]],col)}
 const of=D=>spec.wear.find(w=>SI.pierced.keyOf(w)===D.key)||{},spread=.262
 // ---- the ears: a loop of skin, and what it holds
 for(const D of P.ears||[]){const o=spec.wear.find(w=>w.id==='extra_ear_world'&&w.kind===D.kind)||{},K=colours(o,D.kind==='tunnel'?'steel':'wood');for(const s of D.sides){const at=s>0?F.ears[0]:F.ears[1];if(!at)continue;const big=smooth(.03,.20,D.R),n=side?unit([-F.side*.3,.04,1]):unit([s*mix(.75,.25,big),.05,mix(.6,1,big)]),E=view(side?0:F.yaw)
   if(D.kind==='loop'){const l=Math.max(.5,D.L)*DM,w=.060+.03*l;const R=range(26,i=>{const a=i/26*2*PI;return[at[0]+Math.cos(a)*w*(1-.25*Math.sin(-a)),at[1]+l*.5+Math.sin(a)*l*.56]});line([...R,R[0]],.030+F.pen*1.6,'#1d130d');line([...R,R[0]],.030,skin);continue}
   const[X,Y]=frame(n),c=[0,-D.R*1.02,0],ring=k=>range(30,i=>{const a=i/30*2*PI;return E.at(at,add(add(c,X,Math.cos(a)*D.R*k),Y,Math.sin(a)*D.R*k))}),t=D.kind==='cylinder'?Math.max(.3,(+o.thick_cm||6)*.1):(+o.thick_cm||1)*.1
   if(D.kind==='cylinder'){tube(at,add(c,n,-t*.35),add(c,n,t*.65),D.R,D.R,K.col,E);continue}
   const R=ring(1),r=D.R*DM;line([...R,R[0]],.022+F.pen*1.4+.02*r,'#1d130d');if(D.kind==='tunnel'){area(R,deep(K.col,.75),0);line([...R,R[0]],.022,K.col);line([...ring(1.18),ring(1.18)[0]],.016,skin)}else{wheel(at,c,X,Y,n,D.R*.95,D.R*.95,t*.5,K.col,K.trim,E);line([...R,R[0]],.020+.02*r,skin)}}}
 // ---- a disc in a lip, and the lip round it
 for(const D of[P.lower,P.upper]){if(!D)continue;const o=of(D),K=colours(o,'wood'),X=[1,0,0],s=Math.sin(D.tilt),c=Math.cos(D.tilt),Y=[0,s,c],n=[0,c,-s],m=D.upper?F.top:F.low,mid=mul(Y,D.ry*.92),A0=range(40,i=>i/40*2*PI),rim=k=>A0.map(a=>add(add(mid,X,Math.cos(a)*(D.rx+k)),Y,Math.sin(a)*(D.ry+k)))
  if(D.kind!=='loop'){area(hull([...F.corners,...rim(.02).map(v=>V.at(m,v))]),skin);wheel(m,mid,X,Y,n,D.rx,D.ry,D.thick,K.col,o.face==='centre'||o.face==='rings'?K.trim:null)}
  /* the band: from corner to corner round the front */const lo=side?PI*.5:PI*.03,hi=PI*.97,B=range(22,(i,t)=>{const a=mix(hi,lo,t);return V.at(m,add(add(mid,X,-F.side*-Math.cos(a)*(D.rx+.035)),Y,Math.sin(a)*(D.ry+.035)))}),a=F.corners[0],b=F.corners[1],L=[a,...(Math.hypot(B[0][0]-a[0],B[0][1]-a[1])>Math.hypot(B.at(-1)[0]-a[0],B.at(-1)[1]-a[1])&&b?B.reverse():B),...(b?[b]:[])],w=mix(.030,.020,smooth(.2,.6,D.rx));line(L,w+F.pen*1.5,'#1d130d');line(L,w,lip)}
 // ---- through the wall of the nose
 for(const D of P.nose||[]){const o=of(D),m=F.septum,E=F.hang!==undefined?view(0):V,q=F.hang!==undefined?[m[0]+F.hang,m[1]+.012]:m,K=colours(o,{bone:'bone',tusks:'tusk',plate:'gold',open_ring:'gold',feathers:'bone',bead_strings:'bone',horseshoe:'steel'}[D.kind]),arc=(R,a0,a1,sq=1)=>range(26,(i,t)=>{const a=mix(a0,a1,t);return E.at(q,[Math.sin(a)*R,Math.cos(a)*R*sq-R*sq,.02])})
  if(D.kind==='bone'){if(D.bow){const c=range(15,(i,t)=>E.at(q,[(t-.5)*D.L,D.bow*(2*t-1)**2,.03]));line(c,D.r*2*DM+F.pen*.9,'#1d130d');line(c,D.r*2*DM,K.col)}else tube(q,[-D.L/2,0,0],[D.L/2,0,0],D.r,D.r,K.col,E);if(o.tips==='flared')for(const s of[-1,1])spot(E.at(q,[s*D.L/2,D.bow||0,0]),D.r*1.5*DM,K.col)}
  else if(D.kind==='tusks')for(const s of[-1,1]){const c=range(12,(i,t)=>E.at(q,[s*D.L*.5*Math.sin(t*1.9)/Math.sin(1.57),(D.down?-1:1)*D.L*.30*(1-Math.cos(t*1.9)),.05]));line(c,D.r*2*DM+F.pen*1.2,'#1d130d');line(c,D.r*2*DM,K.col)}
  else if(D.kind==='feathers')for(const s of[-1,1])tube(q,[s*.05,0,.02],[s*D.L*.8,D.L*.45,.02],D.r,D.r*3.4,K.trim||K.col,E)
  else if(D.kind==='open_ring'){const c=arc(D.W/2,.3,2*PI-.3);line(c,D.r*2.4*DM+F.pen*1.2,'#1d130d');line(c,D.r*2.4*DM,K.col)}
  else if(D.kind==='horseshoe'){const c=arc(D.W/2,1.0,2*PI-1.0);line(c,.011,K.col);for(const p of[c[0],c.at(-1)])spot(p,.010,K.col,.6)}
  else if(D.kind==='bead_strings')for(let i=0;i<D.n;i++)for(let j=0;j<5;j++)spot(E.at(q,[(i-(D.n-1)/2)*.05,-.06-D.L*j/4.6,.04]),.011,j&1?K.col:K.trim||'#2b5fa8',.5)
  else if(D.kind==='plate'){const{W,H,edge}=SI.pierced.plate(D,o,!(o.metal?.name)||SI.jewels?.stoneName?.(o.cloth?.name)==='nacre');if(edge){const U=range(31,(i,t)=>t*1.96-.98);area([...U.map(u=>E.at(q,[u*W,edge(u)[0],.06])),...U.reverse().map(u=>E.at(q,[u*W,edge(u)[1],.06]))],K.col)}else for(const s of[-1,1]){const c=range(40,(i,t)=>{const a=t*3.2*2*PI,r=W*.47*(1-t*.9);return E.at(q,[s*(W*.51)+Math.sin(a)*r*s,-H*.05-Math.cos(a)*r,.06])});line(c,.016,K.col)}}}
 // ---- pins, labrets, plugs, studs
 for(const D of P.studs||[]){const o=of(D),K=colours(o,D.piece==='nose'?(D.kind==='wing_pins'?'bamboo':'jet'):D.form==='pin'||D.form==='peg'?'quartz':D.form==='ball'||D.form==='ring'||D.form==='bar'?'steel':D.form==='eagle'?'gold':'wood'),[x,y]=D.q;if(side&&x>.02)continue;let p;const near=x*F.side>0?1:0
  if(D.piece==='lip'){const up=y>6.61,m=up?F.top:F.low,t=clamp(Math.abs(x)/spread,0,1.15),c=side?F.corners[0]:F.corners[near];p=[mix(m[0],c[0],side?t**1.4:t),mix(m[1],c[1],t**2.2)];if(o.place==='beauty')p=[p[0],p[1]-.006]}
  else if(D.piece==='nose'){p=x>0?F.wings[0]:F.wings[1];if(!p)continue}else if(side&&D.place==='bridge')p=[F.septum[0]-.055,-.035];else{p=F.map?.(x,y)||[F.side*x*Math.cos(F.yaw)*DM+(side?.16:F.yaw?.10:0),(7.28-y)*.46]}
  const ax=D.ax||unit([Math.sign(x)*Math.min(.8,Math.abs(x)*1.8),-.04,1]),f=D.form
  if(f==='ball')spot(p,D.R*1.15*DM,K.col,.6);else if(f==='ring'){const r=D.R*DM;line(range(18,(i,t)=>[p[0]+Math.sin(t*2*PI)*r*.42,p[1]-r*.75+Math.cos(t*2*PI)*r]),.012,K.col)}
  else if(f==='bar')for(const s of[-1,1])spot([p[0]+s*(D.place==='bridge'?.036:.006),p[1]+(D.place==='bridge'?0:s*.020)],.010,K.col,.6)
  else if(f==='bow'){/* one flat bow of ivory, its points turned down */const W=D.L/2,U=range(17,(i,t)=>t*2-1),w=u=>D.R*DM*1.5*(1-.84*smooth(.3,1,Math.abs(u))),at=u=>V.at(p,[u*W,.02-W*.46*Math.abs(u)**1.7,.05]);area([...U.map(u=>[at(u)[0],at(u)[1]-w(u)]),...U.reverse().map(u=>[at(u)[0],at(u)[1]+w(u)])],K.col)}
  else if(f==='row')for(let j=0;j<3;j++)line([V.at(p,[0,-D.L*(j/3+.02),.05]),V.at(p,[0,-D.L*(j/3+.29),.05])],.014,K.trim||K.col)
  else if(f==='beaded')for(let j=0;j<4;j++)spot(V.at(p,mul(add(ax,[0,-.8,0]),D.L*j/3.4)),.012,j&1?K.trim||'#2b5fa8':K.col,.6)
  else if(/^(stick|pin|peg|tembeta|feather)$/.test(f)){const e=mul(ax,D.L);if(f==='feather'){tube(p,[0,0,0],e,.02,.03,'#e9dcc2');tube(p,mul(e,.12),e,.03,Math.min(.16,D.L*.10),K.trim||K.col)}else tube(p,[0,0,0],e,Math.max(.014,D.R),Math.max(.010,D.R*(f==='pin'?.45:f==='peg'?.7:.85)),K.col)}
  else{const[X,Y]=frame(ax),c=mul(ax,D.L*.5);wheel(p,c,X,Y,ax,D.R,D.R,D.L,K.col,f==='bead_disc'?K.trim||'#1f56a0':null);if(f==='eagle'){const a=V.at(p,mul(ax,D.L*.7)),b=V.at(p,mul(ax,D.L*1.6)),r=D.R*DM*1.25,d=Math.sign(b[0]-a[0])||1,l=Math.max(r,Math.abs(b[0]-a[0]));area([[a[0],a[1]+r*.6],[a[0],a[1]-r*.8],[a[0]+d*l*.5,a[1]-r],[a[0]+d*l*.95,a[1]-r*.5],[a[0]+d*l*1.05,a[1]+r*.5,1],[a[0]+d*l*.75,a[1]-r*.05],[a[0]+d*l*.45,a[1]+r*.5]],K.col)}}}
 return out}
const draw=(S,spec,face,map)=>{const L=outlines(spec,{...face,map}),pen=face.pen,c=S.ink?.c||S.pencil?.c||'#2a1a12',ink=k=>k?{w:pen*k,c}:undefined;for(const q of L||[])if(q.area)S.flat(q.area,{c:q.col,line:ink(q.ink)});else if(q.dot)S.flat(A.ngon(12,q.dot[2],q.dot[0],q.dot[1],.2).reduce((r,v,i,z)=>i&1?r:[...r,[v,z[i+1]]],[]),{c:q.col,line:ink(q.ink)});else S.line(q.line,q.w,{c:q.col==='#1d130d'?c:q.col,in:0,out:0,cal:.04,a:1,p:null})}
/* Whose face it is: only the one who was asked for wears them, not the people drawn beside him. He is known by his own list of marks. */
const mine=new WeakMap(),take=A.take,spots=A.spots
A.take=(spec,o)=>{const j=take(spec,o);if(j?.q&&!j.q.hidden)mine.set(j.q.marks,j.q.spec);return j}
A.spots=(S,q,T,map,...rest)=>{spots(S,q,T,map,...rest)/* rest: where the features lie and how the head is turned, for the designs on the skin */;const spec=mine.get(q.marks);if(!spec||!SI.pierced?.plan(spec))return;const f=faceOf(map)||(S.pencil?FACES.hide:FACES.codex);S.later=()=>draw(S,spec,f,map)}
/* For a maker with places of his own: his head is set down in the frame of the workshops, and the answer is carried back. A lobe hangs .13 of a head under the place where the ear begins. */
const lines=o=>{const at=o.head?.at||{},M=at.mouth,C=at.chin;if(!SI.pierced?.plan(o.spec))return[];if(!M||!C)throw Error('pierced.lines: the places mouth and chin are needed');const v=o.head.view||0,yaw=Math.abs(v)*PI/180,f=v<0?-1:1,s=Math.sin(yaw),turned=yaw>.3,side=yaw>1.2,hand=Math.sign(C[1]-M[1])||1,H=Math.abs(C[1]-M[1])/.204,to=p=>p&&[(p[0]-M[0])/H*f,(p[1]-M[1])/H*hand+.296],back=p=>[M[0]+p[0]*H*f,M[1]+(p[1]-.296)*H*hand];
 const tip=to(at['nose tip'])||[.05*s,.190],c=[to(at['lip corner'])||[(side?-.085:.086*Math.cos(yaw)),.294],to(at['-lip corner'])||[-.086*Math.cos(yaw),.294]].sort((a,b)=>a[0]-b[0]),lobe=p=>p&&[p[0]-(side?.04:turned?.03:-.026*Math.sign(p[0])),p[1]+.13],e=[to(at['-ear front'])||(side?null:turned?null:[-.292,.02]),to(at['ear front'])||(side?[-.42,.02]:turned?null:[.292,.02])];
 const ears=turned?[null,lobe([e[0],e[1]].filter(Boolean).sort((a,b)=>a[0]-b[0])[0]||[-.40,.02])]:[lobe(e[0]),lobe(e[1])],F={yaw,up:.22,side:turned?1:-1,low:[-.012*s,.340],top:[.004*s,.260],corners:side?[c[0]]:c,septum:[tip[0]-.036*s,tip[1]+.022],wings:turned?[null,[tip[0]-.066*s,tip[1]-.008]]:[[.070,tip[1]-.010],[-.070,tip[1]-.010]],ears,pen:.0125};
 return outlines(o.spec,F).map(q=>{const m={make:'thing',ink:A.css(q.col),edge:q.ink||0};if(q.dot)return{...m,dot:[...back(q.dot),q.dot[2]*H]};if(q.line)return{...m,line:q.line.flatMap(back),w:q.line.map(()=>q.w*H)};return{...m,area:[q.area.flatMap(back)]}})}
/* The same for a maker with a brush of his own, as SI.skinArt.each: fill(P, mark), line(P, breadth, mark), P [[x, y], ..]. */
const pairs=L=>L.reduce((r,v,i)=>i&1?(r.at(-1).push(v),r):[...r,[v]],[]),each=(o,by)=>{for(const m of lines(o))if(m.dot)by.fill(A.ngon(12,m.dot[2],m.dot[0],m.dot[1]).reduce((r,v,i)=>i&1?(r.at(-1).push(v),r):[...r,[v]],[]),m);else if(m.line)by.line(pairs(m.line),m.w[0],m);else by.fill(pairs(m.area[0]),m)}
SI.pierced={...SI.pierced,FACES,outlines,lines,each}
}}
