/* Everyday dress of 1950 to 2026 and what is worn on the head with it (owner: colours team).

   chest_tshirt, chest_polo, chest_sweatshirt, chest_sports_shirt, chest_work_tunic, chest_overalls
   outer_hoodie, outer_denim_jacket, outer_leather_jacket, outer_puffer, outer_raincoat, outer_track_jacket, outer_safety_vest, neck_scarf
   head_beanie, head_baseball_cap, head_bucket_hat, head_helmet, head_chef_hat, head_hood_up, head_hairband

   Sizes are in cm; inside, everything is dm. Every colour is its own word in the order: cloth, trim (the second colour), lining, print, front, band, metal ... {name, col, col2}.
   The knitted and casual shapes come from wear-more.js and the hats' tools from wear-hats.js; they are asked for when a piece is made. What is added here is what makes each thing what it is: quilting, zips,
   bands, badges, panels, visors. PATTERNS cut one garment into two cloths along a real seam, on the garment's own surface, so that folds and light run on over it. */
{
const {add,sub,mul,dot,cross,unit,len,lerp,clamp,mix,smooth,linear}=SI
const PI=Math.PI,TAU=PI*2,CM=.1,rad=d=>d*PI/180
const T=()=>SI.casualTools,H=()=>SI.hatTools
const num=(v,d)=>v===null||v===''||v===undefined||!Number.isFinite(+v)?d:+v
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i,n>1?i/(n-1):0))
const at3=(a,i)=>[a[i*3],a[i*3+1],a[i*3+2]]
const hexOf=c=>SI.dyeCol?SI.dyeCol(c):c
const wave=(v,p)=>((v/p)%1+1)%1
const from=(L,r)=>L[Math.floor(r()*L.length)%L.length]

/* ------------------------------------------------------------------ the parts of a garment, on the standard body (rest = [x,y,z]); above 0 = inside the part */
const sleeve=q=>Math.abs(q[0])-1.45-Math.max(0,q[1]-4.6)*.24
const raglan=q=>Math.abs(q[0])-(q[1]<4.6?1.45:mix(1.45,.46,clamp((q[1]-4.6)/1.25)))
const down=q=>(Math.abs(q[0])-1.68)*.636+(5.25-q[1])*.772// along the arm
const level=q=>sleeve(q)>0?5.25-down(q):q[1]// height on the body, length on the sleeve
const PATTERNS={
 none:()=>-1,sleeves:q=>sleeve(q)+.05/* just inside the seam, where the cloth is whole */,raglan,
 hoops:(q,p)=>(.25-Math.abs(wave(level(q),p)-.5))*p,
 stripes:(q,p)=>Math.min((.25-Math.abs(wave(q[0]+p/2,p)-.5))*p,-sleeve(q)),
 halves:q=>q[0],
 sash:q=>Math.min(.24-Math.abs(q[0]*2.5+q[1]*2-8.7)/3.2,-sleeve(q)),
 chest_band:q=>Math.min(.30-Math.abs(q[1]-4.42),-sleeve(q)),
 shoulders:q=>q[1]-4.98,
 sides:q=>Math.min(Math.abs(q[0])-.98-.10*Math.max(0,q[1]-4),-sleeve(q))}
/* One cloth becomes two along f = 0. Stripes are straight as the eye sees them: on the body f is asked at the place where the point has come to lie, on the sleeves at its place in the pattern; then the line is
   evened out over the neighbours, so that a crease does not fray it. free: how much of that. */
const values=(ctx,m,f,{lie=.85,free=6}={})=>{const J=ctx.fig.joints.neck,C=ctx.fig.chest,N=m.p.length/3,x=m.idx;let F=new Float32Array(N),G,W=new Float32Array(N);for(let i=0;i<N;i++){const q=at3(m.rest,i);if(lie&&sleeve(q)<=0){const v=sub(at3(m.p,i),J);q[0]=mix(q[0],dot(v,C.right)/ctx.scale,lie);q[1]=mix(q[1],5.89+v[1]/ctx.vy,lie*smooth(5.6,5.2,q[1]))}F[i]=f(q,i)}
 for(let t=0;t<free;t++){G=new Float32Array(N);W.fill(0);for(let k=0;k<x.length;k+=3){const a=x[k],b=x[k+1],c=x[k+2],s=F[a]+F[b]+F[c];G[a]+=s;G[b]+=s;G[c]+=s;W[a]+=3;W[b]+=3;W[c]+=3}for(let i=0;i<N;i++)if(W[i])F[i]=G[i]/W[i]}return F}
const parted=(ctx,m,f,mat,o={})=>{const F=values(ctx,m,f,o),whole=o.whole,a=SI.cut(m,(q,i)=>-F[i]),b=SI.cut(m,(q,i)=>F[i]);a.mat=m.mat;b.mat=mat;return whole?[a,b]:[a,b].filter(x=>x.idx.length)}
/* Straight bands. A stripe is hardly wider than the triangles of the cloth: asked for as one curve, its edge would run in steps. So the cloth is cut along one line after the other, and between two lines lies a band.
   f: up to three numbers per point, each rising evenly across its bands (they travel along as the place of the point); slice() cuts along one of them, and everything of one colour is one cloth again. */
const measured=(ctx,m,fs,o)=>{const N=m.p.length/3,L=fs.map(f=>values(ctx,m,f,o)),rest=new Float32Array(N*3);L.forEach((F,k)=>{for(let i=0;i<N;i++)rest[i*3+k]=F[i]});return{...m,n:m.n||SI.meshNormals(m),rest,home:m.rest/* where it lies on the standard body: joined() gives it back, for the arms are known by it */}}
const slice=(m,k,cuts,A,B)=>{const out=[];let r=m;cuts.forEach((c,j)=>{const lo=SI.cut(r,q=>c-q[k]);lo.mat=j%2?B:A;out.push(lo);r=SI.cut(r,q=>q[k]-c)});r.mat=A;out.push(r);return out}
const joined=L=>{const by=new Map();for(const m of L)if(m.idx.length)by.set(m.mat,[...by.get(m.mat)||[],m]);return[...by].map(([mat,G])=>{const o={mat,idx:new Uint32Array(G.reduce((s,m)=>s+m.idx.length,0))};for(const q of['p','n','uv','c','home'])if(G.every(m=>m[q])){o[q]=new Float32Array(G.reduce((s,m)=>s+m[q].length,0));let i=0;for(const m of G){o[q].set(m[q],i);i+=m[q].length}}if(o.home){o.rest=o.home;delete o.home}let w=0,n=0;for(const m of G){for(const v of m.idx)o.idx[w++]=v+n;n+=m.p.length/3}return o})}
// Even stripes of period p along f, over the whole piece: the second colour lies in the middle half of every period.
const striped=(ctx,m,f,p,mat,o)=>{const q=measured(ctx,m,[f],o);let a=1e9,b=-1e9;for(let i=0;i<q.rest.length;i+=3){a=Math.min(a,q.rest[i]);b=Math.max(b,q.rest[i])}const cuts=[];for(let n=Math.floor(a/p);n<=b/p;n++)cuts.push((n+.25)*p,(n+.75)*p);return joined(slice(q,0,cuts,m.mat,mat))}
/* The body and the sleeves of a garment apart, along the seam. Each is then striped by itself, so that no stripe bends over into the other. */
const atSeam=(ctx,m,d=.05)=>{const L=parted(ctx,m,q=>sleeve(q)+d,m.mat,{lie:0,free:36,whole:true});return{trunk:L[0],arms:L[1]}}
// The outer face of a cloth that has been given its thickness (T.finish lays the outside first).
const outerOf=m=>{const N=Math.floor(m.p.length/6)/* a cloth cut in two may have one point more on one side */,idx=[];for(let t=0;t<m.idx.length;t+=3)if(m.idx[t]<N&&m.idx[t+1]<N&&m.idx[t+2]<N)idx.push(m.idx[t],m.idx[t+1],m.idx[t+2]);const c=(a,k)=>a&&a.slice(0,N*k);const out={mat:m.mat,p:c(m.p,3),n:c(m.n,3),uv:c(m.uv,2),rest:c(m.rest,3),idx:new Uint32Array(idx)};if(m.c)out.c=c(m.c,3);return out}
const pats=(o,d='none')=>PATTERNS[o.pattern]?o.pattern:d
const collarOf=got=>{for(let i=got.meshes.length-1;i>0;i--)if([36,38].includes(got.meshes[i].mat?.id)&&got.meshes[i].p.length>5000)return got.meshes[i];return null}
// An ink or second colour that can be told from the cloth.
const against=c=>{const v=linear(hexOf(c||'#808080'));return v[0]*.3+v[1]*.6+v[2]*.1>.30?'#26365a':'#ece7da'}

/* ------------------------------------------------------------------ printed pictures and letters: drawn once, laid on the cloth. col = the ink, col2 = a second ink */
const PRINTS={
 number:(g,o)=>word(g,String(o.text??'10'),.98),word:(g,o)=>word(g,String(o.text??'LIMNER'),.40),
 star:g=>{g.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-PI/2,r=i%2?.19:.46;g.lineTo(.5+Math.cos(a)*r,.52+Math.sin(a)*r)}g.fill()},
 sun:(g,o,c1,c2)=>{g.fillStyle=c2;for(let i=0;i<16;i++){g.save();g.translate(.5,.5);g.rotate(i/16*TAU);g.fillRect(-.016,.31,.032,.15);g.restore()}g.fillStyle=c1;g.beginPath();g.arc(.5,.5,.27,0,TAU);g.fill()},
 waves:(g,o,c1,c2)=>{g.lineWidth=.052;for(let k=0;k<4;k++){g.strokeStyle=k%2?c2:c1;g.beginPath();for(let i=0;i<=60;i++){const x=.05+i/60*.9;g.lineTo(x,.24+k*.17+.040*Math.sin(x*TAU*2.5))}g.stroke()}},
 mountain:(g,o,c1,c2)=>{g.fillStyle=c2;g.beginPath();g.arc(.68,.30,.11,0,TAU);g.fill();g.fillStyle=c1;g.beginPath();for(const[x,y]of[[.04,.82],[.33,.30],[.45,.50],[.58,.36],[.96,.82]])g.lineTo(x,y);g.fill()},
 heart:g=>{g.beginPath();g.moveTo(.5,.86);g.bezierCurveTo(-.10,.44,.16,.06,.5,.32);g.bezierCurveTo(.84,.06,1.10,.44,.5,.86);g.fill()},
 bolt:g=>{g.beginPath();for(const[x,y]of[[.60,.04],[.22,.56],[.46,.56],[.36,.96],[.78,.40],[.54,.40]])g.lineTo(x,y);g.fill()},
 smile:(g,o,c1,c2)=>{g.beginPath();g.arc(.5,.5,.44,0,TAU);g.fill();g.fillStyle=g.strokeStyle=c2;for(const x of[.36,.64]){g.beginPath();g.ellipse(x,.40,.045,.075,0,0,TAU);g.fill()}g.lineWidth=.045;g.lineCap='round';g.beginPath();g.arc(.5,.50,.27,.16*PI,.84*PI);g.stroke()},
 bars:(g,o,c1,c2)=>{[c1,c2,c1].forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,.36+i*.105,1,.075)})},
 shield:(g,o,c1,c2)=>{g.beginPath();g.moveTo(.16,.10);g.lineTo(.84,.10);g.lineTo(.84,.48);g.quadraticCurveTo(.82,.80,.5,.94);g.quadraticCurveTo(.18,.80,.16,.48);g.fill();g.fillStyle=c2;g.fillRect(.45,.18,.10,.66);g.fillRect(.22,.36,.56,.10)}}
