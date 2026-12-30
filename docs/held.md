# Things in the hand, arms and armour

A sceptre, a shield, a fan, a sword at the side. This page says how to ask for one, how to make a new one, how armour is made whole, and which real pieces the measures come from.

```js
{slot: 'held', id: 'held_staff', head: 'crozier', length_cm: 168, head_cm: 14, fill: 'serpent', hand: 'left', way: 'upright'}
{slot: 'held', id: 'held_shield', kind: 'chimalli', design: 'stepped', wide_cm: 53, fringe_cm: 26}
{slot: 'extra', id: 'extra_side_arm', kind: 'katana', pair: true, place: 'sash', belt: 'sash'}
```

All settings are in `world/pieces.cjs` (`HELD`), each with its least, greatest and usual value in cm; the editor shows them as sliders under "In the hand". Colours and materials (`metal`, `trim`, `cloth`, `field`, `paint`, `feather`, `fur`, `wood`, `horn`, `leather`, `stone`) work as with every other piece.

## The pieces

| piece | what it is |
|---|---|
| `held_staff` `held_flail` `held_standard` | staffs, sceptres, croziers, crook and flail, standards |
| `held_sword` `held_spear` `held_club` `held_axe` `held_bow` `held_shield` | weapons, held at rest as in a portrait. Nobody strikes with one |
| `held_fan` `held_whisk` `held_tablet` `held_orb` `held_flower` `held_cup` `held_pipe` `held_small` `held_belt` `held_shade` | things of the court, the house and the road |
| `held_gesture` | the empty hand that says something: `bless` `greet` `raise` `point` `show` `veil` `pray` |
| `extra_side_arm` `extra_back_device` | a sword that nobody holds; wings, banner, half disc of plumes, flag |
| `extra_arm_guards` `extra_gloves` `extra_half_mask` | they go with the arm and the hand however these lie; the mask is made to the face of the wearer |
| `neck_taumi` | the stiff half-moon of a man of rank in Tahiti; a mantle on a lifted arm stays behind it (`mesh.stiff`) |
| `outer_cuirass` `outer_mail` `outer_scale` `outer_segmented` `outer_japanese_armour` `outer_quilted` | armour, with what hangs below the waist as soon as the picture shows it |

**Two things at once.** Each piece says `hand: 'right' | 'left' | 'both'`, always the sitter's own. Two pieces with the same hand: the first one gets it. Without a word a thing takes the hand it is usually in, a shield the left one.

**Way.** `way` is how it is held: `upright` (beside him, the foot on the ground), `raised`, `shoulder`, `across`, `breast`, `forth` (held out before him, as the sickle of a Mangbetu king), `low`, `lap`, `point` (the point on the ground, a hand on the hilt), `before`, `side` and `rim` (shields), `crossed` (crook and flail), `palm` (an orb). A pipe that is smoked is held by its bowl whatever the word: the bowl looks up from between thumb and fingers, and the stem leads to the lips and ends a little before them (`SI.hand.smoker` finds the lips and a way past ruff and beard; the same for `hands: 'pipe'`). Every piece lists its own words. `crossed` stands alone too: a crook without its flail lies aslant on the breast. In a picture that ends at the chest a thing is raised or moved until something of it is seen.

**Age.** Under 14 no weapon, under 18 no sword, dagger or pipe. The planner leaves the piece out, and the engine does too.

## How a hand comes round a thing

`engine/wear-held-0.js` says it in full. In short, three parts that know nothing of each other:

1. **The thing** is built lying by itself: y runs along it, z is the side that is shown, all in dm. Its maker says how thick it is there (`r`), at what height the hand takes it (`at`) and what kind of thing it is for a hand (`grip`: `bar`, `stalk`, `pinch`, `palm`, `knob`, `rim` ..).
2. **The way** says where on the body the hand is, where the thing points and which side is shown.
3. **The hand** is found. Round a staff a hand may lie in any direction, and the elbow may hang or stand out; the one is taken in which wrist, forearm and elbow are most at ease. The fingers close on a bar of that thickness (`GRIPS`, found with `tools/grips.cjs`: every finger is closed until it touches).

After that the clothes follow. A wide sleeve is cut anew on the bent arm (`wear-held-sleeves.js`), a mantle is thrown back over it or taken up on it (`wear-held-mantles.js`), fur and feathers are pressed back where a shield lies on them. An arm that was under a mantle and in no sleeve is shown bare only from the elbow or the shoulder down; whose chest may be bare is decided in `SI.bareChest` alone.

