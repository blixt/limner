"""heads.npz -> grow/final.npz: the two warped heads mixed, the brow of small children smooth, the balls of the eyes rigid and as big as they are, the lids on them. Then as a few shapes with factors (SVD), int8."""
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lm2 import *
from canthus import canthus
import json,scipy.sparse as sp
g=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'growth.json')));AG=g['ages'];Z=np.load('grow/heads.npz');MIX=[.5,.5,.5,.5,.5,.45,.38,.28,.15,.05,0];SOFT=[1,.9,.75,.6,.4,.25,.1,0,0,0,0]
NECK=[1,1,1,1,1,.9,.75,.55,.3,.1,0] # under the skull a child has a child's neck, which no measure says and a warp of a grown one does not give
VA=Z['V'];from scipy.spatial import cKDTree as _K
_e=np.isin(ix,np.load('reg.npz')['ear'])&(ix<BODY);EAR=[_K(v[_e]).query(v)[0] for v in VA] # the ear is the measured one alone: on the kit's heads its points lie otherwise
n=len(ix);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def part(s,k):
    v=VA[s];jaw=sm(690,655,v[:,1])*sm(14,34,np.abs(v[:,0]))*sm(20,50,v[:,2]);w=MIX[k]*(1-.5*jaw);sq=v[:,1]+.38*(v[:,2]-40);w=np.maximum(w,NECK[k]*sm(675,610,sq)*sm(130,70,v[:,2]))*sm(2,14,EAR[s]);return w[:,None]      # the kit's children have the jaws of a hamster
H=np.array([[Z['grown'][s][k]*(1-part(s,k))+Z['kit'][s][k]*part(s,k) for k in range(11)] for s in(0,1)]);sk=np.where(ix<BODY)[0]
# neighbours on the coarse net
nb={};
for q in Q0:
    q=[inv[int(v)] for v in q if v>=0 and int(v) in inv and int(v)<BODY]
    for a in range(len(q)):
        if len(q)>2:nb.setdefault(q[a],set()).update((q[a-1],q[(a+1)%len(q)]))