function word(g,s,h){s=s.slice(0,16)||' ';g.save();g.font='900 100px "Arial Black","Helvetica Neue",Arial,sans-serif';g.textAlign='center';g.textBaseline='alphabetic';const q=g.measureText(s),w=q.width,k=Math.min(.98/w,h/Math.max(60,q.actualBoundingBoxAscent));g.translate(.5,.5+h*.5*Math.min(1,k*q.actualBoundingBoxAscent/h));g.scale(k,k);g.fillText(s,0,0);g.restore()}
const shots=new Map()
/* The material of a print. Its own word is `print`; the picture is white ink times the colour when it has one ink only, so that a new colour needs no new drawing. */
function printMat(ctx,kind,p={},id=60,ground='jersey'){const c1=hexOf(p.col||'#20242c'),c2=hexOf(p.col2||'#e3b23c'),key=[kind,c1,c2,p.text].join('|');let cv=shots.get(key);if(!cv){const W=512;cv=new OffscreenCanvas(W,W);const g=cv.getContext('2d',{willReadFrequently:true});g.scale(W,W);g.fillStyle=g.strokeStyle=c1;PRINTS[kind](g,p,c1,c2);
  // under the soft edge of the ink lies the same colour, so that a cut edge never turns dark
  const d=g.getImageData(0,0,W,W),q=d.data,a=[1,3,5].map(i=>parseInt(c1.slice(i,i+2),16));for(let i=0;i<q.length;i+=4)if(q[i+3]<250){const t=q[i+3]/255;for(let k=0;k<3;k++)q[i+k]=t<.05?a[k]:q[i+k]}g.putImageData(d,0,0);shots.set(key,cv);if(shots.size>24)shots.delete(shots.keys().next().value)}
 const f=ctx.fabric(ground,{...p,name:undefined,text:undefined,id});return{...f,col:[1,1,1],map:cv,bump:undefined,depth:0,tile:[1,1],shine:.16,rough:.55,id}}
/* Lay a print on the front of a garment: the same surface once more, a hair further out, so that it follows every fold. x, y on the standard chest, w, h in dm on this sitter. meshes: what it lies on. */
function onFront(ctx,mat,meshes,{x=0,y=4.35,w=2,h=w,lift=.006}){const K=T().size(ctx),J=ctx.fig.joints.neck,C=ctx.fig.chest,cx=x*ctx.scale,cy=(y-5.89)*ctx.vy,W=w*K,Hh=h*K,out=[];for(const m0 of meshes){const m=m0.p.length&&outerOf(m0),n=m.n||SI.meshNormals(m),at=i=>{const v=sub(at3(m.p,i),J);return[(dot(v,C.right)-cx)/W+.5,(v[1]-cy)/Hh+.5]},g=SI.cut(m,(q,i)=>{const[u,v]=at(i),f=dot(at3(n,i),C.front);return Math.min(.5-Math.abs(u-.5),.5-Math.abs(v-.5),f)});if(!g.idx.length)continue;const N=g.p.length/3,nn=g.n||SI.meshNormals(g);for(let i=0;i<N;i++){const v=sub(at3(g.p,i),J);g.uv[i*2]=clamp((dot(v,C.right)-cx)/W+.5,.002,.998);g.uv[i*2+1]=clamp((v[1]-cy)/Hh+.5,.002,.998);for(let c=0;c<3;c++)g.p[i*3+c]+=nn[i*3+c]*lift}g.mat=mat;g.sewn=true/* in every pose it goes where the cloth under it goes */;out.push(g)}return out}
/* a small sign sits over the heart, a large one in the middle */const badge=o=>num(o.picture_cm,18)<10&&o.picture!=='number'?{x:.74,y:4.56}:null
const printed=(ctx,o,on,at)=>{const kind=o.picture;if(!PRINTS[kind])return[];const s=num(o.picture_cm,{number:20,word:24,bars:30}[kind]??18)*CM;return onFront(ctx,printMat(ctx,kind,{col:against(o.cloth?.col),...o.print,text:o.text},60),on,{w:s,h:s,...at})}

/* ------------------------------------------------------------------ shirts without buttons */
const second=(ctx,o,id,d,name)=>ctx.fabric(o.trim?.name||name||o.cloth?.name||'jersey',{col:d,...o.trim,name:undefined,id})
// What the outfit asks for on top of the plain shape: a second colour cut in, a collar in that colour, a print.
function made(ctx,o,got,{pattern='none',per=.4,at={},trimCol=against(o.cloth?.col),neck=o.neck_trim}={}){const P=pats(o,pattern),K=T().size(ctx),two=second(ctx,o,26,trimCol),[body,...rest]=got.meshes.filter(m=>!m?.inset),out=[];
 if(neck&&rest[0])rest[0]={...rest[0],mat:two};if(P==='none')out.push(body);else{const p=num(o.stripe_cm,per*10)*CM*2,fine=clamp(Math.round(p*7),1,6);if(/sleeves|raglan/.test(P))out.push(...parted(ctx,body,q=>PATTERNS[P](q),two,{lie:0,free:36}));else if(/hoops|stripes/.test(P)&&!o.sleeveless){const{trunk,arms}=atSeam(ctx,body);out.push(...striped(ctx,trunk,P==='hoops'?q=>q[1]:q=>q[0]+p/2,p,two,{free:fine}),...(P==='hoops'?striped(ctx,arms,q=>5.25-down(q),p,two,{lie:0,free:fine}):[arms]))}else out.push(...parted(ctx,body,q=>PATTERNS[P](q,p),two,P==='halves'?{free:20}:{}))}
 return{...got,meshes:[...out,...rest,...got.meshes.filter(m=>m?.inset),...printed(ctx,o,out.slice(),at)]}}
const shiny=(got,k)=>{const M=new Map();for(const m of got.meshes)if(m.mat?.map&&/linen|wool|leather/.test(m.mat.kind)){if(!M.has(m.mat))M.set(m.mat,{...m.mat,...k});m.mat=M.get(m.mat)}return got}
const TEES=['#efece4','#23262c','#2b3550','#7d8288','#7a2f2b','#3f5141','#b9c3cc','#d8b65a']
const dyed=(ctx,o,name,cols,word)=>({name,col:from(cols,ctx.rnd(word)),...o.cloth})
/* A round neckline cut low is a crew neck that lies further out; how far the lower edge lies under the base of the neck is its neck_cm. */
// A child's shirt stays closed at the throat even when the adult
// pattern called for a deep V or scoop.
const scoop=(o,age=30)=>age<18?{...o,neck:'crew',scoop:false,neck_cm:2,low_cm:0,out_cm:0}:o.neck==='scoop'?{...o,neck:'crew',scoop:true,neck_cm:1.6,low_cm:clamp(num(o.neck_cm,8),3,13)}:o
SI.wear.chest_tshirt=(ctx,o)=>{o=scoop(o,ctx.age);const neck=o.neck==='V'?'V':'crew',cloth=dyed(ctx,o,'jersey',TEES,'tee');return made(ctx,{...o,cloth},SI.wear.chest_knit(ctx,{fit:.35,...o,sewn:true,gauge_st_cm:16,neck,neck_cm:num(o.neck_cm,neck==='V'?10:2),cloth}),{at:badge(o)||{y:4.30}})}
SI.wear.chest_polo=(ctx,o)=>{o={picture_cm:5,...o};const cloth=dyed(ctx,o,'jersey',['#2b3550','#efece4','#3f5141','#7a2f2b','#23262c'],'polo');return made(ctx,{...o,cloth},SI.wear.chest_knit(ctx,{fit:.45,...o,sewn:true,gauge_st_cm:14,neck:'collar',neck_cm:num(o.collar_cm,4),cloth}),{per:.6,at:{x:.75,y:4.62,w:.5,h:.5}})}
/* Under short sleeves the arms are bare: the shift keeps to the trunk, in the cloth of the shirt. */
for(const id of['chest_tshirt','chest_polo'])SI.wear[id].under=o=>o.sleeve==='short'||o.low_cm>0||o.neck==='V'||o.neck==='scoop'/* nothing white in a low neckline */?{top:Math.min(4.9,5.28-.1*clamp(num(o.neck==='V'||o.neck==='scoop'?o.neck_cm??(o.neck==='V'?10:8):o.low_cm,0),0,13)),cloth:{name:'jersey',...(o.cloth||{})}}:null
SI.wear.chest_sweatshirt=(ctx,o)=>{const cloth=dyed(ctx,o,'jersey',['#8c8f92','#2b3550','#23262c','#6d6a63','#7a2f2b'],'sweat');return made(ctx,{...o,cloth},SI.wear.chest_knit(ctx,{fit:.2,...o,gauge_st_cm:8,neck:o.neck==='V'||o.neck==='zip'?o.neck:'crew',neck_cm:num(o.neck_cm,o.neck==='V'?9:o.neck==='zip'?4:2.6),cloth}),{per:.8,at:badge(o)||{y:4.30}})}
/* The shirt of a team: smooth shiny knit, a second colour in one of the usual cuts, a number. */
SI.wear.chest_sports_shirt=(ctx,o)=>{const neck=['V','collar'].includes(o.neck)?o.neck:'crew',cloth=dyed(ctx,o,'jersey',['#b8322c','#2747a0','#e9e4d8','#1f6b4a','#e0b02c'],'team'),got=SI.wear.chest_knit(ctx,{fit:.3,...o,gauge_st_cm:15,neck,neck_cm:num(o.neck_cm,neck==='V'?7:neck==='collar'?4:1.8),cloth});return shiny(made(ctx,{picture:'number',picture_cm:15,...o,cloth},got,{pattern:'none',per:.85,at:{y:4.28},neck:o.neck_trim??true}),{shine:.24,rough:.46})}
/* A tunic of nurses, cooks' helpers and cleaners: a V neck in thin firm cotton, a breast pocket, the edge in a second colour if one is given. */
SI.wear.chest_work_tunic=(ctx,o)=>{const K=T().size(ctx),got=made(ctx,o,SI.wear.chest_knit(ctx,{fit:.15,...o,gauge_st_cm:15,neck:'V',neck_cm:num(o.neck_cm,11),cloth:dyed(ctx,o,'poplin',['#5f8f97','#33475a','#e9ecec','#6d8a6a'],'tunic')}),{neck:o.neck_trim??!!o.trim?.col});if(o.pockets!==false)got.meshes.push(...pocket(ctx,{x:.72,y:4.62,w:1.15,h:1.2,mat:{...got.meshes[0].mat,id:28}}));return got}
const pocket=(ctx,{x,y,w,h,mat,lift=.012,round=.0})=>{const K=T().size(ctx),sx=K/ctx.scale,sy=K/ctx.vy;return[T().patch(ctx,range(8,(i,k)=>range(9,(j,u)=>[x+(u-.5)*w*sx*(1-round*.12*k*k),y-(k*h-(k>.9?.0:0)-(round?.10*(1-Math.abs(u-.5)*2)*-k:0))*sy])),{mat,lift,thick:.016}),T().patch(ctx,range(3,(i,k)=>range(9,(j,u)=>[x+(u-.5)*w*sx,y-(k*.18)*sy])),{mat,lift:lift+.008,thick:.014})]}

