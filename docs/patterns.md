# Patterns by which a person is known

Lilies on a king's mantle, dragons on an emperor's robe, the squares of an Inca tunic, the bead lanes of a war shirt. This page says how to ask for each, how big it is, what it was built from and what was left out on purpose. All sizes are centimetres and true: a repeat on a sitter measures what it measured on the cloth.

```js
{slot:'chest', id:'chest_robe_side', worked:'ming_twelve', cloth:{name:'silk-clouds', col:'#c98a3c'}}
{slot:'outer', id:'outer_mantle', border_cm:9, trim:{name:'orphrey', style:'interlace'}, worked:'lion_mantle', cloth:{name:'silk', col:'#9b2a27'}}
{slot:'outer', id:'outer_mantle', border_cm:7, trim:{name:'edge-woven', style:'rings'}, cloth:{name:'tilmatli', style:'net', col:'#245a86'}}
{slot:'chest', id:'chest_tunic', placed:[{figure:'rosette', at:'breast', cm:12, col:{gold:'#c49a45'}}], cloth:{…}}
```

There are three ways, from the cloth outwards.

1. **A cloth with a figure** (`cloth: {name, style, …}`): the figure repeats, follows every fold and is cut by every seam.
2. **A worked band** (`trim: {name, style}`): drawn for the width it is asked for, never a strip cut out of something larger.
3. **Embroidery that has its place** (`worked: 'a whole set'` or `placed: [one figure, …]`): sewn on the finished garment, over fold and valley, and moved with it by the pose.

The same figures (`SI.motif`) are used by all three and by the workshops that draw flat, so a silk portrait, an illuminated page and an oil show one and the same dragon or lily.

## Cloths

Every cloth takes `scale` (the whole cloth larger or smaller). `col` is always the ground: say it, for a workshop that draws flat knows a garment by it.

| Cloth | Styles | Settings |
| --- | --- | --- |
| `figured-silk` | `lilies_gothic` `lilies_court` `stars` `roses` `trefoils` `sprigs` `botehs` `birds` `leaves` `griffins` `eagles` `lions` `birds_round` `beasts` `small_repeat` `gold_net` `lozenge_net` `pearl_sprays` `dot_squares` `laced_rings` `lozenges_small` `quatrefoils` `needlework` `eagle_rounds` `crossed_rings` `gold_leaves` `close_gold` `boyar` `tang_rosettes` `flower_rounds` `six_sided` `strokes` | `figure_cm` height of the figure, `step_cm` from one to the next; `needlework` (English work for copes): stars of eight in a net of twigs, angels and beasts by turns, no saints, a figure 11 high every 17; `small_repeat` takes `figure` `ring` `flower` `duck` `leaf` `sprig`; the two woven tone in tone take `tone` .1 to .4. `crossed_rings`: overlapping rings of 37 with a griffin or lion in every other field, the rule for Germany; `eagle_rounds`: rounds of 17, close beside one another, the beast filling nine tenths of its round; `boyar`: two kinds of round flower of 13 and half palmettes on gold, fine stems between; `lilies_court` of a coat, `close_gold`: hardly any ground is seen |
| `figured-velvet` | `lilies_state` `lilies_court` `pomegranate` `bouquet` `thistle` `sprigs` `needlework` `gold_leaves` `stars` `crossed_rings` `quatrefoils` | the same; `bouquet`: a bound bunch 31 wide and 50 high; `thistle`: branches of 112 to 140; the parts of a figure are divided by the ground itself, 1 to 2 mm and uneven; gold runs from pale to orange-brown with the light, and the pile stands above it |
| `sheer-figured` | `trefoils` `roses` `botehs` `stripes` `plain` | `sheerness` .3 to .7; the ground lets through what lies under it, the figures do not. A `chest_robe_side` of it that is the only garment of a grown man lies on his own skin (`SI.throughGauze`); women and everybody under 18 always have a shift under it |
| `tocapu-tunic` | | squares of 6 cm, twenty-four plain signs, never one twice side by side |
| `mapuche-poncho` | `nimin` `stripes` `plain` | `band_cm` |
| `huipil-town` | `santiago_atitlan` `solola` `chichicastenango` `zigzag` | the town is told by the cloth |
| `tilmatli` | `net` `spirals` `halves` `plain` | `step_cm` 6, 15, 9 |
| `feather-coat` | `jaguar` `bars` `plain` | feathers of which the last 6 mm are seen; used by `outer_warrior_suit` |
| `knit` | | `heather` 0 to 1: wool of mixed colours, lighter hairs in it. Every stitch is a V; `chest_knit` with `raglan: true` has sleeves that run on to the neck, two whole stitches beside the seam |
| `naga-shawl` | | laid cloth, 112 from edge to edge: blue-black, thin red lines three by three, broad red sides, in the middle a painted white band of 8; the bands run along the shawl; `fringe_cm` 6 to 8 at the end, `end_in_front` shows it |
| `batik-parang` | | `band_cm` 9.5 for a ruler, 5 for a prince: the width of one slanting band with its dark strip |
| `paithani` | | `step_cm` 6, `figure_cm` 1.5 |
| `kapa` | | `step_cm` 3 |
| `kuba-interlace` | | `strand_cm` 1 |
| `maya-diamond` `pheasant-silk` | | `step_cm` 20 |
| `rosette-wool` | | `figure_cm` 2.6, `step_cm` 6 |
| `brocade-net` `laid-braid` `moire` `glen-check` | | `step_cm` for the net and the check; `laid-braid` takes `figure_cm` 12, the width of one cloud of braid |
| `ermine` `vair` | | `ermine`: `step_cm` 8 from tail to tail, `tail_cm` 4.6; `vair` (`fabric-world-mantles.js`): `step_cm` 4 one shield |

