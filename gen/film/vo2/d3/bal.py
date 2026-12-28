"""Voice against music for the "different" film, every half second, and the mix's transcript. cwd gen/"""
import json,numpy as np,librosa
I=json.load(open('out/film15/different.json'));y,sr=librosa.load('out/film15/different_mix.wav',sr=16000);v=np.zeros(len(y)+16000)
for k,z in I['beats'].items():
    if k=='end':continue
    x,_=librosa.load(f'film/vo2/cut/{k}.wav',sr=16000);i=int(z[0]*16000);v[i:i+len(x)]+=x
hop=8000;db=lambda q:20*np.log10(np.sqrt(np.mean(q**2))+1e-6);R=range(0,len(y)-hop,hop);sp=[db(v[i:i+hop])>-40 for i in R];m=[db(y[i:i+hop]) for i in R]
print('mix  ',' '.join(f'{a:.0f}{"" if s else "*"}' for a,s in zip(m,sp)),'  (* = music alone)')
print('speech',round(np.mean([a for a,s in zip(m,sp) if s]),1),'music alone',round(np.mean([a for a,s in zip(m,sp) if not s]),1))
from faster_whisper import WhisperModel
s,_=WhisperModel('small.en',device='cpu',compute_type='int8').transcribe(y,beam_size=5);print(' '.join(g.text.strip() for g in s))
