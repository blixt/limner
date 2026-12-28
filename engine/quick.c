/* Loops over whole pictures as WebAssembly: what paper, print and age do to every pixel of a sheet (quick.js says who asks for what). The same sums in the same order as the JavaScript they stand in for, doubles in between
   and floats in memory, so that both give the same numbers to the last bit. Exponentials, sines and powers are the browser's own (import m). Built by tools/build-kernel.cjs into quick-bytes.js. */
#include <wasm_simd128.h>
#include "threads.h"
#define EXPORT(n) __attribute__((export_name(n)))
#define MATH(n) __attribute__((import_module("m"),import_name(#n)))
typedef unsigned char u8;typedef v128_t V;typedef float*restrict F;typedef const float*restrict CF;
MATH(exp) double m_exp(double);MATH(cos) double m_cos(double);MATH(sin) double m_sin(double);MATH(log) double m_log(double);MATH(pow) double m_pow(double,double);MATH(atan2) double m_atan2(double,double);MATH(tanh) double m_tanh(double);
extern u8 __heap_base;
EXPORT("base") int base(void){return (int)&__heap_base;}
/* The hands (threads.h). turn counts the jobs, and is what the others sleep on; next: the piece nobody has taken yet; busy: how many others are at it; job: a job is not over before the last of them is ready, and until then a share() inside it is done by whoever asks. */
static struct{_Atomic int turn,next,open,busy,job;int end,step,hands;Work f;}J;
void*_NSConcreteStackBlock[32],*_NSConcreteGlobalBlock[32];/* what the compiler wants of a block; nobody looks at it */
#define SEQ __ATOMIC_SEQ_CST
static void take(void){for(;;){const int a=__c11_atomic_fetch_add(&J.next,J.step,SEQ);if(a>=J.end)return;const int b=a+J.step;J.f(a,b<J.end?b:J.end);}}
EXPORT("serve") void serve(void){int seen=0;for(;;){const int t=J.turn;if(t==seen){__builtin_wasm_memory_atomic_wait32((int*)&J.turn,seen,-1);continue;}seen=t;__c11_atomic_fetch_add(&J.busy,1,SEQ);if(J.open)take();__c11_atomic_fetch_sub(&J.busy,1,SEQ);}}
EXPORT("hire") void hire(int n){J.hands=n;}int hands(void){return J.hands;}
void share(int n,int step,Work f){if(step<1)step=1;if(!J.hands||n<=step||J.job){if(n>0)f(0,n);return;}J.job=1;J.end=n;J.step=step;J.f=f;J.next=0;J.open=1;J.turn++;__builtin_wasm_memory_atomic_notify((int*)&J.turn,J.hands);take();J.open=0;while(J.busy);J.job=0;}
static inline double root(double v){return __builtin_sqrt(v);}static inline double mag(double v){return __builtin_fabs(v);}static inline double fl(double v){return __builtin_floor(v);}static inline double ce(double v){return __builtin_ceil(v);}
static inline double lo2(double a,double b){return a<b?a:b;}static inline double hi2(double a,double b){return a>b?a:b;}static inline int imin(int a,int b){return a<b?a:b;}static inline int imax(int a,int b){return a>b?a:b;}
static inline double clamp(double v,double a,double b){return v<a?a:v>b?b:v;}static inline double c01(double v){return v<0?0:v>1?1:v;}
static inline double smooth(double a,double b,double v){const double t=c01((v-a)/(b-a));return t*t*(3-2*t);}
/* Math.hypot as V8 has it: the largest is taken out, and the squares are summed with what rounding loses. */
static inline double hypot2(double a,double b){a=mag(a);b=mag(b);const double m=a>b?a:b;if(m==0)return 0;double n=a/m,s=n*n,c=(s-0)-s;n=b/m;const double k=n*n-c,p=s+k;return root(p)*m;}
/* Chance as SI.random gives it. */
typedef struct{int z;}Rnd;
static inline double rnd(Rnd*r){unsigned z=(unsigned)r->z+0x6D2B79F5u;r->z=(int)z;unsigned t=(z^z>>15)*(1u|z);t=(t+(t^t>>7)*(61u|t))^t;return (double)(t^t>>14)/4294967296.;}
static inline Rnd chance(unsigned seed){Rnd r={(int)(seed?seed:1)};return r;}
/* SI.noise2: t is its table of n by n. */
static inline double n2(CF t,int n,double x,double y){const double a=fl(x),b=fl(y);double u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const int m=n-1,i=(int)a&m,j=(int)b&m,k=(i+1)&m,l=(j+1)&m;return(t[j*n+i]*(1-u)+t[j*n+k]*u)*(1-v)+(t[l*n+i]*(1-u)+t[l*n+k]*u)*v;}
#define D2(a,b) wasm_f64x2_make(a,b)
static inline V up2(V f){return wasm_f64x2_promote_low_f32x4(f);}static inline V hi(V f){return wasm_i32x4_shuffle(f,f,2,3,2,3);}
static inline V down(V a,V b){return wasm_i32x4_shuffle(wasm_f32x4_demote_f64x2_zero(a),wasm_f32x4_demote_f64x2_zero(b),0,1,4,5);}
// ---------------------------------------------------------------- support.js
/* blur: three running means one after the other. p in place, q of the same size, t a row. */
EXPORT("blur") void blur(F p,F q,F t,int w,int h,int r,int passes){const double D=2*r+1;const int W=w-1,x1=imax(0,imin(w,r)),x2=imax(x1,w-r-1);
 for(int pass=0;pass<passes;pass++){share((h+1)/2,12,^(int from,int to){const V DD=wasm_f64x2_splat(D);int y=from*2;const int h_=imin(h,to*2);
  /* Two rows at a time. */
  for(;y+2<=h_;y+=2){const float*a=p+y*w,*b=a+w;float*u=q+y*w,*v=u+w;const V L=D2(a[0],b[0]),R=D2(a[W],b[W]);V s=wasm_f64x2_mul(L,wasm_f64x2_splat(r+1));for(int i=1;i<=r;i++){const int k=i<W?i:W;s=wasm_f64x2_add(s,D2(a[k],b[k]));}int x=0;
#define PUT {const V o=wasm_f32x4_demote_f64x2_zero(wasm_f64x2_div(s,DD));u[x]=wasm_f32x4_extract_lane(o,0);v[x]=wasm_f32x4_extract_lane(o,1);}
   for(;x<x1;x++){PUT const int i=x+r+1,k=i<W?i:W;s=wasm_f64x2_add(s,wasm_f64x2_sub(D2(a[k],b[k]),L));}
   for(;x<x2;x++){PUT s=wasm_f64x2_add(s,wasm_f64x2_sub(D2(a[x+r+1],b[x+r+1]),D2(a[x-r],b[x-r])));}
   for(;x<w;x++){PUT const int i=x-r,k=i>0?i:0;s=wasm_f64x2_add(s,wasm_f64x2_sub(R,D2(a[k],b[k])));}}
#undef PUT
  for(;y<h_;y++){const float*a=p+y*w;float*u=q+y*w;const double L=a[0],R=a[W];double s=L*(r+1);for(int i=1;i<=r;i++)s+=a[i<W?i:W];int x=0;for(;x<x1;x++){u[x]=(float)(s/D);const int i=x+r+1;s+=a[i<W?i:W]-L;}for(;x<x2;x++){u[x]=(float)(s/D);s+=(double)a[x+r+1]-a[x-r];}for(;x<w;x++){u[x]=(float)(s/D);const int i=x-r;s+=R-a[i>0?i:0];}}
  });/* down the columns, 64 of them at a time */share((w+63)/64,1,^(int from,int to){const V DF=wasm_f32x4_splat((float)D),RF=wasm_f32x4_splat((float)(r+1));const int x_=from*64,w_=imin(w,to*64);int x=x_;for(;x+4<=w_;x+=4)wasm_v128_store(t+x,wasm_f32x4_mul(wasm_v128_load(q+x),RF));for(;x<w_;x++)t[x]=q[x]*(float)(r+1);
  for(int i=1;i<=r;i++){const float*s=q+imin(h-1,i)*w;x=x_;for(;x+4<=w_;x+=4)wasm_v128_store(t+x,wasm_f32x4_add(wasm_v128_load(t+x),wasm_v128_load(s+x)));for(;x<w_;x++)t[x]+=s[x];}
  for(int j=0;j<h;j++){float*o=p+j*w;const float*u=q+imin(h-1,j+r+1)*w,*v=q+imax(0,j-r)*w;x=x_;
   for(;x+4<=w_;x+=4){const V T=wasm_v128_load(t+x),A=wasm_v128_load(u+x),B=wasm_v128_load(v+x);wasm_v128_store(o+x,wasm_f32x4_div(T,DF));wasm_v128_store(t+x,down(wasm_f64x2_add(up2(T),wasm_f64x2_sub(up2(A),up2(B))),wasm_f64x2_add(up2(hi(T)),wasm_f64x2_sub(up2(hi(A)),up2(hi(B))))));}
   for(;x<w_;x++){o[x]=t[x]/(float)D;t[x]=(float)(t[x]+((double)u[x]-v[x]));}}});}}
/* knit: the spline of field(). room: 5 w + nx numbers. */
EXPORT("knit") void knit(CF L,int nx,int w,int h,double cx,double cy,double ox,double oy,double amp,F out,float*restrict room){double*restrict W=(double*)(((int)(room+nx)+7)&~7);int*restrict at=(int*)(W+w*4);
 for(int x=0;x<w;x++){const double p=x/cx+ox,b=fl(p),t=p-b,u=1-t;at[x]=(int)b;double*z=W+x*4;z[0]=(float)(u*u*u/6);z[1]=(float)((3*t*t*t-6*t*t+4)/6);z[2]=(float)((3*u*u*u-6*u*u+4)/6);z[3]=(float)(t*t*t/6);}
 share(h,16,^(int from,int to){float row[nx];for(int y=from;y<to;y++){float*o=out+y*w;const double p=y/cy+oy,q=fl(p),t=p-q,u=1-t,a=u*u*u/6,b=(3*t*t*t-6*t*t+4)/6,c=(3*u*u*u-6*u*u+4)/6,d=t*t*t/6;const float*k0=L+(int)q*nx,*k1=k0+nx,*k2=k1+nx,*k3=k2+nx;int i=0;const V va=wasm_f64x2_splat(a),vb=wasm_f64x2_splat(b),vc=wasm_f64x2_splat(c),vd=wasm_f64x2_splat(d),vm=wasm_f64x2_splat(amp);
  for(;i+2<=nx;i+=2){const V s=wasm_f64x2_mul(vm,wasm_f64x2_add(wasm_f64x2_add(wasm_f64x2_add(wasm_f64x2_mul(va,up2(wasm_v128_load64_zero(k0+i))),wasm_f64x2_mul(vb,up2(wasm_v128_load64_zero(k1+i)))),wasm_f64x2_mul(vc,up2(wasm_v128_load64_zero(k2+i)))),wasm_f64x2_mul(vd,up2(wasm_v128_load64_zero(k3+i)))));wasm_v128_store64_lane(row+i,wasm_f32x4_demote_f64x2_zero(s),0);}
  for(;i<nx;i++)row[i]=(float)(amp*(a*k0[i]+b*k1[i]+c*k2[i]+d*k3[i]));
  int x=0;for(;x+2<=w;x+=2){const double*z=W+x*4;const V r0=wasm_v128_load(row+at[x]),r1=wasm_v128_load(row+at[x+1]),/* first two and last two of each */A=up2(wasm_i32x4_shuffle(r0,r1,0,4,1,5)),B=up2(wasm_i32x4_shuffle(r0,r1,1,5,0,0)),C=up2(wasm_i32x4_shuffle(r0,r1,2,6,0,0)),E=up2(wasm_i32x4_shuffle(r0,r1,3,7,0,0)),
    z0=wasm_v128_load(z),z1=wasm_v128_load(z+2),z2=wasm_v128_load(z+4),z3=wasm_v128_load(z+6),w0=wasm_i64x2_shuffle(z0,z2,0,2),w1=wasm_i64x2_shuffle(z0,z2,1,3),w2=wasm_i64x2_shuffle(z1,z3,0,2),w3=wasm_i64x2_shuffle(z1,z3,1,3),
    s=wasm_f64x2_add(wasm_f64x2_add(wasm_f64x2_add(wasm_f64x2_mul(w0,A),wasm_f64x2_mul(w1,B)),wasm_f64x2_mul(w2,C)),wasm_f64x2_mul(w3,E));wasm_v128_store64_lane(o+x,wasm_f32x4_demote_f64x2_zero(wasm_f64x2_add(up2(wasm_v128_load64_zero(o+x)),s)),0);}
  for(;x<w;x++){const double*z=W+x*4;const float*r=row+at[x];o[x]=(float)(o[x]+(z[0]*r[0]+z[1]*r[1]+z[2]*r[2]+z[3]*r[3]));}}});}
/* a += k b, times: a *= k, by: a /= d */
EXPORT("more") void more(F a,CF b,double k,int n){share(n,16384,^(int from,int to){const V K=wasm_f64x2_splat(k);int i=from;for(;i+4<=to;i+=4){const V x=wasm_v128_load(a+i),y=wasm_v128_load(b+i);wasm_v128_store(a+i,down(wasm_f64x2_add(up2(x),wasm_f64x2_mul(K,up2(y))),wasm_f64x2_add(up2(hi(x)),wasm_f64x2_mul(K,up2(hi(y))))));}for(;i<to;i++)a[i]=(float)(a[i]+k*b[i]);});}
EXPORT("part") void part(F a,double d,int n){share(n,16384,^(int from,int to){const V K=wasm_f64x2_splat(d);int i=from;for(;i+4<=to;i+=4){const V x=wasm_v128_load(a+i);wasm_v128_store(a+i,down(wasm_f64x2_div(up2(x),K),wasm_f64x2_div(up2(hi(x)),K)));}for(;i<to;i++)a[i]=(float)(a[i]/d);});}
EXPORT("clear") void clear(F a,double v,int n){const V k=wasm_f32x4_splat((float)v);int i=0;for(;i+4<=n;i+=4)wasm_v128_store(a+i,k);for(;i<n;i++)a[i]=(float)v;}
/* spread: mean and spread of every seventh. o: two doubles. */
EXPORT("spread") void spread(CF a,int n,int step,double*restrict o){double m=0,v=0;int c=0;for(int i=0;i<n;i+=step){m+=a[i];v+=(double)a[i]*a[i];c++;}m/=c;o[0]=m;o[1]=root(hi2(1e-12,v/c-m*m));}
/* even: every value equally common. room: 4097 doubles. */
EXPORT("even") void even(CF a,F out,int n,double*restrict c){const int B=4096;double ms[2];spread(a,n,7,ms);const double lo=ms[0]-5*ms[1],k=B/(10*ms[1]);for(int i=0;i<=B;i++)c[i]=0;for(int i=0;i<n;i+=2)c[(int)clamp((int)((a[i]-lo)*k),0,B-1)]++;double t=0;const int m=(n+1)/2;for(int i=0;i<B;i++){const double v=c[i];c[i]=(t+v/2)/m;t+=v;}for(int i=0;i<n;i++)out[i]=(float)c[(int)clamp((int)((a[i]-lo)*k),0,B-1)];}
EXPORT("shade") void shade(CF H,F s,int w,int h,double lx,double ly,double top){share(h,16,^(int from,int to){for(int y=from;y<to;y++){const int o=y*w,u=y?-w:0,d=y<h-1?w:0;
#define ONE(L,R) {const int i=o+x;const double v=H[i],l=v-H[L],t=v-H[i+u];s[i]=(float)(l*lx+t*ly+top*(l+t+2*v-H[R]-H[i+d]));}
  int x=0;ONE(i,w>1?i+1:i)x=1;const V X=wasm_f64x2_splat(lx),Y=wasm_f64x2_splat(ly),T=wasm_f64x2_splat(top),two=wasm_f64x2_splat(2);for(;x+4<w;x+=2){const int i=o+x;const V v=up2(wasm_v128_load64_zero(H+i)),l=wasm_f64x2_sub(v,up2(wasm_v128_load64_zero(H+i-1))),t=wasm_f64x2_sub(v,up2(wasm_v128_load64_zero(H+i+u))),
    e=wasm_f64x2_sub(wasm_f64x2_sub(wasm_f64x2_add(wasm_f64x2_add(l,t),wasm_f64x2_mul(two,v)),up2(wasm_v128_load64_zero(H+i+1))),up2(wasm_v128_load64_zero(H+i+d)));wasm_v128_store64_lane(s+i,wasm_f32x4_demote_f64x2_zero(wasm_f64x2_add(wasm_f64x2_add(wasm_f64x2_mul(l,X),wasm_f64x2_mul(t,Y)),wasm_f64x2_mul(T,e))),0);}
  for(;x<w;x++)ONE(i-1,x<w-1?i+1:i)}});
#undef ONE
 double ms[2];spread(s,w*h,7,ms);part(s,ms[1],w*h);}
static inline void dot(F f,int w,int h,double x,double y,double k){const double a=fl(x),b=fl(y);if(a<0||b<0||a>=w-1||b>=h-1)return;const double u=x-a,v=y-b;const int o=(int)b*w+(int)a;f[o]=(float)(f[o]+k*(1-u)*(1-v));f[o+1]=(float)(f[o+1]+k*u*(1-v));f[o+w]=(float)(f[o+w]+k*(1-u)*v);f[o+w+1]=(float)(f[o+w+1]+k*u*v);}
static void stroke(F f,int w,int h,const double*restrict P,int n,double width,double val){for(int i=1;i<n;i++){const double a=P[i*2-2],b=P[i*2-1],c=P[i*2],d=P[i*2+1],l=hypot2(c-a,d-b);const double m=hi2(1,ce(l*1.3)),k=val*width*l/m;for(int j=0;j<m;j++){const double t=(j+.5)/m;dot(f,w,h,a+(c-a)*t,b+(d-b)*t,k);}}}
EXPORT("stroke") void stroke_(F f,int w,int h,const double*restrict P,int n,double width,double val){stroke(f,w,h,P,n,width,val);}
/* fibres and husks of a paper; blue: 0 or the field of coloured ones. */
EXPORT("fibres") void fibres(F f,F blue,int w,int h,double px,unsigned seed,double fib,double husk,double speck,double area){Rnd r=chance(seed);const double many=fl(area*14*fib+.5),n=many<13000?many:13000;double P[14];
 for(int i=0;i<n;i++){const int plain=rnd(&r)<.2;double q=rnd(&r);q=2.2*q;q=q*rnd(&r);const double l=(.4+q)*px;double x=rnd(&r)*w,y=rnd(&r)*h,a=(rnd(&r)-.5)*2.8;P[0]=x;P[1]=y;const double b=(rnd(&r)-.5)*.9;for(int j=0;j<6;j++){a+=b+(rnd(&r)-.5)*.6;x+=m_cos(a)*l/6;y+=m_sin(a)*l/6;P[j*2+2]=x;P[j*2+3]=y;}
  const double g=rnd(&r)<.66?-1:.8,v=g*(plain?14+16*rnd(&r):4+7*rnd(&r));stroke(f,w,h,P,7,lo2(.9,.05*px),v);if(blue&&i%2){const double e=rnd(&r)<.6?1:-1;stroke(blue,w,h,P,7,lo2(1,.07*px),e*(3+6*rnd(&r)));}}
 const double m=fl(area*.10*husk*(.6+.8*rnd(&r))+.5),z=speck?speck:1;for(int i=0;i<m;i++){const double x=rnd(&r)*w,y=rnd(&r)*h,a=rnd(&r)*3.14;double q=.45*rnd(&r);q=q*rnd(&r);const double l=(.12+q)*root(z)*px;P[0]=x;P[1]=y;P[2]=x+m_cos(a)*l;P[3]=y+m_sin(a)*l;const double wd=lo2(1.4,.13*z*(.6+.6*rnd(&r))*px),v=-(14+16*rnd(&r))*z;stroke(f,w,h,P,2,wd,v);}}
