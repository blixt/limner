/* The reckoning half of tools/from-photo.cjs: from places in a photo to the sliders of world/shapes.cjs. No picture is touched here.

   The way: draw the sitter through the photo's own lens, let THE SAME detector look at photo and drawing, and move the sitter until it finds the same places in both. What a detector always sees a little too high or too wide it sees so in both, and it
   falls out. For every landmark the skin that lies under it on the drawing is looked up (an anchor), and how that piece of skin moves with every slider is known from the library's own points. Then least squares with a pull towards the ordinary: each slider
   costs what it is away from its start, measured by how much people differ in it, so none runs to its end for the sake of one millimetre, and what a photo cannot tell stays ordinary.

     view(meta, box) -> V                 a lens turned to the head: V.m takes a pixel of the new picture to the photo (for {do:'warp'}), V.F its focal length in pixels, V.w, V.h
     camera(V, at, dist) -> spec.frame    the same lens in the library
     basis(who) -> how every slider moves the head (kept on the disk, tools of the engine in node; some minutes the first time)
     solve(photos, state, options) -> state, one step; from-photo.cjs draws and measures between two steps
   Units: dm in the world, pixels in the pictures. */
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{createHash}=require('node:crypto'),S=require('../world/shapes.cjs'),still=require('./still.cjs')
const clamp=(v,a,b)=>v<a?a:v>b?b:v
/* ---------------------------------------------------------------- the lens */
const W=1024,H=1280
/* The box of the face (brow to chin) becomes .29 of the height, a little above the middle. A picture taken from near is not the same as an enlarged one, and a head at the edge of a wide lens is drawn out; so the lens is turned to the head and not cut out. */
exports.view=(meta,box,{w=W,h=H,share=.29,drop=.10}={})=>{const f=meta.focalPx||(meta.focal35||35)/43.267*Math.hypot(meta.w,meta.h),cx=meta.w/2,cy=meta.h/2,F=f*share*h/box[3],a=[box[0]+box[2]/2-cx,box[1]+box[3]*(.5+drop)-cy,f],l=Math.hypot(...a),d=a.map(v=>v/l)
 // the smallest turn that takes the axis (0,0,1) to d
 const[x,y,z]=d,k=1/(1+z),R=[1-x*x*k,-x*y*k,x,-x*y*k,1-y*y*k,y,-x,-y,z],m=[]
 // m = K R K'^-1
 for(let i=0;i<3;i++){const r=[R[i*3]/F,R[i*3+1]/F,R[i*3+2]-(R[i*3]*w/2+R[i*3+1]*h/2)/F];m.push(r)}
 const M=[...m[0].map((v,j)=>f*v+cx*m[2][j]),...m[1].map((v,j)=>f*v+cy*m[2][j]),...m[2]];return{w,h,F,m:M,f,known:!!(meta.focalPx||meta.focal35),aside:Math.acos(z)}}
