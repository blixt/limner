/* The painter's room and the model's room: this runs in a worker, after the engine (and, in the mind's worker, after mind.cjs). One message in, one answer out.
     {id, do:'figure', buffer}                     the shapes of the bust; once, first (packed with gzip or not)
     {id, do:'world', buffer}                      the same for the mind: what the planner knows of the world, in one lump (tools/bundle.cjs)
     {id, do:'names'}                              what this engine can make: hair, beards, garments, media, lights, shapes
     {id, do:'open', canvas}                       the canvas the model is shown on (an OffscreenCanvas; a plain one where the engine runs in the page)
     {id, do:'show', spec, w, h, wide, steps, hand, ground}     build that sitter and show it; steps: how far the light may soften by itself afterwards. hand: a slider is held, so the last sitter is carried along (engine/carry.js)
                                                   and nothing is built until somebody asks without it. ground: the wall behind him, '#rrggbb' or null (clear); without it as it was
     {id, do:'turn', yaw, pitch, zoom, steps}      the same sitter from another side; lamps are added while nothing else waits
     {id, do:'paint', spec, shape, w, h}           -> {bitmap, w, h, head, took}   the finished picture
     {id, do:'ready', spec}                        somebody who may be asked for next: his technique is made ready, a little at a time, for as long as nothing else is asked
     {id, do:'mind', call, args}                   a function of mind.cjs
     {do:'drop'}                                   a newer wish is waiting: leave off the build in hand (its answer is {stale: true}); a picture that is being painted already is finished
     {id, do:'lose'}                               the graphics card loses its memory (tests)
     {do:'still'}                                  stop softening the light: the page is hidden, or the finished picture lies over the model. No answer. */
{
const SHAPES={sheet:[1024,1280],square:[1024,1280],wide:[2156,813]}
const thrift=!!globalThis.LIMNER_THRIFT;let live=null,canvas=null,built=null,now=null,shown=null,view={yaw:0,pitch:0,zoom:1},rest=null,most=20,last=null,dropped=false,idle=null
/* Has the card thrown everything away? Whatever goes wrong after that is only a consequence ("frame 36061"), and nothing can be drawn in this room any more. */
const LOST='The graphics card lost its memory',gone=()=>{try{return!!SI.gpu?.gl().isContextLost()}catch{return false}}
const clean=e=>String(e&&e.message||e).split('\n')[0].slice(0,300)
/* Can pictures be made here at all? '' or the plain name of what is missing. */
const lacks=()=>{if(!globalThis.SI)return'';try{const gl=new OffscreenCanvas(8,8).getContext('webgl2');if(!gl)return'WebGL 2';const ok=gl.getExtension('EXT_color_buffer_float');gl.getExtension('WEBGL_lose_context')?.loseContext();return ok?'':'float targets'}catch{return'WebGL 2'}}
/* A sitter made again: with SI.steps only what changed. Without it the last sitter is used again when only the choices within a technique or the background differ (the painter after the model, another ink). Another technique sits its people at another distance, so then he is made anew. */
const cut=s=>{const{medium:m,background:g,...r}=s;return JSON.stringify([r,m?.id,m?.oval,/^(oil|panel)$/.test(m?.id)&&!!g])}
const next=new MessageChannel(),heard=()=>new Promise(ok=>{next.port1.onmessage=ok;next.port2.postMessage(0)}),STALE={}
// Between the steps of a build the worker listens: a newer wish may have made this one useless.
const build=async spec=>{spec=SI.faceless(spec);/* somebody else: nothing of the last one can be used, and where memory is short there is no room for both. (Of another age or sex he can still be carried along.) */if(thrift&&last&&['seed','year'].some(k=>last.b.spec?.[k]!==spec[k])){last=built=now=null;live?.forget();SI.carry?.forget();SI.gpu.rest(KEEP/4);await heard()/* or the stack still points at him */;if(dropped)throw STALE;sweep()}const k=SI.steps?'':cut(spec);if(!last||SI.steps||last.k!==k){let b;if(SI.steps){const row=SI.build(spec,{last:last?.b||null,slowly:true});let t=performance.now();for(;;){const r=row.next();if(r.done){b=r.value;break}if(performance.now()-t<25)continue;await heard();if(dropped){row.return();throw STALE}t=performance.now()}}else b=SI.build(spec);last={k,b}}else{const{b}=last;b.ctx.spec={...b.ctx.spec,medium:spec.medium,background:spec.background};b.took={build:0}}last.b.spec=spec;return last.b}
/* While a hand still moves something: the last sitter carried along, in a tenth of the time; null when it takes a real build. When the hand has stopped for a moment, what was put off is made up for. */
const carried=(spec,fine)=>SI.carry&&last?.b.first?SI.build(SI.faceless(spec),{last:last.b,carry:true,fine}):null
/* After a picture, while nobody waits: everything of the new sitter goes to the graphics card and into the net, so that the first sight of the next slider comes at once. */
const warm=()=>{clearTimeout(idle);if(!live||!shown||!SI.carry||!last?.b.first||last.warm)return;const l=last;idle=setTimeout(()=>{if(l!==last)return;l.warm=true;SI.carry.ready(l.b);put(l.b,l.b.spec,shown)},thrift?1500:120)}
const put=(b,spec,to)=>{const at=SI.reframe(b,near(spec,b,to.wide),{wide:to.wide});now={...(SI.posed?SI.posed(at,spec,{wide:to.wide}):at),spec};shown=to;if(live)live.show(now,{light:lamp(spec),w:to.w,h:to.h,...(to.ground!==undefined?{ground:to.ground}:{})});return now}
/* How near one stands is settled by the technique while the sitter is built (an oval, a stone slab and a page need more room). SI.draw and SI.reframe do not know that of a ready sitter, so it is handed to them; the wide sheet has a distance of its own. */
const near=(spec,b,wide)=>wide?spec:{...spec,frame:b.ctx.spec.frame}
/* Where the head is on a sheet of w by h, as SI.draw says it for the finished picture. */
const headOf=(b,w,h)=>{const c=b.camera,f=b.ctx.fig,u=h/c.tall,at=p=>{const k=c.dist/(c.dist-p[2]);return[w/2+(p[0]-c.at[0])*u*k,h/2-(p[1]-c.at[1])*u*k]},[x1,y1]=at(f.chin),[x0]=at(f.crown);return{x:(x0+x1)/2,top:(c.at[1]+c.tall/2-b.ctx.topY)*u,chin:y1}}
/* The layer of every piece, where it is a plain number. */
const layers=()=>Object.fromEntries(Object.entries(SI.wear||{}).map(([id,f])=>[id,typeof f.layer==='number'?f.layer:null]).filter(x=>x[1]!=null))
/* Without SI.live: the plain studio at a small size. */
const plainFrame=()=>{if(!shown||!canvas)return{done:true};const b=now,w=shown.w,h=shown.h,B=SI.sitter(b.spec,{w,h,ss:1,samples:24,built:b,wide:w>h*1.2}),c=SI.plain(B);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}canvas.getContext('2d').drawImage(c,0,0);return{done:true}}
/* A light that hides the face is made by the painter. The model stands in for it with a lamp behind and next to nothing in front, so that no face shows between two pictures either (the sitter was built without his own features: SI.faceless). */
const DARK=s=>({key:[.80*s,.42,-.60],size:.5,keyCol:[1.05,1.10,1.18],fill:.022,fillCol:[.86,.94,1.04]}),lamp=spec=>{const l=SI.lightOf(spec);return l.hide?DARK(spec.light?.side??-1):l}
const frame=()=>live?live.frame(view):plainFrame()
/* The light grows softer with every step while nothing else is asked, and stops when it is as soft as in the studio (or at `most`). */
const settle=(wait=0)=>{clearTimeout(rest);if(!live||!shown)return;const more=()=>{if(now?.late){const c=carried(now.spec,true);if(c)put(c,now.spec,shown)}const r=live.frame(view);if(r.steps&&!r.done&&r.steps<most)rest=setTimeout(more,0)};if(most>1||now?.late)rest=setTimeout(more,wait)}
/* Nobody can tell a browser to look for memory that is no longer used, and Safari lets a gigabyte of it lie before it looks by itself. It does look when much is asked for: a large block that nobody ever writes in takes no memory, but counts.
   Only at the start of some work: it looks beside the work then. In a worker that has nothing to do, the next message waits a second for it. */