/* ------------------------------------------------------------------ straps: a flat band that lies on whatever is worn */
/* P: points on or near the surface. The band is stiff across: it takes the height of the highest point under it, smoothed along its length. */
function band(ctx,P,wide,mat,{thick=.03,gap=.02,solid=ctx.solid,stiff=6,M=7,closed=false,edge=.35,taper=null}={}){const n=P.length,N=P.map(p=>solid.out(...p)),nxt=i=>closed?(i+1)%n:Math.min(n-1,i+1),prv=i=>closed?(i+n-1)%n:Math.max(0,i-1);for(let t=0;t<stiff;t++)for(let i=0;i<n;i++){const a=N[prv(i)],b=N[nxt(i)];N[i]=unit(add(add(N[i],a,.5),b,.5))}
 const W=i=>wide*(taper?taper(i/(n-1)):1),S=P.map((p,i)=>{const t=unit(sub(P[nxt(i)],P[prv(i)]));return unit(cross(t,N[i]))});let L=P.map((p,i)=>Math.max(...range(M,(j,u)=>gap-solid.at(...add(p,S[i],(u-.5)*W(i))))));const need=L.slice();for(let t=0;t<stiff;t++)L=L.map((v,i)=>Math.max(t<stiff-2?need[i]:-9,(L[prv(i)]+2*v+L[nxt(i)])/4))
 const sec=[[-.5,-.2],[-.5,thick*.7],[-.46,thick],[-.16,thick*1.06],[.16,thick*1.06],[.46,thick],[.5,thick*.7],[.5,-.2]].map(([u,h])=>[u,Math.max(h,-gap*.6)]),rows=P.map((p,i)=>sec.map(([u,h])=>{const q=add(add(p,S[i],u*W(i)),N[i],L[i]);/* thin webbing gives a little towards the surface at its edges */const d=solid.at(...q)-gap;return add(q,N[i],h-clamp(d,0,.12)*edge*Math.abs(u)*2)}));let run=0;const R=closed?[...rows,rows[0]]:rows,m=SI.grid(R,{mat});for(let i=0;i<R.length;i++){if(i)run+=len(sub(P[i%n],P[(i-1)%n]));for(let j=0;j<8;j++){m.uv[(i*8+j)*2]=run;m.uv[(i*8+j)*2+1]=clamp((sec[j][0]+.5),.01,.99)*wide}}
 const q=T().orient(m,[0,R.length],p=>N[0]),nn=SI.meshNormals(q);let s=0;for(let i=0;i<n;i++)s+=dot(at3(nn,i*8+3),N[i]);if(s<0)H().flip(q);return{mesh:q,N,S,at:(i,u=0,h=0)=>add(add(P[i],S[i],u*W(i)),N[i],L[i]+thick+h)}}
// Over the shoulder: from a point on the chest upwards (dir 1) along the body, `long` dm.
const over=(ctx,p,long,{lean=0,step=.09,gap=.03,right=ctx.fig.chest.right}={})=>T().crawl(ctx.solid,p,(q,n)=>unit(add(cross(n,right),right,lean)),Math.round(long/step),step,()=>gap)
const even=(P,times=4,closed=false)=>{for(let t=0;t<times;t++)P=P.map((p,i)=>{const a=P[closed?(i+P.length-1)%P.length:i-1],b=P[closed?(i+1)%P.length:i+1];return a&&b?p.map((v,k)=>v*.5+(a[k]+b[k])*.25):p});return P}
SI.straps={band,over,even,onFront,printMat,PRINTS,made,printed}

/* ------------------------------------------------------------------ dungarees: a bib with a pocket, broad straps over the shoulders, buckles on buttons, double stitching */
SI.wear.chest_overalls=(ctx,o)=>{const K=T().size(ctx),cloth={name:'denim',col:ctx.year<1960?'#2f4262':'#4a678c',...o.cloth},w=clamp(num(o.bib_w,ctx.child?20:24),14,32)*CM/2,col=o.thread?.col||(cloth.name==='denim'?'#c08a45':T().shade(hexOf(cloth.col),.7)),got=SI.wear.chest_pinafore(ctx,{bib:'square',bib_w:w*20,straps:'pinned',material:'cotton',cloth}),mat=got.meshes[0].mat,meshes=[...got.meshes],strands=[...got.strands],sx=K/ctx.scale,wide=num(o.strap_cm,3.4)*CM*K,topY=(ctx.child?4.95:4.86),x0=w-.02-wide*.5/sx*sx,metal=T().metalOf(ctx,{metal:o.metal},'brass',37)
 SI.wearOn(ctx,...got.meshes.slice(0,1).map(m=>({...m,solid:undefined})))
 const strap={...ctx.fabric(cloth.name,{...cloth,id:34})},line=(P,c)=>strands.push(T().stitches(ctx,P,{col:c||col,every:.045,lift:.008}))
 for(const s of[1,-1]){const x=s*(w-wide*.62/sx),a=ctx.front(x,topY-.36,.03).at,b=ctx.front(x*1.0,topY-.12,.03).at,first=[a,lerp(a,b,.5),b],P=even([...first,...over(ctx,b,3.6*K,{lean:s*(ctx.child?-.02:.10)*smooth(1.0,.6,w)-s*.05*smooth(.9,1.2,w)})],5),Q=band(ctx,P,wide,strap,{thick:.036*K,gap:.012});meshes.push(Q.mesh);SI.wearOn(ctx,Q.mesh)
  for(const u of[-.40,.40])line(range(26,i=>Q.at(i+1,u,.004)))
  // the buckle: a wire loop that holds a button on the bib
  const c=Q.at(2,0,.012),n=Q.N[2],up=unit(sub(P[4],P[0])),f=T().inFrame(c,n,up),W=wide*.56,Hh=.16*K,loop=[[-W,Hh],[W,Hh],[W,.02],[W*.45,-Hh*1.15],[-W*.45,-Hh*1.15],[-W,.02],[-W,Hh]].map(([x,y])=>f(x,y,.012));meshes.push(SI.tube(SI.resample(loop,60),.017*K,{sides:7,mat:metal}));const d=f(0,-Hh*.78,0),B=T().knob(d,n,up,.082*K,{...metal,id:38},{dome:.7,holes:0});meshes.push(B.mesh)}
 if(o.pocket!==false){const p=pocket(ctx,{x:0,y:topY-.42,w:Math.min(1.35,w*1.25)/1,h:1.15,mat:{...mat,id:28},lift:.012,round:1});meshes.push(...p);const W=Math.min(1.35,w*1.25)*sx/2-.035;for(const dy of[.04,.14])line(range(12,(i,k)=>ctx.front(mix(-W,W,k),topY-.42-dy*K/ctx.vy,.040).at));for(const s of[1,-1])line(range(10,(i,k)=>ctx.front(s*W,topY-.50-k*1.0*K/ctx.vy,.030).at))}
 for(const dy of[.05,.12])line(range(24,(i,k)=>ctx.front(mix(-w+.06,w-.06,k),topY-dy,.030).at))
 return{meshes,strands,solid:[]}}
SI.wear.chest_overalls.layer=45

/* ------------------------------------------------------------------ jackets */
const casual=(ctx,o,d)=>SI.wear.outer_casual(ctx,{...d,...o,make:d.make,cloth:{...d.cloth,...o.cloth}})
/* Cut the sleeves off a finished jacket and bind the armholes. */
function sleeveless(ctx,got,mat,{w=.12,thick=.03}={}){const K=T().size(ctx),m=SI.cut(outerOf(got.meshes[0]),q=>-(sleeve(q)+.05));m.mat=got.meshes[0].mat;const E=[1,-1].map(s=>T().trim(m,q=>q[0]*s>1.05&&q[1]>4.3,{soft:3})),out=unit(sub(ctx.fig.chest.front,[0,0,0]));got.body=m;got.meshes[0]=T().solidify(m,thick);
 for(const A of E)if(A)got.meshes.push(T().sweep(ctx,T().table(ctx,A,{h:w*K,cols:64,want:(q,n,k,s,t)=>T().beyond(q,n,t)}),T().LIP(.022),{mat,face:p=>unit(sub(p,ctx.fig.joints.neck))}));return got}
// How far each point lies from an open edge of the cloth (not from a seam, where two pieces meet).
function fromEdge(m,far=.3){const E=new Map(),x=m.idx,p=m.p,N=p.length/3,at=new Map(),k3=i=>Math.round(p[i*3]*2e3)+','+Math.round(p[i*3+1]*2e3)+','+Math.round(p[i*3+2]*2e3);for(let i=0;i<N;i++){const k=k3(i);at.set(k,(at.get(k)||0)+1)}for(let i=0;i<x.length;i+=3)for(let k=0;k<3;k++){const a=x[i+k],b=x[i+(k+1)%3],q=a<b?a*4194304+b:b*4194304+a;E.set(q,E.has(q)?null:a)}const box=new Map(),c=far,key=(a,b,d)=>a*73856093^b*19349663^d*83492791;for(const v of E.values())if(v!==null&&at.get(k3(v))<2){const k=key(Math.floor(p[v*3]/c),Math.floor(p[v*3+1]/c),Math.floor(p[v*3+2]/c));(box.get(k)||box.set(k,[]).get(k)).push(v)}
 const d=new Float32Array(N).fill(far);for(let i=0;i<N;i++){const a=Math.floor(p[i*3]/c),b=Math.floor(p[i*3+1]/c),e=Math.floor(p[i*3+2]/c);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(let w=-1;w<2;w++)for(const j of box.get(key(a+u,b+v,e+w))||[])d[i]=Math.min(d[i],Math.hypot(p[i*3]-p[j*3],p[i*3+1]-p[j*3+1],p[i*3+2]-p[j*3+2]))}return d}
