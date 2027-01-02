/* What the kit's head leaves out: the planes a draughtsman looks for first, and what flesh and its loss do to them.

   The kit has 270 shapes for the parts of a face, and each is a swelling or a drawing in of something that is there. Between the parts its head is one smooth egg: no edge where the forehead turns to the temple, no arch from the
   cheek bone to the ear, no line of the jaw, and weight stops at the collar. Here each of these is a small field on the standard head, worked out once ([x, y, z] and the way the skin faces there -> how far the point moves, dm, at 1;
   written for the left side, mirrored for the right); SI.head.planes(who) says how much of each a sitter has, from weight, strength, age and sex, and SI.forms adds them up before the head is turned.
   They are few and broad on purpose: what is narrower than half a centimetre (wings of the nose, lids, the rim of the lips) belongs to face.js, on the fine net. */
{
const {clamp,mix,smooth}=SI
const bell=d=>Math.exp(-d*d),at=(x,y,z,c,r)=>bell(Math.hypot((x-c[0])/r[0],(y-c[1])/r[1],(z-c[2])/r[2]))
/* Along a line of places: how far off it (d), how far along (t 0..1) and how far above it (up). */
const along=(L,x,y,z)=>{let d=9,t=0,up=0;for(let k=0;k<L.length-1;k++){const a=L[k],b=L[k+1],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],h=clamp(((x-a[0])*ux+(y-a[1])*uy+(z-a[2])*uz)/(ux*ux+uy*uy+uz*uz)),px=x-a[0]-ux*h,py=y-a[1]-uy*h,pz=z-a[2]-uz*h,e=Math.hypot(px,py,pz);if(e<d){d=e;t=(k+h)/(L.length-1);up=py}}return{d,t,up}}
const out=(n,k)=>[n[0]*k,n[1]*k,n[2]*k]
/* The lower edge of the jaw, from the corner under the ear to the point of the chin. */
const EDGE=[[.535,6.56,.70],[.505,6.44,.86],[.455,6.37,1.04],[.36,6.30,1.20],[.21,6.22,1.34],[0,6.19,1.42]],
 ARCH=[[.545,7.045,1.22],[.635,7.065,1.03],[.690,7.09,.80]],UNDER=[[.505,6.87,1.18],[.60,6.86,1.00],[.655,6.89,.80]],
 TEAR=[[.165,7.195,1.42],[.235,7.120,1.43],[.340,7.085,1.40]],FOLD=[[.180,6.965,1.47],[.240,6.875,1.45],[.300,6.755,1.40],[.340,6.650,1.35]],
 LINE=[[.495,7.42,1.26],[.500,7.60,1.22],[.480,7.80,1.17],[.520,7.98,1.00],[.60,8.08,.72]]/* where the forehead ends and the temple begins */
