/* What a picture could have been made in, northern and western Europe and the countries that shared its studios: [medium, from, to, {weight by class}, options(year, chance)].
   Dates and weights follow research/nordic/media.json. Country people had no painter before about 1800, so for them the early ones are "as if". */
const ALL=w=>({rural:w,town:w,gentry:w,clergy:w,child:w}),MEDIA=[
 ['woodcut',1480,1600,ALL(.8),(y,r)=>r()<.3?{colour:.6+.3*r()}:{}],
 ['panel',1000,1606,ALL(2.4)],
 ['engraving',1600,1800,{rural:.12,town:1.3,gentry:1.4,clergy:1.8,child:.03},(y,r)=>y<1625?{frame:'plain'}:{}],
 ['redchalk',1610,1812,{rural:2.2,town:1.6,gentry:1.4,clergy:1.2,child:2.6}],
 ['oil',1600,1800,{rural:2.6,town:3.2,gentry:3.4,clergy:3.4,child:2.4}],
 ['pastel',1748,1802,{rural:.25,town:1,gentry:1.3,clergy:.9,child:1}],
 ['silhouette',1776,1842,{rural:1.6,town:1.6,gentry:1,clergy:1.1,child:0}],
 ['miniature',1772,1840,{rural:0,town:.5,gentry:1.3,clergy:.5,child:.3}],
 ['wash',1792,1862,{rural:3,town:2.6,gentry:2.2,clergy:2.2,child:3}],
 ['oil',1801,1870,{rural:1.9,town:2.2,gentry:2.6,clergy:2.2,child:1.5}],
 ['lithograph',1826,1885,{rural:.2,town:1.5,gentry:1.6,clergy:2.2,child:.1},(y,r)=>y>1842&&r()<.45?{tint:1}:y>1836&&r()<.2?{china:true}:{}],
 ['pencil',1815,1957,ALL(2.6)],
 ['crayon',1866,1921,{rural:3.6,town:3.2,gentry:2.4,clergy:2.8,child:2.6}],
 ['oil',1871,1962,{rural:1.5,town:2,gentry:2.4,clergy:2.2,child:1.1}],
 ['etching',1886,1940,{rural:.8,town:.8,gentry:.8,clergy:.8,child:.3}],
 ['chalks',1872,1952,{rural:1.6,town:1.2,gentry:1.2,clergy:.9,child:2.4}],
 ['pastel',1892,1974,{rural:.8,town:1.1,gentry:1.3,clergy:.4,child:1.9}],
 ['charcoal',1912,2026,ALL(2)],['redchalk',1935,2026,ALL(1.1)],['pencil',1958,2026,ALL(3)],['oil',1963,2026,{rural:.7,town:.7,gentry:.7,clergy:.7,child:.4}]]
const group=(cls,child)=>child?'child':['town','uniform'].includes(cls)?'town':['gentry','clergy'].includes(cls)?cls:'rural'
exports.mediumFor=(y,cls,child,r)=>{const g=group(cls,child),q=Math.min(2026,y),L=MEDIA.filter(m=>q>=m[1]&&q<=m[2]&&m[3][g]>0);if(!L.length)return{id:'panel',inscription:false};let v=r()*L.reduce((s,m)=>s+m[3][g],0);const m=L.find(m=>(v-=m[3][g])<=0)||L.at(-1)
 // The year and the age of an invented sitting may not be painted on it as if they were known.
 return{id:m[0],...(m[4]?.(y,r)||{}),...(m[0]==='panel'||m[0]==='oil'?{inscription:false}:{})}}
exports.MEDIA=[...new Set(MEDIA.map(m=>m[0]))]
