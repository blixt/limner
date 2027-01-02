# On the body: paint and marks, things through the skin, dress round the loins

One page for all that people wore on themselves without clothes to speak of:

| | what | where it is written | what a person gets |
|---|---|---|---|
| **designs** | body and face paint, stains, clay, tattoos, scars, raised scars, make-up | `world/body/<region>.json` | `spec.body_art` |
| **things** | discs, plates, plugs, bones and rings through lip, nose, ear and cheek; what was done to teeth | `world/body/things/<region>.json` | pieces in `spec.wear`, `spec.teeth` |
| **waist** | belts, loin cloths, aprons, wraps, skirts of fibre, shorts, leggings | `waist` of a culture in `world/cultures/<region>.json` | `waist_` pieces in `spec.wear` |

The regions of the first two are `africa`, `asia`, `north-america`, `old-world` (Europe, the Middle East and North Africa), `pacific`, `south-america`. Beads, feathers and all other ornaments belong to the outfits (`docs/WORLD.md`).

All of it meets on one person by itself. A design is written once, on the skin of the standard body, and is then right on every face, in every pose and in every technique; the flesh gives way to a thing, and the design goes along with the flesh, over a stretched lip too; a cloth covers what it covers. Nobody has to know of the others.

What may be drawn, and what not, is at the end of this page. **Read that first when you fill in a people.**

## In short

1. Look at the records and measure: where a line begins and ends on the features, how broad it is, how many there are; how wide a disc is beside the eyes (the pupils are 57 mm apart here), how it tilts from the side; how far down a cloth hangs.
2. Write the entry, one line for each.
3. Look at it with the one tool, `tools/body-look.cjs`:

```
node tools/body-look.cjs kayapo_men OUT.png --flat --on head,trunk            as written, on its sheets, with every named place and a line for every 10 mm
node tools/body-look.cjs kayapo_lip_disc OUT.png --form --at mouth            the shape from in front, half and side: no browser, a second a sitter
node tools/body-look.cjs Zulu OUT.png --form --at body --year 1850            the same of everything such a man wore, to the knees: waist dress is judged here
node tools/body-look.cjs kayapo_men,kayapo_lip_disc OUT.png --media studio,oil,pencil,gouache       designs and things together, painted, whole and near
node tools/body-look.cjs world/body/things/asia.json OUT.png --form --at head           every entry of a region (--only 0,3: some of them)
```

   Its head says the rest (`--people --year --sex --age --seed --skin --turn --chest --cut --hands ...`). `studio` is the sitter before any painting. Hold the picture beside the record, at full size and at 200 px. Try designs in oil or gouache, in a drawing and in one flat school (`codex`, `vase`, `ukiyoe`), a thing first from the side: that is where a wrong tilt shows. Pictures that need a browser wait for their turn; at most eight a sheet.
4. `node tools/check-world.cjs` says what is wrong in any of the three. `node tools/body-data.cjs` writes the designs into the engine (`engine/designs-<region>.js`; body-look does it too): commit both files.
5. Tests: `body-art`, `piercings`, `waist`, `on-one-body`.

## Who wears it

The same words, with the same meaning, for a design and for a thing (`lib/body-who.cjs`):

