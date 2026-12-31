/* WHAT FILM, PLATE AND PAPER MAKE OF THE LIGHT. X (photo.js: light, before anything has caught it) goes in, the finished thing one holds in the hand comes out.

     SI.photo.develop(X, stock, seed) -> canvas        X: an exposure, or a list of them where a sheet holds several pictures (a strip from a booth)
     SI.photo.layout(stock, W, H) -> {w, h, px, org, size, wins: [[x, y, w, h], ...], um}      where on a sheet of W x H pixels the pictures lie: how large an exposure has to be
     SI.photo.meter(col, stock) -> how much of a white card's effect that colour has on this emulsion        SI.photo.opened(col, stock) -> stops a photographer gives more for such skin

   One model for all of them, and a stock is a list of numbers for it. Densities are decadic (1 = a tenth of the light), x = log10 of the light beside a grey card of 18 %, sizes on the film in thousandths of a mm (um), of things in mm.
     sens    which colours the emulsion sees: a name out of SENS, or three of them for the layers that make cyan, magenta and yellow dye. The light of a pixel is spread over eight bands from 380 to 660 nm and weighed with them.
     format  [w, h] mm of the picture on the film: this and nothing else decides how fine the grain is on the sheet            flip   the picture is the wrong way round (a plate that was itself in the camera)
     face    how bright the lit side of a face is wanted beside a white card (.52)                                             give   0..1 how much of what a dark skin throws back less the photographer makes up with more light
     ev      stops the film gets more than it should; a negative is printed right again, a slide is not                       balance  0..1 how much of the colour of the light is taken out (a printer's filters)
     soft    [in the middle, in the corner] um: what lens, film and enlarger together smear                                    halo   {share: [r, g, b], um} light thrown back from behind the film         flare  0..1 light astray in the lens
     film    {g, a, t, b, s, min}   the characteristic curve: slope g between a toe at a (t: how soft) and a shoulder at b (s: how soft). pos: more light, less density. inter: how much the layers hold each other back.
             slow: stops the shadows lose in a long exposure
     grain   {rms, um}   rms granularity as the makers give it (thousandths, through a hole of 48 um at density 1); um: size of a grain or dye cloud
     paper   {g, a, t, b, s, min, mid}   the same curve for what it is printed on; the printer sets the lamp so that a grey card comes out with the density mid (three numbers: a print that leans to a colour)
     tone    {low, high}  silver: how much of its density counts for red, green and blue, where it is thin and where it is thick          dyes   three rows: what the three dyes take from red, green and blue
     base    colour of the bare paper          light  the lamp behind a slide                                                  veil   light the surface throws back over everything
     age     {fade, keep: [c, m, y], stain: [r, g, b], leak, uneven, pod}                                                      kind   'silver' | 'dye' | 'plate' (silver on metal, collodion on iron) | 'starch' (autochrome)
     mount   {id, size: [w, h] mm, wins: [[x, y, w, h], ...] mm, margin | near: [w, h] mm shown, ...}: what the picture is fixed to, see MOUNTS
   Sources and years: docs/craft/photograph.md. Everything here is the same for every seed but where the grains, the dust and the wear lie. */
{
const{clamp,mix,linear,random}=SI,PH=SI.photo??={},P=SI.px,hash=(a,b)=>SI.support.hash(a,b)/* it is loaded later */
// ---------------------------------------------------------------- which light an emulsion sees
/* What light a pixel holds in each band, told from its red, green and blue: powers of them, straight lines in the logarithm between 455, 545 and 610 nm. Beyond these a colour that falls goes on falling, as skin, hair and yellow cloth do towards the violet; one that rises nearly stops (REST of it), as red and blue dyes do.
   Four numbers for each band: powers of red, green and blue, and how far beyond the red (more than 0) or the blue (less) it lies. */
const NM=[380,420,460,500,540,580,620,660],MAKE=NM.map(l=>{if(l<455)return[0,0,1,-1.2*(455-l)/90];if(l<545){const t=(l-455)/90;return[0,t,1-t,0]}if(l<610){const t=(l-545)/65;return[t,1-t,0,0]}return[1,0,0,.55*(l-610)/65]}),REST=.35,on=(a,b)=>a>b?REST*(a-b):a-b
const SENS=PH.sens={
 collodion:[1,1,.55,.08,.004,0,0,0],/* wet plate, tintype: nothing beyond 530 nm */
 iodised:[.9,1,.7,.20,.03,0,0,0],/* daguerreotype, with bromine */
 dry:[.8,1,.9,.35,.05,0,0,0],
 ortho:[.7,.9,.85,.5,.9,.45,.02,0],
 pan:[.5,.8,.85,.80,.85,.9,.9,.35],
 negB:[.3,.9,1,.12,0,0,0,0],negG:[.02,.03,.06,.35,1,.42,.01,0],negR:[0,0,0,.02,.06,.25,.9,1],
 slideB:[.2,1,.5,.12,.01,0,0,0],slideG:[0,0,.01,.18,1,.55,.01,0],slideR:[0,0,0,0,.02,.2,.9,1],
 /* behind a grain of starch, through the yellow filter on the lens */starchR:[0,0,0,0,.03,.6,1,.8],starchG:[0,0,.05,.55,1,.42,.03,0],starchB:[.2,.7,1,.6,.06,0,0,.10]}
const threeOf=s=>Array.isArray(s)?s:[s,s,s],weights=s=>{const k=SENS[s]||SENS.pan,sum=k.reduce((a,b)=>a+b,0);return k.map(v=>v/sum)}
const bands=PH.bands=rgb=>{const top=Math.log(Math.max(...rgb,1e-5)),l=rgb.map(v=>Math.max(Math.log(Math.max(v,1e-5)),top-3.7));return MAKE.map(m=>Math.exp(m[0]*l[0]+m[1]*l[1]+m[2]*l[2]+Math.abs(m[3])*(m[3]>0?on(l[0],l[1]):on(l[2],l[1]))))}
PH.feels=(rgb,sens)=>{const b=bands(rgb);return threeOf(sens).map(s=>weights(s).reduce((a,w,i)=>a+w*b[i],0))}
PH.meter=(col,stock)=>{const[r,g,b]=PH.feels(typeof col==='string'?linear(col):col,stock.sens);return .3*r+.6*g+.1*b}
/* How long he exposes. A plate that sees only blue finds any face dark, and every photographer gave it more, so that a face came out lighter than a grey card: the same for all sitters. The darkest skin throws back a thirteenth of what the fairest
   does, for such a plate a twentieth: who knew his trade opened the lens further and brought the light round. Half of the difference is made up (give; less where a pale print lifts every dark anyway); the other half is the person. */
const FAIR='#d9ab90';PH.opened=(col,stock)=>{const usual=PH.meter(FAIR,stock);return Math.log2((stock.face??.52)/usual)+clamp((stock.give??.5)*Math.log2(usual/Math.max(.004,PH.meter(col,stock))),-.45,stock.most??1.6)}
const EXPOSE=`uniform vec4 make[8],feel[8];uniform vec3 bal;uniform float gain;uniform bool flip;
vec4 at(ivec2 q){if(flip)q.x=textureSize(src,0).x-1-q.x;vec4 v=texelFetch(src,q,0);vec3 l=log(max(v.rgb*bal,1e-5)),s=vec3(0);l=max(l,vec3(max(l.x,max(l.y,l.z))-3.7));vec2 d=vec2(l.x,l.z)-l.y;d=mix(d,d*.35,step(0.,d));for(int i=0;i<8;i++)s+=feel[i].rgb*exp(dot(make[i].xyz,l)+max(make[i].w,0.)*d.x+max(-make[i].w,0.)*d.y);return vec4(min(s*gain,vec3(400.)),v.a);}`
// ---------------------------------------------------------------- curves
const soft=(v,k)=>v/k>30?v:k*Math.log(1+Math.exp(v/k))
const bend=PH.bend_=(x,c)=>c.g*(soft(x-c.a,c.t)-soft(x-c.b,c.s))
const BEND=`vec3 soft3(vec3 v,float k){vec3 z=v/k;return mix(k*log(1.+exp(min(z,30.))),v,step(30.,z));}
/* c: slope, toe, softness of the toe, shoulder; d: softness of the shoulder, least density */
vec3 bend(vec3 x,vec4 c,vec2 d){return c.x*(soft3(x-c.y,c.z)-soft3(x-c.w,d.x))+d.y;}`
const filmAt=(x,f)=>{x-=(f.slow||0)*.301*soft(-x-.3,.2);return bend(f.pos?-x:x,f)+(f.min||0)}
/* The lamp of the enlarger: so bright that a grey card comes out with the density asked for. */
const lamp=(paper,D,mid)=>{let lo=-3,hi=6;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(bend(m-D,paper)+(paper.min||0)<mid)lo=m;else hi=m}return(lo+hi)/2}
/* PH.through(stock, x) -> density of the finished picture for a grey light x stops from a grey card: for tests and for whoever makes a stock */
PH.through=(stock,stops)=>{const f=stock.film,x=stops*.30103,ev=(stock.ev||0)*.30103;if(!stock.paper)return filmAt(x+ev,f);const D0=filmAt(ev,f),m=Array.isArray(stock.paper.mid)?stock.paper.mid[1]:stock.paper.mid;return bend(lamp(stock.paper,D0,m)-filmAt(x+ev,f),stock.paper)+(stock.paper.min||0)}
// ---------------------------------------------------------------- film
const SPREAD=`uniform vec3 halo_;uniform float flare,rim;
vec4 at(ivec2 q){vec4 a=texelFetch(near_,q,0);if(rim>0.){vec2 p=(vec2(q)+.5)/vec2(textureSize(near_,0))*2.-1.;a=mix(a,texelFetch(far_,q,0),smoothstep(.10,1.5,dot(p,p))*rim);}vec3 h=texelFetch(back_,q,0).rgb,w=texelFetch(wide_,q,0).rgb;return vec4(mix(a.rgb,w,flare)+h*halo_,a.a);}`
/* light that came in where it should not: a line along one side */
const LEAK=`uniform vec4 leak;uniform vec3 leakCol;vec3 leaked(vec2 u){if(leak.x<=0.)return vec3(0);float s=leak.y<.5?u.x:leak.y<1.5?1.-u.x:leak.y<2.5?u.y:1.-u.y,l=leak.y<1.5?u.y:u.x;float w=leak.z*(.35+1.3*n2(nz,vec2(l*3.1+5.,leak.w)));float v=exp(-s/max(w,1e-3)*3.);return leakCol*leak.x*v*v*(.6+.8*n2(nz,vec2(l*9.,leak.w+3.)));}`
const LOOKS=`uniform vec3 low,high,rowR,rowG,rowB,keep,stain,base,lit;uniform float fade,veil;uniform bool dyed;
vec3 seen(vec3 D){if(dyed){D=max(D,0.)*keep;D=vec3(dot(rowR,D),dot(rowG,D),dot(rowB,D));}else{float d=max(D.x,0.);/* silver goes first where it lies thinnest */d*=1.-fade*(.60*exp(-d*2.0)+.25);D=d*mix(low,high,smoothstep(0.,1.5,d));}return base*lit*exp(-2.302585*(D+stain))+veil;}`
const DEVELOP=BEND+LEAK+LOOKS+`uniform vec4 fc;uniform vec2 fd;uniform vec4 pc;uniform vec2 pd;uniform vec3 off,sigma;uniform float inter,slow,uneven,frame_;uniform bool pos,paper;uniform vec4 pod;
vec4 at(ivec2 q){vec2 S=vec2(textureSize(E,0)),u=(vec2(q)+.5)/S;vec4 e=texelFetch(E,q,0);vec3 l=e.rgb+leaked(u);vec3 x=log(max(l,1e-5)/.18)*.4342945;if(slow>0.)x-=slow*.30103*soft3(-x-.3,.2);
 if(uneven>0.)x+=uneven*((n2(nz,u*vec2(2.6,3.1)+9.)-.5)+.5*(n2(nz,u*vec2(7.,8.5)+3.)-.5)+.8*frame_*(length(u*2.-1.)-.75));
 vec3 D=bend(pos?-x:x,fc,fd);if(inter>0.){float m=(D.x+D.y+D.z)/3.;D+=inter*(D-m);}
 D+=texelFetch(N,q,0).rgb*sigma*sqrt(max(D,.03));
 if(pod.x>0.){/* a pod of paste is pressed out between two rollers: long faint streaks the way it ran, less of it at the far edge and in the corners */float run=n2(nz,vec2(u.x*34.,u.y*1.6))-.5+.6*(n2(nz,vec2(u.x*90.,u.y*2.7+5.))-.5),far=smoothstep(.90,1.,1.-u.y+.04*(n2(nz,vec2(u.x*6.,2.))-.5)),side=smoothstep(.955,1.,abs(u.x*2.-1.));D+=pod.x*(vec3(.012,.011,.016)*run-vec3(.05,.10,.22)*far*pod.y-vec3(.10,.06,.02)*side*pod.z);}
 if(paper)D=bend(off-D,pc,pd);
 return vec4(seen(D),e.a);}`