/* The wires of the mould. row, col: the averaged lines of comb() with what is taken off; sx: how far a line has wandered at each place. chains may be 0. */
EXPORT("wires") void wires(F W,F C,CF cloud,int w,int h,int turn,CF row,int rn,double rm,CF col,int cn,double cm,const float*restrict sx,double lean,double laid,double chain){
#define AT(B,N,M,v) ({const double _z=(v)*8;const int _i=(int)_z;_i<0||_i>=N?0.:B[_i]-M;})
 share(h,16,^(int from,int to){for(int y=from,q=from*w;y<to;y++)for(int x=0;x<w;x++,q++){const double l=turn?AT(row,rn,rm,x+(double)sx[y]):AT(row,rn,rm,y+(double)sx[x]);W[q]=(float)(l*laid*(1+.35*clamp(cloud[q],-1.5,1.5)));if(C)C[q]=(float)((turn?AT(col,cn,cm,y+8+lean*x):AT(col,cn,cm,x+8+lean*y))*chain*(1+.35*l));}});}
#undef AT
/* H += wires * rib + chains * rib * .62 */
EXPORT("ribs") void ribs(F H,CF W,CF C,double rib,int n){share(n,16384,^(int from,int to){for(int i=from;i<to;i++)H[i]=(float)(H[i]+(W[i]*rib+(C?C[i]*rib*.62:0)));});}
EXPORT("tooth") void tooth(F T,CF H,CF fine,CF W,CF C,double ribs,int n){share(n,16384,^(int from,int to){for(int i=from;i<to;i++)T[i]=(float)(T[i]+(.30*H[i]+.25*fine[i]+(W?W[i]*ribs-(C?C[i]*.13:0):0)));});}
/* The colour of every pixel of a paper without a second sheet on it. K: rel k1 ck cb kf kr base[3] */
EXPORT("sheet") void sheet(F rgb,CF lit,CF cloud,CF bits,CF fine,CF blue,CF tusk,const double*restrict K,int n){const double rel=K[0],k1=K[1],ck=K[2],cb=K[3],kf=K[4],kr=K[5],b0=K[6],b1=K[7],b2=K[8];
 share(n,16384,^(int from,int to){for(int i=from,q=from*3;i<to;i++,q+=3){const double m=cloud[i],e=bits[i]<-32?-32:bits[i]>16?16:bits[i];double L=lit[i]*rel+m*ck+e+fine[i]*kf;if(tusk)L+=tusk[i];const double f=1+L*k1,d=e<0?e*k1:0;double R=f*(1-d*.35),G=f,B=f*(1+m*cb*k1+d*.45);if(blue){const double v=blue[i]*kr*.02;R*=1-v;G*=1-.25*v;B*=1+v*.8;}
  R*=b0;G*=b1;B*=b2;rgb[q]=(float)(R>1?1:R);rgb[q+1]=(float)(G>1?1:G);rgb[q+2]=(float)(B>1?1:B);}});}
/* agePaper: the toned edges. */
EXPORT("rims") void rims(F tk,int w,int h,double px,CF t,const double*restrict side,const double*restrict wide,double amp){share(h,16,^(int from,int to){for(int y=from,i=from*w;y<to;y++){double w1=0,w2=0;int got=0;for(int x=0;x<w;x++,i++){const double a=x/wide[0],b=(w-1-x)/wide[1],c=y/wide[2],d=(h-1-y)/wide[3];if(a>4&&b>4&&c>4&&d>4){const double z=fl(w-1-4*wide[1])-1;if(z>x)x=(int)z;i=y*w+x;continue;}
  if(!got){got=1;w1=.55+.9*n2(t,64,1,y/(30*px));w2=.55+.9*n2(t,64,9,y/(30*px));}double k=0;if(a<4)k+=side[0]*m_exp(-a/w1);if(b<4)k+=side[1]*m_exp(-b/w2);if(c<4)k+=side[2]*m_exp(-c/(.55+.9*n2(t,64,x/(30*px),3)));if(d<4)k+=side[3]*m_exp(-d/(.55+.9*n2(t,64,x/(30*px),7)));tk[i]=(float)(tk[i]+k*amp);}}});}
EXPORT("matline") void matline(F tk,int w,int h,double px,CF t,const double*restrict K,const double*restrict s){const double x0=K[0],x1=K[1],y0=K[2],y1=K[3],wide=K[4],tilt=K[5],k=K[6];share(h,16,^(int from,int to){for(int y=from,i=from*w;y<to;y++)for(int x=0;x<w;x++,i++){const double X=x+tilt*(y-h/2.),Y=y-tilt*(x-w/2.),d[4]={X-x0,x1-X,Y-y0,y1-Y};int j=0;for(int c=1;c<4;c++)if(d[c]<d[j])j=c;const double e=d[j];if(e>wide*7)continue;
 const double along=j<2?Y:X,u=s[j]*.82*smooth(.22,.66,n2(t,64,along/(31*px)+5,j*7+1)*.68+n2(t,64,along/(6*px)+5,j*7+3)*.32)*1.5;double z=0;if(e<0){z=e/(.35*px+.5);z=m_exp(-(z*z));}tk[i]=(float)(tk[i]+k*u*(e<0?-.22*smooth(0,-2*px,e)+3.1*z:3.1*m_exp(-e/wide)));}});}
/* halo of old oil round the ink */
EXPORT("halo") void halo(F tk,CF a,CF b,CF ink,double k,int n){share(n,16384,^(int from,int to){for(int i=from;i<to;i++)tk[i]=(float)(tk[i]+k*(a[i]*1.1+b[i]*1.3)*(1-.6*ink[i]));});}
EXPORT("tan") void tan_(F rgb,CF tk,int n){share(n,16384,^(int from,int to){for(int i=from,q=from*3;i<to;i++,q+=3){const double k=tk[i];if(k==0)continue;rgb[q]=(float)(rgb[q]*(1-.0115*k));rgb[q+1]=(float)(rgb[q+1]*(1-.0230*k));rgb[q+2]=(float)(rgb[q+2]*(1-.044*k));}});}
/* pastel under glass: the strip where the frame sat. f: specks. */
EXPORT("dust") void dust(F rgb,CF f,int w,int h,double px,CF t,const double*restrict e,double k,int wide){share(h,16,^(int from,int to){for(int y=from,i=from*w,q=i*3;y<to;y++)for(int x=0;x<w;x++,i++,q+=3){const double d=lo2(lo2(x/e[0],(w-1-x)/e[1]),lo2(y/e[2],(h-1-y)/e[3]));if(d<3&&!wide){const double g=.30*k*m_exp(-d*d*.9)*(.4+.9*n2(t,64,x/(5*px),y/(5*px)));rgb[q]=(float)(rgb[q]+(.50-rgb[q])*g);rgb[q+1]=(float)(rgb[q+1]+(.47-rgb[q+1])*g);rgb[q+2]=(float)(rgb[q+2]+(.41-rgb[q+2])*g);}
 if(f[i]){const double v=1+(double)f[i];rgb[q]=(float)(rgb[q]*v);rgb[q+1]=(float)(rgb[q+1]*v);rgb[q+2]=(float)(rgb[q+2]*v);}}});}
/* plateMark. K: X Y CW CH R b L tone emboss dirt I[3] film[3] */
EXPORT("plate") void plate(F rgb,F inside,CF wipe,int w,int h,double px,CF t,const double*restrict K){const double X=K[0],Y=K[1],CW=K[2],CH=K[3],R=K[4],b=K[5],L=K[6],tone=K[7],emboss=K[8],dirt=K[9],*I=K+10,*FM=K+13;
 share(h,16,^(int from,int to){for(int y=from,i=from*w;y<to;y++)for(int x=0;x<w;x++,i++){const double dx=mag(x-X-CW/2)-CW/2+R,dy=mag(y-Y-CH/2)-CH/2+R,d=(lo2(hi2(dx,dy),0)+hypot2(hi2(dx,0),hi2(dy,0))-R);if(d>5*b)continue;if(d<-3*b-2*px){const double t=tone*(.150+.042*clamp(wipe[i],-1.8,2.2));const int q=i*3;inside[i]=1;rgb[q]=(float)(rgb[q]*(1-t*(1-FM[0])));rgb[q+1]=(float)(rgb[q+1]*(1-t*(1-FM[1])));rgb[q+2]=(float)(rgb[q+2]*(1-t*(1-FM[2])));continue;}
  const double k=c01(.5-d);inside[i]=(float)k;const double sx=x-X-CW/2,sy=y-Y-CH/2,nx=hi2(dx,0)>hi2(dy,0)||dx>dy?(sx>0?1:sx<0?-1:sx):0,ny=nx!=0?0:(sy>0?1:sy<0?-1:sy),z=d/b,e=m_exp(-(z*z)),sh=(nx*.55+ny*.8)*e*3.6*emboss*L;double f=1+sh,u1=0,t2=0;
  if(k>0){u1=k*tone*(.150+.042*clamp(wipe[i],-1.8,2.2));const double u=nx!=0?y:x,v=nx!=0?nx+2:ny+6,p1=(d+.55*px)/(.5*px),p2=(d+.2*px)/(.18*px+.4),rim=(m_exp(-(p1*p1))*.6+.5*m_exp(-(p2*p2)))*dirt*(.35+.9*smooth(.25,.85,n2(t,64,u/(16*px),v)))*(.6+.7*n2(t,64,u/(1.1*px),v+20+d/(.5*px)));t2=hi2(0,rim)*.13;}
  const int q=i*3;for(int c=0;c<3;c++)rgb[q+c]=(float)(rgb[q+c]*f*(1-u1*(1-FM[c]))*(1-t2)+I[c]*t2);}});}
EXPORT("crackled") void crackled(F rgb,CF lines,double strength,double g0,double g1,double g2,int n){share(n,16384,^(int from,int to){const double g[3]={g0,g1,g2};for(int i=from,q=from*3;i<to;i++,q+=3){const double v=lines[i]*strength;if(v==0)continue;const double l=.3*rgb[q]+.59*rgb[q+1]+.11*rgb[q+2];
 if(v<0){const double k=lo2(1,-v)*smooth(.06,.62,l)*.72,d=lo2(1,-v)*(1-smooth(.08,.30,l))*.42;for(int c=0;c<3;c++)rgb[q+c]=(float)(rgb[q+c]+((g[c]*(.35+.65*rgb[q+c])-rgb[q+c])*k+(.30-rgb[q+c])*d));}else{const double k=1+v*.22*smooth(.1,.6,l);rgb[q]=(float)(rgb[q]*k);rgb[q+1]=(float)(rgb[q+1]*k);rgb[q+2]=(float)(rgb[q+2]*k);}}});}
/* varnish: three tables of 2 x 2049 floats. */
EXPORT("resin") void resin(F rgb,CF v,CF T,int n){share(n,16384,^(int from,int to){for(int i=from,q=from*3;i<to;i++){const double u=v[i];for(int c=0;c<3;c++,q++){const float*a=T+c*4098,*b=a+2049;double x=rgb[q];x=x<=0?0:x>=1?2047:x*2047;const int j=(int)x;const double f=x-j;rgb[q]=(float)(a[j]+((double)a[j+1]-a[j])*f+b[j]*u);}}});}
/* The photograph: relief, softness, noise, and the bytes of the picture. N: 65536 values of chance. H may be 0. out: rgba bytes. A clamped byte takes the nearest whole number, the even one of two. */
static inline int byte(double v){v=v*255+.5;return v<=0?0:v>=255?255:(int)__builtin_nearbyint(v);}
EXPORT("scan") void scan(CF rgb,CF H,CF N,u8*restrict out,int w,int h,double relief,double soft,double noise,double floor){const double e=soft*.8,c=1-4*e,low=floor*2,nn=noise*.55;
 share(h,16,^(int from,int to){int z=0;for(int y=0;y<from;y++)z=(z+w*(7919+(y&15)))&65535;for(int y=from,i=from*w,q=i*3;y<to;y++){const int u=y?-w*3:0,d=y<h-1?w*3:0;for(int x=0;x<w;x++,i++){const int l=x?-3:0,t=x<w-1?3:0;double f=1;if(H){const double s=(x?(double)H[i]-H[i-1]:0)*.42+(y?(double)H[i]-H[i-w]:0)*.62;f=(float)(1+relief*.020*(s/(1+mag(s)*.35)));}z=(z+7919+(y&15))&65535;const double g=N[z]*noise;
  for(int k=0;k<3;k++,q++){double v=(rgb[q]*c+((double)rgb[q+l]+rgb[q+t]+rgb[q+u]+rgb[q+d])*e)*f;if(v<low)v=floor+v*.5;out[i*4+k]=(u8)byte((float)(v+g+N[(z+k*20011+q)&65535]*noise*.55));}out[i*4+3]=255;}}});(void)nn;}
EXPORT("bytes") void bytes(CF rgb,u8*restrict out,int n){share(n,16384,^(int from,int to){for(int i=from,q=from*3;i<to;i++,q+=3){out[i*4]=(u8)byte(rgb[q]);out[i*4+1]=(u8)byte(rgb[q+1]);out[i*4+2]=(u8)byte(rgb[q+2]);out[i*4+3]=255;}});}
/* The k-th smallest of n numbers (they change places). */
static double kth(F a,int n,int k){int l=0,h=n-1;while(l<h){const float p=a[(l+h)>>1];int i=l,j=h;while(i<=j){while(a[i]<p)i++;while(a[j]>p)j--;if(i<=j){const float t=a[i];a[i]=a[j];a[j]=t;i++;j--;}}if(k<=j)h=j;else if(k>=i)l=i;else break;}return a[k];}
EXPORT("kth") double kth_(F a,int n,int k){return kth(a,n,k);}
/* Of every step-th pixel where of is one of the kinds in the set `in`: the value under which a share p of them lies; 0 without any. room: n / step numbers. */
EXPORT("level") double level(CF v,const u8*restrict of,int in,int n,int step,double p,F room){int c=0;for(int i=0;i<n;i+=step)if(in>>of[i]&1)room[c++]=v[i];return c?kth(room,c,(int)fl(c*p)):0;}
// ---------------------------------------------------------------- media-print.js
/* x to the power .45 from the table S. */
static inline double seen45(CF S,double x){if(x<=0)return 0;if(x<.004||x>=2)return m_pow(x,.45);const double q=x*4096;const int i=(int)q;return S[i]+((double)S[i+1]-S[i])*(q-i);}
/* mist: two running means in place. q: as large as a, t: a row. */
/* Rows from .. to (two at a time), then columns (64 at a time). Functions of their own, since the compiler now and then stumbles over so much in one block. */
static void sideways(CF a,F q,int w,int h,int r,double D,int from,int to){const int m1=imin(w,r),m2=imax(m1,w-1-r);const V DD=wasm_f64x2_splat(D);int y=from*2;const int h_=imin(h,to*2);
  for(;y+2<=h_;y+=2){const float*b=a+y*w,*c=b+w;float*u=q+y*w,*v=u+w;const V L=D2(b[0],c[0]),R=D2(b[w-1],c[w-1]);V s=wasm_f64x2_mul(L,wasm_f64x2_splat(r+1));for(int i=1;i<=r;i++){const int k=i<w?i:w-1;s=wasm_f64x2_add(s,D2(b[k],c[k]));}int x=0;
#define PUT {const V o=wasm_f32x4_demote_f64x2_zero(wasm_f64x2_mul(s,DD));u[x]=wasm_f32x4_extract_lane(o,0);v[x]=wasm_f32x4_extract_lane(o,1);}
   for(;x<m1;x++){PUT const int i=x+r+1,k=i<w?i:w-1;s=wasm_f64x2_add(s,wasm_f64x2_sub(D2(b[k],c[k]),L));}
   for(;x<m2;x++){PUT s=wasm_f64x2_add(s,wasm_f64x2_sub(D2(b[x+r+1],c[x+r+1]),D2(b[x-r],c[x-r])));}
   for(;x<w;x++){PUT const int i=x-r,k=i>0?i:0;s=wasm_f64x2_add(s,wasm_f64x2_sub(R,D2(b[k],c[k])));}}
#undef PUT
  for(;y<h_;y++){const float*b=a+y*w;float*u=q+y*w;const double L=b[0],R=b[w-1];double s=L*(r+1);for(int i=1;i<=r;i++)s+=b[i<w?i:w-1];int x=0;for(;x<m1;x++){u[x]=(float)(s*D);const int i=x+r+1;s+=b[i<w?i:w-1]-L;}for(;x<m2;x++){u[x]=(float)(s*D);s+=(double)b[x+r+1]-b[x-r];}for(;x<w;x++){u[x]=(float)(s*D);const int i=x-r;s+=R-b[i>0?i:0];}}}
static void downwards(F a,CF q,F t,int w,int h,int r,double D,int from,int to){const int x_=from*64,w_=imin(w,to*64);int x=x_;const V DD=wasm_f64x2_splat(D),RF=wasm_f32x4_splat((float)(r+1));for(;x+4<=w_;x+=4)wasm_v128_store(t+x,wasm_f32x4_mul(wasm_v128_load(q+x),RF));for(;x<w_;x++)t[x]=q[x]*(float)(r+1);
  for(int i=1;i<=r;i++){const float*s=q+(i<h?i:h-1)*w;x=x_;for(;x+4<=w_;x+=4)wasm_v128_store(t+x,wasm_f32x4_add(wasm_v128_load(t+x),wasm_v128_load(s+x)));for(;x<w_;x++)t[x]+=s[x];}
  for(int j=0;j<h;j++){float*o=a+j*w;const float*u=q+(j+r+1<h?j+r+1:h-1)*w,*v=q+(j>r?j-r:0)*w;x=x_;
   for(;x+4<=w_;x+=4){const V T=wasm_v128_load(t+x),A=wasm_v128_load(u+x),B=wasm_v128_load(v+x),c0=up2(T),c1=up2(hi(T));wasm_v128_store(o+x,down(wasm_f64x2_mul(c0,DD),wasm_f64x2_mul(c1,DD)));wasm_v128_store(t+x,down(wasm_f64x2_sub(wasm_f64x2_add(c0,up2(A)),up2(B)),wasm_f64x2_sub(wasm_f64x2_add(c1,up2(hi(A))),up2(hi(B)))));}
   for(;x<w_;x++){const double c=t[x];o[x]=(float)(c*D);t[x]=(float)(c+u[x]-v[x]);}}}
