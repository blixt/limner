/* Hair and beards as WebAssembly: what hair-men.js, hair-women.js and the others do for every strand, in the same order and with the same numbers (hair-loops.js lays down what they need; test/hair-loops.test.cjs compares both ways).
   What a style says (which way the comb goes, how thick the hair lies, where the scissors went) comes in as small functions, made from the JavaScript by tools/small-c.cjs: a function lies in memory as its number and what it holds. */
#include "sums.h"
static inline double b_sin(double x){return m_sin(x);}static inline double b_cos(double x){return m_cos(x);}static inline double b_exp(double x){return m_exp(x);}static inline double b_log(double x){return m_log(x);}static inline double b_pow(double x,double y){return m_pow(x,y);}static inline double b_atan2(double y,double x){return m_atan2(y,x);}static inline double b_asin(double x){return m_asin(x);}static inline double b_acos(double x){return m_acos(x);}
/* Nearly everything here ends in floats, so it asks our own sines; what is asked once for a hair (b_) asks the browser's. */
#define m_sin f_sin
#define m_cos f_cos
#define m_exp f_exp
#define m_log f_log
#define m_pow f_pow
#define m_atan2 f_atan2
#define m_asin f_asin
#define m_acos f_acos
#include "small.h"
/* A wisp of hair-men.js, a hair of hair-women.js (what a style may ask about them). */
typedef struct{V3 rest,root,n;double rank,a,b,c,side,den,s,flat,L,shade,tone;int lead,pad;}Wisp;
typedef struct{V3 at,rest;double x,y,z,r0,edge,u,r,side,roll,cut,bad,line,s0,e0,d0;HAIR_MORE}Hair;
/* Seven hundred functions, of which a sitter asks a few dozen: written short, not quick (a tenth of all the bytes less, and nothing to be seen in the time). */
#pragma clang attribute push(__attribute__((minsize)),apply_to=function)
#define SMALL_BODY
#include "small.h"
#pragma clang attribute pop
#define FN(f) ((const double*)(int)(f))
typedef const double*D;
static inline double ask1(D f,const double*r){return((double(*)(D,D))small[(int)f[0]])(f,r);}
static inline double ask2(D f,const double*r,const double*n){return((double(*)(D,D,D))small[(int)f[0]])(f,r,n);}
static inline double askg(D f,const double*r,Wisp*g){return((double(*)(D,D,Wisp*))small[(int)f[0]])(f,r,g);}
static inline double askt(D f,const double*r,Wisp*g,double t){return((double(*)(D,D,Wisp*,double))small[(int)f[0]])(f,r,g,t);}
static inline double asko(D f,Wisp*g){return((double(*)(D,Wisp*))small[(int)f[0]])(f,g);}
static inline V3 askv(D f,const double*r,Wisp*g,double t){return((V3(*)(D,D,Wisp*,double))small[(int)f[0]])(f,r,g,t);}
static inline double askq(D f,Hair*q){return((double(*)(D,Hair*))small[(int)f[0]])(f,q);}
static inline double askh(D f,double x,double y,double z,Hair*q,double s){return((double(*)(D,double,double,double,Hair*,double))small[(int)f[0]])(f,x,y,z,q,s);}
static inline double asktwo(D f,double x,double y){return((double(*)(D,double,double))small[(int)f[0]])(f,x,y);}
/* How deep a place lies under a hat: hats stay in JavaScript, so this may only be asked by the thread that belongs to the page. */
__attribute__((import_module("k"),import_name("covered"))) double covered(double,double,double);
// ---------------------------------------------------------------- strands
#define LOW(f) wasm_f64x2_promote_low_f32x4(f)
#define HIGH(f) wasm_f64x2_promote_low_f32x4(wasm_i32x4_shuffle(f,f,2,3,2,3))
/* Along, out and across at point j of a wisp: nine numbers into t, or the way out alone into only. was: the way out of the point before. */
static inline void across(const float*Q,const float*Nn,int K,int j,const float*was,float*only,float*t){const float*a=Q+imax(0,j-1)*3,*b=Q+imin(K-1,j+1)*3;double tx=(double)b[0]-a[0],ty=(double)b[1]-a[1],tz=(double)b[2]-a[2],l=some(hypot3(tx,ty,tz));tx/=l;ty/=l;tz/=l;double nx=Nn[j*3],ny=Nn[j*3+1],nz=Nn[j*3+2];if(l<1e-5)tx=1;const double d=nx*tx+ny*ty+nz*tz;if(mag(d)>.97){nx=was[0];ny=was[1];nz=was[2];}
 const double e=nx*tx+ny*ty+nz*tz;nx-=tx*e;ny-=ty*e;nz-=tz*e;l=hypot3(nx,ny,nz);if(l<1e-4){nx=0;ny=-tz;nz=ty;l=some(hypot2(ny,nz));}nx/=l;ny/=l;nz/=l;if(only){only[0]=(float)nx;only[1]=(float)ny;only[2]=(float)nz;return;}
 t[0]=(float)tx;t[1]=(float)ty;t[2]=(float)tz;t[3]=(float)nx;t[4]=(float)ny;t[5]=(float)nz;t[6]=(float)(ty*nz-tz*ny);t[7]=(float)(tz*nx-tx*nz);t[8]=(float)(tx*ny-ty*nx);}
/* tufts: `per` hairs round each of G wisps. Q, Nn: the wisp's way and the way out of the skin (K x xyz); g: 11 numbers a wisp, h: 8 a hair, o: what they have in common. What follows from the place along a hair is worked out for two points at once. */
#define SM(a,b,v) ({const V t_=wasm_f64x2_pmin(wasm_f64x2_pmax(wasm_f64x2_div(VB(v,VS(a)),VS((b)-(a))),VS(0)),VS(1));VM(VM(t_,t_),VB(VS(3),VM(VS(2),t_)));})
#define MIX(a,b,t) VA(VS(a),VM(VS((b)-(a)),t))
#define LD(p) wasm_v128_load(p)
#define ST(p,v) wasm_v128_store(p,v)
EXPORT("tufts") void tufts(CF Qs,CF Ns,const double*restrict Gs,const double*restrict H,int G,int per,int K,const double*restrict o,float*restrict P,float*restrict R0){
 /* A root that stands straight up takes the way across from the wisp before: so the first of each is found one after the other (R0: 3 G, room). */
 R0[0]=R0[1]=R0[2]=0;for(int w=0;w<G;w++){float t[3];const float*r=R0+w*3;across(Qs+w*K*3,Ns+w*K*3,K,0,r,t,0);if(w+1<G){R0[w*3+3]=t[0];R0[w*3+4]=t[1];R0[w*3+5]=t[2];}}
 share(G,12,^(int from,int to){
 const double spread=o[0],clump=o[1],rootSpread=o[2],deep=o[3],wave=o[4],waveSize=o[5],curl=o[6],curlSize=o[7],along=o[8],taper=o[10];const int press=o[9]!=0;float T[K*9+4];double T0[K+1],thin[K+1],A_[K+1],B_[K+1],E_[K+1],V_[K+1];for(int j=0;j<K;j++){T0[j]=(double)j/(K-1);thin[j]=1-taper*smooth(.5,1,T0[j]);}T0[K]=1;
 for(int w=from;w<to;w++){const float*Q=Qs+w*K*3,*Nn=Ns+w*K*3;const double*g=Gs+w*11,ph=g[0],pc=g[1],hand=g[2],small=g[3],root_=g[4],flat=g[5],L=g[6],gc=g[7],gb=g[8],oc=g[9],ws=waveSize*(.78+.5*gc),wk=wave*(.6+.8*gb)*small*small,cs=curlSize*(.85+.3*oc),ck=curl*c01(L/.4),rise=rootSpread;const double first[3]={mix(root_,1,.25),mix(root_,1,.65),mix(root_,1,.9)};
  for(int j=0;j<K;j++)across(Q,Nn,K,j,j?T+(j-1)*9+3:R0+w*3,0,T+j*9);
  for(int c=0;c<per;c++){const double*h=H+(w*per+c)*8,o1=h[0],o2=h[1],o3=h[2],f1=h[3],f2=h[4],f3=h[5],len=h[6],wi=h[7],e0=o3*spread*along*root_+(1-root_)*.02;float*p=P+(w*per+c)*K*4;
   for(int j=0;j<K;j+=2){const V t=wasm_f64x2_pmin(VM(LD(T0+j),VS(len)),VS(1)),se=VM(VS(L),t),sp=VM(VM(VS(spread),MIX(.95,1.25,SM(0,.25,t))),VB(VS(1),VM(VS(clump),SM(.35,1,t)))),near=VB(VS(1),SM(0,.3,t));
    V A=VA(VM(VM(VS(o1),sp),VA(VS(1),VM(VM(near,VS(rise)),VS(root_)))),VM(VM(VM(VS(f1),t),t),VS(.10))),B=VA(VM(VM(VS(o2),sp),VS(deep)),VM(VM(VM(VS(f2),t),t),VS(.06)));
    if(f2!=0)A=VA(A,VM(VM(VM(sincos2(VA(VM(se,VS(11)),VS(f3))).s,VS(f2)),VS(.010)),SM(0,.2,t)));if(flat<1)B=VM(B,MIX(flat,1,SM(.3,.9,t)));
    if(wave!=0){const Two u=sincos2(VA(VM(wasm_f64x2_div(se,VS(ws)),VS(6.2832)),VS(ph)));const V k=VM(VS(wk),SM(.02,.35,t));A=VA(A,VM(u.s,k));B=VA(B,VM(VM(u.c,k),VS(.42)));}
    if(curl!=0){const Two u=sincos2(VA(VA(VM(VM(wasm_f64x2_div(se,VS(cs)),VS(6.2832)),VS(hand)),VS(pc)),VS(o1*.35)));const V k=VM(VS(ck),SM(.05,.40,t));A=VA(A,VM(u.c,k));B=VA(B,VM(VA(VM(u.s,VS(.8)),VS(.2)),k));}
    B=VM(B,SM(0,.12,t));if(!j)B=wasm_f64x2_replace_lane(B,0,wasm_f64x2_extract_lane(B,0)-.004);if(press)B=wasm_v128_bitselect(VM(B,VS(.5)),B,wasm_f64x2_lt(B,VS(0)));ST(A_+j,A);ST(B_+j,B);ST(E_+j,VM(VS(e0),VB(VS(1),SM(0,.7,t))));ST(V_+j,VM(t,VS(K-1)));}
   for(int j=0;j<K;j++,p+=4){const double v=V_[j];const int i=imin(K-2,(int)v);const double f=v-i;const float*q=Q+i*3,*b=T+(j==K-1?i:(int)round5(v))*9;const V q0=LD(q),q1=LD(q+3),b0=LD(b),b3=LD(b+3),b6=LD(b+6),g0=VS(1-f),g1=VS(f),A=VS(A_[j]),B=VS(B_[j]),E=VS(E_[j]);
#define PART(U) VA(VA(VA(VA(VM(U(q0),g0),VM(U(q1),g1)),VM(U(b6),A)),VM(U(b3),B)),VM(U(b0),E))
    ST(p,wasm_i32x4_shuffle(wasm_f32x4_demote_f64x2_zero(PART(LOW)),wasm_f32x4_demote_f64x2_zero(PART(HIGH)),0,1,4,5));p[3]=(float)(j<3?wi*thin[j]*first[j]:wi*thin[j]);}}}});}
/* whose: hair-locks.js, SI.masses: which of the ns seeds (x y z, direction, k) every one of m strands belongs to; count: how many each has, C: the middle line of each (K x xyz, all zero before). mid, a, b: where along a strand it is asked. */
static void whose(CF P,int m,int K,int mid,int a,int b,const double*restrict seeds,int ns,double size,u8*restrict own,int*restrict count,float*restrict C){const int W=K*4;
 share(m,256,^(int from,int to){for(int i=from;i<to;i++){const float*p=P+i*W,*A=p+a*4,*B=p+b*4,*M=p+mid*4;double x=(double)B[0]-A[0],y=(double)B[1]-A[1],z=(double)B[2]-A[2];const double l=some(hypot3(x,y,z));x/=l;y/=l;z/=l;double bd=1e9;int best=0;
  for(int j=0;j<ns;j++){const double*s=seeds+j*7,dx=M[0]-s[0],dy=M[1]-s[1],dz=M[2]-s[2],al=dx*s[3]+dy*s[4]+dz*s[5],d=(dx*dx+dy*dy+dz*dz-al*al*.86+.55*size*size*hi2(0,.92-x*s[3]-y*s[4]-z*s[5]))/s[6];if(d<bd){bd=d;best=j;}}own[i]=(u8)best;}});
 share(ns,1,^(int from,int to){for(int j=from;j<to;j++){float*c=C+j*K*3;int n=0;for(int i=0;i<m;i++)if(own[i]==j){n++;const float*p=P+i*W;for(int k=0;k<K;k++)for(int d=0;d<3;d++)c[k*3+d]=(float)(c[k*3+d]+(double)p[k*4+d]);}count[j]=n;}});}
