# Three chalks on toned paper

How a head was drawn with black, red and white chalk on blue or buff paper, what was measured on real sheets, and what `engine/media-chalks.js` (the sheet, the clothes, the order of work) and `engine/media-chalks-head.js` (the way of the hand over a face, eyes, mouth, ears, hair) do for each step. The drawings are in `docs/references/chalks.json`; numbers in brackets like (11) are its files.

**In one sentence.** The paper is the half-tint: white climbs above it, black and red go below it, and wide stretches stay untouched.

## The real process, and ours

| At the table | Measured on the drawings | In our code |
|---|---|---|
| **The sheet.** Rag paper that has its colour from its rags. Blue and white ones were beaten together, red threads are in almost every blue sheet. Brown was sponged on with soot water. A rather light tint was thought best. | L 52 to 73, C 4 to 25, never as pale as a white sheet. In a square centimetre of (13): 117 dark fibres, 36 red-brown, 114 pale, .3 to .4 mm long and .07 to .12 wide. Wires every 1.1 to 1.5 mm, but on the bare sheet they show by only .1 to .4 L*. | `RAGS`: ten sheets (blue, blue gone greenish, buff, tan, oatmeal, grey), each with its darker and its paler rag, and how often from 1500, 1700, 1800, 1860. `RAG` draws the pulp as single bent fibres, dark and pale, most of them a little along one lie; the pulp between them is nearly even. A pixel of a small sheet is as wide as a fibre and shows each one, on a sheet of life size they run together (`near`). `K.bits` strews the fibres that are counted, with a few long bent ones and three to twelve husks. One blue sheet in four has a strip along one edge that kept half more of its blue, where a frame covered it. The cut edge wavers, and one corner has been handled and is a little round (`EDGE`). |
| **Its tooth.** Beaten rag, felted by hand. | Islands of chalk .11 to .19 mm, holes .10 to .27; half of a grained place is neither bare nor full. | `FELT` through `K.tooth`: lumps of .075 and .13 to .19 mm and of half a millimetre, the wires hardly to be felt. Eight heights in every pixel. |
| **How large.** Greuze, Richardson and Liotard drew at the size of life; Leoni and Watteau small. | Hairline to chin 175 to 182 mm; sheets of 153 to 530 mm; the head .40 to .59 of the height. | `HANDS.*.face`: 146 to 182, 90 to 140 or 60 to 96 mm by the hand, and the sheet follows (150 to 460 mm). Who draws small takes a sharper point (`fine`). |
| **The sticks.** Black is a soft slate, red is hematite, white is steatite. A big blunt stick, sharpened as little as possible: its side gives a band, its worn edge "the finest lines". | Single covered spots: black L 17 to 20, red `#92553c` to `#a86839`, white L 77 to 82. | `BLACK`, `REDS`, `WHITE`, `COLD`: each laid and pressed. Three powders (`K.Powder`) over one sheet. `SEEN` gives each of the eight heights of a pixel its own red, then black, then white, thin or thick, and only then mixes them. |
| **1. The masses of shade**, grained with the side of the stick, or closed with the stump (rolled paper), one connected shape. | Dark stuffs: contrast .9 .8 .8 .9 .8 L* at .3 to 4.8 mm. Black over tan is cooler than the tan (b 4 lower for 12 L*). | `plan` takes the light the study has planned for the skin, plane by plane (`S.tones(5).raw`, no threshold on a brightness), and the shade of the clothes (`S.cloth.lay`), and turns them into demands with a gap between them that stays paper (`bare`). `BED` lays the black with the side of the stick. The stump is a demand of its own: on a face it has three steps, firm where the light turns fast and lost where it turns slowly (`film`), and is about a third of what the strokes over it are; on a coat it dies away with the distance from the head, holds in some places and goes over an outline in others. Over the root of the nose and under the bone of the brow the sheet stays (`root`), so that two sockets are never one bar. |
| **2. Red where blood is near the skin**, and nowhere else. | Pale skin: 0 to 3 % of a face is redder than the sheet by 5 or more, but lips, lids and nostrils by 5 to 10. A covered face (14): 27 %. | By places of the standard head (`WARM`: cheek, tip and wings of the nose, lids, inner corner, chin), more where the light turns into shade, and as open pulls round the cheek bone, over the brow, on the chin. An arm that is in its swing does not stop at the edge of the skin: here and there red and black go on a few millimetres over ear, hair and collar (`spill`). Only `covered` rubs red under the whole face (`flesh`, `even`). Red stuffs and brown hair get it too (`rosy`), in handfuls and not as a fill. |
| **3. A few fat hatches over the bed.** Shading by hatching alone, "like prints", was bad taste. | 1.6 to 2.3 mm wide, 5 to 7 apart, 20 to 45 long. | On a face the strokes follow its form: `flowOf` unrolls the standard head and mixes the habits of a hand, each strong in its own place: round the orbit, down the wall of the nose and round its wing, from under the eye out over the cheek bone and in arcs down to the jaw, up and down on the lips, round the chin, over the skull on the forehead. A stroke is .5 to 2 mm wide. On clothes they come in handfuls of three to eight, each turned 10 to 35 degrees from the one beside it and bent along the fold (`set`); about half of a coat stays open (`worked`), unless the stuff is dark. |
| **4. The hair.** | A bed, red under it if it is brown, blunt pulls 1 to 2.5 mm wide, a few pressed places where a lock turns under; paper is its sheen. A wig is paper, white curls and a soft hollow. | `hair`: first the side of the stick along the locks and a little past the outline. Then lock by lock a sheaf of five to twelve thin strokes that start together, cross, and close up on the dark side; hardly one runs the whole length, and the crest stays open. The hollows between the locks soft and then with the point; not more than ten places pressed home, where one lock goes under another. White on a crest is two or three thin lines, never broader than the lock, and it lies on a few locks side by side: between those groups the crest is the sheet. White hair is the sheet with a soft grey in its hollows. A white moustache is one hanging mass. Tight curls (`coils`): a hand that turns on the spot and wanders, over a dark grained bed, closest where the head turns from the light. Short hair (`briefOf`) is a rubbed mass with few long strokes: every hair by itself makes a pelt. |
| **5. The contours**, searched, said twice. | A coat of (12) is some 35 lines, 1.3 mm wide, in pairs 2 to 3 mm apart. | `figure`: long pulls, said again beside themselves (`again`), broader and pressed on the side in shade, lost where light meets light or the wall is as dark. |
| **6. The clothes.** | A fold is a wedge with its deepest place at the cause. | The wedge of every fold is in the bed (`lay.wedge`), the strokes swell into it, its valley is drawn and up to nine places are pressed home. White on linen where the light is highest. A ruff is told by the free edge of every lap, an S that leans over to the next, by the wedge under it, deepest at the throat, by the pleats that run to the neck and by whites down the laps; a third of it is only hinted at. A slash is one pressed lip and one or two crisp whites in it. A knot is pinched at its top and opens. Buttons are loose rounds with a soft shade. A string of beads lies on skin or it is let go. Lace by its holes and scraps of its edge. Red only on red stuffs, and never on a coat drawn with lines. |
| **7. White on the lights.** It cannot be stumped: it stays as crisp crumbs. | The lit forehead stands 6 to 8 L* over the sheet, pressed touches 15 to 25. .15 to .39 of a face in the finished manners, .07 or less in the others. | A thin veil on the lit planes, then short pulls round the form (`white`), then five to ten pressed touches (`touches`): the ridge of the nose gets its light only from these, two or three short ones, and never as a stripe. The white ends where strokes end: a lit plane has an edge and is no glow. The neck stands back and gets hardly any. A head seen from the side is lit on its bones, whatever the lamp does (`LIT`: forehead, cheek bone, chin). |
| **8. The last blacks**: pupils, nostrils, the line of the lips, under the chin, the deepest folds. | The darkest 1 % of a sheet L 28 to 34. | `likeness`, from `S.face`. An eye is made of its parts in the order a hand makes them (`eyes`): the fold in black and red, the edge of the upper lid in two strokes, heaviest over the iris, with red beside it, the iris as a ring that is dark above and open below, the pupil by itself, red in the corner, of the lower lid a few pieces with a light ledge above them, pouches by age, and from the side a wedge instead of an almond. The spark is the sheet; a crumb of white stands in fewer than one of three. The line of the mouth has three pressures and nearly nothing between, the lips are strokes across it without an outline (`mouth`). The underside of the nose is one soft shade, a nostril is pressed above and opens below. `last`: up to fourteen short pulls near the head where neck, collar and hair go into the dark, pressed and never rubbed. |
| **The wall**: one or two patches of hatching beside the head, often none. | | In one sheet of three to one of two, by the hand, and hardly ever behind a drawing of lines. `wallOf` on the side the light does not come from, and of it only one or two loose places (`places`): beside the cheek in shade, and lower behind a shoulder. Handfuls that turn, over hardly any film. |

