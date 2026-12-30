/* Face measures of the engine's own heads, without drawing. */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'../..'),E=path.join(process.env.LIMNER||ROOT,'engine')+'/'
exports.ROOT=ROOT
global.SI=undefined
const code=['base.js','figure.js','figure-body.js'].map(f=>fs.readFileSync(E+f,'utf8')).join('\n')
const SI=new Function(code.replace(/^\s*(?:var|let|const) SI\s*=/m,'var SI=')+'\nreturn SI')()
const b=fs.readFileSync(E+'figure.bin');SI.figure.load(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))
const likeness=require(E+'likeness.js');exports.likeness=likeness;exports.SI=SI
const pose={turn:0,yaw:0,pitch:0,roll:0}
let idx
exports.make=(genes,bones,{female=false,age=28}={})=>{const L=likeness(genes,{age,female});return SI.figure.make({...L.body,bones,age,female:female?1:0,pose})}
exports.measure=(genes,bones,o={})=>exports.measureFig(exports.make(genes,bones,o))
exports.measureFig=f=>{const R=f.rest,P=f.p
 if(!idx){idx={al:[],zy:[]};for(let i=0;i<R.length;i+=3){const x=Math.abs(R[i]),y=R[i+1],z=R[i+2];if(x>.10&&x<.175&&y>6.85&&y<6.99&&z>1.42)idx.al.push(i);if(x>.5&&x<.80&&y>6.95&&y<7.30&&z>.62&&z<1.2)idx.zy.push(i)}}
 const n=q=>f.near(q).at,wide=L=>{let a=0,b=0;for(const i of L){a=Math.max(a,P[i]);b=Math.min(b,P[i])}return a-b},d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
 const na=n([0,7.30,1.42]),sn=n([0,6.845,1.50]),gn=n([0,6.17,1.42]),lt=n([0,6.69,1.6]),lb=n([0,6.50,1.55]),en=n([.168,7.262,1.40]),ex=n([.443,7.290,1.30]),tip=n([0,6.94,1.72]),wing=n([.165,6.90,1.40])
 return{noseB:wide(idx.al)*100,noseH:d(na,sn)*100,faceB:wide(idx.zy)*100,faceH:d(na,gn)*100,lipH:d(lt,lb)*100,eyeL:d(en,ex)*100,eyeA:Math.atan2(ex[1]-en[1],Math.hypot(ex[0]-en[0],ex[2]-en[2]))*57.3,noseP:(tip[2]-wing[2])*100,rootP:(na[2]-en[2])*100}}
if(require.main===module){const T=(n,g,b,o)=>console.log(n.padEnd(22),Object.entries(exports.measure(g,b,o)).map(([k,v])=>k+' '+v.toFixed(1)).join('  '))
 for(const female of[false,true]){for(const[n,b]of[['C',[0,0,1]],['A',[1,0,0]],['S',[0,1,0]]])T(n+(female?' f':' m'),{},b,{female})
 for(const k of['noseW','noseL','noseP','bridge','nostril','lip','mouth','cheek','bone','w','len','eye','tilt','fold','deep','brow','jaw','chin','hump','tip','gap','face','templ','philt'])T(' +1 '+k,{[k]:1},[0,0,1],{female})}}
