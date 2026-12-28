/* Figures by which a person is known: dragons of the courts of China and Korea, lilies of France, roundels, sprigs, the marks of an office. Each is drawn here once, as a list of plain shapes, and everybody
   uses the same drawing: the embroiderer (wear-patterns-placed.js lays it on a finished garment), the weaver (fabric-world-3.js repeats it), and the workshops that draw flat or carve (they fill the same outlines with their paints).
     SI.motif(name, {seed, ...}) -> {name, w, h, shapes, slots}
   A shape is {P: [[x, y], ...], c: slot, z: how high the thread stands 0..1, fine?} for a closed form, with w (a width) for a line, and dash for a row of pearls. x to the right, y down, 0,0 in the middle; the figure is about 100 wide. Shapes lie one over the other
   in their order. fine: what a small picture leaves out. slots: the usual colour of every slot ({body: '#..', ...}); who uses the figure may give others.
     SI.motif.paint(g, figure, colours, {slim}) fills it on a canvas (transform and scale are the caller's); SI.motif.names, SI.motif.add(name, usual colours, (pen, options) => ..., {w, h}).
   Nothing here copies one owned, sacred or signed work: each figure is composed after many of its kind. */
{
const{clamp,mix,smooth,random}=SI,TAU=Math.PI*2,hyp=Math.hypot
// A smooth way through places (Catmull-Rom).
const way=(P,closed=false,n=6)=>{const N=P.length,at=i=>closed?P[(i+N)%N]:P[clamp(i,0,N-1)],out=[];for(let i=0;i<(closed?N:N-1);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;out.push([0,1].map(e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t2+(3*b[e]-a[e]-3*c[e]+d[e])*t3)))}}if(!closed)out.push(P[N-1].slice(0,2));return out}
// The same line with n equal steps; and what stands across it.
const even=(P,n)=>{const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=S[S.length-1],out=[];let i=0;for(let k=0;k<=n;k++){const s=L*k/n;while(i<P.length-2&&S[i+1]<s)i++;const t=clamp((s-S[i])/((S[i+1]-S[i])||1));out.push([mix(P[i][0],P[i+1][0],t),mix(P[i][1],P[i+1][1],t)])}out.L=L;return out}
const across=P=>P.map((_,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=hyp(x,y)||1;return[-y/l,x/l]})
const pen=()=>{const L=[];let M=[1,0,0,1,0,0],fine=false,up=.5;const T=([x,y])=>[M[0]*x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5]],size=()=>Math.sqrt(Math.abs(M[0]*M[3]-M[1]*M[2]))
 const p={shapes:L,
  fill(P,c,z){L.push({P:P.map(T),c,z:z??up,...(fine?{fine}:{})});return p},
  line(P,w,c,z){L.push({P:P.map(T),w:w*size(),c,z:z??up,...(fine?{fine}:{})});return p},
  /* a row of pearls or beads w across, one every `step` */
  row(P,w,step,c,z){L.push({P:P.map(T),w:w*size(),dash:[.001,step*size()],c,z:z??up,...(fine?{fine}:{})});return p},
  /* a brush stroke: w(t) its width from one end to the other, or [at the root, in the belly, at the tip]. ribbon gives only its outline */
  stroke(P,w,c,z,n=0){return p.fill(p.ribbon(P,w,n),c,z)},
  ribbon(P,w,n=0){const W=typeof w==='function'?w:t=>t<.4?mix(w[0],w[1],t/.4):mix(w[1],w[2],Math.pow((t-.4)/.6,1.3)),Q=even(way(P,false,5),n||Math.max(5,P.length*4)),N=across(Q),A=[],B=[];Q.forEach(([x,y],i)=>{const h=W(i/(Q.length-1))/2;A.push([x+N[i][0]*h,y+N[i][1]*h]);B.push([x-N[i][0]*h,y-N[i][1]*h])});return[...A,...B.reverse()]},
  soft(P,c,z,n=5){return p.fill(way(P,true,n),c,z)},
  dot(x,y,r,c,z,k=1,q=0){const n=Math.max(8,Math.min(72,Math.round(9+r*size()*1.7))),P=[];for(let i=0;i<n;i++){const a=i/n*TAU,X=Math.cos(a)*r,Y=Math.sin(a)*r*k;P.push([x+X*Math.cos(q)-Y*Math.sin(q),y+X*Math.sin(q)+Y*Math.cos(q)])}return p.fill(P,c,z)},
  ring(x,y,r,w,c,z){const n=Math.round(20+r),P=[];for(let i=0;i<=n;i++){const a=i/n*TAU;P.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}return p.line(P,w,c,z)},
  box(x,y,w,h,c,z){return p.fill([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,z)},
  leaf(x,y,l,q,w,c,z,bend=0){const C=Math.cos(q),S=Math.sin(q),n=7,A=[],B=[];for(let i=0;i<=n;i++){const t=i/n,h=w*Math.pow(Math.sin(Math.PI*Math.pow(t,.8)),.9),m=bend*l*Math.sin(Math.PI*t*.5)*t;A.push([t*l,m-h]);B.push([t*l,m+h])}return p.fill([...A,...B.reverse()].map(([a,b])=>[x+a*C-b*S,y+a*S+b*C]),c,z)},
  /* winds inwards from r; dir 1 clockwise on the page */
  curl(x,y,r,dir,q,turns,w,c,z,end=.14){const n=Math.ceil(turns*16),P=[];for(let i=0;i<=n;i++){const t=i/n,R=r*(1-(1-end)*t),a=q+dir*t*turns*TAU;P.push([x+Math.cos(a)*R,y+Math.sin(a)*R])}return p.line(P,w,c,z)},
  at(x,y,q,k,fn){const was=M,C=Math.cos(q),S=Math.sin(q),kx=Array.isArray(k)?k[0]:k,ky=Array.isArray(k)?k[1]:k,m=[C*kx,S*kx,-S*ky,C*ky,x,y];M=[was[0]*m[0]+was[2]*m[1],was[1]*m[0]+was[3]*m[1],was[0]*m[2]+was[2]*m[3],was[1]*m[2]+was[3]*m[3],was[0]*x+was[2]*y+was[4],was[1]*x+was[3]*y+was[5]];fn(p);M=was;return p},
  both(fn){p.at(0,0,0,1,fn);p.at(0,0,0,[-1,1],fn);return p},spin(n,fn,q=0){for(let i=0;i<n;i++)p.at(0,0,q+i/n*TAU,1,()=>fn(p,i));return p},
  fine(fn){const was=fine;fine=true;fn(p);fine=was;return p},high(z,fn){const was=up;up=z;fn(p);up=was;return p}};return p}

