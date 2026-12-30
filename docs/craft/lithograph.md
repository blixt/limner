# Lithograph

How a portrait was drawn with greasy crayon on grained stone and printed flat, what was measured on real prints, and what `engine/media-lithograph.js` does for each step. The prints named here by number are the entries of `docs/references/lithograph.json` whose file begins with that number (01 Devéria, *Victor Hugo*; 02 Gigoux, *Delacroix*; 03 Devéria, *Herz*; 04 Gigoux, *Madame Goupil*; 05 Gigoux, *the brothers Johannot*; 06 Kriehuber, *Castelli*; 07 Kriehuber, *Boër*; 08 Bellows, *Mrs. R.*; 09 and 10 Kollwitz; 11 Corinth; 12 Liebermann; d01 Charlet; d02 Bellows). L is lightness, 0 black to 100 white; numbers in brackets are the sources at the end.

**In one sentence.** There is one ink and it is there or not: the crayon touches the tops of a grained stone, pressure decides how many of them, and one printing turns that into black specks on bare paper; a grey does not exist.

## Five ways of working
The way is `spec.medium.style`; the planner sets it by country and year (`lib/draughtsmen.cjs`), without it the year and the seed choose.

| style | after | years | sheet, mm wide | what one sees |
|---|---|---|---|---|
| `paris` | 01 to 05 | 1820-1893 | 215-275 | a cloud of tone behind the head, darkest on the side of the shade; coat in crossed strokes that grow light, then only lines |
| `vienna` | 06, 07 | 1820-1893 | 215-285 | a breath of level strokes at one or both shoulders or nothing; a small head high on a bare sheet; the coat ends in a slanting row of light strokes |
| `gallery` | the finished parlour print, from the last strokes of 01 and 03 | 1838-1893 | 230-290 | an even cloud all round, hardly a stroke to be seen, often on China paper or with a second stone |
| `berlin` | 09 to 12 | 1893 on | 230-320 | drawn on paper and transferred: ribs or a rough grain, broad strokes 2 to 4 mm wide, one contour of 1 mm, a large head, nothing behind it |
| `newyork` | 08, d02 | 1893 on | 240-300 | finest grain, faces mostly paper, dress and wall closed black, light edges left standing in the black |

Besides: `mm`, `stone` (stone, ribs, felt), `col`, `china`, `tint`, `rule` (a picture with four sides), `edge`, `ground: false`, `signed`, `ink`.

## The real process, and ours