/* Silver on metal and collodion on iron. The picture is a whitish deposit; where there is none, one looks at the plate: a mirror that shows the dark of the room, or black lacquer. */
const PLATE=`uniform vec4 body;/* most of it, middle (x), slope, where too much light turns it over */uniform vec3 white,dark,blue;uniform float sheen,tarnish,rub,uneven,frame_;uniform vec3 oval;uniform vec4 cheek[2];uniform vec3 pink;
vec4 at(ivec2 q){vec2 S=vec2(textureSize(E,0)),u=(vec2(q)+.5)/S,z=u*2.-1.;vec4 e=texelFetch(E,q,0);float x=log(max(e.r,1e-5)/.18)*.4342945;
 float f=(n2(nz,u*vec2(2.2,2.7)+9.)-.5)+.5*(n2(nz,u*vec2(6.,7.5)+3.)-.5);x+=uneven*(f+.6*frame_*(length(z)-.7));
 float c=body.x*max(0.,1./(1.+exp(-2.302585*body.z*(x-body.y)))-.03)/.97;float over=smoothstep(body.w,body.w+.7,x);c*=1.-.30*over;c*=1.+texelFetch(N,q,0).r;
 vec3 w=mix(white,blue,over*.8);
 for(int i=0;i<2;i++){if(cheek[i].z<=0.)continue;vec2 d=(vec2(q)+.5-cheek[i].xy)/cheek[i].z;float t=exp(-dot(d,d)*1.6)*cheek[i].w*smoothstep(.12,.45,c)*(.75+.5*n2(nz,vec2(q)*.11));w=mix(w,pink,t);}
 /* the way the plate was polished */float line=sheen*(n2(nz,vec2(u.x*3.,float(q.y)*.55))-.5+.5*(n2(nz,vec2(u.x*1.4+9.,float(q.y)*.23))-.5));vec3 m=dark*(1.+line+.9*sheen*smoothstep(-.6,1.1,-z.y*.8+.5*z.x));
 vec3 o=w*c+m*(1.-c/body.x*.85);
 if(tarnish>0.){/* silver sulphide grows from the opening of the mat inwards; as thin as a soap bubble it shows its colours one after the other */float d=oval.x>.5?length(z/(oval.yz+1e-4)):max(abs(z.x),abs(z.y));float t=tarnish*(170.*pow(smoothstep(.62,1.04,d+.10*(f+(n2(nz,u*14.)-.5)*.5)),1.6)+26.*smoothstep(.30,.75,f+.42)+5.);vec3 ph=6.28318*2.*2.4*t/vec3(610.,545.,455.);vec3 k=mix(vec3(1),.5+.5*cos(ph),.62)*exp(-t/vec3(900.,620.,420.));o*=k;}
 if(rub>0.){/* where a finger or a sleeve went over it: patches without an edge, of many fine strokes one way */vec2 r=mat2(.93,.37,-.37,.93)*u;float a=n2(nz,r*vec2(3.1,4.3)+20.)*.6+n2(nz,r*vec2(7.,9.)+4.)*.4,s=smoothstep(.56,.86,a)*(.25+.75*smoothstep(.35,.85,n2(nz,vec2(r.x*26.,r.y*310.))*.6+n2(nz,vec2(r.x*61.,r.y*640.))*.4))*rub;o=mix(o,m,s*.55);}
 return vec4(o,e.a);}`
/* A film of dyed starch before the emulsion: every grain lets one colour through, and what lies behind it was exposed through the same grain. So many grains to a pixel, how many of each is chance; where one can see them they stand for themselves. */
const STARCH=BEND+LOOKS+`uniform vec4 fc;uniform vec2 fd;uniform float grains,uneven;uniform mat3 dye;uniform vec3 share_;uniform sampler2D nzr;
vec4 at(ivec2 q){vec2 S=vec2(textureSize(E,0)),u=(vec2(q)+.5)/S;vec4 e=texelFetch(E,q,0);vec3 x=log(max(e.rgb,1e-5)/.18)*.4342945+uneven*((n2(nz,u*vec2(2.6,3.1)+9.)-.5)+.5*(n2(nz,u*vec2(7.,8.5)+3.)-.5));
 vec3 D=bend(-x,fc,fd);vec3 T=exp(-2.302585*(D*keep));vec3 n=texelFetch(N,q,0).rgb;/* three shares that always make one: what one colour has more, the others have less */n-=share_*(n.x+n.y+n.z)/1.;vec3 s=max(share_+n*sqrt(share_*(1.-share_)/grains),0.);s/=s.x+s.y+s.z;
 return vec4(base*lit*(dye*(T*s))*exp(-2.302585*stain)+veil,e.a);}`
