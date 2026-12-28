/* Town and country. World/country-dress.json lists the dress of the land, and says when it had gone from the great towns; a sitter in or beside one of them hardly ever gets it. Data and two small functions; no browser.
   left(q, c, y) -> 1 where nothing is to be said, or the small weight that dress of the land has there: q.spot [lat, lon], c the culture, y the year
   is(c, o) -> true: this outfit is dress of the land */
const D=require('../world/country-dress.json'),{km}=require('./places.cjs'),{along}=require('./chance.cjs')
let great;const towns=()=>great??=require('../world/towns.json').towns.filter(t=>t[4]>=D.people).map(t=>[t[1],t[2]])
const sets=new Map(Object.entries(D.dress).map(([k,l])=>[k,new Set(l)]))
exports.is=(c,o)=>!!sets.get(c)?.has(o)
exports.left=(q,c,y)=>{if(!q.spot||!sets.has(c.id)||y<D.from||q.work||q.occasion||q.dress==='local'||q.people)return 1;const since=D.since[c.id];if(since?y<since:along(q.sex==='F'&&c.westernF||c.western||[[0,0]],y)<D.modern)return 1;return towns().some(([a,b])=>Math.abs(a-q.spot[0])<.5&&km(q.spot[0],q.spot[1],a,b)<=D.km)?D.left:1}
