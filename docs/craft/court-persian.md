# Miniature of Persia and Istanbul

How a single leaf was painted in Herat, Tabriz, Isfahan, Istanbul and Tehran, what was measured on thirteen real ones, and what `engine/media-court-hand.js` and `engine/media-court-persian-1.js` to `-9.js` do for each step. It is the medium `court_miniature` in the styles `timurid`, `safavid`, `ottoman` and `qajar`; the painters of India share the medium and are drawn elsewhere. The works are in `docs/references/court_miniature.json` (1 to 12, 32 to 38).

**In one sentence.** A flat, burnished, opaque picture whose forms are told only by lines that swell and thin like a breath, let into a sheet of coloured paper on which somebody else has drawn a garden in gold.

**Scale.** Our sheet of 1024 × 1280 px holds a whole leaf of 120 × 150 mm with its cut edge and a finger of the pale board under it: 8.33 px to the millimetre, one pixel .12 mm. A head is then as large as it was, 8 to 14 mm from hairline to chin, and every tool has its size in millimetres. The square and the low wide picture are the same leaf from nearer, without the edge.

**No sitter in the light.** Nobody sat for these pictures and no light falls in them. The school knows a face, a stance, a way of winding a turban; whoever is meant gives it his age, build, nose, brows, beard, colouring and coat. So nothing is taken from the lit head or from `SI.study`: `SI.media.court_miniature.alone` draws from the plan. That is also why it is quick: 30 to 70 ms for the list of strokes (34 000 to 220 000 of them) and .20 seconds of the processor per sheet with everything round it (`tools/cost.cjs`); the maker before it took .37.

## The real process, and ours

M: measured on the photographs, all brought to 8.53 px/mm. S: read, see the sources. E: judged by eye on enlargements.

