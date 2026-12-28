# East Asia: silk portrait, ink, yamato-e, colour woodblock

Files: silk has a maker of its own, `engine/media-silk_portrait*.js`, described in `docs/craft/silk_portrait.md`; of what follows only the table of options, the hats and the list of works are about it. The workshop `media-atelier-scroll.js` (ink_wash and yamatoe; hats and hair in `media-atelier-silk.js`) draws whole pictures from nothing (with the kit in `media-atelier-0.js`, `-1.js` and `-2.js`). The older makers, which turn the measured sitter into one: `engine/media-east.js` (ink_wash, yamatoe and the shared brush), `engine/media-east-3.js` (how each school builds a figure: proportions, folds, cloth figures), `engine/media-east-5.js` (the composed seated figure of the scrolls). Beside real works: `docs/compared/east.md`. The colour woodblock is a press of its own, `engine/media-ukiyoe*.js`: `docs/craft/ukiyoe.md`. All sitters are invented; no work below is copied. Pictures were looked at small, for material and manner only.

## Who draws, and what can be asked for

The workshops draw unless something is asked for that only the older makers do: `figure: 'bust'`, `seated: false` (the robe as it was measured on the sitter), `canon: 0`, a head turned another way (`view: 'profile'`, `'three_quarter'`, `'front'`, `'given'`), a chosen `spec.background`, a light of another kind (`spec.light` other than window, flat, overcast, skylight and shroud, for instance a candle), or western clothes. `view: 'old'` asks for the older maker by name. `view: 'near'` shows the head and hands of the workshop's picture instead of all of it; avatars and the wide sheet always do.

All of `spec.medium`; what is not said comes from place, year and seed. A word that nobody knows counts as not said. One option changes only what it names: the same person stays in the same place. A `pose` that is not usual for a man, a woman or a child is drawn all the same, with two exceptions in the colour woodblock: under 18 comb becomes letter, and after 1870, when they were put away, swords becomes stand. Pipe and swords leave the hands of anybody under 18, who keeps the pose.

| id | Option | Values | What it does |
|---|---|---|---|
| silk_portrait | `style` | tang, song, ming, qing, joseon, vietnam, japan | the school: its silk, its threads, its pots, its line and its chairs. Whoever wears a Japanese head of hair or cap is painted as in Japan, whatever is said here |
| | `ground` | '#hex' | the colour of the silk |
| | `view` | near, whole | head and breast, or the whole figure from hat to shoes; an upright sheet is whole unless `figure: 'bust'`, a cut of head or bust or a background of one's own is asked for |
| | `pose` | front, turn (on a chair), desk (a table beside it), mat, stand | how a whole figure sits; what the hands do is `spec.hands`: fan, book, letter, knees, hang, folded |
| | `throne` | none, screen, red, gilt | a ruler's seat, only with the front poses (`media-atelier-thrones.js`): screen is Ming, a gold-lined seat before a carved screen with dragons; red is Joseon, a red lacquer throne with dragon finials before a plain silk with a painted mat; gilt is Qing and Vietnam, gold dragons on back and arms. He sits on it square to us, the gown spread over his knees (`media-atelier-rulers.js`); `discs` true or false: dragons in rounds on the gown; on the gilt throne from 1644 a dark blue front with small dragons and clouds in colours instead (`media-atelier-dragonrobe.js`). none also takes the carpet and the stool away |
| ink_wash | `colour` | 0 to 1 | how much of the cloth's own colour lies under the ink; without it a faint stain after 1700, now and then |
| | `ground` | '#hex' | the colour of the paper |
| | `figure` | half, seated, standing | |
| | `pose` | bust (a few strokes of a full brush), bust2, calm, knee, court, staff, rock, pine | |
| yamatoe | `support` | silk, paper | |
| | `ground` | '#hex' | the colour of that silk or paper |
| | `weave` | 0 | no figure woven into the robes |
| | `mist` | true, false | flat fingers of mist across the top and over the near floor; none unless asked for |
| | `size` | .8 to 1.5 | how large the sitter is on the sheet; with `pose: 'tenno'` .8 to 1.12 |
| | `room` | true | blinds, a curtain of state with its cords, and mats with woven edges behind a lady; before 1350 every lady has it |
| | `under` | '#hex' | the lower robe that shows at sleeve and hem |
| | `pose` | tenno (an emperor: one low triangle on bare paper, the wide sheet mounted between silks, `media-atelier-tenno.js`), courtWide (low and broad: how the portrait scrolls of the 14th century seat emperors and courtiers in the round-necked robe, with red or white trousers beside the sleeves), court, courtUp, courtBack, court2, calm, calm2, knee, wings (a warrior off duty); lady, lady2, ladySide, ladyRead | |
| ukiyoe | `style` | ukiyoe, meiji, nianhua | the pots and the sheet of that time, whatever the sitter's year |
| | `ground` | mica (dark, it glitters), lightmica, yellow, grey, paper | one block behind the figure; paper is none, and no sky either |
| | `pattern` | 0 to 4 | figure of the robe: none, stripes, dots, checks, roundels |
| | `cartouche` | true, false | the narrow label in the corner |
| | `margin` | true, false | the bare edge of the sheet round the design |
| | `big` | true, false | true: the large head and shoulders cut by the edge (okubi, from 1791); false: down to the waist. Two in five are large if nobody says |
| | `pose` | quiet, mirror, letter, fan, comb, tea, sleeve, write, pipe, cross, chin, book, ball, swords; stand, look, floor, umbrella (whole figures, in a kimono; other dress gets the half figure). Under 18: no comb, pipe or swords | |

