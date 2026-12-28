# Gouache, the twentieth century

How a portrait in opaque matt body colour was made, what was measured on real sheets, and what our code does for each step: `engine/media-gouache.js` (the painter: pots, planes, coats, order), `engine/media-gouache-draw.js` (`SI.body.draw`: what is drawn over the coats, touch by touch) and `engine/media-gouache-brush.js` (his brush, `SI.body`). The works named here are in `docs/references/gouache.json`, their numbers in brackets.

A sheet is 300 to 470 mm wide, so it has 2.2 to 3.4 px to the millimetre: a hair of the brush is one or two pixels, the tooth of the board about one. dL means "L* darker or lighter than the place beside it".

**In one sentence.** Gouache is built: a few pots are mixed for each thing, whole shapes are laid in with them, flat and covering; the next pot goes over the first with an edge that is here hard and there scrubbed away on the tooth; only the last touches are drawn; and nothing shines.

## The real process, and ours

What there is to draw comes from the study (`SI.study`, docs/ENGINE.md): the things, the planes of light, which way the form runs, folds, hems, locks, the lines of this very face, fingers, beads. The painter finds nothing of that by himself.

| At the table | Measured on the works | In our code |
|---|---|---|
| **The board.** Hot-pressed paper or smooth board, for the paint makes the surface itself [6]; the Viennese on hard buff papers. | Paper L 87 to 91, C 8 to 14; Schiele's L 71 to 75, C 19 to 31 (browned or brown, not known). Islands of paper in a dry stroke .42 to .50 mm. | `K.tooth` of a board (14 µm) or wove paper (10 µm), `P.card`. The ranks of its grain (`gA`, `gB`) decide everywhere below where a half-dry brush leaves paint. |
| **The pots.** Gum, pigment, often chalk or barium white, and zinc white in most mixtures [1, 2, 3]. Far more pigment than the gum can wrap: air fills the gaps, so it dries matt, a step lighter, and the darks never go deep [4, 5]. Shade is another mixture, not the same one darker. | Flesh of 01: light `#caba8f`, half `#b8a986`, shade `#82745f`, deep `#746d5d`: C 24, 20, 13, 10, turning to a violet grey. A coat goes from L 47 to 32 and no further. Hair L 28 with lights at 52. Darkest 1 % of five works L 17 to 24. | `fleshPots`, `lipPots`, `clothPots`, `hairPots`: five pots each (DEEP, SHADE, HALF, LIGHT, TOP), in L\*a\*b\*. Every sheet has one of four kinds of flesh, `ochre`, `rose`, `hot`, `olive` (`medium.flesh`), which decides where the half tone and the shade turn to. Whites are warm in the light and violet or ochre in the shade, and drift less from cloud to cloud than colours do. A brown skin is lifted until its planes can be told and keeps its warmth. What a child wears stays 26 ΔE from its skin; no garment on a bare sheet lies nearer than 11 ΔE to the paper. Above chroma 54 a dyed cloth gives up more than half of what is over it: chalk and air take that. |
| **What he sees.** A handful of planes, not a gradation; their borders are short even curves. | Light into shade on a brow 5.9 mm wide in 01, 1.4 mm where a hard plane is meant (12). | `steps`: the tones of the study as one smooth field, folds pressed into it from their source (`pinch`: broad and dark at the root, a hard side of 1 mm and a soft one of 5 to 8, a lighter ridge beside it), panels a little darker towards their border (`rolled`). `SEE` cuts the field into planes: `plane_` says how flat they are, from the hand and the seed. Blood in cheeks, nose and ears, the grey of a beard and a warm band where light turns into shade belong to the pots, not to a filter. |
| **1 A thin warm lay-in** under all. It shows as a thread where two coats do not meet. | Red-brown thread .5 to 1.3 mm wide, 2 to 6 mm long, every 30 to 60 mm along the coat (01). | `coats` 1 and `Y.fill`. The outlines are made once, in `Y.borders`: which thing holds a place is a soft vote over ± 1.5 mm, so that no stair of the model is left, and a hand that wanders with periods of 27 and 8 mm sets the brush along it (`hand_`). A thread stays open only where a slow chance wants it, never on hair or a hidden head. |
| **2 The wall**, cut in round the figure in short crossing strokes, two or three neighbouring pots; then half dry. | Clouds of 10 to 30 mm, ± 3 L. No direction at all (runs .04). Contrast at .2, .4, .8, 1.6, 3.2, 6.4 mm: .50 .33 .26 .27 .34 .36. | `WALL` (five pots round one colour; the colour is one of eighteen, by the seed and by what parts well from head and coat; a loud blue or red has to be wanted, or everybody would sit before the same one), `Y.strokes` twice, a scumble that is warmer here and cooler there but as light as before. Ours: .44 .38 .31 .24 .25 .34, drift 1.7, runs .03. A view, a curtain or a room is painted by its own shapes with strokes that go along them (`along`); palms leaf by leaf. |
| **3 The body** of every thing, flat, with a flat brush of 10 to 15 mm. | Sweeps 35 to 80 mm. | Strokes 7 mm (flesh) to 10 mm (cloth) broad, 12 to 46 mm long, that begin and end, follow the form, stay on their own thing, and cover. |
| **4 The planes**, set beside each other with a smaller brush. | Dabs 3 to 7 by 7 to 13 mm on flesh (09). | Two smaller brushes (flesh 3 to 4.4 and 1.6 to 2.5 mm, cloth 4.4 to 6.4 and 2.2 to 3.4) are taken up only where a tone turns within their reach (`fine`), so the middle of a plane stays quiet. The way of the brush follows the border of the planes (`WAY`). Dabs are to be seen or fused: `P.dab`, 0 to 1, by the seed or `medium.dabs`. |
| **5 A half-dry scumble**, a lighter and a warmer pot, over the lit half. | Coat of 01: contrast .90 .95 1.0 1.25 1.45 1.37. | `Y.scumble` twice: the mixture of the place itself on the grains, which is what takes two planes over into each other; then a lighter one, dry, on cloth .34, flesh .16. No plane is dissolved point by point. The finest pigment sinks into the hollows of the board (`settle_`): that is the grain a scan shows. Ours, a brown coat: .43 .54 .71 .98 1.28 1.25; flesh .60 .75 .86 1.00 1.51 2.05 against .64 .63 .68 1.04 1.75 2.37 of 01. |
| **Folds and seams.** A tapering stroke of the next pot, hard in the valley, gone on the crest. Where cloth lies on cloth a soft dark seam. | 6 to 12 mm wide, 40 to 120 long, three to seven to a sleeve, each springing from the armhole or the elbow; dL 11 to 13. A lapel's edge 2.3 mm from light to dark. | `chosen` takes few: one end has to lie at a seam, at the border of the cloth, at a button, at another fold or in the crook of an arm; two side by side within 12 mm become one broader; six to a sleeve and five to a front at most (four and three on white and in the flat hand). Each is a wedge 5 to 12 mm broad and never broader than a quarter of its length, full over its first fifth, then lost. `D.folds` adds one soft dry stroke in its first half and nothing on white. Round a button the cloth is quiet, and a hollow that touches no border is no fold (`whole`). `D.edges` lays a soft shade where cloth lies on cloth, always darker than what is there; where a garment only laps over itself it gets no line. The end of a sleeve is voted for over a finger's breadth, so it is a band (`cuffs`). Clothes in a lap that the model pulls smooth get two or three creases over each thigh. A head wrap lies in four to six turns, each with a hard edge and its shade on the one before, and its end is tucked in (`wound`). |
| **Patterns** touched in by hand, larger and sparser than the stuff, over the dry coat. | Leaves 1.3 to 2 by 2 to 3 mm, stems 1.1 by 8 to 12; ribs of a tie .8 mm wide, 2.2 apart (01, 11). Weave is not painted. | `D.motifs`: every coloured spot of a figured cloth is a figure with a place, a way and a size; the base goes over the whole cloth, spots larger than a hand's breadth are fields, and each figure lies on the field that surrounds it. `D.patterns` sets each down in one to five strokes of its own pot, taking light and shade from the cloth below. Plain weaves get nothing. Fur, lace, ruffs, frills and fringes stroke by stroke (`D.dress`). |
| **Hair** in one mass with a broad light, the outline made by the ends of strokes. | Strokes 3 to 6 by 20 to 60 mm, ends 2 to 5 mm; coils as dabs of 3 to 5 mm. | `D.hair`: the mass in two or three planes, then 14 to 34 locks with a flat brush whose hairs leave tracks, some darks between them, a few dry touches over the forehead. Coils are pokes of 2 to 4 mm that hang together with the mass. Not one single hair. |
| **The likeness**, last: shapes of the darker pot, then three to six accents with the point. | .5 to 1.5 mm, violet-brown L 28 to 34, never black, never all round. Shade of the nose 2 to 4 mm wide, lost at one end. | `D.face`. Nose, sockets, cheeks and jaw have no line at all: they are planes with a soft side. The eye is one soft shape in which white, iris and the shade of the lid go into each other; the white is no lighter than the lit cheek; the lid is a stroke that swells; one eye may have a light, the one nearer to the lamp, or none. A brow is a rubbed mass with five to nine dabs of unlike length in it. The coats know of no lips: they are cut in once more when the flesh lies, wet and with a full brush, with clean flesh for a finger's breadth round them (`mouth`), a little inside the outline of the study; the lower one is always paler than the upper; the parting swells from .7 to 1.5 mm, the corners are closed with one accent each, and the shade under the lip is a touch by itself. The flat hand alone keeps lines, 1 to 2 mm thick and uneven, and of the wing of the nose only its foot. |
| **Beads, buttons, rings.** | A row of beads is a dark stroke with touches on it (08). | Beadwork (bands, belts, collars) is laid touch by touch: each touch of 2 to 2.5 mm has the one colour of the place where it was set down, some are too dark, and the ground shows between them (`SEE`, `touch_`). Feathers that stand up are painted one by one: quill, slanting touches on both sides, a dark between two, ragged ends (`D.plumes`). `D.trims`: under each string one dark stroke, on it a touch for each lit bead and a light on some; a button is its body, at least ten steps of lightness from its coat, one dark crescent and one light, and none shows through a tie. The ring in an ear that is turned away is left out (`P.gone`). |

