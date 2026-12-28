# Children, old age and hair, second round

Compared in December 2026 with 25 more portraits (`docs/references/kids-a`, `kids-b`, `kids-c`, `olds-a`, `olds-b`, `olds-c`; children from 1795 to 1915, old people from Roman Egypt to 1884) and with those of the first round. What the first round found about heads stands in `face.md`.

## Children

What gave them away: a grown head made small, with big eyes. Measured on 15 real ones seen from the front: the face at the height of the mouth is .69 to .76 of its breadth at the eyes, at eight years; ours was .77 to .80 and is now .73 to .76.
- The crown is high and round, the eyes lie below the middle of the head until about seven, and then a little higher every year. The face grows down and forwards: the nose gets its bridge, the chin its point, at 11 to 16.
- Full cheeks sit low, beside the mouth, not under the eyes. The upper lip stands forward.
- The eye itself hardly grows, but it is not wider open than a grown one either: large eyes come from the small face round them.
- How much of each is a child's own (`engine/likeness.js`, the block of the child). With the same amount for all, all children are one child.
- Hair: long and loose for boys of 1760-1815 (`boylong`), short and tousled 1795-1905 (`boytousled`), from the 1840s a side parting with a lock over the brow.

## Old age

- The skull shows first: temples and cheeks sink, the ridge of the brow stands out. Then what hangs: the outer end of the lid, bags, the cheek over the jaw with a notch beside the chin, the skin under the chin.
- Nose and ears grow longer, the lips thinner and drawn in. Not all of it, and not evenly: two people of 70 differ more than two of 30, so chance decides what somebody gets and how early.
- **A technique in line loses all this**, since the shade of a fold is weak where the light is flat. `SI.marks.years(B, hand)` therefore gives the folds as strokes, the very ones the face was built with, the deepest first. Pencil, chalk, charcoal, crayon, lithograph, engraving, etching, woodcut and linocut draw them.
- Hair goes back at the temples before it goes at the crown, thin places have no edge, and the beard is greyer than the head, but only a little.

## Hair

- Locks are not grooves in one mass. Each has its own height, lies over the next and ends at its own length; a few hairs belong to none of them. That alone took most of the helmet away.
- Curls at the cheeks (1630-1680) hang one by one, with air between their ends. Those of the 1830s are barrels wound round a finger, set side by side, some seen into.
- Tight curls have no way of the comb. A hand that follows the hair with long strokes turns them into waves: now short bent touches lie every way (`strands` in `engine/draw.js`). Before 1965 men wore them short; the wide round shape belongs to the years after.
- Beards begin thin on the cheek, with an uneven edge that is each man's own, and end thin.
- **Assyria and Persia**: the beard is all curls only on cheek and chin. Below, bands of crimped strands alternate with rows of curls, and curls come last. The hair of the head lies in waves and only the ends are curled. Ours was curls all over.

## Alike or not

Spread of 40 men and 40 women of 30, in percent of the mean, against the tables named in `face.md` (from memory, a guide only): nose length 4.1 before, 5.6 now (6.0); breadth of the mouth 4.7, 5.9 (6); height of the face 3.2, 3.8 (4.4); upper lip 18, 15 (15). The wider spread is only for people drawn by chance from a place. Who is given a parent's features, or features by hand, looks as before.

## What still gives ours away

- In oil the edge of the hair is too clean and its strands run too evenly; real painters let half of it sink into the ground. Ringlets lose their winding under the brush.
- Skin of the old in oil is smoother than real skin: no broken red, no rough brow.
- Mouths are always closed and calm, eyes always look, and both sides of a face are still nearly the same.
- Boys of 13 to 16 are the least sure: some look grown.
- Curled hair in stone sits in rows that are a little too straight.
