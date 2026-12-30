# The painted page: illumination, 700-1500

Files: `engine/media-page.js` (`SI.media.illumination`: the leaf, its frame, ground, writing and age), `engine/media-page-sitter.js` (the sitter on it), `engine/media-page-scene.js` (who may step into a scene), `engine/media-atelier-page.js` and `media-atelier-page-throne.js` (the scenes: a whole leaf with small people, drawn from nothing). The leaf needs `support.js`, the tools of `media-print.js` and the brushes of egg tempera (`media-tempera_gold-0.js` to `-4.js`, `media-fresco-ancient.js`). What was compared with real pages: `docs/compared/courts.md`. All sitters are invented and no page below is copied: no figure, pose, pattern or colour scheme was taken over whole. Pages were looked at small, for material and manner only. No haloes, holy persons, initials or readable writing are drawn.

## Who draws, and what can be asked for

Everybody is painted from the studio, large on the leaf, as he is: his own skin, hair, hat, dress, pattern, jewels and hands. The century brings the hand and the page, not the person. A robe, a book, a flower or a crown is there only when the spec has it.

**Scenes** (`pose`, or `figure` seated, kneeling, standing) come from the pattern books of the workshops: small people in one long gown, in rooms and gardens, on a throne. They are drawn only when one is asked for, and only of somebody whom those figures can show whole. `SI.pageScene(spec)` decides that, piece by piece: a long gown of one colour, a mantle, the headgear of 1000 to 1500, crown, mitre, staff and orb, hair that is plain, long, bowl-cut, coiled or covered, a full beard or none. A printed cloth, bare arms, buttons in rows, cornrows, a turban, spectacles, a necklace or a tattoo keep him in the studio, and the leaf then shows him large. Skin, hair and cloth have his own colours in both.

All of `spec.medium`; what is not said comes from year and seed. A word that nobody knows counts as not said. One option changes only what it names: the same people stand in the same places.

| Option | Values | What it does |
|---|---|---|
| `style` | insular, carolingian, romanesque, gothic, late_gothic, byzantine, ethiopian | the hand and the page of that age, whatever the sitter's year. By year if not said; after 1520 one of the last two by seed |
| `ground` | plain, gold, diaper, colour | behind the sitter, or behind the people of a scene. plain is bare parchment |
| `frame` | plait, step, bar_gold, leaf_gold, rainbow, palmette, lozenge, bar, stripe, petal, red, ivy, none | a painted band of that pattern; ivy is one vine with flowers round the whole page |
| `scale` | .6 to 1, usual .86 | how large the sitter is in the picture |
| `mm` | 80 to 260, usual 128 | width of the real leaf: the larger, the finer its pores, its writing and its losses |
| `text` | true, false | some lines of writing below the picture, from 1200 on (strokes, no words) |
| `hold` | false | only in scenes: the hands stay empty |
| `figure` | bust, seated, kneeling, standing | bust is the usual picture; the others ask for a scene |
| `pose` | stand, two, room, garden, desk, kneel, throne | one of the scenes: alone, two people talking, a room with a tiled floor, a garden, at a writing desk, on the knees. Before 1200, in Byzantium and in Ethiopia there is no room and no garden: they stand. Two people talking are always grown: anybody under 18 stands alone, also when two is named. throne (`media-atelier-page-throne.js`) is what a book does with an office: from the front on a bench with a cushion, crown or mitre on; a ruler's mantle hangs over one arm and across the lap (its colour, fur, lilies or small gold flowers and the collar of ermine come from what he wears), a sceptre in his right hand, the left on the knee or with the orb; a bishop has the crozier in his left and blesses with the right, a pope a staff with a cross; behind them one quiet colour with thin pen scrolls or a net, where no `ground` is asked; `hold: false` leaves the hands empty. |

## What was looked at

Cleveland Museum of Art images are open access, at `https://clevelandart.org/art/<number>`. Heidelberg folios are at `https://digi.ub.uni-heidelberg.de/diglit/cpg848/<page>`.

