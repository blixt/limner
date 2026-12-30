# Wax, plaster, egg and gold, stone, clay

Evidence for `engine/media-antique.js` (tools, encaustic, fresco) and `engine/media-tesserae*.js` (mosaic; how it works: `docs/craft/mosaic.md`); egg tempera and pots have files of their own (`engine/media-tempera_gold*.js`, `engine/media-vase*.js`). "Looked at" means the photograph was opened and studied; nothing is copied from any one work. No sitter, ornament or inscription in the engine repeats a real one, and there are no holy persons, haloes or letters.

Met pages are `https://www.metmuseum.org/art/collection/search/<number>`; Commons pages are `https://commons.wikimedia.org/wiki/File:<name>`.

What was found when ours were laid beside the works, and what changed because of it: `docs/compared/antique.md`. The works of that comparison, with holder, licence and address: `docs/references/encaustic.json`, `fresco.json`, `tempera_gold.json`, `mosaic.json`, `vase.json`.

Shared by all five. **Cloth and flesh**: every garment is mixed at least 21 away (Lab) from the sitter's flesh, a child's 29; brown and red that have to become lighter for that go over to buff, since pink beside skin reads as skin. A child wears no colour that anybody's skin has: brick goes over to madder red, brown and tan to ochre (`standOff`). **Beads**: necklaces and strings are lifted off the studio's figure and set back bead by bead, in mosaic as one round stone each. **Withheld face**: bare skin outside the shade has one tone for everybody.

## Encaustic: `SI.media.encaustic`

| Looked at | Where | What was taken |
|---|---|---|
| Panel painting of a bearded man, AD 160-180, 38.1 x 21.6 cm | Met 09.181.1 (547856) | grey-green ground in slanting strokes, curls as single dark strokes over a mass |
| Man with a mole, AD 130-150, 39.4 x 19.3 cm | Met 09.181.2 (547857) | creamy, broad flesh strokes that follow the form, ridges of the hard tool |
| Thin-faced man, 42.3 x 18.7 cm | Met 09.181.3 (547858) | red-brown line for lid fold, nose and mouth |
| Youth with a surgical cut in one eye, AD 190-210, 35 x 17.2 cm | Met 09.181.4 (547768) | black and flesh kept flatter in late panels |
| Elderly lady with a gold wreath, AD 100-125, 34 x 18.4 cm | Met 09.181.5 (547859) | how age is drawn: few folds, brown, soft |
| Young woman in red, AD 90-120, 38.1 x 18.4 cm | Met 09.181.6 (547860) | purple-red cloth with pale wax lines on the ridges |
| Young woman with a gilded wreath, 36.5 x 17.8 cm | Met 09.181.7 (547861) | large eyes, one small light in each, lashes |
| The boy Eutyches, 38 x 19 cm | Met 18.9.2 (547951) | a child: rounder, fewer lines, white tunic with grey-brown folds |
| Funerary portrait of a woman, AD 138-192, wax on linen, 26 x 19 cm | Cleveland 1971.136, `https://www.clevelandart.org/art/1971.136` | thin paint, ground showing |

- **Support, size**: limewood 2 mm or so, about 38 x 20 cm, arched top or cut corners. The sheet stands for 290 mm: the board is seen whole, lying before a black or grey card, 1.5 to 2 times as high as wide, and head and hair take half of its height.
- **Palette**: lead white, yellow and red ochre, brown earths, carbon black, some red lead and madder, green from blue and yellow. No bright blue in flesh.
- **Order**: toned ground, figure as dark masses, flesh in broad warm strokes, a second coat across them, cool and warm strokes laid beside each other with the hard tool, dark lines, last the thick lights.
- **Line**: only where two planes meet: lids, nostrils, the parting of the lips, side of the nose away from the light.
- **Planes**: tone is laid in flat facets with an edge, not blended; the furrow from the nose to the mouth, the shade under the lip and the lit ridge of the nose are one stroke each. Blood shows on lids, cheeks and lips, never as a patch.
- **The sitter's own**: the scale of flesh is mixed round the skin he has, light or dark; hair, brows, iris and lips have his colours; a print, a stripe, embroidery, beads and buttons are painted as they are worn, and spectacles keep the colour of their horn or metal. A turban or head wrap is painted by the relief of its own turns, not as one ball: the brush goes round the head with them, and no fold is drawn across; the lights on cloth are a step lighter in the cloth's own colour, never grey wax on black; a shirt of hide falls in folds and has no lines of armour; rose cloth beside skin goes a breath deeper and never over to buff; grey and powdered hair stays one soft mass; beads lie over body paint. No gilded wreath and no tunic is given to anybody.
- **Age**: long splits with the grain, wax gone from the high grain, a bare ragged strip below where the linen covered the board, edges chipped, dirt in the hollows.
- **Withheld face**: the panel is left at its dark underpaint. Head, neck, ears and hair go into one neutral warm black with visible brush marks; a thread of pale wax runs along the lit outline.

