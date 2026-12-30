# Earth and stone beside real works

What gave our drawings away next to real ones, what was changed, what still does. Numbers after a set are its works in `docs/references/<set>.json`. **Since 29 December 2026 no yard has heads of its own any more: the sitter himself is carved (`docs/craft/relief.md`). The tables below tell how the stone, its wear and its light were found; files and functions they name for heads, hair, hats and hands of the yards are gone.** L and b are lightness and yellowness in Lab, measured on the photographs.

## Eighth round: limestone and sandstone, as one cut would do it

The same works again, with the marks of a stranger who judged ours beside them: hands, faces, cloth, hair, breaks, in that order.

| Ours before | Theirs | Now |
|---|---|---|
| Hands of Palmyra broken up: fingers through each other, pieces of skin without a hand | every finger whole, slender, laid beside the next | `limeForm.hand`; a test finds five ends to each hand and the groove between them |
| Low reliefs with a cut-out plate for a face | in 5 to 15 mm the cheek swells, the wing rises, lips close in a hollow | `limeFace.side` |
| Cloth as terraces, sheet over sheet | one surface, in which folds run over all edges from veil to hand | body, cloth and folds reckoned together (`-lime-form.js`, `-lime-palmyra.js`) |
| A straight-edged shadow over the forearm | the arm swells without a break | a limb that tapers goes over into its end softly (`ROUND`) |
| Palmyra's faces modern | the yard's one drawing in every face | `cutter` in `PATTERN` |
| Hair like a cap set on | fine strokes up to the hairline; locks that grow from the crown | `khmerHair`, `bob`, `parted` |
| India brick red, bust standing free in its round, a button on the turban | paler stone with flecks; the ring cuts the bust; crossing pleats and a fan | the yard `india` |
| One soft skin over everything | skin rubbed, cloth chiselled, ground clawed | zones in `-grain.js` |
| Breaks as smooth scoops, then like cork | a piece is gone, a rough slope is left | `slab.press` |
| Splinters of white and black | none | floor and shoulder of the camera; a test counts them |

## Seventh round: limestone and sandstone, the drawing

The same works, looked at with one question: what is laid on, and what is cut out of the block?

| Ours before | Theirs | Now |
|---|---|---|
| Arms in low relief as capsules laid over plates, with round ends in the air | one line from the shoulder over elbow and wrist to the back of the hand | outlines that give the depth (`-lime-cut.js`); a test finds every limb whose end lies nowhere |
| Eyes as almond discs on the face | the ball lies deeper than the cheek, the lower lid runs out into it, the upper one into the temple | `-lime-eye.js`, reckoned in a plane that turns with the head |
| Cloth combed, every fold from top to bottom | few folds, each from what holds the cloth, that part like a Y | `cords()` with a source, uneven |
| Hands as filled gloves, one gesture | slender, flat backs, fingers beside each other, the hem in the fist | three attitudes, bent at the wrist |
| Edges like crumpled paper | shallow shells with a sharp upper edge | `shells` in `-slab.js` |
| Low relief of one even grey-brown | grain, pores and tool marks, paint left in the deep places | the ground of `-grain.js`, paint by depth |
| Heads in a hollow bib | a solid neck broken in one plane, on a rod or a block | `end()` with flakes at the rim |
| Veil of France lifted over the shoulder in steps | falls free and lies on the shoulder with one hem | the hem goes round the neck like that of a cape |
| Curls, brooch and thread stuck on | each in its row, on top of what it holds | things of their own, whole or not at all |

## Sixth round: limestone and sandstone of the old yards

Beside `relief` (Met 02.29.3, 01.25.2, 98.19.3, 2012.454), `relief-egypt` (Cleveland 1951.285, 1951.284, 1959.188), `relief-assyria` (Cleveland 1943.246), `relief-persia` (Cleveland 1943.279), `relief-maya` (Cleveland 1962.32), `relief-india` (Cleveland 1977.34), `relief-khmer` (Guimet P 430) and `relief-medieval` (Cloisters, head of a youth), whole and at the same millimetres to the pixel. Eight yards are carved by a workshop of their own (`engine/media-stone-lime.js`; how it is made and all numbers: `docs/craft/relief-limestone.md`). Other stones and schools are drawn as before.

