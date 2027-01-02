"""Pack a registered mean ear and its principal components. No single scans.

python tools/build-ears.py REGISTERED.npz engine/ear-net.js
ids and mirror are corresponding point numbers on the fine figure. mean
and comps use the same local axes, in dm (out, up, forward). Each mode
already includes one standard deviation. w is zero on the fixed skin
and one on cartilage. Requires numpy and scipy.
"""
import argparse, base64, json
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree

def samples(mean, modes):
    # Near the cheek and on smooth stretches the modes move almost
    # together. Store two neighbours if their average represents all
    # sixteen displacements to within .09 mm RMS on a random ear.
    near = cKDTree(mean).query(mean, min(96, len(mean)))[1]
    values = modes.transpose(1, 0, 2).reshape(len(mean), -1)
    saved = np.zeros_like(values)
    selected = np.zeros(len(mean), bool)
    pairs = []
    for j, neighbours in enumerate(near):
        u = neighbours[selected[neighbours]][:8]
        if len(u):
            v = saved[u]
            err = ((values[j] - .5*(v[:,None,:]+v))**2).sum(axis=2)
            x, y = np.unravel_index(err.argmin(), err.shape)
            if err[x,y] < .09**2:
                pairs.append((u[x], u[y]))
                continue
        selected[j] = True
        saved[j] = values[j]
    return np.r_[np.flatnonzero(selected), np.flatnonzero(~selected)], selected.sum(), pairs


def pack(data):
    ids, right = data['ids'], data['mirror']
    n = len(ids)
    mean = np.asarray(data['mean'], float)*100
    modes = np.asarray(data['comps'], float)*100
    blend = np.asarray(data['w'], float)
    if mean.shape != (n, 3) or modes.shape != (16, n, 3) or blend.shape != (n,):
        raise ValueError('inconsistent ear dimensions')
    if not all(np.isfinite(v).all() for v in (mean, modes, blend)):
        raise ValueError('non-finite basis value')
    if np.max(np.abs(mean)) >= 327.67 or blend.min() < 0 or blend.max() > 1:
        raise ValueError('mean or blend outside representable range')
    if len(right) != n or len(np.unique(np.r_[ids, right])) != 2*n or min(ids.min(), right.min()) < 0:
        raise ValueError('expected distinct left and right point numbers')
    scale = np.maximum(1e-8, np.abs(modes).max(axis=(1, 2)) / 127)
    if n > 65535:
        raise ValueError('too many points for a 16-bit index')
    order, count, pairs = samples(mean, modes)
    inverse = np.argsort(order)
    links = inverse[np.asarray(pairs, int)]
    quant = np.rint(modes[:,order[:count]]/scale[:,None,None]).astype('i1')
    parts = [np.asarray([ids[order], right[order]], '<u4'), np.rint(mean[order]*100).astype('<i2'),
             links.astype('<u2'), np.rint(blend[order]*255).astype('u1'), quant]
    raw = b''.join(a.tobytes() for a in parts)
    corr = np.asarray(data['left_right'], float)
    if corr.shape != (16,) or not np.all(np.abs(corr) <= 1):
        raise ValueError('invalid bilateral correlations')
    return dict(n=n, count=int(count), scale=scale.tolist(), corr=corr.tolist(), data=base64.b64encode(raw).decode('ascii'))

if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('registered', type=Path)
    args.add_argument('out', type=Path)
    opt = args.parse_args()
    with np.load(opt.registered) as source:
        encoded = pack(source)
    opt.out.write_text("""/* Aggregate ear shape and variation, registered and quantised by tools/build-ears.py.
   The HUTUBS head-related transfer function (HRTF) database, F. Brinkmann, M. Dinakaran,
   R. Pelzer, J. J. Wohlgemuth, F. Seipel, D. Voss, P. Grosche, S. Weinzierl, TU Berlin 2019,
   https://doi.org/10.14279/depositonce-8487. Ear curves from D. Fantini, S. Ntalampiras,
   G. Presti, F. Avanzini, 2024, https://doi.org/10.5281/zenodo.12698286.
   Both sources averaged and adapted under https://creativecommons.org/licenses/by/4.0/ */
SI.earNet=""" + json.dumps(encoded, separators=(',', ':')) + '\n')
