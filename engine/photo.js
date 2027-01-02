/* THE CAMERA. A posed sitter goes in, light comes out: what falls on film or a sensor, before either has done anything to it.

     const b = SI.stand(SI.build(spec), spec)
     const X = SI.photo.expose(b, spec, shot, {w: 820, h: 1025})          shot: see photo-lens.js; whatever is missing is a portrait at 85 mm by a window
     X.rgb    rgba16f texture of SI.gpu, row 0 on top, linear light, 1 = a white card in the key light; more than 1 stays. a: how much of the pixel the sitter fills (what stands behind him is in the picture already)
     X.depth  r32f, dm from the lens (what stands behind counts too)      X.mm  how many mm of the face one pixel is
     X.skin   r8, how much of the pixel is skin
     X.white  the colour of the light on that card, beside daylight of 5500 kelvin: a camera that balances for it divides by this, film does not
     X.lens, X.stand  what SI.photo.lens and .stand say       X.seen(p) -> [x, y, z]  where a place of the world is in the picture     X.free()  gives the textures back

   HOW. The sitter is drawn many times over (shot.passes, 64), each time from another point of the open lens, through another point inside the pixel, and in the light of eight other lamps taken from everything that shines, with a
   shadow picture for each of them. All of it is added up in floating point. So the depth of field, the soft edge of a shadow, a hair thinner than a pixel and the smoothness of an edge are not painted on: they are what remains when one
   adds up. The surfaces are those of the studio (scene.js, shade-*.js, skin-base.js); here is what light does on them when a lens looks and nobody paints:
     skin    two glosses after the measure of real skin (reflectance 2.8 in a hundred head on, more where one looks along it), the light that goes in and comes out again further on (Christensen and Burley 2015, distances after Jensen 2001)
     hair    a clear tinted thread with a scaly skin: light thrown back, light through it, light from its far wall (Marschner 2003 in the short form of Karis 2016); light among hairs dies away with the way it went through them, in fair hair slowly
     eyes    the wet front mirrors whatever shines and the room, in the very shape it has, up to where lid and lashes stand before it
     cloth   a dull ground with a fuzz that lights up along the edge      a wall is a real plane behind him, on which his shadow falls */
{
const{add,sub,mul,dot,cross,unit,len,clamp,mix,smooth,linear}=SI,PH=SI.photo??={}
const{HEAD,LOT,matmul,look,VS_MESH,FS_MESH,VS_HAIR,FS_HAIR,FULL}=SI.scene.parts
const swap=(s,...pairs)=>{for(const[a,b]of pairs){if(!s.includes(a))throw Error('photo.js: the studio has changed: '+a.slice(0,80));s=s.replace(a,b)}return s}
// ---------------------------------------------------------------- the surfaces, as a lens sees them
const HASH=`uniform float roll;float chance(vec2 p,float k){/* neighbours lie far apart (Jimenez 2014), so that what is left of it is fine grain and no speckle */return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))+k*.0719)+k*.377+roll*.6180339887);}
`
/* What a face has that no painter wants and every lens finds: blood that lies unevenly under the skin, in the cheeks, the nose, the chin and the ears more than on the brow, in patches of a few millimetres; small lines where the skin
   moves (under the eye, beside it, across the brow, on the lips). R: the place on the standard head, dm. close_: how deep the lines are, how strong the blood, how much sun it has seen, the seed. */
const CLOSE=`
/* Signed distance in half-widths, positive depth in dm. A sharp
   valley turns into two round banks and joins the skin at three. */
float fold(float x,float d){
 float u=min(3.,abs(x)),b=3.-u;
 return d*b*b*(u-1.)/9.;
}
`+(SI.ears?.glsl||'float earOn(vec3 R){return 0.;}')+`uniform vec4 throatLines_,throatFine_,muscles_;uniform vec2 collarLift_;
uniform vec3 frontal_[3];uniform vec4 frontalFold_[3];uniform float frontalOn_;
uniform float complexionOil_;uniform vec3 fineSkin_;uniform vec4 socketSkin_,close_,lower_,liner_,conceal_,chin_,oils_,creases_,noseOil_;uniform vec4 earDetails_[16];uniform vec4 earOpening_;uniform vec4 noseShade_;uniform vec2 chest_,endsLid_;uniform vec4 lipstick_;uniform vec3 lipFinish_,lipTint_,upJaw_,frontJaw_,grain_;uniform vec2 lipGloss_;uniform float smudge_,openMouth_,browOil_,cornerTone_,seamTone_,lipContact_,scalpShine_,clipHair_,foldLip_,underFold_,shimmer_,grownMan_;
/* Smooth noise between the corners of a lattice. Each corner has the first number of stir_ (skin-base.js); what the eight of them
   share is worked out once. Skin asks for it some thirty times at every point of every exposure. */
float corner_(uint x,uint y,uint z,uint yz){x+=yz;y+=z*x;z+=x*y;x^=x>>16u;y^=y>>16u;z^=z>>16u;return float((x+y*z)>>8u);}
float vn(vec3 p){
 ivec3 i=ivec3(floor(p));vec3 f=p-vec3(i);f=f*f*(3.-2.*f);
 uvec3 a=uvec3(i+8192)*1664525u+1013904223u,b=a+1664525u;
 uint q=a.y*a.z,r=b.y*a.z,s=a.y*b.z,t=b.y*b.z;
 float n=mix(mix(corner_(a.x,a.y,a.z,q),corner_(b.x,a.y,a.z,q),f.x),mix(corner_(a.x,b.y,a.z,r),corner_(b.x,b.y,a.z,r),f.x),f.y);
 float m=mix(mix(corner_(a.x,a.y,b.z,s),corner_(b.x,a.y,b.z,s),f.x),mix(corner_(a.x,b.y,b.z,t),corner_(b.x,b.y,b.z,t),f.x),f.y);
 return mix(n,m,f.z)*(1./16777216.);}
/* a family of fine valleys: t counts them, w how narrow, ends where they break off */
float furrow(float t,float w,float ends){float d=abs(fract(t)-.5);return exp(-d*d/(w*w))*smoothstep(.30,.62,ends);}
/* The jaw screens the throat from the room and from light coming off the shirt. Measure the overhang and the clearance from the moving chin, in units of a head 22 cm high. The jaw rises and recedes to either side. */
float underJaw(vec3 p,vec3 r){
 if(r.y<5.2||r.y>6.55||r.z<0.||abs(r.x)>.85)return 0.;
 vec3 d=(chin_.xyz-p)*chin_.w;
 float side=dot(d,cross(upJaw_,frontJaw_)),back=dot(d,frontJaw_)-1.20*side*side,down=dot(d,upJaw_)+.56*side*side;
 float lip=smoothstep(.07,.34,back)*(1.-smoothstep(.77,1.22,back)),gap=down-.034;
 /* A roll of flesh behind the chin turns upward along the jaw. Its
    edges screen the crease and a wider patch of throat below it. */
 float roll=0.;
 if(underFold_>0.){
  float x2=r.x*r.x,h=r.y-6.16-.99*x2,z=r.z+1.23*x2-1.247;
  float width=.065+.05*underFold_;
  roll=underFold_*(1.-smoothstep(.16,.42,abs(r.x)))*
   (.46*exp(-z*z/(width*width)-h*h/.025)+.23*exp(-(z+.16)*(z+.16)*25.-h*h/.034));}
 /* Close to the bend the jaw takes away the upper hemisphere.
    Below it the throat sees the shirt and most of the room again. */
 // The steepest turn follows the floor of this jaw in rest
 // coordinates, even on a tilted or receding chin. A band at a
 // fixed distance below the tip leaves a second line on the neck.
 float floorY=r.y-6.186-.97*r.x*r.x;
 float depth=r.z+1.67*r.x*r.x-1.135;
 float contact=(.19+.25*underFold_)*exp(-depth*depth/.034-floorY*floorY/.014);
 contact*=smoothstep(.012,.148,back)*(1.-smoothstep(6.39,6.55,r.y));
 float shade=(.087-.018*grownMan_)*exp(-gap*gap/.013);
 // Along the jaw the soft tissue covers the rim in places. Where
 // it rolls under earlier the throat sees less of the room.
 float tissue=vn(vec3(11.*r.x,5.*r.z,close_.w*.71));
 contact*=.53+.47*tissue;
 return min(.8,.49*roll+(shade*lip+contact)*smoothstep(0.,.32,r.z)*(1.-smoothstep(.25,.68,abs(r.x))));}
/* The orbital rim screens light coming from above. Its lower edge curves down at either end of the brow: a broad shallow overhang above the lid, deeper where the bone turns round the outer corner and beside the root of the nose. This broad overhang is directional. Keep it separate from the small grooves in the skin. */
// The same section as eyes.js, foldY, in the resting skin.
float foldY(float x,float high){
 float u=clamp((x-.322)/.14,-1.23,1.22),v=u*u;
 return 7.330+.007*u-v*(.042+.012*v)+high*(.046-.001*u-v*(.011-.007*v));
}
// Shared by the tear shelf, the roll and the fine creases.
float lowerLidY(float x){
 float u=x-.31;
 return 7.241+u*u*mix(1.05,1.77,step(0.,u))+.010*smoothstep(.40,.44,x);
}
float socket(vec3 r){
 if(r.z<.64||r.y<7.00||r.y>7.64||abs(r.x)>.68)return 0.;
 float x=abs(r.x),d=x-.316,y=r.y,arch=7.49-1.6*d*d;
 float outer=bell(vec2((x-.463)/.073,(y-7.265+.18*(x-.46))/.070));
 float root=bell(vec2((x-.132-.22*(y-7.29))/.070,(y-7.338)/.107));
 /* The two brow ridges stand above the root like the rims
    above the eyes. Together they screen the sky in the dip. */
 float dip=bell(vec2(x/.112,(y-7.355)/.124));
 float bone=bell(vec2((x-.369)/.163,(y-arch+.092)/.066));
 float brow=(r.x>0.?socketSkin_.x:socketSkin_.z)*(1.-.55*smoothstep(.268,.37,x));
 /* In the fold itself only a sliver of the sky remains. Follow the crease of eyes.js above the edge of the lid. Either eye can be shut or have no fold at all. */
 float f=0.;
 if(x>.16&&x<.49&&y>7.27&&y<7.50){
  vec2 lid=r.x>0.?creases_.xy:creases_.zw;
  float t=(y-foldY(x,lid.x))/.0041;
  lid.y*=1.-(1.-smoothstep(.48,.79,lid.x))*smoothstep(.255,.371,x);
  f=.65*lid.y*lid.y*exp(-t*t)*smoothstep(.178,.255,x)*(1.-smoothstep(.296,.448,x));}
 return min(.90,.46*outer+.118*root+.23*dip+(.034+.39*brow)*bone+f)*smoothstep(.64,.97,r.z);}
 /* Shadow inside a fold, on the ear and where the nostril curls round to the cheek. The red in the skin travels farther into these creases. */
float foldsOn(vec3 R){
 float f=earOn(R);
 // Above one, carry the thin sheet behind the rim to the lamp pass.
 if(f>0.){
  float u=83.2*(R.z-.5)-55.5*(abs(R.x)-.8),v=100.*(R.y-7.);
  float r=length((vec2(u,v)-vec2(-1.,17.))/vec2(10.,12.));
  float sheet=bell(vec2((r-.91)/.19,0.))*smoothstep(7.,15.,v)*(1.-smoothstep(-2.,6.,u));
  f+=f*sheet;
  float t=u+.40*(83.2*(abs(R.x)-.80)+55.5*(R.z-.5));
  // The deep bowl already receives shadow from the rim. Reserve
  // short-range occlusion for the actual opening and creases.
  f*=1.-.78*bell(vec2((t-7.)/7.,(v-4.)/7.));
 }
 // Let the ear cast a short contact shadow onto the skin beside it.
 // This region merely admits receivers. Their depth decides the shadow.
 if(abs(R.x)>.43&&R.z>0.&&R.z<.74&&R.y>6.48&&R.y<7.56){
  float side=smoothstep(.43,.58,abs(R.x))*smoothstep(.0,.21,R.z)*(1.-smoothstep(.55,.74,R.z));
  float underneath=max(1.-smoothstep(6.83,6.94,R.y),1.-smoothstep(.38,.51,R.z));
  f=max(f,side*underneath*smoothstep(6.48,6.69,R.y)*(1.-smoothstep(7.37,7.56,R.y)));
 }
 /* Negative values mark an opening in the skin. The inner surface
    turns over too sharply for a projected oval. Include the whole
    wing. The lens will gather the scattering across its curled rim. */
 if(R.z>1.17&&abs(R.x)<.24&&R.y>6.70&&R.y<7.27){
  float x=abs(R.x);
  float wing=smoothstep(.005,.051,x)*(1.-smoothstep(.136,.205,x))*smoothstep(6.78,6.835,R.y)*(1.-smoothstep(6.892,6.944,R.y))*smoothstep(1.37,1.495,R.z);
  f=.13*smoothstep(.018,.075,x)*(1.-smoothstep(.165,.23,x))*smoothstep(6.76,6.83,R.y)*(1.-smoothstep(6.91,7.01,R.y))*smoothstep(1.17,1.33,R.z);
  /* Light scattered across the narrow groove between cheek and wing.
     The free edge at the base does not touch the cheek. */
  float furrow=bell((vec2(x,R.y)-vec2(.17,6.948))/vec2(.060,.090));
  /* Above the wing the two banks face one another. The cheek
     returns light across the gap, in addition to that travelling
     through the skin. Values below -1 carry that share to the sum. */
  float bank=x-.154+.24*(R.y-6.94);
  float near=smoothstep(6.896,6.965,R.y)*(1.-smoothstep(7.14,7.27,R.y))*exp(-bank*bank/.0037);
  float inner=(1.-smoothstep(.205,.24,x))*smoothstep(1.17,1.31,R.z);
  f=mix(f,-1.,max(wing,min(1.,furrow+near)*inner))-near*inner;
  // The foot receives the light scattered by both sides of the
  // philtrum. Carry it across the bend as far as the two sills.
  float pillar=(1.-smoothstep(.013,.052,x))*smoothstep(6.766,6.817,R.y)*
     (1.-smoothstep(6.85,6.898,R.y))*smoothstep(1.51,1.56,R.z);
  f=mix(f,-1.62,pillar);
  /* The passage receives reflected light through its mouth. Carry
     the share reaching the wall in the range -3 to -4. The other
     folds use -2 to 1. The floor is open for the first 3 to 5 mm. */
  if(wing>.995){
   float b=.4439*(x-.094)+.8961*((R.y-6.864)*.6+(R.z-1.583)*.8);
   float floor_=(1.-smoothstep(-.046,.003,b))*(1.-smoothstep(6.831,6.875,R.y));
   float exposed=floor_*(1.-smoothstep(.102,.157,x))+.21*smoothstep(.103,.14,x);
   // Reflected light also reaches the rounded end next to the septum.
   // The deepest part is farther out, under the arch of the wing.
   float end=1.-smoothstep(.059,.092,x);
   f=-3.-clamp(exposed*(1.-.3*smoothstep(.077,.102,x))+.16*end,0.,1.);}}
 if(R.z>.90&&abs(R.y-6.608)<.05){
  float x=abs(R.x);
  float mouth=smoothstep(.012,.065,openMouth_)*(1.-smoothstep(.13,.36,openMouth_));
  f=-.62*mouth*bell(vec2((x-.215)/.061,(R.y-6.608)/.019));}
 return f;}
/* The crest follows the relief in figure-body.js. The
   stretched skin catches the lamp. The hollows above and below see
   less of the room. Rest coordinates keep both with the shoulder. */
uniform vec4 pads_,lidRoll_;uniform vec2 pleat_;uniform vec3 lidLines_; // depth on left and right, strength of local skin detail
uniform vec3 collar_;
void collar(vec3 R,vec3 dx,vec3 dy,inout float sh,inout float rr,inout vec3 n,inout vec3 T){
 float x=abs(R.x);
 // The collarbone rises towards the shoulder. Its upper face is
 // narrow and catches the light before the crest turns underneath.
 float y=5.274+.51*x-.18*x*x+.06*smoothstep(.23,.82,x)-.070*smoothstep(.87,1.35,x);
 float w=smoothstep(.065,.30,x)*(1.-smoothstep(.85,1.38,x))*smoothstep(.12,.50,R.z);
 float lift=mix(collarLift_.y,collarLift_.x,smoothstep(-.1,.1,R.x));
 float d=R.y-y,k=w*max(0.,collar_.x*(1.+lift)+.28*lift),crest=exp(-d*d/.009)*k;
 // The inner ends stand on either side of the suprasternal
 // notch even on a soft shoulder. Fade both into the upper chest.
 float hollow=exp(-x*x/.016-(R.y-5.354)*(R.y-5.354)/.014)*smoothstep(.17,.56,R.z);
 float inner=(1.-smoothstep(.30,.87,x))*smoothstep(.06,.41,collar_.x);
 float h=(.022+.016*inner)*crest-.028*hollow*collar_.x;
 // A slope has to be taken of every pixel, so nobody leaves before
 // it. Out there the height is nothing.
 float hx=dFdx(h),hy=dFdy(h);
 if(x>1.46||R.y<4.96||R.y>6.04||R.z<.04)return;
 vec3 u=cross(dy,n),v=cross(n,dx);
 float det=dot(dx,u);
 n=normalize(abs(det)*n-sign(det)*(hx*u-hy*v)+vec3(1e-14));
 // Taut skin just over the bone catches a broader reflection.
 float crown=d-.026+.012*sin(9.*R.x+2.7*close_.w);
 // A very clear clavicle has a narrow upper face even in a full neck.
 float raised=smoothstep(.90,1.,collar_.z)*smoothstep(.38,.72,collar_.x);
 // On a distinct clavicle the light falls across its broad
 // inner end and only brushes the outer tip of the bone.
 float shift=raised*(.045-.125*smoothstep(.34,.91,x));
 crown-=shift;
 float top=k*exp(-crown*crown/.0032)*mix(.64,1.,smoothstep(.24,.69,x));
 top+=raised*w*exp(-crown*crown/.0018)*smoothstep(.19,.48,x)*.64;
 // The sloping upper face returns the lamp even when the lower
 // edge is softened by fat. It rises further towards the arm.
 float ridge=inner*inner+.54*smoothstep(.35,.76,x)*smoothstep(.06,.32,collar_.x);
 top+=w*ridge*exp(-crown*crown/.0058)*(.74+.32*lift);
 rr=mix(rr,.34,min(1.,top));sh+=.65*top;
 // The narrow crown is convex in section. Store how much of
 // the broad light it can reflect across the upper slope.
 if(T.x==0.&&top>.001)T.x=-6.-min(1.+raised,top);
 // A distinct bone has a narrow shadow immediately below its
 // crest. It can be quite visible on one shoulder only.
 float gap=d-.145,low=d+.079-shift;
 float shelf=smoothstep(.095,.41,collar_.x)*smoothstep(.09,.32,x);
 T.y+=w*shelf*clamp(.24+.27*lift,0.,.48)*exp(-low*low/.0027);
 T.y+=hollow*(.18*smoothstep(.03,.16,collar_.x)+.32*collar_.x);
 T.y+=w*min(1.55,(collar_.y+.36*inner)*(1.+lift))*(.052*exp(-gap*gap/.022)*smoothstep(.13,.41,x)+(.25+.036*raised)*exp(-low*low/.0085));
 T.z=max(T.z,w*.17);
}
/* The two lobes measured for a forehead, cheek and chin differ
   both in spread and in how much of the reflection is wide. */
float lobes_=0.;
/* Fraction of the hemisphere hidden by the banks of a long crease.
   At half width the slope from the floor to either lip is 2 D/W. */
float hiddenBy(float width,float depth){
 return 1.-width*inversesqrt(width*width+4.*depth*depth);
}
// Pigment and cut ends left in a shaved or closely clipped beard.
// The coarser locks and the outline are drawn by the hair builder.
uniform vec4 whiskers_,whiskerEdge_,parting_;
uniform vec2 lipMeeting_[13];
// Smooth through the same stations used to cut the red on the
// standard head. Stubble and pigment share this edge in every pose.
float lipTop(float x){
 float b=(x-.082)/.067;
 return 6.680+.020*exp(-b*b)+.010*smoothstep(.08,.15,x)
        -.082*pow(min(1.,x/.262),3.35);
}
float lipBottom(float x){
 float u=x*x;
 return 6.498+u*(.65+12.85*u);
}
// A crease may start at the contact line or halfway down the lip.
// Scatter the roots, then bend and taper each fold independently.
// Work in rest coordinates so the same creases follow a smile.
vec3 lipFolds(float x,float d,float along,float drift){
 // Short creases fan out over the roll. A little sideways drift
 // keeps them from cutting straight through the reflection.
 float u=(x/(1.+2.34*abs(d))+.004*drift)/.015;
 int root=int(floor(u));
 vec3 folds=vec3(0.);
 for(int j=-1;j<=1;j++){
  int i=root+j;
  uvec3 seed=uvec3(i+128,int(close_.w*1024.+2048.),d<0.?1:2);
  vec3 r=vec3(stir_(seed)>>8u)/16777216.;
  vec3 v=vec3(stir_(seed+79u)>>8u)/16777216.;
  float t=u-float(i)-(.08+.84*r.x)-(v.x-.5)*along*.83;
  float begin=.018+.25*r.y*r.y;
  float end=begin+.21+.41*v.z;
  float fade=smoothstep(begin,begin+.19,along)*(1.-smoothstep(end-.11,end+.16,along));
  float width=.091+.115*v.y;
  float f=t/width,b=(t+1.34*width)/(width*1.14);
  float branch=(t-(along-.34)*1.1)/(width*.76);
  float depth=fade*(.23+.55*r.z*r.z);
  folds+=depth*vec3(exp(-f*f),exp(-b*b),exp(-branch*branch)*smoothstep(.34,.58,along));
 }
 return folds;
}
const mat3 skinAxes=mat3(2.,-2.,1.,1.,2.,2.,-2.,-1.,2.)/3.;
void nearBy(vec3 R,vec3 dx,vec3 dy,inout vec3 a,inout float sh,inout float rr,inout vec3 n,inout float wet,inout float shade_){
 /* Pores and short transverse lines continue down the neck.
    The face detail fades under the chin, so put the fine texture
    of the throat on the skin before that transition. */
 float mature_=1.-.7*dk[1].w;
 // Small changes in blood supply and pigment are visible in
 // colour even where there is little change in lightness.
 if(R.y>5.04&&R.z>0.){
  float where_=smoothstep(5.04,5.63,R.y)*smoothstep(.0,.54,R.z)*(1.-smoothstep(.66,.93,abs(R.x)));
  // Pigment on the sheltered throat varies slowly. Keep the
  // fine pore pattern separate from the wider changes in hue.
  where_*=mix(.19,1.,smoothstep(6.01,6.36,R.y));
  // Orient the broad pigment clouds obliquely to the head.
  // Rest coordinates keep them attached through a turn or a smile.
  vec3 skinAt=skinAxes*R+close_.w*.713;
  float blood=vn(skinAt*8.+53.)-.5+.87*(vn(skinAt*18.+21.)-.5);
  float ochre=vn(skinAt*6.+17.)-.5+1.14*(vn(skinAt*14.+61.)-.5);
  // Broader changes in blood and pigment between the pores and the
  // regional colours. On the brow, vary the flush without moving
  // between yellow and green in the paler patches.
  float acrossFace=smoothstep(6.23,6.53,R.y)*smoothstep(.59,1.08,R.z);
  float forehead=smoothstep(7.32,7.55,R.y);
  float wide=vn(skinAt*5.2+43.)-.5;
  blood+=acrossFace*.38*wide;
  ochre+=acrossFace*.94*(vn(skinAt*5.7+37.)-.5);
  blood=mix(blood,.36*max(-.12,blood),forehead);
  ochre*=1.-.94*forehead;
  // The blood vessels gather over the apples of the cheeks.
  float near=acrossFace*smoothstep(.122,.302,abs(R.x))*(1.-smoothstep(6.985,7.254,R.y))
    *smoothstep(6.64,6.81,R.y)*(1.-smoothstep(.48,.65,abs(R.x)));
  float branches=blood+.46*(vn(skinAt*37.+27.)-.5);
  float fair=dk[7].w;
  // Keep the broad hue continuous across the lower lid. The
  // local flush below follows the individual smaller vessels.
  blood=mix(blood,.54*wide+.42*branches,near*fair);
  // In thinly pigmented skin a patch without ochre is still
  // flesh-coloured. Blood reddens it, without a blue wash.
  ochre*=1.-near*(.068+.64*fair);
  ochre=mix(ochre,.40*max(0.,ochre),fair);
  vec3 layer=exp(where_*mature_*pigmentScale_*(blood*vec3(.127,-.026,.03-.063*fair)+ochre*vec3(.008,.002,-.168)));
  vec3 lum=vec3(.2126,.7152,.0722);
  a*=layer*(max(1e-6,dot(a,lum))/max(1e-6,dot(a*layer,lum)));
 }
 float throat=0.; // its height, for every pixel: a slope needs the neighbour's too
 if(R.y>4.62&&R.y<6.32&&R.z>0.&&abs(R.x)<1.56){
  float t=smoothstep(5.18,5.63,R.y)*(1.-smoothstep(6.02,6.32,R.y))*
          smoothstep(.0,.44,R.z)*(1.-smoothstep(.55,.79,abs(R.x)));
  vec3 p=R+close_.w*.713;
  // Two families of short creases meet in a shallow angle.
  // Change their direction around the neck and break the long runs.
  float crosshatch=vn(p*32.)-.5,u=R.x+R.z*.32;
  vec3 A=vec3(u*62.,(R.y+.28*u)*171.+crosshatch,R.z*98.);
  vec3 B=vec3(u*75.,(R.y-.44*u)*165.-crosshatch,R.z*82.);
  float lines=vn(A+close_.w*.17)+vn(B+close_.w*.23+13.)-1.;
  // The fine pores and their light rims come in pairs.
  // Their contrast survives where the wider patches cancel.
  vec3 seed=p*240.;
  float pits=vn(seed)-vn(seed+normalize(vec3(crosshatch,lines,.13)));
  float grain=((.24+.41*dk[6].w)*pits+.082*lines)*(1.+.31*crosshatch)+.01*crosshatch;
  float detail=1.-smoothstep(.005,.012,max(length(dx),length(dy)));
  float level=(1.+.33*fineSkin_.z)*(1.08+.39*throatFine_.z);
  // Carry the skin down over the collarbones. The throat creases
  // stay on the neck, but grain and patches outlast the jaw shadow.
  float spanSkin=smoothstep(4.62,5.06,R.y)*(1.-smoothstep(6.01,6.32,R.y))*
      smoothstep(.0,.42,R.z)*(1.-smoothstep(.72,1.56,abs(R.x)));
  float warmth=vn(10.*p+7.)-.5+.82*crosshatch+.36*(vn(72.*p)-.5);
  float patches=vn(18.*p+1.)-.5+.54*crosshatch;
  float skin=spanSkin*mature_*level;
  a*=exp(skin*(min(1.3,mottle_)*(warmth*vec3(.074,-.068,-.04)
             -patches*vec3(.078,.095,.15))-.55*grain*detail));
  // Transverse creases follow the skin around the column. As
  // their banks meet the slanting muscles the groove dies away.
  throat=skin*detail*(.00035*lines-.00021*pits+.00068*crosshatch);
  // The slot on either side of the windpipe loses sky as the
  // muscle rises. Use the same centres and widths as the mesh.
  float up=clamp((R.y-5.32)/.90,0.,1.);
  float offset=R.x-muscles_.z*smoothstep(.0,.48,up)*(1.-smoothstep(.77,1.13,up));
  float span=.061+.055*up;
  float u0=(abs(offset)-(.087+.245*up+.124*up*up))/span;
  float pipe=offset/.088;
  float strength=mix(muscles_.y,muscles_.x,smoothstep(-.065,.065,offset));
  float band=t*(1.-smoothstep(.80,1.04,R.z))*smoothstep(.10,.34,up);
  float channel=exp(-.90*(u0+1.12)*(u0+1.12));
  float hollow=exp(-1.47*(abs(pipe)-1.51)*(abs(pipe)-1.51));
  float centre=.79*muscles_.w*smoothstep(.11,.35,up)*(1.-smoothstep(.68,.90,up));
  float cord=exp(-u0*u0);
  // A thin layer over the muscle turns with it, most clearly at
  // the sternal end. Leave the sides of the windpipe in half tone.
  float turn=.24+.21*dk[7].w;
  throat+=turn*band*(strength*(cord-.47*channel)+centre*exp(-pipe*pipe));
  // The converging heads shelter the hollow at the breastbone.
  float pit=bell(vec2(offset/.137,(R.y-5.454)/.108));
  // Near the pit the two shadows meet. Higher up the stronger
  // shadow lies on the outer side of the muscle.
  float outer=exp(-.56*(u0-1.11)*(u0-1.11));
  float inner=mix(.22,.81,smoothstep(.15,.55,up));
  float slots=(inner*channel+.42*outer)*hiddenBy(span,1.10*strength)
             +.42*hollow*hiddenBy(.061,.88*centre);
  shade_+=band*(.58+.84*dk[7].w)*slots;
  shade_+=t*pit*hiddenBy(.092,1.72*strength);
  sh+=band*(13.*strength*cord+9.*centre*exp(-pipe*pipe));
  // The valley narrows into a broken seam under the weight
  // of the rolled skin. Let it vanish as it crosses a tendon.
  float along=R.x;
  float curve=6.18-R.y+.54*along*along-throatFine_.x*along;
  float depth=(throatLines_.w/(1.+.45*throatLines_.w))*t*(1.-smoothstep(.31,.53,abs(along)))
             *(1.-smoothstep(.007,.017,max(length(dx),length(dy))));
  for(int i=0;i<3;i++){
   float anchor=throatLines_[i];
   if(anchor<=0.)continue;
   vec3 path=vec3(7.*along,anchor*17.,.573*close_.w);
   float lift=.013*(vn(path)-.5)+.003*crosshatch;
   float f=(curve-anchor+lift)/.011;
   float pressed=smoothstep(.18,.69,vn(path*1.72+2.7));
   // Crossing a vertical fold stretches out the narrow seam.
   float slack=dk[1].z*bell(vec2((abs(along)-.129)/.091,(R.y-5.92)/.27));
   float relief=depth*smoothstep(.02,.08,anchor)*(.19+.89*pressed)
               *(1.-.63*cord)*(1.-.73*slack)*(1.-.27*dk[6].w);
   float furrow_=exp(-f*f)*relief;
   throat+=fold(f,.0034*relief);
   shade_+=hiddenBy(.011,.0056*furrow_);
   sh+=.27*relief*exp(-(f-1.42)*(f-1.42));
  }
 }
 float throatX=dFdx(throat),throatY=dFdy(throat);
 if(throatX!=0.||throatY!=0.){
  vec3 u1=cross(dy,n),v1=cross(n,dx);
  float det=dot(dx,u1);
  n=normalize(abs(det)*n-sign(det)*(throatX*u1-throatY*v1)+vec3(1e-14));
 }
 if(R.y>6.00&&R.y<6.57&&R.z>.53){
  // The shirt appears in a strip on the turning edge, interrupted
  // by soft pads, folds and the roots of the beard.
  float y=R.y-6.186-.97*R.x*R.x,z=R.z+1.67*R.x*R.x;
  float m=vn(vec3(11.*R.x,3.*R.z,close_.w*.71));
  float w=.037+.069*m;
  float edge=(z-1.304-.056*(m-.5))/w;
  float band=exp(-edge*edge-y*y/.008)*(1.-smoothstep(.29,.50,abs(R.x)));
  float rim=throatFine_.y*band*(.27+1.23*smoothstep(.22,.81,m));
  a*=1.+rim*vec3(.155,.184,.191);
  sh+=.53*rim;
  rr=mix(rr,.43,min(1.,.51*rim));
 }
 /* The neck, even on a weathered face, gets less sun than the cheeks. Fade to the chest where the collar lies, keeping the light and shade from the jaw. */
 if(R.y>4.6&&R.y<6.57&&R.z>0.){
  float t=smoothstep(4.6,5.45,R.y)*(1.-smoothstep(5.97,6.25,R.y))*(1.-smoothstep(.34,.69,abs(R.x)))*smoothstep(0.,.32,R.z);
  a*=1.+t*mix(vec3(.036,.065,.044),vec3(.076,.124,.090),grownMan_);
  a*=1.+t*dk[7].w*vec3(-.055,.006,.078);
  a*=exp(t*smoothstep(5.52,5.92,R.y)*throatFine_.w*vec3(-.033,.0,.091));
  /* The sheltered skin under the chin has less of the flush of
     the cheeks. Follow the bend as it rises towards the ears. */
  float height=R.y-.68*R.x*R.x;
  float throat=smoothstep(6.01,6.14,height)*(1.-smoothstep(6.18,6.30,height));
  throat*=(1.-smoothstep(.38,.62,abs(R.x)))*smoothstep(.22,.56,R.z)*(1.-smoothstep(1.295,1.51,R.z));
  a*=exp(throat*mix(vec3(-.048,.024,.016),vec3(-.071,.035,.021),grownMan_));
  /* The skin across the upper chest is often under a collar, less
     tanned than the arms. Fade seamlessly into the sides of the neck. */
  float chest=smoothstep(.03,.46,R.z)*smoothstep(4.62,5.25,R.y)*(1.-smoothstep(5.50,6.11,R.y))*(1.-smoothstep(1.05,1.56,abs(R.x)));
  /* Keep a touch of the vascular colour across the collarbones.
     The same scatter in pigment fades into the lower throat. */
  float flush=.72*chest_.y+.095*(vn(8.*R+close_.w)-.5)+.064*(vn(37.*R)-.5);
  vec3 tone=mix(vec3(.021,-.004,.003),vec3(-.045,-.038,-.019),grownMan_);
  a*=exp(chest*(tone-.41*chest_.x+flush*vec3(.111,-.141,-.026)));}
 float head=smoothstep(5.75,6.05,R.y),e=sign(R.x),x=abs(R.x),y=R.y,front=smoothstep(.30,.85,R.z)*head;
 if(head<=0.)return;
 vec3 q=R+close_.w*.713;
 // Looking along a cheek lengthens one axis of the footprint.
 // It still resolves detail across that axis. Use the projected
 // area for pigment instead of dropping both axes at once.
 vec3 sx=dFdx(R),sy=dFdy(R);
 float longFoot=max(length(sx),length(sy));
 float areaFoot=sqrt(length(cross(sx,sy)));
 float sideFace=smoothstep(.35,.57,x)*smoothstep(.20,.58,R.z)*head;
 // Keep the 3D spacing in rest space through the turn of the
 // cheek. Fading a shear across the jaw stretched the grain into
 // vertical bands where the deformation tapered away.
 float flank=sideFace*smoothstep(6.26,6.64,y)*(1.-smoothstep(7.08,7.36,y));
 float foot=mix(longFoot,max(areaFoot,.28*longFoot),sideFace);vec2 F=vec2(x,y);
 float n1=vn(q*9.),n2=vn(q*24.+3.),n3=vn(q*58.+7.),n4=vn(q*130.+5.),cheek=bell((F-vec2(.46,6.94))/vec2(.23,.20))*front,nose=bell((F-vec2(0,7.0))/vec2(.17,.20))*smoothstep(.9,1.2,R.z)*head,chin=bell((F-vec2(0,6.25))/vec2(.17,.12))*front,ear=smoothstep(.72,.80,x)*smoothstep(8.,7.5,y)*head,lids=bell((F-vec2(.32,7.30))/vec2(.21,.12))*front;
 vec2 l=(F-vec2(0,6.585))/vec2(.24,.085);float lips=exp(-dot(l,l)*dot(l,l))*front;
 /* Larger pores beside the nose and an oily patch between the brows.
    Keep the cheekbone dry. Follow the resting skin when it moves. */
 float between=bell((F-vec2(0,7.38))/vec2(.123,.133))*front;
 float insideCheek=bell((F-vec2(.268,6.992))/vec2(.125,.186))*front;
 float aboveLip=bell((F-vec2(.102,6.764))/vec2(.152,.078))*front;
 float detail=mature_*(1.-lips)*(1.-smoothstep(.005,.012,foot));
 float spots=pigmentScale_*((n1-.5)*.24+(n2-.5)*.30)+(n3-.5)*.55+(n4-.5)*.51;
 /* in a fair face the blood stands highest in the nose, round the mouth and in the chin, and the brow has as much as the cheek (Lab of 69 pale adults by region: docs/SKIN.md) */float fair_=dk[7].w*front,ring=bell((F-vec2(0,6.62))/vec2(.38,.27))*(1.-lips),brow=smoothstep(7.38,7.58,y);
 /* Local grain changes the relief between pores and the pigment
    in those patches. Leave moles, freckles and expression lines alone.
    Fade the patch on the cheek before it reaches the lid or the lip. */
 float texture_=1.;
 if(front>0.&&any(notEqual(grain_,vec3(0)))){
  vec3 zone=vec3(smoothstep(.15,.26,x)*(1.-smoothstep(.55,.69,x))*smoothstep(6.56,6.81,y)*(1.-smoothstep(7.05,7.23,y)),
    (1.-smoothstep(.17,.315,x))*smoothstep(6.03,6.19,y)*(1.-smoothstep(6.36,6.48,y)),
    smoothstep(7.45,7.61,y)*(1.-smoothstep(7.92,8.1,y)));
  float change=front*dot(grain_,zone);
  texture_+=change*(change>0.?1.55:.96);}
 // The fine pores and short lines above the brow merge at
 // portrait distance. Leave the low waves of pigment visible.
 float quiet=front*smoothstep(7.36,7.58,y)*smoothstep(.0025,.0063,areaFoot);
 texture_*=1.-.36*quiet;
 float tiny=vn(q*260.+8.)-.5,B=close_.y*(.045+.043*insideCheek+.098*nose+.034*chin+.05*lids+texture_*(spots+tiny*.5)*(.17+.25*cheek+.05*nose+.12*chin)*(1.-.6*lips)),BF=fair_*(.010+.056*ring+.009*chin+.050*brow+.115*lips-.014*cheek),M=texture_*((vn(q*13.+11.)-.5)*.020+(vn(q*45.+2.)-.5)*.06+(n4-.5)*.05)*(1.-lips)+(close_.z>0.&&n1>.45&&front+cheek+nose>0.?close_.z*smoothstep(.62,.80,vn(q*75.+9.))*smoothstep(.45,.7,n1)*.22*(cheek+nose+.25*front):0.)-.040*dk[7].w*head;
 if(whiskerEdge_.w>0.&&y<7.13&&y>5.85&&R.z>.36){
  // The beard lies along the jaw, then turns under it. Where the
  // coarse hairs give way to shaved skin, follicles still show.
  float jawY=6.24+.84*pow(max(0.,1.34-R.z),1.6);
  float under=smoothstep(.02,.16,jawY-y)*(1.-smoothstep(1.09,1.39,R.z));
  float rim=1.-smoothstep(.01,.19,y-jawY);
  float high=6.66+.78*max(0.,1.18-R.z)-whiskerEdge_.y*smoothstep(.76,1.14,R.z);
  float cheekHair=smoothstep(.21,.36,x)*(1.-smoothstep(high-.15,high+.075,y+.062*(n2-.5)))
                  *smoothstep(.48,.73,R.z)*(1.-smoothstep(.59,.755,x));
  float edgeHair=cheekHair*mix(whiskers_.w,whiskers_.z,rim);
  float throat=smoothstep(.60,.91,R.z)*(1.-smoothstep(1.13,1.36,R.z))
              *smoothstep(5.96,6.17,y)*(1.-smoothstep(6.23,6.36,y-.58*x*x));
  float jawHair=mix(edgeHair,whiskerEdge_.x*throat,under);
  float cap=smoothstep(1.07,1.37,R.z)*(1.-smoothstep(.225,.37,x))
            *(1.-smoothstep(6.31,6.455,y+.034*(n2-.5)));
  cap*=smoothstep(-.013,.018,x-parting_.x+.013)*(1.-smoothstep(parting_.y-.03,parting_.y+.03,x));
  // The clipped growth on the chin reaches the lower lip in
  // a thinner patch at the midline, tapering out to either side.
  float lower=lipBottom(x);
  float nearEdge=(1.-smoothstep(.0,.081,lower-y))*smoothstep(-.004,.008,lower-y);
  float tuft=nearEdge*(1.-smoothstep(.033,.128,x+.025*(n2-.5)))*smoothstep(1.15,1.35,R.z);
  // Under the corners the skin slopes down to the chin. Project
  // the root band along that slope so it joins the chin coverage.
  float width=mix(.083,.136,smoothstep(.03,.23,x));
  float belowLip=(1.-smoothstep(.025,width,lower-y))*smoothstep(-.007,.009,lower-y);
  float lowerStubble=belowLip*smoothstep(-.013,.018,x-parting_.x+.013)*(1.-smoothstep(parting_.y-.03,parting_.y+.03,x))*smoothstep(1.12,1.34,R.z)*(1.-smoothstep(.214,.285,x));
  float upper=lipTop(x)+min(0.,parting_.z)-.016;
  float mou=smoothstep(1.19,1.41,R.z)*smoothstep(upper-.002,upper+.009,y)
           *(1.-smoothstep(6.780-.68*x*x+parting_.z,6.819-.68*x*x+parting_.z,y))*(1.-smoothstep(.192,.31,x));
  mou*=smoothstep(-.008,.015,x-parting_.w+.008);
  mou*=1.-smoothstep(6.719-.43*x*x,6.821-.58*x*x,y+.037*(n2-.5));
  float hair=max(max(jawHair,whiskerEdge_.x*throat),max(whiskers_.y*cap,whiskers_.x*mou));
  hair=max(hair,max(whiskerEdge_.z*tuft,.74*whiskers_.y*lowerStubble));
  if(x<.27)hair*=1.-smoothstep(-.005,.002,min(y-lower,lipTop(x)-y));
  // Hair below the surface absorbs warm light. Neighbouring roots
  // gather in small patches. Fade the tips below the pixel scale.
  float patchTone=.82+.48*n2+.47*(n3-.5);
  float speck=1.-smoothstep(.004,.011,foot);
  float ends=clamp((n4-.5)*.77+tiny*1.12,-.155,.73);
  float grain=hair*patchTone;
  // Dark points where a shaft comes through. Use the same
  // surface coordinates as the pores around it on a turned cheek.
  float follicle=smoothstep(.56,.84,n4+.45*tiny+.18*(n3-.5));
  float root=min(.28,grain)*(1.-smoothstep(.53,1.02,hair));
  a*=exp(-root*(vec3(.36,.265,.16)+speck*follicle*(1.15-.70*mou)));
  sh*=1.-min(.46,root*(.25+.83*follicle*speck));
  // A soft trace of the roots remains between the finer shafts.
  // Leave the coarse, densely covered patches to the beard itself.
  float sparse=grain*(1.-smoothstep(.25,.72,hair));
  float rimTone=lowerStubble*whiskers_.y*(1.+.33*smoothstep(.21,.76,whiskers_.y))+whiskers_.x*mou*(1.-smoothstep(.0,.026,y-upper));
  a*=exp(-min(.90,rimTone)*vec3(.39,.24,.14));
  a*=exp(-sparse*vec3(.21,.17,.12)*max(cap,.76*mou));
  a*=exp(-grain*(vec3(.18,.10,.009)*(.55+.64*cap)+speck*ends*(1.-.53*mou)));
  sh*=1.-min(.36,.26*grain);
 }
 /* Pigment varies across patches several mm wide, and again in the skin between pores. */
 float dark=dk[6].w,bone=bell((F-vec2(.36,7.035))/vec2(.18,.15))*front,ridge=bell((F-vec2(.12,7.49))/vec2(.25,.095))*front;
 float grain=clamp(dk[1].x*.60,.0,1.3)*(1.-.6*dk[1].w);
 M+=head*(1.-lips)*(-(.025+.08*dark)*(ridge+.7*chin)
   +texture_*(pigmentScale_*((n1-.5)*(.082+.10*dark)+(n2-.5)*.03)+((n4-.5)*.077+tiny*.092)*grain*(1.-smoothstep(.005,.012,foot)))*(.6+.34*cheek+.38*chin+.18*brow+.52*dark));
 M+=front*brow*texture_*(.09*(n3-.5)+.11*tiny)*(1.-smoothstep(.005,.012,foot));
 /* The vertex colours already carry blood in the pinna, outer
    cheek and nose. On pale skin leave room for that first layer. */
 // At a grazing angle neighbouring pigment granules share a pixel
 // but visible ridges still cast tiny warm shadows.
 float grazing=sideFace*smoothstep(1.02,1.37,longFoot/max(areaFoot,.0001));
 float ridges=min(1.35,texture_)*grazing*mature_*(1.-smoothstep(.009,.018,areaFoot));
 // Relief and pigment gather in separate small patches. Vary
 // their strength and keep follicle spacing stable.
 float clusters=smoothstep(.22,.74,.57*n2+.43*n1);
 a*=exp(ridges*(.54+.85*clusters)*(.09*(n3-.5)+.22*(n4-.5)+.26*tiny));
 // Where rows of pores follow the pull of the skin on the
 // forehead their long axis runs across it. Between the brows
 // the lines are shorter. Use the same coordinates as the folds.
 float across=front*clamp(brow+.55*between,0.,1.);
 float net=0.;
 if(across>.001){
  // Let creases get lost between the raised patches. Vary their
  // spacing and inclination over a few millimetres of the forehead.
  float t=y+.082*x*x+.012*(n1-.5)+.004*(n2-.5);
  vec3 knot=vec3(R.x*31.,t*139.,R.z*44.)+close_.w*.12;
  float trough=vn(knot)-.5;
  float line=furrow(68.*t+.31*n3+1.42*n1,.13,n2+.25*(n1-.5));
  // Only isolated stretches of a crease survive at portrait scale.
  net=trough*(.09+.45*smoothstep(.33,.75,n2))-.23*line;
 }
 float localGrain=.22*brow*front+.93*between+.69*insideCheek+.64*aboveLip+.17*chin-.34*cheek;
 float fine=detail*texture_*(localGrain+.51*fineSkin_.x*front*(1.-.7*lids));
 // Break the flush into quieter warm patches. Small islands of
 // concentrated pigment are darker, especially high on the forehead.
 float pigment=front*(brow*(.20+.71*smoothstep(.45,.82,n1))+.41*insideCheek+.20*cheek+.11*aboveLip);
 B-=close_.y*texture_*(spots+tiny*.5)*(.045*front+(.10+.155*fair_)*cheek)*(1.-lips);
 // Tiny specks also gather in groups, leaving clear intervals.
 float cluster=smoothstep(.32,.68,.67*n1+.33*n2);
 float speck=detail*(1.-.62*quiet)*pigment*cluster*smoothstep(.51,.73,n3)*smoothstep(.59,.93,n4+.18*brow*(n2-.5));
 a*=1.-speck*vec3(.050,.066,.072)*clamp(.65+.9*close_.z,0.,1.24);
 M+=fine*(.092*tiny+.061*(n4-.5));
 // Small pores that hold pigment on the inner and outer cheek.
 // Keep their floors dark even where the moist rim shines.
 float pitSeed=smoothstep(.735,1.04,n4+.53*tiny);
 float pore=detail*min(1.,.46+grain)*(.16+.84*dark)*(.94*insideCheek+.77*cheek)*pitSeed;
 a*=exp(-.052*pore+detail*across*(1.-.74*quiet)*(.042*net-(.071+.108*dark*texture_)*tiny));
 // The skin that sees the sun holds a little more ochre.
 // Break it into larger patches with a few dark freckles in
 // their midst. Keep the same grain on the tip and inner cheek.
 float sun=front*(1.-lips)*mature_*min(1.,.22*brow+.87*nose+.64*insideCheek+.38*cheek);
 float mark=vn((skinAxes*R+close_.w*.713)*17.+.18*n2+13.);
 float islands=smoothstep(.33,.79,.64*mark+.36*n1);
 float fleck=smoothstep(.52,.85,n3)*smoothstep(.49,.84,n2+.39*(n4-.5));
 float weather=clamp(.24+.54*close_.x+.52*close_.z,.24,1.35);
 float lightness=texture_*mature_*front*(1.-lips)*(1.-.85*lids)
                  *(.64+.36*weather)*min(1.25,mottle_);
 M+=lightness*(.14*(1.-.61*brow)*(mark-.5)+.095*(n3-.5));
 // Exposed scalp continues the sunlit skin above the brow.
 // Keep the fine grain as the surface turns away from the face.
 float crownSkin=smoothstep(7.71,8.10,y)*mature_;
 // The clear stretches between groups of pores are broader on
 // the outer cheek. Keep the centre of the chin a little warmer
 // than the skin in the shadow of the lip.
 float lowerSkin=min(1.,.86*cheek+.88*chin)*(1.-lips)*mature_;
 float clearSkin=1.-smoothstep(.21,.76,.60*n1+.40*mark);
 texture_*=1.+lowerSkin*(.38-.85*clearSkin);
 M+=lowerSkin*pigmentScale_*(.051*(mark-.5)+.027*(islands-.5));
 float pitsInSun=min(1.,nose+insideCheek+.72*flank+.81*crownSkin)*mature_*(1.-lips);
 M+=crownSkin*(.067+.127*(islands-.5)+.117*fleck);
 float ink=sun*weather*(.067*islands+(.09+.65*close_.z)*islands*fleck);
 // A pore can be hollow without holding pigment. Break up the
 // tiled relief with patches of bare and dark follicles.
 float filled=smoothstep(.22,.74,.36*mark+.38*n2+.26*n3);
 a*=exp(-ink*vec3(.42,.91,1.42)-(.014+.17*filled*filled)*pitsInSun*pit_);
 // The finest variation in pigment is seen more in value than
 // in hue. Keep blood and pigment at their usual colour on larger scales.
 float minuteB=close_.y*texture_*(spots+tiny*.5)*(.17+.25*cheek+.05*nose+.12*chin)*(1.-.6*lips);
 vec3 fineAbsorb=minuteB*dk[2].xyz+texture_*((n4-.5)*.11+tiny*.14)*dk[3].xyz;
 vec3 chroma=fineAbsorb-vec3(dot(fineAbsorb,vec3(.25,.65,.1)));
 a*=exp(-head*(M*dk[3].xyz+(B+BF)*dk[2].xyz-.54*detail*chroma));
 /* Thin skin below the eye shows the cooler colour of deeper
    vessels. The wings and forehead flush more readily and
    the skin around the mouth is paler. Vary these independently
    per sitter, in rest space so colour follows a turning head. */
 if(front>0.){
  vec4 tint=.72+.56*fract((close_.w+1.)*vec4(.75488,.56984,.41213,.31783));
  float below=bell(vec2((x-.297)/.17,(y-7.158-.38*(x-.3)*(x-.3))/.099));
  // Blood shows in the groove above the wing, less through the
  // free rim, where the skin is stretched over cartilage.
  float flush=bell((F-vec2(.16,6.95))/vec2(.056,.067));
  float flushBrow=bell((F-vec2(0,7.76))/vec2(.45,.255));
  vec3 zone=below*tint.x*vec3(-.003,-.012,-.015)+flush*tint.y*vec3(.010,-.014,-.012)
           +flushBrow*tint.z*(1.+texture_*pigmentScale_*(.35*(n1-.5)+.28*(n2-.5)))*vec3(.030,-.010,.018)
           // The paler skin round the mouth ends at the lips'
           // corners. Let the cheek show through alongside them.
           +ring*tint.w*mix(vec3(-.029,.013,.043),vec3(-.037,.018,.011),smoothstep(.234,.350,x));
  a*=1.+front*(1.-.24*dark)*(1.11+.28*n1)*zone;
  // The blood shows through beside the nose and along the
  // nostril, then fades towards the ear. Let the same small
  // vessels break up the colour on the chin and inner cheek.
  vec3 own=fract((close_.w+1.)*vec3(.81733,.74653,.51931));
  vec2 bend=vec2(.105*(n1-.5),.059*(n2-.5)+.047*(n1-.5));
  vec2 high=vec2(.238+.104*own.y,6.90+.103*own.z);
  float apple=bell((F-high-bend)/vec2(.216,.171));
  float wing=bell((F-vec2(.139,6.921)-.28*bend)/vec2(.131,.091));
  float pad=bell((F-vec2(.071,6.325)-.62*bend)/vec2(.158,.122));
  float bloom=smoothstep(.32,.72,.56*n1+.31*n2+.13*n3);
  float vessel=1.-smoothstep(.012,.067+.08*smoothstep(.003,.01,foot),abs(n2+.22*n3-.61));
  vessel*=smoothstep(.45,.72,n1)*(1.-smoothstep(.003,.01,foot));
  // Full flush is unusual. Keep a wide range of quieter
  // complexions before the small tail with very rosy cheeks.
  float rosy=smoothstep(.929,1.,own.x);
  float flow=(.18+.70*smoothstep(.12,.95,own.x)+.62*rosy)*smoothstep(.39,.93,close_.y);
  float cloud=min(1.,mottle_)*(1.-.52*fair_)*((.77+.31*rosy)*(bloom-.5)+.36*vessel);
  // Even a quiet flush spreads beyond the smaller vessels.
  float flushCheek=apple*(.26+.95*flow)*(.68+cloud);
  float warm=flushCheek+flow*(.61*wing+.10*nose)*(.59+cloud)+pad*(.29+.48*flow)*(.68+cloud)*(1.-.78*fair_);
  // Colour follows the cheek round towards the ear in broken
  // patches. Include depth as the surface turns away.
  float outer=bell((vec2(R.z,y)-vec2(.81,6.98)-bend)/vec2(.32,.318))*smoothstep(.37,.54,x);
  warm+=outer*(.35+.36*flow)*(.53+cloud);
  vec3 dry=.34*flushBrow*vec3(.021,.028,-.033);
  a*=exp(mature_*front*(1.-lips)*(1.-.55*dark)*
         (dry+warm*vec3(.092,-.120,-.050)+chin*mix(vec3(.039,-.009,.005),vec3(-.013,.018,-.003),fair_)));
 }

 // The skin from lash to crease is almost translucent. Colour
 // follows the resting margins so it travels with a blink.
 float lidFilm=0.;
 if(lidLines_.z>0.&&x<.53&&y>6.99&&y<7.50&&R.z>.91){
  float u=x-.31,low=lowerLidY(x);
  float d=low-y,up=y-foldY(x,0.);
  float width=smoothstep(.145,.213,x)*(1.-smoothstep(.392,.486,x));
  float strength=lidLines_.z*mature_*smoothstep(.91,1.20,R.z)*smoothstep(6.99,7.05,y)
                 *(1.-smoothstep(7.43,7.50,y));
  vec3 own=fract((close_.w+1.)*vec3(.57851,.24792,.19613));
  // Blood and pigment collect independently in small irregular patches.
  float mottled=min(1.25,mottle_);
  float patchy=clamp(.65+mottled*(1.46*(n2-.5)+.78*(n1-.5)+.61*(n3-.5)),.04,1.52);
  float pigment_=vn(q*17.+.31*n2)-.5;
  float lid=width*smoothstep(-.006,.010,up)*(1.-smoothstep(.027,.067,up));
  vec3 red=vec3(.076,-.086,-.043)*(1.-.41*dark);
  vec3 brown=vec3(-.059,-.119,-.147);
  float vein=1.-smoothstep(.015,.083,abs(n2+.14*n3-.492));
  vein*=min(1.6,4.*dk[6].y)*smoothstep(.42,.75,n1+.12*n4)*(1.-smoothstep(.002,.008,areaFoot));
  vec3 film=lid*(mix(red,brown,own.x)*(.24+1.01*patchy)
    +vec3(-.14,-.066,.028)*vein*(1.-.49*dark));
  lidFilm=lid*strength*bell(vec2(u/.109,(up-.021)/.024));
  // High on the roll under the lashes the colour thins. Below it
  // a cooler hollow slopes down and away from the inner corner.
  float rise=width*bell(vec2((d-.016+.005*(n2-.5))/.012,u/.172));
  float hollow=bell(vec2((x-.236)/.114,(y-7.193+.39*(x-.238)+.014*pigment_)/.046));
  float corner=bell(vec2((x-.156)/.057,(y-7.260+.31*(x-.156))/.073));
  float root=bell((F-vec2(.093,7.208))/vec2(.055,.107));
  vec3 thin=mix(vec3(-.023,-.019,-.009),vec3(.011,-.014,-.023),own.y);
  film+=.56*hollow*(thin*(.31+.84*patchy)+brown*(.10+1.7*mottled*pigment_));
  film+=(corner+.62*root)*red*(.06+.39*own.z+.59*patchy);
  film+=width*bell(vec2((d-.027)/.036,0.))*red*(.27*patchy);
  // Only the thin inner third transmits the colour of the vessels.
  float medial=bell(vec2((x-.228)/.065,(d-.024-.19*(x-.23))/.031));
  vec3 veil=mix(vec3(-.055,-.121,-.026),vec3(-.045,-.125,-.15),own.y);
  film+=(medial+.57*corner)*veil*(.39+.84*patchy);
  film+=rise*vec3(.106,.092,.098)*(.60+.76*n3);
  a*=exp(strength*film);
  lidFilm+=strength*rise*(.48+.68*n4);
 }
 float earRelief=0.;
 ${SI.ears?.finish||''}
 /* Concealer goes under liner and shadow, feathered down to the cheekbone and thinner at the outer corner. */
 if(conceal_.a>0.&&front>0.&&x<.58&&y>7.0&&y<7.31){
  float u=x-.305,d=7.235+1.48*u*u-y;
  float f=conceal_.a*front*bell(vec2((x-.285)/.148,(d-.060)/.084))*smoothstep(-.012,.013,d)*(.93+.12*n3);
  a=mix(a,conceal_.rgb,f);sh*=1.-.7*f;rr=mix(rr,.65,f);}
 /* Powder drawn out below the lashes. Follow the lower lid in the coordinates of the head before its expression (face.js), fading at the corners. */
 if(lower_.a>0.&&front>0.&&x>.16&&x<.60&&y>7.01&&y<7.38){
  float u=min(.122,x-.31),d=7.236+u*u*mix(1.05,2.0,step(0.,u))+.004*(n4-.5)-y;
  float start=.17+.27*endsLid_.x,tail=endsLid_.y,turn=smoothstep(.39,.465,x)*smoothstep(0.,.04,tail);
  float r=(d+.018*turn)/smudge_,fade=smoothstep(start,start+mix(.13,.027,endsLid_.x),x)*(1.-smoothstep(.395+.43*tail,.475+tail,x));
  float f=lower_.a*front*fade*smoothstep(-.016-turn*(.018+smudge_),0.,d)*exp(-r*r)*(.90+.16*n3);
  a=mix(a,lower_.rgb,f);sh*=1.-.85*f;rr=mix(rr,.74,f);}
 // Lash roots cast a soft band that widens towards the temple.
 // Follow the last points of the upper rim down through the canthus.
 if(x>.16&&x<.494&&y>7.144&&y<7.46&&R.z>1.){
  float u=x-.32;
  float path=mix(7.331-2.37*u*u,7.29-.88*(x-.443),smoothstep(.371,.430,x));
  path+=.78*max(x-.442,0.)-.009*bell(vec2((x-.419)/.014,0.));
  float d=y-path,run=smoothstep(.19,.28,x)*(1.-smoothstep(.405,.463,x));
  float width=mix(.011,.018,smoothstep(.27,.44,x));
  float lash=run*exp(-pow(abs((d-.004)/width),2.));
  float wedge=bell(vec2((x-.445)/.052,(d+.003)/.035));
  float coverage=mix(.27,.42,smoothstep(.35,.422,x));
  a*=1.-min(.58,coverage*lash+.10*wedge)*vec3(.94,1.,1.);
 }
 /* Mica on the moving lid. A few grains face the light. The rest make a much softer patch of silver over the shadow, losing strength toward the crease. */
 if((shimmer_>0.||liner_.a>0.)&&R.z>1.&&x>.13&&x<.49&&y>7.16&&y<7.47){
  float u=x-.318,top=7.331-2.37*u*u-.010*smoothstep(.103,.146,abs(u)),low=7.241+u*u*mix(1.05,2.25,step(0.,u)),d=y-top;
  if(shimmer_>0.&&d>.003){
   float glow=shimmer_*bell(vec2(u/.091,(d-.035)/.028))*smoothstep(.004,.023,d),grain=smoothstep(.07,.37,tiny);
   a+=glow*(.135+.3*grain)*vec3(.88,.94,1.);sh=mix(sh,1.2,glow);rr=mix(rr,.33,glow);wet=glow*grain;}
  /* Draw along both edges where they join, leaving the tear itself bare. */
  if(liner_.a>0.){
   float k=min(abs(d),abs(y-low)),edge=exp(-k*k/.000135);
   float ends=.31*bell((F-vec2(.438,7.289))/vec2(.024,.022))+.81*bell((F-vec2(.166,7.263))/vec2(.016,.017));
   float band=edge*smoothstep(.149,.179,x)*(1.-smoothstep(.397,.449,x))*(.56+.42*smoothstep(.065,.13,abs(u)));
   float f=liner_.a*min(1.,ends+band)*smoothstep(.0001,.0014,length(F-vec2(.180,7.2655)));
   a=mix(a,liner_.rgb,f);sh*=1.-f;rr=mix(rr,.69,f);}}
 /* A film of tears stands between the eye and the edge of the lower lid. Follow the lower shelf of eyes.js (less than half a mm in the coordinates of the standard head). At the corner all its points share one place on that head, so sample the real surface. */
 if(x>.16&&x<.45&&y>7.19&&y<7.31&&R.z>1.){
  float u=x-.31,d=y-lowerLidY(x);
  float strip=smoothstep(.18,.22,x)*(1.-smoothstep(.405,.44,x));
  // The margin rises a little towards the tear duct in the resting mesh.
  float bank=d+.0014-.006*(1.-smoothstep(.196,.312,x));
  float shelf=strip*(1.-smoothstep(.0016,.0062,abs(bank)));
  float corner=1.-smoothstep(.0001,.0011,length(F-vec2(.180,7.2655)));
  // The corner by the nose is a small smooth body of moist flesh, with one soft light on it.
  corner=max(corner,bell((F-vec2(.197,7.265))/vec2(.014,.009))*smoothstep(1.33,1.37,R.z));
  float bead=bell((F-vec2(.200,7.263))/vec2(.006,.004))*smoothstep(1.33,1.37,R.z);
  // The edge of the lower lid is paler and pinker than the skin below it, and moist.
  a*=1.+shelf*vec3(.056,-.045,-.006);
  vec3 flesh=mix(vec3(.13,.056,.046),vec3(.66,.36,.32),smoothstep(.055,.29,a.g));
  a=mix(a,flesh,corner*.6);
  float w=max(shelf*waterline_,corner);
  // The inner wall of the shelf, away from the dry skin carrying
  // the lashes. In the rest mesh the temple turns away more steeply.
  float edgeZ=1.392-1.82*u*u-.006*smoothstep(.04,.12,u);
  float lip=shelf*bell(vec2((R.z-edgeZ)/.003,0.));
  // Keep a fine line of pink under the makeup. The rest falls
  // under the last lashes, in the same shade as the outer white.
  a=mix(a,flesh,lip*.20);
  float tail=smoothstep(.35,.422,x)*(1.-smoothstep(.428,.476,x));
  a*=1.-.26*tail*(1.-smoothstep(.002,.026,abs(d)));
  // A thin tear film reflects a few broken points along the inner wall.
  float sheen=smoothstep(.54,.85,vn(q*vec3(189.,32.,32.)));
  float thread=shelf*bell(vec2((R.z-edgeZ+.0006)/.0038,0.));
  float glimmer=(.045*shelf+thread*(.05+.42*sheen)*(1.-.84*tail))*waterline_;
  wet=-max(.84*bead,min(.92,glimmer));
  sh=mix(sh,.45,w);rr=mix(rr,.42,w);}
 /* The groove ends under the wing. Follow the same curved section
    as the flesh and let the skin on its outer bank carry light. */
 // The groove descends from beside the tip to the upper edge of the wing.
 float wingTop=bell(vec2((x-.139)/.058,(y-6.961+.81*(x-.14))/.022))*smoothstep(1.485,1.56,R.z)*(1.-smoothstep(1.60,1.64,R.z));
 shade_+=hiddenBy(.030,.008)*wingTop;
 float alar=0.,foldN=0.;
 if(x<.21&&y>6.78&&y<6.96&&R.z>1.36){
  vec2 turn=(F-vec2(.114,6.8915))/vec2(.061,.064);
  // The sheltered part is deepest behind the lobe. The two
  // free rims turn towards the light at slightly different angles.
  vec2 bias=fract((close_.w+sign(R.x)*.413)*vec2(.61803,.35477))-.5;
  float inset=(length(turn)-1.)/.148+.29*(n2-.5);
  float floor_=smoothstep(.090,.134,x)*(1.-smoothstep(6.87,6.94,y));
  foldN=exp(-.55*inset*inset)*floor_*smoothstep(1.40,1.47,R.z)*(1.-smoothstep(1.52,1.56,R.z));
  // The wings meet the lip on a crescent. At its inner end the
  // floor rises into the aperture. Keep the two shadows independent.
  float contact=exp(-2.2*inset*inset)*smoothstep(.068,.102,x)*
     (1.-smoothstep(6.844,6.886,y))*smoothstep(1.40,1.475,R.z);
  // A low opening exposes a sloping sill. It receives reflected
  // light from the upper lip right up to the edge of the passage.
  float narrow=smoothstep(0.,1.42,-(R.x<0.?noseShade_.z:noseShade_.w));
  float bankLight=narrow*(1.-smoothstep(6.829,6.863,y))*smoothstep(.050,.092,x);
  contact*=1.-.74*bankLight;
  foldN*=1.-.44*bankLight;
  float corner=smoothstep(.127,.165,x)*(1.-smoothstep(6.853,6.918,y));
  float core=foldN*exp(-2.85*inset*inset)*(.35+1.12*corner);
  float seal=noseShade_.x;
  a*=exp(-core*(.13+.13*bias.x)*max(0.,1.+seal));
  foldN*=.77+.40*corner;
  shade_+=.5*hiddenBy(.021,.028)*foldN*(1.+min(seal,0.));
  a*=exp(-vec3(.92,1.,1.)*contact*(.20+.20*seal+.55*max(seal,0.)));
  /* Skin rolls over the rim before the passage falls into shadow.
     The sill and free edge scatter more light than the inner wall. */
  float b=.4439*(x-.094)+.8961*((y-6.864)*.6+(R.z-1.583)*.8);
  float rim=clamp((x-.094)/.045,-1.,1.);
  b+=.012*bias.x*rim+.004*(n2-.5);
  float inner=smoothstep(.04,.073,x)*(1.-smoothstep(.116,.149,x-.008*bias.y));
  float bank=smoothstep(.041,.068,x);
  float wall=inner*smoothstep(-.059,-.024,b)*(1.-smoothstep(.009,.036,b))*smoothstep(6.817,6.847,y)*(1.-smoothstep(6.88,6.912,y));
  alar=inner*bell(vec2((b-.042)/.021,(y-6.891)/.046));
  float hollow=clamp(-foldsOn(R),0.,1.);
  // The roof sees little of the room. Keep one absorption term
  // for the lining and one for the ambient light lost under the rim.
  float deep=noseShade_.y;
  float floorLight=inner*(1.-smoothstep(-.044,.006,b))*smoothstep(6.798,6.835,y);
  float away=smoothstep(.071,.138,x);
  // A low arch catches a sliver of light from the upper lip.
  float roof=inner*bank*bell(vec2((b-.004)/.028,(y-6.863)/.029));
  float sill=inner*bank*bell(vec2((b+.029)/.020,(y-6.837-.011*bias.y)/.019));
  floorLight+=sill*(.46+.44*narrow);
  float passage=inner*bank*bell(vec2((b+.011)/.032,(y-6.854)/.034));
  float under=bell(vec2((b+.015)/.035,(y-6.855)/.024))*
     smoothstep(.041,.072,x)*(1.-smoothstep(.108,.145,x))*smoothstep(1.505,1.535,R.z);
  // Light through the walls is warm, including at the narrow end
  // beside the pillar. The sill receives light from the upper lip.
  float lining=max(wall,passage);
  passage*=1.+.21*bias.y-.31*sill+.15*narrow;
  a=mix(a,max(a,scalp_*vec3(.55,.39,.35)),.8*hollow*(1.-.94*lining));
  a*=exp(-vec3(.82,.98,1.)*(passage+.58*roof)*(1.28+.47*narrow+deep*.66));
  a=mix(a,max(a,scalp_*vec3(.21,.105,.08)),(.60-.31*deep)*lining);
  // Resolve the curled rim in the same oblique plane as NOSTRIL
  // in face.js. The passage tapers where it meets the column.
  float u=(x-.094)/(.044+.003*bias.y);
  float v=(b+.037-.005*u*u)/(.025+.005*rim-.002*narrow);
  float lip=length(vec2(u,v));
  float tunnel=(1.-smoothstep(.61,1.17,lip))*smoothstep(6.825,6.851,y)
              *(1.-smoothstep(6.891,6.945,y));
  // The rim transmits red. Reflected light from the upper lip
  // falls off rapidly beyond the sill.
  float glow=bell(vec2((lip-1.08)/.19,0.))*inner*
      smoothstep(-.037,-.024,b)*smoothstep(6.833,6.854,y);
  a*=1.+glow*vec3(.10,-.071,-.094);
  a*=exp(-vec3(1.38,1.78,1.88)*tunnel*(1.+.47*deep));
  a*=1.+floorLight*vec3(.36,.30,.29)*(.68+.5*away)*(1.-tunnel);
  shade_+=hiddenBy(.017,.036)*max(roof,under)*max(.12,1.-.52*floorLight);
  /* The base of the septum shelters a shallow arc of the philtrum.
     It turns upward at the sides into the floor of each nostril. */
  float foot=bell(vec2(x/.055,(y-6.81-4.9*x*x)/.026))*smoothstep(1.51,1.56,R.z);
  a*=1.+foot*vec3(.025,.013,.012);
  shade_+=hiddenBy(.047,.022)*foot;
  sh*=1.-max(foot,max(wall,foldN));}
 /* The upper lip turns away from the sky, the lower one up to it. Follow the red border of face.js, where velvet becomes skin over a few mm. Let the two lips take pigment independently. */
 // The columns beside the philtrum run from the two peaks of
 // the bow towards the nose. A narrow groove separates the crests.
 float vermilionHeight=0.;
 if(x<.145&&y>6.682&&y<6.815&&R.z>1.21){
  float t=smoothstep(6.69,6.81,y),crest=mix(.064,.036,t);
  float mask=smoothstep(1.21,1.35,R.z)*smoothstep(6.682,6.717,y)*(1.-smoothstep(6.774,6.815,y));
  float rise=mask*bell(vec2((x-crest)/.033,0.));
  float groove=mask*bell(vec2(x/.029,0.));
  vermilionHeight=.0004*rise-.0004*groove;
  a*=exp(.026*rise-.030*groove);
  sh+=.010*rise;}
 // At rest on fair skin, let the complexion come through between
 // the fine red streaks in bare lips. A tint has its own finish.
 float bareRest=lipFinish_.z*dk[7].x*(1.-dk[1].w)*smoothstep(.15,.43,scalp_.g)
                *(1.-smoothstep(.008,.11,openMouth_));
 if(R.z>1.10&&x<.27&&y>6.46&&y<6.73){
  float d=y-6.608,low=1.-smoothstep(-.009,.009,d),w=smoothstep(1.10,1.25,R.z)*(1.-smoothstep(.256,.276,x));
  float top=lipTop(x);
  // Blood fades into skin over longer distances on the sides.
  // Change the width of that transition along a smooth contour.
  vec3 lipUV=vec3(R.x,d,close_.w*.17);
  float sweep=vn(lipUV*vec3(9.,6.,3.));
  float sideLip=smoothstep(.072,.234,x);
  float bottom=lipBottom(x)-.010*(1.-sideLip),edge=min(top-y,y-bottom)+.006*(sweep-.5)+.0018*(n3-.5);
  // Where the lips meet, the red narrows before the seam ends.
  float paintedEdge=edge-.025*smoothstep(.14,.237,x);
  edge+=.007*smoothstep(.195,.262,x);
  float fringe=(.002+.015*low+.007*sideLip)*(.53+.94*sweep);
  float coat=w*smoothstep(-.003-fringe,.010+fringe,edge);
  float bareLip=lipFinish_.z;
  float pigment=mix(lipTint_.x,lipTint_.y,low)+cornerTone_*smoothstep(.077,.197,x)*(1.-.46*bareLip);
  /* Blood in the lips shows cooler and redder than the skin beside it. */
  float deepLip=1.-smoothstep(.085,.20,scalp_.g);
  /* Thin vermilion shows more of the vessels on the lower lip.
     The upper lip retains more of the skin's own pigment. */
  float flush=a.r*scalp_.g/max(.0001,a.g*scalp_.r);
  vec3 vessels=mix(vec3(.085,-.055,.035),vec3(-.055,.041,.013),smoothstep(.95,1.58,flush));
  vec3 blood=mix(vec3(.030,.014,.026),vessels,deepLip);
  a*=1.+coat*(vec3(.084,-.070,.014)+mix(vec3(.027,-.004,.012),blood,low));
  a*=exp(-coat*(pigment*vec3(.59,.82,.77)+vec3(.144-.098*low-.081*(1.-grownMan_)*(1.-low)-.082*(1.-smoothstep(.055,.175,x))-.076*grownMan_*(1.-low)+.095*(n3-.5)+.052*tiny)));
  // At the sides the vermilion is quieter, particularly above.
  // The lower lip runs cooler at its edge and flushes where it
  // turns in below the centre of the seam.
  float spanLip=mix(top-6.608,6.608-bottom,low);
  float along=abs(d)/max(.014,spanLip);
  float centreLip=1.-smoothstep(.046,.145,x);
  float innerLip=1.-smoothstep(.075,.35+.19*low,along);
  float outside=smoothstep(.48,.97,along);
  vec3 flank=mix(vec3(-.101,.061,-.012),vec3(-.121,.081,-.034),low);
  vec3 outerLip=mix(vec3(-.036,.040,-.036),vec3(-.096,.055,-.011),low);
  vec3 inner=mix(vec3(.272,-.158,.085),vec3(.275,-.136,-.087),low);
  vec3 tint=mix(flank,outerLip,centreLip)+mix(vec3(.062,-.023,.053),vec3(-.009,.008,.012),low)*outside;
  tint=mix(tint,inner,innerLip*(.36+.64*centreLip));
  // Even a painted lip thins over the dry rim and darkens
  // where it turns in. Leave a warmer return along the seam.
  float tuckLip=innerLip*(.58+.42*centreLip)*(.7+.6*sweep);
  a*=exp(coat*(tint-tuckLip*vec3(.152,.275,.267)));
  // Keep the side of the upper rim readable all the way to
  // the corner, and carry the red up from the wet seam.
  float upper=w*(1.-low)*smoothstep(-.006,.010,edge);
  a*=exp(upper*(vec3(.153,.095,.117)+vec3(.019,-.008,.02)*sideLip));
  // It rolls inwards there, out of the lamp, and looks cooler.
  a*=exp(-upper*smoothstep(.070,.245,x)*vec3(.40,.37,.24)-coat*low*smoothstep(.15,.262,x)*vec3(.17,.15,.10));
  float sideRed=coat*smoothstep(.061,.164,x)*(1.-smoothstep(.190,.255,x));
  a*=exp(sideRed*vec3(.066,-.135,-.058));
  // Bare lips show skin pigment through the dry outer surface.
  // Leave the warmer pink mostly at the inner turn of the lower lip.
  float skinLip=bareLip*mix(.12,.75,grownMan_)+.42*bareRest;
  float dryLip=skinLip*w*smoothstep(-.012,.013,edge);
  float exposed=1.-.65*centreLip*innerLip*low;
  a*=exp(dryLip*exposed*mix(vec3(-.038,.046,-.057),mix(vec3(-.134,-.024,-.191),vec3(-.051,-.063,-.086),deepLip),low));
  vec3 blush=scalp_*mix(vec3(.69,.57,.53),vec3(.86,.64,.59),low);
  a=mix(a,blush,dryLip*exposed*(.09+.09*sideLip+.07*outside));
  // Let the driest skin interrupt a strong pink lower lip. Keep
  // a narrow damp, red return just inside it.
  float pink=low*smoothstep(1.21,1.86,flush);
  // Bare lips retain more of the surrounding skin at the dry
  // lower edge. The thin inner surface still shows the blood.
  float bareLow=grownMan_*bareLip*coat*low*(1.-.86*deepLip);
  float paleRoll=smoothstep(.04,.31,-lipTint_.y);
  a=mix(a,blush,bareLow*exposed*(.27+.29*paleRoll));
  a*=exp(-bareLow*paleRoll*vec3(.21,.105,.19));
  float streak=.72*(sweep-.5)+.84*(vn(lipUV*vec3(39.,19.,8.))-.5)+.37*(n3-.5);
  // Uneven circulation beneath the dry red breaks the broad light
  // between the furrows, including under a translucent lip tint.
  a*=exp(streak*coat*(.44+.56*low)*vec3(.109,-.231,-.124));
  a=mix(a,blush,bareRest*pink*coat*exposed*(.32+.17*outside));
  a*=exp(bareRest*coat*(streak*vec3(.084,-.24,-.156)
      -mix(vec3(.028,.038,.061),vec3(.073,.123,.141),low)));
  // Small vessels break through the thinner skin near the seam.
  // On dark skin keep the brown of the upper lip and let just the
  // underside of the seam turn pink.
  // Where pale skin shows a strong flush already, give the
  // exposed lower lip less extra pink.
  float paleFlush=low*smoothstep(.22,.40,scalp_.g)*smoothstep(1.13,1.58,flush);
  float flushLip=bareLip*coat*(.52+.48*centreLip)*(1.-.52*outside)*(1.-.55*paleFlush);
  float blushLip=.48*(n2-.5)+.52*(sweep-.5)+.63*streak;
  vec3 rose=mix(vec3(.102,-.123,-.078),vec3(.101,-.129,.018),low);
  vec3 cocoa=mix(vec3(-.215,.055,.034),vec3(-.115,.071,.083),low);
  a*=exp(flushLip*(mix(rose,cocoa,deepLip)+blushLip*vec3(.171,-.258,-.052)));
  float crimson=bareLip*coat*smoothstep(.57,.98,1.-along);
  a*=exp(-crimson*(1.-deepLip)*vec3(.023,.155,.112));
  // The pale roll already has a little pigment contrast on the mesh.
  // Keep the fine relief here, with only a trace of extra light where
  // the crests run into the skin above the bow.
  float bowPeak=bell(vec2((x-.055)/.052,0.))*(.36+.84*sweep);
  // The dry rim thins and loses colour first, particularly in
  // older skin. Preserve the peaks longer than the outer slopes.
  float lateLip=dk[1].z;
  float dryEdge=smoothstep(.22,.96,along+.23*(sweep-.5));
  float worn=w*(1.-smoothstep(.0,.032,-edge))*dryEdge;
  vec3 skinAtLip=scalp_*mix(vec3(.71,.64,.59),vec3(.83,.71,.67),low);
  float veil=(.032+(.028+.15*low)*sideLip+.33*lateLip)*(1.-.76*bowPeak*(1.-lateLip));
  // Beside photographs living lips are pink, neither salmon nor mauve.
  // The skin below already brings most of the coolness.
  a*=exp(coat*(1.-deepLip*.6)*vec3(0.,-.045,.03));
  // Bare lips are quieter than one remembers them: the upper one is a
  // brown shade of the skin, the lower one darker than the chin.
  a*=exp(bareLip*coat*(1.-deepLip*.6)*(mix(vec3(-.10,.035,.02),vec3(-.085,-.07,-.05),low)+grownMan_*vec3(-.035,.015,0.)));
  a=mix(a,skinAtLip,worn*veil*(.68+.21*bareLip)*(1.-.75*whiskerEdge_.w));
  a=mix(a,skinAtLip,.19*lateLip*bareLip*coat);
  // At the peaks the pale roll borders the red directly. Keep
  // a narrow pigment edge here even on a softly tinted mouth.
  float bowEdge=w*(1.-low)*bell(vec2((x-.066)/.112,0.))*(1.-.65*lateLip);
  float lipSide=bell(vec2((edge-.009)/.012,0.));
  float skinSide=bell(vec2((edge+.008)/.009,0.));
  a*=exp(bowEdge*(skinSide*vec3(.030,.050,.034)*(1.-.52*deepLip)-lipSide*vec3(.045,.115,.086)));
  float rim=w*bowPeak*bell(vec2((top-y+.006)/.009,0.));
  a*=1.+rim*vec3(.014,.018,.017);
  float rimSide=w*bell(vec2((top-y+.012)/.016,x/.213))*(1.-.96*bowPeak);
  a*=exp(-(.064+.066*deepLip)*rimSide);
  vermilionHeight+=.00057*rim;
  if(lateLip>0.){
   // A scattering of fine radial lines runs across the border.
   float ray=R.x/(1.+1.16*abs(d))+.003*(n2-.5);
   float thread=vn(vec3(151.*ray,15.*d,close_.w*.65));
   float run=vn(vec3(49.*ray,8.*d,close_.w*.88));
   float cut=smoothstep(.56,.94,thread)*smoothstep(.26,.64,run);
   float fine=w*lateLip*cut*bell(vec2(x/.172,edge/.052));
   a*=exp(-fine*.19);
   vermilionHeight-=fine*.00083;
  }
  // An opaque coat covers the colour of the underlying skin.
  // Leave the wet seam, folds and the light on the wax intact.
  // Opaque lipstick follows the full lip closer to the corner.
  paintedEdge+=.021*smoothstep(.143,.222,x)*bell(vec2(d/.020,0.));
  float cover=smoothstep(1.10,1.25,R.z)*(1.-smoothstep(.220,.242,x));
  float paint=smoothstep(.48,1.,lipstick_.w)*cover*smoothstep(-.007,.005,paintedEdge);
  vec3 enamel=lipstick_.rgb;
  float strongest=max(max(enamel.r,enamel.g),enamel.b);
  enamel*=mix(vec3(.58),vec3(1.05),enamel/max(strongest,.001));
  a=mix(a,enamel,paint*(1.-.26*innerLip));
  if(lipTint_.z>0.){
   // Where the red narrows, let the transition narrow with it.
   // Preserve the thin strip of vermilion up to the dimple.
   // The lower lip stays red down to its edge. A wide fade there
   // leaves a band of bare skin on the roll, like paint worn off.
   float fade=min(lipTint_.z*(.40+.10*low+.36*sideLip)*(.62+.76*sweep),max(.004,(.76-.46*low)*spanLip));
   float f=(1.-smoothstep(-.002,fade,edge))*smoothstep(-.023,.005,edge)*w;
   float taper=smoothstep(.115,.227,x);
   f*=(1.-paint)*mix(.55+.14*taper-.35*bowPeak,.52-.06*taper,low)*smoothstep(.001,.019,abs(d));
   // Do not paint the bare complexion back over clipped whiskers
   // along the lower edge. Keep their cooler tone through the fade.
   float roots=whiskerEdge_.w*low*taper*smoothstep(.04,.31,whiskers_.y+whiskers_.x);
   vec3 skinEdge=scalp_*(.84+.065*(sweep-.5))*mix(vec3(1.),vec3(.69,.77,.84),roots);
   a=mix(a,mix(min(skinEdge,a*vec3(1.09,1.65,1.22)),skinEdge,.37+.23*taper),f);}
  // A dense beard at the chin still shows through the pale roll.
  // Keep the reflected skin subdued over roots just outside the red.
  if(whiskers_.y>.32&&whiskerEdge_.z>.18){
   float dense=low*smoothstep(.32,.85,whiskers_.y)*smoothstep(.18,.85,whiskerEdge_.z);
   dense*=smoothstep(-.013,.018,x-parting_.x+.013)*(1.-smoothstep(parting_.y-.03,parting_.y+.03,x));
   float shadow=dense*w*bell(vec2((y-bottom+.007)/.024,x/.295))*smoothstep(6.46,6.485,y);
   a*=exp(-shadow*vec3(.48,.39,.33));}
  /* A thin film of saliva lies across the folds. It gathers near
     the inward turn of the lower lip and along the upper border.
     The deepest wrinkles interrupt the reflection. */
  {
   float gloss=mix(lipGloss_.x,lipGloss_.y,low);
   if(gloss<0.)gloss=.18+.115*deepLip;
   gloss*=(1.-.43*skinLip)*(1.-bareLip*(.21+.21*dk[1].z));
   // A narrow reflection survives on the inward turn even
   // when the outer surface is dry and strongly pigmented.
   gloss+=.082*deepLip*bareLip*low*(1.-gloss)*smoothstep(.0,.004,gloss);
   float drift=vn(lipUV*vec3(32.,36.,9.))-.5;
   vec3 folds=lipFolds(R.x,d,along,drift);
   float grain=vn(lipUV*vec3(123.,172.,19.))-.5;
   float fleck=vn(lipUV*vec3(89.,209.,29.))-.5;
   float dry=(1.-smoothstep(.69,1.08,along))*(1.-.32*gloss);
   folds*=(.86+.14*centreLip)*(.77+.40*n3+.18*grain+.14*fleck);
   // Keep the broad grooves visible when their finest edges
   // fall below a pixel. Let the narrower ridges soften first.
   float relief=lipFinish_.y*coat*mature_*(.64+.46*low)*(1.-smoothstep(.008,.015,areaFoot));
   vermilionHeight+=relief*(dot(folds,vec3(-.00052,.00019,-.00017))+.00058*dry*fleck);
   a*=exp(relief*(dot(folds,vec3(-.21,.084,-.06))
       +dry*(.14*grain+.17*fleck+.14*tiny+.10*(n4-.5))));
   // A soft reflection spans the centre of the lower lip. The
   // creases interrupt it and a few of their banks catch the lamp.
   float satin=lipFinish_.x;
   float split=clamp(1.+lipFinish_.y*dot(folds,vec3(-.88,.39,-.34)),.11,1.39);
   float pool=vn(lipUV*vec3(69.,31.,9.));
   float peak=smoothstep(.68,.91,n4+.39*tiny+.24*fleck)*smoothstep(.27,.64,pool);
   // Follow the changing height of the roll. Saliva bridges the
   // finer furrows before it runs back into the mouth.
   float arc=d+.41*spanLip+.012*(sweep-.5)+.004*(n3-.5)+.005*drift;
   float shift=.087*(vn(vec3(11.,close_.w*.38,1.))-.5);
   float roll=coat*low*bell(vec2((R.x+shift+.020*(sweep-.5))/.131,arc/(.029+.006*satin)));
   float bowLight=w*bowPeak*bell(vec2((top-y+.005)/.008,0.));
   // Even a dry surface retains a little moisture in the creases
   // of the lower lip. Keep a matte finish matte at zero gloss.
   float sheen=mix(sqrt(gloss),gloss,.56*skinLip);
   // The inward edge stays damp between creases even on a dry
   // mouth. Break up the reflection on both banks of the seam.
   float damp=bareLip*smoothstep(0.,.01,gloss)*(1.-gloss)*(.64-.31*lateLip);
   float band=coat*bell(vec2((R.x+.45*shift)/.146,(d-.017+.007*drift)/.014));
   float beads=clamp(.65+.9*grain+.62*fleck+.31*drift,.0,1.22)*split;
   sheen+=.21*damp;
   float poolLight=clamp(.65+.53*pool+.25*grain+.12*fleck,.47,1.26);
   float layer=smoothstep(.04,.31,along)*(1.-smoothstep(.53,.86,along));
   float poolFilm=sheen*roll*layer*(1.-.48*deepLip)*mix(1.,split,.38)*poolLight;
   float film=poolFilm*(.87-.26*gloss)+roll*gloss*.22*peak;
   film+=bowLight*gloss*(.13+.25*gloss)*(1.-.52*deepLip);
   film+=band*(.26*damp+.21*gloss)*beads;
   film+=roll*damp*.12*beads;
   float balm=gloss*coat*smoothstep(.008,.025,abs(d));
   float spread=low*balm*bell(vec2(x/.164,(d+.027)/.043));
   wet=-mix(.89,.64,satin)*film*(1.+.38*(1.-gloss));
   sh=mix(sh,.06,coat)+(.14*balm+.30*spread)*mix(1.,split,.44)+.79*film;
   rr=mix(rr,.51-.075*gloss+.046*satin,coat);}}
 /* The lower lip shields the hollow above the chin. Match the arc of jaw.fold_mm on the standard head in face.js. */
 if(y>6.35&&y<6.61&&x<.3&&R.z>1.17){
  float v=y-6.454-.65*x*x;
  // The mesh already shades the fold. The remaining occlusion
  // is strongest close to the lip, before the chin turns out.
  float depth=(.29+.24*foldLip_)*smoothstep(1.17,1.35,R.z);
  float hollow=bell(vec2(x/.110,v/.038));
  float ledge=bell(vec2(x/.111,(y-lipBottom(x)+.017+.005*(n1-.5))/.024));
  float f=min(1.,depth*mix(.17*hollow+.78*ledge,hollow,smoothstep(.012,.13,openMouth_)));
  a*=1.-f*vec3(.46,.56,.58);sh*=1.-f;}
 /* Closed lips touch along a fine line and tuck into the pits at the corners. When the mouth parts the line breaks in the middle first. */
 if(x<.30&&abs(y-6.608)<.075&&R.z>1.){
  float end=smoothstep(.12,.245,x);
  float pressure=.42*(n1-.5)+.15*(n2-.5);
  float d=(y-6.608+.002*(n2-.5)+.0007*(n3-.5))/(.0062-.0028*end+.006*pressure);
  float closed=1.-smoothstep(.006,.13+.27*end,openMouth_);
  /* Contact under the turned-in edges follows the seam. It
     screens the light before the skin disperses it. */
  float meet=lipContact_;
  // Contact follows the skin through the overlap. Otherwise the
  // dark line disappears behind the lower lip when the lips press.
  float station=clamp(R.x/.031+6.,0.,12.);
  int j=min(11,int(station));
  vec2 heights=mix(lipMeeting_[j],lipMeeting_[j+1],station-float(j));
  float reach=(y>6.608?heights.x:heights.y)*(1.-smoothstep(.185,.245,x));
  float bridge=smoothstep(.005,.015,reach);
  float nearEdge=max(0.,abs(y-6.608)-reach)/.008;
  float press=closed*bridge*exp(-nearEdge*nearEdge);
  a*=exp(-press*(.62+.49*meet+.25*pressure)*vec3(.76,1.,.90));
  sh*=1.-press;wet*=1.-press;
  float seat=smoothstep(.015,.09,x)*(1.-smoothstep(.145,.211,x));
  float crease=closed*exp(-d*d/(1.18+.15*seat+.27*meet))*(.83-.29*end+.071*seat+.31*meet+pressure)*(1.-smoothstep(.215,.266,x));
  /* Neither bank lights the very bottom of a closed seam.
     Dampen the diffuse return there as well as the wet glint. */
  float spot=closed*bell(vec2((x-.256)/.018,(y-6.608)/.012));
  a*=exp(-(crease*(.52+.12*seat-.03*end)+.15*spot)*vec3(.84,1.,.96));
  // Contact changes the narrow core independently of pigment.
  // Avoid spreading this shade onto the skin outside the corners.
  float core=closed*exp(-.19*d*d)*(1.-smoothstep(.12,.262,x));
  // The actual contact sits inside the folded skin. The two visible
  // banks share a little of its shade even in a tight overlap.
  float bank=closed*exp(-.29*d*d)*(1.-smoothstep(.190,.264,x));
  a*=exp(-bank*(.25+.13*meet+.38*pressure)*vec3(.62,1.,.86));
  a*=exp(-core*max(0.,.34*meet+.46*max(0.,seamTone_))*vec3(.68,1.,.89));
  float contact=bareRest*smoothstep(-1.,-.12,min(meet,seamTone_));
  a*=exp(-contact*(.37*bank+.28*crease+.20*press)*vec3(.77,1.,.94));
  // The tail continues into a short cheek crease of its own.
  // Let the two sides differ in angle, depth and reach.
  float turn=vn(vec3(e,close_.w*.32,18.));
  float lengthTail=.020+.014*turn;
  float u=x-.258,t=clamp(u/lengthTail,0.,1.);
  float v=y-6.608+t*(.004-.011*turn+.002*t);
  float tail=smoothstep(-.018,.001,u)*(1.-smoothstep(.18,1.,t));
  float line=tail*bell(vec2(v/(.004+.002*turn),0.));
  float bump=tail*bell(vec2((v+.016)/.018,0.));
  float reachEnd=1.-smoothstep(.215,.275,x);
  float turnIn=tail*bell(vec2((v+.003)/.019,0.));
  float pit=bell(vec2((u-.003)/.019,(v+.002)/.008))*smoothstep(1.11,1.27,R.z);
  a*=exp(-(.28+.14*turn)*line+.063*bump-.014*turnIn-(.061+.05*turn)*pit);
  // The crease falls into bare skin, paler on both sides.
  float bankLight=bell(vec2((x-.285)/.034,(abs(y-6.608)-.020)/.019))*smoothstep(1.13,1.30,R.z);
  a*=exp(bankLight*vec3(.102,.147,.106)*(1.-.61*(1.-smoothstep(.08,.22,scalp_.g))));
  vermilionHeight+=.0017*bump-.00068*line;
  float shade=min(.88,max(crease*reachEnd,.63*press)+.07*line)*smoothstep(1.,1.24,R.z);
  /* The red below the seam deepens over the first two millimetres,
     fading out before the rounded lip turns up to the light. */
  float lower=closed*bell(vec2(x/.20,(y-6.593)/.016))*smoothstep(1.,1.24,R.z);
  a*=exp(-lower*(.076+.62*seamTone_)*vec3(.75,1.,.96));
  wet*=1.-lower*(.14+.55*max(0.,seamTone_));
  /* The moist inner surface is in shade under the upper lip. */
  float inside=exp(-d*d*.65)*smoothstep(.02,.07,openMouth_)*(1.-smoothstep(.11,.34,openMouth_));
  sh*=1.-inside;wet*=1.-inside;rr=mix(rr,.72,inside);
  a=mix(a,max(a,scalp_*vec3(.36,.19,.18)),.77*inside*end);
  // Light through two banks of living tissue warms the darkest
  // part of contact. The inside of a parted mouth stays in shade.
  float scatter=closed*max(press,core)*smoothstep(1.13,1.31,R.z);
  a=mix(a,max(a,scalp_*vec3(.43,.17,.20)),.58*scatter);
  shade_+=shade;wet*=1.-shade;
  sh*=1.-shade;
  a*=exp(-(.065+.32*max(0.,meet)+.04*end)*crease*reachEnd*vec3(.58,.85,.78));}
 /* A small feature can fade below the pixel. Larger patches of
    oil retain their roughness all the way round the turn. */
 /* lines: h is how high the skin stands, dm */
 /* Larger pores on the tip and wings. Cut the pit into the
    relief before differentiating it, so light moves with the skin. */
 float pits=0.,pool=0.;
 if(R.z>1.31&&y>6.79&&y<7.24&&x<.214){
  float bed=bell((F-vec2(.032,6.949))/vec2(.093,.106))+
     .63*bell((F-vec2(.023,7.073))/vec2(.055,.078));
  float wing=bell((F-vec2(.142,6.917))/vec2(.044,.045));
  float oily=min(1.,bed+.55*wing)*(1.-.33*bell((F-vec2(0,6.945))/vec2(.082,.083)))*smoothstep(1.33,1.51,R.z);
  // Coarser, clustered follicles in the oily strip. Rotate the
  // sampling lattice away from the long axis of the bridge.
  vec3 u=mat3(.8,.36,.48, -.6,.48,.64, 0.,-.8,.6)*q;
  float cell=vn(u*121.+.39*(n3-.5))+.35*tiny;
  float pit=smoothstep(.625,.878,cell+.18*(n2-.5));
  pool=oily*min(1.3,grain*(1.+noseOil_.w))*(1.-smoothstep(.004,.009,foot));
  pits=pool*pit*(.18+.68*filled*filled);
  a*=exp(.006*pool-.092*pits);
 }
 float h=earRelief+.0013*alar-.0011*foldN-.00038*pits,k=close_.x*1.5,fade=smoothstep(.02,.006,foot);vec2 E=F-vec2(.315,7.262);float w1=0.;bool w1_=false;
 if(x>.111&&x<.221&&y>6.83&&y<7.03&&R.z>1.41){
  /* The short crease behind the wing. One end rises towards
     the bridge and opens out into the much softer groove. */
  vec2 arc=(F-vec2(.114,6.8915))/vec2(.061,.064);
  float dist=.061*(length(arc)-1.)+.0018*(n2-.5);
  float back=smoothstep(.115,.153,x)*smoothstep(6.837,6.890,y)*
     smoothstep(1.411,1.473,R.z)*(1.-smoothstep(1.534,1.60,R.z));
  h+=fold(dist/.015,.0044*back);
  // The crease fades as the wing turns up towards the bridge.
  float seal=back*(1.-smoothstep(6.920,6.970,y));
  float width=mix(.005,.010,smoothstep(-.004,.004,dist));
  float gap=dist/width;
  shade_+=hiddenBy(.0075,.007*seal)*exp(-gap*gap);
}
 if(fade>0.){
 {/* under the eye: along the lid, falling outward */float at=smoothstep(-.030,-.055,E.y)*smoothstep(-.21,-.10,E.y-.10*E.x)*smoothstep(.25,.12,abs(E.x-.02))*front;if(at>0.&&k>0.){w1=vn(q*vec3(14.,30.,14.))-.5;w1_=true;float w2=vn(q*vec3(38.,70.,38.))-.5,t=(E.y+.42*E.x*E.x*-1.+.16*E.x)/.0165+w1*2.2+w2*.8;h-=.00020*k*at*furrow(t,.20,vn(q*vec3(16.,40.,16.)+4.));t=(E.y+.75*E.x)/.021+w1*2.6;h-=.00012*k*at*furrow(t,.18,vn(q*vec3(20.,30.,20.)+8.));}}
 {/* beside the eye: from its corner outward */if(k>.35){vec2 c=F-vec2(.43,7.268);float d=length(c);if(d>.055&&d<.27){float g=atan(c.y+.012,c.x),at=smoothstep(.055,.11,d)*smoothstep(.27,.15,d)*smoothstep(1.15,.6,abs(g+.12))*head;if(at>0.){if(!w1_){w1=vn(q*vec3(14.,30.,14.))-.5;w1_=true;}float t=g*4.6+w1*1.3;h-=.00085*(k-.35)*at*furrow(t,.13,vn(q*vec3(15.,34.,15.)+6.)+.12);}}}}
 h+=vermilionHeight;}
 // Fine crinkles in the thin moving skin. On the lower lid the
 // strongest run down and out from the nose. On the upper lid
 // short, steeper ones lean away from the crown of the eye.
 if(y>7.086&&y<7.47&&x>.153&&x<.49&&R.z>1.){
  float u=x-.31,low=lowerLidY(x);
  float up=y-foldY(x,0.);
  bool above=up>0.;
  float d=above?up:low-y;
  float zone=smoothstep(.153,.212,x)*(1.-smoothstep(.392,.486,x))*smoothstep(1.,1.21,R.z);
  zone*=smoothstep(.003,.014,d)*(1.-smoothstep(above?.030:.061,above?.064:.115,d));
  float strength=zone*(R.x>0.?lidLines_.x:lidLines_.y);
  strength*=1.-smoothstep(.0022,above?.007:.010,areaFoot);
  if(strength>0.){
   float inner=1.-smoothstep(.214,.334,x);
   // Each broken run has a different neighbour and fades in
   // and out as the margin changes direction.
   float bend=.006*(n2-.5)+.0023*(n3-.5);
   float gather=vn(vec3(29.*q.x,31.*q.y,close_.w*.71))-.5;
   float path=above?u-up*(.34+2.7*u):(d-.13*u+.34*u*u)/(1.+2.8*u);
   float cut=above?up+.56*u:d+.56*u+.008*(n2-.5);
   vec2 lines=vec2(path+bend,cut-.41*bend+.014*gather);
   vec2 steps=above?vec2(124.,113.):vec2(64.,72.);
   vec2 phase=lines*steps+vec2(n1+.46*gather,n2)+.104*(n4-.5);
   vec2 ix=floor(phase+.5);
   vec2 strands=vec2(vn(vec3((above?up:u)*32.,ix.x,close_.w+e)),
                     vn(vec3(u*47.,ix.y,close_.w-e+5.)));
   // Lower crinkles fork in short runs. Only a few cross the roll.
   if(!above)strands*=.27+.89*smoothstep(.22,.62,vec2(n3,1.-n2));
   vec2 edge=fract(phase+.5)-.5;
   vec2 radius=.155+.082*strands;
   vec2 v=edge/radius;
   vec2 lift=above?vec2(.89,.32):vec2(.49+.33*inner,.70);
   vec2 depth=strength*.0125*lift*(.11+1.04*smoothstep(.32,.68,strands))*(.47+1.01*n4);
   // Stretched skin between the short arcs loses the cross lines first.
   depth.y*=.19+.93*smoothstep(.32,.68,n3);
   depth/=max(1.,strength*7.);
   h+=fold(v.x,depth.x)+fold(v.y,depth.y);
   vec2 halfWidth=radius/steps;
   vec2 shade=vec2(hiddenBy(halfWidth.x,depth.x),hiddenBy(halfWidth.y,depth.y));
   float valley=dot(shade,exp(-v*v));
   shade_+=valley;
   if(!above){
    // Colour turns cooler in the short troughs on the inner roll.
    float tint=dot(exp(-v*v),depth)*(1.-smoothstep(.27,.40,x));
    a*=1.-vec3(154.,185.,154.)*min(.001,tint);
   }
   // Narrow banks turn towards the lamp, especially on the nasal
   // half of the roll. Break the reflection over the small troughs.
   vec2 rim=v+1.31;
   float crest=dot(depth,exp(-rim*rim));
   sh+=crest*(above?305.:525.+385.*inner);
   sh*=1.-.77*min(1.,valley);
  }
 }
 if(front>0.){float thin=bell(vec2((x-.285)/.135,(y-7.165-.25*(x-.3)*(x-.3))/.060))*smoothstep(7.245,7.215,y);sh*=1.-.62*thin;rr=mix(rr,.62,.7*thin);}
 /* Fine pleats under the lower lashes. The crease follows the
    muscle in eyes.js, with a shallower fork on the nasal side.
    The narrow, upper bank catches the light from the forehead. */
 if(fade>0.&&y>7.14&&y<7.28&&x>.174&&x<.437&&R.z>1.){
  vec2 roll=R.x>0.?lidRoll_.xy:lidRoll_.zw;
  float u=x-.31,t=u/.13;
  float margin=lowerLidY(x);
  float depth=roll.y*(1.+.12*t-.28*t*t),d=margin-y;
  float strength=fade*roll.x*smoothstep(.174,.249,x)*(1.-smoothstep(.36,.437,x))*smoothstep(.004,.016,d)*smoothstep(1.,1.22,R.z);
  float seam=d-depth+.0023*(n3-.5);
  vec2 gap=vec2(seam,seam+(.009-.006*t)) / vec2(.0046,.0032);
  vec2 line=vec2(.75,.45*(1.-smoothstep(-.4,.58,t)))*strength*(.76+.48*n4);
  vec2 relief=vec2(fold(gap.x,.00175*line.x),fold(gap.y,.00175*line.y));
  vec2 crease=line*exp(-gap*gap);
  h+=min(relief.x,relief.y)+max(0.,max(relief.x,relief.y));
  shade_+=dot(crease,vec2(hiddenBy(.0046,.00175),hiddenBy(.0032,.00175)));
 }
 // Skin gathering against the upper plate. Two fine pleats fork
 // from the principal fold and join it again towards the temple.
 if(fade>0.&&y>7.268&&y<7.50&&x>.16&&x<.49&&R.z>1.){
  vec2 lid=R.x>0.?creases_.xy:creases_.zw;
  float split=R.x>0.?pleat_.x:pleat_.y;
  float fall=smoothstep(.294,.453,x);
  lid.y*=1.-(1.-smoothstep(.48,.79,lid.x))*smoothstep(.255,.371,x);
  float mask=lid.y*fade*smoothstep(.167,.241,x)*(1.-fall)*smoothstep(1.,1.24,R.z);
  float join=1.-.84*max(bell(vec2((x-.254)/.021,0.)),bell(vec2((x-.38)/.027,0.)));
  float sep=split*join*(.96+.46*bell(vec2((x-.21)/.084,0.))+.28*(n2-.5));
  float d=y-foldY(x,lid.x)+.0031*(n3-.5);
  // Tiny changes in the overhang break up the groove. Its branches
  // meet in some places and fall away again a few mm further on.
  mask*=.61+.62*n2+.17*(n4-.5);
  // A sharp lower lip curves back gradually towards the brow.
  // Thin at the inner fork, then fading out towards the temple.
  float bank=mask*smoothstep(.187,.279,x);
  // Light from the sky reaches the upper bank of the fold.
  // Just below it the upper lip shades the moving plate.
  float upperBank=bell(vec2((d-.026)/.030,(x-.358)/.080))*lid.y*fade;
  float underLip=bell(vec2((d+.016)/.017,(x-.346)/.093))*lid.y*fade;
  a*=1.+.16*upperBank-.10*underLip;
  sh+=.22*upperBank;
  rr=mix(rr,.40,.48*upperBank);
  float v=d/(d<0.?.0036:.0053);
  h+=fold(v,.0028*bank)+.0018*bank*exp(-pow(abs((d-.016)/.012),2.));
  shade_+=hiddenBy(.0042,.0040*bank)*exp(-v*v);
  vec2 gap=vec2(d-sep,d+.84*sep)/vec2(.0029,.0026);
  vec2 lines=mask*smoothstep(.002,.006,sep)*vec2(1.15,.84)*smoothstep(.19,.62,n3);
  vec2 crease=exp(-gap*gap)*lines,relief=vec2(fold(gap.x,.00195*lines.x),fold(gap.y,.00195*lines.y));
  h+=min(relief.x,relief.y)+max(0.,max(relief.x,relief.y));
  shade_+=dot(crease,vec2(hiddenBy(.0038,.00195),hiddenBy(.0032,.00195)));
 }
 /* On a full lower lid the curved edge hides light from the
    groove beneath it. Follow the height and fall of the pad. */
 if(y>6.80&&y<7.25&&x>.09&&x<.58&&R.z>.96){
  vec2 pad=R.x>0.?pads_.xy:pads_.zw;
  float u=(x-.325)/.165,v=y-7.15-.058*u*u+pad.y;
  float depth=pad.x*exp(-u*u)*smoothstep(.119,.202,x)*smoothstep(.96,1.21,R.z)*(1.-smoothstep(7.184,7.23,y));
  float seam=depth*exp(-(v+.083)*(v+.083)/.00063);
  h-=.0028*seam;
  // The lower bank of the pad hides light on the slope between
  // the highest part of the roll and the hollow below it. The
  // narrow crease rises towards the corners as the roll tapers.
  float along=v-.026+.031*u*u+.003*(n3-.5);
  float cut=exp(-along*along/.000078);
  float gather=smoothstep(.03,.61,pad.x);
  float hollow=depth*exp(-(v+.061)*(v+.061)/.0031);
  shade_+=.29*seam+.13*hollow+.61*cut*mix(depth,sqrt(depth),.65)*gather;
 }
 // The folds from wing to mouth and from corner to chin follow
 // the moving cheek in face.js. A second groove here would stay
 // upright as the smile lifts the corner.
 // The two frontal eminences and the flatter space between.
 // The three rows follow the forehead upwards from the brow.
 if(front>0.&&frontalOn_>0.&&x<.46&&y>7.402&&y<7.932){
  vec2 mm=vec2(R.x,y-7.262)*100.;
  float area=front*(1.-smoothstep(.325,.46,x))*smoothstep(14.,23.,mm.y)*(1.-smoothstep(56.,67.,mm.y));
  vec3 u=(mm.x-vec3(-21.,0.,21.))/14.;
  vec3 v=(mm.y-vec3(28.,39.,50.))/7.5;
  vec3 across=exp(-u*u);
  vec3 planes=vec3(dot(across,frontal_[0]),dot(across,frontal_[1]),dot(across,frontal_[2]));
  h+=.01*area*dot(planes,exp(-v*v));
  // Creases follow the forehead, crossing the centre at different
  // heights. They fade where the skin is stretched over the sides.
  for(int j=0;j<3;j++){
   vec4 line=frontalFold_[j];
   if(line.w>0.){
    float t=mm.x/24.;
    float d=mm.y-line.x-t*(line.y*t+line.z)+.49*(n2-.5)+.52*(n1-.5);
    float depth=area*line.w*(1.-smoothstep(.61,1.52,abs(t)))*(.55+.76*n1);
    float valley=depth*exp(-1.35*d*d)*fade;
    h+=fold(d/.96,.0055*depth);
    shade_+=.82*valley;
    a*=exp(-1.32*valley);
    sh*=max(.12,1.-4.7*valley);
   }
  }
 }
 // The two mentalis muscles lift the skin into the labiomental
 // fold. Fine dimples gather on their upper face as they contract.
 if(y>6.16&&y<6.56&&x<.25&&R.z>1.){
  float flex=mature_*smoothstep(1.,1.24,R.z)*(1.-smoothstep(.15,.239,x));
  float cy=y-6.351+.014*(n1-.5);
  float pad=bell(vec2((x-.071)/.103,cy/.118));
  float band=flex*smoothstep(6.16,6.239,y)*(1.-smoothstep(6.414,6.497,y));
  float pair=pad+.31*bell(vec2(x/.120,(cy+.025)/.138));
  float v=y-6.443-.64*x*x+.007*(n2-.5);
  float turn=bell(vec2(x/.126,v/.047));
  float pinch=flex*smoothstep(6.34,6.39,y)*(1.-smoothstep(6.494,6.55,y));
  h+=.013*band*pair-.0088*pinch*turn;
  h+=pinch*fold(v/.019,.0017)*exp(-x*x/.014);
  shade_+=pinch*turn*(.128+.041*foldLip_);
  float grain=vn(17.*q+.25*n2)-.5;
  float pebbles=.0016*(n2-.5)+.00093*(n3-.5)+.0023*grain;
  float dimple=band*pair*detail*texture_*smoothstep(.59,.87,n3+.28*tiny);
  // A shallow pit interrupts the oil film and catches light
  // on the upturned bank. Skin at the bottom keeps its colour.
  h-=.00048*dimple;
  sh*=1.-.52*dimple;
  h+=texture_*band*pair*pebbles*(1.-smoothstep(.004,.012,areaFoot));
  sh*=1.+band*pad*(.14+.20*(n2-.5));
 }
 h*=fade;
 /* The skin lies tight over the forehead. Oil fills the low relief
    between pores, leaving fine grain and the longer expression lines. */
 // Once a pixel spans a pore, the camera sees the average
 // reflection of its rim and floor. Keep the larger oil patches
 // and the glints at close range. Wet tissue has its own film.
 // The oil above the brow bridges many pore openings. Retain the
 // skin colour and long creases beneath a smoother reflecting film.
 float browGlaze=brow*dark*mature_;
 float creaseHeight=h;
 float coverPore=front*(1.-lips)*(1.-lids)*smoothstep(.00065,.0025,areaFoot);
 // Taper the surface film over the rounded scalp. Both its
 // roughness and its strength follow the same gradual turn.
 float topTurn=smoothstep(7.67,8.55,y+.19*x*x+.06*(n1-.5));
 float tight=front*brow*(1.-topTurn);
 /* Only the fine pore relief breaks up the reflected lamp on
    the convex tip and ear. Longer waves read as scratches there. */
 float rf=(1.-smoothstep(.20,.78,max(nose,ear)))*smoothstep(.02,.010,foot)*head;
 if(rf>0.&&texture_!=0.){
  // Rotate the sampling axes so neighbouring waves do not share
  // a long ridge along the vertical axis of the face.
  vec3 rise=skinAxes*R+close_.w*.713;
  float relief=(vn(rise*34.+6.)-.5)*.0016+(vn(rise.yzx*78.+1.)-.5)*.00105+(vn(rise.zxy*165.+3.)-.5)*.00042;
  // Long undulations catch the frontal light as streaks on the
  // lower cheek. Here the leading relief comes from follicles.
  float jawPlane=head*smoothstep(.27,.72,R.z)*(1.-smoothstep(6.68,7.10,y));
  relief=mix(relief,.00052*(n4-.5),.85*jawPlane);
 h+=texture_*mix(relief,.22*relief+.00036*tiny,tight)*(1.-.7*lips)*(1.+.20*k+.20*brow+.32*chin)*(1.-.26*smoothstep(7.8,8.0,y))*rf*(1.-.75*lids);}
 h+=fine*(.00068*tiny+.00059*(n4-.5))-.00017*speck-.00044*pore;
 // In close portraits the hairline creases and raised skin
 // between follicles turn the reflected light in short strokes.
 float resolved=1.-smoothstep(.0037,.008,areaFoot);
 h+=detail*across*(1.-.64*quiet)*((.00022+.0009*resolved)*net-.00032*tiny);
 // The skin between the follicles tilts the reflection too.
 // Carry the short ridges round the temple, fading them as
 // their spacing falls below the size of a pixel.
 float temple=sideFace*smoothstep(6.82,7.16,y)*(1.-smoothstep(7.79,8.06,y));
 float fineSlope=detail*resolved*texture_*(1.-lids);
 float relief=fineSlope*min(1.,.86*cheek+.52*across+.86*temple+.50*insideCheek+1.04*crownSkin)*(1.-ear);
 h+=fineSlope*(.00125*across+.00123*cheek+.00082*insideCheek+.0011*flank+.00096*crownSkin)*tiny;
 h+=relief*(.00132*(n4-.5)+.00092*(n3-.5)+.00090*tiny);
 h=mix(h,creaseHeight,.73*browGlaze);
 // Where the forehead turns up to a high lamp the grain would spark.
 float crest_=head*smoothstep(7.52,7.74,y+.10*x*x);
 h=mix(h,creaseHeight,.80*crest_);
 sh*=1.+relief*(1.-.67*browGlaze)*clamp(.65*(n3-.5)+.38*(n4-.5),-.40,.16);
 // A pixel pair that straddles the return at the base of the
 // neck has no reliable slope. Fade the gradient itself before
 // that point, leaving the throat normal underneath intact.
 float bx=dFdx(h),by=-dFdy(h);vec3 r1=cross(dy,n),r2=cross(n,dx);float D=dot(dx,r1);vec3 g=sign(D)*(bx*r1+by*r2);n=normalize(abs(D)*n-smoothstep(5.79,6.05,y)*g+vec3(1e-14));
 /* oil lies in patches; the wet rim of the lid is seen from beside it, not from above */if(lids>.5)sh=min(sh,.62);sh*=1.-.45*lips;float oilGrain=mix(n3,.5+tiny,tight);
 oilGrain=mix(oilGrain,.5,.75*coverPore);
 sh*=mix(1.,.70+.6*oilGrain,.8*fade);
 /* where skin is oily and lies tight on bone or gristle it is smooth, and a lamp stands in it as a small bright spot: the tip and ridge of the nose, the middle of the brow, a bare skull, a little the chin and the top of the cheek */
 float tip=bell((F-vec2(0,6.94))/vec2(.118,.108))*smoothstep(1.1,1.35,R.z);
 float bridge=exp(-x*x/.0075)*smoothstep(6.89,7.06,y)*(1.-smoothstep(7.32,7.48,y))*front;
 float oil=clamp(.49*tip+.84*bridge+.53*bell((F-vec2(0,7.72))/vec2(.38,.34))*front+.20*chin+.18*bone+.17*ridge,0.,1.);
 sh*=1.+.57*oil;float nasal=front*(1.-smoothstep(.102,.184,x))*smoothstep(6.78,6.91,y)*(1.-smoothstep(7.27,7.45,y));
 float cheek_=front*smoothstep(.15,.295,x)*(1.-smoothstep(.62,.81,x))*smoothstep(6.36,6.68,y)*(1.-smoothstep(7.075,7.217,y));
 // Fine furrows spread the reflection across the pad of the chin.
 float pad=front*min(1.,1.32*bell((F-vec2(0,6.295))/vec2(.225,.151)));
 lobes_=max(cheek_*(1.-.6*dk[7].w),2.*pad);
 rr=max(mix(.325,.255,nasal),rr*(1.-.25*oil));
 /* Oil and powder change how much the surface reflects as well as how far it spreads a highlight. Fade each patch into its surroundings before the next one begins. */
 if(front>0.&&any(greaterThanEqual(oils_,vec4(-1.)))){
  vec4 area=vec4(smoothstep(7.46,7.63,y)*(1.-topTurn),
   smoothstep(.13,.36,x)*(1.-smoothstep(.47,.75,x))*smoothstep(6.68,6.97,y)*(1.-smoothstep(7.00,7.24,y)),
   (1.-smoothstep(.075,.17,x))*smoothstep(6.78,6.91,y)*(1.-smoothstep(7.27,7.42,y)),
   (1.-smoothstep(.14,.28,x))*smoothstep(6.02,6.20,y)*(1.-smoothstep(6.34,6.456,y)));
  area*=front*step(vec4(-1.),oils_);
  // Oil on the cheek spreads thinly over the pad. It reflects
  // a broader, weaker lamp than the same coating on the nose.
  float m=dot(area,vec4(1.)),v=dot(area,oils_)/max(m,.0001);
  v-=.45*area.y*max(v,0.);
  sh=mix(sh,(.57+.54*v+.42*max(v,0.))*(.81+.38*oilGrain),m);
  /* Tall forehead highlights soften gradually before the roots. */
  rr=mix(rr,.43-.20*v+area.x*(.078*max(0.,v)+.088*crownSkin),m);}
 /* Between the brows and a little above, oil can gather independently
    of the matte or polished skin higher on the forehead. */
 if(browOil_>=-1.&&y>7.30&&y<7.94){
  // Follow the low arch above the brows. The film thins
  // before the forehead light takes over at the hairline.
  float w=front*smoothstep(7.30,7.46,y)*bell((F-vec2(0,7.492))/vec2(.272,.139));
  sh=mix(sh,(.57+.56*browOil_+.59*max(browOil_,0.))*(.81+.38*oilGrain),w);
  rr=mix(rr,.43-.135*browOil_,w);}
 /* Spread the light over the bridge. Keep the powder or oil the sitter put on it. */
 float wing=bell((F-vec2(.117,6.98))/vec2(.108,.163))*smoothstep(1.13,1.4,R.z);
 // The alar tint belongs to the free edge. As it climbs towards
 // the bridge keep its hue without lifting the whole side plane.
 float wall=smoothstep(.018,.068,x)*(1.-smoothstep(.092,.149,x))*
    smoothstep(6.898,6.947,y)*(1.-smoothstep(6.987,7.059,y));
 a*=1.+wing*(vec3(.086,.192,.206)-.069*wall);
 float side=bell((F-vec2(.177,6.944))/vec2(.052,.073))*smoothstep(1.13,1.34,R.z);
 a*=1.+side*vec3(.09,.17,.19);
 float soften=min(1.,.28*tip+.88*ridge);
 sh*=1.-.31*soften;
 /* Oil collects between the pores on the tip and in a narrow
    strip on the bridge. Only the wet patches reflect sharply. */
 float film=min(1.,tip+.69*bridge*(1.-smoothstep(7.21,7.36,y))),beads=smoothstep(.35,.79,n4+.48*tiny+.32*(n3-.5));
 beads=mix(beads,.39,.80*coverPore);
 sh*=1.+film*(.60*beads-.16-.27*tip*(beads-.26));rr*=1.-(.078-.038*tip)*film*beads;
 /* A smoother band over the free rim, broken by the grain of oil. */
 float roll=min(1.,alar+.62*bell((F-vec2(.139,6.913))/vec2(.04,.035))*smoothstep(1.50,1.558,R.z));
 sh*=1.+roll*(1.25+.9*beads);rr*=1.-.24*roll;
 /* The root, tip and wings can be powdered or oily independently.
    Carry the sheen round the side of the wing into the profile. */
 if(R.z>1.12&&x<.25&&y>6.76&&y<7.50){
  float root=bell((F-vec2(0,7.263))/vec2(.109,.126))*smoothstep(1.15,1.33,R.z);
  float lobe=bell((F-vec2(0,6.942))/vec2(.096,.097))*smoothstep(1.49,1.62,R.z);
  float ala=bell((F-vec2(.145,6.916))/vec2(.048,.038))*smoothstep(1.464,1.519,R.z);
  /* A cooler plane begins a few millimetres from the ridge. At the
     tip the skin lies over vascular tissue instead of bone. */
  float edge=.039+.14*clamp(7.21-y,0.,.22)+.014*(n1-.5)+.007*(n2-.5);
  float plane=smoothstep(edge-.010,edge+.012,x)*(1.-smoothstep(.115,.19,x))*
     smoothstep(6.94,7.035,y)*(1.-smoothstep(7.22,7.34,y))*smoothstep(1.25,1.42,R.z);
  a*=1.-plane*vec3(.145,.108,.073);
  a*=1.+lobe*mix(vec3(.002,.021,-.002),vec3(.145,.012,-.082),dark);
  float polish=dot(vec3(root,lobe,ala),noseOil_.xyz);
  sh=sh*max(.04,1.+.96*polish)+max(0.,polish)*(.49+.76*beads)+(.53+.33*beads)*ala;
  rr=clamp(rr-.154*polish-.053*ala+.045*pits,.155,1.);
  /* A lobe of width .16 over a second of .08 at the usual
     oil level. A sitter can still powder the nose or oil it. */
  rr=mix(rr,clamp(.268+.64*(rr-.365),.195,.60),nasal);
  // The pore floor hides the lamp. The raised lip around it shines.
  float ball=nasal*bell((F-vec2(0,6.94))/vec2(.124,.11));
  if(ball>.003)lobes_=3.+ball;
  // A soft lobe over dry skin should remain visible. Smooth
  // the peak from very low roughness on a polished tip.
  float dryTip=1.-smoothstep(.44,1.12,sh);
  sh*=1.+ball*(-.044+.52*(1.-dark)+.79*dryTip);
  sh*=max(.08,1.-.73*pits+pool*(.87*(beads-.43)+.45*(n3-.5)));
  rr=mix(rr,max(rr,.282),.81*ball);}
 /* The fine skin between the brows reflects a wide, dim patch of
    the lamp. The narrow reflection on the bridge dies out before
    the inward turn at the root, even on an oily nose. */
 if(front>0.&&y>7.16&&y<7.56&&x<.23){
  float glabella=front*(1.-smoothstep(.085,.23,x))*smoothstep(7.16,7.31,y)*(1.-smoothstep(7.39,7.52,y));
  float polish_=browOil_<-1.?0.:browOil_;
  float excess=smoothstep(.82,1.40,sh);
  rr=mix(rr,max(rr,.392+.058*excess-.074*polish_),glabella);
  sh*=1.-glabella*(.30+.24*excess-.25*polish_);}
 /* The slope below the corner by the nose turns to the light and shines a little: one soft patch, no lines in it. */
 if(x>.078&&x<.40&&y>7.065&&y<7.43&&R.z>1.){
  float gleam=(R.x>0.?socketSkin_.y:socketSkin_.w)*bell((F-vec2(.182-.30*(y-7.256),7.240))/vec2(.055,.060))*smoothstep(1.,1.24,R.z)*(1.-smoothstep(7.235,7.28,y));
  sh+=.22*gleam;rr=mix(rr,.52,.6*gleam);
  // The thinnest skin of the body lies round the eye. On fair faces the
  // veins and the muscle show through it: mauve on both lids and in the
  // trough by the nose, rosier towards the lashes, never quite even.
  float thinSkin=(1.-dark)*smoothstep(1.,1.2,R.z);
  float veilUp=bell((F-vec2(.305,7.352))/vec2(.135,.036)),veilLow=bell((F-vec2(.300,7.196))/vec2(.145,.030)),hollowIn=bell((F-vec2(.205,7.150))/vec2(.095,.046));
  float some=.72+.9*(n1-.5)+.5*(n2-.5);
  a*=exp(thinSkin*some*(veilUp*vec3(-.075,-.085,-.040)+veilLow*vec3(-.022,-.085,-.035)+hollowIn*vec3(-.055,-.115,-.010)));}
 // A little oil on the highest parts of the mobile lid and roll.
 sh+=.74*lidFilm;
 rr=mix(rr,.40,clamp(.69*lidFilm,0.,.9));
 /* Oil collects in patches a few mm across. Within a patch the
    exposed shoulders of the pores catch the lamp before the pits.
    Vary the width of the reflection as well as its strength. */
 float broken=clamp(.65*(n3-.5)+.87*(n4-.5)+.59*tiny,-.5,.42);
 // The chin carries the same oil film as the rest of the face.
 // Break its reflection over the two pads, with a broader, weaker
 // highlight than the nose even when the skin is oily.
 float brokenPad=pad*(1.-lips)*mature_;
 sh*=1.+brokenPad*(.69*broken-.10);
 rr+=brokenPad*(.39*max(0.,.425-rr)-.052*broken);
 float oilZone=min(1.,.65*tight+.72*between+.22*insideCheek+.24*bridge+.68*aboveLip+.32*chin);
 float filmPatch=(n2-.5)*1.32+(n3-.5)*.53+(n4-.5)*.31+tiny*.32;
 filmPatch+=tight*(.55*(n1-.5)-.22*(n4-.5));
 float polishPatch=oilZone*mature_*(1.-lips)*(1.+.86*fineSkin_.y)*clamp(filmPatch,-.42,.52);
 // The broad oil film sets the width of the sheen on the
 // forehead. A pore can change its strength but not focus it.
 polishPatch*=1.-across*(.63+.32*coverPore);
 sh*=1.+.19*oilZone+.83*polishPatch;
 // Oil stays on the ridges. Keep the colour of the underlying
 // pigment between the points of reflected light.
 float filmRim=across*detail*dark;
 float raised=smoothstep(.52,.89,n4+.65*tiny+.38*(n3-.5));
 raised=mix(raised,.24,.66*coverPore);
 sh*=1.-.09*filmRim-.34*pore;
 rr=max(min(rr,.155),rr-.030*oilZone-.121*polishPatch);
 // The cheek is drier than the centre of the face. The
 // hollows between pores soften the same reflection throughout.
 rr+=.022*cheek;
 // In a clip the shafts interrupt the reflection before they hide
 // the skin. Let the reflection return across the last fine roots.
 if(clipHair_>.5&&y>7.23){
  float side=smoothstep(.43,.64,x)*smoothstep(7.23,7.44,y)*(1.-smoothstep(.85,1.14,R.z));
  float coat=1.-smoothstep(.64,.99,dot(a,vec3(.30,.58,.12))/max(.008,dot(scalp_,vec3(.30,.58,.12))));
  float cover=side*(.76+.24*coat);
  sh*=1.-.94*cover;
  rr=mix(rr,max(rr,.65),cover);
 }
 // The forehead already carries the sitter's oil film. Keep it
 // broken at pore scale, with a gentler contrast at a distance.
 float dew=smoothstep(.51,.89,n4+.71*tiny+.22*(n3-.5))*(1.-smoothstep(.02,.20,pit_));
 dew=mix(dew,.22,.52*coverPore);
 float browFilm=across*mature_*(1.-lids);
 // At portrait distance a bright ridge shares its reflection
 // with its neighbours. Avoid the double peak where the same
 // raised pore used to increase the oil and sharpen the lobe.
 float grainOil=mix(.74,.32,coverPore)*(dew-.22)+.20*filmRim*(raised-.24);
 sh*=1.+browFilm*min(.15,grainOil);
 rr+=browFilm*(.52*max(.35-rr,0.));
 // A continuous surface film links the regional finishes. Keep the
 // local width differences and let the driest skin stay matte.
 float mantle=min(1.,1.24*oil+.57*bone+.23*pad+.21*tight)*(1.-lips)*(1.-lids)*mature_;
 float sebum=smoothstep(-.40,.62,complexionOil_);
 sh*=1.+mantle*(.20+1.20*sebum);
 rr*=1.-mantle*(.035+.115*sebum);
 // The variance of the unresolved slopes broadens the GGX
 // lobe. Its width in the light pass is roughness squared.
 float variance=.006*coverPore+.005*browGlaze;
 sh*=1.-.12*browGlaze;
 pit_*=1.-.52*browGlaze;
 rr=mix(rr,max(rr,.47),.75*crest_);sh*=1.-.30*crest_;
 rr=sqrt(sqrt(rr*rr*rr*rr+variance));
 /* A bare scalp can be smooth and bright even on a dry face. Where the brow meets the crown the sheen changes over about two centimetres. */
 if(scalpShine_>=-1.&&y>7.81){
  float t=smoothstep(7.82,8.14,y),s=.5+.5*scalpShine_;
  float exposed=t*smoothstep(.22,1.,scalpShine_)*(.89+.22*n1);
  if(exposed>.003)lobes_=5.+exposed;
  sh=mix(sh,mix(.04,1.18,s)*(.85+.30*n3),t);rr=mix(rr,mix(.66,.16,s),t);}}
`
/* Cloth that has been worn since the morning: folds that hang from the shoulder and are drawn from the armpit over the breast, buckles across the arm where it bends, small creases lying about where nothing pulls. p: where he sits.
   What comes out is how high the cloth stands off, dm: the cloth is really moved by it (VS_BODY), so that an outline shows it too. */
const CRUMPLE=`uint stirc(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
float cn(vec3 p){ivec3 i=ivec3(floor(p));vec3 f=p-vec3(i);f=f*f*f*(f*(f*6.-15.)+10.);uint x0=uint(i.x+4096)*73856093u,x1=x0+73856093u,y0=uint(i.y+4096)*19349663u,y1=y0+19349663u,z0=uint(i.z+4096)*83492791u,z1=z0+83492791u;float a=mix(mix(float(stirc(x0^y0^z0)>>8),float(stirc(x1^y0^z0)>>8),f.x),mix(float(stirc(x0^y1^z0)>>8),float(stirc(x1^y1^z0)>>8),f.x),f.y),b=mix(mix(float(stirc(x0^y0^z1)>>8),float(stirc(x1^y0^z1)>>8),f.x),mix(float(stirc(x0^y1^z1)>>8),float(stirc(x1^y1^z1)>>8),f.x),f.y);return mix(a,b,f.z)*(1./16777216.);}
/* folds that run along v and lie side by side along u: long ones that begin and end somewhere, with a round back that leans over to one side */
float pipes(float u,float v,float k){float n=cn(vec3(u,v*.24,k)),m=cn(vec3(u+.35*n,v*.24,k));float q=smoothstep(.36,.86,m);return q*q*(1.6-.6*q)-.15*smoothstep(.20,.34,m)*smoothstep(.48,.36,m);}
/* below the waist cloth hangs by its own weight: the folds run down it and nothing lies across */
float falls(vec3 p){return mix(.06,1.,max(smoothstep(.4,2.9,p.y),smoothstep(-.10,.34,.94*(abs(p.x)-1.44)+.34*(p.y-4.59))/* but round a sleeve */));}
/* e: his left or right half; both are his, so where they meet they pass into each other */
float drawn(vec3 p,float e,float w){vec2 s=vec2(p.x*e,p.y);float o=e*17.,back=p.z*.5;vec2 d=s-vec2(1.55,4.45);float r=length(d),in_=smoothstep(.12,-.25,d.x),out_=0.;
 if(in_>0.&&r<2.3){float an=atan(d.y,-d.x);out_+=.135*in_*smoothstep(.0,.30,r)*smoothstep(2.3,.35,r)*pipes(an*3.1+w*.9+o,r*1.25,3.1+back);}
 if(in_<1.){
  out_+=.080*(1.-in_)*falls(p)*pipes(p.y*2.3+s.x*1.5+w*1.2+o,s.x*2.2-p.z*1.2,8.3);
  // From the point of the shoulder the sleeve hangs in one or two
  // long folds, down to where the elbow pushes it out.
  float hang=smoothstep(5.55,5.0,p.y)*smoothstep(3.0,4.3,p.y);
  out_+=.070*(1.-in_)*hang*pipes(p.z*2.4+s.x*1.3+w*.8+o,p.y*1.15,11.7);}
 return out_;}
/* how high the cloth stands off, dm, thick or thin */
float drape(vec3 p){float fd=smoothstep(5.95,5.20,p.y+.25*max(0.,abs(p.x)-.9));if(fd<=0.)return 0.;float w=cn(vec3(p.x*1.1,(p.y>2.?p.y:2.+(p.y-2.)*.22)*.8,p.z*.8))-.5,mx=smoothstep(-.35,.35,p.x),h=mx<=0.?drawn(p,-1.,w):mx>=1.?drawn(p,1.,w):mix(drawn(p,-1.,w),drawn(p,1.,w),mx);
 if(p.y<5.1)h+=.105*smoothstep(5.1,3.7,p.y)*pipes(p.x*1.5+w*1.3+(4.4-max(p.y,1.))*.16*p.x,(p.y>2.?p.y:2.+(p.y-2.)*.35)*1.1+p.z*.4,1.7);
 h+=.030*falls(p)*pipes(p.y*1.5+p.x*.55*(p.x>0.?1.:-1.)+w*2.4,p.x*1.4,5.9);
 return h*fd;}
/* and what only thin cloth shows */
float crinkle(vec3 p){float fd=smoothstep(5.75,5.2,p.y+.25*max(0.,abs(p.x)-.9));if(fd<=0.)return 0.;float w=cn(p*1.7)-.5;return(.014*mix(.3,1.,falls(p))*pipes(p.x*2.6+p.y*1.4+w*3.,p.y*3.-p.x*2.,2.2)+.012*falls(p)*pipes(p.y*3.1-p.x*1.2+w*3.,p.x*3.,6.4)+.0045*(cn(p*5.)-.5))*fd;}
float worn_(float k){return k<3.5||k>7.5?0.:k>4.5&&k<5.5?1.:k<4.5?.35:.6;}
`
/* What is only partly there (gauze, lace, a hair thinner than a pixel) is there in as many of the passes. */
/* Keep the sign of the facing flag. On skin the spare magnitude
   carries the blend from forehead to cheek to chin above one,
   or the screening by the brow below one. The lobe index
   runs from 0 to 2 on face and chin, 3 to 4 on the nose and
   5 to 6 on a polished scalp. */
const FS_BODY=swap(FS_MESH,['oNor=vec4(n,back?-1.:1.);','oNor=vec4(n,(back?-1.:1.)*(1.+lobes_));'],['uniform sampler2D map,bump;','uniform sampler2D map,bump;\n#define PHOTO_PITS\n'+HASH],['void greased(',CLOSE+CRUMPLE+'uniform float worn;in vec3 lay_;void greased('],[' vec2 ux=dFdx(U),uy=-dFdy(U);',' if(worn>0.&&worn_(kind)>0.&&lay_.y<5.8){float d_=drape(lay_),h_=(d_+crinkle(lay_)*worn_(kind))*worn,bx=dFdx(h_),by=-dFdy(h_);vec3 r1=cross(dy,n),r2=cross(n,dx);float d=dot(dx,r1);n=normalize(abs(d)*n-sign(d)*(bx*r1+by*r2)+vec3(1e-14));/* down between two folds there is less of the room */a*=1.-.22*worn*smoothstep(.035,.0,d_)*smoothstep(5.7,5.0,lay_.y);}\n vec2 ux=dFdx(U),uy=-dFdy(U);'],['dermis(R,dFdx(R),-dFdy(R),dx,dy,a,sh,rr,n);}','dermis(R,dFdx(R),-dFdy(R),dx,dy,a,sh,rr,n);T=vec3(0);if(hasMap>.5&&dk[0].y>0.&&dk[0].y<1.5){T.y=underJaw(P,R);nearBy(R,dx,dy,a,sh,rr,n,T.x,T.y);float browShade_=socket(R);lobes_=mix(lobes_,-browShade_,smoothstep(.0,.015,browShade_));T.z=foldsOn(R);}if(dk[0].y>.5&&dk[0].y<1.5)collar(R,dx,dy,sh,rr,n,T);/*skin design*//* A film of water covers the pores. On dry skin, carry their depth below the range of wet reflections. */if(abs(T.x)<.001&&pit_>0.)T.x=-4.-pit_;}'],
 [`if(alpha<.995){vec2 fc=vec2(gl_FragCoord.x,tallPx-gl_FragCoord.y);`,`if(alpha<.995&&chance(gl_FragCoord.xy,part)>alpha)discard;if(false){vec2 fc=vec2(gl_FragCoord.x,tallPx-gl_FragCoord.y);`],
 /* the relief of cloth is read as fine as the pixel is */['texture(bump,t,1.3)','texture(bump,t,.4)'])
const VS_BODY=swap(VS_MESH,['void main(){',CRUMPLE+`uniform float worn,kind,serial;uniform uvec4 inner_,laid_,veil_,tailored_;uniform vec3 eye;uniform vec2 neck_;bool one_(uvec4 b,int i){return i>=0&&i<128&&((b[i>>5]>>uint(i&31))&1u)==1u;}uniform mat4 trunk_;uniform vec3 clothArm_[6];uniform vec2 wide_;out vec3 lay_;
/* which way is out, for every place round his body: from the spine for the trunk, from the bone for an arm. It is told by the place alone and not by the side a cloth shows, so coat, shirt and button that lie upon each other move together and nothing comes through. */
vec3 bone_(vec3 p,vec3 a,vec3 b){vec3 d=b-a;return p-a-d*clamp(dot(p-a,d)/max(1e-6,dot(d,d)),0.,1.);}
vec3 out_(vec3 p,vec3 q){vec3 t=normalize(trunk_[0].xyz*q.x*.45+trunk_[2].xyz*(q.z+.15));int s=q.x>0.?0:3;vec3 u=bone_(p,clothArm_[s],clothArm_[s+1]),l=bone_(p,clothArm_[s+1],clothArm_[s+2]);if(dot(l,l)<dot(u,u))u=l;u=normalize(u+vec3(1e-5));float k=smoothstep(wide_.x*.74,wide_.x*1.0,abs(q.x));/* between the arm and the body the two pull against each other: nothing moves there */return normalize(mix(t,u,k)+1e-4)*mix(1.,smoothstep(-.35,.55,dot(t,u)),smoothstep(wide_.x*.5,wide_.x*.8,abs(q.x)));}
void main(){vec3 o_=p-trunk_[3].xyz;lay_=vec3(dot(o_,trunk_[0].xyz)*1.72/wide_.x,o_.y*wide_.y,dot(o_,trunk_[2].xyz)-.5);`],/* Light and shade are asked for where the cloth lay before it was moved: the shadow pictures know it there, and what moves in behind them would go black. */['gl_Position=M*vec4(p,1.);','vec3 to_=p;int s_=int(serial+.5)-100;if(one_(tailored_,s_))lay_.y=6.;if(worn>0.&&lay_.y<5.8&&(kind<.5||kind>3.5)&&!one_(inner_,s_))to_+=out_(p,vec3(dot(o_,trunk_[0].xyz),p.y,lay_.z))*max(0.,drape(lay_))*worn;/* what is sewn on, and a veil that falls over the shoulders, are a little nearer to the lens than they lie, straight towards it: nothing moves in the picture, and what is under them stays under them */if(worn>0.){vec3 v_=normalize(eye-to_);if(one_(veil_,s_))to_+=v_*.16*smoothstep(neck_.x,neck_.y,p.y);else if(one_(laid_,s_)){to_+=v_*.05;P+=v_*.05;}}gl_Position=M*vec4(to_,1.);'])
/* Where his trunk and his arms are, as he sits. */
const trunkOf=PH.trunkOf=b=>{const f=b.ctx.fig,J=f.joints||{},C=f.chest||{},R=C.right||[1,0,0],F=C.front||[0,0,1],o=J['spine-1']||[0,4.8,-.2],at=(n,d)=>J[n]||d,S=[1,-1].map(s=>{const k=s>0?'l':'r',a=at(k+'-shoulder',[1.72*s,5.6,-.2]);const e=at(k+'-elbow',add(a,[.25*s,-2.6,0])),w=f.wrists?.[k],wr=Array.isArray(w)?w:add(e,mul(sub(e,a),.9));return[a,e,wr]}),half=Math.abs(dot(sub(S[0][0],S[1][0]),R))/2||1.72;
 // The upper sleeve begins at 5.62 on the standard figure. A
 // child's shoulders can cross world zero. Anchor the folds at
 // their height and scale both axes by shoulder breadth there.
 const shoulder=(S[0][0][1]+S[1][0][1])/2
 const small=f.age<18,scale=small?1.72/half:5.62/(shoulder||5.62)
 return{trunk_:new Float32Array([...R,0,0,1,0,0,...F,0,o[0],small?shoulder-5.62/scale:0,o[2],1]),arm:S.flat(2),wide:[half,scale]}}
const {VS_STRAND,FS_STRAND}=SI.shade.photoStrands(VS_HAIR,FS_HAIR,HASH,swap)
// ---------------------------------------------------------------- light
/* Everything that shines, for mirrors: an eye, a wet lip, a spectacle glass. em: place + kind | half axis + hole | half axis + softness | brightness + 0 | bars. */
const MOST=6
const SHINES=`uniform vec4 em[${MOST*5}];uniform int ems;uniform vec3 up_,side_,down_;uniform vec4 from_;
vec3 room(vec3 d){float t=d.y>0.?pow(d.y,.6):sqrt(-d.y);return mix(side_,d.y>0.?up_:down_,t)*(1.+from_.w*dot(d,from_.xyz));}
/* what a mirror at P sees in the direction R; soft: how wide the mirror scatters (tangent) */
vec3 mirrored(vec3 P,vec3 R,float soft,bool cornea){vec3 c=room(R);for(int j=0;j<ems;j++){vec4 A=em[j*5],B=em[j*5+1],D=em[j*5+2],E=em[j*5+3],F=em[j*5+4];float a=length(B.xyz),b=length(D.xyz);vec3 u=B.xyz/a,w=D.xyz/b,n=cross(u,w),v=A.xyz-P;float k=dot(R,n),q=dot(v,n)/(abs(k)<1e-4?1e-4:k);if(q<=0.)continue;vec3 p=R*q-v;float s=soft*q+D.w*.5*min(a,b)+1e-4,x=dot(p,u),y=dot(p,w),m;
  if(A.w<.5){m=smoothstep(a+s,a-s,abs(x))*smoothstep(b+s,b-s,abs(y));if(F.x>1.&&!cornea){float g=abs(fract((x/a*.5+.5)*F.x+.5)-.5)*2.*a/F.x,t=min(.045*a+.3,.12*a);m*=mix(1.,smoothstep(t-s,t+s,g),step(.02,abs(abs(x)-a)/a));}if(F.y>1.&&!cornea){float g=abs(fract((y/b*.5+.5)*F.y+.5)-.5)*2.*b/F.y,t=min(.045*b+.3,.12*b);m*=mix(1.,smoothstep(t-s,t+s,g),step(.02,abs(abs(y)-b)/b));}m*=min(1.,a*b/((a+s*.5)*(b+s*.5)));}
  else{float r=length(vec2(x/a,y/b)),z=s/min(a,b);m=smoothstep(1.+z,1.-z,r)*(A.w>1.5?smoothstep(B.w-z,B.w+z,r):1.)*min(1.,1./((1.+z*.5)*(1.+z*.5)));}
  c+=E.rgb*m*(cornea?1.+E.w:1.);}return c;}
`
/* Spectacles. Send the actual inner edge as a fan, with just enough
   extra room for the soft shadow outside it. Each eye sees a different
   part of the window. All coordinates here are in dm. */
const PANE=`uniform vec3 origin,side,up,front,cam,right,high,forward;
uniform vec4 crop;uniform vec3 fit;uniform vec2 edge[72];uniform float scale;
out vec3 world;out vec2 local;out float reach;flat out float signX;
void main(){
 int j=gl_VertexID%3;
 signX=gl_InstanceID==0?1.:-1.;
 reach=j==0?0.:1.55;
 local=edge[(gl_VertexID/3+max(0,j-1))%72]*reach;
 vec2 p=vec2(signX*(fit.x+local.x),local.y);
 world=origin+side*p.x+up*p.y+front*(fit.y*p.y-fit.z*p.x*p.x);
 vec3 d=world-cam;float z=dot(d,forward);
 vec2 image=vec2(dot(d,right),-dot(d,high))*scale+crop.xy*z;
 gl_Position=vec4(image*crop.zw-z,0.,z);
}`
const THROUGH=SHINES+`uniform sampler2D image_,depth_,skin_;
uniform vec3 cam,side,up,front,right,high,forward,key;
uniform vec3 fit;uniform vec4 glass;uniform float scale;
in vec3 world;in vec2 local;in float reach;flat in float signX;
out vec4 colour;
void main(){
 vec2 uv=gl_FragCoord.xy/vec2(textureSize(image_,0));
 vec3 d=world-cam,v=-normalize(d);
 float z=dot(d,forward),gap=texture(depth_,uv).r-z;
 vec2 r=vec2(local.x*signX,local.y);
 vec3 axis=normalize(front+side*(2.*fit.z*signX*fit.x)-up*fit.y);
 float view=dot(axis,v);
 if(view<.13||gap<.004)discard;
 vec4 old=texture(image_,uv);
 float a=length(r)/max(.001,reach),rim=(1.-reach)*a;
 float cover=smoothstep(.004,.044,gap)*smoothstep(.13,.46,view);
 float pane=smoothstep(-.004,.006,rim);
 // The shadow maps already catch direct light. The narrow gap between
 // cheek and frame sees less of the room as well.
 float st=clamp(gap,.0,.43),blur=.019+st*.25;
 vec3 fall=(key/max(.35,dot(axis,key))-v/max(.35,view))*st;
 vec2 under=r+vec2(dot(side,fall),dot(up,fall))*.44;
 float k=(length(under)-a-glass.x*.45)/blur;
 float shade=exp(-k*k)*min(.24,glass.x*.35/blur)*texture(skin_,uv).r;
 vec4 through=old;
 if(pane>0.){
  // Thin lens approximation. Trace back to the face, less far for
  // a brow close behind the glass than for the far side of the cheek.
  vec3 bend=side*r.x+up*r.y;
  vec2 step_=vec2(dot(bend,right),-dot(bend,high))*scale/z;
  // Taper the displacement before it reaches the frame itself.
  float shift=glass.y*min(gap,.40)*smoothstep(.007,.062,rim);
  shift=min(shift,max(0.,rim-.009)*.60/max(.01,a));
  vec2 at=uv+step_*shift/vec2(textureSize(image_,0));
  float behind=texture(depth_,at).r-z;
  float safe=smoothstep(.012,.065,behind)*smoothstep(.002,.012+abs(shift)*a,rim);
  through=mix(old,texture(image_,at),safe);
  // A convex front surface and a quieter return from the back.
  vec3 normal=normalize(axis+bend*glass.z);
  vec3 ray=reflect(-v,normal);
  vec3 sky=room(ray),lamp=mirrored(world,ray,.043,false)-sky;
  // At the grazing edge of the coating a thin coloured return
  // survives. The two curved panes see different parts of the lamp.
  float tilt=dot(ray,up)-.19*dot(ray,side);
  float strip=1.-smoothstep(.018,.070,abs(tilt-.36));
  vec3 coat=mix(vec3(.86,.61,1.),vec3(.44,1.,.72),smoothstep(.04,.23,glass.y));
  vec3 light=sky+coat*lamp*(.14+1.23*strip)/(1.+.36*lamp);
  // Even with the window behind the sitter, its light falls on
  // a patch of the opposite wall just above the horizon.
  vec3 wall=normalize(vec3(-key.x,.23,.47));
  float facing=dot(ray,wall);
  vec3 across=normalize(cross(vec3(0.,1.,0.),wall));
  float x=dot(ray,across),y=dot(ray,cross(wall,across));
  float patchLight=smoothstep(.71,.96,facing)*(1.-smoothstep(.20,.36,abs(x)));
  patchLight*=1.-smoothstep(.23,.35,abs(y));
  light+=sky*6.*patchLight*(.59+.41*smoothstep(.006,.046,abs(x)));
  float glare=.009+.022*pow(1.-min(view,1.),3.);
  vec3 sheen=vec3(.64,.89,1.18)*glare*light;
  float top=smoothstep(.045,.22,r.y);
  vec3 trans=vec3(.948,.960,.956)-.10*top;
  float dye=glass.w<.3?glass.w*top:glass.w;
  trans*=exp(-vec3(2.6,3.,3.45)*dye);
  // The ground edge conducts a thin sliver of light just inside the rim.
  float lip=(1.-smoothstep(.001,.010,rim))*smoothstep(.01,.20,-r.y);
  through.rgb=through.rgb*trans+sheen/(1.+sheen*4.)+.055*lip*sky;
 }
 colour=mix(old,through,cover*pane);
 colour.rgb*=1.-cover*shade;
}`
/* The wall behind him: a plane, painted plaster or paper. */
const WALL=`uniform vec4 wall;/* its direction and how far along it: dot(P, wall.xyz) = wall.w */uniform vec4 paint;/* colour, kind: 0 none, 1 painted plaster, 2 smooth paper, 3 rough plaster, 4 brick */uniform vec3 ray0,rayX,rayY;uniform sampler2D behind;uniform float seenBack;uniform vec4 ground,floor_;/* the floor as the wall is told; what it is (0: none), how round it goes up into the wall, from where on a place has its own, how far he stands */uniform vec3 floorC,stand_,acrs_,away_;/* paper with lamps of its own: where the brightest place is (dm, across and up), how wide, and what light lies there beside what lies everywhere */uniform vec4 lit_;uniform vec3 litA,litB;
float wh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float wn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
/* its colour (rgb) and slope (into n), p in dm along the wall */
vec3 plaster(vec2 p,inout vec3 n,vec3 X,vec3 Y){vec3 c=paint.rgb;if(paint.w<1.5){/* the skin a roller leaves: grains of one to two mm; and the broad unevenness of a filled wall */vec2 q=p*62.,e=vec2(.35,0);float a=wn(q)+.5*wn(q*2.1+7.);vec2 g=vec2(wn(q+e.xy)+.5*wn((q+e.xy)*2.1+7.)-a,wn(q+e.yx)+.5*wn((q+e.yx)*2.1+7.)-a);float p9=wn(p*.9);vec2 b=vec2(wn(p*.9+vec2(.1,0))-p9,wn(p*.9+vec2(0,.1))-p9);n=normalize(n-X*(g.x*.20+b.x*.10)-Y*(g.y*.20+b.y*.10));c*=1.+.025*(wn(p*.55)-.5)+.015*(a-.75);}
 else if(paint.w<2.5){c*=1.+.012*(wn(p*.3)-.5);}
 else if(paint.w<3.5){vec2 q=p*vec2(16.,20.),e=vec2(.3,0);float a=wn(q)+.6*wn(q*2.3)+.4*wn(q*5.1);vec2 g=vec2(wn(q+e.xy)+.6*wn((q+e.xy)*2.3)+.4*wn((q+e.xy)*5.1)-a,wn(q+e.yx)+.6*wn((q+e.yx)*2.3)+.4*wn((q+e.yx)*5.1)-a);n=normalize(n-X*g.x*.55-Y*g.y*.55);c*=.90+.16*wn(p*1.3)*wn(p*4.1+3.);}
 else{vec2 q=p/vec2(2.35,.77);float r=floor(q.y);q.x+=.5*mod(r,2.);vec2 i=vec2(floor(q.x),r),f=q-i;vec2 m=vec2(.052,.15)*(.8+.4*wn(p*9.));float j=smoothstep(m.x,m.x*.55,min(f.x,1.-f.x)),k=smoothstep(m.y,m.y*.55,min(f.y,1.-f.y)),o=max(j,k),t=wh(i+3.);c=mix(c*mix(vec3(.50,.52,.58),vec3(1.18,1.04,.92),t*t*.6+.4*wh(i+17.))*(.66+.40*wn(p*14.)+.25*wn(p*47.)),vec3(.34,.32,.29)*(.70+.5*wn(p*30.)),o);n=normalize(n-X*(wn(p*22.+.3)-wn(p*22.))*.6-Y*(wn(p*22.+vec2(0,.3))-wn(p*22.))*.6+Y*k*(f.y>.5?-.5:.5)*(1.-o*.5));}
 return max(c,0.);}
`
/* L: four rows for each lamp, a place in the world -> its shadow picture. D: where it is (w 1: near, a place; 0: far off, a direction). C: what it throws on a card at the eyes, w: how near it is there, squared, the other way up. */
const FS_LIGHT=HEAD+`layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;layout(location=3)out vec2 disc;uniform vec2 shadowBias_;uniform vec4 menton_;uniform float bareThroat_,throatShade_,neckBuild_;uniform float focus_,strandDisk_,glints_,gathered_,sideScatter_;uniform sampler2DShadow sh;uniform sampler2D deep,tRest,tThrow,tThrowN;uniform int lamps,step_;uniform vec4 L[${LOT*4}];uniform vec4 D[${LOT}];uniform vec4 C[${LOT}];uniform vec4 Z[${LOT}];uniform vec3 eye,plan,lensF,browAt_,headUp_,headFront_,wallFar_;uniform vec4 flesh;uniform float thrown_,fuzzy,folded,brightCotton_;uniform sampler2D foldH;uniform vec3 c0_,cF_,cR_,cU_;uniform vec4 cK_,behind_;uniform float spread_[${LOT}];
`+FULL+HASH+SHINES+WALL+PH.FLOOR+`
/* the place of o in the shadow picture of lamp i: xy, z as it is kept, w: dm from the lamp's own plane */
vec4 seenBy(int i,vec3 o){vec4 q=vec4(o,1.);float w=dot(L[i*4+3],q);vec3 c=vec3(dot(L[i*4],q),dot(L[i*4+1],q),dot(L[i*4+2],q))/w;return vec4(c,w);}
vec2 sheetAt(int i,vec2 c){return(vec2(float(i%int(plan.x)),float(i/int(plan.x)))+clamp(c,plan.z,1.-plan.z))/plan.xy;}
float falls(int i,vec3 o){vec4 c=seenBy(i,o);if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.)return 1.;return textureLod(sh,vec3(sheetAt(i,c.xy),c.z),0.);}
/* when few lamps have to stand for a wide light (the live view): each pixel looks at another point of the piece of light its lamp stands for. What hides that point is found where a first look meets something */
float loosely(int i,vec3 o,vec3 dir);
/* how many dm of him the light had to go through before it came here */
float within(int i,vec3 o){vec4 c=seenBy(i,o);if(c.x<0.||c.y<0.||c.x>1.||c.y>1.)return 0.;float z=textureLod(deep,sheetAt(i,c.xy),0.).r;if(Z[i].z<.5)return max(0.,(c.z-z)*(Z[i].y-Z[i].x));float n=Z[i].x,f=Z[i].y,a=n*f/(f-c.z*(f-n)),b=n*f/(f-z*(f-n));return max(0.,a-b);}
float loosely(int i,vec3 o,vec3 dir){float s=spread_[i];if(s<=0.)return falls(i,o);float a=6.2832*chance(gl_FragCoord.xy,float(i)*7.3+1.7),r=sqrt(chance(gl_FragCoord.yx,float(i)*5.1+3.9));vec3 u=normalize(cross(dir,abs(dir.y)>.9?vec3(1,0,0):vec3(0,1,0))),k=(u*cos(a)+cross(u,dir)*sin(a))*r*s;float w=max(within(i,o),within(i,o+k*.22));if(w<=.004)return falls(i,o);return falls(i,o+k*min(w,1.6));}
float ggx(float a,float nh,float nl,float nv){float a2=a*a,d=nh*nh*(a2-1.)+1.;/* pi times D times the visible part, over 4 nl nv (Smith, joined) */float V=.5/max(1e-4,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));return a2/(d*d)*V;}
float fres(float f0,float c){float k=1.-c;k*=k*k*k*k;/* fifth power, near enough */return f0+(1.-f0)*k;}
float bell_(float w,float x){return exp(-.5*x*x/(w*w))/(2.5066*w);}
// What is left of the light n hairs deep. What was thrown about only a few times dies away soon, what went on for long comes from all round: deep in fair hair it is never dark.
vec3 deep_(vec3 one,float n){return .68*pow(one,vec3(n))+.32*pow(one,vec3(n*.22));}
/* the quick look was taken through the middle of the lens: a place is looked up where it was seen then */vec3 thrown(vec3 N,vec3 W){float z=W.z;vec3 w_=W-c0_;float f_=dot(w_,cF_);vec2 at_=vec2(dot(w_,cR_),-dot(w_,cU_))/f_*cK_.x+cK_.yz;vec2 p=(at_-.5-float(step_/2))/float(step_);ivec2 a=ivec2(floor(p)),t1=textureSize(tThrow,0);vec2 u=p-vec2(a);vec3 s=vec3(0);float w=1e-5;for(int i=0;i<4;i++){ivec2 t=a+ivec2(i&1,i>>1);if(t.x<0||t.y<0||t.x>=t1.x||t.y>=t1.y)continue;vec4 B=texelFetch(tThrow,t,0);if(B.w<.5)continue;vec4 n=texelFetch(tThrowN,t,0);float k=((i&1)==1?u.x:1.-u.x)*((i>>1)==1?u.y:1.-u.y)+.02;k*=pow(max(0.,dot(n.xyz,N)),3.)*exp(-abs(n.w-z)*6.)+1e-4;s+=B.rgb*k;w+=k;}return s/w;}
/* The wall behind a sitter can be much brighter than his shadowed
   side. Look out along the reflected ray. At a silhouette it clears
   the shoulder, but in a fold another piece of skin or cloth hides it.
   A strand also transmits the wall directly behind it. */
vec3 wallReturn(vec3 p,vec3 n,vec3 v,float depth,float rough,bool strand,float jaw){
 // On the rolled edge the rough lobe also sees the wall
 // beyond the shoulder, closer to the line of sight.
 vec3 r=strand?-v:normalize(mix(reflect(-v,n),-v,.53*jaw));
 float facingWall=-dot(r,wall.xyz);
 if(facingWall<=0.)return vec3(0);
 float seed=chance(gl_FragCoord.xy,roll+.17),angle=6.283185*seed;
 vec2 tangent=vec2(dot(n,cR_),-dot(n,cU_));
 vec2 d=strand?vec2(cos(angle),sin(angle)):normalize(tangent+vec2(.0001));
 float clear=1.;
 for(int i=0;i<3;i++){
  float stepOut=(i==0?.021:i==1?.084:.29)*(.8+.4*seed);
  ivec2 at=ivec2(gl_FragCoord.xy+d*max(1.,stepOut*cK_.x/depth));
  if(any(lessThan(at,ivec2(0)))||any(greaterThanEqual(at,textureSize(tPos,0))))continue;
  vec4 a=place(at);
  if(a.w>.5&&a.w<19.5){
   if(strand)clear*=.21;
   else{
    float far=dot(a.xyz-p,cF_);
    /* When a nose turns away a cheek often lies a few cm behind
       it. A grazing reflection runs nearly parallel to the view and
       reaches that cheek long before it can reach the wall. */
    float advance=dot(r,cF_);
    float reach=stepOut*advance*(1.-.59*jaw)*inversesqrt(max(.002,1.-advance*advance));
    float openRay=smoothstep(.45,1.65,far/max(stepOut,reach));
    clear*=openRay*mix(.94,.69,float(i)*.5*(1.-jaw));
    if(i==2)clear*=smoothstep(.30-.19*jaw,.73-.41*jaw,far);
   }
  }
 }
 if(clear<.005)return vec3(0);
 float gap=dot(p,wall.xyz)-wall.w;
 vec3 light=vec3(0);
 if(lit_.z>0.){
  vec3 east=normalize(cross(vec3(0,1,0),wall.xyz));
  vec3 at=p+r*(gap/facingWall);
  vec2 du=vec2(dot(at,east),at.y)-lit_.xy;
  /* A rough reflection gathers light over a cone, including the
     brighter middle of the paper. Keep its integrated power. */
  vec2 w=lit_.zw,spread=vec2((strand?.1:.24+.8*rough)*gap);
  vec2 b=sqrt(w*w+spread*spread);
  vec2 q=du/b;
  light=litB+litA*(w.x*w.y/(b.x*b.y))*exp(-dot(q,q));
 }else{
  /* Ordinary paper shares the lamps with the sitter; distant lamps are summed once on the CPU. */
  light=wallFar_;
  vec3 at=p+r*(gap/facingWall);
  for(int i=0;i<lamps;i++){
   if(D[i].w<=.5)continue;
   vec3 l=D[i].xyz-at;
   float d2=max(dot(l,l),.01),gain=min(2.,1./(d2*C[i].w));
   light+=C[i].rgb*gain*max(0.,dot(l*inversesqrt(d2),wall.xyz));
  }
 }
 return paint.rgb*light*(clear*smoothstep(.0,.42,facingWall));
}
/* Light coming from the room and scattered through the skin reaches less of the hollow under a curled rim. Look for nearby folds out to 14 mm, turning a little each time the lens opens. */
float foldShade(vec3 P,vec3 N,float depth){
 float spin=chance(gl_FragCoord.xy,1.3)*6.2831853,r=cK_.x*.14/depth,h=0.;
 vec2 v=vec2(cos(spin),sin(spin));
 for(int i=0;i<6;i++){
  ivec2 at=ivec2(gl_FragCoord.xy+v*(float(i)+.5)*(r/6.));
  v=mat2(-.73737,.67549,-.67549,-.73737)*v;
  if(any(lessThan(at,ivec2(0)))||any(greaterThanEqual(at,textureSize(tPos,0))))continue;
  vec4 Q=place(at);if(Q.w!=1.)continue;
  vec3 d=Q.xyz-P;float a=dot(d,d);
  float k=max(0.,dot(N,d)*inversesqrt(a+.0001)-.10);
  // Most of the extra sky blocked under a free edge is within
  // 3.5 mm of contact. Exclude the shallow slope of the skin itself.
  float closeEdge=(1.-smoothstep(.014,.047,(float(i)+.5)*(.14/6.)))*smoothstep(.008,.025,a);
  h+=k*(1.-smoothstep(.021,.12,a))*(1.+1.78*closeEdge);}
 return min(.64,h*.36);}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 P=place(q);o0=o1=o2=vec4(0);disc=vec2(0);vec3 N,v;vec4 AL,T;int k;float sitter=1.,here_=1.;vec3 past=vec3(0);bool on=floor_.x>.5;
 if(P.w<.5||on&&dot(P.xyz,ground.xyz)<ground.w-.02/* what hangs lower than the floor */){vec3 r=ray0+rayX*gl_FragCoord.x+rayY*gl_FragCoord.y,G=ground.xyz;float h0=dot(eye,G)-ground.w,dh=dot(r,G),tf=on&&dh<0.?-h0/dh:-1.;T=vec4(0,0,0,.9);k=20;sitter=0.;v=-normalize(r);
  if(paint.w<.5){past=seenBack>0.?texture(behind,behind_.xy+gl_FragCoord.xy/vec2(textureSize(tPos,0))*behind_.zw).rgb:vec3(0);float z=tf*dot(r,lensF);here_=tf>0.?1.-smoothstep(floor_.z*.30,floor_.z*.85,z-floor_.w):0.;if(here_<=0.){o0=vec4(past,0);o2.a=1e3;return;}P=vec4(eye+r*tf,20.);N=G;AL=vec4(floored(floor_.x,floorC,vec2(dot(P.xyz-stand_,acrs_),dot(P.xyz-stand_,away_)),vec2(0)),0.);}
  else{float t=(wall.w-dot(eye,wall.xyz))/dot(r,wall.xyz),s=1e5,R=floor_.y;P=vec4(eye+r*t,20.);N=wall.xyz;if(tf>0.&&(t<=0.||dot(P.xyz,G)-ground.w<R)){/* down the wall, round the bend, along the floor */float a0=dot(eye,wall.xyz)-wall.w,da=dot(r,wall.xyz),a=a0+da*tf;if(a>=R){P.xyz=eye+r*tf;N=G;s=R-R*1.5708-(a-R);}else{vec2 q=vec2(a0-R,h0-R),d=vec2(da,dh);float A=dot(d,d),B=dot(q,d),x=(-B+sqrt(max(0.,B*B-A*(dot(q,q)-R*R))))/A;P.xyz=eye+r*x;q+=d*x;N=-normalize(wall.xyz*q.x+G*q.y);s=R-R*atan(-q.y,max(1e-4,-q.x));}}
   if(lit_.z>0.&&s>9e4){vec3 X=normalize(cross(vec3(0,1,0),wall.xyz));vec2 q=(vec2(dot(P.xyz,X),P.y)-lit_.xy)/lit_.zw;o0=vec4(paint.rgb*(litB+litA*exp(-dot(q,q))),0);o2.a=1e3;return;}
   if(floor_.x>1.5&&s<=0.)AL=vec4(floored(floor_.x,floorC,vec2(dot(P.xyz-stand_,acrs_),dot(P.xyz-stand_,away_)),vec2(0)),0.);else{vec3 X=normalize(cross(on?G:vec3(0,1,0),wall.xyz)),Y=cross(N,X);AL=vec4(plaster(vec2(dot(P.xyz,X),s<1e4?s+ground.w:P.y),N,X,Y),.0);}}}
 else{N=facing(q).xyz;AL=cloth(q);T=thread(q);k=int(P.w+.5);v=normalize(eye-P.xyz);}
 vec3 E=vec3(0),S=vec3(0),alb=AL.rgb;float darkIris=k==2?max(0.,-AL.a):0.;if(k==2){AL.a=max(0.,AL.a);float g=dot(alb,vec3(.3,.5,.2));alb=mix(mix(vec3(g),alb,1.05)*1.26/* the colour one would name is the one that is seen, under lid and lashes */,alb*vec3(.86,.84,.82),min(1.,AL.a));}float shine=AL.a,nv=max(.04,dot(N,v)),depth=dot(P.xyz-eye,lensF),off=k==3?.010:k==20?.02:(k==1||k==2)?.0025:.007;
 /* Sum only the diameters on the sitter. A gap between hairs can show a wall a long way behind, even at a hair that is in focus. */
 disc=vec2(abs(depth-focus_)/max(depth,.1),1.)*sitter;
 vec3 c=k==20?vec3(0):max(alb,vec3(.0012)),sc=k==20?vec3(0):sqrt(c);float rough=clamp(T.w,.05,1.),a1=max(.03,rough*rough);
${SI.shade.photoFibre}
 /* Widths in GGX alpha and weight of the wide lobe. At roughness
    .325 they give .24/.12, .22/.13 and .27/.19 respectively. */
 /* In a pore the rim hides the lamp when looking straight down.
    At a grazing angle the rim itself reflects as strongly as skin. */
 float fSkin=.028,pitDepth=0.;
 float boneLight=0.;
 if(k==1&&T.x<=-6.){boneLight=clamp(-T.x-6.,0.,2.);T.x=0.;}
 if(k==1&&T.x<=-4.){pitDepth=clamp(-4.-T.x,0.,.8);fSkin*=1.-pitDepth;T.x=0.;}
 vec3 lobes=vec3(2.05,1.,.80);float browShade=0.,span_=0.,scalpOil=0.;
 if(k==1){
  float place_=abs(facing(q).w)-1.;browShade=max(0.,-place_);place_=max(0.,place_);
  if(place_>4.5){scalpOil=place_-5.;place_=0.;}
  if(place_>2.5){
   // Oil on the tip returns a small image of the lamp
   // through a much wider veil of scattered light.
   float tip=place_-3.;span_=.575*tip;
   lobes=mix(lobes,vec3(2.15,.744,.89),tip);place_=0.;}
  lobes=mix(lobes,vec3(2.05,1.30,.72),min(1.,place_));
  if(place_>1.)span_=.86*(place_-1.);
  lobes=mix(lobes,vec3(2.21,1.40,.26),max(0.,place_-1.));
 }
 // The short hairs immediately above a point can screen the
 // overhead lamp. Sample the first 4 mm, leaving the colour of
 // the skin and the frontal light alone.
 float roots=0.,height=dot(P.xyz-browAt_,headUp_)*menton_.w;
 if(k==1&&height>.18){
  vec2 stepDir=vec2(dot(headUp_,cR_),-dot(headUp_,cU_))*cK_.x/depth;
  ivec2 at=q+ivec2(round(stepDir*(.006+.034*chance(gl_FragCoord.xy,roll+.43))));
  if(all(greaterThanEqual(at,ivec2(0)))&&all(lessThan(at,textureSize(tPos,0)))){
   vec4 other=place(at);
   if(other.w==3.&&abs(facing(at).w)>=16.){
    vec3 d=other.xyz-P.xyz;
    roots=smoothstep(.18,.48,height)*(1.-smoothstep(.0064,.04,dot(d,d)));
   }
  }
 }
 // A lamp behind the head stays behind the hair: the forehead
 // and the first fine hairs under the sweep see none of it.
 float roof=0.;
 if((k==1||k==3)&&height>.30){
  vec2 rise_=vec2(dot(headUp_,cR_),-dot(headUp_,cU_))*cK_.x/depth;
  ivec2 top_=textureSize(tPos,0)-1;
  float d_=chance(gl_FragCoord.xy,roll+3.17);
  bool edge_=k==1||place(clamp(q-ivec2(round(rise_*(.015+.075*d_))),ivec2(0),top_)).w==1.;
  if(edge_)for(int j=0;j<4;j++)if(place(clamp(q+ivec2(round(rise_*(.04+.085*(float(j)+d_)))),ivec2(0),top_)).w==3.)roof=1.;
 }
 // The skin over the cheek curves continuously towards the ear.
 // Use the head frame so the turn follows the sitter, even in profile.
 float cheekTurn=0.;
 if(k==1){
  float side=abs(dot(P.xyz-browAt_,cross(headUp_,headFront_)))*menton_.w;
  cheekTurn=smoothstep(.32,.54,side)*smoothstep(-1.06,-.66,height)*(1.-smoothstep(.38,.72,height))
       *smoothstep(-.83,-.47,dot(P.xyz-browAt_,headFront_)*menton_.w);
 }
 vec3 incident=vec3(0);vec2 sideLight=vec2(0);float oblique=0.;
 for(int i=0;i<lamps;i++){vec3 dir;float at=1.;if(D[i].w>.5){vec3 d=D[i].xyz-P.xyz;float d2=dot(d,d);at=1./(d2*C[i].w);dir=d/sqrt(d2);}else dir=D[i].xyz;vec3 lit=C[i].rgb*at;float nl=dot(N,dir);
  if(roof>0.)lit*=1.-.95*(1.-smoothstep(-.55,-.12,dot(dir,headFront_)));
  // Brow and lids hide a lamp above and behind the head from the eyes.
  if(k==2)lit*=smoothstep(-.42,.05,dot(dir,headFront_));
${SI.shade.photoGleam}
  vec3 o=P.xyz+N*off*(1.+((k==1||k==2)?1.4:1.5)*(1.-max(0.,nl)));
  if(k==1){
   float flux=lit.g*max(0.,dot(dir,headFront_));
   sideLight+=flux*vec2(dot(dir,cross(headUp_,headFront_)),1.);
  }
  if(k==1||k==2||k==5)incident+=lit*max(0.,dot(dir,k==1&&T.z>=0.?headFront_:-lensF));
  if(k==1&&nl<.30&&(T.z>.1||T.z<-.9)){
   /* On the thin edges of an ear and a nostril, sample both
      sides of the ray just inside the skin. A zero depth at
      the silhouette is open air and contributes no glow. */
   float theta=6.283185*chance(gl_FragCoord.xy,5.7*float(i)+1.9);
   vec3 u=normalize(cross(dir,abs(dir.y)<.9?vec3(0,1,0):vec3(1,0,0)));
   vec3 jitter=.011*(cos(theta)*u+sin(theta)*cross(u,dir)),p=P.xyz-N*.003;
   vec2 w=vec2(within(i,p+jitter),within(i,p-jitter));
   float sheet=max(0.,T.z-1.)*smoothstep(.42,.88,dot(headFront_,v));
   vec3 path=vec3(.030+.016*sheet,.0140+.003*sheet,.0100);
   vec2 weight=smoothstep(vec2(.008),vec2(.022),w);
   vec3 through=exp(-w.x/path)*weight.x+exp(-w.y/path)*weight.y;
   float shield=T.z<0.?smoothstep(.04,.31,-nl):1.;
   E+=lit*through*((T.z<0.?.40:.17)*shield*clamp(.30-nl,0.,1.));}
  else if(k==1&&nl<-.10){float w=within(i,P.xyz);vec3 g=exp(-w/vec3(.034,.0135,.0075));E+=lit*g*smoothstep(.10,.5,-nl)*.8;}
  if(nl<=0.&&k!=2)continue;float vis=loosely(i,o,dir);if(vis<=0.&&k!=2)continue;if(k==20){E+=lit*nl*vis;continue;}vec3 hv=normalize(v+dir);float nh=max(0.,dot(N,hv)),vh=max(0.,dot(v,hv)),l=max(1e-3,nl);
  if(k==1){
    if(browShade>0.)vis*=1.-browShade*(.32+.68*smoothstep(-.30,.42,dot(dir,headUp_)));
    if(roots>0.){
     float over=smoothstep(.62,.87,dot(dir,headUp_))*(1.-smoothstep(-.30,.16,dot(dir,headFront_)));
     vis*=1.-over*roots*(.98-.65*smoothstep(.35,1.,scalpOil));}
    // Oblique rays travel further through the absorbing layer.
    // The effect is strongest for the low fill, less at the key.
    float ff=(1.-fres(.028,l))*(1.-fres(.028,nv)*.6);
    float path=1.-l;
    // A red photon scattered from the lit side travels
    // further round the turn than a blue one. Keep the shadow
    // test, and let the return die away at the terminator.
    float fall=nl*ff*(1.-.39*path*path);
    vec3 wrap=path*smoothstep(.0,.28,l)*vec3(.085,.050,.041);
    vec3 key=lit*vis*mix(vec3(fall),nl*(.955-.15*path*path)+wrap,cheekTurn);
    E+=key;
    oblique+=key.g*(1.-.85*smoothstep(.41,1.,nl));
    /* For a lamp behind the shoulder, one sample can stand for a
       large bright patch. Broaden the specular lobe by the angle
       of that patch. Below the horizon the skin masks its glare. */
    float grazing=smoothstep(.04,.44,dot(dir,lensF));
    // On a glossy scalp each pass samples the overhead
    // lamp itself. Keep only the residual blur between samples.
    float cone=grazing*min(.35,Z[i].w)*(1.-.71*scalpOil);
    float F=fres(fSkin,vh),a=sqrt(a1*a1+.0025+cone*cone);
    // A broad return from smooth skin stretched over the clavicle.
    if(boneLight>0.){
     vec3 returned=lit*vis*nl*boneLight*nh*nh;
     S+=returned*(.045+.014*smoothstep(1.,2.,boneLight));
     E+=returned*.29;
    }
    float mask=1.-grazing*(1.-smoothstep(.0,.54,nl))*.76;
    if(span_>0.||scalpOil>0.){
     // Stretch the two GGX lobes in the tangent perpendicular
     // to the bridge or across the chin. Tighten them across a
     // glossy scalp. Divide the peak by the change of area.
     vec3 axis=cross(headUp_,N);
     float width=1.+1.55*span_-.37*scalpOil;
     float across=dot(hv,axis);
     nh=sqrt(clamp(nh*nh+across*across*(1.-1./(width*width))/max(.001,dot(axis,axis)),0.,1.));
     mask/=width;
    }
    S+=lit*vis*nl*mask*F*(.35+1.9*shine)*mix(ggx(min(1.,a*lobes.y),nh,max(l,.10),max(nv,.22)),ggx(min(1.,a*lobes.x),nh,max(l,.10),max(nv,.22)),lobes.z);/* at the very edge of a cheek down and wrinkles break the gloss */
    // Short fibres return the lamp at the grazing edge. Some
    // of that light passes through the underlying skin.
    float e=1.-nv;
    S+=lit*vis*flesh.y*.83*e*e*e*e*(nl+.2)*mix(vec3(1.),sc/max(.1,dot(sc,vec3(.3,.5,.2))),.57);}
  else if(k==2){float d,sp;/* the iris lies deep behind the wet front */eyeLight(T,N,AL,dir,nl,0.,d,sp);float h=max(0.,T.w);
   float openSky=.5+.5*h*inversesqrt(h*h+.0144);
   E+=lit*d*mix(vis,1.,dot(T.xyz,T.xyz)<1e-8?.28:.10)*openSky;/* the white is milk and passes light on */}
  else if(k==9){vec3 F=c+(1.-c)*pow(1.-vh,5.);S+=lit*vis*nl*F*ggx(a1,nh,l,nv);}
  else{float d=nl;/* fuzz: threads that stand off, seen best along the surface */float s2=1.-nh*nh,ch=(2.+1./.45)*pow(max(0.,s2),.5/.45)*.5,fz=(k==4||k==5||k==12?1.:k==7?3.:.15)*fuzzy;
    S+=lit*vis*nl*(ch/(4.*(l+nv-l*nv))*(.018+.10*sc)*fz+fres(.04,vh)*shine*1.2*ggx(max(a1,.06),nh,l,nv));if(k==7)d*=.35+.9*(1.-nv)*(1.-nv);if(k==6){float t=dot(T.xyz,hv);S+=lit*vis*nl*pow(sqrt(max(0.,1.-t*t)),40.)*(.03+.3*c)*max(.2,shine);}
    /* cloth is a little open: some light goes round and through */E+=lit*vis*d;}
 }
 // The wide return of the forehead contains some light scattered
 // just under the surface. Let a little skin colour into this return.
 if(k==1&&height>.10){
  float film=smoothstep(.10,.34,height)*(1.-smoothstep(.07,.31,c.g));
  S*=mix(vec3(1.),clamp(sc/max(.07,dot(sc,vec3(.30,.58,.12))),.58,1.52),.41*film);
 }
 if(folded>0.&&k>3&&k<9){/* the steep side of a fold sees less of the room */float g=min(1.,texture(foldH,gl_FragCoord.xy/vec2(textureSize(tPos,0))).g);E*=1.-.42*g;}
 vec3 bounce=vec3(0);
 if(thrown_>0.&&k!=20){vec3 t=thrown(N,P.xyz)*thrown_;bounce=t;if(k==3){S+=t*sc*mix(.17,.35,smoothstep(.003,.12,light_));if(finish==0.)S+=.155*t*cv;}else E+=t;}
 // On the underside of the jaw the shirt acts as a broad reflector.
 float belowBrow=dot(browAt_-P.xyz,headUp_);
 float jawBand=smoothstep(.54,.91,belowBrow)*(1.-smoothstep(1.35,1.87,belowBrow));
 if(k==1&&jawBand>0.){
  float below=smoothstep(.12,.79,-dot(N,headUp_));
  // The throat hides the room and lamps from downward
  // slopes behind the bend. The collar still lights the bend.
  vec3 fromChin=(menton_.xyz-P.xyz)*menton_.w;
  float recede=smoothstep(.03,.24,dot(fromChin,headFront_));
  float pocket=jawBand*below*mix(.36,1.,recede)*(1.-smoothstep(.45,.95,nv));
  S*=1.-.93*pocket;
  // Even a few mm before the lip the front of the shirt is
  // visible. The neck cuts off this return on the far slope.
  float face=smoothstep(.34,.62,nv)*(1.-smoothstep(.70,.96,nv));
  float bent=jawBand*below*(1.-.85*recede)*(1.-smoothstep(.15,.55,T.y));
  S+=bounce*bent*(.105+.40*face);
 }
 /* At a grazing angle the reflected room and lamps can be hidden
    by a second stretch of skin. Look past the contour in the plane
    of the picture. The far cheek hides the room from the nose, but
    the outer cheek has only the distant wall beyond it. */
 if(k==1&&nv<.58){
  vec2 outwards=normalize(vec2(dot(N,cR_),-dot(N,cU_))+vec2(.0001));
  float blocked=0.;
  for(int j=0;j<2;j++){
   ivec2 at=ivec2(gl_FragCoord.xy+outwards*max(1.,(j==0?.045:.14)*cK_.x/depth));
   if(any(lessThan(at,ivec2(0)))||any(greaterThanEqual(at,textureSize(tPos,0))))continue;
   vec4 other=place(at);
   if(other.w>.5&&other.w<19.5){
    /* The next sample can still be on this same smooth skin.
       Stop the reflection only where another surface turns into
       its path, as the cheek does beyond the edge of the nose. */
    float turn=other.w==1.?1.-smoothstep(.42,.91,dot(facing(at).xyz,N)):1.;
    blocked=max(blocked,turn*(1.-smoothstep(.38,.80,dot(other.xyz-P.xyz,cF_))));
   }
  }
  float rim=1.-smoothstep(.05,.58,nv);
  S*=1.-.93*blocked*rim;
  /* A turned edge can reflect another surface of the sitter.
     The shirt below the chin is often brighter than the neck.
     Use the incoming colour before the skin absorbs it. */
  float lower=smoothstep(.22,.80,-dot(N,headUp_));
  /* On rough skin the grazing return is spread below the chin
     too. Let the skin scatter the part which misses the mirror. */
  float blur=lower*smoothstep(.03,.52,rough)*smoothstep(.0,.012,T.y);
  // The collar subtends a broad angle below a rounded jaw.
  // Distribute the return across the slopes instead of
  // concentrating it on the last row of visible skin.
  S+=bounce*rim*(.08+mix(.36,.11,jawBand)*lower)*(.85-.35*rough)*(1.-.56*blur);
 }
 if(paint.w>.5&&((k==3&&T.w<1.)||(nv<.71&&(k==1||k==4||k==5||k==6||k==7||k==12)))){
  float jaw=0.;
  if(k==1&&jawBand>0.){
   vec3 d=(menton_.xyz-P.xyz)*menton_.w;
   float side=abs(dot(d,cross(headUp_,headFront_)));
   // As the bone turns back it rises towards the ear. Stop
   // the reflection where the throat takes over below it.
   float down=dot(d,headUp_)+.56*side*side;
   float back=dot(d,headFront_)-1.20*side*side;
   // Only bright paper fills the rolled edge. Its light
   // already carries the colour of the paper and the lamps.
   float paper=smoothstep(.25,.68,dot(paint.rgb,vec3(.2126,.7152,.0722)));
   jaw=paper*jawBand*smoothstep(.01,.17,side)*smoothstep(.15,.55,-dot(N,headUp_))*(1.-smoothstep(.02,.26,back))
       *(1.-smoothstep(.02,.17,down))*(1.-smoothstep(.22,.62,nv));
  }
  vec3 back=wallReturn(P.xyz,N,v,depth,rough,k==3,jaw);
  if(k==3)S+=back*(.032+11.*husk+.21*pass_)*(finish==0.?.08:1.);
  else{
   /* Broad skin and cloth highlights lose their peak at grazing
      angles because the small slopes hide one another. */
   float rim=fres(.028,nv);
   // The neck below the chin screens the rear wall.
   float floorView=k==1?smoothstep(.22,.80,-dot(N,headUp_))*jawBand:0.;
   S+=back*rim/(1.+6.*rim)*mix(.85,.50,rough)*(1.-.78*floorView*(1.-jaw)+jaw*.48);
   if(k==1)E+=back*(.10+.22*clamp(T.z,0.,1.));
  }
 }
 /* Optical brighteners in modern white cotton return a little of
    the incident light in blue, including the fill within folds. */
 if(k==5&&brightCotton_>0.){
  float lo=min(alb.r,min(alb.g,alb.b)),hi=max(alb.r,max(alb.g,alb.b));
  float white=brightCotton_*smoothstep(.57,.84,lo)*(1.-smoothstep(.105,.22,hi-lo));
  // The inside of a folded edge still receives some light
  // through the fabric. Keep the turn and the weave visible.
  E+=white*max(vec3(0.),incident*.34-E)*.78;
  float shade=1.-smoothstep(.54,1.04,E.g/max(.001,incident.g));
  alb*=1.+white*(vec3(-.04,-.026,0.)-shade*vec3(.255,.226,.155));
 }
 /* Just past the lip of the jaw a much larger part of the collar
    becomes visible. Use its actual indirect light and colour. */
 if(k==1&&thrown_>0.){
  vec3 d=(menton_.xyz-P.xyz)*menton_.w;
  float back=dot(d,headFront_),down=dot(d,headUp_)+.49*max(0.,back-.28);
  float side=abs(dot(d,cross(headUp_,headFront_)));
  // The jaw hides the upper hemisphere. The solid angle it takes
  // up falls away as the gap opens. Let the lip rise at the sides.
  // The lamp clears one corner of the jaw before the other.
  // Project its horizontal direction on the moving head.
  float tilt=clamp(sideLight.x/max(.001,sideLight.y),-.24,.24);
  float nearSide=clamp(-dot(d,cross(headUp_,headFront_))*tilt*36.,-1.,1.);
  float gap=dot(d,headUp_)+.70*side*side+.044*max(0.,nearSide);
  float shelter=smoothstep(.035,.235,back)*(1.-smoothstep(.85,1.18,back))
     *smoothstep(-.085,.066,gap)*(1.-smoothstep(.28,.55,side));
  float cover=shelter*(1.-smoothstep(.043,.236+.105*throatShade_,gap));
  float centre=1.-smoothstep(.07,.26,side);
  // The sides of the jaw hide more of the lower hemisphere
  // than the forward point of the chin. The same overhang
  // narrows the reflected strip of shirt visible to the throat.
  float overhang=(1.-.84*centre)*mix(1.,.30,neckBuild_);
  float base=mix(.19+.145*centre,.115,neckBuild_)+.31*overhang;
  // The deepest part of the shadow is a pocket, usually a little
  // to one side. The facing slope of each tendon sees more fill.
  float x=-dot(d,cross(headUp_,headFront_))-shadowBias_.x;
  float core=exp(-x*x/.022);
  float bankLight=dot(N,headUp_);
  float relief=clamp(.24*bankLight,-.09,.09);
  float blocked=cover*clamp((base+.49*max(0.,throatShade_)+base*min(0.,throatShade_))*
     (.72+.47*core)+(.17+.22*core)*shadowBias_.y+relief,0.,.86);
  E*=1.-blocked*vec3(.86,.99,1.);
  // Inside the gap a specular ray mostly meets skin.
  S*=1.-max(blocked,.81*cover);
  float clear=smoothstep(.021,.116,down)*(1.-smoothstep(.20,.34,down));
  clear*=smoothstep(.06,.27,back)*(1.-smoothstep(.72,1.08,back));
  /* Reconstruct the narrow return from the front of the shirt.
     The coarse light patches average this away under the jaw.
     Keep the broad return once the throat sees the lamp itself. */
  float lower=smoothstep(-.26,.50,dot(N,-headUp_));
  // At the turn under the jaw, a downward slope sees the
  // neck in place of part of the fill below. Fade as the
  // surface turns back out on the vertical part of the throat.
  float turn=smoothstep(.04,.64,-dot(N,headUp_))
     *smoothstep(-.205,-.015,gap)*(1.-smoothstep(.085,.245,gap))
     *(1.-smoothstep(.30,.62,back))*smoothstep(-.07,.06,back)
     *(1.-smoothstep(.34,.50,side))*smoothstep(.035,.18,side);
  turn*=mix(1.,.57,neckBuild_);
  S*=1.-.67*turn;
  E*=1.-.18*turn;
  float opening=1.-smoothstep(.048,.282,side);
  // The shirt remains visible to either side. Its narrow central
  // reflection opens with the vertical gap below the chin, even
  // where the throat recedes far behind it.
  clear*=mix(1.,smoothstep(.052,.15,dot(d,headUp_)),1.-smoothstep(.12,.28,side));
  clear*=smoothstep(.023,.142+.122*max(0.,throatShade_)+.110*min(0.,throatShade_),gap);
  clear*=mix(1.-.52*centre,1.26,neckBuild_)*(1.-.69*overhang);
  E+=(1.14+.52*(1.-core)-.53*shadowBias_.y)*clear*bounce*(1.-smoothstep(.19,.51,side));
  // A shirt returns fill light past the angle of the jaw. Keep
  // the change local to the space between the chin and throat.
  float bank=shelter*(1.-smoothstep(.17,.335,gap));
  E+=bank*max(0.,nearSide)*min(.104*incident,2.1*bounce);
  E+=bareThroat_*clear*lower*opening*min(6.7*bounce,max(vec3(0.),.99*incident-1.03*E));
 }
 // In a headshot each indirect sample covers about 23 mm.
 // The cheek below the inner eye corner fills a much smaller
 // hollow. Approximate its solid angle on the facing slope.
 if(k==1&&thrown_>0.&&belowBrow>-.25&&belowBrow<.36){
  vec3 right=cross(headUp_,headFront_);
  vec3 local=(P.xyz-browAt_)*menton_.w;
  float x=dot(local,right),y=-dot(local,headUp_);
  float side=smoothstep(-.045,.045,x)*2.-1.;
  vec2 du=vec2((abs(x)-.145)/.086,(y-.105)/.089);
  float nearCheek=smoothstep(-.032,.045,y)*exp(-dot(du,du))*smoothstep(-.04,.05,dot(local,headFront_));
  float slope=smoothstep(-.24,.79,side*dot(N,right)-.44*dot(N,headUp_));
  // The key leaves a larger deficit beyond the bridge.
  // Limit the return where the cheek itself is in deep shadow.
  float lean=clamp(-side*sideLight.x/max(.001,sideLight.y),-.12,.12);
  vec3 excess=clamp(incident*.78-E,vec3(0.),E+3.*bounce);
  E+=excess*nearCheek*slope*(.365+.34*sc)*(1.+3.1*lean);
 }
 if(k==1&&T.y>0.){
  float reflected=smoothstep(.0,.024,T.y)*(1.-smoothstep(.02,.11,abs(T.z)))
               *smoothstep(.67,.92,dot(browAt_-P.xyz,headUp_));
  // The underside of the chin sees the shirt. The vertical
  // sides of the throat receive much less of this reflection.
  float below=dot(browAt_-P.xyz,headUp_);
  float throat=smoothstep(1.04,1.26,below)*(1.-smoothstep(2.02,2.29,below));
  // Shirt light reaches the underside of the jaw. It does not
  // fill a vertical furrow between the two heads of a tendon.
  E+=bounce*reflected*.48*mix(1.,smoothstep(.15,.61,-dot(N,headUp_)),throat);
  /* The fraction of sky visible from a crease and the light
     returned by its sides. The multiple-bounce approximation
     (Jimenez et al., GTAO) acts on incident light, not pigment. */
  float ao=clamp(1.-T.y,.025,1.);
  vec3 r=clamp(alb,0.,1.),a=2.0404*r-.3324,b=.6417-4.7951*r,c_=2.7552*r+.6903;
  E*=max(vec3(ao),((ao*a+b)*ao+c_)*ao);
  S*=ao;}
 /* Light reflected into an opening by the flesh around it. The
    nearer, brighter part of the rim is gathered with the skin below. */
 if(k==1&&T.z<0.){
  float curl=min(-T.z,1.);
  vec3 reflected=vec3(.061,.036,.032);
  if(T.z<-2.5){
   /* About 18 percent of the inside surface is open to light.
      Sum repeated reflections. The final pass through the skin
      multiplies by albedo once more, so leave that factor out. */
   float reach=mix(.12,.81,clamp(-T.z-3.,0.,1.));
   /* A diffuse wall returns incident irradiance over pi. */
   reflected=(.18/3.14159)*reach/(1.-.82*min(alb,vec3(.85)));
   T.z=-1.;}
  E+=max(vec3(0.),incident*reflected-.45*E)*curl;
  S*=1.-.54*curl;
 }
 // The folded binding hides part of the room from the skin it
 // touches. Sample the garment along the collar, rejecting cloth
 // behind the neck and distant overlaps in a side view.
 if(k==1&&belowBrow>1.1&&belowBrow<3.6){
  float spin=6.283185*chance(gl_FragCoord.xy,roll+.19);
  vec2 dir=vec2(cos(spin),sin(spin));
  ivec2 last=textureSize(tPos,0)-1;
  float cover=0.;
  for(int j=0;j<6;j++){
   float t=(float(j)+.5)/6.,r=.006+.085*t*t;
   vec4 clothAt=place(clamp(q+ivec2(round(dir*max(1.,r*cK_.x/depth))),ivec2(0),last));
   dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
   if(clothAt.w!=5.)continue;
   vec3 d=clothAt.xyz-P.xyz;
   cover+=smoothstep(-.008,.032,dot(d,N))*(1.-smoothstep(.007,.048,dot(d,d)));
  }
  float shade=min(.52,.175*cover);
  E*=1.-shade*vec3(.86,.95,1.);
  S*=1.-shade;
 }
 if(k==1){
  // The cheek screens the wing and the lower lip screens
  // the chin. Sample the facing slopes, clear of the sockets.
  float face=smoothstep(.15,.31,-height)*(1.-smoothstep(.72,.93,-height));
  face*=smoothstep(-.28,.04,dot(P.xyz-browAt_,headFront_)*menton_.w);
  // Screen only the outer surfaces around a curled rim.
  face*=smoothstep(-.95,-.12,T.z);
  float cover=max(min(T.z,1.),.46*face*(1.-smoothstep(.12,.45,T.y)));
  if(cover>.01){
   float h=cover*foldShade(P.xyz,N,depth);
   E*=1.-h*vec3(.85,1.,1.);S*=1.-.7*h;
  }
 }
${SI.shade.photoContact}
 if(k==1&&abs(T.x)>.001){
  float ao=clamp(1.-T.y,0.,1.);
  float visible=clamp(pow(nv+ao,exp2(-16.*a1-1.))-1.+ao,0.,1.);
  float wet=abs(T.x)*visible;
  S+=mirrored(P.xyz,reflect(-v,N),mix(.26,.020,min(1.,wet)),false)*fres(.032,min(1.,nv))*wet*2.35;
  if(T.x<0.)S+=E*(.58*wet*wet+.06*wet);
 }
 if(k==2){/* the wet front: whatever shines stands in the clear dome as one small light; on the white it runs out into nothing */
  float white=min(1.,shine),wet=max(0.,shine-2.);
  // the dome is steeper than the ball, so that a lamp at the side is still seen in the iris and not on its edge
  vec3 R=reflect(-v,normalize(N+.28*T.xyz+(1.-white)*.022*sin(P.yxx*vec3(71.,83.,59.)+P.xyy*vec3(47.,-61.,97.))/* no cornea is a perfect ball: its lights are never quite round, nor the same in both eyes */));
  float slope=max(0.,dot(R,headUp_)),open_=smoothstep(.0,.10,T.w-.10*slope);/* lid and lashes stand before the sky */
  vec3 dome=room(R),lamp=mirrored(P.xyz,R,mix(mix(.078,.10,white),.085,min(1.,wet)),true)-dome;
  vec3 glow=white<.99?mirrored(P.xyz,R,.34,true)*(1.-white):vec3(0);/* and a soft veil round it: dust and tears on the clear front */
  S+=(lamp*mix(mix(3.6,1.3,white),3.2,min(1.,wet))+min(glow,vec3(1.1))*.55+dome*mix(1.2,.9,white))*fres(.025,max(dot(N,v),.55*white))*mix(.10,1.,open_)+E*(.12+1.15*wet)*wet
   +(ems>0?em[4].z:0.)*(1.-.75*darkIris)*E*vec3(.88,.95,1.10)*(1.-white)*(1.-min(1.,wet));/* a bright studio behind the camera lies as a thin veil over pupil and iris */}
 if(k==9){vec3 R=reflect(-v,N);S+=mirrored(P.xyz,R,a1,false)*c*.25;}
 if(k==11){vec3 R=reflect(-v,N);o0=vec4((E*alb*.15+S+mirrored(P.xyz,R,.004,false)*fres(.04,abs(dot(N,v)))*1.6)*(shine<.2?.15/* a lens is coated */:1.),1.);o2.a=depth;return;}
 /* The white scatters light across its junction with the lid.
    The iris and the wet reflection remain sharp. Mark the white
    by leaving it out of the skin count in the first sheet. */
 if(k==2&&shine>.5&&dot(T.xyz,T.xyz)<1e-8&&alb.g>.08){
  o1=vec4(E,1.);o2=vec4(alb,depth);o0=vec4(S,0.);}
 else if(k==1){
  // The wall of a pore screens a low lamp. Light arriving from the
  // room or scattered through the skin still reaches the floor.
  float slant=min(1.,oblique/max(.001,max(E.g,.53*incident.g)));
  float shield=pitDepth/(.21+pitDepth);
  alb*=1.-.43*shield*slant;
  o1=vec4(E,1.);o2=vec4(alb,depth);o0=vec4(S,1.+max(0.,-T.z));}
 else{o0=vec4(S+(k==3?vec3(0):E*alb),sitter);o2.a=depth;if(here_<1.)o0.rgb=mix(past,o0.rgb,here_);}
}`
/* The folds of the cloth, pressed into it as the studio does (folds.js), but seen from where the lens is. lamp: the way to the key light on the sheet. */
const FOLD_VS=swap(SI.folds.parts.VS,['uniform vec4 cam;uniform vec3 put;uniform vec2 lamp,lean;','uniform mat4 M;uniform vec2 put,lamp;'],[SI.folds.parts.VS.match(/vec2 sheet\(vec3 p\)\{[^}]*\}/)[0],'vec2 sheet(vec3 p){vec4 q=M*vec4(p,1.);return(q.xy/q.w*.5+.5)*put;}'],['vec2 q=sheet(P);gl_Position=vec4(q.x/put.x*2.-1.,q.y/put.y*2.-1.,0,1);','gl_Position=M*vec4(P,1.);gl_Position.z=0.;'])
const EYE=SI.shade.photoEyeLight
const LIGHT=FS_LIGHT.replace('void main(){',EYE+'\nvoid main(){')
/* The same light, once for what is behind him, for skin, for hair, for cloth and for what mirrors (eyes, metal, glass): each pixel is lit by the one that knows its kind beforehand, and a graphics card runs
   five short programs much quicker than one that could be anything at every pixel. never: the kinds that one of them does not meet. */
