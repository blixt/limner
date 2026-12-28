# Carved limestone and sandstone

Palmyra, Egypt, Assyria, Persia, the Maya cities, India, Angkor and the cathedrals of France. How they were made, what was measured on them, what our code does for each step, and what is still not right. The works are named by their museum's number and listed in `docs/references/relief.json`, `-egypt`, `-assyria`, `-persia`, `-maya`, `-india`, `-khmer` and `-medieval`. [M]: measured on a museum's photograph at a known scale; [J]: judged from the picture; [S]: a source below. Sizes in mm of a real piece are 5 to 8 % uncertain.

**In one sentence:** such stone is pale and calm in its large tones and restless below 3 mm; its forms are broad flats with few cuts that begin and end; and the yard had one pattern for a head and cut it for everybody.

The code: `engine/media-stone-lime.js` (the patterns of the yards, eyes, hair, beards, the order), `-lime-palmyra.js` (how that yard drapes and poses a bust), `-lime-form.js` (a figure seen from before: body, cloth, folds and hands, all in one surface), `-lime-dress.js` (jewels and headdress, cloth of Angkor, India and the cathedrals), `-lime-face.js` (the modelled face of a low relief), `-lime-eye.js` (eyes of heads in the round), `-lime-low.js` (low relief: the head in profile, and patterns drawn on the graphics card), `-lime-cut.js` (limbs, hands, eyes and curls of a low relief, each from its outline), `-lime-courts.js` (Egypt, Assyria, Persia, Maya), `-lime-hats.js` (what rulers, bishops and burghers wear on the head), `-grain.js` (the stone and its photographer). Shared with marble: `-sculpt.js` (the block), `-drape.js` (sheets of cloth), `-locks.js`, `-slab.js` (edges, breaks, bosses), and the lamp, rod and block of `-crystal.js`. Test: `test/lime.test.cjs`. The older workshops (`media-workshops*.js`) serve basalt, granite, wood and bronze, and of clay Nok, haniwa and low reliefs; other clay and stucco: `docs/craft/relief-clay.md`.

## How it was made, and how we make it

