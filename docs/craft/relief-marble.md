# Carved marble and alabaster

Heads, busts and reliefs of Greece, Rome, the Renaissance and the centuries up to 1900. The works named w01 to w12 and d01 to d11 are in `docs/references/relief-greek.json`, `-roman`, `-renaissance` and `-modern` (their `file` begins with the number). [M]: measured on a museum's photograph at a known scale; [I]: my inference; [S]: a source below.

This note tells how the originals were made and what was measured on them. The stones, their wear and their light follow it still. The heads, hair and dress of the schools that an earlier carver took from here are gone since 29 December 2026: now the sitter himself is carved, see [relief.md](relief.md).

## How it was made

- **The block.** Fine marbles have largest grains up to 2 mm, single sculptures .3-.8 mm; coarse ones up to 4.3 mm [S1, S2]. Paros "lychnites" was prized because light goes into it [S3]. Alabaster is softer (Mohs 1.5-2), scraped rather than cut [S4].
- **The figure from the point**, 70 then 45 degrees, holes 1-3 mm deep [S3].
- **Claw chisel**, 3-10 teeth, furrows 1.5-3 mm apart that cross; stays on grounds and backs [S3, S5].
- **Flat and round-nosed chisels**, 5-15 mm: facets, every hollow of the hair [S3].
- **What the carver adds to a face**: a bow between the lips and a soft corner, an edge to the brow bone, wrinkles as furrows with a swelling beside them, brows as short overlapping reliefs.
- **Cloth** studied from wet linen or wool hung on a figure.
- **The drill** for nostrils, corners of the eyes, hearts of curls: rows of holes whose bridges are cut away, seldom a running drill [S5].
- **Rasp**, often left as the finish of cloth and hair [S5, S6]; **emery, pumice, water** for the skin.
- **The back of a bust** is hollowed until a wall of 20-30 mm is left at the cut; a socle of turned stone, after 1850 often of a second colour; 1780-1845 also a herm cut square.
- **A relief** is the figure with its depth pressed together, more behind than before: a boy of 1460 stands 39 mm off a slab of 340 (w01).
- **Colour and wax** [S5, S7].

A finished head carries several surfaces side by side; one finish everywhere is what makes a drawing of marble look like plaster or plastic.

### Sizes [M]
| | mm |
|---|---|
| comma lock (d04) | 8-11 wide, 35-45 long, one inner line at a third of the width; V between two locks 1-1.5 |
| lock end on the forehead (d04) | stands 2-3 off the skin, shadow about 1 wide, no gap |
| rope of hair (d02) | 8-14 wide, 3-5 strands of 2-3, hollow between ropes as deep as they are wide |
| drilled curl (d06) | 10-20 across, 3-5 strands; one or two holes of 2-4, up to 8 where holes were joined |
| snail curl (d03) | 15 across, two turns |
| eye from the front (d04) | opening 28-30 x 12-13; upper lid a band 4-5 with a 1 mm groove above, lower lid 2; no rim round the inner corner |
| eye from the side (d01; head 135) | lid front to outer corner 14, opening 10 high at the front; upper lid 2.5-3, overhanging by 1-2 |
| wrinkle on a forehead (d04) | one line .5 wide, 60-100 long, 13-16 apart |
| fold (d10) | crest to crest 12-25; crest 5-8, flattened; valley broad; undercut only beside the main edge |
| mouth (w08, w09, w10) | 1.2-1.45 times as wide as an eye. An ideal of the schools: the sitter's own mouth is not made smaller for it |
| eyebrow, when cut (d06) | strokes 8-12 long, 1 apart |
| lace (d07) | cords 1-1.5; holes .7-1 every 1.6-2; beads 1.5 every 2.2 |

### Light in the stone
Marble by measurement: reduced scattering 2.19, 2.62, 3.00 per mm, absorption .0021, .0041, .0071 per mm (R, G, B), reflectance .83, .79, .75, index 1.5 [S8]. Half of the light comes out within 1.6 / 1.2 / 1.0 mm of where it went in, nine tenths within 7.4 / 5.6 / 4.4 mm; through 5 mm of it come .20 / .16 / .12, through 20 mm .03 / .01 / .003. `SI.glow` (`engine/glow.js`) works it out from those numbers as three soft spots that all colours share:

| | sigma mm | share |
|---|---|---|
| red | .33, 1.36, 4.9 | .28, .40, .32 |
| green | the same | .35, .42, .23 |
| blue | the same | .40, .45, .15 |

A sharp core with a long faint tail, not one soft blur: details stay crisp, shadows fill from their edges with warm light, and thin places (a curl, a rim of an ear) are lit from within. Weathered skins let light less far: all lengths times .6 for Greek, .65 for Roman pieces, .8 for a polished Roman skin, .85 for 1450-1600, 1 after 1600 [I]. The other open materials, and what the lamps beside and behind the piece do, are in `light-inside.md`.

Crystals: pale flecks of .2-.6 mm, the largest 1-2; 3-5 per square cm on calm skin, 12 where the lamp grazes, 8 (tiny) on honed marble; 5-8 L above their neighbours. They are cleavage faces that happen to mirror the lamp, so a highlight on marble is broken into glitter. In weathered skin clear crystals look like dark pepper, .2-.4 mm [M]. `media-stone-crystal.js` does all of this in mm of the real piece.

