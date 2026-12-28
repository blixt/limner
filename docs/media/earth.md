# Earth and stone: relief, wall_egypt, earth_wall

What the three media of `engine/media-stone.js` and `engine/media-stone-2.js` were learned from. No object is copied: I took the way of making, the order of work, colours, sizes and signs of age. All sitters are invented. Left out on purpose: gods, saints, kings with signs of office, ritual masks, sacred Aboriginal designs, writing (only empty bands and borders).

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

**A carving is a thing.** A picture shows the piece whole, as a museum photographs it: before a grey sheet of paper, in soft light from one side, with its own shadow on the paper. What is left of the piece is part of the tradition: a bust before a rough slab (Palmyra), a head broken at the neck (terracotta, Khmer, Gothic portals), a block sawn from a wall (Egypt, Nineveh, Persepolis), a niche, a stele with a gable, a cast plate with nail holes (Benin), a medallion with a rolled rim. Only `background: none` or `form: fill` gives the wall alone, to the edges.

**Marble and alabaster of Greece, Rome, the Renaissance and later** have a workshop of their own since December 2026: `docs/craft/relief-marble.md` tells how those were made and how `engine/media-stone-marble.js` makes them. **Limestone and sandstone of Palmyra, Egypt, Assyria, Persia, the Maya, India, Angkor and the cathedrals** have theirs too: `docs/craft/relief-limestone.md` and `engine/media-stone-lime.js`. There every yard has its own form (a bust before a slab, a half figure in low relief, a head on a pin), arms and hands included, and what is said below about forms, `figure` and the studio's own sitter does not hold for them. **Terracotta and stucco** of Ife, Gandhara and Hadda, and most other clay in the round, are made there as well: `docs/craft/relief-clay.md` and `engine/media-stone-clay.js`. What follows here is about all other stones, bronze, wood, Nok, haniwa and low reliefs in clay.

**Each tradition its own way.** `engine/media-stone-ways.js` holds one entry for each: which piece, how much of the depth of nature is left, how large the eyes are against nature and how they are cut (ringed, drilled, incised, plain, raised as a disc, pierced, cut through), the rim of the lids, the edge of the brow, how far the skin is evened out into planes, how wide locks and folds lie and how deep, how the ground is dressed, how light the stone is in a photograph, how much is broken. `medium.style` names one; the world files get it from `lib/carving.cjs`, by people, year and stone. Without it stone and year decide.

