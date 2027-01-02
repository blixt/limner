/* The living eye: what an eye looks like (a plain description worked out from the spec), and how it answers light, in GLSL, put into the studio's shaders by scene.js.

   SI.eyeLook(spec, side 'l'|'r') -> everything about one eye with nothing left open. Everything in spec.eyes is optional; what is missing follows from the colour, the age, the light and the seed:
     iris '#hex'      the colour one would name                 ring '#hex', ringWide 0..1   a second colour round the pupil and how far out it reaches
     rim '#hex', rimDark 0..1   the dark ring at the edge of the iris (strong in the young, faint in the old)
     part '#hex', partWide 0..1, partAt 0..1   a piece of the iris in another colour, how much of the circle, and where (a turn of the clock, 0 = towards the ear)
     white '#hex'     tint of the white of the eye              red 0..1   threads of blood in it
     pupil .12...8    share of the iris; by itself it follows light and age
     paleRing 0..1    the pale ring of the very old             milky 0..1   the pupil turned grey-white       veiled 0..1   a cloud over the whole front of an eye that does not see
     fair 0..1        hardly any colour at all, light glows rosy through it (albinism)
     made true        an artificial eye: well painted, but still: its pupil never changes and it looks straight ahead
     cast [in, up]    radians one eye looks aside from what the other looks at     size, lid, crease ...  see eyes.js
     r:{...}, l:{...} the same words for the sitter's right or left eye alone (two different eyes, two different pupils). irisR, irisL are short for r.iris and l.iris.
   SI.shade.eyeSet(gl, uniforms, mat, light)  hands one eye (mat.eye, made by eyes.js) and the lamp to the shader below.
   SI.shade.plainEye  the surface: a clear cornea that bends the light, the iris behind it, the white with its shade and threads, the window mirrored in the wet front.
                      It reads the vertex colour C as (how far below the upper lid, how far above the lower lid: both in radians of the ball; 0 in the tear corner .. 1 away from it).
                      It writes sh = how much of the window is mirrored here, rr = how far below the upper lid, T = the place on the iris (length 0..1, in the direction it lies in the world).
   SI.shade.eyeLight  what one small lamp does there: shade of the lid and the lashes, light that gathers in the iris on the side away from the lamp, the mirrored window. */
{
SI.shade??={}
const {clamp,mix,smooth,linear}=SI,lum=c=>.2126*c[0]+.7152*c[1]+.0722*c[2],times=(c,k)=>c.map((v,i)=>v*k[i]),blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
/* How dark and brown an iris is: 0 for blue, grey, green and hazel ones, 1 from a middle brown on. A dark iris swallows light: its lights are its own red-brown, and all that shines is the small window in it. */
const dusk=c=>{const[r,g,b]=typeof c==='string'?linear(c):c||linear('#6f8290');return smooth(.122,.074,.2126*r+.7152*g+.0722*b)*smooth(1.15,1.45,r/Math.max(.001,g))}
SI.dusk=(spec,side)=>dusk((side&&(spec.eyes?.[side]?.iris??spec.eyes?.['iris'+side.toUpperCase()]))??spec.eyes?.iris)
/* How wide the pupils stand in a light: small in the sun, wide by a candle. */
const WIDE={window:.30,flat:.32,overcast:.30,sun:.23,evening:.31,candle:.50,fire:.49,lamp:.44,skylight:.34,spotlight:.32,split:.42,backlit:.42,dusk:.47}
SI.eyeLook=(spec,side='l')=>{const E=spec.eyes||{},own=E[side]||{},g=k=>own[k]??(k==='iris'?E['iris'+side.toUpperCase()]:undefined)??E[k],age=spec.age??35,r=SI.random(((spec.seed>>>0)^0x0e1e)>>>0),dice=Array.from({length:9},r),old=smooth(48,84,age),L=spec.light?.id,hex=v=>typeof v==='string'?linear(v):v
 const fair=clamp(g('fair')||0),iris0=hex(g('iris')||'#6f8290'),named=fair?blend(iris0,linear('#b9a9b0'),.55*fair):iris0,/* an iris lies under a lid and behind lashes: a pale one never looks as pale in a face as the colour one would name *//* and it is seen among warm skin, so blue comes out as a quiet grey: that is how painters have it */quiet=smooth(.05,.22,lum(named))*(1-fair),iris=times(blend(named,[1.16,1.0,.78].map(v=>v*lum(named)),.38*quiet),Array(3).fill(mix(1,mix(mix(.60,.72,smooth(12,6,age)),.80,fair),smooth(.05,.24,lum(named))))),dk=dusk(named),warm=smooth(.85,1.25,iris[0]/Math.max(.001,iris[2])),skin=hex(spec.skin?.col||'#d8a98e'),deep=1-smooth(.05,.35,skin[1])
 // Round the pupil most light eyes are a little more golden, brown ones a little lighter or darker.
 const ring=g('ring')?hex(g('ring')):dk>.5?times(iris,dice[0]<.6?[1.32,1.24,1.06]:[.72,.68,.66]):blend(iris,linear('#86683a').map(v=>v*Math.min(1.25,lum(iris)/.15)),mix(.18,.62,dice[0])*mix(.7,1.1,warm)),ringWide=clamp(g('ringWide')??mix(.22,.62,dice[1])*mix(.75,1.15,warm))
 const child=smooth(9,2,age),white=times(g('white')?hex(g('white')):blend(blend([.63,.605,.615],[.57,.515,.455],smooth(38,88,age)),[.63,.62,.625],child),[.77,.77,.70].map(v=>mix(1,v,deep*(g('white')?.4:1))))
 const templeShade=clamp(+(g('temple_shade')??1),.6,1.5)
 const lash=g('lash')||{}
 const lashScreen=clamp(+(lash.thick??1),0,2.5)*clamp(+(lash.len??1),0,1.4)*mix(.85,1.25,clamp(lash.clump??0))*mix(1,.55,old)
 return{side,iris,dusk:dk,lashScreen,templeShade,fair,ring,ringWide,rim:g('rim')?hex(g('rim')):iris.map((v,i)=>v*mix([.24,.27,.34][i],[.34,.27,.24][i],dk)),rimDark:clamp(g('rimDark')??mix(mix(.92,.72,smooth(6,30,age)),.34,smooth(40,85,age))*mix(.8,1.1,dice[2])*(1-.6*fair)),rimSoft:mix(.5,1.25,smooth(25,85,age)),
  part:g('part')?hex(g('part')):ring,partWide:clamp(g('partWide')??(g('part')?.22:0)),partAt:g('partAt')??dice[3],white,red:clamp(g('red')??mix(.12,.34,smooth(20,80,age))*mix(.6,1.4,dice[4])*(1-.7*child)+.25*(spec.skin?.weather||0)),brown:clamp((deep-.55)*1.6)*smooth(4,25,age),
  pupil:clamp(g('made')?.40:g('pupil')??(spec.light?.pupil??WIDE[L]??.33)*mix(1.12,.76,smooth(10,82,age))*mix(1,.82,smooth(12,6,age))*mix(.94,1.06,dice[5]),.10,.82),paleRing:clamp(g('paleRing')??smooth(58,92,age)*mix(.25,.95,dice[6])),milky:clamp(g('milky')??smooth(72,98,age)*.035),veiled:clamp(g('veiled')||0),made:!!g('made'),
  cast:[...(g('cast')||[0,0])],size:g('size')??1,old,threads:g('made')?.7:1,seed:Math.floor(dice[7]*4096)+(side==='r'?1:0)}}
/* For painters and draughtsmen: one finished eye as it stands in the picture (k 0 the sitter's left, 1 the right; null when there is no face). x, y the middle of the iris and r its radius in pixels, pupil the share of it,
   col the colour (linear) and hex, look everything above, glint [x, y] where the window is mirrored, or null when it falls outside the clear front, gaze the direction in the world. */
SI.eyeSeen=(B,k)=>{const o=B.ctx?.face?.eyes?.[k];if(!o||B.ctx.hidden)return null;const{e,gaze,look}=o,{add,mul,unit,sub,dot}=SI,cam=B.camera,Ri=Math.sin(o.iris)*e.r,mid=add(e.c,gaze,Math.cos(o.iris)*e.r-.10*Ri),[x,y]=B.project(mid),d=cam.dist||24,r=Ri*d/(d-mid[2])*B.unit*1.04,L=mirror(SI.lightOf(B.ctx.spec).key,o.up,o.top,o.both),v=unit(sub([cam.at[0],cam.at[1],d],e.c)),h=unit(add(v,L)),c=add(e.c,gaze,Math.cos(o.iris)*e.r-.86162637*Ri),at=dot(h,gaze)>.76?B.project(add(c,h,1.32*Ri)):null
 return{x,y,r,pupil:look.pupil,col:look.iris,hex:'#'+look.iris.map(t=>Math.round(255*clamp(SI.toSRGB(clamp(t)))).toString(16).padStart(2,'0')).join(''),glint:at,gaze,look,side:look.side}}
/* ---- The studio's side: one eye and the lamp, twelve times four numbers. ---- */
/* Where the lamp's mirror image lies on the clear front. A high sun is mirrored under the lid, and an eye without its light looks dead: there the light is let down, as painters do, until it clears the lid
   (top: how far up the iris the lid leaves it free, 1 = to its upper edge; the same for both eyes). Eyes that look away from the lamp would lose it over the side of the iris: there it is let in as well
   (both: the axes of the two eyes that point to their side). */
const mirror=SI.eyeLamp=(key,up,top=9,both=[])=>{let k=SI.unit(key),d=k;const half=d=>SI.unit([d[0],d[1],d[2]+1]);for(let m=1;m>=-.2;m-=.08){d=SI.unit([k[0],k[1]*Math.max(0,m),k[2]]);if(SI.dot(half(d),up)*1.32<top-.30)break}k=d;for(let m=1;m>=-.4&&both.some(a=>Math.abs(SI.dot(half(d),a))*1.32>.60);m-=.08)d=SI.unit([k[0]*m,k[1],k[2]]);return d}
SI.shade.eyeSet=(gl,u,q,L)=>{const at=u['eyeK[0]'];if(at==null)return;const e=q.eye||{look:{...SI.eyeLook({seed:1,eyes:{}}),iris:q.iris,dusk:dusk(q.iris),ring:q.iris,rim:q.iris.map(v=>v*.3),pupil:q.pupil??.36},c:q.centre,r:.16,gaze:q.gaze,up:[0,1,0],nose:1},k=e.look
 if(u.lashScreen_!=null)gl.uniform2f(u.lashScreen_,k.lashScreen??1,k.templeShade??1)
 gl.uniform4fv(at,new Float32Array([...e.c,e.r, ...e.gaze,Math.sin(e.iris??.385)*e.r, ...e.up,e.nose, ...mirror(L?.key||[-.75,.62,.8],e.up,e.top,e.both),clamp(L?.size??.42,.05,1.2), ...k.iris,k.pupil, ...k.ring,k.ringWide, ...k.rim,k.rimDark, ...k.white,k.red,
  k.paleRing,k.veiled,k.fair,k.milky, k.seed,k.partWide,k.partAt,k.dusk, ...k.part,k.brown, k.made?0:1,k.old,k.threads,k.rimSoft]))}
SI.shade.plainEye=`
uniform vec4 eyeK[12];/* centre,radius | gaze,radius of the iris | up,side of the nose | lamp,size | iris,pupil | ring,how wide | rim,how dark | white,red | pale ring,veil,fair,milky | seed,part,where,dusk | part colour,brown | depth,old,threads,soft rim */
float eyH(vec3 p){uvec3 v=uvec3(ivec3(p)+32768);v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;return float(v.x>>8)/16777216.;}
/* smooth noise whose first coordinate comes round again after w steps */
float eyN(float x,float y,float w,float s){vec2 p=vec2(x,y),i=floor(p),f=p-i;f=f*f*(3.-2.*f);float a=mod(i.x,w),b=mod(i.x+1.,w);return mix(mix(eyH(vec3(a,i.y,s)),eyH(vec3(b,i.y,s)),f.x),mix(eyH(vec3(a,i.y+1.,s)),eyH(vec3(b,i.y+1.,s)),f.x),f.y);}
float eyB(float d){return exp(-d*d);}
/* The iris as it lies behind the cornea. q: place on it, 1 at its edge; fw: how much of it one sample covers, so that what is finer than that turns into even tone. */
vec3 eyeIris(vec2 q,float fw){float sd=eyeK[9].x,dk=eyeK[9].w,fair=eyeK[8].z,th=eyeK[11].z;vec2 z=q-vec2(eyeK[2].w*.03,-.02)*(1.-smoothstep(.2,1.,length(q)));float r=length(z),an=atan(z.y,z.x)/6.2831853+.5,pu=eyeK[4].w;pu*=1.+.018*sin(an*12.566+sd)+.012*sin(an*31.416+sd*2.);float x=(r-pu)/max(.05,1.-pu),X=max(x,0.);
 vec3 base=eyeK[4].rgb*mix(vec3(1),vec3(.56,.60,.66),dk);float l=dot(base,vec3(.2126,.7152,.0722));
 // threads run from the pupil outwards, wavy, bright over a darker ground; each octave fades when the picture is too small for it
 float wv=((eyN(an*11.,X*3.,11.,sd)-.5)*.024+(eyN(an*29.,X*6.,29.,sd+1.)-.5)*.012)*smoothstep(0.,.35,X),a=an+wv,steps=6.2831853*max(r,.15)/max(fw,1e-4),f1=smoothstep(40.,110.,steps),f2=smoothstep(110.,300.,steps),f3=smoothstep(260.,700.,steps);
 float t1=eyN(a*30.,X*3.1,30.,sd+2.),t2=eyN(a*84.,X*2.0,84.,sd+3.),t3=eyN(a*190.,X*3.2,190.,sd+4.),t=clamp(.5+((t1-.5)*.33*f1+(t2-.5)*.68*f2+(t3-.5)*.48*f3)*th*mix(1.,.62,dk),0.,1.);
 vec3 deep=base*mix(vec3(.345,.36,.385),vec3(.50,.40,.34),dk),lit=mix(mix(base*1.20,vec3(l*1.45),.30),base*vec3(1.26,1.20,1.10),dk);vec3 c=mix(deep,lit,smoothstep(.16,.86,t));
 // openings in the front layer: dark lozenges outside the inner ring
 {float n=7.;vec2 g=vec2(a*n,(X-.30)*2.6);float o=0.;for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec2 c0=floor(g-.5)+vec2(i,j);float h=eyH(vec3(mod(c0.x,n),c0.y,sd+7.));if(h<.42||c0.y<0.||c0.y>1.)continue;vec2 m=c0+.5+.35*(vec2(eyH(vec3(mod(c0.x,n),c0.y,sd+8.)),eyH(vec3(mod(c0.x,n),c0.y,sd+9.)))-.5);vec2 d=abs(g-m)/vec2(.10+.16*h,.24+.20*h);o=max(o,1.-smoothstep(.55,1.15,d.x+d.y));}c*=1.-o*.44*f1*th*mix(1.,.55,dk);}
 // the inner ring: a zigzag ridge, and the second colour inside it
 float xc=.24+.10*(eyN(an*15.,1.,15.,sd+5.)-.5)+.06*(eyN(an*37.,2.,37.,sd+6.)-.5),R=eyeK[5].w,reach=mix(.05,.95,R)+(xc-.24)*2.2+(t-.5)*.16;c=mix(c,eyeK[5].rgb*mix(.42,1.20,smoothstep(.12,.88,t)),(1.-smoothstep(reach-.20,reach+.16,X))*smoothstep(0.,.12,R)*.92);
 c*=1.+(.24*eyB((X-xc)/.045)-.10*eyB((X-xc-.08)/.05))*f1*mix(1.,.6,dk);
 // furrows, where the iris folds when the pupil opens
 for(int i=0;i<3;i++){float h=eyH(vec3(float(i),3.,sd)),xk=.52+.14*float(i)+.05*h,m=smoothstep(.46,.66,eyN(an*4.,float(i)*1.7+h*9.,4.,sd+11.));c*=1.-(.20*eyB((X-xk)/.016)-.10*eyB((X-xk-.03)/.018))*m*f2*th;}
 // a piece in another colour
 {float w=eyeK[9].y*.5,d=abs(fract(an+eyeK[9].z+.5)-.5)+(eyN(an*21.,X*4.,21.,sd+12.)-.5)*.05;c=mix(c,eyeK[10].rgb*mix(.45,1.25,t),(1.-smoothstep(w-.03,w+.03,d))*step(.004,w));}
 // the edges: a thin dark ruff at the pupil, the soft dark ring outside
 c*=mix(mix(.46,.34,dk),1.,smoothstep(-.02,.075+.5*fw,X));float so=eyeK[11].w;
 c=mix(c,eyeK[6].rgb,eyeK[6].w*smoothstep(.90-.30*so,1.0,X));c*=1.-.18*smoothstep(.55,1.,X);
 c=mix(c,c*vec3(1.18,.95,.93)+vec3(.018,0.,0.),fair*.6);
 vec3 pup=mix(mix(vec3(.0035),vec3(.085,.017,.014),fair),vec3(.36,.37,.355),eyeK[8].w*(1.-.35*smoothstep(0.,1.,r/max(pu,.05))));float e=max(.034,.9*fw);
 return mix(pup,c,smoothstep(pu-e,pu+e,r));}
/* The white: never white. A little pink and threaded with blood towards the corners, bluish where it thins into the clear front, a warm patch beside the iris in the old, browner in dark skins.
   p: place on the ball in its own frame, in radii; s: distance from the axis in radii of the iris; fw: what one sample covers, in radii of the ball. */
vec3 eyeWhite(vec3 p,float s,float fw){vec3 c=eyeK[7].rgb;float sd=eyeK[9].x,h=p.x*eyeK[2].w,ah=abs(p.x),old=eyeK[11].y,cn=smoothstep(.36,.92,ah);c*=mix(vec3(1),vec3(.97,.80,.74),cn*(.60+.5*eyeK[7].w));
 float m=smoothstep(.40,.66,ah)*smoothstep(1.02,1.5,s),v=0.;for(int k=0;k<3;k++){float K=float(k),y=p.y+.085*(eyN(ah*6.,K,64.,sd+20.)-.5)+.035*(eyN(ah*17.,K+4.,64.,sd+21.)-.5),f=eyN(y*(7.+6.*K)+40.,ah*(2.2+K)+(h>0.?9.:0.),4096.,sd+22.+K)-.5,w=(.030+.012*K)*smoothstep(.36,.80,ah)+.004;v+=(1.-smoothstep(w,w+.05+fw*8.*(1.+K),abs(f)))*clamp(.014/max(fw,.006),0.,1.)*(1.-.22*K);}
 c*=mix(vec3(1),vec3(.90,.46,.40),clamp(v,0.,1.)*m*min(1.,eyeK[7].w*1.7));c*=mix(vec3(1),vec3(.98,.78,.72),m*eyeK[7].w*.55);
 c*=mix(vec3(1),vec3(1.02,.92,.66),old*.55*eyB((p.y+.02)/.085)*eyB((s-1.38)/.24));
 float b=eyeK[10].w;c*=mix(vec3(1),vec3(.62,.47,.35),b*(.22+.62*eyB((s-1.06)/.20)*(.4+.9*eyN(p.x*9.+30.,p.y*9.+30.,4096.,sd+30.))));
 // towards the ear the ball turns away from who looks at it and lies under the lashes
 float shade=.15*smoothstep(.10,.50,-h)+.18*smoothstep(.50,.85,-h);
 c*=1.-shade;
 return c*mix(vec3(.80,.85,.91),vec3(1),smoothstep(1.,1.18,s));}
/* The window mirrored: 1 where the direction R meets it. A broad lamp is a window with a cross in it, a small one a round flame. */
float eyePane(vec3 R,float soft){vec3 K=eyeK[3].xyz;float z=eyeK[3].w*.62,d=dot(R,K);if(d<.25)return 0.;vec3 U=normalize(cross(vec3(0,1,0),K)),V=cross(K,U);vec2 w=vec2(dot(R,U),dot(R,V))/d;float S=clamp(z*1.3,.15,.35),o,m;if(z<.25){o=length(w)-S*.72;m=1.-smoothstep(-soft,soft,o);}
 else{vec2 b=abs(w)-vec2(S*.44,S*.66);o=max(b.x,b.y)+.35*max(0.,min(b.x,b.y)+S*.10);m=1.-smoothstep(-soft,soft,o);float f=(1.-smoothstep(.05,.10,soft))*.72;m*=1.-f*(1.-smoothstep(S*.035,S*.035+soft,abs(w.x)));m*=1.-f*(1.-smoothstep(S*.035,S*.035+soft,abs(w.y-S*.12)));}return m*mix(1.,.62,smoothstep(.55,1.,z));}
/* The name is older than the picture: once this was only a plain iris. */
void plainEye(vec3 P,vec3 eyeC,vec3 gaze,vec3 iris,float pupil,inout vec3 a,inout float sh,inout float rr,inout vec3 n,inout vec3 T){
 vec3 G=eyeK[1].xyz,B=eyeK[2].xyz,A=cross(B,G),d=P-eyeK[0].xyz,v=normalize(eye-P);float r=eyeK[0].w,Ri=eyeK[1].w,zL=sqrt(r*r-Ri*Ri),zc=zL-.86162637*Ri;vec3 p=vec3(dot(d,A),dot(d,B),dot(d,G)),ve=vec3(dot(v,A),dot(v,B),dot(v,G));float s=length(p.xy)/Ri;if(p.z<0.)s=9.;
 vec3 nc=normalize(vec3(p.xy,p.z-zc)),ns=normalize(p),ne=normalize(mix(nc,ns,smoothstep(.92,1.12,s)));
 // the ray bends at the clear front and meets the iris a little deeper: seen from the side the iris shifts against the white
 vec3 w=refract(-ve,nc,.747);float t=max(0.,(p.z-zL+.10*Ri)/max(-w.z,.12));vec2 q=(p.xy+w.xy*t*eyeK[11].x)/Ri;float fw=clamp(max(length(dFdx(p.xy)),length(dFdy(p.xy)))/Ri,1e-4,.5),lid=min(C.x,C.y),so=eyeK[11].w;
 vec3 ic=s<1.3?eyeIris(q,fw):vec3(0),wc=s>.84?eyeWhite(p/r,s,fw*Ri/r):vec3(0);
 // the pale ring of old eyes lies in the clear front itself, thickest above and below; a veiled eye is clouded all over
 float an=atan(p.y,p.x),pale=eyeK[8].x*smoothstep(.70,.86,s)*(1.-smoothstep(.93,1.02,s))*(.62+.38*abs(sin(an)));ic=mix(ic,vec3(.47,.49,.50),pale*.62);
 // the dark ring at the edge of the iris lies where the front meets the white, whatever the ray does behind it: it stands out in the young and is soft on its inner side
 ic*=mix(vec3(1),mix(vec3(.30,.33,.40),vec3(.42,.36,.33),eyeK[9].w),eyeK[6].w*mix(.30,1.,max(0.,dot(ne,ve)))*smoothstep(.80-.10*so,.985,s)*(1.-eyeK[8].x*.7));
 float cl=eyeK[8].y*(.62+.30*eyN(p.x/Ri*2.6+20.,p.y/Ri*2.6+20.,4096.,eyeK[9].x+40.))*(1.-.35*smoothstep(.55,1.,s));ic=mix(ic,vec3(.36,.40,.42),clamp(cl*1.06,0.,.84));
 a=mix(ic,wc,smoothstep(.965-.06*so-fw,1.055+.10*so+fw,s));
 // blood shines through where the lids lie close, and in the corner by the nose the ball ends in a fold of pink
 a*=mix(vec3(.80,.60,.53),vec3(1),smoothstep(-.02,.085,lid));a=mix(a,eyeK[7].rgb*vec3(.93,.52,.47),(1.-smoothstep(.10,.75,C.z))*.85);
 float jag=.55+.45*eyN(p.x/r*22.+50.,1.,4096.,eyeK[9].x+41.),wet=(1.-smoothstep(.014,.046,C.y))*jag*smoothstep(.0,.5,C.z);
 float tear=smoothstep(.66,.80,eyN(p.x/r*30.+70.,p.y/r*26.+70.,4096.,eyeK[9].x+43.))*(1.-smoothstep(.30,.62,C.z))*smoothstep(.0,.03,lid);
 vec3 nw=normalize(A*ne.x+B*ne.y+G*ne.z);
 vec3 R=reflect(-v,nw);float sf=clamp(length(fwidth(R))*.8,.02,.4),clear=1.-smoothstep(.95,1.10,s),pane=eyePane(R,mix(.30,sf,clear))*mix(.16,1.,clear);
 vec3 nb=normalize(vec3(-p.xy*.9,p.z-zc));float back=eyePane(reflect(-v,normalize(A*nb.x+B*nb.y+G*nb.z)),.10)*clear*.020;
 sh=.55*tear*max(0.,dot(nw,normalize(eyeK[3].xyz+vec3(0,.2,1.2))))+pane*(1.-.6*eyeK[8].y)+back+.006*smoothstep(-.2,.9,R.y)*clear+wet*(.03+.42*jag*pow(max(0.,dot(nw,normalize(eyeK[3].xyz+vec3(0,.3,.9)))),4.));
 rr=C.x;n=nw;T=(A*q.x+B*q.y)*(1.-smoothstep(.96,1.04,s));
}`
/* The same eye before a camera. What a photograph of an eye shows, in the order of size:
   the white is not white: it lies in the shade of the upper lid and its lashes, and falls off into both corners;
   the iris is deep behind a clear dome, in the shade of the lid above and lit from across below, and has no hard edge;
   the pupil is the darkest place of the face; whatever shines stands as one small light on the dome, not on the white.
   Says sh: -1 dark iris, 0 light iris, 1 white, 2 + the strength of the water line. */
SI.shade.photoEye=SI.shade.plainEye.slice(0,SI.shade.plainEye.indexOf('/* The window mirrored:')).replace('max(.034,.9*fw)','max(.10,.9*fw)'/* a pupil before a camera has no cut edge */)+`
float eyR(float h,float t){return h/sqrt(h*h+t*t);}
void plainEye(vec3 P,vec3 eyeC,vec3 gaze,vec3 iris,float pupil,inout vec3 a,inout float sh,inout float rr,inout vec3 n,inout vec3 T){
 vec3 G=eyeK[1].xyz,B=eyeK[2].xyz,A=cross(B,G),d=P-eyeK[0].xyz,v=normalize(eye-P);float r=eyeK[0].w,Ri=eyeK[1].w,zL=sqrt(r*r-Ri*Ri),zc=zL-.86162637*Ri;
 vec3 p=vec3(dot(d,A),dot(d,B),dot(d,G)),ve=vec3(dot(v,A),dot(v,B),dot(v,G));float s=length(p.xy)/Ri;if(p.z<0.)s=9.;
 vec3 nc=normalize(vec3(p.xy,p.z-zc)),ns=normalize(p),ne=normalize(mix(nc,ns,smoothstep(.90,1.15,s)));
 vec3 w=refract(-ve,nc,.747);float t=max(0.,(p.z-zL+.10*Ri)/max(-w.z,.12));vec2 q=(p.xy+w.xy*t*eyeK[11].x)/Ri;
 float fw=clamp(max(length(dFdx(p.xy)),length(dFdy(p.xy)))/Ri,1e-4,.5)*.5,so=eyeK[11].w;
 // how far under the upper lid, above the lower one, and how near to either corner
 float up=max(0.,C.x),low=max(0.,C.y),nose_=1.-smoothstep(.10,.70,C.z),ear_=smoothstep(.995,1.91,C.z);
 // ---- the iris
 vec3 ic=s<1.35?eyeIris(q*1.06,fw+.006):vec3(0);/* a little smaller and softer than a drawn one: the clear front scatters */
 // brown irises are dark in a photograph, but brown, and the pupil stands out in all but the darkest
 ic*=mix(.90,mix(.90,1.60,eyH(vec3(floor(eyeK[9].x),5.,3.)))/* some brown eyes are nearly black, others show their brown */,eyeK[9].w)*mix(.56,1.20,1.-smoothstep(-.60,.70,p.y/Ri));
 ic=mix(vec3(dot(ic,vec3(.3,.55,.15))),ic,mix(.98,.74,eyeK[9].w));/* the clear front lays the light of the room over its colour */
 // In brown eyes the amber fibres show against a dark bed.
 // Keep the pupil, pale rings and unpigmented eyes clear.
 float brown=eyeK[9].w*(1.-eyeK[8].z);
 float fibres=brown*smoothstep(pupil-.02,pupil+.12,length(q));
 ic*=mix(vec3(1),vec3(.94,.90,.74),fibres);
 float an=atan(p.y,p.x),pale=eyeK[8].x*smoothstep(.70,.86,s)*(1.-smoothstep(.93,1.02,s))*(.62+.38*abs(sin(an)));ic=mix(ic,vec3(.47,.49,.50),pale*.62);
 float cl=eyeK[8].y*(.62+.30*eyN(p.x/Ri*2.6+20.,p.y/Ri*2.6+20.,4096.,eyeK[9].x+40.))*(1.-.35*smoothstep(.55,1.,s));ic=mix(ic,vec3(.36,.40,.42),clamp(cl*1.06,0.,.84));
 // Coarse bundles remain visible when the smaller fibres merge.
 // Break up the collarette independently on either side of the nose.
 float angle=an/6.2831853+.5,rad=length(q),id=eyeK[9].x;
 float tufts=eyN(18.*angle,rad*2.7,18.,id+73.)-.5;
 float tufts2=eyN(37.*angle+tufts*.7,rad*1.8,37.,id+74.)-.5;
 float band=smoothstep(pupil,pupil+.11,rad)*(1.-smoothstep(.77,1.,s));
 ic*=1.+band*eyeK[11].z*(.84*tufts+.66*tufts2)*(1.-smoothstep(.05,.18,fw));
 // its edge is the white growing thin over it: dark and soft, a little uneven
 float rim=s+.035*(eyN(an*1.5915+8.,1.,4096.,eyeK[9].x+14.)-.5)+.02*(eyN(an*4.14+8.,2.,4096.,eyeK[9].x+15.)-.5);
 ic*=1.-eyeK[6].w*.40*smoothstep(.70-.10*so,1.,rim)*(1.-eyeK[8].x*.7);
 ic*=1.-fibres*smoothstep(.60,.94,rim)*(.14+.34*eyeK[6].w)*(1.-eyeK[8].x)*(1.-cl);
 // ---- the white
 vec3 wc=eyeK[7].rgb;float h=p.x/r*eyeK[2].w,side=abs(p.x/r),sd=eyeK[9].x;
 wc*=mix(vec3(1),vec3(1.02,.94,.72),eyeK[11].y*.45);/* yellower with the years */
 wc*=mix(vec3(1),vec3(.95,.80,.75),clamp((1.-smoothstep(.06,.42,C.z))*.62+ear_*.45+.10*smoothstep(.3,.7,side),0.,1.));/* the blood behind it shows in the corners */
 wc=mix(wc,wc*vec3(.66,.52,.40),eyeK[10].w*(.07+.5*eyB((s-1.08)/.16)*eyN(p.x/r*9.+30.,p.y/r*9.+30.,4096.,sd+30.)));/* brown flecks beside a dark iris */
 {/* few fine vessels, from the corners, seen only from near */float m=smoothstep(.34,.72,side)*smoothstep(1.15,1.6,s),c_=0.;for(int i=0;i<4;i++){float k=float(i),e=eyH(vec3(sd+step(0.,h)*31.,k,21.)),y=(k-1.5)*.15+(e-.5)*.12+(side-.6)*(e-.5)*.5+.05*(eyN(side*8.,k,64.,sd+22.)-.5)+.02*(eyN(side*25.,k,64.,sd+23.)-.5),wd=mix(.003,.007,e),bl=max(wd,fw*Ri/r);c_+=eyB((p.y/r-y)/bl)*wd/bl;}
  wc*=1.-vec3(.10,.50,.46)*min(.8,c_*m*(.35+2.2*eyeK[7].w));}
 wc*=mix(vec3(1),vec3(.84,.90,1.02),eyeK[10].w*.8);/* beside dark skin the lens sees a grey, not a cream */
 wc*=mix(vec3(.86,.90,.96),vec3(1),smoothstep(1.,1.30,s));/* bluish where it thins */
 // The pink of the tear lake and the straw tint of the outer
 // corner spread a little into the white. Follow the lids as
 // the gaze moves. Leave clear cornea out of the tint.
 float inner=1.-smoothstep(.19,.89,C.z);
 wc*=mix(vec3(1),vec3(.985,.78,.73),inner);
 wc*=mix(vec3(1),vec3(1.,.94,.72),ear_);
 float sclera=smoothstep(.95-.05*so-fw,1.09+.08*so+fw,rim);
 a=mix(ic,wc,sclera);
 // ---- the shade they lie in. The lid stands before the ball like a roof, the lashes before that like a hedge.
 float hedge=min(1.5,lashScreen_.x);
 float roof=mix(.30,1.,eyR(up,.085+.035*hedge)),sill=mix(.66,1.,eyR(low,.045));
 float contact=exp(-up/.055),fringe=exp(-up/.19)*(.55+.45*hedge);/* close under the edge the ball lies in the shade of the lid itself, a little lower in that of the lashes */
 float shade=max(roof*sill*(1.-.30*ear_*lashScreen_.y)*(1.-.12*nose_),.24)*(1.-.62*contact)*(1.-.34*fringe)*mix(1.,.66,smoothstep(1.25,1.92,C.z))*mix(.80,1.,smoothstep(.06,.36,C.z));
 shade*=1.-sclera*(.36*exp(-up/.255)+.05*inner+.06*ear_);
 a*=shade;a=mix(a,a*vec3(1.05,.93,.88),(1.-shade)*.8);/* and what light comes there has been through skin */
 a=mix(a,eyeK[7].rgb*vec3(.80,.50,.44)*mix(1.,.45,eyeK[10].w),.12*smoothstep(1.35,1.98,C.z));
 // ---- the red body in the corner by the nose
 // The crescent fold runs into the lids above and below the small
 // rounded body. Its low point sits just below the middle of the slit.
 vec2 lq=p.xy/r*17.+70.;
 float lump=eyN(lq.x,lq.y,4096.,sd+71.);
 float bank=clamp((up-low)/max(.135,up+low)-.11,-1.,1.);
 float fold=C.z-.22*bank*bank+.021*bank+.038*(lump-.5);
 float lake=1.-smoothstep(.02,.205,fold);
 float lip=eyB((fold-.135)/.079);
 a=mix(a,eyeK[7].rgb*vec3(1.,.70,.63)*mix(1.,.50,eyeK[10].w)*(.90+.28*lump+.20*lip)*mix(.86,1.,roof),.80*lake);
 // ---- the water on the edge of the lower lid
 float line=.60*(1.-smoothstep(.003,.026,C.y))*smoothstep(.98,1.15,s)/* on the clear front it would stand as a grey patch */*smoothstep(.55,.95,C.z)*(1.-ear_)*smoothstep(.35,.76,eyN(50.+dot(d,A)*79.,1.,4096.,sd+41.));
 n=normalize(A*ne.x+B*ne.y+G*ne.z);if(line>0.)n=normalize(n+B*.35*line);
 if(lake>.01)n=normalize(n+1.0*lake*(A*(lump-eyN(lq.x+.35,lq.y,4096.,sd+71.))+B*(lump-eyN(lq.x,lq.y+.35,4096.,sd+71.))));/* a soft wet lump */
 // Short reflections on the wet crescent. Use the distances from
 // both lids so they stay in the corner when the gaze moves.
 float drops=0.;
 if(C.z<.44){
  for(int j=0;j<3;j++){
   float k=float(j),seed=sd+17.*eyeK[2].w;
   float x=.033+.049*k+.022*eyH(vec3(seed,k,11.));
   float y=.05+.41*eyH(vec3(seed,k,19.));
   float spot=eyB(length((vec2(C.z,bank)-vec2(x,y))/vec2(.029,.136)));
   drops=max(drops,spot*(1.15-.19*k));
  }
  drops*=smoothstep(.015,.09,up+low);
 }
 float moist=max(line*waterline_*.30,max(drops,.16*lake*smoothstep(.50,.75,lump+.09*lip)));sh=moist>.01?2.+moist:smoothstep(.95,1.18,s)-brown*(1.-smoothstep(.85,.95,s));
 rr=C.x;T=(A*q.x+B*q.y)*(1.-smoothstep(.98,1.08,s));
}`
/* What one lamp does there. The white is milk: light that falls on one side comes out on the other too. In the iris it gathers on the side away from the lamp. */
SI.shade.photoEyeLight=`
void eyeLight(vec4 T,vec3 N,vec4 AL,vec3 dir,float nl,float key,out float d,out float sp){float q=length(T.xyz);sp=0.;d=max(0.,(nl+.35)/1.82);
 if(q>.001){float ql=dot(T.xyz,dir),gl=(nl-ql*.667)/sqrt(1.-min(.8,q*q*.444)),c=-ql;d=mix(d,max(0.,(gl+.20)/1.44)*(.80+1.3*pow(max(0.,c),1.3)-.45*max(0.,-c)),smoothstep(0.,.10,q));}}`
/* d: light taken up here, sp: light thrown back. T.xyz: place on the iris (0 on the white), T.w: how far below the upper lid, AL.w: how much of the window is mirrored; key > 0: this lamp is a piece of the window. */
SI.shade.eyeLight=`
void eyeLight(vec4 T,vec4 N,vec4 AL,vec3 dir,float nl,float key,out float d,out float sp){float q=length(T.xyz),s=max(0.,dir.y)/max(.25,nl);d=max(0.,(nl+.30)/1.69);
 if(q<.001)d=mix(d,max(0.,(nl+.65)/2.15),.75);/* the white is milk glass: what falls on one side of it comes out on the other too */
 if(q>.001){float ql=dot(T.xyz,dir),gl=(nl-ql*.667)/sqrt(1.-min(.8,q*q*.444)),c=-ql;d=mix(d,max(0.,(gl+.30)/1.69)*(.86+2.1*pow(max(0.,c),1.4)-.62*max(0.,-c)),smoothstep(0.,.10,q));}
 // the lid stands before the ball like a roof, and the lashes before that like a hedge
 // The iris receives some scattered light under the upper
 // fringe, even where individual lashes cut off the lamp.
 float lid=smoothstep(-.03,.065,T.w-.13*s),lash=1.-mix(.24,.46,1.-smoothstep(.0,.02,q))*(1.-smoothstep(.0,.08+.44*s,T.w))*step(.001,s);float w=1.-smoothstep(0.,.02,q);/* on the white less: the lids throw their own shade (scene.js), and never black, because it throws much of what it gets about in there */d*=mix(mix(.38,.52,w),1.,lid)*mix(lash,1.,.35*w)*mix(mix(.66,.74,w),1.,smoothstep(-.02,.30,T.w));sp=key>0.?AL.w*.82*mix(.12,1.,lid):0.;}`
}
