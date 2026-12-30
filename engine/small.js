/* Small functions that run in both worlds. SI.small('flow.parted', {what it holds}, fn) gives fn back and remembers its name and what it holds; tools/small-c.cjs has made the same function in C from its text, and a loop in WebAssembly
   (hair.c) can ask that one a hundred thousand times. A function without a name, or one the kernel does not know, is no mistake: the loop then runs in JavaScript.
     const D = SI.small.desk(bytes)       a piece of the kernel's memory of one's own, or null; D.close() gives it back
     D.get(n, bytes = 4), D.put(array)    an address: of room for n numbers, of a copy (an array that lies there anyway is not copied)      D.view(Type, address, n)     D.doubles([..]), D.ints([..])
     D.lay(fn, role)                      the address of a function with what it holds, 0 for none, to be asked as role (the first word of a name); throws SI.small.NONE when the kernel does not have it */
{
const NONE={none:true},no=fn=>{NONE.of=fn/* which one, for whoever looks for it (tools) */;throw NONE},small=SI.small=(name,held,fn)=>{fn.small=name;fn.held=held;return fn}
small.NONE=NONE
const TWO='two.noise',THREE='spot.noise'
small.desk=bytes=>{const Q=SI.quick?.(1),from=Q&&SI.smalls&&Q.room(bytes);if(!from)return null;let at=from+15&~15;const end=from+bytes,B=Q.buffer,F=small.F?.buffer===B?small.F:small.F=new Float64Array(B),laid=new Map(),other=new Map(),
 get=(n,b=4)=>{const o=at;at=at+n*b+31&~15;if(at>end)throw NONE;return o},put=a=>{if(a.buffer===B)return a.byteOffset;let o=laid.get(a);if(o)return o;o=get(a.length,a.BYTES_PER_ELEMENT);new a.constructor(B,o,a.length).set(a);laid.set(a,o);return o},
 /* role: how it is going to be asked, where that may be another way than its name says */
 lay=(fn,role)=>{if(!fn)return 0;if(role&&fn.small){const a=SI.smallRoles[fn.small.split('.')[0]],b=SI.smallRoles[role];if(a!==b){const key=a+'|'+b,k=SI.smalls[key];if(!k)no(fn);let m=other.get(fn);if(!m)other.set(fn,m={});if(m[key])return m[key];const at=lay(fn),q=get(2,8);F[q>>3]=k[0];F[(q>>3)+1]=at;return m[key]=q}}let o=laid.get(fn);if(o)return o;if(typeof fn!=='function')no(fn);const name=fn.small||(fn.table?.length===65536?fn.length===2?TWO:THREE:null),k=name&&SI.smalls[name];if(!k)no(fn);o=get(k[1]+1,8);laid.set(fn,o);F[o>>3]=k[0];k[2](fn.held||{fn},F,o>>3,A);return o},A={f:lay,n:v=>v!==null&&typeof v==='object'||typeof v==='function'?no(v):+v/* a list is no number */,t:a=>{if(!a)return 0;if(a instanceof Float64Array)return put(a);let o=other.get(a);if(!o)other.set(a,o=put('length'in a?Float64Array.from(a,v=>typeof v==='object'?no(a):v):no(a)));return o},T:a=>Array.isArray(a)?put(Float64Array.from(a.flat())):no(a),F:(a,role)=>{if(!a)return 0;if(!Array.isArray(a))no(a);const l=a.map(f=>lay(f,role)),o=get(l.length,8);F.set(l,o>>3);return o},N:fn=>{if(!fn)return 0;if(fn.table?.length!==65536)no(fn);return put(fn.table)}}
 return{Q,x:Q.x,get,put,lay,doubles:a=>{const o=get(a.length,8);F.set(a,o>>3);return o},ints:a=>{const o=get(a.length);new Int32Array(B,o,a.length).set(a);return o},view:(T,o,n)=>new T(B,o,n),zero:(o,n)=>Q.zero(o,n),close:()=>Q.leave(from)}}
/* f with a desk, or null where that cannot be. */
small.at=(bytes,f)=>{const D=small.desk(bytes);if(!D)return null;try{return f(D)}catch(e){if(e!==NONE)throw e;return null}finally{D.close()}}
}
