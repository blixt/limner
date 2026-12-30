/* Loops of the face (face.js). Built by tools/build-kernel.cjs into quick-bytes.js, together with quick.c; the notes there hold here too. */
#include <wasm_simd128.h>
#include "threads.h"
#define EXPORT(n) __attribute__((export_name(n)))
#define MATH(n) __attribute__((import_module("m"),import_name(#n)))
typedef unsigned char u8;typedef v128_t V;typedef const float*restrict CF;typedef const double*restrict CD;
MATH(pow) double m_pow(double,double);MATH(tanh) double m_tanh(double);
#define FF(v) wasm_f32x4_splat(v)
#define PLUS wasm_f32x4_add
#define LESS wasm_f32x4_sub
#define TIMES wasm_f32x4_mul
static inline int most(int a,int b){return a>b?a:b;}static inline int least(int a,int b){return a<b?a:b;}
static inline u8 tone(double v){return v>0?v<255?(u8)__builtin_nearbyint(v):255:0;}/* as an Uint8ClampedArray takes it */
/* e to the x, and the logarithm: four at a time, off by less than a millionth of the value for what is asked here (x between -40 and 60, v between .01 and 100). Not the browser's own to the last bit, so whoever uses them must know when that does not matter. */
static inline V raised(V x){const V k=wasm_f32x4_nearest(TIMES(x,FF(1.44269504f))),r=LESS(LESS(x,TIMES(k,FF(.693145752f))),TIMES(k,FF(1.42860677e-6f)));V p=FF(1/720.f);
#define NEXT(c) p=PLUS(TIMES(p,r),FF(c));
 NEXT(1/120.f)NEXT(1/24.f)NEXT(1/6.f)NEXT(.5f)NEXT(1)NEXT(1)
 return wasm_i32x4_add(p,wasm_i32x4_shl(wasm_i32x4_trunc_sat_f32x4(k),23));}
static inline V logarithm(V v){const V k=wasm_i32x4_shr(wasm_i32x4_sub(v,wasm_i32x4_splat(0x3f3504f3)),23),m=wasm_i32x4_sub(v,wasm_i32x4_shl(k,23)),z=wasm_f32x4_div(LESS(m,FF(1)),PLUS(m,FF(1))),r=TIMES(z,z);V p=FF(1/9.f);
 NEXT(1/7.f)NEXT(1/5.f)NEXT(1/3.f)NEXT(1)
#undef NEXT
 return PLUS(TIMES(wasm_f32x4_convert_i32x4(k),FF(.693147181f)),TIMES(TIMES(FF(2),z),p));}
/* One pixel, as the line in face.js says it. */
static __attribute__((noinline)) void exactly(u8*p,double h,double hx,double hy,double KX,double KS,double dy){if(h==0&&hx==0&&hy==0)return;double s=-(hx*KX+hy*dy)*KS*.82;s=s<0?-.42*m_tanh(-s/.42):.20*m_tanh(s/.20);const double cv=h<0?-h/(.009-h):0,r=1+s*.86-.25*cv,g=1+s-.36*cv,e=1+s*1.03-.37*cv;p[0]=tone(p[0]*m_pow(r,.44));p[1]=tone(p[1]*m_pow(g,.44));p[2]=tone(p[2]*m_pow(e,.44));}
/* folded: light and shade of the folds of a face on its paint D (n x n, from above down). f: fine folds, b: broad ones (B x B); hot: which of the HOT x HOT tiles have any. KX, KS: of every column. H, at, part: room.
   What comes out are whole numbers, so it is enough to know them to a thousandth (they are right to a five-thousandth): only where a number lies that near to the middle between two tones, one place in two hundred, the browser's own powers are asked. The same picture to the last bit. */
