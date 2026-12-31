"""The inner corner of the eye where the measured heads have it (18.4 mm from the middle), not where the ring of the lids that was laid on it ends (21.2)."""
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lm import *
from ras import tris,normals
inv={int(v):i for i,v in enumerate(ix)};_Q=np.array([q for q in [[inv.get(int(v),-1) if v>=0 else -2 for v in q] for q in Q0 if q.max()<BODY] if -1 not in q]);_Q[_Q==-2]=-1;_T=tris(_Q)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def canthus(V,by=2.9,low=.7):
    """V: mm; -> moved"""
    V=V.copy();N=normals(V,_T);k=V[2317,0]/46.1
    for sg in(1,-1):
        en=V[2362]*[1,1,1] if sg>0 else None
        if sg<0:en=_en*[-1,1,1]
        else:_en=en.copy()
        x=V[:,0]*sg;u=x-en[0]*sg;dy=V[:,1]-en[1];nose=en[0]*sg-6*k
        f=np.where(u>=0,1-sm(0,23*k,u),np.clip(1+u/nose,0,1)**1.2);g=sm(12*k,2.5*k,np.abs(dy));z=sm(26*k,14*k,en[2]-V[:,2]);w=f*g*z*(ix<BODY)
        dx=-by*k*w;s=np.clip(-N[:,0]*sg/np.maximum(.35,N[:,2]),-.9,.9);V[:,0]+=sg*dx;V[:,2]+=dx*s*np.where(u<0,1,sm(5*k,0,u));V[:,1]-=low*k*w*sm(3*k,-3*k,np.abs(dy)*0+dy*0)  # the corner lies a little lower than the rest of the slit
    return V
