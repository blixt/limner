# Graphite pencil

How a portrait was drawn with the lead on wove paper, what was measured on real sheets, and what `engine/media-pencil.js` does for each step. The drawings named here are in `docs/references/pencil.json`.

The sheet follows the head, as the real ones do: from the hair to the chin 58 to 80 mm, so a sheet is 168 to 300 mm wide and has 3.4 to 6.1 px to the millimetre. `SI.note` holds that number after a drawing. A point of graphite on the paper is .06 to .10 mm, so some nine of them share a pixel: each pixel keeps its paper as eight ranks of height, and every stroke says how much lead each rank gets. dL means "L* darker than the bare sheet".

**In one sentence.** Graphite is one near-black (L 28, `#494644`) that sits as a thin film on the highest fibres of the paper; pressure and the number of layers change how many fibres are greyed, and a drawing is made of rows of single strokes one could count, laid until each place is as dark as it was planned from the head outwards.

## The real process, and ours

What there is to draw comes from the study (`SI.study`, docs/ENGINE.md): edges, the light a draughtsman plans on a head, which way its forms run, folds, locks, the lines of this very face, fingers, buttons. `media-pencil.js` finds nothing of that by itself any more; it is the hand with the lead. Of the model that was lit in three dimensions no grey is shown: every tone is a stroke that begins and ends.

