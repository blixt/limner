# Egg tempera, on gold and off it (`SI.media.tempera_gold`)

Five styles, four painters: `italian` (`engine/media-tempera_gold-italy.js`, four masters), `rus` and `byzantine` (`-east.js`), `coptic` and `ethiopian` (`-nile.js`). They share one box of tools: `-0.js` (what is cleaned up before the work begins, leaf, tooling, pots of colour, hatching, the pen), `-1.js` (hems, linen, hair, fur, jewels, painted grounds, borders), `-2.js` (flesh, features, hands), `-3.js` (folds, cloth, figured silk) and `-4.js` (the drawing of a head before it is painted: outline, hairline, ear, relief). `engine/media-tempera_gold.js` only chooses the painter. Lay people, never a holy figure, no halo, no writing.

**What is the sitter's stays the sitter's.** The schools differ in ground, gold, drawing, order of the paint and in the tools; they no longer differ in who sits there. Every school takes the skin of the person before it as the middle of its scale of flesh and puts its green, brown or plum only into the shade; hair, brows, lips and eyes have the colours of the spec; a cloth is painted with the pot that comes nearest to it among those the school had, two cloths that differ never with the same one; stripes, prints, embroidery, beads, collars and fastenings are painted as they are worn. No collar, hem, fillet, loop, figured silk or hat is added because a panel of that town would have had it, and the heads of the schools are no longer a pattern the sitter is bent to.

**The sitter comes from the studio; its light does not.** As on the walls (`docs/craft/fresco-ancient.md`), a painter gets only what he knows of the person before him: what lies where, how it is turned, the colour of the stuffs, the lines of `SI.study`. Tones are made anew by the rule of each school.

A sheet of 1024 px is 260 mm wide: 3.94 px per mm. A hatch of .3 mm is one pixel, two pricked dots stand two pixels apart. Both can be drawn, but only just.

## How the real ones were made

The order of work [1][2]: poplar, size, linen, gesso scraped "like ivory", drawing, outlines against the gold scratched in with a needle, red bole, leaf, burnish, tooling, then cloth, **flesh last**, hair over the edge of the gold, varnish. There is no relief of the brush and no weave to be seen.

1. **Leaf.** Squares of 80 mm in the early 14th century, 68 to 69 mm after a rule of the guild (about 1403), each 3 to 5 mm over the last [3]; .16 microns thick, 23.7 carat, opaque: the bole does not tint it, it shows where the leaf is gone [4].
2. **Burnish.** "The gold then becomes almost dark from its own brilliance" [1]. Slope of the surface .03 on bole, .06 on mordant, egg tempera .10 [5]: burnished gold mirrors within four degrees. With lamps at 45 degrees and the camera in front it shows the dark room. So **flat gold is quiet, dark and olive (Lab 53 to 63, 1 to 3, 37); only what is dented glitters** (8 to 15 lighter, a fifth of it sparkling). In one picture of six the lamp stands in the flat gold and the tooling is the dark part.
3. **Tooling.** The gesso still gives: the leaf is dented, not pierced. Dots .51 mm apart in a net, rings and balls of 1 to 1.2 mm, lines by the ruler. In the border the *ground* is pricked down and the figure stays up, plain and dark, with an edge that catches the light.
4. **Cloth of gold.** Two coats of paint over the burnished gold, the pattern scraped out of the paint with a wooden point, the bared gold pricked all over [1]. Until about 1430 the pattern does not care about the folds. This scraping (sgraffito) began with Simone Martini in the second decade of the 14th century [17]. Before him, and in Byzantium, where he had it from, thread of gold was leaf on a sticky mordant over the finished paint [17]; lines of mordant gilding for embroidery are named for Italian altarpieces up to 1500 as well [18]. In Florence after 1450 we also saw one large pomegranate painted without gold, as an olive ochre with a net of paler threads .8 to 1 mm apart: we do not paint that, for it cannot be told from a yellow silk. **What the code does:** in Italy from 1315 to 1450 the gold thread of a stuff is bared leaf, pricked, on a gold ground and on a painted one alike (there leaf is laid under the cloth only); before and after, and in Byzantium, it is gold laid over the paint, which takes the light of the fold. For the lay people on panels of Rus nothing was found about gold on cloth, so it is not known, and there it stays an ochre.
5. **Flesh in Italy.** Two coats of green earth; pink on cheek and lip; three pots of flesh, then a nearly white one; dark accents last. "The green must always show a little" [1]. Yolk dries as it leaves the brush, so nothing can be blended: every soft passage is a net of strokes .28 to .40 mm wide, 2 to 5 mm long, 10 to 15 to the cm, close to upright whatever the form does. Neighbouring threads differ in hue at the same lightness. Measured on well kept heads: forehead, neck and breast a -3 to 5, cheek a 7 to 18.
6. **Flesh of Rus and Byzantium.** A dark olive brown first (sankir), then ochre in steps, each smaller than the last, then few threads of white; lines in red brown [7].
7. **Hair.** Green brown bed, ochre wash, dark lines, light lines .15 to .25 mm wide in sheaves of ten or so; the beard last.
8. **Egypt.** Opaque strokes side by side, left as they were set, plum-coloured drawing, no gold. **Ethiopia.** Glue, not egg; flat vermilion, orpiment, indigo, white; an even black line on top; cloth filled with combed arcs and lattices, which we leave out, because a plain shirt would become a figured one; gold practically never [6].
9. **Pose.** On gold before 1430 a lay sitter is seen in strict profile; ladies of Italy stay in profile until about 1480, men turn earlier. In Rus three-quarter with the eyes aside; in Byzantium officials and founders of houses face us, or nearly (Lincoln College Typikon; Alexios Apokaukos, BnF grec 2144). Their beards are short and full, over cheeks and jaw.

