/* Options shared by the picker and the settings reference. The cut
   supplies the limits and any fixed starting values. */
const units=[[/_st_cm$/,'stitches per cm'],[/(^|_)cm$/,'cm'],[/(^|_)mm$/,'mm'],[/_deg$/,'°'],
 [/^(button_d|bead_d|disc_w|outer_d|tab_w|tab_l|bib_w|lens_w|lens_h|crown_h|crown_w)$/,'cm']]
const unitOf=exports.unitOf=k=>units.find(([re])=>re.test(k))?.[1]
const names={
 length_cm:'Length',mm:'Length',length:'Length',part:'Parting',fringe:'Fringe',ends:'Ends',slant:'Slant',
 lock_variety:'Uneven locks',wave_diameter_mm:'Curl diameter',wave_pitch_mm:'Curl pitch',wave_start_mm:'Straight roots',
 clumping:'Gather tips',curl_frizz:'Curl frizz',lock_mm:'Lock spacing',crossing:'Crossing of locks',tip_spread_mm:'Uneven ends',
 flyaways:'Stray hairs',flyaway_mm:'Reach of stray hairs',roll_l_mm:'Root lift, left',roll_r_mm:'Root lift, right',
 volume:'Volume',wave:'Waves and curls',tidy:'Tidiness',thick:'Thickness',layers:'Layering',behind:'Tuck behind ears',
 sides_mm:'Length at sides',sweep:'Side sweep',ears:'Show ears',front_feather:'Front taper',
 at:'Tie position',swing_mm:'Tail to the left',throw_mm:'Bow outwards',return_mm:'Bend towards nape',fan_mm:'Tail width',
 tail_depth_mm:'Tail thickness',fan_drop_mm:'Drop to full width',tie_height_mm:'Tie above eyes',tie_out_mm:'Tie above scalp',
 tie_width_mm:'Band width',tail_shine:'Tail shine',tail_start_cm:'Dye below tie',tail_natural:'Undyed share',
 tail_scatter:'Space between locks',tail_split:'Fine locks',tail_wisps:'Loose wisps',tail_curl:'Tail waves',tail_layers:'Uneven tail ends',
 part_width_mm:'Part width',brow_drop_l_mm:'Fall at left brow',brow_drop_r_mm:'Fall at right brow',
 clip_height_mm:'Clip above eyes',ends_mm:'Ends below clip',size:'Size',strands:'Loose strands',knot:'Knot size',fade:'Clipped sides',
 cluster:'Hairs per root',shaft_mm:'Hair thickness',density:'Density',front_density:'Front density',side_density:'Side density',
 edge_mm:'Fade at hairline',width:'Width',spikes:'Spikes',taper:'Shorter sides',back_taper:'Shorter at nape',bald:'Bald crown',
 shape:'Shape',line:'Hairline',upright:'Lift coils',front_strip_mm:'Clipped front strip',two:'Number of puffs',
 n:'Number of locks',tie:'Tie',beads:'Beads',rows:'Rows',way:'Direction',
 neat:'Sharpness of edges',curl:'Curl',stand:'Upright hairs',lip_gap_mm:'Gap above lip',cheek_up_mm:'Raise cheek edge',
 chin_width_mm:'Chin tuft width',chin_height_mm:'Chin tuft height',chin_rise_mm:'Lift tuft ends',chin_part_mm:'Gap in chin tuft',
 connector_width_mm:'Joining strip width',jaw_band_mm:'Jaw strip width',jaw_feather_mm:'Jaw edge fade',
 jaw_taper:'Thin towards ears',throat_back_mm:'Back along jaw',throat_down_mm:'Below chin fold',
 soul_width_mm:'Tuft width below lip',soul_height_mm:'Tuft height below lip',lip_width_mm:'Moustache width',
 lip_height_mm:'Moustache height',lip_part_mm:'Moustache gap',patchy:'Gaps in growth',moustache:'Moustache',
 form:'Shape',stubble:'Stubble',join:'Join to moustache'
}
const regions={lip:'Moustache',chin:'Chin',jaw:'Jaw',cheek:'Cheek',throat:'Throat',burns:'Sideburn',soul:'Below lip',connector:'Joining strip'}
for(const [key,place] of Object.entries(regions)){
 names[key]=place+' density'
 names[key+'_mm']=place+' length'
 names[key+'_grey']=place+' grey'
}
const optionName=(kind,key)=>kind==='beard'&&key==='line'?'Lower cheek edge':names[key]
const plain=s=>s[0].toUpperCase()+s.slice(1).replace(/_/g,' ')
const fixed={thick:.5}
const hints={
 part_width_mm:'Zero lets the cut set the width',shaft_mm:'Zero lets the cut set the thickness',
 chin_width_mm:'Zero leaves it untrimmed',chin_height_mm:'Zero leaves it untrimmed',
 jaw_band_mm:'Zero follows the natural edge',lip_height_mm:'Zero follows the natural edge',
 tie_height_mm:'Sets the height in place of the usual tie position'
}
exports.cut=(kind,x)=>{
 const options=[]
 for(const [key,range] of Object.entries(x.set)){
  if(!Array.isArray(range)||!range.length)continue
  const name=optionName(kind,key),at=x.start?.[key]??fixed[key]??null
  if(typeof range[0]==='string'){
   options.push({key,name,kind:'choice',values:range.map(id=>({id,name:plain(id)})),at})
  }else{
   const [lo,hi]=range,unit=unitOf(key)
   const step=['rows','n','cluster'].includes(key)?1:key==='shaft_mm'?.005:unit&&hi-lo>6?.1:.01
   options.push({key,name,kind:'range',lo,hi,unit,step,at,...(hints[key]?{about:hints[key]}:{}),...(at==null?{unset:(lo+hi)/2}:{})})
  }
 }
 return {id:x.id,name:x.name,where:kind,for:{women:'F',men:'M'}[x.for]||'any',from:x.from,to:x.to,cultures:[],set:{},colours:[],options}
}
