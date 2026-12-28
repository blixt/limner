/* The tight loops of the workshop as WebAssembly: the distance field that cloth rests on, and the falling cloth. The same sums in the same order as the plain JavaScript in body.js and cloth.js
   (doubles in between, floats in memory), so both give the same numbers to the last bit. Built by tools/build-kernel.cjs into quick-bytes.js, together with quick.c (there every name begins with k_); without WebAssembly the engine uses the JavaScript. */
#include <wasm_simd128.h>
#include "threads.h"
#define EXPORT(n) __attribute__((export_name("k_" n)))
#define base k_base
#define calm k_calm
#define knit k_knit
#define spread k_spread
typedef unsigned char u8;
static inline double root(double v){return __builtin_sqrt(v);}
static inline double mag(double v){return __builtin_fabs(v);}
extern u8 __heap_base;
EXPORT("base") int base(void){return (int)&__heap_base;}

/* One pass over the grid: every cell asks the six neighbours already passed whether their nearest point is nearer to it than its own. Of six equally near ones the first counts: its own, the one just before it in the
   row, then those of earlier rows. Those of earlier rows are finished, so four cells ask them at once; only the one just before has to be asked one by one.
   Every cell carries its nearest point itself (PX PY PZ, measured from the corner of the box) and its number (near). Cells without one have a point far away. SEED marks a number that was put here by the point
   itself and not passed on by a neighbour.
   This is done in floats. Where two different points are so nearly equally far that floats cannot tell (one cell in a thousand), the cell is asked again in doubles, in the order and with the sums of the JavaScript;
   so both always name the same point. */
#define SEED 0x40000000
#define FAR 1e6f
typedef v128_t V;
typedef struct{const float*p;double s,x,y,z;}Grid;
static inline double sq(double x,double y,double z){return x*x+y*y+z*z;}
static inline double away(const Grid*G,int i,int j,int k,int v){const float*r=G->p+v*3;return sq(G->x+i*G->s-r[0],G->y+j*G->s-r[1],G->z+k*G->s-r[2]);}
static inline double sown(const Grid*G,int i,int j,int k,int v){const float*r=G->p+v*3;return sq(i*G->s-(r[0]-G->x),j*G->s-(r[1]-G->y),k*G->s-(r[2]-G->z));}
/* The same question in doubles. Returns the number to keep, with SEED if the cell keeps its own seed. */
static __attribute__((noinline)) int again(const Grid*G,const int*near,const int*o,int q,int i,int j,int k){int w=near[q];double b=w<0?1e9:(float)(w&SEED?sown(G,i,j,k,w&(SEED-1)):away(G,i,j,k,w));
 for(int m=0;m<6;m++){int v=near[q-o[m]];if(v<0)continue;v&=SEED-1;if(w>=0&&v==(w&(SEED-1)))continue;const double e=away(G,i,j,k,v);if(e<b){b=e;w=v;}}return w;}
static inline int close(float a,float b){const float d=a<b?b-a:a-b,m=a<b?a:b;return d<=4.1e-8f+4.1e-4f*m&&d<=8e-6f*__builtin_sqrtf(m)+5e-7f*m+1e-10f;}
static void sweep(const Grid*G,int*restrict near,float*restrict best,float*restrict PX,float*restrict PY,float*restrict PZ,int t,int A,int B,int C,const float*restrict X,_Atomic int*done,int K0,int K1){const float s=(float)G->s;
 const int A2=A+2,AB=A2*(B+2),o[6]={t,t*A2,t*AB,t+t*A2,t+t*AB,t*A2+t*AB},W=(A+3)&~3;float row[W*6]__attribute__((aligned(16))),*restrict re=row,*restrict rx=re+W,*restrict ry=rx+W,*restrict rz=ry+W;int*restrict rw=(int*)(rz+W),*restrict tie=rw+W;const V plain=wasm_i32x4_splat(SEED-1),t1=wasm_f32x4_splat(8e-6f),t2=wasm_f32x4_splat(5e-7f),t3=wasm_f32x4_splat(1e-10f);
 for(int kk=K0;kk<K1;kk++){const int k=t>0?kk:C-1-kk;const float z=(float)k*s;const V zz=wasm_f32x4_splat(z);
  for(int jj=0;jj<B;jj++){const int j=t>0?jj:B-1-jj;if(kk)while(done[kk-1]<=jj);const float y=(float)j*s;const V yy=wasm_f32x4_splat(y);const int q0=1+A2*(j+1)+AB*(k+1);
   for(int i=0;i<A;i+=4){const V xx=wasm_v128_load(X+i);V e=wasm_f32x4_splat(1e30f),x=e,yv=e,zv=e,w=e,D[5],I[5];
    for(int m=1;m<6;m++){const int n=q0+i-o[m];const V a=wasm_v128_load(PX+n),b=wasm_v128_load(PY+n),c=wasm_v128_load(PZ+n),dx=wasm_f32x4_sub(xx,a),dy=wasm_f32x4_sub(yy,b),dz=wasm_f32x4_sub(zz,c),d=wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(dx,dx),wasm_f32x4_mul(dy,dy)),wasm_f32x4_mul(dz,dz)),less=wasm_f32x4_lt(d,e),id=wasm_v128_and(wasm_v128_load(near+n),plain);
     D[m-1]=d;I[m-1]=id;e=wasm_v128_bitselect(d,e,less);x=wasm_v128_bitselect(a,x,less);yv=wasm_v128_bitselect(b,yv,less);zv=wasm_v128_bitselect(c,zv,less);w=wasm_v128_bitselect(id,w,less);}
    const V lim=wasm_f32x4_add(e,wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(t1,wasm_f32x4_sqrt(e)),wasm_f32x4_mul(t2,e)),t3));V same=wasm_i32x4_splat(0);for(int m=0;m<5;m++)same=wasm_v128_or(same,wasm_v128_and(wasm_f32x4_le(D[m],lim),wasm_i32x4_ne(I[m],w)));
    wasm_v128_store(re+i,e);wasm_v128_store(rx+i,x);wasm_v128_store(ry+i,yv);wasm_v128_store(rz+i,zv);wasm_v128_store(rw+i,w);wasm_v128_store(tie+i,same);}
   int i=t>0?0:A-1,q=q0+i;float bx=PX[q-t],by=PY[q-t],bz=PZ[q-t];int bw=near[q-t];if(bw>=0)bw&=SEED-1;
   for(int c=0;c<A;c++,i+=t,q+=t){const float dx=X[i]-bx,dy=y-by,dz=z-bz,e=dx*dx+dy*dy+dz*dz,b=best[q],r=re[i];const int own=near[q],ow=own<0?-1:own&(SEED-1),rn=rw[i];
    /* Who is nearest: the cell's own (b), the one before (e), those of earlier rows (r)? A point that is asked twice is no second point. */
    const float eb=bw==ow?1e30f:e,er=rn==ow?1e30f:r;float m=b;int win=ow;if(er<eb&&er<b){m=er;win=rn;}else if(eb<b){m=eb;win=bw;}
    if(m<1e9f&&((ow!=win&&close(b,m))||(bw!=win&&close(e,m))||(rn!=win?close(r,m):tie[i]))){
     const int w=again(G,near,o,q,i,j,k);if(w!=own){const float*v=G->p+(w&(SEED-1))*3;near[q]=w;const float a=PX[q]=(float)(v[0]-G->x),d=PY[q]=(float)(v[1]-G->y),f=PZ[q]=(float)(v[2]-G->z);best[q]=(X[i]-a)*(X[i]-a)+(y-d)*(y-d)+(z-f)*(z-f);}bx=PX[q];by=PY[q];bz=PZ[q];bw=near[q];if(bw>=0)bw&=SEED-1;continue;}
    if(win==ow){bx=PX[q];by=PY[q];bz=PZ[q];bw=ow;}
    else if(win==bw){best[q]=e;PX[q]=bx;PY[q]=by;PZ[q]=bz;near[q]=bw;}
    else{best[q]=r;PX[q]=bx=rx[i];PY[q]=by=ry[i];PZ[q]=bz=rz[i];near[q]=bw=rn;}}
   done[kk]=jj+1;}}}
/* Layer after layer, each a row behind the one before, whose last two rows it asks: so several hands can be at it at once, and every cell still sees what it always saw. */
static void pass(const Grid*G,int*near,float*best,float*PX,float*PY,float*PZ,int t,int A,int B,int C,const float*X,_Atomic int*done){for(int k=0;k<C;k++)done[k]=0;share(C,A*B*C>8000?1:C,^(int a,int b){sweep(G,near,best,PX,PY,PZ,t,A,B,C,X,done,a,b);});}

