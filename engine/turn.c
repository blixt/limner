/* Between building and painting: how the points of the clothes go along with the arms (pose.js) and where the cloth lies round arm and trunk (folds.js). turn.js asks; the JavaScript these loops stand in for is still beside them and gives the
   same numbers to the last bit, so everything is summed in doubles and in the same order, and only what is stored is a float. Built by tools/build-kernel.cjs. */
#include <wasm_simd128.h>
#include "threads.h"
#define EXPORT(n) __attribute__((export_name(n)))
#define MATH(n) __attribute__((import_module("m"),import_name(#n)))
typedef unsigned char u8;typedef unsigned u32;typedef float*restrict F;typedef const float*restrict CF;typedef const int*restrict CN;typedef int*restrict N_;typedef const double*restrict CD;
MATH(exp) double m_exp(double);MATH(cos) double m_cos(double);MATH(sin) double m_sin(double);MATH(atan2) double m_atan2(double,double);MATH(pow) double m_pow(double,double);
#define PI 3.141592653589793
#define LONG 2.28
#define WRIST 4.42
#define I static inline
I double root(double v){return __builtin_sqrt(v);}I double mag(double v){return __builtin_fabs(v);}I double fl(double v){return __builtin_floor(v);}I double ce(double v){return __builtin_ceil(v);}
I double lo2(double a,double b){return a<b?a:b;}I double hi2(double a,double b){return a>b?a:b;}I int imin(int a,int b){return a<b?a:b;}I int imax(int a,int b){return a>b?a:b;}
I double clamp(double v,double a,double b){return v<a?a:v>b?b:v;}I double c01(double v){return v<0?0:v>1?1:v;}I double mix(double a,double b,double t){return a+(b-a)*t;}
I double smooth(double a,double b,double v){const double t=c01((v-a)/(b-a));return t*t*(3-2*t);}
I double round5(double v){const double c=ce(v);return c-.5>v?c-1:c;}
/* Math.hypot as V8 has it. */
I double hypot2(double a,double b){a=mag(a);b=mag(b);const double m=a>b?a:b;if(m==0)return 0;double n=a/m,s=n*n,c=(s-0)-s;n=b/m;const double k=n*n-c,p=s+k;return root(p)*m;}
/* The two arms as they were built, and the chest: S (3) down (3) unit of the left one, of the right one, right (3), the middle between the shoulders (3), front (3). */
typedef struct{double S[3],d[3],u;}Arm;typedef struct{Arm a[2];double C[3],O[3],B[3];}Axes;
I int side(const Axes*A,const float*p){return(p[0]-A->O[0])*A->C[0]+(p[2]-A->O[2])*A->C[2]>0?1:-1;}
I double low(const Arm*a,const float*p){return((p[0]-a->S[0])*a->d[0]+(p[1]-a->S[1])*a->d[1]+(p[2]-a->S[2])*a->d[2])/a->u;}
I double pit(const Axes*A,const float*p,double t){if(t>1.9)return 1;const int s=side(A,p);const Arm*a=A->a+(s<0);const double x=p[0]-a->S[0]-a->d[0]*t*a->u,y=p[1]-a->S[1]-a->d[1]*t*a->u,z=p[2]-a->S[2]-a->d[2]*t*a->u;double l=root(x*x+y*y+z*z);if(!l)l=1;const double c=-s*(x*A->C[0]+y*A->C[1]+z*A->C[2])/l;return 1-.8*smooth(-.1,.75,c)*smooth(1.9,.8,t);}
// ---------------------------------------------------------------- pose.js: which point goes along with what
/* t_rest: a mesh that knows its places on the standard body (armAt in pose.js). */
EXPORT("t_rest") void t_rest(CF p,CF rest,int n,const Axes*A,int cloth,F w_,F t_){for(int i=0;i<n;i++){const float*P=p+i*3;const double x=rest[i*3],X=mag(x)-1.68,Y=rest[i*3+1]-5.25,t=X*.636+Y*-.772,s=.94*(X+.24)+.34*(Y+.66),w=smooth(-.10,.34,s)*smooth(-.62,.62,t),h=w>0?low(A->a+(x<0),P):0;
 w_[i]=(float)((x<0?-w:w)*(cloth&&w>.02&&h>.3?pit(A,P,h):1));t_[i]=(float)(w>.9&&t>1?mix(t,h,smooth(1,1.5,t)):t);}}
/* t_parts: which points hang together: r gives every point the first of its piece. Returns how many pieces. */
static int top_(N_ r,int i){while(r[i]!=i)i=r[i]=r[r[i]];return i;}
EXPORT("t_parts") int t_parts(CN idx,int m,int n,N_ r){for(int i=0;i<n;i++)r[i]=i;for(int k=0;k<m;k+=3){const int a=top_(r,idx[k]),b=top_(r,idx[k+1]),c=top_(r,idx[k+2]);r[b]=a;r[c]=a;}int c=0;for(int i=0;i<n;i++){r[i]=top_(r,i);c+=r[i]==i;}return c;}
/* t_vote: how far down (T) every point lies, and for the pieces that reach past the shoulder what is to be asked of them: per piece (in the order they are met) its first point, how many lie beside the arm, how many left and right, and the highest of
   them; l: those beside the arm, piece by piece; no: room for a number per point. Returns how many pieces. */
