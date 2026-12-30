/* AN EAR IS SEEN. On a head of close cropped hair the ear lies in the shade of the hair and of the head itself, and on dark skin that shade is as deep as the hair: whoever paints with a broad brush, or draws with one chalk, lost the
   ear altogether, and the rings and discs in it hung in the air. A painter turns a lock aside and gives the ear the light the cheek beside it has; then its rim catches the light and its hollows stay dark. So does this, once, in the
   studio's own picture, before anybody paints: nothing moves, only the light on it. Dark skin only; a fair ear shows by itself.
     SI.ears(B)        changes B.tex.lit and B.tex.light, once for a sitter; B.eared is then how dark the skin is, 0 (a fair one, nothing done) .. 1
     SI.ears.glsl      float earOn(vec3 rest): 0..1, how much of a point of the standard body is the ear; for the painters (small brushes there) and draughtsmen */
{
const {clamp,smooth,linear}=SI
const EAR=`float earOn(vec3 R){vec2 a=vec2(abs(R.x),R.z);if(a.x<.64||a.x>1.4||R.y<6.74||R.y>7.50||a.y<.16||a.y>.74)return 0.;return smoothstep(.655,.735,a.x)*smoothstep(6.76,6.88,R.y)*smoothstep(7.48,7.38,R.y)*smoothstep(.20,.30,a.y)*smoothstep(.70,.58,a.y);}
`
/* mean: how near the ear lies round a place, and how light it is; the cheek before it says how light it may be. */
const LIFT=EAR+`uniform float unit,K,face;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
bool skin(ivec2 q){return texelFetch(lit,q,0).w>.2&&int(texelFetch(alb,q,0).w+.5)==1;}
void main(){ivec2 q=ivec2(gl_FragCoord.xy),S=textureSize(lit,0)-1;o0=texelFetch(lit,q,0);o1=texelFetch(light,q,0);if(!skin(q))return;vec4 R=texelFetch(rest,q,0);float w=earOn(R.xyz);if(w<=.002)return;
 float n=1e-4,d=0.,e=0.,d2=0.,n2=1e-4;for(int i=0;i<28;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/28.)*.15*unit;ivec2 z=clamp(q+ivec2(vec2(cos(a),sin(a))*r),ivec2(0),S);if(!skin(z))continue;vec4 Z=texelFetch(rest,z,0);float k=earOn(Z.xyz);if(k<=0.)continue;n+=k;d+=k*Z.w;e+=k*lum(texelFetch(light,z,0).rgb);if(i<9){n2+=k;d2+=k*Z.w;}}
 d/=n;e/=n;d2/=n2;
 // the cheek: beside it, towards the face
 float dir=sign(face-float(q.x)),c=0.,m=0.;for(int i=0;i<18;i++){ivec2 z=clamp(q+ivec2(dir*unit*(.16+.022*float(i)),unit*.05*float(i%3)),ivec2(0),S);if(!skin(z))continue;vec3 r=texelFetch(rest,z,0).xyz;if(r.z<.66||r.z>1.15)continue;c+=lum(texelFetch(light,z,0).rgb);m+=1.;}
 if(m<1.)return;c/=m;float up=mix(1.,clamp(c*.86/max(e,1e-4),1.,2.4),smoothstep(.64,.54,R.z)),h=clamp((d-R.w)/.055,-1.,1.)*.75+clamp((d2-R.w)/.022,-1.,1.)*.45,f=mix(1.,up,.9)*(h>0.?1.-.52*min(1.,h):1.-.36*max(-1.,h)*smoothstep(.60,.48,R.z)/* the rim; the cheek just before the ear stays as it is */);f=mix(1.,f,w*K);o0.rgb*=f;o1.rgb*=f;}`
SI.ears=B=>{const c=B.ctx,spec=c?.spec;if(!B.tex||B.eared!=null||c.hidden||!spec||!SI.px)return B;B.eared=0;const l=linear(spec.skin?.col||'#d8a98e'),K=smooth(.30,.13,l[0]*.21+l[1]*.72+l[2]*.07);if(K<=.02)return B;B.eared=K
 const X=SI.px,GPU=SI.gpu,f=c.face?.at?.(0,6.95),x=f?B.project(f.at)[0]:B.w/2;X.work(()=>{const{w,h}=B,m=X.measures(B),o={lit:X.tmp(w,h),light:X.tmp(w,h)},t=B.tex;GPU.pass(X.glsl.base+X.glsl.colour+'uniform sampler2D lit,light,alb,rest;'+LIFT,{to:[o.lit,o.light],in:{lit:m.lit,light:m.light,alb:m.alb,rest:m.rest},set:{unit:B.unit,K,face:x}});
  GPU.pass('uniform sampler2D a,b;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;void main(){ivec2 q=ivec2(gl_FragCoord.xy);o0=texelFetch(a,q,0);o1=texelFetch(b,q,0);}',{to:[t.lit,t.light],in:{a:o.lit,b:o.light}});for(const g of['lit','light'])t[g].whole=false;/* where nobody is there is nothing as before: scene.js reads only where somebody is */B.drop('lit','mask','light','key')});return B}
SI.ears.glsl=EAR
SI.ears.on=(x,y,z)=>{x=Math.abs(x);return smooth(.655,.735,x)*smooth(6.76,6.88,y)*(1-smooth(7.38,7.48,y))*smooth(.20,.30,z)*(1-smooth(.58,.70,z))}
}
