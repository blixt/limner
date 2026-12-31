/* BONES UNDER ONE SKIN. The body is one closed net, from the crown to the finger tips; here are the bones inside it and how the skin follows when they turn. Nothing is cut and nothing is joined on: an elbow that bends, a forearm that turns the
   palm over and a wrist that gives way are places of the same skin.

     const man = SI.bones.of(P, own)         P: the points of the coarse net in the pose of the base figure, arms held out, before anybody lets them hang (figure.js: f.long.nude); own: his hand, {C: its coarse points at rest, size, wrist, cage: {l, r}}
     man.l, man.r                            each side: C collar bone, S shoulder, E elbow, W wrist, M knuckle of the middle finger, hand {x, y, z} as in hand.js, and what is worked out from them
     SI.bones.arm(man, side, {S, E, W, hinge, hand:{x, y, z}}) -> pose     where the joints shall be, in the space of P; hinge: about what the elbow bends, asked for when the arm is so straight that S, E and W do not say it
     SI.bones.leg(man, side, {K, A}) -> pose        where knee and ankle go
     SI.bones.skin(man, {l: pose, r: pose, legs: {l, r}}) -> the points of the net like that

   Where the joints lie is told by the skin round them, so it is right for anybody. The upper arm and the forearm are frames: x along the bone, z the axis of the elbow, about which it bends and does nothing else. The forearm turns the palm by its two
   bones crossing each other: that turning is spread from the elbow to the wrist, as is the turning of the upper arm. The hand has two axes of its own. The collar bone follows the shoulder.
   Each point follows up to four bones; then come the corrections: what muscle and fat do when a joint turns (they bulge, fold and slide), learned from scans of posed people. Data: figure.bin, "rig" (tools/build-skeleton.py). */
{
const{add,sub,mul,dot,cross,unit,len,clamp,mix,smooth}=SI
/* turnings are nine numbers, row by row; their columns are the axes */
const M=(a,b)=>{const o=new Array(9);for(let r=0;r<3;r++)for(let c=0;c<3;c++)o[r*3+c]=a[r*3]*b[c]+a[r*3+1]*b[3+c]+a[r*3+2]*b[6+c];return o},T=a=>[a[0],a[3],a[6],a[1],a[4],a[7],a[2],a[5],a[8]],V=(a,v)=>[a[0]*v[0]+a[1]*v[1]+a[2]*v[2],a[3]*v[0]+a[4]*v[1]+a[5]*v[2],a[6]*v[0]+a[7]*v[1]+a[8]*v[2]],axes=(x,y,z)=>[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]],col=(a,c)=>[a[c],a[c+3],a[c+6]]
const Rx=t=>{const c=Math.cos(t),s=Math.sin(t);return[1,0,0,0,c,-s,0,s,c]},Ry=t=>{const c=Math.cos(t),s=Math.sin(t);return[c,0,s,0,1,0,-s,0,c]},Rz=t=>{const c=Math.cos(t),s=Math.sin(t);return[c,-s,0,s,c,0,0,0,1]},ONE=[1,0,0,0,1,0,0,0,1]
/* the shortest turning that takes the direction a to b */
const least=(a,b)=>{const v=cross(a,b),c=dot(a,b),k=1/Math.max(1e-6,1+c),[x,y,z]=v;return[c+x*x*k,x*y*k-z,x*z*k+y,x*y*k+z,c+y*y*k,y*z*k-x,x*z*k-y,y*z*k+x,c+z*z*k]}
/* about x first, then y, then z -> the three angles */
const angles=a=>{const y=Math.asin(clamp(-a[6],-1,1));return[Math.atan2(a[7],a[8]),y,Math.atan2(a[3],a[0])]}
let kit=null
const load=()=>{if(kit)return kit;const{rig,buffer,from,body,vertices}=SI.figure.bones();if(!rig)return kit=null;const at=i=>i<body?i:i-vertices+body,view=(K,o,n)=>{const b=K.BYTES_PER_ELEMENT;return(from+o)%b?new K(buffer.slice(from+o,from+o+n*b)):new K(buffer,from+o,n)}
 const limb=L=>({bones:L.bones,feel:L.feel,n:L.n,l:Uint16Array.from(view(Uint16Array,L.ix,L.n),at),r:Uint16Array.from(view(Uint16Array,L.mx,L.n),at),b:view(Uint8Array,L.b,L.n*4),w:Float32Array.from(view(Uint8Array,L.w,L.n*4),v=>v/255),mend:L.mend.map(m=>({of:m.of,n:m.n,k:m.k,at:view(Uint16Array,m.at,m.n),f:view(Int8Array,m.f,m.k*m.n*3),s:m.s,i:m.i,m:view(Float32Array,m.m,24*m.k),a:view(Float32Array,m.a,24*m.i.length)}))})
 return kit={arm:limb(rig.arm),leg:limb(rig.leg),rest:rig.rest,bind:rig.bind,joints:Object.fromEntries(Object.entries(rig.joints).map(([k,q])=>[k,{l:q.l.map(at),r:q.r.map(at),s:q.s}]))}}
