/* MOVEMENTS. A pose that goes on in time: each gives the pose (stance.js) at a moment t, 0 .. 1 for one round, and begins again where it ended.

     SI.moves.walk(t, {stride 1, swing 1, bounce})      two steps; hip, knee and ankle bend as they do in healthy people who walk at their own pace (degrees at every part of a step; rounded from the usual tables of gait laboratories)
     SI.moves.run(t, o), SI.moves.wave(t, {side: 'r'}), SI.moves.breathe(t)
     SI.moves.stand(), SI.moves.sit(t, {seat})          at rest
     SI.moves.mix(a, b, k)      a pose between two poses, for the way from one to the other

   They are only starting points: whatever they give may be changed before it is asked for. */
{const{mix,clamp}=SI,RAD=Math.PI/180
/* a round line through [part of the round, value] */
const line=P=>t=>{t=((t%1)+1)%1;const n=P.length;let i=P.findIndex(q=>q[0]>t);if(i<0)i=n;const g=k=>{const q=P[((k%n)+n)%n];return[q[0]+Math.floor(k/n),q[1]]},[p0,p1,p2,p3]=[g(i-2),g(i-1),g(i),g(i+1)],w=(t-p1[0])/(p2[0]-p1[0]),m1=(p2[1]-p0[1])/(p2[0]-p0[0])*(p2[0]-p1[0]),m2=(p3[1]-p1[1])/(p3[0]-p1[0])*(p2[0]-p1[0]),w2=w*w,w3=w2*w;return(2*w3-3*w2+1)*p1[1]+(w3-2*w2+w)*m1+(-2*w3+3*w2)*p2[1]+(w3-w2)*m2}
/* 0: this heel touches the ground. hip: thigh forward; knee: bent; ankle: toes drawn up */
const WALK={hip:line([[0,27],[.12,22],[.30,7],[.50,-11],[.62,-3],[.73,16],[.86,29],[.95,28]]),knee:line([[0,4],[.13,17],[.38,4],[.50,12],[.62,40],[.72,60],[.86,28],[.96,3]]),ankle:line([[0,0],[.07,-6],[.30,5],[.46,10],[.62,-17],[.76,-2],[.88,2]])}
const RUN={hip:line([[0,32],[.15,20],[.35,-12],[.45,-10],[.62,22],[.78,48],[.92,40]]),knee:line([[0,14],[.14,40],[.34,14],[.50,60],[.66,105],[.82,70],[.95,18]]),ankle:line([[0,6],[.15,20],[.36,-24],[.52,-14],[.75,2]])}
const leg=(C,t,k,out)=>{const h=C.hip(t)*k*RAD;return{u:[out,-Math.cos(h),Math.sin(h)],bend:Math.max(0,C.knee(t))*mix(.6,1,k),foot:C.ankle(t)}}
/* the arm swings against the leg of its side */const arm=(t,by,at,bend,more)=>{const a=(at-by*Math.cos(t*Math.PI*2))*RAD;return{u:[.13,-Math.cos(a),Math.sin(a)],bend:bend+more*(.5-.5*Math.cos(t*Math.PI*2)),roll:0}}
const gait=(C,t,o,K)=>{const s=o.stride??1,w=o.swing??1,c=Math.cos(t*Math.PI*2),l=Math.sin(t*Math.PI*2);return{legs:{l:leg(C,t,s,K.out),r:leg(C,t+.5,s,K.out)},l:arm(t,K.arm*w,K.at,K.bend,K.more),r:arm(t+.5,K.arm*w,K.at,K.bend,K.more),low:[K.lean,2*l,5*c*s],high:[K.lean,-2*l,-8*c*s],neck:[-K.lean,0,1.5*c],head:[-K.lean*.6,0,1.5*c],ground:!K.flies||undefined}}
const between=(a,b,k)=>{if(a==null||b==null)return k<.5?a??b:b??a;if(typeof a==='number'&&typeof b==='number')return mix(a,b,k);if(Array.isArray(a))return a.map((v,i)=>between(v,b[i],k));if(typeof a==='object'){const o={};for(const q of new Set([...Object.keys(a),...Object.keys(b)]))o[q]=between(a[q],b[q],k);return o}return k<.5?a:b}
SI.moves={line,mix:between,
 walk:(t,o={})=>gait(WALK,t,o,{out:.035,arm:21,at:4,bend:12,more:16,lean:2}),
 run:(t,o={})=>gait(RUN,t,o,{out:.03,arm:34,at:-4,bend:78,more:14,lean:7,flies:false}),
 wave:(t,{side='r'}={})=>{const s=Math.sin(t*Math.PI*4);return{[side]:{u:[.75,-.05,.45],bend:112+8*s,roll:-1.15+.32*s,hand:{curl:[[4,6,3],[5,7,4],[6,9,5],[8,11,6]],spread:[9,2,-5,-12],thumb:[38,20,0,6,4]}},[side==='r'?'l':'r']:{u:[.13,-1,.04],bend:14},legs:{l:{u:[.05,-1,.02],bend:3,foot:'flat'},r:{u:[.07,-1,0],bend:3,foot:'flat'}},high:[-1,side==='r'?3:-3,0],head:[2,side==='r'?-6:6,0],ground:true}},
 stand:()=>SI.moves.breathe(0),
 sit:(t,{seat=true,knees='apart'/* or 'together', as one sits in a skirt: stance.js asks for it by what is worn */}={})=>({low:[8,0,12],high:[10-.8*Math.sin(t*Math.PI*2),0,8],head:[-10,0,-14],legs:knees==='together'?{l:{u:[-.10,-.08,1],bend:86,foot:'flat'},r:{u:[-.08,-.08,1],bend:84,foot:'flat'}}:{l:{u:[.12,-.10,1],bend:88,foot:'flat'},r:{u:[.16,-.10,1],bend:84,foot:'flat'}},l:{u:[.25,-1,.45],bend:55},r:{u:[.2,-1,.5],bend:62},ground:true,seat}),
 breathe:t=>{const s=.5-.5*Math.cos(t*Math.PI*2);return{l:{u:[.12+.01*s,-1,.03],bend:13},r:{u:[.12+.01*s,-1,.03],bend:13},legs:{l:{u:[.05,-1,0],bend:2,foot:'flat'},r:{u:[.06,-1,0],bend:2,foot:'flat'}},high:[-1.2*s,0,0],head:[.8*s,0,0],ground:true}}}}
