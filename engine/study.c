/* The loops of the study that go over every pixel of the sheet (study.js says who asks for what): which thing a pixel belongs to, spots that are too small, two cloths that have torn each other, the cracks between unlike pixels, who is in front.
   Each stands in for the JavaScript beside its call and gives the same to the last bit (test/quick.test.cjs, test/study.test.cjs). What is a decision (what a thing is called, which small spots may go) stays in JavaScript: the loop stops and asks, or is
   given a table of 256 answers. Built by tools/build-kernel.cjs into quick-bytes.js. */
#include <wasm_simd128.h>
#include "threads.h"
#define EXPORT(n) __attribute__((export_name(n)))
typedef unsigned char u8;typedef unsigned short u16;typedef v128_t V;
static inline double mag(double v){return __builtin_fabs(v);}static inline int imin(int a,int b){return a<b?a:b;}static inline int imax(int a,int b){return a>b?a:b;}
#define LOAD(p) wasm_v128_load(p)
#define EQ(a,b) wasm_i8x16_eq(a,b)
#define ALL(v) wasm_i8x16_all_true(v)
/* s_label: every pixel gets the number of its thing. lut: the number for (in the upper half of the sheet, kind, part), -1 where nobody has said it yet: then the loop stands still there (at: row and column) and gives that key back; -1 when all is done.
   N, Z, box: how many pixels, the sum of their depths (every fourth place), and where they lie. */
EXPORT("s_label") int s_label(const u8*kind,const u8*part,const float*D,u8*T,int w,int h,double low,const short*lut,int*N,double*Z,int*box,int*at){int y=at[0],x=at[1];
 for(;y<h;y++,x=0){const u8*k=kind+y*w,*p=part+y*w;const float*d=D+y*w;const int over=y<low;while(x<w){
   if(!k[x]){while(x+16<=w&&!wasm_v128_any_true(LOAD(k+x)))x+=16;while(x<w&&!k[x])x++;continue;}
   const u8 a=k[x],b=p[x];const int key=over<<13|a<<8|b,t=lut[key],x0=x;if(t<0){at[0]=y;at[1]=x;return key;}
   const V va=wasm_i8x16_splat(a),vb=wasm_i8x16_splat(b);x++;while(x+16<=w&&ALL(wasm_v128_and(EQ(LOAD(k+x),va),EQ(LOAD(p+x),vb))))x+=16;while(x<w&&k[x]==a&&p[x]==b)x++;
   __builtin_memset(T+y*w+x0,t,x-x0);N[t]+=x-x0;for(int j=(x0+3)&-4;j<x;j+=4)Z[t]+=4*(double)d[j];int*o=box+t*4;if(x0<o[0])o[0]=x0;if(y<o[1])o[1]=y;if(x-1>o[2])o[2]=x-1;if(y>o[3])o[3]=y;}}
 return -1;}
/* s_tidy, s_tidied: spots of fewer than `least` places. First the runs along the rows are joined where they touch, and vs and zs say which labels and which things have such spots at all; then, with the answers for those in the same tables, each spot takes the label beside it. */
typedef struct{int a,up,size;short to;u8 v,z;}Run;
static inline int top(Run*R,int i){while(R[i].up!=i){R[i].up=R[R[i].up].up;i=R[i].up;}return i;}
EXPORT("s_tidy") int s_tidy(const u8*m,const u8*z,int w,int h,double least,Run*R,int*rows,u8*vs,u8*zs){int n=0,p0=0,p1=0;for(int y=0;y<h;y++){rows[y]=n;const int o=y*w,b=o-w;const u8*a=m+o,*c=z?z+o:0;int x=0,k=p0;while(x<w){const u8 v=a[x],q=c?c[x]:0;const int s=x;const V vv=wasm_i8x16_splat(v),vq=wasm_i8x16_splat(q);x++;
   for(;x+16<=w;x+=16){V e=EQ(LOAD(a+x),vv);if(c)e=wasm_v128_and(e,EQ(LOAD(c+x),vq));if(!ALL(e))break;}while(x<w&&a[x]==v&&(!c||c[x]==q))x++;
   R[n]=(Run){o+s,n,x-s,-1,v,q};while(k<p1){const int ks=R[k].a-b,ke=k+1<p1?R[k+1].a-b:w;if(ks>=x)break;if(ke>s&&R[k].v==v&&R[k].z==q){const int i=top(R,k),j=top(R,n);if(i!=j){const int r=i<j?i:j,t=i<j?j:i;R[t].up=r;R[r].size+=R[t].size;}}if(ke<=x)k++;else break;}n++;}p0=rows[y];p1=n;}rows[h]=n;
 for(int i=0;i<n;i++)if(R[i].up==i&&R[i].size<least){vs[R[i].v]=1;zs[R[i].z]=1;}return n;}
