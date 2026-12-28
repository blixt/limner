# media-early: how portraits were made 1450–1840, and how they look when scanned today

Status tags: **[M]** measured by me on the scans in `refs/media-early/`; **[S]** seen in those scans; **[T]** stated by a cited source; **[I]** inference; **[E]** estimate from general pigment knowledge, neither measured nor sourced here.
Method: 38 scans, converted through their embedded colour profile (eight are Adobe RGB; skipping that step makes them look falsely dull), CIELAB D65, hand-placed sample boxes checked on overlays. Colours are medians, sRGB. "Face" = hairline to chin. p1/p50/p99 = 1st/50th/99th percentile over the picture area.
**Second reading (conservator, 23 Dec 2026).** 35 of the 38 scans re-measured with fresh boxes: tone, chroma and skin values hold to within 3 units. Corrected in place: woodcut and engraving line counts, oil highlight range, blue ceiling, the Norwegian silhouette claim, farmers in oil, and the Norway gap. New scans are in `refs/media-check/` (`SOURCES.tsv`).
Caution: museum exposure varies (Cranach and Kitscher are photographed dark, whites only L\* 54–60). The Swedish provincial oils were photographed framed, some with lamp glare. Use ranges, not single values.

## 1. Why coloured versions look modern: hard limits

| Medium (n) | Darkest: L\* p1, hex | Mid L\* p50 | Lightest: L\* p99, hex | Background | Skin C\* median / max p95 | Cloth C\* (strongest seen, p95) |
|---|---|---|---|---|---|---|
| Panel c.1490–1545 (5) | 1–6, `#050304`–`#131211` | 11–15 (48 with gold ground) | 60–79, `#A39488`–`#E0C5AE` | azurite-type blue `#679693`; mauve-brown wall `#4C3E3A`; near-black green `#191D16`, `#242815` | 13–31 / 38 | black 0–2; red `#572721` 37 |
| Coloured woodcut (1) | 29, `#4B403E` | 77 | 88, `#EDDCC5` | bare paper `#DDCCB4` | paper plus thin pink | red `#AE624A` 49; ground wash `#E2B190` 32 |
| Woodcut, uncoloured (1) | 3, `#0B0300` | 76 | 98 | paper `#D9CDB1` | – | – |
| Engraving 1593–1757 (3) | 15–22, `#24231C`–`#35302E` | 44–50 | 82–89, `#DBCDC1`–`#E9E0D8` | line tint, see §4 | all ink 3–7 | – |
| Oil 1610–1690 (5) | 1–7, `#020203`–`#161513` | 9–18 | 55–81, `#B78B63`–`#D8C8AE` | `#25201A` `#191406` `#2E2211` `#27241B` `#211C19` `#2F2F35` (L\* 7–19) | 11–40 / 44 | red `#642118` 47; black `#080B01`–`#24231D` |
| Oil 1700–1770 (6) | 2–17, `#070600`–`#31220E` | 16–52 | 66–90, `#B6B08D`–`#F1E5CD` | `#4A433D` `#2E2B25` `#191406` `#3A362D` `#535745`; sky `#5C5646` | 11–45 / 51 | ochre `#926131` 51; red drape `#662E13` 44; blue `#46503F`, `#57564D` ≤19 |
| Pastel 1750–1792 (5) | **19–27**, `#342820`–`#413E3A` | 45–64 | 76–84, `#C9BCA8`–`#EACAB6` | `#786F62`→`#807D69`, `#736F66`, `#767067`, `#574731`; sky `#8E9A96`→`#AFB8AD` | 13–33 / 38 | blue `#576E84` `#495D72` `#3F4860` ≤26 |
| Miniature on ivory (4) | 5–43 | 26–74 | 74–88, `#C5B8AF`–`#E4DFC3` | `#B8B5A0`, `#3C342C`, `#758B95` | **4–13** / 18 | brown `#432B1E` 21; blue-grey `#56666D` 16 |
| Silhouette (4) | 0–19, `#010003`–`#2F2E32` | – | paper 85–95 | `#EDE4D3` `#D6D5CF` `#E1D3C0` `#F8F1E8` | – | 0–3 |
| Red chalk (1) | 41, `#77503B` | 83 | 91 | paper `#EED2B3` | as paper | hatched tone `#C19E85` |
| Pencil and watercolour 1800–32 (2) | 15–34, `#28211E`–`#52493F` | 78–83 | 86–93 | paper `#E0C8A5` (toned), `#ECE4D5` (clean) | 18–26 / 34 | coat `#685D50` 10; fur 40 |
| Folk painting on cloth (1) | 27, `#413B24` | 67 | 76, `#C9BD8B` | `#BEB07C` | 31 / 35 | red `#994317` 59; yellow `#B7AD54` 51; blue `#869A8F` 17 |