| Page | Date | Support, size | Taken from it |
|---|---|---|---|
| Heidelberg, Universitätsbibliothek, Cod. Pal. germ. 848 (Codex Manesse), fols. 11v, 124r, 178r, 249v, 311r (pages 0018, 0243, 0351, 0494, 0617) | Zürich, c. 1300-1340 | parchment, 35.5 x 25 cm | the main source for `gothic`. Bare parchment as ground. Frame band of leaf lozenges between blue and red, or slanting bars, never quite true. Contour about 2 % of the height of the head. Brow a single thin line that runs into the nose, heavy upper lid, lower lid that does not join it, round dark iris hanging from the lid. Lips: a red parting and a short red touch below. Orange-red cheek patch in hatched strokes. Ochre hair under brown combed waves. A lead-white line along necklines. Parchment measured at L 80-86, a about -0.5, b 15-19 |
| Stockholm, Kungliga biblioteket, MS A.135 (Codex Aureus), fol. 9v, via Wikimedia Commons (`CodexAureusCanterburyFolios9v10r.jpg`) | Canterbury, mid 700s | vellum | `insular`: even dark outline, staring eyes with joined lids, dusky pink field, black and yellow bands |
| St. Luke, leaf from a Latin Bible, 1968.190 | c. 1100 | 17.3 x 16.1 cm | `romanesque`: greenish shadow and red spots in the face, folds edged with white, blue-grey hair, colour fields one inside the other |
| Nativity, leaf from a Gospel Book, 1933.445.a | c. 1190 | 34.6 x 23.4 cm | half-palmette frame between red lines, blue and green fields |
| Leaf from a Psalter (?), 1951.447.a | early 1200s | 19 x 15 cm | nested panels, drapery in pen line on bare parchment |
| St. Luke, leaf from a Lectionary, 1942.1511 | Byzantium, 1057-63 | tempera, gold and ink on vellum, 28.9 x 22.6 cm | `byzantine`: mottled wear of the gold, brown-olive flesh, facetted pale lights on blue, border of enamel-like petals, flaked colour with white below |
| Leaf from a Greek Psalter and New Testament, 1950.154 | 1084 | 16.3 x 10.9 cm | relief of a cockled leaf, blue petal band |
| Lincoln College MS Gr. 35 (Lincoln Typikon, Bodleian Library, Oxford), lay donor couples, via Wikimedia Commons (`JohnSynadenos&TheodoraPalaiologina.jpg`, `TheodoreandEudokia.jpg`) | Constantinople, c. 1327-42 | parchment | lay people before a whole ground of leaf inside one thin red line; figured robes in red and gold |
| Deposition, leaf from the "Potocki Psalter", 1985.80 | c. 1240-50 | 15.4 x 10 cm | double black border, white waves of pen work on blue |
| Leaf from a Psalter, 1953.145.1 | c. 1260 | 13 x 8.9 cm | burnished patches of leaf, white pen work on blue and rose |
| Nativity, leaf from a Psalter, 1924.427 | c. 1270 | 9.5 x 12.2 cm | even gold (L 75, a 4, b 44) with level scratches, black contour that swells, white veils with grey-blue folds, bar frame with corner squares |
| Leaf from the Cocharelli Treatise on the Vices, 1953.152 | c. 1330 | 16.3 x 10.3 cm | figured cloth, small white pattern on red, soft faces with one touch of red |
| Initial D with a Prophet, from a Gradual, 1949.536 | 1409-10 | 16.7 x 16 cm | a dignified dark-skinned man modelled in grey-brown with lighter ridges; punched and incised gold with the red clay showing through |
| London, British Library, Harley MS 4431, fol. 3r, via Wikimedia Commons | c. 1410-14 | vellum | `late_gothic`: patterned hangings, thin contour, soft faces |
| Boccaccio, Des cleres et nobles femmes, leaf, 1924.1015 | c. 1470 | 13 x 9.1 cm | blue hanging with a pattern in shell gold, small pale faces finely modelled |
| Leaf from a Speculum Historiale, 1987.4 | 1447-60 | 12.9 x 9.7 cm | fine brushwork along the form |

Not reached: BnF Gallica, e-codices and the one Metropolitan Museum file that was tried sent no usable image. Of `carolingian` no page was studied closely, so that style leans on general knowledge of the Tours and Reims books (brushed bands of sky, sketchy pen, gold frames with set-in panels) and is the least well supported here.

## How a scene is made

