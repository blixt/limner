# From a photo to a sitter

`tools/from-photo.cjs` reads one or more photos of a person and finds the settings with which this library draws somebody who looks like that. What comes out is an ordinary spec: it can be aged, dressed, lit and drawn in every style like any other sitter. No part of the photo goes into the picture, and no image model is asked.

Do it with the consent of the person, for a picture they are happy with. Keep photos and everything measured from them (the whole folder `--out`) where private things lie, never in a repository. The example on this page is an invented man, drawn by the library itself and then given to the tool as if he were a photo.

![The invented man given to the tool, what it found, and both outlines on each other](from-photo.jpg)

## In five steps

```bash
node tools/from-photo.cjs photo1.heic --more photo2.heic photo3.heic --out ~/private/somebody --measure
```

1. **Measure.** That line reads the photos and writes `settings.json`. Two to four photos are much better than one: one from the front, one from half the side, taken from more than a metre away, with the hair out of the face.
2. **Say what you see.** Open `~/private/somebody/view-*.png` and fill in `settings.json` in the words of the library: age, sex, hairstyle, beard, clothes, the expression of each photo. This is the part that no measuring does (table below).
3. **Fit.** `node tools/from-photo.cjs --out ~/private/somebody` draws the sitter through the photo's own lens, compares, moves the sliders and repeats. A few minutes; the very first time some more, because it learns how every slider moves a head.
4. **Look.** `sheet-NAME.jpg` has photo, sitter, and both outlines on each other, then eyes, nose, mouth, chin, hairline and ears side by side, then a table in millimetres. Judge it the way a painter does, from the large to the small: outline of hair and head, breadth and length of the face, the triangle of eyes and mouth, then the parts.
5. **Edit and draw again.** Change `settings.json` and run with `--look`: only the drawing is repeated (seconds). Run without it when the change matters to the fit (age, expression, a form you want to hold).

`spec-NAME.json` is the sitter of each photo, ready for `limner.draw`.

Check it on a photo that was **not** used: `--test photo9.heic` keeps the person as fitted and moves only lens, pose and expression. If the error there is much larger than in the fitted photos, the fit has learned the photos and not the person: raise `--pull`.

## settings.json

```json
{"person": {"age": 46, "female": 0, "year": 2024,
            "hair": {"style": "now-side-part", "length_cm": 7, "grey": 0.25},
            "beard": {"style": "now-short-regions", "mm": 5, "chin_grey": 0.7, "cheek": 0.35},
            "wear": [{"id": "chest_polo", "cloth": {"name": "jersey", "col": "#4a5f52"}}],
            "look": {"nose/hump": 0.4}, "keep": ["nose/hump"], "hairline": "measure"},
 "photos": {"photo1": {"expression": {"smile": 0.4, "lip-up": 0.3}},
            "photo2": {"wear": [{"id": "chest_shirt"}], "light": {"id": "window", "side": 1}}}}
```

`person` holds in every photo, `photos` only in one: hair, beard, clothes and light may change from day to day. `look` says how a form is where you know better than the tool, `keep` holds it there. Measured is whatever you leave out: the colours of iris, hair and lips, hue and strength of the skin, the brows, the height of the teeth. How light the hair is belongs to each photo, its hue to the person. How *light* a skin is no photo says, because the camera makes every face about equally bright: give `skin.col` as light as the skin is, and the photo gives it the hue (`keep: ["skin"]` holds your colour as it stands).

| What you see | Words |
|---|---|
| a smile with teeth | `expression: {"smile": .75, "lip-up": .1, "lip-down": .35, "open": .05}`: the lower lip lies along the edges of the teeth; a laugh: `open` .2 and more |
| a smile that reaches the eyes | `cheeks` .5, `squint` .3 |
| closed teeth, lips drawn aside | `wide` .4, `lip-down` .3 |
| hairline | `"hairline": "measure"` where no fringe hides it, or `hair.line_mm`, `corner_l_mm`, `corner_r_mm`, `peak_mm` |
| a fringe | `fringe` of the hair, `blunt`, `wispy` or `side`: its height over the eyes and its breadth are measured, also on a style that knows no fringe. By hand `hair.fringe_mm`, `fringe_wide`, `fringe_points`, `fringe_slant_mm` |
| brows | measured; by hand `brows.tall_mm`, `up_mm`, `inner_mm`, `outer_mm`, `out_mm`, `uneven_mm`, `density` |
| a beard of today | `beard: {"style": "now-short-regions", "mm": 5}` with `lip`, `chin`, `jaw`, `cheek`, `throat` (how dense), `chin_mm` and so on, `chin_grey` and so on, `patchy`, `neat`, `curl` |
| paint round the eyes | `makeup: {"liner": {"col": "#1a1614", "amount": .6, "wing": .3}}`. A line of kohl changes a pair of eyes more than a millimetre does |
| red cheeks, nose, ears | `skin: {"ruddy": .7, "noseRed": .4, "earRed": .3}`; shadows under the eyes `circles` |
| teeth | measured where the photo has a mask of them; by hand `teeth: {"show_mm": 3, "tall_mm": 10, "wide_mm": 8.6}` with `gap`, `crooked`, `worn` |
| glasses | `wear: [{"id": "extra_glasses", "shape": "square", "rim": "acetate"}]`; breadth, height, place and rim are measured where the photo has a mask of glasses; `clear` .6 for a front one can see through |
| a low neckline | `low_cm` of a T-shirt or a crew-neck jumper; the table has a row `collar` |
| a lens held higher than the face | `from_above` of the photo, in degrees; without it most of the nod is taken for the lens |

