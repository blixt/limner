"""The ear of the measured head. reg.py lays the head on the measured one along the normals, and that cannot find its way in the folds of an ear. So both ears are laid flat on a disc (mean value coordinates: nothing folds over), the same marks are pointed out on both (rim, inner lip of the rim, edge of the bowl, tragus, lobe, where it meets the skull), and the one disc is drawn over the other in small steps until the marks meet. Then every point of the net knows its place on the measured ear, and the hundred ways of differing come along.
Reads reg.npz and writes it again; ear.npz: the ears' points as weights over the points of the ICT net."""
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from ring import *
from ras import *
import scipy.sparse as sp,scipy.sparse.linalg as sl
from scipy.spatial import cKDTree
from scipy.sparse.csgraph import connected_components as cc
G=dict(np.load('reg.npz'));R=G['R'];t=G['t'];ok=G['ok'];earM=G['earM'];OFF=np.array([0,72,0.])
Bt=I['base'].astype(float)@R.T+t;FI=I['F'][:11144];mid0=(S1@R0[:BODY]).astype(float)*10-OFF;QM=f('one_quads','<u4').reshape(-1,4).astype(int);NM=len(mid0);cur=mid0+G['D']
S_=150.;YAW=dict(side=-1.35,back=-2.3,front=-.62)
def axes(y):c,s=np.cos(y),np.sin(y);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
CI=Bt[[6844,7125,7238,7429,7113,6758,7393]].mean(0);CM=mid0[[6446,6096,6131,6426,4179,6119,6128]].mean(0)
# --- the marks: (view, places on the measured ear, places on the net's ear), in points of a picture 1000 x 1200, 150 to the cm, its middle at CI and CM
MARKS=[
('side',[(400,250),(480,225),(555,212),(640,235),(710,290),(755,370),(772,470),(760,570),(735,670),(690,770),(630,860),(560,930),(480,985),(400,1020),(330,1030)],
        [(380,262),(440,247),(500,242),(580,258),(660,297),(710,370),(732,460),(726,560),(700,650),(655,735),(600,805),(540,875),(480,930),(430,965),(375,972)]),
('side',[(388,440),(400,370),(418,318),(480,274),(568,258),(640,276),(705,335),(735,400),(748,480)],
        [(360,440),(368,385),(388,340),(430,297),(500,280),(560,290),(620,318),(660,375),(676,450)]),
('side',[(470,475),(510,488),(560,515),(597,570),(608,630),(600,690),(570,738),(510,770),(450,787),(400,799),(350,812)],
        [(470,440),(520,445),(562,475),(580,530),(585,590),(578,640),(550,695),(500,740),(455,772),(420,790),(395,806)]),
('side',[(362,600),(358,640),(343,695),(322,742)],[(362,592),(357,650),(354,705),(353,750)]),
('side',[(290,620),(270,900),(300,965),(262,1062)],[(300,650),(315,860),(335,935),(322,1000)]),
('side',[(430,640),(500,680),(400,730),(500,530),(450,560)],[(430,655),(500,680),(420,730),(500,490),(470,545)]),
('side',[(560,330),(560,420),(660,430),(690,560),(640,700),(560,810),(450,860)],[(520,330),(520,390),(620,430),(645,560),(605,680),(545,770),(440,850)]),
('back',[(600,220),(680,370),(712,500),(735,620),(752,720),(735,830),(670,920),(605,1010),(545,1065)],
        [(555,215),(620,350),(645,470),(662,580),(664,690),(645,800),(610,900),(555,970),(490,1000)]),
('back',[(655,430),(660,560),(665,680),(655,800),(610,900),(550,1000)],[(560,430),(588,560),(592,680),(575,790),(550,870),(500,950)]),
]
EVEN=24
def patch(V,Q,cen):
    """the piece of a net round the ear: its triangles, its rim, where it lies in the side view, holes in it"""
    X=(V-cen)@axes(YAW['side']).T;P=np.stack([X[:,0]+.07,-X[:,1]-.13],1);r=np.hypot(P[:,0]/3.8,P[:,1]/4.9)
    T=tris(Q);k=(r[T]<1).all(1)&(V[T][:,:,0]>4).all(1);T=T[k];n=len(V)
    def largest(T):
        e=sp.coo_matrix((np.ones(3*len(T)),(T.ravel(),T[:,[1,2,0]].ravel())),shape=(n,n));_,l=cc(e,False);b=np.bincount(l[T[:,0]]).argmax();return T[l[T[:,0]]==b]
    T=largest(T)
    for _ in range(20):
        E=np.sort(T[:,[[0,1],[1,2],[2,0]]].reshape(-1,2),1);key=E[:,0]*n+E[:,1];u,inv,cn=np.unique(key,return_inverse=True,return_counts=True);bad=(cn[inv].reshape(-1,3)==1).sum(1)>=2
        if not bad.any():break
        T=T[~bad]
    T=largest(T);E=T[:,[[0,1],[1,2],[2,0]]].reshape(-1,2);D={(a,b) for a,b in E.tolist()};nx={}
    for a,b in D:
        if (b,a) not in D:nx.setdefault(a,[]).append(b)
    twice=[a for a,v in nx.items() if len(v)>1]
    assert not twice,('a rim that meets itself',twice,V[twice])
    loops=[];left=set(nx)
    while left:
        a=left.pop();l=[a];b=nx[a][0]
        while b!=a:l.append(b);left.discard(b);b=nx[b][0]
        loops.append(l)
    loops.sort(key=len);return T,loops[-1],P,[(l,V[l].mean(0)) for l in loops[:-1]]
