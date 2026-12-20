B=~/tools/blender-5.2.3-windows-x64/blender.exe
cd ~/Desktop/Argent/gen/kit; O=C:/Users/Graph/Desktop/Argent/gen/out; M=~/Desktop/Argent/v2/media
for m in out in; do rm -rf ../out/nv_$m; $B -b -P native.py -- $m $O/nv_$m 120 anim 36 1000 516 2>&1 | grep -E "Error|Traceback"; done
bash encode.sh ../out/nv_out eef0f3 $M/native_out 24 20; bash encode.sh ../out/nv_in ffffff $M/native_in 24 20; echo NV
for w in ltc litvm argent; do rm -rf ../out/ch_$w; $B -b -P chain.py -- $w $O/ch_$w 96 anim 40 2>&1 | grep -E "Error|Traceback"; bash encode.sh ../out/ch_$w eef0f3 $M/chain_$w 24 20; echo CH_$w; done
$B -b -P engine_sprites.py -- $O/eng 128 2>&1 | grep -E "Error|Traceback"
python -c "
from PIL import Image
import sys
for n in ['plinth','coin_s','coin_f']: Image.open(sys.argv[2]+'/'+n+'.png').save(sys.argv[1]+'/'+n+'.webp', quality=90, method=6)" C:/Users/Graph/Desktop/Argent/v2/img/eng C:/Users/Graph/Desktop/Argent/gen/out/eng; echo ENG
rm -rf ../out/vearg; $B -b -P vearg.py -- $O/vearg 120 anim 36 900 2>&1 | grep -E "Error|Traceback"; bash encode.sh ../out/vearg 0b0d10 $M/vearg 24 20; echo VEARG
rm -rf ../out/machine; $B -b -P machine.py -- $O/machine 96 anim 36 900 900 2>&1 | grep -E "Error|Traceback"; bash encode.sh ../out/machine 0b0d10 $M/machine 24 20; echo MACHINE
echo ALL3
