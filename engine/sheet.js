/* SHEET: paper, chalk and age on the graphics card, for everything that is drawn or printed on a sheet.        (owner: media-paper; needs gpu.js, pixels.js; support.js when it is called)
   The same papers, the same grain and the same marks as SI.paper and SI.agePaper in support.js make in arrays, from the same table of chance; those stay for media that work in arrays.

   SI.sheet.paper(o) -> p     options as SI.paper, and cloud, fine (1): how much of the kind's cloudiness and of its tangle of fibres is seen, fibres (1): how many single fibres lie on it (below 1 they are short, too: specks). {w,h,mm,px,seed,kind,years,soft,tooth,base, rgb, grain, height, inside?}: the last four are textures (rgb: sRGB 0..1; grain r16f 0..1; height r16f).
                              The last few papers are kept, so the same sitter drawn again costs nothing: never draw INTO them, and never give them back.
   SI.sheet.age(rgb, o) -> texture      SI.agePaper; ink: a texture
   SI.sheet.finish(p, rgb, o) -> canvas  age and scan in one go: o {year, kind of age, scan: kind of scan, ..age options}
   SI.sheet.lay(rgb, a, dark, light, k=1) -> texture    dry colour a (0..1) over a picture: thin colour is lighter than thick
   SI.sheet.lut(f, n=256) -> texture     a small curve 0..1 of your own as a table; in GLSL: float curve(sampler2D t, float v)

   new SI.sheet.Dry(p, {soft, firm, blunt, top, rgb, glaze, col, grain})     a layer of dry colour (texture .a, r16f: how much of the paper is covered) or, with rgb, strokes straight onto a picture
     blunt 0..1: the pressure falls away towards the edges of every stroke, as with a worn point; top (1): what one stroke covers at most, so that graphite stays grey where it is laid once
     .pull(P, m, flow=.8, hard=.35)      one stroke of m points: P = flat list x, y, half width, pressure. Strokes are collected and drawn together; within one stroke nothing is laid down twice
     .rub(code, {in, set}, amount=1, tooth=.5)    rubbed in with the finger: code "float need(ivec2 q)" 0..1
     .to(code, {in, set, box, blend})    any pass into the layer (code with "vec4 at(ivec2 q)"), after the strokes so far
     .over(code, {in, set})              the whole layer made anew: "vec4 at(ivec2 q)" that reads the old one from the sampler was
     .patch(x, y, w, h, values, blend='screen')   a small array laid into the layer
     .tex                                the layer with all strokes so far     .low() -> {w, h, S, a}  the layer now, read back at a quarter of its size (Uint8Array, 255 = full) */
{
const G=SI.gpu,P=SI.px,{clamp,mix,random,noise2}=SI,NOW=2026
const hashed=(...a)=>SI.support.hash(...a),ageOf=o=>Math.max(0,o.years??(o.year?NOW-o.year:0)),stepOf=L=>3/(L+16)/2.3
const hexed=c=>typeof c==='string'?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255):[...c]
// ---------------------------------------------------------------- small tables
const long=(a,W=4096)=>{const h=Math.ceil(a.length/W),b=a.length===W*h?a:new Float32Array(W*h);if(b!==a)b.set(a);return P.up(b,W,h,'r32f')}
const GET='float at1(sampler2D t,int i){return texelFetch(t,ivec2(i&4095,i>>12),0).r;}\n'
const lut=(f,n=256)=>{const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=f(i/(n-1));return P.up(a,n,1,'r32f')}
const CURVE='float curve(sampler2D t,float v){int n=textureSize(t,0).x;float x=clamp(v,0.,1.)*float(n-1);int i=min(int(x),n-2);return mix(texelFetch(t,ivec2(i,0),0).r,texelFetch(t,ivec2(i+1,0),0).r,x-float(i));}\n'
// ---------------------------------------------------------------- paper
// A row of lines at uneven spacing, drawn eight times too large and averaged to the pixel (as comb() in support.js): the table, with its mean taken off.
function comb(len,pitch,seed,profile,{jitter=.05,vary=.3}={}){const r=random(seed),S=8,n=Math.ceil(len*S)+S*64,a=new Float32Array(n);let p=-r()*pitch;while(p<len+64){const q=pitch*(1+jitter*SI.normal(r)),k=1+vary*(r()*2-1);for(let i=Math.max(0,Math.ceil(p*S));i<Math.min(n,(p+q)*S);i++)a[i]=k*profile((i/S-p)/q);p+=q}
 const c=new Float64Array(n+1);for(let i=0;i<n;i++)c[i+1]=c[i]+a[i];const b=new Float32Array(n);let m=0;for(let i=0;i<n;i++){const l=Math.max(0,i-S/2),e=Math.min(n,i+S/2);m+=b[i]=(c[e]-c[l])/(e-l)}m/=n;for(let i=0;i<n;i++)b[i]-=m;return b}