EXPORT("t_vote") int t_vote(CF p,int n,const Axes*A,CN part,F T,N_ no,N_ l,int*restrict I4,double*restrict top){int m=0;for(int i=0;i<n;i++)no[i]=-1;
 for(int i=0;i<n;i++){const float*P=p+i*3;T[i]=(float)low(A->a+(side(A,P)<0),P);if(T[i]<.9||T[i]>2.9)continue;const int r=part[i];if(no[r]<0){no[r]=m;I4[m*4]=r;I4[m*4+1]=I4[m*4+2]=I4[m*4+3]=0;top[m]=-1e9;m++;}I4[no[r]*4+1]++;}
 int at=0;for(int k=0;k<m;k++){const int c=I4[k*4+1];I4[k*4+1]=at;at+=c;}
 for(int i=0;i<n;i++){const int k=no[part[i]];if(k<0)continue;const float*P=p+i*3;if(!(T[i]<.9||T[i]>2.9))l[I4[k*4+1]++]=i;if(side(A,P)>0)I4[k*4+2]++;else I4[k*4+3]++;if(P[1]>top[k])top[k]=P[1];}return m;}
/* t_asks: which points ask the skin, and what. s, own: what each piece turned out to be (by its first point); no as t_vote left it. Q: seven numbers for each question (quick.c: nearest). Returns how many; mixed says whether a shawl is among them. */
EXPORT("t_asks") int t_asks(CF p,CF nor,int n,const Axes*A,CN part,CN no,CD s_,CN own_,F T,F w_,F t_,u8*restrict left,double top,double floor,N_ who,double*restrict Q,N_ mixed){const int third=n>1500;int m=0;*mixed=0;for(int i=0;i<n;i++){left[i]=0;const float*P=p+i*3;if(P[1]>top)continue;const int v=no[part[i]],g=side(A,P);const double s=v<0?0:s_[v];const int o=v<0?0:own_[v],own=o?o:g;double t;if(own==g)t=T[i];else{t=low(A->a+(own<0),P);T[i]=(float)t;}t_[i]=(float)t;
  if(s==1&&t>1.1){w_[i]=(float)(own*pit(A,P,t));continue;}if(!s&&t>1.25)continue;if(s==.5)*mixed=1;{const Arm*a=A->a+(g<0);const double x=g*((P[0]-a->S[0])*A->C[0]+(P[2]-a->S[2])*A->C[2])/a->u,y=(P[1]-a->S[1])/a->u;if(.94*(x+.24)+.34*(y+.66)<-.42)continue;}if(third&&i%3){left[i]=1;continue;}
  const int not=s==1?2:s?0:1;double*q=Q+m*7;who[m++]=i;q[0]=P[0];q[1]=not==1?hi2(floor,P[1]):P[1];q[2]=P[2];q[3]=nor[i*3];q[4]=nor[i*3+1];q[5]=nor[i*3+2];q[6]=not;}return m;}
/* t_told: what the skin answered. W S: its shares, T0: how far down, kind: 1 the free arm. */
EXPORT("t_told") void t_told(CF p,const Axes*A,CN part,CN no,CD s_,CN who,CN found,int m,CF W,CF T0,const u8*restrict kind,F w_,F t_){for(int k=0;k<m;k++){const int i=who[k],q=found[k];if(q<0)continue;const float*P=p+i*3;const int v=no[part[i]];const double s=v<0?0:s_[v],t=t_[i];
  if(s==1){const double f=smooth(.8,1.1,t);w_[i]=(float)(mix(W[q],side(A,P),f)*pit(A,P,t));t_[i]=(float)mix(T0[q],t,f);}else if(!s){w_[i]=(float)(W[q]*smooth(1.25,.8,t));t_[i]=T0[q];}
  else{const int g=side(A,P);const Arm*a=A->a+(g<0);const double h=t*a->u,x=P[0]-a->S[0]-a->d[0]*h,y=P[1]-a->S[1]-a->d[1]*h,z=P[2]-a->S[2]-a->d[2]*h,near=t>2.6?smooth(1.9,1.25,root(x*x+y*y+z*z)/a->u):1,f=kind[q]==1?smooth(1,1.4,t)*near:0;w_[i]=(float)mix(W[q]*near,g,f);t_[i]=(float)mix(T0[q],t,f);}}}