**Whose hand.** `spec.medium.style`: `stump` (Greuze: closed shades, red accents, much white, life size), `line` (Liotard, Richardson: lines and bare paper), `mingled` (Leoni, Watteau: small, red and black hatched into each other), `covered` (Coypel, Vouet: the flesh rubbed with red and white, black last). `lib/draughtsmen.cjs` chooses by country and year, else `SI.paperLab.handOf` by the year and the seed. The names of before (`three`, `sketch`, `finish`) are still understood.

Options: `style`, `mm` (width of the sheet), `tint` (`buff`, `bluegrey`, `greige`, `grey`, `brown`, `greygreen`), `col '#hex'` (the sheet), `red` and `white` 0 to 1.5, `angle`, `ground` true or false (the wall), `edge` true or false (the cut sheet on its mount), `dress` 0 to 1.

**Whose tone it is.** Hair and every stuff are as dark on the sheet as they are themselves, measured against the paper: how much black each of them has is measured once the light is planned, and moved to what its own colour asks for (`SI.own.key`), and the rubbed bed goes the same way. So a black plait stays darker than the brow beside it and a white shift takes no black at all on a toned sheet. After the stump, black hair and black cloth get a second bed of the black stick, pressed until the grain is nearly shut; without it they came out as dark grey wool. A red cloth is told by the red stick in every hand: it brings most of the tone, and black only what is still missing, so that a red jersey is not one with a black coat. Blue, green and yellow have no stick here: such stuffs are told by how dark they are. On a blue or a grey sheet bare paper is no skin, so a fair face there gets a thin red under all of it and a thin white over its lit planes; without them it was as blue as the wall.