Rules that follow **[I from M]**
1. Never emit pure black or white. Oil whites (linen) are `#D0C5B2`, `#C2B094`, `#BCAC9A`, `#B5A88E`; under old varnish `#988F6C`.
2. Blue cloth is the usual giveaway: C\* 3–17 median; the strongest 5 % of blue pixels reach 10–14 in oil, 22–27 in pastel, 14 in miniature, never more. An 18th-century blue coat reads as blue-black `#1D2024`, or as `#46503F` under yellow varnish.
3. Red reaches C\* 45–50 only in its lights; its body sits at L\* 21–26.
4. Tonal shares measured in oil: 1600s, 59–86 % of the area below L\* 20 and 2–20 % above L\* 50. Dark-ground 1700s, 48–78 % below L\* 25 and 6–10 % above L\* 50. Light female type (`oil18_5`, `_6`): 8–12 % below L\* 25 and 41–49 % above L\* 50.
5. Pastel, chalk and pencil never go black. Oil almost always does.

## 2. Pigments by date

Masstone/tint hexes are **[E]** starting points, before ageing. In-picture values are in §1.

| Pigment | Masstone / tint with white | Use |
|---|---|---|
| Lead white | `#F3F0E6` | all oil, panel; the dominant pigment by weight |
| Chalk, gypsum | `#F2EEE2` | grounds, folk paint, pastel filler |
| Bone/lamp black | `#1C1A19` / `#8B8987` | drapery (one c.1660 portrait used both **[T5]**) |
| Yellow ochre | `#B98A3E` / `#DEC79A` | all |
| Red ochre | `#8F4028` / `#CC9A86` | grounds, cheeks, drapery |
| Umber | `#4A3828` / `#A3958A` | shadows, backgrounds |
| Vermilion | `#C23B27` / `#E09A8A` | flesh: white plus *a little* vermilion, black in shadows **[T1]** |
| Red lead | `#D9582B` / `#EBAA8A` | primings, folk painting |
| Cochineal/madder lake | `#7E1F2E` / `#C98A92` | glazes, cheeks; fades, especially in thin layers **[T8]** |
| Lead-tin yellow | `#E3C95A` | to about 1700 **[T6]**; chains and braid as raised dots **[T1]** |
| Naples yellow | `#E0C070` | mainly 18th c. **[E]** |
| Azurite | `#3E6E8E` / `#8FB0BC` | 16th-c. blue grounds; younger Cranach preferred smalt **[T1b]** |
| Smalt | `#5A6484` / `#A2A6B0` | 1550–1720; often greyed now **[E]** |
| Verdigris | `#2F6B4E` | curtains and green grounds, opaque underlayer plus clear glaze **[T1]** |
| Prussian blue | `#1C2F45` / `#7E95A6` | invented Berlin c.1704–10, spreading by the 1720s **[T7]**. **Do not use before c.1715; for provincial Scandinavia c.1725 is safer [I]** |
| Indigo/woad | `#28344A` / `#8692A0` | folk hangings, blue paper |
| Orpiment | `#D9B03A` | very common in south Swedish hangings, 1700s–1800s **[T3]** |
| Emerald green | `#4F9A6C` | 19th-c. hangings only **[T3]** |

