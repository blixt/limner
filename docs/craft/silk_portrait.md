# Portrait on silk

How an ancestor or an official was painted in China, Korea, Vietnam and Japan, what was measured on real scrolls and albums, and what `engine/media-silk_portrait*.js` do for each step. The works named here are in `docs/references/silk_portrait.json`.

**In one sentence.** A pale flat face, made of lines as fine as a hair with a warm wash on one side of each, lies *behind and between* the threads of a translucent cloth, over a robe that is one flat field of colour with a figured ground.

## Why it is drawn and not measured

These painters did not look at light. They had a pattern book: a closed ring round the hollow of the eye, one line from the brow to the wing of the nose, a comma for the nostril, a sleeve with its eight folds, three kinds of chair. The face was filled in after the sitter, everything else came from the shop. A picture made from a lit figure, however it is washed over afterwards, stays an airbrushed photograph of a doll; two rounds of this style failed on that.

So the whole picture is now drawn from such a book, out of the words of the request, and no sitter is built at all (the hook `SI.media.silk_portrait.alone`). Only a request that wears something the book does not have (armour seen near, a coat of Lyon, paint on the skin, a loincloth) goes the measured way, and then only near: flat skin at the colour of the ground, a third of the old hollows, and the same pens, cloth and hands. Of 800 people the planner made for ten places of this style, 2 went that way.

| File | What is in it |
|---|---|
| `media-silk_portrait-0.js` | the pen: `Fig` (areas, lines, folds, hairs, in mm of life), the numbers of all places on the sheet, the silk and how colour is seen through it, the schools |
| `-face.js` | `Q.traits` (the request turned into millimetres, ten kinds of head), `Q.Face`: contour, washes that model, ears, eyes, brows, nose, mouth, years, hatching, marks on the skin, the withheld face |
| `-hats.js` | hair in fifteen forms, pins and combs, beards, hats, turbans |
| `-body.js` | arms, laps and the folds in them: `Q.ARMS`, `Q.leaf` (a fold), `Q.strip` (a trim), `Q.manner` (which ink on which cloth), `Q.loose` (looks for trims that hang in the air) |
| `-dress.js` | woven patterns, collars, belts, badges, cuffs, what hands do |
| `-square.js` | the badge of an office |
| `-room.js` | who sits how, chairs, pelts, footstool, shoes, table, mats and carpets, the scroll, the window on the figure, `Q.alone`, `Q.figure` (the plan without a picture, for tests) |
| `-worn.js` | what rulers wear and sit on, taken from the outlines all flat painters share: `F.stamp` lays them into the figure |
| `media-silk_portrait.js` | the measured way |

Everything is in millimetres of life, 0, 0 between the eyes, the chin at 118. The painting is .76 of life, line widths are in mm of the painting. The near view is a window on the same figure.

## The real process, and ours