// ---------------------------------------------------------------- what the picture is fixed to
/* One program for each. P: mm from the upper left corner of the thing; w0, w1: the window; S: its size. rr: how far outside a rectangle with round corners. */
const SHEET=`uniform vec4 win;uniform vec2 org,S;uniform float px,wear,years;uniform vec3 paper_,under;uniform vec4 k0,k1;
float rr(vec2 p,vec2 a,vec2 b,float r){vec2 h=(b-a)*.5,z=abs(p-a-h)-h+r;return length(max(z,0.))+min(max(z.x,z.y),0.)-r;}
float el(vec2 p,vec2 c,vec2 h){vec2 z=(p-c)/h;float l=length(z);return(l-1.)*l/max(length(z/h),1e-4);}
float cv(float d){return clamp(.5-d*px,0.,1.);}
float nse(vec2 p){return n2(nz,p)*.55+n2(nz,p*2.13+7.3)*.30+n2(nz,p*4.71+3.1)*.15;}
float inked(ivec2 q){return texelFetch(ink,q,0).r;}
vec3 pic_(ivec2 q){return texelFetch(pic,clamp(q-ivec2(win.xy),ivec2(0),ivec2(win.zw)-1),0).rgb;}
vec3 lies(vec2 p){/* what it lies on, a little lighter towards the window */return under*(1.+.07*(nse(p*.021)-.5)+.03*(n2(nz,p*3.1)-.5))*(1.10-.20*smoothstep(-20.,140.,p.x*.4+p.y));}
/* its shadow there: hard near the edge, wide and faint further off */
float shadow(float d,float d2){return(1.-.42*exp(-max(d2,0.)/.9)*step(0.,d))*(1.-.20*exp(-max(d2,0.)/4.));}
vec3 made(ivec2 q,vec2 p,vec2 w0,vec2 w1);
vec4 at(ivec2 q){vec2 p=(vec2(q)+.5-org)/px;vec3 c=made(q,p,(win.xy-org)/px,(win.xy+win.zw-org)/px);uint s=seeded(uint(q.x),uint(q.y),77u);return vec4(enc(c)+(rnd(s)-.5)/255.,1);}
`
const MOUNTS=PH.mounts={
/* nothing: the picture alone */
none:`vec3 made(ivec2 q,vec2 p,vec2 w0,vec2 w1){return pic_(q)*(1.-min(1.,inked(q))*.9)+max(0.,-inked(q))*.55;}`,
/* A sheet of photographic paper. k0: radius of its corners, gloss, width of the black line of a filed carrier, deckle. ink > 0 something written or a hair of dust (light) when below 0 */
print:`vec3 made(ivec2 q,vec2 p,vec2 w0,vec2 w1){float edge=k0.w>0.?k0.w*(abs(fract((p.x<1.||p.x>S.x-1.?p.y:p.x)/1.9+.2*n2(nz,p*.7))-.5)*1.2+.5*n2(nz,p*1.7)-.4):0.,cr=0.;
 vec2 c0=min(p,S-p);float corner=max(0.,1.-length(c0)/(5.+9.*wear));float d=rr(p,vec2(0),S,k0.x)+edge+wear*(.55*n2(nz,p*.35+k1.w)+.25*n2(nz,p*1.1))*corner*corner;
 vec3 g=lies(p)*shadow(d,rr(p-vec2(.5,.8),vec2(0),S,k0.x));if(d>1.)return g;
 vec3 b=paper_*(1.+.010*(nse(p*4.)-.5)+.006*(n2(nz,p*19.)-.5));float in_=cv(rr(p,w0,w1,0.));vec3 c=mix(b,pic_(q),in_);
 if(k0.z>0.){float l=rr(p,w0,w1,.2)+(nse(p*vec2(.9,.9))-.5)*k0.z*.55;c=mix(c,vec3(.010,.009,.008),cv(l-k0.z)*(1.-in_));}
 float t=inked(q);c=t>0.?c*mix(vec3(1),k1.rgb,min(1.,t)):c+(paper_*.8-c)*min(1.,-t);
 /* rubbed corners and edges, soft folds at the corners */float r=wear*smoothstep(.45,.95,n2(nz,p*2.3)*.6+corner*1.1);c=mix(c,paper_*vec3(.80,.78,.74),clamp(r,0.,.7));float rim=exp(-max(-d,0.)/.35);c*=1.-.10*rim;
 for(int i=0;i<2;i++){float s=float(i)*2.-1.;vec2 o=i==0?vec2(S.x-p.x,p.y):vec2(p.x,S.y-p.y);float l=(o.x*.8+o.y*(.7+.2*s))-(7.+5.*n2(nz,vec2(float(i)*3.7+k1.w,1.)))-1.2*(n2(nz,vec2(o.x*.3,float(i)*9.))-.5);cr+=exp(-l*l*12.)*smoothstep(.35,.75,wear)-.6*exp(-(l-.35)*(l-.35)*6.)*smoothstep(.35,.75,wear);}c=c*(1.-.10*max(0.,-cr))+paper_*.22*max(0.,cr);
 /* gloss: the window of the room, very faint */c+=k0.y*.012*smoothstep(.25,.75,nse(p*.012+vec2(p.y,-p.x)*.004));
 return mix(g,c,cv(d));}`,
/* Instant film. k0: radius of the frame, radius of the window, how glossy the frame, how warm the frame has become. The frame is folded round the picture, whose front is a sheet of clear film. */
instant:`vec3 made(ivec2 q,vec2 p,vec2 w0,vec2 w1){float d=rr(p,vec2(0),S,k0.x);vec3 g=lies(p)*shadow(d,rr(p-vec2(.6,1.1),vec2(0),S,k0.x));if(d>1.)return g;
 vec3 b=paper_*(1.+.014*(nse(p*1.2)-.5)+.012*(n2(nz,p*9.)-.5)*(1.-k0.z));b*=mix(vec3(1),vec3(.96,.88,.70),k0.w*(.55+.6*nse(p*.05)+.25*smoothstep(6.,0.,min(min(p.x,S.x-p.x),min(p.y,S.y-p.y)))));
 float foot=w1.y,e=rr(p,w0,w1,k0.y);/* the pod lies folded in the foot: two soft steps across */float y=(p.y-foot)/(S.y-foot);if(y>0.){float a=y-.16-.01*(n2(nz,vec2(p.x*.2,1.))-.5),z=y-.93;b*=1.-.035*exp(-a*a*900.)+.03*exp(-(a-.03)*(a-.03)*900.)-.03*exp(-z*z*1500.);}
 b*=1.-.16*exp(-max(e,0.)/.14)-.04*exp(-max(e,0.)/.8);
 vec3 c=pic_(q);/* the frame stands over it: a line of shadow above and at the left, a line of light below */float hi=rr(p-vec2(.28,.42),w0,w1,k0.y);c*=1.-.38*(1.-smoothstep(-.55,.10,-hi));c+=.018*smoothstep(-.30,-.05,rr(p+vec2(.10,.16),w0,w1,k0.y));
 c+=.004+.011*smoothstep(.45,.8,nse(p*.014+vec2(p.y,-p.x)*.006));float t=inked(q);c+=vec3(.5)*max(0.,-t);b*=1.-.85*max(0.,t);
 c=mix(b,c,cv(e));/* handled: dull prints of fingers at the foot, soft corners */c*=1.-.10*wear*smoothstep(.55,.85,nse(p*.11+3.))*smoothstep(-2.,8.,e)-.12*exp(-max(-d,0.)/.22);
 return mix(g,c,cv(d));}`,
/* A thin print pasted on card. k0: radius of the card, kind of line round it (0 none, 1 red, 2 gold), foxing. ink: the name of the studio, not to be read */
card:`vec3 made(ivec2 q,vec2 p,vec2 w0,vec2 w1){vec2 c0=min(p,S-p);float corner=max(0.,1.-length(c0)/(4.+4.*wear)),d=rr(p,vec2(0),S,k0.x)+wear*.55*smoothstep(.5,.9,n2(nz,p*1.7))*corner;vec3 g=lies(p)*shadow(d,rr(p-vec2(.5,.9),vec2(0),S,k0.x));if(d>1.)return g;
 vec3 b=paper_*(1.+.03*(nse(p*.09)-.5)+.022*(n2(nz,p*7.)-.5)+.014*(n2(nz,p*17.)-.5));float in_=cv(rr(p,w0,w1,.15)+.05*(n2(nz,p*.8)-.5));
 float a=-rr(p,vec2(0),S,k0.x),l1=exp(-pow((a-1.45)/.09,2.)),l2=exp(-pow((a-2.05)/.20,2.));if(k0.y>.5){vec3 t=k0.y<1.5?vec3(.40,.055,.035):vec3(.52,.36,.13)*(1.+.5*(n2(nz,p*5.)-.5));float worn=.72+.4*n2(nz,p*2.1);b=mix(b,t,clamp((l1+l2)*worn*(1.-in_),0.,.92));}
 float t=inked(q);b*=mix(vec3(1),k1.rgb,clamp(t,0.,1.));/* the print is as thin as skin; its edge throws no more than a hair of shadow, and has yellowed */float e=rr(p,w0,w1,.15);b*=1.-.22*exp(-max(rr(p-vec2(.06,.10),w0,w1,.15),0.)/.10);vec3 c=pic_(q)*(1.+.030*(n2(nz,p*13.)-.5)+.02*(n2(nz,p*vec2(29.,23.))-.5));c*=mix(vec3(1),vec3(.93,.86,.74),.55*smoothstep(-1.6,0.,e+.8*(nse(p*.7)-.5)));c+=max(0.,-t)*vec3(.30,.26,.19);
 c=mix(b,c,in_);
 /* rust-brown spots, a few large and many small, each with a dark heart */if(k0.z>0.){float f=0.;for(int i=0;i<2;i++){vec2 z=p/(i==0?6.5:2.3);vec2 i0=floor(z);for(int m=0;m<9;m++){vec2 h=i0+vec2(m%3-1,m/3-1);uint s=seeded(uint(int(h.x)+900),uint(int(h.y)+900),uint(i)+uint(k1.w));float a=rnd(s);vec2 o=h+vec2(rnd(s),rnd(s))-z;float r=(.04+.16*rnd(s))*(.7+.6*n2(nz,p*1.9));if(a<k0.z*(i==0?.20:.12))f+=.9*exp(-dot(o,o)/(r*r))*(.5+.5*rnd(s));}}c*=mix(vec3(1),vec3(.74,.55,.34),min(f,.75));}
 float rub=clamp(wear*(corner*1.2+.7*exp(-max(-d,0.)/.5))*smoothstep(.3,.8,n2(nz,p*2.9)),0.,.85);c=mix(c,paper_*vec3(.62,.54,.42),rub);c*=1.-.16*exp(-max(-d,0.)/.25);return mix(g,c,cv(d));}`,
/* A plate behind a mat of brass, in its case. k0: opening (0 an oval, 1 an arch, 2 square with cut corners), width of the bright edge, how dark the brass. */
case:`float hole(vec2 p,vec2 w0,vec2 w1){vec2 c=(w0+w1)*.5,h=(w1-w0)*.5;if(k0.x<.5)return el(p,c,h);if(k0.x<1.5){float r=h.x;float a=p.y<w0.y+r*.72?el(p,vec2(c.x,w0.y+r*.72),vec2(r,r*.72)):-1e3;return p.y<w0.y+r*.72?a:max(abs(p.x-c.x)-r,p.y-w1.y);}vec2 z=abs(p-c)-h;return max(max(z.x,z.y),(z.x+z.y)*.7071+h.x*.26);}
vec3 made(ivec2 q,vec2 p,vec2 w0,vec2 w1){float d=rr(p,vec2(0),S,1.2);vec3 g=lies(p)*shadow(d,rr(p-vec2(.7,1.3),vec2(0),S,1.2));if(d>1.)return g;float a=-d;
 /* the case: thin wood under dark leather */vec3 c=vec3(.040,.018,.011)*(1.+.8*(nse(p*1.1)-.5)+.5*(n2(nz,p*6.)-.5))+.03*exp(-pow((a-.7)/.35,2.));
 /* a soft strip of brass folded round the packet, pressed with small leaves */float i0=2.6,i1=k0.y+2.6;float strip_=cv(i0-a)*cv(a-i1);vec2 cc=min(p,S-p);float along_=cc.x<cc.y?p.y:p.x,m=(a-i0)/(i1-i0);float mid_=abs(m-.5)*2.,far_=abs(along_-(cc.x<cc.y?S.y:S.x)*.5),s=sin(far_*3.3-mid_*2.4),leaf=s*(1.-mid_*mid_),lx=cos(far_*3.3-mid_*2.4)*(1.-mid_*mid_);leaf+=.5*exp(-pow((mid_-.92)/.10,2.));vec3 br=vec3(.43,.27,.085)*(1.-.45*k0.z);float lit_=.60+.34*lx*(p.x<S.x*.5?1.:-1.)+.36*(.5-m)*(p.y<S.y*.5?1.:-1.)+.28*(nse(p*.06)-.5);c=mix(c,br*max(.12,lit_)*(1.+.22*leaf)+vec3(.30,.22,.10)*pow(max(0.,leaf*.5+.35+.4*lx),6.),strip_);
 /* the mat: flat brass, etched as fine as sand */float h=hole(p,w0,w1),mat_=cv(i1-a);vec3 b=vec3(.45,.295,.105)*(1.-.40*k0.z)*(.74+.34*nse(p*.028+vec2(p.x,-p.y)*.010)+.17*(n2(nz,p*6.3)-.5)+.12*(n2(nz,p*15.)-.5));b=mix(b,b*vec3(.70,.62,.55),.5*smoothstep(.50,.90,nse(p*.05+4.))+.55*smoothstep(.72,.90,nse(p*.55+2.)));b*=1.-.35*exp(-(a-i1)/.5);
 /* the bevel of the opening catches the light below and lies in the dark above */vec2 mid=(w0+w1)*.5;vec2 n=normalize(p-mid);float bev=exp(-pow((h-.55)/.42,2.));b*=1.-.35*exp(-max(h-1.1,0.)/.6);b=mix(b,vec3(.62,.44,.19)*(.62+.75*dot(n,vec2(.35,.90))),bev*.85);
 c=mix(c,b,mat_);vec3 z=pic_(q)*(1.-.75*exp(-max(-h,0.)/.45)*(.6+.4*step(dot(n,vec2(.35,.9)),0.)));float t=inked(q);z+=max(0.,-t)*vec3(.20,.21,.22);z*=1.-.8*max(0.,t);c=mix(c,z,cv(h)*mat_);
 /* the glass over all of it */c+=.004+.010*smoothstep(.5,.85,nse(p*.013+vec2(p.y,-p.x)*.005+2.));return mix(g,c,cv(d));}`,
/* A thin sheet of lacquered iron, cut with shears. k0: how much is cut off the corners, rust, how uneven the collodion runs at the edges */
tin:`float iron(vec2 p){float d=1e3;vec2 c=min(p,S-p);d=-min(c.x,c.y);for(int i=0;i<4;i++){vec2 f=vec2(i&1,i>>1),o=mix(p,S-p,f);float cut=k0.x*(.35+1.1*n2(nz,vec2(float(i)*5.3+k1.w,2.)));d=max(d,(cut-(o.x*(.8+.4*n2(nz,vec2(float(i)*3.1,k1.w)))+o.y))*.7071);}return d+.10*(n2(nz,p*.35)-.5);}
vec3 made(ivec2 q,vec2 p,vec2 w0,vec2 w1){float d=iron(p);vec3 g=lies(p)*shadow(d,iron(p-vec2(.35,.6)));if(d>1.)return g;
 float rim=min(min(p.x,S.x-p.x),min(p.y,S.y-p.y)),run=.30+k0.z*(3.2*smoothstep(.35,.85,nse(p*.055+1.))+.55*n2(nz,p*.33)+.25*n2(nz,p*1.3));vec2 o=vec2(p.x,S.y-p.y);/* it was held by one corner while the collodion was poured */float held=length(o*vec2(1.,1.15))-(2.+3.5*k0.z);
 vec3 lac=vec3(.022,.016,.013)*(1.+.5*(nse(p*.5)-.5));vec3 c=pic_(q);float on_=smoothstep(0.,.5,rim-run)*smoothstep(-.4,.5,held);c=mix(lac,c,on_);/* a thicker line where it ran together */c+=vec3(.055,.045,.034)*exp(-pow((rim-run-.35)/.28,2.))*smoothstep(-.4,.5,held);
 float t=inked(q);c=mix(c,vec3(.012),clamp(t,0.,1.)*.85);c+=max(0.,-t)*vec3(.11,.10,.085);
 /* bends in the sheet: a dull light on one side and a dark on the other */float bow=sin(p.y*.050+p.x*.018+k1.w)*.5+.6*(nse(p*.018+5.)-.5);c+=.012*max(0.,bow);
 /* rust where the lacquer broke: along the edge and at the corners */float r=k0.y*max(smoothstep(.60,.80,nse(p*.10+8.)*.55+.18*n2(nz,p*.9)+.34*exp(-rim/1.6)),.8*smoothstep(.80,.92,nse(p*.55+2.)));vec3 rust=mix(vec3(.16,.052,.016),vec3(.30,.13,.045),n2(nz,p*4.1));c=mix(c,rust*(.6+.7*n2(nz,p*9.)),clamp(r*1.3,0.,.92));c+=vec3(.05,.045,.04)*exp(-max(-d,0.)/.10);
 return mix(g,c,cv(d));}`,
/* A glass plate bound to a cover glass with black paper, light behind it. k0: width of the binding, radius of the mask */
glass:`vec3 made(ivec2 q,vec2 p,vec2 w0,vec2 w1){float d=rr(p,vec2(0),S,.3);vec3 g=under*(.75+.5*nse(p*.02));g*=shadow(d,rr(p-vec2(.4,.8),vec2(0),S,.3));if(d>1.)return g;
 float e=rr(p,w0,w1,k0.y)+.10*(n2(nz,p*.4)-.5);vec2 cc=min(p,S-p);vec3 b=vec3(.0105,.0100,.0098)*(1.+.7*(nse(p*.8)-.5)+.6*(n2(nz,p*11.)-.5));/* its folds at the corners, its worn edge */float fold=cc.x-cc.y;b+=.006*exp(-fold*fold*8.)*step(max(cc.x,cc.y),k0.x*1.3);b+=.020*exp(-pow((-d-.35)/.25,2.))*(.5+n2(nz,p*.9));b=mix(b,vec3(.17,.14,.10),wear*smoothstep(.80,.96,n2(nz,p*1.4)*.5+.62*exp(-max(-d,0.)/.7)));
 vec3 c=pic_(q);float t=inked(q);c*=1.-.92*max(0.,t);c+=max(0.,-t)*.5;/* light creeps in between the glasses */c*=1.-.25*exp(-max(-e,0.)/.5);c=mix(b,c,cv(e));c+=.004*smoothstep(.45,.8,nse(p*.013+vec2(p.y,-p.x)*.005));return mix(g,c,cv(d));}`,
/* A slide in its mount of card, on a light table. k0: radius of the window, how far the lines stand from the window, how bright the table. k1.rgb: the lines */
slide:`vec3 made(ivec2 q,vec2 p,vec2 w0,vec2 w1){float d=rr(p,vec2(0),S,1.4);vec3 g=vec3(k0.z)*(1.-.12*smoothstep(0.,60.,length(p-S*.5)));if(d>1.)return g;
 float e=rr(p,w0,w1,k0.x);vec3 b=paper_*(1.+.05*(nse(p*.7)-.5)+.05*(n2(nz,p*7.)-.5)+.03*(n2(nz,p*17.)-.5));/* two layers of card pressed together round the film */b*=1.-.05*exp(-pow((e-3.3)/.22,2.))+.05*exp(-pow((e-3.7)/.25,2.));b*=1.-.28*exp(-max(e,0.)/.12);
 float x=min(abs(p.x-(w0.x-k0.y)),abs(p.x-(w1.x+k0.y)));b=mix(b,k1.rgb,.85*cv(x-.12)*(.80+.25*n2(nz,p*3.)));float t=inked(q);b*=1.-(1.-vec3(.10,.10,.13))*clamp(t,0.,1.);
 b=mix(b,b*vec3(.86,.78,.62),wear*.6*smoothstep(.4,.8,nse(p*.09+2.)));vec3 c=pic_(q);c*=1.-.9*max(0.,-t);c*=1.-.5*exp(-max(-e,0.)/.14);c=mix(b,c,cv(e));return mix(g,c,cv(d));}`,
/* Four pictures on one strip of paper. k0: radius of the corners, white between them */
strip:`uniform vec4 w_[4];uniform vec4 cut_;vec3 frame(int i,ivec2 q){ivec2 z=clamp(q-ivec2(w_[i].xy),ivec2(0),ivec2(w_[i].zw)-1);return i==0?texelFetch(pic,z,0).rgb:i==1?texelFetch(pic1,z,0).rgb:i==2?texelFetch(pic2,z,0).rgb:texelFetch(pic3,z,0).rgb;}
float piece(vec2 p,int i){vec4 o=i==0?vec4(0,0,cut_.x,S.y):vec4(S.x-cut_.x,cut_.y,S.x,S.y+cut_.y);return rr(p,o.xy,o.zw,k0.x);}
vec3 made(ivec2 q,vec2 p,vec2 w0,vec2 w1){vec3 c=lies(p);bool two=cut_.x<S.x-.01;for(int i=0;i<(two?2:1);i++){float d=two?piece(p,i):rr(p,vec2(0),S,k0.x),d2=two?piece(p-vec2(.45,.7),i):rr(p-vec2(.45,.7),vec2(0),S,k0.x);c*=shadow(d,d2);if(d>1.)continue;vec3 b=paper_*(1.+.012*(nse(p*2.)-.5));for(int j=0;j<4;j++){if(two&&(j>>1)!=i)continue;vec2 a=(w_[j].xy-org)/px,z=a+w_[j].zw/px;float e=rr(p,a,z,k0.y);b=mix(b,frame(j,q),cv(e+.06*(n2(nz,p*.5+float(j))-.5)));}float t=inked(q);b=b*(1.-.9*max(0.,t))+paper_*.7*max(0.,-t);b+=.010*smoothstep(.3,.75,nse(p*.02+vec2(p.y,-p.x)*.006));b*=1.-.12*exp(-max(-d,0.)/.25);b=mix(b,paper_*.85,wear*smoothstep(.55,.95,n2(nz,p*2.7)*.6+.5*exp(-max(-d,0.)/.6)));c=mix(c,b,cv(d));}return c;}`,
/* A page of a passport with the photograph fixed in it. k0: way it is held (0 pasted, 1 eyelets), white border mm, how strong the pattern. k1.rgb the ink of the stamp; ink: the stamp, ink2: writing and lines */
passport:`vec3 made(ivec2 q,vec2 p,vec2 w0,vec2 w1){vec3 b=paper_*(1.+.03*(nse(p*.12)-.5)+.025*(n2(nz,p*8.)-.5));
 /* the net of fine waves that no forger was to copy */vec2 z=p+vec2(3.1,1.7);float g1=sin(z.y*5.6+2.4*sin(z.x*.55)+1.2*sin(z.x*1.31)),g2=sin(z.y*5.6-2.4*sin(z.x*.55+1.)+1.2*sin(z.x*1.31+2.)),g3=sin((z.x+z.y)*3.9+1.6*sin((z.x-z.y)*.62));float wv=smoothstep(.72,.98,g1)+smoothstep(.72,.98,g2)+.6*smoothstep(.8,.99,g3);b=mix(b,b*vec3(.70,.78,.80),k0.z*.55*min(1.,wv));
 float t2=texelFetch(ink2,q,0).r;b=mix(b,vec3(.055,.045,.050),clamp(t2,0.,1.)*.86);
 vec2 e0=w0-k0.y,e1=w1+k0.y;float d=rr(p,e0,e1,.4);b*=1.-.42*exp(-max(rr(p-vec2(.18,.30),e0,e1,.4),0.)/.28)*step(0.,d);vec3 f=vec3(.80,.79,.74)*(1.+.01*(nse(p*3.)-.5));vec3 c=mix(f,pic_(q),cv(rr(p,w0,w1,.0)));c*=1.-.14*exp(-max(-d,0.)/.18);c=mix(b,c,cv(d));
 float t=inked(q);c=mix(c,c*k1.rgb,clamp(t,0.,1.)*(.55+.5*n2(nz,p*2.3))*smoothstep(.10,.45,n2(nz,p*5.3+3.)+.25));
 if(k0.x>.5){for(int i=0;i<2;i++){vec2 o=i==0?vec2(e0.x+2.6,e0.y+2.6):vec2(e1.x-2.6,e1.y-2.6);float r=length(p-o),m=cv(r-1.75)*cv(.85-r);c*=1.-.35*exp(-max(length(p-o-vec2(.15,.25))-1.75,0.)/.25)*step(1.75,r);vec3 st=vec3(.42,.34,.20)*(.55+.75*smoothstep(-1.,1.,dot(normalize(p-o),vec2(-.5,-.85))*(r>1.3?1.:-1.)));c=mix(c,st,m);c=mix(c,vec3(.03),cv(r-.85));}}
 return c*(1.-.10*wear*smoothstep(.5,.8,nse(p*.05+1.)));}`}