/* The fibres and husks of support.js as pieces for px.lines; fibres shorter than a few pixels in three pieces instead of six. */
function fibres(px,w,h,seed,K,blue){const r=random(seed),area=w*h/px/px/100,few=K.few??1,n=Math.min(13000,Math.round(area*14*K.fib*few)),F=[],D=blue?[]:null,wd=Math.min(.9,.05*px),wb=Math.min(1,.07*px);for(let i=0;i<n;i++){const plain=r()<.2,l=(.4+2.2*r()*r())*px*(few<1?.3:1),g=l<9?2:1;let x=r()*w,y=r()*h,a=(r()-.5)*2.8;const X=[x,y],b=(r()-.5)*.9;for(let j=1;j<=6;j++){a+=b+(r()-.5)*.6;x+=Math.cos(a)*l/6;y+=Math.sin(a)*l/6;if(j%g===0)X.push(x,y)}const v=(r()<.66?-1:.8)*(plain?14+16*r():4+7*r());for(let j=2;j<X.length;j+=2)F.push(X[j-2],X[j-1],X[j],X[j+1],wd,v);if(D&&i%2){const v=(r()<.6?1:-1)*(3+6*r());for(let j=2;j<X.length;j+=2)D.push(X[j-2],X[j-1],X[j],X[j+1],wb,v)}}
 const m=Math.round(area*.10*K.husk*(.6+.8*r()));for(let i=0;i<m;i++){const x=r()*w,y=r()*h,a=r()*3.14,z=K.speck||1,l=(.12+.45*r()*r())*Math.sqrt(z)*px;F.push(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,Math.min(1.4,.13*z*(.6+.6*r())*px),-(14+16*r())*(K.speck||1))}return[F,D]}
const hide=(w,h,px,seed)=>{const r=random(seed),patch=noise2(seed,32),n=Math.round(w*h/px/px*.55),F=[];for(let i=0;i<n;i++){const x=r()*w,y=r()*h;if(patch(x/(34*px),y/(40*px))<.52)continue;const a=1.1+patch(x/(60*px)+9,y/(60*px))*1.2,l=.22*px;F.push(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,Math.min(1.2,.14*px),-3.2)}return F}
const kept=new Map(),KEEP=3
function paper(o={}){const{w=1024,h=1280,seed=1,mm=300,kind='wove',tint,tone=1,relief=1}=o,key=JSON.stringify([w,h,seed,mm,kind,tint,tone,relief,ageOf(o),o.year,o.col,o.laid,o.turn,o.china,o.cloud,o.fine,o.fibres]);let p=kept.get(key);if(p){kept.delete(key);kept.set(key,p);return p}
 while(!G.dry&&kept.size>=KEEP){const[k,v]=kept.entries().next().value;kept.delete(k);G.free(sheets(v))}
 p=P.work(()=>make(o,{w,h,seed,mm,kind,tint,tone,relief}));if(G.dry)G.once(...sheets(p));else kept.set(key,p);return p}
