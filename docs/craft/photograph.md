# Photographs: film, plate and paper

What was found out about twelve ways of taking somebody's picture between 1840 and today, what `engine/photo-film.js` (one model of emulsion, grain, print, mount and age) and `engine/media-photo.js` (lamps, walls, lenses and the twelve stocks) do with it, and where it is from. Figures in brackets like (3) are the sources at the foot. Pictures of the time were looked at and measured on the screen; none is in the library, and no picture taught a model anything: everything here is a sum.

**In one sentence.** A photograph is not a filter over a picture but a chain: what the emulsion can see, how much light it gets, how it answers, how large its grains are on the format it was made in, what it is printed on, and what the years did to that.

## The chain, and its numbers

| What happens | What is known | In our code |
|---|---|---|
| **The emulsion sees.** Silver halide by itself sees violet, blue and ultraviolet. Dyes gave it green (orthochromatic, from the 1880s) and red (panchromatic, common from about 1930). Colour film has three layers, each for a third of the light. | Wet collodion: best at 420 to 425 nm, nothing beyond 527 to 530 (12). Tri-X: from 400 to 640 nm nearly level (1). Colour negative: blue layer 400 to 480, green peak 550, red peak 650 (3). Kodachrome: 420 to 430, 540 to 570, 650 (2). | `PH.sens`: eight bands from 380 to 660 nm for each emulsion. The light of a pixel is known only as red, green and blue; its bands are powers of these three (`MAKE`), so that skin goes on falling towards the violet as measured skin does (19) and a blue or red dye does not rise without end. |
| **How much light.** Everybody exposes for the face. | A grey card is 18 %. Between the fairest and the darkest skin in this library lies a factor of ten in red light and eighteen in blue: a plate that sees only blue sees people further apart than the eye does. | `PH.opened`: the lit side of a fair face lies at `face` beside a white card. For a darker one the lens is opened by `give` (a third to a half) of the difference; the rest is the person. |
| **The curve.** Toe, straight part, shoulder. | Tri-X, normal development: slope .56 (1). Colour negative .5 to .6 over three and a half decades of light (3). Kodachrome 1.7 in the middle, darkest 3.4 to 3.8 (2). | `film` and `paper`: {slope, toe, shoulder and how soft each is}. A negative is put through a paper whose lamp is set for a grey card (`lamp`); a slide, an instant print and the paper of a booth have one curve only. |
| **Grain.** | Granularity through a hole of 48 µm at density 1, times 1000: Tri-X 17 (1), Kodachrome 25, 64 and 200: 9, 10, 16 (2). An amateur's colour negative at 10 x 15 cm: print grain index 46 (3). | `grain {rms, um}` on the format in mm. Half the format, twice the grain: nothing else makes a small negative look coarse. `G` turns the published figure into the spread of one pixel. |
| **Sharpness and halation.** | Kodachrome still carries half of the contrast at 45 lines per mm, and more than all of it up to 20 (2). Instant film about 10 lines (6). Light goes through the film and comes back from behind as a red-orange ring, for the red layer lies at the bottom. | `soft` in µm on the film, in the middle and in the corner; `halo {share, um}`; `flare` for light astray in the lens. |
| **Dyes and silver.** | Kodachrome's dyes take most at 440, 540 and 640 nm (2), and each takes a little of what is not its own. Silver is grey, on albumen paper purple-brown. | `dyes` (three rows that always make a grey of equal parts), `tone` (thin and thick silver may differ in colour), `base`, `veil`. |
| **Age.** | In the dark cyan goes first in the colour papers of the seventies: a tenth in about eight and a half years at 24 degrees (8). Whites turn yellow. Albumen loses its lights first and yellows (9). | `age {keep, fade, stain, uneven, leak, pod, tarnish, rub}`, `wear`, `dirt`. |

Six settings are the same for all: `light`, `back` (what stands behind him), `mount`, `fade`, `wear` and `lighter` (stops). Each style adds one to three of its own.

## Skin

An emulsion has no opinion, but the people who made and used it had. Two things have to be kept apart.