/* f: the whole field, X by Y cells per layer. The part [lo, lo+A) .. is changed. room: 5 numbers for every one of the (A+2)(B+2)(C+2) cells and 8 rows more. edge may be 0. */
EXPORT("wrap") void wrap(float*restrict f,int X,int Y,int lx,int ly,int lz,int A,int B,int C,double s,double gx,double gy,double gz,const float*restrict p,const float*restrict n,const float*restrict edge,int N,int open,double deep,float*restrict room){
 const int A2=A+2,AB=A2*(B+2),all=AB*(C+2),pad=(all+7)&~3;int*restrict near=(int*)room;float*restrict best=room+pad,*restrict PX=best+pad,*restrict PY=PX+pad,*restrict PZ=PY+pad,*restrict xs=PZ+pad;_Atomic int*done=(_Atomic int*)(xs+((A+7)&~3));
 {const V none=wasm_i32x4_splat(-1),big=wasm_f32x4_splat(1e9f),far=wasm_f32x4_splat(FAR);share(pad>>2,1<<13,^(int from,int to){for(int i=from*4;i<to*4;i+=4){wasm_v128_store(near+i,none);wasm_v128_store(best+i,big);wasm_v128_store(PX+i,far);wasm_v128_store(PY+i,far);wasm_v128_store(PZ+i,far);}});}
 for(int i=0;i<((A+3)&~3);i++)xs[i]=(float)i*(float)s;
 const int slab=N>3000&&hands()?C/12+1:C;share(C,slab,^(int from,int to){for(int v=0;v<N;v++){const double z=p[v*3+2]-gz;const int k=(int)__builtin_floor(z/s);if(k+1<from||k>=to)continue;const double x=p[v*3]-gx,y=p[v*3+1]-gy;const int i=(int)__builtin_floor(x/s),j=(int)__builtin_floor(y/s);
  if(i<-1||j<-1||k<-1||i>=A||j>=B||k>=C)continue;double ex[2],ey[2],ez[2];for(int a=0;a<2;a++){const double u=(i+a)*s-x,w=(j+a)*s-y,t=(k+a)*s-z;ex[a]=u*u;ey[a]=w*w;ez[a]=t*t;}
  /* cells outside the box are the border: they may be written and are cleared below */
  for(int c=0;c<2;c++)for(int b=0;b<2;b++)for(int a=0;a<2;a++){const int I=i+a,J=j+b,K=k+c;if(I<0||J<0||K<from||I>=A||J>=B||K>=to)continue;const int q=I+1+A2*(J+1)+AB*(K+1);const double e=ex[a]+ey[b]+ez[c];if(e<best[q]){best[q]=(float)e;near[q]=v|SEED;}}}});
 const int step=1+20000/(A*B);share(C,step,^(int from,int to){for(int k=from;k<to;k++)for(int j=0;j<B;j++)for(int i=0,q=1+A2*(j+1)+AB*(k+1);i<A;i++,q++){const int v=near[q];if(v>=0){const float*r=p+(v&(SEED-1))*3;const float a=PX[q]=(float)(r[0]-gx),b=PY[q]=(float)(r[1]-gy),c=PZ[q]=(float)(r[2]-gz),dx=xs[i]-a,dy=(float)j*(float)s-b,dz=(float)k*(float)s-c;/* from here on measured as sweep does it */best[q]=dx*dx+dy*dy+dz*dz;}}});
 const Grid G={p,s,gx,gy,gz};pass(&G,near,best,PX,PY,PZ,1,A,B,C,xs,done);pass(&G,near,best,PX,PY,PZ,-1,A,B,C,xs,done);if(!open)pass(&G,near,best,PX,PY,PZ,1,A,B,C,xs,done);
 const double sure=deep>.4?deep:.4;
 share(C,step,^(int from,int to){for(int k=from;k<to;k++)for(int j=0;j<B;j++){int q=1+A2*(j+1)+AB*(k+1),F=lx+X*(j+ly+Y*(k+lz));for(int i=0;i<A;i++,q++,F++){const int v0=near[q];if(v0<0)continue;const double old=f[F];
  /* Farther from the cloth than it is deep nothing comes out below e - deep. */
  if(open){const double lo=old+sure+.001;if(lo<0||best[q]>lo*lo*1.0001)if(best[q]>sure*sure*1.001)continue;}
  const int v=(v0&(SEED-1))*3;const double dx=gx+i*s-p[v],dy=gy+j*s-p[v+1],dz=gz+k*s-p[v+2],ux=v0&SEED?i*s-(p[v]-gx):dx,uy=v0&SEED?j*s-(p[v+1]-gy):dy,uz=v0&SEED?k*s-(p[v+2]-gz):dz,e=root((float)(ux*ux+uy*uy+uz*uz)),c=dx*n[v]+dy*n[v+1]+dz*n[v+2];
  double r=c<0?-e:e;if(e<.4&&mag(c)>.55*e)r=c;
  if(open){if(e>.1&&c<0&&c>-.45*e)r=e;else if(edge&&dx*edge[v]+dy*edge[v+1]+dz*edge[v+2]>0){if(c>=0||e>deep)r=e;else{const double d=e*e-c*c;r=root(d>0?d:0);}}else if(c<0&&e>deep*.85)r=e<deep?-deep*.85+(e-deep*.85)*17/3:e-deep;}
  if(r<old)f[F]=(float)r;}}});}

/* Nothing can be deep inside with free air a cell or two away on both sides: such cells are air. list: room for one number per cell. */
EXPORT("sound") void sound(float*restrict f,int X,int Y,int Z,double s,int*restrict list){int n=0;const int T[3]={1,X,X*Y};const double low=-1.8*s;
 for(int k=2;k<Z-2;k++)for(int j=2;j<Y-2;j++){int q=2+X*(j+Y*k);for(int i=2;i<X-2;i++,q++)if(f[q]<low)for(int a=0;a<3;a++){const int t=T[a];if((f[q-t]>0||f[q-2*t]>0)&&(f[q+t]>0||f[q+2*t]>0)){list[n++]=q;break;}}}
 for(int i=0;i<n;i++)f[list[i]]=-f[list[i]];}

/* ---- reading the field ---- */
/* seen: a mark for every block of 4 x 1 x 4 cells (one row high) that was read, and a last one for questions beyond the walls (see steps.js); or 0. */
typedef struct{const float*f;int X,Y,Z;double s,o[3];u8*seen;int walls;}Field;
static inline double lim(double v,double a,double b){return v<a?a:v>b?b:v;}
static inline double top(double a,double b){return a>b?a:b;}
static inline double lerp(double a,double b,double t){return a+(b-a)*t;}
static inline double inside(const Field*S,double x,double y,double z){const int A=S->X,B=A*S->Y;const double a=lim((x-S->o[0])/S->s,0,A-1.001),b=lim((y-S->o[1])/S->s,0,S->Y-1.001),c=lim((z-S->o[2])/S->s,0,S->Z-1.001);const int i=(int)a,j=(int)b,k=(int)c;if(S->seen)S->seen[(i>>2)+((A+3)>>2)*(j+S->Y*(k>>2))]=1;const double u=a-i,v=b-j,w=c-k;const float*f=S->f+i+A*(j+S->Y*k);
 return lerp(lerp(lerp(f[0],f[1],u),lerp(f[A],f[A+1],u),v),lerp(lerp(f[B],f[B+1],u),lerp(f[A+B],f[A+B+1],u),v),w);}
static __attribute__((noinline)) double at(const Field*S,double x,double y,double z){const double*o=S->o,s=S->s;const double ex=top(top(o[0]-x,x-o[0]-(S->X-1)*s),0),ey=top(top(o[1]-y,y-o[1]-(S->Y-1)*s),0),ez=top(top(o[2]-z,z-o[2]-(S->Z-1)*s),0),e=top(top(ex,ey),ez);
 if(e>0){if(S->seen)S->seen[S->walls]=1;const double q=inside(S,lim(x,o[0],o[0]+(S->X-1.01)*s),lim(y,o[1],o[1]+(S->Y-1.01)*s),lim(z,o[2],o[2]+(S->Z-1.01)*s));return ey>0&&ex==0&&ez==0?q:top(q,.02)+e*.8;}return inside(S,x,y,z);}
static void out(const Field*S,double x,double y,double z,double*n){const double e=S->s*.75;n[0]=at(S,x+e,y,z)-at(S,x-e,y,z);n[1]=at(S,x,y+e,z)-at(S,x,y-e,z);n[2]=at(S,x,y,z+e)-at(S,x,y,z-e);double l=root(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]);if(!l)l=1;n[0]/=l;n[1]/=l;n[2]/=l;}

/* ---- cloth ---- */
static inline void solve(float*restrict p,const float*restrict w,int a,int b,double l,double k){const double wa=w[a],wb=w[b],W=wa+wb;if(!W)return;float*P=p+a*3,*Q=p+b*3;const double dx=(double)Q[0]-P[0],dy=(double)Q[1]-P[1],dz=(double)Q[2]-P[2];double d=root(dx*dx+dy*dy+dz*dz);if(!d)d=1e-6;const double s=k*(d-l)/d/W;
 P[0]=(float)(P[0]+dx*s*wa);P[1]=(float)(P[1]+dy*s*wa);P[2]=(float)(P[2]+dz*s*wa);Q[0]=(float)(Q[0]-dx*s*wb);Q[1]=(float)(Q[1]-dy*s*wb);Q[2]=(float)(Q[2]-dz*s*wb);}
