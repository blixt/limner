# Courts, cloths, books, hides and cut prints

Code: the workshops `engine/media-atelier-court.js`, `media-atelier-cloth.js`, `media-codex-*.js` (`docs/craft/codex.md`) and `media-atelier-hide.js`, which draw whole pictures from nothing (with the kit in `media-atelier-0.js`, `-1.js` and `-2.js`); the older makers `engine/media-courts.js` (the tools, `court_miniature`, `cloth_painting`) and `engine/media-courts-2.js` (`hide_painting`), which turn the measured sitter into one; `engine/media-gouache*.js` (`gouache`), `engine/media-lino.js` (`linocut`, `screenprint`). The second file takes its tools from `SI.courtKit` when a picture is made, so the order of loading does not matter. How each tradition builds a head, draws a face and cleans an edge is in `engine/media-canon.js` (`SI.canon`), which `media-page.js` uses too. What was compared with real works, and what is still off: `docs/compared/courts.md`.

Every sitter is invented and an ordinary person. The pictures listed here were looked at for how such things are made; none of them is copied, and no face in them was used. There is no lettering, no glyph, no nimbus and no holy figure in anything these files draw.

## Who draws

Court miniature, cloth painting, codex and hide painting are drawn by the workshops: the whole leaf, with people, clothes, place and things. The codex draws whatever is asked of it. The others step aside for what only the older makers do: `figure: 'bust'`, `canon: 0`, a head turned another way (`view: 'profile'`, `'three_quarter'`, `'front'`, `'given'`), a chosen `spec.background`, a light of another kind (`spec.light` other than window, flat, overcast, skylight and shroud, for instance a candle), armour and modern European clothes, the cloth styles plain and andean, and a half figure in any cloth style but Kalighat. `view: 'old'` asks for the older maker by name. `view: 'near'` shows the head and hands of the workshop's picture instead of all of it; avatars and the wide sheet always do.

What is not said comes from place, year and seed, and a word that nobody knows counts as not said. One option changes only what it names: the same person stays in the same place.

## Settings

| id | spec.medium | default |
|---|---|---|
| court_miniature | `style` timurid, safavid, ottoman, mamluk, mughal, deccan, rajput, pahari, qajar; `ground` green, blue, plain (bare paper with gold plants) or '#hex'; `page` '#hex' of the margin; `frame` page (ruled lines), oval (gold vine in the corners), window (sill and cusped arch); `ledge` true/false (a sill with a textile before somebody at half length); `sprigs` true/false (figures on the clothes); `hems` false for no gold hems; `hold` 0, 'flower', 'cup'; for the Mamluk workshop also `umbrella` true (a parasol over him). A `background` that is asked for goes before `ground`: a colour, or landscape, garden, sky | style from the place, else from the year: to 1499 timurid, to 1559 safavid, to 1799 mughal, later qajar. The rest from the seed |
| cloth_painting | `style` plain, thangka, kalighat, pata, burmese, siam, kamasan, andean; `ground` '#hex'; `mount` '#hex': the border, and for thangka, burmese and kamasan a mount of brocade that is not there otherwise (Kalighat paper has none); `gold` 0 for no flowers on the clothes; `hold` 0, 'flower', 'cup' | plain: bare primed cotton, one line, a border of three painted rules. It belongs to no country; the world files name the style where they know better: burmese (Bamar, Shan), siam (Siam, Khmer), kamasan (Bali), andean (the Peruvian coast before 1470) |
| codex | `style` hide (folded deerskin with gypsum), amate (bark paper) or paper (European paper, a thin pen); `school` nuttall, front, bodley: whose hand it is on deerskin; `ground` '#hex'; `hold` 0, 1 (a flower) | paper from 1522 on; before that mostly deerskin, now and then bark paper |
| hide_painting | `style` hide (earth colours on a tanned skin) or ledger (pencil and crayon on a ruled leaf of an account book); `ground` '#hex'; `homes` earth: the round earth houses of the river towns instead of a tipi | hide to 1861, some to 1879, then the ledger, when that is what people had to draw on. The older maker changes over in 1868 |
| gouache | `hand` solid, flat, loose, drawn (also planes: one of the first two; study: brown and white); `ground` '#hex' of the field, where no background is chosen; `edge` ruled, brush, full, bare; `paper` '#hex'; `chroma`; `line` 0..1 (how much of the drawing shows); `mm` | the hand from year, skin and seed; hidden sitters always solid, sitters before a chosen background or `ground` solid or flat unless `hand` is given |
| linocut | `colour` 0, 1 or '#hex': a flat tint block under it; `ground` light, dark, bands, sun (long cuts from a corner); `rim` true/false; `ink`, `paper` '#hex'; `mat` true/false (the brown line of an old mount); `mm` | from the seed; one in five has a tint, but never on `background` 'none' or 'light' |
| screenprint | `design` light, bright, photo; `inks` a list of three or four '#hex', the paper first; `ink` '#hex' in place of the darkest ink of the set (not used when `inks` is given); `paper` '#hex'; `ticks`, `dots`, `echo`, `band`, `writing` true/false; `mm` | from year and seed; hidden sitters: one dark shape drawn in the bright ink |