/* The photo's pixel for a pixel of the view, and back. */
exports.toPhoto=(V,[x,y])=>{const m=V.m,d=m[6]*x+m[7]*y+m[8];return[(m[0]*x+m[1]*y+m[2])/d,(m[3]*x+m[4]*y+m[5])/d]}
exports.camera=(V,at,dist,tilt=0)=>({camera:{at:[at[0],at[1]],dist,tall:V.h*dist/V.F,...(tilt?{tilt}:{})}})
/* ---------------------------------------------------------------- how a head turns (figure.js, nod and sway) */
const rot=(q,a,t,o)=>{const c=Math.cos(t),s=Math.sin(t),x=q[0]-o[0],y=q[1]-o[1],z=q[2]-o[2],d=(a[0]*x+a[1]*y+a[2]*z)*(1-c);return[o[0]+x*c+(a[1]*z-a[2]*y)*s+a[0]*d,o[1]+y*c+(a[2]*x-a[0]*z)*s+a[1]*d,o[2]+z*c+(a[0]*y-a[1]*x)*s+a[2]*d]}
const turnOf=(seat,p)=>{const N=seat.neck,H=seat.head,a=[N[0],0,(N[2]+H[2])/2],o=N.map((v,i)=>v+(H[i]-v)*.45),c=Math.cos(p.yaw),s=Math.sin(p.yaw);return[[[0,1,0],p.yaw,a],[[c,0,-s],p.pitch,o],[[s,0,c],p.roll,o],[[0,1,0],p.turn,[0,0,.2]]]}
const pose=(T,q)=>{for(const[a,t,o]of T)q=rot(q,a,t,o);return q},unpose=(T,q)=>{for(let i=T.length-1;i>=0;i--)q=rot(q,T[i][0],-T[i][1],T[i][2]);return q}
Object.assign(exports,{turnOf,pose,unpose})
/* A place as the lens sees it: across, up and towards it from the place it looks at. */
const seen=(c,q)=>{const t=(c.tilt||0)*Math.PI/180,Y=q[1]-c.at[1];return[q[0]-c.at[0],Y*Math.cos(t)-q[2]*Math.sin(t),Y*Math.sin(t)+q[2]*Math.cos(t)]}
const project=(V,c,q)=>{const[x,y,z]=seen(c,q),k=V.F/(c.dist-z);return[V.w/2+x*k,V.h/2-y*k]}
exports.project=project
/* ---------------------------------------------------------------- the sliders that are asked, and how far people are from the middle of each (in shares of the way to its end) */
const FORM={head:.36,forehead:.36,cheeks:.36,jaw:.36,nose:.38,mouth:.36,eyes:.34,ears:.4,sides:.16,neck:.4},NOT=/^(head\/(leant|drawn|base-)|forehead\/(hair|brow-)|cheeks\/dimples|jaw\/dimple|nose\/(flare)|eyes\/(crease|fold|bags|iris|inner-fold|fold-full|lid|hollow|fold-slant)|ears\/(pointed|round|square|triangle|tubercle|folded|swollen|missing|rim)|neck\/(larynx|cords|throat)|sides\/(droop|crown))/
/* All of them at once: heads thrown with the numbers above look like caricatures, with about half of them like people one meets. */
const WIDE=+(process.env.WIDE||.55)
const FACE=['smile','lip-up','wide','lip-down','cheeks','corner','pressed','pursed','forward','sad','open','frown','raise','worry','raise-outer','squint','wrinkle','sneer'],FACE_SD={smile:.4,'lip-up':.35,wide:.3,'lip-down':.25,cheeks:.3,open:.2,squint:.3,raise:.2,'raise-outer':.12,frown:.2,worry:.12,pressed:.25,pursed:.2,forward:.25,sad:.15,wrinkle:.15,sneer:.1}
/* One word for both eyes or one for each: what people really have uneven. */
const TWO=/^(eyes\/(size|open|outer|inner|height)|ears\/(size|height|out|place|back|tilt)|jaw\/(width|corner-height)|cheeks\/(bones|fullness))$/,TWO_FACE=/^(frown|raise|raise-outer|squint)$/
exports.params=spec=>{const L=[];for(const g of S.groups){const sd=FORM[g.id];if(!sd)continue;for(const k of g.controls){if(k.kind||NOT.test(k.id)||!S.limits(k.id,spec))continue;const l=S.limits(k.id,spec);L.push({id:k.id,lo:l.lo,hi:l.hi,at:l.at,sd:WIDE*sd*(l.lo===0&&l.at===0?.8:1)});if(TWO.test(k.id))L.push({id:k.id,apart:true,lo:-.35,hi:.35,at:0,sd:WIDE*.16})}}
 const E=[];for(const n of FACE){const id='expression/'+n,l=S.limits(id,spec);if(n==='corner'){/* both corners higher is a smile; only the difference is asked */E.push({id,apart:true,lo:-.8,hi:.8,at:0,sd:.2});continue}E.push({id,lo:l.lo,hi:l.hi,at:l.at,sd:FACE_SD[n]});if(TWO_FACE.test(n))E.push({id,apart:true,lo:-.4,hi:.4,at:0,sd:.12})}return{form:L,face:E}}
const nameOf=p=>p.id+(p.apart?'|':'')
exports.nameOf=nameOf
/* {'eyes/size': .2, 'eyes/size|': .05} -> sliders: the second word is how much the sitter's left has more than his right. */
exports.sliders=v=>{const o={};for(const[k,x]of Object.entries(v))if(!k.endsWith('|')){const d=v[k+'|'];if(d){o[k+'@l']=x+d/2;o[k+'@r']=x-d/2}else o[k]=x}for(const[k,d]of Object.entries(v))if(k.endsWith('|')&&v[k.slice(0,-1)]===undefined&&d){const id=k.slice(0,-1),at=S.control(id).at;o[id+'@l']=at+d/2;o[id+'@r']=at-d/2}for(const k in o){const L=S.control(k);o[k]=clamp(o[k],L.lo,L.hi)}return o}
/* ---------------------------------------------------------------- the head in node, without clothes, hair or picture: the points of the figure once the face is made */
let SI=null;const engine=()=>SI??=still.engine()
const headOf=spec=>{const SI=engine(),fig=SI.order.figure({...spec,...spec.body}),ctx={spec,fig,year:spec.year,age:spec.age,female:spec.female>.5,child:spec.age<14,seed:spec.seed>>>0,covers:[],parts:{}};SI.frames(ctx);ctx.rnd=name=>{let h=ctx.seed^0x9e3779b9;for(const c of String(name))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return SI.random(h)};ctx.noise=SI.noise2(ctx.seed^77);ctx.noise3=SI.noise3(ctx.seed^78);ctx.camera=SI.order.camera(spec,fig)
 ctx.skin=SI.cut({p:fig.p,n:fig.n,idx:fig.idx,uv:fig.uv,rest:fig.rest},q=>q[1]-5.5,true);SI.faceparts.traits(ctx);SI.faceparts.form(ctx,ctx.skin);return{p:fig.p,eyes:fig.eyes.map(e=>[...e.c,e.r]),seat:{neck:fig.seat.neck,head:fig.seat.head}}}
