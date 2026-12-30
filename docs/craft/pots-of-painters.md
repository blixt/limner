# The colours of those who mixed: oil, panel, miniature, pastel, gouache, wash

What a painter could have on his palette, in his box of sticks or of cakes, by the year, and how `engine/media-oil-pots.js` holds a picture to it. Numbers in brackets are the sources at the end. (S) from a source, (M) measured by a maker or a museum, (E) by eye or by reckoning, (?) not known.

## The rule

A rock painter has four pots, and his sitter's clothes are dealt out among them. Whoever mixed on a palette was not poor. He could make nearly every colour, only not a *purer* one than his purest pigment of that hue at that lightness. So nothing is dealt out here and nothing is made duller across the board:

1. `SI.pots.of.oil` and the other five say which pigments stood in the workshop that year and which were mixed. The chest reckons all the mixtures (1,900 to 5,500 of them).
2. From these comes one smooth table: how much colour each hue can have at each lightness. Between two neighbouring mixtures lies what the two give together, a little greyer. The table is made once for every span of years in which nothing new came (20 to 50 ms on a quiet Mac).
3. A colour with less than seven tenths of that stays exactly as it is. Above, it bends gently towards the limit, at its own lightness. There is no nearest colour and no step anywhere, so light and shade keep all their tones.
4. What cannot be mixed is replaced by what a painter would take: a royal blue leans a little to lapis or cobalt, a magenta to crimson, a light orange to yellow, never more than 12 degrees of hue; a loud light colour is laid a touch deeper.

Whoever is painted in ordinary clothes sees no difference. It shows on a violet, magenta, cyan, bright green or bright orange coat, in feathers, and on loud walls.

**What there was not, or is no longer**

| wanted | before | what stood there instead |
|---|---|---|
| a clear violet | 1859, cobalt violet, the first pigment that is violet by itself [1] | red lake with blue: a greyish plum. Such mixtures have often lost their red and look blue today [2] |
| a loud orange | chrome orange and the cadmiums, 1815 to 1910 [1, 3] | vermilion or red lead with yellow; realgar was rare [1] |
| a loud pink, magenta | quinacridone 1958 [4] is the first that stays. There *were* loud ones before: lakes of aniline dyes from the 1860s and geranium lake (eosin), in tubes from about 1880 and much used, by Van Gogh among others [3, 12, 20, 21]. They have faded, many to a pale or brownish rose or to nothing | what is seen in such pictures today: cochineal, madder or alizarin (1868 [3]) with white, a pink that leans to rose, never to violet |
| a bright covering green | emerald green 1814 [1] | verdigris (cool), malachite (pale), blue with yellow (dull). Glazes of verdigris in oil have often gone brown [2] |
| a pure cyan | cerulean 1862 comes near; phthalocyanine blue 1935, green 1938 [4] | azurite with white or with verdigris, blue verditer: pale and greenish |
| a bright yellow | chrome yellow 1814 to 1816 [1] | lead-tin yellow until about 1750, then Naples yellow, in water gamboge |
| a cheap strong blue | Prussian blue, soon after 1704 [1] | azurite, smalt; ultramarine for who could pay. Smalt in oil has often gone grey or brownish [5], so it does not count as a blue here but as the grey blue it has become |

## The pigments

Years are when painters had it, not when a chemist first saw it. Hex values are the colour of the covering pigment, those of strong modern pigments with the touch of white that opens them; where a maker publishes L\*a\*b\* of his paints (M) they were set from that [6], the others are the shared table of `pots.js`, (E).

