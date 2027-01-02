/* The catalogue of forms (world/shapes.cjs), without a browser. */
const test=require('node:test'),assert=require('node:assert/strict'),S=require('../world/shapes.cjs'),clay=require('../tools/clay.cjs')
const WHO={woman:{seed:3,year:1900,age:30,female:1,body:{weight:.5,muscle:.5,shapes:{}}},man:{seed:4,year:1900,age:30,female:0,body:{weight:.5,muscle:.5,shapes:{}}},child:{seed:5,year:1900,age:7,female:0,body:{weight:.5,muscle:.5,shapes:{}}},old:{seed:6,year:1900,age:74,female:1,body:{weight:.5,muscle:.5,shapes:{}}}}
const all=S.groups.flatMap(g=>g.controls),text=JSON.stringify
test('every slider has a name, two ends and limits; every starting point keeps to them',()=>{assert.equal(new Set(all.map(k=>k.id)).size,all.length);assert.ok(all.length>=150)
 for(const k of all){assert.ok(k.name&&S.control(k.id)===k,k.id);if(k.kind)continue;const start=k.free&&k.at==null?k.unset:k.at;assert.ok(Number.isFinite(start)&&k.lo<k.hi&&start>=k.lo&&start<=k.hi,k.id);assert.ok(k.ends?.length===2,k.id);assert.ok(k.set||k.path,k.id);if(k.young)assert.ok(k.young[0]>=k.lo&&k.young[1]<=k.hi&&k.at>=k.young[0]&&k.at<=k.young[1],k.id)}
 const least={nose:20,ears:14,eyes:16,mouth:14,jaw:12,forehead:10,head:12,neck:10,cheeks:5,build:20};for(const g of S.groups){assert.ok(g.presets.length>=(least[g.id]||1),g.id);assert.equal(new Set(g.presets.map(p=>p.id)).size,g.presets.length,g.id);for(const p of g.presets)for(const[id,v]of Object.entries(p.values)){const k=S.control(id);if(typeof v==='number')assert.ok(v>=k.lo&&v<=k.hi,g.id+'/'+p.id+' '+id)}}})
test('the figure knows every shape the catalogue uses',()=>{const F=clay.engine().figure;for(const k of all)for(const key of[...Object.keys(k.set||{}),...Object.keys(k.also||{})])for(const one of key.includes('*')?['left','right'].map(s=>key.replace('*',s)):[key]){const m=one.match(/^(.*)-([a-z]+)\/([a-z]+)$/);for(const n of m?[m[1]+'-'+m[2],m[1]+'-'+m[3]]:[one])assert.ok(F.knows(n),k.id+': '+n)}})
test('what is set can be read again, on both sides and on one',()=>{for(const[who,spec]of Object.entries(WHO))for(const k of all){const L=S.limits(k.id,spec);if(!L||k.kind||k.tone!=null)continue;for(const v of[L.lo,L.hi]){const s=S.apply(spec,{[k.id]:v}),got=S.read(s)[k.id]??L.at;assert.ok(Math.abs(got-v)<2e-3,`${who} ${k.id}: ${v} came back as ${got}`);assert.equal(text(spec.body.shapes),'{}','the given spec is left alone')
  if(k.pair){const o=S.read(S.apply(spec,{[k.id+'@l']:v}));assert.ok(Math.abs((o[k.id+'@l']??o[k.id]??k.at)-v)<2e-3&&Math.abs((o[k.id+'@r']??k.at)-k.at)<2e-3,k.id+' on one side')}}}})
test('a planned sitter comes through unchanged',()=>{const L=require('../lib/index.cjs');for(const q of[{place:'Uppsala',year:1890,sex:'F',age:36},{place:'Kyoto',year:1780,sex:'M',age:8},{place:'Lagos',year:1950,sex:'M',age:66},{place:'Cusco',year:1700,sex:'F',age:19}]){const{spec}=L.plan({...q,seed:'shapes'});assert.equal(text(S.apply(spec,S.read(spec))),text(spec));assert.equal(text(S.apply(spec,{})),text(spec))}
 const q={place:'Uppsala',year:1890,sex:'M',age:36,seed:'shapes'},a=L.plan({...q,look:{presets:['nose/hooked'],shapes:{'jaw/dimple':1}}}).spec;const r=S.read(a);assert.equal(r['jaw/dimple'],1);for(const[k,v]of Object.entries(S.groups.find(g=>g.id==='nose').presets.find(p=>p.id==='hooked').values))assert.ok(Math.abs(r[k]-v)<2e-3,k)})