static inline int cellOf(double v,double c){return (int)__builtin_floor(v/c);}
static inline int keyOf(int a,int b,int c){return (int)((unsigned)a*73856093u)^(int)((unsigned)b*19349663u)^(int)((unsigned)c*83492791u);}
/* Points that are neighbours in the cloth (nb: starts and lists) may come close, all others keep `self` apart. head: 2^bits numbers; next, key: one per point. */
static void apart(float*restrict p,const float*restrict w,int N,double self,const int*start,const int*nb,int*restrict head,int*restrict next,int*restrict key,int bits){const int M=(1<<bits)-1;for(int i=0;i<=M;i++)head[i]=-1;
 for(int i=N-1;i>=0;i--){const int k=keyOf(cellOf(p[i*3],self),cellOf(p[i*3+1],self),cellOf(p[i*3+2],self)),h=(int)((unsigned)k*2654435761u>>(32-bits));key[i]=k;next[i]=head[h];head[h]=i;}
 for(int i=0;i<N;i++){const int a=cellOf(p[i*3],self),b=cellOf(p[i*3+1],self),c=cellOf(p[i*3+2],self);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){const int k=keyOf(a+x,b+y,c+z);for(int j=head[(unsigned)k*2654435761u>>(32-bits)];j>=0;j=next[j])if(key[j]==k&&j>i){int near=0;for(int e=start[i];e<start[i+1];e++)if(nb[e]==j){near=1;break;}if(near)continue;
  const double dx=(double)p[i*3]-p[j*3],dy=(double)p[i*3+1]-p[j*3+1],dz=(double)p[i*3+2]-p[j*3+2],d=root(dx*dx+dy*dy+dz*dz);if(d<self&&d>1e-6)solve(p,w,i,j,self,.5);}}}}
enum{LOT=96,LOTS=2048,PLACES=65536};static int need[4][LOTS],lastOf[2][PLACES];static _Atomic int rounds[64];
/* need[0], [1]: for threads of E, how far B and the last round of E must be; [2], [3]: for those of B, how far E and the last round of B. */
/* Seams and ties stand at the end of the list. Each is moved up to right behind the last thread before it that has a point with it in common: that changes nothing, and the next round need not wait for the end of this one. */
static int movedE[2*16384],keyE[16384];static double movedL[16384];
static void upward(int*E,double*L,int n,int N){int m=1;while(m<n&&E[m*2]>=E[m*2-2])m++;if(m>=n||n>16384)return;int*at=lastOf[0];for(int i=0;i<N;i++)at[i]=-1;for(int e=0;e<m;e++)at[E[e*2]]=at[E[e*2+1]]=e;
 for(int e=m;e<n;e++){const int a=at[E[e*2]],b=at[E[e*2+1]],k=a>b?a:b;keyE[e]=k;at[E[e*2]]=at[E[e*2+1]]=k;}/* those of the tail in the order of their keys, the first first */
 int*next=lastOf[1],o=0;for(int e=0;e<m;e++)next[e]=-1;int*link=keyE,none=-1;for(int e=n-1;e>=m;e--){const int k=keyE[e];if(k<0){link[e]=none;none=e;}else{link[e]=next[k];next[k]=e;}}
#define GIVE(e) {movedE[o*2]=E[(e)*2];movedE[o*2+1]=E[(e)*2+1];movedL[o++]=L[e];}
 for(int e=none;e>=0;e=link[e])GIVE(e);for(int e=0;e<m;e++){GIVE(e);for(int t=next[e];t>=0;t=link[t])GIVE(t);}
#undef GIVE
 for(int e=0;e<n;e++){E[e*2]=movedE[e*2];E[e*2+1]=movedE[e*2+1];L[e]=movedL[e];}}
static void following(const int*E,int nL,const int*B,int nB,int N){const int*D[2]={E,B},n[2]={nL,nB};for(int k=0;k<2;k++){for(int i=0;i<N;i++)lastOf[k][i]=0;for(int e=0;e<n[k]*2;e++)lastOf[k][D[k][e]]=(e>>1)+1;}
 for(int k=0;k<2;k++)for(int b=0,g=0;b<n[k];b+=LOT,g++){int x=0,y=0;const int e1=b+LOT<n[k]?b+LOT:n[k];for(int e=b*2;e<e1*2;e++){const int v=D[k][e],u=lastOf[1-k][v],w=lastOf[k][v];if(u>x)x=u;if(w>y)y=w;}need[k*2][g]=x;need[k*2+1][g]=y;}}
/* Steps s0..s1 of the fall. force: xyz per point, or 0. */
EXPORT("fall") void fall(int s0,int s1,int N,float*restrict p,float*restrict q,const float*restrict w,int nL,const int*restrict E,const double*restrict L,int nB,const int*restrict B,const double*restrict BL,int iterations,double stretch,double bend,double gravity,double gap,double friction,const double*restrict force,
  const float*f,int X,int Y,int Z,double s,double ox,double oy,double oz,double self,const int*start,const int*nb,int*head,int*next,int*key,int bits,u8*seen,int marks){const Field S={f,X,Y,Z,s,{ox,oy,oz},seen,marks-1};
 /* Round after round of the threads, each a little behind the one before it: several hands work at several rounds at once, and every thread is still pulled after all those that were pulled before it. need: how far the round before (and
    the one before that) must have come before a lot of LOT threads may be pulled. */
 _Atomic int*const done=iterations*2<=64?rounds:0;const int ahead=hands()&&done&&iterations>1&&nL>1500&&(nL+nB)/LOT+2<LOTS&&N<PLACES;if(ahead){upward((int*)E,(double*)L,nL,N);following(E,nL,B,nB,N);}
 for(int t=s0;t<s1;t++){if(ahead)for(int r=0;r<iterations*2;r++)done[r]=0;for(int i=0;i<N;i++){if(!w[i])continue;for(int c=0;c<3;c++){const int o=i*3+c;const double v=((double)p[o]-q[o])*.90;q[o]=p[o];p[o]=(float)(p[o]+(v+(c==1?-gravity:0)+(force?force[o]:0)));}}
  if(ahead)share(iterations*2,1,^(int from,int to){for(int r=from;r<to;r++){const int k=r&1,n=k?nB:nL;const int*D=k?B:E;const double*Le=k?BL:L,give=k?bend:stretch;for(int b=0,g=0;b<n;b+=LOT,g++){/* only where the two rounds before are through with these points */if(r)while(done[r-1]<need[k*2][g]);if(r>1)while(done[r-2]<need[k*2+1][g]);const int e1=b+LOT<n?b+LOT:n;for(int e=b;e<e1;e++)solve(p,w,D[e*2],D[e*2+1],Le[e],give);done[r]=e1;}done[r]=1<<30;}});
  else for(int it=0;it<iterations;it++){for(int e=0;e<nL;e++)solve(p,w,E[e*2],E[e*2+1],L[e],stretch);for(int e=0;e<nB;e++)solve(p,w,B[e*2],B[e*2+1],BL[e],bend);}
  if(self&&t%2==0)apart(p,w,N,self,start,nb,head,next,key,bits);
  const Field*const SS=&S;share(N,512,^(int from,int to){for(int i=from;i<to;i++){if(!w[i])continue;float*P=p+i*3,*Q=q+i*3;const double d=at(SS,P[0],P[1],P[2]);if(d<gap){double n[3];out(&S,P[0],P[1],P[2],n);for(int c=0;c<3;c++)P[c]=(float)(P[c]+n[c]*(gap-d));const double vx=(double)P[0]-Q[0],vy=(double)P[1]-Q[1],vz=(double)P[2]-Q[2],vn=vx*n[0]+vy*n[1]+vz*n[2];Q[0]=(float)(Q[0]+(vx-vn*n[0])*friction);Q[1]=(float)(Q[1]+(vy-vn*n[1])*friction);Q[2]=(float)(Q[2]+(vz-vn*n[2])*friction);}}});}}

/* Normals of a mesh of triangles (base.js: normals). */
EXPORT("norm") void norm(const float*restrict p,int np,const int*restrict I,int ni,float*restrict n){for(int i=0;i<np;i++)n[i]=0;
 for(int i=0;i<ni;i+=3){const int a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;const double px=p[a],py=p[a+1],pz=p[a+2],ux=p[b]-px,uy=p[b+1]-py,uz=p[b+2]-pz,vx=p[c]-px,vy=p[c+1]-py,vz=p[c+2]-pz,x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
  n[a]=(float)(n[a]+x);n[a+1]=(float)(n[a+1]+y);n[a+2]=(float)(n[a+2]+z);n[b]=(float)(n[b]+x);n[b+1]=(float)(n[b+1]+y);n[b+2]=(float)(n[b+2]+z);n[c]=(float)(n[c]+x);n[c+1]=(float)(n[c+1]+y);n[c+2]=(float)(n[c+2]+z);}
 share(np/3,1<<13,^(int from,int to){for(int i=from*3;i<to*3;i+=3){const double x=n[i],y=n[i+1],z=n[i+2];double l=root(x*x+y*y+z*z);if(!l)l=1;n[i]=(float)(x/l);n[i+1]=(float)(y/l);n[i+2]=(float)(z/l);}});}
