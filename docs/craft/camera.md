# Photographs of today: a camera and a telephone

How a picture is taken with a lens and a sensor, and what `engine/photo-lens.js` (the arithmetic), `engine/photo.js` (the taking), `engine/photo-back.js` (what stands behind), `engine/photo-digital.js` (the small computer behind the sensor) and `engine/media-digital.js` (the two techniques) do for each step. Film, plates and paper take their light from the same camera; what they make of it is told in `docs/craft/photograph.md`. Numbers in brackets are the sources at the foot.

**In one sentence.** Nothing of a photograph is painted on: the sitter is seen sixty-four times, each time from another point of the open lens, through another point of the pixel and in the light of other lamps, and what remains when one adds that up is depth of field, soft shadows and fine hair.

Every sitter is invented, and no picture taught a model anything. The lamps and the tone curve of `headshot` and the small forms of the face rest on averages measured on the Face Research Lab London Set ([notices](../../NOTICES.md)). Otherwise real portraits were only looked at, to see what a lens finds in skin, hair and cloth.

## The two techniques

| `medium.id` | `style` | lens, aperture | light | behind |
|---|---|---|---|---|
| `camera` | `window` | 85 mm, 1.8 | a tall window at one side | a plain wall or a room |
| | `softbox` | 85 mm, 7.1 | one large soft lamp, a white board opposite, a strip for the hair | studio paper |
| | `headshot` | 130 mm, 11 | one lamp over the lens, a weak one on each side, light thrown back from below, one behind the head | a tall, brightly lit white wall 2 m behind, its sheen on the edges of the sitter. Lamps and tone curve worked out from 102 portraits of volunteers taken in one room: Face Research Lab London Set, DeBruine and Jones, CC BY 4.0 (doi 10.6084/m9.figshare.5047666); no photo and nobody's measurements are kept here |
| | `ring` | 70 mm, 8 | a ring round the lens | a white wall |
| | `flash` | 50 mm, 8 | the bare flash above the lens | a white wall with his shadow |
| | `garden`, `street` | 85 mm, 2 | open shade, a grey day | leaves, houses, far out of focus |
| | `night` | 50 mm, 1.6 | shop windows and signs | the lights of a town |
| `phone` | `main` | 26 mm, 1.78 on a sensor of 9.8 mm | window or grey day | a wall: nearly nothing is out of focus |
| | `portrait` | 52 mm, cut out by a mask | window or shade | smeared by arithmetic |
| | `selfie` | 24 mm at 41 cm, a little from above | window | a wall |
| | `night` | 26 mm, 1.78 | little | much rubbed out |

Besides: `light` and `back` (a name out of `SI.photo.lights` and `SI.photo.backs`), `look` (`lens`, `away`), `lighter` (stops), and for whoever knows cameras `focal`, `f`, `dist`, `from`, `passes`. A telephone is held no nearer than 75 cm before another; for a small face it takes the longer lens.

## The chain

