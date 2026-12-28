# Hats, turbans, caps and veils after dated records

What was added in December 2026, when 212 people of office were held against real portraits, reliefs, photographs and kept pieces. The plain hats, caps, turbans and veils of every day are in `docs/WORLD.md` and in `world/pieces.cjs`; crowns are in `docs/regalia.md`, feathers in `docs/plumes.md`, helmets in `docs/helmets.md`.

```js
{slot:'head',  id:'head_turban', form:'barrel', height_cm:30, width_cm:32, jewel:'aigrette', cloth:{name:'muslin-fine', col:'#f4f1e8'}, lining:{name:'felt', col:'#8f2321'}}
{slot:'head',  id:'head_cap_world', shape:'mpu', height_cm:9, work:'geometric', claws:true, cloth:{name:'raffia', col:'#cdb387'}}
{slot:'head',  id:'head_court_cap', kind:'qing_winter', finial:'pearl', width_cm:26, red_cm:1.4}
{slot:'extra', id:'extra_head_ties', kind:'cords'}
```

The measures of every make, with least, most and usual, are in `world/pieces-hats.cjs`; the head of each file under `engine/wear-hats-*.js` says in words how the thing is built. All lengths are cm on a grown head; on a child the piece grows smaller with the head. Without a value a make has what the records show.

## What there is

