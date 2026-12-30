# The painted book of Mexico (`codex`)

How the real books were made, what was measured on them, and what the code does for each step. Code: `engine/media-codex-0.js` (sheet, paints, ink, the pass on the card), `-head.js` (heads, hands, feet), `-dress.js` (cloth, bodies), `-hats.js` (what is on heads, arms of war), `-things.js` (seats, plants, jars, houses, discs, speech), `-sitter.js` (the sitter as he is, large on a leaf of his own: what everybody gets), `-who.js` (the page of small figures, its gate, what is worn there), and `study-flats.js` (a sitter as closed fields of one colour). The real works with their addresses: `docs/references/codex.json`.

## 0. Who is drawn, and how

A style decides how somebody is drawn, never who it is. So there are two ways, and the first is the rule.

**The sitter on a leaf of his own** (`C.sitter`). The person is built in the studio like for every other technique, turned to the side, and `SI.flats` takes him apart into closed fields: skin, each garment, each figure woven into it, hair, beads, glasses, hands. The scribe then does what he always does: each field gets one flat paint and an even black line round it, no shade, a few folds, the lines of the comb in the hair, coils as small hooks. The head stands a quarter to two fifths of the sheet high. Own are: the profile, the lips and nostril, the length and cut of the eye, lines of age, moles and scars; his skin as dark as it is and his hair by its depth, every cloth in the paint of the school that comes nearest to it (section 1b; seven paints for all he wears, white stuff is the bare whitening); paint, clay and tattoos on the skin; what goes through ear, nose and lip. What is finer than the brush is made as broad as the brush: small beads are strung again as discs, fewer of them, the threads of a grass skirt are combed out to one line for every two breadths. Feathers are painted one by one, each in its own colour with its dark end (`SI.vanes`). A sprig, a dot or a spiral that is only a few pixels broad is still found and set down in its own colour, larger and in fewer places, a cross as a cross (`sprigged` in `study-flats.js`); a weave finer than that is left out, and the cloth has the colour it has from afar. From the books come the leaf, the red lines, the small things in the margin and the band at the foot, never anything on the person. A withheld face stays withheld: the head is one flat field of the same dark shade for everybody, so that it tells nothing, not even how light the skin is; against the light (`silhouette`) the whole sitter is that shade, with the ink lines on it.

**The page of small figures** (`medium.pose`), the pattern book of the third round. It is painted only when a scene is asked for by name, and only when the gate `C.may` finds that the book knows every single piece of the sitter: hair in one of its eight forms and straight, no beard, no hat but bands, plumes, the turquoise diadem and the helms of the suits, tunic, mantle, cape with a point, loincloth and wrap in plain cloth, beads and ear jewels, shield and club, no paint on the skin, no glasses, no scars, no cloth of the colour of his flesh. Whoever passes keeps his own skin, hair, cloth colours and measures of the face; nothing is put on him by lot any more (no cord round the hair, no garter, bracelet, hem or flower). Everybody else gets the leaf of his own.

## 1. The real thing

**Books.** The model is Codex Zouche-Nuttall (Mixteca, before 1521; British Museum): one page 245 x 191 mm, two painters. Beside it Codex Bodley (about 1500), a thicker line and one brown yellow for all flesh; the Huexotzinco codex of 1531 for the line on bark paper; Codex Mendoza (about 1541) for the pen and thin washes on European paper and for the dress of warriors, lords and commoners.

**Support.** Strips of deerskin glued end to end and folded like a screen. Two coats of hide glue, then gypsum with some chalk in glue, brushed on crosswise in many thin coats and rubbed smooth [1]. Bark paper is 0.29 to 0.45 mm thick [3]. No thickness of the plaster has been published.

**Order of work** [1]:
1. Thick red guide lines in cochineal divide the page.
2. A thin grey or red underdrawing, seen only where the painter changed his mind.
3. All outlines in carbon black with a thin brush; left to dry.
4. The colours one after another, never two wet ones touching: red, yellow, blue; green is mixed, or blue over yellow.
5. Black again: details, and outlines that a colour had covered. Wet colour dissolves a little of the ink.

