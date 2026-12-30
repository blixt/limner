# Charcoal

How a head was drawn with vine and compressed charcoal, stump and bread, what was measured on real sheets, and what `engine/media-charcoal.js` does for each step. The drawings are in `docs/references/charcoal.json`; numbers in brackets like (3) are its files. Lengths are millimetres on the sheet, L is lightness from 0 black to 100 white.

**In one sentence.** Charcoal is loose powder: the stick sets it on the tops of the paper, a finger drives it into the pits, bread takes it out again, and the picture is made by all three in turn, not by drawing alone.

## The real process, and ours

| At the table | Measured on the drawings | In our code |
|---|---|---|
| **The sheet.** Rough laid paper (Michallet, Lalanne), 483 x 635 mm and near it. | Ribs 1.20 to 1.27 mm apart, a second beat of .78. Bare paper: spread of L .4 to 1.1 below .7 mm, .2 to .7 at 3 to 6 mm. | `K.tooth` keeps eight heights in every pixel, with ribs 1.18 to 1.32 mm apart and a seam every 24 to 29 mm; after 1950 a wove block. `HANDS.*.sheet`: 340 to 490 mm wide. Tones of paper by the hand: white rag for the academy, cream for the slab, buff, tan and grey for the others. |
| **The powder.** Grains of 1 to 100 microns, no binder. On the tops it is dense, between them it is dust. | A place of L 55 that was rubbed: 1.25 .77 .60 .43 (spread of L below .7, to 1.4, to 2.8, to 5.6 mm). The same tone with the open side of the stick: 5.6 2.9 1.8 1.4. | Two stores for every pixel (`K.Powder`): the load on eight heights (a, b) and the dust between them (d). `BED` turns a wished lightness into both: `rub` says how much is dust, the rest stands on the tops. `SEEN` gives every height its own thickness, and what is thin is a little warmer than a mixture of paper and black. |
| **1. A tone over all**, with the flat of a broad stick, spread by four fingers in one go, over every contour (Cross). The first lines are rubbed with it. | Kavanagh (3): the whole sheet is toned. | `WANT` says how dark every place is meant to be: planes of the skin from the study (`S.tones`) and the light itself, stuffs and hair by their own darkness and the light on them. `BED` lays it and softens it over about a millimetre (`over`), the first contours (`U`) go in at once and are soft. |
| **2. What stands behind.** Rubbed and wiped (3) (13), or the flat of a short stick drawn up and down in 25 to 40 strokes, darkest against the lit side (5). | A flat stroke is 4.3 to 8.5 mm wide, over a depth of 35 L; ends are ragged, neighbours of uneven height. Slab L 20 to 25. Hair against it is an edge of 7.5 mm, a cheek 3.3. | `mass`: a cloud that is deep away from the lamp, with slow sweeps of the hand along the angle of its strokes; every sheet has its own clouds. `slab`: two lays. First broad pulls of 7 to 13 mm that lap by a third and more and are rubbed once, so that they close to one dark; the arm bows alike for all of them. Then ten to fifteen pressed ones, uneven along their way, where cheek, neck and hair have to come forward. A gap or two only in the outer fifth; a child gets a smaller one, never up to the edge of the sheet. `SIDE` is the tip: it rides on the tops, has lanes, one rim bites, every lane leaves the paper at a place of its own. It stops before the sitter and frays into the hair. |
| **The shades of a face.** They hang together: one mass on the side away from the light, half tones in it, and small lights and creases taken out (11). | (11): no closed dark patch stands alone in a cheek. | `joined`: on a grid of 8 px every dark that is an island, smaller than a tenth of a face, sinks to the level at which it meets a larger one; a light that is a ball (nose, chin, cheek) loses a third of what it stands out. Then no gradient is laid: `stroke` in `WANT` gives every stroke of the side of the point (2.7 by 13 mm, over it 4.1 by 19) the one tone of its middle, with ragged ends. Round the eyes the tone stays what it is. |
| **3. Strokes that stay strokes.** "Straight, parallel, slightly slanting lines that almost touch" (Fowler). | Side of the point 2.7 mm at half depth, 30 to 60 long; hatching of (15) 2.7 wide, 5.7 apart, uneven by .4. | `sheaves` (the hand of the red chalk): on a face in the slant of the hand, turned a quarter of the way to the form, and in `mass` nearly all dust, so that no row stays; along the locks in hair. On clothes `falls` gives the way: along lapel, seam, fold, outline and the length of a sleeve, turning by degrees from one to the next. |
| **4. Clothes.** | (5): a blouse in 15 to 20 strokes. (3): a coat from L 22 to 62. | A dark coat is told in two masses, dark and lit, with little between (`snap`), and the broad strokes go only where it is dark. `stuffs`: a fold is its pressed valley and the shade back from it, a few only; collars and lapels are a dark on one side of the edge and a wipe on the other; on a pale stuff nothing is thinner than the side of the point: some twelve folds, nine long edges, no seams; lace is one run of dabs along its rim, one every 6 to 8 mm, five of them or none. A string of beads on a pale stuff is one broken line, told in the order of its beads, and a few beads are told where it hangs lowest, unless it runs off the sheet. A yoke or a seam across an open chest is not drawn (`yoke`), the edge of a lapel is pressed above and lost below (`sink`), a wipe is at least 24 mm long and never lies beside a white shirt. Buttons are a dab on the shaded side and a breath of light on the other. On the shaded side coat and ground run together (`lose` in `BED`). The dark beside an edge is as deep as the stuff allows, on a white blouse it is a grey. |
| **5. Lights are taken out**: bread rolled to a point, a rag round the finger, a clean stump. | Point .8 to 1.0 mm, lifts 14 to 19 L; crumb 1.8, lifts 23; wipes in a lapel 5 to 8 x 30 to 45 with dark threads in them. | A layer of its own (`BREAD`, `LIFT`): what lies thick on the tops comes off first, the dust stays a little. Lights on the ridge of the nose, lids, lip, brow and cheek; one stroke along a lit lock; wipes along ridges, lapels and collars, in bundles with thin strokes. In the academy hand the lit hairs are lifted one by one (`wisps`), as in (8). |
| **6. The last darks**, pressed: a few accents. | Upper lid and seam .9, brow 1.9, pressed places L 15 to 22. | `likeness` from `S.face`: the upper lid one soft stroke, heaviest in the middle; the iris a rubbed disc, darker above and at its rim; the pupil a round dab, .40 of the iris, as much of it as the lid leaves; last a crumb of bread at its upper edge on the side of the lamp (`CRUMB`), the same in both eyes. Lashes are not drawn one by one. Then nostrils, the parting of the lips, corners. A nostril is one touch along its length, bowed and thin at both ends. `hair`: the hollows between locks. **The rim of the hair** is made by what crosses it: the tone itself runs out or stops short along each lock by 1 to 7 mm (`BED`, `stray`), 16 to 64 strokes start in the mass and leave it by 3 to 10 mm, and tight curls stand over the edge as turns of 2 to 4 mm (`rims`). Under a beard its shadow lies on the neck. Past 55 the lit lip of a wrinkle is lifted too. |
| **7. What is on the skin.** | | Moles, freckles and the lines of a tattoo or a paint with the point, after the last darks and before the sheet is cut. What is broad is a tone of its own from the start (`WANT`): a birthmark, a painted band, a scar left as paper. Red paint is as light as the skin it lies on, so black gives it a tone two steps darker. |
| **8. The sheet is cut and laid on its mount.** | | Three in five upright sheets show their cut edge and a thin shadow on a pale mount. Edges a little browner, no window over the sitter. |