exports.headOf=headOf
/* Which points are asked: those of the net refined once (the first ones of the fine net are the same points) on the head and the upper neck. */
let picked=null;exports.points=()=>{if(picked)return picked;const SI=engine(),R=SI.figure.restOf(),I=SI.figure.facesOf(),n=SI.figure.mid||0,all=[],few=[];for(let i=0;i<R.length/3;i++)if(R[i*3+1]>5.7&&Math.abs(R[i*3])<1.05){all.push(i);if(i<n)few.push(i)}
 const at=new Map(all.map((v,k)=>[v,k])),tri=[];for(let t=0;t<I.length;t+=3){const a=at.get(I[t]),b=at.get(I[t+1]),c=at.get(I[t+2]);if(a!==undefined&&b!==undefined&&c!==undefined)tri.push(a,b,c)}
 // the nearest point of the few for every point of all, by its place on the standard head and never across a gap (upper to lower lip): neighbours along the net come first
 const own=new Int32Array(all.length).fill(-1);few.forEach((v,k)=>{own[at.get(v)]=k});for(let go=0;go<6;go++){const was=own.slice();let left=0;for(let t=0;t<tri.length;t+=3)for(let e=0;e<3;e++){const a=tri[t+e],b=tri[t+(e+1)%3];for(const[u,v]of[[a,b],[b,a]])if(was[u]<0&&was[v]>=0){const d=q=>Math.hypot(R[all[u]*3]-R[few[q]*3],R[all[u]*3+1]-R[few[q]*3+1],R[all[u]*3+2]-R[few[q]*3+2]);if(own[u]<0||d(was[v])<d(own[u]))own[u]=was[v]}}for(const v of own)if(v<0)left++;if(!left)break}
 const rest=new Float32Array(all.length*3);all.forEach((v,k)=>{for(let a=0;a<3;a++)rest[k*3+a]=R[v*3+a]});
 // the skin goes on inwards behind the ball of the eye, and between the lids one would meet it there: no mark lies on it
 const deep=Uint8Array.from(all,(v,k)=>{const x=(Math.abs(rest[k*3])-.300)/.163,y=(rest[k*3+1]-7.262)/.163,z=(rest[k*3+2]-1.230)/.163,l=Math.hypot(x,y,z);return l<1||l<1.25&&z<.3?1:0})
 return picked={all:Int32Array.from(all),few:Int32Array.from(few),tri:Int32Array.from(tri),own,rest,deep}}
