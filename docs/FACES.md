# Drawing a face

The planner chooses a build, age and regional background before it draws
a resting face. A single set of 28 random coefficients changes the whole
head. For example, each coefficient that changes the bridge of the nose
also contributes to the lids, lips, cheek outline and neck. Both sides
are measured separately and share those coefficients. A smile or a change
of gaze leaves the choice of head alone.

The two eye sockets, lids, brows and nose wings can all shift in the
same direction. To keep their differences from adding up, the planner
keeps the average of each measured pair and uses about half the
difference. It also softens the separate controls for tilt and bend.
The adjustment precedes any explicit choice of one side.

## Describe part of a face

Try `limner.words('woman, 34, Nairobi, broad nose', {seed: 7})`. The planner starts with the expected face for this build, age and background. It draws the same 28 directions as it would without the phrase. Then it adjusts their weights together to bring the named measurements towards the request. Features that usually vary with nose width move too. Any remaining difference goes into the named measurements themselves. A feature with little connection to the rest of the face mostly changes on its own.

Keep the seed and try `slightly broad nose`, `average nose width` or `narrow nose`. The average asks for the centre of the range. Omitting the phrase leaves the width to chance. See [A person from words](FROM-WORDS.md).

## What the library stores

The source is the [Face Research Lab London Set](https://doi.org/10.6084/m9.figshare.5047666)
by Lisa DeBruine and Benedict Jones, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
We fitted 102 heads, aligned their resting measurements by setting and
station, and reduced the fits to population statistics. The 650 columns
in `world/faces.json` cover head and ear components, fine detail, shape
words, paired contours and local measurements. Rare settings were
omitted. A missing side inherits the bilateral value where applicable.
The file contains neither photographs nor individual rows.

Within each sex we centred the measurements and the predictors. We used
ridge regression on weight, muscle and age, with partial pooling across
sexes. The four group offsets are pooled and regularised more strongly
for small groups. Mixed labels contribute fractional shares. Two records
lack ages and use 29 for this regression. We standardised the residuals
so millimetres and degrees could share a model. Each sex has 28 principal
directions, stored back in physical units with the corresponding standard
deviation included.

## What a draw means

`lib/faces.cjs` starts with the mean, adds the conditional changes and
applies a seeded normal coefficient to each direction. Weight has a
saturating effect because the figure already changes with build. The
modern adult weight adjustment in `lib/person.cjs` runs before explicit
build choices. The regional mixture is an approximation using the plan’s
three base head proportions and its West Asian share. Each people also
has leanings of its own for some sliders (`forms` in `world/looks.json`).
We add 62% of them for cheekbones, nose width and lips, and 20% elsewhere.
These are artistic weights. The four labels in a small London sample
cannot describe whole populations. A specific under-chin fold chosen
with a historical wearer’s build takes precedence over the draw.

There are few older participants, and little variation in measured muscle.
The model limits extrapolation. Older heads retain the renderer’s default
ear and neck detail where the measurements run out. The same adult draw
works under historical dress.

From two through seventeen the planner draws the same directions at
age eighteen, given the child's build. The head keeps 61% of the scan
coefficients through age three, rising to 100% by eighteen. The
[growth surface](GROWTH.md#children) then scales them with the face.
The nose, jaw and brows take on their adult detail more gradually.
The child's cheeks, lower lids and throat use the growth model alone.
These shares are artistic choices. The reference set contains adults only.

A supplied head or inherited set of genes bypasses the joint draw.
Explicit presets and sliders are reapplied last.