test('a child may be as fat, thin, small or strong as anybody, and has nothing of grown people; chance is gentle with it',()=>{const c=WHO.child;for(const id of['build/bust','makeup/lips','skin/stubble','lines/all'])assert.equal(S.limits(id,c),null,id);for(const k of all)if(S.limits(k.id,c)&&!k.kind)assert.deepEqual([S.limits(k.id,c).lo,S.limits(k.id,c).hi],[k.lo,k.hi],k.id)
 assert.ok(S.gentle('build/weight',c).hi<S.limits('build/weight',c).hi);assert.equal(S.apply(c,{'build/weight':1.3},{gentle:true}).body.weight,S.gentle('build/weight',c).hi);assert.equal(S.add(c,{'build/weight':3}).body.weight,S.gentle('build/weight',c).hi);for(let i=0;i<30;i++)for(const[id,v]of Object.entries(S.random(clay.engine().random(i+1),c,{strength:1})))assert.ok(v>=S.gentle(id,c).lo&&v<=S.gentle(id,c).hi,id)
 assert.equal(S.read(S.apply(WHO.woman,{'skin/stubble':.4}))['skin/stubble'],.4);assert.equal(S.limits('skin/stubble',WHO.woman).at,0)
 const s=S.apply(c,{'build/bust':1,'marks/list':[{kind:'tattoo',at:[.4,6.9],shape:'ring'},{kind:'mole',at:[.4,6.9],size:99}],'makeup/lips':'#ff0000','build/weight':5});assert.equal(s.body.bust,undefined);assert.equal(s.makeup,undefined);assert.equal(s.lips,undefined);assert.deepEqual(s.skin.marks.map(m=>[m.kind,m.size]),[['mole',1.2]]);assert.equal(s.body.weight,S.limits('build/weight',c).hi)
 assert.equal(S.apply({...c,age:17},{'marks/list':[{kind:'tattoo',at:[.4,6.9]}]}).skin.marks.length,0);for(const g of S.groups)for(const p of g.presets)if(!S.suits(p,c))assert.equal(S.preset(c,g.id+'/'+p.id),c)})
test('chance is repeatable and keeps to the limits',()=>{const SI=clay.engine();for(const spec of Object.values(WHO))for(let i=0;i<20;i++){const a=S.random(SI.random(i+9),spec,{strength:1}),b=S.random(SI.random(i+9),spec,{strength:1});assert.deepEqual(a,b);for(const[id,v]of Object.entries(a)){const L=S.limits(id,spec);assert.ok(v>=L.lo&&v<=L.hi,id)}}})
/* Forms stay whole: at both ends of every slider and in mixed faces hardly any triangle of the face, the ears or the neck turns inside out (lids, lips and nostrils are laid anew by face.js). */
const turns=(f,A)=>{const c={face:0,ear:0};const P=f.p,R=f.rest,I=f.idx;for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,d=I[t+2]*3,x=Math.abs(R[a]),y=R[a+1],z=R[a+2];if(z<-.9||y<5.2||Math.hypot(x-.308,y-7.284)<.22&&z>1||x<.30&&y>6.44&&y<6.98)continue;const u=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],v=[P[d]-P[a],P[d+1]-P[a+1],P[d+2]-P[a+2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;if(A.of){A.n[t]=n[0]/l;A.n[t+1]=n[1]/l;A.n[t+2]=n[2]/l}else if(A.n[t]*n[0]/l+A.n[t+1]*n[1]/l+A.n[t+2]*n[2]/l<-.3){if(x>.70)c.ear++;else c.face++}}return c}
test('no form is torn or turned inside out',()=>{const SI=clay.engine(),make=s=>SI.figure.make({...s,...s.body});for(const who of['woman','man','child']){const spec=WHO[who],f0=make(spec),A={of:true,n:new Float32Array(f0.idx.length)};turns(f0,A);A.of=false
 const look=(name,s)=>{const f=make(s);let ok=true;for(const v of f.p)if(!Number.isFinite(v)){ok=false;break}assert.ok(ok,name);const c=turns(f,A);assert.ok(c.face<=TURNS,`${who}, ${name}: ${c.face} triangles of the face turned over`);if(!/^ears\/(folded|missing)/.test(name)/* these turn on purpose */)assert.ok(c.ear<=EAR,`${who}, ${name}: ${c.ear} triangles of the ears turned over`)}
 for(const k of all){const L=S.limits(k.id,spec);if(!L||k.kind||k.path&&!/^body/.test(k.path)&&!k.also)continue;for(const v of[L.lo,L.hi])if(v!==k.at)look(k.id+' '+v,S.apply(spec,{[k.id]:v}))}
 for(let i=0;i<14;i++)look('chance '+i,S.apply(spec,S.random(SI.random(i*31+7),spec,{strength:.8})))}})
