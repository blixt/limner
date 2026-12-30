# Indian court miniature

How a leaf was painted at the Mughal, Rajput, Pahari and Deccan courts, what was measured on thirteen real ones, and how far ours is from them. It is the medium `court_miniature` in the styles `mughal`, `rajput`, `pahari` and `deccan`. Persia and Istanbul have a way of their own: `court-persian.md`.

**State, 28 December 2026: rebuilt.** `engine/media-courts-indian-1.js` paints heads, hair, turbans, veils and jewels, `-2.js` dress, bodies, plants, borders and the leaf: `SI.courtIndian`. A leaf is a list of strokes in millimetres (`media-court-hand.js`), drawn from the plan alone; seated bodies, sleeves, hands, bolsters and carpets come from `media-court-persian-*.js`. The older workshop is gone.

**State, 29 December 2026: the sitter first.** Without a stance everybody is painted from the studio: own face, skin, hair, dress and jewels, in the pots and lines of the school (`media-courts-sitter-1.js`, `-2.js`), on the grounds, arches and borders of this page. The small figures described below are for men in one robe, a sash and a turban whose stance was asked for; `SI.courtBook` (`media-courts-gate.js`) decides. They wear their own colours; veils, bangles, henna, chains, daggers and flowers that nobody had asked for are gone.

What the code does now, against section 3:

| | done | not done |
|---|---|---|
| 3.1 head | profile from the numbers of the sitter (nose, hook, chin, lip, brow, fullness, age, child); 5-6 contour strokes that swell and end by themselves, the jaw left open; an eye for each school, the iris near the inner corner under the upper lid | no Kishangarh type; lids have no lashes one by one |
| 3.2 flesh, hair | `pardaz`: counted marks in two directions, brown and red, by school; beard, brow, temple and nape hair by hair; grey hair mixed from light and dark | a beard at the small scale has a soft base under its hairs; dark skin is a darker pot, not strokes on tan |
| 3.3 dress | crossed jama with its tie, sash with two woven ends, lines from the gathers, seams hatched | no double lines of white muslin; the sleeves of seated people are the Persian ones |
| 3.4 plants | sprigs of 5-6 dabs drawn anew each time, a scroll that grows and is never cut, shrubs as a dark mass with leaves on it, flowers with stem and leaves | leaves are of one kind |
| 3.5 gold, pearls | thin, uneven shell gold with a brighter rim, raised pearls of uneven size, gems in gold rings, two painted borders for Agra and the Deccan | no pricked gold |
| 3.6 ground | clean coats with grain and faint clouds, whites L* 86-90, red lead whole; no wood grain, varnish, blots or losses | no sheen strip on a dark ground |
| 3.7 page | each school has its own width of picture and border; the sill runs across with the hand on it; sky, trees, rail, shrubs, somebody with a whisk behind people of the court | no pavilion, no second scene |

Rules that hold in the code: nobody under 18; no jewel, blade or flower that is not in the plan or asked for; the whisk only by asking (`pose: 'attend'`), not in the wide picture, where that person would lose their head. In shade the head is turned away to a lost profile, without eye, nose or mouth. `head` leaves a place for painted or tattooed marks between the flesh and the contour. The nose slider moves the outline of the face and nothing else: each part has its own row of chance.

Marks: **M** measured, **S** read in a source (list at the end), **E** judged by eye on enlargements. A name such as `3-face` means a part of picture 3, there the face.

**Scale**: sheet 1024 x 1280 px = a leaf of 120 x 150 mm, 8.533 px/mm, 1 px = .117 mm, 1 engine unit = 1.2 mm. Our two faces (a half figure and a seated one) are then 19 and 13.5 mm from hairline to chin; real ones run from 9 mm (Mughal) over 18 (Guler) to 53 (large Rajput sheet). The finest marks (.05 mm) are under half a pixel: draw heads at 2-3 times the size and reduce, or lay such marks by coverage.

## The real works

All from the Cleveland Museum of Art, Open Access (CC0).

