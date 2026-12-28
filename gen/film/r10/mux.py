# python mux.py <film> <silent.mp4>: narration (placed on the film's own beats, levelled), web encode, poster, captions, films.js entry
import json, sys, os, re, subprocess as sp
H = os.path.dirname(os.path.abspath(__file__)); V = H + '/../../v2/'; f, src = sys.argv[1:3]
I = json.load(open(src.replace('.mp4', '.json'))); B = {k: v for k, v in I['beats'].items() if k != 'end'}
T = dict(l.rstrip('\n').split('\t') for l in open(H + '/script.txt', encoding='utf8') if l.strip())
inp, fl = [], []
for i, (k, (a, b)) in enumerate(B.items()): inp += ['-i', f'{H}/vo/{k}.wav']; fl.append(f'[{i+1}:a]aresample=48000,adelay={round(a*1000)}:all=1[a{i}]')
fl.append(''.join(f'[a{i}]' for i in range(len(B))) + f'amix=inputs={len(B)}:normalize=0,highpass=f=70,loudnorm=I=-17:TP=-2:LRA=7,aresample=48000,apad,atrim=0:{I["len"]:.3f}[a]')
o = f'{V}media/film_{f}'
sp.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, *inp, '-filter_complex', ';'.join(fl), '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-aq-mode', '3', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-movflags', '+faststart', o + '.mp4'], check=True)
sp.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '2.4', '-i', src, '-frames:v', '1', '-q:v', '3', o + '.jpg'], check=True)
ts = lambda s: f'{int(s//3600):02d}:{int(s//60)%60:02d}:{s%60:06.3f}'
fix = lambda s: s.replace('A R G', 'ARG').replace('ninety percent', '90%').replace('Argent Machine', 'ARGENT Machine')
open(o + '.vtt', 'w', encoding='utf8').write('WEBVTT\n\n' + '\n'.join(f'{ts(a)} --> {ts(b+.35)}\n{fix(T[k])}\n' for k, (a, b) in B.items()))
p = V + 'js/films.js'; s = open(p, encoding='utf8').read(); m = re.search(r'window\.__films = (\{.*\});', s, re.S)
try: D = json.loads(m.group(1))
except Exception: D = {}
D[f] = {'len': int(I['len'])}
if I['at']: D[f]['at'] = {k: round(v, 2) for k, v in I['at'].items()}
open(p, 'w', encoding='utf8').write('// written by gen/film/mux.py: length in seconds, and where each chapter starts\nwindow.__films = ' + json.dumps(D) + ';\n'); print(f, round(I['len'], 1), os.path.getsize(o + '.mp4') // 1024, 'KB')