The older makers of court miniature, cloth painting, hide painting and illumination build the sitter towards their tradition (`SI.canon.sit`: shoulders, neck, roundness of the face, size of eye and mouth) and keep part of his own features; `canon: 0` leaves him as he is.

**Whole figures.** Codex, hide painting, cloth painting, court miniature, illumination, and `wall_egypt`, `earth_wall` and part of `relief` (`earth.md`) show a person as those painters did: seated, kneeling, standing or half length, small on the sheet, with arms and hands. `medium.figure` names the way; without it the tradition does, by year, style and seed. `medium.figure: 'bust'` gives a head and shoulders from the older maker. The workshops also take `medium.pose`, one of their scenes by name, which goes before `figure`.

| id | `figure` | `pose`, only in the workshops |
|---|---|---|
| codex | 'seated', 'standing' | pair (two talking), hall (on a platform), offer (somebody brings a flower), house, walk, march (on the road with a staff), alone (one large figure: warriors in their suits, lords in plumes, rulers). For a child, pair and hall become house; beside it are only children of its age and sex |
| hide_painting | 'standing' (nobody on horseback) | ride, hunt, lead (a horse led home), couple (two in one blanket), camp (before the lodge), walk (a man with his rifle, a woman with her hands free), shawl (a man or a woman in one). Under 18 nobody is in one blanket with another: couple becomes camp |
| court_miniature | 'half', 'seated', 'standing' | bust, window, terrace, kneel, cross, read, stand, lady, cypress (standing, bent), knee, attend (with somebody who fans them). lady is for women: a man stands. attend comes by lot only to people in the dress of the court, by name to everybody. An oval has no label in its corner |
| cloth_painting | kalighat: 'half', 'seated', 'standing'; the others 'seated', 'standing' | kalighat: half, half2, rose, rose2, mirror, lute, pipe, hip; the others: cross, givers (two), pray, stand |
| illumination | 'half', 'seated', 'kneeling', 'standing'; insular pages only the bust | see `page.md` |

The kit of the older makers is `engine/media-figures.js` (`SI.figures`), the ways to sit and stand are in `engine/media-figures-ways.js`. The studio still builds head, hair, hat and veil. The body is drawn as flat shapes in the colours the order names for the clothes, so these clothes are not cut and sewn first (`worn`); cut, sleeves and hems follow the tradition and not the garment. The wide sheet always shows a bust and builds the clothes for it: asking for both sheets of one sitter costs a second build here. `spec.hands` and bent arms (`pose.js`) belong to the other media and are left aside unless the bust is asked for.

In the workshops the hands do what the scene asks: a flower, a cup, a book, a pipe, a fan; `hold: 0` empties them, `'flower'` or `'cup'` names the thing. Where both hands are taken (reading, praying, playing the lute) another scene is chosen then, unless the scene was named. In the older makers most grown sitters of the courts, of Kalighat and Puri, and of Gothic and late Gothic pages hold a flower in a raised hand (on a bust `SI.canon.hold`: one hand by rule, in the sleeve of the dress or bare with bangles; a whole figure uses its own hand). `hold: 0` or `1` decides it, `'flower'` or `'cup'` names it; otherwise the seed does (rather more than half of them, and at the courts of Persia, the Mughals, the Deccan and the hills one in five of those has a small cup). Never in the light 'shroud', never on the wide sheet, never under six years. Who holds something stands a little aside (`frame.x`).