**Paint.** Carbon black of plants; cochineal lake; yellow plant dye on alum or clay; indigo or flower blue on clay; gums as binder [1, 2, 7]. Red, yellow and grey are transparent, teal and green cover better. White is the ground left bare; only on our bark paper it is laid on (see the table of colours).

**The line** is a *frame line* [8]: it encloses a colour and says nothing by getting thicker or thinner. It is not mechanical, though.

| measured on five pages at 14.5 to 17.7 px per mm | |
|---|---|
| contour at half height | 0.40 to 0.43 mm (Bodley about 0.5 to 0.6; the pen on paper 0.25 to 0.3) |
| fingers, toes, hair / ticks | 0.30 to 0.35 / 0.2 to 0.3 mm |
| one pull of the brush | 5 to 15 mm; the next overlaps by 0.3 to 0.8 and misses by about 0.1 |
| edge of a line in the photograph | 0.13 to 0.17 mm |
| hand, finger, bare foot | 8 to 11, 1.1 to 1.3, 13 mm |
| eye | 3.8 x 2.1 mm, pupil 1.2, hanging from the upper line, red in the back corner |
| disc of a counting string | 2.6 to 3 mm, each touching the next |
| red guide line | 1.4 to 2.0 mm |
| people | one size: standing 50 to 55, seated 48 mm; three to four heads high |
| bare ground / colour | 37 to 56 % / 26 to 39 % of the page |
| separate fields of colour | 3.2 to 6 per cm2 |
| dark specks in the ground | 65 to 134 per cm2, 0.2 mm |

**Fills.** Red pools: 57 of 61 reds are paler a quarter of a millimetre from their edge than in the middle, small fields by 1 to 2 L*, large ones by 4 to 6. Yellow hardly does it, but every pore of the ground shows in it as a brown speck. Bodley's ochre is a cloudy wash, 20 to 25 L* from end to end within one hand. Purple is thick and a little shiny. No streaks, no hatching, no shading.

