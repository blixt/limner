/* The sums that every loop needs, exactly as base.js and the browser have them: noise, chance, vectors of three. Doubles throughout; both ways of a loop then give the same numbers to the last bit. */
#ifndef SUMS_H
#define SUMS_H
#include <wasm_simd128.h>
#include "threads.h"
#define EXPORT(n) __attribute__((export_name(n)))
#define MATH(n) __attribute__((import_module("m"),import_name(#n)))
typedef unsigned char u8;typedef v128_t V;typedef const float*restrict CF;typedef const int*restrict CN;
MATH(exp) double m_exp(double);MATH(cos) double m_cos(double);MATH(sin) double m_sin(double);MATH(log) double m_log(double);MATH(pow) double m_pow(double,double);MATH(atan2) double m_atan2(double,double);MATH(tanh) double m_tanh(double);
MATH(asin) double m_asin(double);MATH(acos) double m_acos(double);MATH(cbrt) double m_cbrt(double);
#define PI 3.141592653589793
static inline double root(double v){return __builtin_sqrt(v);}static inline double mag(double v){return __builtin_fabs(v);}static inline double fl(double v){return __builtin_floor(v);}static inline double ce(double v){return __builtin_ceil(v);}static inline double tr(double v){return __builtin_trunc(v);}
static inline double lo2(double a,double b){return a<b?a:b;}static inline double hi2(double a,double b){return a>b?a:b;}static inline int imin(int a,int b){return a<b?a:b;}static inline int imax(int a,int b){return a>b?a:b;}
static inline double sgn(double v){return v>0?1:v<0?-1:0;}static inline double round5(double v){const double c=ce(v);return c-.5>v?c-1:c;}/* Math.round */static inline int truth(double v){return v<0||v>0;}static inline double some(double v){return v!=0?v:1;}/* v||1 */
static inline double sq(double v){return v*v;}static inline double rest1(double v){return v-tr(v);}/* v%1 */
static inline double clamp(double v,double a,double b){return v<a?a:v>b?b:v;}static inline double c01(double v){return v<0?0:v>1?1:v;}static inline double mix(double a,double b,double t){return a+(b-a)*t;}
static inline double smooth(double a,double b,double v){const double t=c01((v-a)/(b-a));return t*t*(3-2*t);}
/* Sines, powers and angles of our own (the sums of fdlibm, as V8 has them for all but the sine). Asking the browser costs a way out of WebAssembly and back each time, many times what the sum itself does, and browsers do not agree in the last digit of a double
   anyway, not even one of them with itself on two kinds of processor. These differ from it by one in that digit at most (f_pow by a few), which is gone when a place is written down as a float. m_sin and so on ask the browser: for what leaves here as a double. */
typedef union{double d;struct{unsigned lo;int hi;}w;}Bits;
#define HALF_PI 1.57079632679489655800
/* The sines and cosines of two numbers at once (none above some hundred thousand). */
typedef struct{V s,c;}Two;
#define VS(v) wasm_f64x2_splat(v)
#define VA wasm_f64x2_add
#define VB wasm_f64x2_sub
#define VM wasm_f64x2_mul
static inline Two sincos2(V x){const V n=wasm_f64x2_nearest(VM(x,VS(6.36619772367581382433e-01))),r=VB(x,VM(n,VS(1.57079632673412561417e+00))),w=VM(n,VS(6.07710050650619224932e-11)),y=VB(r,w),t=VB(VB(r,y),w),z=VM(y,y),v=VM(z,y),h=VM(z,VS(.5)),o=VB(VS(1),h);
 const V p=VA(VS(8.33333333332248946124e-03),VM(z,VA(VS(-1.98412698298579493134e-04),VM(z,VA(VS(2.75573137070700676789e-06),VM(z,VA(VS(-2.50507602534068634195e-08),VM(z,VS(1.58969099521155010221e-10))))))))),s=VB(y,VB(VB(VM(z,VB(VM(VS(.5),t),VM(v,p))),t),VM(v,VS(-1.66666666666666324348e-01))));
 const V q=VM(z,VA(VS(4.16666666666666019037e-02),VM(z,VA(VS(-1.38888888888741095749e-03),VM(z,VA(VS(2.48015872894767294178e-05),VM(z,VA(VS(-2.75573143513906633035e-07),VM(z,VA(VS(2.08757232129817482790e-09),VM(z,VS(-1.13596475577881948265e-11)))))))))))),c=VA(o,VA(VB(VB(VS(1),o),h),VB(VM(z,q),VM(y,t))));
 const V k=wasm_i64x2_extend_low_i32x4(wasm_i32x4_trunc_sat_f64x2_zero(n)),one=wasm_i64x2_splat(1),two=wasm_i64x2_splat(2),odd=wasm_i64x2_ne(wasm_v128_and(k,one),wasm_i64x2_splat(0));
 return(Two){wasm_v128_xor(wasm_v128_bitselect(c,s,odd),wasm_i64x2_shl(wasm_v128_and(k,two),62)),wasm_v128_xor(wasm_v128_bitselect(s,c,odd),wasm_i64x2_shl(wasm_v128_and(wasm_i64x2_add(k,one),two),62))};}