def flat(V,T,rim,P,fill):
    """on the unit disc: the rim where it lies in the side view, the rest by mean value coordinates"""
    n=len(V);V=np.concatenate([V]+[c[None] for _,c in fill]);T2=[T]
    for k,(l,c) in enumerate(fill):T2.append(np.array([[b,a,n+k] for a,b in zip(l,l[1:]+l[:1])]))
    T2=np.concatenate(T2);a=np.unwrap(np.arctan2(P[rim,1]/4.9,P[rim,0]/3.8));d=np.sign(a[-1]-a[0]);a=np.maximum.accumulate(a*d)
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(V[rim],axis=0),axis=1))];s/=s[-1]*(1+1/len(rim));s=a[0]+s*2*np.pi;a=np.minimum(a,a[0]+2*np.pi-.01);a=(.9*a+.1*s)*d
    U=np.zeros((len(V),2));U[rim]=np.stack([np.cos(a),np.sin(a)],1);r=[];c=[];w=[]
    for k in range(3):
        i,j,o=T2[:,k],T2[:,(k+1)%3],T2[:,(k+2)%3];x,y=V[j]-V[i],V[o]-V[i];lx,ly=np.linalg.norm(x,axis=1),np.linalg.norm(y,axis=1);th=np.tan(np.arccos(np.clip((x*y).sum(1)/(lx*ly+1e-12),-1,1))/2)
        r+=[i,i];c+=[j,o];w+=[th/(lx+1e-9),th/(ly+1e-9)]
    A=sp.csr_matrix((np.concatenate(w),(np.concatenate(r),np.concatenate(c))),shape=(len(V),)*2);A=(sp.diags(1/np.maximum(1e-12,np.asarray(A.sum(1)).ravel()))@A).tocsr()
    inn=np.setdiff1d(np.unique(T2),rim);U[inn]=sl.splu((sp.eye(len(inn))-A[inn][:,inn]).tocsc()).solve(A[inn][:,rim]@U[rim]);return U,T2