/* wide: how far the strands of every lock lie from its middle, across (B). */
static void wide(CF P,int m,int K,int mid,const u8*restrict own,CF C,CF B,double*restrict w){for(int i=0;i<m;i++){const int j=own[i];const float*p=P+(i*K+mid)*4,*c=C+(j*K+mid)*3,*b=B+(j*K+mid)*3;w[j]+=mag(((double)p[0]-c[0])*b[0]+((double)p[1]-c[1])*b[1]+((double)p[2]-c[2])*b[2]);}}
/* lay: every strand moved with its lock, and its ink told where the pockets are. l: 11 numbers a lock (w, len, level, tilt, a, ph, f, free, dark, tone, gloss), r: 2 a strand (off, lean), o: what they have in common. room: K x 6 numbers a lock. Two points of a strand at once. */
static void lay(float*restrict P,float*restrict I,int m,int K,int ns,const u8*restrict own,CF Cs,CF Ts,CF Bs,CF Ns,const double*restrict Ls,const double*restrict R,const double*restrict o,double*restrict room){const int S=11,mid=(int)round5((K-1)*.45);
 for(int j=0;j<ns;j++)for(int k=0;k<K;k++)for(int d=0;d<3;d++){const int q=(j*K+k)*3+d;room[(j*6+d)*K+k]=Cs[q];room[(j*6+3+d)*K+k]=Bs[q];}
 share(m,128,^(int from,int to){const double can=o[0],size=o[1],body=o[2],turn=o[3],pocket=o[4],draw=o[5],cy=o[7],big=can*size;const int knot=o[6]!=0;double t_[K+1],up_[K+1],bow[K+1],in4[K+1];
 for(int k=0;k<=K;k++){const double t=t_[k]=(double)k/(K-1);up_[k]=smooth(.03,knot?.35:.48,t)*(knot?smooth(1,.72,t):1);bow[k]=knot?sq(m_sin(PI*lo2(1,t))):0;in4[k]=smooth(0,.4,t);}
 double from0[256];for(int j=0;j<ns;j++)from0[j]=f_sin(Ls[j*11+5]);
 for(int i=from;i<to;i++){const int j=own[i];const double*l=Ls+j*11,*D=room+j*6*K;const float*N=Ns+j*K*3,*T=Ts+j*K*3+mid*3;float*p=P+i*K*4;const double half=l[0],len=l[1],level=l[2],tilt=l[3],la=l[4],ph=l[5],lf=l[6],freed=l[7],dark=l[8],ltone=l[9],gloss=l[10],off=R[i*2],lean=R[i*2+1];
  const double ex=p[mid*4]-D[mid],ey=p[mid*4+1]-D[K+mid],ez=p[mid*4+2]-D[2*K+mid],v0=clamp((ex*D[3*K+mid]+ey*D[4*K+mid]+ez*D[5*K+mid])/half,-1.6,1.6),shift=(ex*T[0]+ey*T[1]+ez*T[2])/some(len),round=hi2(0,1-v0*v0),lift=body*big*(.75*level+.70*round+.42*tilt*clamp(v0,-1.2,1.2));
  const V sh=VS(shift*.8),sway=VS(turn*big*la),out0=VS(lift+off);
  for(int k=1;k<K;k+=2){float*g=p+k*4;const int last=k==K-1;V a=LD(g),b=last?a:LD(g+4);const V t=LD(t_+k),x4=wasm_i32x4_shuffle(a,b,0,4,1,5),z4=wasm_i32x4_shuffle(a,b,2,6,3,7),gx=LOW(x4),gy=HIGH(x4),gz=LOW(z4),Bx=LD(D+3*K+k),By=LD(D+4*K+k),Bz=LD(D+5*K+k);const float*n=N+k*3;const V n0=LD(n),n1=LD(n+3),nx=LOW(wasm_i32x4_shuffle(n0,n1,0,4,0,4)),ny=LOW(wasm_i32x4_shuffle(n0,n1,1,5,1,5)),nz=LOW(wasm_i32x4_shuffle(n0,n1,2,6,2,6));
   const V s=wasm_f64x2_pmin(wasm_f64x2_pmax(VA(t,sh),VS(0)),VS(1.3)),up=VM(LD(up_+k),MIX(1,.10,SM(.50,.88,wasm_f64x2_div(VB(gy,VS(cy)),VS(size))))),x=VB(gx,LD(D+k)),y=VB(gy,LD(D+K+k)),z=VB(gz,LD(D+2*K+k)),v=VA(VA(VM(x,Bx),VM(y,By)),VM(z,Bz));V side,out=VM(out0,up);
   if(knot)side=VM(VM(sway,LD(bow+k)),VS(.9));else{side=VM(VM(sway,VB(sincos2(VA(VS(ph),VM(s,VS(lf)))).s,VS(from0[j]))),LD(in4+k));if(freed!=0){const V w=SM(.45,1.1,s),u=SM(.40,1.1,s);side=VA(side,VM(VS(freed*.10*big*la),wasm_f64x2_make(f_pow(wasm_f64x2_extract_lane(w,0),1.6),f_pow(wasm_f64x2_extract_lane(w,1),1.6))));out=VA(out,VM(VS(freed*.085*big),VM(u,wasm_f64x2_sqrt(u))));}}
   if(!knot)side=VB(side,VM(v,VM(VS(draw*can),SM(.40,1.05,s))));side=VA(side,VM(VM(VS(lean),t),t));
   const V rx=wasm_f32x4_demote_f64x2_zero(VA(gx,VA(VM(Bx,side),VM(nx,out)))),ry=wasm_f32x4_demote_f64x2_zero(VA(gy,VA(VM(By,side),VM(ny,out)))),rz=wasm_f32x4_demote_f64x2_zero(VA(gz,VA(VM(Bz,side),VM(nz,out)))),xy=wasm_i32x4_shuffle(rx,ry,0,4,1,5);
   ST(g,wasm_i32x4_shuffle(wasm_i32x4_shuffle(xy,rz,0,1,4,5),a,0,1,2,7));if(!last)ST(g+4,wasm_i32x4_shuffle(wasm_i32x4_shuffle(xy,rz,2,3,5,5),b,0,1,2,7));}
  if(off!=0)for(int k=0;k<K;k++)p[k*4+3]=(float)(p[k*4+3]*.75);
  const double under=smooth(.40,.95,-v0*tilt),over=smooth(.80,1.15,v0*tilt),pk=pocket*can*dark*c01(under+.45*over);float*z=I+i*S;z[0]=(float)(z[0]*mix(1,.72,can));z[2]=(float)(z[2]*mix(1,.7,can)+can*(ltone+.9*round-.3)*pocket-3.6*pk);z[3]=(float)(z[3]*(1-.85*lo2(1,pk)));z[8]=(float)(z[8]+(can*(gloss+.9*round-.6)*lo2(1,pocket)-.45*pk));}});}
/* hairline: hair.js, the same: the skin (n points, R on the standard head, p where they are) a little darker towards wherever hairs are rooted (q: nr places). Room: head 65536 numbers, next nr, yes n bytes, g h and all one number a cell. */
EXPORT("hairline") int hairline(CF R,CF p,int n,float*restrict col,CF q,int nr,double low,double k,int*restrict head,int*restrict next,u8*restrict yes,float*g,float*h,unsigned short*restrict all){enum{X=60,Y=64,Z=64,XY=X*Y,ALL=XY*Z};/* A place asks the boxes that a ball round it touches: boxes twice its size, so two each way at the most. */const double NEAR=.045,BOX_=.09,SIDE=.055,A0=-1.6,A1=5.4,A2=-1.3;
#define BUCKET(a,b,c) (((unsigned)(a)*73856093u^(unsigned)(b)*19349663u^(unsigned)(c)*83492791u)>>7&65535)
 for(int i=0;i<65536;i++)head[i]=-1;for(int i=0;i<nr;i++){const unsigned b=BUCKET((int)fl(q[i*3]/BOX_),(int)fl(q[i*3+1]/BOX_),(int)fl(q[i*3+2]/BOX_));next[i]=head[b];head[b]=i;}for(int i=0;i<ALL;i++){g[i]=h[i]=0;all[i]=0;}
#define PLACE(i) ({const int a=(int)fl((R[(i)*3]-A0)/SIDE),b=(int)fl((R[(i)*3+1]-A1)/SIDE),c=(int)fl((R[(i)*3+2]-A2)/SIDE);a<2||b<2||c<2||a>X-3||b>Y-3||c>Z-3?-1:a+b*X+c*XY;})
 share(n,1024,^(int from,int to){u8*Q=yes;for(int i=from;i<to;i++){const double ry=R[i*3+1],rz=R[i*3+2];Q[i]=0;if(ry<low-.2||(mag(R[i*3])>.68&&ry>6.70&&ry<7.44&&rz>.14&&rz<.84)||PLACE(i)<0)continue;const double x=p[i*3],y=p[i*3+1],z=p[i*3+2];const int a0=(int)fl((x-NEAR)/BOX_),a1=(int)fl((x+NEAR)/BOX_),b0=(int)fl((y-NEAR)/BOX_),b1=(int)fl((y+NEAR)/BOX_),c0=(int)fl((z-NEAR)/BOX_),c1=(int)fl((z+NEAR)/BOX_);u8 near=1;
  for(int a=a0;a<=a1&&near==1;a++)for(int b=b0;b<=b1&&near==1;b++)for(int c=c0;c<=c1&&near==1;c++)for(int e=head[BUCKET(a,b,c)];e>=0;e=next[e]){const double dx=q[e*3]-x,dy=q[e*3+1]-y,dz=q[e*3+2]-z;if(dx*dx+dy*dy+dz*dz<NEAR*NEAR){near=2;break;}}Q[i]=near;}});
 int b0=Y,b1=0,c0=Z,c1=0;for(int i=0;i<n;i++)if(yes[i]){const int o=PLACE(i);all[o]++;if(yes[i]==2){g[o]++;const int c=o/XY,b=o%XY/X;b0=imin(b0,b);b1=imax(b1,b);c0=imin(c0,c);c1=imax(c1,c);}}if(c1<c0)return 0;b0=imax(0,b0-2);b1=imin(Y-1,b1+2);c0=imax(1,c0-2);c1=imin(Z-2,c1+2);/* nothing is spread further */for(int o=0;o<ALL;o++)if(g[o]!=0)g[o]=(float)((double)g[o]/all[o]);
 const int D[6]={1,X,XY,1,X,XY};for(int t=0;t<6;t++){const int d=D[t];const float*restrict a=g;float*restrict b=h;for(int c=c0;c<=c1;c++)for(int i=c*XY+b0*X;i<c*XY+(b1+1)*X;i++)b[i]=(float)(((double)a[i-d]+a[i]+a[i+d])/3);float*w=g;g=h;h=w;}
 const float*G=g;share(n,1024,^(int from,int to){for(int i=from;i<to;i++){const double rx=R[i*3],ry=R[i*3+1],rz=R[i*3+2];if(ry<low-.045)continue;
  const double x=(rx-A0)/SIDE-.5,y=(ry-A1)/SIDE-.5,z=(rz-A2)/SIDE-.5;const int a=(int)fl(x),b=(int)fl(y),c=(int)fl(z);if(a<0||b<0||c<0||a>X-2||b>Y-2||c>Z-2)continue;const double e=x-a,f=y-b,t=z-c;const float*o=G+a+b*X+c*XY;if(o[0]==0&&o[1]==0&&o[X]==0&&o[X+1]==0&&o[XY]==0&&o[XY+1]==0&&o[XY+X]==0&&o[XY+X+1]==0)continue;const double aside=1-smooth(.56,.70,mag(rx))*smooth(6.60,6.74,ry)*smooth(7.58,7.42,ry)*smooth(.02,.18,rz)*smooth(1.0,.80,rz);if(aside<.01)continue;
  const double v=c01((((o[0]*(1-e)+o[1]*e)*(1-f)+(o[X]*(1-e)+o[X+1]*e)*f)*(1-t)+((o[XY]*(1-e)+o[XY+1]*e)*(1-f)+(o[XY+X]*(1-e)+o[XY+X+1]*e)*f)*t)*3.2)*aside*smooth(low-.045,low+.155,ry);if(v>.01){float*r=col+i*3;r[0]=(float)(r[0]*(1-.26*k*v));r[1]=(float)(r[1]*(1-.33*k*v));r[2]=(float)(r[2]*(1-.36*k*v));}}});
#undef PLACE
#undef BUCKET
 return 1;}
// ---------------------------------------------------------------- the head (hair-men.js, headOf)
enum{SHELL_A=256,SHELL_E=128};
/* rows: the way to the standard head, c: the middle, I: a direction back; then the grid: o, s, n, F (depth and the way out), C (how deep it is covered, or none), near and far: the cloth round it, or none. */
typedef struct{double A[12],c[3],I[9],o[3],s,n[3],F,C,near,far,hat;}Head;
static inline V3 restOf(const Head*H,double x,double y,double z){const double*A=H->A,u=x-H->c[0],v=y-H->c[1],w=z-H->c[2];return v3(A[0]*u+A[1]*v+A[2]*w+A[3],A[4]*u+A[5]*v+A[6]*w+A[7],A[8]*u+A[9]*v+A[10]*w+A[11]);}
static inline V3 dirOf(const Head*H,V3 d){const double*I=H->I,x=d.a[0],y=d.a[1],z=d.a[2],p=I[0]*x+I[1]*y+I[2]*z,q=I[3]*x+I[4]*y+I[5]*z,r=I[6]*x+I[7]*y+I[8]*z,l=some(hypot3(p,q,r));return v3(p/l,q/l,r/l);}
#define CELL const double u=clamp((x-H->o[0])/H->s,0,H->n[0]-1.001),v=clamp((y-H->o[1])/H->s,0,H->n[1]-1.001),w=clamp((z-H->o[2])/H->s,0,H->n[2]-1.001);const int i=(int)u,j=(int)v,k=(int)w,X=(int)H->n[0],XY=X*(int)H->n[1];const double fx=u-i,fy=v-j,fz=w-k;
/* How far from the skin, and the way out. */
static inline V4 at4(const Head*H,double x,double y,double z){CELL const float*f=(const float*)(int)H->F+(i+X*j+XY*k)*4;const int B=X*4,C=XY*4;const V gx=VS(1-fx),fx2=VS(fx),w00=VS((1-fy)*(1-fz)),w10=VS(fy*(1-fz)),w01=VS((1-fy)*fz),w11=VS(fy*fz);
 const V a0=wasm_v128_load(f),a1=wasm_v128_load(f+4),b0=wasm_v128_load(f+B),b1=wasm_v128_load(f+B+4),c0=wasm_v128_load(f+C),c1=wasm_v128_load(f+C+4),d0=wasm_v128_load(f+B+C),d1=wasm_v128_load(f+B+C+4);
#define HALF(G) VA(VA(VA(VM(VA(VM(G(a0),gx),VM(G(a1),fx2)),w00),VM(VA(VM(G(b0),gx),VM(G(b1),fx2)),w10)),VM(VA(VM(G(c0),gx),VM(G(c1),fx2)),w01)),VM(VA(VM(G(d0),gx),VM(G(d1),fx2)),w11))
 V4 o;wasm_v128_store(o.a,HALF(LOW));wasm_v128_store(o.a+2,HALF(HIGH));const double l=some(hypot3(o.a[1],o.a[2],o.a[3]));o.a[1]/=l;o.a[2]/=l;o.a[3]/=l;return o;}
static inline double underOf(const Head*H,double x,double y,double z){if(!H->C)return -1;CELL const float*C=(const float*)(int)H->C+(i+X*j+XY*k);const double g=1-fx;return((C[0]*g+C[1]*fx)*(1-fy)+(C[X]*g+C[X+1]*fx)*fy)*(1-fz)+((C[XY]*g+C[XY+1]*fx)*(1-fy)+(C[XY+X]*g+C[XY+X+1]*fx)*fy)*fz;}
/* The cell of the cloth that lies in this direction (l: how long it is). A quick arc tangent for both angles, right to 2e-8, says which one; only where that is too near the edge of a cell to tell are the exact ones asked. */
static inline int clothAt(double x,double y,double z,double l){const V n=wasm_f64x2_make(x,y),d=wasm_f64x2_make(z,root(x*x+z*z)),a=wasm_f64x2_abs(n),b=wasm_f64x2_abs(d),t=wasm_f64x2_div(wasm_f64x2_min(a,b),wasm_f64x2_max(a,b)),s=VM(t,t);
 V p=VA(VM(s,VS(.0028662257)),VS(-.0161657367));p=VA(VM(p,s),VS(.0429096138));p=VA(VM(p,s),VS(-.0752896400));p=VA(VM(p,s),VS(.1065626393));p=VA(VM(p,s),VS(-.1420889944));p=VA(VM(p,s),VS(.1999355085));p=VA(VM(p,s),VS(-.3333314528));p=VA(VM(VM(p,s),t),t);
 p=wasm_v128_bitselect(wasm_f64x2_sub(VS(PI/2),p),p,wasm_f64x2_gt(a,b));p=wasm_v128_bitselect(wasm_f64x2_sub(VS(PI),p),p,wasm_f64x2_lt(d,VS(0)));p=wasm_v128_or(p,wasm_v128_and(n,wasm_f64x2_splat(-0.)));
 const V u=VA(VM(p,wasm_f64x2_make(SHELL_A/(PI*2),SHELL_E/PI)),wasm_f64x2_make(SHELL_A/2,SHELL_E/2)),off=wasm_f64x2_abs(wasm_f64x2_sub(u,wasm_f64x2_nearest(u)));if(wasm_i64x2_all_true(wasm_f64x2_gt(off,VS(1e-4))))return(int)wasm_f64x2_extract_lane(u,1)*SHELL_A+(int)wasm_f64x2_extract_lane(u,0);
 return imin(SHELL_E-1,(int)((m_asin(y/l)+PI/2)*(SHELL_E/PI)))*SHELL_A+(int)((m_atan2(x,z)+PI)*(SHELL_A/(PI*2)))%SHELL_A;}
static double loose(const Head*H,double ry,double x,double y,double z){if(!H->near||ry>7.7)return 0;const float*near=(const float*)(int)H->near;const double u=x-H->c[0],v=y-H->c[1],w=z-H->c[2],l=root(u*u+v*v+w*w);const int a=(int)((m_atan2(u,w)+PI)*SHELL_A/(PI*2))%SHELL_A,e0=(int)((m_asin(v/l)+PI/2)*SHELL_E/PI);
 for(int e=e0;e<imin(SHELL_E,e0+17);e++){const double d=near[e*SHELL_A+a];if(d<8)return e>e0?1:hi2(near[imax(0,e0-2)*SHELL_A+a]>8?.5:0,smooth(.07,.17,d-l));}return 0;}
/* fit: the sums of the best straight-line fit over every third place of the skull or of the jaw. S: 4 x 7. */
EXPORT("h_fit") void h_fit(CF R,CF P,int n,D c,int jaw,double*S){static const double O[3]={0,7.55,.52};for(int i=0;i<28;i++)S[i]=0;for(int i=0;i<n;i+=9){const double x=R[i],y=R[i+1],z=R[i+2];if(jaw?!(y>6.05&&y<7.05&&z>.55&&mag(x)<.72):!(y>6.7&&mag(x)<.76&&!(y<7.4&&z>1.45)))continue;
 const double u[4]={P[i]-c[0],P[i+1]-c[1],P[i+2]-c[2],1},r[3]={x-O[0],y-O[1],z-O[2]};for(int a=0;a<4;a++){for(int b=0;b<4;b++)S[a*7+b]+=u[a]*u[b];for(int b=0;b<3;b++)S[a*7+4+b]+=u[a]*r[b];}}}
