"""lids.py FIGURE.BIN [K] : the ways in which eyes differ (header entry born.lids).

The hundred shapes are shapes of whole heads. What is asked of a head, what makes it a woman's, what words say and what chance adds are summed there, and each brings a little of its own to the lids:
the sum is an eye nobody has, with a fold that runs on past the corner or a lid twice as high. So the region of the eye is worked out once more by itself: how the lids of the hundred lie about the
ball of their eye, both eyes of each (the right ones mirrored), as main components of that region alone. born.js then takes for every eye the nearest that these can say, within what people have."""
import sys,struct,json,numpy as np;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from ring import *
M_=Net(Q0)
out=sys.argv[1];K=int(sys.argv[2]) if len(sys.argv)>2 else 36
b=open(out,'rb').read();n=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+n]);D=bytearray(b[4+n:]);J=H['born'];N=J['n'];at=lambda o,t,c:np.frombuffer(bytes(D[o:o+np.dtype(t).itemsize*c]),t)
if 'lids' in J:D=D[:J['lids']['from']]
ix=at(J['ix'],'<u2',N).astype(int);R=R0[ix].astype(float);Mo=at(J['modes'],'i1',J['K']*N*3).reshape(J['K'],N,3)*np.array(J['size'])[:,None,None]*100   # mm
pos={int(v):i for i,v in enumerate(ix)};hp=H['helpers'];ball=[[pos[v] for v in hp[f'helper-{k}-eye']] for k in 'lr'];no=set(sum(ball,[]))|{pos[v] for k in 'lr' for v in hp[f'joint-{k}-eye'] if v in pos}
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def mask(R):x,y,z=np.abs(R[:,0]),R[:,1],R[:,2];return sm(.065,.120,x)*sm(.61,.49,x)*sm(7.06,7.17,y)*sm(7.485,7.385,y)*sm(1.0,1.15,z)
m=mask(R);L=np.array([i for i in np.where((m>.002)&(R[:,0]>0))[0] if i not in no])
from scipy.spatial import cKDTree
d,tw=cKDTree(R).query(R[L]*[-1,1,1]);ok=d<1e-3;print('points',len(L),'without a twin',(~ok).sum());L,tw=L[ok],tw[ok]
X=[]
for e,(I_,s) in enumerate(((L,1),(tw,-1))):X.append((Mo[:,I_]-Mo[:,ball[e]].mean(1,keepdims=True))*[s,1,1])
X=np.concatenate(X)/np.sqrt(2);w=np.sqrt(np.maximum(m[L],.15));A=(X*w[None,:,None]).reshape(len(X),-1);U,S,Vt=np.linalg.svd(A,full_matrices=False);print('sd of a point, mm',np.sqrt((S**2).sum()/(w**2).sum()/1).round(2),'share in K',((S[:K]**2).sum()/(S**2).sum()).round(4),'first',(S[:6]/np.sqrt((w**2).sum())).round(2))
P=(Vt[:K]*S[:K,None]).reshape(K,-1,3)/w[None,:,None];sc=np.abs(P).reshape(K,-1).max(1)/127   # one standard deviation of each, mm
def put(a):
    while len(D)%4:D.append(0)
    o=len(D);D.extend(a.tobytes());return o
while len(D)%4:D.append(0)
G={'from':len(D),'n':len(L),'K':K,'size':[float('%.5g'%(x/100)) for x in sc]};G['l']=put(L.astype('<u2'));G['r']=put(tw.astype('<u2'));G['m']=put(np.round(m[L]*255).astype('u1'));# the rows of points round the opening, from the skin (0) over the line of the lashes (6) and the inner edge (8) into the sack (10): 28 in each, corner to corner and back (ring.py)
mr=M_.ring(3475,3474)[0];ms=M_.ring(3419,3418)[0];rows=[mr,[[u for u in M_.nb[v] if u in set(ms)][0] for v in mr]]
for _ in range(9):rows.append([M_.step(a,b) for a,b in zip(rows[-2],rows[-1])])
G['rows']=put(np.array(rows).astype('<u2'));G['at']=put(np.round(P/sc[:,None,None]).astype('i1'));J['lids']=G;J['to']=len(D)
h=json.dumps(H,separators=(',',':')).encode();h+=b' '*((4-(len(h)+4)%4)%4);open(out,'wb').write(struct.pack('<I',len(h))+h+bytes(D));print('bytes',len(D)-G['from'])