/* The right side is worked out as if it were a left one, seen in a mirror. */
const flip=v=>[-v[0],v[1],v[2]],seen=(v,right)=>right?flip(v):v
const joint=(P,name,right)=>{const q=load().joints[name],ix=right?q.r:q.l,c=[0,0,0];for(let i=0;i<ix.length;i++){const o=ix[i]*3,s=q.s[i];c[0]+=P[o]*s;c[1]+=P[o+1]*s;c[2]+=P[o+2]*s}return seen(c,right)}
/* a bone along x that bends about z */
const bone=(x,z)=>{const y=unit(cross(z,x));return axes(x,y,unit(cross(x,y)))}
const COLLAR=[0,.25,.5,.75,1],BACK=[1,.75,.5,.25,0],FORE=[.2,.4,.6,.8]
/* Every bone the skin follows: its turning and where it begins, from the frames of the few that really turn. u, t: how far upper arm and forearm are turned about themselves. */
const all=({FC,C,FU,S,E,FL,W,FT,FH,u,t})=>[[ONE,[0,0,0]],[FC,C],...COLLAR.map((k,i)=>[M(FU,Rx(-BACK[i]*u)),add(mul(S,1-k),E,k)]),...FORE.map(k=>[M(FL,Rx(k*t)),add(mul(E,1-k),W,k)]),[FT,W],[FH,W]]
/* the frame of a hand, from where wrist and knuckles are */
const palm=at=>{const W=at('wrist'),y=unit(sub(at('middle'),W)),z=unit(cross(sub(at('index'),at('pinky')),y));return axes(unit(cross(y,z)),y,z)}
/* The piece of forearm that was scanned with a hand goes off at a slant, as the wrist was held then. How the middle of its rings moves with y, [x, z] per dm: that slant is taken out, or every wrist would have a kink nobody asked for. */
const slant=own=>{if(own.slant)return own.slant;const C=own.C,B=[];for(const c of own.cage.l.map((_,i)=>i*3)){const y=C[c+1];if(y<-.60||y>.06)continue;const k=Math.floor((y+.60)/.11),b=B[k]??=[9,-9,9,-9,0,0];b[0]=Math.min(b[0],C[c]);b[1]=Math.max(b[1],C[c]);b[2]=Math.min(b[2],C[c+2]);b[3]=Math.max(b[3],C[c+2]);b[4]+=y;b[5]++}
 const Q=B.filter(b=>b&&b[5]>5).map(b=>[b[4]/b[5],(b[0]+b[1])/2,(b[2]+b[3])/2]);if(Q.length<3)return own.slant=[0,0];const m=Q.reduce((a,q)=>a+q[0],0)/Q.length,v=Q.reduce((a,q)=>a+(q[0]-m)**2,0);return own.slant=[1,2].map(e=>Q.reduce((a,q)=>a+(q[0]-m)*q[e],0)/v)}