const LIGHTS=[['behind','','discard;',[]],['skin','discard;','if(int(P.w+.5)!=1)discard;k=1;',[]],['hair','discard;','if(int(P.w+.5)!=3)discard;k=3;',[]],['cloth','discard;','k=int(P.w+.5);if(k<4||k==9||k==11)discard;',[1,2,3,9,11,20]],['bright','discard;','k=int(P.w+.5);if(k!=2&&k!=9&&k!=11)discard;',[1,3,4,5,6,7,12,20]]]
 .map(([id,none,kind,never])=>{const code=swap(LIGHT,['what hangs lower than the floor */){','what hangs lower than the floor */){'+none],['k=int(P.w+.5);v=normalize(eye-P.xyz);','KIND_;v=normalize(eye-P.xyz);']),at=code.indexOf('void main(){');return['light '+id,code.slice(0,at)+code.slice(at).replace(/\bk==(\d+)\b/g,(all,n)=>never.includes(+n)?'false':all).replace('KIND_;',kind)]})
/* The camera takes many samples across a pixel. An iris can show finer threads, and the eye reflects the actual lamps. */
const FS_EYES=swap(FS_BODY,[SI.shade.plainEye,'\nuniform float waterline_;uniform vec2 lashScreen_;\n'+SI.shade.photoEye]).replace('float rr=rough,sh=shine;','float rr=rough,sh=shine;if(kind==3.&&hasMap<.5){/* the cap under the hair; the band that is laid along a parting is skin */float even_=step(abs(C.r-C.g)+abs(C.r-C.b),.02),edge_=even_*clamp((1.-C.r)*.5,0.,1.);if(edge_>.002&&chance(gl_FragCoord.xy,3.7)<edge_*1.15-.5*edge_*(1.-edge_)+1.6*(vn(P*vec3(9.,45.,170.))-.5)*edge_*(1.4-edge_))discard;float b_=(1.-even_)*smoothstep(.05,.9,dot(abs(C-1.),vec3(1.)))*(.18+.62*smoothstep(.25,.75,vn(P*vec3(150.,40.,110.)+5.)))/* roots stand in it on both sides and hairs fall over it */;/* what lies under the hair is the skin of his head with the roots in it: dark because little light comes there, and pale where the hair is parted */vec3 g_=mix(scalp_,vec3(dot(scalp_,vec3(.3,.5,.2))),.25)*(.66+.10*vn(P*vec3(30.)+4.)-.20*smoothstep(.55,.80,vn(P*vec3(210.)+9.)));float t_=smoothstep(.34,.66,vn(P*vec3(10.,10.,95.)+2.));/* and the hairs that lie flat on it */a=mix(mix(a*(1.1+.9*t_),g_*.55,.36*(1.-.7*t_)),g_*.64,b_);sh=mix(.22,1.,b_);}').replace('uniform sampler2D map,bump;','uniform vec3 scalp_;uniform sampler2D map,bump;')
if(FS_EYES===FS_BODY)throw Error('photo.js: the studio has changed: eyes')
/* Opaque meshes carry no discard so tile-based GPUs can reject occluded body and cloth before shading; splitting skin and cloth also halves live register pressure in each pipeline. */
const FS_EYES_SOLID=FS_EYES.replace(/if\(alpha<\.995&&chance\(gl_FragCoord\.xy,part\)>alpha\)discard;if\(false\)\{[^}]+\}/,'').replace(/if\(edge_>\.002&&chance\([^;]+\)discard;/,'')
if(FS_EYES_SOLID.includes('discard'))throw Error('photo.js: solid body shader still has discard')
const FS_EYES_SKIN=FS_EYES_SOLID.replace('if(worn>0.&&worn_(kind)>0.&&lay_.y<5.8){','if(false){').replace('if(kind==2.&&hasMap<.5)plainEye(','if(false)plainEye(').replace('if(kind==3.&&hasMap<.5){','if(false){')
const FS_EYES_CLOTH=FS_EYES_SOLID.replace('if(kind==1.){','if(false){').replace('if(kind==2.&&hasMap<.5)plainEye(','if(false)plainEye(').replace('if(kind==3.&&hasMap<.5){','if(false){')
/* The skin once more, worked out on the sheet. The net of a face is so fine that most of its triangles are smaller than a pixel, and a graphics card works on four pixels at a time for every one of them: the long program
   above would run several times for each place that is seen. So the net first only says where on the skin each pixel lies (RAW), and then the same program runs once for every pixel. A slope is the difference between two
   neighbours: where the neighbour is another place (past the edge of the nose, across the mouth) the one on the other side is asked. The live view and a phone go the old way. */
const FS_SKIN_RAW=HEAD+`layout(location=0)out vec4 oPos;layout(location=1)out vec4 oN;layout(location=2)out vec4 oC;layout(location=3)out vec4 oU;layout(location=4)out vec4 oR;in vec3 P;in vec3 N;in vec2 U;in vec3 R;in vec3 C;uniform float mine_,part;
void main(){vec2 u=vec2(unpackHalf2x16(packHalf2x16(U)));oPos=vec4(P,1.);oN=vec4(N,mine_);oC=vec4(C,1.);oU=vec4(u,U-u);oR=vec4(R,part);}`
const FS_SKIN_LATE=swap(FS_EYES_SKIN,
 ['layout(location=0)out vec4 oPos;layout(location=1)out vec4 oNor;layout(location=2)out vec4 oAlb;layout(location=3)out vec4 oTan;layout(location=4)out vec4 oRest;layout(location=5)out vec4 oUv;in vec3 P;in vec3 N;in vec2 U;in vec3 R;in vec3 C;',
  'layout(location=0)out vec4 oNor;layout(location=1)out vec4 oAlb;layout(location=2)out vec4 oTan;layout(location=3)out vec4 oUv;vec4 oPos,oRest;vec3 P,N,R,C,lay_=vec3(0),Px_,Py_,Rx_,Ry_;vec2 U,ok_;float far_2;uniform sampler2D qP,qN,qC,qU,qR;uniform float mine_,pixel_;uniform vec3 across_,below_;\n/* a picture on the skin: between two places the sizes of the pixels say nothing */vec4 tex_(sampler2D t,vec2 u,float b){vec2 x=dFdx(u),y=dFdy(u);vec4 a=texture(t,u,b);if(ok_.x*ok_.y<.5)a=textureGrad(t,u,ok_.x*x*exp2(b),ok_.y*y*exp2(b));return a;}'],
 ['in vec3 lay_;','']).replace(/\btexture\((map|bump|t),([^(),]*(?:,[^(),]*)?)\)/g,(all,t,u)=>t==='t'&&u==='u,b'?all:'tex_('+t+','+u+(u.includes(',')?'':',0.')+')').replace(/dFd([xy])\(([PR])\)/g,(all,x,v)=>v+x+'_').replace(/dFdx\((h_?|hh|throat)\)/g,'(ok_.x*dFdx($1))').replace(/dFdy\((h_?|hh|throat)\)/g,'(ok_.y*dFdy($1))').replace('void main(){',`
bool skin_(ivec2 q){return all(greaterThanEqual(q,ivec2(0)))&&all(lessThan(q,textureSize(qN,0)))&&texelFetch(qN,q,0).w==mine_;}
/* One step to the side: what the place and the place on the skin change by, and whether the neighbour is the same piece of skin: about where the plane through this point (D) would have it, and not further on the skin than a skin stretches. */
bool step_(ivec2 q,ivec2 d,vec3 D,out vec3 p,out vec3 r){p=D;r=D;if(!skin_(q+d))return false;float s=float(d.x+d.y);vec3 a=(texelFetch(qP,q+d,0).xyz-P)*s,b=(texelFetch(qR,q+d,0).xyz-R)*s,c=a-D;float l=dot(a,a);if(dot(c,c)>pixel_*pixel_*far_2*2.+.4*dot(D,D)||dot(b,b)>9.*l)return false;p=a;r=b;return true;}
void main(){ivec2 q_=ivec2(gl_FragCoord.xy),at_=q_,e_=1-2*(q_&1);ok_=vec2(1);
 /* beside the skin: the place of a neighbour, so that nothing changes from him to here */bool own_=skin_(q_);if(!own_){if(skin_(q_+ivec2(e_.x,0)))at_.x+=e_.x;else if(skin_(q_+ivec2(0,e_.y)))at_.y+=e_.y;else if(skin_(q_+e_))at_+=e_;else discard;}
 P=texelFetch(qP,at_,0).xyz;N=texelFetch(qN,at_,0).xyz;C=texelFetch(qC,at_,0).xyz;vec4 u_=texelFetch(qU,at_,0);U=u_.xy+u_.zw;R=texelFetch(qR,at_,0).xyz;
 vec3 m_=normalize(N),v_=P-eye,f_=cross(across_,below_),Dx_,Dy_;float far_1=abs(dot(v_,f_));far_2=far_1*far_1;/* the ray one pixel on meets the plane there */{float k=dot(m_,v_);k=(k<0.?-1.:1.)*max(abs(k),.1*far_1);Dx_=pixel_*far_1*(across_-v_*dot(m_,across_)/k);Dy_=pixel_*far_1*(below_-v_*dot(m_,below_)/k);}
 if(!step_(at_,ivec2(e_.x,0),Dx_,Px_,Rx_)){ok_.x=0.;step_(at_,ivec2(-e_.x,0),Dx_,Px_,Rx_);}
 if(!step_(at_,ivec2(0,e_.y),Dy_,Py_,Ry_)){ok_.y=0.;step_(at_,ivec2(0,-e_.y),Dy_,Py_,Ry_);}
 `)
// ---------------------------------------------------------------- all passes together
/* The light in the skin wanders before it comes out: every place takes from its neighbours on the skin, red from far, blue from near. Rd is the curve of Christensen and Burley; d its length for each colour, dm. */
const FS_SUM=`uniform sampler2D a0,a1,a2,discs;uniform float n,unit,focusZ,glare;uniform vec3 d;uniform vec4 vig;uniform sampler2D wide;layout(location=0)out vec4 o;layout(location=1)out vec4 oz;layout(location=2)out vec4 os;
vec3 Rd(float r,vec3 iD,vec3 iD3){return(exp(-r*iD)+exp(-r*iD3))*iD;}
void main(){ivec2 q=ivec2(gl_FragCoord.xy),top=textureSize(a0,0)-1;vec4 A=texelFetch(a0,q,0)/n,B=texelFetch(a1,q,0)/n,G=texelFetch(a2,q,0)/n;vec3 c=A.rgb;float z=G.a,sclera=0.;
 /* where thin hairs cross each other out of focus a lone pixel may have let too much through, or too little: no pixel stands out from all its neighbours but one */
 if(B.a<.5&&A.a>.999&&abs(z-focusZ)>.18){float l=dot(c,vec3(.3,.5,.2)),m1=0.,m2=0.,n1=1e9,n2=1e9;for(int k=0;k<9;k++){if(k==4)continue;float v=dot(texelFetch(a0,clamp(q+ivec2(k%3-1,k/3-1),ivec2(0),top),0).rgb,vec3(.3,.5,.2))/n;if(v>m1){m2=m1;m1=v;}else m2=max(m2,v);if(v<n1){n2=n1;n1=v;}else n2=min(n2,v);}c*=clamp(l,n2,m2)/max(l,1e-6);}
 /* One sample past a dense lock sees the full light of the
    wall. At low counts pool the few misses in a three-pixel
    square. Stop at skin and the open gaps between locks. */
 if(n>=3.&&n<48.&&B.a<.001&&A.a>.48&&A.a<.999){
  vec3 avg=c;float hits=0.,miss=1.-A.a;
  for(int j=0;j<9;j++){
   if(j==4)continue;
   ivec2 at=clamp(q+ivec2(j%3-1,j/3-1),ivec2(0),top);
   vec4 t=texelFetch(a0,at,0)/n;
   miss+=1.-min(t.a,1.);
   if(t.a>.999)hits+=1.;
   avg+=texelFetch(a1,at,0).a<.001?t.rgb:c;
  }
  avg/=9.;
  float share=smoothstep(1.,5.,hits)*(1.-smoothstep(.85,2.,miss));
  share*=1.-smoothstep(12.,48.,n);
  c=mix(c,avg,share*smoothstep(.02,.12,n*dot(c-avg,vec3(.3,.5,.2))));
 }
 if(B.a>.002){
  /* The lens counts the passes on the sitter too, leaving the excess
     in A.a for light through the fine rim of a mouth or nostril. */
  float count=texelFetch(discs,q,0).y/n,opening=clamp(A.a-count,0.,2.),bank=max(0.,opening-1.);sclera=max(0.,count-A.a);A.a=count;
  vec3 al=G.rgb/B.a,e=B.rgb/B.a;float rm=d.r*3.2+.056*bank,spin=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),k=unit*focusZ/max(1.,z);vec3 s=vec3(0),w=vec3(0);
  if(rm*k>.6){vec3 iD=1./d,iD3=iD*(1./3.);const int N=72;for(int i=0;i<N;i++){float t=(float(i)+.5)/float(N),r=rm*t*t,a=float(i)*2.399963+spin;/* closer together in the middle: r as the square of t, so each stands for a ring of 2 r dr */vec2 p=vec2(cos(a),sin(a))*r*k;ivec2 g=clamp(q+ivec2(floor(p+.5)),ivec2(0),top);vec4 b=texelFetch(a1,g,0)/n;if(b.a<.02)continue;float dz=(texelFetch(a2,g,0).a/n-z);/* another depth: not the same skin */if(b.a<.98||B.a<.98)dz*=.3;/* Across a thin curled edge light crosses the tissue between
    the two sides, a shorter path than around the bend. */
   float rim=min(1.,opening)*(1.-smoothstep(.105,.18,abs(dz)));
   vec3 f=Rd(sqrt(r*r+dz*dz),iD,iD3)*t;
   if(rim>.0){
    /* The facing bank returns light even across a fold wider
       than the scattering length. Weight falls by half over
       3.8 mm, starting at the strength of the red lobe at 1 mm. */
    vec3 fold=Rd(r*.45,iD,iD3);
    fold=mix(fold,vec3(106.)/(1.+r*r*700.),bank);
    f=mix(f,fold*t,(.86+.12*bank)*rim);
   }
   /* Rd is already times r: 2 pi r dr of it is the share */s+=b.rgb*f;w+=f*b.a;}
   e=mix(e,s/max(w,vec3(1e-6)),step(1e-6,w));}
  c+=e*al*B.a;}

 vec2 p=(gl_FragCoord.xy/vec2(top+1)*2.-1.)*vig.xy;float r2=dot(p,p),ca=1./(1.+r2);c*=mix(1.,ca*ca,vig.z)*(1.-vig.w*r2*r2/(dot(vig.xy,vig.xy)*dot(vig.xy,vig.xy)));
 o=vec4(max(c,0.),A.a);oz=vec4(z);os=vec4(max(0.,B.a-sclera));}`
/* Each look through the lens covers one cell in the blur disc. Fill the gaps between looks with a bell about half a cell wide. Along an outline the amount of hair in neighbouring pixels can be very different
   by chance alone. Filter the light and that amount together. A sharp neighbour lends nothing, even to a blurred place beside it. */
const FS_MELT=`uniform sampler2D t,discs,z;uniform float scale,D,n,sensor;uniform vec2 axis;out vec4 o;
float widthAt(ivec2 q){vec2 b=texelFetch(discs,q,0).rg;if(b.y>.5){
 /* At low counts the edge of even a sharp hair may be a dotted line. Share a fraction of a pixel across it, less as more looks fill the gaps. */
 float edge=b.y<n-.5?min(.76,2.4*inversesqrt(n)):0.;return clamp(scale*b.x/b.y,edge,5.);}
 float d=texelFetch(z,q,0).r;return min(5.,scale*abs(d-D)/max(d,.1));}
void main(){ivec2 q=ivec2(gl_FragCoord.xy),top=textureSize(t,0)-1;vec4 sum=texelFetch(t,q,0);float w=1.,r=widthAt(q);
 /* Even in focus, the sensor sees a soft transition from the sitter
    to the wall. Share light across that edge in linear light. */
 ivec2 step_=ivec2(axis);
 float edge=max(abs(sum.a-texelFetch(t,min(top,q+step_),0).a),abs(sum.a-texelFetch(t,max(ivec2(0),q-step_),0).a));
 // Behind the focus plane, the outline of one surface in
 // front of another falls across the same lens footprint as
 // an outline against the wall. Neither changes opacity here.
 float footprint=edge>.01?sensor:0.;
 if(r<sensor&&sum.a>.99){
  float d=texelFetch(z,q,0).r;
  float u=texelFetch(z,min(top,q+step_),0).r;
  float v=texelFetch(z,max(ivec2(0),q-step_),0).r;
  float split=smoothstep(.04,.16,abs(u-v));
  footprint=max(footprint,sensor*split*smoothstep(.14,.46,d-D));
 }
 r=max(r,footprint);
 if(r>.28){int m=int(min(12.,ceil(2.5*r)));for(int j=1;j<=m;j++)for(int k=-1;k<=1;k+=2){
  ivec2 g=clamp(q+ivec2(axis)*(j*k),ivec2(0),top);float u=max(min(r,widthAt(g)),footprint),a=exp(-.5*float(j*j)/max(.001,u*u));
  sum+=texelFetch(t,g,0)*a;w+=a;}}
 o=sum/w;}`
const FS_GLARE=`uniform sampler2D t,w1,w2;uniform float k;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/vec2(textureSize(t,0));vec4 v=texelFetch(t,ivec2(gl_FragCoord.xy),0);o=vec4(mix(v.rgb,.55*texture(w1,u).rgb+.45*texture(w2,u).rgb,k),v.a);}`
const FS_SMALL=`uniform sampler2D t;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/OUT;o=vec4(0);vec2 s=1./vec2(textureSize(t,0));for(int y=0;y<4;y++)for(int x=0;x<4;x++)o+=min(texture(t,u+(vec2(x,y)-1.5)*2.*s),vec4(24.));o/=16.;}`
// ---------------------------------------------------------------- taking the picture
const USUAL={focal:85,f:1.8,sensor:36,focus:'eyes',light:'window',back:'wall',side:-1,passes:64,ev:0,from:[0,0],roll:0,vignette:.6,glare:.012}
/* How long the hairs of a set are, dm. */
const reach=s=>{const P=s.P,K=s.K,n=P.length/4/K,st=Math.max(1,Math.floor(n/60));let a=0,m=0;for(let i=0;i<n;i+=st){for(let k=1;k<K;k++){const o=(i*K+k)*4;a+=Math.hypot(P[o]-P[o-4],P[o+1]-P[o-3],P[o+2]-P[o-2])}m++}return m?a/m:0}
/* Where the eyes of the posed sitter are. */
const eyesOf=PH.eyesOf=b=>{const E=b.ctx.face?.eyes?.map(o=>o.e.c)||b.ctx.fig.eyes.map(e=>e.c);return{both:E,mid:mul(add(E[0],E[1]),.5)}}
/* What a coat covers has been taken away (cloth-under.js), for eyes that stand before him. A lens that stands at one side looks in past the edge of an open coat: down the middle of the front the lower cloth is put back. */
const under=(b,m)=>{if(!m.whole||m.whole.length===m.idx.length)return m;const{trunk_:T,wide}=trunkOf(b),I=m.whole,p=m.p,mid=wide[0]*.62,on=v=>{const x=p[v*3]-T[12],z=p[v*3+2]-T[14];return Math.abs(x*T[0]+z*T[2])<mid&&x*T[8]+z*T[10]>.3},had=new Set(),out=new Uint32Array(I.length);let n=0;for(let i=0;i<m.idx.length;i+=3)had.add(m.idx[i]*4194304+m.idx[i+1]);for(let i=0;i<I.length;i+=3)if(had.has(I[i]*4194304+I[i+1])||on(I[i])&&on(I[i+1])&&on(I[i+2])){out[n++]=I[i];out[n++]=I[i+1];out[n++]=I[i+2]}if(n<=m.idx.length)return m;/* where nothing was left the cloth has lost its normals too */const N=m.n?m.n.slice():new Float32Array(p.length),all=SI.meshNormals({...m,idx:I});for(let i=0;i<N.length;i+=3)if(!(N[i]*N[i]+N[i+1]*N[i+1]+N[i+2]*N[i+2]>.2))for(let k=0;k<3;k++)N[i+k]=all[i+k];return{...m,n:N,idx:out.slice(0,n)}}
/* What is worn under something else lies still while the folds move what is over it: so the lower cloth never comes through the upper one. Which of the first 128 meshes those are, which are small things sewn on, and which are veils: one bit each. */
const layers=(b,L)=>{const o=L.some(m=>/^outer_/.test(m.of||'')&&m.p.length>2400),c=o||L.some(m=>/^chest_/.test(m.of||'')&&m.p.length>2400),bits=f=>{const B=new Uint32Array(4);L.forEach((m,i)=>{if(i<128&&f(m,i))B[i>>5]|=1<<(i&31)});return B},y=b.ctx.fig.joints.neck[1],S=b.ctx.scale||1,tie=L.some(m=>/^neck_/.test(m.of||''))/* the buttons of a shirt stay under it */
 /* Fitted cloth, sewn chambers and a cloth that is laid round the body already have their folds in the mesh. Keep the extra loose drape off both the body and its trim: what a sleeve pulls from the armpit would stand out of a laid cloth in thorns, for under a bare arm one sees where all those folds begin. */
 return{tailored_:bits(m=>/^(outer_(puffer|draped)|chest_top)$/.test(m.of||'')||m.of==='chest_tunic'&&b.ctx.spec.wear?.[m.nth]?.collar==='turned'),inner_:bits((m,i)=>o&&/^chest_/.test(m.of||'')||c&&(i===1||i===2)&&!m.of/* the shift, and the bodice over it of whoever is seen whole */),laid_:bits(m=>!(o&&m.lies==='skin')&&(tie?/^outer_/:/^(outer|chest)_/).test(m.of||'')&&m.p.length<=2400),veil_:bits(veil),neck_:[y+.15*S,y-.45*S]}}
const veil=m=>m.onHead&&/^(wool|linen|silk|velvet)$/.test(m.mat?.kind)&&m.p.length>=900
/* A veil that falls over the shoulders lies on the clothes, not in them, where no light would reach it: down there it stands off by a centimetre. */
const lifted=(b,m)=>{if(!veil(m))return m;const O=b.ctx.fig.joints.neck,p=m.p,S=b.ctx.scale||1;let q=null;for(let i=0;i<p.length;i+=3){const k=.125*S*smooth(O[1]+.15*S,O[1]-.6*S,p[i+1]);if(k<=0)continue;q||=p.slice();const x=p[i]-O[0],z=p[i+2]-O[2]+.1*S,l=Math.hypot(x,z)||1;q[i]+=x/l*k;q[i+1]+=k*.6;q[i+2]+=z/l*k}return q?{...m,p:q}:m}
/* The skin of hair colour that lies on the head under the hair ends in the steps of the triangles of the head. A lens sees that edge where the hair is combed away from it: it thins out over the last two centimetres. */
const thinned=m=>{
 if(m.of==='extra_glasses'&&m.mat?.kind==='metal'){
  // Keep the wider stroke in the artists' study. For the camera take
  // a quarter off the diameter of the wire, down to about 1.1 mm.
  const mat={...m.mat,rough:.46,depth:0}
  if(!mat.spectacleWire)return{...m,mat}
  const p=m.p.slice(),stride=m.cols*3
  for(let i=0;i<p.length;i+=stride)for(let k=0;k<3;k++){
   const centre=.5*(p[i+k]+p[i+k+(stride-3)/2])
   for(let j=k;j<stride;j+=3)p[i+j]=mix(p[i+j],centre,.25)
  }
  return{...m,mat,p}
 }
 const I=m.mat?.inside;if(!I?.length||m.mat.kind!=='hair')return m;const c=m.c?m.c.slice():new Float32Array(m.p.length).fill(1);for(let i=0;i<I.length;i++){const k=1-smooth(.035,.30,I[i]);c[i*3]=c[i*3+1]=c[i*3+2]=1-2*k}return{...m,c}}
/* He looks at the lens, both eyes at the same point: from near they turn towards each other. The studio had him look at a painter 24 dm away; the balls are turned by the difference. */
const looking=(b,C,shot,lenses/* the live view has no pass for glass: there the lenses stay meshes */)=>{const E=b.ctx.face?.eyes,coat=b.meshes.some(m=>/^outer_/.test(m.of||'')),shown=b.meshes.filter(m=>(lenses||!m.mat?.paintedLens)&&!(m.mat?.kind==='skin'&&m.mat.sheer&&m.mat.shadow===false)/* the shadow of spectacles, painted on the brow for the studio: here they cast their own */).map(m=>lifted(b,thinned(coat?under(b,m):m))).map(m=>m.mat?.paintedLens&&m.mat.shine&&m.mat.sheer<.76?{...m,mat:{...m.mat,sheer:Math.exp(-2.9*(.75-m.mat.sheer)/.55)/* as much light as the glass of the photograph lets through */}}:m);if(!E||b.ctx.hidden)return shown;const cam=b.ctx.camera,g=shot.look||[0,0],to=add(add(C.pos,C.R,g[0]),C.U,g[1]);return shown.map(m=>{if(m.mat?.kind!=='eye'||!m.mat.eye||m.mat.eye.look.made)return m;const e=m.mat.eye,c=e.c,was=unit(sub([cam.at[0],cam.at[1]+b.ctx.fig.height*.05,cam.dist||24],c)),now=unit(sub(to,c)),d=sub(now,was),big=len(d);if(big<.002)return m;const gaze=unit(add(e.gaze,d,Math.min(1,.42/big))),ax=cross(e.gaze,gaze),s=len(ax);if(s<1e-4)return m;const k=mul(ax,1/s),co=dot(e.gaze,gaze),turn=v=>add(add(mul(v,co),cross(k,v),s),k,dot(k,v)*(1-co)),n=m.p.length/3,p=new Float32Array(n*3),nn=new Float32Array(n*3),col=new Float32Array(m.c),H=b.ctx.fig.head
  for(let i=0;i<n;i++){const v=turn([m.p[i*3]-c[0],m.p[i*3+1]-c[1],m.p[i*3+2]-c[2]]),w=turn([m.n[i*3],m.n[i*3+1],m.n[i*3+2]]);const dy=(dot(v,H.up)-dot([m.p[i*3]-c[0],m.p[i*3+1]-c[1],m.p[i*3+2]-c[2]],H.up))/e.r;for(let j=0;j<3;j++){p[i*3+j]=c[j]+v[j];nn[i*3+j]=w[j]}col[i*3]-=dy;col[i*3+1]+=dy}
  return{...m,p,n:nn,c:col,mat:{...m.mat,gaze,eye:{...e,gaze,up:turn(e.up)}}}})}
/* The picture of the shadows of one lamp: a matrix, how far it reaches, and whether it stands near (then its rays spread). */
const cast=(l,mid,R)=>{const up=Math.abs(l.d[1])>.95?[0,0,1]:[0,1,0];if(l.near&&l.far<26){const d=len(sub(l.p,mid)),f=unit(sub(mid,l.p)),n=Math.max(.6,d-R*1.5),e=d+R*2.4,t=Math.min(3.2,R/Math.sqrt(Math.max(.05,d*d-R*R*.5))),V=look(l.p,f,up),O=new Float32Array([1/t,0,0,0,0,1/t,0,0,0,0,-(e+n)/(e-n),-1,0,0,-2*e*n/(e-n),0]);return{m:matmul(O,V),n,e,near:1}}
 const V=look(add(mid,l.d,12),mul(l.d,-1),up),O=new Float32Array([1/R,0,0,0,0,1/R,0,0,0,0,-2/20,0,0,0,-(22+2)/20,1]);return{m:matmul(O,V),n:2,e:22,near:0}}
/* A lens sees the relief of the skin as it is; the studio, which paints from it, has it gentler. */
const lensed=d=>{const box=new Float32Array(d.box);box[4]*=1.9;box[5]*=1.7;return{...d,box}}
/* A light that hides the face (shroud, silhouette): he stands against it, a lamp behind him at either side and nothing in front. The shade is not a skin colour: head and neck are the same for everybody, without eyes, brows and shine, nothing of the person is measured for the exposure, and hands and body keep their own skin.
   PH.withheld(spec) -> null, or {light(side), spec: what the camera is told, sitter(b): what it sees} */
const SHADE='#80604f',DIM=.2
PH.withheld=spec=>{if(!SI.lightOf(spec).hide)return null;const s={...spec,skin:{...spec.skin,col:SHADE,freckles:0,ruddy:.4}},base=linear(SHADE)
 const sitter=b=>({...b,ctx:Object.assign(Object.create(b.ctx),{spec:s,traits:{...b.ctx.traits,freckles:0,spots:0}}),strands:(b.strands||[]).filter(q=>q.id!==4&&q.id!==5),meshes:b.meshes.map(m=>{const k=m.mat?.kind,eye=k==='eye';if(!eye&&k!=='skin'||m.mat.sheer)return m;const R=m.rest||m.p,n=m.p.length/3,c=new Float32Array(n*3);for(let i=0;i<n;i++){const o=i*3,up=eye?1:smooth(4.2,5.2,R[o+1])*(1-smooth(1.7,2.1,Math.abs(R[o])));for(let j=0;j<3;j++)c[o+j]=mix((m.c?m.c[o+j]:1)*(eye?1:m.mat.col[j]/base[j]),DIM,up)}return{...m,c,mat:eye?{kind:'skin',col:base,shine:.04,rough:.9,id:1}:{...m.mat,col:base,shine:.12}}})})
 return{spec:s,sitter,light:(side=1)=>({em:[{at:[-8*side,8,-14],size:[6,8],kind:'rect',K:5600,amount:.8},{at:[9*side,10,-15],size:[4,8],kind:'rect',K:5600,amount:.35}],dome:{up:[1,1,1],side:[.85,.85,.85],down:[.5,.48,.45],amount:.018,from:[0,.4,-1],lean:.8},key:0})}}
/* The camera has three parts, so that a live view (live-camera.js) can keep each as long as it stays the same:
     stood   where the lens and the lamps stand; only arithmetic. turn {yaw, pitch, about}: he sits on a stool and is turned, the camera, the lamps and the wall stay where they are in the room. All places are said as he sees them.
     seat    he himself as this lens sees him (his eyes meet it), brought onto the card
     camera  the sheets and the passes: glimpse() once, then pass(i, n, lamps, to) as often as one likes, then develop(sum, n) */
const SHEETS=PH.sheets=['rgba32f','rgba16f','rgba16f','rgba16f','rgba32f','rgba32f']
const still=(b,shot,w,h)=>(shot.tall||b.camera.tall)/PH.lens({...shot,dist:1},w/(shot.window?.[2]||1),h/(shot.window?.[3]||1)).tall(1)
PH.stood=(b,spec,given,w,h,turn)=>{const shot={...USUAL,...given};shot.dist??=still(b,shot,w,h);const ctx=b.ctx,light=PH.lightOf(shot.light,shot.side)
 const eyes=eyesOf(b),win=shot.window||[0,0,1,1],fw=w/win[2],fh=h/win[3]/* the whole sheet, of which this may be a part */
 // where he sits on the sheet: air over the hair, the eyes no lower than the middle
 const L0=PH.lens({...shot,focus:undefined},fw,fh),t0=L0.tall(shot.dist),top=(ctx.topY-eyes.mid[1])/t0*1.03,at=shot.at||[.5-clamp((ctx.fig.crown[0]-eyes.mid[0])/t0*fh/fw*.3,-.05,.05),clamp(Math.max(.36,top+.075),.2,.56)]
 const C=PH.stand(shot,eyes.mid,fw,fh,at),R0=PH.rig(light,C,eyes.mid,shot.ev),T=turn&&(turn.yaw||turn.pitch)?turned(turn):null;if(T)T.camera(C);const near=Math.min(...eyes.both.map(c=>dot(sub(c,C.pos),C.F)))-.14,focus=typeof shot.focus==='number'?shot.focus:near,L=PH.lens({...shot,focus},fw,fh)
 const back=PH.backOf?PH.backOf(shot.back,shot):{wall:{}},wallOf=back.wall,free=!!spec.stance/* all of a person, not the bust of one */,mid=free?add(C.pos,C.F,focus+.4):[eyes.mid[0]*.6,eyes.mid[1]-Math.min(1.6,L.tall(focus)*win[3]*.24),eyes.mid[2]-.75]
 // what of him stands in the picture decides how large the shadow pictures are
 const seenR=Math.min(free?13:4.6,Math.max(2.4,.62*L.tall(focus)*Math.max(1,w/h)))
 const near_=Math.max(.6,shot.dist-6),far_=shot.dist+16,k1=L.tall(1)/2/* half the frame at one dm */
 const half=[k1*fw/fh,k1],box=[(win[0]*2-1),(win[0]+win[2])*2-1,1-(win[1]+win[3])*2,1-win[1]*2]/* left right bottom top of the window, -1..1 of the frame */
 let nw=wallOf?wallOf.n?unit(wallOf.n):[Math.sin((wallOf.turn||0)*Math.PI/180),0,Math.cos((wallOf.turn||0)*Math.PI/180)]:[0,0,1];let wd=wallOf?dot(sub(eyes.mid,mul(nw,wallOf.dist??9)),nw):0;const paint=wallOf?[...linear(wallOf.col||'#d8d2c6'),{paint:1,paper:2,plaster:3,brick:4}[wallOf.kind||'paint']||1]:[0,0,0,0]
 /* the lamps are told as they stand in the room, and brought before him one by one */const lamps=(i,n,most)=>{const l=PH.lamps(R0,eyes.mid,i,n,most);return T?l.map(T.lamp):l};if(T){const n=T.back(nw);wd+=dot(T.about,n)-dot(T.about,nw);nw=n}
 let ground=null;if(free&&b.sole!=null&&PH.floorOf){const o=PH.floorOf(back),n=T?T.back([0,1,0]):[0,1,0],Y=unit(sub(C.F,mul(n,dot(C.F,n))));ground={...o,n,w:dot(n,T?T.lie([0,b.sole,0]):[0,b.sole,0]),X:SI.cross(Y,n),Y,tall:eyes.mid[1]-b.sole,foot:sub(eyes.mid,mul(n,eyes.mid[1]-b.sole))}}
 const emT=new Float32Array(MOST*20);(T?R0.em.map(T.thing):R0.em).filter(e=>!e.unseen).slice(0,MOST).forEach((e,j)=>{emT.set([...e.p,{rect:0,round:1,ring:2}[e.kind]||0,...mul(e.u,e.a),e.hole??.8,...mul(e.w,e.b),e.soft||0,...e.glow,e.glint||0,...(e.bars||[1,1]),e.haze||0,0],j*20)});emT[18]=Math.max(0,...R0.em.filter(e=>!e.unseen).map(e=>e.haze||0))/* the veil over the eye comes from all lamps together: the shader reads it here */
 return{ground,b,spec,ctx,shot,w,h,light,eyes,win,fw,fh,at,C,near,focus,L,R0,back,wallOf,free,mid,seenR,near_,far_,half,box,nw,wd,paint,emT,lamps,key:T?T.back(R0.key||[0,.6,.6]):R0.key||[0,.6,.6],from:T?T.back(R0.dome.from):R0.dome.from,k0:fh/L.tall(1),turn:T}}
/* What stands in the room, as he sees it who has been turned by yaw and pitch about a point. */
const turned=({yaw=0,pitch=0,about=[0,0,0]})=>{const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch),back=p=>{const y=p[1]*cx+p[2]*sx,z=-p[1]*sx+p[2]*cx;return[p[0]*cy-z*sy,y,p[0]*sy+z*cy]},lie=p=>add(about,back(sub(p,about)))
 return{about,back,lie,camera:C=>{C.pos=lie(C.pos);for(const k of['F','R','U'])C[k]=back(C[k])},lamp:l=>({...l,d:back(l.d),...l.p?{p:lie(l.p)}:{}}),thing:e=>({...e,p:lie(e.p),u:back(e.u),w:back(e.w)})}}