/* Every point of the finer net is a sum of points of the coarser one (figure.js: apply). */
EXPORT("spread") void spread(int n,const int*restrict start,const int*restrict ix,const float*restrict wt,const float*restrict a,float*restrict o){for(int i=0,k=0;i<n;i++,o+=3){float x=0,y=0,z=0;for(const int e=start[i+1];k<e;k++){const float*q=a+ix[k]*3;const double w=wt[k];x=(float)(x+q[0]*w);y=(float)(y+q[1]*w);z=(float)(z+q[2]*w);}o[0]=x;o[1]=y;o[2]=z;}}
/* A cloth pulled over a form (wear-men.js: dummy): every point goes to the middle of its neighbours unless the body is in the way, forwards and backwards in turns. */
EXPORT("taut") void taut(float*restrict h,const float*restrict low,int R,int W,int times){const int N=R*W;for(int t=0;t<times;t++){const int d=t&1?-1:1;int i=t&1?N-1:0;for(int q=0;q<N;q++,i+=d){const int r=i/W,c=i-r*W;const double L=c?h[i-1]:h[i+1],Q=c<W-1?h[i+1]:h[i-1],D=r?h[i-W]:h[i],U=r<R-1?h[i+W]:h[i],a=(L+Q+D+U)/4;h[i]=(float)(a>low[i]?a:low[i]);}}}
/* The threads of a falling cloth once (wear-world-straight.js: fall): springs of fixed length, then the ties that nothing may stretch. */
EXPORT("pull") void pull(float*restrict P,const int*restrict A,const int*restrict B,const float*restrict L,const float*restrict K,int n,int back,const int*restrict tA,const int*restrict tB,const double*restrict tL,const double*restrict tW,int tn){
 for(int e0=0;e0<n;e0++){const int e=back?n-1-e0:e0,a=A[e]*3,b=B[e]*3;const double dx=(double)P[b]-P[a],dy=(double)P[b+1]-P[a+1],dz=(double)P[b+2]-P[a+2];double d=root(dx*dx+dy*dy+dz*dz);if(!d)d=1e-6;const double k=K[e]*(d-L[e])/d*.5;P[a]=(float)(P[a]+dx*k);P[a+1]=(float)(P[a+1]+dy*k);P[a+2]=(float)(P[a+2]+dz*k);P[b]=(float)(P[b]-dx*k);P[b+1]=(float)(P[b+1]-dy*k);P[b+2]=(float)(P[b+2]-dz*k);}
 for(int e=0;e<tn;e++){const int a=tA[e]*3,b=tB[e]*3;const double dx=(double)P[b]-P[a],dy=(double)P[b+1]-P[a+1],dz=(double)P[b+2]-P[a+2],d2=dx*dx+dy*dy+dz*dz,l=tL[e];if(d2>l*l){const double d=root(d2),k=(d-l)/d,wa=tW[e]*k,wb=(1-tW[e])*k*.9;P[b]=(float)(P[b]-dx*wb);P[b+1]=(float)(P[b+1]-dy*wb);P[b+2]=(float)(P[b+2]-dz*wb);if(wa){P[a]=(float)(P[a]+dx*wa);P[a+1]=(float)(P[a+1]+dy*wa);P[a+2]=(float)(P[a+2]+dz*wa);}}}}
/* The same for the nets of wear-caps.js (fall), in doubles; k below 0: a bend, which only pushes apart. */
EXPORT("knit") void knit(double*restrict p,const int*restrict E,const double*restrict L,const double*restrict K,const float*restrict W,int M,int times){for(int n=0;n<times;n++)for(int e=0;e<M;e++){const int a=E[e*2],b=E[e*2+1];const double wa=W[a],wb=W[b];if(!(wa+wb))continue;double*x=p+a*3,*y=p+b*3;const double dx=y[0]-x[0],dy=y[1]-x[1],dz=y[2]-x[2];double d=root(dx*dx+dy*dy+dz*dz),k=K[e];if(!d)d=1e-6;if(k<0){if(d>=L[e])continue;k=-k;}
 const double f=k*(d-L[e])/d/(wa+wb);x[0]+=dx*f*wa;x[1]+=dy*f*wa;x[2]+=dz*f*wa;y[0]-=dx*f*wb;y[1]-=dy*f*wb;y[2]-=dz*f*wb;}}

/* ---- chance that changes slowly from place to place: noise2 and noise3 of base.js. t: the table, m: its side less one ---- */
static inline double cloud(const float*t,int m,double x,double y){const int n=m+1;const double a=__builtin_floor(x),b=__builtin_floor(y);double u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const int i=(int)a&m,j=(int)b&m,k=(i+1)&m,l=(j+1)&m;return(t[j*n+i]*(1-u)+t[j*n+k]*u)*(1-v)+(t[l*n+i]*(1-u)+t[l*n+k]*u)*v;}
static __attribute__((noinline)) double cloud3(const float*t,int m,double x,double y,double z){const double k=__builtin_floor(z),f=z-k,s=f*f*(3-2*f);return cloud(t,m,x+k*17.17,y+k*31.7)*(1-s)+cloud(t,m,x+(k+1)*17.17,y+(k+1)*31.7)*s;}
static inline double ramp(double a,double b,double v){const double t=lim((v-a)/(b-a),0,1);return t*t*(3-2*t);}
// Math.hypot as V8 does it.
static inline double hyp(double x,double y,double z){x=mag(x);y=mag(y);z=mag(z);const double m=top(top(x,y),z),w[3]={x,y,z};if(m==0)return 0;double s=0,c=0;for(int i=0;i<3;i++){const double n=w[i]/m,e=n*n-c,p=s+e;c=(p-s)-e;s=p;}return root(s)*m;}

/* The colour of every point of the face as a change of the base colour (face.js, tint: the same lines in the same order). M: what is known of the point on the standard head, KNOWN numbers each (face.js, packed); W: the sine of
   its place across; at: its number on the figure; q: what this sitter is like. */
#define KNOWN 20
EXPORT("tint") void tint(int N,const float*restrict M0,const double*restrict W,const int*restrict at,const float*restrict fold,const float*restrict t,int m,const double*restrict q,float*restrict c){
 const double wind=q[0],late=q[1],ruddy=q[2],old=q[3],lean=q[4],formed=q[5],bs=q[6],dark=q[7],blood=q[8],ajar=q[9],pa=q[17];const int child=q[10]!=0,girl=q[11]!=0,hat=q[12]!=0,paint=q[13]!=0;
 share(N,512,^(int from,int to){const float*M=M0+from*KNOWN;for(int e=from;e<to;e++,M+=KNOWN){const double x=M[0],y=M[1],z=M[2],cheek=M[3],nose=M[4],ear=M[5],chin=M[6],fore=M[7],temple=M[8],socket=M[9],lid=M[10],rim=M[11],tear=M[12],neck=M[13],beard=M[14],lip=M[15],low=M[16],seam=M[17],in=M[18],hole=M[19],ax=mag(x),fo=fold[at[e]];double C[3]={1,1,1};
#define BY(R,G,B,K) do{const double k_=(K);if(!(k_<=0)){C[0]*=1+((R)-1)*k_;C[1]*=1+((G)-1)*k_;C[2]*=1+((B)-1)*k_;}}while(0)
  const double n1=cloud3(t,m,x*3.1+9,y*3.1,z*3.1),n2=cloud3(t,m,x*9+3,y*9,z*9),n3=cloud3(t,m,x*26,y*26+5,z*26),patch=.65+.7*n1;
  BY(1.07,1.05,1.0,(n1-.5)*.8);BY(1.0,.90,.88,(n2-.45)*.55);BY(.95,.93,.93,(n3-.5)*(.25+.5*wind+.4*late));
  if(cheek)BY(1.03,.76,.73,cheek*(.18+.76*ruddy)*patch);if(nose)BY(1.03,.80,.77,nose*(.18+.55*ruddy+.28*wind)*(child?.45:.8));if(ear)BY(1.02,.70,.66,ear*(.45+.35*ruddy));if(chin)BY(1.02,.82,.80,chin*(.20+.45*ruddy));
  if(fore)BY(1.03,1.04,1.01,fore*.5);if(temple)BY(.93,.95,1.0,temple*.55);if(socket)BY(.86,.77,.78,socket*(.16+.46*old+.14*lean));if(lid)BY(.95,.82,.80,lid*(.18+.3*old));if(rim)BY(.62,.46,.42,rim*(y>7.275?.72:.36));if(tear)BY(.93,.58,.53,tear*.75);
  if(wind>.02){const double face=ramp(5.7,6.0,y)*(1-.6*ramp(7.60,7.88,y+.02*W[e])*(hat?1.5:.3));BY(.90,.80,.72,wind*lim(face,0,1)*.7);if(neck>0)BY(.94,.76,.68,wind*neck*.45);}if(hat)BY(1.08,1.12,1.16,ramp(7.62,7.90,y+.02*W[e])*wind*.7);
  if(girl)BY(1.02,1.03,1.04,neck*.5);else BY(.97,.93,.90,neck*.4);
  if(bs>0&&beard>0){const double w=beard*bs;BY(.52,.585,.64,w*(1.05+.30*n2)*dark);}
  if(lip>0){const double k=blood*(.62+.55*n1+.25*n2);BY(lerp(.80,.92,low),lerp(.55,.63,low),lerp(.55,.62,low),lip*k*.9);if(paint){const double a=lip*pa;for(int i=0;i<3;i++)C[i]=lerp(C[i],q[14+i],a);}}
  if(seam||in){const double end=ramp(.235,.165,ax);BY(.42,.26,.24,seam*lerp(.16,.80,end)*(1-.9*ajar));if(ajar)BY(.80,.46,.42,in*ajar);BY(lerp(.62,.30,end),lerp(.44,.12,end),lerp(.42,.10,end),in*(1-ajar));}if(hole)BY(.42,.24,.20,hole*formed);if(fo<0)BY(.90,.82,.80,lim(-fo/.016,0,1)*.6);
  float*o=c+at[e]*3;o[0]=(float)C[0];o[1]=(float)C[1];o[2]=(float)C[2];}});}