/* His own hand on the net, in place of the one the base figure has: it lies there as that did, joint on joint, and passes into the arm between a finger's breadth before the wrist and the wrist. */
const handed=(P,own,right,W,F)=>{let ids=own.of;if(!ids){ids=own.of=new Map();own.cage.l.forEach((v,i)=>ids.set(v,i))}const C=own.C,at=n=>{const q=load().joints[n],c=[0,0,0];q.l.forEach((v,i)=>{const o=ids.get(v)*3;for(let e=0;e<3;e++)c[e]+=C[o+e]*q.s[i]});return c},w0=at('wrist'),R=M(F,T(palm(at))),ix=own.cage[right?'r':'l'],k=own.size,sl=slant(own);
 const place=(o,y)=>{const s=thick(own,y),b=y<.10?.5*(y-.10-Math.sqrt((y-.10)**2+.02))+.0707:0/* from the wrist on, gently */,v=V(R,[((C[o]-.02)*s+.02-w0[0]-sl[0]*b)*k,(y-w0[1])*k,(C[o+2]*s-w0[2]-sl[1]*b)*k]);return[v[0]+W[0],v[1]+W[1],v[2]+W[2]]},mir=right?-1:1
 /* the middle of his forearm runs into the middle of the wrist: by what they lie apart, the arm is led there from half way down, or it would have a step before the hand */const off=[0,0,0];let n=0;for(let i=0;i<ix.length;i++){const y=C[i*3+1];if(y<-.60||y>-.20)continue;const h=place(i*3,y),p=ix[i]*3;off[0]+=h[0]-mir*P[p];off[1]+=h[1]-P[p+1];off[2]+=h[2]-P[p+2];n++}
 if(n){const u=col(R,1),d=mul(sub(off,mul(u,dot(off,u))),1/n),K=load().arm,ids=right?K.r:K.l;for(let i=0;i<K.n;i++){const p=ids[i]*3,h=(u[0]*(mir*P[p]-W[0])+u[1]*(P[p+1]-W[1])+u[2]*(P[p+2]-W[2]))/k,s=smooth(-1.9,-.42,h);if(s>0){P[p]+=mir*d[0]*s;P[p+1]+=d[1]*s;P[p+2]+=d[2]*s}}}
 for(let i=0;i<ix.length;i++){const o=i*3,y=C[o+1],w=smooth(-.62,-.08,y);if(w<=0)continue;const v=place(o,y).map((q,e)=>q-W[e]),p=ix[i]*3;P[p]+=((right?-1:1)*(v[0]+W[0])-P[p])*w;P[p+1]+=(v[1]+W[1]-P[p+1])*w;P[p+2]+=(v[2]+W[2]-P[p+2])*w}
 return{R,w0}}
