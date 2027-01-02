/* Pictures whose light hides the face: what still shows of a sitter, and when two sets of drawing instructions would give the same picture to the eye.

     const plan = limner.shaded(spec)          the spec without what the shadow hides (unchanged when its light hides nothing)
     limner.alike(planOfThePicture, plan)      true: keep the picture you have

   For whoever keeps drawings of many people whose numbers shift a little when something is learnt about a relative: draw `shaded(spec)`, keep it beside the picture, and draw again only when it is no longer alike.
   Always compare with what the picture was drawn from, not with the last instructions, or many small steps add up unseen. test/shade.test.cjs measures that alike sitters look alike. */
const HIDES=new Set(['shroud','silhouette'])
const hides=exports.hidesFace=spec=>!!(spec.light?.hide??HIDES.has(spec.light?.id))
// Shapes nobody can see in the shadow: eyes, lids, brows, mouth, lines, the look on the face, small differences between its sides. Head, jaw, cheeks, nose, ears and neck still make the outline.
const UNSEEN=/^(eye|mouth|x-(?!neck)|asym-(brown|eye|mouth|nose|cheek)|nose-(nostril|septum|flaring|point-width|philtrum)|chin-cleft|cheek-inner|head-age)/
exports.shaded=spec=>{if(!hides(spec))return spec
 const{eyes,brows,lips,lipTone,teeth,makeup,gaze,body_art,...s}=spec;s.skin={col:spec.skin?.col,...(spec.bare==='chest'&&spec.skin?.chestHair!=null?{chestHair:spec.skin.chestHair}:{}),...(spec.skin?.bodyHair!=null?{bodyHair:spec.skin.bodyHair}:{})}
 if(s.body?.shapes)s.body={...s.body,shapes:Object.fromEntries(Object.entries(s.body.shapes).filter(([k])=>!UNSEEN.test(k)))};return s}
/* How far a number may lie from the old one: shapes run from 0 to 1 and a tenth is hard to see even in full light; colours are in steps of 255. Measures in millimetres may be one off, angles two degrees. */
const FAR={shapes:.10,weight:.05,muscle:.08,colour:14,part:.06,mm:1,deg:2},COLOUR=/^#[0-9a-f]{6}$/i,OF=/^(hair|hairline|beard|stache|brows|skin|body|cheeks|nose|ears|jaw|neck|outline)$/
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const near=(a,b,at,own)=>{if(a===b)return true
 if(COLOUR.test(a)&&COLOUR.test(b)){const x=rgb(a),y=rgb(b);return own&&x.every((v,i)=>Math.abs(v-y[i])<=FAR.colour)}
 if(at==='shapes'){a??={};b??={};return[...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>Math.abs((a[k]||0)-(b[k]||0))<=FAR.shapes)}
 if(typeof a==='number'&&typeof b==='number')return own&&Math.abs(a-b)<=(FAR[at]??FAR[/_(mm|deg)$/.exec(at)?.[1]]??FAR.part)
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false
 return[...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>near(a[k],b[k],Array.isArray(a)?at:k,own||OF.test(k)))}
/* Clothes, medium, pose, light, age, year and seed must be the same to the letter; only the person's own numbers and colours may lie a little apart. */
exports.alike=(a,b)=>near(a,b,'',false)
