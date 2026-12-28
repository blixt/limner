# Heads, held against real people

Compared in December 2026, on v0.4.0. Not a technique but what all of them draw: the head. Held against 34 portraits of single people (`docs/references/people-men`, `people-women`, `people-old`, `people-children`,
`people-heads`: paintings, drawings, early photographs and carved heads from the Netherlands, Italy, France, Britain, the United States, the Jicarilla and Nez Perce, China, Japan, Korea, Sakhalin, Rome, Egypt and the Moche), in the
plain light of the studio and in oil, chalk, charcoal, pencil and lithograph.

And against lengths of measured people. **Take these as a guide, not as a source:** they are quoted from memory from Farkas, *Anthropometry of the Head and Face* (1994), and from surveys of soldiers (pupils, necks), and could not be checked: a search
did not find the tables, and the sites that hold the surveys turn programs away; the children's are rounded. They are mostly of people of European descent, so they set only what all heads share by age and sex. What differs from place to place stays in
`world/looks.json`, untouched.

## Measured

Mean and spread in mm of random grown people of 22-34 (160 before, 320 now), beside the tables as remembered.

| | men v0.4.0 | men now | table | women v0.4.0 | women now | table |
|---|---|---|---|---|---|---|
| root of the nose to chin | 116 ±7.2 | 126 ±5.6 | 125 ±5.7 | 108 ±6.7 | 115 ±4.8 | 111 ±4.8 |
| breadth of the cheeks | 143 ±6.8 | 141 ±4.7 | 139 ±5.3 | 139 ±6.7 | 134 ±4.6 | 130 ±4.6 |
| breadth of the jaw | 118 ±5.8 | 108 ±5.4 | 106 ±6.7, see below | 107 ±5.6 | 99 ±4.2 | 95 ±5, see below |
| length of the nose | 51 ±2.2 | 54 ±1.6 | 55 ±3.3 | 47 ±2.1 | 50 ±1.5 | 51 ±3.1 |
| breadth of the nose | 34 ±3.6 | 34 ±2.6 | 35 ±2.1 | 33 ±2.9 | 32 ±2.0 | 31 ±2 |
| breadth of the mouth | 55 ±4.8 | 54 ±2.6 | 55 ±3 | 52 ±5.0 | 50 ±2.4 | 50 ±3.5 |
| height of the ear | 51 ±6.0 | 63 ±5.8 | 62 ±3.7 | 47 ±6.2 | 59 ±5.8 | 59 ±3.3 |
| between the pupils | 59 ±4.0 | 63 ±2.5 | 65 ±3.5 | 57 ±3.9 | 63 ±2.2 | 62 ±3.3 |

The jaw is the least certain: the table takes it between two points, and surveys of workers and soldiers, seen only in a search result, give 110 (women) to 120 mm (men). So the portraits decided: in five grown heads seen from the front with a bare jaw (three Roman marbles, the Jicarilla
man, Chief Joseph) the outline at the lower lip is .76 to .81 of the breadth of the cheeks, by eye on enlarged pictures. Ours was .82 for men and .77 for women, and is now .77 and .74.

| boys / girls | 4 before | 4 now | 4 table | 10 before | 10 now | 10 table |
|---|---|---|---|---|---|---|
| root of the nose to chin | 71 / 68 | 87 / 85 | 92 / 89 | 99 / 90 | 103 / 100 | 105 / 102 |
| breadth of the jaw | 95 / 91 | 87 / 85 | 79 / 77 | 108 / 94 | 90 / 87 | 88 / 86 |
| height of the ear | 36 / 35 | 50 / 49 | 54 / 52 | 44 / 36 | 55 / 53 | 59 / 56 |
| inner corners of the eyes | 21 / 20 | 26 / 25 | 30 / 29 | 29 / 26 | 30 / 29 | 31 / 31 |
| chin to crown | 149 / 143 | 177 / 173 | 181 / 177 | 198 / 178 | 203 / 196 | 197 / 192 |

## What gave ours away, the most telling first

1. **The mouth.** A straight sour slit, too wide, without bow, corners or philtrum. Now the line of the lips is a wave with a weight in the middle, corners are small pits, the lips have pillows, there is a step under the lower one and a
   groove above the upper one, each as strong as the sitter happens to have it (`sculpt` in `face.js`). Seen best against the Florentine woman of c. 1550 and Dolci's daughter.
2. **Children were wrong everywhere.** The figure's own child is a doll: a short face over a jaw as broad as a grown woman's, eyes too long and too close, tiny ears, boys with the necks of men. Now the head grows by a table fitted to the
   measured lengths (`GROWN` in `likeness.js`), the first years count for more, and boys and girls under ten are built nearly alike (`figure.js`). Fragonard's boy and Elizabeth Spiegel showed it.
3. **Extremes by addition.** Gene, sex, age and place each pushed the same shape, so noses became putty and jaws boxes. The sum now goes on ever more slowly towards a bound (`likeness.calm`). The range between people is as wide as between real
   ones, and no wider. What a description asks for by name is not touched.
4. **No depth round the eyes.** Forehead, socket and cheek had one tone. The inner corner of the socket, the lid under the brow, the skin beneath the eye, beside the nostril and under the lip are darker and redder by themselves now, before any
   light (`dusky`). It carries through to every technique, most in pencil and charcoal.
5. **A doll's eyes with a slight squint.** The openings held about two irises and real ones hold two and a half; children's were the shortest. And both eyes were aimed exactly at the painter, so the irises stood too near the nose (on average at .45 of the opening;
   in five of the portraits at .49) and the far eye showed a great white. The corners are further apart now, and each pupil stands four to five degrees further out than its line of sight, as it does in life. Pencil, chalk and the prints ask the same place for the gaze
   (`SI.eyes.aim`). Elizabeth Spiegel, the Florentine woman and the Jicarilla man showed it.
6. **Age as a frame of lines.** Two hard uprights boxed the mouth in. The fold from the nose is one broad groove that runs out past the corner of the mouth, the one below it is short and shallow, and the cheek sinks over the jaw softly. "Old Pat" and the
   old women show soft hanging form, few lines.
7. **Wax.** Light went two to three times too far under the skin, and nothing shone. Now less, and forehead, nose, lids and lower lip have the faint grease they have in life (`greased` in `scene.js`).
8. **Hair like a cap.** The skin met the hair at a cut edge. It now darkens over the last centimetre towards any rooted hair, on the scalp and under a beard (`hairline` in `hair.js`). A parting is a thin line and no longer a jagged red gap. White hair
   glittered like tinsel: grey hairs differ less, shine less, and the first ones are faded and not white. Moustaches thin out towards their ends and in the groove under the nose.
9. **Ears** sat too low, too small and too far out.
10. **Necks and shoulders were one pair for all**, men's necks too thick, women's too thin. Both follow the measures now, and shoulders slope, spread and stoop by person.

## Still off

- Skin is smoother and more even than in life; pores, scars of smallpox and uneven colour are rare unless asked for.
- In oil the old look younger than they are: the studio shows their folds, the brush smooths them.
- Children's cheekbones are still about 6 mm too broad and the inner corners of their eyes 3 mm too close: the figure has no shape for either alone, and pushing the others further made creases.
- Flat, frontal light and fair hair leave a face with weak brows in chalk and lithograph.
- The hair at the front of a hat (cone hats, some brims) can poke through the band, and an elaborate lock can throw a hard dark shadow on the cheek. Both did so before.
- Everybody still looks calm and at the painter. Real sitters are caught in a thought.