Provincial shopping basket, Hälsingland decorative painter, 1839 **[T4]**: linseed oil 7.85 l, lead white 8.5 kg, red lead 850 g, litharge-type yellow 425 g, Prussian blue 210 g, vermilion 40 g. His mixes: blue = Prussian + lead white + chalk; orange-red = red lead + vermilion + lead white; border red = red ochre. Vermilion is precious: a rural picture should be ochre-red or red-lead orange, not scarlet.

Miniature painters in Sweden had a printed guide from 1680 with thirty painted samples (including ultramarine, vermilion and an insect carmine), bound in gum arabic on vellum or ivory **[T2]**.

## 3. Paint on panel and canvas

### Panel, c.1450–1600
- **Support:** oak in the Low Countries; beech or alder around Cranach. White chalk-glue ground; Cranach's pair shows no priming, thin flesh, linseed oil **[T1]**; other Cranach works do have a pinkish lead-white/red-lead imprimatura **[T1b]**.
- **Flesh:** almost shadowless pink. Kitscher 1545: forehead `#967B70`, cheek `#9D7A70`; Luther 1532: lit `#BB7E62`, jaw `#685142`. Modelling by smooth blends, then **drawn lines**: grey-brown contours at nose, lid and lip, and single hairs. Fine parallel grey hatching at temple and cheek **[S]**.
- **Edges:** crisp all round. A flat ground meets the head with a slight halo of a different blue. Clothing is a near-flat black (`#121312`, C\* 0) with folds only 3–6 L\* lighter; blackwork and chains carry the detail.
- **Inscription:** small roman capitals, muted gold-brown on the wall colour, low contrast.
- **Light:** soft, frontal; face range 15–20 L\*.

### Oil, 1600–1700
- **Ground:** coloured grounds became normal in the 17th c.: grey, beige, brown, red. Dutch canvases of the 1630s are typically opaque grey over red earth; single brown or grey-brown from about 1640 **[T9]**. English c.1660–70 examples: chalk ground with salmon or pale-pink priming **[T5, T6]**. No analysed Swedish or Norwegian portrait ground found. **[I]** use brown `#5A4632` or grey-over-red `#8A8078` on `#7A4630`.
- The ground does work: left bare as the half-shadow in hair, eye sockets, jaw and black cloth **[T9]**. Render shadow as *thin and warm*, light as *thick and opaque*.
- **Flesh:** lit `#CFA98A`, cheek `#BF9576`, shadow `#583717` (39 L\* drop, hue turning orange-brown, not grey). Provincial c.1650: forehead `#CB9E74`, cheek `#C17D4F`, shadow side `#9A724D`.
- **Light:** one high source from the viewer's left in nearly every sitter viewed; nose shadow falls to the right; far cheek 8–39 L\* darker. Cranach's Luther is the exception, lit from the right.
- **Background:** L\* 7–19, slightly lighter on the shadow side, often a painted oval "stone window" with corners only 2–4 L\* away from the field **[S]**.
- **Linen:** ruff pleats are separate loaded strokes, cream lights `#D8C8AE`, grey-brown gaps. Lace is dabbed white over grey, never drawn thread by thread.

