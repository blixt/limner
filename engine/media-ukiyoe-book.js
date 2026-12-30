/* WHO IS IN THE PATTERN BOOK of the colour woodblock. The shops of Edo and Osaka had their own townspeople by heart: how a knot of hair sits, how four collars lie, how a robe falls. For them the sheet is drawn from that book (media-ukiyoe-sheet.js).
   A book of patterns turns everybody into the people it was made for: its faces and its way of turning a head are its own. So it is only opened when somebody asks for one of its poses (medium.pose), and then only for a sitter of whom it can show every piece: hair, robes, cloth, comb and pins, nothing left out, nothing swapped, nothing added. One thing it does not know, and the sitter himself is studied (media-ukiyoe-sitter.js).

     U.inBook(spec)     true: a pose of the book is asked for, and every piece of this sitter is in it.  This is the only place where that is decided
     U.notInBook(spec)  the first thing that is not, in a word; '' if all is
     U.hairKind(q)      the name of a head of hair in the book, or null    U.figureOf(cloth)   what lies on a cloth: a figure of the book, null for a plain one, undefined if the book has none like it */
{
const U=SI.ukiyoe=SI.ukiyoe||{}
/* hair that is not in the book is never turned into another */
const kind=(h={},female,year)=>{if(h.style==='h_topknot')return female?null:h.shaved_front?'chonmage':'fulltop';if(h.style!=='h_east_updo'||!female)return null;const f=h.form==='lantern'?h.bun||'shimada':h.form||'shimada';return f==='shimada'?year<1778?'harunobu':'shimada':/^(marumage|hyogo|sokuhatsu)$/.test(f)?f:null}
U.hairKind=q=>kind(q.hairOf,q.fem,q.year)
/* the threads and stencils of the weavers of these islands */
const PLAIN=/^(silk-plain|cotton-plain|silk-crepe|linen|ramie|hemp|satin|habutai|lawn)$/
U.figureOf=c=>{const n=c?.name||'silk-plain',st=c?.figure||c?.style||'';if(n==='silk-stripe-east')return'stripe';if(n==='komon')return'dots';if(n==='shibori')return!st||st==='kanoko'||st==='rings'?'kanoko':undefined;if(n==='kasuri')return'kasuri';if(n==='silk-clouds')return!st||st==='clouds'?'cloud':undefined;if(n==='satin'||n==='figured-silk')return st==='leaves'?'momiji':n==='satin'&&!st?null:undefined;return PLAIN.test(n)&&!st?null:undefined}
const known=c=>!c||U.figureOf(c)!==undefined
/* what may be said about each piece and is drawn */
const WEAR={
 chest_robe_cross:o=>known(o.cloth)&&known(o.trim)&&known(o.sash_cloth)&&o.over!=='right'&&!o.ties&&!o.round_band&&!o.length_cm&&!o.placed&&!/cord|bow/.test(o.sash||''),
 outer_robe_open:o=>known(o.cloth)&&known(o.trim)&&!o.placed&&!o.fur&&!/fur|round|high/.test(o.collar||''),
 outer_wing_shoulders:o=>known(o.cloth)&&!o.placed,
 extra_hair_ornament:(o,s)=>s.female>.5&&(o.kind==='comb'?Math.round(o.n??1)===1:o.kind==='pins'&&Math.round(o.n??2)<=2)}
const some=v=>(v?.amount??(v?.col?.5:0))>.1
U.notInBook=s=>{const h=s.hair||{},k=s.skin||{},m=s.makeup||{},b=s.body?.bones,W=s.wear||[];
 if((s.medium?.style||'')==='nianhua')return'a print of China';if(!(s.age>=18))return'under age';if(SI.lightOf(s).hide)return'the face withheld';if(!b||b[1]<.3||b[0]>.3)return'a face of another part of the world';
 if(!kind(h,s.female>.5,s.year))return'hair';if((h.curl||0)>.3||h.ribbon||h.streak)return'hair';if(s.beard&&(s.beard.length??1)>0&&s.beard.style!=='none')return'beard';
 if(s.bare)return'bare';if(!W.some(w=>w.id==='chest_robe_cross'))return'robe';const seen=/half|thigh|lap/.test(s.frame?.cut||'');for(const w of W){if(/^(legs|feet)_/.test(w.id)&&!seen)continue;if(!WEAR[w.id]?.(w,s)||W.filter(v=>v.id===w.id&&v.kind===w.kind).length>1)return w.id}
 if(s.hands&&(s.hands.as||s.hands)!=='none')return'hands';if(s.seat&&(s.seat.id||s.seat)!=='none')return'seat';
 if((s.body_art||[]).some(a=>a.id!=='brows_shaved'/* the brow is left out */))return'painted or tattooed';if((k.marks||[]).some(q=>!/^(mole|beauty)$/.test(q.kind||'mole'))||['patches','pits','acne','spots','veins'].some(q=>k[q]>.1))return'marks on the skin';if(some(m.lids)||some(m.liner))return'painted eyes';return''}
U.asked=s=>typeof s.medium?.pose==='string'&&(/^(stand|look|floor)$/.test(s.medium.pose)||Object.hasOwn(U.POSE,s.medium.pose))
U.inBook=s=>U.asked(s)&&!U.notInBook(s)
}