const TURNS=60,EAR=200/* of some five thousand: thin rims with tight folds, at the very end of a slider */
test('the face is finished with every kind of word, without a broken number',()=>{const more=[{},S.preset(WHO.woman,'expression/laughing'),S.preset(WHO.old,'teeth/few-left'),S.preset(WHO.man,'sides/palsy-left'),S.preset(WHO.child,'skin/patches'),S.apply(WHO.man,{'expression/close@l':1,'eyes/fold-full':1,'eyes/open@r':-1,'marks/list':S.marks.map((m,i)=>({kind:m.kind,at:S.places[i*2].at}))}),S.preset(WHO.woman,'makeup/evening'),S.preset(WHO.old,'lines/furrowed')]
 for(const s of more.slice(1)){const r=clay.sitter({...s,skin:{col:'#8a5a3c',...s.skin}});for(const k of['p','n','c'])assert.ok(r.skin[k].every(Number.isFinite),k);for(const m of r.meshes)assert.ok(m.p.every(Number.isFinite))}
 // Teeth only when the mouth is open, and never under a light that hides the face.
 const open=S.preset(WHO.woman,'expression/speaking'),n=s=>clay.sitter({skin:{col:'#d8a98e'},...s}).meshes.length;assert.ok(n(open)>n(WHO.woman)+20)})
test('a raised sill stays on its side and the throat pad leaves the chin in place',()=>{
 const a=clay.sitter(WHO.woman).fig
 const b=clay.sitter(S.apply(WHO.woman,{'nose/sill@l':3,'jaw/pad':14,'mouth/seam':2})).fig
 // Find each point in the unposed head and measure along its own vertical.
 const rise=(x,y,z)=>{
  let d=Infinity,j=-1
  for(let k=0;k<a.rest.length;k+=3){
   const r=(a.rest[k]-x)**2+(a.rest[k+1]-y)**2+(a.rest[k+2]-z)**2
   if(r<d){d=r;j=k}
  }
  return 100*a.head.up.reduce((t,v,k)=>t+v*(b.p[j+k]-a.p[j+k]),0)
 }
 assert.ok(Math.abs(rise(.09,6.85,1.55)-3)<.1)
 assert.ok(Math.abs(rise(-.09,6.85,1.55))<.01)
 assert.ok(Math.abs(rise(0,6.17,.98)+14)<.1)
 assert.ok(Math.abs(rise(0,6.22,1.45))<.01)
 assert.ok(Math.abs(rise(0,6.608,1.44)-2)<.1)
})

test('a level edge and a vertical cleft can be shaped together',()=>{
 const f=clay.sitter(S.apply(WHO.man,{'jaw/cleft-depth':3,'jaw/flat':44})).fig
 const low=Array(9).fill(Infinity),peak=[-Infinity,-Infinity],R=f.rest,P=f.p
 for(let j=0;j<P.length;j+=3){
  if(R[j+1]<5.96||R[j+1]>6.52||R[j+2]+1.23*R[j]*R[j]<1.17||Math.abs(R[j])>.46)continue
  const i=Math.round(Math.abs(P[j])/.025),x=Math.abs(R[j])
  if(i<low.length)low[i]=Math.min(low[i],P[j+1])
  if(Math.abs(R[j+1]-6.292)<.023){
   if(x<.006)peak[0]=Math.max(peak[0],P[j+2])
   if(x>.04&&x<.075)peak[1]=Math.max(peak[1],P[j+2])
  }
 }
 assert.ok(Math.max(...low)-Math.min(...low)<.015)
 assert.ok(peak[1]-peak[0]>.014&&peak[1]-peak[0]<.05)
})
test('both corners and one corner add up, whichever is named first',()=>{const S=require('../world/shapes.cjs'),who={age:30,female:0,body:{}},c=o=>{const r=S.read(S.add(who,o));return[r['expression/corner@l'],r['expression/corner@r']]};assert.deepEqual(c({'expression/corner@l':.2,'expression/corner':.1}),[.3,.1]);assert.deepEqual(c({'expression/corner':.1,'expression/corner@l':.2}),[.3,.1])})

test('automatic throat measurements differ from a smooth throat',()=>{
 const s=WHO.man,out=S.apply(s,{'neck/larynx-out':0,'neck/larynx-down':1})
 assert.equal(S.read(s)['neck/larynx-out'],undefined)
 assert.equal(S.read(out)['neck/larynx-out'],0)
 assert.equal(out.neck.larynx_down_mm,12)
 assert.equal(S.read(out)['neck/larynx-down'],12)
})