/* (not static: clang 23 stumbles over blocks in functions that it makes last) */
void mist(F a,int w,int h,int r,F q,F t){const double D=1./(2*r+1);for(int pass=0;pass<2;pass++){share((h+1)/2,12,^(int from,int to){sideways(a,q,w,h,r,D,from,to);});share((w+63)/64,1,^(int from,int to){downwards(a,q,t,w,h,r,D,from,to);});}}
EXPORT("mist") void mist_(F a,int w,int h,int r,F q,F t){mist(a,w,h,r,q,t);}
/* massed: the mean of v over a neighbourhood in the zones of the set `in` (and v's third number apart by step, from off). M: how crowded, made here when fresh. room: W * H + W numbers. */
EXPORT("massed") void massed(CF v,int step,int off,const u8*restrict zone,int in,int w,int w2,int x0,int y0,int W,int H,int r,F a,F M,int fresh,F q,F out){for(int y=0,i=0;y<H;y++)for(int x=0,o=(y+y0)*2*w+x0*2;x<W;x++,o+=2,i++){double s=0;int m=0;if(in>>zone[o]&1){s+=v[o*step+off];m++;}const int p=o+w+1;if(in>>zone[p]&1){s+=v[p*step+off];m++;}a[i]=(float)s;if(fresh)M[i]=m;}
 mist(a,W,H,r,q,q+W*H);if(fresh)mist(M,W,H,r,q,q+W*H);for(int y=0,i=0;y<H;y++)for(int x=0,o=(y+y0)*w2+x0;x<W;x++,i++,o++)if(M[i]>.004)out[o]=(float)((double)a[i]/M[i]);}
/* The box of every zone on the half grid: 7 times x0 y0 x1 y1. */
EXPORT("where") void where(const u8*restrict zone,int w,int w2,int h2,int*restrict b){for(int z=0;z<7;z++){b[z*4]=w2;b[z*4+1]=h2;b[z*4+2]=0;b[z*4+3]=0;}for(int y=0;y<h2;y++)for(int x=0,o=y*2*w;x<w2;x++,o+=2)for(int k=0;k<2;k++){int*l=b+zone[k?o+w+1:o]*4;if(x<l[0])l[0]=x;if(y<l[1])l[1]=y;if(x>=l[2])l[2]=x+1;if(y>=l[3])l[3]=y+1;}}
EXPORT("bypiece") void bypiece(CF v,int step,int off,const u8*restrict zone,const u8*restrict of,int id,int w,int w2,int X,int Y,int W,int H,int R,F a,F b,F q,F out){for(int i=0;i<W*H;i++)a[i]=b[i]=0;for(int y=0,i=0;y<H;y++)for(int x=0,k=(y+Y)*w2+X,o=(y+Y)*2*w+X*2;x<W;x++,i++,k++,o+=2)if(of[k]==id){const int p=zone[o]==4?o:o+w+1;a[i]=v[p*step+off];b[i]=1;}
 mist(a,W,H,R,q,q+W*H);mist(b,W,H,R,q,q+W*H);for(int y=0,i=0;y<H;y++)for(int x=0,k=(y+Y)*w2+X;x<W;x++,i++,k++)if(of[k]==id)out[k]=(float)((double)a[i]/b[i]);}
/* What every pixel is. K: the numbers of skin eye glass hair fur. */
EXPORT("zones") void zones(CF mask,const u8*restrict kind,const u8*restrict part,u8*restrict zone,int n,int w,const int*restrict K,double brow){int last=0;for(int o=0;o<n;o++){if(mask[o]<.5){last=0;continue;}const int k=kind[o],p=part[o];if(k==K[2]&&p!=2){zone[o]=(u8)last;continue;}last=k==K[0]?1:k==K[1]||(k==K[2]&&p==2)?2:k==K[3]?(p==5?6:p==4&&(double)o/w<brow?5:3):k==K[4]?3:4;zone[o]=(u8)last;}}
EXPORT("lights") void lights(const u8*restrict zone,CF light,CF lit,CF S,double top,F V_,F shade,int n){share(n,16384,^(int from,int to){for(int o=from,q=from*3;o<to;o++,q+=3){if(!zone[o]){V_[o]=1;shade[o]=1;continue;}const double l=light[o]/top;shade[o]=(float)seen45(S,lo2(1.25,l));const double y=.3*lit[q]+.59*lit[q+1]+.11*lit[q+2];V_[o]=zone[o]==1?shade[o]:(float)seen45(S,lo2(1.3,y/(top*.72)));}});}
EXPORT("owns") void owns(const u8*restrict zone,CF alb,CF S,F own,int n){share(n,16384,^(int from,int to){for(int o=from,q=from*3;o<to;o++,q+=3)if(zone[o]>2)own[o]=(float)seen45(S,lo2(1.2,(.3*alb[q]+.59*alb[q+1]+.11*alb[q+2])/.72));});}
EXPORT("halves") void halves(const u8*restrict zone,u8*restrict z2,int w,int w2,int h2){share(h2,16,^(int from,int to){for(int y=from;y<to;y++)for(int x=0;x<w2;x++){const int o=(y*2)*w+x*2;const u8 a=zone[o]?zone[o]:zone[o+1]?zone[o+1]:zone[o+w]?zone[o+w]:zone[o+w+1];z2[y*w2+x]=a;}});}
EXPORT("twice") void twice(const u8*restrict zone,CF tan,F c2,F s2,int n){share(n,16384,^(int from,int to){for(int o=from;o<to;o++)if(zone[o]==3||zone[o]==5){const double x=tan[o*2],y=tan[o*2+1];c2[o]=(float)(x*x-y*y);s2[o]=(float)(2*x*y);}});}
/* tidy: g is how much hair lies round a place of the half grid. */
EXPORT("hairy") void hairy(const u8*restrict zone,F f,int w,int w2,int h2){share(h2,16,^(int from,int to){for(int y=from;y<to;y++)for(int x=0;x<w2;x++){const int o=y*2*w+x*2;f[y*w2+x]=(float)(((zone[o]==3)+(zone[o+1]==3)+(zone[o+w]==3)+(zone[o+w+1]==3))/4.);}});}
EXPORT("tidy") void tidy(u8*restrict zone,CF g,int w,int h,int w2,int h2){for(int y=2;y<h-2;y++)for(int x=2,o=y*w+2;x<w-2;x++,o++){const int z=zone[o];const double v=g[imin(h2-1,y>>1)*w2+imin(w2-1,x>>1)];if((z<2||z==4)&&v>.52)zone[o]=3;else if(z==3&&v<.40){int a=0,b=0,c=0;for(int j=-6;j<=6;j+=3)for(int i=-6;i<=6;i+=3){const int q=zone[imax(0,imin(h-1,y+j))*w+imax(0,imin(w-1,x+i))];if(q==0)a++;else if(q==1)b++;else if(q==4)c++;}zone[o]=a>=b&&a>=c?0:b>=c?1:4;}}}
/* calmFlesh. K: hu[3] k[3] lum side hid */
static inline double bump(double x,double y,double px,double py,double rx,double ry){const double u=(x-px)/rx,v=(y-py)/ry,d=u*u+v*v;return d>6?0:m_exp(-d);}
static double planes(double x,double y){const double ax=mag(x);return-.13*bump(ax,y,.30,7.395,.17,.055)-.13*bump(ax,y,.150,7.31,.05,.11)-.10*bump(ax,y,.32,7.17,.15,.045)-.22*bump(x,y,.120,7.08,.045,.20)-.08*bump(x,y,-.120,7.03,.04,.16)-.16*bump(ax,y,.185,6.92,.03,.06)-.18*bump(x,y,0,6.835,.13,.030)-.12*bump(x,y,.08,6.78,.09,.05)-.16*bump(x,y,.02,6.455,.14,.036)-.10*bump(ax,y,.27,6.62,.05,.06)-.14*bump(x,y,.47,6.80,.15,.26)-.09*bump(x,y,-.52,6.74,.11,.22)-.13*bump(x,y,.56,7.60,.12,.26)-.09*bump(x,y,-.60,7.62,.09,.22)+.07*bump(x,y,-.13,7.72,.24,.14)+.10*bump(x,y,-.012,7.12,.030,.16)+.14*bump(x,y,-.03,6.945,.04,.03)+.07*bump(x,y,-.38,7.08,.13,.07)+.07*bump(x,y,-.05,6.30,.11,.07)+.06*bump(x,y,-.03,6.555,.10,.02);}
static inline double mixd(double a,double b,double t){return a+(b-a)*t;}
EXPORT("necks") void necks(const u8*restrict zone,CF rest,CF nor,const double*restrict hu,u8*restrict under,F soft,int w,int h,int w2,int h2,F m,F c,F q){for(int i=0;i<w2*h2;i++)m[i]=c[i]=0;for(int y=0,i=0;y<h2;y++)for(int x=0;x<w2;x++,i++){const int o=y*2*w+x*2;if(zone[o]!=1)continue;const int p=o*3;const double X=mag(rest[p]),Y=rest[p+1],Z=rest[p+2],dn=nor[p]*hu[0]+nor[p+1]*hu[1]+nor[p+2]*hu[2];c[i]=1;if(Y<6.155+.70*m_pow(X/.72,2.2)||(Y<6.72&&Z<.50)||(Y<6.25+.34*X&&Z<1.41-.42*X)||(dn<-.80&&Y<6.40&&X<.42))m[i]=1;}
 mist(m,w2,h2,6,q,q+w2*h2);mist(c,w2,h2,6,q,q+w2*h2);share(h,16,^(int from,int to){for(int y=from,o=from*w;y<to;y++)for(int x=0;x<w;x++,o++)if(zone[o]==1){const int i=imin(h2-1,y>>1)*w2+imin(w2-1,x>>1);const double v=m[i]/hi2(c[i],1e-4);if(v>.5)under[o]=1;soft[o]=(float)smooth(.12,.88,v);}});}
EXPORT("calm") double calm(const u8*restrict zone,CF rest,CF nor,CF key,CF light,CF far,CF near,const u8*restrict under,CF soft,CF S,const double*restrict K,F form,F plain,F hist,int w,int h,int w2,int h2){const double k0=K[3],k1=K[4],k2=K[5],lum=K[6],side=K[7];const int hid=K[8]!=0;
 share(h,16,^(int from,int to){for(int y=from,o=from*w;y<to;y++)for(int x=0;x<w;x++,o++){const int z=zone[o];if(!(z==1||z==2||z==5||z==6))continue;const int q=o*3;const double nl=nor[q]*k0+nor[q+1]*k1+nor[q+2]*k2;const int i=imin(h2-1,y>>1)*w2+imin(w2-1,x>>1);double plane=1;if(z==1&&!hid&&!under[o]&&rest[q+2]>.75)plane+=planes(rest[q]*side,rest[q+1])*smooth(.75,1.1,rest[q+2]);else if(z==2)plane=.94;
  const double direct=lum*hi2(0,(nl+.18)/1.3924)*key[o],room=hi2(.05,light[o]-direct),seen=mixd(far[i],near[i],mixd(.25,.6,soft[o]));form[o]=(float)((lum*hi2(0,(nl+.42)/1.42)*mixd(mixd(.66,.46,soft[o]),1,smooth(.05,.85,seen))+room*1.15+.16*hi2(0,-nl))*plane);if(z==1)plain[o]=(float)seen45(S,lo2(1.25,form[o]/plane/1.7));}});
 int c=0;for(int o=0;o<w*h;o+=7)if(zone[o]==1)hist[c++]=form[o];return c?kth(hist,c,(int)fl(c*.94)):0;}
EXPORT("chins") void chins(CF soft,CF U,F form,int w,int h,int w2,int h2){share(h,16,^(int from,int to){for(int y=from,o=from*w;y<to;y++)for(int x=0;x<w;x++,o++)if(soft[o]>.02){const double v=U[imin(h2-1,y>>1)*w2+imin(w2-1,x>>1)];form[o]=(float)mixd(form[o],hi2(v,.26),.8*soft[o]);}});}
EXPORT("shades") void shades(CF form,F shade,double top,int n){share(n,16384,^(int from,int to){for(int o=from;o<to;o++)if(form[o]!=0)shade[o]=(float)root(lo2(1.25,form[o]/top));});}
/* contours: which border lies between two pixels. */
typedef struct{const u8*zone,*part,*kind;const float*D,*rest,*small;int w,w2,h2,hid;double jump;}Edge;
static inline int border(const Edge*E,int p,int q,int pp,int qq){const u8*zone=E->zone;const float*D=E->D;const int a=zone[p],b=zone[q];if(a==b){if(!a||a==2||a==3||a>4||(a==1&&E->hid))return 0;const double d=mag((double)D[p]-D[q]);const int other=a==4&&(E->part[p]!=E->part[q]||E->kind[p]!=E->kind[q]);
  if(d<E->jump*(other?.5:1)){if(other)return 6;if(!(a==4&&d>.016&&E->small))return 0;const int y=p/E->w,x=p%E->w;return E->small[imin(E->h2-1,y>>1)*E->w2+imin(E->w2-1,x>>1)]>.3?3:0;}
  if(a==1&&d<.16){const double x=mag(E->rest[p*3]),y=E->rest[p*3+1];if(x>.07&&x<.27&&y>6.80&&y<7.04)return 0;}const double s=hi2(zone[pp]==a?mag((double)D[pp]-D[p]):0,zone[qq]==a?mag((double)D[qq]-D[q]):0);return d>E->jump+s*1.35?3:other?6:0;}
 if(a>4||b>4||a==2||b==2)return 0;if(a==3||b==3){const int c=a==3?b:a;return c==0?4:c==1?5:7;}return a&&b?2:1;}
EXPORT("borders") void borders(const u8*zone,const u8*part,const u8*kind,const float*D,const float*rest,const float*small,int w,int h,int w2,int h2,int hid,double jump,u8*restrict eh,u8*restrict ev){const Edge E={zone,part,kind,D,rest,small,w,w2,h2,hid,jump};const int W=w+1;
 share(h-1,16,^(int from,int to){for(int y=from+1;y<=to;y++){for(int x=1;x<w-1;x++){const int q=y*w+x,p=q-w;if(zone[p]==0&&zone[q]==0)continue;const int k=border(&E,p,q,y>1?p-w:p,y<h-1?q+w:q);if(k)eh[y*W+x]=(u8)k;}
  if(y<h-1)for(int x=1;x<w;x++){const int q=y*w+x,p=q-1;if(zone[p]==0&&zone[q]==0)continue;const int k=border(&E,p,q,x>1?p-1:p,x<w-1?q+1:q);if(k)ev[y*W+x]=(u8)k;}}});}
/* creases: how deep a valley is (over a, half the least asked for), and how it lies. */
EXPORT("valleys") void valleys(CF f,F L,F A,int w2,int h2,double least){share(h2-4,16,^(int from,int to){for(int y=from+2;y<to+2;y++)for(int x=2;x<w2-2;x++){const int o=y*w2+x;const double c=f[o]*2.,xx=((double)f[o+2]+f[o-2]-c)*.25,yy=((double)f[o+2*w2]+f[o-2*w2]-c)*.25,xy=((double)f[o+w2+1]+f[o-w2-1]-f[o+w2-1]-f[o-w2+1])*.25,m=(xx+yy)/2;
 if(m+mag((xx-yy)/2)+mag(xy)<=least-1e-9)continue;const double l=m+hypot2((xx-yy)/2,xy);if(l<=least)continue;L[o]=(float)l;A[o]=(float)(.5*m_atan2(2*xy,xx-yy));}});}
/* a piece of a stroke whose width changes */
EXPORT("piece") void piece(F a,int w,int h,double x0,double y0,double r0,double x1,double y1,double r1,double k){const double R=(r0>r1?r0:r1)+.6,dx=x1-x0,dy=y1-y0,e=dx*dx+dy*dy,l=1/(e!=0?e:1e-9);const int xa=(int)hi2(0,fl((x0<x1?x0:x1)-R)),xb=(int)lo2(w-1,ce((x0>x1?x0:x1)+R)),ya=(int)hi2(0,fl((y0<y1?y0:y1)-R)),yb=(int)lo2(h-1,ce((y0>y1?y0:y1)+R));
 for(int y=ya;y<=yb;y++){const double py=y+.5-y0;for(int x=xa,o=y*w+xa;x<=xb;x++,o++){const double px=x+.5-x0;double t=(px*dx+py*dy)*l;t=t<0?0:t>1?1:t;const double ex=px-t*dx,ey=py-t*dy,r=r0+(r1-r0)*t;double c=r+.5-root(ex*ex+ey*ey);if(c<=0)continue;if(c>1)c=1;if(c>2*r)c=2*r;c*=k;if(c>a[o])a[o]=(float)c;}}}
/* ink: many of them at once, in the order they came; nine numbers each, x0 y0 r0 x1 y1 r1 k and room for the rows they touch. */
EXPORT("ink") void ink(F a,int w,int h,double*restrict L,int n){for(int i=0;i<n;i++){double*P=L+i*9;const double R=hi2(P[2],P[5])+.6;P[7]=hi2(0,fl(lo2(P[1],P[4])-R));P[8]=lo2(h-1,ce(hi2(P[1],P[4])+R));}
 share(h,32,^(int from,int to){for(int i=0;i<n;i++){const double*P=L+i*9;if(P[7]>=to||P[8]<from)continue;const double x0=P[0],y0=P[1],r0=P[2],x1=P[3],y1=P[4],r1=P[5],k=P[6],R=hi2(r0,r1)+.6,dx=x1-x0,dy=y1-y0,e=dx*dx+dy*dy,l=1/(e!=0?e:1e-9);const int xa=(int)hi2(0,fl(lo2(x0,x1)-R)),xb=(int)lo2(w-1,ce(hi2(x0,x1)+R)),ya=imax(from,(int)P[7]),yb=imin(to-1,(int)P[8]);
  for(int y=ya;y<=yb;y++){const double py=y+.5-y0;for(int x=xa,o=y*w+xa;x<=xb;x++,o++){const double px=x+.5-x0;double t=(px*dx+py*dy)*l;t=t<0?0:t>1?1:t;const double ex=px-t*dx,ey=py-t*dy,r=r0+(r1-r0)*t;double c=r+.5-root(ex*ex+ey*ey);if(c<=0)continue;if(c>1)c=1;if(c>2*r)c=2*r;c*=k;if(c>a[o])a[o]=(float)c;}}}});}