// ---------------------------------------------------------------- lines: dust, scratches, letters nobody can read, stamps, figures
const FIGURES='1111110 0110000 1101101 1111001 0110011 1011011 1011111 1110000 1111111 1111011'.split(' ')/* seven bars: top, right above, right below, foot, left below, left above, middle */
const LETTERS={A:'0,0 .5,1 1,0;.2,.4 .8,.4',B:'0,0 0,1 .7,1 .9,.77 .7,.53 0,.53;.7,.53 1,.27 .75,0 0,0',C:'1,.85 .6,1 .2,.9 0,.5 .2,.1 .6,0 1,.15',D:'0,0 0,1 .6,1 1,.65 1,.35 .6,0 0,0',E:'1,0 0,0 0,1 1,1;0,.52 .8,.52',F:'0,0 0,1 1,1;0,.52 .8,.52',G:'1,.85 .6,1 .2,.9 0,.5 .2,.1 .6,0 1,.15 1,.45 .6,.45',J:'.8,1 .8,.25 .6,0 .25,0 .05,.25',L:'0,1 0,0 .9,0',M:'0,0 0,1 .5,.35 1,1 1,0',N:'0,0 0,1 1,0 1,1',O:'.5,1 .1,.8 0,.5 .1,.2 .5,0 .9,.2 1,.5 .9,.8 .5,1',P:'0,0 0,1 .75,1 1,.77 .75,.5 0,.5',R:'0,0 0,1 .75,1 1,.77 .75,.52 0,.52;.55,.52 1,0',S:'1,.88 .6,1 .15,.92 .1,.65 .5,.52 .95,.38 .9,.1 .4,0 0,.12',T:'0,1 1,1;.5,1 .5,0',U:'0,1 0,.25 .3,0 .7,0 1,.25 1,1',V:'0,1 .5,0 1,1',Y:'0,1 .5,.5 1,1;.5,.5 .5,0','0':'.5,1 .1,.8 0,.5 .1,.2 .5,0 .9,.2 1,.5 .9,.8 .5,1','1':'.2,.75 .55,1 .55,0','2':'0,.78 .3,1 .75,1 .95,.75 0,0 1,0','3':'.05,.9 .5,1 .9,.77 .45,.53 .95,.27 .5,0 0,.12','4':'.75,0 .75,1 0,.3 1,.3','5':'.9,1 .15,1 .1,.55 .6,.62 .95,.32 .55,0 0,.1','6':'.85,.95 .3,.8 0,.35 .35,0 .85,.12 .9,.45 .5,.6 .05,.4','7':'0,1 1,1 .35,0','8':'.5,.53 .1,.76 .5,1 .9,.76 .5,.53 .05,.26 .5,0 .95,.26 .5,.53','9':'.15,.05 .7,.2 1,.65 .65,1 .15,.88 .1,.55 .5,.4 .95,.6','.':'.4,0 .5,.08','-':'.1,.5 .9,.5',"'":'.4,1 .35,.75'}
/* strokes of handwriting on a square one letter wide, foot at 0, small letters half as high */
const SMALL=['0,.05 .05,.48 .10,.10 .26,0 .40,.16 .44,.48 .46,.10 .62,.05','0,.05 .06,.42 .08,0 .12,.34 .28,.50 .36,.34 .37,0 .42,.03 .56,.08','0,.05 .06,.42 .07,0 .12,.34 .24,.50 .30,.34 .31,0 .36,.34 .48,.50 .55,.32 .56,0 .72,.08','0,.05 .20,.26 .26,.42 .16,.50 .06,.30 .12,.06 .30,.02 .44,.12','0,.05 .24,.60 .25,1.02 .15,1.05 .10,.60 .12,.12 .24,0 .40,.10','.30,.42 .14,.50 .03,.28 .10,.04 .26,.14 .32,.44 .33,.10 .50,.06','.30,.42 .12,.50 .03,.26 .14,.06 .30,.40 .28,-.30 .14,-.55 .04,-.36 .30,-.05 .52,.10','0,.05 .10,.42 .14,.50 .18,.40 .30,.42 .30,.08 .46,.06','0,.05 .16,.94 .13,.40 .16,.04 .36,.10','0,.05 .12,.50 .14,.40 .24,.20 .16,.02 .04,.06 .40,.10'],
 CAPITAL=['.10,.92 .22,.98 .16,.50 .06,.02 .14,.40 .40,.98 .44,.40 .42,.04 .60,.10','.50,.86 .34,1 .08,.72 .06,.24 .26,0 .52,.16','.06,.90 .30,.98 .22,.40 .10,.02 .30,.02 .56,.18 .66,.10','.10,.84 .30,1 .52,.84 .30,.56 .10,.50 .40,.44 .46,.16 .20,0 .04,.12','0,.80 .20,.98 .24,.40 .18,.06 .36,.50 .56,.98 .54,.40 .60,.02 .80,.12']
