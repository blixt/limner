# Rebuilding the measured ears

Run the following in a fresh working directory outside the repository. It needs Node, Python, NumPy and SciPy. Set `ROOT` to the checkout, `MESHES` to the directory of ASCII PLY files from [HUTUBS](https://doi.org/10.14279/depositonce-8487), and `MARKS` to the [Fantini et al. supplementary data](https://doi.org/10.5281/zenodo.12698286) directory containing `landmarks.mat`. Both sources are CC BY 4.0. See [the credits and changes](../../NOTICES.md).

```sh
T="$ROOT/tools/ears"
node "$T/dump.cjs" .
cp "$MARKS/landmarks.mat" .
python "$T/crop.py" "$MESHES"
python "$T/marks.py"
python "$T/reg.py"
python "$T/model.py"
python "$T/out.py"
python "$ROOT/tools/build-ears.py" ear-net.npz ear-net.js
```

The dump takes the original vertices before the ear is fitted. The marks locate four curves on that template. Recheck the marks if the head or its vertex order changes. Registration lays each side over the template using the landmarks first, then the surfaces. To repeat a single registration, pass a scan name such as `pp10L` to `reg.py`. Set `N` for the worker count (default 2).

The model gives each person equal weight. It excludes the two mannequin scans and the repeated subject. It estimates a mean, sixteen principal components and the correlation of the two sides for each component. The final step blends the attachment into the skin. Dimensions in the exchange file are decimetres and each component is one standard deviation. Signs of individual components may change between linear algebra implementations.

Check the result against `engine/ear-net.js`. Only the packed aggregate belongs in the engine. Keep source meshes, landmarks, registrations and individual scores outside the checkout.
