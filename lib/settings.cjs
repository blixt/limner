/* One vocabulary for writing, checking and looking up the settings of a sitter.
   Shapes, marks, dress and hair come from the menus the engine and editor use.
   Direct measurements and other fields without a menu live here. */
const shapes=require('../world/shapes.cjs')
const fields={},slider={},pieces={hair:{},beard:{},wear:{}},marks={}
function group(prefix,rows){
 for(const [keys,values,name] of rows)for(const key of keys.split(' '))fields[prefix+key]={values,name}
}
group('',[
 ['seed','uint32','Sets the variation left to chance'],['year','year','Date of the sitting'],['age','years','Age at the sitting'],['sex','M / F','Sex used by the planner'],['female','0…1','Body and face, male to female'],
 ['ears.marks','0…4 marks','Each has kind (crease, hole, bump or dent), forward_mm and up_mm from the centre of the lower bowl, length_mm, width_mm, depth_mm and angle_deg'],
 ['ears.rim_mm','5 × 2…13 mm','Rim widths at twelve, one, two, three and four o’clock from top towards back'],
 ['ears.corner','0…1','Strength of the bend under the top of the rim'],
 ['ears.uneven','0…1','Small bends along the lip and edge of the ear'],
 ['body.ear','16 × −2.5…2.5','Ear shape components in standard deviations'],
 ['body.fine','16 × −2.5…2.5','Small forms of nose, lids, cheeks and mouth in standard deviations; 0 leaves the common form'],
 ['body.born','100 numbers or false','Face components in standard deviations, or false for the original mesh'],['body.unlike','0…1.5','Variation from the average head'],['body.typical','boolean','Subtract the planner’s age and sex averages'],['body.bones','3 shares','Blend of the three base heads'],['body.shapes','map','Underlying mesh weights. Prefer the shape words below'],
 ['gaze','[horizontal, vertical] rad','Direction from the camera, positive left and up'],['pose.turn','rad','Turn of the body'],['pose.yaw','rad','Additional turn of the head'],['pose.pitch','rad','Nod'],['pose.roll','rad','Tilt of the head'],['pose.arms','rad','Resting arm angle'],['pose.tilt','−0.2…0.2 rad','Raise the left shoulder'],['pose.stoop','−0.15…0.35 rad','Lean forward'],
 ['skin.hatline','boolean','Paler skin under a hat'],['skin.chestHair','0…1','Hair on the chest'],
 ['hair.style beard.style','id','Pick a cut below'],['wear','list','Dress from the inside out. Pick pieces by id below']
])
for(const key of ['rim_mm','corner','uneven','marks'])fields['ears.'+key].pair=true
for(const side of ['l','r']){
 group('pose.'+side+'.',[['out','rad','Elbow out'],['fore','rad','Elbow forward'],['in','rad','Forearm inward'],['bend','rad','Elbow flexion'],['lift forth','dm','Shoulder up or forward']])
 group('stance.'+side+'.',[['u','[out, up, forward]','Upper arm direction'],['bend','degrees','Elbow flexion'],['roll','rad','Arm rotation'],['hand','0…1 or object','Relaxed to fist, or curl, spread and thumb']])
 group('stance.legs.'+side+'.',[['u','[out, up, forward]','Thigh direction'],['bend','degrees','Knee flexion'],['foot','degrees or flat','Toes raised']])
}
group('stance.',[['low high neck head','[forward, left, turn] degrees','Rotate from the preceding joint'],['ground','boolean','Stand on the ground'],['seat','boolean or object','Seat with col, wide and deep'],['turn','degrees','Turn left'],['lean','[forward, left] degrees','Lean the whole body'],['at','[x, y, z] dm','Move the whole body']])
group('makeup.lower.',[['start','0…1','Fraction along the lower lid from the inner corner'],['extend_mm','0…12 mm','Fade beyond outer corner'],['amount','0…1','Strength below the lower lashes'],['col','#rrggbb','Colour below the lower lashes'],['width_mm','0.5…10 mm','Width below the lower lashes']])
group('makeup.',[['liner.wrap','0…1','Continue liner around the corners'],['lids.shimmer','0…1','Metallic shadow across the upper lids']])
group('skin.',[['shadow','regional beard','Shaved roots in photographs. Uses now-short-regions settings. The optional of value sets the reference strength for skin.stubble.']])
group('skin.',[
 ['forehead_mm','9 × −0.8…0.8 mm','Shallow forehead relief in photographs. Three rows at 28, 39 and 50 mm above the eye line on the standard head. In each row give heights at 21 mm to the sitter’s right, the centre and 21 mm to the left.'],
 ['forehead_folds_mm','up to 3 × [25…55, −5…5, −3…3, 0…0.18] mm','Forehead creases in photographs. Give each as [height above the eyes, rise at both ends, extra rise on the left and fall on the right, depth]. Rise is measured 24 mm from the centre.'],
 ['fineGrain','−1…1','Fine relief and pigment across the face in photographs'],
 ['oilBreakup','−1…1','Even to broken reflections in photographs'],
 ['throatGrain','−1…1','Fine grain and short lines below the jaw in photographs'],
 ['faceDown','0…1','Fine hairs on cheeks and neck in photographs, 0 removes them'],
 ['foreheadTone','−2.5…2.5','Diffuse colour of forehead and temples, darker to lighter'],
 ['outerForeheadTone','−2.5…2.5','Diffuse colour above the temples, darker to lighter. Fades towards the middle of the forehead.'],
 ['noseTone','−2.5…2.5','Diffuse colour of bridge, tip and wings, darker to lighter'],
 ['cheekTone','−2.5…2.5','Diffuse colour across cheeks, darker to lighter'],
 ['chinTone','−2.5…2.5','Diffuse colour of chin and jaw, darker to lighter'],
 ['fields','63 pairs, −5…5','Soft colour shifts [a*, b*] at constant lightness. Seven columns from x −54 to 54 mm, nine rows from y 72 to −72 mm relative to the standard head at y 7 dm. List in rows, increasing x first. Missing pairs give zero shift'],
 ['foreheadTint','−2.5…2.5','Colour of forehead and temples in standard deviations, cooler to warmer'],
 ['lidDetail','0…2','Colour variation and sheen of the thin skin around the eyes in photographs. Default 1. Zero removes this layer, leaving socket and under-eye tints in place'],
 ['socketTint','−2.5…2.5','Colour of upper eye sockets in standard deviations, cooler to warmer'],
 ['underEyeTint','−2.5…2.5','Colour below the eyes and beside the nose in standard deviations, bluer to yellower'],
 ['noseTint','−2.5…2.5','Colour across bridge, tip and wings in standard deviations, cooler to warmer'],
 ['cheekTint','−2.5…2.5','Colour across cheekbones and cheeks in standard deviations, cooler to warmer'],
 ['mouthTint','−2.5…2.5','Colour around the mouth in standard deviations, cooler to warmer. Leaves the lips alone'],
 ['jawTint','−2.5…2.5','Colour of the chin and jaw in standard deviations, cooler to warmer'],
 ['earTint','−2.5…2.5','Colour of both ears in standard deviations, cooler to warmer']
])
group('skin.',[['chestTone','−1…1','Lighten (−) or deepen (+) the colour of the lower throat and upper chest'],['chestRed','−1…1','Change redness across the lower throat and upper chest'],['mottle','−1…1','Reduce (−) or increase (+) broad patches of pigment on cheeks, chin and forehead without changing pores'],['cheekGrain chinGrain foreheadGrain','−1…1','Fine skin texture in photographs by area'],['foreheadShine glabellaShine cheekShine noseShine chinShine','−1…1','Local gloss override in photographs'],['scalpShine','−1…1','Exposed scalp in a photograph, matte to glossy. Defaults to skin.shine']])
group('makeup.concealer.',[['amount','0…1','Brighten beneath the lower lids'],['col','#rrggbb','Concealer colour']])
group('neck.',[
 ['cords_mm','2 × −3…3 mm','Add to the relief of the left and right tendons, in that order. Total relief on each side stays between 0 and 5 mm'],
 ['skew_mm','−6…6 mm','Shift the windpipe and the tendons towards the sitter’s left (+)'],
 ['pipe_mm','−3…3 mm','Change the height of the ridge over the windpipe. Total relief stays between 0 and 4 mm'],
 ['sides_mm','4 × −1.5…1.5 mm','Widen (+) the neck at four points, upper and lower left followed by upper and lower right'],
 ['collar_relief','2 × −0.5…1','Change how sharply the left and right collarbones catch the light in photographs'],
 ['folds_mm','3 × 0…75 mm','Distances of transverse creases down the throat from the jaw on the standard figure. Zero omits a crease'],
 ['fold_depth','0…1.5','Strength of the transverse creases in photographs'],
 ['fold_slope','−0.12…0.12','Slope of the creases, down towards the sitter’s left (+)'],
 ['light_mm','−18…18 mm','Move the deepest part of the chin shadow towards the sitter’s left (+)'],
 ['shade_bias','−1…1','Soften (−) or deepen (+) the centre of the chin shadow'],
 ['rim','0…2','Amount of reflected light on the turning edge of the chin'],
 ['grain','−1…1','Fine texture of the throat relative to the surrounding skin'],
 ['cool','−1…1','Warmer (−) or cooler (+) skin between the collar and jaw']
])
group('outline.',[
 ['jaw_l_mm jaw_r_mm','3 × −6…6 mm','Move the lower border out and down (+) at the side of the chin, body of the jaw and angle below the ear. The centre stays fixed'],
 ['cheek_mm','6 × −8…8 mm','Fill (+) or hollow (−) the cheek between front and side, as three quarters shows it. Every 18 mm from 10 to 100 mm below the eyes'],
 ['l_mm r_mm','9 × −8…8 mm','Widen (+) or narrow (−) the left or right cheek and jaw. Smooth controls every 12 mm from 4 to 100 mm below the eyes on the standard head']
])
group('lips.',[
 ['profile_mm','17 × −5…5 mm','Move the resting outline out (+) or in (−) every 6 mm down from the nose base and back under the chin. The 4th value is at lip contact, the 7th in the fold and the 12th at the chin turn.'],
 ['lower_roll_mm','−2…2 mm','Project (+) or recess (−) the centre of the lower lip in profile without moving the seam'],
 ['upper_curve_mm lower_curve_mm','15 × −3…3 mm','Raise (+) or lower (−) one lip border at sixteenths from the sitter’s right corner to the left, relative to the seam'],
 ['seam_curve_mm','15 × −3…3 mm','Raise (+) or lower (−) both lips together at sixteenths from the sitter’s right corner to the left. The ends carry the corners with them.'],
 ['upperGloss lowerGloss','0…1','Gloss of one lip in photographs, otherwise lips.gloss'],['contact','−1…1','Soften (−) or deepen (+) the fine contact shadow where the lips meet'],['seamTone','−1…1','Lighten (−) or deepen (+) pigment just below the lip seam'],['roughness','0…1','Reflections from glassy to satin'],['upperTone lowerTone cornerTone','−1…1','Lighten (−) or deepen (+) pigment on each lip or both outer thirds'],['fade_mm','0…5 mm','Soften lower border into skin'],['gloss','0…1','Dry to wet lips in a photograph']])
