# Heads, hair and beards, third round

Written in December 2026 from the four blind examinations of the second round, from the sheets beside the real works named in `heads-2.md` and `face.md`, and from measuring our own heads. No new count was made of the real works: where an amount below is called right, the eye said so on a sheet.

## The face

What gave it away: a jaw as broad as the cheek bones, bars for brows, small pale eyes with a white rim, red discs on the cheeks, one calm stare.

Half the breadth of the face from the front, against the distance from pupil to chin, mean of twelve planned people:

| height (0 pupils, 1 chin) | women before | now | men before | now |
|---|---|---|---|---|
| .2 cheek bones | .62 | .62 | .57 | .56 |
| .4 wing of the nose | .61 | .58 | .53 | .50 |
| .6 mouth | .51 | .49 | .48 | .45 |
| .7 under the lip | .47 | .44 | .46 | .42 |

- A first version went further (women .43 under the lip) and made a turnip of every young woman. What makes a jaw look narrow is less the jaw than the cheek beside the wing of the nose: the face must be broadest under the eyes and leave that breadth at once.
- **Ears** do not only lie closer. Seen from the front an ear lies in the half shade behind the cheek; as light as the cheek it reads as a part of it, and the face becomes a pear.
- **Eyes**: the iris under its lid is far darker than its colour by name, and blue is a quiet grey among warm skin. The white is as light as the skin and no lighter. Then every painter must stop darkening the eye himself.
- **The red** of the cheek is under half, over nose, lids, ears, chin and lower lip too, with a cool half tone at temple, jaw and round the mouth.
- **Two sides**: one brow higher, one corner of the mouth, seldom both, never much. That is where most of the individual comes from at a small size, more than from the bones.
- **Children**: shoulders 1.5 to 1.8 heads broad at four to nine (they were 1.7 to 2.0), sloping; pupil and iris of ordinary darkness; lids as heavy as a grown person's, almost. Wide open lids and a dark iris make the doll.
- **Old age**: fewer lines and more skull; ears and nose grow less than one would like to draw.

## A head for every tradition

`engine/heads.js` chooses kind of head and kind of nose by the seed before anything is built. The shares of the kinds, and what all heads of a tradition have, rest on what the examiners wrote about real and drawn (jaw .55 of the cheek bones on Fayum panels against our .70; eyes a third of the face each in Palmyra; an eye of .17 to .20 on pots after 480 BC), on the pages of the first two rounds, and on general knowledge of these schools. They are choices for pictures and say nothing about how people looked.

Whoever draws from a pattern of his own reads `SI.heads.like(spec)` (thirteen numbers) or `SI.heads.told(spec)` (words). Edo prints in this branch still draw their own template.

## Hair

What gave it away: thousands of strands that all know their neighbours. The sum is a shell with a hard rim, whatever each strand does.

- After the comb, strands are gathered in about fifteen big locks round the head (`engine/hair-locks.js`). Strands belong together that run side by side the same way, so locks are long and none crosses a parting. The broadest is three to nine times as broad as the narrowest, on purpose.
- What does most is the **pocket**: under one edge of each lock the strands are nearly as dark as the ground, and how dark differs from seam to seam. With all seams alike the hair looks like corduroy; between fair locks it must be a half shade, or the head is striped.
- One light band for each lock, and some without. Then the round of the head comes from the locks and not from one white stripe across a dark parting.
- Two or three locks leave the outline. On the crown nothing is lifted, or a knob stands there.
- The hairline starts with sparse, finer, paler hairs over about two centimetres. The skin of a parting is a dull line that soon closes, not a wire.

## Beards

- A beard under a bare chin was worn by some. In eight cities it is now 6 men in a hundred between 1850 and 1870 (11 before) and 2 between 1870 and 1890 (6 before).
- The plain moustache is combed outwards and ends beside the corner of the mouth; hanging over it, it made every man sad.

## What still gives ours away

- Hair is still made of threads. Real brushes leave half a head of hair as one dark patch with a few strokes in it; here every pocket is still full of strands.
- Locks are laid over the comb and follow it: dishevelled hair, hair in wind, hair pushed back with a hand are missing.
- The far rim is clean; in real works it is often lost in the ground.
- Mouths stay closed and nobody really smiles. Lids and brows differ, the look is one of patience.
- Hair before the ear and at the temple of men runs down as one straight edge.
- Very old faces are still a little too even in what hangs.

## The lips from the side (27 December 2026)

A judge saw a woman of Accra whose mouth "pushed out like a muzzle". Measured from the line between the tip of the nose and the chin, in mm on a head 225 mm high, sixteen planned grown people for each part of the world (least, middle, most):

| | upper lip before | now | lower lip before | now |
|---|---|---|---|---|
| West Africa | -8, 1, 6 | -6, 0, 4 | -2, 4, 8 | -2, 3, 8 |
| Europe | -6, -2, 3 | -6, -3, 2 | -6, 0, 4 | -6, -1, 2 |
| East Asia | -8, -1, 4 | -7, -1, 2 | -5, 2, 5 | -4, 1, 4 |
| South Asia | -9, -1, 4 | -7, -1, 2 | -5, 1, 5 | -5, 0, 3 |

The three base heads were right already; some twenty single shapes were added on top, each harmless. Their sum is now held (`lipped` in `engine/figure.js`): beyond a millimetre or so only a third to a half of it is given. What one shape has beyond its half is given whole, so a slider in the editor still goes most of its way.

What it was held against: orthodontists put the lips of Europeans 4 mm (upper) and 2 mm (lower) behind that line, and find the lips of grown Nigerians further forward than all the usual European norms ([soft tissue norms in adult Nigerians](https://informahealthcare.com/doi/full/10.1179/1465312512Z.00000000026); only the summary could be read, not its table, so the amount for Africa rests on the base head of MakeHuman).