/* t_even: the points that asked nothing stand between their neighbours, and cloth over arm and trunk alike passes softly from one to the other. o: room for n floats. */
EXPORT("t_even") void t_even(CF p,int n,const Axes*A,CN at,CN to,u8*restrict left,CF T,int mixed,F w_,F t_,N_ act,F o){if(n>1500)for(int r=0;r<4;r++)for(int i=0;i<n;i++){if(!left[i])continue;double w=0,t=0;int k=0;for(int j=at[i];j<at[i+1];j++)if(!left[to[j]]){w+=w_[to[j]];t+=t_[to[j]];k++;}if(k){w_[i]=(float)(w/k);t_[i]=(float)(t/k);left[i]=0;}}
 int m=0;for(int i=0;i<n;i++){if(at[i+1]<=at[i])continue;if(!mixed&&T[i]>1.5)continue;const float*P=p+i*3;const int g=side(A,P);const Arm*a=A->a+(g<0);if(.94*(g*((P[0]-a->S[0])*A->C[0]+(P[2]-a->S[2])*A->C[2])/a->u+.24)+.34*((P[1]-a->S[1])/a->u+.66)>-1.1)act[m++]=i;}
 const int times=mixed?n>30000?44:16:2;for(int c=0;c<2;c++){F v=c?t_:w_;for(int r=0;r<times;r++){__builtin_memcpy(o,v,n*4);for(int k=0;k<m;k++){const int i=act[k],s=at[i],e=at[i+1];double u=0;for(int j=s;j<e;j++)u+=o[to[j]];v[i]=(float)(.35*o[i]+.65*u/(e-s));}}}}
/* t_any: does anything of it go along? */
EXPORT("t_any") int t_any(CF w,int n){for(int i=0;i<n;i++)if(mag(w[i])>.002)return 1;return 0;}
/* t_ends: how far down each arm it goes. */
EXPORT("t_ends") void t_ends(CF w,CF t,CF d,int n,double*restrict e){e[0]=e[1]=0;for(int i=0;i<n;i+=3)if(mag(w[i])>.6){const double v=(double)t[i]+(d?d[i]:0);double*k=e+!(w[i]>0);if(v>*k)*k=v;}}
// ---------------------------------------------------------------- pose.js, out: a sleeve drawn out to the wrist
/* t_group: the points past the elbow, by piece and arm. key: 2 x piece + 1 on the right arm; for each group (in the order they are met) its key, where its points begin in l and how many they are. no: room for 2 n. all: also those from FROM on. */
EXPORT("t_group") int t_group(CF w,CF t,int n,CN part,double from,N_ no,N_ l,N_ g){int m=0;for(int i=0;i<2*n;i++)no[i]=-1;for(int i=0;i<n;i++)if(mag(w[i])>.5&&t[i]>from){const int k=(part?part[i]:0)*2+(w[i]<0);if(no[k]<0){no[k]=m;g[m*3]=k;g[m*3+2]=0;m++;}g[no[k]*3+2]++;}int at=0;for(int k=0;k<m;k++){g[k*3+1]=at;at+=g[k*3+2];g[k*3+2]=0;}
 for(int i=0;i<n;i++)if(mag(w[i])>.5&&t[i]>from){const int k=no[(part?part[i]:0)*2+(w[i]<0)];l[g[k*3+1]+g[k*3+2]++]=i;}return m;}
/* t_reach: how far a group reaches, seen along e1 and e2 across the arm, in K steps of .25 from 1.5 on (lo and hi, 2 x K each). Returns the last step. */
EXPORT("t_reach") int t_reach(CF p,CF t,CN l,int m,const Arm*a,CD e,int K,F lo,F hi){int last=0;for(int k=0;k<2*K;k++){lo[k]=1e9f;hi[k]=-1e9f;}for(int j=0;j<m;j++){const int i=l[j];const int k=(int)fl((t[i]-1.5)/.25);if(k<0||k>=K)continue;if(k>last)last=k;const double x=p[i*3]-a->S[0],y=p[i*3+1]-a->S[1],z=p[i*3+2]-a->S[2];for(int s=0;s<2;s++){const double v=x*e[s*3]+y*e[s*3+1]+z*e[s*3+2];if(v<lo[s*K+k])lo[s*K+k]=(float)v;if(v>hi[s*K+k])hi[s*K+k]=(float)v;}}return last;}
/* t_shift: the middle of a group brought back on the line of the arm (centred). line: per key 1 + which one it has; e: 6 numbers, mid: 2 x 40 for each. o: how far, p: the points, moved. */
EXPORT("t_shift") void t_shift(F p,CF w,CF t,int n,CN part,CN line,CD e_,CD mid_,CN last_,F o){for(int i=0;i<n;i++){if(t[i]<=1.5||mag(w[i])<.3)continue;const int f=line[(part?part[i]:0)*2+(w[i]<0)];if(!f)continue;const double*e=e_+(f-1)*6,*m0=mid_+(f-1)*80,*m1=m0+40;const int last=last_[f-1];const double T=t[i],u=clamp((T-1.5)/.25-.5,0,last);const int k=imin(last-1,(int)u);const double f_=u-k,g=smooth(1.5,LONG,T),x=-g*mix(m0[k],m0[k+1],f_),y=-g*mix(m1[k],m1[k+1],f_);
  for(int c=0;c<3;c++){const double v=e[c]*x+e[3+c]*y;o[i*3+c]=(float)v;p[i*3+c]=(float)(p[i*3+c]+v);}}}
