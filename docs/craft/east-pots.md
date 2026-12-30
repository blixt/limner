# The pots of East Asia: silk, ink, the painted scrolls of Japan

What these painters had to paint with, by place and time, and what `engine/media-east-pots.js` (`SI.pots.of.silk_portrait`, `ink_wash`, `yamatoe` in the file of each hand) makes of it. The prints have their own list in `docs/craft/ukiyoe.md`, "The pots". Who sits is not changed by any of it: a chest decides which blue, never whether the coat is there.

How it is known: the pigments were found in the pictures themselves, by X-ray fluorescence, Raman, reflectance and microscopy. Where nobody has looked, this note says so.

## China

| Pigment | Where and when | Source |
|---|---|---|
| lead white | everywhere, in the faces too | 1 |
| cinnabar, lac, iron reds | from Song on; cochineal from the 18th century; red lead in few pictures | 1 |
| gamboge, iron yellow | gamboge from Yuan on; realgar and pararealgar, the yellow it turns into, on portraits (the pot `orpiment` stands for both yellows) | 1 |
| malachite, azurite, indigo | everywhere | 1 |
| orpiment, atacamite, ultramarine | on the walls and banners of Dunhuang, not on the scrolls that were studied | 1 |
| smalt | on some portraits, 17th to 19th century | 1 |
| Prussian blue | mainly 19th century | 1 |
| artificial ultramarine, emerald green | from the middle of the 19th century | 1 |

Mixed: purple is lac with indigo, green washes are gamboge with indigo, thin dyes go over the stones. Flesh is lead white with lac or ochre (1). Portraits were also painted from the back of the silk (2). So `SI.pots.of.silk_portrait` is rich: nearly every colour a sitter wears is there, a little less loud. What is not there is a bright orange that is no earth, a glowing green before the 19th century, a violet of aniline, a grass green that is neither stone nor gamboge and indigo.

## Korea

Portraits and albums of Joseon (3, 4, 5): lead white, faces included, or white clay; cinnabar and red lead, one over the other or mixed; red clay on hats; sappanwood pink over lead white; gamboge; malachite with a dye over it; azurite with lead white, or indigo; purple of indigo and cochineal; gold powder. The face is laid from the back of the silk and drawn from the front (2).

## Japan

| Pigment | When | Source |
|---|---|---|
| lead white | until Muromachi | 6 |
| shell white (gofun) | from somewhere between Muromachi and early Edo; the engine changes in 1550 | 6 |
| vermilion, red lead, burnt iron red, brown earth, lac or cochineal | throughout | 7, 8 |
| yellow ochre | rare | 7, 8 |
| an organic yellow, probably gamboge; orpiment from the 18th century | | 7 |
| malachite, azurite, indigo | throughout; paler by finer grinding or with white | 7, 8 |
| smalt and other copper greens | from the late 17th century | 7 |
| Prussian blue | late 18th and 19th century | 7 |
| artificial ultramarine; emerald green (found once) | 19th century | 7 |
| ground glass (shin-iwa) in blue, green and violet | only after 1868 | 7 |
| gold, silver, also over red lead | throughout | 8 |

The stones lie opaque and flat, a green or a blue beside the other and not rubbed into it. Shading is a second flat of a deeper tone at the most. That is `yamatoe`; the school `japan` of the silk portrait has the same bowls with more mixing in the flesh.

## Ink on paper

Soot is predominant in every picture. Over it lie colours, and those that do not cover the paper are what makes the hand: of 185 Chinese paintings other than portraits, 152 had indigo and 108 azurite; of 76 whose reds were separated by chromatography, 60 had lac (1, tables 3.2 and 2.2). Lac was laid straight on the paper as a thin wash, in Hua Yan's *Birds and Flowers* of 1747 and in Li Shan's *Radishes* of the 1730s or 40s, there once alone, for a red radish, and once with indigo, for a purple one (1). Lac with indigo was found 28 times (1, table 2.3), green of rattan yellow with indigo is in the manuals as in the pictures. Scholars used all this sparingly.

So the bowls are soot, indigo, lac, red ochre and rattan yellow, each as one thin wash or as wash upon wash, with ink or with each other. A red jumper is lac, a plum one lac with indigo, an orange turban lac with rattan yellow, a green coat rattan yellow with indigo. The stones are left out: azurite, malachite and vermilion were used on paper too, but they cover, and with them it would be the silk hand again. So a vermilion robe comes out as a duller red, a bright blue one as indigo. White is the paper. A pale undyed cloth keeps its little colour in the wash and is shaded with ink. Flesh is thin ochre, mixed as deep as the skin is; fair and red hair ochre with rattan yellow and ink; all other hair ink. `medium.colour: 0` takes the colours away and leaves soot. The seal is cinnabar paste, and that red is on nothing else.

