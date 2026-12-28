# Painted pots (`SI.media.vase`)

Greek red figure, black figure and white ground; the brown slip of the older Greek towns, of Mycenae and of the Iberians; and the painters of ten peoples of the Americas, from the Maya to the Mapuche. Nothing here is a filter over a rendered portrait: a pot is thrown, a person is drawn on it with the strokes of its painter, the slip is fired, and the pot is photographed.

| File | What is in it |
|---|---|
| `engine/media-vase.js` | the pots and their skin, the tip of the brush, the kiln, the camera; who is drawn, in what pose, on which pot |
| `engine/media-vase-attic.js` | the hand of the Attic painter: head, hair, eye, ear; designs on the skin (`V.worn`); and `SI.potter`, the older pen that tomb walls, rock and mosaic still draw with |
| `engine/media-vase-dress.js` | limbs, feet, the things people hold, helmet, corselet |
| `engine/media-vase-hands.js` | the hands: seven ways to hold one (`V.hand`), the fist round a shaft (`V.grab`) |
| `engine/media-vase-cloth.js` | how cloth falls: folds, bows, hems (`V.zig`), free ends, sleeves, belts, the leg under the skirt (`V.limb`), the cloak |
| `engine/media-vase-poses.js` | how people stand, sit and walk; every one is put together from the seed |
| `engine/media-vase-rows.js` | keys, tongues, palmettes, rays, lotus buds |
| `engine/media-vase-america.js` | the peoples of the Americas: colours, pots, faces, dress, the row of signs, their own tip and kiln |
| `engine/media-vase-andes.js` | how the Moche and how the Wari, Tiwanaku and Inca drew a person, and what stands round him (`V.schema`) |
| `engine/media-vase-worn.js` | what somebody wears and holds as the plan has it: armour, helmets and devices (`V.arms`), headdresses, shields, staffs, jade and jewels of the Americas (`V.regalia`); outlines come from the shared makers and are filled with the slips of the town |
| `lib/potters.cjs` | which people painted in which way (`lib/world.cjs` asks it when the plan names no style) |

## How the real ones were made

### Attica, 6th and 5th century BC
1. **Body**: iron-rich clay, thrown in parts, turned leather-hard, rubbed smooth. Turning leaves rings .5 to 1.7 mm apart. Fired it is orange, Lab 48 to 56, 17 to 30, 26 to 40, with grains of .1 to .2 mm.
2. **The black is a slip, not a glaze**: the finest part of the same clay, about 20 microns thick, sintered shut in three stages of one fire: air, smoke, air again [1][2][4]. So *colour is a function of thickness*. At 2 to 6 microns it is honey and chestnut, from 10 on black.
3. **Red figure** [5][6][7]: a sketch with a blunt point; the relief lines with a brush of few hairs and thick slip, .15 to .30 mm wide and up to 40 microns proud, with a bead where they start and a thread where they leave; a stripe of about 3 mm round the figure; thinned slip for sinews, locks and small folds; the ground last, in level strokes with the pot turning.
4. **Black figure**: a silhouette in slip, purple and white over it, and then the lines cut with a point down to the clay, .20 to .27 mm wide.
5. **White ground**: a coat of pale clay (Lab 86, 6, 21 on a well-kept one in Cleveland), outline in thinned slip, matt red, ochre, blue and violet for the cloth after the fire.

### The Americas
Low fired, no glass and no black fire: slips of clay and minerals, polished with a stone to a silky sheen. Maya: a cream or orange coat, flat washes of red and orange that lie darker where they overlap, then a black-brown outline of .3 to .6 mm that swells and ends thin, finer inside the figure; a red band at lip and foot [9]; under the lip a row of signs, close-set, 1 to 2 mm apart, each of three to five touching parts and as high as its band. Moche: one red on cream, everything in a line of .4 to .8 mm; the person takes about half the height of the belly, walks between tufts, cactus and beans, and has dark shins and dark hands with bare knuckles. Wari and Tiwanaku: a person of square blocks, each colour shut in by a black line of about 1 mm, the eye half dark and half light. Wari, Nasca, Cusco: many flat colours and a firm outline on a red or cream coat. Each people's colours, pots and dress stand in `V.ways`.

### How a pot is photographed
On a sweep of grey paper, from 5 to 10 degrees above, with a long lens. One large soft lamp from above, and the pale table throws light back from below: the clay loses no more than about 10 L* from the shoulder to the ground line. **The glare is kept off the picture**: on whole red-figure pots less than .1 % of the black of the body is lighter than L* 30. Light gathers where the outline turns: neck, shoulder, foot, handles.

## What the code does, step by step