// A thin upper lip can fold over the mouth opening. In a section
// through the finished head, find the nearest pair of points on the
// two turned-in edges. Return their distances along the rest mouth
// only where they actually touch, fading away from the contact.
const lipMeeting=ctx=>{
 const offsets=new Float32Array(26),at=ctx.face?.at,H=ctx.fig?.head
 if(!at||!H||(SI.mouthOpen?.(ctx.spec)||0)>.12)return offsets
 for(let j=0;j<13;j++){
  const x=(j-6)*.031
  const side=e=>{
   const row=[]
   for(let i=0;i<9;i++){
    const d=.009+.0035*i,p=at(x,6.608+e*d)?.at
    if(p)row.push([d,dot(p,H.up),dot(p,H.front)])
   }
   return row
  }
  const upper=side(1),lower=side(-1)
  let min=.011*.011,up=0,lo=0
  for(const a of upper)for(const b of lower){
   const dist=(a[1]-b[1])**2+(a[2]-b[2])**2
   if(dist<min){min=dist;up=a[0];lo=b[0]}
  }
  const contact=smooth(.011,.004,Math.sqrt(min))*smooth(.011,.019,Math.min(up,lo))
  offsets[j*2]=up*contact;offsets[j*2+1]=lo*contact
 }
 return offsets
}
PH.seat=(S,V,opened=()=>{},lenses)=>{const{gpu}=S,{b,spec,ctx,C,shot}=V
 const meshes=looking(b,C,shot,lenses),inside=layers(b,meshes),strands=(b.strands||[]).concat(SI.dermis.hair(b),SI.dermis.faceDown(b)),derm=lensed(SI.dermis.of(ctx,{},b));opened();gpu.really(()=>S.set(meshes,strands));SI.shade.skinReady(gpu,derm)
 const folded=spec.folds===0?[]:SI.folds.of(b),folds=folded.length?SI.folds.parts.rows(folded,gpu):null
 const trunk=trunkOf(b),scalp=linear(spec.skin?.col||'#d8a98e'),age=ctx.age??35,close=[mix(.25,1.9,smooth(18,72,age))*(1+.35*(ctx.traits?.wind??.2)),mix(1,.75,derm.dark)*(.58+.62*(spec.skin?.ruddy??.4)),(1-derm.dark)*(.25+.9*(ctx.traits?.freckles??spec.skin?.freckles??0)),((ctx.seed??spec.seed??1)>>>0)%997]
 /* the studio paints brows lighter than they are, for a painter has them soft; fair and grey ones are as light as it says */const brow_=(()=>{const h=spec.brows?.col||spec.hair?.col,g=clamp(spec.brows?.grey??0)*.8,c=h?SI.linear(h):[.03,.02,.015],l=.2126*c[0]+.7152*c[1]+.0722*c[2];return mix(.50,.95,Math.max(g,smooth(.04,.26,l)))})()
 return{b,spec,ctx,meshes,inside,strands,derm,folded,folds,trunk,scalp,close,brow_,away:()=>{if(folds)gpu.free(folds)}}}