const sweep=()=>{try{for(let i=0;i<3;i++)new ArrayBuffer(256<<20)}catch{}}
/* The card gives back what lies there for the next picture: on a phone after every picture (making it again takes a few thousandths of a second, and a page that holds too much is closed), elsewhere when nothing was asked for a while. */
const KEEP=64e6,sleep=()=>{clearTimeout(tired);if(thrift)SI.gpu?.rest(KEEP/4);else tired=setTimeout(()=>SI.gpu?.rest(KEEP),8000)};let tired=null,trial=null,thoughts=0
const open=async b=>{const[x,y]=new Uint8Array(b,0,2);if(x!==31||y!==139)return b;const d=new DecompressionStream('gzip'),w=d.writable.getWriter();w.write(b);w.close();return new Response(d.readable).arrayBuffer()/* without a Blob: Safari cannot read one in the worker of a page from the disk */}
const DO={
 world:async({buffer})=>{let b=await open(buffer);const D=new TextDecoder(),n=new DataView(b).getUint32(0,true),index=JSON.parse(D.decode(new Uint8Array(b,4,n))),F={};/* a large piece becomes a text when it is read, and is forgotten then (editor/shims.cjs) */for(const k in index){const[at,l]=index[k],part=b.slice(4+n+at,4+n+at+l)/* its own bytes, or one piece nobody asks for would hold them all */,get=()=>D.decode(part);Object.defineProperty(F,k,l<4000||k.startsWith('/engine/')?{value:get(),enumerable:true,configurable:true}:{get,enumerable:true,configurable:true})}MIND_OPEN(F);return{}},
 figure:async({buffer})=>{SI.figure.load(await open(buffer));/* where the page may share memory, the loops are shared among threads: the same picture to the last bit, sooner */if(self.crossOriginIsolated&&typeof WorkerGlobalScope!=='undefined')await SI.quick?.hire?.(Math.min(4,(navigator.hardwareConcurrency||2)>>1));return{live:!!SI.live}},
 names:()=>({hair:Object.keys(SI.hairstyles||{}),beard:Object.keys(SI.beardstyles||{}),wear:Object.keys(SI.wear||{}),media:Object.keys(SI.media||{}),lights:Object.keys(SI.lights||{}),backgrounds:SI.backgrounds||[],layers:layers(),hairlist:SI.hairlist,beardlist:SI.beardlist,live:!!SI.live}),
 open:m=>{canvas=m.canvas;live=SI.live?SI.live.open(canvas):null;canvas.addEventListener?.('webglcontextrestored',()=>setTimeout(settle,0));return{live:!!live}},
 show:async({spec,w,h,wide,steps,hand,ground=shown?.ground})=>{const t=performance.now();clearTimeout(rest);clearTimeout(idle);most=steps??20;const made=hand&&carried(spec)||(built=await build(spec)),t1=performance.now(),b=put(made,spec,{w,h,wide,ground});frame();settle(hand?90:0);return{build:Math.round(t1-t),draw:Math.round(performance.now()-t1),took:b.took,w,h,head:headOf(b,w,h)}},
 turn:m=>{view={yaw:m.yaw||0,pitch:m.pitch||0,zoom:m.zoom||1};most=m.steps??20;if(!shown||!live)return{};const t=performance.now();clearTimeout(rest);live.frame(view);settle();return{draw:Math.round(performance.now()-t)}},
 paint:async({spec,shape='sheet',w,h,ss})=>{const t=performance.now(),[W,H]=SHAPES[shape]||SHAPES.sheet,wide=shape==='wide';clearTimeout(rest);clearTimeout(idle);SI.expect?.(spec,last?.b);const b=built=await build(spec);if(dropped)throw STALE;const t1=performance.now();if(thrift)sweep();const c=SI.draw(near(spec,b,wide),{w:w||W,h:h||H,wide,...(ss?{ss}:{}),built:b});if(gone())throw Error(LOST);const bitmap=c.transferToImageBitmap?c.transferToImageBitmap():c;warm();return{bitmap,w:bitmap.width,h:bitmap.height,head:c.head,build:Math.round(t1-t),ms:Math.round(performance.now()-t),took:c.took,pass:[bitmap]}},
 /* Every colour the sitter really shows, as the paint box of the engine finds them. */
 colours:()=>({found:built&&SI.colours?SI.colours(built).map(({slot,i,id,colours})=>({slot,i,id,colours:colours.map(({key,at,on,share,follows})=>({key,at,on,share,follows,now:true}))})):[]}),
 /* Somebody who may come next: the card makes the programs of the technique ready. */
 ready:({spec})=>{SI.expect?.(spec,last?.b);clearTimeout(trial);const b=last?.b,more=()=>{trial=setTimeout(()=>{if(last?.b!==b)return;if(SI.gpu.ripen(20))return more();SI.expect?.(spec,b,true);sleep()},60)};more();return{}},
 mind:({call,args})=>{if(thrift&&++thoughts%8===2)sweep();return{value:MIND[call](...args)}},
 /* For the tests: the card loses what it holds, as on a phone that has too little. */
 lose:()=>{SI.gpu.gl().getExtension('WEBGL_lose_context').loseContext();return{}}}
let opened=null/* what everything else waits for */
const answer=async m=>{if(m.do==='still'){clearTimeout(rest);clearTimeout(trial);if(thrift)live?.rest();return}if(m.do==='drop'){dropped=true;return}dropped=false;clearTimeout(trial);let a;try{const go=()=>DO[m.do](m);if(m.do==='figure'||m.do==='world')opened=go();else if(opened){await opened;opened=null}a=await(opened||go())}catch(e){a=e===STALE?{stale:true}:{error:gone()?LOST:clean(e),code:e&&e.code}}const pass=a.pass||[];delete a.pass;self.postMessage({id:m.id,...a},pass);if(m.do==='paint'||m.do==='ready')sleep()}
self.onmessage=e=>answer(e.data)
self.postMessage({ready:true,lacks:lacks()})
}