| Ours before | Theirs | Now |
|---|---|---|
| Clouds of grey-blue and yellow as large as a thumb, smooth below 3 mm | calm in the large, restless in the small; a darker place is a browner one | grain, pits and tool marks as heights, then the lamp, then dirt (`media-stone-grain.js`) |
| Cloth combed from top to bottom, black stripes | a plane with a few cords 6 to 9 mm wide and cuts that close to a point | `cords()` from what holds the cloth |
| A living, narrow face with a thin neck, two holes at the mouth | one pattern for every head, eyes as cut plates | `PATTERN` in mm; the sitter keeps about half of his own shape |
| Hands without arms | sleeve, bracelet, wrist, hand | arms from the elbow, hands of `SI.hand` |
| Angkor a dark mask with a cap of straw | rubbed skin that flashes, lines of hair 2 mm apart, one thread round it | the yard `khmer` |
| Four profile yards from one mould | each with its own wig, curls, fringes, collar | patterns of its own for each (`-lime-low.js`, `-lime-courts.js`); since the seventh round limbs, hands, eyes and curls from their outlines (`-lime-cut.js`) |
| Every head bare, or one crown for king and bishop | the king is known by what he wears | `media-stone-lime-hats.js` |

Left: see the end of `docs/craft/relief-limestone.md`.

## Fifth round: marble and alabaster of Greece, Rome, the Renaissance and after

Beside `relief-greek` w02, w03, `relief-roman` w04 to w08, `relief-renaissance` w01, w11, w12 and `relief-modern` w09, w10, whole and at the same millimetres to the pixel. These four schools no longer come from the common workshop but from a sculptor's block of their own (`engine/media-stone-marble.js`; how it is made and all numbers: `docs/craft/relief-marble.md`). Every other stone and school is drawn as before.

| Tell | Real | Now |
|---|---|---|
| The same round break on nose and chin of every head | nose, ear rim or a curl, seldom the chin; many are whole | nothing lost in two of three, else one break with its own planes, never on children, reliefs or late pieces |
| Hair a cap, curls busy worms | large groups of locks with a direction, drilled hollows between | each lock is a form laid along a field of growth, in tiers; ropes, comma locks, snails, melon furrows, knots, each by its time |
| One finish from hair to ground | polished skin, chiselled hair, rasped cloth, clawed ground | five zones, each with its own tool |
| Folds as parallel tubes, shoulders a barrel | folds hang from points, change width, die | cloth hung on the sitter's own shoulders from shoulder, pin and arm; about a third of the crests end on the way |
| The coat of the 19th century empty | lapels, waistcoat, tie, tucks, buttons | dress by its year from 1430 to 1914 (`media-stone-tailor.js`) |
| Light soaked in as one blur, highlights smooth | a sharp core and a long warm tail; glitter of crystals | three spreads for each colour in mm of the real piece, crystals with their own cleavage |
| Every piece before a near wall with a hard shadow | the paper is far away; a head stands on a pin, a bust on a table | pin, socle and table; a near ground only for slabs |
| Two sitters looked like one | | the sitter's own anatomy under the canon of the school |

It costs less than before, for no studio, cloth or hair is built: see the table of costs in the craft notes. Left: see the end of `docs/craft/relief-marble.md`.

## Fourth round, relief: why they looked like plastic

Fifteen of ours were laid beside `relief-greek` 2, 4, 6, `relief-roman` 1, 9, 11, `relief-assyria` 2, 4, `relief-egypt` 1, 3, `relief-persia` 1, 4, `relief-khmer` 1, 4, `relief-benin` 1, 4 and the rest of those sets, at one size. No new works were needed. The light was the smaller part of it.

A flat place was measured on each: how much lightness (L), red (a) and yellow (b) move at 1, 2.5, 6 and 15 pixels of a crop of 200.

| | L | a | b |
|---|---|---|---|
| Real (15 places on stone) | 1.5-5 at every size | .2-.5 | .3-1.1 |
| Ours before | .5-2, dying out towards the large sizes | .2 at one pixel, 0 to .1 above | .1-.5 |
| Ours now | 1.1-2 at every size | .2-.4 | .3-.8 |