def inside(P,T,p):
    a,b,c=P[T[:,0]],P[T[:,1]],P[T[:,2]];d=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(b[:,1]-a[:,1]);d=np.where(np.abs(d)<1e-15,1e-15,d)
    u=((p[0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(p[1]-a[:,1]))/d;v=((b[:,0]-a[:,0])*(p[1]-a[:,1])-(p[0]-a[:,0])*(b[:,1]-a[:,1]))/d;return np.stack([1-u-v,u,v],1)
def pick(V,T,U,cen,view,pts):
    """the foremost place of a surface under a point of the picture, on the disc"""
    X=(V-cen)@axes(YAW[view]).T;f_=90/(90-X[:,2]);P=np.stack([500+X[:,0]*S_*f_,600-X[:,1]*S_*f_],1);o=[]
    for p in pts:
        w=inside(P,T,p);h=np.where((w>=0).all(1))[0]
        if not len(h):o.append(None);print('nothing under',view,p);continue
        k=h[np.argmax((w[h]*X[T[h],2]).sum(1))];o.append(w[k]@U[T[k]])
    return o
def place(U,T,x):
    """triangle and weights of the places x on the disc"""
    k=np.zeros(len(x),int);w=np.zeros((len(x),3))
    for i,p in enumerate(x):q=inside(U,T,p);j=np.argmax(q.min(1));k[i]=j;z=np.clip(q[j],0,1);w[i]=z/z.sum()
    return k,w
def flow(a,b,X,n=60,soft=1e-6):
    """draws the disc so that a comes to lie on b, in n small steps; X goes along"""
    a=a.copy();X=X.copy();ph=lambda r2:.5*r2*np.log(r2+1e-14)
    for k in range(n):
        v=(b-a)/(n-k);K=ph(((a[:,None]-a[None])**2).sum(2))+soft*np.eye(len(a));H=np.c_[np.ones(len(a)),a];C=np.linalg.solve(np.block([[K,H],[H.T,np.zeros((3,3))]]),np.r_[v,np.zeros((3,2))])
        go=lambda x:ph(((x[:,None]-a[None])**2).sum(2))@C[:-3]+np.c_[np.ones(len(x)),x]@C[-3:]
        X=X+go(X);a=a+go(a)
    return X
def refine(Q,n):
    """Catmull and Clark: the refined net as sums over the points of this one"""
    r=[];c=[];w=[];F_=[[int(v) for v in q if v>=0] for q in Q];vf={};ve={};ef={}
    def put(i,j,x):r.append(i);c.append(j);w.append(x)
    for k,q in enumerate(F_):
        for v in q:put(n+k,v,1/len(q));vf.setdefault(v,[]).append(k)
        for a,b in zip(q,q[1:]+q[:1]):ef.setdefault((min(a,b),max(a,b)),[]).append(k)
    m=n+len(F_);at={}
    for e,fs in ef.items():
        at[e]=m;a,b=e
        if len(fs)==2:
            put(m,a,.25);put(m,b,.25)
            for k in fs:
                for v in F_[k]:put(m,v,.25/len(F_[k]))
        else:put(m,a,.5);put(m,b,.5)
        ve.setdefault(a,[]).append((b,len(fs)));ve.setdefault(b,[]).append((a,len(fs)));m+=1
    for v in range(n):
        E=ve.get(v,[]);k=len(E)
        if not k or any(x==1 for _,x in E) or len(vf[v])!=k:put(v,v,1);continue
        put(v,v,(k-2)/k)
        for u,_ in E:put(v,u,1/k/k)
        for g in vf[v]:
            for u in F_[g]:put(v,u,1/k/k/len(F_[g]))
    N_=[]
    for k,q in enumerate(F_):
        for i,v in enumerate(q):a,b=q[i-1],q[(i+1)%len(q)];N_.append([v,at[min(v,b),max(v,b)],n+k,at[min(a,v),max(a,v)]])
    return sp.csr_matrix((w,(r,c)),shape=(m,n)),np.array(N_)
X=(Bt-CI)@axes(YAW['side']).T;near=(np.hypot(X[:,0]/4.6,X[:,1]/5.7)<1)&(Bt[:,0]>3.4);C1,Q1=refine(FI[near[np.where(FI<0,FI[:,:1],FI)].all(1)],len(Bt));C2,Q2=refine(Q1,C1.shape[0]);CC=(C2@C1).tocsr();Vi=CC@Bt
TI,rI,PI,fI=patch(Vi,Q2,CI);TM,rM,PM,fM=patch(mid0,QM,CM);print('pieces',len(TI),len(TM),'rims',len(rI),len(rM),'holes',[len(l) for l,_ in fI],[len(l) for l,_ in fM])
UI,TI2=flat(Vi,TI,rI,PI,fI);UM,TM2=flat(mid0,TM,rM,PM,fM)
def turned(U,T):
    a,b,c=U[T[:,0]],U[T[:,1]],U[T[:,2]];d=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(b[:,1]-a[:,1]);return min((d>0).sum(),(d<0).sum())
print('folded over on the disc',turned(UI,TI2),turned(UM,TM2))
a=[];b=[]
for view,pi,pm in MARKS:
    for x,y in zip(pick(mid0,TM,UM,CM,view,pm),pick(Vi,TI,UI,CI,view,pi)):
        if x is not None and y is not None:a.append(x);b.append(y)
marks=len(a);idM=np.unique(TM);rim=set(rM)
# where the head round the ear lies on the measured one already, it stays: those points are marks as well
out=[i for i in idM if ok[i] and i not in rim];uI=np.unique(TI);d,j=cKDTree(Vi[uI]).query(cur[out]);kept=[];rng=np.random.default_rng(1)
for k in rng.permutation(len(out)):
    i=out[k]
    if d[k]<.12 and all(np.linalg.norm(UM[i]-UM[q])>.09 for q,_ in kept):kept.append((i,uI[j[k]]))
a=np.array(a+[UM[i] for i,_ in kept]);b=np.array(b+[UI[k] for _,k in kept]);print('marks',marks,'and round the ear',len(kept))
ids=np.array(sorted(set(idM)-rim));X=flow(a,b,UM[ids],soft=1e-5);U2=UM.copy();U2[ids]=X;print('folded over after drawing',turned(U2,TM),'marks off (shares of the disc)',np.abs(flow(a,b,a,soft=1e-5)-b).max().round(4))
k=np.hypot(*X.T)<.999;ids=ids[k];X=X[k]
BOWL=pick(Vi,TI,Vi,CI,'side',[(450,640)])[0]
# evened out: where the net is crowded, its points move apart along the surface
wide=np.concatenate([Vi]+[c[None] for _,c in fI]);at=-np.ones(NM,int);at[ids]=np.arange(len(ids));e=np.concatenate([QM[:,[k,(k+1)%4]] for k in range(4)]);e=at[e];e=e[(e>=0).all(1)];e=np.unique(np.sort(e,1),axis=0);n=len(ids)
kk,ww=place(UI,TI2,X);p=np.einsum('ij,ijk->ik',ww,wide[TI2[kk]]);free=(earM[ids]&(np.bincount(e.ravel(),minlength=n)>=3))*.6*np.exp(-(np.linalg.norm(p-BOWL,axis=1)/1.9)**6);e=np.r_[e,e[:,::-1]]
for k in range(EVEN):
    kk,ww=place(UI,TI2,X);p=np.einsum('ij,ijk->ik',ww,wide[TI2[kk]]);l=np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1).clip(.02,.22);w=np.bincount(e[:,0],l,n);m=np.stack([np.bincount(e[:,0],l*X[e[:,1],a],n) for a in(0,1)],1)/np.maximum(1e-9,w)[:,None];X=X+free[:,None]*(m-X)
U2[ids]=X;print('folded over when evened out',turned(U2,TM));kk,ww=place(UI,TI2,X)
hub=sp.lil_matrix((len(fI),len(Vi)))
for k,(l,_) in enumerate(fI):hub[k,l]=1/len(l)
Wm=(sp.csr_matrix((ww.ravel(),(np.repeat(np.arange(len(ids)),3),TI2[kk].ravel())),shape=(len(ids),len(Vi)+len(fI)))@sp.vstack([sp.eye(len(Vi)),hub]).tocsr()@CC).tocsr()
# the other ear is its mirror picture
mM=cKDTree(mid0).query(mid0*[-1,1,1])[1];mI=cKDTree(I['base']).query(I['base']*[-1,1,1])[1];Wr=Wm[:,mI];both=np.r_[ids,mM[ids]];W2=sp.vstack([Wm,Wr]).tocsr();_,k=np.unique(both,return_index=True);both=both[k];W2=W2[k]
want=np.zeros((NM,3));want[both]=W2@Bt-cur[both]
# let into the head: whole on the ear, nothing where the piece ends, and smooth between
adj=[set() for _ in range(NM)]
for q in QM:
    for x,y in zip(q,np.roll(q,-1)):adj[x].add(y);adj[y].add(x)
use=np.where(mid0[:,1]>-17.5)[0];ix=-np.ones(NM,int);ix[use]=np.arange(len(use));r=[];c=[];v=[]
for i in use:
    a=[ix[u] for u in adj[i] if ix[u]>=0];r+=[ix[i]]*(len(a)+1);c+=a+[ix[i]];v+=[-1/len(a)]*len(a)+[1]
Lp=sp.csr_matrix((v,(r,c)),shape=(len(use),)*2);isin=np.zeros(NM,bool);isin[both]=True
border=isin&np.array([any(not isin[u] for u in adj[i]) for i in range(NM)]);w=np.where(border|(isin&~earM&~ok),.0,1.);d=sl.splu((.004*Lp.T@Lp+sp.diags(w[use]+1e-6)).tocsc()).solve(w[use,None]*want[use]);D2=G['D'].copy();D2[use]+=d
print('ear: points',isin.sum(),'let in to mm %.3f, most %.2f'%(10*np.sqrt(((d-want[use])[(earM&isin)[use]]**2).sum(1).mean()),10*np.linalg.norm((d-want[use])[(earM&isin)[use]],axis=1).max()))
k=earM[both];sp.save_npz('ear.npz',W2[k]);G.update(D=D2,ear=both[k],ok=ok|(earM&isin));np.savez('reg.npz',**G);np.savez('ear-look.npz',pos=mid0+D2,ids=ids,Vi=Vi,TI=TI)
