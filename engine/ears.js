/* AN EAR IS SEEN. On a head of close cropped hair the ear lies in the shade of the hair and of the head itself, and on dark skin that shade is as deep as the hair: whoever paints with a broad brush, or draws with one chalk, lost the
   ear altogether, and the rings and discs in it hung in the air. A painter turns a lock aside and gives the ear the light the cheek beside it has; then its rim catches the light and its hollows stay dark. So does this, once, in the
   studio's own picture, before anybody paints: nothing moves, only the light on it. Dark skin only; a fair ear shows by itself.
     SI.ears(B)        changes B.tex.lit and B.tex.light, once for a sitter; B.eared is then how dark the skin is, 0 (a fair one, nothing done) .. 1
     SI.ears.glsl      float earOn(vec3 rest): 0..1, how much of a point of the standard body is the ear; for the painters (small brushes there) and draughtsmen */
{
const {clamp,mix,smooth,linear}=SI
const EAR=`float earOn(vec3 R){vec2 a=vec2(abs(R.x),R.z);if(a.x<.64||a.x>1.4||R.y<6.74||R.y>7.50||a.y<.16||a.y>.74)return 0.;return smoothstep(.655,.735,a.x)*smoothstep(6.76,6.88,R.y)*smoothstep(7.48,7.38,R.y)*smoothstep(.20,.30,a.y)*smoothstep(.70,.58,a.y);}
`
/* mean: how near the ear lies round a place, and how light it is; the cheek before it says how light it may be. */
const LIFT=EAR+`uniform float unit,K,face;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
bool skin(ivec2 q){return texelFetch(lit,q,0).w>.2&&int(texelFetch(alb,q,0).w+.5)==1;}
void main(){ivec2 q=ivec2(gl_FragCoord.xy),S=textureSize(lit,0)-1;o0=texelFetch(lit,q,0);o1=texelFetch(light,q,0);if(!skin(q))return;vec4 R=texelFetch(rest,q,0);float w=earOn(R.xyz);if(w<=.002)return;
 float n=1e-4,d=0.,e=0.,d2=0.,n2=1e-4;for(int i=0;i<28;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/28.)*.15*unit;ivec2 z=clamp(q+ivec2(vec2(cos(a),sin(a))*r),ivec2(0),S);if(!skin(z))continue;vec4 Z=texelFetch(rest,z,0);float k=earOn(Z.xyz);if(k<=0.)continue;n+=k;d+=k*Z.w;e+=k*lum(texelFetch(light,z,0).rgb);if(i<9){n2+=k;d2+=k*Z.w;}}
 d/=n;e/=n;d2/=n2;
 // the cheek: beside it, towards the face
 float dir=sign(face-float(q.x)),c=0.,m=0.;for(int i=0;i<18;i++){ivec2 z=clamp(q+ivec2(dir*unit*(.16+.022*float(i)),unit*.05*float(i%3)),ivec2(0),S);if(!skin(z))continue;vec3 r=texelFetch(rest,z,0).xyz;if(r.z<.66||r.z>1.15)continue;c+=lum(texelFetch(light,z,0).rgb);m+=1.;}
 if(m<1.)return;c/=m;float up=mix(1.,clamp(c*.86/max(e,1e-4),1.,2.4),smoothstep(.64,.54,R.z)),h=clamp((d-R.w)/.055,-1.,1.)*.75+clamp((d2-R.w)/.022,-1.,1.)*.45,f=mix(1.,up,.9)*(h>0.?1.-.52*min(1.,h):1.-.36*max(-1.,h)*smoothstep(.60,.48,R.z)/* the rim; the cheek just before the ear stays as it is */);f=mix(1.,f,w*K);o0.rgb*=f;o1.rgb*=f;}`
SI.ears=B=>{const c=B.ctx,spec=c?.spec;if(!B.tex||B.eared!=null||c.hidden||!spec||!SI.px)return B;B.eared=0;const l=linear(spec.skin?.col||'#d8a98e'),K=smooth(.30,.13,l[0]*.21+l[1]*.72+l[2]*.07);if(K<=.02)return B;B.eared=K
 const X=SI.px,GPU=SI.gpu,f=c.face?.at?.(0,6.95),x=f?B.project(f.at)[0]:B.w/2;X.work(()=>{const{w,h}=B,m=X.measures(B),o={lit:X.tmp(w,h),light:X.tmp(w,h)},t=B.tex;GPU.pass(X.glsl.base+X.glsl.colour+'uniform sampler2D lit,light,alb,rest;'+LIFT,{to:[o.lit,o.light],in:{lit:m.lit,light:m.light,alb:m.alb,rest:m.rest},set:{unit:B.unit,K,face:x}});
  GPU.pass('uniform sampler2D a,b;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;void main(){ivec2 q=ivec2(gl_FragCoord.xy);o0=texelFetch(a,q,0);o1=texelFetch(b,q,0);}',{to:[t.lit,t.light],in:{a:o.lit,b:o.light}});for(const g of['lit','light'])t[g].whole=false;/* where nobody is there is nothing as before: scene.js reads only where somebody is */B.drop('lit','mask','light','key')});return B}
SI.ears.glsl=EAR
/* WHAT AN EAR IS MADE OF. The mean of a hundred ears has a rim and a bowl, and what lies between them has evened out. But every ear has the same parts: the fold that runs beside the rim and forks at its top (antihelix), the furrow between the two (scapha), the root of the rim that runs into the bowl (crus),
   the flap before the hole (tragus) with its smaller fellow across the notch (antitragus), the hole, and a lobe that hangs free of the cheek. Each is a stroke on the standard ear seen from the side [z, y]: how far it stands out (dm), how wide it is, and how far what lies there goes up or back besides.
     SI.ears.carve(ctx, s, P)      P: the points of the finest net, laid where they belong; moved in place. Everybody has more of one and less of another. */
const STROKES=[
 /* name, places, out, wide, up, back, front only */
 ['fold',[[.560,6.985],[.505,6.995],[.462,7.045],[.440,7.110],[.448,7.175],[.470,7.225]],.0190,.020],
 ['fold',[[.470,7.225],[.480,7.275],[.505,7.315]],.0130,.021],['fold',[[.470,7.225],[.510,7.243],[.560,7.262]],.0150,.016],
 ['hollow',[[.505,7.275],[.530,7.292]],-.0120,.018],
 ['furrow',[[.430,6.985],[.400,7.050],[.385,7.130],[.392,7.210],[.430,7.285],[.480,7.335]],-.0100,.016],
 ['bowl',[[.515,7.075],[.505,7.130],[.540,7.085]],-.0220,.040],['bowl',[[.530,7.200],[.575,7.215]],-.0150,.022],
 ['root',[[.600,7.185],[.560,7.160],[.515,7.140]],.0150,.014],
 ['hole',[[.598,7.085],[.592,7.060]],-.0600,.020],
 ['flap',[[.645,7.105],[.642,7.070],[.640,7.040]],.0160,.022,0,.0260],['flap',[[.585,6.990],[.565,6.975]],.0100,.017,.008,0],
 ['notch',[[.615,7.005],[.600,7.020]],-.0140,.015],
 ['lobe',[[.560,6.900],[.520,6.890]],.0110,.045],['free',[[.655,6.940],[.645,6.890],[.630,6.850]],-.0100,.017]]
const WHOLE=[/* and the outline, before and behind: fuller low at the back, so that it is no wedge */['full',[[.385,7.070],[.410,6.990],[.450,6.920],[.510,6.860]],0,.085,-.004,.0210]]
const table=(f,key)=>{const R=f.rest,N=R.length/3,I=f.idx,on=new Map(),V=[];for(let i=0;i<N;i++){const x=Math.abs(R[i*3]),y=R[i*3+1],z=R[i*3+2];if(x>.64&&y>6.76&&y<7.44&&z>.24&&z<.74){on.set(i,V.length);V.push({i,x,y,z,s:R[i*3]>0?1:-1,n:[0,0,0]})}}
 for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;if(!on.has(I[t])&&!on.has(I[t+1])&&!on.has(I[t+2]))continue;const u=[R[b]-R[a],R[b+1]-R[a+1],R[b+2]-R[a+2]],v=[R[c]-R[a],R[c+1]-R[a+1],R[c+2]-R[a+2]],n=SI.cross(u,v);for(let k=0;k<3;k++){const q=on.get(I[t+k]);if(q!=null)for(let d=0;d<3;d++)V[q].n[d]+=n[d]}}
 const far=(L,z,y)=>{let m=9;for(let k=1;k<L.length;k++){const[a,b]=L[k-1],[c,d]=L[k],u=c-a,v=d-b,t=clamp(((z-a)*u+(y-b)*v)/(u*u+v*v)),e=Math.hypot(z-a-u*t,y-b-v*t);if(e<m)m=e}return m}
 const out=[];for(const q of V){const l=Math.hypot(...q.n)||1,side=q.n[0]/l*q.s/* how much it looks outwards */,front=smooth(-.05,.35,side)*smooth(.660,.700,q.x+.05*smooth(.58,.64,q.z)),w=[];[...STROKES,...WHOLE].forEach(([name,L,o,wide,up=0,back=0],k)=>{const e=far(L,q.z,q.y)/wide,g=Math.exp(-e*e)*(k<STROKES.length?front:smooth(.69,.74,q.x));if(g>.01)w.push([name,o*g,up*g,back*g])});if(w.length)out.push({i:q.i,s:q.s,w})}
 /* where the axes of an ear are read */const near=(z,y,s)=>{let m=9,j=0;for(const q of V)if(q.s===s){const d=Math.hypot(q.z-z,q.y-y)+(q.x<.70?.05:0);if(d<m){m=d;j=q.i}}return j};
 return{N,out,axes:[1,-1].map(s=>({top:[near(.52,7.33,s),near(.42,7.28,s)],low:[near(.54,6.88,s),near(.50,6.90,s)],back:[near(.36,7.15,s),near(.38,7.05,s)],front:[near(.66,7.15,s),near(.66,7.05,s)]}))}}