#define FAR static __attribute__((noinline,unused)) double
FAR f_sin(double x){return wasm_f64x2_extract_lane(sincos2(VS(x)).s,0);}FAR f_cos(double x){return wasm_f64x2_extract_lane(sincos2(VS(x)).c,0);}
FAR f_exp(double x){if(x<-700)return 0;if(x>700)return __builtin_inf();const int k=(int)(1.44269504088896338700*x+(x<0?-.5:.5));const double h=x-k*6.93147180369123816490e-01,l=k*1.90821492927058770002e-10,r=h-l,t=r*r,c=r-t*(1.66666666666666019037e-01+t*(-2.77777777770155933842e-03+t*(6.61375632143793436117e-05+t*(-1.65339022054652515390e-06+t*4.13813679705723846039e-08))));Bits b={1-((l-(r*c)/(2-c))-h)};b.w.hi+=k<<20;return b.d;}
FAR f_log(double x){if(!(x>0))return x==0?-__builtin_inf():__builtin_nan("");Bits b={x};int h=b.w.hi,k=(h>>20)-1023;h&=0xfffff;const int i=(h+0x95f64)&0x100000;b.w.hi=h|(i^0x3ff00000);k+=i>>20;const double m=b.d-1,s=m/(2+m),z=s*s,w=z*z,t1=w*(3.999999999940941908e-01+w*(2.222219843214978396e-01+w*1.531383769920937332e-01)),t2=z*(6.666666666666735130e-01+w*(2.857142874366239149e-01+w*(1.818357216161805012e-01+w*1.479819860511658591e-01))),R=t2+t1;
 if(((h-0x6147a)|(0x6b851-h))>0){const double q=.5*m*m;return k*6.93147180369123816490e-01-((q-(s*(q+R)+k*1.90821492927058770002e-10))-m);}return k*6.93147180369123816490e-01-((s*(m-R)-k*1.90821492927058770002e-10)-m);}
FAR f_pow(double x,double y){if(y==1.5)return x*root(x);if(y==2)return x*x;if(y==.5)return root(x);if(y==0||x==1)return 1;if(x==0)return y>0?0:__builtin_inf();if(x<0)return m_pow(x,y);return f_exp(y*f_log(x));}
FAR f_atan2(double y,double x){if(x==0||y==0||x!=x||y!=y)return m_atan2(y,x);double v=mag(y/x),h=0,l=0;const int in=v>=.4375;if(in){if(v<.6875){v=(2*v-1)/(2+v);h=4.63647609000806093515e-01;l=2.26987774529616870924e-17;}else if(v<1.1875){v=(v-1)/(v+1);h=7.85398163397448278999e-01;l=3.06161699786838301793e-17;}else if(v<2.4375){v=(v-1.5)/(1+1.5*v);h=9.82793723247329054082e-01;l=1.39033110312309984516e-17;}else{v=-1/v;h=HALF_PI;l=6.12323399573676603587e-17;}}
 const double z=v*v,w=z*z,a=z*(3.33333333333329318027e-01+w*(1.42857142725034663711e-01+w*(9.09088713343650656196e-02+w*(6.66107313738753120669e-02+w*(4.97687799461593236017e-02+w*1.62858201153657823623e-02))))),b=w*(-1.99999999998764832476e-01+w*(-1.11111104054623557880e-01+w*(-7.69187620504482999495e-02+w*(-5.83357013379057348645e-02+w*-3.65315727442169155270e-02)))),r=in?h-((v*(a+b)-l)-v):v-v*(a+b);
 return x>0?(y<0?-r:r):y<0?(r-1.2246467991473531772e-16)-PI:PI-(r-1.2246467991473531772e-16);}