| Tell | Real | Now |
|---|---|---|
| One beige through and through | red and yellow drift by themselves; lime, iron, brown crumbs and root marks where water stood; no two pieces lay in the same ground | films, crusts, crumbs, roots and dirt by exposure, their amounts drawn for each piece; never blue |
| Grain made of bumps | grain is mostly colour, hardly any height | speckle in the colour, small relief kept for each stone: pits, bedding, casting skin, pores |
| Everything a little blurred, with a soft halo | crisp edges on worn planes, deep cuts nearly black | wear by exposure: high edges go, hollows stay as sharp as they were cut; light of the room is counted in eight directions; the halo is gone |
| No shine, or one shine | rubbed noses and brows gleam, hollows are dull | GGX with a roughness for every place; bronze with lacquer, green in the hollows and bare metal on what is touched |
| Marble like chalk | light goes in and comes out red | light spreads a little in marble, alabaster and jade, in no other stone |
| Faces made of swellings: a nose like a wedge, no cheekbone, no ear worth the name | bones | the sitter's own anatomical head under the canon of the workshop (`media-mould.js`) |
| Curls like pearls, all one size | locks that begin, turn and end | `curl`: a lock with two or three strands, sizes and turns from the hair about it; strands drawn along the lock with a small chisel |
| Mittens | fingers with joints | the scanned hands, in the build of each tradition |
| Damage stuck on | a break takes the edge with it | flakes as bowls, corroded areas, breaks that run into the worked edge |

Found on the way: jade had come out black (a missing number), slabs grew needles at their corners, wide plates had steps along slanting edges, a black line ran round heads in the round, and a basalt came out as pale as limestone. All mended.

Left:

- Lightness still moves less than on real stone; with more of it ours looked dirty and not old.
- The coat of the 19th century is plain, the sleeves of the Renaissance are a guess.
- Shoulders seen from the side are still a barrel under the cloth.
- Greek and Roman curls are now many and busy; theirs come in a few large groups first.
- Haniwa and the standing stones of the steppe keep the simple forms of round three.

It costs 1.38 processor seconds a sitter (three pictures), 1.41 before: the seven passes over the stone take hardly any, the anatomical head and the hands were paid for by working out broad means at half and quarter size.

## Third round: nobody is copied from the studio any more

Strict eyes knew every one of ours. The reason was always the same: a modern person had been built, lit and then turned to stone or paint. No old workshop worked so. Each had learnt one head and one way to set a figure. Now each draws from its own pattern, straight from the spec (`SI.media[id].alone`), and the sitter moves it a little: thirteen numbers for nose, lids, lips, jaw and so on, plus age, hair, beard, dress. That also costs a third of what it did.

| Tell | Real | Now |
|---|---|---|
| Face like a mask, brows pasted on | two ridges run from the brows into the nose; the eye is a ball between two bands | heads built of such forms, one canon for each workshop (`media-carve.js`, `media-workshops*.js`) |
| Jaw as wide as the cheekbones, or a wedge | an egg: widest at the temples, round over the jaw, small chin | outline measured on `relief-roman` 1 and 11 |
| Soft dark halo, no light | one lamp from the side; lightest hundredth at L 87-90, deepest cuts at 10-20 | one raking lamp with a cast shadow on one side |
| Folds that begin nowhere | bundles that hang from shoulder, brooch and bent arm | cloth hung between lines that start there |
| Mittens | thumb, wrist, a thing held | hands with a thumb on a wrist, holding hem, scroll, spindle, lotus, cup, fan |
| Hair as straw or a helmet | few masses first, strands cut into them | waves from a parting, cropped skull, curls in rows, a beard as one mass whose strands run off the chin (`relief-medieval` 1, 7) |
| A shape in the middle of a sheet | a broken piece of stone with its own shape | slab, broken head, bust, stele, cast plate, medal, standing stone; one to three large losses, then fine wear, also over the face |