/* ---- the head as something to comb ---- */
/* hair-women.js, headOf: how far the skin is from the middle A (then the axes right, up, front) in every direction. ring: sine and cosine round the head, W of them; rise: cosine and sine upwards, h of them. */
EXPORT("skull") void skull(const float*f,int X,int Y,int Z,double s,double ox,double oy,double oz,u8*seen,int walls,const double*A,double S,int W,int h,const double*ring,const double*rise,float*restrict o,float*restrict room){const Field G0={f,X,Y,Z,s,{ox,oy,oz},seen,walls};
 share(h,3,^(int from,int to){const Field G=G0;for(int j=from;j<to;j++){const double ce=rise[j*2],se=rise[j*2+1];for(int i=0;i<W;i++){const double x=ring[i*2]*ce,z=ring[i*2+1]*ce;double V[3];for(int k=0;k<3;k++)V[k]=A[3+k]*x+A[6+k]*se+A[9+k]*z;
  double t=se<-.45?1.35*S:2.1*S;for(int n=0;n<40;n++){const double d=at(&G,A[0]+V[0]*t,A[1]+V[1]*t,A[2]+V[2]*t);if(d<.004){const double u=t-.05;if(at(&G,A[0]+V[0]*u,A[1]+V[1]*u,A[2]+V[2]*u)<.0)break;t-=.05;continue;}t-=top(.01,d*.9);if(t<.2)break;}o[j*W+i]=(float)t;}}});
 for(int i=0;i<W*h;i++)room[i]=o[i];
 share(h,4,^(int from,int to){for(int j=from;j<to;j++)for(int i=0;i<W;i++){float v[35];int n=0;for(int a=-2;a<3;a++)for(int b=-3;b<4;b++){const int r=j+a;if(r<0||r>=h)continue;const float w=room[r*W+(i+b+W)%W];int k=n++;while(k&&v[k-1]>w){v[k]=v[k-1];k--;}v[k]=w;}const float m=v[n>>1];if(mag((double)room[j*W+i]-m)>.30*S)o[j*W+i]=m;}});}
// The wobble of the comb, as a map: NW+1 by NH+1.
EXPORT("wobble") void wobble(const float*restrict t,int m,int NW,int NH,const double*ring,const double*rise,float*restrict o0){share(NH+1,4,^(int from,int to){float*o=o0+from*(NW+1);for(int j=from;j<to;j++){const double ce=rise[j*2],y=rise[j*2+1];for(int i=0;i<=NW;i++){const double x=ring[i*2]*ce,z=ring[i*2+1]*ce;*o++=(float)((cloud3(t,m,x*4.5+11,y*4.5+5,z*4.5+7)-.5)+(cloud3(t,m,x*13+3,y*13+9,z*13+1)-.5)*.35);}}});}
/* hair-men.js, headOf: on a grid of its own (corner o, step s, X Y Z cells) the distance to the skin (bare) or, below the jaw or without a hat, to what is worn (solid), soft over the ears, and the way out. A: the place on the standard
   head (three rows of four) and the middle it is measured from. F gets four numbers a cell, D the distance alone. */
typedef struct{int f,X,Y,Z,seen,walls;}Box;
EXPORT("mane") void mane(const Box*b,double bs,double bx,double by,double bz,int hat,const double*restrict A,double ox,double oy,double oz,double s,int X,int Y,int Z,float*restrict D,float*restrict F0,float*restrict B,int*restrict ear,double*restrict soft){
 const Field G={(const float*)b[0].f,b[0].X,b[0].Y,b[0].Z,bs,{bx,by,bz},(u8*)b[0].seen,b[0].walls},H={(const float*)b[1].f,b[1].X,b[1].Y,b[1].Z,bs,{bx,by,bz},(u8*)b[1].seen,b[1].walls};const int T=X*Y;int ne=0,some[Z],*const many=some;
#define REST(r) (A[(r)*4]*u+A[(r)*4+1]*v+A[(r)*4+2]*w+A[(r)*4+3])
 share(Z,2,^(int from,int to){for(int k=from,q=from*T;k<to;k++){int ne=k*T;for(int j=0;j<Y;j++)for(int i=0;i<X;i++,q++){const double x=ox+i*s,y=oy+j*s,z=oz+k*s,m=at(&G,x,y,z),u=x-A[12],v=y-A[13],w=z-A[14];if(hat){const double h=ramp(6.45,6.75,REST(1));D[q]=(float)(h>=1?m:lerp(at(&H,x,y,z),m,h));}else D[q]=(float)at(&H,x,y,z);
  if(i&&j&&k&&i<X-1&&j<Y-1&&k<Z-1){const double r0=REST(0),r1=REST(1),r2=REST(2),ax=mag(r0),e=ramp(.50,.62,ax)*ramp(1.35,1.15,ax)*ramp(6.55,6.8,r1)*ramp(7.85,7.6,r1)*ramp(-.15,.12,r2)*ramp(1.0,.8,r2);if(e>.01){ear[ne]=q;soft[ne++]=e;}}}many[k]=ne-k*T;}});
 for(int k=0;k<Z;k++)for(int e=k*T,to=e+some[k];e<to;e++){ear[ne]=ear[e];soft[ne++]=soft[e];}
 for(int t=0;t<7;t++){for(int e=0;e<ne;e++){const int q=ear[e];B[q]=(float)(((double)D[q]*2+D[q-1]+D[q+1]+D[q-X]*1.5+D[q+X]*1.5+D[q-T]+D[q+T])/9);}for(int e=0;e<ne;e++)D[ear[e]]=(float)lerp(D[ear[e]],B[ear[e]],soft[e]);}
 share(Z,2,^(int from,int to){float*F=F0+from*T*4;for(int k=from,q=from*T;k<to;k++)for(int j=0;j<Y;j++)for(int i=0;i<X;i++,q++,F+=4){const double gx=(double)D[i<X-1?q+1:q]-D[i?q-1:q],gy=(double)D[j<Y-1?q+X:q]-D[j?q-X:q],gz=(double)D[k<Z-1?q+T:q]-D[k?q-T:q];double l=hyp(gx,gy,gz);if(!l)l=1;F[0]=D[q];F[1]=(float)(gx/l);F[2]=(float)(gy/l);F[3]=(float)(gz/l);}});}

