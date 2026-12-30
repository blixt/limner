# Linocut

What a linocut was printed with between 1905 and today, how fine the gouge goes, and what `engine/media-lino.js` keeps of it. The prints we measured ourselves against are named in `docs/compared/print.md`.

**In one sentence.** One block of floor covering, cut with a gouge, prints one flat ink on one sheet; everything else is what was cut away.

## The pots

`SI.pots.of.linocut`: one ink, one sheet, and in one print of five (or where the caller asks for it, `colour`, or a ground of one colour) a second block with one flat colour, printed first and never under a face. No third block.

| What there was | Where and when | In a picture | Source |
|---|---|---|---|
| Linoleum | patents of 1860 and 1863; blocks for wallpaper in Germany about 1890; the first known print by an artist 1903 (Heckel), the Brücke 1905 to 1913, New York 1911 | the style begins in 1905 | https://escherinhetpaleis.nl/en/about-escher/techniques/linocut , https://en.wikipedia.org/wiki/Linocut |
| Printer's black in oil; also a brown or a blue black | always | `#141517` to `#1d1a18`, `#2a1d17`, `#3b261b`, `#20242c` | https://www.tate.org.uk/art/art-terms/l/linocut |
| A block for each colour, two to five of them | London from about 1922: *Speed* (Flight) has four, *The Winch* (Andrews, 1930) three, *At the Fair* (about 1930) five; "a key block is not essential" | not in the engine: that school shows crowds and machines, hardly a portrait | https://www.elizabethharvey-lee.com/techniques/colour_relief/colour_linocuts.htm |
| Paper: wrapping and cartridge paper, thin Japanese paper | | nine sheets, `#f0ead9` to `#d9c7a4` | by eye |

Not known: which inks were in the seven tins by name. We found no analysis of the ink of a linocut.

## How fine

The gouge is a small spoon or a V of steel. Lino has no grain and crumbles: a line left standing below about .4 mm breaks, a cut is .5 to 5 mm broad. Our sheet is 120 to 330 mm wide, so a pixel is .12 to .32 mm. Therefore:

- no greys: a tone is rows of cuts side by side, 10 to 13 px from one to the next, broad out of the shade and pointed into the light;
- a pattern smaller than the gouge is cut as one tone (`flat`), a coarse one keeps its two colours;
- a fair face is paper with a few lines; a skin that is dark is cut all over, as below;
- hair is black with some broad cuts, or paper with black ones, never hair by hair.

## A dark face

Dark faces are what this technique is famous for, and ours were its worst: a black plane with a few white patches, or streaks from ear to ear, without nose or lips. So we went back to the prints. In Elizabeth Catlett's *Sharecropper* (1952, printed 1970; https://www.artic.edu/artworks/117319/sharecropper , https://www.metmuseum.org/art/collection/search/364497 , https://www.moma.org/collection/works/88189) the gouge goes over the whole face, and it turns with every plane: level over the brow, round the socket, down the side of the nose, long down the cheek beside the jaw, slanting on the neck. In the light the cuts are so broad that only a thin ridge stands between two; into the shade they run out as points, and there the lino stands whole. Bridge of the nose, cheek bone, the edge over the lip and the chin are nearly bare. Lips and nostrils are solid dark shapes. The whites of the eyes are small, under a black lid. Seen from a step away the face lies between L 16 and 46, its middle at 31. Her *Special Houses* (1946, https://www.artic.edu/artworks/184342) has a lighter one, from 42 to 88.

- **How dark, and how lit.** Every skin gets a window of the scale of the same height, and how dark somebody is only moves it (`SI.tone.window` in `engine/media-tone.js`; docs/ENGINE.md, "And as many steps from light to shade as a fair one"). Below the window lie hair, pupils, nostrils and the parting of the lips.
- **The way of the tool** is `SI.tone.way`: a direction for each plane of the head, mixed with the way of the form, so that a cheek and a nose are never one mesh. A ring of cuts round the mouth was tried and taken out again: it made a muzzle of it.
- **One push of the hand** is as long as a finger: a long way is cut in several, each comes in as a point and lifts out (`gouged`).
- **Last** come the lines that stand in ink across the cuts (lids, wings of the nose, the seam) and the last thin lights (under the lower lid, beside the wing, on the bow of the lip).
- Between fair and brown there is no border: from L 62 down to L 50 the one way of cutting goes over into the other.

The two widths are ours, from the prints; we found no table of them. In December 2026 this was held against the pots and nothing had to be changed.
