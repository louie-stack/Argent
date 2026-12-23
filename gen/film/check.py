# transcribe the finished films on the CPU and print them with timings, to read against script.txt
import sys, os, subprocess, numpy as np
os.environ['HF_HUB_OFFLINE'] = '1'
from faster_whisper import WhisperModel
H = os.path.dirname(os.path.abspath(__file__)); m = WhisperModel('small.en', device='cpu', compute_type='int8')
for f in sys.argv[1:] or ('trade', 'launch', 'earn', 'different'):
    seg, _ = m.transcribe(np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{H}/../../v2/media/film_{f}.mp4', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32), beam_size=5); print('==', f)
    for s in seg: print(f'{s.start:6.1f} {s.end:6.1f} {s.text.strip()}')
