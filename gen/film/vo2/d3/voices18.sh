# bash voices18.sh: new narrator options, each reading the opening of the Trade film
cd "$(dirname "$0")"; PY=/c/Users/Graph/Desktop/Buildstitch/Film/vo6/.venv/Scripts/python.exe
for v in v_onyx,v_eric v_echo,v_fable v_bella,v_sarah; do bash ../../../gpu.sh $PY gen.py $v 5,7,11 trade1 trade2 trade3 trade4 >> gen18v.log 2>&1; date +%T; done
$PY score.py v_onyx,v_eric,v_echo,v_fable,v_bella,v_sarah trade v18 2>/dev/null
