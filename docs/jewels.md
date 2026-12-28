# Jewels by which somebody is known

Collars, strings, claws, chains of orders, pendants, brooches, arm and ear jewels, jewels of temple and turban, belts and bands of stones. They are made in `engine/wear-worn-jewels-a.js` to `-i.js` and drawn for the workshops that build nobody in `engine/media-atelier-worn-jewels.js`. This page says how to ask for one, what each was measured on, and what is guessed.

```js
{slot:'neck',  id:'neck_bead_collar', kind:'rows', make:'egypt', width_cm:14, rows:8}
{slot:'neck',  id:'neck_strings', lay:'steps', n:9, first_cm:3, last_cm:28, every:9, cloth:{name:'pearl'}, trim:{col:'#2f7a55'}, hang:'gem'}
{slot:'extra', id:'extra_arm_jewel', kind:'gauntlet', place:'forearm', side:'right'}
```

Lengths are centimetres on the body. Middles of badges and medals are plain: nobody's face, no holy figure, no words. Every number of a piece has its slider and every colour its control in the editor (`world/pieces.cjs`, `world/part-names.cjs`).

## Round the neck

| Piece | Word | Makes and measures |
| --- | --- | --- |
| `neck_bead_collar` | `kind: 'rows'`, `make` | `egypt` rows of upright cylinders, drops below, gold ends on the shoulders · `petals` with white petals (Amarna) · `inlaid` gold with bars let in · `drops` hanging drops (Kush) · `jade` tubes and beads, `faces` 0 to 3 (Maya) · `shell` bands and a zigzag (Moche) · `khmer` flowers, leaves and drops, deep in front (Angkor). `width_cm` how deep it lies, `rows` |
| | `kind: 'jewelled'`, `make` | `squares` great stones edge to edge with columns of pearls between, and two rows of smaller ones below, no cloth left bare (Byzantium about 1000) · `pearls` dark band, stones, free drops (about 545) · `cape` wide, pale gold, sewn stones (Georgia about 1200) · `plates` close about the neck, seven lobed plates bent to the shoulder, the middle one `plate_cm` 14 across and the others smaller: a field of white and blue enamel (`stone.col3`) with gold wires, petals of red stones round green and blue ones, a pierced rim (Moscow) |
| | `kind: 'high'` | tubes of coral to the chin; `width_cm` its height, `stand_cm` how far it stands off the neck, `chin` up to the lower lip (Benin). `make: 'hoops'` gold rings, the widest on the collar bones, each resting on the one below, every second one twisted or ribbed, `rows` of them, `width_cm` high all together (Tagalog) |
| | `kind: 'pipes'` | choker of bone tubes with brass beads, `rows`, `pipe_cm`, `upright` (Plains) |
| `neck_strings` | `lay` | `steps` strings each of its own length, `first_cm` to `last_cm` below the pit of the neck · `hank` many fine ones as one crescent · `roll` a round roll, `of: 'cords'` of plaited hair · `court` the 108 beads of the Qing court; for an empress `cross: 1` two strings of coral, each from one shoulder under the other arm, and `ring: 1` the stiff gold ring with coral and pearls at the neck |
| | | `n`, `bead_cm`, `form` (`conch`: tubes from the core of a sea shell, end to end, as in Nagaland), `every` and `swell` (each so-manieth bead is another and larger one), `hang` with `hang_cm` (`hook` of whale tooth, `comma` of jade); `cloth` or `metal` the beads, `trim` the others, `stone` what hangs; `beneath` under a mantle |
| `neck_claws` | `what` | on a cord: `lion_claws`, `bone_claws`, `lion_teeth`, `leopard_teeth`, `boar_tusks`, `long_teeth` · on a roll of otter fur: `bear_claws`, with `thread: 1` a second string of small beads through the claws · two or four `boar_tusks` make a stiff ring at the neck, one above the other, root beside point, bound with red cane · as rays: `whale_spines`, `tooth_blades`, `copper_points`, `gold_shells` (with `drop_cm` on a string on the breast), `palm_keys`, `bead_rays`, `shell_rounds`. `n`, `size_cm`, `drop_cm`, `thick_cm`, `between`, `turn`, `arc`, `middle` |
| `neck_breastplate` | `what` | `pipes`: `rows`, `pipe_cm`, `mid_cm` the gap in the middle, which strings of beads fill (`strings: 0` leaves it empty), `spread` (Lakota straight, Cheyenne wider below) · `loops`: `rows`, `width_cm`, `disc_cm` (Crow) |
| `neck_order` | `links`, `badge` | links `lilies`, `steels`, `shells`, `letters`, `roses`, `plaques`, `plain`, `ribbon`, `cord`; badge `cross8`, `sheep`, `star`, `medal`, `cross`, `shell`, `jewel`. `link_cm`, `drop_cm`, `shoulder_cm` how far out it lies, `badge_cm` |
| `extra_crossed_bands` | `way`, `of` | `crossed`, `diamond` (crossing twice), `net` (three bands from each shoulder joined by openwork flowers: the salwe of a king of Burma), `aslant`, `aslant_left`, `loop`; of `strings`, `coral`, `beads`, `chain`, `braid`, `band`, `seeds`, `tubes`, `cowries`; `clasps`; `hang` `cases` or `bells` |

