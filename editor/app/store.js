/* What is being made, and every step on the way there. A document is {spec, about, request, dress}; it is never changed in place, so a step back is only an older document.
   Many small changes with one key (a slider being drawn) are one step. */
const listeners=new Set(),MAX=300
let doc=null,past=[],future=[],before=null,open=null,guard=d=>d
const tell=(why)=>{for(const f of listeners)f(doc,why)}
exports.on=f=>{listeners.add(f);return()=>listeners.delete(f)}
exports.get=()=>doc;exports.spec=()=>doc?.spec
/* set(next, label, {key}) : the next document. key: goes on with the same step while the hand is still on the same thing. */
exports.set=(next,label,{key,settled=!key,colour,start}={})=>{if(next===doc)return;if(!(key&&open===key)){if(doc)past.push({doc,label});if(past.length>MAX)past.shift();future=[]}else past[past.length-1].label=label;open=settled?null:key;doc=next;if(!start)tell({label,key,settled,colour})}
/* The hand lets go. */
exports.settle=()=>{if(open==null)return;open=null;tell({settled:true})}
/* What the hand was doing is taken back as if it had never begun (a finger that turned out to scroll). */
exports.cancel=()=>{if(open==null||!past.length)return false;doc=guard(past.pop().doc);open=null;tell({undo:true});return true}
exports.spec$=(spec,label,o)=>exports.set({...doc,spec},label,o)
exports.start=(next,label)=>{const had=!!doc;exports.set(next,label,{start:true});before=next;if(!had)past=[];tell({start:true,label})}
/* What has to hold for every document, also for one that comes back. */
exports.guard=f=>{guard=f;if(before&&f(before)!==before){before=f(before);tell({mark:true})}}
exports.undo=()=>{const p=past.pop();if(!p)return null;future.push({doc,label:p.label});doc=guard(p.doc);open=null;tell({undo:true});return p.label}
exports.redo=()=>{const p=future.pop();if(!p)return null;past.push({doc,label:p.label});doc=guard(p.doc);open=null;tell({redo:true});return p.label}
exports.can=()=>({undo:past.at(-1)?.label,redo:future.at(-1)?.label})
exports.before=()=>before;/* To compare with: before anything was changed, or, when nothing was, whoever sat there before. */exports.earlier=()=>before&&before!==doc?before:past.at(-1)?.doc||null;exports.mark=()=>{before=doc;tell({mark:true})}
/* A value deep in a spec, read and replaced without touching anything else. path: ['body','weight'] */
exports.at=(o,path)=>path.reduce((x,k)=>x==null?undefined:x[k],o)
const put=(o,path,v)=>{const[k,...rest]=path,isList=typeof k==='number',c=isList?[...(o||[])]:{...(typeof o==='object'?o:null)};const x=rest.length?put(c[k],rest,v):v;if(x===undefined&&!isList)delete c[k];else c[k]=x;return c}
exports.put=put