## Bands

Ask for them as `trim`, with the width of the piece (`border_cm`, `edge_cm`, `strip_cm`, `band_cm`).

| Band | Styles | Usual width |
| --- | --- | --- |
| `orphrey` | `lozenges` `arches` `roundels` `scroll` `interlace` `pearl_scroll` | 12 to 16 on the copes of bishops up to about 1300, when the band was woven gold without persons; the bands of 18 to 24 came with the saints in arches, which are not drawn here. 8 to 14 on mantles |
| | `claws` | 7 to 8: lozenge flowers between claws on close gold, the front edges of a Siamese coat of state |
| `court-border` | `rays` `chevrons` `rosettes` `strokes` | 3 to 10 |
| | `flames` | 14 to 20: the gold sleeve ends of the Burmese court |
| | `segments` | 1 to 1.5: blocks of satin stitch round the neck of a blouse |
| `bead-lanes` | `lakota` `lakota_tall` `cheyenne` `blackfoot` `crow` | 5 to 12; `bead_mm`. The strips lie 1.5 mm above the hide and are sewn down along their edges |
| `edge-woven` | `rings` `paithani` | 5 to 9 |
| `star-band` | | 3 to 7 |

## Embroidery that has its place

| Set (`worked`) | On | What lies where |
| --- | --- | --- |
| `ming_dragons` | `chest_robe_side` | rounds of 27 with a dragon on breast, back, shoulders and down the skirt, no two of one colour |
| `ming_twelve` | | the same, and the twelve signs in their order: sun and moon on the shoulders, stars behind, two columns down the skirt |
| `one_dragon` | | one dragon seen from the front, `badge_cm` |
| `joseon_king` `joseon_king_side` `joseon_queen` | `chest_robe_side`, `chest_robe_cross` | four rounds in gold thread alone, 26 and 24, hers 20; `_side`: the dragon of the breast is seen from the side |
| `nguyen_dragons` | | the great round one on the breast in gold |
| `lion_mantle` | `outer_mantle` | two lions over two camels, outlined in two rows of pearls, a palm between, across half a circle of silk of 86; the head and mane of each lion fall whole on the breast (`seen`) |
| `huipil_neck` | `chest_tunic` | the worked piece under the neck of a blouse, 14 wide: red with yellow leaves |
| `flowered_1938` | `chest_tunic` | large light flowers in rows on a dark dress, along the V of the neck, over the shoulders and above the belt: Mexico City, 1938 |
| `ras_cape` | `outer_cloak` | a gold drop with a flower in it on each breast; the border is the `trim` of the cloak, cut from the cloak itself: down the fronts, round hem and neck |
| `shewa_gown` | `chest_tunic` | a strip of chevrons down the breast, cuffs |
| `arm_bands` | `chest_tunic` | a gold band round each upper arm, with marks that are no letters |
| `spiral_panel` | `chest_robe_wide` | a closed panel of 35 with double spirals in silver |