const FIELDS={
 /* bone */
 temple:(x,y,z,n)=>out(n,-.064*at(x,y,z,[.665,7.53,1.00],[.17,.22,.24])*smooth(.50,.60,x)),
 line:(x,y,z,n)=>{const q=along(LINE,x,y,z);return out(n,.016*bell(q.d/.075)*smooth(0,.08,q.t)*smooth(1,.75,q.t))},
 browend:(x,y,z,n)=>out(n,.020*at(x,y,z,[.505,7.405,1.27],[.085,.075,.12])),
 bosses:(x,y,z,n)=>out(n,.014*at(x,y,z,[.27,7.88,1.40],[.15,.14,.2])),
 malar:(x,y,z,n)=>out(n,.026*at(x,y,z,[.515,7.035,1.27],[.12,.080,.15])),
 arch:(x,y,z,n)=>{const q=along(ARCH,x,y,z);return out(n,.022*bell(q.d/.062)*smooth(1.02,.80,q.t))},
 under:(x,y,z,n)=>{const q=along(UNDER,x,y,z);return out(n,-.030*bell(q.d/.105)*smooth(1.0,.72,q.t))},
 hollow:(x,y,z,n)=>out(n,-.050*at(x,y,z,[.485,6.73,1.14],[.13,.16,.20])),
 masseter:(x,y,z,n)=>out(n,.026*at(x,y,z,[.60,6.62,.82],[.14,.15,.13])),
 corner:(x,y,z,n)=>out(n,.030*at(x,y,z,[.545,6.52,.73],[.12,.10,.12])),
 behind:(x,y,z,n)=>{const q=along([[.655,6.80,.60],[.555,6.62,.57],[.500,6.46,.60]],x,y,z);return out(n,-.040*bell(q.d/.075))},
 /* the line of the jaw: above it a face looks aside, below it down. The skin is drawn out to the edge and in under it. */
 edge:(x,y,z,n)=>{const q=along(EDGE,x,y,z),e=smooth(1.02,.86,q.t)*smooth(-.02,.10,q.t+.04),o=.014*bell((q.up-.039)/.091)*bell(q.d/.14)*e,i=-.037*bell(Math.hypot((q.up+.114)/.107,q.d/.20))*smooth(.048,-.070,q.up)*e;return[n[0]*(o+i),n[1]*(o+i)+.021*bell((q.up+.055)/.105)*bell(q.d/.14)*e,n[2]*(o+i)]},
 /* Seen from below a jaw is a bow, not a wedge: the tape from ear to ear round the chin is 324 mm in men and 308 in women (ANSUR II), and 24 to 32 less on the kit's head, whose mouth and chin stand out before the cheeks like a muzzle. */
 bow:(x,y,z,n)=>{const w=at(x,y,z,[.40,6.39,1.18],[.19,y>6.39?.21:.24,.25])*smooth(.14,.38,x),l=Math.hypot(n[0],n[2])||1;return[.105*w*Math.max(.55,n[0]/l),0,.105*w*Math.max(.25,n[2]/l)]},
 chin:(x,y,z,n)=>{const w=at(x,y,z,[.26,6.25,1.30],[.13,.09,.16]);return[.034*w,-.006*w,.008*w]}/* two small knobs of bone, one on each side: no chin runs to a point */,
 /* and the soft place between them and the corner of the mouth: hollow on the kit's head, so that a line ran down there on both sides, as in a puppet, and a child looked cross */
 beside:(x,y,z,n)=>out(n,.030*at(x,y,z,[.245,6.415,1.33],[.080,.105,.13])),
 /* flesh between the bones */
 tear:(x,y,z,n)=>out(n,-.013*bell(along(TEAR,x,y,z).d/.034)),
 fold:(x,y,z,n)=>{const q=along(FOLD,x,y,z),e=smooth(0,.12,q.t)*smooth(1,.70,q.t)
  // The cheek pad rolls over the fold. Use height for its centre
  // so its slope stays continuous as the groove changes direction.
  const t=clamp((6.975-y)/.38),side=x-(.185+t*(.255-.084*t))
  const pad=bell((side-.097)/.098)*bell((z-1.355+.13*t)/.215)*smooth(7.045,6.87,y)*smooth(6.50,6.72,y)
  return out(n,.027*pad-.008*e*bell(q.d/.046))},
 knot:(x,y,z,n)=>out(n,.010*at(x,y,z,[.325,6.585,1.33],[.048,.060,.08])),
 /* the kit's small child has a crease behind the outer corner of the eye, as if it cried */
 smile:(x,y,z,n)=>out(n,.016*bell(along([[.490,7.235,1.19],[.560,7.185,1.09],[.620,7.140,.98]],x,y,z).d/.036)),
 /* Fat. First one even blanket under the skin, from the cheek bones to under the jaw, that thins out over nose, lips and chin; then the pads where more of it lies. */
 fat:(x,y,z,n)=>{const free=(a,b,p,q,k)=>1-k*smooth(1.55,.70,Math.hypot((x-a)/p,(y-b)/q)*(z>.95?1:9)),up=smooth(.46,.62,x)*smooth(.42,.66,z)/* over the arch of the cheek bone too: a heavy face is broad there first */,w=smooth(7.22+.22*up,6.78+.26*up,y)*smooth(5.90,6.16,y+.20*smooth(1.1,.5,z))*smooth(.40,.68,z)*free(0,6.62,.255,.135,.6)*free(0,7.02,.17,.24,1)*free(0,6.29,.20,.13,.62)*free(.31,7.28,.22,.13,1);const v=out(n,.100*w*mix(1,.45,smooth(1.08,1.40,z))),e=up*smooth(.92,.70,z)*smooth(6.80,6.95,y);return[mix(v[0],.100*w,e),v[1]*(1-e),v[2]*(1-e)]/* before the ear all goes one way, or the small folds there turn over */}/* least in front: lips and nose stay before the cheeks */,
 pad:(x,y,z,n)=>{const w=at(x,y,z,[.47,6.80,1.14],[.19,.25,.32]);return[n[0]*.070*w,n[1]*.03*w-.010*w,n[2]*.058*w]},
 side:(x,y,z,n)=>{const w=at(x,y,z,[.64,6.76,.80],[.22,.36,.30])*smooth(.36,.52,x);return[.062*w,0,.010*w]},
 jowl:(x,y,z,n)=>{const w=at(x,y,z,[.42,6.42,1.08],[.18,.13,.24]);return[.050*w,-.062*w,.034*w]},
 sub:(x,y,z,n)=>{const w=bell(Math.hypot(x/.44,(y-6.03)/.23,(z-1.00)/.38));return[.10*x*w,-.120*w,.095*w]},
 below:(x,y,z,n)=>{const q=along(EDGE,x,y,z),w=bell(Math.hypot((q.up+.12)/.12,q.d/.22))*smooth(.10,-.04,q.up)*smooth(1.0,.85,q.t);return[.085*w,-.075*w,.030*w]},
 /* The kit's ear is 53 mm long and lies 16 mm off the head; a grown man's is 63 and 22. It grows from where it is joined on, and turns out about that line. */
 ear:(x,y,z)=>{const w=SI.figure.ear(x,y,z),o=Math.max(0,x-.69);return[(.42*o*mix(.25,1,smooth(6.78,6.98,y))/* the lobe hangs, it does not stand off */+.10*Math.max(0,.60-z)*smooth(.68,.80,x))*w,.14*(y-6.93)*w,.10*(z-.60)*w]},
 round:(x,y,z,n)=>out(n,.022*at(x,y,z,[.32,7.10,1.38],[.17,.10,.2])+.030*at(x,y,z,[.62,7.52,1.02],[.16,.24,.28])+.018*at(x,y,z,[0,6.30,1.46],[.26,.12,.2]))}