/* how thick a hand begins: as thick as the arm it grows from (hand.js: make) */
const thick=(own,y)=>own.wrist?mix(own.wrist,1,smooth(-.12,.30,y)):1
const side=(P,right,own)=>{const K=load(),at=n=>joint(P,n,right),C=at('clavicle'),S=at('shoulder'),E=at('elbow'),W=at('wrist'),A=at('middle'),F=palm(at),g_=own&&handed(P,own,right,W,F),hand=g_?{x:col(g_.R,0),y:col(g_.R,1),z:col(g_.R,2)}:{x:col(F,0),y:col(F,1),z:col(F,2)}
 const q={C,S,E,W,M:A,hand,/* where the wrist is in the hand's own frame */...(g_?{root:mul(g_.w0,own.size)}:{}),long:len(sub(E,S))+len(sub(W,E))},xU=unit(sub(E,S)),xL=unit(sub(W,E)),axis=unit(cross(xU,xL)),FU=bone(xU,axis),FL=bone(xL,axis),g=K.rest,phi=Math.atan2(len(cross(xU,xL)),dot(xU,xL));q.phi0=phi-g.elbow;q.least=q.phi0-.5
 /* the axes of the collar bone as the model has them, brought to lie along his own */const tilt=M(Rz(g.clavicle[2]),Ry(g.clavicle[1])),F0=M(K.bind.clavicle,tilt),FC=M(least(col(F0,0),unit(sub(S,C))),F0);q.AC=M(FC,T(tilt));
 const turnU=M(Rz(g.uparm[2]),M(Ry(g.uparm[1]),Rx(g.uparm[0])));q.AU=M(M(T(FC),FU),T(turnU));q.PT=K.bind.twist;const wr=M(Rx(g.lowarm),M(Rz(g.wrist[2]),Ry(g.wrist[1]))),FH=M(M(FL,q.PT),wr);q.H0=M(T(FH),axes(hand.x,hand.y,hand.z));
 q.rest=pose(q,{FC,FU,FL,FH,S,E,W})
 /* the pose with every angle nought, from which the skin is reckoned */{const c=q.AC,S0=add(C,V(M(c,T(FC)),sub(S,C))),u=M(c,q.AU),E0=add(S0,V(M(u,T(FU)),sub(E,S))),l=M(u,Rz(q.phi0)),W0=add(E0,V(M(l,T(FL)),sub(W,E))),w=M(l,q.PT);q.bind=all({FC:c,C,FU:u,S:S0,E:E0,FL:l,W:W0,FT:w,FH:w,u:0,t:0})}
 return q}
/* How far the upper arm is turned about itself, which is spread along it. Below the shoulder as the model has it (the third of three angles); above it those angles say nothing any more (straight up is where the first and the third are the same), so there it
   is what is left when the shortest way from rest to there is taken off. Outwards, as shoulders do it: further than half a turn inwards is a turn outwards. */
const about=(a,x)=>{const u=angles(a)[0],k=smooth(-.05,.4,x[1]);if(!k)return u;const w=Math.sqrt(Math.max(0,1+a[0]+a[4]+a[8]))/2;let v=2*Math.atan2((a[7]-a[5])/4,w*w);if(v>1.6)v-=2*Math.PI;let d=u-v;d-=2*Math.PI*Math.round(d/(2*Math.PI));return v+d*(1-k)}
/* The angles in every joint, and from them what the corrections feel. */
const pose=(q,{FC,FU,FL,FH,S,E,W})=>{const lc=M(T(q.AC),FC),lu=M(T(M(FC,q.AU)),FU),xU=col(FU,0),u=about(lu,xU),xL=col(FL,0),phi=Math.atan2(dot(cross(xU,xL),col(FU,2)),dot(xU,xL)),th=phi-q.phi0,m=M(T(M(FL,q.PT)),FH)/* = Rx(t) Rz(z) Ry(y) */,z=Math.asin(clamp(-m[1],-1,1)),t=Math.atan2(m[7],m[4]),y=Math.atan2(m[2],m[0]);
 const feel=[lc,lu,Rz(clamp(th,-.6,2.1)),...BACK.map(k=>Rx(-k*u)),...FORE.map(k=>Rx(k*t)),Rx(t),M(Rz(z),Ry(y))].flatMap(r=>[r[0]-1,r[3],r[6],r[1],r[4]-1,r[7]])
 return{FC,FU,FL,FH,S,E,W,u,t,th,wy:y,wz:z,feel,bones:all({FC,C:q.C,FU,S,E,FL,W,FT:M(M(FL,q.PT),Rx(t)),FH,u,t})}}
