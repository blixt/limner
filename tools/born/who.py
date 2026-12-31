import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from mh import *;from ras import *;from PIL import Image
N_=np.load('born.npz');OFF=np.array([0,72,0.]);mean,Id,face=N_['mean'],N_['Id'],N_['face'];QM=f('one_quads','<u4').reshape(-1,4).astype(int);mid0=(S1@R0[:BODY]).astype(float)*10-OFF;Tm=tris(QM[mid0[QM,1].min(1)>-15.5])
mids=[(S1@p[:BODY]).astype(float)*10-OFF for p in people];W_=who['who'];idx={(a,b,c,d,e):k for k,(a,b,c,d,e,g) in enumerate(W_[:90])}
fa=face&(mid0[:,2]>4)
def seat(V,to):
    a=V[fa];b=to[fa];ca,cb=a.mean(0),b.mean(0);U,_,Vt=np.linalg.svd((a-ca).T@(b-cb));Rr=Vt.T@np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))])@U.T;return (V-ca)@Rr.T+cb
mids=[seat(m,mid0) for m in mids]
P=lambda fem,age,b:mids[idx[(fem,age,*[1 if k==b else 0 for k in range(3)])]]
ref=np.mean([P(f_,25,b) for f_ in(0,1) for b in range(3)],0)
wt=np.where(face&(mid0[:,2]>6),1.,0)+.1*face*(mid0[:,2]<=6)
Af=(Id*np.sqrt(wt)[None,:,None])[:, wt>0].reshape(100,-1)
def proj(d,lam):
    y=(d*np.sqrt(wt)[:,None])[wt>0].ravel();return np.linalg.solve(Af@Af.T+lam*np.eye(100),Af@y)
if __name__=='__main__':
    H=np.linalg.eigvalsh(Af@Af.T);lam=float(sys.argv[3]) if len(sys.argv)>3 else 60.;print('eig',H[[0,25,50,75,90,99]].round(1));rows=[];mode=sys.argv[1]
    def pic(V):return np.concatenate([draw(V,Tm,y,W=300,H=380,cen=(0,-2,8),scale=15) for y in(0,-.7)],1)
    if mode=='rand':
        rng=np.random.default_rng(int(sys.argv[2]))
        for r in range(3):rows.append(np.concatenate([pic(mid0+mean+np.tensordot(rng.normal(size=100),Id,1)) for _ in range(4)],1))
    if mode=='race':
        for fem in(0,1):
            a=[];b_=[]
            for b in range(3):
                d=P(fem,25,b)-ref;w=proj(d,lam);print(fem,b,'|w| %.2f'%np.linalg.norm(w),w[:12].round(1),'left mm %.2f of %.2f'%(10*np.sqrt((((d-np.tensordot(w,Id,1))[face])**2).sum(1).mean()),10*np.sqrt((d[face]**2).sum(1).mean())));a.append(pic(P(fem,25,b)));b_.append(pic(mid0+mean+np.tensordot(w,Id,1)))
            rows+=[np.concatenate(a,1),np.concatenate(b_,1)]
    if mode=='modes':
        s=int(sys.argv[2])
        for sg in(2.5,-2.5):rows.append(np.concatenate([pic(mid0+mean+sg*Id[k]) for k in range(s,s+6)],1))
    Image.fromarray(np.concatenate(rows)).save('who_%s.jpg'%mode,quality=88)