// Split the shell along the rows of stitching. Each side of a stitch has
// its own normal, so the two rolls meet in a crease even on a coarse mesh.
function quilted(ctx,m,{per,amp}){
 const K=T().size(ctx),o=outerOf(m),D=fromEdge(o,.25*K),J=ctx.fig.joints.neck,phase=ctx.rnd('quilt')()*12
 const thickness=len(sub(at3(m.p,0),at3(m.p,D.length)))
 // Spread pressure from the clothing underneath over the panel.
 // Hold the opening and both sides of each pattern seam in place.
 const held=SI.rim(o)
 const soft=SI.relax({...o,p:o.p.slice()},10,{keep:held}),normals=SI.meshNormals(soft)
 for(let i=0;i<held.length;i++){
  if(held[i])continue
  const w=smooth(.03*K,.24*K,D[i])*smooth(1.47,1.08,Math.abs(o.rest[i*3]))
  for(let j=i*3;j<i*3+3;j++){
   o.p[j]=mix(o.p[j],soft.p[j],w*.68)
   o.n[j]=mix(o.n[j],normals[j],w*.75)
  }
 }
 o.home=o.rest;o.rest=new Float32Array(o.p.length)
 for(let i=0;i<D.length;i++){
  const q=at3(o.home,i),x=Math.abs(q[0]),arm=smooth(-.2,.26,sleeve(q))*smooth(.25,1.35,down(q))
  // Across the chest, turn gently down towards the side. Below the
  // armhole measure along the sleeve so it can bend with the elbow.
  const y=J[1]-o.p[3*i+1]-K*(.065*Math.min(2,x*x)+.028*Math.sin(q[0]*3+phase))
  const v=(mix(y,(.54+down(q))*K,arm)+.04*K)/per,t=wave(v+.5,2)
  o.rest[3*i]=.5-Math.abs(2*t-1) // signed distance to the stitch
  // Leave room for the sleeve to meet the side without bursting through it.
  const pit=smooth(.28,.025,Math.abs(sleeve(q)))*smooth(5.33,4.92,q[1])
  o.rest[3*i+1]=smooth(.008*K,.16*K,D[i])*(1-.63*pit)
  o.rest[3*i+2]=smooth(.04*K,.38*K,y)
 }
 const halves=[1,-1].map(s=>{
  const b=SI.cut(o,q=>s*q[0])
  for(let i=0;i<b.p.length;i+=3){
   const d=Math.min(1,2*Math.abs(b.rest[i])),w=b.rest[i+1],a=b.rest[i+2]
   // Tiny gathers along the stitching die away on the inflated panel.
   const gather=ctx.noise(b.home[i]*9+phase,b.home[i+2]*7+b.home[i+1]*2)-.5
   const loft=Math.sqrt(d*(2-d))+.26*gather*smooth(.52,0,d)
   // The seam across a shoulder holds the down flat. Farther
   // along the sleeve the same baffle can fill to its full depth.
   const shoulder=smooth(4.42,5.48,b.home[i+1])*smooth(.67,1.49,Math.abs(b.home[i]))
   const armhole=Math.exp(-((sleeve(at3(b.home,i/3))/.044)**2))*smooth(4.21,4.65,b.home[i+1])
   const h=amp*K*w*mix(.25,.105+.48*loft,a)*(1-.62*shoulder)*(1-.58*armhole)
   for(let j=i;j<i+3;j++){
    b.p[j]+=b.n[j]*h
    if(b.c)b.c[j]*=mix(1,.68+.33*smooth(0,.18,d),w*a)*(1-.115*armhole)
   }
  }
  b.n=SI.meshNormals(b)
  return b
 })
 const jacket=joined(halves)[0]
 return jacket?T().solidify(jacket,thickness):m
}
SI.wear.outer_puffer=(ctx,o)=>{const vest=o.sleeveless===true,b=clamp(num(o.bulk,.7)),got=casual(ctx,{...o,quilted:true,bulk:clamp(.35+.5*b)},{make:'fleece',collar:'stand',closure:'zip',open_cm:13,pockets:false,cloth:{name:'shell',col:from(['#23262c','#2b3550','#7a2f2b','#3f5141','#a8662c'],ctx.rnd('puffer'))}}),mat=got.meshes[0].mat;if(vest){sleeveless(ctx,got,{...mat,id:33},{thick:.05})}got.meshes[0]=quilted(ctx,got.meshes[0],{per:Math.max(1,num(o.chamber_cm,5.5))*CM*Math.max(.8,T().size(ctx)),amp:mix(.08,.18,b)*clamp(num(o.chamber_cm,5.5)/5.5,.6,1.4)});SI.wearOn(ctx,outerOf(got.meshes[0]));const col=collarOf(got);if(col)col.mat=o.trim?.col?second(ctx,o,38,'#23262c','shell'):{...col.mat,id:38};return got}
SI.wear.outer_puffer.layer=40
/* A hooded sweatshirt: with a zip, or pulled over the head. The hood lies on the back, or is up (then as a hood of the same cloth). */
SI.wear.outer_hoodie=(ctx,o)=>{const W=ctx.spec.wear||[],mine=W.findIndex(w=>w.id==='outer_hoodie'),/* a jacket over it closes under its hood, not round it */coat=W.find((w,i)=>i>mine&&/^outer_/.test(w.id)&&w.id!=='outer_hoodie'),under=!!coat,covered=coat?.collar==='hood'||coat?.id==='outer_raincoat'&&coat.hood!=='none',zip=o.closure==='zip',up=o.hood==='up',cloth={name:'jersey',col:from(['#8c8f92','#23262c','#2b3550','#6d3a3a','#5e6b5a'],ctx.rnd('hoodie')),...o.cloth},got=casual(ctx,{...o,cloth},{make:'hoodie',under,collar:up||covered?'none':'hood',closure:zip?'zip':'none',open_cm:up?(zip?4:.6):zip?14:5,pockets:false,bulk:.45}),r=made(ctx,{...o,cloth},got,{at:{y:4.18}});if(up){const h=hoodUp(ctx,{cloth,cape_cm:5});r.meshes.push(...h.meshes);if(h.strands)r.strands.push(...h.strands)}return r}
SI.wear.outer_hoodie.layer=40
/* A hood that belongs to a jacket, drawn up. It is the old hood of wear-caps.js without its cape: cut off just below the neck seam and laid down on the jacket there. */
const hoodUp=(ctx,o)=>{const got=SI.wear.head_hood(ctx,{state:'up',tail_cm:0,cape_cm:9,...o}),K=T().size(ctx),F=T().facing(ctx),n0=got.meshes[0],low=p=>{const f=F(p);return f[1]/K-(-.02-.42*(f[2]-.10))+.30*smooth(.6,1.3,Math.abs(f[0])/K)},m=SI.cut({...n0,n:n0.n||SI.meshNormals(n0),rest:undefined},p=>low(p)+.10);m.mat={...n0.mat,id:31};for(let i=0;i<m.p.length;i+=3){const p=[m.p[i],m.p[i+1],m.p[i+2]],k=smooth(.16,-.09,low(p));if(!k)continue;const d=ctx.solid.at(...p),n=ctx.solid.out(...p);for(let c=0;c<3;c++)m.p[i+c]-=n[c]*(d+.012)*k}m.n=null;m.n=SI.meshNormals(m);got.meshes[0]=m;return got}
SI.wear.head_hood_up=(ctx,o)=>hoodUp(ctx,{cape_cm:num(o.cape_cm,5),...o,cloth:{name:'jersey',col:'#8c8f92',...o.cloth}})
SI.wear.head_hood_up.layer=80
SI.wear.outer_denim_jacket=(ctx,o)=>{const got=casual(ctx,o,{make:'denim',collar:'shirt',closure:'buttons',open_cm:16,cloth:{name:'denim',col:from(['#4a678c','#33466a','#7f97b0','#23262c'],ctx.rnd('denim'))}});if(o.collar_lining||o.lining?.col)furry(ctx,got,{col:'#e6dcc4',...o.lining});return got}
SI.wear.outer_denim_jacket.layer=40
// A collar of sheepskin or pile: the shape of the collar, in fleece, with standing wool.
function furry(ctx,got,c){const m=collarOf(got);if(!m)return got;const mat=ctx.fabric(c.name||'sheepskin',{...c,id:38}),K=T().size(ctx),o=outerOf(m),n=SI.meshNormals(o),N=o.idx.length/3;m.mat=mat;m.p=m.p.slice();const col=hexOf(c.col||'#e6dcc4'),up=T().outward(ctx);got.strands.push(H().pelt(ctx,'collar',15000,(u,v)=>{const t=Math.min(N-1,Math.floor(u*N))*3,a=o.idx[t],b=o.idx[t+1],d=o.idx[t+2],k=v,q=(u*N)%1,w=[k*(1-q),q*k,1-k],mixed=A=>[0,1,2].map(e=>A[a*3+e]*w[0]+A[b*3+e]*w[1]+A[d*3+e]*w[2]),nn=unit(mixed(n));return{p:mixed(o.p),n:nn,along:unit(add([0,-1,0],up(mixed(o.p)),.4))}},{long:.085*K,lie:.35,col,tip:T().shade(col,1.12),w:.0042,curl:.5,id:38}));return got}
SI.wear.outer_raincoat=(ctx,o)=>{const up=o.hood==='up',hood=o.hood!=='none',cloth={name:ctx.year<1976?'oilskin':'shell',col:from(['#d9a92e','#2f5d50','#28476a','#a83a2c'],ctx.rnd('rain')),...o.cloth},got=casual(ctx,{...o,cloth},{make:'anorak',collar:up?'none':hood?'hood':'shirt',closure:'snaps',open_cm:up?1.5:7,pockets:false,bulk:.4});if(cloth.name==='shell')shiny(got,{shine:.082,rough:.79});if(up){const h=hoodUp(ctx,{cloth,cape_cm:5});got.meshes.push(...h.meshes)}if(hood&&!up){const c=[...got.meshes].reverse().find(m=>m.mat?.id===36&&m.p.length>9000);if(c)c.mat=o.lining?.col?ctx.fabric(o.lining.name||'jersey',{...o.lining,id:38}):{...c.mat,id:38}}return got}
SI.wear.outer_raincoat.layer=40
/* Leather: biker (broad lapels held by snaps, straps on the shoulders, a slanting zip), flight (sheepskin collar), plain (short, with a shirt collar or a stand). */
SI.wear.outer_leather_jacket=(ctx,o)=>{const K=T().size(ctx),kind=o.make||'biker',cloth={name:'leather',col:kind==='biker'?'#1b1a1d':from(['#4a2c1c','#33241c','#1f1b1a'],ctx.rnd('hide')),...o.cloth},metal={col:'#b9b8b2',...o.metal};if(kind!=='biker'){const got=casual(ctx,{...o,cloth,metal},{make:kind==='flight'?'blouson':'windcheater',collar:kind==='flight'?'shirt':o.collar||'shirt',closure:'zip',open_cm:14,bulk:.35});if(kind==='flight')furry(ctx,got,{col:'#d8c4a0',...o.lining});return shiny(got,{shine:.62,rough:.34})}
 const got=SI.wear.outer_lapel_coat(ctx,{...o,cloth,metal,gorge:'notch',tunic:true,pockets:false,buttons:0,rows:1,lapel_cm:num(o.lapel_cm,10),collar_cm:6.5,close_cm:num(o.open_cm,17),shoulder:'natural',button_d:1.4});SI.wearOn(ctx,...[].concat(got.solid||[]));got.solid=false;const C=ctx.fig.chest,F=T().facing(ctx),steel=ctx.fabric('silver',{...metal,name:undefined,id:37}),snap=p=>{const n=ctx.solid.out(...p),d=ctx.solid.at(...p);got.meshes.push(T().knob(add(p,n,.010-d),n,[0,1,0],.036*K,steel,{dome:.6,holes:0}).mesh)}
 const M=got.meshes.filter(m=>m.mat?.id===44),V=got.meshes.filter(m=>m.mat?.id===43),far=(L,s,score)=>{let b=null,k=-9;for(const m of L)for(let i=0;i<m.p.length;i+=3){const p=[m.p[i],m.p[i+1],m.p[i+2]],f=F(p);if(f[0]*s<.1||f[2]<.2)continue;const v=score(f);if(v>k){k=v;b=p}}return b}
 for(const s of[1,-1]){const a=far(M,s,f=>f[0]*s+f[1]*.35),b=far(V,s,f=>f[0]*s-f[1]*1.1);for(const p of[a,b])if(p)snap(add(add(p,C.right,-s*.11*K),[0,1,0],p===a?-.10*K:.06*K))}
 /* pin badges on the lapels, without letters: two and a half to four centimetres across */{const nb=Math.round(clamp(num(o.badges,0),0,8)),r=ctx.rnd('badges'),L=[];for(let i=0;i<nb*40&&L.length<nb;i++){const m=M[r()*M.length|0];if(!m)break;const j=(r()*m.p.length/3|0)*3,p=[m.p[j],m.p[j+1],m.p[j+2]],f=F(p),R=mix(.11,.155,r())*K;if(f[2]<.2||ctx.solid.at(...p)<-.05||L.some(q=>len(sub(q[0],p))<R+q[1]+.03*K))continue;/* the whole badge must lie on the lapel */if([[R,0],[-R,0],[0,R],[0,-R]].some(e=>{const q=add(add(p,C.right,e[0]*.8),[0,1,0],e[1]*.8);let d=9;for(let k=0;k<m.p.length;k+=9){const v=len(sub(q,[m.p[k],m.p[k+1],m.p[k+2]]));if(v<d)d=v}return d>.10*K}))continue;L.push([p,R]);const n=ctx.solid.out(...p),d=ctx.solid.at(...p),at=add(p,n,.034-d),col=['#d9b63c','#ece6d8','#a92c26','#20201f','#2d5c86','#d9b63c'][r()*6|0],mat=(c,k=0)=>({kind:'horn',col:SI.linear(c),shine:.55,rough:.22,id:50+(L.length-1)*2%12+k});got.meshes.push(T().knob(at,n,[0,1,0],R,mat(col),{dome:.16,holes:0}).mesh);if(r()<.7)got.meshes.push(T().knob(add(at,n,.022*K),n,[0,1,0],R*mix(.40,.62,r()),mat(col==='#20201f'?'#ece6d8':'#20201f',1),{dome:.10,holes:0}).mesh)}}
 // a slanting zipped pocket on the sitter's left breast, and the teeth of the big zip on the edge that shows
 const pit=F(ctx.fig.near([0,5.50,.86]).at)[1],line=(x0,y0,x1,y1,n=26)=>range(n,(i,k)=>{const q=ctx.solid.hit(add(add(add(ctx.fig.joints.neck,C.right,mix(x0,x1,k)*K),[0,1,0],pit+mix(y0,y1,k)*K),C.front,4),mul(C.front,-1),8);return q?add(q.at,q.n,.004):null}).filter(Boolean),z=line(1.18,-1.28,.72,-1.95);if(z.length>9)got.meshes.push(...T().zip(ctx,z,()=>unit(add(mul(C.right,.82),[0,1,0],.55)),{metal:hexOf(metal.col),wide:.034}))
 const e=line(.05,-(num(o.open_cm,17)*CM)-.06,.20,-3.0,30);if(e.length>6)got.meshes.push(...T().zip(ctx,e,()=>C.right,{metal:hexOf(metal.col),wide:.040}))
 return shiny(got,{shine:.62,rough:.34})}
