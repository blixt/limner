/* TOPS AND SWIMWEAR OF TODAY, cut from a pattern like clothes of jersey are: one maker with the measures of the pattern instead of one maker for every name in a shop.

     chest_top    neck: crew | scoop | V | square | boat | sweetheart | straight, neck_cm how deep it is in front, wide_cm how far it lies out on the shoulder
                  back: full | scoop | low | racer | open, back_cm how deep
                  straps: two | crossed | halter | one | none, strap_cm how broad (from 2.5 cm on they are cut in one with the front, below that they are ribbons)
                  sleeve: none | cap | short | elbow | three_quarter | long, sleeve_cm
                  length: bust | crop | waist | hip; body: true goes on between the legs as one piece (a swimsuit, a leotard), leg 0..1 how high it is cut there
                  cups: none | triangle | bandeau | underwire | sport: a bikini top. fit 0 (wide) .. 1 (like a skin); edge: plain | bind | rib | lace
     waist_swim   form: brief | bikini | high | shorts | trunks | skirt, leg 0..1

   It is worn on the body itself (SI.rolled in compose.js): where the cloth lies there is no skin under it, so nothing can come through, and the arms are those of the body in any pose. Under a jacket, and on everybody under eighteen, it is a shirt
   over the plain shift like all others; whoever is not grown up gets a neck to the throat and sleeves whatever the order says.
   Every line of the pattern is a function of the place on the standard body: above 0 is cloth, and the number is about how far the edge is (dm). */
{
const {clamp,mix,smooth,add,sub,mul,dot,cross,unit,len,lerp,resample}=SI,CM=.1,TAU=Math.PI*2,T=()=>SI.casualTools,num=(v,d)=>typeof v==='number'&&isFinite(v)?v:d,range=(n,f)=>Array.from({length:n},(_,i)=>f(i,n>1?i/(n-1):0)),at3=(a,i)=>[a[i*3],a[i*3+1],a[i*3+2]]
/* a line given by an implicit function, as a distance */
/* two edges that meet run into each other in a round */const both=(a,b,r=.14)=>Math.min(a,b)-Math.max(0,r-Math.abs(a-b))**2/(4*r);
const line=(g,e=.012)=>q=>{const v=g(q),dx=(g([q[0]+e,q[1],q[2]])-v)/e,dy=(g([q[0],q[1]+e,q[2]])-v)/e;return v/Math.max(.3,Math.hypot(dx,dy))}
const armOf=q=>{const x=Math.abs(q[0]),y=q[1];return x-1.45-Math.max(0,y-4.55)*.55-Math.max(0,4.4-y)*.45},/* how far down the arm: along the upper arm to the elbow, then along the forearm, which on the standard body comes forward */down=q=>{const x=Math.abs(q[0]),y=q[1],z=q[2]||0,u=(x-1.68)*.636-(y-5.25)*.772,a=x-3.13,b=y-3.49,c=z-.24,f=2.28+a*.575-b*.545+c*.61,w=smooth(-.45,.45,(a*.605-b*.659+c*.305)*1.06);return u+(f-u)*w}
const NECK={crew:[2,.66,2.3],scoop:[9,.84,2.0],V:[10,.68,1],square:[8,.88,7],boat:[1.6,1.10,2.4],sweetheart:[9,.86,3],straight:[8,.9,3]},LONG={bust:3.28,crop:2.62,waist:1.72,hip:1.10}
const SLEEVE={cap:.42,short:1.25,elbow:2.45,three_quarter:3.35,long:4.12}
/* What the order means on this sitter: every measure on the standard body, and nothing left open. Compose, chest.js and the maker read the same. */
const plan=(o,{age=30,scale=1,female=1}={})=>{const young=!(age>=18),k=1/Math.max(.5,scale),cups=!young&&['triangle','bandeau','underwire','sport'].includes(o.cups)?o.cups:'none',neck=NECK[o.neck]?o.neck:cups==='sport'?'scoop':cups==='none'?'crew':'straight',N=NECK[neck],straps=young?'two':['two','crossed','halter','one','none'].includes(o.straps)?o.straps:cups==='triangle'?'halter':'two',sleeve=young&&!(SLEEVE[o.sleeve]>1)?'short':SLEEVE[o.sleeve]?o.sleeve:'none';
 const strap=young?9:straps==='none'?0:clamp(num(o.strap_cm,cups==='triangle'?.6:cups!=='none'?1.2:sleeve!=='none'?9:4.5),.3,12),ribbon=!young&&sleeve==='none'&&(strap<2.5||straps==='none'||straps==='halter'||straps==='one'||cups!=='none'&&cups!=='sport')
 const deep=young?2:clamp(num(o.neck_cm,N[0]),0,ribbon?14:20),y0=clamp(5.46-deep*CM*k,female>.5?4.16:3.6,5.46),fit=clamp(num(o.fit,cups!=='none'||o.body?1:.55)),back=['full','scoop','low','racer','open'].includes(o.back)?o.back:ribbon?(straps==='halter'?'open':'low'):strap<6&&sleeve==='none'?'scoop':'full'
 return{young,cups,neck,N,straps,sleeve,strap,ribbon,y0,fit,back,k,yb:clamp(num(o.back_cm,null)!=null?5.95-o.back_cm*CM*k:{full:5.86,scoop:5.05,low:4.30,racer:5.30,open:3.62}[back],3.2,5.95),wide:clamp(num(o.wide_cm,0),0,6)*CM*k,length:LONG[o.length]?o.length:cups!=='none'?'bust':'hip',body:o.body===true&&!young,leg:clamp(num(o.leg,.45)),edge:['plain','bind','rib','lace'].includes(o.edge)?o.edge:fit>.8?'bind':'rib'}}
/* ------------------------------------------------------------------ the pattern */
/* Everybody's chest is broader in one place and narrower in another than the standard one, and a line that is straight there would wander on the body. plumb(L): where a place of the standard body lies across THIS body, so that straps and necks are cut straight on whoever wears them.
   L: the whole net (fig.long), before it is posed, so no pose bends a strap. A table for the front, one for the back; -> q => the same place with the x it is cut at; .back(x, y, z) the other way round. */
const plumbs=new WeakMap(),plumb=L=>{if(!L?.nude||!L.cage)return null;let F=plumbs.get(L);if(F)return F;const R=L.cage.rest,N=L.nude,X0=.2,DX=.1,NX=14,Y0=4.2,DY=.1,NY=18,tab=[1,-1].map(side=>{const t=new Float64Array(NX*NY);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=X0+i*DX,y=Y0+j*DY;let w=0,s=0;for(let r=.16;r<.7&&w<3;r*=1.5){w=s=0;for(let k=0;k<R.length;k+=3){if(R[k+2]*side<-.12)continue;const a=Math.abs(R[k])-x,b=R[k+1]-y;if(a>r||a<-r||b>r||b<-r)continue;const g=Math.max(0,1-(a*a+b*b)/(r*r))**2;if(g){w+=g;s+=g*(Math.abs(N[k])-Math.abs(R[k]))}}}t[j*NX+i]=w?s/w:0}
  for(let r=0;r<3;r++){const u=t.slice(),g=(i,j)=>u[clamp(j,0,NY-1)*NX+clamp(i,0,NX-1)];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)t[j*NX+i]=.4*g(i,j)+.15*(g(i-1,j)+g(i+1,j)+g(i,j-1)+g(i,j+1))}return t}),
 get=(t,x,y)=>{const u=clamp((x-X0)/DX,0,NX-1.001),v=clamp((y-Y0)/DY,0,NY-1.001),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,o=j*NX+i;return mix(mix(t[o],t[o+1],f),mix(t[o+NX],t[o+NX+1],f),g)},
 /* where the strap lies on the shoulder it is where the pattern has it */own=[0,1].map(e=>x=>mix(get(tab[e],x,5.5),get(tab[e],x,5.6),.5)),by=(x,y,z)=>{const w=smooth(-.3,.3,z),k=smooth(4.2,4.45,y)*smooth(1.5,1.2,x)*smooth(.1,.4,x);if(!k)return 0;const d=e=>get(tab[e],x,y)-own[e](x);return k*(w<=0?d(1):w>=1?d(0):mix(d(1),d(0),w))};
 F=q=>{const x=Math.abs(q[0]);if(q[1]<4.2||x>1.5)return q;const d=by(x,q[1],q[2]||0);return d?[(q[0]<0?-1:1)*(x+d),q[1],q[2]]:q};F.back=q=>{const x=Math.abs(q[0]);let v=x;for(let t=0;t<5;t++)v+=.8*(x-v-by(v,q[1],q[2]||0));return[(q[0]<0?-1:1)*Math.max(0,v),q[1],q[2]]};plumbs.set(L,F);return F}
