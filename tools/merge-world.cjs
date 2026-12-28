/* Joins two sides of a JSON file under world/ by what stands in it, not by its lines: cultures, outfits, periods, sources, pieces, people, designs are found by their id (or name, style, `for`) and joined key by key;
   lists of choices by their content; ranges of numbers are one value. What only one side changed is taken in silence, written as that side wrote it, one entry a line as it is. Only what both changed differently is told, and ours stays there until somebody decides.
     node tools/merge-world.cjs --merge BRANCH [more words for git merge]    git merge with this as the driver for the files that .gitattributes marks merge=world (also --pick COMMIT, --rebase ONTO). Nothing is written into any git config
     node tools/merge-world.cjs --again FILE [--theirs REGEX] [--ours REGEX] [--both REGEX] [--short]
                                                       joins a file that git left unmerged once more and writes it. The words decide what was told: a path that REGEX fits gets their value, ours, or (lists only) both.
                                                       With nothing left open: git add FILE
     node tools/merge-world.cjs BASE OURS THEIRS [PATH]   what git calls (%O %A %B %P): the result is written to OURS; leaves with 1 when something was told
     node tools/merge-world.cjs --test
   A piece that both sides put on the same place of one body (two crowns on one head) is no quarrel of JSON, but is told as `look`: read it, and take one off.
   world/parts.json is made by tools/parts.cjs: here both halves are laid together without a word, so that the library runs; make it anew afterwards. */
const fs=require('node:fs'),path=require('node:path'),{spawnSync,execFileSync}=require('node:child_process')

/* A file as it is written: every value knows its own text, so that whatever nobody touched comes out letter by letter. */
const read=t=>{let i=0;const ws=()=>{const a=i;while(i<t.length&&/\s/.test(t[i]))i++;return t.slice(a,i)},str=()=>{const a=i++;while(t[i]!=='"'){if(i>=t.length)throw Error('a string does not end, at '+a);if(t[i]==='\\')i++;i++}i++;return t.slice(a,i)},bad=()=>{throw Error(`not JSON at ${i}: ${t.slice(i,i+40)}`)}
 const value=()=>{const a=i,c=t[i];if(c==='{'||c==='['){const o=c==='{',items=[];i++;let pre=ws();if(t[i]===(o?'}':']')){i++;return{k:o?'o':'a',items,text:t.slice(a,i)}}
   for(;;){let key,head='';if(o){if(t[i]!=='"')bad();const r=str();key=JSON.parse(r);head=r+ws();if(t[i]!==':')bad();i++;head+=':'+ws()}const v=value(),post=ws();items.push({pre,key,head,v,post});if(t[i]===','){i++;pre=ws();continue}if(t[i]!==(o?'}':']'))bad();i++;return{k:o?'o':'a',items,text:t.slice(a,i)}}}
  if(c==='"')str();else{while(i<t.length&&/[-+.\w]/.test(t[i]))i++;if(a===i)bad()}return{k:'v',text:t.slice(a,i)}}
 const pre=ws(),v=value(),post=ws();if(i<t.length)bad();return{pre,v,post}}
/* What a value says, whatever the order of its keys and the spaces in it. */
const says=n=>n?n.says??=n.k==='v'?JSON.stringify(JSON.parse(n.text)):n.k==='a'?'['+n.items.map(x=>says(x.v)).join()+']':'{'+n.items.map(x=>JSON.stringify(x.key)+':'+says(x.v)).sort().join()+'}':undefined
const same=(a,b)=>says(a)===says(b),get=(n,k)=>n?.k==='o'?n.items.find(x=>x.key===k)?.v:undefined,plain=n=>n?.k==='v'?JSON.parse(n.text):n&&JSON.parse(n.text)
const NAMES=['id','style','n','each','for','name','title','kind'],ident=n=>{if(n.k==='o')for(const k of NAMES){const v=get(n,k);if(v)return k+'='+(v.k==='a'?says(v):plain(v))}if(n.k==='a'&&n.items[0]?.v.k==='v')return'0='+n.items[0].v.text/* a year and a share */;return null}
const alike=(a,b)=>{if(a.k!==b.k||a.k==='v')return 0;if(a.k==='a')return ident(a)&&ident(a)===ident(b)?.5:0;const K=new Set([...a.items,...b.items].map(x=>x.key));let n=0;for(const k of K)if(get(a,k)&&same(get(a,k),get(b,k)))n++;return n/K.size}
/* Which entry of A each entry of S was. Same content first, then the same name, then what is mostly the same. */
const pairs=(A,S,names=true)=>{const to=S.map(()=>-1),free=new Set(A.map((_,i)=>i)),by=new Map();A.forEach((x,i)=>{const k=says(x.v);by.has(k)?by.get(k).push(i):by.set(k,[i])});S.forEach((x,j)=>{const L=by.get(says(x.v));if(L?.length){to[j]=L.shift();free.delete(to[j])}})
 const rest=(ok,least)=>S.forEach((x,j)=>{if(to[j]>=0)return;let best=-1,m=least;for(const i of free)if(ok(A[i].v,x.v)){const q=alike(A[i].v,x.v);if(q>m){m=q;best=i}}if(best>=0){to[j]=best;free.delete(best)}})
 if(names)rest((a,b)=>ident(a)!==null&&ident(a)===ident(b),-1);rest((a,b)=>a.k==='o'&&b.k==='o'&&ident(a)?.split('=')[0]!=='id'&&!(get(a,'style')&&get(a,'style').text!==get(b,'style')?.text),.6);return to}
