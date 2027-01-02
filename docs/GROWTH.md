# Heads: what is measured, how they grow and how they age

The head of every sitter is a measured one. This says where the numbers are from. The code is `engine/born.js`; `tools/build-born.py` makes its part of `engine/figure.bin` from the sources.

## Grown heads

The mean head, the hundred ways in which heads differ and what a face does (forty-odd expressions) are those of the [ICT Face Model Light](https://github.com/ICT-VGL/ICT-FaceKit) of the University of Southern California, Institute for Creative Technologies ([MIT licence](../licences/ICT-FaceKit.txt)): statistics over many scanned people, no single person. `tools/born/reg.py` lays the library's own net on that mean head (rims of lids, lips and nostrils on theirs, the rest along the surface), `tools/born/ear.py` joins the ears to it, and `carry.py` brings the hundred ways and the expressions over. The form of the ear itself is a mean and sixteen ways of differing, computed from 110 scanned ears of 55 people ([HUTUBS](https://doi.org/10.14279/depositonce-8487), TU Berlin) and lined up with the curves that D. Fantini and others drew on ears ([2024](https://doi.org/10.5281/zenodo.12698286)), both CC BY 4.0: `tools/ears/README.md`.

Two things are set right:

- **Hair under the cap.** Scanned people wear a cap, and the hair under it is measured with them. Up to 13 mm are taken off at the crown and 5 mm over the ears, so that the head is as high and as broad as callipers find it.
- **Lips that touch.** In the mean of the scans they stand half a millimetre apart. They are brought together along the line where they meet.

- **Red where it is red.** The edge of the red of the lips is measured on people (3D Facial Norms and the faces of the London set), not in the scans, so the points of the lips slide along the surface until they lie on it (`RED_UP`, `RED_LOW` in `reg.py`).

An eye is one thing. What is asked of a head, its sex and chance each leave a little in the lids, and the sum would be an eye nobody has. So the region of the eye is worked out once more by itself (`tools/born/lids.py`): thirty-six ways in which lids lie about their ball, each as large as its spread, and every eye takes the nearest that these can say. The words for an eye are measures: `eye-scale` 2.9 mm wider at 1, the corners 1.5 mm higher at 1. Of all eyes with that measure he gets the likeliest.

`spec.body` is heard as a wish and answered in shapes that heads have; what nobody asked for is chance from the seed (`body.unlike` says how far it may go, `body.born` gives the hundred numbers, or `false` for the modelled head of the kit).

### Women and men

The hundred shapes come from scans of both, but nothing in them says who is a woman. The base heads gave her half of the real difference at the brows and too little at the jaw and nose, so a woman of ours had the brow and the profile of a man. `tools/born/woman.py` bends the mean head of women, as `grow.py` bends those of children, until her measures stand to the mean man's as they do in people: 27 lengths and breadths (Farkas and the studies under Children, at 18), and brow, bridge, profile and cheeks from the average faces of women and men (Matthews and others 2021). Against the eye her brow then stands 3.8 mm further back than his, the bridge of the nose 3.6, the lips 4.7 and the tip 6. Her lids and her lips stay as they were: there people differ more than the sexes do.

What is chance keeps out of this: of the directions in which the sexes and peoples differ it takes a seventh, and of the width of the nose, how far it stands out, and the fullness of the lips half, because `likeness.js` has thrown those for every people already. The first shapes, which are the whole build of a head, count about half. So the spread comes out as it was measured (nose 2.8 mm, face height 5.9 mm; Farkas 2 to 3 and 4.8 to 6.8).

## Children

The planner carries a smaller share of the same person's [joint face
draw](FACES.md) through childhood. The breadths and heights below guide
the mean shape. The growth surface already gives a child full cheeks,
so the final adjustment leaves only a small pad beside the mouth.
Check the turn as well as the front. The mouth corner should still
be visible past the curve of the cheek.

A child is made as the grown person it will be, and that head is taken back to its age: the mean head of girls and of boys at 1, 2, 3, 4, 6, 8, 10, 12, 14, 16 and 18 years. Each is a smooth warp of the grown mean head that brings 55 measures (widths, heights, depths, eyes, nose, mouth, ears) to their published values (`tools/born/growth.json`). What is somebody's own shrinks with the face.

