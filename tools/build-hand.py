"""The left hand of a woman and of a man, from scans, as engine/hand-shape.js:
     Blender -b --factory-startup human_base_meshes_bundle.blend -P tools/build-hand.py
The file is the bundle of human base meshes of the Blender Studio (download.blender.org/demo/asset-bundles/human-base-meshes, 1.4.1), its realistic bodies are by Dan Ulrich, CC0.
Kept: the hand and a short piece of the forearm at the second level of detail, for both bodies point for point alike, how much every point follows which bone, which face is a nail, and the joints.
The joints: between the parts of a finger where the maker of the mesh divided it; the knuckle as far behind the middle joint as the bones of a hand have it (Buryanov and Kotiuk 2010: 44.6 : 26.3 : 17.4 mm in the middle finger), a centimetre below the skin."""
import bpy,os,struct,base64,json,numpy as np
here=os.path.dirname(os.path.abspath(__file__));LEVEL=2
FING={1:(80,81,82,83),2:(76,77,78,79),3:(72,73,74,75),4:(68,69,70,71),5:(64,65,66,67)};SETS=[9]+[x for q in FING.values() for x in q];FORE=12
U=lambda v:v/np.linalg.norm(v)
def read(name,level):
    o=bpy.data.objects[name]
    if o.name not in bpy.context.scene.collection.objects:bpy.context.scene.collection.objects.link(o)
    o.modifiers[0].levels=level;bpy.context.view_layer.update();e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();n=len(e.vertices)
    p=np.empty(n*3,'f4');e.vertices.foreach_get('co',p);f=np.empty(len(e.loops),'i4');e.loops.foreach_get('vertex_index',f);s=np.empty(len(e.polygons),'i4');e.attributes['.sculpt_face_set'].data.foreach_get('value',s);N=np.empty(n*3,'f4');e.vertices.foreach_get('normal',N)
    return p.reshape(-1,3).astype('f8'),f.reshape(-1,4),s,N.reshape(-1,3).astype('f8')
def ray(p,f,o,d):
    t=np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]]);a,b,c=p[t[:,0]],p[t[:,1]],p[t[:,2]];e1,e2=b-a,c-a;h=np.cross(d,e2);q=(e1*h).sum(1);q=np.where(np.abs(q)>1e-16,q,1e9);s=o-a;u=(s*h).sum(1)/q;k=np.cross(s,e1);v=(k@d)/q;T=(e2*k).sum(1)/q;g=(u>=0)&(v>=0)&(u+v<=1)&(T>0);return T[g].min() if g.any() else .010
PP={2:.0425,3:.0470,4:.0435,5:.0345}
def joints(p,f,s,N,big):
    hf=f[np.isin(s,SETS+[FORE])]
    def ring(A,B):return np.array(sorted(set(f[np.isin(s,A)].ravel())&set(f[np.isin(s,B)].ravel())))
    J={};up={}
    for k,(x,y,z,nl) in FING.items():
        web=p[ring([x],[9])].mean(0);a=p[ring([x],[y])].mean(0);b=p[ring([y],[z,nl])].mean(0);tip=p[f[s==z].ravel()];d=U(b-a);J[k]=[web,a,b,tip[np.argmax(tip@d)]];up[k]=U(N[f[s==nl].ravel()].mean(0))
    back=U(up[2]+up[3]+up[4]+up[5]);r=p[ring([9],[FORE])].mean(0);arm=p[f[s==FORE].ravel()].mean(0)
    for k in(2,3,4,5):
        web,a,b,T=J[k];m=a+U(web-a)*PP[k]*big;m=m+back*(ray(p,hf,m,back)-.0105*big);J[k][0]=m
    along=U(J[3][0]-r);W=r+along*.013*big;side=U(np.cross(along,back));side*=np.sign((J[2][0]-J[5][0])@side)
    # the thumb begins at the wrist on the side of the index finger, a little towards the palm
    foot=W+side*.0145*big+along*.012*big-back*.005*big;J[1][0]=foot
    for k in(2,3,4,5):J[k].insert(0,W+side*(.0105,.0035,-.0035,-.0100)[k-2]*big+along*.018*big)
    return J,W,r-along*.075*big,back,up
