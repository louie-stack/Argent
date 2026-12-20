B=~/tools/blender-5.2.3-windows-x64/blender.exe
cd ~/Desktop/Argent/gen/kit
for w in ltc litvm argent; do rm -rf ../out/chain_$w; $B -b -P chain.py -- $w C:/Users/Graph/Desktop/Argent/gen/out/chain_$w 96 anim 48 2>&1 | grep -E "FRAME|Error" | tail -1; done
echo ALLDONE
