# Skin

What the studio's skin is made of, before any technique: the numbers, where they are from, and how each is laid. The code is `engine/skin-base.js` (surface and light) and `engine/skin-down.js` (hair on the body); `engine/face.js`, `chest.js` and `hand.js` give every point its base colour as before. No photograph is in the library: the regional colours, grain and gloss are averages measured on portraits (Colour, below), the rest is arithmetic from the numbers below. (The form of the head under it is measured: `docs/GROWTH.md`.)

Two rules hold it together. **The mean stays**: over cheek, brow, throat and arm the colour is `spec.skin.col` within some 3 in a hundred, as it was; the maps only wander round it (what clothes cover is as light, but a little less red: Colour). **It fades by itself**: relief and spots have their true size in millimetres, and where a pixel is larger than they are nothing is left of them but their mean.

## Who gets it
Crafts that average (oil, panel, miniature, encaustic, fresco, pastel, chalks, charcoal, crayon, pencil, red chalk, gouache, wash) and the studio itself: `SI.dermis.fine(medium)` is 1. Prints, mosaics, vases, reliefs, book painting and all flat styles get the plain skin of before (0): a pore must not become a line there, nor a mole a shadow. Three things they get too, because they had them before: areolas and chest hair on a bare chest, and freckles where somebody has many. Hair of the head that is clipped short is made of the same threads and goes on as it was: only what carries `mat.lies` is hair of the body.
A face that is withheld (`light.hide`) has no spots either.

## Colour

The resting head carries a smooth map of broad colour differences. It moves with the skin as an expression changes. In `engine/skin.js` each region changes the red–green and yellow–blue components of CIELAB while keeping luminance fixed. A single limit on the three channels keeps their proportions when a strong adjustment would exhaust one pigment. The map fades out at the throat, the lips and inside the nostrils.

