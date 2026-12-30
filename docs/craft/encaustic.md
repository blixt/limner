# Wax and size on a board (`SI.media.encaustic`): Roman Egypt, 1st to 3rd century

What was on the table of a painter of mummy portraits, and what his tools could do. In the code: `SI.pots.of.encaustic` and `SI.dyer` in `engine/media-fresco-pots.js`, the painter in `engine/media-antique.js`.

## The pots

| Pigment | Where in the portraits | Source |
|---|---|---|
| Lead white | everywhere in wax; in the flesh, white cloth, pearls | [1] [2] |
| Gypsum | the white of the boards painted with size (`style: 'tempera'`) | [1] |
| Carbon black | hair, brows, pupils, stripes | [1] [2] |
| Yellow and red ochre, haematite, umber, jarosite | flesh, hair, grounds, cloth | [1] [2] |
| Madder lake | rose and red cloth, lips; with indigo or Egyptian blue it is the purple of stripes and mantles, with red lead a warm red | [1] [2] |
| Vermilion | touches: the upper lip, red stones | [2] |
| Red lead | reds and oranges | [1] [2] |
| Orpiment | jewels, some cloth | [2] |
| Green earth, a copper green | cloth, green stones | [1] [2] |
| Egyptian blue | in 47 of 284 portraits, mostly rubbed into other colours; blue as blue is rare | [2] |
| Indigo | purples, dark stripes | [1] [2] |
| Leaf gold | earrings, necklaces, wreaths, nothing else | [1] [2] |

**Hardly ever there**: a blue cloth. "Blue hues are not often found on mummy portraits, except occasionally in tunics, mantles, jewels, and eyes" [2]. A sitter in blue keeps it, as Egyptian blue or indigo with white or black; it comes out greyer than his. **Never there**: ultramarine, cobalt, any yellow brighter than orpiment, any violet that is not madder with a blue. On the boards with size we leave out vermilion and copper green as well, since what was read names them only in wax; whether that was a rule is not known.

Wax melts colours into each other, so the chest has many mixtures: each colour with white and with black, madder with either blue, ochres with green.

## How fine

The boards are 32 to 46 cm high and 14 to 19 cm wide, .05 to 1 cm thick [1], a head on them about 18 cm. Two kinds of tools were used, often on one face: small heated metal instruments, which leave short, raised, shaped marks and were used round the nose and in the shadows, and a stiff brush with "crisp furrows and tapering terminal points" [1]. "Fine details, such as the eyelashes", went on with a small brush [1].

So in ours the brush is 1/110 of the head, about 1.6 mm. What is on a cloth is drawn with it as it lies, down to lines of about a millimetre, each in the paint that comes nearest to its colour; finer figures are touches, short strokes and crosses, threads and tweed one colour (`docs/craft/fresco.md`, "How fine"). The light on a red cloth is laid with a brighter red and little white, and a plum gets little white too, or a red shirt would be a pink one; that is our choice, no source I read says how they did it. A turban is painted along its turns. A string of beads is laid bead by bead, also where it lies on a cloth. Hair is a mass of brown black with some broad strokes in it, not one line for each hair; hatching is broad in wax and finer with size, where it is real. Behind the head is one colour, grey, green grey or ochre: a landscape, a sky or a glow that was asked for becomes the ground that comes nearest to it. The last step before the board ages is `SI.dyer.hold`: nothing may leave the reach of the paints.

**Light.** Wax is not dull: light goes about a millimetre into it. Every stroke stands as a ridge, highest in the lights and in white cloth, with a soft gleam towards the lamp and a thin warm shade behind it; flesh is fused between them, and thick wax is a little deeper in colour (`waxen` in `engine/media-antique.js`, numbers in `light-inside.md`). On the boards with size nothing of this happens.

## Sources
1. M. Svoboda and C. R. Cartwright (eds.), Mummy Portraits of Roman Egypt, Getty 2020, chapter on tools, brushes and boards: https://www.getty.edu/publications/mummyportraits/part-one/5/
2. Mummy Portraits of Roman Egypt, volume 2, Getty: https://www.getty.edu/publications/mummy-portraits-2/_assets/downloads/mummy-portraits-2.pdf
