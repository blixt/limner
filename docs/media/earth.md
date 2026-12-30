# Earth and stone: relief, wall_egypt, earth_wall

What `relief` (`engine/media-stone*.js`), `wall_egypt` and `earth_wall` (`engine/media-walls*.js`) were learned from. No object is copied: I took the way of making, the order of work, colours, sizes and signs of age. All sitters are invented. Left out on purpose: gods, saints, kings with signs of office, ritual masks, sacred Aboriginal designs, writing (only empty bands and borders).

How far the evidence goes. Titles are shortened; dates, materials and sizes are those of the catalogue record. What was "taken" is my own reading of the photograph, so names of tools and pigments that the record does not give are a judgement and not a finding.

Links: Met `https://www.metmuseum.org/art/collection/search/<id>`, Cleveland `https://www.clevelandart.org/art/<accession>`.

## relief

| Object | Museum, number, id | Date | Material, size | Taken from it |
|---|---|---|---|---|
| Funerary relief, bust of a man | Met 98.19.3 (322268) | ca. 200-273, Palmyra | limestone, 50.2 x 38.7 x 24.1 cm | bust before a slab, incised iris, brows as an edge, short locks |
| Funerary relief, veiled woman | Met 02.29.3 (322377) | ca. 148 | limestone, paint, 51.8 x 44.1 x 22.9 cm | veil as a shell round the face, folds as few deep channels, a trace of red only in the depth |
| Funerary relief, standing boy | Met 02.29.6 (322380) | ca. 172 | limestone, 52.4 x 39.7 x 11.1 cm | how flat a whole figure can lie on its slab; rough ground |
| Funerary relief, young man | Met 2012.454 (328241) | ca. 125-150 | limestone, 64.8 x 51.1 x 30.5 cm | snail curls, raking light and its shadow, fine parallel folds |
| Marble funerary relief, family | Met 49.69.5 (254628) | 2nd-3rd c. | marble, 64.1 x 58.4 cm | the roundel: a deep dish with a plain rim, busts cut off by it |
| Relief with bust of a young man | Met 09.217.13 (445967) | 4th c. | 35.6 x 30.8 cm | dressed ground, sill below the bust, soft worn features |
| Head of an attendant | Met 33.16.2 (322896) | ca. 721-705 BCE | gypsum alabaster, 56.7 x 56.8 x 10.3 cm | large form pressed very flat, detail kept crisp; hair waves that end in rows of bored curls |
| Relief of a guard | Met 55.121.3 (324433) | ca. 486-465 BCE | limestone, 54 x 62 x 12 cm | beard and hair as rows of round curls, polished stone, light veins |
| Orthostat, Tell Halaf (ground and tool marks only) | Met 43.135.1 (324007) | 10th-9th c. BCE | basalt, 68 x 107 x 51 cm | open pores, pecked ground, soft edges |
| Terracotta relief bust of a woman | Met 26.199.67 (252637) | 5th c. BCE | terracotta, 15.6 cm | white slip with remains of rose |
| Head | Met 1977.191 (38544) | 5th c. | stucco | sharp brow, soft skin of plaster, hair in loose ropes |
| Pendant (stone and polish only) | Met 2005.444.1 (319586) | 7th-8th c. | jadeite, 6.7 x 4.8 x 1 cm | clouded green, rounded edges, polish |
| Relief with paint (colour only) | Met 1979.206.1047 (313240) | 770 | limestone, paint, 88.9 x 87.6 x 7 cm | red left on the sunk ground, blue in folds |
| Portrait of a man | Met 17.230.133 (250657) | late 1st c. BCE | marble | age as a carver cuts it: brow, cheek and mouth folds |
| Tomb relief | Cleveland 1964.359 | 230 | limestone, 55.3 x 73.7 cm | moulded frame round a deep ground |
| Small head of a man | Cleveland 1951.285 | ca. 667-647 BCE | limestone, 20.4 x 15 cm | lid rim and brow as raised bands |
| Marble relief with gilding (frame and stone only) | Cleveland 1928.863 | after 1484 | marble, 61 x 61 x 13 cm | thin frame, light that enters the stone |
| Tomb relief | Cleveland 1914.670 | 1401-1391 BCE | 40 x 37.5 cm | dark stone read by thin lights on the edges |
| Plaque, Benin (metal only) | Cleveland 1999.1 | 1500s-1600s | copper alloy, 45.7 x 38.1 cm | brown skin of the metal, wear on the edges |
| Portrait medallion | Cleveland 1975.113 | 1830 | bronze, diam. 21.8 cm | window mirrored in a dark patina |
| Roundel (stone only) | Cleveland 1977.10.2 | ca. 1850 | marble, diam. 53.3 cm | white marble without age |
| Railing medallions (stone only) | Cleveland 1982.44 | ca. 150 BCE | plum sandstone | colour of red sandstone |
| Vase (stone only) | Cleveland 1989.326 | 1736-95 | white jade | glow and soft highlights of pale jade |

