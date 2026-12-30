# East Asia: silk portrait, ink, yamato-e, colour woodblock

Whoever sits is drawn as he is: his own features, skin, hair and beard, and every garment and jewel with its figure. Its colour is the nearest that the painters or printers of that place and year had: `docs/craft/east-pots.md` and, for the prints, `docs/craft/ukiyoe.md`, "The pots". Silk, ink and yamato-e are three hands on one likeness. What lies on the sheet is worked out once in `engine/media-east-0.js` (`SI.east`: skin, hair by its colours, cloth with its patterns, eyes, lips, beard and brows hair by hair, every line) from the measured sitter (`SI.study`); the hand is in `engine/media-silk_portrait.js` (silk) and `engine/media-east.js` (ink_wash, yamatoe). Two pattern books of whole figures stand beside them: silk's own (`engine/media-silk_portrait-*.js`, `docs/craft/silk_portrait.md`) and `media-atelier-scroll.js` for ink and yamato-e (with the emperor of `media-atelier-tenno.js`, the armour of `media-atelier-armour*.js`, hats in `media-atelier-silk.js` and the kit in `media-atelier-0.js`, `-1.js` and `-2.js`). Beside real works: `docs/compared/east.md`. The colour woodblock is a press of its own, `engine/media-ukiyoe*.js`: `docs/craft/ukiyoe.md`. All sitters are invented; no work below is copied. Pictures were looked at small, for material and manner only.

## Who draws, and what can be asked for

**The measured sitter, nearly always.** Without a word from the user everybody is drawn from the studio, near: the head is a quarter to a half of the height.

**The pattern books, for those they were made for.** A book opens only if somebody asks for a whole figure and wears what its pages show, to the last piece. One function decides for each: `SI.silk.able` (with `SI.silk.asked`) in `media-silk_portrait-worn.js`, and `SI.atelier.east.opens` in `media-atelier-scroll.js`. Both ask first whether the sitter is one the brush of the book can show at all (`SI.east.plainly`: dark straight hair, dark eyes, no paint, tattoo, scar, piercing or freckles), then look at every piece of clothing, hat, jewel and beard by itself. One thing more than the book knows, and it stays shut. Then the measured sitter is drawn and nothing is said about it. Who passes keeps his own skin, hair colour, cloth, trims and hat, and on silk his own face, measured. A chosen `spec.background` or a light of a room keeps the books shut too.

All of `spec.medium`; what is not said comes from place, year and seed. A word that nobody knows counts as not said. One option changes only what it names: the same person stays in the same place. A `pose` that is not usual for a man or a woman is drawn all the same, with one exception in the colour woodblock: after 1870, when they were put away, there are no swords and the arms rest. The poses of the woodblock are those of its pattern book, so they only move somebody who is in it; children never are, and everybody else keeps the pose and the hands of the sitter.

| id | Option | Values | What it does |
|---|---|---|---|
| silk_portrait | `style` | tang, song, ming, qing, joseon, vietnam, japan | the school: its silk, its threads, its pots, its line and its chairs. Whoever wears a Japanese head of hair or cap is painted as in Japan, whatever is said here |
| | `ground` | '#hex' | the colour of the silk |
| | `view` | near, whole | head and breast, or the whole figure from hat to shoes; whole and the poses are for the robes and caps of China, Korea, Vietnam and Japan |
| | `pose` | front, turn (on a chair), desk (a table beside it), mat, stand | how a whole figure sits; what the hands do is `spec.hands`: fan, book, letter, knees, hang, folded |
| | `throne` | none, screen, red, gilt | a ruler's seat, only with the front poses (`media-atelier-thrones.js`): screen is Ming, a gold-lined seat before a carved screen with dragons; red is Joseon, a red lacquer throne with dragon finials before a plain silk with a painted mat; gilt is Qing and Vietnam, gold dragons on back and arms. He sits on it square to us, the gown spread over his knees (`media-atelier-rulers.js`); `discs` true or false: dragons in rounds on the gown; on the gilt throne from 1644 a dark blue front with small dragons and clouds in colours instead (`media-atelier-dragonrobe.js`). none also takes the carpet and the stool away |
| ink_wash | `colour` | 0 to 1 | how strong the washes of colour are, indigo, lac, red ochre and rattan yellow; 0 is ink alone, .9 if nothing is said |
| | `ground` | '#hex' | the colour of the paper |
| | `seal` | false | no red mark |
| | `pose` | calm, knee, staff, rock, pine; court | a whole figure from the book: men in one plain robe, in their own cap or their own knot. court needs the round-necked robe and the cap |
| | `figure` | half, seated, standing | half is the measured sitter; the others let the book choose |
| yamatoe | `support` | silk, paper | |
| | `ground` | '#hex' | the colour of that silk or paper |
| | `mist` | false | no fingers of gold leaf and mist behind the sitter |
| | `room` | true | a hanging blind, its cords and mats behind the sitter, for anybody |
| | `pose` | calm, knee, wings; court, courtUp, courtBack, court2, courtWide, tenno; lady, lady2, ladySide, ladyRead | whole figures from the book. The robe of the court is worn with its cap, courtWide and tenno with the kanmuri; ladies need their layered silks and hair to the floor; wings the wide shoulders. Nothing of it comes with the pose |
| | `size`, `weave` | .8 to 1.5; 0 | in the book only: how large he sits, and no figure woven into the robes |
| ukiyoe | `style` | ukiyoe, meiji, nianhua | the pots and the sheet of that time, whatever the sitter's year |
| | `ground` | mica (dark, it glitters), lightmica, yellow, grey, paper | one block behind the figure; paper is none, and no sky either |
| | `cartouche` | true, false | the narrow label in the corner |
| | `margin` | true, false | the bare edge of the sheet round the design |
| | `big` | true, false | true: the large head and shoulders cut by the edge (okubi, from 1791); false: down to the waist. Two in five are large if nobody says |
| | `pose` | quiet, mirror, letter, fan, comb, tea, sleeve, write, pipe, cross, chin, book, ball, swords; stand, look, floor, umbrella (whole figures, in a kimono; other dress gets the half figure). Under 18: no comb, pipe or swords | |