## On breast, arms, ears, head and waist

| Piece | Word | Makes |
| --- | --- | --- |
| `extra_pendant_world` | `kind` | `medal`, `plate` (`work`), `blade`, `ram_heads`, `cone_shell`, `whale_plates`, `kina`, `bar`, `mask`, `tiki`, `comma`, and the older ones. `d_cm`, `drop_cm`, `x_cm` to one side, `n`, `cord`, `bead_cm` |
| `extra_phalerae` | | nine medals on straps, `torcs` |
| `extra_brooch` | `kind` | `toothed`, `trapeze`, `imperial`, `morse` (`form`), `square` (`strap`: two joined across the breast), `rosette` (`row`), `tupu`, `star`, `ribs`, `fibula`, `knight`, and the older ones. The clasp of a mantle takes the same names: `outer_mantle.pin_kind` |
| `extra_arm_jewel` | `kind`, `place` | `gauntlet`, `rings`, `coil`, `inlaid`, `cuff`, `leaf`, `rosette`, `plates`, `pearls`, `beads`, `pipes`, `ivory`, `bangles`, `cowries`, `tails`, `watch`; on `upper_arm`, `elbow`, `forearm`, `wrist` |
| `extra_finger_rings` | `kind`, `n` | when the hands are in the picture; each is drawn tight round its own finger. `stone.style: 'cat'` a cat's-eye, here and in a `cuff` |
| `extra_ear_world` | `kind` | `pearls`, `bar`, `court`, `dumb_bell`, `crescent_cone`, `silla` (`d_cm` the fat ring, `rows` tiers of small leaves, `leaf_cm` the last leaf), `tooth`, `bobs`, `strands`, `chains`, `rosettes`, `pearl_hoop`, `mosaic`, `tab`, `flare`, `ming_crescent`, `rod`, `cotton`, `sumping`, and the older ones |
| `extra_head_jewel` | `kind` | `pendilia` from the lower rim of whatever crown is worn, `sarpech` (`form`, `wide_cm`, `high_cm`), `fan`, `tassel`, `rope`, `stars`, `spray` |
| `extra_jewel_belt` | `kind` | `silla`, `hoop`, `plates`, `bells` |
| `extra_gem_bands` | `bands` | `front`, `breast`, `arms`, `wrists`, `collar`, joined by `+` |

A band round an arm is a `ring` of that arm (`engine/pose.js`): it goes along with every movement and covers nothing. In a sleeve an armlet is not made, under a cloak neither: that is asked of each arm for itself, and only of the outer half that can be seen, so a mantle over one shoulder takes nothing from the other arm; a bracelet lies on the linen at the wrist when the hands are to be seen.

## How they come to look worked

- `SI.bench.worked` keeps sheets of heights, made as a chaser makes them: a thing is raised or sunk by its distance from a line. From one sheet come the relief and the look of old metal: hollows dark, edges bright. The light in it comes from above only, so it is right under every lamp.
- A pearl has a grey band under its light and a pale edge below, where light comes back from the skin. A stone is dark where the light goes in and glows on the far side. White glass and shell do neither.
- `SI.bench.ground` finds the place of a collar by walking down from the neck over whatever is worn. Over a wrap with folds across the neck the collar is cut to the body first and then raised onto the cloth as a whole.
- Whatever is strung round the neck goes on one heap (`SI.bench.strung`): cord, strings and coral each lie on what was hung before. What falls from a cap asks `ctx.overWall` and falls outside a high collar.
- `SI.bench.facingBoard` and `onWrap` lay a stiff plaque against folds: it touches where the cloth is fullest and is never bent into it.
- `SI.bench.varied` gives each bead of coral its own red. A pearl has a small sharp light, a grey middle and a bright edge below; a stone is deep where the light goes in and glows on the far side. Both ask the picture where its light comes from (`SI.bench.lit`), so a lamp from his left lights them from his left.
- A chain of links bends link by link and lies on the shoulder; a heavy chain or braid across the breast goes behind the hip and is made loop in loop, as goldsmiths of the islands made it (`looped`).
- In a copper engraving a small jewel is a clear outline and one tone with straight lines (`S.gem`, `engine/media-print.js`); a plate keeps the lines of its work. The pot painters have a blue-green for those who wear jade.
- `SI.bench.rest` tips a stiff thing (claw, tusk, plate) until it touches and never lets it cut in.