def alike(name,ref,level):
    """The two bodies have the same faces, but some begin at another corner, and then the points made between the corners are counted another way: which point of this body is which of the other."""
    f0=lambda n:[list(q.vertices) for q in bpy.data.objects[n].data.polygons];A,B=f0(ref),f0(name);_,fa,_,_=read(ref,level);n=len(read(name,level)[0]);fb=read(name,level)[1];m=-np.ones(n,'i4');k=2**level;i=0
    # Blender counts the small faces of a face from the inside out: first those that touch no edge, then once round
    inner=[(x,y) for y in range(1,k-1) for x in range(1,k-1)];ring=[(x,0) for x in range(k)]+[(k-1,y) for y in range(1,k)]+[(x,k-1) for x in range(k-2,-1,-1)]+[(0,y) for y in range(k-2,0,-1)]
    def grid(f,i):
        G=np.zeros((k+1,k+1),'i4')
        for (x,y),q in zip(inner+ring,f[i:i+k*k]):G[y,x],G[y,x+1],G[y+1,x+1],G[y+1,x]=q
        return G
    for a,b in zip(A,B):
        if len(a)!=4:i+=len(a)*(k//2)**2;continue
        g,h=grid(fa,i),grid(fb,i);i+=k*k;c=lambda G:[G[0,0],G[0,k],G[k,k],G[k,0]]
        assert c(g)==a and c(h)==b,(a,b,c(g),c(h))
        r=b.index(a[0]);h=np.rot90(h,r);assert c(h)==a,(a,c(h));m[g.ravel()]=h.ravel()
    return m
out={};names=None
for name,tag,big in(('GEO-body_female_realistic','f',1),('GEO-body_male_realistic','m',1.045)):
    p,f,s,N=read(name,LEVEL);J,W,E,back,up=joints(*read(name,1),big);along=U(J[3][1]-W);keep=np.isin(s,SETS)|((s==FORE)&(((p[f].mean(1)-W)@along)>-.066*big));
    if tag=='m':m=alike(name,'GEO-body_female_realistic',LEVEL);p=p[np.where(m<0,0,m)]
    out[tag]=dict(p=p,f=f,s=s,keep=keep,J=J,W=W,E=E,back=back)
keep=out['f']['keep']&out['m']['keep'];F=out['f']['f'][keep]
used=np.unique(F);new=-np.ones(len(out['f']['p']),'i4');new[used]=np.arange(len(used));Q=new[F];S=out['f']['s'][keep]
names=['fore','wrist']+['palm%d'%k for k in(2,3,4,5)]+['finger%d-%d'%(k,j) for k in range(1,6) for j in(1,2,3)]
def segs(o):
    J=o['J'];L=[(o['E'],o['W']),(o['W'],o['W']+(J[3][1]-o['W'])*.25)]+[(J[k][0],J[k][1]) for k in(2,3,4,5)]
    for k in range(1,6):
        q=J[k][-4:] if k>1 else J[k];L+=[(q[0],q[1]),(q[1],q[2]),(q[2],q[3])]
    return L
def weights(o):
    """How much a point follows a bone: heat spread from the bones over the skin, as Blender does it, then nothing of one finger on another."""
    me=bpy.data.meshes.new('h');P=o['p'][used]*20;me.from_pydata(P.tolist(),[],Q.tolist());ob=bpy.data.objects.new('h',me);bpy.context.scene.collection.objects.link(ob);am=bpy.data.armatures.new('a');ar=bpy.data.objects.new('a',am);bpy.context.scene.collection.objects.link(ar);bpy.context.view_layer.objects.active=ar;bpy.ops.object.mode_set(mode='EDIT')
    for n,(a,b) in zip(names,segs(o)):
        e=am.edit_bones.new(n);e.head=a*20;e.tail=b*20
    bpy.ops.object.mode_set(mode='OBJECT');bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);ar.select_set(True);bpy.context.view_layer.objects.active=ar;bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    w=np.zeros((len(used),len(names)));G={g.index:g.name for g in ob.vertex_groups}
    for v in me.vertices:
        for g in v.groups:w[v.index,names.index(G[g.group])]=g.weight
    print(o['W'],'points without a bone',int((w.sum(1)<1e-6).sum()));return w
