/* Light inside the material (engine/glow.js): the arithmetic keeps to what is known of marble and jade. Node alone but for one carving at the end (SKIP_DRAW=1 leaves it out).   node --test test/glow.test.cjs */
const test=require('node:test'),assert=require('node:assert/strict'),SI=require('../tools/still.cjs').engine(),G=SI.glow,lin=h=>SI.linear(h)
const COL={marble:'#e9e6df',alabaster:'#d9cdb7',jade:'#9aa592',ivory:'#e6dabd',wax:'#e3c98a',pearl:'#efe9dc'},all=Object.keys(G.OPEN).map(id=>[id,G.of(id,{col:lin(COL[id])})])
test('every open material has a colour here',()=>assert.deepEqual(Object.keys(G.OPEN).sort(),Object.keys(COL).sort()))
for(const[id,g]of all)test(id,()=>{
 for(const c of[0,1,2]){let was=1;for(const t of[.5,1,2,5,10,20,40]){const v=G.T(g,t)[c];assert.ok(v>=0&&v<was,`through ${t} mm comes less than through a thinner piece`);was=v}
  const s=g.share[c].reduce((a,b)=>a+b,0);assert.ok(Math.abs(s-1)<1e-6,'nothing is lost or won in the three soft spots');assert.ok(Math.min(...g.share[c])>-1e-6)}
 assert.ok(g.sigma[0]<g.sigma[1]&&g.sigma[1]<g.sigma[2]);assert.ok(g.off<.025,'three soft spots follow the running total of the light: '+g.off)
 const[r,,b]=G.T(g,8);assert.ok(r>b*1.5,'the way takes the blue first')})
test('a block throws back its own colour',()=>{for(const id of['alabaster','jade','ivory','wax']){const c=lin(COL[id]);G.of(id,{col:c}).back.forEach((v,i)=>assert.ok(Math.abs(v-c[i])<.01,id+' '+v+' '+c[i]))}})
test('marble: 3 cm let a little warm light through, jade glows green, an old skin is less open',()=>{const m=G.of('marble'),t=G.T(m,30);assert.ok(t[0]>.004&&t[0]<.03&&t[2]<t[0]/5);const[r,g,b]=G.T(G.of('jade',{col:lin('#7e9c80')}),3);assert.ok(g>r*1.5&&g>b*1.5);const o=G.of('marble',{deep:.6});assert.ok(G.T(o,5)[0]<G.T(m,5)[0]&&o.sigma[1]<m.sigma[1])
 assert.ok(Math.abs(m.back[0]-.83)<.01&&Math.abs(m.back[2]-.75)<.015,'and throws back what was measured')})
/* a stone that swallows nearly all red: what comes through it or out of a hole is measured by its strongest colour, or every groove turns cyan */
test('a deep green jade has no cyan grooves',{skip:!!process.env.SKIP_DRAW},async()=>{const B=await require('../lib/browser.cjs').open({log:()=>{}}),q=require('../tools/same-person.cjs').people.find(p=>p.id==='telemark');try{const p=await B.page(),share=await p.evaluate(s=>{const w=410,h=512,c=SI.draw(s,{w,h}),x=new OffscreenCanvas(w,h).getContext('2d');x.drawImage(c,0,0);const d=x.getImageData(0,0,w,h).data;let n=0;for(let i=0;i<d.length;i+=4){const l=SI.support.lab([d[i]/255,d[i+1]/255,d[i+2]/255]);if(l[1]<-18&&l[2]<0)n++}return n/w/h},{...q.spec,medium:{id:'relief',stone:'jade',col:'#4f7d5c'}});assert.ok(share<.0005,(share*100).toFixed(2)+' % of the sheet')}finally{await B.close()}})
