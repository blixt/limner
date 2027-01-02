/* PORTRAIT ON SILK, THE PEN: SI.silk.   (all of media-silk_portrait*.js draws with it; docs/craft/silk_portrait.md)
   A figure is built up from areas and lines in mm of life, the middle between the eyes at 0, 0, x to the right of the picture and y down. An area lies over all that were put down before it, and hides their lines as well; a line belongs to an area.
     F = new SI.silk.Fig({u})                    u: mm of the painting for one of life
     n = F.area(points, {col, front, tile, ...}) a closed shape, its number is given back.   col: linear light; front: 0 painted on the back of the silk .. 1 mineral colour on its face; tile: a woven or painted figure, see SI.silk.cloth;  veil: share of it that covers what lies below, for gauze (one colour of it in a picture);  in: the area, or the first and last of a row of areas, that cut it: only what lies on them is there
     F.line(points, {on, w, d, soft, wash, ...}) a line of the brush.  on: the number of its area;  w mm wide and d dense;  soft [mm, density] the paler stroke it lies in;  wash [mm, density, side] what runs out to one side (1: to the right hand of whoever walks along it)
     F.fold(points, {on, b, d, side})            a wash over a fold of cloth: sharp at the line, gone after b mm; figures of the cloth sink in it and are shifted by it
     F.hair(points, {on, w, a, hue})             a hair in a colour that covers
     F.paint({w, h, view, ...})                  everything, seen through the threads -> texture in linear light
   Widths of lines are mm of the painting, whatever the size of the figure: it is the same brush. */
{
const{clamp,mix,random}=SI,K=SI.kit,X=SI.px,G=SI.gpu,hyp=Math.hypot
const Q=SI.silk={},hash=Q.hash=(...a)=>SI.support.hash(...a),smooth=Q.smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
/* L*a*b* to linear light and back: the colours here were measured on real portraits that way */
const lin=Q.lin=([L,a,b])=>{const y=(L+16)/116,f=t=>t>.206897?t*t*t:(t-16/116)/7.787,x=.9505*f(y+a/500),z=1.089*f(y-b/200),l=f(y);return[3.2406*x-1.5372*l-.4986*z,-.9689*x+1.8758*l+.0415*z,.0557*x-.2040*l+1.0570*z].map(v=>clamp(v,.002,.98))}
Q.hex=c=>'#'+c.map(v=>Math.round(255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)).toString(16).padStart(2,'0')).join('')
Q.lab=([r,g,b])=>{const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,x=f((.4124*r+.3576*g+.1805*b)/.9505),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.089);return[116*y-16,500*(x-y),200*(y-z)]}
/* Pots of thin colour: how much of red, green and blue a density of 1 takes. */
const INK=[1,1,1.02],BROWN=[.68,1,1.12],ROSE=[.16,1,.92],LIP=[.40,1,.86],GREY=[.95,1,1.04],BLUE=[1.1,.8,.45],RED=[.25,1.1,1.1]
Q.P={INK:0,BROWN:1,ROSE:2,LIP:3,GREY:4,BLUE:5,RED:6}
Q.POTS=[INK,BROWN,ROSE,LIP,GREY,BLUE,RED].map(k=>({K:k,S:[0,0,0],gloss:0}))
/* what a hair can be: soot, brown, white lead, grey, gold, ochre, red */
Q.HUES=[[17,0,1],[32,4,9],[84,1,9],[58,1,6],[72,8,48],[60,12,34],[38,48,30],[90,0,6]].map(lin)
/* a soft line through points; [x, y, 1] is a corner */
const curve=Q.curve=(P,closed,step=5)=>{const n=P.length,o=[],D=(a,b)=>hyp(a[0]-b[0],a[1]-b[1])||1e-6;for(let i=0;i<(closed?n:n-1);i++){const b=P[i],c=P[(i+1)%n],a=b[2]||!closed&&!i?null:P[(i-1+n)%n],d=c[2]||!closed&&i===n-2?null:P[(i+2)%n],l=D(b,c),m=clamp(Math.ceil(l/step),2,16),t=(p,q,r)=>{const u=D(p,q),v=D(q,r);return[0,1].map(k=>((q[k]-p[k])/u*v+(r[k]-q[k])/v*u)/(u+v))},s=a?t(a,b,c):null,e=d?t(b,c,d):null,z=[0,1].map(k=>(c[k]-b[k])/l),A=s||z,E=e||z;
 for(let j=0;j<m;j++){const q=j/m,q2=q*q,q3=q2*q;o.push([0,1].map(k=>(2*q3-3*q2+1)*b[k]+(q3-2*q2+q)*l*A[k]+(-2*q3+3*q2)*c[k]+(q3-q2)*l*E[k]))}}if(!closed)o.push(P[n-1].slice(0,2));return o}
