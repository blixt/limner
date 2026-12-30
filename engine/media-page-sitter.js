/* THE SITTER ON THE PAINTED PAGE.   (owner: media-page; the leaf round him: media-page.js; the brush: media-tempera_gold-0.js to -4.js, any load order)

   Whoever sits is painted as he sits: his own skin, hair, hat, dress, pattern, jewels and hands, from the lines of SI.study and the brushes of the egg painters.  What the century brings is only the hand:
   how broad the pen is, whether a fold is a line, a wedge or a net of fine strokes, how many tones a cloth has, how far flesh is modelled.   No figure is put in his place, nothing is hung on him or put in his hand.

     SI.pageSitter(B, spec, {style, rgb, dim, cast})   paints him over `rgb` (rgba16f, linear light), which holds the leaf already */
{
const {clamp,mix,smooth}=SI
/* ink: the pen line, edge and inner: half its breadth round a shape and inside it;  deep, steps: how far cloth turns into shade, and in how many flat tones (crisp: with a clean edge between them, else they melt);  wash: how deep a line has a thin shade beside it, and nothing light;  fold: line (a dark line, a pale one beside it as strong as `pale`), facet (sharp wedges of light, white threads), brush (a net of strokes);
   flesh: pots from dark to light, as steps from the sitter's own skin (T.skin);  bold: the face in few even lines, else modelled;  hair: how close and how broad the lines in it lie */
const FLAT=[[45,14,20],[56,13,21],[65,11,21],[73,9,20],[78,8,18],[87,3,12]],SOFT=[[40,10,18],[51,8,20],[62,7,22],[71,8,21],[78,6,18],[85,3,13]],PINK=[64,26,22]
const HAND={
 insular:    {ink:[12,5,6],edge:.44,inner:.26,deep:.10,steps:0,fold:'line',pale:.85,most:9,flesh:{pots:FLAT,gain:.9,rim:1.3,deep:.35,blush:.35},bold:.40,hair:{per:1.15,wide:1.9}},
 carolingian:{ink:[20,14,12],edge:.32,inner:.20,deep:.85,steps:0,fold:'brush',pale:.8,most:8,flesh:{pots:SOFT,gain:1.9,rim:1.6,deep:.95,blush:.75},bold:.30,hair:{per:.70,wide:1.4}},
 romanesque: {ink:[14,8,8],edge:.40,inner:.24,deep:.45,steps:3,crisp:1,fold:'facet',pale:.9,most:9,flesh:{pots:FLAT,gain:1.4,rim:1.6,deep:.60,blush:.80},bold:.36,hair:{per:.95,wide:1.7}},
 gothic:     {ink:[12,7,7],edge:.34,inner:.24,deep:.13,steps:0,fold:'line',pale:0,most:7,wash:.42,flesh:{pots:FLAT,gain:1.0,rim:1.2,deep:.45,blush:.85},bold:.29,hair:{per:.85,wide:1.4}},
 byzantine:  {ink:[15,11,9],edge:.32,inner:.20,deep:.60,steps:4,crisp:.6,fold:'facet',pale:1,most:8,flesh:{pots:[[36,8,18],[47,8,23],[58,12,27],[68,12,27],[76,9,23],[86,4,16]],gain:2.4,rim:2,deep:1.2,blush:.6,steps:.4},hair:{per:.62,wide:1.35}},
 late_gothic:{ink:[20,13,13],edge:.27,inner:.17,deep:1.0,steps:0,fold:'brush',pale:1,most:9,flesh:{pots:SOFT,gain:1.7,rim:1.1,deep:.85,blush:.75},hair:{per:.46,wide:1.05}},
 ethiopian:  {ink:[9,3,3],edge:.44,inner:.32,deep:.12,steps:0,fold:'rows',pale:0,most:6,flesh:{pots:[[40,20,30],[52,20,33],[62,18,35],[68,17,36],[74,14,34],[84,8,28]],gain:1,rim:2,deep:.4,blush:.6},bold:.38,hair:{per:1,wide:1.7}}}
const MM=205/* the leaf seen as large as the panels these brushes were cut for: lines keep their breadth on the sheet */
SI.pageSitter=(B,spec,{style,rgb})=>{const T=SI.tempera,X=SI.px,K=SI.kit,W=SI.walls,{pts,long,beside,cut,blend,jog}=W,H=HAND[style]||HAND.gothic,P=T.open(B,{...spec,medium:{...spec.medium,mm:undefined}},{mm:MM}),{S,k,mm,rs,side,girl,kid,old}=P,{w,h}=B;if(!S)return null
 const pen=T.pen(P,rgb,rs(901)),r=rs(902),inks=T.inks(P,rs(903)),flows=T.drapes(P,rs(904),{pleats:style==='late_gothic'?.5:.8,most:H.most}),q=clamp(k/.32,.75,1.25)
 // 1 cloth: one pot for each piece, laid flat; what is woven or printed into it stays
 const soft=H.fold==='brush'||H.wash,fold=T.folds(P,rs(905),{flows,gain:H.fold==='brush'?1.05:H.fold==='facet'?.7:H.wash||.3,light:H.wash?0:1/* a thin wash of the same colour lies in the fold and nothing on its crest: a garment is flat */}),cl=K.map(w,h,T.CLOTH,{mm,in:{who:P.who,cloth:P.soft('c>5.5?1.:0.',3.4*k),dye_:W.dyes(P,.18),ink:inks.tex,shade_:fold},set:{lamp:H.deep<.5?[.12*side,.45,.88]:P.lamp,deep_:H.deep,steps_:H.steps,crisp_:H.crisp||0}});T.coat(P,rgb,cl)
 if(style==='late_gothic'||style==='carolingian')T.weft(P,rgb,cl,{way:T.ways(P,flows),a:.24,len:9,half:style==='carolingian'?.26:.13})
 const ok=T.gilt(P);if(ok)T.gilded(P,rgb,cl,ok)/* thread of gold: powdered gold in gum */
 // 2 folds
 const q8=rs(906);if(H.fold==='brush')T.foldLines(P,pen,flows,inks,q8,{gain:.95,light:style==='carolingian'?1.7:1.35});else if(H.fold==='facet'){T.planes(P,pen,flows,inks,q8);for(const f of flows){const c=inks.of[f.on];if(f.edge||!f.P_||!c)continue;pen.S(jog(f.P_,q8,.06),H.inner,blend(c.tones[0],H.ink,.55),.9,{shape:[.3,1,.8,.1],dry:.1,on:f.on})}}else lines(P,pen,flows,inks,q8,H,q)
 T.wound(P,rgb,inks);T.sewn(P,pen,inks,q8,{w:H.inner*.8,thread:false});pen.put();SI.tell?.(.5)
 // 3 flesh
 const F=H.flesh,few=!!H.bold,{pots,pink}=T.flesh(P,rgb,{pots:F.pots,pink:PINK,green:style==='byzantine'?.3:0,earth:'brown',blush:F.blush*(kid||girl?1:.75),lamp:few?[.18*side,.40,.90]:P.lamp,lift:few?3.6:3.55,gain:F.gain,rim:F.rim,deep:F.deep,steps:F.steps||0,neck:few?.7:1,grain:few?.5:.8,relief:{deep:few?.7:1.05},tints:[[.8,3,0],[-1,-2.5,1],[.6,0,3],[1.8,0,-1],[-1.8,1,1]],
  nets:few?()=>[{half:.24,len:4,a:.26,pitch:4.4,per:4,gap:.95,swing:.2,lean:.5}]:s=>[{face:1.57-.42*s,len:2.6,half:.12,gap:.66,pitch:3.6,a:.42},{face:1.57+.45*s,len:2.2,half:.11,gap:.62,pitch:3.4,a:.40}]})
 T.linen(P,rgb);const f8=rs(908),line=T.under_line(H.ink,pots),mid=T.under_line([H.ink[0]+16,H.ink[1]+9,H.ink[2]+9],pots.slice(1))
 if(P.face){if(few){spots(P,pen,pots,pink,f8,style);T.bold(P,pen,f8,{line,mid,w:H.bold*q,even:style==='carolingian'?.25:.7,girl,kid,old,white:[clamp(pots[4][0]+6,64,88),1,8],iris:own(P,.72,3),lip:P.skin_.lip,lower:.8})}else fine(P,pen,pots,pink,f8,{line,mid,girl,kid,old,late:style==='late_gothic'})}
 // 4 the pen goes round everything
 T.fingers(P,pen,rs(909),{pots,pink,line,w:H.inner*.9,model:few?0:.8,light:pots[5]});T.edges(P,pen,rs(910),{round:true,line,w:H.edge*.92,cloth:H.edge*.8,a:.94,inks,firm:.6});T.furs(P,pen,rs(911),inks);pen.put();SI.tell?.(.7)
 T.hair(P,rgb,rs(912),{soft:few?0:1,...H.hair,dark:few?.42:.28});T.jewels(P,pen,rs(913));if(style==='insular')touch(P,pen,rs(914));pen.put()
 // 5 what the skin carries, and spectacles
 T.marks(P,rgb,few?{k:1.7,soft:1.2,wob:1.2}:{});return P}
const own=(P,k,l)=>{const c=SI.tempera.lab_(P.spec.eyes?.iris||'#4a3024');return[c[0]*k+l,c[1]*.9,c[2]*.9]}
/* Two pages of the Lindisfarne Gospels have gold, a touch of it: here it is on one jewel, the largest that is of yellow metal */
const touch=(P,pen,r)=>{const{S,B,ppm,w}=P,{lab}=SI.walls,of=new Map,st=Math.max(2,Math.round(.9*ppm));for(let y=0;y<P.h;y+=st)for(let x=0;x<w;x+=st){const i=y*w+x,t=S.thing[i];if(S.things[t]?.kind!=='hard'||B.kind[i]!==B.KIND.metal||lab([0,1,2].map(j=>B.alb[i*3+j]))[2]<14)continue;let l=of.get(t);if(!l)of.set(t,l=[]);l.push([x/ppm,y/ppm])}
 const L=[...of.values()].sort((a,b)=>b.length-a.length)[0];if(L&&L.length>2)for(let i=0,n=Math.min(16,Math.ceil(L.length/3));i<n;i++){const[x,y]=L[(i+.5)/n*L.length|0];pen.dab(x,y,.9+.5*r(),.4+.5*r(),.22+.1*r(),[70+8*r(),4,38],.95,{dry:0})}}
/* folds as a pen draws them: a long line in the deep tone of the cloth, a pale one beside it;  rows: two or three side by side.  No two cross */
const lines=(P,pen,flows,inks,r,H,q)=>{const{long,beside,cut,blend,jog}=SI.walls,laid=[],free=clamp(P.k/.32,.6,1.4)*5.5;for(const f of flows){if(f.edge)continue;const c=inks.of[f.on];if(!c)continue;const Q=cut(f.P_||f.Q,f.P_?0:f.a??0,f.P_?1:f.b??1);if(long(Q)<11)continue;const M=[.1,.3,.5,.7,.9].map(t=>cut(Q,t,Math.min(1,t+.02))[0]);if(M.some(m=>laid.some(l=>Math.hypot(l[0]-m[0],l[1]-m[1])<free)))continue;laid.push(...M);const s=f.side||1,[D,B_,Hi,Z]=c.tones,dark=B_[0]<24,dk=dark?blend(Z,Hi,.4):blend(D,H.ink,B_[0]>60?.35:.6)/* on black cloth a fold is a grey line */,on=f.on
  if(H.fold==='rows'){for(let i=0,n=2+(r()*2.2|0);i<n;i++)pen.S(jog(beside(cut(Q,.05*i*r(),1-.10*i-.1*r()),s*i*(1.4+.3*r())),r,.10),i?H.inner*.7:H.inner,dk,i?.8:.92,{shape:[.5,1,1,.4],dry:.12,on});continue}
  pen.S(jog(Q,r,.08),H.inner*q*(.9+.25*r()),dk,.92,{shape:[.35,1,.85,.08],dry:.08,on});if(H.pale&&!dark)pen.S(jog(beside(cut(Q,.04+.08*r(),.72+.2*r()),-s*(1.05+.3*r())),r,.06),H.inner*q*.8,blend(Z,[93,0,7],B_[0]>60?.8:.45),H.pale,{shape:[.2,1,.8,.05],dry:.15,on})}}
/* red on the cheek in short strokes, white on nose, brow and chin: the few touches an early page gives a face */
const spots=(P,pen,pots,pink,r,style)=>{const{S,ppm,side}=P,s=side*(S.head.right[0]>0?1:-1),at=(x,y)=>{const p=S.face_(x,y),q=p&&p.seen!==false&&S.px(p.at);return q?[q[0]/ppm,q[1]/ppm]:null},T1=(L,h,c,a)=>{const Q=L.map(q=>at(...q)).filter(Boolean);if(Q.length>1)pen.S(Q,h*clamp(P.k/.32,.7,1.3),c,a,{shape:[.4,1,.9,.3],dry:.3,on:1})},w=[Math.min(94,pots[5][0]+3),pots[5][1],pots[5][2]*.8],e=style==='insular'?0:.55
 if(e){T1([[.015*s,7.38],[.015*s,7.16],[.015*s,6.98]],.20,w,e);T1([[.10*s,7.66],[.24*s,7.67],[.38*s,7.62]],.18,w,e*.8);T1([[-.04*s,6.31],[.08*s,6.31]],.20,w,e*.8);for(const z of[1,-1])T1([[.25*z,7.12],[.36*z,7.11],[.46*z,7.14]],.14,w,e*.7)}}
/* the last century of books paints a face as a miniature: soft strokes, hardly a line */
const fine=(P,pen,pots,pink,r,{line,mid,girl,kid,old,late})=>{const T=SI.tempera,{S,spec}=P,F=S.face,hc=T.lab_(spec.brows?.col||spec.hair?.col||'#5a4030'),ic=T.lab_(spec.eyes?.iris||'#5d4030'),lum=pots[3][0]-63
 const C={pots,pink,line,soft:mid,iris:[clamp(ic[0]*.82,8,52),ic[1]*.95,ic[2]*.95+1],white:[clamp(66+lum*.4,50,72),1,10],glint:late,lash:.2,old,z:1,lid:kid?.8:1,hollow:kid?.5:.9,brow:[clamp(hc[0]*.62+6,7,48),hc[1]*.8+3,hc[2]*.8+4]}
 for(const e of F.eyes)if(e.K>.08&&e.upper)T.eye(P,pen,e,C,r);for(const b of F.brows)T.brow(P,pen,b,C,r,{dz:.2});T.nose(P,pen,F.nose,C,r);T.mouth(P,pen,F.mouth,C,r);T.ear(P,pen,C,r);T.age(P,pen,F,C,r)}
}
