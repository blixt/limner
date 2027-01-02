/* Words in millimetres for one certain person: brows, hairline, beard by regions, and the muscles of the mouth. Without a browser. */
const test=require('node:test'),assert=require('node:assert/strict'),S=require('../world/shapes.cjs'),clay=require('../tools/clay.cjs'),still=require('../tools/still.cjs')
const who=(o={})=>({seed:11,year:2024,age:38,female:0,body:{weight:.5,muscle:.5,shapes:{}},skin:{col:'#d8a98e'},eyes:{iris:'#6f8290'},hair:null,wear:[],...o})
test('brows by measure go where they are told, past the usual limits',()=>{const at=brows=>{const f=clay.sitter(who({brows})).ctx.face;return f.brows.map(b=>({...b,up:t=>f.at(b.at(t).x*b.e,b.at(t).y).at[1]}))},a=at({uneven_mm:0}),b=at({uneven_mm:0,up_mm:4,tall_mm:9}),c=at({uneven_mm:4,outer_mm:5});const y=(P,i,t)=>P[i].up(t);assert.ok(Math.abs((y(b,0,.6)-y(a,0,.6))*100-4)<1.2,'4 mm higher: '+(y(b,0,.6)-y(a,0,.6))*100);assert.ok(Math.abs(b[0].half*212-9)<1,'9 mm of hair');assert.ok(Math.abs((y(c,0,.6)-y(c,1,.6))*100-4)<1.5,'the left one higher');assert.ok(y(a,0,1)-y(c,0,1)>.02,'the outer end lower');assert.ok(at({})[0].many===1)})
test('a hairline by measure: higher, further back at one corner, a point in the middle',()=>{const SI=still.engine(),n=SI.noise2(5),L=o=>SI.mane.hairline({bald:0,temples:.1,high:.1,...o},n),edge=(f,az)=>{for(let y=7.3;y<8.4;y+=.005){const z=.5+.95*Math.cos(az),x=.95*Math.sin(az);if(f(x,y,z)>.02)return y}return 9};assert.equal(SI.ownEdge({high:.4}),null);assert.equal(SI.ownEdge(null),null);const a=L({}),b=L({line_mm:15}),c=L({corner_l_mm:20}),p=L({peak_mm:12});assert.ok(Math.abs(edge(b,0)-edge(a,0)-.15)<.03);assert.ok(edge(c,.56)-edge(a,.56)>.12&&Math.abs(edge(c,-.56)-edge(a,-.56))<.02);assert.ok(edge(a,0)-edge(p,0)>.07&&Math.abs(edge(a,.4)-edge(p,.4))<.02)
 // the same words for hair that is combed the women's way
 const f=clay.sitter(who({female:1})).fig,ctx={fig:f,noise:n},D=SI.women.hairline(ctx,{own:{}}),E=SI.women.hairline(ctx,{own:{line_mm:15}});let less=0;for(let i=0;i<D.length;i++)if(D[i]>0&&E[i]<0&&f.rest[i*3+2]>.9)less++;assert.ok(less>50)})
test('a beard by regions: each has its own hair, length and grey',()=>{const SI=still.engine(),make=beard=>SI.build(who({beard:{style:'now-short-regions',...beard}})).strands.filter(m=>m.mat?.id===4).slice(1/* the brows */),count=l=>l.reduce((a,m)=>a+m.P.length/4/m.K,0),low=l=>{let y=9;for(const m of l)for(let i=1;i<m.P.length;i+=4)y=Math.min(y,m.P[i]);return y}
 const many=make({mm:2});assert.ok(count(many)>4000,count(many));assert.ok(count(make({mm:2,cheek:0,jaw:0,throat:0}))<count(many)*.7);assert.equal(count(make({mm:2,lip:0,chin:0,jaw:0,cheek:0,throat:0})),0);assert.ok(count(make({mm:2,patchy:1}))<count(many)*.92)
 assert.equal(make({mm:2,grey:0,chin_grey:1}).length,2,'dark hairs and white ones');assert.ok(low(make({mm:3,throat:0,jaw:0}))-low(make({mm:3,throat:0,jaw:0,chin_mm:30}))>.08,'the chin alone is longer')})
test('teeth behind a lifted lip, with a closed jaw',()=>{const SI=clay.engine(),n=s=>clay.sitter(s).meshes.length,shut=who({seed:3}),smile=S.apply(shut,{'expression/smile':.7,'expression/lip-up':.7});assert.ok(SI.lipsApart(shut)===0&&SI.lipsApart(smile)>.12);assert.ok(n(smile)>n(shut)+20,'both rows are there');assert.equal(smile.body.shapes['x-mouth-open'],undefined)
 const one=S.apply(shut,{'expression/corner@l':.8});assert.ok(one.body.shapes['l-mouth-lift']>0&&!one.body.shapes['r-mouth-lift'])})
