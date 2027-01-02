# Hair and beards after dated records

What was made for hair people of one place and time really wore, and how to ask for it. Older styles stand in `docs/WORLD.md` and `world/pieces.cjs`; this page is about `engine/hair-worn-*.js` and `world/hair-worn.cjs`.

- `hair-worn-peoples.js`, `-courts.js`, `-curls.js` (everything set in curls or rolls: wigs, the cushion of 1780, the roll at the jaw), `-short.js`: hairdos. `hair-worn-locks.js`: one lock on top of any hairdo. `hair-worn-beards.js`: beards. `hair-worn-lines.js`: outlines for the workshops that draw from words.
- `world/hair-worn.cjs`: settings with their limits, plain names, and grey hair by peoples. `world/when.cjs`: the years of what belongs to one time in Europe.
- `test/hair-worn.test.cjs` builds every style and form at both ends of its settings.

All measures are in centimetres. Colours of ribbons, cords, cuffs and beads go through `cloth`, `metal` and `trim` (`{name, col, col2, ...}`), so the editor shows them as it does for clothes. `col` on `hair` in an outfit means dressed or dyed hair: then there is hardly any grey.

## Hairdos

| style | settings that matter | who |
|---|---|---|
| `h_crest` | `width_cm`, `height_cm`, `ridge_from`, `ridge_to`, `sides_mm`, `lock_cm`, `lock_place`, `lock_wrap` | Pawnee, Osage, Meskwaki, eastern woodlands |
| `h_two_rolls` | `form` beaded, knob or bow; `roll_cm`, `length_cm` | Inuit women; court ladies 1290 to 1380 (`bow`) |
| `h_curl_rows` | `curl_cm`, `lift_cm` | Kush; close curled hair on reliefs |
| `h_ring` | `bare_cm`, `ring_cm`, `cut_cm`, `tuft` | tonsure; Natchez (`tuft` 24); Tupinambá (long ring) |
| `h_tufts` | `keep`, `bows` | small children, Japan and China |
| `h_mop` | `cut_cm`, `length_cm`, `forward` | Naga, Inka, coast of Brazil |
| `h_jaw_roll` | `brow` fringe, curls, back or lock; `length_cm`, `roll_cm` (2.8; above 3.5 it looks stuffed) | men 1200 to 1400; the roll lies lock by lock and stops above the shoulder however long the hair is asked for |
| `h_ribbon_ring` | `ring_cm`, `turns`, `cloth` | Italy 1300 to 1420 |
| `h_florence` | `form` knot or corkscrews; `plucked` | Florence 1440 to 1500 |
| `h_loose_curls` | `length_cm`, `height_cm`, `lock_cm` (2.6 for a wig, 2.2 for own hair), `lock_curl`, `locks`, `wig`, `part`, `powder`, `brow_curls` | `wig: true`: long wigs 1660 to 1735, closed curls over and beside each other; without: the frizzed hair of the 1790s, light goes through its rim (`brow_curls` 17) |
| `h_drawn_curls` | `rows` (6), `curl_cm` (2.8), `powder` | bob wig 1735 to 1790: one closed bank of lying rolls |
| `h_low_1740` | `way` puffs, rings or bunches | women 1730 to 1755 |
| `h_cushion` | `height_cm` (above the hairline), `width_cm`, `rolls`, `back`, `powder` | Paris about 1780: combed up from a peaked hairline in one swelling, a cushion of tiny curls behind it, closed slanting rolls |
| `h_bob_1925` | `cut` shingle, waved or straight | 1920 to 1932 |
| `h_teased_cap` | `height_cm`, `flip`, `fringe_cm` | 1960 to 1969 |
| `h_spiked` | `length_cm`, `tufts`, `dye`, `fringe_cm` | punk, 1976 to about 1990: cropped, set up in stiff separate tufts |
| `h_brushed_back` | `length_cm`, `lift_cm`, `edge_cm` (limed edge), `cords` | Hawaii, Mangbetu, Khmer reliefs, 1620 to 1640, pressed hair of the 1930s |