## Fresco: `SI.media.fresco` (plain, roman, medieval, renaissance, ajanta)

`roman` and `ajanta` have painters of their own since December 2026: see `docs/craft/fresco-ancient.md`. What is said below about order, wall and withheld face is for the others.

`plain` is used when nobody has said whose wall it is: flat mineral colours inside a drawn line on pale plaster, no ornament, and no border unless one is asked for (`border: true`: a band of red earth and a thin dark line). The world files name `roman`, `medieval`, `renaissance` and `ajanta` where they belong. Two borders belong to one room and are asked for by name (`engine/media-wall-edge.js`): `border: 'rosettes'` is the ceiling of Vijayanagara, a row of round flowers and a red band with a wave below the sitter and cloths hung above, on a red `ground` ('#833429'); `border: 'niche'` is the white wall of Christian Nubia ('#d0cdbf'), no frame, only a red and a yellow band down one side. `cracks` says how many (0 to 14, 2 or 3 of themselves).

| Looked at | Where | What was taken |
|---|---|---|
| Couple with tablet and scroll (Terentius Neo), Pompeii, AD 50-79 | Naples, MANN 9058; Commons `Pompeii-couple.jpg` | dark red frame with a white and a black line, mottled grey-green ground, hatched flesh |
| Woman with stylus and tablets, Pompeii, about AD 50 | Naples, MANN 9084; Commons `Sappho_fresco.jpg` | shadows in red-brown strokes, plaster showing through as crisp pale spots |
| Wall painting fragment, 1st c. AD, 14.5 cm | Met 41.162.272 (254440) | thin wash, brush marks, sand in the surface |
| Wall painting fragment, 1st c. AD, 11.4 cm | Met 28.192 (252979) | the same |
| Wall painting, 40-30 BC; Room H, Villa of P. Fannius Synistor, 50-40 BC | Met 08.264 (248130), 03.14.5 (247009) | reds, yellows and their fading |
| Donors Desislava and Kaloyan, 1259, Boyana church, Sofia (a lay couple) | Commons `Desislava_crop.jpg`, `Kalojan_desislava.jpg` | near-black blue ground, black contours, rose on the cheek as a patch, white lines |
| D. Ghirlandaio, right wall of the Sassetti chapel, 1483-86, the bystanders | Commons `Domenico_Ghirlandaio_-_Right_wall_of_the_Sassetti_Chapel_(detail)_-_WGA08796.jpg` | airy, light shadows, close fine strokes, soft contours |
| Donor beside Masaccio's Trinity, about 1427 | Commons `Masaccio_-_Trinity_(detail)_-_WGA14210.jpg` | modelling of a lay head only |
| Woman in profile on black, 1st c. AD | Commons `Retrato_femenino_(26771127162).jpg` | scratches and wear of a black wall, the light flesh laid straight on it |
| Young man in a roundel, Herculaneum, 1st c. AD | Commons `Busto_maschile.JPG` | red wall, garland, brown flesh of men, loose strokes in the cloak |
| Ajanta, cave 1 (a sacred figure: looked at for handling only) | Commons `Ajanta_Padmapani.jpg` | red-brown contour, form sinking to its edge on both sides, lights on nose and lip |