// ---------------------------------------------------------------- face.js
static inline double gauss(double d){return m_exp(-d*d);}
static inline u8 u8c(double v){return v>0?v<255?(u8)__builtin_nearbyint(v):255:0;}/* as an Uint8ClampedArray takes it */
static inline double round5(double v){const double c=ce(v);return c-.5>v?c-1:c;}/* Math.round */
/* press: one line into the height field f of n x n. Q: its points in pixels, M pieces; best and t: room, 9 where nothing is, and left so. */
EXPORT("press") void press(F f,F best,F t,int n,const double*restrict Q,int M,double kx,double ky,double rx,double ry,int x0,int x1,int y0,int y1,double width,double puff,double depth,double e0,double e1,double rough,double ph){
 const int big=(double)(x1-x0)*(y1-y0)>3e4;share(y1-y0+1,big?imax(8,(y1-y0)/12):1<<30,^(int from,int to){const int Y0=y0+from,Y1=y0+to-1;for(int k=0;k<M;k++){const double ax=Q[k*2],ay=Q[k*2+1],bx=Q[k*2+2],by=Q[k*2+3],ex=(bx-ax)*kx,ey=(by-ay)*ky;double L=ex*ex+ey*ey;if(!(L!=0))L=1e-9;const int j0=(int)hi2(Y0,fl(lo2(ay,by)-ry)),j1=(int)lo2(Y1,ce(hi2(ay,by)+ry)),i0=(int)hi2(x0,fl(lo2(ax,bx)-rx)),i1=(int)lo2(x1,ce(hi2(ax,bx)+rx));
  for(int j=j0;j<=j1;j++){float*B=best+j*n,*T=t+j*n;const double py=(j-ay)*ky;for(int i=i0;i<=i1;i++){const double px=(i-ax)*kx,h=c01((px*ex+py*ey)/L),u=px-ex*h,v=py-ey*h,b=mag(B[i]);if((u*u+v*v)*.999999>b*b)continue;const double d=hypot2(u,v);if(d<b){const double q=ex*py-ey*px>=0?d:-d;B[i]=(float)(q!=0?q:1e-6);T[i]=(float)((k+h)/M);}}}}
 const double pa=mag(puff),ps=puff<0?-1:1;for(int j=Y0;j<=Y1;j++)for(int i=x0;i<=x1;i++){const int o=j*n+i;const double d=best[o];if(d==9)continue;best[o]=9;const double q=t[o],a=smooth(0,e0,q)*smooth(1,1-e1,q);if(a==0)continue;const double e=a*(1-rough*(.5+.5*m_sin(q*9+ph)*m_cos(q*5.3+ph*.7)));if(e<=0)continue;double h=-gauss(d/width);if(puff!=0){const double g=d*ps/width;h+=pa*gauss((g-1.9)/1.15);}f[o]=(float)(f[o]+h*depth*e);}});}
/* relit: light and shade of the folds of a face on its paint D (n x n, from above down). f: fine folds, b: broad ones (B x B); hot: which of the HOT x HOT tiles have any. c: KX, KS of every column. H, at, part: room. */
EXPORT("relit") void relit(u8*restrict D,CF f,CF b,int n,int B,const u8*restrict hot,int HOT,const double*restrict KX,const double*restrict KS,double dy,F H,int*restrict at,double*restrict part){const int T=n/HOT;for(int i=0;i<n;i++){const double u=lo2(B-1.01,(double)i*B/n);at[i]=(int)u;part[i]=u-at[i];}
 share(HOT,2,^(int J0,int J1){for(int J=J0;J<J1;J++)for(int I=0;I<HOT;I++)if(hot[J*HOT+I])for(int j=J*T;j<J*T+T;j++){const int y=at[j]*B;const double g=part[j];for(int i=I*T,o=j*n+i;i<I*T+T;i++,o++){const double e=part[i];const int q=y+at[i];const double b0=b[q],b1=b[q+1],b2=b[q+B],b3=b[q+B+1],z=(b0!=0||b1!=0||b2!=0||b3!=0)?(b0*(1-e)+b1*e)*(1-g)+(b2*(1-e)+b3*e)*g:0;H[o]=(float)(f[o]+z);}}});
 share(HOT,1,^(int J0,int J1){for(int J=J0;J<J1;J++)for(int I=0;I<HOT;I++)if(hot[J*HOT+I])for(int j=imax(1,J*T);j<imin(n-1,J*T+T);j++)for(int i=imax(1,I*T),o=j*n+i;i<imin(n-1,I*T+T);i++,o++){const double h=H[o],hx=(double)H[o+1]-H[o-1],hy=(double)H[o+n]-H[o-n];if(h==0&&hx==0&&hy==0)continue;double s=-(hx*KX[i]+hy*dy)*KS[i]*.82;s=s<0?-.42*m_tanh(-s/.42):.20*m_tanh(s/.20);const double cv=h<0?-h/(.009-h):0,r=1+s*.86-.25*cv,g=1+s-.36*cv,e=1+s*1.03-.37*cv;u8*p=D+((n-1-j)*n+i)*4;p[0]=u8c(p[0]*m_pow(r,.44));p[1]=u8c(p[1]*m_pow(g,.44));p[2]=u8c(p[2]*m_pow(e,.44));}});}
/* bump: a height field as grey, +-range. */
EXPORT("bump") void bump_(CF f,unsigned*restrict D,int n,const u8*restrict hot,int HOT,double range){const int T=n/HOT;for(int i=0;i<n*n;i++)D[i]=0xff808080u;for(int J=0;J<HOT;J++)for(int I=0;I<HOT;I++)if(hot[J*HOT+I])for(int j=J*T;j<J*T+T;j++){unsigned*row=D+(n-1-j)*n;for(int i=I*T,o=j*n+i;i<I*T+T;i++,o++)if(f[o]!=0){const unsigned v=(unsigned)clamp(round5(128+f[o]/range*127),0,255);row[i]=0xff000000u|v<<16|v<<8|v;}}}

// ---------------------------------------------------------------- body.js: nets of triangles. I: M corners, N points.
typedef int*restrict N_;typedef const int*restrict CN;
/* edges: every edge once, as edgesOf has it. head: N, all others: M. */
EXPORT("edges") int edges(CN I,int M,int N,N_ head,N_ next,N_ a,N_ b,u8*restrict n,N_ c,N_ d,N_ of){for(int i=0;i<N;i++)head[i]=-1;int E=0;for(int f=0;f<M;f+=3)for(int k=0;k<3;k++){const int u=I[f+k],v=I[f+(k==2?0:k+1)],w=I[f+(k==0?2:k-1)],lo=u<v?u:v,hi=u<v?v:u;int e=head[lo];while(e>=0&&!(imax(a[e],b[e])==hi&&imin(a[e],b[e])==lo))e=next[e];
  if(e<0){e=E++;a[e]=u;b[e]=v;c[e]=w;d[e]=0;n[e]=1;next[e]=head[lo];head[lo]=e;}else if(n[e]==1){d[e]=w;n[e]=2;}else if(n[e]<9)n[e]++;of[f+k]=e;}return E;}
/* soft: the points of a net made finer (Loop): N old ones in their new place, E new ones. sum: 3N doubles, rest N. */
EXPORT("soft") void soft(CF s,F o,int N,int E,CN a,CN b,const u8*restrict n,CN c,CN d,double*restrict sum,N_ deg,N_ rim,N_ r0,N_ r1){for(int i=0;i<N;i++){deg[i]=rim[i]=r0[i]=r1[i]=0;sum[i*3]=sum[i*3+1]=sum[i*3+2]=0;}
 for(int e=0;e<E;e++){const int u=a[e],v=b[e],U=u*3,W=v*3;deg[u]++;deg[v]++;for(int k=0;k<3;k++){sum[U+k]+=s[W+k];sum[W+k]+=s[U+k];}if(n[e]<2){if(rim[u]==0)r0[u]=v;else if(rim[u]==1)r1[u]=v;rim[u]++;if(rim[v]==0)r0[v]=u;else if(rim[v]==1)r1[v]=u;rim[v]++;}}
 for(int i=0;i<N;i++){float*q=o+i*3;const float*p=s+i*3;if(rim[i]==2){const float*x=s+r0[i]*3,*y=s+r1[i]*3;for(int k=0;k<3;k++)q[k]=(float)(.75*p[k]+.125*((double)x[k]+y[k]));}else if(!rim[i]){const int g=deg[i];const double w=g>3?3./(8*g):3./16;for(int k=0;k<3;k++)q[k]=(float)(p[k]*(1-g*w)+sum[i*3+k]*w);}else for(int k=0;k<3;k++)q[k]=p[k];}
 o+=N*3;for(int e=0;e<E;e++,o+=3){const float*u=s+a[e]*3,*v=s+b[e]*3;if(n[e]==2){const float*x=s+c[e]*3,*y=s+d[e]*3;for(int j=0;j<3;j++)o[j]=(float)(.375*((double)u[j]+v[j])+.125*((double)x[j]+y[j]));}else for(int j=0;j<3;j++)o[j]=(float)(.5*((double)u[j]+v[j]));}}
/* half: whatever else a point has (D numbers), halfway along every edge. four: the triangles of the finer net. */
EXPORT("half") void half(CF s,F o,int N,int E,int D,CN a,CN b){for(int i=0;i<N*D;i++)o[i]=s[i];o+=N*D;for(int e=0;e<E;e++,o+=D){const float*u=s+a[e]*D,*v=s+b[e]*D;for(int j=0;j<D;j++)o[j]=(float)(.5*((double)u[j]+v[j]));}}
EXPORT("four") void four(CN I,int M,int N,CN of,N_ J){for(int f=0;f<M;f+=3,J+=12){const int A=I[f],B=I[f+1],C=I[f+2],x=N+of[f],y=N+of[f+1],z=N+of[f+2];J[0]=A;J[1]=x;J[2]=z;J[3]=x;J[4]=B;J[5]=y;J[6]=z;J[7]=y;J[8]=C;J[9]=x;J[10]=y;J[11]=z;}}
/* around: who is next to whom; the neighbours of i are to[at[i]] .. to[at[i+1]-1], in the order in which the triangles name them. to: 2M, at: N+1, got: N. */
EXPORT("around") int around(CN I,int M,int N,N_ at,N_ to,N_ got){for(int i=0;i<=N;i++)at[i]=0;for(int i=0;i<M;i++)at[I[i]+1]+=2;for(int i=0;i<N;i++){at[i+1]+=at[i];got[i]=0;}
#define ADD(i,j) {const int o=at[i],e=o+got[i];int k=o;while(k<e&&to[k]!=j)k++;if(k==e){to[e]=j;got[i]++;}}
 for(int i=0;i<M;i+=3){const int a=I[i],b=I[i+1],c=I[i+2];ADD(a,b)ADD(a,c)ADD(b,a)ADD(b,c)ADD(c,a)ADD(c,b)}
#undef ADD
 int w=0;for(int i=0;i<N;i++){const int k0=at[i],e=k0+got[i];at[i]=w;for(int k=k0;k<e;k++)to[w++]=to[k];}at[N]=w;return w;}
/* relax: p (N points) drawn to the middle of their neighbours, times over; open edges along themselves only. keep: 0 or which stay. Returns where the result lies: p or q. room: around's 2M + N + 1, edges' N + 7M, N bytes twice. */
EXPORT("relax") float*relax(F p,F q,int N,CN I,int M,const u8*restrict keep,int times,double k,N_ at,N_ to,N_ room,u8*restrict R,u8*restrict live){around(I,M,N,at,to,room);{int*a=room+N+M,*b=a+M,*c=b+M,*d=c+M,*of=d+M;u8*n=(u8*)(of+M);const int E=edges(I,M,N,room,room+N,a,b,n,c,d,of);for(int i=0;i<N;i++)R[i]=0;for(int e=0;e<E;e++)if(n[e]==1)R[a[e]]=R[b[e]]=1;}
 int w=0;for(int i=0;i<N;i++){const int s=at[i],e=at[i+1];at[i]=w;for(int j=s;j<e;j++)if(!R[i]||R[to[j]])to[w++]=to[j];const int n=w-at[i];live[i]=!(keep&&keep[i])&&n&&!(R[i]&&n<2);}at[N]=w;
 for(int t=0;t<times;t++){for(int i=0;i<N;i++){const float*P=p+i*3;float*Q=q+i*3;if(!live[i]){Q[0]=P[0];Q[1]=P[1];Q[2]=P[2];continue;}const int s=at[i],e=at[i+1];V a=wasm_f64x2_splat(0);double z=0;for(int h=s;h<e;h++){const float*j=p+to[h]*3;a=wasm_f64x2_add(a,up2(wasm_v128_load64_zero(j)));z+=j[2];}const V n=wasm_f64x2_splat(e-s),o=up2(wasm_v128_load64_zero(P));wasm_v128_store64_lane(Q,wasm_f32x4_demote_f64x2_zero(wasm_f64x2_add(o,wasm_f64x2_mul(wasm_f64x2_sub(wasm_f64x2_div(a,n),o),wasm_f64x2_splat(k)))),0);Q[2]=(float)(P[2]+(z/(e-s)-P[2])*k);}float*restrict x=p;p=q;q=x;}return p;}
/* hems: which points lie on an open edge (on), and which way the cloth would go on there (out); gives how wide the cloth is. E and the lists: from edges. */
EXPORT("hems") double hems(CF p,CN I,int M,int N,int E,CN a,CN b,const u8*restrict n,CN c,u8*restrict on,F out){double area=0,round=0;for(int i=0;i<N;i++){on[i]=0;out[i*3]=out[i*3+1]=out[i*3+2]=0;}for(int e=0;e<E;e++)if(n[e]==1)on[a[e]]=on[b[e]]=1;
 for(int i=0;i<M;i+=3){const float*A=p+I[i]*3,*B=p+I[i+1]*3,*C=p+I[i+2]*3;const double x1=(double)B[0]-A[0],y1=(double)B[1]-A[1],z1=(double)B[2]-A[2],x2=(double)C[0]-A[0],y2=(double)C[1]-A[1],z2=(double)C[2]-A[2],nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2;area+=root(nx*nx+ny*ny+nz*nz)/2;}
 for(int e=0;e<E;e++){if(n[e]!=1)continue;const float*A=p+a[e]*3,*B=p+b[e]*3,*C=p+c[e]*3;const double dx=(double)B[0]-A[0],dy=(double)B[1]-A[1],dz=(double)B[2]-A[2],ux=(double)A[0]-C[0],uy=(double)A[1]-C[1],uz=(double)A[2]-C[2],dd=dx*dx+dy*dy+dz*dz,q=(ux*dx+uy*dy+uz*dz)/(dd!=0?dd:1),x=ux-dx*q,y=uy-dy*q,z=uz-dz*q;double l=root(x*x+y*y+z*z);if(!(l!=0))l=1;round+=root(dd);float*o=out+a[e]*3;o[0]=(float)(o[0]+x/l);o[1]=(float)(o[1]+y/l);o[2]=(float)(o[2]+z/l);o=out+b[e]*3;o[0]=(float)(o[0]+x/l);o[1]=(float)(o[1]+y/l);o[2]=(float)(o[2]+z/l);}return round!=0?2*area/round:0;}
/* parts: into how many pieces the edges of every triangle go, so that no gap in it is wider than a cell; gives how many points that adds. filled puts them behind the N there are: P, their directions Q, and how they go on at an edge (R). */
static inline double apart2(const float*u,const float*v){const double x=(double)u[0]-v[0],y=(double)u[1]-v[1],z=(double)u[2]-v[2];return x*x+y*y+z*z;}
EXPORT("parts") int parts(CF p,CN I,int M,u8*restrict T){int extra=0;for(int t=0;t<M/3;t++){const float*a=p+I[t*3]*3,*b=p+I[t*3+1]*3,*c=p+I[t*3+2]*3;const double s=lo2(8,ce(root(hi2(hi2(apart2(a,b),apart2(b,c)),apart2(c,a)))/.07));T[t]=s<2?0:(u8)s;if(s>=2)extra+=((int)s+1)*((int)s+2)/2;}return extra;}
EXPORT("filled") void filled(CN I,int M,int N,const u8*restrict T,const u8*restrict on,F P,F Q,F R){int o=N*3;for(int t=0;t<M/3;t++){const int s=T[t];if(!s)continue;const int A=I[t*3],B=I[t*3+1],C=I[t*3+2],a=A*3,b=B*3,c=C*3,ra=on[A],rb=on[B],rc=on[C],some=ra+rb+rc;for(int q=0;q<=s;q++)for(int w=0;q+w<=s;w++){const double x=(double)q/s,y=(double)w/s,z=1-(double)(q+w)/s;for(int k=0;k<3;k++){P[o+k]=(float)(P[a+k]*x+P[b+k]*y+P[c+k]*z);Q[o+k]=(float)(Q[a+k]*x+Q[b+k]*y+Q[c+k]*z);}
  if(some&&(x==0||ra)&&(y==0||rb)&&(z==0||rc))for(int k=0;k<3;k++)R[o+k]=(float)(R[a+k]*x+R[b+k]*y+R[c+k]*z);else R[o]=R[o+1]=R[o+2]=0;o+=3;}}}
/* cutting: how many triangles lie whole on the side where v > 0, how many are cut, how many points are kept (o). cut: that part: T: for every new point the old one (A), or the two (A, B) and how far between them (T). Gives the points; o[0]: the corners. */
EXPORT("cutting") void cutting(CN I,int M,CF v,int N,N_ o){int whole=0,crossed=0,kept=0;for(int f=0;f<M;f+=3){const int k=(v[I[f]]>0)+(v[I[f+1]]>0)+(v[I[f+2]]>0);if(k==3)whole++;else if(k)crossed++;}for(int i=0;i<N;i++)if(v[i]>0)kept++;o[0]=whole;o[1]=crossed;o[2]=kept;}
EXPORT("cut") int cut(CN I,int M,CF v,int N,N_ A,N_ B,double*restrict T,N_ idx,N_ at,N_ head,N_ next,N_ o){int nn=0,w=0;for(int i=0;i<N;i++)at[i]=head[i]=-1;
#define OWN(a) ({int i=at[a];if(i<0){i=at[a]=nn++;A[i]=a;B[i]=-1;T[i]=0;}i;})
#define BETWEEN(a,b) ({const int lo=imin(a,b),hi=imax(a,b);int e=head[lo];while(e>=0&&A[e]!=hi&&B[e]!=hi)e=next[e];if(e<0){e=nn++;A[e]=a;B[e]=b;T[e]=(double)v[a]/((double)v[a]-v[b]);next[e]=head[lo];head[lo]=e;}e;})
 for(int f=0;f<M;f+=3){const int a=I[f],b=I[f+1],c=I[f+2],x=v[a]>0,y=v[b]>0,z=v[c]>0;if(x&&y&&z){idx[w]=OWN(a);idx[w+1]=OWN(b);idx[w+2]=OWN(c);w+=3;continue;}if(!x&&!y&&!z)continue;int P[6],k=0;if(x)P[k++]=OWN(a);if(x!=y)P[k++]=BETWEEN(a,b);if(y)P[k++]=OWN(b);if(y!=z)P[k++]=BETWEEN(b,c);if(z)P[k++]=OWN(c);if(z!=x)P[k++]=BETWEEN(c,a);for(int i=1;i+1<k;i++){idx[w]=P[0];idx[w+1]=P[i];idx[w+2]=P[i+1];w+=3;}}o[0]=w;return nn;}