## The words in millimetres

All of them are ordinary settings of the library, with sliders in the editor, and hold in every style. A measure is true on the skin of this head, so it can be taken from a photo with a ruler and the eyes as the scale: the middles of the eyes are about 62 mm apart in women and 64 mm in men.

| Words | What they say | From .. to | Usual |
|---|---|---|---|
| `hair.line_mm` | the whole edge of the hair higher (+) or lower | -15 .. 45 | 0 to 10; a man of 50 often 15 to 25 |
| `hair.corner_l_mm`, `corner_r_mm` | the corners over the temples further back, his left and his right | -15 .. 45 | 0; 10 to 20 where the corners of a man have gone back |
| `hair.peak_mm` | a point in the middle | -6 .. 18 | 0 |
| `hair.above_mm`, `beside_mm`, `behind_mm` | how far the hair stands off the skull on top, at the temples, at the back | 2 .. 80 | cropped 5 to 12, a full head 15 to 30 |
| `hair.fringe_mm`, `fringe_slant_mm` | the edge of a fringe above the middle of the eyes; its left end higher than the right | 0 .. 90, -30 .. 30 | to the brows 20 to 25, half way up 45 |
| `hair.fringe_wide`, `fringe_points` | from the middle of the brow to ear to ear; from one cut line to pointed locks | 0 .. 1 | .7, .4 |
| `brows.tall_mm` | how high the hair of a brow is at its thickest | 2 .. 12 | women 4 to 6, men 5 to 9 |
| `brows.up_mm`, `inner_mm`, `outer_mm` | the whole brow higher; its inner and its outer end lower | -6 .. 8 | 0 |
| `brows.out_mm`, `uneven_mm` | runs further out; the left one higher than the right | -10 .. 8, -6 .. 6 | 0; most people have 1 to 2 of unevenness |
| `beard.mm` and `lip_mm`, `chin_mm`, `jaw_mm`, `cheek_mm`, `throat_mm` | how long the hair of the beard is, over all or in one place | .2 .. 40 | half a day's stubble .2, three days' 1, a short full beard 5 to 12 |
| `beard.lip`, `chin`, `jaw`, `cheek`, `throat` | how dense it grows there | 0 .. 1.2 | 0 where none grows |
| `beard.lip_grey` and so on | how much of it is grey there | 0 .. 1 | the chin turns first |
| `teeth.show_mm` | how far the upper front teeth reach below the lip at rest; a smile lifts the lip and leaves the teeth | -3 .. 8 | women 3.4, men 1.9, half a millimetre less with every ten years |
| `teeth.tall_mm`, `wide_mm` | the two in the middle, the others in step | 7 .. 13, 6.5 .. 11 | 10 and 8.6; the gum begins where they end |
| glasses: `lens_w`, `lens_h` (cm), `front_mm`, `apart_mm`, `up_mm` | the glass, the thickness of the front, the bridge, the place on the nose | front .8 .. 9 | metal 1 to 1.5, acetate 3 to 5 |

## How the fit works

- The lens comes from the file (focal length), the distance from the size of the eyes. A face at arm's length is a different shape from the same face across a room, so the photo is turned to a view straight at the head and the sitter is drawn through that very lens (`frame.camera`).
- **The same detector looks at photo and drawing.** Every landmark finder sees some places a little too high or too wide. It does so in both, and that falls out. For each landmark the piece of skin under it on the drawing is looked up, and how that piece moves with every slider is known from the library's own points.
- A detector is not off by chance at every point for itself; it lays a whole mouth or jaw a little aside. So each part of the face may be shifted as a whole at a price, and only what remains moves the forms. Without this the fit follows the landmarks beautifully and gets the head wrong: it was farther from the truth than an ordinary head.
- Then least squares with a pull towards the ordinary: every slider costs what it is away from its middle, measured by how much people differ in it. What a photo cannot tell stays ordinary, and no slider runs to its end for one millimetre.
- A nod and a long chin look alike to landmarks. So what the detector says about the nod is held against what it says of the drawing, and the skull has to find room under the hair.
- Between two drawings the head is made anew in Node and every step is judged by what it really did. Two or three drawings are enough.
- Several photos share the forms, brows and colours; lens, pose, expression and gaze belong to each.

