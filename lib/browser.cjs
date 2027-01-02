/* The one way this library starts a browser: headless, on the graphics card, after waiting for a turn (turn.cjs).
     const B = await browser.open({log});  const p = await B.page()  (a page with the engine in it; page(null): an empty one)  ...  await B.close()
   JavaScript is compiled quickly and simply (Sparkplug and Maglev, no TurboFan): a portrait runs thousands of functions once each with long loops, and the big compiler spent more time compiling them, again and again, than it ever saved: about 0.7 of every 2 processor seconds (25 December 2026; LIMNER_JS_FLAGS= turns it on again).
   The loops in WebAssembly are shared among a few threads per page (SI.quick.hire): hands, by itself four, fewer where many pages share the processor (pages) or LIMNER_THREADS says so (0: none). For that a page must be allowed to share memory.
   For a long list start the program with "nice -n 10": the browser inherits it, and a person at the same computer notices less. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),turn=require('./turn.cjs'),{ENGINE,files,program}=require('./engine-files.cjs')
const PLACES=()=>[process.env.LIMNER_CHROME,process.env.CHROME,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Chromium.app/Contents/MacOS/Chromium','/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser','C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].filter(Boolean)
const ARGS=['--headless=new','--use-mock-keychain','--password-store=basic','--no-first-run','--ignore-gpu-blocklist','--enable-features=SharedArrayBuffer',...(process.platform==='darwin'?['--use-angle=metal']:[])],JS='--no-turbofan,--always-sparkplug'
/* source(dir, files) -> {code: [[name, text]], figure}: what a page needs. */
const source=exports.source=(dir=ENGINE,list=files())=>({code:list.map(f=>[f,fs.readFileSync(path.join(dir,f),'utf8')]),figure:fs.readFileSync(path.join(dir,'figure.bin')).toString('base64')})
/* The same for a page that draws only a picture or two: what everybody needs, and the parts beside it, which are compiled only when somebody asks for them (later.js). */
exports.sourceLater=()=>{const{start,parts}=program(),code=[];for(const[f,text]of start)f.startsWith('later ')?code.at(-1)[1]+='\n;'+text:code.push([f,text]);return{code,later:parts,figure:fs.readFileSync(path.join(ENGINE,'figure.bin')).toString('base64')}}
/* Keep a script per file for the page's error reports, but send them in batches. Bound the text that Playwright has to quote and copy at once. */
const fill=exports.fill=async(p,{code,later,figure})=>{
 for(let i=0;i<code.length;){const start=i;let size=0
  do{const[f,text]=code[i++];size+=text.length;if(f==='later.js')break}while(i<code.length&&size<2**21)
  await p.evaluate(files=>{for(const[f,text]of files){const s=document.createElement('script');s.textContent=text+'\n//# sourceURL='+f;document.head.appendChild(s);s.remove()}},code.slice(start,i))
  if(code[i-1][0]==='later.js')await p.evaluate(parts=>{SI.later.text=id=>parts[id]},later)}
 await p.evaluate(s=>{if(Uint8Array.fromBase64){SI.figure.load(Uint8Array.fromBase64(s).buffer);return}const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);SI.figure.load(a.buffer)},figure)
 return p}
/* How many pages for a long list. One graphics card is enough for all: on an M3 Max a picture came every 1509 ms with one page, 814 with two, 494 with four, 337 with eight, for the same processor time each (1.9 to 2.3 s); every page takes 1.2 GB. So a quarter of the processor's cores
   and at most an eighth of the memory, that whoever sits at the computer goes on undisturbed; LIMNER_PAGES=8 where nobody does. */
exports.pagesFor=()=>+process.env.LIMNER_PAGES||Math.max(2,Math.min(8,Math.floor((os.availableParallelism?.()??os.cpus().length)/4),Math.floor(os.totalmem()/8e9)))
const handsFor=exports.handsFor=(pages=1)=>Math.max(0,Math.min(+(process.env.LIMNER_THREADS??4)||0,Math.floor((os.availableParallelism?.()??os.cpus().length)/2/pages)))
exports.open=async({chrome,log=()=>{},pages=1,hands=handsFor(pages)}={})=>{const exe=chrome||PLACES().find(f=>fs.existsSync(f));if(!exe)throw Error('Limner draws with a local Chrome or Chromium and found none. Set LIMNER_CHROME to its path.')
 const free=await turn(),js=process.env.LIMNER_JS_FLAGS??JS;let b;try{b=await require('playwright-core').chromium.launch({executablePath:exe,headless:true,args:[...ARGS,...(js?['--js-flags='+js]:[]),...(process.env.LIMNER_ARGS||'').split(' ').filter(Boolean)]})}catch(e){free();throw e}
 const page=async src=>{const p=await b.newPage();p.on('console',m=>{const t=m.text();if(t.startsWith('limner: progress '))p.progress?.(+t.slice(17));else log(t)});p.on('pageerror',e=>log('error: '+e.message));if(src===null)return p;await fill(p,src||source());if(hands)await p.evaluate(n=>SI.quick?.hire?.(n),hands);return p}
 return{browser:b,page,close:()=>b.close().finally(free)}}
