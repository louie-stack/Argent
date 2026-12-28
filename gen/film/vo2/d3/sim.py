"""How close is each voice to the ones that must not be reused? 1.0 = same speaker (Chatterbox's own speaker encoder)."""
import glob, os, numpy as np, librosa, torch
from chatterbox.tts import ChatterboxTTS, REPO_ID
from chatterbox.models.voice_encoder import VoiceEncoder
from huggingface_hub import hf_hub_download
from safetensors.torch import load_file
v = VoiceEncoder(); v.load_state_dict(load_file(hf_hub_download(REPO_ID, 've.safetensors'))); v.eval()
e = lambda fs: (lambda q: q / np.linalg.norm(q))(np.mean(v.embeds_from_wavs([librosa.load(f, sr=16000)[0] for f in fs], sample_rate=16000), 0))
R = {'ruled out': e(sorted(glob.glob('mic/*_31.wav'))), 'old Argent': e(sorted(glob.glob('old/cut/diff*.wav')) or sorted(glob.glob('../cut/trade*.wav')))}
for d in ('house', 'fenrir', 'george', 'heart'):
    f = glob.glob(d + '/*.wav')
    if f: q = e(f); print(d, {k: round(float(q @ x), 2) for k, x in R.items()})