Every length is in mm on the pot. A figure is drawn in heads (`V.Sheet`) and set on the skin at its size.

1. **Shape** (`shape`): half an outline in shares of the height, spun; a table of radius, way along the skin and steepness.
2. **Skin** (`Skin`): an area canvas holds *how thick* the slip lies (red), what colour is laid on (green) and which layer it is (blue); lines go into a list of ribbons with a tool each: relief, thin, cut, purple, white, reserve. Lines of a lower layer do not show through a higher one.
3. **Tip** (`TIP`): each ribbon becomes thickness: the bead at its start (1.3 to 1.6 times the width), a slow drift of the width, the furrow down a pulled line, the thread at its end, thin slip that pools at the rim and at the end of the stroke, the crumbled edge of a cut.
4. **Kiln** (`FIRE`): `colour = floor + (clay - floor) * exp(-k * d)` with `k = (.98, 1.32, 3.2)` and `d` = thickness / 2.5 microns, per texel, in linear light. The ground lies in level strokes 10 mm wide that lap; the stripe round the figure is seen on about a third of it, as a step in the slip with a wet edge, never as a glow. The clay is smooth: faint wheel rings only on an empty wall, soft strokes of the rubbing down the body inside a figure, single red-brown grains of .1 to .2 mm in drifts, a flake of mica here and there. Scratches lie in a few sheaves (`bundle`), the rest is untouched. Slip that ran thin follows the brush from an edge or an end. Then what the ages did (below). Out come colour, gloss, height, laid colour.
5. **Lamp** (`studio`, `aside`, `LIGHT.lit`): one soft box above and to one side, and light from the table below. The black shows four things: a milky light over a wide field round the lamp, L* 5 to 18, broken by every dip and grain (it stands near, so it falls off across the picture); the image of the lamp, small and bright (L* 90) and broken by the rings of the wheel; a floor of L* 4 to 9; and the room in the last millimetre before the outline. `aside` tries heights of the lamp until its image is off the head.
6. **Camera** (`SHOT`): the turned body and its handles are met by a ray for each of four points in a pixel; the height map bends the normal, so that cuts have a lip. The drawn line is lit apart from that (`RIDGE`, `ridge`): its height is taken over more than one pixel, and the flank towards the lamp gets one quiet unbroken light, the other a thin dark, lines that run with the light neither. That way nothing flickers from pixel to pixel. A handle is a round rod that widens at its roots and melts into the wall over 7 mm (`JOINT`), with a dark line where it was pressed on. `FLAT` does the inside of a cup, a broken piece and a pot unrolled.
7. **Film**: `SI.kit.end` as for every photograph of a work.

**Paint, tattoos and scars on the skin** are laid by `V.worn` on the bare clay or the flesh colour, before any line: dark ones in slip, red and white in the colours that go on last, cut out of the black flesh of the men of black figure. So fire, wear and light treat them like the rest of the drawing.

### The person
- Profile with a long eye that opens to the front. Nose, hook, chin, lips, slope of the forehead, build, age, beard, hair and its colour come from the sitter (`SI.workshops.person`). Black is the rule for beards. Fair hair (only when the plan says a real light colour) and grey hair on red and white pots is a honey wash with 15 to 25 locks combed one way (`comb`), laid like tiles, each dark where it ends. Others are solid black with a bare rim; grey hair is added white in black figure. A wreath is a stem with leaves in pairs.
- **Poses**, each taken from the measure of a real figure, none of them stored: *staff*, *lean* (the stick under his arm, the other foot on its toes), *wrapped*, *walk*, *peplos*, *seated* (on a chair with a back), *sitting* (on a folding stool or a block), *traveller*, *hoplite* and *armed*, *old* (women of the black pots). The seed says how far the feet are apart, which leg is free, how long the cloth is, what each arm does, how the cloak is worn and which dress, armour, seat it is.
- **The cloak** (`V.cloak`): over one shoulder with the breast free, or over both; the far hand pushes it forward, the near one lies on the hip, or fingers come out at the breast. Folds start at one or two points of pull (shoulder, elbow, hand), hang in bows from there, and single strokes fall from the lowest bow to the corners of the hem. Every stroke ends on a corner, the outline or another fold. The hem is one of four kinds and always two lines; a free end hangs in swallowtails.
- **One body**: neck, shoulder, elbow is one line (`arm` with `from` and `pit`), a sleeve is one piece from the collar on (`V.sleeve`), a calf runs into its foot. The chest of a woman on a black pot is 1.1 heads deep, and her sleeve lies across it as a cut double line.
- **Hands** (`V.hand`): the outline of the arm runs on into the hand without a step (`k.wrist`), the fingers taper and bend at a knuckle, the thumb crosses them, the bracelet is two lines over the arm. Fingers are drawn first, the palm over their roots, the thing before the thumb.
- **Hems** (`V.zig`): tongues in groups of unequal width that turn back on themselves, and the second line is the same curve a little higher. A belt is cut to the outline of the shirt.
- **No two faces**: longer or shorter eye, heavier lid, corner up or down, brow, tilt of the head, jaw, hair and head cover are drawn anew for the sitter and for each companion.
- **A child** has a head of a fifth to a sixth of the height, a short full face with a large low eye, a thin neck, hair tied or loose, and stands beside a stool, a chair or a basket of grown people's size.
- **Held, not touched**: a shaft goes through the closed fist (`V.grab`: palm, shaft, then fingers), a jug hangs by its handle, a dish lies on the palm, a helmet hangs by its crest.
- On the black pots the people stand so close that hands and hems overlap; the patches of slip that ran thin and burnt to chestnut are kept to the figures.
- `test/vase.test.cjs`: of nine seeds in the same pose no two share a quarter of their long strokes (most share none).
- **Under 18** a mantle or a collar closes at the throat in every manner. The edge of the collar is drawn again over a dress that was laid on its ends (`s.collar`), so it is one whole line. `test/covered.test.cjs` checks all of them.
- **The withheld face** (`light: 'shroud'`): nothing is darkened by light, and no face is blotted out. The painter has turned the person away, so that we see hair, ear and the line of a cheek; or the mantle is drawn over the head and its border hides the face; or the soldier wears the closed helmet. On American pots the head is seen from behind under its hat or turban.