const of=(P,own)=>{const K=load();if(!K)return null;if(own)P=P.slice();const man={P,l:side(P,false,own),r:side(P,true,own)};for(const k of'lr')man[k].skin=canon(man,k,K.arm,man[k],52.7);return man}
/* bones -> what they do to a point of the pose without angles: twelve numbers each */
const moves=(now,bind)=>now.map(([F,o],i)=>{const[G,p]=bind[i],R=M(F,T(G)),t=sub(o,V(R,p));return[R[0],R[1],R[2],t[0],R[3],R[4],R[5],t[1],R[6],R[7],R[8],t[2]]})
/* The corrections for what is felt, into D (dm, in the pose without angles). */
const mend=(L,feel,size,D)=>{D.fill(0);const h=new Float32Array(24);for(const m of L.mend){const c=m.i.length,A=m.a,X=m.m,k=m.k;for(let r=0;r<24;r++){let v=0;for(let j=0;j<c;j++)v+=A[r*c+j]*feel[m.i[j]];h[r]=v>0?v:0}for(let j=0;j<k;j++){let v=0;for(let r=0;r<24;r++)v+=h[r]*X[r*k+j];v*=m.s[j]*size;if(Math.abs(v)<1e-7)continue;const at=m.at,f=m.f,n=m.n;for(let i=0,o=j*n*3;i<n;i++,o+=3){const p=at[i]*3;D[p]+=v*f[o];D[p+1]+=v*f[o+1];D[p+2]+=v*f[o+2]}}}return D}
const blend=(L,A,i,B)=>{B.fill(0);for(let k=0;k<4;k++){const w=L.w[i*4+k];if(!w)continue;const a=A[L.b[i*4+k]];for(let e=0;e<12;e++)B[e]+=a[e]*w}}
/* His skin in the pose without angles, less the corrections of the pose he was found in. L: the limb; cm: how long it is in the model. */
const canon=(man,k,L,q,cm)=>{const right=k==='r',ix=right?L.r:L.l,P=man.P,s=q.size=q.long/cm/* dm of his for a cm of the model's */,D=mend(L,q.rest.feel,s,new Float32Array(L.n*3)),A=moves(q.rest.bones,q.bind),B=new Float64Array(12),o=new Float32Array(L.n*3);
 for(let i=0;i<L.n;i++){blend(L,A,i,B);const p=ix[i]*3,x=(right?-P[p]:P[p])-B[3],y=P[p+1]-B[7],z=P[p+2]-B[11],a=B[5]*B[10]-B[6]*B[9],b=B[6]*B[8]-B[4]*B[10],c=B[4]*B[9]-B[5]*B[8],d=1/(B[0]*a+B[1]*b+B[2]*c);o[i*3]=d*(a*x+(B[2]*B[9]-B[1]*B[10])*y+(B[1]*B[6]-B[2]*B[5])*z)-D[i*3];o[i*3+1]=d*(b*x+(B[0]*B[10]-B[2]*B[8])*y+(B[2]*B[4]-B[0]*B[6])*z)-D[i*3+1];o[i*3+2]=d*(c*x+(B[1]*B[8]-B[0]*B[9])*y+(B[0]*B[5]-B[1]*B[4])*z)-D[i*3+2]}return o}
const arm=(man,k,to)=>{const right=k==='r',q=man[k],f=v=>seen(v,right),S=f(to.S),E=f(to.E),W=f(to.W),xU=unit(sub(E,S)),xL=unit(sub(W,E)),n=cross(xU,xL),l=len(n);
 /* about what the elbow bends: across both bones; when they lie in one line, what was asked for */let axis=l>1e-6?mul(n,1/l):null;if(to.hinge){let h=to.hinge;h=right?[h[0],-h[1],-h[2]]/* an axis is no place: in the mirror it goes the other way */:h;h=sub(h,mul(xU,dot(h,xU)));if(len(h)>1e-6){h=unit(h);if(!axis)axis=h;else{if(dot(axis,h)<0&&l<.17)axis=mul(axis,-1);axis=unit(add(mul(h,smooth(.17,.05,l)),axis,smooth(.0,.17,l)+1e-6))}}}axis??=[0,0,1]
 const FU=bone(xU,unit(sub(axis,mul(xU,dot(axis,xU))))),FL=bone(xL,unit(sub(axis,mul(xL,dot(axis,xL))))),FC=M(least(unit(sub(q.S,q.C)),unit(sub(S,q.C))),q.rest.FC),h=to.hand;
 /* the hand: the frame of hand.js is the hand of the left; in the mirror the right one is a left one as well */const FH=h?M(axes(f(h.x),f(h.y),f(h.z)),T(q.H0)):M(M(FL,q.PT),M(Rx(0),ONE));return pose(q,{FC,FU,FL,FH,S,E,W})}
