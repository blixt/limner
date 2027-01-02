"""Our net's ear laid over each scanned ear. 1: the 205 places of four curves lead (thin plates). 2: every point goes to the nearest skin that faces the same way, neighbours hold together, ever looser."""

import os

os.environ["OMP_NUM_THREADS"] = "2"
os.environ["VECLIB_MAXIMUM_THREADS"] = "2"
import sys
from multiprocessing import Pool

import numpy as np
import scipy.io as sio
import scipy.sparse as sp
import scipy.sparse.linalg as sl
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree

# Order of the subjects in the Fantini landmark array.
IDS = [
    1,
    2,
    3,
    4,
    5,
    6,
    8,
    9,
    10,
    11,
    12,
    16,
    19,
    20,
    21,
    22,
    23,
    29,
    30,
    31,
    32,
    33,
    40,
    41,
    44,
    45,
    46,
    47,
    48,
    49,
    55,
    57,
    58,
    59,
    60,
    61,
    62,
    63,
    66,
    67,
    68,
    69,
    70,
    71,
    72,
    73,
    76,
    77,
    78,
    80,
    81,
    82,
    88,
    89,
    90,
    91,
    95,
    96,
]


def normals(v, f):
    n = np.zeros_like(v)
    c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for k in range(3):
        np.add.at(n, f[:, k], c)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)


def near(p, pn, T, V, Fv, N, lim):
    """nearest place on the triangles round the nearest few points that face the same way"""
    d, i = T.query(p, k=12)
    ok = (N[i] * pn[:, None]).sum(2) > 0.35
    d = np.where(ok, d, 1e9)
    j = d.argmin(1)
    b = i[np.arange(len(p)), j]
    g = d[np.arange(len(p)), j] < lim
    q = V[b]
    n = N[b]
    r = p - q
    h = (r * n).sum(1, keepdims=True)
    t = r - h * n
    tl = np.linalg.norm(t, axis=1, keepdims=True)
    t *= np.minimum(1, 0.35 / np.maximum(tl, 1e-9))
    return q + t, n, g


def scan(name):
    fn = "heads/" + name + ".npz"
    z = np.load(fn)
    v = z["v"].astype(float)[:, [0, 2, 1]] * [-1, 1, 1]
    f = z["f"]
    n = normals(v, f)
    if n[:, 2].mean() < 0:
        f = f[:, ::-1]
        n = -n
    i = IDS.index(int(name[2:-1])) + (58 if name[-1] == "R" else 0)
    p = sio.loadmat("landmarks.mat")["landmarks"][i].copy()
    p[:, 0] = p[:, 0] * 0.5035 - 30.5
    p[:, 1] = p[:, 1] * 0.5035 - 38.05
    p[:, 2] *= 1000
    return v, f, n, p


CUR = ((0, 49), (49, 117), (117, 135), (135, 205))


def even(a, n):
    l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(a[:, :2], axis=0), axis=1))]
    t = np.linspace(0, l[-1], n)
    return np.stack([np.interp(t, l, a[:, k]) for k in range(3)], 1)


