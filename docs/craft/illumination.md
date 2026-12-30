# The painted page: what was in the pots (`SI.media.illumination`)

How a leaf is laid out, framed and aged stands in `docs/media/page.md`. This note is about colour and about how fine a mark could be: the table `POTS_` in `engine/media-page.js` holds what is said here, one row for each kind of scriptorium. The person stays the person: features, hair, depth of skin, every garment, every jewel. But a painter of 715 has no lapis lazuli and next to no gold, so a royal blue coat becomes indigo, and a painter in Ethiopia before the end of the 18th century has no green pot at all: his green is orpiment rubbed into indigo.

## Pots, by place and time

| Hand | Years | Had | Did not have, or is not known | Source |
|---|---|---|---|---|
| `insular` (Northumbria, Ireland) | 650-820 | red lead, orpiment, verdigris (or another copper green), indigo from woad, ochres, orchil (purple), vergaut (orpiment with indigo), gypsum and chalk, iron gall ink, soot | lapis lazuli: the blue of the Lindisfarne Gospels is indigo only, the earliest lapis found in an English book is from about 920. Gold as leaf, for a ground or a frame. As a touch it is known: two pages of the Lindisfarne Gospels have a little gold paint, one of them a carpet page and the other the Chi Rho [18]; none in the Book of Kells | [1], [2], [3], [4] |
| `carolingian` | 780-960 | lead white, red lead, vermilion, ochres, orpiment, indigo, azurite, lapis lazuli (rare, in frames and grounds), Egyptian blue (a last use of it), copper greens, orchil or folium, gold and silver | the green is not always the same salt of copper | [5], [6], [7] |
| `romanesque` | 960-1210 | the same, lapis lazuli and azurite more often, vermilion, orpiment, ochres, indigo, lac, a deep "bottle green" of copper in protein | lead-tin yellow; shell gold for grounds and frames: in our pages those are only leaf | [8], [9], [10] |
| `gothic` | 1200-1400 | lead white, vermilion, red lead, azurite, lapis lazuli laid over azurite, indigo, verdigris, malachite, brazilwood and madder pinks, weld, orchil, ochres, umber; lead-tin yellow and mosaic gold from about 1300 | no analysis of the Codex Manesse was found, so what it was painted with is not known | [11], [12] |
| `late_gothic` | 1380-1540 | all of these, mixed in many steps; shell gold | in Italian cuttings orpiment is rare (about one in a hundred of those measured), azurite is in about 58 % of them, lapis lazuli in about 30 % | [12], [13] |
| `byzantine` | 880-1400 | lead white, vermilion, red lead, orpiment, ochres, lapis lazuli, azurite, indigo, green earth, copper green, madder, gold | whether each workshop had both blues is not known | [14] |
| `ethiopian` | 1400-1900 | vermilion, orpiment, indigo, green as orpiment with indigo, brown, red and yellow earths, gypsum or lead white, charcoal; Prussian blue only on some works of the late 18th century and after | gold, a red lake, azurite: not found on the works that were measured. Copper green: a table of the Walters Art Museum seems to name it on a Gospel book of the early 14th century [17]; we could not read the table itself and leave it out | [15], [16] |

**Mixed and not mixed.** Early hands lay a pot as it is, or with white, and put a darker line on it. The green that is mixed is orpiment with indigo, not orpiment with a blue of copper. From the 13th century on two and three colours are mixed: azurite or lapis lazuli with a pink for violet, blue with yellow for green, vermilion with a lake for crimson. In the code each hand has its own list of mixtures (`more`), and everything with white and with black. Early hands and Ethiopia have six to nine colours in one sitter's clothes at most (`most`), late ones as many as they like.

**What it does to a sitter.** All cloths of one sitter are dealt out together, so two that differ stay two, and the darker one stays the darker. Purple wool is orchil with indigo in 715, lac with lapis lazuli in 1150, a lake with azurite in 1450, and a brown earth in Gondar, where there was neither a lake nor a violet. A bright orange turban is red lead; in Ethiopia it is orpiment with ochre. Lips and cheeks are red lead or vermilion in the flesh. Skin is mixed for each sitter from white, a red, ochre and ink, as deep as it is.

**Gold.** It is laid only where the hand had it. Somebody who asks for a gold ground on an insular page gets orpiment, which was that hand's gold; the touch that two pages of Lindisfarne have lies on one jewel of the sitter, the largest that is of yellow metal, in a few dots, and on nothing else.

**Gold on cloth.** Thread of gold in what the sitter wears is painted with powdered gold in gum, over the finished cloth and before the lines of the folds, in every hand that has leaf. That painters laid shell gold on draperies, hair and grounds is said of manuscripts in general by the Fitzwilliam Museum [19], and of a prayer book of about 1500 by the Victoria and Albert Museum, which found shell gold and mosaic gold there [20]. For Carolingian and Romanesque pages no analysis of the gold on a painted garment was found: rulers in cloth of gold are painted there, with what is not known, and we take it to be the same. Which thread is metal is asked of the stuff itself (`SI.potted`, `gilt`), so a yellow silk stays yellow.

**Today.** The colours are those of a page kept in a closed book: hardly faded. Losses, rubbing and browned parchment are laid over them (`docs/media/page.md`). Red lead and lead white that went black are not drawn, and copper green does not eat through the page.

## How fine

Our leaf is 128 mm wide and 820 to 1024 px, so a pixel is .12 to .16 mm. A quill or a pointed brush of squirrel hair made lines finer than that in every century, and the lines of the hand are not made coarser here. What is limited is what a painter would do with the pattern of a cloth (`mark`, in mm of the leaf):