| The painter | Measured on the works | In our code |
|---|---|---|
| **Silk.** Raw, thin, open: warps often two and two, then a gap. Stretched on a frame and brushed with glue and alum, so that a wash keeps a clean edge. | Threads per cm, warp × weft: Joseon album 26 (in pairs) × 23; Ming 38 (pairs) × 20; Song 22 × 26; Qing court 38 × 31. Bare silk L\*a\*b\* 71 6 23 (Joseon), 76 1 20 (Qing court). | `Q.silk`: every thread has its own place and breadth; each row and column of pixels knows what share of it is thread. Where threads are finer than a pixel only their unevenness stays. `SCHOOL` holds counts and colours. |
| **Drawing** in ink, traced through the silk from the pattern. | | Closed areas laid one over the other, each with a number; a line belongs to an area and shows only where that area is still on top. So no line of a covered layer can come through, and layers always meet. |
| **Colour on the back of the silk** (Korea, and also China): flesh, the white of the eye, white collars, pale robes. | A thread lets through .78 .59 .37 of red, green and blue once it is old. Cheek and brow of Yun Dongseom 71 to 72, 9 to 11, 24 to 26; ours 72 10 24. | Each area says how much of its colour lies in front (`front` 0 behind, 1 mineral paint). `Q.see`: colour × (gap + thread × what the thread lets through). |
| **The line**: a thread of ink, and on one side of it a wash that dies away. | Jaw .30 mm × 34 L\* (album) or 1.0 × 11 (scroll); one lid line .48 mm. | `F.line`: thread, soft stroke, one-sided wash, all in mm. A line on a face is .30 to .36 mm; its wash is 5 to 6 mm wide in Korea and under the Qing, 3 mm in Song, Tang and Japan. |
| **Form in the flesh**: many thin washes of ochre and rose in the hollows, the high places left. | Between the light and the dark tenths of cheek and nose, blurred by 2 mm: Yun Dongseom 7.5 L\*, Su Wansan 9.5, the Qianlong handscroll 4.5; ours 5.8 to 8.9. | Broad soft strokes under the lines: sockets, both sides of the nose, below the cheekbone, under the lip, temple and jaw; stronger with age, and more or less by school. |
| **Hatching** (Korea after 1750, China after the Jesuits). | Strokes of 3 to 10 mm that follow the flesh. | `hatching`: only at the jaw, the hollow of the cheek and beside the nose, .18 mm wide. |
| **Mineral colour on the front**: robes, squares, belts. Soot is neutral. | Black hat L\* 15 to 20; robe of Yun Dongseom 25, its woven clouds 42. | `Q.cloth`: flat colour with the grain of the cloth, and the pattern as tiles: linked clouds, treasures, roundels, flowers, stripes. A cloud is a filled shape with a pale rim and a tail, about 13 to 17 L\* from its ground and never in lines alone, up to three colours in a tile. In a fold the pattern is pushed aside and sinks into the wash. |
| **Trims** are cut from the same cloth as the garment they edge: they go from seam to seam. | | `Q.strip`: a trim is laid as a band and cut by the area it lies on, so that both ends are at a seam, a hem or under another layer. |
| **Folds**: a sleeve hangs from the shoulder and is caught at the elbow and the belt, so folds *spring from a place* and die out. Black robes: soot and a black wash; red: deeper red; white: the line alone. | Wash 6 to 12 mm wide, a third to half as dense as the line. | `Q.leaf`: one fold is a narrow tongue, two lines out of one point, a wash between them. It starts at armpit, elbow, belt or knee and ends on the contour, on a hem or on another fold. The contour is drawn with them: a corner where a fold ends, a slight bulge between two. `Q.manner` picks ink and wash by the lightness and strength of the cloth. |
| **The square of an office** is copied from the embroidery, feather by feather. | Yun Dongseom: two cranes, clouds in five colours, waves and peonies on black. | `SI.silk.square`: one crane or two, golden pheasant, silver pheasant, goose, peacock, flycatcher, among packed clouds with pale rims; Korea on black, China on laid gold or blue. Beasts of officers and the dragons of rulers (roundels on breast and shoulders) are the embroiderer's of the wardrobe (`SI.badgePicture`). Only for whom the clothes give one. |
| **Gauze** of a hat's wings: two layers, and rings swim between them. | Rings 2 to 2.5 mm apart, 1 mm wide. | `rings` in `-hats.js`. A shawl is one veil with folds of its own. |
| **Hair** last, one by one: a grey wash, then lines. In a grey beard white lead first, then ink. | One hair .2 mm wide; one light and one dark to the mm. | `strands` over the whole mass of the hair, `hairline` where it starts, `Q.beard`. |
| **Mounting**: a hanging scroll of about 1 to 1.7, figured silk on all sides, twice as much above as below, a thin border. | Five whole scrolls: 1 to 1.54 up to 1.92; the figure and its chair fill most of the width. Pattern within 2 L\* of its ground. | Whole figures only: a painting of 1 to 1.42 up to 1.9 on its mounting before a dark ground; edges a little bowed and turned, streaks of weft and rubbed places in the mounting, no shadow behind it. The figure takes 78 to 86 in a hundred of the width. |
| **Light and photograph**: flat. | Bare ground even within 5 L\* over the whole sheet. | No light, no gloss, no varnish, no vignette. |

