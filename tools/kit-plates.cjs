/* Proof plates of the shared kit (engine/kit.js, docs/ENGINE.md "The shared kit"): seventeen patches, each a small piece of a real technique, made with the kit alone. They are also its best examples: copy from here.
     node tools/kit-plates.cjs OUT.png [--only redchalk,satin] [--ppm 3.4] [--w 560] [--cols 3] [--each]      --ppm: at another scale (the one a whole sheet has: chalk 3.4, oil 2.13, ink 3.5), shown enlarged;  --each: every patch as a file of its own, 1:1
     node tools/kit-plates.cjs OUT.png --beside DIR       real details beside them at the same scale: DIR holds one folder a style with refs/, as named below (evidence, never part of the library)
   A patch: {ppm, beside: [picture, its px per mm, x, y in mm], draw(K, X, W, H, mm, R)}: K is SI.kit, R a seeded chance; it returns a canvas. */
const fs=require('node:fs'),path=require('node:path')
const PATCHES=exports.PATCHES={
 // ------------------------------------------------------------------------------------------------ dry
 redchalk:{ppm:14.5,beside:['redchalk/refs/d3-caracalla-wall-hatch.jpg',14.5,28,14],draw(K,X,W,H,mm,R){
  const T=K.tooth(W,H,{mm,seed:3,kind:'laid',ribs:1.13,upright:true,um:16}),P=new K.Powder(W,H,T),h=H*mm/W,wall=new K.List(12),dark=new K.List(12)
  /* the wall: broad pulls with the side of the stick, slantwise, unevenly spaced, pressed more where they begin */
  for(let i=-3;i<9;i++){const y=6+i*5.2+R()*2.2,x=-4+R()*7,l=26+R()*20,a=-.62+R()*.10;wall.add([[x,y],[x+l*.5*Math.cos(a),y+l*.5*Math.sin(a)+.5],[x+l*Math.cos(a),y+l*Math.sin(a)]],{curve:true,w:1.9+R()*.6,press:[.42,.55,.50,.40,.22].map(v=>v*(.7+.4*R())),lean:.25})}
  P.pull(wall)
  /* hair: the edge of the stick, pressed until it cakes */
  for(const[r,p,w]of[[7.2,.62,.8],[6.6,.80,.7],[6.9,.9,.45],[3.0,.55,.5]]){const c=[];for(let i=0;i<=20;i++){const a=.6+i/20*(4.4+R()*.6);c.push([33+r*Math.cos(a)*(1+.05*R()),18+r*.95*Math.sin(a)])}dark.add(c,{w,press:[p*.7,p,p,p*.9,p*.6]})}
  for(let i=0;i<7;i++){const x=22+i*3.4;dark.add([[x,-1],[x+2+R()*2,5+R()*4],[x+5+R()*2,12+R()*5]],{curve:true,w:.7+R()*.6,press:[.9,.85,.5]})}
  P.pull(dark);return K.end(P.see(K.paper(T,{col:'#eee2c9'}),{film:'#cf8a57',dry:'#8e4b2c',pressed:'#74412c',stain:'#dba06f'}),{seed:3})}},
 charcoal:{ppm:19.35,beside:['charcoal/refs/01c-slab-ends.jpg',19.35,3,8],draw(K,X,W,H,mm,R){
  const T=K.tooth(W,H,{mm,seed:8,kind:'laid',ribs:1.23,um:34,hair:.3,coarse:2.1}),P=new K.Powder(W,H,T),L=new K.List(12),rub=new K.List(12)
  /* the flat of the stick, upright, almost touching; its face is uneven, and the unevenness runs along the pull */
  for(let i=0;i<7;i++){const x=1+i*5.4+R()*1.2,gap=i===1||i===2;L.add([[x,-6],[x+.6*R(),gap?6+R()*4:36],[x+R()-.5,gap?8:42]],{w:3.1+R()*.7,round:0,press:[.62,.66,.60,.52].map(v=>v*(.85+.3*R())),lean:R()*.5-.25})}
  P.pull(L,{set:{lane:.34,lanes:.75,edge:.55,soft:.24,give0:.12,give:.7}})
  L.n=0;for(let i=0;i<4;i++)L.add([[20.5+i*.7,-2],[20+i*.5,18],[17.5+i*.4,36]],{curve:true,w:.75,press:[.8,.9,.7]});L.add([[33,12],[27,24],[24,36]],{curve:true,w:1.6,press:.85});P.pull(L,{set:{soft:.2,give0:.2}})
  /* a finger along the edge */const m=X.tmp(W,H,'r16f',{linear:true,clear:true});rub.add([[25,-2],[23.6,20],[22,36]],{curve:true,w:1.1});K.ribbons(rub,'line',{to:m,mm,pots:[{K:[1,1,1],S:[0,0,0]}],blend:'max',set:{push:1},in:{}});
  P.rub(X.blur(m,.5*W/mm,{linear:true}),{face:1.6,along:4,across:.8,keep:.45})
  return K.end(K.light(P.see(K.paper(T,{col:'#c9b9a0'}),{film:'#6f675c',dry:'#3a3330',pressed:'#28221f',stain:'#a09078',dust:.8}),T.z,{mm,lamps:[[15,52,24,12,4]],amb:.4,f0:0}),{seed:8})}},
 graphite:{ppm:18.4,beside:['pencil/refs/d01b-ingres-folds.jpg',18.4,12,10],draw(K,X,W,H,mm,R){
  const T=K.tooth(W,H,{mm,seed:5,kind:'wove',um:7,coarse:.62}),P=new K.Powder(W,H,T),L=new K.List(12)
  /* a sheaf: the hand swings like a pendulum, out pressed, back lighter, and never lifts the lead */
  const swing=(x,y,n,step,len,a,p)=>{for(let i=0;i<n;i++){const l=len*(.8+.3*R()),X0=x+step[0]*i+(R()-.5)*.25,Y0=y+step[1]*i,X1=X0+Math.cos(a)*l,Y1=Y0+Math.sin(a)*l,k=1-.55*i/n;L.add([[X0,Y0],[(X0+X1)/2+.3,(Y0+Y1)/2],[X1,Y1],[X1+step[0]*.5+.15,Y1+step[1]*.5-.2]],{curve:true,w:.26+.06*R(),press:[p*k*.8,p*k,p*k*.9,p*k*.5].map(v=>v*.86)});L.add([[X1+step[0]*.5+.15,Y1+step[1]*.5-.2],[X0+step[0],Y0+step[1]]],{w:.2,press:[p*k*.35,p*k*.45,p*k*.4]})}}
  swing(.5,20,22,[.62,.10],17,-1.02,.52);swing(10,34,16,[.55,.12],9,-.95,.45);swing(16,26,9,[.5,.25],8,-.35,.25)
  const line=(p,w,press)=>L.add(p,{curve:true,w,press});line([[20,-1],[23,7],[27.5,14],[29.5,22],[27,36]],.28,[.5,.75,.95,.95,.8]);line([[24,-1],[26,6],[30,14],[33,21]],.16,[.3,.6,.5,.7]);line([[31,-1],[32.5,9],[35.5,22]],.15,[.6,.45,.7]);line([[25,22],[27,23],[35,22]],.12,.4)
  for(let i=0;i<9;i++)line([[27.5+i*.18,17+i*.7],[27+i*.42,27],[25.8+i*.55,36]],.3,[.5,.95,.9])
  P.pull(L,{set:{soft:.4,dust:.12,give0:.12,give:.62,edge:.75}});return K.end(P.see(K.paper(T,{col:'#f1e4d3'}),{film:'#96938f',dry:'#625f5e',pressed:'#454241',stain:'#b7b2ab',dust:.5}),{seed:5})}}
, // ------------------------------------------------------------------------------------------------ ink
 drybrush:{ppm:19,beside:['ink_wash/refs/d01-hakama.jpg',19,4,16],draw(K,X,W,H,mm,R){
  const T=K.tooth(W,H,{mm,seed:2,kind:'kozo',um:12}),ink={K:[1.117,1.163,1.14],S:[0,0,0]},c=K.coat(T,'ink'),wash=new K.List(12),L=new K.List(12),INK={full:.93,tone:1,rag:.05,lobe:.8,furrow:.05,ridge:0,head:0,grip:.86,skirt:.3,soft:.15,hair:.6,grain:.26}
  /* a first grey, still full; then the brush laid on its side, less in it with every pull */
  wash.add([[13,-3],[12,18],[12.5,38]],{curve:true,w:4.2,um:.16,load:900});wash.add([[3,-3],[3.4,38]],{w:4.6,um:.26,load:900});K.ribbons(wash,'brush',{to:c,T,pots:[ink],set:INK})
  for(const[x,w,um,load,press]of[[2.5,5.4,.62,240,.95],[9.6,2.8,.36,120,.85],[19.5,1.6,.30,60,.7],[23.6,2.6,.42,85,.8],[29.4,4.0,.30,62,.75],[34,2.2,.22,64,.7]])L.add([[x,-5],[x-.4,12],[x-.2-.5*R(),40]],{curve:true,w,um,load,press,gone:12*R(),round:.4});K.ribbons(L,'brush',{to:c,T,pots:[ink],set:INK})
  return K.end(K.lay(K.paper(T,{col:'#cdb897',cloud:.012}),c),{seed:2})}},
 inkline:{ppm:19,beside:['ink_wash/refs/d03-shoulder.jpg',19,6,12],draw(K,X,W,H,mm,R){
  const T=K.tooth(W,H,{mm,seed:12,kind:'kozo',um:10}),ink={K:[1.117,1.163,1.14],S:[0,0,0]},blue=K.pot({thick:'#b7bca8',on:'#d6c6a6',s:0}),c=K.coat(T,'ink'),b=K.coat(T,'ink'),L=new K.List(12),m=X.tmp(W,H,'r16f',{clear:true,linear:true}),M=new K.List(12)
  /* a pale blue laid beside the lines and stopping short of them: a filled shape that dries */
  const one=[{K:[1,1,1],S:[0,0,0]}],area=new K.List(12),gap=new K.List(12);area.add([[-6,17],[40,17]],{w:22});K.ribbons(area,'line',{to:m,mm,blend:'max',pots:one});gap.add([[5,-3],[8.5,8],[13,21],[16.5,27]],{curve:true,w:.7,shape:[1.9,1,.8,.3]});gap.add([[-3,-3],[3,3],[4.5,12]],{curve:true,w:3,shape:[1.3,.8,.1]});gap.add([[-2,29],[3,32],[6,36]],{curve:true,w:2.6});
  const hole=X.tmp(W,H,'r16f',{clear:true,linear:true});K.ribbons(gap,'line',{to:hole,mm,blend:'max',pots:one});K.wash(b,K.map(W,H,'vec4 at(ivec2 q){return texelFetch(m,q,0)*(1.-texelFetch(hole,q,0));}',{in:{m,hole},fmt:'r16f'}),blue,{T,um:1,line:.05,rag:.10,lobe:1.6,cloud:.12,grain:.05,seed:3})
  /* iron ink, a small brush: where it goes thin or fast it parts into two or three hairs */
  for(const[p,w,press,gone]of[[[[4.5,8],[7,15],[8.4,22],[8.8,28],[11.5,36]],.62,[.35,.8,.9,.55,.7],30],[[[15.7,14.5],[17.6,20],[19.3,26],[20.4,36]],.60,[.4,.75,.95,.8],35],[[[22.6,-2],[23.6,8],[25.6,18],[28,27],[29.4,36]],.72,[.85,.9,.55,.75,.95],20]])L.add(p,{curve:true,w,press,shape:[.5,1,1.05,.9,1],um:.86,load:74,gone,round:.6})
  K.ribbons(L,'brush',{to:c,T,pots:[ink],set:{full:.95,tone:1,rag:.04,lobe:.6,furrow:.05,ridge:0,head:0,grip:.62,skirt:.12,hair:.26,soft:.12,grain:.13}})
  return K.end(K.lay(K.lay(K.paper(T,{col:'#d6c6a6'}),b),c),{seed:2})}},
 kalighat:{ppm:13.9,beside:['cloth-kalighat/refs/07d-leg.jpg',13.9,14,8],draw(K,X,W,H,mm,R){
  const T=K.tooth(W,H,{mm,seed:6,kind:'mill'}),blue=K.pot({thick:'#1c6ba8',on:'#d9bf91',s:0}),black={K:[2.6,2.6,2.5],S:[0,0,0]},red={K:[.35,1.9,1.6],S:[0,0,0]},c=K.coat(T,'ink'),d=K.coat(T,'ink'),L=new K.List(12),D=new K.List(12),tin=K.coat(T),Q=new K.List(12)
  /* a brush loaded on one side: the flank along the contour stays crisp, the other runs out into the damp paper */
  L.add([[9.5,25],[20,17.5],[31,11.5],[42,7],[50,5]],{curve:true,w:5.2,um:1.05,turn:-1,shape:[.75,.95,1.05,1.1,1]});L.add([[1,8],[10,21],[18,33],[25,48]],{curve:true,w:3.6,um:.75,turn:-1});L.add([[5,16.5],[17,7.5],[30,-1]],{curve:true,w:1.7,um:.7,shape:[1,1.1,.8]});L.add([[8.5,20],[20,11.5],[41,-1]],{curve:true,w:1.1,um:.62})
  K.ribbons(L,'wet',{to:c,T,pots:[blue],set:{fall:6,finger:.8,grain:.2,speck:.3}})
  D.add([[9.8,22.4],[22,13.6],[33,5.2],[42,-1.5]],{curve:true,w:1.35,um:1,shape:[.55,1,1.15,1,.5],load:400});K.ribbons(D,'brush',{to:d,T,pots:[black],set:{full:1.05,tone:.15,rag:.06,skirt:.12,grip:.8,furrow:.05,ridge:0,head:0}});D.n=0;D.add([[44,-2],[43.4,4.5],[44,8.6],[45.4,9]],{curve:true,w:.62,um:1});K.ribbons(D,'wet',{to:d,T,pots:[red]})
  /* tin, ground fine in gum: opaque, and it breaks over the tooth like chalk */
  for(const p of[[[2.4,15],[13,6.6],[26,-1]],[[10.2,23.2],[24,12],[40,3.8],[47,3]],[[-1,9],[7,15],[15,26],[21,37],[26,48]]])Q.add(p,{curve:true,w:.62,um:6,load:150,press:.85});K.ribbons(Q,'brush',{to:tin,T,pots:[{...K.pot('#978e79',{s:.09}),gloss:.35}],set:{full:.86,ridge:.2,head:.2,grip:.8,rag:.05,skirt:.2,soft:.3,grain:.3}})
  const paper=K.lay(K.lay(K.paper(T,{col:'#d9bf91'}),c),d),z=K.height(T);return K.end(K.light(K.lay(paper,tin,{height:z}),z,{mm,lamps:'copy'}),{seed:6})}}
, // ------------------------------------------------------------------------------------------------ oil
 flesh:{ppm:6.39,beside:['oil-baroque/refs/detail/gerwen-face.jpg',6.39,17,10],draw(K,X,W,H,mm,R){
  const T=K.tooth(W,H,{mm,seed:4,kind:'canvas',threads:[13,13.5],um:16}),V=[.85,.79,.67],pot=(c,s=.05)=>K.pot({thick:c,s,gloss:.5,behind:V}),pots=[pot('#cda078'),pot('#bd8c67'),pot('#94683f',.025),pot('#5a3d22',.02),pot('#c78a69'),pot('#2b2019',.02),pot('#6a4425',.012)],umber=K.pot('umber'),z=K.height(T),c=K.coat(T),L=new K.List(12),h=H*mm/W
  /* the form: a forehead, a disc whose rim turns away under the hair.  n: 1 towards the hair */
  const cx=mm*.86,cy=h*1.06,r=mm*.72,on=(q,a)=>[cx+Math.cos(a)*q,cy+Math.sin(a)*q*.93],arc=(q,a,l,o)=>{const p=[];for(let k=-2;k<=2;k++)p.push(on(q+(o.across||0)*k*.25,a+k*l/q/4));L.add(p,{curve:true,...o})}
  let rgb=K.lay(K.flat(W,H,'#a48a6c'),K.wash(c,K.flat(W,H,[1,1,1]),pot('#89725a'),{T,um:40,line:0,rag:0,cloud:.05,grain:.05}),{height:z});K.empty(c)
  /* thin umber where it will be dark: the weave shows through it to the end */
  for(let i=0;i<60;i++)arc(r*(.94+R()*1.05),-3.3+R()*2.6,30+R()*30,{w:3+R()*2,um:26+R()*18,load:460,press:.9});K.ribbons(L,'brush',{to:c,T,pots:[umber],set:{ridge:.05,furrow:.5,head:0,grip:.6,soft:.8}});rgb=K.lay(rgb,c,{height:z,fill:300});K.empty(c);L.n=0
  for(let i=0;i<420;i++)arc(r*(1.0+R()*.95),-3.5+R()*3,16+R()*24,{w:.3+R()*1.0,um:5+R()*9,pot:R()<.16?6:5,load:60,press:[.4,.9,.3],across:(R()-.5)*5});K.ribbons(L,'brush',{to:c,T,pots,wet:{batches:3},set:{furrow:.6,ridge:.1,head:0,grip:.55,soft:.7}});rgb=K.lay(rgb,c,{height:z,fill:300});K.empty(c);L.n=0
  /* the masses of flesh from the rim inwards, each tone a little into the last one while it is wet; then pinks and lights across them */
  for(let f=1;f>-.1;f-=.045)for(let a=-3.3;a<-.6;a+=.5)arc(Math.abs(r*f)+1,a+R()*.4,22,{w:2.6,um:f>.94?12:30,pot:f>.95?3:f>.86?2:1,load:300,press:.9});
  for(let i=0;i<300;i++){const u=i/300,q=Math.sqrt(Math.max(0,1-u*1.02))*.98+(R()-.5)*.10,p=q>.96?3:q>.88?2:q>.70?1:R()<.3?4:R()<.45?1:0,A=-3.4+R()*2.9,[x,y]=on(r*q,A),t=A+1.57+(q<.7?(-.75-A-1.57)*(1-q)*1.2:0)+R()*.7-.35,l=4+R()*6;L.add([[x-Math.cos(t)*l,y-Math.sin(t)*l],[x+R(),y+R()],[x+Math.cos(t)*l,y+Math.sin(t)*l]],{curve:true,w:1.6+R()*2,um:[34,32,18,9,28][p],pot:p,load:60,press:[.3,.95,.85,.2]})}
  K.ribbons(L,'brush',{to:c,T,pots,wet:{batches:7},set:{furrow:.45,ridge:.16,head:.08,grip:.4,soft:.8,comb:.38,pick:.75}});L.n=0
  /* a soft dry brush fuses it, and drags the edge out over the dark */K.smear(c,{mm,face:-.75,along:1.0,across:.45})
  for(let i=0;i<40;i++){const[x,y]=on(r*R()*.85,-3.2+R()*2.6),t=-.9+R()*.8,l=3+R()*4;L.add([[x-Math.cos(t)*l,y-Math.sin(t)*l],[x+Math.cos(t)*l,y+Math.sin(t)*l]],{w:1.2+R()*1.4,um:14,pot:R()<.4?4:0,load:20,press:[.1,.6,.1]})}
  for(let i=0;i<190;i++){const a=-2.5+R()*1.7,q=r*(.90+R()*R()*.12),l=3+R()*R()*22,b=.10+.25*R();L.add([on(q,a),on(q+l*.5,a+b*.4),on(q+l,a+b)],{curve:true,w:.12+R()*.32,um:5+R()*4,pot:q>r*.97&&R()<.45?1:R()<.7?5:6,load:16,press:[.15,.6,.1]})}
  K.ribbons(L,'brush',{to:c,T,pots,wet:{batches:2},set:{furrow:.5,ridge:.1,head:0,soft:.9,grip:.5}});K.smear(c,{mm,face:-.9,along:.28,across:.12});L.n=0
  rgb=K.lay(rgb,c,{height:z,fill:70});const w=K.wear({layers:[{rgb,um:40}],z,mm,seed:9,grime:{k:.12,mm:.7,um:8},cracks:{kind:'canvas',cell:2.6,open:.04,dirt:'#6b4f38',deep:12,lip:5,amount:.7}})
  return K.end(K.light(w.rgb,w.z,{mm,lamps:'gallery',varnish:9,alpha:.3,tint:V}),{kind:'oil',seed:4})}},
 linen:{ppm:4.83,beside:['oil-baroque/refs/detail/wtenbogaert-ruff.jpg',4.83,60,2],draw(K,X,W,H,mm,R){
  const T=K.tooth(W,H,{mm,seed:14,kind:'canvas',um:16}),V=[.90,.86,.76],pot=(c,s)=>K.pot({thick:c,s,gloss:.5,behind:V}),pots=[pot('#efe5c9',.05),pot('#a59f8b',.03),pot('#56564d',.02),pot('#13120f',.05),pot('#c8bfa6',.035)],z=K.height(T),c=K.coat(T),L=new K.List(12),h=H*mm/W
  let rgb=K.glaze(K.flat(W,H,'#8a7a62'),K.pot('umber'),10);const lay=(set,o)=>{K.ribbons(L,'brush',{to:c,T,pots,set,...o});L.n=0},dry=()=>{rgb=K.lay(rgb,c,{height:z});K.empty(c)}
  /* black, thin and even */for(let y=-4;y<h+6;y+=4)L.add([[-6,y],[mm*.5,y+R()*4],[mm+6,y+2]],{curve:true,w:3.4,um:26,pot:3,load:1e4});lay({furrow:.12,ridge:.04,head:0});dry()
  /* a pleat hangs like a drop: dark inside its neck, greys that follow its curve in long pulls broken by the bristles, lights where it bulges, and along the rim one slow thread of white, thick as a cord */
  const pleat=(x,y,s,a,f,b,e)=>{const p=[],ca=Math.cos(a),sa=Math.sin(a);for(let k=0;k<=20;k++){const t=b+(e-b)*k/20,q=-Math.PI*(1.38-t*1.76)+Math.PI,n=Math.abs(t-.5)*2,u=-Math.cos(q)*(.62+.38*f)*(n>.8?1-(n-.8)*1.7:1)*f,v=Math.sin(q)*.95*(.45+.55*f)-(n>.72?(n-.72)*1.9:0)-(1-f)*.2;p.push([x+s*(u*ca-v*sa),y+s*(v*ca+u*sa)])}return p}
  for(let row=0;row<4;row++){const S=[13,12.5,11.5,9][row];for(let i=0;i<7;i++){const t=(i+.5*(row%2)-.3)/6,x=t*mm*1.06+R()*3,y=-8+row*17+t*mm*.62+R()*4-t*row*5,a=-.35+R()*.7,s=S*(.9+.3*R()),dim=row===3?.6:1
    L.add([[x-s*.2*Math.sin(a),y-s*.7],[x,y-s*.1],[x+s*.05,y+s*.3]],{curve:true,w:s*.60,um:80,pot:row===3?2:1,load:1e4,shape:[.7,1.15,.9]})
    for(let k=0;k<15;k++){const f=.12+.86*k/15+.05*R(),b=R()*.34,p=f<.24?2:f<.42?1:R()<.2?1:R()<.6?4:0;L.add(pleat(x,y,s,a,f,b,b+.45+.4*R()),{curve:true,w:s*(.06+.07*R()),um:(28+R()*30)*dim,pot:p,load:60+R()*60,press:[.2,.9,.8,.2]})}
    if(R()<.8)L.add(pleat(x,y,s,a,.78,.22+.3*R(),.62+.3*R()),{curve:true,w:s*.13,um:60*dim,pot:0,load:26,press:[.3,.95,.8,.3]})
    const n=L.n;L.add(pleat(x,y,s,a,1.0,.13+.1*R(),.80+.1*R()),{curve:true,w:.30+R()*.2,um:230*dim,pot:0,load:220,press:[.35,.9,1,.8,1,.6,.4]})}
   lay({furrow:.7,ridge:.35,head:.25,soft:.9,grip:.4,comb:.4,lump:.3,pick:.5},{wet:{batches:7}});dry()}
  const w=K.wear({layers:[{rgb}],z,mm,seed:14,grime:{col:'#6b5536',k:.22,mm:.7,um:9}});return K.end(K.light(w.rgb,w.z,{mm,lamps:{list:[[-40,38,8,14,4],[50,20,8,20,1]],amb:.22,cast:5,samples:4,gain:1},varnish:3,tint:V}),{kind:'oil',seed:14})}},
 satin:{ppm:6.19,beside:['oil-baroque/refs/detail/poll-lace-sleeve.jpg',6.19,62,70],draw(K,X,W,H,mm,R){
  const T=K.tooth(W,H,{mm,seed:24,kind:'canvas',threads:[14,13],um:13}),V=[.93,.90,.84],pot=(c,s)=>K.pot({thick:c,s,gloss:.55,behind:V}),pots=[pot('#1d1c1a',.04),pot('#2c2c2c',.03),pot('#424243',.03),pot('#59595a',.03),pot('#121110',.05)],z=K.height(T),c=K.coat(T),L=new K.List(12);let rgb=K.glaze(K.flat(W,H,'#89725a'),K.pot('umber'),14)
  /* one dark over everything; into it, wet, the lights: long pulls down the sleeve, broad and thin, that take up some of the black and run dry */
  for(let i=0;i<36;i++)L.add([[i*3.2-6,-6],[i*3.2-4+R()*3,55],[i*3.2-5,mm+6]],{curve:true,w:2.6,um:22,load:1200,pot:0});K.ribbons(L,'brush',{to:c,T,pots,set:{furrow:.2,ridge:.08,head:0}});L.n=0
  for(let i=0;i<64;i++){const f=[[8,2.5],[31,3.5],[66,4.5],[82,5]][i%4],x=f[0]+(R()-.5)*f[1]*3,y=(i%4>1?46:28)+R()*20,l=22+R()*30,b=(x-50)*.10-(i%4===2?12:3);L.add([[x,y],[x+b*.5+R()*2-1,y+l*.5],[x+b,y+l]],{curve:true,w:1.2+R()*2.4,um:15+R()*10,load:28+R()*34,pot:R()<.55?1:R()<.7?2:3,wet:.8,press:[.08,.7,.8,.5,.1]})}
  for(let i=0;i<9;i++)L.add([[62+i*3,45+R()*2],[70+i*3,48+R()*2]],{w:1.4,um:26,load:30,pot:2,press:[.6,.9,.4]});for(let i=0;i<8;i++)L.add([[40+R()*4,72+i*2.4],[53+R()*3,80+i*2.2]],{w:.8,um:12,load:14,pot:3,press:[.3,.6,.15],wet:.6});for(let i=0;i<7;i++)L.dab(64+i*5.4,38+R()*2,{len:5,angle:.5,w:2,um:45,pot:i%2?4:1,load:60})
  K.ribbons(L,'brush',{to:c,T,pots,wet:{batches:6},set:{furrow:.6,ridge:.25,head:.1,grip:.3,soft:1,comb:.36,pick:.7}});rgb=K.lay(rgb,c,{height:z,fill:40});
  const w=K.wear({layers:[{rgb,um:40}],z,mm,seed:5,cracks:{kind:'canvas',cell:3,open:.035,dirt:'#5a554c',deep:8,lip:3,amount:.45}});K.bits(w.rgb,[[9,.16,.10,'#a9a59c',.5],[1.2,1.1,.05,'#8f8b82',.4]],{mm,seed:3});return K.end(K.light(w.rgb,w.z,{mm,lamps:'gallery',varnish:7,tint:V,haze:[.0012,.0012,.0013]}),{kind:'oil',seed:24})}},
 impasto:{ppm:22.8,beside:['oil-loose/refs/d5.jpg',22.8,14,10],draw(K,X,W,H,mm,R){
  const T=K.tooth(W,H,{mm,seed:34,kind:'canvas',um:22}),pots=[['#b5a01c',.05],['#d3b714',.05],['#7d8440',.04],['#47716a',.03],['#99985a',.045],['#c0b894',.05],['#a86a12',.03]].map(([c,s])=>K.pot({thick:c,s,gloss:.75})),z=K.height(T),c=K.coat(T),L=new K.List(12);let rgb=K.lay(K.flat(W,H,'#b9b49c'),c)
  /* under it a scrubbed green, then loaded strokes side by side, each with a second colour that was still in the brush, ploughing through what is wet */
  for(let i=0;i<8;i++)L.add([[-4,i*4.6-3],[16,i*4.4-6],[mm+4,i*4.3-10]],{curve:true,w:2.6,um:70,pot:i%2?3:2,pot2:4,streak:.5,load:90});K.ribbons(L,'brush',{to:c,T,pots,set:{furrow:.8,ridge:1}});L.n=0
  for(let i=0;i<13;i++){const y=1.5+i*2.6+R(),x=-7+R()*10,l=16+R()*16,a=-.36-.10*R(),p=[1,0,2,0,4,3,0,4,2,3,4,2,4][i];L.add([[x,y+5],[x+l*.5*Math.cos(a),y+5+l*.5*Math.sin(a)-.5],[x+l*Math.cos(a),y+5+l*Math.sin(a)]],{curve:true,w:1.9+R()*.9,um:330+R()*200,pot:p,pot2:[4,1,3,2,6,5][i%6],streak:.4+.25*R(),load:90,press:[.8,1,.9,.7]})}
  K.ribbons(L,'brush',{to:c,T,pots,wet:{batches:5},set:{furrow:.55,comb:.7,ridge:1.0,rim:.8,head:.5,grip:.3,lump:.2,pick:.7,rag:.10,lobe:2.4}});rgb=K.lay(rgb,c,{height:z,level:.045});const w=K.wear({layers:[{rgb,um:100}],z,mm,seed:6,cracks:{kind:'canvas',cell:9,open:.05,deep:20,lip:4,amount:.5},grime:{col:'#4a3c22',k:.6,mm:.9,um:60}})
  return K.end(K.light(w.rgb,w.z,{mm,lamps:{list:[[-16,64,20,9,9],[40,20,10,20,.8]],amb:.16,cast:6,samples:4,gain:1},alpha:.26,varnish:0}),{kind:'oil',seed:34})}}
, // ------------------------------------------------------------------------------------------------ gold
 leaf:{ppm:7.85,beside:['tempera_gold/refs/20-gold-tooled.jpg',7.85,30,18],draw(K,X,W,H,mm,R){
  const T=K.tooth(W,H,{mm,seed:41,kind:'gesso',um:2,scrape:.3}),z=K.height(T),h=H*mm/W,L=new K.List(12),one=[{K:[1,1,1],S:[0,0,0]}],field=(o={})=>X.tmp(W,H,'r16f',{clear:true,linear:true,...o})
  /* leaves of 80 mm, laid with an overlap of 4: where two lie the gold is richer; each lies a little differently, and burnishing pulls it upright */
  const lies=K.map(W,H,`uniform vec2 at_;uniform float side,over;vec4 at(ivec2 q){vec2 p=(vec2(q)+.5)/ppm+at_+.35*vec2(tn(vec2(float(q.y)/ppm/9.,1.),1u),tn(vec2(float(q.x)/ppm/9.,2.),2u)),c=p/(side-over),f=fract(c)*(side-over);float two=max(box(f.x,over*.5,1./ppm),box(f.y,over*.5,1./ppm));
   float wear=.9*tn(p/vec2(1.1,7.),3u)+.7*tn(p/vec2(.35,2.6),4u)+.8*tn(p/9.,5u)+.5*tn(p/.22,6u);
   /* the agate goes up and down: grooves too fine to feel, but a mirror shows them */float pull=7.*tn(p/vec2(.24,11.),8u)*fade(.24)+17.*tn(p/vec2(.6,16.),9u)+5.*tn(p/.8,12u)+32.*tn(p/vec2(2.6,24.),10u)+34.*tn(p/4.5,11u);return vec4(1.-smoothstep(2.1+.9*two,4.6+.9*two,wear)*.8,two,(hashed(ivec2(floor(c)),7u)-.5),pull);}`,{mm,set:{at_:[31,22],side:80,over:4}})
  /* tooling: rules with a blunt point, a rope of scrolls, and round it a ground of dots so close that it glitters */
  const y0=h*.34,b=11,mid=x=>y0+b*.5;for(const y of[y0-1.2,y0,y0+b,y0+b+1.2])L.add([[-3,y],[mm+3,y]],{w:.36,um:62});for(let k=0,x=-4;x<mm+8;x+=9.2,k++){const s=k%2?1:-1,c=mid(x),p=[];for(let i=0;i<=22;i++){const t=i/22,a=t*8.4,r=.5+3.1*(1-t);p.push([x+4.6+r*Math.cos(a*s+(s>0?3.3:-3.3+6.28)),c-s*.9+r*Math.sin(a*s+3.3)])}L.add(p,{curve:true,w:.26,um:56});L.add([[x-2.4,c+s*3.2],[x+.8,c+s*.6],[x+2.2,c-s*2]],{curve:true,w:.24,um:50})}
  const tools=field(),dots=field(),D=new K.List(3);K.ribbons(L,'cut',{to:tools,mm,set:{form:1}});
  for(let y=y0+.6;y<y0+b-.3;y+=.52)for(let x=(y*1.9%1)*.5-.2;x<mm+.5;x+=.51)D.add([[x+R()*.12,y+R()*.12]],{w:.23,um:42+R()*22});K.ribbons(D,'cut',{to:dots,mm,set:{form:1}});D.n=0
  for(let x=2;x<mm;x+=5.1)for(const[u,v]of[[0,2.6],[-1,3.7],[1,3.7],[0,4.7]])D.add([[x+u,y0+b+v]],{w:.46,um:105});for(let x=-.5;x<mm;x+=5.1){const p=[];for(let i=0;i<=10;i++)p.push([x+2.55*(1-Math.cos(i/10*Math.PI)),y0-1.4-2.6*Math.sin(i/10*Math.PI)]);D.add(p,{w:.24,um:56,curve:true})}K.ribbons(D,'cut',{to:tools,mm,set:{form:1}})
  /* the scrolls stay smooth: no dots where they run */const smooth=X.blur(tools,.35*W/mm,{linear:true}),relief=K.map(W,H,'vec4 at(ivec2 q){float t=texelFetch(tools,q,0).r,d=texelFetch(dots,q,0).r*(1.-smoothstep(-3.,-14.,texelFetch(smooth_,q,0).r)),two=texelFetch(lies,q,0).g;return vec4(texelFetch(z,q,0).r+t+d+two*.5+texelFetch(lies,q,0).a*(1.-.6*smoothstep(-2.,-8.,t+d)),texelFetch(z,q,0).g,0,1);}',{in:{tools,dots,smooth_:smooth,lies,z},fmt:'rg16f'})
  /* red bole below, seen where the leaf is rubbed; a brown veil of old varnish over all */
  const bole=K.flat(W,H,'#7c3b22'),gold=K.map(W,H,'vec4 at(ivec2 q){return vec4(texelFetch(lies,q,0).r);}',{in:{lies},fmt:'r16f'}),leaf=K.map(W,H,'vec4 at(ivec2 q){vec4 l=texelFetch(lies,q,0);vec2 p=vec2(q)/ppm;/* old varnish lies unevenly on it */float d=.10+.09*tn(p/vec2(3.,7.),21u)+.10*max(0.,tn(p/vec2(5.,9.),22u))+.06*tn(p/vec2(.5,4.),23u);return vec4(vec3(1.,.77,.36)*(1.+.05*l.b+.06*l.g)*exp(-max(d,0.)*vec3(1.,1.25,2.)),1);}',{in:{lies},mm})
  return K.end(K.light(bole,relief,{mm,lamps:'gold',metal:gold,leaf,leafAlpha:.06,room:[.12,.80,24,.10],tint:[.88,.80,.60],varnish:0}),{kind:'oil',seed:41})}},
 shellgold:{ppm:44.8,beside:['illumination/refs/17.jpg',44.8,8,9],draw(K,X,W,H,mm,R){
  const T=K.tooth(W,H,{mm,seed:42,kind:'parchment',um:3.5}),h=H*mm/W,z=K.height(T),c=K.coat(T),L=new K.List(12),pots=[K.pot({thick:'#b04a50',s:.05,gloss:.1}),K.pot({thick:'#a03c44',s:.05,gloss:.1}),K.pot('redlake'),K.pot({thick:'#c46a68',s:.05,gloss:.1})]
  /* a crimson gown: body colour in small flat strokes, folds glazed in lake */
  let rgb=K.lay(K.paper(T,{col:'#e5d9c4'}),K.wash(c,K.flat(W,H,[1,1,1]),K.pot({thick:'#a84750',s:.06,gloss:.1}),{T,um:22,line:0,grain:.12,cloud:.12}),{height:z});K.empty(c);for(let i=0;i<170;i++){const x=R()*(mm+2)-1,y=R()*(h+4)-2;L.add([[x+.3,y-1.4],[x,y],[x-.4,y+1.4]],{curve:true,w:.35+R()*.3,um:5+R()*5,pot:R()<.6?0:R()<.6?1:3,load:30,press:[.4,.9,.4]})}K.ribbons(L,'brush',{to:c,T,pots,wet:{batches:3},set:{furrow:.2,ridge:.1,head:.05,comb:.12,hair:.14,soft:.8,rag:.02,lobe:.4}});rgb=K.lay(rgb,c,{height:z});K.empty(c);L.n=0
  const fold=(x,l)=>[[mm*.55+(x-mm*.55)*.45,-1],[x,h*.35],[mm*.5+(x-mm*.5)*1.35,l]];for(const[x,w,l]of[[2.2,.24,h+1],[4.6,.16,9],[5.4,.30,h+1],[8.3,.18,7],[10.6,.26,h+1]])L.add(fold(x,l),{curve:true,w,um:10,pot:2,load:40,press:[.6,.95,.7,.4],shape:[.7,1,1,.5]});K.ribbons(L,'brush',{to:c,T,pots,set:{furrow:.2,ridge:.2,head:0,hair:.1,soft:.6,rag:.02,lobe:.5}});rgb=K.lay(rgb,c,{height:z});K.empty(c);L.n=0
  /* shell gold: gold ground with honey and gum, put on with the point of a small brush in bundles of short strokes that run dry over the grain */
  for(const[x,n,wide,l]of[[1.2,34,.55,h],[3.3,58,.9,h+1],[6.4,64,1.0,h+1],[8.9,52,1.1,8.5],[11.2,40,.7,h]])for(let i=0;i<n;i++){const u=(R()+R()-1)*wide,t=R()*.86,P=fold(x+u,l),at=q=>{const a=P[0],b=P[1],e=P[2],m=1-q;return[m*m*a[0]+2*m*q*b[0]+q*q*e[0],m*m*a[1]+2*m*q*b[1]+q*q*e[1]]},d=.10+R()*.22;L.add([at(t),at(t+d*.5),at(Math.min(1,t+d))],{curve:true,w:.03+R()*.055,um:2+R()*2.5,load:1+R()*3,press:[.4,.95,.7,.3]})}
  K.ribbons(L,'brush',{to:c,T,pots:[{K:[.05,.09,.30],S:[.10,.075,.03],gloss:.3}],set:{hair:.03,furrow:.3,comb:.05,ridge:.2,rim:.03,head:.3,rag:.012,lobe:.15,grip:.88,soft:.22,lump:.3,skirt:.02}});const gold=K.share(c);rgb=K.lay(rgb,c,{height:z,fill:0})
  return K.end(K.light(rgb,z,{mm,lamps:'copy',metal:gold,leaf:'gold',leafAlpha:.26,flake:[.03,.10],room:[.30,.78,10,.1]}),{kind:'miniature',seed:42})}}
, // ------------------------------------------------------------------------------------------------ stone, block, wash, wall
 stone:{ppm:40.7,beside:['lithograph/refs/d02.jpg',40.7,8,6],draw(K,X,W,H,mm,R){
  /* greasy crayon on a grained stone: only pressure counts, stroke over stroke; the print is one black or none */
  const T=K.tooth(W,H,{mm,seed:51,kind:'stone',pitch:.15}),P=new K.Powder(W,H,T),L=new K.List(12);
  for(let i=0;i<46;i++){const x=R()*mm*1.1-1,y=R()*mm*1.1-3,l=4+R()*5;L.add([[x,y],[x+.8*R(),y+l*.5],[x-.6+R(),y+l]],{curve:true,w:.4+R()*.5,press:[.25,.45,.4,.12].map(v=>v*(.5+.6*R()))})}P.press(L);L.n=0
  for(const[p,w,q]of[[[[-1,9],[1.2,11],[2.6,15]],.22,[.9,1,.9]],[[[5.3,1.6],[4.8,5],[4.6,14.5]],.17,[.7,1,1]],[[[6.2,2.6],[8,8],[11,9.4],[14.5,8.6]],.3,[.4,.8,.9]],[[[5.9,-.4],[8,1],[10,1.6]],.4,[.8,.9,.6]],[[[6,5.8],[6.2,9],[5.6,14]],.22,[.5,.85,.8]]])L.add(p,{curve:true,w,press:q});P.press(L)
  /* lights scraped out with the point of a knife */const m=X.tmp(W,H,'r16f',{clear:true,linear:true});L.n=0;for(let i=0;i<5;i++)L.add([[1+i*.5,1+i*.9],[2.6+i*.4,.4+i*1.1]],{w:.05,round:.3});K.ribbons(L,'line',{to:m,mm,blend:'max',pots:[{K:[1,1,1],S:[0,0,0]}]});P.lift(m,{clean:1})
  return K.end(P.see(K.paper(K.tooth(W,H,{mm,seed:52,kind:'smooth'}),{col:'#e9e2d6',felt:.02}),{film:'#5a5046',dry:'#3a322a',pressed:'#2e2721'}),{kind:'print',seed:51})}},
 block:{ppm:15.6,beside:['linocut/refs/d3-cardinaals-gouge-field-and-starved-ink.jpg',15.6,17,10],draw(K,X,W,H,mm,R){
  /* the block: a height, cut with a round gouge and a V; the ends rise out of the lino as the hand lifts */
  const z=K.height(W,H),L=new K.List(16);for(let i=0;i<13;i++){const x=.4+i*1.9+R()*.5,long=i<5;L.add([[x,-2],[x+R()*.3,long?40:14+R()*16],[x+.2,long?41:17+R()*16]],{w:.62+R()*.3,round:0,press:long?1:[1,1,.9,.5,0],shape:long?1:[1,1,.9,.6,.15],um:900})}for(const y of[6.2,10.3,30.6])L.add([[-1,y],[7,y+.1]],{w:.34,round:0,um:700});for(let i=0;i<6;i++)L.add([[12+i*3.6+R(),38],[11.6+i*3.6+R(),22-R()*6]],{w:.7+R()*.3,round:0,press:[1,1,.9,.5,0],shape:[1,1,.9,.6,.15],um:900});L.add([[29.6,-1],[28.7,14.6]],{w:.42,press:[1,1,.6,0],shape:[1,.9,.5,.2],um:600})
  K.ribbons(L,'cut',{to:z,mm,set:{form:1,chatter:.05}})
  /* the print: a thin roller lays ink on what still stands; pressed against the grain of the paper it lies thick at the edges and starves in the wide flats */
  const T=K.tooth(W,H,{mm,seed:53,kind:'wove',um:12}),d=X.distance(W,H,'smoothstep(-70.,-25.,texelFetch(z,q,0).r)',{cover:true,far:40,in:{z},linear:true}),ink=K.coat(T,'ink')
  K.pass('uniform sampler2D d,z,gA,gB;layout(location=0)out vec4 o;void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec2 p=gl_FragCoord.xy/ppm;float e=texelFetch(d,q,0).r/ppm,on=clamp(e*ppm+.5+.35*tn(p/.35,1u),0.,1.);float full=.90+.09*exp(-max(e,0.)/.35)-.05*smoothstep(.4,2.5,e)+.045*tn(p/1.7,2u)+.03*tn(p/vec2(.3,5.),3u);float t=on*share(texelFetch(gA,q,0),texelFetch(gB,q,0),clamp(full,0.,1.),.06);float crumb=step(2.35,tn(p/.33,5u))*step(e,-.1)*.8;t=max(t,crumb*step(-1.6,e)*share(texelFetch(gA,q,0),texelFetch(gB,q,0),.6,.1));o=vec4(vec3(1.33,1.29,1.16)*t,t);}',{to:ink.k,mm,in:{d,z,gA:T.a,gB:T.b}})
  return K.end(K.lay(K.paper(T,{col:'#ecd9c0',cloud:.012,felt:.012}),ink),{kind:'print',seed:53})}},
 folds:{ppm:22.6,beside:['wash/refs/08d-palma-fold.jpg',22.6,14,14],draw(K,X,W,H,mm,R){
  /* black chalk first, then a brown wash in the shape of each fold, that dries with an edge; a second one over the first where it is darkest */
  const T=K.tooth(W,H,{mm,seed:54,kind:'laid',ribs:1.05,um:15,upright:true,coarse:.7}),P=new K.Powder(W,H,T),L=new K.List(12),one=[{K:[1,1,1],S:[0,0,0]}],pot=K.pot({thick:'#c2a268',on:'#eeecdb',s:0}),folds=[[[2.6,-1],[2.8,11],[2.2,26]],[[8.2,-1],[7.6,10],[5.6,22]],[[19,-2],[13,5],[8.2,13],[6.8,20]],[[24,9],[17,12.4],[11,18],[7,25]],[[26,17],[19,19.6],[12,25]]]
  for(const[i,p]of folds.entries())for(let k=0;k<5;k++)L.add(p.map(([x,y])=>[x+.6+k*.32+R()*.3,y+R()*.8+.5]),{curve:true,w:.35+R()*.3,press:[.1,.32,.26,.1].map(v=>v*(.5+R()))});for(let i=0;i<60;i++)L.dab(R()*mm,R()*mm,{len:.6*R(),angle:R()*3,w:.12,press:.16});P.pull(L,{set:{give0:.15,give:.6,soft:.1}})
  const lay=(list,o)=>{const m=X.tmp(W,H,'r16f',{clear:true,linear:true}),A=new K.List(12);for(const[p,w,shape]of list)A.add(p,{curve:true,w,shape});K.ribbons(A,'line',{to:m,mm,blend:'max',pots:one});const c=K.coat(T,'ink');K.wash(c,m,pot,{T,rag:.09,lobe:.9,line:.24,rim:.11,cloud:.13,grain:.07,...o});return c}
  let rgb=P.see(K.paper(T,{col:'#eeecdb',cloud:.01}),{film:'#8f8a82',dry:'#5c5853',pressed:'#494540',stain:'#c5c0b4',dust:.35})
  rgb=K.lay(rgb,lay(folds.map((p,i)=>[p,[3,.42,1.15,1.35,1.5][i],[[1,1,1],[.7,1,.5],[1.1,.8,1,.4],[.4,1.1,1,.5],[1.1,1,.4]][i]]),{um:.62,seed:1}));rgb=K.lay(rgb,lay([[folds[1],.26,[.8,1,.3]],[[[14.4,3],[10.6,10],[7.4,19]],.32,[.2,1,.3]],[[[25,19.6],[18,22],[13,25.6]],.75,[1,.8,.2]]],{um:.5,seed:2}))
  return K.end(rgb,{seed:54})}},
 pastel:{ppm:16.31,beside:['pastel/refs/05a-cheek.jpg',16.31,20,12],draw(K,X,W,H,mm,R){
  /* many colours on blue paper: first rubbed in, then stroke beside stroke, each colour keeping its own */
  const T=K.tooth(W,H,{mm,seed:55,kind:'wove',um:14,coarse:.8,hair:.9}),P=new K.Powder(W,H,T,{many:true}),hues=['#d9a78a','#c98a72','#efd2b8','#a8b0a4','#b8604e','#7a5a4c'],L=new K.List(12),deep=(x,y)=>x/mm*.8+y/mm*.3
  for(let i=0;i<120;i++){const x=R()*mm,y=R()*mm,v=deep(x,y);L.add([[x-5,y+4],[x,y],[x+5,y-3]],{curve:true,w:1.9,press:.8,pot:v<.35?2:v<.7?0:v<.9?1:5})}P.pull(L,{hues,set:{dust:.5}});P.rub(null,{face:-.7,along:1.8,across:1,keep:.3,loss:.02,fill:.8});L.n=0
  for(let i=0;i<260;i++){const x=R()*mm,y=R()*mm,v=deep(x,y)+R()*.3-.15,l=2.5+R()*4,a=-.9+R()*.3;L.add([[x-Math.cos(a)*l,y-Math.sin(a)*l],[x+R()*.6,y+R()*.6],[x+Math.cos(a)*l,y+Math.sin(a)*l]],{curve:true,w:.35+R()*.4,press:[.15,.42,.36,.1].map(q=>q*(.5+.6*R())),pot:v<.3?2:v<.55?(R()<.25?4:0):v<.8?(R()<.4?3:1):R()<.4?3:5})}P.pull(L,{hues})
  return K.end(K.light(P.see(K.paper(T,{col:'#8f979a',cloud:.02}),{dust:1}),T.z,{mm,lamps:'copy'}),{kind:'pastel',seed:55})}},
 wall:{ppm:20,beside:['fresco-ancient/refs/08-layers-head-on-black.jpg',20,60,60],draw(K,X,W,H,mm,R){
  /* lime plaster, a black field, a pale lime layer, flesh on it in stiff touches; then eighteen hundred years */
  const T=K.tooth(W,H,{mm,seed:56,kind:'lime'}),c=K.coat(T),L=new K.List(12),z=K.height(T),pots=[['#b89c86',.05],['#a5816b',.05],['#c7b09b',.05],['#7e4c3c',.04]].map(([thick,s])=>K.pot({thick,s,gloss:.05})),edge=y=>mm*.62+3*Math.sin(y/6)
  for(let i=0;i<150;i++){const y=R()*(mm+4)-2,x=R()*edge(y),v=x/edge(y),l=3+R()*4,a=1.1+R()*.5;L.add([[x-Math.cos(a)*l,y-Math.sin(a)*l],[x+R(),y],[x+Math.cos(a)*l,y+Math.sin(a)*l]],{curve:true,w:.7+R()*.7,um:12+R()*18,load:14+R()*16,pot:v>.86?3:v>.6?1:R()<.35?2:0,press:[.6,.9,.5]})}K.ribbons(L,'brush',{to:c,T,pots,wet:{batches:4},set:{furrow:.6,comb:.26,ridge:.4,rim:.2,head:.3,grip:.5}})
  const on=K.share(c),lime=K.map(W,H,'uniform vec3 a,b;vec4 at(ivec2 q){vec2 p=vec2(q)/ppm;return vec4(mix(b,a,smoothstep(.1,.5,texelFetch(on,q,0).r))*(1.+.05*tn(p/.4,3u)+.05*tn(p/3.,4u)),1);}',{mm,in:{on},set:{a:SI.linear('#cfc4ae'),b:SI.linear('#26221f')}}),black=K.map(W,H,'uniform vec3 c;vec4 at(ivec2 q){vec2 p=vec2(q)/ppm;return vec4(c*(1.+.2*tn(p/1.3,5u)+.12*tn(p/.2,6u)),1);}',{mm,set:{c:SI.linear('#2b2724')}})
  const w=K.wear({layers:[{rgb:K.lay(lime,c,{height:z}),um:55},{rgb:lime,um:70},{rgb:black}],z,mm,seed:7,losses:{share:.2,deep:.4,cell:4.5,lip:6,rough:1.5},grime:{col:'#6a5a48',k:.35,mm:.5,um:10}});K.bits(w.rgb,[[90,.12,.10,'#d8cdb8',.35],[3,3,.06,'#cfc4b0',.3]],{mm,seed:4})
  return K.end(K.light(w.rgb,w.z,{mm,lamps:'gallery',f0:0,gain:0}),{seed:56})}}
}
if(require.main===module)(async()=>{const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:process.argv[i+1]},has=k=>process.argv.includes('--'+k),out=path.resolve(process.argv[2]||'kit-plates.png'),names=arg('only','')?arg('only').split(','):Object.keys(PATCHES),w=+arg('w',560),beside=arg('beside','')
 const browser=require('../lib/browser.cjs'),{ENGINE,files}=require('../lib/engine-files.cjs'),B=await browser.open({log:t=>console.log('page:',t.slice(0,1500))});try{const p=await B.page(browser.source(ENGINE,files(['support.js'])))
  const png=async f=>{const r=await p.evaluate(f.go,f.with);return r},pics=[]
  await p.evaluate(()=>{self.PNG=async c=>{const u=new Uint8Array(await(await c.convertToBlob({type:'image/png'})).arrayBuffer());let z='';for(let i=0;i<u.length;i+=8192)z+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(z)}})
  for(const n of names){const q=PATCHES[n],ppm=+arg('ppm',q.ppm),mm=w/q.ppm,W=Math.round(mm*ppm),code=q.draw.toString().replace(/^draw/,'function')
   const r=await p.evaluate(async([code,W,mm])=>{const f=eval('('+code+')'),t=performance.now();const c=SI.px.work(()=>f(SI.kit,SI.px,W,W,mm,SI.random(20261227)));const x=c.getContext('2d').getImageData(0,0,1,1),ms=performance.now()-t,e=SI.gpu.gl().getError();return{pic:await PNG(c),ms:Math.round(ms),e}},[code,W,mm]);console.log(n,r.ms+' ms (first time)',r.e?'GL error '+r.e:'');pics.push([n,r.pic,W]);if(has('each'))fs.writeFileSync(out.replace(/\.png$/,'-'+n+'.png'),Buffer.from(r.pic,'base64'))
   if(beside){const[f,s,x,y]=q.beside,d=fs.readFileSync(path.join(beside,f)).toString('base64');pics.push([path.basename(f),d,mm*s,x*s,y*s])}}
  const cols=+arg('cols',beside?4:3),sheet=await p.evaluate(async([pics,w,cols])=>{const R=Math.ceil(pics.length/cols),c=new OffscreenCanvas(cols*(w+6)-6,R*(w+24)),x=c.getContext('2d');x.fillStyle='#f4f2ee';x.fillRect(0,0,c.width,c.height);x.font='13px sans-serif';x.imageSmoothingQuality='high';for(const[i,[n,d,s,sx=0,sy=0]]of pics.entries()){const m=await createImageBitmap(await(await fetch('data:image/png;base64,'+d)).blob()),X=i%cols*(w+6),Y=Math.floor(i/cols)*(w+24);x.drawImage(m,Math.min(sx,Math.max(0,m.width-s)),Math.min(sy,Math.max(0,m.height-s)),s,s,X,Y,w,w);x.fillStyle='#222';x.fillText(n,X+4,Y+w+15)}return PNG(c)},[pics,w,cols])
  fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,Buffer.from(sheet,'base64'));console.log('wrote',out)}finally{await B.close()}})().catch(e=>{console.error(e.message.slice(0,4000));process.exit(1)})