| At the stone | Measured on the prints | In our code |
|---|---|---|
| **The stone** is ground with sieved sand, No. 120 for a fine and No. 100 for a coarser grain [3]; about 1920 with carborundum 150 to 220 and finer flour [2]. Too coarse looks sandy, too fine lets the chalk slip and the darks clog [1, p. 7]. | Hill to hill .20 mm (08), .25-.30 (02), .36 (d01). Transfer paper: ribs .7-.8 mm apart (09). At 4 px to the millimetre a middle grey (L 45-58) has a contrast of 3.8 / 2.0 / 1.0 L in specks of 1, 2 and 4 pixels (01, 02). | `RISE`: heights of the stone as `K.tooth` keeps them, eight ranked places in every pixel: hills side by side, no two alike, no direction. A pixel of a whole sheet is as wide as a hill; the part of a hill the eye cannot see at that size is spread evenly over the eight places (`unseen`, `clump`). That share was set until the contrast agreed at every size and every tone. `ribs` and `felt` are the papers of the transfer. |
| **The crayon** is scraped off on the tops. More pressure darkens and widens the specks, new small ones come up between them, at last they run together [2]. | At 36-40 px to the millimetre only a quarter of the pixels in a middle tone are neither ink nor paper: rims of specks, not grey ink (d01, d02). | Nothing in the file knows a grey. Every mark writes only **how hard it was pressed** (`Q`, the sum of p to the power 1.7), so crossings darken by themselves and the order does not matter. `press(D)` says how hard a place must be pressed to come out D steps dark. |
| **The plan.** | Half and more of a face lies between L 55 and 82 (02, 03, 04); only the highest lights are paper. Black cloth keeps broad lights. | `planOf`, on one coarse grid, all of it from the study: the skin plane by plane (`SK`), hair in one deep tone from brow to beard (`hairOf`: the colour of the hair sets it, dark brown is black, the light moves it by no more than .14, in white hair by twice that), and every garment keyed by itself (`CT`): its lightest and its darkest tenth are the ends of what its colour allows. **Black is black**: a dark coat lies between .88 and closed, and thins out far from the face much less than grey cloth does; the cloud behind it stands a third lighter where it touches something dark, so that coat and wall never run into one grey. A face in flat light is keyed until it has a shaded side, and little in it falls below L 45 (`SK`). `calm` then does what the eye of a draughtsman does: a shadow that stands alone on brow, cheek or chin is closed by the light round it (the widest light within .15 of a head, and of that the least); nose, sockets and lips keep most of theirs, an old face half, a child almost none. Hand on hand and hand on dress get the cast shadow of the study. |
| **What the point begins with in a face**: tone, not line. | Brow and socket are one connected dark: the box over both eyes has a median of L 48 (03) to 66 (04). The brow is a soft band; under the jaw lies a real cast shadow, its darkest twentieth at L 29 (08). | `features`: the brow as a band; a dark from its inner end into the corner of the eye and down the side of the nose, deeper on the side of the shade; the hollow over the lid; the shade on the upper lip; the shadow of the jaw on the neck, found by looking from every place of the neck towards the lamp for skin that stands well before it. A child gets half. On a hand a hollow between two knuckles that runs out towards the wrist, and a touch on the far side of every knuckle. Hair has no edge on the skin (`shut`): it begins as a breath on brow and temple, a beard is closed between its tufts. |
| **A light even tint** goes under everything that will be toned [1, p. 66], the crayon held long. | It carries most of the tone; uneven by some 3 %. | `TINT`: .55 to .97 of the plan. Where the drawing ends it breaks up into streaks along the slant of the hand. |
| **Series of strokes** over it, each set begun over the soft ends of the last, a second one at an angle [1, 48, 54-55]; a stroke is fuller in the middle than at its ends. | Wall: 1.1-1.5 mm apart, .32-.47 wide. Coat: 1.7-1.9 apart, .61-.64 wide. Face: hardly to be seen. Berlin: 2-5 mm wide. | `SHEAF`: seats of the wrist on a loose grid, from each a sheaf of 5 to 9 strokes. A stroke belongs to the thing its middle lies on, bends with the plan of the form (in `berlin` on the face too), never runs across an eye or the mouth, and is pressed so that the place comes one `step` darker than its tone. The graphics card sets them all in one draw. |
| **The cloud.** | One and a half to two and a half heads wide, deep beside the light side of the face, its edge scalloped by strokes; more than a third of the sheet stays bare. | `cloud`: lobes that grow together into one shape (`WANT`), deepest against the figure on the side of the shade, glad to stop beside what is dark. Its edge is no blur: the tint breaks up there into streaks along the slant of the hand and grows light at the same time, and it keeps off the edge of the sheet or of the China paper. |
| **Hair.** Masses first, then single hairs with a new point. | No hard line between hair and skin or hair and wall: they run into each other over 1 to 4 mm. Lines .3-.5 mm, half as dark again as the lock they lie on. White hair is paper with dark hollows (07). | The masses are part of the tint (nearly all of their tone) and melt into skin and wall (`root_`). `hair` then goes lock by lock: along the crest a soft band of the stone stays open, streaked the way the lock is combed (one to seven streaks, at least a third of the lock long); the dark side is one broad, soft stroke from the root towards the tip, the hairs are pressed as hard as the study makes them broad (closed black where a lock comes out from under another, next to nothing on the crest), and the hollows between the locks are the darkest. Hairs shorter than 3.4 mm are left out. The turns of plaits and curls are locks like the others, so each is a small round form. `berlin` draws them as 1 mm lines over broad strokes. |
| **The features** with a crayon cut to a needle. | Darkest are few and sharp: pupil, upper lid, nostril, line of the mouth. The iris is a ring, dark under the lid and light below; brows are a soft mass with hairs in it; the nose has no outline. | `likeness`: everything from the study; the iris is closed under the lid and lighter below; the upper lid is one heavy line over a soft one, the lower lid, the fold and the lines of age are soft strokes at half the pressure, so no eye has a ring; a brow is three soft strokes side by side with at most nine hairs on them; the line of the chin is hardly there, the shadow under it says it; the line of the mouth runs from corner to corner at full pressure, the nostrils of a child are small and grey. |
| **The darkest accents last** [1, 67-69]. | Real black is closed: L 17-23, spread 1.6. | `folds`, `darks` (a few close strokes in the deepest places), `outlines`: a quarter broader on the side of the shade, all but lost on the light side, drawn in one go where cloth lies on cloth and the edge shakes; fingers are outlined one by one with a line of a third of a millimetre that is all but lost in the light; and where dress lies on dress a light edge left beside the line. The closest darks fill in the press. |
| **Where he stops.** | The tone grows light over most of a head's height, strokes stop one by one, single contours run on 10 to 40 mm (02, 05, 06). | `ease`, `END`, `out`, `on`. The end is a bow, lower in the middle than at the arms; every garment has its own height (up to 10 mm more or less) and its strokes keep partly to the cloth. Below the tone run on at most five long, calm edges of the figure; buttons, chains, seams and folds stop before it does. A sleeve is never shown to its end when no hand comes out of it. A figure in a room or in a ruled picture is finished to the foot. |
| **Lights are scraped**: this gives only pure white, never a half tone [1, 59-65]. | Eye .9 x .5 mm; buttons and beads. | `NEEDLE`: takes the ink away after the printing. |
| **Etch and press.** Weak acid and gum lose the faintest touches; a scraper bar presses flat, so there is no plate mark and no relief; the ink film is 1 to 2 microns [6, 7]. | Black L 15-23, C 1-2.5. | `PRINT`: a pressure below .03 is lost, above .93 closed. One ink, mixed with the paper in linear light, no gloss and no shadow. Bolton Brown's fatter ink closes earlier (`fat`). |
| **China paper**, pasted on in the press; **a second stone** with an even buff tone, its lights scraped away. | 06: thin sheet L 87.5, greener; backing L 91; the step one pixel wide, without a shadow, 15-30 mm outside the figure. | `china`: about a third of the sheets before 1893, more for `gallery`; the crayon never leaves the thin sheet. `tint`: a little out of true, white where the light on linen is highest, half scraped in fine streaks on the face. |
| **A sign of the hand** beside the arm in the same crayon; after 1890 in pencil under the picture. | 11 to 17 mm (02, 06). | `script`: a tall letter that is none, a wave that runs out flat, a stroke under it. Nothing in it can be read. There is no lettering: these are proofs before letters. |

