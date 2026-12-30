# Feathers

Feathers and long hair on the head, and the cloaks and collars that go with them. The makers: `engine/wear-plumes-kit.js` (one feather, a plume, down, horsehair, ermine), `wear-plumes-bonnets.js`, `wear-plumes-crowns.js`, `wear-plumes-set.js`, and `wear-world-plumes.js` for the helmet of Hawaii, cloaks and collars. This page says how to ask for one, which real pieces they were built from, what each one meant, and what is guessed. Every link below was opened and read in December 2026. What is known only from the summary of a search says so.

```js
{slot:'head',  id:'head_feather_bonnet', make:'gustoweh', n:3, down:1}
{slot:'head',  id:'head_feather_crown', make:'fan', feather:{col:'#2c5a9a'}, feather2:{col:'#5f8f3a'}}
{slot:'outer', id:'outer_feather_cloak', make:'cape', pattern:'crescents'}
{slot:'extra', id:'extra_plumes', kind:'hornbill', set:'fan', n:5, at_deg:180}   // on any hat, or in the hair
```

| Piece | Setting | What it does |
| --- | --- | --- |
| `head_feather_bonnet` | `make` | `halo` `straight_up` `split_horn` `gustoweh` `single`, see below |
| | `n`, `feather_cm` | number and length of the large feathers; without them a make has what was usual for it |
| | `down` | gustoweh only: how many of the `n` feathers point down |
| | `spread`, `lean_deg` | halo: how far the flower opens (0 a tube, 1 a flat wheel) and how far its middle leans back (80 Lakota, 45 Cheyenne) |
| | `brow` | `beaded` `cloth` (with two rows of brass buttons) `fur` `quill` `silver` |
| | `wrap_cm`, `tips`, `hair_cm` | length of the red cloth round the foot of a feather; `plain`, `dark`, or `fluffs` with a tuft of down and a string of horsehair that long |
| | `drops`, `drops_n`, `drop_cm` | what hangs at the temples: `none` `ermine` `ribbon` `both` `hair`, or ermine `all_round`; how many on a side, how long |
| | `side`, `roll`, `hackles` | `rosette` `shell` `bells` at the temple; a roll of ermine over the band, red hackles between the feet (straight_up) |
| | `clad`, `horn_cm` | cap of a gustoweh: `cloth`, `net`, `feathers`; length of the buffalo horns |
| | `at_deg`, `tilt_deg` | single: where the feather is tied and how far it leans |
| | `trail` | a strip of red cloth with feathers down the back |
| `head_feather_crown` | `make` | `ring` `fan` `disc` `great_fan` `tassels` `tuft` `mosaic` `cap` `tawasap` `plumes` `rays` |
| | `height_cm`, `rows` | length of the longest feathers; one to four rows of them |
| | `n`, `wide_cm`, `slope`, `tassels` | ring: how many, how wide, 1 gets much lower towards the back, red tufts on the tips; n also for plumes and tassels; `tassels` on rays: the white feathers of the tropic bird |
| | `splay_deg`, `brow_gap_cm`, `band_cm` | ring: how far the feathers lean out, how high the band sits above the brows (a high crown leaves a shaven forehead bare), how wide the woven band is |
| | `heads` | mosaic: one mask or two, one over the other |
| | `brow` | `basket` `fur` `cotton` `gold` `beads` `bark` `none` |
| | `back` | a few long feathers behind |
| `head_crested_feather_helmet` | `crest`, `crest_cm` | `high`: a thin crescent; `low`: a broad roll |
| `outer_feather_cloak` | `make`, `pattern`, `edge_cm` | `cape` or `long`; `plain` `crescents` `triangles` `bands`; an edge of the second colour |
| `neck_feather_collar` | `length_cm`, `rows` | the lowest row has the first colour |
| `extra_plumes` | `kind`, `n`, `size_cm`, `wide_cm` | which bird (28 of them), a clipped `ball` of wool, `colobus` or `horsehair`; how many, how long, how wide one is |
| | `set` | `spray` from one point, `fan` the same but flat, `ring` round the head, `crest` over the middle, `wrap` lying round a hat, `rope` a thick wreath |
| | `at_deg`, `high`, `lean_deg`, `tilt_deg`, `spread_deg`, `fall`, `mirror` | 0 the brow, 90 the sitter's left ear; 0 at the brow, 1 on top; 0 upright, 90 straight out; to the sitter's left; angle of the bunch; 0 stiff, 1 hanging; once more on the other side |
| | `foot`, `pearls`, `drape` | `cloth` `bone` `gold` `jewel` (one stone in gold and pearls) `sprig` (a spray of gold flowers with small stones) `tubes` (three gold tubes with stones, spread like fingers) `thong` `band` `tuft` `pleated` (a fan of white pleated paper, bound in red, the feathers come out of it as one sheaf of seven or eight pointed locks); pearls on threads from the longest tips; out of a jewel or a sprig a heron's plume lies along the turban and falls behind it, with `drape: false` it stands up |
| | `loose`, `chain` | the barbs have come apart in places; with `mirror`: a gold chain with red drops from one foot to the other, over the brow |
| | `cords`, `cords_cm` | under a bush of `colobus`: that many strings of beads before the face, that long; a beard pushes them out. `cords_apart` 0 to .9: pushed to the temples, the face free |
| `head_roach` | `length_cm`, `high_cm`, `red_cm`, `wide_cm`, `set`, `n`, `feather_cm`, `lean_deg` how far the feather leans back out of the crest (0 upright, 60 to 75 as Bodmer drew Massika) | crest of single hairs, long dark ones with pale ends outside, dyed deer hair inside, with a feather in a socket of bone; it leans a little and hangs over the nape |
| `head_hair_wig` | `make`, `wide_cm`, `height_cm` | the wigs of the Huli: `everyday` (53 by 14 cm, unless told), `feast` (34 by 16) |
| `head_ring_world` | `make` `mane` or `mane_cone`, `plume_cm`, `brow` | the hair of a lion on a band, or on a tall cone; see [regalia](regalia.md) |
| | `make` `fur_roll`, `plume` `pad`, `plume_cm`, `flaps_cm` | a cushion of short black ostrich feathers over the crown, 4 to 14 cm high; flaps of skin before and behind the ears |
| `head_cap_world` | `material` `beads` with `cloth.grid`, `bead_mm` | the beads lie in a figure of your own, one letter a colour, as the triangles on the drum of Rwanda |
| `extra_hussar_wings` | `wings`, `high_cm`, `n`, `feather_cm` | a frame behind each shoulder with a row of feathers |
| `extra_helmet_crest` | `kind`, `high_cm`, `high` | `kuwagata` `crescent` `disc` `antler` on a Japanese helmet. `ram`: the whole front of the war cap of an Asante captain: two gilded horns over the temples, a gold plate with lines of rope, three leather cases below (`high_cm` 9, the horns) |
| `extra_tall_plumes` | `n`, `high_cm`, `wide_cm`, `drum_cm`, `foot`, `disc_cm`, `horns`, `cobras` | falcon plumes of gold on a drum, on whatever crown or cap is worn; `foot` `cloth` or `gold`; `horns` `none` `ram` `cow` |

