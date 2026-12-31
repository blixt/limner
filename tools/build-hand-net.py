"""The hands of the scans, laid on the body's own net: python3 tools/build-hand-net.py SCAN.json LAID.npz   (numpy, scipy, node; after build-figure-low.py and build-skeleton.py)

SCAN.json is what tools/build-hand.py takes from the scanned bodies of the Blender Studio (CC0): the left hand of a woman and of a man, point for point alike. LAID.npz: the points of the MakeHuman base mesh (`used`, faces `F`, how far each belongs
to the hand `hw`) brought roughly to those hands, `woman` and `man`, by the skeleton of tools/build-skeleton.py fitted to both.
So hand and arm are one net: the hand is that part of the coarse net of figure.bin which lies beyond the wrist and a hand's breadth before it, refined twice like all the rest. The coarse points are moved until the refined skin lies on the scan
(least squares, 8 rounds); what is left (knuckles, folds, the edges of the nails) is kept as a height for every refined point.

What figure.bin gets, as "hand" in the header: n, faces, fine: how many points and faces of the coarse net and points of the refined one; ix: which points of figure.bin (left; mx: right); quads: the faces, numbers of ix; f, m: the coarse points of woman
and man, 1/8000 dm from the wrist, x to the side of the thumb, y to the middle knuckle, z out of the back; high: for both the heights, `step` dm each; b, w: which bones of the hand the coarse points follow and by how much (of 255); nail: refined
points on nails, [point, finger]; joints, bones: from the scan."""
import json,struct,sys,os,subprocess,tempfile
import numpy as np,scipy.sparse as sp,scipy.sparse.linalg as sl
from scipy.spatial import cKDTree
here=os.path.dirname(os.path.abspath(__file__));path=os.path.join(here,'../engine/figure.bin');b=open(path,'rb').read();n=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+n]);D=bytearray(b[4+n:])
if 'hand' in H:D=D[:H['hand']['from']];del H['hand']
import base64
HS=json.load(open(sys.argv[1]));raw=base64.b64decode(HS['data']);N_=HS['points'];scan=[np.frombuffer(raw,'<i2',N_*3,s*N_*6).reshape(-1,3)/8000. for s in(0,1)];o=N_*12;hb=np.frombuffer(raw,'u1',N_*4,o).reshape(-1,4);hs=np.frombuffer(raw,'u1',N_*4,o+N_*4).reshape(-1,4)/255.;o+=N_*8;hq=np.frombuffer(raw,'<u2',HS['faces']*4,o).reshape(-1,4).astype(int);nail=np.frombuffer(raw,'u1',N_,o+HS['faces']*8)
z=np.load(sys.argv[2]);used,FB,hw=z['used'],z['F'],z['hw'];yw,ym=z['woman'],z['man']
reg=(np.minimum(yw[:,1],ym[:,1])[FB]>-.93).all(1)&(hw[FB]>.05).all(1)&(yw[FB][:,:,1]>-1.2).all(1);Fh=FB[reg];u,q0=np.unique(Fh,return_inverse=True);q0=q0.reshape(-1,4);n0=len(u)
# where these points are in figure.bin: by their place on the base mesh
f3=lambda at,c:np.frombuffer(bytes(D[at:at+c*12]),'<f4').reshape(-1,3)
low=H['low'];rest=np.concatenate([f3(H['position'],H['vertices']),f3(low['position'],low['vertices'])]);ok=np.r_[np.arange(H['body']),np.arange(H['vertices'],len(rest))]
base=z['base'][used[u]];d,i=cKDTree(rest[ok]).query(base);assert d.max()<2e-3;ix=ok[i];d,i=cKDTree(rest[ok]).query(base*[-1,1,1]);assert d.max()<2e-3;mx=ok[i]
# the tables of the engine itself, so that every refined point has the number it has there
with tempfile.TemporaryDirectory() as t:
    q0.astype('<u4').tofile(t+'/q');subprocess.run(['node','-e',"const fs=require('fs'),E=require(process.argv[1]).engine(),b=fs.readFileSync(process.argv[2]+'/q'),q=new Uint32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),N=+process.argv[3],one=E.figure.refine(q,N),two=E.figure.refine(one.quads,one.n);[one,two].forEach((r,k)=>{for(const a of['start','ix','wt','quads'])fs.writeFileSync(process.argv[2]+'/'+a+k,Buffer.from(Uint8Array.from(new Uint8Array(r[a].buffer,r[a].byteOffset,r[a].byteLength))))})",os.path.join(here,'clay.cjs'),t,str(n0)],check=True)
    S=[];m=n0
    for k in(0,1):st=np.fromfile(f'{t}/start{k}','<u4');M=sp.csr_matrix((np.fromfile(f'{t}/wt{k}','<f4').astype(float),np.fromfile(f'{t}/ix{k}','<u4'),st),(len(st)-1,m));m=len(st)-1;S.append(M)
    q2=np.fromfile(t+'/quads1','<u4').reshape(-1,4).astype(int)