EXPORT("s_tidied") int s_tidied(u8*m,const u8*z,int w,int h,double least,Run*R,const int*rows,const u8*vs,const u8*zs){const int n=rows[h];int any=0;for(int y=0;y<h;y++)for(int i=rows[y];i<rows[y+1];i++){if(R[i].size>=least&&R[i].up==i)continue;const int r=top(R,i);if(R[r].size>=least||!vs[R[r].v]||!zs[R[r].z])continue;
  if(R[r].to<0){int v=-1;if(i>rows[y]&&R[i-1].z==R[i].z){const int l=top(R,i-1);v=R[l].to>=0?R[l].to:R[i-1].v;}else if(i+1<rows[y+1]&&R[i+1].z==R[i].z)v=R[i+1].v;else if(y){const int q=R[i].a-w;if(!z||z[q]==R[i].z)v=m[q];}if(v<0)continue;R[r].to=v;}const int e=i+1<n?R[i+1].a:w*h;__builtin_memset(m+R[i].a,R[r].to,e-R[i].a);any++;}return any;}
/* s_cracks: E, for each pixel where an edge lies: 1 on its left, 2 above it; inside one thing where the depth steps (soft: for each thing how deep a step is an edge by itself, and how deep if it only carries one on: 4, 8). all: every corner of the net an edge comes to, tips: those only one comes to. */
static inline int crease(const u8*T,const float*D,const double*soft,int q,int p,int st){const double v=(double)D[q]-D[p],e=mag(v),*s=soft+T[q]*2;if(e<s[1])return 0;const double a=D[q+st],b=D[p-st];if(a<-90||b<-90||mag(a-D[q])>e||mag(D[p]-b)>=e)return 0;return e>s[0]?1:2;}
EXPORT("s_cracks") int s_cracks(const u8*T,const float*D,int w,int h,int x0,int y0,int x1,int y1,double slight,const double*soft,u8*E,int*all,int*tips,int*found){__builtin_memset(E,0,w*h);
 share(y1-y0+1,48,^(int from,int to){u8*const e_=E;for(int y=y0+from;y<y0+to;y++){int q=y*w+x0;const int e1=y*w+x1;const V near=wasm_f32x4_splat((float)(slight*.999));while(q<=e1){
   if(q+16<=e1+1){const V t=LOAD(T+q);if(ALL(wasm_v128_and(EQ(t,LOAD(T+q-1)),EQ(t,LOAD(T+q-w))))){if(!wasm_v128_any_true(t)){q+=16;continue;}V far=wasm_i32x4_splat(0);for(int k=0;k<16;k+=4){const V d=LOAD(D+q+k),a=wasm_f32x4_abs(wasm_f32x4_sub(d,LOAD(D+q+k-1))),b=wasm_f32x4_abs(wasm_f32x4_sub(d,LOAD(D+q+k-w)));far=wasm_v128_or(far,wasm_v128_or(wasm_f32x4_gt(a,near),wasm_f32x4_gt(b,near)));}if(!wasm_v128_any_true(far)){q+=16;continue;}}}
   for(const int end=imin(q+16,e1+1);q<end;q++){const u8 t=T[q],l=T[q-1],u=T[q-w];int e=0;if(t!=l)e=1;else if(t){const double v=(double)D[q]-D[q-1];if(v>slight||v<-slight){const int c=crease(T,D,soft,q,q-1,1);e=c==1?1:c==2?4:0;}}if(t!=u)e|=2;else if(t){const double v=(double)D[q]-D[q-w];if(v>slight||v<-slight){const int c=crease(T,D,soft,q,q-w,w);e|=c==1?2:c==2?8:0;}}if(e)e_[q]=e;}}}});
 int n=0,m=0;for(int y=y0;y<=y1+1;y++)for(int q=y*w+x0,e1=y*w+x1+1;q<=e1;){if(q+16<=e1+1&&!wasm_v128_any_true(wasm_v128_or(LOAD(E+q),wasm_v128_or(LOAD(E+q-1),LOAD(E+q-w))))){q+=16;continue;}
  for(const int end=imin(q+16,e1+1);q<end;q++){if(!((E[q]&3)|(E[q-1]&2)|(E[q-w]&1)))continue;all[n++]=q;if((E[q]&1)+(E[q]>>1&1)+(E[q-w]&1)+(E[q-1]>>1&1)==1)tips[m++]=q;}}
 *found=m;return n;}
