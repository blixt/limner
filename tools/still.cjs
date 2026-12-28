/* The engine in node, without a browser and without waiting for a turn: everything up to the finished sitter (figure, face, clothes, hair, weaving), nothing of the drawing. For tests and for measuring.

     const SI = require('./still.cjs').engine()            the engine of this folder, once per thread (engine(dir): of another folder)
     const b = SI.build(SI.faceless(spec))                 as in a page
     still.unlike(still.digest(a), still.digest(b))        the names of everything that differs in two results, to the last bit
     still.ran()                                           milliseconds this thread has really run on a processor

   A canvas here keeps the pixels that are put into it (weaves, reliefs) and a mark: a number made from every drawing call with all its values. Two pictures with the same mark were made in the same way from the same things, so they
   are the same. Pictures with other marks may still look alike: ask tools/build-time.cjs --browser then. */
const fs=require('node:fs'),path=require('node:path')
/* ------------------------------------------------------------------ a mark: 2 x 32 bits, fed with numbers, strings and bytes */
const F=new Float64Array(1),I=new Uint32Array(F.buffer),mul=Math.imul
class Mark{constructor(){this.a=0x811c9dc5|0;this.b=0x1b873593}
 int(v){this.a=mul(this.a^v,16777619);this.a^=this.a>>>15;this.b=mul(this.b+(v^this.a)|0,0x85ebca6b);this.b^=this.b>>>13;return this}
 num(v){F[0]=v;return this.int(I[0]).int(I[1])}
 put(v){if(typeof v==='number')return this.num(v);if(v===undefined||v===null)return this.int(7);if(typeof v==='string'){this.int(v.length);for(let i=0;i<v.length;i++)this.int(v.charCodeAt(i));return this}if(typeof v==='boolean')return this.int(v?3:5);if(v.mark instanceof Mark)return this.int(v.mark.a).int(v.mark.b);if(ArrayBuffer.isView(v))return this.bytes(v);if(Array.isArray(v)){this.int(v.length);for(const x of v)this.put(x);return this}if(typeof v==='object'){for(const k of Object.keys(v))this.put(k).put(v[k]);return this}return this.int(11)}
 bytes(v){const n=v.byteLength,w=n&3||v.byteOffset&3?null:new Int32Array(v.buffer,v.byteOffset,n>>2);if(w){let a=this.a,b=this.b;for(let i=0;i<w.length;i++){a=mul(a^w[i],16777619);a^=a>>>15;b=mul(b+(w[i]^a)|0,0x85ebca6b);b^=b>>>13}this.a=a;this.b=b}else{const q=new Uint8Array(v.buffer,v.byteOffset,n);for(let i=0;i<n;i++)this.int(q[i])}return this.int(n)}
 toString(){return(this.a>>>0).toString(16).padStart(8,'0')+(this.b>>>0).toString(16).padStart(8,'0')}}
