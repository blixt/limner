"""110 ears on our net -> the mean ear, the ways ears differ, on the points of fig.rest. Writes model.npz"""

import glob
import re

from net import b, np
from reg import IDS
from scipy.spatial import cKDTree

fs = sorted(
    glob.glob("fit/pp*.npz"), key=lambda s: (int(re.findall(r"pp(\d+)", s)[0]), s)
)
expected = {
    f"fit/pp{i}{side}.npz" for i in IDS if i not in (1, 88, 96) for side in "LR"
}
if set(fs) != expected:
    raise ValueError(f"expected 55 pairs of ears, check {sorted(expected ^ set(fs))}")
who = np.array([int(re.findall(r"pp(\d+)", s)[0]) for s in fs])
z = np.load(fs[0])
keep, G = z["keep"], z["f"]
if any(not np.array_equal(np.load(x)["keep"], keep) for x in fs):
    raise ValueError("inconsistent template points")
X = np.array([np.load(x)["P"] for x in fs]).astype(float)
print(len(X), "ears", len(set(who)), "people", X.shape[1], "points")
m = np.load("marks.npz")
mk = (b[m["I"]] * m["W"][..., None]).sum(1)
d = cKDTree(mk).query(b[keep])[0]
B0 = b[keep]


# how far a point belongs to the ear: 1 on it, fading over the skin round its root
def sm(a, c, x):
    t = np.clip((x - a) / (c - a), 0, 1)
    return t * t * (3 - 2 * t)


w = 1 - sm(4.5, 11, d)


def lay(P, Q, w):
    """similarity that lays P on Q"""
    w = w / w.sum()
    p, q = (P * w[:, None]).sum(0), (Q * w[:, None]).sum(0)
    H = ((P - p) * w[:, None]).T @ (Q - q)
    U, s, Vt = np.linalg.svd(H)
    S = np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))])
    R_ = Vt.T @ S @ U.T
    k = (s * np.diag(S)).sum() / (w * ((P - p) ** 2).sum(1)).sum()
    return (P - p) @ R_.T * k + q, k, R_


mu = B0.copy()
size = np.ones(len(X))
for it in range(6):
    Y = []
    for i, x in enumerate(X):
        y, k, _ = lay(x, mu, w)
        Y.append(y)
        size[i] = 1 / k
    Y = np.array(Y)
    per = np.array([Y[who == u].mean(0) for u in np.unique(who)])
    new = per.mean(0)
    new, _, _ = lay(new, B0, w)
    mv = np.abs(new - mu).max()
    mu = new
print("last move", mv.round(3), "size", size.mean().round(3), size.std().round(3))
Y = np.array([lay(x, mu, w)[0] for x in X])
per = np.array([Y[who == u].mean(0) for u in np.unique(who)])
# ring: where the surroundings are, the head itself decides; differences fade with w
Z = (Y - mu) * w[None, :, None]
# stray points of single ears (pockets under a rim) must not lead: limit to 3.5 spreads
sd = np.median(np.abs(Z), 0) * 1.4826 + 0.15
Z = np.clip(Z, -3.5 * sd, 3.5 * sd)
M = Z.reshape(len(Z), -1)
M = M - M.mean(0)
U, s, Vt = np.linalg.svd(M, full_matrices=False)
var = s**2 / s.dot(s)
K = 16
print("share", np.cumsum(var)[[0, 3, 7, 11, 15]].round(3))
comps = Vt[:K].reshape(K, -1, 3) * (s[:K] / np.sqrt(len(M) - 1))[:, None, None]
# neighbours smooth over the kinks that single ears leave
import scipy.sparse as sp

e = np.unique(np.sort(np.r_[G[:, [0, 1]], G[:, [1, 2]], G[:, [2, 0]]], 1), axis=0)
N = len(mu)
Ad = sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (N, N))
Ad = Ad + Ad.T
Dg = sp.diags(1 / np.asarray(Ad.sum(1)).ravel()) @ Ad
# ears of one person: how much of each component left and right share
sc = (M @ Vt[:K].T) / (s[:K] / np.sqrt(len(M) - 1))
pairs = [(np.where(who == u)[0]) for u in np.unique(who)]
a = np.array([sc[p[0]] for p in pairs if len(p) == 2])
c2 = np.array([sc[p[1]] for p in pairs if len(p) == 2])
print(
    "left with right",
    [round(float(np.corrcoef(a[:, k], c2[:, k])[0, 1]), 2) for k in range(K)],
)


def smooth(D, t):
    for _ in range(t):
        D = D * 0.5 + 0.5 * (Dg @ D)
    return D


comps = np.array([smooth(x, 2) for x in comps])
np.savez(
    "model.npz",
    mu=mu,
    comps=comps,
    w=w,
    keep=keep,
    f=G,
    scores=sc,
    who=who,
    size=size,
    var=var,
    lr=np.array([np.corrcoef(a[:, k], c2[:, k])[0, 1] for k in range(K)]),
)