**What is on the head** is what the clothes of the sitter (`spec.wear`) put there, in silk, ink and yamato-e alike. A cap of standing (a scholar's, an official's, a gat, an eboshi) comes only with them. Everybody else wears his own headcloth, band, straw or felt hat, round or pointed cap, in the colour it has there, or his own hair: a knot on the crown, a shaven brow with the tail folded forward or hanging as a queue, long down the back, or short. The ladies of yamato-e are the exception: their layered robes and their loose hair to the floor belong to the tradition and go together. In ink and yamato-e the robe of the court (`pose: 'court'` and its kin) comes by lot only to who has the cap for it. Asked for by name it brings that cap with it, in yamato-e always and in ink for who wears the hair as in Japan. Four things a woman may have are not drawn, and she is shown in her own hair: the coat worn over the head in Korea, the open veil of Samarkand or Manila, the tall column of the Mongols and the frame of pearls of Lhasa. A turban, of Vietnam or of anywhere else, is drawn as a low black cap. The colour woodblock keeps to the heads of its own fashion.

**Under the collar.** Everybody under 18 wears one more collar inside, closed at the throat. In the colour woodblock it is a printed under-collar that comes from behind the neck, crosses at the throat and runs on under the white one.

## What was looked at

All images: Cleveland Museum of Art, open access (`https://clevelandart.org/art/<number>`), unless noted.