/* a smooth line through points, n pieces for each */
const spline=(p,n)=>{const m=p.length/2,o=[],g=(i,k)=>p[Math.min(m-1,Math.max(0,i))*2+k];for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){const t=j/n;for(let k=0;k<2;k++){const a=g(i-1,k),b=g(i,k),c=g(i+1,k),d=g(i+2,k);o.push(b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a))))}}o.push(p[m*2-2],p[m*2-1]);return o},stretch=(w,n)=>w.flatMap((v,i)=>i<w.length-1?Array.from({length:n},(_,j)=>v+(w[i+1]-v)*j/n):[v])
const MONTHS=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']
/* A pen for SI.px.lines: line(points, widths) in pixels; v below 0 scratches light into it */
const pen=PH.pen=(v=1)=>{const L=[];return{L,v,line(p,w){for(let i=0;i+3<p.length;i+=2){const a=Array.isArray(w)||ArrayBuffer.isView(w)?(w[i/2]+w[Math.min(w.length-1,i/2+1)])/2:w;L.push(p[i],p[i+1],p[i+2],p[i+3],a,this.v)}},
 write(text,x,y,tall,w,{wide=.62,gap=.34,turn=0}={}){let s=0;const c=Math.cos(turn),n=Math.sin(turn);for(const ch of text){for(const l of(LETTERS[ch]||'').split(';')){if(!l)continue;const q=l.split(' ').flatMap(a=>{const[u,t]=a.split(',').map(Number),X=s+u*tall*wide,Y=-t*tall;return[x+X*c-Y*n,y+X*n+Y*c]});this.line(q,w)}s+=tall*(ch==='.'||ch==="'"?.35:wide+gap)}return s},
 /* Printed words that are none: letters without vowels, in any order. */
 type(x,y,len,tall,r,w,o={}){let s=0;const c=Math.cos(o.turn||0),n=Math.sin(o.turn||0);while(s<len-tall*2){let t='';for(let i=2+r()*6|0;i>=0;i--)t+='BCDFGJLMNPRSTV'[r()*14|0];const k=Math.min(t.length,Math.floor((len-s)/(tall*.96)));if(k<2)break;s+=this.write(t.slice(0,k),x+s*c,y+s*n,tall,w,o)+tall*.55}return s},
 /* A hand that wrote something: loops, humps and tails of letters in any order, leaning, on a line that wanders. */
 hand(x,y,len,tall,r,w){let s=0;const lean=.30+.25*r(),all=[],W=[];let end=0;const put=(l,k,big)=>{for(const q of l.split(' ')){const[u,v]=q.split(',').map(Number),V=v*tall*(big||1),U=u*tall*k*(big||1);all.push(x+s+U+V*lean,y-V+Math.sin((s+U)*.9/tall)*tall*.03-(s/len)*tall*.18);W.push(w*(.62+.55*r()))}end=Number(l.split(' ').pop().split(',')[0])*tall*k*(big||1)};put(CAPITAL[r()*CAPITAL.length|0],1,1.25);s+=end;let n=3+r()*6|0;const flush=()=>{if(all.length>4)this.line(spline(all,3),stretch(W,3));all.length=W.length=0};while(s<len-tall*.4){if(n--<=0){flush();s+=tall*(.45+.3*r());n=3+r()*7|0;if(r()<.4&&s<len-tall){put(CAPITAL[r()*CAPITAL.length|0],1,1.25);s+=end}continue}put(SMALL[r()*SMALL.length|0],.85+.4*r());s+=end}flush();return s},
 /* the lamps of a small window in the back of the camera */bars(text,x,y,tall,w){let s=0;const W=tall*.52,g=w*.55;for(const ch of text){if(ch===' '){s+=W*1.15;continue}if(ch==="'"){this.line([x+s+W*.3,y-tall,x+s+W*.2,y-tall*.70],w);s+=W*.80;continue}const b=FIGURES[+ch];if(!b)continue;const X=x+s,m=y-tall/2,t=y-tall,k=[[X+g,t,X+W-g,t],[X+W,t+g,X+W,m-g],[X+W,m+g,X+W,y-g],[X+g,y,X+W-g,y],[X,m+g,X,y-g],[X,t+g,X,m-g],[X+g,m,X+W-g,m]];k.forEach((l,i)=>{if(b[i]==='1')this.line(l,w)});s+=W*1.42}return s}}}