`powder` 0 to 1 is one colour for all hair of 1690 to 1800 (`SI.dressed.kit.powder`): toward #d6d1c6, matt, no grey hairs, strongest in front. A setting is never called `from`, `to`, `w`, `sex`, `people`, `age` or `married` (the planner reads them as years, weight and owner of the entry) nor `curl`, `coil`, `grey` (the hair by nature).
Tools in `SI.dressed.kit` for solid hair: `spiral` a lock wound round itself with a light on every turn, `snail` and `curlMass` solid curls in rows set off by half (`flat: true`: a flat shell as the carvers of Assyria and Persia cut it), `hue` parts of a hairdo in another shade. `SI.hairRelief` (called by every hand but oil) gives dressed hair its light and dark sides; the list of dressed styles is `builtOf` in `media-oil.js`.

New forms of `h_ancient`: `sasanian`, `court_roll`, `aegean_locks`, `fayum_curls`, `fayum_ringlets`, `waves_coil`; `assyrian` and `persian_bunch` now have real rows of curls. New forms of `h_east_updo`: `tang_drooping`, `lantern`.
Added to older styles: `h_two_plaits` `cuff_cm`, `thongs_cm`, `wrap: fur`; `h_coated_plaits` `thick_cm`, `cracked`; `h_great_round` `shape: dome`, `rolls`, `rays`; `h_cornrows` `ends: fan` (`fan_locks`: loose locks at the neck) and, for `ends: hanging`, `ends_n` plaits (under a cap 24 by itself, else those of the rows); `h_side_whorls` `d_cm` (Hopi 17 to 20), `thick_cm`, `tilt`; `h_limed` `locks`; `h_halo` `cords`; `h_queue` `loops`, `loop_cm`: thin plaits looped up behind each ear; `h_ancient` `plait_cm` for the wound plait of Roman Egypt.

`extra_hair_lock` is worn like a piece of dress and lies on whatever hair there is: `kind` lock, plait, twist, wound, ringlet, curl, strings, raised or knot; `place` temples, ears, behind_ears, forelock, brow, crown, crown_side, nape or back; `side`, `n`, `length_cm`, `thick_cm`, `wrap`, `end`.

## Hair by measure

These hold on every hairdo above and in `world/pieces.cjs`, and are what a photo gives (`docs/FROM-A-PHOTO.md`). Left out, the hair is as its style makes it; under a hat they do nothing, except the hairline.

| settings | what they say |
|---|---|
| `line_mm`, `corner_l_mm`, `corner_r_mm`, `peak_mm` | where hair begins to grow: the whole edge higher, each corner over the temple further back, a point in the middle |
| `above_mm`, `beside_mm`, `behind_mm` | how far its outline stands off the skull. The whole mass is drawn in or let out in proportion, so locks stay locks |
| `fringe_mm`, `fringe_wide`, `fringe_points`, `fringe_slant_mm` | a fringe whose edge lies so far above the middle of the eyes, instead of the one of the style |

A beard by regions is `now-short-regions`: `lip`, `chin`, `jaw`, `cheek` and `throat` say how dense it grows, the same words with `_mm` how long and with `_grey` how much of it is white, `patchy` leaves bare places.
Use `throat_down_mm` (0–44) for how far the stubble reaches down from the fold under the chin. Use `throat_back_mm` (0–30) to extend it towards the ear. The edge follows the jaw and thins towards the neck. For a close shave, `skin.shadow` accepts the same regional settings in photographs. Set `of` to the current `skin.stubble` to let the overall length follow later changes to that strength.

## Fronts, partings and gathered hair

Start at the roots. `line_mm` raises the hairline and `peak_mm` lowers its centre. On a short cut, `front_cm` sets the length available to brush up or forward. For a fringe, `fringe_mm` places the tips above the eyes. Vary their edge with `fringe_feather_mm`.

The part runs from the forehead towards the crown. On tied hair, `part_slant_mm` moves its far end towards the sitter’s left for positive values. Keep some fine hairs crossing it with `part_fill`. A wide part limits those crossings.

For gathered hair, follow the sweep over each ear to the elastic. `ear_fill_mm` brings hair down over the ear and `ear_tight` draws it closer to the scalp. On a loose bun, `bun_height_mm` positions the tie, `bun_drop_mm` lowers the loops and `bun_tail_cm` leaves a length of hair through the elastic.

