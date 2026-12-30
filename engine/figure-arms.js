/* The arms of a sitter: how long and how thick, and the forms on them, from the shoulder to the wrist, after what has been measured on real people. The arm of the base figure is a smooth tube that hardly knows weight, and it is a tenth too short.

     SI.arms.table(who) -> {bmi, mid, fore, elbow, wrist, tall, fat, ...}   girths in dm at this weight, strength, age and height, and how lean he is
     SI.arms.ratio(spec)                                     how long the forearm is beside the upper arm, 1 for everybody who asks for nothing else
     SI.arms.lines(p, n, rest, table, joints, chest)         what is too fine for the coarse net: the edges of the muscles, tendons and veins, on lean, strong and old arms only

   Words of spec.body: arms {upper, lower: length, girth, foregirth, strength, wrists}, each -1 .. 1, 0 the ordinary for this body; all of them optional.

   figure.js runs this (SI.forms) on the coarse net in the modelling pose. There the elbow is bent: for the time of the work the arm is laid straight, in a frame of its own (d down the arm, f to the front, l outwards), and every point is brought
   to the skin of an arm that is worked out here: v goes 0 at the shoulder, 1 at the elbow, 2 at the wrist, a runs round the arm, 0 in front, 90 outside, 180 behind, -90 inside. The arm hangs with the thumb in front, so the wrist is broad from
   front to back and the elbow from side to side. Towards the shoulder the arm passes into what the trunk has there.

   Sources: middle of the upper arm by body mass index, sex and age NHANES 2017-18; flexed forearm, wrist and lengths ANSUR II 2012 (relaxed forearm .955 of the flexed); lengths of the bones de Leva 1996; share of fat Deurenberg 1991;
   ordinary weight of children WHO and CDC. Where the forms lie: the plates of Richer and Bridgman. docs/compared/arms.md has the tables. */
{
const {clamp,mix,smooth,add,sub,mul,dot,cross,len,unit,rotate}=SI,DEG=Math.PI/180
/* A curve through points: straight pieces rounded at the joints, never swinging past them. */
const curve=L=>{const n=L.length,m=L.map((q,i)=>{if(!i||i===n-1)return 0;const a=(q[1]-L[i-1][1])/(q[0]-L[i-1][0]),b=(L[i+1][1]-q[1])/(L[i+1][0]-q[0]);return a*b<=0?0:2*a*b/(a+b)});return x=>{if(x<=L[0][0])return L[0][1];if(x>=L[n-1][0])return L[n-1][1];let i=0;while(x>L[i+1][0])i++;const h=L[i+1][0]-L[i][0],t=(x-L[i][0])/h,u=1-t;return u*u*(1+2*t)*L[i][1]+u*u*t*h*m[i]+t*t*(3-2*t)*L[i+1][1]-t*t*u*h*m[i+1]}}
const line=L=>x=>{const n=L.length;let i=0;while(i<n-2&&x>L[i+1][0])i++;return L[i][1]+(L[i+1][1]-L[i][1])*(x-L[i][0])/(L[i+1][0]-L[i][0])}
/* ---- How thick ---- body mass index at six places of the slider, and cm at those six, for a man of 175 cm and a woman of 162. */
const AT=[-.1,.15,.5,.8,1,1.3],BMI=[15.5,18.5,23.5,29,35,46],by=Y=>line(BMI.map((b,i)=>[b,Y[i]])),bmiOf=line(AT.map((a,i)=>[a,BMI[i]]))
const MID=[[30,by([24.4,27.1,31.3,35.4,39.3,44.9]),by([21.6,24.2,28.3,32.4,36.6,43.1])],[50,by([23.3,26.1,30.4,34.6,38.7,44.5]),by([21.5,24.2,28.3,32.4,36.4,42.4])],[67,by([21.8,24.9,29.4,33.8,37.8,43]),by([21.6,24.1,28.1,32,35.9,41.8])],[82,by([21.2,23.9,28,32.2,36.4,43.2]),by([20.3,22.8,26.8,30.9,35.1,41.9])]]
const FORE=[by([25.3,26.8,29.3,31.6,33.9,37.1]),by([21.8,23.3,25.6,27.9,29.9,32.8])],WRIST=[by([16.3,16.6,17.1,17.7,18.5,20.3]),by([14.1,14.6,15.3,15.9,16.5,17.2])]
/* Children: the ordinary body mass index, the girth of the arm as a share of the height, and forearm and wrist as shares of that and of the height; length of the upper arm likewise. */
const USUAL=curve([[2,16],[5,15.3],[8,15.9],[10,16.6],[12,17.8],[14,19.3],[16,20.7],[18,21.9]]),CHILD=curve([[2,.172],[3,.166],[5,.154],[7,.149],[9,.146],[11,.146],[13,.148],[15,.156],[17,.163],[19,.170]]),KIDWRIST=curve([[2,.121],[3,.115],[5,.107],[7,.101],[9,.098],[12,.096],[16,.096]]),KIDLONG=curve([[2,.142],[5,.1496],[9,.1547],[14,.1585],[18,.1605]])
const words=s=>{const a=(s.body?.arms||s.arms)||{},f=k=>clamp(a[k]||0,-1,1);return{upper:f('upper'),lower:f('lower'),girth:f('girth'),foregirth:f('foregirth'),strength:f('strength'),wrists:f('wrists')}}
const ratio=s=>{const w=words(s);return(1+.09*w.lower)/(1+.09*w.upper)}
/* tall: how high he is, dm */
const table=({age,fem=0,weight=.5,muscle=.5,tall=null,spec={}})=>{const w=words(spec),grown=smooth(14,19.5,age),bmi=bmiOf(weight),m=clamp(muscle+.35*w.strength,-.1,1.25),two=f=>mix(f(0),f(1),fem),H=tall||two(q=>[17.5,16.2][q])
 let i=0;while(i<2&&age>MID[i+1][0])i++;const late=clamp((age-MID[i][0])/(MID[i+1][0]-MID[i][0])),big=two(q=>H/[17.5,16.2][q])/10,strong=2*(m-.5)
 let mid=two(q=>mix(MID[i][q+1](bmi),MID[i+1][q+1](bmi),late))*big,fore=two(q=>FORE[q](bmi))*.955*big*(1-.06*smooth(55,85,age)),wrist=two(q=>WRIST[q](bmi))*big
 if(grown<1){const share=Math.pow(bmi/23.5,.79),a=Math.max(2,Math.min(age,19)),k=CHILD(a)*H*share,kf=k*mix(.97,.95,smooth(3,12,a)),kw=KIDWRIST(a)*H*Math.pow(bmi/23.5,.30);mid=mix(k,mid,grown);fore=mix(kf,fore,grown);wrist=mix(kw,wrist,grown)}
 mid*=(1+.10*strong*mix(.6,1,grown))*(1+.14*w.girth);fore*=(1+.07*strong*mix(.6,1,grown))*(1+.12*w.foregirth);wrist*=(1+.02*strong)*(1+.09*w.wrists)
 /* the share of fat, and from it how clearly what lies under the skin shows (what the later years add lies on the trunk, not here); women carry a tenth of their weight more of it, and it hides no more than the rest does on a man */
 const fat=grown<1&&age<14?mix(17,22,fem)+1.6*(bmi-23.5)*.7:1.2*bmi+.23*Math.min(age,42)-10.8*(1-fem)-5.4-16*(m-.5),lean=clamp(1-(fat-9*fem-7)/27),clear=lean*lean*(3-2*lean)*mix(.45,1,smooth(11,19,age)),old=smooth(52,84,age)
 return{bmi,tall:H,mid,fore,wrist,elbow:.30*mid+.62*fore+.10*wrist,fat,plump:smooth(20+9*fem,38+9*fem,fat),clear,old,might:clamp(mix(.30,1,smooth(9,19,age))*mix(1,.72,fem)*(.35+1.30*m)*(1-.32*old),.08,1.9),upper:H/1.013*mix(KIDLONG(Math.min(age,18)),two(q=>[.162,.159][q]),grown)*(1+.09*w.upper),ratio:ratio(spec)}}
/* ---- The forms round the arm ---- how far the skin lies from the middle line, as a share of the mean there. hill: a rounded form round a place, wide so many degrees, longer upwards and downwards by its own measures. */
const away=(a,b)=>{let d=a-b;while(d>180)d-=360;while(d<-180)d+=360;return d},hill=(a,at,wide,v,mid,up,down=up)=>{const x=away(a,at)/wide,y=(v-mid)/(v<mid?up:down);return Math.exp(-x*x-y*y)}
const BROAD=curve([[0,.02],[.30,.045],[.55,.075],[.78,.02],[.97,-.055],[1.12,-.05],[1.30,-.035],[1.48,.02],[1.66,.095],[1.82,.150],[1.95,.175],[2.05,.170]])
const forms=T=>{const{clear:c,might:g,plump:p,old:o}=T,soft=mix(.30,1,c),M=g*soft,bone=mix(1.25,.22,p)*mix(1,1.15,o)
 return(a,v)=>{let k=BROAD(v)*Math.cos(2*a*DEG);if(v<.95){
   // the shoulder muscle ends in a point on the outside, half way down; the biceps stands in front and is steepest near the elbow; the triceps behind has two heads and a flat tendon below them
   k+=.100*g*mix(.6,1,c)*hill(a,94,mix(66,34,smooth(.12,.46,v)),v,.16,.22,.155)-.055*M*hill(a,96,34,v,.545,.10,.12)
   k+=.135*M*hill(a,-12,42,v,.60,.23,.145)+.100*M*hill(a,146,34,v,.37,.18,.17)+.100*M*hill(a,-146,36,v,.42,.22,.20)-.070*M*hill(a,180,26,v,.76,.13,.15)-.045*M*(hill(a,80,22,v,.72,.11,.13)+hill(a,-86,22,v,.55,.24,.24))
   // flesh that has no strength hangs from the back of the arm
   k+=(.085*p+.055*o*(1-.5*g))*hill(a,-168,60,v,.44,.26,.22)}
  if(v>.62&&v<1.85){
   // the elbow: the point of the ulna behind, the two knobs of the upper arm bone, the inner one larger, the hollow in front
   k+=bone*(.135*hill(a,180,26,v,1.0,.055,.045)+.135*hill(a,-108,24,v,.965,.055,.045)+.050*hill(a,122,20,v,.975,.045,.04)-.040*hill(a,150,18,v,.99,.05,.05)-.035*hill(a,-148,18,v,.985,.05,.05)-.030*hill(a,180,26,v,1.115,.05,.06))-.078*mix(.6,1,c)*hill(a,mix(4,-10,smooth(.95,1.12,v)),32,v,.97,.085,.13)-.034*p*hill(a,0,60,v,.985,.045,.06)-.06*p*hill(a,140,34,v,1,.07,.07)
   // the forearm: from the outside above the elbow a muscle runs over to the thumb side, inside lie the benders of the hand, outside and behind its stretchers
   const s=mix(72,8,smooth(.85,1.62,v));k+=.130*g*mix(.5,1,c)*hill(a,s,34,v,1.10,.19,.27)+.100*g*mix(.5,1,c)*hill(a,mix(-108,-80,smooth(1,1.3,v)),40,v,1.235,.15,.24)+.055*M*hill(a,118,28,v,1.27,.14,.22)-.045*M*hill(a,mix(-30,-34,v-1),22,v,1.18,.14,.22)-.045*M*hill(a,172,20,v,1.38,.22,.24)}
  // the wrist: the head of the ulna on the back of the hand, the edge of the radius on the thumb side, flat between the tendons and the bones
  if(v>1.6)k+=mix(1,.55,p)*bone*(.125*hill(a,138,26,v,1.945,.040,.036)+.045*hill(a,18,24,v,1.975,.05,.05)-.035*hill(a,78,28,v,1.93,.09,.09))-.025*hill(a,-128,20,v,1.93,.10,.10);return k}}
/* What is too fine for the coarse net, dm out from the skin: the edges of the muscles, tendons, veins. On whoever is neither lean nor strong nor old hardly anything of it is left. */
const ridge=(d,w)=>Math.exp(-d*d/(w*w)),fine=T=>{const{clear:c,might:g,plump:p,old:o}=T,M=clamp(g*c*.9,0,1.15),cord=clamp(.75*c*smooth(.75,1.5,g)+.75*o*(1-p)+.35*c*c,0,1.1),U=T.mid/6.283,F=T.fore/6.283,rad=(v)=>v<1?U:mix(F,T.wrist/6.283,smooth(1.2,1.9,v)),off=(a,b,v)=>away(a,b)*DEG*rad(v),on=(v,a,b,c,d)=>smooth(a,b,v)*smooth(d,c,v)
 return(a,v)=>{let k=0;if(M>.03&&v<1){
   // the two edges of the shoulder muscle, the furrows between biceps, triceps and what lies beneath them, the edge of the tendon
   k-=.022*M*(ridge(off(a,mix(12,92,smooth(.10,.56,v)),v),.13)*on(v,.12,.22,.46,.58)+ridge(off(a,mix(176,104,smooth(.14,.56,v)),v),.13)*on(v,.16,.26,.46,.58))
   k-=.020*M*(ridge(off(a,mix(88,66,smooth(.55,.95,v)),v),.10)*on(v,.52,.62,.82,.96)+ridge(off(a,-84,v),.10)*on(v,.28,.42,.80,.94))
   k-=.016*M*(ridge(off(a,156,v),.09)+ridge(off(a,-156,v),.09))*on(v,.56,.68,.82,.93)}
  if(v>.9&&v<1.75&&M>.03)k-=.018*M*(ridge(off(a,mix(98,54,smooth(1.02,1.7,v)),v),.09)*on(v,1.02,1.14,1.45,1.7)+ridge(off(a,mix(-22,-42,smooth(1,1.5,v)),v),.10)*on(v,.98,1.08,1.35,1.6)+.9*ridge(off(a,170,v),.09)*on(v,1.08,1.2,1.6,1.75));
  if(cord>.03&&v>1.55&&v<2.05){/* the cords of the benders on the inside of the wrist, one hollow between them; the long ones of the thumb */const w=on(v,1.60,1.78,2,2.1);k+=cord*w*(.022*ridge(off(a,-82,v),.055)+.017*ridge(off(a,-106,v),.055)-.012*ridge(off(a,-94,v),.05)-.012*ridge(off(a,-62,v),.07)+.010*ridge(off(a,48,v),.07))}
  if(cord>.03){/* veins: one up the outside of the biceps, one inside, a branch across the hollow of the elbow, two on the forearm that wander */const x=cord*.0105,wa=Math.sin(v*17)*4+Math.sin(v*31+1)*2;k+=x*(ridge(off(a,mix(46,30,v)+wa,v),.048)*on(v,.45,.6,1.8,1.95)+.8*ridge(off(a,mix(-58,-50,v)-wa,v),.048)*on(v,.62,.75,1.7,1.9)+.9*ridge(off(a,mix(34,-54,smooth(1.12,.90,v)),v),.05)*on(v,.88,.92,1.08,1.14)+.8*ridge(off(a,mix(86,120,smooth(1.3,1.9,v))+wa*1.3,v),.05)*on(v,1.2,1.35,1.95,2.1))}
  return k}}
/* how thick at every height, as girths */
/* (the skin is a little smaller than the coarse net it is made from) */
const along=T=>{const p=T.plump,E=T.elbow*1.03,F=T.fore*1.035,W=T.wrist*1.025,M=T.mid*1.02,q=(1-.5*p)*mix(.55,1,T.clear),up=curve([[0,1.09*M],[.15,(1.105+.03*(T.might-1))*M],[.30,(1.06+.02*p)*M],[.44,M],[.60,mix(.975,.985,p)*M],[.72,mix(M,E,.40-.12*p)],[.84,mix(M,E,.80-.28*p-.06*T.old)],[.93,mix(M,E,1.0-.22*p)-.018*E*q],[1.0,E],[1.10,mix(E,F,.72)],[1.21,F],[1.31,mix(W,F,.965)],[1.42,mix(W,F,.86)],[1.55,mix(W,F,.62)],[1.70,mix(W,F,.33)],[1.83,mix(W,F,.125)],[1.93,W],[2.1,W]]);return up}
/* where the middle of the arm lies beside the line from joint to joint: [to the front, outwards], shares of the mean radius */
const FRONT=curve([[0,0],[.35,-.03],[.60,.03],[.85,.06],[1,.09],[1.12,.12],[1.25,.09],[1.45,.02],[1.7,0],[2,0]]),OUT=curve([[0,0],[.3,-.06],[.5,-.03],[.8,-.02],[1,.0],[1.15,.05],[1.3,.03],[1.6,0],[2,0]])
const PLACE=new WeakMap()/* what of the net belongs to the arms: the same for every sitter of that net */,placeOf=(R0,joints,armOf)=>{let L=PLACE.get(R0);if(L)return L;L=[];const n=R0.length/3,not=new Set(Object.values(joints).flat());for(let i=0;i<n;i++){if(not.has(i))continue;const x=R0[i*3],y=R0[i*3+1],X=Math.abs(x),w=armOf(X,y);if(w<=0||X<1.38||y<.2&&X<2.75)continue;const t=(X-1.68)*.636-(y-5.25)*.772;if(t<-.9)continue;L.push([i,x>0?1:-1,w,smooth(1.80,2.70,t),t])}PLACE.set(R0,L);return L}
const TABLES=new WeakMap(),TALLOF=line([[3,.1395],[9,.1436],[14,.1455],[18,.147]])/* the upper arm of the base figure as a share of its height */
const shape=(P,R0,who)=>{const{fem,age,weight,muscle,spec,body,armOf,joints}=who;if(!joints)return;const mid=(ids,p=P)=>{const c=[0,0,0];for(const i of ids)for(let k=0;k<3;k++)c[k]+=p[i*3+k]/ids.length;return c},L=placeOf(R0,joints,armOf),J=k=>mid(joints[k]),long=(len(sub(J('l-elbow'),J('l-shoulder')))+len(sub(J('r-elbow'),J('r-shoulder'))))/2,T=table({age,fem,weight,muscle,spec,tall:SI.flesh?SI.flesh.table(who).stature/* the body has been made by then, shoulders and all (figure-body.js) */:long/TALLOF(clamp(age,3,18))}),f=forms(T),g=along(T),N=48,NV=84,norm=new Float64Array(NV+1);T.was=long/T.upper/* the arm of the base figure beside his own: what is worn below the arms (the waist, a skirt, a chair) keeps to the body and not to the length of his arms */;TABLES.set(P,T)
 /* what the forms add must not make the arm thicker than it was measured: at every height the girth is taken off them again */
 for(let j=0;j<=NV;j++){const v=j/NV*2.1;let s=0,x0,y0,r0;for(let i=0;i<=N;i++){const a=i/N*360,r=1+f(a>180?a-360:a,v),x=r*Math.cos(a*DEG),y=r*Math.sin(a*DEG);if(i)s+=Math.hypot(x-x0,y-y0);x0=x;y0=y}norm[j]=s}
 const at=v=>{const x=clamp(v/2.1*NV,0,NV-1e-6),j=x|0;return g(v)/mix(norm[j],norm[j+1],x-j)}
 for(const[k,sg]of[['l',1],['r',-1]]){const S=J(k+'-shoulder'),E=J(k+'-elbow'),Q=joints[k+'-hand']?J(k+'-hand'):null,d=unit(sub(E,S)),F=unit(sub([0,0,1],mul(d,d[2]))),O=mul(cross(F,d),sg),L0=len(sub(E,S)),L1=T.upper
  /* the bend of the elbow as figure.js finds it, taken out here point by point and put back in the end */
  const c=[0,0,0];let n=0;for(const q of L){if(q[1]!==sg||q[0]>=body||q[4]<2.75||q[4]>3.3||Math.abs(R0[q[0]*3])<2.9)continue;for(let e=0;e<3;e++)c[e]+=P[q[0]*3+e];n++}if(!n)continue;const a=unit(sub(mul(c,1/n),E)),ax=cross(a,d),l=len(ax),axis=l<1e-3?null:mul(ax,1/l),bend=axis?Math.atan2(l,dot(a,d)):0,E1=add(S,mul(d,L1)),low0=Q?len(sub(Q,E)):L0*.9386*1.06,low1=L1*.9386*T.ratio
  const lay=(q,h)=>{const y=dot(sub(q,S),d),z=dot(sub(q,S),F),x=dot(sub(q,S),O),v=y<L0?y/L0:1+(y-L0)/low0;/* longer: from the shoulder down */const down=v<1?y+(L1-L0)*smooth(-.10,.55,v)*mix(1,v,.35+.65*smooth(.4,1,v)):v<2?L1+(v-1)*low1:L1+low1+(y-L0-low0);return[x,z,down,v]}
  /* every point in the frame of the straight arm, and where the middle of the arm runs that the base figure has there */
  const B=18,V0=.20,DV=.105,lo=new Float32Array(B*2).fill(1e9),hi=new Float32Array(B*2).fill(-1e9),mine=[];for(const[i,s,w,h]of L){if(s!==sg)continue;const o=i*3;let q=[P[o],P[o+1],P[o+2]];if(h>0&&axis)q=rotate(q,axis,bend*h,E);const u=lay(q);if(u[3]<-.25)continue;mine.push([i,w,h,u]);if(w>.95)for(let e=-1;e<2;e++){const j=Math.round((u[3]-V0)/DV+e*.5);if(j>=0&&j<B)for(let c=0;c<2;c++){if(u[c]<lo[j*2+c])lo[j*2+c]=u[c];if(u[c]>hi[j*2+c])hi[j*2+c]=u[c]}}}
  const cx=(v,c)=>{const y=clamp((v-V0)/DV,1.4,B-1.001),j=y|0,m=j=>hi[j*2+c]>lo[j*2+c]?(hi[j*2+c]+lo[j*2+c])/2:0;return mix(m(j),m(j+1),y-j)}
  for(const[i,w,h,u]of mine){const o=i*3;let[x,z,y,v]=u;
   if(v<2.12){const r=at(Math.max(0,v)),A=Math.atan2(x-cx(v,0),z-cx(v,1))/DEG,R=r*(1+f(A,Math.max(0,v))),out=.5+.5*Math.sin(A*DEG),k=w*smooth(mix(.02,-.12,out),mix(.34,.20,out),v)*smooth(2.12,2.02,v)/* the cap that closes the net past the wrist stays small */;x=mix(x,OUT(v)*r+R*Math.sin(A*DEG),k);z=mix(z,FRONT(v)*r+R*Math.cos(A*DEG),k)}
   let q=[0,1,2].map(e=>S[e]+O[e]*x+F[e]*z+d[e]*y);if(h>0&&axis)q=rotate(q,axis,-bend*h,E1);for(let e=0;e<3;e++)P[o+e]=mix(P[o+e],q[e],w)}
  /* the joints go along */
  const go=(ids,v)=>{if(ids)for(const i of ids)for(let e=0;e<3;e++)P[i*3+e]+=v[e]};go(joints[k+'-elbow'],sub(E1,E));if(Q){const u=rotate(Q,axis||d,bend,E),y=lay(u),to=[0,1,2].map(e=>S[e]+d[e]*y[2]);go(joints[k+'-hand'],sub(axis?rotate(to,axis,-bend,E1):to,Q))}}}
/* The fine forms, on the finished skin of a hanging arm: p moves along n. */
const lines=(p,n,rest,T,J,chest)=>{if(!T)return p;const f=fine(T);if(T.clear*T.might<.03&&T.old<.05)return p;for(const[k,sg]of[['l',1],['r',-1]]){const S=J[k+'-shoulder'],E=J[k+'-elbow'],d=unit(sub(E,S)),F=unit(sub(chest.front,mul(d,dot(d,chest.front)))),O=mul(cross(F,d),sg),L=len(sub(E,S)),low=L*.9386*T.ratio,B=22,V0=.1,DV=.09,lo=new Float32Array(B*2).fill(1e9),hi=new Float32Array(B*2).fill(-1e9),mine=[];for(let i=0;i<rest.length;i+=3){const x=rest[i]*sg,y=rest[i+1];if(x<1.7||y<.2&&x<2.75)continue;const w=smooth(.25,.45,x-1.38-Math.max(0,4.6-y)*.62);if(w<=0)continue;const a=p[i]-S[0],b=p[i+1]-S[1],c=p[i+2]-S[2],h=a*d[0]+b*d[1]+c*d[2],v=h<L?h/L:1+(h-L)/low;if(v<.08||v>2.04)continue;const X=a*O[0]+b*O[1]+c*O[2],Z=a*F[0]+b*F[1]+c*F[2],j=Math.round((v-V0)/DV);mine.push(i,w,v,X,Z);if(j>=0&&j<B){if(X<lo[j*2])lo[j*2]=X;if(X>hi[j*2])hi[j*2]=X;if(Z<lo[j*2+1])lo[j*2+1]=Z;if(Z>hi[j*2+1])hi[j*2+1]=Z}}
 for(let q=0;q<mine.length;q+=5){const i=mine[q],v=mine[q+2],y=clamp((v-V0)/DV,1,B-1.001),j=y|0,m=(j,c)=>hi[j*2+c]>lo[j*2+c]?(hi[j*2+c]+lo[j*2+c])/2:0,X=mine[q+3]-mix(m(j,0),m(j+1,0),y-j),Z=mine[q+4]-mix(m(j,1),m(j+1,1),y-j),h=mine[q+1]*f(Math.atan2(X,Z)/DEG,v);if(h)for(let e=0;e<3;e++)p[i+e]+=n[i+e]*h}}return p}
const LONG=2.28
const NEAR=new WeakMap()/* the points of the skin round armpit and elbow, and their neighbours among them: the same for every sitter of that net */,around=(idx,rest,what,share)=>{let all=NEAR.get(idx);if(!all)NEAR.set(idx,all={});if(all[what])return all[what];const at=new Map(),L=[];for(let i=0;i<rest.length/3;i++){const w=share(Math.abs(rest[i*3]),rest[i*3+1]);if(w>0){at.set(i,L.length);L.push([i,rest[i*3]>0?1:-1,w,new Set()])}}
 for(let k=0;k<idx.length;k+=3){const q=[idx[k],idx[k+1],idx[k+2]];for(let e=0;e<3;e++){const a=at.get(q[e]);if(a!==undefined){L[a][3].add(q[(e+1)%3]);L[a][3].add(q[(e+2)%3])}}}return all[what]=L.map(([i,s,w,m])=>[i,s,w,[...m]])}
/* L: [[point, how much, its neighbours], ..]: each moves towards the middle of its neighbours, so often */
const relax=(p,L,times)=>{L=L.filter(l=>l[2].length)/* what an armour hides has no neighbours left */;const to=new Float32Array(L.length*3);for(let r=0;r<times;r++){for(let j=0;j<L.length;j++){const[i,w,m]=L[j];for(let e=0;e<3;e++){let s=0;for(const c of m)s+=p[c*3+e];to[j*3+e]=mix(p[i*3+e],s/m.length,w)}}for(let j=0;j<L.length;j++)for(let e=0;e<3;e++)p[L[j][0]*3+e]=to[j*3+e]}}
const ARMPIT=(X,y)=>smooth(.95,.45,Math.hypot((X-1.52)*1.05,(y-4.55)*.82))*smooth(4.98,4.72,y)/* above it lies the net of the head */,CROOK=(X,y)=>{const t=(X-1.68)*.636-(y-5.25)*.772;return X>1.9&&t>LONG-.62&&t<LONG+.62?1:0}
/* ---- The bent elbow (pose.js), of skin ---- An arm is two stiff pieces: it bends within a hand's breadth, not over a third of its length like a tube.
   hinged: how far down every point counts for the turning of the forearm (t of pose.js, LONG at the elbow, .52 on both sides of it): the more he bends, the shorter the piece that gives way. */
const bentBy=b=>smooth(.10,1.45,b),hinged=(G,A)=>{const t=G.t.slice(),W=['l','r'].map(k=>mix(.50,.27,bentBy(A[k].bend)));for(let i=0;i<t.length;i++){const w=W[G.w[i]>0?0:1],x=t[i]-LONG;if(x>-.55&&x<.55)t[i]=LONG+(x>w?Math.max(x,.52):x<-w?Math.min(x,-.52):x*.52/w)}return t}
/* elbows: what the turning leaves out. In the crook flesh lies against flesh and goes aside; at the point stands the bone; the biceps draws together. J: {l, r: [shoulder, elbow, wrist] as they are now}, T: the table. */
const elbows=(p,n,idx,rest,G,J,bend,T)=>{let any=false;const R=(T?.elbow||2.7)/2/Math.PI,plump=T?.plump||0,might=T?.might??1,bone=mix(1,.35,plump);for(const[k,sg]of[['l',1],['r',-1]]){const q=bentBy(bend[k]);if(q<.02)continue;any=true;const[S,E,W]=J[k],u=unit(sub(E,S)),f=unit(sub(W,E)),m=unit(sub(f,u))/* into the crook */,a=unit(add(u,f)),x=cross(a,m),front=unit(sub(f,mul(u,dot(f,u))))
  for(let i=0;i<G.n;i++){if(G.w[i]*sg<.55)continue;const t=G.t[i]-LONG;if(t<-1.75||t>1.1)continue;const o=i*3,v=[p[o]-E[0],p[o+1]-E[1],p[o+2]-E[2]];let s=dot(v,a),d=dot(v,m),e=dot(v,x);const w=Math.min(1,(G.w[i]*sg-.55)/.35);
   if(t<-.35){const h=(t+1.0)/.42,z=dot([n[o],n[o+1],n[o+2]],front);if(z>0){const b=.085*R*(.4+.6*might)*q*Math.exp(-h*h)*z*z*w;for(let c=0;c<3;c++)p[o+c]+=n[o+c]*b}}
   if(t<-1)continue;const up=t<0?-1:1,over=.012-s*up;let ds=0,dd=0,de=0;if(d>0&&over>0&&Math.abs(t)>.02){ds=up*over;de+=.30*over*e/R;dd+=.10*over}
   const near=Math.exp(-(s*s)/(.42*.42*R*R/.18)),side=e/R;de+=q*near*smooth(-.1*R,.7*R,d)*(.055+.05*plump)*side*R;
   if(d<0){const c=Math.exp(-(s*s)/(.055))*Math.exp(-(e*e)/(.045));dd-=q*bone*.16*R*c*smooth(0,-.6*R,d);dd+=q*bone*.07*R*Math.exp(-(s*s)/.08)*Math.exp(-((Math.abs(e)-.62*R)**2)/(.03))*smooth(0,-.5*R,d)}
   if(ds||dd||de)for(let c=0;c<3;c++)p[o+c]+=(a[c]*ds+m[c]*dd+x[c]*de)*w}
  /* skin is no paper: the crease of the crook is a soft one, deepest in its middle, and runs out on both sides */if(rest){const L=[];for(const[i,s1,,m1]of around(idx,rest,'crook',CROOK)){if(s1!==sg)continue;const v=[p[i*3]-E[0],p[i*3+1]-E[1],p[i*3+2]-E[2]],s=dot(v,a),d=dot(v,m),e=Math.abs(dot(v,x)),g=Math.max(q,.55*smooth(.08,.40,bend[k]))/* also where he bends it only a little */*Math.exp(-(s*s)/((.30+.35*(1-q))*R*R))*mix(smooth(-.45*R,.25*R,d),1,.3*smooth(.3*R,.9*R,e)*smooth(-.8*R,-.2*R,d));if(g>.03)L.push([i,g*.6,m1])}relax(p,L,14)}}
 if(any&&idx){const N=SI.meshNormals({p,idx});for(let i=0;i<G.n;i++){const w=smooth(.5,.8,Math.abs(G.w[i]))*smooth(-1.9,-1.5,G.t[i]-LONG)*smooth(1.35,1.0,G.t[i]-LONG);if(w<=0)continue;const o=i*3;let l=0;for(let c=0;c<3;c++){n[o+c]=mix(n[o+c],N[o+c],w);l+=n[o+c]**2}l=Math.sqrt(l)||1;for(let c=0;c<3;c++)n[o+c]/=l}}return any}
/* The armpit of a lifted arm. Hanging, the inside of the arm and the side of the ribs lie against each other, and the turning, which is shared out over the shoulder, folds the skin between them over itself. Lifted, the skin there is drawn out into one hollow
   between the two folds of the armpit: so it is made even, the more the arm is lifted. lift: {l, r} radians, rest: the standard body. */
const pits=(p,n,idx,rest,lift)=>{let any=false;const N=around(idx,rest,'armpit',ARMPIT);for(const[k,sg]of[['l',1],['r',-1]]){const q=smooth(.16,.60,lift[k]);if(q>0){any=true;relax(p,N.filter(m=>m[1]===sg).map(([i,,w,m])=>[i,w*q*.6,m]),36)}}
 if(any){const M=SI.meshNormals({p,idx});for(const[i,s,w]of N){const q=smooth(.16,.60,lift[s>0?'l':'r'])*smooth(0,.3,w);if(q>0)for(let e=0;e<3;e++)n[i*3+e]=mix(n[i*3+e],M[i*3+e],q)}}return any}
/* Runs after the shapes of the trunk, whatever the order of the files: the arm hangs from the shoulder. */
;(SI.forms??=[]).push(shape)
SI.arms={hinged,elbows,pits,table,ratio,words,forms,along,lines,bmiOf,of:P=>TABLES.get(P)||null}
}