SI.wear.outer_leather_jacket.layer=40
/* A training jacket with stripes down the sleeves, or a college jacket with leather sleeves, striped ribbing and a letter. */
const ribMap=new Map(),stripesIn=(c,c2)=>{const k=c+c2;let m=ribMap.get(k);if(!m){m=new OffscreenCanvas(8,128);const g=m.getContext('2d');g.fillStyle=c;g.fillRect(0,0,8,128);g.fillStyle=c2;g.fillRect(0,34,8,20);g.fillRect(0,74,8,20);ribMap.set(k,m)}return m}
SI.wear.outer_track_jacket=(ctx,o)=>{const college=o.make==='college',K=T().size(ctx),got=casual(ctx,o,{make:'blouson',collar:college?'rib':'stand',closure:college?'snaps':'zip',open_cm:college?17:10,pockets:false,bulk:college?.5:.3,cloth:{name:college?'vadmal':'jersey',col:from(college?['#1f3a5f','#6b1f26','#1f4a3a']:['#1f2a44','#23262c','#a8322c','#1f5a46'],ctx.rnd('track'))}}),two=college?ctx.fabric(o.trim?.name||'leather',{col:'#e6dcc6',...o.trim,name:undefined,id:26}):second(ctx,o,26,'#ece8dc','jersey');const m=got.meshes[0],W=.050*K,rows=clamp(Math.round(num(o.stripes,3)),0,4),side=q=>Math.min((Math.abs(q[0])-1.68)*.772+(q[1]-5.25)*.636+.02,5.75-q[1],down(q)+.62);if(college)got.meshes.splice(0,1,...parted(ctx,m,PATTERNS.sleeves,two,{lie:0,free:10}));else if(rows){const q=measured(ctx,m,[q=>q[2],side],{lie:0,free:2}),[plain,outer]=slice(q,1,[0],m.mat,two);got.meshes.splice(0,1,...joined([plain,...slice(outer,0,range(rows*2,j=>.20+((j>>1)-(rows-1)/2)*W*3.6+(j%2?W:-W)),m.mat,two)]))}if(!college)shiny(got,{shine:.24,rough:.5});if(college&&PRINTS[o.picture||'word'])got.meshes.push(...onFront(ctx,printMat(ctx,o.picture||'word',{col:'#e6dcc6',...o.print,text:o.text||'L'},60,'felt'),got.meshes.slice(0,2),{x:.78,y:4.55,w:.8,h:.8,lift:.012}));return got}
SI.wear.outer_track_jacket.layer=40
/* The vest of roads and building sites: bright cloth, two bands round the body and one over each shoulder that throw the light back. */
SI.wear.outer_safety_vest=(ctx,o)=>{const K=T().size(ctx),got=casual(ctx,{...o,sleeveless:true},{make:'fleece',collar:'none',closure:'zip',open_cm:15,pockets:false,bulk:.05,cloth:{name:'jersey',col:from(['#d8e62c','#f07a1c'],ctx.rnd('hivis'))}}),silver={...ctx.fabric(o.trim?.name||'shell',{col:'#c9cdcb',...o.trim,name:undefined,id:26}),shine:.75,rough:.32},bind=ctx.fabric('twill',{col:o.lining?.col||T().shade(hexOf(got.meshes[0].mat&&(o.cloth?.col||'#8a8a30')),.55),...o.lining,name:undefined,id:33}),w=.25*K
 sleeveless(ctx,got,bind,{w:.10,thick:.014});const base=got.body.mat,body=measured(ctx,got.body,[q=>q[1],q=>Math.abs(q[0])]),low=slice(body,0,[3.45-w/2,3.45+w/2,4.10-w/2,4.10+w/2],base,silver),top=low.pop(),two=joined([...low,...slice(top,1,[.95-w/2,.95+w/2],base,silver)]);got.meshes.splice(0,1,...two.map(m=>T().solidify(m,.014)))
 // the neck and the fronts are bound too
 const F=T().facing(ctx),E0=T().trim({...got.body,p:got.body.p.slice()},q=>Math.abs(q[0])<1&&q[1]>3,{soft:1});if(E0){const E=T().frontEdge(E0,F,K),t=T().table(ctx,E,{h:.09*K,cols:150,closed:false,want:(q,n,k,s,tn)=>T().beyond(q,n,tn)});got.meshes.push(T().sweep(ctx,t,T().LIP(.022),{mat:bind,face:p=>unit(add(T().outward(ctx)(p),ctx.fig.chest.front,.6))}))}
 delete got.body;return got}
SI.wear.outer_safety_vest.layer=48
/* A scarf of winter: knitted or woven, wound round and hanging, or a closed loop. */
/* A loop wound twice. Flatten the knit against the collar. The two
   passes cross on one shoulder and dip at different places in front. */
const loopScarf=(ctx,o,c)=>{
 const K=T().size(ctx),r=clamp(num(o.height_cm,6.5),3,12)*.47*CM*K
 const mat=ctx.fabric(c.name,{...c,name:undefined,id:23}),phase=ctx.rnd('loop')()*TAU,meshes=[]
 const N=96,M=48
 for(const upper of[1,0]){
  const depth=upper?.34:.78,turn=upper?.24:-.16
  let P=range(N,i=>{
   const a=i/N*TAU,f=Math.cos(a+turn),y=(upper?6.10:6.04)-depth*smooth(.02,1,f)+.115*Math.sin(2*a+phase)
   return ctx.round(a,y,r*.43).at
  })
  for(let t=0;t<6;t++){
   P=P.map(p=>{
    const d=ctx.solid.at(...p)-r*.46
    return d<0?add(p,ctx.solid.out(...p),-d):p
   })
   P=even(P,3,true)
  }
  let Q=P.map(p=>{
   const d=sub(p,ctx.fig.joints.neck)
   return unit(add(unit([d[0],.28*K,d[2]]),ctx.solid.out(...p),.32))
  })
  for(let k=0;k<8;k++)Q=Q.map((v,i)=>unit(add(add(v,Q[(i+N-1)%N],.5),Q[(i+1)%N],.5)))
  const rows=P.map((p,i)=>{
   const a=i/N*TAU,t=unit(sub(P[(i+1)%N],P[(i+N-1)%N])),n=unit(sub(Q[i],mul(t,dot(Q[i],t)))),b=cross(t,n)
   const twist=.25*Math.sin(a*2+phase)+.11*Math.sin(5*a-turn)
   const width=1.08+.18*Math.sin(a*3+phase)+.08*Math.cos(a*7)
   return range(M,j=>{
    const g=PI+j/M*TAU,u=Math.sin(g),v=Math.cos(g)
    const crease=Math.sin(4.6*u+2*twist+upper*2+a)
    const h=.43*v+.16*crease+.056*Math.cos(10*u-3*a)+(twist+.24)*u
    return add(add(p,n,r*h),b,r*u*width)
   })
  })
  rows.push(rows[0])
  const m=SI.grid(rows,{closed:true,mat}),nn=SI.meshNormals(m)
  let q=0
  for(let j=0;j<M;j++)q+=dot(at3(nn,j),sub(at3(m.p,j),P[0]))
  if(q<0)H().flip(m)
  m.n=null;meshes.push(m);SI.wearOn(ctx,m)
 }
 return{meshes,solid:[]}}
SI.wear.neck_scarf=(ctx,o)=>{const how=o.how||'wound',c={name:'knit',col:from(['#8a2f2f','#2b3550','#6d6a63','#c9a24a','#3f5141'],ctx.rnd('scarf')),...o.cloth};if(how==='loop')return loopScarf(ctx,o,c);return SI.wear.neck_cloth(ctx,{turns:2,height_cm:num(o.height_cm,6.5),knot:{wound:'loose',tucked:'tucked'}[how]||'loose',ends_cm:how==='wound'?num(o.ends_cm,28):0,...o,cloth:c})}
SI.wear.neck_scarf.layer=o=>o.how==='tucked'?38:60