- Reading for Ajanta: `ignca.gov.in/ajanta/html/Materials.htm` and `indian-heritage.org/painting/ajanta/ajanta9.html`: mud and lime ground, glue binder (so not true fresco), outline in red ochre and soot, both-sided shading, a last dark outline.
- **Palette**: lime white, red and yellow ochre, green earth, Egyptian blue or azurite, lamp black, a little cinnabar. Everything a little pale and matte.
- **Order**: sanded plaster, ground, thin washes, hatching along the form, folds, contour, lime-white lights, freehand border.
- **The sitter's own**: in every style the flesh starts from the skin he has, and his cloth, pattern, hair and jewels are painted as they are. What a style brings is the first tone under the flesh, how strong the line is, the ground, the border and the wall.
- **The wall**: sand grain, marks of the float, the joint of the day's work in a loop round the head, lime bloom in patches, rubbed spots, small crisp losses near the edge, a few jagged cracks that may cross everything, pits in clusters.
- **Pieces of wall** (roman): two sitters in five are in a painted roundel, the others in an upright field with a painted border (`shape:'tondo'|'panel'`; a border asked for means the panel).
- **Size**: the sheet stands for 420 mm of wall.
- **Withheld face**: the head stays in the dark first tone of its tradition (olive-grey in the Middle Ages, cool grey in Florence) with a lime-white line on the lit outline.

## Egg tempera and gold: `SI.media.tempera_gold` (italian, byzantine, rus, ethiopian, coptic)

Painted anew in December 2026 as the shops did it: `docs/craft/tempera_gold.md` has the process, the numbers and what the code does. The table below stays as what was looked at first.