- **What the process did.** To an emulsion that sees only blue every skin is darker than to the eye, and dark skin much more so. Freckles, sunburn and red lips go nearly black, blue eyes nearly white.
- **What people did.** Colour film and printing machines were set by test cards with a fair-skinned woman ("Shirley cards"); a card with three women of different skin came only in 1995 (17). The makers of film knew how to measure better: the data sheet of an amateur film of the 2000s gives a target of its own for the forehead of a person with a dark complexion (3).

What a good photographer did, and does, for dark skin: more light on the sitter, larger lamps and white screens near the face, less contrast, a ground that is not much brighter than he is (17). Dark skin is read by the light that is mirrored in it, so that the lamp has to be **broad**, not only bright.

So here: `PH.opened` gives more light; every lamp grows with the darkness of the skin and its fill comes nearer (`wide` in `LAMPS`); walls and gardens are chosen darker (`PH.shotOf`); nobody dark is put before a bright sky. What is never done is to print somebody lighter than he is: `test/photo-film.test.cjs` holds six skins on nine colour stocks to their own lightness and hue, each darker than the next fairer one, and `tools/same-person.cjs` measures it in finished pictures.

## Daguerreotype, 1840 to 1860

- **What it is.** A sheet of silvered copper, polished to a mirror, made sensitive over iodine and bromine, developed over warm mercury, gilded. Lights are particles of silver and mercury of .1 to 1 µm that scatter white light; where nothing lies one looks into the mirror. No negative: the one plate that was in the camera, and so the wrong way round (10).
- **Format.** Sixth plate 70 x 83 mm, by far the commonest, behind a brass mat (opening about 55 x 69 mm) and glass in a case.
- **Light and pose.** A north light of glass, high at one side; 15 to 30 seconds once bromine was in use, so a head rest behind the neck, hands that lie on something, a closed mouth, eyes fixed on a point. Few smiles: nobody holds one so long.
- **Ages.** Silver sulphide creeps in from the edge of the mat, thin as a soap bubble, and shows its colours in order: yellow, brown, purple, blue. Fine wipe marks, for anybody who touches the picture takes it off.
- **Here.** `kind: 'plate'`, `sens: 'iodised'`, `flip`. The mirror shows a dark room; polish lines lie across; too much light turns blue (`over`). `opening` oval, arch or cut corners; `tint` the powder on the cheeks. A lens with a long throw, f 3.8 on a plate: ears are already soft.

## Tintype and ambrotype, 1855 to 1930

- **What it is.** Wet collodion on lacquered iron, or on glass laid over black. The silver is a pale grey-brown; its blackest black is the lacquer, its whitest white reflects less than half (11). Also the wrong way round (the iron; a glass can be turned).
- **Format.** From a stamp (19 x 25 mm) to 60 x 89 mm and the sixth plate, cut with shears, corners clipped, sold in the street for pennies.
- **Light and pose.** An open shade or a glass roof; some seconds, so a head rest again, but a cheaper and freer trade: friends, hats, jokes. Everybody has the same stiff neck.
- **Ages.** Rust where the lacquer broke, bends, scratches, yellow varnish. From its making: the run of the collodion at the edge, one corner bare where it was held.
- **Unkind to dark skin** more than any other process, as it sees only blue: a fair and a dark face lie half a stop to a stop further apart than for the eye. A good operator gave it more seconds and turned the sitter into the light.
- **Here.** `sens: 'collodion'`; `body.most` .46; the mount `tin`, or `case` for `kind: 'glass'`.

## Albumen print on a card, 1858 to 1900

