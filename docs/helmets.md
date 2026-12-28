# War helmets

One piece, `head_war_helmet`, with thirty-five makes from the boar's tusks of Mycenae to the American M1. It is made in `engine/wear-world-helmets.js`. This page says how to ask for one, which real helmets each make was built from, and what is guessed.

```js
{slot:'head', id:'head_war_helmet', make:'imperial_gallic', crest:'horsehair_across', cheeks:'tied'}
```

| Setting | Values | What it does |
| --- | --- | --- |
| `make` | see below | the helmet |
| `crest` | `none` `horsehair` `horsehair_across` `plume` `feathers` `spike` `front_disc` `horns_bronze_age` | what stands on it; without it a make has what was usual for it |
| `crest_cm` | 4 to 45 | height of the crest, length of a plume |
| `cheeks` | `none` `down` `tied` | cheek pieces hanging free, or drawn together with a thong under the chin. Fixed cheeks (Illyrian, barbute) are always there. With `none` the helmet has no hinged ones, whatever is usual for it |
| `veil` | `none` `mail` `lamellar` `cloth` | what guards the neck. `mail` on a bascinet closes under the chin |
| `raised` | `true` `false` | bascinet and sallet: with the visor pushed up, or with no visor |
| `metal` | `{name, col}`: iron, steel, bronze, brass, copper, gilt, silver | the bowl; the paint of the four modern ones |
| `trim` | the same | bands, ridges, bosses; coral on `celtic_agris`, the tusks of `boar_tusk` |
| `cloth`, `lacing`, `leather`, `mail` | `{col}` | crest, plume and neck cloth; the cords of a laced neck guard; straps and lining; the mail |

The face is always open to view. A Corinthian helmet sits pushed back on the head, as on Greek portraits of generals. Visors are up. The knight's helm is the open one with a nose guard, from before the face plate.

Under 14 the head stays bare. From 14 to 17 there is only the kettle hat of a page. Everything else is for grown people, women and men alike.

Each make has its small picture in the editor: `editor/thumbs/wear/head_war_helmet/<make>.webp`, drawn by `node tools/thumbs.cjs --only wear/head_war_helmet`. A new make gets one with the same line.

## Horns

**A Viking helmet has no horns.** No horned helmet of the Viking Age has ever been found; the picture comes from the stage, above all from the costumes of Wagner's *Ring* in 1876 ([Science Norway](https://sciencenorway.no/bronze-age-viking-age/no-the-vikings-didnt-wear-helmets-with-horns/1995364)). The word "viking" therefore leads to the helmet of Gjermundbu and to plain helmets with a nose guard, here and in the search of the editor.

Horned helmets are about 1,700 years older. `crest: 'horns_bronze_age'` makes the helmet of Viksø in Denmark, about 900 BC, and always that whole helmet, whatever `make` says: horns cannot be put on anything else.

## The makes

Years are those the editor shows. They are round and meant for a picture, not for a museum label.

