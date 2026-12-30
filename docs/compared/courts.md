# Courts, cloths, books and hides beside real ones

Kept as a record of what real leaves look like. `court_miniature` and `cloth_painting` have since gone back to the sitter himself, in the hand of the school and never with its face (`docs/media/courts.md`): where this page tells how a sitter is moved towards the tradition, that is over. The others are drawn as whole pictures without the studio: see `ateliers.md`. What follows is how the measured picture came to be, which is still drawn for `medium.figure: 'bust'` and for dress the workshops do not know.

Compared in December 2026: `court_miniature`, `cloth_painting`, `codex`, `hide_painting`, `illumination`. The real works are listed with holder, licence and address in `docs/references/` (one file per technique; the numbers below are the files there). They were looked at whole and at the heads, for how such a thing is made. Holy pictures were used for ground, line and pigment only. Nothing is copied.

## What gave all of them away

1. **A photograph with a frame round it.** The sitter kept his own measurements: broad shoulders, small eyes, a wide mouth, a nose in perspective. A painter of these schools had learnt one head and drew everybody with it.
2. **Shading.** Airbrushed roundness on flesh and folds. Real flesh is one flat colour with a narrow band of a deeper one, or nothing.
3. **Black, even contours** round everything. Real lines on flesh are thin and brown or red.
4. **Homespun.** Garments in the brown and grey of the wardrobe. The painter had a few strong pots.
5. **Rags at the edges**: torn necklines, steps in the hairline, crumbs of hair on cheeks and round a veil, a shawl that runs up in a point to the chin.
6. **Empty hands.** Nearly every real sitter holds something; ours had no hands at all.

So the largest change is one new file, `engine/media-canon.js`, used by all five:

- `SI.canon.sit` moves the sitter's build towards the tradition before he is built and dressed: narrow sloping shoulders, thin neck, round face, small mouth, larger eye. Part of his own features stays, so two sitters are still two people. With the face in shadow only shoulders and neck follow. `medium.canon: 0` switches it off.
- `SI.canon.face` draws the face by the rule of the school (size, tilt and place of the eye, height and arch of the brow, brows that meet, a nose in one line, a small mouth), moved a little by the sitter's own eye size, brow and age.
- `calm`, `hemLine`, `crumbs`, `band`, `sweep`: one clean line at neck, hem and outline; crumbs of hair gone; an even band of hair under a veil; the hairline of a profile in one sweep.
- `hold`, `hand`: a raised hand with a flower. In 17 of the 31 court pictures somebody holds something (a flower or sprig in 8, 20, 22 and 29; else a cup, a book, a sword, a hookah), and small things in nearly the same way: fingers one over the other, closing with the thumb, a pearl string or a gathered sleeve at the wrist. Ours is drawn by that rule, never from one picture.
- Mouths: always closed (none of these painters shows teeth), drawn back into a beard, small. A moustache by itself is one stroke on each side.
- `throat` (media-courts.js): a wrap ends below the throat in profile.
- `flesh`, `pots`: flesh in the colour of the school (very dark skin keeps its own), homespun in its pots.
- `wraps`, `sprigs`, `hems`: the turns of a turban as lines along the cloth, flowers set in rows over a flat garment, gold hems.

Measured on the real heads, as a share of the height from hairline to chin:

| | eye, long x high | brow | line on flesh |
|---|---|---|---|
| Mughal, Deccan | .15-.18 x .06-.08 | 1.5 eyes long | .4 % of the head, light brown |
| Rajput | .24-.29 x .11 | thick, 1.6 eyes | 1 %, dark brown |
| Pahari | .20 x .09 | thin | .5 % |
| Safavid, Timurid, Ottoman | .25 x .08, tilted | thin, meeting | .4 %, red-brown |
| Qajar | .25 x .10 | one broad band | soft |
| Kalighat, Puri | .30 x .11-.16 | long arc | brush, 1-1.5 % |
| Mixtec books | .28 x .16, white with a black ball | short bar | 3.5 %, black |
| Romanesque | .27 x .11 | red line | 1.5 % |
| Gothic | .24 x .08, tilted | hair-thin | 1 % |
| Late Gothic | .19 x .06 | nearly gone | .7 %, grey-brown |