**Whose hand** (`spec.medium.style`; else by year and seed, `SI.paperLab.handOf`):

- `mass`: one deep tone over the sheet, wiped and pressed. Kavanagh (3), Modersohn-Becker (13), Fantin-Latour (14).
- `slab`: a face of nearly bare paper before a dark slab, the clothes in a few lines. Sargent (5).
- `academy`: stumped smooth on white paper, velvet in the darks, hairs lifted with bread, the bust ends in strokes. Caldini (8) (11).
- `sketch`: open strokes with the side of the point on tinted paper. Degas (15), Kollwitz (16).

Options: `style`, `mm` (width of the sheet), `paper '#hex' | 'blue' | 'grey' | 'brown'`, `angle`, `ground` true or false (what stands behind), `edge` true or false (the cut sheet on its mount), `dress` 0 to 1 (how dark dark stuffs are laid). Nothing is ever written on the sheet.

**Whose tone it is.** The plan for skin, hair and cloth starts from the sitter's own colour (`SI.own`), never from the lamp alone: a brown face lies in the lower half of the scale on white and on brown paper, a fair one stays near the paper. On dark skin lids, nostrils and mouth are pressed harder, or they drown in the tone. A dress with a pattern is told down to its foot, for the pattern is what it is known by; a plain one may still run out into the sheet, but not before the breast is told, and coloured cloth in the light keeps a tone, or a red sari and a white one were the same drawing.

