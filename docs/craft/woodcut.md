# Woodcut, black line cut in pear wood

How a portrait was cut in wood and printed between 1480 and 1600, what was measured on real sheets, and what `engine/media-woodcut*.js` does for each step (the block, the ground and the press in `media-woodcut.js`; who is who, outlines, guards, ruffs, fur and small things in `-cloth`; the folds and rows of the clothes in `-folds`; features and ear in `-head`; hair, the tone of the skin and hands in `-hair`). The works named here are in `docs/references/woodcut.json` (number of the file in brackets).

Our sheet is 1024 px for 140 mm: 7.31 px to the millimetre, one pixel is .14 mm. A line of a woodcut is .1 to .6 mm wide, so it can be drawn as it is. E is the distance from eye to chin.

**In one sentence.** A woodcut is a pen drawing out of which somebody has cut every white with a knife: rows of short lines grow out of dark stems, stop where the light begins, and leave most of a face and much of a coat as bare paper.

## The real process, and ours

| The workshop | Measured on the prints | In our code |
|---|---|---|
| **The block.** Pear, sawn along the grain, planed to the height of type (10 lignes, 22.6 mm). Blocks last for a century and crack, chip and lose bits of their border. | Cracks along the grain .10 to .15 mm wide, none to two on a sheet; 5 to 15 breaks of .15 to .3 mm in thin lines; one to three gaps in the border. | `age`, *the age of the block*: knocks in thin lines, a gap or two in the border, sometimes a crack, all as cuts. |
| **The drawing** is made in pen straight on the block. The designer lights the head from the side it looks to: profile, nose and brow stay clean paper, the shade begins at hair, ear and jaw. Head from the side, body turned less. | All eleven portraits looked at (1522 to 1597) are lit so. Open skin 11 to 38 % of a face. Bare paper 6 to 48 % of the picture inside its border. Head .34 to .56 of the height of the block. | `SI.lightOf` puts the lamp on the side of the gaze when the head is turned by more than .30; the planner turns the body less than the head and sets the head at .28 to .54 of the sheet (`lib/stand.cjs`). From there on nothing is asked of a lamp on a ball: `W.prepare` first says who is who on the block (coat, facing, linen, fur, small things), and every kind of thing has its own way of being drawn. |
| **Outlines.** A pen thickens where it presses. One line, unbroken, that swells on the side of the shade. | .24 to .56 mm, to .8 on the shaded side. | `W.outlines`: the paths of `SI.study`, each with a width that follows the side it turns to the lamp. Against the bare ground the edge of a coat, a cap or a veil is never lost, whatever the light does: the block has no other means to end it. A hem that crumples on the mesh is smoothed to one line, linen most; a seam between two blacks is a white line; closed scraps shorter than 7.5 mm are not cut. |
| **Rows.** Lines leave a dark stem (the bed of a fold, the hairline, the edge of the jaw) at 35 to 50 degrees, thick at the root, bend, and stop together. Nobody rules them: each keeps clear of the last. Where it is darker a second set crosses, only near the stem. No dots, no grey. | Pitch .40 to .73 mm; line .12 to .32 mm; 3 to 8 mm long on small blocks, 8 to 15 on large ones; second set 2 to 5 mm deep. 30 to 60 % of a light cloth is empty. | Two tools. `W.rows` sets strokes on a line like the teeth of a comb: length, lean, bend and distance are said by whoever calls. `W.field` fills a place that has a tone: rows are grown from both sides of every stem, then from the middle of each shaded place, each looking at a map of what lies there already (`occ`); a line once begun is carried over a place that is only just too light (`hold`), ends blunt, and lines that stay alone are taken away again (`few`). |
| **The face.** The features are a dozen sure lines. The shade is **one** thing over the whole head: rows that begin at the dark edge (hair, temple, jaw), bend with the form and stop together at the light. Socket, side of the nose, under the nose, the hollow of the cheek are places where the same rows go on a little further, not patches of their own. | On (1), (2), (3) and (7): .45 to .60 mm apart, 1.5 to 5 mm long, thick at the root. A child or a young woman is nearly all paper; a man of sixty is shaded over half of his face. | `W.skin`: how dark a place is comes from the planes of the study (`S.tones(5)`), the lines from `S.shade` in the hand of a cutter; how much of the face they may cover is said by age and sex. (Until December 2026 the face was a table of twelve families of short lines: each stood right, together they were pads stuck on a mask, with rays round the eyes.) |
| **The features** own their ground. Eye from the side a wedge; upper lid thickest over the iris and hanging a little over it; a line for the fold; brow of 12 to 25 hooks that close at their roots; nostril a comma; one heavy seam for the lips. Ear: rim, inner edge, fold, a dark hollow. | Eye from the side .25 to .31 E long; upper lid .35 to .5 mm, lower .15 to .2; pouch of 5 to 8 hooks. | `eye`, `sideEye` (the wedge of the school, set where the study has the iris), `mouth`, `W.ear` (drawn from memory and laid where this ear lies; never on the far side). The white of an eye and the seam of the mouth are kept free of rows. |
| **Throat and neck** carry the darkest shade of the skin, right under the jaw, with a clean edge along it. | One set, a second one only on the throat and beside the ear. | The same rows, crossed there. |
| **Hair** in locks: ribbons of five to ten lines that run the whole length of the lock, close at root and tip, thick where it turns from the light and thin or missing where it bends to it. Between two locks it is black. Straight hair is nothing but long lines from the crown to the end, with one bare band. | Locks 3 to 6 mm wide, 5 to 9 lines at .44 to .55 mm; rings of (1) 1.5 to 3 mm, three or four arcs one inside the other, open to the light. | `W.hair`: the comb of the study's locks is spread over a net; along it `flow` lays spindle-shaped locks of our own length, over one another, dark at the root and light on the crest; straight, plaited and waved women's hair is long unbroken combed lines. Beards grow out of the cheek with hooks at the hairline and get longer locks downwards; the moustache is two locks that lie over it, and the mouth stays free. Black curls are flooded and the lights cut as rings of unequal size. Short hair that shows from behind as a fringe beside jaw and neck, under 3.6 mm wide, is left out (`wisps`): loose tufts there read as whiskers. |
| **Fur** is a shape with a dark, tufted edge and few marks inside. | Tufts 1.5 to 2.7 mm, .62 mm apart, over the edge by 1 to 2 mm; the middle of the band empty. | `W.fur`: hooks on both edges, a few staggered groups near the edge, more on the shaded side, the ridge bare. Only four in ten of those who come in fur keep it; the others get the same broad facing in silk, with folds. |
| **Folds.** Each is a bed (a dark line that swells and thins), a comb of rows on the shaded side of it, and bare cloth up to the next bed. A bed hangs from something: a seam, the armpit, the elbow, the girdle, a clasp. Several from one place open like a fan. | Beds .3 to .7 mm at the thickest, 10 to 60 mm long, 6 to 12 mm apart. | `media-woodcut-folds.js`: the valleys the cloth has (`S.cloth.folds`), each drawn back to its anchor; a bed that is loose at both ends is dropped; roots within 6.5 mm of each other are drawn together. The rows lie on **one** side only, in the way of the cloth (`S.cloth.lay.way`). (Before, every bed had teeth on both sides: a fern.) How dark a cloth is ruled: the tone of the lay, a little for the side away from the lamp, and more for a dark stuff that is not left black. |
| **A garment is one thing.** The designer knows where the gown ends and the veil begins. | | `W.prepare`: things that share one stuff are told apart (`asunder`), crumbs and rims narrower than 1.5 mm join the piece beside them (`crumbs`), a small place where one cloth looks through another is closed (`holes`), a facing has one breadth down to the hem. One coin for black or white is thrown for a whole garment. |
| **Dress of the time** is said by a few signs: the guard of black velvet along the neck of a gown, the broad facing, the black bonnet, linen at the throat, the ruff. | | `W.guards`: a black band, 2.7 to 4.4 mm wide on a head of middling size, everywhere equally far from the opening, often with one thin light line in it, and one or two bands on the upper sleeve; not on black cloth, not after 1610. The brim of a bonnet is of the stuff of its crown. |
| **Black cloth** is left standing, and the light is cut into it: one white line along each fold, with a comb of short white rows on its lit side. | White .1 to .35 mm wide, 5 to 15 mm long, 5 to 20 together. | `Z.solid`, then the same folds as everywhere, cut as white pieces. |
| **Small things** are signs: a chain is links, a cord a twist, a button a round with a hook of shade. A ruff is a row of pipes with dark throats, and long pleats that run back to the neck. | Links 1.5 to 3 mm; the pipes of a ruff 3 to 5 mm. | `W.little`; `W.ruffs` from the pipes the study finds (`S.cloth.ruffs`), nearer ones over farther ones. |
| **Hands.** Every finger closed, a nail, strokes at the joints, short rows on the shaded side of each finger, and a shadow on the cloth below. | | `W.hands`, from the hands of the study: contour, wedges between the fingers, creases, nails, veins of the old, `hatch` for the rows (only inside the hand), and a patch of slanting rows on the cloth beneath. Whether the border cuts them is decided by the pose and by `frame.head`. |
| **Ground**: none; or level rows with short stops; a niche; a sky of few clouds; pits cut out of black; a dark curtain. A slab in front of the sitter. One border line, a second thin one, a round of leaves, two branches of laurel. | Stops of .3 mm; border 1.0 to 1.4 mm; margin 3 to 8 mm. | `ground` 'bare' (two of five sheets), 'rows', 'niche', 'sky', 'pits', 'black'. All rows of a ground wander together, as a hand draws them one after the other, are thicker behind the lit side of the head and thinner upwards. In stone the joints are slanting chains of short strokes. Clouds are three to five open scrolls with a few level rows under them. Every row runs into the border; the second thin line is closed at the corners and goes behind the sitter. |
| **Cutting.** The knife is drawn four times for each line; what stays is a small ridge, broad at its foot. **The white is the mark of the tool, the black is what is left.** Whites narrower than about .09 mm close, a ridge under .10 mm breaks off. | The edge of a line wanders 13 to 45 microns in every size from .05 to 3 mm. A loose end is still half as wide as its line .1 mm from the tip. | All ridges and all cuts are tapered pieces in two lists. The card lays each list down as distances (the greater wins) at twice the size of the sheet; `KNIFE` lets both sides of every line wander in four sizes and takes the cuts out of the ridges. At half that wander every row looked ruled by a machine. |
| **Ink and press.** Lampblack in boiled linseed oil, dabbed on with balls; damp rag paper; light pressure. Large blacks take the ink unevenly and print with white specks. | Specks 3 to 22 % of a broad black. Ink `#3a362f` to `#4a443f`. No relief and no gloss to be seen in a photograph. | `INKED`: coverage from the fine map, salt in clouds only where the black is broad (from the tooth of the same paper), density that falls a little to one side. Salt in two sizes, in clouds that close again where the ball pressed. |
| **The sheet as an object.** What a museum photographs is a trimmed leaf, often on a card. | | `CARD`: on 45 % of the sheets the leaf lies on a pale card, its edges cut a little out of true, with a soft shadow below. On 24 % the print of the other side shows through as grey bars where lines of type would be, mirrored and unreadable on purpose, 3 to 6 % dark, never on the face. |
| **Colour** (option `colour`): some sheets were coloured at once, flat water washes, quickly, a little over or short of the line; linen, fur trim and most of the skin stay paper. | Orange `#f7ad7c`, wine `#926560`, olive `#9f9162`, blue grey `#959d93`, ochre `#e0c78a`, hair `#d8c59b`, lips `#e7a983` (17). | `W.colour`: one pigment for each thing after its own dye, dull neighbours left white, sometimes the slab or the empty ground; every pot has the shape of its thing, .6 mm soft and broken by the wander of a brush, so that it runs over the line here and stops short there; a second coat on the shaded side; a rim where the wash dried; a round soft blush on the cheek and a small touch on the lips; linen stays paper; a blue sky thins downwards. |

