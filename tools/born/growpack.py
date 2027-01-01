"""The heads of children (grow/final.npz) into engine/figure.bin, header entry born.grow."""
import sys,struct,json,numpy as np
out=sys.argv[1];K=int(sys.argv[2]) if len(sys.argv)>2 else 16
Z=np.load('grow/final.npz');F=Z['F'];ages=[int(a) for a in Z['ages']]
b=open(out,'rb').read();n=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+n]);D=bytearray(b[4+n:]);J=H['born']
if 'grow' in J:D=D[:J['grow']['from']+J['from']];J.pop('lids',None) # what lay behind is gone with it: lids.py says it again
if not J.get('corner'):   # the mean head of the grown gets its inner corners too, once
    sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));from canthus import canthus,rest
    o,sc_=J['mean'];m=np.frombuffer(bytes(D[o:o+J['n']*6]),'<i2').reshape(-1,3)*sc_/32767;V=canthus((rest+m)*100)/100-rest;print('corner moved mm',np.abs(V-m).max()*100);s_=np.abs(V).max();D[o:o+J['n']*6]=np.round(V/s_*32767).astype('<i2').tobytes();J['mean'][1]=float(s_);J['corner']=1
def put(a):
    while len(D)%4:D.append(0)
    o=len(D);D.extend(a.tobytes());return o-0
base=len(D);mu=F[[len(ages)-1,2*len(ages)-1]].mean(0);X=F-mu;U,S,Vt=np.linalg.svd(X,full_matrices=False);B=Vt[:K];sc=np.abs(B).max(1)/127;Bq=np.round(B/sc[:,None]);W=X@np.linalg.pinv(Bq*sc[:,None])
s=np.abs(mu).max();G={'from':base-J['from'],'K':K,'ages':ages,'size':[float('%.6g'%x) for x in sc],'f':[[float('%.5g'%x) for x in r] for r in W]}
print('J.from',J['from'],'mean at',J['mean'][0])
G['mean']=[put(np.round(mu/s*32767).astype('<i2')),float(s)];G['at']=put(Bq.astype('i1'));w=np.load('grow/woman.npy')-np.fromfile('grow/adultF.bin','<f4').reshape(-1,3);s=np.abs(w).max();G['woman']=[put(np.round(w/s*32767).astype('<i2')),float(s)];J['grow']=G;J['to']=len(D)
h=json.dumps(H,separators=(',',':')).encode();h+=b' '*((4-(len(h)+4)%4)%4);open(out,'wb').write(struct.pack('<I',len(h))+h+bytes(D));print('added',len(D)-base,'file',len(D)+len(h)+4)
