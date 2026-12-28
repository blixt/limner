# Carved marble and alabaster

Heads, busts and reliefs of Greece, Rome, the Renaissance and the centuries up to 1900. How they were made, what was measured on them, what our code does for each step, and what is still not right. The works named w01 to w12 and d01 to d11 are in `docs/references/relief-greek.json`, `-roman`, `-renaissance` and `-modern` (their `file` begins with the number). [M]: measured on a museum's photograph at a known scale; [I]: my inference; [S]: a source below.

The code: `engine/media-stone-marble.js` (schools, stones, the order), `-sculpt.js` (the block), `-locks.js` (hair, beards), `-dress.js` and `-tailor.js` (what is worn), `-drape.js` (`SI.stoneCloth`: a sheet and the folds that stand on it), `-folds.js` (`SI.stoneDress`: which folds a mantle, a tunic, a coat or a sleeve has), `-slab.js` (relief, its stone, the eye from the side, splinters, the withheld face), `-crystal.js` (light in marble). Tests: `test/marble.test.cjs`, `test/marble-face.test.cjs` (no sharp edge runs straight for more than 5 mm over a cheek or a forehead), `test/whole.test.cjs` (the stone is one block: no cracks to the air, no loose crumbs, no teeth along an outline).

## How it was made, and how we make it

| Step of the sculptor | Our step |
|---|---|
| **The block.** Fine marbles have largest grains up to 2 mm, single sculptures .3-.8 mm; coarse ones up to 4.3 mm [S1, S2]. Paros "lychnites" was prized because light goes into it [S3]. Alabaster is softer (Mohs 1.5-2), scraped rather than cut [S4] | `STONES`: colour, size of grain, how clear, film, iron, gloss; drawn anew for each piece within the ranges of its school |
| **The figure from the point**, 70 then 45 degrees, holes 1-3 mm deep [S3] | the sitter's own anatomy (`SI.figure.make`) under the canon of the school (`SCHOOL`: brow, lids, depth of the eye, how much of the years is shown); turned and seen as a height field, .5 mm or finer |
| **Claw chisel**, 3-10 teeth, furrows 1.5-3 mm apart that cross; stays on grounds and backs [S3, S5] | sets of parallel furrows with their own direction, on the ground of a slab and on the sawn or broken faces only |
| **Flat and round-nosed chisels**, 5-15 mm: facets, every hollow of the hair [S3] | each lock, rope and hem is a form of its own (`ribbons`): a way over the head, width, height, one flank steeper, one to four lines cut into it. Long hair is five to seven great locks to a side (kind `mass`) that turn over once or twice; on each lie strands of unequal height; two in five lie together as one, between the others the cut goes deep, a few carry hair lines, and each strand ends for itself. Curls stand in clumps over a low layer that fills the gaps; Greek men of the fifth and fourth century have short tufts thrown every way; a crop has a jagged edge of unequal ends; a beard starts at the border on the cheek and goes on under the chin |
| **What the carver adds to a face**: a bow between the lips and a soft corner, an edge to the brow bone, wrinkles as furrows with a swelling beside them, brows as short overlapping reliefs | `CARVER` in `-sculpt.js`, on the standard head, so it goes with every sitter: mouth, brow bone, lines of the brow, frown, bag under the eye, cheek, neck; `brows()`: 19 short locks to a side in two rows, .5 to .8 mm high, on the edge of the bone, only from AD 125 and after 1600. The furrow over the upper lid is cut only after AD 1000; before that the flesh of the brow rolls over the lid without a line. Caps in `canon()` keep noses, jaws and cheeks from turning into caricature: whatever goes beyond is taken to a fifth |
| **Cloth** studied from wet linen or wool hung on a figure | `SI.stoneDress` sets a few folds, each with a cause: it starts at a brooch, a shoulder, an armpit, a belt or the hand and dies out in the cloth. A mantle seen from the side has seven, a cloak nine. `SI.stoneCloth` lays them on a smooth sheet round the body, as a height of its own in every point: a crest narrower than its valley, one flank steeper, the steep side undercut where it is deep, two that meet run into one, and between them the cloth lies on the body. Where another cloth lies on it, the sheet and its folds go down underneath (`fade`). Before this the cloth hung by a simulation, and its folds were tubes of one width beside each other |
| **The drill** for nostrils, corners of the eyes, hearts of curls: rows of holes whose bridges are cut away, seldom a running drill [S5] | `cuts`: round holes and V furrows, taken only from the surface they were drawn on; from AD 117 pupils as a bean with a peg left standing for the light |
| **Rasp**, often left as the finish of cloth and hair [S5, S6]; **emery, pumice, water** for the skin | first the edges are taken off (`rub`: .35 mm on the drilled hair of AD 125-260, .6 Rome, .75-.9 elsewhere; cloth .6 of it), as d02 shows beside our earlier hair, which kept every cut and looked combed; then five zones, each with its own finish: skin and eyes smooth, hair from the chisel, cloth from the rasp, ground from the claw |
| **The back of a bust** is hollowed until a wall of 20-30 mm is left at the cut; a socle of turned stone, after 1850 often of a second colour; 1780-1845 also a herm cut square | `rim`, `end`, `foot`: the wall thins to an edge behind the shoulder |
| **A relief** is the figure with its depth pressed together, more behind than before: a boy of 1460 stands 39 mm off a slab of 340 (w01) | `SI.slab.press`: broad depth is pressed, small depth (locks, lids, folds) kept; the outline is undercut a little. A head from the side is sheared towards us (`press.shear`) and the lamp stands before the profile. The eye from the side (`SIDE_EYE`) is a wedge: open in front, where the ball stands free and curves back, closed at the outer corner; the upper lid goes over the lower one there, and the corner by the nose lies in a pit |
| **Colour and wax** [S5, S7] | none, only traces of red in the depth of curls and hems on one ancient piece in three: nobody finds one with all its colour |

