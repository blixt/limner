# Silhouettes: cut, hollow cut, painted, bronzed

How a profile in black was made between 1770 and 1860, what was measured on real sheets, and what our code does for each step: `engine/media-silhouette.js`. The works named here are in `docs/references/silhouette.json`.

A sheet is 76 to 112 mm wide, so it has 9 to 13 px to the millimetre. D is optical density in linear light against the bare paper.

**In one sentence.** These are different objects: a wash drawing in one ink in which only face, neck and coat are black (painted); a thin sheet with a brushed black skin, glued on white (cut); a white sheet with a hole, lying loose on dark cloth (hollow); a cut or a painting on white under a black mount (oval).

**Whose outline it is.** Only the outline speaks, so all of it is the sitter's own: the profile of the face, the hair with its plaits, knots and beard, turban, hat, veil or feather, the collar, the shawl, the shoulders and arms, jewels that stand off. The studio turns everybody to a strict profile (`SI.courtSit.silhouette`) and the mask of that sitter is what is cut. The cutter chooses only where the breast ends (`CUTS`), how he snips and what the sheet is made of. Nobody is given the bust, the stand collar or the frills of 1800; whoever wears them in the request shows them. A tied queue is cut only if somebody asks for it (`spec.medium.queue: true`).

## The real process, and ours

| At the table | Measured on the works | In our code |
|---|---|---|
| **The head** is taken by the shadow or a machine, so brow to chin is true; hair, lashes, bow and bust line are the artist's own [1]. | Figure 44 to 62 mm high painted, 65 to 87 cut, 52 to 68 hollow. The nose stands .12 to .235 of brow to chin before the line between them, median .17. | The outline of the sitter's own shadow, all of it, on a sheet a little wider than the picture so that a brim or a veil is not cut off. The last line below the breast is the cutter's: `CUTS`, seven ways, each as wide as this breast is. |
| **Ground.** White paper; card for painting. | Well kept L 88 to 92, b 5 to 10; card L 86 to 90, b 8 to 12; laid lines hardly to be seen. | `PAPERS`, `CARDS`; the tangle of fibres of a drawing paper is calmed to about half (`calm`). |
| **Painted: the black.** Soot in gum or beer, or Indian ink, the face filled flat [3]. | D 1.0 to 1.1; red : green : blue of the ink 1.10 : 1 : .81 over yellowed paper. | Densities are added and the paper shines through all of them. Ours has D 1.5 (a fresh sheet) and 1.05 : 1 : .90 (over white paper the measured ratio turns navy blue). |
| **Painted: hair** in thinned paint, "built up over many applications" [3]; lights scraped out of the dry ink, curls lost at the edge [4]. | Median D .60, lights .31, dark .74. Dark strokes .08 to .15 mm, scraped lights .07 to .13 mm, .2 to .3 mm apart, broken by the grain of the paper. | One wash, darker where the hair lies in the shade and by the colour of the hair (powder is thin ink). Over it lines that follow the comb (`s.hairWay`), about 3.4 to the mm²: dark hairs of .05 to .10 mm everywhere, scraped ones the more the lighter the place, which take ink from the hills of the paper first. Then locks, one to every 6 mm²: four to seven hairs side by side, the one in the shade broad and dark, lights on the crest. The colour of the paper comes through thin ink, so hair and muslin are warm where the face is cold. |
| **Painted: thin stuff.** Frills are transparent from about 1787, hatched over thinned pigment [4]. | One lay D .16 to .25, folds .5 to .65; dots .18 to .25 mm, .41 mm apart along the rim. Over black it shows as pale grey-blue strokes. | Whatever pale stuff the sitter wears, a cap, a ruff, a neckcloth, a veil, a white blouse, is laid in with three thin tones that follow its light, with fine strokes along the folds in the shade and a line where it ends on another thing. |
| **Bronze.** With Miers and Field from about 1805 [4]; on cut work mostly after 1840 [1]. The face stays plain. | Brown gum strokes `#494347` to `#5d4f4e`, .3 to 1.2 mm wide; gold on the lit half only, in grains, `#a4794c` to `#be905e`. | Painted from 1805, cut from 1838. Sheaves of two to four strokes along the comb: a brown one, a narrower gold one on it that catches on the grain. |
| **Graphite** shows only as a sheen on the black. | Lines .13 to .23 mm, gone over twice, L +3 to +6. | On cut work from 1826: sheaves of five to nine lines along the comb, and a line along the seams that are there: a turban on a brow, a collar on a neck, a plait on a shawl, beads. |
| **The cut sheet.** Matt black coat of about 30 µm on white paper [1]. | L 5 to 7 well kept, b -0.6 to -4.4. The ground is 5 to 22 % darker at .1 mm beside it, 0 to 4 % at .3 mm. | `BLACKS`, all colder than the paper; a hair of shadow to the lower right, gone at .3 mm. A few specks, 3 to 12 to the cm². Lace shows only in the outline. |
| **A fold** breaks the stiff coat over the bend (Met 2013.141.3). | Flakes .1 to .4 mm, only where the coat is. | One sheet in about ten, flakes in the black only, under the chin. Nothing crosses a face or the paper. |
| **Hollow cut.** The white sheet lies on black cloth or paper [1]. | Its shadow on the backing is .9 to 1.0 mm wide, on one side only, light there x .57; ribs of silk .82 mm apart. | The same, .95 mm. Loose hair at brow and nape in soft pencil on the white. |
| **Mount.** Black paper with an opening. | Rare; oval. | An even oval that throws its shadow, .7 mm; eight-sided in one of twelve. |

