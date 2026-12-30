# Light inside the material

Marble, alabaster, jade, ivory, wax and glass are not dull and not clear: light goes in, wanders, and comes out somewhere else. This note has the numbers, where they come from, what the engine does with them, and which materials were left alone because nobody would see it. The arithmetic is `engine/glow.js` (`SI.glow`); [M] measured by others, [L] measured on photographs by us, [D] worked out by us from something else, [I] our impression.

## Two things that light does
1. **It comes out beside the place where it went in.** Red goes farthest, blue least. So a shadow has a soft warm border, a hole made by the drill is filled with warm light and is never black, and the smallest forms are softened by a millimetre or so, whatever the size of the piece. That is why a small ivory looks softer than a large bust of the same stone.
2. **It comes out on the far side where the piece is thin**: a curl, the rim of an ear, the brim of a hat, a fold that stands free. The thicker the place, the deeper the colour. This is what one sees in a museum, for the photographer puts lights beside and behind a white piece to draw its edges.

The **skin** of the stone stays sharp all the same. The gleam of a polish and the line of a chisel lie on top of it, so they are not softened; only the light under them is.

## How open each material is

Scatter and loss are for one millimetre, for red, green and blue. T: how much of the light that falls on one side of a slab comes out on the other. Half: the width of the middle one of the three soft spots.

| | scatter | loss | bends light by | half, mm | T 1 mm | T 5 mm | T 10 mm | T 20 mm |
|---|---|---|---|---|---|---|---|---|
| marble | 2.19 2.62 3.00 [M1] | .0021 .0041 .0071 [M1] | 1.5 | 1.4 | .48 .45 .42 | .20 .16 .12 | .10 .06 .03 | .03 .01 .003 |
| alabaster | 1.00 1.12 1.25 [D] | from its colour | 1.52 | 2.0 | .56 .52 .44 | .30 .24 .12 | .16 .10 .02 | .05 .02 0 |
| jade, pale green | .66 .79 .90 [M2] | from its colour | 1.62 | 1.9 | .47 .46 .34 | .23 .20 .07 | .09 .07 .01 | .02 .01 0 |
| ivory | 1.80 1.85 1.90 [M3] | from its colour | 1.54 | 1.4 | .50 .48 .39 | .23 .19 .07 | .11 .07 .01 | .03 .01 0 |
| beeswax | 1.10 1.25 1.50 [D] | from its colour | 1.44 | 1.4 | .57 .51 .21 | .30 .18 0 | .17 .06 0 | .06 .01 0 |

- **Marble** is measured [1]. That one cannot see through 5 mm of it, and yet a 3 cm slab lets some light pass, agrees with samples of 2.8 and 3 cm of Pentelic and Parian marble: both let light through, Pentelic more, most of it yellow and red [2]. (We read the summary and the notice of that work, not its tables.) An old skin that has lain in the ground is full of cracks between its grains; there all lengths are shorter: .6 for Greek, .65 Roman, .8 polished Roman, .85 of 1450-1600, 1 after 1600 [I].
- **Jade**: a table of a rendering program says "based on empirical data" and does not say whose [3]. That is a clean, bright stone. With its full length our sitters dissolved: beard and lids were gone. With .42 of it, and a plaque of 11 to 20 cm, they are as clear as the figures in the photographs [I].
- **Ivory** is the dentine of a tusk. Dentine of teeth turns light round some 26 times on a millimetre, nearly always almost straight ahead [4]; 1.8 is what is left of that. Old carved ivory is less open than fresh dentine: with the full length our pieces looked like soap, with .55 the faces were still smeared; .30 keeps lids, brows and scars [I]. Old **alabaster** has .55 for the same reason: the mourners of the Burgundian tombs have every wrinkle in a face 80 px wide [L].
- **"From its colour"**: a thick block throws back what its colour is, and with the scatter known only one loss gives that colour. So a darker or greener piece glows deeper and shorter by itself, and nobody has to choose a colour for the light that came through.
- **Not found**: measured numbers in visible light for alabaster, nephrite, beeswax and old wall glass. The microcrystalline wax in the best study of such things was too open for their method [5]. For alabaster we took what lets a window of 10 to 20 mm glow amber; for wax what lets a finger's breadth shine at a flame. These two are the weakest numbers here.