| pigment | years | in |
|---|---|---|
| lead white | throughout | all but pastel's chalk and the bare sheet of a wash |
| zinc white | 1834 as Chinese white for water, about 1860 usual in oil [3] | all but pastel; in a wash as touches on the lights |
| titanium white | 1921 | oil, miniature, gouache |
| ochres, umber, sienna, green earth, bone black, charcoal | throughout | all |
| Cassel earth | from about 1600 (?), in a pastellist's stock of 1788 [7] | all |
| bistre | soot of beech wood in water; out of use when sepia came [8] | miniature, wash |
| sepia | as a wash about 1780, Seydelmann in Dresden [8] | miniature, wash |
| vermilion, red lead, orpiment | throughout, orpiment and red lead till the 19th century [1] | all; red lead not in washes |
| madder, cochineal | cochineal from the 16th century; the shared table does not tell kermes and lac from it | all |
| alizarin | 1868, sold in England 1891 [3] | all |
| cadmium red | 1910 (patent 1892, one maker 1907) [4, 9] | all |
| naphthol red, Hansa yellow | 1911 to 1912, 1909 to 1910 [4] | all |
| pyrrole red | found in the early 1980s [4]; colour measured by a maker (M) [6] | all |
| lead-tin yellow | about 1300 to 1750 [1] | oil, panel, miniature |
| Naples yellow | 1630 to 1850 and after [1] | oil, pastel |
| gamboge, Indian yellow | gamboge in water, as in Turner's washes; Indian yellow till about 1910 [1, 10] | miniature, gouache, wash; oil only the latter |
| chrome yellow, chrome orange | 1814 to 1816 [1, 3] | all |
| cadmium yellow, cadmium orange | about 1840 to 1845, 1862 [1, 3] | all |
| cobalt yellow (aureolin) | 1861 [1, 3] | miniature, gouache, wash |
| azurite; blue verditer, the same made by hand | throughout, rare after the 17th century; 17th to early 19th century [1, 10] | all but wash; all |
| smalt | 16th to 18th century [1, 5] | all but wash |
| ultramarine | throughout, dear; made artificially from 1828 [1] | all |
| Prussian blue | 1706 | all |
| cobalt blue | 1807 [1, 10] | all |
| cerulean | 1862 [3] | all |
| phthalocyanine blue, green | 1935, 1938 [4] | all |
| malachite, verdigris | throughout; verdigris ceased with viridian [1] | all |
| emerald green | 1814 till about 1950 [1] | all |
| cobalt green, chromium oxide, viridian | 1835, about 1840, 1859 [1, 3] | all |
| cobalt violet, manganese violet | 1859, 1890 as a paint [1] | all; manganese violet found in the crayons of Munch [11] |
| dioxazine violet, quinacridone | 1952, 1958 [4] | all |

**Left out on purpose:** aniline mauve and magenta of the 1860s, pure scarlet of 1814, geranium lake (eosin, from about 1880): they were sold, painters used them, and they have faded [3, 12, 20, 21]; these pictures are shown as such works are seen now, not as they left the easel. That is a choice of ours. A print shop's magenta and eosine (`ukiyoe.md`) are kept as strong as on the sheets that were kept in albums. Fluorescent paints: a scan cannot show them. Manganese blue (1935 to 1990): it adds nothing beside phthalocyanine.

A painter in Kyoto, Agra or Cusco who works in one of these six techniques has the same table, because the engine means the European technique by them; what the traditions of those places had is in their own notes. Whoever lived before a technique existed gets the pigments of its first years (oil 1500, panel 1420, miniature 1520, pastel 1660, gouache and wash 1500). (E)

## By technique

**Oil** (`oil`). Everything above. Transparent pigments may be laid coat over coat: they take the same share of the light each time and grow deep without growing grey. That is how the dark reds, greens and blues of cloth were made, and why the table goes on far into the dark (`COATS`). Black in fat under varnish goes down to L\* 3.

**Panel** (`panel`, before about 1600). The same palette with the year of the panel: azurite, verdigris, lead-tin yellow, madder and cochineal over a white chalk ground. The greens and blue-greens of grounds between 1500 and 1560 are azurite with verdigris and white, and stay.

**Miniature** (`miniature`). First vellum on a playing card. In Hilliard and Oliver were found lead white, carbon and bone black, azurite, ultramarine, indigo, smalt, red lead, vermilion, haematite, red lakes that have faded, lead-tin yellow and yellow lakes, copper greens, ochre, orpiment under gold, shell gold and shell silver; green was mostly blue with yellow [13]. From about 1700 ivory: Rosalba Carriera, in Britain Bernard Lens. The flesh is stippled in clear colour so that the ivory shines through, clothes, hair and ground often in covering colour [14, 15]. Cobalt blue from 1803, emerald green from the 1830s, viridian from 1859 were found in English ones [16].

