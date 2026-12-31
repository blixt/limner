"""The mean head of women. The hundred shapes do not say who is a woman, and the kit's own difference between the sexes is half of the real one at the brows and too small at the jaw and the nose: a woman of ours had the brow and the profile of a man.
So she is bent, as the children are (grow.py), until her measures stand to the mean man's as they do in people (growth.json at 18: lengths and breadths; the average faces of women and men: brow, bridge, profile, cheeks). What is not measured stays as it was: her lids, her lips.
-> grow/woman.npy: her displacement from the standard net, dm, in the order of ix (lm.py takes it for A['F'])"""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
if os.path.exists('grow/woman.npy'):os.remove('grow/woman.npy')
from grow import *
from scipy.spatial import cKDTree
D='dump/';HOW=[float(v) for v in os.environ.get('HOW','1').split(',')][0]
pm=lambda q:M_[q]['smooth']['M'][-1];pf=lambda q:M_[q]['smooth']['F'][-1]
# between the brows, and from the brow up, no measure says anything: these go with those beside them
R0=(rest+A['F'])*100;G0=R0[LM['g']];near=lambda x,y:int(np.argmin(np.where(skin&(R0[:,2]>G0[2]-40),np.hypot(R0[:,0]-x,R0[:,1]-G0[1]-y),1e9)))
MORE=[('br1',near(11,1),dict(g=.7,brow=.3)),('br2',near(20,3),dict(g=.3,brow=.7)),('br3',near(44,6),dict(brow=1.)),('up0',near(0,14),dict(g=.6,fh=.4)),('up1',near(18,18),dict(g=.3,brow=.4,fh=.3)),('up2',near(40,22),dict(brow=.6,fh=.4))]
for q,i,_ in MORE:LM[q]=i
MID.append('up0')
(Vm,Pm),(V,P)=setup('M'),setup('F')
# our two, measured as grow.py measures them
PAIR=dict(g_op='g op',n_gn='n gn',se_gn='se gn',tr_gn='tr gn',sn_gn='sn gn',n_sto='n sto',sto_gn='sto gn',t_n='t n',t_sn='t sn',t_gn='t gn',n_sn='n sn',se_sn='se sn',sn_prn='sn prn',n_prn='n prn',sn_ls='sn ls',sn_sto='sn sto',ls_sto='ls sto',sto_li='sto li',sto_sl='sto sl',ex_en='ex en',ear_length='sa sba',ear_width='pra pa',ps_pi='ps pi')
WIDE=dict(eu_eu='eu',zy_zy='zy',go_go='go',t_t='t',ft_ft='ft',al_al='al',ch_ch='ch',cph_cph='cph',en_en='en',ex_ex='ex')
UP=dict(v_gn=('v','gn',0),t_v=('v','t',0),t_op=('t','op',1),t_se_horizontal=('se','t',1))
def our(P,q):
    if q in PAIR:a,b=PAIR[q].split();return np.linalg.norm(P[a]-P[b])
    if q in WIDE:return P[WIDE[q]][0]
    if q in UP:
        a,b,c=UP[q];f=np.arctan2(P['orb'][1]-P['t'][1],P['orb'][2]-P['t'][2]);y,z=P[a][1]-P[b][1],P[a][2]-P[b][2];return(y*np.cos(f)-z*np.sin(f),y*np.sin(f)+z*np.cos(f))[c]
KEEP={'ps_pi','sn_ls','ls_sto','sto_li','cph_cph'} # the lids and the lips differ by people and years more than by sex: hers stay
def T(q):
    a,b=our(Pm,q),our(P,q)
    return 1. if a is None or q in KEEP else 1+(pf(q)/pm(q)*a/b-1)*HOW
s=1.03;prof=['g','n','en','prn','sn','al','ls','ch','li','sl','pg','gn'];avg=lambda q,x:float(F_[q][x][-1]) if q in F_ else np.nan
def turned(P,x):
    zt=np.array([avg('zex_'+q,x) for q in prof])*s;yt=np.array([avg('yex_'+q,x) for q in prof])*s;O=np.array([P[q][1:]-P['ex'][1:] for q in prof]);u=~np.isnan(yt);th=np.arctan2((O[u,0]*zt[u]-O[u,1]*yt[u]).sum(),(O[u,0]*yt[u]+O[u,1]*zt[u]).sum());return lambda v:np.array([v[0]*np.cos(th)-v[1]*np.sin(th),v[0]*np.sin(th)+v[1]*np.cos(th)])