/* a value read off a row of [at, value, ...] */
Q.read=(T,y)=>{let i=1;while(i<T.length-1&&T[i][0]<y)i++;const a=T[i-1],b=T[i],t=clamp((y-a[0])/(b[0]-a[0]||1));return mix(a[1],b[1],t*t*(3-2*t)*.5+t*.5)}
/* the piece of a line between two shares of its length, and a line set off to one side by d(t) */
Q.piece=(P,a,b)=>{const n=P.length-1,o=[],i0=a*n,i1=b*n,at=t=>{const i=Math.min(n-1,t|0),f=t-i;return[mix(P[i][0],P[i+1][0],f),mix(P[i][1],P[i+1][1],f)]};o.push(at(i0));for(let i=Math.floor(i0)+1;i<i1;i++)o.push(P[i].slice(0,2));o.push(at(i1));return o}
Q.aside=(P,d)=>{const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const all=S[P.length-1]||1;return P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=hyp(x,y)||1,k=typeof d==='function'?d(S[i]/all):d;return[p[0]-y/l*k,p[1]+x/l*k]})}

/* a strip of cloth or metal along a line, w wide (or w(t)), with both its edges drawn -> {n: its number, C: its middle, A, B: its edges} */
Q.band=(F,P,w,o={},l={w:.5,d:.9,pot:0,soft:[1,.10]})=>{const aside=Q.aside,C=curve(P,false,4),k=typeof w==='function'?w:()=>w,A=aside(C,t=>-k(t)/2),B=aside(C,t=>k(t)/2),n=F.area([...A,...B.reverse()],{sharp:true,...o});if(l&&o.in)l={...l,only:1};if(l){F.line(A,{on:n,...l,sharp:true});F.line(B,{on:n,...l,sharp:true})}return{n,C,A,B:B.reverse()}}
/* ------------------------------------------------------------------ what the card does */
const CLIP='uniform sampler2D ids;float free(){ivec2 p=ivec2(gl_FragCoord.xy)*2;float n=0.;for(int i=0;i<4;i++){int t=int(texelFetch(ids,p+ivec2(i&1,i>>1),0).r*255.+.5);n+=(e.y>1.5?t<=int(e.x)&&t>=int(e.z):e.y>.5?t==int(e.x):t<=int(e.x))?.25:0.;}return n;}'
const THREAD={blend:'add',set:{push:1},code:CLIP+`void main(){int p=int(b.z);float on=cover();if(on<=0.)discard;on*=free();if(on<=0.)discard;leave(potK[p],potS[p],b.w*m.w*on,on,0.);}`}
/* a wash along a line: full at the line and gone after its breadth; to one side (turn) or to both */
const VEIL={blend:'add',set:{push:1},code:CLIP+`void main(){int p=int(b.z);float v=c.w==0.?abs(m.y):m.y*c.w,on=v<0.?clamp(1.+v*ppm*.8,0.,1.):1.,t=clamp((c.z>2.5?length(vec2(m.y,m.x-.5*a.z)):v)/max(m.z,1e-3),0.,1.);on*=c.z>2.5?(1.-t*t)*(1.-t*t):(1.-t)*(1.-t)*(1.+.6*t)*(c.z>1.5?1.:clamp(m.x/(.8*m.z)+.02,0.,1.)*clamp((a.z-m.x)/(.8*m.z)+.02,0.,1.));if(on<=0.)discard;on*=free();if(on<=0.)discard;leave(potK[p],potS[p],b.w*m.w*on,on,0.);}`}
/* a fold: the same, into a sheet of its own */
const FOLD={blend:'max',own:true,set:{push:1},code:CLIP+`layout(location=0)out vec4 o0;void main(){float v=c.w==0.?abs(m.y):m.y*c.w,on=v<0.?clamp(1.+v*ppm*.8,0.,1.):1.,t=clamp(v/max(m.z,1e-3),0.,1.);on*=(1.-t)*(1.-.35*t)*(1.-t*t)*clamp(m.x/8.+.05,0.,1.)*clamp((a.z-m.x)/(1.2*m.z)+.02,0.,1.);if(on<=0.)discard;on*=free();if(on<=0.)discard;o0=vec4(b.w*m.w*on,0,0,1);}`}
const HAIR={blend:'over',own:true,set:{push:1},code:CLIP+`uniform vec3 hue[16];layout(location=0)out vec4 o0;void main(){float k=cover()*clamp(b.w*m.w,0.,1.);if(k<=0.)discard;k*=free();if(k<=0.)discard;o0=vec4(hue[int(b.z)]*k,k);}`}
/* THE COLOUR OF EVERY PLACE. tab, six rows for each area: colour and how far in front; the figure woven in it (tile 1..6 or 7 picture, angle, where it begins); its colour and strength; the colour of its lines and their strength; size of the tile in mm, how much the fold shifts it, and the bend of a picture; a third colour of the figure */
const COLOUR=`uniform sampler2D ids,tab,fold,t1,t2,t3,t4,t5,t6,pic,gauze,over;uniform float ovr;uniform float lod[6];uniform float lodp;uniform vec4 gz;
 vec4 of(int t,vec2 p,float f){if(t==0)return vec4(0,0,0,-1);vec4 c=texelFetch(tab,ivec2(t,0),0),w=texelFetch(tab,ivec2(t,1),0);if(w.x>.5){vec4 k2=texelFetch(tab,ivec2(t,2),0),k3=texelFetch(tab,ivec2(t,3),0),z=texelFetch(tab,ivec2(t,4),0);vec2 q=p-w.zw;float s=sin(w.y),o=cos(w.y);q=vec2(o*q.x+s*q.y,-s*q.x+o*q.y);
   if(w.x>6.5){vec2 v=q/z.xy;v.y-=z.w*(1.-4.*(v.x-.5)*(v.x-.5));v.x+=f*z.z/z.x;vec4 g=textureLod(pic,v,lodp);c.rgb=mix(c.rgb,g.rgb*g.rgb*(.305306*g.rgb+.682171)+.012522878*g.rgb,(v.x>0.&&v.y>0.&&v.x<1.&&v.y<1.)?g.a:0.);}
   else{q+=vec2(z.z,z.z*.6)*f;vec2 v=q/z.xy;vec4 g=w.x<1.5?textureLod(t1,v,lod[0]):w.x<2.5?textureLod(t2,v,lod[1]):w.x<3.5?textureLod(t3,v,lod[2]):w.x<4.5?textureLod(t4,v,lod[3]):w.x<5.5?textureLod(t5,v,lod[4]):textureLod(t6,v,lod[5]);float sink=1.-clamp(f*2.1,0.,.92)*z.w;c.rgb=mix(c.rgb,k2.rgb,g.r*k2.a*sink);c.rgb=mix(c.rgb,k3.rgb,g.g*k3.a*sink);vec4 k4=texelFetch(tab,ivec2(t,5),0);c.rgb=mix(c.rgb,k4.rgb,g.b*k4.a);}}return vec4(c.rgb,c.a);}
 vec4 plain(ivec2 q){ivec4 T;for(int i=0;i<4;i++)T[i]=int(texelFetch(ids,q*2+ivec2(i&1,i>>1),0).r*255.+.5);float f=texelFetch(fold,q,0).r;vec2 p=(vec2(q)+.5)/ppm;vec4 a=of(T.x,p,f);if(T.y==T.x&&T.z==T.x&&T.w==T.x)return a;return .25*(a+of(T.y,p,f)+of(T.z,p,f)+of(T.w,p,f));}
 vec4 at(ivec2 q){vec4 c=plain(q);if(gz.w>0.){float n=0.;for(int i=0;i<4;i++)n+=texelFetch(gauze,q*2+ivec2(i&1,i>>1),0).r>0.?.25:0.;c=mix(c,vec4(gz.rgb,max(c.w,.3)),n*gz.w);}if(ovr>.5){vec4 o=texelFetch(over,q,0);if(o.a>.5)c=vec4(o.rgb,1);}return c;}`
