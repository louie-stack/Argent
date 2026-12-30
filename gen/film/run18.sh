# bash run18.sh: Earn and Create a pool (key: launch), in pieces, taking turns on the graphics card; then join and add sound
cd "$(dirname "$0")"; PY=/c/Users/Graph/Desktop/Buildstitch/Film/vo6/.venv/Scripts/python.exe
set -o pipefail; for f in ${*:-launch earn}; do O=$(pwd -W)/../out/film18/$f; mkdir -p "$O"; last=6; [ $f = launch ] && last=5
  for k in $(seq 0 $last); do LAST=$last bash ../gpu.sh bash parts.sh $f "$O" 20 $k; grep -h "ERR" "$O/p$k.log"; done
  [ $(ls "$O"/p?.mp4 | wc -l) = $((last + 1)) ] || { echo missing pieces; exit 1; }
  (cd "$O"; for k in $(seq 0 $last); do echo "file 'p$k.mp4'"; done > l.txt; ffmpeg -y -loglevel error -f concat -safe 0 -i l.txt -c copy $f.mp4; cp p0.json $f.json; ffprobe -v error -show_entries stream=nb_frames,duration -of csv=p=0 $f.mp4)
  $PY mux.py $f "$O/$f.mp4" && $PY vo2/check.py $f; done; date