Rules that grew out of it: no long parted hair together with a beard in Gothic stone, no knot on the crown in Gandhara, Mathura and Angkor, no coral crown in Benin. Those belong to figures that are not drawn. Beside a Maya sitter the blocks of text are left blank and rubbed.

## relief, rounds one and two

Seen in every tradition, most telling first:

| Tell | Real | What was done |
|---|---|---|
| Not a thing | a piece of stone, photographed on grey paper, with its own shadow; ours was a square of texture inside a picture frame | slab, bust, head, block, fragment, niche, stele, plaque, medallion before paper; the frame of `relief` is gone |
| All one people's work | depth, eyes, folds and stone differ from people to people | `engine/media-stone-ways.js`, one entry for each tradition; `lib/carving.cjs` says which for whom |
| One pale yellow | ground of ours L 88-91. Real, at the face: Palmyra 50-61, Rome 44-72, Assyria 43-64, Persia 44-58, Egypt 40-58, Benin 29-48, medieval 51-72, terracotta 46-61, bronze medals 19-43 | a tone for each way, stones less yellow |
| Hard raking lamp | soft light, deep only in real hollows; dark, graded, grey or light paper | light broader, real cast shadow, dirt in hollows, polish on high places |
| Small eyes of nature | eye width .21-.26 of the head's height in Palmyra and Benin, .11 in nature | everything round the eye moves outward; ringed, drilled, incised, plain, disc, pierced, cut through |
| Folds like bubbles, hair like yarn | long ridges that part, join and end; one distance, one depth | folds, locks, strands and curls are grown along their direction (waves, comb); folds from the two shoulders hang in garlands and never close into rings |
| Scribbles at clasps, lace and lashes | a chisel leaves out what is too small | small things are rubbed into one form; no hems on scraps; lashes taken off whole |
| Clean edges | breaks with facets, chips that start at the edge | scars of a fracture, chips from the edge inward, holes few |

By tradition:

- **Palmyra** (`relief` 1-10). Head a third of the picture, straight at you, before a rough slab that ends at the shoulder; wide ringed eyes; close parallel folds. Arms and hands came in the second round (`pages.md`). Left: the real ones hold spindles and keys and wear jewels in rows. No inscription, on purpose.
- **Rome** (`relief-roman` 1-12). Niches, busts, broken heads; hair in short tiers, drill holes in curls, pupils only from about 130 on. Third round: cropped skull, bags, furrows and jowls for the old; two waves from a parting for women. Left: the two halves of a face are too alike, the ears are small, curls are all one size.
- **Greece** (`relief-greek` 1-8). Low three-quarter depth, plain eyes, broken steles. Left: hair is more alike from lock to lock than theirs.
- **Egypt** (`relief-egypt` 1-6). Flat sheet, layers for wig and collar, broken edges; a wig in rows of small blocks (3), where ours had come out smooth. Left: their blocks overlap like bricks and are cut deeper.
- **Assyria, Persia** (`relief-assyria` 1-4, `relief-persia` 1-4). Curls in rows from the nape down, waves above; more swelling of cheek and shoulder than before. Left: still a little flatter than Persepolis; fringes and hands came in the second round (`pages.md`), patterns are still missing.
- **Maya** (`relief-maya` 1-2). Third round: raised border, slanting eye, hair tied high with feathers, plates and beads over netted cloth, a fan. Left: real stelae are crowded to the edge and nobody's arm is as smooth as ours; no signs, on purpose.
- **Gandhara** (`relief-gandhara` 1-7). Grey schist, wavy hair, folds in rounded ridges. Studied for stone and cut only; no holy figures.
- **India, Khmer** (`relief-india` 1-6, `relief-khmer` 1-4). Rubbed sandstone; brow, lids and mouth as fine ridges, eyes calm. Left: dress is told by a hem and little else.
- **Benin** (`relief-benin` 1-7). Plate with nail holes, punched ground with four-petalled leaves, eyes as discs, brown metal L 29-48. Whole figures came in the second round (`pages.md`). Left: real ones are covered with worked detail; coral collars up to the mouth are regalia and stay away.
- **Terracotta: Nok, Ife, haniwa, Greece, China** (`relief-terracotta` 1-7, `relief-africa` 1, `relief-china` 1). Heads broken at the neck; eyes pierced or cut through; clay in warm browns. Left: Nok and haniwa faces are still more like a person than like the clay masters' own forms. Since 28 December 2026 Ife, Hadda and other clay in the round are made anew: `docs/craft/relief-clay.md`.
- **South Arabia**. Flat, long neck, eyes as discs. No own set of references was found that may be used: known to us from memory of the type only.
- **Gothic** (`relief-medieval` 1-7). Heads and broken busts, dark or light paper. Third round: the beard is one mass with strands, the veil one laid cloth. Left: curls stand like pearls in rows, where theirs are few, deep and all different; brows and mouths do not worry as theirs do.
- **Renaissance, medals, 19th century** (`relief-renaissance` 1-4, `relief-modern` 1-7). Round with a rolled rim, dark bronze L 19-43 with a shine; head truly from the side, with the eye from the side too, where ours had an eye from the front as on the Nile; shoulders turn with the head. Left: dress is bland; no lettering round the rim, on purpose.
- **Steppe stones**. Third round: the stone itself is the person, brow and nose in one T, thin arms that meet over the belt with a cup. Drawn from descriptions; no work with a usable licence was kept, so it is still a guess in the right direction.

