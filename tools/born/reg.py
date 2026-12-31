"""Lay the MakeHuman head (refined once) onto the mean head of the ICT Face Model Light. Writes reg.npz: for each head point of the mid net a place on the ICT surface (quad, 4 weights) or -1, and the displacement."""
import sys,time,os;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from ring import *
from ras import *
import scipy.sparse as sp,scipy.sparse.linalg as sl
from scipy.spatial import cKDTree
B=I['base'].astype(float);FI=I['F'];N=Net(FI[:11144]);M=Net(Q0);OFF=np.array([0,72,0.])
mid0=(S1@R0[:BODY]).astype(float)*10-OFF;QM=f('one_quads','<u4').reshape(-1,4).astype(int);NM=len(mid0)
# --- landmarks (sitter's left; mirrored)
P=[];T=[];WT=[]
def lm(i,t,w=1.):P.append(i);T.append(np.asarray(t,float));WT.append(w)
def arc(X,ids):
    X=np.asarray(X);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))];return s/s[-1]
def lay(Mids,Ipts,w=1.):
    """points Mids (mid net ids in order along a line) onto the polyline Ipts by share of length"""
    a=arc(mid0[Mids],0);b=arc(Ipts,0)
    for i,t in zip(Mids,a):lm(i,[np.interp(t,b,np.asarray(Ipts)[:,k]) for k in range(3)],w)
def split(r,P,key0,key1):
    """a closed ring as two lines from the point key0 to the point key1"""
    a=r.index(key0);r=r[a:]+r[:a];b=r.index(key1);return r[:b+1],[r[0]]+r[:b-1:-1]
def two(rM,rI,cM,cI,w=1.):
    """closed ring on closed ring through two pairs of corners; the two halves matched by their middle"""
    m=split(rM,mid0,*cM);i=split(rI,B,*cI);
    if np.linalg.norm(mid0[m[0]].mean(0)-mid0[m[1]].mean(0)-(B[i[0]].mean(0)-B[i[1]].mean(0)))>np.linalg.norm(mid0[m[1]].mean(0)-mid0[m[0]].mean(0)-(B[i[0]].mean(0)-B[i[1]].mean(0))):i=i[::-1]
    for a,b in zip(m,i):lay(a,B[b],w)
arg=lambda r,P,k,s:max(r,key=lambda v:s*P[v,k])
# lids: rings of ICT from the open edge outward
L=[l for l in edge_loops(FI[:11144]) if len(l)==42 and B[l][:,0].mean()>0][0]
def outw(loop):
    s=set(loop);return [[u for u in N.nb[v] if u not in s and u not in SEEN][0] for v in loop]
SEEN=set(L);r1=outw(L);SEEN|=set(r1);r2=outw(r1);SEEN|=set(r2);r3=outw(r2)
mr=M.ring(3475,3474)[0];ms=M.ring(3419,3418)[0];mp=[[u for u in M.nb[v] if u in set(ms)][0] for v in mr];A=[mr,mp]
for _ in range(9):A.append([M.step(a,b) for a,b in zip(A[-2],A[-1])])
rim,mar=A[6],A[8]   # outer edge of the lid (lashes), inner edge (wet line)
ic=lambda r:(arg(r,B,0,-1),arg(r,B,0,1))
mc=lambda r:(arg(r,mid0,0,-1),arg(r,mid0,0,1))
cR,cI=mc(rim),ic(r3);same=lambda r,of,c:tuple(r[of.index(x)] for x in c)
two(rim,r3,cR,cI,3.);two(mar,r1,same(mar,rim,cR),same(r1,r3,cI),3.);two(A[7],r2,same(A[7],rim,cR),same(r2,r3,cI),2.)
eyeI=(B[21451:23021].min(0)+B[21451:23021].max(0))/2
H=json.load(open(D+'helpers.json'))['helpers'];eyeM=(R0[H['helper-l-eye']].mean(0)*10-OFF)
SACK=set(v for r in A[9:] for v in r)
# everything behind the lids goes with the eyeball
back=[i for i in range(NM) if np.linalg.norm(mid0[i]-eyeM)<1.75 and mid0[i,2]<eyeM[2]+1.0]
# nostril
nI=N.ring(5404,5063)[0];nM=M.ring(3635,3634)[0];two(nM,nI,(arg(nM,mid0,2,1),arg(nM,mid0,2,-1)),(arg(nI,B,2,1),arg(nI,B,2,-1)),2.)
def on(net,r0,r1,n):
    A=[r0,r1]
    for _ in range(n):
        x=[net.step(a,b) for a,b in zip(A[-2],A[-1])]
        if any(v is None for v in x):break
        A.append(x)
    return A