Closed, and left as they were: limestone, sandstone, basalt, granite, schist, slate, fired clay, wood, metal. Light goes into these too, but only some tenths of a millimetre: less than a pixel. **Plaster** lets a little in, and at the size of a portrait it is not seen.

## Colour of whole pieces, real and ours
The middle of all pixels of the piece with L from 55 to 70, in photographs of eight, four, four and four real pieces [7], and in ours of three sitters each [L].

| | real a | real b | ours a | ours b |
|---|---|---|---|---|
| marble | -1.8 to 1.6 | 4.7 to 14.6 | -.7 to -.3 | 6.8 to 9.4 |
| alabaster | 2.1 to 4.9 | 11.7 to 16.1 | 1.8 to 2.2 | 15.2 to 15.8 |
| jade | -9.2 to -1.2 | 11.0 to 15.9 | -12.6 to -6.2 | 13.5 to 16.9 |
| ivory | 1.5 to 5.5 | 10.3 to 24.6 | .6 to 1.0 | 12.5 to 17.3 |

## What the engine does with it
**Carvings** (`media-stone-crystal.js`; everything in millimetres of the real piece):
- The thickness is walked in the relief itself: from each place towards the lamp, and level towards two tall soft lights beside and behind the piece, as museums set them. What is left after so many millimetres is `SI.glow`'s T, for each colour. A ray that leaves the stone and meets another part of it is lost. A lamp behind the sitter (`light: {id: 'backlit'}`) counts too.
- The spread along the surface is three soft spots, each on a sheet as coarse as it may be; none of them crosses an edge into the air or over to a form that lies deeper.
- A drill hole or a narrow slit gets its light from its rims, most of it through the stone: little of it, and warm. It is never black.
- It leaves by a side that is **turned from the lamp**. Where the ground lies flat beside a figure there is a whole block behind it that swallows the light: only a tenth of it is left there. Without this an orange cloud lay round every figure, just where a photograph has a neutral shade.
- The **bottom of a drill hole** is dark all the same (L 4-15 in the hairline of a real head, 1978.22). What a coarse sheet knows of a place that lies deeper than its neighbours is taken down by the way through the stone.
- On a **shaded side** red comes out before blue, for it goes farther. Under a thin brim, where the coarse sheets know nothing at the right depth, this once turned round and left a slate blue rim; now the order of the colours is kept there.
- **On the skin** lies a thin shade in every crease as fine as the lens can show (lids, nostrils, the line of the mouth). It is not softened, however open the stone is.
- **Dirt** is a line half a millimetre to a millimetre broad in the crease itself, broken, and stronger on the side turned from the lamp; what stands out is rubbed clean.
- Old **ivory** has the fibres of the tusk, 1 to 3 % in lightness, and hair lines that opened along them when it dried: .1 to .2 mm, dark grey, nearly parallel, through figure and ground alike (1925.1293, 1978.40, 1967.65, 1947.65). The older the piece the more of them.
- **Jade**: half of the pebbles have no russet. The others have one or two fissures or a corner of it: orange brown at its crisp side (a +8 to +10, b 30 to 34; real ones a +4 to +14, b 32 to 39: 1952.568, 1961.16, 1949.198), honey where it runs out, a few brown threads beside it. Three in ten, and most of those in the manner of the Maya, have clouds of clear green, with soft borders: with hard ones they look like camouflage.
- **Alabaster** is milky white and honey, in broad clouds, with a few amber threads (1971.5). A Greek slab is white where cloths and hands came to it and brown in patches, not yellow all over (2005.52). Nearly every late block of marble has a grey streak or a cloud somewhere, never on the face.
- From **behind** (`light: {id: 'backlit'}`): the lamp before the piece is turned down for all of it, breast and foot too, and the two behind it are turned up. A slab, which lies on its wall and has no light behind it, keeps twice as much of the lamp and of the room as a bust.
- The light falls off from the head down: on a bust the foot gets .62 of it.
- Colour [L]. Real marble in the light has L 68-87, a -0.2 to -2.4, b 3-10; in the shade L 41-63, b 7-12. Ours had a +0.6 to +1.9 and shade of L 20-30: pink and black, and that made it look like resin. Now L 63-84, b 4-9, and shade L 30-50, b 7-9.

