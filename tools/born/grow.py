"""The mean head of children, from the mean measured head of grown people and published measures by age (growth.json): a smooth warp that brings the marks of the face where they are at that age.
-> grow/heads.npz: H[sex, age] displacement from the standard net, dm, in the order of ix; ages"""
import sys,json;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lm import *
from scipy.optimize import least_squares
from scipy.interpolate import griddata
g=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'growth.json')));AGES=g['ages'];M_=g['measures'];F_=g['average_face']['measures'];skin=ix<BODY
LM=dict(g=234,n=169,se=132,mb=1563,prn=1554,sn=343,ls=455,sto=523,li=495,sl=724,pg=1662,gn=1796,fh=1692,tr=1743,v=879,op=962,en=2362,ex=2317,ps=2300,pi=2343,al=3844,ch=2677,cph=2734,t=4291,sa=4096,sba=4103,pra=4251,pa=4150,go=2996,zy=2551,eu=3217,ft=3690,orb=3913,chf=3751,nv=858,brow=2512,c1=1879,c2=882,c3=3186,c4=3180)
LMK={**LM,'t':4138,'sba':4442,'pra':4107,'pa':4124} # on the kit's own heads the points of the net lie elsewhere on the ear
# the neck under the skull: nobody measured it in this way, so it goes with the kit's children (their girths are right): how far these points move against the hole of the ear from a grown head to a child's
NECK_=dict(nv=(858,2.5),nl=(857,2.5),th=(797,8),th2=(787,10),nw=(None,6))
MID=['nl','th','th2','g','n','se','mb','prn','sn','ls','sto','li','sl','pg','gn','fh','tr','v','op','nv','c1','c2']
NECK_['nw']=(int(np.argmin(np.where(skin,np.linalg.norm(rest-[.5,6.1,.35],axis=1),9))),6)
LM.update({k:v[0] for k,v in NECK_.items()});LMK.update({k:v[0] for k,v in NECK_.items()})
kid=lambda sex,a:np.fromfile(O+f'kit{sex}{a}.bin','<f4').reshape(-1,3)*100
def setup(sex,V=None,LM=LM):
    V=((rest+A[sex]) if V is None else V).astype(float)*100;V=V.copy();P={k:V[i].copy() for k,i in LM.items()}
    for k in MID:P[k][0]=0
    # places on the cheeks: in the plane of the outer eye corners, and where the face is widest, at three heights
    V0=(rest+A[sex]).astype(float)*100;b=skin&(V0[:,0]>25)&(V0[:,1]>596)&(V0[:,1]<760)&(V0[:,2]>45)&(V0[:,0]<76);q=V[b]
    for name,y in(('prn',P['prn'][1]),('mouth',P['sto'][1]),('sl',P['sl'][1])):
        zs=np.linspace(55,P['ex'][2]+4,60);x=griddata(q[:,1:],q[:,0],np.c_[np.full(60,y),zs],method='linear');ok=~np.isnan(x);zs=zs[ok];x=x[ok];a=np.interp(P['ex'][2],zs,x);P['wa_'+name]=np.array([a,y,P['ex'][2]])
        if name!='prn':k=np.nanargmax(x);P['w_'+name]=np.array([x[k],y,zs[k]])
    return V,P