const pattern=(P,L=null)=>{const own=plumb(L),o=drawn(P);return own?{...o,f:o.cup?o.f:q=>o.f(own(q)),own}:o}
const drawn=P=>{const{neck,N,k,y0,yb}=P,s=P.strap*CM*k,her=1,top=[]
 if(P.cups==='triangle'||P.cups==='bandeau'||P.cups==='underwire'){/* two cups, or one band */const G=P.cups==='triangle'?1:0
  const cup=q=>{const x=Math.abs(q[0]),y=q[1];if(q[2]<.15)return-1;
   if(G){/* a triangle with soft corners about the breast: never nearer to its middle than three centimetres */const e=[[.86,4.70],[.13,3.42],[1.40,3.50]],h=e.map((a,i)=>{const b=e[(i+1)%3],d=Math.hypot(b[0]-a[0],b[1]-a[1]);return((x-a[0])*(b[1]-a[1])-(y-a[1])*(b[0]-a[0]))/d*-1}),m=Math.min(...h);return m}
   const up=P.cups==='bandeau'?4.30+.04*Math.cos(x*2.2):4.22+.20*Math.exp(-(((x-.80)/.42)**2))+.16*smooth(.7,1.0,x)*smooth(1.35,1.0,x);return Math.min(up-(P.cups==='underwire'?.34*Math.exp(-((x/.16)**2)):.07*Math.exp(-((x/.2)**2)))-y,y-3.38-.06*smooth(1,1.4,x))},band=q=>{/* and the strip that goes round */const h=G?-1:.16,y=3.52+.02*(q[2]<0?1:0);return h-Math.abs(q[1]-y)},all=q=>q[2]<.15?band(q):Math.max(cup(q),band(q));return{f:q=>Math.min(all(q),-armOf(q)-.02),cup}}
 let f
 if(P.ribbon){/* an upper edge as a height over every place across: between the straps the neck line, outside them down to the pit of the arm */
  const halter=P.straps==='halter',one=P.straps==='one',x0=halter?.46:clamp(.84+P.wide*.4,.6,1.08),yp=P.straps==='none'?4.52:halter?5.22:4.78,yu=4.36,inner=(x,y0)=>{const t=clamp(x/x0);if(neck==='V')return mix(y0,yp,t);if(neck==='sweetheart')return y0+(yp-y0)*Math.min(1,Math.pow(t,.55));if(neck==='straight'||neck==='boat')return mix(Math.max(y0,yp-.22),yp,smooth(.3,1,t));if(neck==='square')return mix(y0,yp,smooth(.86,1,t));return y0+(yp-y0)*t*t};
  const fr=x=>P.straps==='none'?Math.min(4.60,Math.max(y0,4.42))-(neck==='sweetheart'?.24*Math.exp(-((x/.20)**2))-.10*Math.exp(-(((x-.78)/.42)**2)):.03*Math.exp(-((x/.3)**2)))-(x>.95?(Math.min(4.60,Math.max(y0,4.42))-yu)*smooth(.95,1.45,x):0):x<x0?inner(x,Math.min(y0,yp-.02)):yp-(yp-yu)*(halter?(x-x0)/(1.46-x0):Math.pow(smooth(x0,1.44,x),.8)),bk=x=>{const b=Math.min(yb,4.62);return mix(b,Math.min(yu,b+.35),smooth(.5,1.4,x))},slant=(x,z)=>/* over one shoulder: a straight line from the pit of one arm to the side of the neck */{const u=x;return mix(4.38,5.72,smooth(-1.38,1.10,u))};
  f=one?q=>Math.min((slant(q[0],q[2])-q[1])*.86,1.16-q[0]+1.6*Math.max(0,4.9-q[1])):q=>{const x=Math.abs(q[0]),w=smooth(-.05,.35,q[2]);return(mix(bk(x),fr(x),w)-q[1])*.9}}
 else{/* a neck line that runs round the neck, and armholes where there are no sleeves */
  const none=P.sleeve==='none',xa=P.back==='racer'?1.02:clamp(1.24-.10*(s<.5?1:0),.7,1.3),xs=Math.max(neck==='boat'?1.0:.62,none?Math.min(N[1]+P.wide,xa-s):N[1]+P.wide),yr=5.62,p=none&&neck==='scoop'&&!P.body?1.64:N[2]
  const hole=(y0,p,xs)=>q=>{const x=Math.abs(q[0]),y=q[1],r=Math.max(.25,yr-y0);if(y>=yr)return(xs-x)/xs;let g=1-(x/xs)**p-((yr-y)/r)**p;if(neck==='sweetheart'&&p===3)g+=.34*Math.exp(-((x/.20)**2))*smooth(y0+.5,y0,y)-.0;return g/p};
  const F=hole(y0-(neck==='sweetheart'?.0:0),p,xs),B=hole(P.back==='open'?4.2:yb,P.back==='racer'?1.6:2.2,xs),opening=line(q=>mix(B(q),F(q),smooth(-.16,.20,q[2])))
  const racer=P.back==='racer',yu=4.40-(P.fit<.35?.35:0),side=line(q=>{const x=Math.abs(q[0]),y=q[1],t=clamp((y-yu)/(5.5-yu)),w=smooth(-.16,.20,q[2]),a=xa+(1.62-xa)*Math.pow(1-t,2.1),b=racer?mix(.36+1.26*Math.pow(1-clamp((y-yu)/.75),1.5),xa,smooth(5.0,5.62,y)):a;return y<yu?.6:mix(b,a,w)-x})
  f=none?q=>Math.min(-opening(q),both(side(q),-armOf(q)-.03)):q=>-opening(q)}
 return{f:q=>Math.min(f(q),6.0-q[1])}}
const hemOf=P=>LONG[P.length]
/* leg line of briefs and one-piece suits: how high the cloth ends over every place across */
const legs=leg=>{const yh=mix(.25,1.42,leg),y0=-.60,F=t=>mix(t,t*t*(3-2*t),.35)**mix(1.15,.9,leg),B=t=>t**mix(3.2,1.8,leg);return q=>{const t=clamp((Math.abs(q[0])-.26)/1.40),w=smooth(-.75,.55,q[2]);return(q[1]-y0-(yh-y0)*mix(B(t),F(t),w))*.75}}
/* 0..1 and more: how much of the body the cloth hides here; chest.js leaves the skin out where it is well under the cloth. */
const hides=(spec,net=null)=>{const w=(spec.wear||[]).find(w=>w.id==='chest_top');if(!w){const k=(spec.wear||[]).find(w=>/^chest_(knit|sweatshirt)$/.test(w.id));if(!k){
 // A turned-up shirt sleeve still covers the shoulder and upper
 // arm. Leave a generous length of skin inside the roll at the elbow.
 if(!(spec.wear||[]).some(w=>w.id==='chest_shirt'&&w.sleeve==='rolled'))return null
 return(x,y,z)=>x>1.17&&y>3.7&&down([x,y,z])<1.6||spec.female>.5&&x<1.12&&y<4.62
 }
 const L=SI.waist?.swimming(spec)||SI.waist?.closed,hem=knitHem(k),sl=k.sleeveless?-1:knitSleeve(k),deep=/V|zip|collar/.test(k.neck||'')?5.2-clamp(num(k.neck_cm,9),2,30)*CM:5.05;return(x,y,z)=>{const a=armOf([x,y,z]);return a>0?down([x,y,z])<sl-.45:y<5.05&&y>hem+.55&&(x>.8||y<deep)||!!L&&L(x,y,z)}}const P=plan(w,{age:spec.age,female:spec.female}),f=pattern(P,net).f,hem=P.body?null:hemOf(P),L=P.body?legs(P.leg):null,sl=P.sleeve==='none'?0:SLEEVE[P.sleeve]*(w.sleeve_cm?clamp(num(w.sleeve_cm,12),3,60)*CM/SLEEVE[P.sleeve]:1),ins=q=>{let d=f(q);const a=armOf(q);if(a>0)d=P.sleeve==='none'?-1:Math.min(d,sl-down(q));return Math.min(d,L?L(q):q[1]-hem)};const deep=Math.max(P.sleeve==='none'&&!P.body&&P.cups==='none'?.62:0,.17+.42*(1-smooth(.35,.75,P.fit)))/* a loose neck stands off, and one looks further down into it */;/* and into the armhole of a loose one */const pit=P.sleeve==='none'&&P.fit<.75?.55:deep;return(x,y,z)=>Math.min(ins([x,y,z]),ins([-x,y,z]))>(Math.abs(x)>.85&&y>3.0?pit:z>.2&&y>3.2?deep:.17)}
/* ------------------------------------------------------------------ sewing */
/* Every open edge of a mesh: made even, and the curve handed back. */
const seams=(m,soft=2)=>T().rims(m).filter(c=>c.length>9).map(c=>Object.assign(T().trimmed(m,c,{soft}),{chain:c}))
/* A band of ribbing goes on where the cloth ends, on the body beside it. */
const ribbed=(ctx,E,o,K)=>{
 const scoop=o.neck==='scoop'&&(!o.sleeve||o.sleeve==='none')&&!o.body&&(o.strap_cm??4.5)>=2.5&&E.rest?.some(q=>Math.abs(q[0])<.32&&q[1]>3.6)
 if(o.cloth.name==='jersey'&&!o.trim?.name&&['scoop','V','crew'].includes(o.neck)&&(o.sleeve==='short'||scoop)){
  const mat=ctx.fabric('jersey',{...o.cloth,...o.trim,id:25})
  return [T().binding(ctx,E,clamp(num(o.edge_cm,1.6),.8,5)*CM*K,K,mat,o.neck==='V')]
 }
 const h=num(o.edge_cm,1.6)*CM*K,rib=T().ribbing(ctx,{gauge_st_cm:12,cloth:o.cloth,trim:o.trim},{n:1,id:25});return[T().sweep(ctx,T().table(ctx,E,{h,cols:Math.max(72,Math.round(E.length_/.055)),want:(q,n,k,s,t)=>T().beyond(q,n,t),gap:()=>.012,step:h/4,evenly:5}),T().LIP(.014*K),{rib,face:p=>{const J=ctx.fig.joints.neck,C=ctx.fig.chest,v=sub(p,J);return unit([v[0]-C.front[0]*.1,Math.max(-.2,v[1]*.2),v[2]-C.front[2]*.1])}})]}