/* The ordinary person of every age. The kit's head differs from the mean that people measure in every sixth of its lengths; what likeness.js adds with the years is right for the skull and the pupils, and this for the rest: [age, boys and men, girls and women], how much of each shape, fitted so that
   the sitter whom no gene pulls has the measures that soldiers, students and schoolchildren have (tools/heads.cjs; docs/compared/heads-4.md). It belongs to the head and not to the spec: every slider at its middle is an ordinary face, and what somebody wrote years ago means the same person. */
const GROW=['head-scale-horiz','head-scale-vert','head-scale-depth','jaw-width',['eye-trans-in','eye-trans-out'],'eye-scale','mouth-scale-horiz','ear-scale-vert','nose-width3','chin-height','skull-wide','head-back-scale-depth','skull-crown','jaw-taper','cheek-wide','face-taper',['eye-trans-down','eye-trans-up'],'mouth-upperlip-height','mouth-lowerlip-height',['mouth-trans-down','mouth-trans-up'],'ear-scale-depth',['ear-trans-down','ear-trans-up'],'ear-close','nose-scale-vert','nose-scale-depth','nose-greek','chin-prominent',['forehead-trans-backward','forehead-trans-forward']],GROWN=[
 [2,[-.17,.39,.76,.44,.01,.46,.5,-.42,.19,.03,.34,-.49,.06,.68,-.97,1.19,-.42,-.62,.08,.56,.15,-.26,-.06,-.56,.14,-.22,.09,.55],[-.1,.39,.61,.64,.06,.52,.51,-.41,.16,.06,.25,-.39,-.01,.68,-.92,1.1,-.59,-.56,.08,.61,.07,-.32,.23,-.44,.21,-.26,.18,.58]],
 [4,[-.12,.34,.77,.61,-.06,.36,.41,-.35,.34,.12,.48,-.49,-.19,.63,-.85,.95,-.27,-.54,.2,.41,.35,-.23,-.3,-.45,.28,-.16,.19,.56],[-.13,.32,.58,.71,-.01,.44,.4,-.33,.32,.2,.41,-.32,-.24,.59,-.84,1.01,-.29,-.48,.19,.4,.23,-.23,.05,-.34,.29,-.3,.25,.63]],
 [7,[-.05,.21,.67,.9,-.13,.25,.41,-.2,.35,.33,.5,-.46,-.3,.64,-1.06,.81,-.34,-.43,.3,.01,.42,-.2,-.6,-.12,.32,-.1,.29,.57],[-.05,.21,.55,.86,-.05,.31,.37,-.19,.38,.3,.41,-.29,-.42,.54,-1.04,.89,-.34,-.51,.24,.11,.33,-.17,-.19,-.1,.51,-.4,.34,.67]],
 [10,[.04,.21,.63,.88,-.19,.27,.21,-.13,.3,.11,.43,-.41,-.29,.52,-.95,.63,-.57,-.55,.21,-.14,.39,-.18,-.75,-.21,.3,-.14,.25,.62],[0,.33,.54,.76,-.1,.22,.2,-.22,.4,.08,.21,-.28,-.51,.23,-.76,.7,-.83,-.71,.03,-.07,.32,-.18,-.32,-.21,.4,-.61,.23,.68]],
 [13,[.08,.16,.59,.74,-.22,.26,.18,-.19,.32,-.06,.32,-.4,-.22,.47,-.89,.49,-.78,-.63,-.04,-.08,.29,-.18,-.76,-.22,.45,-.22,.22,.38],[.08,-.04,.63,.89,-.11,.26,.21,.01,.39,.26,.04,-.32,-.17,.03,-.84,.75,-.43,-.66,-.16,-.41,.29,-.1,-.33,-.12,.41,-.77,.33,.52]],
 [16,[.11,.01,.53,.47,-.1,.2,.16,-.17,.23,-.04,.07,-.44,-.13,.34,-.89,.93,-.93,-.71,-.2,-.08,.2,-.22,-.65,-.06,.52,-.33,.16,.24],[.07,-.05,.58,.84,-.01,.2,.38,0,.3,.19,-.55,-.28,-.13,.12,-.46,1.38,-.03,-.81,-.35,-.23,.25,-.08,-.19,-.17,.53,-.94,.36,.48]],
 [20,[.13,-.18,.47,.39,-.06,.23,.16,-.14,.25,.09,-.19,-.47,-.07,.26,-.79,1.1,-.72,-.74,-.36,-.14,.16,-.22,-.55,.01,.66,-.29,.16,.23],[.03,-.04,.63,.65,.07,.27,.41,-.02,.31,.22,-.43,-.33,-.14,.08,-.3,1.38,-.46,-.81,-.52,-.24,.17,-.18,-.19,-.11,.18,-.89,.31,.46]],
 [28,[.03,-.27,.31,.27,-.1,.22,.11,-.16,.25,.11,-.19,-.41,-.01,.16,-.8,.95,-.98,-.77,-.47,-.16,.12,-.3,-.49,-.06,.57,-.19,.16,.27],[.05,-.33,.58,.66,-.05,.32,.43,.2,.24,.47,-.28,-.32,.17,.19,-.52,1.36,-.39,-.6,-.47,-.6,.06,-.14,-.21,-.02,.06,-.69,.35,.55]]]