Measures between points say nothing about what lies between them: cheeks came out 3 to 6 mm too hollow and the corners of the chin too far forward, which made girls of ten look like women. So every age is then led to the average face of its age and sex (Matthews and others 2021) at 192 places (`kids` in `tools/born/places.json`, made by `tools/born/places.py`). What is left between ours and theirs is half a millimetre on average, at 3, 8, 14, 18 and 25 years. The head of somebody under twenty-five goes the last steps of that way: at eighteen a face is not quite grown.

The finished head needs a further check. Growth ratios applied to a broad adult jaw still give a broad jaw. On the assembled head the cheekbones were about 8 mm too far apart, the jaw corners 10 mm too far apart and the nose 6–7 mm too long. `childhood` in `engine/figure.js` adjusts the breadth of the lower face and neck, lowers the root of the nose and shortens the face below the eyes. It leaves the eyeballs close to adult size. The adjustment fades out by eighteen. The fuller cheeks, rounder forehead, flatter bridge and short neck of early childhood fade out by eight.

In the youngest faces the front of the chin tapers while the jaw corners keep their measured spacing. The cheek rounds into the skin below the eye. The iris fills more of the opening. The planner scales the reach of a smile to the smaller mouth until age fifteen. A chosen expression still uses the supplied settings.

`node --test test/growth.test.cjs` checks both sexes at 3, 6, 9, 12 and 15 on the finished mesh. It measures cheekbone breadth (zy–zy), jaw breadth (go–go) and nose height (n–sn) against the tables. Shoulder joint spacing is the distance between the centres of rotation. The bony tips of the shoulders are farther apart and the outer edges of the deltoids farther still. The camera uses the child's own rib height to frame the shoulders. Cloth folds follow the shoulder span and stay in place when the child is raised in the scene.

Sources:

- 3D Facial Norms (Weinberg et al. 2016, FaceBase summary table): https://www.facebase.org/resources/human/facial_norms/summary/ (Weinberg et al. 2016, Cleft Palate Craniofac J 53:e185); US, European descent, 6-30 children per age and sex: single values are noisy
- Farkas 1994 appendix A, as reprinted in Liu et al. (LJMU 12298): https://researchonline.ljmu.ac.uk/id/eprint/12298/ (reprint of Farkas 1994, Anthropometry of the Head and Face, appendix A); North American, caliper; steps up between ages 3 and 4 in most series (sample, not growth)
- Farkas & Hreczko 1994 growth totals (sexes averaged, ages 1 and 18; computed from growth and percent): same document, tables 1-2 (Farkas & Hreczko 1994)
- Latvian longitudinal study 2024 (PMC11429820): https://pmc.ncbi.nlm.nih.gov/articles/PMC11429820/ (375 children followed)
- WHO child growth standards, medians: https://www.who.int/tools/child-growth-standards/standards/head-circumference-for-age
- Snyder et al. 1977 (UMTRI/CPSC), means computed here from the individual records, age +-0.5 y: https://math.nist.gov/~SRessler/anthrokids/ (UM-HSRI-77-17; 3900 children 2-18)
- Snyder et al. 1977, infants 12-15 months, sexes combined: same site, infant tables
- White 2005, Glasgow thesis (3-D scans at 1 and 2 years, lips parted): https://theses.gla.ac.uk/2058/ (91 infants)
- Young 1966, FAA AM 66-9 (inches converted; ages 1-4 sexes combined): Young JW 1966, Selected facial measurements of children for oxygen-mask design, FAA AM 66-9 (978 children; read from the scan)
- Stromland et al. 1999, growth formulas: https://depts.washington.edu/fasdpn/pdfs/stromland1999.pdf (613 Swedish children)
- MacLachlan & Howland 2002, formula: Ophthalmic Physiol Opt 22:175-182 (abstract)
- Farkas, Posnick, Hreczko 1992, ear (abstract; from percent of adult and mm still to grow): PubMed abstracts, Cleft Palate Craniofac J 29:303-329
- Pelz & Stein 1990, formula (mean of the +-2 SD curves): PMID 2377374 (abstract, 1271 German children)
- average 3-D faces of Matthews et al. 2021, measured here: Matthews et al. 2021, Sci Rep 11:12175 (PMC8190313); github.com/harrymatthews50/3DGrowthCurves. Measured only; none of its nets is in this library.

