/* Loops over whole pictures in WebAssembly (quick.c, whose bytes are in quick-bytes.js), with a memory of their own. Whoever has such a loop keeps his JavaScript for where WebAssembly is not allowed (or SI.kernel.off, for tests);
   both give the same numbers to the last bit (test/quick.test.cjs).
     const Q = SI.quick(n?)                   null where it cannot be had, or where a picture of n pixels is too large for it
     Q.open()                                 begin: everything laid down before is given up (never call it between somebody else's open and out)
     Q.in(array), Q.get(n, bytes = 4)         an address: of a copy of the array, of room for n numbers (what is in it is left over from before: Q.zero(address, bytes))
     Q.x.blur(address, ...)                   the loops themselves; the addresses are plain numbers
     Q.out(address, n, into?)                 the numbers back, as a Float32Array of their own or in the array `into` (nothing is copied when that lies there anyway)          Q.f(address, n) the same as a view, good until the next open
     Q.pin(key, make)                         the address of an array that stays there for good (the strip of chance, tables of noise)
   ARRAYS THAT LIVE THERE. What is asked for again and again by such loops (the measurements of a sitter, his zones) need not be copied each time: SI.quick.lend(owner, Float32Array, n, raw) gives an array that lies in this memory
   (all zero; with raw anything may be in it, which saves time where it is filled at once), and Q.in() of it is its address without a copy. It belongs to the owner until SI.quick.back(owner): the sitter B gives everything back when his picture is finished. Where there is no room it is an ordinary array. Without an owner (null) it goes with the sitter who is being drawn (SI.quick.now).
   The memory never grows, or all arrays in it would be lost: one and a half gigabytes of addresses, of which only what is used takes real memory. The first part belongs to SI.kernel() (kernel.js), whose loops are in the same module.
   SEVERAL HANDS. await SI.quick.hire(n) starts n threads that wait inside WebAssembly and share the loops there that are written for it (threads.h), with the same result as one alone; it answers how many there are, 0 where a page may not
   share memory. While nothing is shared out they sleep. SI.quick.load(memory?) -> {x, mem, shared}: the bytes on a memory of their own, for who needs one (SI.kernel.own). */
{
let q;const MB=1<<20,SIZE=1536*MB,KERNEL=192*MB,LOWER=752*MB,MOST=5e6,HANDS=8,STACK=65536,lent=new WeakMap(),MATH={exp:Math.exp,cos:Math.cos,sin:Math.sin,log:Math.log,pow:Math.pow,atan2:Math.atan2,tanh:Math.tanh}
const load=(size,most)=>{const s=atob(SI.quickBytes),b=new Uint8Array(s.length),pages=v=>Math.ceil(v/65536);for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i);let mem,shared=false;if(!most&&typeof SharedArrayBuffer==='function')try{mem=new WebAssembly.Memory({initial:pages(size),maximum:pages(size),shared:true});shared=mem.buffer instanceof SharedArrayBuffer}catch{}
 if(!shared){b[SI.quickFlag]=1;mem=new WebAssembly.Memory({initial:pages(size),maximum:pages(most||size)})}const mod=new WebAssembly.Module(b);return{mod,mem,shared,x:new WebAssembly.Instance(mod,{env:{memory:mem},m:MATH}).exports}}
const make=()=>{try{const{mod,mem,shared,x}=load(SIZE),B=mem.buffer,pins=new Map(),used=new Map(),free=[[LOWER,SIZE-LOWER]];let low=KERNEL,at=low;
 const get=(n,bytes=4)=>{const o=at;at=(at+n*bytes+79)&~15;if(at>LOWER)throw Error('quick.js: no room for '+n);return o},put=a=>{const o=get(a.length,a.BYTES_PER_ELEMENT);new a.constructor(B,o,a.length).set(a);return o};
 return{x,mod,mem,shared,hands:0,get,buffer:B,f:(o,n)=>new Float32Array(B,o,n),zero:(o,bytes)=>{x.nought(o,bytes);return o},open:()=>{at=low},in:a=>a.buffer===B?a.byteOffset:put(a),copy:put,doubles:a=>{const o=get(a.length,8);new Float64Array(B,o,a.length).set(a);return o},out:(o,n,into)=>{const v=new(into?into.constructor:Float32Array)(B,o,n);if(into){if(into.buffer!==B||into.byteOffset!==o)into.set(v);return into}return v.slice()},bytes:(o,n)=>new Uint8Array(B,o,n),
  /* What is pinned lies below what is laid down: so it is asked for before open(). */
  pin:(key,make)=>{let o=pins.get(key);if(o===undefined){at=low;o=put(make());low=at;pins.set(key,o)}return o},
  room:bytes=>{bytes=(bytes+127)&~63;const i=free.findIndex(f=>f[1]>=bytes);if(i<0)return 0;const f=free[i],o=f[0];f[0]+=bytes;f[1]-=bytes;if(!f[1])free.splice(i,1);used.set(o,bytes);return o},
  leave:o=>{const n=used.get(o);if(!n)return;used.delete(o);let i=free.findIndex(f=>f[0]>o);if(i<0)i=free.length;free.splice(i,0,[o,n]);if(i+1<free.length&&o+n===free[i+1][0]){free[i][1]+=free[i+1][1];free.splice(i+1,1)}if(i&&free[i-1][0]+free[i-1][1]===o){free[i-1][1]+=free[i][1];free.splice(i,1)}}}}catch{return null}}
SI.quick=n=>SI.kernel.off||n>MOST?null:q===undefined?q=make():q
SI.quick.lend=(owner,T,n,raw)=>{owner??=SI.quick.now;const Q=owner&&!owner.gone&&SI.quick(n),o=Q&&Q.room(n*T.BYTES_PER_ELEMENT);if(!o)return new T(n);if(!raw)Q.zero(o,n*T.BYTES_PER_ELEMENT);let l=lent.get(owner);if(!l)lent.set(owner,l=[]);l.push(o);return new T(Q.buffer,o,n)}
SI.quick.load=load;SI.quick.parts={KERNEL,STACK,HANDS}
SI.quick.hire=async n=>{const Q=SI.quick(1);n=Math.min(HANDS,Math.floor(n||0));if(!Q?.shared||n<1||typeof Worker!=='function')return 0;if(Q.hands)return Q.hands;const from=(Q.x.base()+15)&~15,staff=[];try{const url=URL.createObjectURL(new Blob(['onmessage=({data:{mod,mem,top}})=>{const x=new WebAssembly.Instance(mod,{env:{memory:mem},m:{'+Object.keys(MATH).map(k=>k+':Math.'+k)+'}}).exports;x.__stack_pointer.value=top;postMessage(1);x.serve()}'],{type:'text/javascript'}))
 await Promise.all(Array.from({length:n},(_,i)=>new Promise((ok,no)=>{const w=new Worker(url);staff.push(w);w.onmessage=ok;w.onerror=no;w.postMessage({mod:Q.mod,mem:Q.mem,top:from+(i+1)*STACK})})));URL.revokeObjectURL(url);Q.x.hire(n);Q.staff=staff;return Q.hands=n}catch{for(const w of staff)w.terminate();return 0}}
SI.quick.back=owner=>{const l=lent.get(owner);if(l){for(const o of l)q.leave(o);lent.delete(owner)}};SI.quick.leave=o=>q.leave(o)
}