/* basis(spec) -> {names, d: name -> [towards the low end, towards the high end], each {p: Float32Array of the few points, e: 8 numbers of the eyes}, in dm for a whole unit of the slider}. */
const plain=who=>({seed:1,year:2020,age:who.age,female:who.female,body:{weight:who.weight??.5,muscle:.5,...(who.bones?{bones:who.bones}:{}),shapes:{}},pose:{turn:0,yaw:0,pitch:0,roll:0},skin:{col:'#d8a98e'},eyes:{iris:'#65706b'},hair:null,wear:[]})
exports.plain=plain
const stamp=()=>{const h=createHash('sha1');for(const f of['figure.js','figure-head.js','figure-body.js','face.js','eyes.js','skin.js','mouth.js','likeness.js','quick-bytes.js'])try{h.update(fs.readFileSync(path.join(__dirname,'../engine',f)))}catch{}h.update(fs.readFileSync(path.join(__dirname,'../world/shapes.cjs')));h.update(String(exports.params));return h.digest('hex').slice(0,10)}
exports.basis=async(who,{log=()=>{},threads=4,only}={})=>{if(only){/* a few sliders, worked out here and not kept: for a test, or a quick look */const spec=plain(who),all=exports.params(spec),form=all.form.filter(p=>only.includes(nameOf(p))),face=all.face.filter(p=>only.includes(nameOf(p))),P=exports.points(),base=headOf(spec),d={};for(const p of[...form,...face]){const one=s=>{if(s<0?p.lo>=p.at-1e-6:p.hi<=p.at+1e-6)return null;const{spec:q,by}=probe(spec,p,s);return moved(P,base,headOf(q),by)},a=one(-1),b=one(1);d[nameOf(p)]=[a||b,b||a]}return{d,form,face,few:P.few}}const key={age:clamp(Math.round(who.age/15)*15,15,75),female:who.female>.5?1:0},file=path.join(os.homedir(),process.platform==='darwin'?'Library/Caches':'.cache','limner',`shape-basis-${stamp()}-${key.age}${key.female?'f':'m'}.bin`),spec=plain(key),{form,face}=exports.params(spec),P=exports.points(),n=P.few.length,L=[...form,...face],jobs=L.flatMap((p,i)=>[-1,1].map(s=>({i,s,p}))).filter(({s,p})=>s<0?p.lo<p.at-1e-6:p.hi>p.at+1e-6),SIZE=(n*3+8)*2
 let buf=null;try{buf=fs.readFileSync(file);if(buf.length!==jobs.length*SIZE)buf=null}catch{}
 if(!buf){log(`working out how ${L.length} sliders move the head (once for this engine): ${jobs.length} heads`);buf=Buffer.alloc(jobs.length*SIZE);const{Worker}=require('node:worker_threads');let next=0,done=0;await Promise.all(Array.from({length:threads},()=>new Promise((yes,no)=>{const w=new Worker(__filename,{workerData:{basis:key}}),go=()=>{if(next>=jobs.length){w.terminate();yes();return}const k=next++,{i,s}=jobs[k];w.postMessage({k,i,s})};w.on('message',m=>{if(m.k!=null){Buffer.from(m.a.buffer,m.a.byteOffset,SIZE).copy(buf,m.k*SIZE);if(++done%40===0)log(`  ${done} of ${jobs.length}`)}go()});w.on('error',no)})));fs.mkdirSync(path.dirname(file),{recursive:true});for(const f of fs.readdirSync(path.dirname(file)))if(f.startsWith('shape-basis-')&&!f.includes(stamp()))fs.rmSync(path.join(path.dirname(file),f));fs.writeFileSync(file,buf)}
 const d={};jobs.forEach(({i,s,p},k)=>{const a=new Int16Array(buf.buffer,buf.byteOffset+k*SIZE,n*3+8);(d[nameOf(p)]??=[null,null])[s<0?0:1]={p:a.subarray(0,n*3),e:a.subarray(n*3)}});for(const k in d){d[k][0]??=d[k][1];d[k][1]??=d[k][0]}return{d,form,face,few:P.few}}