/* The triangles where hair may grow: near enough to a woman's hairline (Dl), or of head and neck. */
EXPORT("h_tris") int h_tris(CF R,CF Dl,CN idx,int n,int*out){int m=0;for(int i=0;i<n;i+=3)if(Dl?Dl[idx[i]]>-.12||Dl[idx[i+1]]>-.12||Dl[idx[i+2]]>-.12:R[idx[i]*3+1]>5.7&&mag(R[idx[i]*3])<.95)out[m++]=i;return m;}
/* shellOf: how near and how far the cloth of a hat lies in every direction. fit: room for 8 pieces of 64 triangles, 66 places of 3 each. */
EXPORT("h_shell") void h_shell(CF p,CN idx,int n,D c,float*near,float*far,double*fit){const int step=64;(void)fit;
 for(int t0=0;t0<n;t0+=step*8){share(imin(8,(n-t0+step-1)/step),1,^(int from,int to){for(int b=from;b<to;b++){int*O=(int*)fit+b*(step*66*3+4);int m0=0;for(int t=t0+b*step;t<imin(n,t0+(b+1)*step);t++){const float*A=p+idx[t*3]*3,*B=p+idx[t*3+1]*3,*C=p+idx[t*3+2]*3;const double ax=A[0]-c[0],ay=A[1]-c[1],az=A[2]-c[2],ux=(double)B[0]-A[0],uy=(double)B[1]-A[1],uz=(double)B[2]-A[2],vx=(double)C[0]-A[0],vy=(double)C[1]-A[1],vz=(double)C[2]-A[2];const int m=(int)lo2(10,ce(root(hi2(ux*ux+uy*uy+uz*uz,vx*vx+vy*vy+vz*vz))/.016));
   for(int i=0;i<=m;i++)for(int j=0;j<=m-i;j++){const double g=(double)i/m,h=(double)j/m,x=ax+ux*g+vx*h,y=ay+uy*g+vy*h,z=az+uz*g+vz*h,l=root(x*x+y*y+z*z);O[m0]=clothAt(x,y,z,l);*(double*)(O+m0+1)=l;m0+=3;}}O[m0]=-1;}});
  for(int b=0;b<8&&t0+b*step<n;b++)for(const int*O=(int*)fit+b*(step*66*3+4);*O>=0;O+=3){const double l=*(const double*)(O+1);if(l<near[*O])near[*O]=(float)l;if(l>far[*O])far[*O]=(float)l;}}}
/* tuck: every point that stands through the cloth goes back under it. */
EXPORT("h_tuck") void h_tuck(const Head*H,float*P0,int n){const float*near=(const float*)(int)H->near,*far=(const float*)(int)H->far;const double*c=H->c;share(n,1024,^(int from,int to){for(int i=from;i<to;i++){float*P=P0+i*4;if(underOf(H,P[0],P[1],P[2])<-.10)continue;
 const double x=P[0]-c[0],y=P[1]-c[1],z=P[2]-c[2],l=root(x*x+y*y+z*z);const int q=clothAt(x,y,z,l);if(far[q]<0)continue;const double t=near[q]-.022;if(l>t){const double k=t/l;P[0]=(float)(c[0]+x*k);P[1]=(float)(c[1]+y*k);P[2]=(float)(c[2]+z*k);}}});}
/* tintScalp: skin seen through hair takes some of its colour. */
EXPORT("h_scalp") void h_scalp(CF rest,float*c,int n,int region,D want,double k,double dark,int jaw){D f=FN(region);share(n,256,^(int from,int to){for(int i=from;i<to;i++){const float*r=rest+i*3;if(r[1]<(jaw?5.7:6.3))continue;const double a[3]={r[0],r[1],r[2]},b[3]={r[0],r[1]+.055,r[2]-.06};const double d=c01(ask2(f,a,0)*.6+.5*ask2(f,b,0))*k*dark;if(d>0)for(int q=0;q<3;q++)c[i*3+q]=(float)(c[i*3+q]*mix(1,want[q],d));}});}

// ---------------------------------------------------------------- men's comb (hair-men.js, combed)
/* What a comb says; hair-loops.js writes it in this order. */
typedef struct{double region,side,flow,len,high,fall,cut,standAt,lockAt,stand,size,rise,stiff,sag,sleek,jaw,sum,vary,lock,locks,life,springs,wave,greyer,frizz,ragged,width,curlLoose,noise,spread,clump,rootSpread,deep,wave2,waveSize,curl,curlSize,along,press,taper;}Comb;
/* 0. How much hair every triangle of the head bears, summed up. -> how many bear any */
EXPORT("h_area") int h_area(Comb*s,CF R,CF N,CF P,CN idx,CN tri,int nt,double*d,double*sums,int*from){D f=FN(s->region);share(nt,128,^(int a0,int a1){for(int t=a0;t<a1;t++){const float*a=R+idx[tri[t]]*3,*b=R+idx[tri[t]+1]*3,*c=R+idx[tri[t]+2]*3,*n=N+idx[tri[t]]*3;const double r[3]={((double)a[0]+b[0]+c[0])/3,((double)a[1]+b[1]+c[1])/3,((double)a[2]+b[2]+c[2])/3},m[3]={n[0],n[1],n[2]};d[t]=ask2(f,r,m);}});
 double sum=0;int k=0;for(int t=0;t<nt;t++){if(d[t]<=.02)continue;const float*a=P+idx[tri[t]]*3,*b=P+idx[tri[t]+1]*3,*c=P+idx[tri[t]+2]*3;const double ux=(double)b[0]-a[0],uy=(double)b[1]-a[1],uz=(double)b[2]-a[2],vx=(double)c[0]-a[0],vy=(double)c[1]-a[1],vz=(double)c[2]-a[2];sum+=hypot3(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)*.5*d[t];sums[k]=sum;from[k++]=tri[t];}s->sum=sum;return k;}
/* 1. Wisps, walked over the head and cut. -> how many are left */
static int walk(const Head*H,const Comb*s,Wisp*g,float*Q,float*Nn,int K){const double size=s->size,rise=s->rise;const int hat=H->hat!=0;D flow=FN(s->flow),high=FN(s->high),fall=FN(s->fall),cut=FN(s->cut);const double*p=g->root.a,*n=g->n.a,*rest=g->rest.a;g->s=0;
 g->side=s->side?ask1(FN(s->side),rest):0;g->den=ask2(FN(s->region),rest,n);const double L=hi2(.02,asko(FN(s->len),g)*mix(.45,1,c01(g->den*1.3))*size),st=L/(K-1);double x=p[0],y=p[1],z=p[2],frac=0;int stop=K-1;V3 f=askv(flow,rest,g,0),d=dirOf(H,f);double sd=s->standAt?askg(FN(s->standAt),rest,g):s->stand;const double up=hat?underOf(H,p[0],p[1],p[2]):-1;const int hidden=hat&&up>.0;const double thinly=s->jaw?1:mix(.35,1,smooth(.04,.42,g->den));
 if(hidden)sd=lo2(sd,.05);double q=d.a[0]*n[0]+d.a[1]*n[1]+d.a[2]*n[2],dx=mix(d.a[0]-n[0]*q,n[0],sd),dy=mix(d.a[1]-n[1]*q,n[1],sd),dz=mix(d.a[2]-n[2]*q,n[2],sd),l=some(hypot3(dx,dy,dz));dx/=l;dy/=l;dz/=l;x+=n[0]*.004;y+=n[1]*.004;z+=n[2]*.004;{const double k=hat?.09*smooth(.026,.070,up)*(1-c01(loose(H,rest[1],p[0],p[1],p[2])*2)):0;Q[0]=(float)(x-n[0]*k);Q[1]=(float)(y-n[1]*k);Q[2]=(float)(z-n[2]*k);}for(int k=0;k<3;k++)Nn[k]=(float)n[k];
 const double e=m_pow(s->stiff,lo2(1,st/.06));V4 F=at4(H,x,y,z);V3 m=restOf(H,x,y,z);double cap=hat?underOf(H,x,y,z):-1;/* what is known of a place serves again where the next step begins */
 for(int j=1;j<K;j++){const double t=(double)j/(K-1);g->s=(j-1)*st;const double D0=F.a[0],nx=F.a[1],ny=F.a[2],nz=F.a[3];f=askv(flow,m.a,g,t);d=dirOf(H,f);const double free=fall?askt(fall,m.a,g,t):0;q=(d.a[0]*nx+d.a[1]*ny+d.a[2]*nz)*(1-free);double wx=d.a[0]-nx*q,wy=d.a[1]-ny*q,wz=d.a[2]-nz*q;l=some(hypot3(wx,wy,wz));wx/=l;wy/=l;wz/=l;
  double hh=askg(high,m.a,g)*size*g->rank*thinly*smooth(-rise*.35,rise,g->s+st*.5);const double slack=cap>-.06?loose(H,m.a[1],x,y,z):0,airy=smooth(.5,1,slack);if(cap>-.06)hh=lo2(hh,mix(.10,.020,smooth(-.06,.0,cap)*(1-airy*.8)));
  q=clamp((hh-D0)/hi2(st,.045)*.55,-.75,.75)*(1-free);wx+=nx*q;wy+=ny*q;wz+=nz*q;if(s->sag!=0)wy-=s->sag*t*t;if(free!=0)wy-=free*.7;
  dx=dx*e+wx*(1-e);dy=dy*e+wy*(1-e);dz=dz*e+wz*(1-e);l=some(hypot3(dx,dy,dz));dx/=l;dy/=l;dz/=l;x+=dx*st;y+=dy*st;z+=dz*st;
  const V4 E=at4(H,x,y,z);const double low=.006+.012*g->rank;int moved=1;if(E.a[0]<low){const double k=low-E.a[0];x+=E.a[1]*k;y+=E.a[2]*k;z+=E.a[3]*k;}else if(cap>.0&&E.a[0]>.026+.07*airy){const double k=.026+.07*airy-E.a[0];x+=E.a[1]*k;y+=E.a[2]*k;z+=E.a[3]*k;}else moved=0;m=restOf(H,x,y,z);if(hat)cap=underOf(H,x,y,z);
  const double sunk=hat?.11*smooth(.026,.070,cap)*(1-c01(slack*2)):0;Q[j*3]=(float)(x-E.a[1]*sunk);Q[j*3+1]=(float)(y-E.a[2]*sunk);Q[j*3+2]=(float)(z-E.a[3]*sunk);Nn[j*3]=(float)E.a[1];Nn[j*3+1]=(float)E.a[2];Nn[j*3+2]=(float)E.a[3];
  if(cut){const double v=askg(cut,m.a,g);if(v<0){stop=j-1;double u=.1;if(j>1){const V3 b=restOf(H,Q[j*3-3],Q[j*3-2],Q[j*3-1]);u=askg(cut,b.a,g);}frac=u>0?u/(u-v):0;break;}}
  if(j<K-1)F=moved?at4(H,x,y,z):E;}
 const double T=stop==K-1&&!truth(frac)?K-1:stop+frac;if(T<.35)return 0;if(T<K-1){float a[K*3],b[K*3];for(int i=0;i<K*3;i++){a[i]=i<=stop*3+5?Q[i]:0;b[i]=i<=stop*3+5?Nn[i]:0;}for(int j=1;j<K;j++){const double v=(double)j/(K-1)*T;const int i=imin(K-2,(int)v);const double h=v-i;for(int k=0;k<3;k++){Q[j*3+k]=(float)(a[i*3+k]*(1-h)+a[i*3+3+k]*h);Nn[j*3+k]=(float)(b[i*3+k]*(1-h)+b[i*3+3+k]*h);}}}
 g->flat=hidden?.25:1;g->L=L*T/(K-1);g->shade=1+(g->b-.5)*.22*s->vary;g->lead=-1;g->tone=0;return 1;}
EXPORT("h_walk") int h_walk(const Head*H,const Comb*s,CF R,CF N,CF P,CN idx,const double*sums,CN from,int ns,int W,int K,int z,Wisp*G,float*Q,float*Nn,u8*keep){const double sum=s->sum,sleek=s->sleek*10;
 share(W,12,^(int a0,int a1){for(int w=a0;w<a1;w++){Rnd r=later(z,w*7);const double pick=(w+rnd(&r))/W*sum;int lo=0,hi=ns-1;while(lo<hi){const int q=(lo+hi)>>1;if(sums[q]<pick)lo=q+1;else hi=q;}const int i=from[lo];double u=rnd(&r),v=rnd(&r);if(u+v>1){u=1-u;v=1-v;}const int a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;const double k=1-u-v;Wisp*g=G+w;
#define THREE(A) v3(k*A[a]+u*A[b]+v*A[c],k*A[a+1]+u*A[b+1]+v*A[c+1],k*A[a+2]+u*A[b+2]+v*A[c+2])
  g->rest=THREE(R);g->root=THREE(P);g->n=v_unit(THREE(N));g->rank=w%10<sleek?mix(.84,1,rnd(&r)):mix(.12,.92,rnd(&r));g->a=rnd(&r);g->b=rnd(&r);g->c=rnd(&r);keep[w]=(u8)walk(H,s,g,Q+w*K*3,Nn+w*K*3,K);}});
 int n=0;for(int w=0;w<W;w++)if(keep[w]){if(n<w){G[n]=G[w];__builtin_memcpy(Q+n*K*3,Q+w*K*3,K*12);__builtin_memcpy(Nn+n*K*3,Nn+w*K*3,K*12);}n++;}return n;}
