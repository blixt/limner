# The body: girths, weight, strength, years

How big round people are, and how close the figure comes (`engine/figure-body.js`), December 2026. `node tools/anatomy.cjs --all` prints all of it again; `test/anatomy.test.cjs` holds it.

## Where the numbers come from

| What | Source |
|---|---|
| waist, hips, thigh, calf, upper arm of grown people by body mass index and age | NHANES 2003-06 and 2017-18, body measures of the civil population, public files of the CDC |
| neck, chest, knee, shoulders, breadth and depth of the trunk, height of the armpit | ANSUR II 2012, 4 082 men and 1 986 women, public files |
| children 2 to 12: height, girths, shoulders | R. G. Snyder and others, Anthropometry of infants, children and youths to age 18, 1977, means by age |
| the bend of the upper back and lost height | D. M. Kado and others, Hyperkyphosis in older persons, 2007: some 25 degrees at thirty, near 50 at eighty; 3 to 5 cm of height |
| how heavy people were, by year | R. W. Fogel, The escape from hunger and premature death, 2004; NCD Risk Factor Collaboration, trends in adult body mass index 1975-2014, 2016 |

`body.weight` of a grown person is a body mass index: -.1 = 15.5, .15 = 18.5, .5 = 23.5, .8 = 29, 1 = 35, 1.3 = 46. A child has the same share more or less than children of that age. `body.muscle` moves flesh at the same weight: a strong man has 5 cm less waist and more neck, back, arm and calf.

## Measured on the finished skin

Real / before / now, in cm (the index in kg/m2, from the volume of the net at a density of 1.01). Before: until December 2026, when `body.weight` moved the belly of a man a little and nothing at all of a woman with a bare chest.

| who | body mass index | neck | chest | waist | navel | hips | mid thigh | calf | upper arm | shoulder breadth |
|---|---|---|---|---|---|---|---|---|---|---|
| man 32, weight -0.1 | 15.5 / 19.3 / 16.3 | 33.1 / 35.4 / 32.1 | 80.9 / 90.4 / 81.4 | 65.8 / 72.0 / 65.7 | 67.3 / 69.5 / 67.5 | 81.3 / 87.4 / 81.5 | 39.3 / 45.0 / 40.2 | 29.9 / 35.6 / 29.5 | 23.3 / 24.3 / 24.1 | 42.8 / 47.5 / 43.7 |
| man 32, weight 0.5 | 23.5 / 21.8 / 23.1 | 37.2 / 37.8 / 36.7 | 96.2 / 90.5 / 94.8 | 81.8 / 76.6 / 81.8 | 84.9 / 77.1 / 85.0 | 94.8 / 92.1 / 94.8 | 50.3 / 51.2 / 50.4 | 36.5 / 36.7 / 36.5 | 31.0 / 28.4 / 31.2 | 47.7 / 48.2 / 48.3 |
| man 32, weight 1 | 35.0 / 26.1 / 34.6 | 42.8 / 37.9 / 41.6 | 118.0 / 98.6 / 117.8 | 110.8 / 98.4 / 112.2 | 113.4 / 104.2 / 112.9 | 113.4 / 102.0 / 113.5 | 61.1 / 52.2 / 60.5 | 43.2 / 36.9 / 43.2 | 38.6 / 31.9 / 38.4 | 55.7 / 49.5 / 57.4 |
| man 32, weight 1.3 | 46.0 / 28.1 / 45.0 | 47.0 / 38.0 / 45.4 | 134.8 / 102.2 / 135.8 | 132.2 / 107.9 / 134.1 | 135.2 / 115.1 / 133.9 | 132.1 / 106.7 / 132.0 | 70.1 / 52.9 / 69.1 | 47.5 / 36.9 / 47.5 | 43.7 / 34.0 / 42.9 | 61.2 / 50.4 / 62.5 |
| man 32, muscle 0 | 23.5 / 24.4 / 23.2 | 35.7 / 38.2 / 36.2 | 95.2 / 94.3 / 93.7 | 87.3 / 90.6 / 88.6 | 91.9 / 91.1 / 91.8 | 96.4 / 101.6 / 97.3 | 48.7 / 51.2 / 48.7 | 35.3 / 36.7 / 35.3 | 28.5 / 28.0 / 29.0 | 46.1 / 47.9 / 46.1 |
| man 32, muscle 1 | 23.5 / 20.6 / 23.5 | 38.8 / 37.4 / 38.4 | 97.3 / 81.1 / 94.8 | 76.2 / 73.8 / 75.1 | 78.0 / 79.8 / 78.4 | 93.3 / 89.3 / 93.5 | 51.9 / 50.4 / 51.9 | 37.8 / 33.9 / 38.0 | 33.4 / 29.7 / 33.4 | 49.2 / 49.3 / 50.0 |
| man 70 | 23.5 / 22.1 / 23.5 | 37.7 / 36.7 / 36.3 | 97.1 / 94.0 / 97.8 | 88.8 / 81.1 / 89.1 | 93.1 / 85.5 / 92.9 | 95.3 / 94.9 / 95.1 | 46.5 / 49.4 / 46.7 | 35.3 / 36.8 / 35.5 | 29.6 / 26.2 / 30.0 | 46.9 / 47.6 / 48.5 |
| woman 32, weight -0.1 | 15.5 / 19.5 / 15.5 | 28.5 / 28.2 / 29.3 | 76.2 / 78.0 / 74.0 | 59.6 / 66.0 / 57.3 | 66.0 / 73.8 / 67.1 | 79.2 / 92.6 / 79.9 | 37.4 / 47.4 / 37.3 | 28.3 / 33.4 / 28.6 | 20.9 / 24.1 / 20.8 | 39.0 / 41.8 / 40.7 |
| woman 32, weight 0.5 | 23.5 / 19.6 / 23.3 | 31.9 / 28.5 / 31.9 | 89.7 / 78.0 / 85.7 | 72.8 / 66.0 / 73.0 | 82.9 / 73.8 / 82.9 | 97.1 / 92.6 / 97.1 | 49.3 / 47.4 / 49.5 | 35.6 / 33.4 / 35.6 | 28.5 / 24.1 / 27.6 | 43.1 / 41.8 / 43.0 |
| woman 32, weight 1 | 35.0 / 19.6 / 35.3 | 36.4 / 28.5 / 36.1 | 110.3 / 78.0 / 107.7 | 99.8 / 66.0 / 99.5 | 107.9 / 73.8 / 107.2 | 117.9 / 92.6 / 117.9 | 60.7 / 47.4 / 61.6 | 41.9 / 33.4 / 42.0 | 36.5 / 24.1 / 36.1 | 50.1 / 41.8 / 51.9 |
| woman 32, weight 1.3 | 46.0 / 19.6 / 46.7 | 40.6 / 28.6 / 40.1 | 125.6 / 78.0 / 123.5 | 120.8 / 66.0 / 120.1 | 128.0 / 73.8 / 127.0 | 138.1 / 92.6 / 138.1 | 70.8 / 47.4 / 72.1 | 47.0 / 33.4 / 47.3 | 42.3 / 24.1 / 42.5 | 54.4 / 41.8 / 57.6 |
| woman 32, muscle 0 | 23.5 / 19.6 / 23.3 | 31.2 / 28.5 / 31.3 | 90.0 / 78.0 / 87.3 | 77.1 / 66.0 / 78.0 | 88.1 / 73.8 / 87.6 | 98.2 / 92.6 / 98.3 | 48.1 / 47.4 / 49.0 | 34.6 / 33.4 / 34.7 | 27.0 / 24.1 / 26.4 | 42.3 / 41.8 / 43.2 |
| woman 32, muscle 1 | 23.5 / 19.7 / 23.1 | 32.5 / 28.7 / 32.4 | 89.4 / 78.0 / 85.3 | 68.4 / 66.0 / 67.7 | 77.8 / 73.8 / 78.5 | 96.0 / 92.6 / 95.9 | 50.4 / 47.4 / 51.7 | 36.5 / 33.4 / 36.5 | 29.9 / 24.1 / 28.4 | 44.0 / 41.8 / 43.0 |
| woman 70 | 23.5 / 19.6 / 24.4 | 32.6 / 29.1 / 32.5 | 90.5 / 79.2 / 90.1 | 79.0 / 64.2 / 78.8 | 89.4 / 74.9 / 88.8 | 97.4 / 93.9 / 97.7 | 46.7 / 46.7 / 47.1 | 34.9 / 33.4 / 35.0 | 28.5 / 22.9 / 28.5 | 42.7 / 41.1 / 42.9 |