### Views
`medium.view`: `near` (a figure from head to foot), `detail` (to the hips; 9 to 17 px per mm), `whole`, `cup`, `sherd`. Without a word from the plan the seed chooses, mostly the first two, because the painting is the point. The wide sheet is a stretch of a mixing bowl with somebody on both sides, in the Americas the picture unrolled. Other options: `style`, `shape`, `pose`, `hold`, `border: false`.

## The state of keeping
"A better kept one was found" means:
- **Whole**: relief lines, white and purple; no missing piece, no mend, nothing on a face (all losses are held off the head).
- **Stays as proof of age**: small chips at lip, foot and handles, a few round pits where lime burst, very fine scratches in the glaze, pores of .05 to .1 mm, one soft red cloud on some pots; on white ground hair cracks in a net and a yellowed patch; on American coats fine cracks, small flakes, dark specks and threads left by roots.
- **Not there**: crust, blots on bare clay, lost limbs.

## What gave ours away, and what was done
| Seen beside the real one | Done |
|---|---|
| two strips of light over the whole pot, women with grey hair | one lamp, smeared by the gloss, moved off the head |
| flakes like camouflage | losses by place, a few to a pot |
| edges fade as pixels do | thickness fired, not colour blended |
| a man like a post in a striped blanket | poses and folds from real figures |
| the person small on a pot | near views as the rule |
| glaze like lacquer | grain, pores, scratches, level strokes; the pale room in it |
| American coats like paper | washes that pool, cracks, scratches to the pale coat, a silky side light |
| white and cream grounds greenish grey (Lab 53 to 63, -1, 8) | measured against Cleveland 1928.859: now Lab 84 to 87, 2 to 5, 16 to 19, and metered for the pale coat |
| the same cloak on everybody; arms and chest like cut-out pieces | cloth and people put together from the seed, each limb in one line (above) |
| a grey veil over the black, clay that sinks to L* 28 below | black 5 to 12, light from the table: clay 63 at the shoulder, 50 at the ground line |
| clay too orange (Lab 66, 25, 40) | against eight real ones (48 to 64, 17 to 30, 26 to 40): now 50 to 64, 17 to 24, 29 to 35 |
| American coats like felt; Maya grounds mustard | level laps of the brush 8 to 15 mm wide, pits of .1 to .4 mm, faint facets of the stone; cream (Lab 83, 3, 25) or orange (55, 24, 47), as on Cleveland 1990.181 and 1967.203 |
| clay like woven paper | no more cloudy noise between .1 and 1 mm: grains, rubbing, wheel (above) |
| a flat ink for the black | a milky light broken by relief, laps of the brush, a stepped stripe, sheaves of scratches |
| white dashes along the drawn line | light from a height that is wider than a pixel |
| hands like stencils on the arm, hems like scribble, fair beards like fur | drawn anew: hands, `zig`, `comb` |
| a brown blot for a withheld face | turned away, mantle, helmet |
| signs like buttons with faces, a red thread round the outline of a Maya pot | `block` with nested parts; the skin of the picture now reaches round to the edge of the pot |
| two Andean pots with one figure | `media-vase-andes.js` |
| spears that bend with the pot | a figure is laid on the skin so that a straight shaft looks straight from before (`Skin.bow`) |