- **What it is.** A glass negative of wet collodion, printed by the sun on thin paper coated with white of egg and salt, toned with gold: purple-brown when new, and nine in ten pasted on card because the paper curls (9).
- **Format.** Visiting card: print 54 x 89, card 63 x 100 mm. From the late seventies the cabinet card, 108 x 165 mm. Square corners and a single red rule in the sixties, rounded corners and double lines later, dark card with gilt letters about 1890 (13).
- **Light and pose.** A glass roof nearly in front, with little shadow, because customers do not like shadows on themselves; a painted cloth of an even middle tone; standing by a column or a chair at first, a half figure or head later.
- **Ages.** Five in six of those after 1860 have yellowed lights; detail goes from the lights first; the brown turns from purple to yellow; foxing in the card (9).
- **Here.** One negative, one paper with a long soft toe, `tone` that is redder where the silver is thick. The name of the studio at the foot is letters without vowels, in no order.

## Autochrome, 1907 to 1935

- **What it is.** Glass dusted with grains of potato starch of 10 to 15 µm, dyed red-orange, green and blue-violet, the gaps filled with soot; behind them one panchromatic emulsion, turned from a negative into a positive (7). A colour is a crowd of points.
- **Numbers.** Six to seven thousand grains on a square millimetre; 28 % orange, 45 % green, 27 % violet were counted (7). The plate lets so little light through that it wants a lamp behind it. A yellow-orange filter stands before the lens.
- **Light and pose.** A second or more in sunshine, so outdoors, in open shade, among flowers, in white and red clothes chosen for the plate.
- **Ages.** Little in the dark, badly in the light. Dust and broken tape between the two glasses, which are bound with black paper. (Green spots from damp are seen on many plates; ours has none.)
- **Here.** `STARCH`: how many grains there are to a pixel, and chance decides how many of each colour. Whole, they make muted colours; near by, points. `grain` in the editor makes them larger than true for whoever wants to see them on a screen.

## Black and white from a large sheet, 1920 to today

- **What it is.** A negative of 20 x 25 cm printed at its own size: no grain to be seen, a long scale, a lens as long as a forearm, so that the ears go soft while the eyes are sharp.
- **Light.** Two manners. **Hard spots** (1930 to 1950, Hollywood): one small lamp high in front, whose shadow under the nose is the mark of the time; a second behind for a rim on the hair; a weak broad one at the camera (16). **A window** or a large screen, before and after.
- **Pose.** Head turned and tipped, eyes past the camera, shoulder forward; nobody looks as if waiting.
- **Emulsion.** Orthochromatic until about 1934: red lips and sunburnt cheeks come dark, which is why film make-up was yellow. The negatives were retouched with a pencil: no pores.
- **Here.** `light: 'spot' | 'window'`; for the spots a steeper development and brighter faces. f 16 on this format is as shallow as f 2 on a small one.

## Black and white from a small camera, 1935 to today

- **What it is.** 24 x 36 mm, fast film, whatever light there is, developed longer than it should be (pushed one or two stops): grain, hard lights, empty shadows.
- **Numbers.** Granularity 17 (1), more when pushed; what one sees as grain is 8 to 12 µm wide (4).
- **Light and pose.** A cafe, a room, a window: near, 1.2 m, f 2, a head that has just turned.
- **Here.** `push` 0 to 1 moves exposure, slope, grain and paper together. The black line round the picture is the filed carrier of whoever printed all of the negative.

## Colour slide, 1938 to 2009

- **What it is.** Kodachrome: three layers of silver, colours added in the developer, no dye clouds to speak of: the finest grain of all colour films, slope 1.7, blacks of 3.5 and more (2). It forgives nothing: half a stop too much and the forehead is gone.
- **Format.** 24 x 36 mm in a mount of card, 50 x 50 mm, with the number and the month stamped on and a word written by hand.
- **Light and pose.** Sun over the shoulder of the photographer, because the first ones were as slow as 10 ASA; blue sky, red pullover, eyes narrowed. For dark skin open shade or a reflector, and never a bright sky behind.
- **Ages.** The most stable colour of its time in the dark; it fades in the projector.
- **Here.** One curve, `light` for the table behind it. Reds are strong because the slope is, not because anybody turned a knob.

## Snapshot of the seventies