**Pastel** (`pastel`). Dry powder with chalk or kaolin and a breath of gum. La Tour: chalk and kaolin, vermilion, red ochre, umber, yellow ochre and yellow lake, azurite, Prussian blue, bone black [17]. A shade card of 1746 had 80 colours; the stock of a dealer in 1788 had no green pigment at all, greens were mixed of yellow and blue and turn blue as the yellow lake fades [7]. So no glaze and no black deeper than the powder (`coats: false`): the darkest pastel stays a good deal lighter than the darkest oil. The later box is that of Munch: ultramarine, chrome yellows, Prussian blue, manganese violet, viridian, madder, vermilion, a copper arsenic green [11].

**Gouache** (`gouache`). Gum colour with white in every one, so no glazes either. Poster colour at the end of the 19th century, designers' gouache in tubes from the 1930s (Winsor & Newton give 1937) [18]. The five pots of a cloth are first brought within reach of the year, then painted; a last look at the whole sheet catches what mixing on the sheet has made louder. That look bends only the last twelfth (`knee: .92`): bent twice from seven tenths on, a modern red came out a fifth duller than its own pot.

**Wash** (`wash`). What `SI.media.wash` draws is a portrait in water-colour tints over pen or pencil, 1500 to 1865 and later. Its lights are the sheet left bare, and the broad ones always are. "No white at all" was the creed of some teachers and no fact about the works: a portrait of Harriet de Wint by William Hilton has "white bodycolour highlights" [22], a seated lady of 1830 by Frederick Cruickshank is in "watercolour and body-colour" [23], a girl by W. H. Hunt of about 1830 has dots of white in her eyes [24], and Chinese white was sold for such touches from 1834 [3]. So ours has a few touches of white with the point of the brush, on the crests of linen, on pearls and shell: in none before 1800, in three of ten to 1833, in eight of ten from 1834 (the shares are ours, E). In Holbein's drawings chalk, vermilion, yellow ochre and lamp black were found besides. Turner's box: gamboge, quercitron, Indian yellow, vermilion, iron oxides, Prussian blue, indigo, cobalt blue after 1807, blue verditer, rose madder, chrome yellow from 1816 [10]. Asked for with `medium.style: 'bistre'` before 1780, there is one brown ink for everything: then its chest holds bistre, black and white and nothing else.

## How fine it could be