const sheets=v=>[v.rgb,v.grain,v.height,v.inside];G.resting(()=>{for(const v of kept.values())G.free(sheets(v));kept.clear()})
function make(o,{w,h,seed,mm,kind,tint,tone,relief}){const T=SI.support,K=T.KIND[kind]||T.KIND.wove,years=ageOf(o),px=w/mm,r=random(hashed(seed,1)),S=k=>hashed(seed,100+k)
 const own=T.lab(o.col||T.today(kind,years,tint,tone));if(!o.col){const v=kind==='modern'?.35:1;own[0]+=(r()-.5)*3*v;own[1]+=(r()-.5)*.8*v;own[2]+=(r()-.5)*2.4*v}const base=T.fromLab(...own),k1=stepOf(own[0])
 // One pass for everything that is chance: x felt, y tangle of fibres, z cloud, w tooth.
 const chance=P.field(w,h,[...K.felt.map(([cx,cy,a],i)=>[cx*px,cy*px,S(i),a,0]),[.15*px,.10*px,S(12),.5,1],[.34*px,.20*px,S(13),.62,1],[9*px,8*px,S(20),.75,2],[Math.max(9,2.6*px),Math.max(8,2.2*px),S(21),.5,2],[45*px,50*px,S(22),.7,2],[.24*px,.19*px,S(14),.85,3],[.48*px,.36*px,S(15),.75,3]],{fmt:'rgba16f'}),sd=P.stats(chance,{c:0})
 // Wires of the mould.
 const laid=(o.laid??1)*(K.laid||0),wire={};let set={laid:0,chain:0,lean:0,turn:o.turn?1:0,rib:0,ribs:0,k1,rel:K.rel*relief*Math.min(1,Math.sqrt(px/3)),base,cloudL:K.cloud*(o.cloud??1)*.8,cloudB:K.cloud*(o.cloud??1)*.44,fine:K.fine*(o.fine??1),rag:K.rag||0}
 if(laid){const pitch=(kind==='ingres'?1.12:mix(1.25,1.0,clamp(((o.year||NOW-years)-1500)/300)))*px,len=Math.max(w,h),row=comb(len+16,pitch,S(30),t=>1-2.2*Math.exp(-(((t-.5)/.2)**2)),{jitter:.045,vary:.35}),first=r()*24,cp=(kind==='ingres'?26:mix(22,27,r()))*px,col=comb(len+16,cp,S(31),t=>{const d=Math.abs(t-.5)*cp/px;return-1.1*Math.exp(-((d/.28)**2))-.18*Math.exp(-((d/2.6)**2))},{jitter:.03,vary:.25}),sag=noise2(S(32),64),tilt=(r()-.5)*.012,lean=(r()-.5)*.008,sx=new Float32Array(len);for(let x=0;x<len;x++)sx[x]=8+tilt*x+(sag(x/(cp*.5),3)-.5)*.35*px+(sag(x/(70*px),9)-.5)*1.2*px
  wire.row=long(row);wire.col=long(col);wire.sx=long(sx);Object.assign(set,{laid,chain:K.chain||0,lean,rows:row.length,cols:col.length,rib:kind==='ingres'?.8:.66,ribs:kind==='ingres'?.40:.62})}
 const skin=K.skin?P.lines(w,h,hide(w,h,px,S(33))):null,height=P.tmp(w,h,'r16f'),tooth=P.tmp(w,h,'r16f')
 G.pass(P.glsl.base+GET+`uniform sampler2D c,sd,row,col,sx,skin;uniform float laid,chain,lean,rib,ribs;uniform int turn,rows,cols;layout(location=0)out vec4 H;layout(location=1)out vec4 T;
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 c0=texelFetch(c,q,0);float a=c0.x/texelFetch(sd,ivec2(0),0).y+.35*c0.y,w=0.,k=0.;${laid?`int u=turn>0?q.x:q.y,v=turn>0?q.y:q.x;int i=int((float(u)+at1(sx,v))*8.),j=int((float(v)+8.+lean*float(u))*8.);float l=i<0||i>=rows?0.:at1(row,i);w=l*laid*(1.+.35*clamp(c0.z,-1.5,1.5));k=j<0||j>=cols?0.:at1(col,j)*chain*(1.+.35*l);`:''}
a+=w*rib+k*rib*.62;${skin?'a+=texelFetch(skin,q,0).r;':''}H=vec4(a);T=vec4(c0.w+.30*a+.25*c0.y+w*ribs-k*.13);}`,{to:[height,tooth],in:{c:chance,sd,...wire,...(skin?{skin}:{})},set})
 const grain=P.even(tooth),lit=P.shade(height),[F,D]=fibres(px,w,h,S(40),o.fibres==null?K:{...K,few:o.fibres},!!K.rag),bits=P.lines(w,h,F),more={};
 if(K.rag){more.blue=P.lines(w,h,D);more.rags=P.field(w,h,[[.35*px,.25*px,S(41),.55],[1.4*px,.8*px,S(42),.45]])}
 if(K.tusk){const r=random(S(43)),n=noise2(S(43),256),tilt=(r()-.5)*.10,bend=(r()-.5)*.10,cx=w*(.2+.6*r()),t=new Float32Array(Math.ceil(w*1.5*4));for(let i=0;i<t.length;i++){const m=i/4/px;t[i]=(n(m*1.15,3)-.5)*1.1+(n(m*2.9,7)-.5)*.8+(n(m*.32,11)-.5)*1.1}more.tusk=long(t);Object.assign(set,{tilt,bend,cx,tusks:t.length})}
 const china=kind==='china';if(china){const m=.09*mm,C=(o.china||[m,m,mm-2*m,h/px-2.6*m]).map(v=>v*px);more.edge=P.table(S(50),64);Object.assign(set,{china:C,under:T.today('plate',years,null,tone)})}
 const rgb=P.tmp(w,h,'rgba16f',{linear:true}),inside=china?P.tmp(w,h,'r16f'):null
 G.pass(P.glsl.base+GET+`uniform sampler2D c,lit,bits,blue,rags,tusk,edge;uniform float k1,rel,cloudL,cloudB,fine,rag,tilt,bend,cx,px;uniform int tusks;uniform vec3 base,under;uniform vec4 china;layout(location=0)out vec4 O;${china?'layout(location=1)out vec4 I;':''}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 c0=texelFetch(c,q,0);float s=texelFetch(lit,q,0).r,e=clamp(texelFetch(bits,q,0).r,-32.,16.),L=s*rel+c0.z*cloudL+e+c0.y*fine;
${K.tusk?`{ivec2 S=textureSize(c,0);float h=float(S.y),v=(float(q.y)-h/2.)/h,x=float(q.x),u=x+float(S.x)*.25+tilt*v*h+bend*v*v*(x-cx)+sin(v*5.)*.35*px;L+=at1(tusk,clamp(int(u*4.),0,tusks-1))*.85;}`:''}
float f=1.+L*k1,d=e<0.?e*k1:0.;vec3 m=vec3(f*(1.-d*.35),f,f*(1.+c0.z*cloudB*k1+d*.45));${K.rag?'{float v=(texelFetch(blue,q,0).r+texelFetch(rags,q,0).r)*rag*.02;m*=vec3(1.-v,1.-.25*v,1.+v*.8);}':''}
vec3 col=base*m;${china?`float y=float(q.y),x=float(q.x),j=(n2(edge,vec2(1.,y/(14.*px)))-.5)*.35*px,g=min(min(x-china.x+j,china.x+china.z-x+j),min(y-china.y,china.y+china.w-y)),z=clamp(g+.5,0.,1.);float f2=1.+(s*rel*1.9+c0.z*.25+c0.y*1.5)*k1;col=mix(under*f2,col,z)*(abs(g)<.9?.978:1.);I=vec4(z);`:''}O=vec4(min(col,1.),1);}`,{to:china?[rgb,inside]:rgb,in:{c:chance,lit,bits,...more},set:{...set,px}})
 for(const t of[rgb,grain,height,inside])if(t)P.hold(t)
 return{w,h,mm,px,seed,kind,years,soft:K.soft,tooth:K.tooth,base,rgb,grain,height,...(china?{inside,under:set.under}:{})}}