I double where(const Axes*A,const float*p,int right){const Arm*a=A->a+right;const double x=p[0]-a->S[0],y=p[1]-a->S[1],z=p[2]-a->S[2],h=x*a->d[0]+y*a->d[1]+z*a->d[2],X=x-a->d[0]*h,Z=z-a->d[2]*h,v=m_atan2(X*A->C[0]+Z*A->C[2],Z*A->C[0]-X*A->C[2])/PI/2+1;return(v-__builtin_trunc(v))*16;}
/* t_rim: where a group ends, in sixteen strips round the arm. */
EXPORT("t_rim") void t_rim(CF p,CF w,CF t,CN l,int m,const Axes*A,F out){for(int r=0;r<16;r++)out[r]=0;for(int j=0;j<m;j++){const int i=l[j],r=(int)where(A,p+i*3,!(w[i]>0));if(t[i]>out[r])out[r]=t[i];}}
I double lowest(const float*e){float v=e[0];for(int j=1;j<16;j++)if(e[j]<v)v=e[j];return v;}
/* t_draw: d, how much further down each point goes. no: per key its group (-1: none), as t_group left it; per group its end and, where one is there, its rim (16 floats, even: 0). wr: where this sitter's wrist lies; was: how much of a grown arm his is. */
EXPORT("t_draw") int t_draw(CF p,CF w,CF t,int n,CN part,const Axes*A,CN no,CD end_,CN even,CF rim,double wr,double was,F d){int some=0;for(int i=0;i<n;i++){d[i]=0;const double T=t[i];if(T<.9||mag(w[i])<.3)continue;const int g=no[(part?part[i]:0)*2+(w[i]<0)];const double all=g>=0?hi2((LONG+.2)*was,end_[g]):3.3,from=lo2(LONG-.2,(2.2*all-wr)/1.2);if(mag(all-wr)<.30&&(g<0||even[g]||lowest(rim+g*16)>=wr-.55))continue/* cut to the wrist all round */;if(T<from)continue;double end=all;
  if(g>=0&&!even[g]){const float*e=rim+g*16;const double r0=where(A,p+i*3,!(w[i]>0))+16-.5,r=r0-16*__builtin_trunc(r0/16);const int j=(int)r;end=hi2((LONG+.1)*was,mix(e[j],e[(j+1)%16],r-j));}const double u=(T-from)/(end-from);d[i]=(float)((wr-end)*(u<1?m_pow(u,1.3):1+1.3*(u-1)*(wr>end?1:.2)));some=1;}return some;}
// ---------------------------------------------------------------- pose.js: the shape of a sleeve
#define BINS 16
I double binOf(double t){return clamp((t-1)*4,0,BINS-1.001);}
I double at_(CF p,CF o,int k){return o?(double)(float)((double)p[k]+o[k]):p[k];}
/* t_middle: the box of the sleeve beside the line of the arm, for every quarter of a dm: lo, hi of the left arm, then of the right one (4 x 48). */
EXPORT("t_middle") void t_middle(CF p,CF o,CF w,CF t,CF d,int n,const Axes*A,F B){for(int k=0;k<192;k++)B[k]=(k/48)&1?-1e9f:1e9f;for(int i=0;i<n;i++){const int r=w[i]<0;if(mag(w[i])<.8)continue;const double T=(double)t[i]+(d?d[i]:0);if(T<.9)continue;const Arm*a=A->a+r;const int j=(int)round5(binOf(T));const double x=at_(p,o,i*3)-a->S[0],y=at_(p,o,i*3+1)-a->S[1],z=at_(p,o,i*3+2)-a->S[2],h=x*a->d[0]+y*a->d[1]+z*a->d[2],v[3]={x-a->d[0]*h,y-a->d[1]*h,z-a->d[2]*h};F lo=B+r*96+j*3,hi=lo+48;for(int e=0;e<3;e++){if(v[e]<lo[e])lo[e]=(float)v[e];if(v[e]>hi[e])hi[e]=(float)v[e];}}}
/* t_slim: how far the cloth of the upper arm stands off its middle: the sum, and of how many. */
EXPORT("t_slim") void t_slim(CF p,CF o,CF w,CF t,int n,const Axes*A,CF ml,CF mr,double*restrict out){double s=0;int k=0;for(int i=0;i<n;i+=2){const double W=w[i],T=t[i];if((W<.8&&W>-.8)||T<1.7||T>2.7)continue;const Arm*a=A->a+!(W>0);const float*c=(W>0?ml:mr)+(int)round5(binOf(T))*3;const double x=at_(p,o,i*3)-a->S[0],y=at_(p,o,i*3+1)-a->S[1],z=at_(p,o,i*3+2)-a->S[2],h=x*a->d[0]+y*a->d[1]+z*a->d[2],X=x-a->d[0]*h-c[0],Y=y-a->d[1]*h-c[1],Z=z-a->d[2]*h-c[2];s+=root(X*X+Y*Y+Z*Z)/a->u;k++;}out[0]=s;out[1]=k;}
/* t_round: where the cloth of an even sleeve lies in the mean, for 16 x 16 places of it (roundOf). u: how many points left and right and how far the cloth goes. Returns false where it is no sleeve of one arm. */
EXPORT("t_round") int t_round(CF p,CF o,CF w,CF t,CF d,CF uv,int n,const Axes*A,F P,F K,double*restrict U){int l=0,r=0;double u0=1e9,u1=-1e9;for(int i=0;i<n;i++){if(w[i]>.8)l++;else if(w[i]<-.8)r++;else continue;const double u=uv[i*2];if(u<u0)u0=u;if(u>u1)u1=u;}U[0]=u0;U[1]=u1;U[2]=l>r?1:-1;if(lo2(l,r)>.02*hi2(l,r)||!(u1>u0))return 0;const int s=l>r?1:-1;const Arm*a=A->a+(s<0);const double*D=a->d;for(int k=0;k<768;k++)P[k]=0;for(int k=0;k<256;k++)K[k]=0;
 for(int i=0;i<n;i++){if((double)w[i]*s<.8)continue;const double T=((double)t[i]+(d?d[i]:0)-1)*4;if(T<-.5||T>BINS)continue;const double x=at_(p,o,i*3)-a->S[0],Y=at_(p,o,i*3+1)-a->S[1],z=at_(p,o,i*3+2)-a->S[2],h=x*D[0]+Y*D[1]+z*D[2],v[3]={x-D[0]*h,Y-D[1]*h,z-D[2]*h},y=clamp(T,0,BINS-1);const int j=(int)y;const double g=y-j,X=(uv[i*2]-u0)/(u1-u0)*16;const int k=(int)X;const double f=X-k;
  for(int J=0;J<2;J++){const int jj=J?imin(BINS-1,j+1):j;const double wj=J?g:1-g;for(int Q=0;Q<2;Q++){const int kk=(k+Q)%16,q=jj*16+kk;const double W=wj*(Q?f:1-f);K[q]=(float)(K[q]+W);for(int e=0;e<3;e++)P[q*3+e]=(float)(P[q*3+e]+v[e]*W);}}}return 1;}
