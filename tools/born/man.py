"""The mean head of the hundred scans, moved by what the mean of forty Swedes (people.cjs) lacks to lie where the average face of European men does (places.py), into engine/figure.bin ("born.mean"). Can be run again: what lies right does not move."""
import sys;out=sys.argv[1];sys.argv=sys.argv[:1]
import struct
from places import *
V,P=setup('M',(rest+A['M']+np.fromfile('grow/peopleM.bin','<f4').reshape(-1,3)));H=lay(V,P,'M',True);D_=(H-V)/100
b=open(out,'rb').read();n=struct.unpack('<I',b[:4])[0];J=json.loads(b[4:4+n]);D=bytearray(b[4+n:]);B=J['born'];o,s=B['mean'];o0=o;m=np.frombuffer(bytes(D[o:o+B['n']*6]),'<i2').reshape(-1,3)*s/32767
print('mean at',o,'from',B.get('from'))
N=m+D_;s=float(np.abs(N).max());D[o:o+B['n']*6]=np.round(N/s*32767).astype('<i2').tobytes();B['mean'][1]=s
h=json.dumps(J,separators=(',',':')).encode();h+=b' '*((4-(len(h)+4)%4)%4);open(out,'wb').write(struct.pack('<I',len(h))+h+bytes(D))