### Oil, 1700–1770, provincial Swedish and Norwegian
Best stylistic targets: `oil18_1`, `_2`, `_3_arenius`, `_5`.
- Three readable steps in the face: lit plane, warm cheek, brown shadow; sharp white tick on the nose ridge and one dot in each eye. Large almond eyes, heavy lid line, small closed mouth, stiff neck, sloping shoulders **[S]**.
- Men are ruddy: cheek `#E69665` (C\* 45) against forehead `#E8C4A9`. Women are chalk-white: `#F2E7CE`, cheek `#F1D5AF`, lips orange-pink, green-grey half-shadow.
- Wigs: brown-grey mass, then loose curved light strokes, soft outer edge. Cloth: dark body colour with long wet chalk-blue or cream highlight strokes, wide at the fold crest and tapering; no weave drawn.
- Background brown-olive `#2E2B25`–`#4A433D` with a lighter patch beside the face, or dull storm sky; stock props are a red-brown curtain and a stone ledge.
- Norway: Aadnes (active c.1760–91) painted mainly clergy and officials; soft brushwork in 1760, dry and hard c.1770, freer and with a unifying **greyish tone** later; strongest on dress ornament **[T10]**.
- Actual farmers rarely sat in oil **[I]**. Documented exceptions: Speakers of the Peasant Estate (Nationalmuseum 15736, 16098), a Danish old sailor of 1741 (SMK KMS3597), and **a Norwegian farmer painted by a country painter, inscribed 1810** (Glomdal, `no_farmer_1810`) **[S, T16]**. That last one is the best model for a rural sitter: flat red-brown ground `#5C2104`, hard symmetrical lids, a dark outline round the iris, orange lips and rouge, slab-like coat folds, bumpy canvas with white flecks where paint has rubbed off the thread tops.
- Its catalogue calls the coat *grey* and the waistcoat *blue and white checked*; the scan shows them beige `#99774A` and grey-green `#A8A589`. That is what old varnish (and a warm photograph) does to grey and blue. Its skin C\* of 34–66 is inflated the same way: do not copy it above 40.
- **Trap:** a Norwegian oil of a farmer in profile with a grey wig (`no_farmer_profile_oil`) looks 18th-century but its record says it was painted *after a silhouette* by a later artist **[T17]**. It proves that a farmer had a silhouette, not that he had an oil.

### Ageing of a well-kept painting
| Trait | Value |
|---|---|
| Varnish, light (cleaned long ago) | multiply linear RGB by about 0.90 × (1.00, 0.91, 0.77) |
| Varnish, old | about 0.75 × (1.00, 0.89, 0.50). Derived by comparing measured linen with fresh lead white, so shading is mixed in **[I]**. Default to light; keep old for 1 in 5 |
| Panel cracks, c.1490 | closed polygon net, about **38 cells per face height** (2.7 mm), line ΔL\* 4 median, 12 max **[M]** |
| Panel cracks, 1545 | right-angled brickwork, about **35 per face height**, ΔL\* 2 median, 5 max: barely visible |
| Fine oak panel, 1635 | effectively none visible |
| Canvas, c.1610 | faint mostly horizontal cracks, 18–24 per face height, ΔL\* 1.6 |
| Canvas, Swedish c.1720–37 | islands 4–5 % of face height (about 20–25 per face, counted by eye), ΔL\* 7 median, 12 max on the clear cracks, plus 3–6 long curved cracks crossing the cheek |
| Crack width | 1/130–1/300 of face height: a 1 px line at 20–50 % opacity when the face is 300 px |
| Danish crack type | orthogonal with jagged lines on chalk-rich grounds and dense canvas; French/Swiss lead-white grounds give diagonal cracks in larger islands **[T11]**. Use the orthogonal kind for Norway, Sweden, Faroes **[I]** |
| Where cracks show | light, lead-white areas and midtones; in darks they are near-invisible or a faint grey net |
| Norway, measured later | four portraits 1725–1832: L\* 1/50/99 = 1–8 / 9–24 / 56–91, C95 17–29, so the Swedish limits hold **[M]** |
| Weave | plain linen 12 × 12 to 16 × 16 threads/cm² **[T5, T6]**, i.e. 145–290 threads per life-size face. At screen size it is a horizontal-biased grain, L\* sd 1.2 (clean scan) to 3–4 (raking light), **not** a visible grid |
| Losses | a few white pinpricks (3–10), rubbed edges where the frame sat, occasional stretcher line 2–4 cm in |

Never apply one crack texture evenly over face, coat and background; that reads as a filter.

## 4. Prints

**Woodcut, c.1500–1600 [M, S].** Lines swell from a pointed tip to a thick root and curve round the form. Cranach-workshop-style portrait c.1547: shading at the temple **45–57 lines per face height** (about 2/mm; recounted, pitch 4.5–6 px on a 257 px face), line about 1/150 of face height, contours 1/60. One direction only on faces; cross-hatching is confined to cast shadows. Lit cheek is empty paper. Ink covers about a third of the face region. Ink edges are slightly squeezed, with pinhole gaps in solids; block border broken in places.
Hand colour: flat transparent washes that miss the line by 1–2 % of face height, pooled at the edges, streaky in broad areas; pink on cheek and lip only. Palette of about five: orange-red, yellow, brown-violet, dull green, grey-blue. Text in blackletter above, printer's line below.