rm=rf=turned(Pm,'M') # one frame for both: a degree between them would be two millimetres at the chin
OUR=dict(fore_z_top=('fh','n',1),midbridge_fwd_en=('mb','en',1),cheek_fwd_eye=('chf','pi',1),brow_fwd_eye=('brow','ps',1));OUR.update({f'zex_{q}':(q,'ex',1) for q in prof});OUR.update({f'yex_{q}':(q,'ex',0) for q in prof})
def tf(q):
    f,m=avg(q,'F'),avg(q,'M')
    if q=='fore_z_top':return np.array([f,f]) # her brow is steeper than his; the average faces end at the hair and say little of it
    if q in OUR:a,b,c=OUR[q];d=lambda r,P:r(P[a][1:]-P[b][1:])[c]/s;return np.array([f+((f-m)-(d(rf,P)-d(rm,Pm)))*HOW,f])
    if q in P:return np.array([f*(1+(f/m*Pm[q][0]/P[q][0]-1)*HOW),f]) # breadths of the cheeks
    return np.array([f,f])
H,C,names=fit('F',0,V,P,V,P,True,T=T,tf=tf,kids=(kid('F',18),kid('F',18)),more=[(q,by) for q,_,by in MORE])
mi=cKDTree(rest).query(rest*[-1,1,1])[1];H=(H+H[mi]*[-1,1,1])/2
# the marks at the root of the nose lie close: over brow and root what they do is spread as wide as the bone under it is
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));u=np.where(skin&(V[:,1]>P['n'][1]-45)&(V[:,2]>P['ex'][2]-30))[0];X,Dv=V[u],(H-V)[u];y=X[:,1]-P['n'][1]
k_=np.exp(-((X[:,None]-X[None])**2).sum(-1)/2/8**2);w=np.maximum(sm(9,15,y),sm(-16,-4,y)*sm(17,10,np.abs(X[:,0])))[:,None]
H[u]+=w*(k_@Dv/k_.sum(1)[:,None]-Dv)
t=LM['t'];H[:,1:]+=V[t,1:]-H[t,1:]                      # where the ear was, it stays
# the balls of the eyes stay round and as large as they were, behind the lids
hd=json.load(open(D+'helpers.json'))['helpers'];pos={int(v):i for i,v in enumerate(ix)}
for side in 'lr':
    g=[pos[v] for k in(f'helper-{side}-eye',f'joint-{side}-eye') for v in hd[k]];ids=[pos[v] for v in hd[f'helper-{side}-eye']];near=np.argsort(np.linalg.norm(V-V[ids].mean(0),axis=1)+np.where(ix<BODY,0,1e3))[:60]
    H[g]=V[g]+(H[near]-V[near]).mean(0)
from places import lay # how full her cheeks are, how broad she is: led to the average face of women
W_=np.fromfile('grow/peopleF.bin','<f4').reshape(-1,3)*100;H=lay(H+W_,setup('F',(H+W_)/100)[1],'F',True)-W_
np.save('grow/woman.npy',(H/100-rest).astype('f4'))
d=np.linalg.norm((H-V)[skin],axis=1);print('she moves mm mean %.2f, 99%% %.1f'%(d.mean(),np.percentile(d,99)))
_,Q=setup('F',H/100)
if os.environ.get('SHOW'):
    for q in [*PAIR,*WIDE,*UP]:
        if q in M_:print('%-16s man %6.1f  woman was %6.1f  is %6.1f  should be %6.1f'%(q,our(Pm,q),our(P,q),our(Q,q),our(Pm,q)*pf(q)/pm(q)))
    rq=turned(Q,'F')
    for q,(a,b,c) in OUR.items():
        if q in F_:d=lambda r,P:r(P[a][1:]-P[b][1:])[c];print('%-16s man %6.1f  woman was %6.1f  is %6.1f  should be %6.1f'%(q,d(rm,Pm),d(rf,P),d(rq,Q),d(rm,Pm)+(avg(q,'F')-avg(q,'M'))*s))