/* to: {l, r: arms, legs: {l, r}}, whatever of it moves */
const skin=(man,to)=>{const K=load(),O=man.P.slice(),B=new Float64Array(12),P=man.P,go=(L,q,now,right)=>{const D=mend(L,now.feel,q.size,new Float32Array(L.n*3)),ix=right?L.r:L.l,c=q.skin,A=moves(now.bones,q.bind);
  for(let i=0;i<L.n;i++){blend(L,A,i,B);const o=i*3,x=c[o]+D[o],y=c[o+1]+D[o+1],z=c[o+2]+D[o+2],p=ix[i]*3,X=B[0]*x+B[1]*y+B[2]*z+B[3];/* near the middle both sides have their say */O[p]+=(right?-X:X)-P[p];O[p+1]+=B[4]*x+B[5]*y+B[6]*z+B[7]-P[p+1];O[p+2]+=B[8]*x+B[9]*y+B[10]*z+B[11]-P[p+2]}}
 for(const k of'lr'){if(to[k])go(K.arm,man[k],to[k],k==='r');if(to.legs?.[k])go(K.leg,legs(man)[k],to.legs[k],k==='r')}return O}
/* LEGS, by the same rule: H the hip, K the knee, A the ankle. The hip turns freely, the knee only bends. The thigh turned about itself is spread along it, as in the upper arm. */
const six=r=>[r[0]-1,r[3],r[6],r[1],r[4]-1,r[7]],legPose=(q,{FU,FL,FF,H,K,A})=>{const lu=M(T(q.B),FU),u=angles(lu)[0];return{FU,FL,FF,H,K,A,u,feel:[lu,M(T(M(FU,q.L0)),FL),...BACK.map(k=>Rx(-k*u)),ONE,ONE,ONE,ONE,M(T(FL),FF)].flatMap(six),bones:legBones({FU,FL,FF,H,K,A,u})}}
const legBones=({FU,FL,FF,H,K,A,u})=>[[ONE,[0,0,0]],...COLLAR.map((k,i)=>[M(FU,Rx(-BACK[i]*u)),add(mul(H,1-k),K,k)]),[FL,K],...FORE.map(k=>[FL,add(mul(K,1-k),A,k)]),[FF,A]]
const legs=man=>man.legs??=(()=>{const{bind:G,leg:L}=load(),out={};for(const k of'lr'){const at=n=>joint(man.P,n,k==='r'),H=at('hip'),K=at('knee'),A=at('ankle'),B=G.upleg,Bl=G.lowleg,L0=M(T(B),Bl),FU=M(least(col(B,0),unit(sub(K,H))),B),F=M(FU,L0),FL=M(least(col(F,0),unit(sub(A,K))),F),q=out[k]={H,K,A,B,L0,long:len(sub(K,H))+len(sub(A,K))};q.rest=legPose(q,{FU,FL,FF:FL,H,K,A});
  const K0=add(H,V(M(B,T(FU)),sub(K,H))),A0=add(K0,V(M(Bl,T(FL)),sub(A,K)));q.bind=legBones({FU:B,FL:Bl,FF:Bl,H,K:K0,A:A0,u:0});q.skin=canon(man,k,L,q,84.04)}return out})()