// ---------------------------------------------------------------- age
const USUAL={drawing:{foxing:.22,mat:.26,handling:.34,crease:.10},print:{foxing:.30,mat:.16,handling:.36,crease:.16},album:{foxing:.24,mat:.12,handling:.42,crease:.06},miniature:{foxing:0,mat:0,handling:0,crease:0},modern:{foxing:0,mat:0,handling:.12,crease:0},pastel:{foxing:0,mat:0,handling:0,crease:0}}
/* A spot worked out in JavaScript on its own small piece of the sheet: [x, y, w, h, values]. */
const spot=(w,h,x0,y0,x1,y1,f)=>{x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));x1=Math.min(w,Math.ceil(x1));y1=Math.min(h,Math.ceil(y1));if(x1<=x0||y1<=y0)return null;const W=x1-x0,H=y1-y0,a=new Float32Array(W*H);for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++)a[i]=f(x+x0,y+y0);return[x0,y0,W,H,a]}
const lay2=(to,list,blend='add')=>{for(const s of list){if(!s)continue;const[x,y,w,h,a]=s,t=P.up(a,w,h,'r32f');G.pass('uniform sampler2D t;uniform ivec2 p;out vec4 o;void main(){o=vec4(texelFetch(t,ivec2(gl_FragCoord.xy)-p,0).r);}',{to,in:{t},set:{p:[x,y]},box:[x,y,w,h],blend});P.give(t)}return to}
const fox=(w,h,px,seed,k,keep)=>{const r=random(seed),n=noise2(seed,64),count=Math.round(4+7*r()*k),cx=r()*w,cy=r()*h,out=[];for(let c=0,t=0;c<count&&t<200;t++){let x,y;if(r()<.5){x=cx+SI.normal(r)*.16*w;y=cy+SI.normal(r)*.16*h}else{x=r()*w;y=r()*h}if(x<0||y<0||x>=w||y>=h||((x/w-keep[0])/keep[2])**2+((y/h-keep[1])/keep[3])**2<1)continue;c++;const R=(.5+1.9*r()*r())*px,a=(1.7+1.9*r())*k,pin=r()<.3,E=Math.ceil(R*2.6),q=r()*50;
  out.push(spot(w,h,x-E,y-E,x+E+1,y+E+1,(X,Y)=>{const i=X-x,j=Y-y,u=Math.hypot(i,j)/R*(.72+.56*n(q+i/R*1.3+9,q+j/R*1.3+9)),v=Math.exp(-u*u*.9)*(.75+.5*n(q+i/R*3.1+30,j/R*3.1+30))+(u>.7&&u<1.3?.10*(1-Math.abs(u-1)/.3):0);return v>.01?v*a+(pin?1.6*Math.exp(-((Math.hypot(i,j)/(.16*px+.4))**2)):0):0}))}return out}