PH.camera=(S,V,he,{ss,lots,sheer=1,sheets,seen:seen_,seenAt,wide=0,thrown:last}={})=>{const{gl,gpu}=S,{b,spec,ctx,shot,w,h,eyes,win,fw,fh,C,focus,L,R0,back,wallOf,mid,seenR,near_,far_,half,box,nw,wd,paint,emT,k0,key,from,ground}=V,{meshes,inside,strands,derm,folded,folds,trunk,scalp,close,brow_}=he,step=8;let thrown=last||null
 const G=sheets?.G||(folds?['rgba32f','rgba16f','rgba16f','rgba16f',null,'rgba16f']:['rgba32f','rgba16f','rgba16f','rgba16f']).map(f=>f?S.take(w,h,f):null),deep=sheets?.deep||S.take(w,h,'d24'),fl=gl.getExtension('EXT_float_blend')?'rgba32f':'rgba16f',sums=()=>[fl,fl,fl,'rg16f'].map(f=>S.take(w,h,f))
 const raw_=sheets||SI.thrift?null:['rgba16f','rgba16f','rgba16f','rgba32f'].map(f=>S.take(w,h,f))/* where the skin lies: FS_SKIN_RAW */
 const behind=seen_!==undefined?seen_:wallOf?null:PH.behind?.(back,{C,L,w,h,win,fw,fh,rig:R0,shot,eyes:eyes.mid,S,ground})||null
 const own=S.own,shader=(name,v,f)=>own['photo '+name]??=gpu.program(v,f)
 // The same skin sheets as in the live view. Put them on after
 // complexion and relief, before the lamps, lens and film. Maps
 // and bump occupy units 0–1, the designs 2–4 and the skin 5–8.
 const painted=(name,src,late)=>spec.body_art?.length&&SI.skinArt?.alive(S,b,(n,code)=>
   own['photo '+name+'Art'+n]??=gpu.program(late?gpu.WHOLE:VS_BODY,swap(src,
    ['void main(){',code(n)+'void main(){'],
    ['/*skin design*/',`if(dk[0].y>.5){
     float cover=design(R,${late?'Rx_,-Ry_':'dFdx(R),-dFdy(R)'},dx,dy,a,sh,rr,n);
     // The lip and the waterline stay moist over a coat.
     // The code for light off the clavicle starts at -6.
     if(T.x>-4.)T.x*=1.-cover*(T.x<0.?.56:1.);
     pit_*=1.-cover;
    }`])))
 if(own.fine){gpu.free(own.fine,own.depth,own.sum);own.fine=own.depth=own.sum=null;own.size=''}
 const clav=SI.flesh.seen({spec,age:ctx.age??35,fem:+!!ctx.female,weight:spec.body?.weight,muscle:spec.body?.muscle})
 const lipMeet=lipMeeting(ctx)
 const earDetails=SI.ears?.marks?.(ctx)
 const noseOil=['noseRootShine','noseTipShine','noseWingShine','noseGrain'].map(k=>clamp(+spec.skin?.[k]||0,-1,1))
 const oils=['foreheadShine','cheekShine','noseShine','chinShine'].map(k=>spec.skin?.[k]==null?-2:clamp(spec.skin[k],-1,1))
 const veil=spec.makeup?.concealer,tint=spec.lips,conceal=[...(veil?.col?linear(veil.col):scalp.map(c=>Math.min(1,c*1.35))),clamp(veil?.amount??(veil?.col ? .55 : 0))]
 const line=spec.makeup?.liner,liner=[...linear(line?.col||'#211821'),clamp(line?.wrap??0)*clamp(line?.amount??1)],lid=spec.makeup?.lids
 const powder=spec.makeup?.lower,lower=[...linear(powder?.col||'#362631'),clamp(powder?.amount??(powder?.col ? .55 : 0))]
 const socketSkin=['l','r'].flatMap(s=>['brow_shade','corner_shine'].map((k,i)=>clamp(+(spec.eyes?.[s]?.[k]??spec.eyes?.[k]??(i?.55:.28)))))
 const lidLines=['l','r'].map(s=>clamp(+(spec.eyes?.[s]?.lid_lines_mm??spec.eyes?.lid_lines_mm??(.078+.095*(ctx.traits?.late??0))),0,.25)*smooth(2,17,ctx.age??spec.age??30))
 const pleat=[0,1].map(k=>ctx.face?.eyes?.[k]?.pleat??0)
 const lidRoll=[0,1].flatMap(k=>ctx.face?.eyes?.[k]?.roll??[0,.044])
 const pads=['l','r'].flatMap(side=>{const e=spec.eyes,m=e?.[side];return [clamp((m?.pad_mm??e?.pad_mm??0)/5),.01*clamp(m?.pad_down_mm??e?.pad_down_mm??0,-4,12)]})
 const creases=[0,1].flatMap(k=>[SI.foldHigh?.(ctx.traits?.creaseHigh?.[k]??0)??1,clamp(ctx.traits?.crease?.[k]??0)*(1-clamp(+(ctx.face?.eyes?.[k]?.of?.('shut',0)??0)))])
 // how fine the hairs are drawn: as fine as they are where the picture can show it (.075 mm), else no finer than a quarter of a pixel
 const fineHair=clamp(L.mm*.28,.075,.26)/200*sheer/* half, dm */
 const lot=lots||Math.min(LOT,shot.lamps||8),first=16,size=ss||(R0.em.some(e=>e.full/(e.d*e.d)<.01)?2048:1536)
 const clean=(to,W=w,H=h)=>{S.frame(to);gl.viewport(0,0,W,H);gl.disable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
 const pass=(i,n,lamps,to,pin,opt)=>{const W=w,H=h,a=pin?[0,0]:PH.iris(i,n),j=pin?[0,0]:PH.dot(i),eye=add(add(C.pos,C.R,a[0]*L.half),C.U,a[1]*L.half),D=focus
  /* the plane in focus stays where it is while the lens is looked through at another point */
  const ox=j[0]*2/fw,oy=j[1]*2/fh,l=((box[0]+ox)*half[0]*D-a[0]*L.half)/D*near_,r=((box[1]+ox)*half[0]*D-a[0]*L.half)/D*near_,bo=((box[2]+oy)*half[1]*D-a[1]*L.half)/D*near_,t=((box[3]+oy)*half[1]*D-a[1]*L.half)/D*near_
  /* row 0 is the top: the picture is turned over */
  const O=new Float32Array([2*near_/(r-l),0,0,0,0,-2*near_/(t-bo),0,0,(r+l)/(r-l),-(t+bo)/(t-bo),-(far_+near_)/(far_-near_),-1,0,0,-2*far_*near_/(far_-near_),0]),X=C.R,Y=C.U,Z=mul(C.F,-1),V=new Float32Array([X[0],Y[0],Z[0],0,X[1],Y[1],Z[1],0,X[2],Y[2],Z[2],0,-dot(X,eye),-dot(Y,eye),-dot(Z,eye),1]),M=matmul(O,V)
  gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.clearColor(0,0,0,0);gl.viewport(0,0,W,H)
  const isCut=th=>th.rank===1||th.q.sheer||th.maps[0]?.open||th.maps[0]?.long||(th.q.kind==='hair'&&!th.maps[0]),fig=ctx.fig
  const setVert=b=>{gl.useProgram(b.p);gl.uniform1f(b.u.worn,shot.worn??1);for(const k of['inner_','laid_','veil_','tailored_'])gl.uniform4ui(b.u[k],...inside[k]);gl.uniform2f(b.u.neck_,...inside.neck_);gl.uniformMatrix4fv(b.u.trunk_,false,trunk.trunk_);gl.uniform3fv(b.u.clothArm_,trunk.arm);gl.uniform2f(b.u.wide_,...trunk.wide)}
  const tileBias=sheets||pin?0:-Math.min(2,.5*Math.log2(Math.max(1,n)))
  const earFlush=side=>clamp(spec.ears?.[side]?.flush??spec.ears?.flush??0,-1,1)
  const opening=side=>clamp(spec.ears?.[side]?.opening??spec.ears?.opening??1,0,2)
  const beardOf=ctx.spec.beard,stubble=clamp(ctx.spec.skin?.stubble??0)
  const clipped=['now-short-regions','short','stubble'].includes(beardOf?.style)?beardOf:null
  const moustache=beardOf?.style?.includes('moustache')
  const days=SI.mayShave(ctx.spec)&&(!beardOf||clipped||moustache)
  const roots=(key,amount)=>{
   if(!days)return 0
   if(!clipped){
    // Even when the tips are cut level the roots absorb warm light.
    // Keep an explicit clean shave and let grey beards lose pigment.
    if(moustache&&key==='lip')return .13
    if(ctx.spec.skin?.stubble===0)return 0
    return (.104+.31*stubble)*amount*(1-.79*clamp(ctx.spec.hair?.grey??0))*smooth(17,23,ctx.age??spec.age??30)
   }
   const length=clamp(clipped[key+'_mm']??clipped.mm??2.5,.2,8)
   const pigment=1-.8*clamp(clipped[key+'_grey']??clipped.grey??ctx.spec.hair?.grey??0)
   // The short shafts and their roots are drawn separately. Leave
   // skin between them. Only longer growth hides that skin in shade.
   // The visible length changes after shaving, the submerged
   // root remains. A long beard supplies its own deeper shadow.
   const cover=mix(.69,1,smooth(.52,3.8,length))*(clipped.style==='short'?.26:1)
   return cover*clamp((clipped[key]??amount)*Math.sqrt(clamp(clipped.density??1,.2,2)),0,1.35)*pigment*(.40+.38*smooth(.2,2.1,length)+.32*stubble)
  }
  const setSkin=b=>{setVert(b);
   gl.uniform4f(b.u.parting_,.005*(clipped?.chin_part_mm||0),.005*(clipped?.chin_width_mm||70),.01*(clipped?.lip_gap_mm||0),.005*(clipped?.lip_part_mm||0))
   gl.uniform4f(b.u.whiskers_,roots('lip',.9),roots('chin',1),roots('jaw',.85),roots('cheek',.6))
   gl.uniform4f(b.u.whiskerEdge_,roots('throat',.5),.22*clamp(clipped?.line??.3)-.01*clamp(clipped?.cheek_up_mm??0,-12,22),roots('soul',0),days?1:0)
   gl.uniform2fv(b.u.lipMeeting_,lipMeet)
   if(earDetails)gl.uniform4fv(b.u.earDetails_,earDetails);gl.uniform4f(b.u.earOpening_,opening('l'),opening('r'),earFlush('l'),earFlush('r'));gl.uniform1f(b.u.tileBias_,tileBias);gl.uniform2f(b.u.chest_,clamp(spec.skin?.chestTone??0,-1,1),clamp(spec.skin?.chestRed??0,-1,1));const mottle=clamp(spec.skin?.mottle??0,-1,1);gl.uniform1f(b.u.mottle_,.78+mottle*(mottle<0?.78:1.04));gl.uniform4f(b.u.close_,...close);
   const folds=ctx.throatFolds??[0,0,0],throat=spec.neck||{}
   gl.uniform4fv(b.u.muscles_,ctx.throatProfile||[0,0,0,0])
   const relief=throat.collar_relief||[]
   gl.uniform2f(b.u.collarLift_,clamp(+relief[0]||0,-.5,1),clamp(+relief[1]||0,-.5,1))
   const level=clamp(+(throat.fold_depth??.38),0,1.5)*smooth(14,20,ctx.age??35)*
     clamp(1+(spec.skin?.lines?.neck??0),0,1.4)*clamp(spec.skin?.wrinkles??1,0,1.5)
   gl.uniform4f(b.u.throatLines_,...folds,level)
   gl.uniform4f(b.u.throatFine_,ctx.throatSlope??0,clamp(+(throat.rim??.87),0,2),clamp(+throat.grain||0,-1,1),clamp(+throat.cool||0,-1,1))

   gl.uniform1f(b.u.complexionOil_,clamp(spec.skin?.shine??0,-1,1));
   gl.uniform3f(b.u.fineSkin_,clamp(spec.skin?.fineGrain??0,-1,1),clamp(spec.skin?.oilBreakup??0,-1,1),clamp(spec.skin?.throatGrain??0,-1,1));
   const planes=spec.skin?.forehead_mm,foreheadFolds=spec.skin?.forehead_folds_mm
   const frontal=Array.isArray(planes)||Array.isArray(foreheadFolds)
   gl.uniform1f(b.u.frontalOn_,frontal?1:0)
   if(frontal){
    const heights=new Float32Array(9),lines=new Float32Array(12)
    for(let i=0;i<9;i++)heights[i]=clamp(+planes?.[i]||0,-.8,.8)
    for(let i=0;i<3;i++){
     const a=foreheadFolds?.[i]
     if(Array.isArray(a))lines.set([clamp(+a[0]||0,25,55),clamp(+a[1]||0,-5,5),clamp(+a[2]||0,-3,3),clamp(+a[3]||0,0,.18)],4*i)
    }
    gl.uniform3fv(b.u.frontal_,heights)
    gl.uniform4fv(b.u.frontalFold_,lines)
   }
   gl.uniform3f(b.u.grain_,clamp(spec.skin?.cheekGrain??0,-1,1),clamp(spec.skin?.chinGrain??0,-1,1),clamp(spec.skin?.foreheadGrain??0,-1,1));gl.uniform4f(b.u.chin_,...(fig?.chin||[0,0,0]),fig?.height?2.2/fig.height:0);gl.uniform3fv(b.u.upJaw_,fig?.head?.up||[0,1,0]);gl.uniform3fv(b.u.frontJaw_,fig?.head?.front||[0,0,1]);gl.uniform3f(b.u.collar_,clav.collar,clav.salt,spec.skin?.collar??.25);gl.uniform1f(b.u.browOil_,spec.skin?.glabellaShine==null?-2:clamp(spec.skin.glabellaShine,-1,1));gl.uniform1f(b.u.lipContact_,clamp(tint?.contact??0,-1,1));gl.uniform1f(b.u.seamTone_,clamp(tint?.seamTone??0,-1,1));gl.uniform1f(b.u.cornerTone_,clamp(tint?.cornerTone??0,-1,1));gl.uniform4f(b.u.pads_,...pads);gl.uniform4f(b.u.lidRoll_,...lidRoll);gl.uniform2f(b.u.pleat_,...pleat);
   gl.uniform3f(b.u.lidLines_,...lidLines,clamp(spec.skin?.lidDetail??1,0,2));
   gl.uniform4f(b.u.socketSkin_,...socketSkin);gl.uniform4f(b.u.lipstick_,...(tint?.col?linear(tint.col):[0,0,0]),tint?.col&&!tint.small?clamp(tint.amount??.8):0)
   gl.uniform3f(b.u.lipFinish_,clamp(tint?.roughness??0),1+clamp(spec.skin?.lines?.lips??0,-1,1),tint?.bare&&!tint.col?1:0);gl.uniform4f(b.u.creases_,...creases);gl.uniform2f(b.u.endsLid_,clamp(powder?.start??0),clamp(powder?.extend_mm??0,0,12)/100);gl.uniform1f(b.u.waterline_,clamp(spec.eyes?.waterline??.55));gl.uniform1f(b.u.shimmer_,clamp(lid?.shimmer??0)*clamp(lid?.amount??1));gl.uniform4f(b.u.liner_,...liner);gl.uniform4f(b.u.oils_,...oils);gl.uniform4f(b.u.noseOil_,...noseOil);gl.uniform4f(b.u.noseShade_,clamp(+spec.skin?.wingShade||0,-1,1),clamp(+spec.skin?.nostrilShade||0,-1,1),spec.nose?.r?.aperture_mm??spec.nose?.aperture_mm??0,spec.nose?.l?.aperture_mm??spec.nose?.aperture_mm??0);gl.uniform1f(b.u.grownMan_,ctx.female||ctx.child?0:1);gl.uniform1f(b.u.underFold_,clamp((spec.jaw?.under_fold_mm??0)/6));gl.uniform1f(b.u.foldLip_,clamp((spec.jaw?.fold_mm??0)/6));gl.uniform4f(b.u.conceal_,...conceal);gl.uniform3f(b.u.lipTint_,clamp(tint?.upperTone??0,-1,1),clamp(tint?.lowerTone??0,-1,1),clamp(tint?.fade_mm??1.8,0,5)/100);gl.uniform1f(b.u.clipHair_,ctx.clippedHair?1:0);gl.uniform1f(b.u.scalpShine_,spec.skin?.scalpShine==null?-2:clamp(spec.skin.scalpShine,-1,1));gl.uniform1f(b.u.openMouth_,SI.mouthOpen?.(spec)||0);gl.uniform4f(b.u.lower_,...lower);gl.uniform1f(b.u.smudge_,clamp(powder?.width_mm??2.5,.5,10)/100);const gloss=spec.lips?.gloss??(spec.lips?.upperGloss!=null||spec.lips?.lowerGloss!=null ? .35 : -1);gl.uniform2f(b.u.lipGloss_,clamp(spec.lips?.upperGloss??gloss,-1,1),clamp(spec.lips?.lowerGloss??gloss,-1,1));gl.uniform3f(b.u.scalp_,...scalp)}
  const things=S.stage().things,late=raw_?things.filter(th=>!isCut(th)&&th.q.kind==='skin'&&!th.noR&&th.count>12e3).slice(0,6):[],soon=th=>!late.includes(th)
  if(late.length){const b=shader('skinRaw',VS_BODY,FS_SKIN_RAW),c=painted('skinLate',FS_SKIN_LATE,true)||shader('skinLate',gpu.WHOLE,FS_SKIN_LATE),out=[G[1],G[2],G[3],...(G[5]?[G[5]]:[])]
   S.frame([G[0],...raw_],deep);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);setVert(b);S.drawMeshes(b,M,eye,H,{derm},th=>!soon(th),(th,net)=>{gl.uniform1f(b.u.mine_,1+late.indexOf(th));net()})
   S.frame(out);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);setSkin(c);[G[0],...raw_].forEach((t,j)=>{S.bind(9+j,t.t);gl.bindSampler(9+j,raw());gl.uniform1i(c.u[['qP','qN','qC','qU','qR'][j]],9+j)})
   gl.uniform1f(c.u.pixel_,L.tall(1)/fh);gl.uniform3fv(c.u.across_,C.R);gl.uniform3fv(c.u.below_,mul(C.U,-1))
   S.drawMeshes(c,M,eye,H,{derm},th=>!soon(th),th=>{gl.uniform1f(c.u.mine_,1+late.indexOf(th));gl.drawArrays(gl.TRIANGLES,0,3)})
   for(let j=0;j<5;j++)gl.bindSampler(9+j,null);gl.enable(gl.DEPTH_TEST);S.frame(G,deep)}
  else{S.frame(G,deep);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}
  if(things.some(th=>!isCut(th)&&th.q.kind!=='skin'&&th.q.kind!=='eye')){const b=shader('bodyCloth',VS_BODY,FS_EYES_CLOTH);setVert(b);S.drawMeshes(b,M,eye,H,{derm},th=>!isCut(th)&&th.q.kind!=='skin'&&th.q.kind!=='eye')}
  if(things.some(th=>soon(th)&&!isCut(th)&&th.q.kind==='skin')){const b=painted('bodySkin',FS_EYES_SKIN)||shader('bodySkin',VS_BODY,FS_EYES_SKIN);setSkin(b);S.drawMeshes(b,M,eye,H,{derm},th=>soon(th)&&!isCut(th)&&th.q.kind==='skin')}
  if(things.some(th=>!isCut(th)&&th.q.kind==='eye')){const b=shader('bodySolid',VS_BODY,FS_EYES_SOLID);setSkin(b);S.drawMeshes(b,M,eye,H,{derm},th=>!isCut(th)&&th.q.kind==='eye')}
  if(things.some(isCut)){const cutSkin=spec.body_art?.length&&things.some(th=>isCut(th)&&th.q.kind==='skin')
   const b=cutSkin&&painted('body',FS_EYES)||shader('body',VS_BODY,FS_EYES)
   setSkin(b);gl.uniform1f(b.u.roll,i);S.drawMeshes(b,M,eye,H,{derm},isCut)}
  const hair=shader('hair',VS_STRAND,FS_STRAND);gl.useProgram(hair.p);gl.uniform1f(hair.u.roll,i);strandsOf(hair,M,eye)
  let Nn=G[1],H_=null;if(folds){H_=S.take(Math.ceil(W/2),Math.ceil(H/2),'rgba16f',{linear:true});Nn=S.take(W,H,'rgba16f');gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);const kx=dot(key,C.R),ky=dot(key,C.U),kl=Math.hypot(kx,ky)||1;gpu.draw(FOLD_VS,SI.folds.parts.FS,{to:H_,in:{list:folds,tPos:G[0],tUv:G[5],tNor:G[1]},set:{M,put:[W,H],lamp:[kx/kl,-ky/kl],ss:2},mode:'strip',n:SI.folds.parts.points,times:folded.length,blend:'max',clear:true});gpu.pass(SI.folds.parts.NEW,{to:Nn,in:{H:H_,tNor:G[1],tPos:G[0],tUv:G[5]},set:{e:2/L.unit,ss:2}})}
  light_(lamps,eye,i,{nor:Nn,foldH:H_,gG:G,W,H,sz:size,akey:opt?.akey||'atlas',cap:opt?.cap||lot,strandDisk_:Math.min(.68*Math.sqrt(Math.max(4,n)),3.5)/Math.max(.001,.43*L.open*L.unit),ray0:add(add(mul(C.F,near_),X,l),Y,t),rayX:mul(X,(r-l)/W),rayY:mul(Y,-(t-bo)/H)},to);if(H_)S.give(H_,Nn)}
 /* As many hairs as a head has, as fine as they are: the studio draws three thick ones for each leader, a lens would see them as wire. */
 const strandsOf=(q,M,eye)=>{
  const was=SI.shade.hairUse,fh_=fineHair
  SI.shade.hairUse=(gl,u,s,full)=>{
   // The painter includes very short stubble in the complexion.
   // The lens still sees separate shafts. A shaft normal fed into
   // the skin reflection produces a row of white flashes.
   if(s.q.id===1&&s.q.kind==='skin'&&spec.hair?.style==='h_shaved'){
    gl.uniform1f(u.kind,3)
    gl.uniform1f(u.part,3)
    s={...s,q:{...s.q,id:3,kind:'hair'}}
   }
   const h=s.q.hair||{},id=s.K===6&&(s.q.id===4||s.q.id===5)&&!h.kids?s.q.id:0,k0=Math.max(1,h.kids|0||1)
   if(s.wide_===undefined){const P=s.P;let a=0,n=0;const st=Math.max(4,Math.floor(P.length/4/400)*4);for(let i=3+4;i<P.length;i+=st){a+=P[i];n++}s.wide_=n?a/n:.001}
   if(s.most_===undefined){const P=s.P;let a=0;for(let i=3;i<P.length;i+=4)if(P[i]>a)a=P[i];s.most_=a}
   gl.uniform2f(u.most_,s.most_,s.b?Math.hypot(...[0,1,2].map(k=>Math.max(0,s.b[k]-eye[k],eye[k]-s.b[k+3]))):0)
   const w=(h.coil||s.wide_)*(k0>1?h.thin??1:1),lies=!!s.q.lies,clipped=s.K===4&&k0===4,body_=(s.q.kind||'hair')==='hair'&&!lies&&!clipped&&!id&&s.N>120
   /* A combed tuft represents many hairs. Aim for 86 microns
      across at portrait scale and keep the total width when
      splitting it. At a distance draw fewer, wider hairs. */
   const comb=body_&&s.q.id===3&&k0>1&&s.K>6&&!h.spring&&!h.coil&&!s.q.own,
    step=comb?Math.min(fh_,Math.max(.00043,.8*fh_)):fh_,m=body_?clamp(Math.round(w/step),1,Math.floor(48/k0)||1):1
   const r=was(gl,u,m>1||comb?{...s,q:{...s.q,hair:{...h,kids:k0*m,segs:h.segs||(s.K<10?s.K*2:s.K),
    fan:m>1?(h.fan||[.012,.014,.012,.2]).map((v,i)=>i<3?v*1.6:v):h.fan,
    wander:comb?Math.max(.011,h.wander||0):h.wander,fly:m>1?(h.fly??.03)*1.6+.02:h.fly}}}:s,full)
   gl.uniform1f(u.comb_,+comb)
   const gathered=SI.shade.gathered(spec.hair)
   gl.uniform1f(u.flowing_,+(comb&&gathered>0&&gathered<1))
   // Reserve .75 for clipped whiskers. Unlike the brows, their
   // first millimetre is dark against the stubble beneath.
   // Share a coverage sample along each brow or clipped shaft. Independent
   // subpixel tests along it would break the hair into tiny dashes.
   // The first row of the comb and temple down. Encode the
   // finer, less pigmented hair of children in the same flag.
   const down=h.down
   gl.uniform1f(u.wisp_,down?.25+.25*smooth(7,20,ctx.age??spec.age??35):id===5?2:id===4?1:s.q.id===4&&s.K===4?.75:s.q.id===3||s.q.own&&s.q.id===11&&k0===3?1:0)
   gl.uniform1f(u.thin_,comb?Math.min(1/m,step/Math.max(1e-8,w)*1.15):m>1?Math.max(1/m*1.08,fh_/w):clipped?Math.max(.45,fh_/w):id===5?.80:1)
   const buzz=s.q.id===3&&s.K===4&&(spec.hair?.style==='now-buzz'||spec.hair?.style==='now-shaved'||spec.hair?.style==='h_shaved'||spec.hair?.style==='buzz')&&(s.long_??=reach(s))<.145,crown=(body_||buzz)&&s.q.id===3
   /* The bevel on a blunt end catches the lamp only in the
      last 1.5 mm (the strand shader multiplies by .39). */
   gl.uniform1f(u.clipped_,buzz?-1:crown?smooth(.70,.17,s.long_??=reach(s))*Math.min(1,.038/Math.max(.001,s.long_)):0)
   // A light dressing smooths the existing cuticle. Only a
   // heavy coat joins the shafts under a second glossy film.
   const gel=s.q.id===3?clamp(h.gel??(h.polish==null?spec.hair?.gel??0:0)):0
   gl.uniform1f(u.polish_,h.vellus||id===4||s.q.id===4&&s.K===4?-1:body_||crown?mix(smooth(.12,.95,h.polish??spec.hair?.shine??.14),1,smooth(0,.8,gel))+gel*gel:0)
   /* The studio paints lashes and brows lighter than they are. */
   gl.uniform1f(u.dye_,id===5?.90:id===4?brow_:1)
   gl.uniform1f(u.loose_,body_&&!h.spring&&!h.coil?Math.min(.05,.028+.004*(s.long_??=reach(s)))*smooth(.05,.9,s.long_):0)
   return r}
  try{S.drawHair(q,M,eye,L.tall(1)/fh*.5)}finally{SI.shade.hairUse=was}}
 /* A patch of stubble screens the light coming up from the
    shirt. Use the same length and density as the throat hairs. */
 const beard=spec.beard,bareThroat=beard?.style==='now-short-regions'?Math.exp(-2.7*clamp(beard.throat??.5)*clamp(beard.throat_mm??beard.mm??2.5,.2,3)):1
 const light_=(lamps,eye,i,{nor,foldH,gG,W,H,sz,akey,cap,...ray},to)=>{const active=[];for(let j=0;j<lamps.length;j++){const l=lamps[j];if(l.c[0]+l.c[1]+l.c[2]>1e-7)active.push([l,j])}
  const n=active.length,c0=Math.max(cap,n),cols=c0>9?4:Math.ceil(Math.sqrt(c0)),rws=Math.ceil(c0/cols),A=atlas(cols*sz,rws*sz,akey),J=PH.r2(i,9),m0=add(add(mid,[1,0,0],(J[0]-.5)*.05),[0,1,0],(J[1]-.5)*.05),row=new Float32Array(LOT*16),Dd=new Float32Array(LOT*4),Cc=new Float32Array(LOT*4),Zz=new Float32Array(LOT*4),Sp=new Float32Array(LOT)
  if(n){S.frame([],A);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);gl.enable(gl.DEPTH_TEST);gl.viewport(0,0,A.w,A.h);gl.clear(gl.DEPTH_BUFFER_BIT)
   active.forEach(([l,j0],j)=>{const c=cast(l,m0,seenR);for(let r=0;r<4;r++)for(let k=0;k<4;k++){const v=c.m[k*4+r],w_=c.m[k*4+3];row[j*16+r*4+k]=r===3?w_:.5*v+(.5-(r===2?c.near?.00002:.00035:0))*w_}Dd.set(l.near?[...l.p,1]:[...l.d,0],j*4);Cc.set([...l.c,1/(l.far*l.far)],j*4);Zz.set([c.n,c.e,c.near,l.wide||0],j*4);if(wide)Sp[j]=(l.wide||0)*wide;gl.viewport(j%cols*sz,(j/cols|0)*sz,sz,sz);S.drawShadow(c.m,l.d,seenR/sz*.7,3,i*lamps.length+j0)})}
  const wallFar_=[0,0,0];for(let j=0;j<n;j++){if(Dd[j*4+3]<=.5){const d_=Math.max(0,Dd[j*4]*nw[0]+Dd[j*4+1]*nw[1]+Dd[j*4+2]*nw[2]);wallFar_[0]+=Cc[j*4]*d_;wallFar_[1]+=Cc[j*4+1]*d_;wallFar_[2]+=Cc[j*4+2]*d_;}}
  S.frame(to);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(S.empty)
  gl.bindSampler(0,raw());const given={in:{deep:A,tPos:gG[0],tNor:nor,foldH:foldH||gG[1],tAlb:gG[2],tTan:gG[3],tRest:gG[4]||gG[0],sh:A,tThrow:thrown?.[0]||gG[0],tThrowN:thrown?.[1]||gG[1],behind:behind||gG[1]},set:{L:row,D:Dd,C:Cc,Z:Zz,lamps:n,eye,plan:[cols,rws,.5/sz],roll:i,focus_:focus,gathered_:SI.shade.gathered(spec.hair),sideScatter_:clamp(spec.hair?.side_scatter??0),glints_:clamp(spec.hair?.glints??spec.hair?.shine??.14),lensF:C.F,bareThroat_:bareThroat,shadowBias_:[.01*clamp(+spec.neck?.light_mm||0,-18,18),clamp(+spec.neck?.shade_bias||0,-1,1)],throatShade_:clamp(+spec.neck?.shade||0,-1,1),neckBuild_:ctx.child?.5:ctx.female?0:1,menton_:[...(ctx.fig?.chin||[0,0,0]),ctx.fig?.height?2.2/ctx.fig.height:0],browAt_:eyes.mid,headFront_:ctx.fig?.head?.front||[0,0,1],headUp_:ctx.fig?.head?.up||[0,1,0],wallFar_,flesh:derm.flesh,em:emT,ems:Math.min(MOST,R0.em.filter(e=>!e.unseen).length),up_:R0.dome.up,side_:R0.dome.side,down_:R0.dome.down,from_:[...from,R0.dome.lean],wall:[...nw,wd],paint,...(ground?{ground:[...ground.n,ground.w],floor_:[ground.kind,ground.how,ground.near||1,focus],floorC:linear(ground.col),stand_:C.pos,acrs_:ground.X,away_:ground.Y}:{floor_:[0,0,1,1]}),...((glow=>glow?{lit_:[dot(eyes.mid,unit(SI.cross([0,1,0],nw)))+(glow.at?.[0]||0),eyes.mid[1]+(glow.at?.[1]||0),...(glow.wide||[9,9])],litA:mul(R0.white,glow.amount??.6),litB:mul(R0.white,glow.rest??.6)}:{lit_:[0,0,0,0]})(wallOf?.lit)),...ray,seenBack:+!!behind,step_:thrown?.step_??step,brightCotton_:smooth(1940,1960,ctx.year??spec.year??0),thrown_:thrown?1:0,fuzzy:1,folded:foldH?1:0,behind_:seenAt||[0,0,1,1],spread_:Sp,...(thrown?.from||here)}};for(const[id,code]of LIGHTS){gpu.use(shader(id,gpu.WHOLE,code),given);gl.drawArrays(gl.TRIANGLES,0,3)}gl.bindSampler(0,null);gl.disable(gl.BLEND)}
 const raw=()=>own.photoRaw??=(()=>{const m=gl.createSampler();for(const[k,v]of[['TEXTURE_COMPARE_MODE','NONE'],['TEXTURE_MIN_FILTER','NEAREST'],['TEXTURE_MAG_FILTER','NEAREST'],['TEXTURE_WRAP_S','CLAMP_TO_EDGE'],['TEXTURE_WRAP_T','CLAMP_TO_EDGE']])gl.samplerParameteri(m,gl[k],gl[v]);return m})()
 const atlas=(W,H,key='atlas')=>{let A=own[key];if(!A||A.w!==W||A.h!==H){gpu.free(A);A=own[key]=gpu.tex(W,H,'d24');S.bind(0,A.t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)}return A}
 // First a quick look: what he throws back upon himself, a white collar on the chin. From then on it is part of the light.
 const glimpse=()=>{const E=[0,1,2].map(()=>S.take(w,h,'rgba16f'));clean(E);pass(0,1,V.lamps(0,1,first),E,true,{akey:'glAtlas',cap:first});glean(E);S.give(E);if(own.glAtlas){gpu.free(own.glAtlas);own.glAtlas=null}}
 /* what a look at him says of the light he throws on himself: E, the three sheets of one pass */const here={c0_:C.pos,cF_:C.F,cR_:C.R,cU_:C.U,cK_:[k0,fw/2-win[0]*fw,fh/2-win[1]*fh,0]},glean=(E,share=1)=>{const W=w,H=h,st=step,flat=S.take(W,H,'rgba16f');gpu.pass(`uniform sampler2D a,b,c;out vec4 o;void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 A=texelFetch(a,q,0),B=texelFetch(b,q,0);o=vec4(A.rgb*.6+B.rgb*texelFetch(c,q,0).rgb,1);}`,{to:flat,in:{a:E[0],b:E[1],c:E[2]}})
  const p=['rgba16f','rgba32f','rgba16f'].map(f=>S.take(16,20,f)),t=[0,1].map(()=>S.take(Math.ceil(W/st),Math.ceil(H/st),'rgba16f')),from={tPos:G[0],tNor:G[1],tAlb:G[2],tTan:G[3]}
  /* the studio's patches throw back light times colour; here the light is coloured already */const P1=S.shader('patch',c=>swap(c,['texelFetch(tE,at[i],0).rgb*cloth(at[i]).rgb','clamp(texelFetch(tE,at[i],0).rgb,vec3(0),vec3(1.5))']))
  gl.bindVertexArray(S.empty);gl.disable(gl.DEPTH_TEST);S.frame(p);gl.viewport(0,0,16,20);gpu.use(P1,{in:{...from,tE:flat},set:{side:L.tall(focus)*win[3]/H*Math.sqrt(W*H/320)}});gl.drawArrays(gl.TRIANGLES,0,3);const on=share<1&&thrown;S.frame(on||t);gl.viewport(0,0,(on||t)[0].w,(on||t)[0].h);if(on){gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendColor(0,0,0,share);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA)}gpu.use(S.shader('gather'),{in:{...from,b:p[0],p:p[1],n:p[2]},set:{step_:st}});gl.drawArrays(gl.TRIANGLES,0,3);if(on)gl.disable(gl.BLEND);S.give(p,flat,on?t:thrown||[]);if(!on)thrown=Object.assign(t,{from:here,step_:st})}
 // the skin gives its light back, the lens darkens towards the corners
 const develop=(sum,N)=>{
 let out=S.take(w,h,'rgba16f',{linear:true});const depth=S.take(w,h,'r32f'),skin=S.take(w,h,'r8'),dk=derm.dark,d=[.0115,.0042,.0022].map((v,i)=>v*mix(1,[.62,.7,.8][i],dk))
 gpu.pass(FS_SUM,{to:[out,depth,skin],in:{a0:sum[0],a1:sum[1],a2:sum[2],discs:sum[3]},set:{n:N,unit:L.unit,focusZ:focus,d,vig:[half[0],half[1],shot.vignette,shot.vignette*.10*clamp(2.8/shot.f,0,1)]}})
 const glass=ctx.parts?.extra_glasses?.optics
 if(glass&&!ctx.hidden){
  // The whole figure may have taken a pose since the frame was made.
  const {right:side,up,front}=ctx.fig.head,{offset,fit,edge,properties}=glass
  const origin=add(add(eyes.mid,up,offset[0]),front,offset[1])
  const m=S.take(w,h,'rgba16f',{linear:true})
  gpu.pass('uniform sampler2D src;out vec4 o;void main(){o=texelFetch(src,ivec2(gl_FragCoord.xy),0);}',{to:m,in:{src:out}})
  gpu.draw(PANE,THROUGH,{mode:'tris',n:edge.length*3/2,times:2,to:m,in:{image_:out,depth_:depth,skin_:skin},
   set:{origin,side,up,front,edge,fit,glass:properties,key,cam:C.pos,right:C.R,high:C.U,forward:C.F,scale:k0,
    crop:[fw*(.5-win[0]),fh*(.5-win[1]),2/w,2/h],em:emT,ems:Math.min(MOST,R0.em.filter(e=>!e.unseen).length),
    up_:R0.dome.up,side_:R0.dome.side,down_:R0.dome.down,from_:[...from,R0.dome.lean]}})
  S.give(out);out=m
 }
 if(L.blur(focus*.9)>2||L.blur(focus*1.2)>2){const m=S.take(w,h,'rgba16f',{linear:true}),melt=(t,to,axis)=>gpu.pass(FS_MELT,{to,in:{t,discs:sum[3],z:depth},set:{scale:.43*L.open*L.unit/Math.sqrt(Math.max(4,N)),D:focus,n:N,axis,
  // Take the full frame height even in a tile. Smaller prints
  // already soften the edge as they average over wider pixels.
  sensor:mix(.64,.97,smooth(600,1350,fh))}})
  melt(out,m,[1,0]);melt(m,out,[0,1]);S.give(m)}
 if(shot.glare>0){const a=S.take(Math.ceil(w/4),Math.ceil(h/4),'rgba16f',{linear:true}),z=S.take(Math.ceil(w/16),Math.ceil(h/16),'rgba16f',{linear:true}),c=S.take(w,h,'rgba16f',{linear:true});for(const[t,f]of[[a,out],[z,a]])gpu.pass(FS_SMALL.replace('OUT',`vec2(${t.w},${t.h})`),{to:t,in:{t:f}});const a1=SI.px.blur(a,.012*h/4/win[3]),z1=SI.px.blur(z,.12*h/16/win[3],{edge:1});gpu.pass(FS_GLARE,{to:c,in:{t:out,w1:a1,w2:z1},set:{k:shot.glare}});SI.px.give(a1,z1);S.give(a,z,out);out=c}
 return{w,h,rgb:out,depth,skin,mm:L.mm,unit:L.unit,shot,white:R0.white,lens:L,stand:C,ground:V.ground,light:R0,spec,ctx,passes:N,seen:p=>{const[x,y,z]=PH.seen(C,L,fw,fh,p);return[x-win[0]*fw,y-win[1]*fh,z]},free:()=>S.give(out,depth,skin)}}
 return{pass,glimpse,glean,develop,clean,sums,lot,G,thrown:()=>thrown,close:()=>{S.give(thrown||[]);if(raw_)S.give(raw_);if(!sheets)S.give(G,deep);if(behind&&seen_===undefined)S.give(behind);if(own.atlas){gpu.free(own.atlas);own.atlas=null}}}}
