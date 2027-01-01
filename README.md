![A wall of 160 invented people, 16 across and 10 down: paintings, prints, drawings, carvings, vases, books and mosaics from many peoples and ages](docs/wall.jpg)

# Limner

Limner draws portraits of **invented people of any time and place**, dressed as people there and then were dressed, in a kind of picture that could have been made of them: an oil painting, a woodblock print, a marble relief, a vase, a pencil sheet, and since 1840 a photograph.

All of it is code: anatomy, cloth, hair, light, paint, paper and film. There is no image model and no camera, and nothing leaves your computer. The same request always gives the same picture.

**[Try the editor in your browser](https://blixt.github.io/limner/)**

## Install

You need Node 20 or newer, and Chrome or Chromium on the computer (Limner draws with it, without a window).

```sh
npm install github:blixt/limner
```

## Use it in a program

```js
const fs = require('node:fs')
const limner = require('limner')

const {image, about} = await limner.draw({place: 'Kyoto', year: 1780, sex: 'F', age: 24})
fs.writeFileSync('kyoto.png', image)
console.log(about)          // what the dress and the picture rest on, and how sure that is
```

Everything in a request is optional. What you leave out is chosen by what was usual there and then.

| | |
|---|---|
| `place`, `people`, `year` | `'Paris'`, `'Vikings'`, `'Zulu king'`, `-430` |
| `sex`, `age`, `rank` | `'F'` or `'M'`; years; `'common'`, `'middling'`, `'elite'` |
| `weight`, `muscle`, `height`, `build` | `'thin'`, `'stout'` or `'84 kg'`; `'strong'`; `178`; `'broad shoulders'` ... |
| `medium` | `'oil'`, `'ukiyoe'`, `'engraving'`, `'relief'`, `'pencil'`, `'tintype'`, `'polaroid'` ... |
| `light`, `background`, `cut` | `'window'`, `'candle'`, `'shroud'` (the face stays in the dark) ...; `'plain'`, `'#6b2f2a'` ...; `'head'`, `'bust'`, `'half'` |
| `stance` | whole, from head to foot, in any pose: `'stand'`, `'sit'`, `'walk'`, `'run'`, `'wave'`, or where every bone points (`engine/stance.js`). Early work: a shirt with trousers or a skirt holds together, wide and layered dress can still tear, and children have no shoes yet |
| `seed` | any text: another person for the same words |

Many pictures are quicker with one studio kept open:

```js
const studio = await limner.open({pages: 3})
await Promise.all(requests.map(r => studio.draw(r, {shape: 'square', size: 512, type: 'webp'})))
await studio.close()
```

A walk in twelve pictures, in any technique:

```js
const studio = await limner.open({keep: true})
for (let i = 0; i < 12; i++) {
  const {image} = await studio.draw({place: 'Berlin', year: 2024, medium: 'wash', seed: 'a',
    stance: {move: 'walk', t: i / 12, turn: 40}, frame: {camera: {at: [0, 0.2], tall: 19}}})
}
```

## Use it from the command line

```sh
npx limner draw --place Kyoto --year 1780 --sex f --age 24 -o kyoto.png
npx limner edit --open      # the editor, on your own computer
npx limner options          # every light, background and technique
npx limner help
```

## Good to know

- **Who somebody is does not depend on the technique.** Dyed ends, grey temples, freckles, a red beard, glasses or the colour of a coat are told in all 49 of them, as far as their inks and paints go. A test measures it.
- From cave to street: tunics and togas, and also T-shirts, knitted jumpers, puffer jackets, jeans, saris, and swimwear for the beach (`occasion: 'beach'`).
- **It is not a likeness and not proof.** Nobody here ever lived. What looks like a photograph says in its file that a program drew it. `about` names the evidence and says how sure it is (`good`, `fair`, `thin`): show it beside the picture.
- Crowns, war bonnets and other dress that was earned comes only when asked for. What a people does not want shown is left out.
- Some peoples are drawn bare-chested, where the records show that grown people dressed so. `chest: 'covered'` turns that off. Children are always covered, and so are women in every technique of the camera.

More: [the full guide](docs/GUIDE.md) · [adding a culture](docs/WORLD.md) · [how the engine works](docs/ENGINE.md) · [skin](docs/SKIN.md) · [body marks](docs/BODY.md) · [from a photo to a sitter](docs/FROM-A-PHOTO.md)

## Licence

[MIT](LICENSE). The body comes from MakeHuman (CC0), the heads from the ICT Face Model Light of the University of Southern California (MIT), the place names from Natural Earth (public domain) and GeoNames (CC BY 4.0). [NOTICES.md](NOTICES.md) has the details.