const thumb=(w,h,px,seed,k)=>{const r=random(seed),n=noise2(seed,64),spots=1+(r()*2|0),out=[];for(let s=0;s<spots;s++){const right=r()<.7,x=right?w-(3+10*r())*px:(3+10*r())*px,y=h*(r()<.75?.86+.12*r():.3+.4*r()),R=(6+6*r())*px,e=.75+.5*r();out.push(spot(w,h,x-R*2.2,y-R*2.2,x+R*2.2,y+R*2.2,(X,Y)=>{const u=Math.hypot((X-x)*e,(Y-y)/e)/R;return Math.exp(-u*u*1.3)*(.35+1.1*n(X/(4*px),Y/(4*px)))*k*.75}))}return out}
const dent=(w,h,px,seed,keep)=>{const r=random(seed),L=[],add=(Q,wd,val)=>{for(let i=1;i<Q.length;i++)L.push(...Q[i-1],...Q[i],wd,val(i))};if(r()<.55){let x,y,t=0;do{x=r()*w;y=r()*h}while(t++<60&&((x/w-keep[0])/(keep[2]+.08))**2+((y/h-keep[1])/(keep[3]+.08))**2<1);const l=(7+10*r())*px,a0=r()*6.28,Q=[];for(let i=0;i<=20;i++){const a=a0+(i/20-.5)*1.5;Q.push([x+Math.cos(a)*l*.8,y+Math.sin(a)*l*.8])}add(Q,1.2,i=>Math.sin(i/21*Math.PI))}
 else{const right=r()<.6,l=(9+12*r())*px,E=[[right?w-l:l,h-1.5],[right?w-1.5:1.5,h-l*(.8+.4*r())]],Q=[];for(let i=0;i<=24;i++)Q.push([mix(E[0][0],E[1][0],i/24)+(r()-.5)*.4*px,mix(E[0][1],E[1][1],i/24)+(r()-.5)*.4*px]);add(Q,1,()=>.5+.5*r())}return L}