def fit(sex,k,V,P,Vb,Pb,show=False,T=None,tf=None,kids=None,more=()): # T, tf, kids: other aims than the years (woman.py); more: places that go as a share of others do
    names=list(P);X0=np.array([P[n] for n in names]);XB=np.array([Pb[n] for n in names]);mid=np.array([n in MID for n in names]);ax=X0;n=len(names);mir=~mid
    full=np.r_[XB,XB[mir]*[-1,1,1]];m=len(full);R=np.linalg.norm(full[:,None]-full[None],axis=2);Kk=np.hypot(R,ROUND);Pn=np.c_[np.ones(m),full];L=np.block([[Kk,Pn],[Pn.T,np.zeros((4,4))]]);Li=np.linalg.inv(L)
    at={q:i for i,q in enumerate(names)};T=T or(lambda q:M_[q]['smooth'][sex][k]/M_[q]['smooth'][sex][-1]);tf=tf or(lambda q:np.array(F_[q][sex],float));s=1.03
    pitch0=None
    d=lambda C,a,b:np.linalg.norm(C[at[a]]-C[at[b]])
    # their pose of the grown face against ours
    prof=['g','n','en','prn','sn','al','ls','ch','li','sl','pg','gn'];zt=np.array([tf('zex_'+q)[-1] for q in prof])*s;yt=np.array([tf('yex_'+q)[-1] if 'yex_'+q in F_ else np.nan for q in prof])*s;O=np.array([P[q][1:]-P['ex'][1:] for q in prof])
    use=~np.isnan(yt);c=(O[use,0]*yt[use]+O[use,1]*zt[use]).sum();q_=(O[use,0]*zt[use]-O[use,1]*yt[use]).sum();th=np.arctan2(q_,c);rot=lambda v,a:np.stack([v[...,0]*np.cos(a)-v[...,1]*np.sin(a),v[...,0]*np.sin(a)+v[...,1]*np.cos(a)],-1)   # (y,z)
    dist=[('g_op','g','op',1),('n_gn','n','gn',1),('se_gn','se','gn',1),('tr_gn','tr','gn',2),('sn_gn','sn','gn',1),('n_sto','n','sto',1),('sto_gn','sto','gn',1),('t_n','t','n',1),('t_sn','t','sn',1),('t_gn','t','gn',1),('n_sn','n','sn',1.5),('se_sn','se','sn',1.5),('sn_prn','sn','prn',1.5),('n_prn','n','prn',1.5),('sn_ls','sn','ls',2),('sn_sto','sn','sto',2),('ls_sto','ls','sto',2),('sto_li','sto','li',2),('sto_sl','sto','sl',2),('ex_en','ex','en',1.5),('ear_length','sa','sba',2),('ear_width','pra','pa',2)]
    wide=[('eu_eu','eu',1),('zy_zy','zy',1),('go_go','go',1.5),('t_t','t',1),('ft_ft','ft',2),('al_al','al',1.5),('ch_ch','ch',1.5),('cph_cph','cph',2),('en_en','en',1),('ex_ex','ex',1)]
    fh0=np.arctan2(P['orb'][1]-P['t'][1],P['orb'][2]-P['t'][2])
    def unpack(z):
        C=z[:-1].reshape(-1,3).copy();C[mid,0]=0;return C,z[-1]
    def res(z,detail=False):
        C,ph=unpack(z);r=[];lab=[]
        def add(l,v,w):r.append(np.atleast_1d(v)/w);lab.extend([l]*np.size(v))
        for q,a,b,w in dist:D0=d(X0,a,b);add(q,(d(C,a,b)/D0-T(q))*D0,w)
        for q,a,w in wide:D0=X0[at[a],0];add(q,(C[at[a],0]/D0-T(q))*D0,w)
        # upright measures, in the plane through ear and eye
        fh=np.arctan2(C[at['orb'],1]-C[at['t'],1],C[at['orb'],2]-C[at['t'],2]);U=lambda a,b,f:(lambda y,z:np.array([y*np.cos(f)-z*np.sin(f),y*np.sin(f)+z*np.cos(f)]))(C[at[a],1]-C[at[b],1],C[at[a],2]-C[at[b],2]) ;U0=lambda a,b:(lambda y,z:np.array([y*np.cos(fh0)-z*np.sin(fh0),y*np.sin(fh0)+z*np.cos(fh0)]))(P[a][1]-P[b][1],P[a][2]-P[b][2])
        for q,a,b,c,w in(('v_gn','v','gn',0,1),('t_v','v','t',0,1),('t_op','t','op',1,1.5),('t_se_horizontal','se','t',1,1)):D0=U0(a,b)[c];add(q,(U(a,b,fh)[c]/D0-T(q))*D0,w)
        # the profile against the outer corners of the eyes
        e=C[at['ex'],1:]
        for j,q in enumerate(prof):
            o=rot(C[at[q],1:]-e,th+ph);o0=rot(O[j],th);dz=(tf('zex_'+q)[k]-tf('zex_'+q)[-1])*s;add('z_'+q,o[1]-o0[1]-dz,1)
            if 'yex_'+q in F_:add('y_'+q,o[0]-o0[0]-(tf('yex_'+q)[k]-tf('yex_'+q)[-1])*s,1.5)
        N=rot(C[at['fh'],1:]-C[at['n'],1:],th+ph);N0=rot(P['fh'][1:]-P['n'][1:],th);add('fore_y',N[0]-N0[0]*T('ex_ex'),4);add('fore_z',N[1]-N0[1]-(tf('fore_z_top')[k]-tf('fore_z_top')[-1])*s,4)
        mb=rot(C[at['mb'],1:]-C[at['en'],1:],th+ph)[1]-rot(P['mb'][1:]-P['en'][1:],th)[1];add('mb',mb-(tf('midbridge_fwd_en')[k]-tf('midbridge_fwd_en')[-1])*s,1);add('mb_y',C[at['mb'],1]-mix_(C,at,'n','prn',(P['mb'][1]-P['n'][1])/(P['prn'][1]-P['n'][1])),2)
        for q,h in(('prn','prn'),('mouth','sto'),('sl','sl')):
            a='wa_'+q;add(a,C[at[a],0]-P[a][0]*tf(a)[k]/tf(a)[-1],1.5);o=rot(C[at[a],1:]-C[at['ex'],1:],th+ph)-rot(P[a][1:]-P['ex'][1:],th);add(a+'z',o[1],2);h_=rot(C[at[a],1:]-C[at[h],1:],th+ph)-rot(P[a][1:]-P[h][1:],th);add(a+'y',h_[0],2)
        for q,h in(('mouth','sto'),('sl','sl')):a='w_'+q;add(a,C[at[a],0]-P[a][0]*tf(a)[k]/tf(a)[-1],1.5);h_=rot(C[at[a],1:]-C[at[h],1:],th+ph)-rot(P[a][1:]-P[h][1:],th);add(a+'y',h_[0],3)
        cf=rot(C[at['chf'],1:]-C[at['pi'],1:],th+ph)[1]-rot(P['chf'][1:]-P['pi'][1:],th)[1];add('cheek_fwd',cf-(tf('cheek_fwd_eye')[k]-tf('cheek_fwd_eye')[-1])*s,1.5)
        # the lids open so far
        add('g_y',C[at['g'],1]-C[at['n'],1]-(P['g'][1]-P['n'][1])*T('ex_ex'),1) # between the brows it stays between the brows
        add('seat',(C[at['t']]-P['t'])[1:],.5) # where the ear is, it stays: nothing else says where the head stands
        D0=d(X0,'ps','pi');add('ps_pi',d(C,'ps','pi')-D0*T('ps_pi'),1)
        for a in('ps','pi'):o=(C[at[a],0]-C[at['en'],0])/(C[at['ex'],0]-C[at['en'],0])-(P[a][0]-P['en'][0])/(P['ex'][0]-P['en'][0]);add('lid_x',o*20,1)
        ph_=ph;add('turn',np.degrees(ph),3)
        # the vault keeps its form but for its length, breadth and height
        sx,sy,sz=T('eu_eu'),T('t_v'),T('t_op')
        for a in('op','v','c1','c2','c3','c4'):
            o=C[at[a]]-C[at['t']]*[0,1,1];o0=P[a]-P['t']*[0,1,1];zz=sz if o0[2]<0 else T('t_se_horizontal')
            if a!='op':add('vault '+a,o[2]-o0[2]*zz,2.5)
            if a!='v':add('vault '+a,o[1]-o0[1]*sy,2.5)
            if a in('c3','c4'):add('vault '+a,o[0]-o0[0]*sx,2.5)
        ka,kg=kids or(kid(sex,AGES[k]),kid(sex,18))
        for a,(i,w) in NECK_.items():
            o=C[at[a]]-C[at['t']]*[0,1,1];o0=P[a]-P['t']*[0,1,1];mv=(ka[i]-ka[4138]*[0,1,1])-(kg[i]-kg[4138]*[0,1,1]);add('neck '+a,o[1:]-o0[1:]-mv[1:],w)
            if a=='nw':add('neck '+a,o[0]-o0[0]*ka[i][0]/kg[i][0],w)
        br=rot(C[at['brow'],1:]-C[at['ps'],1:],th+ph)-rot(P['brow'][1:]-P['ps'][1:],th);add('brow',br[1]-(tf('brow_fwd_eye')[k]-tf('brow_fwd_eye')[-1])*s,1.5);add('browy',br[0]*.5,3);add('browx',C[at['brow'],0]-P['brow'][0]*T('ipd'),2)
        add('corner',C[at['ch'],1]-C[at['sto'],1]-(P['ch'][1]-P['sto'][1]),1)
        for a,by in more:add('with '+a,C[at[a]]-P[a]-sum(w*(C[at[b]]-P[b]) for b,w in by.items()),.6)
        # as smooth as it can be
        G=np.r_[C,C[mir]*[-1,1,1]];cf_=Li[:m]@np.r_[G,np.zeros((4,3))];e=np.einsum('ic,ij,jc->c',cf_,Kk,cf_);r.append(np.sqrt(np.maximum(0,-e))*BEND);lab.extend(['bend']*3)
        r=np.concatenate(r);return (r,lab,C) if detail else r
    z0=np.r_[(XB-Pb['t']*[0,1,1]+P['t']*[0,1,1]).ravel(),0.]
    S=least_squares(res,z0,method='trf',max_nfev=60);r,lab,C=res(S.x,True)
    if show:
        o=np.argsort(-np.abs(r));print(sex,AGES[k],'cost %.1f turn %.1f'%(S.cost,np.degrees(S.x[-1])),[(lab[i],round(float(r[i]),1)) for i in o[:9]])
    G=np.r_[C,C[mir]*[-1,1,1]];co=Li@np.r_[G,np.zeros((4,3))];Q=np.c_[np.hypot(np.linalg.norm(Vb[:,None]-full[None],axis=2),ROUND),np.ones(len(Vb)),Vb];return Q@co,C,names
def mix_(C,at,a,b,t):return C[at[a],1]+(C[at[b],1]-C[at[a],1])*t
ROUND=1. # mm: so far round each mark the warp is round and not pointed; the marks of the lids lie close together, and more than this makes it swing between them
BEND=float(sys.argv[1]) if len(sys.argv)>1 else .12
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    out=[]
    for kind in('grown','kit'):
        H=[]
        for sex in 'MF':
            V,P=setup(sex);B_=[setup(sex,rest*0+np.fromfile(O+f'kit{sex}{a}.bin','<f4').reshape(-1,3),LMK) if kind=='kit' else (V,P) for a in AGES]
            with ProcessPoolExecutor(8) as ex:R=list(ex.map(fit,[sex]*11,range(11),[V]*11,[P]*11,[b[0] for b in B_],[b[1] for b in B_],[True]*11))
            H.append([r[0] for r in R])
        out.append(H)
    out=np.array(out);np.savez('grow/heads.npz',grown=out[0],kit=out[1],V=np.array([setup(s)[0] for s in 'MF']),ages=AGES);print(out.shape)