/* t_cover: how far down each arm a garment covers it, in sixteen strips (top: left, right), and where it begins (low). */
I int strip(const Axes*A,int r,double x,double y,double z){const Arm*a=A->a+r;const double h=x*a->d[0]+y*a->d[1]+z*a->d[2],X=x-a->d[0]*h,Y=y-a->d[1]*h,Z=z-a->d[2]*h;return(int)fl((m_atan2(X*A->B[0]+Y*A->B[1]+Z*A->B[2],X*A->C[0]+Y*A->C[1]+Z*A->C[2])/PI/2+1)*16)%16;}
EXPORT("t_cover") void t_cover(CF p,CF o,CF w,CF t,CF d,int n,const Axes*A,F top,double*restrict low_){low_[0]=low_[1]=9;for(int k=0;k<32;k++)top[k]=0;for(int i=0;i<n;i++){const double W=w[i];if(W<.5&&W>-.5)continue;const double T=(double)t[i]+(d?d[i]:0);if(T<.6)continue;const int r=!(W>0);if(T<low_[r])low_[r]=T;const Arm*a=A->a+r;const int q=r*16+strip(A,r,at_(p,o,i*3)-a->S[0],at_(p,o,i*3+1)-a->S[1],at_(p,o,i*3+2)-a->S[2]);if(T>top[q])top[q]=(float)T;}}
/* t_keep: the triangles that are left when those go whose three points are all marked. Returns how many numbers. */
EXPORT("t_keep") int t_keep(const u32*restrict idx,int m,const u8*restrict gone,u32*restrict out){int n=0;for(int k=0;k<m;k+=3){const u32 a=idx[k],b=idx[k+1],c=idx[k+2];out[n]=a;out[n+1]=b;out[n+2]=c;n+=gone[a]&gone[b]&gone[c]?0:3;}return n;}
/* t_blend: which way a bent sleeve looks (turnedToo): o drawn to the directions of its own faces N where it goes along with an arm. */
EXPORT("t_blend") void t_blend(F o,CF N,CF w_,int n){for(int i=0;i<n;i++){const double w=smooth(.05,.35,mag(w_[i]));if(w<=0)continue;float*q=o+i*3;const float*m=N+i*3;const double x=mix(q[0],m[0],w),y=mix(q[1],m[1],w),z=mix(q[2],m[2],w);double l=root(x*x+y*y+z*z);if(!l)l=1;q[0]=(float)(x/l);q[1]=(float)(y/l);q[2]=(float)(z/l);}}
// ---------------------------------------------------------------- folds.js
/* Tube.put: T x A places round an axis: the farthest of all points and whose it is. */
I void put(int T,int A,double t0,double t1,F R,short*restrict M,double t,double a,double r,int m){const double i=round5((t-t0)/(t1-t0)*(T-1));const int j=(((int)round5((a/PI/2+1)*A)%A)+A)%A;if(i<0||i>=T)return;const int q=(int)i*A+j;if(r>R[q]){R[q]=(float)r;M[q]=(short)m;}}
/* f_arm: where a sleeve lies round the bent arms. Fr: 49 frames of c u v (9 doubles) for the left arm and the right one; R M: their tubes of 28 x 20; st, sa: for each point how far down and at which angle (0: not asked for). Returns how many points. */
EXPORT("f_arm") int f_arm(CF p,CF w,CF t,CF d,int n,const double*restrict Fr,F R,short*restrict M,int no,F st,F sa){int on=0;for(int i=0;i<n;i++){const double W=w[i];if(W<.35&&W>-.35)continue;const int r=!(W>0);const double T=(double)t[i]+(d?d[i]:0);if(T<.15||T>WRIST+.1)continue;const double*f=Fr+r*441+(int)clamp(round5((T+.2)/(WRIST+.4)*48),0,48)*9,x=p[i*3]-f[0],y=p[i*3+1]-f[1],z=p[i*3+2]-f[2],U=x*f[3]+y*f[4]+z*f[5],V=x*f[6]+y*f[7]+z*f[8];
  if(st){const double a=m_atan2(V,U);st[i]=(float)T;sa[i]=(float)a;if(W>.55||W<-.55)put(28,20,-.1,WRIST+.1,R+r*560,M+r*560,T,a,hypot2(U,V),no);}on++;}return on;}
