# bash rec19.sh: every line of the four films in the chosen narrator (v_echo), a film per turn on the graphics card
cd "$(dirname "$0")"; PY=/c/Users/Graph/Desktop/Buildstitch/Film/vo6/.venv/Scripts/python.exe
for g in "trade5 trade6 trade7 trade8 trade9" "earn1 earn2 earn3 earn4 earn5 earn6 earn7 earn8" "launch1 launch2 launch3 launch4 launch5 launch6 launch7 launch8" "diff1 diff2 hour1 native1 machine1 machine2 machine3 diff3"; do bash ../../../gpu.sh $PY gen.py v_echo 5,7,11 $g >> gen19.log 2>&1; echo "$g" $(date +%T); done