**Marks on the skin.** Moles, freckles, birthmarks and scars are drawn by `Face.carried`. Paint, tattoos and scars of a people (`SI.skinArt.lay`) go the measured way: they are laid on the flesh and under every wash and line, with the soft point of the brush that painted lips.

**The withheld face** (`light: 'shroud'`). All round it is drawn, hat, ears and collar. The face has the washes of any face, brow, sockets, nose, cheek and jaw, in one general shape that is the same for everybody, and not one line: no eye, no mouth, no years. It is the same for every skin (`Q.withheld`), hands and neck with it.

## Heads

Portraits of ancestors are likenesses, and a hall of them shows how different they are. Two things made ours one mask: every head was the same oval with other numbers, and both halves were mirrored.

- **Ten kinds of head** (long, square, broad at the cheekbone, heavy below, pointed, round and so on), taken from the outlines of the works. A sitter mixes two of them, and the numbers of the request go on top.
- **Two different halves.** Fourteen values are drawn for left and right by themselves: height and breadth of an eye, fold and slope of the lid, brow, wing of the nose, corner of the mouth, cheek, jaw, ear, fold beside the mouth. The differences are 1 to 3 mm of life, more with age.
- **Years** are open strokes: folds under the eye start at the inner corner and do not close, crow's feet fork, the fold beside the mouth is broken and dies away.
- **Hair** starts with single hairs in a soft wash, never at an edge. A grey beard has black hairs in it; it grows from the lip, the corners and the chin in locks that end at different lengths. A black hat has no outline: soot against silk is edge enough; seams and the light on gauze are drawn in the soot.

## The whole figure

- **Bodies.** Sleeves of seven kinds: the great sleeve of the court robe, wide, narrow, laid on the thigh with the cuff over the hand (Qing), under a surcoat, with the hand seen, raised to hold something. Laps of a Korean, a Ming, a Qing robe, standing, or on a mat. A figure of the Qing is 1.2 times as broad for its head as nature has it, Ming 1.1, Vietnam and Song about 1 (`Q.grow`).
- **Seats**: a yoke-back chair, a round-back chair and a folding chair, seen from a little to one side, with cover, leopard or tiger over it: the rosettes of a leopard are open rings with a tawny middle, small and dense along the spine and larger and paler to the rim, and the pelt hangs over the rail with a fringe of hair. A footstool with a frame, carved panels and a top of matting or veined stone; a mat (nearly always in Japan, often in Tang and Song); a table with books and a branch; standing. Nobody of the Tang sits in a chair with a back.
- **Floors**: a stitched rush mat in Korea and Vietnam, a carpet under the Qing and often the Ming (a field with motifs of three or four sizes, a border of lotus and one of fret, five or six dull colours), else the bare silk.
- **Hands** are hidden in about seven of ten, as in the works: in the sleeves, or under the cuff with only the fingers out. Else on the knees, or with a fan, a folded fan, a book or beads (`spec.hands`). The great sleeves of Joseon and Ming court robes hide them, with the white lining in two crescents.
- A child's body is small beside its head, never a small grown-up; nobody under 18 is bare at the throat (`test/silk.test.cjs`).

A square picture of a whole figure (an avatar) is a bust, not the head cut out of the sheet (`closer`). A wide picture shows the near view; a chosen `spec.background` is thin colour from behind.

### What is shared

Crowns, court caps, helmets, court necklaces, dragons sewn on robes, stoles, tablets and thrones are recorded once for every painter who works flat (`SI.flatCrown`, `SI.hatted`, `SI.jewelled`, `A.sewn`, `A.robes`, `SI.mantles`, `SI.heldPage`, `E.thrones`). `media-silk_portrait-worn.js` sets them into the figure:

- `F.stamp(draw, {on})` paints on given areas only. The dragons of a robe are cut by its sleeves, and its folds and lines go over them, as over any woven figure.
- `F.stamp(draw, {box})` is an area of its own: a cap, a crown, a winged collar, a stole. What comes after it covers it.
- All stamps lie under the threads, on the face of the cloth, like the mineral colours.
- A hat the book draws itself stays the one of the book; the shared one is taken for what the book does not have, and for the court hat of an empress with its phoenixes and pearls.
- A throne is made as large as whoever sits there: chin and soles are laid on the places its own sitter had. Asked for near, the window still shows its back.

## The schools

`tang`, `song`, `ming`, `qing`, `joseon`, `vietnam`, `japan` (`medium.style`; else by hat, hair and year). Song and Japan draw with one even ink line and hardly model; Ming shades more; Qing models softly with little ink and the most rose; Joseon adds the ring round the eye, the folds below it, the white collar up to the ear and the winged hat, and turns the head; Vietnam wears the coiled turban of Hue.

**Tang** rests on one dated work: the player of weiqi from tomb 187 at Astana, about 744. From her come the white powder, the rouge from under the eye down over the whole cheek with nose, brow and chin left white, the broad dark brows, the small mouth, hair as one black shape almost without lines, and the painted petal between the brows. Children wear none of it. Nobody under 18 wears the powder, the rouge, the painted brows or lips.

**Under 18** the neck ends at 134 mm, 16 below the chin, whatever is worn (`Q.neck`), and a skirt tied over the breast reaches up to 150. `test/silk` measures it in seven places at four ages.

## The state of keeping

A piece that was always kept rolled in its box: silk a little honey-coloured, whites and blues as they were. What stays: two to five level creases from the roller, broken, never across the face; brown specks and a pale stain on bare silk; in thick dark paint patches of level nicks where the crowns of the threads are rubbed. What went: losses, cracks, dirt, brown varnish. 

**No writing and no seal.** Nearly every scroll has a title slip, a eulogy or a seal, and ours would look more complete with one. But writing that can be read would be a claim about a person, and signs that only look like writing are a caricature of a script; the bounds of the library allow neither. So the silk is left empty where they would be.

## What it costs

A sheet of 1024 × 1280 out of the book: about .20 seconds of the processor and 190 to 215 ms on the clock while the Mac did many other things (`tools/cost.cjs`, PNG); the version before, measured in the same runs, .21 to .22 s and 214 to 230 ms. On a quiet Mac that older version took .12 s and 75 ms. The drawing itself is 13 to 28 ms of it, the rest is packing the PNG and carrying it over. Before the pattern book, when each sitter was built and measured first: 1166 ms and 1.82 s. The measured way that is left: about 1.0 to 1.2 s on the clock.

Strokes that a later layer covers wholly are not built at all (`lay` in `-0.js`), which pays for the richer heads and folds.

## What the tests hold

`test/silk.test.cjs` plans figures without painting them (`Q.figure`) and looks at all of them: no trim ends inside a field of cloth (and a cut end put in on purpose is found), under 3 in 100 folds end in the open, hands are hidden in most seated figures, the throat under 18 is covered.

## What did not work

- **Painting over a lit figure.** Paler washes, washes after depth, lines found in the relief: each made a better airbrush, none made a drawing.
- **Half measured, half pattern**: a measured head and collar on a drawn body. The two never met at the sleeve, and the square sat like a sticker.
- **A dark shroud**: a brown cut-out under a hat. It read as a hole.
- **Contours of everything, kept**: lines of a lower layer showed through the upper one. They belong to an area now, and go with it.
- **Straight ends of bands**: turbans became stacks of boards. A turn is a flat arc with round ends.
- **Hands out of circles.** They are plates now (`SI.handPlate`): five of them, with joints and nails.
- **Folds by themselves.** Each line had its own wash and its own length and none met another: black dashes on denim. A fold is a tongue between two lines now, and it belongs to a place that pulls.
- **Trims laid on top** at the place where they are on a flat pattern: they hung in the air as soon as the sleeve moved. They are cut by the cloth now.
- **A damask in one thin line**: it read as wire. A woven cloud is a lighter shape, not its outline.
- **Fingertips as ovals under a cuff**: claws. The whole hand is painted and the cuff goes over it.
- **Losses strewn over the picture**, crumbs of orange on green: a loss lies along the threads, and not on a face at all.
- **Thick paint as a clean flat**: a robe looked like cut paper until it had a fifth of a shade of grain.
- **Woven clouds with two mirrored scrolls** looked like skulls. The scrolls turn about each other.