/* The places 0..n-1 in the order of v, equal ones as they were. b: room. */
static void order(const double*v,int*a,int*b,int n){for(int i=0;i<n;i++)a[i]=i;for(int w=1;w<n;w*=2){for(int i=0;i<n;i+=2*w){int p=i,q=imin(n,i+w),o=i;const int m=q,e=imin(n,i+2*w);while(p<m||q<e)b[o++]=q>=e||(p<m&&v[a[p]]<=v[a[q]])?a[p++]:a[q++];}for(int i=0;i<n;i++)a[i]=b[i];}}
/* 2. Larger locks, each a small round body. M: as large as Q; room: 6 numbers a wisp. */
EXPORT("h_gather") void h_gather(const Comb*s,Wisp*G,int n,float*Q,const float*Nn,int K,float*M,double*room){const double lock=s->lock,S=.30;D lockAt=FN(s->lockAt);const int every=(int)hi2(2,round5(n/s->locks));int*ord=(int*)(room+n),*tmp=ord+n,*lead=tmp+n;double*tone=(double*)(lead+n+(n&1));for(int i=0;i<n;i++)room[i]=G[i].c;order(room,ord,tmp,n);int nl=0;(void)tone;
 for(int i=0;i<n;i+=every){Wisp*g=G+ord[i];g->lead=ord[i];g->tone=1+(g->a-.5)*.20;lead[nl++]=ord[i];}const int NL=nl;int*cells=(int*)M;for(int i=0;i<nl;i++){const double*p=G[lead[i]].root.a;for(int k=0;k<3;k++)cells[i*3+k]=(int)fl(p[k]/S);}
 share(n,64,^(int from,int to){for(int i=from;i<to;i++){Wisp*g=G+i;if(g->lead>=0)continue;const double*p=g->root.a;int c[9];for(int k=0;k<3;k++)for(int e=0;e<3;e++)c[k*3+e]=(int)fl((p[k]+(e-1)*S)/S);double bd=1e9;int b=-1;for(int q=0;q<NL;q++){const int*h=cells+q*3;if((h[0]!=c[0]&&h[0]!=c[1]&&h[0]!=c[2])||(h[1]!=c[3]&&h[1]!=c[4]&&h[1]!=c[5])||(h[2]!=c[6]&&h[2]!=c[7]&&h[2]!=c[8]))continue;const Wisp*l=G+lead[q];if(l->side!=g->side)continue;const double e=sq(l->root.a[0]-p[0])+sq(l->root.a[1]-p[1])+sq(l->root.a[2]-p[2]);if(e<bd){bd=e;b=lead[q];}}
  g->lead=b<0?-1:b;if(b<0)continue;g->shade*=G[b].tone;const double k0=lock*(.55+.45*g->a)*(lockAt?ask1(lockAt,g->rest.a):1);float*q=Q+i*K*3;const float*o=Q+b*K*3;for(int j=1;j<K;j++){const double t=(double)j/(K-1),w=k0*smooth(.12,.95,t);for(int k=0;k<3;k++)q[j*3+k]=(float)mix(q[j*3+k],o[j*3+k],w);}}});
 const double life=s->life;if(!(life!=0))return;const double half=.5*root(hi2(.05,s->sum)/s->locks);D high=FN(s->high);const int jaw=s->jaw!=0;
 share(n,64,^(int from,int to){double sw[K],sp[K],in[K],off[K];for(int j=1;j<K;j++){const double t=(double)j/(K-1);sw[j]=m_pow(t,1.6);sp[j]=m_pow(smooth(.45,.95,t),1.5);in[j]=smooth(.05,.45,t);off[j]=1-.35*smooth(.7,1,t);}
  for(int i=from;i<to;i++){Wisp*g=G+i;if(g->lead<0)continue;const Wisp*l=G+g->lead;const float*L0=Q+g->lead*K*3,*No=Nn+i*K*3;float*m=M+i*K*3;const V3 e0=v3((double)L0[6]-L0[0],(double)L0[7]-L0[1],(double)L0[8]-L0[2]),S0=v_cross(l->n,e0);const double sl=some(hypot3(S0.a[0],S0.a[1],S0.a[2])),v=((g->root.a[0]-l->root.a[0])*S0.a[0]+(g->root.a[1]-l->root.a[1])*S0.a[1]+(g->root.a[2]-l->root.a[2])*S0.a[2])/sl/half,d=lo2(1.5,mag(v)),own=l->b,turn=rest1(l->a*7.31);const int fr=rest1(l->a*3.7+l->b*7.13)<s->springs?1:0;
   const double far=lo2(1,g->L/.5),vol=clamp(askg(high,g->rest.a,g)/.10,.2,1.3)*(lockAt?ask1(lockAt,g->rest.a):1)*(jaw?1:smooth(.05,.45,g->den)),k0=life*vol*far*g->flat;g->shade*=1+life*(.16*(own-.5)-.15*smooth(.45,1.25,d));
   for(int j=1;j<K;j++){const int o=j*3,b=imax(0,o-3),c=imin(K*3-3,o+3);const double ot=k0*(.075*own+.045*(1-.8*d*d))*in[j]*off[j]+(fr?k0*.15*(.4+.6*own)*sp[j]:0),sway=k0*(turn-.5)*(.16+.26*fr)*sw[j],x=No[o],y=No[o+1],z=No[o+2],tx=(double)L0[c]-L0[b],ty=(double)L0[c+1]-L0[b+1],tz=(double)L0[c+2]-L0[b+2],tl=some(hypot3(tx,ty,tz));
    m[o]=(float)(x*ot+(y*tz-z*ty)/tl*sway);m[o+1]=(float)(y*ot+(z*tx-x*tz)/tl*sway);m[o+2]=(float)(z*ot+(x*ty-y*tx)/tl*sway);}}});
 for(int i=0;i<n;i++)if(G[i].lead>=0){float*q=Q+i*K*3;const float*m=M+i*K*3;for(int k=3;k<K*3;k++)q[k]=(float)((double)q[k]+m[k]);}}
/* 2b. The short fine hairs before the hairline. room: a number a wisp and more. -> how many; at[1]: the state of chance afterwards */
typedef struct{V3 o,S0;double dev,L,far;int g,pad;}Edge;
EXPORT("h_edge") int h_edge(const Head*H,const Comb*s,const Wisp*G,int n,const float*Q,int K,int*at,int*some_,Edge*E,double*O){D region=FN(s->region);const double size=s->size;const int hat=H->hat!=0;int m=0;for(int i=0;i<n;i++)if(G[i].den<.80&&G[i].rest.a[2]>.10&&G[i].rest.a[1]>6.9)some_[m++]=i;const double every=hi2(1,(double)m/760);int c=0;for(double q=0;q<m;q+=every)some_[c++]=some_[(int)q];
 share(c,16,^(int from,int to){for(int e=from;e<to;e++){const Wisp*g=G+some_[e];const float*q=Q+some_[e]*K*3;const double*nn=g->n.a,*p=g->root.a;double tx=(double)q[3]-q[0],ty=(double)q[4]-q[1],tz=(double)q[5]-q[2],l=tx*nn[0]+ty*nn[1]+tz*nn[2];tx-=nn[0]*l;ty-=nn[1]*l;tz-=nn[2]*l;l=some(hypot3(tx,ty,tz));const V3 T=v3(tx/l,ty/l,tz/l),S=v_cross(g->n,T);double*o=O+e*7;
#define R0(tt,ss) ({const V3 u=restOf(H,p[0]+T.a[0]*(tt)+S.a[0]*(ss),p[1]+T.a[1]*(tt)+S.a[1]*(ss),p[2]+T.a[2]*(tt)+S.a[2]*(ss));ask2(region,u.a,nn);})
  const double ga=R0(.05,0)-R0(-.05,0),gb=R0(0,.05)-R0(0,-.05),gl=hypot2(ga,gb);o[6]=gl;if(gl<.04)continue;for(int k=0;k<3;k++){o[k]=-(T.a[k]*ga+S.a[k]*gb)/gl;o[3+k]=S.a[k];}}});
 Rnd r={at[0]};int ne=0;for(int e=0;e<c;e++){const double*o=O+e*7;if(o[6]<.04)continue;const Wisp*g=G+some_[e];const double*p=g->root.a;for(int k=0;k<8;k++){const double b=(-.05+.165*m_pow(rnd(&r),1.5))*size,sd=(rnd(&r)-.5)*.15*size;V3 w;for(int i=0;i<3;i++)w.a[i]=p[i]+o[i]*b+o[3+i]*sd;if(hat&&underOf(H,w.a[0],w.a[1],w.a[2])>-.02)continue;Edge*x=E+ne++;x->g=some_[e];x->o=w;x->S0=v3(o[3],o[4],o[5]);x->far=c01(b/(.105*size));x->pad=r.z;rnd(&r);rnd(&r);x->L=lo2(g->L,(.06+.17*rnd(&r))*size*(1-.45*x->far));}}at[1]=r.z;
 share(ne,64,^(int from,int to){for(int e=from;e<to;e++){Edge*x=E+e;const float*q=Q+x->g*K*3;Rnd c1={x->pad};const V4 e4=at4(H,x->o.a[0],x->o.a[1],x->o.a[2]);const double d=e4.a[0]-.002;for(int k=0;k<3;k++)x->o.a[k]=x->o.a[k]-e4.a[k+1]*d-q[k];x->dev=normal(&c1)*.38;}});return ne;}
static inline void note(float*I,double n,double w,double lock,double u,double L,double x,double grey,double pale){I[0]=(float)n;I[1]=(float)w;I[2]=(float)lock;I[3]=(float)u;I[4]=(float)L;I[5]=(float)x;I[6]=(float)grey;I[7]=(float)pale;I[8]=I[9]=I[10]=0;}
static inline double acrossOf(double x,double y,double z){return m_atan2(x<0?lo2(x,-.42):hi2(x,.42),z)*.95+y*.05;}
/* 3. The hairs of every wisp, and their ink. g, h, room: for tufts (quick.c). */
EXPORT("h_hairs") void h_hairs(const Comb*s,const Wisp*G,int n,const float*Q,const float*Nn,int K,int per,int z,double*Gs,double*Hs,float*R0,float*P,float*I){const float*T=(const float*)(int)s->noise;const int jaw=s->jaw!=0;
 share(n,24,^(int from,int to){for(int w=from;w<to;w++){const Wisp*g=G+w,*own=g->lead>=0?G+g->lead:g;const double place=acrossOf(g->rest.a[0],g->rest.a[1]-7.6,g->rest.a[2]-.5),*u=g->root.a,ph=s->wave!=0?n3(T,256,u[0]*1.7+9,u[1]*1.7,u[2]*1.7)*9.4+g->a*.7:0,pc=own->b*6.28+(g->a-.5)*s->curlLoose,small_=clamp(g->L/.55,.06,1),fine=mix(.40,1,c01(g->den*1.1)),rt=mix(jaw?0:.55,1,smooth(.15,.95,g->den)),greyer=(jaw?.16:smooth(7.9,7.3,g->rest.a[1])*.5)+s->greyer;
  double*o=Gs+w*11;o[0]=ph;o[1]=pc;o[2]=own->a<.5?1:-1;o[3]=small_;o[4]=rt;o[5]=g->flat;o[6]=g->L;o[7]=g->c;o[8]=g->b;o[9]=own->c;o[10]=0;Rnd r=later(z,w*per*17);
  for(int c=0;c<per;c++){double*h=Hs+(w*per+c)*8;h[0]=normal(&r)*.62;h[1]=normal(&r)*.62;h[2]=(rnd(&r)-.5)*2;h[3]=normal(&r)*s->frizz*small_;h[4]=normal(&r)*s->frizz*small_;h[5]=rnd(&r)*6.28;h[6]=1-s->ragged*m_pow(rnd(&r),1.6);if(rnd(&r)<.04)h[6]*=1.06;else h[6]*=1;h[7]=s->width*fine*(.7+.6*rnd(&r));
   const double a=normal(&r),b=normal(&r);note(I+(w*per+c)*11,a,b,(g->shade-1)*6,mix(.50,1,g->rank),g->L,place,greyer*2,0);}}});
 tufts(Q,Nn,Gs,Hs,n,per,K,&s->spread,P,R0);}
EXPORT("h_laid") void h_laid(const Comb*s,const Wisp*G,const float*Q,int K,int z,const Edge*E,int ne,float*P0,float*I){share(ne,64,^(int from,int to){for(int i=from;i<to;i++){const Edge*e=E+i;const Wisp*g=G+e->g;const float*q=Q+e->g*K*3;float*P=P0+i*K*4;Rnd r=later(z,i*7);const double wi=s->width*mix(.72,.26,e->far)*(.8+.4*rnd(&r)),bow=normal(&r)*.10;
 for(int j=0;j<K;j++){const double t=(double)j/(K-1),v=t*e->L/g->L*(K-1);const int k=imin(K-2,(int)v),a=k*3;const double f=v-k,dv=(e->dev*t+bow*t*t)*e->L,low=.35*t;for(int c=0;c<3;c++)P[j*4+c]=(float)(q[a+c]*(1-f)+q[a+3+c]*f+e->o.a[c]*(1-low)+e->S0.a[c]*dv);P[j*4+3]=(float)(wi*(1-.85*smooth(.25,1,t)));}
 const double a=normal(&r),b=normal(&r);note(I+i*11,a,b,(g->shade*1.05-1)*6,.9,e->L,acrossOf(g->rest.a[0],g->rest.a[1]-7.6,g->rest.a[2]-.5),.4,c01(.14+.60*e->far));}});}

// ---------------------------------------------------------------- women's hair (hair-women.js)
/* The head as a map (headOf): the middle and the three ways of its axes, how large, and three tables: how far the skin lies, the same with the ears smoothed in, the wobble of the comb. */
enum{AZ=96,EL=56,NW=192,NH=96};
typedef struct{double c[3],R[3],U[3],F[3],S,skin,over,wob,brow;}Skull;
typedef struct{double a,e;}Way2;
/* atan2(x, z) and asin(y), both at once: the second is the angle whose sine is y, so an arc tangent too. */
static inline Way2 wayOf(double x,double y,double z){y=clamp(y,-1,1);if(x==0||z==0)return(Way2){m_atan2(x,z),m_asin(y)};
#define SEL(a,b,m) wasm_v128_bitselect(a,b,m)
 const V X=wasm_f64x2_make(mag(x),mag(y)),Z=wasm_f64x2_make(mag(z),root((1-y)*(1+y))),far=wasm_f64x2_gt(X,VM(Z,VS(2.41421356237309504880))),mid=wasm_f64x2_gt(X,VM(Z,VS(.41421356237309504880))),
  t=wasm_f64x2_div(SEL(SEL(wasm_f64x2_neg(Z),VB(X,Z),far),X,mid),SEL(SEL(X,VA(X,Z),far),Z,mid)),h=SEL(SEL(VS(HALF_PI),VS(HALF_PI*.5),far),VS(0),mid),v=VM(t,t),w=VM(v,v),
  a=VM(v,VA(VS(3.33333333333329318027e-01),VM(w,VA(VS(1.42857142725034663711e-01),VM(w,VA(VS(9.09088713343650656196e-02),VM(w,VA(VS(6.66107313738753120669e-02),VM(w,VA(VS(4.97687799461593236017e-02),VM(w,VS(1.62858201153657823623e-02)))))))))))),
  b=VM(w,VA(VS(-1.99999999998764832476e-01),VM(w,VA(VS(-1.11111104054623557880e-01),VM(w,VA(VS(-7.69187620504482999495e-02),VM(w,VA(VS(-5.83357013379057348645e-02),VM(w,VS(-3.65315727442169155270e-02)))))))))),r=VA(h,VB(t,VM(t,VA(a,b))));
#undef SEL
 double p=wasm_f64x2_extract_lane(r,0),q=wasm_f64x2_extract_lane(r,1);if(z<0)p=PI-p;return(Way2){x<0?-p:p,y<0?-q:q};}
static inline double skinAt(const Skull*h,double map,Way2 w){const float*m=(const float*)(int)map;double u=w.a/(2*PI)*AZ;if(u<0)u+=AZ;const double v=clamp((w.e- -1.35)/(PI/2- -1.35)*EL,0,EL-.001);const int i=(int)fl(u),j=(int)fl(v),i0=i%AZ,i1=(i+1)%AZ;const double a=u-i,b=v-j;(void)h;return(m[j*AZ+i0]*(1-a)+m[j*AZ+i1]*a)*(1-b)+(m[j*AZ+AZ+i0]*(1-a)+m[j*AZ+AZ+i1]*a)*b;}
static inline double wobbleAt(const Skull*h,Way2 w){const float*t=(const float*)(int)h->wob;const double u=(w.a/PI+1)*.5*(NW-.001),v=(w.e/PI+.5)*(NH-.001);const int i=(int)u,j=(int)v,q=j*(NW+1)+i;const double a=u-i,b=v-j;return(t[q]*(1-a)+t[q+1]*a)*(1-b)+(t[q+NW+1]*(1-a)+t[q+NW+2]*a)*b;}
static inline V3 placeOf(const Skull*h,double x,double y,double z,double r){return v3(h->c[0]+(h->R[0]*x+h->U[0]*y+h->F[0]*z)*r,h->c[1]+(h->R[1]*x+h->U[1]*y+h->F[1]*z)*r,h->c[2]+(h->R[2]*x+h->U[2]*y+h->F[2]*z)*r);}
/* What hair can lie on (Solid in body.js): the distances, and the marks of what was read of them. */
typedef struct{double o[3],s,n[3],F,seen,last;}Solid;
static inline double line3(const float*f,int q,int A,int B,double u,double v,double w){const double p=f[q],r=f[q+A],g=f[q+B],h=f[q+A+B],l=p+(f[q+1]-p)*u,m=g+(f[q+B+1]-g)*u,n=l+(r+(f[q+A+1]-r)*u-l)*v;return n+(m+(h+(f[q+A+B+1]-h)*u-m)*v-n)*w;}
#define SEEN(S,i,j,k) if((S)->seen!=0)((u8*)(int)(S)->seen)[((i)>>2)+(((int)(S)->n[0]+3)>>2)*((j)+(int)(S)->n[1]*((k)>>2))]=1
static __attribute__((noinline)) double offAt(const Solid*S,double x,double y,double z){const double*o=S->o,s=S->s,X=S->n[0],Y=S->n[1],Z=S->n[2],ex=hi2(hi2(o[0]-x,x-o[0]-(X-1)*s),0),ey=hi2(hi2(o[1]-y,y-o[1]-(Y-1)*s),0),ez=hi2(hi2(o[2]-z,z-o[2]-(Z-1)*s),0),e=hi2(hi2(ex,ey),ez);
 if(e>0){if(S->seen!=0)((u8*)(int)S->seen)[(int)S->last]=1;const double q=offAt(S,clamp(x,o[0],o[0]+(X-1.01)*s),clamp(y,o[1],o[1]+(Y-1.01)*s),clamp(z,o[2],o[2]+(Z-1.01)*s));return ey>0&&ex==0&&ez==0?q:hi2(q,.02)+e*.8;}
 const double a=clamp((x-o[0])/s,0,X-1.001),b=clamp((y-o[1])/s,0,Y-1.001),c=clamp((z-o[2])/s,0,Z-1.001);const int i=(int)a,j=(int)b,k=(int)c;SEEN(S,i,j,k);return line3((const float*)(int)S->F,i+(int)X*(j+(int)Y*k),(int)X,(int)(X*Y),a-i,b-j,c-k);}
