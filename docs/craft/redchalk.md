# Red chalk

How a portrait was drawn with sanguine on laid paper, what was measured on real sheets, and what `engine/media-redchalk.js` does for each step. The drawings named here are in `docs/references/redchalk.json`; numbers in brackets like (2) are its files.

**In one sentence.** Warm red grain stands on the ribs and clots of a pale sheet, laid broad and in one connected shade, and the light is the open paper: nothing is ever wiped out and, on a pale sheet, no white is laid on.

## The real process, and ours

| At the table | Measured on the drawings | In our code |
|---|---|---|
| **The sheet.** Rag paper from a mould of wires, sized and pressed. The wires leave ribs, the wires that hold them leave a seam every thumb's breadth. | Ribs 1.08 to 1.51 mm apart (Greuze (7) 1.13, (2) 1.51; Schmutzer 1.12 and 1.48; Maratti 1.46), seams 28 mm. On bare paper they hardly show (.1 to .6 L*), in the shades they do (.4 to 4.7): it is the chalk that makes them visible. Sheet L 75 to 90, C 11 to 21. | `SHEET`: clots of the felt of .115 to .165 mm, ribs, fibres, and seams of their own depth (on many sheets hardly there). `K.tooth` keeps eight heights in every pixel. Cream to buff; one in nine of the broad hands is toned grey or buff. After 1930 a drawing block without ribs. |
| **How large.** Before 1600 a hand's breadth, 110 to 200 mm; in the 1600s 200 to 260; heads after a cast or a model in the academies of the 1700s 300 to 460, near life size. | Head with hair .55 to .8 of the height. | `HANDS.*.face`: the face is 68 to 112, 100 to 150, 135 to 195 or 165 to 215 mm high by the hand, and the sheet follows (115 to 440 mm). A small head is drawn with a finer point (`fine`). |
| **The stick.** A clay stone coloured by hematite, sawn, held in a brass holder and cut with a knife; no two pits have one red. | Thin it is orange (hue 60), laid it is brick (50), pressed it cakes to a smooth, darker, duller skin (40 to 45). Seven sticks were measured from thin to pressed. | `STICKS`, each with four colours: thin, laid, pressed, and its dust. `SEEN` gives each of the eight heights of a pixel its own thickness and colour and only then mixes them. |
| **The dust.** A little falls or is dragged into the hollows. | Hollows in a shade: C 20 to 25 where the bare sheet is C 11 to 17, but only 2 to 6 L* darker. Without dust a half tone would have C 13 to 20; the real ones have 20 to 36. | Every stroke leaves dust as well as grain (`film`), and a sleeve carries a little of it round the shades (`haze`). |
| **1. A light contour**, searched, said again beside itself. | 1.0 to 1.7 mm wide, .3 to .6 on small sheets; 2 to 4 lines, 1 to 4 mm apart. | `draw`: the outlines of the study (`S.outline`, `S.pulls`) as pulls of 16 to 72 mm that lap over each other, a breath thin and grained where the light strikes, pressed on the other side, lost where the wall is as dark as the edge or light meets light; the breadth follows the pressure (.46 to 1.2 of the stick). A third to a whole of them are said again beside themselves, 1.5 to 3 mm off. The small ripples of a seam are straightened over 8 mm of the life size (`plain`), corners kept: with every ripple in it a contour looks like seaweed. It is laid late in our order, which cannot be seen: chalk on chalk only adds. |
| **2. The shade as one mass**, with the flat of the stick through cheek, neck, hair and wall. | Half way tone L 59 to 72; share of the sheet darker than that .02 to .5. | What is seen comes from the study (`S.tones(5)`: a light that was planned for the head). `fieldOf` makes chalk of it: five steps with a short passage between them (`STEP`), a breath of tone on all that does not look straight into the light, bare paper on the highest places only. A dark that lies by itself in the light (a sunken cheek) is told at half strength (`islands`), on a face nothing but mouth, nostrils and lids is as dark as the pit under the jaw, the edge of the jaw keeps a rim of light and throws its shade on the neck. Clothes bring a little of their own colour (`dress`). `MASS` lays it with the flat of the stick: it touches the highest of the paper and has a slant. |
| **3. Sheaves of strokes round the form**, a second set 30 to 45 degrees across in the depth: lozenges, never squares (Jombert). | Lit skin .4 to .6 mm wide, 1.3 to 1.8 apart, 6 to 12 long; shade 1.4 to 2. | `sheaves`: a handful of strokes from one place of the wrist, set down in the dark and lifted into the light. Their way is the study's (`S.form.way`: across the forehead, down the wall of the nose, round the chin), and where it turns sharply another plane begins and the hand lifts. The second set goes 25 to 40 degrees across in the depth. The last set (`home`) is the edge of the stick, under the jaw, inside a collar, behind the neck, under a brim; on stuffs it runs twice as long and freer, or the rows lie like tiles. |
| **4. The stump**, or a finger, here and there (Rome, Bologna: everywhere). | The grain sinks from 6.6 to 12.4 L* (academy) to 2.6 to 5 (stumped). | `P.rub`: academy .08, soft .78, small sheets .55, with what grain is left (`keep`). |
| **5. Hair.** The big shade first, then long pulls that part and meet again, pressed where one lock dives under the next; lights are paper; a few loose loops at the outline. | Pulls 1 to 2 mm wide; even the darkest hair of (2) has pinpricks of paper in it, L 41 to 50. | The locks are the study's (`S.hair.masses[].locks`), back to front: each opens the mass along its belly and closes it on the side away from the lamp (`lay`), gets two to nine pulls that part and meet, and is pressed with the edge of the stick where it dives under the next. Hollows, hairline, wings of a wig and the outline are lines, found and lost; four to eight long hairs leave from inside a lock. `curls`: tight curls as clumps of unequal size, light on top, a nearly solid dark below, single hairs at the outline. Side rolls are cylinders with a line at each rim. |
| **6. The likeness with the point.** Lid, iris, slit of the mouth, nostrils: pressed, few. | An eye is 12 to 30 strokes; the light in it is a wedge of open paper, in half of the heads there is none. | `likeness`, from `S.face`: the underside of the nose is one mass with the nostrils pressed into it, the upper lip a tone, the parting of the lips a line of changing pressure, a short dark under the lower lip, the iris hatched across with a pressed pupil and an open glint, each hair of a brow a short pull. `FEATURE` says how broad and how hard each line is. Moles and freckles come with the point, a birthmark is a place of darker skin in the tones. |
| **7. The wall** beside the head, darkest next to it, with a ragged end; often on both sides, often none. | 2.3 to 3.9 mm wide, 4.7 to 8.2 apart, 29 to 43 degrees, 40 to 80 mm long. | `wallOf` thinks it as a cloud first: deepest close to the side in shade, thin before the lit one, falling off with the distance from the head. A broad grain under it, `sheaves` that fan and lap over each other, a second set across in the darkest third. One in ten draws with the left hand. |
| **8. The clothes**: a contour, a dozen broad strokes, then stop. Lace is written, not copied. | The lower third of the sheet is mostly bare. | `finishOf` lets the drawing run out raggedly below the collar, later round hands. From `S.cloth`: a fold is its pressed valley and short strokes back from it; of a ruff a stretch of pipes is told with dark mouths, then only hinted; lace is the darks behind it, a few flowers and broken bits of its edge; beads and buttons a bent stroke on the side in shade. Hands from `S.hands`: the wedges between the fingers first and darkest, then each finger, then a few strokes round it. Of a table: the edge the arms lie on and the shade under them. |
| **White**, only on a toned sheet, rubbed and hatched over 1 to 4 % of it. | Bloemaert (17): forehead, nose, lid, chin. | `WHITE`: rubbed in softly at six places of the head and on the ridges of the largest folds, only where hardly any red lies, fading over .04 to .17 of the height of the face; up to eight pressed touches in it, never across an edge. The toned sheet has dark and light fibres of about 2 mm, one to two of each to a square centimetre. |

