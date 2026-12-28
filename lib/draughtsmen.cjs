/* Whose hand drew it. The drawn techniques know two to four ways of working each (engine/media-paper.js: HANDS); without a word from here they go by year alone. A country had its schools, though: Vienna drew on stone in full tone, Paris left the dress
   in outline, the academies of Italy stumped, the men round Greuze and Boucher hatched. SCHOOLS[medium] = [[land, from, to, how many of a hundred follow it, {way: weight}], …], the first that fits.
   way(id, spot [lat, lon], year, chance) -> name of a way, or null: then the engine chooses by the year. */
const LAND={germany:([a,o])=>a>45.4&&a<71&&o>=5.9&&o<32&&!(a<46.6&&o>7.5&&o<13.9),france:([a,o])=>a>42.2&&a<53.6&&o>-5.2&&o<7.4&&!(a>50&&o<1.8),italy:([a,o])=>a>36&&a<=46.6&&o>7.4&&o<18.6,britain:([a,o])=>a>49.8&&a<61&&o>-11&&o<1.8,america:([a,o])=>a>24&&a<56&&o>-130&&o<-58,any:()=>true}
const SCHOOLS={
 /* always one of them: where a head stands and how large it is depends on it (stand.cjs) */lithograph:[['germany',1790,1893,100,{vienna:5,gallery:1}],['germany',1894,2100,100,{berlin:1}],['france',1790,1893,100,{paris:5,gallery:1}],['america',1894,2100,100,{newyork:1}],['any',1790,1893,100,{paris:2,vienna:1,gallery:2}],['any',1894,2100,100,{berlin:1,newyork:1}]],
 pencil:[['italy',1795,1850,70,{contour:1}],['france',1795,1870,60,{contour:3,sketch:1}],['germany',1805,1860,65,{contour:1}],['britain',1790,1860,60,{stump:3,sketch:1}],['america',1800,1860,45,{stump:1,contour:1}]],
 redchalk:[['france',1715,1800,65,{academy:3,soft:1}],['italy',1650,1800,60,{soft:2,line:1}]],
 chalks:[['france',1690,1800,75,{stump:3,mingled:2,covered:2}],['italy',1560,1700,70,{stump:3,line:1}],['germany',1800,1870,55,{stump:1}],['france',1840,1950,50,{line:1,mingled:1,stump:1}]],
 charcoal:[['america',1890,1935,50,{slab:1}],['britain',1890,1935,50,{slab:1}],['italy',1860,1915,60,{academy:1}],['france',1880,1915,50,{mass:3,sketch:1}]]}
exports.way=(id,spot,y,chance)=>{const S=spot&&SCHOOLS[id]?.find(([land,a,b])=>y>=a&&y<=b&&LAND[land](spot));if(!S||chance()*100>=S[3])return null;const W=Object.entries(S[4]);let v=chance()*W.reduce((n,w)=>n+w[1],0);return(W.find(w=>(v-=w[1])<0)||W[0])[0]}
