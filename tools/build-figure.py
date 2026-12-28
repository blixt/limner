"""Adds base shapes from MakeHuman (CC0) to engine/figure.bin: python3 tools/build-figure.py MAKEHUMAN_DIR name [name ...]
MAKEHUMAN_DIR holds base.obj and the .target files (makehuman/data/3dobjs and data/targets/macrodetails of github.com/makehumancommunity/makehuman).
figure.bin keeps only the head and trunk; its vertices are found again in base.obj by their position. A shape already in the file is replaced."""
import json,struct,sys,os
here=os.path.dirname(os.path.abspath(__file__));path=os.path.join(here,'../engine/figure.bin');b=open(path,'rb').read();n=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+n]);D=bytearray(b[4+n:]);N=H['vertices']
rest=struct.unpack(f'<{N*3}f',bytes(D[H['position']:H['position']+N*12]))
src=sys.argv[1];base=[tuple(map(float,l.split()[1:4])) for l in open(os.path.join(src,'base.obj')) if l.startswith('v ')]
# the same points, perhaps moved as a whole: try the shift between the highest points
key=lambda p:tuple(round(v*500) for v in p);best=None
top=max(range(N),key=lambda i:rest[i*3+1]);cand=sorted(base,key=lambda p:-p[1])[:400]
grid={}
for i,p in enumerate(base):grid.setdefault(tuple(round(v*200) for v in p),[]).append(i)
def find(p):
    k=[round(v*200) for v in p];m=None
    for a in(-1,0,1):
        for c in(-1,0,1):
            for d in(-1,0,1):
                for i in grid.get((k[0]+a,k[1]+c,k[2]+d),()):
                    e=sum((base[i][q]-p[q])**2 for q in range(3))
                    if m is None or e<m[0]:m=(e,i)
    return m
t=rest[top*3:top*3+3];hit=None
for c in [(0,0,0)]+[tuple(q[k]-t[k] for k in range(3)) for q in cand]:
    ok=sum(1 for i in range(0,N,97) if (m:=find([rest[i*3+k]+c[k] for k in range(3)])) and m[0]<1e-5)
    if hit is None or ok>hit[0]:hit=(ok,c)
    if ok>=len(range(0,N,97))*.98:break
shift=hit[1];ids=[];far=0
for i in range(N):
    m=find([rest[i*3+k]+shift[k] for k in range(3)])
    if not m or m[0]>1e-4:far+=1;ids.append(-1)
    else:ids.append(m[1])
print('shift',shift,'not found',far,'of',N)
if far>N*.002:sys.exit('the points do not match')
where={}
for i,j in enumerate(ids):where.setdefault(j,[]).append(i)
for name in sys.argv[2:]:
    rows=[]
    for l in open(os.path.join(src,name+'.target')):
        q=l.split()
        if len(q)==4 and q[0].isdigit():
            for i in where.get(int(q[0]),()):rows.append((i,*[max(-32767,min(32767,round(float(v)*1000))) for v in q[1:]]))
    rows=sorted(r for r in rows if any(r[1:]))
    if '--check' in sys.argv or name in H['targets']:
        c,o1,o2=H['targets'][name];have={struct.unpack_from('<H',D,o1+k*2)[0]:struct.unpack_from('<3h',D,o2+k*6) for k in range(c)};d=max((max(abs(a-b) for a,b in zip(have.get(r[0],(0,0,0)),r[1:])) for r in rows),default=0);print(name,'is there already; largest difference',d/1000,'dm');continue
    while len(D)%4:D.append(0)
    o1=len(D);D+=b''.join(struct.pack('<H',r[0]) for r in rows)
    while len(D)%4:D.append(0)
    o2=len(D);D+=b''.join(struct.pack('<3h',*r[1:]) for r in rows);H['targets'][name]=[len(rows),o1,o2];print(name,len(rows),'points')
h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
open(path,'wb').write(struct.pack('<I',len(h))+h+D);print(os.path.getsize(path),'bytes')