| word | what it says |
|---|---|
| `id` | small letters, digits, `_`. Unique among designs and things |
| `name` | a few words, for the menu |
| `people` | ids of cultures in `world/cultures` |
| `groups` | the peoples among them who wear it, spelled as in `peoples` of the culture. Who asks for "Nuer" gets it; for somebody of whom only the culture is known it comes as often as those peoples are a part of the culture. A name that the culture does not have is only used when it is asked for. `others` beside it: how often everybody else there wore it (0.05), left out: never |
| `not` | peoples who live there, or are only dressed after them, and did not wear it: `["Apatani","Adi"]` for the red parting of Hindu wives |
| `share_in` | `{"hindustan": 0.3}`: there only so many of the usual `p` |
| `from`, `to` | years of the picture. `born: [a, b]` as well where a custom was given in childhood and died with those who had it; `born: [[1890, 1], [1900, 0.6], [1910, 0]]` where it faded: the share of those born in that year, times `p` |
| `sex`, `age` | `F`, `M`, `any`; `[from, to]`. What stays in the skin and what goes through it begins at 18 |
| `p` | how many of them wore it, 0 to 1, or `[[1880, 0.9], [1940, 0.2]]` |
| `rank`, `work`, `faith`, `married` | the words of the library: `common`, `middling`, `elite`; `soldier`, `sea`, `clergy`, `herder` ... A lord, a sailor, a warrior is said with these. Left out: everybody. `faith_open` beside `faith`: how many of those whose dress does not say their faith belong to it (0.8 on the Ganges); without it only who is known to be of that faith wears it |
| `occasion` | left out or `everyday`: always. `feast`, `office`: with dress of a feast or an office. `court`: with an outfit that says `"court":true`, the dress of a court. Any other word (`wedding`, `war`): only when a request says so |
| `one_of` | a word shared by entries of which a person has at most one (the chin of one valley or of the next). Their `p` are then shares of the whole. What belongs to the very occasion (`feast`) goes before what is said to be `daily` alone |
| `brows` | `"none"`: who wears it has shaved her own brows (`spec.brows.shaved`); the design paints others in their place, or none |
| `hairline` | `"own"`: the hair of the brow was neither shaved nor drawn back for this mark (Inuit women); keep the drawing below y -44 there. Without it the hairline moves up as far as the mark goes |
| `beard` | `"none"`: his beard is plucked or shaved out for the design, so that it can be read (`lib/world.cjs`) |
| `clear_brow` | `true`: a turban or cloth over the brow is set so high that the mark is seen (what is tattooed there does that by itself) |
| `with` | designs: pieces that go with the mark whatever the dress, as in `things`: `[{"id": "neck_bead_collar", "kind": "strings", "bead_cm": [0.5, 0.7], "p": 0.8}]`. What the dress has of the kind already stays, unless `instead: true`; `bare: true` only on who wears no coat or cloth over it (the thread of a Brahmin); `set` as in the parts. Dress that is attested piece by piece (a bare chest of a woman) gets nothing added |
| `composed` | `true` where a real one belongs to one person and says who that is (moko, crests, honours). It is then put together anew by chance, and the note says that it is made up. A sentence instead of `true` is said in place of the usual one: `"composed":"The figures are put together anew after the printed blocks in the book of Hose and McDougall; none is a copy."` |
| `town` | `true`: also with plain town dress (stretched lobes, filed teeth, paint worn in towns). Left out, paint and things stay with the dress of the place; what is in the skin, and make-up, go along anyway |
| `about`, `sure`, `sources` | one or two plain sentences for beside the picture; `good`, `fair`, `thin`; each source with `title`, `holder`, `date`, `url` |
| `says` | a sentence for one of the `sets` of a design: `{"rows": "Rows of dots cross her cheeks."}`. It follows `about` when that pattern is the one drawn, so that the words fit the picture |

Waist dress goes with outfits instead: a rule names them, and their years, sexes and ranks are its own (below).

### Asking for it

`limner.plan({people, year, sex, age, ...})` gives everybody what such people wore, as often as they did. The words to ask with:

| | |
|---|---|
| `marks` | designs, things and teeth in one word: `false` none, `true` surely if there were any, an id, a name or a list. Who asks for one by its name and says nothing else gets somebody of the people, sex, age and years that had it |
| `art` | designs alone: `false` none, `true` surely if there were any, an id, a name or a list. An outfit may say so too: `"art": ["kayapo_men"]`, or `"art": []` for none, or with a share, a number or by year: `"art": [{"id": "irezumi_suit", "p": 0.4}]` |
| `pierced` | things and teeth alone: the same words |
| `chest` | `'bare'` looks for a dress that was worn so, `'covered'` keeps everybody covered; left out, as often as the evidence says. Only men from 18 and women from 21, only in dress that is known to have been worn so |
| `cut`, `hands` | who has a bare chest is shown `half`, `thigh` (standing, to above the knees) or `lap`; hands `hang`, `staff`, `folded`, `clasped`, `across`, `hip`; who has marks on one hand or arm only has that one on top (`near` in `lib/body-art.cjs`) |

`about.skin` and `about.through` say of each what it is and who says so. The notes beside the picture say it in sentences: what is worn, whether it is put together anew, how good the evidence is, whose it is when somebody of another people asked for it, and why one that was asked for is not there.

`limner marks [words]` prints all there are, `limner.marks({people})` gives them to a program (`lib/body-ask.cjs`).

### In the editor

Dress, the place for body art (the drop): its colours stand beside its name, and the sign with the two sliders opens every colour, how worn or old it is and how strong. The page itself shows in pictures what the sitter's own people had at that age and in that year, paint, make-up, tattoos and scars, and under "Of other peoples" the rest. What goes through the skin is under Ears and face (lips, nose, ears, cheeks), and then is a piece like any other; black, filed and inlaid teeth are under Mouth. Nothing has to be done for a new entry but its picture, `node tools/thumbs.cjs --only art,through` draws what is missing (look at it), and a few words for under it in `editor/app/short-marks.js` when its name is longer than 22 letters.

## 1. Designs on the skin

```json
{"id": "kayapo_men", "people": ["kayapo"], "groups": ["Kayapó", "Xikrin"], "name": "Fine lines on the cheeks, red across the eyes", "make": "stain",
 "from": 1950, "to": 2100, "sex": "M", "age": [18, 95], "p": 0.85,
 "colours": {"black": {"col": "#12171f", "what": "juice of the genipap fruit with charcoal: blue-black, stays eight to ten days", "wear": 0.25},
             "red":   {"col": "#b23a1c", "what": "urucu (annatto) in oil: shines", "wear": 0.35, "on": "paint"}},
 "parts": [{"on": "head", "mirror": true, "make": "paint", "col": "red", "d": "M0 -14C20 -20 52 -20 70 -14L70 8C52 10 20 10 0 6Z"}],
 "about": "The women of his house have painted him ...", "sure": "good",
 "sources": [{"title": "The Social Skin", "holder": "Terence Turner", "date": "1980", "url": "https://..."}]}
```

