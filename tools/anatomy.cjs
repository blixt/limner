/* A body and a tape measure, in node, no picture: what a sitter measures and what people of his weight, strength, sex and age measure in life (SI.flesh.table in engine/figure-body.js; sources there and in docs/compared/flesh.md).

     node tools/anatomy.cjs spec.json          the figure of a spec (one spec or a list of them)
     node tools/anatomy.cjs --age 60 --female 1 --weight .9 --muscle .4 [--shapes '{"belly-size":.5}']
     node tools/anatomy.cjs --all              thin to heavy, slack to strong, young to old, men, women and children

     measures(fig, spec) -> {bmi, stature, neck, chest, ..: cm}      cut through the finished skin with planes, a tape drawn tight round every cut
     compare(spec) -> {real, here, off}       off: the largest share by which a girth is wrong
   Under clothes the trunk is the plain one that cloth lies on: its girths are a few centimetres more than those of the skin. */
const engine=()=>globalThis.SI?.flesh?globalThis.SI:require('./still.cjs').engine()
const KEYS=exports.KEYS=['neck','chest','under','waist','navel','hip','upthigh','thigh','knee','calf','arm','delt']
const NAMES={neck:'neck',chest:'chest',under:'under the chest',waist:'narrowest waist',navel:'at the navel',hip:'hips',upthigh:'thigh under the lap',thigh:'middle of the thigh',knee:'knee',calf:'calf',arm:'upper arm',delt:'breadth over the shoulders',bmi:'body mass index (by volume)',stature:'height'}
const hull=P=>{P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);let g=0;for(const s of[1,-1]){const L=[];for(let i=s>0?0:P.length-1;i>=0&&i<P.length;i+=s){while(L.length>1&&c(L[L.length-2],L[L.length-1],P[i])<=0)L.pop();L.push(P[i])}for(let i=1;i<L.length;i++)g+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1])}return g}
/* The volume of a net; every open edge is closed by a fan. */
const volume=({p,idx:I})=>{const SI=engine();let V=0;const P=i=>[p[i*3],p[i*3+1],p[i*3+2]],tet=(a,b,c)=>SI.dot(a,SI.cross(b,c))/6;for(let t=0;t<I.length;t+=3)V+=tet(P(I[t]),P(I[t+1]),P(I[t+2]));const E=SI.edgesOf(I,p.length/3),next=new Map(),seen=new Set();for(let e=0;e<E.E;e++)if(E.n[e]===1)next.set(E.b[e],E.a[e])
 for(const s of next.keys()){const L=[];let q=s;while(q!==undefined&&!seen.has(q)){seen.add(q);L.push(q);q=next.get(q)}if(L.length<8)continue;const c=[0,0,0];for(const i of L)for(let k=0;k<3;k++)c[k]+=p[i*3+k]/L.length;for(let i=0;i<L.length;i++)V+=tet(c,P(L[i]),P(L[(i+1)%L.length]))}return V}