const NOTHING='uniform float _;vec4 at(ivec2 q){return vec4(0);}'
function age(rgb,o={}){const{mm=300,seed=1,kind='drawing',edges=1,halo=0,ink,keep=[.5,.36,.27,.28]}=o,{w,h}=rgb,years=ageOf(o),px=w/mm,wide=w>h,S=j=>hashed(seed,600+j),r=random(S(0)),old=1-Math.exp(-years/110),hmm=h/px,force={};let left=2
 const usual=USUAL[kind]||{foxing:.2,mat:.2,handling:.3,crease:.1};for(const f of['mat','foxing','crease','handling']){const roll=r(),size=.6+.7*r(),v=o[f];if(v!=null)force[f]=v===true?1:+v;else if(wide)force[f]=0;else if(years>50&&left&&roll<usual[f]){force[f]=size;left--}else force[f]=0}
 const from={t:rgb},set={px};let decl='uniform sampler2D t;uniform float px;',k='float k=0.;',more=''
 if(kind==='pastel'){const r=random(S(6)),e=[0,1,2,3].map(()=>(2+3*r())*px),m=Math.round((6+16*r())*old*edges),L=[];for(let i=0;i<m;i++){const x=r()*w,y=r()*h,v=-(.10+.28*r());L.push(spot(w,h,x-1,y-1,x+2,y+2,(X,Y)=>v*Math.max(0,1-Math.abs(X-x))*Math.max(0,1-Math.abs(Y-y))))}
  const s=P.map(w,h,NOTHING,{fmt:'r16f'});lay2(s,L);from.specks=s;from.nz=P.table(S(6),64);Object.assign(set,{ed:e,dust:wide?0:.30*old*edges});decl+='uniform sampler2D specks,nz;uniform vec4 ed;uniform float dust;';more='vec2 S=vec2(textureSize(t,0));float d=min(min(p.x/ed.x,(S.x-1.-p.x)/ed.y),min(p.y/ed.z,(S.y-1.-p.y)/ed.w));if(d<3.&&dust>0.)c=mix(c,vec3(.50,.47,.41),dust*exp(-d*d*.9)*(.4+.9*n2(nz,p/(5.*px))));c*=1.+texelFetch(specks,q,0).r;'}
 else if(edges&&!wide&&kind!=='miniature'){const side=[0,1,2,3].map(()=>.25+.75*r()*r()+.2*r()),far=side.map(()=>(3+7*r())*px);from.nz=P.table(S(1),64);Object.assign(set,{side:side.map(v=>v*2.3*old*edges),far});decl+='uniform sampler2D nz;uniform vec4 side,far;';
  k+=`{vec2 S=vec2(textureSize(t,0)),z=p/(30.*px);vec4 a=vec4(p.x,S.x-1.-p.x,p.y,S.y-1.-p.y)/far;if(any(lessThan(a,vec4(4)))){vec4 b=.55+.9*vec4(n2(nz,vec2(1.,z.y)),n2(nz,vec2(9.,z.y)),n2(nz,vec2(z.x,3.)),n2(nz,vec2(z.x,7.)));k+=dot(side*step(a,vec4(4)),exp(-a/b));}}`}
 if(force.mat){const r=random(S(2)),m=()=>(.030+.030*r())*mm*px,x0=m(),x1=w-m(),y0=m(),y1=h-m()*1.2,wd=(.7+.9*r())*px,s=[0,1,2,3].map(()=>r()<.22?.08:.35+.65*r()),tilt=(r()-.5)*.004;from.mz=P.table(S(2),64);Object.assign(set,{mat:[x0,x1,y0,y1],ms:s,mw:[wd,tilt,force.mat*old]});decl+='uniform sampler2D mz;uniform vec4 mat,ms;uniform vec3 mw;'
  k+='{vec2 S=vec2(textureSize(t,0));float X=p.x+mw.y*(p.y-S.y/2.),Y=p.y-mw.y*(p.x-S.x/2.);vec4 d=vec4(X-mat.x,mat.y-X,Y-mat.z,mat.w-Y);int j=0;for(int c=1;c<4;c++)if(d[c]<d[j])j=c;float e=d[j];if(e<=mw.x*7.){float a=j<2?Y:X,u=ms[j]*.82*smoothstep(.22,.66,n2(mz,vec2(a/(31.*px)+5.,j*7+1))*.68+n2(mz,vec2(a/(6.*px)+5.,j*7+3))*.32)*1.5;k+=mw.z*u*(e<0.?-.22*smoothstep(0.,2.*px,-e)+3.1*exp(-pow(e/(.35*px+.5),2.)):3.1*exp(-e/mw.x));}}'}
 const spots=[...(force.foxing?fox(w,h,px,S(3),force.foxing,keep):[]),...(force.handling?thumb(w,h,px,S(4),force.handling):[])].filter(Boolean);if(spots.length){from.spots=lay2(P.map(w,h,NOTHING,{fmt:'r16f'}),spots);decl+='uniform sampler2D spots;';k+='k+=texelFetch(spots,q,0).r;'}
 if(force.crease){from.bend=P.lines(w,h,dent(w,h,px,S(5),keep));set.fold=force.crease;decl+='uniform sampler2D bend;uniform float fold;';more+='{float a=texelFetch(bend,q,0).r,b=texelFetch(bend,max(q-1,0),0).r;c*=1.+(a-b)*fold*.075-a*.02*fold;}'}
 if(halo&&ink){from.ink=ink;from.i1=P.blur(ink,Math.sqrt(.9*px*(.9*px+1)));from.i2=P.blur(ink,Math.sqrt(3*px*(3*px+1)));set.halo=halo;decl+='uniform sampler2D ink,i1,i2;uniform float halo;';k+='k+=halo*(texelFetch(i1,q,0).r*1.1+texelFetch(i2,q,0).r*1.3)*(1.-.6*texelFetch(ink,q,0).r);'}
 return P.map(w,h,decl+`vec4 at(ivec2 q){vec2 p=vec2(q);vec3 c=texelFetch(t,q,0).rgb;${more}${k}return vec4(c*(1.-vec3(.0115,.0230,.044)*k),1);}`,{in:from,set})}