/* s_front: where two things meet, how often the one lies before the other. */
EXPORT("s_front") void s_front(const u8*T,const float*D,int w,int h,int m,int*A){for(int y=1;y<h;y+=2){int q=y*w+1;const int e=y*w+w;while(q<e){if(q+16<=e){const V t=LOAD(T+q);if(ALL(wasm_v128_and(EQ(t,LOAD(T+q-1)),EQ(t,LOAD(T+q-w))))){q+=16;continue;}}
  for(const int end=imin(q+16,e);q<end;q++){const u8 t=T[q],l=T[q-1],u=T[q-w];if(t!=l&&t&&l){if(D[q]>D[q-1])A[t*m+l]++;else A[l*m+t]++;}if(t!=u&&t&&u){if(D[q]>D[q-w])A[t*m+u]++;else A[u*m+t]++;}}}}}
/* s_iron: see ironed in study.js. at: room for the places where two broad cloths meet, K, J, Q: for the band round them; n: how many pixels each thing has won or lost. */
typedef struct{int q,t;u8 a,b;}Meet;
#define TILES 16384
/* Beside the lower edge of the sheet the round reaches past it: nothing lies there, as in JavaScript, and not what the memory holds. */
static inline u8 on_sheet(const u8*T,unsigned N,int q){return(unsigned)q<N?T[q]:0;}
EXPORT("s_iron") void s_iron(u8*T,const float*D,int w,int h,int r,const u8*big,int*n,Meet*at,u16*K,u8*J,int*Q,u8*to,unsigned*key/* 3 numbers for each of 16384 tiles */){int(*count)[2]=(int(*)[2])(key+TILES),na=0;__builtin_memset(key,255,TILES*4);__builtin_memset(count,0,TILES*8);
#define SEE(q_,a_,b_,p_) {const double d=(double)D[q_]-D[p_];if(d<.11&&d>-.11){const int a1=a_,b1=b_,qy=(q_)/w,qx=(q_)-qy*w;const unsigned k=(unsigned)((qy>>6)*64+(qx>>6))*65536u+(a1<b1?a1<<8|b1:b1<<8|a1);unsigned i=(k*2654435761u)>>18;while(key[i]!=k&&key[i]!=0xffffffffu)i=(i+1)&(TILES-1);key[i]=k;if(d>.003||d<-.003)count[i][(d>0)==(a1<b1)?0:1]++;at[na++]=(Meet){q_,(int)i,a1,b1};}}
 for(int y=r+1;y<h-r-1;y+=2){int q=y*w+r+1;const int e=y*w+w-r-1;u8 b=T[q-1];while(q<e){if(q+16<=e){const V v=wasm_i8x16_splat(b);if(ALL(wasm_v128_and(EQ(LOAD(T+q),v),EQ(LOAD(T+q-w),v)))){q+=16;continue;}}for(const int end=imin(q+16,e);q<end;q++){const u8 a=T[q],o=b;b=a;if(a!=o&&big[a]&&big[o])SEE(q,a,o,q-1)if(q&1){const u8 c=T[q-w];if(a!=c&&big[a]&&big[c])SEE(q,a,c,q-w)}}}}
 int y0=h,y1=-1;for(int i=0;i<na;i++){const int*c=count[at[i].t],x=c[0],y=c[1];if(imin(x,y)<=.06*(x+y)){at[i].q=-1;continue;}const int v=at[i].q/w;if(v<y0)y0=v;if(v>y1)y1=v;}if(y1<0)return;
 const int ya=imax(0,y0-r),yb=imin(h,y1+r+1);__builtin_memset(K+ya*w,0,(yb-ya)*w*2);int half[2*r+1];for(int j=0;j<=2*r;j++)half[j]=(int)__builtin_sqrt((double)(r*r-(j-r)*(j-r)));
 for(int i=na-1;i>=0;i--){const int q=at[i].q;if(q<0)continue;const int a=at[i].a,b=at[i].b;const u16 k=a<b?a<<8|b:b<<8|a;for(int j=-r;j<=r;j++){const int o=q+j*w,e=o+half[j+r];for(int p=o-half[j+r];p<=e;){if(K[p]){p+=J[p];continue;}int z=p;while(z<=e&&!K[z])K[z++]=k;for(int x=p;x<z;x++)J[x]=imin(255,z-x);p=z;}}}
 int m=0;for(int q=ya*w,e=yb*w;q<e;){if(q+8<=e&&!wasm_v128_any_true(LOAD(K+q))){q+=8;continue;}if(K[q])Q[m++]=q;q++;}
 const int rr=r&~1,most=(rr+1)*(rr+1);int F[most],on[rr+1],off[rr+1],nf=0,no=0;for(int j=-rr;j<=r;j+=2){const int e=half[j+r]&~1;for(int i=-e;i<=e;i+=2)F[nf++]=j*w+i;on[no]=j*w+e;off[no++]=j*w-e-2;}
 const unsigned N=(unsigned)w*h;int from[h],till[h];for(int y=0;y<h;y++)from[y]=w,till[y]=-1;
 for(int t=0;t<2;t++){__builtin_memset(to,0,m);int was[2]={-9,-9},sum[2]={0,0},end=0,lo=0,hi=0;for(int i=0;i<m;i++){const int q=Q[i];if(t){if(q>=end){const int y=q/w;end=y*w+w;lo=w;hi=-1;for(int j=imax(0,y-r),e=imin(h-1,y+r);j<=e;j++){if(from[j]<lo)lo=from[j];if(till[j]>hi)hi=till[j];}lo+=y*w-r;hi=hi<0?-1:hi+y*w+r;}if(q<lo||q>hi)continue;}
   const u16 k=K[q];const u8 a=k>>8,b=k&255,v=T[q];const int s=q&1;if(v!=a&&v!=b)continue;int c=0;if(was[s]==q-2&&K[q-2]==k){c=sum[s];for(int j=0;j<no;j++){const u8 x=on_sheet(T,N,q+on[j]),y=on_sheet(T,N,q+off[j]);c+=(x==a)-(x==b)-(y==a)+(y==b);}}else for(int j=0;j<nf;j++){const u8 x=on_sheet(T,N,q+F[j]);c+=(x==a)-(x==b);}was[s]=q;sum[s]=c;const u8 g=c>0?a:c<0?b:v;if(g!=v)to[i]=g;}
  for(int i=0;i<m;i++)if(to[i]){const int q=Q[i];if(!t){const int y=q/w,x=q-y*w;if(x<from[y])from[y]=x;if(x>till[y])till[y]=x;}n[T[q]]--;T[q]=to[i];n[to[i]]++;}}}