const STEP=20000/* whole numbers per dm */
const moved=(P,base,h,by)=>{const n=P.few.length,a=new Int16Array(n*3+8),v=x=>clamp(Math.round(x/by*STEP),-32767,32767);P.few.forEach((j,m)=>{for(let e=0;e<3;e++)a[m*3+e]=v(h.p[j*3+e]-base.p[j*3+e])});h.eyes.forEach((E,m)=>E.forEach((x,e)=>{a[n*3+m*4+e]=v(x-base.eyes[m][e])}));return{a,p:a.subarray(0,n*3),e:a.subarray(n*3)}}
/* One slider at a part of its way: what it does is nearly in proportion. */
const probe=(spec,p,s)=>{const to=s<0?p.lo:p.hi,by=(to-p.at)*.5;return{spec:S.apply(spec,exports.sliders(p.apart?{[p.id+'|']:by}:{[p.id]:p.at+by})),by}}
exports.probe=probe
{const T=require('node:worker_threads');if(!T.isMainThread&&T.workerData?.basis){const spec=plain(T.workerData.basis),{form,face}=exports.params(spec),L=[...form,...face],P=exports.points(),base=headOf(spec);T.parentPort.on('message',({k,i,s})=>{const{spec:q,by}=probe(spec,L[i],s);T.parentPort.postMessage({k,a:moved(P,base,headOf(q),by).a})});T.parentPort.postMessage({})}}
/* ---------------------------------------------------------------- anchors: which piece of skin lies under a pixel of the drawing */
/* g: {p: Float32Array of all points, in the world}, c: camera. at(x, y) -> {i:[a,b,c], w:[..]} of the nearest skin there; beside the head the nearest point of its outline. */
exports.under=(V,c,p)=>{const P=exports.points(),n=P.all.length,X=new Float32Array(n),Y=new Float32Array(n),Z=new Float32Array(n);for(let i=0;i<n;i++){const w=[p[i*3],p[i*3+1],p[i*3+2]],q=project(V,c,w);X[i]=q[0];Y[i]=q[1];Z[i]=seen(c,w)[2]}
 const cell=16,GX=Math.ceil(V.w/cell),GY=Math.ceil(V.h/cell),box=Array.from({length:GX*GY},()=>[]),T=P.tri,R=P.rest;for(let t=0;t<T.length;t+=3){const a=T[t],b=T[t+1],d=T[t+2];if(P.deep[a]+P.deep[b]+P.deep[d]>1)continue;const area=(X[b]-X[a])*(Y[d]-Y[a])-(X[d]-X[a])*(Y[b]-Y[a]);if(area>=0)continue/* turned away */;const x0=Math.max(0,Math.floor(Math.min(X[a],X[b],X[d])/cell)),x1=Math.min(GX-1,Math.floor(Math.max(X[a],X[b],X[d])/cell)),y0=Math.max(0,Math.floor(Math.min(Y[a],Y[b],Y[d])/cell)),y1=Math.min(GY-1,Math.floor(Math.max(Y[a],Y[b],Y[d])/cell));for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)box[j*GX+i].push(t)}
 const hit=(x,y)=>{const i=Math.floor(x/cell),j=Math.floor(y/cell);if(i<0||j<0||i>=GX||j>=GY)return null;let best=null,bz=-9;for(const t of box[j*GX+i]){const a=T[t],b=T[t+1],d=T[t+2],D=(X[b]-X[a])*(Y[d]-Y[a])-(X[d]-X[a])*(Y[b]-Y[a]),v=((x-X[a])*(Y[d]-Y[a])-(X[d]-X[a])*(y-Y[a]))/D,w=((X[b]-X[a])*(y-Y[a])-(x-X[a])*(Y[b]-Y[a]))/D;if(v<-.01||w<-.01||v+w>1.01)continue;const z=Z[a]*(1-v-w)+Z[b]*v+Z[d]*w;if(z>bz){bz=z;best={i:[a,b,d],w:[1-v-w,v,w],z}}}return best}
 const near=(x,y,far=60)=>{let b=-1,e=far*far,z=-1;for(let i=0;i<n;i++)if(Z[i]>z&&(X[i]-x)**2+(Y[i]-y)**2<200)z=Z[i];for(let i=0;i<n;i++){const u=X[i]-x,v=Y[i]-y,d=u*u+v*v;if(d<e&&Z[i]>z-.35&&!P.deep[i]){e=d;b=i}}return b<0?null:{i:[b,b,b],w:[1,0,0],off:Math.sqrt(e)}}
 /* through the opening of an eye one looks at the inside of the nape: then the rim of the opening is meant */const front=(x,y)=>{let z=-9;for(const t of box[Math.floor(y/cell)*GX+Math.floor(x/cell)]||[])for(let e=0;e<3;e++)z=Math.max(z,Z[T[t+e]]);return z}
 return(x,y)=>{const h=hit(x,y);return h&&(h.z>front(x,y)-.35)?h:near(x,y)||h}}
/* ---------------------------------------------------------------- least squares */
const cholesky=(A,b,n)=>{const L=new Float64Array(n*n);for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=A[i*n+j];for(let k=0;k<j;k++)s-=L[i*n+k]*L[j*n+k];if(i===j)L[i*n+i]=Math.sqrt(Math.max(s,1e-12));else L[i*n+j]=s/L[j*n+j]}const y=new Float64Array(n);for(let i=0;i<n;i++){let s=b[i];for(let k=0;k<i;k++)s-=L[i*n+k]*y[k];y[i]=s/L[i*n+i]}for(let i=n-1;i>=0;i--){let s=y[i];for(let k=i+1;k<n;k++)s-=L[k*n+i]*y[k];y[i]=s/L[i*n+i]}return y}
exports.cholesky=cholesky
/* solve({B: basis, photos, form, free, pull}) -> {form, photos}
     photos: [{V, cam:{at,dist}, pose:{turn,yaw,pitch,roll}, face:{id: value}, start:{id: value} what the agent thinks of the expression, g:{p: all points, seat, eyes} the sitter as he was drawn,
               marks: [{x, y: where the photo has it, X, Y: where the drawing has it, a: anchor or eye, sd: pixels, n: [nx, ny] only across this line}]}]
     form: {id: value} the sliders of the person, start: where the agent says they are; free false: only lens, pose and expression (a photo that was kept out) */