nI2=N.ring(5082,5083)[0];pair=[[u for u in N.nb[v] if u in set(nI2)][0] for v in nI];inI=on(N,nI,pair,14)
nM0=M.ring(3609,3588)[0];inM=on(M,nM0,[[u for u in M.nb[v] if u in set(nM)][0] for v in nM0],6);print('rings in the nostril',len(inI),len(inM),[round(float(B[r][:,1].mean()),2) for r in inI],[round(float(mid0[r][:,1].mean()),2) for r in inM])
deep=[]
for k,r in enumerate(inM[2:]):
    j=min(len(inI)-1,round((k+1)*(len(inI)-1)/max(1,len(inM)-2)));rI=inI[j];two(r,rI,(r[nM0.index(arg(nM0,mid0,2,1))],r[nM0.index(arg(nM0,mid0,2,-1))]),(rI[nI.index(arg(nI,B,2,1))],rI[nI.index(arg(nI,B,2,-1))]),1.);deep+=r
for a,b,w in[(5760,5031,.7),(3602,2700,1.),(3664,2308,1.),(297,4841,1),(2602,1147,1),(132,1358,.7),(2692,8,0)]:
    if w:lm(a,B[b],w)
# lips
def near_mid(x,y):
    c=np.where((np.abs(mid0[:,0]-x)<.25)&(np.abs(mid0[:,1]-y)<.25)&(mid0[:,2]>12))[0];n=mid0[c,2]>mid0[c,2].max()-.5;c=c[n];return c[np.argmin((mid0[c,0]-x)**2+(mid0[c,1]-y)**2)]
NMn=normals(mid0,tris(QM))
top=np.array([[0,6.684],[.03,6.688],[.065,6.700],[.095,6.702],[.15,6.686],[.20,6.655],[.235,6.625],[.262,6.609]])*10-[0,72];low=np.array([[0,6.498],[.06,6.500],[.11,6.509],[.15,6.521],[.19,6.543],[.22,6.566],[.243,6.588],[.264,6.607]])*10-[0,72]
for line,ids in((top,[0,4275,6200,6213]),(low,[5518,6461,6346,6213])):
    c=B[ids];tI=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))];tI/=tI[-1]
    if line is top:tM=np.interp(np.linspace(0,1,9),[0,1/3,2/3,1],[0,1/3,2/3,1]);kn=[0,3,5,7]
    else:kn=[0,2,4,7]
    for k in range(len(line)):
        t=np.interp(k,kn,tI);i=near_mid(*line[k]);q=np.array([np.interp(t,tI,c[:,a]) for a in range(3)]);lm(i,q,(1.2 if line is top else .12) if k<7 else 2.)
lm(468,B[5527],.6);lm(493,B[5517],1.);lm(474,B[5533],1);lm(494,B[5516],.6)
# ear: size and seat only
EAR=[(6446,6844),(6096,7125),(6131,7238),(6426,7429),(4179,7113),(6119,6758),(6128,7393)]
P=np.array(P);T=np.array(T);WT=np.array(WT)
ml=P;mirror=cKDTree(mid0).query(mid0*[-1,1,1])[1];P=np.r_[P,mirror[ml]];T=np.r_[T,T*[-1,1,1]];WT=np.r_[WT,WT]
# --- rigid: shift and nod only (both are in true size)
def rigid(a,b,w):
    w=w/w.sum();ca,cb=w@a,w@b;H_=((a-ca)*w[:,None]).T@(b-cb);U,_,Vt=np.linalg.svd(H_);R=Vt.T@np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))])@U.T;return R,cb-R@ca
R,t=rigid(T,mid0[P],WT);print('ICT to MH: nod %.2f deg'%np.degrees(np.arctan2(R[2,1],R[2,2])),'shift',t.round(2),'error after rigid mm',np.sqrt((((T@R.T+t)-mid0[P])**2).sum(1).mean())*10)
Bt=B@R.T+t;T=T@R.T+t
# --- dense places on ICT
g=np.linspace(.1,.9,5);uu,vv=[a.ravel() for a in np.meshgrid(g,g)];W4=np.stack([(1-uu)*(1-vv),uu*(1-vv),uu*vv,(1-uu)*vv],1)
q=FI[:11144].copy();q=q[q[:,3]>=0];pl=np.einsum('sk,fkc->fsc',W4,Bt[q]).reshape(-1,3);nv=normals(Bt,tris(FI[:11144]));nl=np.einsum('sk,fkc->fsc',W4,nv[q]).reshape(-1,3);nl/=np.linalg.norm(nl,axis=1,keepdims=True)
earI=np.zeros(len(pl),bool);kd=cKDTree(pl)
# --- which points of the mid net look for the surface
head=mid0[:,1]>-15.5
inside=np.zeros(NM,bool)
# reachable from the crown without crossing the rims: flood over the mid net
adj=[[] for _ in range(NM)]
for a,b,c,d in QM:
    for x,y in((a,b),(b,c),(c,d),(d,a)):adj[x].append(y);adj[y].append(x)
