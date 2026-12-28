# The right thing in the right year, and parts that fit

Third round, December 2026. What the critics of round two named as plain mistakes of dress, hair and fit, what the cause was, and what is left. The rules are in `world/when.cjs` (years and what was compulsory, each line with its sources and how sure it is), `lib/when.cjs` holds every planned sitter to them.

## Years
- **Cause of nearly every mistake**: a hairstyle, collar or cap was chosen from a list of the whole culture, and nobody asked it for its years. Now each one has a first and last year by region (Europe, Poland and the Jews of the east apart from the rest), and what is outside is changed, not only refused.
- **What somebody must wear matters more than what he may wear.** A Paris merchant of 1730 with his own short hair is wrong although each thing on him is right. So there is a second table: wig, queue or powder 1665 to 1790, eboshi and topknot in Japan, cap and topknot in China until 1644 and the queue after it, dressed hair and broad obi, braids on the Plains, the beard of Persepolis, the shaven face of Rome until 117.
- Read off the pictures and set right late in the round: an open coat over a waistcoat has no standing collar before about 1760; men under fifty have no full beard between 1625 and 1650; no lace on the seams of a coat, that is livery; no bare shoulders between 1706 and 1822.
- `test/when.test.cjs` plans several thousand sitters of all places and finds nothing outside its years.
- **Thin** (the plainest thing known was chosen): when commoners left off the eboshi, the hair of men in Siam before the 19th century, shaving in Constantinople, Benin before 1500, dress of the central Sahara, how many girls in Europe went capped.

## Fit
- `tools/loose.cjs` builds a sitter in his pose in node, colours every pixel by the piece it belongs to, and looks at the borders: skin inside a cravat, a white island in a dark collar, a sleeve in rags, a necklace off the neck, background seen through a collar. It needs no browser; 300 sitters take about three minutes. `--map` shows them in clay with each piece in its own colour: cut and fit are judged better there than in a finished picture.
- **Most rags came from the pose, not from the cut.** A shawl, a cloak or a veil lies on both arms and the back; when each arm took its share of it, it tore. Under such a cloth the arms now stay as they were when it fell on them. Bands, seams and fringes go where the cloth under them goes, a hair of a fringe as a whole. What a sleeve covers is left out.
- The first cure was worse than the illness: leaving out all that is covered also took away the bare arms under a short tunic, because the band at its hem was counted as a sleeve. The numbers got better by it; only the clay picture showed it. Look at the picture after every step.
- A cravat is laid on after the coat. It now asks how much room the collar leaves.

## Left
- The hem of a wide short sleeve cut in one with the body: a patch of arm of a few square centimetres can show above the hem when the arm goes forward (Cordillera, Andes).
- Linen shows through the lacing of a few laced gowns in small spots, and between smock and bodice at the front of the armpit.
- A speck of skin beside the cravat at the turn of the neck, under half a square centimetre.
- Painters of whole pages (`illumination`, `court_miniature`) draw their own figures and do not know the chaperon or a cap with flaps.
