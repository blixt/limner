# The full guide
The short version is in the [README](../README.md).
For making a particular person, see [a person from words](FROM-WORDS.md), [every setting](SETTINGS.md), [faces](FACES.md), [smiles](EXPRESSIONS.md), [skin](SKIN.md), [hair](HAIR.md) and [growth and age](GROWTH.md). The shortest way is `limner.words('woman, 34, Nairobi, broad nose', {seed: 7})`: it gives a spec to draw with `limner.draw({spec})`.

A limner was a painter of likenesses. This one has no likeness to go by: it draws **invented people of any time and place**, dressed as people there and then were dressed, in a kind of picture that could have been made of them. All of it is code: anatomy, cloth, hair, light, paint, paper, film and the wear of the years. There is no image model, no camera and no network. The same request always gives the same picture.

```js
const limner = require('limner')
const {image, about} = await limner.draw({place: 'Kyoto', year: 1780, sex: 'F', age: 24, light: 'shroud'})
```

```sh
node bin/limner.cjs draw --place Kyoto --year 1780 --sex f --age 24 --light shroud -o kyoto.png
```

It needs Node 20 and a local Chrome or Chromium (`LIMNER_CHROME` names another one). `npm install` brings the only dependency, `playwright-core`.

## The editor
```sh
node bin/limner.cjs edit          # opens it on this computer; nothing leaves it
node tools/bundle.cjs             # writes dist/limner-editor.html: the whole editor in one file, no server, no network
```
Somebody can make exactly the person they want: body, head, every feature with both sides apart, skin, hair, beard, clothes in layers, headwear, jewellery, paint, tattoos and scars, what goes through lips, noses and ears, light, background, technique and frame. Every colour that can be seen has its own control, and a cloth of five colours has five. A person travels as a file or a line of text; the picture leaves as PNG or WebP. One search box finds every control, garment and cloth. Dress has ten places (head, neck, body, over the shirt, coat, ears and face, jewellery, hand, waist, body art), always all of them: a place that holds something is dark, one that is covered is faint and says why, and "Bare" or "Nothing" is a picture to choose like any other. Nothing moves when something is chosen. In a light that hides the face the editor hides it too, also while it is painting. While a slider is held a model of the sitter follows the hand, and the painting comes when it rests. It works on a phone, in Chrome and in Safari's engine (WebKit), where a new person takes a few seconds the first time.

## What it is not
- **Not a likeness.** Nobody pictured here ever lived. Techniques of the camera (`docs/craft/photograph.md`, `docs/craft/camera.md`) come only when asked for by name, or from `limner.words` for 1990 and later, and the file they are saved in says for programs and for people that an algorithm drew it.
- **Not proof.** `about` says what the dress and the picture rest on, how sure that is (`good`, `fair`, `thin`), and what was borrowed from a neighbour or another date. Show it beside the picture.
- **Not a costume box.** Outfits come from dated evidence, everyday dress as well as the best. Crowns, war bonnets and other dress that was earned or went with an office comes only when asked for ("Dress of honour", below), and what a people does not want shown is left out on purpose; `docs/WORLD.md` has the rules.

## A request
Only the year is needed, and not even that for a people of the past (Vikings, Aztecs). What is not given is drawn by lot from what was usual there and then.