/* An expression the agent has named is held closer than one nobody spoke of. */
const told=(f,p)=>f.start?.[nameOf(p)]!=null?.55:1
/* What the detector itself says of nodding and turning, held against what it says of the drawing (aim: the pose at which both would agree), in radians: a nod and a long chin look alike to the marks. */
const AIM={yaw:.065,pitch:.06,roll:.05},aimOf=(f,k)=>f.aimSd?.[k]||AIM[k]
/* A detector is not off by chance at every mark for itself: it lays the whole mouth, or the whole jaw, a little to one side. So every part of a photo (m.part) may be shifted as a whole by m.wide = [across, up] in pixels, which costs once and not once for each of its marks.
   What is left of the residuals when the best shift is taken: */
const shifts=(marks,res)=>{const G={};marks.forEach((m,j)=>{if(!m.part)return;const g=G[m.part]??={w:m.wide,A:[1/m.wide[0]**2,0,1/m.wide[1]**2],b:[0,0]},w=1/(m.sd*m.sd),[ex,ey]=res[j];if(m.n){const e=ex*m.n[0]+ey*m.n[1];g.A[0]+=w*m.n[0]*m.n[0];g.A[1]+=w*m.n[0]*m.n[1];g.A[2]+=w*m.n[1]*m.n[1];g.b[0]+=w*e*m.n[0];g.b[1]+=w*e*m.n[1]}else{g.A[0]+=w;g.A[2]+=w;g.b[0]+=w*ex;g.b[1]+=w*ey}});for(const k in G){const{A,b}=G[k],d=A[0]*A[2]-A[1]*A[1];G[k].s=[(A[2]*b[0]-A[1]*b[1])/d,(A[0]*b[1]-A[1]*b[0])/d]}return G}
/* How far off a state is: the marks where the sitter's points really lie now, and the pull. What solve makes smaller, reckoned without straight lines. */
exports.value=({B,photos,form,start={},free=true,pull=1})=>{let s=0;const val=(o,p)=>o[nameOf(p)]??p.at,wide=(p,x0)=>p.sd*(p.apart?1:x0>p.at-1e-9?p.hi-p.at||p.at-p.lo:p.at-p.lo||p.hi-p.at);if(free)for(const p of B.form)s+=pull*((val(form,p)-val(start,p))/wide(p,val(start,p)))**2
 for(const f of photos){for(const p of B.face)s+=pull*((val(f.face,p)-val(f.start||{},p))/(told(f,p)*p.sd*(p.apart?1:p.hi-p.at||1)))**2;s+=pull*((Math.log(f.cam.dist)-Math.log(f.far||f.cam.dist))/(f.farSd||.12))**2;if(f.aim)for(const k in f.aim)s+=((f.pose[k]-f.aim[k])/aimOf(f,k))**2;const G=shifts(f.marks,f.marks.map(m=>[m.x-m.X,m.y-m.Y]));for(const k in G)s+=(G[k].s[0]/G[k].w[0])**2+(G[k].s[1]/G[k].w[1])**2;for(const m of f.marks){const g=m.part?G[m.part].s:[0,0],ex=m.x-m.X-g[0],ey=m.y-m.Y-g[1],l=(m.n?Math.abs(ex*m.n[0]+ey*m.n[1]):Math.hypot(ex,ey))/m.sd;s+=l>2.5?2*2.5*l-2.5*2.5:l*l}}return s}