## Whose hand

`hand` 'nuremberg' (close rows, much crossing), 'wittenberg' (open, few crossings, clouds behind the head), 'title' (the small block for a title page: bold and wide), 'late' (fine, dark grounds). Left out, year and seed choose. Each has its own pitch, width of outline, place where shade begins, slant, and taste for black.

## What lies on the skin

`W.marks`, between the rows of the skin and everything that lies over it: painted faces and tattoos as closer rows and solid strokes, scars pale, moles, freckles, birthmarks, an open mouth.

**Brown skin** is a tone of its own, not a pattern laid over a fair face: rows .50 mm apart over head, arms and hands alike, that carry the form by their breadth and by where they bend. How broad they are at each place is what the window of that skin on the scale says (`SI.tone`, `engine/media-tone.js`): in the light thin ridges, on forehead, bridge of the nose, cheekbone and chin the thinnest; into the shade they close, and where two would nearly touch the block is left standing, with the last cuts running into it as points. Rows that draw together where the form bends are made finer, and those that part are made broader; before, a shoulder had a dark band beside a bright one and looked like a puffed sleeve, and a hand with its own wide rows looked like a glove at the end of it. The features are drawn first and the rows stop a sliver before them, but they go over the lips: bare lips with short strokes in them are teeth. The white of the eye lies under the shade of the lid and is never bare paper. A narrow opening between an arm and a body that are both dark is closed with short level rows, for as bare paper it is a white splinter on the skin. Elizabeth Catlett's *Man* (1972, printed 2003, https://www.artic.edu/artworks/282839), seen from a step away, lies between L 16 and 54 with its middle at 31. What is wrong: rows wound round the head like a bandage, a second set over the whole face, white rings round the eyes, bare lips.