| Looked at | Where | What was taken |
|---|---|---|
| Donor from a panel of about 1420-30 (Pietro de' Lardi) | Met 65.181.5 (437014) | green under the flesh, fine hatching, punched gold |
| Donor, about 1445 | Met 41.190.16 (436510) | line of the profile and brow, tooling of the border |
| Portrait of a woman, 1450s, 40 x 27.3 cm | Met 49.7.6 (437000) | thin brown contour, pale lights, no dark cast shadow |
| Ethiopian triptych, late 17th c. (sacred: for handling only) | Met 2006.98 (319625) | flat colours, black contour, parallel fold lines, big eyes |
| Ethiopian double-sided pendant (sacred: for handling only) | Met 1997.81.1 (317829) | red contour lines in the flesh, bands of plain colour |
| Rublev, Trinity, detail (sacred: for handling only) | Commons | brown-green first tone, melted ochres, very few white strokes |
| Boyana donors (see fresco) | Commons | lay dress and faces in the Byzantine manner |

- **Order**: gesso, outline scratched in, red bole, leaf gold in squares of about 80 mm with overlaps, burnished; tooling; green or brown-green first tone; two nets of strokes; contour; lights.
- **Palette**: lead white, vermilion, red lake, ochres, green earth, azurite, malachite, bone black. Ethiopian and Coptic boards: a handful of plain colours, no gold.
- **Ground after 1425** (italian): lay sitters stand before a plain painted ground instead of gold: azurite, near-black blue, green, near black or a sky that pales downwards, always one that parts from dress and hair. Asked for, gold comes back (`gold:true`).
- **Pose** (italian): turned a third away before 1435; from 1435 to 1485 three women in four and two men in five in strict profile.
- **Border**: incised double line with ring punches and dots (italian), red edge (byzantine), raised margin with a red line (rus), blocks and diamonds (ethiopian), three plain lines (coptic).
- **Folds** (italian): few, each one sweep of the brush; where the cloth hangs plain the strokes run straight down it.
- **Age**: level hair cracks in the gesso, bole through the gold in small rubbed places, most of them at the frame and along the edges of the leaves, a few knocks at the edge, a trace of old varnish.
- **Size**: the sheet stands for 260 mm.
- **Withheld face**: a dark, almost black glaze over head and hair, brushed round the form, against the gold; its incised outline catches the light as a thin bright line.
- **Not covered by direct evidence**: no Coptic painted portrait on panel was looked at closely, and no lay portrait on a Byzantine or Rus panel. The `coptic` and `rus` styles lean on general knowledge of the handling and should be checked by a specialist.

## Mosaic: `SI.media.mosaic` (roman, byzantine)

| Looked at | Where | What was taken |
|---|---|---|
| Portrait of a woman, Pompeii VI 15,14, 1st c. AD | Naples, MANN 124666; Commons `Woman_mosaic_MAN_Napoli_Inv_124666.jpg`, `Ritratto_femminile_da_pompei_VI_15,14,_inv._124666,_02.JPG` | about 35 pieces across the face, black border of several rows with pale rows outside, warm mottled ground, red-brown for all dark lines |
| Mosaic floor panel, 2nd c. AD, stone, tile and glass | Met 38.11.12 (253565) | pale ground in courses, two rows that follow the outline, greys and olive for shadow |
| Justinian and attendants, San Vitale, Ravenna, about 547 | Commons `Meister_von_San_Vitale_in_Ravenna.jpg`, `Mosaic_of_Justinianus_I_-_...jpg` | 22-25 pieces across a face, smaller at the eyes, dark contour row |
| Theodora, same church, head; her attendants | Commons `Theodora_mosaic_-_Basilica_San_Vitale_(Ravenna).jpg`, `Mosaic_of_Theodora_-_...jpg` | orange-red touches beside nose and lips, green-grey shadows, gold set in rough rows at differing angles |

- **How it works now** (the sitter of the studio is laid, no pattern book): `docs/craft/mosaic.md`.
- **Order**: lines of the face, contours with one row inside and one outside, rows that repeat the last until the field is full, courses in the ground, cut pieces in the gaps.
- **Material**: Roman: limestone, marble, tile, some glass, pale lime between, single stones gone and filled with lime (`whole:true` turns that off, `wear` says how many). Byzantine: glass and gold glass, each piece tilted, red-brown bed under the gold. The sheet stands for 620 mm.
- **Ground**: pale stone, in glass gold or blue. `medium.ground` (white, red, blue, green, gold or a colour) and a colour or tone as `spec.background` are the colour of the ground stones; stone has ochre for gold. A place as background (landscape, curtain, arch) is laid in stones too: each takes the tone that lies under its middle, from a tray of few. It stands behind the sitter at its true size; only a pattern is drawn 1.6 times as large and its two tones are set further apart, for a figure takes some stones to be one.
- **Withheld face**: head, neck, ears and hair are set in slate and blue-grey stones, with no line of a feature.

## Pottery: `SI.media.vase`

How the pots were made, how the code makes them and what is still off: `docs/craft/vase.md`. The world files name `black` for Greece 700-481 BC, `red` for Greece 480-324 BC and for Italy 450-90 BC; elsewhere `lib/potters.cjs` names the way of the people, and `slip` (figures in brown slip on pale clay) is the answer when nobody painted people there or nobody has said whose pot it is.

| Looked at | Where | What was taken |
|---|---|---|
| Fragment with a woman's head, about 460-450 BC, red-figure | Cleveland 1992.369, `https://www.clevelandart.org/art/1992.369` | the best model: thin line of clay round black hair, thinned glaze at the hairline, eye and ear |
| Fragment of a jug or water jar, woman holding a box, about 425-420 BC, red-figure | Cleveland 1915.533.d, `https://clevelandart.org/art/1915.533.d` | fold lines, contour of the neck |
| Stemless cup, about 430 BC | Met 41.162.137 (254309) | evenness of the black, brown where thin |
| Fragment of a cup, 500-480 BC | Met 2011.604.1.7157 (713855) | raised contour lines |
| Squat lekythos, about 440 BC | Met 17.230.13 (250550) | pattern band, shine of the glaze |
| Amphora, about 510 BC, black-figure | Met 41.162.174 (254345) | incised hair and folds, added purple-red and white |
| Belly amphora by Exekias, side A | Walters 48.16; Commons `Exekias_-_Black-figure_Belly_Amphora_..._Walters_4816_-_Side_A_Detail.jpg` | picture in a panel, dark red garments, white for some skin |
| White-ground lekythos, youths at a tomb, about 420-400 BC, 49.5 cm | Cleveland 1928.859, `https://clevelandart.org/art/1928.859` | outline drawing on white slip |
| White-ground lekythoi, about 460-420 BC | Met 51.11.4 (254669), 06.1021.133 (247299), 31.11.13 (253351) | matte washes for cloth, brown outline |

- **Colour of the skin**: a painter of these pots coloured skin by sex or not at all; so does ours. Sitters are told apart by profile, build, age, hair and dress.
- **Under 18**: a mantle or collar closes at the throat in every manner.
- **Ground**: always the pot; what is asked for in `spec.background` is not used here. `border: false` puts plain stripes where the rows of ornament would be.
- **Withheld face**: the head in one dark slip without a line of a feature, the room dark round it.