r_=[i for i in nb for _ in nb[i]];c_=[j for i in nb for j in nb[i]];w_=[1/len(nb[i]) for i in nb for _ in nb[i]];L=sp.csr_matrix((w_,(r_,c_)),shape=(n,n))
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
Hd=json.load(open(D+'helpers.json'))['helpers'];pos={int(v):i for i,v in enumerate(ix)}
from places import normals as normals_,LM
KIDS=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'places.json')));KP=np.array([int(np.argmin(np.where((ix<BODY),np.linalg.norm(rest-a,axis=1),9))) for a in KIDS['at']]);KM=[LM[q] for q in KIDS['kids']['marks']] if 'kids' in KIDS else []
def led(P,s,k):
    """The warp knows fifty-five measures; between them it left cheeks too hollow and a chin too square for a child. So every age is led to the average face of that age (places.json, "kids": by so much along the normal at the places; marks up and forward), smoothly, and the eyes sit as low as a child's do."""
    K_=KIDS['kids'];t=np.array(K_['MF'[s]][k])/10;m=np.array(K_['marks'+'MF'[s]][k])/10;N=normals_(P);A=[P[KP]];D=[t[:,None]*N[KP]];w=[np.full(len(KP),2.)]
    d=np.c_[np.zeros(len(KM)),m[:,0],np.clip(m[:,1],-3.5,3.5)];q=K_['marks'];d[q.index('n'),2]=0;d[q.index('gn'),2]=0;A.append(P[KM]);D.append(d);w.append(np.full(len(KM),.5));e=(d[q.index('en')]+d[q.index('ex')])/2;lid=[LM['ps'],LM['pi'],LM['orb']];A.append(P[lid]);D.append(np.array([e,e,e*[1,.8,.5]]));w.append(np.full(3,.5))
    far=[LM[q] for q in('t','sa','sba','pra','pa','op','v','eu','nv','th','th2')];A.append(P[far]);D.append(np.zeros((len(far),3)));w.append(np.full(len(far),1.))
    A,D,w=np.vstack(A),np.vstack(D),np.concatenate(w);A=np.vstack([A,A*[-1,1,1]]);D=np.vstack([D,D]);D[len(D)//2:,0]*=-1;w=np.r_[w,w];A=A+np.random.default_rng(1).normal(0,.01,A.shape)
    R_=-np.linalg.norm(A[:,None]-A[None],axis=2);O_=np.c_[np.ones(len(A)),A];c=np.linalg.solve(np.block([[R_+np.diag(w),O_],[O_.T,np.zeros((4,4))]]),np.vstack([D,np.zeros((4,3))]));X=-np.linalg.norm(P[:,None]-A[None],axis=2)@c[:len(A)]+np.c_[np.ones(len(P)),P]@c[len(A):]
    return P+X*(sm(P[LM['gn'],1]-22,P[LM['gn'],1]-4,P[:,1])*sm(P[LM['t'],2]-25,P[LM['t'],2]+5,P[:,2])*np.where(ix<BODY,1,0))[:,None]
rings=[[inv[v] for v in R[k] if v in inv] for k in range(len(R))]
left=set(i for r in rings[4:] for i in r)
mirr={}
from scipy.spatial import cKDTree
kd=cKDTree(rest);mi=kd.query(rest*[-1,1,1])[1]
for s in(0,1):
    V0=VA[s]
    for k in range(11):
        P=H[s][k].copy()
        if SOFT[k]:
            ex,en=P[2317],P[2362];e=(ex+en)/2;f=np.linalg.norm(ex-en)/25   # one eye long = 25
            X=np.abs(P[:,0]);dy=(P[:,1]-e[1])/f;d=np.hypot((X-e[0])/f/15.5,dy/8.5)      # an ellipse round the lids stays
            m=sm(1.0,1.45,d)*sm(3,8,dy)*sm(48,34,dy)*sm(62,48,X/f)*(P[:,2]>70)
            m=np.where(ix<BODY,m,0)*SOFT[k]
            # not the root of the nose below the eyes; the hollows by it, a little
            m=np.maximum(m,np.where(ix<BODY,.7*SOFT[k]*sm(1.0,1.45,d)*sm(-22,-12,dy)*sm(8,2,dy)*sm(9,14,X/f)*sm(45,34,X/f)*(P[:,2]>70),0))[:,None]
            # full cheeks: no hollow beside the mouth and none along the jaw
            ch,st=P[2677],P[523];q=np.hypot(X/(ch[0]*1.02),(P[:,1]-st[1])/(12*f));m2=np.where(ix<BODY,SOFT[k]*sm(1.0,1.35,q)*sm(ch[0]*.55,ch[0]*.95,X)*sm(P[343,1]+2,P[343,1]-6,P[:,1])*(P[:,2]>P[4291,2]-6)*sm(P[1796,1]-14,P[1796,1]-4,P[:,1]),0)[:,None];m=np.maximum(m,m2)
            for _ in range(22):P=P*(1-m*.6)+(L@P)*(m*.6)
        P=(P+P[mi]*[-1,1,1])/2
        if KM:P=led(P,s,k);P=(P+P[mi]*[-1,1,1])/2
        # all in one seat: the ear where it was, eye and ear level as they were
        def lev(Q):o=Q[3913]-Q[4291];return np.arctan2(o[1],o[2])
        an=lev(V0)-lev(P);y,z_=P[:,1]-P[4291,1],P[:,2]-P[4291,2];P[:,1]=V0[4291,1]+y*np.cos(an)+z_*np.sin(an);P[:,2]=V0[4291,2]-y*np.sin(an)+z_*np.cos(an)
        # the eyes
        r0=None
        for side,sg in(('l',1),('r',-1)):
            ids=[pos[v] for v in Hd[f'helper-{side}-eye']];jo=[pos[v] for v in Hd[f'joint-{side}-eye']];c0=V0[ids].mean(0);r0=np.linalg.norm(V0[ids]-c0,axis=1).max();T=lambda q:g['measures'][q]['smooth']['MF'[s]][k]/g['measures'][q]['smooth']['MF'[s]][-1];z=T('eye_axial_length')
            ring=np.array(rings[8]+rings[7]) if sg>0 else mi[np.array(rings[8]+rings[7])];gap=np.linalg.norm(V0[ring]-c0,axis=1)-r0;c=P[ring].mean(0)-[0,0,r0*z];cx=c0[0]*T('ipd')
            for _ in range(200):
                v=P[ring]-c;dd=np.linalg.norm(v,axis=1);e_=(dd-r0*z-gap*z);c=c+(v/dd[:,None]*e_[:,None]).mean(0)*1.2*[0,.6,1];c[0]=cx
            # the lids lie on the ball: every point near the opening goes out or in by what the edge there needs
            near=np.array([i for i in(left if sg>0 else [mi[j] for j in left])]);v=P[ring]-c;dd=np.linalg.norm(v,axis=1);need=r0*z+gap*z-dd
            cand=np.where((np.linalg.norm(P-c,axis=1)<r0*z*2.2))[0];cand=np.array([i for i in cand if i not in set(ids+jo) and ix[i]<BODY]);dm=np.linalg.norm(P[cand][:,None]-P[ring][None],axis=2);w=np.exp(-(dm/2.2)**2);a=(w@need)/np.maximum(1e-9,w.sum(1));fade=np.exp(-(dm.min(1)/5)**2);dir_=(P[cand]-c);dir_/=np.linalg.norm(dir_,axis=1)[:,None];P[cand]+=dir_*(a*fade)[:,None]
            for i in ids+jo:P[i]=c+(V0[i]-c0)*z
            if sg>0 and s==0:print(AG[k],'eye r',round(r0*z,1),'centre',c.round(1),'adult',c0.round(1),'lids moved',np.abs(need).max().round(1),'gap',gap.mean().round(2))
        H[s][k]=canthus(P)
if KM:H=np.concatenate([H,np.array([canthus(v) for v in VA])[:,None]],1);AG=[*AG,25] # at eighteen a chin has still a little to grow
F_=(H/100-rest).reshape(2*len(AG),-1);np.savez('grow/final.npz',H=H,F=F_,ages=AG);last=[len(AG)-1,2*len(AG)-1]
mu=F_[last].mean(0);X=F_-mu;U,S_,Vt=np.linalg.svd(X,full_matrices=False);print('singular',S_.round(2)[:12])
K=int(sys.argv[1]) if len(sys.argv)>1 else 8
for K in(8,12,16):
    B=Vt[:K];sc=np.abs(B).max(1)/127;Bq=np.round(B/sc[:,None]);W=X@np.linalg.pinv(Bq*sc[:,None]);e=np.linalg.norm((X-W@(Bq*sc[:,None])).reshape(2*len(AG),-1,3),axis=2)*100;print(K,'error mm mean',e.mean().round(3),'99%',np.percentile(e,99).round(2),'max',e.max().round(2))
