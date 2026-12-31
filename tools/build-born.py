"""The measured heads (engine/born.js), made from their sources into engine/figure.bin.

   python tools/build-born.py ICT/FaceXModel [WORK]

ICT/FaceXModel is that folder of the ICT Face Model Light (University of Southern California, Institute for Creative Technologies; MIT licence, licences/ICT-FaceKit.txt): git clone https://github.com/ICT-VGL/ICT-FaceKit
WORK (./born-work) takes some 300 MB of what is worked out on the way and can be thrown away afterwards. Needs node, and Python with numpy, scipy, numba and Pillow. About five minutes.

  dump.cjs       the library's own net, from the engine: where its points are, how it is refined
  load.py        the model: its mean head, a hundred ways of differing, fifty-three expressions
  reg.py         the net laid on the mean head: rims of lids, lips and nostrils on theirs, the rest along the normals, evened out
  ear.py         the ear, whose folds that cannot follow: both ears laid flat, the same marks on both
  carry.py       the hundred ways and the expressions carried over to the net
  pack.py        all that, and the sums a reading needs, into engine/figure.bin ("born")
  common.cjs     what is usual among the words that say who somebody is: this head has it already ("born.common")
  dump-grow.cjs  the grown means as the engine makes them, and the kit's children beside them
  people.cjs     what the words for one people make of the mean head: those of Swedish descent
  man.py         the mean head led to where the average face of men lies: cheeks, jaw, temples, forehead (places.py, places.json); the grown means again after it
  woman.py       the mean head of women, from the mean man and the measures of both
  grow.py        the mean head at 1 to 18 years: a smooth warp of the grown one that brings 55 measures to their published values (growth.json, docs/GROWTH.md)
  growmix.py     evened out, balls of the eyes and lids seen to, and written as twelve shapes
  growpack.py    into engine/figure.bin ("born.grow")
  lids.py        the ways in which eyes alone differ, and the rows of points round the opening of the lids ("born.lids")
  quiet.cjs      the directions in which peoples and the sexes differ, worked out once ("born.quiet")
After it: node tools/later.cjs, and the tests."""
import os,subprocess,sys,time
H=os.path.dirname(os.path.abspath(__file__));B=os.path.join(H,'born');OUT=os.path.join(H,'..','engine','figure.bin')
if len(sys.argv)<2:sys.exit(__doc__)
env={**os.environ,'ICT':os.path.abspath(sys.argv[1])};work=os.path.abspath(sys.argv[2] if len(sys.argv)>2 else 'born-work')
for d in('dump','grow'):os.makedirs(os.path.join(work,d),exist_ok=True)
for name,*args in(('dump.cjs',),('load.py',),('reg.py',),('ear.py',),('carry.py',),('pack.py',OUT),('common.cjs',),('dump-grow.cjs',),('people.cjs',),('man.py',OUT),('dump-grow.cjs',),('woman.py',),('grow.py',),('growmix.py',),('growpack.py',OUT),('lids.py',OUT),('quiet.cjs',)):
    t=time.time();r=subprocess.run(['node' if name.endswith('.cjs') else sys.executable,os.path.join(B,name),*args],cwd=work,env=env,capture_output=True,text=True)
    if r.returncode:sys.exit(f'{name} failed\n{r.stdout[-1500:]}\n{r.stderr[-3000:]}')
    print(f'{name:14s} {time.time()-t:6.1f} s   {(r.stdout.strip().splitlines() or [""])[-1][:120]}',flush=True)