| `make` | Years | Built from |
| --- | --- | --- |
| `boar_tusk` | 1600-1150 BC | Split tusks of 5 to 8 cm in rows on leather strips, the curve turning in every other row, bronze cheek guards as at Dendra: [Boar's tusk helmet](https://en.wikipedia.org/wiki/Boar%27s_tusk_helmet) |
| `corinthian` | 700-400 BC | Met 55.11.10, about 600-575 BC, 22.6 x 18.5 cm: [record](https://collectionapi.metmuseum.org/public/collection/v1/objects/254824) |
| `illyrian` | 700-350 BC | Met 1992.180.1, height 22 cm: [record](https://collectionapi.metmuseum.org/public/collection/v1/objects/256132). Met 2003.407.6, 26.7 x 19.7 x 24.1 cm: [record](https://collectionapi.metmuseum.org/public/collection/v1/objects/257638). Open face, fixed cheeks, two ridges for a crest: [Illyrian type helmet](https://en.wikipedia.org/wiki/Illyrian_type_helmet) |
| `attic` | 500 BC-AD 100 | Upright band over the brow, ears free, hinged cheeks: [Attic helmet](https://en.wikipedia.org/wiki/Attic_helmet) |
| `pilos` | 450-150 BC | Bronze cone after the felt cap: [Pileus](https://en.wikipedia.org/wiki/Pileus_(hat)) |
| `phrygian` | 450-100 BC | High top bent forward, peak over the brow, large cheeks: [Phrygian helmet](https://en.wikipedia.org/wiki/Phrygian_helmet) |
| `assyrian_cone` | 900-600 BC | Pointed iron helmets from Nimrud with bronze inlay: [Iraq, abstract](https://www.cambridge.org/core/journals/iraq/article/abs/assyrian-iron-helmets-from-nimrud-now-in-the-british-museum/8BC8C98347BEEEECC5700AFA96C3D6C3) |
| `scythian` | 700-500 BC | Cast bronze helmets of the "Kuban" kind: [archeokz.com](https://archeokz.com/index.php/archeokz/article/view/395) |
| `celtic_agris` | 400-200 BC | Agris, about 350 BC, 21.4 cm high, 23 x 19 cm, gold leaf and coral: [Agris Helmet](https://en.wikipedia.org/wiki/Agris_Helmet). For the time and form also Ciumeşti: [Livius](https://www.livius.org/pictures/romania/ciumesti/ciumesti-celtic-helmet/) |
| `montefortino` | 350 BC-AD 50 | Knob for a plume, rope edge, small neck guard: [Montefortino helmet](https://en.wikipedia.org/wiki/Montefortino_helmet) |
| `coolus` | 100 BC-AD 50 | Plain round bowl, brow guard, flat neck guard: [Coolus helmet](https://en.wikipedia.org/wiki/Coolus_helmet) |
| `imperial_gallic` | 25 BC-AD 150 | Iron, embossed eyebrows, ribs and sloping neck guard, ear guards, brass edges: [Imperial helmet](https://en.wikipedia.org/wiki/Imperial_helmet) |
| `ridge` | 280-450 | Two halves and a ridge as at Intercisa; base ring, nose guard and large cheeks as at Berkasovo: [Late Roman ridge helmet](https://en.wikipedia.org/wiki/Late_Roman_ridge_helmet) |
| `spangenhelm` | 450-700 | Met 2023.580.2, 6th century, 19.4 x 20.3 cm: [record](https://collectionapi.metmuseum.org/public/collection/v1/objects/35692). [Spangenhelm](https://en.wikipedia.org/wiki/Spangenhelm) |
| `vendel` | 550-800 | Vendel graves I, XII and XIV: crest and brows with beasts' heads, pressed bronze sheets: [Swedish History Museum](https://historiska.se/en/explore-history/history-hub/3d-vendel-helmets/) |
| `spectacle` | 900-1000 | Gjermundbu, about 975: brow band 6 cm high, four plates, crossing bands, spike, guard round the eyes: [Vlasatý](https://sagy.vikingove.cz/en/the-helmet-from-gjermundbu/) |
| `nasal` | 950-1250 | Olmütz, KHM A 41, 26.2 cm with the nose guard, 19 x 22.3 cm, one piece: [KHM](https://www.khm.at/en/artworks/nasalhelm-372805). The dome of St Wenceslas, 16 cm high, 24.4 x 20.9 cm: [Vlasatý](https://sagy.vikingove.cz/en/on-the-origins-of-the-st-wenceslas-helmet). [Nasal helmet](https://en.wikipedia.org/wiki/Nasal_helmet) |
| `great_helm` | 1180-1250 | The flat-topped helmet with a nose guard, as it was before the face plate: [Nasal helmet](https://en.wikipedia.org/wiki/Nasal_helmet), [Great helm](https://en.wikipedia.org/wiki/Great_helm) |
| `kettle` | 1200-1500 | Cleveland 1916.1919, about 1460: [record](https://www.clevelandart.org/art/1916.1919). [Kettle hat](https://en.wikipedia.org/wiki/Kettle_hat) |
| `bascinet` | 1330-1430 | Met 04.3.235, 1375-1400: [record](https://collectionapi.metmuseum.org/public/collection/v1/objects/21986). Mail on a leather band with staples, visor on two pivots: [Bascinet](https://en.wikipedia.org/wiki/Bascinet) |
| `barbute` | 1400-1500 | Arched opening with a riveted edge: [Barbute](https://en.wikipedia.org/wiki/Barbute) |
| `sallet` | 1430-1520 | Met 04.3.226, Nuremberg about 1490, 26.7 x 23.5 x 39.4 cm: [record](https://collectionapi.metmuseum.org/public/collection/v1/objects/25388). Met 29.158.34, Innsbruck about 1510: [record](https://collectionapi.metmuseum.org/public/collection/v1/objects/26446). [Sallet](https://en.wikipedia.org/wiki/Sallet) |
| `burgonet` | 1530-1650 | Comb, peak, hinged cheeks: [Burgonet](https://en.wikipedia.org/wiki/Burgonet) |
| `morion` | 1540-1640 | Met 1999.62, Brunswick 1560-65, 31.8 x 24.4 x 40.3 cm: [record](https://collectionapi.metmuseum.org/public/collection/v1/objects/26450). Met 14.25.653, 1580-90: [record](https://collectionapi.metmuseum.org/public/collection/v1/objects/26514). [Morion](https://en.wikipedia.org/wiki/Morion_(helmet)) |
| `turban_helmet` | 1400-1550 | Met 04.3.211, 1478 to about 1490, 28.3 x 22.9 cm: [record](https://collectionapi.metmuseum.org/public/collection/v1/objects/21977). [Turban helmet](https://en.wikipedia.org/wiki/Turban_helmet) |
| `kulah_khud` | 1650-1900 | Met 02.5.5, 19th century, bowl and spike 26.7 cm, 63.5 cm with the mail: [record](https://collectionapi.metmuseum.org/public/collection/v1/objects/25043) |
| `mughal_top` | 1600-1800 | Met 36.25.35, mail and plate, 17th-18th century: [record](https://collectionapi.metmuseum.org/public/collection/v1/objects/26806) |
| `kabuto` | 1480-1868 | Met 14.100.160, early 17th century, 29.2 x 34.3 cm: [record](https://collectionapi.metmuseum.org/public/collection/v1/objects/22513). Ribs, ring at the top, peak, turned-back ends, laced neck guard: [Kabuto](https://en.wikipedia.org/wiki/Kabuto) |
| `mongol` | 1200-1400 | Met 2002.389, probably Mongolian, 14th-17th century, 19.1 x 22.2 cm: [record](https://collectionapi.metmuseum.org/public/collection/v1/objects/26531). Cones of riveted plates with plated neck guards: [Mongol army](https://en.wikipedia.org/wiki/Mongol_military_tactics_and_organization) |
| `chinese_plate` | 1550-1900 | Met 1997.18, mid to late 17th century, 21 x 20.6 cm, iron, gold, silver: [record](https://collectionapi.metmuseum.org/public/collection/v1/objects/24963) |
| `korean` | 1400-1890 | V&A, 1550-1650, 26.7 cm: two halves with strips, wavy visor plate, post, pins for flaps: [record](https://collections.vam.ac.uk/item/O22625/tugu-%ED%88%AC%EA%B5%AC-helmet-unknown/) |
| `adrian` | 1915-1945 | [Adrian helmet](https://en.wikipedia.org/wiki/Adrian_helmet) |
| `brodie` | 1915-1945 | [Brodie helmet](https://en.wikipedia.org/wiki/Brodie_helmet) |
| `stahlhelm` | 1916-1945 | [Stahlhelm](https://en.wikipedia.org/wiki/Stahlhelm) |
| `m1` | 1941-1985 | [M1 helmet](https://en.wikipedia.org/wiki/M1_helmet) |
| crest `horns_bronze_age` | about 900 BC | Viksø: two riveted halves, comb, brows, eyes, beak, horns on round fittings: [National Museum of Denmark](https://en.natmus.dk/historical-knowledge/denmark/prehistoric-period-until-1050-ad/the-bronze-age/the-viksoe-helmets/the-construction-of-the-viksoe-helmets) |

"Met" is the Metropolitan Museum of Art in New York; the links go to its open data.

## Left out on purpose

- Badges, eagles, shields, numbers and any other emblem of a state, a party or a regiment, on every helmet. The Adrian helmet has no plate in front, the Stahlhelm no transfers.
- Words from the Quran, which many Ottoman, Persian and Indian helmets carry. There is a plain engraved scroll instead.
- The bird of Ciumeşti, the figures on the Vendel sheets, the crests of Japanese families. One person's sign is not everybody's dress.
- Closed helmets. What hides the face is not made.

## What is guessed

- The height of the bowl follows the head of the sitter, so it may differ from the real piece by a few centimetres.
- Colours of horsehair, plumes and cords are ordinary guesses, except where they are given in the order.
- The mail at the neck of the Gjermundbu helmet is likely, not certain. It is an option there and not the usual setting.
- Eyebrow arches cut into the edge of the Scythian helmet were seen only in a summary of a search, not in a source that was opened.
- The small round disc on the front of the kabuto is the plainest front crest there is; it stands for no family.
- Pressed sheets on `vendel` and the friezes on `celtic_agris` carry simple braids, lozenges and scrolls, not copies of the real patterns.
