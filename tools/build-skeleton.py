"""Bones for the body of engine/figure.bin, and how the skin follows them: python3 tools/build-skeleton.py MAKEHUMAN_DATA PACK.npz JOINTS.npz   (numpy, scipy; after build-figure-low.py)

PACK holds the skeleton of Meta's Momentum Human Rig (MHR, Apache-2.0) carried over to the points of the MakeHuman base mesh (CC0): for each of the 127 joints its parent, its place beside it and its first turning; for each point the four joints it
follows and by how much; and for each joint the corrections of the skin that its turning asks for, which that model learned from scans of thousands of posed people. Which point of one net lies where on the other is told by NVIDIA's SOMA-X
(Apache-2.0). JOINTS: for each joint 60 points of the skin and their shares, whose sum is where the joint lies in anybody (least squares over 18 bodies of all builds). Changed here: only arms and legs are kept, of the left side (the right one is
its mirror image); fingers and toes go with hand and foot; numbers are rounded.

What figure.bin gets, as "rig" in the header: for `arm` and `leg`
  bones   the names, 0 is the trunk; ix: the points that follow (numbers of figure.bin); mx: the same points on the other side; b, w: four bones and shares (of 255) for each
  feel    the joints whose turning is felt by the corrections; six numbers each: two columns of the turning less those of no turning
  mend    [{n: points, k: patterns, at, f, s, m, i, a}]: v[at] += sum over k of f[k] * s[k] * (max(0, A x) M)[k], x the felt numbers `i`, A (24 x i) and M (24 x k). cm on a body 172 cm tall
and `joints`: for each name points and shares; `rest`: the usual angles of the arm in the pose of the net, radians."""
import json,struct,sys,os
import numpy as np
from scipy.spatial import cKDTree
here=os.path.dirname(os.path.abspath(__file__));path=os.path.join(here,'../engine/figure.bin');b=open(path,'rb').read();n=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+n]);D=bytearray(b[4+n:])
for k in('hand','rig'):
    if k in H:D=D[:H[k]['from']];del H[k]
N,low=H['vertices'],H['low'];f3=lambda at,c:np.frombuffer(bytes(D[at:at+c*12]),'<f4').reshape(-1,3)
rest=np.concatenate([f3(H['position'],N),f3(low['position'],low['vertices'])]);ok=np.r_[np.arange(H['body']),np.arange(N,len(rest))]
V=np.array([[float(x) for x in l.split()[1:4]] for l in open(os.path.join(sys.argv[1],'3dobjs/base.obj')) if l.startswith('v ')])[:13380]
# where each point of the base mesh is in figure.bin: by its place, and where two lie on each other by the faces round them
kd=cKDTree(rest[ok]);d,i=kd.query(V);assert d.max()<2e-3,d.max();to=ok[i];mirror=cKDTree(V).query(V*[-1,1,1])[1]
twice=len(to)-len(set(to));print('points',len(to),'on the same place',twice)
P=np.load(sys.argv[2]);J=[str(x) for x in P['joint_names']];Z=np.load(sys.argv[3]);zn=[str(x) for x in Z['names']]
def put(raw):
    while len(D)%4:D.append(0)
    o=len(D);D.extend(raw);return o
R={'from':len(D),'joints':{},'rest':{'clavicle':[0,.05,.09],'uparm':[.14,-.12,-.07],'elbow':.03,'lowarm':-.10,'wrist':[0,.16,.04]}}
SB,SW=P['skin_bones'],P['skin_weights'].astype(float)
arm=dict(names=['trunk','clavicle','uparm0','uparm1','uparm2','uparm3','uparm4','lowarm1','lowarm2','lowarm3','lowarm4','twist','hand'],feel=['clavicle','uparm','lowarm','uparm0','uparm1','uparm2','uparm3','uparm4','lowarm1','lowarm2','lowarm3','lowarm4','twist','hand'])
leg=dict(names=['trunk','upleg0','upleg1','upleg2','upleg3','upleg4','lowleg','lowleg1','lowleg2','lowleg3','lowleg4','foot'],feel=['upleg','lowleg','upleg0','upleg1','upleg2','upleg3','upleg4','lowleg1','lowleg2','lowleg3','lowleg4','foot'])
def ours(j,limb):
    """the name here of a joint of the rig, or None"""
    if not j.startswith('l_'):return None
    j=j[2:]
    if limb is arm:
        if j=='clavicle':return'clavicle'
        if j.startswith('uparm_twist'):return'uparm'+j[11]
        if j.startswith('lowarm_twist'):return'lowarm'+j[12]
        if j in('uparm','lowarm'):return j
        if j=='wrist_twist':return'twist'
        if any(k in j for k in('wrist','thumb','index','middle','ring','pinky')):return'hand'
    else:
        if j.startswith('upleg_twist'):return'upleg'+j[11]
        if j.startswith('lowleg_twist'):return'lowleg'+j[12]
        if j in('upleg','lowleg'):return j
        if any(k in j for k in('foot','talocrural','subtalar','transversetarsal','ball','toe')):return'foot'