/* ---- cloth that hangs over cloth (wear-world-draped.js, real) ---- */
// Math.round.
static inline int near1(double v){double r=__builtin_ceil(v);if(r-v>.5)r-=1;return (int)r;}
/* A mesh entered in a grid as a thin skin: in every cell of N how far the nearest point of it is, less half its thickness. been: which half cells were asked already (turn: the number of this mesh). */
EXPORT("skim") void skim(float*restrict N,int X,int Y,int Z,double s,double ox,double oy,double oz,const float*restrict p,const int*restrict I,int ni,unsigned short*restrict been,int turn){const int T=X*Y;
 for(int t=0;t<ni;t+=3){const float*A=p+I[t]*3,*B=p+I[t+1]*3,*C=p+I[t+2]*3;const double L=top(top(hyp((double)A[0]-B[0],(double)A[1]-B[1],(double)A[2]-B[2]),hyp((double)B[0]-C[0],(double)B[1]-C[1],(double)B[2]-C[2])),hyp((double)A[0]-C[0],(double)A[1]-C[1],(double)A[2]-C[2]));const int one=L<.055;int n=one?0:(int)__builtin_ceil(L/.055);if(n>12)n=12;
  for(int g=0;g<=n;g++)for(int h=0;h<=n-g;h++){double x=A[0],y=A[1],z=A[2];if(!one){const double u=(double)g/n,v=(double)h/n,w=1-u-v;x=A[0]*w+B[0]*u+C[0]*v;y=A[1]*w+B[1]*u+C[1]*v;z=A[2]*w+B[2]*u+C[2]*v;}
   const double a=(x-ox)/s,b=(y-oy)/s,c=(z-oz)/s;if(a<2||b<2||c<2||a>X-3||b>Y-3||c>Z-3)continue;unsigned short*m=been+near1(a*2)+2*X*(near1(b*2)+2*Y*near1(c*2));if(*m==turn)continue;*m=(unsigned short)turn;
   const int i0=near1(a),j0=near1(b),k0=near1(c);for(int k=k0-2;k<=k0+2;k++)for(int j=j0-2;j<=j0+2;j++){const double r=(j-b)*(j-b),f=(k-c)*(k-c);float*q=N+i0-2+X*j+T*k;for(int i=i0-2;i<=i0+2;i++,q++){const double e=root((i-a)*(i-a)+r+f)*s-.045;if(e<*q)*q=(float)e;}}}}}
/* The distances round a clothed sitter with small steps and hollows smoothed away; the true surface stays as the least. low, high: what lies further in or out counts as that far.
   y1 0: wear-world-draped.js, calm; otherwise wear-women.js, calm: only the rows y0 to y1, and single cells that count as inside while all round them is outside are taken away first. */
EXPORT("calm") void calm(float*restrict F,int X,int Y,int Z,double low,double high,int y0,int y1,int passes,float*restrict G,float*restrict sharp,short*restrict A){const int T=X*Y,N=T*Z,R=Y*Z,d3[3]={1,X,T};short*B=A+R,*at=B+R,*to=at+R;float*f=F,*g=G;
 for(int i=0;i<N;i++){f[i]=f[i]<low?(float)low:f[i]>high?(float)high:f[i];g[i]=f[i];}for(int o=0;o<R;o++){A[o]=at[o]=X;B[o]=to[o]=-1;}
 if(y1){for(int k=1;k<Z-1;k++)for(int j=y0;j<y1;j++){at[j+Y*k]=1;to[j+Y*k]=X-2;for(int i=1,q=1+X*(j+Y*k);i<X-1;i++,q++){const double a=((double)f[q-1]+f[q+1]+f[q-X]+f[q+X]+f[q-T]+f[q+T])/6;if(f[q]<a-.16)g[q]=(float)a;}}for(int i=0;i<N;i++)f[i]=g[i];}
 else{const int e=passes+1,even=f[0]==f[N-1];const float air=f[0];for(int o=0,q=0;o<R;o++)for(int i=0;i<X;i++,q++)if(!even||f[q]!=air){if(i<A[o])A[o]=i;B[o]=i;}
  for(int k=1;k<Z-1;k++)for(int j=1;j<Y-1;j++){int a=X,b=-1;for(int c=k-e<0?0:k-e;c<=(k+e>Z-1?Z-1:k+e);c++)for(int d=j-e<0?0:j-e;d<=(j+e>Y-1?Y-1:j+e);d++){const int o=d+Y*c;if(A[o]<a)a=A[o];if(B[o]>b)b=B[o];}at[j+Y*k]=a-e>1?a-e:1;to[j+Y*k]=b+e<X-2?b+e:X-2;}}
 for(int i=0;i<N;i++)sharp[i]=f[i];
 for(int t=0;t<passes;t++)for(int c=0;c<3;c++){const int d=d3[c];share(Z-2,1+16000/T,^(int from,int till){for(int k=from+1;k<=till;k++)for(int j=1;j<Y-1;j++){const int o=j+Y*k,n=to[o]-at[o]+1;const float*restrict p=f+X*o+at[o];float*restrict r=g+X*o+at[o];for(int i=0;i<n;i++)r[i]=(float)(.4*p[i]+.3*((double)p[i-d]+p[i+d]));}});float*h=f;f=g;g=h;}
 for(int i=0;i<N;i++){const float v=f[i];F[i]=sharp[i]<v?sharp[i]:v;}}
/* The nearest point of a garment (wear-women.js, tuckUnder: nearest, the same search in the same order, so that of two equally near points the same one is found). -1: none within reach.
   lo, C, D: the boxes the points are sorted into (at, list); B, bx, reach: coarser ones that tell where the garment is out of reach; no: a sheet that does not count; want: only sleeves (1), only bodies (0), or all (-1). */
typedef struct{double lo[3],C,B;int far,last,D[3],bx[3];int P,at,list,sheet,limb,reach;}Near;
EXPORT("closest") int closest(Near*restrict H,double x,double y,double z,int no,int want){const float*P=(const float*)H->P;const int*at_=(const int*)H->at,*list=(const int*)H->list,*D=H->D,*bx=H->bx;const u8*sheet=(const u8*)H->sheet,*limb=(const u8*)H->limb,*reach=(const u8*)H->reach;const double*lo=H->lo,C=H->C;
#define FL(v) ((int)__builtin_floor(v))
#define SKIP(v) (sheet[v]==no||(want>=0&&limb[v]!=want))
#define FARTHER(v) (((double)P[v*3]-x)*((double)P[v*3]-x)+((double)P[v*3+1]-y)*((double)P[v*3+1]-y)+((double)P[v*3+2]-z)*((double)P[v*3+2]-z))
 {const int a=FL((x-lo[0])/H->B)+H->far+1,b=FL((y-lo[1])/H->B)+H->far+1,c=FL((z-lo[2])/H->B)+H->far+1;if(a<0||b<0||c<0||a>=bx[0]||b>=bx[1]||c>=bx[2]||!reach[a+bx[0]*(b+bx[1]*c)])return -1;}
 const int i0=FL((x-lo[0])/C),j0=FL((y-lo[1])/C),k0=FL((z-lo[2])/C),last=H->last;
 if(last>=0&&!SKIP(last)){double best=FARTHER(last);int b=last;if(best<.06){
  if(i0>=0&&j0>=0&&k0>=0&&i0<D[0]&&j0<D[1]&&k0<D[2]){const int c=i0+D[0]*(j0+D[1]*k0);for(int q=at_[c];q<at_[c+1];q++){const int v=list[q];if(SKIP(v))continue;const double d=FARTHER(v);if(d<best){best=d;b=v;}}}
  const double r=root(best)+1e-6;const int a0=FL((x-r-lo[0])/C),a1=FL((x+r-lo[0])/C),b0=FL((y-r-lo[1])/C),b1=FL((y+r-lo[1])/C),c0=FL((z-r-lo[2])/C),c1=FL((z+r-lo[2])/C);
  for(int k=c0<0?0:c0;k<=(c1<D[2]-1?c1:D[2]-1);k++){const double zk=lo[2]+k*C,dz=z<zk?zk-z:z>zk+C?z-zk-C:0;for(int j=b0<0?0:b0;j<=(b1<D[1]-1?b1:D[1]-1);j++){const double yj=lo[1]+j*C,dy=y<yj?yj-y:y>yj+C?y-yj-C:0,dd=dz*dz+dy*dy;if(dd>best)continue;
   for(int i=a0<0?0:a0;i<=(a1<D[0]-1?a1:D[0]-1);i++){const double xi=lo[0]+i*C,dx=x<xi?xi-x:x>xi+C?x-xi-C:0;if(dd+dx*dx>best)continue;const int c=i+D[0]*(j+D[1]*k);for(int q=at_[c];q<at_[c+1];q++){const int v=list[q];if(SKIP(v))continue;const double e=FARTHER(v);if(e<best){best=e;b=v;}}}}}
  return H->last=b;}}
 double best=.12;int b=-1;for(int r=0;r<4;r++){if(b>=0&&best<((r-1)*C)*((r-1)*C))break;for(int k=k0-r<0?0:k0-r;k<=(k0+r<D[2]-1?k0+r:D[2]-1);k++)for(int j=j0-r<0?0:j0-r;j<=(j0+r<D[1]-1?j0+r:D[1]-1);j++){const int face=k-k0==r||k0-k==r||j-j0==r||j0-j==r;for(int i=i0-r;i<=i0+r;i+=face||!r?1:2*r){if(i<0||i>=D[0])continue;const int c=i+D[0]*(j+D[1]*k);
  for(int q=at_[c];q<at_[c+1];q++){const int v=list[q];if(SKIP(v))continue;const double e=FARTHER(v);if(e<best){best=e;b=v;}}}}}
 if(b>=0)H->last=b;return b;}

