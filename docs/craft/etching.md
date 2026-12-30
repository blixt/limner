# Etching and dry point

How a portrait was drawn through wax, bitten, wiped and printed, what was measured on real prints, and what our code does for each step. The code: `engine/media-etching.js` (sheet, plate, order of work, acid, ink, press), `engine/media-etching-hand.js` (needle, rows, tones), `engine/media-etching-sitter.js` (which lines a face, hair, cloth and a wall get). The prints named here are in `docs/references/etching.json`.

Before 1800 our sheet is the trimmed print, 142 to 152 mm wide, 6.9 px to the millimetre; later it is a broad sheet of 148 to 154 mm with a plate of about 120 by 160 mm in it. A furrow is .4 to 1.7 px broad, so a line is never painted: every pixel gets the exact share of it that the furrow covers.

**In one sentence.** An etching has one black: a line is there or it is not, and tone is how much of the paper the lines cover, never how strongly one was drawn.

## The real process, and ours

| The workshop | Measured on the prints | In our code |
|---|---|---|
| **The plan.** The etcher decides the masses before the first stroke: what stays paper, what gets one row, what is crossed, what closes. | On full plates 10 to 54 % of the picture is a closed dark mass (median 32 %); a black coat is 31 to 97 % dark. Our first maker: 1 %. | `E.wants`: a map of the tone wanted, one value to 4 px. Skin comes from the study's tones, measured against the light places of *this* skin, so that a dark face keeps its own lights; how dark all of it is comes from its colour ("Whose tone it is", below). Every garment is spread about its own mean; wool in the light keeps one open row, and a garment that is paper in the light is crossed in the shade and never closed (else its shade looks like another thing). `E.plan` then settles the face: how much of it stays paper (with the close hand about half to two thirds; with Zorn's hand a quarter to a third, on the side of the lamp), and where rows may cross. A cloak is planned by itself (`masses`): its light is made calm over 4 mm and set in steps, a step for a row, and three to five of the study's strongest folds, no two nearer than 5.5 mm, are laid in: closed and crisp along the valley, dying towards the ridge, with a crest of uneven breadth beside the edge. |
| **Ground and needle.** Copper under a skin of wax, mastic and asphaltum, blackened. The needle only has to lay the copper bare, so the hand is as free as with a pen, and pressure does not swell the line (Faithorne). Where it fails to go through, the line breaks. | One breadth from end to end, blunt ends, gaps of about .3 mm. Free lines 60 to 280 thousandths wide, median 100 to 140 before 1700, 160 to 280 with Zorn. | `E.Plate.line`: a list of short straight furrows with round ends, 7 % of the lines with a gap, breadth ±7 % from line to line (±16 % for a broad needle, which turns in the hand). Needle .045 to .06 mm, for the quick hand .08. |
| **The rows.** The wrist lies still and pulls line beside line, all bowed the same way; then it is set down again. | 3.3 to 4.4 mm of line on a square millimetre in crossed darks. Rembrandt: 23 to 34 % of the strokes within the strongest 30 degrees. Zorn: 63 to 90 %. | `E.lay`: runs of 8 to 24 lines from one base, 2 to 11 mm long, .25 to .37 mm apart, along the form (`form.way`, and small shapes of shade along themselves, `E.along`). Up to four rows, each from its own depth of tone on. `E.slash`: one slant for the whole plate, through wall, coat and face. On skin the same slant (within 6 degrees) with a finer needle (.10 mm, bitten to .12 to .16), .78 mm apart in the half tone and .39 in the shade, 8 to 20 mm long (measured on Granberg: .85 mm on the brow, .73 on the cheek); short rows cross it only in the knots of eye, nose and mouth. On skin of the close hand the lines are 1.4 to 3.4 mm long and .27 mm apart and follow a way made calm over 2.4 mm (`E.calmed`), a nest of 7 to 18 lines bends as the cheek bends (`follow`). On a cloak the first row runs down the cloth as its folds hang (`Z.fall`), and the others cross it. |
| **Towards the light** the line breaks into flicks and then points. | 19 to 129 points to the square centimetre in the light of a face before 1700, 4 to 14 with Zorn. | `E.flicks`: at the edge of the light, along the row they continue; few on young women and children. |
| **Eyes, mouth, edges.** Nothing is closed by a ring. | The upper lid is the dark line; an iris is a handful of strokes; the mouth is one line with a soft row under the lower lip. Outlines are thin and lost towards the light. | `E.face`: the iris hangs from the lid in 6 to 10 ragged strokes, doubled in the shade of the lid; lower lid, wing and folds are found and lost; no line round the lips. With Zorn's hand there is no outline of nose, mouth or chin at all: `knots` darkens the socket, the side of the nose, the place under it, the corners of the mouth and under the lip until short rows cross there, the mouth is a dozen short strokes (`knot`), and under the chin the rows change. `E.contour`: about a third of an outline towards the lamp is left out, and the rest goes over between two bites. A button is a sickle of three to five strokes. |
| **The shade of a hat.** | Bonus and Tholinx: right under the brim the forehead is crossed, then one row, then flicks and points into the brow, and no strip of light between. | `brim`: how far the hat stands before the skin says how long its shade is (.55 of it, at most 6 mm on the plate); a cap of thin linen throws a pale one. The front edge of a brim is one bare line. |
| **Hair and skin** have no cut edge between them. | Some hairs lie on the forehead. | `E.stragglers`: short hairs along the comb, up to 1 mm in, never over nose or eye. A cropped beard is skin with hairs fanning out on it: the rows of the cheek run through. |
| **Stopping out.** Biting goes in steps; the finished light lines are varnished and the others go back. Lalanne's trial plate: 3, 6, 10, 20, 30 minutes. Every step makes the line broader as well as deeper. | A plate has three or four families of breadth, not a sliding scale. | A line lies in the acid for 4, 8, 11, 14 or 18 minutes by the tone it stands in; breadth = needle + .0055 mm for a minute, ink 8 + 3 µm for a minute. The rule was fitted to measured lines and Lalanne's times: it is ours. Walls of a furrow are ragged by 6 to 7 thousandths. |
| **Broken ground.** Lines too close: the wall between them falls and the copper sinks as a flat that holds less ink. | A grey, grainy patch inside the black, L* 31 to 33. | Walls thinner than about .05 mm close to a grainy film, dark but not black. |
| **Dry point.** Steel straight into copper. Held aslant it throws up a ridge on one side that holds ink and prints like velvet; good for some 30 prints. | Burr up to twice the breadth of the line, L* 26 to 35 against 11 to 24 for bitten black; ends pointed. | `E.Plate.scratch`: the line enters and leaves the metal by degrees; the ridge lies on the side of the needle's lean and falls off by itself. `spec.medium.burr` says how much of it is left. |
| **Ink and wiping.** Carbon black with a little bistre or burnt sienna. The palm leaves a film; a soft rag draws ink out of the lines on to their edges (retroussage). | Beside a line the paper is darker by 19, 10, 7 and 4 L* at .12, .2, .3 and .5 mm (Zorn more, Rembrandt a third of it, Van Dyck none). | Ink is a thickness in µm and coloured by what it swallows, in linear light: thick ink is cold and black, thin ink brown, the film warmest. `PULL` adds film, halo, drag of the last wipe, and a few hair scratches. Dust and pits (`dust`) are set one by one for each plate, about 5 to the square centimetre, .02 to .07 mm, gathered in places. |
| **The edge of the plate** is filed to a bevel, and ink stays in its rim. | Etched plates: black along 23 to 75 % of the edge in runs of 2 to 15 mm. Dry points: almost none. | A bevel wiped nearly clean, then one soft grey, grainy band of 0 to 2 mm along the whole edge, black only in the rim itself; no loose chips. None in dry point. |
| **The press** forces damp paper into the plate: smooth, ironed paper inside, rough paper outside, a step between. | Blank plate 1 to 5 L* darker than the margin. | The grain and the laid lines are calmed inside the plate, the step has a lit and a shaded side. |
| **Paper.** 1650: laid or Asian paper, trimmed to the plate mark. 1890: broad cream sheets, now and then with a golden tissue glued on in the press. | Lutma #dfdac8, Tholinx #d8d1c0, Brueghel #ebe5d3, De Jonghe #c4b99c; later margins #ecd6bb to #f2decb, blank plate #d6c0a6 to #dbc4ad; tissue #d0a982 to #ddba93. | `PAPERS`, by year and seed. The tissue on one sheet in five of the later etchings: that share is a guess (one of the seven looked at has it). |

