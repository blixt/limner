import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from ring import *
from lm import ix,A,rest
QM=f('one_quads','<u4').reshape(-1,4).astype(int);M=Net(Q0);mid0=(S1@R0[:BODY]).astype(float)*10-np.array([0,72,0.]);NM=len(mid0)
mr=M.ring(3475,3474)[0];ms=M.ring(3419,3418)[0];mp=[[u for u in M.nb[v] if u in set(ms)][0] for v in mr];R=[mr,mp]
for _ in range(9):R.append([M.step(a,b) for a,b in zip(R[-2],R[-1])])
inv={int(v):i for i,v in enumerate(ix)}
V=(rest+A['M'])*100
for k in(5,6,7,8):
    r=[inv.get(v,-1) for v in R[k]];x=[(V[i,0].round(1),V[i,1].round(1),V[i,2].round(1),i) for i in r if i>=0];x.sort();print(k,len(r),x[:2],x[-2:],'top',max(x,key=lambda q:q[1]),'low',min(x,key=lambda q:q[1]))
for i in(2974,2996,3207,3112,2980,2995,2975,3206,2551,3930,3890,3876,3897,2552,4138,4116,4096,4442,4107,4124,3219,3198,3189,4078,3197,3186,4085,2980):print(i,V[i].round(1))
m=np.where((np.abs(V[:,0])<1)&(ix<BODY))[0];b=m[np.argsort(V[m,2])][:6];print('back',[(i,V[i].round(1)) for i in b]);t=m[np.argsort(-V[m,1])][:4];print('top',[(i,V[i].round(1)) for i in t])
s=np.where((V[:,1]>745)&(ix<BODY))[0];s=s[np.argsort(-V[s,0])][:6];print('eu',[(i,V[i].round(1)) for i in s])