**What is on the head and the body** is what the clothes of the sitter (`spec.wear`) put there, in silk, ink and yamato-e alike: veils, turbans, wigs, crowns, helmets, headphones, spectacles, body paint, a lip plate. No cap, slat, fan or mantle comes with a pose. The colour woodblock keeps to the heads of its own fashion.

**Under the collar.** Everybody under 18 wears one more collar inside, closed at the throat. The colour woodblock draws nobody under 18 from its pattern book: they are studied, in their own clothes.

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

**What lies where.** `E.look` reads the study: which pixel belongs to which thing, what kind of thing it is, the sitter's skin and hair as colours. `E.paint` gives every place its own colour without any light: cloth with its pattern, skin with its paint, scars and shaven beard, hair with its light and dark locks. `E.forms` tells where a face or a cloth bends inwards, from the shape alone. `E.hairs` puts down brows and beard hair by hair, `E.tell` the lines.

**silk_portrait**: `docs/craft/silk_portrait.md`.

**ink_wash**: every layer is transparent and adds up in optical density. Light and hollow are laid as two or three washes with edges, the later ones into the earlier while it is damp, each with a darker rim; a wash misses its line by a hair, least of all in a face; paper stays bare where the light falls. How dark a cloth or a skin is becomes how much ink lies there. Colour goes over it as a wash, never as a covering paint, and there are four: indigo, lac, red ochre and rattan yellow (`colour`). What they do not give, a vermilion or the blue of a stone, becomes the nearest wash. A pale cloth is shaded with thin ink, not with more of its own colour, or an undyed shirt would look like skin. The line is pressed, runs and dries. Fair hair is a stain of ochre and rattan yellow with a few lines, black hair is a full wash with lights left open.

**yamatoe**: flat ground stones, one for each colour a thing has, all cloths of the sitter dealt out together among about twelve bowls. Then the even line, drawn again on top (kakiokoshi), lighter than the cloth where the cloth is dark. A face is a likeness in fine lines (nise-e), not the slit eye and hooked nose that court romances gave everybody. A skin is one flat of the sitter's own tone with the lines on it, dark or pale: no shadow in the hollows, no blush that nobody wears, the hair of a breast as single strokes. A mole, a scar or a birthmark is a second flat with an edge. Leaf and mist lie behind, never on, the figure.

**A chosen background** had no soft focus in these crafts (`E.wall`). What hardly differs from what is round it becomes one even wash; where light falls off it does so in one or two steps with a wavering edge, as a second wash laid over a dry one; where one thing ends and another begins the edge is drawn together. A sky gets painted clouds that way on ink. On silk and in yamato-e a wall is two or three flat colours, a column or a curtain in front of it one of its own, and a landscape is hills of green and blue stone, one behind the other, with bare silk or paper between them (`E.hills`). The sitter throws no shadow on a wall (`cast: 0`).

**ukiyoe**, without a style by dress and year (a queue, or a robe closed at the side after 1600, gives nianhua; from 1870 meiji; otherwise ukiyoe). The medium cannot know the country, so a Chinese or Vietnamese sitter should be given a style by whoever plans the picture. How the blocks are cut, rubbed and laid, the hands, poses and grounds: `docs/craft/ukiyoe.md`. Labels and signatures are strokes that are no letters.

## Shared

- **Beard.** The study tells the hairs of a beard one by one before the face is seen, so clothes and jaw below them are known. A dense beard is a body of colour with hairs on top; a few long hairs are only hairs. Its colour is the one that was asked for, white hairs as many as there are; measured hair by hair there would be skin in it.
- **Neck and shoulder.** The jaw line stops where the jaw does; a bare shoulder is one skin with the neck.
- **Folds.** Lines take a deep tone of the cloth they lie on, light lines on dark cloth.
- **Coils, cornrows, locks.** The parting and every row are lines of the study; the mass between them keeps its own light and dark.
- **Dusk, backlight, candle.** One thin transparent wash over the finished drawing: the features stay visible.

## Withholding a face

In the books face, neck and hands take one flat dark tone, the same for every skin, and no feature is drawn; hair, hats and clothes keep theirs. So does the measured sitter: one neutral wash with an edge of its own, and no line inside it. On silk it is the ground in shade.

None of these crafts knew cast shadow, so nothing is lit from the side. The head must be read as a head in a dim room, not as a hole. No line of a feature is drawn, and a beard is left out where it lies on the face, so that it cannot tell where the mouth is; what hangs below the chin stays.
- Woodblock: inside the hair one even tone, the same for everybody, and no feature is cut. The silhouette is a shadow on a paper screen.

## Time

820 by 1025, one person after the other in one browser, the whole of `SI.draw`, 29 December 2026. Never measured on a quiet Mac.
- Load about 107, eighteen people from everywhere: ink wash 1.0 to 2.7 s, 1.7 on average; yamato-e 1.0 to 2.2, 1.5; silk .9 to 2.0, 1.4. An oil portrait in the same run took .95 to 3.6 s. With a second browser drawing beside it everything took about half as long again.
- A page of a book takes .03 to .06 s.
- A ruler seen near with his throne behind him: 1.0 to 1.2 s; before the carved screen with dragons, drawn first in that run, 1.4 to 2.7 s.