`placed` takes a list; the top of `engine/wear-patterns-placed.js` has every word. A great figure `at: 'mantle'` lies as it was worked on the flat half circle; `ease` below 1 draws it out sideways where the folds would swallow it, `px` says how finely it is drawn, and `seen: {fx, fy, x, down}` lays the point `fx, fy` of the figure at `x` beside the opening and `down` cm below the pit of the neck: the part by which one knows the beast. A band `at: 'arms'` or `'cuffs'` runs round the sleeve and stands upright on both. `world/placed.cjs` names the figures and says what is wrong with an order.

Pieces with a pattern of their own: `outer_feather_cloak` (`pattern: rows`: the cheaper cape of long cock and tropic bird feathers, 8 to 9 cm in rows 4 cm apart, black with rows of `feather4` white and `feather5` brown and a border of small red and yellow ones; `pattern: crescents | triangles | bands`; the feathers are a pile as short as velvet, the figures sharp as if cut, half a figure on each front so that two make a whole one), `outer_parka` (`inlay: 'bead_breast'`: two panels of beads, six lines one within the other and the outline of a boot in the field, bands with lozenges, drops of lead, rows of strings; `trim.col` the wool cloth, `col2` to `col5` the beads), `outer_warrior_suit` (`marks: 'bars'`).

## A great figure on a body

- **It keeps its size.** After the pose the place of every point on the cloth is found anew (`SI.evened`, `engine/wear-patterns-even.js`), so that no leaf is drawn out along a bent arm: nine tenths of what is seen is within a quarter of the woven size, mostly within a twelfth. `SI.stretch(mesh)` measures it.
- **It stands where a tailor lays it.** A cloth that says where its great figure stands (`hearts` in the style, in shares of the repeat) brings one to the middle of the breast and one to each upper arm.
- **Only metal shines.** A cloth or a set of needlework tells the oil painter which of its inks is metal (`gold`, `SI.goldOf`); he lays short lights along the thread where a fold turns to the lamp. Yellow cotton and wool stay matt.
- **A beast fills its round**: `SI.motif.round(figure)` is the smallest circle round it.

## In the workshops that draw flat

- Silk portraits paint the sets figure by figure with their own brush (`A.sewn.robe`, `yoke`).
- The illuminated page, the court miniature and every workshop that lays a motif with `S.figured` take the figure of the cloth (`A.sewn.dress`, `coat`): the same lily, as high and as far apart as on the cloth, giving way at the folds.
- The painted books of Mexico take the mantle of a lord, its colour and its pattern (`A.sewn.mantle`).

- The painters of Ethiopia and of the Copts (`media-tempera_gold-nile.js`) fill embroidery with flat colours and draw no folds into it.

A new cloth gets a line in the table `SPREAD` of `engine/media-atelier-sewn.js`; a new figure (`SI.motif.add`) is known to all of them at once. In a figure, `row` and a `dash` draw a line of pearls or beads, `SI.motif.dye(motif, colours)` says what colour a slot gets; `SI.motif.sawLeaf` is the toothed leaf of the great velvets.

Where they are: `motifs-dragon.js` (dragons, clouds, fire, sea), `motifs-needle.js` (angels, seraph, oak, lion masks, the lion over the camel), `motifs-velvet.js` (bunches and thistles), `motifs-braid.js` (laid braid), `motifs-west.js` and `motifs-south.js` (all others).

## What the sizes were measured on