**Dark skin.** From Lancret (20): red and black beside each other over the whole face, the lights are paper, hardly any white. `plan` takes how dark the skin is by itself (`dusk`, `ebon` for the darkest), keeps the study's planes as they are, lays the red as a broad grained tone under all and the black over it as deep as the plane lies, with a thin film of black for how dark he is and most of it for the form, so that the darkest face runs over as many steps as a fair one; forehead, cheek bone, the tip of the nose and the lip are left to the paper and the red, on a blue sheet mostly to the red, for bare blue paper on brown skin is ash; the ridge of the nose is skin between two lights, not a stripe. The hatches keep more to the slant of the hand (`follow` .32) than on pale skin, for a comb of lines round a cheek is a banknote. The features are the only pressed blacks. The hair is darker than the skin by its bed. A light brown skin counts as brown already: on a tan sheet with white all over its lights it was that of a fair man.

**The head in the shade** (`light: 'shroud'`): built like any other shade, of open strokes laid over each other: broad ones round the skull and down the neck, a second set across, a third where it is deepest, a few in red, a few that run over hair and face alike; the hair goes its own way over the darkest bed. They follow the round of the skull (`S.form.way`) and never the features: strokes that go round eyes and nose give a hidden head a face, even when nothing else does. No feature reaches the medium, and no jewel at an ear. On the side of the lamp two or three crisp pulls of white stand on the ground beside cheek and neck (`edgeLight`), in one sheet of three none. No rim of light goes round it. The ground is always there in loose handfuls. (The veil that `B.veil` lays over a hidden face must not be added here: it lifts the whole head to one tone.)

