const DIR=__dirname+'/../..',fs=require('fs'),O='grow/';const SI=require('../still.cjs').engine()
const f=SI.figure.make({age:25,female:.5,bones:[0,0,1],weight:.5,muscle:.5,shapes:{},pose:{}});const B=SI.born.kit();if(B.grow)B.grow.woman=null/* woman.py says it anew, from here */;
const w=(n,a)=>fs.writeFileSync(O+n,Buffer.from(a.buffer,a.byteOffset,a.byteLength));
for(const[sex,fem]of[['M',0],['F',1]]){let A=null;for(const bones of[[1,0,0],[0,1,0],[0,0,1]]){SI.figure.make({age:25,female:fem,bones,weight:.5,muscle:.5,shapes:{},pose:{},unlike:0});const c=SI.born.cap(),N=SI.born.last.N.map((v,i)=>v-c[i])/* the head as it was scanned: what the cap hid comes off after growing */;A=A?A.map((v,i)=>v+N[i]/3):Float32Array.from(N,v=>v/3)}w('adult'+sex+'.bin',A)}
w('ix.bin',Uint16Array.from(B.ix));w('mean.bin',B.mean);w('ref.bin',B.ref);console.log(B.n,B.skin,B.K,f.modelled)
// how big are the kit's children
for(const age of[1,2,3,4,6,8,10,12,14,16,18]){const g=SI.figure.make({age,female:0,bones:[0,0,1],weight:.5,muscle:.5,shapes:{},pose:{},born:false});let lo=[9,99,9],hi=[-9,-9,-9];console.log(age,'kit crown-chin mm',(g.height*100).toFixed(0))}
for(const[sex,fem]of[['M',0],['F',1]])for(const age of[1,2,3,4,6,8,10,12,14,16,18]){let A=null;const R=SI.figure.make?B:0;for(const bones of[[1,0,0],[0,1,0],[0,0,1]]){SI.figure.make({age,female:fem,bones,weight:.5,muscle:.5,shapes:{},pose:{},unlike:0});const N=SI.born.last.Q;A=A?A.map((v,i)=>v+N[i]/3):Float32Array.from(N,v=>v/3)}w('kit'+sex+age+'.bin',A)}