**Dark skin.** Every skin gets a window of the same height on the scale of the tool, and how dark somebody is only moves the window; below it lie hair, pupils, nostrils and the parting of the lips. The strip of lightness that a face spans is `span`, the same for all; where its middle lies follows the sitter's own colour in L* (`dark` of each hand, `windowOf`), never so low that the shade comes to the black of the stick (`FOOT`). The tone is rubbed in, closed and even, and the strokes lie over it round the form, no broader and no longer than on a fair face: long wipes across it made streaks and cut the nose in two. Features are pressed harder, or they drown. The white of the eyes is a toned grey, a little lighter than the skin round it. From two drawings that we took apart: Girodet's Belley is smooth middle dark all over (L* 20, 38, 60 at the fifth, the middle and the last twentieth of the places of the face), and only hair, coat and nostrils are darker; in Charles White's *Portrait of a Woman* (10, 25, 65) the lights go up to the bare paper on the middle of the brow, the bridge and tip of the nose, the cheek bones and the lower lip, and every plane runs evenly into the next; in his *Harvest Talk* forearms and hands are modelled as fully as the faces. Light brown skin gets its share of the window, or in the light it would be a fair one. Open strokes leave a fair face and white linen to the sheet, so `sketch` takes no brown paper for them.

**Tight curls** are one rubbed mass (`tight_`), its light side only a step or two above the dark; a turn of the wrist here and there tells what it is, round the outline and where light and dark meet (`curled`), nowhere else.

**The head in the shade** (`light: 'shroud'`): after Fantin-Latour (14) the whole sheet is a step deeper, and the dark stands in the ground too, on the side away from the lamp, where hair, cheek and collar melt into it. The face is one closed, rubbed dark (L 23 to 28), its hatching almost gone; brow, cheek and jaw are three soft planes 3 to 5 L above it; the neck is lighter by some steps under the shadow of the jaw. Grain and lifted streaks belong to the hair alone, so that one sees where it begins. Only the outline has a line. No feature reaches the medium: the planes are laid by the axis of the head, not by its form.

## Real against ours, in numbers

| | real | ours |
|---|---|---|
| L at 1, 5, 25, 50, 75, 95 % of the sheet, `mass` | Kavanagh 20 23 32 47 57 64; Modersohn 17 19 27 32 60 66 | 15 19 34 48 56 67; 15 17 39 48 55 62; a woman in white 19 25 44 60 71 77 |
| the same, `slab` | Sargent 19 23 35 70 77 80 | 16 20 42 75 82 84; 16 23 61 79 82 84; 17 23 69 85 86 87 |
| the same, `academy` | Caldini 20 27 70 85 88 90; 23 28 63 83 85 88 | 20 33 88 88 89 90; 20 27 56 72 88 89 |
| the same, `sketch` | Degas 26 32 45 50 53 57; Kollwitz 26 31 49 70 74 76 | 24 36 54 60 61 63 |
| bare paper, spread of L in four sizes | .4 to 1.1 .. .2 to .7 | .61 .48 .38 .25 (cream); .38 .41 .38 .36 (academy) |
| rubbed ground | Kavanagh 1.16 .77 .58 .43 | .85 .80 .73 .56; .81 .79 .74 .56 |
| dark coat | Kavanagh L 36: 1.71 1.55 1.56 1.59 | L 33: 1.51 1.56 1.95 2.39; L 21: 1.04 1.13 1.51 1.86 |
| slab, the middle of it | Sargent L 25 to 31, spread of the column means 1.2 to 1.5 | L 24 to 38, spread of the column means 2.8 to 6.6 |
| hair in the slab hand | L 36 to 38 | L 44 |
| colour (a, b) at L 25, 45, 75 | Sargent 3.6 7.6, 3.7 12.8, 2.3 14.4 | 3.5 7.7, 4.1 13, 2.9 14 |

All at 2.3 to 3 px to the millimetre.

## The state of keeping