const INKED=`uniform vec3 tone;layout(location=0)out vec4 o0;void main(){float f=texelFetch(fold,ivec2(gl_FragCoord.xy),0).r;o0=vec4(tone*f,1);}`

/* ------------------------------------------------------------------ the figure */
Q.Fig=class{
 constructor(o={}){this.u=o.u||.76;this.A=[null];this.S=[];this.m=[1,0,0,1,0,0];this.tiles=[];this.pic=null;this.pots=[...Q.POTS];this.seed=0;this.top=1e9}
 /* everything put down inside fn is turned by a, made s times as large and set at x, y */
 within(x,y,a,s,fn,sy=s){const m=this.m,c=Math.cos(a),n=Math.sin(a),k=[c*s,n*s,-n*sy,c*sy,x,y];this.m=[m[0]*k[0]+m[2]*k[1],m[1]*k[0]+m[3]*k[1],m[0]*k[2]+m[2]*k[3],m[1]*k[2]+m[3]*k[3],m[0]*k[4]+m[2]*k[5]+m[4],m[1]*k[4]+m[3]*k[5]+m[5]];try{return fn()}finally{this.m=m}}
 to(P){const m=this.m;return P.map(p=>[m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]])}
 get now(){return this.A.length-1}
 area(P,o={}){if(this.A.length>250)return this.now;const R=(o.rings||[P]).filter(r=>r&&r.length>2).map(r=>this.to(o.sharp?r:curve(r,true,o.step)));this.A.push({R,...o,...(o.trim?{trim:this.to(o.trim)}:null)});return this.now}
 /* outline of an area just put down */
 edge(n,o={}){for(const R of this.A[n].R)this.S.push({k:'line',P:[...R,R[0],R[1]],on:n,shape:SOLID,...o})}
 line(P,o={}){if(o.wash&&this.back)o={...o,wash:[o.wash[0],o.wash[1],-(o.wash[2]??1)]};this.S.push({k:'line',on:this.now,...o,P:this.to(o.sharp||P.length>40?P:curve(P,false,o.step||3))});return this}
 get back(){return this.m[0]*this.m[3]-this.m[1]*this.m[2]<0}
 fold(P,o={}){this.S.push({k:'fold',on:this.now,b:9,d:.35,...o,side:(o.side??1)*(this.back?-1:1),P:this.to(P.length>40?P:curve(P,false,4))});return this}
 hair(P,o={}){this.S.push({k:'hair',on:this.now,w:.18,a:.7,hue:0,...o,P:this.to(P)});return this}
 dot(x,y,r,o={}){const[p]=this.to([[x,y]]);this.S.push({k:'dot',on:this.now,P:[p],r,d:.3,...o});return this}
 /* a deeper tone of a cloth's own colour, for the lines on it -> its number */
 pot(col){const k=col.map(v=>-Math.log10(clamp(v,.012,.98))+.12),m=Math.max(...k),K=k.map(v=>.32+.68*v/m),i=this.pots.findIndex((p,i)=>i>6&&hyp(p.K[0]-K[0],p.K[1]-K[1],p.K[2]-K[2])<.12);if(i>0)return i;if(this.pots.length>15)return Q.P.BROWN;this.pots.push({K,S:[0,0,0],gloss:0});return this.pots.length-1}
 /* a woven figure: {canvas, mm: [w, h]} -> its number, 1 to 6 */
 tile(T){let i=this.tiles.indexOf(T);if(i<0){if(this.tiles.length>5)return 0;this.tiles.push(T);i=this.tiles.length-1}return i+1}
 /* the numbers of all places at twice the size of the sheet: later areas over earlier ones */
 ids(w,h,u,ox,oy){const I=new Uint8Array(w*h),xs=new Float64Array(4096),ws=new Int8Array(4096);let M=null;for(let n=1;n<this.A.length;n++){const L=[],veil=this.A[n].veil,cut=this.A[n].in,c0=cut==null?0:cut[0]??cut,c1=cut==null?0:cut[1]??cut,to=veil?M||=new Uint8Array(w*h):I;let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9;for(const R of this.A[n].R)for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length],ax=a[0]*u+ox,ay=a[1]*u+oy,bx=b[0]*u+ox,by=b[1]*u+oy;y0=Math.min(y0,ay);y1=Math.max(y1,ay);x0=Math.min(x0,ax);x1=Math.max(x1,ax);if(ay!==by)L.push(ay<by?[ay,by,ax,(bx-ax)/(by-ay),1]:[by,ay,bx,(ax-bx)/(ay-by),-1])}
   if(x1<0||x0>w||y1<0||y0>h)continue;L.sort((a,b)=>a[0]-b[0]);const act=[];let k=0;for(let y=Math.max(0,Math.ceil(y0-.5)),e=Math.min(h-1,Math.floor(y1-.5));y<=e;y++){const c=y+.5;while(k<L.length&&L[k][0]<=c)act.push(L[k++]);let m=0;for(let i=act.length-1;i>=0;i--){const q=act[i];if(q[1]<=c){act[i]=act[act.length-1];act.pop();continue}const x=q[2]+(c-q[0])*q[3];let j=m++;while(j>0&&xs[j-1]>x){xs[j]=xs[j-1];ws[j]=ws[j-1];j--}xs[j]=x;ws[j]=q[4]}
     let s=0;for(let i=0;i<m-1;i++){s+=ws[i];if(s){const a=Math.max(0,Math.ceil(xs[i]-.5)),b=Math.min(w,Math.ceil(xs[i+1]-.5));if(b>a)if(c1){for(let i=y*w+a,e=y*w+b;i<e;i++)if(I[i]>=c0&&I[i]<=c1)I[i]=n}else to.fill(veil?1:n,y*w+a,y*w+b);if(M&&!veil&&b>a)M.fill(0,y*w+a,y*w+b)}}}}return[I,M]}
 /* -> {col, k, hairs}: the colours, the thin washes and the hairs, on a sheet mm wide whose upper left corner lies at (x0, y0) of life */
 lay({w,h,mm,x0,y0}){const ppm=w/mm,u=this.u,[I,M]=this.ids(w*2,h*2,u*ppm*2,-x0*u*ppm*2,-y0*u*ppm*2),ov=this.stamps?Q.stamped(this,{w,h,ppm,x0,y0,I}):null,gz=this.A.find(a=>a?.veil),ids=X.up(I,w*2,h*2,'r8'),row=new Float32Array(256*6*4),r=random(hash(this.seed,771));
  this.A.forEach((a,n)=>{if(!a)return;row.set([...a.col,a.front??1],n*4);const t=a.tile;if(t){const m=t.pic?7:this.tile(t.T);if(m){const[ax,ay]=t.at||[0,0],p=[(ax-x0)*u,(ay-y0)*u];row.set([m,t.ang||0,p[0],p[1]],(256+n)*4);row.set([...(t.col2||a.col),t.k2??1],(512+n)*4);row.set([...(t.col3||a.col),t.k3??1],(768+n)*4);row.set(t.pic?[t.w*u,t.h*u,t.shift??2,t.bend||0]:[t.T.mm[0]*(t.s||1),t.T.mm[1]*(t.sy||t.s||1),t.shift??22,t.sink??1],(1024+n)*4);if(t.col4)row.set([...t.col4,t.k4??1],(1280+n)*4)}}});
  const tab=X.up(row,256,6,'rgba32f'),up=c=>G.from(c,{linear:true,repeat:true,mips:true}),T=this.tiles.map(t=>up(t.canvas)),pic=this.pic?G.from(this.pic,{linear:true,mips:true}):null,lod=t=>t?Math.max(0,Math.log2(t.canvas.width/t.mm[0]/ppm)-.6):0
  const lists={line:new K.List(12),veil:new K.List(12),fold:new K.List(12),hair:new K.List(8)},pt=P=>P.map(p=>[(p[0]-x0)*u,(p[1]-y0)*u]),H=h/ppm;let no=0
  for(const s of this.S){const P=pt(s.P);no++;let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}const g=16;if(b<-g||a>mm+g||d<-g||c>H+g)continue;const lo=s.only?s.from||s.on:0,own=[s.on,s.only?s.from?2:1:0,s.from||0];
   /* a short stroke whose place is covered by what was laid over it is not built at all */if(P.length<14&&(s.k==='hair'||s.k==='line'&&!s.wash&&!s.soft)){let seen=false;for(const p of P){const x=p[0]*ppm*2|0,y=p[1]*ppm*2|0;if(x>=0&&y>=0&&x<w*2&&y<h*2){const i=I[y*w*2+x];if(i<=s.on&&i>=lo){seen=true;break}}}if(!seen)continue}
   if(s.k==='dot'){{const r=s.soft?s.r*u:s.r*(s.life===0?1:u);(s.soft?lists.veil:lists.line).add([[P[0][0]-.02,P[0][1]],[P[0][0]+.02,P[0][1]]],{w:r,um:s.d,pot:s.pot??1,round:s.soft?3:1,own})};continue}
   if(s.k==='fold'){lists.fold.add(P,{w:s.b,um:s.d,turn:s.side,shape:s.shape??[.55,1,1,.7],press:s.press??1,own:[s.on,s.also?0:1,0],corner:0});continue}
   if(s.k==='hair'){lists.hair.add(P,{curve:P.length<9,w:s.w/2,um:s.a,pot:s.hue,shape:s.shape??[1.1,1,.8,.3],press:s.press??1,own});continue}
   /* a hand is never even: the stroke swells and thins by a third along its way */const q=r()*6.28,len=P.length*2,f=typeof s.shape==='number'?()=>s.shape:s.shape??TAPER,wob=t=>f(t)*(1+.17*Math.sin(q+t*(5+len*.05))+.09*Math.sin(2.7*q+t*(13+len*.11)));
   if(s.w)lists.line.add(P,{w:s.w/2,um:s.d??.4,pot:s.pot??1,shape:wob,press:s.press??1,own,corner:0});if(s.soft)lists.veil.add(P,{w:s.soft[0],um:s.soft[1],pot:s.wet??s.pot??1,shape:s.even?1:wob,press:s.press??1,own,corner:0,round:s.closed?2:1});
   if(s.wash)lists.veil.add(P,{w:s.wash[0],um:s.wash[1],pot:s.wet??s.pot??1,turn:s.wash[2]??1,press:s.press??1,shape:s.washShape??1,own:[s.on,s.from?2:1,s.from||0],corner:0,round:s.closed?2:1})}
  const fold=X.tmp(w,h,'r16f',{clear:true}),clip={ids};K.ribbons(lists.fold,FOLD,{to:fold,mm,in:clip});const col=X.blur(K.map(w,h,COLOUR,{in:{ids,tab,fold,t1:T[0]||tab,t2:T[1]||tab,t3:T[2]||tab,t4:T[3]||tab,t5:T[4]||tab,t6:T[5]||tab,pic:pic||tab,gauze:M?X.up(M,w*2,h*2,'r8'):ids,over:ov||tab},set:{ovr:ov?1:0,gz:gz?[...gz.col,gz.veil]:[0,0,0,0],lod:Float32Array.from([0,1,2,3,4,5],i=>lod(this.tiles[i])),lodp:this.pic?Math.max(0,Math.log2(this.pic.width/(this.picMm||160)/ppm)-.7):0},mm}),Math.max(.42,.12*ppm),{linear:true})
  const ink=K.coat(w,h,'ink');ink.mm=mm;K.pass(INKED,{to:ink.k,in:{fold},set:{tone:[.86,1,1.05]},blend:'add'});K.ribbons(lists.veil,VEIL,{to:ink,mm,pots:this.pots,in:clip});K.ribbons(lists.line,THREAD,{to:ink,mm,pots:this.pots,in:clip});const hairs=X.tmp(w,h,'rgba16f',{clear:true});K.ribbons(lists.hair,HAIR,{to:hairs,mm,in:clip,set:{hue:Q.HUES.flat()}});for(const t of[...T,pic])if(t)G.free(t);
  return{col,k:ink.k,hairs,ink,I,ppm}}}