The older makers take `view`: 'profile', 'three_quarter', 'front' or 'given'. Their court styles, cloths and hides turn the sitter to the view of their tradition (`SI.courtSpec`, before the clothes are cut); gouache and prints keep the pose of the spec. The side the sitter faces is always kept. In the workshops the tradition decides the view: strict profile for Hindustan, Puri, the codex and the hides, three-quarter view for Persia, Kalighat and the rest. In light 'shroud' the older makers show nobody in strict profile, because an outline gives the features away: traditions of the profile turn to three-quarter view, the others stop at about 40 degrees (`SI.courtView`). `spec.background` replaces the ground inside the border: it is laid down again in four to six pigments with level brush bands, a drawn horizon, and a few plants and trees of the painter's own (`laid`), never pasted in. On hide they are rubbed in thinly round the figure, and the hide under the flesh stays bare.

**A chosen background in gouache, linocut and screenprint** goes before `medium.ground`. A colour (`background: '#336699'`, or `plain`, `dark`, `light` with a `col`) is a field of that colour: in gouache painted with the strokes of any other field, in the linocut a second block under the ground alone, a hair's breadth away from the figure, on the screen an ink more, or, where it is as good as one of the inks of the picture, that ink: a face that would have had the same is then printed in paper. `glow` is that field rolled on lighter at the height of the head and deeper above and below, never a ring round the head; `gold` shows the squares of the leaf. In the linocut `dark` without a colour is the black block itself and `light` the cleared paper. `none` is the bare board or paper. Everything else (landscape, sky, curtain, pattern, ...) is first cut down to two to six flat shapes, `SI.printLab.flats` in `media-print.js`: edges rounded, scraps given to what lies round them, soft passages closed from both sides so that no rim of a third tone stands round a tree; a stuff always keeps both its cloth and its figure, however small the sprig.

A wall with things on it (`with`) is not looked for in the sketch but drawn from what is known (`furnished`): straight-edged flats and a few lines for a lower band with its rail, a framed landscape, a sash window, a hanging curtain, a fluted column under its capital, a shelf of books. They are the same things as in oil but not in the same places: each is set beside the head where there is room, large enough to be known, and is cut by the edge of the picture; the shelf runs on behind the head on the tall sheet. In gouache and in the screenprint light and shade on the plaster never become shapes; the linocut hatches a wall that is lighter in places. Then each works in its own way:

- **Gouache** (`behind`): every flat is mixed as one pot, a little stronger than the sketch, and gone over with the flat brush, each shape by itself: the sky level, a hill along its back, a curtain down its folds; short dabs for what grows in the fields, small strokes for a motif, the tip of the brush for joints, folds and flutes. The light of the window on a wall is only the tone of the broad strokes. A painted studio cloth has no shapes to cut out: it is laid in as it runs and scrubbed over half dry in many close tones. No line between the flats. With `hand: 'drawn'` the figure stays a drawing on bare paper and the colour goes round it; with `hand: 'study'` the view is tone in the same chalk.
- **Linocut** (`viewed`): each flat is paper, paper with ridges left standing, black with rows of cuts, or black, by how dark it is beside the others; things on a wall are black on a light wall and paper on a dark one (`blocked`). The rows of a shape all lie one way and stop short of its edge and of the figure. Black against black is parted by a white line, paper against paper by a black one, and only where there is an edge, not where a sky grows lighter. A `col` given with a view is a second block under it.
- **Screenprint** (`printed`): each flat takes one of the inks of the picture, the light ones first, bare paper among them; the dark ink keeps away from the figure by a gap, two flats of one ink are parted by a line of paper, and the clothes take another ink than what lies beside them. In a room (`inked`) the wall has one ink, frames, plank and window bars the darkest, and the books take turns; where the wall has the ink of the skin, the skin is paper. A `col` given with a view is mixed for the flat that shows most of it.

## How each one withholds a face (light 'shroud')

