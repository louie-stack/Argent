# bash run_tok20.sh <out dir> <size> <samples> <tokens...>
B=~/tools/blender-5.2.3-windows-x64/blender.exe; o=$1; s=$2; n=$3; shift 3; cd "$(dirname "$0")"; for t in "$@"; do "$B" -b -P tokens.py -- $t "$o" $s $n 2>&1 | grep -E "Error|error|Saved|line " ; done