A finished head carries several surfaces side by side; one finish everywhere is what makes a drawing of marble look like plaster or plastic.

### Sizes [M]
| | mm |
|---|---|
| comma lock (d04) | 8-11 wide, 35-45 long, one inner line at a third of the width; V between two locks 1-1.5 |
| lock end on the forehead (d04) | stands 2-3 off the skin, shadow about 1 wide, no gap |
| rope of hair (d02) | 8-14 wide, 3-5 strands of 2-3, hollow between ropes as deep as they are wide |
| drilled curl (d06) | 10-20 across, 3-5 strands; one or two holes of 2-4, up to 8 where holes were joined |
| snail curl (d03) | 15 across, two turns |
| eye from the front (d04) | opening 28-30 x 12-13; upper lid a band 4-5 with a 1 mm groove above, lower lid 2; no rim round the inner corner |
| eye from the side (d01; head 135) | lid front to outer corner 14, opening 10 high at the front; upper lid 2.5-3, overhanging by 1-2 |
| wrinkle on a forehead (d04) | one line .5 wide, 60-100 long, 13-16 apart |
| fold (d10) | crest to crest 12-25; crest 5-8, flattened; valley broad; undercut only beside the main edge |
| mouth (w08, w09, w10) | 1.2-1.45 times as wide as an eye; the drawn sitter's is 1.8-1.9, so `canon()` makes it smaller by a constant and keeps the differences between sitters |
| eyebrow, when cut (d06) | strokes 8-12 long, 1 apart |
| lace (d07) | cords 1-1.5; holes .7-1 every 1.6-2; beads 1.5 every 2.2 |

### Light in the stone
Marble by measurement: reduced scattering 2.19, 2.62, 3.00 per mm, absorption .0021, .0041, .0071 per mm (R, G, B), reflectance .83, .79, .75, index 1.5 [S8]. From the dipole formula half of the light comes out within 1.6 / 1.2 / 1.0 mm of where it went in, nine tenths within 7.4 / 5.6 / 4.4 mm. Three Gaussians fit it (rms .006 of the running total):

| | sigma mm | share |
|---|---|---|
| red | .38, 1.50, 5.1 | .32, .39, .30 |
| green | .31, 1.16, 3.8 | .32, .38, .30 |
| blue | .26, .93, 3.0 | .32, .38, .31 |

A sharp core with a long faint tail, not one soft blur: details stay crisp and shadows fill from their edges with warm light. Weathered skins let light less far: all lengths times .35-.5 for antique, 1 for polished marble after 1500, 1.5-2 for alabaster [I]; it agrees with the steepest change of tone in the photographs, 35-55 L per mm on antique heads and 25 on the bust of 1824 [M].

