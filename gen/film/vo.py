# Local Kokoro (Apache-2.0) narration. python vo.py <speed> <voice>  -> vo/<key>.wav + vo/len.json
import sys, os, json, soundfile as sf
from kokoro_onnx import Kokoro
M = 'C:/Users/Graph/Desktop/Buildstitch/Film/vo5/'
k = Kokoro(M + 'kokoro-v1.0.onnx', M + 'voices-v1.0.bin'); here = os.path.dirname(os.path.abspath(__file__)); L = {}
for line in open(here + '/script.txt', encoding='utf8'):
    if not line.strip(): continue
    key, txt = line.rstrip('\n').split('\t')
    a, sr = k.create(txt, voice=sys.argv[2], speed=float(sys.argv[1]), lang='en-us')
    sf.write(f'{here}/vo/{key}.wav', a, sr); L[key] = round(len(a) / sr, 3); print(key, L[key])
json.dump(L, open(here + '/vo/len.json', 'w'))