## Pots

What each school had stands in `POTS` of `engine/media-tempera_gold.js`. Before the painter begins, the sitter is laid out in these pots (`SI.potted`, `engine/media-canon-pots.js`): each cloth in the few colours it is made of, all of one sitter dealt out together, skin and hair mixed as deep as they are. The finished panel is held to the chest once more before cracks and varnish go over it.

| Pigment | Italy 1250-1520 | Rus 1100-1720 | Byzantium 900-1700 | Egypt 200-1000 | Ethiopia 1400-1900 | Source |
|---|---|---|---|---|---|---|
| white | lead white | lead white | lead white | gypsum, lead white seldom | gypsum, lead white | 10, 11, 12, 13, 15 |
| vermilion (cinnabar) | yes | yes, in broad areas | yes | not known: red lead and ochre instead | yes, the main red | 10-13, 15 |
| red lead | yes | yes | yes | yes | not found | 11, 13, 14 |
| red and yellow ochre, umber, haematite | yes | yes, in broad areas | yes | yes | brown and red earth | all |
| red lake (lac, madder, kermes) | yes, in several layers over white, now paler than it was | yes, seldom | yes | madder, as a pink | none found | 10-14 |
| orpiment | seldom | yes | seldom | yes | yes, the main yellow | 11, 14, 15 |
| lead-tin yellow | from about 1300 | from the 14th century, seldom | seldom | no | no | 10, 11 |
| lapis lazuli | yes, with white, and as a glaze over pink | not known. It was measured in wall painting of Novgorod [19]; the blue of the great Moscow icons is presumed to be lapis lazuli, not measured in anything we read. We leave it out | in the books and on dear panels | no | no | 10, 12 |
| azurite | yes, greenish, also with lead-tin yellow for green | seldom: blue is mostly missing, "very expensive" | yes | not known | no | 10, 11, 12 |
| indigo | yes | yes | yes | yes | yes | 1, 14, 15 |
| Egyptian blue | no | no | no | yes | no | 14 |
| green earth | under flesh | yes | yes | yes | no | 1, 11, 12, 14 |
| copper green, malachite | yes | yes | yes | yes | no | 10, 11, 12, 13 |
| green of orpiment with indigo | no | no | no | yes | yes, the only green | 15, 16 |
| Prussian blue | no | no | no | no | only late in the 18th century | 15 |
| gold leaf | yes | yes | yes | no | no | |
| gold on cloth | 1315-1450 scraped bare, else on a mordant | not known: none | on a mordant | no | no | 1, 17, 18 |