**Marks on the skin.** A birthmark is a place of darker skin in the demands (`SI.marks.tone`), moles and freckles are set with the red point after the likeness (`SI.drawing.marks`).

## Real against ours, in numbers

Every sheet at 4 pixels to the millimetre. L* at 1, 5, 50 and 95 % of the sheet; the contrast is the rms of L* between scales of .25, .5, 1, 2 and 4 mm.

| | L 1 % | 5 % | 50 % | 95 % | contrast |
|---|---|---|---|---|---|
| Greuze (11) | 31 | 36 | 60 | 73 | 1.9 1.2 1.4 1.5 1.8 |
| Liotard (12) | 33 | 45 | 58 | 65 | .9 .8 1.2 1.4 1.7 |
| Leoni (13) | 32 | 43 | 57 | 65 | 2.4 1.2 1.4 1.8 2.3 |
| Coypel (14) | 30 | 37 | 50 | 60 | 1.7 1.0 1.2 1.4 1.8 |
| Richardson (17) | 34 | 44 | 58 | 65 | 3.2 1.2 1.0 1.0 1.1 |
| ours, stump (two sitters) | 27, 33 | 35, 43 | 57, 58 | 60, 73 | .5 to .7, .5 to .6, .9, 1.2 to 1.3, 1.3 to 1.8 |
| ours, line (two) | 38, 41 | 49, 53 | 57 | 60, 64 | .5 to .6, .5, .7, .8 to .9, .9 to 1.1 |
| ours, mingled (three) | 22 to 30 | 31 to 41 | 54 to 62 | 62 to 68 | 1.7 to 2.5, 1.0 to 1.3, 1.2 to 1.4, 1.6 to 1.8, 2.0 to 2.1 |
| ours, covered (three) | 31 to 47 | 44 to 59 | 61 to 65 | 75 to 78 | .4 to 2.1, .4 to 1.1, .6 to 1.4, .9 to 1.8, 1.2 to 2.2 |

The bare sheet by itself, as the spread of L* in a band of .7 pixels of the photograph: Leoni (13) 1.55, Richardson (17) 1.70, Coypel (14) 1.00, Liotard (12) .83, Greuze (11) .78; ours 1.5 on the small blue sheet, 1.3 on the small buff one, .6 to .7 on sheets of life size.

The finest contrast of our life-size sheets is low because one of our pixels is a third to nearly half a millimetre there; the single grain of the paper is lost in it. At 2 to 4 mm the small sheets are as strong as the real ones; a figure with hands on a large sheet, whose head is small in it, is a third to a half weaker.

## The state of keeping

Ours is a sheet that stayed in a portfolio: the blue is blue, though not the blue of the first day; the white is crisp and not blackened; the blacks are deep. It keeps the knots and husks of the pulp, faint clouds, an edge cut by hand a little out of true with one tired corner, and a rim that is browner on one or two sides. No foxing, no fold, no window of an old mount, nothing across the face, nothing that can be read.

## What our first maker did wrong, and what did not work

It used a pale machine-made paper with printed wires (L 75), filmed the whole face pink, combed threads of black over it and kept white for a few flecks: the paper was not the half-tint, so nothing had light. On the way to this one:

