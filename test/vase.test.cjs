'use strict'
/* The people of the pots, as drawing only: no browser. What is measured here is what a judge found wrong once: one stored cloak for everybody, shoulders in pieces, soldiers who are all one soldier. */
const test=require('node:test'),assert=require('node:assert/strict'),SI=require('../tools/still.cjs').engine(),L=require('../lib/index.cjs'),V=SI.vase,{hash}=SI.support,{random}=SI
const YEAR={red:-450,white:-440,black:-540}
/* one person as a list of patches and lines, in heads */
const person=(pose,sex,style,seed,more={})=>{const s=L.plan({medium:'vase',place:'Athens',year:YEAR[style],sex,age:35,seed,...(pose==='hoplite'?{work:'soldier'}:{}),...more}).spec,k=V.cast({...s,medium:{...s.medium,pose}},style,random(hash(seed,80)),false),p=new V.Sheet;p.st=style;k.seed=hash(seed,81);k.size=k.headZ=1;V.person(p,k,random(hash(k.seed,7)));return{k,ops:p.ops}}
const long=P=>P.reduce((m,p,i)=>i?m+Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]):0,0),key=P=>P.filter((_,i)=>i%2===0).map(p=>p.map(v=>v.toFixed(2)).join()).join(' ')
const strokes=o=>new Set(o.ops.filter(q=>q.t==='l'&&long(q.P)>.5).map(q=>key(q.P)))

test('no two people of the pots are the same drawing',()=>{for(const[pose,sex,style]of[['wrapped','M','red'],['wrapped','F','white'],['staff','M','red'],['lean','M','red'],['walk','F','red'],['peplos','F','white'],['seated','F','red'],['sitting','M','red'],['traveller','M','red'],['hoplite','M','red'],['old','F','black']]){
 const S=Array.from({length:9},(_,i)=>strokes(person(pose,sex,style,11+i*37)));for(const s of S)assert.ok(s.size>=16,`${pose}: only ${s.size} long strokes`)
 for(let i=0;i<S.length;i++)for(let j=0;j<i;j++){const n=[...S[i]].filter(q=>S[j].has(q)).length,f=n/Math.min(S[i].size,S[j].size);assert.ok(f<.25,`${pose}, ${style}: seeds ${i} and ${j} share ${n} of ${S[i].size} and ${S[j].size} long strokes`)}}})

test('the same person twice is the same drawing',()=>{for(const pose of['wrapped','hoplite','lean'])assert.deepEqual(person(pose,'M','red',5).ops,person(pose,'M','red',5).ops)})

test('nothing runs off: each way of standing stays in the room the pot gives it',()=>{for(const[pose,sex,style]of[['wrapped','M','red'],['staff','M','red'],['lean','M','red'],['walk','F','red'],['peplos','F','red'],['seated','F','red'],['sitting','M','red'],['traveller','M','red'],['hoplite','M','red'],['old','F','black']])for(let i=0;i<12;i++){
 const o=person(pose,sex,style,3+i*53),R=V.reach[pose==='hoplite'&&o.k.arms==='off'?'armed':pose];let a=9,b=-9;for(const q of o.ops)for(const p of q.P){assert.ok(p.every(Number.isFinite),`${pose}: a point is no number`);if(q.k!=='wood'&&q.k!=='metal')a=Math.min(a,p[0]),b=Math.max(b,p[0])}
 assert.ok(a>R[0]-.75&&b<R[1]+.75,`${pose} ${i}: ${a.toFixed(2)} to ${b.toFixed(2)}, room ${R[0]} to ${R[1]}`)}})

/* The peoples of the Americas: a person of the coast is not one of the high plain, nobody is drawn twice, and a face that is kept back has no eye. */
const abroad=(place,year,sex,seed,hidden=false,age=35)=>{const s=L.plan({medium:'vase',place,year,sex,age,seed}).spec,k=V.slipCast(s,s.medium.style,random(hash(seed,80)),hidden),p=new V.Sheet;k.size=k.headZ=1;V.slipPerson(p,k,random(hash(seed,81)));return{k,ops:p.ops}}
test('each people of Peru draws its own person, and never the same twice',()=>{const S={};for(const[id,place,year]of[['moche','Trujillo Peru',400],['wari','Cusco',900],['maya','Tikal',600]]){S[id]=Array.from({length:8},(_,i)=>{const o=abroad(place,year,'MF'[i%2],5+i*41);assert.equal(o.k.way,id);for(const q of o.ops)for(const p of q.P||[]/* the end of a clip has no place */)assert.ok(p.every(Number.isFinite),id);return new Set(o.ops.filter(q=>q.P?.length>2).map(q=>key(q.P)))});
  for(let i=0;i<8;i++)for(let j=0;j<i;j++){const n=[...S[id][i]].filter(q=>S[id][j].has(q)).length;assert.ok(n<.6*Math.min(S[id][i].size,S[id][j].size),`${id}: seeds ${i} and ${j} share ${n} of ${S[id][i].size}`)}}
 assert.equal([...S.moche[0]].filter(q=>S.wari[0].has(q)).length,0)})
test('a face that is kept back shows no eye',()=>{for(const[place,year]of[['Trujillo Peru',400],['Cusco',900],['Tikal',600]])for(const sex of['M','F'])for(let i=0;i<4;i++){const seen=o=>{const[x,y,z]=o.k.at;return o.ops.filter(q=>q.t==='f'&&/^(dot|white|bare)$/.test(q.k)&&q.P.every(p=>p[0]>x-.10*z&&p[0]<x+.42*z&&p[1]>y+.48*z&&p[1]<y+.83*z)).length};assert.ok(seen(abroad(place,year,sex,3+i))>0,place+' open');assert.equal(seen(abroad(place,year,sex,3+i,true)),0,place+' kept back')}})
