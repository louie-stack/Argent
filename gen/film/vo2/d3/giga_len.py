"""How long each take spends on "Giga Dex": as letters it is over a second and a half, as words well under one."""
import glob, os; os.environ['HF_HUB_OFFLINE'] = '1'; from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4)
for f in sorted(glob.glob('old_exp/exp2_*.wav') + glob.glob('r21_exp/exp2_*.wav') + glob.glob('v_echo/exp2_*.wav') + glob.glob('v_echo/xp2b_*.wav')):
    W = [x for s in m.transcribe(f, word_timestamps=True, beam_size=5, condition_on_previous_text=False)[0] for x in s.words]; i = max(k for k, x in enumerate(W) if x.word.strip().lower().startswith('called')); print(f, round(W[-1].end - W[i].end, 2), ''.join(x.word for x in W[i:]), flush=True)