### How such pieces are photographed [M]
Lens at the height of the face, one large soft lamp from high at the side, weak fill of the same colour. Light to dark in a face 3.5-5 in reliefs, 4.5-10 in heads. The paper is grey (b under 1), a smooth fall from L 4-56 above to 13-81 below, and **far away: a head throws no shadow on it**. Of ten heads broken at the neck in the Getty nine stand on a metal pin; busts have a socle and, on the table, the shadow of their own outline from two lamps, black only where the foot touches; only slabs lie near a ground.

## What they look like, well kept
- **Whole.** Nose, ears and chin are there. A break belongs at the nose, the rim of an ear, a curl, seldom at the chin, and is different each time. Nothing is broken off a face that is carved for its sitter. The neck of a head ends in a break that runs up in the middle, in planes of 5 to 20 mm that meet in edges, with a dark old skin; fresh places glitter more. A splinter lies as the surface lies and runs out thin on its sides.
- **Colour of the stone:** L 82-89 and b 7-9 in the light on the cleanest skins (w08, w10, w11). Greek 500-300 BC golden, b 15-25, matt; Rome b 8-17, satin, some high polish from AD 120; 1450-1600 ivory, b 8-12, no marks of the ground; 1650-1900 white-grey, L 82, b 8.6, dust in the hollows and nothing else. In a museum's photograph half of a face lies under L 55-72 and only its highest tenth reaches 79-85: never as white as one remembers it. Alabaster grey-cream (`#a89886`) with soft clouds and a few amber veins.
- **Honest age:** a warm film in broad drifts, stronger on one side; fine brown specks that keep together; a few points of iron; dirt in drill holes; one to three nicks at the edges.

## Hair, dress and forms by time
- Attica before 470: rows of snail curls, a fillet, long tresses. Fifth and fourth century: soft masses with a few furrows; women combed to a knot, sakkos, melon furrows. Heads on stelai in a naiskos or on a plain grave stone, from the side.
- Rome: comma locks in tiers to about 110; close-cropped in the late Republic; drilled curls and combed beards 117-205; after 205 hair and beard only pecked with a point. Women by their emperor: nodus, waves with a nest of plaits, helmet waves. Heads made to be set in a figure, busts that grow longer from the collar bones (Augustus) to the arms (Antonines), a man alone or in a slab.
- 1430-1600: busts cut straight across the breast, low reliefs of boys and women from the side, medallions; pages' hair; gowns with a pleated front and a laced edge; caps with a turned brim, soft caps, stuffed rolls.
- 1600-1780: long hair and wigs in ropes, falling collars, ruffs as rows of eights, cravats with lace; a coat has two straight edges with buttons and holes, and no lapels.
- 1780-1914: ancient cloaks for most until about 1840; then coats with lapels, waistcoat, bow or long tie, women's bodices buttoned to the throat or with folds from the shoulders.
- Never: a brimmed hat (sculptors left it off), a readable inscription, anything on a base that could be read as a name.

## Tone, measured again (27 December 2026)
Faces of eleven real works: median L 50-75 (middle one 67), brightest tenth 73-89, darkest tenth 28-50; b* in the shadows 9-16.

## Sharpness, measured (28 December 2026)
Change of tone from pixel to pixel, all pictures brought to 1.48 px per mm, 98th percentile, L* per mm: drilled hair of the real busts 35-38, their cloak 20. What is missing in the hair is undercutting: a height field has no stone over a hollow, so no hole is as black as the drill's.

## Sources
1. Fine white marbles, grain .3-2.05 mm: https://pmc.ncbi.nlm.nih.gov/articles/PMC8595683/
2. Marbles of central Adriatic Italy, coarse pieces 3.25-4.30 mm: https://imeko.org/publications/tc4-Archaeo-2020/IMEKO-TC4-MetroArchaeo2020-075.pdf
3. Roman matron from Chersonesos, tools with widths (table 4), Paros lychnites: https://doi.org/10.1038/s40494-025-01975-6
4. Alabaster, hardness and care: https://en.wikipedia.org/wiki/Alabaster ; https://www.nps.gov/museum/publications/conserveogram/15-01.pdf (read as search extracts)
5. Wootton, Russell, Rockwell, Stoneworking tools and toolmarks, King's College London: http://www.artofmaking.ac.uk/content/essays/2-stoneworking-tools-and-toolmarks-w-wootton-b-russell-p-rockwell/
6. The same, Stoneworking techniques and processes: http://www.artofmaking.ac.uk/content/essays/3-stoneworking-techniques-and-processes-w-wootton-b-russell-p-rockwell/ (5 and 6 read in the Internet Archive)
7. Tracking Colour, Ny Carlsberg Glyptotek, a Roman portrait: https://www.trackingcolour.com/objects/129
8. Jensen, Marschner, Levoy, Hanrahan, A practical model for subsurface light transport, 2001, fig. 5: https://formaurbis.stanford.edu/papers/bssrdf/bssrdf.pdf
9. Oxalate skins on marble: https://www.ugr.es/~grupo179/pdf/Burgos%202016b.pdf (search extract; not read whole)
