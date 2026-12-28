# Crowns, beast helms, war suits, pelts

What kings, priests and picked warriors wore, in seven pieces. Crowns and diadems are made in `engine/wear-world-royal-*.js` on a goldsmith's bench (`wear-world-royal-bench.js`: sheets sawn out and beaten, stones in raised settings, pearls on wire, filigree, enamel, hinged plates); beasts, pelts and claws in `engine/wear-world-regalia.js`. `engine/media-atelier-z-crowns.js` gives the makers that work flat the outline of each. This page says how to ask for one, which real things each was built from, and what is guessed.

```js
{slot:'head',  id:'head_crown', make:'closed', arches:2, stones:'both', cloth:{name:'velvet', col:'#6e1a22'}}
{slot:'outer', id:'outer_warrior_suit', beast:'jaguar'}, {slot:'head', id:'head_beast_helm', beast:'jaguar'}
```

All of it belongs to people of rank or to people who had earned it. Nobody gets it by chance: it is there for those who ask. It shows a type of person, never a named one.

## The settings

| Piece | Setting | What it does |
| --- | --- | --- |
| `head_crown` | `make` | see below |
| | `height_cm` | height over the brow, 2 to 50. Each make has its own usual height (from the records, and for `mitre` and `tiara` by the year) and its own least and most |
| | `form` | which kind of a make; without it the year or the sitter chooses. `stemma`: `band`, `flared`, `points`. `tiara`: `woven`, `cone`, `bulged`. `double`: `early`, `late`. `achaemenid`: `plain`, `stepped`. `sasanian`: `merlons`, `crescent`, `wings`. `ming_phoenix`: `two_phoenix`, `dingling`. `spire`: `siam`, `burma`. `bead_fringe`: `great`, `open`. `steppe_diadem`: `garnets`, `trees` |
| | `arches`, `dip_cm` | `closed` only: 0 to 4. 1 is the crown of eight plates with a single arch; `dip_cm` is how far the arches sink in the middle, 0 to 6 |
| | `leaf`, `finial` | `lily`, `strawberry`, `trefoil`, `clover` on the rim; `orb` (ball and cross), `lily` or `stone` on the top |
| | `stones` | `gems`, `pearls`, `both`, `none` |
| | `fringe_cm` | what hangs, 0 to 70: the veil of `bead_fringe`, strings of `coral`, `korean_gold`, `bead_drum`, `ming_phoenix`, chains of `stemma` and `hungary`, ribbons of the Nile and of `sasanian`, the red wool of `inka_fringe` (`width_cm` is how broad that is) |
| | `lappet_cm` | `nemes`: how far the two ends reach down the breast, 0 to 24 |
| | `peak_cm` | 0 to 26. `turquoise` and `circlet`: how far the point stands over the band. `coral`: the upright point on the cap of a queen mother, 15 to 21, measured from the brow. `vulture`: the two plumes of feast days (on walls only) |
| | `tiers`, `points`, `uraeus` | crowns on the tiara 1 to 3, trees of `korean_gold` 3 or 4, rows of leaves on the spire 3 to 10; rays, large leaves or plates 0 to 24; `false` takes the cobra off an Egyptian crown |
| | colours | `metal`, `cloth`, `trim`, `lining`, `stone` {col, col2, col3}, `feather` |
| `head_diadem` | `make` | what is bound round a head, see below |
| | `height_cm`, `width_cm` | height of the band or wreath, 1 to 18; how wide a ring stands off (`wound`, `nautilus`), 12 to 32 |
| | `finial`, `leaf_cm`, `berries` | wreaths: `medallion`, `stones` or `none` over the brow; length of a leaf 1.5 to 7; berries or acorns |
| | `rows`, `points`, `fringe_cm`, `form` | rolls of the `infula` 3 to 7; studs 6 to 30; the ends behind 0 to 70; `fields`: `plain`, `bars`, `rosettes` |
| | colours | `metal`, `cloth` (a green one makes living leaves), `trim` (ribbons), `lining`, `stone`, `bead` |
| `head_beast_helm` | `beast` | `jaguar`, `eagle`, `coyote`, `lion`, `wolf`, `boar`, `bear` |
| | `make` | `open_jaws`: a carved head, the face between the jaws. `skin_over`: the skin laid over the head. Without it lion, wolf, bear and boar are skins, the others carved |
| | `paws` | `false` leaves out the forelegs knotted on the breast |
| | colours | `fur`, `feather`, `feather2`, `feather3`, `horn` (beak), `bone` (teeth), `stone` (eyes) |
| `outer_warrior_suit` | `beast`, `quilted` | `jaguar`, `eagle`, `coyote`, or `plain` rows of feathers; the cotton armour shows at the neck |
| | colours | `fur`, `feather`, `feather2`, `feather3`, `cloth`, `trim`, `lining` |
| `outer_pelt` | `beast`, `make`, `paws` | `leopard`, `lion_mane`, `bear`, `wolf`, `jaguar`, `ermine`; `over_shoulders`, `across`, `collar`. `ermine` with `collar` is the cape of a king: white, shorn close, with the black tips of the tails in rows |
| | `long_cm` | how far it reaches down from the neck; without it each make has its own length |
| `neck_claws` | `what`, `n`, `size_cm`, `drop_cm` | `bear_claws`, `lion_teeth`, `leopard_teeth`, `boar_tusks`, `shell_disc`, `gold_discs` |
| | colours | `bone`, `metal`, `trim` (beads), `cord`, `fur` |
| `head_ring_world` | `make`, `thick_cm`, `plume`, `plume_cm`, `flaps_cm`, `beast` | `headring`, `fur_roll`, `padded`, `mane`; `plume` is `none`, `crane`, `ostrich`, `balls` or `pad` (a cushion of short black ostrich feathers, `plume_cm` high); `flaps_cm` the flaps of skin at the ears; `beast` is the fur of the roll. For `mane` the length of the hair is `plume_cm`; `mane_cone` is the tall cone of a Maasai, `plume_cm` its height (both made in `engine/wear-plumes-crowns.js`, `brow` `gilt` `ribbed` `plain`) |