| Object | Date | Support, size | Taken from it |
|---|---|---|---|
| Portrait of an Official, 1982.35 | China, 1600s-1700s | ink and colour on silk, 150.4 x 94.6 cm | dark grey-brown silk, vermilion robe with folds in a deeper tone of the robe itself, flat black gauze hat with one paler inner line, soft terracotta round eyes and nose, beard hair by hair over a thin wash, white collar a little worn |
| Portrait of a Song priest, 1974.29 | China | silk, 92.4 x 40.5 cm | very dark silk, line and little else |
| Portrait of An Qi, 1971.17 | China, 1715 | ink and colour on paper | tinted face on paper, dry small brush in the face, looser brush in the robe |
| Portrait of an Official, 1999.45 | Korea, early 1800s | ink and colour on silk, 147.7 x 76.4 cm | golden ochre silk, thin brown contour, one side line for the nose, robe lines in a deeper tone of the cloth, moire in the hat wings |
| Cho Hyun-myeong, album leaf, 1999.15.1 | Korea, 1800s | ink and colour on silk, 35.6 x 27.3 cm | open tabby weave seen through thin colour, brown-red flesh line, dark upper lid and fine lower lid, cream eye white, lips with a dark parting, white beard in fine strokes, ear drawn with two inner lines |
| Portrait of the Imperial Bodyguard Zhanyinbao, Metropolitan Museum 1986.206 (record only) | China, 1760 | ink and colour on silk, 188.6 x 95.1 cm | size; plain silk ground; face modelled softly by painters who knew the Jesuits' manner |
| Unknown ancestor painting; Portrait of Dương Lâm; Portrait of Mrs. Phạm Thị Tám (Wikimedia Commons) | Vietnam, 1700s-1900 | colour on silk or paper | blue pigment ground, opaque green and red robes, pale face |
| Portrait Study of Seigen, 1982.55 | Japan, 1300s | ink and slight colour on paper, 25.5 x 40.9 cm | bold ink in the robe, small brush in the face, a breath of flesh colour, grey stubble as wash, orange-red lips |
| Ozora Buzaemon, 1980.177 | Japan, 1827 | ink and colour on paper | grey washes with visible rims, black collar, soft ochre face, outline that swells |
| Thirty-Six Poetic Immortals, 1985.88 | Japan, 1300s-1400s | ink on paper | even wire line, angular court cloth |
| Two samurai officials, 1999.89.1 and 1999.89.2 | Japan, 1776 | silk, 96.5 x 38.3 and 35.5 cm | plain brown silk, flat robes with thin even lines, quiet individual face |
| Sketch model, 1916.932; portraits 1985.254, 1985.276 | Japan | paper, silk | several searching lines for one contour |
| Utamaro, Flirtatious Type, 1930.218 | Japan, c. 1793 | colour woodblock with mica, 36.9 x 25.4 cm | grey mica ground, large head, dark red |
| Utamaro, Takigawa of the Ogiya, 1930.219 | Japan, c. 1798 | colour woodblock, 33 x 22.3 cm | face is bare paper, solid black hair with combed lines cut light, hairline in single strokes, heavy upper lid, small lips |
| Sharaku, 1974.78 and 1930.205 | Japan, 1794 | colour woodblock, dark mica | face lines much finer than robe lines, worn mica |
| Kunisada, 1985.332, 1985.333, 1916.1131, 1930.201 | Japan, 1810s on | colour woodblock | thick swelling outlines on cloth, thin on flesh |
| Memorial portrait, 1977.68 | Japan, c. 1838 | colour woodblock | Prussian blue, plain ground |
| Chasing Fireflies, 2017.73; Toshikata, 2017.74 | Japan, 1890s | colour woodblock | cream margin and black border line, blue-grey night wiped into the block, background people printed as plain grey shapes: the craft's own shadow figures; loud aniline colours |
| Qianlong Emperor and Twelve Consorts, 1969.31 | China, 1736-70s | handscroll, ink and colour on silk, 53.8 cm high | straw-coloured silk with soft round stains; the cheek turns away in a very faint grey-pink with no dark rim |
| Kakinomoto no Hitomaro, 1977.203 | Japan, early 1300s | ink and colour on silk, 107.6 x 39 cm | brown silk with worn cross threads and small stains, thin even lines in a deep tone of the robe, a full beard as one dark body with hairs at its edge |
| Utamaro, Net Fishing at Night, 1916.1116.c | Japan, c. 1800 | colour woodblock, 38.4 x 25.4 cm | how a printer makes night: grey wiped over the air, black at the top edge, figures still in their own colours |
| Gusu Beauties, Spring, 2025.48 | China (Suzhou), 1736-95 | colour woodblock, 111 x 60.2 cm | brown-grey paper, flat red, blue-grey and green, white faces, fine line |

Working order of Korean silk portraits: Journal of Korean Art and Archaeology 5 (2011), pp. 38-57, https://ijkaa.org/v.5/0/38/99 (charcoal, ink outline, colour from the back of the silk, washes or many fine strokes from the front, lead white behind the eye white, pupils last).

## How each is made here

**In the workshops.** Ink: a figure of few shapes, one wash that misses its lines by a hair and strokes of a full brush that break where it ran dry; some robes black with the folds left open; a stone, a pine, a poem and a seal. Yamato-e: flat ground stones with a thin even line, court cloth in angular folds, ladies in layer over layer with the hair down to the floor.

**In the older makers**, all that follows.

**The figure first.** `study` hands the measured picture to `SI.eastHand.bend`, which lays it out anew in the proportions of the school (`FORM` in both files: length and width of the face, slope and width of the shoulders, length of the neck, lean, size and place on the sheet). Everything asked of the studio later (`B.project`, strands, marks, the backdrop) goes through the same map. `calm`, `hairline` and `cords` then give cloth, hair and strings the edges a brush would give them. Eyes are written anew in the shape of the school (`slender`), the nose of a turned head is one line (`profile`), the ear is composed (`EAR`).

**silk_portrait**: `docs/craft/silk_portrait.md`.
Pigments behind the limits of colour: vermilion, red earth, lac, azurite, malachite, indigo, orpiment, ochre, lead white, soot ink.