/* Lay an edge in: a narrow binding, a ribbed band, lace. It is folded over the edge and lies on the cloth, along the cloth's own slope, so it needs to know nothing of the body: m: the cloth, c: the points of its edge (T().rims), E: the curve they were laid on. */
const edged=(ctx,m,c,kind,mat,o,K,rolled=false)=>{if(!c||kind==='plain')return[];const lace=kind==='lace',h=(lace?2.2:kind==='rib'?num(o.edge_cm,1.6):Math.min(1.2,num(o.edge_cm,.6)))*CM*K,rib=kind==='rib'?T().ribbing(ctx,{gauge_st_cm:12,cloth:o.cloth,trim:o.trim},{n:1,id:25}):null,n0=m.n||SI.meshNormals(m),P0=c.map(i=>at3(m.p,i)),N0=c.map(i=>at3(n0,i)),closed=c.closed!==false,L=[0],n=P0.length;for(let i=1;i<=(closed?n:n-1);i++)L.push(L[i-1]+len(sub(P0[i%n],P0[i-1])));const all=L[L.length-1],period=rib?.period||.055,per=rib?6:1,count=Math.max(16,Math.round(all/period)),C=count*per,at=(A,s)=>{let lo=0,hi=L.length-1;while(hi-lo>1){const q=(lo+hi)>>1;if(L[q]<=s)lo=q;else hi=q}return lerp(A[lo%n],A[(lo+1)%n],clamp((s-L[lo])/((L[lo+1]-L[lo])||1)))}
 let P=range(C,i=>at(P0,i/C*all)),N=range(C,i=>unit(at(N0,i/C*all)));const wrap=i=>closed?(i+C)%C:clamp(i,0,C-1),soft=(A,k)=>{for(let t=0;t<k;t++)A=A.map((v,i)=>v.map((x,e)=>.5*x+.25*(A[wrap(i-1)][e]+A[wrap(i+1)][e])));return A};N=soft(N,Math.round(.12/(all/C))).map(unit);
 let I=soft(range(C,i=>{const t=unit(sub(P[wrap(i+2)],P[wrap(i-2)]));return cross(N[i],t)}),Math.round(.10/(all/C))).map((v,i)=>unit(sub(v,mul(N[i],dot(v,N[i])))));const th=(rolled?.010:lace?.008:rib?.018:.016)*K,g=rolled?.004:.010,/* a section: how far in on the cloth, how far off it */sec=rolled?[[.22,-.014],[0,-.013],[-.045,-.007],[-.04,.006],[0,.015],[.15,.020],[.4,.017],[.76,.013],[.94,.008],[1,.003],[1,-.005]]:[[.35,-.014],[0,-.016],[-.05,-.004],[-.05,g+th*.4],[0,g+th*.85],[.2,g+th],[.5,g+th*1.05],[.8,g+th],[.96,g+th*.95],[1,g+th*.55],[.98,-.006]]/* its far side stands on the cloth like a seam, or it would sink in here and there */;
 /* the band goes down with the cloth under it where that bends away */const grid=new Map(),S=.12,key=(x,y,z)=>(x+512)*1048576+(y+512)*1024+z+512;for(let i=0;i<m.p.length/3;i++){const k=key(Math.floor(m.p[i*3]/S),Math.floor(m.p[i*3+1]/S),Math.floor(m.p[i*3+2]/S));let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(i)}const drop=(q,u)=>{let d=9,b=-1;const a=q.map(v=>Math.floor(v/S));for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)for(const i of grid.get(key(a[0]+x,a[1]+y,a[2]+z))||[]){const e=(m.p[i*3]-q[0])**2+(m.p[i*3+1]-q[1])**2+(m.p[i*3+2]-q[2])**2;if(e<d){d=e;b=i}}if(b<0)return 0;const w=at3(n0,b);return clamp(dot(sub(at3(m.p,b),q),w)/Math.max(.4,dot(w,u)),-.05,.05)};let D=h>.05*K?range(C,i=>i%per?null:drop(add(P[i],I[i],h),N[i])):null;if(D){D=D.map((v,i)=>v??mix(D[i-i%per],D[wrap(i-i%per+per)]??0,(i%per)/per));for(let t=0;t<8;t++)D=D.map((v,i)=>.5*v+.25*(D[wrap(i-1)]+D[wrap(i+1)]))}
 const wave=i=>{const p=(i%per)/per;return p<.70?Math.sin(p/.70*Math.PI)**.6:-.55*Math.sin((p-.70)/.30*Math.PI)},rows=sec.map(([u,v])=>range(C,i=>add(add(P[i],I[i],u*h),N[i],v+(D?D[i]*u*u:0)+(rib&&v>g?rib.rise*wave(i):0)))),b=SI.grid(rows,{closed,mat:rib?.mat||mat}),W=b.cols;for(let r=0;r<b.rows;r++)for(let i=0;i<W;i++){const e=(r*W+i)*2;b.uv[e]=i/C*count*period;b.uv[e+1]=sec[r][0]*h}
 const nn=SI.meshNormals(b);let s=0;for(let i=0;i<C;i++)s+=dot(at3(nn,6*W+i),N[i]);if(s<0)for(let i=0;i<b.idx.length;i+=3){const t=b.idx[i+1];b.idx[i+1]=b.idx[i+2];b.idx[i+2]=t}b.n=null;return[b]}
/* Where a place of the standard body lies on this one: between the points of the net next to it, so that a line of places gives a smooth line. From z .55 on it is looked at from the front, below -.3 from behind, between the two over the shoulder. */
const placed=(ctx,q)=>{const F=SI.figureOf(ctx),R=F.rest,p=F.p,side=q[2]>.55?1:q[2]<-.3?-1:0,near=[];let far=9;for(let i=0;i<R.length;i+=3){const y=R[i+1]-q[1];if(y>.4||y<-.4)continue;const x=R[i]-q[0];if(x>.4||x<-.4)continue;const z=R[i+2];if(side>0&&z<.2||side<0&&z>.1)continue;const d=x*x+y*y+(side?0:(z-q[2])*(z-q[2]));if(d<far){near.push([d,i]);if(near.length>5){near.sort((a,b)=>a[0]-b[0]);near.length=5;far=near[4][0]}}}if(!near.length)return ctx.fig.near(q).at;let w=0;const o=[0,0,0];for(const[d,i]of near){const k=1/(d+2e-4);w+=k;for(let c=0;c<3;c++)o[c]+=p[i+c]*k}return o.map(v=>v/w)}
/* A ribbon along places of the standard body. */
const ribbon=(ctx,pts,cm,mat,{closed=false,thick=.018,smoothing=5,n=null,solid=ctx.solid}={})=>{const S=SI.straps,L=resample(pts,n||Math.max(26,pts.length*6),closed),P=S.even(L.map(q=>placed(ctx,q)),smoothing,closed),r=S.band(ctx,P,cm*CM*SI.casualTools.size(ctx),mat,{thick,solid,gap:.006,closed,stiff:4,edge:.8}).mesh;r.lies='skin';return r}
/* The body itself, once more, as cloth: the place on the standard body says where it is cut. net: the whole body where hands and hips are seen. */
/* How far a tight cloth stands off where it goes over the band of trousers or a skirt. */
const overBand=ctx=>{const s=ctx.spec,w=(s.wear||[]).find(w=>/^waist_/.test(w.id));if(w?.id==='waist_swim')return null;const t=!w||w.id==='waist_trousers',c=t&&(SI.trousers?.LEG[w?.cut]||SI.trousers?.LEG.straight),yb=t?-.55+(clamp(num(w?.rise_cm,c?.rise??28),18,40)-6.5)*CM+.19:w.id==='waist_sewn_skirt'?clamp(num(w.high,1.75),.9,2.75)+.25:num(w.high,1.6)+.25,gap=t?.105:.15;return(x,y)=>Math.abs(x)<2?gap*smooth(yb+.55,yb+.05,y):0}
/* A scrap that is left where a line only just touches the cloth is no part of it: every piece smaller than a fiftieth of the largest goes. */
const whole=m=>{const x=m.idx,n=m.p.length/3,up=new Int32Array(n).map((_,i)=>i),at=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},seen=new Map(),near=new Int32Array(n);/* points in one place are one point */for(let i=0;i<n;i++){const k=Math.round(m.p[i*3]*4096)+','+Math.round(m.p[i*3+1]*4096)+','+Math.round(m.p[i*3+2]*4096),j=seen.get(k);if(j==null)seen.set(k,i);near[i]=j??i}for(let t=0;t<x.length;t+=3){const a=at(near[x[t]]);up[at(near[x[t+1]])]=a;up[at(near[x[t+2]])]=at(a)}const size=new Int32Array(n);let most=0;for(let t=0;t<x.length;t+=3)most=Math.max(most,++size[at(near[x[t]])]);const keep=[];for(let t=0;t<x.length;t+=3)if(size[at(near[x[t]])]*50>=most)keep.push(x[t],x[t+1],x[t+2]);if(keep.length<x.length){m.idx=x.constructor.from(keep);m.n=null}return m}
const onSkin=(ctx,L,f,{mat,ease=.028,smoothing=6,least=.014,bend=0,over=null/* so much more, by the place: what is worn under it */})=>{const m=SI.cut({p:L.p,n:L.n,uv:L.uv,rest:L.rest,idx:L.idx,mat},q=>f(q)+.45),n=m.n.slice(),p0=m.p.slice();for(let i=0;i<m.p.length;i++)m.p[i]+=n[i]*ease;SI.relax(m,smoothing);if(bend&&SI.span){const was=m.p.slice();SI.span(ctx,m,{bend});/* from breast to breast, not from thigh to thigh */for(let i=0;i<was.length;i+=3){const w=smooth(1.0,1.8,m.rest[i+1]);if(w<1)for(let e=0;e<3;e++)m.p[i+e]=mix(was[i+e],m.p[i+e],w)}}
 /* made even it has sunk into what is round: there it is laid on the skin again, softly */const N=m.p.length/3,k=new Float32Array(N);for(let r=0;r<3;r++){let most=0;for(let i=0;i<N;i++){const o=i*3,d=(m.p[o]-p0[o])*n[o]+(m.p[o+1]-p0[o+1])*n[o+1]+(m.p[o+2]-p0[o+2])*n[o+2];k[i]=Math.max(0,least+(over?over(m.rest[o],m.rest[o+1]):0)-d);most=Math.max(most,k[i])}if(most<1e-4)break;for(let i=0;i<N;i++)for(let e=0;e<3;e++)m.p[i*3+e]+=n[i*3+e]*k[i];if(r<2)SI.relax(m,1)}
 m.n=null;return whole(SI.cut(m,f))}