In the workshops face, neck and hands take one flat dark brown, the same for every skin, and no feature is drawn. Where the tradition shows a profile it stays, but it is the profile of nobody: the plain one of that school, the same for everybody, without anything measured on the sitter. Clothes, things and place keep their colours. Horses, servants and the other people in the picture are drawn as ever; they are nobody's likeness.

In the older makers:

- **Courts**: as in their night pictures. The ground is a night (slate, deep blue, green or violet, a few stars, a paler glow behind the head), the dress keeps its colour, lampblack in fine points lies over the whole head, thinner where it turns; the contour is one thin line of shell gold. No veil of white and no flame: those belong to pictures of holy persons.
- **Thangka, pata, burmese, siam**: a dark ground, a dark coat and a gold or chalk line. **Kalighat, kamasan, andean, plain**: a wash of lampblack darker towards the contour, and a line of bare ground round it.
- **Codex**: a flat slate coat, and a line of bare gypsum between it and the black contour. **Hide**: charcoal rubbed in with size, and a line of bare or whitened hide.
- **Gouache, linocut, screenprint**: the tone itself goes down (`S.deep` in `media-print.js`): gouache paints the head with one pot, a dark grey for everybody, over the first coat, the lino is left standing with a few cuts in the hair, the screenprint is one dark shape with lines in the bright ink.
- All bare skin takes the same coat right down to the edge of the cloth, also arms that hang by themselves, so no shoulder changes from grey to brown (`coat`). The veil and the coat end at the border of the picture.
- Eyes, brows, glasses, and any beard that does not cover both chin and cheeks, are taken in by the shadow; a full beard is closed into one shape down to the jaw. No lock lies by itself on the face.
- The tones are fixed colours, never mixed from the skin, so they are the same for everybody. In 'silhouette' the clothes go dark too.

## How the drawing is simplified

The sitter arrives as a detailed three-dimensional figure; these traditions reduce it, and so does the code, before anything is painted:

- **Hair is a mass** (`mass`): gaps close, single strands go, the outline is one line; a few loose hairs are drawn afterwards (`stray`), lip and chin hair is brushed on over its flat shape (`whisk`). In a profile the hair stops in one line behind the temple and brow, eye and cheek stand clear (`bare`).
- **One pigment for each part of the dress** (`box`): a second or third only where the pattern is so large that it still shows from a distance, with a brushed border. A smaller pattern is replaced by a few drawn points in rows (`points`), but only on stuffs that are really figured: knits, pelts, homespun and plain linen get none (`figured`).
- **Feathers, fringes and pelts are clothes**, though the engine builds them of strands (parts from 40 up): they keep their own colour and are never taken for hair.
- **Folds are chosen** (`folds`): the softened light without weave, nap, fur and lace; the longest straight runs that begin or end at an edge, at most four to eight for a garment.
- **Small jewels** and cords no wider than two brush lines are a touch of colour, without contour or shading (`ornaments`). A string of buds in the hair (`hair.flowers` 'string') is painted bud by bud (`strung`).
- **Glasses** are lifted off first and drawn last, as one line in their own metal or horn (`unglaze`, `spectacles`).
- **Children** wear cloth that is plainly not skin: a stuff that comes nearer to the colour of the child's own skin than a fixed distance is mixed lighter or darker (`apart`) and the pots of a limited box that look like the skin stay shut. (Linocut, screenprint and gouache do the same in their own files.) Their lips have no paint: the same quiet colour as a man's.
- **Grey hair** keeps one quiet contrast, whatever the mixture of dark and white strands was.
- **Two eyes look at one thing**: the irises are paired in their openings.

## Court miniature

Looked at (Cleveland: clevelandart.org/art/NUMBER, Met: metmuseum.org/art/collection/search?q=NUMBER, V&A: collections.vam.ac.uk/search/?q=NUMBER):