## Hair that grows

Loose hair and the short cuts of today are grown, not laid on: `SI.grown` (`engine/hair-grown.js`) plants strands over the scalp, denser in the middle and thin at the edge, leads each away from its root the way hair lies there (from the crown outward, from the parting to both sides, forward over the brow) and lets it hang by its own weight on the skull, the ears and the shoulders. So the hairline has single hairs in front of it, the parting shows skin of different width, and nothing is a cap. A cut says how long hair is where:

- **Short cuts** (`now-crew`, `now-crop`, `now-pixie`, `now-side-part`, `now-quiff`, `now-slick`, `now-undercut`) take `length_cm` on top, `sides_mm` above the ears and `nape_mm` behind. The `fade` controls how they blend. Set `part`, `volume` and `tidy` for the comb.
  - To round the turn from temple to crown, try 20–40 mm at the sides of a crop, quiff or side parting, up to 50 mm on a pixie cut. Long locks lift away from the head as they rise above the ear. A deep part keeps the smaller side close. Adjust `beside_mm` for clearance, then `flare_l_mm` and `flare_r_mm` for extra breadth at the upper corners. Under hats and on tightly curled cuts, a clipper fade stops at 25 mm.
- **Loose** (`now-bob`, `now-lob`, `now-long`, `now-layers`, `now-shag`): `length_cm`, `layers`, `wave`, `part`, `fringe`, `volume`, `tidy`, `behind` the ears. On these grown cuts, curtains and brushed-back flow, set `split_mm` from −38 to 38 to place the part and `roll_l_mm`, `roll_r_mm` from 0 to 30 for the lift on the sitter’s left and right.
  - For short and loose waves the comb bends a whole lock at once. Set `wave_diameter_mm` from 2 to 42 across a curl and `wave_pitch_mm` from 10 to 150 along its axis per turn. Leave both out for the usual curl of the cut and its `wave`. Very long locks take broader turns so that each bend has enough points. A close crop can carry only a small fraction of a turn.
  - Set `wave_start_mm` from 0 to 75 for the straight length at the root, measured from the elastic on a ponytail. At 1, `clumping` gathers the tips together. At 0, the tips fan out. Set `curl_frizz` from 0 to 1 for the scatter of the individual hairs within a curl.
  - These five settings also shape ponytail locks, finger coils and twist-outs. On tight curls made by the separate coily hair comb the cut keeps its own spring. For a loose wave try a diameter of 14 mm, a pitch of 80 mm, 12 mm of straight hair, `clumping: 0.65` and `curl_frizz: 0.3`.
  - Set `lock_mm` from 4 to 14 for the spacing of the locks. `crossing` from 0 to 1 groups fine wisps and bends the hanging lengths across one another. Only the longer cuts divide over the shoulders.
  - Vary the length from lock to lock with `tip_spread_mm` from 0 to 40. `flyaways` from 0 to 1 sets the number of fine stray hairs and `flyaway_mm` their reach from 1 to 55 mm. For an even cut try `crossing: 0, tip_spread_mm: 0, flyaways: 0` with straight hair and no layers.
- **Tied hair**. Choose a part before setting its width. Try `part: 'left'` with `part_width_mm: 1.3` on a ponytail, loose bun or claw clip. Zero leaves the usual crossings from `part_fill`. A wider part (up to 6 mm) separates the roots and limits the crossings. Set `part_length_mm` from 0 to 155 to fade the part before it reaches the crown.
  - For a diagonal sweep from a left part, try `brow_drop_r_mm: 35`. The right section comes down across the forehead before turning up over the ear. Set either `brow_drop_l_mm` or `brow_drop_r_mm` from 0 to 55. The roots and tie stay in place.
