/* EDGES OF PLATES AND FINGERS IN THE FLAT PAINTED WAYS. A wall painter gives a thing its form with lines: where one hoop of iron lies over the next he draws a dark line under the edge and a light one along it, and he draws every finger of a closed hand. The outline of a thing by itself (contours) knows nothing of
   either, for all plates are one thing, and so are all fingers. They are found where the form itself has a step or a groove. What falls in folds from under a belt or a plate gets the hollow of every fold with a broader brush, and a paler stroke on its back.

     SI.antique.edges(P, T, {line, dark, light, w, fold})   P: the plan of look(); T: what was to be painted; line: the colour a finger is drawn with; dark, light: how strong the two lines at a plate are; w: how broad; fold: how strong the folds are
   It works on what was painted (P.rgb) and changes nothing else. */
{
const {clamp,smooth}=SI
SI.antique.edges=(P,T,{line=null,dark=.62,light=.50,w:W=1,fold=.42,pale=[.93,.92,.85]}={})=>{const{B,w,h,n,id,rgb,u}=P,D=B.depth,K=B.KIND,kd=B.kind;if(!D||P.hid&&!line)return 0
 const hard=new Uint8Array(256);for(const k of[K.metal,K.leather,K.horn,K.wood])if(k!==undefined)hard[k]=1;const G=new Uint8Array(n)/* 1 plates and straps, 2 hands and arms, 3 cloth that falls from under a belt or a plate */,low=P.chin[1]+.10*u,under=new Uint8Array(w),soft=new Set([K.wool,K.linen,K.silk,K.velvet]);let any=0,x0=w,x1=0,y0=h,y1=0
 for(let i=0,y=0;y<h;y++)for(let x=0;x<w;x++,i++){const c=id[i];if(!c)continue;const g=c>=10&&hard[kd[i]]?1:line&&kd[i]===K.skin&&y>low&&(y>low+1.1*u||Math.abs(x-P.mid)>1.0*u)?2:fold&&under[x]>3&&soft.has(kd[i])?3:0;if(g===1&&under[x]<9)under[x]++;if(!g)continue;G[i]=g;any++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(!any)return 0
 const nz=SI.noise2((P.seed^0x3A7)>>>0,64),dirs=R=>{const d=Math.max(1,Math.round(R*.72));return[[R,0],[0,R],[d,d],[d,-d]].map(([a,b])=>b*w+a)},R1=Math.max(2,Math.round(.026*u*W)),R2=Math.max(2,Math.round(.050*u)),R3=Math.max(3,Math.round(.11*u)),A=[null,dirs(R1),dirs(R2),dirs(R3)],pad=Math.max(R1,R2,R3)+1;x0=Math.max(pad,x0);y0=Math.max(pad,y0);x1=Math.min(w-pad-1,x1);y1=Math.min(h-pad-1,y1);let c=0
 for(let y=y0;y<=y1;y++)for(let x=x0,i=y*w+x0;x<=x1;x++,i++){const g=G[i];if(!g)continue;const d=D[i];let v=0,r=0;for(const o of A[g]){if(G[i+o]!==g||G[i-o]!==g)continue;const s=(D[i+o]+D[i-o])*.5-d;if(s>v)v=s;else if(-s>r)r=-s}
  if(g===2){if(v<.010)continue;const a=smooth(.010,.026,v)*(.62+.30*nz(x*.05,y*.05));for(let e=0;e<3;e++)rgb[i*3+e]+=(line[e]-rgb[i*3+e])*a;c++;continue}
  if(g===3){const f=nz(x*.05+80,y*.010);if(v>.014){const a=smooth(.014,.060,v)*fold*(.55+.8*f);for(let e=0;e<3;e++)rgb[i*3+e]*=1-a}else if(r>.018){const a=smooth(.018,.065,r)*fold*.62*(.35+1.1*nz(x*.05+9,y*.012));for(let e=0;e<3;e++)rgb[i*3+e]+=(.5*rgb[i*3+e]+.5*pale[e]-rgb[i*3+e])*a}continue}
  if(v>.007){const a=smooth(.007,.016,v)*dark*(.80+.30*nz(x*.03,y*.03));for(let e=0;e<3;e++)rgb[i*3+e]*=1-a;c++}else if(r>.007){const a=smooth(.007,.016,r)*light*(.70+.50*nz(x*.03+40,y*.03));for(let e=0;e<3;e++)rgb[i*3+e]+=(pale[e]*(.62+.38*clamp(P.tone?.[i]??1))-rgb[i*3+e])*a;c++}}
 return c}
}