static double awayFrom(const Solid*S,double x,double y,double z){const double s=S->s,a=(x-S->o[0])/s,b=(y-S->o[1])/s,c=(z-S->o[2])/s;if(!(a>=0&&b>=0&&c>=0&&a<=S->n[0]-1.001&&b<=S->n[1]-1.001&&c<=S->n[2]-1.001))return offAt(S,x,y,z);const int i=(int)a,j=(int)b,k=(int)c,X=(int)S->n[0],XY=X*(int)S->n[1];SEEN(S,i,j,k);return line3((const float*)(int)S->F,i+X*j+XY*k,X,XY,a-i,b-j,c-k);}
static V3 outOf(const Solid*S,double x,double y,double z){const double e=S->s*.75,a=awayFrom(S,x+e,y,z)-awayFrom(S,x-e,y,z),b=awayFrom(S,x,y+e,z)-awayFrom(S,x,y-e,z),c=awayFrom(S,x,y,z+e)-awayFrom(S,x,y,z-e),l=some(root(a*a+b*b+c*c));return v3(a/l,b/l,c/l);}
/* What a comb says, in the order in which hair-loops.js writes it: first functions, then numbers. */
typedef struct{double field,height,len,release,stop,fall,shift,setup,layer,skip,floor,side,zone,set,waveAt;double K,ears,face,hat,amp,rise,stiff,gap,pile,tips,tipR,tipTurn,tipOut,endR,endTurn,endOut,endSlant;
 double clump,clumps,big,life,knotted,springs,pale,width,frizz,taper,ragged,wave,waveSize,waveMix,curl,curlSize,curlMix,pinch,skinTone,solid,bare,skull;}Comb2;
/* The hairs of a head: where one may stand and how likely (rootsOf). */
typedef struct{const double*sums;CN from,idx;CF R,P,line;double sum;int n;}Roots;
EXPORT("w_area") int w_area(int weight,CF R,CF P,CF Dl,CN idx,int n,double*sums,int*from){D f=FN(weight);double sum=0;int k=0;for(int i=0;i<n;i+=3){const int A=idx[i],B=idx[i+1],C=idx[i+2];if(!(Dl[A]>-.12||Dl[B]>-.12||Dl[C]>-.12))continue;const double d=((double)Dl[A]+Dl[B]+Dl[C])/3;if(d<-8)continue;const float*a=R+A*3,*b=R+B*3,*c=R+C*3;const double r[3]={((double)a[0]+b[0]+c[0])/3,((double)a[1]+b[1]+c[1])/3,((double)a[2]+b[2]+c[2])/3},w=((double(*)(D,D,double))small[(int)f[0]])(f,r,d);if(w<=0)continue;
  a=P+A*3;b=P+B*3;c=P+C*3;const double ux=(double)b[0]-a[0],uy=(double)b[1]-a[1],uz=(double)b[2]-a[2],vx=(double)c[0]-a[0],vy=(double)c[1]-a[1],vz=(double)c[2]-a[2];sum+=w*hypot3(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);sums[k]=sum;from[k++]=i;}return k;}
static void rootOf(const Roots*s,const Skull*h,Rnd*r,Hair*q){for(int i=0;i<(int)(sizeof(Hair)/8);i++)((double*)q)[i]=__builtin_nan("");const double pick=rnd(r)*s->sum;int lo=0,hi=s->n-1;while(lo<hi){const int m=(lo+hi)>>1;if(s->sums[m]<pick)lo=m+1;else hi=m;}const int i=s->from[lo],a=s->idx[i]*3,b=s->idx[i+1]*3,c=s->idx[i+2]*3;double u=rnd(r),v=rnd(r);if(u+v>1){u=1-u;v=1-v;}const double w=1-u-v;
#undef THREE
#define THREE(A) v3(A[a]*w+A[b]*u+A[c]*v,A[a+1]*w+A[b+1]*u+A[c+1]*v,A[a+2]*w+A[b+2]*u+A[c+2]*v)
 const float*P=s->P,*R=s->R,*D_=s->line;q->at=THREE(P);q->rest=THREE(R);
#undef THREE
 q->edge=D_[a/3]*w+D_[b/3]*u+D_[c/3]*v;const double x=q->at.a[0]-h->c[0],y=q->at.a[1]-h->c[1],z=q->at.a[2]-h->c[2],p=x*h->R[0]+y*h->R[1]+z*h->R[2],e=x*h->U[0]+y*h->U[1]+z*h->U[2],g=x*h->F[0]+y*h->F[1]+z*h->F[2],L=root(p*p+e*e+g*g);q->x=p/L;q->y=e/L;q->z=g/L;q->r0=L;}
/* march: one hair from its root over the head, and down from there. out: K x xyz. -> how long it is */
static double march(const Comb2*o,Hair*q,float*out){const Skull*H=(const Skull*)(int)o->skull;const Solid*B=(const Solid*)(int)o->solid;const int K=(int)o->K,cov=o->hat!=0,ears=o->ears!=0,face=o->face!=0;const double S=H->S,L=askq(FN(o->len),q),st=L/(K-1),map=ears?H->over:H->skin,amp=o->amp,rise=o->rise*S,*c=H->c,*X=H->R,*Y=H->U,*Z=H->F;D field=FN(o->field),height=FN(o->height);
 double x=q->x,y=q->y,z=q->z,r=q->r0,s=0,dx=0,dy=0,dz=0,px=q->at.a[0],py=q->at.a[1],pz=q->at.a[2],V[3]={0,0,0},ce[10];int free=0,done=0,rolls=0;Way2 way=wayOf(x,y,z);q->cut=q->bad=0;out[0]=(float)px;out[1]=(float)py;out[2]=(float)pz;float*w=out+3;
#define PUT {w[0]=(float)px;w[1]=(float)py;w[2]=(float)pz;}
 for(int k=1;k<K;k++,w+=3){s+=st;const float*was=w-6;
  if(!done&&!free){if(o->release!=0&&truth(askh(FN(o->release),x,y,z,q,s))){free=1;if(k>1){dx=px-was[0];dy=py-was[1];dz=pz-was[2];const double l=some(hypot3(dx,dy,dz));dx/=l;dy/=l;dz/=l;}else dy=-1;{/* keep the way it was combed, but not away from the head */const double hx=px-c[0],hz=pz-c[2],h1=some(hypot2(hx,hz)),o1=(dx*hx+dz*hz)/h1-.10;if(o1>0){dx-=hx/h1*o1;dz-=hz/h1*o1;const double l=some(hypot3(dx,dy,dz));dx/=l;dy/=l;dz/=l;}}q->d0=awayFrom(B,px,py,pz);q->s0=s;}
   else if(o->stop!=0&&truth(askh(FN(o->stop),x,y,z,q,s)))done=1;}
  if(q->roll==q->roll&&!free&&!done&&s>q->roll){/* rolled ends */if(!rolls){rolls=1;const double vx=px-was[0],vy=py-was[1],vz=pz-was[2],l=some(hypot3(vx,vy,vz));const V3 n=v_unit(v3(px-c[0],py-c[1],pz-c[2]));ce[0]=px;ce[1]=py;ce[2]=pz;ce[3]=vx/l;ce[4]=vy/l;ce[5]=vz/l;ce[6]=n.a[0];ce[7]=n.a[1];ce[8]=n.a[2];ce[9]=s-st;}
   const double*e=ce,R0=o->endR*S*(.8+.4*q->r)*(1-.25*(q->u<.5?1:0)),a=(s-e[9])/R0;if(a>o->endTurn)done=1;else{const double g=o->endOut!=0?1:-1,k1=R0*m_sin(a),k2=g*R0*(1-m_cos(a)),k3=(truth(q->side)?q->side:1)*o->endSlant*a*S*.3;px=e[0]+e[3]*k1+e[6]*k2;py=e[1]+e[4]*k1+e[7]*k2;pz=e[2]+e[5]*k1+e[8]*k2;const double hx=e[4]*e[8]-e[5]*e[7],hy=e[5]*e[6]-e[3]*e[8],hz=e[3]*e[7]-e[4]*e[6];px+=hx*k3;py+=hy*k3;pz+=hz*k3;if(cov&&covered(px,py,pz)>0){done=1;q->cut=1;}}PUT continue;}
  if(done){PUT continue;}
  if(!free){V[0]=V[1]=V[2]=0;((void(*)(D,double,double,double,Hair*,double*,double))small[(int)field[0]])(field,x,y,z,q,V,s);double vx=V[0],vy=V[1],vz=V[2];const double d=vx*x+vy*y+vz*z;vx-=x*d;vy-=y*d;vz-=z*d;double l=some(hypot3(vx,vy,vz));vx/=l;vy/=l;vz/=l;
   if(truth(amp)){const double a=wobbleAt(H,way)*amp,ca=m_cos(a),sa=m_sin(a),ux=y*vz-z*vy,uy=z*vx-x*vz,uz=x*vy-y*vx;vx=vx*ca+ux*sa;vy=vy*ca+uy*sa;vz=vz*ca+uz*sa;}
   if(!face&&vy<0&&z>.70&&x*vx>-.25&&mag(vx)>.30&&mag(x)<.60){const double t=smooth(H->brow+.18,H->brow+.04,y);if(t>0){vy*=1-t;const double e=vx*x+vy*y+vz*z;vx-=x*e;vy-=y*e;vz-=z*e;l=some(hypot3(vx,vy,vz));vx/=l;vy/=l;vz/=l;}}
   if(!face&&z>.79&&y<H->brow&&mag(x)<.55)q->bad=1;
   const double k1=st/r,nx=x+vx*k1,ny=y+vy*k1,nz=z+vz*k1;l=hypot3(nx,ny,nz);x=nx/l;y=ny/l;z=nz/l;way=wayOf(x,y,z);
   double h=askh(height,x,y,z,q,s)*S*(.12+.88*q->u)*(1-m_exp(-s/rise))+.006,sx=0;
   if(o->shift!=0){D f=FN(o->shift);V[0]=V[1]=0;((void(*)(D,double,double,double,Hair*,double,double*))small[(int)f[0]])(f,x,y,z,q,s,V);h+=V[1]*S;sx=V[0]*S;}
   const double R1=skinAt(H,map,way),t=smooth(0,.10*S,s);r=mix(q->r0+.004,R1,t)+h;
   double ax=x*r,ay=y*r,az=z*r;if(truth(sx)){ax+=(y*vz-z*vy)*sx;ay+=(z*vx-x*vz)*sx;az+=(x*vy-y*vx)*sx;}
   px=c[0]+X[0]*ax+Y[0]*ay+Z[0]*az;py=c[1]+X[1]*ax+Y[1]*ay+Z[1]*az;pz=c[2]+X[2]*ax+Y[2]*ay+Z[2]*az;
   if(cov){double g=covered(px,py,pz);const double b=R1+.02;if(g<.03&&r>b){const V3 p=placeOf(H,x,y,z,b);const double g2=covered(p.a[0],p.a[1],p.a[2]);if(g2>.0){/* pressed flat by the cap */px=p.a[0];py=p.a[1];pz=p.a[2];g=g2;r=b;}}if(g>.16){done=1;q->cut=1;}}
  }else{double aside=0,sd=1;if(!face){/* nor hanging before the chin and throat */const double ux=px-c[0],uy=py-c[1],uz=pz-c[2],lx=(ux*X[0]+uy*X[1]+uz*X[2])/S,lz=(ux*Z[0]+uy*Z[1]+uz*Z[2])/S,ly=(ux*Y[0]+uy*Y[1]+uz*Y[2])/S;if(mag(lx)<.36&&lz>.30&&ly>-2)q->bad=1;sd=lx>0?1:-1;aside=smooth(.74,.44,mag(lx))*smooth(-.05,.32,lz)*smooth(-.10,-.45,ly)*1.7;}
   V[0]=0;V[1]=-1;V[2]=0;double sf=mix(.90,o->stiff,smooth(0,.6*S,s-q->s0));if(o->tips!=0){const double rx=px-c[0],ry=py-c[1],rz=pz-c[2],ly=rx*Y[0]+ry*Y[1]+rz*Y[2];if(q->e0!=q->e0&&ly<(o->floor!=0?askq(FN(o->floor),q):-1)*S)q->e0=s;}
   if(q->e0==q->e0){/* the ends */const double a=(s-q->e0)/(o->tipR*S*(.75+.5*q->r));if(a>o->tipTurn){done=1;PUT continue;}const double ix=c[0]-Z[0]*.25*S-px,iz=c[2]-Z[2]*.25*S-pz,l=some(hypot2(ix,iz))*(o->tipOut!=0?-1:1);V[0]=ix/l*m_sin(a);V[1]=-m_cos(a);V[2]=iz/l*m_sin(a);sf=.15;}
   else if(o->fall!=0){D f=FN(o->fall);const double p[3]={px,py,pz};((void(*)(D,D,Hair*,double,double*))small[(int)f[0]])(f,p,q,s,V);}
   if(aside>0)for(int k=0;k<3;k++)V[k]+=(X[k]*sd-Z[k]*.7)*aside;dx=dx*sf+V[0]*(1-sf);dy=dy*sf+V[1]*(1-sf);dz=dz*sf+V[2]*(1-sf);double l=some(hypot3(dx,dy,dz));dx/=l;dy/=l;dz/=l;
   const double ox=px,oy=py,oz=pz;px+=dx*st;py+=dy*st;pz+=dz*st;const double n1=o->gap+o->pile*S*q->u,need=mix(lo2(n1,hi2(.012,q->d0)),n1,smooth(.1*S,1.1*S,s-q->s0));double g=0;V3 n;int on=0;
   if(ears){/* beside the head the hair bridges the ear softly */const double ux=px-c[0],uy=py-c[1],uz=pz-c[2],ur=hypot3(ux,uy,uz),ly=(ux*Y[0]+uy*Y[1]+uz*Y[2])/ur;if(ly>-.60){const double lx=(ux*X[0]+uy*X[1]+uz*X[2])/ur,lz=(ux*Z[0]+uy*Z[1]+uz*Z[2])/ur;g=ur-skinAt(H,H->over,wayOf(lx,ly,lz));n=v3(ux/ur,uy/ur,uz/ur);on=1;}}
   if(!on){g=awayFrom(B,px,py,pz);if(g<-.18*S)/* deep inside a garment: its cloth faces the wrong way, trust the figure */g=awayFrom((const Solid*)(int)o->bare,px,py,pz);}
   if(g<need){/* resting on something: slide along it the way the hair wants to go */if(q->e0==q->e0&&!on){done=1;px=ox;py=oy;pz=oz;PUT continue;}if(!on)n=outOf(B,px,py,pz);const double k1=V[0]*n.a[0]+V[1]*n.a[1]+V[2]*n.a[2],k2=dx*n.a[0]+dy*n.a[1]+dz*n.a[2];double tx=V[0]-n.a[0]*k1,ty=V[1]-n.a[1]*k1,tz=V[2]-n.a[2]*k1;tx=tx*.6+(dx-n.a[0]*k2);ty=ty*.6+(dy-n.a[1]*k2);tz=tz*.6+(dz-n.a[2]*k2);l=hypot3(tx,ty,tz);
    if(l>.05){dx=tx/l;dy=ty/l;dz=tz/l;px=ox+dx*st;py=oy+dy*st;pz=oz+dz*st;if(!on)g=awayFrom(B,px,py,pz);}if(g<need){px+=n.a[0]*(need-g);py+=n.a[1]*(need-g);pz+=n.a[2]*(need-g);}}
   if(cov&&covered(px,py,pz)>.02){done=1;q->cut=1;}}
  PUT}
 if(free){/* hanging hair bends softly over neck and shoulder: take the corners out */const int k0=imax(1,(int)fl(q->s0/st)-1),k9=q->e0!=q->e0?K-1:imin(K-1,(int)fl(q->e0/st));for(int n=0;n<3;n++){double a=out[k0*3-3],b=out[k0*3-2],c1=out[k0*3-1];for(int i=k0*3;i<k9*3;i+=3){const double x0=out[i],y0=out[i+1],z0=out[i+2];out[i]=(float)(.5*x0+.25*(a+out[i+3]));out[i+1]=(float)(.5*y0+.25*(b+out[i+4]));out[i+2]=(float)(.5*z0+.25*(c1+out[i+5]));a=x0;b=y0;c1=z0;}}}
#undef PUT
 return L;}