const WORN=new Set(['wear','hair','beard','things','makeup'])
/* Two sides of a file. told: what both changed. rule(path) -> 'ours' | 'theirs' | 'both' | undefined */
exports.merge=(base,ours,theirs,{rule=()=>{},name='',quiet=false}={})=>{const told=[],look=[],/* of long ones the part that differs */
 cut=(n,L)=>{const s=n?.text??'(nothing)';if(s.length<=200)return s;const M=L.filter(x=>x?.text).map(x=>x.text);let a=0,z=0;if(M.length>1){while(M.every(x=>a<x.length&&x[a]===M[0][a]))a++;const m=Math.min(...M.map(x=>x.length))-a;while(z<m&&M.every(x=>x.at(-1-z)===M[0].at(-1-z)))z++}a=Math.max(0,a-30);z=Math.max(0,z-20);const r=s.slice(a,s.length-z);return(a?'... ':'')+(r.length>420?r.slice(0,400)+' (and so on, '+r.length+')':r)+(z?' ...':'')}
 const quarrel=(p,b,o,t,what='')=>{const r=quiet?'ours':rule(p);if(!r)told.push({path:p,what,base:cut(b,[b,o,t]),ours:cut(o,[b,o,t]),theirs:cut(t,[b,o,t])});return r==='theirs'?t:o}
 const list=n=>n.k==='a'?n:{k:'a',items:[{pre:'',head:'',v:n,post:''}],text:'['+n.text+']'},words=n=>n&&(n.k==='a'?n.items.every(x=>x.v.k==='v'&&x.v.text[0]==='"'):n.text[0]==='"')
 const build=(k,L,like)=>{const usual=like.items[1]?.pre??(like.items[0]?.pre||''),first=like.items[0]?.pre??'',last=like.items.at(-1)?.post??'';L=L.map((x,i)=>(i?x.first||!x.pre&&usual?usual:x.pre:first)+x.head+x.v.text+(i===L.length-1?last:''));return{k,items:null,text:(k==='o'?'{':'[')+L.join(',')+(k==='o'?'}':']')}}
 const mark=n=>n.items.map((x,i)=>({...x,first:!i}))
 /* Order: ours, or theirs when only they moved things. More from the other side stands behind what it stood behind there. */
 const order=(B,O,T,oB,tB,keep)=>{/* keep: Map b -> entry; own additions carry themselves */const seq=M=>M.filter(i=>i>=0&&keep.has(i)&&oB.includes(i)&&tB.includes(i)),up=L=>L.every((v,i)=>!i||v>L[i-1]),flip=up(seq(oB))&&!up(seq(tB)),[X,xB,Y,yB]=flip?[T,tB,O,oB]:[O,oB,T,tB],out=[],id=(S,sB,i)=>sB[i]>=0?'b'+sB[i]:S[i]
  X.forEach((x,i)=>{if(xB[i]>=0){if(keep.has(xB[i]))out.push(['b'+xB[i],keep.get(xB[i])])}else if(!x.gone)out.push([x,x])});let prev=null;Y.forEach((y,i)=>{const k=id(Y,yB,i);if(yB[i]>=0?!keep.has(yB[i]):y.gone)return;if(out.some(e=>e[0]===k)){prev=k;return}let at=prev===null?0:out.findIndex(e=>e[0]===prev)+1;while(!flip&&at<out.length&&typeof out[at][0]==='object'&&X.includes(out[at][0]))at++;out.splice(at,0,[k,yB[i]>=0?keep.get(yB[i]):y]);prev=k});return out.map(e=>e[1])}
 const join=(p,b,o,t)=>{if(o===undefined&&t===undefined)return;if(same(o,t))return o;if(same(o,b))return t;if(same(t,b))return o
  if(!o||!t)return quarrel(p,b,o,t,o?'they took it away, we changed it':'we took it away, they changed it')
  if(o.k==='o'&&t.k==='o'){const O=mark(o),T=mark(t),B=b?.k==='o'?b.items:[],find=(L,k)=>L.find(x=>x.key===k),keep=new Map(),K=[...new Set([...B,...O,...T].map(x=>x.key))],at=k=>K.indexOf(k);for(const k of K){const x=find(O,k),y=find(T,k),v=join(p+'/'+k,find(B,k)?.v,x?.v,y?.v);if(v)keep.set(at(k),{...(x||y),v})}
   return build('o',order(B,O,T,O.map(x=>at(x.key)),T.map(x=>at(x.key)),keep),o)}
  if((o.k==='a'||t.k==='a')&&words(o)&&words(t)&&(!b||words(b))){const l=n=>list(n).items.map(x=>x.v.text),O=l(o),T=l(t),B=b?l(b):[],r=rule(p),off=S=>B.filter(x=>!S.includes(x)),on=S=>S.filter(x=>!B.includes(x));if(r!=='both'&&(b?off(O).length&&off(T).length&&on(O).length&&on(T).length:/\/(col\d?|name)$/.test(p)))return quarrel(p,b,o,t,'both put other words')
   const R=O.filter(x=>r==='both'||T.includes(x)||!B.includes(x)),L=list(o);for(let i=0,prev=-1;i<T.length;i++){const x=T[i],n=R.indexOf(x);if(n>=0){prev=n;continue}if(B.includes(x)&&r!=='both')continue;R.splice(prev<0?R.length:++prev,0,x)}return build('a',R.map(x=>({pre:'',head:'',v:{text:x}})),L)}
  if(o.k==='a'&&t.k==='a'&&![o,t,b].some(n=>n?.items?.some(x=>x.v.k==='v'))){const B=b?.k==='a'?b.items:[],O=mark(o),T=mark(t),oB=pairs(B,O),tB=pairs(B,T),keep=new Map(),nm=(v,i)=>{const s=ident(v);return s&&s.length<90?s.replace(/^(id|style|name|0)=/,''):String(i)},worn=WORN.has(p.split('/').at(-1))
   B.forEach((x,i)=>{const a=O[oB.indexOf(i)],c=T[tB.indexOf(i)];if(!a&&!c)return;const v=join(p+'/'+nm(x.v,i),x.v,a?.v,c?.v);if(v)keep.set(i,{...(a||c),v})})
   /* what both brought: the same thing is one thing */const nO=O.filter((_,i)=>oB[i]<0),nT=T.filter((_,i)=>tB[i]<0),m=pairs(nO,nT);nT.forEach((y,j)=>{const x=nO[m[j]];if(!x)return;const q=p+'/'+nm(y.v,j);if(same(x.v,y.v)){y.gone=true;return}const clash=x.v.k!=='o'||x.v.items.some(e=>get(y.v,e.key)&&!same(e.v,get(y.v,e.key)));y.gone=true;if(!clash||!worn&&x.v.k==='o'){x.v=join(q,undefined,x.v,y.v);return}
    const r=rule(q);if(r==='both')y.gone=false;else x.v=quarrel(q,undefined,x.v,y.v,'both brought it')})
   if(worn){const slot=v=>/^(head|chest|outer|legs|neck|held|extra|back|waist)_/.exec(plain(get(v,'id'))||'')?.[1],a=nO.filter(x=>!x.gone&&slot(x.v)),c=nT.filter(x=>!x.gone&&slot(x.v));for(const y of c)for(const x of a)if(slot(x.v)===slot(y.v)&&!quiet)look.push(`${p}: ${plain(get(x.v,'id'))} (ours) and ${plain(get(y.v,'id'))} (theirs)`)}
   return build('a',order(B,O,T,oB,tB,keep),o)}
  return quarrel(p,b,o,t)}
 const[b,o,t]=[base&&base.trim()?base:null,ours,theirs].map(x=>x===null?null:read(x)),v=join(name,b?.v,o.v,t.v),text=o.pre+v.text+o.post;JSON.parse(text);return{text,told,look}}

