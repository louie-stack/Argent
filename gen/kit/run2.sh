OUTF=C:/Users/Graph/AppData/Local/Temp/claude/68fc7d2f9e8750f1/5a45be50-0d68-45d1-9125-45fda8f46193/tasks/bmrmzprax.output
while ! grep -q ALLDONE $OUTF; do sleep 30; done
B=~/tools/blender-5.2.3-windows-x64/blender.exe
cd ~/Desktop/Argent/gen/kit; rm -rf ../out/ltc2
$B -b -P chain.py -- ltc C:/Users/Graph/Desktop/Argent/gen/out/ltc2 96 anim 48 2>&1 | grep -E "Error|Traceback"
bash encode.sh ../out/ltc2 eef0f3 ~/Desktop/Argent/v2/media/chain_ltc 24 20
echo LTCDONE
O=C:/Users/Graph/Desktop/Argent/gen/out; rm -rf ../out/nv_out ../out/nv_in
$B -b -P native.py -- out $O/nv_out 120 anim 36 1000 516 2>&1 | grep -E "Error|Traceback"
bash encode.sh ../out/nv_out eef0f3 ~/Desktop/Argent/v2/media/native_out 24 20
$B -b -P native.py -- in $O/nv_in 120 anim 36 1000 516 2>&1 | grep -E "Error|Traceback"
bash encode.sh ../out/nv_in ffffff ~/Desktop/Argent/v2/media/native_in 24 20
echo NVDONE
$B -b -P engine_sprites.py -- C:/Users/Graph/Desktop/Argent/gen/out/eng 128 2>&1 | grep -E "Error|Traceback"
cd ../out/eng && python -c "
from PIL import Image
import sys
for n in ['plinth','coin_s','coin_f']: Image.open(n+'.png').save(sys.argv[1]+'/'+n+'.webp', quality=90, method=6)" C:/Users/Graph/Desktop/Argent/v2/img/eng; cd ../../kit
rm -rf ../out/vearg; $B -b -P vearg.py -- $O/vearg 120 anim 36 900 2>&1 | grep -E "Error|Traceback"
bash encode.sh ../out/vearg 0b0d10 ~/Desktop/Argent/v2/media/vearg 24 20
echo ENGVDONE