## Cost
One 1024 x 1280 sheet, warm, through `pictures` with the file, four sitters, the version before this round and this one in the same minutes on a crowded computer (`tools/cost.cjs --base 96c1b8ca`): .12 processor seconds instead of .17, and 78 to 108 ms on the clock instead of 86 to 193. In the page about 60 ms, of which 20 to 25 are the drawing, about 20 the wait for the graphics card and 20 the file. Ordered locks, second hems and companions cost more strokes; they are paid for by a test for *inside the outline* that no longer takes points apart (`isIn`), a box asked first (`inside`) and a walk along a line that does not start again for every point (`even`). One read-back, at the end.

## Still not right
- Everybody looks calmly ahead; heads bend a little, but nobody turns his face to the front.
- Bodies are seen from the side or squarely from the front. The three-quarter back and the twisted trunk of the best red-figure painters are missing, and feet are never foreshortened.
- There are seven ways to hold a hand; real painters had more, and foreshortened them.
- Clothes hang; nobody runs, so nothing flies.
- American peoples have three or four poses; the Moche and the people of the high plain now have a build of their own, but the coast after 900, the Amazon, the Cauca and the Mapuche still share one and differ in colours, headdress, weaves and pots. Their folds and faces vary less than the Greek ones, and the test on strokes does not cover them.
- *Inka before 1532* painted hardly any people on pots. The style `inca` is a guess from keros and later work; a plan should rather choose cloth, metal or stone.
- The mending lines of pots put together from pieces are left out altogether, and most museum pots have them.
- Attic gloss has no published measure of roughness that we found; the width of the lamp's image is judged by eye.
- The rows of ornament vary less than those by hand.
- `amazon`, `guarani`, `araucan` and `cauca` were made from descriptions and colours, not laid beside a measured work.

## Sources
Works, with holder, licence and address: `docs/references/vase.json`. Looked at for this round at the same mm per pixel: Met 56.171.38, 31.11.10, 56.11.1; Cleveland 2023.3, 1924.197, 1975.1, 1992.369, 1915.533.b, 1924.536, 1924.537, 1928.859, 1928.660, 1947.172, 1967.203, 1990.181; for the high plain and the south coast 1957.142, 1963.476, 1997.1, 1999.2, 2011.36.

1. Y. Maniatis, E. Aloupi, A. Stalios, New evidence for the nature of the Attic black gloss, Archaeometry 35 (1993), abstract: https://onlinelibrary.wiley.com/doi/abs/10.1111/j.1475-4754.1993.tb01021.x
2. The study of Attic black gloss sherds using synchrotron X-ray diffraction, abstract (about 20 microns, down to 5): https://research.manchester.ac.uk/en/publications/the-study-of-attic-black-gloss-sherds-using-synchrotron-x-ray-dif/
3. Characterization of coral red slips on Greek Attic pottery: https://www.researchgate.net/publication/215758969_Characterization_of_Coral_Red_Slips_on_Greek_Attic_Pottery
4. I. Cianchetta and others, Evidence for an unorthodox firing sequence employed by the Berlin Painter (2015), read in full: https://www.osti.gov/servlets/purl/1214934
5. P. Artal-Isbrand, P. Klausmeyer, Evaluation of the relief line and the contour line (2013): https://link.springer.com/article/10.1557/opl.2011.793 ; the authors' slides: https://www.slideshare.net/OlympusIMS/using-rti-and-3d-laser-scanning-confocal-microscopy-to-evaluate-relief-and-contour-lines-on-ancient-attic-greek-vases
6. M. Walton and others, Material evidence for multiple firings of ancient Athenian red-figure pottery: https://www.researchgate.net/publication/263501171_Material_Evidence_for_Multiple_Firings_of_Ancient_Athenian_Red-Figure_Pottery
7. H. E. Breckenridge, thesis, Glasgow 1997 (the stripe of an eighth of an inch, thinned slip): https://theses.gla.ac.uk/75327/1/13815509.pdf
8. Red-figure pottery: https://en.wikipedia.org/wiki/Red-figure_pottery ; a catalogue that describes condition: https://www.getty.edu/publications/cva10/catalogue/1/
9. Chemical analysis of Late Classic Maya polychrome paints and pastes, abstract: https://www.sciencedirect.com/science/article/abs/pii/S0305440316300164

Where the evidence is thin: losses at lip and foot were counted on one pot; the stripe round the figure comes from the handbooks and could not be measured on photographs; the Maya colours come from two worn pots.