**What can be asked for** (`engine/media-stone-alone.js`, on the workshop's own bust). `form`: the same bust before a rough slab, in a niche, a moulded slab, a grave stone, a round, a plate or a broken piece of wall; `head` is the head alone, broken at the neck, or with a little of its ground where it was low. None of these changes who sits there: hair, beard, veil and hat stay as they are on the piece of the workshop's own choice (`figure: 'bust'` leaves the arms of Nineveh and Persepolis away, and nothing else). `depth` from .2 to 1, .5 is the habit of the tradition: the large form is pressed or raised, and what lies on it (lids, locks, folds) only half as much, as carvers do. `eyes`: `incised` a ring, `drilled` a ring with a small hole, `ringed` two rings, `disc` a raised round, `pierced` a deep hole, `plain` nothing; in profile the same, narrower, as an eye is seen from the side. `cut`: a low figure let into the stone (`sunk`), a head from the front pressed flat (`low`). A place in `spec.background` (landscape, curtain, arch) is carved behind the bust as the lowest of reliefs. Seen from the other side than the tradition has it (`view`), without the arms that Palmyra, Egypt, the Maya and Benin always show, and on another stone than the plaque of Benin or the standing stone of the steppe, the studio's own sitter is carved as before.

Order of work, as the code follows it: large form; outline set free; locks, tiers of short hair, snails or rows of curls; folds; lids, look, brows, lips, nostrils; the ground dressed (claw, rasp, point, gouge, thumb); polish on the high places; white coat and paint where it is asked for. Then age: broken edges with the scars of a real fracture, chips from the edge inward, small holes, dirt in the hollows, one hair crack at most, never across the face. The skin of the sitter gets no paint, since a carving's colour must not be read as a colour of skin.

Folds, locks and strands are grown and not drawn. The processor only says for every place which way hair or cloth runs, how far apart the ridges lie and how deep they are. The graphics card then pushes noise back and forth, along the direction and across it, until ridges of just that width stand there, which part, meet and end as real ones do (`waves`, `comb` in `media-stone.js`). What the studio's cloth has of its own folds stays under them. Lace, clasps and tassels are rubbed into one form: they are far below what a chisel can say.

Two ways of carving. **From the side, low or sunk** (`view: profile`, `cut: low | sunk`): Egypt, Assyria, Persia, Maya, and everything before about 330 BC unless told otherwise. The figure is a thin sheet, rounded at its edge, hair, cloth and beads as layers on it, shoulders from the front, the eye as from the front inside a raised rim, the brow a raised band. Medals and Renaissance profiles are seen from the side too, but modelled in the round and pressed (`cut: high`, `press` about .4). **From the front, high**: Greek and Roman, Palmyra, Gandhara, India, Khmer, Gothic heads, terracotta, Benin.

**Arms and hands** (`medium.figure`, `engine/media-figures-stone.js`). On low relief of Egypt, Assyria and Persia the body is drawn as flat shapes and these become thin layers with rounded edges: one arm across with a lotus, hands clasped at the belt, a hand raised. At Palmyra, and in Rome on slabs, niches and busts, half round arms and hands are laid on the studio's own body: one in the sling of the mantle, the other lower down, or a hand at the veil. A plaque of Benin shows the whole person, four heads high ('standing'); `attendants: true` (`engine/media-workshops-benin.js`) gives a king the two men who hold up his arms, on a broader plate, and his net of coral with the strings up to the chin. `'bust'` leaves the arms away, and every other tradition does so by itself.

A garment ends in a rolled hem with a cut below it, on skin and on other cloth. Without it a plain shift on a child could not be told from skin.

Heads and hands (`engine/media-mould.js`). Under the chisel lies the sitter's own anatomical head (`figure.js`), bent into the canon of the workshop: eyes, brow, nose and mouth go to its heights, the outline to its outline, the eyes grow, the depth is pressed. The hands come from the scanned hands of `hand.js` in the same way, with a build for each tradition: long and even on the Nile and among the Maya, heavy in Assyria, short and square in Benin.

Light and stuff (`engine/media-stone-light.js`, seven passes on the graphics card): marks of the tools, wear and the skin of the material, light of the room as far as nothing stands before it, the colours of the stone with films, crusts, dirt, green and paint, a broad lamp from the window's side with soft shadows and a shine that follows the roughness of every place, light thrown back by the stone beside it and light that passes through marble, alabaster and jade, and last the camera. Lamp, candle and fire light a pool on paper and piece. A picture stands for a slab about 440 mm wide.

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

**Seated.** The sitter is shown whole: a man on a chair with lion's feet, a woman on a mat, shoulders and breast from the front, head and legs from the side, a lotus held to the nose (`medium.figure: 'bust'` gives head and shoulders; Mesopotamian walls always do). The body is drawn by `nile` in `engine/media-figures-ways.js`, in the linen of the country, and the clothes of the order are not built.

The broad collar is not drawn as it hangs on the studio's figure but as those painters show it: open on the breast, whole rows of beads round the root of the neck, small drops along the rim. Strings of beads are rows of dabs. Linen, bleached or not, is white; no cloth may come out of the pot of the sitter's own skin.

How the studio's figure becomes a drawing from the side (shared by `relief` and `wall_egypt`, in `media-stone.js`): hair is one mass with a drawn front edge; the throat comes down a little before the real neck, or a wig would hide all of it; a fillet is taken off and laid on again as one band; collars and strings of beads are laid as rows of ellipses round the root of the neck, a choker as a band across it; cloth thrown over the shoulders begins at the root of the neck and never stands before chin or mouth; the outline of the shoulders runs in one line. A child with the side lock is turned so that the lock is on our side.

Cloth and skin (`apart`, both walls): the paint of a garment stays at least 26 away from the paint of the skin in Lab, a child's 32. Red that would have to be thinned to pink for that becomes yellow ochre. A child's dress is never in a colour that anybody's skin has, near or far from its own: brown and tan become ochre with white in it, beside fair skin charcoal. In the shade, where the face is withheld, all bare skin is painted in one tone, whoever sits there.

Two painted or sunk reliefs, Cleveland 1959.188 (sandstone, 22 x 22.7 cm) and 1930.735 (limestone, ca. 2311-2281 BCE), were used to check the profile: straight neck, flat eye, long lids.

Pigments (eleven pots): gypsum or huntite white, yellow ochre and a paler yellow, red ochre, a dark red-brown, pink from red and white, Egyptian blue and a greyer blue, green frit, carbon black, grey, all in gum. Order: mud and straw, gypsum coat, flat colours, contour, the pale wash round the figure, border. Pose: shoulders from the front, head from the side, the eye as seen from the front. Skin runs from yellow ochre to deep red-brown and follows the sitter, not the old rule of yellow women and red men. Every colour has taken some of the wall's own. The ground is brushed up and down, round the figure only close by, and runs from yellow mud wash to the grey white of gypsum. Above, a plain dark band; coloured blocks stand upright beside the picture, where there is room (Mesopotamia: above). Ageing: paint worn along the brush strokes, angular losses down to gypsum and to mud with a thin shaded edge, hair cracks, dirt; none in the face.

**What can be chosen** (`engine/media-tomb.js`; Nubia and Mesopotamia are painted by the studio's maker, which knows of `figure` only `bust` and has no pleats to choose on the tall sheet). `figure`: `bust`, `seated`, `kneeling`, `standing`. Kings and queens have scenes of their own (`engine/media-tomb-king.js`, `scene`): `mace` standing with mace and staff (before 2000 BC, pale low relief), `throne` on a throne on a dais with crook and flail, `kiosk` under a roof on slender columns (1400 to 1070 BC), `cup` offering two bowls (after 1070 BC, let into the stone), `queen` in her thin mantle. `seat` `lion` or `block`, `beard` true or false (never with the blue crown unless it is asked for). They wear the crown of their dress (blue, white, red, double, striped cloth, vulture, Kush); name rings stay empty and no sign can be read. On the wide sheet `bust` is two people who look at each other, cut at the belt; a child is alone there. `ground`: the colour of the wall. `pleats`: fine folds before their time (they come up about 1600 BC), or plain linen after it. `border: true` sets a border of coloured blocks above and down both sides, `false` leaves out every painted band. A colour as background is washed over the wall; `landscape` is a thicket of papyrus with water at its foot, straight stems with open heads and buds, as those painters put it behind people on the river; `none` is the wall to the edges. A curtain, a pattern, an arch or a screen was not in their hands: there the studio's maker paints.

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

Only photographs were seen for the open-air sites, not museum objects; the one museum piece is the Met's. The figure stands whole (`medium.figure: 'bust'` for head and shoulders, by the studio's maker; the style 'clay' always), a mass with a small waist and long legs under the sitter's own head, with the large shapes of dress in few pigments; paint is a stain that lets the rock through, and only on a clay wall is it mostly held by a line. It stands small on much rock. The Sahara and the caves of Ice Age Europe have older, paler beasts by other hands beside the sitter (common game, `older: false` leaves them out). A plain `shelter` stands for the rock of very many peoples, some of whom still keep such places; there only a washed out patch of paint is left that shows nothing. No signs; hand stencils only in the caves of Ice Age Europe. Six pots: white clay, yellow ochre, red ochre, cooked haematite, charcoal, grey. Blue and green do not exist here: dark cold cloth becomes charcoal, light cold cloth white clay. The rock lies in slanting beds with a brown skin that has come off in places. Ageing: a film of dust or lime, water stains, paint gone from the deep places of the grain, few cracks, beside the face.

## How each withholds a face

- `relief`: something above the piece throws its shadow over head and slab alike (a head alone becomes a bust here, for a shadow needs shoulders to end on); the head is left as a smooth boss, highest in the middle, before any feature is begun. From the side its front is one quiet curve. `silhouette` is one plain shape without inner lines.
- `wall_egypt`: flat washes of thinned carbon black, one broad with clean upright strokes from the border down, one close round the head, and a solid one over head and neck, one grey for every skin. The front of the face runs in one quiet curve from forehead to chin, since in a picture from the side the outline is the likeness. A pale line is spared on crown, nape and shoulders. `silhouette` is one flat black figure. This wash is my own answer: I know of no Egyptian wall where a face is veiled by one. It uses only what the painters had, carbon black and thin colour laid over a finished figure.
- `earth_wall`: charcoal rubbed over the head and all bare skin with the palm, thinner over the shoulders and on the rock behind, with a fine line of white clay along the outline. Close to the tradition, where a head is often one plain mass.

Since the third round only the style `clay` (painted house walls) has faces; on rock the figures are small, several together and without features (`media-rock.js`, styles `san sahara levant india america first cave shelter`, chosen by `lib/carving.cjs` from culture and year; `cave` is what the world file says for the hunters of the Ice Age). Under 18 everybody wears a closed tunic from the neck to the knees in every style, whatever the plan says, and the cloak of the plan over it; whoever runs has it stretched over both thighs. `outline: true` puts a dark line round every figure, `older: false` leaves out what was painted long before, and a background gives its colour to the rock itself, three parts in five.

**The cave** (from general knowledge of the painted caves of France and Spain; no one wall or beast is copied, and it was not laid beside photographs): pale limestone that swells and hollows instead of breaking in beds; horse, bison, aurochs, stag and mammoth, large, over and beside each other, no ground under their feet; a line of manganese black, pressed and eased and heaviest over the back; red ochre dabbed and blown on from the back downwards, so that the belly stays the colour of the wall; some beasts in black alone or in line alone; hands left bare in a spray of red, a row of dots. People were hardly ever painted there and then without care: the sitter is one small plain figure in red or black among the beasts. `outline: true` gives the beasts in line alone, `false` in mass alone.

## What a culture should say

The defaults know only the year (`earth_wall`: a sandstone shelter, which is met with on every continent). The world files name these (`medium` of a period in `world/cultures`):

- Reliefs: the way of carving comes from `lib/carving.cjs` (culture, last year, way, and another way for some stones); `medium.style` in a world file goes before it. `cut: sunk` is still for a culture to ask for.
- Nubia: `wall_egypt` with `style: nubia`.
- Assyria, the Levant before 1200 BC: `wall_egypt` with `style: mesopotamia`.
- `earth_wall`: `clay` for painted house walls (Fulani, Volta, Pueblo, Kabyle, central India), the others by `rock(c)` in `lib/carving.cjs`.