**Whose hand.** `spec.medium.style`: `academy` (France, 1715 to 1800: broad, grained, a wall), `hatched` (Schmutzer in Vienna: strokes round the form in order), `soft` (Rome, Bologna, 1580 to 1780: stumped, curved strokes on it), `line` (1500 to 1620 and small sheets at any time: a sharp point, a film under it). `SI.paperLab.handOf` chooses by the year and the seed.

Options: `style`, `mm` (width of the sheet), `col '#hex'` (the stick), `paper '#hex' | 'blue' | 'brown' | 'wove'`, `angle`, `ground` true or false (the wall), `edge` true or false (the cut sheet on its mount), `white`, `dress` 0 to 1.

**Whose tone it is.** Red chalk ends half way to black, so the whole scale has to fit in: the mean tone of the skin, the hair and every stuff is measured once the light is planned, and moved to what its own colour asks for (`SI.own.key`), black hair and black cloth to the darkest the stick gives, so that they still lie below a brown face. A brown face never goes that far: closed up, it loses the planes that make it one. A light brown one keeps a breath of chalk in the light as well.

**Dark skin.** Every skin gets a window of the same height on the scale of the tool, and how dark somebody is only moves the window; below it lie hair, pupils, nostrils and the parting of the lips. The planes run evenly from the lit bones into the shade, without steps, over about six tenths of what the stick can do, and are then moved down together (`foot` of `SI.own.key`; `fieldOf` keeps how far as `lift`). That own tone is rubbed in under everything and closed with the stump, and the sheaves over it are asked for the form alone, without the lift: told of the whole tone they closed cheek and beard into one patch and left the lights as bare as paper. Long streaks of the flat stick are held back on a dark face, they would cut through its form. The white of an eye is as dark as it is itself by the same scale, and the edge of the jaw stands light against a pressed neck. The red ends at L 30 to 34 and the face lies near 60, so the black hair beside it is some ten steps darker and no more.