**Ground and year.** A panel of 1250 to 1520 mostly has a gold ground, and a sitter of another time gets one as well: for him the year is drawn by his seed, three times in four between 1300 and 1432, else between 1465 and 1510, and pots, ground, gold of the cloth and the manner of the master all go by that one year. Everybody before 1435 sits on gold and one in four after that, so about four in five of them do: portraits stood before gold until about 1430 and seldom after, but gold grounds did not end there (Carlo Crivelli's Saint Dominic of 1472 has one, tempera on wood [20]). The shares are ours, not counted anywhere. A colour or a background that is asked for goes before all of this.

**What it does to a sitter.** In Italy hardly anything: the limit is a dye of the 19th century, not a pot of 1400. In Rus a royal blue is azurite or indigo with soot, duller than it was. Along the Nile a purple is madder with indigo; in Ethiopia it is brown. A green cloth in Ethiopia is the olive of orpiment and indigo.

**How fine.** A sheet of 820 px is 260 mm: one pixel is .32 mm. Italy's pointed brush made hatches of .28 to .40 mm, finer than we can show, so nothing is taken from it but the noise of a print (smallest mark in a pattern .5 mm); Byzantium .7, Rus .9 mm; Egypt's broad brush 1.8 mm; Ethiopia 1.6 mm. In Italy a figured silk stays figured; along the Nile and in Rus a small print becomes fewer, larger dots or a plain colour. Tones are hatched, never blended wet; on the cloth of Rus and Byzantium three flat tones stand side by side with a clean edge, and the sharp lights lie on them; Ethiopia has none at all but red-brown lines. The widths are ours, judged by eye on the photographs.

**Not known.** No systematic study of the panels of Novgorod was found, and none of the blue of the great Moscow icons: the list for Rus rests on one icon of the middle of the 15th century, five later ones and walls of the 12th. Whether Coptic painters after 700 still had Egyptian blue is open; we let them have it to 900.

## State of keeping

A well-kept piece. The gold is whole; clay shows on one or two hundredths of it, where leaves overlap, at the edge and on what stands up; before it goes altogether the leaf is thin and warm. Grey-brown stains of breath and wax, ten or twenty specks. The pink still lies over the green (green faces are damage [8]). Vermilion and lake are clear, azurite is blue and not black. Half of the panels have a net of hairline cracks, the others next to none. Nothing is lost on face, hand or neck.

## What our code does

| Step | Where |
|---|---|
| **Clean up.** A painter sees areas, not samples. The sheet is taken apart into connected pieces; scraps of hair, skin, cloth and ground too small to be meant go to what lies round them, a gap in the hair no wider than a few strokes closes, the rim of a hat that comes down between the locks like teeth becomes one line, the shift that shows at the waist goes to the gown, the outline of a wide garment and of the shoulder is drawn through; the inside of the back of a gown that looks over the edge of the shift behind the neck goes to the ground; a cap or turban that shares its name with the gown becomes a thing of its own; a string of pearls has pearls to its end | `T.tidy`, `T.loose` (the count, for the test), `evened`, `lidded` |
| **The drawing of a head** comes before the paint. The outline of face and neck is one clean curve; where hair meets skin, a veil meets the cheek or a collar the hair, each place goes to what lies round it most (a square of 1 to 3 mm, slid only along the edges); an ear is seen whole or lies wholly under the hair. What was given to another thing brings neither its colour nor a direction of its own | `T.rounded`, `T.combed`, `T.hemmed`, `T.eared`, `T.open` |
| **Relief**: eyes, nose, mouth and ear are first told as steps in the scale of pots (the hollow round the eye, the roll of the lid, the shaded side and the wing of the nose, the groove over the lip, the two planes of the lips) and carried by the same nets of strokes as the cheek. Only then come a few touches of the point: lashes, nostril, the parting of the lips. A line is always darker than the darkest pot of the flesh it goes round | `T.relief`, `T.contour`, `T.ear`, `T.under_line` |
| **Leaf** as a mirror: slopes of the burnish in streaks up and down (.28 mm), a weaker set across, two or three bent scratches on the whole board, one side of the board nearer the light, each square of leaf a breath different, finer gold redder; the line of sight thrown back into a dark room with a pale panel at one side and two lamps. Below a pixel the spread of slopes counts instead of a slope | `T.gold`, `GOLD` |
| **Tooling**: five borders (vine, leaf, rose, arches, lozenge) laid out for each panel anew, struck before the figure and stopped by it; the ground pricked at .51 mm, the figures standing up with a lit edge | `T.tooled`, `FIGURE` |
| **Wear**: first thin and warm, then clay, at overlaps, edges, high places. The seed is the person's, not only the batch's: no two boards have the same losses | the end of `GOLD`, `T.open` |
| **Painted grounds** after about 1430 in Italy: azurite, dark green, a sky that pales downwards, dusk, grey; strokes crossing each other and going round the figure, 2 to 2.5 mm wide, thick and thin, with the grain of the pigment in them; in Egypt a broad dry brush | `T.wall`, `GROUND` |
| **Cloth**: every stuff becomes one pigment in four tones, the nearest that the school could mix (see Pots). A fold is a valley with one sharp side; the other runs out in hatching. Folds hang from what holds them and join as Y: the valley dark, the crest beside it in the lighter pot, both hatched. In Rus and Byzantium flat facets with sharp corners in two steps instead, a few white threads on them. What is woven or printed into the cloth is laid over the four tones in its own colours. A garment that is one dark and one light field under one name (a cream veil over a black gown) is parted first | `T.inks`, `T.parted`, `T.drapes`, `T.folds`, `T.coat`, `T.foldLines`, `T.planes` |
| **What is wound or plaited** shows its own relief: how far each spot stands out of its surroundings, in the depth of the studio. The turns of a turban are pale on top and dark where the next comes out from under them; between plaits that lie close to the head there is a line of scalp | `T.proud`, `T.wound`, `T.furrows` |
| **Gold thread** in the sitter's own stuff, and only that: which thread is metal is asked of the material (`SI.potted`, `gilt`), never guessed from a yellow | `T.gilt` |
| Italy 1315-1450: the paint is scraped off the leaf again and the bared gold is pricked | `T.woven` before the ground, `T.leafed` after the cloth |
| Else: leaf on a mordant over the paint, lighter and darker with the fold | `T.gilded` |
| **Linen at the neck**: one smooth band 3 to 4 mm wide with its own shade | `T.linen` |
| **Seams, borders, stitches** where the garment has them, drawn with the point; fur in tufts along its nap | `T.sewn`, `T.furs` |
| **Flesh**: a place in the scale of six pots for each point (light from the side he looks to, no thrown shadow; sockets, flank of the nose, under nose, lip and jaw go down; brow, ridge, cheek bone, chin come up; the blush falls to nothing over 45 mm); a thin bed; then five nets of hatching from the card, each at its own angle, .20 to .26 mm wide, 2 to 5 mm long, threads of pink and green between; the blush lies in front of the ear, on the cheek bone. Last the grain of the pigments. The middle pot is always the sitter's own skin; brown skin has shades of umber with cool half tones, no orange and no pink. Egypt: two rounds of opaque touches 2 to 2.5 mm wide, laid once and left. Ethiopia: almost flat, thin red brown lines beside the contour | `T.flesh`, `T.nets`, `SMALL` |
| **Masters**: Siena (green under pale rose), Florence (deep, warm), a pale one, a rosy one; Rus; Byzantium | `HANDS`, `SCHOOL` |
| **Features** in the same fine strokes as the skin: the lid is a plane between two lines, the wing of the nose a change of tone and a short stroke, the nostril a short hole, the lips two tones and a parting. Rus: lines in red brown, thinner than the brow. Ethiopia: an even black line, the nose in one stroke | `T.eye`, `T.brow`, `T.nose`, `T.mouth`, `face`, `bold` |
| **Hands**, finger by finger: the shaded side in rows along the finger, green half tone where finger lies by finger, a light on knuckle and nail, two or three sinews, last a brown contour that swells and thins, a dark line where finger lies by finger and the shade of the hand on the cloth | `T.fingers` |
| **Hair**: a flat bed with a soft edge to the skin, single hairs over it from the card (12 to the cm), the edges of the locks of the study, single hairs that rise from the skin at nothing. Locks are laid first as broad sheaves in three tones, so that the mass has a form before it has hairs. Its colour is what the studio's own hair has in the middle, grey and all. The beard the same over a grey green half tone. In Egypt a short curled mass, no commas | `T.hair`, the end of `egypt` |
| **Marks on the skin** (birthmarks, scars, paint, tattoos): over the finished flesh and features, under jewels, border and years | `T.marks`; the place is marked `HERE` in each painter |
| **Border and board**: gilt moulding, painted moulding with mitres, bare poplar left at the sides, or none; the board is planed, its corners a little round and dark, a line of gesso and a chip or two at the edge; for Rus, Byzantium and Ethiopia a sunk field with a sloping lip and a red rule drawn by hand; narrower on a long low board | `T.border`, `T.board` |
| **Years and camera**: on half of the boards a net of cracks with islands of 4 to 6 mm, on the others none; a warm film of varnish, a raised lip | `T.finish` |

**Heads.** Head, build and features are the sitter's. `engine/heads.js` still holds the ranges of the schools (`tuscany`, `rus`, `bosporus`, `copt`, `gondar`), but a sitter is moved towards them only when a picture asks for it (`medium.canon` 1).

**Dress** comes from the place, the year and the person, as in every technique. A table that dressed people for this one (closed coats with loops in Rus, fillets, doublets without buttons, turbans of one height) is gone.

The pose of each school is chosen where the person is made (`lib/person.cjs`, "pose of the school"): Italian profiles by year, the others turned.

A withheld face (`light: 'shroud'`) is the panel left when flesh stood in its first colour: green earth in Italy, brown in Rus, plum in Egypt, clay in Ethiopia. It is the first coat as a workshop leaves it: hatched in two values, and over it the lines by which every head was laid out (the middle, eyes, nose, mouth) on an egg, the same for everybody (`T.under`).

The strip (`wide`, 2.65 to 1) has no model: no panel of a lay sitter had that shape. It is there because every style of the library has one; the ground simply goes on at both sides, and the margins are narrower.

Nothing is read back before the end. A sheet costs what it did before the heads were drawn this way: 1.7 processor seconds and 1.25 s on the clock on a busy computer (four sitters, three rounds, the middle of three runs each: 1.71 s and 1263 ms before, 1.69 s and 1246 ms now). About 300 ms of it are the painting; the evening of edges stays cheap because only tiles of 16 px where two things meet are walked (`near`, `slide`).

## Measured

| | Real | Ours |
|---|---|---|
| Flat gold, Lab | 52 to 65, 1 to 12, 37 to 43 | 56 to 59, 2 to 4, 38 to 39; streaks on the lit side up to 73 |
| Skin at our scale (3.94 px per mm): shimmer of L in the band of .25 to .5 mm | .7 to 1.1 | .73 to 1.0 at .25 mm, .83 to 1.1 at .5 mm (it was .59 to .66) |
| Painted ground, the same (two panels, at their own scale) | .6 to 1.0 | .56 to .85, Ethiopia .83 to 1.16 (it was .12 to .22) |
| The same of hue | .35 to .9 | .84 to .95 |
| Strokes to the cm, their width | 6.5 to 7.4, .52 to .59 mm | 6.2 to 6.7, .57 mm |
| How much they all go one way (0 none, 1 all) | .10 to .32 | .06 to .31, by the kind of head |
| Dots of the pricked ground | .51 mm | .51 mm |
| Middle distance between two heads of one school (thirteen numbers, `SI.heads.like`) | | Tuscany 2.3, Rus 1.7, Byzantium 1.5, Egypt 1.7, Ethiopia 1.3; it was 1.3 everywhere |

The strokes of a real panel were counted on photographs of 7 to 14 px per mm first: 10 to 15 to the cm, .28 to .40 mm wide. That cannot be compared with a sheet of 3.94 px per mm: brought to our scale the same photographs show 7 to the cm and .55 mm, because single threads melt into pairs. The numbers above are both at our scale.

`test/panel.test.cjs` counts loose islands before and after the clean-up (none may be left), compares the leaf of two sitters of one seed, and measures the heads.

## What is still not right

- **Threads** are at the limit of the sheet: one pixel wide. Single strokes cannot be followed as on a real cheek; the grain of the pigments over them does part of their work.
- **Hands** have the pose and the proportions of the study; they are plainer than a master's, with little of the turn of single fingers, and are often cut by the lower border.
- **The profile eye** is still smaller and further back than in the ladies of the Pollaiuolo shop, and their hair (bound up in veils, cords and jewels) is simpler here.
- **Small trims** (the edge of a shift, a clasp) are soft where they are smaller than two or three pixels.
- **Ethiopian heads** are alike more than those of the other schools. So are the real ones, but we have seen too few lay sitters to say how much.
- **Pearls** come in the size of the study's string, 3 mm and more; painted ones are 1.5 to 2 mm.
- **Ethiopian and Coptic lay sitters** rest on thin evidence: one round panel of about AD 200, one text and a piece of painted cloth.
- Crack spacing, sizes of dots and the scale of some works were read by eye.

## Sources

1. Cennino Cennini, *Il libro dell'arte* (about 1400), translated by D. V. Thompson, 1933: https://archive.org/details/illibrodellarte1933cenn
2. Gordon, Bomford, Plesters, Roy, "Nardo di Cione's Altarpiece", National Gallery Technical Bulletin 9, 1985: https://www.nationalgallery.org.uk/upload/pdf/gordon_bomford_plesters_roy1985.pdf
3. MacLennan and others, "Visualizing and measuring gold leaf in fourteenth- and fifteenth-century Italian gold ground paintings", Heritage Science 7:25, 2019: https://doi.org/10.1186/s40494-019-0271-0
4. Wu and others, "Does substrate colour affect the visual appearance of gilded medieval sculptures? Part II", Heritage Science, 2020: https://doi.org/10.1186/s40494-020-00456-2
5. Elias, Magnain, Frigerio, "Contribution of surface state characterization to studies of works of art", Applied Optics 49, 2010: https://www.nmr.mgh.harvard.edu/~cmagnain/pdf/Elias2010.pdf
6. "Ethiopian Icon Painting Practices", Journal of the Walters Art Museum 78: https://journal.thewalters.org/volume/78/note/ethiopian-icon-paintings/
7. O'Hanlon, Italian and Russian tempera compared (a dealer's article after Cennini and Dionysius of Fourna): https://www.naturalpigments.com/artist-materials/tempera-painting-techniques-italian-russian
8. Sperber, Cooper, technical report on a 14th-century Florentine panel, Courtauld, 2011: https://courtauld.ac.uk/wp-content/uploads/2021/04/Madonna-of-Humility-2011-report.pdf

