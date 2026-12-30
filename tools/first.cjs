/* The people the editor opens with (OPENING in editor/app/start.js), painted when the web site is made, so that a visitor sees a finished painting while the engine is still on its way (tools/site.cjs).

     await require('./first.cjs').paint({log}) -> [{id, name, doc, pictures: [{w, h, head, sight, whole}]}]      sight: a small file for the first look; whole: the same painting without loss (both WebP, as Buffers)

   They are never kept in the repository: made anew with every site, from the very engine that lies beside them, they cannot be older than it.
   A machine without a graphics card paints them too, in three to nine minutes each with four cores (both sheets; tried on Linux, 30 December 2026). Its strokes lie a little differently than those of a visitor's own card, as they do from card to card; so the page never paints such a person again as long as nobody changes him. */
const fs=require('node:fs'),path=require('node:path'),L=require('../lib/index.cjs'),rules=require('../editor/app/rules.js'),PEOPLE=require('../editor/people.json')
/* The sheets of a phone and of a computer (SIZE in editor/app/host.js). */
const SHEETS=exports.SHEETS=[[820,1025],[1024,1280]],SIGHT=.95
const OPENING=exports.OPENING=require('../editor/opening.json')
/* The document as the page would have made it (start.js, invite). */
const docOf=exports.docOf=p=>{const{spec,about}=L.plan(p.ask);return{spec:rules.clean(spec),about,request:{...p.ask}}}
/* Chrome paints without a card only when it is told that it may. */
const bare=()=>process.platform==='linux'&&!fs.existsSync('/dev/dri')
exports.paint=async({log=()=>{},ids=OPENING,sheets=SHEETS}={})=>{const was=process.env.LIMNER_ARGS;if(bare())process.env.LIMNER_ARGS=[was,'--use-angle=swiftshader --enable-unsafe-swiftshader'].filter(Boolean).join(' ');let B;try{B=await require('../lib/browser.cjs').open({log:t=>/error/i.test(t)&&log(t)})}finally{was===undefined?delete process.env.LIMNER_ARGS:process.env.LIMNER_ARGS=was}
 try{const page=await B.page(),out=[];page.setDefaultTimeout(0);for(const id of ids){const p=PEOPLE.find(p=>p.id===id);if(!p)throw Error('Nobody is called '+id);const doc=docOf(p),t=Date.now(),pictures=await page.evaluate(async([spec,sheets,q])=>{const s=SI.faceless(spec),b=SI.build(s,{last:null}),out=[];b.spec=s;const text=async(c,o)=>SI.file(c,{type:'image/webp',text:true,...o});/* as the editor's worker hangs him (worker.js, hang) */for(const[w,h]of sheets){const c=SI.draw({...spec,frame:b.ctx.spec.frame},{w,h,wide:false,built:b});out.push({w:c.width,h:c.height,head:c.head,sight:await text(c,{quality:q}),whole:await text(c,{quality:1})})}return out},[doc.spec,sheets,SIGHT]);for(const q of pictures)for(const k of['sight','whole'])q[k]=Buffer.from(q[k],'base64');out.push({id,name:p.name,doc,pictures});log(`${p.name}: painted in ${((Date.now()-t)/1000).toFixed(0)} s`)}return out}finally{await B.close()}}
