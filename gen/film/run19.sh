# bash run19.sh <film> <seconds>: one film in the chosen narrator, in 8 s pieces, taking turns on the graphics card; then join, add sound, check
cd "$(dirname "$0")"; PY=/c/Users/Graph/Desktop/Buildstitch/Film/vo6/.venv/Scripts/python.exe; f=$1; last=$(python -c "import math;print(math.ceil($2/8)-1)"); O=$(pwd -W)/../out/film19/$f; rm -rf "$O"; mkdir -p "$O"; : > "$O/l.txt"
for k in $(seq 0 $last); do LAST=$last bash ../gpu.sh bash parts.sh $f "$O" ${SMP:-20} $k; grep -h ERR "$O/p$k.log"; [ -f "$O/p$k.mp4" ] || { echo missing $k; exit 1; }; echo "file 'p$k.mp4'" >> "$O/l.txt"; done
(cd "$O"; ffmpeg -y -loglevel error -f concat -safe 0 -i l.txt -c copy $f.mp4; cp p0.json $f.json; ffprobe -v error -show_entries stream=nb_frames,duration -of csv=p=0 $f.mp4)
$PY mux.py $f "$O/$f.mp4" && $PY vo2/check.py $f; date +%T