- **White as a blurred light** reads as a lamp or an airbrush, however good its grain. It needs an edge made of the ends of strokes and only a thin veil under it.
- **The histogram of the whole skin** put the white on neck and shoulders. The light is measured on the front of the face, and the neck stands back.
- **A lit cheek with shade on both sides of the jaw** ran into the neck. The edge of the jaw keeps a rim of light and throws a shade under it.
- **Coats laid as one stumped tint** are flat vector shapes, whatever the texture. Long loose pulls with the side of the stick over them give them a body.
- **Every fold pressed equally** looks like worms on the sleeve. The press follows how dark the place is, and a short fold far from any shade is a touch.
- **Tight curls stroke by stroke** are popcorn or wire; they are clumps first, with a bed between them.
- **White alone over a covered face** is a mask of plaster. Coypel rubs red under all of it and lays the white over that; then it is flesh.
- **A brown film over dark skin** is mud. Two hatchings side by side are skin.
- **A film with the sheet's own warmth** made black chalk brown.
- **Light and shade cut out of the brightness of the figure** by a threshold gave pools of white and stains of black that belonged to no plane. The planned light of the study has its borders on the bones.
- **The nose as an outline with two ticks** and the mouth as one line are signs. A nostril seen a little from before is an arch over a hollow: leave the hollow open and it is a bracket.
- **Noise that lets the strokes of a coat go in round spots** is a leopard; it has to run with the strokes, long and narrow.
- **White round the form, stroke beside stroke,** is a comb on a child's forehead: fewer, softer, and in the slant of the hand.
- **A closed film under thin even hatching** is a shaded solid from a computer, whatever the grain. What makes a face drawn is that the strokes carry the tone and change their direction with the form.
- **A lock drawn by its two edges and a white belly** is a worm, and a curl drawn as a ring is a bubble. A sheaf has no outline.
- **A white on every winding of a rolled curl** is a coiled spring. The light falls on two or three of them and leaves the rest.
- **One stamp for all eyes** is seen at once on a wall of portraits. An eye of eight or ten separate pieces, each left out now and then, is never the same twice.
- **The flow of a face on a hidden head** drew sockets and a nose out of nothing but directions.
- **Paper as noise** is a photograph's grain, however strong. Three straight sets of fibres are a woven cloth, fibres bent too much are vermicelli; few, short and slightly bent ones along one lie are paper.
- **An outline round every small hole in a stuff** makes eyes of bows: the hole is one soft wedge.

## Where paint, feathers and beads go

What lies on the skin (`SI.skinArt.sticks`) and what is dark, red or pale IN a feather, a string of beads or a woven border (`SI.study.lay.told`, `.sticks`) goes into the plan of the three sticks first and is then hatched once more, each colour with its own stick. Red chalk and charcoal do the same with one stick, and with a little white for clay and ash (`SI.skinArt.white`); a plain coat has nothing here.

## What is still not right

- Greuze models a cheek in five or six halftones; ours has three and what the strokes make between them.
- Under the lip and on the cheek of a face of life size (`stump`) a shade still has a rather soft and even edge.
- Real sheets have broader blacks (a black hat, a solid black under a collar); where the sitter wears pale things ours stays pale.
- Large plain coats in the way of lines are rather empty. Liotard fills his with a dozen long searching lines.
- The pipes of a wide ruff are only a few millimetres each on the sheet, and near by its white is a little knobby.
- Lace and small frills are squiggles, and all of one kind.
- A hand the study cannot read (the far one of two that are clasped) is let go into the shade, not drawn.
- Women's hair of about 1720 comes from the wardrobe as short waves without a knot or a cap, and seen from the side it looks like a man of today. That is not the chalks' to mend.
- Traces of the first sketch wiped with bread, and studies of a hand or a second head beside the first, are not drawn.

## What it costs

Four sitters, a whole sheet each. Three states of the engine (before the rounds of this work; with the richer study of the sitter merged in; now) drew the same pictures in turn, one picture each, eight times over, on a busy computer (load 13 to 20). Clock time in ms, the least and the middle of the eight:

| | before | with the new study | now |
| --- | --- | --- | --- |
| A whole drawing, from the request to the canvas | 1036, 1218 | 1031, 1260 | 1059, 1223 |
| Of it the step of the chalks, with the study | 343, 421 | 353, 439 | 378, 464 |