const finish=(p,rgb,{scan='paper',relief,soft,noise,...o}={})=>P.scan(age(rgb,{mm:p.mm,seed:p.seed,years:p.years,...o}),{kind:scan,seed:p.seed,...(o.height?{height:o.height,relief}:{}),soft,noise})
const lay=(rgb,a,dark,light,k=1)=>P.map(rgb.w,rgb.h,'uniform sampler2D t,a;uniform vec3 d,l;uniform float m;vec4 at(ivec2 q){float k=min(1.,texelFetch(a,q,0).r*m);vec3 c=texelFetch(t,q,0).rgb;return vec4(mix(c,mix(l,d,k),k),1);}',{in:{t:rgb,a},set:{d:hexed(dark),l:hexed(light),m:k}})
// ---------------------------------------------------------------- dry colour
/* Each piece of a stroke fills the pixels that lie nearest to it and not to its neighbours in the same stroke; so a stroke has one skin, however it bends. */
/* Points: x, y, half width, pressure (+16 on the last point of a stroke). Styles: two texels per style: flow, hard, soft, firm | r, g, b, -. */
const V=`uniform sampler2D pts,sty,own;uniform vec2 S;flat out vec4 a,b,near,st;flat out ivec2 has;flat out vec3 col;
vec4 pt(int i){return texelFetch(pts,ivec2(i&2047,i>>11),0);}
void main(){int i=gl_InstanceID;gl_Position=vec4(9,9,0,1);a=pt(i);if(a.w>8.)return;b=pt(i+1);bool end=b.w>8.;if(end)b.w-=16.;if(max(a.w,b.w)<=.01)return;vec4 p=i>0?pt(i-1):vec4(0,0,0,16),n=end?vec4(0):pt(i+2);has=ivec2(p.w<8.,!end);near=vec4(p.xy,n.xy);
 int k=int(texelFetch(own,ivec2(i&2047,i>>11),0).r);st=texelFetch(sty,ivec2((k&511)*2,k>>9),0);col=texelFetch(sty,ivec2((k&511)*2+1,k>>9),0).rgb;
 vec2 d=b.xy-a.xy;float l=length(d);d=l>1e-4?d/l:vec2(1,0);float r=max(a.z,b.z)+1.5;vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1),z=vec2(mix(-r,l+r,c.x),(c.y*2.-1.)*r),P=a.xy+.5+d*z.x+vec2(-d.y,d.x)*z.y;gl_Position=vec4(P/S*2.-1.,0,1);}`
const FR=mode=>`flat in vec4 a,b,near,st;flat in ivec2 has;flat in vec3 col;uniform sampler2D g;out vec4 o;
float off(vec2 p,vec2 u,vec2 v){vec2 d=v-u;float t=clamp(dot(p-u,d)/max(dot(d,d),1e-6),0.,1.);return length(u+t*d-p);}
void main(){vec2 p=gl_FragCoord.xy-.5,d=b.xy-a.xy;float t=clamp(dot(p-a.xy,d)/max(dot(d,d),1e-6),0.,1.),e=length(a.xy+t*d-p),r=mix(a.z,b.z,t),c=r+.5-e;if(c<=0.)discard;
 if(has.x>0){float f=off(p,near.xy,a.xy);if(f<e-1e-3||t<=0.&&f<=e+1e-3)discard;}if(has.y>0&&off(p,b.xy,near.zw)<e-1e-3)discard;
 c=min(c,r<.5?2.*r:1.);float u=e/(r+.5),pr=mix(a.w,b.w,t)*(1.-st.y*u*u),k=clamp((texelFetch(g,ivec2(p+.5),0).r-1.+st.w+(1.-st.w)*pr)/(2.*st.z)+.5,0.,1.);k=k*k*(3.-2.*k)*c*st.x*(1.-st.w+st.w*pr);if(k<=0.)discard;k=min(k,.985);
 ${mode==='rgb'?'o=vec4(col,k);':mode==='glaze'?'o=vec4(1.-k*(1.-col),1);':'o=vec4(k);'}}`