| Step of the carver | Our step |
|---|---|
| **The block.** Palmyra: soft limestone, about 50 x 40 x 25 cm. The point takes the ground down in furrows; the tooth chisel (3 to 5 teeth, edge 5 to 100 mm, 35 to 60 degrees) levels it; both stay on the slab and nowhere else [S1, S3] | `slab()`: the block with a chisel-straight outline that wavers 1 to 2 mm, its corners nearly square; `media-stone-grain.js` step 2 lays claw strokes with teeth 2.1 mm apart in one direction for the whole slab, over furrows of the point |
| **A pattern for the head.** Two portraits from one yard share width of face, neck, eye and mouth; the buyer shows in the length of the nose, the lips, the lines of age | `PATTERN`: half widths in mm of a head of 214 mm at temple, cheekbone, mouth, chin, neck and wings of the nose, plus what the yard leans to. The sitter's own head (`SI.figure.make`) keeps about half of its shape and is then fitted to those widths. Every yard has its own row. At Palmyra `cutter` then cuts the drawing itself into every face, in the same places: one sharp edge from the temple over the socket and down the side of the nose, a flat strip as its back, a groove behind the wing, lips as bands. A child gets a short lower face, larger eyes and narrow shoulders |
| **The eye is cut into the face**, and runs out into it: the upper lid is a band with one wall over the ball, goes on past the corner and sinks into the temple; the lower one is a low rim whose outer side is already the cheek; at Palmyra a ring with a dot is cut in the ball | round: `SI.limeEye.cut` reckons every pixel in the plane of the eye, which turns with the head: true distance to the line of each lid gives wall, back and furrow, and outside the lids it goes over into the skin that was there; past the corner the lid lies on the temple itself. Angkor's lids are down: one deep curved edge. Low relief: `SI.limeCut.eye`, an eye seen from the front in a head seen from the side, brow and line of paint with it |
| **The flat chisel cuts figure and cloth**; short facets, cords with one steep wall | At Palmyra nothing is sewn and laid on: the body is one swelling form (`body`), a cloth is a region on it with an edge and a thickness (`cloth`), and folds are lines drawn on it, which may run from the veil over the shoulder to the hand. `cords()`: a fold comes from the place that holds the cloth (brooch, shoulder, elbow, hand), 6 to 9 mm wide, big and small by turns, 8 to 25 mm apart; many part from a neighbour like a Y, one that stops in the cloth dies away over its last half, one flank is steep and the other runs out; short cuts of the chisel's corner stand between them. India: ridges 2 to 3 mm wide in bundles |
| **Hair and beard**, by type: snails with a boss, S-shaped locks, blocks of a wig laid like bricks, grains, crimped strands | `rolls()`, `bosses()`, `waves()`: domes with a turned groove which run into each other; one body of stone combed into cords and rolled at its ends; in low relief every curl, cone, block of a wig, tuft and rosette is a thing of its own (`SI.limeCut.things`), laid in rows along the outer edge or in courses that hang from the crown, and left out where there is no room for a whole one; a weave, a net or feathers are patterns (`PAT` in `-lime-low.js`) |
| **The drill** opens only the deepest places: ends of locks, nostrils; the bridge between two holes stays | holes at the heart of locks (Gothic); behind the ends of locks and beard the stone stays (`web` in `-grain.js`, 6.6 mm): a gap no chisel gets into was never cut free |
| **The rasp** on skin: scratches .15 to .3 mm wide, 1.0 to 1.4 mm apart, turning with the form [M]; "not uncommon to smooth the skin" [S2] | the same, two sets, .125 mm deep, seen in raking light only |
| **Hands.** Palmyra: slender, the back of the hand flat, the fingers laid beside each other and a little over what they hold; a woman's raised hand draws the edge of her veil, a man's lies in the fold of his cloak | `limeForm.hand`: palm, four fingers of three bones each and a thumb, always all of them, with nails; five attitudes (`GRIP`: two fingers stretched and two folded, closed round a hem, flat, a woman's two). Two hands before the body lie with the long fingers of the one along those of the other, never through them. A test finds the end of every finger, the groove between neighbours, and any skin that belongs to no hand |
| **What breaks, breaks off**: a corner or a piece of the rim is gone, and the break is a rough slope one or two fingers broad, of the same stone and tone; a neck gives way in one plane, a little askew | `slab.press`: the piece is taken out of the outline, then the slope; no cracks round it. `end()` with one tilted plane and two or three flakes at its rim (`nicks`). Heads stand on a rod or on a plain block. Of a child nothing is left under the throat |
| **Low relief** (Egypt): smoothed, squared, drawn in red, corrected in black, cut along the black line, then white and colour [S6] | a drawing first: head, legs and arms from the side, eye and shoulders from the front; shoulder, arm, elbow, wrist and back of the hand are one outline (`flesh`, `chain`): the depth of a place comes from how far inside the outline it lies, a wall at the edge and then a slow swelling; only the fingers stand each for itself. An arm that goes behind the body comes out of its own shoulder. Neck and head are one piece of stone (`join`). Raised in the tombs, sunk (`depth` under the skin of the wall) where the sun falls on it. Cheek, socket, wing of the nose, lips, chin and jaw are modelled (`limeFace.side`): 8 % (Maya) to 24 % (Persepolis) of the depth of a real cheek is left. The two hands on a staff are never the same hand twice |
| **Maya**: stone tools, flat layers with square edges, a pecked ground, red and blue [S8, S9, S10] | brow and nose one line; plaques, feathers and a net of beads over one flat body; ground pecked; red kept in hollows |
| **Angkor**: roughed out, carved, then polished [S12]; feldspar sandstone, grains .1 to .3 mm with mica, greenish grey when fresh, brown from weather [S11] | rubbed skin with gloss .42, single grains that flash where the sheen is; hair 1 to 2 mm proud, combed in fine strokes 2 mm apart up to the hairline, which ends in a thin worn thread, square at the temple |
| **What a ruler wears.** A yard knew the king by his headgear: Nile nemes, blue and double crown, the queen's vulture, the cap of Kush with two cobras; Tigris a blunt cone 22 cm wide below and 14 above, wound with three slanting bands of rosettes, a second cone of 7 to 8 cm on it, ribbons down the back (Tiglath-Pileser III, British Museum); Persepolis a smooth crown 16 cm high, 21.5 cm wide below and 25 above, small holes along its edges for sheet metal (Xerxes, Persepolis) | `SI.limeHats`: cut when `spec.wear` has it (`make` as in `docs/regalia.md`), never by chance; mitre, tiara, lily crown, closed crown, circlet, linen cap and low round cap on heads in the round |
| **Colour**: straight on the stone at Palmyra, in animal glue; skin bare, brows and rings black, jewels yellow, red behind chains [S5] | `dyes`: what was painted with what; it stays at the foot of things and in pits and goes from crests first, by height and not by noise. Angkor has none |

### Order of the layers
Block, head, eyes, hair, dress, slab, losses (heights); wear of edges, grain and pits, tools; lamp; then the stone's own tones, **here the marks on the skin of the sitter**, dirt, worn crests, iron, rests of paint; camera. Marks that were carved (scars, tattoos) are cut or raised in the block by `marks()` before the slab is trimmed, on grown people only and never under the shroud; a mark that was only paint is gone.

### Sizes [M]
| | mm |
|---|---|
| pits | .24 to .44 across, 95 % under .9, 23 to 51 to a square cm at full sharpness, 4 to 12 % of the surface, in swarms |
| teeth of the claw on a slab | 2.0 to 2.2 apart, strokes 20 to 60 long |
| lids of Palmyra | bands 2.5 to 3; ring 13.6 across, inner ring 7, dot 3; the eye 36 from corner to corner |
| neck, jaw at the mouth, nose (head 214) | 97 (men 99 to 105), 112, 37 |
| mouth | 46 wide; the line 1.6 wide and 2.5 deep in the middle, .5 and .5 at the corners |
| lock (Met 01.25.2) | 6 to 10 wide with 3 to 5 strands of 1.5 to 2; snail 8 to 12 with a boss of 3 |
| cloth | 5 to 10 folds to 100 mm; troughs 7 to 15 L* darker |
| wig (Cleveland 1951.285) | blocks 4 to 5 x 8 to 9, laid like bricks, twist lines .6 to .7 apart |
| Gothic oolite (Cloisters, head of a youth) | pores .2, some 350 to a square cm |

### The stone in numbers
Unrest is the spread of L* left between two blurs, at four sizes, on calm skin; ours at the scale of the real photograph.

| unrest at mm | 1.6 | 3.2 | 6.4 | 13 | L* | b* |
|---|---|---|---|---|---|---|
| Palmyra, four real pieces | 1.8-3.8 | 1.3-2.7 | 1.2-2.1 | 1.2-1.9 | 62-81 | 11-18 |
| before | 1.4 | 1.4 | 1.9-2.2 | 2.6-3.1 | 55 | |
| now, slab and hand of a woman, slab of a man of Palmyra | 1.9-2.3 | 1.8-2.1 | 1.3-1.7 | 1.0-1.6 (3.5 on the round of a cheek) | 64-76 | 13-18 |
| Gothic head, real | 1.9-3.6 | 1.8-3.6 | 2.2-4.9 | 6 | 61-72 | 14-16 (a -1) |
| now, Chartres, cheek | 2.6 | 1.8 | 2.2 | 4.1 | 67 | 15 (a +1) |
| now, Angkor | 2.1-2.4 | 1.6-1.8 | 1.1-1.3 | .9-1.3 | 54-60 | 14-15 |
| Angkor, real | 1.9-3.2 | 1.2-2.3 | .9-1.8 | .8-1.8 | 48 | |

A darker place is always a browner one: for each 10 L* of dust or film a* +1.2 and b* +1.0. Recipe of limestone: heights .012 mm at .6, .022 at 1.3, .05 at 3.4, .055 at 7, minus pits; lamp; only then tones of its own (rms under 1 L* at every size). Sandstone: grains of .42 mm with a tone each, soft dark flecks of 2 to 5 mm, few pits. A pit is smaller than a pixel of a small picture, so its covered area is counted. `STONES` in `-grain.js` holds a row for each quarry. Skin, cloth, ground and break are not worked alike: skin is rubbed, cloth keeps the flat chisel, the ground the claw, a break only the grain. At the very end the camera has a floor and a shoulder, so that nothing on the piece falls under L 5 or goes over L 92 in splinters; a test counts them. The same yard asked for in basalt, granite, slate, schist, tuff or alabaster changes colour and skin only (`HARD`).

### How such pieces are photographed [M]
One large soft lamp high at a side, fill from the other, camera level with the face. Paper white (90 above, 86 below), light grey (68/50), middle (44/40) or black (2); Angkor mostly before black or grey. Cheeks differ by 0 to 19 L*. The shadow on the paper falls 15 to 40 mm away, soft, 26 to 50 L* down.

## What they look like, well kept
- **Whole.** Nose, chin and fingers are there. Losses belong to corners and rims of the slab and to the neck of a head, which ends in a break of planes; never in a cheek, and never on a child. A hand that rests on the cloak lies on its highest fold, all fingers free; a hem that meets a raised arm goes flat under it; elbows stay inside the slab. A face that is withheld stays the mason's boss up to the band and the ear.
- **Honest age.** Pits and grain; brown in the deepest 5 to 8 % of the surface; crests 4 to 8 L* paler; one or two spots of iron; one slow change of tone over the piece. No soot, no crusts, no roots.
- **Colour** on 25 to 40 % of cloth and jewels at half strength on a well kept piece, 5 to 10 % on an ordinary one [J: no source counts them].
- **No writing.** Palmyra's slabs carry an inscription beside the head and Maya stones columns of glyphs. Ours stay empty: nothing readable is invented.

## Whose forms
A yard gives its own form whatever is asked: Palmyra a bust with hands before a slab; Nile, Tigris, Persepolis and Maya a half figure in profile; Angkor and the cathedrals a head broken at the neck; India a bust in a round or before a slab. A view from the front, or `form` head, bust, niche or medallion, makes the four profile yards carve a head in the round with the same pattern. A withheld face (`light: 'shroud'`) is the block as the master left it: a proud round boss dressed with the claw, no features, lit like the rest; over cropped hair and under a veil it goes on past the hairline.

## Still not right
- The cloth of the cathedrals is still made of sheets laid on the body; only Palmyra's is one surface with it. A veil of France ends in one even hem; the zigzag of its edge, one of the glories of Reims, is not carved.
- The stone of Chartres, Angkor and Egypt is still calmer at the size of one grain than the real one: the step from pixel to pixel is 2.9, 2.8 and 3.2 to 4.2 where the photographs have 4.9, 3.5 and 3.7 to 6.3. Chartres is a trace too pink (a +1 for -1).
- Persepolis: the smooth coat of a Mede is very bare beside the pleats of a Persian, and its long arm reads as a tube.
- The curls of a wig are all of one hand: they differ in size and turn, not in how well they are cut. Over a Gothic brow locks lie in better disorder now, but real ones are deeper undercut.
- A man of Palmyra whose cloak lies as a sling often points with the same two fingers of both hands. Only the hands of Palmyra are counted by the test, not those of the low reliefs.
- Women of Angkor have cropped hair only: no knot, no diadem. A withheld face of Angkor or the cathedrals becomes a bust, because a boss on a broken neck says nothing; Angkor's has bare shoulders without a collar.
- The eye of a head of Angkor that is turned far away is simpler than the near one.
- Palmyra: helmets, the high round hat and mail are not carved; such a sitter has a bare head. Cathedrals: the hood of a man with its cape is not carved either. A crown is carved in profile at the four courts of low relief, not on their heads seen from the front.
- A standing figure is cut as a half figure, and Angkor and the cathedrals show heads, where the kings of Angkor sit in a crowded low relief and French saints and kings stand on columns. An arch, a niche or a couch round the sitter is not made.
- A band of hair cut as waves shows small steps where it runs slantwise.
- Marks on the skin are carved on head and neck only.
- One Khmer portrait, one Indian scene and one Gothic head were measured; what is said of their yards rests on those.

## Sources
1. Wootton, Russell, Rockwell, *Stoneworking tools and toolmarks*: https://artofmaking.ac.uk/content/essays/2-stoneworking-tools-and-toolmarks-w-wootton-b-russell-p-rockwell/
2. J. Steding, PhD summary, Aarhus 2020: https://phd.arts.au.dk/fileadmin/phd.arts.au.dk/AR/PhD_dissertations/Julia_Steding_-_phd_folder_-2020_-_CAS_-_UK.pdf
3. Palmyra Portrait Project, lecture: https://projects.au.dk/palmyraportrait/news/shownews/artikel/money-money-money-production-and-value-of-palmyrene-portraits/
4. F. Albertson on dated fashions of eyes, brows and lips at Palmyra: https://getty.edu/publications/artistryinbronze/the-hellenistic-east/23-albertson
5. Brons et al., *Palmyrene Polychromy*, Heritage 5 (2022) 63: https://www.mdpi.com/2571-9408/5/2/63
6. A. Stupko-Lubczynska, Antiquity: https://www.cambridge.org/core/product/19AA8DB9CEB253869B83D8CE07226C53/core-reader
7. A. Serotta, Rivista del Museo Egizio: https://rivista.museoegizio.it/article/reading-tool-marks-on-egyptian-stone-sculpture/
8. Schar 2014: https://www.mesoweb.com/articles/schar/Schar2014.pdf
9. Penn Museum, Expedition: https://www.penn.museum/sites/expedition/?p=811
10. The Met on the painted Maya relief: https://www.metmuseum.org/art/collection/search/313240
11. J. Douglas, Udaya 5: https://www.yosothor.org/uploads/images/Udaya/UDAYA_ISSUES/Udaya_05/01_Janet%20G.%20Douglas_UDAYA05.pdf ; The Met, Khmer stones: https://www.metmuseum.org/about-the-met/conservation-and-scientific-research/projects/khmer-stones
12. Polkinghorne, Douglas, Caro, *Carving at the capital*: https://angkordatabase.asia/libs/docs/publications/carving-at-the-capital-a-stone-workshop-at-hariharālaya-angkor/carving-polkinghorne.pdf
13. Duchene et al., Journal of Cultural Heritage 75 (2025) 147-157 (summary only)
14. Oxalate films, Heritage Science: https://heritagesciencejournal.springeropen.com/track/pdf/10.1186/s40494-015-0038-1 (summary only)