/* ================================================================== the head */
const TW=(ctx,o,key,col,id,name='twill')=>H().stuff(ctx,o,key,name,{col,id,...(name==='twill'?{scale:.6}:{})})
const ringAt=(s,a,e,h,k=1)=>{const q=s.ring(a)*k+e;return s.world(Math.sin(a)*q,h,Math.cos(a)*q)}
const panels=(n,per)=>range(n,i=>per.map(p=>(i+p)/n*TAU-PI)).flat()
const PER=[0,.03,.08,.17,.30,.42,.5,.58,.70,.83,.92,.97]
/* ------------------------------------------------------------------ knitted cap */
SI.wear.head_beanie=(ctx,o)=>{const S=H().headOf(ctx).S,cuff=num(o.cuff_cm,6)*CM*S,sl=clamp(num(o.slouch,.2)),gap=num(o.brow_gap_cm,1.2)*CM,r=ctx.rnd('beanie'),ph=r()*40,n3=ctx.noise3,col=H().colOf(o,'cloth',from(['#23262c','#7a2f2b','#2b3550','#6d6a63','#c08a3c'],r)),n=o.stitch==='wide'?2:1,fine=o.stitch==='smooth',g=n>1?26:34
 const s=H().seat(ctx,{gap,back:7.30,tilt:(r()-.5)*4,side:1,ease:.035}),edge=H().overEars(.15*S,.51),name=o.cloth?.name&&/knit|jersey|rib|islender|fair|lusek|fleece/.test(o.cloth.name)?o.cloth.name:fine?'knit-fine':'rib',mk=(c,id)=>ctx.fabric(name,{...(name==='rib'?{rib:[n,n],gauge:[g,Math.round(g*1.3)]}:{gauge:[g,Math.round(g*1.3)]}),...o.cloth,name:undefined,col:c,id}),mat=mk(col,40),trim=o.trim?.col?ctx.fabric(name,{...(name==='rib'?{rib:[n,n],gauge:[g,Math.round(g*1.3)]}:{gauge:[g,Math.round(g*1.3)]}),...o.trim,name:undefined,id:43}):{...mat,id:43}
 const F=H().skullForm(ctx,s,{edge,lift:(t,a)=>.055+.05*smooth(.1,.5,t)+sl*(.26*smooth(.25,.90,t)+.16*smooth(.15,.5,t)*smooth(1,.55,t)*(.5-.5*Math.cos(a)))}),round=5.2,per=2*n/g,nr=Math.round(round/per),A=fine?96:nr*5,rise=fine?0:.008*S*(n>1?1.35:1)
 const rib=a=>{const p=wave((a+PI)/TAU*nr,1);return p<.6?Math.sin(p/.6*PI)**.7:-.5*Math.sin((p-.6)/.4*PI)},at=(a,t,h=0)=>{const back=sl*.56*S*smooth(.35,1,t),w=n3(Math.sin(a)*1.7+ph,t*2.6,Math.cos(a)*1.7)-.5,fold=sl*.22*(n3(Math.sin(a)*1.1+ph,t*5.5,Math.cos(a)*1.1+9)-.5)*smooth(.30,.55,t)*smooth(1,.85,t);return add(add(F.at(a,t,h+(w*.06+fold)*S*smooth(0,.3,t)+rib(a)*rise*smooth(.85,.38,t)-.058*S*(.5+.5*Math.cos(a*6+ph))*smooth(.45,.88,t)*smooth(1,.84,t)),s.fr,-back),s.up,-back*.35)}
 const cols=H().cols,Tn=56,body=H().tubeUV(SI.grid(range(Tn,(j,t)=>cols(A,a=>at(a,t))),{closed:true,mat}),round),meshes=[H().done(body)],strands=[]
 if(cuff>.05){const th=1/(1.42*s.mean),PR=[[.10,.012],[-.015,.020],[-.040,.045],[-.030,.080],[.03,.100],[.20,.104],[.42,.100],[.64,.100],[.84,.100],[.94,.096],[.99,.082],[1.0,.060],[.96,.036],[.84,.028]],m=SI.grid(PR.map(([v,h],i)=>cols(A,a=>{const b=1+.10*(n3(Math.sin(a)*1.6+ph,2,Math.cos(a)*1.6)-.5),sw=(n3(Math.sin(a)*2.2+ph,v*2+9,Math.cos(a)*2.2)-.5)*.045*smooth(0,.5,v);return add(F.at(a,Math.max(0,v*b)*cuff*th,(h-.018)*S+sw*S+(i>2&&i<11?rib(a)*rise*1.15:0)),s.up,Math.min(0,v)*.5*S)})),{closed:true,mat:trim});meshes.push(H().done(H().tubeUV(m,round)))}
 if(o.pompom){const c=o.pompom_cloth?.col||(typeof o.pompom==='object'&&o.pompom.col)||o.trim?.col||T().shade(hexOf(col),1.25),R=num(o.pompom_cm,6)*CM/2*S,top=at(0,1,R*.55),m=ctx.fabric('felt',{...o.pompom_cloth,name:undefined,col:c,id:46});meshes.push(H().done(SI.button(top,s.up,R*.42,1,m)),H().done(SI.button(top,mul(s.up,-1),R*.42,1,m)));strands.push(H().strands(9000,5,ctx.rnd('pompom'),hexOf(c),(i,q)=>{const d=unit([SI.normal(q),SI.normal(q),SI.normal(q)]),b=[SI.normal(q),SI.normal(q)-.4,SI.normal(q)];let p=add(top,d,R*.25);return{pts:range(5,k=>{p=k?add(p,unit(add(d,b,.10*k)),R*.75*(.85+.2*q())/4):p;return p}),w:.0065*S,tone:.72+.45*q()}},{kind:'wool',id:46}))}
 H().coverPlane(ctx,s,edge);return{meshes,strands,solid:[body,...(cuff>.05?[meshes[1]]:[])]}}
/* ------------------------------------------------------------------ baseball cap: six panels, a button, eyelets, a curved visor with rows of stitching, a strap behind */
SI.wear.head_baseball_cap=(ctx,o)=>{const S=H().headOf(ctx).S,r=ctx.rnd('ballcap'),ph=r()*40,n3=ctx.noise3,t0={front:0,back:PI,side:.75*(r()<.5?1:-1)}[o.turned||'front']??0,back=Math.abs(t0)>2,visor=num(o.visor_cm,7)*CM*S,bend=clamp(num(o.visor_bend,.5)),high=clamp(num(o.front_high,.5)),col=H().colOf(o,'cloth',from(['#23304d','#23262c','#7a2f2b','#3f5141','#b0a184'],r))
 const s=H().seat(ctx,{gap:back?.34:.24,back:back?7.54:7.45,tilt:(r()-.5)*2.5,side:1,ease:.045}),loc=a=>{const d=a-t0;return Math.atan2(Math.sin(d),Math.cos(d))},gapA=.34,arch=a=>{const d=Math.abs(Math.abs(loc(a))-PI);return d<gapA?.40*S*Math.sqrt(1-(d/gapA)**2):0},ear=H().overEars(.054*S,.43),F=H().skullForm(ctx,s,{blur:5,edge:ear,lift:(t,a)=>{const f=Math.max(0,Math.cos(loc(a)))**1.5;// Fullness over the temples. The stiff front rises from the bill, then rounds off well below the button.
  const crown=.10+.14*high*f,side=smooth(.52,1.22,Math.abs(loc(a)))
  return S*(.042+.036*(1-t)+crown*Math.sin(PI*t**.74)**1.55*(1-.45*t)
   +side*.008*Math.sin(34*t+4*Math.abs(loc(a))+ph)*smooth(0,.15,t)*smooth(.43,.17,t))}})
 const mat=TW(ctx,o,'cloth',col,40),front=o.front?.col?ctx.fabric(o.front.name||'twill',{scale:.6,...o.front,name:undefined,id:41}):{...mat,id:41},vm=o.trim?.col?ctx.fabric(o.trim.name||'twill',{scale:.6,...o.trim,name:undefined,id:44}):{...mat,id:44},dark=ctx.fabric('twill',{col:T().shade(hexOf(col),.6),id:42}),thread=T().shade(hexOf(o.trim?.col||col),1.20)
 const N=6,pf=(a,t)=>{const x=wave((loc(a)+PI)/TAU*N,1),d=Math.min(x,1-x)*TAU/N*s.mean;return(-.022*Math.exp(-d/.026)+.017*Math.sin(PI*x))*smooth(0,.10,t)*smooth(.90,.73,t)*S},at=(a,t,h=0)=>{const u=arch(a)/(1.42*s.mean),q=u+(1-u)*t;return F.at(a,q,h+pf(a,q)+(n3(Math.sin(a)*2+ph,q*3,Math.cos(a)*2)-.5)*.022*S*smooth(0,.2,q)*smooth(-.4,.4,-Math.cos(loc(a))+.5))}
 const A=panels(N,PER).map(a=>a+t0),Tn=30,meshes=[],strands=[],rows=(cs)=>range(Tn,(j,t)=>cs.map(a=>at(a,t*.995)))
 // the two front panels, and the four behind them
 const ring=[...A,A[0]+TAU],pf0=PER.length*2,pf1=PER.length*4;const frontA=ring.slice(pf0,pf1+1),rest=[...ring.slice(pf1),...ring.slice(1,pf0+1).map(a=>a+TAU)];for(const[cs,m]of[[frontA,front],[rest,mat]]){const g=H().felt(rows(cs),.022*S,{mat:m,closed:false,lip:[1,0]});meshes.push(...g)}
 for(let i=0;i<N;i++){const a=i/N*TAU-PI+t0,da=.031*S/s.mean;for(const d of[-1,1])strands.push(T().thread([range(40,(j,t)=>at(a+d*da*mix(1,1.9,t*t),mix(.012,.93,t),.005*S))],{col:thread,w:.0035*S}));/* an eyelet in each panel */const b=a+PI/N,q=at(b,.60,.004),nn=unit(sub(q,s.O));meshes.push(SI.tube(range(17,k=>{const e=k/16*TAU,u=unit(cross(s.up,nn)),v=cross(nn,u);return add(add(q,u,Math.cos(e)*.028*S),v,Math.sin(e)*.028*S)}),.0085*S,{sides:6,mat:dark}));meshes.push(H().done(SI.button(add(q,nn,-.004),nn,.024*S,.12,{kind:'linen',col:[.01,.01,.01],shine:0,rough:1,id:42})))}
 meshes.push(H().done(SI.button(at(0,1,.004),s.up,.074*S,.65,{...vm,id:45})))
 // Cut the stiff bill from the band's own curve. Both faces tuck
 // into it at the corners, where length and camber vanish together.
 const Am=rad(57),forward=s.dir(t0),slope=Math.asin(dot(forward,s.head.H.up))+rad(15)
 const vp=(x,q)=>{
  const b=t0+Am*x,base=at(b,0,-.013*S),f=unit(lerp(s.dir(b),forward,.86))
  const reach=visor*Math.max(0,1-Math.abs(x)**3.6)**.58*q
  const crown=.035*S*(1-x*x)+.22*bend*(.35-1.6*x*x)*reach
  return add(add(base,f,reach*Math.cos(slope)),s.up,crown-reach*Math.sin(slope))
 }
 // The binding runs continuously from the top of the bill to its lining.
 const vr=range(20,(j,t)=>range(101,(i,u)=>vp(2*u-1,1-t)))
 const normals=SI.meshNormals(SI.grid(vr)),rBill=.016*S
 const normal=(i,j)=>at3(normals,j*vr[0].length+i)
 const inside=vr.map((row,j)=>row.map((p,i)=>add(p,normal(i,j),-2*rBill))).reverse()
 const rim=range(5,k=>vr[0].map((p,i,row)=>{
  const n=normal(i,0),d=unit(cross(sub(row[Math.min(row.length-1,i+1)],row[Math.max(0,i-1)]),n))
  const a=(k+1)*PI/6
  return add(add(p,n,-rBill*(1+Math.cos(a))),d,rBill*Math.sin(a))
 }))
 const lining=o.lining?.col?ctx.fabric('twill',{scale:.6,...o.lining,name:undefined,id:46}):{...vm,id:46}
 const vis=[H().done(SI.grid([inside[inside.length-1],...rim,...vr],{mat:vm})),H().done(SI.grid(inside,{mat:lining}))]
 meshes.push(...vis)
 // Two shallow rows of topstitching, set back from the bound edge.
 for(const j of [2,3]){
  const line=vr[j].map((p,i)=>add(p,normal(i,j),.002*S)).slice(j*2,-j*2)
  strands.push(T().thread([line],{col:thread,w:.002*S}))
 }
 // a strap across the opening behind
 {const M=26,P=range(M,i=>{const a=t0+PI+(i/(M-1)*2-1)*(gapA*1.12);return a});meshes.push(H().done(SI.grid([[-.004,.0],[0,.012],[.03,.016],[.10,.016],[.13,.012],[.134,0]].map(([h,e])=>P.map(a=>ringAt(s,a,.030*S+e*S,h*S+.01*S))),{mat:{...vm,id:47}})));const b=ringAt(s,t0+PI+.10,.052*S,.075*S);if(o.metal!==false)meshes.push(SI.tube(range(29,k=>{const e=k/28*TAU,u=unit(cross(s.up,s.dir(t0+PI)));return add(add(b,u,H().pw(Math.cos(e),.4)*.075*S),s.up,H().pw(Math.sin(e),.4)*.085*S)}),.011*S,{sides:6,mat:T().metalOf(ctx,o,'silver',48)}))}
 // what is sewn or printed on the front
 if(PRINTS[o.picture]&&!back){const w=num(o.picture_cm,6)*CM*S,n=26,ch=.235,m=SI.grid(range(n,j=>range(n,i=>{const u=i/(n-1)-.5,v=.5-j/(n-1),a=t0+u*w/(s.mean*1.02),t=ch+v*w/(1.42*s.mean);return at(a,t,.012*S)})),{mat:printMat(ctx,o.picture,{col:'#ece8dc',...o.print,text:o.text||(o.picture==='word'?'A':undefined)},60,'felt')});for(let j=0;j<n;j++)for(let i=0;i<n;i++){m.uv[(j*n+i)*2]=i/(n-1);m.uv[(j*n+i)*2+1]=1-j/(n-1)}meshes.push(H().done(H().flipIf(m,s.O,s.dir(t0))))}
 H().coverPlane(ctx,s,a=>arch(a)+ear(a)-.17*S*smooth(.28,.78,Math.cos(loc(a))));return{meshes,strands,solid:[meshes[0],meshes[1],vis[0]]}}