| no. | work | style | date | size |
|---|---|---|---|---|
| 1 | [Portrait of Murad Bakhsh (1624–61)](https://clevelandart.org/art/2013.327) | mughal | c. 1635; borders c. 1700s | overall 284 x 257 mm; painting 43 x 35 mm |
| 2 | [Noblewoman at a Jharokha Window Holding a Rose, from a Portraits of Women series](https://clevelandart.org/art/2018.182) | rajput | c. 1730 | miniature 248 x 216 mm; page 280 x 252 mm |
| 3 | [Shah Jahan](https://clevelandart.org/art/1920.1969) | mughal | c. 1630 | overall 54 x 37 mm |
| 4 | [Portrait Jewel of Emperor Jahangir](https://clevelandart.org/art/1944.496) | mughal | early 1600s | image 48 x 32 mm |
| 5 | [Portrait of Prince Sur Singh Rathor of Bikaner (1594–1631)](https://clevelandart.org/art/2018.188) | mughal work for Bikaner | 1611–13 | page 205 x 134 mm; miniature 112 x 64 mm |
| 6 | [Oval portrait of a woman in a Chaghtai hat](https://clevelandart.org/art/1920.1967) | mughal, late | c. 1740–50 | overall 95 x 74 mm |
| 7 | [Court Lady Pouring Wine (recto)](https://clevelandart.org/art/2013.348.a) | mughal, Lucknow | c. 1760 | painting 206 x 146 mm; page 306 x 250 mm |
| 8 | [Princess and attendant in trompe l’oeil window](https://clevelandart.org/art/1955.297) | mughal, Lucknow | c. 1765 | image 125 x 78 mm; overall 440 x 316 mm |
| 9 | [Portrait of Maharaja Savant Singh with Consort, Bani Thani](https://clevelandart.org/art/2001.172) | rajput, Kishangarh | mid-1700s | image 216 x 140 mm; mounted 425 x 330 mm; with borders 274 x 200 mm |
| 10 | [Portrait of Rao Shiv Singh Chandrawat](https://clevelandart.org/art/2018.196) | rajput, Marwar | c. 1720 | miniature 318 x 222 mm |
| 11 | [The heroine who waits anxiously for her absent lover (Utka Nayika)](https://clevelandart.org/art/1932.118) | pahari, 1800 | c. 1800 | image 160 x 102 mm; overall 238 x 148 mm |
| 12 | [Raja Bikram Singh of Guler smoking a hookah](https://clevelandart.org/art/2018.89) | pahari, Guler 1680 | c. 1678–90 | page 217 x 288 mm; image 172 x 244 mm |
| 13 | [An African lyre player](https://clevelandart.org/art/2013.289.a) | deccan | c. 1640–60 | painting only 187 x 124 mm; page 405 x 289 mm |

## 1. How it is made

**Support.** *Wasli*: 2-3 sheets of handmade paper pasted with flour paste (S2). Such paper is .22 mm thick on average; laid lines show in only 4 % of sheets (S5). Draw no lines in it.

**Order** (S1, S2, S3).
1. Sketch in red or carbon, corrected in a darker ink.
2. A thin coat of white over it. It hides corrections and closes the pores; the lines stay faintly visible. Portraits often went without it (S3).
3. The sheet is laid face down on glass or marble and rubbed from **behind** with agate. This returns after nearly every coat.
4. Colours in very thin coats, each dry before the next. Thick coats flake (S1). Laid on a wetted area, quickly, so that no brush mark stays. Ground first, laid **round** the figure, then flesh, cloth, gold.
5. Where two colours meet, a line fixes the boundary (*sarhad-bandi*).
6. *Kholai*: every contour redrawn in a strong solution **of the part's own colour** plus a little black and lake (S1); S3 says the same.
7. *Pardaz*: form is built by marks for roundness, not light and shade. Kinds: *khat* parallel lines, *dana* dots, *jalidar* crossed lines, *dhuandhar* dots so close that they become smoke, *ek-bal* every hair singly (S1).
8. Red on palms and soles, gems, gold; pearls as drops from a worn round brush; the transparent veil; the white of the eye **last** (S1).
9. Gold burnished with agate, tooth or tusk, sometimes pricked with a needle; yellow is laid under it (S1, S2).

**Tools.** Squirrel hair in a quill, curved at the tip (S2, S4). Ruling: two lines with a bow pen, then filled (S1, S2).

**Material.** Pigments lie mostly in single unmixed layers (S7). Under the lens they are not even: orpiment plates 1-30 microns, coarse white 30-100 (S6). Blue grains stand in Mughal green (`3-face`), white ones in `4-sleeve`. Lapis is laid thick, hardly shines and flakes first (S2). Shell gold is ground leaf, 96.7 % gold (S6), brushed on with gum.

**What the light does.** The surface is smooth and enamel-like, with satin sheen, no varnish (S3). Where a lamp catches it, a dark ground rises by 20-30 L* near one edge, with a fine ripple (`10-ground`, E). White is thickest: pits, brush ridges and, in pearls, a lit upper side with a grey rim below. Gold is the only lively surface: flakes .02-.1 mm (E), most of them brown, some as sparks.

**The photograph.** Copy stand: even light, sharp to the corners, pale board behind the leaf. No vignette, no filter.

**Pots** (sRGB; patch medians and dominant colours of the parts, M).

| pot | sRGB | pot | sRGB |
|---|---|---|---|
| Mughal sage | #818a5a | red lead, margin | #df5040, #d66533 |
| copper green, bluish | #688a76 | orange (yellow under it) | #f07a40, #d97921 |
| pale verdigris | #c8d5c0 | lake over orange | #cd5843 |
| leaf green | #7c7e39 | red margin, burnished | #b5544d |
| dark green | #5f6032 | red-purple | #693231 |
| yellow-green cloth | #bbb064 | purple cloth | #996560 |
| black-green (leaves) | #403734 | lilac | #deb6b3 |
| grey | #5e615d | yellow | #fcc43e |
| burnished brown | #4b2e28 | white cloth | #d4c6b8 |
| hair | #393228 | bare paper | #f2e5d4 |

## 2. Measured

At 8.533 px/mm. Bands: rms of L* at .1 / .2 / .5 / 1 mm. *dir* 0 = no direction, 1 = all lines parallel.

| | real | ours |
|---|---|---|
| ground: bands | .77 / .56 / .47 / .44 (the evenest: .4 / .3 / .25 / .2) | .42 / .40 / .46 / .60 (teal) |
| ground: dir, skew | .12, -.1 | .10-.45, +2.6 to +7.4 (pale flakes) |
| flesh, lit: bands, hue | .65 / .47 / .52 / .69, 1.4 | .42 / .21 / .11 / .09, .4 |
| flesh, lit: colour | #cb9e81 to #eebc8d; dark #9b7050 | #a47959, #bb8d68 |
| flesh, shaded: bands, hue | .96 / .83 / .92 / .94, 1.8 | .38 / .19 / .22 / .43, .4 |
| plain cloth: bands, dir | 1.05 / .87 / .84 / .95, .32 | .41 / .43 / .36 / .28, **.88** |
| white cloth: b* | 8.5 | 16.6 |
| bare wall or paper: bands | .23 / .23 / .19 / .13 | .08 / .04 / .02 / .02 |
| red margin | L* 54, a* 55 | L* 43, a* 43 |
| gold: bands, hue | 2.5 / 2.0 / 1.9 / 1.9, 5 | one flat band .7 mm wide |

Lines (M):

| | spacing mm | width mm | depth L* |
|---|---|---|---|
| contour: 3 / 1 / 9 / 2 | | .06 / .20 / .14 / .25-.47 | 13 / 11 / 22 / 27 |
| **ours: 1 / 2** | | **.32** / .15 | **25** / 4 |
| flesh strokes, Rajput (2) | .38-.40 | .19-.24 | 2-3 |
| beard: 3 / 12 | .12 / .22 | .05 / .115 | 15 / 12 |
| brow: 3 / 10 | .11 / .29 | .05 / .16 | 11 |
| combed hair (7) | .37 | .145 | 4 |
| **ours, side hair** | **.70** | **.47** | 4 |
| cloth hairlines: 3 / 4 / 8 / 11 | .18 / .14 / .18 / .21 | .054 / .046 / .076 / .074 | 6-8 |
| fold lines of the jama (12) | 3.6-4.6 | .19-.30 | 9-15 |
| **ours, folds** | 4.45 | **1.52** | 8 |
| turban stripes (1) | .22 | .087 | 11 |
| **ours, turban** | 2.23 | .79 | 10 |
| veil strokes (2) | .49 | .25 | 5 |

Ground beside the forehead contour (M): 1, 3 and 8 are 4.5-5 L* darker at .15-.4 mm and back to normal after .8-1.5 mm; 9 has no such halo.

Whole pictures: chroma median 11-39 (5: 67), 95 % at 32-77; ours 17-20 and 39-56. Pixels with a step over 6 L*: 14-30 % in the seven rich pictures, 3-11 % in the five plain ones, ours 10 %.

## 3. What was wrong with the older way, worst first

"Ours" here and in section 2 is the older workshop as it was on the morning of 28 December. The real works and the causes still hold as the measure for the new one; what of it is done stands in the table at the top.

*Three seconds:* a modern vector cartoon in dull colour, on wood. *Arm's length:* stamped flowers, no jewels, an airbrushed coat. *Through a lens:* no mark was set down by a brush.

### 3.1 The head (drawing)
**Real.** Sizes from enlargements (E); *bc* = brow to chin.

| | Mughal (1, 3) | Sawar (2) | Kishangarh (9) | Lucknow (7, 8) | Pahari, Guler (11, 12) | ours |
|---|---|---|---|---|---|---|
| bc in mm | 11 | 42 | 11 | 25, 6 | 6, 13 | 19, 11 |
| eye length / bc | .28 | .31 | .42 | .35 | .22-.26 | .30 |
| eye height / length | .3 | .5 | .3 | .33-.42 | .40-.45 | .39 |
| iris centre from the inner corner | .30 | .27 | .19 | .33-.42 | .15-.20 | .42-.47 |
| lids | one soft line, brown strokes in the crease | 3-4 parallel lines, lashes singly | black tail, pink lid | soft, dark | thin grey | black wing |
| contour | brown, soft | red-brown, a red line beside it | near black | brown, no black | grey-brown, hair-thin | one brown everywhere |

The iris hangs from the upper lid and sits near the nose. **In none of the seven heads without a full beard does a line run from chin to ear**: the jaw line fades below the cheek or turns into the throat, and strokes do the rest. A turban leaves .15-.3 bc of forehead free (ours .05).
**Ours.** Even outline; the jaw closed like a mask up to the ear; round black pupil in the middle of a winged eye; a blurred hollow under it; the turban sits on the brow.
**Cause.** `E.profile` (outline `T.out` 1.1-1.15 of one width; jaw polyline closed at the ear). Rebuild for a head of given bc:
1. Reserve the head; lay the ground round it with an overlap of 0-.1 mm.
2. Halo (Mughal, Lucknow): in the ground's deeper colour, strokes .05-.1 x .5-1.5 mm along the contour, density falling to nothing at .8-1.5 mm, 5 L* at the edge.
3. Flesh coat, then 3.2.
4. `kholai`: 4-6 separate strokes (forehead to nose tip, nostril wing, lips, chin to .5 of the jaw, neck), each with rise and fall, lost for .5-2 mm where the tones part by themselves (`3-face`). Colour = flesh pot + lake + black. Width: Mughal .06-.20, Kishangarh .14, Pahari .08-.15, Marwar .1 lake, Rajput .25-.45 with #c8452f .1 beside it inside.
5. Eye by the table: white only 8-12 L* over the skin (Rajput clean white), iris ring dark, inside brown, pupil; pink inner corner; upper lid line last.
6. The school gives type and line; the **sitter** gives nose projection .16-.25 bc, hook, chin, fullness, brow shape, lip and age. Two sitters differ in at least four of these; round and broad faces must occur. No caricature.

### 3.2 Flesh and hair (process)
**Real.** One flat burnished coat, then marks. `3-face`: dots and hairs of grey-brown and red .03-.08 mm, every .11-.18. `1-whole`: the jaw, temple and throat are crossed hairs, thick below the chin. `2-face`: orange-brown strokes 2-5 mm long in two crossing sets, at nose, socket and jaw. `13-face`: a very dark man wholly built from grey-brown strokes on tan paper. Beard: single hairs over a stippled grey base, **no outline**; the edge is hairs standing in skin.
**Ours.** `sh()` blurs a brown edge band; 70 random dashes; a blush disc; moustache a solid plank; side hair three bars.
**Cause.** `pardaz(target, field, set)`: target = wanted darkening D in L* (0 on cheek and forehead; 6-12 in socket, beside the nose, temple, under the lip, jaw and throat); field = direction along the form. Marks per mm2 = D / (d x length x width).
- Mughal: d 3, .3-1.2 x .03-.08 mm, 20-40 degrees across each other, 70 % grey-brown #7a5a40, 30 % red #b5533c. D = 8 needs about 70 marks per mm2, 2,000-4,000 for a head.
- Rajput: d 2.5, 2-5 x .13-.24 mm, spacing .4, two sets at 25-35 degrees, #d0662a deepening to #8a3524. A few hundred.
- Pahari: half the depth, grey. Kishangarh: grey, along the jaw. Marwar: none, flat.
- Dark skin: base #9b7050 or tan, marks darker **and** warmer, no grey veil.
- Aim at the bands of section 2; at 8.5 px/mm Mughal marks may be laid as coverage per pixel with directed noise (dir .4-.5).
- `hair(region, guides)`: base stipple fading over 1-1.5 mm; hairs .05-.11 mm every .12-.22, 1-4 mm long, curving with the guide, root in the base, tip to nothing; 10-15 % lighter ones on top. Brow: 30-60 hairs over a grey wash. Hairline: hairs .5-1.5 mm into the skin. Women: temple spirals .05-.08 mm.
- Cheek colour: a cloud of red dots, never a disc. Henna: finger tips #a8432e, dots on the palm.

### 3.3 Cloth and dress (process)
**Real.** Four manners. (a) *Muslin* (`5-figure`, `3-pearls`): body colour shows through; white hairs .054 mm every .18; **white double lines** .1-.15 wide for edges and ruffles; the armpit hatched almost black. (b) *Opaque coat* (`4-sleeve`, `2-veil`): flat, then hatching .046-.1 mm in the darker partner along **every seam**, 2-4 mm deep; seams are red bands with a black line. (c) *Thick white* (`12-hem`): 8-10 single S-lines .19-.30 mm, every 3.6-4.6, each ending at the hem in a stack of 3-4 thin lines; nothing airbrushed. (d) *Veil* (2): parallel strokes .25 mm every .49 over all that lies beneath, denser at the edge, gold or red border. Patterns are sprigs (3.4) placed on the finished cloth. Turbans: 24 stripes 1 pixel wide, a gold band across, pearls.
**Ours.** `E.panel`: `S.shade` 1.5 units wide = the airbrush; `streak` .022 = the wood grain (dir .88). `turban()` lets a second set of lines cross as a net. The dress is a shirt without sash or jewels, the veil a sheet of glass.
**Cause.**
1. `coat`: 3 thin coats, bands .5 / .35 / .3 / .3, dir < .2; no streak.
2. Choose the manner by school and cloth. Seam hatching: spacing .14-.25, length 1-4 mm, angle 50-80 degrees to the seam, fading inwards, 6-8 L*.
3. Folds start at a gather (armpit, elbow, knot) and are lines, not bands.
4. `sheer`: coverage .15-.25 of the veil colour as strokes along the fall, edges doubled, the thing beneath fully drawn first.
5. Dress. Mughal man: crossed jama tied under the arm, *patka* with patterned ends, turban 1.35-1.75 bc wide (ours 1.3), dagger, two or three pearl strings, flower. Rajput or Pahari woman: fitted bodice with short sleeves or a long gown, long skirt, veil with gold edge, nose ring, forehead jewel, armlets, bangles. Everyone decently covered, and **anyone under 18 to the throat**.

### 3.4 Ornament and plants (drawing)
**Real.** `9-bolster`: a sprig 3 mm high = 5-6 dabs, each a different length, load running out, no two alike. `2-arch`: one S-scroll grows from the corner flower, leaves are single pressed strokes, dry ends let yellow through; four coloured lines follow the cusps, wavering. `2-carpet`: lake strokes from both long edges, crossing at 35-45 degrees, leave a light middle and make the roll round. `8-figures`, `11-figure`: a shrub is a black-green mass, then 200-500 light leaves in rosettes; larger leaves have body, dark side, vein, light tip.
**Ours.** `S.figured` stamps one motif on a grid: flower and arc in the spandrel, a daisy on carpet and margin; ornament cut off at the edge. `herb`: giant flat petals with an outline.
**Cause.** `dab(p, angle, length, load)`: a stroke that starts round, swells to .3-.5 of its length and lifts to a point; coverage falls with the load, dry gaps along the stroke for the last 20-40 %. `sprig(kind)`: 3-6 dabs + stem, redrawn each time (angle ±12 degrees, length ±20 %, tone ±4 L*). Rows waver by 6 % of the pitch. `vine(region)`: grow a main curve, put side spirals in the free space, end in flower or bud; mirror the plan, not the strokes. Shrubs: mass, then leaf by leaf, back to front.

### 3.5 Gold, pearls and margin (material)
**Real.** Scroll in `9-border`: thin gold wash inside a leaf, thick rim and vein. Frame there from outside: line, gold 2-2.5 mm, black .2-.3, gold, black, lilac-white .5. `5-rules`: white .55, black .4, gold 1.3. `11-rules`: two white .7-.8, black .9, brush-round ends, corners overlapping. Pearls stand up as drops: .42 mm (1), .45-.55 (8), .55-.75 (9), up to 1.8 (2), in 2-8 rows (E).
**Ours.** Flat `#c29a48`, rules .3-.7 mm, pale daisies under them; pearls (`E.dots`) are flat discs of .8 mm, all alike, on a string that ends in the air.
**Cause.** `shellGold(coverage)` as in `court-persian.md`: bands 2.5 / 2 / 1.9 / 1.9 around L* 56-70, hue 5, wash #a58049, full #d1a352, sparks to L* 90, rim +.35. `raisedDots(path, d)`: d varies by 12 %, spacing 1.05-1.3 d, drawn as a dome: white #efe9df, top left +5 L*, lower rim 15 L* down over .15 d, a grey-brown line .05 around the lower half on light cloth. Gems: lake or black-green drop in a gold ring with one light point. Rules in the lists above, wavering .03-.05 mm.

### 3.6 Ground, colour and age (material, photograph)
**Real.** Clean, clear, even colour with grains and faint clouds, no direction.
**Ours.** `streak` everywhere; yellow whites; dull red; dark smudged leaf edges; ragged cream losses and blots like stickers; a panel of mock writing.
**Cause.** For this medium take out `streak`, varnish, edge smudge, blots, large `loss` and the writing panel. `coat` for grounds: grains .05-.12 mm of a second pigment (blue in green, white in green) at 1-2 L*, clouds of 2-5 mm at .5 L*. Burnished dark grounds only: a sheen strip along one edge, +10 L* over 15 mm, broken by .5-1 mm ripple. Then section 4.

### 3.7 Composition
Picture width to page width, from the museum's sizes: 1: .14 (the rest is painted borders), 5: .48, 7: .58, 9 and 11: .70, 2 and 12: .86. Ours .83 and .87. So: Mughal .55-.65 with **two** painted borders; Pahari .70 with plain burnished red; Rajput .85 with a narrow plain border or bare paper. Our figures have the right place and size (E). But the sill must run the full width of the opening, 15-16 % of the height (1, 2; ours is a loose box of 11 %), with a hand resting on it. Rajput arches have 7-9 round lobes with points between them, not steps. Above the seated woman 37 % of the field is empty; real ones have clouds with gold hairs, trees, a pavilion or an attendant there (8, 9).

## Pots

The chest of each court stands in `BOWLS` of `engine/media-courts-sitter-2.js`, and every colour of the leaf is dipped there. The Mughal pots are those of Persia (`court-persian.md`, "Pots") with Indian yellow; the Rajput, Pahari and Deccan ones are taken to be the same, because **no analysis of Pahari, Mewar or Basohli leaves was found**. The palettes were rich and are not made poorer here; brushes were finer than our pixel, so fineness is not limited either.

| Pigment | Where and when | Source |
|---|---|---|
| lead white, lamp black, vermilion, red lead, red and yellow ochre, orpiment, lapis lazuli, azurite, malachite and other copper greens, indigo, lac, gold, silver | all courts, all years | S1, S6, S8 |
| Indian yellow, alone; with indigo for a leaf green (Agra) | late 16th to 19th century | S8, S9 |
| Prussian blue; with Indian yellow for a dark green (Rajasthan) | from the late 18th century; the code lets it in at 1780 | S10 |
| emerald green, artificial ultramarine | middle of the 19th century; in the code 1835 and 1845 | S10 |
| chrome yellow | 19th century; in the code 1830, a guess | not known for a court |
| the yellow-green of Mughal and Pahari grounds | orpiment or Indian yellow with indigo, or with a copper green | S8 |

**Gold on cloth.** The borders, sprigs and stripes of a stuff that are thread of gold are painted in shell gold, as are its jewels: a veil among our leaves has bands of it (`2-veil`), and robes of about 1890 from Jaipur are "light blue with an all-over gold design", in opaque watercolour and gold ([V&A O430482](https://collections.vam.ac.uk/item/O430482)). A yellow silk stays a yellow pigment (`gilt` in `BOWLS`, `court-persian.md`).

Mixed: white with everything; yellow with indigo; lac with lapis lazuli or indigo for violet; vermilion with yellow for orange. Pigments mostly lie in single layers (S7), so a shade is a second colour in strokes, not a gradient.

## 4. State of keeping

Red lead and white flake at rules (`5-rules`), gold breaks off along bands and shows white priming (`2-veil`), flesh has a net of .3-1 mm cracks (`3-face`), dark smudges on skin (7), scratches and worm holes, corners chipped, silver turned grey. Bare paper stays L* 92, whites L* 80-87.

**Our found piece is 2 for brightness, 8 for finish.** This is what the new way aims at.
- *Return:* white L* 88-90, b* 4-8; red lead whole at #df5040; all pearls, gold edges and sprigs; clean flesh; clear yellow and green.
- *Go:* losses over .5 mm, stains, blots, scratches across the face, yellow filter, later inscriptions, tears.
- *Stay:* the crack net in flesh and white, 1-2 L*, .5-1 mm; 5-10 brown specks of .1-.3 mm on the leaf, none on the face; gold rubbed on 3-8 % of its area; flakes under .4 mm along rules only, below .3 % of the area; the joint where the picture is set into its margin (a line .1 mm, 4 L*, with a soft lit edge); corners rounded by 1-2 mm; leaf edge toned 2-3 L* over 3 mm.

*Stay* is my proposal, set by eye against 2, 5, 8 and 11.

## Where the evidence is thin

- No published thickness of the paint layers and no gloss in units was found.
- One museum, one way of photographing. All files are sRGB; parts and wholes agree in colour (checked on 2, 3, 12).
- Scales come from printed sizes: 4, 6, 8 and 13 within about 5 %; the printed width of 4 does not fit its photograph.
- Deccan rests on 13 alone. Rajput women are 2 (large) and Pahari 11 (small); none is from 1780 at the size of our picture 2.
- Camera and JPEG noise sits in the .1 mm band and in *hue*: stay slightly under the real numbers there.

## Sources

- S1 Moti Chandra, *The Technique of Mughal Painting*, 1949, pp. 30-47. https://archive.org/details/tva-bok-0018774-the-technique-of-mughal-painting
- S2 Sumahendra, *Miniature Painting Technique*, Jaipur 1990. https://archive.org/details/in.ernet.dli.2015.220140
- S3 Percy Brown, *Indian Painting under the Mughals*, 1924, pp. 183-190. https://archive.org/details/in.ernet.dli.2015.33623
- S4 *An Indian painting workshop led by Shammi Bannu*, V&A Conservation Journal 46, 2004. http://www.vam.ac.uk/content/journals/conservation-journal/issue-46/an-indian-painting-workshop-led-by-shammi-bannu/
- S5 Sialkoti paper used by Pahari artists, *Heritage Science*, 2024. https://www.nature.com/articles/s40494-024-01360-9
- S6 The palette of a Jaipuri workshop of today, *Heritage Science*, 2025. https://www.nature.com/articles/s40494-025-01729-4
- S7 Isacco and Darrah, *Artibus Asiae* 53, 1993, pp. 470-491 (extract only).
- S8 Knipe and others, *Materials and techniques of Islamic manuscripts*, Heritage Science 6:55, 2018 (with leaves of Agra). https://doi.org/10.1186/s40494-018-0217-y
- S9 On Indian yellow from the late 16th to the 19th century, UCL. https://discovery.ucl.ac.uk/id/eprint/10064620/
- S10 *Identifying the pichwai painter's palette*, Smithsonian (cloths of Nathdwara). https://asia.si.edu/whats-on/blog/posts/identifying-the-pichwai-painters-palette (read in summary only)
- Pictures: Cleveland Museum of Art, Open Access (CC0); addresses in the table above and in `docs/references/court_miniature.json`.