- **What it is.** Colour negative of an Instamatic (28 x 28 mm, 1963 on) or a small camera, printed by a machine on plastic-coated paper with a silk or glossy face.
- **Format.** 89 x 89 mm with a white border and the month at its edge, later 89 x 114 mm.
- **Light and pose.** Sun, a wall, at arm's length from nobody: whole people in the middle of the picture, with too much ground above them.
- **Ages.** Cyan goes in the dark, magenta in the light, whites turn yellow: red-brown blacks, orange skin, no blue left (8).
- **Here.** `fade` is .6 unless one says otherwise. `leak` is light that got into the camera.
- **Unkind to dark skin:** the machine printed for the average of the whole picture and for the card on its wall. Here it prints for the face.

## Polaroid, 1972 to today

- **What it is.** A sheet that develops in the hand: three layers, dyes that wander up through a white layer of titanium dioxide, which is also the white of the picture and hides the negative (6). Chemicals pressed out of a pod in the foot of the frame.
- **Format.** SX-70 and 600: 88 x 107 mm, picture 79 x 79 mm. Instax mini 54 x 86 mm, picture 46 x 62 mm; Instax square 62 x 62 mm (5, 6).
- **Numbers.** SX-70 (Time-Zero): 150 ASA, five minutes, made for daylight (5). Its black is a dark brown-grey, its white cream; about 10 lines per mm.
- **Light and pose.** Near, at 1.1 m, a bar of flash bulbs above the lens or a window; a room, a party; somebody who waits for the picture to come up.
- **Ages.** Yellow whites, cracks, dull streaks where the paste ran thin.
- **Here.** `film: 'sx70' | '600' | 'instax' | 'square'`: other curves, whites and frames. `pod` draws the way of the paste.

## Disposable camera, 1987 to today

- **What it is.** A box of card with a plastic lens (f 10, one distance, soft corners), 400 or 800 ASA film and a flash the size of a finger, two fingers beside the lens.
- **Light and pose.** The flash makes a hard shadow close behind him, a dark room, a bright forehead. Pupils are wide at night, and the lamp so near the lens that light comes back from the ground of the eye: red eyes. It does so when lamp and lens are less than about three degrees apart, seen from the eye; so near by they go away and far off they come.
- **Unkind to dark skin** where the wall behind is white: the sensorless flash is made for one distance and one tone. Whoever cared went nearer.
- **Here.** `redeye` comes where geometry says so, `date` burns figures into the corner.

## Photo booth, 1926 to today

- **What it is.** A camera nobody stands behind, direct on paper that is turned into a positive in the machine, four moments a few seconds apart, wet when it falls out (14).
- **Format.** A strip about 40 x 205 mm, often cut in two: `strip: 'pairs' | 'long'`. Black and white into the seventies, colour after.
- **Light and pose.** Frosted lamps at both sides of the glass and above: flat, from in front, a double light in the eyes. The curtain a forearm behind him. First ready, then a smile, then nonsense, then laughing at it.
- **Here.** `PH.moments`: four poses out of eight, moved by the muscles of the face, the neck and the eyes only. Whoever is over sixty, or sits before 1935, does it with half the fun. Each is exposed by itself.

## Passport photograph, 1918 to today

- **What it is.** 35 x 45 mm (now), two lamps of the same height at both sides, a plain light ground, the head 70 to 80 % of the height, straight, both ears, mouth closed.
- **In the page.** Pasted or held by eyelets, a stamp across its corner, paper with a pattern of waves. The words on ours are strokes that mean nothing, the arms in the stamp are nobody's.
- **Unkind to dark skin:** the ground has to be light, and a face before it is easily a shape. A good photographer lights ground and face separately and gives the face more; so does `office`.

## What a file says

A picture that looks like a photograph and is none must say so. `lib/made.cjs` writes it into every PNG, JPEG and WebP of these styles, from the library and from the editor: the IPTC word **algorithmicMedia** (made by an algorithm that no data trained; not `trainedAlgorithmicMedia`, which would be untrue here) as `Iptc4xmpExt:DigitalSourceType`, and one sentence for people (18). Nothing in the picture itself says it, and nobody's name is in either.