/* dust, hairs and scratches on so many mm: n of each */
const dirt=(A,{win:[x,y,w,h],px,seed,dust=0,hairs=0,scratches=0,v=-1})=>{const r=random(hash(seed,61)),s=Math.min(w,h);A.v=v;for(let i=0;i<dust;i++){const X=x+r()*w,Y=y+r()*h,l=(.05+.28*r()**3)*px;A.line([X,Y,X+l*(r()-.5),Y+l*(r()-.5)],Math.max(.5,(.04+.16*r()**3)*px))}
 for(let i=0;i<hairs;i++){let X=x+r()*w,Y=y+r()*h,a=r()*6.3,b=(r()-.5)*.25;const q=[X,Y],n=8+r()*16|0,l=(.10+.22*r())*px;for(let k=0;k<n;k++){a+=b+(r()-.5)*.35;q.push(X+=Math.cos(a)*l,Y+=Math.sin(a)*l)}A.v=v*(.45+.5*r());A.line(q,Math.max(.5,.030*px));A.v=v}
 for(let i=0;i<scratches;i++){let X=x+r()*w,Y=y+r()*h,a=1.57+(r()-.5)*(r()<.7?.5:3);const l=s*(.03+.35*r()**3),n=5,q=[X,Y],W=[0];A.v=v*(.35+.65*r());for(let k=0;k<n;k++){a+=(r()-.5)*.14;q.push(X+=Math.cos(a)*l/n,Y+=Math.sin(a)*l/n);W.push(k===n-1?0:Math.max(.35,(.015+.05*r()*r())*px))}A.line(q,W)}A.v=1}
