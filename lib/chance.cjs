/* Chance that can be repeated: the same words give the same numbers, on every machine. */
const {createHash}=require('node:crypto')
exports.seedOf=k=>createHash('sha256').update('limner:'+k).digest().readUInt32BE(0)
exports.random=seed=>{let z=seed>>>0||1;return()=>{z=(z+0x6D2B79F5)|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
exports.normal=r=>Math.sqrt(-2*Math.log(1-r()*.999999))*Math.cos(6.28318*r())
exports.clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));exports.mix=(a,b,t)=>a+(b-a)*t;exports.round=v=>Math.round(v*1e4)/1e4
// One of a weighted list; w(x) is the weight.
exports.pick=(r,list,w=x=>x.w??1)=>{let s=0;for(const x of list)s+=w(x);let t=r()*s;for(const x of list){t-=w(x);if(t<0)return x}return list[list.length-1]}
// Between points [[x,y],...], flat outside.
exports.along=(P,x)=>{if(!P?.length)return 0;if(x<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(x<=P[i][0])return exports.mix(P[i-1][1],P[i][1],(x-P[i-1][0])/(P[i][0]-P[i-1][0]));return P[P.length-1][1]}