**The head in the shade** (`light: 'shroud'`): a lost profile. The face is one grained shade with about a third of the scale inside it (.21 to .56 measured), its sheaves go straight through at the slant of the hand (strokes round the form would tell where the features are), and beside cheekbone and jaw the wall thins out towards the paper over the last .16 of the height of the face, so that the head stands against light and sinks into the dark behind. Hair and queue are quiet. No feature is drawn, because none reaches the medium.

## Real against ours, in numbers

Our sheet at 1024 px has 2.3 to 7.9 px to the millimetre. All pictures were brought to the same scale before measuring.

| | real | ours |
|---|---|---|
| sheet L, C | 75 to 90, 11 to 21 | 84 to 90, 13 to 17 |
| half way tone L, C, hue | 59 to 72, 20 to 36, 51 to 61 | 65, 28, 51 (crimson); 67, 29, 55 (brick); 63, 26, 59 (brown) |
| darkest 1 % L | academy 31 to 41, others 40 to 57 | academy 36 to 41, hatched 41 to 44, line 48 to 52, soft 41 to 48 |
| share of the sheet below L 55 | Greuze (2) 9 %, Maratti 6 %, Tanzio 2 %, old man .6 % | 2 to 7 %, dark skin 8 to 9 %, a toned sheet 12 % |
| share of the sheet more than 25 L* below the paper | academy 9 to 45 %, soft and line 1 to 4 % | academy 5 to 23 %, soft and line 4 to 19 % |
| grain at a middling tone (rms L* below .5 mm) | academy 6.6 to 12.4, soft 2.6 to 4.5 | academy 6.6 to 7.1, soft 5.3, line 8.7 |
| size of the grain at our scale | .24 to .50 mm | .33 to .67 mm, longest along the ribs |
| ribs in a shade | .4 to 4.7 L* | 1.9 to 3.4 |
| bare paper, rms L* below 2 mm | .76 to 3.2, mostly 1.3 to 1.8 | .7 to 1.3 |
| dust in the hollows L, C | 80, 23 (2); 84, 20 (7) | 84, 17; 81, 22 |

## The state of keeping

The red is an earth and has kept its colour. What suffered is the sheet, and sometimes the surface is rubbed. Ours is a sheet from a good collection: pale, sharp in the grain, with dark accents. It keeps what belongs to an old sheet: edges cut by hand, a little out of true, on a pale mount with a thin shadow; a rim that is browner on one or two of its sides, in clouds; fibres, specks and two to four weak stains, away from the head; one to four smudges of orange dust low down where the hand rested; now and then a collector's line of brown ink, .5 mm, ruled side by side so that its corners shoot over. No foxing, no window of an old mount, no fold, nothing across the face, nothing that can be read.

## What our first maker did wrong, and what did not work

It was brown on brown (sheet L 57, C 25), a smooth tint like an airbrush with beaded threads of .3 mm on top, a burnt window in the sheet, white rows on linen, a round photographic eye. On the way to this one:

- **Grain made of single points of paper** looks like sand, or like a lithograph. Clots a sixth of a millimetre wide catch the chalk; the ribs then have to be strong or nobody sees them.
- **Hair pressed to the bottom** looks like felt pen. Real darks are broad and grained; two pulls on top of each other close it soon enough.
- **Following every edge the model has** gives glyphs in lace and wire round every lock. Lace is told by its holes and a few flowers, and only the strong folds are drawn.
- **One sheaf angle turned fully round the form** put a beard of strokes on a child's jaw: a child and a woman get flatter strokes and more stump.
- **The shade as our lamp gives it**, filled with strokes at one angle, is a picture of a render: the jaw is lost, the face runs into neck and hair. The light has to be thought again, and every plane needs its own direction.
- **Masks of anatomy alone** (a painted shade for nose, lip and socket without the light under it) made a snout. They only lean on what the light already says.
- **A light side of bare paper** is a mask. Greuze leaves only the planes bare that look straight into the light. But the same half tones on a small woman's face, with a hard point, are a beard: women and children get about half of them.
- **Ribbons of hair without strokes across their borders** look like folded cloth; wedges without grain like commas.
- **Clumps of tight curls with full light and shade** are popcorn; their contrast is lowered.
- **Tufts wherever a stuff was busy** put thorns on lapels, buttons and trims, and once something like letters. Fur is asked for by its kind now.
- **Our own finders** of contours, locks, folds and mouths, made for this medium alone, gave a mask of a face, stuck-on half circles in the hair and lace like glyphs. They are gone; everything is read from the study now, and what is wrong there is mended there.
- **The five steps of the study taken as they come** put a black patch on a sunken cheek and left all that is lit bare, like a mask. Isolated darks are weakened and the light side has a breath of tone.
- **Strokes round the form on a face that is kept back** swirl like the grain of wood. There the hand keeps one slant.
- **Offsets as a wave along a pull** make every contour wobble. A pull is nearly true; it is the second one that lies beside it.
- **Paper and chalk mixed by amount** is never orange. Colour has to come from thickness, height by height.

