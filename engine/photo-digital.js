/* WHAT A DIGITAL CAMERA MAKES OF THE LIGHT. X (photo.js) goes in, a canvas comes out.

     SI.photo.digital(X, look, seed) -> canvas          look: a name out of SI.photo.looks or {...}

   A sensor counts light (its noise is that of counting, more where the light is little, and a little of its own), then a small computer develops it:
     wb       0..1 how far the colour of the light is taken out (a camera never takes all of a bulb's)        ev  stops
     curve    {contrast, white: how many times a white card may be before nothing is left, mid: where a grey card comes out}      sat  strength of colour
     local    0..1 the telephone's way with light and shade: broad dark parts are lifted and broad light ones held, the small contrasts stay (a guided filter, He, Sun and Tang 2010)
     levels   0..1 how far the camera goes to give every picture a black and a white: what the darkest hundredth and the lightest of the picture are, it reads from the picture itself
     iso      noise, as at that number on a sensor of `sensor` mm        calm  0..1 how much of it (and of the finest skin) the camera rubs out again
     sharp    {amount, radius px of the sensor, most}   the edge is lifted beyond itself: a light and a dark seam
     pixels   how many the sensor has along its long side: noise, rubbing out and seams have the size they have there, however large the picture is shown
     cut      portrait mode of a telephone: {blur, soft}: he is cut out by a mask and what lies behind is smeared by arithmetic */
{
const{clamp,mix,smooth}=SI,PH=SI.photo??={}
const LOOKS=PH.looks={
 camera:{wb:.93,ev:.55,curve:{contrast:1.30,white:2.9,mid:.18},sat:1.03,warm:.55,local:0,levels:.75,iso:200,calm:.1,sharp:{amount:.55,radius:.9,most:.10},pixels:6000},
 phone:{wb:.90,ev:.55,curve:{contrast:1.40,white:2.3,mid:.185},sat:1.0,warm:.5,local:.42,levels:.9,iso:80,calm:.5,sharp:{amount:1.0,radius:1.3,most:.08},pixels:4032},
 none:{wb:1,ev:0,curve:null,sat:1,local:0,iso:0,calm:0,sharp:null,pixels:6000}}
/* s of the curve x^c / (x^c + s), so that a grey card (.18) comes out at mid and `white` at 1 */
const bend=PH.bend=({contrast:c,white:w,mid})=>{const g=Math.pow(.18,c),W=Math.pow(w,c);return W*g*(1-mid)/(mid*W-g)>0?W*g*(1-mid)/(mid*W-g):.6}
PH.curve=(o,x)=>{const s=bend(o),a=Math.pow(Math.max(0,x),o.contrast),W=Math.pow(o.white,o.contrast);return Math.min(1,a/(a+s)*(W+s)/W)}
const BASE=`uniform sampler2D t,small,ab;uniform vec3 bal;uniform float gain,local,anchor;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/vec2(textureSize(t,0));vec4 v=texelFetch(t,ivec2(gl_FragCoord.xy),0);vec3 c=max(v.rgb*bal*gain,0.);
 if(local>0.){float l=log2(dot(c,vec3(.25,.6,.15))+.004);vec2 k=texture(ab,u).rg;float b=k.x*l+k.y,d=b-anchor;/* shade is lifted more than light is held */d=d<0.?d*local*.62:d*local*.42;c*=exp2(-clamp(d,-2.4,1.6));}
 o=vec4(c,v.a);}`
const NOISE=`uniform sampler2D t;uniform vec2 k;uniform float s;out vec4 o;
uvec3 stir(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 bells(ivec2 q,uint i){vec3 a=vec3(stir(uvec3(q,uint(s)+i))>>8u)/16777216.,b=vec3(stir(uvec3(q,uint(s)+i+977u))>>8u)/16777216.;return sqrt(-2.*log(max(a,1e-6)))*cos(6.28319*b);}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 v=texelFetch(t,q,0);vec3 n=bells(q,0u);/* red and blue have half as many places on the sensor */o=vec4(max(v.rgb+n*sqrt(max(v.rgb,0.)*k.x+k.y)*vec3(1.35,1.,1.6),0.),v.a);}`
/* rubbing out: near neighbours of nearly the same tone are averaged, colour wider than light */
const CALM=`uniform sampler2D t;uniform float r,tol,k;out vec4 o;
vec3 ycc(vec3 c){c=pow(max(c,0.),vec3(.45));return vec3(dot(c,vec3(.25,.6,.15)),c.r-c.g,c.b-c.g);}vec3 back(vec3 y){float g=y.x-.25*y.y-.15*y.z;return pow(max(vec3(g+y.y,g,g+y.z),0.),vec3(1./.45));}
void main(){ivec2 q=ivec2(gl_FragCoord.xy),S=textureSize(t,0)-1;vec4 v=texelFetch(t,q,0);vec3 a=ycc(v.rgb),s=a;vec2 w=vec2(1);float m=1.;for(int i=0;i<20;i++){float R=sqrt((float(i)+.5)/20.)*r,g=float(i)*2.39996;vec3 b=ycc(texelFetch(t,clamp(q+ivec2(floor(vec2(cos(g),sin(g))*R+.5)),ivec2(0),S),0).rgb);float d=(b.x-a.x)/tol,f=exp(-d*d),e=(length(b.yz-a.yz))/(tol*2.5),h=exp(-d*d*.35-e*e);s.x+=b.x*f;w.x+=f;s.yz+=b.yz*h;w.y+=h;}
 vec3 z=vec3(s.x/w.x,s.yz/w.y);o=vec4(back(mix(a,z,vec3(k,vec2(min(1.,k*1.8))))),v.a);}`
const END=`uniform sampler2D t,skin;uniform vec4 curve;uniform float sat,sharp,rad,most,s,held;uniform float warm;uniform vec2 ends;out vec4 o;
uint mixed(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
vec3 dev(ivec2 q){vec3 c=texelFetch(t,clamp(q,ivec2(0),textureSize(t,0)-1),0).rgb;float l=dot(c,vec3(.2126,.7152,.0722));{/* strong colours are held back a little, as the matrix of every sensor does, and on skin more: no brown skin turns to orange */vec3 k=c/max(l,1e-5);float ch=max(k.r,max(k.g,k.b))-min(k.r,min(k.g,k.b));c=max(mix(vec3(l),c,sat*(1.-mix(.18,held,texelFetch(skin,clamp(q,ivec2(0),textureSize(t,0)-1),0).r)*smoothstep(.85,2.3,ch))),0.);}if(warm>0.){/* what every camera does to skin: pinks are led towards the orange between yellow and red, and all of it is made stronger, for so people remember each other */vec3 k=c/max(l,1e-5);float r=k.r-k.g,b=k.g-k.b,on=warm*texelFetch(skin,clamp(q,ivec2(0),textureSize(t,0)-1),0).r*smoothstep(.10,.40,r+b)*smoothstep(1.9,1.2,r+b)*smoothstep(-.02,.12,r)*smoothstep(-.05,.10,b);vec3 t=k*vec3(1.05,.982,.952);t/=dot(t,vec3(.2126,.7152,.0722));c=mix(k,mix(vec3(1),t,1.12),on)*l;}if(curve.x>0.){/* each colour by itself, as a camera does, with a third of what keeps the hue */vec3 a=pow(c,vec3(curve.x)),y=a/(a+curve.y)*curve.z;float L=pow(max(l,1e-5),curve.x),Y=L/(L+curve.y)*curve.z;y=mix(y,min(c*Y/max(l,1e-5),1.4),mix(.78,.34,smoothstep(.02,.22,Y)))/* in the shade the hue is kept: the curve alone would turn a red cheek to orange there */;/* the black is taken from the light, not from each colour, or a brown shade would be left with its red alone; what falls under it keeps a trace of itself */float M=max(dot(y,vec3(.2126,.7152,.0722)),1e-5);c=mix(max((y-ends.x)/(ends.y-ends.x),y*.12),y*max((M-ends.x)/(ends.y-ends.x)/M,.12),.85);}c=clamp(c,0.,1.);return mix(12.92*c,1.055*pow(max(c,.0031308),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec3 c=dev(q);if(sharp>0.){vec3 m=c;float w=1.;int R=int(ceil(rad*2.));for(int y=-R;y<=R;y++)for(int x=-R;x<=R;x++){if(x==0&&y==0)continue;float g=exp(-.5*float(x*x+y*y)/(rad*rad));m+=dev(q+ivec2(x,y))*g;w+=g;}float d=dot(c-m/w,vec3(.25,.6,.15));d=most*tanh(d*sharp/most);c+=d;}
 float n=float(mixed(uint(q.x)*7919u+uint(q.y)*104729u+uint(s))>>8)/16777216.;o=vec4(clamp(c+(n-.5)/255.,0.,1.),1);}`
/* The darkest and the lightest of a picture, as the curve gives them out (0..1, linear). A sensor's computer lays its black and its white there, but not further than a haze would explain: a grey day stays a grey day. */
const TINY=`uniform sampler2D t;out vec4 o;void main(){vec2 S=vec2(textureSize(t,0));o=vec4(0);for(int y=0;y<4;y++)for(int x=0;x<4;x++)o+=texelFetch(t,ivec2((gl_FragCoord.xy-.5+(vec2(x,y)+.5)/4.)/SIZE*S),0);o/=16.;}`
PH.sensor={BASE,END,TINY};
PH.ends=(L,k)=>{const a=Float32Array.from(L).sort(),n=a.length;if(!n||!(a[n-1]>0))return[0,1];const lo=a[Math.floor(n*.012)],hi=a[Math.floor(n*.975)];return[k*clamp(lo*.92,0,.06),1-k*(1-clamp(hi/.84,.70,1))]}
const endsOf=(g,PX,a,o)=>{const W=60,H=75,t=PX.tmp(W,H,'rgba16f');g.pass(TINY.replace('SIZE',`vec2(${W},${H})`),{to:t,in:{t:a}});const d=g.read(t),L=[];for(let i=0;i<d.length;i+=4)L.push(PH.curve(o.curve,.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]));return PH.ends(L,o.levels)}
/* How bright he is: what a card gets that looks to the camera, and to both sides of it. A camera of today measures the face, not the room. */
const METER=[[0,0,.3],[-.75,.1,.22],[.75,.1,.22],[0,.6,.14],[0,-.5,.12]]
PH.exposure=X=>{const{F,R,U}=X.stand,E=X.light.at||[0,0,0];return METER.reduce((s,[x,y,k])=>{const n=SI.unit(SI.add(SI.add(SI.mul(F,-1),R,x),U,y)),c=PH.card(X.light,E,n);return s+k*Math.min(1.6,.2126*c[0]+.7152*c[1]+.0722*c[2])},0)}
/* PORTRAIT MODE. A telephone guesses where he ends, in a picture much smaller than the photograph: fine hairs fall away, a rim of the wall stays sharp beside his head. What lies behind is smeared by a disc; nothing is taken from him into the smear. */
const MASK=`uniform sampler2D t;uniform float k;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/SIZE;vec2 s=1./vec2(textureSize(t,0));float a=0.;for(int y=0;y<4;y++)for(int x=0;x<4;x++)a+=texture(t,u+(vec2(x,y)-1.5)*k*.25*s).a;o=vec4(a/16.);}`
const REST=`uniform sampler2D t,m;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/SIZE;float k=1.-smoothstep(.25,.75,texture(m,u).r);vec3 c=min(texture(t,u).rgb,vec3(30.));o=vec4(c*k,k)+1e-5;}`
const SMEAR=`uniform sampler2D t;uniform float r;out vec4 o;void main(){ivec2 q=ivec2(gl_FragCoord.xy),S=textureSize(t,0)-1;int R=int(ceil(r));vec4 s=vec4(0);for(int y=-R;y<=R;y++)for(int x=-R;x<=R;x++){float k=clamp(r-length(vec2(x,y))+.5,0.,1.);if(k>0.)s+=texelFetch(t,clamp(q+ivec2(x,y),ivec2(0),S),0)*k;}o=s;}`
const JOIN=`uniform sampler2D t,b,m;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/vec2(textureSize(t,0));vec4 v=texelFetch(t,ivec2(gl_FragCoord.xy),0),s=texture(b,u);float k=smoothstep(.34,.62,texture(m,u).r);o=vec4(mix(s.rgb/max(s.a,1e-4),v.rgb,k),v.a);}`
const cutOut=(X,c,H)=>{const g=SI.gpu,PX=SI.px,{w,h}=X,out=PX.tmp(w,h,'rgba16f',{linear:true}),k=Math.max(1,Math.round(H/330)),mw=Math.ceil(w/k),mh=Math.ceil(h/k),m0=PX.tmp(mw,mh,'rgba16f',{linear:true});g.pass(MASK.replace('SIZE',`vec2(${mw},${mh})`),{to:m0,in:{t:X.rgb},set:{k}});const m=PX.blur(m0,Math.max(.8,c.soft*H/k),{linear:true}),r=c.blur*H/2,st=Math.max(1,Math.ceil(r/12)),sw=Math.ceil(w/st),sh=Math.ceil(h/st),a=PX.tmp(sw,sh,'rgba16f',{linear:true}),b=PX.tmp(sw,sh,'rgba16f',{linear:true});g.pass(REST.replace('SIZE',`vec2(${sw},${sh})`),{to:a,in:{t:X.rgb,m}});g.pass(SMEAR,{to:b,in:{t:a},set:{r:r/st}});g.pass(JOIN,{to:out,in:{t:X.rgb,b,m}});return out}
PH.digital=(X,look='camera',seed=1)=>{const o=typeof look==='string'?{...LOOKS[look]||LOOKS.camera}:{...LOOKS[look.id]||LOOKS.camera,...look},g=SI.gpu,PX=SI.px,{w,h}=X,win=X.shot.window||[0,0,1,1]
 /* one pixel of the picture is so many of the sensor */const per=o.pixels/(Math.max(w/win[2],h/win[3]))
 return PX.work(()=>{const bal=X.white.map(v=>mix(1,1/v,o.wb)),l=.2126*bal[0]*X.white[0]+.7152*bal[1]*X.white[1]+.0722*bal[2]*X.white[2],T=(f='rgba16f',W=w,H=h,q={})=>PX.tmp(W,H,f,q),dark=X.spec&&SI.dermis?SI.dermis.dark(X.spec):0,gain=2**(o.ev+.4*dark/* a camera that knows a face when it sees one gives a dark one a little more light; the rest is the person */)/l*clamp(.66/PH.exposure(X),.55,1.9)**.8,src=o.cut?cutOut(X,o.cut,h/win[3]):X.rgb;let a=T()
  if(o.local>0){/* the broad light of the picture, with its edges: q = a I + b */const W=Math.ceil(w/4),H=Math.ceil(h/4),s=T('rg16f',W,H,{linear:true}),r=.045*H/win[3];g.pass('uniform sampler2D t;uniform vec3 bal;uniform float gain;out vec4 o;void main(){vec2 u=gl_FragCoord.xy*4./vec2(textureSize(t,0));vec3 c=texture(t,u).rgb*bal*gain;float l=log2(dot(c,vec3(.25,.6,.15))+.004);o=vec4(l,l*l,0,1);}',{to:s,in:{t:src},set:{bal,gain}});const m=PX.blur(s,r),k=T('rg16f',W,H);g.pass('uniform sampler2D m;out vec4 o;void main(){vec2 v=texelFetch(m,ivec2(gl_FragCoord.xy),0).rg;float s=max(0.,v.y-v.x*v.x),a=s/(s+.35);o=vec4(a,v.x*(1.-a),0,1);}',{to:k,in:{m}});const ab=PX.blur(k,r,{linear:true});g.pass(BASE,{to:a,in:{t:src,ab},set:{bal,gain,local:o.local,anchor:Math.log2(.30)}})}
  else g.pass(BASE,{to:a,in:{t:src,ab:src},set:{bal,gain,local:0}})
  if(o.iso>0){/* how many counts a white card is worth: a full frame of 24 million places holds some 50 000 at iso 100, a telephone's small ones that are read together some 12 000 */const full=(X.shot.sensor>20?50000:12000)*100/o.iso*per*per*(X.shot.sensor>20?1:1.6),b=T();g.pass(NOISE,{to:b,in:{t:a},set:{k:[1/full,1.2e-6*o.iso/100/(per*per)],s:seed%65521}});a=b}
  if(o.calm>0){const r=Math.max(1.05,3.2/per),b=T();if(3.2/per>.7){g.pass(CALM,{to:b,in:{t:a},set:{r,tol:.030,k:o.calm}});a=b}}
  const ends=o.levels&&o.curve?endsOf(g,PX,a,o):[0,1],c=T('rgba8'),q=o.curve,s=q?bend(q):0,Wc=q?Math.pow(q.white,q.contrast):1,S=o.sharp||{amount:0,radius:1,most:.1},rad=S.radius/per
  g.pass(END,{to:c,in:{t:a,skin:X.skin},set:{ends,curve:q?[q.contrast,s,(Wc+s)/Wc,0]:[0,0,0,0],sat:o.sat,held:.40-.36*dark/* very dark skin loses its warmth in the shine already */,warm:(o.warm??0)*(1-.65*dark)/* brown skin is no redder than it is */,sharp:S.amount*Math.min(1,Math.max(.45,rad)/.8),rad:Math.max(.55,rad),most:S.most,s:seed%65521}});return g.canvas(c)})}
}