### What it is made of

| `make` | how it lies |
|---|---|
| `tattoo` | in the skin: takes light away, never adds any. New it is blue-black, with the years greener, paler, softer; on dark skin dark on dark. No gloss of its own |
| `scar` | flat or sunk (`raise_mm` below 0): paler on light skin, darker or lighter on dark. No colour is needed: it comes from the skin |
| `raised_scar` | beads and welts with a height (`raise_mm`, usually 2.2): lit side, shaded side, shadow, a shine on top |
| `stain` | genipap, henna: in the uppermost skin, no gloss, wears off in patches, the skin goes through it |
| `cosmetic` | kohl, lip colour, lead white: a thin film. Dark ones take light, light ones cover |
| `paint` | colour in fat: covers, shines, lies in the pores, rubs off where it is touched |
| `clay` | covers and is dull, stands up a little, cracks where a face moves; put on with the hand: the way of the fingers is seen in it, the more the higher `wear` |

A part may have a `make` of its own. `wear` (0 fresh, 1 nearly gone) stands at the colour. With `clay` a colour may also have `cracks` (0..1: a fine net of cracks and small flakes gone, as a paste that has dried) and `streaks` (0..1: it was drawn over the face with fingers or a stone, and the skin shows between). A new colour of the same design is a new slot: each slot is a square with a colour in the editor. `spec.body_art = [{"id": "...", "colours": {"black": "#22384a"}, "wear": 0.6, "amount": 0.8}]` is what a sitter carries.

### Parts

Every part lies on one sheet (`on`) and has an outline or a line:

| word | what it does |
|---|---|
| `d` | an SVG path, any command, in millimetres of the sheet |
| `form` | instead of `d` an outline that belongs to the features: `lips`, `upper lip`, `lower lip`, `upper lid`, `lower lid`, `lids` (one side, use `mirror`), `brow`, `face` |
| `dots` | instead of `d` points: `[[x, y, radius], ...]` |
| `at`, `turn`, `scale` | the path begins at a named place, turned (degrees), enlarged |
| `mirror` | the same on the other side of head, neck, trunk and back. Arms, legs and hands: both get it, unless `side: "l"` or `"r"` (the sitter's own) |
| `line_mm` | drawn as a line so broad, true on the skin wherever it is. Without it, or with `fill: true`, the outline is filled |
| `ends` | how a line ends: `round`, `blunt`, `taper` (thin at both ends, like a cut), `fade` (runs out) |
| `beads` | a row of points along the path: `{"pitch_mm": 3.7, "size_mm": 3.9}` |
| `trail` | a band of small signs along the path: `{"kind": "scales", "pitch_mm": 7, "size_mm": 12, "line_mm": 1.6, "rails_mm": 8}`. `size_mm` across, `pitch_mm` from one to the next, `rails_mm` a line on each side so far from the middle. `scales` half-moons (`high_mm`), `fern` strokes to both sides and `barbs` to the right of who goes along it (`lean_mm`), `rungs` of a ladder (`lean_mm`), `crosses`, `zigzag`, `lozenges` a chain of them, `rings`, and filled: `teeth` on the right, `diamonds`. With `line_mm` beside it the path itself is drawn as well |
| `pattern` | what fills the outline, below. With `line_mm` the outline is drawn as well |
| `but` | a path or a form that stays free inside the outline (the lips in a black jaw) |
| `raise_mm`, `soft_mm`, `amount` | height; a soft edge (rouge breathed on: 6 to 12; a flat painter lays it in thin washes); how strong, 0 to 1 (light goes through: at .8 a dark blue is still a grey-brown on pale skin, a deep ground wants .93). Every other colour, make, height, softness or strength is a layer of its own, and only the first nine layers of a person are painted; what a design adds beyond them is missing without a word |
| `repeat` | `{"nx": 4, "ny": 5, "dx_mm": 108, "dy_mm": 116}`: the drawing of `d` (and `but`) is a tile, laid so many times to the right and down |
| `parting` | `{"long_mm": 85, "wide_mm": 5}`: the same powder also strewn into the parting of the hair, from the hairline back (vermilion of a married woman). A cloth over the head hides it |
| `shake_mm`, `uneven` | how unsteady the hand was, and how uneven the breadth; each make has its usual ones (tattoo 0.35, stain 0.6, paint 0.8, clay 1.1). Also for the whole design |
| `set` | this part belongs to one of the `sets` of the design: `"sets": {"lines": 4, "broad": 2}` at the design says how often each comes. One person has one of them, always the same. A list of such sets, one for the face, one for the body: one of each |
| `p` | this part is there for so many of them, each part by a chance of its own. Parts that go together (the bands on arm, hand and fingers) are a `set` instead |

Patterns (`pitch_mm`, `line_mm`, `angle` in degrees, all true on the skin):

| `kind` | |
|---|---|
| `lines` | parallel lines, `shift` moves them |
| `combed` | pulls of a comb: `teeth` lines tremble together, then a gap (`gap_mm`), `bow_mm` bends them. A slip of palm rib: pitch 2.5 to 3, line 1.2 |
| `net` | two sets of lines, `cross` degrees between them |
| `zigzag` | rows of teeth, `wave_mm` long and `amp_mm` high |
| `dots` | rows of points `size_mm` across, every second row shifted unless `even` |
| `checker` | squares of `pitch_mm` |
| `scales` | half-moons in shifted rows, `size_mm` wide: the skin of a python |

A small or coarse picture (a codex, a vase) draws fewer and broader lines by itself.

### The sheets

Millimetres on the skin of the standard body, seen as you stand before it: **x to your right, y down**. The sitter's left is on your right. With `mirror` write only the right half (x above 0).

#### head

x is measured round the head: 157 is straight sideways, 314 the back. y 0 is the height of the pupils. The hair hides what lies above -72; who has a mark on brow or temple that stays (tattoo, scar) wears the hair clear of it by itself (`bared` in `lib/body-art.cjs`), and paint stops before the hair.

```
          -100       -50         0         50        100   |  round the side
  -72  .  .  .  .  .  .  .  hair line 0 -72  .  .  .  .  .
  -46                       forehead 0 -46
  -20                       brow middle 0 -17     brow 27 -21    brow end 55 -17    temple 72 -20
    0                       nose root 0 -6        inner corner 16.5 2   eye 28.5 0   outer corner 42 -1
   15                       nose bridge 0 12                       cheek bone 54 22    ear front 124 15   ear 136 15   behind the ear 166 20
   35                       nose tip 0 35   nose wing 13.5 38      cheek 42 35         ear lobe 131 41
   48                       under the nose 0 48
   59                       lip top 0 59
   67                       mouth 0 67      lip corner 24 67.3                         jaw corner 98 72
   78                       lip bottom 0 78                        jaw 72 88
   97                       chin 0 97
  113                       chin edge 0 113, then under the chin to about 150
```

The eye itself reaches from x 16.5 to 41.8 and y -5 to 4; the face within the hair from -102 to 102. What you draw across an eye lies on the lids, never on the eyeball. What you draw across the brows goes under the hairs.

#### neck

x is measured round the neck (82 is the side, 163 the nape), y 0 is the height just under the chin.
`under the chin` 0 -6, `throat` 0 22, `collar pit` 0 73, `neck side` 82 20, `nape` 163 0.

#### trunk and back

Flat, as you see it. y 0 is the pit between the collar bones. On `back` x is again to your right, that is to the sitter's right.

```
  shoulder point -158 -4     collar bone 55 -12     collar pit 0 0           shoulder point 158 -4
                                                    breast bone 0 95         armpit fold 148 90
                             nipple 100 147
                             under the chest 82 190
                             ribs 103 240
                             waist 135 300          navel 0 334             the sheet ends at y 457
                             hip bone 120 380
                             groin 62 505           crotch 0 577
  back:  nape 0 -50     spine 0 120     shoulder blade 75 90     shoulder point 158 -4     waist 128 300     small of the back 0 330     buttock 85 480
```

The arm takes over at the round of the shoulder (about x 195) and in the armpit. What covers chest and arms alike runs on to x 196 here and begins at y -70 on the arm: then nothing is left bare between them.

The trunk goes on under the belt, to y 577 where the legs part: write a design to its end, the dress round the loins covers what it covers. Front and back meet at the flank by themselves, at x 175 to 196 above and where the side really is below.

A chest is only ever seen where the dress is known to have been worn so (the rules for that do not change here). A design that lies only on the trunk is not given to somebody who is covered.

#### arm

x is measured round the arm: 0 outside, 71 the front, 141 inside, -71 the back. y runs down from the shoulder.
`shoulder point` 0 0, `outer middle` 0 115, `front` 71 115, `back` -71 115, `inner` 141 115, `elbow` -60 228, `crook` 71 228, `forearm` 0 320, `wrist` 0 436. A band round the arm is a line from x -141 to 141 at one y.

#### leg

x is measured round the thigh: 0 the front, plus the outside, minus the inside, 220 or -220 the back. y 0 is the height where the legs part (577 of the trunk), the knee is at 320, a picture shows him to about 590 at most.
`groin` -40 -60, `hip` 110 -90, `front` 0 120, `outer middle` 110 120, `inner` -110 120, `back` 220 120, `knee` 0 320, `shin` 0 450, `calf` 180 430. A band round the leg is a line from x -220 to 220 at one y. Outside, the leg takes over from the trunk at about y -140: what covers hip and thigh alike begins there. Both legs get it, unless `side`.
Legs are seen on who stands with a bare chest and short dress round his loins (`cut: "thigh"`), or sits so (`lap`). A design that lies on nothing but legs or trunk is not given to anybody else.

#### hand and palm

The sitter's right hand seen on its back, fingers down, the thumb on your right; the left hand is its mirror. The palm the other way round, the thumb on your left. y 0 is the wrist.
`wrist` 0 2, `middle` 0 45, `thumb root` 38 25, `knuckle 2` 27 90, `knuckle 3` 5 93, `knuckle 4` -16 89, `knuckle 5` -36 80, `tip 1` 72 96, `tip 2` 40 164, `tip 3` 0 177, `tip 4` -36 164, `tip 5` -72 135. The palm: `wrist` 0 2, `middle` 0 55, `thumb root` -40 25.

#### Writing a path

- Start from the features: "from the lower lid to the corner of the mouth" is `M28 6L24 67`.
- An eye is 25 mm wide here, the pupils are 57 mm apart. In a photograph measure the pupils first, then everything beside them. Real heads differ a little; the path goes along with every face.
- Write the line, not both its edges: `line_mm` does the breadth, and the hand that shakes does the rest. Do not write shaking into a path.
- One path may hold many lines (`M..L..M..L..`); lines of one `line_mm`, colour and make belong into one part.
- True breadths: a tattoo needle 1 to 1.5, a tattoo comb 1 to 3, a slip of palm rib 1 to 1.5, a stick 2 to 4, a finger 12 to 15, a razor cut 1.5 to 3, raised beads 3 to 6 across.
- What runs over the edge of the jaw goes on on the neck: give the neck a part too.

## 2. Things through the skin

The flesh gives way to the thing: a lip is a band round its disc and carries it, a lobe is a loop of skin, the wing of a nose swells round its plug. All of it is for grown people, from eighteen; the engine leaves it out for anybody younger.

```json
{"id":"mursi_lip_plate","people":["mursi-suri"],"name":"Plate of clay in the lower lip","from":1890,"to":2100,"sex":"F","age":[18,95],"p":[[1890,0.8],[2026,0.35]],
 "things":[{"id":"extra_lip_ornament","kind":"plate","d_cm":[8,13],"thick_cm":[0.8,1.1],"tilt_deg":[-66,-44],"face":["dots","rings","plain"],"cloth":{"name":"clay","col":["#a5482a","#7d5038"]},"trim":{"col":"#e6dccb"}}],
 "about":"A plate of fired clay hangs in her lower lip.","sure":"good","sources":[{"title":"…","holder":"…","date":"…","url":"…"}]}
```

| word | |
|---|---|
| `things` | pieces with their measures. `[a, b]` of numbers is anywhere between, a list of words or colours is one of them, `p` the chance of this one piece. A piece takes the place of what the dress has there (ear, nose); `beside: true` keeps both |
| `teeth` | what was done to teeth, below |

Where a thing belonged to one dress alone it stands in the `wear` of that outfit instead, as any other piece.

### The pieces

The measures and their ranges are in `world/pieces.cjs`; the editor's sliders and menus come from there by themselves. The stuff is `cloth: {name, col}` (wood, clay, bone, ivory, horn, shell, nacre, limestone, obsidian, jade, turquoise, quartz, glass, cane, …) or `metal: {name}`; a second colour is `trim`.

| Piece | `kind` | Measures |
|---|---|---|
| `extra_lip_ornament` | `disc` a wheel of wood; `plate` thin and hanging; `loop` the stretched lip without its plate; `medial` the oval labret of the North Pacific | `lip` lower, upper, both; `d_cm` 2 to 14, `d2_cm` its depth (medial, or the second disc), `thick_cm`, `tilt_deg` (below 0 it hangs, a plate −45 to −65; above 0 it points up), `shape` round, square; `face` plain, rings, rays, centre, hole, spiral, notched, quarters, painted, dots, stamped (small prints in rings, light clay in them) |
| | `labret`, `pair`, `plug`, `pin`, `sticks`, `feathers`, `beaded` | `form` button, bead_disc, hat (a low crown on a brim, half a bead in it when `trim` is given; Yup'ik), cylinder, cone, tembeta, eagle, dome (Tairona, a half ball on a ringed neck, with plaited wires), bell (Tupi, a neck in the lip and a flat end), bow (one flat bow in a slit, its square ends turned down: `length_cm` from end to end), row (`beaded`: `n` holes side by side, one string of white tubes in each); `place` middle, left, right, both, beauty; `length_cm`, `n`, `tips` tapered, pointed, knob (a small ball at the end) |
| | `stud`, `ring` | today's |
| `extra_nose_ring` | `bone`, `tusks`, `plate`, `open_ring`, `feathers`, `bead_strings`, `horseshoe` through the wall | `length_cm`, `thick_cm`, `tips` tapered, plain, pointed, flared, `ends_cm` how far the ends of a bone turn up, `turn` down: it hangs aslant before the mouth; an open ring: `form` crescent is thick below and ends in two points; a plate: `form` half_moon, moon (nearly round, a small bite at the top), crescent, oval (before the mouth, with a bite above), disc, stepped, butterfly, spirals, with `d_cm` its breadth and, if need be, `length_cm` its height; tusks `turn` up, down |
| | `wing_plugs`, `wing_pins` in the wings; `ring`, `stud`, `nath`, … as before | `d_cm`, `n`, pins `turn` up: they rise toward the eye, fan: up to twelve spread like whiskers |
| `extra_ear_world` | `plug`, `cylinder`, `tunnel` in a loop of skin; `loop` the empty lobe; `strings` `n` strings of shell tubes or beads, each from its own hole along the lobe; `down` a ball of white down; `cut_rim` the rim of the ear cut free and drawn out, `lobe_cm` its length, `wound` 0 to 1 the share wound with silver wire, `n` rings in its bend | `d_cm`, `thick_cm`, `length_cm`, `lobe_cm`, `face`, `side`. Many rings along the rim: `extra_ear_rim` |
| `extra_face_stud` | `stud`, `plug`, `bar`, `ring` | `place` cheeks, brow, bridge, chin; `side`, `d_cm`, `n`, `up_cm`; a bar of `form` stick: a black stick of palm set in the cheek (Matis) |

`teeth` (in an entry, or `spec.teeth`): `black` 0 to 1 (stained brown at a third, lacquered from two thirds), `filed` points, notch, double, corner, flat, furrows (one to four level grooves, by how deep) with `filed_deep` 0 to 1 and `filed_teeth`, `inlay` jade, turquoise, pyrite, hematite, gold or a colour with `inlaid`, `gold`, `missing` (front teeth taken out as a custom). The last four name teeth as dentists count them (11 the upper front one on his right, 21 on his left). They are seen when the lips part: `body.shapes` `x-mouth-open`, or a disc that parts them.

Tilts from photographs: discs of the Mebengokre stand 5 to 27 degrees up, of the Borum they lie or hang to −35, a plate of the Mursi −45 to −65, a Makonde disc in the upper lip about −55, a labret of the North Pacific −15 to −35.

## 3. Dress round waist and loins

It is worn by who has a bare chest; nobody else is seen below the hips without his clothes. The rules stand in the culture, between `periods` and `outfits`, one a line, because one belt or loin cloth goes with many outfits:

```json
"waist":[
 {"for":["zu_m_hide","zu_h_*"],"wear":[{"id":"waist_apron","front":"tails","back":"hide","count":[14,22],"front_cm":[34,46],"back_cm":[44,56],"cloth":{"name":"fur-short","col":["#6b5238","#4a3a2a"]},"back_cloth":{"name":"hide","col":["#5a4430"]}}],"note":"Round the hips a man wears the isinene before, strips of skin twisted until they look like tails, and the ibheshu behind, a flap of soft hide.","sources":["key"]},
 {"for":["yo_oyo_m*"],"laid":0.3}]
```

| word | |
|---|---|
| `for` | ids of outfits, or their beginning with a star. Everybody who may have a bare chest and wears no `chest_` piece needs a rule: `test/waist.test.cjs` finds who has none (he gets a plain cloth) |
| `wear` | pieces from below, innermost first, with ranges and choices as everywhere (`world/pieces.cjs` has the measures) |
| `note`, `sources` | a sentence on what it is, said after the outfit's own note; keys of the `sources` of the file |
| `cover` | `true`: these people wore nothing there, or nothing that a picture shows. The drawing gives them a cloth of their own kind, and the planner says so |
| `laid` | 0 to 1: how many of the bare-chested have laid off cloak or shoulder cloth (every `outer_` piece), as at work and in the heat: only then are they seen to the thighs. A rule may hold `laid` alone. A piece may say its own share (`laid: 0` for the shawl by which a man is known). Painters at court and of robes (`ROBED` in `lib/world.cjs`) always leave the cloak on |
| `build` | `{"weight":[1,1.38],"muscle":[.5,.8]}`: the body that went with this dress (wrestlers, stout kings) |

| piece | what |
|---|---|
| `waist_belt` | above everything else there: leather, bark, sash, cords, strings of beads, shells on a band, metal, plaited cane |
| `waist_loincloth` | passed between the legs: breechclout with flaps, malo, bahag, langot, fundoshi, the belt of a sumo wrestler |
| `waist_apron` | one before and one behind on a cord, open at the sides: tails and hide, strings, beads, leather, leaves |
| `waist_wrap` | wound round the hips: kilt, shendyt, sarong, lungi, dhoti, tapa, a skin |
| `waist_skirt` | things that hang side by side: grass, raffia, leaves, strings, tails |
| `waist_shorts` | with a string or a belt; `leg_cm` 26 to above the knee, 45 to the knee, 80 to the ankle |
| `waist_leggings` | one to each leg, tied to the belt; with a loin cloth |

Whatever a rule says: there is no skin between the legs, a cloth closes the place, and who has no piece gets a plain wrapper.

## How they meet

- **Order**: skin with its designs, then what goes through it, then dress and ornaments. A cloth or a string of beads hides the paint under it.
- **Write a design to its true end**, also where dress will cover it: another year or another outfit covers something else. A chest painted to the belt ends at the groin on the sheet, not at the line of today's shorts.
- **What is not seen is not told**: a design under a sleeve or beyond the edge of the picture stays on him (`about.skin`, there with `hidden: true`), but its sentence does not stand beside the picture (`inSight` in `lib/body-art.cjs`).
- **Hands with marks are shown**: who has them there and nowhere on the face is always drawn with a hand; the dress gives way so that it comes out (`freed` in `lib/stand.cjs`: a tunic without woven bands becomes a shirt of the same cloth, a veil lies over the shoulders).
- **A cloth over the brow** ends above a sign that is pricked or cut between the brows (`clear`), as far as 4.6 cm.
- **What an ear, nose or lip already wears** is replaced by an entry of `things`; do not write it twice. A stud in the wing of the nose stays beside a bone through its wall.
- **The lip and the design**: a line written over the lips lies on the stretched lip, and the disc hides the chin where it hides it. Nothing of the design is on the disc: a painted disc has its own `face` and `trim`.
- **Schools that draw by rule** (vases, tomb walls, codices, hides, prints, scrolls) have a dress of their own page, and a court painter gives everybody a robe: face, hands and what goes through them are kept, the trunk is not seen.
- **Shroud and silhouette** show neither designs nor what is in the face.

## For a maker

### Designs

The engine draws the design in all measured techniques by itself: every maker who uses `SI.marks.lay`, `.tone` or `.strokes` (moles, freckles) has it from there. Whoever draws people by the rule of a school, without the measured sitter, asks for it in his own units:

```js
SI.skinArt.each({spec, skin: '#b98a68', least: .004, up: true,
  head: {view: 90, at: {eye: [.3, .5], mouth: [.42, .2], chin: [.35, .02], 'nose tip': [.5, .4], 'ear front': [.05, .45]}},
  arms: [{p: [shoulder, elbow, wrist], w: [.09, .07, .05], side: 'l', face: 0}]},
  {fill: (P, mark) => brush.fill(P, mark.ink), line: (P, w, mark) => brush.line(P, w, mark.ink)})
```

- `SI.skinArt.lines(B)` gives outlines and lines in the pixels of a measured picture, `SI.skinArt.lines({...})` in the maker's own frame. Each is `{make, col, ink, wear, amount, raise, id, slot, sheet}` with `area`, `line` and `w`, or `dot`. `ink` is the flat colour to use on that flesh. Paint put on lightly over a whole face (`amount` under .8) is a thin coat: whoever has only a flat ink for it mixes `ink` with the skin by the layer's `thin` (`SI.skinArt.shapes`), or a powdered woman is a white mask and a red wash a dark skin. Its stripes and dots stay as strong as they are. What lies in the skin comes first.
- `least` is the thinnest line that still reads: thinner ones are drawn so broad, and patterns get fewer lines.
- Three places of a head are enough, more are better. A place that begins with `-` is the one on your left, as on the sheet.
- `SI.skinArt.chisel(...)` and `.relief(M, H)` cut it into heights: points and welts stand up, all else is a groove.
- For the painters of `media-atelier-*.js`, `A.spots` and `A.hand` do it; a bare arm asks `SI.skinArt.pageArm`.

Who uses it today: vases, tomb walls, codices, the Delhi court, Edo prints, silk and hide paintings, cloth paintings, Kolkata scrolls, reliefs, bronzes, heads of clay and stone, mosaics (rows of small stones), painted rock, photographs, and the live view of the editor. A silhouette and a face in shadow show nothing, and should not.

The camera lays the design on the moving skin before lighting it. A stain or tattoo keeps the grain of the skin. Powder fills in the pores and clay has relief of its own. Film and plates record the light reflected from each material.

The head of `engine/skin-art-page.js` says all of this again, exactly.

### Things

A measured technique does nothing: the things are meshes, and `ctx.face.at` answers with the lips as they now lie. `ctx.pierced` says where everything sits. In the masks they are materials 58 and 59.

Who draws a face by pattern asks for outlines, in the same words as for designs on the skin (`SI.skinArt.lines`):

```js
SI.pierced.lines({spec, up, head: {view, at: {mouth: [x, y], chin: [x, y], 'nose tip', 'lip corner', '-lip corner', 'ear front', '-ear front'}}})
  // -> [{make: 'thing', ink: '#hex', edge: 0..1, area: [[x, y, x, y, …]] | line: [x, y, …], w: [breadth, …] | dot: [x, y, r]}]
```

In the maker's own units, back to front, to be laid over the finished head; `SI.pierced.each(o, {fill, line})` is the same for a brush of one's own. Jewels at neck, breast, ears and brow come the same way from `SI.jewelled.lines` and `.each` (`docs/jewels.md`), with the pit of the neck and the shoulders among the places where they are known; the ateliers draw both by themselves. `mouth` and `chin` are needed, the rest is better given; `view` 0 from the front, 90 looking to your right, −90 to your left; `edge` is how strong a line goes round the shape. The stretched lip is among the shapes, in the colour of the flesh. The atelier (`media-atelier-*.js`) needs nothing at all: its call of `A.spots` brings them. A painted pot, a carved head or a wall that is drawn without a sitter asks `SI.pierced.sitter(spec)`: for somebody with something through lips, nose or cheeks the measured way is taken instead (`compose.js`).

Who wraps a function of the atelier (`A.take`, `A.spots`) hands on all its arguments.

### Waist

`docs/ENGINE.md`, "Round waist and loins": how a piece is made and measured, how it lies on somebody who sits.

## Files

| | |
|---|---|
| `world/body/*.json`, `world/body/things/*.json`, `waist` in `world/cultures/*.json` | the data, one file for a region |
| `lib/body-who.cjs` | who wears it: the words that designs and things share; the sentences for the notes |
| `lib/body-ask.cjs` | asking for a mark by name, for all or for none; what follows for sex, age, years and people |
| `lib/body-art.cjs`, `lib/body-things.cjs`, `lib/world.cjs` | choosing designs, things, dress; the lists for the editor; what is wrong in the data |
| `lib/stand.cjs` | how much of him is seen and what his hands do |
| `engine/skin-art.js` | paths, patterns, hands: designs become shapes on the sheets |
| `engine/skin-art-lay.js` | how each material lies on skin, in the measured techniques, in the camera and in the live view |
| `engine/skin-art-page.js` | the same for whoever draws flat, or carves |
| `engine/designs-*.js` | written by `tools/body-data.cjs`: never by hand |
| `engine/wear-world-piercings.js`, `engine/media-atelier-things.js` | things and the flesh round them; the same as outlines |
| `engine/wear-waist.js` | belts, loin cloths, aprons ... |
| `editor/app/skinart.js`, `editor/app/pierced.js` | the editor: designs with their colours, how old or worn, how strong; what goes through the skin and what was done to teeth, ready to put on. Their pictures: `tools/thumbs.cjs`, `editor/thumbs/art`, `editor/thumbs/through` |
| `tools/body-look.cjs` | looking at any of it; `tools/body-form.cjs` is its view without a browser |
| `tools/check-world.cjs`, `tools/body-data.cjs` | what is wrong in the data; writes the designs into the engine |
| `test/body-art`, `piercings`, `waist`, `on-one-body` | the tests |

## What is drawn, what is not, and why

- Drawn, and by default where that person would have worn it: everything that a people showed or shows openly. As documented for that people, year, age, sex, rank and occasion.
- Marks that say who one person is (descent, name, deeds) are never copied. Write their structure in `sets` and parts with `p`, and set `composed`.
- Left out: what a people keeps secret or asks outsiders not to show (the table below).
- Under eighteen only colour on face and hands, only where the design's `age` says that children wore it. The engine sees to that too: tattoos and scars on a child are not drawn, whatever a spec says. Nothing goes through the skin of anybody younger either, no tooth is changed, and he is covered to the throat.
- Nobody is shown undressed. A trunk is bare only in dress that a source knows to have been worn so (`docs/WORLD.md`), upright and neutral, and there is always a cloth round the loins.
- No holy figures, no writing that can be read.
- Never copy a photograph into the library. Records are for looking and measuring.

No mark is left out because it is a mark. These are not drawn, each for a reason of its own:

| why | what |
|---|---|
| closed to outsiders, or the people ask that it is not shown | Dreaming, clan and ceremony designs of Aboriginal Australia; ceremony paint of the Pueblos and Hopi, the Diné and the Apache; False Face and medicine society things; Sun Dance and society paint; the spirits of the Hain; the white clay of Xhosa initiates and diviners; the men's house of the Sepik (only the healed scars are shown). Pictures of the Jarawa and their neighbours, which Indian law forbids to spread. The tattoo dots of Toda women, of which they said it was not a matter to be discussed in public |
| belongs to one family or one person | crests and clan faces of the Northwest Coast, the moko of any known person, Mató-Tópe's own paint. The kind is drawn, put together anew |
| tells of a deed or of an office | Plains hand prints and black faces, Wichita war crosses, killers' marks of the Koita, scars of the Yoruba royal house, tattoos of the Osage keepers |
| for one day of one person, or for grief | paint for a coming of age; mourning paint |
| under the clothes | the malu of Samoa, veiqia on the hips, tattoo and scars on belly, breast and thighs of women |
| done to people by force | camp numbers, slave marks, brands, the tattoos of Armenian captives |
| readable or holy | sak yant with its letters, holy figures of pilgrims (their crosses, stars and ships are drawn) |
| nobody knows how it looked | woad on Britons and Picts, paint on Minoan and Cycladic figurines, the lines on the heads of Ife, the patterns of the Taíno |
| no record measured yet | **a gap, not a rule**: Bororo, Xavante and the Upper Xingu, Emberá, Waiwai, Panare, Hiwi, Cofán, Suruí, Asurini and Araweté, Timbira, Charrúa, Wayuu, Tehuelche; Baka and Aka, Mbuti, Hamar, Dassanech, Nuba, Dagomba and their neighbours, Senufo, Luba, Chokwe, Sara; Dani, Asmat, Marind; Orang Asli, Aeta, Nias, Dai men, Palawa; body paint of Rapa Nui; henna of Yemen, indigo of the Tuareg. The text of such a people says "not drawn yet" |
| the technique cannot show it | the small figures on rock; silhouette and shroud show no face at all |

An entry for one of the gaps is welcome as soon as somebody has looked at dated records and measured them (section 1).
