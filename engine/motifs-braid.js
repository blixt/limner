/* LAID BRAID: cord, coiled wire and spangles sewn on velvet, for robes of the Burmese court of about 1870 (read the top of motif.js). A panel has a cusped outline, and the braid runs along it again and again, each line inside the last; what is left in the middle is velvet with spangles.
   Usual slots: braid, light, coil (the wire between two cords), dark (the shade where a cord lies on the velvet), velvet, spangle, green (a foil here and there).
     braid_cloud   one cusped cloud; form: 'leaf' ends in a point      braid_front   the long panel down the front of an open robe, straight cords at its sides, three clouds one over the other
   After what one sees on robes of that court that are kept, none copied. */
{
const M=SI.motif,{way,even}=M,TAU=Math.PI*2,add=M.add
const DYE={braid:'#b0965a',light:'#e2d09a',coil:'#8d6f3e',dark:'#231f0d',velvet:'#4a4719',spangle:'#f4e9bf',green:'#3f7a5e',plum:'#5e3350'}
/* cords side by side along a line: drawn from the broadest to the narrowest, so that every one keeps its distance from the last however sharply the line turns */
const laid=(p,P,w)=>{/* it stands 2 or 3 mm high: a shade on the velvet at the side away from the light */p.line(P.map(([x,y])=>[x+w*.13,y+w*.16]),w*1.04,'dark',.15);for(const[k,c,z]of[[1,'dark',.25],[.94,'braid',.72],[.80,'dark',.3],[.74,'coil',.6],[.56,'dark',.3],[.50,'braid',.8],[.17,'dark',.35]])p.line(P,w*k,c,z);p.row(P,w*.13,w*.17,'light',.98)}
/* spangles, each sewn on by itself, so that they do not all look the same way: some catch the light, some do not */
const strewn=(p,L,r,every=1)=>L.forEach(([x,y],i)=>{if(i%every)return;const z=(i*7+Math.round(x*3+y*5))%5;p.dot(x+r*.2,y+r*.25,r*1.12,'dark',.2);p.dot(x,y,r,z===0?'spangle':z<3?'light':'braid',.9);p.dot(x,y,r*.26,'dark',.9)})
const closed=P=>{const Q=way(P,true,6);return[...Q,Q[0]]}
const flower=(p,x,y,r,c='spangle')=>{for(let i=0;i<6;i++)p.dot(x+Math.cos(i*TAU/6)*r,y+Math.sin(i*TAU/6)*r,r*.42,i%2?'light':'braid',.85);p.dot(x,y,r*.42,c,.98)}
const CLOUD=[[-46,12],[-40,-10],[-25,-16],[-20,-30],[0,-34],[13,-24],[28,-33],[45,-20],[43,-3],[32,4],[41,17],[29,31],[10,25],[-4,34],[-22,28],[-30,18]],LEAF=[[-44,20],[-40,-4],[-24,-15],[-22,-29],[-4,-34],[8,-23],[26,-27],[50,-40],[45,-14],[32,2],[38,16],[24,29],[6,24],[-8,33],[-28,30]]
/* one cloud: the cords round about, line within line, a thread of velvet between them, a ripple of thin cord and a flower of spangles in what is left */
const cloud=(p,P,w,green,n=3)=>{const O=closed(P);p.fill(O,'velvet',.2);let x=0,y=0,R=0;for(const q of P){x+=q[0]/P.length;y+=q[1]/P.length}for(const q of P)R+=Math.hypot(q[0]-x,q[1]-y)/P.length;const I=k=>O.map(([a,b])=>[x+(a-x)*k,y+(b-y)*k]);for(let i=n-1;i>=0;i--)laid(p,I(1-i*w*1.13/R),i%2?w*.8:w);const k=1-n*w*1.13/R;if(k>.12){p.row(I(k+.02),w*.15,w*.24,green?'green':'spangle',.9);if(k>.3){p.line(I(k-.13),w*.26,'braid',.6);p.line(I(k-.13),w*.09,'light',.9)}flower(p,x,y,Math.min(w*.34,k*R*.4))}}
add('braid_cloud',DYE,(p,o)=>cloud(p,o.form?LEAF:CLOUD,o.form==='great'?3.8:7.4,o.green,o.form==='great'?5:3),{w:116,h:92})
add('braid_front',DYE,p=>{const at=(x,k=1)=>[[x-2*k,-150],[x-4*k,-84],[x-9*k,-10],[x-8*k,64],[x,116],[x+9*k,150]];p.fill([...way(at(-51),false,6),...way(at(51,.4),false,6).reverse()],'velvet',.2);
 // five cords along the opening, four at the side, each a hair of velvet from the next
 for(const[x,k,w]of[[-46.4,1,6.4],[-39.6,.96,5.2],[-33,.92,6.4],[-26.2,.88,5.2],[-19.6,.84,6.4],[21.4,.6,6.4],[28.2,.55,5.2],[34.8,.5,6.4],[41.6,.45,5.2],[47.8,.4,5.6]])laid(p,way(at(x,k),false,7),w);
 // between them the channel: spangles row beside row on a ripple of thin cord
 for(const[x,k]of[[-9,.8],[1,.72],[11,.66]])p.line(even(way(at(x,k),false,7),72).map(([a,b],i)=>[a+(i%2?1.8:-1.8),b]),1.3,'coil',.45);for(let j=0;j<6;j++)strewn(p,even(way(at(-13.6+j*5.6,.82-j*.035),false,7),92).slice(j%2?0:1).map(([a,b])=>[a,b+(j%2)*1.6]),1.15);
 // where the fronts close over the waist a cusped cloud, and a smaller one over it
 p.at(-3,96,0,[.92,.98],()=>cloud(p,CLOUD,7,1,3));p.at(-10,28,1.3,[.52,.40],()=>cloud(p,LEAF,12,0,2));p.at(-5,-52,1.75,[.46,-.34],()=>cloud(p,LEAF,13,1,2));
 laid(p,[[-52,-146],[48,-146]],6);laid(p,[[-43,146],[58,146]],6)},{w:110,h:302})
}