**Whose tone it is.** A stone has every grey, and the mean tone of the skin and of every stuff is measured once the light is planned, and moved to what its own colour asks for (`SI.own.key`): fair faces near the paper, brown ones in the middle of the scale with all their planes. So that a brown face has as many steps from light to shade as a fair one, more than half of its tone is what its own window on the scale says (`SI.tone`, `engine/media-tone.js`). The coarsest paper (`felt`) is for faces that are bare with some lines on them: its grain is as large as a nostril, and it ate a face that is a tone. Fair hair is a grey just under the paper; only black hair goes near the black of the crayon. Somebody who stands far off, with a club or a shield, is shown to the foot of the sheet. Pale beads and white flowers have thinner lines than dark ones, for all the lines together would blacken them.

**The order of layers**: stone, plan (with paint and tattoo of the skin in it), tint, strokes, folds, accents, outlines, small things of the dress, features, *marks on the skin* (freckles, moles, scars), hair, sign, needle, printing. A face that is withheld lies in one shade, deepest under the hair, which opens towards the light and at the jaw (`VEIL`), and nothing of it is drawn.

## How well it is kept
Carbon ink does not fade, and all twelve prints are clean enough to enjoy. Ours are the good finds: paper L 84-92, the edges 1 to 3 L darker, in two sheets of five a few pale specks of rust no deeper than 3 L and never on the sitter, a slightly uneven edge on a grey or white mount. No water, tears, mat burn or lifted blacks.

