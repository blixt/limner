/* "Dress of honour": a crown, a war bonnet, for whoever could have worn it. It lies under "More" and is always there, so that nothing moves; where the place and the year have none, it says so by offering only ordinary dress. */
const{h,fill}=require('./dom.js'),host=require('./host.js')
/* o: {place(), title(), set(value)}. look() asks again when the place, the year or the sex are others than last time. */
exports.choice=(ask,o)=>{const s=h('select.field',{aria:{label:'Dress of honour'},onchange:()=>o.set(s.value)}),el=h('label.pair.honour',{},h('span.name','Dress of honour'),s);let last=null
 const show=T=>{const now=o.title(),O=[['',T.length||!now?'Ordinary dress':now],...(T.length>1?[['true','Any of these']]:[]),...T.map(t=>[t,t])];if(T.length&&!O.some(x=>x[0]===ask.honours))ask.honours='';fill(s,O.map(([v,n])=>h('option',{value:v},n)));s.disabled=!T.length;s.value=T.length?ask.honours:''}
 el.look=async()=>{const q={place:o.place(),year:ask.year,sex:ask.sex},k=JSON.stringify([q,o.title()]);if(k===last)return;last=k;const T=q.place.length>2?await host.call('honours',q).catch(()=>[]):[];if(k===last)show(T)};el.draw=()=>{if(!s.disabled)s.value=ask.honours};show([]);return el}