const shelf=new Map(),made=new Map()
/* The colours of a figure, with those the caller gives (col). A slot may follow another one: 'a>.42' is a, 42 parts of a hundred paler towards the slot rim. */
const part=(c,i)=>parseInt(c.slice(1+i*2,3+i*2),16),dye=(slots,col)=>{const C={...slots,...col};for(const k in C){const m=/^(\w+)>([\d.]+)$/.exec(C[k]||'');if(!m)continue;const a=C[m[1]],b=/^#\w{6}$/.test(C.rim)?C.rim:'#f3eee2';C[k]=/^#\w{6}$/.test(a)?'#'+[0,1,2].map(i=>Math.round(mix(part(a,i),part(b,i),+m[2])).toString(16).padStart(2,'0')).join(''):a}return C}
const motif=SI.motif=(name,o={})=>{const d=shelf.get(name);if(!d)return null;const key=name+JSON.stringify(o);let m=made.get(key);if(!m){const p=pen();d.draw(p,o);m={name,w:d.w||100,h:d.h||100,slots:dye(d.slots),mixed:d.slots,shapes:p.shapes};made.set(key,m);if(made.size>60)made.delete(made.keys().next().value)}return m}
/* The smallest circle that a figure fills: {x, y, r}. For beasts in rounds, which fill theirs. */
motif.round=m=>m.round||(m.round=(()=>{const L=m.shapes.flatMap(s=>s.P);let x=0,y=0,r=1;for(let i=1;i<60;i++){let b=L[0],d=0;for(const q of L){const e=(q[0]-x)**2+(q[1]-y)**2;if(e>d){d=e;b=q}}r=Math.sqrt(d);x+=(b[0]-x)/(i+1);y+=(b[1]-y)/(i+1)}for(const q of L)r=Math.max(r,Math.hypot(q[0]-x,q[1]-y));return{x,y,r}})());
motif.add=(name,slots,draw,box={})=>shelf.set(name,{slots,draw,...box});Object.assign(motif,{pen,way,even,across})
Object.defineProperty(motif,'names',{get:()=>[...shelf.keys()]});motif.slots=name=>shelf.has(name)?dye(shelf.get(name).slots):undefined;motif.dye=(m,col)=>dye(m.mixed||m.slots,col)
const css=c=>typeof c==='number'?'rgb('+[c,c,c].map(v=>Math.round(clamp(v)*255)).join()+')':c
motif.paint=(g,m,C={},{slim=false,height=false}={})=>{C=motif.dye(m,C);g.lineCap=g.lineJoin='round';for(const s of m.shapes){if(slim&&s.fine)continue;const c=height?css(.25+.7*s.z):C[s.c];if(!c||c==='none')continue;g.beginPath();s.P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(s.w){g.strokeStyle=c;g.lineWidth=s.w;if(s.dash)g.setLineDash(s.dash);g.stroke();if(s.dash)g.setLineDash([])}else{g.closePath();g.fillStyle=c;g.fill()}}}

/* A flame or a lock: it leaves its root and curls over at the tip. */
const lock=(p,x,y,l,q,w,c,z=.55,bend=.55)=>p.stroke([[x,y],[x+Math.cos(q)*l*.36,y+Math.sin(q)*l*.36],[x+Math.cos(q+bend*.45)*l*.72,y+Math.sin(q+bend*.45)*l*.72],[x+Math.cos(q+bend)*l,y+Math.sin(q+bend)*l]],[w*.55,w,.12],c,z)
/* tongues of fire on a common root, the middle one longest */
motif.lock=lock
const flames=(p,x,y,s,q,n=3,c='red')=>{n=Math.max(3,n);p.stroke([[x-Math.cos(q)*s*.75,y-Math.sin(q)*s*.75],[x-Math.cos(q-.7)*s*.3,y-Math.sin(q-.7)*s*.3],[x,y],[x+Math.cos(q)*s*.2,y+Math.sin(q)*s*.2]],[.3,s*.17,s*.24],c,.58);for(let i=0;i<n;i++){const u=(i-(n-1)/2);lock(p,x+Math.cos(q+1.57)*u*s*.24,y+Math.sin(q+1.57)*u*s*.24,s*(1-.2*Math.abs(u)),q+u*.32,s*.20,c,.6,(u<0?-1:1)*.7)}}
/* The dragons themselves, clouds, fire and the sea along a yoke: motifs-dragon.js. */
const CLOUDS={cloud:'#3f6f9e',cloud2:'#4f8a68',cloud3:'#b4553f',rim:'#efe6cc'}
const little=(p,x,y,s,c,q=0)=>p.at(x,y,q,s,()=>{p.stroke([[-3,3],[-9,5],[-15,2]],[3.4,2.6,.4],'rim',.4);for(const[a,b,r]of[[0,-3,4.3],[-4.6,1,3.9],[4.6,1,3.9]])p.dot(a,b,r,'rim',.5);for(const[a,b,r]of[[0,-3,3.3],[-4.6,1,2.9],[4.6,1,2.9],[0,1.5,3]])p.dot(a,b,r,c,.55);p.curl(-4.2,1.2,2,1,-1.2,1,.7,'rim',.8);p.curl(4.2,1.2,2,-1,4.3,1,.7,'rim',.8)})
// A bat with a cloud's curls in its wings, seen from above, as they fly between the clouds of a Qing robe.
motif.add('bat',{a:'#b5382f',rim:'#efdfc6',b:'#d8806c'},p=>{p.both(()=>{p.soft([[2,-4],[14,-20],[30,-19],[46,-6],[48,8],[40,2],[34,10],[27,4],[19,14],[12,6],[4,12]],'rim',.5);p.soft([[2.5,-2.8],[14.5,-18],[29.4,-17.2],[44,-5],[46,4],[39.6,-.8],[34,7],[27,1.4],[19,11],[12,3.6],[4,9.6]],'a',.62);p.curl(20,-7,6.4,1,.4,1.3,1.5,'b',.8);for(const[a,b,c,d]of[[29,-14,34,4],[36,-9,42,-1],[24,-2,20,8]])p.line([[a,b],[c,d]],1.1,'b',.7)});p.soft([[0,-9],[5,-3],[4.4,8],[0,17],[-4.4,8],[-5,-3]],'a',.8);p.both(()=>{p.stroke([[2,-7],[4,-12],[3,-15]],[2,1.6,.4],'a',.8);p.dot(1.9,-5.4,.9,'rim',.9)})},{w:98,h:44})
/* Sea and rocks along the hem of a dragon robe. The upper edge: rocks of three teeth and breaking waves with foam; below it "standing water": slanting stripes in shades of five colours. {w: width of one repeat in cm-like units, water: how deep the stripes go} */
const SEA={s1:'#23376b',s2:'#3f6596',s3:'#7ea3bf',s4:'#cfdcd8',g1:'#2f6a55',g2:'#6ea282',r1:'#a53a30',r2:'#d28a70',y1:'#c69a45',y2:'#ead59a',foam:'#f0ece0',rock:'#355e8a',ink:'#1f2745'}
const rocks=(p,x,y,s)=>p.at(x,y,0,s,()=>{for(const[dx,h,w]of[[-13,24,8],[13,24,8],[0,38,9.5]]){for(let k=0;k<5;k++){const t=1-k*.19,c=['foam','s1','s2','s3','y2'][k];p.soft([[dx-w*t,4],[dx-w*t*.96,-h*t*.55],[dx-w*.55*t,-h*t*.86],[dx,-h*t],[dx+w*.55*t,-h*t*.86],[dx+w*t*.96,-h*t*.55],[dx+w*t,4]],c,.55+k*.06,3)}}})
const wave=(p,x,y,s,f=1)=>p.at(x,y,0,[s*f,s],()=>{p.soft([[-16,8],[-13,-3],[-4,-10],[6,-9],[10,-3],[6,1],[3,-3],[-2,-1],[-1,6],[6,9]],'foam',.6);p.soft([[-13.4,8],[-11,-1.6],[-3.4,-7.4],[4.6,-6.6],[7.4,-3],[5.6,-1.6],[1.6,-5],[-4.6,-1.6],[-4.2,6],[2,9]],'s2',.68);p.line(way([[-9,7],[-8,0],[-2.6,-5],[3,-5]],false,3),1,'s4',.8);p.curl(5.6,-1.4,3.4,1,-1.8,1.2,1.2,'foam',.9);for(const[a,b,r]of[[12,-9,1.4],[15,-5,1.1],[9,-13,1.1],[4,-14,.9]])p.dot(a,b,r,'foam',.9)})
motif.add('sea',SEA,(p,o)=>{const W=100,H=o.h||60,top=-H/2+24,five=[['s1','s2','s3','s4'],['g1','g2','s4','foam'],['r1','r2','y2','foam'],['y1','y2','foam','s4']];/* the standing water: bands that swing once and run down, sixteen shades to a repeat */
 const bent=(x,y)=>x+7*Math.sin((y-top)/(H/2-top)*Math.PI*1.3)-(y-top)*.62;let i=0;for(let x=-W;x<W*1.6;x+=6.25,i++){const c=five[((i>>2)%4+4)%4][i%4],P=[],Q=[];for(let k=0;k<=8;k++){const y=mix(top,H/2+1,k/8);P.push([bent(x,y),y]);Q.push([bent(x+6.4,y),y])}p.fill([...P,...Q.reverse()],c,.5+(i%4)*.05);p.fine(()=>p.line(P,.5,'foam',.6))}
 for(const y of[top+4,top-3])for(let k=-5;k<=5;k++){const x=k*10+(y<top?5:0);for(const[r,c]of[[7.4,'foam'],[6.3,'s1'],[4.9,'s3'],[3.5,'foam'],[2.4,'s2']])p.fill(way([[x-r,y+3],[x-r*.8,y-r*.55],[x,y-r],[x+r*.8,y-r*.55],[x+r,y+3]],false,3),c,.6)}
 for(const e of[-1,0,1]){rocks(p,e*W,top+6,.92);wave(p,e*W-26,top-3,.95,1);wave(p,e*W+26,top-3,.95,-1);wave(p,e*W+50,top-1,.72,1)}},{w:100,h:60,tiles:true})
// The strip of combed waves under a collar: hundreds of short spray lines in white and green over a blue foot.
motif.add('wave_comb',SEA,p=>{p.box(-50,2,100,4,'s1',.45);for(let i=-9;i<9;i++){const x=i*5.55+2.8;for(const[r,c]of[[3.2,'s2'],[2.2,'s4'],[1.2,'g2']])p.fill(way([[x-r,4],[x-r*.8,2-r*.4],[x,1.8-r],[x+r*.8,2-r*.4],[x+r,4]],false,3),c,.6);for(let k=0;k<4;k++)p.stroke([[x+k*.9-1.4,1],[x+k*1.2-2.2,-2.4],[x+k*1.6-1.2,-5.4]],[.9,.7,.2],k%2?'foam':'g2',.7)}},{w:100,h:12,tiles:true})
/* ------------------------------------------------------------------ the pheasant, looking right: body, wing in rows, long barred tail */
motif.add('pheasant',{body:'#8c2f2a',wing:'#2f5f8a',wing2:'#5a9270',wing3:'#e2c98a',rim:'#ead9b0',tail:'#a9672f',ink:'#2a1c1c',beak:'#d8a544',leg:'#c98f3c'},p=>{for(const[dy,l]of[[0,46],[2.6,40],[-2.4,37]]){p.stroke([[-8,-4+dy*.5],[-24,-6+dy],[-8-l,-4+dy*2.2]],[2.6,2.9,.6],'rim',.5);p.stroke([[-8,-4+dy*.5],[-24,-6+dy],[-7-l,-4+dy*2.2]],[1.8,2.0,.3],'tail',.6);p.fine(()=>{for(let k=1;k<11;k++)p.line([[-10-k*l*.082,-7.2+dy*(.9+k*.11)],[-10.6-k*l*.082,-3.6+dy*(.9+k*.11)]],.6,'ink',.7)})}
 for(const x of[4,10])p.line([[x,10],[x-1,19],[x+4,20]],1.1,'leg',.7);p.soft([[-14,-7],[0,-7],[12,-14],[20,-24],[27,-26],[31,-22],[28,-15],[25,-3],[17,9],[4,13],[-8,7]],'rim',.55);p.soft([[-12.6,-5.8],[0,-5.6],[12.8,-12.8],[21,-23],[27,-24.6],[29.6,-21.8],[26.8,-15],[23.8,-3],[16.4,7.8],[4,11.6],[-7.2,6]],'body',.66);p.soft([[19,-20],[26,-24.6],[29.6,-21.8],[27,-14],[21,-13]],'wing2',.7);p.soft([[24,-24],[30,-24],[31.6,-21],[27,-18.6]],'body',.8);p.fill([[31,-23],[38,-21],[31,-19.6]],'beak',.9);p.dot(28.4,-22,1.05,'rim',.9);p.dot(28.6,-22,.55,'ink',.9);for(let i=0;i<3;i++)lock(p,25,-26,9-i*2,3.5+i*.28,1.2,'beak',.8,.5)
 // the wing: three rows of feathers
 for(const[n,y,l,c]of[[8,-8,20,'wing'],[7,-6,14,'wing2'],[6,-4,8.5,'wing3']])for(let i=0;i<n;i++){const x=14-i*2.5-(20-l)*.1,yy=y+i*1.25+(20-l)*.12;p.leaf(x,yy,l,2.72-i*.03,1.9,'rim',.72);p.leaf(x-.3,yy,l*.93,2.72-i*.03,1.35,c,.8)}},{w:92,h:52})
/* ------------------------------------------------------------------ the marks on the emperor's own robe, each about 100 across. Never with writing. */
const S5={red:'#a8322c',gold:'#cda24a',green:'#3f7a58',blue:'#2f4f86',white:'#f0eadc',ink:'#24201f',brown:'#6e4a2a',rim:'#f0eadc'},sign=(name,fn)=>motif.add('sign_'+name,S5,fn)
sign('sun',p=>{p.dot(0,0,47,'gold',.5);p.dot(0,0,43,'red',.6);p.at(0,2,0,.8,()=>{p.soft([[-16,-4],[-4,-10],[8,-22],[17,-20],[15,-8],[8,6],[-6,12],[-18,8]],'ink',.7);for(let i=0;i<4;i++)p.leaf(-8,0,26-i*2,2.7+i*.22,4,'ink',.7);for(const x of[-6,1,8])p.line([[x,8],[x-2,22],[x+3,24]],2,'gold',.8);p.fill([[17,-19],[25,-16],[16,-13]],'gold',.8)});for(const[x,y]of[[-24,28],[22,28],[-26,-24]])little(p,x,y,1.3,'blue')})
sign('moon',p=>{p.dot(0,0,47,'gold',.5);p.dot(0,0,43,'white',.6);p.soft([[-16,16],[-18,0],[-6,-8],[2,-10],[6,-18],[13,-16],[14,-7],[8,0],[10,16]],'blue',.7);for(const x of[5,10])p.leaf(x,-15,20,-1.9+x*.05,3.4,'blue',.75);p.dot(10,-11,1.7,'white',.8);p.box(14,8,14,14,'brown',.7);p.line([[21,10],[24,-14]],3,'brown',.7);p.leaf(24,30,34,2.9,6,'green',.6)})
sign('stars',p=>{p.line([[-34,16],[0,-22],[34,16]],3,'gold',.6);for(const[x,y]of[[-34,16],[0,-22],[34,16]]){p.dot(x,y,12.5,'gold',.7);p.dot(x,y,9.5,'white',.8)}})
sign('mountain',p=>rocks(Object.assign(Object.create(p),{soft:(P,c,z,n)=>p.soft(P,{foam:'gold',s1:'blue',s2:'green',s3:'white',y2:'gold'}[c]||c,z,n)}),0,38,2.0))
sign('waterweed',p=>p.spin(14,(q,i)=>{const r=20+(i%2)*17;p.at(r,0,1.9,1,()=>{p.leaf(-10,0,24,0,4.4,'white',.5,.2);p.leaf(-9.4,0,22,0,3.2,'green',.7,.2)})}))
sign('flames',p=>{for(let r=0;r<4;r++)for(let i=0;i<6-r;i++){const x=(i-(5-r)/2)*14,y=34-r*20;flames(p,x,y,17,-1.57+(x*.012),3)}})
sign('rice',p=>{const r=random(5);for(let i=0;i<44;i++){const a=i*2.39996,R=Math.sqrt((i+.5)/44)*40;p.dot(Math.cos(a)*R,Math.sin(a)*R,4.2,'gold',.5,.72,a);p.dot(Math.cos(a)*R,Math.sin(a)*R,3.1,'white',.8,.72,a)}})
sign('axe',p=>{p.line([[-4,44],[4,-44]],5,'brown',.6);p.soft([[2,-34],[24,-42],[38,-28],[38,-4],[24,8],[4,0]],'gold',.6);p.soft([[4,-31],[22,-37],[27,-28],[27,-6],[22,3],[6,-3]],'white',.7);p.line(way([[31,-33],[34,-17],[30,1]],false,4),2.4,'ink',.8);p.stroke([[-1,24],[-14,30],[-10,42]],[5,5,.6],'red',.7)})
sign('fu',p=>p.both(()=>{p.line([[6,-34],[6,34]],7.4,'gold',.6);for(const s of[-1,1])p.line([[6,s*8],[30,s*8],[30,s*34],[16,s*34]],7.4,'gold',.6);p.line([[6,-34],[6,34]],4.6,'blue',.75);for(const s of[-1,1])p.line([[6,s*8],[30,s*8],[30,s*34],[16,s*34]],4.6,'blue',.75)}))
sign('cups',p=>{for(const s of[-1,1])p.at(s*22,0,0,1,()=>{p.soft([[-15,-30],[15,-30],[16,4],[8,18],[-8,18],[-16,4]],'gold',.6,3);p.soft([[-11,-26],[11,-26],[12,3],[6,13],[-6,13],[-12,3]],s>0?'green':'blue',.7,3);p.box(-10,17,20,8,'gold',.7);p.soft([[-7,8],[-6,-8],[0,-18],[7,-12],[7,8]],'white',.8);p.dot(1.5,-9,1.6,'ink',.9)})})
}
