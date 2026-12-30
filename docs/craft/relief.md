# Carved relief: the sitter in stone

Since 29 December 2026 a relief has no book of heads. Until then each yard (Palmyra, Nineveh, Rome, Chartres and fourteen more) brought its own head, hair and dress, and a sitter from Kyoto or Ibadan came out as a Roman or a European. Now the sitter of the studio is carved, whoever he is: `SI.media.relief` has no `alone`, and no part of the engine says who may have a head of the school, because nobody has one.

**What the yard decides** (`engine/media-stone-ways.js`, `SI.stoneSitter.plan`): the stone, the piece (a bust on its foot, a medallion, a slab, a niche, a grave stone, a block of a wall), how deep it is cut, whether a head is seen from the side, how the ball of the eye is finished. **What it does not decide**: face, hair, beard, hat, dress, jewels, marks on the skin, what the hands do. `test/relief.test.cjs` holds both.

## The order of work
1. **The builder** gets the same order as for any other picture; only how far he turns and how much of him is wanted is the carver's (`posed`). Who holds something keeps his own pose, and the piece goes down as far as his hands.
2. **Mass** (`media-stone-sitter.js` on the block of `-sculpt.js`). The meshes of the sitter are laid into a field of heights at twice the size of the sheet: skin, eyes, cloth, metal. Under them lies what the studio saw, a little deeper, so that threads, fur and feathers are not lost. A bare trunk is sewn together and smoothed at the armpits, where a lamp from the side shows steps that no brush would.
3. **Hair.** Locks are laid along his own strands: broad ones on long hair, short tufts on a crop. Plaits, twists and locs are cut lobe by lobe along their cords, coils become small snails that lie over each other where coils are seen, one mass with deep holes in it, a beard the same way, brows are a few short cuts. Hair drawn as separate hairs looks like wire in stone; that is why it is gathered.
4. **Cloth.** The folds are those the studio found for him (`SI.folds`), as heights. A woven or printed figure is cut one or two millimetres deep. Of a picture printed on a shirt only the drawing is cut, not the sheet it lies on. Scars stand up, tattoos are lines, a painted field ends in a low step; rouge and colour that was only rubbed on are left out, for a chisel finds no edge there.
5. **The face** gets what a carver adds to any face: the line between the lips, the edge of the brow bone, the furrows of his years (`face` in `-piece.js`). Nothing in it is moved.
6. **The piece** (`-piece.js`, `-slab.js`). A bust ends in a curve and stands on a turned foot. It is one block: what no longer hangs together with it is taken off, and pin holes are closed. For a slab the depth is pressed: every layer (arm, body, head) has a mean of its own that is pressed flat, and what is finer than a finger's breadth keeps nearly all its height. One mean for all of them would cut a ridge and a trench along every arm.
7. **The photograph.** Marble, alabaster, jade and ivory: `-crystal.js`, light that goes into the stone, comes out beside, and shines through what is thin (`light-inside.md`). Jade and ivory are small: 18-27 and 17-25 mm of the piece to a decimetre of the sitter. Limestone, sandstone, basalt, granite, schist, slate, clay, plaster and wood: `-grain.js`. Bronze, brass and gold: `-stuffs.js`, a metal is told by what it mirrors. The sizes and tones are those measured in `relief-marble.md`, `relief-limestone.md` and `relief-clay.md`.

White marble has no colour, so it colours nobody: a relief is the colour of its stone, from the black of a drill hole to a lit edge, and nothing else (`SI.pots.of.relief`). `medium.paint` leaves something of his own colours in the hollows of a dull stone (hair and the largest cloths), and a trace of red in marble. These colours are not free either: each is the nearest of the paints that have been found on the stones of that yard (`FOUND`, `SI.stoneWays.paint`, below).

## What was painted on, by yard

