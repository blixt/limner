/* WHO MAY STAND IN THE PATTERN BOOKS OF THE COURTS: SI.courtBook(spec) -> 'persian' | 'indian' | null.   (plain JavaScript, in node too)
   media-court-persian-*.js and media-courts-indian-*.js draw whole small figures, stance by stance, as their schools learnt them by heart. They know a man in a robe tied with a sash, a turban on his head, an open coat over it, and no more.
   So they are opened only when a stance is asked for (medium.pose, or medium.figure standing | seated), and only to somebody they can show without leaving out, changing or adding anything one would see. Everybody else, and everybody of whom no stance was asked, is painted as he sits there (media-courts-sitter-*.js).
   Whatever is not named here is not in the books: a new garment, a pair of glasses, a scar, paint, a thing in his hand keep them shut by themselves. */
{
const PERSIAN=/^(safavid|timurid|ottoman|qajar)$/,INDIAN=/^(mughal|rajput|pahari|deccan)$/
const POSES={persian:/^(stand|standing|cypress|knee|cross|kneel|lean|read|back|sit|seated)$/,indian:/^(stand|standing|cypress|terrace|attend|knee|kneel|cross|read|lean|seated)$/}
const none=v=>v==null||v===false||v==='none'||v===0,only=(w,keys)=>Object.keys(w).every(k=>keys.has(k)||none(w[k])),K=s=>new Set(s.split(' '))
/* cloths whose pattern the books have a hand for; any other pattern (ikat, beasts, letters, tartan) they would lose */
const CLOTH=/^(silk|satin|linen|cotton|wool|velvet|muslin|broadcloth|homespun|khadi|gauze)(-(plain|fine|gauze))?$|^(lampas|gold-brocade|silk-stripe|silk-stripe-east|cotton-stripe)$/,cloth=c=>!c||CLOTH.test(c.name||'silk')&&(!c.style||/lampas|brocade/.test(c.name))
const FUR=/fur|karakul/,MAKE='id cloth trim fit weight',robe=K(MAKE+' collar edge close fastening n sleeve belt sash_cm sash_cloth skirt'),coat=K(MAKE+' gap_cm edge_cm sleeve closure'),sash=K(MAKE+' sash_cm ends_cm end_cm at up'),turban=K(MAKE+' form height_cm width_cm wraps brow_gap_cm cap cap_h_cm jewel plume_cm band_cm length_cm tail tail_cm')
const PIECE={
 chest_shirt:w=>w.placket==='slit'&&cloth(w.cloth)&&only(w,K(MAKE+' placket')),
 chest_robe_side:w=>w.sleeve==='long'&&/^sash$/.test(w.belt||'')&&/^(ties|hidden|knots)$/.test(w.fastening||'hidden')&&cloth(w.cloth)&&only(w,robe),
 outer_robe_open:w=>/^(long|hanging|short)$/.test(w.sleeve||'')&&cloth(w.cloth)&&!FUR.test(w.cloth?.name||'')&&only(w,coat),
 extra_waist_sash:w=>cloth(w.cloth)&&only(w,sash),
 head_turban:(w,book)=>/^(plain|none|flat)$/.test(w.cap||'none')&&/^(none|plume)$/.test(w.jewel||'none')&&cloth(w.cloth)&&(book==='indian'||/^(round|loose|tight|bulbous|ball|barrel|safavid)$/.test(w.form||'round'))&&only(w,turban)}
/* what the Indian page can also put on him: pearls round the neck, the heron's plume and the jewel of the turban */
const INDIAN_ONLY={neck_strings:()=>true,neck_bead_collar:w=>w.kind==='strings'&&w.metal?.name==='pearl',extra_plumes:()=>true,extra_head_jewel:w=>/sarpech|aigrette|tassel|rope/.test(w.kind||'')}
const BEARD=/^(full|spade|patriarch|goatee|b_thin_long|moustache)$/
SI.courtBook=spec=>{const m=spec?.medium||{},W=spec?.wear||[];if(m.id!=='court_miniature')return null
 const y=spec.year||1600,st=m.style||(y<1500?'timurid':y<1785?'safavid':'qajar'),book=PERSIAN.test(st)?'persian':INDIAN.test(st)?'indian':null;if(!book)return null
 const pose=m.pose||(/^(standing|seated)$/.test(m.figure||'')?m.figure:null);if(!pose||!POSES[book].test(pose))return null
 const has=id=>W.some(w=>w.id===id),s=spec.skin||{},hair=spec.hair?.style||''
 if(!(spec.age>=18)||spec.female>.5||spec.bare&&spec.bare!=='no')return null
 if(spec.makeup&&Object.keys(spec.makeup).length||spec.body_art?.length||s.marks?.length||spec.marks?.length||spec.with?.length||s.vitiligo||s.stubble>.6)return null
 if(spec.hands&&spec.hands!=='none'&&!/^(clasped|across|none)$/.test(spec.hands.as||spec.hands))return null
 if(spec.beard&&!BEARD.test(spec.beard.style||'')||/dread|locs|braid|plait|cornrow|afro/.test(hair)||book==='indian'&&/long|bun|page/.test(hair))return null
 if(!has('head_turban')||!has('chest_robe_side')||new Set(W.map(w=>w.id)).size<W.length)return null
 if(book==='indian'&&(has('outer_robe_open')||has('chest_shirt')))return null/* it draws one robe and nothing over or under it */
 return W.every(w=>(PIECE[w.id]||book==='indian'&&INDIAN_ONLY[w.id]||(()=>false))(w,book))?book:null}
}
