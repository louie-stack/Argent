# bash parts.sh <film> <out dir> <samples> <names...>: renders 8-second pieces, two at a time. Piece k covers k*8 .. k*8+8 s
f=$1; O=$2; n=$3; shift 3; go() { local e=$(( ($1 + 1) * 8 )); [ $1 = ${LAST:-6} ] && e=; node shoot.js $f full "$O/p$1.mp4" $n $(( $1 * 8 )) $e > "$O/p$1.log" 2>&1; }
while [ $# -gt 0 ]; do go $1 & [ -n "$2" ] && go $2 & wait; shift; [ $# -gt 0 ] && shift; done