S=(S[1]@S[0]).tocsr();nf=S.shape[0];tri=lambda q:np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]])
def normals(p,t):
    c=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]);o=np.zeros_like(p);[np.add.at(o,t[:,k],c) for k in range(3)];return o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-12)
def closest(P,V,T,k=24,N=None,NT=None,mincos=.2):
    """the nearest place on the scan that looks the same way: where, how far, which triangle, shares of its corners"""
    _,I=cKDTree(V[T].mean(1)).query(P,k);best=np.full(len(P),1e9);X=P.copy();bt=np.zeros(len(P),int);bw=np.zeros((len(P),3))
    for a in range(k):
        t=T[I[:,a]];A,B,C=V[t[:,0]],V[t[:,1]],V[t[:,2]];ab,ac,ap=B-A,C-A,P-A;d1=(ab*ap).sum(1);d2=(ac*ap).sum(1);d00=(ab*ab).sum(1);d01=(ab*ac).sum(1);d11=(ac*ac).sum(1);den=d00*d11-d01*d01+1e-18;v=(d11*d1-d01*d2)/den;w=(d00*d2-d01*d1)/den;ins=(v>=0)&(w>=0)&(v+w<=1);cand=[(np.stack([1-v-w,v,w],1),ins)]
        for(i,j)in((0,1),(1,2),(2,0)):p0,p1=V[t[:,i]],V[t[:,j]];e=p1-p0;s=np.clip(((P-p0)*e).sum(1)/((e*e).sum(1)+1e-18),0,1);c=np.zeros((len(P),3));c[np.arange(len(P)),i]=1-s;c[np.arange(len(P)),j]=s;cand.append((c,~ins))
        for c,good in cand:
            x=c[:,:1]*A+c[:,1:2]*B+c[:,2:]*C;dd=np.linalg.norm(x-P,axis=1);dd=np.where((NT[I[:,a]]*N).sum(1)>mincos,dd,dd+5) if N is not None else dd;g=good&(dd<best);best[g]=dd[g];X[g]=x[g];bt[g]=I[g,a];bw[g]=c[g]
    return X,best,bt,bw
def lap(Q,n):A=sp.coo_matrix((np.ones(4*len(Q)),(Q.ravel(),np.roll(Q,-1,1).ravel())),(n,n)).tocsr();A=((A+A.T)>0).astype(float);return sp.identity(n)-sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
L,L2,T,T2=lap(q0,n0),lap(q2,nf),tri(hq),tri(q2);D2=sp.identity(nf)-L2;cage=[];high=[];share=np.zeros((nf,len(HS['bones'])));label=np.zeros(nf,int)
def even(X,w,times):
    off=X;c=w.astype(float)
    for _ in range(times):num=D2@(off*c[:,None]);den=D2@c;e=num/np.maximum(den,1e-6)[:,None];off=np.where(w[:,None],.5*off+.5*e,e);c=np.where(w,1.,np.minimum(1.,den))
    return off,c