const ONE=/^(jaw-|skull-|face-|cheek-wide|ear-close)/,PLACES=GROW.map(n=>Array.isArray(n)?[n[0].replace(/-[a-z]+$/,''),...n]:ONE.test(n)?[n]:[n,n+'-decr',n+'-incr'])
const usual=(shapes,age,fem)=>{const o={...shapes};let i=1;while(i<GROWN.length-1&&GROWN[i][0]<age)i++;const[a,m,w]=GROWN[i-1],[b,M,W]=GROWN[i],t=smooth(a,b,age);PLACES.forEach(([n,less,more],j)=>{const v=(o[n]||0)+(less?(o[more]||0)-(o[less]||0):0)+mix(mix(m[j],M[j],t),mix(w[j],W[j],t),fem);if(less){delete o[n];delete o[less];delete o[more]}if(Math.abs(v)>.002)o[!less?n:v<0?less:more]=less?Math.abs(v):v;else delete o[n]});return o}
const NAMES=Object.keys(FIELDS)
/* Worked out on the standard head, once. */
let done=null;const fields=()=>{if(done)return done;const R=SI.figure.restOf(),N=SI.normals(R,SI.figure.facesOf()),n=SI.figure.points,o={};for(const k of NAMES)o[k]=[[],[]];for(let i=0;i<n;i++){const x=R[i*3],y=R[i*3+1],z=R[i*3+2];if(y<5.75||y>8.3||Math.abs(x)>.95)continue;const s=x<0?-1:1,q=[N[i*3]*s,N[i*3+1],N[i*3+2]];if(z>.9&&q[2]<-.25&&y>6.3)continue/* the inside of mouth and nose */;for(const k of NAMES){const v=FIELDS[k](Math.abs(x),y,z,q);if(Math.abs(v[0])+Math.abs(v[1])+Math.abs(v[2])<4e-5)continue;o[k][0].push(i);o[k][1].push(v[0]*s,v[1],v[2])}}
 return done=Object.fromEntries(NAMES.map(k=>[k,[Uint16Array.from(o[k][0]),Float32Array.from(o[k][1])]]))}
