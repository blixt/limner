# How a smile moves

The corners can widen without lifting much. The upper lip can clear the teeth while the jaw stays nearly shut. A raised lower lid can go with either a small smile or a broad one.

## Try the same sitter four ways

Keep the seed and change the last phrase in `limner.words('woman, 40, Oslo, small smile', {seed: 7})`. With `calm` the face rests. A `small smile` lifts the corners a little. A `smile` gives the cheeks and lids more movement. Both keep the lips together. A `grin` parts them to show the teeth. The resting shape of the lips affects how much of the change you see.

## Set a smile

Use the expression sliders in [the settings reference](SETTINGS.md). The following example makes a small, uneven smile with closed lips.

```js
const limner = require('limner')
const sitter = limner.words('woman, 40, Oslo, calm', {seed: 7})
const smiling = limner.shapes.apply(sitter, {
  'expression/smile': .35,
  'expression/wide': .18,
  'expression/corner@l': .16,
  'expression/cheeks': .32,
  'expression/lower-lid@l': .21,
  'expression/lower-lid@r': .12
})
```

The left and right suffixes refer to the sitter. For an open smile, lift the upper lip with `expression/lip-up`, draw down the lower one with `expression/lip-down` and use `expression/open` for the jaw itself. A few hundredths of jaw opening can show much of the upper row. `expression/squint` brings both lids together. `expression/lower-lid` adds the push from below independently on each side.

## From measurements to sliders

The planner uses `lib/smiles.cjs`. Its `pose` function takes approximate changes from rest in millimetres and returns slider amounts without the `expression/` prefix. The conversion combines width, corner lift and opening into a common strength. Both cheeks rise and the lower lids curve up as the upper lids settle. A closed smile has less sideways pull. Its corners tuck back and the lips thin through the middle. A smile with teeth is dealt within narrower limits than the measurements alone would give, and the cheeks and the fold beside the nose go with it. The resulting changes depend on the head and pose.

| Input | Positive direction | Closed median | Parted median |
| --- | --- | ---: | ---: |
| `width` | Both corners farther apart, total | 5.0 | 8.8 |
| `lift` | Corners higher, average of the two | 3.2 | 5.4 |
| `opening` | Greater gap at the centre | 0.1 | 7.8 |
| `upper` | Inner edge of upper lip higher | 1.2 | 3.5 |
| `drop` | Chin lower | −0.4 | 1.9 |
| `cheek` | Inner cheek higher | 1.1 | 2.0 |
| `lids` | Eye opening smaller | 0.7 | 1.1 |
| `brow` | Brow higher | −0.5 | −0.7 |

`tilt`, `cheekTilt`, `lidTilt` and `browTilt` are half the left movement minus half the right. For example, a tilt of one millimetre puts the left corner two millimetres higher relative to its starting position than the right. The closed group keeps the lips together. Its opening, upper lip and jaw inputs are set to zero before drawing.

A roll draws the movements together. For each group, the library stores its mean and a triangular factor of its covariance. Multiplying that factor by independent normal draws gives mouths that often widen and rise together while leaving room for different cheek, lid, brow and jaw movements. Reflection balances left and right. The planner keeps both cheeks and lids engaged even when a draw would leave one side still. It keeps a little brow asymmetry and drops incidental frowns. The smile presets also lift both cheeks and lids. Individual sliders remain available for deliberate expressions.

Somebody who does not smile is wholly at rest: the planner relaxes the brows and lets the lids settle, and only a few people carry the first hint of a smile. In an informal picture of today about four in ten smile, and about four in ten of those show teeth. Formal sittings and passport pictures keep a quieter mouth. The planner chooses whether the person smiles and whether teeth show according to the sitting, age and period. A separate draw for strength favours small movements and occasionally lets the whole smile through. A narrow smile normally stays closed. In sittings from 1920 onwards, an occasional small smile leaves the lips just apart at the centre, with the corners relaxed and the jaw near rest.

In informal portraits one corner can lead. The same side of the cheek and lower lid follows its rise. How far they rise together varies between people. A stronger smile draws both sides into the movement. An explicit expression takes precedence.

## What was measured

The [Face Research Lab London Set](https://doi.org/10.6084/m9.figshare.5047666) by Lisa DeBruine and Benedict Jones, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), supplies neutral and smiling photographs of 102 adults. Each pair was aligned at the eyes, bridge of the nose and upper head. Measurements use 478 landmarks per view, a local search for the dark centre of each lip corner and a lightness and colour estimate of visible enamel between the lip margins. Front views supply the distributions. Three-quarter views check the result from a second angle.

The table reports approximate frontal measurements on the studio scale. A central gap above 1.7 mm separated 56 parted smiles from 46 closed ones. The roll blends the central gap with the visible height of enamel to reduce the effect of a dark gap below the teeth. Cheek motion and eye narrowing are image measurements. The camera cannot establish muscle activation or exact jaw travel. Measurements of this adult sample give starting values for other ages.

## In the drawing

The corner pull wraps the lips around the arch. The cheek lifts above the fold, a dimple gathers beside the closed corner and the soft chin pad spreads. Near contact the lower lip follows the cutting edges of the upper incisors. This constraint releases when the jaw drops. The upper teeth stay on the skull and the lower row follows the jaw. The central crowns are about 8.6 mm wide and 10.4 mm tall before wear and scaling. Their enamel takes the same light as the rest of the head. Tooth size, spacing, wear and exposure at rest can be set separately.