const skinTight=(ctx,f,{mat,ease=.028,smoothing=8,net=null,bend=1.6})=>{const m=SI.shell(ctx,q=>f(q)+.45/* what is made even gives way at its edges: that part is cut off again */,{ease,smooth:smoothing,mat,push:true,bend,net});return m}
/* Clear of what is under it, once more, where that has a clear outside: not between arm and side. */
const lifted=SI.loop('layLift',{S:'solid',p:'f32',n:'f32',R:'f32',x:'u32',gap:'num',N:'int',K:'f32 out',k:'f32 room',s:'f32 room',w:'f32 room'},(S,p,n,R,x,gap,N,K,k,s,w)=>{let any=0;for(let i=0;i<N;i++){K[i]=0;const o=i*3,d=S.at(p[o],p[o+1],p[o+2]);if(d>=gap)continue;const y=R[o+1];if(Math.abs(R[o])-1.45-Math.max(0,y-4.55)*.55-Math.max(0,4.4-y)*.45>.15)continue;const u=S.out(p[o],p[o+1],p[o+2]);let c=n[o]*u[0]+n[o+1]*u[1]+n[o+2]*u[2];if(c<.25){if(Math.abs(u[1])<.55||y>3)continue;c=.6/* the upper edge of a waistband: over it, not down behind it */}k[i]=Math.min(.16,(gap-d)/Math.max(.5,c));K[i]=k[i];any=1}
 if(any===0)return 0;/* it spans what it has been lifted off */for(let i=0;i<x.length;i++)w[x[i]]+=2;for(let r=0;r<10;r++){for(let i=0;i<N;i++)s[i]=0;for(let i=0;i<x.length;i+=3){const a=x[i],b=x[i+1],c=x[i+2];s[a]+=K[b]+K[c];s[b]+=K[a]+K[c];s[c]+=K[a]+K[b]}for(let i=0;i<N;i++)if(w[i]>0){const q=(K[i]+s[i]/w[i])/2;K[i]=Math.max(r<7?k[i]:0,q)}}return 1})
const lay=(ctx,m,gap,times=3)=>{const N=m.p.length/3,K=new Float32Array(N);for(let t=0;t<times;t++){const n=SI.meshNormals(m),p=m.p;if(!lifted(ctx.solid,p,n,m.rest,m.idx,gap,N,K,N,N,N))break;for(let i=0;i<N;i++)for(let c=0;c<3;c++)p[i*3+c]+=n[i*3+c]*K[i]}m.n=null;return m}
/* Everything that belongs to a garment on the body learns which place of the standard body each of its points lies at, from the cloth it is sewn to or from the skin: so it goes with the skin into every pose (bare.js: close). */
const sewnTo=SI.loop('sewnTo',{P:'f32',step:'int',n:'int',S:'f32',all:'i32',from:'i32',l0:'int',l1:'int',l2:'int',NX:'int',NY:'int',NZ:'int',C:'num',R:'f32',o:'f32 out'},(P,step,n,S,all,from,l0,l1,l2,NX,NY,NZ,C,R,o)=>{for(let i=0;i<n;i++){const x=P[i*step],y=P[i*step+1],z=P[i*step+2],a=Math.floor(x/C)-l0,b=Math.floor(y/C)-l1,c=Math.floor(z/C)-l2;let d0=9,d1=9,d2=9,q0=-1,q1=-1,q2=-1;for(let r=1;r<8;r++){d0=9;d1=9;d2=9;q0=-1;q1=-1;q2=-1;const u0=Math.max(0,a-r),u1=Math.min(NX-1,a+r),v0=Math.max(0,b-r),v1=Math.min(NY-1,b+r),w0=Math.max(0,c-r),w1=Math.min(NZ-1,c+r);if(w0<=w1)for(let u=u0;u<=u1;u++)for(let v=v0;v<=v1;v++){const q=(u*NY+v)*NZ,e1=from[q+w1+1];for(let g=from[q+w0];g<e1;g++){const X=S[g*3]-x,Y=S[g*3+1]-y,Z=S[g*3+2]-z,e=X*X+Y*Y+Z*Z,s=all[g];if(e>=d2)continue;if(e<d0){d2=d1;q2=q1;d1=d0;q1=q0;d0=e;q0=s}else if(e<d1){d2=d1;q2=q1;d1=e;q1=s}else{d2=e;q2=s}}}if(q0>=0&&(r>1||d0<C*C))break}
  let sum=0,x0=0,x1=0,x2=0;for(let j=0;j<3;j++){const s=j===0?q0:j===1?q1:q2,d=j===0?d0:j===1?d1:d2;if(s<0||Math.abs(R[s*3]-R[q0*3])+Math.abs(R[s*3+1]-R[q0*3+1])>=.6)continue;const w=1/(d+1e-4);sum+=w;x0+=R[s*3]*w;x1+=R[s*3+1]*w;x2+=R[s*3+2]*w}if(sum===0)sum=1;o[i*3]=x0/sum;o[i*3+1]=x1/sum;o[i*3+2]=x2/sum}return 0})
const bound=(q,src,step=3,only=q.on/* 'arm' | 'trunk': the part of the garment it is sewn to, where another lies as near */)=>{const P=q.P||q.p,n=P.length/step,S=src.p,R=src.rest,C=.14,half=src.half||S.length/3,of=[];for(let i=0;i<half;i++)if(!only||(armOf([R[i*3],R[i*3+1]])>0)===(only==='arm'))of.push(i);const o=new Float32Array(n*3);if(of.length){const Q=new Float32Array(of.length*3);of.forEach((i,k)=>{Q[k*3]=S[i*3];Q[k*3+1]=S[i*3+1];Q[k*3+2]=S[i*3+2]});const g=SI.bare.grid(Q,C);sewnTo(P,step,n,g.P,g.all.map(k=>of[k]),g.from,g.lo[0],g.lo[1],g.lo[2],g.N[0],g.N[1],g.N[2],C,R,o)}q.rest=o;q.close=true;return q}
/* A jumper on somebody with a body of their own: how low it goes (on the standard body) and how far down the arm. */
const knitHem=(o,full=false/* the whole person is seen: it goes as far down as it is long, till where the legs part */)=>o.length_cm?clamp(5.75-num(o.length_cm,64)*CM*(full?.96:.76),full?-.45:.7,3.3):full&&(o.length||'hip')==='hip'?-.25:LONG[o.length]??LONG.hip,knitSleeve=o=>o.sleeve==='short'?clamp(num(o.sleeve_cm,14),6,24)*CM:o.sleeve==='elbow'?SLEEVE.elbow:o.sleeve==='three_quarter'?SLEEVE.three_quarter:3.95
/* The ribbed ends of a jumper: m (cut to where it ends) -> what is knitted plain, which bags a little over them, and the bands themselves, which hold on to the body. A band is cut from the same cloth, so that nothing gapes. h: {hem, cuff} heights in dm of the standard body; rib: T().ribbing */
const banded=(ctx,L,m,{hem,sl,h,cuff,rib,K,loose=.05})=>{const over=overBand(ctx),n=m.n||SI.meshNormals(m),R=m.rest,N=R.length/3,F=SI.bare.foot(L,R),far=new Float32Array(N);for(let i=0;i<N;i++){const q=[R[i*3],R[i*3+1],R[i*3+2]],arm=armOf(q)>0;far[i]=arm?(sl-cuff)-down(q):q[1]-(hem+h);const d=far[i],own=(m.p[i*3]-F.p[i*3])*F.n[i*3]+(m.p[i*3+1]-F.p[i*3+1])*F.n[i*3+1]+(m.p[i*3+2]-F.p[i*3+2])*F.n[i*3+2],tight=arm?.045*K:Math.max(.06*K+loose*.5,over?over(q[0],q[1])+.05:0),hold=smooth(.16,-.14,d)*(arm?1:.75),want=Math.min(own,tight),bag=(arm?.05:.045)*K*Math.exp(-(((d-.26)/.20)**2));const s=(want-own)*hold+bag;for(let e=0;e<3;e++)m.p[i*3+e]+=F.n[i*3+e]*s}
 m.n=null;const f=SI.refine(m),R2=f.rest,far2=i=>{const q=[R2[i*3],R2[i*3+1],R2[i*3+2]];return armOf(q)>0?(sl-cuff)-down(q):q[1]-(hem+h)};f.n=SI.meshNormals(f);const body=SI.cut(f,(q,i)=>far2(i)),band=SI.cut(f,(q,i)=>-far2(i));body.n=null;/* the ribs run along the arm and up the body: a whole number of them goes round */const P=rib.period,round=(d,r)=>Math.max(12,Math.round(TAU*r/P))*P/TAU,uv=band.uv,nb=band.n;for(let i=0;i<uv.length/2;i++){const q=[band.rest[i*3],band.rest[i*3+1],band.rest[i*3+2]],arm=armOf(q)>0;if(arm){const s=Math.sign(q[0]),c=[3.13+(down(q)-2.28)*.575,3.49-(down(q)-2.28)*.545,.24+(down(q)-2.28)*.61],v=[Math.abs(q[0])-c[0],q[1]-c[1],q[2]-c[2]],a=Math.atan2(v[0]*.727+v[2]*-.686,v[0]*.373+v[1]*.838+v[2]*.396);uv[i*2]=s*a*round(1,.34);uv[i*2+1]=-down(q)}else{uv[i*2]=Math.atan2(q[0],q[2]+.1)*round(1,1.62);uv[i*2+1]=q[1]}for(let e=0;e<3;e++)band.p[i*3+e]+=nb[i*3+e]*.004}
 for(const c of T().rims(band))if(c.length>9){const q=c.map(i=>[band.rest[i*3],band.rest[i*3+1],band.rest[i*3+2]]),arm=armOf(q[0])>0,e=q.reduce((s,v)=>s+(arm?sl-down(v):v[1]-hem),0)/q.length;if(e<.12)T().trimmed(band,c,{soft:4})}
 band.mat=rib.mat;band.n=null;return{body,band}}