Crystals: pale flecks of .2-.6 mm, the largest 1-2; 3-5 per square cm on calm skin, 12 where the lamp grazes, 8 (tiny) on honed marble; 5-8 L above their neighbours. They are cleavage faces that happen to mirror the lamp, so a highlight on marble is broken into glitter. In weathered skin clear crystals look like dark pepper, .2-.4 mm [M]. `media-stone-crystal.js` does all of this in mm of the real piece.

### How such pieces are photographed [M]
Lens at the height of the face, one large soft lamp from high at the side, weak fill of the same colour. Light to dark in a face 3.5-5 in reliefs, 4.5-10 in heads. The paper is grey (b under 1), a smooth fall from L 4-56 above to 13-81 below, and **far away: a head throws no shadow on it**. Of ten heads broken at the neck in the Getty nine stand on a metal pin; busts have a socle and, on the table, the shadow of their own outline from two lamps, black only where the foot touches; only slabs lie near a ground. `PAPERS`, `ph.pin`, `ph.table`.

## What they look like, well kept
- **Whole.** Nose, ears and chin are there. A break belongs at the nose, the rim of an ear, a curl, seldom at the chin, and is different each time: ours loses nothing in two of three, and nothing at all on people under fifteen, in reliefs and after 1450. The neck of a head ends in a break that runs up in the middle, in planes of 5 to 20 mm that meet in edges, with a dark old skin; fresh places glitter more. A splinter lies as the surface lies and runs out thin on its sides.
- **Colour of the stone:** L 82-89 and b 7-9 in the light on the cleanest skins (w08, w10, w11). Greek 500-300 BC golden, b 15-25, matt; Rome b 8-17, satin, some high polish from AD 120; 1450-1600 ivory, b 8-12, no marks of the ground; 1650-1900 white-grey, L 82, b 8.6, dust in the hollows and nothing else. In a museum's photograph half of a face lies under L 55-72 and only its highest tenth reaches 79-85: never as white as one remembers it. Alabaster grey-cream (`#a89886`) with soft clouds and a few amber veins.
- **Honest age:** a warm film in broad drifts, stronger on one side; fine brown specks that keep together; a few points of iron; dirt in drill holes; one to three nicks at the edges.

## Hair, dress and forms by time
- Attica before 470: rows of snail curls, a fillet, long tresses. Fifth and fourth century: soft masses with a few furrows; women combed to a knot, sakkos, melon furrows. Heads on stelai in a naiskos or on a plain grave stone, from the side.
- Rome: comma locks in tiers to about 110; close-cropped in the late Republic; drilled curls and combed beards 117-205; after 205 hair and beard only pecked with a point. Women by their emperor: nodus, waves with a nest of plaits, helmet waves. Heads made to be set in a figure, busts that grow longer from the collar bones (Augustus) to the arms (Antonines), a man alone or in a slab.
- 1430-1600: busts cut straight across the breast, low reliefs of boys and women from the side, medallions; pages' hair; gowns with a pleated front and a laced edge; caps with a turned brim, soft caps, stuffed rolls.
- 1600-1780: long hair and wigs in ropes, falling collars, ruffs as rows of eights, cravats with lace; a coat has two straight edges with buttons and holes, and no lapels.
- 1780-1914: ancient cloaks for most until about 1840; then coats with lapels, waistcoat, bow or long tie, women's bodices buttoned to the throat or with folds from the shoulders.
- Never: a brimmed hat (sculptors left it off), a readable inscription, anything on a base that could be read as a name.

## A withheld face
Two ways, both real. After 1370, or wherever a veil is worn: the deep hood of the mourners on tombs (w12), the cloth falling before the temples and the hollow under it in shade, a smooth ground where the face would be. Under the hood hardly more than brow, nose and chin is guessed. In Greece and Rome: the master's boss, left convex from the toothed chisel, strokes 15 mm wide and 30 to 60 long that run into each other round the form, and points of the pick where the hairline was to be. Seen from the front; no eyes, brows or beard are cut, and no profile is shown.

## Alabaster
From 1370 to 1550 the cutters of Burgundy, Brabant and the Midlands are carved by this engine too (`alab` in `order()`): slabs, busts and hooded figures, softer edges, clouds that hardly show, none to three long amber veins, a fine grain, light that goes 1.5 to 2 times as far in as in marble.