**Colour** (what the museum's photographs give, dark; the facsimile, bright; and what is painted here, between the two): ground #bdb7ae, #e9e5e0; red #7a252c, #9e1317; yellow #ad9b5b, #dcb340; orange #906243, #c16128; green #848567, #a8af7a; teal #647064, #839b83; black #332e2a, #1f1716. The paints of the four schools are the table `BOX` at the head of `media-codex-0.js`.

### 1b. Which paints there were

`C.chest` makes the chest of a school out of `BOX`, so there is one truth. A blue coat is Maya blue or, where the books hardly use it, soot; a violet one is cochineal with soot; a navy one is black or dark grey; a pale blue one is Maya blue let down over the white; nothing is sky blue, magenta or lemon.

| Paint | Made of | Where found | Source |
|---|---|---|---|
| black, grey | carbon of plants, thick and thin | every book | [1] [10] [11] |
| red, and brown | cochineal lake | Borgia group, Nuttall, Huexotzinco 1531; in the Maya book in Mexico City beside an iron red | [10] [11] [12] |
| yellow | flower dye on clay or alum | Borgia group, Huexotzinco, Florentine Codex; orpiment instead on Codex Fejervary-Mayer, the back of Cospi and the front of Nuttall | [10] [11] [13] |
| orange | an orange clay (Huexotzinco), else yellow with cochineal | | [10] |
| blue | Maya blue: indigo in palygorskite | thirteen books before and after 1521 | [14] |
| green, blue green | Maya blue with more or less yellow | Borgia group, Huexotzinco | [10] [11] |
| white | the gypsum ground left bare; the bare sheet on rag paper | | [1] |
| white on bark paper | gypsum laid on the tan sheet: ours | The sheets of Huexotzinco 1531 are light tan, with gypsum in them as a filler and no white among the colours. The older books were whitened first; Codex Borbonicus has a layer of preparation under its paint | [1] [3] [17] |
| red lead | brought from Spain | Florentine Codex, 1570s; here on `paper` from 1540 on | [13] |
| cinnabar | brought from Europe | Codex Mendoza, only in the red writing; not used here for that reason | [15] |

- **Mixed**: Maya blue with yellow, red with yellow, black let down to grey. In the books on hide red, orange, grey and blue are also laid thin: Codex Vaticanus B has light and dark blue places of two makings [14], the front of Zouche-Nuttall two blues [16]. Fur and leather are orange with soot; whether the scribes rubbed those two together is not known. On bark and rag paper, in washes, all of them are. Blue with red as a violet: not found, so there is none; the purple of the box is cochineal with soot.
- **How many**: five to seven paints on a page. All that a sitter wears is dealt out at once, seven at most and white, which is the ground.
- **A ground of another colour** that is asked for is painted on the leaf in the paint that is nearest to it; a paler or darker leaf is a paler or darker leaf.
- **Before and after 1521**: the paints stay the same for fifty years and more; what changes is the sheet, the pen and how thin the colour lies. Only red lead is new.
- **How fine**: no field is smaller than one and a half breadths of the black line. A print of leaves or a check finer than that becomes fewer and larger ones of the same form. No shading.
- **Not known**: what the yellow of most books was (several flowers are named), and what the paints of Codex Bodley are; its box is taken from one photograph.

**The books of the Spanish years.** In Codex Mendoza people are taller and slimmer (six to seven heads), the line is a pen's, the washes are thin and grainy. Warriors who had taken captives have grey hands, necks and legs and a brown face (folio 64r); a feather skirt hangs from the shield. A ruler sits on a seat of reeds with a high back, in a blue mantle with a point over the brow. A curl of 1 cm before the mouth is speech.

## 2. State of keeping

What happens to them [1]: the plaster cracks where the skin bends, flakes, and the paint goes with it; black goes first; blue fades and green turns brown; red drops off and leaves pink. We show an honest, well-kept leaf: full crimson, clean green and blue, whole black, a ground that is almost neutral. It keeps the dirt in its pores, soft grey rubbing in patches, a crease at the fold with the plaster flaked to tan beside it, two hairlines, five to seven sharp-edged chips of 0.3 to 1 mm, three of four near an edge or the fold, and two scratches. None of it lies on a face (`page().faces`).

## 3. What the code does

| step of the scribe | code |
|---|---|
| ground | `gesso` in `LOOK`: two directions of brushing, fine tooth, rubbed grey in soft patches, `pores` filled with dirt. The same pores are seen through yellow, orange, green and teal, hardly through red. `leaf` with `fibres`: bark paper of two or three sheets of bast that cross at 60 to 90 degrees, beaten with a grooved stone, with a seam where two strips overlap, a stain, a crease, 10 to 20 specks of bark per cm2; rag paper with ribs a millimetre apart, chains at 25 mm, pulp in clouds, grey dirt the ribs held, and strokes on the back that show through and are no writing. Every leaf has its own tone (`TONE`), and of bark and rag paper one edge is in the picture (`rimOf`): torn, on a pale board; or cut, with the next leaf under it |
| layout | `page` (`-who`): a leaf of 90 x 112.5 mm with two registers; ranked warriors, lords and rulers stand or sit alone on a leaf of 76 x 95 mm and fill four fifths of it. See *A page*, below |
| outline | `Page.line`: a soft line through a few points, one pull of 5 to 15 mm after another, each with its own small miss, sway and swelling. At a corner six of ten turn without lifting the brush (rounded by a tenth of a millimetre), a quarter meet butt to butt, one in seven runs over by 0.2 to 0.6 mm and thins as it goes. Closed forms under 17 mm go round in one pull. Where the brush was dry the ground shows in streaks along the stroke |
| colour | every closed outline is a field with a number, laid by scan lines (`Page.scan`), so that what is painted later covers what is under it. `C.press` finds the distance to the edge of the field (jump flood on the card); `coat` turns it into thickness: under the line it is thin, half a millimetre further in the coat is full, in small fields and large ones alike, and level but for weak puddles; now and then it stops short of the line. Cochineal is scarlet where it is thin (`glow`). On rag paper the colour sinks in without a direction: grain of 0.2 to 0.6 mm, puddles of 2 to 5, a darker rim, in a large field one second helping. `through` lets the light go through it, ground x T^thickness |
| arms and hands | `armLine`: one line runs from the wrist round the shoulder and back, open where the hand begins, and the line of the hand starts from those two corners; both are one paint; a wristlet is laid over the join last |
| the ink again | the ink is one draw of capsules with their depth, so a line lies over the fields before it and under those after it; colour beside it takes a little of it up |
| sleeves | `cuffOf`, `shirtR`: shirt and sleeve are one outline, slanting along the upper arm to one hem; under it an armpit, an elbow outside the cloth. Collar, beads and ear jewels are laid on after the arm |
| figures on cloth | `strew`: a figure that would touch a border, a panel, a sleeve or the edge is left away, never cut; of six ways to begin the rows the fullest is taken, and fewer than three are none. In borders discs and stairs are counted out over the length that is free at full height. Folds are drawn on plain cloth only |
| keeping | chips, scratches; the fold is a crease all the way down, beside it the plaster thins over some millimetres and is gone to the hide in small sharp flakes: last, through line and colour alike |
| the copy stand | `LENS`: an edge of a seventh of a millimetre; no grain, no vignette |

**A page.** It depends on the seed, the year and the sex of the sitter, so two sitters of one seed have two pages. One of six rulings is dealt (a gap in the middle line to the left or right, a line down the margin, a line that turns up at its end, half a line, bands instead), at heights that move by a millimetre and a half; on paper there is none. Under a register may lie a band for people to stand on: a slab, a frame with discs or coloured stairs, a platform, water. `register` puts people and things in a row by how far each reaches with hands, feet and back ornament (`SIZE`, `REACH`), so that the hand of one nearly meets the hand of the next, then fills what is left: a vessel between the feet, a plant, a thing under the line between two heads or behind one, with a string of discs tied to it that turns one corner or two on its way down (`pendant`). Vessels are drawn up to a third larger where there is room. In a row nobody is as tall as the next: up to an eighth between them. Everything is dealt like cards: nothing comes twice before all have come once.

**Bodies.** A neck of two or three millimetres under a jaw that lies over the collar, two shoulder points, arms that begin there. `GEST` has nine ways to hold two hands (one up one down, one folded and one pointing, both spread, both held out, a fist round something, the staff, one over the lap, one on the hip, one alone out of a mantle), `HANDS` four hands with nails as wide as their finger, and a fist only where something is held. `FIG` and `LEGS`: standing or walking; on a seat with the knees apart, each leg its own way; shins crossed; from the side with the feet before the block; a man with his knees drawn up higher than his hip; kneeling; wrapped in a mantle. Thigh, knee, shin and foot are one closed field. `toes`: the sole is scalloped, a hook rises from every notch, the arch is hollow, the heel round, the nail of the great toe lies inside the outline; in a sandal the toes hang over the front of the sole. The seated cloak is one template for all: back, two knees, shin, and a border that turns from the hem up the front.

**Faces.** `FACE` takes seventeen measures (how far the nose stands out, how long it drops, whether it bends and ends in a point or a drop, root, slope and bulge of the brow, lips closed or parted with the teeth between them, chin forward and chin deep, mouth, jaw and how steeply it rises to the ear) and one of five eyes. An eye is about 4 by 2 mm under a flat lid that leans by 5 to 15 degrees; the pupil hangs from the lid, and in the books of the Mixteca the back third is red. In Codex Bodley, on bark and on rag paper there is no red, and there the open ring occurs. The sitter's come from his own nose, lips, jaw, brow, fulness and age, and `C.face` tells where they ended up, for what lies on the skin. Everybody else steps on from the sitter's lot by a share of its own in each measure (`STEP`), so neighbours never have the same profile.

**Dress.** Flesh is a paint of the box, the one nearest to the sitter's skin. The withheld face is grey, as painted priests are, with no eye, mouth or wing of the nose; the outline goes past the lips. The clothes come from the plan (`dressOf`): shirt, cape, wrap, mantle, tunic, loincloth, suit of war with helm, shield, sword and spear, hats, collar, ear and lip jewels. Who has no jewels in his plan has nobody beside him who outshines him. The ornament at the back of the head (`HATS.rosette`: cone, tabs, four to six feathers of two millimetres, a yellow ribbon that rolls up) is worn beside jewelled sitters only, never by the sitter himself: it has feathers, and his plan names none. Who has no hat in the plan mostly has his hair bound with a cord whose ends hang down the back, with a banded ribbon, or with a fan of pleated paper at the nape (`HATS.cord`): no signs of rank. Plumes of rank are never given by lot. No cloth is of a paint that could be taken for the wearer's flesh (`fleshy`). Under eighteen everybody is covered to the throat and stands only beside children of the same age and sex.

**Somebody with rank or a trade.** Headdresses, helmets, shields and things held are outlines that all flat workshops share (`SI.plumed`, `SI.hatted`, `SI.heldPage`); `C.shapes` lays them down in the paints of this box with its black line, `C.HATS.worn` sits them on the head. The turquoise diadem and the heads of jaguar, eagle and coyote are this workshop's own. A mantle carries the sign its maker gave it (net, rings, spirals, halves, jaguar). Whoever has such a thing stands alone on the leaf, small enough that nothing of it is cut off.

**Marks on the skin** (`onSkin`, `onArm`, `onHand`) go on after the flat colour and before the lines are gone over again; what is worn in nose, lip and ear (`things`) comes last.

**Chance.** Each part of the page counts its own (`P.part`), so a larger nose or one more bead moves nothing else.

**Without a graphics card** (tests, node) the same page is laid flat on a sheet of the atelier (`Page.onto`).

**What can be asked** in `spec.medium`: `school` nuttall, front, bodley; `style` hide, amate, paper; `ground` a colour; `hold` 0, 1, 'flower'; `pose` pair, hall, offer, house, walk, march, alone (this alone asks for the page of small figures; `figure` seated, standing, bust and `view` near, whole then say how much of it is seen). A plain background with a colour is the colour of the sheet; a room or a landscape changes nothing.

## 4. Left out on purpose

Day signs, name signs, year signs, place signs that can be read, gods and their dress, masks, rites. Discs on a string count nothing; hill, house and maize are plain things.

## 5. What is still not right

Measured on finished sheets at 16 px per mm (28 December 2026, after the third round) against six crops of Codex Zouche-Nuttall:

| | real | ours |
|---|---|---|
| bare ground / colour / black, share of the page | 37 to 56 / 26 to 39 / 12 to 17 % | 54 to 60 / 29 to 30 / 9 to 14 % |
| fields of colour per cm2 | 3.2 to 6.0 | 2.6 to 3.5 |
| contour at half height | 0.40 to 0.43 mm | 0.42 (front 0.34, Bodley 0.44, bark paper 0.39, pen 0.33) |
| edge of a line | 0.13 to 0.16 mm | 0.12 to 0.14 |
| rms of L* in the ground at 0.3-0.6, 0.6-1.2, 1.2-2.4, 2.4-4.8 mm | 0.93-1.27, 0.85-1.13, 0.67-0.99, 0.57-0.89 | 0.89, 0.90, 0.85, 0.74 |
| dark specks per cm2 | 64 to 134 | 60 (96 at 11 px per mm) |
| a red field paler at its rim than in its middle, median | 0.8 to 3.7 L* | 0.6 to 0.9 |
| grain of the yellow, 0.12-0.5 and 0.5-2 mm | 1.8-2.3, 1.4-1.8 | 1.4, 1.3-1.5 |
| grain of the red | 0.9-2.2, 1.1-1.8 | 1.9-2.2, 2.2-2.5 |
| rag paper (Codex Mendoza), the same four bands | 0.87, 0.99, 0.90, 0.76 | 0.61, 0.87, 0.87, 0.73 |
| bark paper, 0.6-1.2 and 1.2-2.4 mm | 1.84, 1.20 (one small photograph) | 0.74, 0.86 |

- **Fewer small fields than the originals.** The room is filled now, but a real page is full of names, dates and places, drawn as small intricate signs of a dozen fields each. They are left out on purpose; what hangs there instead (a bird, a basket, a mirror, cloth, a sheaf of feathers) has three to eight.
- **Dress is plainer than that of nobles**: bells only at a band below the knee, and four kinds of back ornament where the books have dozens.
- **The red** is a little more uneven at the scale of a millimetre than in the best preserved pages.
- **White cloth on bark paper** is laid on with gypsum. Our sheet is the light tan kind of 1531, not whitened first as the older books were [1]. How a scribe drew white cloth on such a sheet we have not found; left bare, a white shirt would be a tan one, and the same as buckskin.
- **Bark paper** is measured on one small photograph (4 px per mm); its fibres follow descriptions, not a macro photograph. The ground of the real sheet is more stained and grainier than ours.
- **Codex Bodley** rests on one photograph through the glass of a case.
- **European paper** is the emptiest of the kinds, as Codex Mendoza is; without its Spanish writing it looks barer than the real leaves. Nothing readable is ever drawn.
- **Children** have a rounder brow and a shorter nose, but they frown as grown people do, as they do in Codex Mendoza. They are drawn larger than their age asks, for there is nobody grown on the page to be small beside.
- **On the leaf of his own** the eye is the long almond of the books in everybody's face; its length, height and place are the sitter's. Seen from the front (`view: 'front'`) the face is flat and emptier than from the side, which the books hardly ever drew. In very dark hair the lines of the comb are only just seen.
- A sheet on rag paper costs more than before the third round, because the paper now has a grain and grain is dear to pack: 1024 x 1280, one page of the browser, busy computer, least of many: drawing 11.0 -> 12.7 ms, packing as PNG 12.0 -> 15.3, as WebP 104 -> 141 (the file grows from 111 to 207 kB). Through `pictures` colonial sheets go from about 137 to 183 ms as WebP and from 54 to 70 as PNG; pages on plaster stay the same or get a little cheaper. Leaving out steps of the shader where nothing is seen saved nothing that could be measured; only less grain would, and the grain is already at or below that of the real sheets.

## Sources

1. L. Snijders, *The Mesoamerican codex re-entangled*, Leiden 2016 (materials, replicas, decay): https://hdl.handle.net/1887/43705
2. C. Miliani and others, Codex Cospi, *J. Archaeol. Sci.* 2012: https://www.sciencedirect.com/science/article/abs/pii/S0305440311003980
3. Technical study of the Huexotzinco codex of 1531, *Estudios de cultura náhuatl* 2023: https://www.scielo.org.mx/scielo.php?pid=S0071-16752023000100109&script=sci_arttext&tlng=en
4. Overview, with Domenici and others 2014: https://en.wikipedia.org/wiki/Conservation_and_restoration_of_Mesoamerican_codices
5. Facsimile of Zouche-Nuttall: http://www.famsi.org/research/graz/zouche_nuttall/index.html
6. Dates and colours: https://www.metmuseum.org/art/collection/search/722151
7. T. Falcón, "The Study of Color in the Colombino Codex", in *Painting the Skin*, 2018 (summary read): https://www.researchgate.net/publication/333707012
8. D. Robertson, "The Cacaxtla Murals", 1985 (the frame line): https://www.mesoweb.com/pari/publications/RT06/Robertson1985.pdf
9. Codex Mendoza, Bodleian Library, MS. Arch. Selden A. 1: https://digital.bodleian.ox.ac.uk/objects/2fea788e-2aa2-4f08-b6d9-648c00486220/
10. Pigments of the Huexotzinco codex: https://heritagesciencejournal.springeropen.com/articles/10.1186/s40494-021-00524-1
11. Codex Cospi and the Borgia group: the same as [2]; overview of the painted books: https://www.cambridge.org/core/product/FBEA4A6D0E5EF843FBB38C12BCD9B773
12. The Maya book in Mexico City: https://www.getty.edu/news/ancient-or-fake-the-mystery-of-a-maya-book
13. The colours of the Florentine Codex: https://www.getty.edu/research/exhibitions_events/events/florentine_codex.html
14. Maya blue in thirteen books: https://link.springer.com/10.1186/s40494-019-0345-z
15. Pigments of Codex Mendoza: https://www.scielo.org.mx/scielo.php?script=sci_arttext&pid=S0071-16752024000100255
16. The two sides of Codex Zouche-Nuttall: https://www.facsimiles.com/facsimiles/codex-zouche-nuttall
17. The study of Codex Borbonicus, which tells sheet, preparation layer and colours apart: https://www.culture.gouv.fr/Thematiques/Sciences-du-patrimoine/Thematiques-de-recherche/Etude-des-materiaux/L-examen-du-codex-Borbonicus

Thin evidence: nearly all fine detail comes from one book; no cross-section and no measure of gloss was found; the two witnesses for colour differ by up to 16 L*; the scale comes from matching details to whole pages (about 5 % either way).