/* f_box, f_tube, f_front: the trunk, measured in three goes over the points of every garment. Z: lo hi mid(x z) right(x z) front(x z). w: shares, where an arm is left out (0: all). */
#define EACH for(int i=0;i<n;i++){if(w&&mag(w[i])>.45)continue;const double y=p[i*3+1];if(y<lo-.1||y>hi)continue;const double x=p[i*3],z=p[i*3+2],X=(x-Z[2])*Z[4]+(z-Z[3])*Z[5],Q=(x-Z[2])*Z[6]+(z-Z[3])*Z[7];
EXPORT("f_box") void f_box(CF p,CF w,int n,CD Z,int H,int first,F x0,F x1,F z0,F z1){const double lo=Z[0],hi=Z[1];EACH const int r=(int)clamp(round5((y-lo)/(hi-lo)*(H-1)),0,H-1);if(first&&r)continue;if(X<x0[r])x0[r]=(float)X;if(X>x1[r])x1[r]=(float)X;if(Q<z0[r])z0[r]=(float)Q;if(Q>z1[r])z1[r]=(float)Q;}}
EXPORT("f_tube") void f_tube(CF p,CF w,int n,CD Z,int H,int A,CF cx,CF cz,F R,short*restrict M,int no){const double lo=Z[0],hi=Z[1];EACH const double t=c01((y-lo)/(hi-lo))*(H-1);const int k=imin(H-2,(int)t);const double f=t-k,a=X-mix(cx[k],cx[k+1],f),b=Q-mix(cz[k],cz[k+1],f);put(H,A,lo,hi,R,M,y,m_atan2(a,b),hypot2(a,b),no);}}
EXPORT("f_front") void f_front(CF p,CF w,int n,CD Z,double half,int FX,int FY,F out){const double lo=Z[0],hi=Z[1];EACH const double k=round5((X/half+1)/2*(FX-1)),j=round5((y-lo)/(hi-lo)*(FY-1));if(k<0||j<0||k>=FX||j>=FY)continue;const int o=(int)j*FX+(int)k;if(Q>out[o])out[o]=(float)Q;}}
/* f_slack: what weight and bending do to a sleeve besides its folds (slack in folds.js), added to its chart D of T x A. hull: NA x NT; U: 49 x 3. */
EXPORT("f_slack") void f_slack(F D,int T,int A,double t0,double t1,double kb,double big,CF hull,CD U){enum{NA=16,NT=44};for(int i=0;i<T;i++){const double t=t0+(t1-t0)*i/(T-1),*f=U+(int)clamp(round5((t+.2)/(WRIST+.4)*48),0,48)*3,d=t-LONG,l=f[2]*smooth(LONG-1.2,LONG+.5,t)*smooth(WRIST-.25,WRIST-1.1,t),e0=d/.12,e1=(d-.32)/.17,e2=(d+.32)/.17,E0=m_exp(-(e0*e0)),E1=m_exp(-(e1*e1))+m_exp(-(e2*e2)),k35=mix(1,.35,kb*smooth(1.3,.3,mag(d))),x=c01((t-.5)/(WRIST-.95))*(NT-1);const int n=imin(NT-2,(int)x);const double g0=x-n;
  for(int j=0;j<A;j++){double a=(double)j/A*PI*2;if(a>PI)a=a-2*PI;const double down=-(f[0]*m_cos(a)+f[1]*m_sin(a)),r=mag(a)/PI,o=smooth(.7,1,r);double v=a/PI/2;v=v-__builtin_trunc(v)+1;v=(v-__builtin_trunc(v))*NA;const int c=(int)v%NA,b=(c+1)%NA;const double g=v-(int)v,br=(hull[c*NT+n]*(1-g0)+hull[c*NT+n+1]*g0)*(1-g)+(hull[b*NT+n]*(1-g0)+hull[b*NT+n+1]*g0)*g;
   const double s=big*l*(.085*smooth(.1,1,down)*k35-.035*smooth(.1,1,-down))+kb*(smooth(.22,.6,r)*br+.10*o*E0-.045*o*E1);D[i*A+j]=(float)(D[i*A+j]+s);}}}