EXPORT("between") void between(CF s,F o,int nn,int d,CN A,CN B,const double*restrict T){for(int i=0;i<nn;i++,o+=d){const float*a=s+A[i]*d;if(B[i]<0)for(int j=0;j<d;j++)o[j]=a[j];else{const float*b=s+B[i]*d;const double t=T[i];for(int j=0;j<d;j++)o[j]=(float)(a[j]+((double)b[j]-a[j])*t);}}}
/* aired: the air walked through from above (Solid.aired). was: n bytes, st: n. */
EXPORT("aired") void aired(F f,int X,int Y,int Z,int J,double least,u8*restrict was,N_ st){const int XY=X*Y,n=XY*Z;int top=0;for(int i=0;i<n;i++)was[i]=0;for(int k=0;k<Z;k++)for(int i=0;i<X;i++){const int q=i+X*(Y-1)+XY*k;if(f[q]>least){was[q]=1;st[top++]=q;}}
#define TO(c,e_) if(c){const int e=e_;if(!was[e]&&(f[e]>least||f[e]<-least)){was[e]=1;st[top++]=e;}}
 while(top){const int q=st[--top];if(f[q]<0)f[q]=-f[q];const int i=q%X,j=(q/X)%Y,k=q/XY;TO(i>0,q-1)TO(i<X-1,q+1)TO(j>J,q-X)TO(j<Y-1,q+X)TO(k>0,q-XY)TO(k<Z-1,q+XY)}}
#undef TO

// ---------------------------------------------------------------- pose.js
/* nearest: for each of m questions (x y z, direction, which sort not) the point of the skin that lies nearest and looks the same way, or -1. start, of: the points in their cells (A x B x C, .27 wide, from l). */
EXPORT("nearest") void nearest(CF p,CF n,const u8*restrict sort,CN start,CN of,int A,int B,int C,double lx,double ly,double lz,const double*restrict Q,int m,N_ out){share(m,64,^(int from,int to){const double W=.27;const double*q=Q+from*7;for(int e=from;e<to;e++,q+=7){const double x=q[0],y=q[1],z=q[2],nx=q[3],ny=q[4],nz=q[5];const int no=(int)q[6],a=(int)fl((x-lx)/W),b=(int)fl((y-ly)/W),c=(int)fl((z-lz)/W),off=imax(0,imax(imax(-a,a-A+1),imax(imax(-b,b-B+1),imax(-c,c-C+1))));double best=1e9,far=1e18;int at=-1;
 for(int r=off;r<off+11;r++){if(at>=0&&(r-1)*W>best)break;for(int k=imax(-r,-c);k<=r&&c+k<C;k++)for(int j=imax(-r,-b);j<=r&&b+j<B;j++){const int edge=k==-r||k==r||j==-r||j==r;for(int i=-r;i<=r;i+=edge||!r?1:2*r){if(a+i<0||a+i>=A)continue;const int l=a+i+A*(b+j+B*(c+k));for(int u=start[l];u<start[l+1];u++){const int g=of[u];if(sort[g]==no)continue;const float*P=p+g*3,*N=n+g*3;const double dx=x-P[0],dy=y-P[1],dz=z-P[2],s=dx*dx+dy*dy+dz*dz;if(s>far)continue;const double v=root(s)+.45*(1-(nx*N[0]+ny*N[1]+nz*N[2]));if(v<best){best=v;at=g;far=(best+1e-4)*(best+1e-4);}}}}}out[e]=at;}});}
/* soften: v of the points in act drawn to the middle of their neighbours, times over (o: room for all n). */
EXPORT("soften") void soften(F v,F o,int n,CN at,CN to,CN act,int m,int times){for(int t=0;t<times;t++){for(int i=0;i<n;i++)o[i]=v[i];for(int k=0;k<m;k++){const int i=act[k],s=at[i],e=at[i+1];double u=0;for(int j=s;j<e;j++)u+=o[to[j]];v[i]=(float)(.35*o[i]+.65*u/(e-s));}}}

// ---------------------------------------------------------------- hair
static inline double mix(double a,double b,double t){return a+(b-a)*t;}
static inline double hypot3(double x,double y,double z){x=mag(x);y=mag(y);z=mag(z);const double m=hi2(hi2(x,y),z),w[3]={x,y,z};if(m==0)return 0;double s=0,c=0;for(int i=0;i<3;i++){const double n=w[i]/m,e=n*n-c,p=s+e;c=(p-s)-e;s=p;}return root(s)*m;}
static inline double some(double v){return v!=0?v:1;}/* v||1 */
/* locks: hair-women.js, combed: the walked hairs (K points of xyz each) cut to length, drawn to their leaders, laid in locks, waves and curls. who: the leader or -1. s: 13 numbers a hair, o: what they have in common. */
EXPORT("locks") void locks(CF T,CF Ls,const int*restrict who,const double*restrict S,int n,int K,const double*restrict o,F P){share(n,96,^(int from,int to){
 const double cl=o[0],pinch=o[1],wv=o[3],ws=o[4],cu=o[5],cs=o[6],cm=o[7],taper=o[9],c0=o[10],c1=o[11],c2=o[12];const int knot=o[2]!=0,frizz=o[8]!=0;
 for(int i=from;i<to;i++){const float*tmp=T+i*K*3,*L=who[i]<0?0:Ls+who[i]*K*3;const double*s=S+i*13;const double trim=s[0],rise=s[2],swing=s[3],spring=s[4],own=s[5],fa=s[6],fb=s[7],w=s[8],Lq=s[9],La=s[10],wm=s[11];const int cut=(int)s[1]&1,hangs=(int)s[1]&2,line=(int)s[1]&4;float*p=P+i*K*4;
  for(int k=0;k<K;k++,p+=4){const double t=(double)k/(K-1),kk=t*trim*(K-1);const int a=imin(K-2,(int)kk);const double f=kk-a;const float*q=tmp+a*3;double x=q[0]+((double)q[3]-q[0])*f,y=q[1]+((double)q[4]-q[1])*f,z=q[2]+((double)q[5]-q[2])*f;
   if(L){const double c=(cl*smooth(.02,.6,t)+(1-cl)*pinch*smooth(.45,1,t))*(cut?0:1);if(c!=0){const float*l=L+a*3;x+=(l[0]+((double)l[3]-l[0])*f-x)*c;y+=(l[1]+((double)l[4]-l[1])*f-y)*c;z+=(l[2]+((double)l[5]-l[2])*f-z)*c;}}
   const double tx=(double)q[3]-q[0],ty=(double)q[4]-q[1],tz=(double)q[5]-q[2];
   if(rise!=0&&a){const double ox=x-c0,oy=(y-c1)*(hangs?.3:1),oz=z-c2,ol=some(hypot3(ox,oy,oz)),tl=hypot3(tx,ty,tz);if(tl>1e-5){const double e=knot?m_pow(m_sin(3.141592653589793*lo2(1,t)),.8):smooth(.04,.40,t),up=(rise*e+spring*m_pow(smooth(.55,1,t),1.5))/ol,sw=swing*(knot?e*.6:m_pow(t,1.5)*(spring!=0?2.2:1))/tl/ol;x+=ox*up+(ty*oz-tz*oy)*sw;y+=oy*up+(tz*ox-tx*oz)*sw;z+=oz*up+(tx*oy-ty*ox)*sw;}}
   if((wv!=0||cu!=0)&&a){const double l=hypot3(tx,ty,tz);if(l>1e-5){const double ox=x-c0,oy=(y-c1)*.25,oz=z-c2,ol=some(hypot3(ox,oy,oz));double ax=(ty*oz-tz*oy)/l/ol,ay=(tz*ox-tx*oz)/l/ol,az=(tx*oy-ty*ox)/l/ol;const double al=some(hypot3(ax,ay,az));ax/=al;ay/=al;az/=al;const double bx=(ay*tz-az*ty)/l,by=(az*tx-ax*tz)/l,bz=(ax*ty-ay*tx)/l,arc=t*trim*Lq;
     if(wv!=0){const double u=(arc/ws+wm)*6.2832,g=wv*smooth(.05,.35,arc),p1=m_sin(u)*g,p2=m_cos(u)*g*.35;x+=ax*p1+bx*p2;y+=ay*p1+by*p2;z+=az*p1+bz*p2;}
     if(cu!=0){const double u=arc/cs*6.2832*(L&&La>3.14?1:-1)+(L?La:0)+own*cm,g=cu*smooth(.08,.4,arc),p1=m_cos(u)*g,p2=m_sin(u)*g;x+=ax*p1+bx*p2;y+=ay*p1+by*p2;z+=az*p1+bz*p2;}}}
   if(frizz){const double e=t*(.35+.65*t);x+=(fa*.05+m_sin(t*8+own)*.010*fb)*e;y+=(fb*.05+m_cos(t*7+own)*.010*fa)*e;z+=(fa*.03-fb*.03)*e;}
   p[0]=(float)x;p[1]=(float)y;p[2]=(float)z;p[3]=(float)(w*(k==0?(line?.8:.35):k==1?(line?1:.75):1)*(1-taper*smooth(.6,1,t)));}}});}
/* Along, out and across at point j of a wisp: nine numbers into t, or the way out alone into only. was: the way out of the point before. */
static inline void across(const float*Q,const float*Nn,int K,int j,const float*was,float*only,float*t){const float*a=Q+imax(0,j-1)*3,*b=Q+imin(K-1,j+1)*3;double tx=(double)b[0]-a[0],ty=(double)b[1]-a[1],tz=(double)b[2]-a[2],l=some(hypot3(tx,ty,tz));tx/=l;ty/=l;tz/=l;double nx=Nn[j*3],ny=Nn[j*3+1],nz=Nn[j*3+2];if(l<1e-5)tx=1;const double d=nx*tx+ny*ty+nz*tz;if(mag(d)>.97){nx=was[0];ny=was[1];nz=was[2];}
 const double e=nx*tx+ny*ty+nz*tz;nx-=tx*e;ny-=ty*e;nz-=tz*e;l=hypot3(nx,ny,nz);if(l<1e-4){nx=0;ny=-tz;nz=ty;l=some(hypot2(ny,nz));}nx/=l;ny/=l;nz/=l;if(only){only[0]=(float)nx;only[1]=(float)ny;only[2]=(float)nz;return;}
 t[0]=(float)tx;t[1]=(float)ty;t[2]=(float)tz;t[3]=(float)nx;t[4]=(float)ny;t[5]=(float)nz;t[6]=(float)(ty*nz-tz*ny);t[7]=(float)(tz*nx-tx*nz);t[8]=(float)(tx*ny-ty*nx);}
/* tufts: hair-men.js, combed, 3.: `per` hairs round each of G wisps. Q, Nn: the wisp's way and the way out of the skin (K x xyz); g: 11 numbers a wisp, h: 8 a hair, o: what they have in common. */
EXPORT("tufts") void tufts(CF Qs,CF Ns,const double*restrict Gs,const double*restrict H,int G,int per,int K,const double*restrict o,F P,F R0){
 /* A root that stands straight up takes the way across from the wisp before: so the first of each is found one after the other (R0: 3 G, room). */
 R0[0]=R0[1]=R0[2]=0;for(int w=0;w<G;w++){float t[3];const float*r=R0+w*3;across(Qs+w*K*3,Ns+w*K*3,K,0,r,t,0);if(w+1<G){R0[w*3+3]=t[0];R0[w*3+4]=t[1];R0[w*3+5]=t[2];}}
 share(G,12,^(int from,int to){
 const double spread=o[0],clump=o[1],rootSpread=o[2],deep=o[3],wave=o[4],waveSize=o[5],curl=o[6],curlSize=o[7],along=o[8],taper=o[10];const int press=o[9]!=0;float T[K*9];
 for(int w=from;w<to;w++){const float*Q=Qs+w*K*3,*Nn=Ns+w*K*3;const double*g=Gs+w*11,ph=g[0],pc=g[1],hand=g[2],small=g[3],root_=g[4],flat=g[5],L=g[6],gc=g[7],gb=g[8],oc=g[9];
  for(int j=0;j<K;j++)across(Q,Nn,K,j,j?T+(j-1)*9+3:R0+w*3,0,T+j*9);
  for(int c=0;c<per;c++){const double*h=H+(w*per+c)*8,o1=h[0],o2=h[1],o3=h[2],f1=h[3],f2=h[4],f3=h[5],len=h[6],wi=h[7];float*p=P+(w*per+c)*K*4;
   for(int j=0;j<K;j++,p+=4){const double t0=(double)j/(K-1),t=lo2(1,t0*len),v=t*(K-1);const int i=imin(K-2,(int)v);const double f=v-i;const float*q=Q+i*3,*b=T+(j==K-1?i:(int)round5(v))*9;const double sp=spread*mix(.95,1.25,smooth(0,.25,t))*(1-clump*smooth(.35,1,t)),se=L*t,near=1-smooth(0,.3,t);
    double A=(o1*sp*(1+near*rootSpread*root_))+f1*t*t*.10+m_sin(se*11+f3)*f2*.010*smooth(0,.2,t),B=(o2*sp*deep+f2*t*t*.06)*(flat<1?mix(flat,1,smooth(.3,.9,t)):1);const double x=q[0]*(1-f)+q[3]*f,y=q[1]*(1-f)+q[4]*f,z=q[2]*(1-f)+q[5]*f;
    if(wave!=0){const double u=se/(waveSize*(.78+.5*gc))*6.2832+ph,k=wave*(.6+.8*gb)*small*small*smooth(.02,.35,t);A+=m_sin(u)*k;B+=m_cos(u)*k*.42;}
    if(curl!=0){const double u=se/(curlSize*(.85+.3*oc))*6.2832*hand+pc+o1*.35,k=curl*c01(L/.4)*smooth(.05,.40,t);A+=m_cos(u)*k;B+=(m_sin(u)*.8+.2)*k;}
    const double e=(o3*spread*along*root_+(1-root_)*.02)*(1-smooth(0,.7,t));B=B*smooth(0,.12,t)+(j?0:-.004);if(B<0&&press)B*=.5;p[0]=(float)(x+b[6]*A+b[3]*B+b[0]*e);p[1]=(float)(y+b[7]*A+b[4]*B+b[1]*e);p[2]=(float)(z+b[8]*A+b[5]*B+b[2]*e);
    p[3]=(float)(wi*(1-taper*smooth(.5,1,t0))*(j<3?mix(root_,1,j==0?.25:j==1?.65:.9):1));}}}});}
/* whose: hair-locks.js, SI.masses: which of the ns seeds (x y z, direction, k) every one of m strands belongs to; count: how many each has, C: the middle line of each (K x xyz, all zero before). mid, a, b: where along a strand it is asked. */
EXPORT("whose") void whose(CF P,int m,int K,int mid,int a,int b,const double*restrict seeds,int ns,double size,u8*restrict own,int*restrict count,F C){const int W=K*4;
 share(m,256,^(int from,int to){for(int i=from;i<to;i++){const float*p=P+i*W,*A=p+a*4,*B=p+b*4,*M=p+mid*4;double x=(double)B[0]-A[0],y=(double)B[1]-A[1],z=(double)B[2]-A[2];const double l=some(hypot3(x,y,z));x/=l;y/=l;z/=l;double bd=1e9;int best=0;
  for(int j=0;j<ns;j++){const double*s=seeds+j*7,dx=M[0]-s[0],dy=M[1]-s[1],dz=M[2]-s[2],al=dx*s[3]+dy*s[4]+dz*s[5],d=(dx*dx+dy*dy+dz*dz-al*al*.86+.55*size*size*hi2(0,.92-x*s[3]-y*s[4]-z*s[5]))/s[6];if(d<bd){bd=d;best=j;}}own[i]=(u8)best;}});
 share(ns,1,^(int from,int to){for(int j=from;j<to;j++){float*c=C+j*K*3;int n=0;for(int i=0;i<m;i++)if(own[i]==j){n++;const float*p=P+i*W;for(int k=0;k<K;k++)for(int d=0;d<3;d++)c[k*3+d]=(float)(c[k*3+d]+(double)p[k*4+d]);}count[j]=n;}});}
/* wide: how far the strands of every lock lie from its middle, across (B). */
EXPORT("wide") void wide(CF P,int m,int K,int mid,const u8*restrict own,CF C,CF B,double*restrict w){for(int i=0;i<m;i++){const int j=own[i];const float*p=P+(i*K+mid)*4,*c=C+(j*K+mid)*3,*b=B+(j*K+mid)*3;w[j]+=mag(((double)p[0]-c[0])*b[0]+((double)p[1]-c[1])*b[1]+((double)p[2]-c[2])*b[2]);}}
/* lay: every strand moved with its lock, and its ink told where the pockets are. l: 12 numbers a lock (w, len, level, tilt, a, ph, f, free, dark, tone, gloss, draw), r: 2 a strand (off, lean), o: what they have in common; S: numbers of ink a strand. */
EXPORT("lay") void lay(F P,F I,int m,int K,int S,int mid,const u8*restrict own,CF Cs,CF Ts,CF Bs,CF Ns,const double*restrict Ls,const double*restrict R,const double*restrict o){share(m,128,^(int from,int to){
 const double can=o[0],size=o[1],body=o[2],turn=o[3],pocket=o[4],draw=o[5],cy=o[7],big=can*size,PI=3.141592653589793;const int knot=o[6]!=0;
 for(int i=from;i<to;i++){const int j=own[i];const double*l=Ls+j*11;const float*C=Cs+j*K*3,*T=Ts+j*K*3,*B=Bs+j*K*3,*N=Ns+j*K*3;float*p=P+i*K*4;const int q=mid*3;const double half=l[0],len=l[1],level=l[2],tilt=l[3],la=l[4],ph=l[5],lf=l[6],freed=l[7],dark=l[8],ltone=l[9],gloss=l[10],off=R[i*2],lean=R[i*2+1];
  const double ex=(double)p[mid*4]-C[q],ey=(double)p[mid*4+1]-C[q+1],ez=(double)p[mid*4+2]-C[q+2],v0=clamp((ex*B[q]+ey*B[q+1]+ez*B[q+2])/half,-1.6,1.6),shift=(ex*T[q]+ey*T[q+1]+ez*T[q+2])/some(len),round=hi2(0,1-v0*v0),lift=body*big*(.75*level+.70*round+.42*tilt*clamp(v0,-1.2,1.2));
  for(int k=1;k<K;k++){const double t=(double)k/(K-1),s=clamp(t+shift*.8,0,1.3);float*g=p+k*4;const int b=k*3;const double Bx=B[b],By=B[b+1],Bz=B[b+2],up=smooth(.03,knot?.35:.48,t)*(knot?smooth(1,.72,t):1)*mix(1,.10,smooth(.50,.88,(g[1]-cy)/size)),x=(double)g[0]-C[b],y=(double)g[1]-C[b+1],z=(double)g[2]-C[b+2],v=x*Bx+y*By+z*Bz,pull=knot?0:draw*can*smooth(.40,1.05,s),
    side=(knot?turn*big*la*m_pow(m_sin(PI*lo2(1,t)),2)*.9:turn*big*la*(m_sin(ph+s*lf)-m_sin(ph))*smooth(0,.4,t)+freed*.10*big*la*m_pow(smooth(.45,1.1,s),1.6))-v*pull+lean*t*t,out=(lift+off)*up+freed*.085*big*m_pow(smooth(.40,1.1,s),1.5);
   g[0]=(float)(g[0]+(Bx*side+N[b]*out));g[1]=(float)(g[1]+(By*side+N[b+1]*out));g[2]=(float)(g[2]+(Bz*side+N[b+2]*out));}
  if(off!=0)for(int k=0;k<K;k++)p[k*4+3]=(float)(p[k*4+3]*.75);
  const double under=smooth(.40,.95,-v0*tilt),over=smooth(.80,1.15,v0*tilt),pk=pocket*can*dark*c01(under+.45*over);float*z=I+i*S;z[0]=(float)(z[0]*mix(1,.72,can));z[2]=(float)(z[2]*mix(1,.7,can)+can*(ltone+.9*round-.3)*pocket-3.6*pk);z[3]=(float)(z[3]*(1-.85*lo2(1,pk)));z[8]=(float)(z[8]+(can*(gloss+.9*round-.6)*lo2(1,pocket)-.45*pk));}});}
