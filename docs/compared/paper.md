# Works on paper and ivory, compared with real ones

Between 9 and 16 public works were kept for each technique and looked at beside ours, the same kind of sitter side by side (`tools/beside.cjs`). Their titles, holders and licences are in `docs/references/SET.json`; a number below is the place in that list. Crayon has no list of its own.

L is lightness 0 to 100, C is strength of colour. "2 %" means the darkest fiftieth of the picture.

## What gave nearly all of them away

- **Everything was finished alike.** A real portrait drawing carries the head to the end and leaves the coat as a few lines (pencil 5, 7, 8; red chalk 2, 5; chalks 3, 9). Ours shaded every button. Now `dress` decides, from the seed, how far the clothes are carried, and mostly it is not far.
- **The head was always the same size at the same height.** Now it differs from sheet to sheet, within what is usual for the technique.
- **One paper for all.** Real sheets have browned, some to buff, some to tan. The colour of the sheet now follows the seed.
- **The mouth.** It was a dark, even line that rose in the middle. It now dips in the middle, its ends are short and soft, and there is a little shade under the lower lip.
- **Hair ended like a helmet.** It now starts from loose lines at brow, temple and nape, and has large light and dark masses instead of an even texture.
- **Outlines ran on at one strength.** They now break off in the light, press in the shadow, and in the soft sticks the side of the stick goes along with them.

## The drawn techniques, third round

Critics who did not know which was which still found every drawing of ours: one field of hatching at 45 degrees over the face, an outline like a wire, a lower edge like a comb, grey where a real sheet has black, and dress and head told by the same stroke. All six were then drawn again by one piece of code that lays strokes until the tone of a place is met. Beside the older hand, on the same sitters, that lost for the four sticks and won for the lithograph (`judged.md`). So there are two hands now.

**The sticks: pencil, red chalk, charcoal, chalks** (`engine/media-sticks.js`). Broad parallel strokes run across the forms, the contour is pressed where the form turns away, paper stays open in the light, and the clothes are a few lines and the shade of their folds. The ways of working (`medium.style`) are listed at the head of that file; the planner chooses them by country and year (`lib/draughtsmen.cjs`). A dark skin has its own tone with the lights left open, and white chalk where the sheet is coloured.

- **Pencil** (9 works): the clean contour, the romantic sketch, the stumped head. Clothes as line and a little fold shade, small heads with air, cream to buff sheets, bare paper behind most heads. Still off: few searching lines; ruffles, shawls and the long quick curves of Ingres' coats; long curls are missing.
- **Red chalk** (now 18 works): has been drawn anew by its own code since, `engine/media-redchalk.js`; the process, the numbers and what is still off are in `docs/craft/redchalk.md`.
- **Charcoal** (12): the sketch; the head told in masses; the academy's stumped head whose coat ends at the shoulders (8 to 11); the head before a dark upright slab of about 1885 to 1945 (5). Still off: grounds wiped with cloth and bread are richer (4, 5), the coat of the academy head ends a little too neatly.
- **Chalks** (10): real sheets are tan to brown, L 40 to 66 (3, 8, 9), dark enough for the white to work; the white sits on a few lights and the linen, the red on cheek and lip is quiet. Still off: the white on a forehead can look like shine; whole costumes (4, 8) are rare.

**Lithograph and crayon** have been begun anew since, each with its own file and its own page: `engine/media-lithograph.js` and `docs/craft/lithograph.md`, `engine/media-crayon.js` and `docs/craft/crayon.md`.

## Silhouette (10 works, `engine/media-silhouette.js`)