## For the workshops that draw by pattern

`SI.jewelled.outlines(spec, frame)` gives areas, lines and dots with their colour, back to front, in the frame of a head; `SI.jewelled.lines` and `.each` give the same in a maker's own places (`docs/BODY.md`). The ateliers need nothing more: their call of `A.spots` says where the face lies, and the jewels follow. The pot painters of the Americas draw them in their own slips (`V.pendant`, `engine/media-vase-worn.js`). A wall of a tomb and an Attic pot keep their own collars, which are patterns of their own.

## What each was measured on

| Making | After |
| --- | --- |
| broad collar | Collars [Met 549199](https://www.metmuseum.org/art/collection/search/549199), [Met 545071](https://www.metmuseum.org/art/collection/search/545071), [Met 546861](https://www.metmuseum.org/art/collection/search/546861), Senebtisi, [Met 544168](https://www.metmuseum.org/art/collection/search/544168) (drops closed by a string of tiny beads); wall of the tomb of Huy, [Met 30.4.21](https://www.metmuseum.org/art/collection/search/548571). Bars, lines of gold and drops are to scale; the end pieces are plain |
| cord with ram heads, drops | Statues of kings of Kush, [Kerma Museum](https://commons.wikimedia.org/wiki/File:7_Statuen_nubischer_kuschitischer_K%C3%B6nige_Kerma_Musuem.jpg); a ram's head of gold from such a cord, 4.2 cm high, [Met 547771](https://www.metmuseum.org/art/collection/search/547771). One head at the throat, two at the ends of the cord before the shoulders. Colours are guessed from the gold of the tombs |
| coral of Benin | [Cleveland 1938.6](https://www.clevelandart.org/art/1938.6) and [1999.1](https://www.clevelandart.org/art/1999.1); altar group of Akenzua I, Ethnologisches Museum Berlin III C 8164; brass heads, [Berlin](https://id.smb.museum/object/210923). The red is that of beads still worn |
| gold of Asante | Bowdich, [Mission from Cape Coast Castle](https://archive.org/details/missionfromcapec00bowd), 1819; soul disc [V&A O116882](https://collections.vam.ac.uk/item/O116882) |
| copper points | Schweinfurth, The Heart of Africa, 1874, frontispiece |
| bead rays, gauntlet, rings | G. F. Angas, [The Kafirs Illustrated](https://archive.org/details/kafirsillustrat00anga/page/n59), 1849, plate 13 |
| claws | Claw necklace of bone and red glass, [Cleveland 2010.231](https://clevelandart.org/art/2010.231); grizzly claws on otter in photographs of 1868, [Boston Public Library](https://ark.digitalcommonwealth.org/ark:/50959/8p58sb939) |
| shell tubes, ring of tusks, ivory and cowries of the Ao | Photographs of Ao men by Per Westerlund, 1938, Museum of World Culture, Gothenburg, [010186b](https://collections.smvk.se/carlotta-vkm/web/object/1942242) and [010182](https://collections.smvk.se/carlotta-vkm/web/object/1302696); W. C. Smith, [The Ao Naga Tribe of Assam](https://archive.org/details/in.gov.ignca.615), 1925 |
| ivory ring, hank | Maqoma in [Angas](https://archive.org/details/kafirsillustrat00anga/page/n50); photographs of Sandile |
| hair-pipe breastplate, choker | Photographs of 1898, [Boston Public Library](https://ark.digitalcommonwealth.org/ark:/50959/70796k61g) |
| Crow loops and discs | White Swan, 1898, [Boston Public Library](https://ark.digitalcommonwealth.org/ark:/50959/70796j89z) |
| silver disc | Morgan, [League of the Iroquois](https://archive.org/details/hodenosaunee00morgrich/page/n464), 1851 |
| shell collar, mosaic ear plates | Moche ear ornament [Met 66.196.41](https://www.metmuseum.org/art/collection/search/309428); collars of shell and stone from Sipán |
| jade collar, flares | Stela 34 of El Perú, [Cleveland 1967.29](https://www.clevelandart.org/art/1967.29); lintels 24 and 25 of Yaxchilán. The small faces are nobody |
| Muisca blade | Votive figures, [Met 1979.206.530](https://www.metmuseum.org/art/collection/search/312739) |
| stone beads, disc of the Taíno | Necklace [Met 1983.544.2](https://www.metmuseum.org/art/collection/search/314313) |
| Byzantine collar, strings of pearls | Zoe and John II in Hagia Sophia; Maria of Alania, [BnF Coislin 79](https://commons.wikimedia.org/wiki/File:Nicephorus_III_and_Maria_of_Alania_BnF_Coislin79_fol2bis.jpg) |
| late Roman brooch | Missorium of 388, [Livius](https://www.livius.org/articles/person/theodosius-i/); Honorius on coins |
| phalerae | Stone of Cn. Musius, [Mainz](https://www.livius.org/pictures/germany/mainz-mogontiacum/mainz-museum-pieces/mainz-tombstone-of-gn-musius-standard-bearer-of-xiiii-gemina/) |
| barmy, bands of stones | [Barmy, Moscow Kremlin](https://collectiononline.kreml.ru/en/entity/OBJECT/36533), 1660-62; the plate drawn by [Solntsev](https://collectiononline.kreml.ru/en/entity/OBJECT/71643). The middles are plain enamel here |
| cape of a Georgian queen | Wall paintings of [Betania](https://commons.wikimedia.org/wiki/File:Tamar%27s_fresco_at_Betania.jpg) and Kintsvisi |
| Holy Spirit, S links, Golden Fleece, Saint Michael | [Louis XV, Met 60.6](https://www.metmuseum.org/art/collection/search/437464); English effigies; portraits of the wearers |
| gold of Silla | Crown, belt and ear jewels of Hwangnam Daechong and the Gold Crown Tomb, National Museum of Korea (National Treasures 87, 191, 192) |
| court beads and earrings | Portraits of the Qing court, Palace Museum; a string of 108 beads, [Met 44140](https://www.metmuseum.org/art/collection/search/44140). The pendant down the back is not made; the crescent of a Ming empress after her portrait in Taipei |
| strings, sarpech, armlets | Turban ornament of 10.2 by 8.4 cm, [Cleveland 1916.259](https://www.clevelandart.org/art/1916.259); [Maharana Bhim Singh, Met 2006.475](https://www.metmuseum.org/art/collection/search/73260) and [1996.100.5](https://www.metmuseum.org/art/collection/search/38042); Mughal albums |
| salwe | Yule, [Narrative of the Mission to Ava](https://archive.org/details/narrativeofmissi00yulerich/page/n9), 1858; photographs of Thibaw, [Wellcome](https://wellcomecollection.org/works/a3q8s2zg) |
| Angkor collar | Reliefs of Angkor Wat; heads in Cleveland, [1923.95](https://www.clevelandart.org/art/1923.95) |
| roll of hair with a hook | Choris, [Voyage pittoresque](https://archive.org/details/gri_33125010887327/page/n274), 1816; lei niho palaoa in museums. 80 to 130 fine plaited cords are drawn, a real one has hundreds |
| Fijian breastplate, blades | Williams and Calvert, [Fiji and the Fijians](https://archive.org/details/cu31924088426196/page/n186), 1858 |
| whale-tooth spines | Krämer, [Die Samoa-Inseln](https://archive.org/details/bub_gb_m0o1AQAAMAAJ/page/n292), 1903 |
| gold rings and chain | [Boxer Codex](https://archive.org/details/boxercodex/page/n118), about 1590, folios 54 to 58 |
| pearls and bars of the Fayum | [Met 09.181.7](https://www.metmuseum.org/art/collection/search/547861), [Getty 81.AP.42](https://www.getty.edu/art/collection/object/103QSW) |
| Palmyra brooches | [Met 02.29.3](https://www.metmuseum.org/art/collection/search/322377); tombstones on [Livius](https://www.livius.org/pictures/syria/tadmor-palmyra/palmyra-tombstones/palmyra-tombstone-of-a-lady) |
| Assyrian rosette, ear jewel | Reliefs of [Sargon](https://www.livius.org/pictures/iraq/khorsabad/khorsabad-relief-of-sargon-ii) and Tiglath-Pileser |

## Left out on purpose

- Faces, saints, coats of arms and words on medals and plates.
- Wampum belts and other things that speak for a people or a treaty, and anything a people asks strangers not to show.
- A likeness in a pendant, such as the ivory mask of an Iyoba: `mask` is a small carved face of nobody.
