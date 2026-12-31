import numpy as np,numba as nb
@nb.njit(cache=True)
def ras(P,N,C,T,W,H):
    Z=np.full((H,W),-1e9,np.float32);A=np.zeros((H,W,7),np.float32)
    for t in range(len(T)):
        a,b,c=T[t];x0,y0,x1,y1,x2,y2=P[a,0],P[a,1],P[b,0],P[b,1],P[c,0],P[c,1];d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if d==0:continue
        for y in range(max(0,int(min(y0,y1,y2))),min(H-1,int(max(y0,y1,y2))+1)+1):
            for x in range(max(0,int(min(x0,x1,x2))),min(W-1,int(max(x0,x1,x2))+1)+1):
                u=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/d;v=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/d
                if u<-1e-5 or v<-1e-5 or u+v>1.00001:continue
                w=1-u-v;z=w*P[a,2]+u*P[b,2]+v*P[c,2]
                if z>Z[y,x]:
                    Z[y,x]=z
                    for k in range(3):A[y,x,k]=w*N[a,k]+u*N[b,k]+v*N[c,k];A[y,x,3+k]=w*C[a,k]+u*C[b,k]+v*C[c,k]
                    A[y,x,6]=1
    return A,Z
def tris(F):return np.concatenate([F[:,[0,1,2]],F[F[:,3]>=0][:,[0,2,3]]])
def normals(V,T):
    n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);N=np.zeros_like(V)
    for k in range(3):np.add.at(N,T[:,k],n)
    return N/np.maximum(1e-9,np.linalg.norm(N,axis=1,keepdims=True))
def draw(V,T,yaw=0,pitch=0,W=360,H=440,cen=(0,1,0),scale=15,C=None,bg=(.62,.6,.57),key=(-.55,.5,.67)):
    s=2;c,S=np.cos(yaw),np.sin(yaw);R=np.array([[c,0,S],[0,1,0],[-S,0,c]]);cp,sp=np.cos(pitch),np.sin(pitch);R=np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]])@R
    N=normals(V,T)@R.T;Q=(V-np.array(cen))@R.T;D=90.;f=D/(D-Q[:,2]);P=np.stack([W*s/2+Q[:,0]*scale*s*f,H*s/2-Q[:,1]*scale*s*f,Q[:,2]],1).astype(np.float32)
    if C is None:C=np.full_like(V,.62)
    A,Z=ras(P,N.astype(np.float32),C.astype(np.float32),T.astype(np.int32),W*s,H*s);n=A[...,:3];n=n/np.maximum(1e-9,np.linalg.norm(n,axis=2,keepdims=True))
    # shadow-less: key, fill, rim, a cheap occlusion from depth
    from scipy.ndimage import gaussian_filter
    z=np.where(Z>-1e8,Z,-12);occ=np.clip(1-.30*np.maximum(0,gaussian_filter(z,6*s)-z)-.10*np.maximum(0,gaussian_filter(z,20*s)-z),.25,1)
    k=np.array(key);k=k/np.linalg.norm(k);dif=lambda l,w:np.clip((n@np.array(l)/np.linalg.norm(l)+w)/(1+w),0,1)
    L=(1.05*dif(k,.12)+.28*dif((.8,.2,.5),.3)+.20*dif((0,1,.2),.6))[...,None];h=k+np.array([0,0,1]);h/=np.linalg.norm(h);sp=np.clip(n@h,0,1)**28*.10
    col=A[...,3:6]*L*occ[...,None]+sp[...,None];col=np.where(A[...,6:]>0,col,np.array(bg)**2.2);col=np.clip(col,0,1)**(1/2.2)
    return (col.reshape(H,s,W,s,3).mean((1,3))*255).astype(np.uint8)