9. *Praying Novgorodians*, about 1467, Novgorod State Museum: the donors in the lower row are the only sure picture of lay dress on a panel of that time.

On the pigments:

10. Di Nepi, Roy, Billinge, "The Coronation of the Virgin", National Gallery Technical Bulletin 28, 2007: https://www.nationalgallery.org.uk/upload/pdf/dinepi_roy_billinge2007.pdf
11. The Ascension, an icon of the middle of the 15th century, Victoria and Albert Museum: https://collections.vam.ac.uk/item/O135172/the-ascension-icon-unknown . Five other icons of that museum, measured in 2003: red lake, vermilion, red lead, iron oxide, orpiment, yellow ochre, lead white, lead-tin yellow. Walls of Novgorod, 12th century, with lapis lazuli and green earth: https://archaeolog.ru/media/2021_MEGAGRANT/On-Blue-and-Green-Pigments-from-the-St--George-Cath_2022_Advances-in-Archaeo.pdf
12. Daniilia and others, two icons of the 16th century, J. Raman Spectroscopy 33, 2002: https://doi.org/10.1002/jrs.907
13. An icon of Theodoros Poulakis, 17th century, by X-ray mapping: https://scienceculture.project.uoi.gr/wp-content/uploads/2024/03/MA-XRF-investigation-of-a-17th-century-icon-by-the-renowned-painter-Theodoros-Poulakis.pdf
14. Portraits of Roman Egypt in tempera, J. Paul Getty Museum: https://www.getty.edu/publications/mummyportraits/part-two/14/ and https://www.getty.edu/publications/mummy-portraits-2/02/
15. On the pigments of Ethiopian paintings, Journal of the American Institute for Conservation 44, 2005: https://cool.culturalheritage.org/jaic/articles/jaic44-01-004_4.html ; see also source 6
16. A. Wion, *An analysis of 17th-century Ethiopian pigments*: https://shs.hal.science/halshs-01247283

On gold on cloth, grounds and blue (read in part, or in the words of a search result, where the page itself could not be opened: 18 and 20):

17. *Painting gold thread*, an exhibition of the Warburg Institute: https://omeka.warburg.sas.ac.uk/exhibits/show/paintinggoldthread-slug/2martini-slug
18. *Making a panel painting*, Royal Collection Trust: https://www.rct.uk/collection/stories/italian-altarpieces-in-the-royal-collection-1300-1500/making-a-panel-painting
19. *Lazurite* in material of wall painting from Novgorod, Institute of Archaeology of the Russian Academy of Sciences, 2024; on the blue of the Trinity: https://blog.oup.com/2014/10/divine-colour-blue-rublev-trinity
20. Carlo Crivelli, *Saint Dominic*, 1472, Metropolitan Museum of Art: https://metmuseum.org/art/collection/search/436054

Works looked at, with holder, licence and address: `docs/references/tempera_gold.json`. Those with holy figures were looked at for gold, cloth and donors only.
