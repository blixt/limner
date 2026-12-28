# Judged side by side

Marks out of ten do not tell two versions of a drawing apart: eight critics gave the old and the new version 2.8 and 3.1, and one critic's 3 is another one's 4. What does tell them apart is a pair. On top stand five or six real works of the technique, below them the same invented sitter in two versions, left and right by lot, and somebody who knows neither the versions nor this code says which of the two is nearer to the real ones, by how much, and what is worst in each.

`tools/blind.cjs` draws a list of sitters for one version; the lists hold the real works and the requests.

## What went wrong at first
- **The same three seeds for every technique.** By chance they gave heads straight from the front in a flat light, in one version only, and that version seemed to have lost its touch in a dozen techniques. Every sitter needs a seed of its own.
- **Two versions differ in more than the hand.** Other pose, other light, other size: a pair then judges the luck of the draw. To judge a hand, give both the same sitter, pose and light (the old makers copied into the new engine).

## The hand, on the same six sitters each, three judges (27 December 2026)
Pairs won by the third round's way of drawing, out of 18, against the way before it:

| Technique | New | Before | Kept |
|---|---|---|---|
| Lithograph | 18 | 0 | new |
| Screenprint | 18 | 0 | new |
| Gouache | 15 | 3 | new |
| Miniature | 14 | 4 | new |
| Watercolour wash | 14 | 4 | new |
| Oil after 1885 | 9 | 9 | new |
| Charcoal | 6 | 12 | before |
| Linocut | 5 | 13 | new, mended: solid blacks, wider cuts, the edge of the block seen |
| Oil 1600 to 1750 | 5 | 13 | new, mended: black cloth keeps its folds, flesh is warm again |
| Panel | 3 | 14 | new, mended in the same way |
| Pastel | 3 | 15 | new, mended: the shadow side of a face stays |
| Engraving | 3 | 15 | before |
| Pencil | 2 | 16 | before |
| Oil 1800 to 1880 | 0 | 18 | new, mended |
| Red chalk | 0 | 18 | before |
| Three chalks | 0 | 18 | before |

Woodcut and etching had been judged in the same way a day earlier (26 December 2026): the older hand won every pair.

What the judges held against the losers, again and again: every surface filled evenly until its tone is met ("a print or a filter, not a stick"), black cloth as one flat shape, greenish or bleached flesh, a face smoothed until it has no shadow side. What won: broad parallel strokes that run across the form, open paper, clothes as a few pressed lines, a head that turns from light to dark.

## The last examination: version 0.4.0 against 0.5.0 (27 December 2026)
Forty lists, one for each technique or kind of carving, three new sitters each with seeds nobody had looked at, three judges (Claude, who had seen neither the code nor the versions). Both versions got the same requests and drew them as they do by themselves: pose, light and size are part of the result.

- **349 of 360 judgements chose 0.5.0.** For 118 of the 120 sitters at least two of three judges did, for 115 all three agreed.
- Not nine out of nine: etching 8:1, oil, 1800 to 1880 8:1, oil, 20th century 6:3, pastel 6:3, pencil 8:1, black, red and white chalk 7:2.
- The two sitters lost: a woman of Accra in oil, whose mouth pushed out sideways on a turned head (the shapes that move the lips had never been held together: `lipped` in `figure.js`, done after this examination), and a man of Paris in pastel in strict profile.

Seven of the forty lists (oil, panel, linocut, children, the old) were drawn a second time after faults had been seen and mended on them, so for those the sitters were not new to the maker.

Done after this examination, so not judged: the lips just named, and in linocut, screenprint and gouache every decision has a chance of its own. The manner is the one the judges saw, but a given seed may now have another wall or other inks. Then two rounds of strict reading and drawing by others found faults that no pair could show, because they lie in what is asked for: choices that did nothing in one technique, collars of children cut too low, costume given by lot, towns before there were towns. They are mended, most with a test of their own. Of the 120 drawings the judges saw, 57 come out the same to the last dot from the finished version. Most of the others differ in the line of a mouth, in single strokes or in the edge of a panel; the six screenprints and linocuts have other inks or another wall, and nine sheets of Asia, America and the rocks have another hat, collar, sleeve or hairpin.

**Can they be told from real ones? Yes, every time.** Four other judges saw the same drawings mixed with the real works, numbered, and said how likely each was a real one. Real works got 98 of 100 on average and never less than 50. Ours got 5 (version 0.4.0: 4), and not one of 240 judgements on either version took a drawing for a real work. What gave them away, most named first: outlines like a vector drawing, one even texture over everything, a face that looks photographed under the strokes, ornament that repeats, writing that says nothing.
