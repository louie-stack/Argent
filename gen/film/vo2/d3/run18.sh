cd "$(dirname "$0")"; PY=/c/Users/Graph/Desktop/Buildstitch/Film/vo6/.venv/Scripts/python.exe
for k in earn8 launch1 launch2 launch8; do bash ../../../gpu.sh $PY gen.py v_fenrir 5,7,11,31,3,19 $k >> gen18.log 2>&1; ls v_fenrir/${k}_* ; done
$PY score.py v_fenrir "earn3|earn8|launch1|launch2|launch8" r18 2>/dev/null | grep -v "^##"
