![A wall of 160 invented people, 16 across and 10 down: paintings, prints, drawings, carvings, vases, books and mosaics from many peoples and ages](docs/wall.jpg)

# Limner

Limner draws portraits of **invented people of any time and place**, dressed as people there and then were dressed, in a kind of picture that could have been made of them: an oil painting, a woodblock print, a marble relief, a vase, a pencil sheet.

All of it is code: anatomy, cloth, hair, light, paint and paper. There is no image model and no photograph, and nothing leaves your computer. The same request always gives the same picture.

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
| `medium` | `'oil'`, `'ukiyoe'`, `'engraving'`, `'relief'`, `'pencil'` ... |
| `light`, `background`, `cut` | `'window'`, `'candle'`, `'shroud'` (the face stays in the dark) ...; `'plain'`, `'#6b2f2a'` ...; `'head'`, `'bust'`, `'half'` |
| `seed` | any text: another person for the same words |

Many pictures are quicker with one studio kept open:

```js
const studio = await limner.open({pages: 3})
await Promise.all(requests.map(r => studio.draw(r, {shape: 'square', size: 512, type: 'webp'})))
await studio.close()
```

## Use it from the command line

```sh
npx limner draw --place Kyoto --year 1780 --sex f --age 24 -o kyoto.png
npx limner edit --open      # the editor, on your own computer
npx limner options          # every light, background and technique
npx limner help
```

## Good to know

- **It is not a likeness and not proof.** Every picture is plainly made by hand or by press. `about` names the evidence and says how sure it is (`good`, `fair`, `thin`): show it beside the picture.
- Crowns, war bonnets and other dress that was earned comes only when asked for. What a people does not want shown is left out.
- Some peoples are drawn bare-chested, where the records show that grown people dressed so. `chest: 'covered'` turns that off. Children are always covered.

More: [the full guide](docs/GUIDE.md) · [adding a culture](docs/WORLD.md) · [how the engine works](docs/ENGINE.md) · [skin](docs/SKIN.md) · [body marks](docs/BODY.md)

## Licence

[MIT](LICENSE). The figure comes from MakeHuman (CC0), the place names from Natural Earth (public domain) and GeoNames (CC BY 4.0). [NOTICES.md](NOTICES.md) has the details.