/* Body mass index for a word of weight (docs/ENGINE.md, body.weight), and from it how spare (0..1, 1 at 15.5) and how stout (0..1, 1 at 46) a face is.
   Among 6,068 soldiers (ANSUR II, 2012, reckoned here) the breadth at the cheek bones grows by .9 mm in men and .7 in women for each step of the index, evenly from 19 to 38; the round under the jaw from ear to ear by 2.5 and 2.2. */
const STEPS=[[-.1,15.5],[.15,18.5],[.5,23.5],[.8,29],[1,35],[1.3,46]],index=w=>{let i=1;while(i<STEPS.length-1&&STEPS[i][0]<w)i++;const[a,b]=[STEPS[i-1],STEPS[i]];return Math.max(13,a[1]+(b[1]-a[1])*(w-a[0])/(b[0]-a[0]))}
const planes=({spec,fem,age,weight,muscle})=>{const bmi=index(weight),thin=clamp((23.5-bmi)/8),fat=clamp((bmi-23.5)/22.5,0,1.25),grown=smooth(7,21,age),puppy=smooth(17,9,age)*smooth(1,.2,thin),old=smooth(45,85,age),bony=grown*mix(1,.70,fem),lean=1-smooth(0,.40,fat),S=spec.shapes||{},had=clamp(S['flesh-full']||0),f=Math.pow(fat,.92)*(1-.18*had),strong=clamp((muscle-.35)/.65),soft=.16*fem*grown*(1-thin)*(1-.6*old)
 return{temple:bony*(.38*lean+1.15*thin)+.15*old*lean,line:bony*(.8+.5*thin),browend:bony*.8,bosses:mix(1.0,.4,grown),malar:bony*(.75*lean+.2+.3*thin),arch:bony*(.8*lean-.8*thin),under:bony*(.42*lean+1.0*thin)*(1-.5*old),hollow:bony*.12*lean+mix(.5,1,grown)*1.35*thin+.08*old*lean,masseter:bony*(.45+.7*strong)*mix(1,.6,fem)*(1-.5*thin),corner:bony*mix(.9,.45,fem)*(.6+.6*strong)*(1-.7*fat),behind:bony*(.9*lean+.3*thin),
  edge:bony*(1.05*lean+.35*thin)*(1-.45*old),bow:(1-.62*thin)*mix(1,.68,fem)*mix(.75,1,grown),chin:mix(.42,mix(.32,.15+.50*old,fem),grown),beside:mix(1.15,mix(.75,1,fem),grown)*(1-.75*old)*(1-.5*thin),tear:mix(.35,1,grown),fold:mix(.45,1,grown)*(1+.3*fat)*(1-.9*smooth(38,60,age)/* then the lines of age take over, and two folds side by side make one straight cut */),smile:smooth(10,4,age),knot:mix(.7,1,grown)*(1-.4*fat),
  fat:f+soft-.28*thin+.10*puppy,pad:f*.95+soft+.10*puppy,side:f+.5*soft+.45*smooth(17,8,age)/* a child's cheek is full from the bone down, and no bag beside the mouth */,jowl:f*(.6+.4*old),sub:f*1.25,below:f*.9,ear:1,round:f+.5*soft+.25*puppy}}