## Beside the real ones
The same reading of both. Contrast is the spread of L in specks of about 1, 2, 4 and 8 pixels in calm places, everything seen at the scale of our sheet.

| | real | ours |
|---|---|---|
| Paris, L 45-58 | 3.8 2.0 1.0 .6 (01), 3.8 2.0 1.0 .6 (02), 3.3 2.5 1.7 .8 (03) | 3.5 1.9 1.2 .7 |
| Paris, L 32-45 | 3.9 2.2 1.0 .5 (01), 4.0 2.1 1.0 .6 (02) | 3.9 2.1 1.3 .9 |
| New York, L 45-58 | 2.7 1.9 1.4 1.0 (08) | 2.1 1.7 1.7 1.3 |
| New York, closed black | .7 .6 .5 .3 (08) | .6 .5 .5 .3 |
| Berlin, L 58-72 | 7.8 5.8 4.1 2.6 (11), 4.6 3.9 3.3 2.2 (10), 4.0 3.1 2.8 2.2 (12) | 4.8 4.3 3.9 2.6 |
| share of the sheet that is paper, light, middle, dark, black: Paris | .46 .14 .19 .17 .04 (02), .37 .18 .15 .16 .14 (01) | .49 .15 .23 .10 .03 |
| the same, Vienna | .76 .12 .07 .03 .01 (06) | .84 .06 .06 .03 .01 |
| the same, Berlin | .79 .12 .05 .02 .02 (12), .50 .22 .17 .09 .02 (10) | .64 .13 .15 .06 .02 |
| darkest hundredth of the sheet, L | 15-21 | 17-23 |

Darks, measured on whole sheets (28 December 2026, after the tones were planned anew). Medians of L in the box named; the real ones first.

| | share of the sheet below L 25 | dark hair | black coat | wall beside it |
|---|---|---|---|---|
| 01 / 02 / 03 | 17 / 4 / 8 % | 24 / 40 / 28 | 18 / 37 / 35 | |
| Paris, bust of a man in black (as it was: 2.9 %, 47, 51, 55) | 6.8 % | 36 | 29 | 60 |
| Paris, the same trade, half length before a wall | 9.1 % | 30 | 25 | 76 |
| Paris, a woman in green with brown hair | 2.6 % | 28 | | |
| Vienna, a white-haired man in black | 2.8 % | | 37 | bare |
| New York, black hair and a light dress | 9.3 % | 20 | | 17 to 64 |

## What it costs
`tools/cost.cjs`, six sheets of 1024 x 1280 (three women, three men), 28 December 2026 on a busy computer (load 34):

| | processor, a sheet | clock, a sheet |
|---|---|---|
| before the tones were planned anew (5295edec) | 2.51 s | 1802 ms |
| now | 2.47 s | 1842 ms |

The same, to within what the computer's other work makes of it. The medium alone took 336 to 345 ms in its best rounds (`tools/stages.cjs`); the way before the rework 259. The 200 ms are not reached: 25 to 35 ms are this file, all its passes on the graphics card together under 15; the rest is the study of the sitter, which the old way did without.