Colours: `feather`, `feather2`, `feather3`, and `cloth`, `trim`, `metal`, `fur`, `horn`, `stone` where a piece has them, each `{col}`. On a bonnet `feather2` is the dark end of the feathers and `feather3` the down and the small feathers; on a cloak `feather` is the ground, the other two the figures.

## Earned and sacred dress

A bonnet of eagle feathers was not a hat. Each feather stood for a deed that others had seen, and the man who wore it had been given the right by his people; many Native people object to outsiders who wear one ([War bonnet](https://en.wikipedia.org/wiki/War_bonnet); the Nelson-Atkins Museum says of its Cheyenne bonnet that each tail feather is a separate war honour). So the library makes it only when it is asked for, as the dress of a kind of person, never of a named one. The halo, the straight-up bonnet and the split horns are for people of 18 and more, the others from 14. The mahiole and the ʻahu ʻula belonged to chiefs, the great fan of the Aztecs to lords and priests, most crowns of the Amazon to feasts.

## Bonnets: `head_feather_bonnet`

| `make` | Built from |
| --- | --- |
| `halo` | Northern Cheyenne, about 1875: eagle, hawk, owl, raven and dyed down feathers, rawhide, beaded brow band, ermine, silk ribbon, horsehair, 177.8 cm with its trail: [Nelson-Atkins 31-125/38](https://art.nelson-atkins.org/objects/3344/eagle-feather-headdress). A cap with 30 eagle feathers tipped with red horsehair, 35 cm high: [Penn Museum 45-15-525](https://collections.penn.museum/collections/object/169410). Cheyenne, about 1890, 294 cm with its trail: [Art Institute of Chicago 2023.1382](https://www.artic.edu/artworks/122796/war-bonnet) |
| `straight_up` | Kainai (Blackfoot), about 1875: feathers upright on a rawhide base covered with red cloth, brass buttons, ermine, 101.6 x 59.7 cm: [Nelson-Atkins 2006.28.1.1](https://art.nelson-atkins.org/objects/47456/eagle-feather-headdress) |
| `split_horn` | Blackfeet, about 1890: felt cap covered with white ermine, split buffalo horns, brass buttons, ribbon, a trail of red wool with eagle feathers, 162.6 cm: [Nelson-Atkins 2006.28.4](https://art.nelson-atkins.org/objects/47461/split-horn-headdress) |
| `gustoweh` | A fitted cap of wooden strips covered with feathers of eagle, hawk, pheasant or turkey. The large feathers tell the nation: Mohawk three up (`n:3`), Oneida two up and one down (`n:3, down:1`), Onondaga one up and one down (`n:2, down:1`), Cayuga one down (`n:1, down:1`), Seneca one up (`n:1`), Tuscarora none (`n:0`): [Onondaga Nation](https://www.onondaganation.org/culture/dress/) |
| `single` | One to five feathers tied to the hair at the back of the head. A general form; no single piece was measured |

## Crowns: `head_feather_crown`

| `make` | Built from |
| --- | --- |
| `ring` | Shuar or Achuar, 26.7 cm across: [Met 1999.47.320](https://collectionapi.metmuseum.org/public/collection/v1/objects/318275). Achuar-Shiwiar crown of toucan, macaw and hummingbird, worn at the ceremonies after a head was taken: [Pitt Rivers 1936.53.47](https://web.prm.ox.ac.uk/LGweb/feathers/1936_53_47.htm). Wai-Wai crown, Guyana, collected about 1911: [Penn Museum SA75C](https://collections.penn.museum/collections/object/163244) |
| `fan` | The pariko of Bororo men: a half wheel in two rows, long macaw tails with cut ends outside, green parrot and dark mutum inside, on palm and cotton, 65.5 x 83.5 cm: [Vatican Museums](https://www.patronsvaticanmuseums.org/restoration/projects/feather-headdress-cape-and-two-pariko-diadems); 61 x 71 cm: [Berlin V B 2187](https://www.deutsche-digitale-bibliothek.de/item/N3KHD3T5NPEHYTS5S7PYDCJDTK5H4FJA?lang=en) |
| `disc` | Karajá lahetô, black inside, white outside, tied behind the head, for boys of a certain age and married men: [Lahetô](https://artsandculture.google.com/asset/occipital-headdress-lahetô/NQEPLcwg0V9LRw). The wheel of the Kayapó is a piece of its own, below |
| `great_fan` | The headdress in Vienna, about 1515: quetzal, cotinga, spoonbill, cuckoo and kingfisher with small plates of gold, probably a priest's: [Weltmuseum Wien](https://www.weltmuseumwien.at/en/objects/quetzal-feathered-headdress-531234). Order of the bands and measures (about 116 x 175 cm, some 400 long plumes, the middle raised): [Moctezuma's headdress](https://en.wikipedia.org/wiki/Moctezuma%27s_headdress) |
| `cap` | Chimú, 1200-1400: round cap in squares of tanager and macaw feathers, a flaring crown above, 26 x 24 cm: [Met 1987.394.655](https://collectionapi.metmuseum.org/public/collection/v1/objects/315703). A taller one with a ruff: [Met 1978.412.1](https://collectionapi.metmuseum.org/public/collection/v1/objects/310463) |
| `plumes` | Highlands of New Guinea: tail feathers of sicklebill and astrapia, birds of paradise and parrots, worn by men and women at festivals: [Australian Museum](https://australian.museum/about/history/exhibitions/birds-of-paradise/). A dark `feather` gives the long stiff tails of a sicklebill, a bright one the soft red or yellow plumes of a bird of paradise, as men of the Waghi valley wore them in 1953-55: [Australian National University Archives](https://archives.anu.edu.au/exhibitions/marie-reay-papua-new-guinea-exploring-cultures-through-objects/feathers) |

Painters and carvers who showed everybody from the side (the Aztec books, painted hides, Maya vases, walls and reliefs) turned a fan so that it could be seen whole, from the brow over the crown to the nape. In those media `fan`, `disc` and `great_fan` stand so. In all others a sitter in strict profile shows a fan from its edge, as it would be.

On the pages of small figures in the Mexican books (`media-codex-who.js`, `media-codex-dress.js`) a warrior in `outer_warrior_suit` is one close coat from neck to ankle, without a cloak: spots, paired bars or rows of quills with wings along the arms, the bound neck, the end of the loincloth, and the banner or half disc of `extra_back_device` on his back (Codex Mendoza, 64r and 65r). A man with a bare breast and a mantle wears it knotted on the shoulder and open over the loincloth (65r, 67r). `left: 'crest'` is the ridge of hair of the shorn one.

## Added after the records of December 2026

What the older makes lacked was found by laying drawings of whole people beside photographs, prints and museum pieces. The measures below come from them.

| Make | Built from |
| --- | --- |
| `halo`, again | [Hollow Horn Bear, 1898](https://ark.digitalcommonwealth.org/ark:/50959/70796k916), [Little Wound, 1899](https://ark.digitalcommonwealth.org/ark:/50959/70796k59f), [High Bear, 1898](https://ark.digitalcommonwealth.org/ark:/50959/70796j996): 28 to 36 tail feathers, feet in red cloth, down over the lower third, a tuft and a long string of hair at every tip. The flower leans back until its axis is nearly level. [Hubble Big Horse, 1898](https://ark.digitalcommonwealth.org/ark:/50959/70796k03k): taller and narrower, ermine to the breast |
| `straight_up`, again | [Kainai, about 1875](https://art.nelson-atkins.org/objects/47456/eagle-feather-headdress): two rows of brass buttons, a roll of ermine 5 to 7 cm thick, red hackles, ermine tubes all round, 24 to 32 on a side |
| `gustoweh`, again | [Morgan, 1851: the cap](https://archive.org/details/hodenosaunee00morgrich/page/n312) and [its frame](https://archive.org/details/hodenosaunee00morgrich/page/n311): silver band, gathered cloth, a bunch of white plumes that hang over, feathers that turn in a tube. The silver is pierced and scalloped, the gathers of the cloth are deep, the plumes of the bunch are single and thin, and the hanging feather goes over the rim beside the ear |
| `tassels`, `tuft` | [Codex Mendoza, 64r and 65r](https://digital.bodleian.ox.ac.uk/objects/2fea788e-2aa2-4f08-b6d9-648c00486220/), about 1541: two fans of a lord, tied to the hair at the crown with a red band and two balls of blue down on either side; they lie back and down behind the ears: a fringe of crimson, a green and a yellow zone, then long feathers in green and bronze edge over edge, two rows of short olive ones over their feet; the pleated white fan behind the helm of a jaguar warrior (`extra_plumes`, `foot:'pleated'`): one green mass that goes over in a bow and ends in seven or eight points. Drawn round it is a sheaf of some forty thin plumes in as many locks |
| `great_fan`, again | [Weltmuseum Wien](https://www.weltmuseumwien.at/object/?detailID=531234/): four hundred long plumes in three greens, wide enough to lie over each other without a gap, longest beside the raised block so that the outline runs down from it to the ends, a raised block in the middle; three rows of small gold bosses, blue and brown bands, half moons of gold |
| `mosaic` | Rulers of Maya cities, 300 to 800: [censer with a seated king](https://www.metmuseum.org/art/collection/search/318345), [vessel with a lord](https://www.metmuseum.org/art/collection/search/316711): a mask of green stone and shell over the brow, plumes bending back behind it. No god is meant: the face is a beast of no name |
| `tawasap` | [Museo Nacional de Antropología, CE610](http://ceres.mcu.es/pages/Main?idt=8794&inventary=CE610&table=FMUS&museum=MNA) and [CE615](http://ceres.mcu.es/pages/Main?idt=19071&inventary=CE615&table=FMUS&museum=MNA): a band 9 to 11 cm high, toucan red and yellow, a black zone; its lower edge lies on the brows (`brow_gap_cm`, 1.7 when nothing is said) |
| `ring` with `slope` and `tassels` | The Great Sun of the Natchez in the words of Du Pratz, seen 1720 to 1728: [Swanton 1911](https://archive.org/details/indiantribesoflo0043swan): swan feathers 20 cm high in front, half that behind, a red tuft on each, a red band with white beads |
| `plumes`, again | Waghi valley: [Hagen Show, 1969](https://collections.maa.cam.ac.uk/photographs/444871/): black tails of astrapia and sicklebill, long, bowed and drawn out to a point; soft red plumes of a bird of paradise at both sides; a wreath of red parrot feathers; blue breast shields over the brow |
| `rays` | Pala tavake: [Poulaho, after Webber, 1777](https://wellcomecollection.org/works/d9qjsstn) and the piece in the [Museo de América](https://www.cultura.gob.es/museodeamerica/): two zones of small red feathers on plump ribs from ear to ear, a dark striped band across them. Webber left the white tail feathers of the tropic bird out; `tassels` puts them on |
| `head_hair_wig` | Huli: [a man's portrait, 1989](https://www.flickr.com/photos/204660049@N05/55686920309/), [feast wigs, 2006 and 2007](https://www.flickr.com/photos/mytripsmypics/50800032321/): the everyday one turns its points down beside the cheeks and has rows of yellow and rose everlasting flowers and a small fan of black feathers; the feast one is a red-brown dome with a border of flowers, cuscus fur, a blue breast shield and tall plumes |
| `split_horn`, again | [Blackfeet, about 1890](https://art.nelson-atkins.org/objects/47461/split-horn-headdress): the cap is some sixty short strips of ermine, the long ones only at the temples; the horns are split and shaved, pale at the foot and dark at the point, 20 to 28 cm, with a tuft of hair at each point |
| `head_roach` | [Pawnee, 1868](https://ark.digitalcommonwealth.org/ark:/50959/cz30pz83m); measures after pieces of the same kind in museums, about 24 cm long |
| `mane_cone` | 28 rows of thin locks, four fifths of them gold, the ends dark, a stitched rim of hide with a strap under the chin, the back 25 to 30 cm longer; the dark ends stand together in clumps. Maasai: [Joy Adamson's painting, 1949 to 1956](https://artsandculture.google.com/asset/maasai-warrior-headdress-joy-adamson/XwHDhOvHy2y6fQ), [Hollis 1905, plate XVIII](https://archive.org/details/masaitheirlangua00holl/page/n360) |
| `mane` | [Ras Makonnen, 1902](https://commons.wikimedia.org/wiki/File:RasMakonnen.jpg): the hair stands up out of a jewelled band |
| `extra_plumes` | Zulu: [Mpande, drawn 1847](https://archive.org/details/kafirsillustrat00anga/page/n59) (one ball of worsted at the brow, spoonbill feathers), [soldiers of his army](https://archive.org/details/kafirsillustrat00anga/page/n88) (the young regiment: a pad of short black ostrich feathers over a band of leopard with flaps, nine to eleven white ostrich plumes 42 to 50 cm long, one blue crane feather that stands above them). Rwanda (hair 27 to 33 cm that goes over at once, on all sides, parted before the brow and longer behind, on a drum of beads 14 to 16 cm high with triangles of blue and white; nine to eleven strings of beads before the face): [crown with colobus hair](https://commons.wikimedia.org/wiki/File:Diad%C3%A8me_royal-Rwanda-Mus%C3%A9e_royal_de_l%27Afrique_centrale.jpg). Asante: [Bowdich 1819](https://archive.org/details/missionfromcapec00bowd) (two bunches of loose eagle plumes that bow over, gilded ram's horns, a gold plate, amulets in leather). Kenyah: [Hose and McDougall 1912, plate 94](https://archive.org/details/pagantribesofbor1hose/page/n344). Hawaii: [a queen in a feather wreath, 1816](https://archive.org/details/gri_33125010887327/page/n218). Mughal: [Shah Jahan, 1627](https://www.metmuseum.org/art/collection/search/451270) (the plume lies along the turban and falls behind it). Ottoman: [Mehmed IV, about 1682](https://commons.wikimedia.org/wiki/File:Sultan_Mehmed_IV_(2,_alt).jpg) (black bunches out of three jewelled tubes on both sides, a chain with red drops between them, standing: `drape: false`). Swazi: [warriors at a coronation](https://commons.wikimedia.org/wiki/File:Warriors_Dance_with_the_King_%28Coronation_Ceremony%29.jpg) |
| `extra_hussar_wings` | [Stockholm Roll, 1605](https://commons.wikimedia.org/wiki/File:Rolka_Sztokholmska_2.jpg), [pieces described at myArmoury](https://myarmoury.com/feature_hussars.php) |
| `extra_helmet_crest` | [Ribbed helmet with horns, late 15th to 16th century](https://www.metmuseum.org/art/collection/search/22158) (`kuwagata`: the outline of the horns with their notch and longer outer point, and the engraved mount with rivets, follow it), [armour with a crescent, 17th century](https://www.metmuseum.org/art/collection/search/27583), [antlers in the portrait of a lord, early 17th century](https://commons.wikimedia.org/wiki/File:Portrait-Honda-Tadakatsu.jpg) |
| `extra_tall_plumes` | [Queen Nefertari led by Isis](https://www.metmuseum.org/art/collection/search/557811), copy of the wall of about 1260 BC: red drum 6 cm high, plumes 38 by 10 cm, disc 9 cm. [Stela of Amanishakheto, Naga](https://commons.wikimedia.org/wiki/File:Stele_of_Queen_Amanishakheto%2C_from_Naqa%2C_in_modern-day_Sudan._1st_century_CE._State_Museum_of_Egyptian_Art%2C_Munch.jpg), about AD 1 to 25: four plumes over the horns of a ram, a disc, cobras. None is preserved: colours after the paintings |
| `extra_plumes` with `set: wrap` | [Francis I, coloured woodcut, 1539 to 1547](https://id.rijksmuseum.nl/200126350): one ostrich feather along the brim; soldiers' hats after the prints named with the Landsknecht in the world files |

**Drawn flat.** The Mexican books and the painted hides never build a sitter. `SI.plumed` (`engine/media-atelier-plumes.js`) gives them the same headdresses as outlines with colour and material, in the frame of a head; any other maker can ask with `SI.plumed.at({spec, place, scale})`.

## Hawaii: `head_crested_feather_helmet`, `outer_feather_cloak`

- **Mahiole.** Basketwork of ʻieʻie roots, a net of olonā, red and yellow feathers; for chiefs. [Mahiole](https://en.wikipedia.org/wiki/Mahiole). About 1770, 18 cm wide, 31 high, 32 deep: [Te Papa FE000376](https://collections.tepapa.govt.nz/object/155621). One with a crescent crest: [Stockholm](https://artsandculture.google.com/asset/crescent-shaped-mahiole/9QHIQPXdQAS1MA)
- **ʻAhu ʻula.** Bundles of red ʻiʻiwi, yellow ʻōʻō and mamo and some black feathers, tied to a net; crescents, lozenges and bands; the longest cloaks for the highest chiefs. [ʻAhu ʻula](https://en.wikipedia.org/wiki/%CA%BBAhu_%CA%BBula)

## Other cloaks: `outer_feather_cloak`

- **Tupinambá mantle.** About 4,000 feathers of the scarlet ibis, some 120 x 80 cm; eleven are left. `pattern:'plain'` has larger, looser feathers for this one. [The Art Newspaper](https://www.theartnewspaper.com/2024/09/17/national-museum-denmark-returns-sacred-indigenous-cloak-brazil)
- **Kahu huruhuru.** Māori, 1860-1900, 104 x 78 cm: pigeon, tūī, swamp hen, parrots, peacock and pheasant on flax: [Te Papa](https://collections.tepapa.govt.nz/object/64948). Use `bands` in browns, blue-green and white.

`neck_feather_collar` is a general form, for the Amazon and ancient Peru; no single piece was measured.

## Left out on purpose

- The dress of initiation (for the Karajá the full headdress of the boys' rite), masks, and anything a people asks outsiders not to show.
- The marks that tell one man's own deeds: notches, painted spots and cut tips of a feather. All tips are alike.
- The powers and the long training that belong to a Huli wig: only the thing itself is shown.
- Parts of birds other than feathers and ermine: whole skins, heads, beaks.

## What is guessed

- How a closed feather is painted: the strokes follow its barbs, the quill comes last. That is how painters do it, not a rule found in a record.
- What the strings of beads of Rwanda are strung with: the photographs show blue, white and a little red, not every bead.
- The figure on the gold plate and on the leather cases of the Asante cap: lines only, no sign that would mean something.
- The small stones and the enamel of the sultan's tubes, and how many drops the chain has.
- How long the horsehair at the tips of a bonnet was: the photographs show from 20 to 40 cm, and many tips have lost theirs.
- The width of the Tongan wheel: 37 cm by the engraving, about 69 cm by the frame in Madrid, 92 to 102 cm by what Cook wrote. It is made about 70 cm wide.
- The long green plumes of `great_fan` are about 44 cm in the outfit, not 55, so that the face stays large enough to see. How it sat on the head is not known; it stands on the brow here.
- Where a crescent or a triangle lies on a cloak: placed where a portrait shows it, not copied from one cloak.
- The colours of `ring`, `fan` and `cap` are ordinary ones for their makers, not those of one piece.
- The feathers of a gustoweh and of `single` turn half to whoever looks at the picture. They sit in sockets and can turn; how they really stood is not known.
- The width of brow bands and the length of ermine strips were judged from photographs.
- The feather caps of Nasca and of the Incas are known here only from summaries of a search; the museum pages could not be opened.
- The beast of the Maya mask and the bands of the Mexican tassels are simplified: their real figures meant something and are not copied.

## The wheel on the crown of the head: `head_feather_wheel`

Built after nine photographs of Kayapó (Mebengokre) men of 1988 to 2023, measured against the breadth of the face. Kayapó headdress of macaw and heron on cotton cord, 1990s: [NMAI 25/4893](https://artsandculture.google.com/asset/mebêngôkre-kayapó-cayapo-headdress/fwEWtuGyY-pmaQ); wheel of yellow feathers with a black ring and three red tail feathers, worn in 2013: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cacique_Raoni_(2013).jpg).

| What the photographs show | How it is made |
| --- | --- |
| The wheel is 2.2 to 3 times as wide as the face, about 42 cm, and ends beside the jaw | `height_cm` 13 to 15 from the band; the band goes 134 degrees down on each side |
| Sixty to eighty feathers of one width, edge over edge, with frayed, almost straight ends | feather `tape` of `wear-world-plumes.js`; as many as fit (`wide_cm`) |
| A dark thread in running stitches at two thirds of the height | `trim` |
| A ring of glossy black feathers, 4 to 5 cm to be seen | `rows` 2, `inner_cm`; with `rows` 1 the white quills show |
| Two to four red tail feathers in a gap, close together, narrowing to a blunt point, 4 to 9 cm longer than the wheel | feather `macaw`; `tails`, `tail_cm` |
| A band of wound white cotton with small loops, over the crown, a few centimetres behind the hairline, never on the forehead; hairs of the brow before it | `set`; the band is laid over the finished hair |
| Two round wings with a short red tuft between them; green parrot with yellow ends; blue macaw | `lobes` two; `feather4` colours the ends |