// ---------------------------------------------------------------- wear-patterns-even.js
/* e_heard: what the seen triangles of a mesh say about its cloth, added to S (nx x ny x 4). */
EXPORT("e_heard") void e_heard(CF p,CF u,CN x,int m,double x0,double y0,double h,int nx,int ny,double ku,double kv,double*restrict S){double on=0,off=0;for(int t=0;t<m;t+=33){const float*A=p+x[t]*3,*B=p+x[t+1]*3,*C=p+x[t+2]*3;const double z=((double)B[0]-A[0])*((double)C[1]-A[1])-((double)B[1]-A[1])*((double)C[0]-A[0]);if(z>0)on+=z;else off-=z;}const int sg=on<off*.2?-1:1;
 for(int t=0;t<m;t+=3){const int a=x[t],b=x[t+1],c=x[t+2];const float*A=p+a*3,*B=p+b*3,*C=p+c*3;const double e0=(double)B[0]-A[0],e1=(double)B[1]-A[1],f0=(double)C[0]-A[0],f1=(double)C[1]-A[1],n2=(e0*f1-e1*f0)*sg;if(n2<=0)continue;const double e2=(double)B[2]-A[2],f2=(double)C[2]-A[2],u1=((double)u[b*2]-u[a*2])*ku,v1=((double)u[b*2+1]-u[a*2+1])*kv,u2=((double)u[c*2]-u[a*2])*ku,v2=((double)u[c*2+1]-u[a*2+1])*kv,d=u1*v2-u2*v1,n0=e1*f2-e2*f1,n1=e2*f0-e0*f2,l2=n0*n0+n1*n1+n2*n2,dd=d*d;if(dd<l2*.0009||dd>l2*900||l2<4e-12)continue;
  const double X0=e0*v2-f0*v1,X1=e1*v2-f1*v1,X2=e2*v2-f2*v1,Y0=f0*u1-e0*u2,Y1=f1*u1-e1*u2,Y2=f2*u1-e2*u2,E=(X0*X0+X1*X1+X2*X2)/dd,G=(Y0*Y0+Y1*Y1+Y2*Y2)/dd,F_=(X0*Y0+X1*Y1+X2*Y2)/dd,r=root(hi2(0,E*G-F_*F_)),s=1/root(E+G+2*r);
  const int i=imin(imax((int)((((double)u[a*2]+u[b*2]+u[c*2])/3*ku-x0)/h),0),nx-1),j=imin(imax((int)((((double)u[a*2+1]+u[b*2+1]+u[c*2+1])/3*kv-y0)/h),0),ny-1);double*o=S+(j*nx+i)*4;const double w=n2;o[0]+=w*(E+r)*s;o[1]+=w*F_*s;o[2]+=w*(G+r)*s;o[3]+=w;}}