/* HOW LOOSE CLOTH HANGS. m lies on the body with a little room; a garment that is wider than the body is not blown up all round: it lies on the shoulders, falls plumb from wherever the body stands out furthest (breast, belly, shoulder blades, seat),
   and what is still too much goes into upright folds that open towards the hem. A sleeve is a cone: nothing at the shoulder, widest where it ends. girth: how much wider than the body it is, all round (dm); sleeve: how far a sleeve stands off at its end (dm), t1 where that is on the arm; folds 0..1. */
/* the body in slices: how far out it is, by the triangles, so that no slice has a gap */
const slices=SI.loop('hungSlices',{R:'f32',P:'f32',x:'u32',cz:'f64',A:'int',NY:'int',DY:'num',Y0:'num',TAU:'num',B:'f32 out'},(R,P,x,cz,A,NY,DY,Y0,TAU,B)=>{const arm=i=>Math.abs(R[i*3])-1.45-Math.max(0,R[i*3+1]-4.55)*.55-Math.max(0,4.4-R[i*3+1])*.45;for(let i=0;i<NY*A;i++)B[i]=0;for(let t=0;t<x.length;t+=3){const a0=x[t],b0=x[t+1],c0=x[t+2];if(arm(a0)>.02||R[a0*3+1]<-1.2||arm(b0)>.02||R[b0*3+1]<-1.2||arm(c0)>.02||R[c0*3+1]<-1.2)continue;for(let u=0;u<=3;u++)for(let v=0;v<=3-u;v++){const a=u/3,b=v/3,c=1-a-b,p1=P[a0*3+1]*a+P[b0*3+1]*b+P[c0*3+1]*c,j=Math.round((Y0-p1)/DY);if(j<0||j>=NY)continue;const p0=P[a0*3]*a+P[b0*3]*b+P[c0*3]*c,z=P[a0*3+2]*a+P[b0*3+2]*b+P[c0*3+2]*c-cz[j],r=Math.hypot(p0,z),h=Math.atan2(p0,z)/TAU+1,k=Math.min(A-1,Math.floor((h-Math.floor(h))*A));if(r>B[j*A+k])B[j*A+k]=r}}return 0})
/* what hung says, for every point */
const falls=SI.loop('hungFalls',{p:'f32 inout',Q:'f32',arm:'f64',cz:'f64',G:'f32',B:'f32',W:'f32',deep:'f64',A:'int',NY:'int',DY:'num',Y0:'num',TAU:'num',N:'int',sleeve:'num',t1:'num',n:'int',ph:'num',seed:'num'},(p,Q,arm,cz,G,B,W,deep,A,NY,DY,Y0,TAU,N,sleeve,t1,n,ph,seed)=>{for(let i=0;i<N;i++){const o=i*3,x=Math.abs(Q[o]),y0=Q[o+1],z1=Q[o+2],a=x-1.45-Math.max(0,y0-4.55)*.55-Math.max(0,4.4-y0)*.45;if(a>0){/* the sleeve */const e0=(x-1.68)*.636-(y0-5.25)*.772,e1=x-3.13,e2=y0-3.49,e3=z1-.24,e4=2.28+e1*.575-e2*.545+e3*.61,ew=smooth(-.45,.45,(e1*.605-e2*.659+e3*.305)*1.06),t=e0+(e4-e0)*ew,f=clamp(t*2,1,8.4),k=Math.floor(f),s=Q[o]>0?0:48,c0=s+k*4,c1=s+Math.min(11,k+1)*4;if(arm[c0+3]===0||arm[c1+3]===0)continue;const n0=arm[c0+3],n1=arm[c1+3],q0=arm[c0]/n0,q1=arm[c0+1]/n0,q2=arm[c0+2]/n0,r0=arm[c1]/n1,r1=arm[c1+1]/n1,r2=arm[c1+2]/n1,g=f-k;let u0=r0-q0,u1=r1-q1,u2=r2-q2;let l=Math.sqrt(u0*u0+u1*u1+u2*u2);if(l===0)l=1;u0=u0/l;u1=u1/l;u2=u2/l;const v0=p[o]-mix(q0,r0,g),v1=p[o+1]-mix(q1,r1,g),v2=p[o+2]-mix(q2,r2,g),al=v0*u0+v1*u1+v2*u2;let h0=v0-u0*al,h1=v1-u1*al,h2=v2-u2*al;l=Math.sqrt(h0*h0+h1*h1+h2*h2);if(l===0)l=1;h0=h0/l;h1=h1/l;h2=h2/l;const w=smooth(.1,.5,a)*sleeve*Math.pow(clamp((t-.1)/Math.max(.6,t1-.1),0,1),.9)*(.88+.16*(Math.sign(Q[o])*h0)-.12*h2);p[o]+=h0*w;p[o+1]+=h1*w;p[o+2]+=h2*w;continue}
  const y=p[o+1],jj=clamp((Y0-y)/DY,0,NY-1.001),j=Math.floor(jj),f=jj-j,z0=mix(cz[j],cz[j+1],f),X=p[o],Z=p[o+2]-z0;let r=Math.hypot(X,Z);if(r===0)r=1e-6;const h=Math.atan2(X,Z)/TAU+1,kk=(h-Math.floor(h))*A-.5,k0=Math.floor(kk),k=k0<0?k0+A:k0,g=kk-k0,k1=k+1<A?k+1:0,J=j*A,M=J+A,w=smooth(4.85,4.25,y)*smooth(.02,-.35,a),more=Math.max(0,mix(mix(G[J+k],G[J+k1],g),mix(G[M+k],G[M+k1],g),f)-mix(mix(B[J+k],B[J+k1],g),mix(B[M+k],B[M+k1],g),f)),th=Math.atan2(X,Z),wave=.5+.5*Math.cos(th*n+ph+1.5*Math.sin(th*2+seed)+.5*Math.sin(y*.9+seed)),D=mix(deep[j],deep[j+1],f)*Math.pow(wave,1.5)*smooth(4.3,2.3,y)*(1-.9*mix(mix(W[J+k],W[J+k1],g),mix(W[M+k],W[M+k1],g),f)),d=(more+D)*w;p[o]+=X/r*d;p[o+2]+=Z/r*d}return 0})
