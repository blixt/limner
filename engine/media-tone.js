/* HOW DARK SOMEBODY IS, AND HOW THE LIGHT FALLS ON HIM, on one scale.        (owner: the printed styles; needs study.js and media-own.js when it is called)
   One ink on one sheet has few steps between them, and a skin and a shade both want some. Who adds the one to the other has nothing left for a dark face: skin takes the steps, and nose, lips and cheek stand on the last of them as one black patch.
   So the scale is dealt out before anything is drawn. Every skin gets a WINDOW of it, about equally high in steps that the eye can tell (L*, not ink); how dark somebody is only says where on the scale it lies. The window of the fairest ends at the paper, that of the
   darkest a little above the ink, for what lies below it belongs to hair, pupils, nostrils and the parting of the lips. Between them it slides, and nobody is on one side of a line.
   So it is on the sheets that were looked at (docs/compared/print.md, "Dark skin"): seen from a step away, a boy etched by Hollar in 1645 lies between L 28 and 46, his hair at 26; Catlett's sharecropper between 16 and 46.

     SI.tone.window(L, {paper, ink, up, down}) -> {lo, hi, at(t), share(t)}     L: the skin's own lightness; paper, ink: how light the sheet and the full black are (90, 13). t: the light on the form, 0 the deepest shade .. 1 the lightest place;
                                        at(t): how light the place is on the sheet, share(t): how much of it the ink covers for that, as ink and paper mix in the eye
     SI.tone.light(S, {under}) -> {g, w, h, t, map, at(x, y)}                   S: the study. The light on all bare skin as the study plans it, 0..1, measured on the face, on the same scale for every skin; -1 where there is none
     SI.tone.told(L) -> 0..1                                                    how much a skin has to be told by a tone of its own: 0 a fair one .. 1
     SI.tone.share(S, L, {paper, ink}) -> (x, y) -> 0..1                        all of it in one: what the ink should cover at that place of the skin, seen from a step away (L: true: how light it should be instead, in L*)
     SI.tone.way(S) -> {g, w, h, c, s}                                          the way of a cutter's tool over a face, for S.shade({form})
     SI.tone.bones(x, y)                                                        0..1: where the light stands on the bones (places on the standard head)
     SI.tone.plan(S, f) -> a plan for S.shade({tones}): f(t, x, y) -> a share, 0..1 */
{
const {clamp,mix,smooth}=SI,Y=L=>L>8?((L+16)/116)**3:L/903.3,star=y=>y>.008856?116*Math.cbrt(y)-16:903.3*y
const window=(L,{paper=90,ink=13,up=30,down=14,least=30}={})=>{const top=Math.min(paper,L+up),lo=Math.max(ink+4.5,Math.min(L-down,top-least)),hi=Math.max(top,lo+least),P=Y(paper),I=Y(ink),at=t=>mix(lo,hi,clamp(t));return{lo,hi,at,of:l=>clamp((P-Y(l))/(P-I)),share:t=>clamp((P-Y(at(t)))/(P-I))}}
/* the mean of the places round about that count, twice: a soft spot */const near=(V,on,w,h,r)=>{const N=w*h,run=A=>{const T=new Float32Array(N);for(let z=0;z<2;z++){for(let y=0;y<h;y++){let a=0;const o=y*w;for(let x=-r;x<w;x++){if(x+r<w)a+=A[o+x+r];if(x>r)a-=A[o+x-r-1];if(x>=0)T[o+x]=a/(2*r+1)}}for(let x=0;x<w;x++){let a=0;for(let y=-r;y<h;y++){if(y+r<h)a+=T[(y+r)*w+x];if(y>r)a-=T[(y-r-1)*w+x];if(y>=0)A[y*w+x]=a/(2*r+1)}}}return A},a=new Float32Array(N),b=new Float32Array(N);for(let i=0;i<N;i++)if(on[i]){a[i]=V[i];b[i]=1}run(a);run(b);for(let i=0;i<N;i++)a[i]=b[i]>1e-3?a[i]/b[i]:0;return a}
const light=(S,{under=.44}={})=>{if(S.light_)return S.light_;const T=S.tones(5,{plain:true}),{g,w,h,raw}=T,N=w*h,t=new Float32Array(N).fill(-1),map=new Uint8Array(N),V=[],own=new Uint8Array(256);for(const o of S.things)if(o&&(o.kind==='skin'||o.kind==='hand'))own[o.id]=1
 for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i++){const id=S.thing[Math.min(S.h-1,j*g+(g>>1))*S.w+Math.min(S.w-1,k*g+(g>>1))];if(!own[id])continue;map[i]=1;t[i]=raw[i];if(S.things[id].kind==='skin'&&j*g<S.chin[1]+.06*S.F)V.push(raw[i])}
 V.sort((a,b)=>a-b);const q=k=>V[Math.min(V.length-1,V.length*k|0)]??.5,hi=q(.97),lo=Math.min(q(.05),hi-under)/* a face in even light has little shade, and none is made for it */;for(let i=0;i<N;i++)if(map[i])t[i]=clamp((t[i]-lo)/(hi-lo),-.12,1.08)
 /* nose, lips and lids are small planes beside large ones: they are told a little louder against what lies round them, or the first row of strokes runs over them */{const R=S.B.rest,m=near(t,map,w,h,Math.max(1,Math.round(.045*S.F/g)));for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i++)if(map[i]){const q=(Math.min(S.h-1,j*g+(g>>1))*S.w+Math.min(S.w-1,k*g+(g>>1)))*3,a=Math.abs(R[q]),y=R[q+1],f=y<6.3||y>7.5?0:Math.max(Math.exp(-((a/.24)**2+((y-6.90)/.13)**2)),Math.exp(-((a/.32)**2+((y-6.60)/.14)**2)),.6*Math.exp(-(((a-.32)/.22)**2+((y-7.29)/.13)**2)));if(f>.02)t[i]=clamp(t[i]+1.15*f*(t[i]-m[i]),-.12,1.08)}}
 return S.light_={g,w,h,t,map,lo,hi,at(x,y){const X=x/g-.5,Y=y/g-.5,i=Math.floor(X),j=Math.floor(Y),a=X-i,b=Y-j;let s=0,n=0;for(let q=0;q<2;q++)for(let p=0;p<2;p++){const I=i+p,J=j+q;if(I<0||J<0||I>=w||J>=h)continue;const k=J*w+I;if(!map[k])continue;const z=(p?a:1-a)*(q?b:1-b)+1e-5;s+=z*t[k];n+=z}return n?s/n:-1}}}