| Hand | Smallest mark in a pattern | Cloth | Flesh |
|---|---|---|---|
| `insular` | .6 | one flat colour with a dark line and a pale one beside it, no light from a side | flat, features in line |
| `carolingian` | .35 | brushed in strokes, dark and pale | strokes of white and brown |
| `romanesque` | .5 | three flat tones side by side with a clean edge between them, folds as sharp facets, white threads on top | flat, red cheek, white on nose and brow |
| `gothic` | .35 | flat: one colour, a dark line for the fold and a thin wash of the same colour beside it, no light on the crest of a fold | parchment or a thin tint, red patches |
| `late_gothic` | .2 | modelled in fine strokes; woven patterns are painted as they are | modelled like a miniature |
| `byzantine` | .35 | four tones side by side, facets of light, dark lines | from dark to light in steps |
| `ethiopian` | 1.1 | flat; two or three lines side by side for a fold | flat, a red-brown line inside the black one |

These widths were judged by eye on the photographs listed in `docs/media/page.md`; no source gives them. A finer pattern comes out fewer and larger: a rare colour (a sprig, a thin stripe) counts for more than its size when the brush chooses the one pot it has in a spot. The nap of wool, the weave and the sheen of silk are not painted before 1380. A fur is strokes, lace is white line on the colour below.

## Sources

1. K. L. Brown, R. J. H. Clark, *The Lindisfarne Gospels and two other 8th century Anglo-Saxon/Insular manuscripts: pigment identification by Raman microscopy*, J. Raman Spectroscopy 35, 2004, [doi 10.1002/jrs.1110](https://doi.org/10.1002/jrs.1110); in short: [UCL case study](https://www.ucl.ac.uk/research-innovation/case-studies/2014/dec/science-art).
2. [The monks' tales](https://edu.rsc.org/feature/the-monks-tales/3007345.article), Royal Society of Chemistry: red lead, orpiment, verdigris, vergaut.
3. S. Bioletti and others, *The examination of the Book of Kells using micro-Raman spectroscopy*, 2009, [summary](https://www.medievalists.net/2014/01/the-examination-of-the-book-of-kells-using-micro-raman-spectroscopy/).
4. [What colour is that?](https://www.tcd.ie/library/exhibitions/preservation-conservation/whatcolouristhat.php), Trinity College Dublin.
5. C. Denoël and others, *Illuminating the Carolingian era*, Heritage Science 6, 2018, [doi 10.1186/s40494-018-0194-1](https://doi.org/10.1186/s40494-018-0194-1); and [doi 10.1186/s40494-018-0176-3](https://doi.org/10.1186/s40494-018-0176-3).
6. [Red lead in the Reichenau Epistolary](https://www.fitzmuseum.cam.ac.uk/illuminated/manuscript/discover/the-reichenau-epistolary/material/red-lead/folio/folio-74r), Fitzwilliam Museum.
7. Early manuscripts of Spain, 10th and 11th centuries: [PMC5095521](https://pmc.ncbi.nlm.nih.gov/articles/PMC5095521/).
8. *The colour of medieval Portuguese illumination*, Universidade Nova de Lisboa, [page](https://novaresearch.unl.pt/en/publications/the-colour-of-medieval-portuguese-illumination-an-interdisciplina/): lac and bottle green in scriptoria of the 12th century. Read in summary only.
9. The Liber Floridus of the 12th century: lapis lazuli, azurite, caput mortuum, vermilion, orpiment, lead white. Read in summary only.
10. The Spanish study [7] for the years just before.
11. English books of the 14th century: a [thesis](https://core.ac.uk/download/187093124.doc) with vermilion, orpiment, azurite, verdigris, organic pinks, silver, lapis lazuli over azurite.
12. [Differences in palette](https://www.fitzmuseum.cam.ac.uk/illuminated/manuscript/discover/book-of-hours/material/differences-in-palette-172), a Book of Hours in the Fitzwilliam Museum.
13. L. Burgio, R. J. H. Clark, R. R. Hark, *Raman microscopy and x-ray fluorescence analysis of pigments on medieval and Renaissance Italian manuscript cuttings*, PNAS 2010, [PMC2851883](https://pmc.ncbi.nlm.nih.gov/articles/PMC2851883/).
14. For Byzantium the icons were used as well: see `docs/craft/tempera_gold.md`. Measured books are few.
15. On the pigments of Ethiopian paintings, Journal of the American Institute for Conservation 44, 2005, [text](https://cool.culturalheritage.org/jaic/articles/jaic44-01-004_4.html).
16. A. Wion, *An analysis of 17th-century Ethiopian pigments*, [halshs-01247283](https://shs.hal.science/halshs-01247283).
17. *A technical study of the materials used for the writing and illumination of Ethiopian manuscripts*, Journal of the Walters Art Museum 78: https://journal.thewalters.org/volume/78/note/ethiopian-manuscripts/ (read in summary only).
18. The Lindisfarne Gospels, folio 26 verso, a text of the British Library as given by the [State Library of South Australia](https://digital.collections.slsa.sa.gov.au/nodes/view/2099): one of two pages with gold paint. Read in the summary of a search only.
19. [Painting in gold and silver](https://colour-illuminated.fitzmuseum.cam.ac.uk/explore/painting-in-gold-and-silver), Fitzwilliam Museum.
20. [A prayer book fit for a king](https://www.vam.ac.uk/blog/caring-for-our-collections/a-prayer-book-fit-for-a-king), Victoria and Albert Museum: shell gold and mosaic gold in a book by Jean Bourdichon.
