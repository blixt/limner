/* A hand for those who draw flat: a plate of hand-lines.js (the outlines of the anatomical hand in one way of lying, seen from one side), turned into points for whoever asks.
     SI.handPlate(kind, {flip, long, slim}) -> {fill: rings (the first the outside, the others holes), rim: [[before, points]], lines: [[weight, before, points]], nails: [[before, points]], front: rings, held: [x, y, angle, length] | null}
   x from the wrist (0) along the hand (1), y to the thumb (times flip); before: 1 where that part lies before a thing it holds. long stretches the fingers, slim narrows the hand, both by the taste of a school.
   Kinds: rest, side, over, laid, flat, open, palm, point, cup, and holding a thing: curl (seen from the palm, the fingers closed before it), fist (from the back), pinch, fine (between thumb and fingers), ball. */
{
const had=new Map()
SI.handPlate=(kind,{flip=1,long=1,slim=1}={})=>{const key=kind+flip+'/'+long+'/'+slim;let p=had.get(key);if(p)return p;const D=SI.handLines[kind]||SI.handLines.rest,x=v=>(v>.42?.42+(v-.42)*long:v),P=L=>{const o=[];for(let i=0;i<L.length;i+=2)o.push([x(L[i]/1000),L[i+1]/1000*slim*flip]);return o};
 p={fill:D.fill.map(P),rim:D.rim.map(([f,l])=>[f,P(l)]),lines:D.lines.map(([w,f,l])=>[w,f,P(l)]),nails:D.nails.map(([f,l])=>[f,P(l)]),front:D.front.map(P),held:D.held?[x(D.held[0]),D.held[1]*slim*flip,D.held[2]*flip,D.held[3]]:null};if(had.size>120)had.clear();had.set(key,p);return p}
}