### A new thing

```js
SI.held.piece('held_ladle', (K, o) => {
  const wood = K.wood('wood'), L = K.num(o.length_cm, 40) * .1
  K.turned([[0, .10], [L, .08]], wood)                                   // [height, radius], from below upwards: a round stick
  K.turned([[L - .02, .08], [L + .10, .38], [L + .45, .42]], wood)       // and its bowl
  return {grip: 'bar', r: .09, at: L * .3, top: L + .45, bottom: 0, way: 'breast', ways: {breast: {}, lap: {}}}
})
```

`K` also cuts plates (`slab`), blades (`blade`), wires (`tube`), hair, feathers and cloth (`sheet`); each keeps its outline for the flat workshops by itself. Look at a short one first (`held_tablet` in `wear-held-court.js`). Then a line in `world/pieces.cjs` (`HELD`), the words that are new in `world/part-names.cjs`, and `node tools/parts.cjs --only held_ladle`. `node --test test/held.test.cjs` tries every kind in every way.

### Where it is seen

A way says where on the body the hand is. Whether the thing then stands before the face, hides the breast or shows only its edge depends on how he is turned; `engine/wear-held-place.js` looks at that and mends it:

- **A shield** is tried in many places its arm can reach: hanging, lifted, forward, back, on the ground. Its rim stays under the collar bone, it hides at most about a third of the breast and nothing of the face, and its face is turned to us as far as the arm allows. `way` only says where it would like to be.
- **Who carries a shield shows a hand.** `rim` is the usual way: the shield stands or hangs from its strap and his hand lies over the upper edge, four fingers in front. The other hand holds its own thing beside the shield, never behind it (`SI.held.place.beside`), lies on the hilt of his sword, or is closed before the breast. A tall one, or `way: before`, still hides the hand in its grip. `strap: 'worn'` (`strap_cm`) is the long strap over the shoulder that a knight's shield hangs by.
- **No cloth comes through a shield** (`SI.held.pressed`, asked by `pose.js` after `hung`): skirts and cloaks are laid behind it.
- **Blades, flat clubs and axes** show their flat side, a hook opens away from him.
- **No thing passes before the face.** It is moved aside and leant a little; if that is not enough he lets the arm hang (`low`).
- **A banner on the back** (`extra_back_device`) stands on the side where his head does not hide it, unless `side` says otherwise, and the hand on that side lifts nothing.

### Gloves

`extra_gloves` is made on the hand as it lies: thicker by the cloth, with small folds across every joint, and its cuff is one piece with it. The cuff starts as narrow as the wrist, widens over the sleeve (which is pressed together inside it; `long_cm` 8 to 10 for a bishop), runs to a point towards the little finger and gives way under a mantle that lies on the arm. `silk` is knitted, as the ones that are left are; `plaque` (gold badge of 6 cm), `bands` (gold knitted into the cuff) and `tassel` belong to a bishop.

### Belts, sheaths and what is below the hips
A belt, a sash and a sheath are cut on a man with his arms down. When the arm is lifted the cloth on his hips shifts, and a skirt wider than he is comes below. `SI.held.hung` (`wear-held-worn.js`), asked by `pose.js` when all cloth lies, puts that right: the belt goes out over plates, soft cloth is drawn in under it and swells out again above and below, the sheath turns out at its hilt until no cloth lies over it, and its two straps follow. A cloak or a pelt (`OVER`) stays outside all of it. A mesh takes part by its mark: `girdle` (goes round him), `hung` (hangs from it), `strap` (between them).