**Wax paint** (`encaustic`, only where the paint is wax, not in tempera): on a panel the wax is a few tenths of a millimetre to two millimetres thick. Every stroke is a ridge, highest where the paint is lightest, with a gleam towards the lamp and a thin shade behind it, which red light fills first; between the ridges the colours of the flesh have run into each other; where the wax lies thick its colour is a little deeper. What is near black, and the wall behind the board, is left alone. It is seen from near.

**Wall glass** (`mosaic`): a cube of glass is one even colour from edge to edge. As it leans it is lighter or deeper as a whole, in its own hue, but never so far that it would be another glass; one in some shows a small patch of the window with hard edges, in the colour of the glass; gold leaf under glass is crumpled and flashes in parts. White marble cubes are milky. Dull stones are as they were.

**The form under it**, for every stone and for metal: what a mesh leaves of its triangles is taken off skin and plain cloth before the hair is laid on (`SI.slab.flow`), for a gleam shows a kink of a few degrees; a slit of up to 1.5 mm of the sitter between cloth and skin is closed (`SI.slab.join`); close curls lie over each other with deep holes between them, wind up to a small knob and turn their face to us on the sides of the head too.

## Tried, or thought through, and left out
| | why |
|---|---|
| ivory under a miniature | made and taken out again: watercolour is so thin that the ivory shows as the light of the skin, and that the colours already had. Beside the old picture one could hardly tell which was which |
| oil glazes | light turns round within some hundredths of a millimetre of lead white. The depth of a glaze is a matter of its colour, and that the painters of the oils already lay |
| watercolour paper | .1 to .3 mm: under a pixel |
| pearls, glass, amber, coral, gems, horn and shell on the sitter himself | tried in the light of the studio (`scene.js`): the edge of a bead that is turned from the lamp glows in its own deep colour. On collars with pearls, sapphires and jade, painted in oil, the drops had a slightly bluer lower edge and shaded pearls were a little paler; at the size of a portrait nobody would see it, and the lights of those jewels were already good. `SI.glow` has numbers for pearl if a picture ever goes nearer |
| thin cloth against the light, petals and leaves | not tried: they belong to the light of the studio too |

## Sources
1. Jensen, Marschner, Levoy, Hanrahan, A practical model for subsurface light transport (2001), table of measured materials: https://formaurbis.stanford.edu/papers/bssrdf/bssrdf.pdf
2. Pentelic and Parian marble, light through samples of 2.8 and 3 cm (Applied Optics 2015): https://doi.org/10.1364/AO.54.00B251 (summary); https://www.archaeology.wiki/?p=87285 (notice)
3. Table of scatter for jade and marble: https://download.autodesk.com/us/maya/2010help/mr/shaders/node38.html
4. Fried and others 1995, the light in dentine: about 260 turns on a centimetre, .93 of them ahead (read as a search extract)
5. Gkioulekas and others 2013, inverse volume rendering, with soaps, wax and milk: https://www.cs.cornell.edu/projects/translucency/downloads/supplementary-sa13.pdf ; the look of thin edges, 2015: https://vision.seas.harvard.edu/translucentedges/
6. Light in blocks of wax, 750-800 nm: https://arxiv.org/pdf/2504.13349 (search extract)
7. Photographs that were looked at and measured, Cleveland Museum of Art, open access: marble 1915.724, 1951.288, 1965.243, 1975.5, 1978.22, 1979.38, 1979.39, 1980.182; alabaster 1940.129, 1951.541, 1958.67, 1971.5; jade 1941.594, 1949.198, 1952.498, 1952.510, 1952.568, 1961.16; ivory 1925.1293, 1929.437, 1947.65, 1967.65, 1978.40, 1981.71, 1982.144; a Greek grave stone 2005.52; a miniature on ivory 1943.651. San Vitale in Ravenna (Wikimedia Commons). Encaustic: Metropolitan Museum 18.9.2