| For | Records |
| --- | --- |
| Lilies of France, 1300 to 1700 | Bibliothèque nationale, Paris: royal family of Philip IV ([Commons](https://commons.wikimedia.org/wiki/File:Filip4_familie.jpg)), coronation of Joan of Bourbon ([Commons](https://commons.wikimedia.org/wiki/File:Coronation_of_Jeanne_of_Bourbon_3.jpg)) |
| Lions of the Empire, copes of bishops | Kunsthistorisches Museum, Vienna: coronation robes ([100430](https://www.khm.at/en/objectdb/detail/100430/), [100432](https://www.khm.at/en/objectdb/detail/100432/), [100435](https://www.khm.at/en/objectdb/detail/100435/)) |
| Dragons of the Ming | National Palace Museum, Taipei: the Hongzhi emperor ([Commons](https://commons.wikimedia.org/wiki/File:Portrait_assis_de_l%27empereur_Hongzhi.jpg)) |
| Dragons of the Qing | Cleveland Museum of Art [1969.31](https://clevelandart.org/art/1969.31), [1983.32](https://clevelandart.org/art/1983.32); Metropolitan Museum [44140](https://www.metmuseum.org/art/collection/search/44140), [53534](https://www.metmuseum.org/art/collection/search/53534) |
| Dragons of Joseon | Korea Heritage Service: portraits of kings, [National Treasure 317](https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0003170000000&ccbaCtcd=35), [Treasure 932](https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=12&ccbaAsno=0009320000000&ccbaCtcd=11) |
| Mantles and suits of the Mexica | Codex Mendoza, Bodleian ([digital.bodleian](https://digital.bodleian.ox.ac.uk/objects/2fea788e-2aa2-4f08-b6d9-648c00486220/)); Codex Ixtlilxochitl ([Commons](https://commons.wikimedia.org/wiki/File%3ACodex_Ixtlilxochitl_-_folio_106r.png)) |
| Cloak of Hawaii | the cloak of 1779 in the Bishop Museum; J. Webber, Yale Center for British Art ([Commons](https://commons.wikimedia.org/wiki/File:John_Webber_-_A_Man_of_the_Sandwich_Islands_-_B1989.4_-_Yale_Center_for_British_Art.jpg)) |
| English work on copes, the bands of copes | Victoria and Albert Museum [O93171](https://collections.vam.ac.uk/item/O93171), [O93441](https://collections.vam.ac.uk/item/O93441) |
| Robe of a chief queen of Burma | Victoria and Albert Museum [O11749](https://collections.vam.ac.uk/item/O11749) |
| Beads of the amauti | A. P. Low, Report on the Dominion Government Expedition, 1906 ([archive.org](https://archive.org/details/reportondominion00lowauoft/page/n208)) |
| Shawl of the Ao | Victoria and Albert Museum [O102963](https://collections.vam.ac.uk/item/O102963); world culture museums of Sweden [1295549](https://collections.smvk.se/carlotta-vkm/web/object/1295549) |
| Blouses of the lake of Atitlán | photographs of 1980 ([Commons](https://commons.wikimedia.org/wiki/File:Guatemala_1980_Atitl%C3%A1n.jpg)); Estonian National Museum [3448336](https://www.muis.ee/museaalView/3448336); neck piece: Weltmuseum Wien [407836](https://www.weltmuseumwien.at/object/?detailID=407836/) |
| Parang of Java | Rijksmuseum [200365518](https://data.rijksmuseum.nl/200365518) and others |
| Velvets of Florence | Metropolitan Museum [436491](https://www.metmuseum.org/art/collection/search/436491), [437322](https://www.metmuseum.org/art/collection/search/437322) |

## Left out on purpose

- Nothing copies one signed, owned or sacred piece. Every figure is composed after many of its kind.
- The white band of a Naga shawl told the deeds of the man who wore it, the strips of a Plains shirt those of its owner: the marks here are invented and say nothing.
- Whole snakes, suns with faces and figures of men belong to single noble houses of the Rukai and Paiwan: stars, squares and triangles only.
- No writing: the marks on a gold arm band of Cairo and on the strips of Persia are no letters. The squares of an Inca tunic stand for no known sign.
- On copes, the places where saints stood hold leaves or beasts.
