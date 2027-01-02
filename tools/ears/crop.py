"""Cut and mirror the ear regions from the HUTUBS ASCII PLY head meshes."""

import sys
from pathlib import Path

import numpy as np
from reg import IDS

root = Path(sys.argv[1])
Path("heads").mkdir(exist_ok=True)
for k in IDS:
    # Exclude two mannequin captures and one repeated subject.
    if k in (1, 88, 96):
        continue
    fn = root / f"pp{k}_3DheadMesh.ply"
    with open(fn, "rb") as h:
        nv = nf = 0
        props = 0
        el = ""
        while True:
            line = h.readline()
            if not line:
                raise ValueError(f"unfinished PLY header in {fn}")
            l = line.decode("ascii", "replace").split()
            if l[:2] == ["element", "vertex"]:
                nv = int(l[2])
                el = "v"
            elif l[:2] == ["element", "face"]:
                nf = int(l[2])
                el = "f"
            elif l[:1] == ["property"] and el == "v":
                props += 1
            elif l[:1] == ["format"]:
                if l[1] != "ascii":
                    raise ValueError(f"expected ASCII PLY in {fn}")
            elif l[:1] == ["end_header"]:
                break
        rest = h.read().split()
    v = np.array(rest[: nv * props], float).reshape(nv, props)[:, :3] * 1000
    faces = np.array(rest[nv * props : nv * props + nf * 4], int).reshape(nf, 4)
    if not np.all(faces[:, 0] == 3):
        raise ValueError(f"expected triangular faces in {fn}")
    f = faces[:, 1:]
    for s, L in ((1, "L"), (-1, "R")):
        w = v * [1, s, 1]
        c = w[f].mean(1)
        q = f[(c[:, 1] > 45) & (c[:, 0] > -60) & (c[:, 0] < 40) & (abs(c[:, 2]) < 62)]
        u, i = np.unique(q, return_inverse=True)
        i = i.reshape(-1, 3)
        if s < 0:
            i = i[:, ::-1]
        np.savez_compressed(
            f"heads/pp{k}{L}.npz", v=w[u].astype(np.float32), f=i.astype(np.int32)
        )
