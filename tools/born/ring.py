import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from mh import *
from collections import defaultdict
B=I['base'];FI=I['F']
class Net:
    def __init__(s,Q):
        s.nb=defaultdict(set);s.ef=defaultdict(set)
        for f,q in enumerate(Q):
            q=[int(v) for v in q if v>=0]
            for a,b in zip(q,q[1:]+q[:1]):s.nb[a].add(b);s.nb[b].add(a);s.ef[(min(a,b),max(a,b))].add(f)
    def step(s,a,b):
        F=s.ef[(min(a,b),max(a,b))];c=[v for v in s.nb[b] if v!=a and not(s.ef[(min(b,v),max(b,v))]&F)]
        return c[0] if len(c)==1 else None
    def ring(s,a,b,most=200):
        r=[a,b]
        while len(r)<most:
            c=s.step(r[-2],r[-1])
            if c is None or c==a:return r,c==a
            r.append(c)
        return r,False
    def rows(s,e,n):
        """parallel rings: go across the faces from edge e=(a,b)"""
def edge_loops(Q):
    n=Net(Q);bd=[e for e,f in n.ef.items() if len(f)==1];nb=defaultdict(list)
    for a,b in bd:nb[a].append(b);nb[b].append(a)
    seen=set();L=[]
    for a in list(nb):
        if a in seen:continue
        l=[a];seen.add(a)
        while True:
            c=[v for v in nb[l[-1]] if v not in seen]
            if not c:break
            l.append(c[0]);seen.add(c[0])
        L.append(l)
    return L
if __name__=='__main__':
    for l in edge_loops(FI[:11144]):
        P=B[l];print('ICT open edge',len(l),P.min(0).round(1),P.max(0).round(1),l[:4])
    N=Net(FI[:11144]);M=Net(Q0)
    for e in [(3264,3262),(2822,2824),(2922,2921),(2919,2920)]:
        r=N.ring(*e) if e[1] in N.nb[e[0]] else None;print('ICT',e,r and (len(r[0]),r[1],B[r[0]].min(0).round(2),B[r[0]].max(0).round(2)))
    for e in [(5706,5707),(3332,3331),(3334,3333),(3419,3418),(4290,4289),(3475,3474)]:
        r=M.ring(*e) if e[1] in M.nb[e[0]] else None;print('MH',e,sorted(M.nb[e[0]]) if r is None else (len(r[0]),r[1],R0[r[0]].min(0).round(3),R0[r[0]].max(0).round(3)))
    for l in edge_loops(Q0):print('MH open edge',len(l),R0[l].min(0).round(2),R0[l].max(0).round(2),l[:4])