So a whole drawing costs what it cost; its last step is about a tenth dearer. (`tools/cost.cjs` measures one state after the other, and on a computer whose load changes it said anything from 3 % cheaper to 23 % dearer for nearly the same code: only drawing in turns gives an answer.) The study takes three to four fifths of the step, the chalks' own code 60 to 90 ms. The aim of 200 ms for the step is not reached.

What was won back: handfuls of strokes that lie over nothing are left out whole (`apart` in `SI.chalk.sheaves`), slow clouds are asked once for a cell of the grid (`kept`), and of the tones only the planned light is taken, not the steps nobody uses here (`plain`).

## The pots

`SI.pots.of.chalks`: black, one red, white, and the sheet, with what comes of rubbing them into each other. No brown stick, no blue one, no yellow: brown is black over red, a cold grey is black over blue paper.

| What there was | Where and when | In a picture today | Source |
|---|---|---|---|
| Black chalk, a slate that holds carbon | dug; Italy from the late 1400s, then everywhere | `#3b3831`, pressed `#292622` | (4) |
| Red chalk, clay with haematite | dug; the three together from the 1500s, the fashion of France from about 1710 | four pairs, from `#c08058` to `#85462a`; one to a sheet | (4), (5) |
| White chalk, or soapstone | dug | `#f4eedd`, on blue paper colder | (1) |
| Blue paper, of blue rags (indigo, woad, later logwood) | Bologna names it in 1389; drawn on in North Italy from the 1400s, in Venice from about 1500, north of the Alps from the early 1500s, much in France in the 1700s | `#7d8a8c` to `#8c9189`, some gone greenish | (3), https://en.wikipedia.org/wiki/Blue_paper |
| Buff, brown, grey paper | the same centuries; brown was often a wash on white | ten sheets, weighed by century (`RAGS`) | (1), (7) |

Left out on purpose: a second red. Watteau has two on one sheet (https://www.britishmuseum.org/collection/object/P_1895-0915-941), so it would not be wrong. Made sticks in other colours are as old as Barocci, Holbein and Goltzius (6), but a drawing with them is a coloured one, not three chalks.

**How fine.** A blunt stick: no line under about .5 mm, no hair by hair, and a smooth tone only where a stump went. A figured cloth is told by its darks and its reds and by nothing smaller than such a stroke. Nothing had to be changed.

## Sources

1. C.-A. Jombert, *Méthode pour apprendre le dessein*, Paris 1755, pages 55 to 73: toned papers, the blunt stick, graining, stumping, white that cannot be stumped, and the wide intervals between white and black: https://archive.org/details/methodepourappr00jombgoog
2. Watelet, "Dessein", *Encyclopédie* (1754): the holder and the wrist: https://fr.wikisource.org/wiki/L%E2%80%99Encyclop%C3%A9die/1re_%C3%A9dition/DESSEIN
3. I. Brückle, "Historical Manufacture and Use of Blue Paper", BPG Annual 12 (1993): the rags, their dyes and how they fade: https://cool.culturalheritage.org/coolaic/sg/bpg/annual/v12/bp12-02.html
4. Mayhew, Ellis and Seraphin on natural black chalk, JAIC 49 (2010): https://www.tandfonline.com/doi/abs/10.1179/019713610804489955 ; on red chalk, JAIC 53 (2014): https://www.jstor.org/stable/26158254 (known to us from their abstracts)
5. Red chalks of the workshop of Piranesi, *Heritage Science* (2021): https://www.nature.com/articles/s40494-021-00578-1
6. On Goltzius and coloured chalks, JHNA: https://jhna.org/articles/hendrick-goltzius-painting-with-colored-chalk/
7. Getty, *Drawing on Blue*: https://www.getty.edu/art/exhibitions/blue/
8. The drawings: The Art Institute of Chicago, The Cleveland Museum of Art, National Gallery of Art in Washington, all free of rights, page by page in `docs/references/chalks.json`

Widths, distances and colours were measured on the photographs; lengths of strokes, pressures and how often a thing happens are ours, by eye and by trial. For the years after 1800 we measured no sheet.