/* Where the lamp stands on the bones of any face, and where who cuts or scrapes his lights out of a dark ground begins: brow, bridge and tip of the nose, its wing, cheek bone, lower lip, beside the corner of the mouth, chin. a outwards, y up on the standard head. */
const BONES=[[.17,7.66,.17,.10,.7],[0,7.14,.028,.20,.9],[0,6.955,.055,.045,1],[.125,6.915,.026,.030,.8],[.40,7.07,.12,.050,1],[.05,6.555,.13,.028,1.1],[.27,6.60,.04,.09,.55],[0,6.31,.09,.05,.8]],bones=(x,y)=>{const a=Math.abs(x);let v=0;for(const[X,Y_,rx,ry,k]of BONES){const d=((a-X)/rx)**2+((y-Y_)/ry)**2;if(d<4)v=Math.max(v,k*Math.exp(-d))}return v}
const plan=(S,f)=>{const L=light(S),{g,w,h,t,map}=L,raw=new Float32Array(w*h);for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i++)if(map[i])raw[i]=f(t[i],k*g+(g>>1),j*g+(g>>1));return{g,w,h,raw,value:raw,map}}
/* The hand of a cutter turns with every plane: level over the brow, round the socket, down the side of the nose, falling from the furrow under it to the corners of the mouth, and long down the cheek beside the edge of the face. Places on the standard head: a outwards, y up. */
const hyp=(x,y)=>Math.sqrt(x*x+y*y),TURNS=[
 [(a,y)=>.8*smooth(7.42,7.58,y),(a,y)=>[1,-.45*a]],
 [(a,y,s=round(a,y,.32,7.29,.25,.17))=>1.2*Math.exp(-(((s-.85)/.5)**2)),(a,y)=>[-(y-7.29)/.0289,(a-.32)/.0625]],
 [(a,y)=>1.8*smooth(.20,.14,a)*smooth(6.94,7.02,y)*smooth(7.44,7.34,y),()=>[-.30,1]],
 [(a,y)=>2.2*smooth(.29,.36,a)*smooth(7.24,7.10,y)*smooth(6.40,6.55,y),(a,y)=>[-(y-7.20)/1.04,a/.40]],
 [(a,y)=>1.5*smooth(.31,.25,a)*smooth(6.60,6.68,y)*smooth(6.93,6.87,y),(a,y)=>[1,-.25-2.6*a]],
 [(a,y)=>1.0*smooth(.46,.60,a)*smooth(7.05,7.25,y),(a,y)=>[-(y-7.10)/1.0,a/.38]]]