**Engraving, c.1580–1760 [M].** German provincial-style plate 1757 (sheet 18.1 × 10.3 cm, face 19 mm): background grid at **0° and 90°, 47–50 lines per face height in both directions** (Fourier peak 4.1–4.3 px on a 200 px face); flesh rows **55–65 lines per face height** at 30–40° and 155°; dark drapery two sets crossing at about 42°. Flesh recipe: bare paper → rows of dots and short dashes → single curved lines following the form → second set crossing at 30–45° in shadow. Lines swell and taper; darkness comes from thicker lines, not closer ones. Hair is bundles of parallel S-curves.
Conventions: oval frame with lettering or stone niche, plinth with Latin or German verse, artist's names tiny at the lower corners.
Sheet: ink `#24231C`–`#35302E`; paper `#E9E0D8` (clean) to `#D3C1B0` (toned). Margins outside the plate mark, where they survive, are small: 2–3 % of the sheet **[M from recorded sizes]**. Many are trimmed to the mark and tipped to another sheet, so omit the plate mark half the time. If shown: a 1–2 px bevel, 3–5 L\*, slight rounding at corners, plate tone inside.
**Resolution warning:** below about 220 px face height these line counts alias. Drop to fewer lines or render as continuous tone; never draw a coarse "engraving filter".

## 5. Drawings, pastel, watercolour

**Red chalk (18th c.) [M, S].** Paper toned `#E8CDB1`–`#EED2B3`; chalk light `#C19E85`, dark `#77503B`. Grain of the laid paper shows through every mass as a fine grid. Background: open parallel strokes, 13–35 per face height, rising left to right at 14–45°, denser on the shadow side. Face stumped lightly, then short strokes; bare paper is the highlight. No outline on the lit side.

**Pastel, 1750–1800.** Support: blue (indigo-dyed) paper, commonly glued to canvas on a strainer **[T12]**; one Danish sheet is on brown laid paper. Coverage is full, so blue paper is not seen as blue, only as cool half-tones. Matte, no gloss, no cracks, no black. Lundberg-type face: forehead `#EDBCA3`, cheek **`#EBA48E`** (round rouge patch, soft all round), shadow `#845A47`. Skin blended smooth; hair, lace and lips drawn on top with crisp dry strokes; lace is a wavy cream line with short radiating ticks, coat showing between. Background: grey-olive gradient, lighter beside the shadow cheek. Ageing: tiny dark specks (10–30), slight rubbed or mottled patches showing dull underlayer (`pastel4` is a poor example, `pastel3` a good one), a dusty edge under the frame. Keep the cheeks: a warmer cheek is visible in all five.

**Miniature on ivory (from soon after 1700).** Ovals 84 × 67 and 88 × 71 mm; face about 22 mm = **25 % of oval height**. Skin is transparent wash over bare ivory, so it is *pale and nearly colourless*: `#CDC1A9`, `#CBC0AC`, `#BEB09C`; colour only on lips, cheek and eye corners. Fine stipple and hatching; blue-grey half-shadows; coat and dark ground in opaque gouache-like strokes. Pale grounds hatched diagonally in blue-green-grey `#B8B5A0`. Stipple over bare ivory with opaque paint for clothes and ground is the documented method **[T15]**. Ageing: pinks probably faded **[I]**, faint vertical ivory grain and dust under the glass **[S]**. Frame: thin gold rim, stamped gilt oval, or black turned-wood square with brass inner ring.

**Pencil and wash, 1790–1840 [M, S].** Sheet 17.4 × 14 cm; face 32 mm. Pencil and grey wash everywhere, colour concentrated in the face: fine parallel red-brown and blue-grey strokes; hair as separate pencil lines; coat one flat grey-brown wash `#685D50` with two or three darker folds; the sketch fades out below the chest. Drawn oval or ruled border. Paper toned `#E0C8A5` with a darker line where an old mount sat, or clean `#ECE4D5`. Iron-gall inscriptions brown to about `#5B4530` **[E]**.