/* K: towards where the knee goes, A: towards where the ankle goes from there, both in the space of P; the bones keep their length */
const leg=(man,k,{K:toK,A:toA,H:toH})=>{const right=k==='r',q=legs(man)[k],H=toH?seen(toH,right):q.H,xU=unit(sub(seen(toK,right),H)),K=add(H,xU,len(sub(q.K,q.H))),xL=unit(sub(seen(toA,right),seen(toK,right))),A=add(K,xL,len(sub(q.A,q.K))),n=cross(xU,xL),l=len(n);let z=col(q.rest.FU,2);z=unit(sub(z,mul(xU,dot(z,xU))));if(l>1e-4)z=unit(add(mul(z,smooth(.35,.1,l)),mul(n,1/l),smooth(.1,.35,l)+1e-6));const FL=bone(xL,z);return legPose(q,{FU:bone(xU,z),FL,FF:FL,H,K,A})}
const turnBy=(v,k,a)=>{const c=Math.cos(a),n=Math.sin(a),d=dot(k,v)*(1-c),x=cross(k,v);return[v[0]*c+x[0]*n+k[0]*d,v[1]*c+x[1]*n+k[1]*d,v[2]*c+x[2]*n+k[2]*d]}
/* An arm that does nothing but hang or bend: S the shoulder, u where the upper arm points, f where the forearm would point if it went straight on, hinge about what the elbow bends. The forearm stands off by the carrying angle, less and less as
   the elbow bends (11 degrees in men, 15 in women, loosely hanging with the palm to the thigh about two thirds of it), and an arm at rest is never quite straight. */
/* Where a shoulder is when the joint of the clothes has moved by d. A woman's hang a little nearer to the ribs than the bones by themselves have it: that way she is as broad over the shoulders as women are (ANSUR II, figure-body.js). */
const seat=(man,k,d,her=0)=>{const S=man[k].S,s=k==='r'?-1:1;return[(S[0]-.075*her)*s+d[0],S[1]+d[1],S[2]+d[2]]}
/* Where the shoulder goes when the upper arm points along u: up to 30 degrees from the side it stays, from there collar bone and shoulder blade go along (of three degrees of raising the blade makes one, McClure 2001), which takes the joint up; it goes a
   little forward with an arm that is held out in front, and back with one that is raised or held behind. */
const shoulder=(man,k,u)=>{const right=k==='r',q=man[k],v=unit(seen(u,right)),up=Math.acos(clamp(-v[1],-1,1)),rise=.24*Math.max(0,up-.52),side=Math.sin(up),forth=.22*Math.max(0,v[2])*side-.16*Math.max(0,-v[2])*side-.18*smooth(1.6,2.9,up),r=sub(q.S,q.C),c=Math.cos(rise),n=Math.sin(rise),w=[r[0]*c-r[1]*n,r[0]*n+r[1]*c,r[2]],d=Math.cos(forth),e=Math.sin(forth);
 return seen(add(q.C,[w[0]*d-w[2]*e,w[1],w[2]*d+w[0]*e]),right)}
/* About what an elbow bends of itself when the upper arm points along u: a hanging arm bends forward and a little inwards, one held out to the side forward and up, one held out in front up and inwards, a raised one behind the head. Whoever turns the arm
   about itself starts from here. */