/* ------------------------------------------------------------------ bucket hat: a soft crown with a flat top and a stitched brim that slopes down all round */
SI.wear.head_bucket_hat=(ctx,o)=>{const S=H().headOf(ctx).S,r=ctx.rnd('bucket'),ph=r()*40,n3=ctx.noise3,brim=num(o.brim_cm,6)*CM*S,slope=rad(clamp(num(o.brim_deg,42),5,70)),col=H().colOf(o,'cloth',from(['#b0a184','#23262c','#4a678c','#5e6b5a'],r)),s=H().seat(ctx,{gap:.28,back:7.61,tilt:(r()-.5)*4,side:1,ease:.062}),Hc=Math.max(num(o.crown_h,8)*CM*S,s.top+.045*S),mat=TW(ctx,o,'cloth',col,40),fuzzy=/fleece|sheepskin|fur/.test(o.cloth?.name||''),thread=T().shade(hexOf(col),.72),C=96
 const w=(a,h,k=1)=>(n3(Math.sin(a)*2+ph,h*2.4,Math.cos(a)*2)-.5)*k,prof=[[0,.02],[.0,.18],[-.012,.40],[-.035,.62],[-.075,.80],[-.125,.91],[-.20,.975],[-.30,1.0]],pt=(a,e,h,k=1)=>{const f=k*(s.ring(a)+e*S);return s.world(Math.sin(a)*f,h,Math.cos(a)*f)},rows=range(20,i=>{const f=SI.curve(prof.map(q=>[q[0],q[1],0])),[e,v]=f(i/19);return H().cols(C,a=>pt(a,e+w(a,v*Hc,.07)*smooth(0,.3,v),v*Hc+.075*S*w(a,9)*smooth(.6,1,v)))});for(const q of[.82,.64,.44,.22,0])rows.push(H().cols(C,a=>pt(a,-.30,Hc+(1-q)*.012*S+w(a,3,.05)*S*q*(1-q)*2,q)))
 const crown=H().done(SI.grid(rows,{closed:true,mat}));SI.settle(ctx.bare,crown,.03);crown.n=null;H().done(crown);const lay=(a,q)=>{const v=q*brim,k=1+.33*w(a,1),e=(.002*S+v*Math.cos(slope*k))/S,h=.03*S-v*Math.sin(slope*k)-.065*S*q*w(a,5,2);return pt(a,e,h)},br=H().felt(range(13,j=>H().cols(C,a=>lay(a,1-j/12))),.026*S,{mat:{...mat,id:44},lining:o.lining?.col?ctx.fabric(o.lining.name||'poplin',{...o.lining,name:undefined,id:46}):{...mat,id:46},lip:[1,0]}),meshes=[crown,...br],strands=[]
 if(!fuzzy){for(let q=.95;q>.1;q-=.135)strands.push(T().thread([[...H().cols(120,a=>add(lay(a,q),s.up,.006*S))]],{col:thread,w:.0032}));for(const v of[.10,.90])strands.push(T().thread([H().cols(110,a=>pt(a,v<.5?.008:-.112,v*Hc))],{col:thread,w:.0032}))}
 else strands.push(H().pelt(ctx,'bucket',16000,(u,v)=>{const a=(u*2-1)*PI;if(v<.42){const q=v/.42;return{p:lay(a,q),n:unit(add(s.up,s.dir(a),.6)),along:unit(add(s.dir(a),s.up,-.5))}}const t=(v-.42)/.58*20,i=Math.min(18,Math.floor(t)),row=rows[i],c=Math.floor(u*C)%C;return{p:row[c],n:s.dir(a),along:mul(s.up,-1)}},{long:.09*S,lie:.4,col:hexOf(col),w:.0044,curl:.6}))
 if(o.band??o.trim?.col){const bm=ctx.fabric(o.trim?.name||'ribbon',{width:.32,col:T().shade(hexOf(col),.45),...o.trim,name:undefined,id:43}),K=[[.03,.006],[.03,.016],[.10,.020],[.30,.018],[.34,.012],[.345,.0]];meshes.push(H().done(SI.grid(K.map(([h,e])=>H().cols(C,a=>pt(a,e-.012*h,h*S))),{closed:true,mat:bm})))}
 H().coverPlane(ctx,s,()=>-brim*Math.sin(slope)*.35);return{meshes,strands,solid:[crown,br[0]]}}
/* ------------------------------------------------------------------ helmets: bicycle (long openings), hard_hat (ridges and a small peak), riding (velvet, a peak and a button), motorcycle (three quarters, over the ears), skate (round, a few holes) */
SI.wear.head_helmet=(ctx,o)=>{const kind=o.make||'bicycle',S=H().headOf(ctx).S,h=H().headOf(ctx),col=H().colOf(o,'cloth',{bicycle:'#c8452f',hard_hat:'#e8c22c',riding:'#1f2230',motorcycle:'#e9e4d6',skate:'#2f6f6a'}[kind]),thickS={bicycle:.24,hard_hat:.26,riding:.16,motorcycle:.27,skate:.20}[kind]*S,s=H().seat(ctx,{gap:{bicycle:.24,hard_hat:.20,riding:.16,motorcycle:.20,skate:.18}[kind],back:{bicycle:7.45,hard_hat:7.61,riding:7.20,motorcycle:6.95,skate:7.15}[kind],ease:.07,order:3})
 const side=(a,k,w)=>H().overEars(k,w)(a),edge=a=>(kind==='motorcycle'?-1.0*smooth(.72,1.0,Math.abs(a))*smooth(PI+.4,2.2,Math.abs(a)):kind==='riding'||kind==='skate'?-side(a,-.02,.4)*S:kind==='bicycle'?side(a,.14,.5)*S:side(a,.05,.5)*S),F=H().skullForm(ctx,s,{edge,blur:14,lift:(t,a)=>thickS+(kind==='bicycle'?.10*S*Math.max(0,-Math.cos(a))*Math.sin(PI*t)+.03*S*Math.sin(PI*t):kind==='hard_hat'?.05*S*Math.sin(PI*t):0)})
 const base=ctx.fabric(kind==='riding'?'velvet':'plastic',{...o.cloth,name:undefined,col,id:40}),shell=kind==='riding'?base:{...base,shine:kind==='bicycle'?.55:.8,rough:kind==='bicycle'?.32:.20},trim=ctx.fabric('plastic',{col:kind==='riding'?'#17181c':'#23262c',...o.trim,name:undefined,id:43}),web=ctx.fabric('braid',{metal:false,col:'#23262c',...o.strap,name:undefined,id:45}),C=kind==='bicycle'?220:140,R=kind==='bicycle'?80:46,meshes=[],strands=[]
 // the long openings of a cycling helmet, in rows from front to back: seen from above, across x and along z
 const vents=kind==='bicycle'?[[0,.30,.50,.105],[0,-.42,.34,.095],[.36,.42,.36,.085],[.36,-.36,.36,.085],[.66,.30,.30,.070],[.64,-.34,.30,.070]].flatMap(v=>v[0]?[v,[-v[0],...v.slice(1)]]:[v]):kind==='skate'?[[.22,.10,.075,.065],[.22,-.32,.075,.065],[.5,.0,.075,.065]].flatMap(v=>[v,[-v[0],...v.slice(1)]]):[],hole=(a,t)=>{const x=Math.sin(a)*Math.cos(t*PI/2)**.85,z=Math.cos(a)*Math.cos(t*PI/2)**.85;let k=0;for(const[vx,vz,l,w]of vents){const c=vx*(1-.10*Math.abs(z-vz)),d=Math.hypot(Math.max(0,Math.abs(z-vz)-l+w)/w,(x-c)/w);k=Math.max(k,smooth(1.12,.86,d))}return k}
 const ridge=(a,t)=>{if(kind!=='hard_hat')return 0;const x=Math.sin(a)*Math.cos(t*PI/2),k=smooth(.06,.30,t);return(.055*smooth(.085,.055,Math.abs(x))+.032*smooth(.05,.03,Math.abs(Math.abs(x)-.26)))*S*k},pt=(a,t,e=0)=>F.at(a,t,ridge(a,t)-hole(a,t)*thickS*.85+e),rows=range(R,(j,t)=>H().cols(C,a=>pt(a,t))),m=SI.grid(rows,{closed:true,mat:shell});m.c=new Float32Array(m.p.length).fill(1);if(vents.length)for(let j=0;j<m.rows;j++)for(let i=0;i<m.cols;i++){const k=mix(1,.05,hole((i%C)/C*TAU-PI,j/(R-1)));m.c.fill(k,(j*m.cols+i)*3,(j*m.cols+i)*3+3)}meshes.push(H().done(m))
 // the edge: a rounded rim that turns in to the head
 meshes.push(H().done(SI.grid([[.012,.004],[-.004,.012],[-.022,.004],[-.030,-.04],[-.022,-.5],[-.008,-.95]].map(([v,e])=>H().cols(C,a=>add(F.at(a,0,e>0?e*S:e*thickS*1.0),s.up,v*S))),{closed:true,mat:trim})))
 const peak=(long,Am,beta,mat,t=.02)=>{const vp=(a,q)=>{const L=long*Math.max(0,1-Math.abs(a/Am)**2.4)**.6,f=unit(lerp(s.dir(a),s.fr,.6)),b=add(F.at(a,.0,.0),s.up,.03*S);return add(add(b,f,L*q*Math.cos(beta)),s.up,-L*q*Math.sin(beta)-L*.18*(a/Am)**2*q)};meshes.push(...H().felt(range(8,j=>range(41,i=>vp((i/20-1)*Am,1-j/7))),t*S,{mat,closed:false,lip:[1,0]}))}
 if(kind==='hard_hat')peak(num(o.visor_cm,6)*CM*S,rad(75),rad(21),{...shell,id:44},.028);if(kind==='riding'){peak(num(o.visor_cm,4.5)*CM*S,rad(58),rad(26),{...shell,id:44},.03);meshes.push(H().done(SI.button(F.at(0,1,.004),s.up,.06*S,.6,{...shell,id:46})));const rm=ctx.fabric('ribbon',{width:.2,col:o.trim?.col||'#17181c',id:43});meshes.push(H().done(SI.grid([[.02,.004],[.03,.014],[.16,.014],[.17,.004]].map(([v,e])=>H().cols(C,a=>add(F.at(a,0,e*S),s.up,v*S))),{closed:true,mat:rm})))}
 if(kind==='motorcycle'){// a rubber edge round the face, snaps for the visor over the brow
  for(const a of[-.55,0,.55]){const p=F.at(a,.16,.006);meshes.push(H().done(SI.button(p,unit(sub(p,s.O)),.045*S,.6,T().metalOf(ctx,o,'silver',47))))}if(o.visor){const g={kind:'glass',col:linear(hexOf(o.visor.col||'#8a7a5a')),shine:.9,rough:.12,sheer:clamp(num(o.visor_sheer,.55)),id:56,shadow:false},v=SI.grid(range(16,(j,t)=>range(41,i=>{const a=(i/20-1)*1.15,p=F.at(a,.16,.02*S);return add(add(p,s.up,-t*1.35*S),s.fr,.22*S*Math.sin(t*1.7)*Math.cos(a))})),{mat:g});meshes.push(H().done(H().flipIf(v,s.O,s.fr)))}}
 // a stripe over the top in the second colour of the shell
 if(o.stripe){const w=num(o.stripe_cm,5)*CM*S/2,g=SI.grid([...range(26,(j,t)=>range(9,i=>{const x=(i/4-1)*w,q=t*1.0,rr=Math.max(.02,Math.cos(q*PI/2))*s.mean,a=Math.atan2(x,rr);return pt(a,q*.985,.008*S)})),...range(26,(j,t)=>range(9,i=>{const x=(i/4-1)*w,q=1-t,rr=Math.max(.02,Math.cos(q*PI/2))*s.mean,a=PI-Math.atan2(x,rr);return pt(a,q*.985,.008*S)}))],{mat:{...ctx.fabric('plastic',{col:against(col),...(typeof o.stripe==='object'?o.stripe:{}),name:undefined,id:41}),shine:.7,rough:.25}});meshes.push(H().done(H().flipIf(g,s.O,s.up)))}
 // the straps: two on each side that meet under the ear and go on to a buckle beside the chin
 if(o.strap!==false&&(kind!=='hard_hat'||o.strap)){const N=(x,y,z,g=.03)=>{const q=ctx.fig.near([x,y,z]);return add(q.at,q.n,g)},wide=.15*S;for(const e of[1,-1]){const j=N(e*.80,6.78,.58,.05),up1=F.at(e*1.05,.02,-thickS*.5),up2=F.at(e*2.0,.02,-thickS*.5),chin=N(0,6.07,1.0,.03),go=(P,m=web,w=wide)=>meshes.push(band(ctx,even(SI.resample(P,26),2),w,m,{thick:.012,gap:.022,solid:ctx.bare,stiff:4}).mesh);if(kind!=='riding')go([up2,lerp(up2,j,.55),j]);go([up1,N(e*.90,7.15,.82,.05),j]);go([j,N(e*.66,6.42,.72,.03),N(e*.38,6.16,.92,.03),chin]);const b=N(e*.58,6.32,.80,.075);if(e>0){const n=unit(sub(b,ctx.fig.joints.head));meshes.push(H().done(SI.button(b,n,.10*S,.35,trim)))}}}
 H().coverPlane(ctx,s,a=>edge(a)+.02);return{meshes,strands,solid:[meshes[0]]}}