block=set(np.r_[mar,mirror[mar]].tolist())
# inner line of the lips and the rim of the nostril (rings on the coarse net, with the points between)
def full(r):
    s=list(r);se=set(r)
    for a,b in zip(r,r[1:]+r[:1]):
        c=set(adj[a])&set(adj[b]);s+=list(c)
    return s
block|=set(full(mar))|set(full(list(mirror[mar])))|set(full(nM))|set(full(list(mirror[nM])))
lip=M.ring(474,3774)[0] if 3774 in M.nb[474] else [];lo=M.ring(493,3787)[0] if 3787 in M.nb[493] else []
print('lip rings',len(lip),len(lo),len(back))
seen=np.zeros(NM,bool);st=[int(np.argmax(mid0[:,1]))];seen[st]=True
while st:
    v=st.pop()
    if v in block:continue
    for u in adj[v]:
        if not seen[u]:seen[u]=True;st.append(u)
first=set(u for v in full(mar) for u in adj[v]);back=[i for i in range(NM) if not seen[i] and np.linalg.norm(mid0[i]-eyeM)<2.3 and i not in first];print('behind the lids',len(back))
mouth=(np.abs(mid0[:,0])<4.2)&(mid0[:,1]<-3.8)&(mid0[:,1]>-9.6)&(NMn[:,2]<-.05)&(mid0[:,2]<15.5)
earM=np.zeros(NM,bool)
for s in(1,-1):earM|=(mid0[:,0]*s>6.55)&(mid0[:,1]>-4.7)&(mid0[:,1]<2.7)&(mid0[:,2]>1.6)&(mid0[:,2]<7.6)
# the ear keeps its own form: turned, scaled and moved so that its seat and outline lie where the measured ear has them
a=mid0[[x for x,_ in EAR]];b=Bt[[y for _,y in EAR]];ca,cb=a.mean(0),b.mean(0);U_,S_,Vt=np.linalg.svd((a-ca).T@(b-cb));Re=Vt.T@np.diag([1,1,np.sign(np.linalg.det(Vt.T@U_.T))])@U_.T;se=np.linalg.norm(b-cb)/np.linalg.norm(a-ca);print('ear: size x%.2f'%se,'left over mm',(np.linalg.norm((a-ca)@Re.T*se+cb-b,axis=1)*10).round(1))
core=np.zeros(NM,bool)
for s_ in(1,-1):core|=earM&(mid0[:,0]*s_>7.05)
earT=np.zeros((NM,3))
for s_ in(1,-1):i=np.where(core&(mid0[:,0]*s_>0))[0];earT[i]=(((mid0[i]*[s_,1,1]-ca)@Re.T*se+cb)*[s_,1,1])-mid0[i]
ok=seen&head&~earM
# inside of the mouth: hidden by a surface in front
fr=cKDTree(mid0[:,:2]).query(mid0[:,:2],k=40)[1];hid=np.array([(np.max(mid0[j,2][np.linalg.norm(mid0[j,:2]-mid0[i,:2],axis=1)<.14])-mid0[i,2])>.55 for i,j in enumerate(fr)])
ok&=~(hid&(np.abs(mid0[:,0])<5)&(mid0[:,1]<-3)&(mid0[:,2]>5));ok&=~(hid&(np.abs(mid0[:,0])<6)&(np.abs(mid0[:,1])<4)&(mid0[:,2]>8));lid=full(rim)+full(A[7])+full(mar)+[v for a,b in zip(full(A[7]),full(A[7])) for v in adj[a] if v not in set(A[5])];ok[lid]=False;ok[mirror[lid]]=False
print('points that look for the surface',ok.sum(),'of',head.sum())
# --- smoothness
use=np.where(mid0[:,1]>-17.5)[0];ix=-np.ones(NM,int);ix[use]=np.arange(len(use));n=len(use)
r=[];c=[];v=[]
for i in use:
    a=[ix[u] for u in set(adj[i]) if ix[u]>=0];r+=[ix[i]]*(len(a)+1);c+=a+[ix[i]];v+=[-1/len(a)]*len(a)+[1]