| Picture | Where | Taken from it |
|---|---|---|
| Raja Jagat Singh of Nurpur, probably 1619 | Cleveland 2013.324 | mint ground with streaked blue bands of sky at the top, vermilion margin, thin yellow rule |
| Maharaja Rai Singh of Bikaner, about 1610 | Cleveland 2021.11 | sage ground, red border between black and white rules, white coat with hardly any folds, face modelled in points |
| Prince Sur Singh Rathor, 1611-13 | Cleveland 2018.188 | wide flat vermilion margin |
| Nur Jahan, about 1627 | Cleveland 2013.325 | dark green ground, navy band with white flowers on a gold vine, many thin rules |
| Shah Jahan, about 1630 | Cleveland 1920.1969 | an oval in an oval, gold rings, head in strict profile on a body in three-quarter view |
| Woman in a Chaghtai hat, about 1740-50 | Cleveland 1920.1967 | hair-fine red-brown contour, gold rim, salmon paper |
| Portrait of a woman, about 1675-1700 | Cleveland 1987.1110 | green ground, darker turf, buff band with gold flowers |
| Noblewoman at a jharokha window, about 1730 | Cleveland 2018.182 | ledge with a flowered textile; long fish-shaped eye, lash line running on towards the ear, thick brow, orange shading at the hairline |
| Raja Bikram Singh of Guler, about 1678-90 | Cleveland 2018.89 | Pahari: one flat olive ground, orange-red border, few rules |
| Raja Hari Sen of Mandi, about 1650 | Cleveland 2018.96 | the same for the hills, plainer |
| Man's head with unusual turban, about 1780; Portrait of a man, late 1700s | Cleveland 2018.174, 2005.69 | brush drawings: which lines a profile needs |
| African lyre player, about 1640-60 | Cleveland 2013.289.a | Deccan: tan and gold tone, tufts of flowers, clouds; very dark skin modelled in grey-brown with all its drawing kept |
| Shah Jahan Album: Raja Bikramajit, Bhim Kanwar, Zamana Beg, Qilich Khan | Met 55.121.10.1, .2, .3, .30 | buff margins with whole flowering plants, page 38.7 x 25.6 cm |
| Sultan Ahmet I, early 17th century | Met 44.30 | Ottoman: navy margin with gold scrolls, lilac and salmon grounds, great white turban, even contour; 34.3 cm high |
| Muhammad Shah Qajar, second quarter 19th century | Met 2014.739 | softer European modelling, cream margin with gold; 38.1 x 27.6 cm |
| Young man in Portuguese dress, mid-17th century | Met 55.121.23 | tan ground with gold foliage, pink margin |
| Old man and youth; Youth and dervish | Met 25.68.5, 11.84.13 | Safavid line that swells and thins like writing, cobalt margin |
| Muhammad Qutb Shah, 1623-25; Asaf Khan, about 1631 | V&A IM.22-1925, IM.26-1925 | turquoise ground; fine points on temple and beard |

How it is made: polished paper; a thin white priming; the ground in flat opaque colour; flesh and clothes in several thin coats, burnished with agate from the back; then modelling in points and short strokes (pardaz), the contour in a darker tone of the thing's own colour, hair last; shell gold; then the margin and the rules. Pigments as commonly reported for these schools: lead or zinc white, vermilion and red lead, Indian yellow and orpiment, indigo, lapis, malachite and copper greens, lac, lampblack, gold and silver.

Style in code: contour 1.5 to 3 px (0.2 to 0.45 mm), always the darkened colour of the thing itself, almost black only for Rajput work; the figure first, the lines on a sheet over it. Flesh is shaded by a narrow band along its own contours, a darker and warmer tone of the same skin: least in Timurid, Safavid and Ottoman work, wide and orange in Rajput, rounded only for Mughal, Deccan and Qajar sheets. Timurid even and hair-fine; Safavid swelling, with large gold plants, rocks, clouds and birds in the margin; Mughal in points; Rajput bold, with the long eye and, on the tall sheet, a cusped arch with flowers in its corners; Pahari softer; Deccan more gold; Qajar with real modelling. Ageing: slight unevenness of the ground, toned edges, a few flakes.

## Paintings on cloth, and Kalighat paper

| Picture | Where | Taken from it |
|---|---|---|
| Maid bringing a hookah to a lady, about 1890 | Cleveland 2003.107.a | Kalighat: bare mill paper, broad soft shading along the contour, tin for the jewels |
| Three Kalighat paintings, 19th century | V&A IS.31-1952, IS.12-1954, IS.262-1955 | one swelling black brush line; colour thin, like water-colour; about 45 x 28 cm |
| Gadadhar Prasad, 1881 | Cleveland 2018.173 | a portrait in flat colour on cotton |
| View of the Jagannatha temple, Puri, 1670 | V&A IS.64-1985 | only for ground, colour and border: red fields, white and yellow flowers, bands between black rules, cotton showing where paint is lost |
| Distemper on cloth, Tibet | Met 1993.479 | only for technique (a holy picture; nothing of its subject is used): sized cotton, colours graded wet, line in indigo and lac, gold last |