## What is still not right

- A real contour is searched with the whole arm: it misses, and is corrected. Ours drifts beside itself, but the last line is always right.
- Greuze models a lit cheek in five or six halftones that melt into each other; ours has two or three, and a fair face in the open light is still emptier than his.
- Only the darkest academy heads reach the share of deep dark that Greuze and Schmutzer have (20 to 35 % below L 55); ours stay at 12 % at most.
- A ruff seen from the front, with three rows of pipes, is still regular; the study draws every pipe of one size.
- The pupil and iris are a few pixels wide on a half length, and there they look ruled.
- The hollows of a lace cap are spread evenly; two kinds of lace look alike.
- The faces are the library's: calm, narrow, often with the same nose. Real heads look up, frown and open their mouths.
- Traces of black chalk under the red, offsets from a facing sheet, and studies of a hand or an ear beside the head are not drawn.

## What it costs

Whole sheets on a busy computer (load 40 to 60), `tools/cost.cjs --base e591113`, the version before the study against this one:

| | before | now |
|---|---|---|
| eight sitters, processor seconds a sheet, two runs | 1.94, 2.23 | 2.19, 2.55 |
| eight sitters, clock a sheet | 1407, 1636 ms | 1563, 1850 ms |
| four of them, processor seconds, three runs | 2.11, 2.06, 1.89 | 2.13, 2.11, 2.17 |
| four of them, clock | 1570, 1522, 1412 ms | 1593, 1551, 1583 ms |

So a sheet has become 13 to 14 % dearer on eight sitters, 6 % on the four, and the rule that nothing gets dearer is not kept. By function (`tools/stages.cjs`, eight sitters): the medium takes 375 ms where it took 260. The code of this file is 45 ms, 20 less than before; the study's core (`study.js`) is 156 ms of script where the old finders in `draw.js` were 90, and its parts for hair, cloth and hands are 50 more. What is dear there: `trace` (45), `things` (35), `tidy` (15). A saving has to be made in the study, where every medium that uses it gains.

## The pots

`SI.pots.of.redchalk`: one stick as it was dug, thin, laid and pressed, and the sheet; white only where the sheet is toned.

| What there was | Where and when | In a picture today | Source |
|---|---|---|---|
| Red chalk, haematite in clay | Italy from the late 1400s, France above all in the 1700s, everywhere since | seven stones, from orange `#c46f48` to violet `#855a46` | (1), (4) |
| White chalk | on toned paper only | `#f3eee2` | (3) |
| Laid paper, cream or buff; toned now and then; blue on request | always | eight sheets, four toned ones | (5) |

Was never there: black. The darkest that the stone gives is a brown of L 30 to 34, so a black dress is a dark red one. Laid broad with the grain of the sheet between, that dress looks lighter and browner than a pressed line beside it: it is the same stick.

**How fine.** With a sharpened point .3 to .6 mm, as a rule 1 to 2.4 mm. No tone smoother than the stump leaves it.

## Sources

1. K. Krämer and others, red chalk drawings from the workshop of Piranesi, *Heritage Science* 9:112 (2021), with the composition of the stone, its grains, and its colour dry, rubbed and wet: https://publikationen.bibliothek.kit.edu/1000137727/127146083
2. *Encyclopédie*, "Dessein" (1754): the holder, the wrist, the order of work: https://fr.wikisource.org/wiki/L%E2%80%99Encyclop%C3%A9die/1re_%C3%A9dition/DESSEIN ; on the holder also https://www.getty.edu/publications/artists-things/things/crayon/
3. Ch.-A. Jombert, *Méthode pour apprendre le dessein* (1755), English extracts: lozenges, graining, hatching, stumping, and that bread does not take red chalk out: https://studydrawing.pages.dev/book/jombert-method-learning-drawing/jombert-method-page-70
4. Armenini, Borghini and Vasari on red chalk, collected at https://arspictoria.com/techniques/drawing-with-chalks/ and https://arspictoria.com/materials-and-tools/natural-drawing-chalks-fabricated-crayons/
5. The drawings: Cleveland Museum of Art and The Metropolitan Museum of Art, all CC0, page by page in `docs/references/redchalk.json`

Widths of single fine lines and all pressures are ours, by eye and by trial; we found no published height of the ribs in microns.