/* ------------------------------------------------------------------ the cloth, and what is seen through it */
/* THE SCHOOLS. silk: colour of the bare ground (L*a*b*); warp, weft: threads per cm, pair: warps lie two and two;  flesh: how a middling skin is seen;  flush: rose on cheeks, lids and nose;  model: how much is washed without a line;
   pen: a contour on skin {w mm and d density of its core, soft: the paler stroke it lies in, wash: its one side [mm, density]};  ring: how far the hollow of the eye is closed;  folds: how many lines the years get;  hatch: short strokes over the form;  iris: density;  lips, lipFolds;
   robe: the line on cloth, the same way;  fold: how deep folds are washed [mm, density] */
Q.SCHOOL={
 tang:{silk:[70,6,26],warp:42,weft:36,flesh:[77,9,21],flush:1.5,model:.030,pen:{w:.36,d:.62,soft:[.7,.06],wash:[3.0,.05]},ring:.15,folds:3,hatch:0,lips:1,rouge:1,powder:.7,strands:.35,iris:2,small:1,moth:1,lash:1,robe:{w:.46,d:.80,soft:[.9,.08]},fold:[6,.22]},
 song:{silk:[69,6,27],warp:22,weft:26,flesh:[71,10,24],flush:.8,model:.035,pen:{w:.34,d:.58,soft:[.8,.07],wash:[3.2,.06]},ring:.45,folds:4,hatch:0,robe:{w:.44,d:.78,soft:[.9,.08]},fold:[7,.26]},
 ming:{silk:[70,6,25],warp:19,pair:1,weft:20,flesh:[75,11,24],flush:1.2,model:.050,pen:{w:.36,d:.42,soft:[1.3,.12],wash:[4.8,.11]},ring:.8,folds:4,hatch:0,robe:{w:.52,d:.85,soft:[1.2,.10]},fold:[8,.32]},
 qing:{silk:[73,4,24],warp:36,weft:31,flesh:[75,11,25],flush:1.6,model:.090,pen:{w:.30,d:.22,soft:[1.7,.14],wash:[6.2,.13]},ring:.6,folds:4.5,hatch:.25,robe:{w:.55,d:.85,soft:[1.3,.10]},fold:[9,.36],spark:1},
 joseon:{silk:[72,6,23],warp:26,weft:23,flesh:[77,9.5,23],flush:1.1,model:.075,pen:{w:.34,d:.32,soft:[1.6,.16],wash:[5.8,.145]},ring:1.1,folds:6,hatch:.5,iris:.74,robe:{w:.60,d:1.0,soft:[1.3,.12]},fold:[10,.42]},
 vietnam:{silk:[71,6,26],warp:30,weft:28,flesh:[76,10,23],flush:1.0,model:.045,pen:{w:.34,d:.36,soft:[1.4,.12],wash:[5.0,.11]},ring:.6,folds:4,hatch:.15,robe:{w:.52,d:.85,soft:[1.2,.10]},fold:[8,.32]},
 japan:{silk:[76,5,24],warp:32,weft:30,flesh:[77,8,22],flush:.8,model:.028,pen:{w:.36,d:.62,soft:[.7,.06],wash:[2.8,.05]},ring:.3,folds:4,hatch:0,robe:{w:.62,d:.95,soft:[.9,.08]},fold:[6,.24]}}