/* hairline: hair.js, the same: the skin (n points, R on the standard head, p where they are) a little darker towards wherever hairs are rooted (q: nr places). Room: head 65536 numbers, next nr, yes n bytes, g h and all one number a cell. */
EXPORT("hairline") int hairline(CF R,CF p,int n,F col,CF q,int nr,double low,double k,int*restrict head,int*restrict next,u8*restrict yes,float*g,float*h,unsigned short*restrict all){enum{X=60,Y=64,Z=64,XY=X*Y,ALL=XY*Z};const double NEAR=.045,SIDE=.055,A0=-1.6,A1=5.4,A2=-1.3;
#define BUCKET(a,b,c) (((unsigned)(a)*73856093u^(unsigned)(b)*19349663u^(unsigned)(c)*83492791u)>>7&65535)
 for(int i=0;i<65536;i++)head[i]=-1;for(int i=0;i<nr;i++){const unsigned b=BUCKET((int)fl(q[i*3]/NEAR),(int)fl(q[i*3+1]/NEAR),(int)fl(q[i*3+2]/NEAR));next[i]=head[b];head[b]=i;}for(int i=0;i<ALL;i++){g[i]=0;all[i]=0;}
#define PLACE(i) ({const int a=(int)fl((R[(i)*3]-A0)/SIDE),b=(int)fl((R[(i)*3+1]-A1)/SIDE),c=(int)fl((R[(i)*3+2]-A2)/SIDE);a<2||b<2||c<2||a>X-3||b>Y-3||c>Z-3?-1:a+b*X+c*XY;})
 share(n,1024,^(int from,int to){u8*Q=yes;for(int i=from;i<to;i++){const double ry=R[i*3+1],rz=R[i*3+2];Q[i]=0;if(ry<low-.2||(mag(R[i*3])>.68&&ry>6.70&&ry<7.44&&rz>.14&&rz<.84)||PLACE(i)<0)continue;const double x=p[i*3],y=p[i*3+1],z=p[i*3+2];const int a=(int)fl(x/NEAR),b=(int)fl(y/NEAR),c=(int)fl(z/NEAR);u8 near=1;
  for(int u=-1;u<2&&near==1;u++)for(int v=-1;v<2&&near==1;v++)for(int w=-1;w<2&&near==1;w++)for(int e=head[BUCKET(a+u,b+v,c+w)];e>=0;e=next[e]){const double dx=q[e*3]-x,dy=q[e*3+1]-y,dz=q[e*3+2]-z;if(dx*dx+dy*dy+dz*dz<NEAR*NEAR){near=2;break;}}Q[i]=near;}});
 int any=0;for(int i=0;i<n;i++)if(yes[i]){const int o=PLACE(i);all[o]++;if(yes[i]==2){g[o]++;any=1;}}if(!any)return 0;for(int o=0;o<ALL;o++)if(g[o]!=0)g[o]=(float)((double)g[o]/all[o]);
 const int D[6]={1,X,XY,1,X,XY};for(int t=0;t<6;t++){const int d=D[t];const float*restrict a=g;float*restrict b=h;for(int i=0;i<d;i++)b[i]=b[ALL-1-i]=0;for(int i=d;i<ALL-d;i++)b[i]=(float)(((double)a[i-d]+a[i]+a[i+d])/3);float*w=g;g=h;h=w;}
 const float*G=g;share(n,1024,^(int from,int to){for(int i=from;i<to;i++){const double rx=R[i*3],ry=R[i*3+1],rz=R[i*3+2];if(ry<low)continue;const double aside=1-smooth(.56,.70,mag(rx))*smooth(6.60,6.74,ry)*smooth(7.58,7.42,ry)*smooth(.02,.18,rz)*smooth(1.0,.80,rz);if(aside<.01)continue;
  const double x=(rx-A0)/SIDE-.5,y=(ry-A1)/SIDE-.5,z=(rz-A2)/SIDE-.5;const int a=(int)fl(x),b=(int)fl(y),c=(int)fl(z);if(a<0||b<0||c<0||a>X-2||b>Y-2||c>Z-2)continue;const double e=x-a,f=y-b,t=z-c;const float*o=G+a+b*X+c*XY;
  const double v=c01((((o[0]*(1-e)+o[1]*e)*(1-f)+(o[X]*(1-e)+o[X+1]*e)*f)*(1-t)+((o[XY]*(1-e)+o[XY+1]*e)*(1-f)+(o[XY+X]*(1-e)+o[XY+X+1]*e)*f)*t)*3.2)*aside;if(v>.01){float*r=col+i*3;r[0]=(float)(r[0]*(1-.26*k*v));r[1]=(float)(r[1]*(1-.33*k*v));r[2]=(float)(r[2]*(1-.36*k*v));}}});
#undef PLACE
#undef BUCKET
 return 1;}

// ---------------------------------------------------------------- media-atelier-0.js, media-atelier-1.js: the kit of the ateliers
static inline unsigned hash2(unsigned s,int k){unsigned h=(s^(unsigned)(k+1)*0x9E3779B1u)*0x85EBCA6Bu;h^=h>>13;h*=0xC2B2AE35u;return h^h>>16;}
/* Smooth chance along a line (N1). */
static inline double along(unsigned s,double t){const double i=fl(t),f=t-i,u=f*f*(3-2*f);const int k=(int)i;const double a=hash2(s,k)/4294967296.,b=hash2(s,k+1)/4294967296.;return a+(b-a)*u;}
/* cloud: one size of it added to O. G: room for the chance (W x H), row: W for each of the h rows' worth of a piece, xi and xf: w. */
EXPORT("cloud") void cloud(F O,int w,int h,double cx,double cy,double amp,unsigned seed,F G,int W,int H,int*restrict xi,F xf){Rnd r=chance(seed);for(int i=0;i<W*H;i++)G[i]=(float)((rnd(&r)-.5)*2*amp);for(int x=0;x<w;x++){const double t=x/cx;xi[x]=(int)t;const double f=t-xi[x];xf[x]=(float)(f*f*(3-2*f));}
 share(h,24,^(int from,int to){for(int y=from;y<to;y++){const double t=y/cy;const int j=(int)t;const double f=t-j,v=f*f*(3-2*f);const float*a=G+j*W,*b=a+W;float*o=O+y*w;int was=-1;double r0=0,d=0;
  for(int x=0;x<w;x++){const int i=xi[x];if(i!=was){was=i;const float p=(float)(a[i]+((double)b[i]-a[i])*v),q=(float)(a[i+1]+((double)b[i+1]-a[i+1])*v);r0=p;d=(double)q-p;}o[x]=(float)(o[x]+(r0+d*xf[x]));}}});}
/* summed: the cover of every pixel from the edges put down in acc (rows of st), which is empty again afterwards. */
EXPORT("summed") void summed(F acc,int st,int x0,int y0,int W,int H,F d){share(H,1+20000/(W+1),^(int from,int to){for(int y=from;y<to;y++){float*q=acc+(y+y0)*st+x0,*o=d+y*W;double s=0;for(int x=0;x<W;x++){s+=q[x];q[x]=0;const double v=s<0?-s:s;o[x]=v>1?1:v<.002?0:(float)v;}for(float*e=acc+(y+y0)*st+st;q+W<e;e--)e[-1]=0;}});}
/* laid: colour C through a mask d of mw x mh at (mx, my) and n others (k: address, x, y, w, h each). pig: the paint it leaves in p, or -1; mul: a glaze; sA: how streaky, along (sc, ss). */
EXPORT("laid") void laid(F c,u8*restrict p,int w,CF d,int mx,int my,int mw,int mh,double r,double g,double b,double a,int pig,int mul,const int*restrict clip,int n,double sA,double sc,double ss,unsigned sd){
 share(mh,1+12000/(mw+1),^(int from,int to){for(int y=from;y<to;y++){const float*m=d+y*mw;float*e=c+((y+my)*w+mx)*3;u8*P=p+(y+my)*w+mx;for(int x=0;x<mw;x++,e+=3){double v=m[x];if(v==0)continue;
  for(int i=0;i<n;i++){const int*k=clip+i*5,X=x+mx-k[1],Y=y+my-k[2];v*=X<0||Y<0||X>=k[3]||Y>=k[4]?0:((const float*)k[0])[Y*k[3]+X];}if(v==0)continue;
  double t=0;if(sA!=0){const int X=x+mx,Y=y+my;const double u=X*sc+Y*ss,z=-X*ss+Y*sc;t+=(along(sd,z*.45+along(sd+9,u*.01)*3)-.5)*sA*(.5+along(sd+5,u*.012+z*.02));}
  const double u=v*a;if(mul){e[0]=(float)(e[0]*(1-u*(1-r)));e[1]=(float)(e[1]*(1-u*(1-g)));e[2]=(float)(e[2]*(1-u*(1-b)));}else{e[0]=(float)(e[0]+(r+t-e[0])*u);e[1]=(float)(e[1]+(g+t-e[1])*u);e[2]=(float)(e[2]+(b+t-e[2])*u);}
  if(pig>=0&&u>.45)P[x]=(u8)pig;}}});}
/* grounded: the ground under a picture. S, G, D: clouds (D or 0), T: grain, o: C r g b, b, f, warm, bands/255. */
EXPORT("grounded") void grounded(F c,int w,int h,CF A,CF G,CF D,CF T,const double*restrict o){const double b=o[3],f=o[4],wm=o[5],bn=o[6],C0=o[0],C1=o[1],C2=o[2];share(h,32,^(int from,int to){for(int y=from;y<to;y++){float*q=c+y*w*3;for(int x=0,i=y*w;x<w;x++,i++,q+=3){const double v=A[i]*b+(D?D[i]*bn/255:0)+T[(y*37&255)<<8|(x&255)]*f,u=G[i]*b*wm;q[0]=(float)(C0+v+u*.35);q[1]=(float)(C1+v);q[2]=(float)(C2+v*.85-u*.8);}}});}
/* aged: what years did to it (media-atelier-1.js, age, the loop over all pixels, line by line). */
typedef struct{int w,h,c,p,g,T,L,B,CR,CD,rows,cols,E0,E1,V0,V1,by,keep,near,fat,laid0,weave,varnish,under,loss;double lk,rub,fade,ed,fb,wv,thin,fine,broad,lossEdge,lossA,laid1,creaseDark,un[3],va,vc[3],vl;}Aged;
EXPORT("aged") void aged(const Aged*a_){share(a_->h,16,^(int from,int to){const Aged*A=a_;const int w=A->w,h=A->h;const float*g=(const float*)A->g,*T=(const float*)A->T,*L=(const float*)A->L,*B=(const float*)A->B,*CR=(const float*)A->CR,*CD=(const float*)A->CD,*rows=(const float*)A->rows,*cols=(const float*)A->cols,*E0=(const float*)A->E0,*E1=(const float*)A->E1,*V0=(const float*)A->V0,*V1=(const float*)A->V1;const double*by=(const double*)A->by;const u8*keep=(const u8*)A->keep;
 const double lk=A->lk,rub=A->rub,fade=A->fade,ed=A->ed,fb=A->fb,wv=A->wv,thin=A->thin,fine=A->fine,broad=A->broad;
 for(int y=from;y<to;y++){int i=y*w;float*c=(float*)A->c+i*3;const float*G=g+i*3;const u8*p=(const u8*)A->p+i;for(int x=0;x<w;x++,i++,c+=3,G+=3){const int pg=p[x];const double fr=by[pg];double r0=c[0],g0=c[1],b0=c[2];const double t=T[(y*37&255)<<8|(x&255)],u=T[((y*91+7)&255)<<8|((x*3+y)&255)];
  if(L&&pg){const double cr=CR?CR[i]:0,ex=(double)imin(x,w-1-x)/w,ey=(double)imin(y,h-1-y)/h,en=A->near?0:hi2(0,1-lo2(ex,ey)/.12)*A->lossEdge,v=L[i]+fr*lk*.95+cr*(.38+fr*.45)+en*fr*.5-1.02;
   if(v>0){const double a=lo2(1,v*9)*A->lossA;const int ug=A->under&&!keep[pg];const double R=ug?A->un[0]:G[0],E=ug?A->un[1]:G[1],U=ug?A->un[2]:G[2];r0+=(R-r0)*a;g0+=(E-g0)*a;b0+=(U-b0)*a;}else if(v>-.10&&fr>.2){const double a=(v+.10)*2.2*fr;r0+=(G[0]-r0)*a;g0+=(G[1]-g0)*a;b0+=(G[2]-b0)*a;}}
  if(pg&&(rub!=0||fade!=0)){const double a=clamp(fade+rub*(.35+B[i]*.5+t*.5),0,.8);r0+=(G[0]-r0)*a;g0+=(G[1]-g0)*a;b0+=(G[2]-b0)*a;}
  double v=t*fine+B[i]*broad;if(wv!=0)v+=(((x>>A->fat)+(y>>A->fat))&1?rows[y]:cols[x])*wv/255*(pg?thin:1);if(fb!=0&&u>.72)v-=(u-.72)*fb/255*(pg?.5:1)*4;if(A->laid0&&y%A->laid0==0)v-=A->laid1/255;if(CD&&CD[i]!=0)v-=CD[i]*A->creaseDark/255;
  if(ed!=0){const double q=lo2(lo2(x/(double)V0[y],(w-1-x)/(double)V1[y]),lo2(y/(double)E0[x],(h-1-y)/(double)E1[x])),k=hi2(0,1-q);if(k!=0)v-=k*k*ed*.62*(1.1+B[i]*1.6+(u-.5)*.5);}
  if(A->varnish&&pg){const double a=A->va;r0*=1-a*(1-A->vc[0]);g0*=1-a*(1-A->vc[1]);b0*=1-a*(1-A->vc[2]);r0+=A->vl;g0+=A->vl;b0+=A->vl*.8;}c[0]=(float)(r0+v);c[1]=(float)(g0+v*.98);c[2]=(float)(b0+v*.9);}}});}
/* toBytes: 0..1 as an Uint8ClampedArray takes v * 255 + .5, opaque. */
EXPORT("toBytes") void toBytes(CF c,u8*restrict o,int w,int h){share(h,32,^(int from,int to){const float*q=c+from*w*3;u8*e=o+from*w*4;for(int i=(to-from)*w;i--;q+=3,e+=4){e[0]=u8c(q[0]*255.+.5);e[1]=u8c(q[1]*255.+.5);e[2]=u8c(q[2]*255.+.5);e[3]=255;}});}

// ---------------------------------------------------------------- media-antique.js: brush and pen
/* strokes: n strokes one over the other into rgb (0..1) and H (thickness) of w x h. S: 20 numbers each: 0 kind (0 brush, 1 pen), 1 points, 2 where they begin in pts (x y ..), 3 width, 4-6 colour, 7 strength, 8 what thing it may not leave (-1 any), 9 thickness, 10 which shape
   or, from 100 on, where its table begins in tab, 11 seed (z of the pen), 12 rag; brush: 11 seed, 12 dry, 13 soft, 14 streak, 15 lay, 16 fade, 17 bristles, 18 its number in mark. T: 256 x 256 hairs. Bands of rows are done at the same time, each with all strokes in their order. reach: 2n, room. */
static inline double formed(int k,const double*tab,double t,int i){const double PI=3.141592653589793;switch(k){case 0:return m_pow(m_sin(PI*c01(t*.94+.03)),.6);case 1:return lo2(1,.35+3*t)*m_pow(c01(1.02-t),.55);case 2:return 1;case 3:return .45+.55*m_sin(PI*c01(t));case 4:return lo2(1,5*t+.25)*lo2(1,5*(1-t)+.2);}return tab[k-100+i];}
static void brushed(const double*S,const double*p,const double*tab,float*rgb,float*H,const u8*id,unsigned*mark,const float*T,int w,int h,int Y0,int Y1){const int m=(int)S[1],own=(int)S[8],form=(int)S[10];const double W=S[3],c0=S[4],c1=S[5],c2=S[6],a0=S[7],th=S[9],dry=S[12],soft=S[13],st=S[14],lay=S[15],fade=S[16],br=S[17];const int sd=(int)S[11],sh=(sd>>8)+128,sl=sd&255;const unsigned turn=(unsigned)S[18];const double edge=1-soft,iS=1/(soft+.02);const int relief=th!=0||lay!=0;
 double L=0;for(int i=1;i<m;i++)L+=hypot2(p[i*2]-p[i*2-2],p[i*2+1]-p[i*2-1]);if(L<.5)return;const int N=(int)hi2(2,ce(L/.80));int i=0;double s0=0,l=hypot2(p[2]-p[0],p[3]-p[1]);
 for(int k=0;k<=N;k++){const double s=L*k/N;while(i<m-2&&s>s0+l){s0+=l;i++;l=hypot2(p[i*2+2]-p[i*2],p[i*2+3]-p[i*2+1]);}const double f=l>0?c01((s-s0)/l):0,x=p[i*2]+(p[i*2+2]-p[i*2])*f,y=p[i*2+1]+(p[i*2+3]-p[i*2+1])*f;const double t=(double)k/N;
  if(y+W*1.02+2<Y0||y-W*1.02-2>Y1)if(form<5)continue;
  const int j=imin(m-1,i+2),b=imax(0,i-1);double tx=(p[i*2+2]-p[b*2])*(1-f)+(p[j*2]-p[i*2])*f,ty=(p[i*2+3]-p[b*2+1])*(1-f)+(p[j*2+1]-p[i*2+1])*f;const double tl=some(hypot2(tx,ty));tx/=tl;ty/=tl;const double w1=W*formed(form,tab,t,k);if(w1<.25)continue;const int M=(int)ce(w1/.80);const double rel=w1/M,ax=-ty*rel,ay=tx*rel,dt=dry!=0?dry*(.55+.75*t)+.10:0,af=fade!=0?a0*(1-fade*smooth(.4,1,t)):a0;const int col=(int)(s*.55+sl)&255;double px=x+ty*w1+.5,py=y-tx*w1+.5;
  for(int v=-M;v<=M;v++,px+=ax,py+=ay){if(px<0||py<0||px>=w||py>=h)continue;const int Y=(int)py;if(Y<Y0||Y>=Y1)continue;const int q=Y*w+(int)px;if(mark[q]==turn)continue;mark[q]=turn;if(own>=0&&id[q]!=own)continue;const double u=(double)(v<0?-v:v)/M,z=T[((int)(v*rel*2.3+sh)&255)<<8|col];double a=af;
   if(u>edge){const double e=(1.02-u)*iS;a*=e*e*(3-2*e);}if(dt!=0){const double g=(dt-z*.9)*2.9412;if(g>0){if(g>=1)continue;a*=1-g*g*(3-2*g);}}if(a<.004)continue;const double g=1+(z-.5)*st;float*r=rgb+q*3;r[0]=(float)(r[0]+(c0*g-r[0])*a);r[1]=(float)(r[1]+(c1*g-r[1])*a);r[2]=(float)(r[2]+(c2*g-r[2])*a);
   if(relief)H[q]=(float)(H[q]+(th*(.35+(z-.5)*br+(u>.55?u<.9?.5*smooth(.55,.9,u):.5:0))-H[q]*lay)*a);}}}