| Yard | Paints that were found | Source |
|---|---|---|
| `palmyra` | lead white, yellow and red ochre, a red lake, lapis lazuli, blacks, gold leaf; no Egyptian blue | [1] |
| `roman` | ochres, haematite, Egyptian blue, whites, black | [2] [3] [4] |
| `greek` | Egyptian blue, white, an organic purple (Parthenon) [5]; the red and yellow earths are ours, no list read | [5] |
| `egypt` | calcite and gypsum, haematite, orpiment, a yellow of lead and antimony, a green copper chloride, Egyptian blue; for the green we have malachite | [6] |
| `assyria` | Egyptian blue, red, black | [7] [8] |
| `persia` | Egyptian blue, malachite, red ochre and haematite, cinnabar, yellow ochre in calcite | [9] [10] |
| `maya` | haematite, limonite, Maya blue | [11] |
| `gothic` | lead white, red lead, vermilion, yellow ochre, azurite, lapis lazuli, gilding | [12] [13] |
| `renaissance` | lead white, azurite, yellow ochre, cinnabar, carbon black (a relief in Milan; its Prussian and cobalt blue are from later hands) | [14] |
| `gandhara` | few traces, gilding; which pigments is not confirmed | [15] |
| `nok`, `ife`, `khmer`, `india`, `haniwa`, `yemen` | **not known** to us; only the earths, white and black | |

**Never there**: a colour of today. A magenta or a sky blue on a Palmyra stone becomes red lake and lapis with white, on an Assyrian one red and Egyptian blue. The tones of the stones, of clay, bronze, jade and wood were in the engine before and are judged from photographs.

**How fine.** What a chisel cannot cut is not there; that is a matter of the carving, not of paint, and stands under the order of work (points 3 and 4). Paint is only a rest in the hollows, without a pattern.

## A withheld face
It is never cut. Between the hair, the hat and the beard stands the boss as the toothed chisel left it, from the front only, and the shade of the light that was asked for falls over head and ground alike.

## Still not right
- Metal thread, fine lace and small printed figures are finer than a chisel's stroke and are mostly lost.
- A landscape on the ground of a slab is only a tree and a few lines of hills, the same for every country.
- Where the spec leaves a piece of the dress loose (the empress's jewelled sleeve bands), stone shows it more plainly than paint does.
- In a very low relief thin things that hang free (a tassel, the end of a veil) lie on the ground like a drawing.
- No whole figure: a piece ends at the breast, the waist or the hands. The king of Benin no longer has the two men who hold up his arms.
- Dark skin and fair skin are the same stone. Who it is has to be told by form alone, as on every real relief.

## Sources of the table
1. Palmyra: https://www.mdpi.com/2571-9408/5/2/63
2. The Treu Head: https://www.arch.ox.ac.uk/node/378556
3. Asido: https://doaj.org/article/ab517a3c94894606bd47ba6ec9293261 ; Rusellae: https://publicatt.unicatt.it/retrieve/0eba54b2-13c2-4248-90d9-81603cd53619/heritage-06-00179-v3.pdf
4. Ingelheim: https://mdpi.com/2571-9408/7/3/80
5. Parthenon, Antiquity 2023: https://www.cambridge.org/core/product/9D7277925E339AC98642081CBAAD8794/core-reader ; https://www.kcl.ac.uk/news/scientific-analysis-reveals-the-true-colours-of-the-parthenon-sculptures
6. Palace of Apries: https://link.springer.com/doi/10.1186/s40494-019-0296-4
7. Assyrian blue: https://news.yale.edu/2014/05/05/digging-color-search-egyptian-blue-ancient-reliefs
8. Khorsabad: https://archeologie.culture.gouv.fr/khorsabad/en/executing-reliefs
9. Persepolis: https://repository.si.edu/server/api/core/bitstreams/689a5c45-596f-49ff-be33-8f422fa625cd/content
10. Persepolis, paints: https://www.mdpi.com/2571-9408/7/1/1
11. Maya: https://www.mdpi.com/2075-163X/11/5/508
12. Gothic portals: https://www.documentation.ird.fr/hor/fdi:010095030
13. Gothic paint measured: https://sam.ensam.eu/bitstream/10985/9416/3/LE2I_OJA_2013_CASTANDET.pdf
14. Relief of G. A. Amadeo, Milan: https://mdpi.com/2076-3417/13/6/3924/html
15. Gandhara: https://mdpi.com/2571-9408/5/1/28
Number 1 was opened and read; of the others only what a search shows of them was read, so for the exact share or place of a paint go to the source itself.