/* A lock that others lean to: its first hair, and its way at L + nr K x 3. */
typedef struct{Hair q;double tone,a;int big,pad;}Lead;
/* The boxes of space with the leaders that can be the nearest to a hair there. */
enum{BOX=20,LISTS=65536};
typedef struct{int at[BOX*BOX*BOX*2],n;int list[LISTS];}Boxes;
static int nearest(Boxes*b,const Lead*L,int nl,const Hair*q){const double E=.12;const int sided=q->side==q->side,i=(int)fl(q->x/E),j=(int)fl(q->y/E),k=(int)fl(q->z/E);const double cls=sided?q->side:q->x>=0?1:-1;
#define OWN(l) (sided?(l)->q.side==cls:((l)->q.x>=0?1:-1)==cls)
#define MAY(l) (sided?(l)->q.side==q->side:(l)->q.x*q->x>-.002)
 const int*list=0;int m=nl;if((cls==1||cls==-1)&&i>=-BOX/2&&i<BOX/2&&j>=-BOX/2&&j<BOX/2&&k>=-BOX/2&&k<BOX/2){int*e=b->at+(((i+BOX/2)*BOX+j+BOX/2)*BOX+k+BOX/2)*2+(cls>0);
  if(!*e&&b->n+nl+1<LISTS){const double x=(i+.5)*E,y=(j+.5)*E,z=(k+.5)*E;double d[nl],near=1e18;for(int a=0;a<nl;a++){const Lead*l=L+a;d[a]=sq(l->q.x-x)+sq(l->q.y-y)+sq(l->q.z-z);if(d[a]<near&&OWN(l))near=d[a];}const double most=near>1e17?1e18:sq(root(near)+E*1.76);int*t=b->list+b->n+1,n=0;for(int a=0;a<nl;a++)if(d[a]<=most&&(!sided||OWN(L+a)))t[n++]=a;b->list[b->n]=n;*e=b->n+1;b->n+=n+1;}
  if(*e){m=b->list[*e-1];list=b->list+*e;}}
 double bd=1e9;int best=-1;for(int a=0;a<m;a++){const int c=list?list[a]:a;const Lead*l=L+c;const double dx=l->q.x-q->x,dy=l->q.y-q->y,dz=l->q.z-q->z,e=dx*dx+dy*dy+dz*dz;if(e<bd&&MAY(l)){bd=e;best=c;}}return best;}
#undef OWN
#undef MAY
/* Half of the roots near a parting move up to it. */
static void atParting(const Comb2*o,const Skull*h,Hair*q,Rnd*r){const double e=asktwo(FN(o->side),q->x,q->z);if(mag(e)>.20||rnd(r)>.62*smooth(.05,.40,q->edge)/* not at the hairline */)return;const double want=(e<0?-1:1)*(.002+.075*b_pow(rnd(r),1.5)),dx=want-e,x=q->x+dx,y2=1-x*x-q->z*q->z;if(y2<.05)return;const double y=root(y2)*(q->y<0?-1:1),r0=skinAt(h,h->skin,wayOf(x,y,q->z));q->x=x;q->y=y;q->r0=r0;q->at=placeOf(h,x,y,q->z,r0);q->rest.a[0]+=dx;q->line=1;}
/* locks: hair-women.js, combed: the walked hairs (K points of xyz each) cut to length, drawn to their leaders, laid in locks, waves and curls. who: the leader or -1. s: 13 numbers a hair, o: what they have in common. */
static void locks(const Comb2*way,CF T,CF Ls,const int*restrict who,const double*restrict S,Hair*Q,int n,int K,const double*restrict o,float*restrict P){D set=way->set!=0?FN(way->set):0,waveAt=way->waveAt!=0?FN(way->waveAt):0;const Skull*H=(const Skull*)(int)way->skull;share(n,96,^(int from,int to){
 const double cl=o[0],pinch=o[1],wv=o[3],ws=o[4],cu=o[5],cs=o[6],cm=o[7],taper=o[9],c0=o[10],c1=o[11],c2=o[12];const int knot=o[2]!=0,frizz=o[8]!=0;
 for(int i=from;i<to;i++){const float*tmp=T+i*K*3,*L=who[i]<0?0:Ls+who[i]*K*3;const double*s=S+i*13;const double trim=s[0],rise=s[2],swing=s[3],spring=s[4],own=s[5],fa=s[6],fb=s[7],w=s[8],Lq=s[9],La=s[10],wm=s[11];const int cut=(int)s[1]&1,hangs=(int)s[1]&2,line=(int)s[1]&4;float*p=P+i*K*4;
  for(int k=0;k<K;k++,p+=4){const double t=(double)k/(K-1),kk=t*trim*(K-1);const int a=imin(K-2,(int)kk);const double f=kk-a;const float*q=tmp+a*3;double x=q[0]+((double)q[3]-q[0])*f,y=q[1]+((double)q[4]-q[1])*f,z=q[2]+((double)q[5]-q[2])*f;
   if(L){const double c=(cl*smooth(.02,.6,t)+(1-cl)*pinch*smooth(.45,1,t))*(cut?0:1);if(c!=0){const float*l=L+a*3;x+=(l[0]+((double)l[3]-l[0])*f-x)*c;y+=(l[1]+((double)l[4]-l[1])*f-y)*c;z+=(l[2]+((double)l[5]-l[2])*f-z)*c;}}
   const double tx=(double)q[3]-q[0],ty=(double)q[4]-q[1],tz=(double)q[5]-q[2];
   if(rise!=0&&a){const double ox=x-c0,oy=(y-c1)*(hangs?.3:1),oz=z-c2,ol=some(hypot3(ox,oy,oz)),tl=hypot3(tx,ty,tz);if(tl>1e-5){const double e=knot?m_pow(m_sin(3.141592653589793*lo2(1,t)),.8):smooth(.04,.40,t),up=(rise*e+spring*m_pow(smooth(.55,1,t),1.5))/ol,sw=swing*(knot?e*.6:m_pow(t,1.5)*(spring!=0?2.2:1))/tl/ol;x+=ox*up+(ty*oz-tz*oy)*sw;y+=oy*up+(tz*ox-tx*oz)*sw;z+=oz*up+(tx*oy-ty*ox)*sw;}}
   if((wv!=0||cu!=0||set)&&a){const double l=hypot3(tx,ty,tz);if(l>1e-5){const double ox=x-c0,oy=(y-c1)*.25,oz=z-c2,ol=some(hypot3(ox,oy,oz));double ax=(ty*oz-tz*oy)/l/ol,ay=(tz*ox-tx*oz)/l/ol,az=(tx*oy-ty*ox)/l/ol;const double al=some(hypot3(ax,ay,az));ax/=al;ay/=al;az/=al;const double bx=(ay*tz-az*ty)/l,by=(az*tx-ax*tz)/l,bz=(ax*ty-ay*tx)/l,arc=t*trim*Lq;
     if(set){const double z_=H->S,ux=(x-c0)/z_,uy=(y-c1)/z_,uz=(z-c2)/z_;double V[3]={0,0,0};((void(*)(D,double,double,double,double,double*))small[(int)set[0]])(set,ux*H->R[0]+uy*H->R[1]+uz*H->R[2],ux*H->U[0]+uy*H->U[1]+uz*H->U[2],ux*H->F[0]+uy*H->F[1]+uz*H->F[2],arc,V);const double p1=V[0]*z_,p2=V[1]*z_,no=some(hypot3(ox,z-c2,y-c1));x+=ax*p1+ox/no*p2;y+=ay*p1+(y-c1)/no*p2;z+=az*p1+oz/no*p2;}
     if(wv!=0){const double u=(waveAt?((double(*)(D,double,double,double,double,Hair*))small[(int)waveAt[0]])(waveAt,x,y,z,arc,Q+i):arc/ws+wm)*6.2832,g=wv*smooth(.05,.35,arc),p1=m_sin(u)*g,p2=m_cos(u)*g*.35;x+=ax*p1+bx*p2;y+=ay*p1+by*p2;z+=az*p1+bz*p2;}
     if(cu!=0){const double u=arc/cs*6.2832*(L&&La>3.14?1:-1)+(L?La:0)+own*cm,g=cu*smooth(.08,.4,arc),p1=m_cos(u)*g,p2=m_sin(u)*g;x+=ax*p1+bx*p2;y+=ay*p1+by*p2;z+=az*p1+bz*p2;}}}
   if(frizz){const double e=t*(.35+.65*t);x+=(fa*.05+m_sin(t*8+own)*.010*fb)*e;y+=(fb*.05+m_cos(t*7+own)*.010*fa)*e;z+=(fa*.03-fb*.03)*e;}
   p[0]=(float)x;p[1]=(float)y;p[2]=(float)z;p[3]=(float)(w*(k==0?(line?.8:.35):k==1?(line?1:.75):1)*(1-taper*smooth(.6,1,t)));}}});}
/* combed: the leaders, then the hairs one after the other (chance goes on from hair to hair, and one that would hang across the face takes no more of it), then all of them laid in locks (locks).
   at: chance before and after, and how many leaders there were; T, who, S, Q: room for n hairs (Q only where the wave asks for them); falls: where each begins to hang, or none. -> how many hairs */
EXPORT("w_comb") int w_comb(const Comb2*o,const double*sums,CN from,int ns,CN idx,CF R0,CF P0,CF D0,int n,int*at,Lead*L,float*Lt,float*Few,float*T,int*who,double*S,Hair*Q,float*falls,Boxes*box,float*P,float*I){const Skull*h=(const Skull*)(int)o->skull;const Roots roots={sums,from,idx,R0,P0,D0,sums[ns-1],ns};const int K=(int)o->K,W=K*3,pale=o->pale!=0,hat=o->hat!=0,knotted=o->knotted!=0;Rnd r={at[0]};int nl=0;const double size=h->S;
 if(o->clump>0)for(int i=0;i<o->clumps;i++){Lead*l=L+nl;Hair*q=&l->q;rootOf(&roots,h,&r,q);q->u=.55+.45*rnd(&r);q->r=rnd(&r);if(o->setup!=0){D f=FN(o->setup);((void(*)(D,Hair*,Rnd*))small[(int)f[0]])(f,q,&r);}march(o,q,Lt+nl*W);if(truth(q->bad))continue;l->tone=normal(&r)*.6;l->a=rnd(&r)*6.28;l->big=-1;nl++;}
 /* Locks of a second size. */if(truth(o->big)&&nl>24){const int few=(int)round5(nl/7.);__builtin_memcpy(Few,Lt,few*W*4);for(int i=0;i<nl;i++){Lead*l=L+i;double bd=.12;int b=-1;for(int f=0;f<few;f++){const Lead*g=L+f;if(f==i||(l->q.side==l->q.side?g->q.side!=l->q.side:g->q.x*l->q.x<0))continue;const double e=sq(g->q.x-l->q.x)+sq(g->q.y-l->q.y)+sq(g->q.z-l->q.z);if(e<bd){bd=e;b=f;}}if(b<0)continue;l->big=b;l->tone=l->tone*.7+L[b].tone*.6;float*t=Lt+i*W;const float*u=Few+b*W;for(int k=1;k<K;k++){const double c=o->big*smooth(.15,1,(double)k/(K-1));for(int d=0;d<3;d++)t[k*3+d]=(float)(t[k*3+d]+((double)u[k*3+d]-t[k*3+d])*c);}}}
 const double life=pale||!nl||o->clump<=0?0:o->life*size*(hat?.45:1),half=.5*root(7.5/hi2(8,nl/7.)),springs=o->springs,frizz=o->frizz;for(int i=0;i<BOX*BOX*BOX*2;i++)box->at[i]=0;box->n=0;int m=0;Hair one;
 for(int i=0;i<n;i++){Hair*q=Q?Q+m:&one;rootOf(&roots,h,&r,q);if(hat){const double*p=q->at.a;if(covered(p[0]+(p[0]-h->c[0])*.03,p[1]+(p[1]-h->c[1])*.03,p[2]+(p[2]-h->c[2])*.03)>.16)continue;}if(o->side!=0&&!pale&&asktwo(FN(o->zone),q->y,q->z)>.5)atParting(o,h,q,&r);q->u=o->layer!=0?askq(FN(o->layer),q):root(rnd(&r));q->r=rnd(&r);if(o->setup!=0){D f=FN(o->setup);((void(*)(D,Hair*,Rnd*))small[(int)f[0]])(f,q,&r);}if(o->skip!=0&&truth(askq(FN(o->skip),q)))continue;
  float*t=T+m*W;const double Lq=march(o,q,t);if(truth(q->bad))continue;/* no stray hair across the face */const int b=nl?nearest(box,L,nl,q):-1;const Lead*l=b<0?0:L+b;
  const double own=rnd(&r)*6.28,fa=normal(&r)*frizz,fb=normal(&r)*frizz,soft=pale?1:mix(.42,1,smooth(-.01,.10,q->edge))*(o->side!=0&&truth(q->side)?mix(.8,1,smooth(0,.05,mag(asktwo(FN(o->side),q->x,q->z)))):1),w=o->width*(.72+.56*rnd(&r))*soft;
  double trim=1-o->ragged*rnd(&r);if(o->floor!=0&&o->tips==0){const double f=askq(FN(o->floor),q)*size,*U=h->U,*c=h->c;for(int k=1;k<K;k++){const float*g=t+k*3;const double y1=(g[0]-c[0])*U[0]+(g[1]-c[1])*U[1]+(g[2]-c[2])*U[2];if(y1<f){const double y0=(g[-3]-c[0])*U[0]+(g[-2]-c[1])*U[1]+(g[-1]-c[2])*U[2];trim=lo2(trim,(k-1+c01((y0-f)/some(y0-y1)))/(K-1));break;}}}
  const Lead*B=life!=0&&l?l->big>=0?L+l->big:l:0;const int cut=truth(q->cut);const double lev=B?B->a/6.2832:0,gap=B?lo2(1.5,hypot3(B->q.x-q->x,B->q.y-q->y,B->q.z-q->z)/half):0,rise=B&&!cut?life*c01(Lq/size/.6)*(knotted?.6:1)*(.085*lev+.05*(1-.8*gap*gap)):0,swing=B&&!cut?life*c01(Lq/size/.6)*(rest1(lev*7.31)-.5)*.17:0,spring=B&&rest1(lev*13.7)<springs?life*.16:0;
  double*e=S+m*13;who[m]=b;e[0]=trim;e[1]=(cut?1:0)|(truth(q->s0)?2:0)|(truth(q->line)?4:0);e[2]=rise;e[3]=swing;e[4]=spring;e[5]=own;e[6]=fa;e[7]=fb;e[8]=w;e[9]=Lq;e[10]=l?l->a:0;e[11]=l?l->a*.16*o->waveMix:0;
  const double n1=normal(&r),n2=normal(&r);note(I+m*11,n1,n2,l?l->tone+(B?life*(.9*(lev-.5)-.9*smooth(.45,1.2,gap)):0):0,pale?.95:q->u+.4*(1-soft),Lq*trim,acrossOf(q->x,q->y,q->z),smooth(.35,.6,mag(q->x))*smooth(0,.3,q->z),o->skinTone!=0?.06+.34*smooth(.02,-.08,q->edge):0);
  if(falls)falls[m]=(float)(q->s0!=q->s0?-1:q->s0/Lq/trim*(K-1));m++;}
 at[1]=r.z;at[2]=nl;const double q[13]={o->clump,o->pinch,knotted,o->wave,o->waveSize,o->curl,o->curlSize,o->curlMix,frizz!=0,o->taper,h->c[0],h->c[1],h->c[2]};if(m)locks(o,T,Lt,who,S,Q,m,K,q,P);return m;}