**Folk painting on cloth or paper (Småland, Blekinge, Halland; peak c.1750–1850).** Reused linen primed with flour glue, pigments in egg with a touch of flour, figures from templates **[T3]**; paper increasingly in the 1800s, and mass production 1850–70 **[T3b]**. Look: profile or frontal stock figure, thin black contour (about 1/40 of face height), flat colour with one lighter and one darker hatch, no cast shadow, tan ground `#BEB07C`, curling flowers, rhymed text band. Matte, creased, water-stained. These are narrative hangings, **not likenesses**; use only as a conscious stylisation.

## 6. Silhouettes, c.1775–1840

- Made from the 1760s–70s, very popular in the 1780s, fading after about 1810, revived in the 1830s **[T13]**. The Norwegian encyclopedia (snl.no/silhuett) says cutting was widespread *in general* in the later 1700s and early 1800s, whole families included, that it was far cheaper than ordinary portraits, that German cutters set the tone in Norway (one until about 1827), and that many women cut them at home. A record of a farmer near Mjøsa portrayed by silhouette exists **[T17]**. The most credible medium for ordinary people **[I]**.
- **Size:** bust 5.5–7 cm on sheets 11–14 cm tall **[M from recorded sizes]**.
- **Black:** matte `#2B2B2F`, L\* 18 (cut paper), or denser `#010003`–`#151518` (ink/soot), with faint brush streaks, small scuffs and white pinpricks. Not uniform digital black.
- **Edge:** scissor-cut with slight facets, plus a 1 px shadow where the paper lifts. The bust ends in a scooped curve with a point, often two arcs meeting.
- **Detail by cutting:** pigtail bow, frill as scallops or a row of tiny holes, eyelash. Hollow-cut type: light sheet cut out over black, with hair wisps, lashes and frill added in thin ink lines.
- **Mount:** cream wove or laid paper; German sheets c.1784–1834 have the cut figure pasted into an *etched* printed oval frame with bows, garland and blank name tablet (plate 20.7 × 13.2 cm), blue-grey paper `#D6D5CF`.
- **Gilding ("bronzing"):** mainly after 1800; shell gold in thin lines on hair, collar and folds, face left plain black **[T13, T14]**. Pre-blackened stock paper only from about 1826 **[T14]**; decoration is commoner after 1840 **[T13]**. **[I]** use in at most 1 in 6, after 1805.
- **Ageing:** L\* 91 paper, one or two tan stains (ΔL\* 1–2, C\* +3–8), 2–6 small rust spots, glue shadow, soft corner wear.

## 7. Paper ageing, all works on paper [M]
Well-kept sheets: L\* 82–95, C\* 5–15, b\* +5 to +15, a\* 0 to +5. Red chalk and pencil sheets reach C\* 20. Fibre grain sd 0.7–1.9 L\* (3.0 on one rough sheet); broad toning sd 0.3–1.5 L\*. Foxing in good sheets is a handful of pale spots 0.2–0.5 % of sheet height, not a scatter of brown dots; automated counts were unreliable, so this is by eye. Edges 1–3 L\* darker over the outer 1–2 %.

## 8. Fading
Red lakes and organic yellows fade; thin layers faster than thick; madder is among the most stable; loss shows as flattened modelling in reds and as bluish foliage **[T8]**. For a well-preserved piece **[I]**: lake glazes −15 to −25 % chroma, organic yellow −30 to −50 %, vermilion, ochres and Prussian blue nearly unchanged.