## Older people

From twenty-five on, 36 places of the head move by millimetres read off studies that measured people of different ages, or the same people again; between the places the skin follows smoothly. `YEARS` in `engine/born.js` holds them, at 45, 65 and 85 years, for women and for men: the chin and the mouth come down, the lips grow thin and long, the upper lid sinks and the outer end of the brow a little with it, the nose comes down and forward, jowls come forward of the jaw, ears grow, temples and cheek bones come out. The words of the plan about ageing (`age-jowl`, `age-sunken`, ...) set the pace of their part.

For adults drawn by the planner, `lib/age.cjs` changes the soft tissue
between those landmarks. It interpolates at 20, 35, 50, 65 and 85 years.
A shared shift of up to six years changes the pace for each person.
Lids and cheeks can change a few years apart. Full cheeks lose less
volume. The lower lid becomes more prominent, the upper lid covers
more of the eye, the visible lip thins and the lower cheek settles.
The inner brow can rise as the tail falls. Some people lose brow
density or grey faster than others. The tip of the nose and the earlobe
can descend a little further along their existing paths. The planner
brings out existing patches of colour gradually from the late twenties.
Through middle age, heavier lids, a softening jaw and the fold beside
the nose appear before pronounced cheek hollows and deep lines.
Explicit choices take
precedence. Children, supplied heads and inherited faces bypass this
step. See [Drawing a face](FACES.md).

On older women the planner eases the brow ridge back, keeps the brow
from descending twice, and reduces the bulge under the lower lid.
The temples hollow more on a lean face. The jaw tapers below the
cheekbones while the lower cheek can still settle. These are choices
about the visible form, including how much bone shows through the soft
tissue. The measurements in the portrait set do not reach those ages.