Lp=sp.csr_matrix((v,(r,c)),shape=(n,n));LL=(Lp.T@Lp).tocsc();
Dn=np.zeros((NM,3));fade=lambda y:np.clip((y+14.0)/3.5,0,1)
t0=time.time()
steps=[(60,0,1)]*1+[(20,.02,1),(20,.05,1),(8,.1,1),(8,.2,1),(3,.3,1),(3,.5,1),(1,.8,.7),(1,1,.7),(.35,1,.6),(.35,1,.5),(.12,1,.4),(.12,1,.4),(.05,1,.3),(.05,1,.3),(.02,1,.25),(.02,1,.25)]
for k,(lam,wd,wl) in enumerate(steps):
    cur=mid0+Dn;nn=normals(cur,tris(QM));w=np.zeros(NM);tg=np.zeros((NM,3))
    if wd:
        i=np.where(ok)[0];d,j=kd.query(cur[i],k=24);co=np.einsum('ikc,ic->ik',nl[j],nn[i]);cost=d+(co<.55)*9+(1-co)*.25;b=np.argmin(cost,1);jj=j[np.arange(len(i)),b];good=(co[np.arange(len(i)),b]>.55)&(d[np.arange(len(i)),b]<(1.5 if k<6 else .8));
        # towards the surface along its normal, a little along it
        q_=pl[jj];nq=nl[jj];dv=q_-cur[i];al=(dv*nq).sum(1,keepdims=True)*nq;tv=cur[i]+al+.15*(dv-al)
        w[i]=wd*good*fade(cur[i,1]);tg[i]=tv-mid0[i]
    A_=lam*LL+sp.diags(w[use]+1e-6);rhs=w[use,None]*tg[use]
    # still at the bottom of the neck, and what lies behind the lids
    s=(mid0[use,1]<-15.5)*50.;A_=A_+sp.diags(s)
    sb=np.zeros(n);tb=np.zeros((n,3));e=(Bt[21451:23021].min(0)+Bt[21451:23021].max(0))/2
    for sg in(1,-1):
        bi=np.array(back) if sg>0 else mirror[back];kk=ix[bi];kk=kk[kk>=0];sb[kk]=1.;tb[kk]=(eyeI*[sg,1,1])@R.T+t-eyeM*[sg,1,1]
    A_=A_+sp.diags(sb);rhs=rhs+sb[:,None]*tb
    pp=ix[P];Wl=np.zeros(n);Rl=np.zeros((n,3));np.add.at(Wl,pp,WT*wl*6);np.add.at(Rl,pp,(WT*wl*6)[:,None]*(T-mid0[P]));A_=A_+sp.diags(Wl);rhs=rhs+Rl
    ce=core[use]*0.;A_=A_+sp.diags(ce);rhs=rhs+ce[:,None]*earT[use]
    lu=sl.splu(A_.tocsc());X=lu.solve(rhs);Dn[use]=X
    if k in(0,6,10,16):
        cur=mid0+Dn;i=np.where(ok&(cur[:,1]>-10))[0];d,_=kd.query(cur[i]);print(k,'far from the surface, mm: middle %.2f, 95%% %.2f, most %.2f'%tuple(np.percentile(d*10,[50,95,100])),'marks %.2f mm'%(np.sqrt(((T-cur[P])**2).sum(1).mean())*10),'%.0f s'%(time.time()-t0))
# round the mouth the pinned border of the lips leaves kinks in the rows of the net: its points move along the surface, never off it, to the middle of their neighbours
zone=ok&(np.abs(mid0[:,0])<4)&(mid0[:,1]>-9.2)&(mid0[:,1]<-3.4)&(mid0[:,2]>10);nbr=[list(set(a)) for a in adj];zone&=np.array([all(ok[u] for u in a) for a in nbr]);zi=np.where(zone)[0];ra=np.concatenate([[k]*len(nbr[i]) for k,i in enumerate(zi)]);ca=np.concatenate([nbr[i] for i in zi]);Av=sp.csr_matrix((1/np.array([len(nbr[i]) for i in zi])[ra],(ra,ca)),shape=(len(zi),NM))
for k in range(14):
    cur=mid0+Dn;nn=normals(cur,tris(QM));d,j=kd.query(cur[zi],k=12);co=np.einsum('ikc,ic->ik',nl[j],nn[zi]);jj=j[np.arange(len(zi)),np.argmin(d+(co<.5)*9,1)];m=nl[jj];s=Av@cur-cur[zi];s-=(s*m).sum(1,keepdims=True)*m;off=((pl[jj]-cur[zi])*m).sum(1,keepdims=True)*m;Dn[zi]+=.5*s+np.where(np.linalg.norm(off,axis=1,keepdims=True)<.1,off,0)