| Paintings on cloth, Burma, 19th century | V&A IS.8-1952, IS.2-1963 | burmese: one flat ground (black, red), a border of flowers on a vine |
| Folding book, Mandalay, about 1880 | V&A IM.87-1936 | burmese: green ground, bound in yellow cotton |
| Banner, Thailand; painting, Bangkok, 1850-70 | V&A IS.50-2005, 09321(IS) | siam: dark or red ground, falling flowers, thin gold; only colour and ground, the subjects are holy |
| Painted cotton, Chancay, 1100-1400 | Cleveland 1940.494 | andean: brown line on tan cotton, steps and waves in two browns |

The thangka here is a lay donor before hills and sky; the older maker puts it in a mount of brocade with a red and a yellow strip, the workshop only if `mount` is given. Thangka 420 mm, Kalighat 280 mm, pata 260 mm wide. Kamasan (Bali), after four cloths (docs/references/cloth_painting.json): cream ground full of small clouds in rows, each a red or blue core between two black strokes; ochre flesh; flowered cloths; an ochre border with black buds.

## Codex

| Picture | Where | Taken from it |
|---|---|---|
| Codex Zouche-Nuttall, page 20 and the facsimile | British Museum Am1902,0308.1 | pages 19 x 23.5 cm of deerskin with white gypsum; red lines that divide the page; flat red, yellow, ochre, blue-green, grey and purple; an even black line last; wear along the folds |
| Codex Mendoza, folios 60r and 64r | Bodleian MS. Arch. Selden. A. 1 | ordinary people in profile, cloth as white shapes with a coloured border |
| Bonampak murals | seen as photographs | brown flesh in one flat tone, profile, open contour of the ear |

Pigments: carbon black, cochineal, Maya blue, orpiment and ochres (studies in Heritage Science 2021, 10.1186/s40494-021-00524-1, and on the Huexotzinco Codex). In code: the clothes are reduced to ten pigments, every part to one of them unless its pattern is large; the face in profile, the eye a white field with a black ball; contour about 3.5 % of the head; paint lost in flakes, more in one book than in the next; no signs of writing. From 1530 a book made for a viceroy: laid paper, no red line and no painted floor, a pen-thin contour, flesh as a thin wash, white cloth left bare. The stepped band under the figure is ornament from cloth and buildings.

## Hide painting

Looked at: robe of Mato-Tope, Mandan (facsimile); a robe from the Knife River; a Shoshone story robe; pages of the Maffet Ledger (Met) and a Red Dog ledger (these are paper, for the drawing only). All as small web pictures.

Taken from them: profile heads, a thin dark outline and flat colour inside it, large areas of bare hide, stripes and points as borders. Brain-tanned hide, thin glue size, colour rubbed in so that the grain shows; red and yellow ochre, vermilion from trade, blue and green earths, charcoal, white clay. Flesh is mostly the bare hide inside its line. No story, no named deed, no sacred design is drawn. 520 mm of hide across the tall sheet.

## Gouache

| Picture | Where | Taken from it |
|---|---|---|
| Figure study of a woman in a yellow dress, Mervyn Peake, 1939 | V&A E.314-2005 | a loose block of colour on bare paper, uneven edges, shadows in planes with cool and warm changes |
| Artwork for Bertram Mills Circus, Leon Crossley, 1937 | V&A S.1461-2014 | poster paint on board: smooth dark ground, hard light planes, rubbed corners |
| Two posters of the 1970s | V&A E.581-2013, E.582-2013 | flat shapes and few colours |

In code: `media-gouache.js` and its brush `media-gouache-brush.js`, told step by step, with a longer list of works, in `docs/craft/gouache.md`. The picture stops at a ruled border, where the brush ran out, or at the edge of the board, or stands on the bare sheet; in the shroud, on a wide sheet or with a background of its own it always has a painted ground. Matt, no varnish; 300 to 470 mm. Candle and room light tint the painted field, never the board round it.

