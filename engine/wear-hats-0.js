/* What the hats of single courts and peoples (wear-hats-*.js) are built with: the head measured round the axis of a seat, a standing cap of any section, seams, leaves of gauze on wire. They join the tools of wear-world-hats.js (SI.worldHats) once those are read. */
{
const {add,sub,mul,dot,cross,unit,clamp,mix,smooth}=SI,PI=Math.PI,TAU=2*PI
;(SI.hatsLater||=[]).push(T=>{const {cast,steps,cols,done,roundUV}=T,grid=SI.grid
/* Radius of the bare head round the axis of a seat, also under and over its plane: R(a, h). */
const headAt=(ctx,s,lo=-.75,hi=.70,n=8)=>{const N=48,G=steps(n,i=>{const y=mix(lo,hi,i/(n-1))*s.S,o=s.world(0,y,0),v=steps(N,k=>cast(ctx.bare,o,s.dir(k/N*TAU),1.7*s.S));return v.map((q,k)=>(v[(k+N-2)%N]+2*v[(k+N-1)%N]+3*q+2*v[(k+1)%N]+v[(k+2)%N])/9)});return(a,h)=>{const y=clamp((h/s.S-lo)/(hi-lo))*(n-1),i=Math.min(n-2,y|0),x=((a/TAU)%1+1)%1*N,k=x|0,u=x-k,g=j=>G[j][k%N]*(1-u)+G[j][(k+1)%N]*u;return mix(g(i),g(i+1),y-i)}}
/* A standing cap of any section. prof [[height dm, share of the ring, shift forward]] from the edge up; dx, dz: half width and depth when the section has become its own; sq 2 round .. 8 square; own: at which height that is.
   fold(a,v) dm outwards. -> {mesh, at(a,v,e)}: v runs along the profile. */
const body=(s,{prof,zc=0,dx,dz,sq=2.3,from=.35,fold=null,n=30,C=112,mat,base=true,level=0})=>{const S=s.S,SL=dot(s.fr,s.head.H.up),L=SI.resample(prof.map(p=>[p[0],p[1],p[2]||0]),n),pw=(v,e)=>Math.sign(v)*Math.abs(v)**e,e2=2/sq,at=(a,v,e=0)=>{const x=clamp(v)*(n-1),i=Math.min(n-2,x|0),u=x-i,p=[0,1,2].map(k=>mix(L[i][k],L[i+1][k],u)),h=p[0]*S,k=p[1],w=base?smooth(0,from,p[0]):1,r=s.ring(a),X=mix(Math.sin(a)*r,pw(Math.sin(a),e2)*dx,w),Z=mix(Math.cos(a)*r-zc*w,pw(Math.cos(a),e2)*dz,w),l=Math.hypot(X,Z)||1,q=k+((fold?fold(a,v):0)*smooth(0,.12,k)+e)/l;/* level: how far the top is brought from the slope of the seat back to the level */const zz=zc*w+Z*q+p[2]*S,y=level*smooth(0,.75,v)*SL;return s.world(X*q,h-(zz-zc)*y,zz+h*y)}
 const rows=[...(base?[cols(C,a=>at(a,0,-.022*S)).map(p=>add(p,s.up,.05*S)),cols(C,a=>at(a,0,-.016*S)).map(p=>add(p,s.up,-.004*S))]:[]),...steps(n,i=>cols(C,a=>at(a,i/(n-1))))],m=done(roundUV(grid(rows,{closed:true,mat}),s,mat));return{mesh:m,at,/* where along the profile a height (dm) lies */v:h=>{let i=1;while(i<n-1&&L[i][0]<h)i++;return clamp((i-1+clamp((h-L[i-1][0])/((L[i][0]-L[i-1][0])||1)))/(n-1))}}}
const seam=(P,r,mat)=>done(SI.tube(P,r,{sides:6,mat}))
/* A leaf of gauze on a wire: root in the middle of its foot, up and side its axes; w, h dm; tall: egg (1) or round (0); bend: how far the top leans along n. */
const leaf=(root,up,side,w,h,{mat,wire,r=.014,bend=0,tip=.5,skew=0,cup=0}={})=>{const n=cross(side,up),half=t=>w/2*(t<.58?mix(.55,1,smooth(0,.58,t)):Math.sqrt(Math.max(0,1-((t-.58)/.42)**(2+tip)))),pt=(t,x)=>add(add(add(root,up,h*t),side,x*half(t)+skew*t*t),n,bend*t*t+cup*x*x),g=done(grid(steps(19,i=>steps(11,j=>pt(i/18,j/5-1))),{mat})),E=[...steps(26,i=>pt(i/25,1)),...steps(26,i=>pt(1-i/25,-1))];const uv=g.uv;for(let i=0;i<uv.length;i++)uv[i]*=1;return[g,done(SI.tube(SI.resample(E,72),r,{sides:6,mat:wire}))]}
Object.assign(T,{headAt,body,seam,leaf})
})
}
