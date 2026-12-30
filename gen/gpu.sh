# bash gen/gpu.sh <command...>: runs one heavy graphics job while holding the lock shared with other sessions on this computer.
# Our own jobs queue behind each other first, and each turn ends with a pause, so whoever else is waiting gets the next one.
T=/c/Users/Graph/AppData/Local/Temp; L=$T/gpu.lock; M=$T/gpu.argent
until mkdir "$M" 2>/dev/null; do sleep 2; done; trap 'rmdir "$M"' EXIT
until mkdir "$L" 2>/dev/null; do sleep 3; done
echo argent > "$L/who"; trap 'rm -f "$L/who"; rmdir "$L"; sleep 5; rmdir "$M"' EXIT
"$@"