Before 1200, and in Byzantium: somebody at a desk under an arch on columns, or standing, on gold, the cloth in hard folds of three tones with white. After 1200 the picture is part of a page, with lines of writing below it and a border in which no two sprigs are the same; the people are small, drawn with ten thin strokes, in rooms, in gardens, before a chequered ground. Carolingian pages have brushed bands of sky and a gold frame. Ethiopia: bands of plain colour, large eyes, a frame of woven strips. The writing is only strokes.

## How the leaf is made

1. **Parchment** off-white to cream, follicles in patches, slow clouds, slight cockling with its own light, darker towards the edge, ruled lines and prick marks in the margin.
2. **The plan**: frame, picture and writing. The camera is moved so that head, dress and hands come to lie in the picture; `B.camera` and `B.unit` follow, so `B.project` stays right.
3. **Ground and frame** from some twelve pots (vermilion, minium, red lake, rose, azurite, ultramarine, verdigris, green earth, orpiment, ochre, lead white, lamp black), with white pen work on the bars. **Leaf** is raised on gesso: broad patches of light and dark burnish, laps, scratches, tiny losses down to red clay, a lit and a shaded edge.
4. **The sitter's cloth.** One pot for each piece, laid flat, the nearest that this hand had in its century (`docs/craft/illumination.md`); prints, stripes and borders lie over it in their own colours. The century decides what a fold is: a dark pen line with a pale one beside it, a hard wedge of light with white threads, or a net of brush strokes.
5. **Pen**: iron-gall brown to black; it swells, thins and runs dry. Edge, inner line and line of flesh have separate widths for each hand.
6. **Flesh.** The middle of the scale is the sitter's own skin. Light and shade go up and down from there, more or less far with the century, in deeper and lighter browns on dark skin, never in grey or pink. Eyes, brows, nose and mouth are the lines of his own face, in few even strokes before 1395 and in Ethiopia, in many fine ones later; iris, lips and brows have his own colours.
7. **Hair** in its own form and colour: locks, curls, plaits with the scalp between them, buns, braids; hats, veils and turbans as they are worn, a turban by its own turns.
8. **Wear**: colour rubbed thin at a few heights and a scatter of flakes on the ground, hardly any on cloth, none on skin and hair.

What each hand is known by. Without `style` the leaf goes by these years; grounds and frames are chosen from these by seed. A scene paints the same twelve frames when one is asked for.

| Style | Years | Line and folds | Flesh | Grounds | Frames |
|---|---|---|---|---|---|
| insular | to 800 | heavy even line, flat colour, doubled folds | few bold lines, no rouge | plain, flat colour | plait, step |
| carolingian | to 960 | quick broken brown line, brushed washes | soft light and shade, brushed | brushed bands of sky | bar_gold, leaf_gold |
| romanesque | to 1200 | firm line, nested folds edged in white | firm lines, a few red strokes on the cheek | nested fields, gold | rainbow, palmette |
| gothic | to 1395 | swelling black line, long folds with small hooks | nearly flat, thin lines, a touch of red hatching | plain, gold, diaper | lozenge, bar, stripe |
| late_gothic | from 1395 | thin line, soft modelling, hatched lights | fine modelling in crossing strokes | red, blue or green hanging with fruit or fine scrolls in shell gold, small checks | ivy (a border of vines and small flowers) |
| byzantine | on request | facetted lights | dark shade, thin warm lights | gold | petal, red |

`spec.background` goes before the style's ground: `gold`, `pattern`, `plain` and colours in the page's own way; `sky` and `landscape` as stepped sky, clear hills and tufted trees; `arch` as a painted arcade, pointed after 1200; `curtain` on a rod with rings (`where: side | both | all`). Other places are laid in flat steps from the sketch of `SI.backdrop`.

## Withholding a face

No medieval painter lit a head from one side, so shade is a flat tone. In a scene it is one dark brown over face, neck and hands, the same for every skin. On the leaf of the studio the head is brought to one neutral tone, the same for every skin, with no feature, no inner line of face or jaw and no gap in a beard, and an outer line of lead white. Clothes and headwear keep their colours, folds and leaf.

## Limits

- One person alone fills the leaf, larger than any page of the time would show him: a face has to be seen. Real ones share it with writing, neighbours and a story.
- Hats and clothes are those the sitter is given. The page cannot mend a garment that is wrong for the year.
- Trees, arches and curtains are stock forms, and will be recognised where many sheets hang together.