EXPORT("folded") void folded(u8*D,CF f,CF b,int n,int B,const u8*restrict hot,int HOT,CD KX,CD KS,double dy,float*restrict H,int*restrict at,double*restrict part){const int T=n/HOT;for(int i=0;i<n;i++){const double a=(double)i*B/n,u=a<B-1.01?a:B-1.01;at[i]=(int)u;part[i]=u-at[i];}
 /* The broad folds between their places, first along the rows: two rows of the fine sheet and more ask for the same one. */
 share(HOT,2,^(int J0,int J1){double lines[2][T+1];for(int J=J0;J<J1;J++)for(int I=0;I<HOT;I++)if(hot[J*HOT+I]){int have[2]={-1,-1};for(int j=J*T;j<J*T+T;j++){const double g=part[j];for(int k=0;k<2;k++){const int y=at[j]+k;double*l=lines[y&1];if(have[y&1]==y)continue;have[y&1]=y;const float*r=b+y*B;for(int i=0;i<T;i++){const double e=part[I*T+i];const float*q=r+at[I*T+i];l[i]=q[0]*(1-e)+q[1]*e;}}
   const double*a=lines[at[j]&1],*c=lines[(at[j]+1)&1];const float*F=f+j*n+I*T;float*O=H+j*n+I*T;for(int i=0;i<T;i++)O[i]=(float)(F[i]+(a[i]*(1-g)+c[i]*g));}}});
 share(HOT,1,^(int J0,int J1){const V one=FF(1),DY=FF((float)dy),near=FF(.499f);
#define FLOATS(K) wasm_i64x2_shuffle(wasm_f32x4_demote_f64x2_zero(wasm_v128_load(K)),wasm_f32x4_demote_f64x2_zero(wasm_v128_load((K)+2)),0,2)
#define ONE(i) exactly(row+(i)*4,h0[i],(double)h0[(i)+1]-h0[(i)-1],(double)up[i]-dn[i],KX[i],KS[i],dy)
  for(int J=J0;J<J1;J++)for(int I=0;I<HOT;I++)if(hot[J*HOT+I])for(int j=most(1,J*T);j<least(n-1,J*T+T);j++){int i=most(1,I*T);const int end=least(n-1,I*T+T);const float*h0=H+j*n,*up=h0+n,*dn=h0-n;u8*row=D+(n-1-j)*n*4;
   for(;i+3<end;i+=4){const V h=wasm_v128_load(h0+i),l=wasm_v128_load(h0+i-1),r=wasm_v128_load(h0+i+1),u=wasm_v128_load(up+i),d=wasm_v128_load(dn+i);if(!wasm_v128_any_true(wasm_v128_or(wasm_v128_or(h,wasm_v128_or(l,r)),wasm_v128_or(u,d))))continue;
    const V s0=TIMES(TIMES(PLUS(TIMES(LESS(r,l),FLOATS(KX+i)),TIMES(LESS(u,d),DY)),FLOATS(KS+i)),FF(-.82f)),down=wasm_f32x4_lt(s0,FF(0)),top=wasm_v128_bitselect(FF(.42f),FF(.20f),down),a=wasm_f32x4_pmin(FF(60),TIMES(wasm_f32x4_abs(s0),wasm_v128_bitselect(FF(2/.42f),FF(10),down))),
     th=TIMES(top,LESS(one,wasm_f32x4_div(FF(2),PLUS(raised(a),one)))),s=wasm_v128_or(th,wasm_v128_and(down,FF(-0.f))),cv=wasm_v128_and(wasm_f32x4_div(wasm_f32x4_neg(h),LESS(FF(.009f),h)),wasm_f32x4_lt(h,FF(0)));
    unsigned*const p=(unsigned*)(row+i*4);const V was=wasm_v128_load(p);V sure=wasm_i32x4_splat(-1),now=wasm_v128_and(was,wasm_i32x4_splat((int)0xff000000));
#define TONE(k,S,C) {const V v=TIMES(wasm_f32x4_convert_i32x4(wasm_v128_and(wasm_u32x4_shr(was,k*8),wasm_i32x4_splat(255))),raised(TIMES(logarithm(PLUS(one,LESS(TIMES(s,FF(S)),TIMES(FF(C),cv)))),FF(.44f)))),r=wasm_f32x4_nearest(v);sure=wasm_v128_and(sure,wasm_f32x4_lt(wasm_f32x4_abs(LESS(v,r)),near));now=wasm_v128_or(now,wasm_i32x4_shl(wasm_i32x4_trunc_sat_f32x4(wasm_f32x4_pmin(FF(255),r)),k*8));}
    TONE(0,.86f,.25f)TONE(1,1,.36f)TONE(2,1.03f,.37f)
#undef TONE
    wasm_v128_store(p,wasm_v128_bitselect(now,was,sure));int left=~wasm_i32x4_bitmask(sure)&15;while(left){const int k=__builtin_ctz(left);left&=left-1;ONE(i+k);}}
   for(;i<end;i++)ONE(i);}
#undef ONE
#undef FLOATS
 });}