const measures=exports.measures=fig=>{const SI=engine(),{sub,lerp,unit,add,cross,dot}=SI,m=fig.long?.coarse||fig.coarse,{p,rest:R,idx:I}=m,J=fig.joints,out={}
 const near=q=>{let b=0,d=9e9;for(let i=0;i<R.length;i+=3){const e=(R[i]-q[0])**2+(R[i+1]-q[1])**2+(R[i+2]-q[2])**2;if(e<d){d=e;b=i}}return[p[b],p[b+1],p[b+2]]}
 const cut=(o,n,keep)=>{const d=i=>(p[i*3]-o[0])*n[0]+(p[i*3+1]-o[1])*n[1]+(p[i*3+2]-o[2])*n[2],v=unit(cross(n,Math.abs(n[1])>.9?[1,0,0]:[0,0,1])),u=cross(v,n),Q=[];for(let t=0;t<I.length;t+=3){if(!keep(Math.abs(R[I[t]*3]),R[I[t]*3+1],R[I[t]*3]))continue;for(let k=0;k<3;k++){const i=I[t+k],j=I[t+(k+1)%3],a=d(i),b=d(j);if(a>0===b>0)continue;const f=a/(a-b),q=[0,1,2].map(e=>p[i*3+e]+(p[j*3+e]-p[i*3+e])*f-o[e]);Q.push([dot(q,u),dot(q,v)])}}return Q.length<6?NaN:hull(Q)}
 const {armOf}=SI.flesh,trunk=(x,y)=>armOf(x,y)<.5&&y<5.2,leg=(x,y,s)=>s>0&&y<.1,arm=(x,y,s)=>s>0&&(y>1.2?armOf(x,y)>.5:x>2.6)
 for(const[k,y]of[['chest',3.82],['under',3.35],['waist',2.45],['navel',1.9],['hip',.38]])out[k]=cut([0,near([1,y,-.1])[1],0],[0,1,0],trunk)
 {const a=near([.05,5.78,.7]),b=near([.05,6.12,-.2]),n=unit([0,a[2]-b[2],b[1]-a[1]]);out.neck=Math.min(...[-.25,-.1,0,.1,.2].map(d=>cut(add(lerp(a,b,.5),n,d),n,(x,y)=>x<1.1&&y>5.3&&y<6.7)).filter(v=>v>0))}
 {const S=J['l-shoulder'],E=J['l-elbow'];out.arm=cut(lerp(S,E,.55),unit(sub(E,S)),arm)}
 if(!fig.long)delete out.hip/* a dressed sitter's net ends there */;else if(J['l-hip']){const h=J['l-hip'],k=J['l-knee'],a=J['l-ankle'],u=unit(sub(k,h)),v=unit(sub(a,k));out.upthigh=cut(lerp(h,k,.28),[0,1,0],leg);out.thigh=cut(lerp(h,k,.5),u,leg);out.knee=cut(k,u,leg);out.calf=cut(lerp(k,a,.3),v,leg);out.stature=fig.crown[1]-(a[1]-.72)/* the sole */;/* hands and feet are not in the net: 2.7 kg of 75 */out.bmi=volume(m)*1.045*1.036/(out.stature/10)**2}
 let l=0,r=0;for(let i=0;i<R.length;i+=3){if(R[i+1]<4||R[i+1]>5.9||(Math.abs(R[i])-1.68)*.636-(R[i+1]-5.25)*.772>1/* the shoulder muscle, not the arm that stands off below it */)continue;l=Math.max(l,p[i]);r=Math.min(r,p[i])}out.delt=l-r
 for(const k in out)out[k]=k==='bmi'?out[k]:out[k]*10;return out}
/* spec: a whole one ({age, female, body:{weight, muscle, shapes}}) or the words of a body on their own. */
const compare=exports.compare=spec=>{const SI=engine(),s={year:1900,pose:{turn:0,yaw:0},...spec,...spec.body};s.shapes={...s.shapes};const T=SI.flesh.table({age:s.age,fem:s.female||0,weight:s.weight,muscle:s.muscle}),here=measures(SI.figure.make(s)),real={bmi:T.bmi,stature:T.stature*10};for(const k of KEYS)real[k]=T[k]*10;let off=0;for(const k of KEYS)if(here[k]>0)off=Math.max(off,Math.abs(here[k]/real[k]-1));return{real,here,off}}
const print=(name,{real,here})=>{console.log('\n'+name);for(const k of['stature','bmi',...KEYS])if(here[k]>0)console.log('  '+NAMES[k].padEnd(28),'in life',real[k].toFixed(1).padStart(6),'  here',here[k].toFixed(1).padStart(6),'  '+(100*(here[k]/real[k]-1)).toFixed(0).padStart(3)+' %')}
/* A grown man or woman as he is, a child in his shift (SI.bareChest). */
const body=exports.body=(o={})=>({age:32,female:0,weight:.5,muscle:.5,...o,...((o.age??32)<(o.female?21:18)?{}:{bare:'chest',wear:[],attested:'measured: '})})
exports.ALL=()=>[...[0,1].flatMap(female=>[-.1,.15,.5,.8,1,1.3].map(weight=>body({female,weight}))),...[0,1].flatMap(female=>[0,1].map(muscle=>body({female,muscle}))),...[0,1].flatMap(female=>[22,50,70,90].map(age=>body({female,age}))),...[0,1].flatMap(female=>[3,6,9,12,15].map(age=>body({female,age})))]
if(require.main===module){const A=process.argv.slice(2),arg=k=>{const i=A.indexOf('--'+k);return i<0?undefined:A[i+1]},num=k=>arg(k)==null?{}:{[k]:+arg(k)},L=A.includes('--all')?exports.ALL():/json$/.test(A[0]||'')?[].concat(JSON.parse(require('fs').readFileSync(A[0],'utf8'))):[body({...num('age'),...num('female'),...num('weight'),...num('muscle'),...(arg('shapes')?{shapes:JSON.parse(arg('shapes'))}:{})})]
 for(const s of L){const b={...s,...s.body};print(`${b.female>.5?'female':'male'}, ${b.age} years, weight ${b.weight??.5}, muscle ${b.muscle??.5}`,compare(s))}}
