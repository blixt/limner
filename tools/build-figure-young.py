"""Hips, legs, feet and forearms of children for engine/figure.bin: python3 tools/build-figure-young.py MAKEHUMAN_DATA
tools/build-figure-low.py gives the lower body the shapes of grown people only. This adds the same of MakeHuman's baby and child (CC0) behind everything else, so that whoever is under eighteen can be seen whole. What is there already stays as it is; run again it does nothing twice."""
import json,struct,sys,os,gzip
here=os.path.dirname(os.path.abspath(__file__));path=os.path.join(here,'../engine/figure.bin');b=open(path,'rb').read();n=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+n]);D=bytearray(b[4+n:]);N,low=H['vertices'],H['low'];src=sys.argv[1]
at={}
for i in range(low['vertices']):at.setdefault(struct.unpack_from('<3f',D,low['position']+i*12),[]).append(N+i)
where={};v=0
for l in open(os.path.join(src,'3dobjs/base.obj')):
    if l.startswith('v '):
        k=struct.unpack('<3f',struct.pack('<3f',*map(float,l.split()[1:4])))
        if at.get(k):where[v]=at[k].pop(0)
        v+=1
left=sum(map(len,at.values()));assert not left,f'{left} points are not in base.obj'
files={f.split('.target')[0]:os.path.join(r,f) for r,_,fs in os.walk(os.path.join(src,'targets')) for f in fs if '.target' in f}
def put(raw):
    while len(D)%4:D.append(0)
    o=len(D);D.extend(raw);return o
new=size=0
for name in H['targets']:
    if not('-baby' in name or '-child' in name) or name in low['targets'] or name not in files:continue
    f=files[name];rows=[]
    for l in (gzip.open(f,'rt') if f.endswith('.gz') else open(f)):
        q=l.split()
        if len(q)==4 and q[0].isdigit() and int(q[0]) in where:
            d=[max(-32767,min(32767,round(float(x)*1000))) for x in q[1:]]
            if max(map(abs,d))>=1:rows.append((where[int(q[0])],*d))
    if not rows:continue
    rows.sort();low['targets'][name]=[len(rows),put(b''.join(struct.pack('<H',r[0]) for r in rows)),put(b''.join(struct.pack('<3h',*r[1:]) for r in rows))];new+=1;size+=len(rows)
h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
open(path,'wb').write(struct.pack('<I',len(h))+h+D);print(new,'shapes',size,'moves',os.path.getsize(path),'bytes')
