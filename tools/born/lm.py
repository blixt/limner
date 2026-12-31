import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from mh import *
O='grow/';ix=np.fromfile(O+'ix.bin','<u2').astype(int);A={s:np.fromfile(O+f'adult{s}.bin','<f4').reshape(-1,3) for s in 'MF'}
if __import__('os').path.exists(O+'woman.npy'):A['F']=np.load(O+'woman.npy') # the measured one (woman.py)
rest=R0.astype(float)[ix]
if __name__=='__main__':
    P=(rest+A['M'])*100;r=rest
    mid=np.where((np.abs(r[:,0])<.004)&(ix<BODY)&(r[:,2]>.2))[0];o=mid[np.argsort(-r[mid,1])]
    for i in o:print(i,ix[i],r[i].round(3),P[i].round(1),end=' | ')