/* e_fit: one net made true (fit). T: its corners, two numbers each; W: room for 18 numbers per corner. Both coordinates go through the same sums side by side. */
typedef v128_t D2;
#define AT(a,k) wasm_v128_load((a)+(k)*2)
#define TO(a,k,v) wasm_v128_store((a)+(k)*2,v)
#define ADD wasm_f64x2_add
#define SUB wasm_f64x2_sub
#define MUL wasm_f64x2_mul
#define DIV wasm_f64x2_div
#define ALL wasm_f64x2_splat
#define ON(a) wasm_f64x2_extract_lane(a,0)
#define UP(a) wasm_f64x2_extract_lane(a,1)
EXPORT("e_fit") void e_fit(double*restrict S,int nx,int ny,double h,double*restrict U,int rounds,int steps,double*restrict work){const int N=nx*ny;const double WIDE=.97,TIGHT=1.20,TIE=.0003;double*restrict w=work,*restrict J=w+N,*restrict wx=J+3*N,*restrict wy=wx+N,*restrict dia=wy+N,*restrict R=dia+N,*restrict P=R+2*N,*restrict Q=P+2*N,*restrict U0=Q+2*N;double big=0;for(int k=0;k<N;k++)if(S[k*4+3]>big)big=S[k*4+3];for(int k=0;k<N;k++)wx[k]=wy[k]=dia[k]=0;for(int k=0;k<2*N;k++)U0[k]=U[k];
 for(int j=0,k=0;j<ny;j++)for(int i=0;i<nx;i++,k++){double*o=S+k*4,*q=J+k*3;w[k]=i<nx-1&&j<ny-1?lo2(1,o[3]/big*6)+.0008:0;const double D=o[3]>0?1/hi2(1e-6,o[0]*o[2]-o[1]*o[1]):0;if(D){q[0]=o[2]*D;q[1]=-o[1]*D;q[2]=o[0]*D;}else{o[0]=o[2]=q[0]=q[2]=1;o[1]=q[1]=0;}}
 for(int j=0,k=0;j<ny;j++)for(int i=0;i<nx;i++,k++){if(i<nx-1){wx[k]=(w[k]+(j?w[k-nx]:0))/2;dia[k]+=wx[k];dia[k+1]+=wx[k];}if(j<ny-1){wy[k]=(w[k]+(i?w[k-1]:0))/2;dia[k]+=wy[k];dia[k+nx]+=wy[k];}}for(int k=0;k<N;k++)dia[k]+=TIE;
 const D2 half=ALL(2),H=ALL(h);for(int r=0;r<rounds;r++){for(int k=0;k<N;k++)TO(R,k,MUL(ALL(TIE),SUB(AT(U0,k),AT(U,k))));
  for(int j=0;j<ny-1;j++)for(int i=0;i<nx-1;i++){const int k=j*nx+i,l=k+nx;const double*o=S+k*4,*q=J+k*3,s0=o[0],s1=o[1],s2=o[2],i0=q[0],i1=q[1],i2=q[2];const D2 u0=AT(U,k),u1=AT(U,k+1),u2=AT(U,l),u3=AT(U,l+1),bx=DIV(DIV(SUB(ADD(SUB(u1,u0),u3),u2),half),H),by=DIV(DIV(SUB(ADD(SUB(u2,u0),u3),u1),half),H);const double b00=ON(bx),b10=UP(bx),b01=ON(by),b11=UP(by);
   const double a00=b00*i0+b01*i1,a01=b00*i1+b01*i2,a10=b10*i0+b11*i1,a11=b10*i1+b11*i2,e=(a00+a11)/2,f=(a00-a11)/2,g=(a10+a01)/2,c=(a10-a01)/2,Q_=root(e*e+c*c),R_=root(f*f+g*g),t1=clamp(Q_+R_,WIDE,TIGHT),t2=clamp(mag(Q_-R_),WIDE,TIGHT)*(Q_>=R_?1:-1),q_=Q_>1e-9?(t1+t2)/2/Q_:1,z=R_>1e-9?(t1-t2)/2/R_:0,A00=e*q_+f*z,A11=e*q_-f*z,A10=g*z+c*q_,A01=g*z-c*q_,y=w[k]/2*h;
   const D2 A0=wasm_f64x2_make(A00,A10),A1=wasm_f64x2_make(A01,A11),Y=ALL(y),X_=MUL(ADD(MUL(A0,ALL(s0)),MUL(A1,ALL(s1))),Y),Y_=MUL(ADD(MUL(A0,ALL(s1)),MUL(A1,ALL(s2))),Y),sum=ADD(X_,Y_);TO(R,k,SUB(AT(R,k),sum));TO(R,k+1,ADD(AT(R,k+1),SUB(X_,Y_)));TO(R,l,ADD(AT(R,l),SUB(Y_,X_)));TO(R,l+1,ADD(AT(R,l+1),sum));}
  for(int k=0;k<N-1;k++){double c=wx[k];if(c){const D2 x=MUL(ALL(c),SUB(AT(U,k+1),AT(U,k)));TO(R,k,ADD(AT(R,k),x));TO(R,k+1,SUB(AT(R,k+1),x));}c=wy[k];if(c){const int l=k+nx;const D2 x=MUL(ALL(c),SUB(AT(U,l),AT(U,k)));TO(R,k,ADD(AT(R,k),x));TO(R,l,SUB(AT(R,l),x));}}
  D2 z=ALL(0);for(int k=0;k<N;k++){const D2 a=AT(R,k),b=DIV(a,ALL(dia[k]));TO(P,k,b);z=ADD(z,MUL(a,b));}
  for(int s=0;s<steps&&ON(z)+UP(z)>1e-7*N*h*h;s++){for(int k=0;k<N;k++)TO(Q,k,MUL(AT(P,k),ALL(dia[k])));for(int k=0;k<N-1;k++){double c=wx[k];if(c){TO(Q,k,SUB(AT(Q,k),MUL(ALL(c),AT(P,k+1))));TO(Q,k+1,SUB(AT(Q,k+1),MUL(ALL(c),AT(P,k))));}c=wy[k];if(c){const int l=k+nx;TO(Q,k,SUB(AT(Q,k),MUL(ALL(c),AT(P,l))));TO(Q,l,SUB(AT(Q,l),MUL(ALL(c),AT(P,k))));}}
   D2 d=ALL(0);for(int k=0;k<N;k++)d=ADD(d,MUL(AT(P,k),AT(Q,k)));const D2 a=wasm_f64x2_make(ON(d)>1e-14?ON(z)/ON(d):0,UP(d)>1e-14?UP(z)/UP(d):0);D2 y=ALL(0);for(int k=0;k<N;k++){TO(U,k,ADD(AT(U,k),MUL(a,AT(P,k))));const D2 v=SUB(AT(R,k),MUL(a,AT(Q,k)));TO(R,k,v);y=ADD(y,DIV(MUL(v,v),ALL(dia[k])));}const D2 b=wasm_f64x2_make(ON(z)>1e-14?ON(y)/ON(z):0,UP(z)>1e-14?UP(y)/UP(z):0);z=y;for(int k=0;k<N;k++)TO(P,k,ADD(DIV(AT(R,k),ALL(dia[k])),MUL(b,AT(P,k))));}}}
