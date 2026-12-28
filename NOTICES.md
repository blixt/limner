# What Limner is made of

| Part | From | Licence |
|---|---|---|
| `engine/figure.bin`: the bust, its shape targets and the three base heads | [MakeHuman](http://www.makehumancommunity.org) base mesh and targets, cut down by `tools/build-figure.py` | CC0 1.0 |
| `engine/hand-shape.js`: the left hand of a woman and of a man, with joints | Human Base Meshes 1.4.1 of Blender Studio (`body_female_realistic`, `body_male_realistic`, by Daniel Ulrich and others), <https://www.blender.org/download/demo-files/#assets>; cut out, numbered alike and given joints and weights by `tools/build-hand.py` | CC0 1.0 (the bundle's README says so) |
| `world/towns.json`: names and positions of 7,342 towns | [Natural Earth](https://www.naturalearthdata.com) 1:10m populated places | public domain |
| `world/cities.json`: names and positions of 41,302 more towns, with some of their older names | [GeoNames](https://www.geonames.org), cities5000, cut down and rounded by `tools/build-cities.cjs` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): name GeoNames wherever this file goes; the packed editor does so under "Keys and help" |
| `playwright-core` (an npm dependency, not copied here) | Microsoft | Apache-2.0 |
| Everything else in `engine/`, `lib/`, `tools/`, `world/` | written for this library | [MIT](LICENSE) |

Museum and archive pictures were looked at as evidence for dress. None is copied into the library; the sources are named, with links, beside each outfit in `world/cultures/` and `lib/wardrobe-sources.json`, and beside each design on the skin and each thing worn through it in `world/body/` and `world/body/things/`. The drawings, plates and photographs used there were measured, never traced or copied; the marks of a known person are not among them.

Chrome or Chromium must be on the computer. It is started without a window and without a network request.