/* The marks moved along with the sitter: every anchor to where its skin lies on g, seen through cam; what the detector says beside it stays. */
exports.carry=(V,marks,from,to)=>{const at=({g,cam},m)=>{const q=[0,0,0];if(m.eye!=null)return project(V,cam,g.eyes[m.eye]);for(let e=0;e<3;e++)for(let a=0;a<3;a++)q[a]+=g.p[m.a.i[e]*3+a]*m.a.w[e];return project(V,cam,q)};return marks.map(m=>{const a=at(from,m),b=at(to,m);return{...m,X:m.X+b[0]-a[0],Y:m.Y+b[1]-a[1]}})}
exports.solve=({B,photos,form,start={},free=true,pull=1,rounds=4,step=1})=>{const P=exports.points(),F=free?B.form:[],E=B.face,nF=F.length,nP=7+E.length,n=nF+nP*photos.length,x=new Float64Array(n),x0=new Float64Array(n),lo=new Float64Array(n),hi=new Float64Array(n),sd=new Float64Array(n),val=(o,p)=>o[nameOf(p)]??p.at
 F.forEach((p,i)=>{x[i]=val(form,p);x0[i]=val(start,p);lo[i]=p.lo;hi[i]=p.hi;sd[i]=p.sd*(p.apart?1:(x0[i]>p.at-1e-9?p.hi-p.at||p.at-p.lo:p.at-p.lo||p.hi-p.at))})
 // lens and head: moved as far as the marks want; seven numbers: across, up, distance (its logarithm), yaw, pitch, roll, and a gaze nobody pulls at here
 photos.forEach((f,k)=>{const o=nF+k*nP;[f.cam.at[0],f.cam.at[1],Math.log(f.cam.dist),f.pose.yaw,f.pose.pitch,f.pose.roll,0].forEach((v,i)=>{const a=['yaw','pitch','roll'][i-3],to=f.aim?.[a];x[o+i]=v;x0[o+i]=to??[v,v,Math.log(f.far||f.cam.dist),v,v,v,0][i];lo[o+i]=-1e9;hi[o+i]=1e9;sd[o+i]=to!=null?aimOf(f,a)*Math.sqrt(pull):[9,9,f.farSd||.12,.8,.6,.8,1][i]});lo[o+2]=Math.log(3.4);E.forEach((p,i)=>{const j=o+7+i;x[j]=val(f.face,p);x0[j]=val(f.start||{},p);lo[j]=p.lo;hi[j]=p.hi;sd[j]=told(f,p)*p.sd*(p.apart?1:p.hi-p.at||1)})})
 const was=x.slice()
 // every anchor in the head's own frame, once
 const M=photos.map(f=>{const T=turnOf(f.g.seat,f.pose);return f.marks.map(m=>{if(m.eye!=null){const e=f.g.eyes[m.eye];return{...m,q:unpose(T,e.slice(0,3)),d:(p,s)=>{const v=B.d[p][s].e;return[v[m.eye*4]/STEP,v[m.eye*4+1]/STEP,v[m.eye*4+2]/STEP]}}}const{i,w}=m.a,q=[0,0,0];for(let e=0;e<3;e++)for(let a=0;a<3;a++)q[a]+=f.g.p[i[e]*3+a]*w[e];const u=i.map(v=>P.own[v]);return{...m,q:unpose(T,q),d:(p,s)=>{const v=B.d[p][s].p,o=[0,0,0];for(let e=0;e<3;e++)if(u[e]>=0)for(let a=0;a<3;a++)o[a]+=v[u[e]*3+a]*w[e]/STEP;return o}}})})
 const names=[...F.map(nameOf)],faces=E.map(nameOf),D=M.map(L=>L.map(m=>({f:names.map(k=>B.d[k]?[m.d(k,0),m.d(k,1)]:null),e:faces.map(k=>B.d[k]?[m.d(k,0),m.d(k,1)]:null)})))
 const place=(f,k,x,m,d)=>{const q=[...m.q],o=nF+k*nP;for(let i=0;i<nF;i++){const v=x[i]-was[i];if(v&&d.f[i]){const s=d.f[i][x[i]>F[i].at?1:0];q[0]+=s[0]*v;q[1]+=s[1]*v;q[2]+=s[2]*v}}for(let i=0;i<E.length;i++){const v=x[o+7+i]-was[o+7+i];if(v&&d.e[i]){const s=d.e[i][1];q[0]+=s[0]*v;q[1]+=s[1]*v;q[2]+=s[2]*v}}return q}
 const see=(f,x,o,q)=>{const T=turnOf(f.g.seat,{turn:f.pose.turn,yaw:x[o+3],pitch:x[o+4],roll:x[o+5]});return project(f.V,{at:[x[o],x[o+1]],dist:Math.exp(x[o+2]),tilt:f.cam.tilt},pose(T,q))}
 // what the anchor itself is off the place the detector named on the drawing stays as it is
 const off=photos.map((f,k)=>M[k].map(m=>{const s=see(f,was,nF+k*nP,m.q);return[m.X-s[0],m.Y-s[1]]}))
 let cost=0;for(let r=0;r<rounds;r++){const A=new Float64Array(n*n),b=new Float64Array(n);cost=0
  photos.forEach((f,k)=>{const o=nF+k*nP,now=M[k].map((m,j)=>{const q=place(f,k,x,m,D[k][j]),s=see(f,x,o,q);return{q,s,e:[m.x-s[0]-off[k][j][0],m.y-s[1]-off[k][j][1]]}}),G=shifts(M[k],now.map(v=>v.e)),into={}/* what each part's rows add up to: its shift is taken out of the equations afterwards (Schur) */;M[k].forEach((m,j)=>{const d=D[k][j],{q,s}=now[j],J=[],h=1e-3,sh=m.part?G[m.part].s:[0,0]
   const put=(i,dq)=>{const t=see(f,x,o,[q[0]+dq[0]*h,q[1]+dq[1]*h,q[2]+dq[2]*h]);J.push([i,(t[0]-s[0])/h,(t[1]-s[1])/h])}
   for(let i=0;i<nF;i++)if(d.f[i]){const v=d.f[i][x[i]>F[i].at?1:0];if(Math.abs(v[0])+Math.abs(v[1])+Math.abs(v[2])>2e-4)put(i,v)}
   for(let i=0;i<E.length;i++)if(d.e[i]){const v=d.e[i][1];if(Math.abs(v[0])+Math.abs(v[1])+Math.abs(v[2])>2e-4)put(o+7+i,v)}
   for(let i=0;i<6;i++){const y=x.slice();y[o+i]+=h;const t=see(f,y,o,q);J.push([o+i,(t[0]-s[0])/h,(t[1]-s[1])/h])}
   let[ex,ey]=now[j].e,l;ex-=sh[0];ey-=sh[1];l=Math.hypot(ex,ey)/m.sd;const rows=m.n?[[m.n[0],m.n[1]]]:[[1,0],[0,1]];if(m.n)l=Math.abs(ex*m.n[0]+ey*m.n[1])/m.sd
   const w=(l>2.5?2.5/l:1)/(m.sd*m.sd)/* who is far off is asked less */;for(const[u,v]of rows){const e=ex*u+ey*v;cost+=w*e*e;const g=J.map(([i,a,c])=>[i,a*u+c*v]);if(m.part){const t=into[m.part]??={A:[1/m.wide[0]**2,0,1/m.wide[1]**2],r:[new Float64Array(n),new Float64Array(n)],s:sh,w:m.wide,b:[-sh[0]/m.wide[0]**2,-sh[1]/m.wide[1]**2]};t.A[0]+=w*u*u;t.A[1]+=w*u*v;t.A[2]+=w*v*v;t.b[0]+=w*u*e;t.b[1]+=w*v*e;for(const[i,a]of g){t.r[0][i]+=w*u*a;t.r[1][i]+=w*v*a}}for(const[i,a]of g){if(!a)continue;b[i]+=w*a*e;for(const[j2,c]of g)A[i*n+j2]+=w*a*c}}});
   for(const t of Object.values(into)){const[a,c,e]=t.A,d=a*e-c*c,I=[e/d,-c/d,a/d],[p,q]=t.r;for(let i=0;i<n;i++){if(!p[i]&&!q[i])continue;const u=I[0]*p[i]+I[1]*q[i],v=I[1]*p[i]+I[2]*q[i];b[i]-=u*t.b[0]+v*t.b[1];for(let j=0;j<n;j++)A[i*n+j]-=u*p[j]+v*q[j]}}})
  for(let i=0;i<n;i++){const w=pull/(sd[i]*sd[i]);A[i*n+i]+=w;b[i]+=w*(x0[i]-x[i]);if(!isFinite(sd[i])||sd[i]===0)A[i*n+i]+=1e12;A[i*n+i]+=1e-9}
  // within the ends: whoever would go beyond stays there, and the others are asked again
  const fixed=new Set();let dx;for(let go=0;go<8;go++){const AA=A.slice(),bb=b.slice();for(const i of fixed){for(let j=0;j<n;j++)AA[i*n+j]=AA[j*n+i]=0;AA[i*n+i]=1;bb[i]=0}dx=cholesky(AA,bb,n);let more=false;for(let i=0;i<n;i++)if(!fixed.has(i)){const y=x[i]+dx[i]*step;if((x[i]<=lo[i]+1e-9&&dx[i]<0)||(x[i]>=hi[i]-1e-9&&dx[i]>0)){fixed.add(i);more=true}else if(y<lo[i]||y>hi[i]){x[i]=clamp(y,lo[i],hi[i]);fixed.add(i);more=true}}if(!more)break}
  for(let i=0;i<n;i++)if(!fixed.has(i))x[i]=clamp(x[i]+dx[i]*step,lo[i],hi[i])}
 const round=v=>Math.round(v*1e4)/1e4,out={...form};F.forEach((p,i)=>{const v=round(x[i]);if(Math.abs(v-p.at)>5e-4)out[nameOf(p)]=v;else delete out[nameOf(p)]})
 return{form:out,cost,photos:photos.map((f,k)=>{const o=nF+k*nP,face={...f.face};E.forEach((p,i)=>{const v=round(x[o+7+i]);if(Math.abs(v-p.at)>5e-4)face[nameOf(p)]=v;else delete face[nameOf(p)]});return{cam:{at:[round(x[o]),round(x[o+1])],dist:round(Math.exp(x[o+2])),...(f.cam.tilt?{tilt:f.cam.tilt}:{})},pose:{...f.pose,yaw:round(x[o+3]),pitch:round(x[o+4]),roll:round(x[o+5])},face}})}}