**Paint and marks on the skin** (`skinArt`) lie after all strokes on flesh, cloth and hair and before beads and features: over the modelling, under the necklace. Kohl is drawn with the lid.

## Four hands

`spec.medium.hand`, else by year, skin, ground and seed:

- `solid` (01, 07; the usual one): closed to the edge, planes scumbled into each other or set as dabs, 372 to 430 mm.
- `flat` (06, posters and plates, 1910 to 1965): one pot for light and one for shade, each border a clean curve that is dragged with the pot between the two here and there, strokes of a flat brush 7 to 10 mm broad that stay to be seen (± 2 L from one to the next, a little warmer or cooler, a darker lip at the flank), a pink and grey mottle over them, no scrap of shade that touches nothing, a thread of the board .3 to .5 mm wide and as long as a finger's breadth between shapes, a thick brown line; 400 to 470 mm.
- `loose` (02, 09): the figure alone on the bare sheet. A wash of each pot (`Y.wash`: nearly even, its rim a little darker, as pools dry [8]), over it broad wet strokes. Towards the foot the hand pulls down and every stroke leaves off by itself, dry; 330 to 420 mm.
- `drawn` (03, 04, 05; Central Europe, 1908 to 1925): hair and one garment painted; the flesh is the sheet under a breath of pale body colour, with green in the shade, ochre on the turning and red where the blood is, rubbed on with a brush so empty that only the grains of the sheet take it, and a few small marks over it that go round the head as the hand goes round an egg (`D.flesh`); black chalk on the tooth, 1.5 to 2.2 mm, pressed at the turns and light on the long ways, said twice where the hand was not sure (`D.chalk`). A brown skin is given its own tone first, never left white; by chance this hand is not chosen for it. 300 to 350 mm.

