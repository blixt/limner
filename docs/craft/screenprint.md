# Screenprint

What a poster or an artist's print through a screen had between 1935 and today: how many inks, which, and how fine; and what `engine/media-lino.js` makes of it. The prints we looked at are named in `docs/compared/print.md`.

**In one sentence.** Each screen lays one flat ink over the whole sheet in one pull, so whoever designs a portrait counts: this many inks and no more.

## How many screens

| Kind | Screens | Source |
|---|---|---|
| Portrait after a photograph, Warhol's *Marilyn* of 1967 | five: "one that carried the photographic image and four for different areas of color" | https://www.moma.org/collection/works/61240 |
| The small *Marilyn* of the same year | one fewer | https://www.metmuseum.org/art/collection/search/398905 |
| Posters of the WPA, 1936 to 1943 | a stencil for each colour; how many as a rule we did not find | https://www.nps.gov/articles/000/50-nifty-finds-39-an-nps-art-factory.htm |
| Posters of May 1968, Paris | not told; 100 to 200 sheets an hour from one screen, so few | https://www.docspopuli.org/pdfs/Meshed_histories.pdf |
| Artists' serigraphs, from 1940 | a screen for each colour, as many as the artist has patience for; no number found | https://elizabethharvey-lee.com/techniques/planographic/screenprint.htm |

So `photo` has five, which is attested, and the drawn designs six, which is our own limit, the paper not counted. **One screen more** is cut, seven for a design and six after a photograph, only where somebody would lose a thing he wears: where a coat or a head of hair would be printed in the colour of something else, or two of his stuffs would become one. That is our allowance too; a serigraph had as many as the artist had patience for, a cheap poster would have let the coat go. `medium.screens` asks for fewer or more and is then kept to (three do, four where a view stands behind him: then there is no thin ink and no shade). `canvas.inks` names those that were used (`thin` is the transparent one); `test/screens.test.cjs` counts them. Until December 2026 every cloth, the skin, its shade, its light, the hair, the comb in it, the lips and the whites of the eyes had an ink each: up to fifteen.

Who gets which:

1. **The key**, the darkest of the set: every line, black hair, black cloth. In `photo` it is the film. In a black skirt the lines of the folds are left open, as those of the comb are in black hair, and the ink nearest to a lighter black shows in them. Whoever wears black or has black hair gets a key that is nearly black: a wine-red one made his skirt red.
2. **The skin.** Mixed for the sitter. Shade, or the black of the film, darkens it, so it is mixed lighter by as much as that takes away: the whole face is as dark as he is. But at most four steps of lightness: in the light he is no fair man either, so where that would not do the film is exposed for less black. No cloth and no curtain shares this ink or pulls at its hue.
3. **The thin ink**, a transparent warm grey: the shade on skin and cloth, the comb in fair hair, bare lips, the white of the eye in a dark face. It doubles the number of colours: each ink stands there plain and once darker. It is stirred for the job: where somebody wears one large pale thing of about its depth, a hide or raw linen, it leans to the colour of that.
4. **The loud ink** of the ground, the band and the echo of the figure; a view behind him may have two, but has one where his clothes and hair ask for more than one.
5. **What is left**, one to three inks, is for clothes and hair together. `few` begins with an ink for each and puts away the one that is missed least, until the count is right; who loses his takes the next best, plain or under the thin ink, or bare paper, or the key. Two stuffs that differ stay two where that can be had, and the darker one stays the darker, by a good part of what it was. What is grey-brown is not printed in a blue-grey, near as the numbers are: what goes over from warm to cold counts more. (Kyoto's kimono came out grey so.) That is for the dull colours: a strong red may go to the plum of a coat, which is nearer to it than the black. A button or a pin cuts no stencil for itself and weighs little in all this. No large stuff is dealt a colour that would drown in the ground or look like skin, on a child least of all.

A sprig on a blouse is small change among his colours and all there is of its print: its flowers and leaves are a stencil in the nearest ink that is there already.

White linen, the eye and white paint are paper. In black hair the lines of the comb are left open, and what shows through is an ink that is there already. A breath of rouge is a field of dots, as they were sold on sheets from 1937 (Zip-A-Tone: https://en.wikipedia.org/wiki/Screentone).

**Paint on the skin.** What has an edge, a stripe, a painted ear, a face under thick clay, is printed in an ink that is there. A thin coat over a whole face, red earth rubbed in with fat or rice powder in water, has none: in a flat ink nobody could tell it from skin, and it made a Lakota man red and a lady of Kyoto as white as the paper. So `coat` mixes the one skin ink for the skin with the coat on it, as the studio shows it, and never more than 6 degrees of hue and 5 steps of lightness from the bare one (white powder up to 12), nor stronger in colour.

Held by `test/screens.test.cjs` for 24 people from very dark to reddish fair, in flat inks and after a photograph: the lit half of the face and the face as a whole lie within 8 steps of lightness and 10 degrees of hue of the bare skin, and are not more than 1.25 times as strong in colour.

## The pots

`SI.pots.of.screenprint`. The printer mixes each ink by eye from what the trade has, so within its years nearly every colour can be had; it is the number that is small.

| Pigment | From | Source |
|---|---|---|
| Titanium white, lamp black, ochre, sienna, umber, chrome yellow and orange, Prussian blue, artificial ultramarine | before 1935 | shared table (`engine/pots.js`) |
| Hansa (arylide) yellow | 1909 | https://en.wikipedia.org/wiki/Arylide_yellow |
| Naphthol red, alizarin crimson | before 1935 | as in the oils (`media-oil-pots.js`) |
| Phthalocyanine blue; green a little later | 1935; 1938 | https://en.wikipedia.org/wiki/Phthalocyanine_Blue_BN |
| Quinacridone (the pinks and magentas) | 1958 | https://en.wikipedia.org/wiki/Quinacridone |
| Dioxazine violet | 1952 | as in the oils |

The sets of paper, dark and loud ink (`INKS`) are ours, after posters we looked at. Each is mixed from what there was in that year, as near as it comes: the hot pink and the violet of the 1960s are dull before quinacridone (1958), and no longer as loud as on our first sheets after it. Not in the engine: fluorescent inks. Not known: a chemical analysis of a poster's inks; we found none.

## How fine

- An ink is there or not. There is no gradient but one: two inks side by side on one screen, run together by the squeegee (a ground of kind `glow`).
- A hand-cut stencil follows a scalpel: shapes under about 2 mm are left out (`plate`: least), corners are a little round, one contour has one weight.
- Each screen lies a hair beside the last: 1 to 3 px at 300 to 620 mm for the sheet, the same for all that one screen prints.
- A photograph becomes black or nothing. For its middle tones there are dots. Those of the trade, 45 to 65 to the inch (https://en.wikipedia.org/wiki/Halftone), are smaller than our pixel; ours are the blown-up ones of the 1960s, 2 to 5 mm. They begin where *this* face begins to darken, by the ranks of its own tones: before, a brown face was covered with them all over and came out nearly black.
- No weave, no sheen, no hair by hair; a figured cloth keeps its motif if it has two inks to do it in.

## What is still not right

- Two or three inks and the thin one cannot tell five coloured stuffs apart by hue; then lightness has to do it.
- After a photograph the black of the film lies in every shade, so cloth of middle depth comes out darker than in the drawn designs.