Where a sword hangs: `place` hip, `ribs` (high at the side behind the arm, as the gladius on Trajan's column; usual for a gladius or a xiphos on a `baldric`, whose strap runs straight to the ring of the sheath and follows it), sash, front, back, chest. `belt: 'slung'` is the knight's: one belt aslant on the hips with the sheath in it. A sword at the ribs (`hung.high`) never gets a hand on its hilt; the forearm passes before it.

A man in a tunic with a belt, or in body armour, has folds from the belt down (`girt` in `engine/seat.js`), and under armour the tunic ends behind the edge of the plates.

A long sleeve comes out of a short sleeve of mail: where the sleeve is made anew on a bent arm it is laid inside the mail as far as that goes (`inside` in `wear-held-sleeves.js`).

What he holds can take the picture further down than his clothes go: a tall shield, a staff, a hand on a hilt. Then they go on to the edge in their own cloth (`pose.js`, last lines), in every way of drawing that works from the sitter. Stone, mosaic and pots end as they please.

## Workshops that never build a sitter

A codex or a court miniature draws people by pattern. The same makers give them the outline of every form, with its colour:

```js
for (const t of SI.heldPage.of(spec) || [])       // {id, side: 'r'|'l'|'both', shield, way, up, down, shapes}
  SI.heldPage.draw(S, t, {x, y, k: 6, a: 0, flip: 1})      // with the pen of an atelier sheet
SI.heldPage.at({spec, place: (x, y, t) => [X, Y]})          // or as bare outlines in the maker's own frame
```

| workshop | how it knows |
|---|---|
| oil, tempera, drawing, prints, slip painted pots of the Americas | they work from the sitter in the studio and see the thing itself |
| codex, the page of small figures (`media-codex-who.js`) | outlines of club, spear, staff, flower, shield; a club with edges of obsidian is drawn flat, its blades black squares |
| court miniature, whole figures of the pattern books (`media-court-persian-*.js`, `media-courts-indian-*.js`) | flower, cup, fan, whisk, mirror, roll; sword under the fist, stone or flower in the lifted hand |
| silk (`media-atelier-silk.js`) | a tablet between the joined hands, before the near sleeve |
| codex on a leaf of his own, hide and ledger (`media-codex-sitter.js`, `media-ledger.js`) | they work from the sitter in the studio |
| painted pots (`media-vase.js`) | `SI.vase.arms(spec)` for the men in arms of Greece and Italy, `SI.vase.regalia(spec)` for the Americas: his own weapon, staff or shield in the hand of the painter's figure, in the slips of that town. Only in the pattern book (`SI.vase.alone`); who sits for his pot is painted with what he holds in the studio |
| stone, plaster, wood, clay (`media-stone.js`) | whoever holds something is never a bust on a foot: he is carved as he sits, on a slab that goes down to his hands (`plan` in `media-stone-sitter.js`) |
| tomb walls of Egypt, illumination | they draw the crook, the staff and the orb by themselves |

**Men in arms on pots** (`engine/media-vase-worn.js`, `SI.vase.arms(spec)`): the painter's own hoplite in the armour the plan names: corselet of linen with its flaps, muscle or bell form; helmet (Attic, Corinthian pushed up, Illyrian, pilos, boar's tusk) with or without crest; sword on its strap; the shield before him where its device is to be seen, else with its inside towards us. A brimmed hat is a petasos. This too is the pattern book; the sitter on a pot (`SI.vase.life`) has his arms from the studio.

**Hands in stone** (`engine/media-stone-sitter.js`): the hands are the sitter's own, laid into the block finger by finger; however low the relief is, each layer (arm, hand, body) keeps nearly all of its fine height, so that the fingers stay apart.

**Lines on walls and panels** (`engine/media-held-lines.js`, `SI.antique.edges`): a flat way has no gloss to tell plates apart, so every edge of a plate gets a dark line under it and a light one along it; folds of cloth and the grooves between fingers are drawn with the pen. One call each in the fresco and in the panel.

**Steel in oil** (`media-oil.js`): the side turned from the lamp gives back the light of the room, a broad one and a streak.

`engine/media-held.js` has `SI.heldWays`. Palmyra keeps the gesture of its own workshop, a hand at the edge of the veil.

## Armour

A bust ends at the ribs, so armour used to end there too. `wear-held-armour.js` and `-armour2.js` give it a lower edge that goes round the body and what hangs from it: strips (pteruges), a skirt of lames (fauld, tassets, kusazuri), an apron of studded straps, mail to the hip, the thigh or the knee with mittens and hood. In a bust nothing changes.

