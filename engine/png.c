/* A picture as a PNG file, on several threads. Every pixel is kept as it is, so the file shows the same picture as the browser's own; it is made in about a fifth of the time and is no larger.
   Rows are filtered as the standard proposes (the smallest sum of absolute differences), the picture is cut into bands of rows that are packed side by side, each into a chunk of its own (IDAT). A band may point back into the one
   above it, so cutting costs next to nothing. The bands are the same whatever the number of threads, and so is the file. */
#include "threads.h"
#include <wasm_simd128.h>
typedef unsigned char u8;typedef unsigned short u16;typedef unsigned int u32;typedef unsigned long long u64;typedef u32 __attribute__((may_alias,aligned(1))) U4;typedef u64 __attribute__((may_alias,aligned(1))) U8;/* numbers wherever they lie among bytes */
#define EX(n) __attribute__((export_name(#n)))
#define MIN(a,b) ((a)<(b)?(a):(b))
enum{BANDS=16,HASH=14,NONE=0xffffffff,TOKENS=32768/* a block of deflate */,WINDOW=32768};
/* ------------------------------------------------------------------ CRC: eight bytes a time */
static u32 crcs[8][256];static int ready;
static void tables(void){if(ready)return;for(u32 i=0;i<256;i++){u32 c=i;for(int k=0;k<8;k++)c=c&1?0xedb88320u^c>>1:c>>1;crcs[0][i]=c;}for(int t=1;t<8;t++)for(int i=0;i<256;i++)crcs[t][i]=crcs[t-1][i]>>8^crcs[0][crcs[t-1][i]&255];ready=1;}
static u32 crc(const u8*p,int n){u32 c=~0u;for(;n>=8;n-=8,p+=8){u32 a=*(const U4*)p^c,b=*(const U4*)(p+4);c=crcs[7][a&255]^crcs[6][a>>8&255]^crcs[5][a>>16&255]^crcs[4][a>>24]^crcs[3][b&255]^crcs[2][b>>8&255]^crcs[1][b>>16&255]^crcs[0][b>>24];}for(;n--;p++)c=c>>8^crcs[0][(c^*p)&255];return~c;}
static u8*be(u8*o,u32 v){o[0]=v>>24;o[1]=v>>16;o[2]=v>>8;o[3]=v;return o+4;}
/* ------------------------------------------------------------------ Filters */
static v128_t near8(v128_t a,v128_t b,v128_t c){/* Paeth: whichever of left, up and corner lies nearest to left + up - corner */
#define HALF(w) ({v128_t A=wasm_u16x8_extend_##w##_u8x16(a),B=wasm_u16x8_extend_##w##_u8x16(b),C=wasm_u16x8_extend_##w##_u8x16(c),p=wasm_i16x8_sub(B,C),q=wasm_i16x8_sub(A,C),pa=wasm_i16x8_abs(p),pb=wasm_i16x8_abs(q),pc=wasm_i16x8_abs(wasm_i16x8_add(p,q)),l=wasm_v128_and(wasm_i16x8_le(pa,pb),wasm_i16x8_le(pa,pc));wasm_v128_bitselect(A,wasm_v128_bitselect(B,C,wasm_i16x8_le(pb,pc)),l);})
 return wasm_u8x16_narrow_i16x8(HALF(low),HALF(high));}
static int weight(v128_t d){v128_t a=wasm_u16x8_extadd_pairwise_u8x16(wasm_i8x16_abs(d));a=wasm_u32x4_extadd_pairwise_u16x8(a);return wasm_i32x4_extract_lane(a,0)+wasm_i32x4_extract_lane(a,1)+wasm_i32x4_extract_lane(a,2)+wasm_i32x4_extract_lane(a,3);}
/* One row (n bytes from r, u the row above, both with room for 16 bytes of nought before them) with the filter that leaves least; o: the kind and the n bytes. */
static void filter(const u8*r,const u8*u,int n,int bpp,u8*o){int s[5]={0,0,0,0,0};for(int i=0;i<n;i+=16){v128_t x=wasm_v128_load(r+i),a=wasm_v128_load(r+i-bpp),b=wasm_v128_load(u+i),c=wasm_v128_load(u+i-bpp);
  v128_t v=wasm_i8x16_sub(wasm_u8x16_avgr(a,b),wasm_v128_and(wasm_v128_xor(a,b),wasm_i8x16_splat(1)));s[1]+=weight(wasm_i8x16_sub(x,a));s[2]+=weight(wasm_i8x16_sub(x,b));s[3]+=weight(wasm_i8x16_sub(x,v));s[4]+=weight(wasm_i8x16_sub(x,near8(a,b,c)));}
 int k=1;for(int i=2;i<5;i++)if(s[i]<s[k])k=i;*o++=k;
 for(int i=0;i<n;i+=16){v128_t x=wasm_v128_load(r+i),a=wasm_v128_load(r+i-bpp),b=wasm_v128_load(u+i),c=wasm_v128_load(u+i-bpp),d;if(k==1)d=a;else if(k==2)d=b;else if(k==3)d=wasm_i8x16_sub(wasm_u8x16_avgr(a,b),wasm_v128_and(wasm_v128_xor(a,b),wasm_i8x16_splat(1)));else d=near8(a,b,c);d=wasm_i8x16_sub(x,d);
  if(i+16<=n)wasm_v128_store(o+i,d);else{u8 t[16];wasm_v128_store(t,d);for(int j=i;j<n;j++)o[j]=t[j-i];}}}