# The red of the lips. The marks of the scans follow the foremost line of the upper lip and the flank of the lower one; on people the red begins lower on both: of the average face of thousands the surface is ours to a millimetre at every height, but its border of the red lies
# 3.6 to 4.1 mm lower above and 2.5 lower below, and photographs of a hundred people say the same (red 6.0 mm high in the middle seen from the front, 5.3 at a quarter of the width, 3.0 at three eighths; under the line 9.5, 8.1, 4.8). So the points slide along the surface, its form stays; what lies behind it, inside the mouth, stays where it is.
from scipy.interpolate import LinearNDInterpolator
RED_UP=[[0,.0130],[.03,.0140],[.065,.0150],[.095,.0162],[.1325,.0175],[.165,.011],[.20,.003],[.235,0],[1,0]];RED_LOW=[[0,.018],[.066,.021],[.1325,.025],[.17,.018],[.20,.010],[.235,.003],[.262,0],[1,0]]
at=lambda K,x:np.interp(np.abs(x),[k[0] for k in K],[k[1] for k in K]);rx,ry=mid0[:,0]/10,(mid0[:,1]+72)/10
for up in(1,0):
    near=ok&(np.abs(rx)<.36)&(ry>(6.609 if up else 6.30))&(ry<(6.86 if up else 6.609))&(mid0[:,2]>12);line=at((top+[0,72])/10,rx) if up else at((low+[0,72])/10,rx);e=ry-(6.611 if up else 6.606)
    d=at(RED_UP if up else RED_LOW,rx)*np.where(up*(ry<=line)+(1-up)*(ry>=line),e/np.where(np.abs(line-6.609)<.004,np.inf,line-(6.611 if up else 6.606)),np.clip((6.775-ry)/(6.775-line) if up else (ry-6.375)/(line-6.375),0,1))
    d*=np.clip((np.abs(e)-.004)/.012,0,1)                 # where the lips meet nothing moves
    i=np.where(near)[0];z_=mid0[:,2]/10;tree=cKDTree(np.c_[rx,ry][i]);front=np.array([z_[i[b]].max() for b in tree.query_ball_point(np.c_[rx,ry][i],.032)]);near[i[z_[i]<front-.055-.05*np.abs(rx[i])]]=False;i=np.where(near)[0];go=near&(d>.0004);j=np.where(go)[0];f=LinearNDInterpolator(np.c_[rx,ry][i],(mid0+Dn)[i]);q_=f(np.c_[rx[j],ry[j]-d[j]]);g=~np.isnan(q_[:,0]);j,q_=j[g],q_[g];cur=mid0+Dn;nn=normals(cur,tris(QM))
    dd,k=kd.query(q_,k=12);co=np.einsum('ikc,ic->ik',nl[k],nn[j]);kk=k[np.arange(len(j)),np.argmin(dd+(co<.5)*9,1)];m=nl[kk];q_=q_+((pl[kk]-q_)*m).sum(1,keepdims=True)*m;print('the red %s: %d points slide, mm: most %.1f'%('above' if up else 'below',len(j),np.linalg.norm(q_-cur[j],axis=1).max()*10));L_=np.linalg.norm(q_-cur[j],axis=1)*10;o_=np.argsort(-L_)[:12];print(np.c_[L_[o_],mid0[j[o_]]/10+[0,7.2,0],q_[o_]-cur[j[o_]]].round(2)) if os.environ.get('DBG') else 0;Dn[j]=q_-mid0[j]
np.savez('reg.npz',D=Dn,R=R,t=t,ok=ok,use=use,P=P,T=T,earM=earM)
Image=__import__('PIL.Image',fromlist=['Image'])
cur=mid0+Dn;Qh=QM[(mid0[QM,1].min(1)>-17)];Cc=(0,-2.,8)
pan=[]
for V,Q in((mid0,Qh),(cur,Qh),(Bt,FI[:11144])):
    pan.append(np.concatenate([draw(V,tris(Q),y,W=460,H=600,cen=Cc,scale=21) for y in(-.75,-1.5)]+[draw(V,tris(Q),0,-.35,W=460,H=600,cen=(0,-3.5,13),scale=62),draw(V,tris(Q),0,0,W=700,H=600,cen=(3.1,.8,12.5),scale=175)],1))
Image.fromarray(np.concatenate(pan)).save('reg.png')