- On a crop, quiff, pixie or side part, raise `front_feather` from 0 to 1 for finer points with skin between them. With `comb: 'up'` on a quiff, the front rises from the roots before it turns. The default follows `tidy`. Use `fringe_mm` for a separate, measured fringe.
- **Uneven locks**. On grown cuts, finger coils and twist-outs, turn `lock_variety` up from 0 to 1 to vary lift, direction and size independently of the average curl. The default follows `tidy`.
- **Above the ear**. `ear_under` sets the density from 0 to 1 of the fine hair by the ear. Under a tie these hairs bend back into the combed locks. On short cuts they follow the clippers down each side of the ear. `ear_clear_mm` leaves 0 to 12 mm of skin around the ear on short cuts. Under a tie the same setting thins the roots behind the ear over a rounded area, starting at 0 mm for full coverage. For hair drawn back, use `ear_fill_mm` from 0 to 20 for how far the sweep covers the ear, and `ear_tight` from 0 to 1 for how closely it follows the head.
- No lock falls across an eye. `clear: 0` lets it.

People of 2008 and later in everyday western dress wear many cuts: `TODAY` in `lib/world.cjs` lists them with the ages that wear them. A cut that was asked for, curls and historic hairdos stay as they are.

## Beards

| style | settings | who |
|---|---|---|
| `b_grooved` | `form` rounded, forked, pointed or ringed; `length_cm`, `locks`, `curls`, `moustache` | 400 to 1420 as carvers and painters show it; `ringed` for Sasanian kings |
| `b_curled_rows` | `order` assyrian, persian or babylonian (left out: after the hair); `length_cm`, `rows` (left out: Persian one to every 2.6 cm), `width_cm` | Mesopotamia and Iran before 330 BC |
| `b_chin_only` | `form` royal, divine, plait, locks, tube ...; `rows`, `strap`, `plaits`, `beads` | pharaohs, Chokwe, Mangbetu |
| `b_coily` | `length_cm`, `shape`, `thick` | tight curls that follow the jaw, every hair rooted in the skin |
| `b_thin_long` | `chin_cm`, `sides_cm`, `moustache_cm`, `density`, `wisps` | East Asia: few long single hairs |

## Whose hair it is

An entry of `hair` or `beard` in an outfit may say of whom it is told: `sex`, `from`, `to`, `age: [14, 22]`, `married: false`, `people: ["Pawnee"]`. Where an entry names the people of the sitter, only the entries that name it are drawn from; everybody else gets the entries without a name. So the crest of the Pawnee stands in the dress of the whole Plains and no Lakota ever gets it. A culture may have `hair_in_town` besides, a list of the same kind: hair of her own people for somebody who is given dress from the shop (Hopi whorls with a calico blouse). No setting of a hairdo may be called `people`, `age` or `married`.

## Grey hair

`GREY` in `world/hair-worn.cjs` says how much of the grey of a European of that age somebody has until about sixty-two, how far it keeps to the temples, and whether the hair is black. A culture's own `keeps_hair` goes first. Measured shares: S. Panhard, I. Lozano and G. Loussouarn, "Greying of the human hair: a worldwide survey, revisiting the '50' rule of thumb", British Journal of Dermatology 167 (2012), 865 to 873: people of Asian and African descent have less grey hair than Europeans of the same age. Nobody of the Americas or the Pacific was in that survey. For them the values are this library's own judgement after the dated photographs that were looked at for these outfits (Crow, Cheyenne and Blackfoot sitters of 1871 to 1908 above all), where people of middle age are nearly all black-haired and grey begins about sixty.

## The workshops that draw flat

A workshop that measures a built sitter sees these hairdos by itself: illumination, mosaic, relief, wax, fresco, vase, figures on hide, ink, yamato-e, silk. The whole figures on silk have a book of their own (`Q.hairFor` in `engine/media-silk_portrait-hats.js`): with a style it does not know the book stays shut. The ateliers that draw from words ask `SI.hairLines({hairOf, W}, 'front' | 'turned' | 'side')`. It gives `{behind, before, bare, alone}`: outlines, lines and bundles of single hairs in the frame of the atelier's face, with a colour word (`hair`, `light`, `tie`, `gold`, `paper`) or a hex. `SI.hairLines.draw(S, list, colours)` lays them down. It knows `tang_drooping`, `lantern`, `h_tufts`, `h_crest`, the loops of `h_queue` and `extra_hair_lock`; for other hair it gives `null` and the atelier draws its own. Used by colour print, court page, the books of ink and hand scroll, and hide.