for who,V,p in(('woman',scan[0],yw[u].copy()),('man',scan[1],ym[u].copy())):
    NV=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);NV/=np.linalg.norm(NV,axis=1,keepdims=True)+1e-12
    for far,sm,lam in((.12,40,3.),(.10,20,1.),(.08,10,.4),(.06,5,.15),(.05,3,.06),(.05,2,.03),(.05,1,.02),(.05,1,.02)):
        v=S@p;X,d,bt,bw=closest(v,V,T,N=normals(v,T2),NT=NV,mincos=.35);ok_=(d<far)&(v[:,1]>-.86);off,w=even(X-v,ok_,sm);A=(S.T@sp.diags(w)@S+lam*(L.T@L)+1e-6*sp.identity(n0)).tocsc();b_=S.T@(w[:,None]*off);p=p+np.stack([sl.spsolve(A,b_[:,k]) for k in range(3)],1)
    p=np.round(p*8000)/8000;v=S@p;N=normals(v,T2);X,d,bt,bw=closest(v,V,T,N=N,NT=NV,mincos=.35);h=((X-v)*N).sum(1);good=(d<.02)&(v[:,1]>-.86);h=np.where(good,h,0)
    # a height that its neighbours know nothing of is no skin but a fault of the meeting: in the webs it is taken back
    m_=np.abs(D2@h-h);h=np.where(m_>.0045,D2@(D2@h),h);h=np.clip(h,-.016,.016);cage.append(p);high.append(h);after=np.linalg.norm(closest(v+N*h[:,None],V,T)[0]-v-N*h[:,None],axis=1)[good]
    print(who,'coarse net alone, mm: median',round(np.median(d[good])*100,3),'95%',round(np.quantile(d[good],.95)*100,2),'with the heights: 95%',round(np.quantile(after,.95)*100,3),'most',round(after.max()*100,2),'heights to',round(np.abs(h).max()*100,2))
    t=T[bt]
    for c in range(3):
        for k in range(4):np.add.at(share,(np.arange(nf),hb[t[:,c],k]),bw[:,c]*hs[t[:,c],k]/2)
    if who=='woman':label=nail[t[np.arange(nf),bw.argmax(1)]].astype(int)
W=sl.spsolve((S.T@S+.02*(L.T@L)+1e-6*sp.identity(n0)).tocsc(),sp.csc_matrix(S.T@share)).toarray();W=np.maximum(W,0);top=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,top,1);w/=w.sum(1,keepdims=True);w=np.round(w*255).astype(int);w[:,0]+=255-w.sum(1)
def put(raw):
    while len(D)%4:D.append(0)
    o=len(D);D.extend(raw);return o
step=max(np.abs(h).max() for h in high)/127;R={'from':len(D),'n':n0,'faces':len(q0),'fine':nf,'step':round(step,9),'joints':HS['joints'],'bones':HS['bones']}
R['ix']=put(ix.astype('<u2').tobytes());R['mx']=put(mx.astype('<u2').tobytes());R['quads']=put(q0.astype('<u2').tobytes());R['f']=put(np.round(cage[0]*8000).astype('<i2').tobytes());R['m']=put(np.round(cage[1]*8000).astype('<i2').tobytes());R['high']=put(np.concatenate([np.round(h/step) for h in high]).astype('i1').tobytes());R['b']=put(top.astype('u1').tobytes());R['w']=put(w.astype('u1').tobytes())
on=np.nonzero(label)[0];R['nails']=len(on);R['nail']=put(np.stack([on,label[on]],1).astype('<u2').tobytes());H['hand']=R
h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(path,'wb').write(struct.pack('<I',len(h))+h+D);print('hand',n0,'points,',nf,'refined,',len(on),'on nails,',len(D)-R['from'],'bytes; file',os.path.getsize(path))