/* ---- the loom (fabric.js): every pixel of a woven tile, as the lines there say ---- */
/* As a Uint8ClampedArray takes a number: the nearest, of two equally near ones the even one. */
static inline u8 tone(double v){return v<=0?0:v>=255?255:(u8)__builtin_rint(v);}
typedef struct{double EP,PP,waver,rise,nap,felt,lump,slub,grain,cloud,shade,relief,face,faceW,dye,ink,ragged,sheen,ur,ug,ub,g0,g1,g2;int w,h,bn,coarseU,coarseV,sx,sy,x1,y1,x2,y2,x3,y3,S,PAD;
 int bt,A,B,gr,cl,so,sv,su,fe,na,lu,picture,figure,M,H;}Loom;
EXPORT("weave") void weave(const Loom*restrict L){const int w=L->w,h=L->h,S=L->S,Q=S-1,PAD=L->PAD,bn=L->bn,cu=L->coarseU,x1=L->x1,x2=L->x2,x3=L->x3,sx=L->sx;const u8*bt=(const u8*)L->bt,*pic=(const u8*)L->picture,*fig=(const u8*)L->figure;u8*restrict M=(u8*)L->M;unsigned*restrict H=(unsigned*)L->H;
 const float*A=(const float*)L->A,*B=(const float*)L->B,*gr=(const float*)L->gr,*cl=(const float*)L->cl,*so=(const float*)L->so,*sv=(const float*)L->sv,*su=(const float*)L->su,*fe=(const float*)L->fe,*na=(const float*)L->na,*lu=(const float*)L->lu;
 const double EP=L->EP,waver=L->waver,rise=L->rise,nap=L->nap,felt=L->felt,lump=L->lump,slub=L->slub,grain=L->grain,cloud=L->cloud,shade=L->shade,relief=L->relief,face=L->face,faceW=L->faceW,dye=L->dye,ink=L->ink,ragged=L->ragged,sheen=L->sheen,ur=L->ur,ug=L->ug,ub=L->ub;
 share(h,1+16000/w,^(int from,int to){for(int y=from,o=from*w;y<to;y++){const int vy=h-1-y;const double v=(vy+.5)*L->PP/h;const int j=FL(v);const double b=v-j,pv=L->coarseV?1-(2*b-1)*(2*b-1):.72;const int row=(j%bn)*bn,k1=((y+L->y1)&Q)*S,k2=((y+L->y2)&Q)*S,k3=(((y>>L->sy)+L->y3)&Q)*S,kv=(y&Q)*S,ku=((j*29+L->y3)&Q)*S;const float*b0=B+(j+PAD)*3;
  for(int x=0;x<w;x++,o++){const double u0=(x+.5)*EP/w,e0=u0-FL(u0),c3=cl[k3+(((x>>sx)+x3)&Q)];int i=FL(u0);const int up=bt[row+i%bn];double pa=(float)(cu?1-(2*e0-1)*(2*e0-1):.72);
   if(waver){const double u=(x+.5)*EP/w+waver*c3*(cu?1:.5);i=FL(u);if(cu){const double a=u-i;pa=1-(2*a-1)*(2*a-1);}}
   const double hi=up?pa*(.62+.38*pv)+rise:pv*(.62+.38*pa)-rise,s=up?sv[kv+((i*31+x2)&Q)]:su[ku+(x&Q)],g=gr[k1+((x+x1)&Q)],n=(nap?nap*na[k2+((x+x2)&Q)]:0)+(felt?felt*fe[k2+((x+x2)&Q)]:0)+(lump?lump*lu[k1+((x+x1)&Q)]:0);
   double R,G,W,inked=1;if(pic){int q=o;if(ragged){const int dx=near1(ragged*(g*.55+s*.35)),dy=near1(ragged*so[k2+((x+x1)&Q)]*.6);q=((y+dy+h)%h)*w+((x+dx+w)%w);}R=pic[q*4];G=pic[q*4+1];W=pic[q*4+2];if(ink){inked=(mag(R-L->g0)+mag(G-L->g1)+mag(W-L->g2))/170;if(inked>1)inked=1;}}
   else{const float*a=A+(i+PAD)*3;if(up){R=a[0]+((double)b0[0]-a[0])*faceW;G=a[1]+((double)b0[1]-a[1])*faceW;W=a[2]+((double)b0[2]-a[2])*faceW;}else{R=b0[0]+((double)a[0]-b0[0])*face;G=b0[1]+((double)a[1]-b0[1])*face;W=b0[2]+((double)a[2]-b0[2])*face;}}
   double t=1+shade*(hi-.62)+slub*s*.6+grain*g+n+cloud*c3,z=hi*relief+slub*s+n*1.6+grain*g;
   if(fig){const double f=fig[o]/255.;t+=sheen*(f-.35)+(f>.5?su[ku+(x&Q)]:s)*.02;z+=f*.35;}if(ink)t+=ink*so[k2+((x+x1)&Q)]*inked;
   double p=dye*(.35+.32*c3+.35*s)*(.22+(R+G+W)*.00105);p=p<0?0:p>.6?.6:p;u8*m=M+o*4;m[0]=tone((R+(ur-R)*p)*t);m[1]=tone((G+(ug-G)*p)*t);m[2]=tone((W+(ub-W)*p)*t);m[3]=255;
   z=(.16+z*.62)*255;const unsigned q=z<0?0:z>255?255:(unsigned)z;H[o]=0xff000000u|q<<16|q<<8|q;}}});}
/* fabric.js, blur: a box blur that wraps round the edges of a square of S, over rx to each side and ry up and down. a is changed in place; b: room of the same size, s: a row. */
EXPORT("smear") void smear(float*restrict a,float*restrict b,float*restrict s,int S,int rx,int ry,int times){const int Q=S-1;for(int t=0;t<times;t++){
 if(rx){const double k=1./(2*rx+1);for(int y=0;y<S;y++){const float*p=a+y*S;float*o=b+y*S;double v=0;for(int i=-rx;i<=rx;i++)v+=p[i&Q];for(int x=0;x<S;x++){o[x]=(float)(v*k);v+=(double)p[(x+rx+1)&Q]-p[(x-rx)&Q];}}for(int i=0;i<S*S;i++)a[i]=b[i];}
 if(ry){const double k=1./(2*ry+1);for(int x=0;x<S;x++)s[x]=0;for(int i=-ry;i<=ry;i++){const float*p=a+(i&Q)*S;for(int x=0;x<S;x++)s[x]=(float)((double)s[x]+p[x]);}for(int y=0;y<S;y++){float*o=b+y*S;const float*p=a+((y+ry+1)&Q)*S,*q=a+((y-ry)&Q)*S;for(int x=0;x<S;x++){o[x]=(float)(s[x]*k);s[x]=(float)(s[x]+((double)p[x]-q[x]));}}for(int i=0;i<S*S;i++)a[i]=b[i];}}}

/* The same numbers to the last bit (steps.js, equal)? n: how many of four bytes each. */
EXPORT("same") int same(const int*a,const int*b,int n){int i=0;for(;i+16<=n;i+=16){const V d=wasm_v128_or(wasm_v128_or(wasm_v128_xor(wasm_v128_load(a+i),wasm_v128_load(b+i)),wasm_v128_xor(wasm_v128_load(a+i+4),wasm_v128_load(b+i+4))),wasm_v128_or(wasm_v128_xor(wasm_v128_load(a+i+8),wasm_v128_load(b+i+8)),wasm_v128_xor(wasm_v128_load(a+i+12),wasm_v128_load(b+i+12))));if(wasm_v128_any_true(d))return 0;}for(;i<n;i++)if(a[i]!=b[i])return 0;return 1;}

/* ---- a sitter carried along (carry.js). A net of X by Y by Z places, 1/inv apart from (ox, oy, oz), says how far everything near a place moves; four numbers to a place. Beyond the net the last cell goes on as it is. */
typedef struct{int X,Y,Z;float ox,oy,oz,inv;}Net;
static inline V cell(const Net*N,const float*p,int*q){const float a=(p[0]-N->ox)*N->inv,b=(p[1]-N->oy)*N->inv,c=(p[2]-N->oz)*N->inv;int i=(int)a,j=(int)b,k=(int)c;i=i<0?0:i>N->X-2?N->X-2:i;j=j<0?0:j>N->Y-2?N->Y-2:j;k=k<0?0:k>N->Z-2?N->Z-2:k;*q=(i+N->X*(j+N->Y*k))*4;return wasm_f32x4_make(a-i,b-j,c-k,0);}
static inline V between(V a,V b,V t){return wasm_f32x4_add(a,wasm_f32x4_mul(wasm_f32x4_sub(b,a),t));}
static inline V asked(const Net*N,const float*D,const float*p){int q;const V f=cell(N,p,&q),u=wasm_i32x4_shuffle(f,f,0,0,0,0),v=wasm_i32x4_shuffle(f,f,1,1,1,1),w=wasm_i32x4_shuffle(f,f,2,2,2,2);const int A=N->X*4,B=N->X*N->Y*4;const float*d=D+q;
 return between(between(between(wasm_v128_load(d),wasm_v128_load(d+4),u),between(wasm_v128_load(d+A),wasm_v128_load(d+A+4),u),v),between(between(wasm_v128_load(d+B),wasm_v128_load(d+B+4),u),between(wasm_v128_load(d+A+B),wasm_v128_load(d+A+B+4),u),v),w);}
