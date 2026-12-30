/* THE LIVE VIEW: the sitter in the light of the studio, straight on a visible canvas, for an editor. Nothing is read back, nothing is built again when he turns, comes nearer or stands in another light.

     const v = SI.live.open(canvas, {quality: 'auto' | 'high' | 'low'})      a canvas or an OffscreenCanvas, in a page or in a worker
     v.show(built, {light, w, h, ground})     built: what SI.build gave. light: as in a spec ({id:'window', side:-1}) or the answer of SI.lightOf; without it the light of the spec. ground: '#rrggbb', or null for a clear canvas.
                                              Meshes whose arrays are the same objects as last time are not uploaded again: a change of colour costs the new cloth pictures and nothing else.
     v.frame({yaw, pitch, zoom, x, y, lights, ground}) -> {steps, of, done, lamps}
                                              draws at once, with about twelve lamps. Called again without a change it adds twelve more, elsewhere, and moves every pixel by a fraction, until the shadows are as soft and
                                              the edges as smooth as in the studio (done). yaw, pitch: how far the sitter turns on the stool, radians; the light stays where it is in the room. zoom 1..8 goes towards the
                                              face; x, y move the picture (in heights of the canvas). lights: another light. What is not named stays as it was.
     v.settle()                               all the steps that are left, at once
     v.pick(x, y) -> {kind, part} | null      what lies at a point of the canvas, 0..1 from the top left (for "click the collar to change it"): the only thing here that waits for the graphics processor
     v.rest()                                 nobody looks for a while: everything on the card is given back but what is seen; the next frame() brings the sitter in again
     v.forget()                               the sitter is not held any more either; the canvas keeps his last picture until the next show()
     v.close()

   for (;;) { v.frame(whatTheHandDoes); await nextAnimationFrame }           is all an editor needs; stop when done.

   How it works: each step is a whole picture by itself (every lamp group is there with a few of its lamps, made as bright as the whole group) and the steps are averaged. So the first one is already right in tone, only
   grainy in its shadows, and nothing jumps. It needs nothing beyond plain WebGL2: no float targets, no float blending. Memory at 512 x 640: some 60 MB of pictures, 50 MB of shadows, and the sitter himself (30 to 90 MB). */
{
const {mul,dot,unit,sub,linear,clamp}=SI,{HEAD,SLIM,UNDER,matmul}=SI.scene.parts
// One step: light on every fine pixel, under the skin, and into the sum. Sums are whole numbers (4096 = one), so that no card needs float targets and nothing is lost on the way.
const FS_STEP=HEAD+`precision highp usampler2D;layout(location=0)out uvec4 o;uniform usampler2D was;uniform sampler2D tE,tS;uniform int ss,taps;uniform float blur,spin;uniform bool first;
`+SLIM+`vec3 un(vec3 v){return v*v*8.;}
`+UNDER('un(texelFetch(tE,z,0).rgb)')+`
void main(){ivec2 p=ivec2(gl_FragCoord.xy),b=p*ss;vec4 c=vec4(0);for(int i=0;i<ss*ss;i++){ivec2 q=b+ivec2(i%ss,i/ss);vec4 P=place(q);if(P.w<.5)continue;vec3 e=under(q,P,un(texelFetch(tE,q,0).rgb));c+=vec4(min(e*cloth(q).rgb+un(texelFetch(tS,q,0).rgb),vec3(4.)),1.);}
 o=uvec4(c/float(ss*ss)*4096.+.5);if(!first)o+=texelFetch(was,p,0);}`
// The sum on the canvas, before a plain wall that is a little lighter on the side away from the lamp, as painters like it; taken together it has the colour that was asked for, so that it can stand in for the ground of a painting.
const FS_SEEN=HEAD+`precision highp usampler2D;out vec4 o;uniform usampler2D sum;uniform float n,side,clear_;uniform vec3 wall;
vec3 enc(vec3 c){return mix(12.92*max(c,0.),1.055*pow(max(c,.0031308),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){ivec2 z=textureSize(sum,0),q=ivec2(int(gl_FragCoord.x),z.y-1-int(gl_FragCoord.y));vec4 c=vec4(texelFetch(sum,q,0))/(4096.*n);if(clear_>.5){float a=clamp(c.a,0.,1.);o=vec4(enc(min(c.rgb/max(a,1e-3),1.))*a,a);return;}
 vec2 u=(vec2(q)+.5)/float(z.y)-vec2(.5*float(z.x)/float(z.y)-.20*side,.40);vec3 g=wall*mix(1.08,.86,smoothstep(.0,.95,length(u)));float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;o=vec4(enc(c.rgb+g*(1.-c.a))+d/255.,1);}`
const TURN=[0,5,2,7,4,9,1,6,3,8],halton=(i,b)=>{let f=1,r=0;for(;i;i=Math.floor(i/b)){f/=b;r+=f*(i%b)}return r}
/* The lamps of step n: from every group of the light a few, that carry the weight of all. The first ten steps together are exactly the lamps of the studio, later ones stand between them. */
const lampsOf=(light,n)=>{const j=TURN[n%10],all=SI.scene.rig({...light,spin:Math.floor(n/10)*1.13}),groups=new Map();for(const l of all){if(!groups.has(l.of))groups.set(l.of,[]);groups.get(l.of).push(l)}const out=[],w=l=>l.c[0]+l.c[1]+l.c[2]+1e-9;
 for(const[of,g]of groups){let some=g.filter((_,i)=>i%10===j);if(!some.length)some=[g[j%g.length]];if(g.length<=2)some=g;const k=g.reduce((a,l)=>a+w(l),0)/some.reduce((a,l)=>a+w(l),0),r=of==='room'?Math.max(.03,.10/(1+n*.6)):Math.max(.012,.055/(1+n*.6));for(const l of some)out.push({...l,c:mul(l.c,k),faint:true,loose:r})}return out.filter(l=>w(l)>1e-6)}
const open=(canvas,{quality='auto',ground='#8b857b',steps=20}={})=>{let S,gl,gpu,b,W,H,light,wall,n=0,view={yaw:0,pitch:0,zoom:1,x:0,y:0},sum=[],fine,ss,size='',sheet=1024,skip=2,mark=null,late=0,shown,lost=false,away=false
 const start=()=>{gl=canvas.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:true,depth:false,stencil:false,powerPreference:'high-performance'});if(!gl)throw Error('No WebGL2');gpu=SI.gpu.on(gl);S=SI.scene.studio(gpu,true);size='';sum=[];fine=null;const most=gl.getParameter(gl.MAX_TEXTURE_SIZE),small=quality==='low'||quality==='auto'&&(most<8192||(globalThis.navigator?.maxTouchPoints||0)>1&&!/Mac|Win/.test(navigator.platform||''));S.small=small;sheet=small||most<4096?768:1024;skip=small?4:2}
 canvas.addEventListener?.('webglcontextlost',e=>{e.preventDefault?.();lost=true});canvas.addEventListener?.('webglcontextrestored',()=>{lost=false;start();if(shown)v.show(...shown)});start()
 const room=()=>{const s=S.small||late>9||W*H>900000?1:2,k=[W,H,s].join();if(k===size)return;size=k;ss=s;if(fine)gpu.free(Object.values(fine));gpu.free(sum);const w=W*ss,h=H*ss;fine={nor:gpu.tex(w,h,'rgb10'),alb:gpu.tex(w,h,'srgb8'),tan:gpu.tex(w,h,'rgba8'),kind:gpu.tex(w,h,'rg8'),depth:gpu.tex(w,h,'d24'),E:gpu.tex(w,h,'rgb10'),S:gpu.tex(w,h,'rgb10')};sum=[gpu.tex(W,H,'rgba32ui'),gpu.tex(W,H,'rgba32ui')];if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}}
 // Where the eye stands and where the lamps are, as the sitter on his stool sees it.
 const look=()=>{const c=b.camera,fig=b.ctx?.fig,face=fig?[(fig.chin[0]+fig.crown[0])/2,(fig.chin[1]*.55+fig.crown[1]*.45)]:c.at,z=clamp(view.zoom,.3,12),tall=c.tall/z,dist=c.dist||24,at=[face[0]+(c.at[0]-face[0])/z-view.x*tall,face[1]+(c.at[1]-face[1])/z+view.y*tall],pivot=[c.at[0],c.at[1],.25],cy=Math.cos(view.yaw),sy=Math.sin(view.yaw),cx=Math.cos(view.pitch),sx=Math.sin(view.pitch)
  const back=p=>{/* undo pitch, then yaw */const y=p[1]*cx+p[2]*sx,z=-p[1]*sx+p[2]*cx;return[p[0]*cy-z*sy,y,p[0]*sy+z*cy]},eye=SI.add(pivot,back(sub([at[0],at[1],dist],pivot))),X=back([1,0,0]),Y=back([0,1,0]),Z=back([0,0,1]);return{eye,X,Y,Z,tall,dist,back}}
 const strandsOf=b=>(b.strands||[]).concat(SI.dermis.hair(b))
 const draw=()=>{const derm=b.ctx?SI.dermis.of(b.ctx,light,b):null;SI.shade.skinReady(gpu,derm);const w=W*ss,h=H*ss,{eye,X,Y,Z,tall,dist,back}=look(),near=dist-9,far=dist+9,t=tall/2/dist,a=W/H,i=n+1,jx=n?(halton(i,2)-.5)*2/w*(ss>1?1.6:1):0,jy=n?(halton(i,3)-.5)*2/h*(ss>1?1.6:1):0
  const V=new Float32Array([X[0],Y[0],Z[0],0,X[1],Y[1],Z[1],0,X[2],Y[2],Z[2],0,-dot(X,eye),-dot(Y,eye),-dot(Z,eye),1]),M=matmul(new Float32Array([1/(t*a),0,0,0,0,-1/t,0,0,-jx,-jy,-(far+near)/(far-near),-1,0,0,-2*far*near/(far-near),0]),V)
  gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.clearColor(0,0,0,0);gpu.frame([fine.nor,fine.alb,fine.tan,fine.kind],fine.depth);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);S.drawMeshes(SI.skinArt?.alive(S,b)||S.shader('mesh'),M,eye,h,{...light,derm,key:back(light.key||[-.75,.62,.8])});S.drawHair(S.shader('hair'),M,eye,tall/h*.42)
  const ax=mul(X,t*a),ay=mul(Y,-t),read={seen:eye,ax,ay,az:sub(sub(mul(Z,-1),mul(ax,jx)),mul(ay,jy)),reach:[near,far]},G={tDepth:fine.depth,tNor:fine.nor,tAlb:fine.alb,tTan:fine.tan,tKind:fine.kind},c=b.camera,lamps=lampsOf(light,n).map(l=>({...l,d:unit(back(l.d))}))
  S.shine(lamps.slice(0,16),{mid:[c.at[0],c.at[1]-.1,.2],R:c.tall*.62,eye,G,set:{...read,flesh:derm?.flesh||[0,0,0,0]},to:[fine.E,fine.S],W:w,H:h,SH:sheet,lot:12,skip,add:false,toss:[n*47,n*17]})
  const q=gpu.program(gpu.WHOLE,FS_STEP);gpu.frame([sum[1]]);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(S.empty);gpu.use(q,{in:{...G,tE:fine.E,tS:fine.S,was:sum[0]},set:{...read,ss,taps:n?16:24,spin:n*1.7,blur:.065/tall*h,seep:derm?.seep||[0,0,0],first:!n}});gl.drawArrays(gl.TRIANGLES,0,3);sum.reverse();n++;return lamps.length}
 const present=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(S.empty);gpu.use(gpu.program(gpu.WHOLE,FS_SEEN),{in:{sum:sum[0]},set:{n,side:Math.sign(light.key[0])||-1,wall:wall||[0,0,0],clear_:+!wall}});gl.drawArrays(gl.TRIANGLES,0,3)}
 const lightOf=l=>l?.key?l:SI.lightOf({light:l||b?.ctx?.spec?.light}),wallOf=g=>{wall=g===null?null:linear(g)};wallOf(ground)
 /* Is the card behind with its work? After a few late frames the view asks less of it. */
 const pace=()=>{if(mark){if(gl.getSyncParameter(mark,gl.SYNC_STATUS)!==gl.SIGNALED){late=Math.min(20,late+1);if(late===5)skip=Math.max(skip,4)}else late=Math.max(0,late-(late>9?0:1));gl.deleteSync(mark)}}
 const v={canvas,get gl(){return gl},
  show(built,o={}){if(SI.posed)built=SI.posed(built);shown=[built,o];if(lost)return v;b=built;W=Math.max(16,Math.round(o.w||canvas.width||512));H=Math.max(16,Math.round(o.h||canvas.height||640));if(o.light!==undefined||!light||o.light===undefined&&built.ctx?.spec?.light)light=lightOf(o.light);if(o.ground!==undefined)wallOf(o.ground);S.set(built.meshes,strandsOf(built));away=false;n=0;return v},
  rest(){if(lost||!b||away)return;away=true;S.clear();if(fine)gpu.free(Object.values(fine));gpu.free(sum);gpu.rest();fine=null;sum=[];size='';n=0;gl.flush()},
  forget(){v.rest();b=null;shown=undefined},
  frame(o={}){if(lost||!b)return{steps:0,of:steps,done:false,lamps:0};if(away){S.set(b.meshes,strandsOf(b));away=false}for(const k of['yaw','pitch','zoom','x','y'])if(o[k]!==undefined&&o[k]!==view[k]){view={...view,[k]:o[k]};n=0}if(o.lights){const l=lightOf(o.lights);if(JSON.stringify(l)!==JSON.stringify(light)){light=l;n=0}}if(o.ground!==undefined)wallOf(o.ground);
   room();if(!n)pace();let lamps=0;if(n<steps)lamps=draw();present();if(n===1)mark=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);else mark=null;gl.flush();return{steps:n,of:steps,done:n>=steps,lamps}},
  settle(){let r=v.frame();while(!r.done&&r.of)r=v.frame();return r},
  pick(x,y){if(!fine||!n)return null;const a=new Uint8Array(4);gl.bindFramebuffer(gl.FRAMEBUFFER,own.f??=gl.createFramebuffer());gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,fine.kind.t,0);gl.readPixels(clamp(Math.floor(x*W*ss),0,W*ss-1),clamp(Math.floor(y*H*ss),0,H*ss-1),1,1,gl.RGBA,gl.UNSIGNED_BYTE,a);return a[0]?{kind:Object.keys(SI.scene.KIND)[a[0]],part:a[1]}:null},
  close(){if(!S)return;S.close();if(fine)gpu.free(Object.values(fine));gpu.free(sum);b=null;gl.getExtension('WEBGL_lose_context')?.loseContext();lost=true}},own={};return v}
SI.live={open,lampsOf}
}