## Tone, measured again (27 December 2026)
Faces of eleven real works: median L 50-75 (middle one 67), brightest tenth 73-89, darkest tenth 28-50; b* in the shadows 9-16. Ours now: median 50-71, brightest tenth 72-86, darkest 25-43, b* in the shadows 9-14 (antique 14-19 in Attica, 4-6 on the whitest pieces after 1800, where w10 has 4.6). Shadows are a little darker than in the photographs.

## The order of layers, for marks on the skin
Skin is zone 1 of the block. Paint (`stone.red`) is laid in `STUFF` of `-crystal.js` after the film and before the dust; marks on skin (paint, tattoo) belong at the same place, by the coordinates of the standard head (`r` in `SKIN_V`).

## Sharpness, measured (28 December 2026)
Change of tone from pixel to pixel, all pictures brought to 1.48 px per mm, 98th percentile, L* per mm: drilled hair of the real busts 35-38, their cloak 20. Ours: drilled curls 25 (17 before), long hair of 1670 21 (14), the cloak of AD 165 19 (10), the coat of 1670 15 (10), skin 13. What is missing in the hair is undercutting: a height field has no stone over a hollow, so no hole is as black as the drill's.

## Cost
Eight sheets of 1024 x 1280, warm, on a busy computer (`tools/cost.cjs --base 4b64c23 --want sheet --n 8`, 28 December 2026): .23 processor seconds and 237 ms on the clock for each, .27 and 246 before the cloth was changed. Everything is drawn on the graphics card, with one read-back at the end.

## Left
- No whole seated or standing figure, as most large Attic grave stones have: ours end at the breast or the waist.
- A wig of 1670 is smaller and calmer than Verhulst's (w09), whose curls lie on the breast; its locks on the far side break off here and there.
- The deepest holes between curls are not as black as in w08 (see above).
- A sleeve bent at the elbow has a few small folds that do not know where they come from. The sheets for shoulder, back and arm are separate, and where two meet a short straight step can show.
- Ribs and grooves narrower than two pixels show small teeth along their edges at eight times the size.
- The outline of a bust's cut follows the folds; now and then a crumb of a fold hangs at the rim.
- Knots and plaits at the back of women's heads are simple when seen from the side.
- The tree of a landscape behind a relief is crude. Brimmed hats are left out.
- One arm and one hand, always before the breast, and only in antique dress; the hand holds nothing but cloth.
- No gloss reading of a sculpted marble, no published relief heights for Greek or Florentine slabs beyond the 39 mm of w01, one alabaster only (w12): those numbers are thin. How far weathering shortens the way of light is my inference.

## Sources
1. Fine white marbles, grain .3-2.05 mm: https://pmc.ncbi.nlm.nih.gov/articles/PMC8595683/
2. Marbles of central Adriatic Italy, coarse pieces 3.25-4.30 mm: https://imeko.org/publications/tc4-Archaeo-2020/IMEKO-TC4-MetroArchaeo2020-075.pdf
3. Roman matron from Chersonesos, tools with widths (table 4), Paros lychnites: https://doi.org/10.1038/s40494-025-01975-6
4. Alabaster, hardness and care: https://en.wikipedia.org/wiki/Alabaster ; https://www.nps.gov/museum/publications/conserveogram/15-01.pdf (read as search extracts)
5. Wootton, Russell, Rockwell, Stoneworking tools and toolmarks, King's College London: http://www.artofmaking.ac.uk/content/essays/2-stoneworking-tools-and-toolmarks-w-wootton-b-russell-p-rockwell/
6. The same, Stoneworking techniques and processes: http://www.artofmaking.ac.uk/content/essays/3-stoneworking-techniques-and-processes-w-wootton-b-russell-p-rockwell/ (5 and 6 read in the Internet Archive)
7. Tracking Colour, Ny Carlsberg Glyptotek, a Roman portrait: https://www.trackingcolour.com/objects/129
8. Jensen, Marschner, Levoy, Hanrahan, A practical model for subsurface light transport, 2001, fig. 5: https://formaurbis.stanford.edu/papers/bssrdf/bssrdf.pdf
9. Oxalate skins on marble: https://www.ugr.es/~grupo179/pdf/Burgos%202016b.pdf (search extract; not read whole)
