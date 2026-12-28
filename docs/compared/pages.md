# Whole figures: books, courts, painted cloth, walls and stone beside real ones

Since the third round books, hides, courts and painted cloth are drawn as whole pictures without the studio: see `ateliers.md`. What follows is how the measured picture came to be, which is still drawn for `medium.figure: 'bust'` and for dress the workshops do not know.

Second round, December 2026. The first round (`courts.md`, `stone.md`) ended each time with the same sentence: ours is a modern bust put into an old technique. Here that is changed. The real works are those of the first round (`docs/references/`: codex 9, hide_painting 8, illumination 13, court_miniature 31, cloth_painting 22, wall_egypt 8, earth_wall 3, relief 1-10 and relief-egypt, -assyria, -persia, -roman, -benin), looked at once more for one thing only: how much of a person is shown, how he sits or stands, where the arms go, what the hands do. Nothing is copied: no pose, no pattern, no sign was taken over from one work.

## What was counted

| | how the real ones show a person | ours now, without being asked |
|---|---|---|
| Mixtec books | seated on the ground or a mat, from the side, head a third of the figure, one hand pointing | the same |
| Mexican books after 1530 | standing or seated in a white mantle or shift, thin pen line | seated |
| Plains, on hide | standing in a robe, or riding, from the side, flat | standing |
| Plains, on ledger paper | the same in pencil and crayon across the ruled lines | standing, on a ruled leaf (from 1868) |
| Books of Europe | seated at a desk, kneeling, half length with a book or a roll | one of the three, by century and seed |
| Mughal, Rajput, Deccan, Pahari | half length behind a frame or standing, from the side, something in the raised hand | mostly half length, some seated |
| Persia, Ottomans | seated on a carpet, three quarters | mostly seated |
| Kalighat, Puri | half length, arms bare below a short sleeve | half length |
| Burma, Siam, Bali, Himalaya | seated on the ground, legs to one side or crossed | seated |
| Peru, painted cotton | standing, square to the front, both hands up | standing |
| Tombs of Egypt | man on a chair, woman on a mat, shoulders from the front, a lotus at the nose, one hand on the breast | the same |
| Rock paintings | whole small figures, few details | standing |
| Egypt, low relief | shoulders from the front, one arm across, broken anywhere | half length with a lotus |
| Nineveh | hands clasped before the belt, forearms bare | the same |
| Persepolis | one hand raised, sleeves in folds | the same |
| Palmyra, tombs of Rome | one arm in the sling of the mantle, hand on the breast, the other lower down | the same |
| Benin plaques | whole person four heads high, square to the front | the same |

## How it is made

`engine/media-figures.js` is the kit: it keeps the studio's head, hair and hat, takes away what lies below the chin, and draws the body as flat shapes with clean edges, in the colours of the sitter's own dress. The shapes go into the studio's measurements before the technique looks at them, so paint, wear, flaking and shadow treat them like everything else. Lines are drawn along the shapes themselves. `media-figures-ways.js` holds the ways to sit and stand, `media-figures-stone.js` those of the carvers: there the shapes become thin layers with rounded edges, or, on a bust from the front, half round arms and hands laid on the studio's own body.

- `medium.figure` names another way where a tradition has more than one (`half`, `seated`, `kneeling`, `standing`), and `'bust'` gives the old picture.
- The wide sheet always shows the bust.
- A veil and what falls of it behind the shoulder are one cloth: one colour, one pattern, a border of even width round the face. Where Bengal lays the sari behind the hair, the hair is seen.
- Clothes that are drawn anew are not cut and sewn first. That pays for the drawing: see the numbers below.
- Skin, hair, beard, age, hats, turbans and veils come from the sitter as before. Children wear a garment in every way; whether a grown man may be bare to the waist is decided where it always was (`SI.bareChest`).
- With the face in shadow all hands have the one colour everybody shares there.

## What was left out on purpose

No gods, holy persons or their signs. No name signs or speech scrolls in the Mexican books, because an invented one would be passed off as writing: the hand that points says the same. No feather bonnets, shields or painted signs of the Plains, no coral of the court of Benin, no crowns of the Balinese stage. Books, rolls and ledgers are ruled and empty.

## What still gives ours away

- **All of them.** One person. Real pages, walls and cloths have neighbours, furniture, animals, writing.
- **The head is still the studio's**, made flat: it is more careful than the body, and at a second look the two are by different hands. Hats and turbans above all.
- **Hands** are five or six shapes, always the same ones. Good enough at the size of a page, plain when enlarged.
- **Mexican books**: line and seat are right; real ones are crowded with signs, and their feet and sandals have more detail.
- **Plains**: standing is rarer than riding; there is no horse yet. The ledger leaf is close in material, too tidy in drawing.
- **Books of Europe**: gowns are plain, with few folds and one repeated pattern. Real painters filled a lap with folds.
- **Courts**: jewels, sashes and carpets are simple. The standing noble is a little doll-like.
- **Kalighat**: the sari lies behind the hair with its black border, as there; its sweep is stiffer than the real brush, and the eyes are smaller and quieter.
- **Egypt**: chair, mat and lotus are right in kind, the same in every picture; the paint is too even at the edges.
- **Low relief**: Egypt, Nineveh and Persepolis come closest of all. Left: fewer small things (fringes, sandals, bracelets) than the real ones.
- **Palmyra and Rome**: arms and hands sit right; the folds are still ribs of one width, and real hands hold a leaf, a spindle or a key with more care.
- **Benin**: the figure is right in kind and stands on the right ground; the real ones are covered with worked detail.

## Numbers

Processor seconds for one sheet against version 0.4.0, the same sitters, each drawn once (a single figure may be off by a tenth): codex 1.17 (1.17), hide 1.14 (1.18), ledger leaf 1.15 (1.36), books 1.85 and 1.88 (1.82 and 2.14), courts 1.43 and 1.31 (1.40 and 1.46), Kalighat 0.98 (0.93), tombs 1.4 for a man (1.0) and 1.4 for a woman (1.6), rock 1.6 (1.3), low relief of Egypt 1.69 (1.81), Nineveh 2.22 (1.87), Palmyra 2.6 (1.95), Benin 1.3 (1.0). For rock, Palmyra and Benin most of the difference is from the first round (the layers of the sandstone; the piece photographed as a thing). Asking for the wide sheet of the same sitter as well costs a second build, about 0.4 s, in all but the high reliefs.