const round=(a,y,cx,cy,rx,ry)=>hyp((a-cx)/rx,(y-cy)/ry)
/* -> a way for S.shade({form}). calm: how far the turns run into each other (heads) */
const way=(S,{calm=.016}={})=>{const F=S.form,{g,w,h}=F,N=w*h,c=F.c.slice(),s=F.s.slice(),B=S.B,R=B.rest,O=B.nor,{right,up,front}=S.head,on=new Uint8Array(N),dot=(a,p)=>a[0]*O[p]+a[1]*O[p+1]+a[2]*O[p+2];if(S.hidden)return F
 for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i++){const q=Math.min(S.h-1,j*g+(g>>1))*S.w+Math.min(S.w-1,k*g+(g>>1));if(S.things[S.thing[q]]?.kind!=='skin')continue;on[i]=1;const X=R[q*3],y=R[q*3+1],a=Math.abs(X),e=X<0?-1:1;if(y<6.12||y>8.4||R[q*3+2]<-.2)continue;const nf=Math.max(.30,dot(front,q*3)),nr=dot(right,q*3),nu=dot(up,q*3);let C=.55*c[i],D=.55*s[i];
  for(const[much,to]of TURNS){const m=much(a,y);if(m<.02)continue;let[dx,dy]=to(a,y);const l=hyp(dx,dy)||1;dx*=e/l;dy/=l;const dz=-(nr*dx+nu*dy)/nf,u=dx*right[0]+dy*up[0]+dz*front[0],v=-(dx*right[1]+dy*up[1]+dz*front[1]),z=u*u+v*v||1;C+=m*(u*u-v*v)/z;D+=m*2*u*v/z}const l=hyp(C,D)||1;c[i]=C/l;s[i]=D/l}
 const k=Math.exp(-g/(calm*S.F));for(const V of[c,s])for(let z=0;z<2;z++){for(let i=1;i<N;i++)if(on[i]&&on[i-1])V[i]+=k*(V[i-1]-V[i]);for(let i=N-2;i>=0;i--)if(on[i]&&on[i+1])V[i]+=k*(V[i+1]-V[i]);for(let i=w;i<N;i++)if(on[i]&&on[i-w])V[i]+=k*(V[i-w]-V[i]);for(let i=N-w-1;i>=0;i--)if(on[i]&&on[i+w])V[i]+=k*(V[i+w]-V[i])}
 return{g,w,h,c,s}}
/* how much a skin is told by a tone of its own: 0 a fair one, whose light is the bare sheet, .. 1; between them the two ways of telling it go over into each other */const told=L=>smooth(62,50,L)
/* what the ink should cover at a place of the skin: (x, y) -> 0..1 */const share=(S,L,o={})=>{const W=window(L,o),T=light(S),R=S.B.rest,{w,h}=S,k=o.bones??.24,c=o.clear??.18,most=o.most??.93;return(x,y)=>{const t=T.at(x,y);if(t<-.5)return o.L?W.at(.4):W.share(.4);const i=(clamp(y|0,0,h-1)*w+clamp(x|0,0,w-1))*3;const v=t+k*bones(R[i],R[i+1])*smooth(.12,.5,t);return o.L?W.at(v):clamp(W.share(v)-c*smooth(.90,1.04,t),.03,most)}}
SI.tone={window,light,plan,share,told,way,bones,star,Y}
}