| | how large (reference works, from the museums' own records) | the finest mark | what follows |
|---|---|---|---|
| panel, 1460 to 1550 | 21 to 60 cm high (8) | a hair of a pointed brush, thread by thread in brocade and fur | finer than our sheet can show; nothing taken away |
| oil | mostly near life size | brush of a few hairs in the lights | fine manners as they were; the loose manner has only broad strokes |
| miniature | 49 to 80 mm high, once 113 (13) [19] | touches and dots of about .1 to .2 mm, that is 1.5 to 3 pixels of our sheet (E) | hair, lace and a printed flower yes; the threads of a cloth no: at a ninth of life size a thread is .03 mm. White linen is *painted*: grey in its folds and opaque white on its lights, thick enough to stand up in Hilliard's ruffs [16, 25]; on three ivories by Engleheart the white of the dress is bismuth white [15] |
| pastel | 57 to 64 cm before 1802 (10 of 12), 29 to 69 later | a stick some millimetres broad, softened with finger and stump; a sharpened chalk or a wet touch for eyes, buttons and lace [7] | "more difficult to use than oil paint for hard or precise objects such as lace, gold braid or metal buttons" [7]: they are given in dabs |
| gouache | 30 to 47 cm (`gouache.md`) | .5 mm, a flat brush for the rest | patterns touched in larger and sparser than the stuff |
| wash | 13 to 20 cm, some 33 to 43 (9) | the point of a brush, a pencil line of .2 to .3 mm (E) | one flat wash for each dye, two or three laps for the folds and for the shade of flesh, each with an edge that has dried crisp here and was drawn out with clean water there; no weave, no soft gradient over a whole cloth |

How the threads melt in miniature and pastel (`SI.painted.print`, `drawn-colour.js`): the light on a cloth and what its colour has beyond its one dye are averaged at the breadth of a brush. Where nine neighbouring pixels together differ from that average there is a fold, and it stays; a single pixel never decides, or every hole in a weave would be left as a speck. What differs in colour over a brush's breadth is a print, a cross or a bead, and stays too. In white and undyed cloth a grey spot is a thick thread and no print, and threads that were sorted as two whites count as one cloth.

## Sources

1. ColourLex, pigments and their time lines: https://colourlex.com/pigments/pigment-timelines/
2. National Gallery of Art, Washington, "Pigment alteration and color change": https://www.nga.gov/sites/default/files/2025-12/pigment_alteration_and_color_change.pdf
3. F. Mann, "Brushing the Surface: the practice and critical reception of watercolour techniques in England 1850-1880", thesis, Oxford Brookes 2011, appendices II and III (colourmen's lists).
4. B. MacEvoy, handprint, "synthetic organic pigments", as kept at https://bertverhees.github.io/pigmt1d.html
5. M. Spring, C. Higgitt, D. Saunders, "Investigation of pigment-medium interaction processes in oil paint containing degraded smalt", National Gallery Technical Bulletin 26, 2005: https://www.nationalgallery.org.uk/upload/pdf/spring_higgitt_saunders2005.pdf
6. Golden Artist Colors, pigment data with L\*a\*b\*: https://goldenartistcolors.com/products/golden-artist-acrylics/fluid/pigment-data (also `/open/` and `/soflat/`). Cobalt and manganese violet after the values of handprint [4], partly by eye.
7. N. Jeffares, "Prolegomena to Pastels & pastellists": http://www.pastellists.com/Misc/Prolegomena.pdf
8. CAMEO, Museum of Fine Arts, Boston, "Sepia": https://cameo.mfa.org/wiki/Sepia
9. CAMEO, "Cadmium red": https://cameo.mfa.org/wiki/Cadmium_red
10. Wallace Collection, "Turner's watercolour materials and techniques": https://www.wallacecollection.org/explore/explore-in-depth/turner/turners-watercolors/turners-watercolour-materials-and-techniques/
11. "Edvard Munch's crayons", Scientific Reports 11, 2021, 7152: https://www.nature.com/articles/s41598-021-86031-6
12. Geranium lake sold from 1880 and fading in light: "Bright new colours: the history and analysis of fluorescein, eosin, erythrosine, rhodamine": https://dare.uva.nl/id/e226300f-67ec-4601-86c7-0f588a0378bb (abstract only)
13. Hilliard and Oliver, Heritage 4, 2021, 64: https://www.mdpi.com/2571-9408/4/3/64
14. V&A, portrait miniatures: https://www.vam.ac.uk/articles/portrait-miniatures
15. Bernard Lens III, New Orleans Museum of Art: https://noma.org/?p=51115; Engleheart's whites, Minerals 14, 2024, 723: https://www.mdpi.com/2075-163X/14/7/723
16. Fitzwilliam Museum, "Unlocking miniatures", terminology: https://unlocking-miniatures.fitzmuseum.cam.ac.uk/terminology
17. Brunel-Duverger and others 2023 on La Tour, as summed up in [7]; the paper itself was not read.
18. Winsor & Newton, history: https://www.winsornewton.com/pages/about-us
19. Sizes: open access records of the Cleveland Museum of Art and the Metropolitan Museum for the works listed in `docs/references`.
20. Eosin red, sold as geranium lake, in Van Gogh's landscapes, irises and roses, and how it has faded: Heritage Science, 2021: https://doi.org/10.1186/s40494-021-00489-1; 2017: https://doi.org/10.1186/s40494-017-0131-8
21. CORDIS, "Why red pigments fade in historical art works" (geranium lake can go within months in daylight): https://cordis.europa.eu/article/id/448740
22. Fitzwilliam Museum, Cambridge, William Hilton II, Harriet de Wint: "watercolour and white bodycolour highlights over traces of graphite" (read as an extract of a search).
23. V&A, "Portrait of a lady seated in an armchair", Frederick Cruickshank, 1830: https://collections.vam.ac.uk/item/O14994/
24. W. H. Hunt, Portrait of a Girl, about 1830 (read as an extract of a search). How often painters of portraits did so is not known to us: we found no count.
25. V&A and Royal Collection Trust on Hilliard's lace, dribbled in thick white (read as extracts of a search).