**Whose tone it is.** What is black is left standing black in every hand, and a dark stuff that is not has rows all over, the closer the darker it is dyed. Combed black hair is block with thin white lines in it, so that it stays darker than any skin; tight curls and locks get lines so broad that hardly half of the white is left. Skin that is dark all over has its rows as broad as its own window on the scale asks for, with the lights of brow, nose and cheek kept open. Paint on the face is counted by how thick it lies and how much of the face it covers: a thin red over a brown face takes a few lines more, not the block.

**The withheld face** is a head turned from the light, no hole: one quiet shade of rows .56 mm apart, crossed at 41 degrees, darkest under hair or cap and opening towards jaw and light. Hair, ear and clothes are drawn as on every other sheet, and nothing is said of eyes, nose or mouth. In front of a dark ground a thin white edge stays on the lit side only.

## The state of keeping

As well kept as the best: ink black, paper L* 90 to 92, a 0 to 1.5, b 7 to 11 (six papers, one for each sheet by chance). What stays, so that it is no modern copy: the breaks of the block, cloudy blacks, two to five pale spots of rust, a cut edge that is not quite parallel to the border. What goes: stains, patches, and all but a breath of the type on the back. The paper must not be rough: its grain is .1 to .5 of an L* at .15 to .6 mm.

## What did not work