static inline double arcs(double t){return t*(1.66666666666666657415e-01+t*(-3.25565818622400915405e-01+t*(2.01212532134862925881e-01+t*(-4.00555345006794114027e-02+t*(7.91534994289814532176e-04+t*3.47933107596021167570e-05)))))/(1+t*(-2.40339491173441421878e+00+t*(2.02094576023350569471e+00+t*(-6.88283971605453293030e-01+t*7.70381505559019352791e-02))));}
static inline double upper(double v){Bits b={v};b.w.lo=0;return b.d;}
FAR f_asin(double x){const double a=mag(x);if(a<.5)return x+x*arcs(x*x);if(!(a<1))return a==1?x*HALF_PI+x*6.12323399573676603587e-17:__builtin_nan("");const double t=(1-a)*.5,r=arcs(t),s=root(t);double v;if(((Bits){a}).w.hi>=0x3fef3333)v=HALF_PI-(2*(s+s*r)-6.12323399573676603587e-17);else{const double w=upper(s),c=(t-w*w)/(s+w);v=7.85398163397448278999e-01-((2*s*r-(6.12323399573676603587e-17-2*c))-(7.85398163397448278999e-01-2*w));}return x<0?-v:v;}
FAR f_acos(double x){if(mag(x)<.5)return HALF_PI-(x-(6.12323399573676603587e-17-x*arcs(x*x)));if(!(mag(x)<1))return x==1?0:x==-1?PI:__builtin_nan("");const double z=(1-mag(x))*.5,s=root(z);if(x<0)return PI-2*(s+(arcs(z)*s-6.12323399573676603587e-17));const double d=upper(s),c=(z-d*d)/(s+d);return 2*(d+(arcs(z)*s+c));}
/* Math.hypot as V8 has it: the largest is taken out, and the squares are summed with what rounding loses. */
static inline double hypot2(double a,double b){a=mag(a);b=mag(b);const double m=a>b?a:b;if(m==0)return 0;double n=a/m,s=n*n,c=(s-0)-s;n=b/m;const double k=n*n-c,p=s+k;return root(p)*m;}
static inline double hypot3(double x,double y,double z){x=mag(x);y=mag(y);z=mag(z);const double m=hi2(hi2(x,y),z);if(m==0)return 0;double n=x/m,s=n*n,c=(s-0)-s;n=y/m;double e=n*n-c,p=s+e;c=(p-s)-e;s=p;n=z/m;e=n*n-c;return root(s+e)*m;}
/* Places and directions. */
typedef struct{double a[2];}V2;typedef struct{double a[3];}V3;typedef struct{double a[4];}V4;
static inline V3 v3(double x,double y,double z){return(V3){{x,y,z}};}
static inline V3 v_add(V3 a,V3 b){return v3(a.a[0]+b.a[0]*1,a.a[1]+b.a[1]*1,a.a[2]+b.a[2]*1);}static inline V3 v_addk(V3 a,V3 b,double k){return v3(a.a[0]+b.a[0]*k,a.a[1]+b.a[1]*k,a.a[2]+b.a[2]*k);}static inline V3 v_sub(V3 a,V3 b){return v3(a.a[0]-b.a[0],a.a[1]-b.a[1],a.a[2]-b.a[2]);}
static inline V3 v_mul(V3 a,double k){return v3(a.a[0]*k,a.a[1]*k,a.a[2]*k);}static inline double v_dot(V3 a,V3 b){return a.a[0]*b.a[0]+a.a[1]*b.a[1]+a.a[2]*b.a[2];}static inline V3 v_cross(V3 a,V3 b){return v3(a.a[1]*b.a[2]-a.a[2]*b.a[1],a.a[2]*b.a[0]-a.a[0]*b.a[2],a.a[0]*b.a[1]-a.a[1]*b.a[0]);}
static inline double v_len(V3 a){return root(a.a[0]*a.a[0]+a.a[1]*a.a[1]+a.a[2]*a.a[2]);}static inline V3 v_unit(V3 a){const double l=some(v_len(a));return v3(a.a[0]/l,a.a[1]/l,a.a[2]/l);}
static inline V3 v_lerp(V3 a,V3 b,double t){return v3(a.a[0]+(b.a[0]-a.a[0])*t,a.a[1]+(b.a[1]-a.a[1])*t,a.a[2]+(b.a[2]-a.a[2])*t);}static inline void by(V3*o,V3 v,double k){for(int i=0;i<3;i++)o->a[i]+=v.a[i]*k;}
/* Chance as SI.random gives it. The state after n numbers is known beforehand (later), so several threads can each take their part. */
typedef struct{int z;}Rnd;
static inline double rnd(Rnd*r){unsigned z=(unsigned)r->z+0x6D2B79F5u;r->z=(int)z;unsigned t=(z^z>>15)*(1u|z);t=(t+(t^t>>7)*(61u|t))^t;return (double)(t^t>>14)/4294967296.;}
static inline Rnd later(int z,int n){return(Rnd){(int)((unsigned)z+(unsigned)n*0x6D2B79F5u)};}
static inline double normal(Rnd*r){const double a=root(-2*f_log(1-rnd(r)*.999999));return a*f_cos(6.28318*rnd(r));}static inline double normal0(Rnd*r){const double a=root(-2*m_log(1-rnd(r)*.999999));return a*m_cos(6.28318*rnd(r));}/* the browser's own, to the last digit */
/* SI.noise2 and SI.noise3: t is the table of n by n. */
static inline double n2(const float*restrict t,int n,double x,double y){const double a=fl(x),b=fl(y);double u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const int m=n-1,i=(int)a&m,j=(int)b&m,k=(i+1)&m,l=(j+1)&m;return(t[j*n+i]*(1-u)+t[j*n+k]*u)*(1-v)+(t[l*n+i]*(1-u)+t[l*n+k]*u)*v;}
static inline double n3(const float*restrict t,int n,double x,double y,double z){const double k=fl(z),f=z-k,s=f*f*(3-2*f);return n2(t,n,x+k*17.17,y+k*31.7)*(1-s)+n2(t,n,x+(k+1)*17.17,y+(k+1)*31.7)*s;}
#endif
