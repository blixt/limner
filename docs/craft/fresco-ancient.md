# Walls of Rome and of Ajanta (`SI.media.fresco`, styles `roman` and `ajanta`)

Two walls that share a word and hardly any handling. Rome: lime paint on wet or drying lime, hatched, with thick white lights. Ajanta: glue paint on a dry mud wall, a line round everything and no lamp. So there are two painters, `engine/media-fresco-roman.js` and `engine/media-fresco-caves.js`, with one box of tools, `engine/media-fresco-ancient.js` (`SI.walls`).

**What there was to paint with**, on these and on all other walls of lime, and how fine a brush could be, stands in `fresco.md`; both painters take every colour from there.

**The sitter comes from the studio; its light does not.** `W.open` takes from the studio only what a painter knows of the person before him: what lies where, which way it is turned, which place of the head it is, the colour of the stuffs and how the threads run. The tones are then made anew by the rule of each school, and every lid, lip, nose and fold is a line of `SI.study` (`docs/ENGINE.md`) gone over with a brush.

**So do his colours, his dress and what he has on.** Both walls once had one skin for all (terracotta in Rome, brown and olive in Ajanta), Roman curls, striped silk, pearls, armlets and white blossoms for whoever came. Now the scale of flesh is built round the sitter's own skin and keeps only the steps and the hatching of the master; iris, brows, lips and hair have his colours; curls are only for curly hair; a cloth has its own colour and its own pattern; jewels are those he wears. The broad pulls of the brush melt a print into smears, so leaves, sprigs, crosses and stripes are set over them once more in the light of the folds (`SI.walls.prints`); plaits that lie close to the head show the skin between them (`SI.walls.rows`). A neighbour at the edge of the wall of Ajanta comes only when asked for (`crowd`).

Two ways that were tried before and why they were left: painting over the lit studio picture gave renders with strokes on them; heads built from learnt patterns (December 2026, first round) were quick, but every sitter had the same eyes and lips, hair and ears looked cut out and pasted on, and hands and turned heads had to be made one by one.

Every length in the code is in mm on the wall. The width of an upright sheet stands for 420 mm (2.4 px per mm at 1024 px).

## How the real ones were made

### Rome, 1st century BC and AD
1. **Wall**: grey lime and sand 5 to 17 mm, over it white coats of 3 to 6 mm with marble grains of .5 to 1 mm, polished with hard tools [1][3][4].
2. **Ground first**: the wall painter laid the whole coloured field into wet plaster, with cords and compasses; the figure painter came after him [5]. The ground is under 50 microns, thin and firm. The figure is lime paint over the drying ground, 50 to 650 microns [1][2][3]: it is thick, and it is what falls off. A loss therefore shows the *ground*, not white plaster.
3. **Washes** for hair, dark clothes and the shaded side. Hair is never black: violet-brown or blue-grey, Lab lightness 43 to 53, clouded over 10 to 30 mm, with the ground showing at its rim.
4. **One flat tone** for the flesh, opaque, with lime in it.
5. **Hatching from the wrist**: strokes .7 to .9 mm wide and 5 to 10 mm long, in groups of five to nine, in two or three pigments (violet-brown, red-brown, ochre, grey-green) that differ more in hue than in depth.
6. **Lights** in stiff lime, with grooves of the bristles .4 to .5 mm apart.
7. **Lines last**: upper lid 2 to 2.5 mm, violet-brown; lower lid thin and broken; iris about 13 mm, warm brown, without a separate black pupil; one white dot of 1.2 mm; brow a soft patch crossed by single hairs; curls of one stroke each, 1.3 mm at the root and .3 mm at the tip.
8. **Border**: a dark violet-brown band of 14 to 16 mm, a white line of 3 to 4 mm, a red field; or a compass-drawn ring of 8 to 12 mm.

More than one hand is found on these walls: a pale and hatched one, one with strong light and hard edges at nose and brow, and a large free one.

### Ajanta, late 5th century
1. **Wall**: mud with fibres 9 to 54 mm on the basalt, a fine coat of 2 to 3 mm, a thin wash of white kaolin or lime; paint about .1 mm, bound with glue [6][7]. It is not fresco.
2. **First drawing** in red ochre, then two or three layers of flat colour. Grounds are laid even and strewn with blossoms.
3. **Relief without a lamp**: forms go deeper towards their outline from *both* sides, in short touches of the same colour; white patches stand on what comes forward: ridge and tip of the nose, lids, lower lip, chin. The ground too darkens for 12 to 20 mm round the figure.
4. **The last contour**, red-brown to black, 1 to 3 mm, thick in the hollows.
5. **Eyes** long (at least 3.5 to 1) under a heavy lid, looking down or aside; brows like a bow; a moustache is one line of about 3 mm to each side (here only for whoever has one). Hair is one mass of blue-black (Lab 26, 1, -6) with white blossoms and single loose strands. White cloth carries stripes of near-black and brown; pearls are raised drops of white.
6. No frame: every picture is a piece of a larger scene that runs out on all sides.

