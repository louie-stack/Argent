B=~/tools/blender-5.2.3-windows-x64/blender.exe
cd ~/Desktop/Argent/gen/kit; O=C:/Users/Graph/Desktop/Argent/gen/out
rm -rf ../out/vearg ../out/machine ../out/nv_out ../out/nv_in
$B -b -P vearg.py -- $O/vearg 120 anim 36 900 2>&1 | grep -E "Error|Traceback" ; echo vearg-done
bash encode.sh ../out/vearg 0b0d10 ~/Desktop/Argent/v2/media/vearg 24 20
$B -b -P machine.py -- $O/machine 96 anim 36 900 900 2>&1 | grep -E "Error|Traceback" ; echo machine-done
bash encode.sh ../out/machine 0b0d10 ~/Desktop/Argent/v2/media/machine 24 20
$B -b -P native.py -- out $O/nv_out 120 anim 36 1000 516 2>&1 | grep -E "Error|Traceback" ; echo nvout-done
bash encode.sh ../out/nv_out eef0f3 ~/Desktop/Argent/v2/media/native_out 24 20
$B -b -P native.py -- in $O/nv_in 120 anim 36 1000 516 2>&1 | grep -E "Error|Traceback" ; echo nvin-done
bash encode.sh ../out/nv_in ffffff ~/Desktop/Argent/v2/media/native_in 24 20
echo ALLDONE