An ink ridge stands about 20 µm over the sheet (from a patent on intaglio relief): too low to be seen in flat light, so none is drawn.

**A dark face.** Wenceslaus Hollar etched the head of a young black boy in 1645 (https://www.artic.edu/artworks/18605): one fine crossed net over the whole face, opened where the light stands (brow, the bone over the eye, cheek, nose, lip), the hair darker than any part of the skin, the white of the eye toned with rows of its own. Seen from a step away his face lies between L 28 and 46, its middle at 36, the hair at 26. So in ours every place of a brown skin gets the ink that the window of that skin says (`SI.tone.share`, `engine/media-tone.js`), whichever hand holds the needle; the rows cross in its darkest third only; the white of the eye has fine level rows. The quick hand's slant over a brown face is closer, swells with the shade, is crossed wherever the tone asks for it, and a few rows go round the form.

**Whose tone it is.** The map of the tone wanted (`E.wants`) is measured once the light is planned, and moved to what its own colour asks for (`SI.own.key`): hair and cloth in every plate, brown skin by a base of rows that is the closer the darker it is. The slant that a quick hand throws over everything is a shade and no colour; on a fair face it stays open. On a plate that is worked closely the rows that model a fair face are many and thin, so it needs less of them for the same tone than a brown one. After the key the light half of a fair face is left bare again: with even a thin row all over, a very fair woman came out darker than a man painted red. Short fair hair is fair: few lines, wide apart. The middle browns ask for less than the scale says, for close rows cover more than they were planned to.

## Whose hand

By year and seed; `spec.medium.hand` chooses one, `spec.medium.ground` what stands behind.

- `close`, 1630 to 1880, after Rembrandt's portraits of the 1650s. Behind: a cast shade on the wall that stops in stroke ends, a dark room, or a dark corner. Some plates keep an empty strip below, as for a name.
- `open`, 1630 to 1641, after Van Dyck: the head is finished, the body is thin contours and the shade of a few folds, nothing behind.
- `quick`, from 1885, after Zorn, whose parallel line begins about 1889: one slant over everything, hardly an outline, bare plate against a dark mass, at times a picture or a door behind.
- `point`, 1870 to 1915, after Desboutin, Helleu and Morisot: dry point.

A face that is withheld (`light: 'shroud'`) lies in open rows with paper between the lines, never closed: `E.shroud`. It has three steps, one, two or three rows: brow, ridge of the nose and cheek bones a row lighter; sockets, the side of the nose, the places under nose and lip and the far cheek a row darker. All of it is told from the standard head and is the same for everybody, so it is plainly a head in the shade and nothing of this sitter's. No lid, no eye, no nostril and no line of a mouth is drawn, though the shaded faces of Zorn have them: that is a rule of the library. Colour of skin and eyes do not reach it. A fair beard lies in the same shade as the face, dark hair is closed round it, fair hair stays lighter than it.

## The state of keeping

The ink is carbon and does not fade. What goes is the plate (burr first, then the finest lines) and the sheet (foxing, mat burn, stamps, creases). Ours is an early impression, kept in the dark: burr full, finest lines there, black closed. What stays, because no real print is without it: the warm paper, the film, specks, a few scratches, edges that are not quite square.

## What did not work

- Strokes that fade out: they read as soft pencil. A bitten line cannot do that.
- A new slant for every patch of cloth: fur.
- Dark skin by the absolute tone: a solid black face with glaring eyes. Now the lights of a skin are its own. The next plan took that of a fair face and laid it darker: rows cover more than they are planned to, nose and lips closed, and a quick hand's slant stood before the face like a fence. See "A dark face".
- One even width for a broad needle: ruled by a machine.
- Flicks as a pattern over a whole cheek: beard or measles. They belong to the last millimetres before the light.
- Rows in the way of every small patch of tone: a young woman gets a beard. One calm way, and few crossings.
- Specks from a noise table: a table of 64 places comes back every 27 mm, and the eye finds the rows at once.
- A closed ring round iris, lips or button, and an outline that never stops: a colouring book.
- The light of the figure taken straight as rows on a cloak: soft black tubes between pale stripes of one breadth, airbrushed satin. The masses come first and a few folds after.
- A band round the crown of a hat, looked for where the brim stands before it: found on one hat in three, and then in pieces.
- A nose as a hook, a mouth as one line and a chin as a cut in Zorn's manner: a cartoon in a good etching.
- The rim and the laps of a ruff's mesh as lines: knitting. The pipes are drawn, with a sickle of shade in each.

## What is still not right

- A linen collar whose cloth lets the coat through in the figure keeps a few dark crumbs of it at the shoulder (its torn edge is no longer drawn).
- White cuffs of the quick hand are bare blocks without a fold; the wrist has its shade now.
- The brims of hats are flat, as the figure has them; those of Bonus and Tholinx dip and bend.
- Beside Rembrandt's coats ours look like a coarser net, though the distance from line to line (.27 to .30 mm) is not wider than what was measured on his walls and cheeks (.33 to .34): why is not known yet.
- A broad strap over the breast (`extra_shoulder_strap`) is as broad as the wardrobe cuts it and looks like a board.
- Black hats and coats close to a flat black here and there; a real one keeps slits of paper.
- The cast shade of the close hand can look like a cloud instead of the shade of this sitter. The dark room is calmer than it was and has the edge of a pillar on seven plates of ten, no more.
- There is no chair, table or window: only wall, pillar, shade, picture and door.
- Dresses with a plain chest get one even row; an etcher would invent folds. A small pattern in a neck-cloth becomes a grey mesh.
- The noses, lips and eyes are the studio's, set down with a needle. Rembrandt's search for a contour, two or three lines where one would do, is not there.

## The pots

`SI.pots.of.etching`: one ink and one sheet.

| What there was | Where and when | In a picture today | Source |
|---|---|---|---|
| Carbon black in burnt oil, with a little bistre or burnt sienna | always | `#2d2923` as it stands on the paper | (3) |
| Rag paper; warm Japanese paper now and then | before 1800 | five sheets | (6) |
| Cream papers; a thin gold sheet pasted under the picture | round 1900 | five sheets, `#dcb98f` | page by page in `docs/references/etching.json` |

Other inks can be asked for (`ink`). Several inks dabbed on one plate (à la poupée) were known from Teyler's workshop on, 1685 to 1697, and in the late 1700s for stipple (https://en.wikipedia.org/wiki/%C3%80_la_poup%C3%A9e); we found no portrait of the kind that this style follows printed so, and it is not in the engine.

**How fine.** A furrow is .06 to .25 mm, a wall between two lines holds down to .05 mm. Nothing had to be changed.

## Sources

1. P. Morse, *Rembrandt's Etching Technique: An Example*, Smithsonian, 1966. https://www.gutenberg.org/files/26496/26496.txt
2. M. Lalanne, *A Treatise on Etching*, tr. Koehler, 1880. https://www.gutenberg.org/files/33751/33751-h/33751-h.htm
3. E. S. Lumsden, *The Art of Etching*, 1925. https://archive.org/details/artofetchingcomp00lums
4. W. Faithorne, *The Art of Graveing and Etching*, 1662, after A. Bosse, 1645. https://raw.githubusercontent.com/textcreationpartnership/A40780/master/A40780.xml
5. US patent 6098546, on the relief of intaglio ink. https://patents.google.com/patent/US6098546A/en
6. C. R. Johnson and others, on the chain lines of Rembrandt's papers. https://people.ece.cornell.edu/johnson/JSEH.pdf
7. *The Studio*, 1910, on Zorn's parallel line. https://digi.ub.uni-heidelberg.de/diglit/studio1910a/0139/text_ocr

Not proved: a published depth of old etched lines was not found, stroke lengths and crossing angles were judged by eye, and Zorn's acid is not known to us (his rough, broad lines point to nitric).