/* THE BOWLS of each school (docs/craft/east-pots.md): the stones on the face of the silk, the dyes and the white of lead behind it. A dye goes thinly over a stone (lac over cinnabar, indigo over azurite and malachite), purple is lac and indigo, the green of leaves indigo and rattan yellow; ink is under and in all of it. */
SI.pots.of.silk_portrait=spec=>{const id=Q.school(spec),Y=Q.SCHOOL[id],y=Math.max({tang:650,song:960,ming:1368,qing:1644,joseon:1392,vietnam:1430,japan:900}[id],spec.year??1700),w=id==='japan'&&y>=1550?'shell_white':'lead_white',red=id==='joseon'||id==='japan'?'safflower':'lac',on=(c,...L)=>c?L:[],
 yellow=y>=1271||id==='japan',/* neither in the painters' silks of Song */arsenic=id==='tang'||id==='japan'&&y>=1700||/ming|qing|vietnam/.test(id),smalt=y>=1600&&y<1900,far_=y>=1720&&/qing|joseon|vietnam/.test(id)||id==='japan'&&y>=1850/* cochineal */,pb=y>=(id==='japan'?1780:1828),new_=y>=1850,now=y>=1912;
 const c=SI.pots.chest({year:y,ground:spec.medium?.ground||Q.hex(lin(Y.silk)),pots:[w,'soot','vermilion','minium','haematite','bengala','yellow_ochre','lac','azurite','malachite','atacamite','indigo','cha',...on(red!=='lac',red),...on(id==='joseon','sappan'),...on(yellow,'gamboge'),...on(arsenic,'orpiment','realgar'),...on(smalt,'smalt'),...on(far_,'cochineal'),...on(pb,'prussian_blue'),...on(new_,'french_ultramarine','emerald_green'),...on(now,'zinc_white','chrome_yellow','cobalt_blue','viridian','titanium_white'),'gold_leaf','gold_leaf_dark','silver_leaf'],
  mix:[[w,'vermilion','lac'],[w,'minium','yellow_ochre'],[w,'lac','indigo'],[w,'bengala','yellow_ochre'],[w,'azurite','indigo'],[w,'malachite','indigo'],[w,'indigo','soot'],[w,'bengala','soot'],[w,'yellow_ochre','bengala','soot'],[w,'yellow_ochre','soot'],[w,'cha','yellow_ochre'],[w,'cha','soot'],['lac','indigo','soot'],['vermilion','lac','soot'],['malachite','indigo','soot'],['azurite','indigo','soot'],['lac','yellow_ochre','soot'],['minium','vermilion'],...on(yellow,[w,'gamboge','indigo'],['gamboge','lac',w],['gamboge','indigo','soot']),...on(arsenic,['orpiment','realgar'],[w,'orpiment']),...on(red!=='lac',[w,red,'indigo']),...on(smalt,[w,'smalt']),...on(far_,[w,'cochineal','indigo']),...on(pb,[w,'prussian_blue','soot'],[w,'prussian_blue','gamboge'],...on(far_,[w,'cochineal','prussian_blue'])),...on(new_,[w,'french_ultramarine'],[w,'emerald_green'],[w,'french_ultramarine','cochineal'])],
  flesh:[[w,'bengala','yellow_ochre','soot'],[w,'lac','yellow_ochre','soot'],[w,'vermilion','yellow_ochre'],[w,'vermilion','yellow_ochre','soot'],[w,'haematite','yellow_ochre','soot']]});c.hair||=SI.pots.chest({pots:[w,'cha','yellow_ochre','bengala','soot'],mix:[[w,'soot']],flesh:[[w,'cha','yellow_ochre','soot'],['bengala','yellow_ochre','soot',w]]});return c}
