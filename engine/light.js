/* LIGHT: how the sitter is lit, and how much of the face the light gives away.

   spec.light = {id, side -1|1, deep 0..1.2, ...anything SI.lightOf returns}   (ids: see PRESETS)
   room 0..1 how much of that light the wall behind gets, cast [r,g,b] the colour it gives to everything a painter in colour sees.
   SI.lightOf(spec) -> {key, size, keyCol, fill, fillCol, rim, lamps}  what the studio (scene.js) lights the sitter with, and
                       {veil, hide}                                    what is done afterwards, before any medium sees the sitter:

   hide 0..1  takes the likeness out of the measurements. Eyes, brows, lashes, lips and the lines of age become one quiet plane that still turns with the head. ctx.hidden is set, so that no
              medium puts the features back from the plan of the head. No medium can then draw a likeness: it is no longer there to be seen.
   veil       a shadow that lies over the head as from a curtain or a deep doorway, dying away over the chest. SI.veil gives B.veil: per pixel 0..1, how deep a place lies in it. The light itself
              is not changed, so exposure stays as it was; each medium lays the shadow in its own way (a glaze in oil, crossed lines on copper, a second wash on paper). Edges that face the lamp
              behind the sitter stay out of it. B.form (.5 = plain) says where, inside the shadow, a breath more or less light lies: the turn of the head, light thrown up from the clothes.
              B.edge (0..1) is the thin line of light along the outline.
              {deep, from, to: where it ends and where it is full, in face heights below the chin, face, hair, head, cloth: how much of it each takes, rim} */
{
const {clamp,mix,smooth}=SI
/* side: -1 = window on the sitter's right (left in the picture). Colours are linear light. */
const WINDOW=s=>({key:[.75*s,.62,.80],size:.42,keyCol:[1.55,1.47,1.34],fill:.34,fillCol:[.86,.94,1.04]})
const WARM=[1.75,1.28,.78],SKY=[.80,.92,1.12],SUN=[1.62,1.48,1.22]
const PRESETS={
 // The painter's room: a high window and a bright wall. What every period of studio practice comes back to.
 window:WINDOW,
 // Hardly a shadow: the light of manuscript, panel, ancestor and court painters, who gave everything its own colour and left shade out.
 flat:s=>({key:[.25*s,.42,1],size:.95,keyCol:[1.12,1.10,1.04],fill:.85,fillCol:[1.02,1.02,1.02]}),
 // Out of doors on a grey day, or a north room with many windows.
 overcast:s=>({key:[.30*s,.95,.55],size:1.05,keyCol:[1.18,1.22,1.28],fill:.62,fillCol:SKY}),
 // Open sun, high at one side, the sky filling the shadows with blue.
 sun:s=>({key:[.62*s,.92,.62],size:.07,keyCol:SUN.map(v=>v*1.25),fill:.30,fillCol:SKY}),
 // Low evening sun from the side.
 evening:s=>({key:[.95*s,.26,.55],size:.10,keyCol:[2.0,1.36,.78],fill:.30,fillCol:[.74,.84,1.10],cast:[1.07,.98,.84]}),
 // One candle or oil lamp, near and below the eyes, the rest of the room dark.
 candle:s=>({key:[.46*s,-.10,.92],size:.16,keyCol:WARM.map(v=>v*1.2),fill:.085,fillCol:[.9,.66,.46],room:.30,cast:[1.10,.93,.70]}),
 // Firelight from low at one side.
 fire:s=>({key:[.80*s,-.34,.70],size:.34,keyCol:[2.0,1.12,.52],fill:.11,fillCol:[.62,.56,.66],room:.30,cast:[1.13,.88,.62]}),
 // A lamp over the sitter at one side: the dark rooms of the seventeenth century.
 lamp:s=>({key:[.78*s,.86,.62],size:.17,keyCol:[1.95,1.62,1.14],fill:.12,fillCol:[.86,.74,.62],room:.42,cast:[1.05,.97,.82]}),
 // The glass roof of a photographer's studio, 1845-1910: broad, high, from one side, with a white screen opposite.
 skylight:s=>({key:[.70*s,.95,.70],size:.62,keyCol:[1.42,1.44,1.46],fill:.40,fillCol:[1,1,1],lamps:[{dir:[-.9*s,.1,.55],size:.5,col:[1,1,1],amount:.14,samples:10}]}),
 // Studio lamps of 1925-1955: a hard small light high in front, a second behind the hair.
 spotlight:s=>({key:[.16*s,.84,.92],size:.10,keyCol:[1.85,1.80,1.70],fill:.20,fillCol:[.95,.97,1.02],lamps:[{dir:[-.55*s,.75,-.62],size:.16,col:[1.5,1.5,1.5],amount:.9,samples:12}],room:.72}),
 // Half of the face in the light, half given to the dark.
 split:s=>({key:[1.0*s,.20,.24],size:.22,keyCol:[1.75,1.62,1.42],fill:.10,fillCol:[.86,.90,1],room:.55}),
 // From behind: a bright room or sky, the sitter in its shade, light only along the edge. The face stays, quietly.
 backlit:s=>({...WINDOW(s),fill:.55,veil:{deep:.62,from:2.6,to:.6,face:.80,hair:.86,head:.86,cloth:.80,rim:1}}),
 // The face is there but not given away: half-way to the shroud.
 dusk:s=>({...WINDOW(s),veil:{deep:.72,from:.80,to:-.05,face:.92,hair:.90,head:.86,cloth:.80,rim:.9}}),
 // In shadow: the head stands in the dark of the room, the clothes reach into the light, and a lamp behind draws the edge of hair and shoulder. No likeness is left (hide).
 shroud:s=>({...WINDOW(s),veil:{deep:1,from:1.00,to:.06,face:.98,hair:.93,head:.88,cloth:.86,rim:.92},hide:1}),
 // Only the outline: the whole figure against the light.
 silhouette:s=>({...WINDOW(s),veil:{deep:1,from:9,to:8,face:1,hair:1,head:1,cloth:1,rim:.18,plain:true},hide:1})}
SI.lights=PRESETS
/* Knobs that work with every light: warm -1..1 (blue to amber), fill 0..1 or `soft` 0..1 (how wide the light is), veil and hide as above. */
SI.lightOf=(spec)=>{const l=spec.light||{},s=l.side??-1,p=(PRESETS[l.id]||PRESETS.window)(s),{id,side,deep,warm,soft,...own}=l,o={...p,...own};if(soft!=null)o.size=mix(.06,1.0,clamp(soft));if(warm)o.keyCol=o.keyCol.map((v,i)=>v*(1+warm*[.22,.02,-.30][i]));if(o.veil)o.veil={...p.veil,...o.veil,...(deep!=null?{deep}:{})};return o}
/* What a light that hides the face never gets to know: the sitter is built without eyes, brows, lips or marks of their own, so nothing of them can show, not even in the fall of a shadow. */
SI.faceless=spec=>SI.lightOf(spec).hide?{...spec,...(spec.body_art?{body_art:undefined}:{}),makeup:undefined,lips:undefined,teeth:undefined,...(spec.body?.shapes?.['x-mouth-open']?{body:{...spec.body,shapes:{...spec.body.shapes,'x-mouth-open':0}}}:{}),eyes:{},brows:{density:.55,thick:.62},lipTone:0,gaze:[0,0],skin:{col:spec.skin?.col,...(spec.bare==='chest'&&spec.skin?.chestHair!=null?{chestHair:spec.skin.chestHair}:{})}}:spec
const HEAD='uniform sampler2D tLit,tLight,tAlb,tNor,tRest,tUv,b0,b1,b2,b3;\n',AT=n=>`layout(location=${n})out vec4 o${n};`
const FACE='bool face(ivec2 q){float m=texelFetch(tLit,q,0).a,k=texelFetch(tAlb,q,0).a;return m>0.&&(abs(k-1.)<.5||abs(k-2.)<.5||abs(k-11.)<.5&&abs(texelFetch(tNor,q,0).a-2.)<.5);}\n'
// Brows and lashes go first: the skin closes over them (the mean of the nearest skin in eight directions, as in SI.support.fillIn).
const CLOSE=HEAD+[0,1,2,3,4,5].map(AT).join('')+`uniform float brow;ivec2 size;
bool off(ivec2 q){if(float(q.y)+float(q.x)/float(size.x)>=brow||abs(texelFetch(tAlb,q,0).a-3.)>.5||texelFetch(tLit,q,0).a<=0.)return false;float p=texelFetch(tNor,q,0).a;return p<.5||p>3.5&&p<5.5;}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);size=textureSize(tLit,0);o0=texelFetch(tLit,q,0);o1=texelFetch(tLight,q,0);o2=texelFetch(tAlb,q,0);o3=texelFetch(tNor,q,0);o4=texelFetch(tRest,q,0);o5=texelFetch(tUv,q,0);if(!off(q))return;
 ivec2 S[8],D[8]=ivec2[8](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1),ivec2(1,1),ivec2(-1,1),ivec2(1,-1),ivec2(-1,-1));float W[8];int near=-1;float nd=99.;
 for(int j=0;j<8;j++){W[j]=0.;for(int i=1;i<=40;i++){ivec2 t=q+D[j]*i;if(t.x<0||t.y<0||t.x>=size.x||t.y>=size.y)break;if(off(t)||texelFetch(tLit,t,0).a<.5||abs(texelFetch(tAlb,t,0).a-1.)>.5)continue;float d=float(i)*(j>3?1.42:1.);S[j]=t;W[j]=1./(d*d);if(d<nd){nd=d;near=j;}break;}}
 if(near<0)return;ivec2 z=S[near];float dz=texelFetch(tRest,z,0).a,s=0.;vec3 l=vec3(0),a=vec3(0),n=vec3(0);vec4 r=vec4(0),g=vec4(0);
 for(int j=0;j<8;j++){if(W[j]<=0.)continue;ivec2 t=S[j];vec4 R=texelFetch(tRest,t,0);if(abs(R.a-dz)>.12)continue;float k=W[j];s+=k;l+=texelFetch(tLit,t,0).rgb*k;a+=texelFetch(tAlb,t,0).rgb*k;n+=texelFetch(tNor,t,0).xyz*k;r+=R*k;g+=texelFetch(tLight,t,0)*k;}
 o0.rgb=l/s;o1=g/s;o2=vec4(a/s,texelFetch(tAlb,z,0).a);o3=vec4(n/s,texelFetch(tNor,z,0).a);o4=r/s;o5.zw=texelFetch(tUv,z,0).zw;}`
/* Then everything measured on the skin is averaged over about half of the face, within the skin only. Nothing of sockets, nose or mouth may be left as a smudge: a blurred face looks like a
   face that somebody has censored. What stays is the roundness of a head. So broad an average loses nothing at half size. */
const FEW=HEAD+[0,1,2,3].map(AT).join('')+FACE+`void main(){ivec2 b=ivec2(gl_FragCoord.xy)*2,size=textureSize(tLit,0);o0=o1=o2=o3=vec4(0);for(int i=0;i<4;i++){ivec2 q=b+ivec2(i&1,i>>1);if(q.x>=size.x||q.y>=size.y||!face(q))continue;vec4 l=texelFetch(tLit,q,0),g=texelFetch(tLight,q,0);float m=l.a*.25;o0+=vec4(l.rgb,1.)*m;o1+=vec4(texelFetch(tAlb,q,0).rgb,g.r)*m;o2+=vec4(texelFetch(tNor,q,0).xyz,g.g)*m;o3+=vec4(texelFetch(tRest,q,0).a)*m;}}`
// One running mean of 2r+1 places along one direction, two places with every look.
const MEAN=n=>'uniform sampler2D '+[0,1,2,3].slice(0,n).map(i=>'t'+i).join()+';uniform int r;uniform vec2 way;\n'+[0,1,2,3].slice(0,n).map(AT).join('')+`void main(){vec2 s=1./vec2(textureSize(t0,0)),c=gl_FragCoord.xy*s;float w=1./float(2*r+1);${[0,1,2,3].slice(0,n).map(i=>`o${i}=textureLod(t${i},c,0.);`).join('')}for(int i=1;i<r;i+=2){vec2 d=way*s*(float(i)+.5);${[0,1,2,3].slice(0,n).map(i=>`o${i}+=2.*(textureLod(t${i},c+d,0.)+textureLod(t${i},c-d,0.));`).join('')}}if((r&1)==1){vec2 d=way*s*float(r);${[0,1,2,3].slice(0,n).map(i=>`o${i}+=textureLod(t${i},c+d,0.)+textureLod(t${i},c-d,0.);`).join('')}}${[0,1,2,3].slice(0,n).map(i=>`o${i}*=w;`).join('')}}`
/* low: on a bare chest the plane ends at the root of the neck (height on the standard body), and the chest keeps its form. hands: these keep theirs too (their places on the standard body: hand.js); for a manner that says `handsSeen` in its spec. */
const PLANE=HEAD+[0,1,2,3,4].map(AT).join('')+FACE+`uniform float all,low;uniform bool hands;
vec4 wide(sampler2D t,ivec2 a,ivec2 d,vec2 u){return mix(mix(texelFetch(t,a,0),texelFetch(t,ivec2(d.x,a.y),0),u.x),mix(texelFetch(t,ivec2(a.x,d.y),0),texelFetch(t,d,0),u.x),u.y);}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);o0=texelFetch(tLit,q,0);o1=texelFetch(tLight,q,0);o2=texelFetch(tAlb,q,0);o3=texelFetch(tNor,q,0);o4=texelFetch(tRest,q,0);if(!face(q)||hands&&abs(o2.a-1.)<.5&&o4.y<2.&&o4.y>-.8&&abs(o4.x)<.8&&o4.z<.4)return;float k=all;if(abs(o2.a-1.)<.5)k*=smoothstep(low-.25,low+.25,o4.y);if(k<=0.)return;
 ivec2 top=textureSize(b0,0)-1;vec2 p=max((vec2(q)-.5)*.5,0.);ivec2 a=min(ivec2(p),top),d=min(a+1,top);vec2 u=p-vec2(a);vec4 A=wide(b0,a,d,u),B=wide(b1,a,d,u),C=wide(b2,a,d,u);float w=1./max(1e-4,A.a);
 o0.rgb=mix(o0.rgb,A.rgb*w,k);o1.rg=mix(o1.rg,vec2(B.a,C.a)*w,k);o2.rgb=mix(o2.rgb,B.rgb*w,k);vec3 n=mix(o3.xyz,C.xyz*w,k);float l=length(n);o3.xyz=l>0.?n/l:n;o4.a=mix(o4.a,wide(b3,a,d,u).r*w,k);if(abs(o2.a-1.)>.5){o2.a=1.;o3.a=1.;}}`
const mean=(S,list,r,into=()=>'rgba16f')=>{const{w,h}=list[0];for(let i=0;i<6;i++){const to=list.map((t,n)=>S.take(w,h,into(n),{linear:true}));S.gpu.pass(MEAN(list.length),{to,in:Object.fromEntries(list.map((t,n)=>['t'+n,t])),set:{r,way:i&1?[0,1]:[1,0]}});S.give(list);list=to}return list}
const SHEETS=B=>({tLit:B.tex.lit,tLight:B.tex.light,tAlb:B.tex.alb,tNor:B.tex.nor,tRest:B.tex.rest,tUv:B.tex.uv}),like=(S,t)=>S.take(t.w,t.h,t.fmt)
SI.hide=(B,k=1)=>{const S=SI.scene.shelf(),{gpu}=S,{ctx,w,h}=B,fig=ctx.fig,u=B.unit,brow=Math.max(...fig.eyes.map(e=>B.project(e.c)[1]))+.10*u
 {const to={};for(const g of['lit','light','alb','nor','rest','uv'])to[g]=like(S,B.tex[g]);gpu.pass(CLOSE,{to:Object.values(to),in:SHEETS(B),set:{brow}});B.swap(to)}
 const r=Math.max(2,Math.round(.27*u)),W=w+1>>1,H=h+1>>1;let few=[0,1,2,3].map(()=>S.take(W,H,'rgba16f',{linear:true}));gpu.pass(FEW,{to:few,in:SHEETS(B)});few=mean(S,few,Math.max(1,Math.round(r/2)))
 const to={};for(const g of['lit','light','alb','nor','rest'])to[g]=like(S,B.tex[g]);gpu.pass(PLANE,{to:Object.values(to),in:{...SHEETS(B),b0:few[0],b1:few[1],b2:few[2],b3:few[3]},set:{all:k,low:SI.bareChest(ctx.spec)?5.55:-9,hands:ctx.spec.handsSeen?1:0}});S.give(few);B.swap(to);ctx.hidden=k;return B}
// The shadow: how deep each place lies in it, the thin line of light round the outline (out: the figure against the room, softened), and the breath of modelling that is left inside.
const VEIL=HEAD+AT(0)+AT(1)+`uniform sampler2D out_,nz;uniform vec2 chin,crown;uniform float F,s,to,from,face,hair,head,cloth,deep,rim,plain,chest;uniform vec3 a,b;
float sm(float a,float b,float v){float t=clamp((v-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float noise(vec2 p){vec2 f=floor(p),u=p-f;u=u*u*(3.-2.*u);ivec2 i=ivec2(f)&63,j=(i+1)&63;return mix(mix(texelFetch(nz,i,0).r,texelFetch(nz,ivec2(j.x,i.y),0).r,u.x),mix(texelFetch(nz,ivec2(i.x,j.y),0).r,texelFetch(nz,j,0).r,u.x),u.y);}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);o0=vec4(0);o1=vec4(.5,0,0,1);if(texelFetch(tLit,q,0).a<=0.)return;int k=int(texelFetch(tAlb,q,0).a+.5);vec3 n=texelFetch(tNor,q,0).xyz;float X=(float(q.x)-(chin.x+crown.x)*.5)/F,Y=(float(q.y)-chin.y)/F;bool skin=k==1||k==2,hr=k==3;float up=sm(.02,-.10,Y),of=skin?face:hr?hair:mix(cloth,head,up);
 // The edge of the shadow slants down away from the window and is a little uneven, as the edge of any real one.
 float e=Y+.20*X*s+(noise(vec2(X,Y)*1.6+30.)-.5)*.16,low=skin?.34-.10*chest:0.,fall=1.-sm(to+low,from+low+(skin?chest:0.),e),ra=sm(.12,.60,dot(n,a)),rb=sm(.16,.66,dot(n,b))*.55,at=sm(.97,.62,texelFetch(out_,q,0).r),r=max(ra,rb)*rim*at;
 o0=vec4(clamp(fall*of*deep*(1.-r*(skin?.55:.8)),0.,1.));o1.g=fall*deep*r*(skin?.8:1.);
 // The head stays round in the dark: a breath lighter towards the window, and where the lit clothes throw light up under the jaw.
 if(plain<.5&&(k==1||hr))o1.r=clamp(.42+.26*sm(-.2,.9,n.x*s)+.20*sm(-.60,.10,Y)*sm(.30,-.40,n.y),0.,1.);}`
/* The shade says nothing about the skin in it either: as deep as a place lies in the dark, so far its own colour gives way to one that everybody shares. */
const LAID=HEAD+AT(0)+AT(1)+AT(2)+`uniform sampler2D soft,form;uniform vec3 own,all;uniform bool share;void main(){ivec2 q=ivec2(gl_FragCoord.xy);o0=texelFetch(tLit,q,0);o1=texelFetch(tAlb,q,0);float v=clamp(texelFetch(soft,q,0).r,0.,1.);o2=vec4(v,texelFetch(form,q,0).rg,1);
 if(share&&o0.a>0.&&abs(o1.a-1.)<.5){float t=clamp(v/.6,0.,1.);t=t*t*(3.-2.*t);/* towards the shared colour itself and not so many times lighter: a little lace over dark skin would become a white patch */const vec3 Y=vec3(.21,.72,.07);vec3 a=max(o1.rgb,.004),m=mix(vec3(1),all*clamp(dot(a,Y)/dot(own,Y),.80,1.12)/a,t);o0.rgb*=m;o1.rgb*=m;}}`
const chance=new Map()
SI.veil=(B,spec,light)=>{const S=SI.scene.shelf(),{gpu}=S,{w,h,ctx}=B,v={from:1,to:.06,face:.98,hair:.93,head:.88,cloth:.86,rim:.92,deep:1,...light.veil},s=spec.light?.side??-1,chin=B.project(ctx.fig.chin),crown=B.project(ctx.fig.crown),F=Math.hypot(chin[0]-crown[0],chin[1]-crown[1])*.765,seed=(spec.seed^0x5AD0)>>>0
 let nz=chance.get(seed);if(!nz){const r=SI.random(seed),t=new Float32Array(4096);for(let i=0;i<4096;i++)t[i]=r();nz=gpu.tex(64,64,'r32f',t);if(chance.size>30)for(const[k,t]of chance){gpu.free(t);chance.delete(k);break}chance.set(seed,nz)}
 // The lamps behind only touch the outline of the sitter against the room, never an edge inside it, such as the line where the hair begins.
 let out=S.take(w,h,'r16f',{linear:true});gpu.pass('uniform sampler2D t;out vec4 o;void main(){o=vec4(texelFetch(t,ivec2(gl_FragCoord.xy),0).a);}',{to:out,in:{t:B.tex.lit}});[out]=mean(S,[out],Math.max(2,Math.round(.06*B.unit)),()=>'r16f')
 // Two lamps behind: one on the window's side, a weaker one opposite.
 const{fill,side,...num}=v;let o=S.take(w,h,'r16f',{linear:true});const form=S.take(w,h,'rg16f');gpu.pass(VEIL,{to:[o,form],in:{...SHEETS(B),out_:out,nz},set:{...num,plain:+!!v.plain,chest:SI.bareChest(ctx.spec)&&v.from<4?.75:0/* over so much skin the shadow dies away slowly */,chin,crown,F,s,a:SI.unit([.80*s,.38,-.42]),b:SI.unit([-.86*s,.30,-.42])}});S.give(out);[o]=mean(S,[o],1,()=>'r16f')
 const to={lit:like(S,B.tex.lit),alb:like(S,B.tex.alb),veil:S.take(w,h,'rgba16f')},own=SI.linear(spec.skin?.col||'#d8a98e'),all=SI.linear('#a87a5e');gpu.pass(LAID,{to:Object.values(to),in:{...SHEETS(B),soft:o,form},set:{own:own.map(v=>Math.max(.004,v)),all,share:!!ctx.hidden}});S.give(o,form);B.swap(to);return B}
}