const EASY=[[[0,-1,0],[-.9,0,-.43]],[[0,0,1],[-.87,-.5,0]],[[1,0,0],[0,-.9,.4]],[[0,1,0],[-.65,0,.75]],[[0,0,-1],[-1,0,-.2]],[[-1,0,0],[0,-1,-.3]]]
const hinge=(k,u,turn=0)=>{const s=k==='r'?-1:1,v=[u[0]*s,u[1],u[2]];let h=[0,0,0];for(const[to,ax]of EASY)h=add(h,ax,Math.max(0,dot(v,to)));h=unit(sub(h,mul(v,dot(h,v))));if(turn)h=turnBy(h,v,turn);return[h[0],h[1]*s,h[2]*s]}
const natural=(man,k,{S,u,f=u,hinge,her=0,flex=.13})=>{const q=man[k],a=len(sub(q.E,q.S)),b=len(sub(q.W,q.E)),h=unit(sub(hinge,mul(u,dot(hinge,u)))),n=cross(h,u),bend=Math.acos(clamp(dot(u,f),-1,1)),by=mix(.125,.175,her)*(1-bend/2.3);f=turnBy(f,h,flex*smooth(.35,0,bend));f=turnBy(f,n,(k==='r'?-1:1)*by);const E=add(S,u,a);return{S,E,W:add(E,f,b),hinge:h,f}}
/* The same arm with the wrist at W: both bones keep their length, the elbow points as far as it can towards E. */
const reach=(man,k,{S,E,W,hinge})=>{const q=man[k],a=len(sub(q.E,q.S)),b=len(sub(q.W,q.E)),v=sub(W,S),D=len(v)||1e-6,u=mul(v,1/D);let p=sub(E,S);p=sub(p,mul(u,dot(p,u)));/* nearly straight: the elbow is behind, where the hinge has it */const n=cross(u,hinge);p=add(p,sub(n,mul(u,dot(n,u))),.10*smooth(.5,.1,len(p)));p=unit(p);const c=clamp((a*a+D*D-b*b)/(2*a*D),-1,1),e=D>=(a+b)*.9995?D*a/(a+b):a*c;return{S,E:add(add(S,u,e),p,D>=(a+b)*.9995?0:a*Math.sqrt(1-c*c)),W,hinge}}
/* What a place beside the skin does when a limb goes from one pose to another: i a point of it (0 .. kit.arm.n, or kit.leg.n), v = [x, y, z] -> where it goes. A ring on the wrist goes with the skin under it, a cloth about the hips as well. */
const carry=(man,k,from,to,what='arm')=>{const L=load()[what],q=what==='leg'?legs(man)[k]:man[k],A0=moves(from.bones,q.bind),A1=moves(to.bones,q.bind),D0=mend(L,from.feel,q.size,new Float32Array(L.n*3)),D1=mend(L,to.feel,q.size,new Float32Array(L.n*3)),B=new Float64Array(12),C=new Float64Array(12),s=k==='r'?-1:1;
 return(i,v)=>{blend(L,A0,i,B);blend(L,A1,i,C);const x=v[0]*s-B[3],y=v[1]-B[7],z=v[2]-B[11],a=B[5]*B[10]-B[6]*B[9],b=B[6]*B[8]-B[4]*B[10],c=B[4]*B[9]-B[5]*B[8],d=1/(B[0]*a+B[1]*b+B[2]*c),o=i*3,X=d*(a*x+(B[2]*B[9]-B[1]*B[10])*y+(B[1]*B[6]-B[2]*B[5])*z)+D1[o]-D0[o],Y=d*(b*x+(B[0]*B[10]-B[2]*B[8])*y+(B[2]*B[4]-B[0]*B[6])*z)+D1[o+1]-D0[o+1],Z=d*(c*x+(B[1]*B[8]-B[0]*B[9])*y+(B[0]*B[5]-B[1]*B[4])*z)+D1[o+2]-D0[o+2];return[s*(C[0]*X+C[1]*Y+C[2]*Z+C[3]),C[4]*X+C[5]*Y+C[6]*Z+C[7],C[8]*X+C[9]*Y+C[10]*Z+C[11]]}}
SI.bones={of,arm,shoulder,hinge,legs,leg,skin,joint,thick,seat,natural,reach,carry,/* a line across which an elbow bends that hangs at rest: the hollow of it looks a little inwards */axis:k=>[-Math.cos(.45),0,k==='r'?Math.sin(.45):-Math.sin(.45)],get kit(){return load()}}
}
