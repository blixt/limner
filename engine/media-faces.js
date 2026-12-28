/* FACES FOR THE WORKSHOPS THAT DRAW FROM WORDS (silk, scroll, colour print, court page, book leaf): what a face is known by there.
     A.east.made(q, T) -> T     how the sitter is made up (spec.makeup, spec.lips; world/persons.json says who was): a round of red on each cheek, the mouth red in the middle, a line round the eye. Called by A.east.front and A.east.turned
     A.east.powdered(q, c) -> colour of face and neck under white powder. Called by A.east.flesh
     A.east.school(style, q, three) -> T     the face as each court painted it: Mughal a small eye seen truly from the side under a heavy lid and a high straight brow; Rajput and Deccan a long eye with a tail towards the ear;
                                              Safavid and Timurid a full pale face, narrow slanting eyes under long arched brows that nearly meet, a tiny mouth; Qajar the same brows, black and heavy, over great dark eyes
     A.east.sideEye(S, q, T, g, u, clip)     that small eye, for E.profile */
{
const {clamp,mix,smooth}=SI,A=SI.atelier,E=A.east,{hex,blend,deeper}=A
const paints=q=>!q.hidden&&q.age>=18?q.spec:null
E.powdered=(q,c)=>{const p=paints(q)?.makeup?.powder;return p?.col&&p.amount>.02?blend(c,p.col,clamp(p.amount*.95)):c}
E.made=(q,T)=>{const s=paints(q),m=s?.makeup,l=s?.lips;if(!m&&!l?.col)return T;const o={...T},c=m?.cheeks,n=m?.liner,p=m?.powder?.col?clamp((m.powder.amount-.35)*2.5)*(1-.5*q.old):0;if(p){/* a face under white powder is drawn in rose and grey, not in brown */o.pow=p;o.ink=blend(T.ink,'#9a7f77',.75*p);o.deep=blend(T.deep,blend(T.face||T.skin,'#b98a7c',.42),.8*p);if(!T.dark)o.dark=blend('#1d1410','#4a3a34',.6*p)}if(c?.col){const low=clamp(-(c.place??0)),a=c.amount??.5;o.rouge={c:c.col,a:clamp(a*mix(.95,.72,low)),r:mix(.085,.140,low*smooth(.2,.7,a)),y:mix(0,.02,low)};o.cheek=null}if(l?.col){o.lip=blend(T.lip,l.col,.45*(l.amount??.8));o.lipIn={c:l.col,a:clamp((l.amount??.8)*1.05)}}if(n?.col&&n.amount>.3){o.dark=n.col;o.tail=.10+.35*(n.wing||0)*n.amount}return o}
/* a round of red laid on in thirteen thin washes, so that it is deepest in the middle and has neither edge nor rings */
E.rouge=(S,x,y,k,R)=>{if(!R)return;const n=R.n||13,d=13/n;for(let i=0;i<n;i++)S.lay(S.flat(E.ring(22,R.r*k*(1.16-.085*d*i),x,y+R.y,R.r*(1.09-.080*d*i)),{a:0,c:'#000000'}),{c:R.c,a:1-Math.pow(1-R.a,1/(n*.72)),p:null})}
E.lipMiddle=(S,x,y,w,T)=>{if(T.lipIn)S.flat([[x-w*.52,y+.002],[x-w*.22,y-.019],[x,y-.011],[x+w*.22,y-.019],[x+w*.52,y+.002],[x+w*.30,y+.028],[x,y+.036],[x-w*.30,y+.028]],{c:T.lipIn.c,a:T.lipIn.a,p:'flesh'})}
const SCHOOL={
 mughal:(q,three)=>({eye:three?'almond':'side',eyeS:q.f_?.90:.82,kohl:q.f_?1:0,eyeY:-.040,browK:1.05,brow:'high',soft:.9}),
 pahari:()=>({eyeW:.170,browK:.95}),
 rajput:q=>({eyeW:.195,kohl:1.5,browK:1.25}),deccan:()=>({eyeW:.185,kohl:1.2}),
 safavid:q=>({eye:'slit',ew:.150,eyeH:-.10,tilt:-.15,brow:'line',arch:q.f_||q.age<30?.9:.55,browK:q.f_?.8:.95,browY:-.022,mouthW:q.f_||q.age<30?.044:.054,lipA:.95,soft:.42,cheekA:.13,crease:0,wide:q.age<45?.6:.25}),
 qajar:q=>({ew:.185,eyeH:.06,browK:q.f_?1.7:1.3,arch:.75,brow:'line',mouthW:q.f_?.046:.060,lipA:.95,soft:.7,cheekA:.2,wide:q.f_?.45:.1})}
SCHOOL.timurid=SCHOOL.safavid
E.school=(st,q,three)=>q.hidden||q.child?{}:SCHOOL[st]?.(q,three)||{}
/* Seen from the side an eye is a wedge: the ball stands out in front, the lids run back from it. Units of the head, front of the face at +x. */
E.sideEye=(S,q,T,g,u,face)=>{const k=T.eyeS||1;if(k!==1){/* the same eye smaller, at its own place under the brow */const X=.222+(1-k)*-.010,Y=T.eyeY??-.045;return S.within(X,Y,1,0,1,()=>S.stretch(k,k,()=>S.within(-.222,-Y,1,0,1,()=>E.sideEye(S,q,{...T,eyeS:1},(P,w=1,e)=>g(P,w,e),u,face))))}const x=.222,y=T.eyeY??-.045,o=1-.18*q.old,up=[[x-.082,y+.014],[x-.045,y-.016*o],[x-.010,y-.029*o],[x+.017,y-.020*o]],lo=[[x+.013,y+.017],[x-.020,y+.024],[x-.055,y+.021]],m=S.flat([...up,...lo],{c:blend(T.skin,'#f4ecdd',T.eyeS?.42:.72),p:'white',clip:face});
 S.flat(E.ring(14,.0115,x+.003,y-.004,.021),{c:T.iris||'#2a1a12',clip:m,p:'black'});S.flat(E.ring(8,.004,x+.007,y-.010,.005),{c:'#d8c8b0',a:.8,clip:m,p:null});
 S.line(up,u*1.9,{c:'#1d120d',in:.25,out:.05,swell:.35,p:'line'});if(T.kohl)S.line([[x-.078,y+.013],[x-.118,y+.004]],u*1.5,{c:'#1d120d',out:.7,p:'line'});g([up[3],[x+.019,y-.002],lo[0]],.7,{a:.7});g(lo,.75,{a:.7});
 /* the lid lies heavy over it: a fold, and its shade up to the brow */g([[x-.088,y-.008],[x-.045,y-.045],[x-.004,y-.056],[x+.022,y-.044]],.8,{a:.75});S.shade([[x-.08,y-.012],[x-.035,y-.052],[x+.015,y-.056]],.030,1,{c:T.deep,a:.30,clip:face,n:5,p:null});g([[x-.070,y+.046],[x-.030,y+.054],[x+.004,y+.046]],.5,{a:.30+.4*q.old})}
}
