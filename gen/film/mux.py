# python mux.py <film> <silent.mp4>: narration on the film's own beats, a music bed that ducks under it, web encode, poster, captions, films.js entry
import json, sys, os, re, subprocess as sp
H = os.path.dirname(os.path.abspath(__file__)); V = H + '/../../v2/'; f, src = sys.argv[1:3]
I = json.load(open(src.replace('.mp4', '.json'))); B = {k: v for k, v in I['beats'].items() if k != 'end'}; N = I['len']; T = json.load(open(H + '/vo2/text.json'))
MUSIC = os.path.expanduser('~/kalqix-avail/public/audio/masking-the-masters_mixkit-552.mp3')      # Mixkit licence: free to use, no credit needed
BED = {'exp': 0, 'trade': 24.24, 'earn': 72.73, 'launch': 121.2, 'different': 48.48}[f]                       # where each film enters the track (bar lines at 99 bpm)
POST = {'exp': 12.75, 'trade': 4.75, 'earn': 4.3, 'launch': 2.7, 'different': 10.62}[f]
BEDW = {'exp': H + '/vo2/d3/bed_exp.wav', 'different': H + '/vo2/d3/bed.wav', 'trade': H + '/vo2/d3/soft_d.wav', 'earn': H + '/vo2/d3/soft_earn.wav', 'launch': H + '/vo2/d3/soft_launch.wav'}.get(f); BEDW = os.environ.get('BEDF') or BEDW      # a bed already cut to this film's hits (vo2/d3/bed.py)
LIFT = 'lutyuv=y=clip(val+2\\,16\\,235):v=val+1'      # gives back the 3 levels the frame conversion loses in the darks
inp, fl = [], []
for i, (k, (a, b)) in enumerate(B.items()): inp += ['-i', f'{H}/vo2/cut/{k}.wav']; fl.append(f'[{i}:a]aresample=48000,adelay={round(a * 1000)}:all=1[a{i}]')
n = len(B); fl.append(''.join(f'[a{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=4200:t=q:w=1.2:g=1.5,acompressor=threshold=-22dB:ratio=2.2:attack=12:release=160:makeup=1.4,apad,atrim=0:{N:.3f},asplit[v][key]')
fl.append(f'[{n}:a]volume=-15dB,equalizer=f=2400:t=q:w=1.2:g=-2.5[m0]' if BEDW else f'[{n}:a]atrim={BED}:{BED + N + .1:.3f},asetpts=PTS-STARTPTS,aresample=48000,loudnorm=I=-19:TP=-3:LRA=9,aresample=48000,equalizer=f=2200:t=q:w=1.4:g=-3,afade=t=in:d=0.25,afade=t=out:st={N - 2.0:.3f}:d=2.0[m0]')
fl.append('[m0][key]sidechaincompress=threshold=0.02:ratio=' + ('3.2:attack=40:release=380' if BEDW else '5:attack=60:release=520') + ':makeup=1[m]')
fl.append(f'[v][m]amix=inputs=2:normalize=0:weights=1 {0.8 if BEDW else 0.62}[mix]')
wav = src.replace('.mp4', '_mix.wav'); sp.run(['ffmpeg', '-y', '-loglevel', 'error', *inp, '-i', BEDW or MUSIC, '-filter_complex', ';'.join(fl), '-map', '[mix]', '-t', f'{N:.3f}', '-ar', '48000', '-ac', '2', wav], check=True)
# two-pass loudness, so the level is a plain gain and nothing pumps
r = sp.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; j = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
g = -16 - float(j['input_i']); o = f'{V}media/film_{f}'
if '--audio' in sys.argv: print(f, j['input_i'], j['input_tp'], j['input_lra']); sys.exit()
sp.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-i', wav, '-map', '0:v', '-map', '1:a', '-af', f'volume={g:.2f}dB,alimiter=limit=0.84:level=0', *(['-vf', LIFT] if BEDW else []), '-c:v', 'libx264', '-preset', 'slower', '-crf', '26' if BEDW else '27', '-aq-mode', '3', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '160k', '-ac', '2', '-ar', '48000', '-movflags', '+faststart', '-t', f'{N:.3f}', o + '.mp4'], check=True)
sp.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(POST), '-i', src, *(['-vf', LIFT] if BEDW else []), '-frames:v', '1', '-q:v', '3', o + '.jpg'], check=True)
ts = lambda s: f'{int(s//3600):02d}:{int(s//60)%60:02d}:{s%60:06.3f}'
fix = lambda s: s.replace('A R G', 'ARG').replace('Lit V M', 'LitVM').replace('ninety percent', '90%').replace('nineteen percent', '19%').replace('Argent Machine', 'ARGENT Machine').replace('eight hundred and fifty million dollars', '$850 million').replace('forty million', '$40 million').replace('S and P five hundred', 'S&P 500').replace('Giga Dex', 'GIGA DEX')
# captions: one sentence (or clause) at a time, on the words
W = json.load(open(H + '/vo2/words.json')); cues = []
for k, (a, b) in B.items():
    ws = T[k].split(); cur = []; st = 0
    for i, x in enumerate(ws):
        cur.append(x); full = len(' '.join(cur))
        if i == len(ws) - 1 or (x[-1] in '.?!' and full > 14) or (x[-1] == ',' and full > 30 and len(' '.join(ws[i + 1:])) > 12): cues.append([a + W[k][st][0], a + (W[k][i + 1][0] if i + 1 < len(ws) else b - a + .3), fix(' '.join(cur))]); cur = []; st = i + 1
open(o + '.vtt', 'w', encoding='utf8').write('WEBVTT\n\n' + '\n'.join(f'{ts(a)} --> {ts(b)}\n{t}\n' for a, b, t in cues))
p = V + 'js/films.js'; s = open(p, encoding='utf8').read(); m = re.search(r'window\.__films = (\{.*\});', s, re.S)
try: D = json.loads(m.group(1))
except Exception: D = {}
D[f] = {'len': int(N)}
if I['at']: D[f]['at'] = {k: round(v, 2) for k, v in I['at'].items()}
open(p, 'w', encoding='utf8').write('// written by gen/film/mux.py: length in seconds, and where each chapter starts\nwindow.__films = ' + json.dumps(D) + ';\n'); print(f, round(N, 1), 's', os.path.getsize(o + '.mp4') // 1024, 'KB', 'gain', round(g, 1))
