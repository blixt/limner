"""Carry the mean, the 100 shapes of identity and the expressions of the ICT Face Model Light over to the head of the MakeHuman net. Needs reg.npz. Writes born.npz (cm): mid net (whole displacement) and coarse cage + what the cage cannot hold."""
import sys,time;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from ring import *
from ras import *
import scipy.sparse as sp,scipy.sparse.linalg as sl
from scipy.spatial import cKDTree
G=np.load('reg.npz');Dn=G['D'];R=G['R'];t=G['t'];ok=G['ok'].copy();B=I['base'].astype(float);FI=I['F'];Bt=B@R.T+t
OFF=np.array([0,72,0.]);mid0=(S1@R0[:BODY]).astype(float)*10-OFF;QM=f('one_quads','<u4').reshape(-1,4).astype(int);NM=len(mid0);cur=mid0+Dn
q=FI[:11144];q=q[q[:,3]>=0];g=np.linspace(0,1,9);uu,vv=[a.ravel() for a in np.meshgrid(g,g)];W4=np.stack([(1-uu)*(1-vv),uu*(1-vv),uu*vv,(1-uu)*vv],1)
pl=np.einsum('sk,fkc->fsc',W4,Bt[q]).reshape(-1,3);nv=normals(Bt,tris(FI[:11144]));nl=np.einsum('sk,fkc->fsc',W4,nv[q]).reshape(-1,3);nl/=np.linalg.norm(nl,axis=1,keepdims=True);nn=normals(cur,tris(QM));kd=cKDTree(pl)
i=np.where(ok)[0];d,j=kd.query(cur[i],k=16);co=np.einsum('ikc,ic->ik',nl[j],nn[i]);b=np.argmin(d+(co<.4)*9,1);jj=j[np.arange(len(i)),b];dd=d[np.arange(len(i)),b];good=(dd<.12);i=i[good];jj=jj[good]
ear=G['ear'];k=~np.isin(i,ear);i=i[k];jj=jj[k]
M_=sp.vstack([sp.csr_matrix((W4[jj%81].ravel(),(np.repeat(np.arange(len(i)),4),q[jj//81].ravel())),shape=(len(i),len(B))),sp.load_npz('ear.npz')]).tocsr();i=np.r_[i,ear]
print('places',len(i),'of',ok.sum())
adj=[set() for _ in range(NM)]
for a,b_,c,d_ in QM:
    for x,y in((a,b_),(b_,c),(c,d_),(d_,a)):adj[x].add(y);adj[y].add(x)
use=np.where(mid0[:,1]>-17.5)[0];ix=-np.ones(NM,int);ix[use]=np.arange(len(use));n=len(use);r=[];c=[];v=[]
for k in use:
    a=[ix[u] for u in adj[k] if ix[u]>=0];r+=[ix[k]]*(len(a)+1);c+=a+[ix[k]];v+=[-1/len(a)]*len(a)+[1]
Lp=sp.csr_matrix((v,(r,c)),shape=(n,n));LL=(Lp.T@Lp)
fade=np.clip((cur[:,1]+14.0)/3.8,0,1);fade=fade*fade*(3-2*fade)
w=np.zeros(NM);w[i]=1;still=(mid0[use,1]<-15.5)*50.
seenEye=np.zeros(NM,bool)
eyeM=R0[json.load(open(D+'helpers.json'))['helpers']['helper-l-eye']].mean(0)*10-OFF
ok0=G['ok'];adjseen=ok0
back=[[k for k in range(NM) if not ok0[k] and np.linalg.norm(mid0[k]-eyeM*[s,1,1])<2.3 and np.linalg.norm(mid0[k]-eyeM*[s,1,1])>1.2 and mid0[k,2]<eyeM[2]+.9] for s in(1,-1)]
sb=np.zeros(n)
for bk in back:sb[ix[bk]]=1
A_=(.02*LL+sp.diags(w[use]+1e-6+still+sb)).tocsc();lu=sl.splu(A_)
eyeV=[np.arange(21451,23021),np.arange(23021,24591)]
def carry(X):
    """a displacement of the ICT net (its own axes) on the mid net"""
    X=X@R.T;q_=np.zeros((NM,3));q_[i]=(M_@X)*fade[i,None];rhs=w[use,None]*q_[use]
    for s,bk in enumerate(back):rhs[ix[bk]]+=X[eyeV[s]].mean(0)
    o=np.zeros((NM,3));o[use]=lu.solve(rhs);return o
Id=np.stack([carry(x.astype(float)) for x in I['I']]);Ex=np.stack([carry(x.astype(float)) for x in I['X']])
eyes=np.stack([[ (x@R.T)[e].mean(0) for e in eyeV] for x in I['I']])
mean=Dn.copy()
# cage: the coarse net that gives this once refined
hc=np.where(R0[:BODY,1]>5.45)[0];Sc=S1[:,:][:,hc].tocsr();rowsum=np.asarray(abs(Sc).sum(1)).ravel()
C=[];Qc=Q0;adjc=[set() for _ in range(BODY)]
for quad in Q0:
    z=[x for x in quad if x>=0]
    for x,y in zip(z,z[1:]+z[:1]):adjc[x].add(y);adjc[y].add(x)
ic=-np.ones(BODY,int);ic[hc]=np.arange(len(hc));r=[];c=[];v=[]
for k in hc:
    a=[ic[u] for u in adjc[k] if ic[u]>=0];r+=[ic[k]]*(len(a)+1);c+=a+[ic[k]];v+=[-1/len(a)]*len(a)+[1]
Lc=sp.csr_matrix((v,(r,c)),shape=(len(hc),)*2)
wm=np.where(ok0,1.,.15);wm[rowsum<.99]=0
N_=(Sc.T@sp.diags(wm)@Sc+3e-3*Lc.T@Lc+1e-7*sp.eye(len(hc))).tocsc();lc=sl.splu(N_)
def cage(D_):x=lc.solve(Sc.T@(wm[:,None]*D_));return x,D_-Sc@x
cm,rm=cage(mean);ci=[];ri=[]
for x in Id:a,b_=cage(x);ci.append(a);ri.append(b_)
ce=[];re=[]
for x in Ex:a,b_=cage(x);ce.append(a);re.append(b_)
face=ok0&(cur[:,1]>-11)
print('mean: left beside the cage, mm: rms %.3f most %.2f'%(np.sqrt((rm[face]**2).sum(1).mean())*10,np.abs(rm[face]).max()*10))
ri=np.stack(ri);print('identity, one sd: left rms mm',np.sqrt((ri[:,face]**2).sum(2).mean(1))[:12].round(3)*10,'all together %.3f'%(10*np.sqrt((ri[:,face]**2).sum((0,2)).mean())),'of %.2f'%(10*np.sqrt((Id[:,face]**2).sum((0,2)).mean())))
for K in(20,30,40,50,60,80):print(K,'modes: left out %.3f mm'%(10*np.sqrt((Id[K:,face]**2).sum((0,2)).mean())),end=' ')
np.savez('born.npz',mean=mean,Id=Id.astype(np.float32),Ex=Ex.astype(np.float32),xn=I['xn'],hc=hc,cm=cm,ci=np.stack(ci).astype(np.float32),ce=np.stack(ce).astype(np.float32),rm=rm,ri=ri.astype(np.float32),re=np.stack(re).astype(np.float32),eyes=eyes,face=face,ok=ok0)