/* The root of the nose, from the brow to the bridge. A dozen shapes meet there, each with an edge of its own, and where several of them draw it in, a low bridge ended under the brow in a shelf. Living skin runs over it in one round hollow:
   how far each point was moved is evened out among its neighbours; what the standard head has there stays. */
const roots=new WeakMap(),rootOf=(R0,net)=>{let L=roots.get(R0);if(L)return L;const Q=net.faces,by=new Map(),want=i=>{const o=i*3,x=Math.abs(R0[o]),y=R0[o+1];return x<.17&&y>7.05&&y<7.74&&R0[o+2]>1.15},add=(a,b)=>{if(a>=0xffff||b>=0xffff||!want(a))return;let s=by.get(a);if(!s)by.set(a,s=new Set());s.add(b)}
 for(let i=0;i+3<Q.length;i+=4)for(let j=0;j<4;j++){const a=Q[i+j],b=Q[i+(j+1)%4];add(a,b);add(b,a)}L=[...by].map(([i,s])=>{const o=i*3,x=Math.abs(R0[o]),y=R0[o+1];return{o,near:[...s].map(k=>k*3),w:.6*smooth(.165,.095,x)*smooth(7.06,7.20,y)*smooth(7.73,7.56,y)}}).filter(q=>q.w>.01);roots.set(R0,L);return L}
const root=(P,R0,net)=>{const L=rootOf(R0,net),D=new Float64Array(L.length*3);for(let t=0;t<14;t++){L.forEach(({o,near},i)=>{for(let k=0;k<3;k++){let m=0;for(const j of near)m+=P[j+k]-R0[j+k];D[i*3+k]=m/near.length}});L.forEach(({o,w},i)=>{for(let k=0;k<3;k++)P[o+k]+=(D[i*3+k]-(P[o+k]-R0[o+k]))*w})}}
const form=(P,R0,who,net)=>{const F=fields(),K=SI.head.planes(who);for(const k of NAMES){const w=K[k];if(!w||Math.abs(w)<.004)continue;const[I,d]=F[k];for(let i=0,j=0;i<I.length;i++,j+=3){const o=I[i]*3;P[o]+=d[j]*w;P[o+1]+=d[j+1]*w;P[o+2]+=d[j+2]*w}}if(net)root(P,R0,net)}
SI.head={usual,planes,index,names:NAMES,form};(SI.forms??=[]).push(form)
}