| Piece | Make | Whose | Main record |
| --- | --- | --- | --- |
| `head_turban` | `barrel` | Ottoman court, 1600 to 1800 | [Sultan Mustafa I](https://www.metmuseum.org/art/collection/search/457787), [Mehmed IV](https://commons.wikimedia.org/wiki/File:Sultan_Mehmed_IV_(2,_alt).jpg) |
| | `ball` | Istanbul, 1520 to 1650 | [Suleyman, drawn by Lorck in 1559](https://www.metmuseum.org/art/collection/search/373909) |
| | `safavid` | Iran of the Safavids | [Shahnama of 1576](https://www.metmuseum.org/art/collection/search/449020), [Groom and Rider](https://www.metmuseum.org/art/collection/search/447803) |
| | `mughal` | court of Shah Jahan, about 1610 to 1700 | [Shah Jahan about 1650](https://clevelandart.org/art/2013.328), [Asaf Khan](https://clevelandart.org/art/1945.168) |
| | `rajput` | Mewar and its neighbours, 1760 to 1900 | [Bhim Singh about 1825](https://www.metmuseum.org/art/collection/search/73260), [the same, 1810](https://clevelandart.org/art/2018.150) |
| | `mamluk` | Cairo and Damascus, 1250 to 1517 | [Horsemen of 1366](https://viewer.cbl.ie/viewer/ppnresolver?id=Ar_5655_149) |
| | `omani` | Muscat and Zanzibar | [Barghash with his ministers](https://commons.wikimedia.org/wiki/File:Sayyed_Bargash_with_his_ministers.jpg) |
| | `muslin` | women of Europe, 1790 to 1820 | [Miniature by John Smart, 1795](https://collections.vam.ac.uk/item/O82059/) |
| | `isala` | chiefs of Fiji | [Williams, Fiji and the Fijians, 1858](https://archive.org/details/cu31924088426196/page/n186) |
| `head_court_cap` | `qing_winter` | court of the Qing, by `finial`, `brow`, `birds`, `pearl_tail` for emperor, empress and ranks | [Qianlong and his consorts, 1736](https://clevelandart.org/art/1969.31), [Imperial portrait](https://www.metmuseum.org/art/collection/search/40521) |
| | `yishan` | Ming emperor out of full dress | [The Hongzhi emperor](https://commons.wikimedia.org/wiki/File:Portrait_assis_de_l%27empereur_Hongzhi.jpg) |
| | `ikseon` | kings of Joseon | [King Yeongjo, Treasure 932](https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=12&ccbaAsno=0009320000000) |
| | `kanmuri` | court of Japan; `lean_deg` over 0: the leaf leans forward | [Go-Kogon, 1362](https://commons.wikimedia.org/wiki/File:Emperor_Go-K%C5%8Dgon.jpg), [poet of about 1400](https://www.metmuseum.org/art/collection/search/829381) |
| | `gat` | Korea; the brim follows the year, `strap:'bow'` ties it | [album of Sin Yun-bok](https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0001350000000) |
| `head_cap_world` | `qajar` | shahs and their court, 1800 to 1890 | [Naser al-Din, 1861](https://sammlung.belvedere.at/objects/8490/naser-addin-der-schah-von-persien) |
| | `kullayi` | Vijayanagara, 1450 to 1600 | [Lepakshi, about 1535](https://www.wisdomlib.org/gallery/vijayanagara-paintings/1693) |
| | `kuluk` | courts of Java | [Pakoe Boewono IX](https://data.rijksmuseum.nl/200367148), [Raffles, 1817](https://archive.org/details/bub_gb_9OldAAAAcAAJ/page/n155) |
| | `mpu` | chiefs of the Kongo; with `claws` a ring of leopard claws on top | [Dapper, 1668](https://archive.org/details/gri_33125009359999), [cap in Cleveland](https://www.clevelandart.org/art/1997.180) |
| | `mangbetu` | King Munza | [Schweinfurth, The Heart of Africa, 1874](https://archive.org/details/heartofafrica02schw_0) |
| | `chokwe` | Chokwe chiefs, about 1890: low with a ruff as Capumba wore it; from `height_cm` 13 the tall one of the carved figures | [Dias de Carvalho, 1890](https://archive.org/details/ethnographiaehis00dias) |
| | `igbo` | titled men | [Men of Neni](https://re-entanglements.net/2019/04/) |
| | `rukai` | nobles of southern Taiwan | [Rukai chief, about 1900](https://commons.wikimedia.org/wiki/File%3ARukai_chief_%282%29.jpg) |
| | `rattan`, `plaited` | Kenyah and Kayan, Borneo | [Hose and McDougall, 1912, plates 94 and 21](https://archive.org/details/pagantribesofbor1hose/page/n344) |
| | `huastec` | Mexica warrior of two captives | [Codex Mendoza, folio 64r](https://digital.bodleian.ox.ac.uk/objects/2fea788e-2aa2-4f08-b6d9-648c00486220/) |
| | `assyrian` | kings of Assyria from about 865 BC | [Tiglath-Pileser III](https://commons.wikimedia.org/wiki/File%3ATilglath_pileser_iii.jpg), [Sargon](https://www.livius.org/pictures/iraq/khorsabad/khorsabad-relief-of-sargon-and-sennacherib-king-sargon) |
| | `babylonian` | kings of Babylon | [Land-grant stone of 715 BC](https://search.smb.museum/object/obj-1743795) |
| | `four_winds` | Sámi men | [Coat from Karasjok, 1891](https://digitaltmuseum.se/011023482115) |
| | `biretta` | cardinals and clergy | [Cardinal Ottoboni](https://id.rijksmuseum.nl/200151186) |
| `head_back_cap` | `peak`, `tied`; `over:'hood'` | Holland 1640 to 1670; Faroe Islands | [Woman of 1650](https://www.rijksmuseum.nl/nl/collectie/SK-A-810), [Faroese woman, 1898](https://commons.wikimedia.org/wiki/File:F%C3%A6r%C3%B8sk_kvinde,_1898_(DNT-71337).jpg) |
| `head_fall_veil` | `cape` | Vestal virgins | [Chief Vestal](https://feminaeromanae.org/vestalportraits.html) |
| | `behind` | queens of about 1250, under the crown | [Lewis chessmen](https://commons.wikimedia.org/wiki/File:Lewis_Chessmen.jpg) |
| | `pinned` | Flanders about 1450 | [Petrus Christus, 1449](https://www.metmuseum.org/art/collection/search/459052) |
| `extra_hair_ornament` | `pearl_bunches` `jet_sprays` `rose_wreath` `pouf` `gauze_cap` `straw_hat` | Venice 1740, France 1780, Holland 1650 | [Caterina Barbarigo by Carriera](https://commons.wikimedia.org/wiki/File:Rosalba_Carriera_-_A_Venetian_Lady_from_the_House_of_Barbarigo_(Caterina_Sagredo_Barbarigo)_-_Google_Art_Project.jpg), [Pujos, 1783](https://clevelandart.org/art/1943.650) |
| | `standing_leaf` | king and courtiers of Burma, behind the topknot | [King Thibaw and Queen Supayalat, about 1880](https://wellcomecollection.org/works/a3q8s2zg) |
| `head_tuiga` | | Samoa | [Krämer, pictures 110 and 115](https://archive.org/details/bub_gb_m0o1AQAAMAAJ/page/n292) |
| `head_fau` | | Tahiti | the words of Forster and Cook of 1774 ([Kerr, vol. 14](https://www.gutenberg.org/ebooks/13381)) |
| `extra_face_shawl` | | Waghi valley, New Guinea | [Jiwaka man, 1969](https://collections.maa.cam.ac.uk/photographs/444871/) |
| `extra_head_ties` | `strap` | Maasai lion mane, any helmet | [Joy Adamson, about 1950](https://artsandculture.google.com/asset/maasai-warrior-headdress-joy-adamson/XwHDhOvHy2y6fQ) |
| | `ribbons` | Mongol court hats | [Ogedei Khan](https://commons.wikimedia.org/wiki/File:YuanEmperorAlbumOgedeiPortrait.jpg) |
| | `cords` | helmets of Japan | [Honda Tadakatsu](https://commons.wikimedia.org/wiki/File:Portrait-Honda-Tadakatsu.jpg) |
| | `vittae` | Vestal virgins | the same statues |
| | `wing_ropes` | Shuar, below the tawasap | [Crown in the Museo Nacional de Antropología](http://ceres.mcu.es/pages/Main?idt=19071&inventary=CE615&table=FMUS&museum=MNA) |
| `head_strip_back` | `way:'scarf'` | women of Isfahan, 1590 to 1660 | [Seated woman curling her hair](https://www.metmuseum.org/art/collection/search/446271), [woman standing, before 1635](https://viewer.cbl.ie/viewer/ppnresolver?id=Per_246_2) |
| `head_beast_helm` | `open_jaws` with `jaguar` `eagle` `coyote` | Mexica orders | [Codex Mendoza, folios 20r, 64r, 65r](https://digital.bodleian.ox.ac.uk/objects/2fea788e-2aa2-4f08-b6d9-648c00486220/) |
| | `skin_over` with `bear` `lion` `wolf`; `paws` | standard bearers of Rome | [Trajan's Column](https://arts.st-andrews.ac.uk/trajans-column/the-project/the-human-figure-types/), [Pintaius](https://www.romeartlover.it/Bonn.html) |
| `head_war_helmet` | `szyszak` with `guard` `plate` or `bar` | Polish hussars, 1590 to 1700 | [Armours in Warsaw](https://commons.wikimedia.org/wiki/File:Zbroje_husarskie.JPG) |
| | `spectacle` | Gjermundbu, about 960 | [The helmet](https://sagy.vikingove.cz/en/the-helmet-from-gjermundbu/) |
| `extra_helmet_hung` | `make` as for the helmet | Roman soldiers on the march | [Trajan's Column](https://arts.st-andrews.ac.uk/trajans-column/the-project/the-human-figure-types/) |

## How they are made

- **On a form** (`barrel`, `ball`): one skin of cloth with its folds pressed in, because a turban maker built these round a tall cap and they kept their shape for weeks. **Gathered** (`isala`): one cloth laid out as a fan from the knot over the brow; its columns are the creases, so that all of them run into the knot. **Wound** (all other turbans): one long band laid turn upon turn, `SI.winding` in `wear-world-wraps.js`; `wraps` is how many. The turns have a thickness of their own: the block under them is so much smaller, and `width_cm` is measured outside.
- **Stiff caps** stand on the measured head: `SI.worldHats` gives the ring where a cap sits, `body` a cap of any section, `seam` a cord along it, `leaf` gauze on a wire.
- **What lies on the breast and is stiff** (the helmet of a soldier on the march) carries `hips:true`, so that no part of it goes along with an arm.
- **A strip or an end that lies on a bare breast** goes through `SI.hatTies.onSkin(ctx, meshes)`: every point of it then takes the place of the skin under it when the arms move.
- **A border, a stripe, a row of curls** has a material `id` of its own (40 to 49, named in `world/pieces-hats.cjs`): the brush of the oil painter stops at the edge of an id, so that a narrow thing keeps a clean edge.
- **A new making** is a function `(ctx, o) => ({meshes, strands})` in `SI.turbanWays`, `SI.courtCaps`, `SI.capShapes` or `SI.hairKinds`, a word in `world/pieces-hats.cjs` and its name there. `test/hats.test.cjs` then builds it at its usual measures and at both ends.
- Small things that repeat (pearls, tacks, claws, shells, blocks) are made once and set many times.

## In the workshops that draw without a sitter

`SI.hatted` (`engine/media-atelier-hats.js`) has the same hats as outlines and lines, in the frame of the head: 1 high from chin to crown, 0, 0 its middle, y down. `SI.hatted.outlines(spec, 'three' | 'front')` gives shapes with colour, `SI.hatted.draw(S, spec, {view, tone, ink})` lays them on a sheet of the atelier, `SI.hatted.at({spec, view, place, scale})` gives them to a maker with a brush of his own. The court miniature takes nine turbans and six caps from there, silk portraits and handscrolls four court caps and nine helmets, the screenfold of Mexico the cone of the Huastec and the heads of jaguar, coyote and eagle (`size` says how large a head is on a sheet that is not in the frame of the head). `up` says how high the hat stands, so that the picture leaves room for it. What lies behind the head, as the back of a neck guard or strings of pearls, is marked `far`: a workshop calls `SI.hatted.behind(S, spec, turn)` before it draws the head. `SI.hatted.carve(b, spec, {view, k, dx, dy})` cuts the lines into a stone (`rose`: a raised rosette; `flat`: only colour, stone leaves it out): the kings of Assyria and Babylon on the reliefs of the palace (`relief`, style `assyria`) wear the cap they are dressed in, from the side. `SI.hatted.regal(b, spec, {view, z, h})` does the same for the crown of a Persian Great King on limestone and of a Sasanian king in stucco; the outlines come from the crowns (`SI.flatCrown`) and, without them, from here. A samurai in armour is drawn on silk by `media-east.js` from the solid helmet: the piece brings its ribs, rows of laces and cords along as lines (`ink`), and `SI.hatted.inked` draws those that are seen.

Three of them follow one picture closely: the Qing hat the silk portrait of 1736 ([Cleveland 1969.31](https://clevelandart.org/art/1969.31): one dark arch, its fur fading into the silk, a narrow bow of red; in the 19th century level, with the red standing out round it, [Met 42.141.11](https://www.metmuseum.org/art/collection/search/53534)), the Ottoman barrel an album of the sultans ([Met 2012.135](https://www.metmuseum.org/art/collection/search/457787)): broad lobes with round heads under one band, a small ridged one behind the ear, the plume hanging before the brow; the Mewar turban [Cleveland 2018.149](https://clevelandart.org/art/2018.149): low at the brow, laid back, the high mass of cloth behind.

## What is guessed

- The Tahitian fau is built from words alone; no drawing of one from near was found. Its widths are estimated.
- The colours of the Assyrian and Babylonian caps: the reliefs have lost theirs. White is read from texts and glazed bricks, the red bands from paint left on Sargon's cap.
- How the back of the ikseongwan and of the yishanguan joins the front, since portraits show them from before.
- The inner side of the Mexica shells. The codices show them from the side, the clay warrior of the House of the Eagles from the front. The eagle in the screenfold is built like the jaguar beside it; no page with an eagle warrior was at hand.
- The underside of the empress's phoenixes and how each is fastened: the portraits show them from before. They are drawn as flat openwork that lies on the red floss.
- How far the scarf of Isfahan falls: the pictures show it to the hip or cut it off; 90 cm is taken.
- The Mangbetu cap follows one engraving after a drawing from life; the back of its neck and how it is fastened to the skull are not seen there.