`fur: {col, col2}` changes the ground and the spots of a coat, or its long hairs where it has no spots. In an outfit `"col":"same"` in `fur` or a `feather` is the colour the earlier piece got, so that suit and helm come from one beast.

The face is always open to view, between the jaws and also behind the beads of `bead_fringe`. The helm is not made for anybody under 14. An editor offers helms, war suits and head rings from 16 and pelts and claws from 14. Crowns are for every age: a child could be a king.

## The crowns

Years are those the editor shows. They are round and meant for a picture, not for a museum label. "Met" is the Metropolitan Museum of Art in New York; the links go to its open data.

| `make` | Years | Built from |
| --- | --- | --- |
| `circlet` | from 400 | Plain band, as under coronets: [Coronet](https://en.wikipedia.org/wiki/Coronet) |
| `iron_band` | 500-1000 | Six hinged plates with stones and enamel, 22 stones, no arches: [Iron Crown](https://en.wikipedia.org/wiki/Iron_Crown) |
| `lilies` | 1000-1600 | Band of 4 cm with hinged joints, eight large leaves of 6 to 7 cm and as many small ones, stones in raised settings between pairs of pearls, as French and English kings of the 13th and 14th century have them in stone and on seals: [Coronet](https://en.wikipedia.org/wiki/Coronet). `leaf: 'strawberry'` for England and the north |
| `closed` | from 960 | With `arches: 1` the [Imperial Crown](https://en.wikipedia.org/wiki/Imperial_Crown_of_the_Holy_Roman_Empire): eight round-topped plates (front 14.9 x 11.2 cm, sides 9 to 12), stones and pearls in open settings, filigree, cross on the front plate, arch in pierced lobes. With 2 to 4 the crown of later kings: an open crown under straps set with pearls, ball and cross on the top, a cap of velvet inside |
| `rays` | 250 BC-AD 330 | Band with rays for the sun, first on Ptolemy III, common on Roman coins of the 3rd century: [Radiant crown](https://en.wikipedia.org/wiki/Radiant_crown). With fewer than ten `points` they are broad and jewelled, as an empress of Constantinople wears them |
| `white`, `red`, `double` | 3200-30 BC | White: 40 cm, leaning back, a round bulb. Red: a ring that widens forward, a flat slab behind, a wire that curls. Double: until 2000 BC short in a high ring, later 45 cm, as Sety I wears it at Abydos (photograph Livius.org); [Crowns of Egypt](https://en.wikipedia.org/wiki/Crowns_of_Egypt); [Met 28.3.294](https://www.metmuseum.org/art/collection/search/552537). No crown of a pharaoh has been found, all sizes are from pictures |
| `blue` | 1550-300 BC | 21 cm over the brow, 29 cm deep, a ridge from the temple up to a point behind, rows of small rings, the cobra in two loops. Painted on a wall it is one deep blue shape without rings, with a corner behind and a yellow line that rolls up over the temple: [Seti II, Met 34.2.2](https://www.metmuseum.org/art/collection/search/544752), [Amenhotep III, Met 56.138](https://www.metmuseum.org/art/collection/search/544477); on the wall [Met 15.5.1](https://www.metmuseum.org/art/collection/search/557768) |
| `nemes` | 2650-30 BC | One cloth, laid over a gold band on the brow and folded behind the ear, which stays free: pleats of about 1 cm that run back over the skull and level across the flat wings (34 cm wide at the chin), a sharp fold between the two, ends on the breast, a bound tail: [Met 2021.41.94](https://www.metmuseum.org/art/collection/search/329872), [sphinx of Hatshepsut, Met](https://www.metmuseum.org/art/collection/search/544442), [Thutmose III](https://www.livius.org/pictures/a/egypt/18th-dynasty/thutmose-iii-1), [Nemes](https://en.wikipedia.org/wiki/Nemes) |
| `kush` | 750-300 BC | Close cap of gilt leather set with small rings that touch, with a round lobe before the ear; gold band; two cobras side by side, the hood as broad low down as above, whose bodies lie in loops over the cap; two ribbons: [statue of Aspelta, Kerma](https://commons.wikimedia.org/wiki/File:Aspelta%2C_Kerma_Museum.jpg), [Anlamani, Boston](https://commons.wikimedia.org/wiki/File:Anlamani-Statue-CloseUpOfHead_MuseumOfFineArtsBoston.png). `cloth` with another stuff than leather or metal is not taken over |
| `vulture` | 2450-30 BC | A gold vulture over the wig of a queen: scales on the cap, on each side a broad wing in three orders of feathers that comes down to the jaw, the long ones apart from each other with a rib in each, a claw with a ring behind it, the tail as a short fan of nine feathers at the back; blue and green cells in the wings only with `stone.col2`; for feasts two plumes on a red base, on the wall of Nefertari's tomb ([copy, Met](https://www.metmuseum.org/art/collection/search/557811)) |
| `achaemenid` | 550-330 BC | The year chooses. `stepped`, to 480 BC: a low ring of 7.5 to 9 cm with points in steps over a row of rosettes with twelve petals, [Darius at Bisotun](https://www.livius.org/pictures/iran/behistun/behistun-darius-relief-darius). `plain`, after that: a smooth ring of 14 to 18 cm, wider above, [Xerxes at Persepolis](https://www.livius.org/pictures/iran/persepolis/persepolis-palace-of-xerxes/persepolis-palace-of-xerxes-relief). With `cloth: {name:'velvet'}` it is the high red crown of the shahs after 1796, pearls and stones on velvet: [Kiani Crown](https://en.wikipedia.org/wiki/Kiani_Crown) |
| `sasanian` | 224-651 | Each king had his own. `merlons` to 437: [head of a king, Met 65.126](https://www.metmuseum.org/art/collection/search/325717); `crescent` 438 to 458: [coin of Yazdgard II](https://www.livius.org/pictures/a/iranian-royal-portraits/yazdgard-ii-coin); `wings` after. A close cap of silk in the band, over it a globe of ribbed silk on a short stem, two pleated ribbons that swing out behind. The crescent of `crescent` stands before the globe and turns with the one who looks, as on the coins: its horns are seen from the side too |
| `steppe_diadem` | 200 BC-AD 500 | `garnets` (from 350): three hinged plates of 4.4 cm paved with garnets, two eagle heads in the middle, [the diadem from Kerch](https://www.livescience.com/archaeology/crown-of-kerch-a-1-600-year-old-gold-gem-studded-diadem-found-in-the-grave-of-a-hun-noblewoman). `trees`: a gold band with stags and trees, from the Khokhlach barrow on the Don: [Silk Road Seattle](https://depts.washington.edu/silkroad/museums/shm/shmeeur.html) |
| `korean_gold` | 400-600 | Three trees with arms like steps, two antlers, some sixty curved jades and two hundred small discs that hang on wire, edges with punched points, strings at the ears, a dark cap of silk inside (a guess): National Treasures 191 (27.5 cm) and 87 of Korea, [Crowns of Silla](https://en.wikipedia.org/wiki/Crowns_of_Silla) |
| `coral` | from 1450 | Net of long coral beads, one for each side of a mesh, close on the skull, clusters at the temples: [head of a king, Cleveland 1938.6](https://clevelandart.org/art/1938.6); a real cap of 25 cm in H. L. Roth, Great Benin, 1903. Here and there a mesh or two is empty. `peak_cm`: the point of the queen mother, a cone that stands upright and only leans forward a little, one net from the band to the knob, meshes smaller as it narrows, five long beads on the band, at each temple two stars of beads that stand up one over the other: bronze heads in [Berlin](https://id.smb.museum/object/210876), [Vienna](https://www.weltmuseumwien.at/object/?detailID=441058/) and London |
| `bead_fringe` | from 1700 | Yoruba. `great`: a cone in three zones of beads with two faces, a bird, a veil: [Cleveland 1995.22](https://clevelandart.org/art/1995.22), cone 35 cm, fringe 55 cm. `open`: a brow band with six open arches, as the king of Ife wore it in December 1910 (L. Frobenius, The Voice of Africa) |
| `inka_fringe` | 1200-1572 | A braid wound five times round the head, open above, and a fringe of scarlet wool 12 cm wide and 7 high, some thirty threads from each small gold tube, down to the eyebrows and no further, two feathers over it: Guaman Poma, 1615, and Pedro Pizarro, who saw it; [Mascapaicha](https://en.wikipedia.org/wiki/Mascapaicha) |
| `mitre` | from 1050 | Two stiff boards, flat and straight-edged also from the side, a deep V between them, a band round and one upright, two bands behind. The year gives the height: 15 cm in the 12th century, 17 with straight slopes and a sharp point in the 13th, 18 to 26 to 1450, 31 to 1550, 35 later. Bands of the 13th century have round fields and scrolls in gold thread. One of about 1200 lies 23.5 cm high and 33 wide, sewn flat: [V&A O118354](https://collections.vam.ac.uk/item/O118354); tall later: [Cleveland 2011.153](https://clevelandart.org/art/2011.153). An abbot's has bands of white |
| `tiara` | 1200-1963 | One crown on a woven cone, [Subiaco, about 1219](https://commons.wikimedia.org/wiki/File:Pope_Innocent_III_(Monastery_of_Subiaco).jpg); three crowns of leaves that lean out, the lowest at the very rim and with the largest leaves, on one steep cone of brown silk under a lattice of laid gold cord with a knot in each field, 24 cm with its knob, [Urban V, about 1375](https://commons.wikimedia.org/wiki/File:Simone_dei_crocifissi,_urbano_V,_1375_ca.,_forse_dalla_cattedrale_di_s._pietro_01_(cropped).jpg); swelling, [Sixtus IV, about 1480](https://clevelandart.org/art/1916.815). `tiers` follows the year |
| `spire` | from 1500 | `siam`: a level band of stones and small leaves where the hair begins, two cones of low steps and a needle of beads, each on a wide rim with a row of upright leaves, jewelled pieces that go down before the ear and end in a leaf, 34 cm in all, which is 2.4 times the face as in the photograph; it fits every head without skin in the gold: [King Mongkut, 1865](https://wellcomecollection.org/works/tdxdk8s2). `burma`: a helmet, nine rows of flames, a bulb and a spire, 38 cm: [V&A O10206](https://collections.vam.ac.uk/item/O10206), made for the court theatre. `horn`: the cap of a queen of Burma, black velvet cut in a point on the brow, lappets that curl out at the jaw, gold lace, a gilt stem in rings bent forward like a beak and a thin spike, 30 to 33 cm; it covers hair and ears (Yule, 1855, and a book of dress of about 1880, V&A O63408) |
| `stemma` | 550-1453 | Byzantium: rows of pearls, square stones, chains of pearls at the ears. `band` about 900, `flared` from 1000, `points` for an empress: Zoe in [Hagia Sophia](https://www.hagiasophia.com/), [Maria of Alania](https://commons.wikimedia.org/wiki/File:Nicephorus_III_and_Maria_of_Alania_BnF_Coislin79_fol2bis.jpg) |
| `hungary` | from 1070 | A low ring with enamel plates and gables, two straps that cross, with cells of enamel up to the square plate in the middle, nine chains, a cross. The cross stands upright to 1650 and leans after that: it was bent in the 17th century: [the Holy Crown](https://commons.wikimedia.org/wiki/File:Crown,_Sword_and_Globus_Cruciger_of_Hungary2.jpg) |
| `georgian` | 1000-1500 | Tall plates of gold that lean out, each with a point: wall paintings of a queen, [Kintsvisi](https://commons.wikimedia.org/wiki/File:Kintsvisi,_fresco_of_Tamara.jpg), [Betania](https://commons.wikimedia.org/wiki/File:Tamar%27s_fresco_at_Betania.jpg) |
| `nubian` | 1000-1400 | Christian Nubia: a studded band that bows over the brow, one round ribbed fan above it and a half fan at each side with its point outwards, a dark red cap inside: the kings on the walls of [Faras](https://commons.wikimedia.org/wiki/Category:Faras_Gallery_in_the_National_Museum_in_Warsaw). The colour (gold or gilded leather) is a guess from the ochre of the paint |
| `shells` | 1602-1806 | The private crown of 1602, 28 cm high: a ring of eight lilies, two gold half shells with reliefs (ours ornament only), an arch between them, a blue stone: [Imperial Crown of Austria](https://en.wikipedia.org/wiki/Imperial_Crown_of_Austria), worn by [Matthias, Rijksmuseum](https://id.rijksmuseum.nl/20026467) |
| `monomakh` | 1300-1725 | Eight gold sectors in filigree that swell a little, a small dome, a cross, a ring of brown sable close to the head, 8 cm high, that hides the lowest third: [Moscow Kremlin Museums](https://collectiononline.kreml.ru/en/entity/OBJECT/36575) |
| `ming_phoenix` | 1400-1644 | `two_phoenix`, 18 cm: paved with pearls, each large stone in a ring of seven or eight of them, leaves inlaid with blue, a phoenix that swells out at each side with a gold head, a blue neck and a red comb, clouds of blue enamel above where it is widest, two gold dragons that hold the strings and a third that comes down the front, as empresses of about 1500 wear it in their portraits (Wikimedia Commons, after the album of the palace). The places of the stones follow one of them. `dingling`: [the crown of Empress Xiaoduan](https://commons.wikimedia.org/wiki/File%3AEmpress_crown%2C_NMC%2C_2016-09-09_01.jpg), kingfisher blue, gold dragons, strings of pearls |
| `nine_dragons` | 1802-1945 | Black cap in two steps with dragons of gold wire that have a face, a body in scales and claws, crystals in flames with many separate tongues, an open wire band over the brow, two upright leaves: [National Archives of Vietnam](https://www.archives.org.vn/gioi-thieu-tai-lieu-nghiep-vu/mu-cuu-long-%E2%80%93-bieu-tuong-uy-quyen-cua-hoang-de.htm) |
| `khmer` | 800-1450 | Diadem hardly wider than the head, 17 cm with all: flowers and lozenges side by side between two rows of beads, over it two rows of narrow pointed leaves that stand close and nearly upright, a blunt cone in low steps, each with its own row of small leaves, over the knot of hair: [Cleveland 1923.95](https://clevelandart.org/art/1923.95), [relief at Angkor Wat](https://commons.wikimedia.org/wiki/File:Suryavarman_II_Angkor_Wat_0869.jpg) |
| `arcade` | 270-700 | Half rings, slim spikes and balls on a band, a cloth tied behind under it: coins of Aksum, [Ashmolean 54313](https://hcr.ashmus.ox.ac.uk/coin/hcr54313) |
| `bead_drum` | 1750-1960 | The queen mother of Rwanda: a drum of 10 cm, tipped back by some 15 degrees, rows of stepped triangles in blue on white beads, white strings with blue ends like a curtain before the face: the [queen mother](https://artsandculture.google.com/asset/queen-mother-kankazi-c-zagourski/KAEjdP8_gx3VMA), Rwanda Cultural Heritage Academy. The king's own, 14 to 16 cm high with the long hair of the colobus, is `head_cap_world` with `extra_plumes` (`docs/plumes.md`) |
| `down_cap` | from 1800 | Cap of white down with cowries at the brow, the Kuba king of 1908, painted by N. H. Hardy (Torday and Joyce, 1910); the small cap with its pin: [Cleveland 1915.466](https://clevelandart.org/art/1915.466) |
| `turquoise` | 1300-1521 | Mosaic of small stones rising to a point over the brow, a red strap behind: [Codex Mendoza, folio 69r](https://digital.bodleian.ox.ac.uk/objects/2fea788e-2aa2-4f08-b6d9-648c00486220/) |
| `lattice` | 600-1540 | Gold band of open diamonds with a small head, over a cotton cap: [Met 66.196.42](https://www.metmuseum.org/art/collection/search/309429) |
| `gold_plate` | 100-800 | Hammered plate 26.7 cm wide, a cat's face between two birds under a disc, on a plaited ring: [Met 1979.206.1151](https://www.metmuseum.org/art/collection/search/313343) |

### What is bound round a head: `head_diadem`

A diadem lies on the hair. Most run up behind the hair over the brow and slope down to the nape.

| `make` | Years | Built from |
| --- | --- | --- |
| `laurel`, `oak` | from 600 BC | Two half branches from the nape to the brow, a medallion, ribbons: [Trajan, Ankara and Munich](https://www.livius.org/articles/person/trajan/). Gold, or living leaves with a green `cloth` |
| `gold_leaves` | 450 BC-AD 300 | Narrow leaves of thin sheet, as in graves of Greece and Italy |
| `royal_band` | 330-30 BC | White band of 2 cm, high over the brow and low behind, two ends with a fringe: [Antiochos III](https://www.livius.org/articles/person/antiochus-iii-the-great/) |
| `pearls` | 330-600 | Two rows of pearls on cloth, a square jewel: [solidus of Theodosius I](https://clevelandart.org/art/1968.52) |
| `infula` | 300 BC-AD 394 | Rolls of white wool tied with red, a Vestal: [Palatine Museum](https://commons.wikimedia.org/wiki/File:Vestal_Palatino_Inv12491.jpg), [portraits](https://feminaeromanae.org/vestalportraits.html) |
| `fields` | 50-273 | Gilt band in fields under the turban and veil of women of Palmyra: [Met 02.29.3](https://www.metmuseum.org/art/collection/search/322377) |
| `cobra` | 300 BC-AD 350 | Gold band, one cobra, ribbons to the hip: [stela of Amanishakheto](https://commons.wikimedia.org/wiki/File:Relief_Amanishakheto_Munich.JPG) |
| `jade` | 100 BC-AD 900 | White band, a head of jade over the brow, discs: [Cleveland 1993.7](https://clevelandart.org/art/1993.7) |
| `shell_seed` | 900-1520 | Cotton band with shell and seeds, a small face in front: [Met 1979.206.380](https://www.metmuseum.org/art/collection/search/312602) |
| `wound` | from 1850 | Tape wound many times to a ring 26 cm across: photographs from Guatemala, 1975 to 1989 |
| `leaning` | 1800-1960 | Front with triangles and brass tacks that leans far back: H. de Carvalho on the Chokwe, 1890 |
| `studs` | from 1850 | Leather strap with brass studs: [warrior painted by J. Adamson](https://artsandculture.google.com/asset/maasai-warrior-joy-adamson/NQEBu3FL9WW67w) |
| `nautilus` | from 1700 | Two rows of pearly shell on the brow, the lowest part of the Samoan tuiga: [Krämer, 1903, Bild 115](https://archive.org/details/bub_gb_m0o1AQAAMAAJ/page/n292) |
| `discs` | from 1700 | Ring of shell discs, southern Taiwan |

### The headpiece of a Himba wife

`extra_hair_ornament` with `kind: 'erembe'` (`engine/wear-world-skin-lobes.js`): a plate of bare goatskin at the hair line, a stump, two lobes (`n` 2 to 4) with the short dark hair still on, each rolled and open at the end like a trumpet, and a frill of thin red skin round the back. `size_cm` is how high the lobes stand, 13 to 17 as a rule. After the photographs `himba_2006`, `himba_picq`, `himba_2013` and `himba_2019` in `world/cultures/africa.json`.

### In the flat arts

`SI.flatCrown.outlines(piece, {view, turn, year, female})` gives the shapes and lines of a crown in the frame of a head: 1 from chin to crown, x forward, y up, one is 227 mm. From the side it knows `blue`, `white`, `red`, `double`, `nemes`, `vulture`, `kush`, `achaemenid`, `sasanian`, `turquoise` and all of `head_diadem`; from the front and turned all of `head_diadem`, the crowns of Europe, Byzantium and the Church, and `spire`, `ming_phoenix`, `nine_dragons`, `khmer` and `korean_gold`. The painter of tombs (`media-tomb.js`) lays it on the bare head or the wig and makes the figure smaller when the crown is tall; the shops of `SI.atelier` (books, screenfolds, court miniatures) lay it on when the head is done. For the others it gives null, and the head stays as it was: add a function to the table `S` (side) or `F` (front) in that file. A near picture leaves room over the head for the whole crown. A sitter in shadow keeps the crown, its colours half lost. The layer of mosaics (`media-tesserae.js`) lays the same shapes stone by stone (`SI.flatCrown.forStones`, `stones`): a pearl is one round white stone, a gem a few of one colour in a dark row, and a tall crown makes the figure smaller. In stone (`relief`) a crown or diadem is always carved from the piece itself: the workshops that carve without a sitter have no way for one, and leave such a sitter to the studio.

## Beasts, claws and rings

- **Aztec war suits.** A suit in one piece with sleeves, opening behind, worn over quilted cotton: [Aztec clothing](https://en.wikipedia.org/wiki/Aztec_clothing). Suit and helm were given for prisoners taken, four for the jaguar: [Jaguar warrior](https://en.wikipedia.org/wiki/Jaguar_warrior). The eagle's head had an open beak: [Eagle warrior](https://en.wikipedia.org/wiki/Eagle_warrior). The life-sized warrior of fired clay from the House of the Eagles in Mexico City looks out of his helmet in the same way: [Smarthistory, on LibreTexts](https://human.libretexts.org/Bookshelves/Art/Art_History_and_Theory/SmartHistory_of_Art_2e/SmartHistory_of_Art_XIa_-_The_Americas_before_1500/03%3A_Mesoamerica/3.14%3A_Aztec_(Mexica)_art/3.14.15%3A_Eagle_Warrior_(Mexica)). Ranks and what was given for them are drawn on folio 64 of the [Codex Mendoza](https://en.wikipedia.org/wiki/Codex_Mendoza).
- **Roman standard bearers.** Lion for the eagle bearer, the head of the beast fastened to the helmet: [Aquilifer](https://en.wikipedia.org/wiki/Aquilifer). Bear mostly, lion sometimes for the others: [Signifer](https://en.wikipedia.org/wiki/Signifer). On wolves the two pages disagree: the first gives them to one kind of standard bearer, the second says no old source names them. `wolf` is there, but it is the least certain.
- **Pelts.** In Egypt the leopard skin was the dress of one priest above all: [Leopard skin](https://en.wikipedia.org/wiki/Leopard_skin_(clothing_in_Ancient_Egypt)). `across` is meant for him.
- All makes of `neck_claws` with their measures are in `docs/jewels.md`; `shell_disc` and `gold_discs` are still made here.
- **Bear claws.** 33 grizzly claws with white beads between them on a ring of otter skin, Pawnee, about 1830, worn by men of standing: [Buffalo Bill Center of the West](https://centerofthewest.org/2014/03/19/pawnee-bear-claw-necklace-2/).
- **Shell discs.** Cut from the lightning whelk and hung on the breast, about 800 to 1500: [Shell gorget](https://en.wikipedia.org/wiki/Shell_gorget). Ours has a plain ring and dots, none of the old signs.
- **Head ring.** Fibre wound round a frame, sewn to the hair, blackened and polished, the head shaved outside it, for married men with the king's leave: [Dictionary of South African English](https://www.dsae.co.za/entry/isicoco/e03350).
- **Lion's mane.** A band with the hair of the mane standing round it, for warriors who had shown courage in Ethiopia: [Museum of Yugoslavia](https://muzej-jugoslavije.org/en/?p=10947), and for a Maasai who had killed a lion: [Google Arts & Culture](https://artsandculture.google.com/story/VAXROaOyMUDY4A). It is `head_ring_world` with `make:'mane'`.
- **Plumes.** Ostrich and blue crane on Zulu warriors in a drawing of 1847: [South Africa Online](https://southafrica.co.za/heads-transformed.html).

## Left out on purpose

- What tells one owner. Where only one crown of its kind is left (`closed` with one arch, `hungary`, `monomakh`, `shells`, the finds of Silla and Kerch) its build, sizes and the places of the stones are followed; writing on it is left out.
- The pictures of holy people and kings on the enamels of `closed`, `iron_band`, `stemma` and `hungary`, and the reliefs of `shells`: ours have vines, scales, trellis and roses in cells of gold wire.
- The signs on old shell discs.
- Bird, serpent and skull helms of other Aztec ranks, and anything that would cover the face.

## What is guessed

- Crowns known only from pictures, coins and texts: all of Egypt, Kush and Persia, `stemma`, `georgian`, `khmer`, `arcade`, `turquoise`, `inka_fringe`. How they were lined and held on the head is a guess, and what the back looked like.
- The colours of what is left in stone or bronze only: `coral` nets are after the real cap, the cloths of `arcade`, `kush` and `khmer` are a guess.
- Heights follow the head of the sitter and may differ from the real piece by some centimetres.
- The colours of Aztec suits. Painted ones were often blue, red or yellow with black spots; that was only seen in a summary of a search. The usual colour here is that of the beast, and `fur: {col, col2}` changes it.
- The snarl of the beasts: folded nose, lowered brows, bared teeth. The old carvers and painters all gave them one, each in his own way.
- How far the jaws open, and that the lower jaw is a carved ring below the chin.
- The wings of `vulture` lie smoothly over the wig, clear of every lock, broad beside and behind the ear, and end in a tip beside the jaw. In wall painting and books the wing is a sheet in broad bands, because small feathers would be lost.
- A pharaoh in the striped cloth who is shown from the side with his chest to the front has one end of the cloth on the breast, on the side we see.
- `spire`: heights and steps follow one photograph of 1865, measured against the face, and one theatre crown; the colours of the stones on the Siamese one are a guess, because the photograph has none, and its diamond at the top is a plain point.
- The trees and stags of `steppe_diadem` are a general type, not one find. The page above gives size and stuff, not what stands on it.
- The strings beside the face on `coral` follow brass heads. No page on a real cap of the kings could be opened.
- Lion's teeth, leopard's teeth, boar's tusks and gold discs as necklaces: numbers and sizes are guesses, no single object stands behind them. The same goes for the stuffed ring `padded` and for `lion_mane`.