EXPORT("w_size") int w_size(int i){return i?sizeof(Boxes):sizeof(Hair);}
/* under: the dark skin below the hair. o: height, partAt, whether there is a parting, cap, rise, hat. own: a 0 for every place of the figure. -> how many corners; count: how many places */
EXPORT("w_under") int w_under(const Skull*h,CF P,CF line,CN idx,CN tris,int nt,D o,int*own,float*p,float*uv,int*out,int*list,int*count){D height=FN(o[0]),part=FN(o[1]);const double*c=h->c,*X=h->R,*Y=h->U,*Z=h->F,S=h->S;int n=0,k=0;Hair q;for(int i=0;i<(int)(sizeof(Hair)/8);i++)((double*)&q)[i]=__builtin_nan("");q.u=1;
 for(int i=0;i<nt;i++){const int*T=idx+tris[i];if(line[T[0]]<0||line[T[1]]<0||line[T[2]]<0)continue;for(int e=0;e<3;e++){const int v=T[e];if(!own[v]){list[n]=v;own[v]=++n;const float*a=P+v*3;const double vx=a[0]-c[0],vy=a[1]-c[1],vz=a[2]-c[2],l0=vx*X[0]+vy*X[1]+vz*X[2],l1=vx*Y[0]+vy*Y[1]+vz*Y[2],l2=vx*Z[0]+vy*Z[1]+vz*Z[2],L=hypot3(l0,l1,l2),x=l0/L,y=l1/L,z=l2/L,d=line[v];q.x=x;q.y=y;q.z=z;q.edge=d;
   const double H=askh(height,x,y,z,&q,9)*S;double off=mix(-.03,(H<.12?H*.5:hi2(H*.72-.026,H-.10))*o[3],smooth(.045,.15,d)*(1-m_exp(-d/(o[4]*S*1.25))));if(o[1]!=0){const double b=((double(*)(D,double,double,double))small[(int)part[0]])(part,x,y,z);off=o[2]!=0?mix(mix(-.03,.011,smooth(.012,.05,d)),off,smooth(-.01,.06,b)):mix(-.03,off,smooth(.002,.030,b));}
   if(o[5]!=0&&covered(a[0],a[1],a[2])>-.1)off=lo2(off,.012);const double g=1/L;float*w=p+(n-1)*3;w[0]=(float)(a[0]+vx*g*off);w[1]=(float)(a[1]+vy*g*off);w[2]=(float)(a[2]+vz*g*off);uv[n*2-2]=(float)l1;uv[n*2-1]=(float)(l0+l2);}out[k++]=own[v]-1;}}
 *count=n;return k;}
/* A small function asked for every place of the figure above low (region in hair-world-coily.js), and as a shadow on the skin (shadeSkin). */
EXPORT("h_ask") void h_ask(int fn,CF R,CF N,int n,double low,float*d){D f=FN(fn);share(n,256,^(int from,int to){for(int i=from;i<to;i++){const float*r=R+i*3,*q=N+i*3;if(r[1]<=low)continue;const double v[3]={q[0],q[1],q[2]};d[i]=(float)((double(*)(D,double,double,double,D))small[(int)f[0]])(f,r[0],r[1],r[2],v);}});}
EXPORT("h_shade") void h_shade(int fn,CF R,CF N,int n,float*c,double low,double k,double soft,D w){D f=FN(fn);share(n,256,^(int from,int to){for(int i=from;i<to;i++){const float*r=R+i*3,*q=N+i*3;if(r[1]<low)continue;const double v[3]={q[0],q[1],q[2]},d=((double(*)(D,double,double,double,D))small[(int)f[0]])(f,r[0],r[1],r[2],v);if(d<-soft)continue;const double g=k*smooth(-soft,soft*.6,d);for(int j=0;j<3;j++)c[i*3+j]=(float)(c[i*3+j]*mix(1,w[j],g));}});}
/* headOf (hair-men.js): how deep the skin below every point of the grid is covered. n: the grid; o: its corner; s: its mesh. */
EXPORT("h_lid") void h_lid(CF D_,CF F,CN n,D o,double s,float*C){int q=0;for(int k=0;k<n[2];k++)for(int j=0;j<n[1];j++)for(int i=0;i<n[0];i++,q++){if(D_[q]>.55||D_[q]<-.12)continue;const float*e=F+q*4;const double b=D_[q]-.012;C[q]=(float)clamp(covered(o[0]+i*s-e[1]*b,o[1]+j*s-e[2]*b,o[2]+k*s-e[3]*b),-1,.3);}}
/* mass (hair-world-coily.js): the leaders of the coils. V: 8 numbers for every corner of the surface (how far inside the line, how high, which way it grows, its outside), No: which way that faces, T: three corners each, sum, from: by how large they are.
   o: size of all, reach, stray, layer, size, fluff, loose, sit, crisp, hat, key light 3, skin or -1, wide, bare. at: chance before and after. -> how many */
EXPORT("h_coils") int h_coils(D V_,CF No,CN T,const double*sum,CN from,int ns,int groups,int K,D o,int*at,float*P,float*I){Rnd r={at[0]};int m=0;const double A=o[0],reach=o[1],S=o[4],skin=o[13],wide=o[14];const int crisp=o[8]!=0,hat=o[9]!=0;const Solid*bare=(const Solid*)(int)o[15];
 for(int g=0;g<groups;g++){const double pick=rnd(&r)*A;int lo=0,hi=ns-1;while(lo<hi){const int k=(lo+hi)>>1;if(sum[k]<pick)lo=k+1;else hi=k;}const int*t=T+from[lo];const int a=t[0],b=t[1],c=t[2];double u=rnd(&r),v=rnd(&r);if(u+v>1){u=1-u;v=1-v;}const double w=1-u-v,*qa=V_+a*8,*qb=V_+b*8,*qc=V_+c*8;
#define OF(k) (qa[k]*w+qb[k]*u+qc[k]*v)
#define NO(k) ((double)No[a*3+k]*w+(double)No[b*3+k]*u+(double)No[c*3+k]*v)
  const double H=OF(1),d=OF(0);if(H<.006)continue;double gx=OF(2),gy=OF(3),gz=OF(4),l=some(hypot3(gx,gy,gz));gx/=l;gy/=l;gz/=l;double nx=NO(0),ny=NO(1),nz=NO(2);l=some(hypot3(nx,ny,nz));nx/=l;ny/=l;nz/=l;
  const int far=rnd(&r)<o[2];const double L0=lo2(reach*(.7+.7*rnd(&r))*(far?1.5:1),H*1.15),depth=far?1:m_pow(rnd(&r),.55),lift=(depth-1)*lo2(o[3],H*.5)*S+(far?rnd(&r)*o[5]*lo2(1,H*2.5)*S:0),bend=normal(&r)*.30*L0;double ax=gx+nx*.4+normal(&r)*o[6],ay=gy+ny*.4+normal(&r)*o[6],az=gz+nz*.4+normal(&r)*o[6];l=some(hypot3(ax,ay,az));ax/=l;ay/=l;az/=l;
  const double sit=L0*o[7],bx=OF(5)+nx*lift-ax*sit,by=OF(6)+ny*lift-ay*sit,bz=OF(7)+nz*lift-az*sit,edge=crisp?1:smooth(-.01,.10,d),form=mix(.86,1.14,smooth(-.35,.95,nx*o[10]+ny*o[11]+nz*o[12]))+(far?.10:0),sx=ay*nz-az*ny,sy=az*nx-ax*nz,sz=ax*ny-ay*nx,ex=bx+ax*L0,ey=by+ay*L0,ez=bz+az*L0;
#undef OF
#undef NO
  if(awayFrom(bare,ex,ey,ez)<.002||(hat&&covered(ex,ey,ez)>0))continue;float*p=P+m*K*4;for(int k=0;k<K;k++,p+=4){const double t=(double)k/(K-1),q=bend*t*t;p[0]=(float)(bx+ax*L0*t+sx*q);p[1]=(float)(by+ay*L0*t+sy*q);p[2]=(float)(bz+az*L0*t+sz*q);p[3]=(float)(wide*mix(.5,1,edge)*(1-.6*smooth(.7,1,t)));}
  const double tone=normal(&r)*.8,pale=skin<0?0:skin*(.6+.6*rnd(&r)),n1=normal(&r),n2=normal(&r);note(I+m*11,n1,n2,tone,mix(.25,1,depth)*mix(.7,1,edge)*form,hi2(.1,H),bx*.9,0,pale);I[m*11+10]=(float)(1+(far?1:depth));m++;}
 at[1]=r.z;return m;}
