import numpy as np,json,scipy.sparse as sp
D='dump/'
f=lambda n,t:np.fromfile(D+n+'.bin',t)
R0=f('rest0','<f4').reshape(-1,3);Q0=f('quads','<u4').reshape(-1,4);RF=f('restFine','<f4').reshape(-1,3);TF=f('trisFine','<u4').reshape(-1,3).astype(int)
Q0=np.where(Q0>=65535,-1,Q0).astype(int)
who=json.load(open(D+'who.json'));people=f('people','<f4').reshape(len(who['who']),-1,3);BODY=who['body']
def sm(k,m):
    s=f(k+'_start','<u4');i=f(k+'_ix','<u4');w=f(k+'_wt','<f4');return sp.csr_matrix((w,i,s),shape=(len(s)-1,m))
S1=sm('one',BODY);S2=sm('two',S1.shape[0]);S=(S2@S1).tocsr()
QF=f('two_quads','<u4').reshape(-1,4).astype(int)
I=np.load('ict.npz')