group('eyes.',[
 ['inner_pink_mm','2.5…6.5 mm','Length of the tear lake at the inner corner'],
 ['lower_clearance_mm','0…2 mm','Keep a smooth lower lid with one low point. Maximum white visible below the iris. Omit for a free contour.'],
 ['upper_curve_mm lower_curve_mm fold_curve_mm','9 × −2…2 mm','Raise (+) or lower (−) the upper edge, lower edge or crease at tenths from the inner corner to the outer. Both corners stay fixed.'],
 ['waterline','0…1','Reflection on lower lid in photographs'],['follow','0…1','0 looks towards lens, 1 along nose. At 1 gaze offsets are relative to the head'],
 ['iris irisL irisR','#rrggbb','Iris, both or on one side'],['fold_mm','1.5…9 mm','Upper crease above the lid at the pupil'],['pupil','0.12…0.8','Pupil radius as a fraction of iris radius'],
 ['ring','#rrggbb','Inner ring around the pupil'],['ringWide','0…1','Width of the inner ring'],['rim','#rrggbb','Iris edge'],['rimDark','0…1','Darkness of the edge'],['part','#rrggbb','Iris sector'],['partWide','0…1','Sector width in turns'],['partAt','0…1','Sector position in turns from the ear'],['white','#rrggbb','White of the eye'],['red','0…1','Blood vessels'],['paleRing','0…1','Pale ring of age'],['milky','0…1','Clouded pupil'],['veiled','0…1','Clouded eye'],['fair','0…1','Loss of pigment'],['made','boolean','Artificial eye'],['cast','[in, up] rad','Deviation from the common gaze'],['lash.col','#rrggbb','Lash colour'],['lash.len lash.thick','0…2.5','Lash length and thickness relative to usual'],['lash.lower_len lash.lower_thick','0…2.5','Lower lashes only, overrides len and thick'],['lash.curl','0…1','Additional upward curl on upper lashes'],['lash.clump','0…1','Group upper lashes into mascara tufts'],['lash.lower_clump','0…1','Group lower lashes in uneven fans'],['lash.flare_mm','0…10 mm','Additional outward reach at outer corners of upper lashes']
])
group('brows.',[
 ['curve_mm l.curve_mm r.curve_mm','5 or 8 × −4…4 mm','Raise the brow at equally spaced points from inner end to tail'],
 ['width_scale l.width_scale r.width_scale','5 or 8 × 0.45…1.8','Multiply brow height at the same points'],
 ['density_scale l.density_scale r.density_scale','5 or 8 × 0.15…2','Multiply local brow density at the same points'],
 ['fill l.fill r.fill','0…1','Pencil a squared head tapering to a fine tail'],['peak l.peak r.peak','0.35…0.85','Position of arch from inner to outer end'],['dip_mm l.dip_mm r.dip_mm','−5…6 mm','Lower inner third, leaving the end in place'],
 ['l.density r.density','0…2','Multiply brow density on that side'],['upright_mm l.upright_mm r.upright_mm','0…24 mm','Comb inner brow upright over this distance'],
 ['col','#rrggbb','Hair colour'],['density','0.2…1.6','Hairs per area relative to usual'],['thick','0.5…1.8','Thickness'],['len','0.6…1.8','Length'],['arch','−1…1','Curvature'],['slope','−1…1','Tilt'],['high','−1…1','Raise both brows'],['gap','−1…1','Space between brows'],['wild','0…1','Stray hairs'],['shaved','boolean','Remove brows'],['join','0…1','Hair above the nose'],['grey','0…1','White hairs'],['plucked','0…1','Thin into an arch'],
 ['tall_mm','2…12 mm','Height at fullest part'],['up_mm','−6…8 mm','Raise both brows'],['inner_mm','−4…6 mm','Lower inner ends'],['outer_mm','−6…8 mm','Lower outer ends'],['out_mm','−10…8 mm','Extend tails'],['uneven_mm','−6…6 mm','Left brow higher than right'],['full','0…1','Distance to start of taper']
])
for(const p of ['hair.','beard.'])group(p,[
 ['col greyCol','#rrggbb','Base and grey hair colours'],['grey','0…1','Share of white hairs'],['greyAt','0…1','Concentrate grey at temples'],['roots.col tips.col','#rrggbb','Regrowth and ends. A colour alone also works for roots or tips'],['roots.cm tips.cm','cm','Length in the second colour'],['streaks.col','#rrggbb','Highlight colour'],['streaks.where','all / front / under / top','Location of highlights'],['streaks.amount streaks.width','0…1','Share and breadth of highlights'],['sun','0…1','Bleached ends'],['shine','0…1','Gloss'],['thick','0…1','Thickness of growth'],['curl coil','0…1','Curls and tight coils'],['paint','colour map','Accessory colours']
])
group('skin.',[['paste','0…1','Sheen of pigment rubbed into the skin']])
group('beard.',[['broad','0…1','Spread of the beard']])
group('hair.',[
 ['slide','#rrggbb','Hair slide'],['bands','colour or list of colours','Bands round the hair'],
 ['gloss','0…1','Shine of the hair'],['flat','amount','Flatten the cut'],
 ['bowAt','top / side','Position of the bow'],['bowLift','amount','Lift the bow'],
 ['low','boolean','Keep the hair close to the head'],['lift','amount','Lift the hair'],
 ['bun_col','#rrggbb','Dye only the loops of a bun'],['bun_shine','0…1','Shine of bun loops, without crown gel'],['bun_gel','0…1','Gel on bun loops, independent of the crown and loose ends'],
 ['bun_drop_mm','−35…65 mm','Drop loops below elastic, negative lifts'],['bun_tail_cm','2…60 cm','Tail left through the folded bun, zero for none. Uses ponytail curl, fan and hook'],['bun_tail_volume','0.05…1','Share of a full ponytail after folding'],
 ['bun_out_mm','25…100 mm','Projection of folded bun from scalp'],['bun_width_mm','26…180 mm','Spread of folded loops'],['bun_flat','0…1','Flatten folded loops'],['bun_lean_mm','−40…40 mm','Move loops sideways, positive to sitter’s left'],['bun_ends_mm','−85…85 mm','Ends escaping elastic, positive up and negative down. Use tieCol for elastic and tail_col for ends'],
 ['clip_length_mm','16…95 mm','Length of claw clip on a twist or ponytail. On a ponytail set clip_height_mm for a second fastening'],['clip_width_mm','12…65 mm','Width across claw jaws'],['clip_angle_deg','−90…90°','Claw clip tilt, zero upright and positive towards sitter’s left'],['twist_down_mm','0…85 mm','Fold the twist down along the skull below the clip'],
 ['temple_fade_mm','0…38 mm','Depth of the fade into clipped, coily or tied hair at the temple'],['flare_l_mm flare_r_mm','0…45 mm','Spread hair at the upper corners of the crown'],
 ['nape_up_mm','−15…45 mm','Raise hairline at nape for coily, tied or loose hair'],['tail_hook_mm','0…45 mm','Curl ponytail ends outward at this radius, strongest in fine locks'],
 ['nape_taper','0…1','Press loose hair closer to the nape'],['low_l_mm low_r_mm','−25…55 mm','Flare loose hair below the ear, taper back at the shoulder'],
 ['clip.side','r / l','Shave a line in short hair above this ear, default right'],['clip.up_mm','0…80 mm','Centre above the ear rim, usually 18'],['clip.front_mm','−70…55 mm','Centre ahead of the ear, negative towards the back'],
 ['clip.width_mm','1…14 mm','Width of the clipped line'],['clip.length_mm','2…90 mm','Length including both rounded ends'],['clip.tilt_deg','−90…90°','Angle from vertical, positive towards the face'],
 ['outline_l_mm outline_r_mm outline_back_mm','13 × −25…25 mm','Move the uncovered cut outwards on the sitter’s left, right or back. Sample every 10 mm from 10 mm below the eyes to 110 mm above'],
 ['outline_top_mm','13 × −25…25 mm','Raise the crown every 10 mm across the head, from 60 mm on the sitter’s right to 60 mm on the left'],
 ['outline_profile_mm','19 × −25…25 mm','Additional crown lift in profile every 10 mm from the eye plane to 180 mm behind it. Added to outline_top_mm'],
 ['roots_l_mm roots_r_mm','10 × 35…130 mm','Free hairline on the sitter’s left or right. Give distances on the unrolled scalp from above the nose, every 10° from straight up to horizontal. The centre is shared. Omit a side to keep its cut. Replaces course and temple offsets above the sideburn while bald is below 1'],
 ['temple_mm','5 × −18…18 mm','Move both corners along the scalp from the upper forehead to the lower temple. Positive opens the forehead. Consecutive moves differ by at most 8 mm'],
 ['course','4 × −2.5…2.5','Hairline on short cuts in standard deviations, forehead height, corner recession, temple and sideburn position'],
 ['fine_mm','0…18 mm','Width of the fine hair at the forehead on short, loose or tied hair, usually 5 to 12'],['tufts_mm','0…14 mm','Variation in the height of small groups of crown hairs on short cuts'],
 ['wave_diameter_mm','2…42 mm','Diameter of a turn in wavy locks, coils or ponytails'],['wave_pitch_mm','10…150 mm','Distance along the lock for one turn, longer for loose waves'],
 ['wave_start_mm','0…75 mm','Straight length before the first turn from the root or tie'],['clumping','0…1','How closely the hairs of each curl gather at the tip'],['curl_frizz','0…1','How far fine hairs wander within each curl'],
 ['front_feather','0…1','Thin the ends of the front locks or lift them from the brow on a brushed-up quiff'],
 ['lock_variety','0…1','Variation in size, direction and lift between locks. More on tousled hair by default'],
 ['lock_mm','4…14 mm','Spacing of locks on loose and short cuts, usually 8.5 and 7.2 respectively'],
 ['crossing','0…1','How much loose locks cross and gather into groups'],['tip_spread_mm','0…40 mm','Difference between cuts of neighbouring locks on loose hair'],
 ['separate','0…1','Comb short hair in distinct uneven tips and lay the temples down'],['side_wave_mm','14…65 mm','Wavelength of a short cut over the ear and down the nape, stronger with wave'],
 ['crown_fade_mm','0…85 mm','Transition from full sides to thinning crown on short cuts. Zero follows cut, top_density sets remaining share'],['inward','0…1','Comb short hair to a central ridge, strongest over the brow'],['quiff_deg','−80…80°','Angle of short front hair from brushed back towards sitter’s left'],['sideways_mm','−55…55 mm','Move ends of short front hair towards sitter’s left'],['sides_back','0…1','Comb short sides back over the ear'],['top_density','0…1','Thin the crown and forelock independently of the sides'],
 ['burn_angle_deg','−45…45°','Trim short sideburns at this angle, positive rises towards face'],['fringe_feather_mm','0…18 mm','Vary the tips of a fringe around the chosen height. Zero for a sharp cut'],
 ['fringe_density','0…1','Measured fringe density, from none to full, independent of the crown'],
 ['fringe_arc_mm','−18…18 mm','Lower (+) or raise (−) the outer tips relative to the centre of a measured fringe'],['fringe_gap_mm','1…25 mm','How far the middle of a measured fringe curls out from the brow above the eyes'],
 ['roll_center_mm','−48…48 mm','Centre of forelock, positive towards sitter’s left'],['roll_blend_mm','1…25 mm','Transition between short forelock and tied hair'],
 ['burn_length_l_mm burn_length_r_mm','0…66 mm','Sideburn length on each side, overriding the common length'],
 ['burn_width_l_mm burn_width_r_mm','3…36 mm','Sideburn width at each temple, overriding the common width'],
 ['burn_forward_mm','−10…16 mm','Move both sideburns forward along the cheek'],
 ['burn_length_mm','0…66 mm','Sideburn length from temple on short, coily, loose or tied hair'],['burn_width_mm','3…36 mm','Sideburn width at temple'],['burn_tip_mm','0…32 mm','Sideburn width at tip'],['split_mm','−38…38 mm','Part short, loose or tied hair either side of centre, positive to sitter’s left'],['forward_mm','0…42 mm','Draw short front tufts forward'],
 ['plaits','0…36','Braid tied hair along the hairline (one) or back from it (several)'],['plait_mm','2…18 mm','Width of each braid'],['plait_length_mm','30…200 mm','Distance before a braid merges with the sweep'],
 ['ringlets','0…1','Curl locks on a loose brushed cut'],['ring_mm','5…32 mm','Diameter of brushed curls'],['flyaways','0…1','Fine stray hairs on tied and loose hair'],['flyaway_mm','1…55 mm','Reach of loose loops'],['nape_wisps_mm','0…100 mm','Loose ends at the nape'],
 ['temple_curl','0…1','Bend the short temple hairs independently of the sweep on short, loose or tied hair'],
 ['temple_wisps_mm','0…55 mm','Longest fine hairs along the sweep over the ear on short, tied and brushed cuts. Default 15 mm'],
 ['crown_fill','0…1','Comb tied hair back over the crown to soften the notch at the part'],['roll_l_mm roll_r_mm','0…30 mm','Override roll_mm to either side of the part on loose or tied hair'],
 ['ear_under','0…1','Density of fine hair around the ear under a short cut or a tied sweep'],
 ['ear_tight','0…1','How closely tied or tucked hair follows the scalp above the ear. Default 0.72'],['ear_clear_mm','0…12 mm','Clearance around a short cut (default 4 mm) or thinning behind the ear under a tie (default 0 mm)'],
 ['ear_fill_mm','0…20 mm','How far tied or tucked hair sweeps down over the ear. Default 13 mm'],['tuck_drop_mm','0…45 mm','Lower the comb over the temple while keeping loose hair behind the ear'],
 ['brow_drop_l_mm brow_drop_r_mm','0…55 mm','Lower the front section of tied hair across the left or right brow before it sweeps back'],
 ['part_width_mm','0…6 mm','Width between roots on tied hair. Limits crossings from part_fill. Try 1 to 2 mm to show scalp'],
 ['part_length_mm','0…155 mm','Length of part in tied hair'],['part_slant_mm','−45…45 mm','Offset at far end of part, positive towards sitter’s left'],['bun_height_mm','−50…95 mm','Bun attachment above eye centres'],['crown_mm','0…40 mm','Lift of hair at crown before a tie'],
 ['roll_cm','0…16 cm','Length of short forelock before a tie, zero keeps it tied'],['roll_across','−1…1','Direction of short forelock, positive towards sitter’s left'],['roll_width_mm','24…155 mm','Width of short forelock'],
 ['sweep_back','0…1','Shift the temple sweep from brow to ear'],['glints','0…1','Pinpoints of shine on cut ends across the crown and fringe'],['side_scatter','0…1','Light scattered by pale locks swept above the ear in profile (photo, default 0)'],['gel','0…1','Added shine from hair gel'],['tail_shine','0…1','Shine of the loose ponytail'],['tail_col','#rrggbb','Dye only the free ponytail'],['clip_col','#rrggbb','Colour of claw clip'],['tieCol','#rrggbb','Colour of ponytail or bun elastic'],['tuck','0…1','Comb loose hair back behind both ears'],['roll_mm','0…30 mm','Lift the wave over the brow on tied or loose hair'],['sweep_l_mm sweep_r_mm','0…45 mm','Drape the tied hair over the left or right temple'],['part_fill','0…1','Comb more hairs across the parting on grown cuts'],
 ['line_mm','−15…45 mm','Raise front hairline'],['corner_mm corner_l_mm corner_r_mm','−15…45 mm','Recede temples, together or separately'],['peak_mm','−6…18 mm','Lower a point at centre'],['above_mm beside_mm behind_mm','1…140 mm','Target clearance at crown, sides or back when uncovered'],['beside_l_mm beside_r_mm','1…140 mm','Override clearance on one side'],['high_l_mm high_r_mm','−25…40 mm','Move hair sideways 5 cm above eyes, positive outwards'],['fringe_mm','−15…95 mm','Fringe edge above eye centres'],['fringe_wide','0…1','Central fringe to full width'],['fringe_points','0…1','Straight edge to pointed locks'],['fringe_slant_mm','−30…30 mm','Left end higher than right'],
 ['thin','0…1','Thinning on top'],['bald','0…4','Progression of hair loss'],['mess','0…1','Disorder of locks'],['clear','0…1','Keep loose hair clear of the eyes'],['front','0…1','Loose locks forward of shoulders'],['nape_mm','0…80 mm','Cut length at the nape'],['front_cm top_cm','0…20 cm','Cut length at brow and crown for short cuts'],['comb','forward / back / side / up / down','Direction for short cuts'],['tousle layered','0…1','Short locks in different directions or of different lengths'],['burns nape','dm','Sideburn and nape height on the standard head'],['old','boolean','Use the earlier comb for a grown cut']
])
const {unitOf}=require('../world/part-options.cjs')
const valueOf=k=>{
 if(k.kind==='choice')return k.values.map(v=>String(Array.isArray(v)?v[0]:v.id)).join(' / ')
 if(k.kind&&k.kind!=='range')return ({colour:'#rrggbb',switch:'boolean',teeth:'FDI tooth numbers',marks:'list of marks'})[k.kind]||k.kind
 const unit=k.unit||unitOf(k.key||k.path||'')
 return k.lo+'…'+k.hi+(unit?' '+unit:'')
}
for(const g of shapes.groups)for(const k of g.controls){
 const info={values:valueOf(k),name:k.name+(k.ends?' ('+k.ends.join(' → ')+')':''),pair:k.pair,path:k.path,group:g.name,when:[k.photo&&'photographs only',k.from&&'from '+k.from,k.to&&'to '+k.to,k.sex,k.bare&&'bare chest'].filter(Boolean).join(' ')}
 slider[k.id]=info
 if(k.path&&k.tone==null&&!k.path.startsWith('body.bones.'))fields[k.path]=info
}
for(const m of shapes.marks)marks[m.kind]=Object.fromEntries(m.fields.map(k=>[k.key,{name:k.name,values:valueOf(k)}]))
for(const kind of ['paint','tattoo'])marks[kind].strokes={name:'Freehand lines instead of shape. Each line is a list of [x,y] pairs in half widths',values:'−1…1 per axis, up to 32 lines of 128 points'}
const modern=require('./modern-cuts.cjs'),{cut}=require('../world/part-options.cjs')
const parts=require('./parts.cjs'),cat=parts.catalogue()
for(const kind of Object.keys(pieces))for(const p of [...(modern[kind]||[]).map(x=>cut(kind,x)),...cat[kind]]){
 const options={}
 for(const k of p.options)options[k.key]={name:k.name,values:valueOf(k),at:k.at,...(k.about?{about:k.about}:{})}
 pieces[kind][p.id]={name:p.name,options}
}
for(const [id,p] of Object.entries(require('../world/pieces.cjs').pieces)){
 const kind=['hair','beard'].includes(p.slot)?p.slot:'wear'
 if(!Object.hasOwn(pieces[kind],id))pieces[kind][id]={name:p.what?.split('.')[0]||id,options:Object.fromEntries(parts.optionsOf('pieces',id).map(k=>[k.key,{name:k.name,values:k.kind==='choice'?k.values.join(' / '):valueOf(k),at:k.at}]))}
}
const locks=pieces.wear.extra_hair_lock.options
const pony=pieces.hair['now-ponytail'].options,oldPony=pieces.hair['w-ponytail'].options
for(const key of ['tail_split','tail_scatter','tie_height_mm','tie_out_mm','tie_width_mm','tail_start_cm','tail_natural','swing_mm','throw_mm','return_mm','fan_mm','tail_depth_mm','fan_drop_mm','tail_curl','tail_layers','tail_wisps'])oldPony[key]=pony[key]
oldPony.at={...oldPony.at,values:pony.at.values,at:'mid'}
for(const [key,name] of Object.entries({col:'Colour of loose strands without streaks',wrapCol:'Wrapping colour',wrapCol2:'Second wrapping colour',beadCol:'Bead colour',endCol:'Colour at the end'}))locks[key]={name,values:'#rrggbb'}
for(const [key,values,name] of [
 ['twist','turns','Twist along a loose lock'],['pitch','ratio','Spacing of a plait relative to its width'],
 ['strings','count','Parallel strings of beads'],['cols','list of colours','Thread colours'],
 ['wrapCloth','fabric','Material of the wrapping'],['tube_cm','cm','Length of a bone tube'],
 ['at_cm','cm','Distance from centre of chest for a long lock behind the ear'],['spread','dm','Sideways drift'],
 ['under','boolean','Let the lock begin under the rest of the hair']
])locks[key]={name,values}
pieces.wear.extra_hair_lock.options.more={name:'Further locks, each overriding the first',values:'list'}
exports.settings={fields,slider,pieces,marks}
/* A near spelling in the same part of the person. */
function distance(a,b){
 let prev=Array.from({length:b.length+1},(_,i)=>i)
 for(let i=0;i<a.length;i++){
  const row=[i+1]
  for(let j=0;j<b.length;j++)row.push(Math.min(row[j]+1,prev[j+1]+1,prev[j]+(a[i]!==b[j])))
  prev=row
 }
 return prev[b.length]
}
exports.distance=distance
const branch=()=>Object.create(null),tree=branch()
for(const path of Object.keys(fields))path.split('.').reduce((a,k)=>a[k]??=branch(),tree)
// The planner records bare lip colour separately from applied paint.
tree.lips.bare={col:tree.lips.col,amount:tree.lips.amount}
for(const name of ['l','r'])tree.eyes[name]={...Object.fromEntries(Object.entries(tree.eyes).filter(([k])=>!['l','r','irisL','irisR'].includes(k)))}
for(const part of ['nose','ears'])for(const name of ['l','r'])tree[part][name]=Object.fromEntries(Object.entries(tree[part]).filter(([k])=>fields[part+'.'+k]?.pair))
const other='child attested bare barefoot body_art born chair class clear cuffs culture debug folds frame glasses hands handsSeen headed held light marks medium neckline pierced place rank region role seat shapes shift title unlike with work background'.split(' ')
const materials='cloth metal leather fur horn glass lace thread trim paint print linen lining ribbon tie'.split(' ')
const dressFields='sash_cloth back_cloth under_cloth field feather feather2 feather3 feather4 petal pearl bone wood y_cm'.split(' ')
const known=Object.fromEntries(Object.entries(pieces).map(([kind,all])=>[kind,new Set(Object.values(all).flatMap(p=>Object.keys(p.options)))]))
const markKeys=['kind','at','around','y','seed','mirror']
const sliderNames=Object.keys(slider).flatMap(k=>slider[k].pair?[k,k+'@l',k+'@r']:[k])
const knownSliders=new Set(sliderNames)
exports.check=function check(spec,changes){
 const errors=[]
 const unknown=(path,k,keys)=>{
  let best=Math.min(3,Math.ceil(k.length*.4)),guess=''
  for(const key of keys){
   const d=distance(k,key)
   if(d<best||d===best&&!guess){best=d;guess=key}
  }
  errors.push('Unknown '+path+k+(guess?' — try '+path+guess:''))
 }
 const visit=(v,s,path,extra=[])=>{
  if(!v||typeof v!=='object'||Array.isArray(v))return
  for(const [k,q] of Object.entries(v)){
   const here=path+k
   if(here==='wear'&&Array.isArray(q))q.forEach((p,i)=>piece('wear',p,'wear['+i+'].'))
   else if(here==='hair'||here==='beard')piece(k,q,k+'.')
   else if(here==='skin.shadow')visit(q,tree.beard,'skin.shadow.',['of',...Object.keys(pieces.beard['now-short-regions'].options)])
   else if(here==='skin.marks'&&Array.isArray(q))q.forEach((m,i)=>{
    const at=here+'['+i+'].'
    if(!Object.hasOwn(marks,m?.kind))unknown(at+'kind=',String(m?.kind),Object.keys(marks))
    else visit(m,marks[m.kind],at,markKeys)
   })
   else if(Object.hasOwn(s,k)){
    if(Object.keys(s[k]).length&&!path.startsWith('skin.marks['))visit(q,s[k],here+'.')
   }else if(!extra.includes(k))unknown(path,k,[...Object.keys(s),...extra])
  }
 }
 const piece=(kind,v,path)=>{
  if(!v||typeof v!=='object')return
  const key=kind==='wear'?'id':'style',id=v[key],all=pieces[kind]
  if(id!=null&&!Object.hasOwn(all,id))unknown(path+key+'=',String(id),Object.keys(all))
  const keys=[key,...materials,...known[kind],...(kind==='wear'?dressFields:[])]
  visit(v,tree[kind],path,keys)
  if(kind==='wear'&&id==='extra_hair_lock'&&Array.isArray(v.more)){
   v.more.forEach((q,i)=>visit(q,tree.wear,path+'more['+i+'].',keys))
  }
 }
 visit(spec,tree,'',other)
 if(changes&&typeof changes==='object')for(const key of Object.keys(changes)){
  if(!knownSliders.has(key))unknown('shape.',key,sliderNames)
 }
 return errors
}
