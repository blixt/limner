# Heads, fourth round: the head measured

Written on 29 December 2026. The owner of the library had looked at a page of faces and seen what an anatomist sees: things in the wrong place, and people of any weight with one and the same face. This round measures the finished heads against people, brings the chances in, and gives the head the planes it lacked.

## What people measure, and where it is from

- **Grown people**: the public table of ANSUR II (US Army, 2012; 4,082 men, 1,986 women), reckoned anew for this note: breadth of the head 154.3 / 147.8 mm (men / women), length 199.5 / 189.8, breadth at the cheek bones 142.6 / 133.8, pupils 64.0 / 61.7, root of the nose to chin 122.6 / 113.1, ear hole to crown 131.1 / 126.5, ear 64.2 / 59.4 long, 36.1 / 33.2 broad, 23.2 / 20.4 off the head. They are of every descent the army has.
- **Weight**, from the same table by body mass index 20, 24, 30, 38: cheek bones 134.7, 139.9, 144.6, 151 mm in men and 129.5, 133.3, 136.3, 139.1 in women; the tape from ear to ear under the jaw 294, 306, 323, 340 and 277, 285, 298, 308; round the chin 315, 325, 337, 350 and 301, 309, 320, 326.
- **Nose, lips, lids, the thirds of the face and how children grow (2 to 18)**: Farkas, *Anthropometry of the Head and Face* (1994), and Farkas and others, J Craniofac Surg 16 (2005), 615. **From memory**: neither was at hand. So was the outline of the face from the front (breadth at .4 to .9 of the way from pupil to chin), after the mean face of the 68 landmarks used in face alignment. These numbers are a guide, not a proof; they stand in `tools/heads.cjs`, NORM and Q, where a better table can be put in their place.
- **Ears go on growing**, 62.3 to 67.3 mm in men and 58.5 to 61.4 in women from the young to the oldest soldiers.

`node tools/heads.cjs 60` plans sixty people of twenty four places, 24 to 60 years old, builds their finished heads and says for each of 39 measures how far they lie from an ordinary person of that sex and age. If nature had made them, 1.2 % would lie further than 2.5 deviations, and two people of one sex would lie 1.41 deviations apart in each measure.

## Before and now

| sixty people by chance | before | now | nature |
|---|---|---|---|
| measures beyond 2.5 deviations | 308 of 2,340 (13.2 %) | 51 of 2,340 (2.2 %) | 1.2 % |
| how far two of one sex lie apart | 1.59 | 1.34 | 1.41 |
| ears off the head, mean | 4.1 deviations too close | .4 too close | |
| length of the ear, mean | 1.2 too short | .2 too long | |
| forehead to root of the nose, slope of the forehead | 1.1 and 1.4 too much | .4 and .6 | |

Forty eight children of nine: 32 of 1,872 (1.7 %) beyond 2.5 deviations, 1.17 apart.

What was too much is told in one table (`lib/head-table.cjs`, made by `tools/heads.cjs --table`): what each shape does to each measure. `lib/head-hold.cjs` adds it up for a sitter of chance and, where a measure lies beyond 2.1 deviations (sooner for a broad lower face, which the table tells too low), lets the shapes that push that way give in. Whoever lies within comes out as he went in. What somebody asks for by name is never held, and every slider still goes to its end.

The jaw of every people in `world/looks.json` had been worked out on the old head, whose jaw was narrow, and so all of them were broadened: by .14 of the slider in the mean for men and .31 for women. The ordinary jaw is right now, so the mean of all looks is nought (`tools/looks/skull.cjs` says the same). Before that the women came out 1.6 deviations too broad below the cheeks, young and old, everywhere.

What a people is known for (`world/persons.json`) went on top of a sitter's own face without anybody asking whether both together were a head: the broad cheek bones of Samoa, the Plains and Oaxaca lay four deviations out. They are now held too, at the edge, still the broadest of all.

## The planes

The kit has 270 shapes for the parts of a face, and between the parts one smooth egg. `engine/figure-head.js` adds, once worked out and kept: the temple and the line where the forehead ends, the outer end of the brow, cheek bone and its arch to the ear, the hollow under it, the muscle at the corner of the jaw, the corner itself, the edge of the jaw from ear to chin with its under side, two small knobs of the chin, the groove below the eye, the fold beside the nose, the knot at the corner of the mouth. `engine/face.js` got wings of the nose and the two domes of its tip as forms of their own.

- A jaw seen from below is a bow and not a wedge: from ear to ear round the chin the old head had 24 to 32 mm too little.
- The ear was 53 mm long and lay 16 mm off the head. It grows from where it is joined on, and turns out about that line.
- The eyes of small children had a slit at the root of the nose, from lengthening the lids up to a hard limit. It fades out now.

## Weight and strength

`SI.head.planes(who)` reads the weight as a body mass index (15.5 at -.1, 23.5 at .5, 46 at 1.3). Thin: temple and cheek fall in, arch and jaw stand clear, the bow of the jaw narrows. Heavy: first one even blanket of fat from the cheek bones to the throat, least over nose and lips; then the pads at the cheek, before the ear, along the jaw, under the chin.

| ordinary man, woman of 40 | index 18.5 | 23.5 | 29 | 35 | 46 |
|---|---|---|---|---|---|
| breadth at the cheek bones, mm | 139.7, 133.3 | 141.5, 136.0 | 144.5, 139.1 | 150.3, 145.1 | 161.1, 155.9 |
| the soldiers, read off their line | 134, 128 | 139, 133 | 144, 136 | 149, 138 | none so heavy |

The same thing had been said four times: by the likeness (fat cheeks, double chin), by the shapes `flesh-full` and `flesh-spare` that the slider of weight adds, by `lib/persons.cjs` for rulers known to be heavy, and now by the planes. A heavy face came out as a trapezoid and a thin one as a skull. Now only the planes say it; the two shapes keep their share in the body.

`lib/head-hold.cjs` counts what weight adds by half, and not at all above an index of about 38: a heavy face is broad, and nobody's chin is to be drawn in for it.

## The ends of the sliders

The kit's own shapes were made to be mixed in small doses. `head-square`, `-rectangular`, `-triangular` and `-diamond` pushed the crown into boxes and onions: above the temples a quarter of them is left. A mouth that smiles is drawn apart at the corners as well as up. An ear that lops hangs forward instead of folding flat. Parted lips show a narrow dark line and no longer a gap. Every end of the groups head, forehead, cheeks, jaw, nose, mouth, ears, expression and sides was looked at in plaster.

## Ages

The ordinary person of every age (`GROW`, `GROWN` in `engine/figure-head.js`) belongs to the head and not to the spec, so that a slider at its middle is an ordinary face at 3 as at 90. Children: a big skull, a small face low in it, large eyes, a short nose, full cheeks, a small chin. The old: the loss of fat first (temple, cheek, lips), then what hangs.

## Left open

- The norms from memory (above). By them the chin is still a little broad (.5 and .8 of a deviation at .8 and .9 of the way from pupil to chin); narrower, every chin ran to a point, and the eye was believed. Just below the cheek bones the outline is as much too narrow (1.4).
- The tape round the chin is 20 mm short at every weight, partly because the ear hole of the kit lies further forward.
- `engine/media-stone-marble.js` gives every portrait a broader jaw, fuller cheeks and more fat, against the narrow head it once started from. That head is mended, and on marble the lower face now comes out broad: about half of what stands under `add` in its schools would do.
- The stock of planes has no sliders of its own; they follow weight, strength, age and sex.
