"""Adds the body below the waist to engine/figure.bin: python3 tools/build-figure-low.py MAKEHUMAN_DATA
MAKEHUMAN_DATA holds 3dobjs/base.obj and targets/**/*.target(.gz) (MakeHuman base mesh and targets, CC0; the data folder of the Blender extension MPFB is one).
figure.bin ends at the hips and just below the elbows. For a sitter with a bare chest engine/figure.js goes on from there: hips, thighs and shins to above the ankle, and the forearms to the wrist. They are kept in the header as "low":
the points and faces that join on to those of the bust (numbers from `vertices` on), the same shapes for them, and the joints of leg and wrist. What the bust has stays as it is, to the last byte. Nobody is ever drawn without cloth
round the hips: the mesh is the dressmaker's form that a loin cloth, a kilt or a wrapper lies on. The helper meshes of MakeHuman (genitals among them) are never read."""
import json,struct,sys,os,gzip
here=os.path.dirname(os.path.abspath(__file__));path=os.path.join(here,'../engine/figure.bin');b=open(path,'rb').read();n=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+n]);D=bytearray(b[4+n:]);N=H['vertices']
if 'low' in H:D=D[:H['low']['from']];del H['low']
rest=struct.unpack(f'<{N*3}f',bytes(D[H['position']:H['position']+N*12]));src=sys.argv[1]
V=[];faces=[];joints={};g=''
for l in open(os.path.join(src,'3dobjs/base.obj')):
    q=l.split()
    if not q:continue
    if q[0]=='v':V.append(tuple(map(float,q[1:4])))
    elif q[0]=='g':g=q[1]
    elif q[0]=='f':
        f=[int(t.split('/')[0])-1 for t in q[1:]]
        if g=='body':faces.append(f)
        elif g.startswith('joint-'):joints.setdefault(g[6:],set()).update(f)
key=lambda p:tuple(round(v*2000) for v in p);at={}
for i in range(H['body']):at.setdefault(key(rest[i*3:i*3+3]),i)
def mine(j):
    k=key(V[j])
    for a in(0,-1,1):
        for c in(0,-1,1):
            for d in(0,-1,1):
                i=at.get((k[0]+a,k[1]+c,k[2]+d))
                if i is not None:return i
old={}
for f in faces:
    for j in f:
        if j not in old:old[j]=mine(j)
Q=struct.unpack(f'<{H["faces"]*4}H',bytes(D[H['quads']:H['quads']+H['faces']*8]));have={frozenset(v for v in Q[i*4:i*4+4] if v!=65535) for i in range(H['faces'])}
mid=lambda k:[sum(V[i][a] for i in joints[k])/len(joints[k]) for a in range(3)]
E,W=mid('l-elbow'),mid('l-hand');arm=[W[k]-E[k] for k in range(3)];L2=sum(v*v for v in arm)
def far(p):return sum((abs(p[0]) if k==0 else p[k])*arm[k]-E[k]*arm[k] for k in range(3))/L2
keep=[]
for f in faces:
    o=[old[j] for j in f]
    if None not in o and frozenset(o) in have:continue
    P=[V[j] for j in f];x=sum(abs(p[0]) for p in P)/len(P);y=sum(p[1] for p in P)/len(P)
    if y>1.2 and x>2.6:
        if max(far(p) for p in P)<=1.02:keep.append(f)
    elif y<=1.3 and x<3 and min(p[1] for p in P)>-6.7:keep.append(f)
new=[];to={}
for f in keep:
    for j in f:
        if old.get(j) is None and j not in to:to[j]=N+len(new);new.append(j)
J={}
for name,k in(('hip','upper-leg'),('knee','knee'),('ankle','ankle'),('hand','hand')):
    for s in'lr':
        ids=[]
        for j in sorted(joints[f'{s}-{k}']):
            if j not in to:to[j]=N+len(new);new.append(j)
            ids.append(to[j])
        J[f'{s}-{name}']=ids
J['pelvis']=[]
for j in sorted(joints['pelvis']):
    if j not in to:to[j]=N+len(new);new.append(j)
    J['pelvis'].append(to[j])
shared=sum(1 for j,i in old.items() if i is not None and any(j in f for f in keep))
print('faces',len(keep),'new points',len(new),'joined at',shared)
def put(raw):
    while len(D)%4:D.append(0)
    o=len(D);D.extend(raw);return o
start=len(D);low={'from':start,'vertices':len(new),'faces':len(keep),'joints':J,'targets':{}}
low['position']=put(b''.join(struct.pack('<3f',*V[j]) for j in new));low['quads']=put(b''.join(struct.pack('<4H',*[(old[j] if old.get(j) is not None else to[j]) for j in f],*([65535]*(4-len(f)))) for f in keep))
files={}
for r,_,fs in os.walk(os.path.join(src,'targets')):
    for f in fs:
        if '.target' in f:files[f.split('.target')[0]]=os.path.join(r,f)
where={j:i for j,i in to.items()}
MORE=[]
size=0
for name in list(H['targets'])+MORE:
    if '-baby' in name or '-child' in name or name not in files:continue
    f=files[name];rows=[]
    for l in (gzip.open(f,'rt') if f.endswith('.gz') else open(f)):
        q=l.split()
        if len(q)==4 and q[0].isdigit() and int(q[0]) in where:
            d=[max(-32767,min(32767,round(float(v)*1000))) for v in q[1:]]
            if max(map(abs,d))>=1:rows.append((where[int(q[0])],*d))
    if not rows:continue
    rows.sort();low['targets'][name]=[len(rows),put(b''.join(struct.pack('<H',r[0]) for r in rows)),put(b''.join(struct.pack('<3h',*r[1:]) for r in rows))];size+=len(rows)
H['low']=low;print(len(low['targets']),'shapes',size,'moves')
h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
open(path,'wb').write(struct.pack('<I',len(h))+h+D);print(os.path.getsize(path),'bytes')