| The painter | Seen and measured | In our code |
|---|---|---|
| **Paper** of bast fibre, dyed tan, .08 to .13 mm thick (S3), sized with starch, egg white or gum (S1, S4) and rubbed with agate till it shines. Paint lies *on* it; nothing sinks, bleeds or catches. | #dabf99, #dcb881, #ddc093, tinted #be9662. No direction in it, no laid lines to be found (M). L\* rms in waves of .1, .2, .5 and 1 mm: .6–.95 .5–.9 .4–.8 .3–.65. Fibres 1 to 3 mm, dark specks one to 10 mm². | `BODY` in `media-court-hand.js`: felt of short hairs, whole hairs of the pulp here and there, specks, flecks of gold on the wet size, slow drift of tone. No grain, no varnish. |
| **Drawing** with a wet brush in thin black, brown or red (S1). | .15 mm (M). | Not shown: covered, as in a finished leaf. |
| **Ground first**, laid round the figures, one colour through the whole picture, then the next (S1, S2; seen in the unfinished leaf 2). | The ground is upright dabs .09 mm wide every .25 mm (M). | `GROUNDS` in `-5`: `plain` paper with gold plants, `garden`, `wall` (hexagons and stars of 3.3 mm, or a net of ovals), `dusk` for Tehran, in upright strokes. `touches` gives a meadow its dabs. |
| **Coats of colour**, thin, each dried and rubbed smooth; lapis is not rubbed and stays matt (S1). Mixed with white, seldom raw. | A flat green .5 .3 .2 .2, lapis and red lead .8 .6 .5 .45 (L\* rms as above, M). The pots by colour in `POTS`. | `flat`: an exactly covered shape in one pot. Every pot has its own skin: greens and flesh lie like enamel with a fine net of cracks, lapis is a sand of blue grains, red lead is rubbed to the ground in small places, white is thin over the paper. So paper, cloth, face and band never share one grain. |
| **Folds** in a deeper pigment, never in shade: indigo on green, purple on mauve, red on white (S2). They grow out of an edge: a contour, a sash, the crook of an elbow; there the edge itself has a notch. Under a sash, at a crotch and at the bend of a knee they lie in fans of 10 to 20, side by side, thick at the root and gone before the knee; the middle of a thigh stays quiet. A hem is a row of lobes whose turns show the lining. | Cuff: 17 lines on 10 mm, .44 apart, .19 wide, 6 L\* deep. Skirt .56 / .19 / 9. White turban .23–.54 / .08–.16 / 5–16. Sash .27–.30 / .12–.15 / 14 (M). | `-6`: `cut` makes a piece of cloth from runs of contour, gathered edge and hem and remembers where its notches are; `pull` draws the folds from those roots towards an aim; `fan` (in `-7`) lays a whole bundle between its first and its last line, all from one gathered line; `close` inks the contour last, thick at the outside of a bend. `sleeve` (rings that begin on the notched contour, a fan of hairs in the crook, a crease where two bulges meet), `over`, `empty` (a sleeve that hangs), `fur`, `sash`. `foldInk` knows the partner of every pot. |
| **Shell gold**: powdered leaf in gum. Flakes lie at a thousand tilts; most look brown, a few send the lamp back. A leaf is a thin wash with a dense bright rim where it dried. | #c0a261, L\* 52 to 88 in one trunk, sparks to 95, rms 1.9 1.5 1.5 1.2 (M). Willow leaves .16 mm wide, 5 to 15 long. On a blue sheet a paler gold, L\* 62 to 93, median 78; a goose is a thin wash with a bright edge along each wing and its quills apart (M, leaf 2). | The pot `gold` with `um`, how much of it lies there. `gild`, `willow`, `reed`, `vine`, `herb`, `bush` (no leaf over another), `stars`, `stencil` (a margin of great leaves spattered through a cut sheet, as round leaf 7), `cloud`, `rock`, `goose` in `-3`; the paler gold in `BODY`; sprays on cloth in `-1`, four families, drawn anew each time. `bars` in `-1`: the striped coat of leaf 2, down the skirt and across the sleeve. |
| **Flesh** last of the colours: one pale coat. Then red ink for cheek, chin, nose, ear and fingers, the chin gone over twice; then black for brow, lids and iris; curls. | Contour .10–.13 mm, #cf5529. Eye of a youth 3.5 × .6 mm, tail 1 to 2.3 past the corner; brow one arc .4–.57 (E). | `head` in `-2` keeps this order, `-8` holds the ink. From the rim of the hat to the chin is 13 to 14 % of a seated figure and 9 % of a standing one (M, leaves 2, 3, 10; ours 13 to 14 and 8; the table at the end of `-7` holds head and breadth of every stance). The ideal face is round: `cy` in `plan` shortens it below the eye, and the ear stands close behind the eye. `own` gives everybody a few measures of his own (how the lid lies, where the brow rises, the corners of the mouth), so that no eye or mouth is a stamp. A mouth is the line between the lips and a short breath of red under it; a brow is hair beside hair; the nose is one stroke with a small hook. |
| **A hand** is a soft palm and four fingers, each by itself, and the thumb; what is held lies between them. | Small and soft, no knuckle, the contour red like that of the face, now and then henna on the nails (E). | `HANDS` in `-6`: thirteen ways (rest, long, droop, point, bent, pinch, cup, book, hip, grasp, open, chin, laid), and for each the order in which its parts lie over one another. What is held is drawn after the collar. |
| **An old man is a likeness**: no line round the form but points. | Points .04–.06 mm, every .12–.2 (E). | `field`: a point beside the other on a loose net, its number telling the form. |
| **Beard, fur, curls**: hair by hair over a grey breath; in a black beard lighter blue-grey hairs on top. | .05–.08 mm wide, every .17–.33 (M). | `beard`, `strands`, `temple`, `behind`, `tress`, `plait` in `-8`, `bare` in `-2`, `fur` in `-6`: the mass is one covering tone, its edge is made by single hairs, and the hairs of a lock lie side by side. |
| **Contour** gone over again at the end (S5), and thick white last of all: pearls (S2). | Swells from .06 to .45 mm on one stroke, #392b2a (M). | `ink` in `-6`: three to six strokes to a garment; their pressure follows the bend. |
| **Ruled bands**, each colour between black hairs, then the leaf is let into a margin of another paper. | Seven orders written down in millimetres (E); a treatise of about 1608 names a full one (S1). | `RULES`, `rules`: pen lines that waver, run dry and overshoot at the corner, gold rubbed here and there, now and then a band with a vine of leaves. `MARGINS`: a running scroll, a great arabesque, a stencil, a park with geese or gazelles, single herbs; or plain tinted paper. |
| **Gilders** plan a margin before they draw it, large things first: a tree with a rock at its foot, then animals on ground of their own, plants and grass only where nothing else is. A scroll is one stem in waves, in every bay a shoot that rolls up round a flower; no two bays are equal, leaves fill the gaps, and it turns back at a corner instead of being cut. A willow has a trunk with knots, a few arms and from each a bundle of long flicks. | Pen .12 to .15 mm, hardly filled (E, leaves 2, 3, 5 to 8). | `MARGINS.park` in `-5` keeps a list of the places that are taken. `-9`: `runner` (one for each side of the picture, as large as that margin is wide), `collar` (set out from the middle of each band, so that no field is cut to a sliver), `ornament` (ten forms of flower), `willow`, `gazelle` (standing, looking back, grazing, lying, springing). |
| **Edge** of the leaf: cut by hand, corners worn, the leaf a hair above its board. | Seen on leaves 7, 8 and 10 (E). | `whole` in the `BODY` shader: edge, worn corners, a thin shadow, the board. | |
| **Photograph** on a copy stand: even, straight from above, no gloss. | | No light. |

## The four schools