class Gradient{constructor(...a){this.mark=new Mark().put(a)}addColorStop(t,c){this.mark.num(t).put(c)}}
const STYLE=['fillStyle','strokeStyle','lineWidth','globalAlpha','globalCompositeOperation','lineCap','lineJoin','miterLimit','lineDashOffset','font','textAlign','textBaseline','filter','shadowColor','shadowBlur','shadowOffsetX','shadowOffsetY','imageSmoothingEnabled','imageSmoothingQuality'],FIRST={fillStyle:'#000000',strokeStyle:'#000000',lineWidth:1,globalAlpha:1,globalCompositeOperation:'source-over',lineCap:'butt',lineJoin:'miter',miterLimit:10,lineDashOffset:0,font:'10px sans-serif',textAlign:'start',textBaseline:'alphabetic',filter:'none',shadowColor:'rgba(0, 0, 0, 0)',shadowBlur:0,shadowOffsetX:0,shadowOffsetY:0,imageSmoothingEnabled:true,imageSmoothingQuality:'low'}
const colour=c=>{if(typeof c!=='string')return null;let m;if(/^#[0-9a-f]{6}$/i.test(c))return[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));if((m=c.match(/^rgb\(([\d.]+),\s*([\d.]+),\s*([\d.]+)\)$/)))return[+m[1],+m[2],+m[3]];return null}
class Pen{constructor(c){this.canvas=c;Object.assign(this,FIRST);this.saved=[];this.plain=true/* nothing moved, turned or scaled yet */}
 log(k,...a){this.canvas.mark.int(k);for(const v of a)this.canvas.mark.put(v)}
 ink(k,...a){const m=this.canvas.mark;for(const s of STYLE)m.put(this[s]);this.log(k,...a)}
 save(){this.saved.push([this.plain,...STYLE.map(k=>this[k])]);this.log(1)}restore(){const s=this.saved.pop();if(s){this.plain=s[0];STYLE.forEach((k,i)=>{this[k]=s[i+1]})}this.log(2)}
 fillRect(x,y,w,h){this.ink(40,x,y,w,h);const c=this.canvas,q=this.plain&&this.globalAlpha===1&&this.globalCompositeOperation!=='multiply'&&colour(this.fillStyle);if(!q)return;const v=new Uint32Array(c.pixels().buffer),p=new Uint32Array(Uint8Array.from([...q,255]).buffer)[0],x0=Math.max(0,Math.round(x)),x1=Math.min(c.width,Math.round(x+w));for(let j=Math.max(0,Math.round(y));j<Math.min(c.height,Math.round(y+h));j++)v.fill(p,j*c.width+x0,j*c.width+x1)}
 clearRect(x,y,w,h){this.log(41,x,y,w,h);this.canvas.pixels().fill(0)}
 createLinearGradient(...a){return new Gradient(1,...a)}createRadialGradient(...a){return new Gradient(2,...a)}createConicGradient(...a){return new Gradient(3,...a)}createPattern(c,r){const g=new Gradient(4);g.mark.put(c).put(r);return g}
 measureText(t){return{width:t.length*5}}setLineDash(a){this.log(42,a)}getLineDash(){return[]}isPointInPath(){return false}
 createImageData(w,h){if(w?.data){h=w.height;w=w.width}return{width:w,height:h,data:new Uint8ClampedArray(w*h*4)}}
 getImageData(x,y,w,h){const c=this.canvas,s=c.px;if(s&&!x&&!y&&w===c.width&&h===c.height)return{width:w,height:h,data:s.slice()};const o=this.createImageData(w,h);if(s)for(let j=0;j<h;j++){const b=((y+j)*c.width+x)*4;o.data.set(s.subarray(b,b+w*4),j*w*4)}return o}
 // A whole picture that is put in place makes everything before it forgotten.
 putImageData(d,x,y){const c=this.canvas;if(!x&&!y&&d.width===c.width&&d.height===c.height){c.px=d.data.slice();c.mark=new Mark().bytes(d.data);return}const p=c.pixels();for(let j=0;j<d.height;j++)p.set(d.data.subarray(j*d.width*4,(j+1)*d.width*4),((y+j)*c.width+x)*4);this.log(43,x,y,d.width,d.height,d.data)}
 drawImage(s,...a){this.ink(44,s,...a);const c=this.canvas,q=s.px,[sx,sy,sw,sh,x,y,w,h]=a.length===8?a:[0,0,s.width,s.height,a[0],a[1],a[2]??s.width,a[3]??s.height];if(!q||w<1||h<1)return;const o=new Uint32Array(c.pixels().buffer),v=new Uint32Array(q.buffer,q.byteOffset,q.length>>2),W=c.width;for(let j=Math.max(0,Math.ceil(y));j<Math.min(c.height,y+h);j++){const r=Math.floor(sy+(j+.5-y)/h*sh)*s.width;for(let i=Math.max(0,Math.ceil(x));i<Math.min(W,x+w);i++)o[j*W+i]=v[r+Math.floor(sx+(i+.5-x)/w*sw)]}}}
['beginPath','closePath','moveTo','lineTo','bezierCurveTo','quadraticCurveTo','arc','arcTo','ellipse','rect','roundRect','clip'].forEach((k,i)=>{Pen.prototype[k]=function(...a){this.log(50+i,...a)}});['translate','rotate','scale','transform','setTransform','resetTransform'].forEach((k,i)=>{Pen.prototype[k]=function(...a){this.plain=false;this.log(70+i,...a)}});['fill','stroke','strokeRect','fillText','strokeText'].forEach((k,i)=>{Pen.prototype[k]=function(...a){this.ink(80+i,...a)}})
class Still{constructor(w,h){this.w=w;this.h=h;this.clean()}clean(){this.mark=new Mark().int(this.w).int(this.h);this.px=null;this.pen=null}get width(){return this.w}set width(v){this.w=v;this.clean()}get height(){return this.h}set height(v){this.h=v;this.clean()}pixels(){return this.px??=new Uint8ClampedArray(this.w*this.h*4)}getContext(k){if(k!=='2d')return null;return this.pen??=new Pen(this)}}
/* The graphics card, for recolouring only (paint.js): it remembers what it was asked. */
const card={from:c=>({w:c.width,h:c.height,mark:new Mark().put(c)}),tex:(w,h)=>({w,h,mark:new Mark()}),pass:(code,{to,in:q={},set={}})=>{to.mark=new Mark().put(code).put(q).put(set)},canvas:t=>{const c=new Still(t.w,t.h);c.mark=new Mark().put(t);return c},free(){}}
let mine=null
exports.engine=(dir=path.join(__dirname,'..'))=>{if(mine){if(mine.dir!==dir)throw Error('still: one engine per thread');return mine.SI}globalThis.OffscreenCanvas=Still;const files=require(path.join(dir,'lib/engine-files.cjs')).files();for(const f of files)(0,eval)(fs.readFileSync(path.join(dir,'engine',f),'utf8')+'\n//# sourceURL='+f)
 const SI=globalThis.SI,b=fs.readFileSync(path.join(dir,'engine/figure.bin'));SI.figure.load(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));Object.assign(SI.gpu,card);mine={dir,SI};return SI}
/* Several hands for the loops in WebAssembly, as a page has them (SI.quick.hire): await still.hands(3). close() lets the program end. */
exports.hands=async n=>{const{Worker}=require('node:worker_threads'),SI=exports.engine(mine?.dir),Q=SI.quick(1),{STACK}=SI.quick.parts,from=(Q.x.base()+15)&~15,code="const{workerData:{mod,mem,top},parentPort}=require('node:worker_threads'),x=new WebAssembly.Instance(mod,{env:{memory:mem},m:Math}).exports;x.__stack_pointer.value=top;parentPort.postMessage(1);x.serve()",
 staff=await Promise.all(Array.from({length:n},(_,i)=>new Promise((ok,no)=>{const w=new Worker(code,{eval:true,workerData:{mod:Q.mod,mem:Q.mem,top:from+(i+1)*STACK}});w.once('message',()=>{w.unref();ok(w)});w.once('error',no)})));Q.x.hire(Q.hands=n);return{n,close:()=>{Q.x.hire(Q.hands=0);return Promise.all(staff.map(w=>w.terminate()))}}}
exports.Still=Still
exports.Mark=Mark
exports.ran=()=>{const t=process.threadCpuUsage?.()||process.cpuUsage();return(t.user+t.system)/1000}
/* Everything a picture could be made of, as a list name -> mark: two builds are the same to the last bit when their lists are. */
exports.digest=b=>{const L=new Map(),note=(k,v)=>L.set(k,new Mark().put(v)+''),flat=(k,o)=>{if(o&&typeof o==='object'&&!ArrayBuffer.isView(o)&&!Array.isArray(o)&&!(o.mark instanceof Mark))for(const q of Object.keys(o).sort()){if(o[q]!==undefined&&o[q]!==null&&typeof o[q]!=='function')flat(k+'.'+q,o[q])}else note(k,o)},c=b.ctx,f=c.fig
 b.meshes.forEach((m,i)=>{for(const k of['p','n','uv','c','rest','idx'])if(m[k])note('mesh '+i+' '+(m.mat?.kind||'')+' '+k,m[k]);flat('mesh '+i+' mat',m.mat)});b.strands.forEach((s,i)=>{note('hair '+i+' P',s.P);note('hair '+i+' col',s.col);note('hair '+i+' K',s.K);flat('hair '+i+' mat',s.mat)});flat('camera',b.camera)
 for(const k of['topY','bareTop','skullCentre'])note('ctx.'+k,c[k]);for(const k of['crown','chin','height','joints','head','chest','eyes','mouth','p','n'])note('fig.'+k,f[k]);note('fig.coarse.p',f.coarse.p);for(const q of[[0,7,1.6],[.5,6.4,1],[0,8.4,0],[-.8,7,.5]]){const a=f.near(q);note('fig.near '+q,[...a.at,...a.n,a.i])}
 if(c.face){flat('face.traits',c.face.traits);for(const[x,y]of[[0,6.9],[.3,7.3],[-.25,6.6],[.1,6.3]]){const a=c.face.at(x,y);note('face.at '+[x,y],a&&[...a.at,...a.n])}c.face.brows?.forEach((w,i)=>note('face.brow '+i,[w.e,w.x0,w.x1,w.half,...[0,.3,.7,1].flatMap(t=>Object.values(w.at(t)))]));c.face.eyes?.forEach((e,i)=>flat('face.eye '+i,{look:e.look,gaze:e.gaze,iris:e.iris,c:e.e?.c}))}
 note('parts',Object.keys(c.parts));(c.dress||[]).forEach((d,i)=>note('dress '+i,[d.slot,d.i,d.id,(Array.isArray(d.o)?d.o:d.o?.meshes||[]).flat().filter(Boolean).length]));return L}
/* The names of what differs. */
exports.unlike=(a,b)=>[...new Set([...a.keys(),...b.keys()])].filter(k=>a.get(k)!==b.get(k))
