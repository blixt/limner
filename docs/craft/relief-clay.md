# Terracotta and stucco

Heads of Ife, of Gandhara and Hadda, and of whoever else modelled in clay. How they were made, what was measured on them, what our code does for each step, and what is still not right. The works are listed in `docs/references/relief-clay.json`. [M]: measured on a museum's photograph at a known scale; [E]: our estimate; [S]: a source below.

**In one sentence:** clay and plaster are soft when they get their form, so stuff is laid on, pressed, rolled, scored and wiped; nothing is taken away, and nothing is knocked out of a face.

The code: `engine/media-stone-clay.js` (patterns, hair, scored lines, neck, dress, paint, the stuffs). The head itself, its eyes, the lamp and the camera are those of `media-stone-lime.js` and what it uses (`docs/craft/relief-limestone.md`). Test: `test/clay.test.cjs`.

## How it was made, and how we make it

| Step | Our step |
|---|---|
| **Building.** Clay with ground feldspar and old sherds, coiled up hollow [S1], or pressed in a mould with the hair added by hand [S3]. Stucco: four or more coarse coats of 5 to 10 mm on a core, a finish of 5 to 8 mm, on the face a skin of about 1 mm [S6] | the sitter's own head brought to the measures of the school (`PATTERN`), in mm of a head of 214 mm. Ife: a closed calm egg. Gandhara and Hadda: the face nearly as wide as high (.91 [M]), round cheeks. Everybody else's clay keeps four fifths of the sitter |
| **Lids** are rolls set on. Ife: 3.8 mm wide, hanging over the ball and dying out past the corner; Nok 3 to 4 mm [M] | the eye plate of limestone with a thick upper band that has a wall over the ball (`eye.t` .025), the lids closer together at Ife |
| **Hair at Ife**: a smooth coat one to two millimetres higher than the face, its edge a cut line in a high arch [M] | `capped`: 1.3 to 2.1 mm thick, wiped smooth, or with furrows from brow to nape for plaits, or a field of small strokes of the stick; the stick goes once along the edge |
| **Lines scored down the face** at Ife with a wooden stick: every 4.2 mm (3.6 to 4.6), 1.5 to 1.9 mm wide, .3 to .5 deep [M, depth E]; they bend round the mouth and stop below the lids | `scored`: 3.6 to 4.3 mm apart over the round of the face, .58 mm deep, one pull each. On a little less than half of the grown people, by seed; `medium.scored` 1 or 0 decides it. They are read as scarification or as a veil; nobody under eighteen has them |
| **Beard at Ife**: nearly all heads have none | three rows of dots along the jaw and one over the lip (`dotted`) for a sitter with a beard |
| **Neck of Ife**: soft rings about 11 mm apart [M] | `rings`: four to six, 10 to 11 mm; the neck goes straight down to its foot (`column`) |
| **Hair of Gandhara and Hadda**: crescents 8 mm wide on a head of 140 mm, two or three grooves in each, laid like tiles to both sides of a middle one; a ribbon, a knot [M] | `crescents`; or short locks combed forward; or the wound turban of India, where the sitter wears one |
| **Hair in other clay**: rolls bent in an S, 13 to 20 mm wide, three to five grooves [M] | the locks of `media-stone-locks.js` |
| **Corners of the mouth** of a stucco head are poked holes [M]; one clean edge of the brow runs into the nose | the drill's pits at the corners (`pit`), an edge of 2 mm (`edge`) |
| **Skin.** Grains .2 mm in the median, some to 1.4 mm, dark 35 to 110 and pale 40 to 90 to a square cm; quartz and mica flash at Ife. Eighteenth century clay is far finer: 7 specks to a square cm [M]. Clay is busiest at the finest size and calm above | `STONE` in terms of `SI.grain`: grains with a tone each, pits, points of .5 to 1.9 mm, flakes that mirror (`ife`); clouds between 3 and 28 mm kept under 1.4 L* |
| **Paint** on stucco: single lines of red ochre on lids, lips and nostrils, black in hair and eyes [S6] | `paint`: strokes of the brush change only the zone of the finished form, so they have no height: red along lids and between the lips, black brows; on half of the heads iris and pupil. Hair is black or brown where it lies deep, worn from the crests. A film of loam over lime lies in every hollow |
| **What breaks**: tips of locks, the rim of an ear, the neck; never the middle of a face | one run across the neck. The older workshops, which still make Nok and haniwa, strike nothing out of a modelled face any more |

True sizes: Ife near life size (100 to 120 mm to a dm of life), Hadda small (52 to 78), so the same grain is larger against its eye.

### Colour [M], as photographed
Ife lit #d4a77b, L 72 a 10 b 29, in half shade #9a623a; Etruscan lit #ba865c, L 60; Nok slip #bb7d68; Defernex #dfbb96, L 78; stucco under loam #af9a80 to #d1bc9d, lime where the film is off #cdc2b5; red ochre #ab6d4b to #8e4c31. In shade clay gets redder, not greyer.

## Whose forms
`SI.clay.yard` says who: `ife`, `stucco` (Gandhara, Hadda, and Iran after them), `clay` (all other terracotta in the round). A head broken at the neck unless a bust is asked for; under a veil always a bust. A withheld face is the boss of `docs/craft/relief-limestone.md` over dressed shoulders. Older workshops keep: Nok, haniwa, Benin, low reliefs and profiles in clay, standing figures, and everybody with a cap or a wrapped head cloth that is not modelled here.

## Still not right
- Ife: eyes stand more open than the half lowered real ones; the skin is still smoother than the real one, whose stick tore grit out of the grooves; the upper rings of the neck slide under the jaw. No crown and no head cloth of Ife is modelled.
- Hadda: real faces carry far more ochre film and red than ours; hair stands on the forehead in even teeth, where each real lock is its own; a moustache is two pointed horns. Brows are thin strokes that break up on the ridge.
- Iran and the Seljuk lands get the hair of Hadda; their stucco princes have long plaits, crowns and a round face of their own.
- Rolled S locks (Etruscan, Tarentine) are not made: men have flat locks combed forward.
- Eighteenth century clay has no marks of the toothed tool on a coat, no coat at all, and no wig.
- The little steps on the shoulders of a dressed bust are the edge of its linen; its shawl is India's.
- Nok, haniwa and clay under a cap still have the cloudy skin of the older workshop.
- One head of Ife and one woman of Gandhara were measured; what is said of their schools rests on those.

## Sources
1. P. Breunig, J. Ameje, *The making of "Nok terracotta"*: https://journals.openedition.org/aaa/1398
2. IMEKO MetroArchaeo 2020, no. 106, petrography of Etruscan slabs: https://imeko.org/publications/tc4-Archaeo-2020/IMEKO-TC4-MetroArchaeo2020-106.pdf
3. Getty, terracottas of South Italy and Sicily, *Production Techniques*: https://www.getty.edu/publications/terracottas/production_techniques/
4. V&A, bust of Cardinal Giovanni de' Medici: https://collections.vam.ac.uk/item/O90420/
5. D. Sero and others, micro-CT of a Rijksmuseum terracotta, Science Advances 9 (2023): https://ir.cwi.nl/pub/33361/33361.pdf
6. G. Verri and others, a Gandharan stucco head at the V&A, Techne 48 (2019), used for its stucco only: https://journals.openedition.org/techne/2792
7. A. Lluveras-Tenorio and others, *An Insight into Gandharan Art*, Heritage 5 (2022): https://www.mdpi.com/2571-9408/5/1/28