/* a round stamp whose words are only the shapes of words */
const ring=(A,cx,cy,R,seed)=>{const r=random(hash(seed,71)),n=72,c=k=>Array.from({length:n+1},(_,i)=>[cx+Math.cos(i/n*6.2832)*k,cy+Math.sin(i/n*6.2832)*k]).flat();A.line(c(R),R*.035);A.line(c(R*.955),R*.014);A.line(c(R*.62),R*.018);const a0=r()*6.28;const tall=R*.17;for(let a=a0;a<a0+5.9;){if(r()<.14&&a>a0+.5){a+=.16;continue}const ch='BCDFGJLMNPRSTV'[r()*14|0];for(const l of LETTERS[ch].split(';'))A.line(l.split(' ').flatMap(q=>{const[u,t]=q.split(',').map(Number),b=a+u*tall*.62/(R*.7),k=R*.705+t*tall;return[cx+Math.cos(b)*k,cy+Math.sin(b)*k]}),R*.026);a+=tall*.98/(R*.7)}
 /* in the middle a shield with bars, nobody's */const w=R*.25;A.line([cx-w,cy-w*1.1,cx+w,cy-w*1.1,cx+w,cy+w*.2,cx+w*.6,cy+w*.9,cx,cy+w*1.35,cx-w*.6,cy+w*.9,cx-w,cy+w*.2,cx-w,cy-w*1.1],R*.03);for(let i=0;i<3;i++)A.line([cx-w*(.95-.18*i),cy-w*.45+w*.55*i,cx+w*(.95-.18*i),cy-w*.45+w*.55*i],R*.028)}
PH.marks_={dirt,ring}
// ---------------------------------------------------------------- where it lies on the sheet
PH.layout=(stock,W=1024,H=1280)=>{const m=stock.mount||{id:'none'},[fw,fh]=stock.format||[90,120];if(m.id==='none'||W>H*1.25&&m.id!=='strip'){const long=fw<fh===W<H?[fw,fh]:[fh,fw];return{w:W,h:H,bare:true,px:Math.min(W/long[0],H/long[1]),org:[0,0],size:[W,H],wins:[[0,0,W,H]],um:1000*Math.min(long[0]/W,long[1]/H)}}
 const[sw,sh]=m.size,g=m.margin??.03,s=Math.min(W,H),px=m.near?Math.max(W/m.near[0],H/m.near[1]):Math.min((W-2*g*s)/sw,(H-2*g*s)/sh),org=[(W-sw*px)/2+(m.at?.[0]||0)*px,(H-sh*px)/2+(m.at?.[1]||0)*px],wins=m.wins.map(([x,y,w,h])=>{const X=Math.round(org[0]+x*px),Y=Math.round(org[1]+y*px);return[X,Y,Math.round(org[0]+(x+w)*px)-X,Math.round(org[1]+(y+h)*px)-Y]}),[,,ww,wh]=wins[0]
 return{w:W,h:H,px,org,size:[sw,sh],wins,um:1000*Math.min(fw/ww,fh/wh)}}
// ---------------------------------------------------------------- from light to picture
const three=v=>v==null?[1,1,1]:Array.isArray(v)?v:[v,v,v]
const EVEN=[[1,.10,.02],[.12,1,.16],[.03,.10,1]]/* what a cyan, a magenta and a yellow dye take from red, green and blue: the rows are colours of light */
const rows=d=>d.map(r=>{const s=r[0]+r[1]+r[2];return r.map(v=>v/s)})
/* What becomes of a plain patch of colour far from everything else: the same sums as on the graphics card, for tests and for whoever makes a stock. white: the lamp; stops: more light than the grey card. -> red, green, blue of the finished picture, linear */
PH.patch=(col,k,{stops=0,white=[1,1,1]}={})=>{const c=typeof col==='string'?linear(col):col,x=PH.feels(c.map((v,i)=>v*white[i]*mix(1,1/white[i],k.balance??0)),k.sens).map(v=>Math.log10(Math.max(v*2**((k.ev||0)+stops),1e-5)/.18)),f=k.film||{},a=k.age||{},ten=v=>10**-v,D3=rows(k.dyes||EVEN),keep=three(a.keep),stain=a.stain||[0,0,0],lit=three(k.light),base=k.base||[.86,.86,.86],end=T=>T.map((v,i)=>base[i]*lit[i]*v*ten(stain[i])+(k.veil||0))
 if(k.kind==='plate'){const p=k.plate,b=p.body,d=b.most*Math.max(0,1/(1+Math.exp(-2.302585*b.g*(x[0]-b.mid)))-.03)/.97;return p.white.map((v,i)=>v*d+p.dark[i]*(1-d/b.most*.85))}
 if(k.kind==='starch'){const z=k.starch,T=x.map((v,i)=>ten(bend(-v,f)*keep[i])*z.share[i]);return end([0,1,2].map(i=>z.dyes[0][i]*T[0]+z.dyes[1][i]*T[1]+z.dyes[2][i]*T[2]))}
 let D=x.map(v=>filmAt(v,f));if(f.inter){const m=(D[0]+D[1]+D[2])/3;D=D.map(v=>v+f.inter*(v-m))}if(k.paper){const D0=filmAt((k.ev||0)*.30103,f),mid=three(k.paper.mid??.72);D=D.map((v,i)=>bend(lamp(k.paper,D0,mid[i])-v,k.paper)+(k.paper.min||0))}
 if(k.kind==='dye'){D=D.map((v,i)=>Math.max(0,v)*keep[i]);return end(D3.map(r=>ten(r[0]*D[0]+r[1]*D[1]+r[2]*D[2])))}
 let d=Math.max(0,D[0]);d*=1-(a.fade||0)*(.60*Math.exp(-d*2)+.25);const u=clamp(d/1.5),t=u*u*(3-2*u);return end([0,1,2].map(i=>ten(d*mix(three(k.tone?.low)[i],three(k.tone?.high)[i],t))))}
