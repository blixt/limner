/* CLOTH AS A CARVER CUTS IT.   (owner: media-stone-dress.js, whose sheets with `folds` come here; draws into a Block of media-stone-sculpt.js; any load order)
   A carver does not copy a cloth, he composes it: where it is held (brooch, shoulder, elbow, hand) the folds spring up narrow, fan out, widen, press flat along the crest and die in the stuff again. One flank falls steeply into a channel of the drill, the other runs out slowly, so
   the hollows are two or three times as broad as the crests. Two folds may run into one another like a Y; they never cross. So a sheet here is a smooth ground laid on the shoulders and one field of heights over it: every fold is a stroke in that field with a way, a width and a height that grow and
   fade, and where strokes meet the higher one takes over with a small round.
     SI.stoneCloth(b, S, {p, W, H, folds: q => .., free, hem, drop, over, ...})
       p: W x H places (dm), the sheet without a fold; u runs along its rows, v down its columns, 0 .. 1        free [u0, u1, v0, v1]: which edges are hems      hem [how thick, how broad], dm
       over: how far (dm) this cloth wins over one that lies under it, so that no fold of the lower one ever comes through
       fade [u0, u1, v0, v1]: over how many dm from an edge the folds die and the cloth goes down under what lies there
     q.fam({n, axis, from, to, t0, t1, h, k, a, side, wander, die, fork, dense, env, seed})   a family that runs one way without crossing. axis 'u': along the rows. h: height (dm) or (t, x) => h; k: half width as a share of the way to the next fold; a: 0 a pipe, 1 one flank steep; side 1: the steep flank is
       the one towards the end of the other axis; die, fork: shares of the folds that stop on the way or part from their neighbour; dense(x): where they lie closer
     q.add({P: [[u, v] ..], w, h, a, side, flat, cut})     one fold; w (half width) and h in dm, cut: how deep the channel at its foot is; numbers or t => ..
   Lengths in dm of a life-size sitter. */
{
const G=SI.gpu,{clamp,mix,smooth}=SI,K=18,SEG=30,ROW=K*2+1,SIZE=1024,fn=e=>typeof e==='function'?e:()=>e
class Folds{
 constructor(p,W,H,seed){Object.assign(this,{p,W,H,list:[],r:SI.random(seed^0xF01D),z:SI.noise2(seed^0x2F,64),n:0})}
 at(u,v){const{p,W,H}=this,x=clamp(u)*(W-1),y=clamp(v)*(H-1),i=Math.min(W-2,x|0),j=Math.min(H-2,y|0),f=x-i,g=y-j,o=[0,0,0],a=(j*W+i)*3,b=a+W*3;for(let c=0;c<3;c++)o[c]=(p[a+c]*(1-f)+p[a+3+c]*f)*(1-g)+(p[b+c]*(1-f)+p[b+3+c]*f)*g;return o}
 /* how the sheet lies at a place: the way along the rows, the way down the columns, dm to one */
 way(u,v){const e=.02,s=(a,b,k)=>[0,1,2].map(c=>(a[c]-b[c])/k),u0=clamp(u-e),u1=clamp(u+e),v0=clamp(v-e),v1=clamp(v+e);return[s(this.at(u1,v),this.at(u0,v),u1-u0),s(this.at(u,v1),this.at(u,v0),v1-v0)]}
 add({P,w=.06,h=.08,a=.8,side=1,flat=.24,cut=.30,ends=[.25,.25],n=K}){const c=SI.curve(P),wf=fn(w),hf=fn(h),cf=fn(cut),o=[];const pts=[];for(let i=0;i<K;i++)pts.push(c(i/(K-1)));for(let i=0;i<K;i++){const t=i/(K-1),q=pts[i],A=pts[Math.max(0,i-1)],B=pts[Math.min(K-1,i+1)],[U,V]=this.way(q[0],q[1]),du=B[0]-A[0],dv=B[1]-A[1],T=[0,1,2].map(k=>U[k]*du+V[k]*dv),N=SI.unit(SI.cross(U,V)),D=SI.unit(SI.cross(N,SI.unit(T))),E=SI.dot(U,U)+1e-4,F=SI.dot(U,V),J=SI.dot(V,V)+1e-4,x=SI.dot(U,D),y=SI.dot(V,D),det=Math.max(E*J*.04,E*J-F*F);
   const grow=(ends[0]?Math.sqrt(smooth(0,ends[0],t)):1)*(ends[1]?Math.sqrt(smooth(0,ends[1],1-t)):1),W=wf(t)*mix(.45,1,grow),sx=clamp((J*x-F*y)/det*W,-.6,.6),sy=clamp((E*y-F*x)/det*W,-.6,.6);o.push(q[0],q[1],sx,sy,Math.max(0,hf(t))*grow,cf(t),0,0)}
  this.list.push({o,k:[clamp(a)*(side<0?-1:1),flat,this.r(),0]});return this}
 fam({n=6,axis='u',from=0,to=1,t0=0,t1=1,h=.09,k=.60,a=.85,side=1,wander=.35,die=.35,fork=.2,dense=x=>x,env,least=.035,flat=.24,cut=.30,sag,ends=[0,0],jitter=.5,lot=.6}){const{r,z}=this,g=(to-from)/n,H=fn(h),s0=++this.n*7.3,put=(t,x)=>axis==='u'?[t,x]:[x,t],span=(t,x)=>{const[U,V]=this.way(...put(t,x)),C=axis==='u'?V:U;return Math.hypot(...C)*g},X=[],off=(x,t)=>g*wander*((z(t*2.2+s0,x*n*.45+s0)-.5)*2+(z(t*5.1+s0+9,x*n*.8+s0)-.5)*.9)+(sag?sag(t,x)*g:0);
  for(let i=0;i<n;i++)X.push(from+(to-from)*dense(clamp((i+.5+jitter*(r()-.5))/n)));
  for(let i=0;i<n;i++){const x=X[i],l=mix(1-lot*.5,1+lot*.5,r()),c=r(),d=r(),P=[],stop=c<die,part=!stop&&c<die+fork&&i<n-1;let a0=t0,a1=t1,e=ends;const L=t1-t0;if(stop){if(d<.5)a1=t0+L*mix(.42,.80,d*2);else a0=t0+L*mix(.20,.58,d*2-1);e=[d<.5?ends[0]:.45,d<.5?.55:ends[1]]}
   const xs=t=>{const y=x+off(x,t);if(!part)return y;const o=X[i+1]+off(X[i+1],t),m=smooth(t0+L*.18,t0+L*(.45+.3*d),t);return mix(o,y,m)},m=8;for(let j=0;j<m;j++){const t=mix(a0,a1,j/(m-1));P.push(put(t,xs(t)))}
   const kw=k*mix(.75,1.2,r()),T=t=>mix(a0,a1,t),wide=[];for(let j=0;j<=6;j++){const t=T(j/6);wide.push(span(t,clamp(x)))}const W=t=>{const y=t*6,q=Math.min(5,y|0);return mix(wide[q],wide[q+1],y-q)};
   this.add({P,w:t=>Math.max(least,W(t)*kw),h:t=>{const v=H(T(t),x)*l*(env?env(T(t),x):1),w=Math.max(least,W(t)*kw);return Math.min(v,w*1.5)},a:clamp(a*mix(.7,1.15,r())),side:typeof side==='function'?side(x,r()):side,flat:flat*mix(.7,1.4,r()),cut,ends:e})}return this}
}
// ---------------------------------------------------------------- the field of heights
const STROKE_V=`uniform sampler2D T;out vec2 st;out vec2 hc;flat out vec4 k0;vec4 at(int i,int r){return texelFetch(T,ivec2(clamp(i,0,${K-1})*2+r,gl_InstanceID),0);}
vec4 cat(vec4 a,vec4 b,vec4 c,vec4 d,float f){return .5*(2.*b+(c-a)*f+(2.*a-5.*b+4.*c-d)*f*f+(3.*b-a-3.*c+d)*f*f*f);}
void main(){int q=gl_VertexID/6,c=gl_VertexID%6;float x=float(q+(c==1||c==2||c==4?1:0))/${SEG}.*${K-1}.,s=c==2||c==4||c==5?1.:-1.;int i=int(min(floor(x),${K-2}.));float f=x-float(i);vec4 A=cat(at(i-1,0),at(i,0),at(i+1,0),at(i+2,0),f),B=mix(at(i,1),at(i+1,1),f);k0=texelFetch(T,ivec2(${K*2},gl_InstanceID),0);st=vec2(x/${K-1}.,s);hc=B.xy;gl_Position=vec4((A.xy+A.zw*s)*2.-1.,0.,1.);}`
/* across a fold: a hollow that climbs to a narrow crest, the crest pressed a little (k0.y: how broad), then the other flank: as slow for a pipe, for a hanging bow a steep fall into the channel at its foot */
const STROKE_F=`in vec2 st;in vec2 hc;flat in vec4 k0;out vec4 o;void main(){float a=abs(k0.x),x=st.y*(k0.x<0.?-1.:1.),c=mix(0.,.34,a),q=k0.y,w=mix(1.,.66,a)*(1.-c),t=x<c?(x+1.)/(c+1.):1.-(x-c)/w,r=min(.85,q/(x<c?c+1.:w));t=clamp(t,0.,1.);
 /* the flank: hollow at its foot, straight in the middle; over the crest a round of its own */float f=pow(t,x<c?1.75:mix(1.75,1.45,a)),m=1.-r;if(t>m){float k=pow(m,1.6),s=1.6*pow(m,.6),y=(t-m)/r;f=k+s*r*(y-.5*y*y);}else f=pow(t,1.6);f/=pow(m,1.6)+.8*pow(m,.6)*r;
 float e=(x-(c+w+.03))/.12,h=hc.x*f*10.,g=hc.x*hc.y*a*exp(-e*e)*10.*smoothstep(1.,.88,x);h*=h;g*=g;o=vec4(h*h,g*g,0,0);}`
const FIELD=`uniform sampler2D t;out vec4 o;float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 q){vec2 i=floor(q),f=q-i;f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y)-.5;}
uniform vec4 size;void main(){vec4 v=texelFetch(t,ivec2(gl_FragCoord.xy),0);float h=sqrt(sqrt(v.r))*.1,c=sqrt(sqrt(v.g))*.1;c*=exp(-h*h/.0036);vec2 p=gl_FragCoord.xy/vec2(textureSize(t,0))*size.xy;/* no plane between two folds is quite even */h+=.012*vn(p*2.1+size.z)+.006*vn(p*5.3+size.z);o=vec4(h-c,clamp(c*9.,0.,1.),0,1);}`
// ---------------------------------------------------------------- the sheet
/* drawn as a smooth sheet through the places (a cubic B-spline), seven faces to each */
const SHOW_V=(SEE,FINE)=>SEE+`uniform sampler2D P,F;uniform vec4 free_,fade_;uniform vec2 hem;uniform float flip_,drop_,over_;uniform vec4 size;out vec4 a;out vec3 wp;out vec2 uv_;
vec4 w4(float f){float g=1.-f;return vec4(g*g*g,3.*f*f*f-6.*f*f+4.,3.*g*g*g-6.*g*g+4.,f*f*f)/6.;}vec4 d4(float f){float g=1.-f;return vec4(-g*g,3.*f*f-4.*f,-3.*g*g+4.*g,f*f)*.5;}
void main(){ivec2 n=textureSize(P,0),N=(n-1)*${FINE}+3,g=ivec2(gl_VertexID%N.x,gl_VertexID/N.x);vec2 t0=(vec2(g)-1.)/float(${FINE}),t=clamp(t0,vec2(0),vec2(n-1));bool rim=t0!=t;ivec2 i=min(ivec2(floor(t)),n-2);vec2 f=t-vec2(i);vec4 wx=w4(f.x),wy=w4(f.y),dx=d4(f.x),dy=d4(f.y);vec3 p=vec3(0),pu=vec3(0),pv=vec3(0);
 for(int k=0;k<4;k++)for(int j=0;j<4;j++){ivec2 q0=i+ivec2(j-1,k-1),q=clamp(q0,ivec2(0),n-1);vec4 s=texelFetch(P,q,0);/* beyond its edge the sheet goes on straight */if(q!=q0){vec4 s2=texelFetch(P,clamp(2*q-q0,ivec2(0),n-1),0);s.xyz=2.*s.xyz-s2.xyz;}float w=wx[j]*wy[k];p+=s.xyz*w;pu+=s.xyz*dx[j]*wy[k];pv+=s.xyz*wx[j]*dy[k];}
 vec3 m=cross(pv,pu)*flip_;float l=length(m);m=l>1e-9?m/l:vec3(0,0,1);vec2 uv=t/vec2(n-1);float u=textureLod(F,uv,0.).r;/* an edge that lies under another cloth: folds and all go down there */vec4 fd=vec4(uv.x,1.-uv.x,uv.y,1.-uv.y)*size.xxyy;float kf=1.;for(int i=0;i<4;i++)if(fade_[i]>0.)kf*=smoothstep(0.,fade_[i],fd[i]);p+=m*(rim?-drop_:u*kf-.13*(1.-kf));wp=p;uv_=uv;vec3 v=see(p);a=vec4(v.z,(Rm*m).z,u,0);gl_Position=clip(v);gl_Position.z-=over_*.08;}`
const SHOW_F=(SEE,GONE)=>SEE+`in vec4 a;in vec3 wp;in vec2 uv_;uniform sampler2D F;uniform vec3 mat;uniform vec4 free_,size;uniform vec2 hem;layout(location=0)out vec4 o;layout(location=1)out vec4 z;void main(){float nz=a.y;`+GONE+`vec2 F0=textureLod(F,uv_,0.).rg;
 /* a hem is turned over and sewn: a band with a round edge and the furrow of its seam */float e=min(min(free_.x>0.?uv_.x*size.x:9.,free_.y>0.?(1.-uv_.x)*size.x:9.),min(free_.z>0.?uv_.y*size.y:9.,free_.w>0.?(1.-uv_.y)*size.y:9.)),r=clamp(e/hem.x,0.,1.),b=e/hem.y,hm=e<9.?hem.x*.9*(1.-smoothstep(.85,1.,b))*sqrt(max(0.,1.-(1.-r)*(1.-r)))-.35*hem.x*exp(-pow((b-1.05)/.13,2.)):0.;
 o=vec4(a.x+(F0.r-a.z+hm)*max(.3,nz));z=vec4(mat.x,F0.g*.5,mat.y,0.);}`
const FINE=7
SI.stoneCloth=(b,S,{p,W,H,folds,free=[0,0,1,1],hem=[.03,.09],drop=.12,fade=[0,0,0,0],over=0,zone=4,rough=1,flip=1,seed=1})=>{const X=SI.px,q=new Folds(p,W,H,seed);folds?.(q);const mean=f=>{let s=0;for(let k=0;k<7;k++)s+=f(k/6);return s/7},d=(a,c)=>Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2]),long=(f)=>{let s=0,a=f(0);for(let i=1;i<=12;i++){const c=f(i/12);s+=d(a,c);a=c}return s},size=[mean(v=>long(t=>q.at(t,v))),mean(u=>long(t=>q.at(u,t))),seed%61,0];
 const A=new Float32Array(W*H*4);for(let i=0;i<W*H;i++){A[i*4]=p[i*3];A[i*4+1]=p[i*3+1];A[i*4+2]=p[i*3+2];A[i*4+3]=1}const P=X.up(A,W,H,'rgba32f'),t=X.tmp(SIZE,SIZE,'rg16f',{clear:true}),F=X.tmp(SIZE,SIZE,'rg16f',{linear:true}),n=q.list.length;G.pass('out vec4 o;void main(){o=vec4(0);}',{to:t});
 if(n){const a=new Float32Array(n*ROW*4);q.list.forEach((f,j)=>{a.set(f.o,j*ROW*4);a.set(f.k,(j*ROW+K*2)*4)});const T=X.up(a,ROW,n,'rgba32f');G.draw(STROKE_V,STROKE_F,{to:t,in:{T},mode:'tris',n:SEG*6,times:n,blend:'add'});X.give(T)}
 G.pass(FIELD,{to:F,in:{t},set:{size}});b.sheetOf(SHOW_V,SHOW_F,{P,F},{mat:[zone,rough,0],hem,flip_:flip,drop_:drop,over_:over,free_:free,fade_:fade,size},[(W-1)*FINE+3,(H-1)*FINE+3],FINE);X.give(P,t,F);return q}
}