## What is still not right
- The hands have knuckles, joints and a thin broken line now, but their pose is the figure's: in the clasped one no thumb is seen, the back of the hand is broad and the fingers are short, and two sitters in the same pose show the same hands. That needs more poses in `hand.js`, not another crayon.
- Faces from this file differ by their bones, but mouth and lids are at rest in all of them: closed, calm, a little heavy. Nobody smiles; the figure has no expressions.
- The bows on a plait are the shape the dress maker gives them (two square wings and two loops); the lines are softer now, the shape is not.
- A deep pleat in the middle of a skirt can still stand alone under the hands as a dark strip.
- In a dark coat the strokes of the second set show as short waves; Devéria's are longer and follow the sleeve.
- Devéria's swirls behind a head and the wavy, crossing lines of his coats are not there; our crossed strokes are more even than his.
- Few single hairs spring out of curls and plaits, and the outline of short hair is a little too even.
- `newyork` has crayon and needle only. Bellows also used a brush with ink, and his scraped lights lie in packs across the black.
- `gallery` rests on what 01 and 03 have in common with it and on descriptions, not on a parlour print of its own in the list. Shares such as "a third on China paper" are judgement: twelve prints are no statistics.
- No height profile of a grained stone was found; the grain is taken from prints at 12 to 41 px per millimetre.
- No titles, printers' lines or blind stamps under the picture.

## The pots

`SI.pots.of.lithograph`: one black and the sheet, sometimes with a second stone that lays one flat buff over the whole picture.

| What there was | Where and when | In a picture today | Source |
|---|---|---|---|
| Crayon ink, printed black | the process 1796, ours from 1820 | `#292827` to `#2d2a26` | (1), (2) |
| Tint stone: a flat fawn or buff, the highest lights scraped out of it | popular from the end of the 1820s, a third stone in the 1830s; ours by itself 1838 to 1893 | `#efe7d9` to `#f5e8d0` | https://kingscollections.org/exhibitions/specialcollections/book-illustration/the-lithograph , https://en.wikipedia.org/wiki/Charles_Joseph_Hullmandel |
| A thin sheet from China, pasted down in the press | Paris from the 1820s | `#ddd6c4` to `#e3dbc9` | https://en.wikipedia.org/wiki/Chine-coll%C3%A9 |
| Wove paper | | eleven sheets | (9) |

Not in the engine, though it was there: colouring by hand, and printing from many stones (patent of 1837: https://en.wikipedia.org/wiki/Chromolithography). A brown or sanguine ink can be asked for (`ink`).

**How fine.** The grain of the stone, .08 to .15 mm, is the smallest thing that there is: a crayon line is a row of grains, only the needle cuts finer. Nothing had to be changed.

## Sources
1. C. Hullmandel, *The Art of Drawing on Stone*, London 1824: https://archive.org/details/artofdrawingonst00hull_0
2. Bolton Brown, *Lithography for Artists*, Chicago 1930: https://archive.org/details/lithographyforar002240mbp
3. W. D. Richmond, *The Grammar of Lithography*, London 1878: https://archive.org/details/grammarlithogra00richgoog
4. D. Cumming, *Handbook of Lithography*, 1904: https://archive.org/details/handbookoflithog00cummrich ; Browning, *Practical Text Book of Lithography*, 1912: https://archive.org/details/practicaltextboo00browiala (both on graining)
5. J. and E. R. Pennell, *Lithography and Lithographers* (transfer paper): https://archive.org/details/lithographylitho00penn ; a Kollwitz of 1921 catalogued as crayon and transfer: https://collections.kunstsammlungen-chemnitz.de/detail/collection/53d70778-4b98-46f6-9c36-12e6db5ac320
6. Thickness of an ink film: https://pffc-online.com/controls/308-paper-measure-ink-film
7. Offset inks, about 1 micron: https://www.dod.uni-wuppertal.de/fileadmin/_migrated/content_uploads/Offset_Printing_Inks.pdf
8. Sizes of 01, 02 and 08 from other impressions: https://www.brooklynmuseum.org/objects/23872 , https://onlinekatalog.kunsthalle-bremen.de/werk/download-pdf?id=106089 , https://www.metmuseum.org/art/collection/search/388567
9. The prints themselves: the pages in `docs/references/lithograph.json`.
