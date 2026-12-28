/* STONE, METAL AND CLAY IN THE PHOTOGRAPHER'S LIGHT.   (owner: media-stone.js, which hands over the finished heights; any load order)
   Everything here happens on the graphics card, in seven passes over the sheet of heights (dm above the ground, u px to a dm). Lengths marked R go with the size of the head, so that a small and a large picture show one stone.
     1 tools    what the chisel left: claw, point, rasp, pick, gouge, thumb; strokes that follow the outline of the figure; the facets of a break
     2 years    whatever stands out has lost its edge, here more, there less; hollows stay as sharp as they were cut; splinters along the ridges; then the skin of the material: grains, pits, casting skin
     3 room     light of the room from eight sides and three heights, each only as far as nothing stands before it (rgb), and how open a place lies (a)
     4 stuff    colour, roughness and metal of every place: the stone itself, films of lime and iron, dirt that stayed where no hand and no rain came, rubbed heights, fresh breaks, slip and paint; on metal brown lacquer, green in
                the hollows and bare metal where it is touched
     5 lamp     a broad lamp from the side: five directions across it, each walked over the heights, so that shadows are sharp at the foot and soft further off; shine by GGX with the roughness of the place
     6 passing  light thrown back by the stone beside it, and light that goes into marble and comes out next to where it fell, red furthest
     7 camera   exposure, paper with the shadow of the piece, a lens that is not perfect, the curve and the grain of a good photograph
   What was measured on real ones: the colour of a flat place moves by 1.5 to 5 in L at every size from a pixel to a hand, by .2 to .5 in a and by .3 to 1 in b (docs/compared/stone.md). In ours red had stood still at every size: this, more than
   the light, was why they looked like plastic. a and b are met now; L comes to two thirds of it, more looked dirty. */
{
const {clamp,mix,smooth,linear,random}=SI,hyp=Math.hypot
/* Stuff by stone. vary: how much lightness moves, fine, middling, broad; hue: red and yellow; film, crust, iron: colours of what years lay over it, and how much; dirt: how dark hollows go; speck: dark and pale grains;
   rough: rubbed, as cut, dirty; f0; deep: how far light travels inside (heads); grain: [1 px, 2 px, 5 px, lumps] in slopes; pit: [how many, how large]; bed: layers in the block; file: strokes of the file on the figure; chip. */
const LOOK={
 limestone:{vary:[.8,1,1],hue:[1,1],film:['#a88457',.55],crust:['#e4dccb',.34],iron:[[1.05,.86,.62],.22],dirt:.62,speck:[.5,.35],rough:[.52,.72,.9],f0:.040,deep:.004,grain:[.050,.055,.050,.05],pit:[1,1],file:.5,chip:1},
 sandstone:{vary:[1.2,1,1],hue:[1.3,1.2],film:['#8c6a48',.50],crust:['#b9ad98',.22],iron:[[1.05,.86,.62],.30],dirt:.60,speck:[1,.8],rough:[.55,.80,.92],f0:.040,deep:0,grain:[.10,.080,.050,.05],pit:[.6,.8],bed:1,file:.3,chip:1.1},
 red_sandstone:{vary:[1.2,1,1],hue:[1.4,1.2],film:['#6f4635',.42],crust:['#c4a48c',.22],iron:[[1.05,.86,.62],.30],dirt:.60,speck:[.9,1],rough:[.55,.80,.92],f0:.040,deep:0,grain:[.10,.080,.050,.05],pit:[.5,.8],bed:1.1,file:.3,chip:1.1},
 marble:{vary:[.55,.8,1.1],hue:[.6,.6],film:['#b08c58',.62],crust:['#efeae0',.36],iron:[[1.05,.86,.62],.34],dirt:.74,speck:[.25,.25],rough:[.34,.55,.85],f0:.047,deep:.009,grain:[.040,.032,.026,.035],pit:[.35,.8],vein:.5,file:.75,chip:.7,root:1},
 alabaster:{vary:[.5,.8,1.2],hue:[1.2,1.1],film:['#8f6f4c',.48],crust:['#e6dccb',.30],iron:[[1.05,.86,.62],.30],dirt:.66,speck:[.35,.3],rough:[.38,.55,.85],f0:.045,deep:.012,grain:[.034,.034,.030,.03],pit:[.5,.7],vein:.35,file:.6,chip:.8},
 basalt:{vary:[1,.8,.7],hue:[.6,.6],film:['#6a5c4a',.40],crust:['#8f8c82',.22],iron:[[1.05,.86,.62],.18],dirt:.50,speck:[.8,.9],rough:[.40,.66,.88],f0:.045,deep:0,grain:[.075,.075,.055,.05],pit:[4,1.1],file:0,chip:.6},
 schist:{vary:[.9,.8,.8],hue:[.6,.8],film:['#6d5b43',.42],crust:['#a4a296',.20],iron:[[1.05,.86,.62],.26],dirt:.52,speck:[.6,1.1],rough:[.36,.58,.86],f0:.050,deep:0,grain:[.050,.050,.034,.03],pit:[.25,.7],bed:.5,file:.5,chip:.8},
 granite:{vary:[1,.7,.5],hue:[1,.8],film:['#6b5847',.30],crust:['#a69d92',.18],iron:[[1.05,.86,.62],.16],dirt:.50,speck:[1,1],rough:[.34,.62,.88],f0:.045,deep:0,grain:[.070,.090,.080,.05],pit:[.5,.9],file:0,chip:.5},
 terracotta:{vary:[.9,.9,1],hue:[1.7,1.3],film:['#8a6248',.40],crust:['#d9c7ab',.40],iron:[[1.05,.86,.62],.34],dirt:.58,speck:[.7,.9],rough:[.50,.74,.92],f0:.040,deep:0,grain:[.055,.055,.045,.07],pit:[1.1,.8],file:.35,chip:.8},
 stucco:{vary:[.7,.9,1],hue:[1,1.1],film:['#a5865c',.48],crust:['#efe9dc',.30],iron:[[1.05,.86,.62],.20],dirt:.58,speck:[.5,.5],rough:[.62,.80,.92],f0:.040,deep:.002,grain:[.050,.050,.045,.08],pit:[1,.8],file:.3,chip:1},
 wood:{vary:[.6,.8,.8],hue:[1.3,1.3],film:['#3a281b',.40],crust:['#a48a68',.12],iron:[[1.05,.86,.62],.2],dirt:.66,speck:[.2,.1],rough:[.34,.56,.85],f0:.045,deep:0,grain:[.020,.020,.020,.03],pit:[.10,.6],file:.3,chip:.4},
 jade:{vary:[.3,.6,.9],hue:[1,1],film:['#6b7a58',.20],crust:['#e2e4d2',.24],iron:[[1.05,.86,.62],.24],dirt:.50,speck:[.3,.3],rough:[.16,.26,.7],f0:.060,deep:.022,grain:[.008,.010,.012,.02],pit:[.05,.5],file:.1,chip:.3},
 bronze:{vary:[.8,1,1],hue:[1.4,1.2],film:['#6a4a32',.42],crust:['#7d6a52',.20],iron:[[1.05,.86,.62],.34],dirt:.60,speck:[.5,.3],rough:[.30,.44,.84],f0:.050,deep:0,grain:[.030,.034,.040,.04],pit:[.8,.7],file:.2,chip:0,metal:[.74,.55,.33]},
 gold:{vary:[.4,.5,.6],hue:[.8,.8],film:['#6a3f1a',.24],crust:['#8a6a3a',.05],iron:[[1.05,.86,.62],.18],dirt:.66,speck:[.2,.1],rough:[.24,.34,.8],f0:.050,deep:0,grain:[.012,.014,.016,.03],pit:[.2,.5],file:.1,chip:0,metal:[1.0,.76,.33],bare:1}}
const HEAD=`
#define F(s,q) texelFetch(s,q,0)
const float PI=3.14159265;
ivec2 far_(sampler2D s,ivec2 q){return clamp(q,ivec2(0),textureSize(s,0)-1);}
int what(vec4 k){return int(k.r*255.+.5)&7;}
vec4 rnd4(ivec2 c,int s){uvec2 v=uvec2(c+4096)*uvec2(1664525u,22695477u)+uvec2(s,s*7+13);v.x+=v.y*1103515245u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1103515245u;v.y+=v.x*1664525u;v^=v>>16u;return vec4(v.x&65535u,v.x>>16u,v.y&65535u,v.y>>16u)/65535.;}
float bump(float x,float s){return exp(-x*x/(s*s));}
`
// ================================================================ 1 tools
const TOOLS=HEAD+`uniform float K,u,deep,file,hair;uniform int mark,sd;uniform bool sunk;
/* along the locks: which way they run comes from the forms round about, twice the angle so that up and down are one */
vec2 lay(vec2 v){float l=length(v);if(l<1e-5)return vec2(0,1);v/=l;return vec2(sqrt(max(0.,.5+.5*v.x)),(v.y>=0.?1.:-1.)*sqrt(max(0.,.5-.5*v.x)));}
float scar(vec2 p){ivec2 b=ivec2(floor(p));float m=9.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ivec2 c=b+ivec2(i,j);vec4 r=rnd4(c,sd);vec2 o=p-vec2(c)-r.xy;m=min(m,.95*dot(o,o)+dot(o,r.zw-.5)*1.5);}return m;}
/* short strokes laid side by side, each a little aslant, deep where the tool went in and lifted at its end. cell: length and width of a stroke; teeth 0: a flat edge */
float strokes(vec2 p,float a,vec2 cell,float teeth,int s){float c=cos(a),n=sin(a);vec2 r=vec2(p.x*c+p.y*n,p.y*c-p.x*n);float v=0.;int J=int(floor(r.y/cell.y));for(int j=J-1;j<=J+1;j++){float o=rnd4(ivec2(j,7),s).x*cell.x;int I=int(floor((r.x+o)/cell.x));for(int i=I-1;i<=I+1;i++){vec4 z=rnd4(ivec2(i,j),s);vec2 d=vec2(r.x+o-(float(i)+.5+(z.x-.5)*.5)*cell.x,r.y-(float(j)+.5+(z.y-.5)*.5)*cell.y);d.y-=d.x*(z.z-.5)*.34;float t=d.x/cell.x+.5,e=abs(d.y)/(cell.y*.62);if(t<-.12||t>1.12||e>1.)continue;float k=smoothstep(-.12,.10,t)*(1.-smoothstep(.45,1.12,t))*(1.-smoothstep(.72,1.,e))*(.35+.65*z.w);v=max(v,k*(teeth>0.?pow(.5+.5*cos(d.y/cell.y*teeth*2.*PI+z.x*6.),1.4):1.-e*e*.5));}}return v;}
vec4 at(ivec2 q){float h=F(H,q).r,rough=F(P2,q).g;vec4 k=F(Z,q),a4=F(nA,q),b4=F(nB,q);vec2 p=vec2(q);
 if(rough>.02){vec2 z=p/u,r=vec2(z.x*.8+z.y*.6,z.y*.8-z.x*.6)+a4.ba*.012;h+=rough*((scar(r/.30)-.12)*.13+(scar(r.yx/.095+31.)-.12)*.048+a4.b*.006+a4.g*.0035);if(rough>.6)return vec4(h);}
 int z=what(k);bool on=k.g>.5,skin=z==1||z==2;if(on&&z==3&&hair>0.){/* hair by hair: a small flat chisel, drawn along the lock */vec4 w=F(way_,q);vec2 d0=lay(w.rg);float s=F(nA,q).g,t=1.;for(int g=-1;g<2;g+=2){vec2 x=p,d=d0*float(g);for(int i=0;i<11;i++){x+=d*1.15*K;ivec2 e=far_(nA,ivec2(x+.5));if(what(F(Z,e))!=3)break;vec2 n=lay(F(way_,e).rg);d=dot(n,d)<0.?-n:n;float f=1.-float(i)*.065;s+=f*F(nA,e).g;t+=f;}}s/=sqrt(t)*1.5;return vec4(h+hair*.0052*(min(s,.35)-.12)*smoothstep(.05,.4,w.b));}
 if(mark==0&&file<=0.)return vec4(h);
 /* along the figure the tools went with its outline, over it with the form */vec2 g=vec2(F(hw,far_(hw,q+ivec2(3,0))).r-F(hw,far_(hw,q-ivec2(3,0))).r,F(hw,far_(hw,q+ivec2(0,3))).r-F(hw,far_(hw,q-ivec2(0,3))).r)*u/6.;float gl=length(g);vec2 d=vec2(-g.y,g.x)/max(gl,1e-4);float along=0.,w=0.;if(gl>.03){vec2 x=p,y=p,dx=d,dy=-d;for(int i=0;i<6;i++){float f=1.-float(i)*.13;x+=dx*2.6*K;y+=dy*2.6*K;along+=f*(F(nA,far_(nA,ivec2(x))).g+F(nA,far_(nA,ivec2(y))).g);w+=2.*f;}along/=w*.42;}
 float near_=smoothstep(.10,.55,gl);if(on)return vec4(h-(skin?.35:1.)*file*.0022*(1.-smoothstep(.9,2.4,gl))*smoothstep(.03,.16,gl)*max(0.,along));
 if(mark==0)return vec4(h+b4.r*.003);
 float m=k.b>.5?1.:.40,s=smoothstep(-1.4,1.0,b4.b+.4*b4.g),v=0.,A=.62+.25*b4.a;
 if(mark==1)v=mix(strokes(p/K,A,vec2(58,20),4.,sd),strokes(p/K,A+1.25,vec2(52,18),4.,sd+3),smoothstep(-.12,.12,b4.g+.3*b4.r));
 else if(mark==2)v=.42*(strokes(p/K,A,vec2(74,15),5.,sd)+.8*strokes(p/K,A+.9,vec2(60,13),5.,sd+5));
 else if(mark==3)v=1.2*strokes(p/K,A,vec2(26,12),0.,sd)+.5*strokes(p/K,A+.5,vec2(18,9),0.,sd+9);
 else if(mark==4){v=strokes(p/K,A,vec2(9,9),0.,sd)*.9+strokes(p/K,A+1.,vec2(14,13),0.,sd+9)*.7;}
 else if(mark==5)v=1.1*strokes(p/K,1.50+.16*b4.b,vec2(120,26),0.,sd);
 else v=-.6*b4.r-.25*F(nC,q).r;
 return vec4(h-deep*m*(sunk?.4:1.)*(v*(.35+.65*s)*(1.-.75*near_)+near_*.30*max(-.6,along)));}`
// ================================================================ 2 years
const YEARS=HEAD+`uniform float K,u,worn_,chip,mm,gnaw;uniform vec4 grain,pit;uniform int sd;uniform bool metal;
float pits(vec2 p,float c,float n,int s){ivec2 b=ivec2(floor(p/c));float v=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ivec2 z=b+ivec2(i,j);vec4 r=rnd4(z,s);if(r.z>n)continue;vec2 o=p-(vec2(z)+.2+.6*r.xy)*c;float a=r.w*6.28,e=.65+.7*fract(r.w*7.3),x=(o.x*cos(a)+o.y*sin(a))*e,y=(o.y*cos(a)-o.x*sin(a))/e,q=length(vec2(x,y))/(c*(.10+.26*fract(r.z*917.)));v=max(v,(1.-smoothstep(.55,1.15,q))*(.5+.5*r.w));}return v;}
layout(location=1)out vec4 o1;
vec4 at(ivec2 q){float h=F(H,q).r;vec4 k=F(Z,q),a=F(nA,q),b=F(nB,q),c=F(nC,q);int z=what(k);bool on=k.g>.5,skin=z==1||z==2;float raw=F(P2,q).g,cov=F(P2,q).r;if(cov<=.002){o1=vec4(0);return vec4(h);}
 /* a step within one pixel is laid over three */float s=0.,g=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){float v=F(H,far_(H,q+ivec2(i,j))).r;s+=v*float((2-abs(i))*(2-abs(j)));g=max(g,abs(v-h));}h=mix(h,s/16.,clamp(g*u/7.-.25,.0,.85));
 float h1=F(ha,q).r,h2=F(hb,q).r,h3=F(hc,q).r,c1=(h-h1)*u/K,c2=(h-h2)*u/K;/* px at head size 440 */
 float place=smoothstep(-1.2,1.3,b.g*.7+b.r*.5+c.b*.4),e=clamp(c1*.55,0.,1.)*worn_*(.25+.95*place)*(skin?.75:1.);h=mix(h,min(h,h1+(h-h1)*.25),min(.92,e));
 float fresh=raw;if(chip>0.){float r=max(abs(a.a*.6+b.r*.55+a.b*.30),0.),t=smoothstep(1.95-.75*chip*worn_,2.95-.75*chip*worn_,(b.g*.55+b.r*.75+a.a*.55+a.b*.32)+clamp(c2*.10,0.,1.1))*smoothstep(.5,2.2,c2)*(skin?.28:1.);h-=t*(.018+.034*clamp(c2/9.,0.,1.)+.006*(a.b+a.g*.6+a.a*.6));fresh=max(fresh,smoothstep(.15,.6,t)*.8);}
 float hi=clamp(c2*.22,0.,1.),lo=clamp(-c1*.6,0.,1.),m=(1.-.55*hi*worn_)*(1.+1.2*raw)*(skin?.80:1.),bad=smoothstep(-.2,1.7,b.b*.7+c.b*.45+b.r*.35+.25*a.a+gnaw-1.)*gnaw;/* gnawed by roots and acid rain, here and there: the polish is gone and it stands in grains */m*=1.+1.5*bad;h-=bad*(.0045*smoothstep(-.3,1.6,a.b+.6*a.g)+.0035*smoothstep(.2,1.5,a.a+.5*b.r))*(metal?.4:1.);
 h+=(a.r*grain.x*1.05+a.g*grain.y*1.75+a.b*grain.z*2.9+a.a*.35*grain.z*4.)*m*K/u*.9+b.r*grain.w*.045*(on?.6:1.)*.35;
 if(pit.x>0.){vec2 p=vec2(q)/K;float n=pit.x*(skin?.30:1.)*(.35+1.3*smoothstep(-.6,1.6,b.b+.6*c.g));float v=pits(p,7.,.030*n,sd)*.55+pits(p+3.3,17.,.030*n*pit.y,sd+7)*.9+pits(p,43.,(skin?.0:.035)*n*pit.y,sd+17)*1.5;h-=v*(metal?.0045:.0085)*pit.y;lo=max(lo,min(1.,v));}
 o1=vec4(hi,lo,fresh,c2);return vec4(h);}`
// ================================================================ 3 room
/* What stands round the piece in the studio: a wide soft light above, a white card opposite the lamp, the pale floor, the dark of the room. x to the right, y down, z to the camera. */
const envJS=(d,l)=>{const s=(a,b,x)=>smooth(a,b,x),up=-d[1],q=-(d[0]*l[0]+d[1]*l[1])/Math.max(.01,hyp(l[0],l[1])),k=Math.max(0,d[0]*l[0]+d[1]*l[1]+d[2]*l[2]);return .055+.40*s(-.1,.95,up)+.17*s(.15,.9,q)+.05*s(.1,.9,-up)+.10*d[2]+.34*k**4}
const ENV=`uniform vec3 l;vec3 env(vec3 d){float up=-d.y,q=-dot(d.xy,l.xy)/max(.01,length(l.xy)),k=max(0.,dot(d,l));return vec3(.97,1.,1.05)*(.055+.40*smoothstep(-.1,.95,up)+.05*smoothstep(.1,.9,-up)+.10*d.z)+vec3(1.0,.99,.97)*.17*smoothstep(.15,.9,q)+vec3(1.05,1.,.93)*.34*k*k*k*k;}
`
const ROOM=HEAD+ENV+`uniform float u,K,top;vec4 at(ivec2 q){if(F(P2,q).r<=.002)return vec4(0);vec2 S=vec2(textureSize(H,0));float h=F(H,q).r;vec2 g=-vec2(F(H,far_(H,q+ivec2(1,0))).r-F(H,far_(H,q-ivec2(1,0))).r,F(H,far_(H,q+ivec2(0,1))).r-F(H,far_(H,q-ivec2(0,1))).r)*.5*u;vec3 n=vec3(g,1)/sqrt(1.+dot(g,g)),s=vec3(0);float a=0.,w=0.;vec2 p=vec2(q)+.5;
 for(int i=0;i<8;i++){float t=(float(i)+.5)*PI/4.;vec2 d=vec2(cos(t),sin(t));float b=-.05,r=1.6*K;for(int j=0;j<9;j++){if((top-h)*u<b*r)break;float v=textureLod(hm,(p+d*r)/S,max(0.,log2(r*.42))).r;b=max(b,(v-h-.002)*u/r);r*=1.72;}
  float e=atan(b);for(int j=0;j<3;j++){float el=j==0?.24:j==1?.72:1.22,o=j==0?.480:j==1?.339:.181,c=cos(el);vec3 D=vec3(d*c,sin(el));float f=max(0.,dot(n,D))*o,z=f*clamp((el-e)/.42+.5,0.,1.);s+=env(D)*z;a+=z;w+=f;}}
 return vec4(s*.25,a/max(w,1e-3));}`
// ================================================================ 4 stuff
const STUFF=HEAD+`uniform vec3 C,D,FI,CR,IR,FL,CL,DG,PA,SL,M0,pig[8],vary,rg_;uniform vec4 has,has2,has3,amt;uniform vec2 hue,speck,mid;uniform float K,u,R,f0,dirt_,metal,bare,paint,old,file,root;uniform vec2 lean;uniform int W,wall;uniform bool hid;
layout(location=1)out vec4 o1;
vec4 at(ivec2 q){vec4 m4=F(ym,q),k4=F(Z,q),a=F(nA,q),b=F(nB,q),c=F(nC,q);if(F(P2,q).r<=.002){o1=vec4(0);return vec4(0,0,0,1);}
 int z=what(k4),pg=int(k4.r*255.+.5)>>3;bool on=k4.g>.5,skin=z==1||z==2;float x=float(q.x),y=float(q.y),h=F(H,q).r,ao=F(room,q).a,hi=m4.r,lo=m4.g,fresh=m4.b,mm=u/75.,open_=smoothstep(.35,.95,ao);vec2 p=vec2(q);
 float bed=has.x,vein=has.y,speckle=has.z,pore=has.w,rings=has2.x,cloud=has2.y,grog=has3.x,slip=has3.y;
 /* the stone itself: lightness moves at every size, red and yellow by themselves */
 float lv=vary.x*(.105*a.r+.105*a.g+.085*a.b)+vary.y*(.080*a.a+.080*b.r+.060*c.r)+vary.z*(.065*b.g+.075*b.b+.05*b.a);float yb=.020*c.g+.030*c.b+.035*c.a+.012*a.g;/* old stone goes yellow, hardly ever blue */vec3 r=C*exp(lv)*exp(vec3(hue.x*(.010*c.r+.014*c.g+.016*c.b),0.,-hue.y*(yb>0.?yb:yb*.35)));
 if(bed>0.){float t=(x*.10+y-h*u*.55)/K,v=n2(na,vec2(t/22.,x/K/700.))-.5,v2=n2(na,vec2(t/7.5+9.,x/K/500.))-.5,v3=n2(na,vec2(t/2.6+31.,x/K/240.))-.5;v=v*1.2+v2*.8+v3*.45;r*=exp(bed*v*vec3(.24,.30,.38));}
 r*=1.-speck.x*.42*smoothstep(1.55,2.4,a.g+.25*a.r)-speck.x*.22*smoothstep(1.7,2.6,a.b);r=mix(r,FL,speck.y*.40*smoothstep(1.7,2.6,-a.g+.2*a.r));
 if(speckle>0.){float s=b4_x,t1=0.;}
 if(vein>0.){float e=abs(c.a*.8+.45*b.g+.12*a.a-h*1.2),v=exp(-e*e/.0035)*.75+exp(-e*e/.09)*.45;v*=smoothstep(-.3,1.2,b.b);r*=1.-vein*v*vec3(.40,.36,.30);}
 if(cloud>0.){r=mix(r,CL,clamp(.42+.34*b.g+.06*a.b,0.,1.)*.55);r=mix(r,DG,smoothstep(.2,2.4,-b.b+.05*a.b)*.7);}
 if(rings>0.){float X=(x-float(W)*.37)/u+.10*(n2(nb,vec2(y/(2.4*u),3.))-.5)+(n2(na,vec2(x/(26.*mm),y/(500.*mm)))-.5)*.10,t=fract(length(vec2(X,2.3-h*.95+y/float(textureSize(H,0).y)*.22))*13.5),f=n2(na,vec2(x/(1.1*mm),y/(46.*mm)))-.5,f2=n2(na,vec2(x/(.45*mm)+9.,y/(20.*mm)))-.5;r*=exp(vec3(.8,1.,1.25)*(.10-.40*pow(t,3.2)+.42*f+.30*f2));}
 if(metal>0.)r=mix(r,r*vec3(1.22,.93,.76),smoothstep(-.4,1.4,c.b+.5*b.g)*.75);
 /* films: lime and iron that water left, thickest where nobody rubbed; crusts with an edge; iron in a few places */
 float face=1.-smoothstep(.34,.80,length(vec2(p-mid)*vec2(1.,.86))/R),shelter=clamp(1.-ao,0.,1.),n1=b.g*.55+b.r*.40+a.a*.28+a.b*.14,n3=c.b*.6+c.g*.45+c.r*.30+a.b*.16;
 float film=amt.x*old*smoothstep(-.9,1.5,n1+c.a*.8+shelter*1.6-hi*.9-face*.35+dot(p-mid,lean)/R);r=mix(r,r*.42+FI*.58*exp(lv*1.4),clamp(film,0.,.85));
 float crust=amt.y*old*smoothstep(.55,1.05,n3+b.b*.35-hi*.5-shelter*.4-(skin?.15:0.))*(.6+.25*a.g);r=mix(r,CR*exp(lv),clamp(crust,0.,.8));
 float iron=amt.z*old*smoothstep(.7,2.9,b.b*.8+c.g*.75+n1*.45+a.b*.2-c.a*.5+shelter*.7-face*.5);r*=mix(vec3(1),IR,clamp(iron*2.2,0.,.9));
 /* crumbs of the ground it lay in, brown and hard, in swarms, most where it is sheltered */if(metal<=0.){float sw=smoothstep(.25,1.9,n1*.7+c.b*.5+shelter*1.6+lo*.5-hi*.6)*amt.w,cr=smoothstep(1.55-.55*sw,1.95-.55*sw,a.g*.75+a.b*.65+.25*a.r)*min(1.,sw*1.6);r=mix(r,D*mix(vec3(1.25,.95,.62),vec3(.8),clamp(.5+.5*a.a,0.,1.)),cr*.80);/* thin crooked lines, where roots lay on it */float rt=(1.-smoothstep(.02,.16,abs(a.b*.75+a.a*.55+.12*a.g)))*smoothstep(.35,1.5,c.b*.8+b.b*.6+c.a*.5+sw*.6-hi*.2)*(.45+.4*a.g)*root;r=mix(r,D*vec3(1.55,1.10,.72),clamp(rt*.55*old*min(1.,amt.w*1.6),0.,.7));}
 /* rubbed heights are paler and cleaner, hollows keep the dirt of centuries */
 r*=1.+(metal>0.?.35:.15)*hi*(1.-.4*fresh);
 float dirt=dirt_*old*clamp(1.45*smoothstep(.84,.34,ao+.05*b.r+.04*c.r)*(1.+.30*a.b+.22*a.a)+.75*lo*(1.+.35*a.b)-.10,0.,1.)*(skin?.80:1.);r=mix(r,D*exp(.10*a.g+.12*a.b),clamp(dirt,0.,.93));
 float rough=mix(mix(rg_.y,rg_.x,clamp(hi*1.1+(skin?.35:0.)-.2,0.,1.)),rg_.z,clamp(max(dirt*1.2,crust),0.,1.))+.05*a.a+.05*b.r,met=0.;
 if(fresh>0.){float f=fresh*(.45+.35*smoothstep(-1.,1.2,b.b+c.g));vec3 w=mix(C,vec3(dot(C,vec3(.3,.59,.11))),.25)*(1.10+.08*a.r+.10*a.g+.12*a.b);r=mix(r,metal>0.?r*1.15:w,f);rough=mix(rough,rg_.z,f);}
 if(grog>0.&&abs(a.g)>2.2&&!skin)r=mix(r,a.g>0.?vec3(.62,.50,.38):vec3(.10,.07,.05),.5);
 if(slip>0.&&on)r=mix(r,SL*(vec3(.74,.70,.62)+.05*b.g)*exp(lv),smoothstep(.0,.9,shelter*1.10+.16*b.b+.10*a.b+.08*a.g-hi*.8+(slip-.55)*.4)*.40*(1.-.65*face));
 r*=1.-k4.a*.7;
 if(paint>0.&&!skin&&fresh<.5){float s=n2(pa_,p/(.55*u))*.62+n2(pa_,p/(.17*u)+9.)*.30+n2(pb,p/(.022*u))*.20,hold=clamp(shelter*1.5,0.,1.)-hi*.45,away=z>0?smoothstep(.46,.86,length((p-mid)*vec2(1.,.86))/R):1.,t=smoothstep(1.02-paint*.75,1.40-paint*.60,s+hold*.55+.03*a.b)*away*(z>0?1.:.45);if(t>.01){int i=z==0?wall:z==3?4:pg;float e=t*(z>0?.72:.5)*((i==0||i==6)&&z>0?smoothstep(.62,.95,length(p-mid)/R):1.);if(slip>0.&&t>.2)r=mix(r,SL*.62,smoothstep(.2,1.1,t)*.26);r=mix(r,pig[i]*(.52+.10*a.b+.12*a.a+.10*b.r)*(.55+.45*ao),clamp(e*(.85+.35*a.g+.25*a.b),0.,.9));}}
 if(metal>0.){/* brown lacquer over all; green where water stood; bare where it was touched */float gr=smoothstep(.75,1.5,n3*.7+b.b*.5+lo*.7+shelter*1.2-hi*1.3-(skin?.6:0.))*(.65+.3*a.b);r=mix(r,PA*exp(.25*a.b+.2*b.r),clamp(gr*amt.w,0.,.8));rough=mix(rough,.88,clamp(gr,0.,1.));met=bare>0.?clamp(1.-dirt*1.3,0.,1.):clamp(hi*1.15-.12+.20*n1*hi,0.,1.)*.62*(1.-gr)*(1.-dirt);}
 o1=vec4(met,skin?1.:.0,clamp(dirt,0.,1.),lo);return vec4(max(r,vec3(.004)),clamp(rough,.12,1.));}`
// ================================================================ 5 lamp
const LAMP=HEAD+ENV+`uniform float u,K,top,wide_,tall,f0,metal,shine,wrap;uniform vec3 M0;
float D_(float nh,float a){float b=a*a,d=nh*nh*(b-1.)+1.;return b/(PI*d*d);}
float V_(float nl,float nv,float a){float k=a*.5;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
layout(location=1)out vec4 o1;
vec4 at(ivec2 q){if(F(P2,q).r<=.002){o1=vec4(0);return vec4(0);}vec2 S=vec2(textureSize(H,0));float h=F(H,q).r,ro=F(alb,q).a,met=F(stf,q).r,ao=F(room,q).a;vec2 g=-vec2(F(H,far_(H,q+ivec2(1,0))).r-F(H,far_(H,q-ivec2(1,0))).r,F(H,far_(H,q+ivec2(0,1))).r-F(H,far_(H,q-ivec2(0,1))).r)*.5*u;vec3 n=vec3(g,1)/sqrt(1.+dot(g,g)),fz=mix(vec3(f0),M0,met),sp=vec3(0);float al=max(.03,ro*ro),aw=min(1.,al+.10),E=0.,lz=l.z,lx=length(l.xy),tl=lz/lx,sh=0.;vec2 p=vec2(q)+.5,a0=l.xy/lx;
 for(int i=0;i<5;i++){float t=(float(i)-2.)*.5,w=i==2?.26:i==1||i==3?.23:.14,c=cos(t*wide_),s=sin(t*wide_);vec2 d=vec2(a0.x*c-a0.y*s,a0.x*s+a0.y*c);float b=-1.,r=1.3,m=1.30,v=1.;for(int j=0;j<24;j++){if((top-h)*u<tl*(1.-tall)*r)break;float e=textureLod(hm,(p+d*r)/S,max(0.,log2(r*.16))).r;b=max(b,(e-h-.0012)*u/r);r*=m;}
  v=clamp((tl*(1.+tall)-b)/(2.*tall*tl),0.,1.);v=v*v*(3.-2.*v);vec3 L=vec3(d*lx,lz);float nl=dot(n,L),nw=max(0.,(nl+wrap)/(1.+wrap));E+=w*v*nw;sh+=w*v;if(nl>0.&&v>0.){vec3 hv=normalize(L+vec3(0,0,1));float nh=max(0.,dot(n,hv)),vh=max(0.,hv.z);sp+=w*v*nl*D_(nh,aw)*V_(nl,max(.05,n.z),al)*(fz+(1.-fz)*pow(1.-vh,5.));}}
 vec3 rf=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.),e=env(normalize(rf+n*ro*.6)),fr=fz+(max(vec3(1.-ro),fz)-fz)*pow(1.-n.z,5.);
 o1=vec4(sp*PI*1.24*vec3(1.04,1.,.93)+e*fr*mix(1.,.45,ro)*min(1.,ao*ao*1.15),1)*shine;return vec4(E,sh,n.x,n.y);}`
// ================================================================ 6, 7
const GLOW=HEAD+`uniform float key;vec4 at(ivec2 q){vec4 a=F(alb,q);float c=F(P2,q).r;return vec4(a.rgb*(F(lamp,q).r*key*vec3(1.04,1.,.93)+F(room,q).rgb)*c,c);}`
const DONE=HEAD+`uniform vec3 cast_,thru;uniform float exp_,key,aL,cy,near_;uniform vec4 pool,paper_;uniform vec2 fall;uniform float hh,metal;uniform vec3 l;uniform bool shaded,hid,deep_;
vec3 behind(ivec2 q){float y=float(q.y)/hh,L=mix(paper_.x,paper_.y,smoothstep(.02,.98,y))*(1.+.05*sin(float(q.x)/hh*2.1+paper_.z)),s1=F(a1,far_(a1,q+ivec2(fall*.22))).r,s2=F(a2,far_(a2,q+ivec2(fall))).r,s3=F(a3,far_(a3,q+ivec2(fall*1.5))).r,t=(L+16.)/116.;return vec3(t*t*t)*vec3(1.,1.,1.)*(1.-.62*s1)*(1.-.50*s2)*(1.-.30*s3);}
float lampPool(vec2 q){if(pool.z<=0.)return 1.;vec2 d=(q-pool.xy)/(pool.z*vec2(1.18,1.30));return pool.w+(1.-pool.w)*exp(-.75*dot(d,d));}
vec4 at(ivec2 q){float A=F(P2,q).r,rm=lampPool(vec2(q));if(A<=.002)return vec4(behind(q)*rm*mix(vec3(1),cast_,.85),1);
 vec4 a=F(alb,q),L=F(lamp,q),k4=F(Z,q),st=F(stf,q),sk=F(room,q);bool on=k4.g>.5;int z=what(k4);vec3 E=vec3(L.r);if(deep_){vec3 b1=vec3(F(g1,q).r),b2=vec3(F(g2,q).r);vec3 s=b1*vec3(.35,.60,.80)+b2*vec3(.65,.40,.20);E=mix(E,s,thru);}
 vec4 r1=F(b1_,q),r2=F(b2_,q);vec3 S=sk.rgb,back=(r1.rgb/max(r1.a,.05)*.55+r2.rgb/max(r2.a,.05)*.45)*(1.-sk.a)*1.05,sp=F(shn,q).rgb;float key1=1.;
 if(shaded){vec3 v4=F(veil,q).rgb;float v=v4.x,e=v4.y>.02?v4.y*sqrt(v4.y)*.8:0.,f=v>.01&&on?v4.z:.5;vec3 g=vec3(L.ba,sqrt(max(0.,1.-dot(L.ba,L.ba))));E*=1.-v;back*=1.-v*.8;sp*=(1.-v)*(1.-.4*v);if(v>.01){float r=on&&hid&&(z==1||z==3)?2.3:1.2,p=1./sqrt(1.+dot(g.xy,g.xy)*(r*r-1.));vec3 b=vec3(g.xy*r,g.z)*p;S=S*(1.-v*(on?.72:.56))*(1.+(f-.5)*v)+v*(on&&hid?1.45:1.)*(.050*max(0.,b.x*l.x*1.25+b.z*.36-b.y*.32)+.085*max(0.,b.y)*max(0.,1.-max(0.,cy-float(q.y))*near_));}E+=e*.7;}
 float df=1.-st.r;vec3 v=(a.rgb*df*(E*key*vec3(1.04,1.,.93)+S+back)+sp)*exp_*rm;v*=1.+(cast_-1.)*.85;
 if(shaded&&hid&&on){vec3 s=F(veil,q).rgb;v+=s.x*(.0042+.0085*s.z*sk.a)*(aL<.25?1.:.6)*(.40+.60*a.rgb/max(.004,(a.r+a.g+a.b)/3.));}
 if(A<1.)v=mix(behind(q)*rm,v,A);return vec4(v,1);}`
/* the camera: a little light spreads from the brightest places, corners fall off, highlights roll over, shadows close */
const CAMERA=HEAD+`uniform float vig;vec4 at(ivec2 q){ivec2 S=textureSize(t,0);vec3 v=F(t,q).rgb*.86+(F(t,far_(t,q+ivec2(1,0))).rgb+F(t,far_(t,q-ivec2(1,0))).rgb+F(t,far_(t,q+ivec2(0,1))).rgb+F(t,far_(t,q-ivec2(0,1))).rgb)*.035;v=mix(v,F(halo,q).rgb,.045);vec2 c=(vec2(q)/vec2(S)-.5)*vec2(float(S.x)/float(S.y),1.);v*=1.-vig*dot(c,c);v=.18*pow(max(v,vec3(0))/.18,vec3(1.07));v=mix(v,.50+(v-.50)/(1.+(v-.50)*1.5),step(vec3(.50),v));return vec4(enc(clamp(v,0.,1.)),1);}`
const MARKS=['none','claw','rasp','point','peck','gouge','thumb'],c3=v=>v?linear(v):[0,0,0]
/* M, S, Q, o as in media-stone.js; H0 the heights, Z the zones, P2 coverage and break, shade the veil (rgba: how dark, rim, form) or null; paper [L above, L below] */
function finish(M,S,Q,o,{H0,Z,P2,veil,paper,seed,PIGMENT}){const X=SI.px,G=SI.gpu,{B,w,h,n,u,spec}=M,K=M.R/440,k=LOOK[o.stone]||LOOK.limestone,R3={fmt:'r32f'},L=SI.lightOf(spec),KL=L.key,ll=hyp(KL[0],KL[1])||1,low=o.cut!=='high',tab=(s,m)=>X.table((seed^s)>>>0,m)
 /* no two pieces lay in the same ground */const lot=random((seed^0x57A1)>>>0),l=SI.unit([KL[0]/ll*.80,-KL[1]/ll*.80,clamp(KL[2],.55,1.2)*o.rake*(low?.72:1)]),lx=hyp(l[0],l[1]);let top=0;for(let i=0;i<n;i+=3)if(S.H[i]>top)top=S.H[i];top+=.03
 const two=(code,o)=>{const a=X.tmp(w,h,o.fmt||'rgba16f'),b=X.tmp(w,h,'rgba16f');X.map(w,h,code,{...o,to:[a,b]});return[a,b]}
 const f4=(s,...L)=>X.field(w,h,L.map(([c,a,k])=>[c*K,c*K*.94,(seed^s+k*7+c*3|0)>>>0,a,k]),{fmt:'rgba16f'}),nA=f4(71,[1,1,0],[2.1,1,1],[4.8,1,2],[11,1,3]),nB=f4(131,[25,.9,0],[14,.4,0],[62,.9,1],[31,.4,1],[150,.9,2],[70,.35,2],[380,1,3]),nC=f4(211,[8,1,0],[23,.9,1],[11,.4,1],[70,.9,2],[34,.4,2],[190,.9,3],[80,.4,3])
 // 1, 2
 const hw=X.blur(H0,.030*M.R,R3),hair=/^(greek|roman|palmyra|gandhara|stucco|gothic|renaissance|modern|medal|clay)$/.test(o.id)?1:0,way_=hair?X.way(H0,{sigma:.010*M.R,code:'float tone(vec4 c){return c.r*8.;}'}):null,H1=X.map(w,h,TOOLS,{in:{H:H0,Z,P2,nA,nB,nC,hw,way_:way_||hw},set:{K,u,hair,deep:Q.cutIn*o.deep*.62,file:k.file*(o.file??1),mark:Math.max(0,MARKS.indexOf(o.ground||Q.mark)),sd:seed&0xffff,sunk:o.cut==='sunk'},...R3}),ha=X.blur(H1,.0050*M.R,R3),hb=X.blur(H1,.017*M.R,R3),hc=X.blur(H1,.055*M.R,R3),worn=clamp(.25+.55*o.wear,0,1.2)*Math.min(1,Q.soft*.75+.25),[H,ym]=two(YEARS,{in:{H:H1,Z,P2,nA,nB,nC,ha,hb,hc},set:{K,u,mm:u/75,gnaw:(k.metal?.35:k.deep>.01?1:.8)*clamp(o.wear,.2,1.4)*(.35+.85*lot()),worn_:worn,chip:k.chip*clamp(o.wear,0,1.6)*.8,grain:k.grain.map(v=>v*(o.grain??1)),pit:[k.pit[0]*(.4+.6*o.wear),k.pit[1],0,0],sd:seed&0xffff,metal:!!k.metal},fmt:'r32f'});X.give(H1,ha,hb,hc,hw,way_)
 // 3
 const hm=X.map(w,h,'vec4 at(ivec2 q){return texelFetch(H,q,0);}',{in:{H},to:X.tmp(w,h,'r16f',{linear:true,mips:true})}),room=X.map(w,h,ROOM,{in:{H,hm,P2},set:{l,u,K,top}})
 // 4
 const C=linear(o.col||Q.col),old=clamp(((2026-M.year)/700)**.6,.22,1)*(M.year>1750?.5:1),amt=[k.film[1]*(o.calm??1)*(.45+1.0*lot()),k.crust[1]*(.10+1.15*lot()**2),k.iron[1]*(.12+1.25*lot()**2),k.metal?(o.green??1):(.15+1.1*lot()**1.6)*(M.year>1750?.25:M.year>1300?.5:1)].map((v,i)=>L.veil?.plain&&!(k.metal&&i===3)?v*.4:v)/* one plain shape is not told from its stains */,[alb,stf]=two(STUFF.replace('if(speckle>0.){float s=b4_x,t1=0.;}',Q.speckle?'{vec4 e=F(nD,q);float s=e.r,t1=smoothstep(.45,1.2,s)*.8,t2=smoothstep(1.15,1.75,e.g)*.72,t3=1.-smoothstep(-.8,-.35,s);r*=vec3(1.+.16*t3,1.-.06*t3,1.-.10*t3);r=mix(r,vec3(.40,.37,.35),t1*.8);r=mix(r,vec3(.045,.042,.042),t2);}':''),{in:{ym,Z,P2,H,room,nA,nB,nC,nD:Q.speckle?f4(301,[5.4,1,0],[3,1,1]):nA,na:tab(76,256),nb:tab(77,64),pa_:tab(81,64),pb:tab(82,256)},
  set:{C,D:c3(Q.dirt),FI:c3(k.film[0]),CR:c3(k.crust[0]).map((v,i)=>mix(v,Math.min(1,C[i]*1.7),.5)),IR:k.iron[0],FL:c3(Q.fleck||'#e8e0d0').map((v,i)=>Q.fleck?v:Math.min(1,C[i]*1.8)),CL:c3(Q.cloud),DG:c3(Q.deep),PA:c3(Q.patina),SL:c3(Q.slip),pig:[...PIGMENT,PIGMENT[0]].flat(),/* what never lay in the ground is cleaner */vary:k.vary.map(v=>v*(o.calm??1)*(M.year>1300&&/marble|alabaster|limestone|stucco/.test(o.stone)?.55:1)),rg_:k.rough,has:[k.bed||0,k.vein||0,Q.speckle||0,Q.pore||0],has2:[Q.rings||0,Q.cloud?1:0,0,0],has3:[Q.grog||0,Q.slip&&Q.slipOn||0,0,0],amt,hue:k.hue,speck:k.speck,mid:M.mid,K,u,R:M.R,root:k.metal?0:k.root||.5,lean:[(lot()-.5)*1.6,(lot()-.5)*1.6],dirt_:k.dirt,metal:k.metal?1:0,bare:k.bare||0,paint:o.paint||0,old,W:w,wall:[2,3,1,2][seed>>>3&3]}})
 // 5
 const soft=clamp((L.size??.4)*.36,.08,.34),[lamp,shn]=two(LAMP,{in:{H,hm,P2,alb,stf,room},set:{l,u,K,top,wide_:soft*(.8+.5*o.soft),tall:soft*(.8+.5*o.soft)*1.2,f0:k.f0,M0:k.metal||[1,1,1],shine:(o.shine??1),wrap:k.deep?.06:.02}})
 // 6
 const key=1.24,glow=X.map(w,h,GLOW,{in:{alb,lamp,room,P2},set:{key}}),b1_=X.blur(glow,.020*M.R),b2_=X.blur(glow,.075*M.R),deep=k.deep*M.R,g1=deep?X.blur(lamp,deep*.6):lamp,g2=deep?X.blur(lamp,deep*1.5):lamp
 // 7: a flat place in the open is what the photographer's grey card stands for
 let flat=0;for(let i=0;i<8;i++)for(const[el,om]of[[.24,.480],[.72,.339],[1.22,.181]]){const t=(i+.5)*Math.PI/4,c=Math.cos(el);flat+=envJS([Math.cos(t)*c,Math.sin(t)*c,Math.sin(el)],l)*Math.sin(el)*om*.25}
 const fill=clamp(Math.pow((L.fill??.34)/.34,.75),.36,1.35),aL=.3*C[0]+.59*C[1]+.11*C[2],roomK=B.room??1,V=o.tone,/* a dark stone stays dark, whatever its tradition is mostly cut in */own=typeof V==='object'&&V[o.stone],tone=(own||Math.min((typeof V==='object'?V.other:V)??66,k.metal?99:(116*Math.cbrt(aL)-16)*.84+7))+(k.metal?2:6)*(lot()-.45),exp_=Math.pow((tone+16)/116,3)/Math.max(.02,aL)/(l[2]*key+flat);void fill
 const a1=X.blur(P2,.026*M.R),a2=X.blur(P2,.11*M.R),a3=X.blur(P2,.30*M.R),pic=X.map(w,h,DONE,{in:{alb,lamp,room,Z,P2,stf,shn,veil:veil||Z,g1,g2,b1_,b2_,a1,a2,a3},set:{l,thru:deep?[.75,.60,.48]:[0,0,0],deep_:!!deep,paper_:[...paper,(seed%628)/100,0],fall:[l[0]*.42*M.R,l[1]*.42*M.R],hh:h,key,exp_,aL,cast_:B.cast||[1,1,1],pool:roomK>.985?[0,0,0,1]:[M.mid[0]+M.side*.22*M.R,M.mid[1]+.22*M.R,M.R,mix(1,roomK,.80)],metal:k.metal?1:0,shaded:!!veil,hid:M.hidden,cy:M.chin[1],near_:1/(.55*M.F)}}),halo=X.blur(pic,.02*w),out=X.map(w,h,CAMERA,{in:{t:pic,halo},set:{vig:.16}})
 return X.scan(out,{kind:'modern',seed,noise:1.6})}
SI.stoneLight={finish,LOOK}
}