test('hair by measure: it stands as far off the skull as it is told, flat or high, and hangs as it did',()=>{const SI=still.engine(),top=o=>{const b=SI.build(who({hair:{style:'now-crop',length_cm:4,fade:'none',col:'#4a3728',...o}})),D=[];let low=0;for(const s of b.strands)if(s.mat?.kind==='hair'&&s.mat.id===3)for(let i=0;i<s.P.length;i+=4)if(s.P[i+3]>0&&s.P[i+1]>8.2&&Math.abs(s.P[i])<.4)D.push(b.ctx.bare.at(s.P[i],s.P[i+1],s.P[i+2])*100);D.sort((p,q)=>p-q);return D[Math.floor(D.length*.965)]},a=top({above_mm:6}),b=top({above_mm:28});assert.ok(a>3&&a<11.5/* the edge over the forehead stands up a little more */,'6 mm: '+a);assert.ok(Math.abs(b-28)<6,'28 mm: '+b)})
test('a fringe by measure: its edge lies as far over the eyes as it is told, whatever the hair is otherwise',()=>{const SI=still.engine(),ends=o=>{const b=SI.build(who({hair:{style:'now-crop',length_cm:4,fade:'none',col:'#4a3728',...o}})),e=b.ctx.fig.eyes,y=(e[0].c[1]+e[1].c[1])/2,s=b.strands.at(-1),T=[[],[]];for(let i=0;i<s.P.length/4/s.K;i++){let k=(i*s.K+s.K-1)*4;while(k>i*s.K*4&&!(s.P[k+3]>0))k-=4;const x=s.P[k];if(s.P[k+2]>.8&&Math.abs(x)>.15)T[x>0?1:0].push((s.P[k+1]-y)*100)}return T.map(t=>t.sort((a,b)=>a-b)[t.length>>1])};for(const[o,l,r]of[[{fringe_mm:45,fringe_points:0},45,45],[{fringe_mm:20,style:'now-mullet',length_cm:26},20,20],[{fringe_mm:50,fringe_points:0,fringe_slant_mm:24},42,58]]){const[a,b]=ends(o);assert.ok(Math.abs(a-l)<4&&Math.abs(b-r)<4,JSON.stringify(o)+': '+a.toFixed(0)+', '+b.toFixed(0))}})
test('the upper lip rises alone: the wings of the nose stay',()=>{const h=s=>clay.sitter(who({body:{weight:.5,muscle:.5,shapes:s}})).fig,a=h({}),b=h({'x-lip-lift':1}),c=h({'x-mouth-elevation':1}),R=a.rest,most=(f,on)=>{let m=0;for(let i=0;i<R.length;i+=3)if(on(Math.abs(R[i]),R[i+1],R[i+2]))m=Math.max(m,f.p[i+1]-a.p[i+1]);return m*100},lip=(x,y,z)=>x<.2&&y>6.58&&y<6.68&&z>1.3,wing=(x,y,z)=>x>.1&&x<.22&&y>6.86&&y<6.98&&z>1.2;assert.ok(most(b,lip)>3.5);assert.ok(most(b,wing)<1.5&&most(c,wing)>4)})
test('teeth stay with the skull while the lip rises, and are as low, tall and wide as they are told',()=>{const of=(teeth,t={'expression/open':.2})=>{const g=clay.sitter({...S.apply(who({female:1,age:33}),t),...(teeth?{teeth}:{})}),f=g.fig,U=f.head.up,up=P=>i=>P[i*3]*U[0]+P[i*3+1]*U[1]+P[i*3+2]*U[2],m=g.meshes.filter(m=>m.tooth?.upper)[0],n=m.p.length/3,y=Array.from({length:n},(_,i)=>up(m.p)(i)),x=Array.from({length:n},(_,i)=>m.p[i*3]),wide=a=>Math.max(...a)-Math.min(...a);return{edge:Math.min(...y)*100,tall:wide(y)*100,wide:wide(x)*100,lip:f.mouth.lip[0]*100}},near=(a,b,e,s)=>assert.ok(Math.abs(a-b)<e,s+': '+a.toFixed(2)+' and '+b.toFixed(2))
 const a=of(),smile=of(null,{'expression/open':.2,'expression/smile':.6,'expression/lip-up':.8});assert.ok(smile.lip>2.5,'the lip rises '+smile.lip);near(a.edge,smile.edge,.8,'the edge of the teeth stays');near(of({show_mm:6}).edge-of({show_mm:1}).edge,-5,.2,'5 mm lower');near(of({tall_mm:12}).tall-of({tall_mm:8}).tall,4,.5,'4 mm taller');near(of({wide_mm:10}).wide-of({wide_mm:7}).wide,3,.6,'3 mm wider')})