`study` is the solid hand with a brown and a white. `planes` still works and is one of the first two. A hidden face is always `solid`: the head is one dark mass of three or four quiet planes, the hair the darkest and an ear just told, that ends at the collar, before a wall that is made a little darker.

Other options: `dabs` 0..1 (fused to visible), `flesh` (above), `mm`, `ground: '#hex'` (the wall), `paper: '#hex'`, `edge` ruled (a tape drawn off, with two or three leaks), brush, full, bare; `chroma`; `line` 0..1.

## The brush

`TOUCH` in `media-gouache-brush.js` is one mark, in millimetres: tracks of hair .62 mm apart, paint that runs out along the stroke, a grip on the tooth that grows as it does, a round start and a ragged end, a lip of paint .3 mm inside the flank. `Y.strokes` sows it over the sheet on the card, 0.1 to 0.2 million seats a coat of which those outside their thing fall away before anything is painted; `Y.pulls` and `Y.flats` are strokes and shapes a hand decides one by one. A stroke ends where its thing, its plane or a border of colour such as that of the lips ends. `P.dab` (one number for a sheet, 0 fused to 1 dabs) sets how far two tones are scrubbed together, `P.marks` how much the bristles, the grip on the grain and the pigment in the hollows show.

There is no gloss: the light is that of a copy stand and relief changes L by less than half a step.