| What happens | What is known | In our code |
|---|---|---|
| **Perspective** is where the camera stands, nothing else. The focal length only says how much of that is on the picture. | The tip of a nose lies some 13 cm before the ears. With the eyes 45 cm away it is seen a third larger than they are; at 2 m by a fifteenth. | `SI.photo.lens`, `.stand`. `focal` as for 35 mm film, by the diagonal of the picture; without `dist` the camera stands as far off as the picture needs. |
| **Depth of field.** A point off the plane of focus becomes a disc: opening x (z - d) / z, in the scale of the plane of focus. | 85 mm at 1.8, 1.3 m away: the opening is 47 mm; what lies 1 cm behind the eye is spread over .35 mm of the face, an ear 10 cm behind over 3.3 mm. | `SI.photo.iris` gives the points of the lens. Where few passes would show as steps, a blurred place borrows from its blurred neighbours as far as two of its looks lie apart (`FS_MELT`), but only from such as are covered by him to the same share, or every loose hair would be eaten away. `test/photo-lens.test.cjs` holds the blur to the formula. |
| **Light.** The lamp has a size, a place and a colour: soft light is large light. | A window of 1.1 x 1.5 m at 1.5 m; a softbox of .85 x 1.1 m at 1.2 m; a flash of 4 x 2 cm. | `LIGHTS`: things that shine and a room round about. Every pass takes eight points of them, each with a shadow picture. A white card in the key is 1, however many lamps. Colours are relative to daylight of 5500 kelvin (6, 7). |
| **Catchlights.** | The eye is a mirror: a window with its bars, a ring, a small point. | The cornea mirrors the lamps themselves, up to where lid and lashes stand before it. |
| **Skin.** Some 3 % is thrown back at the surface, the rest goes in and comes out beside, red the furthest. | Mean ways of light about 1.2, .4 and .2 mm in red, green and blue (1). | Light is gathered on the skin and spread over it at the end by the profile of (2), a little less far in dark skin. Pores, fine lines round eyes, brow and lips, and blood that lies unevenly are in the relief and the colour before that (`CLOSE`). |
| **Hair** is a clear tinted thread with scales. | .05 to .1 mm thick. A white light from its face, a tinted one from its far wall a little lower, light straight through (3). | As many hairs as a head has, as thin as they are: a hair thinner than a pixel is there in as many passes as it fills of the pixel. Three lobes in the short form of (4); light among hairs dies away with the way it goes through them. |
| **Cloth** has been worn since the morning. | | Folds that hang from the shoulder, are drawn from the armpit and buckle at the elbow really move the outermost cloth (`CRUMPLE`, `VS_BODY`), so that an outline shows them; what is worn under it lies still (`inside`) and never comes through. A dull ground with a fuzz that lights up along the edge. |
| **What stands behind.** | | A wall is a real plane that takes his shadow. A garden, a street, a room, a town at night are painted flat in two sheets in true size and brightness and then spread by the lens: the round lights come of themselves. |
| **Counting light.** | Noise is the root of what is counted. | `NOISE`, by `iso` and the size of the sensor; `calm` rubs it out again, and the finest skin with it. |
| **Developing.** The colour of the lamp is taken out, but never quite. Skin is led from pink towards orange. | In portraits of our days, seen as they come out of a camera, the hue of lit skin lies between about 44 and 65 degrees (CIE Lab), whoever it is. | `LOOKS`: `wb`, `curve`, `warm` (on skin alone, less on dark skin). The lightest dress may not decide how a face comes out: the meter reads what falls on the face (`SI.photo.meter`), and a dark face gets up to four tenths of a stop more. |
| **A black and a white.** The computer behind the sensor lays the darkest hundredth of every picture near black and the lightest near white. | In everyday portraits of these years the darkest hundredth lies at L 0 to 2, the darkest twentieth at 0 to 12, the lightest twentieth at 80 to 92, whatever was photographed. | `levels`, `SI.photo.ends`: read from the finished light of the picture itself, and only as far as a haze would explain, so that a grey day stays grey. |
| **What a telephone adds.** Broad shade is lifted and broad light held; edges get a light and a dark seam; the cut-out of the portrait mode errs a little in hair. | | `local` (a guided filter, 5), `sharp`, `cut`. |

## Laws that keep it a photograph

1. What lies out of the plane of focus is soft in one with everything at that distance. A sharp eyelash before a soft eye is a mistake.
2. Every light that is seen in the eye must be a lamp that lights the face, in its shape and on its side.
3. The face carries fine contrast only where the light runs along it. In flat light skin is nearly smooth.
4. Hair ends in single hairs, begins in short thin ones, and lets the light through at its edge.
5. A place behind him that would stand sharp is never drawn: such a picture gets a wall, or the telephone smears it.
6. The same request gives the same picture, on every run: the points of the lens, the lamps and the noise come from the seed.
7. A light that hides a face (`shroud`, `silhouette`) hides it here too: he stands against a bright wall and nothing lights him from the front.

## How long it takes
On an M3 Max that was busy with other things, 820 x 1025, 64 passes, everything warm: the sitter .45 to 1.9 s (as for every technique), the camera with its development .7 to 1.5 s, in the middle 1.1. The first picture of a page waits another 1 to 2 s until the card has translated the shaders. `SI.thrift` (a telephone) takes four passes in ten. `SI.tell` moves the meter after every sixteenth.

## What it does not do yet
Two or three clothes pressed against each other by a bend, water, wind, a second person, glass that throws a pattern of light. A garden or a street that is only a little out of focus is still a sketch.

## Sources
1. H. W. Jensen, S. Marschner, M. Levoy, P. Hanrahan, *A Practical Model for Subsurface Light Transport*, SIGGRAPH 2001.
2. P. H. Christensen, B. Burley, *Approximate Reflectance Profiles for Efficient Subsurface Scattering*, Pixar Technical Memo 15-04, 2015.
3. S. Marschner, H. W. Jensen, M. Cammarano, S. Worley, P. Hanrahan, *Light Scattering from Human Hair Fibers*, SIGGRAPH 2003.
4. B. Karis, *Physically Based Hair Shading in Unreal*, SIGGRAPH 2016 course notes.
5. K. He, J. Sun, X. Tang, *Guided Image Filtering*, ECCV 2010.
6. CIE 015, *Colorimetry*: the daylight locus (series D).
7. B. Kim, G. Kang and others, *Design of Advanced Color Temperature Control System for HDTV Applications*, Journal of the Korean Physical Society 41, 2002: the colour of a glowing body as a short sum.
8. J. Jimenez, *Next Generation Post Processing in Call of Duty: Advanced Warfare*, SIGGRAPH 2014 course notes: the even noise by which the passes are dealt out to neighbouring pixels.
