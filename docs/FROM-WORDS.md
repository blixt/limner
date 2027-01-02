# A person from words

Give one phrase at a time, separated by commas. In a checkout, run

```sh
node tools/person.cjs "woman, 34, Nairobi, 2026, broad nose, hooded eyes, high cheekbones, box braids, denim jacket, small smile" out.webp
```

Choose WebP, PNG or JPEG with the filename. A `.json` filename saves the spec instead. Use `--json` without a filename to print it. Only making an image starts a browser.

## Use the same person in code

```js
const limner = require('limner')
const spec = limner.words('man, 67, Oslo, 2026, long face, blue eyes, grey hair, short beard, round glasses, navy sweater, front', {seed: 17})
async function portrait() {
  const {image} = await limner.draw({spec}, {type: 'webp'})
  return image
}
```

The call to `words` is synchronous. It returns an editable [spec](SETTINGS.md) you can save, change or draw again. Use `--seed 17` on the command line for the same draw. Change the seed for another sitter with those traits. Defaults are seed 1, London, age 32 and year 2026. From 1990 on the picture is a studio photograph (`camera`, style `headshot`) unless you name another technique. Earlier years get one of their time. A boy or girl defaults to age 9. The planner supplies an unspecified sex.

## Three more invented sitters

- `girl, 9, Toronto, 2026, freckles, brown eyes, ponytail, green hoodie, grin`
- `woman, 48, Seoul, 2026, slightly arched brows, thin lips, bob, white blouse, pearl necklace, three quarters`
- `man, 36, Kyoto, 1780, square jaw, pencil, profile`

## Choosing words

Start with age, town or country and year. Ages go up to 120. Write a short date as `year 105`. Use `Split` for the town and `split light` for lighting. You can also write `34-year-old woman from Göteborg`. Swedish country names and common Swedish city names such as Helsingfors, Köpenhamn and Åbo work too.

Combine length, texture, colour and cut in one phrase, such as `long wavy brown hair`, `dark brown bob` or `red hair in a ponytail`. Keep commas between separate requests. Choose a few distinctive traits. A named facial measurement guides the whole face, taking age and build into account. Use `slightly broad nose`, `broad nose` or `very broad nose` for about 0.8, 1.5 or 2.3 standard deviations. `Average nose width` asks for the centre. Omitting width lets the draw decide. Hyphens and spaces are equivalent.

For modern clothing from 1990 onward, name one top, outer layer and bottom as needed. You can add a scarf. Put a colour immediately before a garment. The usual age, grooming and coverage rules apply. For example, the wardrobe gives a child a T-shirt in the chosen colour when asked for a dress. Omit specific clothes to let the wardrobe dress the sitter for the time and place. A feature may be hidden by the view, hair or expression. Use a grin to see the teeth. A pencil drawing shows the tones of the chosen colours. Choose a studio photo to see the colours themselves.

`node tools/person.cjs --list` prints the [grouped vocabulary](WORDS.md). In code use `limner.words.list()`. An unfamiliar phrase stops the drawing. The error has code `UNKNOWN_WORDS` and an `unknown` array with the original `word` and the nearest known phrases in `near`.