It was otherwise until December 2026: three pale colours, and a red coat a tone of ink. The two rules, few pots and nobody in other clothes, could not both be kept with that: red jumper, plum cardigan, blue jacket and brown fur were all charcoal, and undyed linen had the colour of a hand.

## How fine

- **Silk.** A hair of .2 mm, a line on a face of .30 to .36 mm (`docs/craft/silk_portrait.md`); the threads of the silk stand 15 to 38 to the centimetre and end what a brush can do. Woven patterns were painted, one by one, as flat figures: kept. The weave of a wool, the pile of a fur or a knit were nobody's subject: the cloth is read over the breadth of a thread or two and becomes its few colours (`E.deal`, `parts`).
- **Scrolls of Japan.** Flat stone colour has an edge and no gradient; the figures of a robe lie on it as flats. A skin is one flat too, with the features as lines on it: hollows, warm cheeks and the soft shadow of hair on a breast are taken out, and what is his, a mole, a scar, a birthmark, stays as a second flat (`FLAT`). The edge of a beard is an edge (`ROOTS`). The line is one even wire. Nothing shines but leaf.
- **Ink.** The brush gives a wash with a dry rim, tones that run into each other while wet, a dry stroke. No small pattern: a cloth has at most three tones. A colour is a wash and lets the paper through.
- **What stands behind** is flat as well (`E.sheet`): a wall is one colour with its bands, a landscape is hills of green and blue stone behind each other (`E.hills`), never the haze of a photograph. On ink it is a wash.

## In the code

`E.deal(V, chest)` reads each cloth as its few colours, deals all cloths of the sitter among the pots together, so that two that differ stay two and the darker stays the darker, and lays them flat. `V.mixed` and `V.pot` do the same for anything else that needs a colour, such as the light line on a black cloth, and `V.eye` for an iris, rubbed from two bowls until it is as blue, green or brown as his. `E.held` looks at the finished sheet on the graphics card and brings back what a wash or a painted mark has carried further than six steps of Lab beside the chest. Metal is laid as leaf and only on what is of metal; the paste of the seal only on the seal.

`node tools/pots.cjs silk_portrait --deal '#2f4d86,#3d6b45' --year 1700 --style ming` shows a chest and what it makes of a cloth.

## Not known

- Vietnam and Ryukyu: no analysis of an old portrait was found. Vietnam gets the bowls of China; the engine has no school of Ryukyu, who asks for it gets the nearest one by year and dress.
- What exactly the first scrolls of Genji were painted with, beyond four kinds of white: only the abstract was read.
- Shin-iwa violet: when it was first sold. It is let in from 1925.
- What the reds and purples are in the robes of the figure painters of Shanghai in the 19th century: no analysis was found. That they are lac is a guess from the albums named above; cochineal was in use by then as well.
- How many bowls a painter had out for one picture. Twelve for the scrolls and seven on ink are my reading of the pictures in the references.

## Sources

1. B. McCarthy, J. Giaccai (eds.), *Scientific Studies of Pigments in Chinese Paintings*, 2021: https://repository.si.edu/handle/10088/111861
2. Lee Soomi on Korean portraits, 2011: https://www.ijkaa.org/v.5/0/38/99
3. Portrait of Yu Eon-ho, 1787: https://doi.org/10.12654/JCS.2016.32.1.09
4. Portrait of Sim Huisu: https://koreascience.kr/article/JAKO201607457888494.pdf
5. An album of the 18th century: https://www.ijkaa.org/v.19/0/30/171
6. N. Hayakawa on the whites of Japanese painting: https://www.nabunken.go.jp/fukyu/docs/20230304_youshi.pdf
7. E. W. FitzHugh, J. Winter, M. Leona, *Pigments in Later Japanese Paintings*, 2003: https://asia.si.edu/wp-content/uploads/2023/04/Fitzhugh-Pigments-in-later-Japanese-Paintings.pdf
8. The scrolls of Shigisan: https://www.tobunken.go.jp/ccr/pdf/57/5707.pdf ; a scroll of the Jizo: https://www.nature.com/articles/s40494-021-00497-1 ; screens of the foreigners: https://analyticalsciencejournals.onlinelibrary.wiley.com/doi/10.1002/jrs.2652
