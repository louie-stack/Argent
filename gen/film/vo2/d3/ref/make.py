"""Reference timbres for the voice options: Kokoro voices (Apache licence), none of them am_michael or am_liam (both ruled out)."""
import soundfile as sf
from kokoro_onnx import Kokoro
M='C:/Users/Graph/Desktop/Buildstitch/Film/vo5/'; k=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin')
T="So here's the thing. Most of us never stop to ask where the money goes, we just click and hope for the best. Let me show you how this one works, because honestly, it's a lot simpler than you'd think."
for v,s,l in (('am_fenrir',1.0,'en-us'),('bm_george',1.0,'en-gb'),('af_heart',1.0,'en-us'),('bf_emma',1.0,'en-gb'),('am_puck',1.0,'en-us')):
    a,sr=k.create(T,voice=v,speed=s,lang=l); sf.write(f'ref/{v}.wav',a,sr); print(v,len(a)/sr)
