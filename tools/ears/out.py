"""model.npz -> ear-net.npz in the engine's axes, with a clean root"""

import scipy.sparse as sp
import scipy.sparse.linalg as sl
from net import R, b, ids, np
from scipy.spatial import cKDTree

z = np.load("model.npz")
mu, C, keep, G = z["mu"], z["comps"], z["keep"], z["f"]
B0 = b[keep]
n = len(keep)
m = np.load("marks.npz")
mk = (b[m["I"]] * m["W"][..., None]).sum(1)
d = cKDTree(mk).query(B0)[0]


def sm(a, c, x):
    t = np.clip((x - a) / (c - a), 0, 1)
    return t * t * (3 - 2 * t)


far = (d > 11) & (B0[:, 2] < np.percentile(B0[:, 2], 60))
q = np.c_[B0[:, :2], np.ones(n), B0[:, 0] ** 2, B0[:, 1] ** 2, B0[:, 0] * B0[:, 1]]
mid = q.mean(0)
c = np.linalg.lstsq(q[far], B0[far, 2], rcond=None)[0]
up = B0[:, 2] - q @ c
w = np.maximum(1 - sm(4, 8.5, d), sm(3.5, 7, up) * (1 - sm(10, 14, d)))
e = np.unique(np.sort(np.r_[G[:, [0, 1]], G[:, [1, 2]], G[:, [2, 0]]], 1), axis=0)
l = np.linalg.norm(B0[e[:, 0]] - B0[e[:, 1]], axis=1)
a = 1 / np.maximum(l, 0.3)
A = sp.coo_matrix((a, (e[:, 0], e[:, 1])), (n, n))
A = A + A.T
dg = np.asarray(A.sum(1)).ravel()
Lp = sp.eye(n) - sp.diags(1 / dg) @ A
for _ in range(6):
    w = np.clip(0.5 * w + 0.5 * (w - Lp @ w), 0, 1)
# the edge of the cut is never moved
w = np.where(d > 13.5, 0, w)
core = w > 0.985
rim = w < 0.01
free = ~core & ~rim
print("points", n, "ear", core.sum(), "ring", free.sum())
LL = (Lp.T @ Lp + 0.02 * Lp).tocsc()
lu = sl.splu(LL[free][:, free].tocsc())


def ext(D):
    X = np.where(core[:, None], D, 0.0)
    X[free] = lu.solve(-(LL[free][:, core] @ D[core]))
    return X


mu2 = B0 + ext(mu - B0)
C2 = np.array([ext(x) for x in C[:16]])
# The lower attachment has no landmark curve. A single scan can
# put the last row of the lobe behind the cheek. Spread displacement,
# not position, across that strip. This preserves the round underside
# of the template and leaves the cartilage above the notch alone.
rest = R[ids[keep]] * 100
band = 0.65 * sm(698, 687, rest[:, 1]) * sm(678, 684, rest[:, 1]) * sm(0, 0.15, w)


def fair(displacement):
    for _ in range(18):
        displacement = displacement - band[:, None] * (Lp @ displacement)
    return displacement


mu2 = B0 + fair(mu2 - B0)
C2 = np.array([fair(x) for x in C2])
o = mu2[core].mean(0)
eng = lambda P: np.stack([P[:, 2], P[:, 1], -P[:, 0]], 1) / 100
L = ids[keep]
RR = R[L] * [-1, 1, 1]
t = cKDTree(R)
dd, rid = t.query(RR)
print("mirror off, dm", dd.max().round(5), "unique", len(set(rid)) == n)
if dd.max() > 1e-4 or len(set(rid)) != n:
    raise ValueError("template is not symmetric")
np.savez_compressed(
    "ear-net.npz",
    ids=L.astype(np.int32),
    mirror=rid.astype(np.int32),
    mean=eng(mu2 - o).astype(np.float32),
    comps=eng(C2.reshape(-1, 3)).reshape(16, n, 3).astype(np.float32),
    w=w.astype(np.float32),
    var=z["var"][:16].astype(np.float32),
    left_right=z["lr"][:16].astype(np.float32),
    tri=G.astype(np.int32),
)
