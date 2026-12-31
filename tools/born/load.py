import numpy as np,glob,os,sys
from concurrent.futures import ProcessPoolExecutor
D=os.environ['ICT'].rstrip('/')+'/'
def verts(p):
    with open(p) as f:return np.array([l.split()[1:4] for l in f if l.startswith('v ')],dtype=np.float32)
if __name__=='__main__':
    base=verts(D+'generic_neutral_mesh.obj');F=[];
    vt=[];FT=[]
    for l in open(D+'generic_neutral_mesh.obj'):
        if l.startswith('f '):
            q=[x.split('/') for x in l.split()[1:]];i=[int(x[0])-1 for x in q];t=[int(x[1])-1 for x in q];F.append(i+[-1]*(4-len(i)));FT.append(t+[-1]*(4-len(t)))
        elif l.startswith('vt '):vt.append([float(x) for x in l.split()[1:3]])
    names=sorted(glob.glob(D+'*.obj'));idn=[n for n in names if os.path.basename(n).startswith('identity')];ex=[n for n in names if n not in idn and 'generic' not in n]
    with ProcessPoolExecutor(6) as P:I=np.stack(list(P.map(verts,idn,chunksize=4)))-base;X=np.stack(list(P.map(verts,ex,chunksize=4)))-base
    np.savez('ict.npz',base=base,F=np.array(F,np.int32),FT=np.array(FT,np.int32),vt=np.array(vt,np.float32),I=I,X=X,xn=np.array([os.path.basename(n)[:-4] for n in ex]))
    print(base.shape,base.min(0),base.max(0),I.shape,X.shape,[os.path.basename(n)[:-4] for n in ex]);print(np.sqrt((I**2).sum(2).mean(1))[:40].round(3))