PH.expose=(b,spec,given={},{w=820,h=1025,ss}={})=>{const S=SI.scene.own(),{gl}=S;SI.scene.warm();const V=PH.stood(b,spec,given,w,h),he=PH.seat(S,V,()=>SI.scene.leave()),K=PH.camera(S,V,he,{ss}),N=Math.max(1,Math.round(V.shot.passes*(SI.thrift?.4:1)));K.glimpse();const sum=K.sums();K.clean(sum)
 const every=Math.max(1,Math.round(N/16));for(let i=0;i<N;i++){K.pass(i,N,V.lamps(i,N,K.lot),sum);if(i%every===every-1){gl.flush();SI.tell((i+1)/N*.95)}}
 he.away();K.close();const X=K.develop(sum,N);S.give(sum);gl.flush();SI.tell(.97);return X}
/* X just as light, for looking at while one works: a plain curve and nothing else. */
PH.plain=(X,gain=1)=>{const g=SI.gpu,t=g.tex(X.w,X.h,'rgba8');g.pass('uniform sampler2D t;uniform vec3 k;out vec4 o;void main(){vec3 c=texelFetch(t,ivec2(gl_FragCoord.xy),0).rgb*k;c=mix(12.92*max(c,0.),1.055*pow(max(c,.0031308),vec3(1./2.4))-.055,step(.0031308,c));o=vec4(c,1);}',{to:t,in:{t:X.rgb},set:{k:X.white.map(v=>gain/v)}});const c=g.canvas(t);g.free(t);return c}
}