const hung=(ctx,L,m,{girth=1,sleeve=.1,t1=2,folds=1,K=1})=>{const R=L.rest,P=L.p,A=96,DY=.1,Y0=5.6,NY=66,row=y=>(Y0-y)/DY,B=range(NY,()=>new Float32Array(A)),mid=range(NY,()=>[9,-9]),arm=[1,-1].map(()=>range(12,()=>[0,0,0,0]))
 for(let i=0;i<R.length;i+=3){const q=[R[i],R[i+1],R[i+2]];if(armOf(q)>.02){const t=down(q),k=Math.round(t*2);if(k>=0&&k<12&&t<4.3){const c=arm[q[0]>0?0:1][k];for(let e=0;e<3;e++)c[e]+=P[i+e];c[3]++}continue}const j=Math.round(row(P[i+1]));if(j>=0&&j<NY){mid[j][0]=Math.min(mid[j][0],P[i+2]);mid[j][1]=Math.max(mid[j][1],P[i+2])}}
 const cz=mid.map(([a,b])=>a<8?(a+b)/2:null);for(let j=0;j<NY;j++)if(cz[j]==null)cz[j]=cz[j-1]??cz.find(v=>v!=null)??0;for(let r=0;r<6;r++)for(let j=1;j<NY-1;j++)cz[j]=(cz[j-1]+2*cz[j]+cz[j+1])/4
 const turn=(x,z)=>(Math.atan2(x,z)/TAU+1)%1*A,x=L.idx;/* the body in slices: how far out it is, by the triangles, so that no slice has a gap */
 {const flat=new Float32Array(NY*A);slices(R,P,x,Float64Array.from(cz),A,NY,DY,Y0,TAU,flat);for(let j=0;j<NY;j++)B[j].set(flat.subarray(j*A,j*A+A))}
 for(const b of B){for(let k=0;k<A;k++)if(!b[k]){let u=1,v=1;while(u<A&&!b[(k+u)%A])u++;while(v<A&&!b[(k-v+A)%A])v++;if(u<A)b[k]=-(b[(k+u)%A]*v+Math.abs(b[(k-v+A)%A])*u)/(u+v)}for(let k=0;k<A;k++)b[k]=Math.abs(b[k])}
 /* where the arms lie at the sides there is no room for more */const G=range(NY,j=>B[j].slice()),h=clamp(girth/2.4),slope=.95*Math.pow(1-h,1.4)+.04,press=range(NY,j=>{const y=Y0-j*DY,t=(4.95-y)/1.28,o=new Float32Array(A);for(const s of[0,1]){const c=arm[s][clamp(Math.round(clamp(t,0,4)*2),0,11)];if(!c[3])continue;const at=turn(c[0]/c[3],c[2]/c[3]-cz[j]);for(let k=0;k<A;k++){const d=Math.abs((k+.5-at+A*1.5)%A-A/2);o[k]=Math.max(o[k],smooth(A*.12,A*.05,d)*smooth(.6,1.2,y))}}return o});
 const start=Math.round(row(4.75));for(let j=start+1;j<NY;j++)for(let k=0;k<A;k++){const own=B[j][k],fall=G[j-1][k]-slope*DY;G[j][k]=Math.max(own,mix(fall,Math.min(fall,own+.07),press[j][k]))}
 for(let r=0;r<5;r++)for(let j=start;j<NY;j++){const g=G[j].slice();for(let k=0;k<A;k++)G[j][k]=Math.max(B[j][k],(g[(k+1)%A]+2*g[k]+g[(k-1+A)%A])/4)}
 const round=g=>{let l=0;for(let k=0;k<A;k++){const a=k/A*TAU,b=(k+1)/A*TAU,r=g[k],q=g[(k+1)%A];l+=Math.hypot(r*Math.sin(a)-q*Math.sin(b),r*Math.cos(a)-q*Math.cos(b))}return l},rnd=ctx.rnd('plumb'),n=5+Math.floor(rnd()*3),ph=rnd()*TAU,seed=rnd()*50,N=m.p.length/3,p=m.p,Q=m.rest,left=range(NY,j=>j<start?0:clamp(girth-Math.max(0,round(G[j])-round(B[j])),0,girth)/Math.max(6,round(G[j]))),
  depth=j=>2*1.45/n*Math.sqrt(clamp(left[j],0,.32))*folds
 const flat=T=>{const o=new Float32Array(NY*A);T.forEach((t,j)=>o.set(t,j*A));return o};falls(p,Q,Float64Array.from(arm.flat(2)),Float64Array.from(cz),flat(G),flat(B),flat(press),Float64Array.from(range(NY,depth)),A,NY,DY,Y0,TAU,N,sleeve,t1,n,ph,seed)
 m.n=null;return m}
/* A long sleeve is cut narrower from the elbow down: at the wrist a finger fits in. */
const taper=(L,m,K)=>{const R=m.rest,p=m.p,F=SI.bare.foot(L,R);for(let i=0;i<R.length;i+=3){const q=[R[i],R[i+1],R[i+2]];if(armOf(q)<=0)continue;const w=smooth(2.2,3.8,down(q));if(!w)continue;let d=0;for(let e=0;e<3;e++)d+=(p[i+e]-F.p[i+e])*F.n[i+e];const s=(Math.min(d,.075*K)-d)*w*.85;if(s<0)for(let e=0;e<3;e++)p[i+e]+=F.n[i+e]*s}m.n=null;return m}
/* Over the band of trousers or a skirt everything on the trunk stays outside it. */
const past=(ctx,L,m,least=.03)=>{const over=overBand(ctx);if(!over)return m;const R=m.rest,p=m.p,F=SI.bare.foot(L,R),N=p.length/3,K=new Float32Array(N);let any=false;for(let i=0;i<N;i++){const q=[R[i*3],R[i*3+1],R[i*3+2]];if(armOf(q)>0)continue;const o=over(q[0],q[1]);if(o<=0)continue;let d=0;for(let e=0;e<3;e++)d+=(p[i*3+e]-F.p[i*3+e])*F.n[i*3+e];const w=o+least-d;if(w>0&&Math.hypot(p[i*3]-F.p[i*3],p[i*3+1]-F.p[i*3+1],p[i*3+2]-F.p[i*3+2])<o+least+.06/* what hangs away from him, below the seat, is outside already */){K[i]=w;any=true}}if(any){if(ctx.spec.stance){/* and the cloth round about goes along, so that it makes no step */const x=m.idx,K0=K.slice();for(let t=0;t<40;t++){const s=new Float32Array(N),n=new Float32Array(N);for(let a=0;a<x.length;a+=3){const u=x[a],v=x[a+1],w=x[a+2],q=K[u]+K[v]+K[w];s[u]+=q;s[v]+=q;s[w]+=q;n[u]+=3;n[v]+=3;n[w]+=3}for(let i=0;i<N;i++)if(n[i])K[i]=Math.max(K0[i],s[i]/n[i])}}for(let i=0;i<N;i++)for(let e=0;e<3;e++)p[i*3+e]+=F.n[i*3+e]*K[i];m.n=null}return m}
/* Beside its upper edge, where one sees under it, the cloth is nowhere below the skin at the same place: there it is laid on it again. f: the pattern, how far the edge is. */
const clear=(L,m,least,f)=>{const R=m.rest,p=m.p,x=m.idx,F=SI.bare.foot(L,R),N=p.length/3,W=new Float32Array(N);for(let i=0;i<N;i++){const o=i*3,X=Math.abs(R[o]);if(R[o+1]>2.4&&X>.8)W[i]=smooth(.85,1.1,X)*smooth(.8,.5,f([R[o],R[o+1],R[o+2]]))}/* what it is lifted by is evened out over the cloth round about, so the edge stays one line */for(let r=0;r<3;r++){let k=new Float32Array(N),any=false;for(let i=0;i<N;i++){if(!W[i])continue;const o=i*3;let d=0;for(let e=0;e<3;e++)d+=(p[o+e]-F.p[o+e])*F.n[o+e];if(d<least){k[i]=(least-d)*W[i];any=true}}if(!any)break;for(let t=0;t<(r<2?14:0);t++){const s=new Float32Array(N),n=new Float32Array(N);for(let a=0;a<x.length;a+=3){const u=x[a],v=x[a+1],w=x[a+2],q=k[u]+k[v]+k[w];s[u]+=q;s[v]+=q;s[w]+=q;n[u]+=3;n[v]+=3;n[w]+=3}for(let i=0;i<N;i++)if(n[i])s[i]=W[i]*Math.max(.92*k[i],s[i]/n[i]);k=s}for(let i=0;i<N;i++)if(k[i])for(let e=0;e<3;e++)p[i*3+e]+=F.n[i*3+e]*k[i]}m.n=null;return m}
/* Hem and sleeves turned up and sewn, as a T-shirt has them: the edge made even, a line of stitches above it. E: SI.casualTools.rims of the whole garment. */
const sewn=(ctx,L,m,o,{hem,K})=>{const strands=[],n=m.n||SI.meshNormals(m),col=T().shade(SI.dyeCol?.(o.cloth?.col)||o.cloth?.col||'#8a8a86',.72);for(const c of T().rims(m)){if(c.length<10)continue;const q=c.map(i=>at3(m.rest,i)),cuff=q.every(v=>Math.abs(v[0])>1.7),low=q.reduce((s,v)=>s+v[1],0)/q.length<hem+.3;if(!cuff&&!low)continue;const E=T().trimmed(m,c,{soft:4}),mid=E.reduce((s,v)=>add(s,v,1/E.length),[0,0,0]);
  /* two rows, a finger above the edge: the way up runs along the arm */const t0=q.reduce((s,v)=>s+down(v),0)/q.length,side=Math.sign(q[0][0]),mean=t=>{const c=[0,0,0,0];for(let i=0;i<L.rest.length;i+=3){const v=[L.rest[i],L.rest[i+1],L.rest[i+2]];if(v[0]*side>0&&armOf(v)>0&&Math.abs(down(v)-t)<.22){for(let e=0;e<3;e++)c[e]+=L.p[i+e];c[3]++}}return c.slice(0,3).map(v=>v/(c[3]||1))},up=cuff?unit(sub(mean(t0-.7),mean(t0))):[0,1,0];for(const h of[.16,.22]){const Q=E.map(v=>{const r=unit(sub(sub(v,mid),mul(up,dot(sub(v,mid),up))));return add(add(v,up,h*K),r,.010*K)});strands.push(Object.assign(T().stitches(ctx,[...Q,Q[0]],{col,every:.045,lift:.006}),{on:cuff?'arm':'trunk'}))}}return strands}
