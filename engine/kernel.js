/* The tight loops in WebAssembly (kernel.c, whose bytes are with those of quick.c in quick-bytes.js; quick.js): the distance field and the falling cloth. body.js and cloth.js ask for them here and keep their own JavaScript for where
   WebAssembly is not allowed; both give the same numbers. SI.kernel() -> {wrap, sound, order, fall, norm, spread, taut, pull, knit, tint, skull, wobble, mane, skim, calm, weave, smear, same, stiff, strew, melt, carry, trail, lean, put, pin, aside} or null. SI.kernel.off = true uses the JavaScript (for tests).
     put([Float32Array, dataOrLength], ...) -> the same things as views on the shared memory, one after the other; a view's byteOffset is its address there. Valid until the next put.
     aside(() => ...) -> somebody asks a solid something in the middle of a loop, and a cloth has to be laid for that: what is put meanwhile lies behind what lies there now, here and in SI.quick, and that is all still good afterwards. Nothing may be pinned in it.
     pin([Float32Array, data], ...) -> addresses: the same, but it stays there for good (tables that are the same for every sitter).
     bench(Float32Array, n) -> address: room that stays there for good too, but whose numbers every sitter writes anew. benches: [[from, to], ...] in bytes, so that a watch over the tables leaves them out. */
{
let k
const make=(from,most)=>{try{const x={memory:from.mem};for(const k in from.x)if(k.startsWith('k_'))x[k.slice(2)]=from.x[k];let top=0,base=((x.base()+15)&~15)+SI.quick.parts.STACK*SI.quick.parts.HANDS/* the stacks of the other hands */
 /* a little empty room in front, so that a number too small by one can never reach the tables; SI.kernel().low() is where they end (test/pieces.cjs watches them) */const put=(...list)=>{let n=base+64;const at=list.map(([T,d])=>{const o=n;n=(n+(d.length??d)*T.BYTES_PER_ELEMENT+15)&~15;return o}),have=(top=n,x.memory.buffer.byteLength);if(n>(most??n))throw Error('kernel.js: no room');if(n>have)x.memory.grow(Math.ceil((n-have)/65536)+16);const m=x.memory.buffer;return list.map(([T,d],i)=>{const v=new T(m,at[i],d.length??d);if(d.length!==undefined)v.set(d);return v})}
 const pin=(...list)=>{const v=put(...list),at=v.map(a=>a.byteOffset),z=v[v.length-1];base=(z.byteOffset+z.byteLength+15)&~15;return at}
 const benches=[],bench=(T,n)=>{const at=pin([T,n])[0];benches.push([at,at+n*T.BYTES_PER_ELEMENT]);return at}
 const aside=f=>{const b=base,t=top;base=Math.max(b,t);try{return from.aside?from.aside(f):f()}finally{base=b;top=t}}
 return{...x,put,pin,bench,benches,aside,low:()=>base}}catch{return null}}
SI.kernel=()=>SI.kernel.off?null:k===undefined?k=SI.quick(1)?make(SI.quick(1),SI.quick.parts.KERNEL):null:k
// One with a memory of its own, for who keeps much in it for long (carry.js).
SI.kernel.own=()=>{if(SI.kernel.off)return null;try{return make(SI.quick.load(1<<21,1<<30))}catch{return null}}
}