/* one exposure -> a texture of linear light, as large as the exposure */
const chemistry=(X,k,L,seed,opened)=>{const{w,h}=X,um=L.um,at=v=>v/um/* um on the film -> pixels */,sens=threeOf(k.sens).map(weights),feel=new Float32Array(32),make=new Float32Array(32);for(let i=0;i<8;i++){make.set(MAKE[i],i*4);feel.set([sens[0][i],sens[1][i],sens[2][i],0],i*4)}
 const bal=(X.white||[1,1,1]).map(v=>mix(1,1/Math.max(.02,v),k.balance??0)),nz=P.table(hash(seed,31),64),f=k.film||{},g=k.grain,a=k.age||{},ev=(k.ev||0)+opened
 let E=P.map(w,h,EXPOSE,{in:{src:X.rgb},set:{make,feel,bal,gain:2**ev,flip:!!k.flip}})
 {const[s0,s1]=k.soft||[8,8],H=k.halo,near_=P.blur(E,at(s0)),far_=s1>s0*1.05?P.blur(E,Math.min(at(s1),w*.02)):near_,back_=H?P.blur(E,at(H.um)):near_,wide_=k.flare?P.blur(E,.22*h):near_,o=P.map(w,h,SPREAD,{in:{near_,far_,back_,wide_},set:{halo_:H?three(H.share):[0,0,0],flare:k.flare||0,rim:s1>s0*1.05?1:0}});P.give(E,...new Set([near_,far_,back_,wide_]));E=o}
 const G=g?42.5/um/1000:0,rms=three(g?.rms),d=Math.max(.01,(g?.um||8)/um),n=s=>hash(seed,s)
 /* The grain: chance for every pixel, a little spread by the lens of the enlarger, and where a pixel is finer than a grain the grain itself. */
 const N=()=>{const list=[];const lay=k.kind==='silver'||k.kind==='plate'?1:3;for(let c=0;c<lay;c++){list.push([d,d,n(41+c),.80/d,c],[d*2.3,d*2.3,n(51+c),.26/d,c])}const t=P.field(w,h,list,{fmt:'rgba16f'}),b=d<.8?P.blur(t,.40):t;if(b!==t)P.give(t);return lay>1?b:P.map(w,h,'vec4 at(ivec2 q){return texelFetch(b,q,0).rrrr;}',{in:{b}})}
 const looks={low:three(k.tone?.low),high:three(k.tone?.high),keep:three(a.keep),stain:a.stain||[0,0,0],base:k.base||[.86,.86,.86],lit:three(k.light),fade:a.fade||0,veil:k.veil||0,dyed:k.kind==='dye',uneven:a.uneven||0},D3=rows(k.dyes||EVEN);Object.assign(looks,{rowR:D3[0],rowG:D3[1],rowB:D3[2]})
 const curve=c=>[c.g,c.a,c.t,c.b],feet=c=>[c.s,c.min||0]
 if(k.kind==='plate'){const p=k.plate,b=p.body,o=N(),c=new Float32Array(8);(p.cheeks||[]).slice(0,2).forEach((q,i)=>c.set(q,i*4));const g1=P.map(w,h,'uniform float s;vec4 at(ivec2 q){return texelFetch(o_,q,0)*s;}',{in:{o_:o},set:{s:G*rms[0]*2.3}});const out=P.map(w,h,PLATE,{in:{E,N:g1,nz},set:{body:[b.most,b.mid,b.g,b.over??9],white:p.white,dark:p.dark,blue:p.blue||p.white,sheen:p.sheen||0,tarnish:a.tarnish||0,rub:a.rub||0,uneven:a.uneven||0,frame_:p.frame??.3,oval:p.oval||[0,1,1],cheek:c,pink:p.pink||[.8,.45,.38]}});P.give(E,o,g1);return out}
 if(k.kind==='starch'){const z=k.starch,o=P.field(w,h,[0,1,2].flatMap(c=>[[1,1,n(41+c),.86,c],[2.2,2.2,n(51+c),.32,c]]),{fmt:'rgba16f'}),out=P.map(w,h,STARCH,{in:{E,N:o,nz},set:{...looks,fc:curve(f),fd:feet(f),grains:z.per*um*um/1e6,dye:z.dyes.flat(),share_:z.share}});P.give(E,o);return out}
 const pap=k.paper,mid=three(pap?.mid??.72),D0=filmAt((k.ev||0)*.30103,f),off=pap?mid.map(m=>lamp(pap,D0,m)):[0,0,0],o=g?N():E,out=P.map(w,h,DEVELOP,{in:{E,N:o,nz},set:{...looks,fc:curve(f),fd:feet(f),pc:pap?curve(pap):[1,0,1,1],pd:pap?feet(pap):[1,0],off,sigma:g?rms.map(v=>v*G):[0,0,0],inter:f.inter||0,slow:f.slow||0,frame_:a.frame??0,pos:!!f.pos,paper:!!pap,pod:a.pod||[0,0,0,0],
  leak:a.leak?[a.leak.amount,a.leak.side||0,a.leak.wide||.12,n(33)%50]:[0,0,0,0],leakCol:a.leak?.col||[1,.35,.08]}});P.give(E);if(o!==E)P.give(o);if(!pap||!(pap.soft>0))return out;const s=P.blur(out,pap.soft*(L.bare?1:L.px)/1000);P.give(out);return s}
PH.develop=(X,stock,seed=1,o={})=>{const list=Array.isArray(X)?X:[X],k=stock,first=list[0],L=o.layout||PH.layout(k,...(list.length>1||k.mount&&k.mount.id!=='none'?[o.w||1024,o.h||1280]:[first.w,first.h])),m=L.bare?{id:'none'}:k.mount,col=first.spec?.skin?.col,opened=(col&&k.open!==0?PH.opened(col,k)*(k.open??1):0)+(k.lighter||0)
 if(L.wins.length&&(L.wins[0][2]!==first.w||L.wins[0][3]!==first.h))throw Error(`develop: the exposure is ${first.w} x ${first.h}, the picture on this sheet ${L.wins[0].slice(2).join(' x ')}: ask SI.photo.layout first`)
 return P.work(()=>{const pics=list.map((x,i)=>chemistry(x,k,L,hash(seed,i*7+1),opened)),S=k=>hash(seed,k),lines=A=>P.lines(L.w,L.h,A?.L||[]),A=pen(),B=pen();const w=k.wear||0,d=k.dirt||{};L.wins.slice(0,pics.length).forEach((win,i)=>dirt(A,{win,px:L.px,seed:S(90+i),...d}));if(!L.bare)m.ink?.(A,L,random(S(95)),B);else k.date?.(A,L)
  const ink=lines(A),strip=m.id==='strip',set={win:L.wins[0],org:L.org,S:L.bare?[L.w,L.h]:L.size,px:L.bare?1:L.px,wear:w,years:0,paper_:m.paper||[.80,.78,.73],under:linear(m.under||'#8f8b84'),k0:m.k0||[0,0,0,0],k1:[...(m.ink1||[.12,.10,.10]),S(5)%97]},from={pic:pics[0],ink,nz:P.table(S(35),64)};if(strip){set.w_=L.wins.flat();set.cut_=[...(m.cut||[L.size[0],0]),0,0];from.pic1=pics[1]||pics[0];from.pic2=pics[2]||pics[0];from.pic3=pics[3]||pics[0]}if(m.id==='passport')from.ink2=lines(B)
  const c=P.canvas(P.map(L.w,L.h,SHEET+MOUNTS[m.id||'none'],{in:from,set,fmt:'rgba8'}));c.layout=L;c.code='photograph';return c})}
/* A stand-in for the camera, for as long as photo.js is not there: the studio of the painters, once, before a plain wall. It has no aperture, no real lamps and no hair finer than a pixel. */
PH.standin=(b,spec,shot={},{w=820,h=1025}={})=>{const G=SI.gpu,ctx=b.ctx,E=ctx.fig.eyes.map(e=>e.c),mid=[0,1,2].map(i=>(E[0][i]+E[1][i])/2),l=typeof shot.light==='object'&&shot.light||{em:[{at:[-8,5,10],size:[11,15],amount:1}],dome:{amount:.2}},e=l.em[0]||{at:[0,9,9],size:[30,30]},at=e.lens?[e.lens[0],e.lens[1],shot.dist||20]:e.at,far=Math.hypot(...at),tall=shot.tall||b.camera.tall
 const place=shot.at||[.5,clamp(Math.max(.36,(ctx.topY-mid[1])/tall*1.03+.075),.2,.56)],B=SI.scene.render({...b,strands:(b.strands||[]).concat(SI.dermis.hair(b)),folds:null,camera:{at:[mid[0]-(place[0]-.5)*tall*w/h,mid[1]+(place[1]-.5)*tall],tall,dist:shot.dist||20},light:{key:at.map(v=>v/far),size:clamp(Math.max(...e.size)/far,.05,1),keyCol:[1.5,1.5,1.5],fill:.12+(l.dome?.amount||0)*.9,fillCol:l.dome?.side||[1,1,1],lamps:l.em.slice(1).filter(v=>v.at).map(v=>({dir:v.at.map(q=>q/Math.hypot(...v.at)),size:.4,col:[1.4,1.4,1.4],amount:v.amount??.3,samples:8})),derm:SI.dermis.of(ctx,{},b)},w,h,ss:2})
 const wall=shot.back?.wall||{},col=linear(wall.col||'#a59d90'),rgb=G.tex(w,h,'rgba16f'),depth=G.tex(w,h,'r32f');G.pass('uniform sampler2D t;uniform vec3 c;uniform vec2 S;uniform float s;layout(location=0)out vec4 o;layout(location=1)out vec4 z;void main(){vec2 u=gl_FragCoord.xy/S;vec4 v=texelFetch(t,ivec2(gl_FragCoord.xy),0);o=vec4(mix(c*(.95-.35*length(u-vec2(.5+.18*s,.35))),v.rgb,v.a),v.a);z=vec4(v.a>.5?20.:30.);}',{to:[rgb,depth],in:{t:B.tex.lit},set:{c:col,S:[w,h],s:Math.sign(at[0])||1}})
 const proj=p=>SI.scene.project(B,p),was={B};B.ctx=ctx;const X={w,h,rgb,depth,mm:tall*100/h,unit:h/tall,shot,white:[1,1,1],spec,ctx,standin:true,seen:p=>[...proj(p).slice(0,2),20],free(){G.free(rgb,depth);was.B?.done?.();was.B=null}};return X}
}
