/* Knitting of today and of the last hundred years: what stands up from the cloth (cables, moss stitch, ribs, honeycomb) and what is knitted in with other colours (bands from Shetland, Norway, the Andes, Argyll).

     knit-cable   {panels: aran|ropes|plait|honeycomb|diamonds|lattice|bobbles|waves|moss|basket|waffle|brioche|garter|gansey, or a list from the middle outwards: [['diamond',14],['purl',2],['rope',6]]; gauge: [stitches, rows] per dm}
     knit-bands   {bands: fairisle|nordic|andean|winter|zigzag|breton, or a list of figures from the bottom up}      col, col2 .. col5
     knit-argyle  lozenges with a thin line over them                                                                col, col2, col3
     knit-ripple  soft zigzag rows in up to five colours

   Nothing here is a picture of a jumper. A cable is what it is on the needles: cords of a few stitches that change places every so many rows, the one in front lying on the other, and every stitch is seen along its own cord. */
{
const open=()=>{
const {canvas,field,rgb,shadeOf,blend,strew,knit,chartOf}=SI.loomKit,{clamp,mix,smooth,random}=SI,PI=Math.PI,S=256,Q=S-1
const mod=(a,n)=>((a%n)+n)%n,tri=v=>Math.abs(mod(v,1)*2-1)
/* one stitch seen from the front, u and v in stitches and rows: a V whose legs lie on the one below; and from the back: a bar */
const plain=(u,v)=>{const a=u-Math.floor(u),d=Math.abs(2*a-1),q=v-.95*d+.5,b=q-Math.floor(q),leg=1-(2*d-1)*(2*d-1),e=2*b-1;return leg*(.42+.58*(1-e*e*e*e))-(b<.16?(.16-b)*1.2:0)}
const back=(u,v)=>{const a=u-Math.floor(u),b=v-Math.floor(v),d=Math.abs(2*a-1);return(1-(2*b-1)**2)*(.75+.25*(1-d))}
/* The cords of a panel at row v: [middle, half its width, how far in front -1..1]. Straight for a while, then over: that is how the needle turns them. */
const over=c=>Math.sign(c)*Math.pow(Math.abs(c),.62)
const CORDS={
 rope:(w,p,s)=>v=>{const f=PI*v/p,x=over(Math.cos(f))*w/4,z=Math.sin(f)*s;return[[w/2+x,w/4,z],[w/2-x,w/4,-z]]},
 plait:(w,p)=>v=>[0,1,2].map(k=>{const f=2*PI*(v/(p*2)+k/3);return[w/2+Math.sin(f)*w/3,w/6,Math.sin(2*f)]}),
 wave:(w,p,s)=>v=>[[w/2+Math.sin(PI*v/p)*s*(w/2-1.5),1.5,.4]],
 honeycomb:(w,p)=>v=>Array.from({length:w/4|0},(_,k)=>[4*k+2+(k%2?-1:1)*over(Math.cos(PI*v/p)),1,.4]),
 diamond:(w,p)=>v=>{const t=tri(v/p),x=(w/2-1)*t,z=mod(Math.floor(v/p+.5),2)?.8:-.8;return[[w/2-x,1,z*(1-t)],[w/2+x,1,-z*(1-t)]]},
 lattice:(w,p)=>v=>{const out=[],m=6,s=m*v/p;for(let i=-1;i<=w/m+1;i++){const a=mod(s,m)+i*m,b=m-mod(s,m)+i*m,k=mod(i+Math.floor(s/m),2)?.5:-.5;out.push([a,.9,k],[b,.9,-k])}return out}}
/* What lies between the cords: how high it stands and which side of the stitch is seen */
const GROUND={
 purl:()=>[0,1],knit:()=>[.30,0],moss:(a,v)=>mod(Math.floor(a)+Math.floor(v/1),2)?[.10,1]:[.26,0],rice:(a,v)=>mod(Math.floor(a)+Math.floor(v/2),2)?[.10,1]:[.26,0],
 rib:(a,v,w,n=2)=>mod(a,n*2)<n?[.34,0]:[-.05,1],garter:(a,v)=>[.18+.16*Math.cos(PI*v),1],
 basket:(a,v)=>mod(Math.floor(a/4)+Math.floor(v/6),2)?[.32,0]:[.06,1],
 waffle:(a,v)=>{const x=mod(a,4)-2,y=mod(v,6)-3,h=Math.max(1-(Math.abs(x)-1.2)**2*2.2*(Math.abs(x)<1.2?0:1),1-(Math.abs(y)-1.9)**2*1.4*(Math.abs(y)<1.9?0:1));return[mix(-.15,.50,1-clamp(Math.min(2-Math.abs(x),(3-Math.abs(y))*.8)*1.1)),0]},
 gansey:(a,v,w)=>{const x=Math.abs(mod(a,w)-w/2),y=mod(v,24)-12;return x+Math.abs(y)*.55<w/2-1&&mod(Math.floor(a)+Math.floor(v),2)?[.12,1]:[.30,0]}}
const FILL={diamond:(a,v,w,p)=>Math.abs(a-w/2)<(w/2-1)*tri(v/p)-.6?GROUND.moss(a,v):GROUND.purl(),honeycomb:()=>GROUND.knit()}
/* from the middle outwards; the last one meets itself behind the next repeat */
const SETS={aran:[['diamond',16,24],['purl',2],['rope',6,6],['purl',2],['honeycomb',16,8],['purl',2],['rope',6,6],['moss',6]],ropes:[['rope',8,8],['purl',3],['knit',2],['purl',3]],plait:[['plait',9,12],['purl',2],['rope',4,4],['purl',2],['moss',5]],honeycomb:[['honeycomb',16,8]],diamonds:[['diamond',18,24],['purl',2],['wave',6,12],['purl',2]],lattice:[['lattice',24,12]],
 bobbles:[['bobble',7,12],['rope',4,6],['purl',2]],waves:[['wave',6,8],['purl',1]],moss:[['rice',8]],basket:[['basket',8]],waffle:[['waffle',8]],brioche:[['brioche',4]],garter:[['garter',4]],gansey:[['gansey',14],['purl',1],['rope',4,6],['purl',1]]}
const cabled=o=>{const set=SETS[o.panels||o.style]||(Array.isArray(o.panels)?o.panels:SETS.aran),[gx,gy]=o.gauge||[22,28],half=set.slice(1).map(([k,w,p])=>[k,w,p,1]),line=set.length>1?[...half.slice().reverse().map(([k,w,p])=>[k,w,p,-1]),[...set[0],1],...half]:[[...set[0],1]]
 let n=0;const P=line.map(([kind,w,p=8,s=1])=>{const q={kind,w,p,s,x0:n,cords:CORDS[kind]?.(w,p,s)};n+=w;return q}),rep=Math.max(1,Math.round(1.5*gx/n)),NS=n*rep,NR=48*Math.max(1,Math.round(1.6*gy/48)),w=NS>52?1024:512,h=NR>72?1024:512,tile=[NS/gx,NR/gy],r=random((o.seed||1)*17+3),C=rgb(o.col),pale=rgb(blend(o.col,'#c6baa2',.5)),seed=o.seed||1
 const even=new Float32Array(NS*NR).map(()=>1+(r()-.5)*.10),so=field('soft'),fe=field('felt'),gr=field('grain'),cl=field('cloud'),x1=r()*S|0,y1=r()*S|0,[mc,mg]=canvas(w,h),[hc,hg]=canvas(w,h),md=mg.createImageData(w,h),hd=hg.createImageData(w,h),M=md.data,H=hd.data,mid=set.length>1?half.reduce((s,q)=>s+q[1],0)+set[0][1]/2:n/2
 const slope=gy/gx,Z=new Float32Array(w*h),T=new Float32Array(w*h)
 for(let y=0,o1=0;y<h;y++){const v=(h-1-y+.5)*NR/h,now=P.map(q=>{if(!q.cords)return null;const a=q.cords(v-.25),b=q.cords(v+.25);return a.map((c,i)=>{const d=(b[i][0]-c[0])*2;return[(b[i][0]+c[0])/2,c[1],(c[2]+b[i][2])/2,Math.abs(d)>4?0:d]})}),k1=((y+y1)&Q)*S
  for(let x=0;x<w;x++,o1++){const k=k1+((x+x1)&Q),U=(x+.5)*NS/w+mid+(cl[k]-0)*.12,u=mod(U,n);let q=P[0];for(const c of P)if(u>=c.x0&&u<c.x0+c.w){q=c;break}const a=u-q.x0,vv=v+so[k]*.05
   let z,st;const g=(q.cords?FILL[q.kind]:GROUND[q.kind])||GROUND.purl,[lie,purl]=g(a,vv,q.w,q.p);st=purl?back(a,vv):plain(a,vv);z=lie*.55+st*.20;let deep=purl?.80:.95
   if(q.kind==='bobble'){const dx=(a-q.w/2)/1.75,dy=(mod(vv,q.p)-q.p/2)/1.75/slope*1.0,d=dx*dx+dy*dy;if(d<1){const e=Math.sqrt(1-d);z=.35+.75*e+.16*plain(a*1.1,vv*1.1);st=.7;deep=.78+.24*e}else deep*=1-.25*clamp(1.5-d,0,.5)*2}
   if(q.kind==='brioche'){const e=1-(2*Math.abs(mod(a,2)/2-.5)*1.0)**2*1.6,t=clamp(e);z=.05+.85*Math.sqrt(t)+.18*plain(mod(a,2)/2*1,vv*.9);st=plain(mod(a,2)/2,vv*.9);deep=.55+.45*Math.sqrt(t)}
   if(now[P.indexOf(q)]){let top=-9,near=9;for(const[c,b,f,d]of now[P.indexOf(q)]){const e=(a-c)/(b*1.04),l=slope*d;if(Math.abs(e)<1){const lift=.34+.42*Math.sqrt(1-e*e)+.24*f;if(lift>top){top=lift;const s=vv*Math.sqrt(1+d*d*.6)+(a-c)*d*slope*slope/(1+l*l)*.8;st=plain((e*.5+.5)*b*2,s);z=lift+st*.20;deep=.70+.30*Math.sqrt(1-e*e)+.06*f}}else near=Math.min(near,Math.abs(e)-1)}if(top<-8)deep*=1-.26*clamp(1-near*1.4)}
   Z[o1]=z+fe[k]*.05;T[o1]=even[(Math.floor(mod(v,NR))*NS+Math.floor(mod(U,NS)))|0]*deep*(1+.40*(st-.60)+fe[k]*.05+gr[k]*.03)}}
 for(let i=0,o4=0;i<Z.length;i++,o4+=4){const t=T[i],p=.05+.03*fe[i&(S*S-1)];for(let c=0;c<3;c++)M[o4+c]=(C[c]+(pale[c]-C[c])*p)*t;M[o4+3]=255;H[o4]=H[o4+1]=H[o4+2]=clamp(.10+Z[i]*.70,0,1)*255;H[o4+3]=255}
 strew(M,H,w,h,r,{n:w*h/260|0,long:10,a:.22,cols:[shadeOf(o.col,.35),shadeOf(o.col,.18),shadeOf(o.col,-.3)]});mg.putImageData(md,0,0);hg.putImageData(hd,0,0);return{map:mc,bump:hc,tile}}

/* ------------------------------------------------------------------ colours knitted in
   A figure: {w stitches wide, h rows high, at(x, y) -> 0 ground, 1..4 the other colours}, y from the bottom. */
const text=t=>{const c=chartOf(t);return{w:c.size[0],h:c.size[1],at:c.at}},rose=(x,y)=>{x=Math.abs(x);y=Math.abs(y);return(x>=1&&x<=4&&y>=x+1&&y<=x+4)||(y>=1&&y<=4&&x>=y+1&&x<=y+4)}
const FIG={
 plain:{w:2,h:2,at:()=>0},line:{w:2,h:1,at:()=>1},line2:{w:2,h:1,at:()=>2},line3:{w:2,h:2,at:()=>3},dots:text('x... .... ..x. ....'),teeth:text('x...x... xx.xxx.x'),peerie:text('..x...x. .xxx.xxx xx.xxx.x'),small:text('oo..oo.. .oo..oo.'),pins:text('x. .x'),
 lice:text('...... ...x.. ...... ...... ...... x..... ...... ......'),diamonds:text('...x.... ..xxx... .xx.xx.. xx...xx. .xx.xx.. ..xxx... ...x....'),zig:text('x..... xx...x .xx.xx ..xxx. ...x..'),steps:text('xx...... xxxx.... xxxxxx.. xxxx.... xx......'),
 oxo:{w:24,h:15,at:(i,j)=>{const x=mod(i+12,24)-12,y=j-7,a=Math.abs(x),b=Math.abs(y),X=12-a,o=Math.max(a,b,(a+b)*.72),e=b<=1?3:b<=4?2:1;return o>4.6&&o<7.3&&b<8||a+b<=1||a===b&&a===2||Math.abs(X-b)<=1&&X<=5&&b<=6?e:0}},
 star:{w:20,h:19,at:(i,j)=>{const x=mod(i,20)-10,y=j-9;return rose(x,y)||Math.abs(x)===10&&Math.abs(y)<=2||Math.abs(x)>=9&&y===0?1:0}},
 tree:{w:16,h:15,at:(i,j)=>{const x=Math.abs(mod(i,16)-8),y=j;return y<2?x<1?3:0:x<=(14-y)*.5-(y%4>2?1:0)+(y%4<1?.6:0)?2:0}},
 deer:text('..x.x......x.x.. ...xx......xx... ....x..xx..x.... ..x.xxxx.xxxx.x. ...xxx....xxx... ....x......x.... ....x......x.... xxxxx......xxxxx .xxxx......xxxx. .xxxx......xxxx. .x..x......x..x. .x..x......x..x. xx.xx......xx.xx'),
 llama:text('........x.x... ........xxx... ........xxxx.. ........xx.... ........xx.... x.xxxxxxxx.... xxxxxxxxxx.... .xxxxxxxxx.... .xxxxxxxx..... .xx....xx..... .x......x..... .x......x..... .xx.....xx....'),
 eyes:text('...oo... ..oxxo.. .ox..xo. ..oxxo.. ...oo...'),bricks:text('vv..vv.. vv..vv..')}
const BANDS={fairisle:['line','plain','teeth','oxo','teeth','plain','line2','small','plain','diamonds','plain','small','line2','plain'],nordic:['pins','plain','star','plain','pins','plain','zig','plain','lice','lice'],andean:['line2','steps','line3','plain','llama','plain','line','eyes','line','plain','diamonds','plain'],winter:['line','teeth','plain','deer','plain','small','plain','tree','plain','dots','dots'],zigzag:['zig','plain','small','plain'],breton:['line','line','plain','plain','plain']}
const banded=o=>{const set=(Array.isArray(o.bands)?o.bands:BANDS[o.bands||o.style]||BANDS.fairisle).map(k=>FIG[k]||FIG.plain),rows=[];for(const f of set)for(let j=0;j<f.h;j++)rows.push([f,j]);const NR=rows.length,[gx,gy]=o.gauge||[27,31],wide=[8,6,14,16,20,24].filter(w=>set.some(f=>f.w===w)),NS=Math.max(48,wide.includes(20)?60:0,wide.includes(14)?56:0),fit=f=>NS%f.w?NS/Math.round(NS/f.w)/f.w:1
 return knit({w:NS>50?1024:512,h:NR>40?1024:512,gauge:[gx,gy],stitches:NS,rows:NR*Math.max(1,Math.round(40/NR)),chart:(i,j)=>{const[f,y]=rows[j%NR],s=fit(f);return f.at(s===1?i:Math.floor(i/s+1e-6),y)},cols:[o.col,o.col2||'#e2dccb',o.col3||'#8c3a34',o.col4||'#4f6a7a',o.col5||'#c79a3f'],seed:o.seed,pills:10,flecks:[{n:1400,long:11,a:.16,cols:[shadeOf(o.col,.3),shadeOf(o.col,-.3)]}]})}
/* Argyle: lozenges twice as high as wide, two colours by turns, with a line of one stitch over them */
const argyle=o=>{const W=24,Hh=36;return knit({w:512,h:512,gauge:o.gauge||[40,52],stitches:W*3,rows:Hh*2,chart:(i,j)=>{const x=mod(i,W)-W/2,y=mod(j,Hh)-Hh/2,k=mod(Math.floor(i/W),2),a=Math.abs(x)/(W/2)+Math.abs(y)/(Hh/2),p=mod(i+W/2,W)-W/2,line=Math.abs(Math.abs(p)/(W/2)+Math.abs(mod(j+Hh/2,Hh)-Hh/2)/(Hh/2)-1);return line<.045?3:a<1?1:0},cols:[o.col,o.col2||shadeOf(o.col,-.35),o.col3||'#8c3a34',o.col4||'#e6dfcf'],seed:o.seed,fuzz:.04,shade:.34,uneven:.03})}
const ripple=o=>{const c=[o.col,o.col2||shadeOf(o.col,.35),o.col3||'#c9803f',o.col4||'#3f5d73',o.col5||'#e8dfcc'],r=random((o.seed||1)*7+1),row=[];while(row.length<96){const k=Math.floor(r()*5),n=2+Math.floor(r()*5);for(let i=0;i<n&&row.length<96;i++)row.push(k)}return knit({w:512,h:1024,gauge:o.gauge||[44,56],stitches:72,rows:96,chart:(i,j)=>row[mod(Math.floor(j+Math.abs(mod(i,24)-12)*1.0),96)],cols:c,seed:o.seed,fuzz:.04,shade:.30,uneven:.03})}
const K={kind:'wool',shine:.03,rough:.94,depth:.011,to:2100}
SI.stock({
 'knit-cable':{...K,from:1890,depth:.040,col:'#ddd3bd',note:'cables, moss stitch, honeycomb, ribs; {panels: '+Object.keys(SETS).join('|')+'} or a list from the middle outwards; {gauge:[22,28]}',make:cabled},
 'knit-bands':{...K,from:1880,col:'#3b3f4c',note:'bands of figures; {bands: '+Object.keys(BANDS).join('|')+'} or a list of '+Object.keys(FIG).join(' '),make:banded},
 'knit-argyle':{...K,from:1920,depth:.006,col:'#3f5141',note:'lozenges with a thin line over them; col, col2, col3, col4 the line',make:argyle},
 'knit-ripple':{...K,from:1958,depth:.006,col:'#7a3230',note:'zigzag rows in up to five colours',make:ripple}})}
if(SI.loomKit?.world)open();else(SI.moreCloth??=[]).push(open)
}