## Linocut

| Picture | Where | Taken from it |
|---|---|---|
| Self portrait, 1948-9 | V&A E.269-1984 | a face in a few cut planes, stray ridges in the cleared ground, streaky ink |
| Pablo Neruda Presente, 1976 | V&A E.229-2004 | white lines that follow the form on solid black |
| Head of a woman, early 1950s | V&A CIRC.867-1956 | black printed over grey, ochre and red blocks |
| The mask, Frank Weitzel, 1930; Wet afternoon, Ethel Spowers, 1930 | seen as web pictures | flat blocks that never quite meet, thin Japanese papers |

In code (`media-lino.js`): solid ink and cleared paper with a cut edge. The shaded planes of the face stay whole; from them rows of cuts run out into the light, all of one plane with one slant, broad where they leave the shade and pointed at the end. Hair is dark with a few broad white shapes along the comb, or cleared with black ones. Each part of the dress is decided once: dark stuff stays whole and gets white lines at the seams and now and then a group of long cuts where the light strikes; light stuff is cleared; a stuff of two tones shows its pattern in black and white unless it is too small for the gouge. A line is black where both sides are paper, white where both are ink, and left out where ink meets paper. The ground is cleared (short ridges along border and figure), whole, whole with long cuts from one side, or with cuts that fan out from a corner, never from the head. The block is smaller than its sheet and its border is pared by hand. A colour block is never quite in its place; tiny salt in the black, thin places the hand did not press. 120 to 330 mm.

## Screenprint

| Picture | Where | Taken from it |
|---|---|---|
| Hanoi martes 13, Alfredo Rostgaard, 1968 | V&A E.772-2003 | two flats and a dark line, unprinted edge |
| Contraception, See Red Women's Workshop, 1980-1 | V&A E.93-2011 | figures as one solid flat with thin light lines left in it |
| Untitled, Gavin Jantjes, 1988 | V&A E.1232-1995 | light line on a deep ground |
| Test print for Antibes, William Gear, about 1953 | V&A E.66-2024 | cut edges, uneven film of ink |

In code (`media-lino.js`): two or three inks on a paper that is a colour itself. *light*: paper is skin and linen; *bright*: the skin in the loud ink; *photo*, mostly from 1957: a black stencil made from the tones over blocks of colour, sometimes with a screen of dots; *dark*, for hidden sitters: one dark shape. One even contour, often with a row of ticks where a form turns from the light; the shadow on the flesh is one simple shape. Every stencil lies up to 2 or 3 px beside the last (the blocks under a photograph up to 6), and the ground is cut away behind the figure, so a sliver of paper or a darker seam shows beside it. Some have a band below, left empty as a poster is before its text, or an echo of the outline to one side. 300 to 620 mm.

## What it costs

What does not hang on the brush is done on the graphics card and read back once: paper (`stock`), cotton (`cotton`), the chances of the hand (`chances`, up to four fields in a pass), soft fields (`softs`, `within`), cut planes (`plates`), ageing and scan (`finish`). The drawing itself, colour by colour and line by line, still runs on the processor. Measured on seven sitters, one for each medium, tall sheet, 25 December 2026, medium alone (`tools/media.cjs`, old and new in turn): 874 ms before, 494 ms now; codex 387, hide 511, cloth 409, court 438, gouache 502, linocut 685, screenprint 524. What is left is mostly the loops of the painters themselves, the contours (`media-print.js`) and reading back the sheets of vector drawing (the linocut has about a dozen).

## Weak points

- The body is still this library's own anatomy, moved towards the tradition only as far as clothes and hats still fit. A Mixtec or a Plains painter would have changed the proportions far more.
- The evidence for hide painting, thangka donors, Puri and the Andean cloths is thin: drawings on paper, holy pictures used for technique alone, or a cloth without a person on it.
- Clothes come from the wardrobe files: a mantle that rises to the chin, or a cap that shows scraps of hair, is drawn as it is.
- On the wide sheet of the older maker the Rajput arch is left out and its ground stays plain.
- Pigment lists for the courts are the usual ones from the literature, not measured on the pictures above.
