"""The 205 places of the scans' four curves on our net (marked by eye in profile, pixels of .06 mm), as weights over its points."""

from net import b, f, np
from reg import normals

M = {
    "rim_outer": (
        0,
        49,
        {
            0: (185, 172),
            4: (255, 118),
            8: (335, 102),
            12: (440, 148),
            16: (520, 232),
            20: (565, 338),
            24: (573, 455),
            28: (552, 560),
            32: (510, 658),
            36: (450, 752),
            40: (385, 835),
            44: (292, 908),
            48: (190, 960),
        },
    ),
    "bowl": (
        49,
        117,
        {
            49: (325, 565),
            52: (290, 535),
            56: (240, 485),
            60: (195, 470),
            64: (155, 540),
            68: (132, 590),
            72: (108, 645),
            76: (118, 690),
            80: (180, 692),
            84: (250, 678),
            88: (325, 655),
            92: (375, 620),
            96: (403, 565),
            100: (410, 510),
            104: (396, 462),
            108: (362, 425),
            112: (322, 395),
            116: (283, 372),
        },
    ),
    "triangular_hollow": (
        117,
        135,
        {
            117: (265, 178),
            120: (300, 200),
            124: (330, 245),
            128: (332, 300),
            132: (310, 355),
            134: (295, 372),
        },
    ),
    "rim_inner": (
        135,
        205,
        {
            135: (360, 530),
            140: (300, 452),
            144: (262, 425),
            148: (222, 372),
            152: (207, 305),
            156: (222, 215),
            160: (262, 178),
            164: (325, 166),
            168: (395, 185),
            172: (455, 240),
            176: (497, 312),
            180: (520, 400),
            184: (524, 490),
            188: (512, 585),
            192: (485, 660),
            196: (445, 722),
            200: (395, 780),
            204: (338, 830),
        },
    ),
}
from scipy.interpolate import PchipInterpolator


def places():
    q = np.zeros((205, 2))
    for a, z, m in M.values():
        k = sorted(m)
        j = np.arange(a, z)
        q[a:z, 0] = PchipInterpolator(k, [m[i][0] for i in k])(j)
        q[a:z, 1] = PchipInterpolator(k, [m[i][1] for i in k])(j)
    return np.c_[-52 + q[:, 0] * 0.06, 694 - q[:, 1] * 0.06]


def hit(P, f, q):
    """side view: the outermost triangle at each place; beside the outline the nearest point of the outline"""
    a, bb, c = P[f[:, 0]], P[f[:, 1]], P[f[:, 2]]
    n = np.cross(bb - a, c - a)
    front = n[:, 2] > 1e-6
    g = f[front]
    a, bb, c = a[front], bb[front], c[front]
    I = np.zeros((len(q), 3), int)
    W = np.zeros((len(q), 3))
    for i, (x, y) in enumerate(q):
        for r in range(40):
            best = None
            for t in np.linspace(0, 2 * np.pi, max(1, r * 6), endpoint=False):
                X, Y = x + r * 0.1 * np.cos(t), y + r * 0.1 * np.sin(t)
                d = (bb[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (
                    bb[:, 1] - a[:, 1]
                )
                u = (
                    (X - a[:, 0]) * (c[:, 1] - a[:, 1])
                    - (c[:, 0] - a[:, 0]) * (Y - a[:, 1])
                ) / d
                v = (
                    (bb[:, 0] - a[:, 0]) * (Y - a[:, 1])
                    - (X - a[:, 0]) * (bb[:, 1] - a[:, 1])
                ) / d
                k = np.where((u >= 0) & (v >= 0) & (u + v <= 1))[0]
                if len(k):
                    z = a[k, 2] * (1 - u[k] - v[k]) + bb[k, 2] * u[k] + c[k, 2] * v[k]
                    j = z.argmax()
                    if z[j] > P[:, 2].max() - 34 and (best is None or z[j] > best[0]):
                        best = (
                            z[j],
                            g[k[j]],
                            (1 - u[k[j]] - v[k[j]], u[k[j]], v[k[j]]),
                        )
            if best:
                I[i] = best[1]
                W[i] = best[2]
                break
    return I, W


if __name__ == "__main__":
    G = f if normals(b, f)[:, 2].mean() > 0 else f[:, ::-1]
    q = places()
    I, W = hit(b, G, q)
    p = (b[I] * W[..., None]).sum(1)
    np.savez("marks.npz", I=I, W=W, f=G)
    print("off", np.linalg.norm(p[:, :2] - q, axis=1).max().round(2))
