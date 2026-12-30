/* LIGHT INSIDE THE MATERIAL.   (shared by whoever draws stone, jade, ivory, wax, glass or a bead; plain numbers, no pictures; any load order)
   Light goes into marble, wanders from grain to grain and comes out again: beside the place where it went in, and on the other side where the piece is thin. How far, and in which colour, is known for each material from
   two measured things: how often light is turned round on a millimetre (scatter), and how much of it is lost (absorb), each for red, green and blue. Everything else follows by the arithmetic of diffusion.
     SI.glow.of(id, {col: [r, g, b] linear, deep: 1}) -> {
        sigma: [3] mm, share: [[3] red, [3] green, [3] blue]    the spread along the surface as three soft spots, one in another, and how much of each colour goes into each
        thru: {A: [3], k: [3], z: [3]}                          light that comes out on the far side of t mm of it: A / sinh(k (t + z)), of 1 that falls on the near side
        path: [3] mm                                            after which way a third is left, for each colour
        back: [3]}                                              what a thick block of it throws back
     SI.glow.T(g, t) -> [3]     SI.glow.glsl: the same as `vec3 through(float mm)` with the uniforms tA, tk, tz (SI.glow.set(g))
   col: the piece's own colour, where the table has no losses of its own: a darker stone is one that loses more on the way, so its edges glow deeper and shorter by themselves. deep: how far light goes compared with a clean block; an old weathered skin is full of cracks between its grains and turns light round sooner.
   Where the numbers come from: docs/craft/light-inside.md */
{
/* scatter and absorb per millimetre (R, G, B), n: how strongly it bends light. known: measured; the others are worked out from how thick a piece may be and still let light through */
const OPEN={
 marble:{scatter:[2.19,2.62,3.00],absorb:[.0021,.0041,.0071],n:1.5},
 alabaster:{scatter:[1.00,1.12,1.25],n:1.52},
 jade:{scatter:[.657,.786,.90],n:1.62},
 ivory:{scatter:[1.8,1.85,1.9],n:1.54},
 wax:{scatter:[1.1,1.25,1.5],n:1.44},
 pearl:{scatter:[2.6,2.8,3.0],n:1.53}}
const inner=n=>{const F=-1.44/(n*n)+.71/n+.668+.0636*n;return(1+F)/(1-F)}
/* what a thick block throws back, by how much of the light survives each turn */
const block=(a,A)=>{const x=Math.sqrt(3*(1-a));return a/2*(1+Math.exp(-4/3*A*x))*Math.exp(-x)}
const survive=(R,A)=>{let a=0,b=1;for(let i=0;i<26;i++){const m=(a+b)/2;block(m,A)<R?a=m:b=m}return(a+b)/2}
/* how much of the light has come out within r mm of where it went in */
function within(r,k,zr,zv){const f=(z,d)=>z*Math.exp(-k*d)/d,all=Math.exp(-k*zr)+Math.exp(-k*zv);return 1-(f(zr,Math.hypot(r,zr))+f(zv,Math.hypot(r,zv)))/all}
const kept=new Map
function of(id,{col,deep=1}={}){const m=OPEN[id]||OPEN.marble,key=[id,deep,m.absorb?0:col].join();let g=kept.get(key);if(g)return g;const A=inner(m.n),C=[0,1,2].map(c=>{const s=m.scatter[c]/deep;let a=m.absorb?.[c];if(a==null)a=s*(1/survive(Math.min(.93,Math.max(.02,col?.[c]??.7)),A)-1);else a/=deep;const t=s+a,k=Math.sqrt(3*a*t),l=1/t,ze=2*A*l/3;return{k,l,ze,zv:l+2*ze,R:block(s/t,A)}})
 /* three soft spots that all colours share, as wide as the quarter, the half and nine tenths of the green light, and the best shares by trying them */const mean=r=>C.reduce((s,q)=>s+within(r,q.k,q.l,q.zv),0)/3,at=p=>{let a=0,b=80*deep;for(let i=0;i<30;i++){const m=(a+b)/2;mean(m)<p?a=m:b=m}return a},sigma=[at(.24)*.70,at(.56)*.90,at(.90)*.85],R=Array.from({length:18},(_,i)=>sigma[0]*.35*Math.pow(sigma[2]*4/sigma[0]/.35,i/17)),G=sigma.map(s=>R.map(r=>1-Math.exp(-r*r/(2*s*s))));
 const share=C.map(q=>{const P=R.map(r=>within(r,q.k,q.l,q.zv));let best=[1e9];for(let i=0;i<=40;i++)for(let j=0;j<=40-i;j++){const x=i/40,y=j/40;let e=0;for(let n=0;n<R.length;n++){const d=x*G[0][n]+y*G[1][n]+(1-x-y)*G[2][n]-P[n];e+=d*d}if(e<best[0])best=[e,x,y,1-x-y]}return Object.assign(best.slice(1),{off:Math.sqrt(best[0]/R.length)})});
 g={id,sigma,share,off:Math.max(...share.map(s=>s.off)),path:C.map(q=>1/Math.max(1e-4,q.k)),back:C.map(q=>q.R),thru:{A:C.map(q=>Math.sinh(q.k*q.ze)*Math.sinh(q.k*(q.l+q.ze))/(q.k*q.ze)),k:C.map(q=>q.k),z:C.map(q=>2*q.ze)}};if(kept.size>60)kept.clear();kept.set(key,g);return g}
const T=(g,t)=>g.thru.A.map((a,c)=>a/Math.sinh(Math.min(30,g.thru.k[c]*(t+g.thru.z[c]))))
const glsl='uniform vec3 tA,tk,tz;vec3 through(float t){return tA/sinh(min(vec3(30.),tk*(t+tz)));}\n',set=g=>({tA:g.thru.A,tk:g.thru.k,tz:g.thru.z})
SI.glow={of,T,OPEN,glsl,set,within}
}