let T=null
SI.ears.carve=(ctx,s,P)=>{const f=ctx.fig;if(!f?.rest||f.rest.length<3e5)return;if(!T||T.N!==f.rest.length/3)T=table(f);const r=ctx.rnd('ear'),b=ctx.spec.body?.shapes||{},flat=1-.75*clamp(b['ear-lumps']||0)-clamp(b['ear-gone']||0);if(flat<=.02)return;const own={};for(const k of['fold','hollow','furrow','bowl','root','hole','flap','notch','lobe','free','full'])own[k]=mix(.60,1.30,r())*flat;own.free*=1-clamp(b['ear-lobe-joined']||0);own.hole=flat;own.full*=1.1
 const mid=L=>{const o=[0,0,0];for(const i of L)for(let d=0;d<3;d++)o[d]+=P[i*3+d]/L.length;return o},{sub,cross,unit}=SI,A=T.axes.map((a,k)=>{const up=sub(mid(a.top),mid(a.low)),S=Math.hypot(...up)/.44,u=unit(up),b0=sub(mid(a.back),mid(a.front)),t=SI.dot(b0,u),b=unit(b0.map((v,d)=>v-u[d]*t)),o=k?cross(u,b):cross(b,u);return{u,b,o,S}})
 for(const q of T.out){const a=A[q.s>0?0:1];let o=0,u=0,b=0;for(const[k,x,y,z]of q.w){const g=own[k]*a.S;o+=x*g;u+=y*g;b+=z*g}const i=q.i*3;for(let d=0;d<3;d++)P[i+d]+=a.o[d]*o+a.u[d]*u+a.b[d]*b}}
SI.ears.on=(x,y,z)=>{x=Math.abs(x);return smooth(.655,.735,x)*smooth(6.76,6.88,y)*(1-smooth(7.38,7.48,y))*smooth(.20,.30,z)*(1-smooth(.58,.70,z))}
}
