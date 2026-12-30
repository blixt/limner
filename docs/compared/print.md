# Prints and gouache, compared with real works

Real works were laid beside ours, and mixed with ours on numbered sheets for critics who did not know which was which (`tools/refs.cjs`, `tools/beside.cjs`, `tools/blind.cjs`). They stay out of the repository: what they are, who holds them and under which licence is in `docs/references/`. A number is the place in that list.

## Third round: tone first

The critics found nearly every one of ours within a second, and mostly for the same reasons: one field of hatching at one slant over face, coat and ground; light with a hard border down the nose; a lower edge like a comb; no real black; one paper, one plate, one margin.

So every print was begun differently, and judged beside the older hand on the same sitters (`judged.md`). Linocut, screenprint and gouache are made this way now, and so are the lithograph and the crayon portrait of `paper.md`. Woodcut, etching and engraving lost this way (cloth looked like fur, and the light had no edge) and went back to the older hand, a chosen number of strokes along the form, with one hard border between light and shade. All three have been begun anew since, each from how it is really made: `docs/craft/woodcut.md`, `docs/craft/etching.md`.

The new way:

1. **Tone first** (`SI.lines.tones`): how dark each place should be, with folds told more plainly than the light tells them, three steps of light, black cloth that reaches the darkest ink, linen that stays paper, a dark skin with its lights kept open.
2. **Direction second** (`fields`): round an arm, along a lapel, down the chest, round the egg of the head, along the hair; every garment and every loose piece by itself.
3. **Strokes until the tone is met**: bundles laid over each other by a free hand (`weave`), or a few systems of lines that swell (`sheaf` and `burin`). Light places get nothing.
4. **Few lines last**: outlines with one swell of pressure for each long stroke, hardly any where the tones part by themselves; lids, one nostril, the seam of the lips.
5. **A new sheet every time**: size of the plate, margins, paper, ink, frame, size of the head and what stands under the picture come from the seed.

## Engraving (10 works, 1600 to 1761)

- Lines are cut as level slices through head and cloth and swell with the tone, with dots and flicks in the light; every garment has a slant of its own; tight curls are drawn as curls (1 Nanteuil, 5, 6). A stone frame with its own shadow (6), a dark ruled ground, a head of about a quarter of the plate.
- Still off: no lettering on the plinth, on purpose; faces have less small modelling round eyes and mouth than Nanteuil's; the seams of a coat are a little too bright.

## Woodcut

- Made anew, stroke by stroke from the study: `docs/craft/woodcut.md`.

## Etching (10 works, 1894 to 1930)

- Two hands: one that crosses close rows until a coat is nearly black (3, 4), one with long slashing bundles (1, 3 Zorn; 6). A small plate on a wide cream sheet, ink left on the plate, small pits and nibbled plate edges.
- Still off: Zorn leaves out far more than ours does; the coats of the close hand are a little even; no background objects.

## Linocut (10 works, 1894 to about 1950)

- Its strength was kept: planes of the head with a slant of their own, cuts that grow out of the black. New: dark cloth whole with a few groups of cuts, features cut white inside the black, bands or long cuts from one corner behind (never rays from the head), a tint block now and then, a name scribbled in pencil. A pattern too small for the gouge is left out.
- Still off: a real cutter bends the face to his pattern (6 to 9), ours stays literal.

## Screenprint (5 works, 1936 to about 1980)

- Two to four inks and the paper. Three designs: the paper as skin; the skin in the loud ink; a black stencil made from the tones over blocks of colour, sometimes with a screen of dots. One even contour, ticks on the turning side, each ink a little out of place.
- The black stencil has an edge one pixel wide however slowly the light turns: a soft edge looks sprayed.
- A band with rows of small strokes stands where a poster has its text. Nothing in it can be read, and nothing should look like large letters.
- Still off: few free pictures exist to learn from; real posters carry words, and simplify the body more than we do.

## Gouache (21 works, 1902 to 1937; `engine/media-gouache.js`)

- Made anew in December 2026: `docs/craft/gouache.md` tells how it is painted, what was measured and what is still off. Four hands: solid, flat, loose, drawn.
- A dark skin is always painted whole, never hatched on white paper.

## Dark skin (linocut, woodcut, etching, engraving, lithograph)

What was wrong: in woodcut, linocut and etching a dark face was one patch with two white eyes, or a face behind bars. Skin and shade both took their steps from the few that ink and paper have, one on top of the other, and for a dark face the last of them were all that was left.

Real prints, blurred until their lines run together, in L* of the face (5th, 25th, 50th, 75th and 95th of a hundred places):

| Print | Face | Beside it |
|---|---|---|
| Hollar, head of a black boy in profile, etching, 1645 (Art Institute of Chicago 18605) | 28 32 36 39 46 | hair 22 to 30, median 26 |
| Bartolozzi after Gainsborough, *Ignatius Sancho*, stipple and etching, 1802 (Metropolitan Museum 17.3.756-2151) | 43 46 49 54 61 | hair 36 to 42, paper 92 |
| Kitsen after Bonneville, *Toussaint Louverture*, etching and stipple, about 1802 to 1810 (Rijksmuseum RP-P-1878-A-2156) | 37 44 50 54 60 | coat 42 |
| Catlett, *Sharecropper*, linocut, 1952, printed 1970 (Art Institute of Chicago 117319) | 16 25 31 38 46 | |
| Catlett, *Man*, woodcut, 1972, printed 2003 (Art Institute of Chicago 282839) | 16 24 31 39 54 | |
| Catlett, *Special Houses*, linocut, 1946 (Art Institute of Chicago 184342) | 42 51 63 74 88 | |

They were read off the museums' own photographs, so a number may be off by a few. What they have in common: 18 to 38 steps within the face; hair, pupils and nostrils below it; the light on brow, bridge of the nose, cheek bone, lower lip and chin; strokes that turn with the form.

So the scale is dealt out before anything is drawn (`engine/media-tone.js`), and `tools/form-in-tone.cjs` measures it, before and after:

NUMBERS

Not known: how a line engraver of the seventeenth century, or a cutter of the fifteenth, dealt with a black sitter seen close; we found none to measure.

## Children in the colour techniques

A child's dress never looks like its skin: near colours are moved apart, and where both would be the same bare paper or ink the dress is sprigged (`sprigs` in `engine/media-lino.js`). Lips of children have no paint.

## In the shroud

Skin throws a trace of its colour on what is near it, and a trace is enough to lay every later cut elsewhere. So on a hidden sitter chance goes by the place of a stroke, and how many strokes there are chooses neither paper nor wall (`stroke` in `engine/media-lines.js`, `sheaf` in `engine/media-print.js`).

## Still off in all of them

Hands are shown more often now but do little; the sitter is calm; there is hardly any furniture, no coat of arms and no landscape. The rows that stand for writing are the first thing a close look finds out.