static void penned(const double*S,const double*p,const double*tab,float*rgb,float*H,const u8*id,const float*T,int w,int h,int Y0,int Y1){const int m=(int)S[1],own=(int)S[8],form=(int)S[10],z=(int)S[11];const double c0=S[4],c1=S[5],c2=S[6],g=S[7],th=S[9],rag=S[12],L=S[13];double s=0;int n=0;
 for(int i=1;i<m;i++){const double x0=p[i*2-2],y0=p[i*2-1],x1=p[i*2],y1=p[i*2+1],l=hypot2(x1-x0,y1-y0);if(l==0)continue;const int k=(int)hi2(1,ce(l/.80));const double tx=(x1-x0)/l,ty=(y1-y0)/l;
  for(int j=0;j<k;j++,n++){const double v=(j+.5)/k,W=form>=100?tab[form-100+n]:S[3];if(W<=.05)continue;const double y=y0+(y1-y0)*v;if(y+W+2<Y0||y-W-2>Y1)continue;double gg=g*(l/k);if(rag!=0)gg*=1-rag*smooth(.35,.62,T[(z&255)<<8|((int)((s+l*v)*.9+(z>>8))&255)]);const double x=x0+(x1-x0)*v;int r=1;double step=0;if(W<1.5)gg*=W/1.2;else{r=(int)ce((W-.6)/.8);step=(W-.9)/imax(1,r-1);}
   for(int e=0;e<r;e++){const double d=r>1?(e-(r-1)/2.)*step:0,X=x-ty*d,Y=y+tx*d,kk=gg*(r>1?.72:.85);const int a=(int)fl(X),b=(int)fl(Y);if(a<0||b<0||a>=w-1||b>=h-1)continue;const double u=X-a,t=Y-b,q[4]={kk*(1-u)*(1-t),kk*u*(1-t),kk*(1-u)*t,kk*u*t};
    for(int c=0;c<4;c++){const int y2=b+(c>>1);double o=q[c];if(y2<Y0||y2>=Y1||o<.002)continue;const int at=y2*w+a+(c&1);if(own>=0&&id[at]!=own)continue;if(o>.9)o=.9;float*f=rgb+at*3;f[0]=(float)(f[0]+(c0-f[0])*o);f[1]=(float)(f[1]+(c1-f[1])*o);f[2]=(float)(f[2]+(c2-f[2])*o);if(th!=0)H[at]=(float)(H[at]+(th-H[at])*o);}}}s+=l;}}
EXPORT("strokes") void strokes(const double*S,int n,const double*pts,const double*tab,float*rgb,float*H,const u8*id,unsigned*mark,const float*T,int w,int h,float*reach){int top=h,low=0;
 for(int i=0;i<n;i++){const double*s=S+i*20,*p=pts+(int)s[2];double a=1e9,b=-1e9,W=s[3];const int m=(int)s[1],form=(int)s[10];if(form>=100)W*=s[19];else W*=1.02;for(int j=0;j<m;j++){a=lo2(a,p[j*2+1]);b=hi2(b,p[j*2+1]);}a-=W+3;b+=W+3;reach[i*2]=(float)a;reach[i*2+1]=(float)b;top=imin(top,(int)hi2(0,a));low=imax(low,(int)lo2(h,b+1));}
 if(low<=top)return;share(low-top,n<4?1<<30:imax(24,(low-top)/40),^(int from,int to){const int Y0=top+from,Y1=top+to;for(int i=0;i<n;i++){if(reach[i*2]>Y1||reach[i*2+1]<Y0)continue;const double*s=S+i*20,*p=pts+(int)s[2];if(s[0]!=0)penned(s,p,tab,rgb,H,id,T,w,h,Y0,Y1);else brushed(s,p,tab,rgb,H,id,mark,T,w,h,Y0,Y1);}});}
// ---------------------------------------------------------------- media-lines.js, media-print.js
/* corners: where borders() left an edge at all, row by row: the only places a walk along them can begin. */
EXPORT("corners") int corners(const u8*eh,const u8*ev,int W,int w,int h,int*restrict o){int n=0;for(int y=1;y<h;y++)for(int x=1;x<w;x++){const int c=y*W+x;if(eh[c]|eh[c-1]|ev[c]|ev[c-W])o[n++]=c;}return n;}
/* middle: the lightness in the middle of all open skin (every 37th place); -1 without skin. v: n/37+1 doubles */
EXPORT("middle") double middle(const u8*restrict zone,CF mask,CF alb,int n,double*restrict v){int m=0;for(int i=0;i<n;i+=37)if(zone[i]==1&&mask[i]>.9)v[m++]=.2126*alb[i*3]+.7152*alb[i*3+1]+.0722*alb[i*3+2];if(!m)return -1;const int k=m>>1;int lo=0,hi=m-1;while(lo<hi){const double p=v[(lo+hi)>>1];int i=lo,j=hi;while(i<=j){while(v[i]<p)i++;while(v[j]>p)j--;if(i<=j){const double t=v[i];v[i++]=v[j];v[j--]=t;}}if(k<=j)hi=j;else if(k>=i)lo=i;else break;}return v[k];}
/* tones: how dark a drawn sheet is at every place. p: top hid dark skin black sheen white fold steps hair gloss ref; hi: where the lights go, or 0 */
EXPORT("tones") void tones(const u8*zone,CF lit,CF light,CF ac,CF s4,CF s9,CF c4,CF fig,CF h6,CF SE,const double*p,F D,F hi,int w,int h,int w2,int h2){const double top=p[0],dk=p[2],skin=p[3],black=p[4],sheen=p[5],white=p[6],fold=p[7],steps=p[8],hair=p[9],gloss=p[10],ref=p[11];const int hid=p[1]!=0;
 share(h,32,^(int from,int to){for(int i=from*w,k=i*3;i<to*w;i++,k+=3){const int z=zone[i];if(!z)continue;const double y=hid&&z!=3&&z!=4?.42*light[i]:.2126*lit[k]+.7152*lit[k+1]+.0722*lit[k+2];const int o=imin(h2-1,(i/w)>>1)*w2+imin(w2-1,(i%w)>>1);double d;
  if(z==4){const double a=ac[o],s=lo2(1.12,mixd(seen45(SE,light[i]/top),s4[o],.65)),m=s9[o],f=clamp((m-s)*fold,-.30,.40),dye=smooth(.90,.16,a),y2=seen45(SE,y/(top*.72)),t=c4[o]-y2,s2=c01(s-f*.6),bk=black-sheen*m_pow(smooth(.34,1.04,s2),1.4),wt=white*m_pow(smooth(1.03,.36,s2),1.25);
   d=mixd(wt,bk,dye)+f*mixd(.55,.40,dye)+clamp(t,-.25,.25)*.35*fig[o];if(hi)hi[i]=(float)c01((1-dye)*smooth(.80,1.06,s2-f)+dye*.42*gloss*smooth(.94,1.09,s2-f*1.5));}
  else if(z==3){const double l=seen45(SE,y/(top*.72)),m=h6[o];d=c01((1.04-m)*1.08+(m-l)*1.9)*hair;if(hi)hi[i]=(float)(.7*smooth(.05,.20,l-m));}
  else{const double l=seen45(SE,y*ref),x=c01((1.02-l)/.66);if(hi&&z==1)hi[i]=(float)(smooth(mixd(.97,.82,dk),mixd(1.13,1.08,dk),l)*mixd(1,.7,dk));const double t=mixd(x,.30*smooth(.10,.32,x)+.40*smooth(.44,.70,x)+.30*x,steps);d=t*mixd(skin,.74,dk)+.17*dk*(1-.95*smooth(.66,.98,l));}
  D[i]=(float)clamp(d,0,.985);}});}
/* quarter: the mean of every four places on the half grid */
EXPORT("quarter") void quarter(CF D,F q,int w,int w2,int h2){share(h2,32,^(int a,int b){for(int y=a,i=a*w2;y<b;y++)for(int x=0,p=y*2*w;x<w2;x++,i++,p+=2)q[i]=(float)(((double)D[p]+D[p+1]+D[p+w]+D[p+w+1])/4);});}
/* sharpened: what is darker than its surroundings (m, half grid) darker still, most of all where the likeness sits */
static inline double g2(double x,double y,double rx,double ry){const double d=x*x/rx/rx+y*y/ry/ry;return d>6?0:m_exp(-d);}
static inline double feat(double a,double y){return y<6.3||y>7.7?0:lo2(1,g2(a-.32,y-7.29,.19,.10)+.6*g2(a-.33,y-7.45,.2,.07)+g2(a-.09,y-6.87,.12,.06)+g2(a,y-6.605,.26,.085));}
EXPORT("sharpened") void sharpened(F D,CF m,const u8*zone,CF R,int w,int h,int w2,double sharp){share(h,32,^(int a,int b){for(int i=a*w,k=i*3;i<b*w;i++,k+=3){const int z=zone[i];if(z==1||z==2||z>4){const double f=z!=1?1:feat(mag(R[k]),R[k+1]),e=(double)D[i]-m[((i/w)>>1)*w2+((i%w)>>1)];D[i]=(float)clamp(D[i]+e*sharp*(.35+f),0,.97);}}});}
// ---------------------------------------------------------------- media-antique.js: looking
/* pooled: means inside one kind of thing (tab[id[i]] is not 0), worked out at half size and only where it is. src: k times {from, step, channel, into}; room: (k+1) 2 (A + w) numbers, A = (w/2+2)(h/2+2) */
EXPORT("pooled") void pooled(const u8*id,const u8*tab,int w,int h,double r,const int*src,int k,float*room){int x0=w,x1=-1,y0=h,y1=-1;for(int y=0;y<h;y++){const u8*p=id+y*w;int a=0,b=w-1;while(a<w&&!tab[p[a]])a++;if(a==w)continue;while(!tab[p[b]])b--;x0=imin(x0,a);x1=imax(x1,b);if(y<y0)y0=y;y1=y;}if(x1<0)return;
 const int X1=x1,Y1=y1,Y0=y0,pad=(int)ce(r*1.5)+2;x0=imax(0,x0-pad)&~1;y0=imax(0,y0-pad)&~1;const int W2=((imin(w-1,x1+pad)-x0)>>1)+1,H2=((imin(h-1,y1+pad)-y0)>>1)+1,A=W2*H2,ox=x0,oy=y0,br=imax(1,(int)fl(r/2+.5));
 share(k+1,1,^(int from,int to){for(int j=from;j<to;j++){float*v=room+j*A;clear(v,0,A);const float*s=j?(const float*)src[j*4-4]:0;const int st=j?src[j*4-3]:0,ch=j?src[j*4-2]:0;for(int y=Y0;y<=Y1;y++){const u8*p=id+y*w;float*o=v+((y-oy)>>1)*W2;if(!j){for(int x=ox;x<=X1;x++)if(tab[p[x]])o[(x-ox)>>1]+=1;}else{const float*q=s+(long)y*w*st+ch;for(int x=ox;x<=X1;x++)if(tab[p[x]])o[(x-ox)>>1]+=q[x*st];}}
  blur(v,room+(k+1)*A+j*(A+W2),room+(k+1)*A+j*(A+W2)+A,W2,H2,br,3);}});
 share(Y1-Y0+1,24,^(int from,int to){for(int y=Y0+from;y<Y0+to;y++){const double Y=clamp((y-oy-.5)/2,0,H2-1.001);const int b=(int)Y,d=b<H2-1?W2:0;const double t=Y-b;const u8*p=id+y*w;for(int x=ox;x<=X1;x++){if(!tab[p[x]])continue;const double X=clamp((x-ox-.5)/2,0,W2-1.001);const int a=(int)X,q=b*W2+a,e=a<W2-1?1:0;const double u=X-a,A0=(1-u)*(1-t),B=u*(1-t),C=(1-u)*t,D=u*t,z=1/hi2(1e-4,room[q]*A0+room[q+e]*B+room[q+d]*C+room[q+d+e]*D);
   for(int j=1;j<=k;j++){const float*v=room+j*A;const int*g=src+j*4-4;((float*)g[3])[((long)y*w+x)*g[1]+g[2]]=(float)((v[q]*A0+v[q+e]*B+v[q+d]*C+v[q+d+e]*D)*z);}}}});}
/* things: which thing lies at every place: 1 face 2 neck 4 hair 5 beard, 8 and up the cloths in the order they are met. K: skin eye hair; key: up to 201 of kind * 64 + part; count: how many places each has. Returns the number of cloths. */
EXPORT("things") int things(const u8*kind,const u8*part,CF mask,CF R,int n,int skin,int eye,int hair,u8*restrict id,int*restrict key,int*restrict count,u8*restrict named){int m=0;for(int i=0;i<16384;i++)named[i]=0;for(int i=0;i<n;i++){if(!(mask[i]>.5))continue;const int k=kind[i];if(k==skin||k==eye){const float*q=R+i*3;const double X=mag(q[0]),Y=q[1],Z=q[2];id[i]=!Y&&!X?1:(Y<6.155+.70*m_pow(X/.72,2.2)&&!(Y>6.3&&Z>.95&&X<.6))||(Y<6.72&&Z<.50)||(Y<6.25+.34*X&&Z<1.41-.42*X)?2:1;}else if(k==hair)id[i]=part[i]==4?5:4;else{const int c=k*64+part[i];int v=named[c];if(!v){if(m>200)v=8;else{key[m]=c;count[m]=0;v=8+m++;}named[c]=(u8)v;}id[i]=(u8)v;count[v-8]++;}}return m;}
/* alone: single hairs that stand against the wall: fewer than 13 of the 25 places round them are anything. */
EXPORT("alone") int alone(const u8*id,int w,int h,int*o){int n=0;for(int y=2;y<h-2;y++)for(int x=2,i=y*w+2;x<w-2;x++,i++)if(id[i]==4||id[i]==5){int c=0;for(int b=-2;b<=2;b++){const u8*p=id+i+b*w;c+=!!p[-2]+!!p[-1]+!!p[0]+!!p[1]+!!p[2];}if(c<13)o[n++]=i;}return n;}
/* cheek: the light that 93 of 100 places of lit skin stay below. */
EXPORT("cheek") double cheek(const u8*id,CF mask,CF L,int n,F v){int m=0;for(int i=0;i<n;i+=5)if((id[i]==1||id[i]==2)&&mask[i]>.9)v[m++]=L[i];return m?kth(v,m,(int)fl(m*.93)):1.4;}
EXPORT("toned") void toned(CF mask,CF L,double top,CF T,F tone,int n){for(int i=0;i<n;i++)if(mask[i]>.02){const double v=L[i]/top;tone[i]=(float)(v>=1.6?1.3:v>0?T[(int)(v*1024+.5)]:0);}}
/* seeing: a painter looks into the shadow a brow or a brim throws and sees the turn of the head there. */
EXPORT("seeing") void seeing(const u8*id,CF R,CF N,F tone,double lamp,double clear,int n){share(n,1<<15,^(int a,int b){for(int i=a,q=a*3;i<b;i++,q+=3)if(id[i]==1&&R[q+1]>6.25){const double u=N[q]*lamp*.55+N[q+1]*.50+N[q+2]*.67,v=m_pow(clear*(hi2(0,u)*.80+.22+.18*hi2(0,-N[q]*lamp*.85-N[q+1]*.2+N[q+2]*.25)),.55);if(v>tone[i])tone[i]=(float)(tone[i]+(v-tone[i])*.85);}});}
/* features: round lids, nose and mouth a finer mean (t) takes the place of the broad one (o). */
EXPORT("features") void features(CF R,CF t,F o,double keen,int n){share(n,1<<15,^(int a,int b){for(int i=a;i<b;i++)if(t[i]){const double X=mag(R[i*3]),Y=R[i*3+1],k=hi2(hi2(smooth(1.25,.75,hypot2((X-.30)/.27,(Y-7.28)/.20)),smooth(1.2,.8,hypot2(X/.27,(Y-6.98)/.28))),smooth(1.25,.8,hypot2(X/.44,(Y-6.62)/.25)));if(k>0)o[i]=(float)mixd(o[i],t[i],k*keen);}});}
/* coarse: how much of every stuff there is (all), how much of it has its like at a distance d (inn), and at D (deep): 1024 each. Returns the places of cloth. */
EXPORT("coarse") int coarse(const u8*kind,const u8*part,CF mask,int w,int h,int d,int D,int*restrict all,int*restrict inn,int*restrict deep){int c=0;for(int i=0;i<1024;i++)all[i]=inn[i]=deep[i]=0;
#define SAME(s) (kind[i-(s)]==k&&kind[i+(s)]==k&&kind[i-(s)*w]==k&&kind[i+(s)*w]==k&&part[i-(s)]==p&&part[i+(s)]==p&&part[i-(s)*w]==p&&part[i+(s)*w]==p)
 for(int y=D;y<h-D;y++)for(int x=D,i=y*w+D;x<w-D;x++,i++){const int k=kind[i],p=part[i];if(k<4||!(mask[i]>.5))continue;const int v=(k*64+p)&1023;all[v]++;c++;if(SAME(d)){inn[v]++;if(SAME(D))deep[v]++;}}return c;}