What it costs: one look at the finished sheet from the processor, none on the way. Four sitters, second round, before and after the third state, measured in turn on a very busy Mac (load 27 to 40): 2.46 and 2.63 processor seconds a picture before, 2.32 and 2.49 after; on the clock 1.75 and 1.89 s before, 1.66 and 1.82 s after. This medium alone takes .51 to .53 s of that (.53 before), and all but 30 to 45 ms of it is the study, which every style shares. Before and after the third look, the same four in the same way (load 37): 2.61 and 2.45 processor seconds, 1.82 and 1.69 s on the clock; the medium alone was not measured again.

## The state of keeping

What happens to them: flaking where the film was thick, pale specks and scratches in dark coats (06, 07), a crease with white cracks (08), foxing (02), ghosts of old mounts (04); groundwood boards brown and get brittle [2]; pinks, magentas and some blues fade first [3]. Ours is a sheet that was kept in the dark: lips and violets at full strength, whites L 88 to 93, a board a trace yellower than new, soft corners, a few specks. No loss, no crackle (none of the twelve has any), no yellowed varnish: gouache had none.

## What our first maker did wrong

Its sheets before 1932 were mostly chalk drawings on brown paper. Cloth was the weave of the model, thread by thread, with pale bars strewn over it. The wall was a comb of hairs of one way (runs .74). Flesh was a smooth shading with strokes at 45° across it, and round lids, nose and collar went a thin navy line. Transparency was a fixed number, so paint looked like glass.

What did *not* work on the way: smooth noise for a wash (smoke; it dries nearly even); a colour chosen for every stroke by itself on patterned cloth (camouflage); every fold the study finds (combs and claws); strokes that end exactly at their plane (cut paper on a screen) and planes parted by noise alone (a coastline): only when the tooth itself decides where the edge breaks does it look rubbed.

## What a judge found on 28 December 2026, and where it came from

- *A lit 3D head with symbols on it.* Every line the study finds had been drawn. Now nose, sockets, cheeks and jaw are planes only, and the flat hand alone keeps contours.
- *Flesh like a coastline.* Each pixel chose its pot by a noise. Now a pot's border is a smooth curve through the field of tones; what breaks it is the end of a stroke or the grain of the board.
- *Folds like pasted leaves.* They were strokes laid over a finished coat. Now they are in the field of tones before the first coat, so every later brush follows them; the hard side is reckoned from the middle of a place to the valley and shows no stairs.
- *Outlines like stairs.* Each coat cut the model's own mask in its own way. Now there is one map of borders (`P.edge`), voted for smoothly, for all of them.
- *Prints with halos.* A figure was set on the commonest colour of the cloth although it lay in another. Now it lies on whatever surrounds it.
- *A foot like teeth.* All strokes ended on one wavy line. Now each has a foot of its own and is pulled down.
- *Smoke on the wall.* Clouds changed lightness with the hue, which on red and blue walls is much. Now a scumble keeps the lightness and changes the hue.