I looked at the museum's photograph of every object in this table. In December 2026 the technique was made again against about a hundred more, told apart by tradition: `docs/references/relief*.json` lists them, `docs/compared/stone.md` says what they changed.

**A carving is a thing.** A picture shows the piece whole, as a museum photographs it: before a sheet of paper, in soft light from one side, with its own shadow. What piece it is belongs to the tradition: a bust on a turned foot (Rome, the Renaissance, the nineteenth century), a medallion with a rolled rim, a slab with a raised border, an arched niche, a grave stone with a gable, a block sawn from a wall. Only `background: none` or `form: fill` gives the wall alone, to the edges.

**The sitter on it is himself.** Until 29 December 2026 every yard had a head, hair and dress of its own, and people of other lands and times were carved as Romans or Europeans. That is gone: the same sitter the oil painting shows is cut in stone, with his own hair, hat, dress, jewels and hands. How: `docs/craft/relief.md` (`engine/media-stone-sitter.js`). What was measured on real pieces (stones, wear, tools, light): `docs/craft/relief-marble.md`, `relief-limestone.md`, `relief-clay.md`.

**What a tradition still says** (`engine/media-stone-ways.js`): the stone, how deep it is cut, whether a head is seen from the side, how the ball of the eye is finished. `medium.style` names one; the world files get it from `lib/carving.cjs`, by people, year and stone. Without it stone and year decide.

**What can be asked for.** `form`: `bust`, `medallion`, `slab`, `niche`, `stele`, `block`, `fill` (the older words `head`, `plaque` and `fragment` give a bust, a slab and a block). `view`: from the side or from the front. `depth` from .2 to 1, .5 is the habit. `cut`: `low` pressed flat, `sunk` let into the stone, `high`. `eyes`: `plain` a smooth ball, `incised` a ring, `drilled` a ring with a small hole, `pierced` a deep hole. `paint`: on a dull stone something of his own colours in the hollows, on marble a trace of red. None of these changes who sits there. A place in `spec.background` (landscape, curtain, arch) is carved behind him as the lowest of reliefs. Who holds something, or lets his hands rest where the piece reaches them, is shown down to the hands.

## wall_egypt

Most photographs of the walls themselves are of poor use for line; the Met's tempera facsimiles (Rogers Fund, 1915-1930) were made in the tombs at full size and show stroke, plaster and losses. The dates are those of the originals.

| Object | Museum, number, id | Date of the original | Size | Taken from it |
|---|---|---|---|---|
| Women at a banquet | Met 30.4.78 (557623) | ca. 1479-1425 BCE | 47.5 x 66.5 cm | red-brown contour that swells and lifts; white linen as bare line; wall strokes round the figures; yellow skin |
| (group of women) | Met 30.4.92 (557739) | ca. 1396-1386 BCE | 29.5 x 58 cm | pink skin beside dark red, broad collars in rows, ragged losses down to plaster |
| Guests at a banquet | Met 30.4.105 (557771) | ca. 1386-1330 BCE | - | narrow pleats, red and yellow skin in one row |
| Tomb of Nakht | Met 15.5.19d, j-k (548576) | ca. 1410-1370 BCE | - | base bands of red, yellow and black, border of coloured blocks at the side |
| Nebamun receiving wine | Met 30.4.106 (548520) | New Kingdom | - | green and yellow bands below; paint gone in flakes |
| Seated woman with two servants | Met 30.4.8 (548521) | New Kingdom | - | dark red skin, loose black hair, rim of the eye drawn out to the temple |

**Who is shown.** The wall decides how somebody is drawn, not who he is. The sitter comes from the studio with his own face, skin, hair and clothes, and is set down as these draughtsmen set people down (`engine/media-walls-nile.js`): the head from the side, in it the eye as one meets it from the front, the chest coming round to us, every colour flat to its edge, one even line round everything, red-brown on light things, dark or pale on dark ones. The old rule of red men and yellow women is not followed, and nobody gets a wig, white linen, a collar or paint round the eyes that is not his.

