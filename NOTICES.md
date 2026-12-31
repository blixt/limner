# What Limner is made of

| Part | From | Licence |
|---|---|---|
| `engine/figure.bin`: the bust, its shape targets and the three base heads | [MakeHuman](http://www.makehumancommunity.org) base mesh and targets, cut down by `tools/build-figure.py` | CC0 1.0 |
| The hands in `engine/figure.bin` (`hand`): the left hand of a woman and of a man, with joints | Human Base Meshes 1.4.1 of Blender Studio (`body_female_realistic`, `body_male_realistic`, by Daniel Ulrich and others), <https://www.blender.org/download/demo-files/#assets>; cut out, numbered alike and given joints and weights by `tools/build-hand.py` | CC0 1.0 (the bundle's README says so); they lie on the MakeHuman net, so that body and hands are one (`tools/build-hand-net.py`) |
| The bones in `engine/figure.bin` (`rig`): the joints of arms and legs, which point of the skin follows which bone, and how the skin bulges and folds when a joint turns | the [Momentum Human Rig](https://github.com/facebookresearch/MHR) (MHR) of Meta Platforms; which point of its net lies where on the MakeHuman net is told by [SOMA-X](https://github.com/NVlabs/SOMA-X) of NVIDIA. **Changed here**: carried over to the net of this library, only arms and legs kept, of one side, numbers rounded, by `tools/build-skeleton.py` | [Apache-2.0](licences/Apache-2.0.txt) |
| `engine/photo-film.js`, `engine/media-photo.js`: what emulsions see, slopes, granularity, sizes of grains, formats | read off published data sheets (Kodak F-4017, E-55, E-7023, Polaroid Time-Zero) and studies, all named in `docs/craft/photograph.md` | numbers only; no curve, table or picture is copied |
| `world/towns.json`: names and positions of 7,342 towns | [Natural Earth](https://www.naturalearthdata.com) 1:10m populated places | public domain |
| `world/cities.json`: names and positions of 41,302 more towns, with some of their older names | [GeoNames](https://www.geonames.org), cities5000, cut down and rounded by `tools/build-cities.cjs` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): name GeoNames wherever this file goes; the packed editor does so under "Keys and help" |
| `engine/photo.js`, `engine/photo-lens.js`, `engine/photo-digital.js`: how light goes in skin and hair, the colour of lamps, a guided filter, an even noise | written after published formulas and numbers (Jensen and others 2001, Christensen and Burley 2015, Marschner and others 2003, Karis 2016, He, Sun and Tang 2010, Jimenez 2014, Kim and others 2002, CIE daylight), all named in `docs/craft/camera.md` | formulas and numbers only; no code, table or picture is copied |
| `playwright-core` (an npm dependency, not copied here) | Microsoft | Apache-2.0 |
| Everything else in `engine/`, `lib/`, `tools/`, `world/` | written for this library | [MIT](LICENSE) |

Museum and archive pictures were looked at as evidence for dress. None is copied into the library; the sources are named, with links, beside each outfit in `world/cultures/` and `lib/wardrobe-sources.json`, and beside each design on the skin and each thing worn through it in `world/body/` and `world/body/things/`. The drawings, plates and photographs used there were measured, never traced or copied; the marks of a known person are not among them.

A few numbers come from published measurements, each named in the file that uses it: how low the upper teeth stand (R. G. Vig and G. C. Brundo, *Journal of Prosthetic Dentistry* 39, 1978: `engine/mouth.js`) and the range of skin colours (K. Xiao and others, *Skin Research and Technology* 23, 2017: `tools/photo-look.cjs`), the sizes of arms and hands (ANSUR II, public domain) and the form of the forearm (Perry and others 2021: `tools/arm.cjs`).

Chrome or Chromium must be on the computer. It is started without a window and without a network request.