def one(name):
    from net import b as b0

    m = np.load("marks.npz")
    f = m["f"]
    I, W = m["I"], m["W"]
    mk = (b0[I] * W[..., None]).sum(1)
    keep = np.where(cKDTree(mk).query(b0)[0] < 15)[0]
    inv = -np.ones(len(b0), int)
    inv[keep] = np.arange(len(keep))
    b = b0[keep]
    f = inv[f]
    f = f[(f >= 0).all(1)]
    I = inv[I]
    V, Fv, N, p = scan(name)
    p = np.vstack([even(p[a:z], z - a) for a, z in CUR])
    T = cKDTree(V)
    c = (b[I] * W[..., None]).sum(1)
    c = np.vstack([c[a:z] for a, z in CUR])  # marks on ours
    # the far surroundings keep to a similarity of the marks
    mc, mp = c.mean(0), p.mean(0)
    H = (c - mc).T @ (p - mp)
    U, s, Vt = np.linalg.svd(H)
    G = np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))])
    Ro = Vt.T @ G @ U.T
    sc = np.trace(np.diag(s) @ G) / ((c - mc) ** 2).sum()
    P = (b - mc) @ Ro.T * sc + mp
    cc = (c - mc) @ Ro.T * sc + mp
    k = np.r_[0:205:2]
    P = P + RBFInterpolator(cc[k], (p - cc)[k], kernel="linear", smoothing=2.0)(P)
    n = len(b)
    e = np.unique(np.sort(np.r_[f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]], 1), axis=0)
    l = np.linalg.norm(b[e[:, 0]] - b[e[:, 1]], axis=1)
    w = 1 / np.maximum(l, 0.3)
    A = sp.coo_matrix((w, (e[:, 0], e[:, 1])), (n, n))
    A = A + A.T
    Lp = sp.diags(np.asarray(A.sum(1)).ravel()) - A
    Li = sp.diags(1 / np.asarray(A.sum(1)).ravel()) @ Lp
    LL = (Li.T @ Li).tocsc()
    B = sp.coo_matrix(
        (W.ravel(), (np.repeat(np.arange(205), 3), I.ravel())), (205, n)
    ).tocsr()
    for stiff, mark, lim, bend in (
        (400, 1.0, 8, 2),
        (120, 0.6, 6, 2),
        (40, 0.3, 5, 2),
        (15, 0.15, 4, 2),
        (8, 0.08, 3, 2),
        (5, 0.05, 2.5, 2),
        (4, 0.04, 2, 2),
    ):
        for _ in range(bend):
            pn = normals(P, f)
            q, qn, g = near(P, pn, T, V, Fv, N, lim)
            g = g.astype(float)
            # towards the surface fully, along it hardly; conjugate gradients, the stiff part solved beforehand
            g3 = g[:, None]
            t = p - B @ P
            h = q - P
            dot = (h * qn).sum(1, keepdims=True)
            rh = g3 * (qn * dot + 0.05 * h) + mark * 3 * (B.T @ t)
            if _ == 0:
                S0 = (
                    stiff * LL + mark * 3 * B.T @ B + sp.diags(0.35 * g + 1e-3)
                ).tocsc()
                lu = sl.splu(
                    S0, permc_spec="MMD_AT_PLUS_A", options={"SymmetricMode": True}
                )
                K0 = stiff * LL + mark * 3 * B.T @ B + 1e-4 * sp.eye(n)
            Ax = lambda x, g3=g3, qn=qn, K0=K0: (
                g3 * (qn * (x * qn).sum(1, keepdims=True) + 0.05 * x) + K0 @ x
            )
            x = lu.solve(rh)
            r = rh - Ax(x)
            z = lu.solve(r)
            d_ = z
            rz = (r * z).sum()
            for it in range(40):
                Ad = Ax(d_)
                al = rz / (d_ * Ad).sum()
                x += al * d_
                r -= al * Ad
                if np.abs(r).max() < 1e-4:
                    break
                z = lu.solve(r)
                rn = (r * z).sum()
                d_ = z + rn / rz * d_
                rz = rn
            P = P + x
    pn = normals(P, f)
    q, qn, g = near(P, pn, T, V, Fv, N, 3)
    off = np.abs(((P - q) * qn).sum(1))
    np.savez_compressed(
        f"fit/{name}.npz",
        keep=keep,
        f=f,
        P=P.astype(np.float32),
        off=off.astype(np.float32),
        near=g,
    )
    zone = P[:, 2] > p[:, 2].mean() - 14
    zone &= (np.abs(P[:, 0] - p[:, 0].mean()) < 24) & (
        np.abs(P[:, 1] - p[:, 1].mean()) < 36
    )
    return (
        name,
        round(float(np.median(off[zone])), 3),
        round(float(np.percentile(off[zone], 95)), 2),
        round(float((~g[zone]).mean()), 3),
        round(float(np.linalg.norm((B @ P) - p, axis=1).mean()), 2),
    )


if __name__ == "__main__":
    os.makedirs("fit", exist_ok=True)
    L = sys.argv[1:] or [f"pp{i}{k}" for i in IDS if i not in (1, 88, 96) for k in "LR"]
    with Pool(int(os.environ.get("N", "2"))) as q:
        for r in q.imap_unordered(one, L):
            print(*r, flush=True)