| At the table | Measured on the drawings | In our code |
|---|---|---|
| **The sheet.** Light wove paper with very little texture, sometimes wrapped damp round a board and dried taut. Its pits are several times deeper than the lead is thick (about 2 µm), so they stay white. | Bare paper: rms .2 / .25 / .15 L in the bands under .25, .25 to .5, .5 to 1 mm. Colours `#ebdfcb`, `#eee3cc`, `#efe0c7`, `#eddec6`. | `TOOTH`: points of .078 mm, a felt of .17 mm, on some sheets a faint weave (.8 mm). `sheetOf`: eight old whites, four toned sheets (1 in 10), brighter ones after 1935. |
| **The lead.** Clay and graphite, fired. It greys the elevations and misses the hollows; a second stroke meets the same peaks and goes a little deeper. The tone levels off near dL 55 to 60; there is no deeper black. No relief, no gloss (photographers light it away). | Tone against grain, squares of 2.5 mm, mean dL: rms, darkest 3 %. By the point 3-8: 2.6, 12; 8-14: 4.0, 22; 14-22: 6.0, 32; 22-30: 6.7, 41; 30-40: 7.0, 50. Highly finished about two thirds of that. | `LEAD`: a stroke puts a film on each rank, `q (even + 4 (1 - even) h³)`; `even` is how much of it also reaches the pits: .22 to .42 for an open sheet, .42 to .58 for a finished one. Films add, and hide `1 - exp(-film)` of the paper. Mixing is in linear light, so all lighter greys take the hue of the paper by themselves. |
| **What he means to do.** The head is finished, the rest is told less the further off it lies. The blacks go to the hair, one side of the face, under the chin, the depth of folds. | Share of the head at dL under 3, 3-10, 10-20, 20-35, over 35: Ingres 63 16 13 7 1; Cogniet 28 20 15 20 16; Kruseman 19 16 13 21 30; Preller 21 25 20 27 7. On a face the lit planes are dL 0 to 3, the half tone 6 to 10, the shade 12 to 20; a border is 5 to 10 mm wide. | `planned`, on half of the grid. Skin: the light the study plans on the head (`S.tones`, raw), half of it as it is and half calmed over 3.4 mm, so that every border is a gradation; a tenth of steps in it, for a head is seen in planes; more tone where the form turns away on the side of the shade. Round the eyes tone is held back: the eye itself is the dark there. Skin that is dark by nature is dL 10 to 40 and keeps its lights. Cloth: only its colour and the great light; what a fold does is drawn. Hair: see there. Everything by the distance from the head. |
| **The tone.** Rows of strokes, the arm swinging like a pendulum. A broad blunt layer first, a sharper one a little turned over it, a fine one last. | Row to row: face .5 to .8 mm, clothes .55 to .9, ground .8 to 1. Cheek strokes 3 to 6 mm, folds 8 to 20, ground 13 to 24. One slant for the hand, 25 to 40°, from which each area parts by 15 to 50°; on the skin 45 to 65°, giving in to the form. | `Tone` writes **every stroke as a line of its own** (12 points, pressed at the start, hooked at some ends, lifted and set down again at the seams of a sheaf). Clothes and ground (`rows`): `fieldsOf` cuts the clothes into areas, a garment by the parts of the body it covers (`S.cloth.panels`), each with a slant of its own: a sleeve round the arm, a lapel across, neighbours at least 14° apart. Skin (`flow`): strokes of 3 to 9 mm in sheaves of 4 to 13, each set beside the last, along the way of the form (`S.form`) but never more than half a right angle from the slant of the hand; three layers 20 to 30° apart. What a layer has to give is read from a table (`roundsOf`). A soft layer (`rub`) lies under them. Towards the light rows fall out, and what is under the least tone is paper. |
| **The ground.** Not decoration: it is what makes linen white. A patch of soft tone behind the shoulders, darkest some way off, gone before the border. Many sheets have none. | Cogniet dL 12 beside the chest, 8 on the other side. Kruseman 10 to 30, down to the arm. Preller, Ingres: none. | `airOf`: none, one side, both, a low shadow out of which the shoulders rise, or a thin tone all over that is spared at the borders; by the hand, the seed, the year and who it is (two sitters of one seed share neither the ground nor the sheet). It ends where its strokes end, each at its own place. A room that was asked for (`background`) is drawn with the same strokes. |
| **The outlines.** Long, in one go from the wrist, light where the light falls, pressed where form dives under form; about a third are gone over once more. | .22 to .32 mm wide, pressed lapel .44; at our pixel .34 to .54. dL 4 light, 10 to 14 firm, 20 to 33 pressed. In one go 30 to 80 mm. | `outlines` draws the paths of the study (`S.outline`, seams, hands) in pulls of 18 to 56 mm (`S.pulls`). The weight depends on which way the edge faces the light, on what it parts and on a slow unrest of the hand; pressed only where something goes under; on the side of the light up to a quarter is not drawn; where tone already stands against paper the line falls to a half. A head seen from the side is told by its outline: there it is firm from the hair to the chin. An edge that runs to and fro (lace, a frill) is one light loop, lifted now and then. |
| **The folds.** A line in the hollow of each, pressed where the cloth is held, and beside it a leaf of shade, scribbled with a few strokes that run nearly along the fold. | A wedge of 5 to 15 strokes, hooked together at the ends, 2 to 8 mm wide and 15 to 60 long. | `folds`, from the valleys the study finds in the cloth (`S.cloth.folds`): the long and the deep ones, 18 to 24 of them; none beside another of the same way. A line that swells at the root and runs on, thin, after the shade has ended; and one or two leaves (`scribble`: one line to and fro without lifting the lead), dark at the crease, fading to the far side and to the end with ragged strokes, never over the border of the thing. |
| **The features.** A point cut fine, set down with thought: the lid in three or four touches, the iris grey and darker under the lid, one light left as paper. | Darkest place of an eye dL 47 to 51, and somewhere the hair is as dark. The parting of the lips dL 35 to 45 at the corners, 20 to 28 in the middle. | `likeness`, from the lines of this very face (`S.face`). Eye: a grey under the lid and in the corners of the ball; the iris in 16 to 46 strokes from the rim towards the pupil, dark under the lid and light opposite the lamp; its rim, clipped by the lids; the pupil, filled; the light of the window stays paper; the lower lid, the fold above, and last the upper lid in three touches, heaviest over the iris, running a little past the outer corner. Nose: one mass under the tip that holds both nostrils and leans over to the shade, the nostrils pressed into it, each wing one short curve. Mouth: a calm parting with touches at corners and middle, the upper lip a tone, the lower one told by the shadow under it. Brows: a soft dark, then hairs in their rows. Ears, jaw and the furrows of age as this head has them. |
| **Hair.** Broad tone along the lock with the light left open, darker sheaves in the hollows, and last 60 to 150 single hairs of 5 to 15 mm, half of them over the edge into the face or the air. | Dark hair, median dL 38 to 40; the light on the crown 8 to 15, the hollows 48 to 55. | `hairLight` ranks every place of this head from its deepest hollow to its brightest crown, so that a fifth is light and a sixth lies in the hollows whatever the lamp made of it; the tone thins over some 3 mm towards the skin. `Tone.flow` along the locks: a broad soft round, a second, sharp darks between them; a part of the strokes goes out over the border and dies there. Hair that coils is made of small hooks and rings. A ring of hair is closed behind (`knots`). Then `strands`, the single hairs. |
| **Small things and what lies on the skin.** Buttons, beads, a chain, a frill; freckles, moles, scars; paint and tattoo. | A button: a whole ring and one dark crescent. | Buttons and brooches from `S.cloth.trims`: ring, crescent, a short shadow. `chains`: link by link, one lying, one on its edge. `marks` after the features and before the hair that falls over them. |
| **The name**, and the mount. | | Loops nobody can read on about half of the sheets, only on empty paper; a ruled border on about one in ten, only where nothing of the drawing runs through it; the mount shows 2 to 5 mm on half of them. The cut wanders by a few tenths of a millimetre, one corner is blunt, and the shadow is there only where the sheet stands off. |

