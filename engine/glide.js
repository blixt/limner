/* A HAND ON A SLIDER: the next sight in the time of one picture.

     const g = SI.glide(b, spec, ready, {span})     what the live view is to show for spec while the slider is held, or null: then carry him along as usual (carry.js)
       b        the exact sitter from before the hand came (SI.build)
       ready    (spec) => the sitter carried along for that spec, in his pose, as the live view would be given him; or null
       span     how much the slider can move in all, where that is not the usual
     SI.glide.ready(b, ready)    what the first sight would have to prepare
     SI.glide.forget()

   A slider moves one number (or a few that go together). Between two sitters who differ in that number alone everything lies on the straight line between them: the shapes of a body and a face are added up in just that way, and cloth, hair and folds nearly.
   So he is really made for a few places of the slider only, a quarter of its way apart and always a little ahead of the hand, and every place between them is the mean of two (6 million numbers, some 3 ms).
   What the hand sees while it moves is therefore a hair's breadth beside the exact sitter; `late` says so, and the exact one follows as soon as the hand rests (editor/worker.js). */
{
const F4=Float32Array,num=v=>typeof v==='number'&&isFinite(v)
/* The numbers in which two specs differ: [[path, before, now] ...]; null when it is not numbers alone. What is not named among the shapes of a body stands at 0. */
const other=(a,b,at=[],out=[])=>{if(a===b)return out;if(a&&b&&typeof a==='object'&&typeof b==='object'){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(!other(a[k],b[k],[...at,k],out))return null;return out}
 const zero=at.length>1&&at[at.length-2]==='shapes';if(zero){a??=0;b??=0}if(!num(a)||!num(b))return null;if(a!==b)out.push([at,a,b]);return out}
const put=(spec,list,t)=>{const s=JSON.parse(JSON.stringify(spec));for(const[at,a,b]of list){let o=s;for(const k of at.slice(0,-1))o=o[k]??={};o[at[at.length-1]]=a+(b-a)*t}return s}
/* One array between two. Two rooms in turn, because the card sends only what is another object than before. */
let rooms=new Map(),turn=0
const room=(key,n)=>{const k=key+turn;let r=rooms.get(k);if(!r||r.length!==n)rooms.set(k,r=new F4(n));return r.subarray(0)}
const between=(x,y,t,key)=>{const n=x.length,o=room(key,n),s=1-t;for(let i=0;i<n;i++)o[i]=x[i]*s+y[i]*t;return o}
/* Small things (the material of an eye, the camera): numbers between, all else from the nearer one. */
const small=(a,b,t,deep=0)=>{if(a===b)return a;if(num(a)&&num(b))return a+(b-a)*t;if(!a||!b||typeof a!=='object'||typeof b!=='object'||deep>3)return t<.5?a:b;if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.length<=16?a.map((v,i)=>small(v,b[i],t,deep+1)):t<.5?a:b
 const P=Object.getPrototypeOf(a);if(P!==Object.prototype&&P!==null)return t<.5?a:b;const o={...(t<.5?a:b)};for(const k in o)if(k in a&&k in b)o[k]=small(a[k],b[k],t,deep+1);return o}
const FORM=['p','n','uv','c','P','col'],heavy=m=>FORM.filter(k=>m[k]?.length!==undefined)
const alike=(a,b)=>a.length===b.length&&a.every((m,i)=>{const z=b[i];return m===z||!m===!z&&m.K===z.K&&!m.idx===!z.idx/* which triangles lie hidden under cloth may differ */&&FORM.every(k=>m[k]?.length===z[k]?.length)})
const mean=(x,y,t)=>{turn^=1;const of=what=>x[what].map((a,i)=>{const b=y[what][i];if(a===b||!a)return a;if(what==='strands'&&(a.K!==b.K||a.P.length!==b.P.length||a.col?.length!==b.col?.length))return t<.5?a:b/* a brow with more hairs in it */;const o={...(t<.5?a:b)};for(const k of FORM)if(a[k]&&b[k]&&a[k]!==b[k])o[k]=a[k] instanceof F4&&b[k] instanceof F4?between(a[k],b[k],t,what+i+k):t<.5?a[k]:b[k];else if(a[k])o[k]=a[k];if(a.idx)o.idx=a.idx;if(a.mat!==b.mat)o.mat=small(a.mat,b.mat,t);return o})
 const near=t<.5?x:y;return{...near,meshes:of('meshes'),strands:of('strands'),camera:small(x.camera,y.camera,t),late:true,glided:true}}
/* A sitter as the live view has him, kept: what carry.js and pose.js will write over is copied, and what is the same as in the first one is that one's. */
const keep=(q,first)=>{const own=(m,z)=>{if(!m||m===z&&(m.n||!m.idx))return m;const o={...m};if(m.idx&&!m.n)m.n=o.n=SI.meshNormals(m);for(const k of heavy(m)){const v=m[k];if(z&&v===z[k])continue;let same=!!z&&z[k]?.length===v.length;if(same)for(let i=0,w=z[k];i<v.length;i++)if(v[i]!==w[i]){same=false;break}o[k]=same?z[k]:v.slice()}if(z?.idx&&m.idx&&m.idx!==z.idx&&m.idx.length===z.idx.length){let i=0;const u=m.idx,w=z.idx;while(i<u.length&&u[i]===w[i])i++;if(i===u.length)o.idx=w}return o};return{...q,meshes:q.meshes.map((m,i)=>own(m,first?.meshes[i])),strands:q.strands.map((m,i)=>own(m,first?.strands[i]))}}
const STEP=.25,HALF=.5,OVER=.30,MANY=4,SPAN={age:60,weight:1,muscle:1,female:1}
let row=null
SI.glide=(b,spec,ready,{span}={})=>{if(!b?.first)return null;if(row?.b!==b)row={b,key:'',zero:null,made:[]};const list=other(b.first.spec,SI.seen(SI.faceless(spec)));if(!list||!list.length)return null
 const key=list.map(q=>q[0].join('/')).join(' ');if(key!==row.key){/* another slider: he himself is the first place of it */row.key=key;row.made=row.zero?[{v:0,q:row.zero}]:[];row.no=false;row.way=list}if(row.no)return null
 /* where the hand is, in shares of the way it had gone when it was first seen; the numbers that go together have to go together */const[,a0,b0]=row.way[0],at=(list[0][2]-a0)/(b0-a0);if(list.length!==row.way.length||list.some((q,i)=>Math.abs((q[2]-row.way[i][1])-(row.way[i][2]-row.way[i][1])*at)>1e-4+1e-3*Math.abs(q[2])))return null
 const M=row.made,unit=Math.abs(b0-a0),shape=row.way.every(q=>q[0].includes('shapes')),far=(span??(shape?1:SPAN[row.way[0][0].at(-1)]??Math.max(Math.abs(a0),8*unit)))/unit*(shape?HALF:STEP)/* what is added up from shapes lies nearly on one line; the measured head answers a little otherwise far from its people than near them (born.js), and below 0 it is another shape */,none=shape?-a0/(b0-a0):NaN
 const make=v=>{const q=v===0?ready(b.first.spec):ready(put(b.first.spec,row.way,v));if(!q||q.steps?.broken){row.no=true;return null}const k=keep(q,M[0]?.q);if(v===0)row.zero=k;if(M.length&&(!alike(M[0].q.meshes,k.meshes)||M[0].q.strands.length!==k.strands.length)){row.no=true;return null}const i=M.findIndex(o=>o.v>v);M.splice(i<0?M.length:i,0,{v,q:k});if(M.length>MANY){/* the one farthest from the hand goes */let w=0;for(let j=1;j<M.length;j++)if(Math.abs(M[j].v-at)>Math.abs(M[w].v-at))w=j;M.splice(w,1)}return k}
 if(!M.length&&!make(0))return null
 for(let tries=0;tries<3;tries++){let i=M.findIndex(o=>o.v>=at),x=M[i<0?M.length-1:i-1],y=M[i<0?M.length:i];if(x&&y)return mean(x.q,y.q,(at-x.v)/(y.v-x.v))
  /* beyond the last place, a little of it is free */const last=x||y,next=x?M[M.length-2]:M[1];if(next){const t=(at-next.v)/(last.v-next.v);if(t<=1+OVER)return mean(next.q,last.q,t)}
  let to=at>last.v?Math.max(at,last.v+far):Math.min(at,last.v-far);if((none-last.v)*(none-to)<-1e-9)to=none;if(!make(to))return null}return null}
/* The first place, he himself, made while nobody waits. */
SI.glide.ready=(b,ready)=>{if(!b?.first||row?.b===b&&row.zero)return;const q=ready(b.first.spec);row=q?{b,key:'',zero:keep(q),made:[]}:null}
SI.glide.forget=()=>{row=null;rooms=new Map()}
}
