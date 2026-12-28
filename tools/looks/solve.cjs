/* How large is each measure on a mixture of the three base heads, in European SD away from the third head, and which gene shifts bring it to the published value? */
const M=require('./measure.cjs')
const SD={noseB:[2.5,2.0],noseH:[3.1,2.4],faceB:[5.0,5.2],faceH:[6.8,5.0],lipH:[2.5,2.5],eyeL:[1.3,1.2],eyeA:[3,3]},K=Object.keys(SD)
const meas=(g,b)=>[false,true].map(female=>{const o=M.measure(g,b,{female});const h=M.make(g,b,{female}),na=h.near([0,7.30,1.42]).at,sn=h.near([0,6.82,1.56]).at;o.noseH=(na[1]-sn[1])*100;return o})
const cache={},base=b=>cache[b.join()]??=meas({},b)
const C0=base([0,0,1]),z=m=>Object.fromEntries(K.map(k=>[k,[0,1].map(s=>(m[s][k]-C0[s][k])/SD[k][s])])),avg=o=>Object.fromEntries(K.map(k=>[k,(o[k][0]+o[k][1])/2]))
exports.z=(g,b)=>avg(z(meas(g,b)));exports.zs=(g,b)=>z(meas(g,b));exports.K=K
exports.target=G=>({noseB:G.noseW[0],noseH:G.noseL[0],faceB:G.w[0],faceH:G.len[0],lipH:G.lip[0],eyeL:G.eye[0],eyeA:G.tilt[0]})
const GENE={noseB:'noseW',noseH:'noseL',faceB:'w',faceH:'len',lipH:'lip',eyeL:'eye'}
/* shifts by Newton steps, each kept within cap; fixed: genes set by eye that are there already */
exports.shifts=(T,b,cap=1,more={},fixed={})=>{let g={noseW:0,noseL:0,w:0,len:0,lip:0,eye:0,tilt:0};for(let it=0;it<5;it++){const now=exports.z({...fixed,...g,nostril:g.noseW*.5},b);for(const k of Object.keys(GENE)){const eff={noseB:1.05,noseH:1.0,faceB:1.25,faceH:.95,lipH:.55,eyeL:1.1}[k],d=(T[k]-now[k])/eff;const c=more[GENE[k]]??cap;g[GENE[k]]=Math.max(-c,Math.min(c,g[GENE[k]]+d*.8))}g.tilt=Math.max(-cap,Math.min(cap,g.tilt+(now.eyeA-T.eyeA)*.8))}return g}
if(require.main===module){const S={A:[1,0,0],S:[0,1,0]};for(const[n,b]of Object.entries(S))console.log(n,JSON.stringify(exports.zs({},b),(k,v)=>typeof v==='number'?+v.toFixed(2):v))
 const F=JSON.parse(require('fs').readFileSync(M.ROOT+'/research/looks/form.json')).regions,W={noseB:1,noseH:.25,faceB:.35,faceH:.25,lipH:.9,eyeL:.5,eyeA:1.2}
 const grid=[];for(let a=0;a<=.85;a+=.1)for(let s=0;s<=.75;s+=.1){if(a+s>.95)continue;const b=[+a.toFixed(2),+s.toFixed(2),+(1-a-s).toFixed(2)];grid.push([b,exports.z({},b)])}
 for(const r of(Array.isArray(F)?F:Object.values(F))){const T=exports.target(r.genes),c=grid.map(([b,q])=>[b,K.reduce((t,k)=>t+W[k]*(T[k]-q[k])**2,0)+.6*Math.max(0,b[0]-.8)**2]).sort((x,y)=>x[1]-y[1])[0],q=exports.z({},c[0]);console.log(r.id.padEnd(26),c[0].join(' '),'cost',c[1].toFixed(2),'resid',K.map(k=>k+' '+(T[k]-q[k]).toFixed(1)).join(' '))}}