- Finding ink pixel by pixel from the tone (the first maker): even mesh on every coat, needles for lines, three to four seconds.
- Rows as stripes of one field of numbers: they swell and pinch, begin and end nowhere, and cannot start at a stem.
- Lines that stop at the first pixel that is too light: every row stutters.
- The face shaded by a lamp alone: the lit half stays blank and looks like a mask.
- The face as a table of small families, each in its place: pads on a blank mask, and spectacles of rays round the eyes. Rows as level hoops round the head: a bandage. One field of rows that follows the planes of the study, begins at the dark edge and stops at the light holds it together.
- Teeth on both sides of a fold: a fern. A fold that hangs from nothing: a scratch.
- A guard drawn as two lines beside the edge of the neck: it doubles, breaks and rings. As a band of one distance from the opening it is whole, or it is left out.
- Woven figures as lines: a day's sum of the processor for something nobody sees at this size.
- Beards as a mass of dark dashes, hair as rain. A lock needs lines that run its whole length.
- A curl that winds round itself drawn as a ribbon: a black disc. It gets one or two lines.
- Outlines of every small thing: scraps. Things under 3 mm are signs or nothing.
- The wrinkles of the study one by one: short lines that cross make a stain. A forehead has two or three long ones; what lies round the eye is a pouch, not lines.
- A lid that hangs twice, once in the study and once here: everybody looks drowsy.
- Fur as hair, as noise, as spots over the whole band.
- The withheld face as solid black, or in five flat planes: a cut-out, a robot.
- Colour that follows the outline of the thing exactly: a filled layer.
- A ground whose pitch is below .62 mm: seen small it makes waves. A ground without a common wander: a machine screen.

## What is still not right

