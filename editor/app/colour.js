/* Colour as the eye sees it (OKLab), for the three sliders of the picker: hue 0..360, lightness 0..1, strength 0..1 of what a screen can show at that hue and lightness.
   So every place on every slider is a real colour, and its gradient shows exactly what would come out. */
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v
const lin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4,enc=v=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055
const rgbOf=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),hexOf=c=>'#'+c.map(v=>Math.round(255*clamp(v)).toString(16).padStart(2,'0')).join('')
const toLab=hex=>{const[r,g,b]=rgbOf(hex).map(lin),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
const toLinear=(L,a,b)=>{const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]}
const inside=c=>c.every(v=>v>-.0004&&v<1.0004),polar=(L,C,h)=>{const r=h*Math.PI/180;return toLinear(L,C*Math.cos(r),C*Math.sin(r))}
/* The strongest colour a screen can show at this lightness and hue. */
const most=(L,h)=>{if(L<=.001||L>=.999)return 0;let a=0,b=.4;for(let i=0;i<18;i++){const m=(a+b)/2;if(inside(polar(L,m,h)))a=m;else b=m}return a}
const make=({h,l,s})=>hexOf(polar(l,most(l,h)*s,h).map(v=>enc(clamp(v))))
/* From a hex colour. A grey has no hue: it keeps the one it is given. */
const read=(hex,hue=60)=>{const[L,a,b]=toLab(hex),C=Math.hypot(a,b),h=C<.004?hue:(Math.atan2(b,a)*180/Math.PI+360)%360,m=most(L,h);return{h,l:clamp(L),s:C<.004||m<.001?0:clamp(C/m)}}
const gradient=(key,c,n=14)=>{const stops=[];for(let i=0;i<=n;i++){const t=i/n;stops.push(make({...c,[key]:key==='h'?t*360:key==='l'?.06+t*.92:t}))}return`linear-gradient(to right,${stops.join(',')})`}
const tidy=s=>{const m=/^\s*#?([0-9a-f]{3}|[0-9a-f]{6})\s*$/i.exec(s||'');if(!m)return null;const x=m[1].toLowerCase();return'#'+(x.length===3?[...x].map(c=>c+c).join(''):x)}
const far=(a,b)=>{const p=toLab(a),q=toLab(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])}
/* The words of the wardrobe, which knows old dyes; a dye of today may be stronger than any of them. */
const words=require('../../lib/wardrobe-words.cjs').colour,name=h=>{const w=words(h);if(w!=='dusty red'&&w!=='red-violet')return w;const[,a,b]=toLab(h),c=Math.hypot(a,b);return c>.19&&w==='red-violet'?'magenta':c>.14?'deep pink':w}
module.exports={make,read,gradient,tidy,far,toLab,most,name,LOW:.06,HIGH:.98}
