# Robes, gowns and what is sewn on them

Court robes, church vestments, wide gowns, and the collars, bands, nets, cases and ruffles that lie on them. The code is in `engine/wear-robes-*.js`; the workshops that draw flat have theirs in `engine/media-atelier-robes.js`. This page says what each piece is, how to ask for it, how a new one is built, and which real things were followed. Numbers with their usual values stand in `world/pieces.cjs`.

```js
{slot:'outer', id:'outer_chasuble', orphrey:'Y', cloth:{name:'silk', col:'#8e2a2c'}, trim:{name:'banded', rows:'2c:.5 1l2:5 2c:.5', col:'#c9a24a', col2:'#7a2a2c', stuff:'gold'}}
{slot:'neck',  id:'neck_cut_collar', make:'wing', stones:'pearls', figure:'dragon'}
{slot:'outer', id:'outer_robe_open', sleeve:'bell', sleeve_open_cm:50, stamps:'pheasant', stamp_cm:11}
```

## The pieces

| Piece | What it is | Words that change it most |
| --- | --- | --- |
| `chest_robe_wide` | agbada, grand boubou: one broad cloth with a hole for the head, held up by both arms | `width_cm`, `up` (`down`, `left`, `right`, `both`: which side is taken up on the shoulder; that arm is then free and shows the robe below), `folds` 2 to 9 (how many of them lie there), `embroidery`, `hem_stitch` (long stitches along the edges), `stiff` |
| `chest_robe_court` | the pleated robe of the Persian court: smooth above, fans of pleats below the belt whose edge runs in steps | `pleats`, `pleat_cm`, `fall_cm`, `zigzag_cm`, `belt_cm`, `hem_cm`; `stripe_cm` (the white breadth down the middle of a king's purple robe, 0 none), `shot_col` (the colour of the light on its folds) |
| `outer_chasuble` | the vestment for the Mass before it was cut back at the arms (to about 1550) | `way` (`U`, `V`: how the folds hang), `folds`, `fold_from_cm` (how far below the neck they begin: the breast stays smooth above), `orphrey` (`upright`, `Y`, `cross`), `orphrey_drop_cm` (where its arms meet), `pallium`, `maniple_cm` with `maniple_wide_cm` (the band over the left forearm; 0 none) |
| `neck_amice` | the linen at the neck of a priest, in soft rolls; with its apparel, the stiff worked band that stands round the neck like a collar and leaves the linen free in front | `height_cm`, `folds`, `apparel_cm` 0 to 12 (0 none, 4.5 to 6 usual), `trim`, `stones` |
| `outer_surcoat` | an over-gown without sleeves | `side` (`sideless`: cut away to the hip), `front` (`slit`, `laced`, `open`), `belt_cm` (gathers it in upright folds), `puffs`, `brooch` |
| `outer_cut_work`, `outer_flame_wings` | the front of a Burmese court dress of cut velvet and gold braid; the wings behind its shoulders | `strips`, `plate_cm`, `apron`; `wing_cm`, `wing_out`, `points` |
| `neck_cut_collar` | a stiff collar cut flat, with a hole for the neck | `make`: `wing` (Qing court), `flame` (Burma), `cloud` (China, Central Asia), `leaf`, `double` (two layers of linen, Holland about 1650: `reach_cm` 28 to 32 covers the shoulders to the upper arm, `step_cm` between the layers, `band_cm` the band at the throat; it is starched and stands over the shoulders like a bell, so it does not go with the arms) |
| `extra_bead_net` | a net of tube beads over a dress (Maya) | `mesh_cm`, `tube_cm`, `long_cm`, `edge` |
| `extra_sewn_cases` | small cases of leather and metal, sewn close together (Asante war shirt) | `case_cm`, `gap_cm` (below 0: each lies over the edge of the next), `metal_every`, `shapes`, `band_cm` (the dark band with cowries and bells below them), `hangings` (horns, bells and thongs) |
| `extra_shoulder_bands` | broad bands over the shoulders | `kind`: `crossed`, `one`, `harness` (Sasanian kings); `edging` |
| `extra_sewn_bands` | woven bands sewn on, that turn their corners | `kind`: `yoke`, `shoulders`, `front`, `clavi`, `slit`, `stole` (a long band from behind the neck over both shoulders down the front: the black stole of a Joseon queen) |
| `extra_sleeve_ruffles`, `extra_crossed_front`, `extra_bow_ladder` | what a gown of 1715 to 1800 ends in: cuff and lace at the elbow, crossed muslin, a ladder of bows | `cuff`, `tiers`, `ruffle_cm`; `vee_cm`, `folds`; `n`, `wide_cm` |
| `extra_linen_cuffs` | white cuffs, starched and turned back over the ends of the sleeves (Holland, England, 1620 to 1670) | `cuff_cm`, `flare_cm`, `lace_cm`, `layers` |
| `extra_slashes` | short cuts with turned edges, the thin linen of the shirt pulled through them (1480 to 1650) | `way` (`upright`; `slant`: rows that run over the whole breast and round the sleeves), `on`, `rows`, `cols`, `puff_cm` 1 (0: only the cut), `band_cm` (bands of gold between the slanting rows) |
| `neck_kerchief` | a square folded to a rope and knotted low | `drop_cm`, `hold` (`knot`, `ring`) |

**What every robe can have besides.** `chest_robe_side`, `chest_robe_cross` and `outer_robe_open` share these words: `cuff` (`horse_hoof`, `ruched`, `lining`) with `cuff_from_cm` where the ribbed lower sleeve begins; `stones`, `knobs`, `front_band_cm`, `breast_band`, `arm_bands`, `shoulder_bar`, `seam_cord`; and `stamps` (`pheasant`, `disc`, `dragon`): round patches in given places, `stamp_cm` wide, `stamp_gap_cm` apart, `stamp_at` the fronts, fronts and sleeves, or the shoulders. `outer_robe_open` has the sleeves `bell` (hangs from a bent arm as a sleeve much wider than the arm does; the best word for every wide sleeve) and `hanging` (empty, behind the arm). They also take `rounds:'dragon'` (large coiled dragons on breast, back and shoulders: `rounds_cm`, `rounds_low_cm`, `rounds_col`; the one on the breast is whole and stiff and lies over the opening, `rounds_split:true` cuts it in two halves) and, inside a wide sleeve, `under_sleeve_cm` (the sleeve of the robe below).

`outer_robe_open` takes `spread_cm` (0 to 10): the fronts are laid back over the shoulders, as a king wears his furred gown to show the doublet.

`chest_robe_side` closes to his `right` or `left` (`close`). Its sash is `sash_cm` high and, with `sash_rolls`, wound so many times; `wedge_cm` lets it fall open below the belt and shows the next robe. `worked` weaves the robes of the Qing court whole: `festive` (dragons from the front on breast and shoulders, clouds, bands with small dragons) and `court` (yoke edged with waves, seam at the waist, pleated skirt). `frogs` with `frog_cm` and `frog_every_cm` lay rows of braid across the breast (Ottoman coats); `sleeve:'bell'` with `sleeve_open_cm`, `sleeve_top_cm` and `sleeve_soft` hangs from a bent arm; `band_work:'chain'` works its bands in chain stitch. `skirt` 0..1 gathers a skirt below the waist (the Indian coat); `belt:'plaque'` with `clasp_cm` closes with one round rosette instead of plates; `arm_band_at_cm` lays the bands of `arm_bands` lower on the arm. `extra_waist_sash` is a sash by itself: wound, knotted (`at`, `up`), two ends hanging (`ends_cm`, `end_cm`), with `belt_cm` a narrow jewelled belt over it; a robe with `belt:'sash'` then leaves its own away. A coat with a collar of fur has the same fur round its `short_over` sleeves (`cuff_fur_cm`, 0 for none).

`chest_hide_shirt` takes `halves` (his right half rubbed with a second earth, `cloth.col2`), `bars` (rows of tallies, invented each time, no man's own deeds), `disc_cm` (a disc of quillwork on the breast, rings and rays only), `locks` (`hair`, `ermine`, `mixed`) with `lock_cm` and `lock_gap_cm`, a finger's breadth apart and no thicker than a pencil, each bound with quills, `edge_fur_cm`, and `sleeve_cm` (41 comes to the wrist).

**What has to be switched off with what.** `chest_gown` has bows of its own on the stomacher: `bow:false` when `extra_bow_ladder` lies there. `extra_sleeve_ruffles` needs `sleeve:'elbow'` on the gown, and `cloth:{name:'satin',col:'same'}` to be of its silk. `extra_crossed_front` wants `front:'gathered'` and `high_waist:true`, and no kerchief at the neck. Over `neck_cut_collar` no ruff and no necklace. Under `outer_chasuble` the alb is `chest_tunic` with `belt:false`. Under `extra_sewn_cases` the tunic has `sleeve:'none'`. A veil over an ermine edge: `side_fall_cm` 8 to 12, or its end lies under the fur. A robe of gauze needs nothing: its own shift is laid under it in the same colour.

**Banded cloth.** `name:'banded'` is a band told row by row: `rows:'2c:.5 1l2:5 2c:.5'` is a cord of colour 2 half a centimetre wide, then 5 cm of lozenges in colour 1 on colour 2, then the cord again. The signs are listed at the head of `engine/wear-robes-0.js`; `pitch_cm` is the length of one repeat, `stuff` wool, silk or gold.

## How they are made

- **On the tailor's chart.** `SI.sewn.form(ctx)` is the body with everything worn so far, as a chart: x along the breast from the middle, v upwards. Bands (`SI.sewn.strip`) are laid along lines on it and have mitred corners; many small things (`SI.sewn.set`) become one mesh; a stiff collar (`SI.sewn.board`) is cut flat and then bent as far as its stiffness lets it.
- **Cloth over both arms.** A chasuble or an agbada is held up by shoulder, elbow and forearm, so its form depends on how he holds his arms. `SI.fall` lays it, and lays it anew when he takes his pose: a mesh says `falls(A)`, A the joints of both arms, and gets its places from there. The bell sleeve and the patches on it do the same.
- **Flags of a mesh** that the pose (`engine/pose.js`) understands: `falls` (above); `sleeved`, it is a sleeve; `hips`, it hangs from the trunk and leaves the arms alone; `cuffs`, how far the hand is seen, with `whole` when the piece brings its own forearm; `band`, it lies on a shoulder or an arm but covers none (a strip of beads, a fur edge, the short sleeve of a cap): the pose leaves the sleeve below it alone; `each`, a mesh of many small stiff things of so many points, each moved whole; `sewn`, it lies on the cloth below and goes with it; `below`, with `each`: it goes with the outermost robe under it even when its own piece has more cloth (slashes in a sleeve); `way`, with `each`: one `{at, to}` for every thing, so that it also turns as the cloth turns; `hides`, one broad cloth over both arms: the sleeves under it are left away from so many dm down the arm.
- **Order.** `SI.wear[id].layer` says what lies over what: ruffles 30, slashes 32, sewn bands 33 (a stole 46), linen cuffs 34, the Burmese front 46 and wings 47, kerchief 47, linen kerchief and leaf collar 50, net 56, bands and cases over the breast 57, chasuble and cut collars 58, amice 61.

**A cloth in several stuffs.** A maker of cloth may give `looks: {kind, shine, rough, depth}` beside its picture: velvet with gold wire, dull ground with bright thread. The gold cloth of the tsar and the scroll figure of `neck_cut_collar` do so. Stones (`engine/wear-robes-gems.js`) are cut, darker in their depth, in rows between small ones.

## In the flat workshops

`SI.atelier.robes` gives the makers that work in outline what a person is known by: on silk the winged collar, the coiled dragon in its round, the horse-hoof cuffs, the red robe of a Joseon queen with rounds and pheasants, and the high skirt of the Tang; in court miniatures the open coat with fur and hanging sleeves, the row of buttons and the side on which a coat is tied; in books the chasuble with stole, amice and the worked square on the alb. The scrolls of the Japanese court have their own forms (`engine/media-atelier-scroll.js`): `pose:'courtWide'` is the stiff round-necked robe, a third wider than high, every edge straight to a corner, red trousers beside an emperor and white ones beside a courtier; the layered robes of the ladies come in one scale of tones with a lining, each edge a finger wide. They read the same words from the same wear list.

## What they follow

| Thing | Record |
| --- | --- |
| Winged collar, horse-hoof cuffs | Portrait of a prince of the Qing house, 19th century, The Met 42.141.11, <https://www.metmuseum.org/art/collection/search/53534>; portraits of the Qianlong emperor and his consorts, 1736 to the 1770s, Cleveland Museum of Art 1969.31, <https://clevelandart.org/art/1969.31> |
| Festive and court robe, whole | Emperor's twelve-symbol robe, about 1835, The Met 45.48, <https://www.metmuseum.org/art/collection/search/65681>; robe, The Met 35.84.8; the order for court dress of 1759 (Huangchao liqi tushi) |
| Pheasant rounds | Pheasant robes of the Korean court, after 1897 and 1922, through the Korea Heritage Service (National Folklore Heritage 54 and 265), <https://www.heritage.go.kr>. For cut and rows; the red of 1749, the count of the patches from the dragon down to the hem and the black stole with clouds and birds in gold are from the state rites as written down in 1751 |
| Burmese cut work, wings, bell sleeves | Queen's robe of state, 1860 to 1880, V&A, <https://collections.vam.ac.uk/item/O11749>; minister's court dress, <https://collections.vam.ac.uk/item/O11761>; court book of costumes, about 1880, <https://collections.vam.ac.uk/item/O63408> |
| Pleated court robe | Reliefs of Persepolis, about 500 to 465 BC, photographs by Livius.org, <https://www.livius.org/pictures/iran/persepolis/> |
| Chasuble, amice | Saint Nicholas, window, 1340 to 1350, The Met 65.97.5, <https://www.metmuseum.org/art/collection/search/471939>; bust of a bishop, late 1300s, Cleveland Museum of Art 2011.153, <https://clevelandart.org/art/2011.153> |
| Agbada | The Oni of Ife, drawn in December 1910 by Carl Arriens, in Frobenius, The Voice of Africa I, <https://archive.org/details/voiceofafricabei01frob> |
| Sewn cases | A captain in his war dress, Bowdich, Mission to Ashantee, 1819, <https://archive.org/details/missionfromcapec00bowd>; warrior's tunic with amulets, National Museum of World Cultures, <https://hdl.handle.net/20.500.11840/325041> |
| Open coat with fur | Sultan Mehmed IV, about 1682, Ptuj-Ormož Regional Museum; portrait of Sultan Mustafa I, The Met 2012.135, <https://www.metmuseum.org/art/collection/search/457787>; kaftans with braid and hanging sleeves, V&A 753-1884, 754-1884, 763-1884; The Met 44.30 |
| Bands over the breast | Seneca dress and a deer skin shoulder belt in Morgan, League of the Ho-de-no-sau-nee, 1851, <https://archive.org/details/hodenosaunee00morgrich> |
| Hide shirt in two colours, locks, tallies | George Catlin, Mah-to-toh-pa in full dress, 1832, Smithsonian American Art Museum 1985.66.128 and 1985.66.127. Only the cut and the two earths: his figures tell his own deeds and are not drawn |
| Neckerchief | Plates in Siringo, A Texas Cow Boy, 1885, <https://www.gutenberg.org/ebooks/38309>, and The Life and Adventures of Nat Love, 1907, <https://archive.org/details/lifeadventuresof00loverich> |
| Low stiff robe of the Japanese court | Emperors Go-Nijo and Go-Uda (first half of the 14th century, by Fujiwara no Tamenobu) and Go-Kogon (1362) in the scroll of emperors, <https://commons.wikimedia.org/wiki/File:Emperor_Go-K%C5%8Dgon.jpg>; the poets Taira no Kanemori, 1200s, Cleveland 1951.397, <https://clevelandart.org/art/1951.397>, and Minamoto no Muneyuki, early 1400s, The Met 2019.420.4. Followed for proportion, line and colour; the drawing is new |
| Double linen kerchief, linen cuffs | Portraits of 1650 to 1660, Rijksmuseum SK-A-5000, SK-A-837, SK-A-4980 |
| Gown without sleeves, laced; puffs at the seam | Florence about 1480, The Met 32.100.71 |
| Belted gown of a northern king | Carved kings of about 1250 in Swedish churches, Medeltidens bildvärld 9203115, 9005707 |
| Slashes and puffs | Francis I, coloured woodcut, 1539 to 1547, Rijksmuseum RP-P-1932-153, <https://id.rijksmuseum.nl/200126351> |
| Border of a Minoan bodice | Saffron gatherers of Akrotiri, 1600 to 1500 BC. The breast stays covered here, whatever the wall shows |

**Guessed.** How deep the folds of a chasuble hang from the arms (from windows and effigies, not from cloth that still exists); the colours under the braid of the Burmese dress in shadow; the net of a Maya queen behind the arms; the strokes on the hide shirt, which stand for the many kinds of painting there were; the rings of its quilled disc.

The test is `test/robes.test.cjs`.