#undef SAME
/* figured: how strongly a cloth is patterned: o = |L - m| where there is a mean, then a step of it. */
EXPORT("rooted") void rooted(const u8*id,CF alb,F L,int n){for(int i=0,q=0;i<n;i++,q+=3)if(id[i]>=8)L[i]=(float)root(hi2(0,.3*alb[q]+.59*alb[q+1]+.11*alb[q+2]));}
EXPORT("apartFrom") void apartFrom(CF L,CF m,F g,int n){for(int i=0;i<n;i++)if(m[i]>0)g[i]=(float)mag((double)L[i]-m[i]);}
EXPORT("stepped") void stepped(CF m,F g,double a,double b,int n){for(int i=0;i<n;i++)g[i]=(float)smooth(a,b,m[i]);}
// ---------------------------------------------------------------- pose.js: points that go along with arms and trunk
#define DOWN 2.28
#define WRIST 4.42
static inline void by(const double*restrict M,double g,double*restrict v){const double k=g*32;const int i=k<32?(int)k:31;const double f=k-i,e=1-f,*a=M+i*9,*b=a+9,x=v[0],y=v[1],z=v[2];for(int r=0;r<3;r++)v[r]=(a[r*3]*e+b[r*3]*f)*x+(a[r*3+1]*e+b[r*3+1]*f)*y+(a[r*3+2]*e+b[r*3+2]*f)*z;}
static double cutIn(double x,double c,double kb,double slim){const double o=smooth(.15,-.75,c),near=m_exp(-(x*x)/.10),low=smooth(-1.75,-.45,x),high=smooth(2.0,1.0,x);return 1-slim*low*mixd(.45,1,high)*mixd(.10,mixd(.24,.24-.34*near,o),kb)+slim*.05*kb*o*m_exp(-((x+.05)*(x+.05))/.02);}
/* moved: the points p (step numbers each) and their directions n0 where they go: into q and nn, which hold copies already. w t d o: the shares (or 0). A: for each arm S E down shift kb bend held unit (16), then neck: top and end of the
   leaning, low (3), front (3), slim, inner, u0, u. M: ramps of the left arm (fold twist swing), of the right one, of the trunk. mid: the middle of a sleeve, left and right. rd rq on: an even sleeve (or 0). Returns whether anything moved. */
EXPORT("moved") int moved(CF p,int step,int n,F q,CF n0,F nn,CF w,CF t,CF d,CF go,const double*A0,const int*M,CF midl,CF midr,CF rd,CF rq,CN on,CF uv){int any=0,*any_=&any;const double*Z=A0+32,ya=Z[0],yb=Z[1],*O=Z+2,*F0=Z+5,slim=Z[8],inner=Z[9],u0=Z[10],us=Z[11];
 share(n,2048,^(int from,int to){int some=0;for(int i=from;i<to;i++){const float*P=p+i*step;const double g0=w?w[i]:0,g=mag(g0),y0=P[1];const int lean=M[6]&&y0<ya;if(g<.002&&!lean)continue;some=1;double v[3]={P[0],P[1],P[2]},D[3]={0,0,0};if(n0)for(int k=0;k<3;k++)D[k]=n0[i*3+k];
  if(g>=.002){const int r=!(g0>0);const double*A=A0+r*16,*S=A,*E=A+3,*a=A+6,*sh=A+9,kb=A[12];const int*R=M+r*3;const double tt=(double)t[i]+(d?d[i]:0),h=smooth(DOWN-.52,DOWN+.52,tt)*g,tw=smooth(.2,2.1,tt)*g;if(go)for(int k=0;k<3;k++)v[k]+=go[i*3+k];
   if(slim>0&&tt>.8&&rd&&uv){const double y=clamp((tt-1)*4,0,16-1.001);const int j=(int)y;const double b=y-j,k=slim*g*smooth(.8,1.5,tt)*(on[j]?on[j+1]:0);if(k>0){double u=(uv[i*2]-u0)*us;u-=16*__builtin_trunc(u/16);const int hh=(int)u;const double f=u-hh;const int o0=(j*16+hh)*3,o1=(j*16+(hh+1)%16)*3;const double x=v[0]-S[0],y=v[1]-S[1],z=v[2]-S[2],l=x*a[0]+y*a[1]+z*a[2];
#define AT(T,e) ((T[o0+e]*(1-f)+T[o1+e]*f)*(1-b)+(T[o0+48+e]*(1-f)+T[o1+48+e]*f)*b)
     const double rx=x-a[0]*l-AT(rq,0),ry=y-a[1]*l-AT(rq,1),rz=z-a[2]*l-AT(rq,2);double m=root(rx*rx+ry*ry+rz*rz);if(!m)m=1;const double s=.05*m_tanh(m/.05)/m;v[0]+=k*(AT(rd,0)+rx*s-x+a[0]*l);v[1]+=k*(AT(rd,1)+ry*s-y+a[1]*l);v[2]+=k*(AT(rd,2)+rz*s-z+a[2]*l);
#undef AT
    }}
   if(slim>0&&tt>DOWN-1.8){const double x=v[0]-S[0],y=v[1]-S[1],z=v[2]-S[2],l=x*a[0]+y*a[1]+z*a[2],f=clamp((tt-1)*4,0,16-1.001);const float*c=g0>0?midl:midr;const int j=(int)f*3;const double e=f-(int)f,cx=mixd(c[j],c[j+3],e),cy=mixd(c[j+1],c[j+4],e),cz=mixd(c[j+2],c[j+5],e),X=x-a[0]*l-cx,Y=y-a[1]*l-cy,Q=z-a[2]*l-cz;double m=root(X*X+Y*Y+Q*Q);if(!m)m=1;
    const double k=mixd(1,cutIn(tt-DOWN,(X*F0[0]+Y*F0[1]+Q*F0[2])/m,kb,slim)*(A[14]?1-.20*slim*smooth(2.9,4.2,tt):1),g),dd=1-g*lo2(1,slim*3)*smooth(1.1,2.3,tt);v[0]=S[0]+a[0]*l+X*k+cx*dd;v[1]=S[1]+a[1]*l+Y*k+cy*dd;v[2]=S[2]+a[2]*l+Q*k+cz*dd;}
   if((d&&d[i])||(inner&&tt>DOWN-.9)){const double e=d?d[i]*A[15]:0,k=(1-(e?.24:0)*smooth(DOWN,WRIST,tt))*(1-inner*smooth(DOWN-.9,DOWN+.4,tt));if(k<1){const double x=v[0]-S[0],y=v[1]-S[1],z=v[2]-S[2],l=x*a[0]+y*a[1]+z*a[2];v[0]=S[0]+a[0]*l+(x-a[0]*l)*k;v[1]=S[1]+a[1]*l+(y-a[1]*l)*k;v[2]=S[2]+a[2]*l+(z-a[2]*l)*k;}for(int c=0;c<3;c++)v[c]+=a[c]*e;}
   if(h>0&&A[13]){const double*G=(const double*)R[0];for(int c=0;c<3;c++)v[c]-=E[c];by(G,h,v);for(int c=0;c<3;c++)v[c]+=E[c];if(n0)by(G,h,D);}
   for(int c=0;c<3;c++)v[c]-=S[c];if(tw>0){by((const double*)R[1],tw,v);if(n0)by((const double*)R[1],tw,D);}by((const double*)R[2],g,v);if(n0)by((const double*)R[2],g,D);for(int c=0;c<3;c++)v[c]+=S[c]+sh[c]*g;}
  if(lean){const double k=smooth(ya,yb,y0);const double*L=(const double*)M[6];for(int c=0;c<3;c++)v[c]-=O[c];by(L,k,v);for(int c=0;c<3;c++)v[c]+=O[c];if(n0)by(L,k,D);}
  for(int c=0;c<3;c++)q[i*step+c]=(float)v[c];if(n0){double l=root(D[0]*D[0]+D[1]*D[1]+D[2]*D[2]);if(!l)l=1;for(int c=0;c<3;c++)nn[i*3+c]=(float)(D[c]/l);}}
 if(some)__atomic_store_n(any_,1,__ATOMIC_RELAXED);});return any;}
// ---------------------------------------------------------------- scene.js: arrays from the graphics card
/* Half numbers to whole ones, exactly, four at a time. */
static inline V wide4(V h){const V s=wasm_i32x4_shl(wasm_v128_and(h,wasm_i32x4_splat(0x8000)),16),f=wasm_f32x4_mul(wasm_i32x4_shl(wasm_v128_and(h,wasm_i32x4_splat(0x7fff)),13),wasm_i32x4_splat(0x77800000));return wasm_v128_or(wasm_v128_or(f,wasm_v128_and(wasm_f32x4_ge(f,wasm_f32x4_splat(65536)),wasm_i32x4_splat(0x7f800000))),s);}
/* spill: one texture of the sitter, read in blocks of 16 x 16 pixels, into the arrays that painters get. where: for each block of the sheet its place among those that were read, or -1: nobody is there, and it is empty (bg). raw: so many
   numbers a pixel (each), half ones or whole ones; a: the first na of them, b: the nb after those, as bytes if so wished; a and b may be 0. */
EXPORT("spill") void spill(const void*raw,int half,int each,CN where,F a,int na,void*b,int nb,int bytes,const float*bg,int w,int h){const int tw=(w+15)/16;share((h+15)/16,2,^(int from,int to){for(int ty=from;ty<to;ty++)for(int y=ty*16;y<imin(h,ty*16+16);y++){float*A=a?a+y*w*na:0,*G=b&&!bytes?(float*)b+y*w*nb:0;uint8_t*U=b&&bytes?(uint8_t*)b+y*w:0;
  for(int tx=0;tx<tw;tx++){const int at=where[ty*tw+tx],x0=tx*16,n=imin(16,w-x0);if(at<0){for(int x=x0;x<x0+n;x++){if(A)for(int k=0;k<na;k++)A[x*na+k]=bg[k];if(G)for(int k=0;k<nb;k++)G[x*nb+k]=bg[na+k];if(U)U[x]=(uint8_t)bg[na];}continue;}
   const uint8_t*p=(const uint8_t*)raw+(at*256+(y&15)*16)*each*(half?2:4);
   for(int i=0;i<n;i++){const int x=x0+i;const V v=half?wide4(wasm_u32x4_extend_low_u16x8(each==4?wasm_v128_load64_zero(p+i*8):wasm_v128_load32_zero(p+i*4))):wasm_v128_load(p+i*16);float t[4];wasm_v128_store(t,v);if(A)for(int k=0;k<na;k++)A[x*na+k]=t[k];if(G)for(int k=0;k<nb;k++)G[x*nb+k]=t[na+k];if(U)U[x]=(uint8_t)(t[na]+.5f);}}}});}
// ---------------------------------------------------------------- fields.js: means, islands and pieces on a grid
typedef const unsigned short*restrict CS;static inline void none(void*p,int n){u8*q=p;for(int i=0;i<n;i++)q[i]=0;}
/* within: the mean of f (doubles) round every place, of the places of its own thing z alone (0: nothing). b: the box of each thing (x0 y0 x1 y1 number), m things; at: where in room each may work. */
EXPORT("within") void within(const double*restrict f,CS z,int w,int h,int R,const int*b,int m,const int*at,float*room,F out){const int s=R>4?2:1,r=imax(1,(int)round5(1.22*R/s)),pad=2*R+2;share(m,1,^(int from,int to){for(int j=from;j<to;j++){const int*q=b+j*5,x0=imax(0,q[0]-pad),y0=imax(0,q[1]-pad),W=(imin(w,q[2]+pad+1)-x0+s-1)/s,H=(imin(h,q[3]+pad+1)-y0+s-1)/s,k=q[4],n=W*H;float*A=room+at[j],*C=A+n,*T=C+n,*L=T+n;none(A,n*8);
  for(int y=q[1];y<=q[3];y++){const int o=((y-y0)/s)*W;for(int x=q[0],i=y*w+x;x<=q[2];x++,i++)if(z[i]==k){const int c=o+(x-x0)/s;A[c]=(float)(A[c]+f[i]);C[c]+=1;}}mist_(A,W,H,r,T,L);mist_(C,W,H,r,T,L);
  for(int y=q[1];y<=q[3];y++)for(int x=q[0],i=y*w+x;x<=q[2];x++,i++)if(z[i]==k){if(s==1){const int c=(y-y0)*W+x-x0;out[i]=(float)(A[c]/(C[c]+1e-6));}else{const double u=hi2(0,(x-x0)/2.-.25),v=hi2(0,(y-y0)/2.-.25);const int X=imin(W-2,(int)u),Y=imin(H-2,(int)v),c=Y*W+X;const double e=u-X,g=v-Y;
#define M(P) ((P[c]*(1-e)+P[c+1]*e)*(1-g)+(P[c+W]*(1-e)+P[c+W+1]*e)*g)
   out[i]=(float)(M(A)/(M(C)+1e-6));
#undef M
  }}}});}
/* swept: islands of less than least places, of one thing z and one value m (0 or 1), take the other value. */
EXPORT("swept") void swept(u8*restrict m,CS z,int w,int n,double least,u8*restrict seen,int*restrict st){none(seen,n);for(int s=0;s<n;s++){if(seen[s]||!z[s])continue;const int v=m[s],k=z[s];int a=0,b=0;st[b++]=s;seen[s]=1;while(a<b){const int q=st[a++],x=q%w;
#define GO(c,t) if((c)&&!seen[t]&&z[t]==k&&m[t]==v){seen[t]=1;st[b++]=t;}
  GO(x,q-1)GO(x<w-1,q+1)GO(q>=w,q-w)GO(q+w<n,q+w)
#undef GO
 }if(b<least)for(int i=0;i<b;i++)m[st[i]]=1-v;}}
/* bits: the connected pieces of one zone and one stuff, cloth also of one depth. o: for each piece zone n X Y XX YY XY x0 x1 y0 y1; returns how many (and one more). */
EXPORT("bits") int bits(const u8*restrict z,const u8*restrict piece,CF dp,int w,int w2,int n,unsigned short*restrict no,int*restrict Q,double*restrict o,int most){int L=1;
#define FAM(v) ((v)==5||(v)==6||(v)==2?1:(v))
#define FULL(i) (((i)/w2)*2*w+((i)%w2)*2)
 for(int s=0;s<n;s++){if(no[s]||!z[s])continue;const int id=L,f=FAM(z[s]),p=piece[s];int a=0,b=0,x0=w2,x1=0,y0=n/w2,y1=0;double X=0,Y=0,XX=0,YY=0,XY=0;Q[b++]=s;no[s]=id;while(a<b){const int q=Q[a++],x=q%w2,y=q/w2;const double d=dp[FULL(q)];X+=x;Y+=y;XX+=(double)x*x;YY+=(double)y*y;XY+=(double)x*y;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;const int T[4]={x?q-1:-1,x<w2-1?q+1:-1,q-w2,q+w2};for(int e=0;e<4;e++){const int t=T[e];if(t>=0&&t<n&&!no[t]&&z[t]&&FAM(z[t])==f&&piece[t]==p&&(f!=4||mag(dp[FULL(t)]-d)<.12)){no[t]=id;Q[b++]=t;}}}
  if(L>65000||L>=most)break;const double V[11]={f,b,X,Y,XX,YY,XY,x0,x1,y0,y1};for(int e=0;e<11;e++)o[L*11+e]=V[e];L++;}return L;}
/* ways: which way a stroke lies round the form of cloth, as doubled angles c s. K: chest front (3), tilt, .42 u; arms: p q (2) d (3) l each (9 numbers with one to spare); per piece P: k cos2a sin2a cq sq. */
EXPORT("ways") void ways(const u8*restrict z,CS bit,CF nx,CF ny,CF nz,int w,int h,const double*K,const double*arms,int na,const double*P,F c0,F s0){share(h,24,^(int from,int to){for(int y=from,i=from*w;y<to;y++)for(int x=0;x<w;x++,i++){if(z[i]!=4)continue;const double X=x*2,Y=y*2,*b=P+bit[i]*5;double ax=K[0]*K[3],ay=1,az=K[2]*K[3],best=K[4];for(int j=0;j<na;j++){const double*a=arms+j*9,dx=a[2]-a[0],dy=a[3]-a[1],t=((X-a[0])*dx+(Y-a[1])*dy)/(a[7]*a[7]);if(t<.16||t>1.15)continue;const double d=mag((X-a[0])*dy-(Y-a[1])*dx)/a[7];if(d<best){best=d;ax=-a[4];ay=-a[5];az=-a[6]+.25;}}
  const double Nx=nx[i],Ny=ny[i],Nz=nz[i],tx=Ny*az-Nz*ay,ty=Nz*ax-Nx*az;double l=tx*tx+ty*ty;if(!l)l=1;double c=(tx*tx-ty*ty)/l,s=-2*tx*ty/l;if(b[0]>=0){c=mixd(c,b[1],b[0]);s=mixd(s,b[2],b[0]);}c0[i]=(float)(c*b[3]-s*b[4]);s0[i]=(float)(c*b[4]+s*b[3]);}});}
EXPORT("angles") void angles(CF s,CF c,F o,int n){share(n,8192,^(int from,int to){for(int i=from;i<to;i++)o[i]=(float)(.5*m_atan2(s[i],c[i]));});}
/* lay: a colour over the paper, v 0..1 of it at every place. */
EXPORT("over") void over(F rgb,CF v,double r,double g,double b,int n){const double C[3]={r,g,b},*c=C;share(n,16384,^(int from,int to){for(int i=from;i<to;i++)if(v[i]>0)for(int j=0;j<3;j++)rgb[i*3+j]=(float)(rgb[i*3+j]+(c[j]-rgb[i*3+j])*v[i]);});}
/* mip: a picture of three numbers a pixel at half the size (u v = half of W H, rounded up). */
EXPORT("mip") void mip(CF s,int W,int H,F d,int u,int v){share(v,16,^(int from,int to){for(int y=from;y<to;y++){const int r=imin(H-1,y*2)*W,t=imin(H-1,y*2+1)*W;for(int x=0;x<u;x++){const int i=imin(W-1,x*2),j=imin(W-1,x*2+1);for(int c=0;c<3;c++)d[(y*u+x)*3+c]=(float)(((double)s[(r+i)*3+c]+s[(r+j)*3+c]+s[(t+i)*3+c]+s[(t+j)*3+c])*.25);}}});}
/* between: a picture of three numbers a pixel out of one that was asked every Z pixels only (W places a row). */
EXPORT("fuller") void fuller(CF a,int W,F T,int w,int h,int Z){share(h,16,^(int from,int to){for(int y=from;y<to;y++){const int b=y/Z,o=b*W;const double t=(double)y/Z-b;F q=T+y*w*3;for(int x=0;x<w;x++){const int c=x/Z,i=(o+c)*3,j=i+W*3;const double u=(double)x/Z-c,A=(1-u)*(1-t),B=u*(1-t),C=(1-u)*t,D=u*t;for(int k=0;k<3;k++)*q++=(float)(a[i+k]*A+a[i+3+k]*B+a[j+k]*C+a[j+3+k]*D);}}});}