| ask for | settings |
|---|---|
| Greek or Roman officer | `outer_cuirass` `make: muscle`, `pteruges: long`, `ornament: griffins` or `gorgon`, `straps: metal` |
| knight about 1250 | `outer_mail` `make: coif`, `length: knee`, `mittens: hanging`, `hood: back` or `up`; over it `outer_quilted` `make: coat_of_plates` |
| winged hussar | `outer_cuirass` `make: hussar`, `gorget: pointed`; `extra_shoulder_guards` with `lames` (plates that do not bend: `mesh.rigid`); `extra_arm_guards` `make: karwasz`; `extra_back_device` `make: wings` |
| samurai about 1600 | `outer_japanese_armour` `plate: smooth`, `lacing: sparse`, `sleeves: mail`, `throat: laced`; `extra_half_mask`; `extra_side_arm` `kind: katana`, `pair: true` |
| knight about 1250, in mail alone | `outer_mail` `make: coif`, `belt: false`; `extra_side_arm` `kind: arming`, `belt: slung`; `held_shield` `kind: heater`, 80 to 90 x 50 to 58, `strap: worn` |
| legionary | `outer_segmented` with `apron: true`; `extra_side_arm` `kind: gladius`, `side: right`, `belt: baldric`, `place: ribs`; `held_shield` `kind: scutum` |
| Persian, Mughal, Turkish | `outer_mail` with `outer_cuirass` `make: disc`; `extra_arm_guards` `make: karwasz` |

## What may be on them

- Staffs of office are drawn as they were: a cross stands on the orb of a king and a crozier ends in a serpent, a leaf or a flower. No holy figure is on any of them, nothing can be read, and no staff of a closed religion is made.
- Designs on shields are made up from plain forms. No arms of a house that existed, no sign of a regiment or society.
- A belt of wampum has squares, bars or lozenges made up here. No belt that exists is copied.
- A sign of rank is never given by chance: it stands only in dress of honour (`earned`) or in an outfit whose sources show it.

## Where the measures come from

Seen unless it says "text". Lengths in cm.