## State of keeping

**Rome.** Fresh: whites up to L 86 to 90, reds and ochres as on the best kept walls (#bd5a34, #ac762f), no grey veil. Kept: at most a few long cracks that run in jags and end before the head, blooms and stains, pin pricks with dirt in them, marks of the float, a worn border. Nothing is lost in eyes or mouth.

**Ajanta.** Shellac laid on in 1920 to 1922 turned white yellow, blue almost black, green to olive, and gave the walls a shine [6]. So: whites #f0eee2, clear lapis #3f5f9a (an estimate), green earth #5f7a58 to #6f8064, all of it matt. Kept: a faint net of cracks with cells of 10 to 30 mm, four to seven (eight in a strip) rounded losses away from the head down to grey-brown mud (#7d6f5e) with a thin white rim, a ragged edge on some sides.

## What our code does

| Step | Where |
|---|---|
| **What a painter knows**: class and thing of every place, depth, normals calmed for each kind of stuff by itself, the place on the standard head, dye, direction of hair; all of it seen with a hand that trembles by .28 mm. The ball of the eye takes the place of the lid over it | `W.open` |
| **The ground**. Rome: one even coat, striae of the float about 1 mm apart, faint clouds, a few pale and grey stains, all of it *under* the figure. Ajanta: a scene by seed (garden, pavilion, curtain, strewn blossoms) of single strokes: four kinds of leaves, blossoms of four to eight petals, pillars, hanging strings; on half the sheets somebody beside him, cut by the edge and looking away; the ground darkens round the figure | `FIELD`; `scene`, `twin` |
| **Flat colours, opaque**; hair a wash with a soft rim | `COATS` |
| **Tone by rule**. Rome: soft light from one side, five steps of flesh, and in the space of the standard head the flank of the nose, the sockets, under nose and lip, cheek, jaw and forehead. Ajanta: darker towards *every* outline, from both sides, nothing else but white patches on what stands out | `SKIN`; `AIM` |
| **The hatching of Rome**: three passes over the sheet with 50 000 to 115 000 places each where the card may set down a stroke (only those on flesh count), in three sizes, 6 to 12 mm long and .3 to 1 mm half as wide, all from one wrist, in five or six pigments that differ in hue more than in depth. Three masters differ in palette, slope and hardness | `W.lay`, `MASTER` |
| **Hair** along the hair, broad pulls and narrow ones; at brow and temples single curls of nine shapes in clumps (Rome, where the hair curls), loose strands (Ajanta) | `W.lay`, `W.brow`, `curls` |
| **Cloth**. Rome: long pulls of a broad brush, then loops round the neck and folds that hang from the shoulders (`W.flows`) and those of the study, each a wide dark with one hard side and a stiff light that starts blunt and runs dry. Ajanta: the cloth of the sitter in its own colour, brown fold lines | `cloths`, `W.flows`, `woven` |
| **Features**. Rome: lids in two or three pulls, the lower one only in part, iris in seven touches with a darker upper half, one dot of lime; mouth as two upper strokes, one or two lower ones and a broken line. Ajanta: the upper lid one long heavy line drawn out past the corner, the iris hung from it, the look down and aside; the brow one swelling pull; the nose begun under the brow; a short full mouth; folds of the neck | `features`, `skinLines` |
| **The contour** (Ajanta) red brown to black, swelling and thinning | `contours` |
| **The skin's own marks** where they were asked for, over the features, under jewels and age | `W.marks` |
| **Border** (Rome): a panel of a dark band, a white line and the red of the room, its four sides not alike and now and then one of them cut away; or a ring drawn with a compass. Hands ask for a panel | `W.framed`, `W.frame` |
| **Years**: each stuff has its own. Rome: pits and grains with a lit and a shaded side, a long crack that forks and crumbles, flakes of thick lime away from the face. Ajanta: three to six islands down to the mud near the edges with a broken white rim, the relief of a coarse wall, colours rubbed thin | `W.years`, `W.cracks` |

Nothing is read back before the end: everything after the study is one row of passes on the graphics card.

A withheld face (`light: 'shroud'`) is painted like the rest, in the deep pigments, with the hollows of the sockets and under the nose as soft shades and no line in it.

Chance comes from separate streams for the drawing, the frame and the years, so another nose does not move a crack (`test/steady`), and every wall is cut out of an endless one at a place of its own: two sheets share less than a fifth of their fine marks (`test/walls`).

**Options**: `shape: 'tondo' | 'panel'`, `master: 'A' | 'B' | 'C'` (Rome), `scene: 'garden' | 'pavilion' | 'curtain' | 'strewn' | 'plain'`, `crowd: 0..1` (under .52 somebody stands beside him) (Ajanta), `border: false`, `wear: 0`, `ground` (a colour, or `pale cream violet lilac rose green blue yellow red black`; at Ajanta `green red black yellow pale blue brown olive`).

## Measured

The real works and ours brought to 2.44 px per mm; unevenness is the rms of L* in octaves round .8, 1.6, 3.2 and 6.4 mm.

| | Real | Ours |
|---|---|---|
| Rome, woman, cheek, Lab | 70, 3, 3 (Naples 9058); 80, 3, 7 (9084) | 84, 7, 7; 83, 7, 19 |
| Rome, man, cheek | 69, 6, 14; 69, 8, 14 | 80, 5, 10 |
| Rome, hair | 43, 12, 4; 53, 11, 18 | 44, 5, 6; 45, 14, 18 |
| Rome, unevenness of flesh | .9 to 1.6, 1.0 to 1.8, .9 to 1.5, .8 to 1.3 | .9 to 1.2, 1.0 to 1.4, .9 to 1.3, .8 to 1.6 |
| Rome, unevenness of the ground | .8 to 1.0, .9 to 1.4, .7 to 1.6, .6 to 1.7 | .7, .7, .6, .5 (kept cleaner on purpose) |
| Ajanta, cheek | 57, 10, 33 | 53, 17, 32; 50, 9, 31 |
| Ajanta, hair | 26, 1, -6 | 19, 1, -2 |

**Cost** of one sheet of 1024 by 1280 as a file, six sitters, on a busy computer (load about 40; `tools/cost.cjs`): 1095 ms on the clock and 1.43 processor seconds, the first round (shaders compile) 1761 ms. The painters themselves take about 80 ms and the study with its reading back about 60; all the rest is the making of the sitter, his clothes and his hair, which every technique that looks at the studio pays. This is as dear as the first version (1050 ms, 1.39 s) and far dearer than the one from patterns that came between (76 ms, .12 s), which could not be made to draw people who differ.

## Not right yet

- The time: see above. The aim of 200 ms is only met when the building of sitters gets faster for everybody.
- Real walls at Ajanta are lighter, yellower and far more crowded: many people at several sizes, one before the other. Ours are one person, at most with one neighbour, who is his own figure turned about in other colours.
- The bodies of Ajanta sway: hips and shoulders against each other. Ours lean and bend the neck, but the trunk of the studio stands straight.
- The dress and hair come from the planner; for Ajanta it knows few of the high buns, crowns and loose locks of the caves.
- Hands follow the hands of the studio: clear in the fingers, but not the drawn-out fingers of the caves, and Rome's lack a light on each finger.
- Light Roman flesh is still about 5 to 10 lightness units above the real, whose surface is dulled.
- Small tufts of hair under a turban are drawn as loose specks.

## Sources

Pictures looked at are listed in `docs/references/fresco.json`.

1. Stuccoes and paintings of the Vesuvian villas, Heritage 5/4 (2022): https://www.mdpi.com/2571-9408/5/4/170
2. Piovesan and others, Temple of Venus, Pompeii, Plinius 35 (2009): https://www.socminpet.it/files/download/vol-35/piovesan.pdf
3. Urosevic and others, Las Dunas (2023): https://digibug.ugr.es/handle/10481/86374
4. Via di Mercurio, Pompeii, Minerals 8/4 (2018): https://www.mdpi.com/2075-163X/8/4/134
5. National Archaeological Museum of Naples, Ancient painting techniques: https://artsandculture.google.com/story/ancient-painting-techniques-national-archaeological-museum-of-naples/FgWh9Y7KqNVFKQ
6. Ajanta Murals, Archaeological Survey of India (1967), chapters by B. B. Lal and I. Aall: https://archive.org/details/ajantamuralsalbu00aall
7. Singh and Arbad, IJCS 5/1 (2014): https://ijcs.ro/public/IJCS-14-04-Singh.pdf
8. IGNCA, Ajanta, materials: https://ignca.gov.in/ajanta/html/Materials.htm