Third look, the same day:

- *A render with grain over it* (somebody in shorts, with beadwork and a feather). The light in the lap went over from pot to pot like breath: such cloth is now cut into firm planes, with creases. The pale red lines in it were seams drawn in one fixed pot, which in a hollow is lighter than what is there. The rings round the beads were the net between them, filled in as a field.
- *Vector faces* in the flat hand. The strokes were there, but a last scumble covered three quarters of them, and they differed by a quarter of a step of lightness. Now the scumble takes half and the strokes differ.
- *Scratches on cloth.* They were folds of the study that begin and end nowhere, folds of a garment over itself drawn as edges, and dry strokes over both. The last of them, on a white blouse and a grey coat, were strokes begun in a small shade that ran out over the light: everywhere but on the wall, light may now be drawn over shade and never the other way.
- *A dirty moustache.* Strokes that began in the upper lip ran out dry over the flesh. Lips are now set in after the coats.
- *Nubs at the same places of the taped border*: the noise there did not know the sheet. It does now, and they are lower and of unlike length.

## What is still not right

- The likeness is the study's: eyes sit a little too evenly, and all faces have the same calm. Spilliaert presses and distorts; nobody here does.
- Cloth in general is a little too quiet now: of the folds the study offers few hang on something that can be seen, and a sleeve of 01 has three or four broad ones where ours sometimes has one.
- Dark cloth is quieter than that of 01: .4 to .8 against 1.0 to 1.4 between 1.6 and 6 mm on a navy coat, though a brown one comes near.
- Crumbs of the study that are part of the dress (a lapel's lining, lace at a throat) become blots of black chalk in the drawn hand.
- The pale rims that a poster leaves between two shapes are of one breadth more often than in 06.
- Locks: the study gives their middle, not their thinnest ends, so long hair ends a little blunt. Locks over a forehead part in points.
- The head wrap's turns are ours, not the cloth's: the figures on it do not bend with them.
- Nobody twists or sprawls as Schiele's people do; that is the pose.
- No gouache of a dark-skinned sitter that is free to look at was found, and none after 1937. The dark pots rest on Corinth's shaded flesh (09), Malevich's planes (12) and on what pigments do.
- Nobody has published how thick such a film is; 20 to 60 µm is a guess from its look.

## Sources

1. Makers on what is in their gouache, gathered by J. Gurney: https://gurneyjourney.blogspot.com/2015/06/gouache-ingredients-info-from.html
2. R. Capua, The Metropolitan Museum (read in an extract only): https://www.metmuseum.org/perspectives/the-gilliron-paintings-on-paper-from-a-conservation-perspective
3. Pigments in the gouaches Matisse used, Heritage 2021: https://www.mdpi.com/2571-9408/4/4/231
4. Pigment volume and colour, Golden, Just Paint: https://justpaint.org/pigment-volume-concentration-and-its-role-in-color/ ; Journal of the American Institute for Conservation 32: https://cool.culturalheritage.org/jaic/articles/jaic32-01-001_2.html
5. J. Gurney, Five Problems with Gouache: https://www.internationalartist.com/issues/144/Five-Problems-with-Gouache
6. Gouache and bodycolor, Handprint (a mirror): https://bertverhees.github.io/pigmt7.html
7. Schiele's black chalk, brush and opaque colour on Japan vellum (read in an extract only): https://prensa.guggenheim-bilbao.eus/en/?p=1681
8. How drops dry on watercolour paper: https://arxiv.org/abs/1909.09098
9. From Mayer, The Painter's Craft: https://noteaccess.com/MATERIALS/Gouache.htm