| | |
|---|---|
| `place` or `lat`, `lon`; `people` | a town (every one of 8,000 people or more; a country behind it tells namesakes apart: "Paris, United States"), region, country or old name; a people by any name people use for it: Vikings, Samurai, Hopi, "a Viking woman", "Moors, 1100"; or somebody from there: "a girl from Oslo" |
| `year` | a number, negative for BC |
| `sex`, `age`, `rank` | `F` or `M`; years; `common`, `middling`, `elite` |
| `work`, `faith`, `married`, `occasion` | as in `limner help` |
| `dress` | `local` keeps to the dress of the place, `plain` to the ordinary town dress of the European kind; left out, each gets its real share |
| `chest` | `covered` keeps everybody covered, `bare` asks for a man's dress that was worn with a bare chest; left out, it is as usual as the evidence says ("Bare chests", below) |
| `marks` | paint, tattoos, scars, make-up of a people, and what goes through lips, noses and ears or was done to teeth. Left out, a person has what such people wore, as often as they did; `false` leaves all of it away, `true` gives surely what there was, a name or a list gives just those: `'nuer_gaar'`, `['ainu_sinuye']`. With a name alone the people, sex and years follow from it ("Paint, tattoos and scars", below) |
| `honours` | `true` for the dress of honour there was, or whose: `'king'`, `'Jaguar warrior'`; `false` keeps it away from a name that means it ("Dress of honour", below) |
| `light` | an id, or `{id, side: -1 or 1, deep, warm, soft}` |
| `background` | an id, a colour `'#6b2f2a'`, or `{id, ...}` |
| `cut` | how much is seen: `head`, `bust`, `half`, `lap` (sitting, to the knees) or `thigh` (standing, to above the knees: only who has a bare chest and no long cloak, others are seen to the waist); left out, each technique has shares of its own, on purpose nearer to head and shoulders than real portraits are (`docs/compared/stand.md`). To the knees only with hands in the picture and in clothes somebody can be shown sitting in: in robes and wraps the sitter stands and is seen to the waist. Techniques that place their people themselves (walls, mosaic, icons, pots, the workshops of Asia) do not follow it, the silk portrait only `head` and `bust`. The notes say so |
| `stance` | whole, from head to foot: `stand`, `sit`, `walk`, `run`, `wave`, `breathe`, or `{move: 'walk', t: 0.3, turn: 35}` (a moment of a movement, 0 to 1 for one round), or any pose said in bones: the list of words is at the top of `engine/stance.js`. The camera sees all of him; `frame: {camera: {at: [0, 0.2], tall: 19}}` holds it still for a film. Early work: wide and layered dress can still tear, so the editor does not offer it |
| `hands` | `none`, `clasped`, `across`, `hip`, `pocket`, `book`, `fan` ... (twenty-one; `hang` and `staff` for a bare body; `lib/stand.cjs`), or `{as: 'book', side: 'l'}`; left out, chosen by sex, age and year. They are seen from the waist down, so a `bust` becomes a `half`. No hand comes out of a wide or short sleeve or from under a cloak; which dress that is was found by running the engine over the whole wardrobe (`tools/hands.cjs`), and where it hides the hands, or may do so, the notes say it. Followed by the drawn, painted and printed techniques of the European studio, by fresco, gold ground and encaustic; everywhere else the technique chooses what hands do, and the notes say that |
| `things` | what stands round the sitter: `chair`, `armchair`, `table`, `sill`, `none`, or a list; the picture is then taken so that it can be seen, unless `cut` or `hands` say otherwise: a table or a sill at `half`, a chair at `half` or `lap` with the hands in the picture (behind a table it may be out of sight). A table wants a hand on it: in dress that hides the hands it is left out, and of a chair only what stands out behind the shoulders is seen. Only in the techniques of the European studio |
| `medium` | an id, or `{id, style, ...}` with the options of that technique (`docs/media`, `docs/craft`), for example `{id: 'camera', style: 'headshot'}`; without a `style` it comes in the style of the place (a vase from Corinth is black-figure, one from Athens red-figure); left out, what was made there and then |
| `seed` | another person for the same words |
| `weight`, `bmi`, `muscle`, `height`, `build` | how somebody is built: `weight` in a word (`'thin'`, `'slim'`, `'stout'`, `'very heavy'` ...) or in kilos (`'84 kg'`), or the body mass index as `bmi`; `muscle` in a word (`'weak'`, `'strong'`) or 0 to 1; `height` in centimetres or `'short'`, `'tall'`; `build` a body from the list of the editor (`'stocky'`, `'broad shoulders'`), or several. Left out, chance decides within what people are |
| `genes`, `look`, `pose` | for programs that know more about the sitter, see `engine/likeness.js` and `lib/person.cjs` |