const ROWS=32
class Dry{constructor(p,o={}){this.w=p.w;this.h=p.h;this.firm=o.firm||0;this.blunt=o.blunt||0;this.top=o.top||1;this.soft=o.soft??p.soft;this.g=o.grain||p.grain;this.glaze=!!o.glaze;this.col=o.col||null;this.rgb=o.rgb||null;this.a=o.rgb?null:P.tmp(p.w,p.h,'r16f',{clear:true,linear:true});this.pts=new Float32Array(2048*ROWS*4);this.own=new Float32Array(2048*ROWS);this.sty=[];this.n=0;this.last='';this.laidOn=null}
 pull(X,m,flow=.8,hard=.35){if(m<2)return;const c=this.col,s=[flow*this.top,Math.max(hard,this.blunt),this.soft,this.firm,c?c[0]:0,c?c[1]:0,c?c[2]:0];if(this.laidOn&&this.laidOn!==this.g)this.flush();this.laidOn=this.g;const L=this.sty,z=L.length-8;let same=z>=0;for(let i=0;same&&i<7;i++)if(L[z+i]!==s[i])same=false;if(!same)L.push(...s,0);const id=L.length/8-1;
  while((this.n+m)*4>this.pts.length){const a=new Float32Array(this.pts.length*2);a.set(this.pts);this.pts=a;const b=new Float32Array(this.own.length*2);b.set(this.own);this.own=b}
  const A=this.pts,o=this.n*4;for(let i=0;i<m*4;i++)A[o+i]=X[i];for(let i=0;i<m;i++)if(!(A[o+i*4+3]>0))A[o+i*4+3]=0;A[o+m*4-1]+=16;this.own.fill(id,this.n,this.n+m);this.n+=m}
 flush(){const n=this.n;if(!n)return this;const rows=Math.ceil(n/2048/ROWS)*ROWS,sw=1024,sh=Math.ceil(this.sty.length/8/512),s=new Float32Array(sw*sh*4);s.set(this.sty);const pts=P.up(this.pts.subarray(0,rows*8192),2048,rows,'rgba32f'),own=P.up(this.own.subarray(0,rows*2048),2048,rows,'r32f'),sty=P.up(s,sw,sh,'rgba32f'),to=this.rgb||this.a
  G.draw(V,FR(this.rgb?this.glaze?'glaze':'rgb':'one'),{to,in:{pts,own,sty,g:this.laidOn||this.g},set:{S:[this.w,this.h]},times:n,blend:this.rgb?this.glaze?'multiply':'alpha':'screen'});P.give(pts,own,sty);this.n=0;this.sty=[];this.laidOn=null;return this}
 get tex(){return this.flush().rgb||this.a}
 to(code,{in:from={},set={},box,blend='screen'}={}){this.flush();P.map(this.w,this.h,code,{to:this.rgb||this.a,in:from,set,box,blend});return this}
 rub(code,{in:from={},set={},box}={},amount=1,tooth=.5){return this.to('uniform sampler2D _g;uniform float _a,_t,_s;'+code+'\nvec4 at(ivec2 q){float v=need(q)*_a;if(v<=.004)return vec4(0);float k=clamp((texelFetch(_g,q,0).r-1.+v)/(2.*_s)+.5,0.,1.);k=k*k*(3.-2.*k);return vec4(min(.97,mix(v,k*min(1.,v+.35),_t)));}',{in:{...from,_g:this.g},set:{...set,_a:amount,_t:tooth,_s:this.soft*1.6},box})}
 over(code,{in:from={},set={}}={}){const old=this.tex,t=P.map(this.w,this.h,code,{in:{...from,was:old},set,fmt:old.fmt,linear:true});P.give(old);if(this.rgb)this.rgb=t;else this.a=t;return this}
 patch(x,y,w,h,values,blend='screen'){this.flush();lay2(this.a,[[x,y,w,h,values]],blend);return this}
 low(){const t=P.smaller(this.tex,4,{fmt:'r8'}),a=G.read(t);const o={S:4,w:t.w,h:t.h,a};P.give(t);return o}}
SI.sheet={paper,age,finish,lay,lut,glsl:{curve:CURVE,at1:GET},spots:lay2,spot,Dry}
}