w=(weights(out['f'])+weights(out['m']))/2
part=-np.ones(len(used),'i4')
for k,q in FING.items():
    for x in q:part[np.unique(Q[S==x])]=k
for k in range(1,6):
    own=[names.index('finger%d-%d'%(k,j)) for j in(1,2,3)]
    for o in range(1,6):
        if o!=k:w[np.ix_(part==o,own)]=0
bad=w.sum(1)<1e-6;near=np.argmin(((out['f']['p'][used][bad][:,None]-out['f']['p'][used][~bad][None])**2).sum(2),1) if bad.any() else None
if bad.any():w[bad]=w[~bad][near]
# a little smoother over the net, so that no fold comes from one point alone
nb=[[] for _ in used]
for q in Q:
    for a,b in zip(q,np.roll(q,-1)):nb[a].append(b);nb[b].append(a)
w/=w.sum(1,keepdims=True)
for _ in range(4):w=np.array([.5*w[i]+.5*w[n].mean(0) for i,n in enumerate(nb)])
for k in range(1,6):
    own=[names.index('finger%d-%d'%(k,j)) for j in(1,2,3)]
    for o in range(1,6):
        if o!=k:w[np.ix_(part==o,own)]=0
w/=w.sum(1,keepdims=True)
def four(r):
    i=np.argsort(-r)[:4];v=r[i];v=v/v.sum();q=[int(round(x*255)) for x in v];q[0]+=255-sum(q);return[int(x) for x in i],q
for t in'fm':
    # both in one frame: x to the side of the thumb, y along the hand to the middle knuckle, z out of its back
    o=out[t];y=U(o['J'][3][1]-o['W']);z=U(o['back']-y*(o['back']@y));x=np.cross(y,z);x*=np.sign((o['J'][2][1]-o['J'][5][1])@x);R=np.array([x,y,z]);move=lambda v:(R@(np.asarray(v)-o['W']).T).T
    o['p']=move(o['p']);o['J']={k:[move(q) for q in v] for k,v in o['J'].items()};o['E']=move(o['E']);o['W']=np.zeros(3);print(t,'turned the right way' if np.linalg.det(R)>0 else 'mirrored')
data=b''
for t in'fm':
    o=out[t];q=np.round((o['p'][used]-o['W'])*10*8000).astype('i4');assert abs(q).max()<32767;data+=q.astype('<i2').tobytes()
fw=[four(r) for r in w];data+=bytes(x for i,_ in fw for x in i)+bytes(x for _,q in fw for x in q)+Q.astype('<u2').tobytes()
part_of={9:0,FORE:9};nail=np.zeros(len(used),'u1')
for k,q in FING.items():nail[np.unique(Q[S==q[3]])]=k
data+=nail.tobytes()
J={t:[[round(float(x),4) for x in (a-out[t]['W'])*10]+[round(float(x),4) for x in (b-out[t]['W'])*10] for a,b in segs(out[t])] for t in'fm'}
open(os.path.join(here,'../engine/hand-shape.js'),'w').write("/* The left hand of a woman and of a man: made by tools/build-hand.py from the realistic bodies of the Human Base Meshes of the Blender Studio (Dan Ulrich, CC0). points of both as 1/8000 dm from the wrist, bones and shares, faces, nails (1 .. 5: of which finger), then the joints. x to the side of the thumb, y to the middle knuckle, z out of the back. */\nSI.handShape={points:%d,faces:%d,bones:%s,joints:%s,data:'%s'}\n"%(len(used),len(Q),json.dumps(names,separators=(',',':')),json.dumps(J,separators=(',',':')),base64.b64encode(data).decode()))
print('DONE',len(used),'points',len(Q),'faces',len(data),'bytes')
