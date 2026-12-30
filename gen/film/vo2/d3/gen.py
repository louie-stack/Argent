import torch, torchaudio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chatterbox.tts import ChatterboxTTS
from lines import L
m = ChatterboxTTS.from_pretrained(device='cuda')
SET = {'mic': ('C:/Users/Graph/Desktop/Buildstitch/Film/vo6/ref_michael.wav', .6, .4), 'liam': ('../ref_liam.wav', .6, .4), 'house': (None, .6, .4), 'house2': (None, .5, .3), 'fenrir': ('ref/am_fenrir.wav', .6, .4), 'george': ('ref/bm_george.wav', .6, .4), 'heart': ('ref/af_heart.wav', .6, .4), **{'v_' + n: (f'ref/{r}.wav', .55, .35) for n, r in (('fenrir', 'am_fenrir'), ('george', 'bm_george'), ('heart', 'af_heart'), ('emma', 'bf_emma'), ('puck', 'am_puck'), ('onyx', 'am_onyx'), ('eric', 'am_eric'), ('echo', 'am_echo'), ('fable', 'bm_fable'), ('bella', 'af_bella'), ('sarah', 'af_sarah'))}}
for tag in sys.argv[1].split(','):
    ref, ex, cfg = SET[tag]; kw = {'audio_prompt_path': ref} if ref else {};  os.makedirs(tag, exist_ok=True)
    for k in (sys.argv[3:] or list(L)):
        for s in map(int, sys.argv[2].split(',')):
            torch.manual_seed(s); w = m.generate(L[k], **kw, exaggeration=ex, cfg_weight=cfg)
            torchaudio.save(f'{tag}/{k}_{s}.wav', w, m.sr); print(tag, k, s, round(w.shape[-1] / m.sr, 2), flush=True)