test('a measured Adam’s apple survives rounding the jaw',()=>{
 const make=out=>clay.sitter(S.apply(who({jaw:{blend:.95,softness:1}}),{'neck/larynx-down':28,'neck/larynx-out':out})).fig
 const a=make(0),b=make(9),jaw=a.near([0,6.15,1.20]).at[1]
 let peak=0,below=0
 for(let i=0;i<a.p.length;i+=3){
  const shift=b.p[i+2]-a.p[i+2]
  if(shift>peak){peak=shift;below=jaw-a.p[i+1]}
 }
 assert.ok(peak>.077&&peak<.092,peak)
 assert.ok(Math.abs(below-.28)<.04,below)
})
test('the side wave bends locks and leaves the fine hairs intact',()=>{
 const SI=still.engine()
 const b=SI.build(who({hair:{style:'now-quiff',length_cm:6,sides_mm:23,nape_mm:22,wave:.7,side_wave_mm:26,lock_mm:5,separate:.9}}))
 const sets=b.strands.filter(s=>s.mat?.id===3)
 assert.ok(sets.length>=2)
 for(const s of sets)assert.ok(s.P.every(Number.isFinite))
})
test('a clipped line trims just one temple, including the fine hairs',()=>{
 const SI=still.engine(),make=clip=>SI.build(who({hair:{style:'now-quiff',length_cm:5,sides_mm:19,clip}}))
 const a=make(),b=make({side:'r',width_mm:6,length_mm:32,up_mm:26,tilt_deg:15})
 let cut=0
 for(const [j,s] of a.strands.entries()){
  if(s.mat?.id!==3)continue
  const p=s.P,q=b.strands[j].P
  for(let i=0;i<q.length;i+=4)if(q[i+3]!==p[i+3]){
   assert.ok(p[i]<0)
   assert.equal(q[i+3],0)
   cut++
  }
 }
 assert.ok(cut>10,cut)
})
test('the temple locks and fine hairs both run back above the ear',()=>{
 const SI=still.engine()
 for(const style of ['now-ponytail','now-slick']){
  const b=SI.build(who({hair:{style,at:'top',col:'#594a35'}}))
  const [,y,z]=b.ctx.fig.near([.8,7.35,.49]).at
  for(const {P,K} of b.strands.filter(s=>s.mat?.id===3).slice(0,2)){
   let count=0,back=0
   for(let i=0;i<P.length;i+=4*K){
    if(P[i+3]<=0||Math.abs(P[i])<.52||P[i+1]<y-.22||P[i+1]>y+.13||P[i+2]<z+.14||P[i+2]>z+.41)continue
    // Compare the first 12 mm of the lock to the separate, short down.
    let j=i+4,walk=0
    for(;j<i+4*K-4;j+=4){
     walk+=Math.hypot(P[j]-P[j-4],P[j+1]-P[j-3],P[j+2]-P[j-2])
     if(walk>.12)break
    }
    if(P[j+3]<=0)continue
    count++
    if(P[i+2]-P[j+2]>Math.abs(P[j+1]-P[i+1]))back++
   }
   assert.ok(count>20&&back>.8*count,style+' ('+K+' points) '+back+' of '+count+' run back')
  }
 }
})

test('a sparse pointed fringe thins through the last part of each strand, including trimmed ends',()=>{
 const SI=still.engine()
 const hair={style:'now-crop',length_cm:5,col:'#644426',fringe_mm:34,fringe_density:.1,fringe_points:1,fringe_feather_mm:12}
 const {P,K}=SI.build(who({hair})).strands.at(-1)
 let thin=0,live=0
 for(let i=0;i<P.length;i+=4*K){
  let j=i+4*(K-1)
  while(j>i&&!P[j+3])j-=4
  if(j<i+16)continue
  live++
  const half=i+4*Math.floor((j-i)/8)
  if(P[j+3]<.1*P[half+3]&&P[j-1]<.7*P[half+3])thin++
  for(let p=j+4;p<i+4*K;p+=4)for(let k=0;k<3;k++)assert.equal(P[p+k],P[j+k])
 }
 assert.ok(live>100&&thin>.9*live,String([live,thin]))
})