It uses Apple's Vision through a small Swift helper (`tools/photo-measure.swift`), so it needs a Mac with the Swift compiler. Masks of hair, skin, teeth and glasses are read from the file when a phone put them there; `--maps DIR` takes your own (`hair.png`, `skin.png`, `person.png`, `glasses.png`). A `face.json` from another detector in the folder of the photo is used as it is: the names and the number of points must be the same for the photo and for `bare.png`.

## How good it gets

Eight invented people, whose heads are known, were drawn twice each with hair, beard, clothes and daylight, from the front and from one side, and given to the tool as photos (`35 mm`, no masks). An ordinary head is 1.7 mm away from theirs, in the mean over the whole face, and 4.4 mm at the worst twentieth. The fitted ones are 1.3 and 3.1 mm away; the four without a beard 1.1 mm. A beard of 6 mm hides so much of chin and mouth that the fit gains nothing there: say with `look` what you see. Had the detector made no error, 0.9 mm would be left: what two pictures do not show.

With real faces, four and five photos each: the mean landmark lies 0.9 to 2.3 % of the distance between the eyes from where it is in the photo (0.6 to 1.5 mm), the worst one 3 to 8 %. In four photos of the same people that were kept out it is 1.4 to 2.6 %, the worst 4 to 7: hardly more than in the fitted ones, so the fit has found the person. One photo alone gives 1.2 to 3.1 %, worst with a full beard. Before the fit, an ordinary head through the right lens is 4 to 6 % off, and the worst place up to 20 %. The outline of the hair stays 6 to 25 % off: the style is chosen by eye.

A small number is not yet a likeness. Put photo and sitter side by side and let somebody who knows the person say what is wrong first. It is hardly ever a slider of the skull; it is hair, colour and the smile.

## What no word says yet

Most telling first. The ranges are from the literature where a source is named, and else a first guess that has to be measured before it is built.

| Missing | As a setting it would be | Range | Why |
|---|---|---|---|
| **Hair in locks of its own size** | `hair.curl_mm` the width of a curl, `hair.lock_mm` the width of a lock, `hair.wet` | curl 5 to 80 mm: of the eight types of hair in the world the two tightest fit into a ring of 9.8 mm (R. De La Mettrie and others, "Shape variability and classification of human hair", *Human Biology* 79, 2007, and the short method of the same group); lock 2 to 25 mm | now the style decides the lock, and a head of curls has the wrong grain |
| **The outline of hair, side by side** | `hair.beside_l_mm`, `beside_r_mm`, and the same at the height of ears and jaw | 2 to 80 mm | hair stands off the skull more on one side; the outline of the hair is still 5 to 25 % of the distance of the eyes off while the face is off by 1 to 3 |
| **Clothes of today** | a jumper with a zip at the neck, an open jacket with a hood, a leather jacket, stripes and prints by size, a sign on the chest | width of a stripe 2 to 40 mm | half of the picture |
| **Redness by place, measured** | `skin.red` {cheeks, nose, ears, chin} as a difference of a* in CIELAB to the forehead | 0 to 14, usually 2 to 5 | `ruddy`, `noseRed` and `earRed` exist and are set by eye |
| **The tip of the nose** | breadth, height and split of the tip, how much of the nostrils one sees | breadth 15 to 28 mm, turned up 90 to 115 degrees | landmarks give its place, not its form. Till then `look`: `nose/bulb`, `nose/tip` |
| **Folds of an expression** | depth of the fold from nose to mouth, number and length of lines beside the eyes, the roll under the lower lid | 0 to 3 mm, 0 to 5 lines, 0 to 4 mm | they follow age and smile; `skin` has a word for each by hand |
| **Single teeth** | turn, height and shade of each | 0 to 25 degrees, -2 to 2 mm | the row is right, the teeth are everybody's |
| **What is only his** | moles, spots, scars, rings in the ears | | the library has them all (`docs/BODY.md`); nobody measures where they are |

Beard, brows, hairline, fringe, the two halves of the face, the muscles of an expression, glasses and teeth were on this list and are settings now.
