# Mosaic (`SI.media.mosaic`)

`engine/media-tesserae-sitter.js` reads the sitter and lays him, `engine/media-tesserae.js` has the bed, the trays, the ground and the light. What was looked at: `docs/media/mediterranean.md`, `docs/compared/antique.md`.

**There is one mosaic, and it shows the sitter.** Until version 0.6 a workshop with a pattern book stood beside the way over the studio: large stones and good ground, but its own heads, hair and Roman dress for everybody. Its stones, rows, borders and ground are kept; the book is gone. Outlines, folds, hair, features, skin, cloth, jewels, glasses, paint, tattoos and scars are read from the studio, so nothing can be on the wall that the sitter does not have, and `medium.style` decides only stone or glass, ground, border and joints.

How he is laid:

1. **The camera goes near.** Some 22 to 35 stones go across a face on real walls. A small head has too few, so the picture is cut closer than a painter would, but never through a hand or a thing that is held.
2. **Lines first**, one row of stones each: lids, brows, nose, mouth, the outline of every thing, the locks of the hair, the folds. Then rows that repeat the last until the field is full. Last the gaps, with pieces cut to measure.
3. **Colour.** Nothing can be mixed: a stone has the colour it has, and between two stones there is no third. There is a stock of kinds with names (below), and every colour of the picture is one of them.
   - **One hue for one thing.** The stock is ordered in families of one hue from light to dark. A cloth is one stone, two darker ones and a lighter one of its family, laid beside each other in fields: a dark row in the valley of a fold, a row of the shade between on both sides of it, a light row on the ridge. So are the garments in San Vitale, and the cloak of the Virgin in the Deesis "is composed of at least 4 tones of translucent glass cubes in pale gray violet", with the lines of the folds in one dark blue [12]. A mosaic of Carthage has "three or four different shades of red, and an equal number of yellows and greens" [13]. A white coat is shaded with grey, a cream one with fawn, never the one with the stones of the other.
   - **Skin** is laid with the stones round the sitter's own colour, in four or five tones that lie as fields with an edge between them, as typical faces are "built from four or five distinct flesh tones with visible boundaries" [10]. The breast, the arms and the hands are wide forms with one tone, darker only where they turn away. Lids, wings of the nose and the lines of age are darker stones of the skin, not the red glass that lies nearest to a dark brown.
   - **Hair** has stones of its own, two that lie close to each other (no pink one: fair hair is yellow and brown; black hair is neutral, not violet).
   - **Which stone for which cloth**: all large pieces are dealt out among the stones together (`chest.deal`), so that two different coats stay different. Small things take the nearest stone.
   - **The ground is quiet**: one stone and a few neighbours of its family. Single stones of a stronger colour lie only in gold.
4. **Hair.** Long hair lies in rows along its locks, tight hair in small rings.
5. **Designs on the skin** are rows of stones half as large, in the ink they have.
6. **A withheld face** is grey or slate stones without a feature, in both styles.
7. **Light.** Each cube is set by hand and leans its own way. A dull stone is darker on the side away from the lamp; a cube of glass is not, for the light has gone into it and comes out there, deeper in its own colour; it has one even colour from edge to edge, no cloud and no smear. One cube in some shows a small hard patch of the window in its own hue, gold leaf is crumpled under its glass, white marble is milky (`light-inside.md`).

7. **Little figures on a cloth** (`engine/sprigs.js`). A cross of a kasuri or a sprig on a blouse is smaller than three stones. It is laid as one stone, a short row or a cross of five, turned as it lies on the cloth, and where they stand closer than two stones, every second one. Beadwork in all colours has no ground of its own: every stone takes the colour that lies under it.

Still off: thin stems between leaves are lost at this size of stone, as they would be on a wall. The underside of a nose in pure profile is a row of dark stones and a little hard. A loop that hangs from a lip becomes one dark lump. In stone a violet coat is wine red, because there is no violet stone.

## The stock