How cloth is read: each thing the sitter wears gets a pot for every colour that is woven or printed in it, taken from its own cloth without light and shade, so stripes, flowers and borders stay where they are. The pots are those of the country and the year (`docs/craft/wall_egypt.md`), dealt out for everything he wears at once, eight at most: a violet coat is haematite, for there was no violet before madder; two cloths that differ stay different. What is finer than the brush becomes fewer and larger dabs. A damask or a quilted coat, whose figure is only lighter or darker than its ground, gets a second tone. Fur has a few locks, grass and cut hide hang strip by strip, beads and buttons are dabs in their own colour. Steel is one grey with its gilding on it, not its reflections. Gauze over an arm is painted as gauze: the arm that shines through it here and there would be a stain on a flat colour.

What is on a skin stays on it, on both walls: birthmarks and places without pigment in their own colour, freckles and moles one dab each, a scar as a pale line with a red edge, paint and tattoos as they were laid on.

How far the chest turns: as far as it can. Somebody in a collar, a coat or a robe turns less (it would be wrung up to the mouth), and so does a woman with a cloth that hangs from her head. A fringe that hangs into the eyes ends just over them, on both walls: a flat mass of hair either lets an eye be seen or hides it. Many thin plaits or twists are laid cord beside cord. A helmet whose guard closes round the neck (the kabuto) is painted in the sitter's own pose: from the side its lames would stand before the face. A lip that was cut and carries no plate just now is drawn as the loop of skin it is. The chair behind somebody is left out: no more than two scraps of it would show.

Two painted or sunk reliefs, Cleveland 1959.188 (sandstone, 22 x 22.7 cm) and 1930.735 (limestone, ca. 2311-2281 BCE), were used to check the profile: straight neck, flat eye, long lids.

Pigments, their years and what was mixed: `docs/craft/wall_egypt.md`. Skin is mixed from the ochres until it is the sitter's. The ground is brushed in short curved sweeps and runs from yellow mud wash to the grey white of gypsum. A plain dark band above, coloured bands under the ground line, sometimes a border of blocks, a few worn traces where signs once stood (no sign can be read). Ageing: paint worn along the strokes, losses down to gypsum and mud, hair cracks; over the sitter only a breath of it.

**What can be chosen.** `style` `egypt`, `nubia`, `mesopotamia`: the colours of wall and bands. `border: true` coloured blocks above and at both sides, `false` no painted band at all. `view: 'given'` keeps the head as the pose has it. `ground`: the colour of the wall; a plain background is washed over it too, and `landscape` is papyrus behind the sitter. `frag`, `wear`.

**The old book of figures** (`engine/media-tomb.js`): a whole figure on one square grid, on a chair before a table of food, kneeling, or standing. It is opened only when somebody asks for it (`figure: 'seated' | 'kneeling' | 'standing'`), and only for a grown man or woman of whom it can show every piece: `SI.tomb.fits(spec)` decides, and says no as soon as one thing would be left out or added. Skin, wig and linen have the sitter's colours; the collar is the one of blue-green, red and dark blue rows with a fringe of drops that the studio strings too, and any other collar is a no. Nothing is put into his hands. The scenes of kings and queens are gone from the wall, since each of them put crook, flail, mace or bowls into hands that hold something else; a king is painted as himself, in his own crown. (They are still cut in stone: `engine/media-tomb-king.js`.)

## earth_wall