## What was wrong before (December 2026)

A dashed grey line across mount, paper, beard and collar; brown cardboard under the painted ones; hair as a few even wires, golden in 1785; whiskers along the tangent of the head; the same drawn loops for the lace of everybody, men with beards too; a warm black; no shadow under mount and sheet.

## Cost

Eight sitters, one sheet each, warm, on a busy computer: the maker by itself 139 ms on the clock (105 to 200; before 166, 122 to 233). A whole picture, sitter and all, 1.68 processor seconds and 1239 ms (before 1.61 and 1187: no clear difference). Most of the maker's time is the outline, which is found, smoothed and cut on the processor.

## Not yet right

- The hair is combed too smoothly: the real one has rolls and nested curls, each with its own dark root, and its edge is lost in small bows. The hair is also lighter than most real ones (median D .60).
- `SI.study(B).hair` was tried for the locks and left out again: it cost 180 to 300 ms and looked no better at this size than lines along the comb.
- A ruff or a frill has the outline the studio gives it, tidier than the torn rims of the real ones.
- The shape of the hair is the sitter's own, seen from the side; some old styles look like a hive or a helmet.
- The scissors: our contour has the easy curves, but no cut that runs on past a corner.
- The kind of object does not depend on the country: hollow cuts are American, borders and empty tablets German, gilt ovals belong round the painted ones. None of these frames is made.
- No free colour photograph of a silhouette on plaster was found; that way is not made. Nothing is known in print of gloss, or of the thickness of the sheet.

## The pots

`SI.pots.of.silhouette`: a black, a sheet or a card, and, each in its years, thinned ink, bronze powder on gum, graphite, silk or twill behind a hollow cut.

| What there was | Where and when | In a picture today | Source |
|---|---|---|---|
| Black paper, brushed on one side with lampblack | cut and hollow work | `#121314` to `#1e2126` | (1) |
| Indian ink or soot, thinned for hair and muslin | painted, from about 1770 | `#2b2d33` | (1), (3) |
| Bronze powder on brown gum | on painted work from about 1805, on cut work mostly after 1840 | `#94734a` to `#bd9a68` | (1), (4) |
| Graphite | on cut work, from the 1820s | `#7c7e80` | (1) |
| Paper, card | | twelve and six sheets | (1) |

None of the pieces that this style follows has a colour besides these.

**How fine.** Scissors: a snip of .6 mm at the least. Painted: a hair is .08 to .15 mm.

## Sources

1. P. Knipe, "Paper Profiles: American Portrait Silhouettes", JAIC 41:3 (2002): https://cool.culturalheritage.org/jaic/articles/jaic41-03-001_5.html (also _3, _4, _6)
2. Muney, EXARC Journal 2025/1 (black coats remade): https://exarc.net/ark:/88735/10791
3. Profiles of the Past, techniques: https://profilesofthepast.org.uk/node/669 ; painted /node/1288 ; plaster /node/1290 ; cut /node/1287
4. S. McKechnie on Miers and Field: https://profilesofthepast.org.uk/node/1041
5. The same on Foster /node/855 and /node/430, Edouart /node/711
6. E. N. Jackson, The History of Silhouettes, 1911: https://www.gutenberg.org/ebooks/69273
7. University Library Regensburg, Die Silhouettenkunst im 18. Jahrhundert: https://www.uni-regensburg.de/bibliothek/ub/veranstaltungen/virtuelle-ausstellungen/der-engel-lichterglanz-und-schwarze-narretei-winter-im-muenchener-bilderbogen/die-silhouettenkunst-im-18-jahrhundert
