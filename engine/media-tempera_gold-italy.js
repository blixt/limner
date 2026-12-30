/* EGG TEMPERA, ITALY and whoever learned there: Siena and Florence about 1300 to 1500, Barcelona, Prague.   (docs/craft/tempera_gold.md)
   Until about 1435 on burnished gold; later mostly before a painted wall or sky, but the gold ground never quite stopped (a Saint Dominic of Crivelli's is of 1472).  Cloth of gold: about 1315 to 1450 the leaf lies under the paint and is scraped bare again (Simone Martini began it), on a painted ground too; before and after gold is laid over the paint on a sticky mordant. */
{
const X=SI.px,K=SI.kit,{clamp,mix,smooth}=SI,W=SI.walls,T=SI.tempera,{L,up}=T,{pts,seen,long,beside,cut,blend,jog,CLASS}=W,TAU=Math.PI*2
/* Pots for flesh, dark to light: two of green earth, three of flesh, one nearly white;  pink: vermilion with white;  the masters differ in how much green they leave, how warm and how pale they paint. */
const HANDS=[
 {name:'siena',pots:[[29,5,16],[41,2,21],[53,1,25],[63,4,25],[71,5,22],[78,4,18]],pink:[59,19,21],green:.55,blush:.80},
 {name:'florence',pots:[[26,10,20],[38,9,26],[49,8,29],[59,10,30],[67,10,27],[75,7,22]],pink:[54,23,25],green:.60,blush:.85},
 {name:'pale',pots:[[36,6,17],[48,3,21],[60,2,23],[69,4,20],[77,4,17],[84,2,14]],pink:[65,18,18],green:.40,blush:.80},
 {name:'rose',pots:[[31,8,17],[42,5,22],[54,5,25],[64,7,23],[72,8,20],[78,6,17]],pink:[59,22,21],green:.65,blush:.85}]
T.italy=(B,spec)=>{const P=T.open(B,spec),{o,S,k,mm,Hm,ppm,seed,rs,side,year,girl,kid,old}=P,{w,h}=B,r=rs(801),rgb=X.tmp(w,h,'rgba16f',{linear:true}),onGold=o.gold===true||o.gold!==false&&!o.ground&&!(spec.background?.col)&&(year<1435||year<1500&&r()<.25),/* the palest of them painted ladies */q0=r()*4|0,H=HANDS[o.master??(year<1400?[0,0,3,girl||kid?2:0][q0]:[1,girl||kid?2:3,3,1][q0])]||HANDS[0]
 // 1 which cloth has gold in it: there the leaf will be left bare
 const net={},inks=T.inks(P,rs(802)),flows=S?T.drapes(P,rs(806),{pleats:girl?.35:1}):[],ok=T.gilt(P);if(ok&&year>1314&&year<1450)T.woven(P,net,ok)
 // 2 the ground
 const g=rs(804),framed=onGold&&o.border!==false&&g()<.42?9+6*g():0,tool=onGold&&o.border!==false?T.tooled(P,g,{inset:framed}):null
 let edge=null,gold=null;if(onGold){T.gold(P,g,{tool,net:net.tex,frame:framed,swap:g()<.16?1:0,worn:.15+.5*g(),diaper:g()<.14?1:0,to:rgb});if(net.tex)gold=K.map(w,h,'uniform sampler2D t;vec4 at(ivec2 q){return texelFetch(t,q,0);}',{in:{t:rgb}})}else{if(net.tex)gold=T.gold(P,rs(816),{net:net.tex,worn:.3});const avoid=Object.values(inks.of).sort((a,b)=>b.n-a.n)[0];T.wall(P,rgb,g,{col:typeof o.ground==='string'?o.ground:spec.background?.col,avoid:avoid?.tones[1]});edge=o.border===false?null:[null,null,'wood','brown','pink','wood'][g()*6|0]}
 SI.tell?.(.3)
 if(!S)return T.finish(P,rgb)
 const pen=T.pen(P,rgb,rs(805));if(onGold){T.scratched(P,pen,r);pen.put()}
 // 3 cloth
 const fold=T.folds(P,rs(807),{flows}),cl=K.map(w,h,T.CLOTH,{mm,in:{who:P.who,cloth:P.soft('c>5.5?1.:0.',3.2*k),dye_:W.dyes(P,.5),ink:inks.tex,shade_:fold},set:{lamp:P.lamp,deep_:1.05,steps_:0,crisp_:0}}),way=T.ways(P,flows)
 T.coat(P,rgb,cl);T.weft(P,rgb,cl,{way});if(gold)T.leafed(P,rgb,gold,net.tex);else if(ok)T.gilded(P,rgb,cl,ok);const q8=rs(808);T.foldLines(P,pen,flows,inks,q8);T.wound(P,rgb,inks);T.sewn(P,pen,inks,q8);pen.put()
 SI.tell?.(.5)
 // 4 flesh
 const{pots,pink}=T.flesh(P,rgb,{pots:H.pots,pink:H.pink,green:H.green,blush:H.blush*(kid?1:girl?1:.80),deep:girl||kid?1:1.3,lift:3.55,gain:girl||kid?1.9:2.3,rim:girl||kid?1.0:1.5,steps:.35,relief:{deep:girl||kid?1:1.2}})
 // 5 the drawing, then hair over the edge of flesh and gold
 T.linen(P,rgb);if(P.face)face(P,pen,pots,pink,rs(809),{girl,kid,old});T.fingers(P,pen,rs(814),{pots,pink});T.contour(P,rgb,{line:T.under_line(onGold?[26,12,14]:[27,14,16],pots),half:onGold?.19:.16});T.edges(P,pen,rs(810),{round:false,line:T.under_line(onGold?[30,12,16]:[38,14,20],pots),lift:pots[0][0]<24?7:18,w:onGold?.27:.19,a:onGold?.85:.62,inks,soft:1});T.furs(P,pen,rs(818),inks);pen.put()
 SI.tell?.(.7)
 T.hair(P,rgb,rs(811));T.jewels(P,pen,rs(812));pen.put()
 // 6 HERE is the place of what the skin carries: paint, tattoos, scars
 T.marks(P,rgb)
 // 7 the years, the camera
 T.border(P,rgb,rs(815),edge);const y=rs(813);return T.finish(P,rgb,{cracks:y()<.55?.6+.4*y():0,lip:framed||edge?0:.5+1.0*y(),film:.6+.8*y()})}
T.HANDS=HANDS
/* The features, painted in the flesh and with its strokes (-2.js).  Before 1430 the eye has no light in it; brows are as thick as they are. */
function face(P,pen,pots,pink,r,{girl,kid,old}){const{S,spec,k,side,year}=P,F=S.face,hc=T.lab_(spec.brows?.col||spec.hair?.col||'#5a4030'),ic=T.lab_(spec.eyes?.iris||'#5d4030'),lum=pots[3][0]-63,late=year>1430
 const C={pots,pink,line:[21,10,11],soft:[clamp(41+lum*.5,20,48),15,21],iris:[clamp(ic[0]*.82,8,52),ic[1]*.95,ic[2]*.95+1],white:[clamp(63+lum*.4,50,66),1,11],glint:late,lash:late?.55:.25,old,z:kid?1.02:1.0,lid:kid?.8:1,hollow:kid?.5:1,brow:[clamp(hc[0]*.62+8,9,48),hc[1]*.8+3,hc[2]*.8+4]}
 for(const e of F.eyes)if(e.K>.08&&e.upper)T.eye(P,pen,e,C,r);for(const b of F.brows)T.brow(P,pen,b,C,r,{dz:.5})
 T.nose(P,pen,F.nose,C,r);T.mouth(P,pen,F.mouth,C,r);T.ear(P,pen,C,r);T.age(P,pen,F,C,r)
}
}