| What | Stone floors (`roman`) | Glass walls (`byzantine`) |
|---|---|---|
| Kinds in the stock | 51 of stone, 3 of glass for small things | 76 of glass and stone, and gold leaf |
| Kinds in one picture | 16 to 23 | 12 to 23, and gold leaf |
| White, cream, grey, black | marble, limestone, slate [1] [2] [3] | marble; grey and black glass [7] [8] |
| Skin | shell-pink, pink and rose limestone, yellow and brown limestone | marble and stone, not glass: "rose marble, shell-pink marble, light yellow flesh-tinted stone, ochre-yellow stone", dark rose for the upper lip, shadows in greenish-brown glass [6] |
| Red | limestone, fired clay; a cube of red glass here and there [3] [4] | opaque red glass, two depths [8] |
| Yellow, orange | limestone; no orange but fired clay | yellow, orange and light to dark amber glass [8] [9] |
| Green | dull green stone | glass from yellow-green to near black [8] |
| Blue | blue-grey limestone and slate; bright blue only as single cubes of glass [2] [3] | pale to cobalt and night blue: cobalt glass, and copper for turquoise [8] [9] |
| Violet | **none** | manganese purple, dull [9] |
| Gold | **none**; ochre stands for it | leaf between two layers of glass [7] |

**Never there**: a mixed colour or a gradient in either; a magenta, a navy or a sky-blue coat in stone. A blue coat in stone becomes slate, a violet one dark red. Glass comes near to most cloths, but a magenta is a plum in it. **Not known**: which stones a Roman workshop would have taken for very dark skin. Ours are brown limestones between yellow and black; no list I read names them. Nor how many depths of one hue a single workshop kept: ours has three to six in a family, and a picture uses the few that it needs. How each kind looks (its hex) is judged from photographs, not measured.

**Light** may not make another glass of a stone: a lit cube stays within about a fifth of its own colour, and only leaf gold is set askew so that it flashes.

## How fine

Floors: the usual cubes are 5 to 15 mm, the fine work with rows like worms 4 mm and less [5]. Walls: the faces of the Deesis have cubes of 2 to 3 mm, "roughly a quarter the size of those used for the drapery and the gold ground" [10]; everywhere the smallest are for flesh, larger ones for clothes, the largest for the ground [11]. Joints are about 1 mm in San Vitale [7].

In ours the cubes for cloth are 1.26 times and those of the ground 1.44 times as large as those of the face. A quarter would be true for the Deesis, but in a picture of a bust the dress, its cut and its jewels would then be gone, and those belong to the person.

## Sources
1. Dunbabin, Mosaics of the Greek and Roman World, extract: https://assets.cambridge.org/97805210/02301/excerpt/9780521002301_excerpt.pdf
2. Antioch: https://www.ias.edu/ideas/coleman-mosaics
3. A house in Halikarnassos: https://heritagesciencejournal.springeropen.com/articles/10.1186/s40494-022-00697-3
4. Castulo: https://link.springer.com/10.1186/s40494-021-00483-7 (extract)
5. Glossary of the Sussex mosaic project: https://www.sussex.ac.uk/byzantine/documents/glossary-of-mosaic-terms.pdf
6. Whittemore, The Mosaics of Haghia Sophia, third report, 1942: https://digi.ub.uni-heidelberg.de/diglit/whittemore1942bd3/0082 (extracts only)
7. San Vitale, what the cubes are of: https://doaj.org/article/679b410ae0ce4c8a8e01fd04f601447e (extract)
8. Roman mosaic glass, 21 colours in 7 groups: https://www.mdpi.com/2075-163X/8/6/255 ; Rotunda in Thessaloniki, 11 groups: https://www.mdpi.com/2571-9408/8/9/393
9. Purple and amber glass in Padua: https://mdpi.com/2075-163X/10/10/881
10. Deesis: https://www.byzantineculture.com/deesis-mosaic/
11. National Gallery of Art, how a Byzantine mosaic was made: https://nga.gov/features/byzantine/mosaic.html

12. Deesis, how it was made: https://www.pallasweb.com/deesis/howmade.html (extract)
13. Encyclopaedia Britannica 1911, Mosaic: https://en.wikisource.org/wiki/Page:EB1911_-_Volume_18.djvu/916 (extract)

Looked at in large photographs: Theodora and Justinian in San Vitale, the processions of Sant'Apollinare Nuovo, the Deesis, a Roman floor from Syria in the Kimbell museum, the floor of Aquileia, Ktisis in the Metropolitan Museum. Monreale and Antioch I found in no photograph that shows the single stones.

Opened and read: 1, 5, 8, 10, 11. The others are known from what a search shows of them.
