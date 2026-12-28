/* The editor as a web site: a folder any static host can serve (GitHub Pages does: .github/workflows/pages.yml).

     node tools/site.cjs [DIR]          (default: dist/site)

   index.html, and beside it the engine, the planner and the small pictures, packed with gzip; the page unpacks them itself. Nothing is asked from any other host.
   sw.js gives the page the two headers a static host cannot send, without which a browser does not let threads share memory; it is used on computers only and keeps nothing. Without it everything works, only slower. */
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),B=require('./bundle.cjs')
const SW=`/* Cross-origin isolation for a static host: the same answers with two more headers, so that threads may share memory. Nothing is kept. */
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||q.cache==='only-if-cached'&&q.mode!=='same-origin'||new URL(q.url).origin!==location.origin)return
 e.respondWith(fetch(q).then(r=>{if(!r.status)return r;const h=new Headers(r.headers);h.set('Cross-Origin-Opener-Policy','same-origin');h.set('Cross-Origin-Embedder-Policy','require-corp');return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h})}))})
`
/* Before anything is loaded: a computer that is not isolated yet gets the worker and starts over, once. */
const FIRST=`(()=>{const c=navigator.serviceWorker;if(!c||self.crossOriginIsolated||!isSecureContext||matchMedia('(pointer: coarse)').matches||sessionStorage.limnerAlone)return;sessionStorage.limnerAlone=1;window.LIMNER_WAIT=new Promise(go=>{const t=setTimeout(go,4000);c.register('sw.js').then(()=>c.ready).then(()=>{clearTimeout(t);location.reload()},()=>{clearTimeout(t);go()})})})()`
const HEAD=v=>`<meta name="description" content="Make a drawn or painted portrait of an invented person of any time and place. Everything is drawn by code, in your browser.">
<meta property="og:title" content="Limner"><meta property="og:description" content="Portraits of invented people of any time and place, drawn by code in your browser."><meta property="og:image" content="https://blixt.github.io/limner/wall.jpg">
<script>${FIRST}</script>`
exports.make=dir=>{const p=B.parts(),names=Object.keys(p.assets);fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(path.join(dir,'asset'),{recursive:true})
 for(const n of names)fs.writeFileSync(path.join(dir,'asset',n+'.gz'),zlib.gzipSync(p.assets[n],{level:9}))
 fs.writeFileSync(path.join(dir,'index.html'),B.page(p,{packed:true}).replace('<title>',()=>HEAD(p.version)+'\n<title>'));fs.writeFileSync(path.join(dir,'sw.js'),SW);fs.writeFileSync(path.join(dir,'.nojekyll'),'')
 const wall=path.join(B.ROOT,'docs/wall.jpg');if(fs.existsSync(wall))fs.copyFileSync(wall,path.join(dir,'wall.jpg'));return dir}
if(require.main===module){const dir=exports.make(path.resolve(process.argv[2]||path.join(B.ROOT,'dist/site')));let n=0;for(const f of fs.readdirSync(dir,{recursive:true})){const s=fs.statSync(path.join(dir,f));if(s.isFile())n+=s.size}console.log(`${dir}: ${(n/1e6).toFixed(1)} MB`)}
