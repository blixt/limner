/* What the browser keeps for next time. In a sandboxed frame, or where storage is switched off, a plain memory takes its place until the page closes; `lasting()` says which it is. */
const plain=new Map();let real=null
try{localStorage.setItem('limner-try','1');localStorage.removeItem('limner-try');real=localStorage}catch{}
exports.lasting=()=>!!real
exports.get=k=>{try{return real?real.getItem(k):plain.get(k)??null}catch{return plain.get(k)??null}}
exports.set=(k,v)=>{plain.set(k,v);try{real?.setItem(k,v)}catch{}}
exports.drop=k=>{plain.delete(k);try{real?.removeItem(k)}catch{}}