- The head is the sitter's own shadow; from the nape and the jaw down the cutter makes neck and breast himself, in long clean curves that end in one of several customary ways. The dress of the year is told at the edge: high collar, bow, frill, ruffle, ribbon, queue, comb.
- Cut and glued, hollow-cut over dark silk (most of the museum's are: 4 to 7, 9), in an oval, or painted; hair ends and lace with the pen.
- Still off: caps can be a lump; gilt is rare; real sheets are more torn and stained.

## Watercolour and wash (9 works)

- Everything was too pale: our darks stopped at L 50 to 56, the coats and hair of real ones go to L 29 to 35. Coats and hair are deeper now, and coats are drawn out with clean water at the bottom.
- About two in five of the years 1770 to 1840 are painted in an oval, ground and all (1, 2, 3).
- The strokes on the face made freckles. They are finer and closer in tone.
- Still off: a real face has more bare paper and fewer strokes; the folds of white linen are thin.

## Miniature (13 works)

- Ours was a pale card, C 13 to 15 against 16 to 40. The sky ground, blue and red coats and the red of lips and cheeks are stronger, the darks of a man in a dark coat go down to L 16 (before 30 to 40, real 5 to 24).
- Nearly all real ones of these years are oval, in a gold rim with a loop. So are most of ours.
- Still off: the face is smoother than the hatching of a real one, the hair lacks curls, cloth looks modelled rather than touched in.
- Showed it best: 2, 4, 8, 12.

## Pastel (16 works)

- Before 1880: the ground was too light and flat. It is now olive, grey, blue, sky or brown, lighter beside the dark cheek; the coat sinks into shade towards the bottom, coats are stronger and linen is whiter (1, 11 to 16).
- After 1880: nearly half now cover the whole sheet with strokes of several colours on a dark ground (5, 6, 7). The others keep a halo of strokes on bare paper.
- Still off: wigs are seldom powdered (the planner gives the colour), the faces of the old kind are too smooth, and the strokes of the later kind are more even than a real hand's.

## Second round: pastel, miniature, wash

- All three: thrown shadows lifted (`clear`), folds of age kept, dark skin with warm lights and with lines in its own brown, linen less yellow, brown eyes brown, white feathers white, folds in the clothes (`SI.hang`), dark blue nearly black.
- Pastel before 1880: deeper and warmer flesh with cool grey half tones, no even speckle on the skin. The old and the dark sitters come closest of all (10, 12, 16).
- Pastel after 1880: broken colour, open strokes of blue, green, rose and yellow beside each other (`medium.broken`, 0 to 1; about half by chance, nearly always on a covered sheet), quiet in the light and on the young. On a
  covered dark sheet the face is dimmer. Still off beside 7: ours is drawn first and coloured after, while the real one finds the form with the colour; hair and edges are too definite.
- Miniature: finer and calmer touches, greyer eyes, softer ground. Still off: the coat is modelled more than touched in.
- Wash: the form is carried by the wash, and the touches on the face are few. Still off: less bare paper in the face than on a real one.

## Third round: pastel, miniature, wash

- **Pastel before 1880:** the border of a thrown shadow stood on the forehead like a cut. Skin is now blended over one to two centimetres and only the features are drawn over it (`C2.from`, two widths); shadows are browner and less orange, the brow is
  darker, hair ends in loose powdered hairs, the lights are keyed last to nearly white. A good half show the edge of the sheet as it looks out of its frame (`sheetEdge`, `medium.edge: false` for none).
- **Pastel after 1880:** several chalks side by side in face, hair and coat, the lit folds set down as single strokes (`crests`). Where a room stands behind the sitter the sheet is covered to its edges and so is he; before, the coat gave out before a painted
  wall and left a hole in the shape of a body.
- **Miniature:** white cloth is the bare ivory with a breath of blue-grey. Coats are matt wool, their folds half as deep. The cases differ: a plain gilt rim, a plaited or a beaded one, copper, blue enamel, on light or dark cloth.
- **Wash:** a mount with lines ruled in ink and a band of colour, pencil hatching beside the head, pools with a dried rim, less in the face.
- Still off: the later pastel is still a drawing that was coloured, with hair and jaw too definite, beside a real one that finds the form with the chalk; a picture on the wall behind it is out of focus, which chalk never is; the locks of
  miniatures are too regular and nobody has the loose curls of 1790; the outlines of a wash are equally strong everywhere.

## Fourth look (December 2026): the colours of the box, and the threads

- **Colours.** A violet, magenta, cyan or bright green coat was as loud in 1770 as it is today, and a royal blue came out as a greyish violet. All three now keep to what their pots could give in that year (`docs/craft/pots-of-painters.md`); whoever is dressed in ordinary colours looks as before.
- **Threads.** On white woven cloth miniature and pastel showed the weave, thread by thread, with dark gaps and moire. A miniature is 5 to 8 cm high: a thread would be .03 mm wide. Threads and the light on them now melt into the cloth (`SI.painted.print`); a print, a cross, a bead and a flower stay.

## Fifth look (30 December 2026): what each of them is made of

- **Wash** looked airbrushed: soft gradients over a whole sleeve, a cloud for a ground. Folds, shade on skin and the ground are now laps of a brush: each a flat tone with an edge, dried crisp on one side and drawn out with water on the other (`LAID`; `setting(…, {edge})` for the ground, which ends in two laps). Skin and hair are no longer lifted out of the wash by a last glaze that knew every hair.
- **Wash and miniature** had no white paint, by a rule that was never one (sources in `docs/craft/pots-of-painters.md`). A wash has a few touches of body colour, a miniature has its linen painted with opaque white on the lights.
- **Miniature and pastel** broke braids into beads: hair between two ribbons was taken for hair that thins out. Hair with cloth or hair on both sides is whole now.
- **Pastel** dragged the broad stick over small figures in their own colour and lost the crosses and leaves of a dress. They are set down again with a harder stick. Its rouge made brown faces red; it is half as strong there, and flesh that has drifted more than three steps from the sitter is brought back. A cap from before there were pots (`cap`) made every red and blue a tired one; now the box of the year is the limit. The shade in which the old pastel lets a figure go under turned a straw skirt brown: it takes half as much from cloth as from the ground. And the blue of the sheet, seen through dark hair, made a black beard grey: hair has its own colour under it.
- Still off: in a wash the face itself is still shaded more smoothly than a hand does it with a brush.
