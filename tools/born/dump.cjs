const fs=require('fs'),E=require('../still.cjs').engine(),SI=E.SI||global.SI
console.log(Object.keys(E).slice(0,30),!!SI)
const out='dump/';fs.mkdirSync(out,{recursive:true})
const w=(n,a)=>{fs.writeFileSync(out+n+'.bin',Buffer.from(a.buffer,a.byteOffset,a.byteLength));console.log(n,a.constructor.name,a.length)}
let last=null,net=null;SI.forms.push((P,R0,who,n)=>{last=P.slice();net=n;w._r=R0})
const F=SI.figure,B=F.bones();const make=s=>{F.make({shapes:{},pose:{},...s});return last}
const f=F.make({female:0,age:28,weight:.5,muscle:.5,shapes:{},pose:{turn:0,yaw:0,pitch:0,roll:0}})
w('rest0',w._r);w('quads',Uint32Array.from(net.faces));w('restFine',f.rest);w('trisFine',f.idx);w('uvFine',f.uv)
const one=F.refine(Uint32Array.from(net.faces,v=>v===65535?0xffffffff:v),B.body),two=F.refine(one.quads,one.n);for(const[k,l]of[['one',one],['two',two]]){w(k+'_start',Uint32Array.from(l.start));w(k+'_ix',Uint32Array.from(l.ix));w(k+'_wt',Float32Array.from(l.wt));w(k+'_quads',Uint32Array.from(l.quads))}
const P=[];const who=[];for(const female of[0,1])for(const age of[1,4,7,10,13,16,20,25,30,40,50,60,70,80,90])for(const bones of[[1,0,0],[0,1,0],[0,0,1]]){P.push(make({female,age,bones,weight:.5,muscle:.5}));who.push([female,age,...bones,.5])}
for(const female of[0,1])for(const weight of[-.1,.15,.8,1,1.3]){P.push(make({female,age:30,bones:[1,1,1],weight,muscle:.5}));who.push([female,30,1/3,1/3,1/3,weight])}
const a=new Float32Array(P.length*P[0].length);P.forEach((p,i)=>a.set(p,i*p.length));w('people',a);fs.writeFileSync(out+'who.json',JSON.stringify({who,n:P[0].length/3,body:B.body}))
const H=JSON.parse(fs.readFileSync(__dirname+'/../../engine/figure.bin').subarray(4,4+fs.readFileSync(__dirname+'/../../engine/figure.bin').readUInt32LE(0)).toString());fs.writeFileSync(out+'helpers.json',JSON.stringify({helpers:H.helpers,lash:H.lash}));fs.writeFileSync(out+'names.json',JSON.stringify(F.names()))
process.exit(0)