`limner options` lists every light, background and medium. `limner places` lists the cultures and their years, `limner who Vikings` says what the name of a people means here.

### Light
`window` is the painter's room and the default. `shroud` sets the sitter before a lamp: the head is a dark shape in the room and gives away nothing of the face, while pose, hair outline, clothes and medium stay as rich as before. It is meant for real people whose looks nobody knows. The face is not blurred or painted over: with `shroud` and `silhouette` the features are taken out before a medium ever sees them. The rest are ways of lighting: flat, overcast, sun, evening, candle, fire, lamp, skylight, spotlight, split, backlit, dusk.

### Bare chests
In many times and places people wore nothing above the waist, and a hunter of the Kalahari in a white shirt would be wrong. So the trunk of a grown person can be bare down to the belt, and round waist and loins he always wears what his people wore there: a kilt, an apron, a loin cloth, a skirt of grass, shorts (`engine/wear-waist.js`; which piece, and on what evidence, stands in `world/cultures/`). Nobody is ever drawn without it. About six in ten of them are shown to the waist, to the thighs or sitting; under a long cloak only head, shoulders and chest.
- **Men from 18**: as often as the evidence says for that dress; by `chest: 'bare'`, if there was such dress there and then; or by "Bare" under Dress, Body in the editor.
- **Women from 21**: only in an outfit whose sources say that women wore it so in those years. No request and no switch asks for it, and once anything of the clothes is changed she is covered.
- **Everybody else, always covered**: everybody under 18, and women under 21. The notes then say how the dress was really worn.

`chest: 'covered'` in a request, or "Keep everybody covered" in the editor (Settings), turns it off for everybody.

### Armour
`work: 'soldier'` with a `rank`, or a name that means it (Samurai, Legionary, Knight), brings what fighting people of that time wore when they were portrayed: bronze, scale, mail, plate, lacquered plates and 35 kinds of helmet, each in its years (`docs/armour.md`, `docs/helmets.md`), and the shield, sword or spear that went with it in the hand or at the side (`docs/held.md`). No horns on Vikings: none were found.

### Dress of honour
A war bonnet, a jaguar suit or a crown was earned, or went with an office. Nobody gets one by chance. It comes when asked for: by a name that means it ("Jaguar warrior", "Pharaoh", "Zulu king", "Lakota war leader, 1870"), by `honours`, or by the choice of that name in the editor, where a place and a year have one.
It goes only to somebody who could have worn it, of the right sex, age, time and people. A title without a year moves to the years of that dress; the editor does the same whenever nobody has set a year by hand. Then `about.title` says whose dress it is and `about.earned` what it meant; show that sentence with the picture. Anybody else gets ordinary dress, and `about.refused` says why in one plain sentence ("No Zulu king is known here before 1816."). It is always a type of person, never a certain king.
`limner honours --place Tenochtitlan --year 1500` lists what there was (`limner.honours({place, year})` in a program). Masks, ceremonies and whatever else a people does not want shown are not drawn for anybody.

### Paint, tattoos and scars
Who wore them wears them here: Ainu women the tattoo round the lips, Nuer men the six lines on the forehead, Kayapó men genipap and urucu, Egyptians kohl. What went through lips, noses and ears comes the same way: the lip plate of the Mursi, the disc of the Kayapó, stretched lobes, blackened teeth. All of it comes as often as it was worn, in the right years, at the right age, and lies on the skin as the real thing does, in every technique that can show it.
`marks` in a request turns it off, asks for it or names a certain one (`art` and `pierced` do the same for the skin alone and for what goes through it alone). `limner marks lip` lists what there is with that word, `limner.marks({people})` in a program; the editor has it under Dress: Body art, Jewellery. The notes say in a plain sentence what is worn and how sure that is; `about.skin` and `about.through` name each with its sources.
People under eighteen have only colour on face and hands, where children really had it. Marks that say who one person is (moko, crests, honours) are put together anew and never copied, and the note says so.
Not drawn is what a people keeps to itself or asks others not to show, what lies under the clothes, what was done to people by force, and what no record shows closely enough yet: a people without a mark here may well have had some. `docs/BODY.md` lists all of this with the reasons, and tells how a design is written. `node tools/body-look.cjs Zulu OUT.png` shows one person with all that his people wore.

