/* How far a picture has come, for a meter. Nothing here touches a picture, and while nobody listens SI.stage and SI.tell are empty functions.

     SI.draw(spec, {progress: fraction => ...})    in a page: called on the way, 0 to 1, never backwards. studio.draw(request, {progress}) of the library is the same from node, the file included
     SI.stage(name)                                a stage begins: build pose folds studio medium, or alone; then file (the library)
     SI.tell(part)                                 how much of the present stage is behind us, 0..1. A medium may say so where it really stands: SI.tell(.4)
     SI.follow({spec, fn, draws, files})           begins to count (draws: canvases to come, files: files to come), SI.follow() ends it
     SI.heard(spec, o)                              SI.draw(spec, o) with o.progress told

   The fractions are shares of time: a stage weighs what it took the last times in this page for the same medium and shape, and the first time what is usual. */
{
const USUAL={build:330,pose:50,folds:8,studio:15,medium:260,alone:130,file:60},WHOLE=['build','pose','folds','studio','medium'],seen=new Map(),nothing=()=>{};let run=null
const cost=(k,s)=>(seen.get(k)||USUAL)[s]??USUAL[s],path=k=>seen.get(k)?.whole===false?['alone']:WHOLE,drawing=k=>path(k).reduce((t,s)=>t+cost(k,s),0)
const say=(q,part)=>{const now=q.done+part*q.weight,all=q.done+q.weight+q.rest+q.draws*drawing(q.key)+q.files*cost(q.key,'file'),f=Math.min(1,Math.max(q.told,all>0?now/all:0));if(f>q.told||!q.said){q.told=f;q.said=true;try{q.fn(f)}catch(e){}}}
const end=q=>{if(!q.name)return;const t=performance.now()-q.t0,o=seen.get(q.key)||{};o[q.name]=o[q.name]===undefined?t:(o[q.name]+t)/2;if(q.name!=='file')o.whole=q.name!=='alone';seen.set(q.key,o);q.done+=q.weight;q.name=null}
const stage=name=>{const q=run;if(q.name==='alone'&&name!=='file'){q.name=null/* the craft that works alone declined */}else end(q);const first=name==='alone'||name==='build'||name==='pose'&&!q.rest;if(first)q.draws=Math.max(0,q.draws-1);if(name==='file'){q.files=Math.max(0,q.files-1);q.rest=0}else{const i=WHOLE.indexOf(name);q.rest=i<0?0:WHOLE.slice(i+1).reduce((t,s)=>t+cost(q.key,s),0)}
 q.name=name;q.weight=cost(q.key,name);q.t0=performance.now();say(q,0)}
SI.stage=SI.tell=nothing
SI.follow=o=>{if(!o){if(run){end(run);run.rest=run.draws=run.files=run.weight=0;say(run,0)}run=null;SI.stage=SI.tell=nothing;return}run={fn:o.fn,key:(o.spec.medium?.id||'')+(o.shape||''),draws:o.draws??1,files:o.files??0,done:0,weight:0,rest:0,told:0,said:false,name:null,t0:0};SI.stage=stage;SI.tell=part=>say(run,Math.max(0,Math.min(1,part)));say(run,0)}
SI.heard=(spec,{progress,...o})=>{SI.follow({spec,fn:progress,shape:o.wide?' wide':o.square?' square':''});try{return SI.draw(spec,o)}finally{SI.follow()}}
}