/* ------------------------------------------------------------------ Deflate */
typedef struct{u8*o;u64 b;int n;}Bits;
static inline void bits(Bits*w,u32 v,int n){w->b|=(u64)v<<w->n;w->n+=n;}
static inline void spill(Bits*w){*(U8*)w->o=w->b;int k=w->n>>3;w->o+=k;w->b>>=k*8;w->n&=7;}
static const u16 LB[29]={3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258},DB[30]={1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577};
static const u8 LX[29]={0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0},DX[30]={0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13},ORDER[19]={16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15};
static u8 lenOf[259];
static inline int distOf(u32 d){d--;if(d<4)return d;int l=31-__builtin_clz(d);return l*2+(d>>(l-1)&1);}
/* Lengths of a code for n signs, none longer than `most`; code: the bits as they are written, lowest first. */
static void code(const u32*f,int n,int most,u8*len,u16*out){int s[288],m=0;for(int i=0;i<n;i++){len[i]=0;if(f[i])s[m++]=i;}if(!m){len[0]=1;out[0]=0;return;}if(m==1){len[s[0]]=1;out[s[0]]=0;return;}
 for(int g=m/2;g>0;g/=2)for(int i=g;i<m;i++){int v=s[i],j=i;for(;j>=g&&(f[s[j-g]]>f[v]||(f[s[j-g]]==f[v]&&s[j-g]>v));j-=g)s[j]=s[j-g];s[j]=v;}
 u32 w[576];int up[576],depth[576],a=0,b=m,e=m;for(int i=0;i<m;i++)w[i]=f[s[i]];for(;e<2*m-1;e++){int x[2];for(int k=0;k<2;k++)x[k]=a<m&&(b>=e||w[a]<=w[b])?a++:b++;w[e]=w[x[0]]+w[x[1]];up[x[0]]=up[x[1]]=e;}
 int cnt[64]={0};depth[2*m-2]=0;for(int i=2*m-3;i>=0;i--){depth[i]=depth[up[i]]+1;if(i<m)cnt[MIN(depth[i],most)]++;}
 u32 sum=0;for(int i=1;i<=most;i++)sum+=(u32)cnt[i]<<(most-i);while(sum>1u<<most){cnt[most]--;for(int i=most-1;i>0;i--)if(cnt[i]){cnt[i]--;cnt[i+1]+=2;break;}sum--;}
 int i=0;for(int l=most;l>0;l--)for(int k=cnt[l];k--;)len[s[i++]]=l;
 u32 next[17],c=0;cnt[0]=0;for(int l=1;l<=most;l++){c=(c+cnt[l-1])<<1;next[l]=c;}for(int i=0;i<n;i++)if(len[i]){u32 v=next[len[i]]++,r=0;for(int k=len[i];k--;v>>=1)r=r<<1|(v&1);out[i]=r;}}