The black does not fade. What time does to such a sheet is yellowing, fixative turned golden, tide marks, foxing and rubbed places. Ours has been lightly fixed and kept in a folder: cream or white paper of L 84 to 89, its darkest places at L 14 to 20, clean lights, edges a little browner over 5 to 15 mm, ribs and specks. No stains, no gloss.

## What did not work

- **One store of powder.** With a load on the tops alone every rub strengthens the tops and leaves the pits white: the ground, the coat and the beard all look like camouflage. Rubbed tone needs dust in the pits.
- **A soft map of lights** is an airbrush. Lights are tools with a path, uneven across, and they fade over a third of their length.
- **A lift that is subtracted** is hardly seen, for thick places are saturated. The load is multiplied, and what stands on the tops goes twice as fast as the dust.
- **A shape of lens for every wipe** put feathers on lapels. A wipe is as long as a hand sweeps or it is not made.
- **A dark of one strength beside every edge** wrote black letters on a white blouse, where the edge of the lace is jagged. The edge is straightened over a twentieth of a face, and the dark follows the tone of the stuff.
- **Lashes one by one** are a comb, and where the figure has them they come through as a row of dots: inside the lids (`lid_`, `lashy`) hair is seen as skin.
- **A pupil of upright strokes** is the slot of a goat. It is one round dab.
- **Strokes along the form of a cheek**, on a paper with level ribs, are cut into rows of dots, and the face looks like cracked wood. They slant, and the powder is rubbed off the ribs.
- **Strokes of the slab side by side**, each bowed in its own way, are a fence with white slits.
- **One slant for the whole coat, level rows on the arm** is a pattern laid over a silhouette. So is a way that follows every fold: it curls like the grain of wood. The field is spread over a seventh of a face.
- **Wipes on every fold** are white hooks. Only lapels and collars are wiped, where they run nearly straight.
- **A flat black oval** for a face kept back, on a light sheet, is a hole.
- **Strokes of clothes that end each at its own height** make long bars where the end of the drawing runs with the strokes. There the strokes themselves are the end.
- **Tight curls drawn out along their way** give swirls. Where hair turns every way at once nothing is drawn out, and `curls` lays them as clumps.
- **Long slanting strokes with sparks of paper over a face kept back** are hair on a face, or a bandage. So is one tone for face and neck. And bright streaks in the hair above it make a hole of the face.
- **A gradient under an even hatch** is a rendered head, whatever lies on it. One tone for a stroke, taken from its middle, did more for the faces than any change of the hatching.
- **A blurred edge of the hair** is felt cut with scissors. Displacing the tone along the lock costs one more read of a texture and gives the ragged edge by itself.
- **A nostril filled with strokes** 1 mm apart is a row of stitches.
- **Beads taken as they lie from back to front** jump from one side of the neck to the other, and the string between them is never drawn: what stays is a pendant in the air.
- **The brown window of an old mount** cut through the sitter. It is gone.
- **Ribbons with a tip of their own** are laid over what is there unless they are told to add (`blend: 'add'`), and then a stroke of charcoal makes the sheet lighter.

## What is still not right

- The head is still lit by our studio before it is drawn, and what is told of it is what the lamp shows. The academy hand shows it most: Caldini has twenty creases round an eye where we have four, and his planes turn sharper.
- Near, at 2.5 pixels to the millimetre, an eye or a hair is softer than in a photograph of the real sheet.
- Hands are smooth, and a cuff may cut them off straight.
- The hair above a face kept back is still more plainly drawn than the face under it.
- The contour is right everywhere. A real one misses, is corrected and is drawn through.
- The slab is one dark now, but a little lighter than Sargent's and its laps still count: the means of its columns differ by 3 to 7 in L (before 5 to 15), his by 1.2 to 1.5.
- Hair in the slab hand is more striped than Sargent's, whose hair is one dark mass with five lights.
- Coats have few broad wipes: Kavanagh models a sleeve with them.
- Kollwitz's compressed stick, 13 mm wide and closed at one go, is not drawn. White chalk on tinted paper, as in (2) and (15), is left to the three chalks.
- On a half length an eye is 25 pixels wide and its pupil three.

## What it costs

Whole sheets of six sitters on a busy computer, `tools/cost.cjs --base 807d78d4`, the version before the study against this one:

| | before | now |
|---|---|---|
| processor seconds a sheet, two runs (load 38 and 52) | 1.99, 1.88 | 2.28, 2.24 |
| clock a sheet | 1450, 1354 ms | 1614, 1631 ms |

The second round (eyes, slab, clothes, dark skin; 28 December) against the first, six sitters: 2.17 before, 2.21 processor seconds now; 1662 and 1748 ms on the clock at a load of 32, which is within the scatter of the measurement.

The third round (strokes of one tone, shades that hang together, rims of hair, face kept back; 28 December) against the second, six sitters at a load of 54: 2.35 before, 2.24 processor seconds now; 1756 and 1626 ms on the clock. Nothing dearer; the difference is within the scatter.

So a sheet has become 15 to 19 % dearer than it was before the study, and the rule that nothing gets dearer is not kept. By function (`tools/stages.cjs`): the medium takes about 410 ms of 1720, and 330 to 420 of these are the study (what each thing is 190, light on the planes 65, folds 90, hair 30). The code of this file is 11 ms, that of the borrowed hand 11, the graphics card's part is the same as before. A saving has to be made in the study, where every medium that uses it gains.

## The pots

`SI.pots.of.charcoal`: charcoal, loose and pressed, and the sheet. White chalk is used for clay, ash and white paint on a skin and for nothing else.

| What there was | Where and when | In a picture today | Source |
|---|---|---|---|
| Charcoal of vine or willow | always, but it falls off: drawings that were kept as pictures begin with the fixatives of the 1800s | `#342925`, pressed `#2a221f`, on warm paper | (1), (3), (7) |
| Pressed sticks, charcoal powder with a binder: blacker, harder to rub out | not before the middle of the 1800s | the academy's `#2d2c2b`, `#252423` | https://en.wikipedia.org/wiki/Charcoal_(art) , https://cameo.mfa.org/wiki/Charcoal_crayon |
| Laid paper, cream to buff; grey, brown and blue by name | | seven sheets and more | (6), (8) |

The style begins in 1850, so both sticks are there in all its years.

**How fine.** The edge of a broken stick gives about .5 mm, its side 10 to 25 mm. No pattern finer than that: a figured dress is told by its large darks and lights.

## Sources

1. A. K. Cross, *Light and Shade, with Chapters on Charcoal, Pencil, and Brush Drawing* (1897): the short stub laid flat, the finger over all contours, bread rolled to a point, fixative: https://archive.org/details/cu31924032652434
2. F. Fowler, *Drawing in Charcoal and Crayon*: lines that almost touch, the inch of the stump, half tones dragged from the shadow: https://www.gutenberg.org/ebooks/69012
3. K. Robert, *Charcoal Drawing Without a Master* (1880): one tone rubbed in one go, soiled bread for half lights: https://archive.org/details/charcoaldrawingw00karl
4. H. Speed, *The Practice and Science of Drawing*: https://www.gutenberg.org/ebooks/14264
5. H. K. Stratis, "A Technical Investigation of Odilon Redon's Pastels and Noirs" (1995), on resins and papers that turned: https://cool.culturalheritage.org/coolaic/sg/bpg/annual/v14/bpga14-08.pdf
6. The Morgan on Sargent's portrait of Schelling, a Michallet sheet (read as an extract): https://www.themorgan.org/drawings/item/143204 ; Art UK on his charcoal portraits (extract): https://artuk.org/discover/stories/john-singer-sargents-charcoal-portraits-the-fleeting-expression-of-the-moment
7. Tate, Charcoal: https://www.tate.org.uk/art/art-terms/c/charcoal ; sizes of sticks: https://www.dickblick.com/products/coates-premium-artists-willow-charcoal/
8. The drawings, page by page, in `docs/references/charcoal.json`
9. A.-L. Girodet, *Jean-Baptiste Belley*, about 1797, black chalk, stump and white, Art Institute of Chicago: https://www.artic.edu/artworks/44272
10. Charles White, *Portrait of a Woman*, 1950, charcoal, wiped, erased and scratched, on tan paper, Art Institute of Chicago: https://www.artic.edu/artworks/117417
11. Charles White, *Harvest Talk*, 1953, charcoal and graphite, wiped and erased, Art Institute of Chicago: https://www.artic.edu/artworks/111810

Pressures, the number of strokes of a slab and the share of dust are ours, by eye and by trial. We found no published roughness of these papers in microns.
