/* Making elements. h('button.big', {onclick, aria:{label:'..'}}, 'text', child) */
const h=(tag,props,...kids)=>{if(props!==undefined&&(props===null||typeof props!=='object'||props.nodeType||Array.isArray(props))){kids.unshift(props);props=null}
 const[name,...cls]=tag.split('.'),el=document.createElement(name||'div');if(cls.length)el.className=cls.join(' ');if(name==='button')el.type='button'
 for(const k in props||{}){const v=props[k];if(v==null||v===false&&k!=='value')continue;if(k==='aria')for(const a in v){if(v[a]!=null)el.setAttribute('aria-'+a,v[a])}else if(k==='data')Object.assign(el.dataset,v);else if(k==='style'&&typeof v==='object')for(const s in v)s.startsWith('--')?el.style.setProperty(s,v[s]):el.style[s]=v[s];else if(k==='class')el.className+=(el.className?' ':'')+v;else if(k.startsWith('on'))el.addEventListener(k.slice(2),v);else if(k in el&&!['list','role','width','height','form'].includes(k))el[k]=v;else el.setAttribute(k,v===true?'':v)}
 add(el,kids);return el}
const add=(el,kids)=>{for(const k of kids.flat(9)){if(k==null||k===false)continue;el.append(k.nodeType?k:document.createTextNode(k))}return el}
const fill=(el,...kids)=>{el.replaceChildren();return add(el,kids)}
const NS='http://www.w3.org/2000/svg',{PATHS}=require('./icons.js')
const icon=(name,size=24)=>{const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width',size);s.setAttribute('height',size);s.setAttribute('aria-hidden','true');s.classList.add('icon');for(const p of[].concat(PATHS[name]||PATHS.dot)){const e=document.createElementNS(NS,'path');e.setAttribute('d',p.d||p);if(p.fill)e.classList.add('solid');s.append(e)}return s}
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
/* A plain helper for one call per animation frame, always with the newest arguments. */
const perFrame=fn=>{let args,id=0;return(...a)=>{args=a;id||=requestAnimationFrame(()=>{id=0;fn(...args)})}}
const later=(fn,ms)=>{let t;const f=(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)};f.stop=()=>clearTimeout(t);return f}
module.exports={h,add,fill,icon,still,perFrame,later}
