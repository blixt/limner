/* Parts of the engine that come when they are asked for. Runs right after the first file of the engine (base.js), and only where a program loads the engine this way (lib/engine-files.cjs, program); whoever loads all files never sees it.

     SI.later(id, [['wear', 'chest_shirt'], ...])     these names will be made by part `id`. Whoever reads one gets the part loaded at that very moment, and then what stands there: no sum can go on without it, and none knows the difference.
     SI.later.text = id => the program of that part    how it is had, at once (a worker asks the net and waits, node reads a file); set by whoever loads the engine
     SI.later.bring(id)                                loads it now; nothing happens when it is there       SI.later.here(id)    is it?
     SI.later.of('wear', 'chest_shirt')                which part would make that name; undefined when it is there
     SI.later.lost                                     a part that could not be had. The sum it was wanted for has been thrown over, but something may have caught that: so whoever hands out a picture asks here first (SI.later.whole())

   Which files may wait is worked out by tools/later.cjs and lies in lib/engine-later.json: only files that, while they are loaded, make names of their own and call nothing but sums. */
{
const here=new Set(),parts=new Map(),find=path=>{let o=SI;for(const k of path){const d=o&&Object.getOwnPropertyDescriptor(o,k);if(!d||d.get)return null;o=d.value}return o}
const later=SI.later=(id,names)=>{if(here.has(id))return;for(const path of names){const o=find(path.slice(0,-1)),k=path.at(-1);if(!o||Object.hasOwn(o,k))continue
 const get=()=>{bring(id);const d=Object.getOwnPropertyDescriptor(o,k);/* while the part itself is being loaded its names are not made yet, as ever */return d?.get?undefined:d?.value};get.part=id
 Object.defineProperty(o,k,{configurable:true,enumerable:true,get,set:v=>{Object.defineProperty(o,k,{value:v,writable:true,enumerable:true,configurable:true})}})}}
const bring=later.bring=id=>{if(here.has(id))return;let text;try{text=later.text(id);if(typeof text!=='string'||!text)throw Error('empty')}catch(e){later.lost=id+'): '+e.message;throw Error(`A part of the engine could not be loaded (${id}): ${e.message}`)}here.add(id);later.run(text,id)}
later.run=(text,id)=>(0,eval)(text+'\n//# sourceURL=engine-'+id+'.js')
later.here=id=>here.has(id)
later.of=(...path)=>{const o=find(path.slice(0,-1)),d=o&&Object.getOwnPropertyDescriptor(o,path.at(-1));return d?.get?.part}
later.whole=()=>{const id=later.lost;if(id===undefined)return;later.lost=undefined;throw Error('A part of the engine could not be loaded ('+id)}
}
