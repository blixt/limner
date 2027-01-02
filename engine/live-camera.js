/* THE LIVE VIEW THROUGH THE CAMERA: what moves on the screen is made by the same lens, lamps, skin and hair as a photograph (photo.js), one exposure for each picture.

     SI.live.open(canvas, {as: 'camera'})      the same words as live.js: show, frame, settle, pick, rest, forget, close. A card that cannot add up numbers with a point gets the studio's view (live.js) instead.

   How it works. A photograph is the sum of 64 exposures, each through another point of the lens, in the light of other lamps. Here one is taken for every picture on the screen. What the last pictures knew is kept: every place on him is looked up where it lay
   before (the sheets say which place of him each pixel shows, in his own measure, so a place that was hidden is never mistaken for another), and the new exposure is added to that. While he is turned a place remembers some eight exposures; when he
   sits still it goes on adding until there are as many as in a photograph. Nothing changes its kind between the two: no thinner hair, no flatter skin.
   After it the picture is developed as a camera of today does it (photo-digital.js). */
{
const{sub,mul,dot,add,unit,linear,clamp,mix}=SI,{matmul}=SI.scene.parts,studio=SI.live.open
/* One exposure as light: gloss, and what comes out of the skin after it has wandered there. A few places for each pixel, others in every exposure, so that they are many in the end. */
const FS_NOW=`uniform sampler2D a0,a1,a2;uniform float unit,focusZ,roll;uniform vec3 d;layout(location=0)out vec4 o;layout(location=1)out vec4 os;
vec3 Rd(float r){vec3 x=r/d;return(exp(-x)+exp(-x/3.))/d;}
void main(){ivec2 q=ivec2(gl_FragCoord.xy),top=textureSize(a0,0)-1;vec4 A=texelFetch(a0,q,0),B=texelFetch(a1,q,0);vec3 c=A.rgb;os=vec4(min(A.a,B.a));
 if(B.a>.5){vec4 G=texelFetch(a2,q,0);float z=G.a,rm=d.r*3.2,spin=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy+roll*vec2(5.588,3.317),vec2(.06711056,.00583715)))),k=unit*focusZ/max(1.,z);vec3 e=B.rgb;
  if(rm*k>.6){vec3 s=vec3(0),w=vec3(0);const int N=14;float u=fract(spin*.7+roll*.618);for(int i=0;i<N;i++){float t=(float(i)+u)/float(N),r=rm*t*t,a=float(i)*2.399963+spin;ivec2 g=clamp(q+ivec2(floor(vec2(cos(a),sin(a))*r*k+.5)),ivec2(0),top);vec4 b=texelFetch(a1,g,0);if(b.a<.5)continue;float dz=texelFetch(a2,g,0).a-z;vec3 f=Rd(sqrt(r*r+dz*dz))*t;s+=b.rgb*f;w+=f;}e=mix(e,s/max(w,vec3(1e-6)),step(1e-6,w));}
  c+=e*G.rgb;}
 o=vec4(min(c,vec3(60.)),max(A.a,B.a));}`
/* What was known of this place, and the new exposure on top of it. M0, M1: how the middle of the lens sees him now and saw him then. */
const FS_KEEP=`uniform sampler2D now,skin,tPos,was,count,wasPos;uniform mat4 M0,M1;uniform vec4 win,win1;uniform float most,tol,first,rests;layout(location=0)out vec4 o;layout(location=1)out vec4 oc;
bool one(vec4 P,vec4 Q){if(P.w<.5||Q.w<.5)return P.w<.5&&Q.w<.5;vec3 v=P.xyz-Q.xyz;float t=tol*(P.w>2.5&&P.w<3.5?4.:1.);return dot(v,v)<t*t;}
/* The lens looks from another point each time: at an edge, and in hair, a pixel shows now this and now what is behind it. What was there counts as long as it is still to be seen right beside. */
bool same(vec4 P,ivec2 g,ivec2 q,ivec2 top){vec4 Q=texelFetch(wasPos,g,0);if(one(P,Q))return true;for(int i=0;i<8;i++){ivec2 k=ivec2[](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1),ivec2(1,1),ivec2(-1,1),ivec2(1,-1),ivec2(-1,-1))[i];if(one(texelFetch(tPos,clamp(q+k,ivec2(0),top),0),Q))return true;}return false;}
void main(){ivec2 q=ivec2(gl_FragCoord.xy),top=textureSize(now,0)-1;vec4 c=texelFetch(now,q,0),P=texelFetch(tPos,q,0),h=vec4(0);float s=texelFetch(skin,q,0).r,n=0.,hs=0.;vec2 S=vec2(top+1),p=gl_FragCoord.xy;
 if(rests>.5){h=texelFetch(was,q,0);vec4 m=texelFetch(count,q,0);n=min(m.g,most);hs=m.r;}
 else if(first<.5){if(P.w<.5)p=((win.xy+p/S*win.zw)-win1.xy)/win1.zw*S;else{vec4 a=M0*vec4(P.xyz,1.),b=M1*vec4(P.xyz,1.);p+=(b.xy/b.w-a.xy/a.w)*.5*S;}
  vec2 f=p-.5;ivec2 g=ivec2(floor(f+1e-3));f=clamp(f-vec2(g),0.,1.);float w=0.,all=1.;for(int i=0;i<4;i++){ivec2 k=ivec2(i&1,i>>1),t=g+k;vec2 l=mix(1.-f,f,vec2(k));float b=l.x*l.y;if(b<1e-3)continue;if(t.x<0||t.y<0||t.x>top.x||t.y>top.y||!same(P,t,q,top)){all=0.;continue;}vec4 m=texelFetch(count,t,0);h+=texelFetch(was,t,0)*b;n+=m.g*b;hs+=m.r*b;w+=b;}
  if(w>.02){h/=w;n/=w;hs/=w;
   /* between pixels the four round about would soften him a little with every picture: sharper (Catmull and Rom), where all of them are his */
   if(all>.5&&max(f.x,f.y)>.02&&min(p.x,p.y)>2.&&p.x<S.x-2.&&p.y<S.y-2.){vec2 c1=floor(p-.5)+.5,x=p-c1,w0=x*(-.5+x*(1.-.5*x)),w1=1.+x*x*(-2.5+1.5*x),w2=x*(.5+x*(2.-1.5*x)),w3=x*x*(-.5+.5*x),w12=w1+w2,t0=(c1-1.)/S,t3=(c1+2.)/S,t12=(c1+w2/w12)/S;
    vec4 k=texture(was,vec2(t12.x,t0.y))*w12.x*w0.y+texture(was,vec2(t0.x,t12.y))*w0.x*w12.y+texture(was,t12)*w12.x*w12.y+texture(was,vec2(t3.x,t12.y))*w3.x*w12.y+texture(was,vec2(t12.x,t3.y))*w12.x*w3.y;float kw=w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y;h=max(k/kw,h*.5);}
   n=min(n,most);
   /* what the new exposure shows round about says what can be here at all: the last trace of a shoulder that has moved on goes, on a calm wall at once */
   if(P.w<.5){vec4 a1=vec4(0),a2=vec4(0);float walls=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 t=clamp(q+ivec2(x,y),ivec2(0),top);vec4 b=texelFetch(now,t,0);a1+=b;a2+=b*b;walls+=step(texelFetch(tPos,t,0).w,.5);}a1/=9.;vec4 e=sqrt(max(a2/9.-a1*a1,0.))*(walls>8.5?1.5:2.2)+(walls>8.5?.012:.02)*a1+.002;h=clamp(h,a1-e,a1+e);}}else{n=0.;h=vec4(0);}}
 float k=1./(n+1.);o=mix(h,c,k);oc=vec4(mix(hs,s,k),n+1.,0,1);}`
/* The corners of the lens, the measure of the sensor: what photo-digital.js calls BASE, for a picture that may be clear behind him. */
const FS_RAW=`uniform sampler2D t;uniform vec3 bal;uniform float gain;uniform vec4 vig,win;out vec4 o;void main(){vec4 v=texelFetch(t,ivec2(gl_FragCoord.xy),0);vec2 S=vec2(textureSize(t,0)),p=((win.xy+gl_FragCoord.xy/S*win.zw)*2.-1.)*vig.xy;float r2=dot(p,p),ca=1./(1.+r2),m=dot(vig.xy,vig.xy);v.rgb*=mix(1.,ca*ca,vig.z)*(1.-vig.w*r2*r2/(m*m));o=vec4(max(v.rgb*bal*gain,0.),v.a);}`
/* On the canvas, whose first row is the lowest: the edge lifted a little, as every camera does. */
const FS_LAST=`uniform sampler2D t,a;uniform float sharp,most,s,clear_;uniform vec2 at0;out vec4 o;
void main(){ivec2 S=textureSize(t,0)-1,q=ivec2(int(gl_FragCoord.x),S.y-int(gl_FragCoord.y));vec3 c=texelFetch(t,q,0).rgb,m=c;float w=1.;for(int i=0;i<8;i++){ivec2 k=ivec2[](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1),ivec2(1,1),ivec2(-1,1),ivec2(1,-1),ivec2(-1,-1))[i];float g=i<4?.19:.037;m+=texelFetch(t,clamp(q+k,ivec2(0),S),0).rgb*g;w+=g;}
 float d=dot(c-m/w,vec3(.25,.6,.15));c=clamp(c+most*tanh(d*sharp/most),0.,1.);float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;c+=n/255.;float k=clear_>.5?clamp(texelFetch(a,q,0).a,0.,1.):1.;o=vec4(c*k,k);}`
/* The lights of the studio, said in lamps of the camera: the same side, height and width, the same share for the room. */
const lum=c=>.2126*c[0]+.7152*c[1]+.0722*c[2]
const lampsOf=l=>{const em=(dir,size,col,amount,o)=>{const r=Math.min(1.1,Math.tan(size??.35))*15*2*.89;return{at:mul(unit(dir),15),size:[r,r*(o?.bars?1.3:1)],kind:o?'rect':'round',col,amount,...o}},k=lum(l.keyCol||[1,1,1]),f=l.fillCol||[1,1,1]
 return{em:[em(l.key,l.size,l.keyCol||[1,1,1],1,(l.size??.35)>.25?{bars:[2,2]}:null),...(l.lamps||[]).map(q=>em(q.dir,q.size,q.col||[1,1,1],(q.amount??1)*lum(q.col||[1,1,1])/k)),...(l.rim?[em(l.rim.dir||[-l.key[0],.4,-.75],.4,l.rim.col||[1,1,1],(l.rim.amount??.3)*lum(l.rim.col||[1,1,1])/k)]:[])],
  dome:{up:f.map((v,i)=>v*[.98,.96,.92][i]),side:f.map((v,i)=>v*[.74,.71,.66][i]),down:f.map((v,i)=>v*[.44,.38,.31][i]),amount:clamp((l.fill??.35)*lum(f)/k*.8*(l.hides?.4:1),l.hides?.004:.02,1.6),from:unit(add(mul(unit(l.key),.5),[0,0,.8])),lean:.35}}}
const open=(canvas,o={})=>{const{ground='#8b857b',steps=48,small=false,lots=small?4:undefined}=o/* small: for a telephone, about a third of the memory: fewer pixels than its sheet has, smaller shadow pictures, four lamps at a time */
 let S,gl,gpu,b,spec,W,H,light,wall,shot,look,V0,V,he,K,gain,bal,G,own,size='',view={yaw:0,pitch:0,zoom:1,x:0,y:0},n=0,count=0,shown,lost=false,away=false,fresh=true,ends=[0,1],known=false,asked=null,moved=0,far=null,farOf=null,plain=false
 const start=()=>{gl=canvas.getContext('webgl2',HOW);gpu=SI.gpu.on(gl);S=SI.scene.studio(gpu);size='';G=own=he=K=null;asked=far=farOf=null}
 canvas.addEventListener?.('webglcontextlost',e=>{e.preventDefault?.();lost=true});canvas.addEventListener?.('webglcontextrestored',()=>{lost=false;start();if(shown)v.show(...shown)});start()
 const room=()=>{const k=W+'x'+H;if(k===size)return;size=k;free();const T=(f,o)=>gpu.tex(W,H,f,null,o);G={G:PH().sheets.map(f=>T(f)),deep:T('d24')};own={E:[0,1,2].map(()=>T('rgba16f')),now:T('rgba16f'),skin:T('r8'),pos:T('rgba32f'),hist:[0,1].map(()=>T('rgba16f',{linear:true})),count:[0,1].map(()=>T('rgba16f')),raw:T('rgba16f'),dev:T('rgba8')};fresh=true},free=()=>{if(G)gpu.free(G.G,G.deep);if(own)gpu.free(Object.values(own).flat());G=own=null}
 const PH=()=>SI.photo
 /* What the camera is told: a photograph as its style wants it; for every other technique a good lens at the painter's place, so that the painting hangs where the model stood. */
 const set=()=>{const m=spec.medium?.id,photo=m==='camera'||m==='phone',c=b.camera,eyes=PH().eyesOf(b).mid,tall=c.tall;let s;plain=!photo&&wall!==null;if(photo){const t=PH().digitalShot(spec,b,W,H);s=t.shot;look=t.look;if(wall!==undefined&&wall!==null&&o.ground)s.back={wall:{col:ground,kind:'paint',dist:9}}}else{const d=c.dist||24;s={focal:43.2666*d*H/tall/Math.hypot(W,H),f:3.2,sensor:36,dist:d,at:[.5+(eyes[0]-c.at[0])/(tall*W/H),(c.at[1]+tall/2-eyes[1])/tall],light:lampsOf(light),back:{clear:true},vignette:.35};look={...PH().looks.camera,id:'camera',wb:.55,levels:.5}}
  shot=s;V0=PH().stood(b,spec,shot,W,H);if(he)he.away();he=PH().seat(S,V0,undefined,true);const X={stand:V0.C,light:V0.R0,white:V0.R0.white,spec};bal=X.white.map(v=>mix(1,1/v,look.wb));const l=.2126*bal[0]*X.white[0]+.7152*bal[1]*X.white[1]+.0722*bal[2]*X.white[2];gain=PH().gain(X,look,l,light.hides);S.give(K?.thrown()||[]);K=null;place()}
 /* what lies far behind him is painted once, by the engine's own card, half as fine: it is out of focus */
 const place=()=>{const back=V0.back,k=plain?[wall,gain,...bal,light.key].join():back.place==null?null:JSON.stringify([back,shot,W,H]);if(k===farOf)return;farOf=k;gpu.free(far);far=null;if(!k)return;
  if(plain){/* a plain wall, lighter on the side away from the lamp: as bright before the lens as it takes for the colour that was asked for to come out of the camera, so that it stands in for the ground of a painting, and nobody's shadow lies on it */
   const w=48,h=60,q=look.curve,g=linear(wall||ground),W=Math.pow(q.white,q.contrast),t=PH().bend(q),kw=(W+t)/W,side=Math.sign(light.key[0])||-1,A=new Float32Array(w*h*4);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const f=clamp(Math.hypot((i+.5)/h-.5*w/h+.20*side,(j+.5)/h-.40)/.95,0,1),m=mix(1.08,.86,f*f*(3-2*f));for(let c=0;c<3;c++){const y=Math.min(.97,g[c]*m);A[(j*w+i)*4+c]=Math.pow(t*y/(kw-y),1/q.contrast)/bal[c]/gain}A[(j*w+i)*4+3]=1}far=gpu.tex(w,h,'rgba16f',A,{linear:true});return}
  const w=W>>1,h=H>>1,A=SI.scene.own(),q=PH().stood(b,spec,shot,w,h),t=PH().behind(back,{C:q.C,L:q.L,w,h,win:q.win,fw:q.fw,fh:q.fh,rig:q.R0,shot:q.shot,eyes:q.eyes.mid,S:A,ground:q.ground});far=gpu.tex(w,h,'rgba16f',SI.gpu.read(t),{linear:true});A.give(t)}
 /* where he is looked at from: he turns on his stool, and the sheet is a window that comes nearer to his face */
 const aim=()=>{const z=clamp(view.zoom,.5,12),f=b.ctx?.fig,e=V0.at,fx=e[0],fy=f?e[1]+.02:.5,w=1/z,x=fx-(fx-.0)*w,y=fy-fy*w,win=[x-view.x*w*H/W,y-view.y*w,w,w];return PH().stood(b,spec,{...shot,dist:V0.shot.dist,window:win},W,H,{yaw:view.yaw,pitch:view.pitch,about:[b.camera.at[0],b.camera.at[1],.25]})}
 const middle=v=>{const{C,half,box,near_,far_}=v,l=box[0]*half[0]*near_,r=box[1]*half[0]*near_,bo=box[2]*half[1]*near_,t=box[3]*half[1]*near_,X=C.R,Y=C.U,Z=mul(C.F,-1),e=C.pos;return matmul(new Float32Array([2*near_/(r-l),0,0,0,0,-2*near_/(t-bo),0,0,(r+l)/(r-l),-(t+bo)/(t-bo),-(far_+near_)/(far_-near_),-1,0,0,-2*far_*near_/(far_-near_),0]),new Float32Array([X[0],Y[0],Z[0],0,X[1],Y[1],Z[1],0,X[2],Y[2],Z[2],0,-dot(X,e),-dot(Y,e),-dot(Z,e),1]))}
 let M1=null,win1=[0,0,1,1]
 const tick=(name)=>v.clock?.(name)
 const draw=()=>{if(!V||!K||n===0||n===1){const thrown=K?.thrown();V=aim();V.M=middle(V);K=PH().camera(S,V,he,{sheets:G,seen:V.wallOf?null:far,seenAt:V.win,wide:1,thrown,lots:v.lots||lots,ss:v.sheet||(small?1024:undefined),sheer:v.sheer||(n?1:1.7)});}
  if(fresh)K.glimpse();tick('throw');K.clean(own.E);const i=count++%STEPS,lamps=V.lamps(i,STEPS,K.lot);K.pass(i,STEPS,lamps,own.E);tick('pass')
  gl.disable(gl.DEPTH_TEST);const L=V.L,dk=he.derm.dark,d=[.0115,.0042,.0022].map((q,j)=>q*mix(1,[.62,.7,.8][j],dk));gpu.pass(FS_NOW,{to:[own.now,own.skin],in:{a0:own.E[0],a1:own.E[1],a2:own.E[2]},set:{unit:L.unit,focusZ:V.focus,roll:count%61,d}});tick('skin')
  const turned=moved===2;gpu.pass(FS_KEEP,{to:[own.hist[1],own.count[1]],in:{now:own.now,skin:own.skin,tPos:G.G[0],was:own.hist[0],count:own.count[0],wasPos:own.pos},set:{M0:V.M,M1:M1||V.M,win:V.win,win1,most:fresh?0:n===0?(turned?7:moved===3?1:20):n===1?6:200,tol:.012+3.2/L.unit,first:+fresh,rests:+(!fresh&&n>0)}});own.hist.reverse();own.count.reverse();[own.pos,G.G[0]]=[G.G[0],own.pos];tick('keep')
  if(!fresh&&n<16&&!v.off?.glean){/* the light he throws on himself, from this exposure for the next */const g0=G.G[0];G.G[0]=own.pos;K.glean(own.E,n?1/(n+1):1);G.G[0]=g0}
  M1=V.M;win1=V.win;fresh=false;n++;return lamps.length}
 const levels=()=>{if(asked&&(!known||gl.getSyncParameter(asked.s,gl.SYNC_STATUS)===gl.SIGNALED)){const d=asked.get(),L=[];gl.deleteSync(asked.s);for(let i=0;i<d.length;i+=4)L.push(PH().curve(look.curve,.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]));ends=PH().ends(L,look.levels);asked=null;known=true}
  if(!asked&&look.levels&&(n===1||n===12||n===steps)){const w=60,h=76,t=S.take(w,h,'rgba16f');gpu.pass(PH().sensor.TINY.replace('SIZE',`vec2(${w},${h})`),{to:t,in:{t:own.raw}});asked={get:gpu.later(t),s:gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)};S.give(t);if(!known)levels()}}
 const present=()=>{const q=look.curve,s=PH().bend(q),Wc=Math.pow(q.white,q.contrast),dark=he.derm.dark,sh=look.sharp||{amount:0,most:.1};gpu.pass(FS_RAW,{to:own.raw,in:{t:own.hist[0]},set:{bal,gain,win:V.win,vig:[V.half[0],V.half[1],V.shot.vignette,V.shot.vignette*.10*clamp(2.8/V.shot.f,0,1)]}});levels()
  gpu.pass(PH().sensor.END,{to:own.dev,in:{t:own.raw,skin:own.count[0]},set:{ends,curve:[q.contrast,s,(Wc+s)/Wc,0],sat:look.sat,held:.40-.36*dark,warm:(look.warm??0)*(1-.65*dark),plain:look.hand?0:look.skin??0,cool:look.cool??0,sharp:0,rad:.6,most:.1,s:1}})
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(S.empty);gpu.use(gpu.program(gpu.WHOLE,gpu.HEAD+FS_LAST),{in:{t:own.dev,a:own.hist[0]},set:{sharp:sh.amount*.6,most:sh.most,s:n,clear_:+(wall===null)}});gl.drawArrays(gl.TRIANGLES,0,3);tick('show')}
 const lightOf=l=>l?.key?l:SI.lightOf({light:l||spec?.light||b?.ctx?.spec?.light})
 const v={canvas,as:'camera',get gl(){return gl},get ends(){return ends},
  show(built,q={}){if(SI.posed)built=SI.posed(built);shown=[built,q];if(lost)return v;const same=b&&built.meshes===b.meshes&&built.camera===b.camera;b=built;spec=b.ctx.spec;W=q.w||canvas.width||512;H=q.h||canvas.height||640;{const k=small?Math.min(1,Math.sqrt(MOST/(W*H))):1;W=Math.max(16,Math.round(W*k));H=Math.max(16,Math.round(H*k))}if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
   if(q.light!==undefined||!light||b.ctx?.spec?.light)light=lightOf(q.light);if(q.ground!==undefined)wall=q.ground;else if(wall===undefined)wall=ground;away=false;room();set();V=null;n=0;moved=3;return v},
  rest(){if(lost||!b||away)return;away=true;he?.away();S.give(K?.thrown()||[]);he=K=V=null;S.clear();free();gpu.free(far);far=farOf=null;size='';gpu.rest();n=0;gl.flush()},
  forget(){v.rest();b=null;shown=undefined},
  frame(q={}){if(lost||!b)return{steps:0,of:steps,done:false,lamps:0};if(away){away=false;room();set();fresh=true}let k=0;for(const a of['yaw','pitch','zoom','x','y'])if(q[a]!==undefined&&q[a]!==view[a]){view={...view,[a]:q[a]};k=Math.max(k,a==='yaw'||a==='pitch'?2:1)}if(q.lights){const l=lightOf(q.lights);if(JSON.stringify(l)!==JSON.stringify(light)){light=l;set();k=3}}if(q.ground!==undefined&&q.ground!==wall){wall=q.ground;set();k=3}if(k){n=0;moved=k}
   room();let lamps=0;if(n<steps||fresh){lamps=draw();if(n===2)moved=0;present()}gl.flush();return{steps:n,of:steps,done:n>=steps,lamps}},
  settle(){let r=v.frame();while(!r.done&&r.of)r=v.frame();return r},
  pick(x,y){if(!own||!n)return null;const a=new Float32Array(4),read=t=>{gl.bindFramebuffer(gl.FRAMEBUFFER,own_.f??=gl.createFramebuffer());gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.t,0);gl.readPixels(clamp(Math.floor(x*W),0,W-1),clamp(Math.floor(y*H),0,H-1),1,1,gl.RGBA,gl.FLOAT,a);return a[3]},k=Math.round(read(own.pos));return k?{kind:Object.keys(SI.scene.KIND)[k],part:Math.round(read(G.G[4]))}:null},
  close(){if(!S)return;he?.away();S.close();free();b=null;gl.getExtension('WEBGL_lose_context')?.loseContext();lost=true}},own_={};return v}
const HOW={antialias:false,alpha:true,premultipliedAlpha:true,depth:false,stencil:false,powerPreference:'high-performance'},STEPS=64,MOST=8e5
const can=canvas=>{const gl=canvas.getContext('webgl2',HOW);return!!(gl&&gl.getExtension('EXT_color_buffer_float')&&SI.photo?.camera)}
SI.live.open=(canvas,o={})=>o.as==='camera'&&can(canvas)?open(canvas,o):studio(canvas,o)
}