Children of 3 to 12 lie within 3 per cent of the means for their age in chest, waist, upper arm and the breadth of the shoulders. Lighter or heavier than others of their age they change by the same shares as grown people, up to weight .9 within 4 per cent; beyond that a small arm stays a tenth thinner than it should be. (Thin children had shoulders 11 to 13 per cent too broad until the joints came closer with weight.)

## Not as in the tables, on purpose

- The chest of women is 3 to 5 per cent smaller round than measured: tape lies over the breast, and a bare one is kept quiet (`quiet`), a dressed one under an even cloth (`cloth`).
- Under the breast of a woman of 70 to 90 the tape reads 6 to 13 per cent too much, for the breast hangs into that plane.
- The middle of the range is for the height a person has: `size` and `trunk` are shares of the picture, not of the table.

## What gave the first round away

1. **Weight that stopped at the belly.** Heavy people had thin necks, wrists and calves. Every girth has a curve of its own now, and flesh lies where it lies: in front on men, on hips and thighs on women, on the neck, the upper back and above the elbow on both.
2. **Arms in the ribs.** A broad trunk has to push the arms out (`hang`, `beside`), or sleeves tear at the seam of the shoulder.
3. **Barrels.** A girth alone does not say whether a chest is broad or deep; `FLATNESS` holds breadth against depth.
4. **A prow for a chest.** Muscle on the chest of a strong man had all gone to one line across the nipples. Most of it lies on back and flanks, and runs from the armpit to the waist in one line.
5. **A shelf on old backs.** What lowers the shoulders lowers the whole back a little. A bent back is one curve, highest at the lower tips of the shoulder blades (T7, T8), and ribs and shoulders lean forward with it: at first only the neck had gone forward, level like a vulture's.
6. **A bump in every bodice.** The net of the body is ten times finer in one spot on each side, and smoothed cloth leaves such a spot standing: `SI.bridge` draws it in as far as the cloth round it.
7. **Trousers of a thin man under a stout one.** What hangs below the waist (`engine/seat.js`) was drawn for one body. Thighs, hips and lap follow the tables now, a hoop is as wide under a stout woman as under a slight one, and the chair stands behind the back that leans on it.
