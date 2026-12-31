/* Loops over numbers for the makers of clothes and hair, written once: in JavaScript here, and made into WebAssembly from that by tools/build-kernel.cjs (tools/loops.cjs says what such a loop may use). Both give the same numbers to the last bit; the
   JavaScript runs where WebAssembly is not allowed (SI.kernel.off) or has no room left, and as long as the bytes do not know the loop. After a change to one: node tools/build-kernel.cjs.

     const spread = SI.loop('spread', {a: 'f32', x: 'u32', D: 'int', s: 'f32 out', w: 'f32 room'}, (a, x, D, s, w) => { for (...) ...; return sum })      once, when the file loads
     spread(a, x, D, s, a.length / D) -> what it returns, or 0
     spread.take('w', n) -> the first n numbers of a 'room' or 'raw' as a list of its own: for what a loop makes whose length only it can tell. At once after the call.

   The kinds: 'num' and 'int'; lists 'f32 f64 i32 u32 u8', alone: only read (null: a list without anything in it); 'out': written, every place of it; 'inout': read and written; 'room': the caller says how many numbers and the loop gets them all 0; 'raw': the same with anything in them, for what is written before it is read;
   'solid': a Solid (body.js), for its at(x, y, z) and out(x, y, z), what is read is noted as there; 'noise': what SI.noise2 or SI.noise3 gave.
   A list of another kind than it says is no mistake, but then the JavaScript runs. It pays from some hundred points on: a call costs about as much as copying what it reads and writes. The lists are the caller's own again when it is over. */
{
const ARRAY={f32:Float32Array,f64:Float64Array,i32:Int32Array,u32:Uint32Array,u8:Uint8Array,i8:Int8Array},NONE={}
for(const k in ARRAY)NONE[k]=new ARRAY[k](0)
SI.loop=(name,spec,fn)=>{const names=Object.keys(spec),K=Object.values(spec).map(k=>{const[what,way='in']=k.split(' ');return{what,way,T:ARRAY[what]}}),n=K.length;let last=null
 /* the corners of the box round the points (p or P), with room for the length of a normal */const spots=names.findIndex(k=>k==='p'||k==='P'),round=(a,i)=>{const p=a[spots];if(!p?.length||a[i].late===null)return[];const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let e=0;e+2<p.length;e+=3)for(let c=0;c<3;c++){const v=p[e+c];if(v<lo[c])lo[c]=v;if(v>hi[c])hi[c]=v}return[lo.map(v=>v-.2),hi.map(v=>v+.2)]}
 const plain=(a,junk)=>{const v=K.map((k,i)=>k.way==='room'?new k.T(a[i]):k.way==='raw'?junk?new k.T(a[i]).fill(junk):new k.T(a[i]):k.T?a[i]||NONE[k.what]:a[i]);last=(i,m)=>v[i].slice(0,m);return fn(...v)}
 const call=(...a)=>{const Q=SI.quick?.(1),f=Q?.x['l_'+name];if(!f)return plain(a);for(let i=0;i<n;i++){const k=K[i],q=a[i];if(k.what==='solid'?q.constructor!==SI.Solid||Object.hasOwn(q,'at')||Object.hasOwn(q,'out'):k.T&&k.way!=='room'&&k.way!=='raw'&&q&&q.constructor!==k.T)return plain(a)}
  /* a cloth that nobody has asked for yet waits in the solid (body.js): what lies round the points is laid before, and if the loop asked elsewhere too it runs once more */const own=K.some((k,i)=>k.T&&k.way!=='in'&&a[i]?.buffer===Q.buffer)/* it writes where its numbers lie: running it once more would add up, so nothing may wait */,lie=K.map((k,i)=>k.what==='solid'?a[i].lend(...own?[]:round(a,i)):0);Q.open();const v=[],back=[],at=[],late=[];/* where there is no room for it the JavaScript runs */try{for(let i=0;i<n;i++){const k=K[i],q=a[i];if(k.way==='room'||k.way==='raw'){const o=Q.get(q,k.T.BYTES_PER_ELEMENT);if(k.way==='room')Q.zero(o,q*k.T.BYTES_PER_ELEMENT);v.push(o,q);at[i]=o}else if(k.T){const l=q||NONE[k.what],o=k.way==='out'&&l.buffer!==Q.buffer?Q.get(l.length,k.T.BYTES_PER_ELEMENT):Q.in(l);v.push(o,l.length);if(k.way!=='in')back.push([o,l])}
   else if(k.what==='solid'){const s=q.seen,F=lie[i]||Q.in(q.F),had=s&&back.find(b=>b[1]===s),n=q.marks(),wait=!s&&q.late!==null,m=had?had[0]:s?Q.in(s):wait?Q.zero(Q.get(n,1),n):0,o=Q.get(8,8),I=new Int32Array(Q.buffer,o,16),D=new Float64Array(Q.buffer,o,8);I[0]=F;I[1]=q.d[0];I[2]=q.d[1];I[3]=q.d[2];D[2]=q.s;D[3]=q.o[0];D[4]=q.o[1];D[5]=q.o[2];I[12]=m;I[13]=m?n-1:0;if(s&&!had)back.push([m,s]);if(wait)late.push([q,m,n]);v.push(o)}
   else if(k.what==='noise')v.push(Q.in(q.table));else v.push(q)}}catch{return plain(a)}
  const r=f(...v);if(late.length&&late.filter(([q,m,n])=>q.met(Q.bytes(m,n))).length)return call(...a);for(const[o,l]of back)Q.out(o,l.length,l);last=(i,m)=>new K[i].T(Q.buffer,at[i],m).slice();return r}
 call.take=(k,m)=>last(names.indexOf(k),m);call.spec=spec;call.plain=plain/* the JavaScript alone, with junk in what may hold anything: test/loops.test.cjs */;return call}
}