- **Timurid** (before 1500): colour to the edge, gold sky, coral hills, a dark meadow; even thin lines, small round faces.
- **Safavid** (to 1785): one figure on bare paper with gold plants, the body one long S, the head bent; or full colour. After 1590 a brown breath of hair strokes behind the head brings the pale face forward. The swelling line is Riza-yi ʿAbbasi's.
- **Ottoman**: broad, seated on a carpet before a tiled wall under red spandrels; few large folds, both lids black, white muslin over a tall cap.
- **Qajar** (from 1785): another manner. No black line holds the cloth; it is rounded by points and fine upright strokes (`turned`). Cashmere with curved cones (`boteh`), lambskin hats, joined brows, a ground of olive strokes.

## What can be asked

`medium.style`, `pose` (`stand`; `kneel`, `knee` one knee up, `cross` with crossed legs, `lean` on a bolster, `read`, `back` seen from behind; `sit` for the divan; `half`), `ground` (`plain`, `garden`, `wall`), `page` (`#rrggbb` of the margin), `margin` (`scroll`, `arabesque`, `stencil`, `geese`, `deer`, `herbs`, `none`), `hold` (`flower`, `cup`, `fruit`, `book`, `0`), `view: 'near'`. Everything else follows from place, year, age and seed. Who is under 18 holds no cup; nobody holds a blade; everybody is covered to the throat (`test/court-persian.test.cjs`, `test/covered.test.cjs`).

**The withheld face** (`light: 'shroud'`): whoever is not to be known looks away. `away` in `-2` draws the head turned so far from us that only the hat, an ear, the hair of the nape and the line of a cheek are seen, in one neutral flesh; a cloth over the hair comes forward to the cheek. Nothing is left blank and no feature is told. Two other ways were tried or thought of and left: a blank reserve (as in leaf 12) reads as damage to whoever does not know unfinished leaves, and a white veil before a face means a prophet in these books.

**On the skin**: whatever a people paints or cuts into the face (`SI.skinArt.each`) lies on the flesh and under the ink, copied in the colours of the palette.

## State of keeping

The works have lost most in their red lead; copper green eats its paper and breaks into plates; silver is always grey; blue has fine lying cracks, flesh a net of 1 to 2 mm; whites have hardly changed (S1, S6, M). Our leaf is one that lay in an album: whites clean, red lead whole, green even, all gold there. It keeps the tan of the paper, its hairs and specks, a net of cracks of a few L\* in brittle colours, gold rubbed to the paper in places, grey silver, a rim that hands have touched, and three or four brown dots outside the figure.

## Still not right

- The schools of one workshop cannot be told apart: there is no Bihzad and no Sultan Muhammad, only the common manner; Tehran after 1860 modelled faces much more, almost as photographs, than `qajar` does.
- Always one person: no saddles, no thrones, no servants, no pages of writing.
- Heads are always turned three quarters to one side, or quite away; there is no true profile.
- A real album leaf is taller, about 3 to 5 (leaves 6, 7, 8). Our sheet is 4 to 5, so the margins are narrower and a gilder's tree has less room; round a park the picture is set to one side, as on leaf 2, which helps.
- Cloth figures do not run with the folds, which is right for the time. Woven bands bend with the arm, but stop at the shoulder seam a little too neatly.
- The crossings of the sash are few in kind: the knot has two or three forms.
- The photographs hold camera noise; ours stays a little under the real numbers in the finest band.
- Technical studies are about Persia. For Istanbul the process is taken over from there.
- A sitter who is asked for in a bare chest (wrestlers) gets a robe.

## Sources

- S1 Purinton and Watters, *A Study of the Materials Used by Medieval Persian Painters*, JAIC 30 (1991) 125–144: https://cool.culturalheritage.org/jaic/articles/jaic30-02-002.html
- S2 Knipe, Eremin, Walton, Babini, Rayner, *Materials and techniques of Islamic manuscripts*, Heritage Science 6:55 (2018): https://doi.org/10.1186/s40494-018-0217-y
- S3 Knipe, Beaty, Rayner, Eremin on a manuscript of 1686–7, manuscript cultures 22: https://www.csmc.uni-hamburg.de/publications/mc/files/articles/mc22-knipe-beaty-rayner-eremin.pdf
- S4 Barkeshli on sizing, manuscript cultures 8: https://www.csmc.uni-hamburg.de/publications/mc/files/articles/mc08-barkeshli.pdf ; on rubbing also https://library.brown.edu/cds/minassian/essay_production.html
- S5 A. Alavi on the order of the work, British Institute of Persian Studies: https://bips.ac.uk/?p=2506
- S6 Conservation of the Peck Shahnamah, Princeton: https://manuscripts.blogs.princeton.edu/2015/09/17/conservation-of-the-peck-shahnamah/
- Works: Cleveland Museum of Art 1947.496.a, 1947.497, 1947.499, 1917.1078, 1944.494.b, 1944.490.a, 1956.10.a; Metropolitan Museum of Art, objects 451023, 451320, 451310, 450516, 457787, 740620. All CC0, addresses in the list of references.