/* One block: the tokens t[0..m) (a byte, or length << 16 | distance with the top bit set) under a code made for them. */
static void block(Bits*w,const u32*t,int m,int last){u32 fl[288]={0},fd[30]={0},fc[19]={0};for(int i=0;i<m;i++)if(t[i]>>31){fl[257+lenOf[t[i]>>16&511]]++;fd[distOf(t[i]&65535)]++;}else fl[t[i]]++;fl[256]=1;
 u8 ll[288],ld[30],lc[19];u16 cl[288],cd[30],cc[19];code(fl,286,15,ll,cl);code(fd,30,15,ld,cd);int nl=286,nd=30;while(nl>257&&!ll[nl-1])nl--;while(nd>1&&!ld[nd-1])nd--;
 u8 all[316];u16 run[316];int n=0,r=0;for(int i=0;i<nl;i++)all[n++]=ll[i];for(int i=0;i<nd;i++)all[n++]=ld[i];
 for(int i=0;i<n;){int v=all[i],k=1;while(i+k<n&&all[i+k]==v)k++;i+=k;if(!v){while(k>=11){int q=MIN(k,138);run[r++]=18|(q-11)<<5;k-=q;}if(k>=3){run[r++]=17|(k-3)<<5;k=0;}while(k-->0)run[r++]=0;}else{run[r++]=v;k--;while(k>=3){int q=MIN(k,6);run[r++]=16|(q-3)<<5;k-=q;}while(k-->0)run[r++]=v;}}
 for(int i=0;i<r;i++)fc[run[i]&31]++;code(fc,19,7,lc,cc);int nc=19;while(nc>4&&!lc[ORDER[nc-1]])nc--;
 bits(w,last|4,3);bits(w,nl-257,5);bits(w,nd-1,5);bits(w,nc-4,4);spill(w);for(int i=0;i<nc;i++){bits(w,lc[ORDER[i]],3);spill(w);}for(int i=0;i<r;i++){int s=run[i]&31;bits(w,cc[s],lc[s]);if(s>15)bits(w,run[i]>>5,s==16?2:s==17?3:7);spill(w);}
 for(int i=0;i<m;i++){u32 v=t[i];if(v>>31){int L=v>>16&511,D=v&65535,l=lenOf[L],d=distOf(D);bits(w,cl[257+l],ll[257+l]);bits(w,L-LB[l],LX[l]);bits(w,cd[d],ld[d]);bits(w,D-DB[d],DX[d]);}else{bits(w,cl[v],ll[v]);if(w->n<33&&i+1<m&&!(t[i+1]>>31)){v=t[++i];bits(w,cl[v],ll[v]);}}spill(w);}
 bits(w,cl[256],ll[256]);spill(w);}
static inline u32 four(const u8*p){return*(const U4*)p;}
static inline u32 hash(u32 v){return v*2654435761u>>(32-HASH);}
/* What packing n bytes needs of room, whatever they are. */
static int roomFor(int n){return n+(n>>3)+4096;}
/* The bytes p[from..to), of which p[0..from) are already known to the reader, as deflate blocks. seen: 1<<HASH numbers, t: TOKENS numbers. Ends on a whole byte; last: the end of the stream. */
static u8*pack(const u8*p,int from,int to,u32*seen,u32*t,u8*o,int last){Bits w={o,0,0};for(int i=0;i<1<<HASH;i++)seen[i]=NONE;int lo=from>WINDOW?from-WINDOW:0;for(int i=lo;i+4<=from;i++)seen[hash(four(p+i))]=i;
 int i=from,m=0,miss=0;while(i<to){if(m>TOKENS-300){block(&w,t,m,0);m=0;}
  if(i+8<=to){u32 v=four(p+i),h=hash(v),c=seen[h];seen[h]=i;if(c!=NONE&&i-c<=WINDOW-262&&four(p+c)==v){int n=4,most=MIN(258,to-i);while(n+8<=most){u64 d=*(const U8*)(p+c+n)^*(const U8*)(p+i+n);if(d){n+=__builtin_ctzll(d)>>3;goto got;}n+=8;}while(n<most&&p[c+n]==p[i+n])n++;got:
    /* a short match far away costs more than its bytes */if(n>5||i-c<4096){t[m++]=1u<<31|(u32)n<<16|(i-c);int e=MIN(i+n,to-4);for(int k=i+1;k<e;k+=n>32?4:1)seen[hash(four(p+k))]=k;i+=n;miss=0;continue;}}
   /* noise: nothing is found, so it is looked for less and less often */int step=1+(miss++>>6);if(step>16)step=16;for(int k=0;k<step&&i<to;k++)t[m++]=p[i++];}
  else t[m++]=p[i++];}
 block(&w,t,m,last);if(!last){bits(&w,0,3);w.n=(w.n+7)&~7;spill(&w);*(U4*)w.o=0xffff0000u;w.o+=4;}else{w.n=(w.n+7)&~7;spill(&w);}return w.o;}
