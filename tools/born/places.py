"""How full the cheeks are, how broad the jaw and the temples, how high the forehead stands. The hundred scans have a mean face that is three millimetres fuller all over the cheeks and the jaw than the average of 5443 people of European descent (Matthews 2021), a skull a centimetre broader than the tables (it was scanned under a cap), and a forehead that falls back.
places.json has where some fifty places of that average face lie, for men and for women. The mean man (man.py) and the mean woman (woman.py) are led there: what is between the places goes along, eyes, nose, lips and chin stay."""
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from grow import *
S_=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'places.json')))
_inv=np.full(20000,-1);_inv[ix]=np.arange(len(ix));_Q=np.fromfile('dump/quads.bin','<u4').reshape(-1,4).astype(int);_Q=_inv[_Q[(_Q<BODY).all(1)]];_Q=_Q[(_Q>=0).all(1)]
def normals(V):
    n=np.zeros_like(V);c=np.cross(V[_Q[:,2]]-V[_Q[:,0]],V[_Q[:,3]]-V[_Q[:,1]])
    for k in range(4):np.add.at(n,_Q[:,k],c)
    n/=np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None];return n if n[LM['prn'],2]>0 else -n
STAY='ex en ps pi n mb g prn al sn ls sto li ch cph sl pg gn v op nv nl th th2 nw'.split()
def lay(V,P,sex,show=False):
    """V: the points in mm (setup() of grow.py), P: its marks -> V led to the places"""
    at=np.array(S_['at']);i=np.array([int(np.argmin(np.where(skin,np.linalg.norm(rest-a,axis=1),9))) for a in at]);N=normals(V);t=((np.array(S_[sex])-V[i])*N[i]).sum(1);t=np.clip(t,-7,9)
    A=[V[i]];D=[t[:,None]*N[i]];w=[np.full(len(i),2.)]
    say=lambda q:M_[q]['smooth'][sex][-1]
    A.append(np.array([P[q] for q in STAY]));D.append(np.zeros((len(STAY),3)));w.append(np.array([.0 if q in('ex','en','ps','pi','al','ch','ls','li','sto','prn','sn') else 2. for q in STAY]))
    side=[(P['eu'],say('eu_eu')/2-P['eu'][0]),(P['ft'],say('ft_ft')/2-P['ft'][0])]+[(P[q],say('t_t')/2-P['t'][0]) for q in('t','sa','sba','pra','pa')]
    A.append(np.array([p for p,_ in side]));D.append(np.array([[d,0,0] for _,d in side]));w.append(np.full(len(side),.5))
    top=max(range(len(i)),key=lambda k:at[k][1]-9*(at[k][0]>.2));A.append(P['tr'][None]);D.append(np.array([[0,0,.8*max(0,t[top])]]));w.append(np.array([4.]))
    A,D,w=np.vstack(A),np.vstack(D),np.concatenate(w);A=np.vstack([A,A*[-1,1,1]]);D=np.vstack([D,D*[-1,1,1]]);w=np.r_[w,w];A+=np.random.default_rng(1).normal(0,.01,A.shape)
    K=-np.linalg.norm(A[:,None]-A[None],axis=2);O=np.c_[np.ones(len(A)),A];m=len(A);c=np.linalg.solve(np.block([[K-np.diag(w),O],[O.T,np.zeros((4,4))]]),np.vstack([D,np.zeros((4,3))]))
    X=-np.linalg.norm(V[:,None]-A[None],axis=2)@c[:m]+np.c_[np.ones(len(V)),V]@c[m:];X*=smooth(585,625,V[:,1])[:,None]*np.where(ix<BODY,1,0)[:,None]
    if show:t2=((np.array(S_[sex])-(V+X)[i])*N[i]).sum(1);print(sex,'from the places before %.1f, after %.1f mm; moved at most %.1f'%(np.abs(t).mean(),np.abs(t2).mean(),np.linalg.norm(X,axis=1).max()),' eyes %.2f lips %.2f'%(max(np.linalg.norm(X[LM[q]]) for q in('ex','en','ps','pi')),max(np.linalg.norm(X[LM[q]]) for q in('ch','ls','li'))))
    return V+X
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