/* ------------------------------------------------------------------ the cook's hat: a stiff band and a soft pleated crown */
SI.wear.head_chef_hat=(ctx,o)=>{const S=H().headOf(ctx).S,r=ctx.rnd('chef'),ph=r()*30,n3=ctx.noise3,bh=num(o.band_cm,7)*CM*S,tall=num(o.crown_h,16)*CM*S,puff=clamp(num(o.puff,.6)),n=Math.round(num(o.pleats,26)),s=H().seat(ctx,{gap:.30,back:7.45,tilt:(r()-.5)*4,side:1,ease:.045}),mat=H().stuff(ctx,o,'cloth','poplin',{col:'#f1efe8',id:40}),bm=o.band?.col?ctx.fabric(o.band.name||'poplin',{...o.band,name:undefined,id:43}):{...mat,id:43},C=n*10,pt=(a,e,h,k=1)=>{const f=k*(s.ring(a)+e);return s.world(Math.sin(a)*f,h,Math.cos(a)*f)},top=Math.max(tall,s.top+.25*S),lean=[(r()-.5)*.25*S,-.10*S]
 const bandM=H().done(SI.grid([[.0,-.012],[-.006,.004],[.01,.014],[.5,.016],[.99,.014],[1.0,.004],[.98,-.02]].map(([v,e])=>H().cols(120,a=>pt(a,e*S,v*bh))),{closed:true,mat:bm})),rows=range(40,(j,t)=>{const h=mix(bh*.92,top,Math.min(1,t/.72)),k=t<.72?1:Math.sqrt(Math.max(0,1-((t-.72)/.28)**2))**1.1,b=puff*.62*S*Math.sin(Math.min(1,t/.72)*PI*.62)**1.2;return H().cols(C,a=>{const pl=Math.cos(a*n)*.030*S*mix(1,1.5,smooth(0,.5,t))*(t<.72?1:k),z=(n3(Math.sin(a)*1.5+ph,t*3,Math.cos(a)*1.5)-.5)*.20*S*smooth(.1,.6,t),q=pt(a,(b+pl+z)*1,h+(t>.72?.12*S*Math.sin((t-.72)/.28*PI)-.10*S*((t-.72)/.28)**2:0)+z*.4,k);return add(add(q,s.ri,lean[0]*smooth(0,1,t)),s.fr,lean[1]*smooth(0,1,t))})}),cap=SI.grid(rows,{closed:true,mat});SI.settle(ctx.bare,cap,.03);cap.n=null;H().done(cap);H().coverPlane(ctx,s);return{meshes:[bandM,cap],strands:[],solid:[bandM,cap]}}
/* ------------------------------------------------------------------ bands for the hair: a sweatband, a broad knitted band over the ears, a cloth band from the nape over the crown */
SI.wear.head_hairband=(ctx,o)=>{const kind=o.make||'sweat',S=H().headOf(ctx).S,r=ctx.rnd('hairband'),ph=r()*30,n3=ctx.noise3,C=120,wide=num(o.width_cm,{sweat:5,knitted:9,over:4}[kind])*CM*S,s=kind==='over'?null:H().seat(ctx,{gap:{sweat:.36,knitted:.22}[kind],back:{sweat:7.35,knitted:6.95}[kind],ease:.03}),mat=H().stuff(ctx,o,'cloth',{sweat:'fleece',knitted:'rib',over:'poplin'}[kind],{col:from(['#b8322c','#e9e4d8','#2b3550','#2f6f6a'],r),id:40,...(kind==='knitted'?{rib:[2,2],gauge:[26,34]}:{})}),meshes=[],strands=[]
 if(kind!=='over'){const edge=a=>kind==='knitted'?-H().overEars(.20)(a)*S:0,F=H().skullForm(ctx,s,{edge,lift:()=>.03}),th=1/(1.42*s.mean),fat=.05*S,PR=range(15,(i,k)=>[mix(-.01,1.01,k),Math.sin(PI*clamp(k*.98+.01))**.35]),nz=a=>1+.10*(n3(Math.sin(a)*2+ph,1,Math.cos(a)*2)-.5),m=SI.grid(PR.map(([v,e])=>H().cols(C,a=>F.at(a,clamp(v*wide*nz(a)*th),e*fat-.02))),{closed:true,mat});H().tubeUV(m,5.2);meshes.push(H().done(m));if((o.stripes??o.trim?.col)&&kind==='sweat')for(const v of[.36,.64])meshes.push(H().done(SI.grid([[-.05,.6],[-.045,1.05],[.045,1.05],[.05,.6]].map(([d,e])=>H().cols(C,a=>F.at(a,clamp((v+d)*wide*nz(a)*th),e*fat-.014))),{closed:true,mat:ctx.fabric('jersey',{col:'#2b3550',...o.trim,name:undefined,id:43})})));ctx.cover(p=>{const q=s.local(p),h=q[1]-edge(Math.atan2(q[0],q[2]));return clamp(Math.min(h+.02,wide*.98-h),-1,.3)});return{meshes,strands,solid:[meshes[0]]}}
 // over the crown like a ribbon, behind the ears: it lies on the finished hair and presses it a little
 const c=ctx.skullCentre,G=ctx.fig.head,back=rad(num(o.set_back_deg,12)),ax=unit(add(mul(G.up,Math.cos(back)),G.front,-Math.sin(back))),nrm=unit(cross(G.right,ax)),half=wide/2,N=54,M=7,put=S1=>{const D=range(M,(j,u)=>range(N,(i,k)=>{const q=mix(-1.75,1.75,k),d=unit(add(add(mul(G.right,Math.sin(q)),ax,Math.cos(q)),nrm,(u*2-1)*half/.95*mix(.45,1,smooth(0,.35,Math.min(k,1-k))))),h=S1.hit(add(c,d,3.4),mul(d,-1)),b=ctx.bare.hit(add(c,d,3),mul(d,-1),3),r0=b?3-(b.t??0):.9,skin=b?len(sub(b.at,c)):.9;return{d,r:h?len(sub(h.at,c))+.015:skin+.05}}));let R=D.map(l=>l.map(q=>q.r));for(let n=0;n<8;n++)R=R.map((l,j)=>l.map((v,i)=>{const g=(a,b)=>R[clamp(a,0,M-1)][clamp(b,0,N-1)];return(v*2+g(j,i-1)+g(j,i+1)+g(j-1,i)+g(j+1,i))/6}));const P=(j,i,e=0)=>add(c,D[j][i].d,R[j][i]+e),m=SI.grid([[0,-.05],...range(M,j=>[j,.03*S*Math.cos((j/(M-1)*2-1)*1.3)]),[M-1,-.05]].map(([j,e])=>range(N,i=>P(j,i,e))),{mat});H().done(H().flipIf(m,c,G.up));const ms=[m];if(o.bow){const q=Math.round(N*.68),p=P(M>>1,q,.03*S),out=D[M>>1][q].d;ms.push(...H().bow(ctx,{at:p,out,side:unit(cross(nrm,out)),up:nrm,loop:.42*S,wide:.32*S,tails:[0,0],mat:{...mat,id:44},fall:.1}))}return{meshes:ms}}
 const got=SI.jewels.later(ctx,put);return{meshes:got?.meshes||[],strands,solid:false}}
}