/* Bytes that png() asks for as scratch and for the file, for a picture of w x h: [0] scratch, [1] file. */
EX(pngRoom) void pngRoom(int w,int h,int*o){int row=w*4+1;o[0]=row*h+64+(w*4+64)*(BANDS+1)*2+BANDS*((4<<HASH)+4*TOKENS)+64;o[1]=roomFor(row*((h+BANDS-1)/BANDS))*BANDS+1024;}
/* px: w x h x RGBA. Without anything to see through it is written as RGB. Returns the number of bytes in `file`. */
EX(png) int png(const u8*px,int w,int h,u8*s,u8*file){tables();for(int l=3,k=0;l<259;l++){while(k<28&&l>=LB[k+1])k++;lenOf[l]=k;}
 int see=0,*see_=&see;share(h,64,^(int a,int b){v128_t all=wasm_i8x16_splat(-1);const u8*p=px+a*w*4;int n=(b-a)*w*4,i=0;for(;i+16<=n;i+=16)all=wasm_v128_and(all,wasm_v128_load(p+i));u32 v=wasm_i32x4_extract_lane(all,0)&wasm_i32x4_extract_lane(all,1)&wasm_i32x4_extract_lane(all,2)&wasm_i32x4_extract_lane(all,3);for(;i<n;i+=4)v&=*(const U4*)(p+i);if(v>>24!=255)__atomic_store_n(see_,1,__ATOMIC_RELAXED);});const int clear=see;
 int bpp=clear?4:3,n=w*bpp,row=n+1,band=(h+BANDS-1)/BANDS,wide=n+64,cap=roomFor(row*band),bands=(h+band-1)/band;u8*F=s,*lines=(u8*)(((int)(F+row*h)+63)&~63);u32*own=(u32*)(((int)(lines+wide*2*BANDS)+63)&~63);
 share(bands,1,^(int a,int b){for(int k=a;k<b;k++){u8*L[2]={lines+wide*2*k+16,lines+wide*2*k+wide+16};int y0=k*band,y1=MIN(h,y0+band);for(int q=0;q<2;q++)for(int i=-16;i<n+48;i++)L[q][i]=0;
  for(int y=y0?y0-1:0;y<y1;y++){u8*r=L[y&1],*u=L[~y&1];const u8*p=px+y*w*4;if(clear)__builtin_memcpy(r,p,n);else{int x=0;const v128_t pick=wasm_i8x16_make(0,1,2,4,5,6,8,9,10,12,13,14,-1,-1,-1,-1);for(;x+6<=w;x+=4)wasm_v128_store(r+x*3,wasm_i8x16_swizzle(wasm_v128_load(p+x*4),pick));for(;x<w;x++){r[x*3]=p[x*4];r[x*3+1]=p[x*4+1];r[x*3+2]=p[x*4+2];}}
   if(y>=y0)filter(r,u,n,bpp,F+y*row);}}});
 int size[BANDS],*size_=size;u32 A[BANDS],B[BANDS],*A_=A,*B_=B;u8*at=file+64;
 share(bands,1,^(int a,int b){for(int k=a;k<b;k++){int from=k*band*row,to=MIN(h,(k+1)*band)*row;u8*o=at+k*cap,*e=pack(F,from,to,own+k*((1<<HASH)+TOKENS),own+k*((1<<HASH)+TOKENS)+(1<<HASH),o,k==bands-1);size_[k]=e-o;
  u32 x=0,y=0;for(int i=from;i<to;){int q=MIN(to,i+5552);for(;i<q;i++){x+=F[i];y+=x;}x%=65521;y%=65521;}A_[k]=x;B_[k]=y;}});
 u32 x=1,y=0;for(int k=0;k<bands;k++){u32 len=(MIN(h,(k+1)*band)-k*band)*row;y=(y+(u64)(len%65521)*x+B[k])%65521;x=(x+A[k])%65521;}
 u8*o=file;*(U4*)o=0x474e5089;*(U4*)(o+4)=0x0a1a0a0d;o=be(o+8,13);u8*c=o;*(U4*)o=0x52444849;o=be(be(o+4,w),h);*o++=8;*o++=clear?6:2;*o++=0;*o++=0;*o++=0;o=be(o,crc(c,17));
 for(int k=0;k<bands;k++){int m=size[k]+(k?0:2)+(k==bands-1?4:0);o=be(o,m);c=o;*(U4*)o=0x54414449;o+=4;if(!k){*o++=0x78;*o++=1;}__builtin_memmove(o,at+k*cap,size[k]);o+=size[k];if(k==bands-1)o=be(o,y<<16|x);o=be(o,crc(c,m+4));}
 o=be(o,0);*(U4*)o=0x444e4549;o=be(o+4,0xae426082);return o-file;}
/* Bytes as text (base64), which is how they leave a page. Returns its length. */
EX(base64) int base64(const u8*p,int n,u8*o){const char*T="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";share(n/3,1<<16,^(int a,int b){for(int i=a;i<b;i++){u32 v=p[i*3]<<16|p[i*3+1]<<8|p[i*3+2];*(U4*)(o+i*4)=T[v>>18]|T[v>>12&63]<<8|T[v>>6&63]<<16|T[v&63]<<24;}});
 int i=n/3*3;u8*e=o+n/3*4;if(i<n){u32 v=p[i]<<16|(i+1<n?p[i+1]<<8:0);*e++=T[v>>18];*e++=T[v>>12&63];*e++=i+1<n?T[v>>6&63]:'=';*e++='=';}return e-o;}
/* Nought in n bytes. (To fill memory that threads share takes a page four times as long.) */
EX(nought) void nought(u8*o,int n){share((n+65535)>>16,16,^(int a,int b){__builtin_memset(o+((long)a<<16),0,MIN(n,b<<16)-(a<<16));});}
