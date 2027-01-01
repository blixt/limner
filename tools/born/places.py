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
STAY='ex en ps pi v op nv nl th th2'.split()
def lay(V,P,sex,show=False):
    """V: the points in mm (setup() of grow.py), P: its marks -> V led to the places"""
    at=np.array(S_['at']);i=np.array([int(np.argmin(np.where(skin,np.linalg.norm(rest-a,axis=1),9))) for a in at]);N=normals(V);t=((np.array(S_[sex])-V[i])*N[i]).sum(1);t=np.clip(t,-7,9)
    A=[V[i]];D=[t[:,None]*N[i]];w=[np.where((at[:,0]<.30)&(at[:,1]>6.8)&(at[:,1]<7.34)&(at[:,2]>1.2),1.,2.)]
    say=lambda q:M_[q]['smooth'][sex][-1];K_={q:np.array(v) for q,v in S_['marks'][sex].items() if q!='sto'}
    A.append(np.array([P[q] for q in STAY]));D.append(np.zeros((len(STAY),3)));w.append(np.array([.0 if q in('ex','en','ps','pi') else 2. for q in STAY]))
    go={q:np.clip(K_[q]-P[q],-3.5,3.5) for q in('ls','li','ch','prn','sn')};go['sto']=np.array([0,S_['marks'][sex]['sto']-P['sto'][1],(go['ls']+go['li'])[2]/2]);A.append(np.array([P[q] for q in go]));D.append(np.array([*go.values()]));w.append(np.full(len(go),.3)) # the lips as high as they are, their corners not hanging
    side=[(P['eu'],say('eu_eu')/2-P['eu'][0]),(P['ft'],say('ft_ft')/2-P['ft'][0])]+[(P[q],say('t_t')/2-P['t'][0]) for q in('t','sa','sba','pra','pa')]
    A.append(np.array([p for p,_ in side]));D.append(np.array([[d,0,0] for _,d in side]));w.append(np.full(len(side),.5))
    top=max(range(len(i)),key=lambda k:at[k][1]-9*(at[k][0]>.2));A.append(P['tr'][None]);D.append(np.array([[0,0,.8*max(0,t[top])]]));w.append(np.array([4.]))
    A,D,w=np.vstack(A),np.vstack(D),np.concatenate(w);A=np.vstack([A,A*[-1,1,1]]);D=np.vstack([D,D*[-1,1,1]]);w=np.r_[w,w];A+=np.random.default_rng(1).normal(0,.01,A.shape)
    K=-np.linalg.norm(A[:,None]-A[None],axis=2);O=np.c_[np.ones(len(A)),A];m=len(A);c=np.linalg.solve(np.block([[K+np.diag(w),O],[O.T,np.zeros((4,4))]]),np.vstack([D,np.zeros((4,3))]))
    X=-np.linalg.norm(V[:,None]-A[None],axis=2)@c[:m]+np.c_[np.ones(len(V)),V]@c[m:];X*=smooth(585,625,V[:,1])[:,None]*np.where(ix<BODY,1,0)[:,None]
    if show:t2=((np.array(S_[sex])-(V+X)[i])*N[i]).sum(1);print(sex,'from the places before %.1f, after %.1f mm; moved at most %.1f'%(np.abs(t).mean(),np.abs(t2).mean(),np.linalg.norm(X,axis=1).max()),' eyes %.2f'%max(np.linalg.norm(X[LM[q]]) for q in('ex','en','ps','pi')))
    H=slant(between(V+X,P,sex,show),sex)
    if show:Q={q:H[LM[q]] for q in K_};print(sex,'marks left over, mm',{q:np.round(K_[q]-Q[q],1).tolist() for q in K_})
    return H
def slant(V,sex):
    """The outer corner of the eye stands a little higher than the inner one; the lids turn about the middle of the eye, the ball stays."""
    V=V.copy();k=S_['marks'][sex];up=lambda a,b:(a[1]-b[1])/(a[0]-b[0]);ex,en=V[LM['ex']],V[LM['en']];by=up(k['ex'],k['en'])-up(ex,en);c=(ex+en)/2;a=np.abs(V[:,0]);o=np.hypot((a-c[0])/15.5,(V[:,1]-c[1])/9.5)
    V[:,1]+=by*(a-c[0])*(1-smooth(1.15,2.0,o))*smooth(c[2]-40,c[2]-20,V[:,2])*np.where(ix<BODY,1,0);return V
_T=np.r_[_Q[:,[0,1,2]],_Q[:,[0,2,3]]]
def front(X,x,y):
    """how far forward the skin lies at x, y"""
    a,b,c=X[_T[:,0]],X[_T[:,1]],X[_T[:,2]];D=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(b[:,1]-a[:,1]);D=np.where(D==0,1e-9,D)
    u=((x-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(y-a[:,1]))/D;v=((b[:,0]-a[:,0])*(y-a[:,1])-(x-a[:,0])*(b[:,1]-a[:,1]))/D;h=(u>=0)&(v>=0)&(u+v<=1);return (a[:,2]+u*(b[:,2]-a[:,2])+v*(c[:,2]-a[:,2]))[h].max(initial=-999)
def between(V,P,sex,show=False):
    """Between the eyes and over them the face is smooth: the middle stands furthest forward, and there is no furrow in it and no step beside it. Led to the depths of the average face (places.json, "brow"); above its upper end the forehead goes along, less and less."""
    g=S_['brow'];x,y=np.array(g['x'],float),np.array(g['y'],float);Z=np.array([[np.nan if v is None else v for v in r] for r in g[sex]]);O=np.array([[front(V,max(a,.01),b) for a in x] for b in y]);D=Z-O
    for k in range(len(x)):
        ok=np.where(np.isfinite(D[:,k]))[0];top=ok[-2] if len(ok)>1 else 0 # the last row lies on the rim of the measured face
        for r in range(top+1,len(y)):D[r,k]=D[top,k]*(1-smooth(0,60,y[r]-y[top]))
    from scipy.interpolate import RectBivariateSpline;from scipy.ndimage import gaussian_filter
    D=np.clip(D,-7,7);W=np.hstack([D[:,:0:-1],D]);W=gaussian_filter(np.pad(W,((4,4),(4,4)),'edge'),.55)[4:-4,4:-4];f=RectBivariateSpline(y,np.r_[-x[:0:-1],x],W,kx=3,ky=3)
    X,Y=V[:,0],V[:,1];e=(P['ex']+P['en'])/2;a=np.abs(X);o=np.hypot((a-e[0])/15.5,(Y-e[1])/9.5);d=f.ev(np.clip(Y,y[0],y[-1]),np.clip(X,-x[-1],x[-1]))
    w=smooth(1.,1.5,o)*smooth(y[0]-3,y[0]+5,Y)*(1-smooth(y[-1],y[-1]+30,Y))*(1-smooth(52,64,a))*np.where((ix<BODY)&skin,1,0)
    for i in np.where(w>0)[0]:
        if V[i,2]<front(V,V[i,0]+.01,V[i,1]+.01)-3:w[i]=0 # behind the lids
    if show:print(sex,'between the eyes: led by at most %.1f mm, %.1f in the mean of %d points'%(np.abs(w*d).max(),np.abs(w*d)[w>.3].mean(),(w>.3).sum()))
    H=V.copy();H[:,2]+=w*d;return H
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