/* The edge of a woman's hair: how far a place on the standard head lies inside of it (edgeOf in hair-women.js). a, y: the line. */
typedef struct{D a,y;int n;CF t;double wob;}Rim;
static double rimAt(const Rim*l,double x,double y,double z){z-=.5;const double ax=mag(x);if(ax>.68&&y<7.35&&y>6.8&&z>-.15&&z<.22&&ax>.70+.02*(7.4-y))return-9;const double a=m_atan2(ax,z)*57.2958*.0131;double e=9,m=1e9;int i=0;while(i<l->n-2&&a>l->a[i+1])i++;
 for(int up=1;up>=-1;up-=2)for(int j=up>0?i:i-1;j>=0&&j<l->n-1;j+=up){const double p=l->a[j],q=l->y[j],dx=l->a[j+1]-p,dy=l->y[j+1]-q;if(a>=p&&a<=p+dx)e=q+dy*(a-p)/dx;else{const double g=a<p?p-a:a-p-dx;if(g*g>=m)break;}double t=((a-p)*dx+(y-q)*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;const double w1=p+dx*t-a,w2=q+dy*t-y,w=w1*w1+w2*w2;if(w<m)m=w;}
 return(y>=e?1:-1)*root(m)+l->wob*((n2(l->t,256,x*6+40,(y+z)*6)-.5)*.045+(n2(l->t,256,x*17+9,(y-z)*17)-.5)*.018);}
/* hairline: for every place of the figure. tintEdge: the skin there takes a little of the hair's colour. */
EXPORT("w_line") void w_line(CF R,int n,float*d,D a,D y,int nl,CF t,double wob){const Rim l={a,y,nl,t,wob};share(n,512,^(int from,int to){for(int i=from;i<to;i++)if(R[i*3+1]>=6.35)d[i]=(float)rimAt(&l,R[i*3],R[i*3+1],R[i*3+2]);});}
EXPORT("w_tint") void w_tint(CF R,int n,float*c,D a,D y,int nl,CF t,double wob,D want){const Rim l={a,y,nl,t,wob};share(n,512,^(int from,int to){for(int i=from;i<to;i++){const double v=R[i*3+1],z=R[i*3+2];if(v<6.9||z<.25)continue;const double k=.62*smooth(-.085,.05,rimAt(&l,R[i*3],v,z));if(k>0)for(int q=0;q<3;q++)c[i*3+q]=(float)(c[i*3+q]*mix(1,want[q],k));}});}
/* headOf: the ears are taken out of the map of the skull, and bridged by a taut cloth of hair in the other. at: centre, right, up, front, size, lowest angle. */
static void softer(float*m,float*o,int W,int H,int times){for(int n=0;n<times;n++){__builtin_memcpy(o,m,W*(H+1)*4);for(int j=1;j<H;j++)for(int i=0;i<W;i++){const int q=j*W+i;m[q]=(float)(.4*o[q]+.15*((double)o[j*W+(i+1)%W]+o[j*W+(i+W-1)%W]+o[q-W]+o[q+W]));}}}
EXPORT("w_ears") void w_ears(CF R,CF P,int n,D at,float*skin,float*over,int W,int H,u8*ear,float*o,int*list){D c=at,X=at+3,Y=at+6,Z=at+9;const double S=at[12],E0=at[13],turn=2*PI;for(int i=0;i<n*3;i+=3){const double x=mag(R[i]),y=R[i+1],z=R[i+2];if(x<.70||y<6.80||y>7.38||z<.34||z>.72)continue;
  const V3 v={{P[i]-c[0],P[i+1]-c[1],P[i+2]-c[2]}};
#define DOT(A) (v.a[0]*A[0]+v.a[1]*A[1]+v.a[2]*A[2])
  const double l=hypot3(v.a[0],v.a[1],v.a[2]),el=m_asin(DOT(Y)/l);double az=m_atan2(DOT(X),DOT(Z))+turn;if(az>=turn)az-=turn;
#undef DOT
  const int I=(int)round5(az/2/PI*W),J=(int)round5((el-E0)/(PI/2-E0)*H);for(int q=-1;q<2;q++)for(int w=-2;w<3;w++){const int j=J+q;if(j>=0&&j<=H)ear[j*W+(I+w+W)%W]=1;}}
 int m=0;for(int q=W;q<H*W;q++)if(ear[q])list[m++]=q;for(int k=0;k<60;k++)for(int e=0;e<m;e++){const int q=list[e],i=q%W,r=q-i;skin[q]=(float)(.25*((double)skin[r+(i+1)%W]+skin[r+(i+W-1)%W]+skin[q-W]+skin[q+W]));}
 softer(skin,o,W,H,2);for(int k=0;k<10;k++){__builtin_memcpy(o,over,W*(H+1)*4);for(int j=1;j<H;j++)for(int i=0;i<W;i++){const int q=j*W+i;const double v=.25*((double)o[j*W+(i+1)%W]+o[j*W+(i+W-1)%W]+o[q-W]+o[q+W]);over[q]=(float)hi2(o[q],v);}}
 softer(over,o,W,H,3);for(int q=0;q<W*(H+1);q++)over[q]=(float)(over[q]+.035*S*c01(((double)over[q]-skin[q])/.06));}
// ---------------------------------------------------------------- for all kinds of hair
/* strays (shade-hair.js): copies of combed hairs that lift off the mass, written behind the first m. at: the state of chance before and after. room: 11 numbers each. */
EXPORT("h_strays") int h_strays(float*P,float*I,int K,int m,int count,int*at,D c,double size,double lift,double side,double*room){const int all=m,W=K*4;if(!all)return m;Rnd r={at[0]};int k=0;for(int i=0;i<count;i++){const int q=(int)fl(rnd(&r)*all);const float*a=P+q*W;double L=0;for(int j=1;j<K;j++)L+=hypot3((double)a[j*4]-a[j*4-4],(double)a[j*4+1]-a[j*4-3],(double)a[j*4+2]-a[j*4-2]);if(L<.12||I[q*11+3]<.45)continue;double*o=room+k++*10;o[0]=q;o[1]=rnd(&r)*.55;o[2]=lift*size*(.12+.88*m_pow(rnd(&r),2.2))*c01(L/.8);o[3]=normal(&r)*side*size*c01(L/.8);o[4]=1.5+3*rnd(&r);o[5]=rnd(&r)*6.28;o[6]=.012*size*rnd(&r);o[7]=.55+.3*rnd(&r);o[8]=.7+.3*rnd(&r);}at[1]=r.z;
 share(k,32,^(int from,int to){for(int i=from;i<to;i++){const double*o=room+i*10,from_=o[1],up=o[2],sd=o[3],f=o[4],ph=o[5],wv=o[6],thin=o[7],end=o[8];const int q=(int)o[0];const float*a=P+q*W;float*b=P+(all+i)*W;
  for(int j=0;j<K;j++){const double t=(double)j/(K-1)*end,x=t*(K-1);const int s=imin(K-2,(int)x);const double g=x-s;const float*e=a+s*4;const double px=e[0]+((double)e[4]-e[0])*g,py=e[1]+((double)e[5]-e[1])*g,pz=e[2]+((double)e[6]-e[2])*g;double nx=px-c[0],ny=(py-c[1])*(py<c[1]?.25:1),nz=pz-c[2],l=some(hypot3(nx,ny,nz));nx/=l;ny/=l;nz/=l;const float*u=a+imin(K-1,s+1)*4;const double tx=(double)u[0]-u[-4],ty=(double)u[1]-u[-3],tz=(double)u[2]-u[-2];l=some(hypot3(tx,ty,tz));const double sx=(ny*tz-nz*ty)/l,sy=(nz*tx-nx*tz)/l,sz=(nx*ty-ny*tx)/l,w=smooth(from_,from_+.7,t),h=up*w,d=sd*w*w+m_sin(t*f*3+ph)*wv*smooth(0,.3,t);
   b[j*4]=(float)(px+nx*h+sx*d);b[j*4+1]=(float)(py+ny*h+sy*d);b[j*4+2]=(float)(pz+nz*h+sz*d);b[j*4+3]=(float)(a[j*4+3]*thin);}
  float*z=I+(all+i)*11;const float*y=I+q*11;for(int j=0;j<11;j++)z[j]=y[j];z[3]=(float)hi2(.85,z[3]);}});return all+k;}
/* fill (shade-hair.js): the colour laid on m strands. q: hair 3, share of white, lift, sun, white at the temples, shine, pale, deep 2, vary, skin 3 (or -1), then lists that begin with 0 where there is none: roots (1, cm, colour 3), tips (1 or 2 where they have no length, cm, colour 3),
   streaks (1, colour 3, amount, width of a cell, how broad, where 0 all 1 under 2 top 3 front). */
static double cube(double x){if(x==0)return x;Bits b={x};b.w.hi=b.w.hi/3+715094163;b.w.lo=0;double t=b.d,r=(t*t)*(t/x);t=t*((1.87595182427177009643+r*(-1.88497979543377169875+r*1.621429720105354466140))+((r*r)*r)*(-0.758397934778766047437+r*0.145996192886612446982));b.d=t;unsigned long long u;__builtin_memcpy(&u,&t,8);u=(u+0x80000000ull)&0xffffffffc0000000ull;__builtin_memcpy(&t,&u,8);const double s=t*t;r=x/s;const double w=t+t;r=(r-t)/(w+r);return t+t*r;}
static inline double code(double x){const double v=round5(cube(x<0?0:x>1?1:x)*255);return v<1?1:v;}static inline double cellOf(double i,double s){const double x=b_sin(i*127.1+s*311.7)*43758.5453;return x-fl(x);}
EXPORT("h_ink") void h_ink(CF I0,int n,D q,float*col){const double gr=q[3],lift=q[4],sun=q[5],at=q[6],shine=q[7],pale=q[8],d0=q[9],d1=q[10],vary=q[11];D skin=q+12,roots=q+15,tips=q+20,st=q+25;const int bare=skin[0]>=0;share(n,512,^(int from,int to){for(int i=from;i<to;i++){const float*I=I0+i*11;
  const double nn=I[0],lock=I[2]*(I[2]<0?1-.15*pale:1+.9*pale)*vary,u=I[3],L=I[4],v=clamp(1+nn*.12*vary+lock*.16,.45,1.7)*mix(d0,d1,u)*(1-.20*pale),w=(I[1]*.045+I[2]*.03)*vary;D b=q;double C[3],R[3],E[3];
  if(st[0]!=0){const double x=I[5]/st[5],j=fl(x),f=x-j,nearer=cellOf(j+(f<.5?0:1),3.1);const int where=(int)st[7];if(nearer<st[4]*(where==0?1:1.25)&&mag(f<.5?f:1-f)<.30+.18*cellOf(j,7.7)&&(where==0||(where==1?u<.62:where==2?u>.45:mag(I[5])<.62)))b=st+1;}
  C[0]=hi2(.0022,b[0]*v*(1+w));C[1]=hi2(.0018,b[1]*v);C[2]=hi2(.0014,b[2]*v*(1-w));if(truth(lift)){const double e=lift*u*u*(1+.35*nn);if(e>0){C[0]+=e*1.10;C[1]+=e*.92;C[2]+=e*.78;}}if(I[9]>0){const double e=.020*I[9]*smooth(.10,.01,C[1]);C[0]+=e*1.05;C[1]+=e*.92;C[2]+=e*.80;}
  double t1=0,t2=127;const double wide=smooth(.8,2.6,L)*sun;for(int z=0;z<3;z++){R[z]=C[z]*(1-.38*wide);E[z]=lo2(1,C[z]*(1+.55*wide*(z==0?1.05:z==1?1:.85)));}if(wide>.02){t1=44;t2=32;}
  if(roots[0]!=0){const double len0=roots[1]*.1/hi2(.05,L)*(1+nn*.10);t1=hi2(1,lo2(126,round5(len0*127)));/* If regrowth extends beyond the cut, the middle colour too is
     still near the root. Preserve the end colour even when the
     position packed into seven bits has reached its limit. */
   const double w0=126./127.,tint=len0>w0?smooth(len0*.45,len0*1.35+.002,1)/smooth(w0*.45,w0*1.35+.002,1):1;
   for(int z=0;z<3;z++){R[z]=hi2(.0014,roots[2+z]*v);if(tint<1)C[z]=mix(R[z],C[z],tint);}}
  if(tips[0]!=0){const double part=tips[0]==2?.38:tips[1]*.1/hi2(.05,L);t2=hi2(0,lo2(126,round5((1-part*(1+nn*.16+I[2]*.10))*127)));for(int z=0;z<3;z++)E[z]=hi2(.0014,tips[2+z]*v*(1+(z-1)*-w));}
  if(I[10]>0){/* one colour for a piece of a plait or a coil */const double a=(double)I[10]-1,s=roots[0]!=0?1-smooth(t1/127*.45,t1/127*1.35+.002,a):wide>.02?.6*(1-a):0,e=tips[0]!=0?smooth(t2/127,mix(t2/127,1,.7),a):wide>.02?.6*a:0;for(int z=0;z<3;z++)R[z]=C[z]=E[z]=mix(mix(C[z],R[z],s),E[z],e);t1=0;t2=127;}
  const double p=I[7];if(p>0&&bare){const double lit=clamp(.40+.60*(C[0]+C[1]+C[2])/(skin[0]+skin[1]+skin[2]),.45,.95);for(int z=0;z<3;z++){const double s=skin[z]*lit;R[z]=mix(R[z],s,p);C[z]=mix(C[z],s,p);E[z]=mix(E[z],s,p);}}
  float*o=col+i*4;const int one=I[10]>0;for(int z=0;z<3;z++){const double c=code(C[z]);o[z]=(float)((one?c:code(R[z]))*65536+c*256+(one?c:code(E[z])));}
  const double more=I[6],gp=gr<=0?0:c01((gr*1.12-.04)*(1-.85*at*(1-c01(more)))+(more>0?at*more*.30*smooth(0,.8,gr):0)+(more>0?more*.22*smooth(.05,.35,gr)*(gr<.95?1:0):more*gr*(1-gr))),f=nn*7.713+I[1]*3.17,sh=shine*(1+(double)I[8])*(.55+.7*(f-fl(f)))*(p>0&&bare?1-.85*lo2(1,p):1);
  o[3]=(float)(round5(c01(sh)*63)*262144+round5(gp*15)*16384+t1*128+t2);}});}
/* fromUnderHat (shade-hair.js): how hair that comes out from under a hat is shortened and gathered. at: chance before; from: where each begins to hang, or none; D_, Q: room for K and 4 K numbers. */
EXPORT("h_unhat") void h_unhat(float*P,float*I,int K,int m,int z,D c,D Z,double size,CF N,CF from,float*D_,float*Q){const double wide=.15,xl=hypot3(Z[2],0,-Z[0]),X0=Z[2]/xl,X2=-Z[0]/xl;for(int i=0;i<m;i++){float*a=P+i*K*4;Rnd r=later(z,i);const double u=rnd(&r);
#define DEEP(k) covered(a[(k)*4],a[(k)*4+1],a[(k)*4+2])
  if(DEEP(K-1)>-.02)continue;int k=imin(K-2,from?(int)fl(from[i]):-1);if(k<0){k=K-2;while(k>0&&DEEP(k)<-.35)k--;}
#undef DEEP
  double all=0;D_[0]=0;for(int k=1;k<K;k++){const float*o=a+k*4;all+=hypot3((double)o[0]-o[-4],(double)o[1]-o[-3],(double)o[2]-o[-2]);D_[k]=(float)all;}const double free=all-D_[k];if(free<.18*size)continue;
  const float*o=a+k*4;const double px=(o[0]-c[0])*X0+(o[2]-c[2])*X2,pz=((o[0]-c[0])*Z[0]+(o[1]-c[1])*Z[1]+(o[2]-c[2])*Z[2])/size,az=m_atan2(px/size,pz),j=fl(az/wide),own=n2(N,256,j*7.31+3,2.7),lean=n2(N,256,j*5.17+9,6.1)-.5,mid=(j+.5+(own-.5)*.7)*wide,fore=smooth(.25,.75,pz),most=lo2(free,1.3*size);
  const double less=clamp(.66*b_pow(u,1.15)+.55*hi2(0,n2(N,256,j*3.9+31,4.4)-.45)+.22*fore,0,.86)*most,t1=(all-less)/all,left=free-less,pull=clamp((mid-az)*.62+lean*.16,-.13,.13)*size*smooth(.08,.7,left/size),wave=.020*size*(own-.35),R=some(hypot2(px,pz*size)),tx=(X0*pz*size-Z[0]*px)/R,tz=(X2*pz*size-Z[2]*px)/R;
  for(int j=0,q=0;j<K;j++){const double t=all*t1*j/(K-1);while(q<K-2&&D_[q+1]<t)q++;const double f=c01((t-D_[q])/some((double)D_[q+1]-D_[q]));const float*e=a+q*4;float*w=Q+j*4;for(int d=0;d<4;d++)w[d]=(float)(e[d]+((double)e[4+d]-e[d])*f);const double v=c01((t-D_[k])/left);if(v>0){const double s=pull*b_pow(v,1.4)+wave*b_sin(v*5+own*6)*v;w[0]=(float)(w[0]+tx*s);w[2]=(float)(w[2]+tz*s);w[3]=(float)(w[3]*(1-.6*smooth(.2,1,v)));}}
  __builtin_memcpy(a,Q,K*16);I[i*11+4]=(float)(I[i*11+4]*t1);}}
/* masses (hair-locks.js): the big locks laid over m strands. o: {cx cy cz size count body turn draw pocket loose rim knot}; at: chance before and after; seeds 7 numbers a lock, L 11, R 2 a strand, own m bytes, n and C T B N the locks themselves, room 6 K doubles a lock. -> how many locks */
EXPORT("h_masses") int h_masses(float*P,float*I,int K,int m,D o,int*at,double*seeds,double*L,double*R,u8*own,int*cnt,float*C,float*T,float*B,float*N,double*room){const double*c=o,size=o[3],count=o[4],loose_=o[9],rim=o[10];const int knot=o[11]!=0,W=K*4,a1=(int)round5((K-1)*.45),ha=(int)round5((K-1)*.12)*4,hb=(int)round5((K-1)*.80)*4;Rnd r={at[0]};at[1]=r.z;
 double D0[4];int pick[260];double near[260],dirs[260][4];
#define DIR(i,O) {const float*A=P+(i)*W+ha,*Z=P+(i)*W+hb;const double x=(double)Z[0]-A[0],y=(double)Z[1]-A[1],z=(double)Z[2]-A[2],l=some(hypot3(x,y,z));O[0]=x/l;O[1]=y/l;O[2]=z/l;O[3]=l;}
#define SEED(i) {const int I0=i;double*s=seeds+ns*7;const float*M=P+I0*W+a1*4;DIR(I0,D0)s[0]=M[0];s[1]=M[1];s[2]=M[2];s[3]=D0[0];s[4]=D0[1];s[5]=D0[2];s[6]=sq(mix(.40,1.9,rnd(&r)));ns++;}
 for(int i=0;i<260;i++)pick[i]=(int)fl(rnd(&r)*m);double long_=0;for(int i=0;i<260;i++){DIR(pick[i],dirs[i])long_+=dirs[i][3]/260;near[i]=1e9;}const double can=smooth(.10,.45,long_/size);at[1]=r.z;if(can<.03)return 0;
 int ns=0;SEED(pick[0])while(ns<count){const double*s=seeds+(ns-1)*7;double best=-1;int to=0;for(int j=0;j<260;j++){const float*M=P+pick[j]*W+a1*4;const double x=M[0]-s[0],y=M[1]-s[1],z=M[2]-s[2],al=x*s[3]+y*s[4]+z*s[5],*d=dirs[j],f=(x*x+y*y+z*z-al*al*.86+.55*size*size*hi2(0,.92-d[0]*s[3]-d[1]*s[4]-d[2]*s[5]))/s[6];near[j]=lo2(near[j],f);const double v=near[j]*(.6+.8*rnd(&r));if(v>best){best=v;to=pick[j];}}SEED(to)}
 /* w len level tilt a ph f free dark tone gloss */for(int j=0;j<ns;j++){double*l=L+j*11;l[0]=l[1]=l[7]=0;l[9]=normal0(&r)*1.0/* leaves as a double */;l[2]=rnd(&r);l[10]=mix(-.55,.45,rnd(&r));l[8]=mix(.15,1.25,rnd(&r));l[3]=rnd(&r)<.5?-1:1;l[5]=rnd(&r)*6.28;l[6]=mix(2.2,4.2,rnd(&r));l[4]=mix(.5,1.3,rnd(&r));l[4]*=rnd(&r)<.5?-1:1;}
 for(int i=0;i<ns*K*3;i++)C[i]=T[i]=B[i]=N[i]=0;whose(P,m,K,a1,ha/4,hb/4,seeds,ns,size,own,cnt,C);
 for(int j=0;j<ns;j++){if(!cnt[j])continue;float*l=C+j*K*3,*t=T+j*K*3,*b=B+j*K*3,*n=N+j*K*3;double len=0;for(int k=0;k<K*3;k++)l[k]=(float)((double)l[k]/cnt[j]);
  for(int k=0;k<K;k++){const int a=imax(0,k-1)*3,z=imin(K-1,k+1)*3,q=k*3;double tx=(double)l[z]-l[a],ty=(double)l[z+1]-l[a+1],tz=(double)l[z+2]-l[a+2],e=some(hypot3(tx,ty,tz));len+=k?hypot3((double)l[q]-l[q-3],(double)l[q+1]-l[q-2],(double)l[q+2]-l[q-1]):0;tx/=e;ty/=e;tz/=e;
   double nx=l[q]-c[0],ny=(l[q+1]-c[1])*(l[q+1]<c[1]?.3:1),nz=l[q+2]-c[2];e=nx*tx+ny*ty+nz*tz;nx-=tx*e;ny-=ty*e;nz-=tz*e;e=some(hypot3(nx,ny,nz));nx/=e;ny/=e;nz/=e;t[q]=(float)tx;t[q+1]=(float)ty;t[q+2]=(float)tz;n[q]=(float)nx;n[q+1]=(float)ny;n[q+2]=(float)nz;b[q]=(float)(ty*nz-tz*ny);b[q+1]=(float)(tz*nx-tx*nz);b[q+2]=(float)(tx*ny-ty*nx);}L[j*11+1]=len;}
 {double w[ns];for(int j=0;j<ns;j++)w[j]=0;wide(P,m,K,a1,own,C,B,w);for(int j=0;j<ns;j++)L[j*11]=hi2(.02,w[j]/imax(1,cnt[j])*2);}
 if(!knot&&loose_!=0){const int e=(K-1)*3;double v[ns];for(int j=0;j<ns;j++){const float*l=C+j*K*3;v[j]=cnt[j]>m/count*.15?hypot2(l[e]-c[0],(l[e+1]-c[1])*.6)*(.55+.9*L[j*11+2])*(l[e+2]>c[2]-.9*size?1:.3):-1;}for(int i=0;i<loose_;i++){int b=-1;for(int j=0;j<ns;j++)if(v[j]>=0&&(b<0||v[j]>v[b]))b=j;if(b<0)break;L[b*11+7]=i==0?1:i==1?.75:i==2?.55:.5;v[b]=-1;}}
 for(int i=0;i<m;i++){const double off=R[i*2]=rnd(&r)<rim?size*can*(.012+.050*sq(rnd(&r))):0;R[i*2+1]=(rnd(&r)-.5)*.05*size*can*(off!=0?2:.5);}at[1]=r.z;
 {const double q[8]={can,size,o[5],o[6],o[8],o[7],knot,c[1]};lay(P,I,m,K,ns,own,C,T,B,N,L,R,q,room);}return ns;}
