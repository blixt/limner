"""Write what the engine needs into engine/figure.bin as header entry "born"."""
import sys,struct;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from mh import *
from who import seat,mids,idx,mid0,mean,Id,face,Af,wt,ref,OFF
out=sys.argv[1];K=int(sys.argv[2]) if len(sys.argv)>2 else 100
Z=np.load('born.npz');hc=Z['hc'];cm=Z['cm'];ci=Z['ci'][:K];rm=Z['rm'];ce=Z['ce'];re=Z['re'];G=np.load('reg.npz');R,t=G['R'],G['t'];B=I['base'].astype(float)
b=open(out,'rb').read();n=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+n]);D_=bytearray(b[4+n:])
if 'born' in H:D_=D_[:H['born']['from']];del H['born']
def put(a):
    while len(D_)%4:D_.append(0)
    o=len(D_);D_.extend(a.tobytes());return o
while len(D_)%4:D_.append(0)
J={'from':len(D_)}
# reference head: the same six people on the coarse net, seated like their mid nets
rest=R0.astype(float)*10-OFF
def coarse(k):
    m=(S1@people[k][:BODY]).astype(float)*10-OFF;fa=face&(mid0[:,2]>4);a=m[fa];c=mid0[fa];ca,cb=a.mean(0),c.mean(0);U,_,Vt=np.linalg.svd((a-ca).T@(c-cb));Rr=Vt.T@np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))])@U.T;return (people[k].astype(float)*10-OFF-ca)@Rr.T+cb
refc=np.mean([coarse(idx[(f_,25,*[1 if x==b_ else 0 for x in range(3)])]) for f_ in(0,1) for b_ in range(3)],0)
NV=len(R0);all_=np.r_[hc,np.arange(BODY,NV)[R0[BODY:,1]>5.9]]          # the helpers in the head go with the skin beside them
from scipy.spatial import cKDTree
kd=cKDTree(rest[hc]);dist,nb=kd.query(rest[all_[len(hc):]],k=6);w6=1/(dist+.05)**2;w6/=w6.sum(1,keepdims=True)
ext=lambda X:np.concatenate([X,np.einsum('nk,nkc->nc',w6,X[nb])])
cmA=ext(cm);ciA=np.stack([ext(x) for x in ci]);ceA=np.stack([ext(x) for x in ce])
# eyeballs: rigid, so that the clear front lies where the measured one does
eyeV=[np.arange(21451,23021),np.arange(23021,24591)];Bt=B@R.T+t;H_=H['helpers']
pos={int(v):i for i,v in enumerate(all_)}
for s,k in enumerate(('l','r')):
    ids=[pos[v] for v in H_[f'helper-{k}-eye']+H_[f'joint-{k}-eye']];c0=rest[H_[f'helper-{k}-eye']].mean(0);e=Bt[eyeV[s]];c1=(e.min(0)+e.max(0))/2;top=e[:,2].max();c1[2]=top-1.568
    print('eye',k,c0.round(2),'->',c1.round(2));cmA[ids]=c1-c0
    for i in range(K):ciA[i][ids]=(I['I'][i][eyeV[s]]@R.T).mean(0)
J['n']=len(all_);J['skin']=len(hc);J['ix']=put(all_.astype('<u2'))
q16=lambda a:(lambda s:(put(np.round(a/s*32767).astype('<i2')),float(s)))(np.abs(a).max())
J['mean']=q16(cmA/10);J['ref']=q16((refc-rest)[all_]/10)
sc=np.abs(ciA).reshape(K,-1).max(1)/10;J['K']=K;J['size']=[float('%.6g'%x) for x in sc/127];J['modes']=put(np.round(ciA/10/(sc/127)[:,None,None]).astype('i1'))
# weights of the points when a head is read in natural shapes
wc=np.zeros(len(all_));f_=(mid0[hc,1]>-9.9)&(np.load('reg.npz')['ok'][hc])&~np.isin(hc,np.load('reg.npz')['ear']);wc[:len(hc)][f_]=np.where(rest[hc][f_,2]>6,1.,.1)
A=(ciA/10*np.sqrt(wc)[None,:,None])[:,wc>0].reshape(K,-1);N_=A@A.T;ev=np.linalg.eigvalsh(N_);print('eig',ev[[0,K//2,-1]])
J['w']=put(np.round(wc*200).astype('u1'));J['gram']=put(N_.astype('<f4'))
# what the cage cannot hold of the mean, on the net refined once
use=np.where((np.abs(rm).max(1)>.006)&(mid0[:,1]>-10.8)&(np.load('reg.npz')['ok']|True))[0];s=np.abs(rm[use]).max()/10;print('kept beside the cage',len(use),'largest mm',s*100)
J['fine']={'n':len(use),'ix':put(use.astype('<u2')),'v':put(np.round(rm[use]/10/s*127).astype('i1')),'s':float(s/127)}
# what faces do: the measured expressions (cm there), the balls of the eyes stay where they are
xn=[str(x) for x in Z['xn']];use_=[i for i,x in enumerate(xn) if not x.startswith(('Pupil','eyeLook'))]
for k in('l','r'):ceA[:,[pos[v] for v in H_[f'helper-{k}-eye']+H_[f'joint-{k}-eye']]]=0
M_=ceA[use_]/10;sm=np.abs(M_).reshape(len(use_),-1).max(1);J['moods']={'names':[xn[i] for i in use_],'size':[float('%.6g'%(x/127)) for x in sm],'at':put(np.round(M_/(sm/127)[:,None,None]).astype('i1'))}
print('expressions',len(use_),'left on the finer net, mm, largest and mean of the worst thousand',(np.abs(re[use_]).max()*10).round(2),np.sort(np.abs(re[use_]).max((0,2)))[-1000:].mean()*10)
J['to']=len(D_)
H['born']=J;h=json.dumps(H,separators=(',',':')).encode();h+=b' '*((4-(len(h)+4)%4)%4)
open(out,'wb').write(struct.pack('<I',len(h))+h+bytes(D_));print('bytes',J['to']-J['from'],'file',len(D_)+len(h)+4)