| thing | record |
|---|---|
| Aztec shields 50 to 55 wide, designs, clubs held up | Codex Mendoza, Bodleian Library MS. Arch. Selden. A. 1, f. 20r, 64r, 67r: <https://digital.bodleian.ox.ac.uk/objects/2fea788e-2aa2-4f08-b6d9-648c00486220/> |
| Zulu war shield | G. F. Angas, The Kafirs Illustrated, 1849: <https://archive.org/details/kafirsillustrat00anga/page/n63> |
| Ethiopian shield and side arm | A. B. Wylde, Modern Abyssinia, 1901, text: <https://archive.org/details/modernabyssinia00wyld/page/n315> |
| Maasai spear and shield | Joy Adamson, National Museums of Kenya: <https://artsandculture.google.com/asset/maasai-weaponry-joy-adamson/nQEDT9ljU66jUw> |
| Mangbetu sickle sword 44 x 21, held out before him | Ethnologisches Museum Berlin III A 762: <https://id.smb.museum/object/1377597>, and III C 5786, of copper: <https://id.smb.museum/object/1377615>; King Munza in full dress, G. Schweinfurth, The Heart of Africa, 1874, frontispiece of volume II |
| white and dark hide shields of regiments | the same book of Angas; Swazi warriors, 2013: <https://commons.wikimedia.org/wiki/File:Swazi_Warriors.jpg> |
| short sceptre of Aksum | gold coin, Ashmolean HCR54313: <https://hcr.ashmus.ox.ac.uk/coin/hcr54313> |
| commander's cuirass, two rows of fringed straps | bronze torso, The Met 2003.407.7: <https://www.metmuseum.org/art/collection/search/257639>. The griffin on ours is made up after such chased beasts |
| eagle with lifted wings | tombstone of Cn. Musius, below |
| back banner of the Shorn One: bars, balls of down, holder, plumes | Codex Mendoza, f. 64r, above |
| Asante captain's spears | T. E. Bowdich, Mission to Ashantee, 1819, plate at p. 32 |
| crook and flail held crossed | tomb of Huy, facsimile, The Met 30.4.21: <https://www.metmuseum.org/art/collection/search/548571> |
| long staff and lotus of the Persian king | Persepolis, Apadana relief: <https://www.livius.org/pictures/iran/persepolis/persepolis-apadana/> |
| standards of Rome | Trajan's Column: <https://arts.st-andrews.ac.uk/trajans-column/the-project/the-human-figure-types/>; tombstone of Cn. Musius, Mainz: <https://www.livius.org/pictures/germany/mainz-mogontiacum/mainz-museum-pieces/mainz-tombstone-of-gn-musius-standard-bearer-of-xiiii-gemina/> |
| crozier with serpent and flower, 23.1 x 12.8 | The Met 17.190.833: <https://www.metmuseum.org/art/collection/search/464683> |
| crozier 48 high with its socket: serpent, net of ridges, pearls, pierced knop | The Met 17.190.836: <https://www.metmuseum.org/art/collection/search/464686> |
| crozier with leaves all along its back | The Met 17.190.590, of 1457: <https://www.metmuseum.org/art/collection/search/464501> |
| knitted gloves with badge, bands and tassels | V&A 876&A-1897, 16th century: <https://collections.vam.ac.uk/item/O129530>. Its badge has letters; ours is a disc with eight leaves |
| a pair of gloves in the hand (`hands: 'gloves'`): empty and limp, the fingers fall to one side of the fist, the cuffs flop over the other | Titian, Man with a Glove, Louvre INV 757: <https://commons.wikimedia.org/wiki/File:Titian_-_Man_with_a_Glove_-_WGA22939.jpg>; Frans Hals, Portrait of a Man holding Gloves, about 1645, National Gallery, London NG2528: <https://www.nationalgallery.org.uk/paintings/frans-hals-portrait-of-a-man-holding-gloves> |
| rod with the hand | P. Texier, Le sceptre a la main des rois de France, 2012, text: <https://hal-unilim.archives-ouvertes.fr/hal-01236178> |
| sceptre 70.5, orb 42.4 high | Moscow Kremlin Museums: <https://collectiononline.kreml.ru/en/entity/OBJECT/36550>, <https://collectiononline.kreml.ru/en/entity/OBJECT/36543> |
| hussar armour and wings | Wawel Castle: <https://commons.wikimedia.org/wiki/File:Hussar_armour_Wawel_Museum_2.jpg>; measures, text: <https://myarmoury.com/feature_hussars.php> |
| knight's mail, hood back, mittens hanging | tomb figure of the d'Aluye family, 1248-67, The Met 25.120.201: <https://www.metmuseum.org/art/collection/search/470599>; V&A cast: <https://collections.vam.ac.uk/item/O41317> |
| samurai armour, throat guard, mail sleeves, mask | The Met 2019.271a-o: <https://www.metmuseum.org/art/collection/search/656116>; 2018.833.2a-p: <https://www.metmuseum.org/art/collection/search/27583> |
| court tablet of a Chinese official (`hu`) | portrait of Fan Zhongyan with one, and the Old Book of Tang, vol. 99, both in <https://en.wikipedia.org/wiki/Hu_(ritual_baton)> |
| court tablet of Japan | Taira no Kanemori, Cleveland 1951.397: <https://clevelandart.org/art/1951.397> |
| jade tablet of a queen of Joseon | Korea Heritage Service, National Folklore Heritage 265, 1922 |
| a clay pipe held by the bowl, its stem to the lips | Gerrit Dou, Man Smoking a Pipe, about 1650-55, Rijksmuseum SK-A-86: <https://www.rijksmuseum.nl/en/collection/SK-A-86> |
| pipe, fan of an eagle's wing | Boston Public Library, 1898: <https://ark.digitalcommonwealth.org/ark:/50959/70796k895> |
| feathered lance | Catlin's Four Bears, 1832, Smithsonian American Art Museum: <https://americanart.si.edu/collections/search/artwork/?id=4064> |
| belts of wampum over both hands | six chiefs reading the belts, 1871: <https://archive.org/details/indianssixnatio00donagoog/page/n67> |
| Deccan sword, stone shown between the fingers | Shah Jahan, about 1650, Cleveland 2013.328: <https://clevelandart.org/art/2013.328> |
| breastplate of Tahiti, `neck_taumi`: 60 x 45, neck cut 15 x 20 | taumi, Museum of Archaeology and Anthropology, Cambridge, D 1914.10: <https://collections.maa.cam.ac.uk/objects/?query=taumi> |
| wahaika | Tawhiao by G. Lindauer, 1882: <https://commons.wikimedia.org/wiki/File:Tawhiao_Matutaera_Potatau_Te_Wherowhero%2C_by_Gottfried_Landauer.jpg> |
| gladius high at the right ribs, sheath 6 to 7 wide, narrow strap, belt with plates and straps, folds from the belt | legionaries of Trajan's Column, as above |
| man in arms on a pot: corselet, pleats, greaves, shield aslant | Attic oil jar, warrior in a corselet, 480-470 BC, Cleveland 1928.660: <https://clevelandart.org/art/1928.660> |
| orb and sceptre of an emperor about 1615 | Matthias, Rijksmuseum SK-A-1412: <https://id.rijksmuseum.nl/20026467> |

Viking, Greek and Celtic shields and most swords follow what is generally known of the finds, not one piece that was measured.