/* Whoever is seen whole (spec.stance) has a hem that is level all round: cut as he stands, not on the pattern, where the seat makes it climb. m reaches lower than it shall; hem: where on the pattern it ends in front. */
const level=(m,hem)=>{const R=m.rest,p=m.p;let s=0,c=0;for(let i=0;i<R.length;i+=3)if(R[i+2]>0&&Math.abs(R[i+1]-hem)<.06&&armOf([R[i],R[i+1],R[i+2]])<=0){s+=p[i+1];c++}const y=c?s/c:-9;return SI.cut(m,(q,i)=>armOf(q)>0?9:p[i*3+1]-y)}
SI.tops={hung,level,taper,past:(ctx,L,m)=>ctx.spec.stance?past(ctx,L,m):lay(ctx,past(ctx,L,m),.045),sewn,banded,knitHem,knitSleeve,armOf,down,bound,edged,onSkin,plan,pattern,hides,legs,NECK,SLEEVE,LONG}
SI.tops.wrists=(ctx,L,m,K)=>{/* sleeves go on over the wrist */const n=m.n||SI.meshNormals(m),dirs={},way=k=>dirs[k]??=(()=>{const c=[[0,0,0,0],[0,0,0,0]],R=L.rest,p=L.p;for(let i=0;i<R.length;i+=3){if((R[i]>0)!==(k>0))continue;const q=[R[i],R[i+1],R[i+2]];if(armOf(q)<=0)continue;const d=down(q),j=Math.abs(d-2.6)<.2?0:Math.abs(d-3.9)<.2?1:-1;if(j<0)continue;for(let e=0;e<3;e++)c[j][e]+=p[i+e];c[j][3]++}return SI.unit(SI.sub(c[1].slice(0,3).map(v=>v/c[1][3]),c[0].slice(0,3).map(v=>v/c[0][3])))})();for(let i=0;i<m.p.length/3;i++){const q=[m.rest[i*3],m.rest[i*3+1],m.rest[i*3+2]];if(armOf(q)<=0)continue;const w=smooth(3.2,3.95,down(q));if(!w)continue;const f=way(Math.sign(q[0]));for(let e=0;e<3;e++)m.p[i*3+e]+=f[e]*.34*w*K+n[i*3+e]*.02*w*K}m.n=null;return m}
SI.wear.chest_top=(ctx,o)=>{o={...o,cloth:{name:'jersey',col:'#e8e4da',...(o.cloth||{})}};const P=plan(o,{age:ctx.age,scale:ctx.scale,female:ctx.female?1:0});
 if(P.young)return SI.wear.chest_tshirt(ctx,{fit:P.fit,cloth:o.cloth,trim:o.trim,picture:o.picture,text:o.text,print:o.print,sleeve:o.sleeve});
 const K=T().size(ctx),own=SI.bareChest(ctx.spec),swim=P.body||P.cups!=='none',mat0=ctx.fabric(o.cloth.name,{...o.cloth,id:24}),mat=swim&&mat0.map&&!mat0.sheer&&o.cloth.name==='jersey'?{...mat0,shine:.30,rough:.42}:mat0,two=o.trim?.col?ctx.fabric(o.trim.name||o.cloth.name,{...o.trim,name:undefined,id:26}):{...mat,id:26},hem=hemOf(P),L=own?SI.figureOf(ctx,(x,y)=>y<5.99/* a change counts for its neighbours too: up to 6.3 */,true).long||null:null,{f,own:plumbed}=pattern(P,L),true_=plumbed?q=>plumbed.back(q):q=>q,meshes=[],strands=[]
 const J=ctx.fig.joints.neck,C=ctx.fig.chest,sl=P.sleeve==='none'?0:o.sleeve_cm?clamp(num(o.sleeve_cm,12),3,60)*CM*P.k:SLEEVE[P.sleeve],legF=P.body&&L?legs(P.leg):null,bottom=legF||(q=>own&&armOf(q)>0?9/* a sleeve ends by itself */:q[1]-Math.max(hem,own?-9:2.0)),arms=q=>{const a=armOf(q);return a>0?P.sleeve==='none'?.10-a/* the pattern itself ends before it */:sl-down(q):9}
 const cover=q=>Math.min(f(q),bottom(q),arms(q));let m
 if(P.fit>=.75||P.cups!=='none'){/* it lies on the body: a cup lies on the breast, everything else spans from breast to breast */
  const single=P.cups==='triangle'||P.cups==='underwire';const ease=mix(.05,.022,smooth(.75,1,P.fit));if(L)m=onSkin(ctx,L,cover,{mat,ease,smoothing:single?8:16,least:swim?.012:.016,bend:single?0:1.8,over:swim?null:overBand(ctx)});else{m=skinTight(ctx,cover,{mat,ease,smoothing:single?10:14,bend:single?0:1.8});m=SI.refine(m);if(!single&&SI.span)SI.span(ctx,m,{bend:1.8});m=SI.cut(m,cover)}}
 else{m=T().bodice(ctx,{mat,ease:mix(.12,.035,P.fit)*K,room:L?0:mix(.24,.0,P.fit)*K,folds:mix(1.35,.7,P.fit)*K,soft:num(o.drape,.12),low:hem,net:L,plumb:L?{girth:mix(1.9,.2,P.fit/.75)*K,sleeve:mix(.16,.04,P.fit/.75)*K,t1:sl||2,folds:.8,K}:null});m=SI.cut(m,q=>Math.min(f(q),arms(q),L&&armOf(q)>0?9:q[1]-hem))}
 /* which way an arm runs, from one place on it to another */const dirs={},along=(k,a,b)=>dirs[k+a+b]??=(()=>{const c=[[0,0,0,0],[0,0,0,0]],R=L?L.rest:m.rest,p=L?L.p:m.p;for(let i=0;i<R.length;i+=3){if((R[i]>0)!==(k==='l'))continue;const q=[R[i],R[i+1],R[i+2]];if(armOf(q)<=0)continue;const d=down(q),j=Math.abs(d-a)<.2?0:Math.abs(d-b)<.2?1:-1;if(j<0)continue;for(let e=0;e<3;e++)c[j][e]+=p[i+e];c[j][3]++}return c[0][3]&&c[1][3]?SI.unit(SI.sub(c[1].slice(0,3).map(v=>v/c[1][3]),c[0].slice(0,3).map(v=>v/c[0][3]))):[0,-1,0]})();
 if(L&&P.sleeve==='long'&&!o.sleeve_cm){/* it goes on over the wrist */const n=m.n||SI.meshNormals(m);for(let i=0;i<m.p.length/3;i++){const q=[m.rest[i*3],m.rest[i*3+1],m.rest[i*3+2]];if(armOf(q)<=0)continue;const w=smooth(3.3,4.12,down(q));if(!w)continue;const k=q[0]>0?'l':'r',f=along(k,2.6,3.9);for(let e=0;e<3;e++)m.p[i*3+e]+=f[e]*.24*w*K+n[i*3+e]*.03*w*K}m.n=null}
 const scoop=P.neck==='scoop'&&P.sleeve==='short'&&P.cups==='none'&&!P.body
 if(scoop)T().roundScoop(ctx,m,K,.30)
 m.mat=mat;const E=scoop?null:seams(m,5);if(!P.body&&P.cups==='none'){if(L){past(ctx,L,m);clear(L,m,.024,f)}lay(ctx,m,.040);if(L)clear(L,m,.02,f)}/* faint pulls where a tight cloth is stretched */
 // The armhole hugs the shoulder. Draw in the cloth beside it as
 // well as the cut line, then turn the binding on the finished edge.
 const armhole=e=>P.sleeve==='none'&&!P.ribbon&&e.rest?.every(q=>Math.abs(q[0])>.65)&&e.rest.some(q=>q[1]>5.2)
 const edges=E||seams(m,12)
 if(!swim&&sl&&P.edge==='bind'){
  // Lay the band back against the shoulder before binding
  // the edge. Leave the centre and the point of a V alone.
  const S=ctx.bare
  for(const e of edges)if(e.rest.some(q=>q[1]>5.2&&Math.abs(q[0])<1.46)){
   const original=e.chain.map(j=>at3(m.p,j))
   T().trimmed(m,e.chain,{soft:10})
   e.chain.forEach((j,i)=>{
    const w=smooth(.23,.56,Math.abs(m.rest[3*j]))*smooth(4.87,5.48,m.rest[3*j+1])
    if(!w){m.p.set(original[i],3*j);return}
    const p=at3(m.p,j),q=add(p,S.out(...p),clamp(.024*K-S.at(...p),-.14,0))
    m.p.set(lerp(original[i],q,w),3*j)
   })
  }
 }
 if(!swim&&edges.some(armhole)){
  const S=ctx.bare
  for(let i=0;i<m.p.length;i+=3){
   const q=at3(m.rest,i/3),w=smooth(.82,1.15,Math.abs(q[0]))*smooth(4.18,4.78,q[1])
   if(!w)continue
   const p=at3(m.p,i/3),d=S.at(...p)
   m.p.set(add(p,S.out(...p),clamp(.027*K-d,-.13,.032)*w),i)
  }
  const soft=SI.relax({...m,p:m.p.slice()},9)
  for(let i=0;i<m.p.length;i+=3){
   const w=smooth(.82,1.16,Math.abs(m.rest[i]))*smooth(4.09,4.55,m.rest[i+1])
   for(let j=i;j<i+3;j++)m.p[j]=mix(m.p[j],soft.p[j],w)
  }
  for(const e of edges)if(armhole(e))T().trimmed(m,e.chain,{soft:14})
  // At the shoulder the strap turns with the body. The shell
  // smooths over the corner, so bring the outer edge down again.
  for(let i=0;i<m.p.length;i+=3){
   const w=smooth(5.18,5.55,m.rest[i+1])*smooth(.78,1.10,Math.abs(m.rest[i]))
   if(!w)continue
   const p=at3(m.p,i/3),n=S.out(...p)
   m.p.set(add(p,n,w*clamp(.014*K-S.at(...p),-.14,0)),i)
  }
  lay(ctx,m,.013)
 }
 // The straps carry a loose camisole. Find the four join points
 // on the actual cut edge, before laying the binding over it.
 const joins=[]
 if(P.ribbon&&!swim&&P.strap>0&&P.straps!=='one'){
  for(const s of [-1,1])for(const front of [true,false]){
   if(!front&&P.straps==='halter')continue
   const x=front?(P.straps==='halter'?.46:.84+P.wide*.4):P.back==='racer'?.14:P.straps==='crossed'?.62:.80
   let at=-1,near=Infinity
   for(const e of edges)for(const i of e.chain){
    const q=at3(m.rest,i)
    if(q[1]<3.2||(front?q[2]<.25:q[2]>-.08))continue
    const d=Math.abs((plumbed?plumbed(q):q)[0]-s*x)+.7*Math.abs(f(q))
    if(d<near){near=d;at=i}
   }
   if(at<0)continue
   const q=at3(m.rest,at),target=placed(ctx,q),lift=clamp(target[1]-m.p[at*3+1],0,.56*K)
   joins.push({s,front,at,q,lift})
  }
  for(let i=0;i<m.rest.length;i+=3){
   const x=m.rest[i],y=m.rest[i+1],z=m.rest[i+2]
   let lift=0
   for(const j of joins){
    const w=smooth(2.65,j.q[1]-.20,y)*smooth(1.63,.24,Math.abs(x-j.q[0]))*smooth(-.2,.35,j.front?z:-z)
    lift=Math.max(lift,j.lift*w)
   }
   m.p[i+1]+=lift
  }
  lay(ctx,m,.032)
  if(L)clear(L,m,.022,f)
  for(const e of edges)if(e.rest.some(q=>q[1]>3.8))T().trimmed(m,e.chain,{soft:4})
 }
 T().onto(ctx,m);const M=SI.clothUV(ctx,m);if(!own)T().covers(ctx,M);meshes.push(T().finish(ctx,M,{thick:swim?.016:.02}))
 for(const e of edges)if(e){const low=e.rest?e.rest.reduce((s,q)=>s+q[1],0)/e.rest.length<hem+.25&&!P.body:false;const cuff=e.rest?e.rest.every(q=>Math.abs(q[0])>1.7):false;if((low||cuff)&&(P.edge==='rib'||P.edge==='plain')&&P.length!=='bust'||low&&P.length!=='bust'&&P.length!=='crop'){/* turned up and sewn */if(cuff&&L){const k=e.rest[0][0]>0?'l':'r',d=e.rest.reduce((s,q)=>s+down(q),0)/e.rest.length,v=along(k,Math.max(.3,d-.6),Math.max(.9,d-.1)),mid=e.reduce((s,q)=>SI.add(s,q,1/e.length),[0,0,0]);strands.push(Object.assign(T().stitches(ctx,(Q=>[...Q,Q[0]])(e.map(q=>{const r=SI.unit(SI.sub(q,mid));return add(add(q,v,-.13*K),r,.012*K)})),{col:T().shade(SI.dyeCol?.(o.cloth.col)||o.cloth.col,.72),every:.05,lift:.008}),{on:'arm'}));continue}const S=ctx.solid,Q=e.map(q=>{const n=S.out(...q);return add(q,[0,cuff?.12:.14,0],K)}).map(q=>{const d=S.at(...q),n=S.out(...q);return add(q,n,.006-d)});strands.push(T().stitches(ctx,[...Q,Q[0]],{col:T().shade(SI.dyeCol?.(o.cloth.col)||o.cloth.col,.72),every:.05,lift:.008}));continue}if(armhole(e)&&P.edge==='rib'&&o.cloth.name==='jersey'&&!o.trim?.name){
  meshes.push(...edged(ctx,m,e.chain,'bind',{...two,id:25},{...o,edge_cm:num(o.edge_cm,1.1)},K,true));continue
 }
 meshes.push(...(P.edge==='rib'&&!cuff?ribbed(ctx,e,o,K):edged(ctx,m,e.chain,cuff&&P.edge==='rib'?'bind':P.edge,two,o,K,joins.length>0&&P.edge==='bind')))}
 if(scoop&&P.fit<.8&&o.cloth.name==='jersey'){
  const neck=edges.find(e=>e.rest.some(q=>q[1]>5.3&&Math.abs(q[0])<1.46))
  if(neck)T().fall(ctx,o,K,neck,meshes,strands,meshes[0],M,1.65-1.6*P.fit,1)
 }
 // Keep the side in pattern coordinates. On a turned torso both
 // ends can be on the same side of the image.
 const ribbons=new Map(),attach=(s,r)=>{ribbons.set(s,r);meshes.push(r)}
 /* ribbons over the shoulders, round the neck or across the back */
 if(P.ribbon&&P.strap>0){const w=P.strap,y=x=>{/* where the upper edge lies in front of and behind the shoulder */let a=5.6;while(a>3&&f(true_([x,a,.9]))<0)a-=.02;let b=5.6;while(b>3&&f(true_([x,b,-.75]))<0)b-=.02;return[a,b]},x0=P.straps==='halter'?(P.cups==='triangle'?.84:.46):clamp(P.cups==='none'?.84+P.wide*.4+/* its inner edge is that of the corner */w*CM*P.k*.42:.90,.6,1.1),[ya,yb]=y(x0)
  if(P.straps==='one'){/* cut in one */}
  else for(const s of[1,-1]){if(P.straps==='halter')attach(s,ribbon(ctx,[[s*x0,ya-.10,1.2],[s*mix(x0,.60,.5),mix(ya,5.45,.6),1.0],[s*.60,5.60,.50],[s*.60,5.84,.20],[s*.44,5.97,-.05],[0,6.02,-.26]],w,two,{smoothing:16,solid:joins.length?ctx.bare:ctx.solid}));
   else{const cross=P.straps==='crossed'?-1:1,xb=P.back==='racer'?.14:cross<0?.62:.80;attach(s,ribbon(ctx,resample([[s*x0,ya-.12,1.2],[s*x0,(ya+5.4)/2,1.0],[s*mix(x0,.84,.7),5.56,.40],[s*.84,5.67,.02],[s*mix(x0,xb*cross,.35),5.20,-.62],[s*mix(x0,xb*cross,.7),4.80,-.80],[s*xb*cross,yb-.10,-.80]],40).map(true_),w,two,{smoothing:40,n:60,solid:joins.length?ctx.bare:ctx.solid}))}}}
 // Carry the ends into the seam allowance, following the finished
 // cloth rather than stopping at the corresponding point on skin.
 for(const j of joins){
  const at=at3(m.p,j.at),side=j.front||P.straps!=='crossed'?j.s:-j.s
  const r=ribbons.get(side)
  if(!r)continue
  const row=j.front?0:r.rows-1,mid=lerp(at3(r.p,row*r.cols+3),at3(r.p,row*r.cols+4),.5)
  const shift=sub(add(add(at,[0,-.052*K,0]),C.front,(j.front?1:-1)*.012*K),mid)
  // Spread the pull along the ribbon. Keep its width across the
  // centre line and take up slack between the seam and the shoulder.
  const span=Math.min(15,Math.floor(r.rows/3))
  for(let c=0;c<r.cols;c++){
   const idx=i=>(row+(j.front?i:-i))*r.cols+c
   const points=range(span+1,i=>at3(r.p,idx(i)))
   points[0]=add(points[0],shift)
   const run=SI.straps.even(points,90,false)
   for(let i=0;i<span;i++)r.p.set(run[i],3*idx(i))
  }
  r.n=null
 }
 if(P.cups==='triangle'){/* the cord that holds the cups, round the back */const ring=range(90,i=>{const a=i/90*TAU,b=Math.cos(a);return ctx.round(a,3.47+.05*smooth(.2,-1,b),.0)});meshes.push(SI.straps.band(ctx,SI.straps.even(ring.map(q=>q.at),6,true),Math.max(.45,P.strap)*CM*K,two,{thick:.02,gap:.012,closed:true,stiff:8}).mesh)}
 if(o.picture&&SI.straps.printed)meshes.push(...SI.straps.printed(ctx,o,[meshes[0]],{y:4.25}));const all=meshes.filter(q=>q?.idx?.length);if(own&&L){const skin=all.length?{p:L.p,rest:L.rest}:null,cloth={p:m.p,rest:m.rest};for(const q of all){if(q.rest&&q.rest.length===q.p.length)q.close=true;else bound(q,q.lies==='skin'?skin:cloth)}for(const s of strands)bound(s,cloth,4)}return{meshes:all,strands}}
SI.wear.chest_top.layer=20
SI.wear.chest_top.under=(o,{age,female,bare})=>{if(!(age>=18))return null;const P=plan(o,{age,female}),c={cloth:{name:'jersey',col:'#e8e4da',...(o.cloth||{})}};if(P.sleeve!=='none'&&P.y0>5.2)return SLEEVE[P.sleeve]>3?null:{top:4.9,...c};return{top:clamp(Math.min(P.y0,P.ribbon?4.6:5.2)-.10,4.72,5.2),...c}}
}