const say=({told,look},file,short)=>[...told.map(c=>`BOTH ${c.path}${c.what?`  (${c.what})`:''}${short?'':`\n   was    ${c.base}\n   ours   ${c.ours}\n   theirs ${c.theirs}`}`),...look.map(l=>'look '+l),...(told.length?[`${file}: ${told.length} for you to decide`]:[])].join('\n')
const run=(files,p,opt={})=>exports.merge(...files,{name:path.basename(p,'.json'),quiet:/world\/parts\.json$/.test(p),...opt})
if(require.main===module){const a=process.argv.slice(2),git=['merge','pick','rebase'].find(k=>a[0]==='--'+k)
 if(git){const r=spawnSync('git',['-c','merge.world.name=world, by what stands in it','-c','merge.world.driver=node tools/merge-world.cjs %O %A %B %P','-c','merge.conflictStyle=diff3','-c','commit.gpgsign=false',git==='pick'?'cherry-pick':git,...a.slice(1)],{stdio:'inherit',cwd:path.join(__dirname,'..')});process.exit(r.status??1)}
 if(a[0]==='--again'){const f=a[1],all=k=>a.flatMap((x,i)=>x==='--'+k?[new RegExp(a[i+1])]:[]),R={theirs:all('theirs'),ours:all('ours'),both:all('both')},rule=p=>Object.keys(R).find(k=>R[k].some(r=>r.test(p))),at=n=>{try{return execFileSync('git',['show',`:${n}:./${path.basename(f)}`],{cwd:path.dirname(path.resolve(f)),maxBuffer:1<<28,stdio:['ignore','pipe','ignore']}).toString()}catch{return null}},S=[1,2,3].map(at);if(!S[1]||!S[2]){console.error(f+' is not unmerged');process.exit(2)}
  const r=run(S,f,{rule});fs.writeFileSync(f,r.text);console.log(say(r,f,a.includes('--short'))||'nothing left open');process.exit(r.told.length?1:0)}
 if(a[0]==='--test'){const eq=(x,y,w)=>{if(x!==y){console.error(w+'\n  is   '+x+'\n  want '+y);process.exitCode=1}},m=(b,o,t,opt)=>exports.merge(b,o,t,opt)
  const B='{"cultures":[\n {"id":"a","outfits":[\n  {"id":"x","w":1,"wear":[{"id":"chest_a"},{"id":"head_b","h":[1,2]}],"hair":[{"style":"s","w":1}],"sources":["k"]},\n  {"id":"y","w":1}]}]}\n'
  let r=m(B,B.replace('"w":1,"wear"','"w":2,"wear"').replace('["k"]','["k","l"]'),B.replace('[1,2]','[3,4]').replace('["k"]','["k","m"]').replace('"w":1}]}]}','"w":1},\n  {"id":"z", "w":3}]}]}'));eq(r.text,B.replace('"w":1,"wear"','"w":2,"wear"').replace('[1,2]','[3,4]').replace('["k"]','["k","m","l"]').replace('"w":1}]}]}','"w":1},\n  {"id":"z", "w":3}]}]}'),'each side its own');eq(r.told.length,0,'told')
  r=m(B,B.replace('[1,2]','[3,4]'),B.replace('[1,2]','[5,6]'));eq(r.told.length+' '+r.told[0]?.path,'1 /cultures/a/outfits/x/wear/head_b/h','both');r=m(B,B.replace('[1,2]','[3,4]'),B.replace('[1,2]','[5,6]'),{rule:()=>'theirs'});eq(r.text,B.replace('[1,2]','[5,6]'),'theirs')
  r=m(B,B.replace('{"style":"s","w":1}','{"style":"s","w":2},{"style":"t","w":1}'),B.replace('{"style":"s","w":1}','{"style":"u","w":1}'));eq(r.told.length,1,'took away, changed');r=m('["a","b"]','["b","a"]','["a","b","c"]');eq(r.text,'["b","c","a"]','words');r=m('[[1,2],[3,4]]','[[1,2],[3,5]]','[[1,2],[2,9],[3,4]]');eq(r.text,'[[1,2],[2,9],[3,5]]','years')
  if(!process.exitCode)console.log('all good')}
 else{const[b,o,t,p='']=a,rd=f=>fs.readFileSync(f,'utf8');if(!t){console.error('see the head of this file');process.exit(2)}let r;try{r=run([rd(b),rd(o),rd(t)],p||o)}catch(e){console.error(p+': '+e.message);process.exit(2)}fs.writeFileSync(o,r.text);const s=say(r,p,r.told.length>12);if(s)console.error(s);process.exit(r.told.length?1:0)}}
