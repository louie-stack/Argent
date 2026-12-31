# bash st.sh <times> [samples] [cols]: stills of the reel in two browsers at once, one sheet
O=../out/r21s; rm -rf $O; IFS=, read -ra T <<< "$1"; h=$(( (${#T[@]} + 1) / 2 )); A=$(IFS=,; echo "${T[*]:0:h}"); B=$(IFS=,; echo "${T[*]:h}")
node shoot.js exp still $O/a $A ${2:-5} 2>&1 | grep -E "ERR" & node shoot.js exp still $O/b $B ${2:-5} 2>&1 | grep -E "ERR" & wait
i=0; for f in $O/a/*.png $O/b/*.png; do mv $f $O/$(printf s%02d $i).png; i=$((i+1)); done; rmdir $O/a $O/b; python sheet.py $O $O.jpg ${3:-3} | tail -1
