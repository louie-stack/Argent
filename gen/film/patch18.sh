# bash patch18.sh <film> <piece>: re-render one piece and rebuild the film around it
cd "$(dirname "$0")"; PY=/c/Users/Graph/Desktop/Buildstitch/Film/vo6/.venv/Scripts/python.exe; f=$1; O=$(pwd -W)/../out/film18/$f; last=6; [ $f = launch ] && last=5
cp "$O/p$2.mp4" "$O/old_p$2.mp4"; LAST=$last bash ../gpu.sh bash parts.sh $f "$O" 20 $2; grep -h ERR "$O/p$2.log"
(cd "$O"; for x in old_p$2 p$2; do ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $x.mp4; done; ffmpeg -y -loglevel error -f concat -safe 0 -i l.txt -c copy $f.mp4)
$PY mux.py $f "$O/$f.mp4" && $PY vo2/check.py $f | head -1
