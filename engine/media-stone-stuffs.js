/* WHAT ELSE A SITTER IS CUT IN OR CAST FROM: hard dark stones, jade, ivory, wood, fired clay, plaster, and metal.   (owner: media-stone-sitter.js, which hands over the finished form; any load order)
   A stuff is a colour, a skin and a light, never another person: the form is the same as in marble. Marble and alabaster have their own photographer (media-stone-crystal.js), limestone, sandstone and all that is dull or grainy theirs (media-stone-grain.js), and wood is a dull stuff with rings in it.
   Metal is told by what it mirrors, so it has a photographer here: a broad lamp behind cloth, a pale card on the other side, a strip of ceiling, and dark between them.
     SI.stuffs.of(name, spec, r) -> {by: 'grain' | 'crystal' | 'smith', stone, tone}, or null for marble, alabaster and sandstone, which have their recipes there
     SI.stuffs.photo(by, {H, Z, ...}) -> canvas            the words are those of SI.crystal.photo */
{
const {clamp,mix,linear,random}=SI,hyp=Math.hypot,pick=(r,L)=>L[Math.min(L.length-1,r()*L.length|0)]
/* terms of SI.grain.STONES */
const DULL={
 basalt:{cols:['#5b5a55','#625f58','#555651'],tone:[40,47],pit:[.16,.55,1.15,.55],un:.7,wavy:.2,sugar:1.3,salt:[3.2,.018],hue:[.010,.008],tool:[.02,.10,.0,.03],free:[1.0,.9,1.0,1.3],film:.30,iron:.35,specks:.16,step:.9,gloss:[.40,.52,.72],rub:.40,crest:7,grit:.30,grain:1.4},
 granite:{cols:['#97877e','#8e8580','#9d8a80'],tone:[54,61],pit:[.08,.20,.9,.5],un:.6,wavy:.2,sugar:1.4,salt:[8.5,.050],hue:[.030,.030],tool:[.0,.05,.0,.02],free:[2.2,2.0,1.6,1.3],film:.25,iron:.3,specks:.35,step:1.2,gloss:[.33,.46,.66],rub:.55,crest:3,grit:1.05,grain:10,fleck:7,flash:.20},
 schist:{cols:['#6b7172','#727675','#656c70'],tone:[46,53],pit:[.06,.12,.7,.5],un:.45,wavy:.2,sugar:.9,salt:[2.4,.018],hue:[.010,.008],tool:[.02,.08,.0,.03],free:[.9,.9,1.2,2.2],film:.35,iron:.35,specks:.12,step:.8,gloss:[.42,.50,.62],rub:.45,crest:6,grit:.34,grain:1.6,flash:.16,vein:.25},
 slate:{cols:['#565c61','#5d6165','#50565c'],tone:[41,47],pit:[.03,.06,.6,.4],un:.3,wavy:.12,sugar:.6,salt:[1.5,.012],hue:[.006,.006],tool:[.03,.05,.0,.04],free:[.6,.6,.8,1.4],film:.25,iron:.2,specks:.05,step:.7,lines:.5,gloss:[.48,.55,.62],rub:.35,crest:8},
 wood:{cols:['#8d6a48','#7f5c3d','#96734f','#745239'],tone:[50,59],pit:[.05,.05,.7,.5],un:.35,wavy:.35,sugar:.2,salt:[1.2,.014],hue:[.012,.012],tool:[.018,0,0,.05],free:[.4,.6,.9,1.8],film:.42,iron:0,specks:0,step:1.0,gloss:[.46,.54,.66],rub:.30,crest:5,wood:1},
 red_sandstone:{cols:['#a4684f','#9c6049','#ad7156'],tone:[52,58],pit:[.09,.20,.80,.50],un:.8,wavy:.4,salt:[2.4,.030],hue:[.012,.012],tool:[.02,.10,.0,.04],free:[1.2,1.0,1.0,1.4],film:.45,iron:.2,specks:.05,step:.9,gloss:[.58,.66,.78],rub:.50,crest:5,grit:.38,grain:2.4,fleck:1.6,flash:.30},
 limestone:{cols:['#cdbb9c','#c8b797','#d2c2a4','#c4b498'],tone:[66,71],pit:[.12,.60,.62,.45],un:.65,wavy:.4,sugar:1.1,salt:[2.4,.024],hue:[.012,.010],lost:1.75,tool:[.045,.10,.0,.05],free:[.7,.7,.9,1.3],film:.45,iron:.3,specks:.08,step:.9,gloss:[.70,.77,.85],rub:.45,crest:5.5},
 stucco:{cols:['#e0cfb6','#ddc9ae','#e3d5bf'],tone:[74,80],pit:[.09,.60,.62,.40],un:.5,wavy:.30,sugar:.9,salt:[1.8,.030],hue:[.018,.014],tool:[.030,0,0,.03],free:[.55,.55,.7,1.1],film:.45,iron:.15,specks:.05,step:.9,gloss:[.68,.78,.86],rub:.45,crest:4},
 /* fired clay is busiest at the size of its grains, and calm above; in Ife a flake of mica flashes; after 1450 it is washed fine */
 terracotta:{cols:['#bd8659','#c08d63','#b67c55','#c79a72'],tone:[58,66],pit:[.12,.65,.85,.40],un:.52,wavy:.12,sugar:.65,salt:[1.8,.040],hue:[.018,.018],tool:[.014,0,0,.02],free:[.5,.45,.6,1.4],film:.40,iron:.65,specks:.80,step:1.0,lines:.22,gloss:[.66,.72,.85],rub:.25,crest:4,grit:.30,grain:1.3,fleck:1.4,flash:.03},
 ife:{cols:['#cd9b6e','#c89466','#c18f69','#d2a378'],tone:[66,71],pit:[.17,.95,1.0,.40],un:.62,wavy:.12,sugar:.95,salt:[2.7,.050],hue:[.020,.022],tool:[.018,0,0,.02],free:[.5,.45,.6,1.3],film:.30,iron:.8,specks:.95,step:.9,gloss:[.62,.68,.85],rub:.25,crest:3.5,grit:.34,grain:1.5,fleck:1.2,flash:.12},
 fine:{cols:['#cf9f78','#d2a884','#c79672'],tone:[66,72],pit:[.03,.10,.60,.35],un:.3,wavy:.10,sugar:.6,salt:[2.0,.030],hue:[.012,.012],tool:[.022,0,0,.03],free:[.4,.4,.5,1.0],film:.30,iron:.2,specks:.08,step:1.0,gloss:[.62,.70,.85],rub:.22,crest:3,grit:.24,grain:1.3,fleck:.6,flash:0}}
/* terms of the stones of media-stone-piece.js */
const CLEAR={
 jade:{cols:['#b1b29c','#a6ac96','#b3b69f','#9aa592','#a9ad8f','#93a68b','#8a9d83'],tone:[68,75],s:{tool:.22,stain:[.42,.30,.19,.80],fibre:.12,rind:.5,edge:.12,dust:'#6b4a2c',glow:'jade',rub:.30,film:[[.80,.66,.42],.16],iron:.30,dirt:1,fine:0,cryst:0,clear:0,glint:0,gloss:[.27,.31,.35],deep:.42,wild:1.1,cloud:.85,warm:[.0,.02,-.05]}},
 ivory:{cols:['#e9dabf','#e4d2b3','#ede1cb'],tone:[76,82],s:{glow:'ivory',tool:.35,stain:[.42,.34,.26,.80],crest:.25,edge:.3,rub:.16,film:[[.80,.62,.36],.18],iron:0,dirt:.95,fine:.02,cryst:0,clear:0,glint:0,gloss:[.33,.39,.43],deep:.30,wild:1.1,dust:'#5c3c22'}}}
/* how large such pieces are, mm of the piece for a dm of the sitter: jade and ivory are held in the hand, and light goes as far into a small thing as into a large one */
const SIZES={jade:[18,27],ivory:[17,25]}
/* bare: how much of the surface is naked metal even where nobody touched it; green: what water left */
const METAL={
 bronze:{M:[.80,.56,.34],lac:['#3d2718','#33241a','#453019'],bare:.22,green:.35,ro:.34},
 brass:{M:[.86,.66,.36],lac:['#6b4e26','#5c4524'],bare:.50,green:.16,ro:.32},
 gold:{M:[1.0,.76,.33],lac:['#8a5a20'],bare:.96,green:0,ro:.30,file:.45,dirt:'#3f2410'}}
const SAME={oak:'wood',lime:'wood',limewood:'wood',cedar:'wood',copper:'bronze',diorite:'basalt',lava:'basalt',tuff:'basalt',steatite:'schist',nephrite:'jade',greenstone:'jade',clay:'terracotta',plaster:'stucco'}
function of(id,spec,r){id=SAME[id]||id;if(id==='terracotta')id=SI.stoneWays.way(spec).id==='ife'?'ife':(spec.year??1500)>1450?'fine':id;const col=spec.medium?.col,q=DULL[id]||CLEAR[id];if(q){const{cols,tone,s,...k}=q;return{by:s?'crystal':'grain',stone:{...(s||k),col:col||pick(r,cols),dyes:[]},tone:mix(...tone,r())}}const m=METAL[id];return m?{by:'smith',stone:{...m,lac:col||pick(r,m.lac)},tone:0}:null}
// ---------------------------------------------------------------- metal
/* what file, scraper and wax left: nearly nothing, a slow waviness, a pore of the casting here and there */
const FILED=HEAD=>HEAD+`uniform float mm,dm,file;uniform int sd;vec4 at(ivec2 q){float h=F(H,q).r;if(h<-8.)return vec4(h);vec4 z=F(Z,q),a=F(nA,q),b=F(nB,q);int k=int(z.r+.05);float m=.018*b.r+.008*a.a+.005*a.b;if(k==4||k==6)m+=.018*a.g+.03*b.g;m-=.16*smoothstep(2.35,3.0,a.b+.5*a.g)*(k==1?.5:1.);
 /* the chaser went over cloth and ground with small strokes */if(k==4||k==6){vec2 g=vec2(q)/(vec2(1.1,3.4)*mm);ivec2 c=ivec2(floor(g));vec4 r=r4(c,sd);vec2 o=fract(g)-.5-(r.xy-.5)*.4;m-=file*.055*r.z*exp(-dot(o*vec2(5.,2.4),o*vec2(5.,2.4)));}return vec4(h+m/dm+z.a*.10*a.a/dm);}`
const SMITH=(HEAD,ENV)=>HEAD+ENV+`uniform vec3 M0,LAC,DIRT;uniform float u,mm,dm,exp_,key,bare,green,ro0;uniform vec4 lean;uniform bool hid;
float mirror(vec3 d,float r,float open_,float lit){float e=.05+.50*r,k=dot(d,l);vec2 s=normalize(l.xy);float q=-dot(d.xy,s),v=.050+.07*max(0.,d.z);v+=3.1/(1.+3.0*r)*smoothstep(.88-e,.90+e*.5,k)*lit;v+=(1.05*smoothstep(.60-e,.74+e,q)*smoothstep(1.,.45,abs(dot(d.xy,vec2(-s.y,s.x)))+.0)+.62*smoothstep(.52-e,.96,-d.y)+.26*smoothstep(.5-e,1.,d.y))*open_;return v;}
vec4 at(ivec2 q){float h=F(H,q).r;if(h<-8.)return vec4(0);vec4 z=F(Z,q),L=F(lamp,q),a=F(nA,q),b=F(nB,q);vec2 P=(vec2(q)+.5)/vec2(textureSize(H,0));vec4 rm=textureLod(room,P,0.);float ao=rm.g;vec2 mn=textureLod(M,P,0.).rg;float ht=(h-mn.x/max(.02,mn.y))*dm;int k=int(z.r+.05);vec3 n=vec3(L.ba,sqrt(max(0.,1.-dot(L.ba,L.ba))));vec2 pp=(vec2(q)-lean.zw)/u;
 float up=smoothstep(.05,1.5,ht),hol=smoothstep(.75,.25,ao),foot=smoothstep(0.,-1.4,ht);
 /* the brown skin is thick in the hollows and gone where hands and cloths came; in long clouds more or less of it */float met=clamp(bare+.55*up-.45*hol-.25*foot+.07*b.b+.05*b.a+.04*a.a+(k==1?.10:0.),0.,1.);vec3 lac=LAC*exp(vec3(.07,.0,-.07)*b.b+.09*b.a+.07*b.g+.05*a.g);
 float gr=green*smoothstep(.75,1.8,.9*hol+.8*foot+.55*b.b+.45*b.a+.25*a.b+z.g*.5);lac=mix(lac,vec3(.115,.170,.130)*(1.+.25*a.g+.2*b.r),clamp(gr,0.,.8));met*=1.-clamp(gr*1.4,0.,1.);
 float dirt=clamp(1.2*smoothstep(.45,.12,ao)+.35*z.g*hol,0.,.9);lac=mix(lac,DIRT,dirt);met*=1.-dirt*.8;float ro=clamp(ro0+.10*(1.-met)+.06*b.r+.05*a.g+.35*gr+.35*dirt+.25*z.a+(k==4||k==6?.05:0.),.12,.95);
 vec3 rf=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.);float cz=1.-n.z,f5=cz*cz*cz*cz*cz;vec3 F0=mix(vec3(.045),M0,met),Fr=F0+(max(vec3(1.-ro),F0)-F0)*f5;float mi=mirror(normalize(rf+n*ro*.55),ro,mix(ao*ao,1.,.25*ao),L.g);
 vec3 E=vec3(L.r*key+rm.r),v=lac*E*(1.-met*.85)*.9+M0*met*E*.13+Fr*mi*mix(.72,1.,ao);
 if(hid)v*=1.-F(veil,q/2).r;return vec4(v*exp_,1);}`
function smith(o){const X=SI.px,{HEAD,RUB,ENV,ROOM,LAMP,CAMERA,CRISP}=SI.crystal.glsl,{Z,W,Hh,w,h,ss,mm,dm,seed}=o,S=o.stone,u=mm*dm,r=random(seed^0x57A1),f=(s,...L)=>X.field(W,Hh,L.map((c,k)=>[Math.max(1,c*mm),Math.max(1,c*mm),(seed^s)+k*77>>>0,1,k]),{fmt:'rgba16f'}),nA=f(71,.3,.7,1.4,3.2),nB=f(131,7,15,30,64),r32={fmt:'r32f'},L=SI.lightOf(o.spec),KL=L.key,ll=hyp(KL[0],KL[1])||1,l=SI.unit([KL[0]/ll*.80,-KL[1]/ll*.80,clamp(KL[2],.55,1.2)*(o.rake??1)]);
 /* the wax was soft: every edge of a lock or a fold a little rounder than in stone */const rub=.55*mm,pass=(H,d)=>X.map(W,Hh,RUB,{in:{H,Z},set:{d,s:rub,s4:rub*.9,R:Math.min(9,Math.ceil(rub*2.2))},...r32}),H1=pass(o.H,[1,0]),H0=pass(H1,[0,1]);X.give(H1);
 const m0_=X.map(Math.ceil(W/4),Math.ceil(Hh/4),'vec4 at(ivec2 q){float a=0.,b=0.;for(int j=0;j<4;j+=2)for(int i=0;i<4;i+=2){float h=texelFetch(H,min(q*4+ivec2(i,j),textureSize(H,0)-1),0).r;if(h>-8.){a+=h;b+=1.;}}return vec4(a,b,0,0)*.25;}',{in:{H:H0},fmt:'rg16f',linear:true}),M=X.blur(m0_,Math.max(1,2.6*mm/4),{linear:true});
 const H=X.map(W,Hh,FILED(HEAD),{in:{H:H0,Z,nA,nB},set:{mm,dm,file:S.file??1,sd:seed&0xffff},...r32}),hm=X.map(W,Hh,'vec4 at(ivec2 q){return vec4(max(-1.5,texelFetch(H,q,0).r));}',{in:{H},to:X.tmp(W,Hh,'r16f',{linear:true,mips:true})}),top=o.top??1.4,fill=clamp(Math.pow((L.fill??.34)/.34,.75),.4,1.4),key=1.2,soft=clamp((L.size??.4)*.40,.12,.34);
 const room=X.map(W>>1,Hh>>1,ROOM,{in:{H,hm},set:{l,u,mm,top,fill},linear:true}),lamp=X.map(W,Hh,LAMP,{in:{H,hm},set:{l,u,mm,top,wide_:soft,fill}});
 const col=X.map(W,Hh,SMITH(HEAD,ENV),{in:{H,Z,lamp,room,nA,nB,M,veil:o.veil||room},set:{hid:!!o.veil,M0:S.M,LAC:linear(S.lac),DIRT:linear(S.dirt||'#17120d'),u,mm,dm,exp_:.80,key,l,fill,bare:S.bare,green:S.green,ro0:S.ro,lean:[0,0,o.mid[0],o.mid[1]]}});
 const near=!!o.near,tab=!!(o.table&&o.table[1]>0),d=o.shadow||[0,0];let m0=col,m1=col,m2=col;if(near||tab){const a=X.map(Math.ceil(W/4),Math.ceil(Hh/4),'vec4 at(ivec2 q){return vec4(texelFetch(t,min(q*4+2,textureSize(t,0)-1),0).a);}',{in:{t:col},fmt:'r16f',linear:true});m0=X.blur(a,3*mm/4,{linear:true});m1=X.blur(a,9*mm/4,{linear:true});m2=X.blur(a,26*mm/4,{linear:true})}
 const out=X.map(w,h,CAMERA,{in:{t:col,m0,m1,m2},set:{ss,hh:h,ww:w,contrast:1.06,paper:[o.paper[0],o.paper[1],o.paper[2]??0,(seed%628)/100],pin:o.pin||[0,0,0,0],table:o.table||[0,0,0,0],fall:near?[l[0]*d[0],l[1]*d[0],0]:[-l[0],0,0],px:mm/ss,near_:near,sd:seed&0xffff}}),crisp=X.map(w,h,CRISP,{in:{t:out},set:{k:o.crisp??.6}});void r
 return X.scan(crisp,{kind:'modern',seed,noise:1.1,soft:.02})}
SI.stuffs={of,sizes:SIZES,photo:(by,o)=>by==='smith'?smith(o):(by==='crystal'?SI.crystal:SI.grain).photo(o),names:[...Object.keys(DULL),...Object.keys(CLEAR),...Object.keys(METAL),'terracotta']}
}
