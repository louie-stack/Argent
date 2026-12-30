# bash gen/kit/run_cards18.sh: the two card loops of round 18, in turns with whoever else needs the graphics card
B=~/tools/blender-5.2.3-windows-x64/blender.exe; cd "$(dirname "$0")/../.."
for c in ${*:-pool create}; do rm -rf gen/out/r18/$c
  for r in 0,36 36,72 72,108 108,144; do RANGE=$r bash gen/gpu.sh $B -b -P gen/kit/cards.py -- $c "gen/out/r18/$c" 144 anim 40 1080 900 2>&1 | grep -i "error:\|Traceback"; done
  n=$(ls gen/out/r18/$c | wc -l); echo $c $n; [ $n = 144 ] && AZURE=1 bash gen/kit/encode.sh gen/out/r18/$c '#121417' v2/media/card_${c}_dark 24 20; done
