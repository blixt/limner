# Body armour

What the pieces in `engine/wear-world-armour.js` are modelled on. Every link below was opened and read in December 2026. Where a measure came only from the summary of a search result, or was not found at all, it says so: do not quote those as facts.

A portrait shows the body from the neck to about the lower breast. Breast, shoulders and upper arms are made plate by plate; the back below the shoulders is one plain sheet, and skirts of mail, girdles and the strips at the hip mostly lie below the edge of the picture. The pieces suit people from 16 years.

## Mail: `outer_mail`

- **Gjermundbu, Norway, 10th century.** Rows of riveted rings (7.5-8.7 mm across, round wire 1.0-1.4 mm) by turns with rows of punched rings (7.5-8.4 mm, square in section), each ring through four others. Short body, short sleeves, no brass hem. About 5.5 kg today, perhaps 8-10 kg when whole. [The mail from Gjermundbu](https://sagy.vikingove.cz/en/the-mail-from-gjermundbu-norway/)
- **Brass edges.** Rows of copper-alloy rings along the edges are known from the 1st century on, three to ten rows deep: Gnezdovo six, Kuban three, Bojna five. [Decorative edging of mail armour](https://sagy.vikingove.cz/en/decorative-edging-of-mail-armour/)
- **Coppergate, York, 8th century.** The curtain of the helmet is of forge-welded rings, hung on an iron wire. [Coppergate Helmet](https://en.wikipedia.org/wiki/Coppergate_Helmet). Ring sizes of about 8 mm were seen only in a search summary.

So: `ring_mm` is the outer width of a ring, 8 as a rule. Rows lean to the left and to the right by turns, which is what keeps mail from looking like a grid. The plain hem ends in a loose row; `edge: brass` is a band of three rows at the neck and four at the sleeve. The pointed hem (`dagged`, on the sleeves) is known from medieval pictures and later Indian and Persian shirts; no find with measures was opened for it. The second layer over the shoulders with its hook (`cape_shoulders`) follows the usual description of Celtic and Roman mail, and is a guess in its details.

`make: coif` is a shirt with a hood of its own. It is drawn up when an open helmet (kettle hat, nasal helmet, spangenhelm, helm) is worn over it and otherwise lies back on the neck; `hood: up` and `hood: back` decide it. The helmet then sits a finger higher and has no strap under the chin. A curtain of mail on a helmet is made of the same rings as the shirt below it.

Mail is told in every medium in its own way: rows of small half rings in pencil, chalk, ink and wash, raised rings in stone, dotted lines in a manuscript. A painter of a new medium finds the rings with `SI.mail.arcs(B, {many, bend, tall})`: one short arc for each ring, in picture pixels, `{p: [x, y, ...], h: row, i: pixel}`, or null when no mail is worn. Pixels of mail are those whose `B.uv` x is over 150.

## Scales, lamellae, splints: `outer_scale`

- Scales were joined sideways with small staples of copper alloy and sewn in rows on linen, hemp or leather; the edges were wrapped in leather (Carpow). Golyamata Mogila: a cuirass with shoulder flaps, iron scales on leather. Nimrud: lames laced to each other. [Manning, The Organic Components of Scale Armour in Antiquity](https://www.bookandsword.com/wp-content/uploads/2023/11/manning_arma_organic_components_scale_armour_1_5.pdf)
- An Assyrian iron plate of the 8th-7th century BC, 6.4 x 2.7 cm. [Met 58.31.35](https://collectionapi.metmuseum.org/public/collection/v1/objects/324772)
- A leather scale armour of the Scythian or Subeixi culture, 70.5 x 40 cm. [Met 2000.66a-c](https://collectionapi.metmuseum.org/public/collection/v1/objects/26565)
- A Chinese scale armour of the 18th century. [Met 14.25.703](https://collectionapi.metmuseum.org/public/collection/v1/objects/22264)
- Scales of the heavy horse of the steppe and Persia: rounded, overlapping, bronze or iron, 1-2 mm thick, tied with wire through two or four holes. [Cataphract](https://en.wikipedia.org/wiki/Cataphract)

`shape: coin` sews on whole cast coins with a square hole, a stitch through each: the hide armour of a Tlingit warrior, with Chinese coins from the fur trade ([Bard Graduate Center](https://www.bgc.bard.edu/objects-exchange-hide-armor)).

`size_cm` is the width of one plate. Roman scales were often smaller (about 1.5 x 2.5 cm, from a search summary only); the usual 2.6 cm is chosen so that a scale can still be told in a portrait. No measured Sarmatian find was opened. The splints (`splint`) are a general type, not one find.

## Breastplates: `outer_cuirass`

- **Dendra, about 1450-1400 BC.** Breast and back of bronze, a collar for the throat, guards for the shoulders, holes along the edges for a lining; the edge of another plate from Dendra is turned round a bronze wire. [Encased in bronze](https://ancientworldmagazine.com/articles/encased-bronze-panoply-mycenaean-tomb-dendra). The piece can suggest this with `gorget: high` and `extra_shoulder_guards`, but the hoops at the hip are below the picture and the shape is not copied.
- **Argos, 750-700 BC.** A bell-shaped cuirass of bronze. [Foundation of the Hellenic World](https://fhw.gr/chronos/03/en/gallery/cph29.html). No measures were found. The lines under the breast and the arch of the ribs are raised lines (`bell`).
- **Muscle cuirass.** Apulian or Greek, 4th century BC: front 49.8 cm high, back 51 cm. [Met 1992.180.3a, b](https://collectionapi.metmuseum.org/public/collection/v1/objects/256134). From about 480 BC on. [Muscle cuirass](https://en.wikipedia.org/wiki/Muscle_cuirass). The page of the British Museum did not open.
- **Discs and mirrors.** An iron disc from an armour of "four mirrors", 21.9 cm wide and 3.2 cm deep. [Met 2002.499](https://collectionapi.metmuseum.org/public/collection/v1/objects/26590). A Persian or Indian set of four plates: breast and back 28 x 28 cm, sides 29.5 x 15.5 cm. [Met 36.25.18a-d](https://collectionapi.metmuseum.org/public/collection/v1/objects/24007). `disc` is a round disc of 22 cm on a harness; the four-cornered plate of the later char-aina is not made.
- **Gothic.** Two plates with flutes, 53.2 x 35.2 cm, 4.68 kg. [Cleveland 1916.1720](https://www.clevelandart.org/art/1916.1720). About 1475-85. [Met 29.150.77](https://collectionapi.metmuseum.org/public/collection/v1/objects/23143). `ornament: chased` gives the flutes on `plate`, and bands of leaves on the others.
- **Peascod, about 1580.** Armour that follows the padded doublet with its low point. [Peascod belly](https://en.wikipedia.org/wiki/Peascod_belly)

## Linen: `outer_linothorax`

A tube round the body, a yoke whose two flaps are tied down on the breast, a double row of strips below, sometimes scales on a part of it. [Linothorax](https://en.wikipedia.org/wiki/Linothorax). Alexander wears one with a Gorgon's head on the mosaic from Pompeii. [Alexander Mosaic](https://en.wikipedia.org/wiki/Alexander_Mosaic). No linen armour of this kind has survived to be measured: thickness, borders and the star on the flaps are taken from descriptions of vase paintings and are a guess. The Gorgon's head is not made.

## Hoops: `outer_segmented`

Kalkriese, Corbridge and Newstead are the three known types: hoops of iron on leather straps inside, guards over the shoulders, hinges and buckles of brass. [Lorica segmentata](https://en.wikipedia.org/wiki/Lorica_segmentata). Hoops about 5.5 cm wide and 0.8-1 mm thick; Corbridge A has eight, B and C seven; the upper plates are 1-1.2 mm. [Measurements given on Roman Army Talk](https://romanarmytalk.com/rat/printthread.php?tid=2318) (a forum, by people who build them). `bands` counts the hoops from the breast to the hip, `shoulders` the guards on one shoulder. The piece is nearest to Corbridge; the separate forms of Kalkriese and Newstead are not told apart.

## Quilted and covered: `outer_quilted`

- **Gambeson.** Linen or wool, quilted, stuffed with scraps or horsehair, or 18 to 30 layers thick. [Gambeson](https://en.wikipedia.org/wiki/Gambeson). Laces in front and the width of the pads are taken from what is usual in pictures: a guess.
- **Ichcahuipilli.** Unspun cotton between two cloths, sewn in lozenges, to the hips. [Ichcahuipilli](https://en.wikipedia.org/wiki/Ichcahuipilli). Leather borders and ties are from search summaries only.
- **Coat of plates.** Iron riveted inside cloth or leather. The graves at Visby (1361) hold some two dozen patterns, of 8 to about 600 plates. [Coat of plates](https://en.wikipedia.org/wiki/Coat_of_plates). Only the heads of the rivets and the edges of the plates pushing through the leather can be seen.

## Japan: `outer_japanese_armour`

- An armour (yoroi) of the early 14th century, 95.3 x 55.9 cm, 11.77 kg. [Met 14.100.121b-e](https://collectionapi.metmuseum.org/public/collection/v1/objects/22506)
- Lames of small plates 5-8 cm high, 2-4 cm wide and 1-2 mm thick, lacquered and laced; the plate across the breast, the shoulder straps, the shields for the upper arms; close lacing and spaced lacing; fittings of gilt copper. [Guide of the Kyoto National Museum, 2025](https://www.kyohaku.go.jp/eng/learn/assets/guides/2025_armor_guide_en.pdf). [O-yoroi](https://en.wikipedia.org/wiki/%C5%8C-yoroi)

`lacing` is a word here (`close`, `sparse`), so the silk cords take the colour of `cloth`. `metal` is the lacquer, `trim` the gilt fittings, `leather` the printed leather over the breast and the straps. No crest is put on anything.

## Shoulder guards: `extra_shoulder_guards`

`plate` is a bowl with four lames, after the armours of the 15th and 16th centuries; `laced` a small Japanese shield; `round` and `lion` are general forms: the lion is known from Renaissance armour in the antique manner and from statues, and no single piece was measured. One guard alone hangs on a strap across the breast, a pair on short straps at the neck.

## Metals

`bronze` is beaten, warm, brown in the hollows. `forged-iron` is dark. `armour-steel` (1300-1750) is polished by hand and greyer than steel of later mills. `mail`, `chased` and `lacquer-plate` belong to these pieces, and can be asked for elsewhere. They mirror a dark room with one window (`room` in `engine/wear-world-armour.js`; helmets have their own), as painters saw armour: dark plates, few and sharp lights, bright above and dark at the height of the eyes, never a sharp picture.