- The lit half of a pale gown is empty; real designers put a few quiet hooks and one great fall there. The folds are those of the cloth, not those of an inventor.
- The shade of an old face can end abruptly at the chin and the corner of the mouth.
- The withheld face has a tone but no hint of a brow or a jaw.
- A far hand that lies in the shadow of the near one gets too dark, and fingertips run into their own shadow.
- Broad facings are bare silk: no damask, no pattern on any cloth.
- Where a veil lies on a shoulder the outline has a step; the armhole of a boy's doublet is a hard line.
- All clouds are of one kind. No landscapes and no arms behind the sitter; no tablet, no date and no monogram, on purpose: nothing on our sheets may be read.
- One width of knife for the whole block; real cutters change hands between face and coat.
- No portrait of a dark-skinned sitter in woodcut of the time was found to measure; brown skin is worked out from (3), (8), the shaded sides of other faces, and woodcuts and linocuts of the twentieth century.
- It is no cheaper than before. The whole sheet costs about 2.6 processor seconds and 1.8 s on the clock on a busy computer (28 December 2026, six sitters, side by side with the hand before: 2.60 and 2.65 s). The step itself takes about 460 ms there against 370; a good part of the difference is what the richer study of clothes, hands and trimmings costs.

## The pots

`SI.pots.of.woodcut`: one black and one sheet; with `colour` (0 to 1, off unless it is asked for) also the thin waters that somebody brushed over the print afterwards.

| What there was | Where and when | In a picture today | Source |
|---|---|---|---|
| Lampblack in boiled linseed oil, dabbed on | always | `#322e28` | above, *Ink and press* |
| Rag paper | always | six sheets | above |
| Azurite, indigo, smalt | books and prints coloured in the workshop, 1470 to 1600 | thin, a grey blue `#8296a0` | https://link.springer.com/article/10.1186/s40494-024-01306-1 (an astronomy of 1540, copies by several hands) |
| Verdigris | the same | with yellow, browned: `#8b8857` | the same |
| Vermilion, red lead | the same | `#b4604a`, `#d49468` | the same |
| Red, purple and yellow of plants (brazilwood, madder, weld) | the same | `#9c5f5c`, `#e2c98c`, much faded | the same |
| Ochres, brown earth, thin ink | the same | `#d3ae68`, `#a3805c`, `#b9ab8c` | the same |

What a thing gets is dealt from these by the shared rules (`chest.deal`), no colour is mixed for one sitter. Skin and linen stay paper, as they mostly did; how dark a skin is the rows of the cut say.

Not in the engine: chiaroscuro cuts, a black block over one to four tone blocks in one family of colour (Germany from 1508: https://en.wikipedia.org/wiki/Woodcut ; Ugo da Carpi 1516: https://www.lacma.org/sites/default/files/press/2018-11/Chiaroscuro-Technique%20description.pdf). They are another style, not a colour of this one.

**How fine.** A line of .10 mm at the least, a white of .09 mm; a pattern smaller than two rows (about 1 mm) is no pattern but a tone. Where two rows of a dark coat had come to lie a row and a half apart the white between them shone as a streak through a skirt; there a cutter leaves one more line standing, and so does `field` now (`tight`).

## Sources

1. J.-M. Papillon's practice in Diderot and d'Alembert, *Encyclopédie*, vol. 7, 1757, "Gravure en bois": https://fr.wikisource.org/wiki/L%E2%80%99Encyclop%C3%A9die/1re_%C3%A9dition/GRAVURE
2. W. A. Chatto and J. Jackson, *A Treatise on Wood Engraving*: https://www.gutenberg.org/ebooks/42719
3. F. Morley Fletcher, *Wood-Block Printing*, 1916 (the V-shaped cut in section): https://www.gutenberg.org/ebooks/20195
4. Folger Library, "Woodcut, engraving, or what?": https://www.folger.edu/blogs/collation/woodcut-engraving-or-what/
5. The Met, the cut block of Samson Rending the Lion, 19.73.255: https://www.metmuseum.org/art/collection/search/336211
6. S. B. Hedges on the ageing of blocks (Proc. R. Soc. A 462, 2006), report: https://science.psu.edu/news/new-method-dating-art-prints-and-early-books-borrows-know-how-genetic-science
7. S. B. Hedges on worm holes in prints (Biology Letters, 2012), report: https://science.psu.edu/news/wormholes-centuries-old-art-prints-reveal-history-worms

Measures of the prints are our own, from the photographs of the Rijksmuseum and the Met at 4 to 80 px per mm. Thin places: the wander of the knife rests on one border; the smallest white and the rounding of pits were read from pictures, no study of them was found; angles and lengths of rows were taken by hand (15 % either way).