**ink_wash**: paper with long bast fibres and mould lines. Every layer is transparent and adds up in optical density. Grey comes from how dark the cloth is, hue is a thin stain (`colour`; without it little before 1700, more after 1880). Washes miss their lines by a hair and gather at the rim. The width of the brush is the painter's own; most dark robes are a thin grey with black lines on it, about a fifth (before 1650 nearly half) are laid in black with lines left open. Robe lines are pressed and lifted, darker where the brush was full, and break where it ran dry; a second wash lies along the folds with an edge of its own; the face is a small brush in thin ink. The colour behind the sitter is three flat washes, each with its own rim, and no bristle marks.

**yamatoe**: silk or paper, ground stones with their own grain (azurite, malachite, vermilion, shell white), colour stopping a hair short of the line, court cloth straightened to angular folds, woven figures tone on tone, some of them great roundels, the face found with several hair-fine passes. Banks of mist by chance after 1330: two to four thin flat fingers with a fine edge. Small losses of pigment, never in the face.

**ukiyoe**, without a style by dress and year (a queue, or a robe closed at the side after 1600, gives nianhua; from 1870 meiji; otherwise ukiyoe). The medium cannot know the country, so a Chinese or Vietnamese sitter should be given a style by whoever plans the picture. How the blocks are cut, rubbed and laid, the hands, poses and grounds: `docs/craft/ukiyoe.md`. Labels and signatures are strokes that are no letters.

## Shared by all four

- **Beard.** The studio is rendered once more without the beard, so clothes and jaw below it are known and nothing is guessed. A dense beard is a body of colour with hairs on top; a few long hairs are only hairs. This second look costs about half a second on a busy Mac, and only for bearded sitters.
- **Neck and shoulder.** The jaw line stops where the jaw does; a bare shoulder is one skin with the neck.
- **Parting.** The bare strip the studio shows between combed hair goes to the hair; its middle, smoothed, is drawn again as one hairline (`parted`).
- **Dark skin.** Lips are never much lighter than the skin and keep its warmth; rouge is scaled down; skin is painted a few pixels under the hair, so no ground shines through at the hairline. Tested with #744e39 and #52372d.
- **Folds.** Contours take a deep tone of the cloth they lie on, light lines on dark cloth. Long folds hang from shoulder, armpit and elbow; short gaps in a line are joined.
- **Age.** Cut clouds of brown stretched along the warp, a few creases and stains. Losses never touch the face.
- **Dusk, backlight, candle.** One thin transparent wash over the finished drawing: the features stay visible. Coloured light colours flesh less than half as much as cloth.

## Withholding a face

In the workshops face, neck and hands take one flat dark tone, the same for every skin, and no feature is drawn; hair, hats and clothes keep theirs. The rest of this part is about the older makers.

None of these crafts knew cast shadow, so nothing is lit from the side. The head must be read as a head in a dim room, not as a hole. Measured L* (median): face about 30 (26 to 40, lighter where the form turns to the lamp), hair 16 to 21, hats between the two, ground 50 to 60 and darker near the sitter. Cloth keeps its hue as it comes out of the shade.
- Ink: one even wash, pooled a little only at the outline, no tide marks inside the head; the paper round the sitter is washed grey, the outline is paper left bare.
- Yamato-e: a dark glaze, an outline the colour of cut gold, pale mist behind the figure, as clouds open and close a scene in a hand scroll.
- Woodblock: a second grey block over the face, darkest in the middle and wiped out towards hair and collar; skin in half-tone. The silhouette is a shadow on a paper screen.
The line of light is taken from the outline of the whole sitter, so it never crosses the inside of the figure; it tapers and follows the two lamps.
Skin is first brought to one neutral tone, so the shade is the same for every sitter. No line of a feature is drawn. A beard is left out where it lies on the face, so that it cannot tell where the mouth is, and comes out of the shade little by little below the chin, with no upper edge.

## Time

One medium alone, after the studio, 25 December 2026. Never measured on a quiet Mac.
- Load about 300: 1.1 to 3.2 s without a beard, 1.9 to 3.6 s with a full beard, one peak of 4.2 s.
- Beside the first version, same sitters in turn at load 450, best of four: silk and ink 0.97 to 1.15 times, yamato-e 1.03 to 1.18 times.
- By the profiler (load about 100): 1.0 to 1.1 s without a beard, 1.6 s with one. The most goes to the medium's own pixel loop, blurring, and changing between RGB and Lab.
`SI.eastTimes = true` prints it.