| Object | Where | Date | Taken from it |
|---|---|---|---|
| Section of a rock painting | Met 1994.95.2 (50682), stone with pigments, 35 x 40 cm | ca. 1000 BCE-300 CE | paint sits on the grain, edges soft, colour thin |
| Eland main panel | [Commons, Google Art Project](https://commons.wikimedia.org/wiki/File:Southern_San_-_Eland_Main_Panel_-_Google_Art_Project.jpg) | southern Africa | maroon bodies, fine white lines, pinkish coarse sandstone |
| Pictograms, Tadrart Acacus | Commons, [Libya 4924](https://commons.wikimedia.org/wiki/File:Libya_4924_Pictograms_Tadrart_Acacus_Luca_Galuzzi_2007.jpg) and [Libya 4870](https://commons.wikimedia.org/wiki/File:Libya_4870_Pictograms_Tadrart_Acacus_Luca_Galuzzi_2007.jpg), Luca Galuzzi 2007 | Libya | red figures as one mass, small red figures with few or no features |
| Figures, Tassili n'Ajjer | [Commons, photograph of a painted wall](https://commons.wikimedia.org/wiki/File:Tassili_-_whites_and_blacks_leaving_in_harmony%3F.jpg) | Algeria | red and dark brown side by side on orange rock, white touches for dress |
| Engraved figures, Tin Taghirt | [Commons, Tin Taghirt](https://commons.wikimedia.org/wiki/File:TinTaghirtHumanBeings.jpg) | Algeria | dark skin of the rock, angular cracks, pale chips |
| Bhimbetka shelters | [Commons, Bhimbetka](https://commons.wikimedia.org/wiki/File:Bhimbetka_rock_paintng1.jpg) | India | white and red linear figures, water stains |
| Study of San paint and binders | [doi 10.1007/s12520-021-01397-y](https://doi.org/10.1007/s12520-021-01397-y), University of Pretoria repository 2263/42485 | - | pigments: haematite and ochres, charcoal and manganese black, white of gypsum or clay; binders of fat, egg or blood are discussed |

Only photographs were seen for the open-air sites, not museum objects; the one museum piece is the Met's.

**Who is shown.** No old rock painting that I know of is a portrait, and small red figures without a face cannot be anybody. So this is a picture of today's sitter in their materials (`engine/media-walls-rock.js`): large, to the breast or the waist, turned as he sat. Masses first, rubbed on with the fingers; then a line of haematite or charcoal with a chewed twig; the eyes a little larger than they are, as everybody paints them who paints for a distance. What there is to paint with, country by country, stands in `docs/craft/earth_wall.md`: whites of clay or gypsum, yellow and red ochre, haematite, charcoal or manganese, and two to five of them in one figure. There is no blue and no green: a blue coat is a grey of charcoal and white clay, as light or dark as it was. Skin is mixed until it is the sitter's. Patterns, borders, jewels, paint and scars are laid as they are worn, as fine as a finger or a chewed twig can.

Of the rocks of that country one is taken from which his skin stands out; a ground that was asked for becomes stone of that lightness, for no rock is blue. The rock keeps its ledges, stains and hollows; a crack stops at the figure, and over the paint the grain is a little calmer. Beside him, faint, may stand what others painted long before: the common game of that country, small people in tunics, in the caves of Ice Age Europe hands in a spray of red. Where the pictures of a rock still belong to a living people (`shelter`) there are only rubbed patches of old red that show nothing. `older: false` leaves all of it out.

**What can be chosen.** `style` `san sahara levant india america first shelter cave clay`: whose rock (a clay wall has no older pictures); `outline: false` shapes without a line; `ground` or a plain background: the colour of the rock; `wear`. `scene: true` is the old scene of small red people in action (`engine/media-rock.js`); nobody can be known in it, so it is never drawn unless it is asked for by that word, and the editor does not offer it.

## How each withholds a face

- `wall_egypt`: a wash of thinned carbon black over head and throat, thinner towards the edge, laid over a finished figure in which no feature was drawn. This wash is my own answer: I know of no Egyptian wall where a face is veiled by one. It uses only what the painters had.
- `earth_wall`: charcoal rubbed over the head with the palm, and no feature under it. Close to the tradition, where a head is often one plain mass.
- `relief`: something above the piece throws its shadow over head and slab alike; the head is left as a boss, as the toothed chisel leaves it, between his own hair, hat and beard, before any feature is begun, and it is shown from the front only. `silhouette` is one plain shape without inner lines.

The old scene (`scene: true`): the figures are small, several together and without features (`media-rock.js`; which rock, says `lib/carving.cjs` from culture and year). Under 18 everybody wears a closed tunic from the neck to the knees in every style, whatever the plan says, and the cloak of the plan over it; whoever runs has it stretched over both thighs. `outline: true` puts a dark line round every figure, `older: false` leaves out what was painted long before, and a background gives its colour to the rock itself, three parts in five.

**The cave** (from general knowledge of the painted caves of France and Spain; no one wall or beast is copied, and it was not laid beside photographs): pale limestone that swells and hollows instead of breaking in beds; horse, bison, aurochs, stag and mammoth, large, over and beside each other, no ground under their feet; a line of manganese black, pressed and eased and heaviest over the back; red ochre dabbed and blown on from the back downwards, so that the belly stays the colour of the wall; some beasts in black alone or in line alone; hands left bare in a spray of red, a row of dots. People were hardly ever painted there and then without care: the sitter is one small plain figure in red or black among the beasts. `outline: true` gives the beasts in line alone, `false` in mass alone.

## What a culture should say

The defaults know only the year (`earth_wall`: a sandstone shelter, which is met with on every continent). The world files name these (`medium` of a period in `world/cultures`):

- Reliefs: the way of carving comes from `lib/carving.cjs` (culture, last year, way, and another way for some stones); `medium.style` in a world file goes before it. `cut: sunk` is still for a culture to ask for.
- Nubia: `wall_egypt` with `style: nubia`.
- Assyria, the Levant before 1200 BC: `wall_egypt` with `style: mesopotamia`.
- `earth_wall`: `clay` for painted house walls (Fulani, Volta, Pueblo, Kabyle, central India), the others by `rock(c)` in `lib/carving.cjs`.
