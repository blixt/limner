/* What a page works out once, when it opens. Part of quick-bytes.js (tools/build-kernel.cjs); the same in JavaScript stands beside each caller. */
#define EXPORT(n) __attribute__((export_name(n)))
typedef unsigned char u8;
/* The finer net of the standard body (figure.js: refine, Catmull-Clark): F faces q of three or four corners (-1: none) over N points. Out: for every new point the row start[i] .. start[i+1] of old points ix and shares wt, the finer faces out (4 corners each);
   info: new points, faces of the finer net, how many shares. add: the shares while they are still added up. room: 41 F + 7 N + 6 numbers. */
EXPORT("finer") void finer(const int*restrict q,int F,int N,int*restrict start,int*restrict ix,float*restrict wt,double*restrict add,int*restrict out,int*restrict info,int*restrict room){
 int*r=room,M=0,E=0;const int C=F*4;
#define ROOM(n) ({int*_p=r;r+=(n);_p;})
 int*fs=ROOM(F+1),*fv=ROOM(C);fs[0]=0;for(int f=0;f<F;f++){for(int k=f*4;k<f*4+4;k++)if(q[k]!=-1)fv[M++]=q[k];fs[f+1]=M;}
 int*a=ROOM(M),*b=ROOM(M),*of=ROOM(M),*next=ROOM(M),*many=ROOM(M+1),*head=ROOM(N);for(int i=0;i<N;i++)head[i]=-1;for(int i=0;i<=M;i++)many[i]=0;
 for(int f=0;f<F;f++)for(int c=fs[f];c<fs[f+1];c++){const int u=fv[c],v=fv[c+1<fs[f+1]?c+1:fs[f]],lo=u<v?u:v;int e=head[lo];while(e>=0&&!((a[e]==u&&b[e]==v)||(a[e]==v&&b[e]==u)))e=next[e];if(e<0){e=E++;a[e]=u;b[e]=v;next[e]=head[lo];head[lo]=e;}of[c]=e;many[e]++;}
 /* the faces and the edges at every point, the faces at every edge, in the order of their numbers */
 int*va=ROOM(N+1),*vf=ROOM(M),*wa=ROOM(N+1),*ve=ROOM(2*E),*ea=ROOM(E+1),*ef=ROOM(M),*slot=ROOM(N),*at=ROOM(N>E?N:E);
#define SUMS(n,A) {for(int i=0;i<(n);i++)A[i+1]+=A[i];for(int i=0;i<(n);i++)at[i]=A[i];}
 for(int i=0;i<=N;i++)va[i]=wa[i]=0;for(int i=0;i<=E;i++)ea[i]=0;for(int c=0;c<M;c++){va[fv[c]+1]++;ea[of[c]+1]++;}for(int e=0;e<E;e++){wa[a[e]+1]++;wa[b[e]+1]++;}
 SUMS(N,va)for(int f=0;f<F;f++)for(int c=fs[f];c<fs[f+1];c++)vf[at[fv[c]]++]=f;
 SUMS(N,wa)for(int e=0;e<E;e++){ve[at[a[e]]++]=e;ve[at[b[e]]++]=e;}
 SUMS(E,ea)for(int f=0;f<F;f++)for(int c=fs[f];c<fs[f+1];c++)ef[at[of[c]]++]=f;
 int w=0,row=0,from=0;for(int i=0;i<N;i++)slot[i]=-1;start[0]=0;
#define PUT(I,K) {const int _i=(I),_o=slot[_i];if(_o>=from&&ix[_o]==_i)add[_o]+=(K);else{slot[_i]=w;ix[w]=_i;add[w++]=(K);}}
#define END start[++row]=from=w;
 for(int v=0;v<N;v++){const int m=va[v+1]-va[v];int rim=0;for(int k=wa[v];k<wa[v+1];k++)if(many[ve[k]]<2)rim++;if(!m)PUT(v,1.)else if(rim){PUT(v,.75)for(int k=wa[v];k<wa[v+1];k++){const int e=ve[k];if(many[e]<2)PUT(a[e]==v?b[e]:a[e],.25/rim)}}
  else{for(int k=va[v];k<va[v+1];k++){const int f=vf[k],l=fs[f+1]-fs[f];for(int c=fs[f];c<fs[f+1];c++)PUT(fv[c],1./(double)(m*m*l))}for(int k=wa[v];k<wa[v+1];k++){PUT(a[ve[k]],1./(double)(m*m))PUT(b[ve[k]],1./(double)(m*m))}PUT(v,(double)(m-3)/m)}END}
 for(int e=0;e<E;e++){if(many[e]<2){PUT(a[e],.5)PUT(b[e],.5)}else{PUT(a[e],.25)PUT(b[e],.25)for(int k=ea[e];k<ea[e+1];k++){const int f=ef[k],l=fs[f+1]-fs[f];for(int c=fs[f];c<fs[f+1];c++)PUT(fv[c],.25/l)}}END}
 for(int f=0;f<F;f++){for(int c=fs[f];c<fs[f+1];c++)PUT(fv[c],1./(fs[f+1]-fs[f]))END}
 for(int i=0;i<w;i++)wt[i]=(float)add[i];
 for(int f=0,o=0;f<F;f++)for(int c=fs[f];c<fs[f+1];c++){out[o++]=fv[c];out[o++]=N+of[c];out[o++]=N+E+f;out[o++]=N+of[c>fs[f]?c-1:fs[f+1]-1];}
 info[0]=N+E+F;info[1]=M;info[2]=w;}