Left everywhere in relief after round three: heads turn only a little, since a sheet of heights has no side to show. (Mirrored halves, the same few hands and stone without tool marks were mended in round four.)

## wall_egypt

References: `wall_egypt` 1-8 (seven facsimiles made in the tombs, one piece of wall).

- Round one and two: grounds from yellow mud wash to grey white, paint worn along the strokes, losses with corners and a rim of gypsum, a plain dark band above.
- Third round (`media-tomb.js`): the figure is put together from its clearest sides on one square grid, as those painters did. Seated on a chair with lion's feet before a table, on a mat, or standing; a neighbour or a servant; columns with rows of strokes that only look like writing; a base band; losses run through picture and wall alike and spare the face; brush-dry wall in short sweeps.
- Withheld: the painted figure goes into one flat dark, never the wall.
- Left: contours swell too evenly; colours lie flat where theirs are laid twice; the offering table is poor in things; the row of strokes repeats itself.
- Fourth round (`media-walls-nile.js`): the book of figures made everybody an Egyptian in linen and a wig, with red or yellow skin. Now the sitter himself stands on the wall, compared with the oil portraits of the same thirty-six people: own profile, skin, hair, clothes with their figures and jewels, in the flat colour and the even line of the tombs. Better for it too: the eye sits right in the head, and no two faces are the same.
- Left in the fourth round: from the side a fringe or a veil hides much of a face, more than from the front; a wide collar still rises a little at the throat; no whole figure for anybody but the few the old book fits.

## earth_wall

References: `earth_wall` 1-3 (Tadrart Acacus twice, a giraffe of the Round Head period), and the works in `docs/media/earth.md`.

- Critics gave the big heads on rock 1 of 10. Nobody ever painted a portrait there.
- Third round (`media-rock.js`): small flat figures in action on a real rock face, several together. Each region has its own: southern Africa (thin runners, eland, white and dark red), Sahara (cattle, giraffes), eastern Spain (tiny archers), central India (white stick figures with boxes for bodies), the Americas (long bodies without legs, hands), elsewhere a sandstone shelter. No beasts and no spirits where a living people still owns the pictures. The sitter is among them by dress, hair, size and place, and has no face. So marks of the skin cannot be shown either, and the test leaves this technique out.
- Left: paint is one tone where theirs has flaked in layers; the same three or four poses return; the rock is one kind of sandstone in different colours.
- Fourth round (`media-walls-rock.js`): a tiny red figure without a face is nobody, so the sitter is large again, but not as the big heads of round one, which were a studio picture stained red: masses in earth colours, each thing in the pot nearest to its own, a rubbed edge, a broad line, eyes drawn for a distance. The old scene is left for whoever asks for it by name.
- Left in the fourth round: it is a portrait in their materials and not in their manner, for they made none; blue and green clothes are told by lightness and a tinge, not by colour.