## What is still not right

- Every body is seen from the front; only head, chair and stool turn. Real officials turn in the chair.
- There are two angles of a head, front and about 15 to 20 degrees; no more.
- The best heads have a net of folds over the lid and six under each eye; ours have fewer, and are drawn harder than Yun Dongseom's, whose lines sink into the washes.
- The folds at the armpit are of one family left and right. No robe has the crumpled, angular folds of the Ming works in the south.
- Badges are the right kind of bird for some ranks only, and a little soft at the size of a sheet. The robe with dragons of Su Wansan is not in the book.
- Shoes: the thick white soles rise to the toe, but the turned-up toes of Korea are missing.
- The clouds and treasures of a cloth do not turn with a sleeve beyond one angle for all of it.
- Tang rests on one work, Vietnam on few, and the scale of neither could be measured.
- Dress from other places on silk, and Japanese armour asked for near, go the measured way and are only shown near.
- The whole man in armour is the drawing of `media-atelier-armour.js` with the face, beard and hair of the book; his half mask is not drawn.
- The skirt of a Qing court robe falls straight; in the portraits it spreads over the knees.
- The colour of new silk and the share of nicks and specks are estimates.

## Sources

Read in full:
1. Lee Soomi, Two Stages in the Production Process of Late Joseon Portraits, *Journal of Korean Art and Archaeology* 5 (2011) 38–57: https://www.ijkaa.org/assets/pdf/99/jkaa-5-38.pdf
2. Lee Boyoung, Ryu Hyo Seon, Studies on Sized Silks for East Asian Painting Background, *Journal of Conservation Science* 35-1 (2019): https://koreascience.kr/article/JAKO201912262461952.pdf
3. Thread counts of Song silks in the Palace Museum, 16 May 2018: https://www.rmzxw.com.cn/c/2018-05-16/2055408.shtml
4. Hayakawa Noriko and others on the cross-section of painting silk, *Hozon kagaku* 58 (2019): https://www.tobunken.go.jp/ccr/pdf/58/5801.pdf
5. Chang Yeonhee and others, Materials and Painting Techniques of Portrait of Sim Huisu, *Conservation Science in Museum* 15 (2014): https://koreascience.kr/article/JAKO201414963380181.pdf
6. Lee, Gu, Hou, The Treatment of Chinese Ancestor Portraits, *JAIC* 42-3 (2003) 463–477: https://cool.culturalheritage.org/jaic/articles/jaic42-03-007_3.html ; creases and powdering glue: https://archive.asia.si.edu/exhibitions/online/anportcon/pigment.htm
7. On Zeng Jing's faces, ink first: https://global.chinadaily.com.cn/a/202406/13/WS666a24fba31082fc043cc2a7_2.html

Measured (all CC0, `docs/references/silk_portrait.json`): Yun Dongseom (Met 2014.605), Cho Hyun-myeong (Cleveland 1999.15.1), the Qianlong handscroll (Cleveland 1969.31), Hoshan and Su Wansan (Met 42.141.12 and .17), a Ming official (Cleveland 1982.35), Wang Huan (Freer F1948.10), a Korean official of 1921 (Cleveland 2020.259), Hirai Rinsei (Cleveland 1999.89.2).

Looked at, not measured: the player of weiqi from Astana (Xinjiang Museum, about 744; public domain, [Commons](https://commons.wikimedia.org/wiki/File:Anonymous-Astana_Graves_Wei_Qi_Player.jpg)).