We compared the 102 frontal portraits in the [Face Research Lab London
Set](https://doi.org/10.6084/m9.figshare.5047666) by Lisa DeBruine and
Benedict Jones (CC BY 4.0). Of the 100 with ages, only eight were 40 or
older. Adjusting for sex and cheek lightness, each decade corresponded
to about 0.5 mm less visible upper lip, 0.8 mm less lower lip and 0.6 mm
more space between nose and lip. The fold beside the nose gained contrast,
the cheek became less even and the lower face was relatively broader.
The photos gave no clear age trend for brow height, eyelid contrast,
hairline or greying. These are differences between sitters in this set.
They cannot predict how one face will age or establish separate curves
for each complexion.

For later life we used Ramaut and colleagues on lip length, Darcy on the
lower lid, Wysong on soft tissue and Asaad on brow height, listed below.
The amounts on the sliders are artistic choices informed by those studies.

Sources:

- Smith and others, *Growing old - do women and men age differently? (landmark data: 75 points on 3D head scans of the Headspace set, Liverpool; the age curves were worked out here)*, 2020: https://doi.org/10.5281/zenodo.4266291 (254 F, 252 M; over 70: 11 F, 6 M people)
- Meijerman, van der Lugt, Maat, *Cross-sectional anthropometric study of the external ear*, 2007: https://pubmed.ncbi.nlm.nih.gov/17316223/ (1353 people)
- World J Radiol 16(12):760, *Ear size on CT, adults 18 to over 91*, 2024: https://www.wjgnet.com/1949-8470/full/v16/i12/760.htm (671 people)
- Veleminska, Jaklova, Kocandrlova and others, *Three-dimensional analysis of modeled facial aging and sexual dimorphism from juvenile to elderly age (Czech)*, 2022: https://pmc.ncbi.nlm.nih.gov/articles/PMC9759541/ (456 people)
- Skomina, Verdenik, Hren, *Effect of aging and body characteristics on facial sexual dimorphism in the Caucasian population (Slovenia)*, 2020: https://pmc.ncbi.nlm.nih.gov/articles/PMC7224454/ (45 F + 45 M at 23 y; 49 F + 41 M at about 76 y people)
- Kwon, Choi, Kim and others, *Three-dimensional photogrammetric study on age-related facial characteristics in Korean females*, 2021: https://pmc.ncbi.nlm.nih.gov/articles/PMC7875215/ (192 F people)
- Kim, Park, Park and others, *Differences in nasal shapes and the degree of changes over a decade or more: a paired analysis*, 2024: https://pmc.ncbi.nlm.nih.gov/articles/PMC10933809/ (48 people)
- Pecora, Baccetti, McNamara, *The aging craniofacial complex: a longitudinal cephalometric study from late adolescence to late adulthood*, 2008: https://pubmed.ncbi.nlm.nih.gov/18929267/ (20 F, 19 M people)
- Zhuang, Landsittel, Benson, Roberge, Shaffer, *Facial anthropometric differences among gender, ethnicity, and age groups*, 2010: https://doi.org/10.1093/annhyg/meq007 (3997 (18-66 y) people)
- Bradtmiller, Friess, *A head-and-face anthropometric survey of U.S. respirator users*, 2004: https://nap.nationalacademies.org/resource/11815/Anthrotech_report.pdf (3997; White 519 F, 1367 M people)
- Ramaut, Tonnard, Verpaele, Verstraete, *Aging of the upper lip, part I: metric changes in soft tissue on MRI*, 2019: https://pubmed.ncbi.nlm.nih.gov/30688885/ (100 F, 100 M people)
- van den Bosch, Leenders, Mulder, *Topographic anatomy of the eyelids, and the effects of sex and age*, 1999: https://repub.eur.nl/pub/9118/10365046.pdf (320 (20 F + 20 M per decade) people)
- Asaad, Kelarji, Jawhar and others, *Eyebrow height changes with aging: a systematic review and meta-analysis*, 2019: https://pmc.ncbi.nlm.nih.gov/articles/PMC6908395/ (pooled people)
- Darcy and others, *MRI characterization of orbital changes with age and associated contributions to lower eyelid prominence*, 2008: https://pubmed.ncbi.nlm.nih.gov/18766060/ (40 people)
- Wysong, Joseph, Kim, Tang, Gladstone, *Quantifying soft tissue loss in facial aging: a study in women using MRI*, 2013: https://pubmed.ncbi.nlm.nih.gov/24238002/ (58 F people)
- Wysong and others, *Quantifying soft tissue loss in the aging male face using MRI*, 2014: https://pubmed.ncbi.nlm.nih.gov/25111352/ (30 M people)
- Lambros, *Facial aging: a 54-year, three-dimensional population study*, 2020: https://pubmed.ncbi.nlm.nih.gov/32221204/ (594 people)
- Lambros, Aesthet Surg J 47(1):7-15, *3D averages of young and old faces, by weight*, 2026: https://doi.org/10.1093/asj/sjag173 (216 F at 28 y, 171 F at 70 y, and men people)
- Meira Pazelli, Shehab, Rames and others, *Hyoid position and aging: segmentation of 282 CT scans*, 2024: https://pmc.ncbi.nlm.nih.gov/articles/PMC11379485/ (282 people)
- Windhager, Mitteroecker, Rupic and others, *Facial aging trajectories: a common shape pattern in male and female faces is disrupted after menopause*, 2019: https://pmc.ncbi.nlm.nih.gov/articles/PMC6771603/ (88 people)
- Paskhover and others, *Patterns of change in facial skeletal aging*, 2017: https://pubmed.ncbi.nlm.nih.gov/28796853/ (14 (3D: 9) people)
- Tallgren, *The reduction in face height of edentulous and partially edentulous subjects during long-term denture wear*, 1966: https://medicaljournalssweden.se/actaodontologica/article/view/36454 (23 after 7 years people)

Only numbers were taken from these studies: no picture, no net and no text. What none of them says (how fast one person ages against another) is chance.