/* s_calm: a row of values made calm without crossing an edge, there and back along the rows and the columns. V changed; X, Y: 0 where nothing may pass to the left, upwards. The sums are doubles, as in JavaScript; the columns go four at a time. */
static void down(float*v,const float*u,const u8*m,int w,double a){const V k=wasm_f64x2_splat(a);int x=0;for(;x+4<=w;x+=4){unsigned g;__builtin_memcpy(&g,m+x,4);if(!g)continue;const V p=LOAD(v+x),q=LOAD(u+x),on=wasm_i32x4_ne(wasm_u32x4_extend_low_u16x8(wasm_u16x8_extend_low_u8x16(wasm_i32x4_splat(g))),wasm_i32x4_splat(0));
  const V p0=wasm_f64x2_promote_low_f32x4(p),p1=wasm_f64x2_promote_low_f32x4(wasm_i32x4_shuffle(p,p,2,3,2,3)),q0=wasm_f64x2_promote_low_f32x4(q),q1=wasm_f64x2_promote_low_f32x4(wasm_i32x4_shuffle(q,q,2,3,2,3)),r0=wasm_f32x4_demote_f64x2_zero(wasm_f64x2_add(p0,wasm_f64x2_mul(k,wasm_f64x2_sub(q0,p0)))),r1=wasm_f32x4_demote_f64x2_zero(wasm_f64x2_add(p1,wasm_f64x2_mul(k,wasm_f64x2_sub(q1,p1))));wasm_v128_store(v+x,wasm_v128_bitselect(wasm_i32x4_shuffle(r0,r1,0,1,4,5),p,on));}
 for(;x<w;x++)if(m[x])v[x]=(float)((double)v[x]+a*((double)u[x]-(double)v[x]));}
EXPORT("s_calm") void s_calm(float*v,const u8*X,const u8*Y,int w,int h,double a,int rounds){for(int r=0;r<rounds;r++){
  for(int y=0;y<h;y++){float*o=v+y*w;const u8*m=X+y*w;int p=1,e=w-1;while(p<=e&&!m[p])p++;while(e>=p&&!m[e])e--;if(p>e)continue;double c=o[p-1];for(int x=p;x<=e;x++){double b=o[x];if(m[x]){b=(float)(b+a*(c-b));o[x]=b;}c=b;}c=o[e];for(int x=e-1;x>=p-1;x--){double b=o[x];if(m[x+1]){b=(float)(b+a*(c-b));o[x]=b;}c=b;}}
  for(int y=1;y<h;y++)down(v+y*w,v+(y-1)*w,Y+y*w,w,a);
  for(int y=h-2;y>=0;y--)down(v+y*w,v+(y+1)*w,Y+(y+1)*w,w,a);}}