/* A face that is withheld: a field of the silk in shade, the same for everybody, hands and neck with it. It is no colour of a skin, neither a pale nor a deep one */
Q.withheld=Y=>[Y.silk[0]-13,5,Y.silk[2]-8];
/* Every thread has its own place and breadth; kept is the share of each row and column of pixels that threads cover. */
const threads=(n,ppm,per,pair,r)=>{const A=new Float32Array(n),pitch=10/per*ppm*(pair?2:1),half=.5*(pair?.46:.62)*10/per*ppm,lay=(c,q)=>{const a=c-q,b=c+q;for(let i=Math.max(0,a|0);i<=Math.min(n-1,b|0);i++)A[i]+=Math.max(0,Math.min(b,i+1)-Math.max(a,i))};
 for(let x=-pitch*r();x<n+pitch;x+=pitch*(1+.14*(r()-.5))){const q=half*(1+.30*(r()-.5))*(r()<.012?1.6:1);if(pair){lay(x-half*1.05,q);lay(x+half*1.05,q*(1+.2*(r()-.5)))}else lay(x,q)}
 let m=0;for(let i=0;i<n;i++)m+=A[i]=Math.min(1,A[i]);return{A,mean:m/n}}
/* one piece of silk: ground is what is asked for, or null */
const T_=[.86,.78,.64]
Q.silk=(w,h,mm,Y,R,ground,style)=>{const t=R(2),L=ground||(style==='vietnam'&&R(61)()<.3?[49+6*t(),-8,-9]/* some workshops of Vietnam covered the ground with a thin blue-green */:Y.silk.map((v,i)=>v+[3,1,3][i]*(t()-.5))),p=w/mm,wa=threads(w+64,p,Y.warp,Y.pair,R(3)),we=threads(h+64,p,Y.weft,0,R(4)),gap=(1-wa.mean)*(1-we.mean);
 return{L,silk:lin(L),gap,M:T_.map(t=>gap+(1-gap)*t),warp:X.up(wa.A,w+64,1,'r32f'),weft:X.up(we.A,h+64,1,'r32f'),at:[R(5)()*400,R(6)()*400],mm}}
