import torch, torchaudio, os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chatterbox.tts import ChatterboxTTS
from lines import L
# python gen.py <out dir> <reference wav> <exaggeration> <cfg> <seeds,comma> [lines...]
out, REF, ex, cfg, seeds = sys.argv[1:6]; KEYS = sys.argv[6:] or list(L); os.makedirs(out, exist_ok=True)
m = ChatterboxTTS.from_pretrained(device='cuda')
for k in KEYS:
    for seed in map(int, seeds.split(',')):
        torch.manual_seed(seed); w = m.generate(L[k], audio_prompt_path=REF, exaggeration=float(ex), cfg_weight=float(cfg))
        torchaudio.save(f'{out}/{k}_{seed}.wav', w, m.sr); print(k, seed, round(w.shape[-1] / m.sr, 2), round(len(L[k].split()) / (w.shape[-1] / m.sr), 2), 'w/s', flush=True)