**Whose hand.** `spec.medium.style`: `contour` (Ingres and his time: a sure line, clothes in a few exact strokes, the face in the finest tone, half of the sheets without a ground), `sketch` (Cogniet, Preller: open rows, deep hair), `stump` (Kruseman: full and close, the darkest). The planner chooses by country and year (`lib/draughtsmen.cjs`), else the seed.

Options: `style`, `mm` (width of the sheet, else by the head), `col` or `paper: '#hex'`, `ground: false`, `edge` true or false (the mount), `signed: false`.

**Whose tone it is.** Each hand has three keys (skin, hair, cloth: how dark white and black come out in it, of what graphite can do). The mean tone of the skin, the hair and every stuff is measured once the light is planned, and moved to what its own colour asks for (`SI.own.key`); the light on it stays as it was planned. Fair hair stays pale (its key is a curve, so that only dark hair gets much graphite), a figured belt keeps its light leaves. Black hair is rubbed in first: with bare paper between the hairs it was as grey as brown hair.

**Dark skin.** Every skin gets a window of the same height on the scale of the tool, and how dark somebody is only moves the window; below it lie hair, pupils, nostrils and the parting of the lips. So the light runs over a dark face in as many steps as over a fair one (`planned`, some 35 L* from the bone in the light to the deep shade), and that whole range is then moved down as far as the sitter's own colour asks for, never deeper than `foot`. The soft coats that are rubbed in carry how dark he is (`RUB`), and the strokes lie over them round the form. The lines of the features are pressed harder, for the same touch tells less on a tone than on bare paper. The white of an eye is as dark as it is itself and never bare paper. Before (December 2026) the tone of the skin and the shade were laid on top of each other, both ran into the last steps of the lead, and what came out was an even net with two white eyes. We measured on real drawings (L* of the face at the fifth, the middle and the last twentieth of its places, blurred to arm's length): Dürer's man 64, 83, 89 and his Katharina 72, 82, 85, both light hands that move the window little; Girodet's Belley 20, 38, 60. No pencil portrait of a dark sitter was at hand to measure: that graphite, which ends at L 30, can only move the window half as far as charcoal is our conclusion. (Dürer: https://blackcentraleurope.com/sources/1500-1750/albrecht-durers-sketches-1508-1521/; Belley: https://www.artic.edu/artworks/44272)

**The head in the shade** (`light: 'shroud'`): not a face but an egg that stands in the shade of its own hair or hat (`shroudTone`). A band of light runs along temple, cheek and jaw on the side of the window, planned at dL 3 to 8 (on a finished sheet about 8, the core 36); the core of the shade lies beyond the middle, a paler turn at the far edge; the shadow of the hair is dark at the brow and gone half way down. The strokes lie in four broad directions, one to a plane: brow, lit side, shade, jaw. Of the sitter's own face nothing is asked, not even its slopes; hair, linen and coat are drawn as for anybody.

## The state of keeping

Carbon does not fade. What goes is the paper: it browns, more so at the borders where the air reached it, and gets brown specks. Ours is a sheet from a good collection: full blacks, margins one or two dL browner, a handful of specks of .2 to .5 mm, sown by the seed of the sheet (`sown`; see the note below) and none on the face, no window of an old mount, no tide lines, no glue.

## What our first maker did wrong

It was hardly drawn: tone was thought per stroke, so coats stayed white paper with squiggles, eyes floated in a blank face, and lines came in two parallel rails of .6 mm with holes where a threshold failed. Its paper tooth was .25 to .5 mm coarse and even light touches greyed every pixel, which reads as an airbrush. What did *not* work on the way: contact as yes or no on every point (salt and pepper: a worn lead leaves a film, not a crumb); open rows of broad strokes of one pitch for ground and coat (a comb, then a fingerprint: at .84 mm width they need two finer layers instead); leaving light lines in hair (scraperboard); one slant for coat, skin and ground alike, however well the rows were made (a raster over a photograph); taking the light of the modelled head as the plan of the tone (a filter over a render); a shade under every fold (dents); a comb of short strokes across a fold; hatching by a formula over the pixels (it always looks like grain with a direction: a row has to be a list of strokes that begin and end); strokes of one width with a flat profile (engraving); a dark band inside an outline (a cut-out); a clip at the edge of the hair (a wig).

## Where paint and marks go

`marks` lies after the features and before `strands`: over the modelling, under the hair that falls across. Paint, clay and tattoos (`SI.skinArt.stamp`) and the own darks of feathers, beads and borders (`SI.study.lay.told`) belong to the tone and are filled in with the same strokes.

## What is still not right

- A head-dress that is modelled as one bulb (the turban of a man from Delhi, a cap) shows folds but no windings: the bands are not in the form, so no outline can find them. A turban wound from eight or ten bands has to come from the maker of the clothes.
- Folds are leaves of a few sizes; the zigzag of small creases at a crooked elbow, one running into the next as on the sleeves of Grantham, is still told by separate marks.
- Hair is drawn along the locks the model has. Its outer edge is that of the model too: a high crest or a square corner stays where a draughtsman would have drawn it softer.
- Ends of a bow are cut square, and a frill is a light loop: lace has no pattern of its own here, though the study could give it (`S.cloth.laces`).
- Wood has the same strokes as cloth; a chair is told by its outline.
- The stump itself, a rolled paper that pushes the lead into the pits, is told by the soft layer under the strokes and not by rubbing across borders.
- No touch of red on lip and cheek (Britain, 1800 to 1840).
- All sitters look out with a closed mouth; that is the pose, not the pencil.

A note for the other styles: `gpu.js` hands `uint` uniforms to no setter, so `uniform uint seed` is always 0 and `K.bits` puts its specks at the same places on every sheet. The pencil moves them by its own seed (`paper.sown`); the others still have the fault.

## Beside the real ones

At 4.27 px to the millimetre: how much of it is darker than the bare sheet by under 3, 3 to 10, 10 to 20, 20 to 35 and over 35 L*, and the contrast (rms of L*) in bands around .25, .5, 1, 2, 4 and 8 mm.

| | share of the head | contrast by size, head | contrast by size, face alone |
|---|---|---|---|
| Cogniet | 20 23 16 24 17 | 1.0 2.4 1.8 1.7 2.0 2.7 | .5 1.3 1.2 1.5 1.8 2.2 |
| our sketch, a man with long hair | 38 21 12 15 14 | .7 1.9 1.9 1.9 2.3 2.9 | .5 1.4 1.4 1.6 2.1 2.5 |
| Preller | 0 29 25 34 12 | .6 1.6 1.2 1.4 1.7 2.4 | .6 1.4 1.1 1.4 1.7 2.5 |
| our sketch, a man with a full beard | 11 14 19 22 34 | .7 2.0 2.1 2.2 2.5 3.2 | .6 1.7 1.6 1.7 2.2 3.0 |
| Ingres | 51 21 20 7 0 | .8 1.9 1.4 1.5 1.6 1.6 | .5 1.2 1.0 1.2 1.6 1.6 |
| our contour, a lady with ringlets | 51 13 14 17 5 | .7 1.8 1.7 1.7 2.0 2.4 | .5 1.4 1.3 1.4 1.9 2.1 |

At .25 and .5 mm our faces lie within a fifth of the real ones; around 1 mm, where the rows of strokes are, they have up to two fifths more contrast than the finished sheets of Preller and Ingres. The hair of our contour hand is darker than that of Ingres. Seen three times enlarged, a real line is broken up by the grain of the paper more than ours.

## What it costs

Four sitters, all on a very busy machine (load 45 to 56), each pair measured one straight after the other.

| whole sheet, `tools/cost.cjs` | processor | clock |
|---|---|---|
| the maker before this one, engine of that day | 1.84 s | 1395 ms |
| this one, engine of today | 2.30 s | 1753 ms |
| the maker before this one in the engine of today | 2.10 s | 1633 ms |
| this one in the engine of today | 2.17 s | 1667 ms |

So most of what a sheet costs more than before comes from the engine: hands that are laid on the lap, sleeves that let them out. By stages (`tools/stages.cjs`, three rounds, mean) the drawing step takes 347 ms, the maker before 214 in the same engine. The study is the difference, some 100 to 150 ms at that load (who is who 30 to 60, outlines and face 45 to 80, clothes 15 to 30, the light 4 to 15). The hand itself takes 90 to 180: reading the sitter 25 to 45, the plan 30 to 45, rows and sheaves 45 to 70, folds, lines and features 15 to 30. That is over the 200 ms that were asked for; how it stands on a machine that is not busy was not measured.

## The pots

`SI.pots.of.pencil`: graphite, light and pressed, and the sheet.

| What there was | Where and when | In a picture today | Source |
|---|---|---|---|
| Graphite from Borrowdale in England, sawn | known by the 1560s, Gesner draws the holder in 1565, in Italy in the 1580s | `#494644`, pressed `#3e3c3a` | (9), https://en.wikipedia.org/wiki/Plumbago_drawing |
| Graphite powder baked with clay, in grades from hard to soft | Conté, France, 1795 | the same grey; the soft grades lie thicker | (1) |
| Wove paper, cream, now and then tinted | the style begins in 1790 | twelve sheets, whiter after 1935 | (6) |

Was never there: black. Pressed as hard as it goes graphite shines, and a photograph shows it at L 25 to 28; black chalk gets to 15. A black coat is a dark grey one, and that is what we draw.

**How fine.** Finer than our pixel: .06 to .10 mm. Threads, lace and single hairs are right here.

## Sources

1. Composition of leads by grade, the 2 µm layer, roughness of papers: https://arxiv.org/pdf/1604.01540
2. M. Sousa, J. Buchanan, model of pencil, blenders and erasers, 1999: https://graphicsinterface.org/wp-content/uploads/gi1999-21.pdf
3. A weighed layer of graphite: https://arxiv.org/pdf/1806.01690
4. History of Drawing, chapter 6, on Ingres (a teaching text): https://historyofdrawing.com/?page_id=9
5. G. W. Koch, *Pencil Sketching*, 1913: https://archive.org/download/pencilsketching00koch/pencilsketching00koch_djvu.txt
6. The Morgan Library, "Ingres: Materials and Methods" (read in extracts only): https://www.themorgan.org/blog/ingres-morgan-materials-and-methods
7. V. Bertin, graphite on paper under the microscope: https://www.loma.cnrs.fr/bertin-24-march-2026/
8. K. Grant, on the graphite portraits of Ingres, 2000 (abstract): https://cool.culturalheritage.org/coolaic/sg/bpg/annual/v19/bp19-11.html
9. The Metropolitan Museum on graphite (read in extracts only): https://www.metmuseum.org/perspectives/materials-and-techniques-drawing-graphite

Measures of the drawings are our own, from the museums' photographs brought to our scale; one of them (Ingres, Cleveland) is trimmed, its scale good to 3 %. "Highly finished" rests on two works, "stump" on one.