## Court miniature (31 kept)

- **Gave it away:** the photographic head; brown noisy flesh; brown garments with a photographed weave; a cloudy sky; plants in the margin like clip art; ragged hair under veils; printed veils smeared by their folds.
- **Changed:** canon and face for all eight styles; flesh from real sheets (Safavid ivory, Rajput orange with a warm edge, Mughal tan in points); flat garments with sprigs, scrolls or gold hems; turban turns as lines; streaked sky laid with a brush; gold and brown plants on Safavid buff; tiles behind Ottoman sitters; joined broad brows for Qajar; a printed veil is painted flower by flower; the ground keeps clear of the colour of the dress, and an arch of the colour of the wall; Persian youths have red lips. Works 12, 13, 21, 22, 4, 8, 10, 11, 29 showed most of it.
- **Still off:** whoever holds something holds a flower or a small cup, always with the same hand; no hookah, sword, book or falcon. Jewels and pearls are few; beards end too full and square; real borders are richer; the arch of a window is plain. Timurid and Ottoman portraits of single women are rare, so those rest on figures in scenes.

## Cloth painting (22 kept)

- **Kalighat** (1-6): was a tinted photograph. Now ochre flesh with a brown wash along the edge, long eyes, cloth left as bare paper with blue-grey bands, black hair, brush line. Closest of all to its originals.
- **Pata** (9, 10): orange-red ground, black border with white flowers, black hair, the long eye with its line to the ear. Only temple pictures were found, so faces lean on palm-leaf books.
- **Kamasan** (18-21): the ground was nearly empty and the border red with daisies. Now rows of small clouds with a red or blue core, an ochre border with black buds, ochre flesh, flowered cloths. Still off: real figures wear crowns of leaf-work and patterned cloth down to the feet.
- **Siam** (14-17): white flesh, tilted eyes with a fine lid, high thin brows, a dark ground rubbed to the plaster. Real ones are on walls, ours is on cloth.
- **Burmese** (11-13), **thangka** (7, 8): flat flesh, small features, clear pots. Most thin in evidence: scenes with tiny figures, and teachers. Real thangka robes are covered in gold figures.
- **Andean** (22 and written descriptions): frontal, round eyes in a black line, a nose drawn as a box, one brown. No open picture of a painted person was found; treat it as a guess.

## Codex (9 kept)

- **Gave it away:** a thin even line, a natural eye, clean paint, ribbons of colour with a comb in them, a mantle up to the lips.
- **Changed:** line 3.5 % of the head, the white eye with a black ball, few folds, flaking by book (some are nearly whole, some half gone), red worn first. Books after 1530 are another thing: European paper, no painted floor, a pen-thin line, flesh as a thin wash, white cloth left bare.
- **Still off:** no signs, which belong to nearly every figure there. The seated body came in the second round, `pages.md`.

## Hide painting (8 kept, most on paper)

- **Gave it away:** flesh filled in like a poster, a heavy line, modelled nose and ear.
- **Changed:** flesh is the bare hide inside a thin line, with a breath of colour; hair a black mass; simple eye; hardly any folds; the red, yellow and blue rubbed in thinly.
- **Still off:** real figures ride and fight in a story. Whole figures and flat robes came in the second round, `pages.md`.

## Illumination (13 kept)

- **Gave it away:** muddy browns and navy, embossed folds, clown cheeks, a heavy jaw, a face in perspective.
- **Changed:** canon and face for each century; dull stuffs take one of the strong pots of their century, neighbours never the same; folds are fewer, a line and a tone; gothic flesh nearly white with a touch of hatching; romanesque flesh with green beside the nose and red brow lines, grey hair blue; Byzantine flesh red-brown with thin lights; late gothic grey-white, tiny features, gold in the hair; rows of white points or small gold flowers on some garments.
- **Still off:** (whole and half figures came in the second round, `pages.md`) real pages have writing; hats come from the wardrobe and are too real; the carolingian and insular styles were compared with memory only, no new page was found.
