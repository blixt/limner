/* WHO MAY STEP INTO A SCENE OF THE PAINTED BOOK.   (owner: media-page; nothing needed, any load order, runs in node too)
   The people of media-atelier-page.js are small dolls: one long gown with a belt and a hem, a mantle, the headgear of the years 1000 to 1500, crown, mitre and what belongs to them. That is true of few.
     SI.pageScene(spec) -> '' when the scene shows him as he is, else what it would leave out, in words. Then he is painted from the studio, as large as life, on the same leaf (media-page.js).
   Colours of skin, hair and cloth are his own in both. A scene is drawn only for whoever asks for one (medium.pose, or medium.figure seated, kneeling, standing). */
{
const POSE=/^(stand|two|room|garden|desk|kneel|throne)$/,FIGURE=/^(seated|kneeling|standing)$/
/* one colour; a border at the hem and the neck is drawn, what is woven or printed all over is not */
const one=w=>!w.cloth||!(w.cloth.pattern||w.cloth.rows||w.cloth.style||w.cloth.col2||w.cloth.sheer>0||/lace|gauze|figured|brocade|velvet_cut|banded|striped|plaid|gold-cloth/.test(w.cloth.name||''))
const long=w=>one(w)&&!(w.buttons>1)&&!w.bow&&!w.linen&&!w.slashes&&!/^(none|short|elbow|cap|half)/.test(w.sleeve||''),yes=()=>true
const WEAR={chest_tunic:long,chest_gown:long,outer_long_gown:w=>one(w)&&!w.buttons,outer_surcoat:one,outer_mail:yes,
 outer_mantle:w=>!w.hood&&(one(w)||/lil/.test(w.cloth?.style||'')),outer_cape:w=>w.make==='ermine',outer_pelt:yes,outer_stole:w=>w.make==='pallium',outer_chasuble:yes,neck_amice:yes,
 head_crown:yes,head_veil:one,head_veil_frilled:w=>/horn|wing|hennin|cone/.test(w.form||''),head_hood:w=>one(w)&&w.state!=='down',head_flap_cap:one,head_chaperon:w=>one(w)&&w.state!=='down',head_cap_world:w=>one(w)&&!w.work&&/round|low|flat|taper|cylinder|tall/.test(w.shape||''),
 held_staff:(w,s)=>/crozier|sceptre|cross|hand/.test(w.head||w.make||'')||s.medium?.pose==='throne'&&/^(lily|leaves|flower|ball|knob|cage|eagle)$/.test(w.head||''),held_orb:yes,held_gesture:yes,extra_gloves:(w,s)=>s.wear.some(q=>/^(head_crown|outer_chasuble)$/.test(q.id))}
const HAIR=/^(plain|w-hidden|w-cap|bowl|h_bowl|pageboy|h_long|w-long|long|h_side_whorls|h_jaw_roll|w-crown-plait|h_low_bun)$/,BEARD=/^(full|moustache|goatee|b_full|b_short)$/
SI.pageScene=spec=>{const m=spec.medium||{},s={...spec,wear:spec.wear||[]},h=spec.hair||{},eth=/ethiop|gondar/.test(m.style||'')
 if(m.figure==='bust'||m.figure==='half'||m.pose==='half'||!POSE.test(m.pose||'')&&!FIGURE.test(m.figure||''))return'no scene asked for'
 if(m.style==='insular')return'a hand that knew no scenes'
 for(const w of s.wear){const f=WEAR[w.id];if(!f)return w.id;if(!f(w,s))return w.id+': its cut or its cloth'}
 if(!s.wear.some(w=>/^(chest_tunic|chest_gown|outer_long_gown|outer_mail)$/.test(w.id)))return'no gown'
 /* whoever sits on the throne wears a mantle, and no vestments; whoever writes or prays has no hand free */
 if(m.pose==='throne'&&(/mitre|tiara/.test(s.wear.find(w=>w.id==='head_crown')?.make||'')?s.wear.some(w=>/^(outer_|held_staff)/.test(w.id)):!s.wear.some(w=>w.id==='outer_mantle')))return'the throne: a mantle, or a bishop in a plain robe'
 if((/^(desk|kneel)$/.test(m.pose||'')||/^(seated|kneeling)$/.test(m.figure||''))&&s.wear.some(w=>/^held_(staff|orb)/.test(w.id)))return'no hand is free'
 const covered=s.wear.some(w=>/^head_(veil|hood)/.test(w.id))
 if(h.style&&!covered&&!(HAIR.test(h.style)||/^(h_coily|h_shaved)$/.test(h.style)&&!(h.length_cm>5)))return'hair: '+h.style
 if(spec.beard?.style&&!(BEARD.test(spec.beard.style)||eth&&spec.beard.style==='b_coily'))return'beard: '+spec.beard.style
 if((spec.skin?.marks||[]).some(q=>!/^(mole|spot|freckle)/.test(q.kind||'')))return'marks on the skin'
 return''}
}