### Pictures
`draw(request, {shape, size, type, quality})`: `sheet` (1024 x 1280, the whole paper or canvas), `square` (head and shoulders) or `wide` (2156 x 813, the same sitter with more room at the sides); `png`, `webp` or `jpg`. For many pictures keep one studio open:

```js
const studio = await limner.open({pages: 3})
await Promise.all(requests.map(r => studio.draw(r, {shape: 'square', size: 512, type: 'webp'})))
const [square, wide, sheet] = await studio.pictures(limner.plan(request).spec, [{shape: 'square'}, {shape: 'wide'}, {}])   // the clothes are cut once
await studio.close()
```

A picture takes a third to one second of the clock on a recent Mac. For an interface: `studio.draw(request, {progress: f => ...})` tells how far it is, 0 to 1, for a meter; and `limner.open({pages: 1, keep: true})` keeps the last sitter, so that the same person in another technique, light or coat costs only what differs (many drawing techniques then take less than a fifth of a second) and is the same picture to the last bit. `png` is the quickest to write.

For many people in shadow whose numbers move a little from time to time: draw `limner.shaded(spec)`, which leaves out all that the shadow hides, keep it beside the picture, and draw again only when `limner.alike(kept, now)` says no.

`limner.version` changes whenever anything that touches a picture changes. Use it in the names of pictures you keep. `limner.plan(request)` gives `{spec, about}` without drawing, in milliseconds.

## How it works
1. **Who and when.** `lib/world.cjs` finds the culture and period, chooses an outfit from `world/cultures/` (or the 3,979 dated Nordic ones in `lib/wardrobe-data.json`, which also serve as the town dress of Europe), and a kind of picture. The head is drawn as a whole from measured statistics (`world/faces.json`, see [faces](FACES.md)) and leans towards the broad, overlapping ranges of a people in `world/looks.json`; a program may give its own.
2. **The sitter.** `engine/figure.js` shapes an anatomical bust, `wear-*.js` cut and drape real cloth on it, `hair*.js` grow the hair strand by strand.
3. **The studio.** `light.js`, `scene.js`, `ground.js`.
4. **The picture.** `media-*.js` draw what they see with the tools of the technique, `support.js` makes the paper, panel or silk and its age.

`docs/ENGINE.md` is for people who work on the engine, `docs/WORLD.md` for people who add cultures, `docs/media/` for the picture traditions. `NOTICES.md` lists licences.

## Beside the real thing
Every technique but the crayon portrait was compared with real works of its kind, some 700 in all, most of them from open museum collections and about 120 from Wikimedia Commons, and worked over for version 0.5. They were only looked at: nothing is copied from them and none is in this repository. `docs/references/` lists them with their licences, `docs/compared/` says what gave ours away and what was done, `docs/compared/judged.md` what judges who did not know the version thought of it.

## Working on it
```sh
npm test                          # requests, pictures, the turning head; one browser at a time on this computer (lib/turn.cjs)
node tools/look.cjs               # look at a few sitters on one sheet; docs/ENGINE.md, "Keep it light"
node test/pieces.cjs 1/10         # every garment, hairstyle and beard on a sitter; ten parts, one browser at a time
npm run check                     # every culture file against the format
node tools/gallery.cjs            # draw what is missing in gallery/, write gallery/index.html
node tools/wall.cjs docs/wall.jpg # the wall of 160 (needs ImageMagick)
node tools/site.cjs               # the editor as a web site, in dist/site
```
Everybody pictured in this repository is invented. Never put a real person's name, record, photograph or measurement here. Everyone wears a plain shift, which only leaves the chest of a grown person bare where people dressed so ("Bare chests"), and children are always dressed to the throat.