## What is still untrue

- Pores and wrinkles come from the camera; a large negative was retouched by hand, and nothing here does that.
- The machine that printed snapshots leaned towards the colour of the whole picture (a green lawn made violet faces). Ours always gets the light right.
- Real cards have a printed back, real slides a second language, real stamps a country.
- Kodachrome's edges are crisper than its film can see (developer that ran out beside a light place); no such edge is drawn.

## Sources

1. Kodak, *Tri-X 320 and 400*, publication F-4017: <https://125px.com/docs/unsorted/kodak/f4017.pdf>
2. Kodak, *Kodachrome 25, 64 and 200*, publication E-55, December 1996: <https://125px.com/docs/film/kodak/e55-1996_12.pdf>
3. Kodak, *Ultra Max 400*, publication E-7023: <https://125px.com/docs/film/kodak/E7023-Ultra_Max_400.pdf>
4. T. Vitale, *Film Grain, Resolution and Fundamental Film Particles*: silver .2 to 2 µm, what one sees as grain 6 to 30 and mostly 8 to 12: <https://cool.culturalheritage.org/videopreservation/library/film_grain_resolution_and_perception_v24.pdf>
5. Polaroid, *Time-Zero* data sheet: <https://juneleung.github.io/filmdoc/polaroid/timezfds.pdf>
6. Patents of Polaroid's integral film, for its white layer of titanium dioxide: <https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/4503138>; the measures of Instax are those Fujifilm gives: <https://fujifilm.com/ca/en/consumer/instax/film/contact-sheet>
7. B. Lavédrine, *PMG Topics* 5 (1993): <https://resources.culturalheritage.org/pmgtopics/1993-volume-five/05_14_Lavedrine.html>; E. J. Wall, *The History of Three-Color Photography* (1925), for the counts of grains; <https://en.wikipedia.org/wiki/Autochrome_Lumi%C3%A8re>
8. H. Wilhelm, *Monitoring the fading and staining of color photographic prints*, JAIC 21 (1981): <https://cool.culturalheritage.org/jaic/articles/jaic21-01-003.html>
9. J. M. Reilly, *The Albumen and Salted Paper Book*, chapter 11: <https://cool.culturalheritage.org/albumen/library/monographs/reilly/chap11.html>
10. *Cased Photographs: Daguerreotype*, AIC Conservation Wiki: <https://www.conservation-wiki.com/wiki/PMG_Cased_Photographs:_Daguerreotype>
11. *Tintypes*, AIC Conservation Wiki: <https://www.conservation-wiki.com/wiki/PMG_Tintypes>
12. Measured plates of wet collodion: <https://petapixel.com/2019/04/05/recreating-the-look-of-1850s-tintypes-in-digital-with-math-and-science>; Getty Conservation Institute, *Atlas of Analytical Signatures of Photographic Processes: Collodion*: <https://www.getty.edu/conservation/publications_resources/pdf_publications/atlas.html>
13. How a visiting card is dated: <https://blog.scienceandmediamuseum.org.uk/find-out-when-a-photo-was-taken-identify-a-carte-de-visite>
14. <https://en.wikipedia.org/wiki/Photo_booth>
15. Image Permanence Institute, *Graphics Atlas* (how each process is told from the others under a loupe): <http://www.graphicsatlas.org>
16. Lamps of Hollywood: <https://theslantedlens.com/2016/george-hurrell-hollywood-lighting/>
17. L. Roth, *Looking at Shirley, the Ultimate Norm*, Canadian Journal of Communication 34 (2009): <https://jlucasmckay.bmi.emory.edu/global/bmi510/Reference/shirley-cards.pdf>
18. IPTC, *Digital Source Type*: <http://cv.iptc.org/newscodes/digitalsourcetype/>
19. C. C. Cooksey, D. W. Allen, B. K. Tsai, *Reference Data Set of Human Skin Reflectance*, J. Res. NIST 122.026 (2017): <https://nvlpubs.nist.gov/nistpubs/jres/122/jres.122.026.pdf>