## 9. Sources
Texts
- T1 National Gallery, Cranach pair: https://www.nationalgallery.org.uk/media/16339/cranach-catalogue-johann_steadfast_freidrich_magnanimous.pdf · T1b Cranach Digital Archive, search extracts only: https://lucascranach.org/en/PRIVATE_NONE-P315/
- T2 https://www.nationalmuseum.se/en/pigments-used-in-early-modern-portrait-miniature-painting-in-sweden
- T3 https://phys.org/news/2012-11-wall-toxic-substances.html · T3b https://journals.uio.no/museolog/article/view/3265
- T4 https://journals.lub.lu.se/rig/article/download/19887/17961/62256
- T5 https://tate.org.uk/about-us/projects/tudor-stuart-technical-research/entries/portrait-unknown-man-c1660 · T6 https://www.tate.org.uk/about-us/projects/tudor-stuart-technical-research/entries/portrait-man-c1670 (lead-tin yellow end date: a sister entry, search extract)
- T7 https://en.wikipedia.org/wiki/Prussian_blue and https://eclecticlight.co/2025/08/03/the-first-modern-pigment-prussian-blue/ (search extracts)
- T8 https://www.nationalgallery.org.uk/technical-bulletin/saunders_kirby1994 (abstract)
- T9 https://jhna.org/articles/the-role-of-the-colored-ground-in-rembrandts-painting-practice/ and https://jhna.org/articles/why-colored-grounds-matter-evolving-research-colored-grounds-in-dutch-paintings-1580-1720/
- T10 https://nkl.snl.no/Peder_Pedersen_Aadnes
- T11 https://pure.kb.dk/en/publications/crack-morphology-and-its-correlation-with-ground-materials-used-i/ (search extract; page blocked)
- T12 https://core.ac.uk/download/333853687.pdf (search extract; page blocked)
- T13 https://cool.culturalheritage.org/jaic/articles/jaic41-03-001.html · T14 https://profilesofthepast.org.uk/node/669
- T16 https://digitaltmuseum.no/021048793099/oljemaleri · T17 record 011023119655 on digitaltmuseum.no (via https://www.europeana.eu/item/765/_011023119655)
- T15 https://noma.org/?p=51115 and https://www.museodelprado.es/en/learn/research/studies-and-restorations/resource/the-collection-of-miniatures-in-the-museo-del/e8b31ab8-746e-46d7-a031-329d808a4b4e (search extracts)

Pictures (file → record). Cleveland = clevelandart.org/art/…; Met = metmuseum.org/art/collection/search/…; SLM = kulturarvsdata.se/SLM/item/… (Sörmlands museum)
- panel1–3: Cleveland 1962.259, 1944.88, 1987.136 · panel4–5: Met 436044, 436047
- wood1: Cleveland 2026.20 · wood2: Met 625639 · eng1–2: Cleveland 1986.25, 1989.240 · eng3: Met 774323
- oil17_1–3: Cleveland 1946.161, 1944.90 (oak), 1944.93 · oil17_4–5: SLM 272581, 272584
- oil18_1–6: SLM 275856, 275858, 276657, 272587, 272556, 272721
- pastel1–4: SLM 272640, 272719, 272716, 272722 · pastel5: Met 396662
- mini1, mini4: Cleveland 1943.646, 1942.1142 · mini2: Met 436610 · mini3: SLM 272940
- sil1–3: Met 430048, 826009, 826432 · sil4: SLM 272552 · red1: Met 366835
- wash1–2: Cleveland 1997.77, 2011.132 · allmoge1: kulturarvsdata.se/blm/item/2646 (Blekinge museum)

## 10. Gaps
- No technical analysis found of a Swedish, Norwegian or Faroese portrait's ground; colours there are inferred from Dutch, English and Danish work.
- Nothing measured from the Faroes. Norway: four portraits and one farmer (see §3), all through web copies. No Swedish farmer or crofter portrait from Småland found.
- Per-medium samples fell short of six for all but oil (11 total): panel 5, pastel 5, miniature 4, silhouette 4, prints 5, chalk 1, wash 2, folk 1 (40-file cap).
- Bronzed and glass-painted silhouettes, embossed frames and vellum/paper miniatures are from text or not covered.
- Varnish shift is inferred, not a before/after cleaning measurement. Pigment hexes in §2 are estimates.
- Wikimedia Commons rate-limited me and DigitaltMuseum search, the Juel thesis and the Nyström thesis were blocked, so Nationalmuseum scans were not measured.
