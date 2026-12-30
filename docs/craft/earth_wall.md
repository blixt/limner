# Paint on rock and on clay walls (`SI.media.earth_wall`)

What there was to paint with, how many colours one figure had, and how fine it could be. What was looked at and who is shown: `docs/media/earth.md`. The code: `engine/media-walls-rock.js` (`WALL`, `SI.pots.of.earth_wall`), shared with the Egyptian walls `engine/media-walls.js`, the stone `engine/media-rock.js`.

## The rule
Whoever sits here keeps his face, his skin, his hair and every piece of his dress with its cut. The colours are the painter's. Until 30 December 2026 this technique let every hue of a coat through, only duller: a woman with a blue blouse stood on the rock in blue. No such rock is known. Now a blue coat is charcoal and white clay, as light or as dark as it was; a green one is yellow earth with charcoal; a violet one is haematite. Two cloths that differ stay two (`chest.deal`).

## Which pots there were

| `style` | Pots | Mixed | Colours for all that somebody wears | Source |
|---|---|---|---|---|
| `san` (southern Africa) | haematite and ochre red, goethite yellow and orange, a dark red with manganese, charcoal, white of gypsum | red with white (the pink of the shaded eland), red with yellow | 5 | [1] [2] |
| `sahara` | haematite, goethite, jarosite (pale yellow), kaolin, charcoal | red with white | 5 | [3] |
| `levant` (eastern Spain) | red, black, white. No yellow | red with darker red; black let down with white is ours, else a grey gown came out red | 3, really one or two | [4] [5] |
| `india` (Bhimbetka and the centre) | red and white in most pictures; yellow, brown and black seldom; gypsum, calcite, haematite, goethite. Green earth only in the oldest layer, so only before 8000 BC | red with white | 3 | [6] [7] |
| `america` | haematite, goethite, gypsum, manganese or charcoal; along the lower Pecos laid in the order black, red, yellow, white | red with yellow, red with manganese | 4 | [8] [9] |
| `first` (first peoples of Australia) | huntite, kaolin and gypsum whites, goethite, haematite, the mulberry haematite of the Kimberley, charcoal | red with white | 5 | [10] |
| `shelter` (anywhere else) | white clay, charcoal, yellow and red ochre, haematite | red with white | 6 | what the others have in common; it is nobody's rock, so the number is ours: with four a ribbon turned grey and golden leaves took the colour of the gown they lie beside |
| `cave` (Ice Age Europe) | haematite, goethite, manganese, charcoal; a mauve that one of the "coats of arms" in the Nave of Lascaux has, of what is not said there; white hardly at all (calcite) | red with yellow | 5, really two or three: with three a red ribbon turned grey | [11] |
| `clay` (painted house walls) | red laterite, kaolin or lime, graphite or soot, yellow ochre | red with white | 4 | [12] [13] |

White is not counted: it is the first thing on the palette and nothing is mixed for it. Buckskin and undyed wool are white with a little of both ochres, else they came out greenish.

Skin is rubbed together from white, yellow, red and black until it is as dark as the sitter's; its hue bends to what they give. Hair goes by its depth.

**Blue and green that were found and are not used here**
- The "blue" of the Emigdiano Chumash in California is black and white side by side. It only looks blue beside orange [14]. That is what our greys do too.
- Green earth was found at Cueva de las Manos in Patagonia [15]. `america` stands for the north and the south together, so it stays out.
- Azurite is reported from walls of the Ancestral Pueblo. I found no study that says what it was used for, so it stays out.
- Laundry blue came to Awunbarna in Arnhem Land at the end of the nineteenth century and was used until the 1960s [16]. It is one place and not a palette of the whole continent, so it stays out.
- Shop paint on Ndebele houses came after the 1940s [13]. The clay wall is the wall before that.

## How fine
Fingers rub the masses; twigs, chewed stems and small brushes of hair draw the lines. The smallest mark is given in mm on the wall for each country (`line`, `spot`), and the picture is taken to be so high (`cm`): 40 to 45 cm where people are small and fine (Levant figures are 2.5 to 20 cm high [5]), 60 to 100 cm elsewhere. **These heights and widths are my own setting**, made so that our large single sitter fits; the sources give sizes of figures, not of brushes.
- A sprinkled kimono, a lace or a check is drawn larger, one and a half to two and a half times, as if the cloth lay nearer: fewer crosses, and still crosses. Where fewer than ten would be left, or that is not enough, it becomes larger dabs of the same colour, never smaller than `spot`, or stays plain (`coarse` in `media-walls.js`).
- Two colours that touch stay further apart than on plaster (`apart`): the grain of the rock swallows a small step.
- Grass, fringe and fur are single strokes with gaps, not hair by hair. No shading, no sheen: every field is flat, thicker and thinner as the finger went.
- One line of haematite or charcoal goes round light things, a pale one inside dark ones.
- The rock itself is stone: whatever colour is asked for as a ground becomes sandstone, limestone or clay as light or dark as it was. A blue wall is a grey one.

## What is not known
Which binder (fat, egg, blood and plant juice are discussed), what "white" was on many sites, whether colours were mixed before they were laid on in most regions, and how the colours looked when new: whites and blacks go first, reds sink into the stone and stay.

## Sources
1. In situ Raman of San paintings, Tournié and others 2011: https://ro.uow.edu.au/smhpapers/3666
2. Thesis on Maqonqo Shelter, KwaZulu-Natal: https://researchspace.ukzn.ac.za/bitstreams/fb908eb0-a71a-4677-a5f2-23737420bed0/download
3. Takarkori, Tadrart Acacus: https://link.springer.com/article/10.1007/s12520-015-0229-4
4. Pigments of Levantine rock art: https://diposit.ub.edu/dspace/bitstream/2445/191240/1/726595.pdf
5. Sizes and one or two colours to a figure: https://en.wikipedia.org/wiki/Rock_art_of_the_Iberian_Mediterranean_Basin
6. Bhimbetka, the green of the oldest layer: https://www.mdpi.com/2076-0752/14/2/36
7. Raman at Bhimbetka, Ravindran and others 2013: https://zendy.io/title/10.1002/jrs.4148
8. Toquima Cave, Nevada: https://pubs.usgs.gov/publication/70241838
9. Lower Pecos, order of the layers: https://par.nsf.gov/servlets/purl/10294703
10. Whites, yellows and reds of the Kimberley, Huntley and others: https://rockartaustralia.org.au/wp-content/uploads/2020/10/Hutley_et_al_2013.pdf
11. Lascaux, raw materials: https://archeologie.culture.gouv.fr/lascaux/en/raw-materials
12. Tiébélé: earth, chalk and graphite: ArchDaily on the painted houses of the Kassena
13. Frescura on painted houses in southern Africa: https://sahistory.org.za/francofrescura/indiginous-rural-art-resistance.html
14. "Emigdiano blue": https://doi.org/10.1515/opar-2018-0010
15. Cueva de las Manos, Wainwright and others: https://mci.si.edu/node/1172968
16. Laundry blue at Awunbarna: https://digital.library.adelaide.edu.au/items/004c9970-12db-4579-a7f5-21752a773e81/full