def quiet(name):return not(name.endswith('wrist') or name.endswith('foot') or name.endswith('talocrural'))  # of what 'hand' and 'foot' stand for, whose turning counts
mm=lambda a:round(float(a),6)
# how the joints stand in the world when no angle is turned
quat=lambda q:(lambda x,y,z,w:np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]))(*(q/np.linalg.norm(q)))
def world(j):p=P['joint_parents'][j];r=quat(P['joint_prerotations'][j].astype(float));return r if p<0 else world(p)@r
R['bind']={'clavicle':[mm(x) for x in world(J.index('l_clavicle')).ravel()],'twist':[mm(x) for x in quat(P['joint_prerotations'][J.index('l_wrist_twist')].astype(float)).ravel()],'uparm':[mm(x) for x in world(J.index('l_uparm')).ravel()],'spine':[mm(x) for x in world(J.index('c_spine3')).ravel()],'upleg':[mm(x) for x in world(J.index('l_upleg')).ravel()],'lowleg':[mm(x) for x in world(J.index('l_lowleg')).ravel()]}
for key,L in(('arm',arm),('leg',leg)):
    names=L['names'];dense=np.zeros((13380,len(names)))
    for k in range(4):
        for j in np.unique(SB[:,k]):
            o=ours(J[j],L);m=SB[:,k]==j
            if o is None:continue
            c={'uparm':'uparm0','lowarm':'lowarm1','upleg':'upleg0'}.get(o,o);np.add.at(dense,(np.nonzero(m)[0],names.index(c)),SW[m,k]/255)
    mend=[];felt=set(np.nonzero(dense.sum(1)>.004)[0])
    for c in P['corrected']:
        c=str(c);o=ours(c,L)
        if o is None or(o in('hand','foot') and quiet(c)):continue
        mend.append(c);felt|=set(P[c+'.points'].tolist())
    dense[:,0]=np.maximum(0,1-dense[:,1:].sum(1));ix=np.array(sorted(felt));where={int(v):i for i,v in enumerate(ix)}
    top=np.argsort(-dense[ix],1)[:,:4];w=np.take_along_axis(dense[ix],top,1);w/=w.sum(1,keepdims=True);q=np.round(w*255).astype(int);q[:,0]+=255-q.sum(1)
    out=dict(bones=names,feel=L['feel'],n=len(ix),ix=put(to[ix].astype('<u2').tobytes()),mx=put(to[mirror[ix]].astype('<u2').tobytes()),b=put(top.astype('u1').tobytes()),w=put(q.astype('u1').tobytes()),mend=[])
    for c in mend:
        at=np.array([where[int(v)] for v in P[c+'.points']]);F=P[c+'.fields'];I=[];keep=[]
        for t,i in enumerate(P[c+'.inputs'].tolist()):
            o=ours(J[i//6+2],L)
            if o is None or(o in('hand','foot') and quiet(J[i//6+2])):continue  # the spine and the fingers are as they were
            keep.append(t);I.append(L['feel'].index(o)*6+i%6)
        A=P[c+'.weights'][:,keep];out['mend'].append(dict(of=c[2:],n=len(at),k=len(F),at=put(at.astype('<u2').tobytes()),f=put(F.tobytes()),s=[mm(x) for x in P[c+'.scale']],i=I,m=put(P[c+'.mix'].astype('<f4').tobytes()),a=put(A.astype('<f4').tobytes())))
    R[key]=out;print(key,len(ix),'points',len(mend),'corrections')
# The trunk, from the pelvis to the head: the whole body follows it, each limb by the bone it hangs on. own: that bone for every point; ix, b, w: the points that follow several.
trunk=['pelvis','spine0','spine1','spine2','spine3','neck0','neck1','head'];hang={'root':0,'body_world':0,'c_spine0':1,'c_spine1':2,'c_spine2':3,'c_spine3':4,'c_neck_twist0_proc':5,'c_neck':5,'c_neck_twist1_proc':6}
def of_trunk(j):
    while j not in hang:
        if j=='c_head':return 7
        j=J[P['joint_parents'][J.index(j)]]
    return hang[j]
v=np.zeros((13380,8))
for k in range(4):
    for j in np.unique(SB[:,k]):
        m=SB[:,k]==j;v[m,of_trunk(J[j])]+=SW[m,k]/255
v/=v.sum(1,keepdims=True);full=np.zeros(len(rest),'u1');near=cKDTree(V[:13380]).query(rest)[1];full[:]=np.argmax(v,1)[near];mixed=np.nonzero(v.max(1)<.996)[0];top=np.argsort(-v[mixed],1)[:,:4];w=np.take_along_axis(v[mixed],top,1);w/=w.sum(1,keepdims=True);q=np.round(w*255).astype(int);q[:,0]+=255-q.sum(1)
T=dict(bones=trunk,own=put(full.tobytes()),n=len(mixed),ix=put(to[mixed].astype('<u2').tobytes()),b=put(top.astype('u1').tobytes()),w=put(q.astype('u1').tobytes()),feel=['spine0','spine1','spine2','spine3','neck','neck1','neck0','head','clavicle-r','clavicle-l'],mend=[])
feels={'c_spine0':0,'c_spine1':1,'c_spine2':2,'c_spine3':3,'c_neck':4,'c_neck_twist1_proc':5,'c_neck_twist0_proc':6,'c_head':7,'r_clavicle':8,'l_clavicle':9}
for c in('c_spine0','c_spine1','c_spine2','c_spine3','c_neck'):
    F=P[c+'.fields'];I=[];keep=[]
    for t,i in enumerate(P[c+'.inputs'].tolist()):
        j=J[i//6+2]
        if j in feels:keep.append(t);I.append(feels[j]*6+i%6)
        else:print('not felt',c,j)
    T['mend'].append(dict(of=c[2:],n=F.shape[1],k=len(F),at=put(to[P[c+'.points']].astype('<u2').tobytes()),f=put(F.tobytes()),s=[mm(x) for x in P[c+'.scale']],i=I,m=put(P[c+'.mix'].astype('<f4').tobytes()),a=put(P[c+'.weights'][:,keep].astype('<f4').tobytes())))
R['trunk']=T;R['bind']['trunk']={n[2:]:[mm(x) for x in world(J.index(n)).ravel()] for n in('c_spine0','c_spine1','c_spine2','c_spine3','c_neck','c_head')};print('trunk',len(mixed),'points between bones')
for name,j in(('clavicle','l_clavicle'),('shoulder','l_uparm'),('elbow','l_lowarm'),('wrist','l_wrist'),('index','l_index1'),('middle','l_middle1'),('ring','l_ring1'),('pinky','l_pinky1'),('hip','l_upleg'),('knee','l_lowleg'),('ankle','l_foot'),('toes','l_ball'),('pelvis','root'),('spine0','c_spine0'),('spine1','c_spine1'),('spine2','c_spine2'),('spine3','c_spine3'),('neck','c_neck'),('head','c_head')):
    k=zn.index(j);p,s=Z['points'][k],Z['shares'][k];R['joints'][name]=dict(l=to[p].tolist(),r=to[mirror[p]].tolist(),s=[mm(x) for x in s])
H['rig']=R;h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(path,'wb').write(struct.pack('<I',len(h))+h+D);print('rig',len(D)-R['from'],'bytes; file',os.path.getsize(path))