const SEEN=`uniform sampler2D warp,weft,back;uniform float room;uniform vec3 silk,T,M;uniform float gap;uniform vec4 crease[2];uniform vec3 nick;uniform vec2 at_;
 float th(sampler2D t,float x){float i=floor(x-.5),f=x-.5-i;return mix(texelFetch(t,ivec2(int(i)+32,0),0).r,texelFetch(t,ivec2(int(i)+33,0),0).r,f);}
 vec4 at(ivec2 q){vec2 p=(vec2(q)+.5)/ppm+at_;vec2 bow=vec2(.35*tn(p/vec2(90.,35.),1u)+.10*tn(p/vec2(30.,9.),2u),.35*tn(p/vec2(35.,90.),3u)+.10*tn(p/vec2(9.,30.),4u))*ppm;
  /* threads swell and thin along their way, and the size lies on them unevenly: what one sees from an arm's length is short dashes along both, and a few long bands */
  float a=th(warp,float(q.x)+.5+bow.x)*(1.+.12*tn(vec2(p.x/.34,p.y/2.2),5u)),b=th(weft,float(q.y)+.5+bow.y)*(1.+.12*tn(vec2(p.x/2.2,p.y/.36),6u)),g=clamp((1.-clamp(a,0.,1.))*(1.-clamp(b,0.,1.)),0.,1.);
  float s=.007*tn(vec2(p.x/.36,p.y/2.6),7u)+.009*tn(vec2(p.x/3.,p.y/.36),8u)+.020*tn(p/.40,9u)+.006*tn(p/1.3,10u)+.006*tn(vec2(p.x/80.,p.y/3.6),14u)*evenly(tn(p/40.,17u))*1.6+.004*tn(vec2(p.x/4.,p.y/70.),15u)+.006*tn(vec2(p.x/120.,p.y/13.),16u);
  vec4 c=texelFetch(col,q,0);vec3 D=max(texelFetch(k,q,0).rgb,-.2);vec4 hr=texelFetch(hairs,q,0);float on=clamp(c.w+1.,0.,1.),body=clamp(c.w,0.,1.);vec3 bare=silk;if(room>.5){vec3 v=clamp(texelFetch(back,q,0).rgb,0.,1.);bare=mix(silk,mix(v/12.92,pow((v+.055)/1.055,vec3(2.4)),step(.04045,v)),.80);}vec3 under=mix(bare,c.rgb/max(on,.05),on);
  float cloud=.010*tn(p/70.,11u)+.007*tn(p/22.,12u);under*=1.+(cloud+s)*(1.-.55*body);
  g=mix(g,gap,.62*on*(1.-body));vec3 seen=under*(g+(1.-g)*T)/M;
  /* paint in front lies over the threads, thinner on their crowns, and was brushed on in streaks; its grain: the cloth shows through as a roughness of the surface, which on dark paint is a little light and on pale paint a little shade */
  float fine=(.7*tn(vec2(p.x/.36,p.y/1.5),26u)+.7*tn(vec2(p.x/1.5,p.y/.36),27u)+.6*tn(p/.45,28u))*clamp(ppm/2.9,.3,1.),mid=tn(p/1.5,18u)+.8*tn(vec2(p.x/3.,p.y/11.),13u),dark=1.-smoothstep(.03,.12,lum(under));seen=mix(seen,max(under*(1.+(.10-.05*dark)*(g-gap)+(.040-.012*dark)*fine+(.012-.007*dark)*mid)+vec3(.00075)*fine*dark,.002),body);
  /* what two centuries in a box leave: a few level creases from the roller, broken, and where thick dark paint was rolled over them a string of small level nicks on the crowns of the threads, right across */
  for(int i=0;i<4;i++){vec2 c=i<2?(i==0?crease[0].xy:crease[0].zw):i==2?crease[1].xy:crease[1].zw;if(c.y<=0.)continue;float dy=(float(q.y)+.5-c.x)/ppm+.5*tn(vec2(p.x/60.,c.x),22u);D+=c.y*vec3(.9,1.,1.15)*(.055*exp(-dy*dy/.12)*smoothstep(-.25,.25,tn(vec2(p.x/19.,c.x),24u))+.016*exp(-dy*dy/7.));}
  {float n=0.;for(int i=0;i<3;i++){float dy=(float(q.y)+.5-nick[i])/ppm+.7*tn(vec2(p.x/45.,nick[i]),23u);n+=exp(-dy*dy/(i==0?1.6:.5));}seen=mix(seen,vec3(.105,.085,.062),.42*n*smoothstep(.45,.85,tn(vec2(p.x/1.3,p.y/.20),25u))*smoothstep(-.1,.7,tn(vec2(p.x/9.,p.y/3.),26u))*smoothstep(.75,1.,body)*(1.-smoothstep(.02,.07,lum(under))));}
  float kf=mix(1.,clamp(1.+.32*(g/max(gap,.05)-1.),.4,1.7),1.-.6*body);seen*=pow(vec3(10),-D*kf);
  seen=mix(seen,hr.rgb/max(hr.a,1e-3),hr.a*(1.-.15*(1.-g)));return vec4(seen,1);}`
Q.see=(w,h,{col,k,hairs},C,crease,nick)=>K.map(w,h,SEEN,{in:{warp:C.warp,weft:C.weft,back:C.back||C.warp,col,k,hairs},set:{room:C.back?1:0,silk:C.silk,T:T_,M:C.M,gap:C.gap,at_:C.at,crease:crease||new Float32Array(8),nick:nick||[-1e5,-1e5,-1e5]},mm:C.mm})
const SOLID=()=>1,TAPER=t=>mix(.42,1,smooth(0,.12,t)*smooth(0,.16,1-t));Q.TAPER=TAPER;Q.SOLID=SOLID
Q.programs=[[COLOUR,'ids tab fold t1 t2 t3 t4 t5 t6 pic gauze over'],[THREAD],[VEIL],[FOLD],[HAIR],[INKED],[SEEN,'warp weft back col k hairs']]
}