/* Places turn as the neck does: T holds 65 ways of turning, 12 numbers each (three rows), from the chest to the head; w says which one a place follows, 0..1. */
EXPORT("stiff") void stiff(const Net*N,const float*restrict w,const float*restrict T,float*restrict D){const float s=1/N->inv;int q=0;for(int k=0;k<N->Z;k++)for(int j=0;j<N->Y;j++)for(int i=0;i<N->X;i++,q++){const float g=w[q]*64;int m=(int)g;if(m>63)m=63;const float t=g-m;const float*a=T+m*16;const V x=wasm_f32x4_splat(N->ox+i*s),y=wasm_f32x4_splat(N->oy+j*s),z=wasm_f32x4_splat(N->oz+k*s),tt=wasm_f32x4_splat(t);
 const V X=between(wasm_v128_load(a),wasm_v128_load(a+16),tt),Y=between(wasm_v128_load(a+4),wasm_v128_load(a+20),tt),Z=between(wasm_v128_load(a+8),wasm_v128_load(a+24),tt),O=between(wasm_v128_load(a+12),wasm_v128_load(a+28),tt);
 wasm_v128_store(D+q*4,wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(X,x),wasm_f32x4_mul(Y,y)),wasm_f32x4_add(wasm_f32x4_mul(Z,z),O)));}}
/* How far n points of the skin have moved from p to q (beyond what D says already), laid into the places round each; the fourth number counts them. */
EXPORT("strew") void strew(const Net*N,int n,const float*restrict p,const float*restrict q,const float*restrict D,float*restrict R){const int M=N->X*N->Y*N->Z,A=N->X*4,B=N->X*N->Y*4;const V O=wasm_f32x4_splat(0);for(int i=0;i<M;i++)wasm_v128_store(R+i*4,O);
 for(int i=0;i<n;i++,p+=3,q+=3){int at;const V f=cell(N,p,&at);V d=wasm_f32x4_make(q[0]-p[0],q[1]-p[1],q[2]-p[2],1);if(D)d=wasm_f32x4_replace_lane(wasm_f32x4_sub(d,asked(N,D,p)),3,1);const float u=wasm_f32x4_extract_lane(f,0),v=wasm_f32x4_extract_lane(f,1),w=wasm_f32x4_extract_lane(f,2);
  for(int c=0;c<8;c++){const float g=(c&1?u:1-u)*(c&2?v:1-v)*(c&4?w:1-w);float*o=R+at+(c&1?4:0)+(c&2?A:0)+(c&4?B:0);wasm_v128_store(o,wasm_f32x4_add(wasm_v128_load(o),wasm_f32x4_mul(d,wasm_f32x4_splat(g))));}}}
/* Places without skin take the mean of wider and wider surroundings (halves of halves, then back again), so that what is far from the skin moves softly with what is nearest. R: the net, behind it room for its halves. Adds D. */
EXPORT("melt") void melt(int X,int Y,int Z,float*restrict R,const float*restrict D){int dx[12],dy[12],dz[12];float*at[12];int L=0;dx[0]=X;dy[0]=Y;dz[0]=Z;at[0]=R;const V O=wasm_f32x4_splat(0);
 while(L<10&&(dx[L]>2||dy[L]>2||dz[L]>2)){const int x=dx[L],y=dy[L],z=dz[L],a=(x+1)>>1,b=(y+1)>>1,c=(z+1)>>1;float*f=at[L],*o=f+x*y*z*4;for(int i=0;i<a*b*c;i++)wasm_v128_store(o+i*4,O);for(int k=0;k<z;k++)for(int j=0;j<y;j++){float*r=o+a*((j>>1)+b*(k>>1))*4;for(int i=0;i<x;i++,f+=4){float*e=r+(i>>1)*4;wasm_v128_store(e,wasm_f32x4_add(wasm_v128_load(e),wasm_v128_load(f)));}}L++;dx[L]=a;dy[L]=b;dz[L]=c;at[L]=o;}
 for(int l=L;l>=0;l--){const int x=dx[l],y=dy[l],z=dz[l],a=l<L?dx[l+1]:0,b=l<L?dy[l+1]:0,c=l<L?dz[l+1]:0;float*f=at[l];const float*g=l<L?at[l+1]:0;
  for(int k=0;k<z;k++)for(int j=0;j<y;j++)for(int i=0;i<x;i++,f+=4){V v=wasm_v128_load(f);const float n=f[3];float own=n*2;if(own>1)own=1;v=n>0?wasm_f32x4_div(v,wasm_f32x4_splat(n)):O;if(own<1&&g){/* three quarters of the half it lies in, one of the next */const int i0=i>>1,j0=j>>1,k0=k>>1,i1=i&1?i0+1<a?i0+1:i0:i0?i0-1:0,j1=j&1?j0+1<b?j0+1:j0:j0?j0-1:0,k1=k&1?k0+1<c?k0+1:k0:k0?k0-1:0;
    const V q=wasm_f32x4_splat(.25f);const float*p=g+a*(j0+b*k0)*4,*r=g+a*(j1+b*k0)*4,*s=g+a*(j0+b*k1)*4,*t=g+a*(j1+b*k1)*4;V up=between(between(between(wasm_v128_load(p+i0*4),wasm_v128_load(p+i1*4),q),between(wasm_v128_load(r+i0*4),wasm_v128_load(r+i1*4),q),q),between(between(wasm_v128_load(s+i0*4),wasm_v128_load(s+i1*4),q),between(wasm_v128_load(t+i0*4),wasm_v128_load(t+i1*4),q),q),q);v=between(up,v,wasm_f32x4_splat(own));}
   wasm_v128_store(f,wasm_f32x4_replace_lane(v,3,0));}}
 if(D)for(int i=0;i<X*Y*Z;i++)wasm_v128_store(R+i*4,wasm_f32x4_add(wasm_v128_load(R+i*4),wasm_v128_load(D+i*4)));}
/* n points of s numbers each (3, or 4: a hair with its width) go along: from p to o. Returns the longest way one of every seventh went, squared. */
EXPORT("carry") float carry(const Net*N,int n,int s,const float*restrict p,const float*restrict D,float*restrict o){float most=0;for(int i=0;i<n;i++,p+=s,o+=s){const V d=asked(N,D,p);const float x=wasm_f32x4_extract_lane(d,0),y=wasm_f32x4_extract_lane(d,1),z=wasm_f32x4_extract_lane(d,2);if(s==4)wasm_v128_store(o,wasm_f32x4_add(wasm_v128_load(p),d));else{o[0]=p[0]+x;o[1]=p[1]+y;o[2]=p[2]+z;}if(!(i%7)){const float e=x*x+y*y+z*z;if(e>most)most=e;}}return most;}
/* A hair hangs from its root: on the head it turns with that (H: the last of the 65 ways of turning), and what hangs below comes along with what is above it, less and less over the length far. n hairs of K points. */
static inline float len3(V a){const V q=wasm_f32x4_mul(a,a);return __builtin_sqrtf(wasm_f32x4_extract_lane(q,0)+wasm_f32x4_extract_lane(q,1)+wasm_f32x4_extract_lane(q,2));}
EXPORT("trail") void trail(int n,int K,float far,const float*restrict H,const float*restrict p,float*restrict o){const V X=wasm_v128_load(H),Y=wasm_v128_load(H+4),Z=wasm_v128_load(H+8),O=wasm_v128_load(H+12);for(int i=0;i<n;i++){V d=wasm_f32x4_sub(wasm_v128_load(o),wasm_v128_load(p));p+=4;o+=4;for(int k=1;k<K;k++,p+=4,o+=4){
 const V a=wasm_v128_load(p),own=wasm_f32x4_sub(wasm_v128_load(o),a),all=wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(X,wasm_f32x4_splat(p[0])),wasm_f32x4_mul(Y,wasm_f32x4_splat(p[1]))),wasm_f32x4_add(wasm_f32x4_mul(Z,wasm_f32x4_splat(p[2])),O));/* how little this place turns with the head */float g=len3(wasm_f32x4_sub(own,all))/(len3(all)+.01f);if(g>1)g=1;
 d=between(own,d,wasm_f32x4_splat(g/(1+len3(wasm_f32x4_sub(a,wasm_v128_load(p-4)))/far)));wasm_v128_store(o,wasm_f32x4_add(a,d));}}}
/* The directions n follow as the shape does: by how much the plain directions of the net changed from a to b. */
EXPORT("lean") void lean(int n,const float*restrict from,const float*restrict a,const float*restrict b,float*restrict o){for(int i=0;i<n;i++)o[i]=from[i]+b[i]-a[i];}