The measurements come from three views of 88 adults of the [Face Research Lab London Set](https://doi.org/10.6084/m9.figshare.5047666) by Lisa DeBruine and Benedict Jones ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Each sitter's median colour difference was removed first. Within each region the direction of greatest variation gives one control in standard deviations, from −2.5 to 2.5. The eight controls in `skin` are `foreheadTint`, `socketTint`, `underEyeTint`, `noseTint`, `cheekTint`, `mouthTint`, `jawTint` and `earTint`. Zero gives the average for the skin tone and sex. The measurements cover ages 18 through 54. The same adult keeps these variations across media and into later life. After 54 the planner holds the underlying complexion at the last measured age. Skin ageing continues on top of it.

Other settings work by place too. `foreheadTone`, `outerForeheadTone`, `noseTone`, `cheekTone` and `chinTone` make a region darker or lighter. `chestTone` and `chestRed` do so for the throat and upper chest. `faceTan` is how much the face, ears and neck tan, with less colour under the jaw and none below the collar, and `fields` is a map of soft shifts of colour. In photographs the settings that end in `Grain` and `Shine` change texture and gloss by place. [Settings](SETTINGS.md) lists them all.

In photographs, `skin.fineGrain` varies the fine relief and pigment across the face. `skin.oilBreakup` changes the variation in gloss within each area, and `skin.throatGrain` varies the texture under the chin. All three take −1 to 1 with 0 as the starting point. The planner draws them together and keeps them through adult life. `skin.faceDown` controls the sparse hairs projecting from the jaw and neck on a scale of 0 to 1, starting at 0.5. Zero removes them.

**Around the eyes.** In photographs, `skin.lidDetail` controls the thin wash of colour and sheen between the lashes and the fold, and the cooler hollow under the lower lid. It follows the lids as they move. Start at 1. At 0 the socket and under-eye tints remain. At 2 the detail is strongest.

**Pigment and flush.** Use `skin.mottle` from −1 to 1 to quiet or strengthen broad patches on the cheeks, chin and forehead. Leave it at 0 for the usual variation. Pore size stays the same. A flush spreads from the small vessels across the cheek, with touches on the nose and chin. Its position and strength vary with the sitter.

The regional adjustments come from measuring ten areas on 88 frontal portraits. Differences of Gaussian smoothings cover scales of 0.3 to 10 mm at 3.28 pixels per mm. At the smallest scale one pixel includes many small features, so contrast there measures grain in the image. A bright patch can include both surface reflection and the light on the underlying form.

| What | Numbers | From |
|---|---|---|
| Pigment and blood change a colour each in its own way: the logarithm of red, green and blue falls by (.62, 1.12, 1.70) per step of pigment on fair skin, (.85, 1.07, 1.20) on very dark; by (.22, 1.32, 1.15) and (.60, 1.40, 1.30) per step of blood. So a flush is red on fair skin and deep and warm on dark | `tools/skin-optics.cjs` works it out for six skins | two layers after Jacques 2013 (melanin, scattering of the dermis), diffuse reflectance of Jensen et al. 2001, haemoglobin spectra collected by S. Prahl (omlc.org), eyes after Wyman et al. 2013 |
| Places beside the cheek: brow a little darker (pigment), back of the hand darker, inner arm and what clothes cover with less blood and as light. Measured, a covered place has some 6 less in a\* than a cheek; here it is 1.6, a compromise with the rule that the mean stays | mean L\*a\*b\* of 960 people, four groups: cheek 59.6/11.8/14.6, brow 59.2/11.6/15.1, back of the hand 60.1/7.4/14.7, inner arm 63.0/5.6/14.0 (Caucasian); the others alike | Xiao et al. 2017, Skin Research and Technology 23:21 |
| Dark skin, where a fair one is rosy, is darker and lighter by place: darker lids and under the eyes, temples, round the mouth, at the hairline and the sides of the neck; lighter in the middle of the face; lips brown at the edge and rose within | 2 to 5 in L\* against the cheek | by eye, after dermatologists' accounts of facial tone (periorbital and perioral darkening); no table of numbers was found |
| Palms, sides of the fingers and web of the thumb of a dark hand are light, with an uneven border; nail beds are rose on every hand, with a paler half moon and a free edge like horn | | anatomy; amounts by eye |
| Uneven tone: blood in patches of a centimetre and of a few millimetres (about 1 in a\*), pigment in patches of one to two centimetres (about 1 in L\*), more with sun and years, a third less on the trunk. The patches are made of slopes, not of heights, and bent: they show no squares | spread of single readings round the means above | Xiao et al. 2017 |
| Darker and redder: elbows, knees, knuckles, armpits, more so on dark skin; outer side of the arm against the inner | by eye, from the direction of the measurements | |
| What the sun has not seen: under a shirt with an open neck and short sleeves the skin is paler (`skin.sun`); throat, forearms and hands keep the colour of the face, so nothing ends at the jaw | at the end of the slider green is 1.6 times as bright on fair skin, 1.35 times on dark | by eye |

## Relief
| What | Numbers | From |
|---|---|---|
| Wide pores | up to 60 in a square centimetre of nose and inner cheek that one sees, .22 to .7 mm across, by far the most of them small, gathered in groups, larger with age; most on nose, inner cheeks, chin and brow, none on lips, lids, palms and nails | Flament et al. 2015 (visible pores over .25 mm in five peoples: 10 to 90 in a square centimetre, .06 to .37 mm²) |
| Fine mouths of hairs | some 300 in a square centimetre of face, far fewer on the body | order of size after Otberg et al. 2004 |
| Net of fine lines | furrows half a millimetre apart in three directions that cross, wider ones every 1.3 to 2 mm, each wandering and ending; between them the skin is flat. Strongest on hands, wrist, throat, knuckles, elbows | anatomy atlases |
| Folds of the years | from the late forties on: two crossing families that run across the limb and round the throat, 2 to 3 mm apart, on arm, wrist, back of the hand, elbow, lids and jaw; across the joints of the fingers uneven folds some 2.5 mm apart at every age | by eye, from atlases of old skin |

Pores, lines, folds and patches lie in four small tiles made once for everybody on the graphics card, laid on from three sides of the standard body (the folds in the frame of the limb), each side of the body its own: left and right are no mirror. Their smaller copies end level, so there is neither noise nor moiré. Every place on a hand is told by its place on the arm, so the wrist has no seam in colour or relief; what only a hand has begins beyond it. A spot is measured on the sitter, not on the standard body: where a jaw or a chest is drawn out it stays round.

## Light
| What | Numbers | From |
|---|---|---|
| Light comes out again beside the place where it went in: red wanders 1.7 mm, green .8, blue .5; .74, .52 and .40 of it does | one bell for each colour instead of six; widths after d'Eon and Luebke 2007, mean free paths checked against Weyrich | d'Eon and Luebke 2007; Weyrich et al. 2006 |
| Round a corner into the shade, red goes further than blue | wrap .235, .165, .140, each divided so that the lit cheek keeps its brightness and hue within 2 in a hundred | the idea of Penner 2010, without his table |
| Two glosses: broad (the skin) and narrow (oil on it); strongest on nose, brow, lids and lips, weak on the areolas and in the palm; oil lies in grains of a millimetre, broken by every pore and furrow | roughness .23 to .32, smallest on the nose; reflectance .18 to .30 in Weyrich's formula, which has no fourth part before the distribution: that is .7 to 1.2 of the physical gloss, and here it is that | Weyrich et al. 2006 |
| On dark skin the same oil throws back more than all that comes out of the skin | brightest hundredth of a brow against its middle on the darkest of six skins: 4.1 in sun, 2.2 by a window, 1.8 under a glass roof; on the fairest 1.4, 1.3, 1.4. In photographs of dark skin in sun it is 3 to 4 | `tools/skin-mean.cjs --gloss`; photographs looked at, none kept |
| Down at the edge of cheek and arm: a faint light where one looks along the skin, more on women and children | | Koenderink and Pont 2003 |

In a picture of a hand or an eye one pixel is a tenth of a millimetre or less, and the forty lamps of a window would throw their shadows side by side like cut paper. There every pixel looks for its shadow beside itself, the farther the farther off what throws it, and the shadow pictures reach beyond the piece that is seen (`engine/scene.js`).

## Spots
Balls are strewn through the space of the standard body, one at most in a cell; where the skin cuts a ball there is a spot. So no two are alike, none stand in rows, and they stay in their place in every pose and step.
| What | How many | From |
|---|---|---|
| Moles and beauty marks (on the face by a layer of their own: at the middle of the slider mostly none to three, at the end 3 to 11) | on the whole body .5 at two years, 6 at ten, 22 at twenty, 27 at thirty, then fewer, 6 at eighty; a fifth of that on very dark skin; people differ by a factor of two. 1.3 to 5 mm, brown of all depths, a third of the larger ones raised | MacKie et al. 1985 (2 to 3 in the first ten years, 18 and 23 in the second, 22 and 33 in the third for men and women) |
| Spots of age | back of the hand, forearm, shoulder, upper chest, from fifty on (`skin.spots`): many faint ones of 1 to 3 mm, some larger to 9 mm with a ragged edge, in groups, from ochre to brown | by eye |
| Red points | trunk, from about thirty, .6 to 2 mm | |
| Pale old scars | a few on hands and arms of grown people | |
| Veins | temple, inner wrist, forearm, back of an old hand; red is weakened most, so they look blue-green on fair skin and hardly show on dark | |

## Areolas
Only where `SI.bareChest` allows a bare chest; nobody under eighteen. A man's is 27 mm across, the nipple 7 (Yue et al. 2018: 26.6 mm in the mean; Beckenstein et al. 1996), a woman's near 38 mm, the nipple 12 (measured means lie about 40 and 13), a little larger with weight. The colour goes from rose on fair skin to deep brown on dark, deeper in women who may have borne children. They are laid out in true millimetres round the point where the nipple is on this very sitter, as he stands, so neither a broad nor an old, sagging chest draws them into a drop. Their edge is soft and uneven, the grain finely wrinkled with a few small bumps; they shine less than the skin round them. The breast itself has no word and no slider.

## Hair on the body
Real threads, grown on the finished sitter: chest and belly line (`skin.chestHair`), forearms, backs of hands and fingers, shins (`skin.bodyHair`). They lie in the streams hair has: from the chest to the breast bone, on the forearm to the side of the little finger, on the shin outwards and down. .05 to .1 mm thick, 1.3 to 3.3 cm long on the chest, 1 to 1.6 on the arm; white ones by age. They are drawn as colour in the skin, so the skin under them keeps its place, direction and material for whoever reads the measurements. Women have light down on the forearms, children nothing that is seen. Tight hair grows in tufts of four, each hair an open curl that lies close and tightens to its end. The body greys years after the head and never wholly; a white hair is clear and takes much of the tone of the skin under it. At the end of the slider a woman has the hair of a man. The planner gives men less where little beard grows. The roots are sown once for each sitter and only stood up anew in each pose.

## Words
`skin.pores`, `nevi`, `blood` stand at .5 for what is usual; `spots`, `vessels`, `sun`, `bodyHair`, `chestHair` go from 0 to 1; `areolaTone`, `areolaSize`, `areolaForm` from -1 to 1 (form: flat to raised; everybody has his own, a few are flat and very few turned in). What is not said follows from age, sex, skin, weather and seed. Sliders: `world/shapes.cjs`, group Skin; what lies under clothes (areolas, the edge of the sun) is offered only to who stands with a bare chest. A chosen mark, a tattoo, a scar, paint and make-up lie on and in this skin as before.

## Measuring
`test/skin.test.cjs` holds the rules without a browser, `test/skin-look.test.cjs` measures the pictures: mean colour, gloss, wrist, left against right, moles counted. `tools/skin-mean.cjs` prints the numbers in full: `--means`, `--places` (L\*a\*b\* by place), `--gloss`, `--wrist` (hand against arm where one lies over the other: under .2 in L\*a\*b\* on six skins), `--time`. A dressed sitter takes as long as before; a bare chest with its hair some 25 ms more, 3 to 7 in a hundred of what it takes to build and draw him. The four tiles hold 4.3 MB on the card after a rest, and nothing after a full one.

Numbers with a name and a year were taken from the papers' own abstracts, tables or figures; Otberg, Beckenstein and MacKie partly as later papers cite them. "By eye" means nobody measured it for us.
