"""Our net's left ear in the scans' frame: X back, Y up, Z out, mm. Use only the region round the ear."""

import numpy as np

R = np.fromfile("rest.bin", "<f4").reshape(-1, 3).astype(float)
F = np.fromfile("idx.bin", "<u4").reshape(-1, 3).astype(int)
B = np.fromfile("before.bin", "<f4").reshape(-1, 3).astype(float)


def fr(P):
    return np.stack([-P[:, 2], P[:, 1], P[:, 0]], 1) * 100


on = (
    (R[:, 0] > 0.45)
    & (R[:, 1] > 6.55)
    & (R[:, 1] < 7.65)
    & (R[:, 2] > 0.0)
    & (R[:, 2] < 1.05)
)
ids = np.where(on)[0]
inv = -np.ones(len(R), int)
inv[ids] = np.arange(len(ids))
f = inv[F]
f = f[(f >= 0).all(1)]
b = fr(B)[ids]
